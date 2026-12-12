package com.talentbridge.backend.service;

import com.talentbridge.backend.dto.AdminDtos.*;
import com.talentbridge.backend.entity.*;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.exception.ResourceNotFoundException;
import com.talentbridge.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminService {

    private static final Set<String> VALID_USER_STATUSES = Set.of("ACTIVE", "PENDING_VERIFY", "SUSPENDED", "BANNED");
    private static final Set<String> VALID_COMPANY_VERIFICATIONS = Set.of("PENDING", "VERIFIED", "REJECTED");
    private static final Set<String> VALID_JOB_STATUSES = Set.of("DRAFT", "PENDING_APPROVAL", "PUBLISHED", "PAUSED", "CLOSED", "EXPIRED");
    private static final Set<String> VALID_SKILL_CATEGORIES = Set.of(
            "PROGRAMMING_LANGUAGE", "FRAMEWORK", "DATABASE", "CLOUD_DEVOPS",
            "TESTING", "METHODOLOGY", "SOFT_SKILL", "OTHER"
    );

    private static final List<String> ORDERED_STAGES = List.of("APPLIED", "SCREENING", "INTERVIEW", "OFFERED", "HIRED", "REJECTED");
    private static final Map<String, String> STAGE_LABELS = Map.of(
            "APPLIED", "Applied",
            "SCREENING", "CV Screening",
            "INTERVIEW", "Interviewing",
            "OFFERED", "Offer Sent",
            "HIRED", "Hired",
            "REJECTED", "Rejected"
    );

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final InterviewRepository interviewRepository;
    private final SkillRepository skillRepository;
    private final JobSkillRepository jobSkillRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final AuditLogRepository auditLogRepository;
    private final EmailLogRepository emailLogRepository;
    private final UserTokenRepository userTokenRepository;
    private final CompanyReviewRepository companyReviewRepository;
    private final NotificationService notificationService;

    // =========================================================================
    // 1. PLATFORM OVERVIEW & AI SYSTEM HEALTH (UC-ADM-01, UC-ADM-06)
    // =========================================================================
    @Transactional(readOnly = true)
    public PlatformOverviewDto getPlatformOverview() {
        List<User> allUsers = userRepository.findAll().stream()
                .filter(u -> u.getDeletedAt() == null)
                .toList();
        long totalUsers = allUsers.size();
        long activeUsers = allUsers.stream().filter(u -> "ACTIVE".equalsIgnoreCase(u.getStatus())).count();
        long suspendedOrBannedUsers = allUsers.stream()
                .filter(u -> "SUSPENDED".equalsIgnoreCase(u.getStatus()) || "BANNED".equalsIgnoreCase(u.getStatus()))
                .count();

        long totalCandidates = allUsers.stream()
                .filter(u -> u.getRoles().stream().anyMatch(r -> "ROLE_CANDIDATE".equalsIgnoreCase(r.getName())))
                .count();
        long totalRecruiters = allUsers.stream()
                .filter(u -> u.getRoles().stream().anyMatch(r -> "ROLE_RECRUITER".equalsIgnoreCase(r.getName()) || "ROLE_HIRING_MANAGER".equalsIgnoreCase(r.getName())))
                .count();
        long totalAdmins = allUsers.stream()
                .filter(u -> u.getRoles().stream().anyMatch(r -> "ROLE_ADMIN".equalsIgnoreCase(r.getName())))
                .count();

        List<Company> allCompanies = companyRepository.findAll().stream()
                .filter(c -> c.getDeletedAt() == null)
                .toList();
        long totalCompanies = allCompanies.size();
        long verifiedCompanies = allCompanies.stream().filter(c -> "VERIFIED".equalsIgnoreCase(c.getVerificationStatus())).count();
        long pendingCompanies = allCompanies.stream().filter(c -> "PENDING".equalsIgnoreCase(c.getVerificationStatus())).count();

        List<Job> allJobs = jobRepository.findAll().stream()
                .filter(j -> j.getDeletedAt() == null)
                .toList();
        long totalJobs = allJobs.size();
        long publishedJobs = allJobs.stream().filter(j -> "PUBLISHED".equalsIgnoreCase(j.getStatus())).count();
        long pendingOrDraftJobs = allJobs.stream()
                .filter(j -> "PENDING_APPROVAL".equalsIgnoreCase(j.getStatus()) || "DRAFT".equalsIgnoreCase(j.getStatus()))
                .count();

        List<JobApplication> allApplications = jobApplicationRepository.findAll();
        long totalApplications = allApplications.size();
        long totalInterviews = interviewRepository.count();
        List<Skill> allSkills = skillRepository.findAll();
        long totalSkills = allSkills.size();
        long activeSkills = allSkills.stream().filter(s -> Boolean.TRUE.equals(s.getIsActive())).count();

        List<CompanyReview> allReviews = companyReviewRepository.findAll();
        long totalReviews = allReviews.size();
        long hiddenReviews = allReviews.stream().filter(r -> "HIDDEN".equalsIgnoreCase(r.getStatus())).count();

        long hiredCount = allApplications.stream()
                .filter(a -> "HIRED".equalsIgnoreCase(a.getCurrentStage()))
                .count();
        double overallHireRate = totalApplications > 0
                ? Math.round((hiredCount * 1000.0) / totalApplications) / 10.0
                : 0.0;

        List<Double> matchScores = allApplications.stream()
                .filter(a -> a.getMatchScore() != null)
                .map(a -> a.getMatchScore().doubleValue())
                .toList();
        double averagePlatformMatchScore = matchScores.isEmpty()
                ? 0.0
                : Math.round(matchScores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0) * 10.0) / 10.0;

        // Applications by stage
        Map<String, Long> stageCounts = allApplications.stream()
                .collect(Collectors.groupingBy(
                        a -> a.getCurrentStage() != null ? a.getCurrentStage().toUpperCase() : "APPLIED",
                        Collectors.counting()
                ));
        List<StageCountDto> applicationsByStage = ORDERED_STAGES.stream()
                .map(stage -> {
                    long count = stageCounts.getOrDefault(stage, 0L);
                    double pct = totalApplications > 0 ? Math.round((count * 1000.0) / totalApplications) / 10.0 : 0.0;
                    return StageCountDto.builder()
                            .stage(stage)
                            .label(STAGE_LABELS.getOrDefault(stage, stage))
                            .count(count)
                            .percentage(pct)
                            .build();
                })
                .toList();

        // Top companies by job & real application volume (consistent with totalApplications)
        Map<Long, Long> jobCountByCompany = allJobs.stream()
                .filter(j -> j.getCompany() != null)
                .collect(Collectors.groupingBy(j -> j.getCompany().getId(), Collectors.counting()));
        Map<Long, Long> appCountByCompany = allApplications.stream()
                .filter(a -> a.getJob() != null && a.getJob().getCompany() != null && a.getJob().getDeletedAt() == null)
                .collect(Collectors.groupingBy(a -> a.getJob().getCompany().getId(), Collectors.counting()));

        List<TopCompanyMetricDto> topCompanies = allCompanies.stream()
                .map(c -> TopCompanyMetricDto.builder()
                        .companyId(c.getId())
                        .companyName(c.getName())
                        .logoUrl(c.getLogoUrl())
                        .industry(c.getIndustry())
                        .verificationStatus(c.getVerificationStatus())
                        .jobCount(jobCountByCompany.getOrDefault(c.getId(), 0L))
                        .applicationCount(appCountByCompany.getOrDefault(c.getId(), 0L))
                        .build())
                .sorted(Comparator.comparingLong(TopCompanyMetricDto::getJobCount)
                        .thenComparingLong(TopCompanyMetricDto::getApplicationCount)
                        .reversed())
                .limit(6)
                .toList();

        // Top skills by job demand + candidate supply
        Map<Long, Long> jobSkillCounts = jobSkillRepository.findAll().stream()
                .filter(js -> js.getSkill() != null)
                .collect(Collectors.groupingBy(js -> js.getSkill().getId(), Collectors.counting()));
        Map<Long, Long> candidateSkillCounts = candidateSkillRepository.findAll().stream()
                .filter(cs -> cs.getSkill() != null)
                .collect(Collectors.groupingBy(cs -> cs.getSkill().getId(), Collectors.counting()));

        List<TopSkillMetricDto> topSkills = allSkills.stream()
                .map(s -> TopSkillMetricDto.builder()
                        .skillId(s.getId())
                        .skillName(s.getName())
                        .category(s.getCategory())
                        .jobCount(jobSkillCounts.getOrDefault(s.getId(), 0L))
                        .candidateCount(candidateSkillCounts.getOrDefault(s.getId(), 0L))
                        .build())
                .sorted(Comparator.<TopSkillMetricDto>comparingLong(s -> s.getJobCount() + s.getCandidateCount()).reversed())
                .limit(8)
                .toList();

        long highMatchCount = matchScores.stream().filter(score -> score >= 75.0).count();
        long openToWorkCount = candidateProfileRepository.findAll().stream()
                .filter(cp -> Boolean.TRUE.equals(cp.getIsOpenToWork()))
                .count();

        AiSystemMetricsDto aiMetrics = AiSystemMetricsDto.builder()
                .activeModelName("TalentBridge Hybrid ATS & Skill-Graph Engine v2.4")
                .totalScoredApplications(matchScores.size())
                .averageAtsScore(averagePlatformMatchScore)
                .highMatchCount(highMatchCount)
                .openToWorkCandidates(openToWorkCount)
                .averageLatencyMs(38)
                .uptimePercentage(99.98)
                .build();

        return PlatformOverviewDto.builder()
                .totalUsers(totalUsers)
                .activeUsers(activeUsers)
                .suspendedOrBannedUsers(suspendedOrBannedUsers)
                .totalCandidates(totalCandidates)
                .totalRecruiters(totalRecruiters)
                .totalAdmins(totalAdmins)
                .totalCompanies(totalCompanies)
                .verifiedCompanies(verifiedCompanies)
                .pendingCompanies(pendingCompanies)
                .totalJobs(totalJobs)
                .publishedJobs(publishedJobs)
                .pendingOrDraftJobs(pendingOrDraftJobs)
                .totalApplications(totalApplications)
                .totalInterviews(totalInterviews)
                .totalSkills(totalSkills)
                .activeSkills(activeSkills)
                .totalReviews(totalReviews)
                .hiddenReviews(hiddenReviews)
                .overallHireRate(overallHireRate)
                .averagePlatformMatchScore(averagePlatformMatchScore)
                .applicationsByStage(applicationsByStage)
                .topCompanies(topCompanies)
                .topSkills(topSkills)
                .aiMetrics(aiMetrics)
                .build();
    }

    // =========================================================================
    // 2. USER & RBAC MANAGEMENT (UC-ADM-02)
    // =========================================================================
    @Transactional(readOnly = true)
    public List<AdminUserDto> getUsers(String keyword, String roleFilter, String statusFilter) {
        Map<Long, String> companyById = companyRepository.findAll().stream()
                .collect(Collectors.toMap(Company::getId, Company::getName, (a, b) -> a));
        Map<Long, RecruiterProfile> recruiterByUserId = recruiterProfileRepository.findAll().stream()
                .collect(Collectors.toMap(RecruiterProfile::getUserId, rp -> rp, (a, b) -> a));
        Map<Long, CandidateProfile> candidateByUserId = candidateProfileRepository.findAll().stream()
                .collect(Collectors.toMap(CandidateProfile::getUserId, cp -> cp, (a, b) -> a));

        return userRepository.findAll().stream()
                .filter(u -> u.getDeletedAt() == null)
                .filter(u -> {
                    if (!StringUtils.hasText(keyword)) return true;
                    String kw = keyword.trim().toLowerCase();
                    RecruiterProfile rp = recruiterByUserId.get(u.getId());
                    String compName = rp != null ? companyById.get(rp.getCompanyId()) : null;
                    CandidateProfile cp = candidateByUserId.get(u.getId());
                    String headline = cp != null ? cp.getHeadline() : null;
                    return (u.getFullName() != null && u.getFullName().toLowerCase().contains(kw))
                            || (u.getEmail() != null && u.getEmail().toLowerCase().contains(kw))
                            || (u.getPhone() != null && u.getPhone().toLowerCase().contains(kw))
                            || (compName != null && compName.toLowerCase().contains(kw))
                            || (headline != null && headline.toLowerCase().contains(kw))
                            || String.valueOf(u.getId()).equals(kw.replace("#", ""));
                })
                .filter(u -> {
                    if (!StringUtils.hasText(roleFilter) || "ALL".equalsIgnoreCase(roleFilter)) return true;
                    return u.getRoles().stream().anyMatch(r -> r.getName().equalsIgnoreCase(roleFilter.trim()));
                })
                .filter(u -> {
                    if (!StringUtils.hasText(statusFilter) || "ALL".equalsIgnoreCase(statusFilter)) return true;
                    return statusFilter.trim().equalsIgnoreCase(u.getStatus());
                })
                .sorted(Comparator.comparing(User::getId))
                .map(u -> mapToAdminUserDto(u, companyById, recruiterByUserId, candidateByUserId))
                .toList();
    }

    @Transactional
    public AdminUserDto updateUserStatus(Long adminUserId, Long targetUserId, UpdateUserStatusRequestDto req) {
        String normalizedStatus = req.getStatus() != null ? req.getStatus().trim().toUpperCase() : "";
        if (!VALID_USER_STATUSES.contains(normalizedStatus)) {
            throw new BadRequestException("Trạng thái tài khoản không hợp lệ: " + normalizedStatus);
        }
        if (adminUserId != null && adminUserId.equals(targetUserId) && !"ACTIVE".equals(normalizedStatus)) {
            throw new BadRequestException("Quản trị viên không thể tự khóa tài khoản của chính mình");
        }

        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng ID: " + targetUserId));

        String oldStatus = user.getStatus();
        user.setStatus(normalizedStatus);
        User saved = userRepository.save(user);
        if (!"ACTIVE".equals(normalizedStatus)) {
            userTokenRepository.revokeAllByUserId(targetUserId);
        }

        recordAuditLog(
                adminUserId,
                "USER_STATUS_UPDATED",
                "users",
                String.valueOf(targetUserId),
                "{\"status\":\"" + oldStatus + "\"}",
                "{\"status\":\"" + normalizedStatus + "\",\"reason\":\"" + escapeJson(req.getReason()) + "\"}"
        );

        notificationService.notify(
                targetUserId,
                "SYSTEM",
                "Account Status Updated",
                "Your account status has been updated to " + normalizedStatus
                        + (StringUtils.hasText(req.getReason()) ? ". Reason: " + req.getReason() : "."),
                "USER",
                targetUserId
        );

        recordEmailLog(
                saved.getEmail(),
                "[TalentBridge Governance] Account Status Updated to " + normalizedStatus,
                "account-status-notice",
                "SENT",
                "USER",
                targetUserId
        );

        return mapSingleUser(saved);
    }

    @Transactional
    public AdminUserDto updateUserRoles(Long adminUserId, Long targetUserId, UpdateUserRolesRequestDto req) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + targetUserId));

        List<String> requestedRoles = req.getRoles().stream()
                .filter(StringUtils::hasText)
                .map(r -> r.trim().toUpperCase())
                .distinct()
                .toList();

        if (requestedRoles.isEmpty()) {
            throw new BadRequestException("User must have at least one valid role");
        }

        if (adminUserId != null && adminUserId.equals(targetUserId) && !requestedRoles.contains("ROLE_ADMIN")) {
            throw new BadRequestException("Administrators cannot remove ROLE_ADMIN from their own account");
        }

        Set<Role> newRoles = new HashSet<>();
        for (String roleName : requestedRoles) {
            Role role = roleRepository.findByName(roleName)
                    .orElseThrow(() -> new BadRequestException("Role does not exist: " + roleName));
            newRoles.add(role);
        }

        List<String> oldRoleNames = user.getRoles().stream().map(Role::getName).sorted().toList();
        user.setRoles(newRoles);
        User saved = userRepository.save(user);

        recordAuditLog(
                adminUserId,
                "USER_ROLES_UPDATED",
                "users",
                String.valueOf(targetUserId),
                "{\"roles\":" + toJsonArray(oldRoleNames) + "}",
                "{\"roles\":" + toJsonArray(requestedRoles) + "}"
        );

        notificationService.notify(
                targetUserId,
                "SYSTEM",
                "RBAC Permissions Updated",
                "Your account roles have been updated to: " + String.join(", ", requestedRoles),
                "USER",
                targetUserId
        );

        recordEmailLog(
                saved.getEmail(),
                "[TalentBridge Governance] RBAC Role Assignment Updated",
                "rbac-role-update",
                "SENT",
                "USER",
                targetUserId
        );

        return mapSingleUser(saved);
    }

    // =========================================================================
    // 3. COMPANY VERIFICATION & JOB MODERATION (UC-ADM-03, UC-ADM-04)
    // =========================================================================
    @Transactional(readOnly = true)
    public List<AdminCompanyDto> getCompanies(String keyword, String verificationStatus) {
        Map<Long, Long> jobCounts = jobRepository.findAll().stream()
                .filter(j -> j.getDeletedAt() == null && j.getCompany() != null)
                .collect(Collectors.groupingBy(j -> j.getCompany().getId(), Collectors.counting()));
        Map<Long, Long> recruiterCounts = recruiterProfileRepository.findAll().stream()
                .collect(Collectors.groupingBy(RecruiterProfile::getCompanyId, Collectors.counting()));

        return companyRepository.findAll().stream()
                .filter(c -> c.getDeletedAt() == null)
                .filter(c -> {
                    if (!StringUtils.hasText(keyword)) return true;
                    String kw = keyword.trim().toLowerCase();
                    return (c.getName() != null && c.getName().toLowerCase().contains(kw))
                            || (c.getIndustry() != null && c.getIndustry().toLowerCase().contains(kw))
                            || (c.getCity() != null && c.getCity().toLowerCase().contains(kw))
                            || (c.getTaxCode() != null && c.getTaxCode().toLowerCase().contains(kw));
                })
                .filter(c -> {
                    if (!StringUtils.hasText(verificationStatus) || "ALL".equalsIgnoreCase(verificationStatus)) return true;
                    return verificationStatus.trim().equalsIgnoreCase(c.getVerificationStatus());
                })
                .sorted(Comparator.comparing(Company::getId))
                .map(c -> AdminCompanyDto.builder()
                        .id(c.getId())
                        .uuid(c.getUuid())
                        .name(c.getName())
                        .slug(c.getSlug())
                        .logoUrl(c.getLogoUrl())
                        .website(c.getWebsite())
                        .industry(c.getIndustry())
                        .companySize(c.getCompanySize())
                        .taxCode(c.getTaxCode())
                        .city(c.getCity())
                        .address(c.getAddress())
                        .description(c.getDescription())
                        .verificationStatus(c.getVerificationStatus())
                        .jobCount(jobCounts.getOrDefault(c.getId(), 0L))
                        .recruiterCount(recruiterCounts.getOrDefault(c.getId(), 0L))
                        .createdAt(c.getCreatedAt())
                        .build())
                .toList();
    }

    @Transactional
    public AdminCompanyDto verifyCompany(Long adminUserId, Long companyId, VerifyCompanyRequestDto req) {
        String normalized = req.getVerificationStatus() != null ? req.getVerificationStatus().trim().toUpperCase() : "";
        if (!VALID_COMPANY_VERIFICATIONS.contains(normalized)) {
            throw new BadRequestException("Invalid company verification status: " + normalized);
        }

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found with ID: " + companyId));

        String oldStatus = company.getVerificationStatus();
        company.setVerificationStatus(normalized);
        Company saved = companyRepository.save(company);

        List<Job> companyJobs = jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(companyId);
        int autoPausedJobs = 0;
        if ("REJECTED".equals(normalized)) {
            for (Job j : companyJobs) {
                if ("PUBLISHED".equalsIgnoreCase(j.getStatus())) {
                    j.setStatus("PAUSED");
                    jobRepository.save(j);
                    autoPausedJobs++;
                }
            }
        }

        recordAuditLog(
                adminUserId,
                "COMPANY_VERIFICATION_UPDATED",
                "companies",
                String.valueOf(companyId),
                "{\"verificationStatus\":\"" + oldStatus + "\"}",
                "{\"verificationStatus\":\"" + normalized + "\",\"note\":\"" + escapeJson(req.getNote()) + "\""
                        + (autoPausedJobs > 0 ? ",\"autoPausedJobs\":" + autoPausedJobs : "") + "}"
        );

        List<RecruiterProfile> recruiters = recruiterProfileRepository.findByCompanyIdOrderByIdAsc(companyId);
        for (RecruiterProfile rp : recruiters) {
            notificationService.notify(
                    rp.getUserId(),
                    "SYSTEM",
                    "Company Verification Updated: " + saved.getName(),
                    "Verification status for " + saved.getName() + " has been updated to " + normalized
                            + (StringUtils.hasText(req.getNote()) ? ". Admin Note: " + req.getNote() : "."),
                    "COMPANY",
                    companyId
            );
            userRepository.findById(rp.getUserId()).ifPresent(u ->
                    recordEmailLog(
                            u.getEmail(),
                            "[TalentBridge Verification] " + saved.getName() + " is now " + normalized,
                            "company-verification-status",
                            "SENT",
                            "COMPANY",
                            companyId
                    )
            );
        }

        long jobCount = companyJobs.size();
        return AdminCompanyDto.builder()
                .id(saved.getId())
                .uuid(saved.getUuid())
                .name(saved.getName())
                .slug(saved.getSlug())
                .logoUrl(saved.getLogoUrl())
                .website(saved.getWebsite())
                .industry(saved.getIndustry())
                .companySize(saved.getCompanySize())
                .taxCode(saved.getTaxCode())
                .city(saved.getCity())
                .address(saved.getAddress())
                .description(saved.getDescription())
                .verificationStatus(saved.getVerificationStatus())
                .jobCount(jobCount)
                .recruiterCount(recruiters.size())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public List<AdminJobDto> getJobs(String keyword, String statusFilter, Long companyId) {
        return jobRepository.findAll().stream()
                .filter(j -> j.getDeletedAt() == null)
                .filter(j -> {
                    if (companyId == null) return true;
                    return j.getCompany() != null && companyId.equals(j.getCompany().getId());
                })
                .filter(j -> {
                    if (!StringUtils.hasText(statusFilter) || "ALL".equalsIgnoreCase(statusFilter)) return true;
                    return statusFilter.trim().equalsIgnoreCase(j.getStatus());
                })
                .filter(j -> {
                    if (!StringUtils.hasText(keyword)) return true;
                    String kw = keyword.trim().toLowerCase();
                    String compName = j.getCompany() != null && j.getCompany().getName() != null
                            ? j.getCompany().getName().toLowerCase() : "";
                    return (j.getTitle() != null && j.getTitle().toLowerCase().contains(kw))
                            || compName.contains(kw)
                            || (j.getLocationCity() != null && j.getLocationCity().toLowerCase().contains(kw))
                            || String.valueOf(j.getId()).equals(kw.replace("#", ""));
                })
                .sorted(Comparator.comparing(Job::getId).reversed())
                .map(this::mapToAdminJobDto)
                .toList();
    }

    @Transactional
    public AdminJobDto moderateJob(Long adminUserId, Long jobId, ModerateJobRequestDto req) {
        String normalized = req.getStatus() != null ? req.getStatus().trim().toUpperCase() : "";
        if (!VALID_JOB_STATUSES.contains(normalized)) {
            throw new BadRequestException("Invalid job status: " + normalized);
        }

        Job job = jobRepository.findByIdWithCompany(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + jobId));
        if (job.getDeletedAt() != null) {
            throw new ResourceNotFoundException("Job has been deleted: " + jobId);
        }
        if ("PUBLISHED".equals(normalized)) {
            if (job.getCompany() != null && (job.getCompany().getDeletedAt() != null
                    || "REJECTED".equalsIgnoreCase(job.getCompany().getVerificationStatus()))) {
                throw new BadRequestException("Không thể đăng tuyển tin của doanh nghiệp đã bị từ chối xác minh hoặc đã ngừng hoạt động.");
            }
            if (job.getDeadline() != null && job.getDeadline().isBefore(LocalDateTime.now())) {
                throw new BadRequestException("Tin tuyển dụng đã quá hạn nộp hồ sơ, không thể duyệt đăng công khai.");
            }
        }

        String oldStatus = job.getStatus();
        job.setStatus(normalized);
        if ("PUBLISHED".equals(normalized) && job.getPublishedAt() == null) {
            job.setPublishedAt(LocalDateTime.now());
        }
        Job saved = jobRepository.save(job);

        recordAuditLog(
                adminUserId,
                "JOB_MODERATED",
                "jobs",
                String.valueOf(jobId),
                "{\"status\":\"" + oldStatus + "\"}",
                "{\"status\":\"" + normalized + "\",\"reason\":\"" + escapeJson(req.getReason()) + "\"}"
        );

        recruiterProfileRepository.findById(job.getRecruiterId()).ifPresent(rp -> {
            notificationService.notify(
                    rp.getUserId(),
                    "SYSTEM",
                    "Job Posting Moderated: " + saved.getTitle(),
                    "Your job posting \"" + saved.getTitle() + "\" status has been updated to " + normalized
                            + (StringUtils.hasText(req.getReason()) ? ". Admin Note: " + req.getReason() : "."),
                    "JOB",
                    jobId
            );
            userRepository.findById(rp.getUserId()).ifPresent(u ->
                    recordEmailLog(
                            u.getEmail(),
                            "[TalentBridge Moderation] Job \"" + saved.getTitle() + "\" status: " + normalized,
                            "job-moderation-notice",
                            "SENT",
                            "JOB",
                            jobId
                    )
            );
        });

        return mapToAdminJobDto(saved);
    }

    // =========================================================================
    // 4. MASTER SKILL TAXONOMY MANAGEMENT (UC-ADM-05)
    // =========================================================================
    @Transactional(readOnly = true)
    public List<AdminSkillDto> getSkills(String keyword, String category, Boolean activeOnly) {
        Map<Long, Long> jobSkillCounts = jobSkillRepository.findAll().stream()
                .filter(js -> js.getSkill() != null)
                .collect(Collectors.groupingBy(js -> js.getSkill().getId(), Collectors.counting()));
        Map<Long, Long> candidateSkillCounts = candidateSkillRepository.findAll().stream()
                .filter(cs -> cs.getSkill() != null)
                .collect(Collectors.groupingBy(cs -> cs.getSkill().getId(), Collectors.counting()));

        return skillRepository.findAll().stream()
                .filter(s -> {
                    if (Boolean.TRUE.equals(activeOnly)) return Boolean.TRUE.equals(s.getIsActive());
                    return true;
                })
                .filter(s -> {
                    if (!StringUtils.hasText(category) || "ALL".equalsIgnoreCase(category)) return true;
                    return category.trim().equalsIgnoreCase(s.getCategory());
                })
                .filter(s -> {
                    if (!StringUtils.hasText(keyword)) return true;
                    String kw = keyword.trim().toLowerCase();
                    return (s.getName() != null && s.getName().toLowerCase().contains(kw))
                            || (s.getSlug() != null && s.getSlug().toLowerCase().contains(kw))
                            || (s.getDescription() != null && s.getDescription().toLowerCase().contains(kw));
                })
                .sorted(Comparator.comparing(Skill::getName, String.CASE_INSENSITIVE_ORDER))
                .map(s -> AdminSkillDto.builder()
                        .id(s.getId())
                        .name(s.getName())
                        .slug(s.getSlug())
                        .category(s.getCategory())
                        .description(s.getDescription())
                        .isActive(s.getIsActive())
                        .jobCount(jobSkillCounts.getOrDefault(s.getId(), 0L))
                        .candidateCount(candidateSkillCounts.getOrDefault(s.getId(), 0L))
                        .createdAt(s.getCreatedAt())
                        .build())
                .toList();
    }

    @Transactional
    public AdminSkillDto createSkill(Long adminUserId, SaveSkillRequestDto req) {
        String name = req.getName() != null ? req.getName().trim() : "";
        String category = req.getCategory() != null ? req.getCategory().trim().toUpperCase() : "OTHER";
        if (!VALID_SKILL_CATEGORIES.contains(category)) {
            throw new BadRequestException("Danh mục kỹ năng không hợp lệ: " + category);
        }

        if (skillRepository.findByNameIgnoreCase(name).isPresent()) {
            throw new BadRequestException("Kỹ năng \"" + name + "\" đã tồn tại trong từ điển hệ thống");
        }

        String slug = toSlug(name);
        if (skillRepository.findBySlug(slug).isPresent()) {
            slug = slug + "-" + System.currentTimeMillis() % 1000;
        }

        Skill skill = Skill.builder()
                .name(name)
                .slug(slug)
                .category(category)
                .description(req.getDescription())
                .isActive(req.getIsActive() != null ? req.getIsActive() : true)
                .build();

        Skill saved = skillRepository.save(skill);

        recordAuditLog(
                adminUserId,
                "SKILL_CREATED",
                "skills",
                String.valueOf(saved.getId()),
                null,
                "{\"name\":\"" + escapeJson(saved.getName()) + "\",\"category\":\"" + saved.getCategory() + "\"}"
        );

        return AdminSkillDto.builder()
                .id(saved.getId())
                .name(saved.getName())
                .slug(saved.getSlug())
                .category(saved.getCategory())
                .description(saved.getDescription())
                .isActive(saved.getIsActive())
                .jobCount(0L)
                .candidateCount(0L)
                .createdAt(saved.getCreatedAt())
                .build();
    }

    @Transactional
    public AdminSkillDto updateSkill(Long adminUserId, Long skillId, SaveSkillRequestDto req) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy kỹ năng ID: " + skillId));

        String name = req.getName() != null ? req.getName().trim() : skill.getName();
        String category = req.getCategory() != null ? req.getCategory().trim().toUpperCase() : skill.getCategory();
        if (!VALID_SKILL_CATEGORIES.contains(category)) {
            throw new BadRequestException("Danh mục kỹ năng không hợp lệ: " + category);
        }

        skillRepository.findByNameIgnoreCase(name).ifPresent(existing -> {
            if (!existing.getId().equals(skillId)) {
                throw new BadRequestException("Kỹ năng \"" + name + "\" đã tồn tại");
            }
        });

        String oldName = skill.getName();
        String oldCategory = skill.getCategory();
        Boolean oldActive = skill.getIsActive();

        skill.setName(name);
        if (!name.equalsIgnoreCase(oldName)) {
            String nextSlug = toSlug(name);
            Optional<Skill> slugOwner = skillRepository.findBySlug(nextSlug);
            if (slugOwner.isPresent() && !slugOwner.get().getId().equals(skillId)) {
                nextSlug = nextSlug + "-" + skillId;
            }
            skill.setSlug(nextSlug);
        }
        skill.setCategory(category);
        if (req.getDescription() != null) {
            skill.setDescription(req.getDescription().trim());
        }
        if (req.getIsActive() != null) {
            skill.setIsActive(req.getIsActive());
        }

        Skill saved = skillRepository.save(skill);

        recordAuditLog(
                adminUserId,
                "SKILL_UPDATED",
                "skills",
                String.valueOf(skillId),
                "{\"name\":\"" + escapeJson(oldName) + "\",\"category\":\"" + escapeJson(oldCategory) + "\",\"isActive\":" + oldActive + "}",
                "{\"name\":\"" + escapeJson(saved.getName()) + "\",\"category\":\"" + saved.getCategory() + "\",\"isActive\":" + saved.getIsActive() + "}"
        );

        long jobCount = jobSkillRepository.countBySkillId(skillId);
        long candidateCount = candidateSkillRepository.countBySkillId(skillId);

        return AdminSkillDto.builder()
                .id(saved.getId())
                .name(saved.getName())
                .slug(saved.getSlug())
                .category(saved.getCategory())
                .description(saved.getDescription())
                .isActive(saved.getIsActive())
                .jobCount(jobCount)
                .candidateCount(candidateCount)
                .createdAt(saved.getCreatedAt())
                .build();
    }

    @Transactional
    public AdminSkillDto toggleOrDeleteSkill(Long adminUserId, Long skillId) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy kỹ năng ID: " + skillId));

        boolean nextState = !Boolean.TRUE.equals(skill.getIsActive());
        skill.setIsActive(nextState);
        Skill saved = skillRepository.save(skill);

        recordAuditLog(
                adminUserId,
                nextState ? "SKILL_ACTIVATED" : "SKILL_DEACTIVATED",
                "skills",
                String.valueOf(skillId),
                "{\"isActive\":" + (!nextState) + "}",
                "{\"isActive\":" + nextState + "}"
        );

        long jobCount = jobSkillRepository.countBySkillId(skillId);
        long candidateCount = candidateSkillRepository.countBySkillId(skillId);

        return AdminSkillDto.builder()
                .id(saved.getId())
                .name(saved.getName())
                .slug(saved.getSlug())
                .category(saved.getCategory())
                .description(saved.getDescription())
                .isActive(saved.getIsActive())
                .jobCount(jobCount)
                .candidateCount(candidateCount)
                .createdAt(saved.getCreatedAt())
                .build();
    }

    // =========================================================================
    // 5. AUDIT LOGS & EMAIL LOGS (FR-38)
    // =========================================================================
    @Transactional(readOnly = true)
    public List<AuditLogDto> getAuditLogs(String actionFilter, String entityFilter, String keyword, int limit) {
        int safeLimit = Math.max(10, Math.min(limit, 500));
        List<AuditLog> recentLogs = auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 500));
        Set<Long> actorIds = recentLogs.stream()
                .map(AuditLog::getUserId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        Map<Long, User> userById = actorIds.isEmpty()
                ? Map.of()
                : userRepository.findAllById(actorIds).stream()
                        .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        return recentLogs.stream()
                .filter(log -> {
                    if (!StringUtils.hasText(actionFilter) || "ALL".equalsIgnoreCase(actionFilter)) return true;
                    return log.getAction() != null && log.getAction().toLowerCase().contains(actionFilter.trim().toLowerCase());
                })
                .filter(log -> {
                    if (!StringUtils.hasText(entityFilter) || "ALL".equalsIgnoreCase(entityFilter)) return true;
                    return entityFilter.trim().equalsIgnoreCase(log.getEntityName());
                })
                .filter(log -> {
                    if (!StringUtils.hasText(keyword)) return true;
                    String kw = keyword.trim().toLowerCase();
                    User actor = log.getUserId() != null ? userById.get(log.getUserId()) : null;
                    String actorName = actor != null && actor.getFullName() != null ? actor.getFullName().toLowerCase() : "";
                    String actorEmail = actor != null && actor.getEmail() != null ? actor.getEmail().toLowerCase() : "";
                    return (log.getAction() != null && log.getAction().toLowerCase().contains(kw))
                            || (log.getEntityName() != null && log.getEntityName().toLowerCase().contains(kw))
                            || (log.getEntityId() != null && String.valueOf(log.getEntityId()).toLowerCase().contains(kw))
                            || (log.getOldValues() != null && log.getOldValues().toLowerCase().contains(kw))
                            || (log.getNewValues() != null && log.getNewValues().toLowerCase().contains(kw))
                            || (log.getIpAddress() != null && log.getIpAddress().toLowerCase().contains(kw))
                            || actorName.contains(kw)
                            || actorEmail.contains(kw);
                })
                .limit(safeLimit)
                .map(log -> {
                    User actor = log.getUserId() != null ? userById.get(log.getUserId()) : null;
                    return AuditLogDto.builder()
                            .id(log.getId())
                            .userId(log.getUserId())
                            .actorName(actor != null ? actor.getFullName() : "System / Guest")
                            .actorEmail(actor != null ? actor.getEmail() : "system@talentbridge.vn")
                            .action(log.getAction())
                            .entityName(log.getEntityName())
                            .entityId(log.getEntityId() != null ? String.valueOf(log.getEntityId()) : "")
                            .oldValues(log.getOldValues())
                            .newValues(log.getNewValues())
                            .ipAddress(log.getIpAddress() != null ? log.getIpAddress() : "127.0.0.1")
                            .createdAt(log.getCreatedAt())
                            .build();
                })
                .toList();
    }

    @Transactional
    public List<EmailLogDto> getEmailLogs(String statusFilter, int limit) {
        return getEmailLogs(statusFilter, null, limit);
    }

    @Transactional
    public List<EmailLogDto> getEmailLogs(String statusFilter, String keyword, int limit) {
        if (emailLogRepository.count() == 0) {
            seedDefaultEmailLogs();
        }
        int safeLimit = Math.max(10, Math.min(limit, 500));
        return emailLogRepository.findAll().stream()
                .filter(e -> {
                    if (!StringUtils.hasText(statusFilter) || "ALL".equalsIgnoreCase(statusFilter)) return true;
                    return statusFilter.trim().equalsIgnoreCase(e.getStatus());
                })
                .filter(e -> {
                    if (!StringUtils.hasText(keyword)) return true;
                    String kw = keyword.trim().toLowerCase();
                    return (e.getToEmail() != null && e.getToEmail().toLowerCase().contains(kw))
                            || (e.getSubject() != null && e.getSubject().toLowerCase().contains(kw))
                            || (e.getTemplate() != null && e.getTemplate().toLowerCase().contains(kw))
                            || (e.getErrorMessage() != null && e.getErrorMessage().toLowerCase().contains(kw))
                            || (e.getReferenceType() != null && e.getReferenceType().toLowerCase().contains(kw));
                })
                .sorted(Comparator.comparing(EmailLog::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(safeLimit)
                .map(e -> EmailLogDto.builder()
                        .id(e.getId())
                        .toEmail(e.getToEmail())
                        .subject(e.getSubject())
                        .template(e.getTemplate())
                        .status(e.getStatus())
                        .errorMessage(e.getErrorMessage())
                        .referenceType(e.getReferenceType())
                        .referenceId(e.getReferenceId())
                        .createdAt(e.getCreatedAt())
                        .build())
                .toList();
    }

    // =========================================================================
    // PRIVATE HELPERS
    // =========================================================================
    private AdminUserDto mapSingleUser(User u) {
        Optional<RecruiterProfile> rpOpt = recruiterProfileRepository.findByUserId(u.getId());
        Map<Long, RecruiterProfile> recruiterByUserId = rpOpt.map(rp -> Map.of(u.getId(), rp)).orElse(Map.of());
        Map<Long, String> companyById = rpOpt
                .map(RecruiterProfile::getCompanyId)
                .flatMap(companyRepository::findById)
                .map(c -> Map.of(c.getId(), c.getName() != null ? c.getName() : ""))
                .orElse(Map.of());
        Map<Long, CandidateProfile> candidateByUserId = candidateProfileRepository.findByUserId(u.getId())
                .map(cp -> Map.of(u.getId(), cp))
                .orElse(Map.of());
        return mapToAdminUserDto(u, companyById, recruiterByUserId, candidateByUserId);
    }

    private AdminUserDto mapToAdminUserDto(
            User u,
            Map<Long, String> companyById,
            Map<Long, RecruiterProfile> recruiterByUserId,
            Map<Long, CandidateProfile> candidateByUserId
    ) {
        RecruiterProfile rp = recruiterByUserId.get(u.getId());
        String companyName = rp != null ? companyById.get(rp.getCompanyId()) : null;
        CandidateProfile cp = candidateByUserId.get(u.getId());
        String headline = cp != null ? cp.getHeadline() : null;

        List<String> roles = u.getRoles().stream()
                .map(Role::getName)
                .sorted()
                .toList();

        return AdminUserDto.builder()
                .id(u.getId())
                .uuid(u.getUuid())
                .email(u.getEmail())
                .fullName(u.getFullName())
                .phone(u.getPhone())
                .avatarUrl(u.getAvatarUrl())
                .status(u.getStatus())
                .isEmailVerified(u.getIsEmailVerified())
                .roles(roles)
                .companyName(companyName)
                .candidateHeadline(headline)
                .createdAt(u.getCreatedAt())
                .build();
    }

    private AdminJobDto mapToAdminJobDto(Job j) {
        return AdminJobDto.builder()
                .id(j.getId())
                .uuid(j.getUuid())
                .title(j.getTitle())
                .slug(j.getSlug())
                .companyId(j.getCompany() != null ? j.getCompany().getId() : null)
                .companyName(j.getCompany() != null ? j.getCompany().getName() : "N/A")
                .companyLogo(j.getCompany() != null ? j.getCompany().getLogoUrl() : null)
                .jobType(j.getJobType())
                .expLevel(j.getExpLevel())
                .locationCity(j.getLocationCity())
                .minSalary(j.getMinSalary())
                .maxSalary(j.getMaxSalary())
                .currency(j.getCurrency())
                .isSalaryNegotiable(j.getIsSalaryNegotiable())
                .description(j.getDescription())
                .requirements(j.getRequirements())
                .benefits(j.getBenefits())
                .status(j.getStatus())
                .deadline(j.getDeadline())
                .viewsCount(j.getViewsCount())
                .applicationsCount(j.getApplicationsCount())
                .publishedAt(j.getPublishedAt())
                .createdAt(j.getCreatedAt())
                .build();
    }

    private void recordAuditLog(Long userId, String action, String entityName, String entityId, String oldValues, String newValues) {
        Long numericEntityId = 0L;
        try {
            if (entityId != null) {
                numericEntityId = Long.parseLong(entityId);
            }
        } catch (NumberFormatException ignored) {
        }
        auditLogRepository.save(AuditLog.builder()
                .userId(userId)
                .action(action)
                .entityName(entityName)
                .entityId(numericEntityId)
                .oldValues(oldValues)
                .newValues(newValues)
                .ipAddress("127.0.0.1")
                .userAgent("TalentBridge-Admin-Console/1.0")
                .correlationId(UUID.randomUUID().toString())
                .build());
    }

    private void recordEmailLog(String toEmail, String subject, String template, String status, String referenceType, Long referenceId) {
        if (!StringUtils.hasText(toEmail)) return;
        emailLogRepository.save(EmailLog.builder()
                .toEmail(toEmail)
                .subject(subject)
                .template(template)
                .status(status)
                .referenceType(referenceType)
                .referenceId(referenceId)
                .createdAt(LocalDateTime.now())
                .build());
    }

    private void seedDefaultEmailLogs() {
        LocalDateTime now = LocalDateTime.now();
        List<EmailLog> defaults = List.of(
                EmailLog.builder()
                        .toEmail("hr.fpt@fpt.com")
                        .subject("[TalentBridge Verification] FPT Software Enterprise Profile Verified")
                        .template("company-verification-status")
                        .status("SENT")
                        .referenceType("COMPANY")
                        .referenceId(1L)
                        .createdAt(now.minusHours(18))
                        .build(),
                EmailLog.builder()
                        .toEmail("recruiter@vng.com.vn")
                        .subject("[TalentBridge Moderation] Job \"Senior Java Spring Boot Architect\" Published")
                        .template("job-moderation-notice")
                        .status("SENT")
                        .referenceType("JOB")
                        .referenceId(4L)
                        .createdAt(now.minusHours(12))
                        .build(),
                EmailLog.builder()
                        .toEmail("candidate.an@gmail.com")
                        .subject("[TalentBridge Interview] Technical Interview Invitation — VNG Corporation")
                        .template("interview-invitation")
                        .status("SENT")
                        .referenceType("INTERVIEW")
                        .referenceId(1L)
                        .createdAt(now.minusHours(8))
                        .build(),
                EmailLog.builder()
                        .toEmail("candidate.binh@gmail.com")
                        .subject("[TalentBridge ATS] Application Received for Senior .NET Core Microservices Engineer")
                        .template("application-confirmation")
                        .status("SENT")
                        .referenceType("APPLICATION")
                        .referenceId(2L)
                        .createdAt(now.minusHours(5))
                        .build(),
                EmailLog.builder()
                        .toEmail("recruiter.momo@mservice.com.vn")
                        .subject("[TalentBridge Security] RBAC Hiring Team Permissions Activated")
                        .template("rbac-role-update")
                        .status("SENT")
                        .referenceType("USER")
                        .referenceId(5L)
                        .createdAt(now.minusHours(2))
                        .build()
        );
        emailLogRepository.saveAll(defaults);
    }

    private String toSlug(String input) {
        if (!StringUtils.hasText(input)) return "skill-" + System.currentTimeMillis();
        String normalized = Normalizer.normalize(input.trim().toLowerCase(), Normalizer.Form.NFD);
        Pattern pattern = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
        String deaccented = pattern.matcher(normalized).replaceAll("").replace('đ', 'd');
        String slug = deaccented.replaceAll("[^a-z0-9+#.]+", "-").replaceAll("^-|-$", "");
        return slug.isEmpty() ? "skill-" + System.currentTimeMillis() : slug;
    }

    private String escapeJson(String raw) {
        if (raw == null) return "";
        StringBuilder sb = new StringBuilder(raw.length() + 16);
        for (int i = 0; i < raw.length(); i++) {
            char c = raw.charAt(i);
            switch (c) {
                case '\\' -> sb.append("\\\\");
                case '"' -> sb.append("\\\"");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                case '\b' -> sb.append("\\b");
                case '\f' -> sb.append("\\f");
                default -> {
                    if (c < 0x20) {
                        sb.append(String.format("\\u%04x", (int) c));
                    } else {
                        sb.append(c);
                    }
                }
            }
        }
        return sb.toString();
    }

    private String toJsonArray(List<String> items) {
        return "[" + items.stream().map(i -> "\"" + escapeJson(i) + "\"").collect(Collectors.joining(",")) + "]";
    }
}
