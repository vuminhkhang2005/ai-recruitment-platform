# MINH CHỨNG CÁC KẾT QUẢ NỔI BẬT CỦA ĐỀ TÀI

- **Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)
- **Sinh viên thực hiện:** Vũ Minh Khang — MSSV: 23110238 · **GVHD:** ThS. Nguyễn Thủy An
- **Repository đối chiếu công khai:** https://github.com/vuminhkhang2005/ai-recruitment-platform

## 1. Xác nhận minh bạch về bài báo / giải thưởng / SHTT

Trong phạm vi học phần Tiểu luận chuyên ngành Công nghệ Phần mềm (15 tuần, thành viên đơn), đề tài **chưa nộp bài báo khoa học, chưa đăng ký giải thưởng/chứng nhận sở hữu trí tuệ và chưa có văn bản xác nhận triển khai thương mại từ doanh nghiệp ngoài**.

Thay vào đó, sinh viên trình bày **4 kết quả kỹ thuật nổi bật có minh chứng định lượng xác thực độc lập trực tiếp trên mã nguồn, GitHub Actions và dữ liệu thực nghiệm**, đề nghị Giảng viên hướng dẫn xem xét xác nhận:

## 2. Bốn kết quả kỹ thuật nổi bật có minh chứng kiểm chứng được

| STT | Hạng mục kết quả nổi bật | Chỉ số định lượng nổi bật | Minh chứng kiểm chứng trực tiếp |
| :---: | :--- | :--- | :--- |
| **1** | **Huấn luyện thành công mô hình học sâu đa ngôn ngữ `TalentBridge-Transformer-BiEncoder v3.0`** | Trên tập test độc lập `n = 1.497` cặp CV–JD song ngữ Anh–Việt (từ tập `9.977` cặp), mô hình fine-tune đạt **`Macro F1 = 69,52%`** (tăng **`+30,42%`** so với Zero-Shot `39,10%`), **`Accuracy = 71,88%`**, **`MAE = 10,82`** (giảm `45,3%`), **`Pearson r = 0,7150`**, **`Spearman ρ = 0,7177`**, độ trễ suy luận CPU **`54,2 ms`**, giải quyết bài toán CV PDF 2 cột & Unicode `NFD→NFC` tiếng Việt | [06_AI_EVALUATION_AND_DOCKER_VERIFICATION.md](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/docs/phase-3-implementation/06_AI_EVALUATION_AND_DOCKER_VERIFICATION.md) · Biểu đồ `Hình 6.1` trong tệp PDF đính kèm |
| **2** | **Mức độ hoàn thiện sản phẩm Full-Stack 4 tầng quy mô lớn bởi thành viên đơn** | **`71.040` dòng mã cốt lõi & kiểm thử** trên `274` tệp, **`130` REST API** có Swagger OpenAPI 3.0 + kênh **WebSocket STOMP**, **`38` bảng MySQL 8.0** quản lý bằng Flyway V1–V8, **`33` tuyến Frontend** song ngữ VI–EN, Trình tạo CV WYSIWYG (`Ctrl+Z`, xuất PDF tiếng Việt UTF-8), Bộ 4 công cụ nghề nghiệp, Gói VIP và đóng gói 4 container Docker | [Repository Public (211 commits)](https://github.com/vuminhkhang2005/ai-recruitment-platform) · [BAO_CAO_DO_AN_TALENTBRIDGE.md](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/docs/bao-cao-do-an/BAO_CAO_DO_AN_TALENTBRIDGE.md) |
| **3** | **Hệ thống kiểm thử tự động đa tầng & Pipeline CI/CD GitHub Actions xanh toàn trình** | **`142/142` JUnit 5 Backend PASS**, **`4/4` AI Engine unittest PASS** (độ phủ `main.py = 75,4%`), **`15/15` bộ Playwright E2E PASS** (`>280` assertions), độ phủ JaCoCo mô-đun lõi **`61,1%–100%`**, **`0` secret rò rỉ (`gitleaks`)**, **`0` lỗi `oxlint`/`tsc`**, **`0` lỗi tấn công OWASP vòng 2** | [CI Run #51922071871 PASS](https://github.com/vuminhkhang2005/ai-recruitment-platform/actions/runs/51922071871) kèm Artifact `jacoco-coverage-report` & `gitleaks-results.sarif` |
| **4** | **Cải thiện vượt bậc khả năng sử dụng qua 51 đợt kiểm định Playwright & thực nghiệm 12 người dùng** | Tỷ lệ hoàn thành tác vụ tăng **`80,0% → 95,0%` (`+15,0%`)**, điểm **SUS tăng `69,5 → 84,5` (`+15,0` điểm, mức *Excellent*)**, giảm hơn **50%** thời gian tạo CV (`7,4 → 3,6 phút`) và thời gian HR duyệt/hẹn lịch `.ics` (`4,9 → 2,3 phút`), **`0/32`** tuyến tràn ngang Mobile `390px`, **`impeccable detect = []`** | [DESIGN.md](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/DESIGN.md) · Commits `77a4ec8` → `598200d` · Biểu đồ `Hình 8.1` & ảnh chụp Wave 51 |
