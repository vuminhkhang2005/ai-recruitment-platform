# NHẬT KÝ SỬ DỤNG AI (AI USAGE LOG) — PHÂN ĐỊNH RÕ PHẦN SINH VIÊN TỰ CHỦ VÀ PHẦN CÔNG CỤ HỖ TRỢ

- **Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)
- **Sinh viên thực hiện:** Vũ Minh Khang — MSSV: 23110238 *(Thành viên đơn)*
- **Giảng viên hướng dẫn:** ThS. Nguyễn Thủy An
- **Công cụ hỗ trợ sử dụng có giới hạn:** Google Antigravity (Gemini) đóng vai trò **công cụ tra cứu chuẩn kỹ thuật, sinh khung mã lặp lại (boilerplate) và hỗ trợ kiểm tra lỗi tĩnh/giao diện**
- **Tài liệu đối chiếu:** [Phụ lục B Báo cáo Tiểu luận](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/docs/bao-cao-do-an/BAO_CAO_DO_AN_TALENTBRIDGE.md) và lịch sử `211` commits tại https://github.com/vuminhkhang2005/ai-recruitment-platform.

## 1. Nguyên tắc sử dụng AI có chừng mực & Ranh giới phần sinh viên tự thực hiện hoàn toàn

Trong suốt 15 tuần thực hiện đề tài theo mô hình thành viên đơn, sinh viên áp dụng chặt chẽ nguyên tắc **Student-Led Engineering (Sinh viên làm chủ kiến trúc – nghiệp vụ – kiểm chứng; AI chỉ là công cụ trợ giúp phụ trợ như tài liệu tra cứu và bộ sinh khung mẫu)**. Sinh viên **tuyệt đối không giao khoán** cho AI thiết kế hệ thống hay tự viết hoàn chỉnh tính năng mà không có kiểm soát kỹ thuật.

### 1.1. Sáu mảng công việc trọng tâm sinh viên tự chủ thực hiện độc lập
1. **Khảo sát thực địa & thực nghiệm người dùng thật:** Trực tiếp thiết kế bảng hỏi, thu thập `38` phiếu khảo sát sinh viên, phỏng vấn trực tiếp `7` bên liên quan (`PV-01`–`PV-07`) và tổ chức đánh giá đối chứng 2 vòng trên `12` người dùng mục tiêu (`U01`–`U12`, thang SUS `69,5 → 84,5`).
2. **Phân tích nghiệp vụ & kiến trúc tổng thể:** Tự chọn lọc phạm vi đồ án, định nghĩa `9` quy tắc nghiệp vụ lõi (`BR-01`–`BR-09`), chốt `4` mục tiêu `MT-01..MT-04` cùng bộ metric đo được với GVHD; thiết kế lược đồ quan hệ chuẩn 3NF (`38` bảng MySQL, Flyway V1–V8) và phân lớp Modular Monolith 4 tầng.
3. **Làm chủ bảo mật & toàn vẹn dữ liệu:** Tự rà soát theo OWASP Top 10, kiên quyết loại bỏ dữ liệu giả lập (`4b50353`), áp dụng phân quyền Fail-Closed trên toàn bộ `130` REST API và kênh WebSocket STOMP (`StompAuthChannelInterceptor`), khóa mặc định OAuth2 sandbox (`89e756b`), kiểm định magic-byte tệp CV tải lên và chống XSS/CSV Injection (`b097585`).
4. **Kiểm thử nghiệp vụ thực tế bằng CV cá nhân & hiệu chỉnh mô hình AI:** Trực tiếp đưa **CV thật của bản thân** vào hệ thống để kiểm chứng thuật toán bóc tách & chấm điểm, qua đó tự phát hiện lỗi trộn hồ sơ mẫu, lỗi dấu tổ hợp Unicode NFD tiếng Việt, lỗi chấm lệch thâm niên Fresher/Junior và chỉ đạo hiệu chỉnh lại thuật toán (`b75f0d4`, `8103e9a`, `9b72be3`).
5. **Tự cấu hình & vận hành hạ tầng thực tế:** Tự đăng ký dự án Google Cloud OAuth2, tự viết & triển khai Google Apps Script Mail Relay, vận hành môi trường MySQL 8.0 / Docker 4 container và tự đọc log Flyway sửa lỗi CI Stage 3 trên GitHub Actions (`d1e0845`).
6. **Quy trình 4 bước thẩm định bắt buộc trước mỗi commit:** (i) Không đưa secret hay dữ liệu cá nhân thật vào prompt; (ii) Đối chiếu mọi đoạn mã tham khảo với tài liệu chính thức (Spring Security, RFC 5545, OWASP, WCAG 2.1); (iii) Tự đọc từng dòng code, cắt bỏ hoặc **bác bỏ trực tiếp các gợi ý dư thừa/sai nghiệp vụ**; (iv) Tự chạy kiểm chứng `142/142` JUnit 5, `4/4` AI unittest, `15/15` Playwright E2E và `oxlint = 0` trước khi gộp vào `main`.

## 2. Minh chứng sinh viên kiểm soát công cụ: 8 lần phát hiện lỗi / bác bỏ gợi ý của AI

Khác với việc phụ thuộc thụ động vào AI, lịch sử Git ghi nhận rõ **8 tình huống thực tế** mà sinh viên trực tiếp phát hiện sai sót, lỗ hổng hoặc phương án chưa phù hợp từ gợi ý của AI và chủ động sửa/bác bỏ:

| STT | Hạn chế / Sai sót trong gợi ý ban đầu của AI | Cách sinh viên tự phát hiện | Quyết định sửa / Bác bỏ của sinh viên | Commit đối chiếu |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Khóa ngoại `jobs.recruiter_id` ánh xạ nhầm sang `users.id`; sai giá trị ENUM `skills.category` | Chạy kiểm thử tích hợp MySQL 8.0 và đối chiếu trực tiếp tệp DDL | Tự sửa ánh xạ về `recruiter_profiles.id` và chuẩn hóa ENUM theo DDL gốc | `1734549`, `6e14224` |
| 2 | Đọc CV PDF rơi vào nhánh fallback trộn hồ sơ demo đang đăng nhập; chấm CV Intern >90% với JD Junior | Tự tải **CV cá nhân thật** để kiểm thử thực tế luồng ứng tuyển | Cô lập hoàn toàn văn bản trích từ tệp tải lên; tự định nghĩa ngưỡng phạt lệch thâm niên & ranh giới chuyên môn | `b75f0d4`, `8103e9a` |
| 3 | Lọc kỹ năng bằng khớp chuỗi con làm `Java` dính `JavaScript`; từ đồng nghĩa rộng (`design`, `credit`) làm nhiễu ngành | Thử tìm kiếm đa ngành với từ khóa ngắn và tiếng Việt | Chuyển truy vấn sang bảng quan hệ `job_skills` + word-boundary Regex; tự lọc lại bộ cụm từ đồng nghĩa chuyên ngành | `35ce219`, `9b72be3` |
| 4 | Đề xuất bật chế độ OAuth2 sandbox theo email và mở endpoint cấu hình không giới hạn vai trò | Tự rà soát theo checklist bảo mật OWASP Top 10 | Bác bỏ cấu hình mở; khóa cứng `sandbox-enabled=false` (Fail-Closed), giới hạn quyền Admin và tách secret vào `.env` | `89e756b` |
| 5 | Không xử lý dấu tổ hợp tiếng Việt Unicode NFD từ Canva, đảo cột PDF 2 cột & lệch múi giờ `NOW()` | Thử CV 2 cột Canva tiếng Việt và kiểm tra nhãn thời gian đăng tin | Yêu cầu thêm bước chuẩn hóa `Normalizer.Form.NFC`, bật `setSortByPosition(true)` và chuyển toàn bộ sang `UTC_TIMESTAMP()` | `9b72be3` |
| 6 | Thiết kế ban đầu tách form nhập CV bên trái khó dùng; dư thừa bậc gói PRO; lưới ngành nghề rườm rà | Tự trải nghiệm thực tế và đối chiếu góp ý 12 người dùng thực nghiệm | **Bác bỏ phương án cũ:** chuyển CV Builder sang chỉnh sửa trực tiếp A4 + `Ctrl+Z`, bỏ bậc PRO (`V8`), khôi phục lưới 5×2 gọn đẹp | `dddd1a5`, `c9ddeea`, `7adfb2e` |
| 7 | Tự đăng xuất khi Backend khởi động lại; cắt sai tên ngành chứa dấu phẩy; lỗi kiểu `BIGINT` ở Flyway V7 | Kiểm tra thực tế phiên làm việc và lọc ngành `"Finance, Tax & Audit"` | Chỉ xóa phiên khi nhận `401`/`403`; đổi phân tách tham số URL sang `\|`; đồng bộ kiểu `BIGINT UNSIGNED` | `b097585`, `26ac0c3`, `c9ddeea` |
| 8 | Nền in CV bị tối ở Dark Mode, bảng Admin tràn ở `1280×720`, modal lịch PV khuất nút lưu, công thức Word bị lệch font | Kiểm tra từng màn hình Playwright và soát trực quan bản in PDF | Khóa lớp `.cv-paper-light` `#FFFFFF`, gắn sticky footer modal, tinh chỉnh qua 51 Waves đến `impeccable = []`, chuyển công thức sang Word OMML | `375d296`, `598200d`, `dc2233e` |

## 3. Nhật ký tổng hợp các đợt tham vấn công cụ AI theo tiến độ (Gắn mã Commit)

| Đợt | Tuần | Mục đích tham vấn hẹp (Scope) | Phần tham khảo từ công cụ AI | Phần sinh viên tự thiết kế, lập trình & kiểm soát (Chủ đạo) | Xác minh độc lập |
| :---: | :---: | :--- | :--- | :--- | :--- |
| 1 | T01–02 | Tra cứu chuẩn IEEE 830 & cú pháp DDL MySQL 8.0 | Khung mục lục SRS và mẫu khóa chính phức hợp | Tự khảo sát 38 SV + 7 PV, cắt phạm vi, chuẩn hóa 3NF 38 bảng, bổ sung `user_tokens` & soft-delete | Chạy DDL + Seed thật; sửa `1734549`, `6e14224` |
| 2 | T03–06 | Tra cứu Tailwind layout, JWT Cookie & MockMvc | Gợi ý `overscroll-behavior`, khung `JwtFilter` | Tự định tỷ lệ 40/60 Master-Detail, thiết lập phân quyền Fail-Closed 401/403 & CORS cookie | `SecurityRbacTest`, `AuthControllerTest` PASS |
| 3 | T07–08 | Tra cứu chuẩn RFC 5545 (`.ics`) & STOMP Interceptor | Cú pháp trường `VEVENT` và khung `WebSocketConfig` | Tự thiết kế gửi mail `@Async`, lập trình chặn IDOR theo `applicationId`, giao diện chat Dual-Pane & luồng MailDev | `test_phase_f_enterprise_flow.cjs` (18/18 PASS) |
| 4 | T09–10 | Tra cứu OAuth2 OIDC, PDFBox & kiến trúc Bi-Encoder | Khung FastAPI `main.py` & mẫu `@WebMvcTest` | Tự kiểm tra bằng CV thật, sửa lỗi trộn hồ sơ & lệch thâm niên, tự triển khai Google Apps Script Relay, thiết kế đồng bộ kỹ năng 1 chạm | `AiRecommendationScoringTest` (29 ca), `b75f0d4`, `8103e9a` |
| 5 | T11–12 | Tra cứu UTF-8 BOM CSV, Unicode NFC & Docker multi-stage | Mẫu `CsvBuilder`, `Dockerfile` và regex cơ bản | Tự quy định thứ tự ưu tiên địa điểm (CV trước trường học), sửa lỗi Unicode NFD/2 cột/UTC, tự lọc từ đồng nghĩa, kiểm tra 44/44 ảnh công ty HTTP 200 | `AiCvEdgeCaseParsingTest` (5 ca), `CompanyReviewServiceTest` (9 ca) |
| 6 | T13 | Gợi ý cấu trúc Undo stack, PDFBox layout & Flyway V6–V8 | Khung component `CvBuilder`, `PricingPage` | Trực tiếp chỉ đạo UX sửa trực tiếp trên A4 + `Ctrl+Z`, tinh gọn chỉ giữ Cơ bản/VIP, chuyển tách ngành sang `\|`, xử lý phiên mạng | `125/125` JUnit 5, Phase K–N (`103/103` PASS) |
| 7 | T14 | Kiểm định bảo mật OWASP vòng 2 & rà soát chuẩn WCAG AA | Gợi ý checklist OWASP, bộ kiểm định tĩnh `impeccable` | Tự chốt cơ chế xoay vòng Refresh Token nguyên tử, magic-byte upload, bác bỏ ảnh Hero có người & lưới ngành rườm rà, chủ trì thực nghiệm 12 người dùng SUS | `142/142` JUnit 5, `impeccable = []`, SUS `69,5→84,5` |
| 8 | T15 | Tra cứu cú pháp GitHub Actions YAML & XML Word OMML | Mẫu workflow 6 chặng & cấu trúc `<m:oMath>` | Tự đọc log sửa lỗi CI Stage 3 nạp V1 DDL (`d1e0845`), tự chạy đo toàn bộ metric thật, đối soát giữ nguyên văn 3 phần GVHD xác nhận và duyệt 106 trang PDF | CI Run `#51922071871` xanh `5/5`, PDF `4,03 MB` `0` lỗi |

## 4. Danh mục các Prompt kỹ thuật đại diện theo từng giai đoạn (Tuần 01 – Tuần 15)

*(Tập hợp 25 prompt kỹ thuật mang tính đại diện xuyên suốt 5 giai đoạn phát triển — tập trung vào tham vấn kiến trúc, tra cứu tiêu chuẩn quốc tế, chẩn đoán nguyên nhân lỗi và kiểm định chất lượng.)*

### Giai đoạn 1 — Phân tích nghiệp vụ & Thiết kế dữ liệu (Tuần 01–02)
1. *"Tư vấn cấu trúc tài liệu đặc tả yêu cầu phần mềm theo chuẩn IEEE 830 và các nhóm NFR bảo mật/hiệu năng cần thiết cho hệ thống ATS."*
2. *"Tư vấn thiết kế mô hình dữ liệu quan hệ đạt chuẩn 3NF và chiến lược đánh chỉ mục (composite index) trong MySQL 8.0 cho truy vấn lọc việc làm đa tiêu chí."*
3. *"Gợi ý cấu trúc bảng trung gian `job_skills` với khóa chính phức hợp và cơ chế lưu `user_tokens` phục vụ xoay vòng Refresh Token."*

### Giai đoạn 2 — Giao diện nền tảng, REST API & Nghiệp vụ ATS Doanh nghiệp (Tuần 03–08)
4. *"Tư vấn giải pháp CSS ngăn cuộn lan (scroll chaining) cho bố cục Master-Detail 2 cột độc lập và chuyển đổi responsive trên di động 390px."*
5. *"Tư vấn kiến trúc gửi email bất đồng bộ `@Async` kết hợp `ApplicationEventPublisher` trong Spring Boot 3 và cú pháp chuẩn RFC 5545 cho tệp lịch `.ics` múi giờ UTC."*
6. *"Hướng dẫn cơ chế chặn quyền truy cập tại `StompAuthChannelInterceptor` theo `applicationId` để phòng chống lỗ hổng IDOR trên WebSocket STOMP."*
7. *"Gợi ý cấu trúc khung chấm điểm phỏng vấn Rubric Scorecard 4 chiều năng lực và kịch bản Playwright kiểm thử luồng mời thành viên qua MailDev."*

### Giai đoạn 3 — Tích hợp AI Matching, OAuth2 & Xử lý CV tiếng Việt (Tuần 09–12)
8. *"Hướng dẫn luồng OAuth 2.0 Authorization Code (OIDC) an toàn với Google cho Spring Boot + React và nguyên nhân gây lặp email thông báo cấp quyền sau mỗi lần đăng nhập."*
9. *"Tư vấn cách dùng Apache PDFBox đọc giữ nguyên vị trí cột (`setSortByPosition`) cho CV PDF 2 cột, giữ xuống dòng bảng DOCX và chuẩn hóa dấu tiếng Việt Unicode NFD → NFC."*
10. *"Phân tích nguyên nhân CV Intern bị chấm >90% với JD Junior và CV không có kỹ năng Mobile vẫn được gợi ý 95%; đề xuất quy tắc hiệu chỉnh theo thâm niên và địa điểm ưu tiên."*
11. *"Hướng dẫn cấu hình FastAPI + PyTorch Bi-Encoder (`MiniLM-L12-v2`) có khóa đa luồng suy luận và cơ chế dự phòng an toàn (Graceful Fallback) khi dịch vụ AI tạm dừng."*
12. *"Hướng dẫn xuất tệp CSV có UTF-8 BOM hiển thị đúng tiếng Việt trên Excel kèm bộ lọc vô hiệu hóa ký tự khởi đầu công thức chống CSV Formula Injection."*
13. *"Tư vấn cấu hình `React.lazy` tách bundle Vite và viết `Dockerfile` đa chặng + `docker-compose.yml` có `HEALTHCHECK` cho 4 container."*

### Giai đoạn 4 — Hoàn thiện chức năng nâng cao, Bảo mật OWASP & Trải nghiệm người dùng (Tuần 13–14)
14. *"Tư vấn cấu trúc truy vấn lọc đa kỹ năng AND/OR không khớp chuỗi con trên bảng quan hệ `job_skills` và bộ đếm trực tiếp Live Facets."*
15. *"Gợi ý kiến trúc trình soạn thảo CV trực tiếp trên khung A4 (WYSIWYG) có sắp xếp thứ tự mục, ngăn xếp hoàn tác `Ctrl+Z`/`Ctrl+Y` và xuất PDF UTF-8."*
16. *"Phân tích nguyên nhân phiên đăng nhập bị xóa khi Backend khởi động lại và cách tách lỗi mạng cục bộ khỏi mã `401`/`403` trong cơ chế Refresh Token Rotation."*
17. *"Tư vấn thiết kế kiểm định nhị phân magic-byte tệp CV tải lên (`%PDF-`, OLE `.doc`, ZIP `.docx`) và các giới hạn chống tấn công cạn kiệt tài nguyên (DoS) khi phân trang/sinh PDF."*
18. *"Tư vấn chuẩn hóa hệ token thiết kế đạt tương phản WCAG 2.1 AA (≥ 4,5:1), thay hộp thoại gốc bằng Modal có Focus Trap và cố định nền giấy in A4 trắng `#FFFFFF` ở Dark Mode."*
19. *"Tư vấn kỹ thuật chuyển cảnh mượt bằng View Transitions API cho ảnh nền sáng/tối và bố cục bảng quản trị không cắt chữ ở độ phân giải laptop 1280×720."*

### Giai đoạn 5 — CI/CD, Đo đạc Metric & Hoàn thiện chuẩn trình bày Báo cáo (Tuần 15)
20. *"Tư vấn cấu trúc pipeline GitHub Actions 6 chặng kết hợp dịch vụ `mysql:8.0`, báo cáo độ phủ JaCoCo 0.8.12, quét secret `gitleaks` và kiểm định `docker compose config`."*
21. *"Phân tích log lỗi Flyway ở Stage 3 (`Table recruiter_profiles doesn't exist`) để bổ sung bước nạp lược đồ DDL V1 trước khi chạy bộ 142 test JUnit 5."*
22. *"Hướng dẫn chuẩn hóa quy ước lập trình và quy trình kiểm soát đầu ra AI trong `CONTRIBUTING.md` theo Google Java Style và Conventional Commits."*
23. *"Tư vấn cấu trúc sơ đồ kiến trúc C4, ERD, tuần tự và biểu đồ đối chứng thực nghiệm 300 DPI bằng Matplotlib khớp bảng màu học thuật."*
24. *"Tra cứu cấu trúc XML Office Math Markup Language (`<m:oMath>`) để khắc phục lỗi lệch phông chữ công thức toán học trong tài liệu Microsoft Word."*
25. *"Rà soát tính nhất quán số liệu đo thực tế giữa 15 báo cáo tiến độ tuần, bảng metric đã được GVHD xác nhận và 9 chương báo cáo tổng kết."*

## 5. Cam kết của sinh viên

Em là **Vũ Minh Khang (MSSV: 23110238)** cam kết toàn bộ nội dung Nhật ký sử dụng AI trên là trung thực, có thể đối chiếu từng mốc thời gian với `211` commit trên repository công khai, và em hoàn toàn nắm vững kiến trúc, mã nguồn, cơ sở dữ liệu cũng như mô hình AI của hệ thống TalentBridge để trình bày và trả lời mọi câu hỏi kỹ thuật trước Hội đồng.
