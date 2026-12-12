package com.talentbridge.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "subscription_plans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubscriptionPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(name = "target_role", nullable = false, length = 20)
    private String targetRole; // RECRUITER | CANDIDATE

    @Column(nullable = false, length = 20)
    private String tier; // FREE | PRO | VIP

    @Column(name = "name_vi", nullable = false, length = 120)
    private String nameVi;

    @Column(name = "name_en", nullable = false, length = 120)
    private String nameEn;

    @Column(name = "tagline_vi", nullable = false, length = 255)
    private String taglineVi;

    @Column(name = "tagline_en", nullable = false, length = 255)
    private String taglineEn;

    @Column(name = "price_monthly", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal priceMonthly = BigDecimal.ZERO;

    @Column(nullable = false, length = 10)
    @Builder.Default
    private String currency = "VND";

    @Column(name = "duration_days", nullable = false)
    @Builder.Default
    private Integer durationDays = 30;

    @Column(name = "max_featured_jobs", nullable = false)
    @Builder.Default
    private Integer maxFeaturedJobs = 0;

    @Column(name = "company_spotlight", nullable = false)
    @Builder.Default
    private Boolean companySpotlight = false;

    @Column(name = "profile_boost", nullable = false)
    @Builder.Default
    private Boolean profileBoost = false;

    @Column(name = "priority_weight", nullable = false)
    @Builder.Default
    private Integer priorityWeight = 0;

    @Column(name = "badge_label", nullable = false, length = 40)
    @Builder.Default
    private String badgeLabel = "";

    @Column(name = "features_vi", nullable = false, columnDefinition = "JSON")
    private String featuresViJson;

    @Column(name = "features_en", nullable = false, columnDefinition = "JSON")
    private String featuresEnJson;

    @Column(name = "is_popular", nullable = false)
    @Builder.Default
    private Boolean isPopular = false;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "sort_order", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
