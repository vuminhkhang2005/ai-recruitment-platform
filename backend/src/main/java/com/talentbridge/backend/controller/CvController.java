package com.talentbridge.backend.controller;

import com.talentbridge.backend.config.OpenApiConfig;
import com.talentbridge.backend.entity.Cv;
import com.talentbridge.backend.exception.ResourceNotFoundException;
import com.talentbridge.backend.repository.CandidateProfileRepository;
import com.talentbridge.backend.repository.CvRepository;
import com.talentbridge.backend.repository.JobApplicationRepository;
import com.talentbridge.backend.repository.RecruiterProfileRepository;
import com.talentbridge.backend.security.UserPrincipal;
import com.talentbridge.backend.service.CandidateService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;

@RestController
@RequestMapping("/api/v1/cvs")
@RequiredArgsConstructor
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
@Tag(name = "8. CV Files", description = "Tải file CV (chủ sở hữu hoặc nhà tuyển dụng nhận hồ sơ)")
public class CvController {

    private final CvRepository cvRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final CandidateService candidateService;

    @GetMapping("/{id}/file")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Resource> download(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal user) {
        Cv cv = cvRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy CV"));

        boolean isAdmin = hasRole(user, "ROLE_ADMIN");
        boolean isOwner = cv.getDeletedAt() == null && candidateProfileRepository.findByUserId(user.getId())
                .map(p -> p.getId().equals(cv.getCandidateProfileId())).orElse(false);
        var recruiterProfile = hasRole(user, "ROLE_RECRUITER")
                ? recruiterProfileRepository.findByUserId(user.getId()).filter(rp -> rp.getCompanyId() != null)
                : java.util.Optional.<com.talentbridge.backend.entity.RecruiterProfile>empty();
        boolean isCompanyManager = recruiterProfile
                .filter(com.talentbridge.backend.service.HiringTeamService::isManager)
                .map(rp -> jobApplicationRepository.existsByCvIdAndJobCompanyId(cv.getId(), rp.getCompanyId())).orElse(false);
        boolean isPanelist = recruiterProfile
                .map(rp -> jobApplicationRepository.existsByCvIdForPanelist(cv.getId(), user.getId(), rp.getCompanyId()))
                .orElse(false);

        if (!isAdmin && !isOwner && !isCompanyManager && !isPanelist) {
            throw new AccessDeniedException("Bạn không có quyền xem CV này");
        }

        Path file = candidateService.resolveLocalFile(cv);
        if (file == null) {
            throw new ResourceNotFoundException("File CV này không được lưu trên hệ thống (dữ liệu mẫu).");
        }

        String rawName = cv.getFileName() != null ? cv.getFileName() : "cv.pdf";
        String safeFileName = rawName.replaceAll("[\\r\\n\"\\\\/]+", "_").trim();
        if (safeFileName.isEmpty()) safeFileName = "cv.pdf";
        String lowerName = safeFileName.toLowerCase();
        MediaType type = lowerName.endsWith(".pdf") ? MediaType.APPLICATION_PDF : MediaType.APPLICATION_OCTET_STREAM;
        ContentDisposition disposition = lowerName.endsWith(".pdf")
                ? ContentDisposition.inline().filename(safeFileName, StandardCharsets.UTF_8).build()
                : ContentDisposition.attachment().filename(safeFileName, StandardCharsets.UTF_8).build();
        return ResponseEntity.ok()
                .contentType(type)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .header("Content-Security-Policy", "sandbox")
                .body(new FileSystemResource(file));
    }

    private static boolean hasRole(UserPrincipal user, String role) {
        return user.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role));
    }
}
