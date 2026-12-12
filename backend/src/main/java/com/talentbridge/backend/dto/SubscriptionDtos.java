package com.talentbridge.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** DTOs for VIP / Pro Subscription Plans, Billing Checkout & Spotlight Job Boosting. */
public final class SubscriptionDtos {

    private SubscriptionDtos() {
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PlanDto {
        private Long id;
        private String code;
        private String targetRole;
        private String tier;
        private String nameVi;
        private String nameEn;
        private String taglineVi;
        private String taglineEn;
        private BigDecimal priceMonthly;
        private BigDecimal priceQuarterly;
        private BigDecimal priceYearly;
        private String currency;
        private Integer durationDays;
        private Integer maxFeaturedJobs;
        private Boolean companySpotlight;
        private Boolean profileBoost;
        private Integer priorityWeight;
        private String badgeLabel;
        @Builder.Default
        private List<String> featuresVi = new ArrayList<>();
        @Builder.Default
        private List<String> featuresEn = new ArrayList<>();
        private Boolean isPopular;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubscriptionRecordDto {
        private Long id;
        private String uuid;
        private String planCode;
        private String planNameVi;
        private String planNameEn;
        private String targetRole;
        private String tier;
        private String status;
        private String billingCycle;
        private BigDecimal amountPaid;
        private String currency;
        private String paymentMethod;
        private String transactionRef;
        private LocalDateTime startsAt;
        private LocalDateTime endsAt;
        private Boolean autoRenew;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MySubscriptionStatusDto {
        private String targetRole;
        private String activeTier;            // FREE | PRO | VIP
        private String activePlanCode;
        private String activePlanNameVi;
        private String activePlanNameEn;
        private Boolean isActivePaidPlan;
        private LocalDateTime featuredUntil;
        private Long daysRemaining;
        private Integer priorityWeight;
        private Integer maxFeaturedJobs;
        private Integer featuredJobsUsed;
        private Boolean companySpotlight;
        private Boolean profileBoost;
        private Long companyId;
        private String companyName;
        private SubscriptionRecordDto currentSubscription;
        @Builder.Default
        private List<SubscriptionRecordDto> history = new ArrayList<>();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CheckoutRequestDto {
        @NotBlank(message = "Vui lòng chọn gói cước")
        private String planCode;

        @Builder.Default
        private String billingCycle = "MONTHLY"; // MONTHLY | QUARTERLY | YEARLY

        @Builder.Default
        private String paymentMethod = "VNPAY_QR"; // VNPAY_QR | MOMO | CARD | BANK_TRANSFER

        @Builder.Default
        private Boolean autoRenew = false;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CheckoutResponseDto {
        private String transactionRef;
        private BigDecimal amountPaid;
        private String currency;
        private String message;
        private MySubscriptionStatusDto status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ToggleJobFeatureRequestDto {
        @NotNull(message = "Trạng thái nổi bật không được trống")
        private Boolean featured;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ToggleJobFeatureResponseDto {
        private Long jobId;
        private Boolean featured;
        private Integer priorityWeight;
        private Integer featuredJobsUsed;
        private Integer maxFeaturedJobs;
        private String message;
    }
}
