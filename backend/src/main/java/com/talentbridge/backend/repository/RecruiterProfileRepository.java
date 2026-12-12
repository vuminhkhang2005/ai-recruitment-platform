package com.talentbridge.backend.repository;

import com.talentbridge.backend.entity.RecruiterProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RecruiterProfileRepository extends JpaRepository<RecruiterProfile, Long> {
    Optional<RecruiterProfile> findByUserId(Long userId);

    List<RecruiterProfile> findByUserIdIn(java.util.Collection<Long> userIds);

    List<RecruiterProfile> findByCompanyIdOrderByIdAsc(Long companyId);

    long countByCompanyIdAndTeamRole(Long companyId, String teamRole);
}
