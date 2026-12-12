package com.talentbridge.backend.service.impl;

import com.talentbridge.backend.common.SalaryFormatter;
import com.talentbridge.backend.dto.ApplicationCreateRequestDto;
import com.talentbridge.backend.dto.ApplicationResponseDto;
import com.talentbridge.backend.dto.ApplicationStatusUpdateRequestDto;
import com.talentbridge.backend.dto.BulkApplicationStageUpdateRequestDto;
import com.talentbridge.backend.dto.BulkApplicationStageUpdateResponseDto;
import com.talentbridge.backend.dto.InterviewDtos;
import com.talentbridge.backend.dto.MatchScoreDto;
import com.talentbridge.backend.entity.*;
import com.talentbridge.backend.event.DomainEvents;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.exception.ResourceNotFoundException;
import com.talentbridge.backend.repository.*;
import com.talentbridge.backend.service.ApplicationService;
import com.talentbridge.backend.service.CandidateService;
import com.talentbridge.backend.service.EmailContentFactory;
import com.talentbridge.backend.service.HiringTeamService;
import com.talentbridge.backend.service.MatchingService;
import com.talentbridge.backend.service.MessageService;
import com.talentbridge.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private static final Set<String> STAGES = Set.of("APPLIED", "SCREENING", "INTERVIEW", "OFFERED", "HIRED", "REJECTED");
    private static final Set<String> FINAL_STAGES = Set.of("HIRED", "REJECTED");
    private static final Set<String> WITHDRAWABLE = Set.of("APPLIED", "SCREENING");
    private static final Set<String> UPCOMING_INTERVIEW = Set.of("SCHEDULED", "RESCHEDULED");
    public static final Map<String, String> STAGE_LABELS = Map.of(
            "APPLIED", "Đã nộp hồ sơ",
            "SCREENING", "Đang xem xét hồ sơ",
            "INTERVIEW", "Mời phỏng vấn",
            "OFFERED", "Đề nghị nhận việc",
            "HIRED", "Đã trúng tuyển",
            "REJECTED", "Chưa phù hợp"
    );

    private final JobRepository jobRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final UserRepository userRepository;
    private final CvRepository cvRepository;
    private final ApplicationStageHistoryRepository stageHistoryRepository;
    private final InterviewRepository interviewRepository;
    private final InterviewEvaluationRepository interviewEvaluationRepository;
    private final ApplicationMessageRepository messageRepository;
    private final ApplicationNoteRepository applicationNoteRepository;
    private final CandidateService candidateService;
    private final MatchingService matchingService;
    private final com.talentbridge.backend.service.AiService aiService;
    private final NotificationService notificationService;
    private final HiringTeamService hiringTeamService;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional
    public ApplicationResponseDto apply(ApplicationCreateRequestDto request, Long candidateUserId) {
        Job job = jobRepository.findByIdWithCompany(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng #" + request.getJobId()));

        if (!"PUBLISHED".equals(job.getStatus()) || job.getDeletedAt() != null) {
            throw new BadRequestException("Tin tuyển dụng này đã ngừng nhận hồ sơ.");
        }
        if (job.getCompany() != null && (job.getCompany().getDeletedAt() != null
                || "REJECTED".equalsIgnoreCase(job.getCompany().getVerificationStatus()))) {
            throw new BadRequestException("Doanh nghiệp đăng tin hiện không còn hoạt động tuyển dụng.");
        }
        if (job.getDeadline() != null && job.getDeadline().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Tin tuyển dụng đã hết hạn nộp hồ sơ.");
        }
        Long jobCompanyId = HiringTeamService.companyIdOf(job);
        if (jobCompanyId != null && recruiterProfileRepository.findByUserId(candidateUserId)
                .map(rp -> jobCompanyId.equals(rp.getCompanyId())).orElse(false)) {
            throw new BadRequestException("Thành viên tuyển dụng không thể tự ứng tuyển vào tin của chính công ty mình.");
        }

        CandidateProfile candidateProfile = candidateService.requireProfile(candidateUserId);

        if (jobApplicationRepository.existsByJobIdAndCandidateProfileId(job.getId(), candidateProfile.getId())) {
            throw new BadRequestException("Bạn đã ứng tuyển vị trí này rồi.");
        }

        Cv cv = candidateService.resolveCvForApplication(candidateProfile, request.getCvId());
        BigDecimal finalMatchScore = null;
        if (!Boolean.FALSE.equals(request.getAllowAiMatching())) {
            try {
                var atsAnalysis = aiService.analyzeAtsMatch(candidateUserId, job.getId(), cv.getId(), null);
                if (atsAnalysis != null && atsAnalysis.getMatchScore() != null) {
                    finalMatchScore = BigDecimal.valueOf(Math.max(0, Math.min(100, atsAnalysis.getMatchScore())));
                }
            } catch (Exception ignored) {
                // Fallback to skill-profile matching if CV file analysis is unavailable
            }
            if (finalMatchScore == null) {
                MatchScoreDto match = matchingService.computeForJob(candidateProfile.getId(), job.getId());
                if (match != null && match.getScore() != null) {
                    finalMatchScore = BigDecimal.valueOf(Math.max(0, Math.min(100, match.getScore())));
                }
            }
        }

        String coverLetter = StringUtils.hasText(request.getCoverLetter()) ? request.getCoverLetter().trim() : null;
        if (coverLetter != null && coverLetter.length() > 5000) {
            throw new BadRequestException("Thư giới thiệu tối đa 5000 ký tự.");
        }

        LocalDateTime now = LocalDateTime.now();
        JobApplication saved = jobApplicationRepository.save(JobApplication.builder()
                .uuid(UUID.randomUUID().toString())
                .job(job)
                .candidateProfileId(candidateProfile.getId())
                .cvId(cv.getId())
                .coverLetter(coverLetter)
                .currentStage("APPLIED")
                .matchScore(finalMatchScore)
                .appliedAt(now)
                .updatedAt(now)
                .build());

        stageHistoryRepository.save(ApplicationStageHistory.builder()
                .applicationId(saved.getId())
                .fromStage(null)
                .toStage("APPLIED")
                .changedByUserId(candidateUserId)
                .note("Ứng viên nộp hồ sơ")
                .build());

        jobRepository.incrementApplicationsCount(job.getId());
        job.setApplicationsCount((job.getApplicationsCount() != null ? job.getApplicationsCount() : 0) + 1);

        String candidateName = userRepository.findById(candidateUserId).map(User::getFullName).orElse("Ứng viên");
        notifyActiveCompanyManagers(job, "NEW_APPLICATION",
                "Hồ sơ mới cho " + job.getTitle(),
                candidateName + " vừa ứng tuyển vị trí " + job.getTitle() + ".",
                saved.getId());

        eventPublisher.publishEvent(new DomainEvents.ApplicationSubmitted(saved.getId()));
        return mapToDto(saved, MessageService.CANDIDATE);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ApplicationResponseDto> getMyApplications(Long candidateUserId) {
        return candidateProfileRepository.findByUserId(candidateUserId)
                .map(profile -> jobApplicationRepository.findByCandidateProfileId(profile.getId()).stream()
                        .sorted(Comparator.comparing(JobApplication::getAppliedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                        .map(a -> mapToDto(a, MessageService.CANDIDATE))
                        .toList())
                .orElse(List.of());
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationResponseDto getApplicationById(Long applicationId, Long userId, boolean isRecruiter, boolean isAdmin) {
        JobApplication application = findApplication(applicationId);

        if (isAdmin) {
            return mapToDto(application, null);
        }
        if (isRecruiter) {
            RecruiterProfile rp = hiringTeamService.assertCanViewApplication(userId, application, "Bạn không có quyền xem đơn ứng tuyển này");
            return mapToDto(application, HiringTeamService.isManager(rp) ? MessageService.COMPANY : null);
        }
        CandidateProfile profile = candidateProfileRepository.findByUserId(userId).orElse(null);
        if (profile == null || !profile.getId().equals(application.getCandidateProfileId())) {
            throw new AccessDeniedException("Bạn không có quyền xem đơn ứng tuyển này");
        }
        return mapToDto(application, MessageService.CANDIDATE);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ApplicationResponseDto> getApplicationsForJob(Long jobId, Long recruiterUserId, boolean isAdmin) {
        Job job = jobRepository.findByIdWithCompany(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng #" + jobId));
        if (!isAdmin) {
            hiringTeamService.assertCanManageJob(recruiterUserId, job, "Bạn không có quyền xem ứng viên của tin này");
        }
        return jobApplicationRepository.findByJobId(jobId).stream()
                .map(a -> mapToDto(a, MessageService.COMPANY))
                .sorted(Comparator
                        .comparing((ApplicationResponseDto d) -> d.getCandidatePriorityWeight() != null ? d.getCandidatePriorityWeight() : 0).reversed()
                        .thenComparing(ApplicationResponseDto::getAppliedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ApplicationResponseDto> getApplicationsForRecruiter(Long recruiterUserId) {
        RecruiterProfile rp = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new AccessDeniedException("Tài khoản chưa có hồ sơ nhà tuyển dụng"));
        Comparator<ApplicationResponseDto> vipFirst = Comparator
                .comparing((ApplicationResponseDto d) -> d.getCandidatePriorityWeight() != null ? d.getCandidatePriorityWeight() : 0).reversed()
                .thenComparing(ApplicationResponseDto::getAppliedAt, Comparator.nullsLast(Comparator.reverseOrder()));
        if (HiringTeamService.isManager(rp)) {
            return jobApplicationRepository.findAllForCompany(rp.getCompanyId()).stream()
                    .map(a -> mapToDto(a, MessageService.COMPANY))
                    .sorted(vipFirst)
                    .toList();
        }
        return jobApplicationRepository.findAllForPanelist(recruiterUserId).stream()
                .filter(a -> rp.getCompanyId().equals(HiringTeamService.companyIdOf(a.getJob())))
                .map(a -> mapToDto(a, null))
                .sorted(vipFirst)
                .toList();
    }

    @Override
    @Transactional
    public ApplicationResponseDto updateApplicationStatus(Long applicationId, ApplicationStatusUpdateRequestDto request, Long recruiterUserId, boolean isAdmin) {
        JobApplication application = findApplication(applicationId);
        if (!isAdmin) {
            hiringTeamService.assertCanManageApplication(recruiterUserId, application, "Bạn không có quyền cập nhật đơn ứng tuyển này");
        }

        String stage = normalizeStage(request.getCurrentStage());
        if (!STAGES.contains(stage)) {
            throw new BadRequestException("Trạng thái không hợp lệ: " + request.getCurrentStage());
        }
        boolean hasCustomEmail = StringUtils.hasText(request.getCustomEmailBody()) || StringUtils.hasText(request.getCustomEmailSubject());
        if (stage.equals(application.getCurrentStage()) && !hasCustomEmail) {
            return mapToDto(application, MessageService.COMPANY);
        }
        if (FINAL_STAGES.contains(application.getCurrentStage())) {
            throw new BadRequestException("Hồ sơ đã kết thúc ở trạng thái \"" + STAGE_LABELS.get(application.getCurrentStage()) + "\", không thể chuyển tiếp.");
        }
        if ("APPLIED".equals(stage) && !"APPLIED".equals(application.getCurrentStage())) {
            throw new BadRequestException("Không thể chuyển lùi hồ sơ về trạng thái ban đầu \"" + STAGE_LABELS.get("APPLIED") + "\".");
        }

        String noteOrReason = resolveNoteOrReason(stage, request.getRejectionReason(), request.getNote(), request.getCustomEmailBody());
        boolean sendEmail = request.getSendEmail() == null || request.getSendEmail();
        boolean sendChat = Boolean.TRUE.equals(request.getSendChatMessage());

        JobApplication updated = transitionWithEmail(
                application,
                stage,
                recruiterUserId,
                noteOrReason,
                sendEmail,
                request.getCustomEmailSubject(),
                request.getCustomEmailBody(),
                sendChat
        );
        return mapToDto(updated, MessageService.COMPANY);
    }

    @Override
    @Transactional
    public BulkApplicationStageUpdateResponseDto bulkUpdateApplicationStatus(BulkApplicationStageUpdateRequestDto request, Long recruiterUserId, boolean isAdmin) {
        String stage = normalizeStage(request.getCurrentStage());
        if (!STAGES.contains(stage)) {
            throw new BadRequestException("Trạng thái không hợp lệ: " + request.getCurrentStage());
        }

        String noteOrReason = resolveNoteOrReason(stage, request.getRejectionReason(), request.getNote(), request.getCustomEmailBody());
        boolean sendEmail = request.getSendEmail() == null || request.getSendEmail();
        boolean sendChat = Boolean.TRUE.equals(request.getSendChatMessage());
        boolean hasCustomEmail = StringUtils.hasText(request.getCustomEmailBody()) || StringUtils.hasText(request.getCustomEmailSubject());

        Set<Long> uniqueIds = new LinkedHashSet<>(request.getApplicationIds());
        List<ApplicationResponseDto> updatedDtos = new ArrayList<>();
        List<String> skippedReasons = new ArrayList<>();
        int emailSentCount = 0;

        for (Long appId : uniqueIds) {
            if (appId == null) continue;
            JobApplication app = jobApplicationRepository.findById(appId).orElse(null);
            if (app == null) {
                skippedReasons.add("Hồ sơ #" + appId + " không tồn tại hoặc không thuộc quyền quản lý");
                continue;
            }
            if (!isAdmin) {
                try {
                    hiringTeamService.assertCanManageApplication(recruiterUserId, app, "Không có quyền");
                } catch (Exception ex) {
                    skippedReasons.add("Hồ sơ #" + appId + " không tồn tại hoặc không thuộc quyền quản lý");
                    continue;
                }
            }
            String candidateName = resolveCandidateName(app);
            if (FINAL_STAGES.contains(app.getCurrentStage())) {
                skippedReasons.add(candidateName + ": Hồ sơ đã kết thúc ở trạng thái " + STAGE_LABELS.getOrDefault(app.getCurrentStage(), app.getCurrentStage()));
                continue;
            }
            if ("APPLIED".equals(stage) && !"APPLIED".equals(app.getCurrentStage())) {
                skippedReasons.add(candidateName + ": Không thể chuyển lùi về trạng thái Đã nộp hồ sơ");
                continue;
            }
            if (stage.equals(app.getCurrentStage()) && !hasCustomEmail) {
                skippedReasons.add(candidateName + ": Đang ở sẵn trạng thái " + STAGE_LABELS.getOrDefault(stage, stage));
                continue;
            }

            JobApplication updated = transitionWithEmail(
                    app,
                    stage,
                    recruiterUserId,
                    noteOrReason,
                    sendEmail,
                    request.getCustomEmailSubject(),
                    request.getCustomEmailBody(),
                    sendChat
            );
            updatedDtos.add(mapToDto(updated, MessageService.COMPANY));
            if (sendEmail) {
                emailSentCount++;
            }
        }

        if (updatedDtos.isEmpty() && !skippedReasons.isEmpty()) {
            throw new BadRequestException("Không có hồ sơ nào đủ điều kiện cập nhật: " + String.join("; ", skippedReasons));
        }

        return BulkApplicationStageUpdateResponseDto.builder()
                .totalRequested(uniqueIds.size())
                .updatedCount(updatedDtos.size())
                .skippedCount(skippedReasons.size())
                .emailSentCount(emailSentCount)
                .updatedApplications(updatedDtos)
                .skippedReasons(skippedReasons)
                .build();
    }

    private String normalizeStage(String rawStage) {
        String stage = rawStage == null ? "" : rawStage.trim().toUpperCase();
        return "REVIEWING".equals(stage) ? "SCREENING" : stage;
    }

    private String resolveNoteOrReason(String stage, String rejectionReason, String note, String customEmailBody) {
        if ("REJECTED".equals(stage)) {
            if (StringUtils.hasText(rejectionReason)) {
                return rejectionReason.trim();
            }
            if (StringUtils.hasText(note)) {
                return note.trim();
            }
            if (StringUtils.hasText(customEmailBody)) {
                return "Chưa phù hợp với yêu cầu vị trí tại thời điểm hiện tại";
            }
            throw new BadRequestException("Vui lòng nhập lý do từ chối để phản hồi cho ứng viên.");
        }
        if (StringUtils.hasText(note)) {
            return note.trim();
        }
        if (StringUtils.hasText(rejectionReason)) {
            return rejectionReason.trim();
        }
        return null;
    }

    private String resolveCandidateName(JobApplication app) {
        if (app == null || app.getCandidateProfileId() == null) return "Ứng viên #" + (app != null ? app.getId() : "");
        return candidateProfileRepository.findById(app.getCandidateProfileId())
                .flatMap(cp -> userRepository.findById(cp.getUserId()))
                .map(User::getFullName)
                .orElse("Ứng viên #" + app.getId());
    }

    @Override
    @Transactional
    public void moveToStage(Long applicationId, String toStage, Long actorUserId, String note, boolean sendEmail) {
        JobApplication application = findApplication(applicationId);
        if (!STAGES.contains(toStage) || toStage.equals(application.getCurrentStage())) {
            return;
        }
        transition(application, toStage, actorUserId, note, sendEmail);
    }

    private JobApplication transition(JobApplication application, String stage, Long actorUserId, String note, boolean sendEmail) {
        return transitionWithEmail(application, stage, actorUserId, note, sendEmail, null, null, false);
    }

    private JobApplication transitionWithEmail(
            JobApplication application,
            String stage,
            Long actorUserId,
            String note,
            boolean sendEmail,
            String customEmailSubject,
            String customEmailBody,
            boolean sendChatMessage
    ) {
        String from = application.getCurrentStage();
        boolean stageChanged = !stage.equals(from);
        application.setCurrentStage(stage);
        if ("REJECTED".equals(stage)) {
            application.setRejectionReason(note);
        } else if (stageChanged) {
            application.setRejectionReason(null);
        }
        application.setUpdatedAt(LocalDateTime.now());
        JobApplication updated = jobApplicationRepository.save(application);

        String historyNote = note;
        if (!StringUtils.hasText(historyNote) && StringUtils.hasText(customEmailSubject)) {
            historyNote = "Đã gửi email: " + customEmailSubject.trim();
        }
        stageHistoryRepository.save(ApplicationStageHistory.builder()
                .applicationId(updated.getId())
                .fromStage(from)
                .toStage(stage)
                .changedByUserId(actorUserId)
                .note(historyNote)
                .build());

        if ("REJECTED".equals(stage) && stageChanged) {
            cancelActiveInterviewsForApplication(updated, actorUserId, "hồ sơ ứng viên đã chuyển sang trạng thái Từ chối");
        }

        candidateProfileRepository.findById(updated.getCandidateProfileId()).ifPresent(cp -> {
            Job job = updated.getJob();
            String company = job.getCompany() != null ? job.getCompany().getName() : "Nhà tuyển dụng";
            String stageLabel = STAGE_LABELS.getOrDefault(stage, stage);
            notificationService.notify(cp.getUserId(), "APPLICATION_STATUS",
                    job.getTitle() + ": " + stageLabel,
                    company + " đã cập nhật trạng thái hồ sơ của bạn thành \"" + stageLabel + "\".",
                    "APPLICATION", updated.getId());

            if (sendChatMessage && StringUtils.hasText(customEmailBody)) {
                User candUser = userRepository.findById(cp.getUserId()).orElse(null);
                String candName = candUser != null ? candUser.getFullName() : "Ứng viên";
                String candEmail = candUser != null ? candUser.getEmail() : "";
                String renderedBody = EmailContentFactory.interpolateTemplate(
                        customEmailBody.trim(),
                        candName,
                        candEmail,
                        job.getTitle(),
                        company,
                        stageLabel,
                        updated.getRejectionReason()
                );
                String renderedSubject = StringUtils.hasText(customEmailSubject)
                        ? EmailContentFactory.interpolateTemplate(
                                customEmailSubject.trim(),
                                candName,
                                candEmail,
                                job.getTitle(),
                                company,
                                stageLabel,
                                updated.getRejectionReason()
                        )
                        : null;
                String chatContent = (StringUtils.hasText(renderedSubject) ? "📧 [" + renderedSubject + "]\n\n" : "") + renderedBody;
                if (chatContent.length() > 1950) {
                    chatContent = chatContent.substring(0, 1950) + "...";
                }
                ApplicationMessage savedMsg = messageRepository.save(ApplicationMessage.builder()
                        .applicationId(updated.getId())
                        .senderUserId(actorUserId)
                        .senderSide(MessageService.COMPANY)
                        .content(chatContent)
                        .createdAt(LocalDateTime.now())
                        .build());
                eventPublisher.publishEvent(new DomainEvents.MessageCreated(savedMsg.getId(), List.of(cp.getUserId())));
            }
        });

        eventPublisher.publishEvent(new DomainEvents.ApplicationStageChanged(
                updated.getId(),
                from,
                stage,
                sendEmail,
                customEmailSubject,
                customEmailBody
        ));
        return updated;
    }

    @Override
    @Transactional
    public void withdrawApplication(Long applicationId, Long candidateUserId, boolean isAdmin) {
        JobApplication application = findApplication(applicationId);

        if ("HIRED".equals(application.getCurrentStage())) {
            throw new BadRequestException("Không thể rút hoặc xóa hồ sơ đã trúng tuyển chính thức.");
        }

        if (!isAdmin) {
            CandidateProfile profile = candidateProfileRepository.findByUserId(candidateUserId).orElse(null);
            if (profile == null || !profile.getId().equals(application.getCandidateProfileId())) {
                throw new AccessDeniedException("Bạn không có quyền rút đơn ứng tuyển này");
            }
            if (!WITHDRAWABLE.contains(application.getCurrentStage())) {
                throw new BadRequestException("Không thể rút hồ sơ khi nhà tuyển dụng đã xử lý đến bước \"" + STAGE_LABELS.get(application.getCurrentStage()) + "\".");
            }
        }

        String candidateName = resolveCandidateName(application);
        Job job = application.getJob();

        // Cancel and clean up any dependent records safely
        List<Interview> interviews = interviewRepository.findByApplicationIdOrderByRoundNumberAscScheduledStartAsc(application.getId());
        if (!interviews.isEmpty()) {
            cancelActiveInterviewsForApplication(application, candidateUserId, "ứng viên đã rút hồ sơ");
            List<Long> interviewIds = interviews.stream().map(Interview::getId).filter(java.util.Objects::nonNull).toList();
            if (!interviewIds.isEmpty()) {
                interviewEvaluationRepository.deleteAll(interviewEvaluationRepository.findByInterviewIdInOrderBySubmittedAtAsc(interviewIds));
            }
            interviewRepository.deleteAll(interviews);
        }
        messageRepository.deleteAll(messageRepository.findByApplicationIdOrderByCreatedAtAscIdAsc(application.getId()));
        applicationNoteRepository.deleteAll(applicationNoteRepository.findByApplicationId(application.getId()));
        stageHistoryRepository.deleteAll(stageHistoryRepository.findByApplicationIdOrderByCreatedAtAscIdAsc(application.getId()));

        if (job != null) {
            jobRepository.decrementApplicationsCount(job.getId());
            if (job.getApplicationsCount() != null && job.getApplicationsCount() > 0) {
                job.setApplicationsCount(job.getApplicationsCount() - 1);
            }
        }
        jobApplicationRepository.delete(application);

        if (job != null && !isAdmin) {
            notifyActiveCompanyManagers(job, "APPLICATION_WITHDRAWN",
                    "Ứng viên rút hồ sơ: " + job.getTitle(),
                    candidateName + " đã rút hồ sơ ứng tuyển vị trí " + job.getTitle() + ".",
                    job.getId());
        }
    }

    private void notifyActiveCompanyManagers(Job job, String type, String title, String content, Long referenceId) {
        if (job == null) return;
        Set<Long> targets = new LinkedHashSet<>();
        Long companyId = HiringTeamService.companyIdOf(job);
        if (companyId != null) {
            List<Long> managerIds = hiringTeamService.managerUserIds(companyId);
            if (!managerIds.isEmpty()) {
                userRepository.findAllById(managerIds).stream()
                        .filter(u -> u.getDeletedAt() == null && "ACTIVE".equalsIgnoreCase(u.getStatus()))
                        .map(User::getId)
                        .forEach(targets::add);
            }
        }
        if (targets.isEmpty() && job.getRecruiterId() != null) {
            recruiterProfileRepository.findById(job.getRecruiterId())
                    .flatMap(rp -> userRepository.findById(rp.getUserId()))
                    .filter(u -> u.getDeletedAt() == null && "ACTIVE".equalsIgnoreCase(u.getStatus()))
                    .map(User::getId)
                    .ifPresent(targets::add);
        }
        String refType = "APPLICATION_WITHDRAWN".equals(type) ? "JOB" : "APPLICATION";
        for (Long targetUid : targets) {
            notificationService.notify(targetUid, type, title, content, refType, referenceId);
        }
    }

    private void cancelActiveInterviewsForApplication(JobApplication app, Long actorUserId, String reasonText) {
        List<Interview> activeInterviews = interviewRepository.findByApplicationIdOrderByRoundNumberAscScheduledStartAsc(app.getId());
        String jobTitle = app.getJob() != null ? app.getJob().getTitle() : "";
        for (Interview iv : activeInterviews) {
            if (UPCOMING_INTERVIEW.contains(iv.getStatus())) {
                iv.setStatus("CANCELLED");
                interviewRepository.save(iv);
                for (Long panelUid : iv.getPanelistUserIds()) {
                    if (!panelUid.equals(actorUserId)) {
                        notificationService.notify(panelUid, "INTERVIEW_PANEL",
                                "Lịch phỏng vấn vòng " + iv.getRoundNumber() + " đã hủy",
                                jobTitle + " · buổi phỏng vấn tự động hủy do " + reasonText + ".",
                                "APPLICATION", app.getId());
                    }
                }
                eventPublisher.publishEvent(new DomainEvents.InterviewChanged(iv.getId(), "CANCELLED"));
            }
        }
    }

    // ------------------------------------------------------------------ helpers

    private JobApplication findApplication(Long id) {
        return jobApplicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn ứng tuyển #" + id));
    }

    /**
     * @param viewerSide CANDIDATE / COMPANY to compute the viewer's unread message count, null to skip
     */
    private ApplicationResponseDto mapToDto(JobApplication app, String viewerSide) {
        Job job = app.getJob();
        Company company = job != null ? job.getCompany() : null;

        ApplicationResponseDto.ApplicationResponseDtoBuilder b = ApplicationResponseDto.builder()
                .id(app.getId())
                .uuid(app.getUuid())
                .jobId(job != null ? job.getId() : null)
                .jobTitle(job != null ? job.getTitle() : null)
                .jobStatus(job != null ? job.getStatus() : null)
                .jobLocation(job != null ? job.getLocationCity() : null)
                .jobDeadline(job != null ? job.getDeadline() : null)
                .jobSalary(job != null ? SalaryFormatter.format(job.getMinSalary(), job.getMaxSalary(), job.getCurrency(), job.getIsSalaryNegotiable()) : null)
                .companyName(company != null ? company.getName() : null)
                .companyLogo(company != null ? company.getLogoUrl() : null)
                .candidateProfileId(app.getCandidateProfileId())
                .coverLetter(app.getCoverLetter())
                .currentStage(app.getCurrentStage())
                .matchScore(app.getMatchScore())
                .rejectionReason(app.getRejectionReason())
                .appliedAt(app.getAppliedAt())
                .updatedAt(app.getUpdatedAt());

        if (app.getCandidateProfileId() != null) {
            candidateProfileRepository.findById(app.getCandidateProfileId()).ifPresent(cp -> {
                String candTier = com.talentbridge.backend.service.SubscriptionService.effectiveTier(
                        cp.getPlanTier(), cp.getFeaturedUntil());
                int candWeight = com.talentbridge.backend.service.SubscriptionService.effectiveWeight(
                        cp.getPlanTier(), cp.getFeaturedUntil(), cp.getPriorityWeight());
                b.candidateUserId(cp.getUserId())
                        .candidateHeadline(cp.getHeadline())
                        .candidateCity(cp.getCity())
                        .candidatePlanTier(candTier)
                        .candidateFeatured(!"FREE".equals(candTier))
                        .candidatePriorityWeight(candWeight)
                        .candidateSkills(candidateSkillRepository.findByCandidateProfileId(cp.getId()).stream()
                                .map(cs -> cs.getSkill().getName())
                                .toList());
                userRepository.findById(cp.getUserId()).ifPresent(user -> b
                        .candidateName(user.getFullName())
                        .candidateEmail(user.getEmail())
                        .candidatePhone(user.getPhone()));
            });
        }

        if (app.getCvId() != null) {
            cvRepository.findById(app.getCvId()).ifPresent(cv -> b
                    .cvId(cv.getId())
                    .cvTitle(cv.getTitle())
                    .cvFileName(cv.getFileName())
                    .cvDownloadable(cv.getFileUrl() != null && cv.getFileUrl().startsWith(CandidateService.LOCAL_PREFIX)));
        }

        List<ApplicationStageHistory> history = stageHistoryRepository.findByApplicationIdOrderByCreatedAtAscIdAsc(app.getId());
        Map<Long, String> actorNames = userRepository.findAllById(history.stream().map(ApplicationStageHistory::getChangedByUserId).distinct().toList())
                .stream().collect(java.util.stream.Collectors.toMap(User::getId, User::getFullName, (x, y) -> x));
        b.history(history.stream()
                .map(h -> ApplicationResponseDto.StageHistoryItem.builder()
                        .fromStage(h.getFromStage())
                        .toStage(h.getToStage())
                        .note(h.getNote())
                        .changedByName(actorNames.get(h.getChangedByUserId()))
                        .createdAt(h.getCreatedAt())
                        .build())
                .toList());

        List<Interview> interviews = interviewRepository.findByApplicationIdOrderByRoundNumberAscScheduledStartAsc(app.getId());
        b.interviewCount(interviews.size());
        LocalDateTime now = LocalDateTime.now();
        interviews.stream()
                .filter(i -> UPCOMING_INTERVIEW.contains(i.getStatus())
                        && i.getScheduledEnd() != null
                        && !i.getScheduledEnd().isBefore(now))
                .min(Comparator.comparing(Interview::getScheduledStart, Comparator.nullsLast(Comparator.naturalOrder())))
                .ifPresent(i -> b.nextInterview(InterviewDtos.InterviewDto.builder()
                        .id(i.getId())
                        .uuid(i.getUuid())
                        .applicationId(i.getApplicationId())
                        .roundNumber(i.getRoundNumber())
                        .scheduledStart(i.getScheduledStart())
                        .scheduledEnd(i.getScheduledEnd())
                        .format(i.getFormat())
                        .location(i.getLocation())
                        .status(i.getStatus())
                        .notesToCandidate(i.getNotesToCandidate())
                        .build()));

        if (viewerSide != null) {
            b.unreadMessages(messageRepository.countByApplicationIdAndSenderSideNotAndReadAtIsNull(app.getId(), viewerSide));
        }

        return b.build();
    }
}
