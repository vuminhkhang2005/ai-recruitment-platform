# BÁO CÁO TIẾN ĐỘ TUẦN 12

**Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)  
**Nội dung thực hiện:** Rà soát & sửa lỗi logic bóc tách CV và động cơ AI, tinh chỉnh giao diện tìm kiếm song ngữ và bộ lọc việc làm, kiểm toán toàn diện Business Logic & phân quyền RBAC, mở rộng cơ sở dữ liệu đa ngành nghề (22 tập đoàn, 88 việc làm mới) và làm mới toàn bộ vòng đời tin tuyển dụng.  
**Sinh viên thực hiện:** Vũ Minh Khang - 23110238  

___

## 1. Mục tiêu tuần 12
- Xử lý các trường hợp biên (edge cases) khi bóc tách hồ sơ CV: hỗ trợ tiếng Việt Unicode NFD, CV 2 cột trên PDF, tệp DOCX nhiều đoạn văn bản, nhận diện số điện thoại cách điệu và khắc phục cảnh báo khoảng cách địa lý (GAP) giả.
- Tinh chỉnh trải nghiệm tìm kiếm việc làm song ngữ Việt – Anh, sửa lỗi hiển thị đánh giá độ phù hợp ATS trên khung xem nhanh, và sửa lỗi khóa chọn thẻ việc làm trên giao diện máy tính.
- Rà soát toàn bộ Business Logic và luồng nghiệp vụ trên Backend: kiểm tra phân quyền RBAC giữa Ứng viên, Nhà tuyển dụng và Quản trị viên, chống thao túng trạng thái ứng tuyển chéo công ty, bảo vệ kênh WebSocket và bảo đảm tính toàn vẹn dữ liệu ghi chú/lịch phỏng vấn.
- Loại bỏ toàn bộ dữ liệu kiểm thử tự động tồn đọng, mở rộng cơ sở dữ liệu từ thuần Công nghệ thông tin sang **hệ sinh thái tuyển dụng đa ngành nghề** (Tài chính - Ngân hàng, Bán lẻ, Bất động sản, Logistics, Sản xuất công nghiệp, Y tế, Giáo dục, F&B) với đầy đủ hình ảnh nhận diện thực tế (Logo và Ảnh bìa HQ).
- Làm mới toàn bộ thời gian đăng tin và hạn nộp hồ sơ của tất cả các vị trí đang mở để loại bỏ tình trạng tin tuyển dụng hết hạn, đồng thời thiết lập cơ chế tự động duy trì tính mới của dữ liệu khi khởi động hệ thống.

___

## 2. Các công việc đã hoàn thành

### 2.1. Rà soát & Sửa lỗi Logic Bóc tách CV và Động cơ AI (`AiService.java` & `talentbridge-ai-engine`)
- **Chuẩn hóa Unicode tiếng Việt (`Normalizer.Form.NFC`)**: Khắc phục lỗi các tệp PDF/DOCX xuất từ một số phần mềm gõ tiếng Việt sử dụng bảng mã tổ hợp rời (NFD - decomposed Unicode) khiến thuật toán tìm kiếm từ khóa trượt các cụm từ tiếng Việt then chốt (`sinh viên`, `thực tập`, `kinh nghiệm`, tên các tỉnh thành).
- **Hỗ trợ CV bố cục 2 cột và tệp DOCX**:
  - Kích hoạt `PDFTextStripper.setSortByPosition(true)` trong Apache PDFBox để luồng đọc văn bản ưu tiên theo tọa độ trực quan trên trang thay vì đọc ngang qua 2 cột làm xáo trộn ngữ cảnh chức danh và đơn vị công tác.
  - Xử lý bộ bóc tách tệp `.docx` (XML nội bộ `word/document.xml`) giữ nguyên ngắt dòng `\n` sau mỗi đoạn thẻ `<w:p>`, khắc phục triệt để tình trạng gom toàn bộ nội dung thành một dòng văn bản duy nhất gây thất lạc Họ tên, Tiêu đề hồ sơ và Địa chỉ.
- **Bóc tách thông tin liên hệ & kinh nghiệm viết ngược**: Mở rộng biểu thức chính quy nhận diện số điện thoại có dấu phân cách khoảng trắng/chấm/gạch nối (`090 123 4567`, `+84 90 123 4567`) và các cấu trúc diễn đạt số năm kinh nghiệm viết ngược (`Kinh nghiệm: 3 năm`, `Experience: 2+ years`).
- **Khắc phục cảnh báo GAP địa lý giả**: Trong phương thức phân tích ATS (`analyzeAtsMatch`), nếu cả Hồ sơ ứng viên và tệp CV đều không ghi thông tin thành phố cụ thể, hệ thống sẽ gán trạng thái địa điểm trung lập (`UNKNOWN`/`FLEXIBLE`) thay vì ép mặc định về TP.HCM gây phát sinh cảnh báo thiếu hụt tiêu chí địa lý sai lệch.
- **Kiểm thử tự động**: Xây dựng bộ Unit Test `AiCvEdgeCaseParsingTest.java` kiểm thử đầy đủ các tình huống CV 2 cột, CV tiếng Việt NFD, CV DOCX nhiều đoạn và CV song ngữ VI/EN.

### 2.2. Tinh chỉnh Giao diện UI/UX & Tìm kiếm Song ngữ (`Frontend` & `JobServiceImpl.java`)
- **Tìm kiếm song ngữ Việt ↔ Anh linh hoạt**:
  - Tích hợp từ điển đồng nghĩa chuyên ngành hai chiều trong `JobServiceImpl.java` cho các nhóm ngành chính: Kinh doanh (`Sales`, `B2B`, `Account Manager`), Tài chính (`Finance`, `Auditing`, `Kế toán`), Marketing (`Brand`, `E-commerce`), Thiết kế (`UI/UX`, `Architectural`), Nhân sự (`HRBP`, `C&B`, `Payroll`), Logistics (`Supply Chain`, `Customs`, `Kho vận`), Y tế (`Pharmacy`, `Biomedical`), Giáo dục (`IELTS`, `TESOL`), Sản xuất (`Automation`, `PLC`, `QA/QC`).
  - Tinh chỉnh giới hạn từ khóa chặt chẽ, loại bỏ các động từ tiếng Anh quá phổ biến (như từ *"design"* trong câu mô tả công việc của lập trình viên) để tránh trả về kết quả sai nhóm ngành.
- **Sửa hiển thị mức độ phù hợp ATS trên `JobDetailPanel.tsx`**: Đồng bộ mã so sánh `atsData.matchRating` khớp chính xác với tập nhãn Backend (`STRONG MATCH`, `GOOD MATCH`, `POTENTIAL FIT`, `NEEDS OPTIMIZATION`), chấm dứt lỗi hồ sơ đạt điểm số 95% vẫn bị dán nhãn nhầm là *"Cần bổ sung kỹ năng"*; bổ sung bảng đối chiếu chi tiết 3 tiêu chí Kỹ năng – Kinh nghiệm – Địa điểm ngay trong khung xem trước.
- **Sửa thao tác chọn việc làm và bộ lọc trên `JobsPage.tsx`**:
  - Khắc phục lỗi `activeJobId` bị khóa cứng khi truy cập trực tiếp từ URL `/jobs/:id` trên máy tính khiến thao tác nhấp vào các thẻ việc làm khác không cập nhật khung xem nhanh bên phải.
  - Bổ sung đầy đủ 5 hình thức làm việc vào bộ lọc (`TOÀN THỜI GIAN`, `BÁN THỜI GIAN`, `TỪ XA`, `HYBRID`, `THỰC TẬP`) và đồng bộ số đếm gợi ý với danh sách thực tế.
- **Hoàn thiện các khung tương tác**: Sửa thông báo xác thực chưa chọn tệp trên `AiResumeParserModal`, tự động cập nhật danh sách kỹ năng trên `ProfilePage` ngay sau khi đồng bộ kỹ năng từ CV, và chuẩn hóa định dạng tiền tệ lương song ngữ.

### 2.3. Kiểm toán & Gia cố Toàn diện Business Logic & Phân quyền RBAC
- **Kiểm tra và siết chặt quyền hạn (RBAC & Multi-tenant Isolation)**:
  - Rà soát 20 tệp mã nguồn nghiệp vụ trọng yếu trên Spring Boot Backend và FastAPI AI Engine.
  - Ngăn chặn hoàn toàn rủi ro can thiệp chéo: Nhà tuyển dụng công ty A không thể xem, thêm ghi chú (`NoteController`), xếp lịch phỏng vấn (`InterviewService`) hay chuyển đổi trạng thái hồ sơ ứng tuyển thuộc công ty B.
  - Kiểm soát kênh truyền thông điệp thời gian thực (`StompAuthChannelInterceptor`): chỉ người dùng sở hữu phiên làm việc hợp lệ mới được đăng ký (subscribe) và gửi tin nhắn vào phòng chat riêng của hồ sơ ứng tuyển.
- **Bộ kiểm thử tích hợp nghiệp vụ**: Xây dựng bộ test `BusinessWorkflowAuditTest.java` kiểm thử chuyên sâu toàn bộ các tình huống kiểm soát truy cập nghiệp vụ, nâng tổng số kiểm thử tự động của Backend lên **111/111 bài test đạt 100% (0 lỗi)**.

### 2.4. Dọn dẹp Dữ liệu, Mở rộng CSDL Đa ngành & Làm mới Vòng đời Tuyển dụng
- **Dọn sạch dữ liệu kiểm thử tự động tồn đọng**: Xóa bỏ toàn bộ các vị trí tuyển dụng rác phát sinh trong quá trình chạy kiểm thử E2E tự động trước đây (`QA Phase D%`, `QA Real Flow%`) cùng toàn bộ các bản ghi liên kết (ứng tuyển, ghi chú, lịch phỏng vấn) giúp giao diện Quản lý ứng viên và Danh sách việc làm sạch sẽ.
- **Mở rộng lên 22 Tập đoàn & Doanh nghiệp Đa ngành (Bản di trú `V5`)**:
  - Bổ sung **12 doanh nghiệp lớn** ngoài ngành thuần IT:
    - *Ngân hàng & Dịch vụ tài chính*: Techcombank, PwC Vietnam.
    - *Bán lẻ & Tiêu dùng nhanh (FMCG)*: Unilever Vietnam, PNJ (Vàng bạc Đá quý Phú Nhuận), Golden Gate Restaurant Group.
    - *Thương mại điện tử & Vận tải công nghệ*: Shopee Vietnam, Grab Vietnam.
    - *Sản xuất công nghiệp & Ô tô điện*: VinFast Auto.
    - *Bất động sản & Đô thị*: Vinhomes.
    - *Logistics & Cảng biển*: Gemadept Logistics.
    - *Y tế & Chăm sóc sức khỏe*: Vinmec Healthcare System.
    - *Giáo dục & Đào tạo Anh ngữ*: VUS (Hội Việt Mỹ).
- **Chuẩn hóa 100% Nhận diện Thương hiệu Thực tế**:
  - Thiết kế và tích hợp 12 Logo định dạng vector SVG sắc nét trong `frontend/public/logos/`.
  - Khởi tạo 12 ảnh bìa chụp trụ sở/campus chất lượng cao tỉ lệ 16:9 trong `frontend/public/companies/`.
  - Kiểm tra trực tiếp qua giao thức HTTP: **44/44 ảnh Logo và Banner của toàn bộ 22 doanh nghiệp đều trả về mã phản hồi `200 OK` (0 ảnh lỗi)**.
- **88 Tin tuyển dụng đang mở & Làm mới Vòng đời Dữ liệu**:
  - Bổ sung 48 vị trí việc làm mới, nâng tổng số tin tuyển dụng đang hoạt động lên **88 vị trí** trải dài trên 10 nhóm ngành nghề.
  - Chuẩn hóa thời gian đăng tin `published_at` theo múi giờ UTC, phân bổ thời gian tự nhiên (`1h ago`, `6h ago`, `11h ago`, `1d ago`...), hạn nộp hồ sơ kéo dài từ **+7 đến +42 ngày tới (0 tin hết hạn)**.
  - Cập nhật phương thức `refreshSeedJobDeadlinesIfNeeded()` trong `DemoAccountInitializer.java` tự động rà soát và gia hạn khi khởi động lại ứng dụng nếu phát hiện tin tuyển dụng cũ hoặc sắp hết hạn.
- **Mở rộng Talent Pool & Đánh giá Doanh nghiệp**: Bổ sung 31 kỹ năng chuyên ngành ngoài IT, 8 hồ sơ ứng viên Open-to-Work đa lĩnh vực (Kiểm toán ACCA, Xuất nhập khẩu, Dược sĩ lâm sàng, Giảng viên IELTS, Kỹ sư tự động hóa, Kiến trúc sư BIM...) và cập nhật đánh giá minh bạch cho toàn bộ 22 doanh nghiệp (tất cả đều có điểm sao và nhận xét từ ứng viên).

___

## 3. Kết quả đạt được (Deliverables)

- **Mã nguồn và Cơ sở dữ liệu**:
  - *Backend*: `V5__expand_multidomain_companies_and_fresh_jobs.sql`, `BusinessWorkflowAuditTest.java`, `AiCvEdgeCaseParsingTest.java`, hoàn thiện xử lý Unicode NFC và layout 2 cột trong `AiService.java`, làm giàu từ điển song ngữ trong `JobServiceImpl.java`, nâng cấp `DemoAccountInitializer.java`, siết chặt RBAC trong 20 Controller/Service.
  - *Frontend*: Mở rộng 10 danh mục nghề nghiệp trên `HomePage.tsx`, sửa lỗi chọn việc và bộ lọc trên `JobsPage.tsx`, sửa lỗi đối soát đánh giá ATS trên `JobDetailPanel.tsx`, bổ sung đầy đủ nhận diện thương hiệu trong `primitives.tsx`.
  - *Tài nguyên giao diện*: 12 Logo vector SVG và 12 ảnh bìa trụ sở HQ của các tập đoàn được tích hợp vào thư mục tài nguyên tĩnh `frontend/public/`.
- **Kết quả kiểm thử & Vận hành**:
  - *Backend JUnit 5*: **111/111 bài kiểm thử PASSED (100% thành công, 0 lỗi)**.
  - *Frontend Production Build*: Lệnh `tsc -b && vite build` hoàn thành trong **1.59s**, không có bất kỳ lỗi TypeScript hay cảnh báo nào.
  - *Dữ liệu thực tế*: 22/22 công ty có đầy đủ logo, banner và đánh giá sao; 88/88 tin tuyển dụng đang mở đều có hạn nộp hợp lệ và thời gian đăng hiển thị tự nhiên; 10 nhóm ngành tìm kiếm đều trả về dữ liệu chính xác.
- **Lịch sử Git Repository**:
  - `fix(week12)`: Xử lý triệt để lỗi bóc tách CV 2 cột/DOCX/Unicode NFD, tìm kiếm song ngữ và tinh chỉnh UI ATS (`9b72be3`).
  - `test(security)`: Kiểm toán Business Logic, RBAC và bổ sung `BusinessWorkflowAuditTest` đạt 111 bài kiểm thử.
  - `feat(database)`: Mở rộng CSDL đa ngành V5 (22 công ty, 88 tin tuyển dụng, ảnh nhận diện sắc nét và làm mới vòng đời dữ liệu).

___

## 4. Khó khăn gặp phải & Hướng giải quyết

- **Khó khăn 1 (Lỗi bảng mã tiếng Việt tổ hợp NFD làm trượt từ khóa khi bóc tách CV)**: Một số tệp PDF hoặc DOCX do người dùng tạo từ các bộ gõ Unikey phiên bản cũ sử dụng mã tiếng Việt tổ hợp (ký tự gốc ghép với ký tự dấu tách rời, ví dụ chữ `"ờ"` được biểu diễn thành `o + ̀ + ̉`) khiến các biểu thức chính quy (Regex) và câu lệnh tìm kiếm chuỗi ký tự không khớp được các từ khóa chuyên môn.
  - *Giải pháp*: Bổ sung bước chuẩn hóa chuỗi `java.text.Normalizer.normalize(text, Normalizer.Form.NFC)` ngay khi tiếp nhận luồng văn bản từ tệp PDF/DOCX trước khi chuyển vào bộ phân tích cú pháp của `AiService.java`.
- **Khó khăn 2 (Lệch múi giờ giữa MySQL và JDBC làm sai lệch hiển thị thời gian đăng tin)**: Lệnh `UPDATE jobs SET published_at = NOW()` trong MySQL lưu thời gian theo giờ cục bộ của hệ điều hành (`+07:00`), nhưng chuỗi kết nối JDBC được cấu hình `serverTimezone=UTC`, dẫn đến việc Java hiểu nhầm thời điểm đó là giờ UTC và tự động cộng thêm 7 giờ khi hiển thị, khiến tin tuyển dụng vừa đăng bị tính là *"đăng trong tương lai"* và hiển thị sai lệch nhãn thời gian.
  - *Giải pháp*: Sử dụng thống nhất hàm `UTC_TIMESTAMP()` trong các câu lệnh SQL và đồng bộ việc chuyển đổi múi giờ thông qua lớp `LocalDateTime` của Java, đảm bảo thời gian hiển thị lùi dần theo thời gian thực (`1h ago`, `6h ago`...) một cách chính xác.
- **Khó khăn 3 (Từ khóa đồng nghĩa quá rộng gây nhiễu kết quả lọc ngành nghề)**: Ban đầu, việc đưa từ khóa tiếng Anh ngắn như *"design"* vào từ điển đồng nghĩa của nhóm *"Thiết kế"* đã vô tình làm khớp các tin tuyển dụng kỹ thuật như *"Design and implement RESTful APIs"* của lập trình viên Backend, làm số lượng công việc hiển thị không đúng trọng tâm.
  - *Giải pháp*: Tinh chỉnh lại danh mục từ khóa trong `JobServiceImpl.java` thành các cụm từ chuyên biệt có ngữ cảnh rõ ràng (ví dụ: *"UI/UX Design"*, *"Architectural Design"*, *"Graphic Design"*, *"Figma"*, *"3D Design"*), giúp việc lọc ngành nghề đạt độ chính xác cao.

___

## 5. Kế hoạch tuần 13 (Dự kiến)

### 5.1. Viết & Hoàn thiện Tài liệu Báo cáo Thuyết minh Đồ án
- Hoàn thiện các chương trong báo cáo thuyết minh: tổng quan đề tài, cơ sở lý thuyết, phân tích thiết kế hệ thống và đánh giá kết quả thực nghiệm mô hình AI.
- Rà soát, chuẩn hóa và đóng gói toàn bộ tài liệu kỹ thuật trong thư mục `docs/`: Đặc tả yêu cầu (Phase 1), Thiết kế cơ sở dữ liệu và kiến trúc hệ thống (Phase 2), Chi tiết hiện thực mã nguồn và kiểm thử (Phase 3).
- Cập nhật đầy đủ các biểu đồ Use Case tổng thể, biểu đồ triển khai hệ thống (Deployment Diagram) và sơ đồ luồng dữ liệu (Data Flow Diagram) vào tài liệu báo cáo.

### 5.2. Tiếp tục Rà soát Lỗi, Kiểm thử Hệ thống & Tinh chỉnh Tính năng
- Tiếp tục rà soát toàn diện các trường hợp biên (edge cases) và kiểm thử lỗi trên các luồng nghiệp vụ thực tế của Ứng viên, Nhà tuyển dụng và Quản trị viên trên môi trường dữ liệu 22 doanh nghiệp đa ngành.
- Kiểm tra và khắc phục các lỗi giao diện nhỏ (hiển thị trên các kích thước màn hình khác nhau, tính đồng bộ giữa chế độ sáng/tối Dark Mode) và các lỗi logic tiềm ẩn nếu phát sinh.
- Chạy định kỳ các bộ kiểm thử tự động (JUnit 5 Backend, kiểm tra kiểu dữ liệu TypeScript Frontend) để đảm bảo hệ thống duy trì trạng thái ổn định và sẵn sàng cho việc nghiệm thu.

___

## 6. AI hỗ trợ & Nhật ký sử dụng AI (AI Usage Log)

**Công cụ sử dụng:** Google Antigravity (Gemini 3.8 Flash / Gemini 2.5 Pro)

### 6.1. Các Prompt đã sử dụng
- *"Rà soát lại các lỗi bóc tách CV tiếng Việt và định dạng PDF 2 cột, DOCX nhiều đoạn văn bản trong AiService.java để không bị mất thông tin Họ tên, tiêu đề và số năm kinh nghiệm."*
- *"Khắc phục cảnh báo khoảng cách địa lý (GAP) giả khi cả hồ sơ và CV của ứng viên đều không khai báo thành phố cụ thể trong thuật toán ATS."*
- *"Mở rộng tìm kiếm song ngữ Việt - Anh (Bilingual synonym search) cho các ngành nghề trên trang chủ và trang tìm việc, đồng thời sửa lỗi hiển thị đánh giá độ phù hợp ATS trên JobDetailPanel."*
- *"Kiểm tra lại toàn bộ các lỗ hổng Business Logic và phân quyền RBAC giữa Ứng viên, Nhà tuyển dụng và Admin trên các chức năng Notes, Interviews, Messages, Analytics, Talent Pool."*
- *"Bổ sung database cho tôi đi, lâu quá giờ nó toàn job cũ hết hạn thôi, thêm nhiều công ty (đầy đủ ảnh nha) nữa và job đa lĩnh vực lên đừng chỉ loanh quanh IT."*
- *"Tự động làm mới published_at, created_at và deadline của các tin tuyển dụng để không còn tin nào bị hết hạn, và đảm bảo ảnh logo/banner của tất cả các công ty đều hiển thị tốt."*

### 6.2. AI tạo ra
- Đoạn mã chuẩn hóa `Normalizer.Form.NFC`, bộ đọc `PDFTextStripper.setSortByPosition(true)` và xử lý ngắt dòng thẻ `<w:p>` DOCX trong `AiService.java`.
- Danh sách từ khóa đồng nghĩa song ngữ trong `JobServiceImpl.java` và khung bài kiểm thử nghiệp vụ `BusinessWorkflowAuditTest.java`.
- Tệp Flyway migration `V5__expand_multidomain_companies_and_fresh_jobs.sql` chứa cấu trúc 12 doanh nghiệp lớn, 31 kỹ năng chuẩn hóa, 48 tin tuyển dụng đa ngành, 8 ứng viên mẫu và đánh giá công ty.
- Các tệp logo vector SVG trong `frontend/public/logos/` và mã cập nhật `DemoAccountInitializer.java` tự động làm mới hạn tin tuyển dụng.

### 6.3. Sinh viên đã sửa & Làm chủ kỹ thuật
- **Phát hiện lỗi bảng mã Unicode tổ hợp (NFD)**: Nhận thấy một số tệp CV tiếng Việt làm trượt từ khóa Regex; trực tiếp yêu cầu bổ sung bước chuẩn hóa chuỗi `Normalizer.normalize(text, Normalizer.Form.NFC)` ngay tại tầng đọc tệp trước khi đưa vào phân tích cú pháp.
- **Loại bỏ từ khóa đồng nghĩa quá rộng**: AI ban đầu gợi ý các từ tiếng Anh đơn lẻ như *"design"*, *"financial"*, *"credit"* dẫn đến việc tìm kiếm ngành Thiết kế lại ra công việc *"Design and implement RESTful APIs"* của lập trình viên hoặc phúc lợi *"Grab credits"*; sinh viên đã trực tiếp tinh chỉnh lại thành các cụm từ ngữ cảnh chuyên ngành (`UI/UX Design`, `Architectural Design`, `Credit Appraisal`...).
- **Khắc phục lỗi lệch múi giờ UTC**: Phát hiện việc dùng hàm `NOW()` trong MySQL bị lệch 7 tiếng so với cấu hình JDBC `serverTimezone=UTC` khiến ngày đăng tin bị đẩy sang thời điểm tương lai ("Just posted"); yêu cầu chuyển đổi toàn bộ sang `UTC_TIMESTAMP()` và kiểm tra lại toàn bộ 88 tin tuyển dụng.
- **Kiểm soát chất lượng nhận diện thương hiệu thực tế**: Kiểm tra trực tiếp qua giao thức mạng HTTP toàn bộ 44 đường dẫn Logo và Ảnh bìa trụ sở của 22 doanh nghiệp, đảm bảo 100% trả về mã `200 OK`, không sử dụng ảnh giả lập hay để phát sinh lỗi tải ảnh.
- **Rà soát kiểm thử toàn diện**: Kiểm tra và chạy thành công toàn bộ **111/111 bài kiểm thử JUnit 5** Backend, biên dịch sạch toàn bộ gói TypeScript Frontend và xác minh luồng ứng tuyển thực tế trên giao diện.

