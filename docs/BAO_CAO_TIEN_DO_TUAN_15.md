# BÁO CÁO TIẾN ĐỘ TUẦN 15

**Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)  
**Nội dung thực hiện:** Hoàn thiện và xác minh chạy xanh toàn trình pipeline CI/CD 6 chặng trên GitHub Actions (Run `#51922071871` đạt `5/5` chặng tự động PASS gồm `142/142` JUnit 5, báo cáo độ phủ JaCoCo, Gitleaks `0` secret và Docker build), hoàn thiện `CONTRIBUTING.md`, đo đạc xác minh toàn bộ metric trên hệ thống 4 tầng, dựng 10 sơ đồ màu học thuật 300 DPI & 13 ảnh giao diện Wave 51, hoàn thiện Báo cáo Tiểu luận 106 trang chuẩn mẫu Khoa CNTT (`ThS. Nguyễn Thủy An`, công thức Word OMML gốc, giữ nguyên văn 100% 3 phần GVHD xác nhận, xuất PDF `4,03 MB`), đóng gói trọn bộ 11 hạng mục nộp cổng FIT HCMUTE (`23110238_VuMinhKhang_*.pdf`) và đồng bộ toàn bộ lên GitHub.  
**Sinh viên thực hiện:** Vũ Minh Khang - 23110238  

___

## 1. Mục tiêu tuần 15
- Hoàn thiện hạ tầng tự động hóa phát hành với **pipeline CI/CD 6 chặng** trên GitHub Actions và tài liệu **quy ước lập trình (`CONTRIBUTING.md`)** sẵn sàng cho việc bàn giao và bảo trì mã nguồn.
- Thực thi đo đạc trực tiếp toàn bộ bộ metric đã cam kết trên phiên bản hoàn thiện nhất (`598200d`): quy mô mã nguồn, kết quả kiểm thử đa tầng (JUnit 5, JaCoCo `0.8.12`, Python `unittest`, Playwright E2E), hiệu năng tải trang thực tế (`FCP`/`Load`/`Full`), độ trễ API Backend/AI Engine, phân tích tĩnh (`oxlint`, `impeccable`), quét secret và đánh giá định lượng mô hình AI.
- Dựng hoàn chỉnh **10 sơ đồ kiến trúc và biểu đồ thực nghiệm** độ phân giải 300 DPI khớp 100% mã nguồn, đồng bộ bảng màu học thuật của tệp mẫu, kết hợp chụp trực tiếp **13 ảnh màn hình giao diện thực tế** mới nhất.
- Biên soạn đầy đủ **Báo cáo Tiểu luận chuyên ngành Công nghệ Phần mềm** (9 chương, Tài liệu tham khảo IEEE, 11 phụ lục A–K) theo đúng 100% cấu trúc, phông/cỡ chữ, lề trang, khung bìa, bảng màu xanh navy `#1F3864`, văn phong súc tích của mẫu `BaoCao-Mau-ThayPhung.docx` và chuẩn hóa toàn bộ công thức toán sang **Word Equation (OMML)** không lỗi font.
- Rà soát trực quan từng trang PDF xuất từ Microsoft Word, cập nhật Mục lục tự động, đối soát lịch sử Git và hoàn tất bàn giao trên repository chính thức.

___

## 2. Các công việc đã hoàn thành

### 2.1. Hoàn thiện & Xác minh Chạy Xanh Toàn trình Pipeline CI/CD 6 Chặng (`dbbd59f`, `d1e0845`)
- **Pipeline CI/CD (`.github/workflows/ci-cd.yml`)**: Xây dựng và chạy xác minh thành công trực tiếp trên GitHub Actions (**Run `#51922071871`** — `https://github.com/vuminhkhang2005/ai-recruitment-platform/actions/runs/51922071871`) sau khi sinh viên tự đọc log Flyway bổ sung bước khởi tạo lược đồ V1 DDL (`02_DATABASE_SCHEMA_DDL.sql`) cho runner `mysql:8.0` (`d1e0845`):
  1. `stage-1-build` (**PASS — 43s**): Biên dịch sạch Backend Maven JDK 22 (`mvn -B -DskipTests compile`) và Frontend Node 22 (`npm ci && npm run build`).
  2. `stage-2-lint-static` (**PASS — 21s**): Chạy cổng phân tích tĩnh `npx oxlint src/` (`0` lỗi trên 73 tệp).
  3. `stage-3-test-coverage` (**PASS — 1m31s**): Khởi tạo `mysql:8.0`, nạp V1 DDL + Flyway V2–V8, chạy **`142/142` JUnit 5 PASS** và xuất artifact **`jacoco-coverage-report`**.
  4. `stage-4-security-scan` (**PASS — 18s**): Quét bí mật toàn lịch sử Git bằng `gitleaks/gitleaks-action@v2` (**`0` secret lộ**, xuất artifact **`gitleaks-results.sarif`**) và `npm audit --omit=dev --audit-level=critical` (`0` Critical).
  5. `stage-5-docker-package` (**PASS — 1m45s**): Kiểm tra `docker compose config -q` và build thành công multi-stage image `talentbridge-backend` và `talentbridge-frontend` gắn tag theo `github.sha`.
  6. `stage-6-deploy-staging` (**Gated — Sẵn sàng**): Triển khai tự động khi bật biến `vars.STAGING_ENABLED == 'true'`, kiểm tra 3 healthcheck HTTP trong `120s` và tự động rollback về tag ổn định trước đó nếu thất bại.
- **Tài liệu quy ước (`CONTRIBUTING.md`)**: Chuẩn hóa cấu trúc dự án, Google Java Style, quy ước TypeScript/Tailwind theo `DESIGN.md`, chuẩn Conventional Commits và checklist kiểm chứng cục bộ trước khi commit.

### 2.2. Đo đạc Xác minh Trực tiếp Toàn bộ Bộ Metric Nghiệm thu (23/12/2026)
- **Kiểm đếm mã nguồn & cơ sở dữ liệu thực tế**: Tổng cộng **274 tệp mã nguồn và kiểm thử (`71.040` LOC)**: 169 tệp Java chính (`22.497` LOC, 22 Controllers / 130 REST endpoints / 31 Services / 26 JPA Entities), 23 lớp kiểm thử Java (`4.343` LOC), 74 tệp Frontend TS/TSX/CSS (`41.798` LOC, 33 tuyến trang), 8 tệp Python AI Engine (`2.402` LOC) và 7 tệp Flyway migration (`3.330` LOC, 38 bảng MySQL 8.0). Dữ liệu vận hành thực tế gồm 68 tài khoản, 22 doanh nghiệp xác minh, 88 tin mở, 61 đơn ứng tuyển, 27 lịch phỏng vấn, 43 đánh giá và 105 kỹ năng chuẩn.
- **Kết quả kiểm thử tự động & độ phủ mã nguồn**:
  - *Backend JUnit 5 & JaCoCo `0.8.12`*: **`142/142` PASS** (`0` lỗi, `0` bỏ qua, `01:29` phút); độ phủ toàn Backend đạt **`41,85%` Line** (`3.742/8.942`), **`42,68%` Instruction**, **`31,54%` Branch**, **`39,96%` Method**; các mô-đun cốt lõi đạt `61,1%–100%` (`SecurityConfig` & `OpenApiConfig` `100%`, `CsvBuilder` `95,0%`, `CvPdfGeneratorService` `87,3%`, `CompanyReviewService` `83,5%`, `AnalyticsService` `78,3%`, `TalentPoolService` `77,1%`, `AiController` `69,2%`, `SubscriptionService` `61,1%`).
  - *AI Engine Python `unittest`*: **`4/4` PASS** (`12,18 s`, nạp thật `199/199` tensor `MiniLM-L12-v2`), độ phủ `main.py` đạt **`75,4%`** (`138/183`).
  - *Frontend & Bảo mật*: `tsc -b && vite build` **0 lỗi** (entry `165,03 kB` / `43,07 kB` gzip); `npx oxlint src/` **0 lỗi** (89 cảnh báo React Compiler đã ghi nhận nợ kỹ thuật); `impeccable detect --json src` = **`[]`**; quét secret toàn repo = **`0`**; `npm audit --omit=dev` = **`0` Critical** (2 cảnh báo High SSR-only ở `react-router 7.18.4` không tác động SPA); **`15/15` bộ Playwright E2E PASS** (`> 280` assertions).
- **Hiệu năng tải trang, độ trễ API & Đối chứng AI**:
  - *Tải trang (Playwright Chromium `1280×800`)*: Trang chủ `/` `FCP = 912 ms`, `Load = 563 ms`, `Full = 1,99 s`; `/jobs` `FCP = 797 ms`; `/companies` `FCP = 820 ms`; `/cv-builder` `FCP = 1.088 ms`.
  - *Độ trễ API trực tiếp (IPv4)*: `GET /api/v1/jobs?size=15` trung bình `21,7 ms`, lọc đa kỹ năng `AND` `18,6 ms`, `/jobs/filter-options` `31,1 ms`, `/companies` `30,7 ms`, `/skills` `19,7 ms`, `POST /api/v1/ai-engine/predict` (CPU) **`54,2 ms`** (`model = 32,82 ms`).
  - *Đối chứng mô hình AI (`evaluation_metrics.json`, `n = 1.497` cặp test độc lập)*: **`MAE = 10,82`**, **`RMSE = 17,34`**, **`Pearson r = 0,7150`**, **`Spearman ρ = 0,7177`**, **`Accuracy = 71,88%`**, **`Macro F1 = 69,52%`** (vượt `+30,42%` so với Zero-Shot `39,10%`).

### 2.3. Chụp 13 Ảnh Giao diện Thực tế & Dựng 10 Sơ đồ Màu Học thuật 300 DPI (`dbbd59f`, `c36d86b`, `dc2233e`)
- **13 ảnh màn hình màu chụp trực tiếp trên hệ thống 4 tầng (`assets/screenshots/`)**: Hero ngày–đêm, Ngăn lọc đa tiêu chí & nhiều kỹ năng, Master-Detail AI Match `96%`, CV Builder WYSIWYG, Công cụ Lương Gross/Net, Phễu ATS 5 vòng, Analytics phễu thật, Talent Pool VIP, Bảng giá VIP, Nhắn tin thời gian thực STOMP, Admin Dashboard, Swagger OpenAPI 3.0 và bộ ảnh Responsive di động `390×844`.
- **10 sơ đồ kiến trúc và biểu đồ thực nghiệm 300 DPI (`assets/diagrams/`)**: Nâng cấp từ bản đơn sắc lên **bảng màu học thuật hài hòa** với mẫu chính thức (xanh navy `#1F3864`, xanh thép `#2E5B88`, xanh lục `#15614B`, nhấn hổ phách nhẹ): Quy trình As-Is/To-Be (`fig_3_1`), Sơ đồ ngữ cảnh C4 (`fig_4_1`), Kiến trúc 4 tầng (`fig_4_2`), ERD 6 miền khớp 26 JPA Entities (`fig_4_3`), Tuần tự AI–ATS–STOMP (`fig_4_4`), Kiến trúc mạng Bi-Encoder v3.0 có ký hiệu toán học chuẩn (`fig_4_5`), Triển khai Docker 4 container (`fig_4_6`), Hội tụ huấn luyện & đối chứng 4 mô hình AI (`fig_6_1`), Pipeline CI/CD 6 chặng (`fig_7_1`) và So sánh SUS Vòng 1–Vòng 2 (`fig_8_1`).

### 2.4. Biên soạn Báo cáo Tổng kết Chuẩn Mẫu Khoa CNTT, Chuẩn hóa Công thức Word Equation & Tích hợp Nguyên văn 3 Phần GVHD Xác nhận (`c36d86b`, `dc2233e`, `8c5b8f5`)
- **Bám sát 100% tệp mẫu `BaoCao-Mau-ThayPhung.docx`**:
  - Biên dịch trực tiếp trên cấu trúc style/theme/footer/section gốc của mẫu: khổ A4, lề `2/2/3/2 cm`, khung viền đôi (`pgBorders display="firstPage"`) chỉ hiện ở Bìa chính (trang 1) và bỏ khung ở Bìa phụ (trang 2), không chạy header, đánh số trang căn giữa dưới chân (`i, ii...` phần đầu; `1, 2...` từ Chương 1), bảng tiêu đề xanh navy `#1F3864` chữ trắng đậm, `Heading 1` `14 pt` đậm căn giữa tự ngắt trang (không gạch chân), `Heading 2`/`3` `13 pt` đậm căn trái, `TableCaption`/`FigureCaption` `11 pt` đậm căn giữa và Tài liệu tham khảo IEEE `11 pt` thụt lề treo `1,0 cm`.
  - Chạy Microsoft Word tự động cập nhật **Mục lục**, **Danh mục hình** (23 hình) và **Danh mục bảng** (49 bảng) với số trang thực tế chính xác.
- **Giữ nguyên văn 100% 3 phần đã được GVHD xác nhận trong Chương 1 (`8c5b8f5`)**:
  - Thay thế các đoạn tóm tắt cũ bằng nguyên văn 3 văn bản đã chốt trên cổng hệ thống của GVHD: **Mục tiêu của đề tài** (Mục `1.2`, `1.5`, `Bảng 1.2` & `Bảng 1.5`, xác nhận `15:23 17/12/2026`), **Phạm vi thực hiện của đề tài** (Mục `1.6.1`, xác nhận `19:43 04/12/2026`), và **Bản cam kết sản phẩm cuối cùng và bộ metric đánh giá** (Mục `1.8.1`–`1.8.4`, `Bảng 1.7`–`Bảng 1.13`, xác nhận `15:23 17/12/2026`); đồng thời đánh lại số thứ tự đồng nhất từ `Bảng 1.1` đến `Bảng 1.16`.
  - Chỉnh độ rộng cột `STT` (`Bảng 1.7`), cột `Trạng thái` (`Bảng 1.8`, `1.9`, `1.12`) không gãy chữ giữa từ và ghim dòng tiêu đề bảng với dòng dữ liệu đầu tiên (`keep_with_next`) để loại bỏ hoàn toàn tiêu đề bảng nằm lẻ cuối trang.
- **Viết lại toàn bộ văn phong theo mẫu**: Chuyển toàn bộ *Lời cảm ơn*, *Tóm tắt* (1 đoạn liền mạch), *Abstract*, 9 chương nội dung và 11 phụ lục (A–K) sang văn phong kỹ thuật ngắn gọn, trực diện, khách quan; bỏ lối viết màu mè và tình trạng in đậm/đóng khung dàn trải.
- **Khắc phục triệt để lỗi font công thức & thống nhất phông chữ (`dc2233e`, `8c5b8f5`)**:
  - Chuyển toàn bộ biểu thức toán ở Chương 1 (`M-FUNC-01` phân số tiếng Việt, `M-AI-03` công thức `MAE`, `M-AI-04` công thức `RMSE`) và Mục 4.5 — gồm hai công thức đánh số `(4.1)`, `(4.2)` căn giữa một dòng và toàn bộ công thức trong dòng ($d = 384$, $2 \times 10^{-5}$, $3 \times 10^{-4}$, $L_2$, $e_{\mathrm{CV}}, e_{\mathrm{JD}} \in \mathbb{R}^{384}$, $u, v \in \mathbb{R}^{128}$, $x_{\mathrm{struct}} \in \mathbb{R}^{6}$, $r_{\mathrm{skill}} < 0{,}25$) — sang đối tượng **Microsoft Word Equation gốc (`m:oMath` / Cambria Math + Times New Roman cho `\text{}` tiếng Việt)** có thể chỉnh sửa trực tiếp trong Word, không bị cắt mép ô bảng.
  - Loại bỏ toàn bộ 318 đoạn `Consolas` lệch phông trong văn bản và bảng biểu, thống nhất 100% phông **`Times New Roman`** toàn tài liệu (xác minh bằng kiểm tra font nhúng trong PDF).

___

## 3. Kết quả đạt được (Deliverables)

- **Báo cáo tổng kết chính thức & Trọn bộ 11 hạng mục nộp cổng FIT (`docs/bao-cao-do-an/`)**:
  - `23110238_VuMinhKhang_BaoCaoDoAn_TalentBridge.pdf` (`4,03 MB < 5 MB`) & `.docx` (**106 trang** gồm 71 trang nội dung chính Chương 1–9, 0 trang trắng, bìa chính/bìa phụ đầy đủ GVHD `ThS. NGUYỄN THỦY AN`, 23 hình màu 300 DPI, 49 bảng navy `#1F3864`, 14 tài liệu tham khảo IEEE, 11 phụ lục A–K, giữ nguyên văn 3 phần GVHD xác nhận và công thức Word OMML chuẩn).
  - `BAO_CAO_DO_AN_TALENTBRIDGE.md` (đồng bộ 100% nội dung và công thức LaTeX).
  - Bộ 11 hồ sơ minh chứng đầy đủ trong `docs/bao-cao-do-an/nop-cong-detai/` (Markdown + 10 tệp PDF chuẩn tên `23110238_VuMinhKhang_<TenTaiLieu>.pdf` đều `< 5 MB`): Phân công công việc, Link Git Public, Nhật ký sử dụng AI, Tài liệu SRS/SDD kèm 7 sơ đồ màu, Phân tích tĩnh & Coding Convention, Kế hoạch kiểm thử – Độ phủ JaCoCo & Defect, Pipeline CI/CD & Triển khai, Thực nghiệm người dùng SUS, Danh mục TLTK ngoại ngữ và Minh chứng kết quả nổi bật.
  - 10 sơ đồ màu 300 DPI trong `docs/bao-cao-do-an/assets/diagrams/` và 13 ảnh chụp giao diện thực tế trong `docs/bao-cao-do-an/assets/screenshots/`.
- **Hạ tầng kỹ thuật & Hồ sơ tiến độ**:
  - `.github/workflows/ci-cd.yml` (**Run `#51922071871` PASS `5/5` chặng tự động**), `CONTRIBUTING.md`, `BAO_CAO_TIEN_DO_TUAN_14.md` và `BAO_CAO_TIEN_DO_TUAN_15.md`.
- **Trạng thái đối chiếu toàn bộ KPI & Metric cam kết**: **Đạt 100%** cả 6 KPI nghiệp vụ (`KPI-01` đến `KPI-06`) lẫn 4 nhóm metric kỹ thuật (`M-WEB`, `M-TEST`, `M-AI`, `M-SEC/UX`).
- **Lịch sử Git (`origin/main`, tổng `213+` commits công khai Public)**:
  - `dbbd59f`: Hoàn thiện báo cáo 9 chương + 11 phụ lục, 23 sơ đồ/ảnh chụp, pipeline CI/CD 6 chặng & `CONTRIBUTING.md`.
  - `c36d86b`: Đồng bộ 100% định dạng Word, 10 sơ đồ màu học thuật `#1F3864` và cách hành văn theo tệp mẫu `BaoCao-Mau-ThayPhung.docx`.
  - `dc2233e`: Chuyển toàn bộ công thức toán sang Microsoft Word Equation gốc (OMML) và thống nhất 100% phông `Times New Roman`.
  - `1851bfe`, `378d667`: Bổ sung và đồng bộ báo cáo tiến độ Tuần 14 và Tuần 15.
  - `8c5b8f5`: Giữ nguyên văn 100% 3 phần GVHD đã xác nhận (Mục tiêu, Phạm vi, Bản cam kết & Metric) trong Chương 1, mở rộng bộ công thức OMML và tinh chỉnh bố cục bảng.
  - `d1e0845`: Sửa bước khởi tạo V1 DDL MySQL trong CI Stage 3 giúp GitHub Actions Run `#51922071871` đạt xanh toàn trình `5/5` chặng.
  - `c5d45ba`, `bffc427`: Điền tên GVHD `ThS. Nguyễn Thủy An`, xuất PDF báo cáo cuối cùng `4,03 MB` và hoàn thiện trọn bộ 11 gói tài liệu nộp cổng FIT (`23110238_VuMinhKhang_*.pdf`).

___

## 4. Khó khăn gặp phải & Hướng giải quyết

- **Khó khăn 1 (Lỗi nhảy phông công thức toán học và lẫn phông `Consolas` trong tệp Word)**: Các ký tự toán Unicode rời (`ℝ³⁸⁴`, `ℝ¹²⁸`, `∈`, `⊙`) không có đầy đủ trong `Times New Roman` khiến Word tự tách từng chữ số mũ sang phông `Cambria Math` không đều cỡ; đồng thời các tên tệp/mã commit đặt trong dấu nháy ngược hiển thị bằng `Consolas` gây lệch phông so với mẫu.
  - *Giải pháp*: Xây dựng bộ chuyển đổi LaTeX → **Office Math Markup Language (`<m:oMath>`)** biên dịch công thức trực tiếp thành đối tượng Word Equation gốc, dựng lại Hình 4.5 bằng Matplotlib mathtext, và chuyển toàn bộ văn bản/bảng biểu sang 100% `Times New Roman` (xác minh `0` span `Consolas` trong PDF xuất từ Word).
- **Khó khăn 2 (Bố cục công thức `(4.1)` bị xuống dòng ở ký tự cuối và tràn chữ cột mật khẩu Bảng K.1)**: Khung bảng 3 cột ban đầu dành `12,4 cm` cho công thức khiến `ℝ⁵²⁰` bị rơi xuống dòng thứ 2; cột Email và Mật khẩu ở Bảng K.1 bị gãy 1 ký tự cuối.
  - *Giải pháp*: Mở rộng ô công thức lên `14,0 cm` (cỡ `12,5 pt`) để `(4.1)` và `(4.2)` đều nằm gọn trên một dòng căn giữa; cân chỉnh lại độ rộng 4 cột Bảng K.1 giúp toàn bộ email và `Password@123` hiển thị nguyên dòng sạch sẽ.
- **Khó khăn 3 (Xung đột khóa tệp `.docx` từ tiến trình Word COM ẩn còn tồn đọng)**: Khi chạy tự động cập nhật Mục lục và xuất PDF, một tiến trình `WINWORD.EXE` ẩn cũ giữ khóa tệp `~$...` gây lỗi `PermissionError`.
  - *Giải pháp*: Đóng an toàn tiến trình COM ẩn không có cửa sổ giao diện, xóa tệp lock mồ côi và bọc toàn bộ kịch bản Word COM trong khối `try/finally` đảm bảo luôn gọi `Close()` và `Quit()` sạch sẽ.

___

## 5. Kế hoạch hoàn thiện cuối kỳ & Chuẩn bị bảo vệ

- **Hoàn thiện thủ tục nộp bản cứng / bản điện tử**: Điền chính xác học hàm, học vị, họ tên Giảng viên hướng dẫn, chèn ảnh logo chính thức của Trường Đại học Công nghệ Kỹ thuật TP.HCM vào trang Bìa chính & Bìa phụ, bổ sung các bản scan có chữ ký (Phiếu nhận xét Mẫu 5A, Mẫu 5B, Đề cương Mẫu 4, Bản cam kết Mẫu 4B) và báo cáo kiểm tra trùng lặp học thuật vào Phụ lục I.
- **Chuẩn bị trình diễn và bảo vệ trước Hội đồng**:
  - Soạn bộ slide thuyết trình ngắn gọn bám sát 9 chương (điểm nhấn: bài toán tuyển dụng hai chiều, kiến trúc 4 tầng + bảo mật OWASP, kết quả thực nghiệm mô hình `TalentBridge-Transformer-BiEncoder v3.0` vượt `+30,42%` Macro F1 và cải thiện SUS `69,5 → 84,5`).
  - Diễn tập kịch bản demo trực tiếp bằng `docker compose up` với 3 tài khoản mẫu (`Ứng viên`, `Nhà tuyển dụng Admin`, `Quản trị viên`) ở Bảng K.1.

___

## 6. AI hỗ trợ & Nhật ký sử dụng AI (AI Usage Log)

**Công cụ sử dụng:** Google Antigravity (Gemini)

### 6.1. Các Prompt kỹ thuật đại diện đã sử dụng
- *"Tư vấn cấu trúc pipeline GitHub Actions 6 chặng với dịch vụ `mysql:8.0`, báo cáo độ phủ JaCoCo `0.8.12`, quét secret `gitleaks` và kiểm định `docker compose config`."*
- *"Phân tích log lỗi Flyway ở CI Stage 3 (`Table recruiter_profiles doesn't exist`) để bổ sung bước nạp lược đồ DDL V1 trước khi chạy 142 test JUnit 5."*
- *"Tra cứu cấu trúc XML Office Math Markup Language (`<m:oMath>`) và định dạng style chuẩn mẫu `BaoCao-Mau-ThayPhung.docx` để khắc phục lỗi lệch phông chữ công thức toán học trong Word."*
- *"Rà soát tính nhất quán số liệu đo thực tế giữa 15 báo cáo tuần, 3 nội dung GVHD đã xác nhận và 9 chương báo cáo tổng kết."*

### 6.2. Công cụ AI hỗ trợ (Phạm vi hẹp)
- Gợi ý khung cấu hình YAML ban đầu cho `.github/workflows/ci-cd.yml` và quy ước `CONTRIBUTING.md`.
- Hỗ trợ viết script dựng 10 sơ đồ Matplotlib 300 DPI (`generate_color_diagrams.py`) và bộ chuyển đổi XML công thức OMML (`build_full_thesis_docx.py`).

### 6.3. Sinh viên tự chủ triển khai, phản biện & kiểm chứng
- **Tự chẩn đoán và sửa lỗi CI/CD thực tế**: Tự kiểm tra kết quả chạy GitHub Actions, phát hiện Stage 3 lỗi 10 ca `SecurityRbacTest` do runner MySQL chưa nạp V1 DDL và tự bổ sung bước bootstrap SQL (`d1e0845`), đưa toàn bộ pipeline sang trạng thái PASS xanh `5/5` chặng (Run `#51922071871`).
- **Kiểm soát chặt quy chuẩn học thuật & phát hiện lỗi trình bày**: Khi mở tệp DOCX kiểm tra, sinh viên trực tiếp phát hiện bản nháp bị lệch bảng màu mẫu, lỗi font công thức mũ Unicode rời, tràn cột bảng và tên tệp đính kèm chưa chuẩn quy ước; trực tiếp yêu cầu chuyển công thức sang Word Equation gốc (`m:oMath`), loại bỏ 100% phông `Consolas`, chuẩn hóa tên tệp `23110238_VuMinhKhang_<TenTaiLieu>.pdf` và giữ nguyên văn tuyệt đối 3 văn bản GVHD đã xác nhận.
- **Đối soát minh chứng & Số liệu thực nghiệm độc lập**: Trực tiếp chạy xác minh toàn bộ số liệu trên hệ thống 4 tầng (`142/142` JUnit 5, JaCoCo `41,85%`, `4/4` AI unittest, `15/15` Playwright E2E, `FCP 912 ms`, AI `54,2 ms`, `Macro F1 = 69,52%`), rà soát trực quan 106 trang PDF (`4,03 MB`, 49 bảng, 0 trang trắng) và hoàn tất đóng gói/nộp 11 hạng mục cùng 2 báo cáo tuần cuối lên cổng FIT HCMUTE.
