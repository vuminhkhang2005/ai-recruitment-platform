package com.talentbridge.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Response DTO representing job application details")
public class ApplicationResponseDto {

    @Schema(description = "Application ID", example = "1")
    private Long id;

    @Schema(description = "Unique application tracking UUID", example = "b58e029d-b854-11f1-b7ae-005056c00002")
    private String uuid;

    @Schema(description = "Target Job ID", example = "1")
    private Long jobId;

    @Schema(description = "Job Title", example = "Senior Fullstack Engineer (React & Golang)")
    private String jobTitle;

    @Schema(description = "Company Name", example = "VNG Corporation")
    private String companyName;

    @Schema(description = "Company Logo URL", example = "/logos/vng.svg")
    private String companyLogo;

    @Schema(description = "Candidate Profile ID", example = "1")
    private Long candidateProfileId;

    @Schema(description = "Candidate Name", example = "Vũ Minh Khang")
    private String candidateName;

    @Schema(description = "Candidate Email", example = "khang.vu@example.com")
    private String candidateEmail;

    @Schema(description = "Candidate Phone", example = "0987654321")
    private String candidatePhone;

    @Schema(description = "Cover Letter")
    private String coverLetter;

    @Schema(description = "Current Stage ('APPLIED', 'REVIEWING', 'INTERVIEW', 'OFFERED', 'REJECTED')", example = "APPLIED")
    private String currentStage;

    @Schema(description = "Skill-overlap match score (null when not computable)", example = "75.00")
    private BigDecimal matchScore;

    @Schema(description = "Rejection Reason if any")
    private String rejectionReason;

    @Schema(description = "Applied timestamp")
    private LocalDateTime appliedAt;

    @Schema(description = "Last update timestamp")
    private LocalDateTime updatedAt;

    // ---- Job context
    private String jobStatus;
    private String jobLocation;
    private String jobSalary;
    private LocalDateTime jobDeadline;

    // ---- Candidate context (visible to the recruiter who owns the job)
    private Long candidateUserId;
    private String candidateHeadline;
    private String candidateCity;
    private java.util.List<String> candidateSkills;
    private String candidatePlanTier;       // FREE | PRO | VIP
    private Boolean candidateFeatured;
    private Integer candidatePriorityWeight;

    // ---- CV used for this application
    private Long cvId;
    private String cvTitle;
    private String cvFileName;
    private Boolean cvDownloadable;

    // ---- Timeline
    private java.util.List<StageHistoryItem> history;

    // ---- Interview & messaging context
    @Schema(description = "Next upcoming (scheduled/rescheduled) interview, if any")
    private InterviewDtos.InterviewDto nextInterview;

    @Schema(description = "Number of interview rounds created for this application")
    private Integer interviewCount;

    @Schema(description = "Unread messages in this application's thread for the current viewer")
    private Long unreadMessages;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StageHistoryItem {
        private String fromStage;
        private String toStage;
        private String note;
        private String changedByName;
        private LocalDateTime createdAt;
    }
}

