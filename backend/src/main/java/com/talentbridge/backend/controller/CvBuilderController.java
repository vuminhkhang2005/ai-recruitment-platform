package com.talentbridge.backend.controller;

import com.talentbridge.backend.common.ApiResponse;
import com.talentbridge.backend.config.OpenApiConfig;
import com.talentbridge.backend.dto.CvBuilderDtos.*;
import com.talentbridge.backend.security.UserPrincipal;
import com.talentbridge.backend.service.CvBuilderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/v1/cv-builder")
@RequiredArgsConstructor
@Tag(name = "16. Online CV Builder", description = "Tạo, chỉnh sửa CV trực tuyến giống TopCV, kho mẫu VI/EN và import PDF bằng AI")
public class CvBuilderController {

    private final CvBuilderService cvBuilderService;

    @GetMapping("/templates")
    @Operation(summary = "Danh sách kho mẫu CV song ngữ Việt - Anh (công khai)")
    public ResponseEntity<ApiResponse<List<CvTemplateDto>>> listTemplates(
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String category
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cvBuilderService.listTemplates(language, category)));
    }

    @GetMapping("/templates/{slug}")
    @Operation(summary = "Xem chi tiết một mẫu CV theo slug")
    public ResponseEntity<ApiResponse<CvTemplateDto>> getTemplate(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok(cvBuilderService.getTemplateBySlug(slug)));
    }

    @PostMapping("/preview-pdf")
    @Operation(summary = "Xuất file PDF trực tiếp từ dữ liệu đang chỉnh sửa trong CV Builder")
    public ResponseEntity<byte[]> previewPdf(@Valid @RequestBody PreviewPdfRequest request) {
        CvBuilderService.GeneratedPdfPayload payload = cvBuilderService.generatePreviewPdf(request);
        return pdfResponse(payload);
    }

    @GetMapping("/profile-prefill")
    @PreAuthorize("hasRole('CANDIDATE')")
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @Operation(summary = "Lấy thông tin Hồ sơ ứng viên hiện tại để điền nhanh vào CV mới")
    public ResponseEntity<ApiResponse<CvContentDto>> profilePrefill(
            @RequestParam(defaultValue = "vi") String language,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cvBuilderService.buildPrefillFromProfile(user.getId(), language)));
    }

    @GetMapping("/documents")
    @PreAuthorize("hasRole('CANDIDATE')")
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @Operation(summary = "Danh sách các CV trực tuyến đã lưu của ứng viên")
    public ResponseEntity<ApiResponse<List<CvDocumentDto>>> listDocuments(@AuthenticationPrincipal UserPrincipal user) {
        return ResponseEntity.ok(ApiResponse.ok(cvBuilderService.listDocuments(user.getId())));
    }

    @GetMapping("/documents/{id}")
    @PreAuthorize("hasRole('CANDIDATE')")
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @Operation(summary = "Lấy chi tiết một CV trực tuyến để tiếp tục chỉnh sửa")
    public ResponseEntity<ApiResponse<CvDocumentDto>> getDocument(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cvBuilderService.getDocument(user.getId(), id)));
    }

    @PostMapping("/documents")
    @PreAuthorize("hasRole('CANDIDATE')")
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @Operation(summary = "Tạo mới CV trực tuyến và tự động xuất PDF lưu vào Hồ sơ CV")
    public ResponseEntity<ApiResponse<CvDocumentDto>> createDocument(
            @Valid @RequestBody SaveCvDocumentRequest request,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        CvDocumentDto created = cvBuilderService.createDocument(user.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Đã lưu CV mới và đồng bộ PDF vào Hồ sơ", created));
    }

    @PutMapping("/documents/{id}")
    @PreAuthorize("hasRole('CANDIDATE')")
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @Operation(summary = "Cập nhật CV trực tuyến và tự động cập nhật lại file PDF liên kết")
    public ResponseEntity<ApiResponse<CvDocumentDto>> updateDocument(
            @PathVariable Long id,
            @Valid @RequestBody SaveCvDocumentRequest request,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        CvDocumentDto updated = cvBuilderService.updateDocument(user.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.ok("Đã cập nhật CV thành công", updated));
    }

    @PostMapping("/documents/{id}/duplicate")
    @PreAuthorize("hasRole('CANDIDATE')")
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @Operation(summary = "Nhân bản một CV trực tuyến để tùy biến cho vị trí khác")
    public ResponseEntity<ApiResponse<CvDocumentDto>> duplicateDocument(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        CvDocumentDto copy = cvBuilderService.duplicateDocument(user.getId(), id);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Đã nhân bản CV thành công", copy));
    }

    @DeleteMapping("/documents/{id}")
    @PreAuthorize("hasRole('CANDIDATE')")
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @Operation(summary = "Xóa một CV trực tuyến")
    public ResponseEntity<ApiResponse<Void>> deleteDocument(
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean deleteLinkedCv,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        cvBuilderService.deleteDocument(user.getId(), id, deleteLinkedCv);
        return ResponseEntity.ok(ApiResponse.ok("Đã xóa CV", null));
    }

    @GetMapping("/documents/{id}/pdf")
    @PreAuthorize("hasRole('CANDIDATE')")
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @Operation(summary = "Tải file PDF chuẩn UTF-8 của CV trực tuyến đã lưu")
    public ResponseEntity<byte[]> downloadDocumentPdf(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        CvBuilderService.GeneratedPdfPayload payload = cvBuilderService.exportDocumentPdf(user.getId(), id);
        return pdfResponse(payload);
    }

    @PostMapping(value = "/import-pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    @SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
    @Operation(summary = "Import tệp CV (PDF/DOCX/TXT) để AI bóc tách đầy đủ nội dung đổ vào mẫu CV")
    public ResponseEntity<ApiResponse<ImportPdfResponse>> importPdfFile(
            @RequestPart(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "cvId", required = false) Long cvId,
            @RequestParam(value = "rawText", required = false) String rawText,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        ImportPdfResponse imported = cvBuilderService.importPdfIntoBuilder(user.getId(), file, cvId, rawText);
        return ResponseEntity.ok(ApiResponse.ok("AI đã bóc tách nội dung CV thành công", imported));
    }

    private ResponseEntity<byte[]> pdfResponse(CvBuilderService.GeneratedPdfPayload payload) {
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(payload.fileName(), StandardCharsets.UTF_8).build().toString())
                .body(payload.bytes());
    }
}
