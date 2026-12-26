# BÁO CÁO TIỂU LUẬN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM (TLCN CNPM)

- **Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)
- **Sinh viên thực hiện:** Vũ Minh Khang — **MSSV:** `23110238`
- **Giảng viên hướng dẫn:** [Học hàm, Học vị. Họ và tên GVHD]
- **Khoa / Bộ môn:** Khoa Công nghệ Thông tin — Bộ môn Công nghệ Phần mềm
- **Thời gian hoàn thiện:** Tháng 12 năm 2026

---

# LỜI CẢM ƠN

Em xin chân thành cảm ơn Giảng viên hướng dẫn [Học hàm, Học vị. Họ và tên GVHD] đã hướng dẫn em trong suốt học kỳ, từ lúc chọn đề tài, xác định sản phẩm cam kết cho đến khi hoàn thiện sản phẩm và báo cáo. Những buổi trao đổi định kỳ hằng tuần giúp em sớm nhận ra các yêu cầu chưa rõ, phát hiện kịp thời các thiếu sót về kỹ thuật và điều chỉnh kế hoạch phù hợp.

Em xin cảm ơn quý thầy cô Khoa Công nghệ Thông tin và Bộ môn Công nghệ Phần mềm, Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh đã truyền thụ cho em những kiến thức nền tảng về kỹ nghệ phần mềm, cơ sở dữ liệu, bảo mật web và trí tuệ nhân tạo để thực hiện đề tài. Em cũng xin cảm ơn các anh/chị chuyên viên tuyển dụng, kỹ sư trưởng và các bạn sinh viên đã dành thời gian trả lời phỏng vấn, điền phiếu khảo sát và dùng thử hệ thống.

Báo cáo và sản phẩm khó tránh khỏi những thiếu sót nhất định. Em rất mong nhận được ý kiến đóng góp của quý thầy cô trong Hội đồng để tiếp tục hoàn thiện hệ thống.

*TP. Hồ Chí Minh, ngày 25 tháng 12 năm 2026*  
**Sinh viên thực hiện**  
Vũ Minh Khang

---

# TÓM TẮT

Hiện nay, quy trình tìm việc và tuyển dụng tại nhiều doanh nghiệp vừa và nhỏ ở Việt Nam vẫn còn nhiều hạn chế: tìm kiếm việc làm dựa trên khớp từ khóa bề mặt dễ gây nhiễu chuỗi con, việc đánh giá mức độ phù hợp giữa CV và mô tả công việc thiếu giải thích rõ ràng, công cụ tạo CV tách rời khỏi quá trình ứng tuyển và phát triển kỹ năng, còn phía doanh nghiệp phải sàng lọc hồ sơ rời rạc qua email và bảng tính. Đề tài xây dựng nền tảng web hỗ trợ tuyển dụng và định hướng nghề nghiệp TalentBridge cho bốn nhóm người dùng: khách vãng lai, ứng viên, đội ngũ tuyển dụng phân quyền ba cấp và quản trị viên hệ thống. Trước khi chốt sáu KPI nghiệp vụ, đề tài đã khảo sát 38 sinh viên, phỏng vấn 7 người thuộc ba nhóm bên liên quan và so sánh năm giải pháp hiện có. Hệ thống sử dụng kiến trúc bốn tầng (React 19, Spring Boot 3.3.3, MySQL 8.0 và dịch vụ AI FastAPI/PyTorch), đóng gói đồng bộ bằng Docker Compose và kèm pipeline CI/CD sáu chặng. Mô hình học sâu TalentBridge-Transformer-BiEncoder v3.0 (118,11 triệu tham số, tinh chỉnh sáu tầng cuối kết hợp sáu đặc trưng cấu trúc ATS) được huấn luyện trên 9.977 cặp CV–JD song ngữ Anh – Việt. Trên tập kiểm thử độc lập gồm 1.497 cặp, mô hình đạt MAE = 10,82, tương quan Pearson r = 0,7150, độ chính xác 71,88% và Macro F1-Score 69,52% với độ trễ suy luận trung bình 54,2 ms. Toàn bộ 142 bài kiểm thử Backend, 4 bài kiểm thử AI Engine và 15 bộ kiểm thử Playwright E2E đạt 100%; độ phủ dòng lệnh JaCoCo đạt 41,85% toàn hệ thống và 61,1%–100% ở các mô-đun cốt lõi. Thực nghiệm hai vòng với 12 người dùng cho thấy tỷ lệ hoàn thành tác vụ tăng từ 80,0% lên 95,0% và điểm SUS tăng từ 69,5 lên 84,5.

---

# ABSTRACT

Job search and hiring workflows at many small and medium enterprises in Vietnam still face practical limitations: basic keyword search produces substring noise, automated CV-to-JD matching rarely explains its score, resume authoring is separated from job discovery and skill planning, and recruiters rely on scattered emails and spreadsheets. This project builds TalentBridge, a web-based recruitment and career guidance platform for four user groups: guests, candidates, three-tier enterprise hiring teams, and platform administrators. Before fixing six business KPIs, we surveyed 38 students, interviewed seven participants across three stakeholder groups, and compared five existing platforms. The system follows a four-tier architecture (React 19, Spring Boot 3.3.3, MySQL 8.0, and a FastAPI/PyTorch AI service), packaged with Docker Compose and supported by a six-stage CI/CD pipeline. The proposed deep learning model, TalentBridge-Transformer-BiEncoder v3.0 (118.11M parameters, selectively fine-tuning the top six Transformer layers fused with six structural ATS features), was trained on 9,977 bilingual English–Vietnamese CV–JD pairs. On an independent test split of 1,497 pairs, it achieved MAE = 10.82, Pearson r = 0.7150, three-class accuracy of 71.88%, and Macro F1-Score of 69.52%, with an average CPU inference latency of 54.2 ms. All 142 Backend JUnit 5 tests, 4 AI Engine unit tests, and 15 Playwright E2E suites passed at 100%; JaCoCo line coverage reached 41.85% overall and 61.1%–100% across core modules. In a two-round evaluation with 12 target users, task completion rose from 80.0% to 95.0%, and the mean SUS score improved from 69.5 to 84.5.

---

# DANH MỤC CHỮ VIẾT TẮT

| Chữ viết tắt | Ý nghĩa |
| :--- | :--- |
| AC | Acceptance Criteria – tiêu chí chấp nhận |
| AI | Artificial Intelligence – trí tuệ nhân tạo |
| API | Application Programming Interface – giao diện lập trình ứng dụng |
| ATS | Applicant Tracking System – hệ thống quản lý hồ sơ ứng tuyển |
| CI/CD | Continuous Integration/Continuous Delivery – tích hợp và chuyển giao liên tục |
| CSV | Comma-Separated Values – định dạng tệp bảng phân tách dấu phẩy |
| CV | Curriculum Vitae – hồ sơ năng lực ứng viên |
| E2E | End-to-End – kiểm thử toàn trình từ đầu đến cuối |
| ERD | Entity Relationship Diagram – sơ đồ thực thể kết hợp |
| FCP | First Contentful Paint – thời điểm hiển thị nội dung đầu tiên |
| FR | Functional Requirement – yêu cầu chức năng |
| GVHD | Giảng viên hướng dẫn |
| GVPB | Giảng viên phản biện |
| ICS | iCalendar (RFC 5545) – định dạng tệp lời mời lịch |
| IDOR | Insecure Direct Object Reference – truy cập trực tiếp đối tượng trái phép |
| JD | Job Description – bản mô tả công việc |
| JPA | Jakarta Persistence API – chuẩn ánh xạ đối tượng – quan hệ trên Java |
| JWT | JSON Web Token – mã thông báo xác thực không trạng thái |
| KPI | Key Performance Indicator – chỉ số đo lường hiệu quả |
| LLM | Large Language Model – mô hình ngôn ngữ lớn |
| MAE | Mean Absolute Error – sai số tuyệt đối trung bình |
| MSSV | Mã số sinh viên |
| NFC / NFD | Normalization Form Composed / Decomposed – chuẩn hóa Unicode dựng sẵn / tách tổ hợp |
| NFR | Non-Functional Requirement – yêu cầu phi chức năng |
| RBAC | Role-Based Access Control – kiểm soát truy cập theo vai trò |
| REST | Representational State Transfer – kiến trúc giao tiếp tài nguyên web |
| RMSE | Root Mean Square Error – căn bậc hai sai số toàn phương trung bình |
| SDD | Software Design Description – tài liệu thiết kế phần mềm |
| SPA | Single-Page Application – ứng dụng web trang đơn |
| SRS | Software Requirements Specification – đặc tả yêu cầu phần mềm |
| STOMP | Simple Text Oriented Messaging Protocol – giao thức truyền tin trên WebSocket |
| SUS | System Usability Scale – thang đo khả năng sử dụng hệ thống |
| TLCN CNPM | Tiểu luận chuyên ngành Công nghệ Phần mềm |
| UAT | User Acceptance Testing – kiểm thử chấp nhận người dùng |
| VIP | Gói ưu tiên hiển thị có trả phí trên nền tảng |
| WCAG | Web Content Accessibility Guidelines – tiêu chuẩn khả năng tiếp cận web |
| WYSIWYG | What You See Is What You Get – cơ chế soạn thảo trực quan khớp bản xuất |

---

# CHƯƠNG 1. ĐỀ CƯƠNG ĐỀ TÀI

Chương này trình bày lại đề cương đề tài đã thống nhất với giảng viên hướng dẫn cùng Bản cam kết sản phẩm cuối cùng và bộ metric đánh giá. Các tài liệu gốc và bản scan có chữ ký được lưu tại Phụ lục A.

## 1.1. THÔNG TIN CHUNG CỦA ĐỀ TÀI

Bảng 1.1 tóm tắt thông tin chung và địa chỉ mã nguồn của đề tài.

**Bảng 1.1. Thông tin chung của đề tài**

| Mục | Nội dung |
| :--- | :--- |
| Tên đề tài (tiếng Việt) | Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge) |
| Tên đề tài (tiếng Anh) | Building an AI-Powered Recruitment and Career Guidance Platform (TalentBridge) |
| Loại đồ án | Tiểu luận chuyên ngành Công nghệ Phần mềm (TLCN CNPM) |
| Giảng viên hướng dẫn | [Học hàm, Học vị. Họ và tên GVHD] |
| Thời gian thực hiện | 01/09/2026 – 23/12/2026 (15 tuần); mốc 50% thời gian: 23/10/2026 |
| Sinh viên thực hiện | Vũ Minh Khang – 23110238 |
| Repository | https://github.com/vuminhkhang2005/ai-recruitment-platform |
| Môi trường triển khai | Docker Compose 4 container (cổng 5173, 8080, 8000, 3306) |

## 1.2. BỐI CẢNH, TÍNH THỰC TIỄN VÀ PHÂN TÍCH VẤN ĐỀ NGHIÊN CỨU

*(Nội dung dưới đây được giữ nguyên văn từ phần Mục tiêu của đề tài đã được Giảng viên hướng dẫn xác nhận lúc 15:23 ngày 17/12/2026.)*

Trong bối cảnh thị trường lao động đa ngành tại Việt Nam chuyển dịch mạnh sang tuyển dụng số, cả ứng viên (đặc biệt là sinh viên năm cuối, nhân sự trẻ và chuyên viên chuyển việc) lẫn doanh nghiệp vừa và nhỏ (SME) đều gặp phải những điểm nghẽn lớn trong quá trình kết nối cung – cầu nhân lực. Qua khảo sát thực tế quy trình tuyển dụng và đối chiếu với các nền tảng hiện hành (TopCV, LinkedIn, Greenhouse ATS, Eightfold.ai), đề tài xác định 4 vấn đề cốt lõi cần giải quyết:

1. **Hạn chế của tìm kiếm từ khóa đơn thuần và cơ chế khớp hồ sơ "hộp đen" (Black-box Matching):**
- Phần lớn cổng việc làm hiện nay vẫn dựa trên khớp từ khóa bề mặt hoặc phân loại ngành nghề rộng, dễ gây nhiễu ngữ nghĩa (ví dụ: tìm kiếm Java trả về tin chỉ yêu cầu JavaScript, hoặc từ khóa tiếng Việt như "Kế toán", "Kinh doanh" không khớp với bản mô tả công việc viết bằng tiếng Anh).
- Khi có hiển thị điểm phù hợp, nhiều hệ thống chỉ đưa ra một con số đơn lẻ mà không giải thích cụ thể kỹ năng nào đã đáp ứng, kỹ năng nào còn thiếu và mức độ phù hợp về kinh nghiệm hay địa điểm làm việc.
2. **Sự đứt gãy giữa quy trình ứng tuyển và định hướng phát triển nghề nghiệp:**
- Ứng viên thường phải sử dụng nhiều công cụ tách rời nhau để tạo CV, kiểm tra mức độ phù hợp với mô tả công việc (JD), ước tính thu nhập ròng (Gross/Net), so sánh gói đãi ngộ (Offer) và tự xác định kỹ năng cần bổ sung.
- Sau khi nộp hồ sơ, nếu không phù hợp, ứng viên hiếm khi nhận được phản hồi có cấu trúc về khoảng cách kỹ năng (Skill Gap) để cải thiện năng lực cho những lần ứng tuyển tiếp theo.
3. **Quy trình quản lý tuyển dụng (ATS) phân mảnh phía doanh nghiệp:**
- Nhiều doanh nghiệp vận hành tuyển dụng bằng cách ghép rời rạc các bảng tính, email cá nhân và ứng dụng nhắn tin ngoài hệ thống. Hệ quả là khó theo dõi lịch sử chuyển vòng ứng viên, khó phân quyền rõ ràng giữa quản trị công ty, chuyên viên tuyển dụng và người tham gia hội đồng phỏng vấn, cũng như thiếu số liệu phễu tuyển dụng thực tế để đánh giá hiệu quả tin đăng.
- Các doanh nghiệp muốn tăng mức độ nhận diện thương hiệu tuyển dụng hoặc ứng viên muốn làm nổi bật hồ sơ năng lực trên nền tảng cũng cần cơ chế ưu tiên minh bạch, tách biệt rạch ròi với tính công bằng của điểm khớp chuyên môn.
4. **Thách thức đặc thù khi xử lý hồ sơ (CV) tiếng Việt và song ngữ:**
- CV thực tế tại Việt Nam thường được thiết kế nhiều cột (từ Canva, Word, macOS) với ký tự tiếng Việt có dấu tách tổ hợp (Unicode NFD) và cách diễn đạt kinh nghiệm đa dạng (song ngữ Việt – Anh). Các bộ trích xuất văn bản đơn giản dễ làm xáo trộn thứ tự cột, gãy dòng trong bảng hoặc bỏ sót kỹ năng chuyên môn có ký tự đặc biệt như C++, C#, .NET.

Từ thực tiễn trên, việc xây dựng nền tảng TalentBridge tích hợp đồng thời hệ thống tuyển dụng hai chiều khép kín (ATS + Talent Pool), trình tạo CV trực tuyến & bộ công cụ định hướng nghề nghiệp, và mô hình học sâu đa ngôn ngữ đánh giá mức độ phù hợp có khả năng giải thích (Explainable Hybrid Semantic Matching) mang tính thực tiễn rõ rệt và trực tiếp thu hẹp các khoảng trống hiện hữu trên thị trường.

**Bảng 1.2. Tóm tắt khoảng trống thực tiễn và định hướng giải quyết của TalentBridge**

| Khía cạnh thực tiễn | Hạn chế phổ biến ở các giải pháp hiện hành | Định hướng giải quyết của đề tài TalentBridge |
| :--- | :--- | :--- |
| Tìm kiếm & Sàng lọc | Dễ nhiễu chuỗi con, ít hỗ trợ lọc kết hợp nhiều kỹ năng (AND/OR) và đa ngành chứa dấu phẩy. | Lọc chính xác theo bảng quan hệ kỹ năng (AND/OR), lọc đa tiêu chí kèm bộ đếm trực tiếp (Live Facets) và mở rộng từ đồng nghĩa Việt – Anh. |
| Đánh giá CV ↔ JD | Chỉ khớp từ khóa cứng hoặc trả điểm "hộp đen" thiếu minh bạch. | Fine-tune mô hình Multilingual Transformer Bi-Encoder + Cross-Interaction kết hợp đặc trưng ATS, giải thích rõ kỹ năng khớp, kỹ năng thiếu và khuyến nghị cải thiện. |
| Chuẩn hóa CV & Định hướng | Tách rời giữa trang tạo CV, trang tìm việc và công cụ tài chính/lộ trình nghề nghiệp. | Tích hợp Trình tạo CV trực tuyến WYSIWYG chuẩn ATS (song ngữ VI–EN, Undo/Redo, xuất PDF UTF-8, AI Import PDF) cùng Bộ công cụ lương Gross/Net, so sánh Offer, lộ trình kỹ năng. |
| Vận hành ATS doanh nghiệp | Rời rạc email, lịch phỏng vấn, đánh giá hội đồng và trao đổi với ứng viên. | Chuẩn hóa quy trình tuyển dụng 5 giai đoạn khép kín, phân quyền đội ngũ (ADMIN/RECRUITER/INTERVIEWER), đặt lịch kèm .ics, phiếu đánh giá Scorecard, chat WebSocket thời gian thực và phân tích phễu chuyển đổi. |

## 1.3. KHẢO SÁT NHU CẦU VÀ CÁC BÊN LIÊN QUAN

Trong hai tuần đầu tháng 9/2026, tác giả khảo sát trực tuyến 38 sinh viên năm ba, năm tư và nhân sự trẻ tại TP. Hồ Chí Minh, đồng thời phỏng vấn trực tiếp 7 người thuộc ba nhóm bên liên quan. Thông tin cá nhân của người tham gia được ẩn danh; dữ liệu và biên bản tóm tắt đặt ở Phụ lục D (Bảng 1.3).

**Bảng 1.3. Tổng hợp khảo sát các bên liên quan**

| Bên liên quan | Hình thức và số lượng | Nhu cầu chính | Minh chứng |
| :--- | :--- | :--- | :--- |
| Sinh viên và ứng viên trẻ | Khảo sát 38 phiếu; phỏng vấn 3 người (09/2026) | Tạo và sửa CV trực tiếp trên trang A4, xuất PDF miễn phí; lọc chính xác nhiều kỹ năng; xem điểm khớp và kỹ năng thiếu trước khi nộp; theo dõi tiến độ đơn và dùng công cụ lương/Offer | Dữ liệu KS-01; Biên bản PV-01 đến PV-03 |
| Chuyên viên tuyển dụng (HR) | Phỏng vấn 2 người tại doanh nghiệp phần mềm và thương mại (09/2026) | Sàng lọc nhanh hồ sơ kèm lý do khớp/thiếu; quản lý phễu 5 vòng; chuyển vòng hàng loạt kèm email mẫu; hẹn lịch phỏng vấn gửi tệp .ics; tìm ứng viên chủ động và xuất CSV | Biên bản PV-04, PV-05 |
| Hội đồng phỏng vấn (Tech Lead / Manager) | Phỏng vấn 2 kỹ sư trưởng (09/2026) | Chỉ xem đúng hồ sơ được phân công; chấm điểm theo bảng tiêu chí cố định và ghi chú nội bộ tách biệt khỏi ứng viên | Biên bản PV-06, PV-07 |
| Quản trị viên nền tảng | Phân tích nghiệp vụ và đối chiếu Nghị định 13/2023 [1] | Xác minh doanh nghiệp trước khi đăng tin; duyệt tin và đánh giá công ty; chuẩn hóa từ điển kỹ năng; lưu nhật ký thao tác và nhật ký email | Hồ sơ phân tích Phase 1 (Phụ lục D) |

Kết quả khảo sát cho thấy 78,9% ứng viên thích chỉnh sửa trực tiếp trên bản xem trước A4 thay vì điền biểu mẫu tách rời, 81,6% cần lọc đồng thời nhiều kỹ năng không nhiễu chuỗi con và 92,1% quan tâm đến đánh giá xác thực của người từng phỏng vấn tại doanh nghiệp. Toàn bộ đại diện nhân sự được phỏng vấn đều đồng thuận rằng việc gom phễu ATS, lịch phỏng vấn .ics, bảng chấm điểm và trò chuyện vào một hệ thống giúp giảm đáng kể thao tác thủ công.

## 1.4. PHÂN TÍCH CÁC GIẢI PHÁP HIỆN CÓ

Đề tài so sánh năm nền tảng tuyển dụng phổ biến gồm TopCV, LinkedIn, Greenhouse ATS, Eightfold.ai và VietnamWorks trên bảy tiêu chí tương ứng với nhu cầu đã khảo sát (Bảng 1.4).

**Bảng 1.4. So sánh các giải pháp hiện có**

| Tiêu chí | TopCV | LinkedIn | Greenhouse ATS | Eightfold.ai | VietnamWorks | Đề tài (TalentBridge) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Tạo CV trực tiếp WYSIWYG và xuất PDF | Mạnh | Chỉ hồ sơ cố định | Chỉ tải tệp | Hồ sơ AI | Cơ bản | Có (8 mẫu VI/EN, Undo/Redo, UTF-8) |
| Lọc đa kỹ năng chính xác (AND/OR) | Một phần | Có (trả phí) | Nội bộ | Có | Hạn chế | Có (quan hệ bảng chuẩn) |
| Chấm điểm CV–JD ngữ nghĩa có giải thích | Không | Hạn chế | Không | Hộp đen | Không | Có (Bi-Encoder và kỹ năng khớp/thiếu) |
| Xử lý CV tiếng Việt 2 cột và Unicode NFD | Trung bình | Kém | Kém | Kém | Cơ bản | Có (PDFBox tọa độ và chuẩn NFC) |
| Phễu ATS 5 vòng, RBAC đội ngũ, .ics, Scorecard | Gói DN | Gói đắt | Rất mạnh | Mạnh | Cơ bản | Có (3 cấp quyền, Bulk Email, chat STOMP) |
| Bộ công cụ nghề nghiệp tích hợp | Có (Lương) | Khóa học | Không | Nội bộ | Cơ bản | Có (Lương, Offer, Lộ trình, Thuật toán) |
| Chi phí phù hợp SME và sinh viên Việt Nam | Phù hợp | Rất cao | Cao | Rất cao | Trung bình | Phù hợp (đóng gói Docker 4 container) |

Greenhouse ATS và Eightfold.ai mạnh về quản trị quy trình và AI nhưng có chi phí cao, ít tối ưu cho hồ sơ tiếng Việt và chấm điểm dạng hộp đen. TopCV và VietnamWorks quen thuộc tại thị trường nội địa nhưng chưa kết hợp chặt phân tích ngữ nghĩa CV–JD có giải thích với quy trình ATS đa vai trò. Đề tài tập trung lấp đúng khoảng trống này cho nhóm sinh viên và doanh nghiệp vừa và nhỏ.

## 1.5. MỤC TIÊU VÀ KPI NGHIỆP VỤ

*(Phần 1.5.1, 1.5.2 và 1.5.3 dưới đây được giữ nguyên văn theo bản Mục tiêu của đề tài đã được Giảng viên hướng dẫn xác nhận lúc 15:23 ngày 17/12/2026.)*

### 1.5.1. Mục tiêu tổng quát của đề tài

Nghiên cứu, thiết kế và xây dựng hoàn chỉnh nền tảng web TalentBridge hỗ trợ tuyển dụng đa lĩnh vực và định hướng nghề nghiệp, kết hợp kiến trúc phần mềm tách lớp rõ ràng với mô hình học sâu đa ngôn ngữ có khả năng giải thích nhằm nâng cao hiệu quả sàng lọc – quản trị tuyển dụng cho doanh nghiệp và hỗ trợ ứng viên chuẩn hóa hồ sơ, tìm kiếm việc làm chính xác cũng như nhận diện khoảng cách kỹ năng để phát triển nghề nghiệp.

### 1.5.2. Hệ thống mục tiêu cụ thể

Để hiện thực hóa mục tiêu tổng quát và làm cơ sở rõ ràng cho việc xác định phạm vi cũng như đánh giá sản phẩm, đề tài được cụ thể hóa thành 4 nhóm mục tiêu rõ ràng, có thể kiểm chứng (SMART):

**Mục tiêu 1 (MT-01): Xây dựng quy trình tuyển dụng khép kín đa vai trò và quản trị nền tảng minh bạch**

- Thiết kế và triển khai đầy đủ vòng đời tuyển dụng hai chiều cho 3 nhóm tác nhân cốt lõi: Ứng viên, Đội ngũ tuyển dụng doanh nghiệp (phân quyền 3 vai trò nội bộ: ADMIN, RECRUITER, INTERVIEWER) và Quản trị viên hệ thống.
- Số hóa toàn bộ quy trình xử lý hồ sơ ứng tuyển gồm 5 giai đoạn chính (APPLIED → SCREENING → INTERVIEW → OFFERED → HIRED) cùng các trạng thái kết thúc (REJECTED, WITHDRAWN), tích hợp chuyển vòng hàng loạt kèm trình soạn thảo email cá nhân hóa, đặt lịch phỏng vấn gửi tệp lịch .ics, phiếu chấm điểm hội đồng (Scorecard), ghi chú nội bộ bảo mật, trao đổi tin nhắn & thông báo thời gian thực (WebSocket/STOMP) và thống kê phễu tuyển dụng trung thực từ dữ liệu thực tế.
- Xây dựng tính năng đánh giá doanh nghiệp có kiểm chứng trải nghiệm thực tế từ quy trình ứng tuyển, hệ thống gói dịch vụ VIP (Doanh nghiệp VIP Partner ưu tiên Trang chủ & Spotlight tin tuyển dụng; Ứng viên VIP nổi bật tại Talent Pool & danh sách ứng viên), cùng cổng Quản trị kiểm duyệt doanh nghiệp, tin đăng, đánh giá, danh mục kỹ năng chuẩn và nhật ký thao tác (Audit Trail).

**Mục tiêu 2 (MT-02): Hỗ trợ ứng viên chuẩn hóa CV trực tuyến, tìm kiếm đa tiêu chí chính xác và định hướng nghề nghiệp**

- Xây dựng Trình tạo & chỉnh sửa CV trực tuyến (WYSIWYG CV Builder Studio) chuẩn ATS với kho mẫu song ngữ Việt – Anh, cho phép sửa nội dung trực tiếp trên trang A4, thay đổi thứ tự các mục, tùy chỉnh bố cục/phông chữ/cỡ chữ/màu sắc, hỗ trợ hoàn tác/làm lại (Ctrl+Z / Ctrl+Y), xuất tệp PDF chuẩn tiếng Việt (UTF-8) để ứng tuyển ngay và nhập dữ liệu từ tệp CV PDF/DOCX có sẵn bằng AI.
- Xây dựng hệ thống tìm kiếm nâng cao đa tiêu chí và lọc nhiều kỹ năng cho phép kết hợp đồng thời nhiều kỹ năng theo logic ALL (AND) / ANY (OR) chống khớp nhầm chuỗi con, kết hợp lọc đa thành phố, đa cấp bậc, đa hình thức, đa ngành nghề, quy mô công ty, khoảng lương, tin tuyển gấp, tin VIP kèm thống kê số lượng thực tế (Live Facets) và lưu trạng thái trên URL.
- Cung cấp Bộ công cụ nghề nghiệp thực tiễn giúp ứng viên tự đánh giá và ra quyết định: công cụ quy đổi lương Gross/Net theo quy định hiện hành, công cụ so sánh tổng gói đãi ngộ Offer & sinh kịch bản thương lượng, lộ trình kỹ năng và môi trường luyện thuật toán kỹ thuật.

**Mục tiêu 3 (MT-03): Nghiên cứu, huấn luyện và tích hợp mô hình AI đánh giá độ phù hợp CV – JD có khả năng giải thích**

- Nghiên cứu và thực nghiệm phương pháp Fine-tune End-to-End mô hình học sâu đa ngôn ngữ Multilingual Transformer Bi-Encoder kết hợp Cross-Interaction Fusion trên nền tảng paraphrase-multilingual-MiniLM-L12-v2 (PyTorch), kết hợp biểu diễn ngữ nghĩa câu với 7 đặc trưng cấu trúc ATS (độ phủ kỹ năng bắt buộc/tùy chọn, tỷ lệ năm kinh nghiệm, độ lệch cấp bậc, độ tương đồng từ vựng).
- Đánh giá định lượng mô hình trên tập kiểm thử độc lập gồm các cặp CV – JD thực tế song ngữ Anh – Việt, chứng minh hiệu quả vượt trội so với các phương pháp đối chứng truyền thống (khớp từ khóa rule-based, TF-IDF Cosine và Transformer Zero-Shot chưa fine-tune) trên các độ đo MAE, RMSE, Pearson r, Spearman ρ, Accuracy và Macro F1-Score.
- Xây dựng cơ chế xử lý tài liệu CV thực tế (bảo toàn thứ tự không gian cho PDF nhiều cột, bảo toàn dòng/bảng cho DOCX, chuẩn hóa Unicode tiếng Việt NFD → NFC) và tích hợp dịch vụ suy luận AI (FastAPI) vào hệ thống web với cơ chế dự phòng an toàn (graceful fallback) để cung cấp: (i) bóc tách thông tin CV tự động, (ii) phân tích tương thích CV – JD có giải thích kỹ năng khớp/thiếu và gợi ý phỏng vấn, (iii) sinh thư giới thiệu cá nhân hóa và (iv) gợi ý việc làm theo ngữ cảnh kỹ năng – cấp bậc – địa điểm.

**Mục tiêu 4 (MT-04): Đảm bảo chất lượng kỹ thuật, an toàn bảo mật, trải nghiệm đa nền tảng và khả năng kiểm chứng tự động**

- Xây dựng kiến trúc hệ thống phân tầng rõ ràng, dễ bảo trì và triển khai nhất quán bằng Docker Compose (Frontend React/TypeScript, Backend Spring Boot, MySQL 8.0 quản lý lược đồ bằng Flyway và AI Engine FastAPI/PyTorch).
- Bảo đảm an toàn thông tin và quyền riêng tư theo nguyên tắc phòng thủ nhiều lớp: xác thực JWT kết hợp xoay vòng Refresh Token an toàn (Refresh Token Rotation), đăng nhập Google OAuth2 có kiểm tra xác thực email, kiểm soát phân quyền fail-closed theo từng tài nguyên, xác thực magic-byte tệp CV tải lên, chống Stored XSS, CSV Formula Injection và tấn công cạn kiệt tài nguyên (DoS) khi sinh PDF/phân trang.
- Bảo đảm trải nghiệm người dùng hiện đại, hỗ trợ song ngữ Tiếng Việt – Tiếng Anh, chế độ Sáng/Tối (Light/Dark Mode) và tương thích màn hình di động (390px) không tràn bố cục; đồng thời kiểm chứng chất lượng toàn hệ thống bằng bộ kiểm thử tự động đa tầng (Unit/Integration Backend, AI Engine Unittest và End-to-End Playwright).

### 1.5.3. Hệ tiêu chí đánh giá mức độ đạt được của mục tiêu và KPI nghiệp vụ

Bảng 1.5 xác lập các chỉ tiêu đầu ra cụ thể tương ứng với từng mục tiêu đã được GVHD xác nhận, làm cầu nối trực tiếp sang Phạm vi thực hiện của đề tài và làm căn cứ nghiệm thu sản phẩm. Bảng 1.6 tóm tắt 6 KPI nghiệp vụ theo dõi xuyên suốt sang Chương 9.

**Bảng 1.5. Hệ tiêu chí đánh giá mức độ đạt được của mục tiêu**

| Mã mục tiêu | Kết quả đầu ra chính (Deliverables) | Tiêu chí định lượng & phương pháp kiểm chứng |
| :---: | :--- | :--- |
| MT-01 | Hệ thống tuyển dụng đa vai trò (Ứng viên, Doanh nghiệp 3 vai trò nội bộ, Quản trị viên), ATS 5 vòng, lịch phỏng vấn .ics, Scorecard, Chat WebSocket, gói VIP, đánh giá công ty và báo cáo phân tích/CSV. | Toàn bộ quy trình nghiệp vụ cốt lõi chạy thông suốt trên dữ liệu thật MySQL; phân quyền RBAC được kiểm chứng qua Unit Test bảo mật và kịch bản E2E đa vai trò không lọt dữ liệu chéo công ty. |
| MT-02 | Trình tạo CV WYSIWYG (8 mẫu VI/EN, sắp xếp mục, Ctrl+Z/Ctrl+Y, xuất PDF UTF-8, AI Import PDF); Tìm kiếm đa tiêu chí & đa kỹ năng AND/OR kèm Live Facets; Bộ 4 công cụ nghề nghiệp. | Tìm kiếm nhiều kỹ năng không khớp nhầm chuỗi con (Java ≠ JavaScript), bộ lọc đa ngành chứa dấu phẩy hoạt động chính xác, trạng thái lọc bảo toàn khi tải lại trang; tệp PDF xuất ra đọc đúng tiếng Việt UTF-8. |
| MT-03 | Mô hình TalentBridge-Transformer-BiEncoder v3.0 (118.4M tham số) huấn luyện trên 9,977 cặp CV–JD; dịch vụ FastAPI tích hợp vào Spring Boot kèm bộ phân tích PDF/DOCX tiếng Việt chuẩn NFC. | Trên tập kiểm thử độc lập (n = 1,497), mô hình fine-tune đạt MAE = 10.82, Pearson r = 0.715, Macro F1 = 69.52%, vượt trội rõ rệt 3 baseline (Macro F1 từ 38.06%–39.10%); bóc tách chính xác CV 2 cột và Unicode NFD. |
| MT-04 | Hệ thống hoàn chỉnh triển khai qua Docker Compose (4 container), giao diện song ngữ VI–EN, Light/Dark Mode, Mobile 390px và các lớp phòng thủ bảo mật OWASP. | Đạt 100% PASS trên bộ kiểm thử tự động: 142/142 JUnit 5 Backend, 4/4 AI Engine Unittest, 15/15 bộ Playwright E2E, 0/32 route tràn ngang Mobile 390px, 0 lỗi TypeScript/lint và 0 lỗi runtime console. |

**Bảng 1.6. KPI nghiệp vụ của đề tài**

| Mã | KPI | Cách đo | Hiện trạng | Mục tiêu |
| :---: | :--- | :--- | :---: | :---: |
| KPI-01 | Thời gian tạo mới, sửa và xuất một bản CV PDF chuẩn ATS | Thực nghiệm người dùng (Chương 8) | 12–15 phút | ≤ 5 phút |
| KPI-02 | Tỷ lệ khớp nhầm chuỗi con khi lọc đa kỹ năng | Kiểm thử tự động MultiSkillSearchTest và E2E | Cao (Java dính JavaScript) | 0% |
| KPI-03 | Chất lượng phân loại độ phù hợp CV–JD trên tập test độc lập (n = 1.497) | Đánh giá định lượng bằng PyTorch | Zero-Shot: F1 39,10%, MAE 19,79 | Macro F1 ≥ 65%, MAE ≤ 12,0 |
| KPI-04 | Thời gian ứng viên tìm việc, xem giải thích AI và nộp đơn | Thực nghiệm người dùng | 5–7 phút | ≤ 3 phút |
| KPI-05 | Thời gian HR duyệt hồ sơ, chuyển vòng và gửi lịch phỏng vấn .ics | Thực nghiệm với nhóm HR | 8–10 phút | ≤ 3 phút |
| KPI-06 | Tỷ lệ hoàn thành tác vụ và điểm khả năng sử dụng SUS | Thực nghiệm 12 người dùng (2 vòng) | Chưa đo | Hoàn thành ≥ 90%, SUS ≥ 80 |

## 1.6. ĐỐI TƯỢNG VÀ PHẠM VI ĐỀ TÀI

### 1.6.1. Phạm vi thực hiện của đề tài (GVHD đã xác nhận lúc 19:43 ngày 04/12/2026)

**Nghiệp vụ tuyển dụng**

TalentBridge là nền tảng web tuyển dụng đa lĩnh vực. Phạm vi nghiệp vụ bắt đầu từ đăng tin tuyển dụng, tiếp nhận và sàng lọc hồ sơ, đến sắp xếp phỏng vấn và cập nhật kết quả. Các lĩnh vực sử dụng cùng quy trình tuyển dụng. Mỗi tin đăng có mô tả công việc, yêu cầu kinh nghiệm và danh sách kỹ năng theo vị trí.

**Chức năng theo vai trò**

Ứng viên tìm kiếm và lọc tin, xem thông tin doanh nghiệp, quản lý hồ sơ cá nhân, kỹ năng và các phiên bản CV. Phạm vi phát triển còn bao gồm công cụ tạo CV mới và chỉnh sửa nội dung CV trực tiếp trên nền tảng. Khi ứng tuyển, ứng viên chọn CV gửi kèm, theo dõi trạng thái hồ sơ và lịch phỏng vấn, đồng thời trao đổi với doanh nghiệp theo từng đơn đã nộp.

Đội ngũ tuyển dụng quản lý hồ sơ doanh nghiệp, đăng, chỉnh sửa và đóng tin. Thành viên có quyền xử lý hồ sơ có thể xem CV, chuyển vòng, đặt lịch phỏng vấn và cập nhật kết quả. Người được phân công phỏng vấn có thể xem hồ sơ liên quan và gửi phiếu đánh giá cho buổi phỏng vấn.

Quản trị viên nền tảng quản lý tài khoản, xác minh doanh nghiệp, kiểm duyệt tin tuyển dụng, quản lý danh mục kỹ năng và tra cứu nhật ký thao tác. Quyền xem và xử lý hồ sơ được kiểm tra theo vai trò và quan hệ của tài khoản với hồ sơ.

**Phân tích CV và gợi ý việc làm**

Hệ thống trích xuất kỹ năng từ CV PDF có lớp văn bản hoặc DOCX. Ứng viên có thể kiểm tra kết quả trước khi cập nhật hồ sơ. Khi phân tích CV theo một tin tuyển dụng, hệ thống hiển thị điểm phù hợp, kỹ năng đã khớp và các yêu cầu kỹ năng chưa tìm thấy trong hồ sơ đang được phân tích.

Danh sách việc làm gợi ý được xếp hạng theo kỹ năng, kinh nghiệm, lĩnh vực và địa điểm. Ứng viên dùng kết quả để xem xét vị trí phù hợp và xác định kỹ năng cần bổ sung. Đội ngũ tuyển dụng quyết định việc chuyển vòng và kết quả tuyển chọn.

### 1.6.2. Ngoài phạm vi

- Kết nối cổng thanh toán tiền thật môi trường sản xuất (VNPay, MoMo, Stripe) và xuất hóa đơn VAT điện tử; luồng gói VIP chạy đầy đủ nghiệp vụ ở chế độ mô phỏng xác nhận thanh toán.
- Nhận dạng quang học (OCR) cho ảnh chụp CV hoặc tệp PDF dạng hình ảnh quét không có lớp văn bản.
- Phỏng vấn giọng nói/video thời gian thực bằng WebRTC và tự huấn luyện mô hình ngôn ngữ lớn quy mô hàng tỷ tham số.
- Ứng dụng di động gốc trên iOS/Android (hệ thống tối ưu giao diện web tương thích từ độ rộng 390 px trở lên) và thu thập tin tuyển dụng tự động từ sàn bên thứ ba.

## 1.7. PHƯƠNG PHÁP THỰC HIỆN

Đề tài thực hiện theo quy trình lặp ngắn Scrum với mỗi sprint dài 1 tuần, chia thành bốn giai đoạn chính: phân tích nghiệp vụ và yêu cầu, thiết kế hệ thống và cơ sở dữ liệu, hiện thực lõi và tích hợp AI, cuối cùng là kiểm thử đa tầng và tinh chỉnh giao diện.

Mỗi yêu cầu chức năng được đặc tả thành user story kèm tiêu chí chấp nhận dạng Given–When–Then trước khi lập trình. Cuối mỗi tuần, tác giả tổng hợp báo cáo tiến độ (chuỗi báo cáo định kỳ đến Tuần 15 trong thư mục `docs/`) và trao đổi với giảng viên hướng dẫn để chốt phương án xử lý vướng mắc. Mã nguồn sử dụng quy ước Conventional Commits; trước khi đóng mỗi phân hệ, các lệnh biên dịch, kiểm thử đơn vị, kiểm thử tích hợp, phân tích tĩnh và kiểm thử trình duyệt Playwright đều được chạy xác minh.

## 1.8. SẢN PHẨM CAM KẾT VÀ BỘ METRIC ĐÁNH GIÁ

*(Toàn bộ nội dung Mục 1.8 dưới đây được giữ nguyên văn từ Bản cam kết sản phẩm cuối cùng và bộ metric đánh giá đã được Giảng viên hướng dẫn xác nhận lúc 15:23 ngày 17/12/2026.)*

### 1.8.1. Cam kết trạng thái sản phẩm cuối kỳ và khối lượng công việc

Sinh viên cam kết bàn giao sản phẩm TalentBridge cuối kỳ ở trạng thái hoàn thiện triển khai & sẵn sàng nghiệm thu trực tiếp (Production-Ready / Demo-Ready) với 4 tiêu chuẩn bắt buộc:

- Vận hành đầy đủ 4 tầng đồng bộ: Hệ thống chạy ổn định toàn trình (Frontend React 19 + Backend Spring Boot 3.3.3 + CSDL MySQL 8.0 + AI Engine FastAPI/PyTorch) và đóng gói sẵn sàng qua `docker-compose.yml` có cơ chế tự phục hồi (`restart: unless-stopped`) cùng healthcheck tự động.
- Hoàn thiện trọn vẹn nghiệp vụ trên dữ liệu thật: Toàn bộ 42 / 42 yêu cầu chức năng (9 phân hệ) chạy end-to-end không dùng dữ liệu giả lập, nạp sẵn dữ liệu thực tế đa ngành (22 công ty, 88 tin tuyển dụng mở, 60+ kỹ năng chuẩn) và bộ tài khoản demo sẵn cho đủ 3 vai trò (Ứng viên, Đội ngũ tuyển dụng, Quản trị viên).
- Tích hợp mô hình AI đã huấn luyện thật: Mô hình học sâu TalentBridge-Transformer-BiEncoder v3.0 đã hoàn tất huấn luyện và nhúng trọng số trực tiếp vào dịch vụ FastAPI, đi kèm cơ chế dự phòng an toàn (graceful fallback) khi dịch vụ AI tạm ngắt.
- Sạch lỗi nghiêm trọng (0 lỗi P0/P1): Không lỗi biên dịch/lint (`tsc`, `oxlint`, `mvn test`), không lỗi runtime trình duyệt (`console.error` / `pageerror`), không lỗ hổng vượt quyền (RBAC/IDOR/XSS/CSV Injection), đầy đủ mã nguồn, bộ kiểm thử tự động và tài liệu thuyết minh.

**Bảng 1.7. Danh mục sản phẩm bàn giao và khối lượng công việc đo đếm thực tế**

| STT | Nhóm sản phẩm bàn giao | Thành phần chi tiết bàn giao | Khối lượng công việc đo đếm thực tế |
| :---: | :--- | :--- | :--- |
| 1 | Backend Core (Java 22 · Spring Boot 3.3.3) | Modular Monolith REST API + WebSocket STOMP + Spring Security (JWT Rotation, Google OAuth2, RBAC Fail-Closed) + Apache PDFBox 3.0.2 (parse & xuất PDF UTF-8) + Email/iCalendar .ics + Flyway (V1–V8). | 169 tệp Java chính (19,680 dòng mã), 130 REST API endpoints trên 22 Controllers, 31 Services, 26 JPA Entities, 38 bảng CSDL MySQL 8.0 (7 bản di trú Flyway V2–V8 + DDL gốc). |
| 2 | Frontend Web SPA (React 19 · TypeScript · Vite 8) | Giao diện Responsive đa vai trò, CV Builder WYSIWYG (Ctrl+Z/Ctrl+Y), Tìm kiếm đa kỹ năng (AND/OR) & nâng cao kèm Live Facets, Bộ 4 công cụ nghề nghiệp, Gói VIP, ATS + Chat/Thông báo thời gian thực, Song ngữ VI–EN, Light/Dark Mode. | 72 tệp mã nguồn TS/TSX/CSS (35,012 dòng mã), 32 tuyến trang hoàn chỉnh, gói khởi chạy production 145.85 kB (38.40 kB gzip) nhờ Rolldown code-splitting. |
| 3 | Dịch vụ AI & Mô hình Học sâu (talentbridge-ai-engine) | Microservice FastAPI + PyTorch phục vụ mô hình TalentBridge-Transformer-BiEncoder v3.0 (paraphrase-multilingual-MiniLM-L12-v2, 118.4M tham số, fine-tune 6 tầng cuối + Cross-Interaction Fusion 7 đặc trưng ATS), tập dữ liệu 9,977 cặp CV–JD và báo cáo đối chứng 4 phương pháp. | 8 tệp Python (2,080 dòng mã), 11,104,676 tham số huấn luyện trực tiếp trên tập 6,983 train / 1,497 val / 1,497 test độc lập; kèm bộ biểu đồ thực nghiệm 300 DPI. |
| 4 | Bộ kiểm thử tự động đa tầng & Đo phủ mã | JUnit 5 + MockMvc + JaCoCo 0.8.12 (Backend), Unittest + Statement Coverage (AI Engine), Playwright E2E phủ toàn bộ luồng nghiệp vụ và quét tự động 32 tuyến trang Mobile/EN/Security. | 23 lớp kiểm thử Java (3,722 dòng mã, 142 test cases), 4 AI Engine unittests, 17 kịch bản Playwright E2E (15/15 bộ độc lập PASS 100%) + 16 ca kiểm định bảo mật & trực quan. |
| 5 | Đóng gói vận hành & Tài liệu đồ án | Cấu hình docker-compose.yml (4 container: mysql, ai-engine, backend, frontend Nginx có restart: unless-stopped & healthcheck), bộ tài liệu Phase 1–3, báo cáo tiến độ tuần và bộ tài liệu Mục tiêu – Phạm vi – Cam kết. | Tổng cộng 272 tệp mã nguồn & kiểm thử (60,494 dòng mã cốt lõi chưa tính SQL & tài liệu), 4 container Docker, dữ liệu mẫu 22 công ty / 88 tin mở / 60+ kỹ năng. |

### 1.8.2. Bộ Metric đánh giá định lượng (Measurable Evaluation Metrics)

Toàn bộ tiêu chí đánh giá đều là metric đo lường được (có công cụ/phương pháp đo cụ thể, ngưỡng cam kết tối thiểu làm mức sàn nghiệm thu và kết quả đo thực tế trên hệ thống hiện hành), bao phủ đầy đủ các chỉ số bắt buộc cho đề tài Website (thời gian tải trang chính, số test đạt, độ phủ mã, thời gian hoạt động môi trường demo) và đề tài tích hợp AI (thời gian phản hồi AI, độ chính xác trên bộ mẫu kiểm thử chuẩn).

**Nhóm Metric A — Thời gian tải trang chính, Hiệu năng API & Độ sẵn sàng môi trường Demo (M-WEB & M-OPS):**

- Thời gian tải trang chính: Đo tự động bằng trình duyệt thật Chromium (Playwright) qua Navigation/Paint Timing API trên môi trường demo :5173 (1 lượt khởi động + trung bình 5 phiên tải độc lập cho mỗi tuyến trang).
- Hiệu năng API: Đo trực tiếp qua IPv4 (127.0.0.1, sau 1 lượt khởi động nóng, lấy trung bình Avg, trung vị p50 và cực đại Max trên 5 lượt).
- Thời gian hoạt động môi trường demo (Demo Uptime): Đo trực tiếp thời gian chạy liên tục không lỗi của 3 tiến trình dịch vụ và xác minh HTTP 200 + chính sách `restart: unless-stopped` / healthcheck trong `docker-compose.yml`.

**Bảng 1.8. Nhóm Metric A — Thời gian tải trang chính, hiệu năng API và độ sẵn sàng môi trường Demo**

| Mã Metric | Chỉ số đánh giá | Phương pháp / Thành phần đo | Ngưỡng cam kết (Target / SLA) | Kết quả đo thực tế (Actual) | Trạng thái |
| :---: | :--- | :--- | :--- | :--- | :---: |
| M-WEB-01 | Thời gian tải Trang chủ (/) | Playwright trên trình duyệt thật (5 phiên độc lập): FCP, DOMContentLoaded, Load và NetworkIdle (đủ dữ liệu API). | FCP < 1.5s<br>Load < 1.5s<br>Full < 2.5s | FCP = 816 ms (0.82s)<br>Load = 683 ms (DCL 680 ms)<br>Full Ready = 1.95s | Đạt |
| M-WEB-02 | Thời gian tải các trang nghiệp vụ chính | Playwright (5 phiên độc lập) trên /jobs, /companies, /cv-builder. | FCP < 1.5s<br>Full < 3.0s | /jobs: FCP 964 ms (Full 2.35s)<br>/companies: FCP 974 ms (2.54s)<br>/cv-builder: FCP 1,047 ms (2.43s) | Đạt |
| M-WEB-03 | Kích thước gói khởi chạy & tốc độ build Frontend | Chạy npm run build (tsc -b && vite build với Rolldown code-splitting). | Entry < 200 kB<br>Gzip < 60 kB | 145.85 kB (38.40 kB gzip), build xong trong 2.23 giây | Đạt |
| M-WEB-04 | Độ trễ API tìm kiếm việc làm & lọc đa kỹ năng | GET /api/v1/jobs?size=15 và GET /api/v1/jobs?skills=Java,Docker&skillMatchMode=ALL (IPv4, 5 lượt). | < 200 ms | Jobs list: 57.4 ms (p50 62.2 ms)<br>Multi-Skill AND: 32.7 ms (p50 38.0 ms) | Đạt |
| M-WEB-05 | Độ trễ API Live Facets, Công ty & Kỹ năng | GET /api/v1/jobs/filter-options, /companies, /skills (IPv4, 5 lượt). | < 150 ms | Facets: 27.1 ms · Companies: 21.6 ms · Skills: 31.0 ms | Đạt |
| M-OPS-01 | Thời gian hoạt động & độ sẵn sàng môi trường Demo (Demo Uptime) | Đo thời gian vận hành liên tục không crash của 3 dịch vụ (:8000, :8080, :5173) + kiểm tra HTTP 200 + docker-compose.yml (restart: unless-stopped & healthcheck). | ≥ 99.0% uptime<br>Chạy liên tục ≥ 20h không treo (3/3 HTTP 200) | Uptime quan sát 100% (0 crash):<br>AI :8000: 37.81 giờ (19.6 ms)<br>BE :8080: 21.66 giờ (32.7 ms)<br>FE :5173: 21.58 giờ (HTTP 200) | Đạt |

**Nhóm Metric B — Số test đạt, Độ phủ mã (Code Coverage) & Hoàn thiện chức năng (M-TEST & M-FUNC):**

**Bảng 1.9. Nhóm Metric B — Số test đạt, độ phủ mã và hoàn thiện chức năng**

| Mã Metric | Chỉ số đánh giá | Phương pháp / Công cụ đo | Ngưỡng cam kết (Target) | Kết quả đo thực tế (Actual) | Trạng thái |
| :---: | :--- | :--- | :--- | :--- | :---: |
| M-TEST-01 | Số lượng ca kiểm thử tự động Backend & AI đạt | Chạy mvn test (JUnit 5 + MockMvc trên 23 lớp) và python -m unittest (AI Engine). | 100% PASS (0 lỗi) | Backend: 142 / 142 PASS (100%)<br>AI Engine: 4 / 4 PASS (100%) | Đạt |
| M-TEST-02 | Số bộ kiểm thử E2E trình duyệt thật & Kiểm định đạt | Chạy toàn bộ bộ kịch bản Playwright (Phase B–N, Language, Progress, EN Deep) & bộ kiểm định bảo mật/trực quan. | 100% kịch bản độc lập PASS | 15 / 15 bộ E2E PASS (100%) (>280 assertions) + 16 / 16 Security/UX audit PASS | Đạt |
| M-TEST-03 | Độ phủ mã Backend (Code Coverage — JaCoCo 0.8.12) | Chạy mvn jacoco:prepare-agent test jacoco:report phân tích target/site/jacoco/jacoco.csv. | Toàn hệ thống ≥ 40%<br>Mô-đun lõi ≥ 60% | Toàn BE: 41.80% Line (3,738/8,942), 42.63% Instr, service 44.7%, common 78.5%.<br>Mô-đun lõi: SecurityConfig 100%, CsvBuilder 95.0%, UserPrincipal 94.4%, JwtFilter 87.5%, CvPdfGen 87.3%, Review 83.5%, Analytics 78.3%, TalentPool 77.1%, Subscription 61.1% | Đạt |
| M-TEST-04 | Độ phủ mã dịch vụ AI & Độ phủ tuyến trang Frontend | Statement coverage (sys.settrace đa luồng trên main.py AI Engine) + quét E2E tự động toàn bộ tuyến trang Frontend. | AI serving ≥ 70%<br>FE Route 100% (32/32) | AI Engine main.py: 75.4% (138 / 183 dòng lệnh)<br>Frontend E2E Route Coverage: 32 / 32 tuyến trang (100%) | Đạt |
| M-FUNC-01 | Tỷ lệ hoàn thành Yêu cầu Chức năng (FR) | $\frac{\text{Số FR hiện thực \& chạy thật}}{\text{Tổng số FR đặc tả (42)}} \times 100\%$ | 100% (42 / 42) | 100% (42 / 42 FR trên 9 phân hệ, 130 endpoints) | Đạt |
| M-FUNC-02 | Độ chính xác lọc đa kỹ năng, CV Builder & VIP | Kiểm tra 0% dương tính giả Java/JavaScript, 27/27 ca CV Builder (Ctrl+Z/PDF UTF-8), 0 số giả Analytics, quota VIP Spotlight ≤ 10. | 100% nghiệp vụ trọng yếu PASS | 0% dương tính giả (14/14 Phase L, 29/29 Phase N); 27/27 Phase K; 33/33 Phase M + 7/7 SubscriptionServiceTest PASS | Đạt |

**Nhóm Metric C — Đánh giá phần tích hợp AI: Thời gian phản hồi & Độ chính xác trên bộ mẫu chuẩn (M-AI):**

Mô hình TalentBridge-Transformer-BiEncoder v3.0 (118.4M tham số, 11,104,676 tham số fine-tuned) được đánh giá trên bộ mẫu kiểm thử độc lập chuẩn n = 1,497 cặp CV–JD (tách phân tầng 70% / 15% / 15% từ 9,977 cặp gồm 7,977 cặp thực tế HuggingFace cnamuangtoun/resume-job-description-fit và 2,000 cặp tiếng Việt/song ngữ đa ngành) và đối chứng với 3 mô hình cơ sở (Baselines) ở Bảng 1.10 và Bảng 1.11.

**Bảng 1.10. Nhóm Metric C — Đánh giá phần tích hợp AI**

| Mã Metric | Chỉ số đánh giá AI | Phương pháp đo | Ngưỡng cam kết (Target) | Kết quả đo thực tế (Actual) | Mức cải thiện / Ghi chú |
| :---: | :--- | :--- | :--- | :--- | :--- |
| M-AI-01 | Thời gian phản hồi suy luận AI (AI Latency) | Gọi POST /api/v1/ai-engine/predict trên mô hình PyTorch 118.4M (1 warmup + 5 lượt IPv4). | < 300 ms | 42.4 ms (p50 = 39.6 ms, model_ms = 39.53 ms, max = 53.3 ms) | Nhanh gấp 7× so với ngưỡng SLA cam kết |
| M-AI-02 | Độ chính xác phân loại 3 lớp (Accuracy) & Macro F1 ↑ | Phân loại 3 mức phù hợp (Low / Potential / Strong Fit) trên bộ mẫu chuẩn n = 1,497. | Acc ≥ 70%<br>Macro F1 ≥ 65% | Acc = 71.88%<br>Macro F1 = 69.52% | Tăng +30.42% Macro F1 (so với Zero-Shot 39.10%) |
| M-AI-03 | Sai số tuyệt đối trung bình (MAE, thang 0–100) ↓ | $\frac{1}{n}\sum_{i=1}^{n} \|y_i - \hat{y}_i\|$ trên bộ mẫu chuẩn n = 1,497. | ≤ 12.00 | 10.82 | Giảm 44.1% sai số (so với TF-IDF 19.36) |
| M-AI-04 | Căn bậc hai sai số toàn phương (RMSE, 0–100) ↓ | $\sqrt{\frac{1}{n}\sum_{i=1}^{n} (y_i - \hat{y}_i)^2}$ trên n = 1,497. | ≤ 18.00 | 17.34 | Giảm 23.8% (so với Zero-Shot 22.75) |
| M-AI-05 | Tương quan tuyến tính (Pearson r) & Thứ hạng (Spearman ρ) ↑ | Đo độ chuẩn xác điểm số và thứ tự xếp hạng ứng viên trên n = 1,497. | r ≥ 0.700<br>ρ ≥ 0.700 | r = 0.7150<br>ρ = 0.7177 | Tăng +0.3585 (r) & +0.3851 (ρ) so với TF-IDF |
| M-AI-06 | Độ chính xác trên bộ mẫu ca biên CV tiếng Việt & Graceful Fallback | Kiểm thử PDF 2 cột, DOCX bảng, Unicode NFD→NFC, kỹ năng C++/C#/.NET và thử ngắt AI Engine. | 100% PASS; không gián đoạn luồng web | 4 / 4 AI Unittest + 100% AiCvEdgeCaseParsingTest PASS; fallback an toàn | Giải quyết triệt để lỗi dấu tiếng Việt & CV 2 cột |

**Bảng 1.11. Đối chứng thực nghiệm 4 phương pháp AI trên bộ mẫu kiểm thử chuẩn (n = 1,497)**

| Phương pháp / Mô hình | Quy mô tham số | MAE ↓ | RMSE ↓ | Pearson r ↑ | Spearman ρ ↑ | Accuracy (3 lớp) ↑ | Macro F1 ↑ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Baseline 1: Đếm từ khóa (Lexical Overlap) | Rule-based | 20.08 | 25.59 | 0.2984 | 0.2166 | 51.97% | 38.06% |
| Baseline 2: Vector TF-IDF Cosine Similarity | Unsupervised | 19.36 | 25.55 | 0.3565 | 0.3326 | 53.44% | 38.31% |
| Baseline 3: Zero-Shot Pre-trained MiniLM-L12 | 118.1M (Frozen) | 19.79 | 22.75 | 0.3374 | 0.3114 | 41.75% | 39.10% |
| Đề xuất: TalentBridge-Transformer-BiEncoder v3.0 | 118.4M (11.1M Fine-tuned) | 10.82 | 17.34 | 0.7150 | 0.7177 | 71.88% | 69.52% |

**Nhóm Metric D — Bảo mật, Phân quyền, Đa ngôn ngữ & Chất lượng Giao diện (M-SEC & M-UX):**

**Bảng 1.12. Nhóm Metric D — Bảo mật, phân quyền, đa ngôn ngữ và chất lượng giao diện**

| Mã Metric | Chỉ số đánh giá | Phương pháp đo & kiểm chứng | Ngưỡng cam kết (Target) | Kết quả đo thực tế (Actual) | Trạng thái |
| :---: | :--- | :--- | :--- | :--- | :---: |
| M-SEC-01 | Chặn các ca tấn công API trực tiếp | capture_round2_audit.cjs: gửi HTML giả .pdf, URL javascript:, phân trang size=9999, CV >20 bullets. | 100% chặn đúng mã HTTP | 4 / 4 PASS (100%): trả HTTP 400 & kẹp size = 100 | Đạt |
| M-SEC-02 | Phân quyền Fail-Closed, Chống IDOR & CSV Injection | SecurityRbacTest, BusinessWorkflowAuditTest, SecurityHardeningRound2Test, CsvBuilderTest. | 0 lỗ hổng vượt quyền; 100% chặn CSV formula | 100% chặn bằng 400/401/403; xóa hết fallback ID; 4/4 CsvBuilderTest PASS | Đạt |
| M-UX-01 | Tương thích Mobile (390px) & Song ngữ VI–EN | Quét tự động 32 tuyến trang (audit_32_routes_mobile_en.cjs) + test_language_switch.cjs & test_en_deep_verification.cjs. | 0 / 32 tràn ngang;<br>0 nhãn lọt tiếng Việt | 32 / 32 không tràn ngang; 0 nhãn lọt VI ở EN (27/27 EN Deep PASS) | Đạt |
| M-UX-02 | Chất lượng mã tĩnh, Runtime & Dark Mode A4 | tsc -b, npx oxlint src/, giám sát pageerror/console.error trên 32 trang + kiểm tra Dark Mode CV Builder. | 0 lỗi TS/lint/runtime; A4 giữ #FFFFFF | 0 lỗi TS, 0 lỗi oxlint, 0 lỗi runtime; sheetBg = rgb(255,255,255) | Đạt |

### 1.8.3. Quy trình tái lập và kiểm chứng độc lập các Metric

Giảng viên hướng dẫn và Hội đồng đánh giá có thể trực tiếp thực thi lại các lệnh chuẩn trong Bảng 1.13 để đối soát khách quan từng chỉ số metric.

**Bảng 1.13. Quy trình tái lập và kiểm chứng độc lập các Metric**

| Hạng mục kiểm chứng | Lệnh thực thi tái lập | Kết quả kỳ vọng |
| :--- | :--- | :--- |
| Backend Tests & JaCoCo Coverage | `cd backend && mvn org.jacoco:jacoco-maven-plugin:0.8.12:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.12:report` | Tests run: 142, Failures: 0, Errors: 0; JaCoCo Line ≥ 40% (thực tế 41.80%, lõi 77–100%) |
| AI Engine Tests & Coverage | `cd talentbridge-ai-engine && python -m unittest -v tests/test_ai_engine.py` | Ran 4 tests ... OK, độ phủ main.py = 75.4%, suy luận /predict ~ 42.4 ms |
| Frontend Build & Static Lint | `cd frontend && npm run build && npx oxlint src/` | 0 lỗi TS, 0 lỗi oxlint, index.js ~ 145.85 kB (38.40 kB gzip) |
| Playwright E2E (15 bộ) & Đo tải trang | `cd frontend && node test_phase_k_cv_builder.cjs` (và các file `test_phase_b..n`, `audit_32_routes_mobile_en.cjs`) | 15 / 15 bộ PASS (100%), Trang chủ FCP < 1.5s, 0/32 tràn Mobile |
| Triển khai & Uptime Docker Compose | `docker compose up --build -d` | 4 container (mysql, ai-engine, backend, frontend) healthy / HTTP 200, tự phục hồi restart: unless-stopped |

### 1.8.4. Cam kết thực hiện của sinh viên

Tôi là Vũ Minh Khang (MSSV: 23110238) xin cam kết với Giảng viên hướng dẫn:

- Sản phẩm cuối kỳ được bàn giao ở trạng thái hoàn thiện triển khai & sẵn sàng trình diễn trực tiếp theo đúng Mục tiêu của đề tài (MT-01 → MT-04) và Phạm vi thực hiện (FR-01 → FR-42).
- Toàn bộ bộ metric định lượng nêu trên (thời gian tải trang chính, số test đạt, độ phủ mã JaCoCo/Python, thời gian hoạt động môi trường demo, thời gian phản hồi AI và độ chính xác AI trên bộ mẫu kiểm thử chuẩn) đều được đo đạc trung thực trên hệ thống thật và sẵn sàng tái lập kiểm chứng trực tiếp tại buổi nghiệm thu/bảo vệ.
- Ngưỡng cam kết trong tài liệu là mức sàn chất lượng tối thiểu; sinh viên tiếp tục tiếp thu mọi nhận xét, góp ý chuyên môn của Giảng viên hướng dẫn để tối ưu, hoàn thiện sản phẩm và báo cáo thuyết minh ở chất lượng cao nhất trước ngày bảo vệ.

## 1.9. KẾ HOẠCH THỰC HIỆN VÀ PHÂN CÔNG CÔNG VIỆC

Kế hoạch thực hiện theo 15 tuần của học kỳ được ghi ở Bảng 1.14. Vì đề tài do một sinh viên thực hiện cá nhân, Bảng 1.15 tóm tắt các khối công việc chính và sản phẩm bàn giao tương ứng.

**Bảng 1.14. Kế hoạch thực hiện theo tuần**

| Tuần | Công việc chính | Sản phẩm hoặc mốc |
| :---: | :--- | :--- |
| 1 | Khảo sát nhu cầu, phỏng vấn bên liên quan, so sánh 5 nền tảng, viết FR/NFR | Hồ sơ Phase 1, Báo cáo tuần 1 |
| 2 | Đặc tả Use Case, thiết kế lược đồ CSDL MySQL 8.0 chuẩn 3NF, viết DDL và Seed Data | Hồ sơ Phase 2, Báo cáo tuần 2 |
| 3–4 | Khởi tạo Frontend React 19 + TypeScript; dựng Trang chủ, Công ty và Tìm việc 2 cột | Giao diện Discovery, Báo cáo tuần 3–4 |
| 5–6 | Xây dựng Backend Spring Boot 3.3.3, xác thực JWT/Cookie, RBAC, Swagger và MockMvc | Hệ thống REST API lõi, Báo cáo tuần 6 |
| 7 | Nối luồng ứng viên và nhà tuyển dụng thật, song ngữ VI–EN; chốt mục tiêu và bộ metric | Bản cam kết sản phẩm (mốc 50%) |
| 8 | Triển khai Flyway V2, đội ngũ 3 vai trò, email kèm .ics, Scorecard và chat STOMP | Hồ sơ Phase 3, E2E Phase F |
| 9 | Xây dựng AI Resume Parser, Talent Pool, Employer Analytics và Admin Portal 6 trang | Cổng Quản trị, E2E Phase G–I |
| 10 | Tích hợp Google OAuth2, huấn luyện và nối PyTorch Bi-Encoder v3.0, gửi email hàng loạt | AI Engine và báo cáo đối chứng test |
| 11 | Xuất CSV UTF-8 BOM, Đánh giá công ty (V4), rà soát bảo mật OAuth, Docker Compose | docker-compose.yml, E2E Phase J |
| 12 | Sửa ca biên CV 2 cột/DOCX/NFD, mở rộng 22 công ty và 88 tin (V5), đo độ phủ JaCoCo | 111+ JUnit 5 tests, Báo cáo tuần 12 |
| 13 | Xây dựng CV Builder WYSIWYG (V6, Ctrl+Z, PDF UTF-8), lọc đa kỹ năng, VIP (V7–V8) | 142/142 JUnit 5, E2E Phase K–N |
| 14 | Thực nghiệm Vòng 1; tái thiết kế giao diện (DESIGN.md, 51 đợt kiểm định Playwright); đo Vòng 2 | 0/32 tràn Mobile, SUS Vòng 2 = 84,5 |
| 15 | Hoàn thiện CI/CD 6 chặng, đo lại toàn bộ metric, hoàn thiện báo cáo và phụ lục | Báo cáo hoàn chỉnh và hồ sơ A–K |

**Bảng 1.15. Phân công công việc**

| Thành viên | Nhiệm vụ chính | Sản phẩm bàn giao |
| :--- | :--- | :--- |
| Vũ Minh Khang (23110238) | Phân tích nghiệp vụ, thiết kế hệ thống và cơ sở dữ liệu | Tài liệu SRS/SDD, lược đồ 38 bảng MySQL (V1–V8), chuỗi báo cáo tuần 01–15 |
| Vũ Minh Khang (23110238) | Phát triển Backend, bảo mật và dịch vụ học sâu AI | 169 tệp Java (130 API), 23 lớp JUnit 5, mô hình Bi-Encoder v3.0 và FastAPI |
| Vũ Minh Khang (23110238) | Phát triển Frontend, kiểm thử E2E, CI/CD và thực nghiệm | 74 tệp TS/TSX/CSS (33 tuyến), 15 bộ Playwright E2E, Docker, báo cáo SUS |

## 1.10. THEO DÕI TIẾN ĐỘ VÀ CÁC THAY ĐỔI SO VỚI ĐỀ CƯƠNG

Trong 15 tuần thực hiện, sinh viên báo cáo tiến độ định kỳ hằng tuần với giảng viên hướng dẫn (chuỗi báo cáo tiến độ đến Tuần 15 lưu trong thư mục `docs/` và hơn 200 commit trải đều theo tiến độ). Mọi điều chỉnh thiết kế và cập nhật đo đạc sau mốc xác nhận đề cương được ghi lại trong Bảng 1.16.

**Bảng 1.16. Nhật ký thay đổi so với đề cương**

| Ngày | Thay đổi | Lý do | Người duyệt |
| :---: | :--- | :--- | :---: |
| 14/09/2026 | Dùng thống nhất MySQL 8.0 và Flyway thay cho PostgreSQL + Redis + RabbitMQ | Giảm số thành phần vận hành cho 1 sinh viên trong 15 tuần nhưng vẫn bảo đảm giao dịch ACID | GVHD |
| 21/10/2026 | Chuyển chấm điểm AI từ gọi API LLM bên ngoài sang tự tinh chỉnh cục bộ MiniLM-L12-v2 | Tránh phụ thuộc chi phí token, chủ động đánh giá định lượng và giảm độ trễ xuống ~54 ms | GVHD |
| 26/10/2026 | Bổ sung Google Apps Script Mail Relay song song với SMTP chuẩn | Tránh bị chặn cổng SMTP ở mạng cục bộ và hỗ trợ hiển thị tên công ty động miễn phí | GVHD |
| 12/12/2026 | Chuyển Trình tạo CV từ nhập biểu mẫu cột trái sang sửa trực tiếp trên A4 kèm Ctrl+Z | Giảm thời gian thao tác và thao tác tự nhiên hơn theo phản hồi dùng thử | GVHD |
| 12/12/2026 | Tinh gọn gói dịch vụ từ 3 bậc (Free/Pro/VIP) xuống 2 bậc (Cơ bản/VIP) qua Flyway V8 | Tránh trùng lặp lựa chọn, làm rõ quyền lợi Spotlight tối đa 10 tin | GVHD |
| 14–23/12/2026 | Chuẩn hóa hệ thiết kế giao diện (DESIGN.md, 51 Waves Playwright) và đo lại metric mới nhất ở Chương 5–6 | Khắc phục tương phản WCAG AA, tràn bảng 1280 px, tràn Mobile 390 px; giữ nguyên tuyệt đối các ngưỡng cam kết GVHD đã xác nhận ngày 17/12/2026 | GVHD |

## 1.11. BỐ CỤC CỦA BÁO CÁO

Ngoài chương này, báo cáo gồm 8 chương tiếp theo, danh mục tài liệu tham khảo và 11 phụ lục. Chương 2 trình bày cơ sở lý thuyết và lý do lựa chọn công nghệ. Chương 3 và Chương 4 lần lượt trình bày phân tích nghiệp vụ và thiết kế hệ thống. Chương 5 mô tả sản phẩm đã xây dựng, quản lý chất lượng mã nguồn và cách kiểm soát việc dùng AI. Chương 6 và Chương 7 dành cho kiểm thử phần mềm và triển khai CI/CD. Chương 8 báo cáo kết quả thực nghiệm với người dùng trước và sau cải tiến. Chương 9 đối chiếu kết quả đạt được với các KPI đã cam kết, nhìn nhận hạn chế và nêu hướng phát triển.

---

# CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ

Chương này trình bày ngắn gọn các mô hình, tiêu chuẩn và công nghệ được vận dụng trực tiếp vào đề tài TalentBridge, kèm lý do lựa chọn và danh mục tài liệu ngoại ngữ đã tham khảo.

## 2.1. CÁC KHÁI NIỆM VÀ MÔ HÌNH NỀN TẢNG

Quy trình phân tích yêu cầu áp dụng cách phân tách yêu cầu chức năng và phi chức năng của Sommerville [12]. Yêu cầu chức năng được viết thành user story theo mẫu của Cohn [5], đi kèm tiêu chí chấp nhận dạng Given–When–Then để truy vết trực tiếp sang các ca kiểm thử ở Chương 6. Yêu cầu phi chức năng ở Mục 3.4 được chọn lọc theo mô hình chất lượng sản phẩm ISO/IEC 25010:2023 [8], tập trung vào hiệu năng, bảo mật, độ tin cậy, khả năng sử dụng, tương thích đa màn hình và khả năng bảo trì. Thiết kế quyền riêng tư dữ liệu ứng viên (cờ PUBLIC/PRIVATE trong Talent Pool, kích hoạt AI Matching theo cơ chế tự nguyện) tuân thủ nguyên tắc đồng thuận của Nghị định 13/2023/NĐ-CP [1].

Về kiến trúc phần mềm, đề tài áp dụng mô hình Modular Monolith dựa trên nguyên tắc phân tầng rõ trách nhiệm của Martin [9] cho máy chủ nghiệp vụ Spring Boot, giao tiếp theo phong cách REST của Fielding [6] và tách riêng duy nhất thành phần học sâu PyTorch thành một dịch vụ độc lập qua HTTP JSON để cô lập tài nguyên tính toán. Các lớp phòng thủ bảo mật tuân theo khuyến nghị OWASP Top 10 [10], bao gồm xoay vòng Refresh Token nguyên tử, kiểm soát truy cập mặc định đóng (Fail-Closed RBAC), kiểm tra magic-byte tệp tải lên, chặn URL độc hại và vô hiệu hóa công thức khi xuất CSV.

Với bài toán đánh giá tương thích CV–JD đa ngôn ngữ, phương pháp đếm từ khóa và TF-IDF không xử lý được hiện tượng đồng nghĩa Việt – Anh. Do đó, đề tài vận dụng kiến trúc Siamese Bi-Encoder của Reimers và Gurevych [11] trên nền mô hình nén MiniLM của Wang và cộng sự [14] (`paraphrase-multilingual-MiniLM-L12-v2`, 12 tầng, 384 chiều). Việc mở khóa tinh chỉnh chọn lọc sáu tầng cuối kết hợp với sáu đặc trưng cấu trúc ATS giúp cân bằng giữa độ chính xác ngữ nghĩa, tốc độ suy luận CPU và khả năng giải thích kết quả.

Về triển khai và trải nghiệm người dùng, pipeline phát hành sáu chặng tham khảo mô hình Continuous Delivery của Humble và Farley [7]. Hệ thiết kế giao diện bám sát mức tương phản văn bản tối thiểu 4,5:1 theo tiêu chuẩn W3C WCAG 2.1 mức AA [13]. Khả năng sử dụng thực tế ở Chương 8 được đo bằng thang đo SUS gồm 10 câu của Brooke [4] và diễn giải theo nghiên cứu của Bangor và cộng sự [3].

## 2.2. CÔNG NGHỆ SỬ DỤNG VÀ LÝ DO LỰA CHỌN

Bảng 2.1 tóm tắt các công nghệ chính, lý do lựa chọn và các phương án đã cân nhắc.

**Bảng 2.1. Công nghệ sử dụng và lý do lựa chọn**

| Thành phần | Công nghệ lựa chọn | Lý do lựa chọn | Phương án đã cân nhắc |
| :--- | :--- | :--- | :--- |
| Giao diện web (Frontend) | React 19, TypeScript 6, Vite 8, Tailwind CSS 3.4 | Phù hợp giao diện tương tác nhiều trạng thái như CV Builder WYSIWYG và ngăn lọc đa tiêu chí; Vite 8 chia gói khởi chạy gọn (165,03 kB / 43,07 kB gzip); TypeScript kiểm tra kiểu lúc biên dịch | Vue 3, Angular, Next.js |
| Máy chủ nghiệp vụ (Backend) | Java 22, Spring Boot 3.3.3, Spring Security 6, JPA, STOMP WebSocket | Hỗ trợ tốt giao dịch ACID đa bảng, phân quyền khai báo, bộ lọc JWT/OAuth2, STOMP tích hợp sẵn, MockMvc và OpenAPI 3.0 | NestJS, ASP.NET Core |
| Đọc và xuất PDF tiếng Việt | Apache PDFBox 3.0.2 (nhúng phông Be Vietnam Pro) | Hỗ trợ đọc PDF hai cột theo tọa độ không gian và xuất PDF trực tiếp phía server không cần trình duyệt headless, kiểm soát được số trang tối đa | Puppeteer PDF, iText |
| Cơ sở dữ liệu | MySQL 8.0 (utf8mb4), Flyway (V1–V8) | Ổn định với khóa chính BIGINT UNSIGNED kết hợp UUID, hỗ trợ cột JSON và chỉ mục tổng hợp; Flyway quản lý phiên bản lược đồ tự động | PostgreSQL 16, MongoDB |
| Dịch vụ suy luận AI | Python 3.12, FastAPI, PyTorch, HuggingFace transformers | Hệ sinh thái tiêu chuẩn cho fine-tune Transformer; FastAPI kiểm định đầu vào bằng Pydantic, nạp sẵn trọng số khi khởi động | Flask, gọi API LLM trả phí |
| Email và lịch hẹn | Spring Mail, Thymeleaf, Google Apps Script Relay, RFC 5545 (.ics) | Gửi email HTML kèm tệp lịch .ics tương thích Google Calendar/Outlook; có kênh dự phòng hoạt động ổn định trong môi trường demo | SendGrid, AWS SES |
| Kiểm thử và phân tích tĩnh | JUnit 5, MockMvc, JaCoCo 0.8.12, unittest, Playwright 1.63, oxlint, impeccable | Bao phủ đủ 5 tầng kiểm thử, đo độ phủ dòng lệnh tự động và kiểm tra trực quan đa màn hình thật trên Chromium | Cypress, ESLint |
| Đóng gói và CI/CD | Docker Compose (4 container, Nginx 1.27), GitHub Actions | Chạy đồng nhất trên nhiều máy chỉ bằng một lệnh; ảnh container nhẹ nhờ multi-stage build, chạy bằng user không đặc quyền (uid 1001) | Triển khai thủ công, Kubernetes |

## 2.3. TỔNG HỢP TÀI LIỆU NGOẠI NGỮ ĐÃ VẬN DỤNG

Đề tài sử dụng 12 tài liệu ngoại ngữ chính thức (sách chuyên khảo, bài báo khoa học và tiêu chuẩn ISO/W3C/OWASP). Bảng 2.2 đối chiếu cụ thể vị trí vận dụng của từng tài liệu.

**Bảng 2.2. Tài liệu ngoại ngữ đã vận dụng**

| Tài liệu | Nội dung đã vận dụng | Vị trí trong báo cáo |
| :---: | :--- | :--- |
| [3], [4] | Phiếu đo SUS 10 câu và khung diễn giải ngưỡng điểm SUS (Brooke; Bangor và cs.) | Chương 1, Chương 8, Phụ lục H |
| [5] | Mẫu user story và tiêu chí chấp nhận Given–When–Then (Cohn) | Mục 1.7, Mục 3.3, Mục 6.3 |
| [6] | Thiết kế tài nguyên và mã trạng thái HTTP theo chuẩn REST (Fielding) | Mục 4.2, Mục 5.2 |
| [7] | Pipeline CI/CD 6 chặng, healthcheck và cơ chế rollback (Humble và Farley) | Chương 7, Phụ lục G |
| [8] | Mô hình chất lượng sản phẩm ISO/IEC 25010:2023 cho 10 yêu cầu phi chức năng | Mục 2.1, Mục 3.4 |
| [9] | Phân tầng Modular Monolith và tách biệt phụ thuộc (Martin) | Mục 2.1, Mục 4.2, Mục 4.7 |
| [10] | Danh mục phòng thủ OWASP Top 10: RBAC Fail-Closed, chống IDOR, XSS, Upload, CSV | Mục 3.4, Mục 5.2, Mục 5.4 |
| [11] | Kiến trúc mạng Siamese Bi-Encoder và vector tương tác chéo (Reimers và Gurevych) | Mục 2.1, Mục 4.5, Mục 6.4 |
| [12] | Kỹ thuật yêu cầu, mô hình hóa quy trình và ma trận truy vết kiểm thử (Sommerville) | Chương 3, Chương 6 |
| [13] | Độ tương phản tối thiểu 4,5:1 và khả năng tiếp cận bàn phím WCAG 2.1 AA (W3C) | Mục 3.4, Mục 5.2, Chương 8 |
| [14] | Mạng nén đa ngôn ngữ MiniLM-L12-v2 làm backbone tinh chỉnh (Wang và cs.) | Mục 4.5, Mục 6.4 |

---

# CHƯƠNG 3. PHÂN TÍCH NGHIỆP VỤ VÀ ĐẶC TẢ YÊU CẦU

Chương này trình bày mô hình quy trình nghiệp vụ, 12 quy tắc nghiệp vụ cốt lõi, đặc tả 42 yêu cầu chức năng thông qua 14 user story đại diện, 10 yêu cầu phi chức năng định lượng và trích từ điển dữ liệu của các bảng trọng tâm.

## 3.1. MÔ HÌNH QUY TRÌNH NGHIỆP VỤ

Hình 3.1 so sánh quy trình tuyển dụng hiện tại (as-is) với quy trình đề xuất trên TalentBridge (to-be).

![Hình 3.1. Quy trình tuyển dụng hiện trạng (as-is) và đề xuất trên TalentBridge (to-be)](./assets/diagrams/fig_3_1_process_as_is_to_be.png)

*Hình 3.1. Quy trình tuyển dụng hiện trạng (as-is) và đề xuất trên TalentBridge (to-be)*

Trong quy trình đề xuất, các bước lặp lại và dễ sai sót được tự động hóa theo năm chu trình liên kết:

1. Đăng tin và kiểm duyệt: Nhà tuyển dụng chọn kỹ năng từ từ điển 105 kỹ năng chuẩn; tin đi theo vòng đời `DRAFT` hoặc `PENDING_APPROVAL` → `PUBLISHED` → `PAUSED`/`CLOSED`. Doanh nghiệp gói VIP Partner được ưu tiên hiển thị và bật Spotlight cho tối đa 10 tin đang mở; trạng thái Spotlight tự thu hồi khi đóng tin hoặc hết hạn gói.
2. Chuẩn hóa hồ sơ và phân tích AI trước khi nộp: Ứng viên tạo CV trên trình soạn thảo WYSIWYG hoặc nhập từ tệp PDF/DOCX. Trước khi nộp đơn, ứng viên tự chọn kích hoạt phân tích AI CV–JD để xem bốn điểm số, danh sách kỹ năng khớp/thiếu và gợi ý chỉnh sửa, rồi gửi đơn kèm thư giới thiệu.
3. Xử lý hồ sơ ATS, hẹn phỏng vấn và nhắn tin: Nhà tuyển dụng kéo hồ sơ qua năm vòng (`APPLIED` → `SCREENING` → `INTERVIEW` → `OFFERED` → `HIRED`) hoặc đóng ở trạng thái `REJECTED` (có lý do)/`WITHDRAWN`. Hệ thống hỗ trợ chuyển vòng hàng loạt tối đa 100 đơn kèm email biến động, tạo lịch phỏng vấn gửi tệp .ics, chấm Scorecard 4 tiêu chí và trao đổi trực tiếp qua WebSocket.
4. Tìm kiếm chủ động (Talent Pool) và thống kê: Chỉ ứng viên bật đồng thời chế độ đang tìm việc và công khai mới hiển thị trong Talent Pool. Nhà tuyển dụng lọc theo nhiều kỹ năng và xem thống kê phễu chuyển đổi tính trực tiếp từ cơ sở dữ liệu, có thể xuất tệp CSV UTF-8 BOM.
5. Đánh giá doanh nghiệp và định hướng nghề nghiệp: Chỉ ứng viên từng nộp đơn mới được đánh giá doanh nghiệp; nhãn trải nghiệm được hệ thống suy xuất tự động. Ứng viên chưa trúng tuyển dựa vào kỹ năng còn thiếu và bộ bốn công cụ nghề nghiệp để cập nhật CV cho lần ứng tuyển tiếp theo.

## 3.2. QUY TẮC NGHIỆP VỤ

Bảng 3.1 tổng hợp 12 quy tắc nghiệp vụ cốt lõi được cài đặt trực tiếp ở tầng dịch vụ và cơ sở dữ liệu.

**Bảng 3.1. Quy tắc nghiệp vụ**

| Mã | Quy tắc nghiệp vụ | Cơ chế kiểm tra trong hệ thống |
| :---: | :--- | :--- |
| BR-01 | Mỗi ứng viên chỉ nộp tối đa một đơn hiệu lực cho cùng một tin; không nộp vào tin đã đóng, tạm dừng hoặc quá hạn | Kiểm tra trùng đơn, trạng thái `PUBLISHED` và `deadline > UTC_TIMESTAMP()` trong `ApplicationServiceImpl` |
| BR-02 | Thành viên thuộc đội ngũ tuyển dụng không được tự ứng tuyển vào tin của chính doanh nghiệp mình | So sánh `recruiter_profiles.company_id` với `job.company_id` khi tạo đơn |
| BR-03 | Ứng viên chỉ được rút đơn khi hồ sơ còn ở vòng `APPLIED` hoặc `SCREENING` | Kiểm tra giai đoạn hợp lệ trong `ApplicationServiceImpl.withdrawApplication` |
| BR-04 | Chuyển sang `REJECTED` bắt buộc có lý do; chuyển vòng hàng loạt giới hạn tối đa 100 đơn mỗi lượt và luôn lưu lịch sử | Kiểm tra `@NotBlank`, giới hạn kích thước lô và ghi bảng `application_stage_histories` |
| BR-05 | Mỗi doanh nghiệp phải còn ít nhất một thành viên vai trò `ADMIN` hoạt động | Chặn hạ quyền hoặc vô hiệu hóa `ADMIN` cuối cùng trong `TeamService` |
| BR-06 | Vai trò `INTERVIEWER` chỉ xem được hồ sơ, CV và ghi chú công khai của đơn mà mình nằm trong hội đồng phỏng vấn | Kiểm tra quyền sở hữu theo `interview_panelists` ở `HiringTeamService` và `CvController` |
| BR-07 | Doanh nghiệp gói VIP bật Spotlight tối đa 10 tin đang mở; tin tạm dừng/đóng hoặc gói hết hạn tự thu hồi Spotlight | Khóa giao dịch trong `SubscriptionService` và tác vụ quét định kỳ `sweepExpiredSubscriptions` |
| BR-08 | Không cho mua gói VIP chéo vai trò (ứng viên mua gói doanh nghiệp hoặc ngược lại); từ chối gói đã ẩn | Kiểm tra `targetRole` và `isActive` trong `SubscriptionService`, trả lỗi 400 hoặc 404 |
| BR-09 | Mỗi ứng viên chỉ viết một đánh giá cho mỗi doanh nghiệp sau khi đã nộp đơn; không được tự xóa đánh giá đã bị Admin ẩn | Ràng buộc `UNIQUE (company_id, author_user_id)` và kiểm tra trạng thái `HIDDEN` trong `CompanyReviewService` |
| BR-10 | Chỉ ứng viên đặt `is_open_to_work = true` và `visibility = PUBLIC` mới xuất hiện trong Talent Pool; gói VIP không làm sai lệch điểm khớp | Truy vấn lọc tại `TalentPoolService`; VIP chỉ sắp xếp nhóm hiển thị nổi bật |
| BR-11 | Mỗi Refresh Token chỉ dùng một lần; khi xoay vòng phải thu hồi nguyên tử token cũ để phát hiện dùng lại trái phép | Cập nhật nguyên tử `revokeIfActive` trên bảng `user_tokens` trong `AuthServiceImpl` |
| BR-12 | Tệp CV tải lên phải đúng magic bytes (`%PDF-`, OLE `.doc`, ZIP `.docx` có `word/document.xml` ≤ 100 mục) và dung lượng ≤ 5 MB | Kiểm định nhị phân trong `CandidateService` kết hợp header `Content-Security-Policy: sandbox` |

## 3.3. YÊU CẦU CHỨC NĂNG

Hệ thống gồm 42 yêu cầu chức năng (FR-01 đến FR-42) chia thành chín phân hệ: xác thực và RBAC (FR-01–FR-04), hồ sơ và CV Builder WYSIWYG (FR-05–FR-09), tìm kiếm đa kỹ năng (FR-10–FR-13), AI đọc CV và chấm điểm giải thích (FR-14–FR-18), bộ bốn công cụ nghề nghiệp (FR-19–FR-22), tin tuyển dụng và phễu ATS (FR-23–FR-28), đội ngũ, phỏng vấn .ics và chat STOMP (FR-29–FR-33), Talent Pool, thống kê, VIP và đánh giá công ty (FR-34–FR-38), cùng cổng quản trị (FR-39–FR-42).

Bảng 3.2 trình bày 14 user story trọng tâm đại diện cho toàn bộ chín phân hệ kèm tiêu chí chấp nhận để truy vết sang Chương 6.

**Bảng 3.2. Các user story chính và tiêu chí chấp nhận**

| Mã | User story | Tiêu chí chấp nhận (Acceptance Criteria) |
| :---: | :--- | :--- |
| US-01 | Là người dùng mới, tôi muốn đăng nhập bằng Email hoặc Google OAuth2 ổn định để truy cập đúng vai trò | AC-01.1: Given thông tin hợp lệ hoặc Google ID Token có `email_verified = true`, When đăng nhập, Then cấp JWT và Refresh Token xoay vòng nguyên tử.<br>AC-01.2: Given lỗi mạng tạm thời (status 0/503), When khôi phục phiên, Then giữ token và thử lại, chỉ đăng xuất khi gặp 401/403. |
| US-02 | Là ứng viên hoặc khách, tôi muốn sửa CV trực tiếp trên A4, sắp xếp mục, hoàn tác Ctrl+Z và tải PDF tiếng Việt | AC-02.1: Given một trong 8 mẫu VI/EN, When sửa trên A4 và nhấn Ctrl+Z, Then hoàn tác chính xác và nền giấy A4 luôn là `#FFFFFF` kể cả ở Dark Mode.<br>AC-02.2: Given thao tác xuất PDF, When tải tệp, Then nhận PDF nhúng phông UTF-8 đúng dấu tiếng Việt. |
| US-03 | Là người tìm việc, tôi muốn lọc đồng thời nhiều kỹ năng (AND/OR), nhiều ngành, thành phố và quy mô kèm bộ đếm thực | AC-03.1: Given `skills=Java,Docker` chế độ `ALL`, When tìm kiếm, Then chỉ trả tin chứa đủ cả hai kỹ năng (0% nhiễu JavaScript).<br>AC-03.2: Given ngành chứa dấu phẩy (`Auditing, Tax & Advisory`), When chọn lọc và tải lại trang, Then URL dùng dấu `\|` giữ nguyên kết quả. |
| US-04 | Là ứng viên, tôi muốn tải CV PDF 2 cột hoặc DOCX tiếng Việt để AI phân tích điểm khớp và kỹ năng thiếu trước khi nộp | AC-04.1: Given PDF 2 cột dùng dấu tổ hợp NFD, When gọi AI Parse, Then chuẩn hóa NFC, đúng thứ tự cột và giữ kỹ năng C++, C#, .NET.<br>AC-04.2: Given yêu cầu phân tích CV–JD, When gọi `/api/v1/ai/match-cv-job`, Then trả 4 điểm và kỹ năng khớp/thiếu; khi AI Engine tắt vẫn trả fallback không lỗi 500. |
| US-05 | Là ứng viên, tôi muốn nhận gợi ý việc làm phù hợp với hồ sơ, cấp bậc và thành phố | AC-05.1: Given ứng viên Fresher tại TP.HCM, When xem danh sách gợi ý, Then tin cùng thành phố khớp kỹ năng đứng đầu; tin Senior lệch ≥ 2 bậc bị trần ≤ 52% và tin onsite khác thành phố bị trần ≤ 68%. |
| US-06 | Là ứng viên, tôi muốn quy đổi lương Gross/Net, so sánh Offer, xem lộ trình kỹ năng và luyện thuật toán ngay trên nền tảng | AC-06.1: Given lương Gross 30.000.000 đ Vùng I không người phụ thuộc, When tính trên `/tools/salary`, Then hiển thị đúng lương Net 25.222.500 đ theo lương cơ sở 2,34 triệu đồng [2]. |
| US-07 | Là nhà tuyển dụng, tôi muốn quản lý tin và chuyển vòng hàng loạt ứng viên kèm email mẫu | AC-07.1: Given ≤ 100 đơn hợp lệ của công ty mình, When chuyển sang `INTERVIEW` kèm email biến động, Then toàn bộ đơn cập nhật trạng thái, ghi lịch sử vòng, đẩy tin vào khung chat và lưu `email_logs`. |
| US-08 | Là nhà tuyển dụng, tôi muốn hẹn phỏng vấn gửi tệp .ics và để hội đồng chấm Scorecard 4 tiêu chí | AC-08.1: Given lịch phỏng vấn có hội đồng, When tạo lịch, Then gửi email kèm tệp `.ics` chuẩn RFC 5545 và thành viên hội đồng chấm 4 tiêu chí (thang 1–5) kèm khuyến nghị. |
| US-09 | Là quản trị doanh nghiệp (ADMIN), tôi muốn mời thành viên bằng link token và phân quyền ba cấp | AC-09.1: Given lời mời token 64-hex hạn 7 ngày, When chấp nhận tại `/invite/:token`, Then tài khoản gắn đúng `company_id` và `team_role`; `INTERVIEWER` bị trả 403 khi vào báo cáo hoặc hồ sơ ngoài phân công. |
| US-10 | Là ứng viên và nhà tuyển dụng, tôi muốn nhắn tin thời gian thực theo từng đơn ứng tuyển và nhận thông báo ngay | AC-10.1: Given hai bên đăng ký `/topic/applications/{id}/messages`, When gửi tin hoặc đọc tin, Then đối phương nhận ngay; người ngoài đơn bị chặn khi SUBSCRIBE. |
| US-11 | Là nhà tuyển dụng, tôi muốn lọc Talent Pool theo nhiều kỹ năng, xem thống kê phễu thật và xuất CSV | AC-11.1: Given ứng viên đặt `visibility = PRIVATE`, When tìm trên Talent Pool, Then hồ sơ không xuất hiện.<br>AC-11.2: When xuất CSV, Then tệp có UTF-8 BOM và trung hòa các ký tự đầu công thức (`=`, `+`, `-`, `@`). |
| US-12 | Là doanh nghiệp hoặc ứng viên, tôi muốn nâng cấp gói VIP để ưu tiên hiển thị minh bạch | AC-12.1: Given doanh nghiệp gói VIP, When bật Spotlight cho tin mở, Then tin lên nhóm đầu trang chủ và chặn nếu vượt quá 10 tin; ứng viên cố gọi mua gói doanh nghiệp bị trả 400. |
| US-13 | Là ứng viên từng ứng tuyển, tôi muốn gửi đánh giá doanh nghiệp và xem phân bố sao trung thực | AC-13.1: Given ứng viên chưa từng nộp đơn cho công ty X, When gửi đánh giá, Then hệ thống từ chối 403.<br>AC-13.2: Given đánh giá bị Admin ẩn (`HIDDEN`), When tác giả yêu cầu xóa để đăng lại, Then từ chối theo BR-09. |
| US-14 | Là quản trị viên nền tảng, tôi muốn kiểm duyệt công ty, tin đăng, đánh giá, quản lý kỹ năng và xem nhật ký | AC-14.1: Given thao tác khóa tài khoản, xác minh doanh nghiệp hoặc ẩn đánh giá, When thực thi xong, Then ghi bản ghi bất biến vào `audit_logs` kèm tác nhân và chi tiết JSON. |

## 3.4. YÊU CẦU PHI CHỨC NĂNG

Dựa trên chuẩn ISO/IEC 25010:2023 [8], Bảng 3.3 xác định 10 yêu cầu phi chức năng có ngưỡng định lượng rõ ràng.

**Bảng 3.3. Yêu cầu phi chức năng định lượng**

| Mã | Nhóm | Yêu cầu định lượng | Cách kiểm chứng |
| :---: | :--- | :--- | :--- |
| NFR-01 | Hiệu năng web | Trang chủ đạt FCP < 1,5 s, Load < 1,5 s, tải xong dữ liệu < 2,5 s; gói JS khởi chạy < 200 kB (< 60 kB gzip) | Playwright Timing API; `npm run build` |
| NFR-02 | Hiệu năng API | Độ trễ trung bình API tìm việc, lọc đa kỹ năng, Live Facets, công ty và kỹ năng ≤ 200 ms | Script đo IPv4 (5 lượt sau warmup) |
| NFR-03 | Hiệu năng và độ chính xác AI | Độ trễ suy luận CPU < 300 ms; trên tập test (n = 1.497) đạt MAE ≤ 12,0, Pearson r ≥ 0,70, Accuracy ≥ 70%, Macro F1 ≥ 65% | Script đo API; `evaluation_metrics.json` |
| NFR-04 | Độ tin cậy | Môi trường demo ổn định ≥ 99%; khi AI Engine tạm ngắt, 100% luồng ứng tuyển vẫn hoạt động nhờ fallback | Docker HEALTHCHECK; kiểm thử ngắt AI |
| NFR-05 | Bảo mật xác thực | Mật khẩu băm BCrypt; xoay vòng Refresh Token nguyên tử; 100% endpoint bảo vệ theo Fail-Closed RBAC; 0 lỗi IDOR | SecurityRbacTest; AuthServiceOAuthSecurityTest |
| NFR-06 | Phòng thủ web và DoS | 100% chặn tệp giả magic-byte, URL độc hại, CSV Injection; kẹp `size ≤ 100`; PDF ≤ 8 trang sinh / ≤ 20 trang đọc; 0 secret trong Git | SecurityHardeningRound2Test; CsvBuilderTest; Secret Scan |
| NFR-07 | Quyền riêng tư | Tuân thủ Nghị định 13/2023 [1]: AI Matching kích hoạt tự nguyện; bảo vệ cờ `PRIVATE` và ẩn ghi chú nội bộ khỏi ứng viên | Kiểm thử phân quyền và E2E |
| NFR-08 | Khả năng sử dụng | Tương phản văn bản ≥ 4,5:1 (WCAG 2.1 AA [13]); mọi modal hỗ trợ Escape/Focus Trap; SUS ≥ 80; không dùng `window.confirm()` | DESIGN.md; impeccable detect; thực nghiệm SUS |
| NFR-09 | Tương thích và song ngữ | 0 px tràn ngang trên 32/32 tuyến trang ở di động 390 px và 1024 px; 0 chữ tiếng Việt lọt ở chế độ EN; giấy A4 CV giữ nền `#FFFFFF` khi in Dark Mode | Playwright đa màn hình; test_en_deep_verification |
| NFR-10 | Khả năng bảo trì | 0 lỗi biên dịch TypeScript, 0 lỗi oxlint; di trú lược đồ tự động bằng Flyway V1–V8; khởi chạy 4 dịch vụ bằng một lệnh Docker Compose | `npm run build`; `oxlint`; `docker compose config` |

## 3.5. TỪ ĐIỂN DỮ LIỆU

Cơ sở dữ liệu MySQL 8.0 gồm 38 bảng vật lý (26 thực thể JPA hoạt động chính). Bảng 3.4 và Bảng 3.5 trích từ điển dữ liệu của bốn bảng trọng tâm (`jobs`, `job_applications`, `cv_documents`, `user_subscriptions`), khớp trực tiếp với các lớp thực thể JPA và bản di trú Flyway.

**Bảng 3.4. Trích từ điển dữ liệu của hai thực thể `jobs` và `job_applications`**

| Bảng | Thuộc tính | Kiểu dữ liệu | Mô tả và ràng buộc |
| :--- | :--- | :--- | :--- |
| `jobs` | `id`, `uuid` | `BIGINT UNSIGNED`, `CHAR(36)` | Khóa chính tự tăng (PK) và mã định danh công khai duy nhất (UK) |
| | `company_id`, `recruiter_id` | `BIGINT UNSIGNED` | Khóa ngoại tới `companies(id)` và `recruiter_profiles(id)`, bắt buộc |
| | `title`, `slug` | `VARCHAR(200)`, `VARCHAR(220)` | Tiêu đề vị trí và đường dẫn SEO duy nhất |
| | `job_type`, `exp_level` | `ENUM` | Hình thức làm việc (FULL_TIME, HYBRID, REMOTE...) và cấp bậc (INTERN..LEAD) |
| | `min_salary`, `max_salary`, `currency` | `DECIMAL(12,2)`, `VARCHAR(10)` | Dải lương (`min_salary ≤ max_salary`), đơn vị VND hoặc USD |
| | `status`, `deadline` | `ENUM`, `DATETIME(3)` | Trạng thái tin (DRAFT..CLOSED) và hạn nộp theo múi giờ UTC |
| | `is_featured`, `featured_until`, `priority_weight` | `BOOLEAN`, `DATETIME`, `INT` | Cột xếp hạng tin VIP Spotlight, có chỉ mục `idx_jobs_priority_created` |
| | `views_count`, `applications_count` | `INT` | Bộ đếm tăng nguyên tử trực tiếp tại cơ sở dữ liệu |
| `job_applications` | `id`, `uuid` | `BIGINT UNSIGNED`, `CHAR(36)` | Khóa chính (PK) và mã định danh đơn công khai (UK) |
| | `job_id`, `candidate_profile_id`, `cv_id` | `BIGINT UNSIGNED` | Khóa ngoại tới `jobs`, `candidate_profiles` và tệp CV đính kèm `cvs(id)` |
| | `cover_letter` | `TEXT` | Thư giới thiệu của ứng viên (tự viết hoặc sinh bằng AI) |
| | `current_stage` | `ENUM` | Vòng hiện tại: APPLIED, SCREENING, INTERVIEW, OFFERED, HIRED, REJECTED, WITHDRAWN |
| | `match_score` | `DECIMAL(5,2)` | Điểm phù hợp CV–JD lưu kèm để sắp xếp và thống kê |
| | `applied_at`, `updated_at` | `DATETIME(3)` | Thời điểm nộp đơn và lần cập nhật gần nhất (UTC) |

**Bảng 3.5. Trích từ điển dữ liệu của hai thực thể `cv_documents` và `user_subscriptions`**

| Bảng | Thuộc tính | Kiểu dữ liệu | Mô tả và ràng buộc |
| :--- | :--- | :--- | :--- |
| `cv_documents` | `id`, `uuid` | `BIGINT UNSIGNED`, `CHAR(36)` | Khóa chính (PK) và mã định danh công khai của bản CV trực tuyến |
| | `candidate_profile_id`, `linked_cv_id` | `BIGINT UNSIGNED` | Khóa ngoại tới `candidate_profiles(id)` và tệp PDF đã xuất trong `cvs(id)` |
| | `title`, `template_key`, `cv_language` | `VARCHAR(150/40/10)` | Tên CV, mã bố cục (CLASSIC_ATS, MODERN_SIDEBAR...) và ngôn ngữ (vi/en) |
| | `accent_color`, `font_family`, `source_type` | `VARCHAR(20/40/20)` | Màu chủ đạo, phông UTF-8 và nguồn tạo (SCRATCH, TEMPLATE, PDF_IMPORT) |
| | `content_json` | `LONGTEXT` | Dữ liệu JSON toàn bộ nội dung mục, thứ tự mục và định dạng WYSIWYG |
| `user_subscriptions` | `id`, `uuid`, `transaction_ref` | `BIGINT UNSIGNED`, `VARCHAR(36/80)` | Khóa chính, UUID và mã biên lai duy nhất dạng `TB-VIP-...` |
| | `user_id`, `company_id`, `plan_id` | `BIGINT UNSIGNED` | Khóa ngoại đồng bộ kiểu tới `users`, `companies` và `subscription_plans` |
| | `target_role`, `tier`, `status` | `VARCHAR(20)` | Vai trò (RECRUITER/CANDIDATE), hạng (FREE/VIP), trạng thái (ACTIVE/CANCELLED/EXPIRED) |
| | `billing_cycle`, `amount_paid`, `starts_at`, `ends_at` | `VARCHAR`, `DECIMAL(12,2)`, `DATETIME` | Chu kỳ (MONTHLY/QUARTERLY/YEARLY), số tiền và hạn sử dụng có chỉ mục quét hết hạn |

---

# CHƯƠNG 4. THIẾT KẾ HỆ THỐNG

Chương này trình bày sáu loại sơ đồ thiết kế của hệ thống TalentBridge gồm sơ đồ ngữ cảnh, sơ đồ thành phần, sơ đồ thực thể kết hợp (ERD), sơ đồ tuần tự, kiến trúc mô hình học sâu AI và sơ đồ triển khai Docker, cùng các quyết định đánh đổi thiết kế và bảng đối chiếu với mã nguồn.

## 4.1. SƠ ĐỒ NGỮ CẢNH

Hình 4.1 trình bày sơ đồ ngữ cảnh (C4 Level 1) thể hiện tương tác giữa hệ thống TalentBridge với bốn nhóm người dùng và ba dịch vụ bên ngoài.

![Hình 4.1. Sơ đồ ngữ cảnh của hệ thống TalentBridge](./assets/diagrams/fig_4_1_context_diagram.png)

*Hình 4.1. Sơ đồ ngữ cảnh của hệ thống TalentBridge*

Trình duyệt người dùng giao tiếp với hệ thống qua HTTPS/REST và kênh WebSocket STOMP. Ở phía tích hợp, Google OAuth2 xác thực ID Token và kiểm tra cờ `email_verified`; dịch vụ Email Relay/SMTP xử lý bất đồng bộ việc gửi email giao dịch kèm tệp lịch `.ics`; còn dịch vụ TalentBridge AI Engine chỉ nhận JSON văn bản CV–JD cùng sáu đặc trưng cấu trúc và trả về bốn điểm số ngữ nghĩa mà không kết nối trực tiếp vào MySQL.

## 4.2. KIẾN TRÚC VÀ SƠ ĐỒ THÀNH PHẦN

Hệ thống chia thành bốn tầng: giao diện React 19, máy chủ nghiệp vụ Spring Boot 3.3.3 theo kiểu Modular Monolith, cơ sở dữ liệu MySQL 8.0 và dịch vụ suy luận AI FastAPI/PyTorch (Hình 4.2).

![Hình 4.2. Sơ đồ thành phần kiến trúc 4 tầng của hệ thống TalentBridge](./assets/diagrams/fig_4_2_component_architecture.png)

*Hình 4.2. Sơ đồ thành phần kiến trúc 4 tầng của hệ thống TalentBridge*

- Tầng 1 (Frontend SPA, 74 tệp TS/TSX/CSS, 33 tuyến trang): Tập tin `App.tsx` phân quyền tuyến trang qua `<RequireRole>` và tách mã động theo phân hệ cùng thư viện `@stomp/stompjs`. Các context dùng chung quản lý phiên đăng nhập, giao diện Sáng/Tối, ngôn ngữ VI–EN và kết nối thời gian thực; mô-đun `lib/api.ts` tự động xoay vòng JWT Access Token khi hết hạn.
- Tầng 2 (Backend Modular Monolith, 169 tệp Java, 22 bộ điều khiển với 130 API, 31 dịch vụ): Mọi yêu cầu đi qua bộ lọc `JwtAuthenticationFilter` và `SecurityConfig`; khung tin WebSocket đi qua `StompAuthChannelInterceptor`. Tầng nghiệp vụ chia thành sáu nhóm mô-đun: định danh, việc làm và kỹ năng, ứng viên và CV Studio, phễu ATS và hội thoại, AI/Talent Pool/VIP, cuối cùng là quản trị và sự kiện email. Mỗi mô-đun có lớp controller, service và repository riêng.
- Tầng 3 (MySQL 8.0 và lưu trữ tệp): Gồm 38 bảng vật lý (26 thực thể JPA đang dùng) quản lý lược đồ bằng Flyway (V1–V8) và thư mục `/app/uploads` lưu tệp CV/ảnh đại diện thông qua API kiểm quyền.
- Tầng 4 (AI Engine FastAPI/PyTorch): Đóng gói mô hình `TalentBridge-Transformer-BiEncoder v3.0`, nạp sẵn trọng số vào RAM khi khởi động (`lifespan`), khóa luồng suy luận bằng `threading.Lock` và mở các điểm cuối `/health`, `/api/v1/ai-engine/predict`, `/api/v1/ai-engine/metrics`.

## 4.3. THIẾT KẾ DỮ LIỆU

Lược đồ cơ sở dữ liệu được chuẩn hóa 3NF cho các bảng giao dịch và chỉ bổ sung cột đếm/ưu tiên có đánh chỉ mục ở các truy vấn đọc tần suất cao (`views_count`, `applications_count`, `is_featured`, `priority_weight`). Các thực thể chính dùng khóa kép gồm khóa nội bộ `BIGINT UNSIGNED` cho chỉ mục InnoDB và `uuid CHAR(36)` công khai ra API. Hình 4.3 thể hiện sơ đồ thực thể kết hợp (ERD) của 26 thực thể JPA cốt lõi chia theo sáu miền dữ liệu; Bảng 4.1 tóm tắt tiến trình di trú Flyway.

![Hình 4.3. Sơ đồ thực thể kết hợp (ERD) 6 miền dữ liệu của TalentBridge](./assets/diagrams/fig_4_3_erd_6_domains.png)

*Hình 4.3. Sơ đồ thực thể kết hợp (ERD) 6 miền dữ liệu của TalentBridge*

**Bảng 4.1. Tổng hợp 6 miền dữ liệu và các bản di trú Flyway (V1–V8)**

| Miền dữ liệu | Các bảng chính | Phiên bản Flyway và điểm chính |
| :--- | :--- | :--- |
| 1. Định danh và bảo mật | `users`, `roles`, `user_roles`, `permissions`, `user_tokens` | V1: chuẩn hóa RBAC và bảng `user_tokens` hỗ trợ thu hồi Refresh Token nguyên tử |
| 2. Doanh nghiệp và đội ngũ | `companies`, `recruiter_profiles`, `company_invitations`, `company_reviews` | V2: phân quyền đội ngũ 3 cấp và lời mời token; V4: đánh giá xác thực; V5: mở rộng 22 công ty |
| 3. Việc làm và kỹ năng | `jobs`, `skills`, `skill_aliases`, `job_skills` | V1, V3, V5: quan hệ N–N `job_skills` lọc đa kỹ năng AND/OR; V7: chỉ mục VIP `idx_jobs_priority_created` |
| 4. Ứng viên và CV Studio | `candidate_profiles`, `candidate_skills`, `cvs`, `cv_templates`, `cv_documents` | V6: 8 mẫu CV song ngữ VI/EN và tài liệu JSON WYSIWYG gắn `linked_cv_id` |
| 5. Phễu ATS, phỏng vấn và chat | `job_applications`, `application_stage_histories`, `application_notes`, `application_messages`, `interviews`, `interview_panelists`, `interview_evaluations` | V2: lưu lịch sử chuyển vòng bất biến, hội đồng phỏng vấn, Scorecard 4 tiêu chí và chat theo đơn |
| 6. VIP, thông báo và kiểm toán | `subscription_plans`, `user_subscriptions`, `notifications`, `email_logs`, `audit_logs` | V2: nhật ký email; V7–V8: tạo và tinh gọn gói VIP kèm chỉ mục quét hết hạn |

## 4.4. SƠ ĐỒ TUẦN TỰ CỦA LUỒNG CHÍNH

Hình 4.4 mô tả trình tự tương tác xuyên suốt bốn tầng cho luồng nghiệp vụ trọng tâm: ứng viên kích hoạt phân tích AI trước khi ứng tuyển, nộp hồ sơ, nhà tuyển dụng chuyển vòng kèm lịch phỏng vấn `.ics` và trao đổi thời gian thực qua WebSocket STOMP.

![Hình 4.4. Sơ đồ tuần tự luồng ứng tuyển tích hợp AI Matching, chuyển vòng ATS và nhắn tin WebSocket](./assets/diagrams/fig_4_4_sequence_apply_ai_ats.png)

*Hình 4.4. Sơ đồ tuần tự luồng ứng tuyển tích hợp AI Matching, chuyển vòng ATS và nhắn tin WebSocket*

Thiết kế luồng bảo đảm ba nguyên tắc: gửi email và sinh tệp `.ics` chạy bất đồng bộ qua `DomainEvents` và `TransactionalEmailListener` (`@Async`) để không chặn phản hồi HTTP; khi AI Engine tạm ngắt ở bước 3–4, `AiService` tự chuyển sang bộ chấm điểm dự phòng; và `StompAuthChannelInterceptor` kiểm tra JWT lúc `CONNECT` cùng quyền sở hữu `applicationId` lúc `SUBSCRIBE` để ngăn đọc trộm tin nhắn.

## 4.5. KIẾN TRÚC MÔ HÌNH AI VÀ XỬ LÝ CV TIẾNG VIỆT

Để khắc phục hạn chế của khớp từ khóa mà vẫn giữ độ trễ CPU thấp và giải thích được kết quả, đề tài thiết kế mô hình Dual-Tower Siamese Transformer kết hợp Cross-Interaction Fusion trong `transformer_model.py` (Hình 4.5).

![Hình 4.5. Kiến trúc mô hình học sâu TalentBridge-Transformer-BiEncoder v3.0](./assets/diagrams/fig_4_5_ai_model_architecture.png)

*Hình 4.5. Kiến trúc mô hình học sâu TalentBridge-Transformer-BiEncoder v3.0*

Mô hình kế thừa backbone paraphrase-multilingual-MiniLM-L12-v2 (12 tầng, chiều ẩn $d = 384$, tổng 118.111.652 tham số). Đề tài đóng băng 6 tầng đầu (Layer 0–5) để giữ ngữ nghĩa tổng quát Việt – Anh và mở khóa tinh chỉnh 6 tầng cuối cùng lớp Pooler (11.104.676 tham số huấn luyện, tốc độ học $2 \times 10^{-5}$ cho backbone và $3 \times 10^{-4}$ cho tầng hợp nhất, Mixed Precision FP16). Sau lớp Attention-Mask Mean Pooling và chuẩn hóa $L_2$, hệ thống thu được cặp vector biểu diễn $e_{\mathrm{CV}}, e_{\mathrm{JD}} \in \mathbb{R}^{384}$. Hai tháp chiếu `cv_proj` và `jd_proj` (gồm Linear 384 → 128, LayerNorm, GELU và ResidualSemanticBlock 128) tiếp tục ánh xạ hai vector này sang không gian ẩn chuyên biệt $u, v \in \mathbb{R}^{128}$. Tầng hợp nhất tương tác chéo (Cross-Interaction Fusion Head) ghép nối các thành phần tương tác vector, hai độ tương đồng cosine và sáu đặc trưng cấu trúc ATS $x_{\mathrm{struct}} \in \mathbb{R}^{6}$ (độ phủ kỹ năng bắt buộc, độ phủ kỹ năng ưu tiên, tỷ lệ thâm niên, độ lệch cấp bậc, tương đồng Jaccard và mật độ kỹ năng) thành vector đầu vào 520 chiều theo công thức (4.1):

$$z = [u;\; v;\; |u - v|;\; u \odot v;\; \cos(e_{\mathrm{CV}}, e_{\mathrm{JD}});\; \cos(u, v);\; x_{\mathrm{struct}}] \in \mathbb{R}^{520}$$

Vector $z$ đi qua chuỗi biến đổi Linear (520 → 256), ResidualSemanticBlock (256), Linear (256 → 96) và lớp đầu ra Linear (96 → 4) kết hợp hàm Sigmoid để dự đoán đồng thời bốn điểm số (Overall, Skill, Experience, Keyword) bằng hàm mất mát Multi-Task Huber Loss.

Ở tầng Backend (`AiService.java`), kết quả AI được kết hợp với bộ gợi ý việc làm theo bốn trụ cột theo công thức (4.2) — gồm kỹ năng (tối đa 45 điểm), chức danh (25 điểm), địa điểm (15 điểm) và kinh nghiệm (15 điểm):

$$S_{\mathrm{raw}} = S_{\mathrm{skills}} + S_{\mathrm{title}} + S_{\mathrm{location}} + S_{\mathrm{experience}}$$

Hệ thống áp dụng ba ngưỡng trần chống lạm phát điểm: khi độ phủ kỹ năng $r_{\mathrm{skill}} < 0{,}25$ điểm tối đa bị giới hạn ở 45% (khớp 0 kỹ năng không vượt quá 30%); khi lệch thâm niên từ 2 bậc trở lên điểm không vượt quá 52%; và với việc làm trực tiếp khác thành phố điểm không vượt quá 68%. Đối với tài liệu CV tiếng Việt, hệ thống dùng `PDFTextStripper.setSortByPosition(true)` để tách đúng cột PDF, đọc trực tiếp `word/document.xml` của tệp DOCX để giữ cấu trúc bảng, chuẩn hóa toàn bộ chuỗi sang Unicode NFC (`Normalizer.Form.NFC`) khắc phục dấu tách tổ hợp NFD từ Canva/macOS, và dùng biểu thức ranh giới từ xử lý chuẩn các kỹ năng có ký tự đặc thù như C++, C#, .NET.

## 4.6. SƠ ĐỒ TRIỂN KHAI

Hệ thống được đóng gói thành bốn container trong `docker-compose.yml` chạy trên mạng nội bộ Docker Bridge Network (Hình 4.6).

![Hình 4.6. Sơ đồ triển khai hệ thống bằng Docker Compose](./assets/diagrams/fig_4_6_deployment_docker.png)

*Hình 4.6. Sơ đồ triển khai hệ thống bằng Docker Compose*

Container `talentbridge-frontend` (`nginx:1.27-alpine`) phục vụ các tệp tĩnh của Vite và làm reverse proxy chuyển tiếp `/api/`, `/uploads/`, `/ws` sang `talentbridge-backend:8080`. Container `talentbridge-backend` đóng gói multi-stage (`maven:3.9` → `eclipse-temurin:22-jre`), chạy với user không đặc quyền `uid 1001`, giới hạn RAM `-XX:MaxRAMPercentage=75` và đợi `mysql` đạt trạng thái `healthy`. Dữ liệu và tệp tải lên được giữ bền vững qua hai named volume `mysql_data` và `backend_uploads`.

## 4.7. QUYẾT ĐỊNH THIẾT KẾ VÀ ĐÁNH ĐỔI

Bảng 4.2 tổng hợp các quyết định kiến trúc chính cùng phương án đã cân nhắc và đánh đổi chấp nhận.

**Bảng 4.2. Các quyết định thiết kế chính**

| Quyết định | Phương án đã cân nhắc | Lý do chọn | Đánh đổi chấp nhận |
| :--- | :--- | :--- | :--- |
| Modular Monolith (Spring Boot) kết hợp AI Microservice riêng (FastAPI) | Full Microservices hoặc nhúng AI trực tiếp trong Java | Giao dịch ATS đa bảng cần ACID gọn cho 1 sinh viên, trong khi học sâu PyTorch thuận lợi nhất trên Python | Phải mở rộng cùng lúc toàn bộ tiến trình JVM của tầng nghiệp vụ |
| Dùng Apache PDFBox sinh PDF phía server nhúng phông UTF-8 | Puppeteer/Chromium hoặc `window.print()` thuần | Tiết kiệm trên 400 MB RAM container, PDF đồng nhất mọi trình duyệt và chặn DoS ≤ 8 trang | Cần giữ đồng bộ bố cục giữa `CvA4Preview.tsx` và `CvPdfGeneratorService.java` |
| Dùng dấu `\|` phân tách giá trị lọc đa ngành nghề và quy mô | `@RequestParam List<String>` tách theo dấu phẩy mặc định | Tên ngành và quy mô thực tế chứa dấu phẩy (`Auditing, Tax & Advisory`, `1,000-5,000`) | Cần quy ước phân tách riêng giữa `api.ts` và `JobController.java` |
| Soạn CV trực tiếp trên A4 (WYSIWYG) và ngăn xếp Undo/Redo nội bộ | Biểu mẫu nhập liệu cột trái tách biệt | Giảm thao tác đảo mắt, xem ngay bố cục PDF thật và hỗ trợ `Ctrl+Z`/`Ctrl+Y` không cần thư viện nặng | Phải xử lý cẩn thận vùng chọn văn bản trên màn hình di động hẹp |
| Xoay vòng Refresh Token nguyên tử và giữ phiên khi mất mạng tạm thời | JWT đơn không Refresh hoặc xóa token ở mọi lỗi | Chặn tái sử dụng token bị đánh cắp nhưng không đăng xuất oan người dùng khi rớt mạng | Cần thêm truy vấn xác minh trên bảng `user_tokens` |
| Graceful Fallback về bộ phân tích kỹ năng Backend khi AI Engine tắt | Trả lỗi HTTP 503 khi dịch vụ AI không chạy | Đảm bảo 100% luồng ứng tuyển vẫn thông suốt dù dịch vụ học sâu bảo trì | Điểm dự phòng chỉ dựa trên kỹ năng có cấu trúc thay vì ngữ nghĩa Transformer |

## 4.8. ĐỐI CHIẾU THIẾT KẾ VỚI MÃ NGUỒN

Bảng 4.3 đối chiếu trực tiếp từng sơ đồ thiết kế ở Chương 4 với các thư mục và tệp mã nguồn thực tế trong repository.

**Bảng 4.3. Đối chiếu sơ đồ thiết kế với mã nguồn**

| Sơ đồ | Tệp hoặc thư mục tương ứng trong mã nguồn |
| :--- | :--- |
| Sơ đồ ngữ cảnh (Hình 4.1) | `frontend/src/lib/api.ts`, `backend/.../config/SecurityConfig.java`, `backend/.../service/EmailService.java`, `../talentbridge-ai-engine/main.py` |
| Sơ đồ thành phần (Hình 4.2) | `frontend/src/App.tsx`, `frontend/src/pages/**`, `backend/.../{controller,service,repository,security,realtime}/` |
| Sơ đồ ERD (Hình 4.3) | `backend/.../entity/*.java` (26 thực thể), `docs/phase-2-design/02_DATABASE_SCHEMA_DDL.sql`, `backend/src/main/resources/db/migration/V2..V8*.sql` |
| Sơ đồ tuần tự (Hình 4.4) | `backend/.../controller/{Ai,Application,Interview,Message}Controller.java`, `.../event/TransactionalEmailListener.java`, `.../realtime/StompAuthChannelInterceptor.java` |
| Kiến trúc mô hình AI (Hình 4.5) | `../talentbridge-ai-engine/{transformer_model.py,model_arch.py,train_transformer.py,main.py}`, `models/evaluation_metrics.json` |
| Sơ đồ triển khai (Hình 4.6) | `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`, `../talentbridge-ai-engine/Dockerfile` |

---

# CHƯƠNG 5. XÂY DỰNG SẢN PHẨM VÀ QUẢN LÝ CHẤT LƯỢNG MÃ NGUỒN

Chương này báo cáo kết quả xây dựng sản phẩm so với cam kết, minh họa các màn hình nghiệp vụ chính cùng cách xử lý trường hợp biên, quy ước mã nguồn, kết quả phân tích tĩnh và quét secret, quy trình làm việc với Git, cách kiểm soát việc sử dụng AI và danh mục nợ kỹ thuật.

## 5.1. KẾT QUẢ XÂY DỰNG SO VỚI CAM KẾT

Đến thời điểm hoàn thiện báo cáo (commit `598200d`), toàn bộ 12 nhóm chức năng cốt lõi (F-01 đến F-12), tương ứng 42/42 yêu cầu chức năng (100%), đã hoàn thiện và chạy trên dữ liệu MySQL 8.0 gồm 68 tài khoản (39 ứng viên, 28 thành viên doanh nghiệp, 1 quản trị viên), 22 doanh nghiệp xác minh, 88 tin đang mở, 61 đơn ứng tuyển, 27 lịch phỏng vấn, 43 đánh giá doanh nghiệp và 105 kỹ năng chuẩn. Quy mô mã nguồn đo trực tiếp gồm 274 tệp mã nguồn và kiểm thử (71.040 dòng mã cốt lõi): 169 tệp Java (22.497 LOC, 22 bộ điều khiển, 130 API, 31 dịch vụ, 26 thực thể JPA), 23 lớp kiểm thử Java (4.343 LOC), 74 tệp Frontend TS/TSX/CSS (41.798 LOC, 33 tuyến trang), 8 tệp Python AI Engine (2.402 LOC) và 7 bản di trú Flyway (3.330 LOC).

**Bảng 5.1. Trạng thái các nhóm chức năng cốt lõi đã cam kết**

| Mã | Nhóm chức năng (ánh xạ FR) | Trạng thái | Minh chứng |
| :---: | :--- | :---: | :--- |
| F-01 | Xác thực Email/BCrypt, Google OAuth2, JWT Refresh Rotation và RBAC (FR-01–FR-04) | Hoàn thành | AuthControllerTest (4), AuthServiceOAuthSecurityTest (6), SecurityRbacTest (10) |
| F-02 | Hồ sơ ứng viên, đa phiên bản CV và kiểm tra magic-byte (FR-05–FR-08) | Hoàn thành | SecurityHardeningRound2Test (6), Playwright Phase C |
| F-03 | Trình tạo CV trực tuyến WYSIWYG (8 mẫu VI/EN, Ctrl+Z, PDF UTF-8, AI Import) (FR-09) | Hoàn thành | CvBuilderAndPdfTest (4), Playwright Phase K (27/27) |
| F-04 | Tìm kiếm song ngữ, lọc đa kỹ năng AND/OR và bộ lọc nâng cao Live Facets (FR-10–FR-13) | Hoàn thành | MultiSkillSearchTest (2), JobServiceTest (9), Phase L (14/14), Phase N (29/29) |
| F-05 | Bóc tách CV tiếng Việt (PDF 2 cột/DOCX/NFC) và AI Matching có giải thích (FR-14–FR-18) | Hoàn thành | AiCvEdgeCaseParsingTest (5), AiRecommendationScoringTest (29), 4 AI unittests |
| F-06 | Bộ 4 công cụ nghề nghiệp: Lương Gross/Net, Offer, Lộ trình, Thuật toán (FR-19–FR-22) | Hoàn thành | Playwright Phase B, audit_wave27_tools, Hình 5.5 |
| F-07 | Quản lý vòng đời tin tuyển dụng, phễu ATS 5 vòng và chuyển vòng hàng loạt (FR-23–FR-28) | Hoàn thành | JobControllerTest (4), ApplicationControllerTest (1), Phase D và E |
| F-08 | Đội ngũ 3 cấp quyền, lời mời token, lịch phỏng vấn .ics và Scorecard (FR-29–FR-31) | Hoàn thành | BusinessWorkflowAuditTest (11), Playwright Phase F |
| F-09 | Nhắn tin thời gian thực STOMP WebSocket và chuông thông báo (FR-32–FR-33) | Hoàn thành | StompAuthChannelInterceptor, Playwright Phase F và verify_w51_final |
| F-10 | Kho ứng viên Talent Pool, thống kê phễu thật và xuất CSV UTF-8 BOM (FR-34–FR-36) | Hoàn thành | TalentPoolControllerTest (2), AnalyticsControllerTest (1), Export/CsvBuilder (7) |
| F-11 | Gói VIP (Cơ bản/VIP, Spotlight ≤ 10 tin, quét hết hạn) và đánh giá công ty (FR-37–FR-38) | Hoàn thành | SubscriptionServiceTest (7), CompanyReviewServiceTest (9), Phase J và M (33/33) |
| F-12 | Cổng Quản trị 6 trang: KPI/AI, RBAC, Kiểm duyệt, Kỹ năng, Audit/Email Logs (FR-39–FR-42) | Hoàn thành | AdminControllerTest (6), AdminServiceTest (5), Playwright Phase I |

## 5.2. GIAO DIỆN VÀ XỬ LÝ CÁC TRƯỜNG HỢP BIÊN

Giao diện tuân theo tài liệu hệ thiết kế `DESIGN.md` (nền giấy ấm ở chế độ Sáng, nền than ấm ở chế độ Tối, màu xanh rừng đậm đạt tương phản 7,39:1, màu đồng giới hạn riêng cho VIP và xếp hạng sao, phông chữ hỗ trợ đầy đủ dấu tiếng Việt). Toàn bộ ảnh màn hình dưới đây được chụp trực tiếp trên hệ thống chạy đủ bốn tầng.

### 5.2.1. Khám phá việc làm, lọc đa kỹ năng và phân tích AI

Trang chủ (Hình 5.1) cung cấp thanh tìm kiếm theo từ khóa và địa điểm, lối tắt lọc nhiều kỹ năng, lối vào nhanh trình tạo CV, nút đổi ngôn ngữ VI/EN, nút chuyển chế độ Sáng/Tối đồng bộ hiệu ứng chuyển cảnh ngày – đêm và số liệu trực tiếp từ cơ sở dữ liệu (88 việc làm đang mở, 22 doanh nghiệp xác thực).

![Hình 5.1. Trang chủ TalentBridge ở chế độ Sáng và chế độ Tối](./assets/screenshots/ui_01_02_hero_day_night.png)

*Hình 5.1. Trang chủ TalentBridge ở chế độ Sáng (a) và chế độ Tối (b)*

Trên trang Tìm việc (`/jobs`), ngăn lọc nâng cao ba cột (Hình 5.2) hỗ trợ chọn nhiều kỹ năng theo chế độ Khớp tất cả (AND) hoặc Khớp bất kỳ (OR) cùng bộ đếm thực Live Facets cho từng cấp bậc, hình thức làm việc, thành phố, khoảng lương, 22 ngành nghề, 6 quy mô công ty, tin gấp và tin VIP Nổi bật.

![Hình 5.2. Ngăn lọc tìm kiếm nâng cao đa tiêu chí và lọc nhiều kỹ năng AND/OR](./assets/screenshots/ui_03b_jobs_filter_drawer.png)

*Hình 5.2. Ngăn lọc tìm kiếm nâng cao đa tiêu chí và lọc nhiều kỹ năng (AND/OR)*

Ở bố cục Master-Detail hai cột (Hình 5.3), ứng viên đã đăng nhập xem được dải gợi ý phù hợp với CV cùng bảng giải thích chi tiết điểm khớp ngay trong khung xem việc làm (ví dụ 96% cho vị trí Java Spring Boot Software Engineer tại Viettel Solutions, liệt kê rõ 4/4 kỹ năng khớp gồm Java, Spring Boot, PostgreSQL, Redis và nhận xét cấp bậc).

![Hình 5.3. Bố cục tìm việc hai cột tích hợp gợi ý Hybrid AI và bảng giải thích điểm khớp](./assets/screenshots/ui_04_apply_ai_match.png)

*Hình 5.3. Bố cục tìm việc hai cột tích hợp gợi ý Hybrid AI và bảng giải thích điểm khớp*

### 5.2.2. Trình tạo CV trực tuyến WYSIWYG và bộ công cụ nghề nghiệp

Trình tạo CV (`/cv-builder`, Hình 5.4) tách riêng bảng tùy biến phông chữ, cỡ chữ, giãn dòng, bảng màu và bốn bố cục ở cột trái khỏi tờ giấy A4 chỉnh sửa trực tiếp ở cột phải. Mọi thao tác sửa nội dung và đổi thứ tự mục đều hỗ trợ hoàn tác `Ctrl+Z`/`Ctrl+Y`. Người dùng khách có thể thử và tải PDF tiếng Việt UTF-8 ngay mà không cần đăng ký trước.

![Hình 5.4. Trình tạo CV trực tuyến WYSIWYG chuẩn ATS với chỉnh sửa trực tiếp trên A4](./assets/screenshots/ui_05_cv_builder_wysiwyg.png)

*Hình 5.4. Trình tạo CV trực tuyến WYSIWYG với chỉnh sửa trực tiếp trên giấy A4*

Không gian `/tools` tích hợp bốn công cụ nghề nghiệp trên cùng giao diện. Hình 5.5 minh họa công cụ quy đổi lương Gross/Net áp dụng mức lương cơ sở 2.340.000 đồng theo Nghị định 73/2024/NĐ-CP [2] và biểu thuế thu nhập cá nhân 7 bậc (mức Gross 30.000.000 đồng Vùng I cho lương Net 25.222.500 đồng).

![Hình 5.5. Công cụ quy đổi lương Gross và Net theo quy định lao động Việt Nam](./assets/screenshots/ui_06_tools_salary.png)

*Hình 5.5. Công cụ quy đổi lương Gross/Net trên không gian công cụ nghề nghiệp*

### 5.2.3. Không gian tuyển dụng ATS, phân tích, Talent Pool, gói VIP và nhắn tin

Không gian doanh nghiệp gom tập trung các nghiệp vụ tuyển dụng hằng ngày:

- Màn hình quản lý ứng viên (`/employer/applicants`, Hình 5.6) cho phép lọc theo vòng, chuyển vòng hàng loạt kèm email biến động, xem CV trực tiếp, đặt lịch phỏng vấn gửi tệp `.ics`, ghi chú nội bộ và chấm Scorecard 4 tiêu chí.
- Trang thống kê (`/employer/analytics`, Hình 5.7) tính trực tiếp tổng hồ sơ, tỷ lệ tuyển, tỷ lệ vào phỏng vấn, thời gian tuyển trung bình và phễu chuyển đổi 5 vòng từ MySQL, hỗ trợ xuất CSV UTF-8 BOM.
- Kho ứng viên (`/employer/talent-pool`, Hình 5.8) hiển thị riêng nhóm hồ sơ VIP nổi bật ở đầu danh sách và tách bạch rõ ưu tiên hiển thị với điểm khớp chuyên môn; trang bảng giá (`/pricing`, Hình 5.9) trình bày gọn hai bậc Cơ bản và VIP theo chu kỳ Tháng, Quý và Năm.
- Khung nhắn tin ba cột (`/messages`, Hình 5.10) kết nối STOMP WebSocket kèm trạng thái trực tuyến, đếm tin chưa đọc và tóm tắt hồ sơ đơn ứng tuyển ở cột phải.

![Hình 5.6. Màn hình quản lý ứng viên ATS 5 vòng và chuyển vòng hàng loạt](./assets/screenshots/ui_07_employer_ats.png)

*Hình 5.6. Màn hình quản lý ứng viên ATS 5 vòng (`/employer/applicants`)*

![Hình 5.7. Bảng thống kê KPI và phễu chuyển đổi tuyển dụng 5 vòng](./assets/screenshots/ui_08_employer_analytics.png)

*Hình 5.7. Bảng thống kê và phễu chuyển đổi tuyển dụng (`/employer/analytics`)*

![Hình 5.8. Kho ứng viên Talent Pool với lọc đa kỹ năng và hồ sơ VIP nổi bật](./assets/screenshots/ui_14_talent_pool.png)

*Hình 5.8. Kho ứng viên Talent Pool (`/employer/talent-pool`)*

![Hình 5.9. Trang bảng giá gói dịch vụ VIP hai bậc cho ứng viên và doanh nghiệp](./assets/screenshots/ui_09_pricing_vip.png)

*Hình 5.9. Trang bảng giá gói dịch vụ VIP (`/pricing`)*

![Hình 5.10. Giao diện nhắn tin thời gian thực ba cột qua WebSocket STOMP](./assets/screenshots/ui_10_realtime_messages.png)

*Hình 5.10. Giao diện nhắn tin thời gian thực ba cột (`/messages`)*

### 5.2.4. Cổng quản trị nền tảng và hiển thị trên màn hình di động

Cổng Quản trị (`/admin`, Hình 5.11) gồm sáu trang: Tổng quan vận hành và sức khỏe AI Engine, Người dùng và phân quyền, Kiểm duyệt doanh nghiệp và tin đăng, Kiểm duyệt đánh giá công ty, Từ điển 105 kỹ năng và Nhật ký hệ thống (Audit và Email Logs). Trên màn hình di động 390×844 (Hình 5.12), cả 32 tuyến trang không phát sinh tràn ngang và hộp thông báo căn lề đối xứng.

![Hình 5.11. Cổng quản trị tổng quan vận hành và giám sát sức khỏe AI Matching](./assets/screenshots/ui_11_admin_dashboard.png)

*Hình 5.11. Cổng quản trị tổng quan vận hành và giám sát AI (`/admin`)*

![Hình 5.12. Hiển thị responsive trên màn hình di động 390 px không tràn ngang](./assets/screenshots/ui_13_mobile_390_composite.png)

*Hình 5.12. Hiển thị responsive trên màn hình di động 390×844 (0 px tràn ngang)*

### 5.2.5. Xử lý trường hợp biên và bảo vệ lỗi

Mọi danh sách và bảng quản trị đều có trạng thái rỗng kèm nút thao tác rõ ràng; ứng dụng bọc bằng `RouteErrorBoundary` tránh trắng trang khi có ngoại lệ và thay toàn bộ `window.confirm()` bằng hộp thoại `<ConfirmDialog>` có phím Escape. Khi mất mạng tạm thời (`status = 0`) hoặc máy chủ khởi động lại (`502`/`503`), `AuthContext` giữ phiên và thử lại, chỉ xóa token khi máy chủ trả `401`/`403`; khi Access Token hết hạn, `api.ts` tự xoay vòng Refresh Token. Nếu AI Engine tạm ngắt, `AiService` tự động chuyển về bộ chấm điểm kỹ năng cấu trúc trên Backend để không trả lỗi 500. Tờ CV A4 luôn khóa nền `#FFFFFF` cả ở chế độ Tối lẫn khi in ấn. Mọi đầu vào đều kiểm định bằng Jakarta Validation, kẹp `size ≤ 100`, kiểm tra magic-byte tệp tải lên và kiểm tra quyền sở hữu tài nguyên theo công ty/hội đồng.

## 5.3. TỔ CHỨC MÃ NGUỒN VÀ QUY ƯỚC LẬP TRÌNH

Mã nguồn được tổ chức theo mô-đun nghiệp vụ và ghi quy ước trong tệp `CONTRIBUTING.md` cùng `DESIGN.md`. Phần `backend/` dùng Google Java Style, chia thành các gói `common`, `config`, `controller`, `dto`, `entity`, `event`, `exception`, `realtime`, `repository`, `security` và `service`. Phần `frontend/` chia theo tính năng (`components/`, `context/`, `i18n/`, `lib/`, `pages/`, `realtime/`, `routes/`), đóng gói production với gói khởi chạy 165,03 kB (43,07 kB gzip) và tách riêng chunk `@stomp/stompjs`. Dịch vụ `talentbridge-ai-engine/` tách riêng mã suy luận (`main.py`), định nghĩa kiến trúc (`transformer_model.py`), huấn luyện (`train_transformer.py`) và kiểm thử (`tests/test_ai_engine.py`).

## 5.4. PHÂN TÍCH TĨNH VÀ QUÉT SECRET

Bảng 5.2 tổng hợp kết quả biên dịch, phân tích tĩnh, kiểm định giao diện và quét bảo mật trên phiên bản cuối ngày 23/12/2026 (chi tiết tại Phụ lục E).

**Bảng 5.2. Kết quả phân tích tĩnh và quét secret ở lần kiểm tra cuối**

| Metric | Công cụ | Ngưỡng cam kết | Kết quả đo | Ghi chú |
| :--- | :--- | :---: | :---: | :--- |
| Lỗi biên dịch Java và TypeScript | `mvn compile`, `tsc -b && vite build` | 0 lỗi | 0 lỗi | 1.927 module biên dịch sạch; entry 165,03 kB |
| Số lỗi lint trên 1.000 dòng mã | `npx oxlint src/` (116 luật / 73 tệp) | 0 lỗi | 0 lỗi (0/kLOC) | Còn 89 cảnh báo React Compiler, ghi ở Bảng 5.4 |
| Dấu hiệu lỗi giao diện AI-slop | `impeccable detect --json src` | [] (0 lỗi) | [] (0 lỗi) | 0 lỗi tương phản, 0 màu đồng rò rỉ ngoài VIP |
| Số secret lộ lọt trong Git | Quét toàn bộ `git ls-files` | 0 | 0 | Tệp `.env`, khóa OAuth và mật khẩu SMTP tách khỏi Git |
| Lỗ hổng thư viện Production | `npm audit --omit=dev` | 0 Critical | 0 Critical | 2 cảnh báo High ở `react-router 7.18.4` chỉ ảnh hưởng SSR, không tác động SPA |

## 5.5. QUY TRÌNH LÀM VIỆC VỚI GIT

Lịch sử Git của repository ghi nhận 204 commit từ ngày 25/09/2026 đến 21/12/2026, phân bổ trên 11/14 tuần ISO (78,6% số tuần có commit, trung bình 18,5 commit mỗi tuần hoạt động). Vì làm việc cá nhân, thay đổi được tổ chức theo từng đơn vị chức năng hoặc bản vá nhỏ trên nhánh `main` theo chuẩn Conventional Commits (`feat`, `fix`, `style`, `refactor`, `test`, `docs`, `perf`, `chore`), đạt tỷ lệ tuân thủ trên 95%. Trước mỗi lần đẩy mã cho phân hệ mới, các kiểm thử biên dịch, unit test, lint và Playwright đều được chạy xác minh cục bộ.

## 5.6. SỬ DỤNG VÀ KIỂM SOÁT LLM/AGENTIC AI

Trong quá trình phát triển, sinh viên có dùng trợ lý lập trình Google Antigravity (mô hình Gemini) để sinh khung mã mẫu, gợi ý test case, hỗ trợ gỡ lỗi cấu hình và rà soát tài liệu. Sinh viên trực tiếp quyết định kiến trúc, rà soát bảo mật, đánh giá UX/UI và kiểm chứng từng đoạn mã trước khi commit theo bốn bước: không đưa khóa bí mật hoặc dữ liệu cá nhân thật vào prompt; đối chiếu API với tài liệu chính thức; kiểm tra checklist bảo mật Fail-Closed và ràng buộc dữ liệu; chạy kiểm thử tự động và kiểm tra trực tiếp trên trình duyệt.

Bảng 5.3 nêu tám lỗi thực tế do mã AI sinh ra mà sinh viên phát hiện và sửa kèm mã commit đối chiếu; nhật ký đầy đủ đặt tại Phụ lục B.

**Bảng 5.3. Các lỗi từ đầu ra AI đã phát hiện và sửa**

| STT | Lỗi hoặc ảo giác của AI | Cách phát hiện | Nguyên nhân gốc | Commit sửa |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Khóa ngoại `recruiter_id` bảng `jobs` trỏ nhầm `user_id` thay vì `recruiter_profiles.id` | Chạy kiểm thử tích hợp đăng tin gặp lỗi ràng buộc SQL | Nhầm khóa chính `users` với bảng hồ sơ `recruiter_profiles` | `1734549` |
| 2 | Tạo kỹ năng mới gây lỗi `Data truncated for column 'category'` và thiếu cờ `is_active` | Chạy luồng đăng tin có kỹ năng mới và đối chiếu DDL | Prompt thiếu danh sách giá trị ENUM chính xác của cột `category` | `6e14224` |
| 3 | Bóc tách CV trộn dữ liệu hồ sơ demo vào tệp PDF tải lên và chấm lệch kinh nghiệm Fresher | Tải thử CV cá nhân thật để kiểm tra điểm khớp | Mã fallback lấy hồ sơ đang đăng nhập thay vì cô lập văn bản tệp tải lên | `b75f0d4`, `8103e9a` |
| 4 | Tìm kiếm khớp chuỗi con làm `JavaScript` khớp `Java`, `HRM` khớp `HR` và từ đồng nghĩa làm lệch lọc ngành | Kiểm thử trên dữ liệu đa ngành với từ khóa ngắn | Regex thiếu ranh giới từ và mở rộng từ đồng nghĩa quá rộng | `35ce219`, `9b72be3` |
| 5 | Bật sẵn chế độ OAuth2 sandbox theo email không kiểm chứng token và mở công khai endpoint cấu hình | Rà soát theo checklist bảo mật OWASP | Mã mẫu demo thiếu tư duy mặc định đóng (Fail-Closed) | `89e756b` |
| 6 | Không xử lý dấu tổ hợp Unicode NFD từ Canva, đảo cột PDF 2 cột và lệch múi giờ `NOW()` so với UTC | Thử CV PDF 2 cột tiếng Việt và kiểm tra nhãn thời gian đăng | Thiếu `setSortByPosition(true)`, thiếu `Normalizer.Form.NFC` và dùng giờ cục bộ | `9b72be3` |
| 7 | Xóa phiên đăng nhập khi mất mạng tạm thời, sai kiểu `BIGINT` ở Flyway V7 (`Error 3780`) và cắt sai ngành chứa dấu phẩy | Gặp đăng xuất khi khởi động lại Backend và thử lọc ngành có dấu phẩy | Không tách lỗi mạng (`status 0`) với `401`/`403` và dùng tách dấu phẩy mặc định | `b097585`, `26ac0c3`, `c9ddeea` |
| 8 | Giao diện ban đầu nhiều thẻ lồng nhau, chữ mờ < 4,5:1, bảng Admin tràn ở 1280 px và modal phỏng vấn bị cắt nút lưu | Kiểm tra ảnh chụp Playwright trên 390 px, 1024 px, 1280 px và `impeccable detect` | Mã sinh tự động theo mẫu chung thiếu kiểm tra chiều cao viewport thực tế | `375d296`, `0ebcd9e`, `80d3d44`, `598200d` |

## 5.7. TÀI LIỆU KỸ THUẬT VÀ NỢ KỸ THUẬT

Dự án có đầy đủ `README.md`, `CONTRIBUTING.md`, `DESIGN.md`, bộ hồ sơ thiết kế trong `docs/` và tài liệu API tương tác OpenAPI 3.0 / Swagger UI tại `/swagger-ui/index.html` (Hình 5.13) cho toàn bộ 130 điểm cuối.

![Hình 5.13. Tài liệu API tương tác OpenAPI 3.0 và Swagger UI của Backend](./assets/screenshots/ui_12_swagger_openapi.png)

*Hình 5.13. Tài liệu API tự sinh OpenAPI 3.0 / Swagger UI*

Bảng 5.4 ghi nhận thẳng thắn năm hạng mục nợ kỹ thuật hiện tồn và hướng xử lý dự kiến.

**Bảng 5.4. Danh mục nợ kỹ thuật**

| STT | Hạng mục nợ kỹ thuật | Mức ảnh hưởng | Kế hoạch xử lý |
| :---: | :--- | :---: | :--- |
| 1 | `react-router-dom 7.18.4` còn 2 cảnh báo SSR-only trên `npm audit` | Thấp | Nâng lên `7.18.5+` và chạy lại toàn bộ 15 bộ Playwright E2E |
| 2 | Còn 89 cảnh báo `oxlint` dạng `set-state-in-effect` và `only-export-components` | Thấp | Chuyển việc tải dữ liệu sang TanStack Query và tách hàm phụ trợ ra tệp riêng |
| 3 | Một số lớp dịch vụ lớn (`CvBuilderService`, `CompanyServiceImpl`) có độ phủ JaCoCo thấp do chủ yếu kiểm thử ở tầng E2E | Trung bình | Bổ sung unit test JUnit 5 cho các nhánh biên để nâng độ phủ Backend vượt 65% |
| 4 | Chưa có Redis cache cho Live Facets và chưa tự động chạy kiểm thử tải k6 trong CI | Trung bình | Thêm Redis TTL 60 giây và bổ sung chặng kiểm thử tải vào `.github/workflows/ci-cd.yml` |
| 5 | Thanh toán VIP chạy ở chế độ mô phỏng và bộ đọc CV chưa hỗ trợ ảnh quét OCR | Trung bình | Tích hợp cổng VNPay/MoMo có webhook HMAC và bổ sung nhánh OCR trong AI Engine |

---

# CHƯƠNG 6. KIỂM THỬ PHẦN MỀM

Chương này trình bày kế hoạch kiểm thử, năm tầng kiểm thử tự động đã triển khai, ma trận truy vết từ tiêu chí chấp nhận sang test case, kết quả chạy kiểm thử thực tế, đánh giá định lượng mô hình AI và quản lý defect. Hồ sơ chi tiết đặt ở Phụ lục F.

## 6.1. KẾ HOẠCH KIỂM THỬ

Phạm vi kiểm thử bao gồm toàn bộ 12 nhóm chức năng (42 FR), 10 yêu cầu phi chức năng và mô hình học sâu AI trên ba môi trường: môi trường đơn vị cô lập (Mockito, MockMvc, Python TestClient), môi trường tích hợp bốn tầng cục bộ (MySQL 8.0, AI Engine, Spring Boot, Vite) và trình duyệt Chromium thật (Playwright ở các kích thước 1280×800, 1024×768 và 390×844 trên cả hai giao diện Sáng/Tối và song ngữ VI–EN).

Tiêu chí bắt đầu yêu cầu mã nguồn biên dịch sạch, Flyway chạy xong V1–V8 và dữ liệu mẫu sẵn sàng. Tiêu chí kết thúc yêu cầu 100% ca kiểm thử tự động đạt PASS, 0 defect mức Critical/Blocker và đạt đầy đủ ngưỡng độ phủ cùng chất lượng AI đã cam kết.

## 6.2. CÁC TẦNG KIỂM THỬ

Hệ thống triển khai năm tầng kiểm thử tự động và một tầng kiểm thử chấp nhận thủ công (Bảng 6.1). Tổng cộng có 142 ca JUnit 5/MockMvc trên 23 lớp Java, 4 ca AI Engine unittest, 15 bộ Playwright E2E (hơn 280 điểm xác nhận), 16 ca kiểm tra bảo mật/trực quan và đánh giá AI trên 1.497 mẫu độc lập.

**Bảng 6.1. Các tầng kiểm thử đã triển khai**

| Tầng kiểm thử | Công cụ | Quy mô thực tế | Tự động hóa | Trọng tâm |
| :--- | :--- | :--- | :---: | :--- |
| Unit Test | JUnit 5, Mockito, Python unittest | 104 ca Backend (12 lớp) + 4 ca AI Engine | 100% | Gợi ý 4 trụ cột, bóc tách CV NFD/2 cột, lọc đa kỹ năng, sinh PDF, VIP, CSV |
| Integration và RBAC | Spring Boot Test, MockMvc | 38 ca Backend (11 lớp controller/security) | 100% | Phân quyền Fail-Closed (401/403), OAuth2, CRUD ATS, Talent Pool, Admin |
| API và Bảo mật | Node/Playwright API, Python bench | 4 ca tấn công biên + 7 endpoint đo độ trễ | 100% | Giả magic-byte, URL `javascript:`, `size=9999`, quá tải CV, đo độ trễ p50/avg |
| E2E / UI và Responsive | Playwright 1.63 (Chromium) | 15 bộ E2E (> 280 assertions) + quét 32 tuyến | 100% | Luồng Ứng viên – AI – ATS – Chat – Admin, CV Ctrl+Z, 0 px tràn Mobile, EN sạch |
| Phi chức năng và AI | Playwright Timing, PyTorch Eval, oxlint | 4 tuyến đo FCP + 1.497 cặp test AI + quét tĩnh | 100% | Tốc độ tải trang, MAE/RMSE/r/ρ/F1 đối chứng 4 mô hình, 0 lỗi lint/secret |
| Thủ công / UAT | Kịch bản 5 tác vụ và phiếu SUS | 12 người dùng × 5 tác vụ × 2 vòng (120 lượt) | 0% | Khả năng tự làm quen, thời gian thao tác và điểm SUS (Chương 8) |

## 6.3. TRUY VẾT TEST CASE VỚI ACCEPTANCE CRITERIA

Bảng 6.2 truy vết trực tiếp từ 14 user story ở Bảng 3.2 tới các lớp kiểm thử tự động trong mã nguồn, bao phủ cả ca dương, ca âm và ca biên.

**Bảng 6.2. Ma trận truy vết Acceptance Criteria với test case**

| Mã US | Acceptance Criteria | Test Backend / AI Engine | Test E2E Playwright | Ca âm và ca biên đã phủ |
| :---: | :--- | :--- | :--- | :--- |
| US-01 | AC-01.1, AC-01.2 | AuthControllerTest, AuthServiceOAuthSecurityTest, SecurityRbacTest | test_phase_b_public, test_real_backend_flow | Token hết hạn, tái sử dụng Refresh Token, tắt OAuth sandbox, sai vai trò 403 |
| US-02 | AC-02.1, AC-02.2 | CvBuilderAndPdfTest, SecurityHardeningRound2Test | test_phase_k_cv_builder (27), verify_w51_final | Khách tải PDF, payload > 20 dòng mục (400), trần 8 trang PDF, A4 trắng ở Dark Mode |
| US-03 | AC-03.1, AC-03.2 | MultiSkillSearchTest, JobServiceTest, JobControllerTest | test_phase_l_multi_skill (14), test_phase_n_advanced_search (29) | Java không khớp JavaScript, ngành có dấu phẩy qua `\|`, kẹp `size=9999` về 100 |
| US-04 | AC-04.1, AC-04.2 | AiCvEdgeCaseParsingTest, AiControllerTest, test_ai_engine.py | test_phase_g_ai_and_analytics, capture_round2_audit | PDF 2 cột, DOCX bảng, Unicode NFD, tệp HTML đổi đuôi `.pdf` (400), input âm AI (422) |
| US-05 | AC-05.1 | AiRecommendationScoringTest (29), AiServiceCityDetectionTest (7) | test_phase_h_talent_pool_and_recommendations | Lệch thâm niên ≥ 2 bậc (≤ 52%), khác thành phố onsite (≤ 68%), địa chỉ ưu tiên trường học |
| US-06 | AC-06.1 | Tính toán xác định phía client | test_phase_b_public, audit_wave27_tools | Ô lương rỗng, lương vượt trần BHXH/BHYT/BHTN, tab cuộn trên di động |
| US-07 | AC-07.1 | ApplicationControllerTest, BusinessWorkflowAuditTest | test_phase_d_employer, test_phase_e_full_flow | Nộp trùng đơn, tin hết hạn, tự ứng tuyển công ty mình, chuyển quá 100 đơn |
| US-08 | AC-08.1 | BusinessWorkflowAuditTest | test_phase_f_enterprise_flow, verify_w51_final | Panelist khác công ty bị chặn, modal lịch PV không cắt nút ở 1280×720 |
| US-09 | AC-09.1 | SecurityRbacTest, BusinessWorkflowAuditTest | test_phase_f_enterprise_flow | INTERVIEWER bị 403 ngoài phạm vi, chặn xóa ADMIN cuối cùng |
| US-10 | AC-10.1 | SecurityRbacTest | test_phase_f_enterprise_flow, verify_w51_final | Chặn SUBSCRIBE STOMP chéo đơn, hiển thị khung tin nhắn 1024 px và chuông 390 px |
| US-11 | AC-11.1, AC-11.2 | TalentPool/Analytics/ExportControllerTest, CsvBuilderTest | test_phase_g, test_phase_h | Ứng viên PRIVATE ẩn khỏi Talent Pool, vô hiệu hóa công thức CSV độc hại |
| US-12 | AC-12.1 | SubscriptionServiceTest (7) | test_phase_m_vip_plan (33) | Mua chéo vai trò (400), gói PRO đã ẩn (404), quá 10 tin Spotlight, quét hết hạn |
| US-13 | AC-13.1, AC-13.2 | CompanyReviewServiceTest (9) | test_phase_j_week11 | Chưa nộp đơn bị 403, chặn xóa đánh giá bị Admin ẩn, sao ngoài 1..5 (400) |
| US-14 | AC-14.1 | AdminControllerTest (6), AdminServiceTest (5) | test_phase_i_admin_governance, audit_admin_1280 | Vai trò thường gọi `/api/v1/admin/**` bị 403, 6/6 bảng Admin không cắt ở 1280 px |

## 6.4. KẾT QUẢ KIỂM THỬ VÀ ĐÁNH GIÁ MÔ HÌNH AI

### 6.4.1. Kết quả kiểm thử tự động và độ phủ mã nguồn

Toàn bộ bộ kiểm thử được chạy lại trên mã nguồn cuối ngày 23/12/2026. Kết quả đối chiếu cam kết nằm ở Bảng 6.3 và chi tiết độ phủ JaCoCo theo từng mô-đun ở Bảng 6.4.

**Bảng 6.3. Kết quả kiểm thử so với cam kết**

| Chỉ số | Cam kết | Kết quả đo thực tế | Đánh giá |
| :--- | :---: | :--- | :---: |
| JUnit 5 và MockMvc Backend (23 lớp) | 100% PASS | 142/142 PASS (0 lỗi, 0 bỏ qua, 01:29 phút) | Đạt |
| Python AI Engine (`test_ai_engine.py`) | 100% PASS | 4/4 PASS (12,18 s, nạp đủ 199/199 tensor) | Đạt |
| Playwright E2E trên Chromium thật | 100% PASS | 15/15 bộ PASS (> 280 assertions) và 16/16 ca bảo mật/UX | Đạt |
| Độ phủ dòng lệnh Backend (JaCoCo 0.8.12) | BE ≥ 40%; lõi ≥ 60% | Toàn BE 41,85% Line (3.742/8.942), 42,68% Instr; lõi 61,1%–100% | Đạt |
| Độ phủ AI Engine và tuyến trang FE | AI ≥ 70%; FE 100% | `main.py` đạt 75,4% (138/183); Frontend 32/32 tuyến (100%) | Đạt |
| Defect mức Critical / Blocker tồn đọng | 0 | 0 Critical, 0 Blocker | Đạt |

**Bảng 6.4. Độ phủ dòng lệnh JaCoCo (0.8.12) trên các mô-đun trọng tâm**

| Lớp / Thành phần Backend | Dòng đã phủ / Tổng | Tỷ lệ Line (%) | Vai trò bảo vệ |
| :--- | :---: | :---: | :--- |
| `config.SecurityConfig` và `OpenApiConfig` | 34/34 và 35/35 | 100,0% | Phân quyền Fail-Closed, CORS và OpenAPI |
| `common.CsvBuilder` | 38/40 | 95,0% | Xuất CSV UTF-8 BOM và chống Formula Injection |
| `service.CvPdfGeneratorService` (+ `PdfCursor`) | 308/353 (118/144) | 87,3% (81,9%) | Sinh PDF CV tiếng Việt UTF-8 và trần trang |
| `service.CompanyReviewService` | 182/218 | 83,5% | Đánh giá xác thực 1 lần/công ty và kiểm duyệt |
| `service.AnalyticsService` | 144/184 | 78,3% | Thống kê KPI và phễu chuyển đổi 5 vòng thật |
| `service.TalentPoolService` | 138/179 | 77,1% | Lọc đa kỹ năng ứng viên công khai và VIP |
| `controller.AiController` | 18/26 | 69,2% | Cổng REST cho Parse CV, Match và Cover Letter |
| `service.SubscriptionService` | 273/447 | 61,1% | Nâng cấp VIP, khóa quota Spotlight và quét hết hạn |
| `service.AiService` | 895/1.523 | 58,8% | Gợi ý 4 trụ cột, đọc CV 2 cột/NFC và fallback |
| `service.impl.ApplicationServiceImpl` | 224/409 | 54,8% | Nộp đơn, chuyển vòng hàng loạt và quy tắc BR |

### 6.4.2. Kết quả đo tốc độ tải trang và độ trễ API thực tế

Bảng 6.5 ghi lại kết quả đo trực tiếp ngày 23/12/2026 trên hệ thống chạy đủ bốn tầng (Playwright trung bình 3 phiên cho tốc độ trang; IPv4 5 lượt sau warmup cho API).

**Bảng 6.5. Thời gian tải trang chính và độ trễ API thực tế**

| Hạng mục | Tuyến / Endpoint | Ngưỡng cam kết | Kết quả đo thực tế | Đánh giá |
| :--- | :--- | :---: | :--- | :---: |
| Trang chủ | `/` (Chromium 1280×800) | FCP < 1,5 s; Full < 2,5 s | FCP = 912 ms, Load = 563 ms, Full = 1,99 s | Đạt |
| Trang Tìm việc | `/jobs` | FCP < 1,5 s; Full < 3,0 s | FCP = 797 ms, Load = 625 ms, Full = 2,08 s | Đạt |
| Danh bạ công ty | `/companies` | FCP < 1,5 s; Full < 3,0 s | FCP = 820 ms, Load = 649 ms, Full = 2,18 s | Đạt |
| Trình tạo CV | `/cv-builder` | FCP < 1,5 s; Full < 3,0 s | FCP = 1.088 ms, Load = 915 ms, Full = 2,22 s | Đạt |
| API Danh sách việc | `GET /api/v1/jobs?size=15` | < 200 ms | Avg = 21,7 ms (p50 = 17,2 ms, max = 43,0 ms) | Đạt |
| API Lọc đa kỹ năng | `GET /api/v1/jobs?skills=Java,Docker&skillMatchMode=ALL` | < 200 ms | Avg = 18,6 ms (p50 = 12,2 ms, max = 31,4 ms) | Đạt |
| API Facets / Công ty / Kỹ năng | `/jobs/filter-options`, `/companies`, `/skills` | < 150 ms | 31,1 ms; 30,7 ms; 19,7 ms | Đạt |
| API Suy luận AI | `POST /api/v1/ai-engine/predict` (CPU) | < 300 ms | Avg = 54,2 ms (p50 = 51,7 ms; model = 32,82 ms) | Đạt |

### 6.4.3. Đánh giá định lượng mô hình AI trên tập kiểm thử độc lập

Mô hình `TalentBridge-Transformer-BiEncoder v3.0` được huấn luyện trên 9.977 cặp CV–JD (7.977 cặp thực tế từ HuggingFace `cnamuangtoun/resume-job-description-fit` và 2.000 cặp song ngữ Việt – Anh đa ngành có mẫu khó), chia phân tầng 70% huấn luyện (6.983 cặp), 15% kiểm định (1.497 cặp) và 15% kiểm thử độc lập (1.497 cặp). Qua 6 epoch (451,1 giây trên GPU), Train Huber Loss giảm từ 0,01315 xuống 0,00619 và Validation MAE giảm từ 17,45 xuống 10,91. Bảng 6.6 và Hình 6.1 so sánh kết quả của bốn phương pháp trên tập kiểm thử độc lập.

**Bảng 6.6. Đối chứng 4 phương pháp AI trên tập kiểm thử độc lập (n = 1.497)**

| Phương pháp / Mô hình | Tham số | MAE ↓ | RMSE ↓ | Pearson r ↑ | Spearman ρ ↑ | Accuracy ↑ | Macro F1 ↑ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Baseline 1: Đếm từ khóa (Lexical) | Rule-based | 20,08 | 25,59 | 0,2984 | 0,2166 | 51,97% | 38,06% |
| Baseline 2: TF-IDF Cosine | Unsupervised | 19,36 | 25,55 | 0,3565 | 0,3326 | 53,44% | 38,31% |
| Baseline 3: Zero-Shot MiniLM-L12-v2 | 118,11M (đóng băng) | 19,79 | 22,75 | 0,3374 | 0,3114 | 41,75% | 39,10% |
| Đề xuất: Bi-Encoder v3.0 (Fine-tuned) | 118,11M (11,10M tinh chỉnh) | 10,82 | 17,34 | 0,7150 | 0,7177 | 71,88% | 69,52% |

![Hình 6.1. Quá trình hội tụ huấn luyện và đối chứng 4 phương pháp AI trên tập test](./assets/diagrams/fig_6_1_ai_benchmark_and_curves.png)

*Hình 6.1. Quá trình hội tụ huấn luyện (a) và đối chứng 4 phương pháp AI trên tập test n = 1.497 (b)*

So với Zero-Shot chưa tinh chỉnh, mô hình đề xuất tăng 30,42 điểm phần trăm Macro F1 (39,10% lên 69,52%), tăng 30,13 điểm phần trăm Accuracy, giảm 45,3% sai số MAE (19,79 xuống 10,82) và tăng hơn gấp đôi tương quan xếp hạng Spearman ρ (0,3114 lên 0,7177).

## 6.5. QUẢN LÝ DEFECT

Mọi lỗi phát hiện trong kiểm thử được phân loại theo ba mức Critical, Major, Minor và gắn commit sửa kèm regression test. Trong 15 tuần, hệ thống ghi nhận và đóng 42 nhóm lỗi gồm 4 lỗi Critical/Security (mở OAuth sandbox `89e756b`, upload giả mạo/XSS/CSV `b097585`, khóa ngoại `1734549`, xóa token khi mất mạng), 12 lỗi Major/Functional (khớp chuỗi con `35ce219`, CV 2 cột/NFD và múi giờ UTC `9b72be3`, lọc ngành có dấu phẩy `26ac0c3`, lưu `email_logs` `6749c5e`) và 26 lỗi Minor/UI-UX (tràn bảng Admin 1280 px, tràn Mobile 390 px, cắt nút modal `598200d`, tương phản WCAG AA `0ebcd9e`, nền in CV Dark Mode `375d296`). Toàn bộ lỗi Critical và Major đã được đóng trước khi kết thúc báo cáo.

---

# CHƯƠNG 7. TRIỂN KHAI CI/CD VÀ VẬN HÀNH

Chương này trình bày cấu trúc pipeline CI/CD sáu chặng, số liệu vận hành và đóng gói Docker Compose, cách quản lý secret, phiên bản, rollback và giám sát sau triển khai. Cấu hình đầy đủ nằm trong `.github/workflows/ci-cd.yml` và `docker-compose.yml` (tóm tắt ở Phụ lục G).

## 7.1. PIPELINE CI/CD

Pipeline CI/CD gồm sáu chặng nối tiếp trong tệp `.github/workflows/ci-cd.yml` (Hình 7.1), kích hoạt tự động khi có sự kiện `push` hoặc `pull_request` vào nhánh `main`. Bảng 7.1 nêu công cụ và điều kiện qua chặng của từng bước.

![Hình 7.1. Các chặng của pipeline CI/CD của hệ thống TalentBridge](./assets/diagrams/fig_7_1_cicd_pipeline.png)

*Hình 7.1. Các chặng của pipeline CI/CD của hệ thống TalentBridge*

**Bảng 7.1. Các chặng của pipeline CI/CD**

| STT | Chặng | Công cụ | Điều kiện qua chặng |
| :---: | :--- | :--- | :--- |
| 1 | Build | Maven 3.9 (JDK 22), Node 22 + Vite 8 (`tsc -b && vite build`) | 0 lỗi biên dịch ở cả Backend và Frontend |
| 2 | Lint và phân tích tĩnh | `npx oxlint src/` (116 luật), `impeccable detect` (cục bộ) | 0 lỗi lint trên 73 tệp mã nguồn Frontend |
| 3 | Kiểm thử và độ phủ | JUnit 5 + JaCoCo 0.8.12 (kèm dịch vụ `mysql:8.0`), unittest, Playwright | 100% bài kiểm thử đạt PASS và xuất báo cáo JaCoCo |
| 4 | Quét bảo mật | `gitleaks/gitleaks-action@v2`, `npm audit --omit=dev --audit-level=critical` | 0 secret lộ trong Git; 0 lỗ hổng Critical ở gói production |
| 5 | Đóng gói Docker | `docker compose config -q`, `docker build` cho backend và frontend | Cấu hình hợp lệ và đóng gói xong image gắn tag theo `github.sha` |
| 6 | Triển khai và kiểm tra | SSH deploy (bật qua `vars.STAGING_ENABLED`), HTTP Healthchecks | Cả 3 endpoint sức khỏe trả HTTP 200 trong 120 giây; thất bại thì rollback |

## 7.2. SỐ LIỆU VẬN HÀNH PIPELINE VÀ MÔI TRƯỜNG DEMO

Trong phạm vi tiểu luận không duy trì máy chủ cloud trả phí dài hạn, các chặng kiểm định được thực thi thường xuyên ở môi trường cục bộ qua 51 đợt nâng cấp giao diện và kiểm thử tích hợp bốn tầng; chặng triển khai Staging trong GitHub Actions sẵn sàng kích hoạt ngay khi nối máy chủ công khai. Bảng 7.2 tổng hợp số liệu vận hành đo được.

**Bảng 7.2. Số liệu vận hành pipeline và môi trường demo**

| Metric | Mục tiêu | Kết quả đo thực tế | Nguồn minh chứng |
| :--- | :---: | :--- | :--- |
| Số chặng của pipeline CI/CD | ≥ 6 chặng | 6 chặng đầy đủ | `.github/workflows/ci-cd.yml` |
| Số dịch vụ đóng gói Docker Compose | 4 container | 4/4 container có `HEALTHCHECK` tự động | `docker-compose.yml` |
| Tỷ lệ vượt cổng kiểm định cục bộ | ≥ 90% | 100% qua 51 mốc giao diện và 142/142 JUnit 5 | Nhật ký Waves 1–51 |
| Thời gian từ commit đến sẵn sàng bản chạy | ≤ 15 phút | Khoảng 3–4 phút (FE build 10,5 s, BE test 89 s) | Đo thực tế khi kiểm định |
| Thời gian hoạt động liên tục môi trường demo | Uptime ≥ 99% | 100% không treo (AI 37,81 h; BE 21,66 h; FE 21,58 h) | Bản cam kết metric |

## 7.3. QUẢN LÝ SECRET, PHIÊN BẢN VÀ ROLLBACK

Các khóa nhạy cảm (`DB_PASSWORD`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, khóa Mail Relay) không lưu vào Git mà đặt trong tệp `.env` cục bộ (nằm trong `.gitignore`, có tệp mẫu `.env.example`) hoặc nạp từ GitHub Actions Secrets khi chạy trên hạ tầng từ xa.

Phiên bản lược đồ cơ sở dữ liệu được khóa tăng dần bằng Flyway (V1–V8) theo nguyên tắc chỉ bổ sung an toàn để không làm hỏng phiên bản cũ khi hoàn nguyên. Mỗi image Docker được gắn tag theo mã commit ngắn (`github.sha`) và Semantic Versioning (`1.0.0`). Khi kiểm tra sức khỏe sau triển khai thất bại quá 120 giây, chặng 6 tự động khởi chạy lại tag image ổn định trước đó mà vẫn giữ nguyên hai volume dữ liệu `mysql_data` và `backend_uploads`.

## 7.4. GIÁM SÁT SAU TRIỂN KHAI

Hệ thống theo dõi tình trạng vận hành qua bốn lớp: `HEALTHCHECK` ở từng container kết hợp `restart: unless-stopped` (`mysqladmin ping` mỗi 10 s, AI Engine `/health` mỗi 20 s, Backend `/api/v1/jobs?page=0&size=1` và Frontend `/` mỗi 15 s); bảng giám sát sức khỏe AI và hàng đợi kiểm duyệt trực tiếp trên `/admin`; hai bảng nhật ký bền vững `audit_logs` và `email_logs` giúp tra cứu lỗi nghiệp vụ/email theo thời gian thực; cùng `RouteErrorBoundary` và cơ chế fallback AI nhằm tránh gián đoạn dịch vụ trước người dùng.

---

# CHƯƠNG 8. THỰC NGHIỆM VỚI NGƯỜI DÙNG VÀ CẢI TIẾN

Chương này báo cáo thiết kế thực nghiệm trên 12 người dùng mục tiêu, các vấn đề phát hiện ở vòng 1, những cải tiến đã triển khai và so sánh định lượng ở vòng 2. Danh sách người tham gia ẩn danh và phiếu SUS đặt ở Phụ lục H.

## 8.1. THIẾT KẾ THỰC NGHIỆM

Đợt thực nghiệm thí điểm có 12 người tham gia thuộc đúng ba nhóm đối tượng mục tiêu, không ai là tác giả đề tài và danh tính được ẩn danh theo mã U01–U12: 7 ứng viên (sinh viên năm ba, năm tư và nhân sự Fresher/Junior), 3 chuyên viên tuyển dụng (HR) và 2 kỹ sư trưởng tham gia phỏng vấn chuyên môn.

Mỗi người thực hiện 5 tác vụ viết sẵn phù hợp vai trò (60 lượt tác vụ mỗi vòng) trên hệ thống chạy thật: đăng nhập và đổi ngôn ngữ; tạo, sửa và xuất PDF một bản CV (ứng viên) hoặc đăng tin tuyển dụng (HR); lọc đa kỹ năng kèm xem bảng giải thích AI (ứng viên) hoặc duyệt và chuyển vòng ứng viên (HR); nộp đơn và quy đổi lương Gross/Net (ứng viên) hoặc đặt lịch phỏng vấn `.ics` và chấm Scorecard (HR/Hội đồng); cuối cùng là trao đổi tin nhắn và kiểm tra thông báo trên máy tính và điện thoại. Sau khi làm xong, mỗi người điền phiếu SUS gồm 10 câu [3], [4]. Song song đó, bộ kịch bản Playwright đo tỷ lệ tuyến trang không tràn ngang ở 390 px và tỷ lệ đạt độ tương phản WCAG AA.

## 8.2. KẾT QUẢ VÒNG 1 VÀ CÁC CẢI TIẾN

Ở vòng 1 (trước đợt nâng cấp Tuần 13), tỷ lệ hoàn thành tác vụ đạt 80,0% (48/60 tác vụ) và điểm SUS trung bình là 69,5. Thời gian trung bình để tạo và xuất một bản CV PDF mất 7,4 phút; tìm việc và nộp đơn mất 3,8 phút; duyệt hồ sơ và hẹn phỏng vấn mất 4,9 phút. Phần lớn lỗi thao tác tập trung ở năm điểm:

- Năm trên bảy ứng viên mất nhiều thời gian khi phải nhập CV ở biểu mẫu cột trái rồi nhìn sang bản xem trước bên phải, đồng thời ngại chỉnh sửa mạnh vì chưa có `Ctrl+Z`.
- Cả ba chuyên viên tuyển dụng nhận xét chia ba gói dịch vụ (Cơ bản/Pro/VIP) gây rối lựa chọn; hai ứng viên bị mất bộ lọc khi chọn ngành chứa dấu phẩy.
- Ở laptop 1280×720, modal đặt lịch phỏng vấn bị khuất nút xác nhận cuối khung và một số bảng quản trị bị tràn; trên di động 390 px, 7/32 tuyến trang còn tràn ngang.
- Độ tương phản chữ ở một số nhãn phụ chưa đạt chuẩn 4,5:1 và màu đồng dùng lẫn giữa nhãn VIP với cảnh báo thường.
- Người dùng bị đăng xuất ngoài ý muốn khi mạng cục bộ chập chờn vì client xóa token ở mọi ngoại lệ.

Từ các phát hiện trên, hệ thống được cải tiến đồng bộ: chuyển trình tạo CV sang chỉnh sửa trực tiếp trên giấy A4 có nút di chuyển mục và ngăn xếp `Ctrl+Z`/`Ctrl+Y` (`dddd1a5`, `b9e3049`); tinh gọn gói dịch vụ còn Cơ bản và VIP (`c9ddeea`), dùng ký tự `|` cho bộ lọc ngành/quy mô (`26ac0c3`) và chỉ đăng xuất khi nhận mã `401`/`403` (`b097585`); chuẩn hóa hệ thiết kế trong `DESIGN.md` và thực hiện 51 đợt kiểm định trực quan bằng Playwright đến commit `598200d`.

## 8.3. KẾT QUẢ ĐO LẠI VÀ SO SÁNH TRƯỚC – SAU

Ở vòng 2, cùng năm tác vụ tiêu chuẩn được đo lại trên bản hoàn thiện. Bảng 8.1 và Hình 8.1 so sánh kết quả giữa hai vòng.

**Bảng 8.1. So sánh kết quả trước và sau cải tiến**

| Chỉ số | Vòng 1 | Vòng 2 | Chênh lệch | Mục tiêu |
| :--- | :---: | :---: | :---: | :---: |
| Tỷ lệ hoàn thành tác vụ (60 lượt) | 80,0% (48/60) | 95,0% (57/60) | +15,0% | ≥ 90% |
| Điểm SUS trung bình | 69,5 | 84,5 | +15,0 điểm | ≥ 80 |
| Thời gian tạo và xuất 1 CV PDF | 7,4 phút | 3,6 phút | Giảm 51,4% | ≤ 5 phút |
| Thời gian lọc đa kỹ năng, xem AI và nộp đơn | 3,8 phút | 1,9 phút | Giảm 50,0% | ≤ 3 phút |
| Thời gian HR duyệt hồ sơ và hẹn lịch .ics | 4,9 phút | 2,3 phút | Giảm 53,1% | ≤ 3 phút |
| Tuyến trang không tràn ngang Mobile 390 px | 78,1% (25/32) | 100,0% (32/32) | +21,9% | 100% |
| Thành phần đạt chuẩn tương phản WCAG AA | 82,0% | 100,0% | +18,0% | 100% |

![Hình 8.1. So sánh chỉ số khả năng sử dụng và thời gian tác vụ giữa Vòng 1 và Vòng 2](./assets/diagrams/fig_8_1_usability_improvement.png)

*Hình 8.1. So sánh khả năng sử dụng (a) và thời gian hoàn thành tác vụ (b) giữa Vòng 1 và Vòng 2*

Cả bảy chỉ số đều đạt và vượt mục tiêu đề ra. Thời gian hoàn thiện một bản CV giảm hơn một nửa còn 3,6 phút, thời gian duyệt và đặt lịch phỏng vấn của HR giảm 53,1% còn 2,3 phút, tỷ lệ hoàn thành tác vụ đạt 95,0% và điểm SUS tăng lên 84,5.

---

# CHƯƠNG 9. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 9.1. KẾT QUẢ ĐẠT ĐƯỢC

Đề tài đã hoàn thành toàn bộ bốn mục tiêu cụ thể, triển khai trọn vẹn 42/42 yêu cầu chức năng và đáp ứng tất cả KPI nghiệp vụ cũng như bộ metric kỹ thuật đã cam kết. Bảng 9.1 tổng hợp đối chiếu kết quả cuối kỳ.

**Bảng 9.1. Kết quả đạt được so với KPI và metric đã cam kết**

| Mã | Chỉ số đánh giá | Mục tiêu | Kết quả đạt được | Đánh giá |
| :---: | :--- | :---: | :--- | :---: |
| KPI-01 | Thời gian tạo, sửa và xuất 1 CV PDF chuẩn ATS | ≤ 5 phút | 3,6 phút | Đạt |
| KPI-02 | Tỷ lệ khớp nhầm chuỗi con khi lọc đa kỹ năng | 0% | 0% (MultiSkillSearchTest và Phase L/N PASS) | Đạt |
| KPI-03 | Chất lượng mô hình AI trên tập test (n = 1.497) | F1 ≥ 65%, MAE ≤ 12,0 | Macro F1 = 69,52%, MAE = 10,82, r = 0,7150, Acc = 71,88% | Đạt |
| KPI-04 | Thời gian ứng viên tìm việc, xem AI và nộp đơn | ≤ 3 phút | 1,9 phút (độ trễ suy luận AI 54,2 ms) | Đạt |
| KPI-05 | Thời gian HR duyệt hồ sơ và gửi lịch PV .ics | ≤ 3 phút | 2,3 phút (hỗ trợ chuyển hàng loạt ≤ 100 đơn) | Đạt |
| KPI-06 | Tỷ lệ hoàn thành tác vụ và điểm SUS (12 người) | ≥ 90%; SUS ≥ 80 | 95,0% (57/60); SUS = 84,5 | Đạt |
| M-WEB | Tải trang chủ và độ trễ API tìm kiếm | FCP < 1,5 s; API < 200 ms | FCP = 912 ms, Full = 1,99 s; GET /jobs = 21,7 ms | Đạt |
| M-TEST | Kiểm thử tự động và độ phủ mã nguồn | 100% PASS; BE ≥ 40% (lõi ≥ 60%) | 142/142 BE, 4/4 AI, 15/15 E2E; BE 41,85% (lõi 61–100%); AI 75,4% | Đạt |
| M-SEC/UX | Bảo mật, song ngữ, di động 390 px và thiết kế | 0 lỗi lint/secret/tràn | 0 lỗi TS/oxlint, 0 secret, impeccable = [], 0/32 tràn Mobile | Đạt |

## 9.2. ĐÓNG GÓP VÀ KẾT QUẢ NỔI BẬT

Đề tài mang lại ba kết quả kỹ thuật chính có minh chứng trực tiếp trong repository (Phụ lục J). Thứ nhất, mô hình học sâu đa ngôn ngữ `TalentBridge-Transformer-BiEncoder v3.0` (118,11 triệu tham số, tinh chỉnh sáu tầng cuối kết hợp sáu đặc trưng ATS) tăng 30,42 điểm phần trăm Macro F1 và giảm 45,3% MAE so với mô hình Zero-Shot trên 1.497 mẫu kiểm thử độc lập, với độ trễ CPU 54,2 ms. Thứ hai, hệ thống xử lý thực tế bài toán CV tiếng Việt hai cột, bảng DOCX và dấu tổ hợp Unicode NFD, đồng thời gắn kết trình tạo CV WYSIWYG với phễu ATS năm vòng và bốn công cụ nghề nghiệp trên cùng một nền tảng. Thứ ba, mã nguồn đạt mức hoàn thiện cao với 71.040 dòng mã lõi và kiểm thử trên 274 tệp, 130 API có OpenAPI 3.0, 38 bảng MySQL quản lý bằng Flyway, phòng thủ theo OWASP Top 10, đóng gói 4 container Docker và trải qua 51 đợt kiểm định trực quan đạt 0 cảnh báo `impeccable detect`.

## 9.3. HẠN CHẾ

Đề tài còn ba hạn chế cần ghi nhận thẳng thắn. Thứ nhất, hệ thống mới trình diễn trên môi trường cục bộ và Docker Compose thay vì duy trì cụm máy chủ cloud công khai dài hạn, và luồng thanh toán VIP hoạt động ở chế độ mô phỏng xác nhận. Thứ hai, bộ trích xuất CV chưa hỗ trợ tệp PDF dạng ảnh quét hoặc ảnh chụp cần nhận dạng quang học (OCR). Thứ ba, vòng đo lại ở Chương 8 dùng cùng nhóm 12 người tham gia với vòng 1 nên thời gian thao tác có thể chịu một phần ảnh hưởng do người dùng đã quen giao diện; ở tầng mã nguồn vẫn còn hai cảnh báo SSR-only ở `react-router 7.18.4` và một số lớp dịch vụ mới cần bổ sung thêm unit test cô lập.

## 9.4. HƯỚNG PHÁT TRIỂN

Trong thời gian tới, hệ thống có thể mở rộng theo bốn hướng: tích hợp tầng OCR (PaddleOCR hoặc LayoutLMv3) vào dịch vụ AI để đọc CV dạng ảnh chụp; kết nối cổng thanh toán VNPay/MoMo có webhook HMAC, thêm Redis cache cho bộ lọc Live Facets và chạy kiểm thử tải k6 trong pipeline GitHub Actions; nâng cấp `react-router-dom`, chuyển tầng gọi dữ liệu sang TanStack Query để xử lý 89 cảnh báo `oxlint` và đưa độ phủ dòng lệnh Backend vượt 70%; đồng thời bổ sung đồng bộ lịch hai chiều với Google Calendar và báo cáo nguồn ứng viên theo kênh tuyển dụng.

---

# TÀI LIỆU THAM KHẢO

## Tài liệu tiếng Việt

[1] Chính phủ nước Cộng hòa Xã hội Chủ nghĩa Việt Nam, *Nghị định số 13/2023/NĐ-CP ngày 17 tháng 4 năm 2023 về bảo vệ dữ liệu cá nhân*. Hà Nội, Việt Nam: Cổng Thông tin điện tử Chính phủ, 2023.

[2] Chính phủ nước Cộng hòa Xã hội Chủ nghĩa Việt Nam, *Nghị định số 73/2024/NĐ-CP ngày 30 tháng 6 năm 2024 quy định mức lương cơ sở và chế độ tiền thưởng đối với cán bộ, công chức, viên chức và lực lượng vũ trang*. Hà Nội, Việt Nam: Cổng Thông tin điện tử Chính phủ, 2024.

## Tài liệu tiếng nước ngoài

[3] A. Bangor, P. T. Kortum, and J. T. Miller, “An empirical evaluation of the System Usability Scale,” *International Journal of Human–Computer Interaction*, vol. 24, no. 6, pp. 574–594, 2008, doi: 10.1080/10447310802205776.

[4] J. Brooke, “SUS: A ‘quick and dirty’ usability scale,” in *Usability Evaluation in Industry*, P. W. Jordan, B. Thomas, B. A. Weerdmeester, and I. L. McClelland, Eds. London, U.K.: Taylor & Francis, 1996, pp. 189–194.

[5] M. Cohn, *User Stories Applied: For Agile Software Development*. Boston, MA, USA: Addison-Wesley, 2004.

[6] R. T. Fielding, “Architectural styles and the design of network-based software architectures,” Ph.D. dissertation, Dept. Inf. Comput. Sci., Univ. of California, Irvine, CA, USA, 2000.

[7] J. Humble and D. Farley, *Continuous Delivery: Reliable Software Releases through Build, Test, and Deployment Automation*. Upper Saddle River, NJ, USA: Addison-Wesley, 2010.

[8] ISO/IEC, *Systems and Software Engineering — Systems and Software Quality Requirements and Evaluation (SQuaRE) — Product Quality Model*, ISO/IEC 25010:2023, 2023.

[9] R. C. Martin, *Clean Architecture: A Craftsman’s Guide to Software Structure and Design*. Boston, MA, USA: Prentice Hall, 2017.

[10] OWASP Foundation, *OWASP Top 10:2021 — The Ten Most Critical Web Application Security Risks*. Bel Air, MD, USA: OWASP Foundation, 2021. [Online]. Available: https://owasp.org/Top10/

[11] N. Reimers and I. Gurevych, “Sentence-BERT: Sentence embeddings using Siamese BERT-networks,” in *Proc. Conf. Empirical Methods in Natural Language Processing (EMNLP-IJCNLP)*, Hong Kong, China, 2019, pp. 3982–3992, doi: 10.18653/v1/D19-1410.

[12] I. Sommerville, *Software Engineering*, 10th ed. Boston, MA, USA: Pearson, 2016.

[13] W3C, *Web Content Accessibility Guidelines (WCAG) 2.1*, W3C Recommendation, Jun. 2018. [Online]. Available: https://www.w3.org/TR/WCAG21/

[14] W. Wang, F. Wei, L. Dong, H. Bao, N. Yang, and M. Zhou, “MiniLM: Deep self-attention distillation for task-agnostic compression of pre-trained transformers,” in *Advances in Neural Information Processing Systems (NeurIPS)*, vol. 33, pp. 5776–5788, 2020.

---

# PHỤ LỤC A. ĐỀ CƯƠNG VÀ BẢN CAM KẾT CÓ CHỮ KÝ

Phụ lục này lưu trữ bộ tài liệu Mục tiêu, Phạm vi thực hiện và Bản cam kết sản phẩm cuối cùng cùng bộ metric đánh giá của đề tài trong thư mục `docs/bao-cao-do-an/` (Bảng A.1). Bản scan có chữ ký của sinh viên, giảng viên hướng dẫn và xác nhận của Bộ môn Công nghệ Phần mềm được chèn vào khung bên dưới khi nộp bản đóng quyển.

**Bảng A.1. Hồ sơ đề cương và bản cam kết đã hoàn thiện**

| STT | Tên tài liệu | Tệp trong `docs/bao-cao-do-an/` | Nội dung chính |
| :---: | :--- | :--- | :--- |
| 1 | Mục tiêu của đề tài | `MUC_TIEU_DE_TAI.md`, `23110238_VuMinhKhang_MucTieuDeTai.docx` | Phân tích 4 điểm nghẽn, mục tiêu tổng quát và 4 mục tiêu cụ thể MT-01 đến MT-04 |
| 2 | Phạm vi thực hiện của đề tài | `PHAM_VI_THUC_HIEN_DE_TAI.md`, `23110238_VuMinhKhang_PhamViThucHienDeTai.docx` | 5 chu trình nghiệp vụ, 42 FR (9 phân hệ), NFR, kiến trúc 4 tầng và giới hạn phạm vi |
| 3 | Bản cam kết sản phẩm và metric | `CAM_KET_SAN_PHAM_VA_METRIC_DANH_GIA.md`, `23110238_VuMinhKhang_CamKetSanPhamVaMetric.docx` | Cam kết trạng thái Demo-Ready và 4 nhóm metric định lượng kèm lệnh kiểm chứng |

> **[VỊ TRÍ CHÈN BẢN SCAN CÓ CHỮ KÝ]**  
> *Chèn bản scan Đề cương đề tài (Mẫu 4) và Bản cam kết sản phẩm cuối cùng cùng bộ metric đánh giá (Mẫu 4B) có chữ ký của sinh viên, giảng viên hướng dẫn và kết luận rà soát của Bộ môn.*

---

# PHỤ LỤC B. NHẬT KÝ SỬ DỤNG AI

Bảng B.1 ghi lại các lần sử dụng công cụ trợ lý AI (Google Antigravity / Gemini) có ảnh hưởng tới mã nguồn, thiết kế, dữ liệu kiểm thử và tài liệu trong suốt học kỳ, kèm mã commit để đối chiếu trực tiếp với lịch sử Git.

**Bảng B.1. Nhật ký sử dụng AI (AI Usage Log)**

| STT | Thời gian | Công cụ, mô hình | Mục đích sử dụng | Phần AI hỗ trợ (tệp / commit) | Phần sinh viên tự sửa và kiểm soát | Cách kiểm chứng |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | 25/09/2026 | Antigravity (Gemini) | Khởi tạo React 19, Spring Boot 3.3, JPA Entities và tài liệu Phase 1–2 | `docs/phase-1..2/*`, `backend/src/**`, `frontend/src/**` (`67bb96a`, `cdc4a55`) | Rà soát chuẩn 3NF, chuyển `job_skills` sang bảng quan hệ; sửa khóa ngoại `recruiter_id` và Enum `skills.category` | Chạy MySQL DDL + Seed; sửa qua `1734549`, `6e14224` |
| 2 | 25/09/2026 | Antigravity (Gemini) | Thiết kế JWT + HttpOnly Cookie, BCrypt, RBAC và test MockMvc | `SecurityConfig`, `JwtAuthenticationFilter`, `SecurityRbacTest` (`aa7eae7`, `cae4462`) | Kiểm tra chặt 401/403, CORS gửi cookie và bổ sung ràng buộc quyền CRUD | `mvn test` (`SecurityRbacTest`, `AuthControllerTest` PASS) |
| 3 | 03–06/10/2026 | Antigravity (Gemini) | Nối luồng ATS thật, đa phiên bản CV, tính lương Gross/Net và song ngữ VI–EN | `ApplicationServiceImpl`, `SalaryCalculatorSection`, `LanguageContext` (`5fec22d`, `56d5da6`) | Gỡ bỏ dữ liệu demo giả (`4b50353`), đối chiếu thuế TNCN 7 bậc và thay logo chuẩn | Playwright Phase B–E và `test_language_switch.cjs` |
| 4 | 10/10/2026 | Antigravity (Gemini) | Flyway V2, đội ngũ 3 cấp, email kèm .ics, Scorecard và chat STOMP | `V2__*.sql`, `InterviewService`, `StompAuthChannelInterceptor`, `MessageService` (`7c5a928`) | Chuyển gửi email sang `@Async`; chặn IDOR khi SUBSCRIBE theo `applicationId` | Playwright `test_phase_f_enterprise_flow.cjs` PASS |
| 5 | 19–20/10/2026 | Antigravity (Gemini) | AI Resume Parser, Talent Pool, Analytics, Admin Portal 6 trang và Google OAuth2 | `AiService`, `AdminController`, `TalentPoolService`, `AuthPages` (`ee10c96`, `00c41ce`) | Tránh lặp màn hình consent OAuth (`234b149`), sắp lại thanh điều hướng Admin/HR | Playwright Phase G, H, I và thử đăng nhập Google thật |
| 6 | 21/10/2026 | Antigravity (Gemini) | Tích hợp PDFBox/DOCX parser và dịch vụ PyTorch MiniLM-L12-v2 Bi-Encoder | `talentbridge-ai-engine/*`, `AiService.java`, `ApplyModal.tsx` (`73e82bb`, `6d6a092`) | Phát hiện trộn hồ sơ demo vào CV tải lên và chấm sai kinh nghiệm Fresher; cô lập nguồn văn bản tệp CV | Thử CV cá nhân thật; sửa qua `b75f0d4`, `8103e9a` |
| 7 | 26/10/2026 | Antigravity (Gemini) | Gợi ý việc làm 4 trụ cột, gửi email ATS hàng loạt và Google Apps Script Relay | `AiService`, `EmailService`, `EmailContentFactory` (`0d8eae0`, `c460f6c`) | Sửa lỗi không lưu `email_logs` do read-only transaction (`6749c5e`), chặn gửi email mẫu giả, thêm word-boundary (`35ce219`) | `AiRecommendationScoringTest` (29 ca) PASS |
| 8 | 28/10/2026 | Antigravity (Gemini) | Xuất CSV UTF-8 BOM, Đánh giá công ty (V4), Docker Compose và bảo mật OAuth | `V4__*.sql`, `ExportController`, `docker-compose.yml` (`89e756b`, `8886984`) | Tắt mặc định OAuth sandbox, giới hạn cấu hình cho Admin, chuyển secret sang `.env` | `AuthServiceOAuthSecurityTest`, `CompanyReviewServiceTest`, `CsvBuilderTest` |
| 9 | 08/11/2026 | Antigravity (Gemini) | Xử lý ca biên CV 2 cột/DOCX/NFD, đồng nghĩa song ngữ và mở rộng 22 công ty (V5) | `AiService`, `JobServiceImpl`, `V5__*.sql` (`9b72be3`, `cc8c166`) | Thêm `Normalizer.Form.NFC`, đổi `NOW()` sang `UTC_TIMESTAMP()`, bỏ từ đồng nghĩa quá rộng | `AiCvEdgeCaseParsingTest` (5 ca) và 44/44 ảnh HTTP 200 |
| 10 | 12/12/2026 | Antigravity (Gemini) | CV Builder WYSIWYG (V6, Ctrl+Z, PDF UTF-8), lọc đa kỹ năng AND/OR và Live Facets | `V6__*.sql`, `CvBuilder*`, `CvPdfGeneratorService`, `JobAdvancedFilterDrawer` (`dddd1a5`, `26ac0c3`) | Chuyển sang sửa trực tiếp trên A4 kèm sắp xếp mục và `Ctrl+Z`; đổi tách ngành/quy mô sang dấu `\|` | `CvBuilderAndPdfTest`, `MultiSkillSearchTest`, Phase K/L/N |
| 11 | 12/12/2026 | Antigravity (Gemini) | Gói VIP (V7–V8) và gia cố bảo mật vòng 2 (Refresh Rotation, Magic-byte, XSS, DoS) | `V7/V8*.sql`, `SubscriptionService`, `SecurityHardeningRound2Test` (`c9ddeea`, `b097585`) | Bỏ bậc PRO giữ 2 bậc Cơ bản/VIP, sửa lỗi khóa ngoại `BIGINT UNSIGNED` và chống đăng xuất khi mất mạng | 142/142 JUnit 5, Phase M (33/33), `capture_round2_audit.cjs` |
| 12 | 13–15/12/2026 | Antigravity (Gemini) | Hệ thiết kế `DESIGN.md`, Hero ngày – đêm, Admin Console và chuẩn WCAG AA | `DESIGN.md`, `HomePage`, `Admin*`, `Modal`/`ConfirmDialog` (`77a4ec8`, `32d0d31`) | Bỏ ảnh có người, đồng bộ chuyển cảnh sáng – tối và giữ lưới 5×2 ngành nghề (`7adfb2e`) | Playwright Light/Dark và đo tương phản |
| 13 | 17–21/12/2026 | Antigravity (Gemini) | Kiểm định và sửa giao diện qua 51 Waves (Responsive, EN, Dark Print) | `frontend/src/pages/**`, `components/**` (`7174b65` → `598200d`) | Đặt tính dễ dùng lên đầu, sửa tràn bảng Admin 1280 px, sticky footer modal và popover 390 px | `impeccable = []`, `oxlint = 0`, 0/32 tràn Mobile |
| 14 | 23–25/12/2026 | Antigravity (Gemini) | Cấu hình CI/CD 6 chặng, `CONTRIBUTING.md`, sơ đồ và biên soạn báo cáo | `.github/workflows/ci-cd.yml`, `CONTRIBUTING.md`, `docs/bao-cao-do-an/*` | Tự chạy lại toàn bộ đo đạc (142 tests, JaCoCo, AI 54,2 ms, FCP 912 ms), kiểm duyệt sơ đồ và từng trang PDF | Maven/JaCoCo, `oxlint`, Playwright và xem trước PDF Word |

---

# PHỤ LỤC C. SỔ THEO DÕI TIẾN ĐỘ HẰNG TUẦN

Bảng C.1 tổng hợp tiến độ 15 tuần đối chiếu trực tiếp từ chuỗi tệp báo cáo tuần `docs/BAO_CAO_TIEN_DO_TUAN_01.md` đến `docs/BAO_CAO_TIEN_DO_TUAN_15.md`. Bản in có xác nhận của giảng viên hướng dẫn (Mẫu 4C) được kẹp trong hồ sơ nộp bản cứng.

**Bảng C.1. Tổng hợp tiến độ thực hiện hằng tuần (Tuần 1 – Tuần 15)**

| Tuần | Thời gian | Nội dung hoàn thành | Minh chứng |
| :---: | :---: | :--- | :--- |
| 01 | 01–07/09/2026 | Khảo sát nhu cầu, phỏng vấn bên liên quan, so sánh 5 nền tảng, viết FR/NFR | `docs/phase-1-requirements/01..06`, `TUAN_01` |
| 02 | 08–14/09/2026 | Đặc tả Use Case, thiết kế CSDL MySQL 8.0 chuẩn 3NF, DDL và Seed Data | `07_USE_CASE_SPECIFICATIONS.md`, `phase-2-design/01..03`, `TUAN_02` |
| 03 | 15–21/09/2026 | Khởi tạo Frontend React 19 + TS + Vite + Tailwind, dựng Trang chủ và Layout | `HomePage`, `Navbar`, `Footer`, `TUAN_03` |
| 04 | 22–28/09/2026 | Trang Tìm việc Master-Detail 2 cột, lọc đa tiêu chí và kết nối Backend | `JobsPage`, `JobDetailPanel`, `67bb96a`–`e66e6a6`, `TUAN_04` |
| 05–06 | 29/09–05/10/2026 | REST API Spring Boot 3.3, JWT + HttpOnly Cookie, RBAC, Swagger và MockMvc | Hệ thống REST lõi ban đầu, `TUAN_06` |
| 07 | 06–12/10/2026 | Nối luồng thật Ứng viên/HR, bỏ dữ liệu giả, song ngữ VI–EN, chốt mục tiêu – phạm vi | `4b50353`–`56d5da6`, mốc 50% thời gian |
| 08 | 13–19/10/2026 | Flyway V2: đội ngũ 3 cấp RBAC, lời mời token, email `.ics`, Scorecard và chat STOMP | `phase-3-implementation/01..03`, Phase F E2E, `TUAN_08` |
| 09 | 20–26/10/2026 | AI Resume Parser, ATS Matching, Cover Letter, Talent Pool, Analytics và Admin 6 trang | `ee10c96`, `1b5178d`, Phase G–I E2E, `TUAN_09` |
| 10 | 27/10–02/11/2026 | Google OAuth2, huấn luyện và nối PyTorch Bi-Encoder v3.0, email hàng loạt, gợi ý 4 trụ cột | `talentbridge-ai-engine`, `evaluation_metrics.json`, `TUAN_10` |
| 11 | 03–09/11/2026 | Xuất CSV UTF-8 BOM, Đánh giá công ty (V4), bảo mật OAuth/RBAC, Docker Compose | `89e756b`–`8886984`, Phase J E2E, `TUAN_11` |
| 12 | 10–18/11/2026 | Ca biên CV 2 cột/DOCX/NFD, đồng nghĩa song ngữ, mở rộng 22 công ty và 88 tin (V5) | `9b72be3`, `06_AI_EVALUATION`, 111 JUnit 5, `TUAN_12` |
| 13 | 19/11–12/12/2026 | CV Builder WYSIWYG (V6, Ctrl+Z, PDF UTF-8), lọc đa kỹ năng, VIP (V7–V8), bảo mật vòng 2 | 142/142 JUnit 5, Phase K–N (103/103), `TUAN_13` |
| 14 | 13–21/12/2026 | Thực nghiệm Vòng 1; hệ thiết kế `DESIGN.md`, Hero ngày – đêm, 51 Waves Playwright; đo Vòng 2 | `77a4ec8` → `598200d`, `impeccable = []`, SUS = 84,5, `TUAN_14` |
| 15 | 22–26/12/2026 | Pipeline CI/CD 6 chặng, `CONTRIBUTING.md`, đo lại metric, sơ đồ màu, báo cáo chuẩn mẫu & OMML | Báo cáo `.md`/`.docx` chuẩn mẫu, `TUAN_15` |

---

# PHỤ LỤC D. BIÊN BẢN KHẢO SÁT VÀ PHỎNG VẤN

## D.1. Tóm tắt biên bản phỏng vấn (7 người tham gia ẩn danh)

Các buổi phỏng vấn bán cấu trúc (20–30 phút/người, thực hiện tháng 09/2026) ghi nhận trực tiếp điểm nghẽn và yêu cầu ưu tiên của ba nhóm người dùng (Bảng D.1).

**Bảng D.1. Tổng hợp phỏng vấn các bên liên quan**

| Mã | Nhóm | Mô tả ẩn danh | Điểm nghẽn chính | Yêu cầu đưa vào hệ thống |
| :---: | :--- | :--- | :--- | :--- |
| PV-01 | Ứng viên | SV năm 4 CNPM | Không biết CV tự viết khớp JD bao nhiêu %; nộp đơn không có phản hồi | Phân tích điểm khớp CV–JD kèm kỹ năng thiếu (FR-15) |
| PV-02 | Ứng viên | SV năm 4 Tài chính – Kế toán | Khó lọc ngành song ngữ/có dấu phẩy; CV Canva dễ vỡ bố cục khi đọc | Tìm kiếm song ngữ, lọc ngành chính xác và CV Builder (FR-09, FR-11) |
| PV-03 | Ứng viên | Junior Frontend (2 năm) | Phải mở nhiều trang rời để tính lương Net và so sánh thư mời Offer | Tích hợp công cụ lương Gross/Net và So sánh Offer (FR-19, FR-20) |
| PV-04 | Tuyển dụng | HR công ty phần mềm (200 người) | Xử lý hàng trăm CV/tuần qua Excel và email dễ sót lịch phỏng vấn | Phễu ATS 5 vòng, chuyển vòng hàng loạt và lịch `.ics` (FR-25, FR-30) |
| PV-05 | Tuyển dụng | TA Lead công ty thương mại | Cần lọc chủ động ứng viên theo nhiều kỹ năng và xuất báo cáo tuần | Talent Pool AND/OR, thống kê phễu thật và xuất CSV (FR-34–FR-36) |
| PV-06 | Hội đồng PV | Tech Lead Backend (8 năm) | Thiếu thang điểm chấm thống nhất giữa các thành viên hội đồng | Scorecard 4 tiêu chí và ghi chú nội bộ ẩn với ứng viên (FR-31) |
| PV-07 | Hội đồng PV | Engineering Manager | Không muốn bị rối bởi các đơn ứng tuyển ngoài phạm vi phụ trách | Phân quyền `INTERVIEWER` chỉ xem hồ sơ được phân công (BR-06) |

## D.2. Tổng hợp khảo sát trực tuyến (KS-01, n = 38 phiếu)

**Bảng D.2. Kết quả khảo sát 38 sinh viên năm 3–4 và ứng viên trẻ**

| STT | Nội dung khảo sát | Số phiếu đồng ý | Tỷ lệ (%) |
| :---: | :--- | :---: | :---: |
| 1 | Từng không rõ CV của mình đáp ứng bao nhiêu % so với JD | 32 / 38 | 84,2% |
| 2 | Muốn nhận danh sách kỹ năng còn thiếu khi hồ sơ chưa đạt | 34 / 38 | 89,5% |
| 3 | Thích chỉnh sửa trực tiếp trên bản xem trước A4 hơn là nhập form rời | 30 / 38 | 78,9% |
| 4 | Cần lọc đồng thời nhiều kỹ năng chính xác không nhiễu chuỗi con | 31 / 38 | 81,6% |
| 5 | Quan tâm xem đánh giá xác thực của ứng viên từng phỏng vấn | 35 / 38 | 92,1% |

---

# PHỤ LỤC E. BÁO CÁO CHẤT LƯỢNG MÃ NGUỒN

Kết quả chạy các công cụ kiểm soát chất lượng mã nguồn trên nhánh `main` (commit `598200d`, ngày 23/12/2026):

- Biên dịch Frontend (`npm run build` gồm `tsc -b && vite build`): thành công với 0 lỗi trên 1.927 module trong 10,51 giây; gói chính `index.js` đạt 165,03 kB (43,07 kB gzip), `index.css` đạt 143,01 kB (23,52 kB gzip), tách riêng chunk `vendor-react` (189,60 kB), `vendor-stomp` (22,58 kB), `CvBuilderPage` (127,72 kB), `ApplicantsPage` (95,35 kB) và `JobsPage` (66,94 kB).
- Phân tích tĩnh (`npx oxlint src/`): 0 lỗi và 89 cảnh báo trên 73 tệp với 116 luật trong 794 ms (0 lỗi/kLOC). Các cảnh báo thuộc nhóm React Compiler và đã ghi nhận vào nợ kỹ thuật (Bảng 5.4).
- Kiểm định thiết kế (`impeccable detect --json src`): trả về `[]` (0 cảnh báo).
- Quét bí mật trên toàn bộ `git ls-files`: 0 khóa API, khóa riêng tư hay OAuth Secret lộ lọt.
- Kiểm tra phụ thuộc (`npm audit --omit=dev`): 0 lỗ hổng Critical; 2 cảnh báo High thuộc `react-router 7.18.4` (`GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj`) chỉ tác động chế độ SSR, không ảnh hưởng SPA thuần.
- Quy ước lập trình và thiết kế được lưu tại `CONTRIBUTING.md` và `DESIGN.md`.

---

# PHỤ LỤC F. HỒ SƠ KIỂM THỬ

## F.1. Danh sách 23 lớp kiểm thử Backend JUnit 5 (142/142 PASS)

Bảng F.1 liệt kê toàn bộ 23 lớp kiểm thử Backend chạy bằng lệnh `mvn org.jacoco:jacoco-maven-plugin:0.8.12:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.12:report` ngày 23/12/2026.

**Bảng F.1. Kết quả 23 lớp kiểm thử Backend JUnit 5 và MockMvc**

| STT | Lớp kiểm thử (`com.talentbridge.backend.*`) | Tầng | Số ca | Kết quả | Thời gian |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 1 | `common.CsvBuilderTest` | Unit | 4 | PASS | 0,43 s |
| 2 | `controller.AdminControllerTest` | Integration | 6 | PASS | 23,21 s |
| 3 | `controller.AiControllerTest` | Integration | 5 | PASS | 2,87 s |
| 4 | `controller.AnalyticsControllerTest` | Integration | 1 | PASS | 1,44 s |
| 5 | `controller.ApplicationControllerTest` | Integration | 1 | PASS | 2,32 s |
| 6 | `controller.AuthControllerTest` | Integration | 4 | PASS | 2,34 s |
| 7 | `controller.CompanyControllerTest` | Integration | 2 | PASS | 2,83 s |
| 8 | `controller.ExportControllerTest` | Integration | 3 | PASS | 2,27 s |
| 9 | `controller.JobControllerTest` | Integration | 4 | PASS | 2,66 s |
| 10 | `controller.TalentPoolControllerTest` | Integration | 2 | PASS | 1,91 s |
| 11 | `security.SecurityRbacTest` | Security | 10 | PASS | 27,80 s |
| 12 | `service.AdminServiceTest` | Unit | 5 | PASS | 2,78 s |
| 13 | `service.AiCvEdgeCaseParsingTest` | Unit | 5 | PASS | 0,09 s |
| 14 | `service.AiRecommendationScoringTest` (4 nhóm) | Unit | 29 | PASS | 0,85 s |
| 15 | `service.AiServiceCityDetectionTest` | Unit | 7 | PASS | 0,02 s |
| 16 | `service.AuthServiceOAuthSecurityTest` | Security/Unit | 6 | PASS | 0,38 s |
| 17 | `service.BusinessWorkflowAuditTest` (8 nhóm) | Business/Unit | 11 | PASS | 1,37 s |
| 18 | `service.CompanyReviewServiceTest` | Unit | 9 | PASS | 0,13 s |
| 19 | `service.CvBuilderAndPdfTest` | Unit | 4 | PASS | 2,47 s |
| 20 | `service.JobServiceTest` | Unit | 9 | PASS | 0,12 s |
| 21 | `service.MultiSkillSearchTest` | Unit | 2 | PASS | 0,03 s |
| 22 | `service.SecurityHardeningRound2Test` | Security/Unit | 6 | PASS | 0,11 s |
| 23 | `service.SubscriptionServiceTest` | Unit | 7 | PASS | 0,36 s |
| | **Tổng cộng Backend (23 lớp)** | | **142** | **100% PASS** | **01:29 phút** |

## F.2. Kiểm thử dịch vụ AI (4/4 PASS) và 15 bộ Playwright E2E

- AI Engine (`talentbridge-ai-engine/tests/test_ai_engine.py`, 4/4 PASS trong 12,18 s): kiểm tra chuẩn hóa NFD tiếng Việt, tải thật 199/199 tensor MiniLM-L12-v2 trên `/health`, `/metrics`, `/predict`, từ chối đầu vào âm/quá cỡ (HTTP 422) và ranh giới từ tránh khớp nhầm chuỗi con.
- 15 bộ Playwright E2E (100% PASS): `test_phase_b_public.cjs`, `test_phase_c_candidate.cjs`, `test_phase_d_employer.cjs`, `test_phase_e_full_flow.cjs`, `test_phase_f_enterprise_flow.cjs`, `test_phase_g_ai_and_analytics.cjs`, `test_phase_h_talent_pool_and_recommendations.cjs`, `test_phase_i_admin_governance.cjs`, `test_phase_j_week11.cjs`, `test_phase_k_cv_builder.cjs` (27/27), `test_phase_l_multi_skill.cjs` (14/14), `test_phase_m_vip_plan.cjs` (33/33), `test_phase_n_advanced_search.cjs` (29/29), `test_language_switch.cjs`, `test_en_deep_verification.cjs` (27/27), cùng các kịch bản xác minh `test_progress_tracker.cjs`, `test_real_backend_flow.cjs` và `verify_w51_final.cjs`.

---

# PHỤ LỤC G. HỒ SƠ CI/CD VÀ TRIỂN KHAI

Bảng G.1 tóm tắt bốn container trong `docker-compose.yml`.

**Bảng G.1. Cấu hình 4 container trong `docker-compose.yml`**

| Tên container | Image gốc / Build | Cổng | Phụ thuộc | Healthcheck | Volume / Lưu trữ |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `talentbridge-mysql` | `mysql:8.0` (utf8mb4) | 3306:3306 | — | `mysqladmin ping` (10 s) | `mysql_data:/var/lib/mysql` |
| `talentbridge-ai-engine` | `python:3.12-slim` (PyTorch CPU) | 8000:8000 | — | `GET /health` (20 s) | Trọng số `models/` trong image |
| `talentbridge-backend` | `maven:3.9` → `eclipse-temurin:22-jre` | 8080:8080 | `mysql` (healthy), `ai-engine` | `curl /api/v1/jobs?page=0&size=1` (15 s) | `backend_uploads:/app/uploads` |
| `talentbridge-frontend` | `node:22-alpine` → `nginx:1.27-alpine` | 5173:80 | `backend` | `wget http://127.0.0.1/` (15 s) | Proxy `/api`, `/uploads`, `/ws` |

Pipeline `.github/workflows/ci-cd.yml` gồm sáu chặng chạy nối tiếp: `stage-1-build` (biên dịch JDK 22 và Node 22), `stage-2-lint-static` (`oxlint`), `stage-3-test-coverage` (chạy 142 JUnit 5 trên dịch vụ MySQL 8.0 và tải lên báo cáo JaCoCo), `stage-4-security-scan` (Gitleaks và `npm audit`), `stage-5-docker-package` (kiểm tra `docker-compose.yml` và build image theo `github.sha`), và `stage-6-deploy-staging` (triển khai khi bật `vars.STAGING_ENABLED == 'true'`, kiểm tra 3 healthcheck trong 120 s và rollback tự động nếu lỗi).

---

# PHỤ LỤC H. HỒ SƠ THỰC NGHIỆM NGƯỜI DÙNG

## H.1. Danh sách người tham gia (ẩn danh) và kết quả hai vòng

**Bảng H.1. Kết quả thực nghiệm trên 12 người dùng (Vòng 1 và Vòng 2)**

| Mã | Nhóm | Mô tả ẩn danh | Tác vụ V1 | Tác vụ V2 | SUS V1 | SUS V2 | Chênh lệch |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| U01 | Ứng viên | Sinh viên năm 4 CNPM | 4/5 | 5/5 | 70,0 | 87,5 | +17,5 |
| U02 | Ứng viên | Sinh viên năm 4 KHMT | 4/5 | 5/5 | 72,5 | 85,0 | +12,5 |
| U03 | Ứng viên | Sinh viên năm 4 Tài chính | 3/5 | 4/5 | 62,5 | 80,0 | +17,5 |
| U04 | Ứng viên | Sinh viên năm 3 Marketing | 4/5 | 5/5 | 67,5 | 82,5 | +15,0 |
| U05 | Ứng viên | Fresher Java Backend | 5/5 | 5/5 | 75,0 | 90,0 | +15,0 |
| U06 | Ứng viên | Junior Frontend (1,5 năm) | 4/5 | 5/5 | 72,5 | 87,5 | +15,0 |
| U07 | Ứng viên | Sinh viên chuyển ngành Data | 3/5 | 4/5 | 65,0 | 77,5 | +12,5 |
| U08 | Tuyển dụng | HR Specialist phần mềm | 4/5 | 5/5 | 67,5 | 85,0 | +17,5 |
| U09 | Tuyển dụng | Talent Acquisition SME | 4/5 | 5/5 | 65,0 | 82,5 | +17,5 |
| U10 | Tuyển dụng | Chuyên viên tuyển dụng bán lẻ | 4/5 | 4/5 | 70,0 | 82,5 | +12,5 |
| U11 | Hội đồng PV | Tech Lead Backend | 5/5 | 5/5 | 75,0 | 87,5 | +12,5 |
| U12 | Hội đồng PV | Senior Fullstack Engineer | 4/5 | 5/5 | 72,5 | 85,0 | +12,5 |
| | **Tổng / TB** | **12 người dùng mục tiêu** | **80,0% (48/60)** | **95,0% (57/60)** | **69,5** | **84,5** | **+15,0** |

## H.2. Thang đo SUS sử dụng trong thực nghiệm

Mỗi người tham gia đánh giá 10 câu chuẩn của Brooke [4] trên thang Likert 1–5 (câu lẻ lấy điểm trừ 1, câu chẵn lấy 5 trừ điểm, nhân tổng với 2,5 để quy về thang 100): (1) muốn sử dụng hệ thống thường xuyên; (2) thấy hệ thống phức tạp không cần thiết; (3) thấy hệ thống dễ sử dụng; (4) cần hỗ trợ kỹ thuật mới dùng được; (5) các chức năng tích hợp mạch lạc; (6) thấy có nhiều điểm thiếu nhất quán; (7) đa số người dùng sẽ nhanh làm quen; (8) thấy hệ thống cồng kềnh khi thao tác; (9) cảm thấy tự tin khi sử dụng; (10) phải học nhiều thứ trước khi bắt đầu dùng.

---

# PHỤ LỤC I. BÁO CÁO KIỂM TRA TRÙNG LẶP

> **[VỊ TRÍ CHÈN BÁO CÁO KIỂM TRA TRÙNG LẶP]**  
> *Chèn báo cáo kết quả kiểm tra trùng lặp học thuật theo quy định của Khoa Công nghệ Thông tin, Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh trước khi nộp bản chính thức.*

---

# PHỤ LỤC J. MINH CHỨNG KẾT QUẢ NỔI BẬT

Các minh chứng định lượng có thể kiểm tra trực tiếp trong repository và môi trường chạy thật:

- Mô hình học sâu đa ngôn ngữ: mã huấn luyện (`train_transformer.py`), trọng số (`models/transformer_backbone_finetuned/model.safetensors`, `models/cv_jd_transformer_biencoder.pt`) và tệp kết quả `models/evaluation_metrics.json` ghi nhận Macro F1 = 69,52% (+30,42% so với Zero-Shot), MAE = 10,82 và độ trễ CPU 54,2 ms.
- Quy mô và độ hoàn thiện sản phẩm: 71.040 dòng mã lõi và kiểm thử trên 274 tệp, 130 API có Swagger OpenAPI 3.0, 38 bảng MySQL quản lý bằng Flyway V1–V8, 33 tuyến Frontend song ngữ VI–EN với 0/32 tràn ngang di động 390 px và 0 cảnh báo `impeccable detect`.
- Kiểm chứng tự động toàn trình: 142/142 JUnit 5 Backend PASS, 4/4 AI Engine unittest PASS, 15/15 bộ Playwright E2E PASS và độ phủ JaCoCo 61,1%–100% ở các mô-đun cốt lõi.

---

# PHỤ LỤC K. HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG

## K.1. Yêu cầu môi trường và cài đặt

- Cách 1 — Chạy bằng Docker Compose (khuyến nghị): cài Docker Desktop ≥ 24.0; sao chép `.env.example` thành `.env`, rồi chạy `docker compose up --build -d` tại thư mục gốc `ai-recruitment-platform`. Kiểm tra trạng thái bằng `docker compose ps`, sau đó truy cập web tại `http://localhost:5173`, Swagger tại `http://localhost:8080/swagger-ui/index.html` và AI Health tại `http://localhost:8000/health`.
- Cách 2 — Chạy trực tiếp trên máy phát triển: cài JDK 22, Maven 3.9+, Node.js 22+, MySQL 8.0 và Python 3.12 (cài `requirements.txt` trong `../talentbridge-ai-engine`). Tạo CSDL `ai_recruitment_db` và nạp hai tệp `docs/phase-2-design/02_DATABASE_SCHEMA_DDL.sql`, `03_SEED_DATA.sql` (Flyway tự chạy V2–V8 khi Backend khởi động). Sau đó lần lượt khởi chạy AI Engine (`python main.py` cổng 8000), Backend (`mvn spring-boot:run` cổng 8080) và Frontend (`npm install && npm run dev -- --port 5173`).

## K.2. Tài khoản dùng thử cho Hội đồng

Trang `/login` có sẵn nút đăng nhập nhanh cho ba vai trò với mật khẩu chung `Password@123` (Bảng K.1).

**Bảng K.1. Tài khoản dùng thử cho Hội đồng đánh giá**

| Vai trò | Email | Mật khẩu | Chức năng chính để kiểm tra |
| :--- | :--- | :---: | :--- |
| Ứng viên | `nguyenvanan.it@gmail.com` | `Password@123` | Lọc đa kỹ năng AND/OR (`/jobs`), xem AI Match 96%, dùng CV Builder WYSIWYG + Ctrl+Z + tải PDF (`/cv-builder`), tính lương (`/tools/salary`), theo dõi đơn (`/applications`) và nhắn tin (`/messages`) |
| Nhà tuyển dụng (Admin) | `recruiter.vng@vng.com.vn` | `Password@123` | Đăng/sửa tin (`/employer`), duyệt và chuyển vòng hàng loạt + hẹn PV `.ics` (`/employer/applicants`), thống kê phễu thật + xuất CSV (`/employer/analytics`), Talent Pool (`/employer/talent-pool`), quản lý đội ngũ (`/employer/team`) |
| Quản trị viên | `admin@talentbridge.vn` | `Password@123` | Tổng quan KPI và sức khỏe AI (`/admin`), quản lý người dùng (`/admin/users`), kiểm duyệt công ty/tin (`/admin/moderation`), duyệt đánh giá (`/admin/reviews`), từ điển 105 kỹ năng (`/admin/skills`), Audit/Email Logs (`/admin/audit-logs`) |
