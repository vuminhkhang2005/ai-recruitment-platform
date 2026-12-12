package com.talentbridge.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "cv_templates")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CvTemplate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String slug;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 10)
    @Builder.Default
    private String language = "vi";

    @Column(nullable = false, length = 40)
    @Builder.Default
    private String category = "IT";

    @Column(name = "layout_key", nullable = false, length = 40)
    @Builder.Default
    private String layoutKey = "MODERN_SIDEBAR";

    @Column(name = "accent_color", nullable = false, length = 20)
    @Builder.Default
    private String accentColor = "#059669";

    @Column(name = "font_family", nullable = false, length = 40)
    @Builder.Default
    private String fontFamily = "BE_VIETNAM_PRO";

    @Column(nullable = false, length = 300)
    private String description;

    @Column(length = 255)
    private String tags;

    @Column(name = "sample_content_json", nullable = false, columnDefinition = "LONGTEXT")
    private String sampleContentJson;

    @Column(name = "is_featured", nullable = false)
    @Builder.Default
    private Boolean isFeatured = true;

    @Column(name = "display_order", nullable = false)
    @Builder.Default
    private Integer displayOrder = 0;

    @Column(name = "created_at", nullable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
