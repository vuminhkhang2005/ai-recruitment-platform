# BẢN CAM KẾT SẢN PHẨM CUỐI CÙNG VÀ BỘ METRIC ĐÁNH GIÁ

**Học phần:** Tiểu luận chuyên ngành Công nghệ phần mềm (TLCN CNPM)  
**Tên đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)  
**Sinh viên thực hiện:** Vũ Minh Khang — MSSV: 23110238  
**Hạng mục đánh giá:** Tính thực tiễn của đề tài và sự hiểu biết về vấn đề nghiên cứu · Mức độ hoàn thiện sản phẩm và khối lượng công việc  

---

## 1. Cam kết trạng thái sản phẩm cuối kỳ và khối lượng công việc

### 1.1. Trạng thái cam kết bàn giao sản phẩm cuối kỳ

Sinh viên cam kết bàn giao sản phẩm **TalentBridge** cuối kỳ ở trạng thái **hoàn thiện triển khai & sẵn sàng nghiệm thu trực tiếp (Production-Ready / Demo-Ready)** với 4 tiêu chuẩn bắt buộc:

1. **Vận hành đầy đủ 4 tầng đồng bộ:** Hệ thống chạy ổn định toàn trình (Frontend React 19 + Backend Spring Boot 3.3.3 + CSDL MySQL 8.0 + AI Engine FastAPI/PyTorch) và đóng gói sẵn sàng qua `docker-compose.yml` có cơ chế tự phục hồi (`restart: unless-stopped`) cùng `healthcheck` tự động.
2. **Hoàn thiện trọn vẹn nghiệp vụ trên dữ liệu thật:** Toàn bộ **`42 / 42`** yêu cầu chức năng (9 phân hệ) chạy end-to-end không dùng dữ liệu giả lập, nạp sẵn dữ liệu thực tế đa ngành (**`22`** công ty, **`88`** tin tuyển dụng mở, **`60+`** kỹ năng chuẩn) và bộ tài khoản demo sẵn cho đủ 3 vai trò (*Ứng viên*, *Đội ngũ tuyển dụng*, *Quản trị viên*).
3. **Tích hợp mô hình AI đã huấn luyện thật:** Mô hình học sâu **`TalentBridge-Transformer-BiEncoder v3.0`** đã hoàn tất huấn luyện và nhúng trọng số trực tiếp vào dịch vụ FastAPI, đi kèm cơ chế dự phòng an toàn (*graceful fallback*) khi dịch vụ AI tạm ngắt.
4. **Sạch lỗi nghiêm trọng (`0` lỗi `P0/P1`):** Không lỗi biên dịch/lint (`tsc`, `oxlint`, `mvn test`), không lỗi runtime trình duyệt (`console.error` / `pageerror`), không lỗ hổng vượt quyền (`RBAC`/`IDOR`/`XSS`/`CSV Injection`), đầy đủ mã nguồn, bộ kiểm thử tự động và tài liệu thuyết minh.

### 1.2. Bảng 1.1. Danh mục sản phẩm bàn giao và khối lượng công việc đo đếm thực tế

| STT | Nhóm sản phẩm bàn giao | Thành phần chi tiết bàn giao | Khối lượng công việc đo đếm thực tế |
| :---: | :--- | :--- | :--- |
| **1** | **Backend Core (Java 22 · Spring Boot 3.3.3)** | Modular Monolith REST API + WebSocket STOMP + Spring Security (JWT Rotation, Google OAuth2, RBAC Fail-Closed) + Apache PDFBox 3.0.2 (parse & xuất PDF UTF-8) + Email/iCalendar `.ics` + Flyway (`V1`–`V8`). | **`169`** tệp Java chính (**`19,680`** dòng mã), **`130`** REST API endpoints trên **`22`** Controllers, **`31`** Services, **`26`** JPA Entities, **`38`** bảng CSDL MySQL 8.0 (`7` bản di trú Flyway `V2`–`V8` + DDL gốc). |
| **2** | **Frontend Web SPA (React 19 · TypeScript · Vite 8)** | Giao diện Responsive đa vai trò, CV Builder WYSIWYG (`Ctrl+Z`/`Ctrl+Y`), Tìm kiếm đa kỹ năng (`AND`/`OR`) & nâng cao kèm Live Facets, Bộ 4 công cụ nghề nghiệp, Gói VIP, ATS + Chat/Thông báo thời gian thực, Song ngữ VI–EN, Light/Dark Mode. | **`72`** tệp mã nguồn TS/TSX/CSS (**`35,012`** dòng mã), **`32`** tuyến trang hoàn chỉnh, gói khởi chạy production **`145.85 kB`** (`38.40 kB` gzip) nhờ Rolldown code-splitting. |
| **3** | **Dịch vụ AI & Mô hình Học sâu (`talentbridge-ai-engine`)** | Microservice FastAPI + PyTorch phục vụ mô hình **`TalentBridge-Transformer-BiEncoder v3.0`** (`paraphrase-multilingual-MiniLM-L12-v2`, `118.4M` tham số, fine-tune 6 tầng cuối + Cross-Interaction Fusion 7 đặc trưng ATS), tập dữ liệu `9,977` cặp CV–JD và báo cáo đối chứng 4 phương pháp. | **`8`** tệp Python (**`2,080`** dòng mã), **`11,104,676`** tham số huấn luyện trực tiếp trên tập `6,983` train / `1,497` val / `1,497` test độc lập; kèm bộ biểu đồ thực nghiệm 300 DPI. |
| **4** | **Bộ kiểm thử tự động đa tầng & Đo phủ mã** | JUnit 5 + MockMvc + JaCoCo `0.8.12` (Backend), Unittest + Statement Coverage (AI Engine), Playwright E2E phủ toàn bộ luồng nghiệp vụ và quét tự động 32 tuyến trang Mobile/EN/Security. | **`23`** lớp kiểm thử Java (**`3,722`** dòng mã, **`142`** test cases), **`4`** AI Engine unittests, **`17`** kịch bản Playwright E2E (**`15/15`** bộ độc lập PASS 100%) + **`16`** ca kiểm định bảo mật & trực quan. |
| **5** | **Đóng gói vận hành & Tài liệu đồ án** | Cấu hình `docker-compose.yml` (4 container: `mysql`, `ai-engine`, `backend`, `frontend` Nginx có `restart: unless-stopped` & `healthcheck`), bộ tài liệu Phase 1–3, báo cáo tiến độ tuần và bộ tài liệu Mục tiêu – Phạm vi – Cam kết. | Tổng cộng **`272`** tệp mã nguồn & kiểm thử (**`60,494`** dòng mã cốt lõi chưa tính SQL & tài liệu), **`4`** container Docker, dữ liệu mẫu **`22`** công ty / **`88`** tin mở / **`60+`** kỹ năng. |

---

## 2. Bộ Metric đánh giá định lượng (Measurable Evaluation Metrics)

Toàn bộ tiêu chí đánh giá đều là **metric đo lường được** (có công cụ/phương pháp đo cụ thể, ngưỡng cam kết tối thiểu làm mức sàn nghiệm thu và kết quả đo thực tế trên hệ thống hiện hành), bao phủ đầy đủ các chỉ số bắt buộc cho **đề tài Website** (*thời gian tải trang chính, số test đạt, độ phủ mã, thời gian hoạt động môi trường demo*) và **đề tài tích hợp AI** (*thời gian phản hồi AI, độ chính xác trên bộ mẫu kiểm thử chuẩn*).

### 2.1. Nhóm Metric A — Thời gian tải trang chính, Hiệu năng API & Độ sẵn sàng môi trường Demo (`M-WEB` & `M-OPS`)

- **Thời gian tải trang chính:** Đo tự động bằng trình duyệt thật **Chromium (Playwright)** qua Navigation/Paint Timing API trên môi trường demo `:5173` (1 lượt khởi động + trung bình 5 phiên tải độc lập cho mỗi tuyến trang).
- **Hiệu năng API:** Đo trực tiếp qua IPv4 (`127.0.0.1`, sau 1 lượt khởi động nóng, lấy trung bình `Avg`, trung vị `p50` và cực đại `Max` trên 5 lượt).
- **Thời gian hoạt động môi trường demo (Demo Uptime):** Đo trực tiếp thời gian chạy liên tục không lỗi của 3 tiến trình dịch vụ và xác minh `HTTP 200` + chính sách `restart: unless-stopped` / `healthcheck` trong `docker-compose.yml`.

| Mã Metric | Chỉ số đánh giá | Phương pháp / Thành phần đo | Ngưỡng cam kết (Target / SLA) | Kết quả đo thực tế (Actual) | Trạng thái |
| :---: | :--- | :--- | :---: | :---: | :---: |
| **`M-WEB-01`** | **Thời gian tải Trang chủ (`/`)** | Playwright trên trình duyệt thật (5 phiên độc lập): `FCP`, `DOMContentLoaded`, `Load` và `NetworkIdle` (đủ dữ liệu API). | `FCP < 1.5s`<br>`Load < 1.5s`<br>`Full < 2.5s` | **`FCP = 816 ms`** (`0.82s`)<br>**`Load = 683 ms`** (`DCL 680 ms`)<br>**`Full Ready = 1.95s`** | **Đạt** |
| **`M-WEB-02`** | **Thời gian tải các trang nghiệp vụ chính** | Playwright (5 phiên độc lập) trên `/jobs`, `/companies`, `/cv-builder`. | `FCP < 1.5s`<br>`Full < 3.0s` | `/jobs`: **`FCP 964 ms`** (`Full 2.35s`)<br>`/companies`: **`FCP 974 ms`** (`2.54s`)<br>`/cv-builder`: **`FCP 1,047 ms`** (`2.43s`) | **Đạt** |
| **`M-WEB-03`** | **Kích thước gói khởi chạy & tốc độ build Frontend** | Chạy `npm run build` (`tsc -b && vite build` với Rolldown code-splitting). | Entry `< 200 kB`<br>Gzip `< 60 kB` | **`145.85 kB`** (`38.40 kB` gzip), build xong trong **`2.23 giây`** | **Đạt** |
| **`M-WEB-04`** | **Độ trễ API tìm kiếm việc làm & lọc đa kỹ năng** | `GET /api/v1/jobs?size=15` và `GET /api/v1/jobs?skills=Java,Docker&skillMatchMode=ALL` (IPv4, 5 lượt). | `< 200 ms` | Jobs list: **`57.4 ms`** (`p50 62.2 ms`)<br>Multi-Skill AND: **`32.7 ms`** (`p50 38.0 ms`) | **Đạt** |
| **`M-WEB-05`** | **Độ trễ API Live Facets, Công ty & Kỹ năng** | `GET /api/v1/jobs/filter-options`, `/companies`, `/skills` (IPv4, 5 lượt). | `< 150 ms` | Facets: **`27.1 ms`** · Companies: **`21.6 ms`** · Skills: **`31.0 ms`** | **Đạt** |
| **`M-OPS-01`** | **Thời gian hoạt động & độ sẵn sàng môi trường Demo (Demo Uptime)** | Đo thời gian vận hành liên tục không crash của 3 dịch vụ (`:8000`, `:8080`, `:5173`) + kiểm tra `HTTP 200` + `docker-compose.yml` (`restart: unless-stopped` & `healthcheck`). | **`≥ 99.0%` uptime**<br>Chạy liên tục `≥ 20h` không treo (`3/3 HTTP 200`) | **Uptime quan sát `100%`** (`0` crash):<br>`AI :8000`: **`37.81 giờ`** (`19.6 ms`)<br>`BE :8080`: **`21.66 giờ`** (`32.7 ms`)<br>`FE :5173`: **`21.58 giờ`** (`HTTP 200`) | **Đạt** |

### 2.2. Nhóm Metric B — Số test đạt, Độ phủ mã (Code Coverage) & Hoàn thiện chức năng (`M-TEST` & `M-FUNC`)

| Mã Metric | Chỉ số đánh giá | Phương pháp / Công cụ đo | Ngưỡng cam kết (Target) | Kết quả đo thực tế (Actual) | Trạng thái |
| :---: | :--- | :--- | :---: | :---: | :---: |
| **`M-TEST-01`** | **Số lượng ca kiểm thử tự động Backend & AI đạt** | Chạy `mvn test` (JUnit 5 + MockMvc trên 23 lớp) và `python -m unittest` (AI Engine). | `100%` PASS (`0` lỗi) | Backend: **`142 / 142` PASS (`100%`)**<br>AI Engine: **`4 / 4` PASS (`100%`)** | **Đạt** |
| **`M-TEST-02`** | **Số bộ kiểm thử E2E trình duyệt thật & Kiểm định đạt** | Chạy toàn bộ bộ kịch bản Playwright (`Phase B`–`N`, `Language`, `Progress`, `EN Deep`) & bộ kiểm định bảo mật/trực quan. | `100%` kịch bản độc lập PASS | **`15 / 15` bộ E2E PASS (`100%`)** (`>280` assertions) + **`16 / 16`** Security/UX audit PASS | **Đạt** |
| **`M-TEST-03`** | **Độ phủ mã Backend (`Code Coverage` — JaCoCo `0.8.12`)** | Chạy `mvn jacoco:prepare-agent test jacoco:report` phân tích `target/site/jacoco/jacoco.csv`. | Toàn hệ thống **`≥ 40%`**<br>Mô-đun lõi **`≥ 60%`** | Toàn BE: **`41.80%` Line** (`3,738/8,942`), **`42.63%` Instr**, `service 44.7%`, `common 78.5%`.<br>Mô-đun lõi: `SecurityConfig 100%`, `CsvBuilder 95.0%`, `UserPrincipal 94.4%`, `JwtFilter 87.5%`, `CvPdfGen 87.3%`, `Review 83.5%`, `Analytics 78.3%`, `TalentPool 77.1%`, `Subscription 61.1%` | **Đạt** |
| **`M-TEST-04`** | **Độ phủ mã dịch vụ AI & Độ phủ tuyến trang Frontend** | Statement coverage (`sys.settrace` đa luồng trên `main.py` AI Engine) + quét E2E tự động toàn bộ tuyến trang Frontend. | AI serving **`≥ 70%`**<br>FE Route **`100%`** (`32/32`) | AI Engine `main.py`: **`75.4%`** (`138 / 183` dòng lệnh)<br>Frontend E2E Route Coverage: **`32 / 32` tuyến trang (`100%`)** | **Đạt** |
| **`M-FUNC-01`** | **Tỷ lệ hoàn thành Yêu cầu Chức năng (`FR`)** | $\frac{\text{Số FR hiện thực & chạy thật}}{\text{Tổng số FR đặc tả (42)}} \times 100\%$ | `100%` (`42 / 42`) | **`100%`** (`42 / 42` FR trên 9 phân hệ, `130` endpoints) | **Đạt** |
| **`M-FUNC-02`** | **Độ chính xác lọc đa kỹ năng, CV Builder & VIP** | Kiểm tra `0%` dương tính giả `Java`/`JavaScript`, `27/27` ca CV Builder (`Ctrl+Z`/PDF UTF-8), `0` số giả Analytics, quota VIP Spotlight `≤ 10`. | `100%` nghiệp vụ trọng yếu PASS | `0%` dương tính giả (`14/14` Phase L, `29/29` Phase N); `27/27` Phase K; `33/33` Phase M + `7/7` `SubscriptionServiceTest` PASS | **Đạt** |

### 2.3. Nhóm Metric C — Đánh giá phần tích hợp AI: Thời gian phản hồi & Độ chính xác trên bộ mẫu chuẩn (`M-AI`)

Mô hình **`TalentBridge-Transformer-BiEncoder v3.0`** (`118.4M` tham số, `11,104,676` tham số fine-tuned) được đánh giá trên **bộ mẫu kiểm thử độc lập chuẩn `n = 1,497` cặp CV–JD** (tách phân tầng `70%` / `15%` / `15%` từ `9,977` cặp gồm `7,977` cặp thực tế HuggingFace `cnamuangtoun/resume-job-description-fit` và `2,000` cặp tiếng Việt/song ngữ đa ngành) và đối chứng với 3 mô hình cơ sở (Baselines):

| Mã Metric | Chỉ số đánh giá AI | Phương pháp đo | Ngưỡng cam kết (Target) | Kết quả đo thực tế (Actual) | Mức cải thiện / Ghi chú |
| :---: | :--- | :--- | :---: | :---: | :---: |
| **`M-AI-01`** | **Thời gian phản hồi suy luận AI (`AI Latency`)** | Gọi `POST /api/v1/ai-engine/predict` trên mô hình PyTorch `118.4M` (1 warmup + 5 lượt IPv4). | **`< 300 ms`** | **`42.4 ms`** (`p50 = 39.6 ms`, `model_ms = 39.53 ms`, `max = 53.3 ms`) | Nhanh gấp **`7×`** so với ngưỡng SLA cam kết |
| **`M-AI-02`** | **Độ chính xác phân loại 3 lớp (`Accuracy`) & `Macro F1` $\uparrow$** | Phân loại 3 mức phù hợp (Low / Potential / Strong Fit) trên bộ mẫu chuẩn `n = 1,497`. | `Acc ≥ 70%`<br>`Macro F1 ≥ 65%` | **`Acc = 71.88%`**<br>**`Macro F1 = 69.52%`** | Tăng **`+30.42%`** Macro F1 (so với Zero-Shot `39.10%`) |
| **`M-AI-03`** | **Sai số tuyệt đối trung bình (`MAE`, thang 0–100) $\downarrow$** | $\frac{1}{n}\sum_{i=1}^{n} \|y_i - \hat{y}_i\|$ trên bộ mẫu chuẩn `n = 1,497`. | `≤ 12.00` | **`10.82`** | Giảm **`44.1%`** sai số (so với TF-IDF `19.36`) |
| **`M-AI-04`** | **Căn bậc hai sai số toàn phương (`RMSE`, 0–100) $\downarrow$** | $\sqrt{\frac{1}{n}\sum_{i=1}^{n} (y_i - \hat{y}_i)^2}$ trên `n = 1,497`. | `≤ 18.00` | **`17.34`** | Giảm **`23.8%`** (so với Zero-Shot `22.75`) |
| **`M-AI-05`** | **Tương quan tuyến tính (`Pearson r`) & Thứ hạng (`Spearman ρ`) $\uparrow$** | Đo độ chuẩn xác điểm số và thứ tự xếp hạng ứng viên trên `n = 1,497`. | `r ≥ 0.700`<br>`ρ ≥ 0.700` | **`r = 0.7150`**<br>**`ρ = 0.7177`** | Tăng **`+0.3585`** (`r`) & **`+0.3851`** (`ρ`) so với TF-IDF |
| **`M-AI-06`** | **Độ chính xác trên bộ mẫu ca biên CV tiếng Việt & Graceful Fallback** | Kiểm thử PDF 2 cột, DOCX bảng, Unicode NFD→NFC, kỹ năng `C++`/`C#`/`.NET` và thử ngắt AI Engine. | `100%` PASS; không gián đoạn luồng web | **`4 / 4`** AI Unittest + **`100%`** `AiCvEdgeCaseParsingTest` PASS; fallback an toàn | Giải quyết triệt để lỗi dấu tiếng Việt & CV 2 cột |

#### Bảng 2.1. Đối chứng thực nghiệm 4 phương pháp AI trên bộ mẫu kiểm thử chuẩn (`n = 1,497`)

| Phương pháp / Mô hình | Quy mô tham số | MAE $\downarrow$ | RMSE $\downarrow$ | Pearson $r$ $\uparrow$ | Spearman $\rho$ $\uparrow$ | Accuracy (3 lớp) $\uparrow$ | Macro F1 $\uparrow$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Baseline 1:** Đếm từ khóa (Lexical Overlap) | Rule-based | `20.08` | `25.59` | `0.2984` | `0.2166` | `51.97%` | `38.06%` |
| **Baseline 2:** Vector TF-IDF Cosine Similarity | Unsupervised | `19.36` | `25.55` | `0.3565` | `0.3326` | `53.44%` | `38.31%` |
| **Baseline 3:** Zero-Shot Pre-trained `MiniLM-L12` | `118.1M` (Frozen) | `19.79` | `22.75` | `0.3374` | `0.3114` | `41.75%` | `39.10%` |
| **Đề xuất:** `TalentBridge-Transformer-BiEncoder v3.0` | **`118.4M` (`11.1M` Fine-tuned)** | **`10.82`** | **`17.34`** | **`0.7150`** | **`0.7177`** | **`71.88%`** | **`69.52%`** |

### 2.4. Nhóm Metric D — Bảo mật, Phân quyền, Đa ngôn ngữ & Chất lượng Giao diện (`M-SEC` & `M-UX`)

| Mã Metric | Chỉ số đánh giá | Phương pháp đo & kiểm chứng | Ngưỡng cam kết (Target) | Kết quả đo thực tế (Actual) | Trạng thái |
| :---: | :--- | :--- | :---: | :---: | :---: |
| **`M-SEC-01`** | **Chặn các ca tấn công API trực tiếp** | `capture_round2_audit.cjs`: gửi HTML giả `.pdf`, URL `javascript:`, phân trang `size=9999`, CV >20 bullets. | `100%` chặn đúng mã HTTP | **`4 / 4` PASS (`100%`)**: trả `HTTP 400` & kẹp `size = 100` | **Đạt** |
| **`M-SEC-02`** | **Phân quyền Fail-Closed, Chống IDOR & CSV Injection** | `SecurityRbacTest`, `BusinessWorkflowAuditTest`, `SecurityHardeningRound2Test`, `CsvBuilderTest`. | `0` lỗ hổng vượt quyền; `100%` chặn CSV formula | **`100%`** chặn bằng `400`/`401`/`403`; xóa hết fallback ID; `4/4` `CsvBuilderTest` PASS | **Đạt** |
| **`M-UX-01`** | **Tương thích Mobile (`390px`) & Song ngữ VI–EN** | Quét tự động 32 tuyến trang (`audit_32_routes_mobile_en.cjs`) + `test_language_switch.cjs` & `test_en_deep_verification.cjs`. | `0 / 32` tràn ngang;<br>`0` nhãn lọt tiếng Việt | **`32 / 32` không tràn ngang**; **`0` nhãn lọt VI ở EN** (`27/27` EN Deep PASS) | **Đạt** |
| **`M-UX-02`** | **Chất lượng mã tĩnh, Runtime & Dark Mode A4** | `tsc -b`, `npx oxlint src/`, giám sát `pageerror`/`console.error` trên 32 trang + kiểm tra Dark Mode CV Builder. | `0` lỗi TS/lint/runtime; A4 giữ `#FFFFFF` | **`0`** lỗi TS, **`0`** lỗi oxlint, **`0`** lỗi runtime; **`sheetBg = rgb(255,255,255)`** | **Đạt** |

---

## 3. Quy trình tái lập và kiểm chứng độc lập các Metric

Giảng viên hướng dẫn và Hội đồng đánh giá có thể trực tiếp thực thi lại các lệnh chuẩn sau để đối soát khách quan từng chỉ số metric:

| Hạng mục kiểm chứng | Lệnh thực thi tái lập | Kết quả kỳ vọng |
| :--- | :--- | :--- |
| **Backend Tests & JaCoCo Coverage** | `cd backend && mvn org.jacoco:jacoco-maven-plugin:0.8.12:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.12:report` | `Tests run: 142, Failures: 0, Errors: 0`; JaCoCo Line `≥ 40%` (thực tế `41.80%`, lõi `77–100%`) |
| **AI Engine Tests & Coverage** | `cd talentbridge-ai-engine && python -m unittest -v tests/test_ai_engine.py` | `Ran 4 tests ... OK`, độ phủ `main.py = 75.4%`, suy luận `/predict ~ 42.4 ms` |
| **Frontend Build & Static Lint** | `cd frontend && npm run build && npx oxlint src/` | `0` lỗi TS, `0` lỗi oxlint, `index.js ~ 145.85 kB` (`38.40 kB` gzip) |
| **Playwright E2E (15 bộ) & Đo tải trang** | `cd frontend && node test_phase_k_cv_builder.cjs` *(và các file `test_phase_b..n`, `audit_32_routes_mobile_en.cjs`)* | `15 / 15` bộ PASS (`100%`), Trang chủ `FCP < 1.5s`, `0/32` tràn Mobile |
| **Triển khai & Uptime Docker Compose** | `docker compose up --build -d` | 4 container (`mysql`, `ai-engine`, `backend`, `frontend`) `healthy` / `HTTP 200`, tự phục hồi `restart: unless-stopped` |

---

## 4. Cam kết thực hiện của sinh viên

Tôi là **Vũ Minh Khang (MSSV: 23110238)** xin cam kết với Giảng viên hướng dẫn:

1. Sản phẩm cuối kỳ được bàn giao ở trạng thái **hoàn thiện triển khai & sẵn sàng trình diễn trực tiếp** theo đúng **Mục tiêu của đề tài** (`MT-01` → `MT-04`) và **Phạm vi thực hiện** (`FR-01` → `FR-42`).
2. Toàn bộ bộ metric định lượng nêu trên (thời gian tải trang chính, số test đạt, độ phủ mã JaCoCo/Python, thời gian hoạt động môi trường demo, thời gian phản hồi AI và độ chính xác AI trên bộ mẫu kiểm thử chuẩn) đều được đo đạc trung thực trên hệ thống thật và sẵn sàng tái lập kiểm chứng trực tiếp tại buổi nghiệm thu/bảo vệ.
3. Ngưỡng cam kết trong tài liệu là **mức sàn chất lượng tối thiểu**; sinh viên tiếp tục tiếp thu mọi nhận xét, góp ý chuyên môn của Giảng viên hướng dẫn để tối ưu, hoàn thiện sản phẩm và báo cáo thuyết minh ở chất lượng cao nhất trước ngày bảo vệ.
