-- ============================================================================
-- V7: VIP / Pro Subscription Plans, Billing History & Priority Spotlight Boost
-- Supports both Employers (Featured Companies & Priority Homepage Jobs)
-- and Candidates (Highlighted VIP/Pro Profiles in Talent Pool & Applicants).
-- ============================================================================

CREATE TABLE subscription_plans (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    target_role VARCHAR(20) NOT NULL,               -- RECRUITER | CANDIDATE
    tier VARCHAR(20) NOT NULL,                      -- FREE | PRO | VIP
    name_vi VARCHAR(120) NOT NULL,
    name_en VARCHAR(120) NOT NULL,
    tagline_vi VARCHAR(255) NOT NULL,
    tagline_en VARCHAR(255) NOT NULL,
    price_monthly DECIMAL(12, 2) NOT NULL DEFAULT 0,
    currency VARCHAR(10) NOT NULL DEFAULT 'VND',
    duration_days INT NOT NULL DEFAULT 30,
    max_featured_jobs INT NOT NULL DEFAULT 0,
    company_spotlight BOOLEAN NOT NULL DEFAULT FALSE,
    profile_boost BOOLEAN NOT NULL DEFAULT FALSE,
    priority_weight INT NOT NULL DEFAULT 0,
    badge_label VARCHAR(40) NOT NULL DEFAULT '',
    features_vi JSON NOT NULL,
    features_en JSON NOT NULL,
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sub_plans_role_active (target_role, is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE user_subscriptions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    uuid VARCHAR(36) NOT NULL UNIQUE,
    user_id BIGINT UNSIGNED NOT NULL,
    company_id BIGINT UNSIGNED NULL,
    plan_id BIGINT UNSIGNED NOT NULL,
    plan_code VARCHAR(50) NOT NULL,
    target_role VARCHAR(20) NOT NULL,               -- RECRUITER | CANDIDATE
    tier VARCHAR(20) NOT NULL,                      -- FREE | PRO | VIP
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',   -- ACTIVE | CANCELLED | EXPIRED
    billing_cycle VARCHAR(20) NOT NULL DEFAULT 'MONTHLY', -- MONTHLY | QUARTERLY | YEARLY
    amount_paid DECIMAL(12, 2) NOT NULL DEFAULT 0,
    currency VARCHAR(10) NOT NULL DEFAULT 'VND',
    payment_method VARCHAR(30) NOT NULL DEFAULT 'VNPAY_QR',
    transaction_ref VARCHAR(80) NOT NULL UNIQUE,
    starts_at DATETIME NOT NULL,
    ends_at DATETIME NOT NULL,
    auto_renew BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_sub_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_user_sub_company FOREIGN KEY (company_id) REFERENCES companies(id),
    CONSTRAINT fk_user_sub_plan FOREIGN KEY (plan_id) REFERENCES subscription_plans(id),
    INDEX idx_user_sub_user_status (user_id, status),
    INDEX idx_user_sub_company_status (company_id, status),
    INDEX idx_user_sub_ends_at (ends_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Denormalized boost & priority columns for fast, index-backed ranking queries
ALTER TABLE companies
    ADD COLUMN plan_tier VARCHAR(20) NOT NULL DEFAULT 'FREE',
    ADD COLUMN featured_until DATETIME NULL,
    ADD COLUMN priority_weight INT NOT NULL DEFAULT 0;

CREATE INDEX idx_companies_priority ON companies (priority_weight DESC, id ASC);

ALTER TABLE jobs
    ADD COLUMN is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN featured_until DATETIME NULL,
    ADD COLUMN priority_weight INT NOT NULL DEFAULT 0;

CREATE INDEX idx_jobs_priority_created ON jobs (priority_weight DESC, created_at DESC);

ALTER TABLE candidate_profiles
    ADD COLUMN plan_tier VARCHAR(20) NOT NULL DEFAULT 'FREE',
    ADD COLUMN featured_until DATETIME NULL,
    ADD COLUMN priority_weight INT NOT NULL DEFAULT 0;

CREATE INDEX idx_candidate_profiles_priority ON candidate_profiles (priority_weight DESC, id DESC);

-- ============================================================================
-- Seed 6 Official Plans (3 Employer Plans + 3 Candidate Plans, Bilingual VI/EN)
-- ============================================================================

INSERT INTO subscription_plans
    (code, target_role, tier, name_vi, name_en, tagline_vi, tagline_en, price_monthly, currency, duration_days, max_featured_jobs, company_spotlight, profile_boost, priority_weight, badge_label, features_vi, features_en, is_popular, is_active, sort_order)
VALUES
    -- EMPLOYER PLANS
    (
        'EMPLOYER_FREE', 'RECRUITER', 'FREE',
        'Doanh nghiệp Cơ bản', 'Employer Starter',
        'Khởi đầu tuyển dụng miễn phí với đầy đủ quy trình ATS chuẩn.',
        'Start hiring for free with full ATS pipeline management.',
        0, 'VND', 30, 0, FALSE, FALSE, 0, '',
        JSON_ARRAY(
            'Đăng tin tuyển dụng tiêu chuẩn miễn phí',
            'Quản lý ứng viên theo phễu ATS 5 vòng',
            'Lên lịch phỏng vấn & nhắn tin trực tiếp với ứng viên',
            'Hiển thị công ty theo thứ tự tiêu chuẩn'
        ),
        JSON_ARRAY(
            'Free standard job postings',
            'Full 5-stage ATS candidate pipeline',
            'Interview scheduling & direct candidate chat',
            'Standard company & job listing placement'
        ),
        FALSE, TRUE, 1
    ),
    (
        'EMPLOYER_PRO', 'RECRUITER', 'PRO',
        'Doanh nghiệp Pro', 'Employer Pro',
        'Làm nổi bật thương hiệu tuyển dụng và ưu tiên tin trên Trang chủ & Tìm việc.',
        'Stand out with a PRO company badge and homepage priority placement.',
        1990000, 'VND', 30, 3, TRUE, FALSE, 10, 'PRO',
        JSON_ARRAY(
            'Huy hiệu PRO nổi bật trên hồ sơ công ty & mọi tin tuyển dụng',
            'Ưu tiên hiển thị công ty tại mục Top công ty trên Trang chủ',
            'Đẩy nổi bật tối đa 3 tin tuyển dụng (Spotlight) lên nhóm đầu',
            'Tăng độ nhận diện thương hiệu trên trang Tìm kiếm việc làm'
        ),
        JSON_ARRAY(
            'PRO badge on company profile & all job cards',
            'Priority placement in Homepage Top Hiring Companies',
            'Spotlight boost for up to 3 active job postings',
            'Enhanced visibility across search results'
        ),
        TRUE, TRUE, 2
    ),
    (
        'EMPLOYER_VIP', 'RECRUITER', 'VIP',
        'Doanh nghiệp VIP Partner', 'Employer VIP Partner',
        'Vị trí dẫn đầu Trang chủ, huy hiệu VIP vàng kim & tối đa 10 tin Spotlight.',
        'Top Homepage showcase, golden VIP Partner badge & up to 10 Spotlight jobs.',
        4990000, 'VND', 30, 10, TRUE, FALSE, 20, 'VIP Partner',
        JSON_ARRAY(
            'Ưu tiên TOP ĐẦU Trang chủ tại cả Việc làm nổi bật & Top công ty',
            'Huy hiệu VIP Partner vàng kim kèm viền nổi bật cao cấp',
            'Đẩy nổi bật tối đa 10 tin tuyển dụng (Spotlight) ưu tiên cao nhất',
            'Tất cả tin tuyển dụng của công ty đều được ưu tiên xếp hạng tìm kiếm'
        ),
        JSON_ARRAY(
            'Top Homepage priority in both Featured Jobs & Top Companies',
            'Golden VIP Partner badge with premium card highlight',
            'Spotlight boost for up to 10 active job postings at top rank',
            'All company job listings receive priority search ranking'
        ),
        FALSE, TRUE, 3
    ),

    -- CANDIDATE PLANS
    (
        'CANDIDATE_FREE', 'CANDIDATE', 'FREE',
        'Ứng viên Cơ bản', 'Candidate Starter',
        'Tìm việc đa ngành, tạo CV chuẩn ATS và ứng tuyển hoàn toàn miễn phí.',
        'Search jobs, build ATS resumes, and apply unlimited for free.',
        0, 'VND', 30, 0, FALSE, FALSE, 0, '',
        JSON_ARRAY(
            'Ứng tuyển không giới hạn việc làm đa lĩnh vực',
            'Trình tạo CV Online (8 mẫu Việt/Anh) & xuất PDF miễn phí',
            'Đối chiếu điểm phù hợp CV & JD bằng AI',
            'Hiển thị hồ sơ ở mức tiêu chuẩn với nhà tuyển dụng'
        ),
        JSON_ARRAY(
            'Unlimited applications across all industries',
            'Online CV Builder (8 VI/EN templates) & free PDF export',
            'AI CV-to-JD match analysis & recommendations',
            'Standard profile visibility to recruiters'
        ),
        FALSE, TRUE, 1
    ),
    (
        'CANDIDATE_PRO', 'CANDIDATE', 'PRO',
        'Ứng viên Pro', 'Candidate Pro',
        'Gắn huy hiệu PRO nổi bật và đẩy hồ sơ lên nhóm ưu tiên trong mắt HR.',
        'Highlight your profile with a PRO badge and boosted recruiter visibility.',
        149000, 'VND', 30, 0, FALSE, TRUE, 10, 'PRO',
        JSON_ARRAY(
            'Huy hiệu Ứng viên PRO nổi bật trên hồ sơ & mọi đơn ứng tuyển',
            'Ưu tiên hiển thị hồ sơ cao hơn trong Săn nhân tài (Talent Pool)',
            'Nổi bật trong danh sách ứng viên khi Nhà tuyển dụng duyệt CV',
            'Tăng tỷ lệ được nhà tuyển dụng chủ động mời phỏng vấn'
        ),
        JSON_ARRAY(
            'Highlighted PRO badge on your profile & submitted applications',
            'Boosted placement in Recruiter Talent Pool search',
            'Standout card highlight in employer applicant pipelines',
            'Higher chance of proactive recruiter interview invitations'
        ),
        TRUE, TRUE, 2
    ),
    (
        'CANDIDATE_VIP', 'CANDIDATE', 'VIP',
        'Ứng viên VIP', 'Candidate VIP',
        'Hồ sơ dẫn đầu danh sách săn nhân tài & nổi bật vàng kim trước mọi nhà tuyển dụng.',
        'Top-tier golden VIP highlight at the front of Talent Pool & applicant queues.',
        299000, 'VND', 30, 0, FALSE, TRUE, 20, 'VIP',
        JSON_ARRAY(
            'Ưu tiên TOP ĐẦU trong Săn nhân tài (Talent Pool) & Danh sách ứng tuyển',
            'Huy hiệu Ứng viên VIP vàng kim kèm khung viền cao cấp nổi bật',
            'Cộng điểm ưu tiên hiển thị hàng đầu khi HR lọc ứng viên theo AI',
            'Gây ấn tượng chuyên nghiệp ngay từ cái nhìn đầu tiên của nhà tuyển dụng'
        ),
        JSON_ARRAY(
            'Top priority placement in Talent Pool & Employer Applicant lists',
            'Golden VIP badge with premium highlighted profile frame',
            'Maximum visibility boost during AI recruiter candidate sourcing',
            'Instant standout impression on every job application'
        ),
        FALSE, TRUE, 3
    );

-- ============================================================================
-- Realistic Initial Showcase Subscriptions
-- Keep FPT Software (id=1) & nguyenvanan.it@gmail.com (user_id=12) on FREE
-- so demo accounts can immediately test live upgrading!
-- ============================================================================

-- 1. VIP Companies: VNG Corporation (id=2) & Techcombank (id=11)
UPDATE companies
SET plan_tier = 'VIP', featured_until = DATE_ADD(NOW(), INTERVAL 45 DAY), priority_weight = 20
WHERE id IN (2, 11) AND deleted_at IS NULL;

-- 2. PRO Companies: MoMo (id=5) & Shopee Vietnam (id=12)
UPDATE companies
SET plan_tier = 'PRO', featured_until = DATE_ADD(NOW(), INTERVAL 30 DAY), priority_weight = 10
WHERE id IN (5, 12) AND deleted_at IS NULL;

-- Give base priority weight to active jobs of VIP/PRO companies
UPDATE jobs j
JOIN companies c ON c.id = j.company_id
SET j.priority_weight = CASE c.plan_tier
    WHEN 'VIP' THEN 10
    WHEN 'PRO' THEN 5
    ELSE 0
END
WHERE j.deleted_at IS NULL AND c.plan_tier IN ('VIP', 'PRO');

-- Spotlight top 2 published jobs of VNG Corporation (company_id=2)
UPDATE jobs
SET is_featured = TRUE, featured_until = DATE_ADD(NOW(), INTERVAL 45 DAY), priority_weight = 30
WHERE id IN (
    SELECT id FROM (
        SELECT id FROM jobs
        WHERE company_id = 2 AND status = 'PUBLISHED' AND deleted_at IS NULL
        ORDER BY created_at DESC LIMIT 2
    ) t
);

-- Spotlight top 1 published job of Techcombank (company_id=11)
UPDATE jobs
SET is_featured = TRUE, featured_until = DATE_ADD(NOW(), INTERVAL 45 DAY), priority_weight = 30
WHERE id IN (
    SELECT id FROM (
        SELECT id FROM jobs
        WHERE company_id = 11 AND status = 'PUBLISHED' AND deleted_at IS NULL
        ORDER BY created_at DESC LIMIT 1
    ) t
);

-- Spotlight top 1 published job of MoMo (company_id=5) & Shopee Vietnam (company_id=12)
UPDATE jobs
SET is_featured = TRUE, featured_until = DATE_ADD(NOW(), INTERVAL 30 DAY), priority_weight = 20
WHERE id IN (
    SELECT id FROM (
        SELECT id FROM jobs
        WHERE company_id = 5 AND status = 'PUBLISHED' AND deleted_at IS NULL
        ORDER BY created_at DESC LIMIT 1
    ) t1
) OR id IN (
    SELECT id FROM (
        SELECT id FROM jobs
        WHERE company_id = 12 AND status = 'PUBLISHED' AND deleted_at IS NULL
        ORDER BY created_at DESC LIMIT 1
    ) t2
);

-- Insert active subscription records for seeded VIP/PRO employers (where recruiter exists)
INSERT INTO user_subscriptions (uuid, user_id, company_id, plan_id, plan_code, target_role, tier, status, billing_cycle, amount_paid, currency, payment_method, transaction_ref, starts_at, ends_at, auto_renew)
SELECT UUID(), rp.user_id, rp.company_id, sp.id, sp.code, 'RECRUITER', 'VIP', 'ACTIVE', 'QUARTERLY', 13473000, 'VND', 'BANK_TRANSFER', CONCAT('TB-VIP-SEED-C', rp.company_id), NOW(), DATE_ADD(NOW(), INTERVAL 45 DAY), TRUE
FROM recruiter_profiles rp
JOIN subscription_plans sp ON sp.code = 'EMPLOYER_VIP'
WHERE rp.company_id = 2
LIMIT 1;

INSERT INTO user_subscriptions (uuid, user_id, company_id, plan_id, plan_code, target_role, tier, status, billing_cycle, amount_paid, currency, payment_method, transaction_ref, starts_at, ends_at, auto_renew)
SELECT UUID(), rp.user_id, rp.company_id, sp.id, sp.code, 'RECRUITER', 'PRO', 'ACTIVE', 'MONTHLY', 1990000, 'VND', 'VNPAY_QR', CONCAT('TB-PRO-SEED-C', rp.company_id), NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), TRUE
FROM recruiter_profiles rp
JOIN subscription_plans sp ON sp.code = 'EMPLOYER_PRO'
WHERE rp.company_id = 5
LIMIT 1;

-- 3. Seed 1 VIP Candidate (tranthibich.dev@gmail.com) & 1 PRO Candidate (lehoangnam.cs@gmail.com)
UPDATE candidate_profiles cp
JOIN users u ON u.id = cp.user_id
SET cp.plan_tier = 'VIP', cp.featured_until = DATE_ADD(NOW(), INTERVAL 30 DAY), cp.priority_weight = 20
WHERE u.email = 'tranthibich.dev@gmail.com';

UPDATE candidate_profiles cp
JOIN users u ON u.id = cp.user_id
SET cp.plan_tier = 'PRO', cp.featured_until = DATE_ADD(NOW(), INTERVAL 30 DAY), cp.priority_weight = 10
WHERE u.email = 'lehoangnam.cs@gmail.com';

INSERT INTO user_subscriptions (uuid, user_id, company_id, plan_id, plan_code, target_role, tier, status, billing_cycle, amount_paid, currency, payment_method, transaction_ref, starts_at, ends_at, auto_renew)
SELECT UUID(), u.id, NULL, sp.id, sp.code, 'CANDIDATE', 'VIP', 'ACTIVE', 'MONTHLY', 299000, 'VND', 'MOMO', 'TB-CVIP-SEED-13', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), TRUE
FROM users u
JOIN subscription_plans sp ON sp.code = 'CANDIDATE_VIP'
WHERE u.email = 'tranthibich.dev@gmail.com'
LIMIT 1;

INSERT INTO user_subscriptions (uuid, user_id, company_id, plan_id, plan_code, target_role, tier, status, billing_cycle, amount_paid, currency, payment_method, transaction_ref, starts_at, ends_at, auto_renew)
SELECT UUID(), u.id, NULL, sp.id, sp.code, 'CANDIDATE', 'PRO', 'ACTIVE', 'MONTHLY', 149000, 'VND', 'VNPAY_QR', 'TB-CPRO-SEED-14', NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), TRUE
FROM users u
JOIN subscription_plans sp ON sp.code = 'CANDIDATE_PRO'
WHERE u.email = 'lehoangnam.cs@gmail.com'
LIMIT 1;
