# BÁO CÁO TIẾN ĐỘ TUẦN 13

**Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)  
**Nội dung thực hiện:** Xây dựng Trình tạo & chỉnh sửa CV trực tuyến WYSIWYG chuẩn ATS (hỗ trợ kéo sắp xếp mục & Undo/Redo `Ctrl+Z`), nâng cấp Hệ thống Tìm kiếm đa tiêu chí & Lọc nhiều kỹ năng (`AND`/`OR` + Live Facets), triển khai Gói dịch vụ VIP cho Doanh nghiệp & Ứng viên (ưu tiên hiển thị TOP Trang chủ & Talent Pool), gia cố cơ chế duy trì phiên đăng nhập Refresh Token và tái thiết kế toàn diện hệ thống giao diện (phối màu, typography, kerning tiếng Việt, shadow & Dark Mode).  
**Sinh viên thực hiện:** Vũ Minh Khang - 23110238  

___

## 1. Mục tiêu tuần 13
- Xây dựng hoàn chỉnh **Trình tạo CV trực tuyến (Online CV Builder Studio)** với kho 8 mẫu song ngữ Việt – Anh, cho phép chỉnh sửa nội dung trực tiếp trên trang A4 (WYSIWYG), sắp xếp thứ tự các mục, tùy biến phông chữ/cỡ chữ/màu sắc, hỗ trợ hoàn tác/làm lại (`Ctrl+Z` / `Ctrl+Y`), xuất tệp PDF chuẩn tiếng Việt và nhập dữ liệu từ CV PDF có sẵn bằng AI.
- Nâng cấp mạnh mẽ năng lực tìm kiếm: hỗ trợ **lọc đồng thời nhiều kỹ năng** theo chế độ `AND`/`OR` (chống khớp nhầm chuỗi con), kết hợp **bộ lọc tìm kiếm nâng cao đa tiêu chí** (nhiều thành phố, nhiều cấp bậc, nhiều ngành nghề, khoảng lương, quy mô công ty, thời gian đăng tin, tin tuyển gấp, tin VIP Spotlight) kèm bộ đếm số lượng việc làm trực tiếp (Live Facets) và đồng bộ trạng thái trên URL.
- Thiết kế và triển khai **Hệ thống gói dịch vụ trả phí VIP** tinh gọn (Cơ bản vs VIP) cho cả hai vai trò: **Doanh nghiệp VIP Partner** (ưu tiên vị trí TOP Trang chủ cho công ty và tối đa 10 tin tuyển dụng Spotlight) và **Ứng viên VIP** (làm nổi bật hồ sơ vàng kim ở nhóm đầu Talent Pool và danh sách ứng tuyển).
- Rà soát và gia cố luồng **Refresh Token / duy trì phiên đăng nhập** để người dùng không bị đăng xuất đột ngột khi mất kết nối tạm thời hoặc khi khởi động lại máy chủ.
- Đại tu toàn diện giao diện người dùng (UI/UX Design System) về bảng màu Light/Dark Mode, kerning tiếng Việt, hệ thống đổ bóng (elevation), nền atmospheric và cân chỉnh bố cục trên toàn bộ các trang trọng yếu.

___

## 2. Các công việc đã hoàn thành

### 2.1. Trình tạo & Chỉnh sửa CV Trực tuyến WYSIWYG chuẩn ATS (`V6`, `CvBuilderController` & `CvBuilderPage.tsx`)
- **Cơ sở dữ liệu & Kho mẫu song ngữ (`V6__cv_builder_templates_and_documents.sql`)**:
  - Khởi tạo bảng `cv_templates` với **8 mẫu CV chuyên nghiệp đa ngành** (4 mẫu Tiếng Việt + 4 mẫu Tiếng Anh thuộc các nhóm IT, Fresher, Marketing, Tài chính, Kinh doanh, Thiết kế, Dữ liệu) và bảng `cv_documents` liên kết trực tiếp với tệp PDF trong bảng `cvs` để ứng viên dùng ứng tuyển ngay.
- **Trải nghiệm chỉnh sửa trực tiếp trên tờ CV (WYSIWYG Inline Editing)**:
  - Thay vì nhập liệu qua biểu mẫu dài bên cột trái, người dùng nhấp và sửa nội dung trực tiếp trên trang giấy A4 (`CvA4Preview.tsx`); bổ sung nút di chuyển lên/xuống để thay đổi thứ tự hiển thị từng phần (`sectionOrder`) và bật/tắt hiển thị từng mục.
  - Cột điều khiển bên trái (`CvBuilderPage.tsx`) tập trung hoàn toàn vào tùy biến thẩm mỹ: 4 bố cục (`MODERN_SIDEBAR`, `CLASSIC_ATS`, `EXECUTIVE_BANNER`, `CREATIVE_ACCENT`), chọn phông chữ, cỡ chữ, giãn dòng và bảng màu chủ đạo.
- **Lịch sử thao tác Undo/Redo (`Ctrl+Z` / `Ctrl+Y`)**:
  - Xây dựng ngăn xếp lịch sử (snapshot stack) ghi nhận thay đổi nội dung, thứ tự mục và định dạng; hỗ trợ phím tắt `Ctrl+Z` (Hoàn tác) và `Ctrl+Y` / `Ctrl+Shift+Z` (Làm lại) mượt mà mà không xung đột với trình soạn thảo.
- **Xuất PDF tiếng Việt chuẩn UTF-8 & Nhập CV PDF bằng AI (`CvPdfGeneratorService.java`)**:
  - Sinh tệp PDF nhúng font tiếng Việt chuẩn qua Backend (`/api/v1/cv-builder/documents/{id}/pdf` và `/preview-pdf`), hỗ trợ tải xuống ngay cả với khách chưa đăng nhập và tự động đồng bộ vào danh sách CV trên `ProfilePage`.
  - Tích hợp tính năng **Nhập từ file PDF bằng AI (`CvPdfImportModal.tsx`)**, trích xuất tự động họ tên, liên hệ, kỹ năng, kinh nghiệm và điền thẳng vào mẫu CV để chỉnh sửa tiếp.

### 2.2. Nâng cấp Tìm kiếm Đa tiêu chí & Lọc Nhiều Kỹ năng (`JobServiceImpl`, `SkillController` & `JobsPage.tsx`)
- **Tìm kiếm nhiều kỹ năng chính xác (`AND` / `OR`)**:
  - Bổ sung API `GET /api/v1/skills` trả về danh sách kỹ năng chuẩn hóa kèm số tin đang mở; nâng cấp truy vấn trong `JobRepository.java`, `JobServiceImpl.java` và `TalentPoolService.java` lọc chính xác theo bảng quan hệ `job_skills`/`candidate_skills` thay vì tìm chuỗi mờ (khắc phục hoàn toàn lỗi tìm `Java` lại ra tin chỉ yêu cầu `JavaScript`).
  - Xây dựng thành phần `MultiSkillSelector.tsx` tích hợp đồng bộ trên Trang chủ (`HomePage`), trang Tìm việc (`JobsPage`) và trang Săn nhân tài (`TalentPoolPage`).
- **Tìm kiếm nâng cao đa tiêu chí & Thống kê Live Facets (`JobFilterOptionsDto`, `JobFilterRequestDto`)**:
  - Xây dựng API `GET /api/v1/jobs/filter-options` trả về số lượng tin thực tế theo từng tiêu chí: 5 thành phố đang có tin, 6 cấp bậc, 6 hình thức làm việc, 22 ngành nghề, 6 quy mô công ty, cùng số lượng tin công khai lương, tuyển gấp và VIP Spotlight.
  - Nâng cấp `GET /api/v1/jobs` hỗ trợ chọn đồng thời nhiều thành phố (`cities`), nhiều cấp bậc (`expLevels`), nhiều hình thức (`jobTypes`), nhiều ngành nghề (`industries`) và nhiều quy mô công ty (`companySizes` phân tách bằng ký tự `|` để bảo toàn dấu phẩy trong tên ngành/quy mô như `"Auditing, Tax & Advisory"` và `"1,000-5,000"`), kết hợp lọc khoảng lương (`minSalary`–`maxSalary`), chỉ hiện tin công khai lương, thời gian đăng tin (`postedWithinDays`), tin gấp, tin VIP, công ty xác thực và **6 chế độ sắp xếp** (Mới nhất, Lương cao → thấp, Lương thấp → cao, Sắp hết hạn, Nhiều lượt xem, Nhiều ứng tuyển).
- **Trải nghiệm tìm kiếm & lọc trên Frontend**:
  - Nâng cấp `SearchBar.tsx` với danh sách gợi ý tìm kiếm và lưu lịch sử tìm kiếm gần đây; xây dựng ngăn lọc nâng cao 3 cột `JobAdvancedFilterDrawer.tsx`; hiển thị thẻ bộ lọc đang bật (Active Filter Chips) có thể gỡ từng mục và lưu trọn vẹn bộ lọc trên URL (`URLSearchParams`).
  - Nâng cấp `CompaniesPage.tsx` cho phép lọc đồng thời theo lĩnh vực, thành phố, quy mô nhân sự, chế độ chỉ xem VIP Partner, chỉ xem công ty đang tuyển và 4 tùy chọn sắp xếp.

### 2.3. Hệ thống Gói Dịch vụ Trả phí VIP (`V7`, `V8`, `SubscriptionService` & `PricingPage.tsx`)
- **Thiết kế CSDL & Tinh gọn mô hình gói VIP (`V7__vip_pro_subscription_plans.sql` & `V8__simplify_to_vip_only.sql`)**:
  - Tạo hai bảng `subscription_plans` và `user_subscriptions` quản lý gói dịch vụ, chu kỳ thanh toán (Tháng / Quý `-10%` / Năm `-20%`) và lịch sử giao dịch (`transaction_ref`).
  - Bổ sung các cột phi chuẩn hóa kèm chỉ mục (index) `plan_tier`, `featured_until`, `priority_weight` và `is_featured` trên `companies`, `jobs`, `candidate_profiles` nhằm đảm bảo truy vấn xếp hạng ưu tiên đạt tốc độ cao.
  - Tinh gọn danh mục chỉ giữ 2 cấp rõ ràng **Cơ bản (0 đ)** và **VIP** cho mỗi vai trò (vô hiệu hóa bậc `PRO` dư thừa để tối ưu trải nghiệm lựa chọn).
- **Quyền lợi thực tế theo từng vai trò (`SubscriptionController.java`, `SubscriptionService.java`)**:
  - **Doanh nghiệp VIP Partner (4.990.000 đ/tháng)**: tự động ưu tiên công ty vào nhóm TOP Trang chủ (`HomePage`), hiển thị huy hiệu vàng kim và cấp hạn mức bật/tắt tối đa **10 tin tuyển dụng Spotlight** ngay trong `EmployerDashboard.tsx` để đẩy tin lên đầu mục *Việc làm nổi bật* và đầu kết quả tìm kiếm.
  - **Ứng viên VIP (299.000 đ/tháng)**: gắn huy hiệu **Ứng viên VIP** vàng kim trên `ProfilePage.tsx`, ưu tiên xếp hạng TOP đầu trong trang *Săn nhân tài (`TalentPoolPage.tsx`)* và nổi bật trong danh sách duyệt hồ sơ (`ApplicantsPage.tsx`).
- **An toàn nghiệp vụ & Thanh toán**: Chặn nâng cấp chéo vai trò (Ứng viên không thể mua gói Doanh nghiệp và ngược lại — trả về `400`), từ chối gói đã vô hiệu hóa (`404`), sinh biên lai giao dịch định dạng `TB-VIP-...`, hiển thị lịch sử thanh toán và cho phép hủy gói hoàn nguyên trạng thái sạch sẽ.

### 2.4. Gia cố Cơ chế Refresh Token & Duy trì Phiên Đăng nhập (`AuthContext.tsx` & `api.ts`)
- Xác định nguyên nhân người dùng bị tự động đăng xuất khi hệ thống Backend khởi động lại trong quá trình phát triển: luồng khôi phục phiên trong `AuthContext.tsx` trước đó đã gọi `tokens.clear()` cho mọi ngoại lệ xảy ra khi gọi `/auth/me`, bao gồm cả lỗi mạng (`status = 0`) hoặc lỗi máy chủ tạm thời (`502`/`503`/`504`).
- Cải tiến `AuthContext.tsx`: chỉ xóa bộ đôi Access Token & Refresh Token khi máy chủ thực sự trả về lỗi xác thực (`401`/`403`); trong trường hợp mất kết nối tạm thời sẽ giữ nguyên phiên và tự động thử lại tối đa 2 lần, phối hợp chặt chẽ với cơ chế tự động gia hạn phiên (`refreshAccessToken`) trong `api.ts`.

### 2.5. Tái thiết kế Toàn diện Hệ thống Giao diện (Visual & Typographic Overhaul)
- **Chuẩn hóa Hệ màu & Độ tương phản (`tailwind.config.js`, `index.css`)**:
  - Chuyển tông chủ đạo từ xanh rêu nhạt (`#34896A`) sang **Emerald tươi sắc nét** (`#059669` / `#047857` / `#10B981`), nền Light Mode chuyển sang alabaster ấm (`#F6F8FB`) tách biệt rõ với thẻ trắng `#FFFFFF`, và nâng cấp Dark Mode từ nền xám xanh nhạt (`#1C2534`) sang **Obsidian Midnight** sâu sắc (`#090E1A` / `#0F172A`).
  - Tinh chế điểm nhấn VIP thành đường kẻ vàng **Champagne-Gold 3px** ở cạnh trên thẻ kèm ánh sáng viền nhẹ `shadow-vip-glow` thay cho khung viền vàng đậm gây chói mắt.
- **Tối ưu Typography & Kerning tiếng Việt (`index.html`, `index.css`)**:
  - Kết hợp cặp phông `Be Vietnam Pro` (400–800) và `Plus Jakarta Sans`, loại bỏ `@import` phông trùng lặp, giới hạn độ dày tiêu đề ở mức `800` thay vì `900` để các dấu thanh tiếng Việt không bị dính; áp dụng `font-kerning: normal`, `letter-spacing` chuẩn cho `h1`/`h2`/`h3` và `tabular-nums` cho toàn bộ chỉ số lương/thống kê.
- **Hoàn thiện Hệ thống Bóng đổ, Nền Atmospheric & Bố cục trên 16 thành phần**:
  - Bổ sung các mức bóng đổ còn thiếu (`shadow-soft-xs`, `shadow-soft-xl`, `shadow-card-hover`, `shadow-vip-glow`) trong `tailwind.config.js`.
  - Áp dụng nền chuyển sắc nhẹ `.bg-hero-atmosphere` + họa tiết chấm `.bg-dot-subtle` cho khu vực Hero (`HomePage`, `PricingPage`, `AuthPages`), thanh điều hướng kính mờ `.glass-nav` (`Navbar.tsx`) và chân trang tối `bg-slate-950` (`Footer.tsx`).
  - Thống nhất bo góc `rounded-2xl` trên toàn bộ hệ thống; khắc phục triệt để các lỗi vỡ dòng tại thanh từ khóa phổ biến & cụm tab *Việc làm nổi bật* trên Trang chủ, bảng quản lý tin tuyển dụng (`EmployerDashboard.tsx`), và dòng thông tin công ty trên `CompaniesPage.tsx`.

___

## 3. Kết quả đạt được (Deliverables)

- **Mã nguồn và Cơ sở dữ liệu**:
  - *Database Migrations*: `V6__cv_builder_templates_and_documents.sql`, `V7__vip_pro_subscription_plans.sql`, `V8__simplify_to_vip_only.sql`.
  - *Backend*: `CvBuilderController`, `CvBuilderService`, `CvPdfGeneratorService`, `CvTemplate`, `CvDocument`, `SkillController`, `SubscriptionController`, `SubscriptionService`, `SubscriptionPlan`, `UserSubscription`, `JobFilterOptionsDto`, `JobFilterRequestDto`, nâng cấp `JobController`, `JobServiceImpl`, `JobRepository`, `CompanyServiceImpl`, `TalentPoolService`, `ApplicationServiceImpl`.
  - *Backend Tests mới*: `CvBuilderAndPdfTest.java` (4 tests), `MultiSkillSearchTest.java` (2 tests), `SubscriptionServiceTest.java` (5 tests), mở rộng `JobServiceTest.java` (7 tests).
  - *Frontend*: `CvBuilderPage.tsx`, `CvA4Preview.tsx`, `CvTemplateGalleryModal.tsx`, `CvPdfImportModal.tsx`, `CvMyDocumentsModal.tsx`, `MultiSkillSelector.tsx`, `JobAdvancedFilterDrawer.tsx`, `PricingPage.tsx`, `TierBadge.tsx`, `AuthContext.tsx`, cùng gói đại tu Design System trên `tailwind.config.js`, `index.css`, `index.html`, `Navbar.tsx`, `Footer.tsx`, `HomePage.tsx`, `SearchBar.tsx`, `JobCard.tsx`, `JobsPage.tsx`, `JobDetailPanel.tsx`, `CompaniesPage.tsx`, `CompanyDetailPage.tsx`, `ProfilePage.tsx`, `EmployerDashboard.tsx`, `TalentPoolPage.tsx`, `AuthPages.tsx`.
- **Kết quả kiểm thử tự động & Kiểm định trực quan**:
  - *Backend JUnit 5*: **125/125 bài kiểm thử PASSED (100% thành công, 0 lỗi, 0 bỏ qua)** — tăng thêm 14 bài kiểm thử so với tuần 12.
  - *Frontend Production Build*: `tsc -b && vite build` hoàn thành không có bất kỳ lỗi TypeScript hay CSS nào.
  - *Playwright E2E Automated Suites* (**103/103 kiểm thử PASSED**, 0 lỗi console, 0 lỗi trang, 0px tràn ngang trên màn hình di động 390px):
    - `test_phase_k_cv_builder.cjs` (Trình tạo CV WYSIWYG, Undo/Redo, PDF Export & AI Import): **27/27 PASS**.
    - `test_phase_l_multi_skill.cjs` (Tìm kiếm nhiều kỹ năng `AND`/`OR` đa vai trò): **14/14 PASS**.
    - `test_phase_m_vip_plan.cjs` (Gói VIP Doanh nghiệp & Ứng viên, Spotlight Trang chủ & RBAC): **33/33 PASS**.
    - `test_phase_n_advanced_search.cjs` (Tìm kiếm nâng cao đa tiêu chí, Live Facets & Bộ lọc Công ty): **29/29 PASS**.
  - *Kiểm định trực quan UI/UX*: Chụp và đối soát 13 màn hình chuẩn độ phân giải cao trên cả chế độ Sáng (Light Mode) và Tối (Dark Mode) ở toàn bộ các luồng chính.

___

## 4. Khó khăn gặp phải & Hướng giải quyết

- **Khó khăn 1 (Lỗi xung đột khóa ngoại MySQL `Error 3780` khi tạo bảng `user_subscriptions`)**: Các bảng hiện hữu `users` và `companies` sử dụng kiểu khóa chính `BIGINT UNSIGNED`, trong khi câu lệnh tạo bảng mới ban đầu khai báo cột khóa ngoại `BIGINT` có dấu khiến Flyway migration thất bại.
  - *Giải pháp*: Đồng bộ chuẩn kiểu `BIGINT UNSIGNED` cho tất cả cột khóa ngoại tham chiếu trong `V6` và `V7`, đảm bảo di trú cơ sở dữ liệu sạch sẽ trên MySQL 8.0.
- **Khó khăn 2 (Spring MVC tự động tách tham số theo dấu phẩy làm gãy bộ lọc ngành nghề & quy mô công ty)**: Một số giá trị thực tế trong cơ sở dữ liệu có chứa dấu phẩy như `"Auditing, Tax & Advisory"` hoặc `"1,000-5,000"`; khi dùng `@RequestParam List<String>`, Spring tự tách chuỗi tại dấu phẩy khiến truy vấn không khớp dữ liệu.
  - *Giải pháp*: Chuyển tham số `industries` và `companySizes` sang chuỗi đơn `@RequestParam String` và sử dụng ký tự phân tách `|` (pipe delimiter) giữa Frontend và Backend, giúp lọc chính xác 100% các ngành nghề và quy mô chứa dấu phẩy.
- **Khó khăn 3 (Xung đột trạng thái khi chọn nhanh nhiều bộ lọc liên tiếp trên `JobsPage`)**: Nhấp nhanh nhiều nút lọc liên tiếp gây hiện tượng ghi đè trạng thái cũ do closure `URLSearchParams` chưa kịp cập nhật.
  - *Giải pháp*: Viết lại hàm cập nhật tham số theo dạng cập nhật hàm nguyên tử `setParams((prev) => ...)` (`toggleMultiParam`), đảm bảo không bị mất tiêu chí khi người dùng thao tác nhanh.
- **Khó khăn 4 (Vite Dev Server không tự nạp lại thay đổi màu sắc trong `tailwind.config.js` & thiếu định nghĩa bóng đổ)**: Sau khi chỉnh bảng màu trong `tailwind.config.js`, máy chủ phát triển đang chạy vẫn giữ bộ đệm CSS cũ khiến giao diện chưa đổi sang màu Emerald mới; đồng thời phát hiện `shadow-soft-xs` và `shadow-soft-xl` chưa hề được định nghĩa trong cấu hình Tailwind trước đây.
  - *Giải pháp*: Định nghĩa đầy đủ toàn bộ hệ thống bóng đổ trong `tailwind.config.js`, khởi động lại Vite dev server để PostCSS biên dịch mới hoàn toàn và xác minh trực tiếp mã màu `rgb(5, 150, 105)` (`#059669`) cùng ảnh chụp thực tế.

___

## 5. Kế hoạch tuần 14 (Dự kiến)

### 5.1. Hoàn thiện Báo cáo Thuyết minh Đồ án & Tài liệu Kỹ thuật
- Tổng hợp và hoàn thiện toàn bộ các chương trong tài liệu báo cáo thuyết minh đồ án: tổng quan đề tài, phân tích yêu cầu, thiết kế kiến trúc – cơ sở dữ liệu (cập nhật bổ sung các bảng mới `cv_templates`, `cv_documents`, `subscription_plans`, `user_subscriptions`), hiện thực hệ thống và kết quả kiểm thử.
- Chuẩn hóa hệ thống sơ đồ kiến trúc, Use Case, ERD tổng thể và ảnh minh họa giao diện mới nhất đưa vào báo cáo.

### 5.2. Đánh giá Định lượng Mô hình AI & Kiểm thử Tổng thể Trước Nghiệm thu
- Thực hiện tổng hợp số liệu đánh giá định lượng cho động cơ AI (độ chính xác bóc tách CV, điểm khớp ATS/Hybrid Matching) và hiệu năng phản hồi của các API trọng yếu.
- Rà soát tổng thể lần cuối toàn bộ các luồng nghiệp vụ Ứng viên – Nhà tuyển dụng – Quản trị viên, kiểm tra kịch bản đóng gói Docker và chuẩn bị slide/kịch bản trình bày bảo vệ đồ án.

___

## 6. AI hỗ trợ & Nhật ký sử dụng AI (AI Usage Log)

**Công cụ sử dụng:** Google Antigravity (Gemini 3.8 Flash / Gemini 2.5 Pro)

### 6.1. Các Prompt đã sử dụng
- *"Thêm tính năng tìm nhiều skill, hỗ trợ lọc kết hợp nhiều kỹ năng và kiểm thử đầy đủ cả Trang chủ, trang Tìm việc lẫn Săn ứng viên."*
- *"Góp ý phần CV Builder: thay vì sửa nội dung ở cột bên trái thì cho sửa thẳng trực tiếp lên tờ CV (WYSIWYG), thêm nút di chuyển sắp xếp thứ tự các phần của CV, cột bên trái chỉ hiển thị chức năng chỉnh font chữ, cỡ chữ, màu sắc... và bổ sung phím tắt Ctrl+Z để Undo."*
- *"Thêm tính năng gói trả phí VIP cho doanh nghiệp làm nổi bật công ty và tin tuyển dụng (ưu tiên hiển thị TOP Trang chủ), còn ứng viên cũng được nổi bật hồ sơ hơn các ứng viên khác; chỉ giữ gói VIP thôi không cần gói Pro."*
- *"Kiểm tra lại xem hệ thống đã có Refresh Token chưa và tại sao bị đăng xuất khi thao tác Backend, sửa lỗi duy trì phiên đăng nhập."*
- *"Nâng cấp phần tìm kiếm cho mình, lọc được nhiều option hơn (thành phố, cấp bậc, hình thức, ngành nghề, quy mô, khoảng lương, tin gấp, VIP Spotlight và sắp xếp mở rộng)."*
- *"Giao diện chung về phối màu, kerning, spacing, background... đều chưa ổn, hãy đại tu toàn bộ giao diện lên chuẩn hiện đại cho cả Light Mode và Dark Mode."*

### 6.2. AI tạo ra
- Kiến trúc cơ sở dữ liệu và các tệp Flyway migration `V6`, `V7`, `V8` cho CV Builder và Gói VIP.
- Bộ API và lớp nghiệp vụ Backend: `CvBuilderController`/`Service`/`CvPdfGeneratorService`, `SubscriptionController`/`Service`, nâng cấp truy vấn lọc đa tiêu chí & `GET /jobs/filter-options` trong `JobServiceImpl`/`JobRepository`.
- Các thành phần Frontend tương tác: `CvBuilderPage.tsx`, `CvA4Preview.tsx`, `MultiSkillSelector.tsx`, `JobAdvancedFilterDrawer.tsx`, `PricingPage.tsx`, cùng hệ thống token màu sắc, typography và bóng đổ mới trong `tailwind.config.js` & `index.css`.
- Các bộ kiểm thử đơn vị JUnit 5 (`CvBuilderAndPdfTest`, `MultiSkillSearchTest`, `SubscriptionServiceTest`) và 4 bộ kịch bản Playwright E2E (`test_phase_k` đến `test_phase_n`).

### 6.3. Sinh viên đã sửa & Làm chủ kỹ thuật
- **Định hướng trực tiếp UX Trình tạo CV & Tinh gọn mô hình gói VIP**: Trực tiếp đánh giá bản dựng đầu tiên còn cồng kềnh (biểu mẫu nhập liệu tách rời, thừa tầng gói Pro); yêu cầu chuyển đổi toàn bộ sang cơ chế chỉnh sửa trực tiếp trên giấy A4 (WYSIWYG), bổ sung thao tác kéo/di chuyển mục kèm `Ctrl+Z`, và rút gọn sản phẩm chỉ còn mô hình **Cơ bản vs VIP** bằng migration `V8`.
- **Phát hiện lỗi đăng xuất đột ngột & Xử lý lỗi dữ liệu có dấu phẩy**: Phát hiện lỗi phiên đăng nhập bị xóa khi Backend khởi động lại để yêu cầu sửa điều kiện xóa token trong `AuthContext.tsx`; kiểm soát việc dùng dấu phân tách `|` cho tham số `industries`/`companySizes` để giữ nguyên tên ngành có dấu phẩy.
- **Đánh giá thẩm mỹ & Kiểm soát chất lượng hiển thị**: Trực tiếp phản hồi các điểm chưa hài hòa về phối màu, kerning dấu tiếng Việt, khoảng cách và nền trang; rà soát ảnh chụp đối chiếu trên 13 màn hình Light/Dark Mode để tinh chỉnh triệt để các lỗi cắt chữ placeholder và rớt dòng trên bảng quản lý.
- **Xác minh thực nghiệm toàn diện**: Chạy và kiểm soát đạt 100% **125/125 bài kiểm thử Backend JUnit 5**, **103/103 kiểm thử E2E Playwright** (Phase K, L, M, N) và biên dịch production Frontend không phát sinh lỗi.
