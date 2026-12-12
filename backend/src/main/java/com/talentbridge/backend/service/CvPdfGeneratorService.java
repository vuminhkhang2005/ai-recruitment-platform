package com.talentbridge.backend.service;

import com.talentbridge.backend.dto.CvBuilderDtos.*;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

/**
 * Generates clean, selectable-text, ATS-friendly A4 PDF resumes with full Vietnamese & English UTF-8 support
 * using Apache PDFBox 3.x and bundled Be Vietnam Pro TrueType fonts.
 */
@Service
@Slf4j
public class CvPdfGeneratorService {

    private static final float PAGE_W = PDRectangle.A4.getWidth();   // 595.28pt
    private static final float PAGE_H = PDRectangle.A4.getHeight();  // 841.89pt
    private static final float MARGIN_X = 42f;
    private static final float MARGIN_TOP = 42f;
    private static final float MARGIN_BOTTOM = 44f;

    private static final Color TEXT_DARK = new Color(15, 23, 42);
    private static final Color TEXT_BODY = new Color(51, 65, 85);
    private static final Color TEXT_MUTED = new Color(100, 116, 139);
    private static final Color BORDER_LIGHT = new Color(226, 232, 240);
    private static final Color SIDEBAR_BG = new Color(248, 250, 252);

    private static final List<String> DEFAULT_SECTION_ORDER = List.of(
            "summary", "experience", "projects", "education", "skills", "languages", "certifications", "awards"
    );

    public byte[] generatePdf(CvContentDto content, String templateKey, String accentColorHex, String cvLanguage) {
        CvContentDto safe = content != null ? content : new CvContentDto();
        PersonalInfo personal = safe.getPersonal() != null ? safe.getPersonal() : new PersonalInfo();
        SectionVisibility vis = safe.getSections() != null ? safe.getSections() : new SectionVisibility();
        StyleConfig style = safe.getStyle() != null ? safe.getStyle() : new StyleConfig();
        float fontScale = resolveFontScale(style.getFontSize());
        float spacingScale = resolveSpacingScale(style.getLineSpacing());
        List<String> sectionOrder = resolveSectionOrder(safe.getSectionOrder());
        boolean isVi = !"en".equalsIgnoreCase(cvLanguage);
        String layout = StringUtils.hasText(templateKey) ? templateKey.toUpperCase() : "MODERN_SIDEBAR";
        Color accent = parseHexColor(accentColorHex, new Color(5, 150, 105));

        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDType0Font regular = loadBundledFont(doc, "fonts/BeVietnamPro-Regular.ttf");
            PDType0Font bold = loadBundledFont(doc, "fonts/BeVietnamPro-Bold.ttf");
            PDType0Font italic = loadBundledFont(doc, "fonts/BeVietnamPro-Italic.ttf");

            PDImageXObject avatarImage = Boolean.TRUE.equals(vis.getShowAvatar())
                    ? decodeDataUrlImage(doc, personal.getAvatarUrl())
                    : null;

            if ("MODERN_SIDEBAR".equals(layout)) {
                renderModernSidebar(doc, safe, personal, vis, sectionOrder, fontScale, spacingScale, isVi, accent, regular, bold, italic, avatarImage);
            } else {
                renderSingleColumnVariant(doc, safe, personal, vis, sectionOrder, fontScale, spacingScale, isVi, layout, accent, regular, bold, italic, avatarImage);
            }

            doc.save(out);
            return out.toByteArray();
        } catch (IOException e) {
            log.error("Failed to generate CV PDF: {}", e.getMessage(), e);
            throw new IllegalStateException("Không thể tạo file PDF CV: " + e.getMessage(), e);
        }
    }

    private static float resolveFontScale(String fontSize) {
        if ("sm".equalsIgnoreCase(fontSize)) return 0.90f;
        if ("lg".equalsIgnoreCase(fontSize)) return 1.10f;
        return 1.0f;
    }

    private static float resolveSpacingScale(String lineSpacing) {
        if ("compact".equalsIgnoreCase(lineSpacing)) return 0.86f;
        if ("relaxed".equalsIgnoreCase(lineSpacing)) return 1.18f;
        return 1.0f;
    }

    private static List<String> resolveSectionOrder(List<String> raw) {
        List<String> resolved = new ArrayList<>();
        if (raw != null) {
            for (String k : raw) {
                if (k != null && DEFAULT_SECTION_ORDER.contains(k.toLowerCase()) && !resolved.contains(k.toLowerCase())) {
                    resolved.add(k.toLowerCase());
                }
            }
        }
        for (String k : DEFAULT_SECTION_ORDER) {
            if (!resolved.contains(k)) resolved.add(k);
        }
        return resolved;
    }

    // ------------------------------------------------------------------ Single-column variants (CLASSIC_ATS, EXECUTIVE_BANNER, CREATIVE_ACCENT)

    private void renderSingleColumnVariant(
            PDDocument doc,
            CvContentDto safe,
            PersonalInfo p,
            SectionVisibility vis,
            List<String> sectionOrder,
            float fontScale,
            float spacingScale,
            boolean isVi,
            String layout,
            Color accent,
            PDType0Font regular,
            PDType0Font bold,
            PDType0Font italic,
            PDImageXObject avatar
    ) throws IOException {
        boolean isBanner = "EXECUTIVE_BANNER".equals(layout);
        boolean isCreative = "CREATIVE_ACCENT".equals(layout);
        float leftX = isCreative ? MARGIN_X + 12f : MARGIN_X;
        float contentW = PAGE_W - leftX - MARGIN_X;

        PdfCursor cur = new PdfCursor(doc, regular, bold, italic, accent, isCreative, fontScale, spacingScale);
        cur.startPage();

        // Header rendering
        if (isBanner) {
            float bannerH = 112f;
            float bannerBottomY = PAGE_H - bannerH;
            cur.fillRect(0, bannerBottomY, PAGE_W, bannerH, accent);

            float textLeft = leftX;
            float textMaxW = contentW;
            if (avatar != null) {
                float size = 68f;
                cur.drawImage(avatar, PAGE_W - MARGIN_X - size, bannerBottomY + (bannerH - size) / 2f, size, size);
                textMaxW -= (size + 18f);
            }

            float y = PAGE_H - 36f;
            String name = StringUtils.hasText(p.getFullName()) ? p.getFullName().toUpperCase() : (isVi ? "HỌ VÀ TÊN" : "YOUR FULL NAME");
            y = cur.drawWrapped(name, bold, 20f, Color.WHITE, textLeft, y, textMaxW, 24f);
            if (StringUtils.hasText(p.getHeadline())) {
                y = cur.drawWrapped(p.getHeadline(), regular, 10.5f, new Color(241, 245, 249), textLeft, y - 2f, textMaxW, 14f);
            }
            String contactLine = joinContact(p);
            if (StringUtils.hasText(contactLine)) {
                cur.drawWrapped(contactLine, regular, 8.5f, new Color(226, 232, 240), textLeft, y - 6f, textMaxW, 12f);
            }
            cur.y = bannerBottomY - 22f;
        } else if (isCreative) {
            float textLeft = leftX;
            float textMaxW = contentW;
            float startY = PAGE_H - MARGIN_TOP;
            if (avatar != null) {
                float size = 62f;
                cur.drawImage(avatar, PAGE_W - MARGIN_X - size, startY - size + 10f, size, size);
                textMaxW -= (size + 16f);
            }
            String name = StringUtils.hasText(p.getFullName()) ? p.getFullName() : (isVi ? "Họ và tên" : "Your Full Name");
            float y = cur.drawWrapped(name, bold, 21f, TEXT_DARK, textLeft, startY, textMaxW, 25f);
            if (StringUtils.hasText(p.getHeadline())) {
                y = cur.drawWrapped(p.getHeadline(), bold, 11f, accent, textLeft, y - 2f, textMaxW, 15f);
            }
            String contactLine = joinContact(p);
            if (StringUtils.hasText(contactLine)) {
                y = cur.drawWrapped(contactLine, regular, 8.8f, TEXT_MUTED, textLeft, y - 6f, textMaxW, 13f);
            }
            cur.y = Math.min(y - 10f, avatar != null ? startY - 66f : y - 10f);
            cur.drawLine(leftX, cur.y, PAGE_W - MARGIN_X, cur.y, BORDER_LIGHT, 1f);
            cur.y -= 16f;
        } else {
            // CLASSIC_ATS (clean centered Harvard header)
            float y = PAGE_H - MARGIN_TOP;
            String name = StringUtils.hasText(p.getFullName()) ? p.getFullName().toUpperCase() : (isVi ? "HỌ VÀ TÊN" : "YOUR FULL NAME");
            y = cur.drawCentered(name, bold, 19f, TEXT_DARK, y, contentW);
            if (StringUtils.hasText(p.getHeadline())) {
                y = cur.drawCentered(p.getHeadline(), bold, 10.5f, accent, y - 4f, contentW);
            }
            String contactLine = joinContact(p);
            if (StringUtils.hasText(contactLine)) {
                y = cur.drawCentered(contactLine, regular, 8.8f, TEXT_MUTED, y - 5f, contentW);
            }
            cur.y = y - 8f;
            cur.drawLine(leftX, cur.y, PAGE_W - MARGIN_X, cur.y, accent, 1.4f);
            cur.y -= 16f;
        }

        // Body sections in user-defined order
        renderMainSections(cur, safe, vis, sectionOrder, isVi, leftX, contentW, true);
        cur.close();
    }

    // ------------------------------------------------------------------ 2-Column TopCV MODERN_SIDEBAR layout

    private void renderModernSidebar(
            PDDocument doc,
            CvContentDto safe,
            PersonalInfo p,
            SectionVisibility vis,
            List<String> sectionOrder,
            float fontScale,
            float spacingScale,
            boolean isVi,
            Color accent,
            PDType0Font regular,
            PDType0Font bold,
            PDType0Font italic,
            PDImageXObject avatar
    ) throws IOException {
        float sidebarW = 186f;
        float mainX = sidebarW + 22f;
        float mainW = PAGE_W - mainX - 30f;

        PdfCursor cur = new PdfCursor(doc, regular, bold, italic, accent, false, fontScale, spacingScale);
        cur.setSidebarWidth(sidebarW);
        cur.startPage();

        // Sidebar content on page 1
        float sx = 20f;
        float sw = sidebarW - 36f;
        float sy = PAGE_H - 36f;

        // Top accent bar inside sidebar
        cur.fillRect(0, PAGE_H - 8f, sidebarW, 8f, accent);

        if (avatar != null) {
            float size = 76f;
            cur.drawImage(avatar, (sidebarW - size) / 2f, sy - size, size, size);
            sy -= (size + 14f);
        }

        // Contact block in sidebar
        sy = drawSidebarHeading(cur, isVi ? "THÔNG TIN LIÊN HỆ" : "CONTACT", sx, sy, sw);
        sy = drawSidebarLine(cur, p.getEmail(), sx, sy, sw);
        sy = drawSidebarLine(cur, p.getPhone(), sx, sy, sw);
        sy = drawSidebarLine(cur, p.getLocation(), sx, sy, sw);
        sy = drawSidebarLine(cur, p.getDateOfBirth(), sx, sy, sw);
        sy = drawSidebarLine(cur, p.getLinkedin(), sx, sy, sw);
        sy = drawSidebarLine(cur, p.getGithub(), sx, sy, sw);
        sy = drawSidebarLine(cur, p.getPortfolio(), sx, sy, sw);
        sy -= 12f;

        // Render sidebar sections in user's relative order
        for (String sec : sectionOrder) {
            if ("skills".equals(sec) && Boolean.TRUE.equals(vis.getShowSkills()) && safe.getSkills() != null && !safe.getSkills().isEmpty() && sy > 95f) {
                sy = drawSidebarHeading(cur, isVi ? "KỸ NĂNG" : "SKILLS", sx, sy, sw);
                for (SkillEntry s : safe.getSkills()) {
                    if (s == null || !StringUtils.hasText(s.getName()) || sy < 65f) continue;
                    sy = cur.drawWrapped(s.getName(), bold, 8.6f * cur.fontScale, TEXT_DARK, sx, sy, sw, 11.5f * cur.lineScale());
                    float barY = sy + 2f;
                    cur.fillRect(sx, barY, sw, 3.2f, BORDER_LIGHT);
                    float ratio = switch (String.valueOf(s.getLevel()).toUpperCase()) {
                        case "EXPERT" -> 0.96f;
                        case "ADVANCED" -> 0.80f;
                        case "BEGINNER" -> 0.40f;
                        default -> 0.62f;
                    };
                    cur.fillRect(sx, barY, sw * ratio, 3.2f, accent);
                    sy -= 8f * cur.spacingScale;
                }
                sy -= 8f * cur.spacingScale;
            } else if ("languages".equals(sec) && Boolean.TRUE.equals(vis.getShowLanguages()) && safe.getLanguages() != null && !safe.getLanguages().isEmpty() && sy > 85f) {
                sy = drawSidebarHeading(cur, isVi ? "NGOẠI NGỮ" : "LANGUAGES", sx, sy, sw);
                for (LanguageEntry l : safe.getLanguages()) {
                    if (l == null || !StringUtils.hasText(l.getName()) || sy < 58f) continue;
                    sy = cur.drawWrapped(l.getName(), bold, 8.5f * cur.fontScale, TEXT_DARK, sx, sy, sw, 11f * cur.lineScale());
                    if (StringUtils.hasText(l.getLevel())) {
                        sy = cur.drawWrapped(l.getLevel(), regular, 8f * cur.fontScale, TEXT_MUTED, sx, sy, sw, 10.5f * cur.lineScale());
                    }
                    sy -= 4f * cur.spacingScale;
                }
                sy -= 8f * cur.spacingScale;
            } else if ("certifications".equals(sec) && Boolean.TRUE.equals(vis.getShowCertifications()) && safe.getCertifications() != null && !safe.getCertifications().isEmpty() && sy > 85f) {
                sy = drawSidebarHeading(cur, isVi ? "CHỨNG CHỈ" : "CERTIFICATIONS", sx, sy, sw);
                for (CertificationEntry c : safe.getCertifications()) {
                    if (c == null || !StringUtils.hasText(c.getName()) || sy < 58f) continue;
                    sy = cur.drawWrapped(c.getName(), bold, 8.4f * cur.fontScale, TEXT_DARK, sx, sy, sw, 11f * cur.lineScale());
                    String meta = joinNonEmpty(" · ", c.getIssuer(), c.getYear());
                    if (StringUtils.hasText(meta)) {
                        sy = cur.drawWrapped(meta, regular, 7.8f * cur.fontScale, TEXT_MUTED, sx, sy, sw, 10.5f * cur.lineScale());
                    }
                    sy -= 4f * cur.spacingScale;
                }
                sy -= 8f * cur.spacingScale;
            }
        }

        // Right Main Column Header
        cur.y = PAGE_H - 38f;
        String name = StringUtils.hasText(p.getFullName()) ? p.getFullName().toUpperCase() : (isVi ? "HỌ VÀ TÊN" : "YOUR FULL NAME");
        cur.y = cur.drawWrapped(name, bold, 19.5f * cur.fontScale, TEXT_DARK, mainX, cur.y, mainW, 24f * cur.lineScale());
        if (StringUtils.hasText(p.getHeadline())) {
            cur.y = cur.drawWrapped(p.getHeadline(), bold, 10.8f * cur.fontScale, accent, mainX, cur.y - 2f, mainW, 14.5f * cur.lineScale());
        }
        cur.y -= 8f;
        cur.drawLine(mainX, cur.y, PAGE_W - 30f, cur.y, accent, 1.5f);
        cur.y -= 15f;

        // Render Main Column Sections in user-defined order (skip skills/certs/langs since they're in sidebar)
        renderMainSections(cur, safe, vis, sectionOrder, isVi, mainX, mainW, false);
        cur.close();
    }

    private float drawSidebarHeading(PdfCursor cur, String title, float x, float y, float w) throws IOException {
        float nextY = cur.drawWrapped(title, cur.bold, 9.2f, cur.accent, x, y, w, 12f);
        cur.drawLine(x, nextY + 2f, x + w, nextY + 2f, cur.accent, 0.8f);
        return nextY - 8f;
    }

    private float drawSidebarLine(PdfCursor cur, String value, float x, float y, float w) throws IOException {
        if (!StringUtils.hasText(value) || y < 55f) return y;
        return cur.drawWrapped(value.trim(), cur.regular, 8.2f, TEXT_BODY, x, y, w, 11.5f) - 2f;
    }

    // ------------------------------------------------------------------ Shared Section Renderer

    private void renderMainSections(
            PdfCursor cur,
            CvContentDto safe,
            SectionVisibility vis,
            List<String> sectionOrder,
            boolean isVi,
            float x,
            float w,
            boolean includeSideSections
    ) throws IOException {
        for (String sec : sectionOrder) {
            switch (sec) {
                case "summary" -> {
                    if (Boolean.TRUE.equals(vis.getShowSummary()) && StringUtils.hasText(safe.getSummary())) {
                        cur.ensureSpace(55f);
                        drawSectionHeader(cur, isVi ? "MỤC TIÊU NGHỀ NGHIỆP" : "PROFESSIONAL SUMMARY", x, w);
                        cur.y = cur.drawWrapped(safe.getSummary(), cur.regular, 9.3f * cur.fontScale, TEXT_BODY, x, cur.y, w, 13.8f * cur.lineScale());
                        cur.y -= 12f * cur.spacingScale;
                    }
                }
                case "skills" -> {
                    if (includeSideSections && Boolean.TRUE.equals(vis.getShowSkills()) && safe.getSkills() != null && !safe.getSkills().isEmpty()) {
                        cur.ensureSpace(45f);
                        drawSectionHeader(cur, isVi ? "KỸ NĂNG CHUYÊN MÔN" : "CORE SKILLS", x, w);
                        List<String> names = safe.getSkills().stream()
                                .filter(s -> s != null && StringUtils.hasText(s.getName()))
                                .map(SkillEntry::getName)
                                .toList();
                        if (!names.isEmpty()) {
                            cur.y = cur.drawWrapped(String.join("  •  ", names), cur.regular, 9.2f * cur.fontScale, TEXT_DARK, x, cur.y, w, 14f * cur.lineScale());
                            cur.y -= 12f * cur.spacingScale;
                        }
                    }
                }
                case "experience" -> {
                    if (Boolean.TRUE.equals(vis.getShowExperience()) && safe.getExperiences() != null && !safe.getExperiences().isEmpty()) {
                        cur.ensureSpace(65f);
                        drawSectionHeader(cur, isVi ? "KINH NGHIỆM LÀM VIỆC" : "WORK EXPERIENCE", x, w);
                        for (ExperienceEntry exp : safe.getExperiences()) {
                            if (exp == null) continue;
                            cur.ensureSpace(48f);
                            String leftTitle = joinNonEmpty(" | ", exp.getRole(), exp.getCompany());
                            drawRowWithRightMeta(cur, leftTitle, exp.getPeriod(), x, w, 10f * cur.fontScale);
                            if (StringUtils.hasText(exp.getLocation())) {
                                cur.y = cur.drawWrapped(exp.getLocation(), cur.italic, 8.5f * cur.fontScale, TEXT_MUTED, x, cur.y, w, 12f * cur.lineScale());
                            }
                            if (exp.getBullets() != null) {
                                for (String b : exp.getBullets()) {
                                    if (!StringUtils.hasText(b)) continue;
                                    cur.ensureSpace(22f);
                                    cur.y = cur.drawBullet(b.trim(), x, w);
                                }
                            }
                            cur.y -= 8f * cur.spacingScale;
                        }
                        cur.y -= 4f * cur.spacingScale;
                    }
                }
                case "projects" -> {
                    if (Boolean.TRUE.equals(vis.getShowProjects()) && safe.getProjects() != null && !safe.getProjects().isEmpty()) {
                        cur.ensureSpace(55f);
                        drawSectionHeader(cur, isVi ? "DỰ ÁN TIÊU BIỂU" : "FEATURED PROJECTS", x, w);
                        for (ProjectEntry prj : safe.getProjects()) {
                            if (prj == null) continue;
                            cur.ensureSpace(44f);
                            String title = joinNonEmpty(" · ", prj.getName(), prj.getRole());
                            drawRowWithRightMeta(cur, title, prj.getPeriod(), x, w, 9.8f * cur.fontScale);
                            String meta = joinNonEmpty(" | ",
                                    StringUtils.hasText(prj.getTechStack()) ? ((isVi ? "Công nghệ: " : "Tech: ") + prj.getTechStack()) : "",
                                    prj.getLink());
                            if (StringUtils.hasText(meta)) {
                                cur.y = cur.drawWrapped(meta, cur.italic, 8.4f * cur.fontScale, cur.accent, x, cur.y, w, 12f * cur.lineScale());
                            }
                            if (prj.getBullets() != null) {
                                for (String b : prj.getBullets()) {
                                    if (!StringUtils.hasText(b)) continue;
                                    cur.ensureSpace(22f);
                                    cur.y = cur.drawBullet(b.trim(), x, w);
                                }
                            }
                            cur.y -= 7f * cur.spacingScale;
                        }
                        cur.y -= 4f * cur.spacingScale;
                    }
                }
                case "education" -> {
                    if (Boolean.TRUE.equals(vis.getShowEducation()) && safe.getEducations() != null && !safe.getEducations().isEmpty()) {
                        cur.ensureSpace(52f);
                        drawSectionHeader(cur, isVi ? "HỌC VẤN" : "EDUCATION", x, w);
                        for (EducationEntry edu : safe.getEducations()) {
                            if (edu == null) continue;
                            cur.ensureSpace(36f);
                            drawRowWithRightMeta(cur, edu.getSchool(), edu.getYear(), x, w, 9.8f * cur.fontScale);
                            if (StringUtils.hasText(edu.getDegree())) {
                                cur.y = cur.drawWrapped(edu.getDegree(), cur.regular, 9.2f * cur.fontScale, TEXT_DARK, x, cur.y, w, 13f * cur.lineScale());
                            }
                            if (StringUtils.hasText(edu.getDetails())) {
                                cur.y = cur.drawWrapped(edu.getDetails(), cur.regular, 8.6f * cur.fontScale, TEXT_MUTED, x, cur.y, w, 12.5f * cur.lineScale());
                            }
                            cur.y -= 7f * cur.spacingScale;
                        }
                        cur.y -= 4f * cur.spacingScale;
                    }
                }
                case "certifications" -> {
                    if (includeSideSections && Boolean.TRUE.equals(vis.getShowCertifications()) && safe.getCertifications() != null && !safe.getCertifications().isEmpty()) {
                        cur.ensureSpace(45f);
                        drawSectionHeader(cur, isVi ? "CHỨNG CHỈ" : "CERTIFICATIONS", x, w);
                        for (CertificationEntry c : safe.getCertifications()) {
                            if (c == null || !StringUtils.hasText(c.getName())) continue;
                            cur.ensureSpace(22f);
                            drawRowWithRightMeta(cur, joinNonEmpty(" — ", c.getName(), c.getIssuer()), c.getYear(), x, w, 9.2f * cur.fontScale);
                            cur.y -= 2f * cur.spacingScale;
                        }
                        cur.y -= 8f * cur.spacingScale;
                    }
                }
                case "languages" -> {
                    if (includeSideSections && Boolean.TRUE.equals(vis.getShowLanguages()) && safe.getLanguages() != null && !safe.getLanguages().isEmpty()) {
                        cur.ensureSpace(42f);
                        drawSectionHeader(cur, isVi ? "NGOẠI NGỮ" : "LANGUAGES", x, w);
                        List<String> langTexts = safe.getLanguages().stream()
                                .filter(l -> l != null && StringUtils.hasText(l.getName()))
                                .map(l -> StringUtils.hasText(l.getLevel()) ? l.getName() + " (" + l.getLevel() + ")" : l.getName())
                                .toList();
                        if (!langTexts.isEmpty()) {
                            cur.y = cur.drawWrapped(String.join("  •  ", langTexts), cur.regular, 9.1f * cur.fontScale, TEXT_BODY, x, cur.y, w, 13.5f * cur.lineScale());
                            cur.y -= 10f * cur.spacingScale;
                        }
                    }
                }
                case "awards" -> {
                    if (Boolean.TRUE.equals(vis.getShowAwards()) && safe.getAwards() != null && !safe.getAwards().isEmpty()) {
                        cur.ensureSpace(42f);
                        drawSectionHeader(cur, isVi ? "GIẢI THƯỞNG & HOẠT ĐỘNG" : "AWARDS & HONORS", x, w);
                        for (AwardEntry a : safe.getAwards()) {
                            if (a == null || !StringUtils.hasText(a.getName())) continue;
                            cur.ensureSpace(22f);
                            drawRowWithRightMeta(cur, joinNonEmpty(" — ", a.getName(), a.getIssuer()), a.getYear(), x, w, 9.2f * cur.fontScale);
                            cur.y -= 2f * cur.spacingScale;
                        }
                        cur.y -= 6f * cur.spacingScale;
                    }
                }
                default -> {
                    // ignore unknown section keys
                }
            }
        }
    }

    private void drawSectionHeader(PdfCursor cur, String heading, float x, float w) throws IOException {
        cur.y = cur.drawWrapped(heading, cur.bold, 10.5f, cur.accent, x, cur.y, w, 14f);
        cur.drawLine(x, cur.y + 3f, x + w, cur.y + 3f, BORDER_LIGHT, 0.9f);
        cur.y -= 8f;
    }

    private void drawRowWithRightMeta(PdfCursor cur, String leftText, String rightText, float x, float w, float fontSize) throws IOException {
        String safeRight = cur.sanitize(rightText, cur.regular);
        float rightW = StringUtils.hasText(safeRight) ? cur.textWidth(safeRight, cur.regular, 8.6f) + 12f : 0f;
        float leftMaxW = Math.max(120f, w - rightW);
        float startY = cur.y;
        float nextY = cur.drawWrapped(StringUtils.hasText(leftText) ? leftText : "", cur.bold, fontSize, TEXT_DARK, x, startY, leftMaxW, fontSize + 3.5f);
        if (StringUtils.hasText(safeRight)) {
            cur.drawSingleLine(safeRight, cur.regular, 8.6f, TEXT_MUTED, x + w - cur.textWidth(safeRight, cur.regular, 8.6f), startY);
        }
        cur.y = nextY;
    }

    private static String joinContact(PersonalInfo p) {
        return joinNonEmpty("  •  ", p.getEmail(), p.getPhone(), p.getLocation(), p.getLinkedin(), p.getGithub(), p.getPortfolio());
    }

    private static String joinNonEmpty(String sep, String... items) {
        List<String> list = new ArrayList<>();
        for (String s : items) {
            if (StringUtils.hasText(s)) list.add(s.trim());
        }
        return String.join(sep, list);
    }

    private static Color parseHexColor(String hex, Color fallback) {
        if (!StringUtils.hasText(hex)) return fallback;
        String clean = hex.trim().replace("#", "");
        if (clean.length() != 6) return fallback;
        try {
            return new Color(Integer.parseInt(clean, 16));
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private static final java.util.concurrent.ConcurrentHashMap<String, byte[]> FONT_CACHE = new java.util.concurrent.ConcurrentHashMap<>();
    private static final int MAX_AVATAR_DIMENSION = 2048;
    private static final long MAX_AVATAR_PIXELS = 4_200_000L;

    private PDType0Font loadBundledFont(PDDocument doc, String classpathLocation) throws IOException {
        byte[] fontBytes = FONT_CACHE.get(classpathLocation);
        if (fontBytes == null) {
            ClassPathResource res = new ClassPathResource(classpathLocation);
            try (InputStream is = res.getInputStream()) {
                fontBytes = is.readAllBytes();
            }
            FONT_CACHE.putIfAbsent(classpathLocation, fontBytes);
        }
        try (InputStream is = new java.io.ByteArrayInputStream(fontBytes)) {
            return PDType0Font.load(doc, is, true);
        }
    }

    private PDImageXObject decodeDataUrlImage(PDDocument doc, String dataUrl) {
        if (!StringUtils.hasText(dataUrl) || !dataUrl.startsWith("data:image/")) return null;
        // Pre-check encoded length BEFORE Base64 decoding (~2.7MB base64 ≈ 2MB raw image)
        if (dataUrl.length() > 2_800_000) {
            log.debug("Skipping oversized avatar data URL ({} chars)", dataUrl.length());
            return null;
        }
        try {
            int comma = dataUrl.indexOf(',');
            if (comma < 0) return null;
            byte[] bytes = Base64.getDecoder().decode(dataUrl.substring(comma + 1));
            if (bytes.length == 0 || bytes.length > 2 * 1024 * 1024) return null;
            // Inspect image pixel dimensions BEFORE full raster decoding to prevent PNG/JPEG decompression bomb OOM
            if (!isSafeImageDimensions(bytes)) {
                log.debug("Skipping avatar image with unsafe pixel dimensions");
                return null;
            }
            return PDImageXObject.createFromByteArray(doc, bytes, "avatar");
        } catch (Exception e) {
            log.debug("Skipping invalid avatar data URL in CV PDF: {}", e.getMessage());
            return null;
        }
    }

    private static boolean isSafeImageDimensions(byte[] bytes) {
        try (javax.imageio.stream.ImageInputStream iis = javax.imageio.ImageIO.createImageInputStream(new java.io.ByteArrayInputStream(bytes))) {
            if (iis == null) return false;
            java.util.Iterator<javax.imageio.ImageReader> readers = javax.imageio.ImageIO.getImageReaders(iis);
            if (!readers.hasNext()) return false;
            javax.imageio.ImageReader reader = readers.next();
            try {
                reader.setInput(iis, true, true);
                int w = reader.getWidth(0);
                int h = reader.getHeight(0);
                return w > 0 && h > 0
                        && w <= MAX_AVATAR_DIMENSION
                        && h <= MAX_AVATAR_DIMENSION
                        && ((long) w * (long) h) <= MAX_AVATAR_PIXELS;
            } finally {
                reader.dispose();
            }
        } catch (Exception e) {
            return false;
        }
    }

    // ------------------------------------------------------------------ Internal Page/Stream Helper

    private static final class PdfCursor {
        private final PDDocument doc;
        final PDType0Font regular;
        final PDType0Font bold;
        final PDType0Font italic;
        final Color accent;
        final float fontScale;
        final float spacingScale;
        private final boolean leftAccentStrip;
        private float sidebarWidth = 0f;
        private PDPageContentStream cs;
        float y;

        PdfCursor(PDDocument doc, PDType0Font regular, PDType0Font bold, PDType0Font italic, Color accent, boolean leftAccentStrip, float fontScale, float spacingScale) {
            this.doc = doc;
            this.regular = regular;
            this.bold = bold;
            this.italic = italic;
            this.accent = accent;
            this.leftAccentStrip = leftAccentStrip;
            this.fontScale = fontScale;
            this.spacingScale = spacingScale;
        }

        float lineScale() {
            return fontScale * (0.85f + 0.15f * spacingScale);
        }

        void setSidebarWidth(float width) {
            this.sidebarWidth = width;
        }

        private static final int MAX_PDF_PAGES = 8;

        void startPage() throws IOException {
            if (doc.getNumberOfPages() >= MAX_PDF_PAGES) {
                throw new com.talentbridge.backend.exception.BadRequestException(
                        "Nội dung CV vượt quá giới hạn tối đa " + MAX_PDF_PAGES + " trang A4.");
            }
            close();
            PDPage page = new PDPage(PDRectangle.A4);
            doc.addPage(page);
            cs = new PDPageContentStream(doc, page);
            if (sidebarWidth > 0f) {
                fillRect(0, 0, sidebarWidth, PAGE_H, SIDEBAR_BG);
                drawLine(sidebarWidth, 0, sidebarWidth, PAGE_H, BORDER_LIGHT, 0.8f);
            }
            if (leftAccentStrip) {
                fillRect(0, 0, 12f, PAGE_H, accent);
            }
            y = PAGE_H - MARGIN_TOP;
        }

        void ensureSpace(float needed) throws IOException {
            if (y - needed < MARGIN_BOTTOM) {
                startPage();
            }
        }

        void fillRect(float x, float yPos, float w, float h, Color color) throws IOException {
            cs.setNonStrokingColor(color);
            cs.addRect(x, yPos, w, h);
            cs.fill();
        }

        void drawLine(float x1, float y1, float x2, float y2, Color color, float width) throws IOException {
            cs.setStrokingColor(color);
            cs.setLineWidth(width);
            cs.moveTo(x1, y1);
            cs.lineTo(x2, y2);
            cs.stroke();
        }

        void drawImage(PDImageXObject img, float x, float yPos, float w, float h) throws IOException {
            cs.drawImage(img, x, yPos, w, h);
        }

        void drawSingleLine(String text, PDFont font, float size, Color color, float x, float yPos) throws IOException {
            String safe = sanitize(text, font);
            if (safe.isEmpty()) return;
            cs.beginText();
            cs.setFont(font, size);
            cs.setNonStrokingColor(color);
            cs.newLineAtOffset(x, yPos);
            cs.showText(safe);
            cs.endText();
        }

        float drawCentered(String text, PDFont font, float size, Color color, float startY, float maxW) throws IOException {
            List<String> lines = wrapLines(sanitize(text, font), font, size, maxW);
            float curY = startY;
            for (String line : lines) {
                float w = textWidth(line, font, size);
                drawSingleLine(line, font, size, color, (PAGE_W - w) / 2f, curY);
                curY -= (size + 4f);
            }
            return curY;
        }

        float drawWrapped(String text, PDFont font, float size, Color color, float x, float startY, float maxW, float lineHeight) throws IOException {
            String safe = sanitize(text, font);
            if (safe.isEmpty()) return startY;
            List<String> lines = wrapLines(safe, font, size, maxW);
            float curY = startY;
            for (String line : lines) {
                if (curY < MARGIN_BOTTOM) {
                    startPage();
                    curY = this.y;
                }
                drawSingleLine(line, font, size, color, x, curY);
                curY -= lineHeight;
            }
            this.y = curY;
            return curY;
        }

        float drawBullet(String text, float x, float maxW) throws IOException {
            String safe = sanitize(text, regular);
            if (safe.isEmpty()) return y;
            float indent = 11f;
            float bFont = 9.0f * fontScale;
            List<String> lines = wrapLines(safe, regular, bFont, maxW - indent);
            float curY = y;
            for (int i = 0; i < lines.size(); i++) {
                if (curY < MARGIN_BOTTOM) {
                    startPage();
                    curY = this.y;
                }
                if (i == 0) {
                    drawSingleLine("•", bold, 9.2f * fontScale, accent, x + 2f, curY);
                }
                drawSingleLine(lines.get(i), regular, bFont, TEXT_BODY, x + indent, curY);
                curY -= 13f * lineScale();
            }
            this.y = curY - 1.5f * spacingScale;
            return this.y;
        }

        float textWidth(String text, PDFont font, float size) throws IOException {
            return font.getStringWidth(text) / 1000f * size;
        }

        String sanitize(String input, PDFont font) {
            if (input == null) return "";
            String cleaned = input.replace("\t", "  ").replace('\u00A0', ' ').replaceAll("[\\r\\n]+", " ");
            StringBuilder sb = new StringBuilder(cleaned.length());
            for (int i = 0; i < cleaned.length(); ) {
                int cp = cleaned.codePointAt(i);
                i += Character.charCount(cp);
                if (cp < 32) continue;
                String ch = new String(Character.toChars(cp));
                try {
                    font.getStringWidth(ch);
                    sb.append(ch);
                } catch (Exception ignored) {
                    // Replace unsupported emoji/symbol cleanly
                    if (cp == 0x2022 || cp == 0x25AA || cp == 0x25CF) sb.append('-');
                }
            }
            return sb.toString().trim();
        }

        private void splitLongWord(String word, PDFont font, float size, float maxW, List<String> lines, StringBuilder currentLine) throws IOException {
            StringBuilder chunk = new StringBuilder();
            float chunkWidth = 0f;
            for (int i = 0; i < word.length(); ) {
                int cp = word.codePointAt(i);
                int charLen = Character.charCount(cp);
                String ch = word.substring(i, i + charLen);
                i += charLen;
                float chW = textWidth(ch, font, size);
                if (chunkWidth + chW > maxW && !chunk.isEmpty()) {
                    lines.add(chunk.toString());
                    chunk.setLength(0);
                    chunkWidth = 0f;
                }
                chunk.append(ch);
                chunkWidth += chW;
            }
            currentLine.append(chunk);
        }

        private List<String> wrapLines(String text, PDFont font, float size, float maxW) throws IOException {
            List<String> lines = new ArrayList<>();
            if (text.isEmpty()) return lines;
            String[] words = text.split("\\s+");
            StringBuilder line = new StringBuilder();
            for (String word : words) {
                if (line.isEmpty()) {
                    if (textWidth(word, font, size) <= maxW) {
                        line.append(word);
                    } else {
                        splitLongWord(word, font, size, maxW, lines, line);
                    }
                } else {
                    String candidate = line + " " + word;
                    if (textWidth(candidate, font, size) <= maxW) {
                        line.append(' ').append(word);
                    } else {
                        lines.add(line.toString());
                        line.setLength(0);
                        if (textWidth(word, font, size) <= maxW) {
                            line.append(word);
                        } else {
                            splitLongWord(word, font, size, maxW, lines, line);
                        }
                    }
                }
            }
            if (!line.isEmpty()) lines.add(line.toString());
            return lines;
        }

        void close() throws IOException {
            if (cs != null) {
                cs.close();
                cs = null;
            }
        }
    }
}
