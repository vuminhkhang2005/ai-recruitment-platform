package com.talentbridge.backend.repository;

import com.talentbridge.backend.entity.CvDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CvDocumentRepository extends JpaRepository<CvDocument, Long> {

    List<CvDocument> findByCandidateProfileIdAndDeletedAtIsNullOrderByUpdatedAtDescIdDesc(Long candidateProfileId);

    Optional<CvDocument> findByIdAndDeletedAtIsNull(Long id);

    Optional<CvDocument> findByLinkedCvIdAndDeletedAtIsNull(Long linkedCvId);
}
