package com.talentbridge.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "cv_documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CvDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 36)
    @Builder.Default
    private String uuid = UUID.randomUUID().toString();

    @Column(name = "candidate_profile_id", nullable = false)
    private Long candidateProfileId;

    @Column(name = "linked_cv_id")
    private Long linkedCvId;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(name = "template_key", nullable = false, length = 40)
    @Builder.Default
    private String templateKey = "MODERN_SIDEBAR";

    @Column(name = "accent_color", nullable = false, length = 20)
    @Builder.Default
    private String accentColor = "#059669";

    @Column(name = "font_family", nullable = false, length = 40)
    @Builder.Default
    private String fontFamily = "BE_VIETNAM_PRO";

    @Column(name = "cv_language", nullable = false, length = 10)
    @Builder.Default
    private String cvLanguage = "vi";

    @Column(name = "source_type", nullable = false, length = 20)
    @Builder.Default
    private String sourceType = "SCRATCH";

    @Column(name = "content_json", nullable = false, columnDefinition = "LONGTEXT")
    private String contentJson;

    @Column(name = "created_at", nullable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
}
