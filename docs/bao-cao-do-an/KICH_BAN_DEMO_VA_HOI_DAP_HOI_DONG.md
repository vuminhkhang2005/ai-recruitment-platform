# KỊCH BẢN DEMO TRỰC TIẾP & BỘ 25 CÂU HỎI PHẢN BIỆN HỘI ĐỒNG (Q&A)

**Đề tài 319:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (**TalentBridge**)  
**Sinh viên thực hiện:** Vũ Minh Khang — MSSV: 23110238 *(Thành viên đơn)*  
**Giảng viên hướng dẫn:** ThS. Nguyễn Thủy An  
**Repository công khai:** `https://github.com/vuminhkhang2005/ai-recruitment-platform`

---

## PHẦN I. CHECKLIST CHUẨN BỊ MÔI TRƯỜNG TRƯỚC KHI LÊN BẢO VỆ (5 PHÚT)

1. **Khởi chạy đầy đủ 4 tầng dịch vụ:**
   - Cách nhanh nhất bằng Docker Compose: `docker compose up -d` và xác nhận `docker compose ps` đều `healthy`.
   - Hoặc chạy trực tiếp cục bộ: MySQL `3306`, AI Engine (`python main.py` cổng `8000`), Spring Boot (`mvn spring-boot:run` cổng `8080`), Frontend (`npm run dev -- --port 5173`).
2. **Kiểm tra nhanh 3 đường dẫn sống trước giờ gọi tên:**
   - Web SPA: `http://localhost:5173`
   - Swagger OpenAPI 3.0 (130 API): `http://localhost:8080/swagger-ui/index.html`
   - AI Healthcheck: `http://localhost:8000/health` *(xác nhận `"model_loaded": true`)*
3. **Mở sẵn 3 tab trình duyệt phụ trợ:**
   - Tab 1: TalentBridge `http://localhost:5173` (ẩn thanh bookmark cho gọn, độ phân giải 100%).
   - Tab 2: Cửa sổ ẩn danh (Incognito) đăng nhập sẵn vai trò **Nhà tuyển dụng** (`recruiter.vng@vng.com.vn` / `Password@123`) để demo Chat STOMP 2 chiều song song!
   - Tab 3: GitHub Actions xanh `5/5`: `https://github.com/vuminhkhang2005/ai-recruitment-platform/actions/runs/51922071871`.
4. **Chuẩn bị sẵn 1 tệp CV PDF thật (2 cột tiếng Việt)** trên Desktop để demo tải lên bóc tách trực tiếp!

---

## PHẦN II. KỊCH BẢN DEMO TRỰC TIẾP 5 LUỒNG TRỌNG TÂM (5–6 PHÚT)

### Luồng 1 — Giao diện Architectural Editorial, Xác thực OAuth 2.0 / JWT & Đa ngôn ngữ (45 giây)
1. Mở Trang chủ (`/`): Trình diễn chuyển đổi **Light ↔ Dark Mode** (hiệu ứng chuyển cảnh ngày–đêm mượt trên Hero kiến trúc không con người) và đổi ngôn ngữ **VI ↔ EN** ngay trên Navbar.
2. Vào `/login`: Trỏ nút **Đăng nhập bằng Google (OAuth 2.0 OIDC)** và giải thích cơ chế kiểm tra `id_token` + `email_verified` phía Backend, đồng thời bấm đăng nhập nhanh tài khoản Ứng viên `nguyenvanan.it@gmail.com` (`Password@123`) — nhấn mạnh Cookie `HttpOnly` + cơ chế xoay vòng Refresh Token 1 lần.

### Luồng 2 — Tìm kiếm đa kỹ năng AND/OR & Phân tích độ phù hợp AI (1 phút 15 giây)
1. Vào `/jobs`: Gõ chọn cùng lúc `Java` + `Docker` với chế độ `ALL (AND)` → chỉ ra kết quả **không bị nhiễu `JavaScript`** (vì truy vấn theo `skill_id` trên bảng quan hệ `job_skills`).
2. Mở ngăn lọc nâng cao (**Advanced Filter Drawer**): Lọc ngành có dấu phẩy (VD: *Finance, Tax & Audit*) + nhìn bộ đếm **Live Facets** cập nhật trực tiếp trên URL.
3. Click chọn 1 tin tuyển dụng ở cột trái → cột phải hiển thị chi tiết sơ bộ (Master-Detail) → bấm **Phân tích AI Match / Ứng tuyển**:
   - Chỉ ra tốc độ phản hồi ~`54 ms`, điểm tổng thể `0–100`, **danh sách kỹ năng đã khớp**, **kỹ năng còn thiếu**, phân tích khoảng cách kinh nghiệm/địa điểm và **gợi ý câu hỏi phỏng vấn**.
   - Bấm mở tab **Gợi ý việc làm AI** (`/recommendations` hoặc mục gợi ý) và nộp đơn kèm CV.

### Luồng 3 — Trình tạo CV trực tuyến WYSIWYG, `Ctrl+Z`, Xuất PDF & Bóc tách CV thật (1 phút 15 giây)
1. Vào `/cv-builder`: Chọn mẫu song ngữ VI–EN, **nhấp gõ sửa trực tiếp ngay trên tờ giấy A4**, bấm nút **di chuyển thứ tự mục**, nhấn **`Ctrl+Z` để hoàn tác**, đổi màu chủ đạo & font ở thanh công cụ bên trái.
2. Bật **Dark Mode** ngay tại trang CV Builder → nhấn mạnh tờ giấy A4 vẫn **khóa cứng nền trắng `#FFFFFF`** (`M-UX-05`) để xuất in không lỗi màu → bấm **Tải PDF** mở tệp PDF tiếng Việt UTF-8 sắc nét vừa xuất từ Apache PDFBox.
3. Trình diễn nhanh nút **AI Import PDF** (tải tệp CV PDF 2 cột tiếng Việt từ máy) → hệ thống chuẩn hóa Unicode `NFD → NFC`, bảo toàn thứ tự cột và trích xuất kỹ năng tự động.

### Luồng 4 — Phễu ATS 5 vòng Doanh nghiệp, Lịch phỏng vấn `.ics`, Scorecard & Chat STOMP Thời gian thực (1 phút 30 giây)
1. Chuyển sang cửa sổ ẩn danh đã đăng nhập Nhà tuyển dụng (`recruiter.vng@vng.com.vn`) tại `/employer/applicants`:
   - Mở đơn ứng viên vừa nộp → cho thấy điểm AI Match & hồ sơ đầy đủ.
   - Demo **chuyển vòng hàng loạt** kèm khung soạn thảo email cá nhân hóa.
   - Bấm **Đặt lịch phỏng vấn** → chọn thời gian, link Google Meet, thành viên hội đồng → lưu (tự sinh tệp lịch `.ics` RFC 5545 gửi qua email bất đồng bộ `@Async`).
   - Mở khung **Scorecard 4 tiêu chí** & **Ghi chú nội bộ (Private Note)** ẩn với ứng viên.
2. Đặt 2 cửa sổ cạnh nhau (Ứng viên bên trái, HR bên phải) tại `/messages`: Gửi tin nhắn từ HR → **hiện tức thì (realtime) bên Ứng viên qua WebSocket STOMP** kèm badge chuông thông báo.
3. Lướt nhanh `/employer/analytics` (phễu chuyển đổi 5 vòng số liệu thật + nút Xuất CSV UTF-8 BOM chống Formula Injection) và `/employer/talent-pool`.

### Luồng 5 — Cổng Quản trị Admin, Swagger API & GitHub Actions CI/CD Xanh (45 giây)
1. Đăng nhập nhanh `admin@talentbridge.vn`: Mở `/admin` (KPI vận hành + bảng giám sát sức khỏe AI Engine trực tiếp), lướt qua `/admin/moderation`, `/admin/skills` (105 kỹ năng) và `/admin/audit-logs`.
2. Bật nhanh tab Swagger `http://localhost:8080/swagger-ui/index.html` (130 endpoints) và tab GitHub Actions Run `#51922071871` (`5/5` chặng xanh kèm artifact JaCoCo & Gitleaks).

---

## PHẦN III. BỘ 25 CÂU HỎI PHẢN BIỆN HỘI ĐỒNG & GỢI Ý TRẢ LỜI SẮC BÉN

### Nhóm A — Làm chủ kỹ thuật, thành viên đơn & Sử dụng AI (Cực kỳ hay bị hỏi xoáy!)

**Câu 1: Em làm đề tài một mình nhưng phạm vi rất rộng và có dùng AI trong 15 tuần. Làm sao Hội đồng tin được em thực sự hiểu mã nguồn chứ không để AI làm hết?**
> **Trả lời mẫu:** Dạ thưa thầy/cô, em sử dụng AI như một công cụ lập trình cặp hỗ trợ sinh khung boilerplate và tra cứu tiêu chuẩn, còn toàn bộ quyết định kiến trúc, nghiệp vụ, bảo mật và kiểm thử đều do em trực tiếp làm chủ. Minh chứng cụ thể nhất nằm trong lịch sử 213+ commit công khai trên GitHub với **8 lần em tự phát hiện lỗi/ảo giác của AI và tự chỉ đạo sửa hoặc bác bỏ**: ví dụ khi em đưa **CV cá nhân thật** vào test, em phát hiện mã AI gợi ý ban đầu bị trộn hồ sơ demo và chấm CV Intern tới >90% cho JD Junior (`b75f0d4`, `8103e9a`); em tự khóa lỗ hổng OAuth2 sandbox mặc định mở (`89e756b`); em phát hiện lỗi Unicode tổ hợp NFD từ Canva (`9b72be3`), và mới đây nhất em tự đọc log Flyway sửa lỗi Stage 3 trên GitHub Actions (`d1e0845`). Thầy/cô có thể chỉ định bất kỳ tệp nào trong `backend/`, `frontend/` hay `ai-engine`, em sẵn sàng mở giải thích trực tiếp luồng dữ liệu và mã nguồn ạ.

**Câu 2: Nếu chỉ ra 3 phần em tự hào nhất do chính tay em thiết kế và giải quyết vấn đề khó, đó là những phần nào?**
> **Trả lời mẫu:**
> 1. **Bài toán AI Matching có giải thích & tiền xử lý CV tiếng Việt:** Fine-tune 6 tầng cuối `MiniLM-L12-v2` kết hợp 6 đặc trưng cấu trúc ATS nâng Macro F1 từ `39,10%` lên `69,52%`, cộng với xử lý PDF 2 cột (`setSortByPosition`) và chuẩn hóa `NFD → NFC`.
> 2. **Kiến trúc bảo mật Fail-Closed xuyên suốt REST & WebSocket:** Xoay vòng Refresh Token nguyên tử `revokeIfActive`, kiểm tra quyền sở hữu `applicationId` tại `StompAuthChannelInterceptor` chống IDOR, và kiểm định magic-byte nhị phân tệp CV tải lên.
> 3. **Khép kín trải nghiệm người dùng dựa trên dữ liệu thực nghiệm:** Tự đo 2 vòng trên 12 người dùng thật để chuyển CV Builder sang chỉnh sửa WYSIWYG + `Ctrl+Z`, cắt giảm 51,4% thời gian tạo CV và nâng điểm SUS từ `69,5` lên `84,5`.

**Câu 3: Tại sao em chọn làm thành viên đơn với phạm vi 42 yêu cầu chức năng lớn như vậy?**
> **Trả lời mẫu:** Em muốn xây dựng một vòng đời tuyển dụng hai chiều hoàn chỉnh thay vì chỉ làm CRUD đăng tin đơn lẻ. Để đảm bảo tiến độ 15 tuần cho 1 người, em áp dụng Scrum lặp 1 tuần, chốt chặt phạm vi với GVHD (loại bỏ sớm các phần quá sức như thanh toán tiền thật VNPay/MoMo, OCR ảnh quét, video WebRTC) và tận dụng tự động hóa kiểm thử (JUnit 5 + Playwright) để giảm thời gian kiểm thử hồi quy.

---

### Nhóm B — Mô hình Học sâu AI & Xử lý Ngôn ngữ Tự nhiên (CV–JD Matching)

**Câu 4: Tại sao em chọn `paraphrase-multilingual-MiniLM-L12-v2` mà không dùng LLM (như GPT/Gemini API) hoặc BERT lớn (`XLM-RoBERTa`)?**
> **Trả lời mẫu:** Em cân nhắc 3 tiêu chí thực tiễn cho nền tảng tuyển dụng: **(1) Chi phí & quyền riêng tư CV:** Gửi CV chứa thông tin cá nhân qua API LLM bên thứ ba vừa tốn phí theo token vừa vi phạm yêu cầu kiểm soát dữ liệu Nghị định 13/2023/NĐ-CP; **(2) Độ trễ thời gian thực:** `MiniLM-L12-v2` chưng cất 118M tham số chạy suy luận trên CPU chỉ mất `54,2 ms` (nhanh hơn nhiều lần so với `XLM-RoBERTa` ~278M tham số hay LLM API mất 2–5 giây); **(3) Đa ngôn ngữ Anh–Việt:** Mô hình hỗ trợ sẵn 50+ ngôn ngữ nên hiểu được ngữ nghĩa chéo khi CV viết tiếng Việt còn JD viết tiếng Anh.

**Câu 5: Vì sao chỉ mở băng tinh chỉnh (fine-tune) 6 tầng Transformer cuối (`11,1M` tham số) thay vì fine-tune toàn bộ `118,1M` tham số?**
> **Trả lời mẫu:** Tập huấn luyện của em có `6.983` cặp CV–JD. Nếu mở toàn bộ 12 tầng trên tập cỡ trung bình sẽ rất dễ bị **overfitting** và phá vỡ không gian ngữ nghĩa đa ngôn ngữ đã học sẵn ở các tầng thấp (catastrophic forgetting). Đóng băng tầng embedding + 6 tầng đầu giúp giữ vững tri thức ngôn ngữ Anh–Việt, còn mở 6 tầng cuối + lớp chiếu Dual-Tower `128` chiều với Huber Loss đủ thích nghi sâu vào miền tuyển dụng, cho Validation MAE giảm mượt từ `17,45` xuống `10,91`.

**Câu 6: Biểu diễn tương tác chéo `[u; v; |u - v|; u ⊙ v]` và 6 đặc trưng cấu trúc ATS mang ý nghĩa gì?**
> **Trả lời mẫu:** Theo bài báo Sentence-BERT [11], ghép nối `|u - v|` đo khoảng cách ngữ nghĩa và tích Hadamard `u ⊙ v` nắm bắt mức độ đồng thuận giữa CV và JD. Tuy nhiên embedding câu thuần túy thường yếu về **ràng buộc định lượng cứng** (ví dụ 0 năm kinh nghiệm so với yêu cầu 5 năm, hay thiếu kỹ năng bắt buộc). Vì vậy em hợp nhất thêm 6 đặc trưng ATS (tỷ lệ phủ kỹ năng bắt buộc/tùy chọn, tỷ lệ năm kinh nghiệm, độ lệch cấp bậc, Jaccard từ vựng, độ sâu hồ sơ) tạo vector `520` chiều để mô hình vừa hiểu ngữ nghĩa vừa tôn trọng tiêu chuẩn sàng lọc thực tế.

**Câu 7: Tập dữ liệu `9.977` cặp CV–JD lấy từ đâu và có bị rò rỉ dữ liệu (data leakage) giữa train và test không?**
> **Trả lời mẫu:** Gồm `7.977` cặp thực tế từ bộ công khai HuggingFace `cnamuangtoun/resume-job-description-fit` và `2.000` cặp song ngữ Việt–Anh đa ngành có bổ sung mẫu biên khó (lệch cấp bậc, sai ngành nhưng chung từ khóa). Tập được chia **phân tầng (stratified split)** cố định `70%` train (`6.983`), `15%` validation (`1.497`) và `15%` test độc lập (`1.497`). Tập test hoàn toàn không tham gia huấn luyện hay chọn checkpoint, và cả 3 baseline đối chứng đều chạy trên đúng cùng `1.497` mẫu này.

**Câu 8: Điều gì xảy ra nếu container AI Engine (`:8000`) bị sập hoặc quá tải khi người dùng đang ứng tuyển?**
> **Trả lời mẫu:** Trong `AiService.java` em thiết kế cơ chế **Graceful Fallback**: cuộc gọi HTTP sang FastAPI có timeout chặt; nếu AI Engine tạm ngắt, Backend tự động chuyển mượt sang thuật toán chấm điểm cấu trúc nội bộ 4 trụ cột (kỹ năng chuẩn hóa, thâm niên, cấp bậc, địa điểm) mà **không làm gián đoạn luồng nộp đơn hay trả lỗi 500** cho người dùng, đồng thời bảng Dashboard `/admin` hiển thị ngay trạng thái sức khỏe AI để quản trị viên xử lý.

**Câu 9: Em xử lý thế nào khi CV PDF xuất từ Canva có 2 cột và tiếng Việt bị tách dấu tổ hợp?**
> **Trả lời mẫu:** Em xử lý hai lớp: (1) Dùng Apache PDFBox 3.0.2 bật `PDFTextStripper.setSortByPosition(true)` để sắp xếp ký tự theo tọa độ không gian X/Y thay vì thứ tự stream hỗn loạn của Canva; (2) Chạy `java.text.Normalizer.normalize(text, Normalizer.Form.NFC)` ngay sau khi trích xuất để gộp toàn bộ dấu tách tổ hợp NFD (thường gặp từ macOS/Canva) về Unicode dựng sẵn NFC trước khi đối chiếu kỹ năng và đưa vào AI. Em có 5 ca unit test riêng trong `AiCvEdgeCaseParsingTest.java` kiểm chứng ca biên này.

**Câu 10: Gói VIP có làm thay đổi điểm khớp AI để thiên vị doanh nghiệp/ứng viên trả tiền không?**
> **Trả lời mẫu:** **Tuyệt đối không** ạ (Quy tắc `BR-06`). Gói VIP chỉ ưu tiên vị trí hiển thị thương hiệu (Spotlight tối đa 10 tin/công ty trên Trang chủ, nhãn VIP Partner, nổi bật thẻ ứng viên trên Talent Pool). Điểm tương thích AI hoàn toàn tính độc lập theo năng lực thực tế của CV so với JD để bảo toàn tính công bằng và tin cậy của hệ thống.

---

### Nhóm C — Kiến trúc Phần mềm, Cơ sở dữ liệu & Hiệu năng

**Câu 11: Tại sao em chọn kiến trúc Modular Monolith cho Backend Spring Boot thay vì chia nhỏ nhiều Microservice?**
> **Trả lời mẫu:** Với đội ngũ phát triển 1 người và bài toán tuyển dụng có tính gắn kết giao dịch ACID cao (ứng tuyển ↔ hồ sơ ↔ thông báo ↔ lịch phỏng vấn), Modular Monolith phân tách sạch theo gói nghiệp vụ giúp tránh chi phí vận hành phân tán (distributed transactions, network latency) mà vẫn rất dễ bảo trì. Em chỉ tách riêng **AI Engine (Python/PyTorch)** thành microservice độc lập vì khác hẳn runtime (Python vs JVM) và yêu cầu tài nguyên RAM/CPU nạp trọng số mạng nơ-ron.

**Câu 12: Làm sao em giải quyết dứt điểm lỗi tìm `Java` lại ra tin `JavaScript` hoặc lọc ngành có dấu phẩy như `"Finance, Tax & Audit"`?**
> **Trả lời mẫu:**
> - Với kỹ năng: Em chuẩn hóa kỹ năng thành bảng riêng `skills` và bảng quan hệ nhiều-nhiều `job_skills(job_id, skill_id)` thay vì lưu chuỗi text rồi dùng `LIKE '%Java%'`. Khi lọc nhiều kỹ năng chế độ `ALL (AND)`, JPA Specification dùng `HAVING COUNT(DISTINCT skill_id) = N` kết hợp đối chiếu chính xác mã kỹ năng, đạt **0% dương tính giả** (đã kiểm chứng bằng `MultiSkillSearchTest`).
> - Với ngành nghề chứa dấu phẩy: Thay vì ngăn cách query parameter URL bằng dấu phẩy `,` dễ bị Spring cắt vỡ chuỗi `"Finance, Tax & Audit"` thành 2 phần tử sai, em chuyển quy ước phân tách danh sách ngành nghề và quy mô sang ký tự ống đứng **`|`** (`26ac0c3`).

**Câu 13: Em quản lý tiến hóa cơ sở dữ liệu như thế nào khi bổ sung thêm tính năng mới suốt 15 tuần?**
> **Trả lời mẫu:** Em sử dụng **Flyway Migration** (`V1` là baseline từ `02_DATABASE_SCHEMA_DDL.sql` với 29 bảng ban đầu, sau đó nâng cấp dần `V2` Hiring Team/Interviews/STOMP, `V3` Email logs/OAuth, `V4` Company Reviews, `V5` Dữ liệu đa ngành 22 công ty/88 tin, `V6` CV Builder, `V7–V8` Gói VIP, tổng 38 bảng). Tất cả tuân thủ nguyên tắc **chỉ bổ sung an toàn (additive migration)**, đồng bộ kiểu khóa ngoại `BIGINT UNSIGNED` và bảng mã `utf8mb4`.

**Câu 14: Tại sao lại chọn gửi email bất đồng bộ `@Async` và dùng Google Apps Script Mail Relay?**
> **Trả lời mẫu:** Gửi email SMTP trực tiếp trong luồng HTTP request sẽ làm chậm API đặt lịch phỏng vấn hay chuyển vòng hàng loạt (100 ứng viên có thể treo vài phút). Em dùng `ApplicationEventPublisher` + `@Async` để tách hoàn toàn tác vụ gửi mail và sinh tệp `.ics` chạy nền, trả kết quả API trong `< 100 ms`. Đồng thời em hỗ trợ linh hoạt cả MailDev cục bộ lẫn Google Apps Script Relay vì nhiều hạ tầng cloud miễn phí chặn cổng SMTP 25/587.

---

### Nhóm D — Bảo mật OWASP & Real-time WebSocket

**Câu 15: Cơ chế Refresh Token Rotation trong hệ thống hoạt động ra sao và chống đánh cắp token thế nào?**
> **Trả lời mẫu:** Khi người dùng đăng nhập, Backend cấp Access Token ngắn hạn (30 phút) và Refresh Token (7 ngày) qua cookie `HttpOnly` (chống JavaScript đọc trộm khi XSS), đồng thời lưu bản ghi trong bảng `user_tokens`. Khi làm mới phiên, `AuthServiceImpl` gọi câu lệnh cập nhật nguyên tử `revokeIfActive` — **mỗi Refresh Token chỉ được dùng đúng 1 lần duy nhất**, token cũ bị thu hồi ngay và cấp cặp mới. Nếu kẻ tấn công dùng lại token đã thu hồi, hệ thống từ chối ngay lập tức.

**Câu 16: Làm sao em ngăn chặn lỗ hổng IDOR trên kênh chat WebSocket STOMP (`/ws`)?**
> **Trả lời mẫu:** Nhiều hệ thống chỉ kiểm tra JWT lúc handshake ban đầu mà quên kiểm tra lúc `SUBSCRIBE`, dẫn tới ứng viên A có thể lắng nghe trộm `/topic/applications/{id_cua_B}`. Em cài đặt **`StompAuthChannelInterceptor`** bắt trực tiếp frame `CONNECT`, `SUBSCRIBE` và `SEND`: xác thực người dùng từ JWT rồi truy vấn CSDL kiểm tra người đó phải là đúng ứng viên chủ đơn hoặc thành viên thuộc đúng công ty sở hữu tin tuyển dụng đó; nếu sai thì ném `AccessDeniedException` ngay tại tầng broker.

**Câu 17: Nếu tin tặc đổi đuôi một tệp HTML chứa mã độc `<script>` thành `cv.pdf` rồi tải lên API, hệ thống xử lý thế nào?**
> **Trả lời mẫu:** Em không tin vào đuôi tệp hay `Content-Type` do client gửi. Trong `CandidateService.java`, em đọc trực tiếp các byte đầu nhị phân (**magic bytes**) của luồng tệp: PDF bắt buộc mở đầu bằng `%PDF-`, `.doc` bằng header OLE `D0 CF 11 E0`, `.docx` phải là tệp ZIP hợp lệ chứa `word/document.xml` và ≤ 100 entry (chống Zip Bomb). Tệp HTML giả `.pdf` bị trả ngay **HTTP 400** (đã kiểm chứng tự động trong `SecurityHardeningRound2Test`), đồng thời khi tải xuống Backend gắn thêm header `Content-Security-Policy: sandbox`.

**Câu 18: Em giải thích kỹ thuật chống CSV Formula Injection khi HR xuất danh sách ứng viên ra Excel?**
> **Trả lời mẫu:** Nếu ứng viên đặt tên hoặc tiêu đề bắt đầu bằng `=CMD|...`, `+`, `-`, `@` (hoặc chèn sau ký tự xuống dòng `\n`), khi HR mở file CSV bằng Excel sẽ có nguy cơ thực thi công thức độc hại. Lớp `CsvBuilder.java` (độ phủ JaCoCo `95,0%`) tự động phát hiện toàn bộ ký tự khởi đầu nguy hiểm này (kể cả sau xuống dòng) và chèn tiền tố trung hòa `'`, đồng thời thêm UTF-8 BOM (`\uFEFF`) để Excel hiển thị tiếng Việt có dấu chuẩn xác.

---

### Nhóm E — Kiểm thử, Độ phủ mã, CI/CD & Thực nghiệm người dùng (SUS)

**Câu 19: Độ phủ JaCoCo toàn Backend là `41,85%`, tại sao không đạt `80%` và như vậy có đủ tin cậy không?**
> **Trả lời mẫu:** Dạ độ phủ `41,85%` tính trên toàn bộ `8.942` dòng lệnh Backend bao gồm cả các DTO, boilerplate getter/setter, mapper và các luồng CRUD lớn vốn được bao phủ mạnh bằng **15 bộ kiểm thử Playwright E2E trên trình duyệt thật**. Riêng trên các **mô-đun lõi bảo mật và nghiệp vụ trọng yếu**, em tập trung viết kiểm thử sâu đạt **`61,1%` đến `100%`**: `SecurityConfig 100%`, `CsvBuilder 95,0%`, `CvPdfGeneratorService 87,3%`, `CompanyReviewService 83,5%`, `AnalyticsService 78,3%`, `TalentPoolService 77,1%`, vượt ngưỡng cam kết đã được GVHD xác nhận (`≥ 40%` tổng thể, `≥ 60%` lõi). Em cũng ghi thẳng vào Danh mục nợ kỹ thuật (Bảng 5.4) kế hoạch nâng tiếp lên >70%.

**Câu 20: Trên GitHub Actions Stage 2 vẫn còn `89` cảnh báo `oxlint` và Stage 4 có 2 cảnh báo High `npm audit`. Em giải thích sao?**
> **Trả lời mẫu:** Em ghi nhận minh bạch cả hai điểm này trong Chương 5 (Bảng 5.4) và Báo cáo phân tích tĩnh:
> - `0` lỗi (`0 errors`) trên `oxlint`; `89` cảnh báo mức warning thuộc luật mới của React Compiler (`set-state-in-effect` khi fetch lúc mount và `only-export-components`) không gây lỗi runtime (`0` lỗi console trên 32 tuyến trang).
> - `2` cảnh báo High của `react-router 7.18.4` (`GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj`) là lỗ hổng chỉ tồn tại ở chế độ **Server-Side Rendering (SSR)**, trong khi Frontend TalentBridge chạy **SPA thuần tĩnh trên Nginx**, nên không bị tác động và vượt qua cổng `0 Critical` của CI Stage 4.

**Câu 21: Tại sao Stage 6 (Deploy Staging) trong GitHub Actions hiện đang ở trạng thái Gated/Skipped và chưa có link domain công khai chạy 24/7?**
> **Trả lời mẫu:** Vì mô hình học sâu PyTorch `MiniLM-L12-v2` + Spring Boot + MySQL 8.0 cần máy chủ tối thiểu 4 GB RAM, vượt quá hạn mức free-tier (512 MB RAM) của các nền tảng miễn phí như Render/Railway. Trong phạm vi tiểu luận không duy trì server trả phí dài hạn, em đã hoàn thiện đầy đủ cấu hình SSH deploy + kiểm tra 3 healthcheck + tự động rollback ở Stage 6 (bật chỉ bằng 1 biến `STAGING_ENABLED=true` khi nối VPS), kiểm chứng **5/5 chặng tự động xanh hoàn toàn** ở Run `#51922071871`, và đóng gói 4 container Docker Compose chạy ổn định 100% uptime (>21–37 giờ liên tục) để trình diễn trực tiếp ngay tại buổi bảo vệ.

**Câu 22: Trong thực nghiệm 2 vòng SUS với 12 người dùng, dùng cùng 1 nhóm người ở cả 2 vòng có bị sai lệch do họ đã quen giao diện (learning effect) không?**
> **Trả lời mẫu:** Dạ có ạ, em đã chủ động ghi nhận thẳng thắn giới hạn này tại **Mục 9.3 (Hạn chế của đề tài)** trong báo cáo! Tuy nhiên hai vòng thực hiện cách nhau khoảng 2 tuần và các chỉ số khách quan không phụ thuộc thói quen đều tăng rõ rệt nhờ cải tiến kỹ thuật trực tiếp: tỷ lệ không tràn ngang Mobile `390px` tăng `78,1% → 100%`, độ tương phản WCAG AA tăng `82% → 100%`, và lỗi mất bộ lọc ngành có dấu phẩy hay khuất nút lưu modal ở `1280×720` được xử lý dứt điểm.

**Câu 23: Quy trình 51 Waves chỉnh sửa giao diện có ý nghĩa gì, có phải là sửa đi sửa lại do ban đầu thiếu thiết kế không?**
> **Trả lời mẫu:** Ban đầu em ưu tiên hoàn thiện 100% logic nghiệp vụ và AI trước mốc tuần 13. Sau đó ở tuần 14, em thiết lập bộ quy chuẩn thống nhất `DESIGN.md` và tiến hành kiểm định tự động từng luồng theo vòng lặp *Impeccable Audit → Unslop → User-Centered UX → Playwright* trên 3 độ phân giải (`390px`, `1024px`, `1280×720`) × 2 chế độ Sáng/Tối × 2 ngôn ngữ VI/EN. Việc chia thành các đợt nhỏ giúp mỗi thay đổi đều có ảnh chụp kiểm chứng hồi quy, không làm vỡ chức năng cũ và đưa toàn bộ hệ thống về `0` cảnh báo `impeccable detect`.

**Câu 24: Tại sao Trình tạo CV WYSIWYG cần khóa màu giấy A4 `#FFFFFF` khi đang bật Dark Mode (`M-UX-05`)?**
> **Trả lời mẫu:** Khi người dùng bật Dark Mode để đỡ mỏi mắt lúc soạn thảo, nếu tờ giấy A4 cũng chuyển nền tối theo biến CSS chung thì màu chữ/màu nhấn chọn trên màn hình sẽ hoàn toàn sai lệch so với bản PDF xuất ra giấy trắng (vi phạm nguyên tắc WYSIWYG), thậm chí khi in từ trình duyệt sẽ làm đen cả trang in. Do đó em cô lập lớp `.cv-paper-light` khóa cứng nền `rgb(255,255,255)` ở cả Dark Mode lẫn `@media print`.

**Câu 25: Nếu được phát triển tiếp TalentBridge thành sản phẩm thương mại sau đồ án, 3 bước ưu tiên tiếp theo của em là gì?**
> **Trả lời mẫu:**
> 1. **Nâng cấp lõi AI & OCR:** Tích hợp PaddleOCR / LayoutLMv3 đọc được CV dạng ảnh chụp/PDF scan, và thu thập phản hồi tuyển dụng thật (hồ sơ được mời phỏng vấn / nhận Offer) để huấn luyện vòng lặp học tăng cường cải thiện thứ hạng gợi ý.
> 2. **Hạ tầng Production & Thanh toán thật:** Triển khai cụm container lên VPS/Cloud với Redis cache cho Live Facets, tích hợp cổng thanh toán VNPay/MoMo có xác thực webhook chữ ký HMAC cho gói VIP, và bổ sung kiểm thử tải `k6` vào CI/CD.
> 3. **Dọn nợ kỹ thuật & Mở rộng tích hợp:** Chuyển tầng gọi API Frontend sang TanStack Query (xóa 89 cảnh báo `oxlint`), nâng độ phủ unit test Backend >70% và đồng bộ lịch phỏng vấn hai chiều qua Google Calendar API.
