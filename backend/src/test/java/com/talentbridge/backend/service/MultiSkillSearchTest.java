package com.talentbridge.backend.service;

import com.talentbridge.backend.dto.TalentPoolDtos.TalentPoolCandidateDto;
import com.talentbridge.backend.entity.*;
import com.talentbridge.backend.repository.*;
import com.talentbridge.backend.service.impl.JobServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MultiSkillSearchTest {

    @Mock private CandidateProfileRepository candidateProfileRepository;
    @Mock private CandidateSkillRepository candidateSkillRepository;
    @Mock private UserRepository userRepository;
    @Mock private RecruiterProfileRepository recruiterProfileRepository;
    @Mock private JobRepository jobRepository;
    @Mock private JobSkillRepository jobSkillRepository;
    @Mock private JobApplicationRepository jobApplicationRepository;
    @Mock private HiringTeamService hiringTeamService;
    @Mock private NotificationService notificationService;

    @Test
    void parseSkillFilterList_splitsCommasDeduplicatesCaseInsensitivelyAndCapsAt15() {
        List<String> parsed = JobServiceImpl.parseSkillFilterList(List.of(
                "Java, Spring Boot , java",
                "Docker; Kubernetes | DOCKER",
                "  React  "
        ));
        assertEquals(List.of("Java", "Spring Boot", "Docker", "Kubernetes", "React"), parsed);

        // Cap at 15
        List<String> twenty = List.of("S1,S2,S3,S4,S5,S6,S7,S8,S9,S10,S11,S12,S13,S14,S15,S16,S17");
        assertEquals(15, JobServiceImpl.parseSkillFilterList(twenty).size());
    }

    @Test
    void talentPoolMultiSkillSearch_supportsAndOrAndAvoidsJavaJavascriptFalsePositive() {
        TalentPoolService svc = new TalentPoolService(
                candidateProfileRepository, candidateSkillRepository, userRepository,
                recruiterProfileRepository, jobRepository, jobSkillRepository,
                jobApplicationRepository, hiringTeamService, notificationService
        );

        RecruiterProfile rec = RecruiterProfile.builder().id(1L).userId(99L).companyId(1L).build();
        when(hiringTeamService.requireManager(99L)).thenReturn(rec);

        CandidateProfile pJavaDocker = CandidateProfile.builder()
                .id(1L).userId(101L).headline("Backend Java Developer").city("Ho Chi Minh City")
                .isOpenToWork(true).visibility("PUBLIC").build();
        CandidateProfile pJsDocker = CandidateProfile.builder()
                .id(2L).userId(102L).headline("Frontend JavaScript Engineer").city("Ho Chi Minh City")
                .isOpenToWork(true).visibility("PUBLIC").build();
        CandidateProfile pReactOnly = CandidateProfile.builder()
                .id(3L).userId(103L).headline("React UI Specialist").city("Ha Noi")
                .isOpenToWork(true).visibility("PUBLIC").build();

        when(candidateProfileRepository.findByIsOpenToWorkTrueAndVisibility("PUBLIC"))
                .thenReturn(List.of(pJavaDocker, pJsDocker, pReactOnly));
        when(userRepository.findAllById(org.mockito.ArgumentMatchers.anyIterable())).thenReturn(List.of(
                User.builder().id(101L).fullName("An Java").email("an@test.vn").status("ACTIVE").build(),
                User.builder().id(102L).fullName("Binh JS").email("binh@test.vn").status("ACTIVE").build(),
                User.builder().id(103L).fullName("Chi React").email("chi@test.vn").status("ACTIVE").build()
        ));

        when(candidateSkillRepository.findByCandidateProfileIdIn(org.mockito.ArgumentMatchers.anyCollection())).thenReturn(List.of(
                cs(1L, "Java"), cs(1L, "Docker"), cs(1L, "Spring Boot"),
                cs(2L, "JavaScript"), cs(2L, "Docker"),
                cs(3L, "React"), cs(3L, "TypeScript")
        ));

        // 1. ALL (AND): Java + Docker -> ONLY An Java (must NOT match Binh JS who has JavaScript + Docker!)
        List<TalentPoolCandidateDto> andRes = svc.searchTalentPool(99L, null, List.of("Java,Docker"), "ALL", "All", null);
        assertEquals(1, andRes.size());
        assertEquals("An Java", andRes.get(0).getFullName());

        // 2. ANY (OR): Java OR React -> An Java + Chi React (still must NOT match Binh JS)
        List<TalentPoolCandidateDto> orRes = svc.searchTalentPool(99L, null, List.of("Java", "React"), "ANY", "All", null);
        assertEquals(2, orRes.size());
        assertTrue(orRes.stream().anyMatch(c -> c.getFullName().equals("An Java")));
        assertTrue(orRes.stream().anyMatch(c -> c.getFullName().equals("Chi React")));
        assertFalse(orRes.stream().anyMatch(c -> c.getFullName().equals("Binh JS")));
    }

    private static CandidateSkill cs(Long profileId, String skillName) {
        return CandidateSkill.builder()
                .candidateProfileId(profileId)
                .skill(Skill.builder().name(skillName).build())
                .proficiency("ADVANCED")
                .yearsExperience(3)
                .build();
    }
}
