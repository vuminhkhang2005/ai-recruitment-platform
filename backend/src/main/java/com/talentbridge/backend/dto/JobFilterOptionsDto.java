package com.talentbridge.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/** Dynamic open-job facet counts used to power rich multi-option search filters without dead ends. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Dynamic facet counts for job search filters")
public class JobFilterOptionsDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FacetCount {
        private String value;
        private long count;
    }

    private long totalOpenJobs;
    private long urgentCount;
    private long featuredCount;
    private long disclosedSalaryCount;
    private long verifiedCompanyCount;

    @Builder.Default
    private List<FacetCount> cities = new ArrayList<>();

    @Builder.Default
    private List<FacetCount> industries = new ArrayList<>();

    @Builder.Default
    private List<FacetCount> expLevels = new ArrayList<>();

    @Builder.Default
    private List<FacetCount> jobTypes = new ArrayList<>();

    @Builder.Default
    private List<FacetCount> companySizes = new ArrayList<>();
}
