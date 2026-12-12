package com.talentbridge.backend.repository;

import com.talentbridge.backend.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {

    Optional<Skill> findByNameIgnoreCase(String name);

    Optional<Skill> findBySlug(String slug);

    @Query("""
            SELECT s.id, s.name, s.slug, s.category, COUNT(DISTINCT j.id)
            FROM Skill s
            LEFT JOIN JobSkill js ON js.skill.id = s.id
            LEFT JOIN Job j ON j.id = js.job.id
                AND j.status = 'PUBLISHED'
                AND j.deletedAt IS NULL
                AND (j.deadline IS NULL OR j.deadline > CURRENT_TIMESTAMP)
                AND j.company.deletedAt IS NULL
                AND (j.company.verificationStatus IS NULL OR UPPER(j.company.verificationStatus) <> 'REJECTED')
            WHERE s.isActive = true
            GROUP BY s.id, s.name, s.slug, s.category
            ORDER BY COUNT(DISTINCT j.id) DESC, s.name ASC
            """)
    List<Object[]> findActiveSkillsWithOpenJobCounts();
}
