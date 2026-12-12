package com.talentbridge.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentbridge.backend.dto.AiDtos.*;
import com.talentbridge.backend.dto.CandidateDtos.SkillItem;
import com.talentbridge.backend.dto.CvBuilderDtos.*;
import com.talentbridge.backend.entity.*;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.exception.ResourceNotFoundException;
import com.talentbridge.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class CvBuilderService {

    private static final Set<String> VALID_LAYOUTS = Set.of("MODERN_SIDEBAR", "CLASSIC_ATS", "EXECUTIVE_BANNER", "CREATIVE_ACCENT");
    private static final Set<String> VALID_FONTS = Set.of("BE_VIETNAM_PRO", "INTER_CLEAN", "SERIF_ACADEMIC");
    private static final Set<String> VALID_SOURCES = Set.of("SCRATCH", "TEMPLATE", "PDF_IMPORT");

    private final CvTemplateRepository cvTemplateRepository;
    private final CvDocumentRepository cvDocumentRepository;
    private final CvRepository cvRepository;
    private final UserRepository userRepository;
    private final CandidateService candidateService;
    private final AiService aiService;
    private final CvPdfGeneratorService pdfGeneratorService;
    private final ObjectMapper objectMapper;

    // ------------------------------------------------------------------ Public Template Gallery (VI + EN)

    @Transactional(readOnly = true)
    public List<CvTemplateDto> listTemplates(String language, String category) {
        boolean hasLang = StringUtils.hasText(language) && !"all".equalsIgnoreCase(language.trim());
        boolean hasCat = StringUtils.hasText(category) && !"all".equalsIgnoreCase(category.trim());

        List<CvTemplate> templates;
        if (hasLang && hasCat) {
            templates = cvTemplateRepository.findByLanguageIgnoreCaseAndCategoryIgnoreCaseOrderByDisplayOrderAscIdAsc(language.trim(), category.trim());
        } else if (hasLang) {
            templates = cvTemplateRepository.findByLanguageIgnoreCaseOrderByDisplayOrderAscIdAsc(language.trim());
        } else if (hasCat) {
            templates = cvTemplateRepository.findByCategoryIgnoreCaseOrderByDisplayOrderAscIdAsc(category.trim());
        } else {
            templates = cvTemplateRepository.findAllByOrderByDisplayOrderAscIdAsc();
        }
        return templates.stream().map(this::toTemplateDto).toList();
    }

    @Transactional(readOnly = true)
    public CvTemplateDto getTemplateBySlug(String slug) {
        CvTemplate tpl = cvTemplateRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy mẫu CV: " + slug));
        return toTemplateDto(tpl);
    }

    // ------------------------------------------------------------------ Candidate Profile Prefill

    @Transactional
    public CvContentDto buildPrefillFromProfile(Long userId, String language) {
        CandidateProfile profile = candidateService.requireProfile(userId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản"));
        List<SkillItem> skills = candidateService.getSkills(userId);

        PersonalInfo personal = PersonalInfo.builder()
                .fullName(nullSafe(user.getFullName()))
                .headline(nullSafe(profile.getHeadline()))
                .email(nullSafe(user.getEmail()))
                .phone(nullSafe(user.getPhone()))
                .location(nullSafe(profile.getCity()))
                .linkedin(nullSafe(profile.getLinkedinUrl()))
                .github(nullSafe(profile.getGithubUrl()))
                .portfolio(nullSafe(profile.getPortfolioUrl()))
                .avatarUrl(nullSafe(user.getAvatarUrl()))
                .build();

        List<SkillEntry> skillEntries = skills.stream()
                .map(s -> SkillEntry.builder()
                        .name(s.getName())
                        .level(StringUtils.hasText(s.getProficiency()) ? s.getProficiency() : "INTERMEDIATE")
                        .category("Core")
                        .build())
                .toList();

        boolean isVi = !"en".equalsIgnoreCase(language);
        return CvContentDto.builder()
                .personal(personal)
                .summary(nullSafe(profile.getBio()))
                .skills(new ArrayList<>(skillEntries))
                .experiences(new ArrayList<>())
                .educations(new ArrayList<>())
                .projects(new ArrayList<>())
                .certifications(new ArrayList<>())
                .languages(new ArrayList<>(List.of(
                        LanguageEntry.builder()
                                .id("lang-init-1")
                                .name(isVi ? "Tiếng Việt" : "Vietnamese")
                                .level(isVi ? "Bản ngữ" : "Native")
                                .build()
                )))
                .awards(new ArrayList<>())
                .sections(new SectionVisibility())
                .build();
    }

    // ------------------------------------------------------------------ Candidate Saved CV Documents CRUD

    @Transactional
    public List<CvDocumentDto> listDocuments(Long userId) {
        CandidateProfile profile = candidateService.requireProfile(userId);
        List<CvDocument> docs = cvDocumentRepository.findByCandidateProfileIdAndDeletedAtIsNullOrderByUpdatedAtDescIdDesc(profile.getId());
        Map<Long, Boolean> defaultMap = new HashMap<>();
        cvRepository.findByCandidateProfileIdAndDeletedAtIsNullOrderByIsDefaultDescCreatedAtDesc(profile.getId())
                .forEach(c -> defaultMap.put(c.getId(), Boolean.TRUE.equals(c.getIsDefault())));
        return docs.stream().map(d -> toDocumentDto(d, d.getLinkedCvId() != null && Boolean.TRUE.equals(defaultMap.get(d.getLinkedCvId())))).toList();
    }

    @Transactional
    public CvDocumentDto getDocument(Long userId, Long docId) {
        CandidateProfile profile = candidateService.requireProfile(userId);
        CvDocument doc = requireOwnedDocument(profile, docId);
        boolean isDef = doc.getLinkedCvId() != null && cvRepository.findByIdAndDeletedAtIsNull(doc.getLinkedCvId())
                .map(c -> Boolean.TRUE.equals(c.getIsDefault())).orElse(false);
        return toDocumentDto(doc, isDef);
    }

    @Transactional
    public CvDocumentDto createDocument(Long userId, SaveCvDocumentRequest req) {
        CandidateProfile profile = candidateService.requireProfile(userId);
        String layout = normalizeLayout(req.getTemplateKey());
        String accent = normalizeColor(req.getAccentColor());
        String font = normalizeFont(req.getFontFamily());
        String lang = normalizeLang(req.getCvLanguage());
        String source = normalizeSource(req.getSourceType());
        String title = req.getTitle().trim();
        CvContentDto content = req.getContent() != null ? req.getContent() : new CvContentDto();

        Long linkedCvId = null;
        boolean isDefaultCv = false;
        if (!Boolean.FALSE.equals(req.getPublishToProfile())) {
            byte[] pdfBytes = pdfGeneratorService.generatePdf(content, layout, accent, lang);
            Cv savedCv = candidateService.upsertGeneratedCv(userId, null, title, pdfBytes, Boolean.TRUE.equals(req.getSetAsDefault()));
            linkedCvId = savedCv.getId();
            isDefaultCv = Boolean.TRUE.equals(savedCv.getIsDefault());
        }

        CvDocument doc = cvDocumentRepository.save(CvDocument.builder()
                .uuid(UUID.randomUUID().toString())
                .candidateProfileId(profile.getId())
                .linkedCvId(linkedCvId)
                .title(title)
                .templateKey(layout)
                .accentColor(accent)
                .fontFamily(font)
                .cvLanguage(lang)
                .sourceType(source)
                .contentJson(writeContentJson(content))
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build());

        return toDocumentDto(doc, isDefaultCv);
    }

    @Transactional
    public CvDocumentDto updateDocument(Long userId, Long docId, SaveCvDocumentRequest req) {
        CandidateProfile profile = candidateService.requireProfile(userId);
        CvDocument doc = requireOwnedDocument(profile, docId);

        String layout = normalizeLayout(req.getTemplateKey());
        String accent = normalizeColor(req.getAccentColor());
        String font = normalizeFont(req.getFontFamily());
        String lang = normalizeLang(req.getCvLanguage());
        String title = req.getTitle().trim();
        CvContentDto content = req.getContent() != null ? req.getContent() : new CvContentDto();

        doc.setTitle(title);
        doc.setTemplateKey(layout);
        doc.setAccentColor(accent);
        doc.setFontFamily(font);
        doc.setCvLanguage(lang);
        if (StringUtils.hasText(req.getSourceType())) {
            doc.setSourceType(normalizeSource(req.getSourceType()));
        }
        doc.setContentJson(writeContentJson(content));
        doc.setUpdatedAt(LocalDateTime.now());

        boolean isDefaultCv = false;
        if (!Boolean.FALSE.equals(req.getPublishToProfile())) {
            byte[] pdfBytes = pdfGeneratorService.generatePdf(content, layout, accent, lang);
            Cv savedCv = candidateService.upsertGeneratedCv(userId, doc.getLinkedCvId(), title, pdfBytes, Boolean.TRUE.equals(req.getSetAsDefault()));
            doc.setLinkedCvId(savedCv.getId());
            isDefaultCv = Boolean.TRUE.equals(savedCv.getIsDefault());
        } else if (doc.getLinkedCvId() != null) {
            isDefaultCv = cvRepository.findByIdAndDeletedAtIsNull(doc.getLinkedCvId())
                    .map(c -> Boolean.TRUE.equals(c.getIsDefault())).orElse(false);
        }

        CvDocument saved = cvDocumentRepository.save(doc);
        return toDocumentDto(saved, isDefaultCv);
    }

    @Transactional
    public CvDocumentDto duplicateDocument(Long userId, Long docId) {
        CandidateProfile profile = candidateService.requireProfile(userId);
        CvDocument original = requireOwnedDocument(profile, docId);

        String copySuffix = "en".equalsIgnoreCase(original.getCvLanguage()) ? " (Copy)" : " (Bản sao)";
        String newTitle = original.getTitle();
        if (newTitle.length() + copySuffix.length() > 150) {
            newTitle = newTitle.substring(0, 150 - copySuffix.length());
        }
        newTitle = newTitle + copySuffix;

        CvContentDto content = readContentJson(original.getContentJson());
        byte[] pdfBytes = pdfGeneratorService.generatePdf(content, original.getTemplateKey(), original.getAccentColor(), original.getCvLanguage());
        Cv savedCv = candidateService.upsertGeneratedCv(userId, null, newTitle, pdfBytes, false);

        CvDocument copy = cvDocumentRepository.save(CvDocument.builder()
                .uuid(UUID.randomUUID().toString())
                .candidateProfileId(profile.getId())
                .linkedCvId(savedCv.getId())
                .title(newTitle)
                .templateKey(original.getTemplateKey())
                .accentColor(original.getAccentColor())
                .fontFamily(original.getFontFamily())
                .cvLanguage(original.getCvLanguage())
                .sourceType(original.getSourceType())
                .contentJson(original.getContentJson())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build());

        return toDocumentDto(copy, Boolean.TRUE.equals(savedCv.getIsDefault()));
    }

    @Transactional
    public void deleteDocument(Long userId, Long docId, boolean alsoDeleteLinkedCv) {
        CandidateProfile profile = candidateService.requireProfile(userId);
        CvDocument doc = requireOwnedDocument(profile, docId);
        Long linkedCvId = doc.getLinkedCvId();
        doc.setDeletedAt(LocalDateTime.now());
        doc.setUpdatedAt(LocalDateTime.now());
        cvDocumentRepository.save(doc);

        if (alsoDeleteLinkedCv && linkedCvId != null) {
            cvRepository.findByIdAndDeletedAtIsNull(linkedCvId)
                    .filter(c -> c.getCandidateProfileId().equals(profile.getId()))
                    .ifPresent(c -> candidateService.deleteCv(userId, c.getId()));
        }
    }

    // ------------------------------------------------------------------ PDF Export & On-the-Fly Preview

    @Transactional
    public GeneratedPdfPayload exportDocumentPdf(Long userId, Long docId) {
        CandidateProfile profile = candidateService.requireProfile(userId);
        CvDocument doc = requireOwnedDocument(profile, docId);
        CvContentDto content = readContentJson(doc.getContentJson());
        byte[] bytes = pdfGeneratorService.generatePdf(content, doc.getTemplateKey(), doc.getAccentColor(), doc.getCvLanguage());
        return new GeneratedPdfPayload(buildSafePdfFileName(doc.getTitle()), bytes);
    }

    public GeneratedPdfPayload generatePreviewPdf(PreviewPdfRequest req) {
        if (req == null || req.getContent() == null) {
            throw new BadRequestException("Thiếu nội dung CV để xuất PDF");
        }
        String layout = normalizeLayout(req.getTemplateKey());
        String accent = normalizeColor(req.getAccentColor());
        String lang = normalizeLang(req.getCvLanguage());
        byte[] bytes = pdfGeneratorService.generatePdf(req.getContent(), layout, accent, lang);
        return new GeneratedPdfPayload(buildSafePdfFileName(req.getTitle()), bytes);
    }

    // ------------------------------------------------------------------ AI PDF/DOCX Import into CV Builder Schema

    @Transactional(readOnly = true)
    public ImportPdfResponse importPdfIntoBuilder(Long userId, MultipartFile file, Long existingCvId, String rawText) {
        if ((file == null || file.isEmpty()) && existingCvId == null && !StringUtils.hasText(rawText)) {
            throw new BadRequestException("Vui lòng chọn tệp PDF/DOCX, chọn CV có sẵn hoặc dán nội dung CV để AI bóc tách.");
        }
        AiResumeParseResultDto parsed = aiService.parseCv(userId, file, rawText, existingCvId);
        String lang = "en".equalsIgnoreCase(parsed.getDetectedLanguage()) ? "en" : "vi";

        CvContentDto mapped = mapParsedResultToBuilderContent(parsed, lang);
        String baseName = StringUtils.hasText(parsed.getFullName()) ? parsed.getFullName() : (file != null ? file.getOriginalFilename() : "Imported CV");
        String headlinePart = StringUtils.hasText(parsed.getHeadline()) ? " - " + parsed.getHeadline() : "";
        String suggestedTitle = ("vi".equals(lang) ? "CV " : "Resume - ") + baseName + headlinePart;
        if (suggestedTitle.length() > 120) suggestedTitle = suggestedTitle.substring(0, 120).trim();

        return ImportPdfResponse.builder()
                .suggestedTitle(suggestedTitle)
                .detectedLanguage(lang)
                .qualityScore(parsed.getOverallQualityScore() != null ? parsed.getOverallQualityScore() : 75)
                .fileName(file != null ? file.getOriginalFilename() : (existingCvId != null ? "CV #" + existingCvId : "Pasted Text"))
                .content(mapped)
                .build();
    }

    private CvContentDto mapParsedResultToBuilderContent(AiResumeParseResultDto p, String lang) {
        PersonalInfo personal = PersonalInfo.builder()
                .fullName(nullSafe(p.getFullName()))
                .headline(nullSafe(p.getHeadline()))
                .email(nullSafe(p.getEmail()))
                .phone(nullSafe(p.getPhone()))
                .location(nullSafe(p.getCity()))
                .dateOfBirth(nullSafe(p.getDateOfBirth()))
                .linkedin(nullSafe(p.getLinkedin()))
                .github(nullSafe(p.getGithub()))
                .portfolio(nullSafe(p.getPortfolio()))
                .avatarUrl("")
                .build();

        List<ExperienceEntry> experiences = new ArrayList<>();
        if (p.getExperiences() != null) {
            int idx = 1;
            for (ExtractedExperienceItem e : p.getExperiences()) {
                experiences.add(ExperienceEntry.builder()
                        .id("imp-exp-" + (idx++))
                        .role(nullSafe(e.getRole()))
                        .company(nullSafe(e.getCompany()))
                        .period(nullSafe(e.getPeriod()))
                        .location(nullSafe(e.getLocation()))
                        .bullets(e.getHighlights() != null ? new ArrayList<>(e.getHighlights()) : new ArrayList<>())
                        .build());
            }
        }

        List<EducationEntry> educations = new ArrayList<>();
        if (p.getEducations() != null) {
            int idx = 1;
            for (ExtractedEducationItem ed : p.getEducations()) {
                educations.add(EducationEntry.builder()
                        .id("imp-edu-" + (idx++))
                        .school(nullSafe(ed.getSchool()))
                        .degree(nullSafe(ed.getDegree()))
                        .year(nullSafe(ed.getYear()))
                        .details(nullSafe(ed.getDetails()))
                        .build());
            }
        }

        List<SkillEntry> skills = new ArrayList<>();
        if (p.getSkills() != null) {
            for (ExtractedSkillItem sk : p.getSkills()) {
                skills.add(SkillEntry.builder()
                        .name(nullSafe(sk.getName()))
                        .level(StringUtils.hasText(sk.getProficiency()) ? sk.getProficiency() : "INTERMEDIATE")
                        .category("Core")
                        .build());
            }
        }

        List<ProjectEntry> projects = new ArrayList<>();
        if (p.getProjects() != null) {
            int idx = 1;
            for (ExtractedProjectItem prj : p.getProjects()) {
                projects.add(ProjectEntry.builder()
                        .id("imp-prj-" + (idx++))
                        .name(nullSafe(prj.getName()))
                        .role(nullSafe(prj.getRole()))
                        .period(nullSafe(prj.getPeriod()))
                        .techStack(nullSafe(prj.getTechStack()))
                        .link(nullSafe(prj.getLink()))
                        .bullets(prj.getHighlights() != null ? new ArrayList<>(prj.getHighlights()) : new ArrayList<>())
                        .build());
            }
        }

        List<CertificationEntry> certifications = new ArrayList<>();
        if (p.getCertifications() != null) {
            int idx = 1;
            for (ExtractedCertItem c : p.getCertifications()) {
                certifications.add(CertificationEntry.builder()
                        .id("imp-cert-" + (idx++))
                        .name(nullSafe(c.getName()))
                        .issuer(nullSafe(c.getIssuer()))
                        .year(nullSafe(c.getYear()))
                        .build());
            }
        }

        List<LanguageEntry> languages = new ArrayList<>();
        if (p.getLanguages() != null) {
            int idx = 1;
            for (ExtractedLanguageItem l : p.getLanguages()) {
                languages.add(LanguageEntry.builder()
                        .id("imp-lang-" + (idx++))
                        .name(nullSafe(l.getName()))
                        .level(nullSafe(l.getLevel()))
                        .build());
            }
        }

        List<AwardEntry> awards = new ArrayList<>();
        if (p.getAwards() != null) {
            int idx = 1;
            for (ExtractedAwardItem a : p.getAwards()) {
                awards.add(AwardEntry.builder()
                        .id("imp-awd-" + (idx++))
                        .name(nullSafe(a.getName()))
                        .issuer(nullSafe(a.getIssuer()))
                        .year(nullSafe(a.getYear()))
                        .build());
            }
        }

        SectionVisibility sections = SectionVisibility.builder()
                .showAvatar(true)
                .showSummary(true)
                .showExperience(true)
                .showEducation(true)
                .showSkills(true)
                .showProjects(!projects.isEmpty())
                .showCertifications(!certifications.isEmpty())
                .showLanguages(!languages.isEmpty())
                .showAwards(!awards.isEmpty())
                .build();

        return CvContentDto.builder()
                .personal(personal)
                .summary(nullSafe(p.getSummary()))
                .experiences(experiences)
                .educations(educations)
                .skills(skills)
                .projects(projects)
                .certifications(certifications)
                .languages(languages)
                .awards(awards)
                .sections(sections)
                .build();
    }

    // ------------------------------------------------------------------ Helpers

    private CvDocument requireOwnedDocument(CandidateProfile profile, Long docId) {
        CvDocument doc = cvDocumentRepository.findByIdAndDeletedAtIsNull(docId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy CV #" + docId));
        if (!doc.getCandidateProfileId().equals(profile.getId())) {
            throw new AccessDeniedException("Bạn không có quyền truy cập CV này");
        }
        return doc;
    }

    private CvTemplateDto toTemplateDto(CvTemplate t) {
        List<String> tagList = StringUtils.hasText(t.getTags())
                ? Arrays.stream(t.getTags().split(",")).map(String::trim).filter(StringUtils::hasText).toList()
                : List.of();
        return CvTemplateDto.builder()
                .id(t.getId())
                .slug(t.getSlug())
                .name(t.getName())
                .language(t.getLanguage())
                .category(t.getCategory())
                .layoutKey(t.getLayoutKey())
                .accentColor(t.getAccentColor())
                .fontFamily(t.getFontFamily())
                .description(t.getDescription())
                .tags(tagList)
                .isFeatured(t.getIsFeatured())
                .sampleContent(readContentJson(t.getSampleContentJson()))
                .build();
    }

    private CvDocumentDto toDocumentDto(CvDocument d, boolean isDefaultCv) {
        return CvDocumentDto.builder()
                .id(d.getId())
                .uuid(d.getUuid())
                .linkedCvId(d.getLinkedCvId())
                .isDefaultCv(isDefaultCv)
                .title(d.getTitle())
                .templateKey(d.getTemplateKey())
                .accentColor(d.getAccentColor())
                .fontFamily(d.getFontFamily())
                .cvLanguage(d.getCvLanguage())
                .sourceType(d.getSourceType())
                .content(readContentJson(d.getContentJson()))
                .createdAt(d.getCreatedAt())
                .updatedAt(d.getUpdatedAt())
                .build();
    }

    private CvContentDto readContentJson(String json) {
        if (!StringUtils.hasText(json)) return new CvContentDto();
        try {
            return objectMapper.readValue(json, CvContentDto.class);
        } catch (JsonProcessingException e) {
            log.warn("Malformed CV JSON payload: {}", e.getMessage());
            return new CvContentDto();
        }
    }

    private String writeContentJson(CvContentDto content) {
        try {
            return objectMapper.writeValueAsString(content);
        } catch (JsonProcessingException e) {
            throw new BadRequestException("Không thể lưu cấu trúc dữ liệu CV: " + e.getMessage());
        }
    }

    private static String normalizeLayout(String raw) {
        String u = StringUtils.hasText(raw) ? raw.trim().toUpperCase() : "MODERN_SIDEBAR";
        return VALID_LAYOUTS.contains(u) ? u : "MODERN_SIDEBAR";
    }

    private static String normalizeFont(String raw) {
        String u = StringUtils.hasText(raw) ? raw.trim().toUpperCase() : "BE_VIETNAM_PRO";
        return VALID_FONTS.contains(u) ? u : "BE_VIETNAM_PRO";
    }

    private static String normalizeLang(String raw) {
        return "en".equalsIgnoreCase(raw) ? "en" : "vi";
    }

    private static String normalizeSource(String raw) {
        String u = StringUtils.hasText(raw) ? raw.trim().toUpperCase() : "SCRATCH";
        return VALID_SOURCES.contains(u) ? u : "SCRATCH";
    }

    private static String normalizeColor(String raw) {
        if (StringUtils.hasText(raw) && raw.trim().matches("^#[0-9a-fA-F]{6}$")) {
            return raw.trim().toUpperCase();
        }
        return "#059669";
    }

    private static String nullSafe(String s) {
        return s != null ? s : "";
    }

    private static String buildSafePdfFileName(String title) {
        String base = StringUtils.hasText(title) ? title.trim() : "TalentBridge_CV";
        String cleaned = java.text.Normalizer.normalize(base, java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .replace('đ', 'd').replace('Đ', 'D')
                .replaceAll("[^a-zA-Z0-9._-]+", "_")
                .replaceAll("^_+|_+$", "");
        if (cleaned.isEmpty()) cleaned = "TalentBridge_CV";
        if (cleaned.length() > 80) cleaned = cleaned.substring(0, 80);
        return cleaned + ".pdf";
    }

    public record GeneratedPdfPayload(String fileName, byte[] bytes) {}
}
