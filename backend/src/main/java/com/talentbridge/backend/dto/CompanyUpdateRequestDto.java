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
@Schema(description = "Request DTO for updating a company profile")
public class CompanyUpdateRequestDto {

    private static final String SAFE_URL_REGEX = "^(?i)(?!\\s*(?:javascript|vbscript|data):).*$";

    @Size(max = 200)
    @Schema(description = "Company Name", example = "VinAI Research")
    private String name;

    @Size(max = 500)
    @Pattern(regexp = SAFE_URL_REGEX, message = "URL Logo không hợp lệ")
    @Schema(description = "Logo URL", example = "/logos/vinai.svg")
    private String logoUrl;

    @Size(max = 500)
    @Pattern(regexp = SAFE_URL_REGEX, message = "URL Banner không hợp lệ")
    @Schema(description = "Banner image URL", example = "/banners/vinai-banner.jpg")
    private String bannerUrl;

    @Size(max = 500)
    @Pattern(regexp = SAFE_URL_REGEX, message = "URL Website không hợp lệ")
    @Schema(description = "Official Website", example = "https://vinai.io")
    private String website;

    @Size(max = 150)
    @Schema(description = "Industry domain", example = "Trí tuệ nhân tạo (AI)")
    private String industry;

    @Size(max = 100)
    @Schema(description = "Company employee size", example = "500-1000 nhân viên")
    private String companySize;

    @Size(max = 50)
    @Schema(description = "Tax code", example = "0108923456")
    private String taxCode;

    @Size(max = 10000)
    @Schema(description = "Company description")
    private String description;

    @Size(max = 300)
    @Schema(description = "Office address", example = "Tòa nhà Symphony, Chu Huy Mân, Long Biên")
    private String address;

    @Size(max = 100)
    @Schema(description = "City", example = "Hà Nội")
    private String city;

    @Size(max = 40)
    @Schema(description = "Verification status", example = "VERIFIED")
    private String verificationStatus;
}
