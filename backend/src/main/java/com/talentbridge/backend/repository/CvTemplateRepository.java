package com.talentbridge.backend.repository;

import com.talentbridge.backend.entity.CvTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CvTemplateRepository extends JpaRepository<CvTemplate, Long> {

    List<CvTemplate> findAllByOrderByDisplayOrderAscIdAsc();

    List<CvTemplate> findByLanguageIgnoreCaseOrderByDisplayOrderAscIdAsc(String language);

    List<CvTemplate> findByCategoryIgnoreCaseOrderByDisplayOrderAscIdAsc(String category);

    List<CvTemplate> findByLanguageIgnoreCaseAndCategoryIgnoreCaseOrderByDisplayOrderAscIdAsc(String language, String category);

    Optional<CvTemplate> findBySlug(String slug);
}
