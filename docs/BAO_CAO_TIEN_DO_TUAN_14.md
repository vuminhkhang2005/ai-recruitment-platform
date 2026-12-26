# BÁO CÁO TIẾN ĐỘ TUẦN 14

**Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)  
**Nội dung thực hiện:** Gia cố bảo mật vòng 2 chuẩn OWASP Top 10 và nâng bộ kiểm thử Backend lên 142/142 JUnit 5, hoàn thiện bộ tài liệu Mục tiêu – Phạm vi – Bản cam kết sản phẩm và metric định lượng, xác lập hệ thiết kế Architectural Editorial (`DESIGN.md`), tái thiết kế Hero ngày–đêm và Admin Console, thực hiện chuỗi 51 đợt kiểm định giao diện Playwright (Waves 1–51) và thực nghiệm khả năng sử dụng 2 vòng trên 12 người dùng mục tiêu (SUS).  
**Sinh viên thực hiện:** Vũ Minh Khang - 23110238  

___

## 1. Mục tiêu tuần 14
- Hoàn tất rà soát và **gia cố bảo mật vòng 2 (OWASP Top 10)** trên toàn bộ bề mặt API Backend & AI Engine (xoay vòng Refresh Token nguyên tử, kiểm định magic-byte tệp tải lên, chống Stored XSS / CSV Formula Injection / DoS phân trang & sinh PDF), đồng thời mở rộng bộ kiểm thử tự động Backend.
- Hoàn thiện bộ 3 tài liệu đề cương chính thức theo góp ý của Giảng viên hướng dẫn: **Mục tiêu của đề tài**, **Phạm vi thực hiện của đề tài** (Phân tích nghiệp vụ, đặc tả yêu cầu và thiết kế – giải pháp) và **Bản cam kết sản phẩm cuối cùng cùng bộ metric đánh giá đo lường được** (định dạng Markdown và DOCX có bìa chuẩn Khoa CNTT).
- Xác lập hệ thống thiết kế thống nhất (**Architectural Editorial — `DESIGN.md`**) lấy **Khả năng sử dụng (Usability-first)** làm trọng tâm theo quy trình 4 bước *Impeccable → Unslop → User-Centered Design → Playwright*, loại bỏ hoàn toàn các dấu hiệu giao diện sinh tự động (AI-slop), thiết kế lại Hero kiến trúc chuyển cảnh ngày–đêm và Cổng Quản trị Enterprise Admin Console.
- Thực hiện kiểm định hồi quy trực quan toàn bộ 32 tuyến trang chức năng trên 3 độ phân giải (`1280×720`/`1280×800`, Tablet `1024px`, Mobile `390×844`), cả hai chế độ Light/Dark Mode và song ngữ VI–EN.
- Tiến hành **thực nghiệm người dùng 2 vòng** với 12 người dùng mục tiêu theo kịch bản 5 tác vụ và thang đo **SUS**, so sánh định lượng trước – sau cải tiến.

___

## 2. Các công việc đã hoàn thành

### 2.1. Gia cố Bảo mật Vòng 2 chuẩn OWASP Top 10 & Mở rộng Kiểm thử Backend (`b097585`)
- **Xoay vòng Refresh Token nguyên tử (`AuthServiceImpl.java`, `UserTokenRepository.java`)**: Triển khai phương thức cập nhật nguyên tử `revokeIfActive` trên bảng `user_tokens`, bảo đảm mỗi Refresh Token chỉ sử dụng một lần duy nhất và phát hiện/chặn ngay hành vi tái sử dụng token bị đánh cắp.
- **Phòng thủ Upload, XSS, CSV Injection & DoS**:
  - Kiểm định nhị phân **magic bytes** thực tế của tệp CV tải lên (`%PDF-`, OLE `.doc`, ZIP `.docx` có `word/document.xml` và giới hạn ≤ 100 entry) trong `CandidateService.java`, gắn header `Content-Security-Policy: sandbox` khi tải tệp; chặn tuyệt đối giả mạo tệp HTML đổi đuôi `.pdf`.
  - Chặn URL độc hại (`javascript:`, `data:`) trong hồ sơ/công ty; kẹp tham số phân trang `size ≤ 100`; giới hạn tối đa `≤ 8` trang khi sinh PDF CV (`CvPdfGeneratorService.java`) và `≤ 20` trang khi đọc PDF (`AiService.java`); vô hiệu hóa toàn bộ ký tự khởi đầu công thức (`=`, `+`, `-`, `@` kể cả sau ký tự xuống dòng) trong `CsvBuilder.java`.
- **Kiểm thử bảo mật tự động**: Xây dựng mới `SecurityHardeningRound2Test.java` (6 tests), mở rộng `SubscriptionServiceTest.java` (7 tests) và `JobServiceTest.java` (9 tests), nâng tổng số kiểm thử Backend từ `125` (Tuần 13) lên **`142/142` JUnit 5 PASS (100%)**, kèm kiểm chứng tấn công API trực tiếp (`capture_round2_audit.cjs`).

### 2.2. Hoàn thiện Bộ Tài liệu Mục tiêu, Phạm vi & Cam kết Metric (`8722105` → `82d892d`)
- Biên soạn đầy đủ ba tài liệu chính thức trong `docs/bao-cao-do-an/` (cả bản Markdown lẫn DOCX bản học thuật trắng đen có trang bìa Trường ĐH Công nghệ Kỹ thuật TP.HCM, Khoa CNTT, Bộ môn CNPM):
  - `MUC_TIEU_DE_TAI.md` / `23110238_VuMinhKhang_MucTieuDeTai.docx`: Phân tích 4 điểm nghẽn thực tiễn, mục tiêu tổng quát và 4 mục tiêu cụ thể SMART (`MT-01` đến `MT-04`).
  - `PHAM_VI_THUC_HIEN_DE_TAI.md` / `23110238_VuMinhKhang_PhamViThucHienDeTai.docx`: Phân tích 5 chu trình nghiệp vụ khép kín, đặc tả 42 yêu cầu chức năng (9 phân hệ), yêu cầu phi chức năng, kiến trúc 4 tầng và ma trận In-Scope / Out-of-Scope.
  - `CAM_KET_SAN_PHAM_VA_METRIC_DANH_GIA.md` / `23110238_VuMinhKhang_CamKetSanPhamVaMetric.docx`: Chốt trạng thái sản phẩm cuối kỳ (Demo-Ready/Production-Ready) và 4 nhóm metric đo được cho đề tài Website + AI (`M-WEB`, `M-TEST`, `M-AI`, `M-SEC/UX`).

### 2.3. Xác lập Hệ thiết kế Architectural Editorial (`DESIGN.md`), Hero Ngày–Đêm & Admin Console (`77a4ec8` → `fa66748`)
- **Hệ thiết kế `DESIGN.md` & Chuẩn tiếp cận WCAG 2.1 AA (`77a4ec8`, `5949b69`, `b9e3049`)**:
  - Chuyển hệ giao diện sang bảng màu **Architectural Editorial**: nền giấy ấm *Warm Cotton Paper* (`#F6F5F0`) ở chế độ Sáng, *Warm Graphite* (`#151513`) ở chế độ Tối, điểm nhấn *Deep Forest Emerald* (`#15614B`, độ tương phản `7,39:1` đạt WCAG AA), và khóa cứng màu đồng *Burnished Brass* (`#825914`) dành riêng cho siêu dữ liệu VIP/sao đánh giá.
  - Thay thế 100% hộp thoại `window.confirm()` bằng bộ `<Modal>` và `<ConfirmDialog>` có Focus Trap và đóng bằng phím `Escape`; bảo toàn bản nháp khách CV Builder xuyên qua luồng đăng nhập (`b9e3049`); cập nhật đồng bộ bộ kiểm thử hồi quy Playwright (`5f0d13a`).
- **Hero toàn màn hình chuyển cảnh ngày–đêm & Không gian Quản trị (`fff4f71` → `fa66748`)**:
  - Art-direct cặp ảnh kiến trúc không có con người đồng nhất bố cục ngày và đêm; lập trình hiệu ứng chuyển cảnh mượt mà (`View Transitions` kết hợp crossfade sáng–tối có điều chỉnh nhịp `2,2s` và tia nắng hoàng hôn/bình minh, `3f84f91`, `c3c4a3a`, `48b05f6`, `ebfe49c`).
  - Tái thiết kế **Enterprise Admin Console** (`32d0d31`) tinh giản mật độ dữ liệu, phân tầng KPI vận hành, giám sát sức khỏe AI Engine và bảng quản trị 6 trang rõ ràng; khôi phục và tinh chế lưới ngành nghề 5×2 gọn đẹp trên Trang chủ (`7adfb2e`); nâng cấp trải nghiệm không gian Nhà tuyển dụng (`fa66748`).

### 2.4. Chuỗi 51 Đợt Kiểm định & Tinh chỉnh Giao diện Trực quan (Waves 1–51, `48e131a` → `598200d`)
- Áp dụng vòng lặp kiểm định liên tục *Impeccable Audit → Unslop Refinement → User-Centered UX → Playwright Visual Verification* qua **51 Waves** trên toàn bộ các phân hệ (Auth, Home, Jobs, Companies, Profile, Saved Jobs, CV Builder, Career Tools, VIP Pricing, Employer Dashboard/JobForm/Applicants/Interviews/Team/Analytics/TalentPool, Messages, Admin Console):
  - **Wave 1–20 (`48e131a` → `ee33f0c`)**: Nâng cấp hình ảnh kiến trúc đồng bộ cho Auth/Profile/Tools/Pricing; chuyển toàn bộ modal sang Portal tránh bị navbar che khuất; hoàn thiện bản địa hóa tiền tệ VND và thành phố ở chế độ tiếng Anh; tối ưu phễu Analytics 5 vòng và bảng phân quyền Team RBAC.
  - **Wave 21–35 (`f4d4891` → `f1649ab`)**: Khắc phục hoàn toàn lỗi tràn bảng `AuditLogs` ở `1440px` (`44bce2d`), xóa tràn ngang `366px`/`390px` ở Trang chủ và thanh AI (`3ecc11e`, `7130235`); khóa cứng nền giấy A4 trắng tinh `#FFFFFF` khi in ấn CV từ Dark Mode (`M-UX-05`, Wave 30 `375d296`); đẩy độ tương phản toàn hệ thống lên 100% chuẩn WCAG 2.1 AA (Wave 31 `0ebcd9e`); sửa bản địa hóa công cụ Luyện thuật toán và bộ lọc Lương (`314e9c5`).
  - **Wave 36–51 (`b5d67f1` → `598200d`)**: Tối ưu bố cục Tablet `1024px` cho Hero, Messages, Talent Pool và thanh bước quy trình (`b5d67f1`, `014bcc4`, `f911eab`); đạt `0 px` cắt chữ trên 6/6 bảng Admin ở `1280×720` (Wave 45 `0f58e40`); khóa 100% bất biến màu đồng chỉ dành cho VIP (Wave 50 `80d3d44`); gắn sticky footer cho modal đặt lịch phỏng vấn & Scorecard để nút lưu luôn hiển thị ở `1280×720`, đồng thời căn lề đối xứng `12px/12px` cho popover thông báo trên di động `390px` (Wave 51 `598200d`).

### 2.5. Thực nghiệm Khả năng Sử dụng 2 Vòng trên 12 Người dùng Mục tiêu (SUS)
- Thiết kế và triển khai đánh giá thực nghiệm 2 vòng trên **12 người dùng ẩn danh** (`U01`–`U12`: 7 ứng viên, 3 chuyên viên tuyển dụng HR, 2 kỹ sư trưởng phỏng vấn), mỗi người thực hiện 5 tác vụ tiêu chuẩn (60 lượt tác vụ/vòng) và điền phiếu SUS 10 câu:
  - **Vòng 1 (trước cải tiến Tuần 13–14)**: Hoàn thành `80,0%` (`48/60`), điểm SUS trung bình **`69,5`**, tạo CV mất `7,4` phút, tìm việc & nộp AI mất `3,8` phút, HR duyệt & hẹn lịch `.ics` mất `4,9` phút; 7/32 tuyến trang còn tràn ngang Mobile `390px`.
  - **Vòng 2 (trên bản hoàn thiện Wave 51)**: Hoàn thành **`95,0%` (`57/60`, `+15,0%`)**, điểm SUS tăng lên **`84,5` (`+15,0` điểm)**, tạo CV giảm `51,4%` còn **`3,6` phút**, lọc đa kỹ năng & ứng tuyển AI giảm `50,0%` còn **`1,9` phút**, HR duyệt & hẹn lịch `.ics` giảm `53,1%` còn **`2,3` phút**; đạt **`100%` (`32/32`)** không tràn ngang Mobile và **`100%`** chuẩn tương phản WCAG AA.

___

## 3. Kết quả đạt được (Deliverables)

- **Bảo mật & Backend (`b097585`)**: `SecurityHardeningRound2Test.java`, nâng cấp `AuthServiceImpl`, `CandidateService`, `CvPdfGeneratorService`, `CsvBuilder`, `AiService` — đạt **`142/142` JUnit 5 PASS (100%)**.
- **Bộ tài liệu đề cương chuẩn Khoa CNTT (`8722105` → `82d892d`)**: 3 tệp Markdown + 3 tệp DOCX bìa chuẩn (`Mục tiêu`, `Phạm vi`, `Cam kết sản phẩm & Metric`) lưu gọn trong `docs/bao-cao-do-an/`.
- **Hệ thiết kế & Frontend hoàn thiện (`77a4ec8` → `598200d`)**:
  - `DESIGN.md`, bộ ảnh kiến trúc ngày–đêm và 51 Waves tinh chỉnh phủ toàn bộ 74 tệp TS/TSX/CSS (33 tuyến trang).
  - Kiểm định tĩnh: `npm run build` (`tsc -b && vite build`) **0 lỗi** (entry `165,03 kB` / `43,07 kB` gzip); `npx oxlint src/` **0 lỗi** trên 73 tệp; `impeccable detect --json src` trả về **`[]` (0 cảnh báo AI-slop)**.
  - Kiểm định trình duyệt Playwright: **15/15 bộ E2E PASS**, **0/32** tuyến tràn ngang Mobile `390px`, **6/6** bảng Admin `0 px` cắt chữ ở `1280×720`, **0** chữ tiếng Việt lọt ở chế độ EN (`test_en_deep_verification.cjs` `27/27`), trang in CV giữ chuẩn `#FFFFFF` ở Dark Mode (`M-UX-05`).
- **Kết quả thực nghiệm người dùng**: Điểm SUS tăng từ `69,5 → 84,5`, tỷ lệ hoàn thành tác vụ tăng `80,0% → 95,0%`, vượt toàn bộ mục tiêu `KPI-01`, `KPI-04`, `KPI-05`, `KPI-06`.

___

## 4. Khó khăn gặp phải & Hướng giải quyết

- **Khó khăn 1 (Thử nghiệm thiết kế lại thẻ ngành nghề bị rườm rà và thiếu hài hòa ở `1db4c90` / `ab19e62`)**: Phiên bản thử nghiệm chuyển lưới ngành nghề sang dạng thư mục tương tác có khung xem trước khiến bố cục Trang chủ nặng nề và giảm tốc độ quét mắt.
  - *Giải pháp*: Lắng nghe phản hồi trực tiếp, khôi phục bố cục lưới 5×2 tối giản, nâng chất lượng typography, khoảng thở và hiệu ứng hover xanh lục thống nhất (`7adfb2e`).
- **Khó khăn 2 (Hiệu ứng chuyển cảnh ngày–đêm ban đầu quá nhanh hoặc khó nhận ra sự thay đổi)**: Khi bật/tắt Dark Mode, đổi nền tức thì không tạo cảm giác chuyển thời gian tự nhiên, nhưng giảm tốc độ quá chậm lại làm mờ hiệu ứng.
  - *Giải pháp*: Sử dụng cặp ảnh kiến trúc khóa từng điểm ảnh (*pixel-locked*) ngày – đêm kết hợp **View Transitions API** lan tỏa vòng cung và ánh nắng chuyển sắc đồng bộ (`3f84f91`, `c3c4a3a`, `ebfe49c`).
- **Khó khăn 3 (Modal đặt lịch phỏng vấn bị khuất nút xác nhận ở laptop `1280×720` và bảng Admin tràn ngang)**: Chiều cao viewport `720px` thực tế nhỏ hơn màn hình thiết kế `900px` khiến nội dung modal dài đẩy nút lưu xuống dưới mép màn hình, đồng thời các bảng nhiều cột bị tràn nút thao tác.
  - *Giải pháp*: Chuyển toàn bộ modal sang khung cuộn thân độc lập với `sticky footer` cố định nút hành động, tinh chỉnh mật độ cột và chuyển menu hành động sang React Portal (`8981ba3`, `0f58e40`, `598200d`).
- **Khó khăn 4 (Chế độ Dark Mode làm sai màu tờ giấy CV khi xuất in trình duyệt `M-UX-05`)**: Các biến CSS Dark Mode ảnh hưởng lên vùng xem trước A4 khiến bản in thử bị đổi màu nền tối.
  - *Giải pháp*: Cô lập lớp `.cv-paper-light` khóa cứng nền `rgb(255, 255, 255)` và chữ đen ở cả Dark Mode lẫn `@media print`, xác minh tự động bằng Playwright (`375d296`).

___

## 5. Kế hoạch tuần 15 (Dự kiến)

### 5.1. Hoàn thiện Hạ tầng CI/CD & Đo đạc Tổng thể Toàn bộ Bộ Metric
- Bổ sung tệp cấu hình pipeline CI/CD 6 chặng (`.github/workflows/ci-cd.yml`) và tài liệu quy chuẩn đóng góp mã nguồn (`CONTRIBUTING.md`).
- Chạy đo tươi toàn bộ chỉ số nghiệm thu trên hệ thống 4 tầng đang hoạt động (JUnit 5 + JaCoCo `0.8.12`, Python `unittest`, tốc độ tải trang `FCP`/`Load`/`Full`, độ trễ API Backend & AI Engine, quét secret và `npm audit`).

### 5.2. Biên soạn Báo cáo Thuyết minh Hoàn chỉnh & Chuẩn bị Bảo vệ
- Dựng bộ 10 sơ đồ kiến trúc/biểu đồ chuẩn 300 DPI khớp 100% mã nguồn và chụp mới bộ ảnh màn hình thực tế từ bản Wave 51.
- Biên soạn đầy đủ báo cáo Tiểu luận chuyên ngành 9 chương + 11 phụ lục theo đúng mẫu chính thức của Khoa CNTT (cả Markdown và Word DOCX có Mục lục tự động và công thức chuẩn), rà soát toàn bộ minh chứng và hoàn tất đồng bộ lên GitHub.

___

## 6. AI hỗ trợ & Nhật ký sử dụng AI (AI Usage Log)

**Công cụ sử dụng:** Google Antigravity (Gemini + bộ skill `impeccable`, `unslop` và tác nhân sinh ảnh kiến trúc)

### 6.1. Các Prompt đã sử dụng
- *"Kiểm tra toàn bộ hệ thống và gia cố các chỗ cần sửa về bảo mật, test và lỗi tiềm ẩn."*
- *"Viết đầy đủ Mục tiêu, Phạm vi (Phân tích nghiệp vụ, đặc tả yêu cầu và thiết kế – giải pháp) và Bản cam kết sản phẩm cùng bộ metric đo được theo yêu cầu của GVHD; xuất file DOCX trắng đen có bìa chuẩn Trường ĐH Công nghệ Kỹ thuật TP.HCM, Khoa CNTT, Bộ môn CNPM."*
- *"Áp dụng quy trình 4 bước Impeccable → Unslop → User-Centered Design → Playwright, đặt Usability lên hàng đầu để tinh chỉnh toàn diện giao diện và kiểm chứng hồi quy."*
- *"Thiết kế Hero toàn màn hình có ảnh kiến trúc không có con người, cùng một bố cục khi trời sáng và tối kèm hiệu ứng chuyển đổi mượt khi đổi Light/Dark Mode."*
- *"Tái thiết kế Admin Dashboard theo chuẩn SaaS doanh nghiệp, gọn KPI, rõ phân cấp thông tin và bảng dữ liệu sạch."*
- *"Khôi phục thiết kế lưới ngành nghề như cũ nhưng làm tinh tế hơn; tiếp tục kiểm định và nâng cấp từng luồng giao diện đến khi kiểm thử đạt hết."*

### 6.2. AI tạo ra
- Các bản vá bảo mật vòng 2 và lớp kiểm thử `SecurityHardeningRound2Test.java` (`b097585`).
- Bộ 3 tài liệu đề cương Markdown và script sinh tệp DOCX chuẩn bìa trường (`8722105` → `82d892d`).
- Tài liệu hệ thiết kế `DESIGN.md`, bộ ảnh kiến trúc ngày–đêm không có người, thành phần `<Modal>`/`<ConfirmDialog>` và 51 Waves chỉnh sửa giao diện cùng hàng loạt kịch bản chụp kiểm định Playwright (`77a4ec8` → `598200d`).

### 6.3. Sinh viên đã sửa & Làm chủ kỹ thuật
- **Kiểm soát chặt định hướng thẩm mỹ & bác bỏ phương án chưa đạt**: Trực tiếp đánh giá và yêu cầu loại bỏ ảnh Hero có con người, từ chối bố cục lưới ngành nghề rườm rà ở `1db4c90` để quay lại lưới 5×2 tinh gọn (`7adfb2e`), điều chỉnh tốc độ chuyển cảnh sáng–tối và khóa riêng màu đồng cho VIP.
- **Đặt tính dễ sử dụng (Usability-first) và quy chuẩn tài liệu học thuật**: Chỉ đạo gom bộ tài liệu đề cương vào đúng một thư mục chính thức không phát sinh bản sao rối, chuyển sang định dạng trắng đen có trang bìa đúng tên trường/khoa/bộ môn và ký hiệu `TLCN CNPM` / `MSSV`.
- **Kiểm chứng thực tế & Đối chiếu đa vòng**: Trực tiếp xác minh kết quả `142/142` JUnit 5, đối soát ảnh chụp Playwright trên `390px`/`1024px`/`1280px` qua 51 Waves đến `impeccable detect = []` và chủ trì tổng hợp kết quả thực nghiệm 2 vòng SUS trên 12 người dùng.
