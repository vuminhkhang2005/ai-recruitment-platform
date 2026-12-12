package com.talentbridge.backend.service;

import com.talentbridge.backend.dto.AnalyticsDtos.RecruitmentAnalyticsResponseDto;
import com.talentbridge.backend.dto.TalentPoolDtos.TalentPoolCandidateDto;
import com.talentbridge.backend.entity.*;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.repository.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.anyIterable;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SecurityHardeningRound2Test {

    @Mock private CompanyReviewRepository reviewRepository;
    @Mock private CompanyRepository companyRepository;
    @Mock private CandidateProfileRepository candidateProfileRepository;
    @Mock private CandidateSkillRepository candidateSkillRepository;
    @Mock private SkillRepository skillRepository;
    @Mock private CvRepository cvRepository;
    @Mock private CvDocumentRepository cvDocumentRepository;
    @Mock private MatchingService matchingService;
    @Mock private JobApplicationRepository jobApplicationRepository;
    @Mock private ApplicationStageHistoryRepository stageHistoryRepository;
    @Mock private UserRepository userRepository;
    @Mock private AuditLogRepository auditLogRepository;
    @Mock private RecruiterProfileRepository recruiterProfileRepository;
    @Mock private JobRepository jobRepository;
    @Mock private JobSkillRepository jobSkillRepository;
    @Mock private InterviewRepository interviewRepository;
    @Mock private HiringTeamService hiringTeamService;
    @Mock private NotificationService notificationService;
    @Mock private ApplicationService applicationService;
    @Mock private AnalyticsService analyticsServiceMock;
    @Mock private AdminService adminService;

    @Test
    @DisplayName("CompanyReviewService.deleteMine blocks deleting an admin-HIDDEN review (prevents delete-and-repost bypass)")
    void deleteMineBlocksHiddenReview() {
        CompanyReviewService service = new CompanyReviewService(
                reviewRepository, companyRepository, candidateProfileRepository,
                jobApplicationRepository, stageHistoryRepository, userRepository, auditLogRepository
        );
        Company company = Company.builder().id(10L).name("VNG").build();
        CompanyReview hiddenReview = CompanyReview.builder()
                .id(55L)
                .companyId(10L)
                .authorUserId(99L)
                .status(CompanyReviewService.HIDDEN)
                .build();

        when(companyRepository.findById(10L)).thenReturn(Optional.of(company));
        when(reviewRepository.findByCompanyIdAndAuthorUserId(10L, 99L)).thenReturn(Optional.of(hiddenReview));

        assertThrows(BadRequestException.class, () -> service.deleteMine(10L, 99L));
    }

    @Test
    @DisplayName("TalentPoolService fails closed when recruiter has null companyId or accesses another company's job")
    void talentPoolFailsClosedCrossCompany() {
        TalentPoolService service = new TalentPoolService(
                candidateProfileRepository, candidateSkillRepository, userRepository,
                recruiterProfileRepository, jobRepository, jobSkillRepository,
                jobApplicationRepository, hiringTeamService, notificationService
        );
        RecruiterProfile noCompanyRecruiter = RecruiterProfile.builder().id(1L).userId(42L).companyId(null).build();
        Company otherCompany = Company.builder().id(200L).name("OtherCorp").build();
        Job otherJob = Job.builder().id(77L).title("Backend Dev").company(otherCompany).build();

        when(hiringTeamService.requireManager(42L)).thenReturn(noCompanyRecruiter);
        when(candidateProfileRepository.findByIsOpenToWorkTrueAndVisibility("PUBLIC")).thenReturn(List.of());
        when(jobRepository.findByIdWithCompany(77L)).thenReturn(Optional.of(otherJob));

        assertThrows(AccessDeniedException.class,
                () -> service.searchTalentPool(42L, null, null, "ALL", "All", 77L));
    }

    @Test
    @DisplayName("TalentPoolService prioritizes VIP Talent above FREE while sorting by match score within each tier")
    void talentPoolRanksVipAboveFreeWithMatchScoreTiebreaker() {
        TalentPoolService service = new TalentPoolService(
                candidateProfileRepository, candidateSkillRepository, userRepository,
                recruiterProfileRepository, jobRepository, jobSkillRepository,
                jobApplicationRepository, hiringTeamService, notificationService
        );
        Company co = Company.builder().id(1L).name("FPT").build();
        RecruiterProfile rec = RecruiterProfile.builder().id(1L).userId(50L).companyId(1L).build();
        Job job = Job.builder().id(10L).title("Java Dev").company(co).build();
        Skill javaSkill = Skill.builder().id(1L).name("Java").build();

        CandidateProfile freeHighMatch = CandidateProfile.builder()
                .id(1L).userId(101L).isOpenToWork(true).visibility("PUBLIC")
                .planTier("FREE").priorityWeight(0).build();
        CandidateProfile vipLowMatch = CandidateProfile.builder()
                .id(2L).userId(102L).isOpenToWork(true).visibility("PUBLIC")
                .planTier("VIP").priorityWeight(20).featuredUntil(LocalDateTime.now().plusDays(20)).build();
        CandidateProfile vipHighMatch = CandidateProfile.builder()
                .id(3L).userId(103L).isOpenToWork(true).visibility("PUBLIC")
                .planTier("VIP").priorityWeight(20).featuredUntil(LocalDateTime.now().plusDays(20)).build();

        when(hiringTeamService.requireManager(50L)).thenReturn(rec);
        when(candidateProfileRepository.findByIsOpenToWorkTrueAndVisibility("PUBLIC"))
                .thenReturn(List.of(freeHighMatch, vipLowMatch, vipHighMatch));
        when(jobRepository.findByIdWithCompany(10L)).thenReturn(Optional.of(job));
        when(jobSkillRepository.findByJobId(10L)).thenReturn(List.of(JobSkill.builder().job(job).skill(javaSkill).build()));
        when(userRepository.findAllById(anyIterable())).thenReturn(List.of(
                User.builder().id(101L).fullName("Free Java").email("free@test.vn").status("ACTIVE").build(),
                User.builder().id(102L).fullName("VIP Frontend").email("vipfe@test.vn").status("ACTIVE").build(),
                User.builder().id(103L).fullName("VIP Java").email("vipjava@test.vn").status("ACTIVE").build()
        ));
        when(candidateSkillRepository.findByCandidateProfileIdIn(anyCollection())).thenReturn(List.of(
                CandidateSkill.builder().candidateProfileId(1L).skill(javaSkill).build(),
                CandidateSkill.builder().candidateProfileId(3L).skill(javaSkill).build()
        ));

        List<TalentPoolCandidateDto> ranked = service.searchTalentPool(50L, null, null, "ALL", "All", 10L);
        assertEquals(3, ranked.size());
        assertEquals("VIP Java", ranked.get(0).getFullName());
        assertEquals("VIP Frontend", ranked.get(1).getFullName());
        assertEquals("Free Java", ranked.get(2).getFullName());
    }

    @Test
    @DisplayName("CandidateService.uploadCv rejects spoofed HTML disguised as .pdf via magic-byte validation")
    void uploadCvRejectsSpoofedPdf() {
        CandidateService service = new CandidateService(
                candidateProfileRepository, candidateSkillRepository, skillRepository,
                cvRepository, cvDocumentRepository, matchingService
        );
        ReflectionTestUtils.setField(service, "storageDir", System.getProperty("java.io.tmpdir"));

        CandidateProfile profile = CandidateProfile.builder().id(7L).userId(70L).build();
        when(candidateProfileRepository.findByUserId(70L)).thenReturn(Optional.of(profile));
        when(cvRepository.findByCandidateProfileIdAndDeletedAtIsNullOrderByIsDefaultDescCreatedAtDesc(7L))
                .thenReturn(List.of());

        MockMultipartFile evilPdf = new MockMultipartFile(
                "file", "evil.pdf", "application/pdf",
                "<html><script>alert(1)</script></html>".getBytes(StandardCharsets.UTF_8)
        );

        assertThrows(BadRequestException.class, () -> service.uploadCv(70L, evilPdf, "Spoofed CV"));
    }

    @Test
    @DisplayName("ExportService.exportApplications enforces manager role (blocks INTERVIEWER CSV scraping)")
    void exportApplicationsBlocksInterviewer() {
        ExportService service = new ExportService(applicationService, analyticsServiceMock, adminService, hiringTeamService);
        when(hiringTeamService.requireManager(88L)).thenThrow(new AccessDeniedException("Only managers can export"));

        assertThrows(AccessDeniedException.class, () -> service.exportApplications(null, 88L, false, "vi"));
    }

    @Test
    @DisplayName("AnalyticsService returns truthful 0.0 benchmarks and real weekly counts without fabricated baselines")
    void analyticsServiceReturnsGenuineMetricsWithoutFabrication() {
        AnalyticsService service = new AnalyticsService(
                recruiterProfileRepository, companyRepository, jobRepository,
                jobApplicationRepository, interviewRepository, hiringTeamService
        );
        Company company = Company.builder().id(5L).name("RealCorp").build();
        RecruiterProfile manager = RecruiterProfile.builder().id(1L).userId(33L).companyId(5L).teamRole("ADMIN").build();
        Job job = Job.builder().id(11L).title("QA Engineer").status("PUBLISHED").company(company).viewsCount(12).build();
        JobApplication freshApp = JobApplication.builder()
                .id(100L)
                .job(job)
                .currentStage("APPLIED")
                .matchScore(null)
                .appliedAt(LocalDateTime.now().minusWeeks(5))
                .updatedAt(LocalDateTime.now().minusWeeks(5))
                .build();

        when(hiringTeamService.requireManager(33L)).thenReturn(manager);
        when(companyRepository.findById(5L)).thenReturn(Optional.of(company));
        when(jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(5L)).thenReturn(List.of(job));
        when(jobApplicationRepository.findAllForCompany(5L)).thenReturn(List.of(freshApp));
        when(interviewRepository.findUpcomingForCompany(org.mockito.ArgumentMatchers.eq(5L), org.mockito.ArgumentMatchers.any()))
                .thenReturn(List.of());

        RecruitmentAnalyticsResponseDto dto = service.getCompanyAnalytics(33L, false);

        // No fake 1.5 days review, no fake 14.0 days hire, no fake 70.0% match score, no fake 2/5/8 weekly baseline!
        assertEquals(0.0, dto.getKpis().getAvgDaysToReview());
        assertEquals(0.0, dto.getKpis().getAvgDaysToHire());
        assertEquals(0.0, dto.getTopJobs().get(0).getAvgMatchScore());
        assertTrue(dto.getWeeklyTrend().stream().allMatch(p -> p.getApplicationsCount() == 0 && p.getInterviewsCount() == 0));
    }
}
