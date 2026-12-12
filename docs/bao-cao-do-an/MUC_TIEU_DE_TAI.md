# MỤC TIÊU CỦA ĐỀ TÀI

**Học phần:** Tiểu luận chuyên ngành Công nghệ phần mềm (TLCN CNPM)  
**Tên đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)  
**Sinh viên thực hiện:** Vũ Minh Khang — MSSV: 23110238  
**Hạng mục đánh giá:** Tính thực tiễn của đề tài và sự hiểu biết về vấn đề nghiên cứu  

---

## 1. Tính thực tiễn của đề tài và phân tích vấn đề nghiên cứu

Trong bối cảnh thị trường lao động đa ngành tại Việt Nam chuyển dịch mạnh sang tuyển dụng số, cả ứng viên (đặc biệt là sinh viên năm cuối, nhân sự trẻ và chuyên viên chuyển việc) lẫn doanh nghiệp vừa và nhỏ (SME) đều gặp phải những điểm nghẽn lớn trong quá trình kết nối cung – cầu nhân lực. Qua khảo sát thực tế quy trình tuyển dụng và đối chiếu với các nền tảng hiện hành (TopCV, LinkedIn, Greenhouse ATS, Eightfold.ai), đề tài xác định **4 vấn đề cốt lõi** cần giải quyết:

1. **Hạn chế của tìm kiếm từ khóa đơn thuần và cơ chế khớp hồ sơ "hộp đen" (Black-box Matching):**
   - Phần lớn cổng việc làm hiện nay vẫn dựa trên khớp từ khóa bề mặt hoặc phân loại ngành nghề rộng, dễ gây nhiễu ngữ nghĩa (ví dụ: tìm kiếm `Java` trả về tin chỉ yêu cầu `JavaScript`, hoặc từ khóa tiếng Việt như *"Kế toán"*, *"Kinh doanh"* không khớp với bản mô tả công việc viết bằng tiếng Anh).
   - Khi có hiển thị điểm phù hợp, nhiều hệ thống chỉ đưa ra một con số đơn lẻ mà không giải thích cụ thể kỹ năng nào đã đáp ứng, kỹ năng nào còn thiếu và mức độ phù hợp về kinh nghiệm hay địa điểm làm việc.

2. **Sự đứt gãy giữa quy trình ứng tuyển và định hướng phát triển nghề nghiệp:**
   - Ứng viên thường phải sử dụng nhiều công cụ tách rời nhau để tạo CV, kiểm tra mức độ phù hợp với mô tả công việc (JD), ước tính thu nhập ròng (Gross/Net), so sánh gói đãi ngộ (Offer) và tự xác định kỹ năng cần bổ sung.
   - Sau khi nộp hồ sơ, nếu không phù hợp, ứng viên hiếm khi nhận được phản hồi có cấu trúc về khoảng cách kỹ năng (Skill Gap) để cải thiện năng lực cho những lần ứng tuyển tiếp theo.

3. **Quy trình quản lý tuyển dụng (ATS) phân mảnh phía doanh nghiệp:**
   - Nhiều doanh nghiệp vận hành tuyển dụng bằng cách ghép rời rạc các bảng tính, email cá nhân và ứng dụng nhắn tin ngoài hệ thống. Hệ quả là khó theo dõi lịch sử chuyển vòng ứng viên, khó phân quyền rõ ràng giữa quản trị công ty, chuyên viên tuyển dụng và người tham gia hội đồng phỏng vấn, cũng như thiếu số liệu phễu tuyển dụng thực tế để đánh giá hiệu quả tin đăng.
   - Các doanh nghiệp muốn tăng mức độ nhận diện thương hiệu tuyển dụng hoặc ứng viên muốn làm nổi bật hồ sơ năng lực trên nền tảng cũng cần cơ chế ưu tiên minh bạch, tách biệt rạch ròi với tính công bằng của điểm khớp chuyên môn.

4. **Thách thức đặc thù khi xử lý hồ sơ (CV) tiếng Việt và song ngữ:**
   - CV thực tế tại Việt Nam thường được thiết kế nhiều cột (từ Canva, Word, macOS) với ký tự tiếng Việt có dấu tách tổ hợp (Unicode NFD) và cách diễn đạt kinh nghiệm đa dạng (song ngữ Việt – Anh). Các bộ trích xuất văn bản đơn giản dễ làm xáo trộn thứ tự cột, gãy dòng trong bảng hoặc bỏ sót kỹ năng chuyên môn có ký tự đặc biệt như `C++`, `C#`, `.NET`.

Từ thực tiễn trên, việc xây dựng nền tảng **TalentBridge** tích hợp đồng thời **hệ thống tuyển dụng hai chiều khép kín (ATS + Talent Pool)**, **trình tạo CV trực tuyến & bộ công cụ định hướng nghề nghiệp**, và **mô hình học sâu đa ngôn ngữ đánh giá mức độ phù hợp có khả năng giải thích (Explainable Hybrid Semantic Matching)** mang tính thực tiễn rõ rệt và trực tiếp thu hẹp các khoảng trống hiện hữu trên thị trường.

### Bảng 1.1. Tóm tắt khoảng trống thực tiễn và định hướng giải quyết của TalentBridge

| Khía cạnh thực tiễn | Hạn chế phổ biến ở các giải pháp hiện hành | Định hướng giải quyết của đề tài TalentBridge |
| :--- | :--- | :--- |
| **Tìm kiếm & Sàng lọc** | Dễ nhiễu chuỗi con, ít hỗ trợ lọc kết hợp nhiều kỹ năng (`AND`/`OR`) và đa ngành chứa dấu phẩy. | Lọc chính xác theo bảng quan hệ kỹ năng (`AND`/`OR`), lọc đa tiêu chí kèm bộ đếm trực tiếp (Live Facets) và mở rộng từ đồng nghĩa Việt – Anh. |
| **Đánh giá CV ↔ JD** | Chỉ khớp từ khóa cứng hoặc trả điểm "hộp đen" thiếu minh bạch. | Fine-tune mô hình **Multilingual Transformer Bi-Encoder + Cross-Interaction** kết hợp đặc trưng ATS, giải thích rõ kỹ năng khớp, kỹ năng thiếu và khuyến nghị cải thiện. |
| **Chuẩn hóa CV & Định hướng** | Tách rời giữa trang tạo CV, trang tìm việc và công cụ tài chính/lộ trình nghề nghiệp. | Tích hợp Trình tạo CV trực tuyến WYSIWYG chuẩn ATS (song ngữ VI–EN, Undo/Redo, xuất PDF UTF-8, AI Import PDF) cùng Bộ công cụ lương Gross/Net, so sánh Offer, lộ trình kỹ năng. |
| **Vận hành ATS doanh nghiệp** | Rời rạc email, lịch phỏng vấn, đánh giá hội đồng và trao đổi với ứng viên. | Chuẩn hóa quy trình tuyển dụng 5 giai đoạn khép kín, phân quyền đội ngũ (`ADMIN`/`RECRUITER`/`INTERVIEWER`), đặt lịch kèm `.ics`, phiếu đánh giá Scorecard, chat WebSocket thời gian thực và phân tích phễu chuyển đổi. |

---

## 2. Mục tiêu tổng quát của đề tài

Nghiên cứu, thiết kế và xây dựng hoàn chỉnh nền tảng web **TalentBridge** hỗ trợ tuyển dụng đa lĩnh vực và định hướng nghề nghiệp, kết hợp kiến trúc phần mềm tách lớp rõ ràng với mô hình học sâu đa ngôn ngữ có khả năng giải thích nhằm **nâng cao hiệu quả sàng lọc – quản trị tuyển dụng cho doanh nghiệp** và **hỗ trợ ứng viên chuẩn hóa hồ sơ, tìm kiếm việc làm chính xác cũng như nhận diện khoảng cách kỹ năng để phát triển nghề nghiệp**.

---

## 3. Hệ thống mục tiêu cụ thể

Để hiện thực hóa mục tiêu tổng quát và làm cơ sở rõ ràng cho việc xác định phạm vi cũng như đánh giá sản phẩm, đề tài được cụ thể hóa thành **4 nhóm mục tiêu rõ ràng, có thể kiểm chứng (SMART)**:

### Mục tiêu 1 (MT-01): Xây dựng quy trình tuyển dụng khép kín đa vai trò và quản trị nền tảng minh bạch
- Thiết kế và triển khai đầy đủ vòng đời tuyển dụng hai chiều cho 3 nhóm tác nhân cốt lõi: **Ứng viên**, **Đội ngũ tuyển dụng doanh nghiệp** (phân quyền 3 vai trò nội bộ: `ADMIN`, `RECRUITER`, `INTERVIEWER`) và **Quản trị viên hệ thống**.
- Số hóa toàn bộ quy trình xử lý hồ sơ ứng tuyển gồm 5 giai đoạn chính (`APPLIED → SCREENING → INTERVIEW → OFFERED → HIRED`) cùng các trạng thái kết thúc (`REJECTED`, `WITHDRAWN`), tích hợp chuyển vòng hàng loạt kèm trình soạn thảo email cá nhân hóa, đặt lịch phỏng vấn gửi tệp lịch `.ics`, phiếu chấm điểm hội đồng (Scorecard), ghi chú nội bộ bảo mật, trao đổi tin nhắn & thông báo thời gian thực (WebSocket/STOMP) và thống kê phễu tuyển dụng trung thực từ dữ liệu thực tế.
- Xây dựng tính năng đánh giá doanh nghiệp có kiểm chứng trải nghiệm thực tế từ quy trình ứng tuyển, hệ thống gói dịch vụ **VIP** (Doanh nghiệp VIP Partner ưu tiên Trang chủ & Spotlight tin tuyển dụng; Ứng viên VIP nổi bật tại Talent Pool & danh sách ứng viên), cùng cổng Quản trị kiểm duyệt doanh nghiệp, tin đăng, đánh giá, danh mục kỹ năng chuẩn và nhật ký thao tác (Audit Trail).

### Mục tiêu 2 (MT-02): Hỗ trợ ứng viên chuẩn hóa CV trực tuyến, tìm kiếm đa tiêu chí chính xác và định hướng nghề nghiệp
- Xây dựng **Trình tạo & chỉnh sửa CV trực tuyến (WYSIWYG CV Builder Studio)** chuẩn ATS với kho mẫu song ngữ Việt – Anh, cho phép sửa nội dung trực tiếp trên trang A4, thay đổi thứ tự các mục, tùy chỉnh bố cục/phông chữ/cỡ chữ/màu sắc, hỗ trợ hoàn tác/làm lại (`Ctrl+Z` / `Ctrl+Y`), xuất tệp PDF chuẩn tiếng Việt (UTF-8) để ứng tuyển ngay và nhập dữ liệu từ tệp CV PDF/DOCX có sẵn bằng AI.
- Xây dựng hệ thống **tìm kiếm nâng cao đa tiêu chí và lọc nhiều kỹ năng** cho phép kết hợp đồng thời nhiều kỹ năng theo logic `ALL` (`AND`) / `ANY` (`OR`) chống khớp nhầm chuỗi con, kết hợp lọc đa thành phố, đa cấp bậc, đa hình thức, đa ngành nghề, quy mô công ty, khoảng lương, tin tuyển gấp, tin VIP kèm thống kê số lượng thực tế (Live Facets) và lưu trạng thái trên URL.
- Cung cấp **Bộ công cụ nghề nghiệp thực tiễn** giúp ứng viên tự đánh giá và ra quyết định: công cụ quy đổi lương Gross ⇄ Net theo quy định hiện hành, công cụ so sánh tổng gói đãi ngộ Offer & sinh kịch bản thương lượng, lộ trình kỹ năng và môi trường luyện thuật toán kỹ thuật.

### Mục tiêu 3 (MT-03): Nghiên cứu, huấn luyện và tích hợp mô hình AI đánh giá độ phù hợp CV – JD có khả năng giải thích
- Nghiên cứu và thực nghiệm phương pháp **Fine-tune End-to-End** mô hình học sâu đa ngôn ngữ **Multilingual Transformer Bi-Encoder kết hợp Cross-Interaction Fusion** trên nền tảng `paraphrase-multilingual-MiniLM-L12-v2` (PyTorch), kết hợp biểu diễn ngữ nghĩa câu với 7 đặc trưng cấu trúc ATS (độ phủ kỹ năng bắt buộc/tùy chọn, tỷ lệ năm kinh nghiệm, độ lệch cấp bậc, độ tương đồng từ vựng).
- Đánh giá định lượng mô hình trên tập kiểm thử độc lập gồm các cặp CV – JD thực tế song ngữ Anh – Việt, chứng minh hiệu quả vượt trội so với các phương pháp đối chứng truyền thống (khớp từ khóa rule-based, TF-IDF Cosine và Transformer Zero-Shot chưa fine-tune) trên các độ đo `MAE`, `RMSE`, `Pearson r`, `Spearman ρ`, `Accuracy` và `Macro F1-Score`.
- Xây dựng cơ chế xử lý tài liệu CV thực tế (bảo toàn thứ tự không gian cho PDF nhiều cột, bảo toàn dòng/bảng cho DOCX, chuẩn hóa Unicode tiếng Việt NFD → NFC) và tích hợp dịch vụ suy luận AI (FastAPI) vào hệ thống web với cơ chế dự phòng an toàn (graceful fallback) để cung cấp: (i) bóc tách thông tin CV tự động, (ii) phân tích tương thích CV – JD có giải thích kỹ năng khớp/thiếu và gợi ý phỏng vấn, (iii) sinh thư giới thiệu cá nhân hóa và (iv) gợi ý việc làm theo ngữ cảnh kỹ năng – cấp bậc – địa điểm.

### Mục tiêu 4 (MT-04): Đảm bảo chất lượng kỹ thuật, an toàn bảo mật, trải nghiệm đa nền tảng và khả năng kiểm chứng tự động
- Xây dựng kiến trúc hệ thống phân tầng rõ ràng, dễ bảo trì và triển khai nhất quán bằng **Docker Compose** (Frontend React/TypeScript, Backend Spring Boot, MySQL 8.0 quản lý lược đồ bằng Flyway và AI Engine FastAPI/PyTorch).
- Bảo đảm an toàn thông tin và quyền riêng tư theo nguyên tắc phòng thủ nhiều lớp: xác thực JWT kết hợp xoay vòng Refresh Token an toàn (Refresh Token Rotation), đăng nhập Google OAuth2 có kiểm tra xác thực email, kiểm soát phân quyền fail-closed theo từng tài nguyên, xác thực magic-byte tệp CV tải lên, chống Stored XSS, CSV Formula Injection và tấn công cạn kiệt tài nguyên (DoS) khi sinh PDF/phân trang.
- Bảo đảm trải nghiệm người dùng hiện đại, hỗ trợ song ngữ **Tiếng Việt – Tiếng Anh**, chế độ **Sáng/Tối (Light/Dark Mode)** và tương thích màn hình di động (`390px`) không tràn bố cục; đồng thời kiểm chứng chất lượng toàn hệ thống bằng bộ kiểm thử tự động đa tầng (Unit/Integration Backend, AI Engine Unittest và End-to-End Playwright).

---

## 4. Hệ tiêu chí đánh giá mức độ đạt được của mục tiêu

Bảng dưới đây xác lập các chỉ tiêu đầu ra cụ thể tương ứng với từng mục tiêu, làm cầu nối trực tiếp sang tài liệu **Phạm vi thực hiện của đề tài** và làm căn cứ nghiệm thu sản phẩm:

| Mã mục tiêu | Kết quả đầu ra chính (Deliverables) | Tiêu chí định lượng & phương pháp kiểm chứng |
| :---: | :--- | :--- |
| **MT-01** | Hệ thống tuyển dụng đa vai trò (Ứng viên, Doanh nghiệp 3 vai trò nội bộ, Quản trị viên), ATS 5 vòng, lịch phỏng vấn `.ics`, Scorecard, Chat WebSocket, gói VIP, đánh giá công ty và báo cáo phân tích/CSV. | Toàn bộ quy trình nghiệp vụ cốt lõi chạy thông suốt trên dữ liệu thật MySQL; phân quyền RBAC được kiểm chứng qua Unit Test bảo mật và kịch bản E2E đa vai trò không lọt dữ liệu chéo công ty. |
| **MT-02** | Trình tạo CV WYSIWYG (8 mẫu VI/EN, sắp xếp mục, `Ctrl+Z`/`Ctrl+Y`, xuất PDF UTF-8, AI Import PDF); Tìm kiếm đa tiêu chí & đa kỹ năng `AND`/`OR` kèm Live Facets; Bộ 4 công cụ nghề nghiệp. | Tìm kiếm nhiều kỹ năng không khớp nhầm chuỗi con (`Java` ≠ `JavaScript`), bộ lọc đa ngành chứa dấu phẩy hoạt động chính xác, trạng thái lọc bảo toàn khi tải lại trang; tệp PDF xuất ra đọc đúng tiếng Việt UTF-8. |
| **MT-03** | Mô hình `TalentBridge-Transformer-BiEncoder v3.0` (`118.4M` tham số) huấn luyện trên `9,977` cặp CV–JD; dịch vụ FastAPI tích hợp vào Spring Boot kèm bộ phân tích PDF/DOCX tiếng Việt chuẩn NFC. | Trên tập kiểm thử độc lập (`n = 1,497`), mô hình fine-tune đạt `MAE = 10.82`, `Pearson r = 0.715`, `Macro F1 = 69.52%`, vượt trội rõ rệt 3 baseline (`Macro F1` từ `38.06%`–`39.10%`); bóc tách chính xác CV 2 cột và Unicode NFD. |
| **MT-04** | Hệ thống hoàn chỉnh triển khai qua Docker Compose (4 container), giao diện song ngữ VI–EN, Light/Dark Mode, Mobile 390px và các lớp phòng thủ bảo mật OWASP. | Đạt **100% PASS** trên bộ kiểm thử tự động: `142/142` JUnit 5 Backend, `4/4` AI Engine Unittest, `15/15` bộ Playwright E2E, `0/32` route tràn ngang Mobile `390px`, `0` lỗi TypeScript/lint và `0` lỗi runtime console. |
