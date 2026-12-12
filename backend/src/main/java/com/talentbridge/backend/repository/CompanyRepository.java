package com.talentbridge.backend.repository;

import com.talentbridge.backend.entity.Company;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {

    Optional<Company> findByUuid(String uuid);

    Optional<Company> findBySlug(String slug);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM Company c WHERE c.id = :id AND c.deletedAt IS NULL")
    Optional<Company> findByIdForUpdate(@Param("id") Long id);

    List<Company> findByPlanTierNotAndFeaturedUntilBefore(String freeTier, LocalDateTime cutoff);
}
