package com.talentbridge.backend.service;

import com.talentbridge.backend.dto.TalentPoolDtos.*;
import com.talentbridge.backend.entity.*;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.exception.ResourceNotFoundException;
import com.talentbridge.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TalentPoolService {

    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final UserRepository userRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final JobRepository jobRepository;
    private final JobSkillRepository jobSkillRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final HiringTeamService hiringTeamService;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public List<TalentPoolCandidateDto> searchTalentPool(
            Long recruiterUserId,
            String skillKeyword,
            String city,
            Long targetJobId
    ) {
        return searchTalentPool(recruiterUserId, skillKeyword, null, "ALL", city, targetJobId);
    }

    @Transactional(readOnly = true)
    public List<TalentPoolCandidateDto> searchTalentPool(
            Long recruiterUserId,
            String skillKeyword,
            List<String> requestedSkillsRaw,
            String skillMatchMode,
            String city,
            Long targetJobId
    ) {
        RecruiterProfile recruiter = hiringTeamService.requireManager(recruiterUserId);
        List<String> requestedSkills = com.talentbridge.backend.service.impl.JobServiceImpl.parseSkillFilterList(requestedSkillsRaw);
        boolean matchAnySkill = "ANY".equalsIgnoreCase(skillMatchMode);

        // 1. Fetch strictly public & open-to-work candidates (never expose private profiles!)
        List<CandidateProfile> profiles = candidateProfileRepository.findByIsOpenToWorkTrueAndVisibility("PUBLIC");

        // 2. Pre-fetch target job skills if targetJobId is specified (must belong to recruiter's company)
        List<JobSkill> targetJobSkills = Collections.emptyList();
        if (targetJobId != null) {
            Job targetJob = jobRepository.findByIdWithCompany(targetJobId)
                    .filter(j -> j.getDeletedAt() == null)
                    .orElseThrow(() -> new ResourceNotFoundException("Tin tuyển dụng không tồn tại: " + targetJobId));
            Long jobCompanyId = HiringTeamService.companyIdOf(targetJob);
            if (recruiter.getCompanyId() == null || jobCompanyId == null || !recruiter.getCompanyId().equals(jobCompanyId)) {
                throw new AccessDeniedException("Bạn không có quyền truy cập tin tuyển dụng của công ty khác");
            }
            targetJobSkills = jobSkillRepository.findByJobId(targetJobId);
        }

        String filterCityKey = (StringUtils.hasText(city) && !"All".equalsIgnoreCase(city))
                ? AiService.normalizeCityKey(city)
                : null;

        // Batch-prefetch users and candidate skills to eliminate N+1 queries
        Set<Long> candidateUserIds = profiles.stream()
                .map(CandidateProfile::getUserId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        Map<Long, User> userMap = candidateUserIds.isEmpty()
                ? Map.of()
                : userRepository.findAllById(candidateUserIds).stream()
                        .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        Set<Long> profileIds = profiles.stream()
                .map(CandidateProfile::getId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        Map<Long, List<CandidateSkill>> skillsByProfileId = profileIds.isEmpty()
                ? Map.of()
                : candidateSkillRepository.findByCandidateProfileIdIn(profileIds).stream()
                        .filter(cs -> cs.getCandidateProfileId() != null)
                        .collect(Collectors.groupingBy(CandidateSkill::getCandidateProfileId));

        List<TalentPoolCandidateDto> results = new ArrayList<>();

        for (CandidateProfile cp : profiles) {
            if (!Boolean.TRUE.equals(cp.getIsOpenToWork()) || !"PUBLIC".equalsIgnoreCase(cp.getVisibility())) {
                continue;
            }
            User u = userMap.get(cp.getUserId());
            if (u == null || u.getDeletedAt() != null || !"ACTIVE".equalsIgnoreCase(u.getStatus())) continue;

            // City filter (supports bilingual/normalized Vietnamese city names)
            if (StringUtils.hasText(city) && !"All".equalsIgnoreCase(city)) {
                if (!StringUtils.hasText(cp.getCity())) {
                    continue;
                }
                String candCityKey = AiService.normalizeCityKey(cp.getCity());
                boolean cityMatched = (filterCityKey != null && filterCityKey.equals(candCityKey))
                        || cp.getCity().toLowerCase().contains(city.trim().toLowerCase());
                if (!cityMatched) {
                    continue;
                }
            }

            // Use pre-fetched candidate skills (0 extra queries)
            List<CandidateSkill> candidateSkills = skillsByProfileId.getOrDefault(cp.getId(), List.of());
            List<CandidateSkillSummaryDto> skillSummaries = candidateSkills.stream()
                    .map(cs -> CandidateSkillSummaryDto.builder()
                            .name(cs.getSkill() != null ? cs.getSkill().getName() : "")
                            .proficiency(cs.getProficiency())
                            .yearsExperience(cs.getYearsExperience())
                            .build())
                    .filter(s -> StringUtils.hasText(s.getName()))
                    .toList();

            // Skill keyword filter
            if (StringUtils.hasText(skillKeyword)) {
                String kw = skillKeyword.trim().toLowerCase();
                boolean matchesSkill = skillSummaries.stream().anyMatch(s -> s.getName().toLowerCase().contains(kw));
                boolean matchesHeadline = cp.getHeadline() != null && cp.getHeadline().toLowerCase().contains(kw);
                boolean matchesBio = cp.getBio() != null && cp.getBio().toLowerCase().contains(kw);
                boolean matchesName = u.getFullName() != null && u.getFullName().toLowerCase().contains(kw);

                if (!matchesSkill && !matchesHeadline && !matchesBio && !matchesName) {
                    continue;
                }
            }

            // Multi-skill filter (ALL = AND / ANY = OR)
            if (!requestedSkills.isEmpty()) {
                String profileCorpus = ((cp.getHeadline() != null ? cp.getHeadline() : "") + " " + (cp.getBio() != null ? cp.getBio() : "")).toLowerCase();
                long matchedCount = requestedSkills.stream().filter(reqSkill -> {
                    String sl = reqSkill.toLowerCase();
                    boolean exactOrSafeSkill = skillSummaries.stream().anyMatch(s -> {
                        String sn = s.getName().toLowerCase();
                        return sn.equals(sl) || (sl.length() >= 4 && !sl.equals("java") && sn.contains(sl));
                    });
                    return exactOrSafeSkill || AiService.containsSkillKeyword(profileCorpus, sl);
                }).count();

                boolean passedSkillFilter = matchAnySkill ? matchedCount > 0 : matchedCount == requestedSkills.size();
                if (!passedSkillFilter) {
                    continue;
                }
            }

            // Calculate match score if targetJobId provided
            Integer score = null;
            String rating = null;
            List<String> matchedSkills = new ArrayList<>();

            if (!targetJobSkills.isEmpty()) {
                Set<String> candSkillNames = skillSummaries.stream()
                        .map(s -> s.getName().toLowerCase())
                        .collect(Collectors.toSet());

                for (JobSkill js : targetJobSkills) {
                    if (js.getSkill() != null && candSkillNames.contains(js.getSkill().getName().toLowerCase())) {
                        matchedSkills.add(js.getSkill().getName());
                    }
                }

                score = (int) Math.round(((double) matchedSkills.size() / targetJobSkills.size()) * 100);
                if (score > 100) score = 100;
                rating = score >= 75 ? "STRONG MATCH" : score >= 50 ? "GOOD MATCH" : "POTENTIAL FIT";
            }

            String candTier = SubscriptionService.effectiveTier(cp.getPlanTier(), cp.getFeaturedUntil());
            int candWeight = SubscriptionService.effectiveWeight(cp.getPlanTier(), cp.getFeaturedUntil(), cp.getPriorityWeight());
            boolean candFeatured = !"FREE".equals(candTier);

            results.add(TalentPoolCandidateDto.builder()
                    .candidateProfileId(cp.getId())
                    .userId(u.getId())
                    .fullName(u.getFullName())
                    .email(u.getEmail())
                    .phone(u.getPhone())
                    .avatarUrl(u.getAvatarUrl())
                    .headline(cp.getHeadline() != null ? cp.getHeadline() : "Software Engineer")
                    .city(cp.getCity() != null ? cp.getCity() : "Vietnam")
                    .bio(cp.getBio())
                    .expectedSalaryMin(cp.getExpectedSalaryMin())
                    .expectedSalaryMax(cp.getExpectedSalaryMax())
                    .isOpenToWork(cp.getIsOpenToWork())
                    .skills(skillSummaries)
                    .matchScore(score)
                    .matchRating(rating)
                    .matchedSkills(matchedSkills)
                    .planTier(candTier)
                    .featuredProfile(candFeatured)
                    .priorityWeight(candWeight)
                    .build());
        }

        // Priority ranking: VIP Talent profiles stand out at the top of Talent Pool,
        // sorted by ATS match score within each tier (consistent with VIP Spotlight Jobs & VIP Companies).
        if (targetJobId != null) {
            results.sort((a, b) -> {
                int wCmp = Integer.compare(
                        b.getPriorityWeight() != null ? b.getPriorityWeight() : 0,
                        a.getPriorityWeight() != null ? a.getPriorityWeight() : 0
                );
                if (wCmp != 0) return wCmp;
                int scoreCmp = Integer.compare(
                        b.getMatchScore() != null ? b.getMatchScore() : 0,
                        a.getMatchScore() != null ? a.getMatchScore() : 0
                );
                if (scoreCmp != 0) return scoreCmp;
                return Long.compare(
                        b.getCandidateProfileId() != null ? b.getCandidateProfileId() : 0L,
                        a.getCandidateProfileId() != null ? a.getCandidateProfileId() : 0L
                );
            });
        } else {
            results.sort((a, b) -> {
                int wCmp = Integer.compare(
                        b.getPriorityWeight() != null ? b.getPriorityWeight() : 0,
                        a.getPriorityWeight() != null ? a.getPriorityWeight() : 0
                );
                if (wCmp != 0) return wCmp;
                return Long.compare(
                        b.getCandidateProfileId() != null ? b.getCandidateProfileId() : 0L,
                        a.getCandidateProfileId() != null ? a.getCandidateProfileId() : 0L
                );
            });
        }

        return results;
    }

    @Transactional
    public InviteCandidateResponseDto inviteCandidate(Long recruiterUserId, InviteCandidateRequestDto request) {
        RecruiterProfile recruiter = hiringTeamService.requireManager(recruiterUserId);

        Job job = jobRepository.findByIdWithCompany(request.getJobId())
                .filter(j -> j.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Tin tuyển dụng không tồn tại: " + request.getJobId()));

        Long jobCompanyId = job.getCompany() != null ? job.getCompany().getId() : null;
        if (recruiter.getCompanyId() == null || jobCompanyId == null || !recruiter.getCompanyId().equals(jobCompanyId)) {
            throw new AccessDeniedException("Bạn không có quyền mời ứng viên vào tin tuyển dụng của công ty khác");
        }
        if (!"PUBLISHED".equalsIgnoreCase(job.getStatus())) {
            throw new BadRequestException("Chỉ có thể gửi lời mời ứng tuyển cho tin đang mở công khai (PUBLISHED).");
        }
        if (job.getDeadline() != null && job.getDeadline().isBefore(java.time.LocalDateTime.now())) {
            throw new BadRequestException("Tin tuyển dụng đã quá hạn nộp hồ sơ, không thể gửi lời mời.");
        }
        if (job.getCompany() != null && (job.getCompany().getDeletedAt() != null
                || "REJECTED".equalsIgnoreCase(job.getCompany().getVerificationStatus()))) {
            throw new BadRequestException("Doanh nghiệp hiện không đủ điều kiện gửi lời mời ứng tuyển.");
        }

        User candidate = userRepository.findById(request.getCandidateUserId())
                .filter(u -> u.getDeletedAt() == null && "ACTIVE".equalsIgnoreCase(u.getStatus()))
                .orElseThrow(() -> new ResourceNotFoundException("Ứng viên không tồn tại hoặc không còn hoạt động: " + request.getCandidateUserId()));

        CandidateProfile candidateProfile = candidateProfileRepository.findByUserId(candidate.getId())
                .orElseThrow(() -> new BadRequestException("Tài khoản được mời không phải là hồ sơ ứng viên."));
        if (!Boolean.TRUE.equals(candidateProfile.getIsOpenToWork()) || !"PUBLIC".equalsIgnoreCase(candidateProfile.getVisibility())) {
            throw new BadRequestException("Ứng viên này hiện đã tắt trạng thái tìm việc công khai, không thể gửi lời mời săn đầu người.");
        }
        if (jobApplicationRepository.existsByJobIdAndCandidateProfileId(job.getId(), candidateProfile.getId())) {
            throw new BadRequestException("Ứng viên này đã nộp hồ sơ vào vị trí \"" + job.getTitle() + "\" rồi.");
        }

        String companyName = job.getCompany() != null ? job.getCompany().getName() : "Employer";
        String inviteTitle = "Job Invitation from " + companyName;
        String inviteContent = StringUtils.hasText(request.getCustomMessage())
                ? request.getCustomMessage().trim()
                : String.format("The recruitment team at %s is impressed with your profile and invites you to apply for the %s position.", companyName, job.getTitle());

        // Send deduplicated in-app notification to candidate (prevent invite spam)
        notificationService.notifyOnce(
                candidate.getId(),
                "JOB_INVITATION",
                inviteTitle,
                inviteContent,
                "JOB",
                job.getId()
        );

        log.info("Recruiter {} invited Candidate {} to apply for Job {}", recruiterUserId, candidate.getId(), job.getId());

        return InviteCandidateResponseDto.builder()
                .candidateUserId(candidate.getId())
                .jobId(job.getId())
                .jobTitle(job.getTitle())
                .candidateName(candidate.getFullName())
                .status("INVITED")
                .message("Successfully sent job invitation to " + candidate.getFullName())
                .build();
    }
}
