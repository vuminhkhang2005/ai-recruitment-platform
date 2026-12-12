SET NAMES utf8mb4;

-- ==============================================================================
-- V5: Multi-Industry Database Expansion & Fresh Job Lifecycle Refresh
--  1. Purge automated Playwright/QA test junk jobs & orphan test applications
--  2. Refresh published_at, created_at, and future deadlines on all active jobs
--  3. Seed 30+ multi-industry domain skills (Finance, Audit, FMCG, Logistics,
--     Manufacturing, Healthcare, Education, Architecture, Retail, Hospitality)
--  4. Seed 12 major multi-sector enterprises (with full logo_url + banner_url)
--     + dedicated company recruiter accounts
--  5. Seed 48 diverse, fresh jobs across 10 career domains + job_skills mappings
--  6. Seed 8 non-IT Open-to-Work Talent Pool candidates + verified company reviews
-- ==============================================================================

-- 1. Purge automated QA test junk jobs (QA Phase D / QA Real Flow)
DELETE FROM interview_evaluations
WHERE interview_id IN (
    SELECT i.id FROM interviews i
    JOIN job_applications ja ON ja.id = i.application_id
    JOIN jobs j ON j.id = ja.job_id
    WHERE j.title LIKE 'QA Phase D%' OR j.title LIKE 'QA Real Flow%'
);

DELETE FROM interview_panelists
WHERE interview_id IN (
    SELECT i.id FROM interviews i
    JOIN job_applications ja ON ja.id = i.application_id
    JOIN jobs j ON j.id = ja.job_id
    WHERE j.title LIKE 'QA Phase D%' OR j.title LIKE 'QA Real Flow%'
);

DELETE FROM interviews
WHERE application_id IN (
    SELECT ja.id FROM job_applications ja
    JOIN jobs j ON j.id = ja.job_id
    WHERE j.title LIKE 'QA Phase D%' OR j.title LIKE 'QA Real Flow%'
);

DELETE FROM application_messages
WHERE application_id IN (
    SELECT ja.id FROM job_applications ja
    JOIN jobs j ON j.id = ja.job_id
    WHERE j.title LIKE 'QA Phase D%' OR j.title LIKE 'QA Real Flow%'
);

DELETE FROM application_notes
WHERE application_id IN (
    SELECT ja.id FROM job_applications ja
    JOIN jobs j ON j.id = ja.job_id
    WHERE j.title LIKE 'QA Phase D%' OR j.title LIKE 'QA Real Flow%'
);

DELETE FROM application_stage_histories
WHERE application_id IN (
    SELECT ja.id FROM job_applications ja
    JOIN jobs j ON j.id = ja.job_id
    WHERE j.title LIKE 'QA Phase D%' OR j.title LIKE 'QA Real Flow%'
);

DELETE FROM job_applications
WHERE job_id IN (
    SELECT id FROM (
        SELECT id FROM jobs WHERE title LIKE 'QA Phase D%' OR title LIKE 'QA Real Flow%'
    ) AS tmp_qa_jobs
);

DELETE FROM job_skills
WHERE job_id IN (
    SELECT id FROM (
        SELECT id FROM jobs WHERE title LIKE 'QA Phase D%' OR title LIKE 'QA Real Flow%'
    ) AS tmp_qa_jobs2
);

DELETE FROM jobs
WHERE title LIKE 'QA Phase D%' OR title LIKE 'QA Real Flow%';

-- 2. Refresh ALL existing PUBLISHED jobs so none are stale or expired
UPDATE jobs
SET
    published_at = DATE_SUB(DATE_SUB(UTC_TIMESTAMP(), INTERVAL ((id * 5) % 10) DAY), INTERVAL (((id * 3) % 18) + 2) HOUR),
    created_at   = DATE_SUB(DATE_SUB(UTC_TIMESTAMP(), INTERVAL ((id * 5) % 10) DAY), INTERVAL (((id * 3) % 18) + 2) HOUR),
    deadline     = DATE_ADD(UTC_TIMESTAMP(), INTERVAL (5 + ((id * 7) % 38)) DAY)
WHERE status = 'PUBLISHED' AND deleted_at IS NULL;

-- 3. Multi-Industry Standardized Skills
INSERT IGNORE INTO skills (name, slug, category, description, is_active) VALUES
('Financial Accounting', 'financial-accounting', 'OTHER', 'VAS/IFRS general ledger, financial reporting, and cost accounting', TRUE),
('Financial Auditing', 'financial-auditing', 'OTHER', 'External & internal audit, IFRS assurance, ACCA/CPA standards', TRUE),
('Corporate Tax', 'corporate-tax', 'OTHER', 'CIT, VAT, PIT compliance, tax advisory, and transfer pricing', TRUE),
('FP&A', 'fpa-financial-planning', 'OTHER', 'Financial planning, budgeting, forecasting, and variance analysis', TRUE),
('Credit Appraisal', 'credit-appraisal', 'OTHER', 'Corporate & SME credit risk assessment and financial modeling', TRUE),
('Wealth Management', 'wealth-management', 'OTHER', 'Priority banking, investment advisory, and portfolio management', TRUE),
('B2B Sales', 'b2b-sales', 'SOFT_SKILL', 'Enterprise solution selling, pipeline management, and contract negotiation', TRUE),
('Key Account Management', 'key-account-management', 'SOFT_SKILL', 'Strategic partner retention, joint business planning, and GMV growth', TRUE),
('Real Estate Sales', 'real-estate-sales', 'OTHER', 'Luxury residential & commercial property consulting and leasing', TRUE),
('Retail Operations', 'retail-operations', 'METHODOLOGY', 'Flagship store operations, visual merchandising, and POS KPI management', TRUE),
('Digital Marketing', 'digital-marketing', 'OTHER', 'Performance ads, SEO/SEM, social media, and omnichannel growth', TRUE),
('Brand Management', 'brand-management', 'OTHER', 'Brand positioning, integrated marketing campaigns (IMC), and P&L ownership', TRUE),
('Trade Marketing', 'trade-marketing', 'OTHER', 'In-store activation, shopper marketing, POSM, and channel promotions', TRUE),
('E-commerce Operations', 'ecommerce-operations', 'OTHER', 'Marketplace store growth, mega-campaign planning, and livestream commerce', TRUE),
('CRM & Loyalty', 'crm-loyalty', 'OTHER', 'Customer lifecycle segmentation, retention campaigns, and loyalty programs', TRUE),
('Supply Chain Management', 'supply-chain-management', 'METHODOLOGY', 'Demand planning, S&OP, inventory optimization, and distribution', TRUE),
('Import-Export & Customs', 'import-export-customs', 'OTHER', 'Incoterms, VNACCS/VCIS customs clearance, C/O, and international shipping', TRUE),
('Warehouse & WMS', 'warehouse-wms', 'OTHER', 'Cold-chain & fulfillment center management, WMS, and 5S safety', TRUE),
('Procurement', 'procurement', 'OTHER', 'Strategic sourcing, vendor negotiation, and BOM cost optimization', TRUE),
('Manufacturing QA/QC', 'manufacturing-qa-qc', 'TESTING', 'ISO 9001, IATF 16949, Six Sigma, Kaizen, and production line quality control', TRUE),
('Industrial Automation (PLC)', 'industrial-automation-plc', 'OTHER', 'PLC Siemens/Mitsubishi, SCADA, robotics, and preventive maintenance', TRUE),
('Clinical Pharmacy', 'clinical-pharmacy', 'OTHER', 'Hospital clinical pharmacology, prescription review, and GPP/JCI safety', TRUE),
('Hospital Operations', 'hospital-operations', 'METHODOLOGY', 'Patient experience management, JCI healthcare standards, and clinic coordination', TRUE),
('Biomedical Engineering', 'biomedical-engineering', 'OTHER', 'Diagnostic imaging, ICU medical equipment calibration, and maintenance', TRUE),
('IELTS & TESOL', 'ielts-tesol', 'OTHER', 'Academic English instruction, IELTS 8.0+, TESOL/CELTA pedagogy', TRUE),
('Curriculum Design', 'curriculum-design', 'METHODOLOGY', 'Instructional design, EdTech learning pathways, and academic assessment', TRUE),
('Architectural Design', 'architectural-design', 'OTHER', 'AutoCAD, Revit BIM, master planning, and high-rise architectural design', TRUE),
('3D Product Design', '3d-product-design', 'OTHER', 'Rhino/MatrixGold 3D modeling, industrial & luxury jewelry craftsmanship', TRUE),
('Compensation & Benefits (C&B)', 'compensation-benefits-cb', 'OTHER', 'Payroll administration, PIT/social insurance, labor law, and total rewards', TRUE),
('F&B Operations', 'fb-operations', 'METHODOLOGY', 'Multi-unit restaurant management, HACCP food safety, COGS, and service SOPs', TRUE),
('Customer Experience', 'customer-experience', 'SOFT_SKILL', 'High-touch client care, SLA resolution, CSAT/NPS improvement', TRUE);

-- 4. Seed 12 Major Multi-Industry Companies (Full Logos & Cover Banners)
INSERT IGNORE INTO companies (uuid, name, slug, logo_url, banner_url, website, industry, company_size, tax_code, description, address, city, verification_status) VALUES
('c5000001-1111-4444-8888-000000000011', 'Techcombank', 'techcombank', '/logos/techcombank-icon.png', '/companies/techcombank-hq.jpg', 'https://techcombank.com', 'Banking & Financial Services', '10,000+', '0100230800', 'One of Vietnam''s largest joint-stock commercial banks leading financial transformation across corporate banking, wealth management, risk analytics, and digital retail banking.', '6 Quang Trung, Hoan Kiem District', 'Ha Noi', 'VERIFIED'),
('c5000002-1111-4444-8888-000000000012', 'Shopee Vietnam', 'shopee-vietnam', '/logos/shopee.svg', '/companies/shopee-hq.jpg', 'https://careers.shopee.vn', 'E-commerce & Retail', '5,000-10,000', '0106773786', 'Southeast Asia and Vietnam''s #1 e-commerce platform connecting millions of consumers, brands, and sellers through mega-campaigns, Shopee Mall, Shopee Live, and SPX Express logistics.', 'Saigon Centre Tower 2, 67 Le Loi, District 1', 'Ho Chi Minh City', 'VERIFIED'),
('c5000003-1111-4444-8888-000000000013', 'Grab Vietnam', 'grab-vietnam', '/logos/grab.svg', '/companies/grab-hq.jpg', 'https://grab.careers', 'Mobility, Delivery & Super-App', '1,000-5,000', '0312650437', 'Leading everyday super-app empowering economic empowerment across Vietnam through ride-hailing, GrabFood culinary delivery, GrabExpress logistics, and merchant financial growth.', 'Mapletree Business Centre, 1060 Nguyen Van Linh, District 7', 'Ho Chi Minh City', 'VERIFIED'),
('c5000004-1111-4444-8888-000000000014', 'VinFast', 'vinfast-auto', '/logos/vingroup.svg', '/companies/landmark81-vinai.jpg', 'https://vinfastauto.com', 'Automotive & EV Manufacturing', '10,000+', '0107894416', 'Global smart electric vehicle manufacturer operating a state-of-the-art 335-hectare automated manufacturing complex in Hai Phong and nationwide EV showroom & service networks.', 'Cat Hai Island Economic Zone, Cat Hai District', 'Hai Phong', 'VERIFIED'),
('c5000005-1111-4444-8888-000000000015', 'Unilever Vietnam', 'unilever-vietnam', '/logos/unilever.svg', '/companies/unilever-hq.jpg', 'https://www.unilever.com.vn', 'FMCG & Consumer Goods', '1,000-5,000', '0300762150', 'Vietnam''s most admired FMCG employer behind household icons OMO, Dove, Sunsilk, Knorr, and Clear, pioneering brand marketing, modern trade, and sustainable green supply chains.', '156 Nguyen Luong Bang, Phu My Hung, District 7', 'Ho Chi Minh City', 'VERIFIED'),
('c5000006-1111-4444-8888-000000000016', 'PwC Vietnam', 'pwc-vietnam', '/logos/pwc.svg', '/companies/pwc-hq.jpg', 'https://www.pwc.com/vn', 'Auditing, Tax & Advisory', '1,000-5,000', '0301451162', 'Big Four global professional services firm delivering statutory financial assurance, international corporate tax advisory, M&A deals due diligence, and ESG consulting.', 'Saigon Tower, 29 Le Duan, Ben Nghe, District 1', 'Ho Chi Minh City', 'VERIFIED'),
('c5000007-1111-4444-8888-000000000017', 'Vinhomes', 'vinhomes-jsc', '/logos/vinhomes.svg', '/companies/vinhomes-hq.jpg', 'https://vinhomes.vn', 'Real Estate & Architecture', '10,000+', '0102671977', 'Vietnam''s premier integrated urban real estate developer designing, building, and operating world-class smart townships, luxury residences, and commercial landmarks nationwide.', 'Symphony Office Building, Vinhomes Riverside, Long Bien', 'Ha Noi', 'VERIFIED'),
('c5000008-1111-4444-8888-000000000018', 'Gemadept Logistics', 'gemadept-logistics', '/logos/gemadept.svg', '/companies/gemadept-hq.jpg', 'https://www.gemadept.com.vn', 'Logistics, Port & Supply Chain', '5,000-10,000', '0301116791', 'Pioneer in Vietnam''s integrated port operation and smart contract logistics ecosystem, operating Gemalink Deep-Sea Port, cold-chain distribution hubs, and air/sea freight networks.', '6 Le Thanh Ton, Ben Nghe Ward, District 1', 'Ho Chi Minh City', 'VERIFIED'),
('c5000009-1111-4444-8888-000000000019', 'Vinmec Healthcare System', 'vinmec-healthcare', '/logos/vinmec.svg', '/companies/vinmec-hq.jpg', 'https://www.vinmec.com', 'Healthcare, Hospital & Pharma', '5,000-10,000', '0106050554', 'JCI-accredited international academic healthcare system operating 7 general hospitals and specialized oncology, cardiology, and clinical pharmacy centers across Vietnam.', '458 Minh Khai, Times City, Hai Ba Trung District', 'Ha Noi', 'VERIFIED'),
('c5000010-1111-4444-8888-000000000020', 'VUS - Vietnam USA Society English', 'vus-english', '/logos/vus.svg', '/companies/vus-hq.jpg', 'https://vus.edu.vn', 'Education & Training', '1,000-5,000', '0304416288', 'NEAS-accredited English education leader with 80+ campuses nationwide, empowering over 2.7 million Vietnamese learners through IELTS, Kids/Teens English, and EdTech programs.', '189 Nguyen Thi Minh Khai, District 1', 'Ho Chi Minh City', 'VERIFIED'),
('c5000011-1111-4444-8888-000000000021', 'PNJ (Phu Nhuan Jewelry)', 'pnj-jewelry', '/logos/pnj.svg', '/companies/pnj-hq.jpg', 'https://www.pnj.com.vn', 'Luxury Retail & Design', '5,000-10,000', '0300521758', 'Asia''s leading fine jewelry manufacturer and luxury lifestyle retailer operating 400+ flagship boutiques nationwide with world-class 3D jewelry design and craftsmanship studios.', '170E Phan Dang Luu, Phu Nhuan District', 'Ho Chi Minh City', 'VERIFIED'),
('c5000012-1111-4444-8888-000000000022', 'Golden Gate Restaurant Group', 'golden-gate-group', '/logos/goldengate.svg', '/companies/goldengate-hq.jpg', 'https://ggg.com.vn', 'Hospitality & F&B', '10,000+', '0102721191', 'Vietnam''s #1 multi-brand restaurant and culinary hospitality group operating 500+ restaurants across 40+ provinces including Gogi House, Manwah, Kichi-Kichi, Sumo Yakiniku, and iSushi.', '60 Giang Van Minh, Doi Can, Ba Dinh District', 'Ha Noi', 'VERIFIED');

-- 5. Seed Dedicated Company Admin Recruiter Users & Profiles
INSERT IGNORE INTO users (uuid, email, password_hash, full_name, phone, status, is_email_verified) VALUES
('u5000001-2222-4444-9999-000000000011', 'hr.techcombank@techcombank.com.vn', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000011', 'Nguyễn Phương Thảo', '0903110011', 'ACTIVE', TRUE),
('u5000002-2222-4444-9999-000000000012', 'talent.shopee@shopee.vn', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000012', 'Trần Khánh Linh', '0903110012', 'ACTIVE', TRUE),
('u5000003-2222-4444-9999-000000000013', 'careers.grab@grab.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000013', 'Lê Minh Khôi', '0903110013', 'ACTIVE', TRUE),
('u5000004-2222-4444-9999-000000000014', 'hr.vinfast@vinfastauto.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000014', 'Phạm Quốc Hưng', '0903110014', 'ACTIVE', TRUE),
('u5000005-2222-4444-9999-000000000015', 'careers.unilever@unilever.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000015', 'Võ Ngọc Trâm', '0903110015', 'ACTIVE', TRUE),
('u5000006-2222-4444-9999-000000000016', 'talent.pwc@pwc.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000016', 'Đặng Tuấn Anh', '0903110016', 'ACTIVE', TRUE),
('u5000007-2222-4444-9999-000000000017', 'hr.vinhomes@vinhomes.vn', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000017', 'Hoàng Thu Trang', '0903110017', 'ACTIVE', TRUE),
('u5000008-2222-4444-9999-000000000018', 'careers.gemadept@gemadept.com.vn', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000018', 'Phan Gia Huy', '0903110018', 'ACTIVE', TRUE),
('u5000009-2222-4444-9999-000000000019', 'tuyendung.vinmec@vinmec.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000019', 'Bùi Thanh Hà', '0903110019', 'ACTIVE', TRUE),
('u5000010-2222-4444-9999-000000000020', 'hr.vus@vus.edu.vn', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000020', 'Đỗ Minh Châu', '0903110020', 'ACTIVE', TRUE),
('u5000011-2222-4444-9999-000000000021', 'tuyendung.pnj@pnj.com.vn', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000021', 'Lý Bảo Ngọc', '0903110021', 'ACTIVE', TRUE),
('u5000012-2222-4444-9999-000000000022', 'hr.goldengate@ggg.com.vn', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000022', 'Vũ Đức Mạnh', '0903110022', 'ACTIVE', TRUE);

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
CROSS JOIN roles r
WHERE r.name = 'ROLE_RECRUITER'
  AND u.email IN (
    'hr.techcombank@techcombank.com.vn',
    'talent.shopee@shopee.vn',
    'careers.grab@grab.com',
    'hr.vinfast@vinfastauto.com',
    'careers.unilever@unilever.com',
    'talent.pwc@pwc.com',
    'hr.vinhomes@vinhomes.vn',
    'careers.gemadept@gemadept.com.vn',
    'tuyendung.vinmec@vinmec.com',
    'hr.vus@vus.edu.vn',
    'tuyendung.pnj@pnj.com.vn',
    'hr.goldengate@ggg.com.vn'
  );

INSERT IGNORE INTO recruiter_profiles (user_id, company_id, job_title, team_role, is_company_admin)
SELECT u.id, c.id, 'Head of Talent Acquisition', 'ADMIN', TRUE
FROM users u JOIN companies c ON (
    (u.email = 'hr.techcombank@techcombank.com.vn' AND c.slug = 'techcombank') OR
    (u.email = 'talent.shopee@shopee.vn' AND c.slug = 'shopee-vietnam') OR
    (u.email = 'careers.grab@grab.com' AND c.slug = 'grab-vietnam') OR
    (u.email = 'hr.vinfast@vinfastauto.com' AND c.slug = 'vinfast-auto') OR
    (u.email = 'careers.unilever@unilever.com' AND c.slug = 'unilever-vietnam') OR
    (u.email = 'talent.pwc@pwc.com' AND c.slug = 'pwc-vietnam') OR
    (u.email = 'hr.vinhomes@vinhomes.vn' AND c.slug = 'vinhomes-jsc') OR
    (u.email = 'careers.gemadept@gemadept.com.vn' AND c.slug = 'gemadept-logistics') OR
    (u.email = 'tuyendung.vinmec@vinmec.com' AND c.slug = 'vinmec-healthcare') OR
    (u.email = 'hr.vus@vus.edu.vn' AND c.slug = 'vus-english') OR
    (u.email = 'tuyendung.pnj@pnj.com.vn' AND c.slug = 'pnj-jewelry') OR
    (u.email = 'hr.goldengate@ggg.com.vn' AND c.slug = 'golden-gate-group')
);

-- ==============================================================================
-- 6. Seed 48 Fresh Multi-Domain Jobs Across 12 Enterprises (4 Jobs / Company)
-- ==============================================================================

-- 6.1 Techcombank (Banking & Financial Services)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000101-3333-4444-8888-000000000101', c.id, rp.id,
    'Senior Corporate Relationship Manager (SME & Enterprise Banking)',
    'senior-corporate-relationship-manager-tcb',
    '• Manage and grow a strategic portfolio of mid-market and corporate banking clients in Northern Vietnam.\n• Structure tailored credit facilities, working capital loans, trade finance (L/C, guarantees), and cash management solutions.\n• Partner with Credit Appraisal, Treasury, and Transaction Banking teams to maximize client wallet share and maintain high asset quality.',
    '• Bachelor''s or Master''s degree in Finance, Banking, Economics, or Business Administration.\n• 4+ years of corporate or SME relationship management experience at reputable commercial banks.\n• Strong command of corporate financial statement analysis, credit structuring, and B2B negotiation.',
    '• Competitive base salary (32 - 55M VND) + quarterly portfolio performance incentives (up to 6 months'' bonus).\n• Preferential staff mortgage & lending rates plus Techcombank Care premium family insurance.\n• Clear fast-track leadership pathway to Corporate Banking Center Director.',
    'FULL_TIME', 'SENIOR', 32000000, 55000000, 'VND', FALSE, 'Ha Noi', '6 Quang Trung, Hoan Kiem District, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 28 DAY), 184, 6, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'techcombank' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000102-3333-4444-8888-000000000102', c.id, rp.id,
    'Financial Planning & Analysis (FP&A) Specialist',
    'financial-planning-analysis-fpa-specialist-tcb',
    '• Lead monthly rolling forecasts, annual operating budgets, and business unit P&L performance reviews.\n• Build dynamic financial models evaluating NIM, cost-to-income ratio (CIR), and strategic capital allocation.\n• Prepare executive management decks and actionable variance insights for the CFO and Finance Leadership Team.',
    '• Degree in Corporate Finance, Accounting, Economics, or Actuarial Science; CFA / ACCA / CPA is a major advantage.\n• 2-4 years of hands-on experience in FP&A, management accounting, or Big4 financial advisory.\n• Advanced Excel modeling, SQL/Power BI dashboarding, and strong business storytelling in English and Vietnamese.',
    '• Attractive package (24 - 38M VND) + 13th-month salary and annual performance bonus.\n• Full sponsorship for CFA / ACCA examinations and annual paid study leave.\n• Hybrid work flexibility at Techcombank''s Grade-A Saigon Marina / Lim Tower office.',
    'HYBRID', 'MIDDLE', 24000000, 38000000, 'VND', FALSE, 'Ho Chi Minh City', 'Lim Tower 3, 29A Nguyen Dinh Chieu, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 5 DAY), 215, 9, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 18 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 18 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'techcombank' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000103-3333-4444-8888-000000000103', c.id, rp.id,
    'Priority Wealth Management Advisor',
    'priority-wealth-management-advisor-tcb',
    '• Provide holistic wealth preservation and investment advisory for affluent Techcombank Inspire & Priority clients.\n• Advise on diversified portfolios spanning bonds, mutual funds, bancassurance, term deposits, and FX products.\n• Host exclusive wealth seminars and build long-term trusted relationships with high-net-worth individuals (HNWIs).',
    '• Bachelor''s degree in Banking, Finance, Securities, or Business.\n• At least 1-3 years of experience in Priority Banking, Wealth Management, Securities Brokerage, or Premier Relationship Management.\n• Polished presentation skills, client-centric mindset, and strong ethics.',
    '• Guaranteed monthly income (18 - 35M VND) + uncapped wealth advisory commission.\n• World-class wealth certification program co-developed with international financial institutions.',
    'FULL_TIME', 'JUNIOR', 18000000, 35000000, 'VND', FALSE, 'Ho Chi Minh City', '23 Le Duan, Ben Nghe, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 22 DAY), 142, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'techcombank' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000104-3333-4444-8888-000000000104', c.id, rp.id,
    'Credit Appraisal & Risk Management Officer',
    'credit-appraisal-risk-management-officer-tcb',
    '• Independently evaluate corporate & SME credit proposals, cash-flow sustainability, collateral valuation, and industry risks.\n• Formulate objective credit risk recommendations and covenant conditions in alignment with Basel III and State Bank regulations.\n• Conduct periodic portfolio stress-testing and early-warning credit monitoring.',
    '• Bachelor''s degree in Banking, Corporate Finance, Auditing, or Risk Management.\n• 2+ years of experience in credit appraisal, credit underwriting, or financial audit.\n• Sharp analytical thinking, deep understanding of VAS financial statements, and high integrity.',
    '• Monthly salary 20 - 32M VND + comprehensive banking benefits and 16 days paid annual leave.\n• Structured risk governance career path.',
    'FULL_TIME', 'MIDDLE', 20000000, 32000000, 'VND', FALSE, 'Ha Noi', '6 Quang Trung, Hoan Kiem District, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 31 DAY), 119, 4, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'techcombank' LIMIT 1;

-- 6.2 Shopee Vietnam (E-commerce & Retail)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000105-3333-4444-8888-000000000105', c.id, rp.id,
    'Key Account Manager – Shopee Mall (Health & Beauty)',
    'key-account-manager-shopee-mall-health-beauty',
    '• Own end-to-end GMV growth, joint business plans (JBP), and assortment strategy for top international FMCG & Cosmetics brands on Shopee Mall.\n• Negotiate exclusive mega-campaign deals (11.11, 12.12, Brand Super Day), voucher co-funding, and Shopee Ads investments.\n• Analyze funnel metrics (traffic, CR%, AOV, retention) to unlock category market share.',
    '• Bachelor''s degree in Business, Marketing, Foreign Trade, or Economics.\n• 3+ years in E-commerce Key Account Management, FMCG Brand/Trade Marketing, or Modern Trade.\n• Strong commercial acumen, Excel/data proficiency, and stakeholder negotiation skills.',
    '• Competitive salary (25 - 40M VND) + mega-campaign bonuses and annual equity/performance rewards.\n• Daily pantry snacks, wellness allowance, and dynamic Saigon Centre Grade-A office.',
    'FULL_TIME', 'MIDDLE', 25000000, 40000000, 'VND', FALSE, 'Ho Chi Minh City', 'Saigon Centre Tower 2, 67 Le Loi, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 19 DAY), 268, 11, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 6 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 6 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'shopee-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000106-3333-4444-8888-000000000106', c.id, rp.id,
    'Shopee Live & Creator Campaign Marketing Specialist',
    'shopee-live-creator-campaign-marketing-specialist',
    '• Plan and execute high-impact livestream shopping marathons, KOL/KOC affiliate partnerships, and Shopee Video viral campaigns.\n• Coordinate studio production schedules, exclusive flash-sale mechanics, and real-time livestream GMV optimization.\n• Track creator ROI, engagement metrics, and buyer acquisition efficiency.',
    '• 1-3 years of experience in social commerce, livestream operations, influencer marketing, or digital entertainment agencies.\n• Creative mindset, strong grasp of TikTok/Shopee Live trends, and data-driven execution.\n• Ability to thrive in fast-paced mega-sale environments.',
    '• Salary 15 - 24M VND + campaign bonuses and premium private healthcare insurance.\n• Energetic young culture with mentorship from regional e-commerce leaders.',
    'FULL_TIME', 'JUNIOR', 15000000, 24000000, 'VND', FALSE, 'Ho Chi Minh City', 'Saigon Centre Tower 2, 67 Le Loi, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 4 DAY), 310, 14, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 12 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 12 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'shopee-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000107-3333-4444-8888-000000000107', c.id, rp.id,
    'E-commerce Seller Incubation & Growth Associate',
    'ecommerce-seller-incubation-growth-associate-shopee',
    '• Onboard and coach emerging SME sellers in Northern Vietnam to scale their storefronts during their first 90 days on Shopee.\n• Guide merchants on SEO product listings, promotional tools, flash sales, and fulfillment SLA compliance.\n• Gather seller feedback to streamline platform onboarding workflows.',
    '• Fresh graduates or candidates with up to 1.5 years of experience in e-commerce, sales support, customer success, or business operations.\n• Good Excel skills, proactive communication, and enthusiasm for digital retail.',
    '• Starting salary 11 - 16M VND + 13th-month bonus and structured e-commerce bootcamp training.\n• Capital Place Grade-A office in Ba Dinh, Ha Noi.',
    'FULL_TIME', 'FRESHER', 11000000, 16000000, 'VND', FALSE, 'Ha Noi', 'Capital Place, 29 Lieu Giai, Ba Dinh District, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 26 DAY), 195, 8, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'shopee-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000108-3333-4444-8888-000000000108', c.id, rp.id,
    'Cross-Border Supply Chain & SPX Fulfillment Coordinator',
    'cross-border-supply-chain-spx-fulfillment-shopee',
    '• Monitor end-to-end cross-border parcel linehaul, customs clearance lead-times, and SPX Express sorting hub throughput.\n• Forecast peak-campaign warehouse capacity and coordinate 3PL carrier SLA performance.\n• Drive continuous improvement projects reducing delivery transit times and damaged-parcel rates.',
    '• Bachelor''s degree in Supply Chain, Logistics, Industrial Engineering, or International Business.\n• 2+ years in e-commerce fulfillment, express delivery, freight forwarding, or warehouse operations.\n• Proficient in Excel/SQL data analysis and Bilingual English-Vietnamese communication.',
    '• Competitive package (18 - 28M VND) + performance bonuses and full health coverage for employee & dependents.',
    'FULL_TIME', 'MIDDLE', 18000000, 28000000, 'VND', FALSE, 'Ho Chi Minh City', 'Saigon Centre Tower 2, 67 Le Loi, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 34 DAY), 137, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'shopee-vietnam' LIMIT 1;

-- 6.3 Grab Vietnam (Mobility, Delivery & Super-App)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000109-3333-4444-8888-000000000109', c.id, rp.id,
    'Merchant Partnership Executive (GrabFood & GrabMart)',
    'merchant-partnership-executive-grabfood',
    '• Acquire high-demand local F&B chains, restaurants, and specialty grocers onto the GrabFood & GrabMart ecosystem.\n• Consult restaurant owners on menu engineering, co-funded promo mechanics, and delivery radius optimization.\n• Manage smooth merchant onboarding, POS tablet activation, and first-month order growth.',
    '• 1-3 years of B2B field sales, F&B account management, HORECA sales, or e-commerce merchant acquisition.\n• Energetic negotiator with strong relationship-building skills and familiarity with HCMC''s F&B scene.',
    '• Salary 15 - 25M VND (base + monthly sales incentives) + Grab transport/food allowances.\n• GrabFlex flexible benefits wallet for wellness, travel, and learning.',
    'FULL_TIME', 'JUNIOR', 15000000, 25000000, 'VND', FALSE, 'Ho Chi Minh City', 'Mapletree Business Centre, 1060 Nguyen Van Linh, District 7, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 21 DAY), 178, 7, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 9 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 9 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'grab-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000110-3333-4444-8888-000000000110', c.id, rp.id,
    'Central Region City Operations & Mobility Manager',
    'central-region-city-operations-mobility-manager-grab',
    '• Lead Grab''s 2-wheel and 4-wheel mobility marketplace balance, driver-partner engagement, and tourism partnerships across Da Nang & Central Vietnam.\n• Analyze real-time supply-demand heatmaps, airport pickup operations, and driver incentive structures.\n• Represent Grab with local transport authorities and tourism boards.',
    '• 5+ years in operations management, strategy consulting, ride-hailing/logistics, or regional business leadership.\n• Strong P&L ownership, quantitative analytical skills, and team leadership.',
    '• Executive compensation (35 - 52M VND) + RSU stock grants, GrabFlex benefits, and regional travel allowance.',
    'FULL_TIME', 'SENIOR', 35000000, 52000000, 'VND', FALSE, 'Da Nang', ' Indochina Riverside Tower, 74 Bach Dang, Hai Chau, Da Nang',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 29 DAY), 124, 4, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'grab-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000111-3333-4444-8888-000000000111', c.id, rp.id,
    'Integrated Brand & Consumer Marketing Lead',
    'integrated-brand-consumer-marketing-lead-grab',
    '• Spearhead 360-degree brand campaigns strengthening everyday consumer love for GrabUnlimited, GrabFood, and GrabCar.\n• Direct creative agencies, media buying partners, and OOH/digital storytelling tailored to Vietnamese urban commuters.\n• Measure brand health lift, top-of-mind awareness, and monthly transacting users (MTU).',
    '• 5+ years of brand management or integrated marketing leadership in consumer tech, FMCG, or leading creative agencies.\n• Proven track record launching nationwide viral campaigns with measurable commercial impact.\n• Fluent English and Vietnamese.',
    '• Attractive package (38 - 58M VND) + RSU equity, hybrid work schedule, and regional APAC collaboration.',
    'HYBRID', 'SENIOR', 38000000, 58000000, 'VND', FALSE, 'Ho Chi Minh City', 'Mapletree Business Centre, 1060 Nguyen Van Linh, District 7, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 17 DAY), 163, 6, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'grab-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000112-3333-4444-8888-000000000112', c.id, rp.id,
    'Customer Experience & Trust Safety Specialist',
    'customer-experience-trust-safety-specialist-grab',
    '• Handle escalated rider, eater, and driver-partner support inquiries via omnichannel CRM (Zendesk) with empathy and precision.\n• Investigate safety/incident reports and coordinate rapid resolutions within strict SLA targets.\n• Surface recurring app UX or operational pain points to Product & City Ops teams.',
    '• Bachelor''s/College degree; freshers with strong service mindset or 1+ year in customer care, aviation/hospitality, or BPO.\n• Calm under pressure, clear written & spoken communication, and willingness to work rotational shifts if needed.',
    '• Income 10 - 15M VND + shift allowances, Grab credits, and full insurance from probation.',
    'FULL_TIME', 'FRESHER', 10000000, 15000000, 'VND', FALSE, 'Ho Chi Minh City', 'Mapletree Business Centre, 1060 Nguyen Van Linh, District 7, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 25 DAY), 148, 9, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'grab-vietnam' LIMIT 1;

-- 6.4 VinFast (Automotive & EV Manufacturing)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000113-3333-4444-8888-000000000113', c.id, rp.id,
    'Automotive Manufacturing Quality Assurance (QA/QC) Engineer',
    'automotive-manufacturing-qa-qc-engineer-vinfast',
    '• Oversee incoming supplier part quality (IQC), in-process EV assembly quality gates (IPQC), and final vehicle inspection.\n• Lead root-cause analysis (8D, 5-Why, FMEA, PPAP) and drive supplier corrective actions under IATF 16949 automotive standards.\n• Collaborate with Battery Pack, Body-in-White, and General Assembly engineering teams.',
    '• Bachelor''s degree in Mechanical, Automotive, Mechatronics, or Industrial Engineering.\n• 2-5 years of QA/QC engineering experience in automotive, electronics, or precision manufacturing plants.\n• Solid knowledge of IATF 16949, ISO 9001, SPC, MSA, and technical blueprint reading.',
    '• Competitive salary (22 - 35M VND) + free daily shuttle bus / modern VinFast staff dormitory & meals in Hai Phong.\n• Vingroup ecosystem healthcare (Vinmec), housing discounts, and EV ownership incentives.',
    'FULL_TIME', 'MIDDLE', 22000000, 35000000, 'VND', FALSE, 'Hai Phong', 'Cat Hai Island Manufacturing Complex, Hai Phong',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 6 DAY), 192, 7, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 8 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 8 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinfast-auto' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000114-3333-4444-8888-000000000114', c.id, rp.id,
    'Senior Industrial Automation & Robotics PLC Engineer',
    'senior-industrial-automation-robotics-plc-vinfast',
    '• Program, commission, and optimize ABB/KUKA welding robots, Siemens TIA Portal PLCs, and SCADA systems across EV body & paint shops.\n• Lead predictive maintenance initiatives to maintain >98.5% Overall Equipment Effectiveness (OEE).\n• Train line maintenance technicians and standardize automation safety interlocks.',
    '• Degree in Automation, Electrical-Electronics, or Mechatronics Engineering.\n• 4+ years of hands-on experience with Siemens S7-1500/Rockwell PLCs, industrial robotics, HMI/SCADA, and servo drives.\n• Strong troubleshooting skills in high-volume automated factories.',
    '• High compensation (30 - 48M VND) + relocation package, 13th-month bonus, and Vinmec VIP healthcare.',
    'FULL_TIME', 'SENIOR', 30000000, 48000000, 'VND', FALSE, 'Hai Phong', 'Cat Hai Island Manufacturing Complex, Hai Phong',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 DAY), 156, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinfast-auto' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000115-3333-4444-8888-000000000115', c.id, rp.id,
    'Global Automotive Procurement & Strategic Sourcing Specialist',
    'global-automotive-procurement-sourcing-vinfast',
    '• Source global Tier-1 & Tier-2 automotive electronics, battery components, and interior modules across APAC, Europe, and North America.\n• Run RFQ tenders, should-cost BOM modeling, annual price-down negotiations, and long-term supply agreements.\n• Mitigate supply chain disruptions in coordination with Production Planning and R&D.',
    '• Bachelor''s degree in Supply Chain, International Trade, Engineering, or Finance.\n• 3+ years in direct material procurement or strategic sourcing within manufacturing/automotive/electronics.\n• Fluent English negotiation skills and SAP MM experience.',
    '• Salary 24 - 38M VND + annual performance bonus and international supplier business travel opportunities.',
    'FULL_TIME', 'MIDDLE', 24000000, 38000000, 'VND', FALSE, 'Ha Noi', 'Symphony Tower, Vinhomes Riverside, Long Bien, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 24 DAY), 134, 4, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinfast-auto' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000116-3333-4444-8888-000000000116', c.id, rp.id,
    'EV Showroom Sales & Mobility Consultant',
    'ev-showroom-sales-mobility-consultant-vinfast',
    '• Welcome customers at flagship VinFast showrooms, consult on smart EV models (VF 5, VF 6, VF 7, VF 8, VF 9), battery policies, and charging ecosystems.\n• Organize test-drive experiences, auto financing/leasing packages, and vehicle handover ceremonies.\n• Build referrals and long-term EV owner community satisfaction.',
    '• Passion for automobiles and green mobility; 1+ year in automotive sales, real estate, banking, or premium retail.\n• Presentable appearance, persuasive communication, and valid B2 driving license preferred.',
    '• Guaranteed base + high per-vehicle commission (total income 14 - 30M+ VND) + professional EV product training.',
    'FULL_TIME', 'JUNIOR', 14000000, 30000000, 'VND', FALSE, 'Ho Chi Minh City', 'Landmark 81 Flagship Showroom, Binh Thanh District, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 20 DAY), 209, 10, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinfast-auto' LIMIT 1;

-- 6.5 Unilever Vietnam (FMCG & Consumer Goods)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000117-3333-4444-8888-000000000117', c.id, rp.id,
    'Assistant Brand Manager – Beauty & Wellbeing',
    'assistant-brand-manager-beauty-wellbeing-unilever',
    '• Co-lead brand equity, new product innovation (NPD) launches, and P&L growth for leading personal care brands in Vietnam.\n• Translate NielsenIQ & Kantar consumer insights into winning IMC campaigns across TV, digital, social commerce, and in-store retail.\n• Partner cross-functionally with R&D, Supply Chain, Finance, and Customer Development.',
    '• Bachelor''s degree with strong academic record; 2-4 years in FMCG Brand Management, Consumer Marketing, or Strategic Creative Planning.\n• Sharp analytical grasp of market share data (Nielsen/Kantar), brand P&L, and fluent business English.',
    '• Top-tier MNC package (28 - 45M VND) + 13th-month & performance bonus, hybrid working, and global Unilever learning academy.',
    'HYBRID', 'MIDDLE', 28000000, 45000000, 'VND', FALSE, 'Ho Chi Minh City', 'Home Campus, 156 Nguyen Luong Bang, District 7, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 18 DAY), 289, 12, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'unilever-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000118-3333-4444-8888-000000000118', c.id, rp.id,
    'Customer Marketing & Modern Trade Shopper Executive',
    'customer-marketing-modern-trade-shopper-unilever',
    '• Develop category captaincy plans, seasonal shopper activations, and planogram execution across nationwide supermarkets & hypermarkets (AEON, WinMart, Co.opmart).\n• Manage trade promotion budgets (TTS), ROI evaluation, and new SKU listing launches.\n• Collaborate closely with Key Account Sales and Brand teams.',
    '• 1.5 - 3 years of experience in Trade Marketing, Shopper Marketing, or Modern Trade Key Accounts in FMCG/Retail.\n• Strong commercial numeracy, presentation skills, and shopper behavior understanding.',
    '• Salary 18 - 26M VND + MNC healthcare for family, wellness gym on campus, and free Unilever product hampers.',
    'FULL_TIME', 'JUNIOR', 18000000, 26000000, 'VND', FALSE, 'Ho Chi Minh City', 'Home Campus, 156 Nguyen Luong Bang, District 7, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 27 DAY), 174, 6, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'unilever-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000119-3333-4444-8888-000000000119', c.id, rp.id,
    'Demand Planning & S&OP Supply Chain Analyst',
    'demand-planning-sop-supply-chain-analyst-unilever',
    '• Own 18-month rolling SKU demand forecasts utilizing AI statistical models and promotional uplift assumptions.\n• Facilitate monthly Sales & Operations Planning (S&OP) consensus meetings to optimize forecast accuracy (FA%), Case Fill Rate, and inventory days.\n• Coordinate closely with Cu Chi / Binh Duong manufacturing sites and distribution centers.',
    '• Degree in Supply Chain, Industrial Engineering, Mathematics, or Economics.\n• 2+ years in Demand/Supply Planning, Inventory Control, or S&OP within FMCG, Pharma, or Retail.\n• Proficient in SAP APO/IBP, Power BI, and advanced Excel.',
    '• Salary 22 - 34M VND + daily shuttle bus from HCMC, lunch, and multinational supply chain career rotation.',
    'FULL_TIME', 'MIDDLE', 22000000, 34000000, 'VND', FALSE, 'Binh Duong', 'VSIP 1 Distribution & Logistics Hub, Thuan An, Binh Duong',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 33 DAY), 141, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'unilever-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000120-3333-4444-8888-000000000120', c.id, rp.id,
    'Unilever Future Leaders Programme (UFLP) – Commercial & Marketing Trainee',
    'uflp-commercial-marketing-management-trainee-unilever',
    '• Accelerated 24-month Management Trainee rotation designed to develop tomorrow''s FMCG Business Leaders.\n• Rotate across Brand Marketing, Customer Development (Field & E-commerce Sales), and Regional APAC project stints.\n• Receive direct executive mentorship from Unilever Vietnam Vice Presidents.',
    '• Final-year students or fresh graduates (< 2 years work experience) across any discipline with GPA >= 7.5/10 or 3.0/4.0.\n• Demonstrated student leadership, competition achievements, strong business English, and growth mindset.',
    '• Industry-leading Management Trainee salary (15 - 20M VND) + fast-track promotion to Manager upon graduation.',
    'FULL_TIME', 'FRESHER', 15000000, 20000000, 'VND', FALSE, 'Ho Chi Minh City', 'Home Campus, 156 Nguyen Luong Bang, District 7, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 5 DAY), 412, 19, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 14 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 14 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'unilever-vietnam' LIMIT 1;

-- 6.6 PwC Vietnam (Auditing, Tax & Advisory)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000121-3333-4444-8888-000000000121', c.id, rp.id,
    'Senior Financial Audit Associate (Assurance Services)',
    'senior-financial-audit-associate-pwc-vietnam',
    '• Lead on-site audit engagement teams performing statutory VAS and IFRS financial statement audits for FDI multinationals and listed Vietnamese corporations.\n• Assess internal controls, audit risk areas, revenue recognition, and complex consolidation workpapers.\n• Coach junior audit associates and present audit findings directly to client CFOs and Audit Committees.',
    '• Bachelor''s degree in Auditing, Accounting, or Corporate Finance; active progress or completion of ACCA / CPA Australia / VACPA.\n• 3-5 years of external financial audit experience (Big 4 or top-tier international audit firm preferred).\n• Excellent English & Vietnamese report writing.',
    '• Competitive Big 4 package (28 - 45M VND) + overtime pay/time-in-lieu, exam sponsorship, and international secondment opportunities.',
    'FULL_TIME', 'SENIOR', 28000000, 45000000, 'VND', FALSE, 'Ho Chi Minh City', 'Saigon Tower, 29 Le Duan, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 23 DAY), 198, 7, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 7 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 7 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'pwc-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000122-3333-4444-8888-000000000122', c.id, rp.id,
    'Corporate Tax & Transfer Pricing Consultant',
    'corporate-tax-transfer-pricing-consultant-pwc',
    '• Advise multinational investors on Vietnamese Corporate Income Tax (CIT), VAT, Withholding Tax (FCT), and Decree 132 Transfer Pricing documentation.\n• Assist clients during tax health-check reviews, tax authority audits, and cross-border M&A structuring.\n• Research evolving global Pillar Two minimum tax and Vietnam tax incentives.',
    '• Degree in Tax, Accounting, Finance, Economic Law, or International Business.\n• 2-4 years in tax consulting, transfer pricing, or in-house MNC tax compliance.\n• Strong analytical writing in both English and Vietnamese.',
    '• Salary 22 - 35M VND + full ACCA/CTA sponsorship, hybrid work flexibility, and premium medical insurance.',
    'HYBRID', 'MIDDLE', 22000000, 35000000, 'VND', FALSE, 'Ha Noi', 'Keangnam Hanoi Landmark Tower, Nam Tu Liem, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 27 DAY), 152, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'pwc-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000123-3333-4444-8888-000000000123', c.id, rp.id,
    'Deals Advisory – M&A Financial Due Diligence Analyst',
    'deals-advisory-ma-due-diligence-analyst-pwc',
    '• Perform buy-side and sell-side financial due diligence (Quality of Earnings, Normalized Working Capital, Net Debt) on landmark M&A transactions in healthcare, retail, and manufacturing.\n• Build financial databooks and support valuation modeling alongside PwC Deals Directors.',
    '• 1-3 years of experience in Big 4 Audit, Transaction Services, Investment Banking, or Private Equity.\n• Strong accounting fundamentals, financial modeling, and CFA/ACCA candidacy.',
    '• Package 18 - 28M VND + deal completion bonuses and world-class M&A advisory exposure.',
    'FULL_TIME', 'JUNIOR', 18000000, 28000000, 'VND', FALSE, 'Ho Chi Minh City', 'Saigon Tower, 29 Le Duan, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 21 DAY), 186, 8, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'pwc-vietnam' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000124-3333-4444-8888-000000000124', c.id, rp.id,
    'Audit & Assurance Intern (Winter/Spring Intake)',
    'audit-assurance-intern-pwc-vietnam',
    '• Join real client audit engagements alongside experienced PwC Seniors and Managers.\n• Perform cash/bank confirmations, vouching, fixed-asset testing, and financial statement tie-outs.\n• Top performers receive direct Return Offers to join as Associate upon graduation.',
    '• Final-year university students majoring in Auditing, Accounting, Finance, or Economics available full-time for 3-4 months.\n• Good command of English, Excel proficiency, and eagerness to learn.',
    '• Monthly internship allowance (7 - 10M VND) + client travel/meal allowances and intensive Big 4 audit bootcamp.',
    'INTERNSHIP', 'INTERN', 7000000, 10000000, 'VND', FALSE, 'Ho Chi Minh City', 'Saigon Tower, 29 Le Duan, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 DAY), 342, 16, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'pwc-vietnam' LIMIT 1;

-- 6.7 Vinhomes (Real Estate & Architecture)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000125-3333-4444-8888-000000000125', c.id, rp.id,
    'Senior Architectural & Masterplan Design Lead',
    'senior-architectural-masterplan-design-lead-vinhomes',
    '• Direct architectural concept design, BIM Revit coordination, and international design consultancy reviews (SOM, Gensler, Atkins) for large-scale smart urban townships and luxury high-rises.\n• Ensure optimal GFA/NSA efficiency, green building compliance, and Vietnam building codes.',
    '• Bachelor''s or Master''s degree in Architecture or Urban Planning; Practicing Architect Certificate preferred.\n• 5+ years designing high-rise residential, mixed-use commercial towers, or masterplans using AutoCAD, Revit BIM, and SketchUp.\n• Strong English communication for coordinating international design firms.',
    '• Attractive compensation (35 - 60M VND) + project milestone bonuses, Vinmec healthcare, and Vingroup housing privileges.',
    'FULL_TIME', 'SENIOR', 35000000, 60000000, 'VND', FALSE, 'Ha Noi', 'Symphony Office Building, Vinhomes Riverside, Long Bien, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 29 DAY), 167, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 11 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 11 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinhomes-jsc' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000126-3333-4444-8888-000000000126', c.id, rp.id,
    'Luxury Real Estate Property Consultant',
    'luxury-real-estate-property-consultant-vinhomes',
    '• Consult affluent domestic and foreign investors on flagship Vinhomes Ocean Park, Smart City, and Royal Island residences & villas.\n• Conduct private gallery tours, financial mortgage advisory, and SPA contract signing procedures.\n• Cultivate VIP investor portfolios through high-trust relationship management.',
    '• 1+ year in primary real estate sales, priority banking, luxury automotive, or high-ticket B2C consulting.\n• Polished demeanor, persuasive presentation skills, and strong customer service orientation.',
    '• Fixed base salary + marketing allowance + high direct developer commission (15 - 45M+ VND average monthly earnings).',
    'FULL_TIME', 'JUNIOR', 15000000, 45000000, 'VND', FALSE, 'Ha Noi', 'Ocean Park Sales Gallery, Gia Lam, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 19 DAY), 221, 9, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinhomes-jsc' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000127-3333-4444-8888-000000000127', c.id, rp.id,
    'Commercial Leasing & Retail Podium Manager',
    'commercial-leasing-retail-podium-manager-vinhomes',
    '• Plan tenant mix strategy and negotiate commercial leases with international fashion, F&B, entertainment, and lifestyle anchor brands across Vinhomes Grand Park commercial podiums.\n• Manage occupancy targets (>95%), rental yield optimization, and tenant fit-out handovers.',
    '• 3+ years in shopping mall leasing, commercial real estate brokerage (CBRE, Savills, JLL), or retail chain expansion.\n• Strong network of retail/F&B brands in Vietnam and fluent commercial English.',
    '• Package 25 - 40M VND + quarterly leasing commission and full Vingroup employee benefits.',
    'FULL_TIME', 'MIDDLE', 25000000, 40000000, 'VND', FALSE, 'Ho Chi Minh City', 'Vinhomes Grand Park, Thu Duc City, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 32 DAY), 139, 4, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinhomes-jsc' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000128-3333-4444-8888-000000000128', c.id, rp.id,
    'Residential Property Operations & 5-Star Concierge Supervisor',
    'residential-property-operations-concierge-vinhomes',
    '• Supervise daily 5-star residential building operations, concierge desk standards, landscape/security vendor SLAs, and resident community events.\n• Resolve resident feedback promptly via the Vinhomes Resident App to maintain >96% CSAT.',
    '• Degree in Hospitality Management, Real Estate Management, or Business Administration.\n• 2+ years in luxury hotel front-office/guest relations or high-end apartment property management (Savills/PMC/Vinhomes).',
    '• Salary 18 - 26M VND + meal allowance, uniform, 13th-month bonus, and Vinmec healthcare.',
    'FULL_TIME', 'MIDDLE', 18000000, 26000000, 'VND', FALSE, 'Ha Noi', 'Vinhomes Metropolis, 29 Lieu Giai, Ba Dinh, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 26 DAY), 128, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinhomes-jsc' LIMIT 1;

-- 6.8 Gemadept Logistics (Logistics, Port & Supply Chain)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000129-3333-4444-8888-000000000129', c.id, rp.id,
    'Import-Export & Customs Clearance Specialist',
    'import-export-customs-clearance-specialist-gemadept',
    '• Prepare and transmit electronic customs declarations on VNACCS/VCIS (ECUS5), HS code classification, C/O certificates (Form D, E, EUR.1, CPTPP), and specialized import permits.\n• Coordinate container release across Cat Lai / Gemalink ports, shipping lines, and customs officers to guarantee zero demurrage.',
    '• Bachelor''s degree in International Business, Foreign Trade, Maritime Economics, or Logistics.\n• 1-3 years of hands-on experience in customs brokerage, import-export documentation, and Incoterms 2020.\n• Proficient in ECUS5VNACCS software and English shipping correspondence.',
    '• Salary 14 - 22M VND + shipment volume incentives, 13th-15th month profit-sharing bonus, and comprehensive insurance.',
    'FULL_TIME', 'JUNIOR', 14000000, 22000000, 'VND', FALSE, 'Ho Chi Minh City', '6 Le Thanh Ton, Ben Nghe, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 5 DAY), 246, 11, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 6 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 6 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'gemadept-logistics' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000130-3333-4444-8888-000000000130', c.id, rp.id,
    'Smart Warehouse & Cold-Chain Distribution Manager',
    'smart-warehouse-cold-chain-distribution-manager-gemadept',
    '• Manage a 40,000 sqm multi-temperature distribution center (ambient, chilled, frozen) serving multinational FMCG and retail clients in Song Than / VSIP.\n• Drive WMS (Infor/SAP) inventory accuracy (>99.95%), dock turnaround productivity, 5S Kaizen, and ISO 22000 / HSE safety compliance.\n• Lead a team of 80+ warehouse supervisors, forklift operators, and inventory analysts.',
    '• 5+ years of 3PL contract logistics, cold-chain warehouse, or retail distribution center leadership.\n• Deep expertise in WMS systems, Lean warehousing, labor planning, and client P&L management.',
    '• Competitive salary (30 - 46M VND) + shuttle bus from HCMC, annual profit bonus, and senior healthcare plan.',
    'FULL_TIME', 'SENIOR', 30000000, 46000000, 'VND', FALSE, 'Binh Duong', 'Song Than Smart Logistics Center, Di An, Binh Duong',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 28 DAY), 158, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'gemadept-logistics' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000131-3333-4444-8888-000000000131', c.id, rp.id,
    'International Sea & Air Freight Forwarding Sales Executive',
    'international-sea-air-freight-sales-gemadept',
    '• Develop FDI manufacturing exporters/importers across Northern industrial zones (Hai Phong, Bac Ninh, Hai Duong) for FCL/LCL ocean freight, air cargo, and project cargo.\n• Work with overseas agent networks and carrier pricing desks to craft competitive door-to-door logistics proposals.',
    '• 2+ years of B2B sales experience in freight forwarding, shipping lines, or 3PL contract logistics.\n• Good command of English (or Chinese/Korean/Japanese) and strong commercial drive.',
    '• Base + uncapped gross-profit commission (total 18 - 32M+ VND) + fuel/phone allowance.',
    'FULL_TIME', 'MIDDLE', 18000000, 32000000, 'VND', FALSE, 'Hai Phong', 'Nam Dinh Vu Port & Logistics Complex, Hai An, Hai Phong',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 24 DAY), 131, 4, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'gemadept-logistics' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000132-3333-4444-8888-000000000132', c.id, rp.id,
    'Container Fleet Dispatch & Transport Coordinator',
    'container-fleet-dispatch-transport-coordinator-gemadept',
    '• Schedule daily container tractor-trailer and delivery truck routes across Southern Vietnam using GPS/TMS fleet software.\n• Optimize round-trip container utilization, fuel norms, and on-time delivery (OTIF) KPIs.',
    '• College/Bachelor''s degree in Transport, Logistics, or Business; open to proactive freshers or 1+ year dispatch experience.\n• Organized problem-solver comfortable coordinating drivers and port schedules.',
    '• Income 11 - 15M VND + meal/shift allowances and clear career progression into Transport Supervisor.',
    'FULL_TIME', 'FRESHER', 11000000, 15000000, 'VND', FALSE, 'Ho Chi Minh City', 'Thu Duc ICD & Fleet Hub, Thu Duc City, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 DAY), 144, 6, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'gemadept-logistics' LIMIT 1;

-- 6.9 Vinmec Healthcare System (Healthcare, Hospital & Pharma)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000133-3333-4444-8888-000000000133', c.id, rp.id,
    'Clinical Pharmacist & Medication Safety Specialist',
    'clinical-pharmacist-medication-safety-vinmec',
    '• Participate in multidisciplinary ward rounds alongside ICU, Cardiology, and Oncology physicians to review inpatient prescriptions, drug-drug interactions, and renal/hepatic dosing.\n• Implement antimicrobial stewardship protocols and JCI International Patient Safety Goals (IPSG).\n• Counsel patients and families on safe discharge medication regimens.',
    '• Bachelor of Pharmacy (Dược sĩ Đại học) or PharmD / Master of Clinical Pharmacy; valid Practicing Pharmacy License (CCHN) preferred.\n• 2+ years of hospital clinical pharmacy experience.\n• Ability to read international pharmacotherapy guidelines (UpToDate, Lexicomp) in English.',
    '• Competitive hospital compensation (18 - 28M VND) + CME medical sponsorship, JCI international training, and Vinmec family healthcare.',
    'FULL_TIME', 'MIDDLE', 18000000, 28000000, 'VND', FALSE, 'Ha Noi', 'Vinmec Times City International Hospital, 458 Minh Khai, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 22 DAY), 179, 6, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinmec-healthcare' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000134-3333-4444-8888-000000000134', c.id, rp.id,
    'International Patient Relations & Service Quality Coordinator',
    'international-patient-relations-coordinator-vinmec',
    '• Provide seamless 5-star care coordination, medical appointment scheduling, and international insurance direct-billing support for Vietnamese & expat patients.\n• Conduct bedside patient experience rounds and resolve service feedback with empathy and speed.',
    '• Bachelor''s degree in Nursing, Public Health, Hospitality, or Foreign Languages.\n• 1-3 years in international clinic/hospital customer care, aviation, or 5-star hotel guest relations.\n• Fluent spoken and written English (additional Japanese/Korean is a strong bonus).',
    '• Salary 14 - 21M VND + language allowance, meals on duty, and comprehensive medical checkups.',
    'FULL_TIME', 'JUNIOR', 14000000, 21000000, 'VND', FALSE, 'Ho Chi Minh City', 'Vinmec Central Park International Hospital, 208 Nguyen Huu Canh, Binh Thanh, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 19 DAY), 165, 7, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinmec-healthcare' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000135-3333-4444-8888-000000000135', c.id, rp.id,
    'Healthcare Talent Acquisition & Medical Credentialing Specialist',
    'healthcare-talent-acquisition-credentialing-vinmec',
    '• Recruit specialist physicians, clinical nurses, pharmacists, and allied health professionals across Vietnam and overseas.\n• Manage JCI primary-source verification of medical degrees, practicing licenses (CCHN), and clinical privileges.\n• Partner with Medical University faculties on residency & nursing talent pipelines.',
    '• 2-4 years of HR recruitment / headhunting experience (experience in healthcare, pharma, or life sciences is highly preferred).\n• Meticulous attention to regulatory compliance and strong stakeholder communication.',
    '• Salary 18 - 27M VND + placement KPI bonuses and Vingroup ecosystem benefits.',
    'FULL_TIME', 'MIDDLE', 18000000, 27000000, 'VND', FALSE, 'Ha Noi', 'Vinmec Times City International Hospital, 458 Minh Khai, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 31 DAY), 122, 4, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinmec-healthcare' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000136-3333-4444-8888-000000000136', c.id, rp.id,
    'Biomedical & Diagnostic Imaging Equipment Engineer',
    'biomedical-diagnostic-imaging-equipment-engineer-vinmec',
    '• Manage preventive maintenance, calibration, and technical uptime for 3.0T MRI, CT Scanners, Cath-Lab, anesthesia workstations, and ICU life-support systems.\n• Coordinate OEM service contracts with GE Healthcare, Siemens Healthineers, Philips, and Olympus.',
    '• Bachelor''s degree in Biomedical Engineering, Medical Electronics, or Mechatronics.\n• 2+ years maintaining hospital diagnostic imaging or ICU/OR medical devices.\n• Strong technical English for reading OEM service manuals.',
    '• Salary 20 - 32M VND + OEM manufacturer overseas training certifications and full Vinmec benefits.',
    'FULL_TIME', 'MIDDLE', 20000000, 32000000, 'VND', FALSE, 'Da Nang', 'Vinmec Da Nang International Hospital, 30 Thang 4 Street, Hai Chau, Da Nang',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 27 DAY), 118, 3, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vinmec-healthcare' LIMIT 1;

-- 6.10 VUS - Vietnam USA Society English (Education & Training)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000137-3333-4444-8888-000000000137', c.id, rp.id,
    'Academic IELTS & University Prep Instructor (IELTS 8.0+)',
    'academic-ielts-instructor-vus-english',
    '• Deliver engaging, outcome-driven IELTS Academic classes across all 4 skills using VUS''s NEAS-certified blended learning platform.\n• Provide personalized speaking/writing feedback, mock-test diagnostics, and student progress mentoring.\n• Participate in Cambridge/TESOL academic workshops.',
    '• Bachelor''s degree in English Pedagogy, Linguistics, TESOL, or related fields.\n• Valid IELTS 8.0+ certificate (no band below 7.0) plus TESOL / CELTA / TEFL qualification.\n• 1+ year teaching IELTS or academic English with strong student band-score progression.',
    '• High hourly/full-time guaranteed income (25 - 42M VND) + completion bonuses, paid Cambridge CPD training, and 100% tuition scholarship for family.',
    'FULL_TIME', 'MIDDLE', 25000000, 42000000, 'VND', FALSE, 'Ho Chi Minh City', '189 Nguyen Thi Minh Khai, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 6 DAY), 264, 10, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 8 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 8 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vus-english' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000138-3333-4444-8888-000000000138', c.id, rp.id,
    'Educational Admissions & Study Pathway Advisor',
    'educational-admissions-study-pathway-advisor-vus',
    '• Welcome parents and learners at VUS campuses, coordinate English placement assessments, and advise on personalized learning roadmaps (SuperKids, Young Leaders, IELTS).\n• Nurture student re-enrollment and deliver warm educational care throughout each term.',
    '• College/Bachelor''s degree; open to enthusiastic fresh graduates or candidates with 1+ year in education counseling, banking, or service sales.\n• Warm communication style, genuine passion for education, and willingness to work weekend campus hours (with weekday days off).',
    '• Income 12 - 24M VND (fixed base + enrollment incentives) + full social insurance, health checkups, and English course scholarships.',
    'FULL_TIME', 'FRESHER', 12000000, 24000000, 'VND', FALSE, 'Ho Chi Minh City', 'VUS Nguyen Thi Minh Khai & Phan Xich Long Campuses, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 22 DAY), 193, 9, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vus-english' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000139-3333-4444-8888-000000000139', c.id, rp.id,
    'Academic Curriculum & Digital Learning Experience Designer',
    'academic-curriculum-digital-learning-designer-vus',
    '• Design interactive syllabi, gamified EdTech micro-lessons, and CEFR-aligned assessments in partnership with National Geographic Learning & Oxford University Press.\n• Conduct classroom observations and gather teacher/student UX feedback to continuously elevate learning outcomes.',
    '• Master''s or Bachelor''s in TESOL, Education Technology, Instructional Design, or Applied Linguistics.\n• 3+ years of ELT curriculum development, academic management, or EdTech content design (Articulate/LMS).',
    '• Salary 26 - 38M VND + hybrid work schedule, international ELT conference sponsorship, and 14 days annual leave.',
    'HYBRID', 'SENIOR', 26000000, 38000000, 'VND', FALSE, 'Ho Chi Minh City', '189 Nguyen Thi Minh Khai, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 29 DAY), 147, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vus-english' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000140-3333-4444-8888-000000000140', c.id, rp.id,
    'Campus Center Operations Director',
    'campus-center-operations-director-vus',
    '• Hold full operational, service quality, and enrollment P&L responsibility for a flagship 2,500-student VUS Campus in Binh Duong.\n• Lead 35+ admissions counselors, teaching assistants, and student care officers while coordinating closely with Academic Managers.',
    '• 4+ years managing education centers, retail flagship branches, bank branches, or hospitality operations.\n• Inspirational people leader with strong KPI governance and parent relationship skills.',
    '• Package 28 - 42M VND + quarterly center KPI bonus and executive leadership training.',
    'FULL_TIME', 'SENIOR', 28000000, 42000000, 'VND', FALSE, 'Binh Duong', 'VUS Binh Duong Square Campus, Thu Dau Mot, Binh Duong',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 35 DAY), 129, 4, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'vus-english' LIMIT 1;

-- 6.11 PNJ (Luxury Retail & Design)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000141-3333-4444-8888-000000000141', c.id, rp.id,
    '3D Fine Jewelry & Luxury Product Designer',
    '3d-fine-jewelry-luxury-product-designer-pnj',
    '• Conceptualize seasonal high-jewelry collections (Diamond, 18K Gold, Disney|PNJ, PNJ Silver) from hand sketches to precision 3D CAD models.\n• Collaborate directly with master goldsmiths and rapid-prototyping 3D wax printing engineers to ensure stone-setting perfection and wearability.',
    '• Degree in Industrial Design, Fine Arts, Fashion/Jewelry Design, or Architecture.\n• 2+ years of 3D CAD modeling using MatrixGold, Rhino 3D, ZBrush, and KeyShot rendering.\n• Strong aesthetic sensibility and understanding of luxury fashion trends.',
    '• Attractive salary (20 - 34M VND) + collection launch royalties/bonuses, international jewelry fair trips (Hong Kong/Vicenzaoro), and employee gold discounts.',
    'FULL_TIME', 'MIDDLE', 20000000, 34000000, 'VND', FALSE, 'Ho Chi Minh City', '170E Phan Dang Luu, Phu Nhuan District, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 21 DAY), 188, 6, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 9 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 9 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'pnj-jewelry' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000142-3333-4444-8888-000000000142', c.id, rp.id,
    'PNJ NEXT Flagship Store Manager (Luxury Retail)',
    'pnj-next-flagship-store-manager-luxury-retail',
    '• Manage sales revenue, VIP clienteling events, luxury visual merchandising, and high-value diamond/gold inventory security at a PNJ NEXT Flagship Boutique.\n• Coach 15+ fine jewelry consultants on consultative storytelling and GIA diamond knowledge.',
    '• 3+ years as Store Manager or Assistant Store Manager in luxury fashion, cosmetics, watches/jewelry, or premium hospitality.\n• Impeccable service etiquette, integrity, and retail P&L management.',
    '• Total income 26 - 42M VND + Tet/Gold God-of-Wealth peak bonuses, ESOP stock program for high performers, and private health insurance.',
    'FULL_TIME', 'SENIOR', 26000000, 42000000, 'VND', FALSE, 'Ho Chi Minh City', 'PNJ NEXT Hai Ba Trung Flagship, District 1, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 25 DAY), 161, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'pnj-jewelry' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000143-3333-4444-8888-000000000143', c.id, rp.id,
    'CRM, VIP Loyalty & Omnichannel Growth Specialist',
    'crm-vip-loyalty-omnichannel-growth-pnj',
    '• Design RFM customer segmentation journeys, anniversary/wedding milestone triggers, and VIP tier retention campaigns across Zalo OA, App, SMS, and 400+ offline stores.\n• Measure repeat purchase rate, Customer Lifetime Value (CLV), and online-to-offline (O2O) attribution.',
    '• 2-4 years in CRM Marketing, Loyalty Management, MarTech (Insider/Salesforce/CleverTap), or Omnichannel Retail.\n• Analytical mindset comfortable interpreting cohort retention and SQL/Excel dashboards.',
    '• Salary 22 - 32M VND + hybrid flexibility, 13th-15th month bonuses, and modern Phu Nhuan HQ.',
    'HYBRID', 'MIDDLE', 22000000, 32000000, 'VND', FALSE, 'Ho Chi Minh City', '170E Phan Dang Luu, Phu Nhuan District, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 DAY), 146, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'pnj-jewelry' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000144-3333-4444-8888-000000000144', c.id, rp.id,
    'Retail Revenue & Precious Metal Inventory Accountant',
    'retail-revenue-inventory-accountant-pnj',
    '• Reconcile daily POS store revenues, e-wallet/card settlements, e-invoices, and precious metal/gemstone SAP ERP inventory movements.\n• Conduct periodic store stocktakes and ensure strict VAS & tax compliance.',
    '• Bachelor''s degree in Accounting, Auditing, or Finance.\n• 1-3 years in retail accounting, inventory/cost accounting, or general accounting; SAP ERP experience is a plus.\n• High honesty, accuracy, and Excel proficiency.',
    '• Salary 14 - 20M VND + 13th-15th month bonuses, lunch allowance, and stable listed-corporation career path.',
    'FULL_TIME', 'JUNIOR', 14000000, 20000000, 'VND', FALSE, 'Ho Chi Minh City', '170E Phan Dang Luu, Phu Nhuan District, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 23 DAY), 172, 8, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'pnj-jewelry' LIMIT 1;

-- 6.12 Golden Gate Restaurant Group (Hospitality & F&B)
INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000145-3333-4444-8888-000000000145', c.id, rp.id,
    'Multi-Unit Restaurant Area Manager (Gogi House & Manwah)',
    'multi-unit-restaurant-area-manager-golden-gate',
    '• Oversee full P&L, guest satisfaction (NPS), food cost (COGS), labor productivity, and HACCP food safety across a cluster of 6-8 busy casual-dining restaurants in Ha Noi.\n• Mentor Restaurant Managers, lead new store openings, and uphold Golden Gate culinary hospitality standards.',
    '• 4+ years in F&B chain management, QSR/casual-dining Area Management, or 4-5 star Hotel F&B Operations.\n• Proven track record driving same-store sales growth, controlling COGS/labor, and leading 150+ frontline staff.',
    '• Competitive salary (28 - 45M VND) + monthly cluster profit bonuses, Golden Gate dining card, and leadership academy.',
    'FULL_TIME', 'SENIOR', 28000000, 45000000, 'VND', FALSE, 'Ha Noi', '60 Giang Van Minh, Ba Dinh District, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 5 DAY), 204, 7, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 HOUR), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 HOUR)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'golden-gate-group' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000146-3333-4444-8888-000000000146', c.id, rp.id,
    'F&B R&D & Culinary Food Safety (QA/HACCP) Specialist',
    'fb-rd-culinary-food-safety-haccp-golden-gate',
    '• Audit central kitchen processing lines, cold-chain meat/seafood suppliers, and restaurant hygiene against ISO 22000 & HACCP food safety standards.\n• Collaborate with R&D Chefs on shelf-life testing, nutritional labeling, and regulatory food declarations.',
    '• Bachelor''s degree in Food Technology, Biotechnology, Food Safety, or Quality Management.\n• 2+ years in QA/QC or R&D within F&B chains, central kitchens, or FMCG food manufacturing.',
    '• Salary 20 - 30M VND + travel allowance, G-People dining privileges, and full healthcare insurance.',
    'FULL_TIME', 'MIDDLE', 20000000, 30000000, 'VND', FALSE, 'Ho Chi Minh City', 'Tan Binh Central Kitchen & Southern Office, Tan Binh District, HCMC',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 26 DAY), 149, 5, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'golden-gate-group' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000147-3333-4444-8888-000000000147', c.id, rp.id,
    'Local Store & Trade Marketing Executive (F&B Brands)',
    'local-store-trade-marketing-executive-golden-gate',
    '• Plan grand-opening buzz, mall co-promotions, bank/e-wallet dining partnerships, and seasonal menu POSM activations across 100+ restaurants.\n• Analyze cover traffic and campaign redemption ROI with Brand Managers and Area Operations.',
    '• 1-3 years in Trade Marketing, F&B/Retail Local Store Marketing, or Event Activation.\n• Creative, detail-oriented, and skilled at coordinating vendors and shopping mall landlords.',
    '• Salary 14 - 22M VND + Golden Spoon dining allowance and vibrant culinary team culture.',
    'FULL_TIME', 'JUNIOR', 14000000, 22000000, 'VND', FALSE, 'Ha Noi', '60 Giang Van Minh, Ba Dinh District, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 22 DAY), 166, 6, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'golden-gate-group' LIMIT 1;

INSERT IGNORE INTO jobs (uuid, company_id, recruiter_id, title, slug, description, requirements, benefits, job_type, exp_level, min_salary, max_salary, currency, is_salary_negotiable, location_city, location_address, status, deadline, views_count, applications_count, published_at, created_at)
SELECT 'j5000148-3333-4444-8888-000000000148', c.id, rp.id,
    'Compensation, Benefits (C&B) & Payroll Specialist',
    'compensation-benefits-cb-payroll-specialist-golden-gate',
    '• Manage monthly payroll calculation, shift/incentive allowances, Personal Income Tax (PIT) finalization, and Social/Health Insurance (BHXH) for 3,000+ full-time & part-time employees.\n• Advise Operations leaders on Vietnamese Labor Code compliance and HRIS timekeeping automation.',
    '• Bachelor''s degree in Human Resources, Labor Economics, Law, or Accounting.\n• 2-4 years of hands-on C&B and large-headcount payroll experience in Retail, F&B, or Manufacturing.\n• Advanced Excel and HRIS proficiency.',
    '• Salary 18 - 26M VND + 13th-month bonus, G-People dining discounts, and career path to C&B Manager.',
    'FULL_TIME', 'MIDDLE', 18000000, 26000000, 'VND', FALSE, 'Ha Noi', '60 Giang Van Minh, Ba Dinh District, Ha Noi',
    'PUBLISHED', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 31 DAY), 153, 6, DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY), DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY)
FROM companies c JOIN recruiter_profiles rp ON rp.company_id = c.id WHERE c.slug = 'golden-gate-group' LIMIT 1;

-- ==============================================================================
-- 7. Attach Domain Skills to All 48 New Multi-Industry Jobs
-- ==============================================================================
INSERT IGNORE INTO job_skills (job_id, skill_id, is_required, min_years_exp, weight)
SELECT j.id, s.id, TRUE, 2, 1.80
FROM jobs j JOIN skills s ON (
    (j.slug = 'senior-corporate-relationship-manager-tcb' AND s.name IN ('B2B Sales', 'Credit Appraisal', 'Key Account Management')) OR
    (j.slug = 'financial-planning-analysis-fpa-specialist-tcb' AND s.name IN ('FP&A', 'Financial Accounting', 'SQL')) OR
    (j.slug = 'priority-wealth-management-advisor-tcb' AND s.name IN ('Wealth Management', 'Customer Experience', 'Communication')) OR
    (j.slug = 'credit-appraisal-risk-management-officer-tcb' AND s.name IN ('Credit Appraisal', 'Financial Accounting', 'Problem Solving')) OR

    (j.slug = 'key-account-manager-shopee-mall-health-beauty' AND s.name IN ('Key Account Management', 'E-commerce Operations', 'B2B Sales')) OR
    (j.slug = 'shopee-live-creator-campaign-marketing-specialist' AND s.name IN ('E-commerce Operations', 'Digital Marketing', 'Brand Management')) OR
    (j.slug = 'ecommerce-seller-incubation-growth-associate-shopee' AND s.name IN ('E-commerce Operations', 'Customer Experience', 'Communication')) OR
    (j.slug = 'cross-border-supply-chain-spx-fulfillment-shopee' AND s.name IN ('Supply Chain Management', 'Import-Export & Customs', 'Warehouse & WMS')) OR

    (j.slug = 'merchant-partnership-executive-grabfood' AND s.name IN ('B2B Sales', 'Key Account Management', 'F&B Operations')) OR
    (j.slug = 'central-region-city-operations-mobility-manager-grab' AND s.name IN ('Supply Chain Management', 'FP&A', 'Problem Solving')) OR
    (j.slug = 'integrated-brand-consumer-marketing-lead-grab' AND s.name IN ('Brand Management', 'Digital Marketing', 'CRM & Loyalty')) OR
    (j.slug = 'customer-experience-trust-safety-specialist-grab' AND s.name IN ('Customer Experience', 'Communication', 'Problem Solving')) OR

    (j.slug = 'automotive-manufacturing-qa-qc-engineer-vinfast' AND s.name IN ('Manufacturing QA/QC', 'Problem Solving', 'Teamwork')) OR
    (j.slug = 'senior-industrial-automation-robotics-plc-vinfast' AND s.name IN ('Industrial Automation (PLC)', 'Manufacturing QA/QC', 'Problem Solving')) OR
    (j.slug = 'global-automotive-procurement-sourcing-vinfast' AND s.name IN ('Procurement', 'Supply Chain Management', 'Import-Export & Customs')) OR
    (j.slug = 'ev-showroom-sales-mobility-consultant-vinfast' AND s.name IN ('Retail Operations', 'Customer Experience', 'Communication')) OR

    (j.slug = 'assistant-brand-manager-beauty-wellbeing-unilever' AND s.name IN ('Brand Management', 'Digital Marketing', 'Trade Marketing')) OR
    (j.slug = 'customer-marketing-modern-trade-shopper-unilever' AND s.name IN ('Trade Marketing', 'Key Account Management', 'Retail Operations')) OR
    (j.slug = 'demand-planning-sop-supply-chain-analyst-unilever' AND s.name IN ('Supply Chain Management', 'FP&A', 'Procurement')) OR
    (j.slug = 'uflp-commercial-marketing-management-trainee-unilever' AND s.name IN ('Brand Management', 'Digital Marketing', 'Communication')) OR

    (j.slug = 'senior-financial-audit-associate-pwc-vietnam' AND s.name IN ('Financial Auditing', 'Financial Accounting', 'Corporate Tax')) OR
    (j.slug = 'corporate-tax-transfer-pricing-consultant-pwc' AND s.name IN ('Corporate Tax', 'Financial Accounting', 'Financial Auditing')) OR
    (j.slug = 'deals-advisory-ma-due-diligence-analyst-pwc' AND s.name IN ('Financial Auditing', 'FP&A', 'Financial Accounting')) OR
    (j.slug = 'audit-assurance-intern-pwc-vietnam' AND s.name IN ('Financial Accounting', 'Financial Auditing', 'Teamwork')) OR

    (j.slug = 'senior-architectural-masterplan-design-lead-vinhomes' AND s.name IN ('Architectural Design', '3D Product Design', 'Teamwork')) OR
    (j.slug = 'luxury-real-estate-property-consultant-vinhomes' AND s.name IN ('Real Estate Sales', 'Wealth Management', 'Customer Experience')) OR
    (j.slug = 'commercial-leasing-retail-podium-manager-vinhomes' AND s.name IN ('Real Estate Sales', 'Key Account Management', 'Retail Operations')) OR
    (j.slug = 'residential-property-operations-concierge-vinhomes' AND s.name IN ('Customer Experience', 'F&B Operations', 'Retail Operations')) OR

    (j.slug = 'import-export-customs-clearance-specialist-gemadept' AND s.name IN ('Import-Export & Customs', 'Supply Chain Management', 'Procurement')) OR
    (j.slug = 'smart-warehouse-cold-chain-distribution-manager-gemadept' AND s.name IN ('Warehouse & WMS', 'Supply Chain Management', 'Manufacturing QA/QC')) OR
    (j.slug = 'international-sea-air-freight-sales-gemadept' AND s.name IN ('Import-Export & Customs', 'B2B Sales', 'Key Account Management')) OR
    (j.slug = 'container-fleet-dispatch-transport-coordinator-gemadept' AND s.name IN ('Supply Chain Management', 'Warehouse & WMS', 'Problem Solving')) OR

    (j.slug = 'clinical-pharmacist-medication-safety-vinmec' AND s.name IN ('Clinical Pharmacy', 'Hospital Operations', 'Communication')) OR
    (j.slug = 'international-patient-relations-coordinator-vinmec' AND s.name IN ('Hospital Operations', 'Customer Experience', 'Communication')) OR
    (j.slug = 'healthcare-talent-acquisition-credentialing-vinmec' AND s.name IN ('Compensation & Benefits (C&B)', 'Hospital Operations', 'Communication')) OR
    (j.slug = 'biomedical-diagnostic-imaging-equipment-engineer-vinmec' AND s.name IN ('Biomedical Engineering', 'Manufacturing QA/QC', 'Problem Solving')) OR

    (j.slug = 'academic-ielts-instructor-vus-english' AND s.name IN ('IELTS & TESOL', 'Curriculum Design', 'Communication')) OR
    (j.slug = 'educational-admissions-study-pathway-advisor-vus' AND s.name IN ('Customer Experience', 'IELTS & TESOL', 'Communication')) OR
    (j.slug = 'academic-curriculum-digital-learning-designer-vus' AND s.name IN ('Curriculum Design', 'IELTS & TESOL', 'UI/UX Design')) OR
    (j.slug = 'campus-center-operations-director-vus' AND s.name IN ('Retail Operations', 'Customer Experience', 'FP&A')) OR

    (j.slug = '3d-fine-jewelry-luxury-product-designer-pnj' AND s.name IN ('3D Product Design', 'UI/UX Design', 'Figma')) OR
    (j.slug = 'pnj-next-flagship-store-manager-luxury-retail' AND s.name IN ('Retail Operations', 'Customer Experience', 'Key Account Management')) OR
    (j.slug = 'crm-vip-loyalty-omnichannel-growth-pnj' AND s.name IN ('CRM & Loyalty', 'Digital Marketing', 'E-commerce Operations')) OR
    (j.slug = 'retail-revenue-inventory-accountant-pnj' AND s.name IN ('Financial Accounting', 'Corporate Tax', 'Retail Operations')) OR

    (j.slug = 'multi-unit-restaurant-area-manager-golden-gate' AND s.name IN ('F&B Operations', 'Retail Operations', 'Customer Experience')) OR
    (j.slug = 'fb-rd-culinary-food-safety-haccp-golden-gate' AND s.name IN ('F&B Operations', 'Manufacturing QA/QC', 'Supply Chain Management')) OR
    (j.slug = 'local-store-trade-marketing-executive-golden-gate' AND s.name IN ('Trade Marketing', 'Brand Management', 'F&B Operations')) OR
    (j.slug = 'compensation-benefits-cb-payroll-specialist-golden-gate' AND s.name IN ('Compensation & Benefits (C&B)', 'Financial Accounting', 'Communication'))
);

-- ==============================================================================
-- 8. Seed 8 Multi-Industry Open-to-Work Candidates for Talent Pool
-- ==============================================================================
INSERT IGNORE INTO users (uuid, email, password_hash, full_name, phone, status, is_email_verified) VALUES
('u5000201-2222-4444-9999-000000000201', 'minhanh.audit@gmail.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000201', 'Trần Minh Ánh', '0912300201', 'ACTIVE', TRUE),
('u5000202-2222-4444-9999-000000000202', 'quocviet.supplychain@gmail.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000202', 'Lê Quốc Việt', '0912300202', 'ACTIVE', TRUE),
('u5000203-2222-4444-9999-000000000203', 'baotram.brand@gmail.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000203', 'Nguyễn Bảo Trâm', '0912300203', 'ACTIVE', TRUE),
('u5000204-2222-4444-9999-000000000204', 'hoanglong.plc@gmail.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000204', 'Phạm Hoàng Long', '0912300204', 'ACTIVE', TRUE),
('u5000205-2222-4444-9999-000000000205', 'thanhmai.pharma@gmail.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000205', 'Đỗ Thanh Mai', '0912300205', 'ACTIVE', TRUE),
('u5000206-2222-4444-9999-000000000206', 'anhkhoa.ielts@gmail.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000206', 'Võ Anh Khoa', '0912300206', 'ACTIVE', TRUE),
('u5000207-2222-4444-9999-000000000207', 'khanhvy.architect@gmail.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000207', 'Hoàng Khánh Vy', '0912300207', 'ACTIVE', TRUE),
('u5000208-2222-4444-9999-000000000208', 'giahan.cb@gmail.com', '$2a$12$e8M9KzD4sPlaceholderSeedHash000000000000000000000208', 'Lý Gia Hân', '0912300208', 'ACTIVE', TRUE);

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u CROSS JOIN roles r
WHERE r.name = 'ROLE_CANDIDATE'
  AND u.email IN (
    'minhanh.audit@gmail.com',
    'quocviet.supplychain@gmail.com',
    'baotram.brand@gmail.com',
    'hoanglong.plc@gmail.com',
    'thanhmai.pharma@gmail.com',
    'anhkhoa.ielts@gmail.com',
    'khanhvy.architect@gmail.com',
    'giahan.cb@gmail.com'
  );

INSERT IGNORE INTO candidate_profiles (uuid, user_id, headline, bio, city, country, expected_salary_min, expected_salary_max, visibility, is_open_to_work)
SELECT 'cp500201-4444-4444-8888-000000000201', id, 'ACCA Senior Financial Auditor & FP&A Analyst (4 YOE)', 'Ex-Big 4 Senior Audit Associate specializing in IFRS/VAS statutory audits, corporate tax compliance, and FP&A financial modeling.', 'Ho Chi Minh City', 'Vietnam', 28000000, 40000000, 'PUBLIC', TRUE FROM users WHERE email = 'minhanh.audit@gmail.com';

INSERT IGNORE INTO candidate_profiles (uuid, user_id, headline, bio, city, country, expected_salary_min, expected_salary_max, visibility, is_open_to_work)
SELECT 'cp500202-4444-4444-8888-000000000202', id, 'Supply Chain & Import-Export Logistics Lead (5 YOE)', 'Experienced in VNACCS customs clearance, cold-chain WMS distribution, S&OP demand planning, and international sea/air freight.', 'Ho Chi Minh City', 'Vietnam', 24000000, 35000000, 'PUBLIC', TRUE FROM users WHERE email = 'quocviet.supplychain@gmail.com';

INSERT IGNORE INTO candidate_profiles (uuid, user_id, headline, bio, city, country, expected_salary_min, expected_salary_max, visibility, is_open_to_work)
SELECT 'cp500203-4444-4444-8888-000000000203', id, 'FMCG & E-commerce Brand Marketing Specialist (3.5 YOE)', 'Passionate consumer marketer experienced in Shopee Mall mega-campaigns, Trade Marketing, KOL livestreaming, and IMC brand launches.', 'Ho Chi Minh City', 'Vietnam', 22000000, 32000000, 'PUBLIC', TRUE FROM users WHERE email = 'baotram.brand@gmail.com';

INSERT IGNORE INTO candidate_profiles (uuid, user_id, headline, bio, city, country, expected_salary_min, expected_salary_max, visibility, is_open_to_work)
SELECT 'cp500204-4444-4444-8888-000000000204', id, 'Senior Industrial Automation & QA/QC Engineer (5 YOE)', 'Mechatronics engineer specializing in Siemens PLC/SCADA robotics, IATF 16949 automotive quality assurance, and Lean Six Sigma.', 'Hai Phong', 'Vietnam', 28000000, 42000000, 'PUBLIC', TRUE FROM users WHERE email = 'hoanglong.plc@gmail.com';

INSERT IGNORE INTO candidate_profiles (uuid, user_id, headline, bio, city, country, expected_salary_min, expected_salary_max, visibility, is_open_to_work)
SELECT 'cp500205-4444-4444-8888-000000000205', id, 'Licensed Clinical Pharmacist (PharmD · 3 YOE)', 'Hospital clinical pharmacist experienced in ICU/Cardiology prescription review, antimicrobial stewardship, and JCI medication safety.', 'Ha Noi', 'Vietnam', 20000000, 28000000, 'PUBLIC', TRUE FROM users WHERE email = 'thanhmai.pharma@gmail.com';

INSERT IGNORE INTO candidate_profiles (uuid, user_id, headline, bio, city, country, expected_salary_min, expected_salary_max, visibility, is_open_to_work)
SELECT 'cp500206-4444-4444-8888-000000000206', id, 'IELTS 8.5 Academic Instructor & TESOL Curriculum Designer', 'CELTA & Master of TESOL educator with 4 years coaching 500+ learners to IELTS 7.0-8.0+ and designing blended EdTech courses.', 'Ho Chi Minh City', 'Vietnam', 26000000, 38000000, 'PUBLIC', TRUE FROM users WHERE email = 'anhkhoa.ielts@gmail.com';

INSERT IGNORE INTO candidate_profiles (uuid, user_id, headline, bio, city, country, expected_salary_min, expected_salary_max, visibility, is_open_to_work)
SELECT 'cp500207-4444-4444-8888-000000000207', id, 'Senior Revit BIM Architect & Luxury Product Designer (5 YOE)', 'Licensed architect proficient in Revit BIM, AutoCAD, Rhino 3D, and mixed-use residential/commercial masterplan design.', 'Ha Noi', 'Vietnam', 32000000, 48000000, 'PUBLIC', TRUE FROM users WHERE email = 'khanhvy.architect@gmail.com';

INSERT IGNORE INTO candidate_profiles (uuid, user_id, headline, bio, city, country, expected_salary_min, expected_salary_max, visibility, is_open_to_work)
SELECT 'cp500208-4444-4444-8888-000000000208', id, 'Senior HR C&B & Retail Payroll Specialist (4 YOE)', 'Managed 2,500+ multi-store retail & hospitality payroll, PIT/BHXH compliance, and total rewards benchmarking.', 'Ha Noi', 'Vietnam', 20000000, 28000000, 'PUBLIC', TRUE FROM users WHERE email = 'giahan.cb@gmail.com';

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, proficiency, years_experience, is_verified)
SELECT cp.id, s.id, 'ADVANCED', 4, TRUE
FROM candidate_profiles cp JOIN users u ON u.id = cp.user_id JOIN skills s ON (
    (u.email = 'minhanh.audit@gmail.com' AND s.name IN ('Financial Auditing', 'Financial Accounting', 'FP&A', 'Corporate Tax')) OR
    (u.email = 'quocviet.supplychain@gmail.com' AND s.name IN ('Supply Chain Management', 'Import-Export & Customs', 'Warehouse & WMS', 'Procurement')) OR
    (u.email = 'baotram.brand@gmail.com' AND s.name IN ('Brand Management', 'Digital Marketing', 'Trade Marketing', 'E-commerce Operations')) OR
    (u.email = 'hoanglong.plc@gmail.com' AND s.name IN ('Industrial Automation (PLC)', 'Manufacturing QA/QC', 'Procurement')) OR
    (u.email = 'thanhmai.pharma@gmail.com' AND s.name IN ('Clinical Pharmacy', 'Hospital Operations', 'Customer Experience')) OR
    (u.email = 'anhkhoa.ielts@gmail.com' AND s.name IN ('IELTS & TESOL', 'Curriculum Design', 'Communication')) OR
    (u.email = 'khanhvy.architect@gmail.com' AND s.name IN ('Architectural Design', '3D Product Design', 'Real Estate Sales')) OR
    (u.email = 'giahan.cb@gmail.com' AND s.name IN ('Compensation & Benefits (C&B)', 'Financial Accounting', 'Retail Operations'))
);

-- ==============================================================================
-- 9. Seed Verified Candidate Reviews for All 12 New Companies
-- ==============================================================================
INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 5,
    'World-class financial training & transparent meritocracy',
    'Grade-A offices, structured quarterly KPI bonuses, strong digital transformation culture, and full CFA/ACCA support.',
    'High performance standards during peak quarterly closing weeks.',
    'HIRED', 'FP&A Specialist', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE email = 'minhanh.audit@gmail.com' LIMIT 1) u WHERE c.slug = 'techcombank';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 4,
    'Professional interview process & attractive Priority Banking perks',
    'Clear case-study interview, supportive branch directors, and competitive preferential staff lending rates.',
    'Fast-paced targets require proactive pipeline planning.',
    'INTERVIEWED', 'Priority Wealth Management Advisor', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE id = 14 LIMIT 1) u WHERE c.slug = 'techcombank';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 5,
    'Best place in Vietnam to learn mega-scale E-commerce & Brand Growth',
    'Dynamic young teammates, Saigon Centre prime location, generous pantry, and unmatched exposure to top FMCG/Beauty brands.',
    'Double-digit mega campaign nights (11.11, 12.12) are intense but super rewarding.',
    'HIRED', 'Key Account Manager – Shopee Mall', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE email = 'baotram.brand@gmail.com' LIMIT 1) u WHERE c.slug = 'shopee-vietnam';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 4,
    'Fast recruitment feedback & practical e-commerce case round',
    'HR team communicated timelines clearly; interviewers asked realistic GMV and seller growth scenarios.',
    'Excel test requires solid analytical speed.',
    'INTERVIEWED', 'E-commerce Seller Incubation Associate', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE id = 15 LIMIT 1) u WHERE c.slug = 'shopee-vietnam';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 5,
    'Empathetic people culture, GrabFlex benefits & regional collaboration',
    'Respectful work-life balance, generous GrabFlex wallet, humble leadership, and regional APAC learning opportunities.',
    'Cross-country stakeholder alignment sometimes spans multiple time zones.',
    'HIRED', 'Integrated Brand & Consumer Marketing Lead', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE id = 16 LIMIT 1) u WHERE c.slug = 'grab-vietnam';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 5,
    'Modern highly automated EV factory with global engineering standards',
    'Hands-on work with ABB robotics and Siemens PLCs at massive scale; convenient shuttle buses, free meals, and strong compensation.',
    'Fast R&D-to-production launch timelines demand high agility.',
    'HIRED', 'Senior Industrial Automation Engineer', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE email = 'hoanglong.plc@gmail.com' LIMIT 1) u WHERE c.slug = 'vinfast-auto';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 5,
    'Dream FMCG marketing academy & inspiring green Home Campus',
    'Structured mentorship, world-class brand management frameworks, hybrid flexibility, and strong sustainability purpose.',
    'Selection process for UFLP and Brand roles is highly competitive.',
    'HIRED', 'Assistant Brand Manager', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE id = 17 LIMIT 1) u WHERE c.slug = 'unilever-vietnam';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 5,
    'Unbeatable Big 4 learning curve & ACCA career foundation',
    'Full ACCA sponsorship, supportive audit seniors, diverse FDI client exposure, and prestigious Saigon Tower office.',
    'Peak audit season from January to March involves busy client fieldwork.',
    'HIRED', 'Senior Financial Audit Associate', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE id = 18 LIMIT 1) u WHERE c.slug = 'pwc-vietnam';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 4,
    'Landmark urban projects & high commission potential',
    'Collaborate with world-renowned architectural firms and enjoy strong ecosystem perks across healthcare and housing.',
    'High execution pace on flagship township launches.',
    'HIRED', 'Senior Architectural Design Lead', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE email = 'khanhvy.architect@gmail.com' LIMIT 1) u WHERE c.slug = 'vinhomes-jsc';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 5,
    'Leading maritime & cold-chain logistics operator in Vietnam',
    'Stable profit-sharing bonuses (14-15 months), modern WMS cold-chain facilities, and supportive experienced managers.',
    'Port and customs peak cut-off days require careful coordination.',
    'HIRED', 'Import-Export & Customs Specialist', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE email = 'quocviet.supplychain@gmail.com' LIMIT 1) u WHERE c.slug = 'gemadept-logistics';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 5,
    'International JCI hospital environment & evidence-based clinical practice',
    'Clean 5-star medical facilities, respectful physician-pharmacist collaboration, and sponsored international CME conferences.',
    'Strict JCI documentation protocols take a few weeks to master.',
    'HIRED', 'Clinical Pharmacist', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE email = 'thanhmai.pharma@gmail.com' LIMIT 1) u WHERE c.slug = 'vinmec-healthcare';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 5,
    'Supportive academic leadership & NEAS international teaching standards',
    'On-time generous pay, ready-made digital teachingware, Cambridge workshops, and motivated IELTS students.',
    'Evening and weekend peak teaching slots fill up quickly.',
    'HIRED', 'Academic IELTS Instructor', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE email = 'anhkhoa.ielts@gmail.com' LIMIT 1) u WHERE c.slug = 'vus-english';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 5,
    'Warm family-like corporate culture & top luxury craftsmanship studio',
    'Modern 3D MatrixGold design tools, strong Tet/God-of-Wealth bonuses, and caring HR welfare policies.',
    'Peak festive jewelry seasons in Q1 and Q4 are bustling.',
    'HIRED', '3D Fine Jewelry Designer', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE id = 19 LIMIT 1) u WHERE c.slug = 'pnj-jewelry';

INSERT IGNORE INTO company_reviews (company_id, author_user_id, rating, title, pros, cons, experience_level, job_title, is_anonymous, status)
SELECT c.id, u.id, 4,
    'Vibrant F&B hospitality leader with clear store-to-area career path',
    'Transparent monthly restaurant profit incentives, G-People dining perks, and practical HRIS payroll systems.',
    'Holiday and weekend dining rushes require hands-on operational energy.',
    'HIRED', 'Compensation & Benefits Specialist', TRUE, 'PUBLISHED'
FROM companies c CROSS JOIN (SELECT id FROM users WHERE email = 'giahan.cb@gmail.com' LIMIT 1) u WHERE c.slug = 'golden-gate-group';

-- ==============================================================================
-- 10. Final Staggered UTC Timestamp Normalization across ALL Published Jobs
-- ==============================================================================
UPDATE jobs
SET
    published_at = CASE
        WHEN company_id > 10 THEN DATE_SUB(UTC_TIMESTAMP(), INTERVAL (1 + ((id * 5) % 140)) HOUR)
        ELSE DATE_SUB(UTC_TIMESTAMP(), INTERVAL (14 + ((id * 7) % 190)) HOUR)
    END,
    created_at = CASE
        WHEN company_id > 10 THEN DATE_SUB(UTC_TIMESTAMP(), INTERVAL (1 + ((id * 5) % 140)) HOUR)
        ELSE DATE_SUB(UTC_TIMESTAMP(), INTERVAL (14 + ((id * 7) % 190)) HOUR)
    END,
    deadline = DATE_ADD(UTC_TIMESTAMP(), INTERVAL (7 + ((id * 7) % 35)) DAY)
WHERE status = 'PUBLISHED' AND deleted_at IS NULL;

