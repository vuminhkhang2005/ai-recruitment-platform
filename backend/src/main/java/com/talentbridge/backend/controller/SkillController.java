package com.talentbridge.backend.controller;

import com.talentbridge.backend.common.ApiResponse;
import com.talentbridge.backend.repository.SkillRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/skills")
@RequiredArgsConstructor
@Tag(name = "2b. Skills Taxonomy", description = "Danh mục kỹ năng công khai cho bộ lọc tìm kiếm nhiều kỹ năng")
public class SkillController {

    private final SkillRepository skillRepository;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PublicSkillDto {
        private Long id;
        private String name;
        private String slug;
        private String category;
        private Long openJobsCount;
    }

    @GetMapping
    @Operation(summary = "List active skills ordered by open job count")
    public ResponseEntity<ApiResponse<List<PublicSkillDto>>> listActiveSkills(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "120") int limit
    ) {
        int safeLimit = Math.max(1, Math.min(limit, 300));
        String kw = StringUtils.hasText(keyword) ? keyword.trim().toLowerCase() : null;

        List<PublicSkillDto> skills = skillRepository.findActiveSkillsWithOpenJobCounts().stream()
                .map(row -> PublicSkillDto.builder()
                        .id(((Number) row[0]).longValue())
                        .name((String) row[1])
                        .slug((String) row[2])
                        .category((String) row[3])
                        .openJobsCount(((Number) row[4]).longValue())
                        .build())
                .filter(s -> kw == null || (s.getName() != null && s.getName().toLowerCase().contains(kw)))
                .limit(safeLimit)
                .toList();

        return ResponseEntity.ok(ApiResponse.ok(skills));
    }
}
