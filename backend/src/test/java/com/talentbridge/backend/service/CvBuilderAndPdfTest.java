package com.talentbridge.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.talentbridge.backend.dto.AiDtos.AiResumeParseResultDto;
import com.talentbridge.backend.dto.CvBuilderDtos.*;
import com.talentbridge.backend.entity.CandidateProfile;
import com.talentbridge.backend.entity.Cv;
import com.talentbridge.backend.entity.CvDocument;
import com.talentbridge.backend.repository.CvDocumentRepository;
import com.talentbridge.backend.repository.CvRepository;
import com.talentbridge.backend.repository.CvTemplateRepository;
import com.talentbridge.backend.repository.UserRepository;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CvBuilderAndPdfTest {

    @Mock private CvTemplateRepository cvTemplateRepository;
    @Mock private CvDocumentRepository cvDocumentRepository;
    @Mock private CvRepository cvRepository;
    @Mock private UserRepository userRepository;
    @Mock private CandidateService candidateService;

    private final CvPdfGeneratorService pdfGenerator = new CvPdfGeneratorService();
    private final AiService aiService = new AiService(null, null, null, null, null, null, null, null, null);
    private final ObjectMapper objectMapper = new ObjectMapper();

    private CvContentDto sampleVietnameseContent() {
        return CvContentDto.builder()
                .personal(PersonalInfo.builder()
                        .fullName("Nguyễn Minh Quân")
                        .headline("Kỹ sư Phần mềm Fullstack (Java / React)")
                        .email("minhquan.dev@gmail.com")
                        .phone("0908 456 789")
                        .location("TP. Hồ Chí Minh")
                        .linkedin("linkedin.com/in/nguyenminhquan")
                        .github("github.com/minhquan-dev")
                        .build())
                .summary("Kỹ sư phần mềm với 4 năm kinh nghiệm thiết kế hệ thống phân tán Java Spring Boot, React và tối ưu truy vấn MySQL.")
                .experiences(List.of(
                        ExperienceEntry.builder()
                                .id("e1")
                                .role("Senior Backend Engineer")
                                .company("VNG Corporation")
                                .period("03/2023 - Hiện tại")
                                .location("TP. Hồ Chí Minh")
                                .bullets(List.of(
                                        "Giảm độ trễ P99 API từ 420ms xuống 68ms bằng Redis caching.",
                                        "Xây dựng pipeline CI/CD với Docker và GitHub Actions."
                                ))
                                .build()
                ))
                .educations(List.of(
                        EducationEntry.builder()
                                .id("ed1")
                                .school("Đại học Bách Khoa TP.HCM (HCMUT)")
                                .degree("Kỹ sư Khoa học Máy tính")
                                .year("2017 - 2021")
                                .details("GPA: 3.65/4.0")
                                .build()
                ))
                .skills(List.of(
                        SkillEntry.builder().name("Java").level("EXPERT").category("Backend").build(),
                        SkillEntry.builder().name("Spring Boot").level("EXPERT").category("Backend").build(),
                        SkillEntry.builder().name("React").level("ADVANCED").category("Frontend").build(),
                        SkillEntry.builder().name("Docker").level("ADVANCED").category("DevOps").build()
                ))
                .projects(List.of(
                        ProjectEntry.builder()
                                .id("p1")
                                .name("TalentBridge AI Platform")
                                .role("Lead Developer")
                                .period("2024 - 2025")
                                .techStack("Spring Boot, React, PyTorch, MySQL")
                                .link("github.com/minhquan-dev/talentbridge")
                                .bullets(List.of("Bóc tách CV tự động và chấm điểm tương thích AI."))
                                .build()
                ))
                .certifications(List.of(
                        CertificationEntry.builder().id("c1").name("AWS Solutions Architect").issuer("Amazon").year("2024").build()
                ))
                .languages(List.of(
                        LanguageEntry.builder().id("l1").name("Tiếng Anh").level("IELTS 7.0").build()
                ))
                .awards(List.of(
                        AwardEntry.builder().id("a1").name("Nhân viên xuất sắc").issuer("VNG").year("2024").build()
                ))
                .sections(new SectionVisibility())
                .build();
    }

    @Test
    void pdfGenerator_supportsAllFourLayoutsAndPreservesVietnameseUnicode() throws Exception {
        CvContentDto content = sampleVietnameseContent();
        for (String layout : List.of("MODERN_SIDEBAR", "CLASSIC_ATS", "EXECUTIVE_BANNER", "CREATIVE_ACCENT")) {
            byte[] pdf = pdfGenerator.generatePdf(content, layout, "#059669", "vi");
            assertNotNull(pdf);
            assertTrue(pdf.length > 2000, "Generated PDF should be non-trivial for layout " + layout);
            assertEquals("%PDF-", new String(pdf, 0, 5), "Must be a valid PDF header");

            try (PDDocument doc = Loader.loadPDF(pdf)) {
                assertTrue(doc.getNumberOfPages() >= 1);
                PDFTextStripper stripper = new PDFTextStripper();
                stripper.setSortByPosition(true);
                String text = stripper.getText(doc);
                assertTrue(text.contains("minhquan.dev@gmail.com"), "Email missing in layout " + layout);
                assertTrue(text.contains("VNG Corporation"), "Company missing in layout " + layout);
                assertTrue(text.contains("Đại học Bách Khoa TP.HCM"), "Vietnamese diacritics missing in layout " + layout);
                assertTrue(text.contains("Spring Boot"), "Skills missing in layout " + layout);
            }
        }
    }

    @Test
    void pdfGenerator_sanitizesEmojisAndAutoPaginatesLongResumes() throws Exception {
        CvContentDto content = sampleVietnameseContent();
        content.getPersonal().setHeadline("🚀 Principal Engineer ✨ (AI & Cloud)");
        List<ExperienceEntry> manyExps = new ArrayList<>();
        for (int i = 1; i <= 14; i++) {
            manyExps.add(ExperienceEntry.builder()
                    .id("exp-" + i)
                    .role("Lead Software Engineer #" + i)
                    .company("Enterprise Corp " + i)
                    .period("202" + (i % 5) + " - 2025")
                    .bullets(List.of(
                            "Designed and delivered mission-critical distributed backend systems serving millions of requests daily with high reliability.",
                            "Mentored junior engineers and streamlined CI/CD deployment workflows across multiple production Kubernetes clusters."
                    ))
                    .build());
        }
        content.setExperiences(manyExps);

        byte[] pdf = pdfGenerator.generatePdf(content, "CLASSIC_ATS", "#1D4ED8", "en");
        try (PDDocument doc = Loader.loadPDF(pdf)) {
            assertTrue(doc.getNumberOfPages() >= 2, "Long resume should automatically paginate onto multiple A4 pages");
        }
    }

    @Test
    void aiStructuredParser_roundTripsGeneratedEnglishAndVietnamesePdfIntoRealSections() {
        // 1. Vietnamese PDF round-trip
        byte[] viPdf = pdfGenerator.generatePdf(sampleVietnameseContent(), "CLASSIC_ATS", "#059669", "vi");
        String viExtractedText = aiService.extractDocumentText(viPdf, "CV_NguyenMinhQuan.pdf");
        AiResumeParseResultDto viParsed = aiService.extractStructuredResume(viExtractedText, null);

        assertEquals("vi", viParsed.getDetectedLanguage());
        assertTrue(viParsed.getFullName().toUpperCase().contains("NGUYỄN MINH QUÂN"), "Full name parsed from PDF: " + viParsed.getFullName());
        assertEquals("minhquan.dev@gmail.com", viParsed.getEmail());
        assertEquals("0908 456 789", viParsed.getPhone());
        assertTrue(viParsed.getLinkedin().contains("linkedin.com/in/nguyenminhquan"));
        assertTrue(viParsed.getGithub().contains("github.com/minhquan-dev"));
        assertTrue(viParsed.getSummary().contains("4 năm kinh nghiệm"));
        assertFalse(viParsed.getExperiences().isEmpty());
        assertTrue(viParsed.getExperiences().get(0).getCompany().contains("VNG") || viParsed.getExperiences().get(0).getRole().contains("Backend"));
        assertFalse(viParsed.getEducations().isEmpty());
        assertTrue(viParsed.getEducations().get(0).getSchool().contains("Bách Khoa"));
        assertFalse(viParsed.getProjects().isEmpty());
        assertFalse(viParsed.getCertifications().isEmpty());
        assertFalse(viParsed.getLanguages().isEmpty());
        assertTrue(viParsed.getSkills().stream().anyMatch(s -> s.getName().equalsIgnoreCase("Spring Boot")));

        // 2. English raw CV parsing
        String enCv = """
                TRAN GIA BAO
                Senior Backend & Cloud Engineer
                giabao.tran@gmail.com | +84 912 678 234 | Ho Chi Minh City | linkedin.com/in/trangiabao | github.com/giabao

                PROFESSIONAL SUMMARY
                Backend engineer with 5 years of experience scaling Java and AWS microservices.

                WORK EXPERIENCE
                Senior Backend Engineer | NAB Innovation Centre | 01/2023 - Present
                - Architected Kafka pipelines sustaining 12,000 TPS at 99.99% uptime.
                - Reduced AWS EKS compute cost by 28%.

                EDUCATION
                University of Information Technology (VNU-HCM) | 2016 - 2020
                B.Eng. in Software Engineering
                GPA: 3.62/4.0

                SKILLS
                Java, Spring Boot, Kafka, AWS, Terraform, PostgreSQL

                CERTIFICATIONS
                AWS Certified Developer - Amazon Web Services (2024)
                """;
        AiResumeParseResultDto enParsed = aiService.extractStructuredResume(enCv, null);
        assertEquals("en", enParsed.getDetectedLanguage());
        assertEquals("TRAN GIA BAO", enParsed.getFullName());
        assertEquals("giabao.tran@gmail.com", enParsed.getEmail());
        assertEquals(1, enParsed.getExperiences().size());
        assertEquals("01/2023 - Present", enParsed.getExperiences().get(0).getPeriod());
        assertEquals(2, enParsed.getExperiences().get(0).getHighlights().size());
        assertEquals(1, enParsed.getCertifications().size());
        assertTrue(enParsed.getSkills().stream().anyMatch(s -> s.getName().equals("Terraform")));
    }

    @Test
    void cvBuilderService_enforcesOwnershipAndPublishesRealPdfOnCreate() {
        CvBuilderService svc = new CvBuilderService(
                cvTemplateRepository, cvDocumentRepository, cvRepository,
                userRepository, candidateService, aiService, pdfGenerator, objectMapper
        );

        CandidateProfile ownerProfile = CandidateProfile.builder().id(10L).userId(100L).build();
        CandidateProfile attackerProfile = CandidateProfile.builder().id(20L).userId(200L).build();

        when(candidateService.requireProfile(100L)).thenReturn(ownerProfile);
        when(candidateService.requireProfile(200L)).thenReturn(attackerProfile);
        when(candidateService.upsertGeneratedCv(eq(100L), isNull(), eq("My Fullstack CV"), any(byte[].class), eq(true)))
                .thenReturn(Cv.builder().id(501L).isDefault(true).build());
        when(cvDocumentRepository.save(any(CvDocument.class))).thenAnswer(inv -> {
            CvDocument d = inv.getArgument(0);
            d.setId(99L);
            return d;
        });

        SaveCvDocumentRequest req = SaveCvDocumentRequest.builder()
                .title("My Fullstack CV")
                .templateKey("MODERN_SIDEBAR")
                .accentColor("#059669")
                .cvLanguage("vi")
                .sourceType("SCRATCH")
                .content(sampleVietnameseContent())
                .publishToProfile(true)
                .setAsDefault(true)
                .build();

        CvDocumentDto created = svc.createDocument(100L, req);
        assertEquals(99L, created.getId());
        assertEquals(501L, created.getLinkedCvId());
        assertTrue(Boolean.TRUE.equals(created.getIsDefaultCv()));
        verify(candidateService).upsertGeneratedCv(eq(100L), isNull(), eq("My Fullstack CV"), argThat(b -> b.length > 1000), eq(true));

        // Attacker candidate #200 cannot read/edit/delete owner's document #99
        CvDocument storedDoc = CvDocument.builder().id(99L).candidateProfileId(10L).title("My Fullstack CV").contentJson("{}").build();
        when(cvDocumentRepository.findByIdAndDeletedAtIsNull(99L)).thenReturn(Optional.of(storedDoc));

        assertThrows(AccessDeniedException.class, () -> svc.getDocument(200L, 99L));
        assertThrows(AccessDeniedException.class, () -> svc.updateDocument(200L, 99L, req));
        assertThrows(AccessDeniedException.class, () -> svc.deleteDocument(200L, 99L, false));
    }
}
