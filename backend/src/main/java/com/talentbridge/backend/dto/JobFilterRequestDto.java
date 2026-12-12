package com.talentbridge.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request DTO containing multi-option filter, search, sort, and pagination parameters")
public class JobFilterRequestDto {

    @Schema(description = "Keyword searching in job title, company name, industry, or description", example = "React")
    private String keyword;

    @Schema(description = "List of skill names to filter jobs by (multi-skill search)", example = "[\"Java\", \"Spring Boot\", \"Docker\"]")
    private List<String> skills;

    @Builder.Default
    @Schema(description = "Multi-skill matching mode: 'ALL' (AND) or 'ANY' (OR)", example = "ALL", defaultValue = "ALL")
    private String skillMatchMode = "ALL";

    @Schema(description = "Single work location city filter (legacy/compatible)", example = "All")
    private String city;

    @Schema(description = "Multiple work location cities (OR match)", example = "[\"Ha Noi\", \"Ho Chi Minh City\"]")
    private List<String> cities;

    @Schema(description = "Single experience level filter (legacy/compatible)", example = "All")
    private String expLevel;

    @Schema(description = "Multiple experience levels (OR match)", example = "[\"JUNIOR\", \"MIDDLE\"]")
    private List<String> expLevels;

    @Schema(description = "Single job type filter (legacy/compatible)", example = "All")
    private String jobType;

    @Schema(description = "Multiple job types (OR match)", example = "[\"HYBRID\", \"REMOTE\"]")
    private List<String> jobTypes;

    @Schema(description = "Category / domain alias filter ('All', 'Tech', 'Marketing', 'Finance')", example = "All")
    private String category;

    @Schema(description = "Multiple company industries (OR match)", example = "[\"Banking & Financial Services\", \"FinTech\"]")
    private List<String> industries;

    @Schema(description = "Multiple company sizes (OR match)", example = "[\"500+\", \"1,000-5,000\"]")
    private List<String> companySizes;

    @Schema(description = "Filter jobs belonging to a specific company ID")
    private Long companyId;

    @Schema(description = "Minimum salary filter in VND", example = "20000000")
    private BigDecimal minSalary;

    @Schema(description = "Maximum salary filter in VND", example = "60000000")
    private BigDecimal maxSalary;

    @Schema(description = "Only show jobs with disclosed salary range (exclude negotiable-only)")
    private Boolean disclosedSalaryOnly;

    @Schema(description = "Filter jobs published within the last N days (e.g. 1, 3, 7, 14, 30)")
    private Integer postedWithinDays;

    @Schema(description = "Only show urgent jobs whose deadline is within 7 days")
    private Boolean urgentOnly;

    @Schema(description = "Only show VIP / Spotlight featured jobs")
    private Boolean featuredOnly;

    @Schema(description = "Only show jobs from VERIFIED companies")
    private Boolean verifiedCompanyOnly;

    @Builder.Default
    @Schema(description = "Zero-indexed page number", example = "0", defaultValue = "0")
    private Integer page = 0;

    @Builder.Default
    @Schema(description = "Page size (records per page)", example = "10", defaultValue = "10")
    private Integer size = 10;

    @Builder.Default
    @Schema(description = "Sort criteria ('newest', 'salary', 'salary_asc', 'deadline', 'views', 'applicants')", example = "newest", defaultValue = "newest")
    private String sortBy = "newest";
}
