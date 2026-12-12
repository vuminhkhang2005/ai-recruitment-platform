package com.talentbridge.backend.service;

import com.talentbridge.backend.common.PageResponse;
import com.talentbridge.backend.dto.JobCreateRequestDto;
import com.talentbridge.backend.dto.JobFilterOptionsDto;
import com.talentbridge.backend.dto.JobFilterRequestDto;
import com.talentbridge.backend.dto.JobResponseDto;
import com.talentbridge.backend.dto.JobUpdateRequestDto;

import java.util.List;

public interface JobService {

    PageResponse<JobResponseDto> searchJobs(JobFilterRequestDto filter);

    JobFilterOptionsDto getFilterOptions();

    JobResponseDto getJobById(Long id);

    JobResponseDto getJobByUuid(String uuid);

    List<JobResponseDto> getFeaturedJobs();

    JobResponseDto createJob(JobCreateRequestDto request, Long recruiterUserId);

    JobResponseDto updateJob(Long id, JobUpdateRequestDto request, Long recruiterUserId, boolean isAdmin);

    JobResponseDto updateJobStatus(Long id, String status, Long recruiterUserId, boolean isAdmin);

    void deleteJob(Long id, Long recruiterUserId, boolean isAdmin);

    /** All non-deleted jobs (any status) owned by the logged-in recruiter. */
    List<JobResponseDto> getMyJobs(Long recruiterUserId);

    JobResponseDto toDto(com.talentbridge.backend.entity.Job job);

    List<JobResponseDto> toDtos(List<com.talentbridge.backend.entity.Job> jobs);
}
