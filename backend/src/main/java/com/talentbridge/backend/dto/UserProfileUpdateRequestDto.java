package com.talentbridge.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request DTO for updating user profile")
public class UserProfileUpdateRequestDto {

    private static final String SAFE_URL_REGEX = "^(?i)(?!\\s*(?:javascript|vbscript|data):).*$";

    @Size(max = 150)
    @Schema(description = "Full name", example = "Nguyễn Văn An")
    private String fullName;

    @Size(max = 30)
    @Schema(description = "Phone number", example = "0901234567")
    private String phone;

    @Size(max = 500)
    @Pattern(regexp = SAFE_URL_REGEX, message = "URL ảnh đại diện không hợp lệ")
    @Schema(description = "Avatar Image URL", example = "/avatars/candidate.png")
    private String avatarUrl;

    @Size(max = 250)
    @Schema(description = "Professional Headline", example = "Senior Fullstack Developer")
    private String headline;

    @Size(max = 100)
    @Schema(description = "City", example = "TP. Hồ Chí Minh")
    private String city;

    @Size(max = 100)
    @Schema(description = "Country", example = "Vietnam")
    private String country;

    @Schema(description = "Is open to work", example = "true")
    private Boolean isOpenToWork;

    @Size(max = 150)
    @Schema(description = "Job Title for Recruiter", example = "Talent Acquisition Lead")
    private String jobTitle;

    @Size(max = 4000)
    private String bio;

    @Size(max = 500)
    @Pattern(regexp = SAFE_URL_REGEX, message = "URL LinkedIn không hợp lệ")
    private String linkedinUrl;

    @Size(max = 500)
    @Pattern(regexp = SAFE_URL_REGEX, message = "URL GitHub không hợp lệ")
    private String githubUrl;

    @Size(max = 500)
    @Pattern(regexp = SAFE_URL_REGEX, message = "URL Portfolio không hợp lệ")
    private String portfolioUrl;

    private java.math.BigDecimal expectedSalaryMin;
    private java.math.BigDecimal expectedSalaryMax;
}
