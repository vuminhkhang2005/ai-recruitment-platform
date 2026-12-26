# BÁO CÁO PHÂN TÍCH TĨNH MÃ NGUỒN, QUÉT SECRET VÀ TÀI LIỆU CODING CONVENTION

- **Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)
- **Sinh viên thực hiện:** Vũ Minh Khang — MSSV: 23110238 · **GVHD:** ThS. Nguyễn Thủy An
- **Minh chứng thực thi trực tiếp trên GitHub Actions:** [CI Run #51922071871 (Stage 1, 2 & 4 PASS)](https://github.com/vuminhkhang2005/ai-recruitment-platform/actions/runs/51922071871) · [CONTRIBUTING.md](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/CONTRIBUTING.md) · [DESIGN.md](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/DESIGN.md)

## 1. Báo cáo Phân tích tĩnh mã nguồn (Static Analysis)

Toàn bộ bộ công cụ biên dịch nghiêm ngặt và phân tích tĩnh được tích hợp vào **Stage 1 & Stage 2 của GitHub Actions** (`.github/workflows/ci-cd.yml`) và chạy xác minh trực tiếp trên nhánh `main`:

| STT | Công cụ / Cổng kiểm định | Phạm vi quét | Ngưỡng yêu cầu | Kết quả đo thực tế | Trạng thái |
| :---: | :--- | :--- | :---: | :--- | :---: |
| 1 | **Java Compiler (`mvn -B -DskipTests compile`, JDK 22)** | 169 tệp Java Backend (`22.497` LOC) | 0 lỗi biên dịch | **0 lỗi biên dịch** (CI Stage 1 PASS trong 43 giây) | **Đạt** |
| 2 | **TypeScript Strict & Vite 8 (`tsc -b && vite build`)** | 74 tệp Frontend TS/TSX/CSS (`41.798` LOC, `1.927` modules) | 0 lỗi kiểu & build | **0 lỗi**, gói khởi chạy `index.js` = `165,03 kB` (`43,07 kB` gzip) nhờ Rolldown code-splitting | **Đạt** |
| 3 | **Oxlint (`npx oxlint src/`)** | 73 tệp mã nguồn Frontend, **116 luật kiểm định** | 0 lỗi (`0/kLOC`) | **0 lỗi (`0 errors`)**, 89 cảnh báo mức warning (`set-state-in-effect`, `only-export-components`) trong `306 ms` — CI Stage 2 PASS | **Đạt** |
| 4 | **Impeccable UI Static Detector (`impeccable detect --json src`)** | Toàn bộ mã giao diện React/Tailwind `frontend/src` | `[]` (0 cảnh báo) | **`[]` (0 lỗi AI-slop, 0 lỗi tương phản WCAG, 0 màu đồng rò rỉ ngoài VIP)** | **Đạt** |
| 5 | **Python AST / Syntax & Pydantic Validation** | 8 tệp AI Engine (`2.402` LOC) | 0 lỗi cú pháp | **0 lỗi**, kiểm định chặt payload bằng Pydantic (HTTP `422` cho đầu vào âm/quá cỡ) | **Đạt** |

### Ghi nhận minh bạch nợ kỹ thuật từ cảnh báo Static Analysis
- **89 cảnh báo `oxlint` (0 lỗi):** Tập trung ở 2 nhóm quy tắc React Compiler mới (`react-hooks/set-state-in-effect` khi nạp dữ liệu lúc mount và `react-refresh/only-export-components` khi xuất kèm hằng số helper). Không ảnh hưởng hành vi runtime (`0` lỗi console trên 32 tuyến trang), đã được ghi nhận rõ trong Bảng 5.4 của báo cáo để chuyển sang TanStack Query ở giai đoạn mở rộng.

## 2. Báo cáo Quét Secret & Kiểm tra Lỗ hổng Thư viện (Secret & Dependency Scan)

| STT | Công cụ quét bảo mật | Phạm vi & Cách thực thi | Kết quả thực tế | Artifact / Minh chứng |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Gitleaks (`gitleaks/gitleaks-action@v2`)** | Quét toàn bộ lịch sử commit Git (`fetch-depth: 0`, `211` commits) trong **CI Stage 4** | **`0` secret rò rỉ** (không lộ API key, OAuth Client Secret, JWT production secret, mật khẩu SMTP/DB) | Artifact [`gitleaks-results.sarif`](https://github.com/vuminhkhang2005/ai-recruitment-platform/actions/runs/51922071871) · CI Stage 4 PASS (18 s) |
| 2 | **Kiểm soát `.gitignore` & `.env`** | Đối chiếu `git ls-files` với `.env`, `backend/.env`, tệp chứng chỉ & khóa cá nhân | 100% khóa nhạy cảm tách sang `.env` (không track Git), cung cấp mẫu `.env.example` | [.gitignore](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/.gitignore) · [.env.example](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/.env.example) |
| 3 | **NPM Audit (`npm audit --omit=dev --audit-level=critical`)** | Toàn bộ cây phụ thuộc production của Frontend trong **CI Stage 4** | **`0` lỗ hổng Critical** (CI PASS). Ghi nhận 2 cảnh báo mức High thuộc `react-router 7.18.4` (`GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj`) chỉ ảnh hưởng chế độ SSR, **không tác động SPA thuần** của TalentBridge | CI Stage 4 Log tại [Run #51922071871](https://github.com/vuminhkhang2005/ai-recruitment-platform/actions/runs/51922071871) |

## 3. Tài liệu Quy ước Lập trình (Coding Conventions — `CONTRIBUTING.md`)

Toàn văn quy chuẩn lập trình và đóng góp mã nguồn lưu tại [CONTRIBUTING.md](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/CONTRIBUTING.md) và quy chuẩn giao diện lưu tại [DESIGN.md](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/DESIGN.md):

```markdown
# TalentBridge Coding Conventions & Contribution Guidelines

## 1. Kiến trúc và Tổ chức Mã nguồn
- **Backend (`backend/`)**: Java 22, Spring Boot 3.3.3 theo mô hình Modular Monolith phân lớp chặt chẽ `controller -> service -> repository -> entity`, sử dụng DTO tách biệt (`dto/`) và xử lý ngoại lệ tập trung (`GlobalExceptionHandler`).
- **Frontend (`frontend/`)**: React 19, TypeScript strict (`tsc -b`), Vite 8 (Rolldown code-splitting), Tailwind CSS tuân thủ hệ token thiết kế tại [`DESIGN.md`](DESIGN.md) (WCAG AA >= 4.5:1, hỗ trợ song ngữ VI–EN và Light/Dark Mode).
- **AI Engine (`../talentbridge-ai-engine/`)**: Python 3.12, FastAPI, PyTorch, HuggingFace `transformers`, kiểm định đầu vào bằng Pydantic và khóa đa luồng suy luận bằng `threading.Lock`.
- **Database (`backend/src/main/resources/db/migration/`)**: Quản lý tiến hóa lược đồ hoàn toàn tự động qua Flyway (`V2`–`V8`), đồng bộ khóa ngoại `BIGINT UNSIGNED`, bảng mã `utf8mb4` và thời gian chuẩn UTC.

## 2. Quy ước Lập trình (Coding Conventions)
- **Java (Backend)**:
  - Tuân thủ Google Java Style: lớp `PascalCase`, phương thức/biến `camelCase`, hằng số `UPPER_SNAKE_CASE`.
  - Mọi endpoint bảo vệ phải khai báo `@PreAuthorize` kết hợp kiểm tra quyền sở hữu tài nguyên theo cơ chế **Fail-Closed**.
  - Tránh truy vấn N+1 bằng `@EntityGraph` hoặc truy vấn lô `findBy...In(...)`; mọi truy vấn phân trang kẹp `size <= 100`.
- **TypeScript / React (Frontend)**:
  - Đạt **0 lỗi** `tsc -b`, **0 lỗi** `npx oxlint src/` và **`[]`** (0 lỗi AI-slop) trên `impeccable detect --json src`.
  - Không sử dụng `window.confirm()`/`window.alert()` gốc; sử dụng `<Modal>` / `<ConfirmDialog>` có focus trap và phím `Escape`.
  - Bảo toàn quy tắc `M-UX-05`: vùng xem trước & in ấn CV A4 (`.cv-paper-light`) luôn giữ nền trắng `#FFFFFF` ngay cả trong Dark Mode.

## 3. Quy ước Git & Quy trình Kiểm soát Đầu ra AI
- **Commit Message**: Theo chuẩn **Conventional Commits** (`feat(...)`, `fix(...)`, `style(...)`, `refactor(...)`, `test(...)`, `docs(...)`, `perf(...)`, `chore(...)`).
- **Nhánh & Kiểm định trước khi gộp**:
  - Trước mỗi commit lên `main`, chạy bộ kiểm định tự động: `mvn test` (142 JUnit 5), `npm run build`, `npx oxlint src/`, và Playwright E2E tương ứng với phân hệ bị ảnh hưởng.
- **Bảo mật & Secret**:
  - Tuyệt đối không đưa `.env`, khóa OAuth2, mật khẩu SMTP hay JWT production secret vào Git (đã khai báo tại `.gitignore`).
  - Mọi đoạn mã hoặc tài liệu có sự hỗ trợ của LLM/Agentic AI đều phải được sinh viên đọc lại theo checklist bảo mật/nghiệp vụ, chạy kiểm thử thực tế và ghi vết đối chiếu với mã commit trong Nhật ký sử dụng AI.

```
