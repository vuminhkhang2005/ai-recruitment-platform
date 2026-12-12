package com.talentbridge.backend.service.impl;

import com.talentbridge.backend.common.PageResponse;
import com.talentbridge.backend.common.SalaryFormatter;
import com.talentbridge.backend.dto.JobCreateRequestDto;
import com.talentbridge.backend.dto.JobFilterOptionsDto;
import com.talentbridge.backend.dto.JobFilterRequestDto;
import com.talentbridge.backend.dto.JobResponseDto;
import com.talentbridge.backend.dto.JobUpdateRequestDto;
import com.talentbridge.backend.entity.Company;
import com.talentbridge.backend.entity.Job;
import com.talentbridge.backend.entity.JobSkill;
import com.talentbridge.backend.entity.RecruiterProfile;
import com.talentbridge.backend.entity.Skill;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.exception.ResourceNotFoundException;
import com.talentbridge.backend.repository.CompanyRepository;
import com.talentbridge.backend.repository.JobRepository;
import com.talentbridge.backend.repository.JobSkillRepository;
import com.talentbridge.backend.repository.RecruiterProfileRepository;
import com.talentbridge.backend.repository.SkillRepository;
import com.talentbridge.backend.service.JobService;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.Normalizer;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class JobServiceImpl implements JobService {

    private final JobRepository jobRepository;
    private final JobSkillRepository jobSkillRepository;
    private final CompanyRepository companyRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final SkillRepository skillRepository;
    private final com.talentbridge.backend.service.HiringTeamService hiringTeamService;

    private static final Pattern NONLATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("[\\s]");

    @Override
    @Transactional(readOnly = true)
    public PageResponse<JobResponseDto> searchJobs(JobFilterRequestDto filter) {
        int page = filter.getPage() != null && filter.getPage() >= 0 ? filter.getPage() : 0;
        int requestedSize = filter.getSize() != null && filter.getSize() > 0 ? filter.getSize() : 10;
        int size = Math.min(requestedSize, 100);

        Sort sort = Sort.by(Sort.Order.desc("priorityWeight"), Sort.Order.desc("createdAt"));
        if ("salary".equalsIgnoreCase(filter.getSortBy())) {
            sort = Sort.by(Sort.Order.desc("maxSalary"), Sort.Order.desc("priorityWeight"));
        } else if ("salary_asc".equalsIgnoreCase(filter.getSortBy())) {
            sort = Sort.by(Sort.Order.asc("minSalary"), Sort.Order.desc("priorityWeight"));
        } else if ("deadline".equalsIgnoreCase(filter.getSortBy())) {
            sort = Sort.by(Sort.Order.asc("deadline"), Sort.Order.desc("priorityWeight"));
        } else if ("views".equalsIgnoreCase(filter.getSortBy())) {
            sort = Sort.by(Sort.Order.desc("viewsCount"), Sort.Order.desc("priorityWeight"));
        } else if ("applicants".equalsIgnoreCase(filter.getSortBy())) {
            sort = Sort.by(Sort.Order.desc("applicationsCount"), Sort.Order.desc("priorityWeight"));
        }

        Pageable pageable = PageRequest.of(page, size, sort);
        Specification<Job> spec = buildSpecification(filter);

        Page<Job> jobPage = jobRepository.findAll(spec, pageable);
        List<JobResponseDto> dtos = mapJobsToDtos(jobPage.getContent());

        return PageResponse.<JobResponseDto>builder()
                .items(dtos)
                .page(jobPage.getNumber())
                .size(jobPage.getSize())
                .totalElements(jobPage.getTotalElements())
                .totalPages(jobPage.getTotalPages())
                .hasNext(jobPage.hasNext())
                .hasPrevious(jobPage.hasPrevious())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public JobFilterOptionsDto getFilterOptions() {
        List<Job> openJobs = jobRepository.findAllOpenWithCompany();
        LocalDateTime now = LocalDateTime.now();

        java.util.Map<String, Long> cityCounts = new java.util.LinkedHashMap<>();
        java.util.Map<String, Long> industryCounts = new java.util.LinkedHashMap<>();
        java.util.Map<String, Long> expLevelCounts = new java.util.LinkedHashMap<>();
        java.util.Map<String, Long> jobTypeCounts = new java.util.LinkedHashMap<>();
        java.util.Map<String, Long> companySizeCounts = new java.util.LinkedHashMap<>();

        long urgentCount = 0;
        long featuredCount = 0;
        long disclosedSalaryCount = 0;
        long verifiedCompanyCount = 0;

        for (Job j : openJobs) {
            if (StringUtils.hasText(j.getLocationCity())) {
                cityCounts.merge(j.getLocationCity().trim(), 1L, Long::sum);
            }
            if (StringUtils.hasText(j.getExpLevel())) {
                expLevelCounts.merge(j.getExpLevel().trim().toUpperCase(Locale.ROOT), 1L, Long::sum);
            }
            if (StringUtils.hasText(j.getJobType())) {
                jobTypeCounts.merge(j.getJobType().trim().toUpperCase(Locale.ROOT), 1L, Long::sum);
            }

            Company c = j.getCompany();
            if (c != null) {
                if (StringUtils.hasText(c.getIndustry())) {
                    industryCounts.merge(c.getIndustry().trim(), 1L, Long::sum);
                }
                if (StringUtils.hasText(c.getCompanySize())) {
                    companySizeCounts.merge(c.getCompanySize().trim(), 1L, Long::sum);
                }
                if ("VERIFIED".equalsIgnoreCase(c.getVerificationStatus())) {
                    verifiedCompanyCount++;
                }
            }

            boolean closingSoon = j.getDeadline() != null
                    && j.getDeadline().isAfter(now)
                    && j.getDeadline().isBefore(now.plusDays(7));
            if (closingSoon) urgentCount++;

            String cTier = c != null
                    ? com.talentbridge.backend.service.SubscriptionService.effectiveTier(c.getPlanTier(), c.getFeaturedUntil())
                    : "FREE";
            if (com.talentbridge.backend.service.SubscriptionService.isJobFeaturedActive(j) || !"FREE".equalsIgnoreCase(cTier)) {
                featuredCount++;
            }

            if (!Boolean.TRUE.equals(j.getIsSalaryNegotiable())
                    && (j.getMinSalary() != null || j.getMaxSalary() != null)) {
                disclosedSalaryCount++;
            }
        }

        List<String> expOrder = List.of("INTERN", "FRESHER", "JUNIOR", "MIDDLE", "SENIOR", "LEAD");
        List<String> sizeOrder = List.of("50-200", "200-500", "500+", "1,000-5,000", "5,000-10,000", "10,000+");

        return JobFilterOptionsDto.builder()
                .totalOpenJobs(openJobs.size())
                .urgentCount(urgentCount)
                .featuredCount(featuredCount)
                .disclosedSalaryCount(disclosedSalaryCount)
                .verifiedCompanyCount(verifiedCompanyCount)
                .cities(toSortedFacets(cityCounts, null))
                .industries(toSortedFacets(industryCounts, null))
                .expLevels(toSortedFacets(expLevelCounts, expOrder))
                .jobTypes(toSortedFacets(jobTypeCounts, null))
                .companySizes(toSortedFacets(companySizeCounts, sizeOrder))
                .build();
    }

    private static List<JobFilterOptionsDto.FacetCount> toSortedFacets(
            java.util.Map<String, Long> counts,
            List<String> preferredOrder
    ) {
        return counts.entrySet().stream()
                .sorted((a, b) -> {
                    if (preferredOrder != null) {
                        int ia = preferredOrder.indexOf(a.getKey());
                        int ib = preferredOrder.indexOf(b.getKey());
                        int pa = ia >= 0 ? ia : 999;
                        int pb = ib >= 0 ? ib : 999;
                        if (pa != pb) return Integer.compare(pa, pb);
                    }
                    int cmp = Long.compare(b.getValue(), a.getValue());
                    return cmp != 0 ? cmp : a.getKey().compareToIgnoreCase(b.getKey());
                })
                .map(e -> JobFilterOptionsDto.FacetCount.builder()
                        .value(e.getKey())
                        .count(e.getValue())
                        .build())
                .toList();
    }

    @Override
    @Transactional
    public JobResponseDto getJobById(Long id) {
        Job job = jobRepository.findByIdWithCompany(id)
                .filter(j -> j.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Job listing not found with ID: " + id));
        assertPubliclyVisibleOrAuthorized(job, "Job listing not found with ID: " + id);

        if ("PUBLISHED".equalsIgnoreCase(job.getStatus())) {
            jobRepository.incrementViewsCount(job.getId());
            job.setViewsCount((job.getViewsCount() != null ? job.getViewsCount() : 0) + 1);
        }

        return mapToDto(job);
    }

    @Override
    @Transactional
    public JobResponseDto getJobByUuid(String uuid) {
        Job job = jobRepository.findByUuidWithCompany(uuid)
                .filter(j -> j.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Job listing not found with UUID: " + uuid));
        assertPubliclyVisibleOrAuthorized(job, "Job listing not found with UUID: " + uuid);

        if ("PUBLISHED".equalsIgnoreCase(job.getStatus())) {
            jobRepository.incrementViewsCount(job.getId());
            job.setViewsCount((job.getViewsCount() != null ? job.getViewsCount() : 0) + 1);
        }

        return mapToDto(job);
    }

    private void assertPubliclyVisibleOrAuthorized(Job job, String notFoundMessage) {
        if (job.getCompany() != null && job.getCompany().getDeletedAt() != null) {
            throw new ResourceNotFoundException(notFoundMessage);
        }
        boolean rejectedCompany = job.getCompany() != null
                && "REJECTED".equalsIgnoreCase(job.getCompany().getVerificationStatus());
        boolean unpublishedDraft = "DRAFT".equalsIgnoreCase(job.getStatus())
                || "PENDING_APPROVAL".equalsIgnoreCase(job.getStatus());
        if (!rejectedCompany && !unpublishedDraft) {
            return;
        }
        org.springframework.security.core.Authentication auth =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()
                && auth.getPrincipal() instanceof com.talentbridge.backend.security.UserPrincipal principal) {
            boolean isAdmin = principal.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
            if (isAdmin) {
                return;
            }
            Long jobCompanyId = com.talentbridge.backend.service.HiringTeamService.companyIdOf(job);
            boolean sameCompany = jobCompanyId != null && recruiterProfileRepository.findByUserId(principal.getId())
                    .map(rp -> jobCompanyId.equals(rp.getCompanyId()))
                    .orElse(false);
            if (sameCompany) {
                return;
            }
        }
        throw new ResourceNotFoundException(notFoundMessage);
    }

    @Override
    @Transactional(readOnly = true)
    public List<JobResponseDto> getFeaturedJobs() {
        Pageable top6 = PageRequest.of(0, 6, Sort.by(Sort.Order.desc("priorityWeight"), Sort.Order.desc("createdAt")));
        return mapJobsToDtos(jobRepository.findAll(buildSpecification(new JobFilterRequestDto()), top6).getContent());
    }

    @Override
    @Transactional
    public JobResponseDto createJob(JobCreateRequestDto request, Long recruiterUserId) {
        RecruiterProfile recruiter = hiringTeamService.requireManager(recruiterUserId);
        final Long resolvedCompanyId = recruiter.getCompanyId();
        Company company = companyRepository.findById(resolvedCompanyId)
                .filter(c -> c.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found with ID: " + resolvedCompanyId));
        if ("REJECTED".equalsIgnoreCase(company.getVerificationStatus())) {
            throw new BadRequestException("Hồ sơ doanh nghiệp đã bị từ chối xác minh. Không thể đăng tin tuyển dụng mới.");
        }
        Long recruiterProfileId = recruiter.getId();
        validateSalaryAndDeadline(request.getMinSalary(), request.getMaxSalary(), request.getDeadline());

        String slug = toSlug(request.getTitle()) + "-" + UUID.randomUUID().toString().substring(0, 8);

        String companyTier = com.talentbridge.backend.service.SubscriptionService.effectiveTier(
                company.getPlanTier(), company.getFeaturedUntil());
        int baseWeight = com.talentbridge.backend.service.SubscriptionService.computeJobPriorityWeight(companyTier, false);

        Job job = Job.builder()
                .uuid(UUID.randomUUID().toString())
                .company(company)
                .recruiterId(recruiterProfileId)
                .title(request.getTitle().trim())
                .slug(slug)
                .isFeatured(false)
                .priorityWeight(baseWeight)
                .description(request.getDescription())
                .requirements(request.getRequirements())
                .benefits(request.getBenefits())
                .jobType(StringUtils.hasText(request.getJobType()) ? request.getJobType().toUpperCase() : "FULL_TIME")
                .expLevel(StringUtils.hasText(request.getExpLevel()) ? request.getExpLevel().toUpperCase() : "MIDDLE")
                .minSalary(request.getMinSalary())
                .maxSalary(request.getMaxSalary())
                .currency(StringUtils.hasText(request.getCurrency()) ? request.getCurrency() : "VND")
                .isSalaryNegotiable(Boolean.TRUE.equals(request.getIsSalaryNegotiable()))
                .locationCity(StringUtils.hasText(request.getLocationCity()) ? request.getLocationCity() : "Ho Chi Minh City")
                .locationAddress(request.getLocationAddress())
                .status("PUBLISHED")
                .deadline(request.getDeadline() != null ? request.getDeadline() : LocalDateTime.now().plusDays(30))
                .viewsCount(0)
                .applicationsCount(0)
                .publishedAt(LocalDateTime.now())
                .build();

        Job savedJob = jobRepository.save(job);

        // Attach skills if provided (deduplicated & collision-safe slug creation)
        attachSkillsToJob(savedJob, request.getSkills());

        return mapToDto(savedJob);
    }

    @Override
    @Transactional
    public JobResponseDto updateJob(Long id, JobUpdateRequestDto request, Long recruiterUserId, boolean isAdmin) {
        Job job = jobRepository.findByIdWithCompany(id)
                .filter(j -> j.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + id));

        if (!isAdmin) {
            hiringTeamService.assertCanManageJob(recruiterUserId, job, "Bạn không có quyền chỉnh sửa tin tuyển dụng này");
        }

        if (StringUtils.hasText(request.getTitle())) {
            job.setTitle(request.getTitle().trim());
        }
        if (request.getDescription() != null) {
            job.setDescription(request.getDescription());
        }
        if (request.getRequirements() != null) {
            job.setRequirements(request.getRequirements());
        }
        if (request.getBenefits() != null) {
            job.setBenefits(request.getBenefits());
        }
        if (StringUtils.hasText(request.getJobType())) {
            job.setJobType(request.getJobType().toUpperCase());
        }
        if (StringUtils.hasText(request.getExpLevel())) {
            job.setExpLevel(request.getExpLevel().toUpperCase());
        }
        if (request.getMinSalary() != null) {
            job.setMinSalary(request.getMinSalary());
        }
        if (request.getMaxSalary() != null) {
            job.setMaxSalary(request.getMaxSalary());
        }
        if (StringUtils.hasText(request.getCurrency())) {
            job.setCurrency(request.getCurrency());
        }
        if (request.getIsSalaryNegotiable() != null) {
            job.setIsSalaryNegotiable(request.getIsSalaryNegotiable());
            if (Boolean.TRUE.equals(request.getIsSalaryNegotiable())
                    && request.getMinSalary() == null && request.getMaxSalary() == null) {
                job.setMinSalary(null);
                job.setMaxSalary(null);
            }
        }
        if (StringUtils.hasText(request.getLocationCity())) {
            job.setLocationCity(request.getLocationCity());
        }
        if (request.getLocationAddress() != null) {
            job.setLocationAddress(request.getLocationAddress());
        }
        if (StringUtils.hasText(request.getStatus())) {
            String nextStatus = normalizeStatus(request.getStatus());
            job.setStatus(nextStatus);
            if (!"PUBLISHED".equals(nextStatus)) {
                job.setIsFeatured(false);
                job.setFeaturedUntil(null);
                job.setPriorityWeight(0);
            } else if (!Boolean.TRUE.equals(job.getIsFeatured())) {
                String companyTier = job.getCompany() != null
                        ? com.talentbridge.backend.service.SubscriptionService.effectiveTier(
                                job.getCompany().getPlanTier(), job.getCompany().getFeaturedUntil())
                        : "FREE";
                job.setPriorityWeight(com.talentbridge.backend.service.SubscriptionService.computeJobPriorityWeight(companyTier, false));
            }
        }
        if (request.getDeadline() != null) {
            job.setDeadline(request.getDeadline());
        }
        if ("PUBLISHED".equals(job.getStatus())) {
            assertCompanyAllowedToPublish(job.getCompany());
        }
        LocalDateTime deadlineToCheck = "PUBLISHED".equals(job.getStatus()) ? job.getDeadline() : request.getDeadline();
        validateSalaryAndDeadline(job.getMinSalary(), job.getMaxSalary(), deadlineToCheck);

        if (request.getSkills() != null) {
            jobSkillRepository.deleteByJobId(job.getId());
            attachSkillsToJob(job, request.getSkills());
        }

        Job updatedJob = jobRepository.save(job);
        return mapToDto(updatedJob);
    }

    @Override
    @Transactional
    public JobResponseDto updateJobStatus(Long id, String status, Long recruiterUserId, boolean isAdmin) {
        Job job = jobRepository.findByIdWithCompany(id)
                .filter(j -> j.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + id));

        if (!isAdmin) {
            hiringTeamService.assertCanManageJob(recruiterUserId, job, "Bạn không có quyền thay đổi trạng thái tin tuyển dụng này");
        }

        String next = normalizeStatus(status);
        if ("PUBLISHED".equals(next)) {
            assertCompanyAllowedToPublish(job.getCompany());
            if (job.getDeadline() != null && job.getDeadline().isBefore(LocalDateTime.now())) {
                throw new BadRequestException("Tin đã quá hạn nộp hồ sơ. Hãy gia hạn hạn nộp trước khi mở lại.");
            }
            if (job.getPublishedAt() == null) {
                job.setPublishedAt(LocalDateTime.now());
            }
            // Clear stale spotlight flag on re-publish so recruiter must toggle within active quota
            if (!"PUBLISHED".equalsIgnoreCase(job.getStatus())) {
                String companyTier = job.getCompany() != null
                        ? com.talentbridge.backend.service.SubscriptionService.effectiveTier(
                                job.getCompany().getPlanTier(), job.getCompany().getFeaturedUntil())
                        : "FREE";
                job.setIsFeatured(false);
                job.setFeaturedUntil(null);
                job.setPriorityWeight(com.talentbridge.backend.service.SubscriptionService.computeJobPriorityWeight(companyTier, false));
            }
        } else {
            // Leaving PUBLISHED always releases Spotlight slot so paused/closed jobs cannot bypass maxFeaturedJobs
            job.setIsFeatured(false);
            job.setFeaturedUntil(null);
            job.setPriorityWeight(0);
        }
        job.setStatus(next);
        Job saved = jobRepository.save(job);
        return mapToDto(saved);
    }

    private void assertCompanyAllowedToPublish(Company company) {
        if (company == null || company.getDeletedAt() != null) {
            throw new BadRequestException("Doanh nghiệp không còn hoạt động, không thể mở tin tuyển dụng.");
        }
        if ("REJECTED".equalsIgnoreCase(company.getVerificationStatus())) {
            throw new BadRequestException("Hồ sơ doanh nghiệp đã bị từ chối xác minh, không thể mở tin tuyển dụng.");
        }
    }

    private static final java.util.Set<String> JOB_STATUSES = java.util.Set.of("PUBLISHED", "PAUSED", "CLOSED");

    private String normalizeStatus(String status) {
        String s = status == null ? "" : status.trim().toUpperCase();
        if (!JOB_STATUSES.contains(s)) {
            throw new BadRequestException("Trạng thái tin không hợp lệ: " + status);
        }
        return s;
    }

    private void validateSalaryAndDeadline(BigDecimal min, BigDecimal max, LocalDateTime deadline) {
        if (min != null && min.signum() < 0 || max != null && max.signum() < 0) {
            throw new BadRequestException("Mức lương không hợp lệ.");
        }
        if (min != null && max != null && min.compareTo(max) > 0) {
            throw new BadRequestException("Lương tối thiểu không được lớn hơn lương tối đa.");
        }
        if (deadline != null && deadline.isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Hạn nộp hồ sơ phải ở tương lai.");
        }
    }

    @Override
    @Transactional
    public void deleteJob(Long id, Long recruiterUserId, boolean isAdmin) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + id));

        if (!isAdmin) {
            hiringTeamService.assertCanManageJob(recruiterUserId, job, "Bạn không có quyền xóa tin tuyển dụng này");
        }

        job.setStatus("CLOSED");
        job.setIsFeatured(false);
        job.setFeaturedUntil(null);
        job.setPriorityWeight(0);
        job.setDeletedAt(LocalDateTime.now());
        jobRepository.save(job);
    }

    private static final String[][] BILINGUAL_DOMAIN_SYNONYMS = {
            {"kinh doanh", "ban hang", "ban le", "bat dong san", "sales", "b2b", "account executive", "account manager", "business development", "retail", "leasing", "property consultant", "showroom", "merchant partnership"},
            {"tai chinh", "ngan hang", "ke toan", "kiem toan", "thue", "accounting", "accountant", "auditing", "financial audit", "assurance", "corporate tax", "transfer pricing", "fp&a", "wealth management", "credit appraisal", "credit risk", "due diligence", "relationship manager"},
            {"thiet ke", "do hoa", "kien truc", "designer", "architectural", "jewelry", "ui/ux", "figma", "3d product"},
            {"nhan su", "tuyen dung", "hanh chinh", "dich vu", "nha hang", "khach san", "human resources", "talent acquisition", "hrbp", "c&b", "payroll", "hospitality", "restaurant", "customer experience"},
            {"tiep thi", "quang cao", "truyen thong", "thuong mai dien tu", "tmdt", "marketing", "seo", "brand manager", "trade marketing", "livestream", "e-commerce", "crm"},
            {"logistics", "chuoi cung ung", "xuat nhap khau", "kho van", "thu mua", "supply chain", "import-export", "customs", "warehouse", "freight", "fulfillment", "procurement", "fleet dispatch"},
            {"san xuat", "co khi", "tu dong hoa", "ky thuat cong nghiep", "manufacturing", "industrial automation", "plc", "qa/qc", "biomedical", "food safety"},
            {"y te", "duoc", "duoc pham", "benh vien", "healthcare", "hospital", "pharmacist", "clinical", "patient relations", "biomedical"},
            {"giao duc", "dao tao", "giang vien", "tieng anh", "education", "academic", "instructor", "ielts", "curriculum", "admissions", "campus center"},
            {"lap trinh", "phan mem", "cong nghe thong tin", "cntt", "developer", "software engineer", "backend", "frontend", "fullstack", "devops", "cloud architect"},
            {"kiem thu", "qa", "tester", "test automation", "quality assurance"},
            {"du lieu", "tri tue nhan tao", "data engineer", "machine learning", "computer vision"},
            {"thuc tap", "thuc tap sinh", "intern", "internship", "fresher", "trainee"}
    };

    public static List<String> expandBilingualSearchKeywords(String rawKeyword) {
        if (rawKeyword == null || rawKeyword.trim().isEmpty()) {
            return List.of();
        }
        String clean = java.text.Normalizer.normalize(rawKeyword.trim(), java.text.Normalizer.Form.NFC).toLowerCase();
        String ascii = java.text.Normalizer.normalize(clean, java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replace('đ', 'd')
                .replaceAll("\\s+", " ")
                .trim();

        java.util.LinkedHashSet<String> expanded = new java.util.LinkedHashSet<>();
        expanded.add(clean);
        if (!ascii.isEmpty()) {
            expanded.add(ascii);
        }

        for (String[] group : BILINGUAL_DOMAIN_SYNONYMS) {
            boolean matchedGroup = false;
            for (String term : group) {
                if (clean.equals(term) || ascii.equals(term) || (ascii.length() >= 4 && ascii.contains(term))) {
                    matchedGroup = true;
                    break;
                }
            }
            if (matchedGroup) {
                for (String term : group) {
                    expanded.add(term);
                }
            }
        }
        return new ArrayList<>(expanded);
    }

    private static final java.util.Set<String> STRICT_EXACT_SHORT_SKILLS = java.util.Set.of(
            "java", "go", "c", "c#", "c++", "r", "sql", "git", "aws", "seo", "sem", "crm", "erp", "plc", "wms", "kpi"
    );

    public static List<String> parseSkillFilterList(List<String> rawSkills) {
        if (rawSkills == null || rawSkills.isEmpty()) {
            return List.of();
        }
        java.util.LinkedHashMap<String, String> dedup = new java.util.LinkedHashMap<>();
        for (String entry : rawSkills) {
            if (entry == null) continue;
            for (String token : entry.split("[,;|]+")) {
                String clean = java.text.Normalizer.normalize(token.trim(), java.text.Normalizer.Form.NFC);
                if (!clean.isEmpty() && clean.length() <= 80) {
                    dedup.putIfAbsent(clean.toLowerCase(Locale.ROOT), clean);
                }
                if (dedup.size() >= 15) break;
            }
            if (dedup.size() >= 15) break;
        }
        return new ArrayList<>(dedup.values());
    }

    private Specification<Job> buildSpecification(JobFilterRequestDto filter) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            Join<Job, Company> companyJoin = root.join("company", JoinType.LEFT);

            // Only open listings: published, not deleted, deadline not passed, company active & not rejected
            predicates.add(cb.equal(root.get("status"), "PUBLISHED"));
            predicates.add(cb.isNull(root.get("deletedAt")));
            predicates.add(cb.or(cb.isNull(root.get("deadline")), cb.greaterThan(root.get("deadline"), LocalDateTime.now())));
            predicates.add(cb.isNull(companyJoin.get("deletedAt")));
            predicates.add(cb.or(
                    cb.isNull(companyJoin.get("verificationStatus")),
                    cb.notEqual(cb.upper(companyJoin.get("verificationStatus")), "REJECTED")
            ));

            // Keyword search in title, description, company name or skill names (with VI <-> EN domain synonym expansion)
            if (filter.getKeyword() != null && !filter.getKeyword().trim().isEmpty()) {
                List<String> terms = expandBilingualSearchKeywords(filter.getKeyword());
                List<Predicate> keywordOrPredicates = new ArrayList<>();

                for (String term : terms) {
                    String searchPattern = "%" + term.toLowerCase() + "%";
                    keywordOrPredicates.add(cb.like(cb.lower(root.get("title")), searchPattern));
                    keywordOrPredicates.add(cb.like(cb.lower(root.get("description")), searchPattern));
                    keywordOrPredicates.add(cb.like(cb.lower(companyJoin.get("name")), searchPattern));
                    keywordOrPredicates.add(cb.like(cb.lower(companyJoin.get("industry")), searchPattern));

                    Subquery<Long> skillQuery = query.subquery(Long.class);
                    Root<JobSkill> jobSkill = skillQuery.from(JobSkill.class);
                    skillQuery.select(jobSkill.get("id")).where(
                            cb.equal(jobSkill.get("job"), root),
                            cb.like(cb.lower(jobSkill.get("skill").get("name")), searchPattern));
                    keywordOrPredicates.add(cb.exists(skillQuery));
                }

                predicates.add(cb.or(keywordOrPredicates.toArray(new Predicate[0])));
            }

            // Multi-Skill Search Filter (supports ALL = AND / ANY = OR)
            List<String> requestedSkills = parseSkillFilterList(filter.getSkills());
            if (!requestedSkills.isEmpty()) {
                boolean matchAny = "ANY".equalsIgnoreCase(filter.getSkillMatchMode());
                List<Predicate> perSkillPredicates = new ArrayList<>();

                for (String rawSkill : requestedSkills) {
                    String sLower = rawSkill.toLowerCase(Locale.ROOT);
                    boolean strictShort = sLower.length() <= 3 || STRICT_EXACT_SHORT_SKILLS.contains(sLower);

                    Subquery<Long> sq = query.subquery(Long.class);
                    Root<JobSkill> jsRoot = sq.from(JobSkill.class);
                    Predicate skillNameMatch = strictShort
                            ? cb.or(
                                    cb.equal(cb.lower(jsRoot.get("skill").get("name")), sLower),
                                    cb.like(cb.lower(jsRoot.get("skill").get("name")), sLower + " %"),
                                    cb.like(cb.lower(jsRoot.get("skill").get("name")), "% " + sLower),
                                    cb.like(cb.lower(jsRoot.get("skill").get("name")), "%(" + sLower + ")%")
                            )
                            : cb.like(cb.lower(jsRoot.get("skill").get("name")), "%" + sLower + "%");
                    sq.select(jsRoot.get("id")).where(cb.equal(jsRoot.get("job"), root), skillNameMatch);

                    List<Predicate> singleSkillOr = new ArrayList<>();
                    singleSkillOr.add(cb.exists(sq));

                    // Also match explicit skill mention in job title / requirements without substring false positives
                    if (strictShort) {
                        singleSkillOr.add(cb.like(cb.lower(root.get("title")), "% " + sLower + " %"));
                        singleSkillOr.add(cb.like(cb.lower(root.get("title")), sLower + " %"));
                        singleSkillOr.add(cb.like(cb.lower(root.get("title")), "% " + sLower));
                        singleSkillOr.add(cb.like(cb.lower(root.get("title")), "%(" + sLower + ")%"));
                        singleSkillOr.add(cb.like(cb.lower(root.get("title")), "%/" + sLower + "%"));
                        singleSkillOr.add(cb.like(cb.lower(root.get("requirements")), "% " + sLower + " %"));
                        singleSkillOr.add(cb.like(cb.lower(root.get("requirements")), "% " + sLower + ",%"));
                        singleSkillOr.add(cb.like(cb.lower(root.get("requirements")), "% " + sLower + "/%"));
                    } else {
                        String pattern = "%" + sLower + "%";
                        singleSkillOr.add(cb.like(cb.lower(root.get("title")), pattern));
                        singleSkillOr.add(cb.like(cb.lower(root.get("requirements")), pattern));
                    }

                    perSkillPredicates.add(cb.or(singleSkillOr.toArray(new Predicate[0])));
                }

                if (matchAny) {
                    predicates.add(cb.or(perSkillPredicates.toArray(new Predicate[0])));
                } else {
                    predicates.add(cb.and(perSkillPredicates.toArray(new Predicate[0])));
                }
            }

            // City location filter (supports single city OR multi-cities, bilingual VI/EN variants)
            List<String> requestedCities = collectMultiTokens(filter.getCity(), filter.getCities(), true);
            if (!requestedCities.isEmpty()) {
                List<Predicate> cityOrPredicates = new ArrayList<>();
                for (String rawCityEntry : requestedCities) {
                    String rawCity = rawCityEntry.toLowerCase(Locale.ROOT);
                    if (rawCity.contains("hồ chí minh") || rawCity.contains("ho chi minh") || rawCity.contains("hcmc")) {
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%ho chi minh%"));
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%hồ chí minh%"));
                    } else if (rawCity.contains("hà nội") || rawCity.contains("ha noi") || rawCity.contains("hanoi")) {
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%ha noi%"));
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%hanoi%"));
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%hà nội%"));
                    } else if (rawCity.contains("đà nẵng") || rawCity.contains("da nang") || rawCity.contains("danang")) {
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%da nang%"));
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%đà nẵng%"));
                    } else if (rawCity.contains("bình dương") || rawCity.contains("binh duong")) {
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%binh duong%"));
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%bình dương%"));
                    } else if (rawCity.contains("hải phòng") || rawCity.contains("hai phong")) {
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%hai phong%"));
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%hải phòng%"));
                    } else {
                        cityOrPredicates.add(cb.like(cb.lower(root.get("locationCity")), "%" + rawCity + "%"));
                    }
                }
                predicates.add(cb.or(cityOrPredicates.toArray(new Predicate[0])));
            }

            // Experience level filter (single OR multi-select)
            List<String> requestedLevels = collectMultiTokens(filter.getExpLevel(), filter.getExpLevels(), true).stream()
                    .map(s -> s.toUpperCase(Locale.ROOT))
                    .toList();
            if (!requestedLevels.isEmpty()) {
                predicates.add(cb.upper(root.get("expLevel")).in(requestedLevels));
            }

            // Job type filter (single OR multi-select)
            List<String> requestedTypes = collectMultiTokens(filter.getJobType(), filter.getJobTypes(), true).stream()
                    .map(s -> s.toUpperCase(Locale.ROOT))
                    .toList();
            if (!requestedTypes.isEmpty()) {
                predicates.add(cb.upper(root.get("jobType")).in(requestedTypes));
            }

            // Company industry filter (multi-select; preserves commas inside industry names)
            List<String> requestedIndustries = collectMultiTokens(null, filter.getIndustries(), false).stream()
                    .map(s -> s.toLowerCase(Locale.ROOT))
                    .toList();
            if (!requestedIndustries.isEmpty()) {
                predicates.add(cb.lower(companyJoin.get("industry")).in(requestedIndustries));
            }

            // Legacy / alias category filter
            if (StringUtils.hasText(filter.getCategory()) && !"All".equalsIgnoreCase(filter.getCategory().trim())) {
                List<String> catTerms = expandBilingualSearchKeywords(filter.getCategory().trim());
                List<Predicate> catOr = new ArrayList<>();
                for (String term : catTerms) {
                    String pattern = "%" + term.toLowerCase(Locale.ROOT) + "%";
                    catOr.add(cb.like(cb.lower(companyJoin.get("industry")), pattern));
                    catOr.add(cb.like(cb.lower(root.get("title")), pattern));
                }
                if (!catOr.isEmpty()) {
                    predicates.add(cb.or(catOr.toArray(new Predicate[0])));
                }
            }

            // Company size filter (multi-select; preserves commas like "1,000-5,000")
            List<String> requestedSizes = collectMultiTokens(null, filter.getCompanySizes(), false).stream()
                    .map(s -> s.toLowerCase(Locale.ROOT))
                    .toList();
            if (!requestedSizes.isEmpty()) {
                predicates.add(cb.lower(companyJoin.get("companySize")).in(requestedSizes));
            }

            // Specific company ID filter
            if (filter.getCompanyId() != null) {
                predicates.add(cb.equal(companyJoin.get("id"), filter.getCompanyId()));
            }

            // Salary Range filters (coalesce so jobs with only min or max still match accurately)
            if (filter.getMinSalary() != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                        cb.coalesce(root.get("maxSalary"), root.get("minSalary")),
                        filter.getMinSalary()
                ));
            }
            if (filter.getMaxSalary() != null) {
                predicates.add(cb.lessThanOrEqualTo(
                        cb.coalesce(root.get("minSalary"), root.get("maxSalary")),
                        filter.getMaxSalary()
                ));
            }

            // Disclosed salary only (exclude negotiable-only jobs)
            if (Boolean.TRUE.equals(filter.getDisclosedSalaryOnly())) {
                predicates.add(cb.and(
                        cb.or(cb.isNull(root.get("isSalaryNegotiable")), cb.isFalse(root.get("isSalaryNegotiable"))),
                        cb.or(cb.isNotNull(root.get("minSalary")), cb.isNotNull(root.get("maxSalary")))
                ));
            }

            // Posted within last N days
            if (filter.getPostedWithinDays() != null && filter.getPostedWithinDays() > 0) {
                LocalDateTime cutoff = LocalDateTime.now().minusDays(filter.getPostedWithinDays());
                predicates.add(cb.greaterThanOrEqualTo(
                        cb.coalesce(root.get("publishedAt"), root.get("createdAt")),
                        cutoff
                ));
            }

            // Urgent jobs only (deadline within next 7 days)
            if (Boolean.TRUE.equals(filter.getUrgentOnly())) {
                LocalDateTime now = LocalDateTime.now();
                predicates.add(cb.and(
                        cb.isNotNull(root.get("deadline")),
                        cb.greaterThan(root.get("deadline"), now),
                        cb.lessThanOrEqualTo(root.get("deadline"), now.plusDays(7))
                ));
            }

            // VIP / Spotlight featured jobs only (must belong to an active paid company)
            if (Boolean.TRUE.equals(filter.getFeaturedOnly())) {
                LocalDateTime now = LocalDateTime.now();
                Predicate companyVip = cb.and(
                        cb.upper(companyJoin.get("planTier")).in(List.of("VIP", "PRO")),
                        cb.or(cb.isNull(companyJoin.get("featuredUntil")), cb.greaterThan(companyJoin.get("featuredUntil"), now))
                );
                Predicate jobSpotlight = cb.and(
                        companyVip,
                        cb.isTrue(root.get("isFeatured")),
                        cb.or(cb.isNull(root.get("featuredUntil")), cb.greaterThan(root.get("featuredUntil"), now))
                );
                predicates.add(cb.or(jobSpotlight, companyVip));
            }

            // Verified companies only
            if (Boolean.TRUE.equals(filter.getVerifiedCompanyOnly())) {
                predicates.add(cb.equal(cb.upper(companyJoin.get("verificationStatus")), "VERIFIED"));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    public static List<String> collectMultiTokens(String singleValue, List<String> multiValues, boolean splitOnComma) {
        java.util.LinkedHashMap<String, String> dedup = new java.util.LinkedHashMap<>();
        if (StringUtils.hasText(singleValue) && !"All".equalsIgnoreCase(singleValue.trim())) {
            addTokens(dedup, singleValue, splitOnComma);
        }
        if (multiValues != null) {
            for (String item : multiValues) {
                if (StringUtils.hasText(item) && !"All".equalsIgnoreCase(item.trim())) {
                    addTokens(dedup, item, splitOnComma);
                }
            }
        }
        return new ArrayList<>(dedup.values());
    }

    private static void addTokens(java.util.LinkedHashMap<String, String> dedup, String raw, boolean splitOnComma) {
        String regex = splitOnComma ? "[,;|]+" : "[|;]+";
        for (String part : raw.split(regex)) {
            String clean = part.trim();
            if (!clean.isEmpty() && !"All".equalsIgnoreCase(clean)) {
                dedup.putIfAbsent(clean.toLowerCase(Locale.ROOT), clean);
            }
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<JobResponseDto> getMyJobs(Long recruiterUserId) {
        RecruiterProfile rp = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new AccessDeniedException("Tài khoản chưa có hồ sơ nhà tuyển dụng"));
        if (rp.getCompanyId() != null) {
            return mapJobsToDtos(jobRepository.findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(rp.getCompanyId()));
        }
        return mapJobsToDtos(jobRepository.findByRecruiterIdAndDeletedAtIsNullOrderByCreatedAtDesc(rp.getId()));
    }

    @Override
    public JobResponseDto toDto(Job job) {
        return mapToDto(job);
    }

    private void attachSkillsToJob(Job job, List<String> rawSkills) {
        if (rawSkills == null || rawSkills.isEmpty()) {
            return;
        }
        java.util.Set<Long> attachedSkillIds = new java.util.HashSet<>();
        for (String skillName : rawSkills) {
            if (!StringUtils.hasText(skillName)) continue;
            final String trimmedSkill = skillName.trim();
            if (trimmedSkill.length() > 100) continue;

            Skill skill = skillRepository.findByNameIgnoreCase(trimmedSkill)
                    .orElseGet(() -> skillRepository.save(Skill.builder()
                            .name(trimmedSkill)
                            .slug(resolveUniqueSkillSlug(trimmedSkill))
                            .category("OTHER")
                            .isActive(true)
                            .build()));

            if (skill.getId() != null && !attachedSkillIds.add(skill.getId())) {
                continue;
            }

            JobSkill jobSkill = JobSkill.builder()
                    .job(job)
                    .skill(skill)
                    .isRequired(true)
                    .minYearsExp(1)
                    .weight(new BigDecimal("1.00"))
                    .build();

            jobSkillRepository.save(jobSkill);
        }
    }

    private String resolveUniqueSkillSlug(String skillName) {
        String preNormalized = skillName.trim()
                .replace("C++", "c-plus-plus").replace("c++", "c-plus-plus")
                .replace("C#", "c-sharp").replace("c#", "c-sharp")
                .replace(".NET", "dot-net").replace(".net", "dot-net")
                .replace("+", "-plus").replace("#", "-sharp");
        String base = toSlug(preNormalized);
        if (base.isBlank()) {
            base = "skill";
        }
        if (skillRepository.findBySlug(base).isEmpty()) {
            return base;
        }
        return base + "-" + UUID.randomUUID().toString().substring(0, 6);
    }

    @Override
    public List<JobResponseDto> toDtos(List<Job> jobs) {
        return mapJobsToDtos(jobs);
    }

    private List<JobResponseDto> mapJobsToDtos(List<Job> jobs) {
        if (jobs == null || jobs.isEmpty()) {
            return List.of();
        }
        List<Long> jobIds = jobs.stream().map(Job::getId).filter(java.util.Objects::nonNull).toList();
        java.util.Map<Long, List<String>> skillsByJob = new java.util.HashMap<>();
        if (!jobIds.isEmpty()) {
            for (JobSkill js : jobSkillRepository.findByJobIdIn(jobIds)) {
                if (js.getJob() != null && js.getSkill() != null) {
                    skillsByJob.computeIfAbsent(js.getJob().getId(), k -> new ArrayList<>())
                            .add(js.getSkill().getName());
                }
            }
        }
        return jobs.stream()
                .map(j -> mapToDto(j, skillsByJob.getOrDefault(j.getId(), List.of())))
                .toList();
    }

    private JobResponseDto mapToDto(Job job) {
        List<String> skills = jobSkillRepository.findByJobId(job.getId()).stream()
                .map(js -> js.getSkill().getName())
                .toList();
        return mapToDto(job, skills);
    }

    private JobResponseDto mapToDto(Job job, List<String> skills) {

        Company company = job.getCompany();
        LocalDateTime now = LocalDateTime.now();
        boolean closingSoon = job.getDeadline() != null
                && job.getDeadline().isAfter(now)
                && job.getDeadline().isBefore(now.plusDays(7));

        String companyTier = company != null
                ? com.talentbridge.backend.service.SubscriptionService.effectiveTier(company.getPlanTier(), company.getFeaturedUntil())
                : "FREE";
        boolean jobFeatured = com.talentbridge.backend.service.SubscriptionService.isJobFeaturedActive(job);
        int effectiveWeight = com.talentbridge.backend.service.SubscriptionService.computeJobPriorityWeight(companyTier, jobFeatured);

        return JobResponseDto.builder()
                .id(job.getId())
                .uuid(job.getUuid())
                .title(job.getTitle())
                .slug(job.getSlug())
                .companyId(company != null ? company.getId() : null)
                .companyName(company != null ? company.getName() : null)
                .companyLogo(company != null ? company.getLogoUrl() : null)
                .companyCity(company != null ? company.getCity() : null)
                .locationCity(job.getLocationCity())
                .locationAddress(job.getLocationAddress())
                .jobType(job.getJobType())
                .expLevel(job.getExpLevel())
                .minSalary(job.getMinSalary())
                .maxSalary(job.getMaxSalary())
                .currency(job.getCurrency())
                .salaryFormatted(SalaryFormatter.format(job.getMinSalary(), job.getMaxSalary(), job.getCurrency(), job.getIsSalaryNegotiable()))
                .description(job.getDescription())
                .requirements(job.getRequirements())
                .benefits(job.getBenefits())
                .status(job.getStatus())
                .deadline(job.getDeadline())
                .viewsCount(job.getViewsCount())
                .applicationsCount(job.getApplicationsCount())
                .skills(skills)
                .createdAt(job.getPublishedAt() != null ? job.getPublishedAt() : job.getCreatedAt())
                .postedTimeAgo(calculateTimeAgo(job.getPublishedAt() != null ? job.getPublishedAt() : job.getCreatedAt()))
                .urgent(closingSoon)
                .featured(jobFeatured)
                .companyPlanTier(companyTier)
                .priorityWeight(effectiveWeight)
                .build();
    }

    private String calculateTimeAgo(LocalDateTime createdAt) {
        if (createdAt == null) return "Just posted";
        Duration duration = Duration.between(createdAt, LocalDateTime.now());
        long hours = duration.toHours();
        if (hours < 1) return "Just posted";
        if (hours < 24) return hours + "h ago";
        long days = duration.toDays();
        return days + "d ago";
    }

    private String toSlug(String input) {
        if (input == null) return "";
        String nowhitespace = WHITESPACE.matcher(input.trim()).replaceAll("-");
        String normalized = Normalizer.normalize(nowhitespace, Normalizer.Form.NFD);
        String slug = NONLATIN.matcher(normalized).replaceAll("");
        return slug.toLowerCase(Locale.ENGLISH);
    }
}
