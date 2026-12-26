# LINK REPOSITORY (GIT), LỊCH SỬ COMMIT VÀ QUYỀN TRUY CẬP HỘI ĐỒNG

## 1. Địa chỉ Repository chính thức & Xác nhận quyền truy cập Public

- **Link GitHub chính thức (PUBLIC):** https://github.com/vuminhkhang2005/ai-recruitment-platform
- **Nhánh mặc định:** `main`
- **Trạng thái quyền truy cập:** **PUBLIC** — Hội đồng đánh giá, Giảng viên hướng dẫn (ThS. Nguyễn Thủy An) và Giảng viên phản biện có thể truy cập trực tiếp mã nguồn, toàn bộ lịch sử commit, GitHub Actions CI/CD, tài liệu thiết kế và báo cáo mà không cần đăng nhập hay cấp quyền bổ sung.
- **Tài khoản tác giả duy nhất:** `vuminhkhang2005` — `Vu Minh Khang <23110238@student.hcmute.edu.vn>`
- **Tổng số commit trên nhánh `main`:** **`211` commits** trải dài xuyên suốt học kỳ từ tháng `09/2026` đến tháng `12/2026` (tuân thủ chuẩn Conventional Commits `feat`, `fix`, `ui`, `security`, `test`, `ci`, `docs`).

## 2. Phân bổ lịch sử commit theo thời gian

| Tháng thực hiện | Số lượng commit | Mốc phát triển trọng tâm |
| :---: | :---: | :--- |
| **09/2026** | 23 commits | Khởi tạo dự án React 19 + Spring Boot 3.3, tài liệu Phase 1–2 (SRS, Use Cases EA, DDL 29 bảng & Seed Data), JWT/RBAC, trang Tìm việc Master-Detail |
| **10/2026** | 99 commits | Nối dữ liệu thật 100%, Flyway V2–V4 (Hiring Team RBAC, Email `.ics`, Scorecard, Chat STOMP WebSocket), AI Resume Parser, PyTorch Bi-Encoder v3.0, OAuth2 Google, Talent Pool, Analytics, Admin 6 trang, Đánh giá công ty, Xuất CSV, Docker Compose |
| **11/2026** | 6 commits | Xử lý ca biên CV 2 cột / DOCX / Unicode `NFD→NFC`, tìm kiếm từ đồng nghĩa song ngữ Việt–Anh, mở rộng dữ liệu đa ngành 22 công ty / 88 tin mở (`V5`) |
| **12/2026** | 83+ commits | CV Builder WYSIWYG (`V6`, `Ctrl+Z`, xuất PDF UTF-8), Tìm kiếm đa kỹ năng AND/OR & Live Facets, Gói VIP (`V7`–`V8`), Bảo mật vòng 2 OWASP (`b097585`), Hệ thiết kế `DESIGN.md`, Hero ngày–đêm, Admin Console, 51 Waves sửa UI Playwright (`598200d`), Pipeline CI/CD 6 chặng (`d1e0845`), Báo cáo Tiểu luận 106 trang chuẩn mẫu & 15 báo cáo tuần |

## 3. Cấu trúc thư mục chính của Repository

| Đường dẫn trong Repository | Mô tả thành phần | Link truy cập trực tiếp |
| :--- | :--- | :--- |
| `backend/` | Spring Boot 3.3.3 (Java 22): 169 tệp chính, 130 REST API, Flyway V2–V8, 23 lớp JUnit 5 (`142/142` PASS) | [backend/](https://github.com/vuminhkhang2005/ai-recruitment-platform/tree/main/backend) |
| `frontend/` | React 19 + TypeScript + Vite 8 + Tailwind CSS: 74 tệp mã nguồn, 33 tuyến trang, 17 kịch bản Playwright E2E | [frontend/](https://github.com/vuminhkhang2005/ai-recruitment-platform/tree/main/frontend) |
| `.github/workflows/ci-cd.yml` | Pipeline CI/CD 6 chặng tự động (Build, Lint, JUnit+JaCoCo, Gitleaks+Audit, Docker, Staging Deploy) | [ci-cd.yml](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/.github/workflows/ci-cd.yml) |
| `docker-compose.yml` | Cấu hình đóng gói 4 container (`mysql`, `ai-engine`, `backend`, `frontend`) kèm `HEALTHCHECK` | [docker-compose.yml](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/docker-compose.yml) |
| `DESIGN.md` & `CONTRIBUTING.md` | Hệ thống thiết kế Architectural Editorial WCAG AA và Quy ước lập trình / Git | [DESIGN.md](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/DESIGN.md) · [CONTRIBUTING.md](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/CONTRIBUTING.md) |
| `docs/phase-1..3/` | Bộ tài liệu phân tích nghiệp vụ, SRS, Use Cases EA (`.eapx`), ERD/DDL, API & đánh giá AI | [docs/](https://github.com/vuminhkhang2005/ai-recruitment-platform/tree/main/docs) |
| `docs/bao-cao-do-an/` | Báo cáo Tiểu luận đầy đủ (MD, DOCX, PDF), 10 sơ đồ 300 DPI, 13 ảnh chụp Wave 51 và bộ tài liệu nộp cổng | [docs/bao-cao-do-an/](https://github.com/vuminhkhang2005/ai-recruitment-platform/tree/main/docs/bao-cao-do-an) |

## 4. Hướng dẫn Hội đồng chạy nhanh & Tài khoản dùng thử

```bash
git clone https://github.com/vuminhkhang2005/ai-recruitment-platform.git
cd ai-recruitment-platform
cp .env.example .env
docker compose up --build -d
# Web SPA: http://localhost:5173 | Swagger UI: http://localhost:8080/swagger-ui/index.html | AI Health: http://localhost:8000/health
```

| Vai trò dùng thử | Email | Mật khẩu | Luồng kiểm tra đề xuất |
| :--- | :--- | :---: | :--- |
| **Ứng viên** | `nguyenvanan.it@gmail.com` | `Password@123` | Lọc đa kỹ năng AND/OR (`/jobs`), AI Match & Giải thích, CV Builder WYSIWYG + `Ctrl+Z` + PDF (`/cv-builder`), Lương Gross/Net, Nhắn tin STOMP |
| **Nhà tuyển dụng (Admin)** | `recruiter.vng@vng.com.vn` | `Password@123` | Quản lý tin, ATS 5 vòng, chuyển vòng hàng loạt + Email, lịch phỏng vấn `.ics`, Scorecard, Analytics + CSV, Talent Pool |
| **Quản trị viên hệ thống** | `admin@talentbridge.vn` | `Password@123` | Dashboard KPI & sức khỏe AI (`/admin`), Quản lý người dùng, Kiểm duyệt công ty/tin/đánh giá, Từ điển 105 kỹ năng, Audit Logs |
