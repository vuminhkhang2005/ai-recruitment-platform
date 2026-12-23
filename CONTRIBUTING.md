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
