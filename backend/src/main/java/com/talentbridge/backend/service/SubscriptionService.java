package com.talentbridge.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentbridge.backend.dto.SubscriptionDtos.*;
import com.talentbridge.backend.entity.*;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.exception.ResourceNotFoundException;
import com.talentbridge.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class SubscriptionService {

    private static final DateTimeFormatter REF_DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final Set<String> VALID_METHODS = Set.of("VNPAY_QR", "MOMO", "CARD", "BANK_TRANSFER");

    private final SubscriptionPlanRepository planRepository;
    private final UserSubscriptionRepository subscriptionRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final HiringTeamService hiringTeamService;
    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;

    // ------------------------------------------------------------------ Shared Active-Tier Helpers

    public static boolean isPaidTierActive(String tier, LocalDateTime featuredUntil) {
        if (tier == null || "FREE".equalsIgnoreCase(tier.trim()) || tier.isBlank()) {
            return false;
        }
        return featuredUntil == null || featuredUntil.isAfter(LocalDateTime.now());
    }

    public static String effectiveTier(String tier, LocalDateTime featuredUntil) {
        return isPaidTierActive(tier, featuredUntil) ? tier.trim().toUpperCase() : "FREE";
    }

    public static int effectiveWeight(String tier, LocalDateTime featuredUntil, Integer storedWeight) {
        if (!isPaidTierActive(tier, featuredUntil)) {
            return 0;
        }
        if (storedWeight != null && storedWeight > 0) {
            return storedWeight;
        }
        return "VIP".equalsIgnoreCase(tier) ? 20 : "PRO".equalsIgnoreCase(tier) ? 10 : 0;
    }

    public static int computeJobPriorityWeight(String companyEffectiveTier, boolean jobFeaturedActive) {
        if ("VIP".equalsIgnoreCase(companyEffectiveTier)) {
            return jobFeaturedActive ? 30 : 10;
        }
        if ("PRO".equalsIgnoreCase(companyEffectiveTier)) {
            return jobFeaturedActive ? 20 : 5;
        }
        return 0;
    }

    public static boolean isJobFeaturedActive(Job job) {
        if (job == null || !Boolean.TRUE.equals(job.getIsFeatured())) return false;
        Company c = job.getCompany();
        if (c == null || !isPaidTierActive(c.getPlanTier(), c.getFeaturedUntil())) return false;
        return job.getFeaturedUntil() == null || job.getFeaturedUntil().isAfter(LocalDateTime.now());
    }

    // ------------------------------------------------------------------ Public Plans Catalog

    @Transactional(readOnly = true)
    public List<PlanDto> listPlans(String targetRole) {
        List<SubscriptionPlan> plans;
        if (StringUtils.hasText(targetRole)) {
            plans = planRepository.findByTargetRoleAndIsActiveTrueOrderBySortOrderAsc(targetRole.trim().toUpperCase());
        } else {
            plans = planRepository.findByIsActiveTrueOrderByTargetRoleAscSortOrderAsc();
        }
        return plans.stream().map(this::toPlanDto).toList();
    }

    // ------------------------------------------------------------------ Current User / Company Status

    @Transactional(readOnly = true)
    public MySubscriptionStatusDto getMyStatus(Long userId, boolean isRecruiter) {
        String role = isRecruiter ? "RECRUITER" : "CANDIDATE";
        Map<String, SubscriptionPlan> plansByCode = loadPlansMap();

        if (isRecruiter) {
            RecruiterProfile rp = hiringTeamService.requireManager(userId);
            Company company = rp.getCompanyId() != null
                    ? companyRepository.findById(rp.getCompanyId()).filter(c -> c.getDeletedAt() == null).orElse(null)
                    : null;
            if (company == null) {
                throw new BadRequestException("Tài khoản nhà tuyển dụng chưa liên kết công ty.");
            }

            List<UserSubscription> history = subscriptionRepository.findByCompanyIdOrderByCreatedAtDesc(company.getId());
            UserSubscription activeSub = findCurrentActiveSub(history);
            String activeTier = effectiveTier(company.getPlanTier(), company.getFeaturedUntil());
            SubscriptionPlan activePlan = resolvePlanForTier(plansByCode, "RECRUITER", activeTier, activeSub);
            int featuredUsed = (int) jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(company.getId())
                    .stream()
                    .filter(j -> "PUBLISHED".equalsIgnoreCase(j.getStatus()) && isJobFeaturedActive(j))
                    .count();

            LocalDateTime until = isPaidTierActive(company.getPlanTier(), company.getFeaturedUntil())
                    ? company.getFeaturedUntil()
                    : null;

            return MySubscriptionStatusDto.builder()
                    .targetRole(role)
                    .activeTier(activeTier)
                    .activePlanCode(activePlan != null ? activePlan.getCode() : "EMPLOYER_FREE")
                    .activePlanNameVi(activePlan != null ? activePlan.getNameVi() : "Doanh nghiệp Cơ bản")
                    .activePlanNameEn(activePlan != null ? activePlan.getNameEn() : "Employer Starter")
                    .isActivePaidPlan(!"FREE".equals(activeTier))
                    .featuredUntil(until)
                    .daysRemaining(calcDaysRemaining(until))
                    .priorityWeight(effectiveWeight(company.getPlanTier(), company.getFeaturedUntil(), company.getPriorityWeight()))
                    .maxFeaturedJobs(activePlan != null ? activePlan.getMaxFeaturedJobs() : 0)
                    .featuredJobsUsed(featuredUsed)
                    .companySpotlight(!"FREE".equals(activeTier))
                    .profileBoost(false)
                    .companyId(company.getId())
                    .companyName(company.getName())
                    .currentSubscription(activeSub != null ? toRecordDto(activeSub, plansByCode) : null)
                    .history(history.stream().map(s -> toRecordDto(s, plansByCode)).toList())
                    .build();
        } else {
            CandidateProfile cp = candidateProfileRepository.findByUserId(userId).orElse(null);
            List<UserSubscription> history = subscriptionRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                    .filter(s -> "CANDIDATE".equalsIgnoreCase(s.getTargetRole()))
                    .toList();
            UserSubscription activeSub = findCurrentActiveSub(history);
            String storedTier = cp != null ? cp.getPlanTier() : "FREE";
            LocalDateTime storedUntil = cp != null ? cp.getFeaturedUntil() : null;
            Integer storedWeight = cp != null ? cp.getPriorityWeight() : 0;
            String activeTier = effectiveTier(storedTier, storedUntil);
            SubscriptionPlan activePlan = resolvePlanForTier(plansByCode, "CANDIDATE", activeTier, activeSub);
            LocalDateTime until = isPaidTierActive(storedTier, storedUntil) ? storedUntil : null;

            return MySubscriptionStatusDto.builder()
                    .targetRole(role)
                    .activeTier(activeTier)
                    .activePlanCode(activePlan != null ? activePlan.getCode() : "CANDIDATE_FREE")
                    .activePlanNameVi(activePlan != null ? activePlan.getNameVi() : "Ứng viên Cơ bản")
                    .activePlanNameEn(activePlan != null ? activePlan.getNameEn() : "Candidate Starter")
                    .isActivePaidPlan(!"FREE".equals(activeTier))
                    .featuredUntil(until)
                    .daysRemaining(calcDaysRemaining(until))
                    .priorityWeight(effectiveWeight(storedTier, storedUntil, storedWeight))
                    .maxFeaturedJobs(0)
                    .featuredJobsUsed(0)
                    .companySpotlight(false)
                    .profileBoost(!"FREE".equals(activeTier))
                    .currentSubscription(activeSub != null ? toRecordDto(activeSub, plansByCode) : null)
                    .history(history.stream().map(s -> toRecordDto(s, plansByCode)).toList())
                    .build();
        }
    }

    // ------------------------------------------------------------------ Checkout & Activation

    @Transactional
    public CheckoutResponseDto checkout(Long userId, boolean isRecruiter, CheckoutRequestDto req) {
        String expectedRole = isRecruiter ? "RECRUITER" : "CANDIDATE";
        SubscriptionPlan plan = planRepository.findByCodeAndIsActiveTrue(req.getPlanCode().trim().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Gói cước không tồn tại: " + req.getPlanCode()));

        if (!expectedRole.equalsIgnoreCase(plan.getTargetRole())) {
            throw new BadRequestException(
                    isRecruiter
                            ? "Tài khoản Nhà tuyển dụng chỉ có thể đăng ký các gói dành cho Doanh nghiệp."
                            : "Tài khoản Ứng viên chỉ có thể đăng ký các gói dành cho Ứng viên."
            );
        }

        if ("FREE".equalsIgnoreCase(plan.getTier())) {
            MySubscriptionStatusDto downgraded = cancelActivePlan(userId, isRecruiter);
            return CheckoutResponseDto.builder()
                    .transactionRef("FREE-SWITCH")
                    .amountPaid(BigDecimal.ZERO)
                    .currency(plan.getCurrency())
                    .message("Đã chuyển về gói Miễn phí thành công.")
                    .status(downgraded)
                    .build();
        }

        String billingCycle = normalizeCycle(req.getBillingCycle());
        String paymentMethod = normalizeMethod(req.getPaymentMethod());
        BigDecimal amountPaid = computeCyclePrice(plan.getPriceMonthly(), billingCycle);
        int durationDays = computeCycleDays(billingCycle, plan.getDurationDays());
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime endsAt = now.plusDays(durationDays);
        String txRef = buildTransactionRef(plan.getTier());

        Long companyId = null;
        if (isRecruiter) {
            RecruiterProfile manager = hiringTeamService.requireManager(userId);
            if (manager.getCompanyId() == null) {
                throw new BadRequestException("Tài khoản nhà tuyển dụng chưa liên kết doanh nghiệp.");
            }
            Company company = companyRepository.findByIdForUpdate(manager.getCompanyId())
                    .or(() -> companyRepository.findById(manager.getCompanyId()))
                    .filter(c -> c.getDeletedAt() == null)
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy doanh nghiệp"));
            if ("REJECTED".equalsIgnoreCase(company.getVerificationStatus())) {
                throw new BadRequestException("Doanh nghiệp đã bị từ chối xác minh, không thể đăng ký gói nổi bật.");
            }
            companyId = company.getId();

            // Preserve remaining paid days when renewing the same active paid tier (capped at 3 years max)
            LocalDateTime maxEndsAt = now.plusYears(3);
            if (plan.getTier().equalsIgnoreCase(effectiveTier(company.getPlanTier(), company.getFeaturedUntil()))
                    && company.getFeaturedUntil() != null
                    && company.getFeaturedUntil().isAfter(now)) {
                endsAt = company.getFeaturedUntil().plusDays(durationDays);
                if (endsAt.isAfter(maxEndsAt)) {
                    endsAt = maxEndsAt;
                }
            }

            // Cancel any previous active subscription for this company
            for (UserSubscription prev : subscriptionRepository.findByCompanyIdAndStatusOrderByCreatedAtDesc(companyId, "ACTIVE")) {
                prev.setStatus("CANCELLED");
                subscriptionRepository.save(prev);
            }

            // Activate new tier on Company
            company.setPlanTier(plan.getTier().toUpperCase());
            company.setFeaturedUntil(endsAt);
            company.setPriorityWeight(plan.getPriorityWeight());
            companyRepository.save(company);

            // Sync company jobs priority + auto-spotlight newest published job if none featured yet
            syncCompanyJobsForPlan(company, plan, endsAt);
        } else {
            CandidateProfile cp = candidateProfileRepository.findByUserId(userId)
                    .orElseGet(() -> candidateProfileRepository.save(CandidateProfile.builder().userId(userId).build()));

            LocalDateTime maxEndsAt = now.plusYears(3);
            if (plan.getTier().equalsIgnoreCase(effectiveTier(cp.getPlanTier(), cp.getFeaturedUntil()))
                    && cp.getFeaturedUntil() != null
                    && cp.getFeaturedUntil().isAfter(now)) {
                endsAt = cp.getFeaturedUntil().plusDays(durationDays);
                if (endsAt.isAfter(maxEndsAt)) {
                    endsAt = maxEndsAt;
                }
            }

            // Cancel any previous active candidate subscription
            for (UserSubscription prev : subscriptionRepository.findByUserIdAndTargetRoleAndStatusOrderByCreatedAtDesc(userId, "CANDIDATE", "ACTIVE")) {
                prev.setStatus("CANCELLED");
                subscriptionRepository.save(prev);
            }

            cp.setPlanTier(plan.getTier().toUpperCase());
            cp.setFeaturedUntil(endsAt);
            cp.setPriorityWeight(plan.getPriorityWeight());
            candidateProfileRepository.save(cp);
        }

        UserSubscription savedSub = subscriptionRepository.save(UserSubscription.builder()
                .uuid(UUID.randomUUID().toString())
                .userId(userId)
                .companyId(companyId)
                .planId(plan.getId())
                .planCode(plan.getCode())
                .targetRole(expectedRole)
                .tier(plan.getTier().toUpperCase())
                .status("ACTIVE")
                .billingCycle(billingCycle)
                .amountPaid(amountPaid)
                .currency(plan.getCurrency())
                .paymentMethod(paymentMethod)
                .transactionRef(txRef)
                .startsAt(now)
                .endsAt(endsAt)
                .autoRenew(Boolean.TRUE.equals(req.getAutoRenew()))
                .build());

        // Send in-app confirmation notification
        notificationService.notify(
                userId,
                "SYSTEM",
                "Kích hoạt thành công gói " + plan.getNameVi(),
                "Mã giao dịch " + txRef + " đã được xác nhận. Quyền lợi nổi bật & ưu tiên hiển thị có hiệu lực trong " + durationDays + " ngày.",
                "SUBSCRIPTION",
                savedSub.getId()
        );

        log.info("Activated subscription {} ({}) for user={} company={} txRef={}",
                plan.getCode(), billingCycle, userId, companyId, txRef);

        String successMsg = isRecruiter
                ? "Kích hoạt thành công gói " + plan.getNameVi() + "! Công ty và tin nổi bật của bạn đã được ưu tiên lên Trang chủ."
                : "Kích hoạt thành công gói " + plan.getNameVi() + "! Hồ sơ của bạn đã được gắn huy hiệu và ưu tiên hiển thị với Nhà tuyển dụng.";

        return CheckoutResponseDto.builder()
                .transactionRef(txRef)
                .amountPaid(amountPaid)
                .currency(plan.getCurrency())
                .message(successMsg)
                .status(getMyStatus(userId, isRecruiter))
                .build();
    }

    // ------------------------------------------------------------------ Cancel Paid Plan

    @Transactional
    public MySubscriptionStatusDto cancelActivePlan(Long userId, boolean isRecruiter) {
        if (isRecruiter) {
            RecruiterProfile manager = hiringTeamService.requireManager(userId);
            if (manager.getCompanyId() == null) {
                throw new BadRequestException("Tài khoản nhà tuyển dụng chưa liên kết doanh nghiệp.");
            }
            Company company = companyRepository.findByIdForUpdate(manager.getCompanyId())
                    .or(() -> companyRepository.findById(manager.getCompanyId()))
                    .filter(c -> c.getDeletedAt() == null)
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy doanh nghiệp"));

            for (UserSubscription prev : subscriptionRepository.findByCompanyIdAndStatusOrderByCreatedAtDesc(company.getId(), "ACTIVE")) {
                prev.setStatus("CANCELLED");
                subscriptionRepository.save(prev);
            }

            company.setPlanTier("FREE");
            company.setFeaturedUntil(null);
            company.setPriorityWeight(0);
            companyRepository.save(company);

            // Reset all jobs back to FREE priority
            List<Job> jobs = jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(company.getId());
            for (Job j : jobs) {
                j.setIsFeatured(false);
                j.setFeaturedUntil(null);
                j.setPriorityWeight(0);
            }
            jobRepository.saveAll(jobs);
        } else {
            CandidateProfile cp = candidateProfileRepository.findByUserId(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ ứng viên"));

            for (UserSubscription prev : subscriptionRepository.findByUserIdAndTargetRoleAndStatusOrderByCreatedAtDesc(userId, "CANDIDATE", "ACTIVE")) {
                prev.setStatus("CANCELLED");
                subscriptionRepository.save(prev);
            }

            cp.setPlanTier("FREE");
            cp.setFeaturedUntil(null);
            cp.setPriorityWeight(0);
            candidateProfileRepository.save(cp);
        }

        return getMyStatus(userId, isRecruiter);
    }

    // ------------------------------------------------------------------ Employer Per-Job Spotlight Toggle

    @Transactional
    public ToggleJobFeatureResponseDto toggleJobFeature(Long recruiterUserId, Long jobId, boolean featured) {
        RecruiterProfile manager = hiringTeamService.requireManager(recruiterUserId);
        if (manager.getCompanyId() == null) {
            throw new BadRequestException("Tài khoản nhà tuyển dụng chưa liên kết doanh nghiệp.");
        }
        // Acquire pessimistic write lock on owning Company to serialize concurrent spotlight quota checks
        Company lockedCompany = companyRepository.findByIdForUpdate(manager.getCompanyId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy doanh nghiệp"));

        Job job = jobRepository.findByIdWithCompany(jobId)
                .filter(j -> j.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tuyển dụng #" + jobId));

        Company company = job.getCompany();
        if (company == null || !company.getId().equals(lockedCompany.getId())) {
            throw new AccessDeniedException("Bạn không có quyền chỉnh sửa tin tuyển dụng của công ty khác.");
        }
        company = lockedCompany;

        String tier = effectiveTier(company.getPlanTier(), company.getFeaturedUntil());
        SubscriptionPlan activePlan = resolvePlanForTier(loadPlansMap(), "RECRUITER", tier, null);
        int maxFeatured = activePlan != null ? activePlan.getMaxFeaturedJobs() : 0;

        if (featured) {
            if ("FREE".equals(tier) || maxFeatured <= 0) {
                throw new BadRequestException("Vui lòng nâng cấp lên gói Doanh nghiệp VIP để đẩy nổi bật tin tuyển dụng lên Trang chủ.");
            }
            if (!"PUBLISHED".equalsIgnoreCase(job.getStatus())) {
                throw new BadRequestException("Chỉ có thể đẩy nổi bật tin tuyển dụng đang ở trạng thái Đang mở (PUBLISHED).");
            }
            if (job.getDeadline() != null && job.getDeadline().isBefore(LocalDateTime.now())) {
                throw new BadRequestException("Tin tuyển dụng đã quá hạn nộp hồ sơ, vui lòng gia hạn trước khi đẩy nổi bật.");
            }

            boolean alreadyFeatured = isJobFeaturedActive(job);
            List<Job> companyJobs = jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(company.getId());
            int currentCount = (int) companyJobs.stream()
                    .filter(j -> "PUBLISHED".equalsIgnoreCase(j.getStatus()) && isJobFeaturedActive(j))
                    .count();
            if (!alreadyFeatured && currentCount >= maxFeatured) {
                throw new BadRequestException(String.format(
                        "Công ty đã sử dụng hết %d/%d tin nổi bật của gói %s. Hãy tắt bớt tin cũ hoặc nâng cấp gói VIP.",
                        currentCount, maxFeatured, activePlan != null ? activePlan.getNameVi() : tier));
            }

            job.setIsFeatured(true);
            job.setFeaturedUntil(company.getFeaturedUntil());
            job.setPriorityWeight(computeJobPriorityWeight(tier, true));
        } else {
            job.setIsFeatured(false);
            job.setFeaturedUntil(null);
            job.setPriorityWeight(computeJobPriorityWeight(tier, false));
        }

        jobRepository.save(job);

        int updatedUsed = (int) jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(company.getId())
                .stream()
                .filter(j -> "PUBLISHED".equalsIgnoreCase(j.getStatus()) && isJobFeaturedActive(j))
                .count();

        String msg = featured
                ? "Đã bật Nổi bật (Spotlight) cho tin \"" + job.getTitle() + "\" — tin sẽ được ưu tiên hiển thị lên Trang chủ!"
                : "Đã tắt Nổi bật cho tin \"" + job.getTitle() + "\".";

        return ToggleJobFeatureResponseDto.builder()
                .jobId(job.getId())
                .featured(Boolean.TRUE.equals(job.getIsFeatured()))
                .priorityWeight(job.getPriorityWeight())
                .featuredJobsUsed(updatedUsed)
                .maxFeaturedJobs(maxFeatured)
                .message(msg)
                .build();
    }

    // ------------------------------------------------------------------ Scheduled Expiry Sweeper

    /**
     * Periodically downgrades expired VIP/PRO subscriptions, companies, jobs, and candidate profiles
     * so SQL search/homepage priority_weight sorting stays synchronized with expiry timestamps.
     */
    @Scheduled(fixedDelayString = "${app.subscription.expiry-sweep-ms:300000}", initialDelayString = "${app.subscription.expiry-sweep-initial-ms:15000}")
    @Transactional
    public int sweepExpiredSubscriptions() {
        LocalDateTime now = LocalDateTime.now();
        int downgradedCount = 0;

        List<UserSubscription> expiredSubs = subscriptionRepository.findByStatusAndEndsAtBefore("ACTIVE", now);
        if (!expiredSubs.isEmpty()) {
            for (UserSubscription sub : expiredSubs) {
                sub.setStatus("EXPIRED");
            }
            subscriptionRepository.saveAll(expiredSubs);
            downgradedCount += expiredSubs.size();
        }

        List<Company> expiredCompanies = companyRepository.findByPlanTierNotAndFeaturedUntilBefore("FREE", now);
        for (Company company : expiredCompanies) {
            company.setPlanTier("FREE");
            company.setFeaturedUntil(null);
            company.setPriorityWeight(0);
            companyRepository.save(company);

            List<Job> companyJobs = jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(company.getId());
            for (Job job : companyJobs) {
                job.setIsFeatured(false);
                job.setFeaturedUntil(null);
                job.setPriorityWeight(0);
            }
            if (!companyJobs.isEmpty()) {
                jobRepository.saveAll(companyJobs);
            }
            downgradedCount++;
        }

        List<Job> expiredFeaturedJobs = jobRepository.findByIsFeaturedTrueAndFeaturedUntilBefore(now);
        if (!expiredFeaturedJobs.isEmpty()) {
            for (Job job : expiredFeaturedJobs) {
                Company c = job.getCompany();
                String companyTier = c != null ? effectiveTier(c.getPlanTier(), c.getFeaturedUntil()) : "FREE";
                job.setIsFeatured(false);
                job.setFeaturedUntil(null);
                job.setPriorityWeight(computeJobPriorityWeight(companyTier, false));
            }
            jobRepository.saveAll(expiredFeaturedJobs);
            downgradedCount += expiredFeaturedJobs.size();
        }

        List<CandidateProfile> expiredCandidates = candidateProfileRepository.findByPlanTierNotAndFeaturedUntilBefore("FREE", now);
        if (!expiredCandidates.isEmpty()) {
            for (CandidateProfile cp : expiredCandidates) {
                cp.setPlanTier("FREE");
                cp.setFeaturedUntil(null);
                cp.setPriorityWeight(0);
            }
            candidateProfileRepository.saveAll(expiredCandidates);
            downgradedCount += expiredCandidates.size();
        }

        if (downgradedCount > 0) {
            log.info("Subscription expiry sweep downgraded {} expired records", downgradedCount);
        }
        return downgradedCount;
    }

    // ------------------------------------------------------------------ Internal Helpers

    private void syncCompanyJobsForPlan(Company company, SubscriptionPlan plan, LocalDateTime endsAt) {
        String tier = plan.getTier().toUpperCase();
        int maxFeatured = plan.getMaxFeaturedJobs() != null ? plan.getMaxFeaturedJobs() : 0;
        List<Job> jobs = jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(company.getId());

        int keptFeatured = 0;
        for (Job j : jobs) {
            boolean isOpen = "PUBLISHED".equalsIgnoreCase(j.getStatus())
                    && (j.getDeadline() == null || j.getDeadline().isAfter(LocalDateTime.now()));
            if (Boolean.TRUE.equals(j.getIsFeatured()) && isOpen && keptFeatured < maxFeatured) {
                j.setFeaturedUntil(endsAt);
                j.setPriorityWeight(computeJobPriorityWeight(tier, true));
                keptFeatured++;
            } else {
                j.setIsFeatured(false);
                j.setFeaturedUntil(null);
                j.setPriorityWeight(computeJobPriorityWeight(tier, false));
            }
        }

        // If company just upgraded and has 0 featured jobs yet, auto-spotlight newest open job for instant Homepage impact!
        if (keptFeatured == 0 && maxFeatured > 0) {
            for (Job j : jobs) {
                boolean isOpen = "PUBLISHED".equalsIgnoreCase(j.getStatus())
                        && (j.getDeadline() == null || j.getDeadline().isAfter(LocalDateTime.now()));
                if (isOpen) {
                    j.setIsFeatured(true);
                    j.setFeaturedUntil(endsAt);
                    j.setPriorityWeight(computeJobPriorityWeight(tier, true));
                    break;
                }
            }
        }
        jobRepository.saveAll(jobs);
    }

    private UserSubscription findCurrentActiveSub(List<UserSubscription> history) {
        LocalDateTime now = LocalDateTime.now();
        return history.stream()
                .filter(s -> "ACTIVE".equalsIgnoreCase(s.getStatus())
                        && (s.getEndsAt() == null || s.getEndsAt().isAfter(now)))
                .findFirst()
                .orElse(null);
    }

    private SubscriptionPlan resolvePlanForTier(
            Map<String, SubscriptionPlan> plansByCode,
            String role,
            String tier,
            UserSubscription activeSub
    ) {
        if (activeSub != null && !"FREE".equalsIgnoreCase(tier) && plansByCode.containsKey(activeSub.getPlanCode())) {
            return plansByCode.get(activeSub.getPlanCode());
        }
        String code = ("RECRUITER".equalsIgnoreCase(role) ? "EMPLOYER_" : "CANDIDATE_") + tier.toUpperCase();
        return plansByCode.get(code);
    }

    private Map<String, SubscriptionPlan> loadPlansMap() {
        Map<String, SubscriptionPlan> map = new HashMap<>();
        for (SubscriptionPlan p : planRepository.findAll()) {
            map.put(p.getCode(), p);
        }
        return map;
    }

    private PlanDto toPlanDto(SubscriptionPlan p) {
        BigDecimal monthly = p.getPriceMonthly() != null ? p.getPriceMonthly() : BigDecimal.ZERO;
        return PlanDto.builder()
                .id(p.getId())
                .code(p.getCode())
                .targetRole(p.getTargetRole())
                .tier(p.getTier())
                .nameVi(p.getNameVi())
                .nameEn(p.getNameEn())
                .taglineVi(p.getTaglineVi())
                .taglineEn(p.getTaglineEn())
                .priceMonthly(monthly)
                .priceQuarterly(computeCyclePrice(monthly, "QUARTERLY"))
                .priceYearly(computeCyclePrice(monthly, "YEARLY"))
                .currency(p.getCurrency())
                .durationDays(p.getDurationDays())
                .maxFeaturedJobs(p.getMaxFeaturedJobs())
                .companySpotlight(p.getCompanySpotlight())
                .profileBoost(p.getProfileBoost())
                .priorityWeight(p.getPriorityWeight())
                .badgeLabel(p.getBadgeLabel())
                .featuresVi(parseJsonList(p.getFeaturesViJson()))
                .featuresEn(parseJsonList(p.getFeaturesEnJson()))
                .isPopular(p.getIsPopular())
                .build();
    }

    private SubscriptionRecordDto toRecordDto(UserSubscription s, Map<String, SubscriptionPlan> plansByCode) {
        SubscriptionPlan plan = plansByCode.get(s.getPlanCode());
        return SubscriptionRecordDto.builder()
                .id(s.getId())
                .uuid(s.getUuid())
                .planCode(s.getPlanCode())
                .planNameVi(plan != null ? plan.getNameVi() : s.getPlanCode())
                .planNameEn(plan != null ? plan.getNameEn() : s.getPlanCode())
                .targetRole(s.getTargetRole())
                .tier(s.getTier())
                .status(s.getStatus())
                .billingCycle(s.getBillingCycle())
                .amountPaid(s.getAmountPaid())
                .currency(s.getCurrency())
                .paymentMethod(s.getPaymentMethod())
                .transactionRef(s.getTransactionRef())
                .startsAt(s.getStartsAt())
                .endsAt(s.getEndsAt())
                .autoRenew(s.getAutoRenew())
                .createdAt(s.getCreatedAt())
                .build();
    }

    private List<String> parseJsonList(String json) {
        if (!StringUtils.hasText(json)) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    public static BigDecimal computeCyclePrice(BigDecimal monthly, String billingCycle) {
        if (monthly == null || monthly.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }
        return switch (normalizeCycle(billingCycle)) {
            case "QUARTERLY" -> monthly.multiply(BigDecimal.valueOf(3))
                    .multiply(new BigDecimal("0.90"))
                    .setScale(0, RoundingMode.HALF_UP);
            case "YEARLY" -> monthly.multiply(BigDecimal.valueOf(12))
                    .multiply(new BigDecimal("0.80"))
                    .setScale(0, RoundingMode.HALF_UP);
            default -> monthly.setScale(0, RoundingMode.HALF_UP);
        };
    }

    private static int computeCycleDays(String billingCycle, Integer baseDays) {
        int base = baseDays != null && baseDays > 0 ? baseDays : 30;
        return switch (normalizeCycle(billingCycle)) {
            case "QUARTERLY" -> base * 3;
            case "YEARLY" -> 365;
            default -> base;
        };
    }

    private static String normalizeCycle(String raw) {
        if ("QUARTERLY".equalsIgnoreCase(raw)) return "QUARTERLY";
        if ("YEARLY".equalsIgnoreCase(raw)) return "YEARLY";
        return "MONTHLY";
    }

    private static String normalizeMethod(String raw) {
        if (raw != null && VALID_METHODS.contains(raw.trim().toUpperCase())) {
            return raw.trim().toUpperCase();
        }
        return "VNPAY_QR";
    }

    private static Long calcDaysRemaining(LocalDateTime until) {
        if (until == null) return 0L;
        long days = Duration.between(LocalDateTime.now(), until).toDays();
        return Math.max(0L, days + 1L);
    }

    private static String buildTransactionRef(String tier) {
        String rand = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "TB-" + tier.toUpperCase() + "-" + LocalDateTime.now().format(REF_DATE_FMT) + "-" + rand;
    }
}
