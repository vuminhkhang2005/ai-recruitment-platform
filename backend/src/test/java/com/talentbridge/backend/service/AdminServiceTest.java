package com.talentbridge.backend.service;

import com.talentbridge.backend.dto.AdminDtos.*;
import com.talentbridge.backend.entity.*;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("AdminService Governance & Accuracy Unit Tests")
class AdminServiceTest {

    @Mock UserRepository userRepository;
    @Mock RoleRepository roleRepository;
    @Mock CompanyRepository companyRepository;
    @Mock JobRepository jobRepository;
    @Mock JobApplicationRepository jobApplicationRepository;
    @Mock InterviewRepository interviewRepository;
    @Mock SkillRepository skillRepository;
    @Mock JobSkillRepository jobSkillRepository;
    @Mock CandidateSkillRepository candidateSkillRepository;
    @Mock CandidateProfileRepository candidateProfileRepository;
    @Mock RecruiterProfileRepository recruiterProfileRepository;
    @Mock AuditLogRepository auditLogRepository;
    @Mock EmailLogRepository emailLogRepository;
    @Mock UserTokenRepository userTokenRepository;
    @Mock CompanyReviewRepository companyReviewRepository;
    @Mock NotificationService notificationService;

    private AdminService adminService;

    @BeforeEach
    void setUp() {
        adminService = new AdminService(
                userRepository, roleRepository, companyRepository, jobRepository,
                jobApplicationRepository, interviewRepository, skillRepository,
                jobSkillRepository, candidateSkillRepository, candidateProfileRepository,
                recruiterProfileRepository, auditLogRepository, emailLogRepository,
                userTokenRepository, companyReviewRepository, notificationService
        );
    }

    @Test
    @DisplayName("getPlatformOverview excludes soft-deleted users/companies, counts real applications per company, and includes admin/skill/review metrics")
    void overviewAccuracyAndSoftDeleteExclusion() {
        Role adminRole = Role.builder().name("ROLE_ADMIN").build();
        Role candRole = Role.builder().name("ROLE_CANDIDATE").build();
        Role recRole = Role.builder().name("ROLE_RECRUITER").build();

        User u1 = User.builder().id(1L).status("ACTIVE").roles(Set.of(adminRole)).build();
        User u2 = User.builder().id(2L).status("ACTIVE").roles(Set.of(candRole)).build();
        User u3 = User.builder().id(3L).status("SUSPENDED").roles(Set.of(recRole)).build();
        User deletedUser = User.builder().id(4L).status("ACTIVE").deletedAt(LocalDateTime.now()).roles(Set.of(candRole)).build();

        Company vng = Company.builder().id(10L).name("VNG").verificationStatus("VERIFIED").build();
        Company deletedComp = Company.builder().id(11L).name("Ghost Corp").verificationStatus("PENDING").deletedAt(LocalDateTime.now()).build();

        // Synthetic job.applicationsCount=99 must NOT inflate Top Companies when only 2 real applications exist
        Job job1 = Job.builder().id(100L).company(vng).status("PUBLISHED").applicationsCount(99).build();
        JobApplication app1 = JobApplication.builder().id(1001L).job(job1).currentStage("HIRED").matchScore(BigDecimal.valueOf(84)).build();
        JobApplication app2 = JobApplication.builder().id(1002L).job(job1).currentStage("APPLIED").matchScore(BigDecimal.valueOf(76)).build();

        Skill skActive = Skill.builder().id(1L).name("Java").category("PROGRAMMING_LANGUAGE").isActive(true).build();
        Skill skInactive = Skill.builder().id(2L).name("COBOL").category("PROGRAMMING_LANGUAGE").isActive(false).build();

        CompanyReview revPub = CompanyReview.builder().id(1L).companyId(10L).status("PUBLISHED").rating(5).build();
        CompanyReview revHidden = CompanyReview.builder().id(2L).companyId(10L).status("HIDDEN").rating(1).build();

        when(userRepository.findAll()).thenReturn(List.of(u1, u2, u3, deletedUser));
        when(companyRepository.findAll()).thenReturn(List.of(vng, deletedComp));
        when(jobRepository.findAll()).thenReturn(List.of(job1));
        when(jobApplicationRepository.findAll()).thenReturn(List.of(app1, app2));
        when(interviewRepository.count()).thenReturn(1L);
        when(skillRepository.findAll()).thenReturn(List.of(skActive, skInactive));
        when(jobSkillRepository.findAll()).thenReturn(List.of());
        when(candidateSkillRepository.findAll()).thenReturn(List.of());
        when(candidateProfileRepository.findAll()).thenReturn(List.of());
        when(companyReviewRepository.findAll()).thenReturn(List.of(revPub, revHidden));

        PlatformOverviewDto overview = adminService.getPlatformOverview();

        assertThat(overview.getTotalUsers()).isEqualTo(3L);
        assertThat(overview.getTotalAdmins()).isEqualTo(1L);
        assertThat(overview.getTotalCompanies()).isEqualTo(1L);
        assertThat(overview.getPendingCompanies()).isEqualTo(0L);
        assertThat(overview.getTotalSkills()).isEqualTo(2L);
        assertThat(overview.getActiveSkills()).isEqualTo(1L);
        assertThat(overview.getTotalReviews()).isEqualTo(2L);
        assertThat(overview.getHiddenReviews()).isEqualTo(1L);
        assertThat(overview.getTopCompanies()).hasSize(1);
        assertThat(overview.getTopCompanies().get(0).getApplicationCount()).isEqualTo(2L);
        assertThat(overview.getAveragePlatformMatchScore()).isEqualTo(80.0);
    }

    @Test
    @DisplayName("getUsers matches companyName and candidateHeadline keywords consistently with frontend search")
    void getUsersMatchesCompanyAndHeadline() {
        User rec = User.builder().id(2L).fullName("Minh HR").email("hr@vng.vn").status("ACTIVE")
                .roles(Set.of(Role.builder().name("ROLE_RECRUITER").build())).build();
        User cand = User.builder().id(3L).fullName("Lan Dev").email("lan@gmail.com").status("ACTIVE")
                .roles(Set.of(Role.builder().name("ROLE_CANDIDATE").build())).build();

        when(companyRepository.findAll()).thenReturn(List.of(Company.builder().id(10L).name("VNG Corporation").build()));
        when(recruiterProfileRepository.findAll()).thenReturn(List.of(RecruiterProfile.builder().userId(2L).companyId(10L).build()));
        when(candidateProfileRepository.findAll()).thenReturn(List.of(CandidateProfile.builder().userId(3L).headline("Senior Kubernetes Architect").build()));
        when(userRepository.findAll()).thenReturn(List.of(rec, cand));

        assertThat(adminService.getUsers("VNG", null, null)).extracting(AdminUserDto::getId).containsExactly(2L);
        assertThat(adminService.getUsers("Kubernetes", null, null)).extracting(AdminUserDto::getId).containsExactly(3L);
    }

    @Test
    @DisplayName("updateSkill regenerates slug on rename and logs previous category in audit oldValues")
    void updateSkillUpdatesSlugAndLogsCategory() {
        Skill existing = Skill.builder().id(5L).name("ReactJS").slug("reactjs").category("FRAMEWORK").isActive(true).build();
        when(skillRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(skillRepository.findByNameIgnoreCase("React 19")).thenReturn(Optional.empty());
        when(skillRepository.findBySlug("react-19")).thenReturn(Optional.empty());
        when(skillRepository.save(any(Skill.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jobSkillRepository.findAll()).thenReturn(List.of());
        when(candidateSkillRepository.findAll()).thenReturn(List.of());

        AdminSkillDto updated = adminService.updateSkill(1L, 5L, SaveSkillRequestDto.builder()
                .name("React 19").category("PROGRAMMING_LANGUAGE").description("UI lib").isActive(false).build());

        assertThat(updated.getSlug()).isEqualTo("react-19");
        assertThat(updated.getIsActive()).isFalse();

        ArgumentCaptor<AuditLog> captor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditLogRepository).save(captor.capture());
        assertThat(captor.getValue().getOldValues()).contains("\"category\":\"FRAMEWORK\"");
    }

    @Test
    @DisplayName("getAuditLogs matches oldValues and ipAddress in keyword search")
    void auditLogsSearchMatchesOldValuesAndIp() {
        AuditLog entry = AuditLog.builder()
                .id(10L).userId(1L).action("USER_STATUS_UPDATED").entityName("users").entityId(2L)
                .oldValues("{\"status\":\"SUSPENDED\"}").newValues("{\"status\":\"ACTIVE\"}")
                .ipAddress("10.0.0.42").createdAt(LocalDateTime.now())
                .build();
        when(userRepository.findAll()).thenReturn(List.of(User.builder().id(1L).fullName("Admin").email("admin@tb.vn").build()));
        when(auditLogRepository.findAllByOrderByCreatedAtDesc(any(Pageable.class))).thenReturn(List.of(entry));

        assertThat(adminService.getAuditLogs(null, null, "SUSPENDED", 100)).hasSize(1);
        assertThat(adminService.getAuditLogs(null, null, "10.0.0.42", 100)).hasSize(1);
    }

    @Test
    @DisplayName("updateUserStatus prevents admin from locking their own account")
    void adminCannotSuspendSelf() {
        assertThatThrownBy(() -> adminService.updateUserStatus(1L, 1L,
                UpdateUserStatusRequestDto.builder().status("SUSPENDED").build()))
                .isInstanceOf(BadRequestException.class);
    }
}
