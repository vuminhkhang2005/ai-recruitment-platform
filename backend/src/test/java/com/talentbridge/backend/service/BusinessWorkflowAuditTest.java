package com.talentbridge.backend.service;

import com.talentbridge.backend.dto.AiDtos;
import com.talentbridge.backend.dto.ApplicationCreateRequestDto;
import com.talentbridge.backend.dto.ApplicationResponseDto;
import com.talentbridge.backend.dto.ApplicationStatusUpdateRequestDto;
import com.talentbridge.backend.dto.InterviewDtos;
import com.talentbridge.backend.dto.JobUpdateRequestDto;
import com.talentbridge.backend.dto.TalentPoolDtos;
import com.talentbridge.backend.dto.TeamDtos;
import com.talentbridge.backend.entity.*;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.exception.ResourceNotFoundException;
import com.talentbridge.backend.repository.*;
import com.talentbridge.backend.security.JwtAuthenticationFilter;
import com.talentbridge.backend.security.JwtCookieHelper;
import com.talentbridge.backend.security.JwtTokenProvider;
import com.talentbridge.backend.security.UserDetailsServiceImpl;
import com.talentbridge.backend.security.UserPrincipal;
import com.talentbridge.backend.service.impl.ApplicationServiceImpl;
import com.talentbridge.backend.service.impl.CompanyServiceImpl;
import com.talentbridge.backend.service.impl.JobServiceImpl;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Business Logic & Domain Workflow Audit Tests")
class BusinessWorkflowAuditTest {

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    // =========================================================================
    // 1. JWT & Account Status Enforcement
    // =========================================================================
    @Nested
    @DisplayName("1. JWT Filter & UserPrincipal Account Status Enforcement")
    class SecurityAccountStatusTests {

        @Mock JwtTokenProvider tokenProvider;
        @Mock JwtCookieHelper cookieHelper;
        @Mock UserDetailsServiceImpl userDetailsService;
        @Mock FilterChain filterChain;

        @Test
        @DisplayName("Blocks SUSPENDED, BANNED, and soft-deleted accounts from authenticating via JWT")
        void blocksSuspendedBannedAndDeletedAccounts() throws Exception {
            JwtAuthenticationFilter filter = new JwtAuthenticationFilter(tokenProvider, cookieHelper, userDetailsService);
            MockHttpServletRequest req = new MockHttpServletRequest();
            MockHttpServletResponse res = new MockHttpServletResponse();

            when(cookieHelper.extractAccessToken(req)).thenReturn("valid-jwt");
            when(tokenProvider.validateToken("valid-jwt")).thenReturn(true);
            when(tokenProvider.getEmailFromToken("valid-jwt")).thenReturn("user@test.vn");

            User suspended = User.builder()
                    .id(10L).email("user@test.vn").status("SUSPENDED")
                    .roles(Set.of(Role.builder().name("ROLE_CANDIDATE").build()))
                    .build();
            when(userDetailsService.loadUserByUsername("user@test.vn")).thenReturn(UserPrincipal.create(suspended));
            filter.doFilter(req, res, filterChain);
            assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();

            User banned = User.builder()
                    .id(11L).email("user@test.vn").status("BANNED")
                    .roles(Set.of(Role.builder().name("ROLE_RECRUITER").build()))
                    .build();
            when(userDetailsService.loadUserByUsername("user@test.vn")).thenReturn(UserPrincipal.create(banned));
            filter.doFilter(req, res, filterChain);
            assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();

            User deleted = User.builder()
                    .id(12L).email("user@test.vn").status("ACTIVE").deletedAt(LocalDateTime.now())
                    .roles(Set.of(Role.builder().name("ROLE_CANDIDATE").build()))
                    .build();
            when(userDetailsService.loadUserByUsername("user@test.vn")).thenReturn(UserPrincipal.create(deleted));
            filter.doFilter(req, res, filterChain);
            assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();

            User active = User.builder()
                    .id(13L).email("user@test.vn").status("ACTIVE")
                    .roles(Set.of(Role.builder().name("ROLE_CANDIDATE").build()))
                    .build();
            when(userDetailsService.loadUserByUsername("user@test.vn")).thenReturn(UserPrincipal.create(active));
            filter.doFilter(req, res, filterChain);
            assertThat(SecurityContextHolder.getContext().getAuthentication()).isNotNull();
        }
    }

    // =========================================================================
    // 2. Team Governance & Platform Ban Isolation
    // =========================================================================
    @Nested
    @DisplayName("2. Hiring Team Governance & Ban Isolation")
    class TeamGovernanceTests {

        @Mock HiringTeamService hiringTeamService;
        @Mock RecruiterProfileRepository recruiterProfileRepository;
        @Mock CompanyInvitationRepository invitationRepository;
        @Mock CompanyRepository companyRepository;
        @Mock UserRepository userRepository;
        @Mock RoleRepository roleRepository;
        @Mock UserTokenRepository userTokenRepository;
        @Mock PasswordEncoder passwordEncoder;
        @Mock NotificationService notificationService;
        @Mock AuthService authService;
        @Mock ApplicationEventPublisher eventPublisher;

        @Test
        @DisplayName("Company ADMIN cannot reactivate a platform-BANNED account, but can reactivate SUSPENDED member")
        void reactivateMemberBlocksPlatformBannedUser() {
            TeamService teamService = new TeamService(
                    hiringTeamService, recruiterProfileRepository, invitationRepository, companyRepository,
                    userRepository, roleRepository, userTokenRepository, passwordEncoder,
                    notificationService, authService, eventPublisher
            );

            RecruiterProfile admin = RecruiterProfile.builder().id(1L).userId(100L).companyId(50L).teamRole("ADMIN").build();
            RecruiterProfile member = RecruiterProfile.builder().id(2L).userId(101L).companyId(50L).teamRole("RECRUITER").build();
            when(hiringTeamService.requireCompanyAdmin(100L)).thenReturn(admin);
            when(recruiterProfileRepository.findById(2L)).thenReturn(Optional.of(member));

            User bannedUser = User.builder().id(101L).email("banned@corp.vn").status("BANNED").build();
            when(userRepository.findById(101L)).thenReturn(Optional.of(bannedUser));

            assertThatThrownBy(() -> teamService.reactivateMember(100L, 2L))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessageContaining("khóa vĩnh viễn");

            User suspendedUser = User.builder().id(101L).email("staff@corp.vn").status("SUSPENDED").build();
            when(userRepository.findById(101L)).thenReturn(Optional.of(suspendedUser));
            when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

            TeamDtos.MemberDto result = teamService.reactivateMember(100L, 2L);
            assertThat(result.getStatus()).isEqualTo("ACTIVE");
        }

        @Test
        @DisplayName("Blocks inviting new team members if company is REJECTED")
        void inviteBlocksRejectedCompany() {
            TeamService teamService = new TeamService(
                    hiringTeamService, recruiterProfileRepository, invitationRepository, companyRepository,
                    userRepository, roleRepository, userTokenRepository, passwordEncoder,
                    notificationService, authService, eventPublisher
            );

            RecruiterProfile admin = RecruiterProfile.builder().id(1L).userId(100L).companyId(50L).teamRole("ADMIN").build();
            Company rejectedCompany = Company.builder().id(50L).name("Rejected Co").verificationStatus("REJECTED").build();
            when(hiringTeamService.requireCompanyAdmin(100L)).thenReturn(admin);
            when(companyRepository.findById(50L)).thenReturn(Optional.of(rejectedCompany));

            TeamDtos.InviteRequest req = new TeamDtos.InviteRequest(
                    "new@corp.vn", "New Recruiter", "HR Specialist", "RECRUITER"
            );

            assertThatThrownBy(() -> teamService.invite(100L, req))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessageContaining("từ chối xác minh");
        }
    }

    // =========================================================================
    // 3. CV IDOR Protection
    // =========================================================================
    @Nested
    @DisplayName("3. AI CV Ownership & IDOR Prevention")
    class AiCvIdorTests {

        @Mock CandidateService candidateService;
        @Mock CandidateProfileRepository candidateProfileRepository;
        @Mock CandidateSkillRepository candidateSkillRepository;
        @Mock JobRepository jobRepository;
        @Mock JobSkillRepository jobSkillRepository;
        @Mock JobApplicationRepository jobApplicationRepository;
        @Mock UserRepository userRepository;
        @Mock CvRepository cvRepository;
        @Mock JobService jobService;

        @Test
        @DisplayName("Candidate A cannot parse Candidate B's cvId via parseCv")
        void parseCvBlocksForeignCvId() {
            AiService aiService = new AiService(
                    candidateService, candidateProfileRepository, candidateSkillRepository,
                    jobRepository, jobSkillRepository, jobApplicationRepository,
                    userRepository, cvRepository, jobService
            );

            CandidateProfile attackerProfile = CandidateProfile.builder().id(10L).userId(100L).build();
            Cv victimCv = Cv.builder().id(999L).candidateProfileId(20L).title("Victim CV").fileName("victim.pdf").build();

            when(cvRepository.findById(999L)).thenReturn(Optional.of(victimCv));
            when(candidateProfileRepository.findByUserId(100L)).thenReturn(Optional.of(attackerProfile));

            assertThatThrownBy(() -> aiService.parseCv(100L, null, null, 999L))
                    .isInstanceOf(AccessDeniedException.class);
        }
    }

    // =========================================================================
    // 4. Application Anti-Spoofing, Stage Machine, Interview Auto-Cancel & Withdrawal
    // =========================================================================
    @Nested
    @DisplayName("4. Application Lifecycle, Anti-Spoofing & Stage Machine")
    class ApplicationWorkflowTests {

        @Mock JobRepository jobRepository;
        @Mock JobApplicationRepository jobApplicationRepository;
        @Mock CandidateProfileRepository candidateProfileRepository;
        @Mock CandidateSkillRepository candidateSkillRepository;
        @Mock RecruiterProfileRepository recruiterProfileRepository;
        @Mock UserRepository userRepository;
        @Mock CvRepository cvRepository;
        @Mock ApplicationStageHistoryRepository stageHistoryRepository;
        @Mock InterviewRepository interviewRepository;
        @Mock InterviewEvaluationRepository interviewEvaluationRepository;
        @Mock ApplicationMessageRepository messageRepository;
        @Mock ApplicationNoteRepository applicationNoteRepository;
        @Mock CandidateService candidateService;
        @Mock MatchingService matchingService;
        @Mock AiService aiService;
        @Mock NotificationService notificationService;
        @Mock HiringTeamService hiringTeamService;
        @Mock ApplicationEventPublisher eventPublisher;

        private ApplicationServiceImpl createService() {
            return new ApplicationServiceImpl(
                    jobRepository, jobApplicationRepository, candidateProfileRepository, candidateSkillRepository,
                    recruiterProfileRepository, userRepository, cvRepository, stageHistoryRepository,
                    interviewRepository, interviewEvaluationRepository, messageRepository, applicationNoteRepository,
                    candidateService, matchingService, aiService, notificationService, hiringTeamService, eventPublisher
            );
        }

        @Test
        @DisplayName("apply() ignores client-spoofed aiMatchScore=99 and stores server-computed ATS score")
        void applyIgnoresClientSpoofedScore() {
            ApplicationServiceImpl service = createService();

            Company company = Company.builder().id(5L).name("VNG").verificationStatus("VERIFIED").build();
            Job job = Job.builder()
                    .id(10L).company(company).recruiterId(1L).title("Java Engineer")
                    .status("PUBLISHED").deadline(LocalDateTime.now().plusDays(15)).applicationsCount(0)
                    .build();
            CandidateProfile cp = CandidateProfile.builder().id(20L).userId(200L).build();
            Cv cv = Cv.builder().id(30L).candidateProfileId(20L).title("Java CV").fileName("cv.pdf").fileUrl("local://cv.pdf").build();

            when(jobRepository.findByIdWithCompany(10L)).thenReturn(Optional.of(job));
            when(recruiterProfileRepository.findByUserId(200L)).thenReturn(Optional.empty());
            when(candidateService.requireProfile(200L)).thenReturn(cp);
            when(jobApplicationRepository.existsByJobIdAndCandidateProfileId(10L, 20L)).thenReturn(false);
            when(candidateService.resolveCvForApplication(cp, 30L)).thenReturn(cv);
            when(aiService.analyzeAtsMatch(200L, 10L, 30L, null))
                    .thenReturn(AiDtos.AtsMatchAnalysisResponseDto.builder().matchScore(74).build());
            when(jobApplicationRepository.save(any(JobApplication.class))).thenAnswer(inv -> {
                JobApplication a = inv.getArgument(0);
                a.setId(500L);
                return a;
            });
            when(candidateProfileRepository.findById(20L)).thenReturn(Optional.of(cp));
            when(candidateSkillRepository.findByCandidateProfileId(20L)).thenReturn(List.of());
            when(userRepository.findById(200L)).thenReturn(Optional.of(User.builder().id(200L).fullName("Nguyen Van A").status("ACTIVE").build()));
            when(cvRepository.findById(30L)).thenReturn(Optional.of(cv));
            when(stageHistoryRepository.findByApplicationIdOrderByCreatedAtAscIdAsc(500L)).thenReturn(List.of());
            when(interviewRepository.findByApplicationIdOrderByRoundNumberAscScheduledStartAsc(500L)).thenReturn(List.of());
            when(hiringTeamService.managerUserIds(5L)).thenReturn(List.of(999L));
            when(userRepository.findAllById(anyCollection())).thenReturn(List.of(User.builder().id(999L).fullName("HR").status("ACTIVE").build()));

            ApplicationCreateRequestDto req = ApplicationCreateRequestDto.builder()
                    .jobId(10L).cvId(30L).allowAiMatching(true).aiMatchScore(99) // Spoofed 99!
                    .build();

            ApplicationResponseDto res = service.apply(req, 200L);
            assertThat(res.getMatchScore()).isEqualByComparingTo(BigDecimal.valueOf(74));
            verify(notificationService).notify(eq(999L), eq("NEW_APPLICATION"), anyString(), anyString(), eq("APPLICATION"), eq(500L));
        }

        @Test
        @DisplayName("Blocks backward regression INTERVIEW -> APPLIED, and auto-cancels SCHEDULED interviews on REJECTED")
        void stageMachineBlocksRegressionAndCancelsInterviewsOnReject() {
            ApplicationServiceImpl service = createService();

            Company company = Company.builder().id(5L).name("FPT").verificationStatus("VERIFIED").build();
            Job job = Job.builder().id(10L).company(company).title("Backend Dev").status("PUBLISHED").build();
            JobApplication app = JobApplication.builder()
                    .id(500L).job(job).candidateProfileId(20L).currentStage("INTERVIEW")
                    .appliedAt(LocalDateTime.now().minusDays(2))
                    .build();

            when(jobApplicationRepository.findById(500L)).thenReturn(Optional.of(app));

            // 1. Backward regression INTERVIEW -> APPLIED must fail
            ApplicationStatusUpdateRequestDto backwardReq = ApplicationStatusUpdateRequestDto.builder()
                    .currentStage("APPLIED").build();
            assertThatThrownBy(() -> service.updateApplicationStatus(500L, backwardReq, 999L, true))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessageContaining("chuyển lùi");

            // 2. Rejecting auto-cancels SCHEDULED interview and notifies panelist
            Interview activeIv = Interview.builder()
                    .id(77L).applicationId(500L).roundNumber(1).status("SCHEDULED")
                    .scheduledStart(LocalDateTime.now().plusDays(1))
                    .scheduledEnd(LocalDateTime.now().plusDays(1).plusHours(1))
                    .panelistUserIds(new HashSet<>(Set.of(888L, 999L)))
                    .build();
            when(interviewRepository.findByApplicationIdOrderByRoundNumberAscScheduledStartAsc(500L))
                    .thenReturn(List.of(activeIv));
            when(jobApplicationRepository.save(any(JobApplication.class))).thenAnswer(inv -> inv.getArgument(0));
            when(stageHistoryRepository.findByApplicationIdOrderByCreatedAtAscIdAsc(500L)).thenReturn(List.of());

            ApplicationStatusUpdateRequestDto rejectReq = ApplicationStatusUpdateRequestDto.builder()
                    .currentStage("REJECTED")
                    .rejectionReason("Chưa đủ kinh nghiệm hệ thống phân tán")
                    .sendEmail(false)
                    .build();

            ApplicationResponseDto updated = service.updateApplicationStatus(500L, rejectReq, 999L, true);
            assertThat(updated.getCurrentStage()).isEqualTo("REJECTED");
            assertThat(activeIv.getStatus()).isEqualTo("CANCELLED");
            verify(interviewRepository).save(activeIv);
            verify(notificationService).notify(eq(888L), eq("INTERVIEW_PANEL"), contains("đã hủy"), anyString(), eq("APPLICATION"), eq(500L));

            // 3. Once REJECTED (final stage), moving to OFFERED must fail
            ApplicationStatusUpdateRequestDto reopenReq = ApplicationStatusUpdateRequestDto.builder()
                    .currentStage("OFFERED").build();
            assertThatThrownBy(() -> service.updateApplicationStatus(500L, reopenReq, 999L, true))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessageContaining("đã kết thúc");
        }

        @Test
        @DisplayName("withdrawApplication blocks HIRED even for Admin, and cleans up dependent records on APPLIED withdrawal")
        void withdrawApplicationSafetyAndCleanup() {
            ApplicationServiceImpl service = createService();

            Job job = Job.builder().id(10L).title("QA Engineer").applicationsCount(3).build();
            JobApplication hiredApp = JobApplication.builder()
                    .id(601L).job(job).candidateProfileId(20L).currentStage("HIRED").build();
            when(jobApplicationRepository.findById(601L)).thenReturn(Optional.of(hiredApp));

            assertThatThrownBy(() -> service.withdrawApplication(601L, 1L, true))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessageContaining("trúng tuyển");

            JobApplication appliedApp = JobApplication.builder()
                    .id(602L).job(job).candidateProfileId(20L).currentStage("APPLIED").build();
            CandidateProfile cp = CandidateProfile.builder().id(20L).userId(200L).build();
            when(jobApplicationRepository.findById(602L)).thenReturn(Optional.of(appliedApp));
            when(candidateProfileRepository.findByUserId(200L)).thenReturn(Optional.of(cp));
            when(candidateProfileRepository.findById(20L)).thenReturn(Optional.of(cp));
            when(userRepository.findById(200L)).thenReturn(Optional.of(User.builder().id(200L).fullName("Le Thi B").status("ACTIVE").build()));
            when(interviewRepository.findByApplicationIdOrderByRoundNumberAscScheduledStartAsc(602L)).thenReturn(List.of());
            when(messageRepository.findByApplicationIdOrderByCreatedAtAscIdAsc(602L)).thenReturn(List.of());
            when(applicationNoteRepository.findByApplicationId(602L)).thenReturn(List.of());
            when(stageHistoryRepository.findByApplicationIdOrderByCreatedAtAscIdAsc(602L)).thenReturn(List.of());

            service.withdrawApplication(602L, 200L, false);

            assertThat(job.getApplicationsCount()).isEqualTo(2);
            verify(jobApplicationRepository).delete(appliedApp);
        }
    }

    // =========================================================================
    // 5. Talent Pool Privacy & RBAC
    // =========================================================================
    @Nested
    @DisplayName("5. Talent Pool Privacy & Headhunting Guards")
    class TalentPoolPrivacyTests {

        @Mock CandidateProfileRepository candidateProfileRepository;
        @Mock CandidateSkillRepository candidateSkillRepository;
        @Mock UserRepository userRepository;
        @Mock RecruiterProfileRepository recruiterProfileRepository;
        @Mock JobRepository jobRepository;
        @Mock JobSkillRepository jobSkillRepository;
        @Mock JobApplicationRepository jobApplicationRepository;
        @Mock HiringTeamService hiringTeamService;
        @Mock NotificationService notificationService;

        @Test
        @DisplayName("Never falls back to findAll() when 0 candidates are open-to-work, and blocks inviting CLOSED jobs or private profiles")
        void talentPoolNeverLeaksPrivateCandidatesAndValidatesInvites() {
            TalentPoolService service = new TalentPoolService(
                    candidateProfileRepository, candidateSkillRepository, userRepository,
                    recruiterProfileRepository, jobRepository, jobSkillRepository,
                    jobApplicationRepository, hiringTeamService, notificationService
            );

            RecruiterProfile manager = RecruiterProfile.builder().id(1L).userId(90L).companyId(5L).teamRole("RECRUITER").build();
            when(hiringTeamService.requireManager(90L)).thenReturn(manager);
            when(candidateProfileRepository.findByIsOpenToWorkTrueAndVisibility("PUBLIC")).thenReturn(List.of());

            List<TalentPoolDtos.TalentPoolCandidateDto> results = service.searchTalentPool(90L, null, null, null);
            assertThat(results).isEmpty();
            verify(candidateProfileRepository, never()).findAll();

            // Invite guard 1: PAUSED/CLOSED job blocked
            Company company = Company.builder().id(5L).name("VNG").verificationStatus("VERIFIED").build();
            Job closedJob = Job.builder().id(10L).company(company).title("Data Eng").status("CLOSED").build();
            when(jobRepository.findByIdWithCompany(10L)).thenReturn(Optional.of(closedJob));

            TalentPoolDtos.InviteCandidateRequestDto inviteReq = TalentPoolDtos.InviteCandidateRequestDto.builder()
                    .jobId(10L).candidateUserId(200L).build();
            assertThatThrownBy(() -> service.inviteCandidate(90L, inviteReq))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessageContaining("PUBLISHED");

            // Invite guard 2: Private candidate blocked
            Job openJob = Job.builder()
                    .id(11L).company(company).title("Data Eng").status("PUBLISHED")
                    .deadline(LocalDateTime.now().plusDays(10)).build();
            when(jobRepository.findByIdWithCompany(11L)).thenReturn(Optional.of(openJob));
            when(userRepository.findById(200L)).thenReturn(Optional.of(
                    User.builder().id(200L).fullName("Private Cand").status("ACTIVE").build()));
            when(candidateProfileRepository.findByUserId(200L)).thenReturn(Optional.of(
                    CandidateProfile.builder().id(20L).userId(200L).isOpenToWork(false).visibility("PRIVATE").build()));

            TalentPoolDtos.InviteCandidateRequestDto privateInviteReq = TalentPoolDtos.InviteCandidateRequestDto.builder()
                    .jobId(11L).candidateUserId(200L).build();
            assertThatThrownBy(() -> service.inviteCandidate(90L, privateInviteReq))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessageContaining("tắt trạng thái tìm việc công khai");
        }
    }

    // =========================================================================
    // 6. Messaging RBAC Isolation (INTERVIEWER vs Manager)
    // =========================================================================
    @Nested
    @DisplayName("6. Applicant Messaging RBAC Isolation")
    class MessagingRbacTests {

        @Mock ApplicationMessageRepository messageRepository;
        @Mock JobApplicationRepository applicationRepository;
        @Mock CandidateProfileRepository candidateProfileRepository;
        @Mock RecruiterProfileRepository recruiterProfileRepository;
        @Mock UserRepository userRepository;
        @Mock HiringTeamService hiringTeamService;
        @Mock NotificationService notificationService;
        @Mock ApplicationEventPublisher eventPublisher;

        @Test
        @DisplayName("INTERVIEWER cannot read or send applicant messages, whereas RECRUITER manager can")
        void interviewerBlockedFromMessaging() {
            MessageService messageService = new MessageService(
                    messageRepository, applicationRepository, candidateProfileRepository,
                    recruiterProfileRepository, userRepository, hiringTeamService,
                    notificationService, eventPublisher
            );

            Company company = Company.builder().id(5L).name("Momo").build();
            Job job = Job.builder().id(10L).company(company).title("iOS Dev").build();
            JobApplication app = JobApplication.builder().id(50L).job(job).candidateProfileId(20L).build();

            RecruiterProfile interviewer = RecruiterProfile.builder()
                    .id(3L).userId(300L).companyId(5L).teamRole("INTERVIEWER").build();
            when(applicationRepository.findById(50L)).thenReturn(Optional.of(app));
            when(hiringTeamService.findMember(300L)).thenReturn(Optional.of(interviewer));
            when(candidateProfileRepository.findByUserId(300L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> messageService.list(50L, 300L))
                    .isInstanceOf(AccessDeniedException.class);
            assertThatThrownBy(() -> messageService.send(50L, 300L, "Hello"))
                    .isInstanceOf(AccessDeniedException.class);

            RecruiterProfile recruiter = RecruiterProfile.builder()
                    .id(2L).userId(200L).companyId(5L).teamRole("RECRUITER").build();
            when(hiringTeamService.findMember(200L)).thenReturn(Optional.of(recruiter));
            assertThat(messageService.sideOf(200L, app)).isEqualTo(MessageService.COMPANY);
        }
    }

    // =========================================================================
    // 7. Company & Job Soft-Delete + Deadline Republish Guards
    // =========================================================================
    @Nested
    @DisplayName("7. Company & Job Lifecycle Consistency")
    class CompanyAndJobLifecycleTests {

        @Mock JobRepository jobRepository;
        @Mock JobSkillRepository jobSkillRepository;
        @Mock CompanyRepository companyRepository;
        @Mock RecruiterProfileRepository recruiterProfileRepository;
        @Mock SkillRepository skillRepository;
        @Mock HiringTeamService hiringTeamService;
        @Mock CompanyReviewRepository companyReviewRepository;

        @Test
        @DisplayName("Soft-deleted job throws 404, expired CLOSED job cannot be republished without extending deadline, and deleting company closes open jobs")
        void jobAndCompanyLifecycleGuards() {
            JobServiceImpl jobService = new JobServiceImpl(
                    jobRepository, jobSkillRepository, companyRepository,
                    recruiterProfileRepository, skillRepository, hiringTeamService
            );
            CompanyServiceImpl companyService = new CompanyServiceImpl(
                    companyRepository, jobRepository, jobService, companyReviewRepository
            );

            // 1. Soft-deleted job throws ResourceNotFoundException
            Job deletedJob = Job.builder().id(10L).deletedAt(LocalDateTime.now()).viewsCount(5).build();
            when(jobRepository.findByIdWithCompany(10L)).thenReturn(Optional.of(deletedJob));
            assertThatThrownBy(() -> jobService.getJobById(10L))
                    .isInstanceOf(ResourceNotFoundException.class);

            // 2. Re-publishing a CLOSED job with expired deadline via updateJob fails unless deadline is extended
            Company verified = Company.builder().id(5L).name("Grab").verificationStatus("VERIFIED").build();
            Job expiredClosedJob = Job.builder()
                    .id(11L).company(verified).title("SRE").status("CLOSED")
                    .deadline(LocalDateTime.now().minusDays(3))
                    .build();
            when(jobRepository.findByIdWithCompany(11L)).thenReturn(Optional.of(expiredClosedJob));

            JobUpdateRequestDto republishWithoutDeadline = JobUpdateRequestDto.builder()
                    .status("PUBLISHED").build();
            assertThatThrownBy(() -> jobService.updateJob(11L, republishWithoutDeadline, 1L, true))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessageContaining("Hạn nộp hồ sơ");

            // 3. Soft-deleting company closes its PUBLISHED jobs
            Job openCompanyJob = Job.builder().id(12L).company(verified).title("Go Dev").status("PUBLISHED").build();
            when(companyRepository.findById(5L)).thenReturn(Optional.of(verified));
            when(jobRepository.findByCompanyId(5L)).thenReturn(List.of(openCompanyJob));

            companyService.deleteCompany(5L);
            assertThat(verified.getDeletedAt()).isNotNull();
            assertThat(openCompanyJob.getStatus()).isEqualTo("CLOSED");
            verify(jobRepository).save(openCompanyJob);
        }
    }

    // =========================================================================
    // 8. Interview Panel Active-User Validation & Cancelled Round Reuse
    // =========================================================================
    @Nested
    @DisplayName("8. Interview Scheduling Round Reuse & Panelist Active Guard")
    class InterviewSchedulingTests {

        @Mock InterviewRepository interviewRepository;
        @Mock InterviewEvaluationRepository evaluationRepository;
        @Mock JobApplicationRepository applicationRepository;
        @Mock CandidateProfileRepository candidateProfileRepository;
        @Mock RecruiterProfileRepository recruiterProfileRepository;
        @Mock UserRepository userRepository;
        @Mock HiringTeamService hiringTeamService;
        @Mock ApplicationService applicationService;
        @Mock NotificationService notificationService;
        @Mock ApplicationEventPublisher eventPublisher;

        @Test
        @DisplayName("Rejects SUSPENDED panelist, and reuses Round 1 when prior Round 1 interview was CANCELLED")
        void panelistActiveValidationAndRoundReuse() {
            InterviewService service = new InterviewService(
                    interviewRepository, evaluationRepository, applicationRepository,
                    candidateProfileRepository, recruiterProfileRepository, userRepository,
                    hiringTeamService, applicationService, notificationService, eventPublisher
            );

            Company company = Company.builder().id(5L).name("Shopee").build();
            Job job = Job.builder().id(10L).company(company).title("Frontend Eng").build();
            JobApplication app = JobApplication.builder().id(50L).job(job).candidateProfileId(20L).currentStage("SCREENING").build();
            RecruiterProfile scheduler = RecruiterProfile.builder().id(1L).userId(100L).companyId(5L).teamRole("RECRUITER").build();
            RecruiterProfile panelMember = RecruiterProfile.builder().id(2L).userId(101L).companyId(5L).teamRole("INTERVIEWER").build();

            when(applicationRepository.findById(50L)).thenReturn(Optional.of(app));
            when(hiringTeamService.assertCanManageApplication(eq(100L), eq(app), anyString())).thenReturn(scheduler);
            when(recruiterProfileRepository.findByCompanyIdOrderByIdAsc(5L)).thenReturn(List.of(scheduler, panelMember));

            // 1. Suspended panelist must be rejected
            when(userRepository.findAllById(anyIterable())).thenReturn(List.of(
                    User.builder().id(101L).fullName("Ex Staff").status("SUSPENDED").build()
            ));
            InterviewDtos.ScheduleRequest suspendedPanelReq = new InterviewDtos.ScheduleRequest(
                    LocalDateTime.now().plusDays(2),
                    LocalDateTime.now().plusDays(2).plusHours(1),
                    "ONLINE",
                    "https://meet.google.com/abc-defg-hij",
                    null,
                    List.of(101L)
            );

            assertThatThrownBy(() -> service.schedule(50L, 100L, suspendedPanelReq))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessageContaining("không còn hoạt động");

            // 2. Active panelist + cancelled Round 1 -> new interview gets roundNumber = 1
            when(userRepository.findAllById(anyIterable())).thenReturn(List.of(
                    User.builder().id(101L).fullName("Active Tech Lead").status("ACTIVE").build()
            ));
            Interview cancelledRound1 = Interview.builder().id(1L).applicationId(50L).roundNumber(1).status("CANCELLED").build();
            when(interviewRepository.findByApplicationIdOrderByRoundNumberAscScheduledStartAsc(50L))
                    .thenReturn(List.of(cancelledRound1));
            when(interviewRepository.save(any(Interview.class))).thenAnswer(inv -> {
                Interview saved = inv.getArgument(0);
                saved.setId(2L);
                return saved;
            });
            when(evaluationRepository.findByInterviewIdInOrderBySubmittedAtAsc(List.of(2L))).thenReturn(List.of());

            InterviewDtos.InterviewDto dto = service.schedule(50L, 100L, suspendedPanelReq);
            assertThat(dto.getRoundNumber()).isEqualTo(1);
        }
    }
}
