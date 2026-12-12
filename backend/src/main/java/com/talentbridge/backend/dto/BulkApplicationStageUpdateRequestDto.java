package com.talentbridge.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request DTO for bulk updating multiple candidate applications and sending personalized emails")
public class BulkApplicationStageUpdateRequestDto {

    @NotEmpty(message = "Danh sách hồ sơ ứng viên không được để trống")
    @Size(max = 100, message = "Tối đa 100 hồ sơ trong một lần cập nhật hàng loạt")
    @Schema(description = "List of application IDs to transition")
    private List<Long> applicationIds;

    @NotBlank(message = "Trạng thái giai đoạn đích không được để trống")
    @Size(max = 40)
    @Schema(description = "Target stage ('SCREENING', 'INTERVIEW', 'OFFERED', 'HIRED', 'REJECTED')", example = "INTERVIEW")
    private String currentStage;

    @Size(max = 1000)
    @Schema(description = "Rejection reason if target stage is REJECTED")
    private String rejectionReason;

    @Size(max = 1000)
    @Schema(description = "Optional stage transition note")
    private String note;

    @Schema(description = "Whether to send email notification to each candidate (default true)")
    private Boolean sendEmail;

    @Size(max = 250)
    @Schema(description = "Optional custom/template email subject (supports {{candidate_name}}, {{job_title}}, {{company_name}})")
    private String customEmailSubject;

    @Size(max = 6000)
    @Schema(description = "Optional custom/template email body (supports {{candidate_name}}, {{job_title}}, {{company_name}})")
    private String customEmailBody;

    @Schema(description = "Whether to also post the message into each candidate's in-app chat thread")
    private Boolean sendChatMessage;
}
