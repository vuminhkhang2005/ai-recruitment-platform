# PHẠM VI THỰC HIỆN CỦA ĐỀ TÀI

**Học phần:** Tiểu luận chuyên ngành Công nghệ phần mềm (TLCN CNPM)  
**Tên đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)  
**Sinh viên thực hiện:** Vũ Minh Khang — MSSV: 23110238  
**Hạng mục đánh giá:** Phân tích nghiệp vụ, đặc tả yêu cầu và thiết kế – giải pháp  

---

## 1. Tổng quan phạm vi và sự tương thích với Mục tiêu đề tài

Tài liệu này xác định chi tiết phạm vi thực hiện của đề tài **TalentBridge** trên 3 trụ cột: **(1) Phân tích nghiệp vụ**, **(2) Đặc tả yêu cầu chức năng và phi chức năng**, và **(3) Thiết kế kiến trúc – giải pháp kỹ thuật**, đồng thời phân định rạch ròi ranh giới **Trong phạm vi (In-Scope)** và **Ngoài phạm vi (Out-of-Scope)** để làm cơ sở thống nhất giữa sinh viên và giảng viên hướng dẫn trong quá trình triển khai và nghiệm thu.

Mọi hạng mục trong phạm vi thực hiện đều ánh xạ trực tiếp 1-1 với 4 nhóm mục tiêu (`MT-01` đến `MT-04`) đã xác lập ở tài liệu **Mục tiêu của đề tài**:

| Mục tiêu liên kết | Khối phạm vi thực hiện tương ứng | Đầu ra kỹ thuật được đánh giá |
| :---: | :--- | :--- |
| **MT-01** | Nghiệp vụ tuyển dụng đa vai trò (ATS 5 vòng, đội ngũ doanh nghiệp 3 cấp quyền, phỏng vấn `.ics`, Scorecard, chat/thông báo thời gian thực, Talent Pool, gói VIP, đánh giá công ty, quản trị & kiểm duyệt). | 12 nhóm REST API nghiệp vụ & quản trị, kênh STOMP WebSocket, bảng phân tích phễu & xuất báo cáo CSV UTF-8 BOM. |
| **MT-02** | Trình tạo CV trực tuyến WYSIWYG chuẩn ATS (8 mẫu VI/EN, sắp xếp mục, Undo/Redo, xuất PDF UTF-8, AI Import PDF); Tìm kiếm đa tiêu chí & lọc nhiều kỹ năng (`AND`/`OR`, Live Facets); Bộ 4 công cụ nghề nghiệp. | 32 tuyến giao diện Frontend, API `/skills` & `/jobs/filter-options`, dịch vụ sinh PDF tiếng Việt (`CvPdfGeneratorService`). |
| **MT-03** | Nghiên cứu, huấn luyện và tích hợp mô hình AI **Multilingual Transformer Bi-Encoder + Cross-Interaction** (`v3.0`) kèm bộ bóc tách CV PDF/DOCX tiếng Việt chuẩn NFC. | Dịch vụ suy luận FastAPI/PyTorch (`talentbridge-ai-engine`), báo cáo thực nghiệm định lượng trên `9,977` cặp CV–JD (`n_test = 1,497`), cơ chế graceful fallback. |
| **MT-04** | Kiến trúc 4 tầng đóng gói Docker Compose, bảo mật đa tầng (JWT + Refresh Token Rotation, Google OAuth2, RBAC Fail-Closed, Magic-byte Upload, chống XSS/CSV Injection/DoS), đa ngôn ngữ VI–EN, Light/Dark Mode, kiểm thử tự động. | `docker-compose.yml` (4 container), 8 tệp di trú Flyway (`V1`–`V8`), `142` JUnit 5 Backend + `4` AI Engine Unittest + `15` bộ Playwright E2E + kiểm định `32` route di động `390px`. |

---

## 2. Phân tích nghiệp vụ (Business Process Analysis)

### 2.1. Tác nhân tham gia hệ thống và mô hình phân quyền (Actors & RBAC)

TalentBridge là nền tảng tuyển dụng hai chiều đa lĩnh vực (CNTT, Tài chính – Ngân hàng, Kế toán – Kiểm toán, Marketing, Kinh doanh B2B, Chuỗi cung ứng, Thiết kế, Nhân sự…), phục vụ 4 nhóm tác nhân với ranh giới quyền hạn rõ ràng:

| Tác nhân | Vai trò / Cấp quyền hệ thống | Phạm vi thao tác nghiệp vụ được phép |
| :--- | :--- | :--- |
| **Khách vãng lai (Guest)** | Chưa đăng nhập | Tìm kiếm và lọc việc làm đa tiêu chí, xem chi tiết tin công khai (`PUBLISHED`) và hồ sơ doanh nghiệp đã xác thực, xem đánh giá công ty, sử dụng bộ công cụ nghề nghiệp và **dùng thử Trình tạo CV + tải PDF miễn phí**. |
| **Ứng viên (Candidate)** | `ROLE_CANDIDATE` | Quản lý hồ sơ cá nhân, kỹ năng, đa phiên bản CV (tải lên tối đa 20 tệp hoặc tạo/chỉnh sửa trực tuyến); dùng AI bóc tách CV, phân tích khớp CV–JD có giải thích, sinh thư giới thiệu và nhận gợi ý việc làm; ứng tuyển, rút hồ sơ khi chưa vào vòng phỏng vấn, theo dõi lịch sử trạng thái và lịch phỏng vấn; trao đổi trực tiếp với nhà tuyển dụng theo đơn ứng tuyển; lưu việc làm; đánh giá công ty đã từng ứng tuyển; nâng cấp/hủy gói **Ứng viên VIP**. |
| **Đội ngũ Tuyển dụng (Employer Team)** | `ROLE_RECRUITER` kết hợp vai trò nội bộ doanh nghiệp:<br>• `ADMIN` (Quản trị công ty)<br>• `RECRUITER` (Chuyên viên tuyển dụng)<br>• `INTERVIEWER` (Hội đồng phỏng vấn) | • **`ADMIN`**: toàn quyền quản lý hồ sơ công ty, mời/phân quyền/ngừng kích hoạt thành viên nội bộ (bảo vệ tối thiểu 1 Admin hoạt động), nâng cấp gói **VIP Partner** và bật/tắt tin Spotlight.<br>• **`ADMIN` & `RECRUITER` (Managers)**: đăng/sửa/tạm dừng/đóng/xóa tin tuyển dụng, xem toàn bộ hồ sơ ứng tuyển của công ty, chuyển vòng đơn lẻ hoặc hàng loạt kèm email cá nhân hóa, lên lịch phỏng vấn `.ics`, nhắn tin với ứng viên, tìm kiếm & mời ứng viên từ **Talent Pool**, xem thống kê tuyển dụng và xuất báo cáo CSV.<br>• **`INTERVIEWER`**: chỉ được xem hồ sơ, CV và ghi chú công khai của các đơn ứng tuyển mà mình đang được phân công trong lịch phỏng vấn còn hiệu lực (không xem được báo cáo, thanh toán VIP, CSV hay hồ sơ công ty khác) và gửi phiếu đánh giá (Scorecard). |
| **Quản trị viên nền tảng (Admin)** | `ROLE_ADMIN` | Xem tổng quan KPI toàn sàn và trạng thái dịch vụ AI; quản lý người dùng (khóa/mở khóa, gán quyền RBAC); xác minh hồ sơ doanh nghiệp (`PENDING`/`VERIFIED`/`REJECTED`); kiểm duyệt tin tuyển dụng và kiểm duyệt đánh giá công ty (`PUBLISHED`/`HIDDEN`); quản trị từ điển kỹ năng chuẩn (Master Skill Taxonomy); tra cứu nhật ký kiểm toán (`audit_logs`), nhật ký email (`email_logs`) và xuất CSV quản trị. |

### 2.2. Các chu trình nghiệp vụ cốt lõi (Core Business Workflows)

Hệ thống chuẩn hóa **5 chu trình nghiệp vụ khép kín**:

1. **Chu trình đăng tin, kiểm duyệt và ưu tiên hiển thị VIP:**
   - Doanh nghiệp tạo tin tuyển dụng với thông tin vị trí, địa điểm, hình thức, cấp bậc, dải lương (`VND`/`USD` hoặc thỏa thuận), hạn nộp, mô tả – yêu cầu – quyền lợi và danh sách kỹ năng chuẩn hóa.
   - Trạng thái tin tuân theo vòng đời chặt chẽ: `DRAFT` / `PENDING_APPROVAL` → `PUBLISHED` → `PAUSED` / `CLOSED` (tin chưa công khai hoặc thuộc công ty bị `REJECTED` bị ẩn hoàn toàn khỏi tìm kiếm công khai).
   - Doanh nghiệp đăng ký gói **VIP Partner** được ưu tiên vị trí đầu mục *Doanh nghiệp hàng đầu* trên Trang chủ và được quyền bật chế độ **Spotlight** cho tối đa **10 tin đang mở** (có khóa bi quan chống vượt hạn mức đồng thời; khi tạm dừng/xóa tin hoặc gói hết hạn qua bộ quét định kỳ, trạng thái Spotlight tự động thu hồi).

2. **Chu trình chuẩn hóa hồ sơ, tạo CV trực tuyến và ứng tuyển có hỗ trợ AI:**
   - Ứng viên tạo CV mới từ kho 8 mẫu song ngữ Việt – Anh, sửa trực tiếp nội dung trên trang A4 (WYSIWYG), sắp xếp thứ tự các mục, hoàn tác/làm lại (`Ctrl+Z`/`Ctrl+Y`), xuất PDF chuẩn tiếng Việt hoặc nhập dữ liệu từ CV PDF/DOCX hiện có bằng AI để chỉnh sửa và lưu trực tuyến (tự động liên kết thành tệp CV ứng tuyển).
   - Khi ứng tuyển vào một tin đăng, ứng viên chọn phiên bản CV phù hợp, chủ động bật/tắt tùy chọn **AI phân tích CV ↔ JD** (opt-in quyền riêng tư) để xem điểm khớp, kỹ năng đã đạt/còn thiếu và gợi ý câu hỏi phỏng vấn, có thể dùng AI sinh thư giới thiệu theo giọng điệu, rồi gửi hồ sơ (hệ thống chặn nộp trùng cùng một vị trí, chặn nộp vào tin đã đóng/hết hạn và chặn thành viên công ty tự ứng tuyển vào tin công ty mình).

3. **Chu trình xử lý hồ sơ ATS, phỏng vấn hội đồng và trao đổi thời gian thực:**
   - Đơn ứng tuyển đi qua phễu 5 giai đoạn chuẩn hóa: `APPLIED` (Đã nộp) → `SCREENING` (Sàng lọc) → `INTERVIEW` (Phỏng vấn) → `OFFERED` (Đề nghị) → `HIRED` (Đã tuyển), hoặc rẽ nhánh sang `REJECTED` (Từ chối kèm lý do bắt buộc) / `WITHDRAWN` (Ứng viên rút hồ sơ ở giai đoạn sớm).
   - Mọi bước chuyển vòng đều lưu lịch sử bất biến (`application_stage_histories`), hỗ trợ xử lý hàng loạt tối đa 100 đơn kèm trình soạn thảo email cá nhân hóa biến động (`{{candidate_name}}`, `{{job_title}}`, `{{stage_name}}`, `{{rejection_reason}}`) và gửi song song vào hộp chat.
   - Quản lý tuyển dụng lên lịch phỏng vấn nhiều vòng (Online/Offline/Phone), chỉ định hội đồng phỏng vấn (`interview_panelists`), tự động gửi email đính kèm tệp lịch chuẩn **iCalendar (`.ics`)**; thành viên hội đồng chấm điểm theo 4 tiêu chí trên **Scorecard** (`interview_evaluations`). Hai bên trao đổi trực tiếp qua WebSocket/STOMP theo từng đơn ứng tuyển; ghi chú nội bộ (`application_notes`) được cách ly tuyệt đối khỏi ứng viên.

4. **Chu trình săn nhân tài chủ động (Talent Pool) và phân tích tuyển dụng:**
   - Chỉ những ứng viên chủ động bật trạng thái sẵn sàng tìm việc (`is_open_to_work = true`) và chế độ hiển thị công khai (`visibility = PUBLIC`) mới xuất hiện trong Talent Pool.
   - Nhà tuyển dụng lọc ứng viên theo từ khóa, địa điểm, **nhiều kỹ năng (`AND`/`OR`)** và đối chiếu trực tiếp với một tin tuyển dụng của chính công ty mình để nhận điểm phù hợp; ứng viên **VIP** được xếp nổi bật ở nhóm đầu kèm thứ tự theo điểm khớp; hành động gửi lời mời ứng tuyển có cơ chế chống gửi trùng thông báo.
   - Bảng thống kê tuyển dụng (`EmployerAnalyticsPage`) tổng hợp trực tiếp từ dữ liệu thật: chỉ số KPI, phễu chuyển đổi 5 bước, phân bổ chất lượng điểm khớp ATS, top tin hiệu quả và xu hướng 4 tuần gần nhất (không dùng số liệu giả lập), hỗ trợ xuất báo cáo **CSV UTF-8 BOM** tương thích Excel tiếng Việt.

5. **Chu trình đánh giá doanh nghiệp minh bạch và quản trị nền tảng:**
   - Chỉ ứng viên đã thực sự nộp hồ sơ vào công ty mới được gửi đánh giá (mỗi ứng viên 1 đánh giá/công ty); nhãn trải nghiệm (`APPLIED` / `INTERVIEWED` / `HIRED`) được hệ thống suy xuất tự động từ lịch sử phễu tuyển dụng thực tế; hỗ trợ ẩn danh công khai và chặn hành vi tự xóa đánh giá đã bị Admin ẩn kiểm duyệt (`HIDDEN`) để đăng lại.
   - Mọi thao tác quản trị (khóa/mở tài khoản, phân quyền, xác minh doanh nghiệp, duyệt tin, ẩn/hiện đánh giá, chỉnh sửa từ điển kỹ năng) đều ghi vết vào `audit_logs`.

---

## 3. Đặc tả yêu cầu hệ thống (Requirements Specification)

### 3.1. Đặc tả Yêu cầu Chức năng (Functional Requirements)

Phạm vi chức năng của hệ thống bao gồm **9 phân hệ chính** được hiện thực trọn vẹn qua **22 REST Controllers**, **31 Services** và **32 trang giao diện Frontend**:

| Phân hệ | Mã yêu cầu | Mô tả đặc tả chức năng cốt lõi | Tác nhân chính |
| :--- | :---: | :--- | :--- |
| **1. Xác thực, Tài khoản & RBAC** | `FR-01` – `FR-04` | Đăng ký (Ứng viên / Doanh nghiệp chọn công ty sẵn có hoặc tạo mới), đăng nhập Email/Mật khẩu (`BCrypt`), đăng nhập **Google OAuth2** (kiểm tra `email_verified`), cấp phát JWT Access Token & xoay vòng Refresh Token nguyên tử (`user_tokens`), bảo vệ route theo vai trò và trạng thái tài khoản (`ACTIVE`). | Tất cả |
| **2. Hồ sơ Ứng viên & CV Builder WYSIWYG** | `FR-05` – `FR-09` | Quản lý thông tin cá nhân, trạng thái tìm việc (`PUBLIC`/`PRIVATE`), kỹ năng và đa phiên bản CV (tải lên PDF/DOC/DOCX tối đa 5MB, đặt CV mặc định, xem/tải có kiểm soát quyền). **Trình tạo CV trực tuyến WYSIWYG**: 8 mẫu song ngữ VI–EN, sửa trực tiếp trên trang A4, di chuyển sắp xếp mục, 4 bố cục, chỉnh phông/cỡ chữ/giãn dòng/màu chủ đạo, Undo/Redo (`Ctrl+Z`/`Ctrl+Y`), chấm điểm độ hoàn thiện ATS, xuất PDF chuẩn UTF-8 tiếng Việt, nhân bản CV và nhập từ PDF bằng AI. | Khách (dùng thử), Ứng viên |
| **3. Tìm kiếm Đa tiêu chí & Đa kỹ năng** | `FR-10` – `FR-13` | Tìm kiếm việc làm theo từ khóa mở rộng đồng nghĩa Việt – Anh; lọc **nhiều kỹ năng đồng thời** (`ALL` = `AND` / `ANY` = `OR`) khớp chính xác theo quan hệ bảng kỹ năng (chống trùng chuỗi con); ngăn lọc nâng cao chọn đa thành phố, đa cấp bậc, đa hình thức, đa ngành nghề, đa quy mô công ty (tách bằng `\|` cho tên chứa dấu phẩy), khoảng lương, chỉ tin công khai lương, thời gian đăng tin, tin gấp, tin VIP Spotlight, công ty xác thực; **Live Facets** đếm số tin thật; 6 kiểu sắp xếp; lưu toàn bộ bộ lọc trên URL & gợi ý từ khóa gần đây; lọc danh bạ doanh nghiệp đa tiêu chí. | Khách, Ứng viên |
| **4. AI Parsing, Explainable Matching & Gợi ý** | `FR-14` – `FR-18` | Bóc tách tự động CV (tải tệp PDF/DOCX/TXT, chọn CV có sẵn hoặc dán văn bản) kèm đồng bộ kỹ năng 1 chạm vào hồ sơ. Phân tích tương thích sâu **CV ↔ JD** trả về điểm tổng thể + 3 điểm thành phần (kỹ năng, kinh nghiệm, từ khóa), danh sách kỹ năng đã khớp/còn thiếu, câu hỏi phỏng vấn gợi ý và lời khuyên cải thiện. Sinh thư giới thiệu AI theo 4 giọng điệu. Gợi ý việc làm cá nhân hóa theo CV, kỹ năng, cấp bậc và lọc cùng thành phố/Remote. | Ứng viên |
| **5. Bộ Công cụ Định hướng Nghề nghiệp** | `FR-19` – `FR-22` | Bộ 4 công cụ thực tiễn trên `/tools`: (1) Quy đổi lương **Gross ⇄ Net** theo mức lương cơ sở và biểu thuế lũy tiến hiện hành; (2) **So sánh gói đãi ngộ Offer** (Base + Thưởng + RSU + Phúc lợi) và sinh kịch bản email đàm phán song ngữ; (3) **Lộ trình kỹ năng nghề nghiệp**; (4) **Môi trường luyện thuật toán** kèm gợi ý và đánh giá độ phức tạp. | Khách, Ứng viên |
| **6. Quản lý Tin tuyển dụng & Phễu ATS** | `FR-23` – `FR-28` | Tạo, chỉnh sửa, tạm dừng, mở lại, đóng và xóa tin tuyển dụng (kiểm tra ràng buộc lương `min ≤ max`, hạn nộp tương lai). Giao diện Master-Detail quản lý ứng viên theo trạng thái & tìm kiếm; chuyển vòng đơn lẻ hoặc hàng loạt (≤ 100 đơn) kèm trình soạn thảo email mẫu có xem trước trực tiếp; lưu lịch sử chuyển vòng; ghi chú nội bộ riêng tư/nhóm tuyển dụng; tải và xem CV bảo mật. | Đội ngũ Tuyển dụng |
| **7. Đội ngũ Tuyển dụng, Phỏng vấn & Giao tiếp Thời gian thực** | `FR-29` – `FR-33` | Mời thành viên vào công ty qua email/token xác nhận (`/invitations/accept`), đổi vai trò (`ADMIN`/`RECRUITER`/`INTERVIEWER`) và ngừng kích hoạt thành viên. Đặt lịch phỏng vấn đa vòng, phân công hội đồng, gửi email mời kèm tệp `.ics`, xem lịch phỏng vấn chung (`/interviews`) và chấm điểm Scorecard 4 tiêu chí. Hệ thống nhắn tin hai chiều thời gian thực (WebSocket STOMP + đồng bộ số tin chưa đọc) và chuông thông báo trực tuyến. | Ứng viên, Đội ngũ Tuyển dụng |
| **8. Talent Pool, Thống kê, Gói VIP & Đánh giá Công ty** | `FR-34` – `FR-38` | Săn nhân tài mở theo nhiều kỹ năng (`AND`/`OR`) và chấm điểm khớp theo tin của công ty, gửi lời mời ứng tuyển. Bảng thống kê phễu 5 vòng, KPI trung thực, phân bổ chất lượng ATS, xu hướng theo tuần và xuất CSV UTF-8 BOM (ứng viên, báo cáo tuyển dụng). Gói dịch vụ **VIP** tinh gọn (Cơ bản vs VIP cho Doanh nghiệp & Ứng viên), chu kỳ Tháng/Quý/Năm, biên lai `TB-VIP-...`, lịch sử giao dịch, bật/tắt tối đa 10 tin Spotlight và bộ quét tự động hạ hạng khi hết hạn. Đánh giá công ty 1–5 sao có xác thực trải nghiệm thực tế và biểu đồ phân bố sao. | Ứng viên, Đội ngũ Tuyển dụng |
| **9. Cổng Quản trị & Kiểm toán Hệ thống** | `FR-39` – `FR-42` | Dashboard tổng quan KPI toàn sàn và giám sát sức khỏe AI Engine; quản lý người dùng & phân quyền RBAC; xác minh doanh nghiệp, kiểm duyệt tin tuyển dụng và kiểm duyệt ẩn/hiện đánh giá công ty có lý do; quản lý Từ điển Kỹ năng chuẩn (thêm/sửa/bật-tắt kèm thống kê số tin & ứng viên sử dụng); tra cứu `audit_logs`, `email_logs` và xuất CSV danh sách người dùng/công ty/tin đăng. | Quản trị viên |

### 3.2. Đặc tả Yêu cầu Phi chức năng (Non-Functional Requirements)

- **Bảo mật & Quyền riêng tư (Security & Privacy):**
  - Mật khẩu băm bằng `BCrypt`; JWT ký HMAC-SHA256 kết hợp **Refresh Token Rotation** nguyên tử (ngăn tái sử dụng token cũ) và chỉ xóa phiên trên client khi máy chủ xác nhận `401`/`403`.
  - Mọi endpoint bảo vệ áp dụng cơ chế **Fail-Closed** (`@PreAuthorize` + kiểm tra quyền sở hữu tài nguyên theo `companyId` / `userId` / panelist hợp lệ); xóa bỏ hoàn toàn fallback mặc định user ID.
  - Kiểm tra **magic bytes** tệp CV tải lên (`%PDF-`, OLE `.doc`, ZIP `.docx` có `word/document.xml` giới hạn 100 entry), chuẩn hóa tên file basename, trả header `X-Content-Type-Options: nosniff` và `Content-Security-Policy: sandbox`.
  - Chặn Stored XSS cho trường URL (chặn `javascript:`, `vbscript:`, `data:`), vô hiệu hóa CSV Formula Injection (`=`, `+`, `-`, `@`, kể cả sau ký tự xuống dòng/khoảng trắng), giới hạn kích thước phân trang (`size ≤ 100`), giới hạn payload CV Builder (`@Valid`/`@Size`), giới hạn số trang PDF (≤ 8 trang khi sinh, ≤ 20 trang khi đọc) và kiểm tra kích thước ảnh avatar trước khi giải mã (≤ 2048×2048 px) nhằm phòng chống DoS/OOM.
- **Hiệu năng & Tối ưu truy vấn (Performance):**
  - Áp dụng `@EntityGraph`, truy vấn gom nhóm theo lô (`findByJobIdIn`, `findByCandidateProfileIdIn`, `findByUserIdIn`, `findAllById`), truy vấn đếm trực tiếp (`countBySkillId`, `countOpenJobsByCompany`, `ratingSummaryForCompany`) và cập nhật nguyên tử tại DB (`incrementViewsCount`, `incrementApplicationsCount`) nhằm loại bỏ truy vấn N+1 và quét toàn bảng.
  - Phân tách bundle Frontend bằng **Vite 8 Rolldown** (`codeSplitting.groups` + lazy-loading các route và thư viện `@stomp/stompjs`) giúp kích thước gói khởi chạy chính đạt **`145.85 kB`** (`38.40 kB` gzip).
- **Khả dụng, Đa ngôn ngữ & Trải nghiệm người dùng (Usability & i18n):**
  - Hỗ trợ chuyển đổi tức thì **Song ngữ Tiếng Việt – Tiếng Anh** trên toàn bộ giao diện, thông báo, email mẫu và xuất CSV; hỗ trợ chế độ **Light Mode / Dark Mode** (đảm bảo tờ CV A4 giữ nền trắng giấy sắc nét trong Dark Mode); thiết kế **Responsive** từ di động `390px` đến màn hình lớn `1440px+` với **0px tràn ngang**.
- **Độ tin cậy & Khả năng triển khai (Reliability & Maintainability):**
  - Hệ thống hoạt động ổn định ngay cả khi dịch vụ AI tạm gián đoạn nhờ cơ chế **Graceful Fallback** sang bộ phân tích kỹ năng cấu trúc trên Backend; có `RouteErrorBoundary` trên Frontend tránh sập trắng trang; quản lý phiên bản lược đồ CSDL hoàn toàn tự động qua **Flyway (`V1`–`V8`)** và đóng gói chạy đồng bộ 4 container bằng **Docker Compose**.

---

## 4. Thiết kế tổng thể và Giải pháp kỹ thuật (Architecture & Technical Solution)

### 4.1. Kiến trúc hệ thống 4 thành phần (4-Tier System Architecture)

Hệ thống được thiết kế theo mô hình **Modular Monolith** cho lõi nghiệp vụ kết hợp **AI Inference Microservice** tách biệt độc lập để tối ưu hiệu năng tính toán học sâu và dễ mở rộng trong tương lai:

1. **Tầng Giao diện (Frontend SPA — Port `5173`):** Xây dựng bằng **React 19, TypeScript, Vite 8 (Rolldown), Tailwind CSS, React Router v7** và `@stomp/stompjs`. Giao tiếp với Backend qua REST API (`/api/v1/**`) và WebSocket (`/ws`). Trong môi trường đóng gói Docker, **Nginx** phục vụ tệp tĩnh đã tối ưu và làm Reverse Proxy chuyển tiếp `/api/`, `/uploads/`, `/ws`.
2. **Tầng Nghiệp vụ lõi (Backend Server — Port `8080`):** Xây dựng bằng **Java 22, Spring Boot 3.3.3** theo kiến trúc phân lớp chuẩn (`Controller → Service → Repository → Entity`), gồm:
   - *Spring Security + JJWT + Google OAuth2* cho xác thực & phân quyền;
   - *Spring Data JPA + Hibernate* kết nối CSDL quan hệ;
   - *Spring WebSocket (STOMP Broker)* đẩy tin nhắn & thông báo thời gian thực;
   - *Spring Mail + Thymeleaf* sinh email giao dịch HTML và tệp lịch `.ics`;
   - *Apache PDFBox 3.0.2* trích xuất văn bản CV (spatial sorting) và sinh tệp PDF CV Builder nhúng font TrueType UTF-8 (`Be Vietnam Pro`);
   - *Spring Scheduling* chạy tác vụ định kỳ hạ hạng gói VIP hết hạn (`sweepExpiredSubscriptions`);
   - *SpringDoc OpenAPI 3* tự động sinh tài liệu API trực quan.
3. **Tầng Cơ sở dữ liệu & Lưu trữ (MySQL 8.0 — Port `3306`):** Quản lý phiên bản lược đồ nhất quán bằng **Flyway (`V1`–`V8`)** gồm **38 bảng vật lý** (ánh xạ qua **26 thực thể JPA** đang vận hành chính) và thư mục lưu trữ tệp CV/ảnh có kiểm soát tải xuống qua API xác thực.
4. **Tầng Suy luận AI (AI Engine Microservice — Port `8000`):** Xây dựng bằng **Python 3.12, FastAPI, PyTorch & HuggingFace `transformers`**, tải sẵn trọng số mô hình vào bộ nhớ qua vòng đời `lifespan`, bảo vệ suy luận đa luồng bằng `threading.Lock`, kiểm định đầu vào bằng Pydantic và cung cấp endpoint `/health`, `/api/v1/ai-engine/predict`, `/api/v1/ai-engine/metrics`.

### 4.2. Thiết kế Cơ sở dữ liệu quan hệ

Lược đồ MySQL 8.0 được chuẩn hóa chặt chẽ với khóa ngoại đồng bộ kiểu `BIGINT UNSIGNED` và nhóm thành **6 miền dữ liệu**:

| Miền dữ liệu | Các bảng cốt lõi | Thiết kế nổi bật |
| :--- | :--- | :--- |
| **Người dùng & Xác thực** | `users`, `roles`, `permissions`, `role_permissions`, `user_roles`, `user_tokens` | Phân quyền RBAC linh hoạt; lưu `user_tokens` phục vụ Refresh Token Rotation nguyên tử (`revokeIfActive`) và thu hồi phiên. |
| **Doanh nghiệp & Đội ngũ** | `companies`, `recruiter_profiles`, `company_invitations`, `company_reviews` | Tách hồ sơ doanh nghiệp và thành viên (`team_role`: `ADMIN`/`RECRUITER`/`INTERVIEWER`); lưu lời mời theo token có hạn; ràng buộc duy nhất 1 đánh giá/ứng viên/công ty. |
| **Việc làm & Từ điển Kỹ năng** | `jobs`, `skills`, `skill_aliases`, `job_skills` | Chuẩn hóa danh mục kỹ năng gốc kết hợp quan hệ nhiều-nhiều `job_skills` giúp lọc đa kỹ năng `AND`/`OR` chính xác 100%; phi chuẩn hóa có chỉ mục `is_featured`, `priority_weight`, `featured_until`. |
| **Ứng viên & CV Builder** | `candidate_profiles`, `candidate_skills`, `cvs`, `cv_templates`, `cv_documents` | Hỗ trợ đồng thời CV tải lên (`cvs`) và tài liệu CV tạo trực tuyến (`cv_documents` lưu JSON nội dung, `section_order`, cấu hình font/màu và liên kết `linked_cv_id` sang tệp PDF). |
| **Quy trình ATS, Phỏng vấn & Chat** | `job_applications`, `application_stage_histories`, `application_notes`, `interviews`, `interview_panelists`, `interview_evaluations`, `application_messages` | Lưu vết chuyển vòng bất biến; tách riêng hội đồng phỏng vấn và bảng điểm Scorecard; hỗ trợ trao đổi thời gian thực theo từng `application_id`. |
| **Gói VIP, Thông báo & Quản trị** | `subscription_plans`, `user_subscriptions`, `notifications`, `email_logs`, `audit_logs` | Quản lý danh mục gói dịch vụ và lịch sử giao dịch (`transaction_ref`), ghi nhật ký gửi email và nhật ký kiểm toán thao tác quản trị (FR-38). |

### 4.3. Giải pháp AI & Xử lý tài liệu CV tiếng Việt

- **Kiến trúc mô hình `TalentBridge-Transformer-BiEncoder v3.0`:**
  - Kế thừa backbone đa ngôn ngữ **`sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2`** (12 tầng Self-Attention, chiều nhúng $d = 384$, tổng **`118.4M` tham số**, hỗ trợ trực tiếp tiếng Việt và tiếng Anh).
  - Áp dụng **Mở khóa Tầng Chọn lọc (Selective Layer Unfreezing)**: mở khóa 6 tầng Transformer trên cùng (`Layer 6..11`) + Pooler (**`11,104,676` tham số huấn luyện**) với tốc độ học phân tầng (`lr = 2e-5` cho backbone, `lr = 3e-4` cho fusion head) và Mixed Precision `FP16`.
  - **Tháp chiếu kép Residual & Tầng tương tác chéo (Cross-Interaction Fusion Head):** Ánh xạ biểu diễn Mean-Pooled của CV và JD vào không gian chuẩn hóa $L_2$ chiều $d = 128$, ghép vector tương tác $[u \,\|\, v \,\|\, |u - v| \,\|\, (u \odot v) \,\|\, \cos(e_{CV}, e_{JD}) \,\|\, \cos(u, v) \,\|\, s_{\text{ATS}}] \in \mathbb{R}^{520}$ (với $s_{\text{ATS}}$ gồm 7 đặc trưng cấu trúc: độ phủ kỹ năng bắt buộc/tùy chọn, tỷ lệ kinh nghiệm, độ lệch cấp bậc, Jaccard từ vựng…) để dự đoán đa nhiệm 4 điểm số (`Overall`, `Skill`, `Experience`, `Keyword`) kèm khả năng giải thích rõ ràng.
- **Giải pháp xử lý CV thực tế tại Việt Nam:**
  - *PDF nhiều cột*: kích hoạt `PDFTextStripper.setSortByPosition(true)` (Apache PDFBox 3.0.2) kết hợp tách cột theo khoảng trắng/tab để không trộn lẫn cột liên hệ và cột học vấn.
  - *DOCX cấu trúc bảng*: phân tích `word/document.xml` chuyển đổi thẻ đoạn `</w:p>`, hàng `</w:tr>`, ngắt dòng `<w:br/>` thành xuống dòng thật.
  - *Chuẩn hóa Unicode & ranh giới kỹ năng*: chuẩn hóa toàn bộ văn bản về dạng dựng sẵn **Unicode NFC** (xử lý lỗi dấu tách tổ hợp NFD từ Canva/macOS) và áp dụng biểu thức ranh giới hỗ trợ dấu tiếng Việt cùng ký tự đặc biệt (`C++`, `C#`, `.NET`) giúp chống khớp nhầm chuỗi con.

### 4.4. Giải pháp Tìm kiếm, CV Builder WYSIWYG và Độ ổn định Giao diện

- **Tìm kiếm nâng cao & Lọc đa kỹ năng:** Dùng JPA `Specification` với truy vấn con `EXISTS` trên `job_skills` theo từng kỹ năng (`AND`/`OR`), mở rộng từ đồng nghĩa Việt – Anh (`expandBilingualSearchKeywords`), phân tách ký tự `|` cho ngành nghề và quy mô công ty chứa dấu phẩy (như `"Auditing, Tax & Advisory"`, `"1,000-5,000"`), kết hợp `latestParamsRef` đồng bộ tức thời `URLSearchParams` tránh mất bộ lọc khi người dùng bấm chọn nhiều tiêu chí liên tiếp.
- **Trình tạo CV trực tuyến WYSIWYG:** Sửa trực tiếp nội dung trên trang A4 (`CvA4Preview`), quản lý trạng thái lịch sử bằng ngăn xếp ảnh chụp (`pastRef` / `futureRef`, gộp nhịp gõ liên tục) hỗ trợ `Ctrl+Z` / `Ctrl+Y`, đồng bộ chế độ Dark Mode bảo toàn độ tương phản trắng giấy (`.cv-paper-light`), và xuất PDF trực tiếp bằng Apache PDFBox 3.0.2 với bộ nhớ đệm font `ConcurrentHashMap` và thuật toán ngắt dòng tuyến tính $O(L)$.

---

## 5. Phân định ranh giới thực hiện và Cơ sở đánh giá đề tài

### 5.1. Ma trận phân định Trong phạm vi (In-Scope) và Ngoài phạm vi (Out-of-Scope)

Để đảm bảo tính khả thi, chất lượng kỹ thuật cao và tiêu chí nghiệm thu rõ ràng trong khuôn khổ đồ án, ranh giới thực hiện được xác định như sau:

| Hạng mục | Trong phạm vi thực hiện của đề tài (IN-SCOPE) | Ngoài phạm vi / Hướng mở rộng tương lai (OUT-OF-SCOPE) |
| :--- | :--- | :--- |
| **Thanh toán gói VIP** | Hoàn chỉnh quy trình chọn gói, tính giá theo chu kỳ Tháng/Quý/Năm, kiểm tra phân quyền vai trò, sinh biên lai giao dịch (`TB-VIP-...`), lưu lịch sử thanh toán, kích hoạt/hủy gói và tự động hạ hạng khi hết hạn (mô phỏng xác nhận thanh toán). | Kết nối cổng thanh toán tiền thật môi trường Production (VNPay / MoMo / Stripe Merchant thật, đối soát hóa đơn VAT điện tử). |
| **Xử lý tệp CV** | Trích xuất văn bản từ CV PDF có lớp văn bản, DOCX, TXT (bao gồm bố cục 2 cột, bảng và Unicode tiếng Việt NFD/NFC). | Nhận dạng ký tự quang học (OCR) cho ảnh chụp CV mờ/nghiêng, CV viết tay hoặc phân tích Video CV. |
| **AI & Định hướng** | Fine-tune Bi-Encoder + Cross-Interaction chấm điểm tương thích có giải thích, bóc tách CV, gợi ý câu hỏi phỏng vấn, sinh thư giới thiệu và gợi ý việc làm theo ngữ cảnh. | Phỏng vấn giả lập bằng giọng nói/video thời gian thực (WebRTC + Emotion AI) hoặc tự huấn luyện LLM hàng tỷ tham số riêng. |
| **Nguồn dữ liệu việc làm** | Dữ liệu tin tuyển dụng do doanh nghiệp tạo/quản lý trực tiếp trên hệ thống cùng bộ dữ liệu mẫu đa ngành (`22` công ty, `88` tin mở, `60+` kỹ năng chuẩn). | Tự động thu thập (Web Scraping) tin tuyển dụng từ các sàn bên thứ ba theo thời gian thực. |
| **Nền tảng & Triển khai** | Ứng dụng Web Responsive (Desktop + Mobile `390px`), đóng gói 4 dịch vụ trên Docker Compose. | Ứng dụng di động gốc (Native iOS/Android) và triển khai cụm Kubernetes đa vùng (Multi-Region K8s / Service Mesh). |

### 5.2. Cơ sở đánh giá và Tiêu chí nghiệm thu đề tài

Đề tài được đánh giá khách quan dựa trên **5 nhóm tiêu chí nghiệm thu** tương ứng trực tiếp với các mục tiêu và phạm vi đã cam kết:

| STT | Tiêu chí đánh giá | Nội dung kiểm chứng cụ thể | Kết quả đạt được / Chuẩn nghiệm thu |
| :---: | :--- | :--- | :--- |
| **1** | **Độ hoàn thiện nghiệp vụ & phân quyền** | Kiểm thử toàn trình các luồng Khách, Ứng viên, Đội ngũ tuyển dụng (`ADMIN`/`RECRUITER`/`INTERVIEWER`) và Admin; kiểm tra ràng buộc nghiệp vụ, phân quyền tài nguyên và phòng thủ bảo mật. | **142 / 142** bài kiểm thử JUnit 5 Backend PASS (`0` lỗi), bao gồm các ca kiểm thử RBAC, chống upload giả mạo magic-byte, chống XSS URL, chống CSV Injection và kiểm soát VIP Spotlight. |
| **2** | **Hiệu quả mô hình AI & Xử lý CV tiếng Việt** | Đánh giá định lượng trên tập test độc lập (`n = 1,497` cặp từ `9,977` cặp CV–JD) so sánh 3 baseline; kiểm thử AI Engine service & ca biên CV 2 cột / Unicode NFD. | `MAE = 10.82`, `RMSE = 17.34`, `Pearson r = 0.715`, `Spearman ρ = 0.7177`, `Accuracy (3 lớp) = 71.88%`, **`Macro F1 = 69.52%`** (vượt xa Lexical `38.06%`, TF-IDF `38.31%`, Zero-Shot `39.10%`); **4 / 4** AI Engine Unittest PASS. |
| **3** | **Kiểm thử tích hợp đầu cuối (End-to-End)** | Chạy tự động bằng Playwright trên trình duyệt thật qua toàn bộ luồng công khai, ứng viên, nhà tuyển dụng, AI, quản trị, CV Builder, đa kỹ năng, gói VIP và tìm kiếm nâng cao. | **15 / 15** bộ kịch bản Playwright E2E PASS 100% (`Phase B`–`Phase N`, `Language Switch`, `Progress Tracker`, `EN Deep Verification`) + **16 / 16** kiểm định bảo mật & giao diện trực tiếp PASS. |
| **4** | **Chất lượng giao diện, Đa ngôn ngữ & Di động** | Quét tự động toàn bộ 32 tuyến trang ở màn hình di động `390px`, chế độ tiếng Anh và chế độ Dark Mode; kiểm tra biên dịch TypeScript & linter. | **0 / 32** route bị tràn ngang trên Mobile `390px`; **0** nhãn UI lọt tiếng Việt khi bật EN; **0** lỗi console & uncaught page errors; **0** lỗi TypeScript/oxlint; gói khởi chạy chính `145.85 kB`. |
| **5** | **Khả năng đóng gói & vận hành thực tế** | Hệ thống chạy đồng bộ 4 dịch vụ (MySQL, AI Engine, Backend, Frontend) với dữ liệu mẫu đa ngành và cơ chế di trú CSDL tự động. | Flyway `V1`–`V8` thực thi sạch trên MySQL 8.0; 3 dịch vụ trực tiếp (`:5173`, `:8080`, `:8000`) đạt `HTTP 200`, sẵn sàng đóng gói và trình diễn qua `docker-compose.yml`. |
