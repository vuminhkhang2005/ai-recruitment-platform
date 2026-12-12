package com.talentbridge.backend.service;

import com.talentbridge.backend.dto.CandidateDtos.CvItem;
import com.talentbridge.backend.dto.CandidateDtos.SkillItem;
import com.talentbridge.backend.dto.MatchScoreDto;
import com.talentbridge.backend.entity.CandidateProfile;
import com.talentbridge.backend.entity.CandidateSkill;
import com.talentbridge.backend.entity.Cv;
import com.talentbridge.backend.entity.Skill;
import com.talentbridge.backend.exception.BadRequestException;
import com.talentbridge.backend.exception.ResourceNotFoundException;
import com.talentbridge.backend.repository.CandidateProfileRepository;
import com.talentbridge.backend.repository.CandidateSkillRepository;
import com.talentbridge.backend.repository.CvDocumentRepository;
import com.talentbridge.backend.repository.CvRepository;
import com.talentbridge.backend.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.DigestInputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CandidateService {

    private static final Set<String> ALLOWED_EXT = Set.of("pdf", "doc", "docx");
    private static final Set<String> PROFICIENCIES = Set.of("BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT");
    private static final long MAX_CV_BYTES = 5L * 1024 * 1024;
    private static final int MAX_ACTIVE_CVS_PER_CANDIDATE = 20;
    public static final String LOCAL_PREFIX = "local:";

    private final CandidateProfileRepository candidateProfileRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final SkillRepository skillRepository;
    private final CvRepository cvRepository;
    private final CvDocumentRepository cvDocumentRepository;
    private final MatchingService matchingService;

    @Value("${app.storage.dir:uploads}")
    private String storageDir;

    /** Returns the candidate profile for a user, creating an empty one if missing. */
    @Transactional
    public CandidateProfile requireProfile(Long userId) {
        return candidateProfileRepository.findByUserId(userId)
                .orElseGet(() -> candidateProfileRepository.save(CandidateProfile.builder()
                        .userId(userId)
                        .isOpenToWork(true)
                        .visibility("PUBLIC")
                        .build()));
    }

    // ---------------------------------------------------------------- skills

    @Transactional
    public List<SkillItem> getSkills(Long userId) {
        CandidateProfile profile = requireProfile(userId);
        return candidateSkillRepository.findByCandidateProfileId(profile.getId()).stream()
                .map(this::toSkillItem)
                .sorted(Comparator.comparing(SkillItem::getName, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    @Transactional
    public List<SkillItem> replaceSkills(Long userId, List<SkillItem> items) {
        CandidateProfile profile = requireProfile(userId);
        if (items != null && items.size() > 50) {
            throw new BadRequestException("Tối đa 50 kỹ năng");
        }
        candidateSkillRepository.deleteAllByCandidateProfileId(profile.getId());
        candidateSkillRepository.flush();

        Set<Long> seen = new HashSet<>();
        if (items != null) {
            for (SkillItem item : items) {
                if (item == null || !StringUtils.hasText(item.getName())) continue;
                String name = item.getName().trim();
                if (name.length() > 100) {
                    throw new BadRequestException("Tên kỹ năng quá dài: " + name);
                }
                Skill skill = skillRepository.findByNameIgnoreCase(name)
                        .orElseGet(() -> skillRepository.save(Skill.builder()
                                .name(name)
                                .slug(toSlug(name) + "-" + UUID.randomUUID().toString().substring(0, 6))
                                .category("OTHER")
                                .isActive(true)
                                .build()));
                if (!seen.add(skill.getId())) continue;

                String prof = item.getProficiency() != null ? item.getProficiency().toUpperCase() : "INTERMEDIATE";
                if (!PROFICIENCIES.contains(prof)) prof = "INTERMEDIATE";
                int years = item.getYearsExperience() != null ? Math.max(0, Math.min(item.getYearsExperience(), 40)) : 0;

                candidateSkillRepository.save(CandidateSkill.builder()
                        .candidateProfileId(profile.getId())
                        .skill(skill)
                        .proficiency(prof)
                        .yearsExperience(years)
                        .isVerified(false)
                        .build());
            }
        }
        return getSkills(userId);
    }

    // ---------------------------------------------------------------- match

    @Transactional
    public List<MatchScoreDto> matchScores(Long userId, List<Long> jobIds) {
        CandidateProfile profile = requireProfile(userId);
        List<Long> ids = jobIds == null ? List.of() : jobIds.stream().filter(Objects::nonNull).distinct().limit(200).toList();
        return new ArrayList<>(matchingService.computeForJobs(profile.getId(), ids).values());
    }

    // ---------------------------------------------------------------- CVs

    @Transactional
    public List<CvItem> listCvs(Long userId) {
        CandidateProfile profile = requireProfile(userId);
        Map<Long, Long> linkedDocByCvId = new HashMap<>();
        cvDocumentRepository.findByCandidateProfileIdAndDeletedAtIsNullOrderByUpdatedAtDescIdDesc(profile.getId())
                .forEach(doc -> {
                    if (doc.getLinkedCvId() != null) {
                        linkedDocByCvId.put(doc.getLinkedCvId(), doc.getId());
                    }
                });
        return cvRepository.findByCandidateProfileIdAndDeletedAtIsNullOrderByIsDefaultDescCreatedAtDesc(profile.getId())
                .stream()
                .map(cv -> toCvItem(cv, linkedDocByCvId.get(cv.getId())))
                .toList();
    }

    /**
     * Persists a backend-generated PDF (from Online CV Builder) to local storage and creates/updates its {@link Cv} row.
     */
    @Transactional
    public Cv upsertGeneratedCv(Long userId, Long existingCvId, String title, byte[] pdfBytes, boolean setAsDefault) {
        CandidateProfile profile = requireProfile(userId);
        if (pdfBytes == null || pdfBytes.length == 0) {
            throw new BadRequestException("Nội dung PDF tạo ra bị trống");
        }
        if (pdfBytes.length > MAX_CV_BYTES) {
            throw new BadRequestException("File CV PDF vượt quá giới hạn 5MB");
        }

        Cv existing = null;
        if (existingCvId != null) {
            existing = cvRepository.findByIdAndDeletedAtIsNull(existingCvId)
                    .filter(c -> c.getCandidateProfileId().equals(profile.getId()))
                    .orElse(null);
        }

        String uuid = existing != null ? existing.getUuid() : UUID.randomUUID().toString();
        String relative = "cvs/" + uuid + ".pdf";
        Path target = Paths.get(storageDir).toAbsolutePath().normalize().resolve(relative);
        String md5;
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, pdfBytes);
            MessageDigest digest = MessageDigest.getInstance("MD5");
            md5 = HexFormat.of().formatHex(digest.digest(pdfBytes));
        } catch (IOException | NoSuchAlgorithmException e) {
            throw new BadRequestException("Không thể lưu file CV PDF: " + e.getMessage());
        }

        String cleanTitle = StringUtils.hasText(title) ? title.trim() : "My TalentBridge CV";
        if (cleanTitle.length() > 150) cleanTitle = cleanTitle.substring(0, 150);
        String safeFileSlug = toSlug(cleanTitle);
        if (!StringUtils.hasText(safeFileSlug)) safeFileSlug = "talentbridge-cv";
        String fileName = (safeFileSlug.length() > 80 ? safeFileSlug.substring(0, 80) : safeFileSlug) + ".pdf";

        Cv saved;
        if (existing != null) {
            existing.setTitle(cleanTitle);
            existing.setFileUrl(LOCAL_PREFIX + relative);
            existing.setFileName(fileName);
            existing.setFileSizeBytes(pdfBytes.length);
            existing.setFileMd5(md5);
            existing.setParsingStatus("COMPLETED");
            existing.setUpdatedAt(LocalDateTime.now());
            saved = cvRepository.save(existing);
        } else {
            List<Cv> currentCvs = cvRepository.findByCandidateProfileIdAndDeletedAtIsNullOrderByIsDefaultDescCreatedAtDesc(profile.getId());
            boolean makeDefault = setAsDefault || currentCvs.stream().noneMatch(c -> Boolean.TRUE.equals(c.getIsDefault()));
            saved = cvRepository.save(Cv.builder()
                    .uuid(uuid)
                    .candidateProfileId(profile.getId())
                    .title(cleanTitle)
                    .fileUrl(LOCAL_PREFIX + relative)
                    .fileName(fileName)
                    .fileSizeBytes(pdfBytes.length)
                    .fileMd5(md5)
                    .parsingStatus("COMPLETED")
                    .isDefault(makeDefault)
                    .build());
        }

        if (setAsDefault) {
            setDefaultCv(userId, saved.getId());
            saved.setIsDefault(true);
        }
        return saved;
    }

    @Transactional
    public CvItem uploadCv(Long userId, MultipartFile file, String title) {
        CandidateProfile profile = requireProfile(userId);
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Vui lòng chọn file CV");
        }
        if (file.getSize() > MAX_CV_BYTES) {
            throw new BadRequestException("File CV tối đa 5MB");
        }
        List<Cv> existing = cvRepository.findByCandidateProfileIdAndDeletedAtIsNullOrderByIsDefaultDescCreatedAtDesc(profile.getId());
        if (existing.size() >= MAX_ACTIVE_CVS_PER_CANDIDATE) {
            throw new BadRequestException("Bạn đã đạt giới hạn tối đa " + MAX_ACTIVE_CVS_PER_CANDIDATE + " CV đang lưu. Vui lòng xóa bớt CV cũ.");
        }

        String rawName = Optional.ofNullable(file.getOriginalFilename()).orElse("cv.pdf");
        String baseName = Paths.get(rawName.replace('\\', '/')).getFileName().toString();
        String original = baseName.replaceAll("[\\r\\n\"\\\\/]+", "_").trim();
        if (original.isEmpty()) original = "cv.pdf";
        String ext = original.contains(".") ? original.substring(original.lastIndexOf('.') + 1).toLowerCase() : "";
        if (!ALLOWED_EXT.contains(ext)) {
            throw new BadRequestException("Chỉ chấp nhận file PDF, DOC hoặc DOCX");
        }

        byte[] rawBytes;
        try {
            rawBytes = file.getBytes();
        } catch (IOException e) {
            throw new BadRequestException("Không thể đọc nội dung file CV: " + e.getMessage());
        }
        validateCvMagicBytes(rawBytes, ext);

        String uuid = UUID.randomUUID().toString();
        String relative = "cvs/" + uuid + "." + ext;
        Path target = Paths.get(storageDir).toAbsolutePath().normalize().resolve(relative);
        String md5;
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, rawBytes);
            MessageDigest digest = MessageDigest.getInstance("MD5");
            md5 = HexFormat.of().formatHex(digest.digest(rawBytes));
        } catch (IOException | NoSuchAlgorithmException e) {
            throw new BadRequestException("Không thể lưu file CV: " + e.getMessage());
        }

        boolean makeDefault = existing.stream().noneMatch(c -> Boolean.TRUE.equals(c.getIsDefault()));

        String cleanTitle = StringUtils.hasText(title) ? title.trim() : original.replaceAll("\\.[^.]+$", "");
        if (cleanTitle.length() > 150) cleanTitle = cleanTitle.substring(0, 150);

        try {
            Cv cv = cvRepository.save(Cv.builder()
                    .uuid(uuid)
                    .candidateProfileId(profile.getId())
                    .title(cleanTitle)
                    .fileUrl(LOCAL_PREFIX + relative)
                    .fileName(original.length() > 255 ? original.substring(0, 255) : original)
                    .fileSizeBytes(rawBytes.length)
                    .fileMd5(md5)
                    .parsingStatus("PENDING")
                    .isDefault(makeDefault)
                    .build());
            return toCvItem(cv);
        } catch (RuntimeException ex) {
            try {
                Files.deleteIfExists(target);
            } catch (IOException ignored) {
                // Best-effort cleanup of orphan disk file on DB failure
            }
            throw ex;
        }
    }

    private static void validateCvMagicBytes(byte[] bytes, String ext) {
        if (bytes == null || bytes.length < 4) {
            throw new BadRequestException("File CV không hợp lệ hoặc bị hỏng");
        }
        if ("pdf".equals(ext)) {
            if (bytes.length < 5
                    || bytes[0] != '%' || bytes[1] != 'P' || bytes[2] != 'D' || bytes[3] != 'F' || bytes[4] != '-') {
                throw new BadRequestException("Nội dung file không đúng định dạng PDF hợp lệ");
            }
            return;
        }
        if ("doc".equals(ext)) {
            if (bytes.length < 8
                    || (bytes[0] & 0xFF) != 0xD0 || (bytes[1] & 0xFF) != 0xCF
                    || (bytes[2] & 0xFF) != 0x11 || (bytes[3] & 0xFF) != 0xE0
                    || (bytes[4] & 0xFF) != 0xA1 || (bytes[5] & 0xFF) != 0xB1
                    || (bytes[6] & 0xFF) != 0x1A || (bytes[7] & 0xFF) != 0xE1) {
                throw new BadRequestException("Nội dung file không đúng định dạng DOC hợp lệ");
            }
            return;
        }
        if ("docx".equals(ext)) {
            if (bytes[0] != 0x50 || bytes[1] != 0x4B || bytes[2] != 0x03 || bytes[3] != 0x04) {
                throw new BadRequestException("Nội dung file không đúng định dạng DOCX hợp lệ");
            }
            boolean hasDocumentXml = false;
            try (java.util.zip.ZipInputStream zis = new java.util.zip.ZipInputStream(new java.io.ByteArrayInputStream(bytes))) {
                java.util.zip.ZipEntry entry;
                int entries = 0;
                while ((entry = zis.getNextEntry()) != null) {
                    if (++entries > 100) {
                        throw new BadRequestException("File DOCX vượt quá số lượng thành phần cho phép");
                    }
                    if ("word/document.xml".equals(entry.getName())) {
                        hasDocumentXml = true;
                        break;
                    }
                }
            } catch (BadRequestException e) {
                throw e;
            } catch (IOException e) {
                throw new BadRequestException("File DOCX bị lỗi cấu trúc nén");
            }
            if (!hasDocumentXml) {
                throw new BadRequestException("Nội dung file không phải tài liệu Word DOCX hợp lệ");
            }
        }
    }

    @Transactional
    public List<CvItem> setDefaultCv(Long userId, Long cvId) {
        CandidateProfile profile = requireProfile(userId);
        Cv target = ownedCv(profile, cvId);
        for (Cv cv : cvRepository.findByCandidateProfileIdAndDeletedAtIsNullOrderByIsDefaultDescCreatedAtDesc(profile.getId())) {
            boolean shouldBeDefault = cv.getId().equals(target.getId());
            if (!Objects.equals(cv.getIsDefault(), shouldBeDefault)) {
                cv.setIsDefault(shouldBeDefault);
                cv.setUpdatedAt(LocalDateTime.now());
                cvRepository.save(cv);
            }
        }
        return listCvs(userId);
    }

    @Transactional
    public List<CvItem> deleteCv(Long userId, Long cvId) {
        CandidateProfile profile = requireProfile(userId);
        Cv cv = ownedCv(profile, cvId);
        cv.setDeletedAt(LocalDateTime.now());
        boolean wasDefault = Boolean.TRUE.equals(cv.getIsDefault());
        cv.setIsDefault(false);
        cvRepository.save(cv);
        if (wasDefault) {
            cvRepository.findByCandidateProfileIdAndDeletedAtIsNullOrderByIsDefaultDescCreatedAtDesc(profile.getId())
                    .stream().findFirst().ifPresent(next -> {
                        next.setIsDefault(true);
                        cvRepository.save(next);
                    });
        }
        return listCvs(userId);
    }

    /** Resolves a CV that the candidate may use to apply: the given one (if owned) or their default. */
    @Transactional
    public Cv resolveCvForApplication(CandidateProfile profile, Long requestedCvId) {
        if (requestedCvId != null) {
            return ownedCv(profile, requestedCvId);
        }
        return cvRepository.findByCandidateProfileIdAndDeletedAtIsNullOrderByIsDefaultDescCreatedAtDesc(profile.getId())
                .stream().findFirst()
                .orElseThrow(() -> new BadRequestException("Bạn cần tải lên CV trước khi ứng tuyển."));
    }

    public Path resolveLocalFile(Cv cv) {
        if (cv.getFileUrl() == null || !cv.getFileUrl().startsWith(LOCAL_PREFIX)) {
            return null;
        }
        Path base = Paths.get(storageDir).toAbsolutePath().normalize();
        Path p = base.resolve(cv.getFileUrl().substring(LOCAL_PREFIX.length())).normalize();
        return p.startsWith(base) && Files.exists(p) ? p : null;
    }

    private Cv ownedCv(CandidateProfile profile, Long cvId) {
        Cv cv = cvRepository.findByIdAndDeletedAtIsNull(cvId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy CV"));
        if (!cv.getCandidateProfileId().equals(profile.getId())) {
            throw new AccessDeniedException("CV không thuộc về bạn");
        }
        return cv;
    }

    private SkillItem toSkillItem(CandidateSkill cs) {
        return SkillItem.builder()
                .skillId(cs.getSkill().getId())
                .name(cs.getSkill().getName())
                .proficiency(cs.getProficiency())
                .yearsExperience(cs.getYearsExperience())
                .build();
    }

    public CvItem toCvItem(Cv cv) {
        return toCvItem(cv, null);
    }

    public CvItem toCvItem(Cv cv, Long builderDocumentId) {
        return CvItem.builder()
                .id(cv.getId())
                .title(cv.getTitle())
                .fileName(cv.getFileName())
                .fileSizeBytes(cv.getFileSizeBytes())
                .isDefault(cv.getIsDefault())
                .downloadable(cv.getFileUrl() != null && cv.getFileUrl().startsWith(LOCAL_PREFIX))
                .builderDocumentId(builderDocumentId)
                .createdAt(cv.getCreatedAt())
                .build();
    }

    private static String toSlug(String input) {
        String n = Normalizer.normalize(input.trim().replaceAll("\\s+", "-"), Normalizer.Form.NFD);
        return n.replaceAll("[^\\w-]", "").toLowerCase(Locale.ENGLISH);
    }
}
