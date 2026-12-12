SET NAMES utf8mb4;

-- ==============================================================================
-- V6: TopCV-style Online CV Builder (Templates Gallery VI/EN + Editable CV Documents)
--  1. cv_templates: Pre-built professional CV layouts & full VI/EN sample records
--  2. cv_documents: Candidate editable CVs linked directly to generated PDFs in `cvs`
--  3. Seed 8 multi-industry VI + EN CV sample templates (4 Vietnamese, 4 English)
--  4. Seed editable sample CV documents for primary demo candidates
-- ==============================================================================

CREATE TABLE IF NOT EXISTS `cv_templates` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(80) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `language` VARCHAR(10) NOT NULL DEFAULT 'vi' COMMENT 'vi | en',
  `category` VARCHAR(40) NOT NULL DEFAULT 'IT' COMMENT 'IT | FRESHER | MARKETING | FINANCE | BUSINESS | DESIGN | DATA',
  `layout_key` VARCHAR(40) NOT NULL DEFAULT 'MODERN_SIDEBAR' COMMENT 'CLASSIC_ATS | MODERN_SIDEBAR | EXECUTIVE_BANNER | CREATIVE_ACCENT',
  `accent_color` VARCHAR(20) NOT NULL DEFAULT '#059669',
  `font_family` VARCHAR(40) NOT NULL DEFAULT 'BE_VIETNAM_PRO',
  `description` VARCHAR(300) NOT NULL,
  `tags` VARCHAR(255) DEFAULT NULL,
  `sample_content_json` LONGTEXT NOT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 1,
  `display_order` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cv_templates_slug` (`slug`),
  KEY `idx_cv_templates_lang_cat` (`language`, `category`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kho mẫu CV chuyên nghiệp song ngữ Việt - Anh';

CREATE TABLE IF NOT EXISTS `cv_documents` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `uuid` CHAR(36) NOT NULL,
  `candidate_profile_id` BIGINT UNSIGNED NOT NULL,
  `linked_cv_id` BIGINT UNSIGNED DEFAULT NULL COMMENT 'Liên kết tới file PDF đã xuất trong bảng cvs',
  `title` VARCHAR(150) NOT NULL,
  `template_key` VARCHAR(40) NOT NULL DEFAULT 'MODERN_SIDEBAR',
  `accent_color` VARCHAR(20) NOT NULL DEFAULT '#059669',
  `font_family` VARCHAR(40) NOT NULL DEFAULT 'BE_VIETNAM_PRO',
  `cv_language` VARCHAR(10) NOT NULL DEFAULT 'vi',
  `source_type` VARCHAR(20) NOT NULL DEFAULT 'SCRATCH' COMMENT 'SCRATCH | TEMPLATE | PDF_IMPORT',
  `content_json` LONGTEXT NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `deleted_at` DATETIME(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cv_documents_uuid` (`uuid`),
  KEY `idx_cv_documents_candidate` (`candidate_profile_id`, `deleted_at`, `updated_at`),
  KEY `idx_cv_documents_linked_cv` (`linked_cv_id`),
  CONSTRAINT `fk_cv_documents_candidate` FOREIGN KEY (`candidate_profile_id`) REFERENCES `candidate_profiles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cv_documents_linked_cv` FOREIGN KEY (`linked_cv_id`) REFERENCES `cvs` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='CV trực tuyến do ứng viên tạo và chỉnh sửa trên hệ thống';

-- ==============================================================================
-- Seed 8 Ready-to-Use CV Templates (4 Vietnamese + 4 English across industries)
-- ==============================================================================

INSERT IGNORE INTO `cv_templates`
(`slug`, `name`, `language`, `category`, `layout_key`, `accent_color`, `font_family`, `description`, `tags`, `sample_content_json`, `is_featured`, `display_order`)
VALUES
(
  'vi-fullstack-modern',
  'Kỹ sư Phần mềm Fullstack (Hiện đại 2 cột)',
  'vi',
  'IT',
  'MODERN_SIDEBAR',
  '#059669',
  'BE_VIETNAM_PRO',
  'Bố cục 2 cột chuẩn TopCV với thanh thông tin nổi bật bên trái, tối ưu trình bày kỹ năng lập trình và dự án thực chiến.',
  'Tiếng Việt,IT,Fullstack,2 Cột,Chuẩn ATS',
  '{
    "personal": {
      "fullName": "Nguyễn Minh Quân",
      "headline": "Kỹ sư Phần mềm Fullstack (Java / Spring Boot & React)",
      "email": "minhquan.dev@gmail.com",
      "phone": "0908 456 789",
      "location": "TP. Hồ Chí Minh",
      "dateOfBirth": "14/05/1999",
      "linkedin": "linkedin.com/in/nguyenminhquan-dev",
      "github": "github.com/minhquan-dev",
      "portfolio": "minhquan.dev",
      "avatarUrl": ""
    },
    "summary": "Kỹ sư phần mềm Fullstack với 4 năm kinh nghiệm thiết kế và vận hành các hệ thống backend chịu tải cao bằng Java Spring Boot, Microservices cùng giao diện React/TypeScript hiện đại. Đam mê tối ưu hiệu năng truy vấn cơ sở dữ liệu, xây dựng quy trình CI/CD tự động và tạo ra sản phẩm mang lại giá trị kinh doanh rõ rệt.",
    "experiences": [
      {
        "id": "exp-vi-1",
        "role": "Senior Fullstack Software Engineer",
        "company": "VNG Digital Business",
        "period": "03/2023 - Hiện tại",
        "location": "TP. Hồ Chí Minh",
        "bullets": [
          "Thiết kế và tái cấu trúc dịch vụ thanh toán sang kiến trúc Microservices (Spring Boot 3, Kafka, Redis), giảm độ trễ P99 từ 420ms xuống 68ms cho hơn 1,8 triệu người dùng.",
          "Xây dựng hệ thống Dashboard quản trị doanh nghiệp bằng React 19, TypeScript và Tailwind CSS giúp tăng 35% tốc độ thao tác của đội vận hành.",
          "Hướng dẫn chuyên môn (mentor) cho 3 lập trình viên Junior và chuẩn hóa bộ kiểm thử tự động JUnit 5 đạt độ phủ 84%."
        ]
      },
      {
        "id": "exp-vi-2",
        "role": "Backend Software Developer",
        "company": "FPT Software",
        "period": "07/2021 - 02/2023",
        "location": "TP. Hồ Chí Minh",
        "bullets": [
          "Phát triển hơn 40 RESTful API chuẩn OpenAPI 3.0 cho khách hàng tài chính Nhật Bản với độ ổn định đạt 99,95% SLA.",
          "Tối ưu câu truy vấn MySQL và đánh chỉ mục composite index, rút ngắn thời gian xuất báo cáo cuối ngày từ 45 giây xuống còn 2,4 giây."
        ]
      }
    ],
    "educations": [
      {
        "id": "edu-vi-1",
        "school": "Đại học Bách Khoa TP.HCM (HCMUT)",
        "degree": "Kỹ sư Khoa học Máy tính",
        "year": "2017 - 2021",
        "details": "GPA: 3.58/4.0 • Tốt nghiệp loại Giỏi • Luận văn xuất sắc về Hệ thống phân tán thời gian thực."
      }
    ],
    "skills": [
      {"name": "Java", "level": "EXPERT", "category": "Backend"},
      {"name": "Spring Boot", "level": "EXPERT", "category": "Backend"},
      {"name": "React", "level": "ADVANCED", "category": "Frontend"},
      {"name": "TypeScript", "level": "ADVANCED", "category": "Frontend"},
      {"name": "MySQL", "level": "ADVANCED", "category": "Database"},
      {"name": "Docker", "level": "ADVANCED", "category": "DevOps"},
      {"name": "Redis", "level": "INTERMEDIATE", "category": "Backend"},
      {"name": "Kafka", "level": "INTERMEDIATE", "category": "Backend"}
    ],
    "projects": [
      {
        "id": "prj-vi-1",
        "name": "TalentBridge - Nền tảng Tuyển dụng Thông minh AI",
        "role": "Lead Developer",
        "period": "2024",
        "techStack": "Spring Boot, React, PyTorch, MySQL, WebSocket",
        "link": "github.com/minhquan-dev/talentbridge",
        "bullets": [
          "Xây dựng luồng bóc tách CV PDF tự động và chấm điểm tương thích CV - JD bằng mô hình Transformer Bi-Encoder.",
          "Triển khai nhắn tin thời gian thực qua WebSocket STOMP và đóng gói vận hành đa dịch vụ bằng Docker Compose."
        ]
      }
    ],
    "certifications": [
      {"id": "cert-vi-1", "name": "AWS Certified Solutions Architect - Associate", "issuer": "Amazon Web Services", "year": "2024"},
      {"id": "cert-vi-2", "name": "Oracle Certified Professional: Java SE 17 Developer", "issuer": "Oracle", "year": "2023"}
    ],
    "languages": [
      {"id": "lang-vi-1", "name": "Tiếng Việt", "level": "Bản ngữ"},
      {"id": "lang-vi-2", "name": "Tiếng Anh", "level": "IELTS 7.0 (Giao tiếp công việc thành thạo)"}
    ],
    "awards": [
      {"id": "awd-vi-1", "name": "Nhân viên Công nghệ Xuất sắc Quý IV", "issuer": "VNG Digital Business", "year": "2024"}
    ],
    "sections": {
      "showAvatar": true,
      "showSummary": true,
      "showExperience": true,
      "showEducation": true,
      "showSkills": true,
      "showProjects": true,
      "showCertifications": true,
      "showLanguages": true,
      "showAwards": true
    }
  }',
  1,
  1
),
(
  'en-backend-classic-ats',
  'Senior Backend & Cloud Engineer (Classic ATS)',
  'en',
  'IT',
  'CLASSIC_ATS',
  '#1E293B',
  'INTER_CLEAN',
  'Harvard-inspired single-column ATS resume layout engineered for top international tech companies and maximum readability.',
  'English,Backend,Cloud,Single Column,100% ATS',
  '{
    "personal": {
      "fullName": "Tran Gia Bao",
      "headline": "Senior Backend & Cloud Systems Engineer",
      "email": "giabao.tran@gmail.com",
      "phone": "+84 912 678 234",
      "location": "Ho Chi Minh City, Vietnam",
      "dateOfBirth": "",
      "linkedin": "linkedin.com/in/trangiabao-swe",
      "github": "github.com/giabao-cloud",
      "portfolio": "trangiabao.io",
      "avatarUrl": ""
    },
    "summary": "Results-driven Senior Backend Engineer with 5+ years of experience architecting high-throughput distributed services in Java, Go, and AWS. Proven track record in scaling fintech payment pipelines to 12,000 TPS, reducing cloud compute spend by 28%, and mentoring cross-functional Agile engineering squads.",
    "experiences": [
      {
        "id": "exp-en-1",
        "role": "Senior Backend Engineer",
        "company": "NAB Innovation Centre Vietnam",
        "period": "01/2023 - Present",
        "location": "Ho Chi Minh City",
        "bullets": [
          "Architected event-driven transaction microservices using Java 21, Spring Boot 3, and Apache Kafka, sustaining 12,000 TPS at 99.99% availability.",
          "Cut AWS EKS infrastructure costs by 28% (~$42K/year) via JVM memory tuning, horizontal pod autoscaling, and Redis read-through caching.",
          "Led bi-weekly architecture reviews and raised automated integration test coverage from 52% to 88% across 6 core banking repositories."
        ]
      },
      {
        "id": "exp-en-2",
        "role": "Software Engineer (Backend)",
        "company": "KMS Technology",
        "period": "06/2020 - 12/2022",
        "location": "Ho Chi Minh City",
        "bullets": [
          "Built multi-tenant SaaS REST APIs and PostgreSQL reporting views serving 350+ North American healthcare clinics.",
          "Automated blue-green CI/CD pipelines with GitHub Actions, Docker, and Terraform, cutting deployment lead time from 2 hours to 9 minutes."
        ]
      }
    ],
    "educations": [
      {
        "id": "edu-en-1",
        "school": "University of Information Technology (VNU-HCM)",
        "degree": "B.Eng. in Software Engineering",
        "year": "2016 - 2020",
        "details": "GPA: 3.62/4.0 • Honors Degree • First Prize, UIT Hackathon 2019."
      }
    ],
    "skills": [
      {"name": "Java", "level": "EXPERT", "category": "Languages"},
      {"name": "Spring Boot", "level": "EXPERT", "category": "Frameworks"},
      {"name": "Go", "level": "ADVANCED", "category": "Languages"},
      {"name": "PostgreSQL", "level": "EXPERT", "category": "Databases"},
      {"name": "Kafka", "level": "ADVANCED", "category": "Messaging"},
      {"name": "AWS", "level": "ADVANCED", "category": "Cloud"},
      {"name": "Kubernetes", "level": "ADVANCED", "category": "DevOps"},
      {"name": "Terraform", "level": "INTERMEDIATE", "category": "DevOps"}
    ],
    "projects": [
      {
        "id": "prj-en-1",
        "name": "Real-Time Fraud Detection Streaming Engine",
        "role": "Tech Lead",
        "period": "2023 - 2024",
        "techStack": "Kafka Streams, Java 21, Redis, Prometheus, Grafana",
        "link": "github.com/giabao-cloud/fraud-stream",
        "bullets": [
          "Processed 1.2M card transactions/hour with sub-25ms scoring latency and zero false-decline incidents during Tet peak traffic."
        ]
      }
    ],
    "certifications": [
      {"id": "cert-en-1", "name": "AWS Certified Developer - Associate", "issuer": "Amazon Web Services", "year": "2024"},
      {"id": "cert-en-2", "name": "Certified Kubernetes Application Developer (CKAD)", "issuer": "CNCF", "year": "2023"}
    ],
    "languages": [
      {"id": "lang-en-1", "name": "English", "level": "Fluent / Professional Working (IELTS 7.5)"},
      {"id": "lang-en-2", "name": "Vietnamese", "level": "Native"}
    ],
    "awards": [
      {"id": "awd-en-1", "name": "Engineering Excellence Star Award", "issuer": "NAB Innovation Centre", "year": "2024"}
    ],
    "sections": {
      "showAvatar": false,
      "showSummary": true,
      "showExperience": true,
      "showEducation": true,
      "showSkills": true,
      "showProjects": true,
      "showCertifications": true,
      "showLanguages": true,
      "showAwards": true
    }
  }',
  1,
  2
),
(
  'vi-fresher-creative',
  'Thực tập sinh / Fresher CNTT (Sáng tạo Trẻ trung)',
  'vi',
  'FRESHER',
  'CREATIVE_ACCENT',
  '#0284C7',
  'BE_VIETNAM_PRO',
  'Thiết kế thanh nhấn màu tinh tế, làm nổi bật học vấn, GPA, đồ án tốt nghiệp và dự án cá nhân cho sinh viên năm cuối & Fresher.',
  'Tiếng Việt,Fresher,Thực tập sinh,Sinh viên',
  '{
    "personal": {
      "fullName": "Lê Thảo Vy",
      "headline": "Thực tập sinh Frontend Developer (React / TypeScript)",
      "email": "thaovy.le.it@gmail.com",
      "phone": "0934 512 889",
      "location": "TP. Hồ Chí Minh",
      "dateOfBirth": "22/09/2004",
      "linkedin": "linkedin.com/in/lethaovy-fe",
      "github": "github.com/thaovy-ui",
      "portfolio": "thaovy.vercel.app",
      "avatarUrl": ""
    },
    "summary": "Sinh viên năm cuối ngành Công nghệ Thông tin (GPA 3.68/4.0) với nền tảng vững chắc về React, TypeScript, Tailwind CSS và tư duy trải nghiệm người dùng hiện đại. Mong muốn gia nhập môi trường phát triển sản phẩm chuyên nghiệp ở vị trí Thực tập sinh / Fresher Frontend để đóng góp xây dựng giao diện mượt mà và học hỏi quy trình Agile thực tế.",
    "experiences": [
      {
        "id": "exp-fr-1",
        "role": "Thành viên Ban Kỹ thuật Web (CLB Lập trình)",
        "company": "HCMUS DevClub",
        "period": "09/2024 - Hiện tại",
        "location": "TP. Hồ Chí Minh",
        "bullets": [
          "Xây dựng trang đăng ký sự kiện Hackathon thường niên cho hơn 600 sinh viên tham dự bằng React và Vite.",
          "Phối hợp với nhóm thiết kế Figma chuẩn hóa bộ component tái sử dụng, giúp giảm 40% thời gian code giao diện cho các dự án CLB."
        ]
      }
    ],
    "educations": [
      {
        "id": "edu-fr-1",
        "school": "Đại học Khoa học Tự nhiên - ĐHQG TP.HCM (HCMUS)",
        "degree": "Cử nhân Công nghệ Thông tin",
        "year": "2022 - 2026 (Dự kiến)",
        "details": "GPA tích lũy: 3.68/4.0 • Học bổng Khuyến khích học tập 4 học kỳ liên tiếp."
      }
    ],
    "skills": [
      {"name": "React", "level": "ADVANCED", "category": "Frontend"},
      {"name": "TypeScript", "level": "INTERMEDIATE", "category": "Frontend"},
      {"name": "Tailwind CSS", "level": "ADVANCED", "category": "Frontend"},
      {"name": "JavaScript", "level": "ADVANCED", "category": "Frontend"},
      {"name": "Git", "level": "INTERMEDIATE", "category": "Tools"},
      {"name": "Figma", "level": "INTERMEDIATE", "category": "Design"},
      {"name": "RESTful API", "level": "INTERMEDIATE", "category": "Integration"}
    ],
    "projects": [
      {
        "id": "prj-fr-1",
        "name": "EduFlow - Ứng dụng Học trực tuyến & Theo dõi Lộ trình",
        "role": "Frontend Lead (Nhóm 4 sinh viên)",
        "period": "09/2025 - 01/2026",
        "techStack": "React 19, TypeScript, Tailwind CSS, Spring Boot REST API",
        "link": "github.com/thaovy-ui/eduflow-web",
        "bullets": [
          "Phát triển giao diện khóa học responsive 100% trên mobile & desktop, hỗ trợ Dark Mode và kiểm tra trắc nghiệm tức thì.",
          "Tối ưu tốc độ tải trang (Lighthouse Performance 96/100) thông qua code-splitting bằng React.lazy."
        ]
      },
      {
        "id": "prj-fr-2",
        "name": "SmartBudget - Quản lý Chi tiêu Cá nhân",
        "role": "Cá nhân",
        "period": "05/2025 - 07/2025",
        "techStack": "TypeScript, React, Chart.js, LocalStorage",
        "link": "github.com/thaovy-ui/smartbudget",
        "bullets": [
          "Thiết kế biểu đồ trực quan hóa chi tiêu theo danh mục và cảnh báo vượt ngân sách tháng."
        ]
      }
    ],
    "certifications": [
      {"id": "cert-fr-1", "name": "Meta Front-End Developer Professional Certificate", "issuer": "Coursera", "year": "2025"},
      {"id": "cert-fr-2", "name": "TOEIC Listening & Reading 820/990", "issuer": "IIG Vietnam", "year": "2025"}
    ],
    "languages": [
      {"id": "lang-fr-1", "name": "Tiếng Việt", "level": "Bản ngữ"},
      {"id": "lang-fr-2", "name": "Tiếng Anh", "level": "Đọc hiểu tài liệu kỹ thuật tốt (TOEIC 820)"}
    ],
    "awards": [
      {"id": "awd-fr-1", "name": "Giải Nhì Cuộc thi Thiết kế Giao diện Web Sinh viên", "issuer": "Khoa CNTT - HCMUS", "year": "2025"}
    ],
    "sections": {
      "showAvatar": true,
      "showSummary": true,
      "showExperience": true,
      "showEducation": true,
      "showSkills": true,
      "showProjects": true,
      "showCertifications": true,
      "showLanguages": true,
      "showAwards": true
    }
  }',
  1,
  3
),
(
  'en-ai-data-executive',
  'AI & Data Science Engineer (Executive Banner)',
  'en',
  'DATA',
  'EXECUTIVE_BANNER',
  '#4F46E5',
  'INTER_CLEAN',
  'Bold top-banner executive template built for AI Engineers, ML Scientists, and Senior Specialists showcasing high-impact metrics.',
  'English,AI/ML,Data Science,Executive Banner',
  '{
    "personal": {
      "fullName": "Nguyen Hoang Nam",
      "headline": "AI / Machine Learning & NLP Engineer",
      "email": "hoangnam.ai@gmail.com",
      "phone": "+84 909 321 654",
      "location": "Ha Noi, Vietnam",
      "dateOfBirth": "",
      "linkedin": "linkedin.com/in/hoangnam-ai",
      "github": "github.com/nam-mlops",
      "portfolio": "scholar.google.com/hoangnam",
      "avatarUrl": ""
    },
    "summary": "Machine Learning Engineer with 3+ years of experience fine-tuning multilingual Transformer models, building RAG/search systems, and deploying low-latency PyTorch microservices with FastAPI and Docker. Focused on translating state-of-the-art NLP research into reliable, measurable business outcomes.",
    "experiences": [
      {
        "id": "exp-ai-1",
        "role": "AI / NLP Engineer",
        "company": "Viettel AI Solutions",
        "period": "04/2023 - Present",
        "location": "Ha Noi",
        "bullets": [
          "Fine-tuned multilingual MiniLM Bi-Encoder models on 180K Vietnamese/English resume-JD pairs, improving Top-5 retrieval NDCG@5 by 19%.",
          "Deployed quantized ONNX & FastAPI inference pipelines serving 1,500 requests/minute with P95 latency under 45ms on CPU nodes.",
          "Built automated offline evaluation harnesses tracking precision, recall, and drift across quarterly model releases."
        ]
      },
      {
        "id": "exp-ai-2",
        "role": "Junior Data Scientist",
        "company": "MoMo (M_Service)",
        "period": "08/2021 - 03/2023",
        "location": "Ho Chi Minh City",
        "bullets": [
          "Developed user churn prediction models (LightGBM, Python, SQL) driving a 14% uplift in voucher retention campaigns."
        ]
      }
    ],
    "educations": [
      {
        "id": "edu-ai-1",
        "school": "Hanoi University of Science and Technology (HUST)",
        "degree": "B.S. in Data Science & Artificial Intelligence",
        "year": "2017 - 2021",
        "details": "GPA: 3.74/4.0 • Published 1 workshop paper on Vietnamese Named Entity Recognition."
      }
    ],
    "skills": [
      {"name": "Python", "level": "EXPERT", "category": "Programming"},
      {"name": "PyTorch", "level": "EXPERT", "category": "Deep Learning"},
      {"name": "Machine Learning", "level": "EXPERT", "category": "AI"},
      {"name": "FastAPI", "level": "ADVANCED", "category": "Deployment"},
      {"name": "SQL", "level": "ADVANCED", "category": "Data"},
      {"name": "Docker", "level": "ADVANCED", "category": "MLOps"},
      {"name": "Linux", "level": "INTERMEDIATE", "category": "Infrastructure"}
    ],
    "projects": [
      {
        "id": "prj-ai-1",
        "name": "Multilingual CV-JD Semantic Matcher",
        "role": "Core Author",
        "period": "2024",
        "techStack": "PyTorch, Hugging Face, FastAPI, ONNX Runtime",
        "link": "github.com/nam-mlops/cv-jd-biencoder",
        "bullets": [
          "Designed hybrid dense embedding + rule-calibrated seniority scoring engine achieving 0.89 Spearman correlation with HR evaluations."
        ]
      }
    ],
    "certifications": [
      {"id": "cert-ai-1", "name": "Deep Learning Specialization", "issuer": "DeepLearning.AI", "year": "2023"},
      {"id": "cert-ai-2", "name": "TensorFlow & PyTorch Production MLOps", "issuer": "Coursera", "year": "2024"}
    ],
    "languages": [
      {"id": "lang-ai-1", "name": "English", "level": "Professional Fluent (IELTS 7.5)"},
      {"id": "lang-ai-2", "name": "Vietnamese", "level": "Native"}
    ],
    "awards": [
      {"id": "awd-ai-1", "name": "Top 3 Finalist - Vietnam AI Grand Challenge", "issuer": "Ministry of Science & Technology", "year": "2023"}
    ],
    "sections": {
      "showAvatar": true,
      "showSummary": true,
      "showExperience": true,
      "showEducation": true,
      "showSkills": true,
      "showProjects": true,
      "showCertifications": true,
      "showLanguages": true,
      "showAwards": true
    }
  }',
  1,
  4
),
(
  'vi-marketing-modern',
  'Chuyên viên Digital Marketing & Thương hiệu (2 cột)',
  'vi',
  'MARKETING',
  'MODERN_SIDEBAR',
  '#E11D48',
  'BE_VIETNAM_PRO',
  'Mẫu CV hiện đại nổi bật năng lực tăng trưởng chiến dịch, ROAS, truyền thông thương hiệu và thương mại điện tử.',
  'Tiếng Việt,Marketing,E-commerce,Thương hiệu',
  '{
    "personal": {
      "fullName": "Phạm Ngọc Trâm",
      "headline": "Chuyên viên Digital Marketing & Thương hiệu (Brand & Performance)",
      "email": "ngoctram.mkt@gmail.com",
      "phone": "0903 778 912",
      "location": "TP. Hồ Chí Minh",
      "dateOfBirth": "08/03/2000",
      "linkedin": "linkedin.com/in/phamngoctram-mkt",
      "github": "",
      "portfolio": "behance.net/ngoctram-campaigns",
      "avatarUrl": ""
    },
    "summary": "Chuyên viên Digital Marketing với 3,5 năm kinh nghiệm hoạch định và thực thi chiến dịch đa kênh (Meta Ads, TikTok Shop, Shopee Mall, KOL/KOC) trong ngành FMCG & Bán lẻ. Thế mạnh kết hợp tư duy xây dựng thương hiệu sáng tạo cùng phân tích số liệu hiệu suất giúp tối ưu CPA và tăng trưởng doanh thu bền vững.",
    "experiences": [
      {
        "id": "exp-mk-1",
        "role": "Senior Digital Marketing Executive",
        "company": "Shopee Mall Brand Partner - Aura Beauty",
        "period": "05/2023 - Hiện tại",
        "location": "TP. Hồ Chí Minh",
        "bullets": [
          "Quản lý ngân sách quảng cáo 450 triệu VNĐ/tháng trên Meta, TikTok và Shopee Ads, đạt ROAS trung bình 4,6x trong các đợt Mega Campaign 11.11 & 12.12.",
          "Điều phối mạng lưới hơn 120 KOC/Influencer tạo ra 18 triệu lượt xem tự nhiên và tăng 62% lượng khách hàng mới trong Q4/2024.",
          "Phối hợp với đội Trade Marketing tối ưu trang gian hàng, cải thiện tỷ lệ chuyển đổi (CR) từ 2,8% lên 4,3%."
        ]
      },
      {
        "id": "exp-mk-2",
        "role": "Content & Social Media Executive",
        "company": "Creative Pulse Agency",
        "period": "08/2021 - 04/2023",
        "location": "TP. Hồ Chí Minh",
        "bullets": [
          "Xây dựng kế hoạch nội dung Facebook & TikTok cho 5 nhãn hàng F&B và tiêu dùng nhanh, tăng trưởng 85.000 người theo dõi tự nhiên trong 12 tháng."
        ]
      }
    ],
    "educations": [
      {
        "id": "edu-mk-1",
        "school": "Đại học Kinh tế TP.HCM (UEH)",
        "degree": "Cử nhân Marketing",
        "year": "2018 - 2022",
        "details": "GPA: 3.60/4.0 • Chủ nhiệm CLB Truyền thông Sinh viên UEH."
      }
    ],
    "skills": [
      {"name": "Digital Marketing", "level": "EXPERT", "category": "Marketing"},
      {"name": "Brand Management", "level": "ADVANCED", "category": "Marketing"},
      {"name": "Content Marketing", "level": "ADVANCED", "category": "Marketing"},
      {"name": "E-commerce Operations", "level": "ADVANCED", "category": "E-commerce"},
      {"name": "Trade Marketing", "level": "INTERMEDIATE", "category": "Marketing"},
      {"name": "Communication", "level": "EXPERT", "category": "Soft Skills"}
    ],
    "projects": [
      {
        "id": "prj-mk-1",
        "name": "Chiến dịch Ra mắt Dòng Sản phẩm Chăm sóc Da Mùa Hè",
        "role": "Campaign Lead",
        "period": "04/2024 - 07/2024",
        "techStack": "TikTok Shop, Shopee Live, Meta Ads, Google Analytics 4",
        "link": "",
        "bullets": [
          "Đạt doanh số 3,8 tỷ VNĐ ngay trong tháng đầu mở bán (vượt 142% mục tiêu đề ra) và lọt Top 3 ngành hàng Chăm sóc da trên Shopee Mall."
        ]
      }
    ],
    "certifications": [
      {"id": "cert-mk-1", "name": "Google Digital Marketing & E-commerce Certificate", "issuer": "Google", "year": "2024"},
      {"id": "cert-mk-2", "name": "Meta Certified Digital Marketing Associate", "issuer": "Meta", "year": "2023"}
    ],
    "languages": [
      {"id": "lang-mk-1", "name": "Tiếng Việt", "level": "Bản ngữ"},
      {"id": "lang-mk-2", "name": "Tiếng Anh", "level": "IELTS 6.5"}
    ],
    "awards": [],
    "sections": {
      "showAvatar": true,
      "showSummary": true,
      "showExperience": true,
      "showEducation": true,
      "showSkills": true,
      "showProjects": true,
      "showCertifications": true,
      "showLanguages": true,
      "showAwards": false
    }
  }',
  1,
  5
),
(
  'en-finance-audit-classic',
  'Financial Analyst & ACCA Auditor (Classic ATS)',
  'en',
  'FINANCE',
  'CLASSIC_ATS',
  '#0F766E',
  'SERIF_ACADEMIC',
  'Refined executive serif/ATS layout tailored for Big 4 Audit, Corporate Finance, FP&A, and Banking roles.',
  'English,Finance,Audit,ACCA,Banking',
  '{
    "personal": {
      "fullName": "Minh Anh Tran, ACCA",
      "headline": "Senior Financial Auditor & FP&A Analyst",
      "email": "minhanh.finance@gmail.com",
      "phone": "+84 918 234 509",
      "location": "Ho Chi Minh City, Vietnam",
      "dateOfBirth": "",
      "linkedin": "linkedin.com/in/minhanhtran-acca",
      "github": "",
      "portfolio": "",
      "avatarUrl": ""
    },
    "summary": "ACCA Affiliate and Senior Financial Auditor with 4 years of Big 4 statutory audit, IFRS/VAS financial reporting, and FP&A forecasting experience across banking, FMCG, and manufacturing portfolios. Skilled in financial modeling, risk assessment, and board-level management reporting.",
    "experiences": [
      {
        "id": "exp-fn-1",
        "role": "Senior Audit Associate (Assurance)",
        "company": "PwC Vietnam",
        "period": "09/2022 - Present",
        "location": "Ho Chi Minh City",
        "bullets": [
          "Led statutory IFRS and VAS financial statement audits for 12 FDI manufacturing and retail clients with combined revenue exceeding $450M.",
          "Identified $1.4M in deferred tax and revenue recognition adjustments, strengthening internal control compliance for client CFOs.",
          "Coached 5 junior associates on audit sampling methodologies, Excel VBA reconciliation templates, and workpaper documentation."
        ]
      },
      {
        "id": "exp-fn-2",
        "role": "Audit Associate",
        "company": "PwC Vietnam",
        "period": "09/2021 - 08/2022",
        "location": "Ho Chi Minh City",
        "bullets": [
          "Executed substantive testing for cash, inventory, fixed assets, and intercompany reconciliations across 8 corporate engagements."
        ]
      }
    ],
    "educations": [
      {
        "id": "edu-fn-1",
        "school": "Foreign Trade University (FTU2 - HCMC)",
        "degree": "B.A. in International Finance & Accounting",
        "year": "2017 - 2021",
        "details": "GPA: 3.78/4.0 • Distinction • Valedictorian Runner-Up."
      }
    ],
    "skills": [
      {"name": "Financial Auditing", "level": "EXPERT", "category": "Assurance"},
      {"name": "Financial Accounting", "level": "EXPERT", "category": "Reporting"},
      {"name": "FP&A", "level": "ADVANCED", "category": "Analysis"},
      {"name": "Corporate Tax", "level": "ADVANCED", "category": "Tax"},
      {"name": "Risk Management", "level": "ADVANCED", "category": "Compliance"},
      {"name": "SQL", "level": "INTERMEDIATE", "category": "Tools"}
    ],
    "projects": [],
    "certifications": [
      {"id": "cert-fn-1", "name": "ACCA Affiliate (13/13 Exams Passed)", "issuer": "ACCA Global", "year": "2024"},
      {"id": "cert-fn-2", "name": "CFA Level II Candidate", "issuer": "CFA Institute", "year": "2025"}
    ],
    "languages": [
      {"id": "lang-fn-1", "name": "English", "level": "Fluent (IELTS 8.0)"},
      {"id": "lang-fn-2", "name": "Vietnamese", "level": "Native"}
    ],
    "awards": [
      {"id": "awd-fn-1", "name": "Top Performer - Assurance Practice", "issuer": "PwC Vietnam", "year": "2024"}
    ],
    "sections": {
      "showAvatar": false,
      "showSummary": true,
      "showExperience": true,
      "showEducation": true,
      "showSkills": true,
      "showProjects": false,
      "showCertifications": true,
      "showLanguages": true,
      "showAwards": true
    }
  }',
  1,
  6
),
(
  'vi-sales-b2b-executive',
  'Chuyên viên Kinh doanh B2B & Account Manager (Banner)',
  'vi',
  'BUSINESS',
  'EXECUTIVE_BANNER',
  '#D97706',
  'BE_VIETNAM_PRO',
  'Mẫu CV nhấn mạnh thành tích doanh số, tỷ lệ chốt hợp đồng và năng lực phát triển khách hàng doanh nghiệp B2B.',
  'Tiếng Việt,Kinh doanh,B2B Sales,Quản lý khách hàng',
  '{
    "personal": {
      "fullName": "Đỗ Quang Khải",
      "headline": "Chuyên viên Kinh doanh B2B & Quản lý Khách hàng Doanh nghiệp",
      "email": "quangkhai.sales@gmail.com",
      "phone": "0987 654 321",
      "location": "Hà Nội",
      "dateOfBirth": "19/11/1998",
      "linkedin": "linkedin.com/in/doquangkhai-b2b",
      "github": "",
      "portfolio": "",
      "avatarUrl": ""
    },
    "summary": "Chuyên viên Kinh doanh B2B hơn 4 năm kinh nghiệm tư vấn giải pháp công nghệ & vận hành cho khối khách hàng doanh nghiệp vừa và lớn (SME & Enterprise). Liên tục vượt 125% - 140% chỉ tiêu doanh số năm, sở hữu kỹ năng đàm phán hợp đồng giá trị cao và duy trì tỷ lệ gia hạn khách hàng trên 92%.",
    "experiences": [
      {
        "id": "exp-sl-1",
        "role": "Senior B2B Account Manager",
        "company": "TechSolutions Enterprise Vietnam",
        "period": "02/2023 - Hiện tại",
        "location": "Hà Nội",
        "bullets": [
          "Phát triển mới 42 khách hàng doanh nghiệp lớn trong lĩnh vực bán lẻ & logistics, mang về doanh thu ký mới 14,5 tỷ VNĐ/năm (đạt 138% KPI).",
          "Duy trì tỷ lệ tái ký (Retention Rate) đạt 94% và mở rộng giá trị hợp đồng (Upsell) tăng bình quân 28% mỗi năm.",
          "Xây dựng quy trình quản trị phễu bán hàng trên HubSpot CRM giúp rút ngắn chu kỳ chốt hợp đồng từ 45 ngày xuống 29 ngày."
        ]
      },
      {
        "id": "exp-sl-2",
        "role": "Business Development Executive",
        "company": "Gemadept Logistics Services",
        "period": "06/2021 - 01/2023",
        "location": "Hà Nội",
        "bullets": [
          "Tư vấn giải pháp vận tải container và khai báo hải quan cho 25 doanh nghiệp xuất nhập khẩu tại khu vực phía Bắc."
        ]
      }
    ],
    "educations": [
      {
        "id": "edu-sl-1",
        "school": "Đại học Ngoại thương Hà Nội (FTU)",
        "degree": "Cử nhân Quản trị Kinh doanh Quốc tế",
        "year": "2017 - 2021",
        "details": "GPA: 3.45/4.0 • Thành tích nổi bật trong hoạt động đối ngoại và tài trợ doanh nghiệp."
      }
    ],
    "skills": [
      {"name": "B2B Sales", "level": "EXPERT", "category": "Kinh doanh"},
      {"name": "Key Account Management", "level": "EXPERT", "category": "Kinh doanh"},
      {"name": "Commercial Negotiation", "level": "ADVANCED", "category": "Đàm phán"},
      {"name": "Customer Success", "level": "ADVANCED", "category": "Khách hàng"},
      {"name": "Communication", "level": "EXPERT", "category": "Kỹ năng mềm"}
    ],
    "projects": [],
    "certifications": [
      {"id": "cert-sl-1", "name": "HubSpot Inbound Sales & CRM Certified", "issuer": "HubSpot Academy", "year": "2024"}
    ],
    "languages": [
      {"id": "lang-sl-1", "name": "Tiếng Việt", "level": "Bản ngữ"},
      {"id": "lang-sl-2", "name": "Tiếng Anh", "level": "Giao tiếp thương mại tốt (TOEIC 800)"}
    ],
    "awards": [
      {"id": "awd-sl-1", "name": "Best Sales Performer of the Year", "issuer": "TechSolutions Enterprise", "year": "2024"}
    ],
    "sections": {
      "showAvatar": true,
      "showSummary": true,
      "showExperience": true,
      "showEducation": true,
      "showSkills": true,
      "showProjects": false,
      "showCertifications": true,
      "showLanguages": true,
      "showAwards": true
    }
  }',
  1,
  7
),
(
  'en-product-designer-creative',
  'Product & UI/UX Designer (Creative Accent)',
  'en',
  'DESIGN',
  'CREATIVE_ACCENT',
  '#7C3AED',
  'INTER_CLEAN',
  'Clean visual-accent resume crafted for Product Designers, UI/UX Designers, and Creative Leads highlighting portfolio case studies.',
  'English,UI/UX,Product Design,Creative,Figma',
  '{
    "personal": {
      "fullName": "Khanh Vy Hoang",
      "headline": "Senior Product & UI/UX Designer (Design Systems)",
      "email": "khanhvy.design@gmail.com",
      "phone": "+84 906 445 781",
      "location": "Ho Chi Minh City, Vietnam",
      "dateOfBirth": "",
      "linkedin": "linkedin.com/in/khanhvy-ux",
      "github": "",
      "portfolio": "khanhvy.design",
      "avatarUrl": ""
    },
    "summary": "Human-centered Product Designer with 4+ years crafting consumer mobile apps, B2B SaaS workflows, and scalable Figma Design Systems. Experienced in end-to-end UX research, rapid prototyping, accessibility (WCAG 2.1 AA), and close collaboration with frontend engineers to ship pixel-accurate interfaces.",
    "experiences": [
      {
        "id": "exp-ds-1",
        "role": "Product Designer (Growth & Core UX)",
        "company": "Grab Vietnam",
        "period": "03/2023 - Present",
        "location": "Ho Chi Minh City",
        "bullets": [
          "Redesigned the merchant onboarding flow across mobile and web, boosting self-serve completion rates by 31% across 45,000 SME partners.",
          "Co-authored 60+ accessible Figma Design System tokens and components adopted by 3 regional product squads."
        ]
      },
      {
        "id": "exp-ds-2",
        "role": "UI/UX Designer",
        "company": "Tiki Corporation",
        "period": "07/2021 - 02/2023",
        "location": "Ho Chi Minh City",
        "bullets": [
          "Conducted 35+ usability testing sessions for checkout & cart experiences, lowering mobile checkout drop-off by 18%."
        ]
      }
    ],
    "educations": [
      {
        "id": "edu-ds-1",
        "school": "RMIT University Vietnam",
        "degree": "Bachelor of Design (Digital Media)",
        "year": "2018 - 2021",
        "details": "GPA: 3.7/4.0 • Dean’s List for Creative Innovation."
      }
    ],
    "skills": [
      {"name": "Figma", "level": "EXPERT", "category": "Design Tools"},
      {"name": "UI/UX Design", "level": "EXPERT", "category": "Product"},
      {"name": "Tailwind CSS", "level": "INTERMEDIATE", "category": "Handoff"},
      {"name": "Communication", "level": "EXPERT", "category": "Research"},
      {"name": "Teamwork", "level": "EXPERT", "category": "Collaboration"}
    ],
    "projects": [
      {
        "id": "prj-ds-1",
        "name": "OmniUI - Multi-Theme Enterprise Design System",
        "role": "Design System Owner",
        "period": "2024",
        "techStack": "Figma Variables, Storybook, WCAG 2.1 AA",
        "link": "khanhvy.design/omni-ui",
        "bullets": [
          "Unified Light/Dark mode design tokens with engineering CSS variables, reducing UI QA bugs by 42%."
        ]
      }
    ],
    "certifications": [
      {"id": "cert-ds-1", "name": "Google UX Design Professional Certificate", "issuer": "Google", "year": "2022"},
      {"id": "cert-ds-2", "name": "Interaction Design Foundation - Mobile UX", "issuer": "IxDF", "year": "2024"}
    ],
    "languages": [
      {"id": "lang-ds-1", "name": "English", "level": "Fluent (IELTS 7.5)"},
      {"id": "lang-ds-2", "name": "Vietnamese", "level": "Native"}
    ],
    "awards": [],
    "sections": {
      "showAvatar": true,
      "showSummary": true,
      "showExperience": true,
      "showEducation": true,
      "showSkills": true,
      "showProjects": true,
      "showCertifications": true,
      "showLanguages": true,
      "showAwards": false
    }
  }',
  1,
  8
);

-- ==============================================================================
-- Seed 2 Saved Editable CV Documents (1 VI + 1 EN) for Primary Demo Candidates
-- ==============================================================================
INSERT IGNORE INTO `cv_documents`
(`uuid`, `candidate_profile_id`, `linked_cv_id`, `title`, `template_key`, `accent_color`, `font_family`, `cv_language`, `source_type`, `content_json`)
SELECT
  'cvd60001-aaaa-4444-bbbb-000000000001',
  cp.id,
  NULL,
  'CV Fullstack Java & React - Tiếng Việt (Mẫu sẵn)',
  'MODERN_SIDEBAR',
  '#059669',
  'BE_VIETNAM_PRO',
  'vi',
  'TEMPLATE',
  (SELECT sample_content_json FROM cv_templates WHERE slug = 'vi-fullstack-modern' LIMIT 1)
FROM candidate_profiles cp
JOIN users u ON u.id = cp.user_id
WHERE u.email = 'nguyenvanan.it@gmail.com'
LIMIT 1;

INSERT IGNORE INTO `cv_documents`
(`uuid`, `candidate_profile_id`, `linked_cv_id`, `title`, `template_key`, `accent_color`, `font_family`, `cv_language`, `source_type`, `content_json`)
SELECT
  'cvd60002-aaaa-4444-bbbb-000000000002',
  cp.id,
  NULL,
  'Senior Backend & Cloud Engineer CV (English Sample)',
  'CLASSIC_ATS',
  '#1E293B',
  'INTER_CLEAN',
  'en',
  'TEMPLATE',
  (SELECT sample_content_json FROM cv_templates WHERE slug = 'en-backend-classic-ats' LIMIT 1)
FROM candidate_profiles cp
JOIN users u ON u.id = cp.user_id
WHERE u.email = 'nguyenvanan.it@gmail.com'
LIMIT 1;

INSERT IGNORE INTO `cv_documents`
(`uuid`, `candidate_profile_id`, `linked_cv_id`, `title`, `template_key`, `accent_color`, `font_family`, `cv_language`, `source_type`, `content_json`)
SELECT
  'cvd60003-aaaa-4444-bbbb-000000000003',
  cp.id,
  NULL,
  'CV Kỹ sư Phần mềm - Vũ Minh Khang (Mẫu VI)',
  'MODERN_SIDEBAR',
  '#059669',
  'BE_VIETNAM_PRO',
  'vi',
  'TEMPLATE',
  (SELECT sample_content_json FROM cv_templates WHERE slug = 'vi-fullstack-modern' LIMIT 1)
FROM candidate_profiles cp
JOIN users u ON u.id = cp.user_id
WHERE u.email = 'khang.candidate@talentbridge.vn'
LIMIT 1;
