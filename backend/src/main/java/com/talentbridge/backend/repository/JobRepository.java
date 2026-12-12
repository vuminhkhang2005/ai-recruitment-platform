package com.talentbridge.backend.repository;

import com.talentbridge.backend.entity.Job;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface JobRepository extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {

    @Override
    @EntityGraph(attributePaths = "company")
    Page<Job> findAll(Specification<Job> spec, Pageable pageable);

    Optional<Job> findByUuid(String uuid);

    Optional<Job> findBySlug(String slug);

    List<Job> findTop6ByStatusOrderByCreatedAtDesc(String status);

    List<Job> findByStatusAndDeletedAtIsNullOrderByCreatedAtDesc(String status);

    long countByCompanyId(Long companyId);

    List<Job> findByCompanyId(Long companyId);

    List<Job> findByRecruiterId(Long recruiterId);

    List<Job> findByRecruiterIdAndDeletedAtIsNullOrderByCreatedAtDesc(Long recruiterId);

    List<Job> findByCompanyIdAndDeletedAtIsNullOrderByCreatedAtDesc(Long companyId);

    @Query("SELECT j FROM Job j JOIN FETCH j.company WHERE j.id = :id")
    Optional<Job> findByIdWithCompany(@Param("id") Long id);

    @Query("SELECT j FROM Job j JOIN FETCH j.company WHERE j.uuid = :uuid")
    Optional<Job> findByUuidWithCompany(@Param("uuid") String uuid);

    @Query("""
            SELECT j FROM Job j
            JOIN FETCH j.company c
            WHERE j.status = 'PUBLISHED'
              AND j.deletedAt IS NULL
              AND (j.deadline IS NULL OR j.deadline > CURRENT_TIMESTAMP)
              AND c.deletedAt IS NULL
              AND (c.verificationStatus IS NULL OR UPPER(c.verificationStatus) <> 'REJECTED')
            """)
    List<Job> findAllOpenWithCompany();

    @Query("""
            SELECT j.company.id, COUNT(j.id)
            FROM Job j
            WHERE j.status = 'PUBLISHED'
              AND j.deletedAt IS NULL
              AND (j.deadline IS NULL OR j.deadline > CURRENT_TIMESTAMP)
            GROUP BY j.company.id
            """)
    List<Object[]> countOpenJobsByCompany();

    List<Job> findByIsFeaturedTrueAndFeaturedUntilBefore(LocalDateTime cutoff);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE Job j SET j.viewsCount = COALESCE(j.viewsCount, 0) + 1 WHERE j.id = :id")
    int incrementViewsCount(@Param("id") Long id);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE Job j SET j.applicationsCount = COALESCE(j.applicationsCount, 0) + 1 WHERE j.id = :id")
    int incrementApplicationsCount(@Param("id") Long id);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE Job j SET j.applicationsCount = CASE WHEN COALESCE(j.applicationsCount, 0) > 0 THEN j.applicationsCount - 1 ELSE 0 END WHERE j.id = :id")
    int decrementApplicationsCount(@Param("id") Long id);
}
