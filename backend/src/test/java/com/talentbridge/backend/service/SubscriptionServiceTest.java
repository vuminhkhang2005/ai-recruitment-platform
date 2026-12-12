package com.talentbridge.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentbridge.backend.dto.SubscriptionDtos.*;
import com.talentbridge.backend.entity.*;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SubscriptionServiceTest {

    @Mock private SubscriptionPlanRepository planRepository;
    @Mock private UserSubscriptionRepository subscriptionRepository;
    @Mock private CompanyRepository companyRepository;
    @Mock private JobRepository jobRepository;
    @Mock private CandidateProfileRepository candidateProfileRepository;
    @Mock private RecruiterProfileRepository recruiterProfileRepository;
    @Mock private HiringTeamService hiringTeamService;
    @Mock private NotificationService notificationService;

    private SubscriptionService service;
    private SubscriptionPlan employerVipPlan;
    private SubscriptionPlan employerProPlan;
    private SubscriptionPlan candidateVipPlan;

    @BeforeEach
    void setUp() {
        service = new SubscriptionService(
                planRepository,
                subscriptionRepository,
                companyRepository,
                jobRepository,
                candidateProfileRepository,
                recruiterProfileRepository,
                hiringTeamService,
                notificationService,
                new ObjectMapper()
        );

        employerProPlan = SubscriptionPlan.builder()
                .id(2L).code("EMPLOYER_PRO").targetRole("RECRUITER").tier("PRO")
                .nameVi("Doanh nghiệp Pro").nameEn("Employer Pro")
                .priceMonthly(new BigDecimal("1990000")).currency("VND").durationDays(30)
                .maxFeaturedJobs(1).companySpotlight(true).profileBoost(false).priorityWeight(10)
                .featuresViJson("[\"PRO\"]").featuresEnJson("[\"PRO\"]")
                .build();

        employerVipPlan = SubscriptionPlan.builder()
                .id(3L).code("EMPLOYER_VIP").targetRole("RECRUITER").tier("VIP")
                .nameVi("Doanh nghiệp VIP Partner").nameEn("Employer VIP Partner")
                .priceMonthly(new BigDecimal("4990000")).currency("VND").durationDays(30)
                .maxFeaturedJobs(10).companySpotlight(true).profileBoost(false).priorityWeight(20)
                .featuresViJson("[\"VIP\"]").featuresEnJson("[\"VIP\"]")
                .build();

        candidateVipPlan = SubscriptionPlan.builder()
                .id(6L).code("CANDIDATE_VIP").targetRole("CANDIDATE").tier("VIP")
                .nameVi("Ứng viên VIP").nameEn("Candidate VIP")
                .priceMonthly(new BigDecimal("299000")).currency("VND").durationDays(30)
                .maxFeaturedJobs(0).companySpotlight(false).profileBoost(true).priorityWeight(20)
                .featuresViJson("[\"VIP\"]").featuresEnJson("[\"VIP\"]")
                .build();
    }

    @Test
    void cyclePricing_applies10PercentQuarterlyAnd20PercentYearlyDiscount() {
        BigDecimal monthly = new BigDecimal("1000000");
        assertEquals(new BigDecimal("1000000"), SubscriptionService.computeCyclePrice(monthly, "MONTHLY"));
        assertEquals(new BigDecimal("2700000"), SubscriptionService.computeCyclePrice(monthly, "QUARTERLY"));
        assertEquals(new BigDecimal("9600000"), SubscriptionService.computeCyclePrice(monthly, "YEARLY"));
    }

    @Test
    void expiredSubscription_automaticallyFallsBackToFreeWeightZero() {
        LocalDateTime past = LocalDateTime.now().minusMinutes(5);
        LocalDateTime future = LocalDateTime.now().plusDays(15);

        assertEquals("FREE", SubscriptionService.effectiveTier("VIP", past));
        assertEquals(0, SubscriptionService.effectiveWeight("VIP", past, 20));
        assertEquals("VIP", SubscriptionService.effectiveTier("VIP", future));
        assertEquals(20, SubscriptionService.effectiveWeight("VIP", future, 20));
        assertEquals(30, SubscriptionService.computeJobPriorityWeight("VIP", true));
        assertEquals(10, SubscriptionService.computeJobPriorityWeight("VIP", false));
        assertEquals(20, SubscriptionService.computeJobPriorityWeight("PRO", true));
        assertEquals(5, SubscriptionService.computeJobPriorityWeight("PRO", false));
        assertEquals(0, SubscriptionService.computeJobPriorityWeight("FREE", true));
    }

    @Test
    void checkout_rejectsCrossRolePlanPurchase() {
        when(planRepository.findByCodeAndIsActiveTrue("EMPLOYER_VIP")).thenReturn(Optional.of(employerVipPlan));
        CheckoutRequestDto req = CheckoutRequestDto.builder().planCode("EMPLOYER_VIP").build();

        assertThrows(BadRequestException.class, () -> service.checkout(12L, false, req));

        when(planRepository.findByCodeAndIsActiveTrue("CANDIDATE_VIP")).thenReturn(Optional.of(candidateVipPlan));
        CheckoutRequestDto req2 = CheckoutRequestDto.builder().planCode("CANDIDATE_VIP").build();

        assertThrows(BadRequestException.class, () -> service.checkout(2L, true, req2));
    }

    @Test
    void employerVipCheckout_activatesCompanyAndAutoSpotlightsNewestJob_andCancelResetsAll() {
        Company fpt = Company.builder()
                .id(1L).name("FPT Software").verificationStatus("VERIFIED")
                .planTier("FREE").priorityWeight(0).build();
        RecruiterProfile rp = RecruiterProfile.builder().id(1L).userId(2L).companyId(1L).teamRole("ADMIN").build();
        Job openJob = Job.builder()
                .id(10L).title("Senior Java Engineer").company(fpt).status("PUBLISHED")
                .deadline(LocalDateTime.now().plusDays(20)).isFeatured(false).priorityWeight(0).build();

        when(planRepository.findByCodeAndIsActiveTrue("EMPLOYER_VIP")).thenReturn(Optional.of(employerVipPlan));
        when(planRepository.findAll()).thenReturn(List.of(employerProPlan, employerVipPlan));
        when(hiringTeamService.requireManager(2L)).thenReturn(rp);
        when(companyRepository.findById(1L)).thenReturn(Optional.of(fpt));
        when(subscriptionRepository.findByCompanyIdAndStatusOrderByCreatedAtDesc(1L, "ACTIVE")).thenReturn(List.of());
        when(subscriptionRepository.findByCompanyIdOrderByCreatedAtDesc(1L)).thenReturn(List.of());
        when(jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(1L)).thenReturn(List.of(openJob));
        when(subscriptionRepository.save(any(UserSubscription.class))).thenAnswer(inv -> {
            UserSubscription s = inv.getArgument(0);
            s.setId(99L);
            return s;
        });

        CheckoutResponseDto res = service.checkout(2L, true, CheckoutRequestDto.builder()
                .planCode("EMPLOYER_VIP").billingCycle("MONTHLY").paymentMethod("VNPAY_QR").build());

        assertEquals("VIP", fpt.getPlanTier());
        assertEquals(20, fpt.getPriorityWeight());
        assertTrue(Boolean.TRUE.equals(openJob.getIsFeatured()));
        assertEquals(30, openJob.getPriorityWeight());
        assertEquals(new BigDecimal("4990000"), res.getAmountPaid());
        assertTrue(res.getTransactionRef().startsWith("TB-VIP-"));

        // Now cancel plan -> company and job reset cleanly to FREE
        MySubscriptionStatusDto afterCancel = service.cancelActivePlan(2L, true);
        assertEquals("FREE", fpt.getPlanTier());
        assertEquals(0, fpt.getPriorityWeight());
        assertFalse(Boolean.TRUE.equals(openJob.getIsFeatured()));
        assertEquals(0, openJob.getPriorityWeight());
        assertEquals("FREE", afterCancel.getActiveTier());
    }

    @Test
    void toggleJobFeature_enforcesPlanQuotaStrictly() {
        LocalDateTime future = LocalDateTime.now().plusDays(20);
        Company company = Company.builder()
                .id(1L).name("FPT Software").verificationStatus("VERIFIED")
                .planTier("PRO").featuredUntil(future).priorityWeight(10).build();
        RecruiterProfile rp = RecruiterProfile.builder().id(1L).userId(2L).companyId(1L).teamRole("ADMIN").build();
        Job alreadyFeaturedJob = Job.builder()
                .id(10L).title("Job 1").company(company).status("PUBLISHED")
                .deadline(future).isFeatured(true).featuredUntil(future).priorityWeight(20).build();
        Job secondJob = Job.builder()
                .id(11L).title("Job 2").company(company).status("PUBLISHED")
                .deadline(future).isFeatured(false).priorityWeight(5).build();

        when(hiringTeamService.requireManager(2L)).thenReturn(rp);
        when(companyRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(company));
        when(jobRepository.findByIdWithCompany(11L)).thenReturn(Optional.of(secondJob));
        when(planRepository.findAll()).thenReturn(List.of(employerProPlan)); // maxFeaturedJobs = 1
        when(jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(1L))
                .thenReturn(List.of(alreadyFeaturedJob, secondJob));

        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> service.toggleJobFeature(2L, 11L, true));
        assertTrue(ex.getMessage().contains("1/1"));
    }

    @Test
    void sweepExpiredSubscriptions_downgradesExpiredCompanyJobsCandidateAndSubs() {
        LocalDateTime past = LocalDateTime.now().minusHours(2);
        Company expiredCompany = Company.builder()
                .id(5L).name("Expired Corp").planTier("VIP").featuredUntil(past).priorityWeight(20).build();
        Job expiredJob = Job.builder()
                .id(55L).title("VIP Job").company(expiredCompany).status("PUBLISHED")
                .isFeatured(true).featuredUntil(past).priorityWeight(30).build();
        CandidateProfile expiredCandidate = CandidateProfile.builder()
                .id(9L).userId(90L).planTier("VIP").featuredUntil(past).priorityWeight(20).build();
        UserSubscription expiredSub = UserSubscription.builder()
                .id(77L).status("ACTIVE").endsAt(past).build();

        when(subscriptionRepository.findByStatusAndEndsAtBefore(eq("ACTIVE"), any(LocalDateTime.class)))
                .thenReturn(List.of(expiredSub));
        when(companyRepository.findByPlanTierNotAndFeaturedUntilBefore(eq("FREE"), any(LocalDateTime.class)))
                .thenReturn(List.of(expiredCompany));
        when(jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(5L))
                .thenReturn(List.of(expiredJob));
        when(jobRepository.findByIsFeaturedTrueAndFeaturedUntilBefore(any(LocalDateTime.class)))
                .thenReturn(List.of());
        when(candidateProfileRepository.findByPlanTierNotAndFeaturedUntilBefore(eq("FREE"), any(LocalDateTime.class)))
                .thenReturn(List.of(expiredCandidate));

        int count = service.sweepExpiredSubscriptions();

        assertEquals(3, count);
        assertEquals("EXPIRED", expiredSub.getStatus());
        assertEquals("FREE", expiredCompany.getPlanTier());
        assertNull(expiredCompany.getFeaturedUntil());
        assertEquals(0, expiredCompany.getPriorityWeight());
        assertFalse(Boolean.TRUE.equals(expiredJob.getIsFeatured()));
        assertEquals(0, expiredJob.getPriorityWeight());
        assertEquals("FREE", expiredCandidate.getPlanTier());
        assertEquals(0, expiredCandidate.getPriorityWeight());
    }

    @Test
    void checkout_preservesRemainingDaysWhenRenewingSameVipTier() {
        LocalDateTime existingUntil = LocalDateTime.now().plusDays(12);
        Company fpt = Company.builder()
                .id(1L).name("FPT Software").verificationStatus("VERIFIED")
                .planTier("VIP").featuredUntil(existingUntil).priorityWeight(20).build();
        RecruiterProfile rp = RecruiterProfile.builder().id(1L).userId(2L).companyId(1L).teamRole("ADMIN").build();

        when(planRepository.findByCodeAndIsActiveTrue("EMPLOYER_VIP")).thenReturn(Optional.of(employerVipPlan));
        when(planRepository.findAll()).thenReturn(List.of(employerVipPlan));
        when(hiringTeamService.requireManager(2L)).thenReturn(rp);
        when(companyRepository.findById(1L)).thenReturn(Optional.of(fpt));
        when(subscriptionRepository.findByCompanyIdAndStatusOrderByCreatedAtDesc(1L, "ACTIVE")).thenReturn(List.of());
        when(subscriptionRepository.findByCompanyIdOrderByCreatedAtDesc(1L)).thenReturn(List.of());
        when(jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(1L)).thenReturn(List.of());
        when(subscriptionRepository.save(any(UserSubscription.class))).thenAnswer(inv -> {
            UserSubscription s = inv.getArgument(0);
            s.setId(100L);
            return s;
        });

        service.checkout(2L, true, CheckoutRequestDto.builder()
                .planCode("EMPLOYER_VIP").billingCycle("MONTHLY").paymentMethod("VNPAY_QR").build());

        // Remaining 12 days + 30 renewed days = ~42 days from now
        assertTrue(fpt.getFeaturedUntil().isAfter(LocalDateTime.now().plusDays(40)));
    }
}
