package com.talentbridge.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** DTOs for the TopCV-style Online CV Builder & Template Gallery. */
public final class CvBuilderDtos {

    private CvBuilderDtos() {
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class PersonalInfo {
        @Size(max = 200) @Builder.Default private String fullName = "";
        @Size(max = 250) @Builder.Default private String headline = "";
        @Size(max = 200) @Builder.Default private String email = "";
        @Size(max = 50) @Builder.Default private String phone = "";
        @Size(max = 250) @Builder.Default private String location = "";
        @Size(max = 50) @Builder.Default private String dateOfBirth = "";
        @Size(max = 300) @Builder.Default private String linkedin = "";
        @Size(max = 300) @Builder.Default private String github = "";
        @Size(max = 300) @Builder.Default private String portfolio = "";
        @Size(max = 2800000) @Builder.Default private String avatarUrl = "";
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class ExperienceEntry {
        @Size(max = 100) @Builder.Default private String id = "";
        @Size(max = 200) @Builder.Default private String role = "";
        @Size(max = 200) @Builder.Default private String company = "";
        @Size(max = 100) @Builder.Default private String period = "";
        @Size(max = 200) @Builder.Default private String location = "";
        @Size(max = 20) @Builder.Default private List<@Size(max = 600) String> bullets = new ArrayList<>();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class EducationEntry {
        @Size(max = 100) @Builder.Default private String id = "";
        @Size(max = 200) @Builder.Default private String school = "";
        @Size(max = 200) @Builder.Default private String degree = "";
        @Size(max = 100) @Builder.Default private String year = "";
        @Size(max = 1000) @Builder.Default private String details = "";
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class SkillEntry {
        @Size(max = 100) @Builder.Default private String name = "";
        @Size(max = 40) @Builder.Default private String level = "INTERMEDIATE"; // BEGINNER | INTERMEDIATE | ADVANCED | EXPERT
        @Size(max = 100) @Builder.Default private String category = "Core";
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class ProjectEntry {
        @Size(max = 100) @Builder.Default private String id = "";
        @Size(max = 200) @Builder.Default private String name = "";
        @Size(max = 200) @Builder.Default private String role = "";
        @Size(max = 100) @Builder.Default private String period = "";
        @Size(max = 300) @Builder.Default private String techStack = "";
        @Size(max = 300) @Builder.Default private String link = "";
        @Size(max = 20) @Builder.Default private List<@Size(max = 600) String> bullets = new ArrayList<>();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class CertificationEntry {
        @Size(max = 100) @Builder.Default private String id = "";
        @Size(max = 200) @Builder.Default private String name = "";
        @Size(max = 200) @Builder.Default private String issuer = "";
        @Size(max = 60) @Builder.Default private String year = "";
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class LanguageEntry {
        @Size(max = 100) @Builder.Default private String id = "";
        @Size(max = 100) @Builder.Default private String name = "";
        @Size(max = 100) @Builder.Default private String level = "";
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class AwardEntry {
        @Size(max = 100) @Builder.Default private String id = "";
        @Size(max = 200) @Builder.Default private String name = "";
        @Size(max = 200) @Builder.Default private String issuer = "";
        @Size(max = 60) @Builder.Default private String year = "";
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class SectionVisibility {
        @Builder.Default private Boolean showAvatar = true;
        @Builder.Default private Boolean showSummary = true;
        @Builder.Default private Boolean showExperience = true;
        @Builder.Default private Boolean showEducation = true;
        @Builder.Default private Boolean showSkills = true;
        @Builder.Default private Boolean showProjects = true;
        @Builder.Default private Boolean showCertifications = true;
        @Builder.Default private Boolean showLanguages = true;
        @Builder.Default private Boolean showAwards = true;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class StyleConfig {
        @Builder.Default private String fontSize = "md";      // sm | md | lg
        @Builder.Default private String lineSpacing = "normal"; // compact | normal | relaxed
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class CvContentDto {
        @Valid @Builder.Default private PersonalInfo personal = new PersonalInfo();
        @Size(max = 4000) @Builder.Default private String summary = "";
        @Valid @Size(max = 25) @Builder.Default private List<ExperienceEntry> experiences = new ArrayList<>();
        @Valid @Size(max = 15) @Builder.Default private List<EducationEntry> educations = new ArrayList<>();
        @Valid @Size(max = 60) @Builder.Default private List<SkillEntry> skills = new ArrayList<>();
        @Valid @Size(max = 20) @Builder.Default private List<ProjectEntry> projects = new ArrayList<>();
        @Valid @Size(max = 25) @Builder.Default private List<CertificationEntry> certifications = new ArrayList<>();
        @Valid @Size(max = 15) @Builder.Default private List<LanguageEntry> languages = new ArrayList<>();
        @Valid @Size(max = 20) @Builder.Default private List<AwardEntry> awards = new ArrayList<>();
        @Builder.Default private SectionVisibility sections = new SectionVisibility();
        @Size(max = 20) @Builder.Default private List<@Size(max = 50) String> sectionOrder = new ArrayList<>();
        @Builder.Default private StyleConfig style = new StyleConfig();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CvTemplateDto {
        private Long id;
        private String slug;
        private String name;
        private String language;
        private String category;
        private String layoutKey;
        private String accentColor;
        private String fontFamily;
        private String description;
        private List<String> tags;
        private Boolean isFeatured;
        private CvContentDto sampleContent;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CvDocumentDto {
        private Long id;
        private String uuid;
        private Long linkedCvId;
        private Boolean isDefaultCv;
        private String title;
        private String templateKey;
        private String accentColor;
        private String fontFamily;
        private String cvLanguage;
        private String sourceType;
        private CvContentDto content;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class SaveCvDocumentRequest {
        @NotBlank(message = "Tên CV không được để trống")
        @Size(max = 150, message = "Tên CV tối đa 150 ký tự")
        private String title;

        @Builder.Default private String templateKey = "MODERN_SIDEBAR";
        @Builder.Default private String accentColor = "#059669";
        @Builder.Default private String fontFamily = "BE_VIETNAM_PRO";
        @Builder.Default private String cvLanguage = "vi";
        @Builder.Default private String sourceType = "SCRATCH";

        @Valid
        @NotNull(message = "Nội dung CV không được trống")
        private CvContentDto content;

        /** When true (default), generates a real UTF-8 PDF and saves/updates it in My CVs (`cvs` table). */
        @Builder.Default private Boolean publishToProfile = true;

        /** When true, marks the linked CV as default for 1-click job applications. */
        @Builder.Default private Boolean setAsDefault = false;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PreviewPdfRequest {
        @Size(max = 150) @Builder.Default private String title = "TalentBridge_CV";
        @Builder.Default private String templateKey = "MODERN_SIDEBAR";
        @Builder.Default private String accentColor = "#059669";
        @Builder.Default private String fontFamily = "BE_VIETNAM_PRO";
        @Builder.Default private String cvLanguage = "vi";
        @Valid @NotNull private CvContentDto content;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ImportPdfResponse {
        private String suggestedTitle;
        private String detectedLanguage;
        private Integer qualityScore;
        private String fileName;
        private CvContentDto content;
    }
}
