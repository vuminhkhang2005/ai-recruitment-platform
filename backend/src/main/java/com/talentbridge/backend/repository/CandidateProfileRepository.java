package com.talentbridge.backend.repository;

import com.talentbridge.backend.entity.CandidateProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CandidateProfileRepository extends JpaRepository<CandidateProfile, Long> {
    Optional<CandidateProfile> findByUserId(Long userId);
    Optional<CandidateProfile> findByUuid(String uuid);
    List<CandidateProfile> findByIsOpenToWorkTrueAndVisibility(String visibility);
    List<CandidateProfile> findByPlanTierNotAndFeaturedUntilBefore(String freeTier, LocalDateTime cutoff);
}
