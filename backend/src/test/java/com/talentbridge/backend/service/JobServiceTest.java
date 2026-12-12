package com.talentbridge.backend.service;

import com.talentbridge.backend.common.PageResponse;
import com.talentbridge.backend.dto.JobFilterRequestDto;
import com.talentbridge.backend.dto.JobResponseDto;
import com.talentbridge.backend.entity.Company;
import com.talentbridge.backend.entity.Job;
import com.talentbridge.backend.exception.ResourceNotFoundException;
import com.talentbridge.backend.repository.JobRepository;
import com.talentbridge.backend.repository.JobSkillRepository;
import com.talentbridge.backend.service.impl.JobServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {

    @Mock
    private JobRepository jobRepository;

    @Mock
    private JobSkillRepository jobSkillRepository;

    @Mock
    private HiringTeamService hiringTeamService;

    @InjectMocks
    private JobServiceImpl jobService;

    private Company sampleCompany;
    private Job sampleJob;

    @BeforeEach
    void setUp() {
        sampleCompany = Company.builder()
                .id(1L)
                .uuid("comp-uuid-1")
                .name("VNG Corporation")
                .slug("vng-corporation")
                .logoUrl("/logos/vng.svg")
                .city("TP. Hồ Chí Minh")
                .build();

        sampleJob = Job.builder()
                .id(1L)
                .uuid("job-uuid-1")
                .company(sampleCompany)
                .title("Senior Fullstack Engineer (React & Golang)")
                .slug("senior-fullstack-engineer-react-golang")
                .description("Sample job description")
                .requirements("Sample requirements")
                .benefits("Sample benefits")
                .jobType("HYBRID")
                .expLevel("SENIOR")
                .minSalary(new BigDecimal("35000000.00"))
                .maxSalary(new BigDecimal("55000000.00"))
                .currency("VND")
                .isSalaryNegotiable(false)
                .locationCity("TP. Hồ Chí Minh")
                .status("PUBLISHED")
                .viewsCount(10)
                .applicationsCount(2)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .jobSkills(Collections.emptyList())
                .build();
    }

    @Test
    @DisplayName("Should return job details when valid ID is provided")
    void testGetJobById_Success() {
        when(jobRepository.findByIdWithCompany(1L)).thenReturn(Optional.of(sampleJob));

        JobResponseDto result = jobService.getJobById(1L);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getTitle()).isEqualTo("Senior Fullstack Engineer (React & Golang)");
        assertThat(result.getCompanyName()).isEqualTo("VNG Corporation");
        // Salary labels are stored/formatted in English since the week-10 bilingual data migration
        assertThat(result.getSalaryFormatted()).isEqualTo("35 - 55M VND");

        verify(jobRepository, times(1)).findByIdWithCompany(1L);
        verify(jobRepository, times(1)).incrementViewsCount(1L);
    }

    @Test
    @DisplayName("Should hide DRAFT jobs from public unauthenticated callers")
    void testGetJobById_HidesDraftJobFromPublic() {
        Job draftJob = Job.builder().id(88L).title("Secret Draft").status("DRAFT").company(sampleCompany).build();
        when(jobRepository.findByIdWithCompany(88L)).thenReturn(Optional.of(draftJob));

        assertThatThrownBy(() -> jobService.getJobById(88L))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(jobRepository, never()).incrementViewsCount(88L);
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when job ID does not exist")
    void testGetJobById_NotFound() {
        when(jobRepository.findByIdWithCompany(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> jobService.getJobById(999L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Job listing not found with ID: 999");

        verify(jobRepository, times(1)).findByIdWithCompany(999L);
        verify(jobRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should return paginated search results matching filter")
    void testSearchJobs_Success() {
        Page<Job> pagedJobs = new PageImpl<>(List.of(sampleJob));
        when(jobRepository.findAll(any(Specification.class), any(Pageable.class))).thenReturn(pagedJobs);

        JobFilterRequestDto filter = JobFilterRequestDto.builder()
                .keyword("React")
                .city("All")
                .page(0)
                .size(10)
                .build();

        PageResponse<JobResponseDto> response = jobService.searchJobs(filter);

        assertThat(response).isNotNull();
        assertThat(response.getItems()).hasSize(1);
        assertThat(response.getItems().get(0).getTitle()).contains("React");
        assertThat(response.getTotalElements()).isEqualTo(1);
    }

    @Test
    @DisplayName("Should return top 6 featured jobs for homepage showcase")
    void testGetFeaturedJobs_Success() {
        when(jobRepository.findAll(any(Specification.class), any(Pageable.class))).thenReturn(new PageImpl<>(List.of(sampleJob)));

        List<JobResponseDto> featured = jobService.getFeaturedJobs();

        assertThat(featured).isNotEmpty();
        assertThat(featured).hasSize(1);
        assertThat(featured.get(0).getTitle()).isEqualTo(sampleJob.getTitle());
    }

    @Test
    @DisplayName("Should preserve commas in industry & company size multi-tokens while splitting comma-safe fields")
    void testCollectMultiTokens_PreservesCommasWhenRequested() {
        List<String> industries = JobServiceImpl.collectMultiTokens(
                null,
                List.of("Auditing, Tax & Advisory", "Logistics, Port & Supply Chain|FinTech"),
                false
        );
        assertThat(industries).containsExactly(
                "Auditing, Tax & Advisory",
                "Logistics, Port & Supply Chain",
                "FinTech"
        );

        List<String> sizes = JobServiceImpl.collectMultiTokens(
                null,
                List.of("1,000-5,000|10,000+"),
                false
        );
        assertThat(sizes).containsExactly("1,000-5,000", "10,000+");

        List<String> levels = JobServiceImpl.collectMultiTokens("JUNIOR", List.of("MIDDLE,SENIOR", "junior"), true);
        assertThat(levels).containsExactly("JUNIOR", "MIDDLE", "SENIOR");
    }

    @Test
    @DisplayName("Should aggregate dynamic search filter facets across open jobs")
    void testGetFilterOptions_AggregatesCounts() {
        sampleCompany.setIndustry("Internet & Gaming");
        sampleCompany.setCompanySize("500+");
        sampleCompany.setVerificationStatus("VERIFIED");
        sampleCompany.setPlanTier("VIP");
        sampleCompany.setFeaturedUntil(LocalDateTime.now().plusDays(15));
        sampleJob.setDeadline(LocalDateTime.now().plusDays(3));
        sampleJob.setIsFeatured(true);

        Company bank = Company.builder()
                .id(2L)
                .name("Techcombank")
                .industry("Banking & Financial Services")
                .companySize("10,000+")
                .verificationStatus("VERIFIED")
                .planTier("FREE")
                .build();
        Job negotiableJob = Job.builder()
                .id(2L)
                .company(bank)
                .title("Credit Analyst")
                .jobType("FULL_TIME")
                .expLevel("MIDDLE")
                .isSalaryNegotiable(true)
                .locationCity("Ha Noi")
                .deadline(LocalDateTime.now().plusDays(25))
                .build();

        when(jobRepository.findAllOpenWithCompany()).thenReturn(List.of(sampleJob, negotiableJob));

        var opts = jobService.getFilterOptions();

        assertThat(opts.getTotalOpenJobs()).isEqualTo(2);
        assertThat(opts.getUrgentCount()).isEqualTo(1);
        assertThat(opts.getFeaturedCount()).isEqualTo(1);
        assertThat(opts.getDisclosedSalaryCount()).isEqualTo(1);
        assertThat(opts.getVerifiedCompanyCount()).isEqualTo(2);
        assertThat(opts.getCities()).hasSize(2);
        assertThat(opts.getIndustries()).extracting("value")
                .containsExactlyInAnyOrder("Internet & Gaming", "Banking & Financial Services");
        assertThat(opts.getCompanySizes()).extracting("value")
                .containsExactly("500+", "10,000+");
    }

    @Test
    @DisplayName("Should support extended sort modes (salary_asc, deadline, applicants)")
    void testSearchJobs_ExtendedSortOptions() {
        when(jobRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(sampleJob)));

        for (String sortKey : List.of("newest", "salary", "salary_asc", "deadline", "views", "applicants")) {
            PageResponse<JobResponseDto> res = jobService.searchJobs(
                    JobFilterRequestDto.builder()
                            .expLevels(List.of("JUNIOR", "SENIOR"))
                            .jobTypes(List.of("HYBRID", "REMOTE"))
                            .industries(List.of("Internet & Gaming"))
                            .companySizes(List.of("500+"))
                            .disclosedSalaryOnly(true)
                            .postedWithinDays(7)
                            .urgentOnly(true)
                            .featuredOnly(true)
                            .verifiedCompanyOnly(true)
                            .sortBy(sortKey)
                            .build()
            );
            assertThat(res.getItems()).hasSize(1);
        }
    }

    @Test
    @DisplayName("Should clear Spotlight flag & weight when pausing job (closes quota bypass) and clamp page size")
    void testPauseJobClearsSpotlight_AndClampSearchSize() {
        sampleCompany.setPlanTier("VIP");
        sampleCompany.setFeaturedUntil(LocalDateTime.now().plusDays(20));
        sampleJob.setStatus("PUBLISHED");
        sampleJob.setIsFeatured(true);
        sampleJob.setFeaturedUntil(LocalDateTime.now().plusDays(20));
        sampleJob.setPriorityWeight(30);

        when(jobRepository.findByIdWithCompany(1L)).thenReturn(Optional.of(sampleJob));
        when(jobRepository.save(any(Job.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jobSkillRepository.findByJobId(1L)).thenReturn(List.of());

        JobResponseDto paused = jobService.updateJobStatus(1L, "PAUSED", 99L, true);
        assertThat(paused.getStatus()).isEqualTo("PAUSED");
        assertThat(Boolean.TRUE.equals(sampleJob.getIsFeatured())).isFalse();
        assertThat(sampleJob.getPriorityWeight()).isEqualTo(0);

        // Verify oversized pagination request is safely clamped to <= 100
        org.mockito.ArgumentCaptor<Pageable> pageCaptor = org.mockito.ArgumentCaptor.forClass(Pageable.class);
        when(jobRepository.findAll(any(Specification.class), pageCaptor.capture()))
                .thenReturn(new PageImpl<>(List.of()));
        jobService.searchJobs(JobFilterRequestDto.builder().page(-5).size(999999).build());
        assertThat(pageCaptor.getValue().getPageNumber()).isEqualTo(0);
        assertThat(pageCaptor.getValue().getPageSize()).isEqualTo(100);
    }
}
