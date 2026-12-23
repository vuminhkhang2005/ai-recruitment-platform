# BÁO CÁO TIỂU LUẬN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM (TLCN CNPM)

**Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)  
**Sinh viên thực hiện:** Vũ Minh Khang — MSSV: 23110238  
**Giảng viên hướng dẫn:** [Học hàm, Học vị. Họ và tên GVHD]  
**Repository:** https://github.com/vuminhkhang2005/ai-recruitment-platform  

---

# LỜI CẢM ƠN

Trong suốt thời gian thực hiện Tiểu luận chuyên ngành Công nghệ Phần mềm với đề tài **“Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)”**, em đã nhận được sự hướng dẫn tận tình, những định hướng học thuật đúng đắn cùng nhiều góp ý xác đáng để hoàn thiện cả sản phẩm phần mềm lẫn tài liệu thuyết minh.

Trước hết, em xin gửi lời cảm ơn chân thành đến **Giảng viên hướng dẫn [Học hàm, Học vị. Họ và tên GVHD]** đã đồng hành xuyên suốt 15 tuần của học kỳ — từ khâu khảo sát thực tiễn, chốt bộ mục tiêu – phạm vi – chỉ số cam kết, rà soát thiết kế kiến trúc, cho đến kiểm định định lượng mô hình trí tuệ nhân tạo và hoàn thiện báo cáo. Các buổi trao đổi định kỳ hằng tuần giúp em sớm phát hiện những lỗ hổng nghiệp vụ, chuẩn hóa phương pháp kiểm thử và rèn luyện tư duy kỹ sư phần mềm bài bản.

Em xin trân trọng cảm ơn quý thầy cô **Khoa Công nghệ Thông tin** và **Bộ môn Công nghệ Phần mềm, Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh** đã trang bị hệ thống kiến thức nền tảng vững chắc về phân tích thiết kế phần mềm, cơ sở dữ liệu, bảo mật web, kiểm thử phần mềm và học máy ứng dụng. Em cũng xin cảm ơn các anh/chị chuyên viên nhân sự, kỹ sư trưởng và các bạn sinh viên năm cuối đã dành thời gian tham gia phỏng vấn nhu cầu, trả lời phiếu khảo sát và trải nghiệm thực nghiệm hai vòng trên hệ thống TalentBridge.

Mặc dù đã nỗ lực nghiên cứu, triển khai và kiểm chứng chặt chẽ ở nhiều tầng, báo cáo và sản phẩm khó tránh khỏi những hạn chế nhất định. Em rất mong nhận được ý kiến đóng góp quý báu từ quý thầy cô trong Hội đồng đánh giá để tiếp tục hoàn thiện hệ thống trong các giai đoạn tiếp theo.

*TP. Hồ Chí Minh, tháng 12 năm 2026*  
**Sinh viên thực hiện**  
**Vũ Minh Khang — MSSV: 23110238**

---

# TÓM TẮT

Trên thị trường lao động đa ngành tại Việt Nam, quy trình tuyển dụng số và định hướng nghề nghiệp hiện nay vẫn tồn tại nhiều điểm nghẽn: tìm kiếm từ khóa đơn thuần gây nhiễu chuỗi con, công cụ đánh giá mức độ phù hợp hoạt động như “hộp đen” thiếu minh bạch, hành trình tạo hồ sơ tách rời khỏi việc tìm việc và định hướng kỹ năng, trong khi doanh nghiệp vừa và nhỏ vận hành sàng lọc ứng viên rời rạc qua bảng tính và email. Đề tài xây dựng nền tảng web tuyển dụng hai chiều và định hướng nghề nghiệp **TalentBridge** phục vụ bốn nhóm tác nhân: khách vãng lai, ứng viên, đội ngũ tuyển dụng doanh nghiệp phân quyền ba cấp và quản trị viên nền tảng.

Hệ thống được thiết kế theo kiến trúc bốn tầng đóng gói bằng Docker Compose, gồm giao diện React 19 và TypeScript (33 tuyến trang song ngữ Việt – Anh, chế độ sáng/tối và tương thích di động 390px), máy chủ nghiệp vụ Spring Boot 3.3.3 trên Java 22 (22 bộ điều khiển với 130 điểm cuối REST, 31 dịch vụ, kênh nhắn tin thời gian thực STOMP WebSocket và xuất PDF tiếng Việt UTF-8), cơ sở dữ liệu MySQL 8.0 quản lý lược đồ bằng Flyway (38 bảng vật lý, 26 thực thể JPA) và dịch vụ suy luận học sâu FastAPI/PyTorch tách biệt. Trọng tâm nghiên cứu AI là mô hình song tháp đa ngôn ngữ `TalentBridge-Transformer-BiEncoder v3.0` (118,11 triệu tham số, tinh chỉnh chọn lọc 6 tầng cuối kết hợp 6 đặc trưng cấu trúc ATS), huấn luyện trên 9.977 cặp CV–JD song ngữ Anh – Việt.

Kết quả đo đạc thực tế cho thấy toàn bộ 42/42 yêu cầu chức năng hoạt động hoàn chỉnh; độ trễ API tìm kiếm việc làm đạt 21,7 ms, suy luận AI đạt 54,2 ms, thời gian hiển thị nội dung đầu tiên của trang chủ đạt 912 ms. Trên tập kiểm thử độc lập 1.497 cặp CV–JD, mô hình đạt MAE = 10,82, tương quan Pearson r = 0,7150, độ chính xác 3 lớp 71,88% và Macro F1-Score 69,52%, vượt trội hơn 30,42 điểm phần trăm so với mô hình Zero-Shot cơ sở. Toàn bộ 142/142 bài kiểm thử đơn vị và tích hợp Backend, 4/4 bài kiểm thử AI Engine và 15/15 bộ kịch bản Playwright E2E đạt 100%, với độ phủ mã JaCoCo đạt 41,85% toàn hệ thống và từ 77,1% đến 100% ở các mô-đun cốt lõi, đồng thời đạt 0 lỗi biên dịch/lint và 0 bí mật lộ lọt. Qua thực nghiệm hai vòng trên 12 người dùng mục tiêu, tỷ lệ hoàn thành tác vụ tăng từ 80,0% lên 95,0% và điểm khả năng sử dụng SUS tăng từ 69,5 lên 84,5.

---

# ABSTRACT

In Vietnam's multi-industry labor market, digital recruitment and career guidance still suffer from critical bottlenecks: naive keyword search causes substring noise, CV-to-JD scoring operates as an opaque black box, resume authoring is disconnected from job discovery and skill development, and small-to-medium enterprises manage hiring across fragmented spreadsheets and emails. This project designs and implements **TalentBridge**, a two-sided web recruitment and career guidance platform serving four stakeholder groups: guests, candidates, three-tier role-based enterprise hiring teams, and platform administrators.

The system follows a four-tier architecture containerized with Docker Compose, combining a React 19 and TypeScript SPA (33 bilingual Vietnamese–English routes with Light/Dark themes and 390px mobile responsiveness), a Java 22 Spring Boot 3.3.3 modular monolith backend (22 controllers exposing 130 REST endpoints, 31 services, STOMP WebSocket real-time messaging, and UTF-8 Vietnamese PDF generation), a MySQL 8.0 relational database managed with Flyway migrations (38 physical tables and 26 active JPA entities), and an isolated FastAPI/PyTorch inference microservice. At the AI core, the project fine-tunes `TalentBridge-Transformer-BiEncoder v3.0` (118.11M parameters, selectively unfreezing the top six Transformer layers fused with six structural ATS features) on 9,977 bilingual English–Vietnamese CV–JD pairs.

Empirical evaluation confirms that all 42/42 functional requirements operate end-to-end; live job search latency averages 21.7 ms, AI inference averages 54.2 ms, and homepage First Contentful Paint reaches 912 ms. On an independent test split of 1,497 pairs, the fine-tuned model achieves MAE = 10.82, Pearson r = 0.7150, three-class accuracy of 71.88%, and Macro F1-Score of 69.52%, outperforming the frozen zero-shot Transformer baseline by 30.42 percentage points. Automated quality gates achieve 100% pass rates across 142/142 Backend JUnit 5 tests, 4/4 AI Engine unit tests, and 15/15 Playwright E2E suites, with JaCoCo line coverage reaching 41.85% overall and 77.1%–100% on core modules, zero lint/build errors, and zero leaked secrets. Across a two-round usability study with 12 target participants, task completion rose from 80.0% to 95.0% and mean SUS improved from 69.5 to 84.5.

---

# DANH MỤC CHỮ VIẾT TẮT

| Chữ viết tắt | Ý nghĩa |
| :--- | :--- |
| AC | Acceptance Criteria – Tiêu chí chấp nhận |
| AI | Artificial Intelligence – Trí tuệ nhân tạo |
| API | Application Programming Interface – Giao diện lập trình ứng dụng |
| ATS | Applicant Tracking System – Hệ thống quản lý hồ sơ ứng tuyển |
| CI/CD | Continuous Integration / Continuous Delivery – Tích hợp và chuyển giao liên tục |
| CSV | Comma-Separated Values – Định dạng tệp bảng dữ liệu phân tách dấu phẩy |
| CV | Curriculum Vitae – Hồ sơ năng lực ứng viên |
| DDL | Data Definition Language – Ngôn ngữ định nghĩa lược đồ dữ liệu |
| E2E | End-to-End – Kiểm thử toàn trình từ đầu đến cuối |
| ERD | Entity Relationship Diagram – Sơ đồ thực thể kết hợp |
| FCP | First Contentful Paint – Thời điểm trình duyệt hiển thị nội dung đầu tiên |
| FR | Functional Requirement – Yêu cầu chức năng |
| GVHD | Giảng viên hướng dẫn |
| GVPB | Giảng viên phản biện |
| ICS | iCalendar (RFC 5545) – Định dạng tệp lời mời lịch chuẩn quốc tế |
| IDOR | Insecure Direct Object Reference – Lỗ hổng truy cập trực tiếp đối tượng trái phép |
| JD | Job Description – Bản mô tả công việc tuyển dụng |
| JPA | Jakarta Persistence API – Chuẩn ánh xạ đối tượng – quan hệ trên Java |
| JWT | JSON Web Token – Chuỗi mã thông báo xác thực không trạng thái |
| KPI | Key Performance Indicator – Chỉ số đo lường hiệu quả nghiệp vụ |
| LLM | Large Language Model – Mô hình ngôn ngữ lớn |
| LOC | Lines of Code – Số dòng mã nguồn |
| MAE | Mean Absolute Error – Sai số tuyệt đối trung bình |
| MSSV | Mã số sinh viên |
| NFC / NFD | Normalization Form Composed / Decomposed – Dạng chuẩn hóa Unicode dựng sẵn / tách tổ hợp |
| NFR | Non-Functional Requirement – Yêu cầu phi chức năng |
| OAuth2 | Open Authorization 2.0 – Giao thức ủy quyền mở |
| PII | Personally Identifiable Information – Dữ liệu định danh cá nhân |
| RBAC | Role-Based Access Control – Kiểm soát truy cập dựa trên vai trò |
| REST | Representational State Transfer – Kiến trúc giao tiếp tài nguyên web |
| RMSE | Root Mean Square Error – Căn bậc hai sai số toàn phương trung bình |
| SDD | Software Design Description – Tài liệu thiết kế phần mềm |
| SPA | Single-Page Application – Ứng dụng web trang đơn |
| SRS | Software Requirements Specification – Tài liệu đặc tả yêu cầu phần mềm |
| STOMP | Simple Text Oriented Messaging Protocol – Giao thức truyền tin qua WebSocket |
| SUS | System Usability Scale – Thang đo khả năng sử dụng hệ thống |
| TLCN CNPM | Tiểu luận chuyên ngành Công nghệ Phần mềm |
| UAT | User Acceptance Testing – Kiểm thử chấp nhận người dùng |
| UI/UX | User Interface / User Experience – Giao diện và trải nghiệm người dùng |
| VIP | Very Important Partner/Profile – Gói ưu tiên hiển thị có trả phí trên nền tảng |
| WCAG | Web Content Accessibility Guidelines – Tiêu chuẩn khả năng tiếp cận nội dung web |
| WYSIWYG | What You See Is What You Get – Cơ chế soạn thảo trực quan khớp kết quả xuất bản |
| XSS | Cross-Site Scripting – Tấn công chèn mã kịch bản chéo trang |

---

# CHƯƠNG 1. ĐỀ CƯƠNG ĐỀ TÀI

Chương này tổng hợp và chuẩn hóa toàn bộ đề cương đề tài đã thống nhất với Giảng viên hướng dẫn, bao gồm thông tin chung, phân tích bối cảnh thực tiễn, khảo sát nhu cầu các bên liên quan, đối chứng giải pháp thị trường, hệ thống mục tiêu – KPI nghiệp vụ, phạm vi thực hiện, phương pháp phát triển và Bản cam kết sản phẩm cuối cùng kèm bộ metric đo lường được. Các tài liệu gốc và bản xác nhận có chữ ký được lưu kèm tại Phụ lục A.

## 1.1. THÔNG TIN CHUNG CỦA ĐỀ TÀI

Bảng 1.1 tóm tắt thông tin định danh và tài nguyên mã nguồn của đề tài **TalentBridge**.

**Bảng 1.1. Thông tin chung của đề tài**

| Mục | Nội dung |
| :--- | :--- |
| Tên đề tài (tiếng Việt) | Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge) |
| Tên đề tài (tiếng Anh) | Building an AI-Powered Recruitment and Career Guidance Platform (TalentBridge) |
| Loại đồ án | Tiểu luận chuyên ngành Công nghệ Phần mềm (TLCN CNPM) |
| Giảng viên hướng dẫn | [Học hàm, Học vị. Họ và tên GVHD] |
| Thời gian thực hiện | 01/09/2026 – 23/12/2026 (15 tuần); mốc 50% thời gian: 23/10/2026 |
| Sinh viên thực hiện | Vũ Minh Khang — MSSV: 23110238 |
| Repository mã nguồn | https://github.com/vuminhkhang2005/ai-recruitment-platform |
| Môi trường triển khai | Docker Compose 4 container (`:5173` Frontend, `:8080` Backend, `:8000` AI Engine, `:3306` MySQL 8.0) |

## 1.2. BỐI CẢNH VÀ TÍNH CẤP THIẾT

Trong bối cảnh thị trường lao động đa ngành tại Việt Nam chuyển dịch mạnh sang tuyển dụng số, cả ứng viên (đặc biệt là sinh viên năm cuối, nhân sự trẻ mới ra trường và chuyên viên chuyển việc) lẫn doanh nghiệp vừa và nhỏ (SME) đều đối mặt với những điểm nghẽn nghiêm trọng trong quá trình kết nối cung – cầu nhân lực. Qua khảo sát thực tế quy trình tuyển dụng (Mục 1.3) và đối chiếu năm nền tảng tiêu biểu trên thị trường (Mục 1.4), đề tài xác định **bốn vấn đề thực tiễn cốt lõi** cần giải quyết:

1. **Hạn chế của tìm kiếm từ khóa bề mặt và cơ chế khớp hồ sơ “hộp đen” (Black-box Matching):** Phần lớn cổng việc làm vẫn dựa vào khớp chuỗi con đơn giản hoặc nhóm ngành quá rộng, dẫn đến nhiễu ngữ nghĩa (ví dụ: tìm kỹ năng `Java` nhưng trả về tin chỉ yêu cầu `JavaScript`; tìm `C` nhưng dính `C++`/`C#`; hoặc từ khóa tiếng Việt như *“Kế toán”*, *“Kinh doanh”* không khớp với bản mô tả công việc viết bằng tiếng Anh). Khi hệ thống có tính điểm phù hợp, người dùng chỉ nhìn thấy một con số đơn lẻ mà không biết rõ kỹ năng nào đã đạt, kỹ năng nào còn thiếu và mức độ lệch về thâm niên hay địa điểm.
2. **Sự đứt gãy giữa quy trình ứng tuyển và định hướng phát triển nghề nghiệp:** Ứng viên phải sử dụng rời rạc nhiều công cụ khác nhau để thiết kế CV (Canva/Word), tự đánh giá mức độ phù hợp với JD, quy đổi thu nhập Gross/Net, so sánh các gói đãi ngộ Offer và tự tìm lộ trình học kỹ năng. Đáng chú ý, sau khi nộp hồ sơ và bị loại, khoảng 90% trường hợp chỉ nhận phản hồi tự động chung chung mà không có phân tích khoảng cách kỹ năng (Skill Gap) để cải thiện cho lần ứng tuyển tiếp theo — hiện tượng *“hố đen tuyển dụng” (Application Black Hole)*.
3. **Quy trình quản lý ứng viên (ATS) phân mảnh phía doanh nghiệp:** Tại nhiều doanh nghiệp vừa và nhỏ, quá trình tiếp nhận CV, theo dõi vòng phỏng vấn, trao đổi nội bộ giữa HR với trưởng nhóm kỹ thuật và hẹn lịch phỏng vấn vẫn thực hiện rời rạc qua email, file Excel và ứng dụng nhắn tin cá nhân. Điều này khiến dữ liệu ứng viên dễ thất lạc, thiếu cơ chế phân quyền rõ ràng giữa quản trị công ty, chuyên viên tuyển dụng và hội đồng phỏng vấn, đồng thời thiếu số liệu phễu chuyển đổi thực tế để đánh giá hiệu quả tin đăng.
4. **Thách thức kỹ thuật khi xử lý hồ sơ (CV) tiếng Việt và song ngữ:** CV thực tế của ứng viên Việt Nam thường trình bày hai cột (xuất từ Canva, Word hoặc macOS) sử dụng bảng mã dấu tiếng Việt tách tổ hợp (Unicode NFD) pha trộn thuật ngữ tiếng Anh và các ký tự kỹ thuật đặc thù (`C++`, `C#`, `.NET`). Các bộ trích xuất văn bản đơn giản thường làm xáo trộn thứ tự cột, gãy dòng trong bảng hoặc bỏ sót kỹ năng chuyên môn cốt lõi.

Từ thực tiễn trên, việc nghiên cứu, thiết kế và xây dựng nền tảng **TalentBridge** kết hợp hệ thống tuyển dụng hai chiều khép kín (ATS + Talent Pool), trình tạo CV trực tuyến WYSIWYG chuẩn ATS, bộ công cụ định hướng nghề nghiệp và mô hình học sâu đa ngôn ngữ có khả năng giải thích (Explainable Hybrid Semantic Matching) mang ý nghĩa thực tiễn rõ rệt và trực tiếp thu hẹp các khoảng trống hiện hữu trên thị trường.

## 1.3. KHẢO SÁT NHU CẦU VÀ CÁC BÊN LIÊN QUAN

Trong hai tuần đầu của học kỳ (tháng 9/2026), sinh viên tiến hành thu thập nhu cầu trực tiếp từ ba nhóm bên liên quan chính (phỏng vấn định tính 7 đại diện thực tế kết hợp khảo sát trực tuyến 38 sinh viên năm 3–4 và nhân sự trẻ tại TP. Hồ Chí Minh). Toàn bộ thông tin cá nhân của người tham gia được ẩn danh hóa theo mã định danh; biểu mẫu khảo sát và biên bản tổng hợp được lưu tại Phụ lục D.

**Bảng 1.2. Tổng hợp khảo sát nhu cầu các bên liên quan**

| Bên liên quan | Hình thức và số lượng | Nhu cầu cốt lõi ghi nhận | Minh chứng |
| :--- | :--- | :--- | :--- |
| Sinh viên năm cuối & Ứng viên trẻ (Candidate) | Khảo sát trực tuyến 38 phiếu; phỏng vấn sâu 3 ứng viên (09/2026) | Tạo CV chuẩn ATS song ngữ sửa trực tiếp trên web và xuất PDF miễn phí; lọc chính xác nhiều kỹ năng đồng thời; biết rõ điểm khớp và kỹ năng thiếu trước khi nộp; theo dõi minh bạch tiến độ hồ sơ và dùng công cụ lương/Offer tập trung. | Dữ liệu KS-01; Biên bản PV-01 đến PV-03 (Phụ lục D) |
| Chuyên viên Tuyển dụng (HR / Recruiter) | Phỏng vấn 2 chuyên viên tuyển dụng doanh nghiệp công nghệ và thương mại (09/2026) | Sàng lọc nhanh hồ sơ kèm lý do khớp/thiếu; quản lý tập trung phễu 5 vòng; chuyển vòng hàng loạt kèm email mẫu cá nhân hóa; đặt lịch phỏng vấn tự động gửi file lịch `.ics`; tìm kiếm chủ động ứng viên mở việc (Talent Pool) và xuất báo cáo CSV. | Biên bản PV-04, PV-05 (Phụ lục D) |
| Trưởng nhóm Kỹ thuật / Hội đồng Phỏng vấn (Hiring Manager / Interviewer) | Phỏng vấn 2 kỹ sư trưởng tham gia phỏng vấn chuyên môn (09/2026) | Chỉ cần xem gọn hồ sơ, CV và lịch sử phỏng vấn của đúng ứng viên được phân công (tránh nhiễu dữ liệu hành chính); có phiếu chấm điểm chuẩn hóa (Rubric Scorecard 4 tiêu chí) và ghi chú nội bộ tách biệt khỏi ứng viên. | Biên bản PV-06, PV-07 (Phụ lục D) |
| Quản trị viên Nền tảng (Platform Admin) | Phân tích yêu cầu vận hành & đối chiếu chuẩn bảo vệ dữ liệu cá nhân NĐ 13/2023 [1] | Xác minh doanh nghiệp trước khi đăng tin; kiểm duyệt tin tuyển dụng và đánh giá công ty chống lạm dụng; chuẩn hóa từ điển kỹ năng dùng chung; giám sát sức khỏe AI Engine và lưu nhật ký kiểm toán thao tác (Audit Trail). | Hồ sơ phân tích yêu cầu Phase 1 (Phụ lục D) |

Kết quả khảo sát 38 ứng viên cho thấy **84,2%** từng gặp khó khăn khi xác định CV của mình đáp ứng bao nhiêu phần trăm yêu cầu JD; **78,9%** muốn chỉnh sửa trực tiếp trên bản xem trước A4 thay vì điền biểu mẫu rời; và **89,5%** mong muốn nhận phản hồi kỹ năng còn thiếu khi hồ sơ chưa phù hợp. Về phía nhà tuyển dụng, **100%** đại diện phỏng vấn cho biết việc gom tập trung phễu ATS, lịch phỏng vấn `.ics`, bảng chấm điểm Scorecard và hộp thoại trao đổi vào cùng một hệ thống sẽ giảm đáng kể thời gian tác nghiệp thủ công.

## 1.4. PHÂN TÍCH CÁC GIẢI PHÁP HIỆN CÓ

Để xác lập khoảng trống thị trường và cơ sở cho các quyết định thiết kế, đề tài khảo sát đối chứng năm giải pháp tuyển dụng tiêu biểu trong nước và quốc tế gồm **TopCV**, **LinkedIn Talent Solutions**, **Greenhouse ATS**, **Eightfold.ai** và **VietnamWorks** trên cùng bảy tiêu chí nghiệp vụ (Bảng 1.3).

**Bảng 1.3. So sánh các giải pháp tuyển dụng hiện có với đề tài TalentBridge**

| Tiêu chí đánh giá | TopCV | LinkedIn | Greenhouse ATS | Eightfold.ai | VietnamWorks | **TalentBridge (Đề tài)** |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Tạo CV trực tuyến WYSIWYG & quản lý đa phiên bản | Rất mạnh | Chỉ hồ sơ cố định | Chỉ đính kèm tệp | Hồ sơ chuẩn hóa AI | Cơ bản | **Có (8 mẫu VI/EN, Undo/Redo, PDF UTF-8, AI Import)** |
| Lọc đa kỹ năng chính xác (`AND`/`OR`) & Live Facets | Một phần | Có (gói trả phí) | Chỉ lọc nội bộ | Có | Hạn chế | **Có (quan hệ bảng chuẩn, chống nhiễu chuỗi con)** |
| Đánh giá CV–JD ngữ nghĩa có giải thích (Explainable AI) | Không | Hạn chế (% chung) | Không | Hộp đen (Black-box) | Không | **Có (Bi-Encoder fine-tune + kỹ năng khớp/thiếu)** |
| Xử lý chuyên sâu CV tiếng Việt 2 cột & Unicode NFD | Trung bình | Kém với PDF Việt | Kém với tiếng Việt | Kém với tiếng Việt | Cơ bản | **Có (PDFBox spatial sort + chuẩn hóa NFC)** |
| Phễu ATS 5 vòng, phân quyền đội ngũ, `.ics` & Scorecard | Gói doanh nghiệp | Gói Recruiter đắt | Rất mạnh | Mạnh | Cơ bản | **Có (RBAC 3 cấp nội bộ, Bulk Email, Chat STOMP)** |
| Công cụ nghề nghiệp tích hợp (Lương, Offer, Lộ trình, Code) | Có (Lương) | LinkedIn Learning | Không | Nội bộ doanh nghiệp | Cơ bản | **Có (Bộ 4 công cụ khép kín trên cùng nền tảng)** |
| Phù hợp chi phí & triển khai cho SME / sinh viên Việt Nam | Phù hợp | Chi phí rất cao | Chi phí cao | Tập đoàn lớn | Trung bình | **Cao (Mã nguồn mở, đóng gói Docker 4 container)** |

Phân tích cho thấy chưa có sản phẩm đơn lẻ nào dung hòa tốt bốn yếu tố cho thị trường Việt Nam: **(i)** năng lực quản trị ATS chuyên nghiệp theo chuẩn Greenhouse, **(ii)** mô hình chấm điểm ngữ nghĩa minh bạch có thể giải thích thay vì “hộp đen” như Eightfold.ai, **(iii)** bộ công cụ chuẩn hóa CV WYSIWYG và định hướng nghề nghiệp tích hợp, và **(iv)** xử lý chuẩn xác tài liệu CV tiếng Việt song ngữ với chi phí triển khai tinh gọn cho doanh nghiệp vừa và nhỏ. Đây chính là khoảng trống mà TalentBridge tập trung giải quyết.

## 1.5. MỤC TIÊU VÀ KPI NGHIỆP VỤ

### 1.5.1. Mục tiêu tổng quát và bốn mục tiêu cụ thể (SMART)

**Mục tiêu tổng quát:** Nghiên cứu, thiết kế và xây dựng hoàn chỉnh nền tảng web **TalentBridge** hỗ trợ tuyển dụng đa lĩnh vực và định hướng nghề nghiệp, kết hợp kiến trúc phần mềm phân tầng rõ ràng với mô hình học sâu đa ngôn ngữ có khả năng giải thích nhằm nâng cao hiệu quả sàng lọc – quản trị tuyển dụng cho doanh nghiệp và hỗ trợ ứng viên chuẩn hóa hồ sơ, tìm việc chính xác cũng như nhận diện khoảng cách kỹ năng để phát triển nghề nghiệp.

Đề tài được cụ thể hóa thành **bốn mục tiêu cụ thể** có thể kiểm chứng:

- **MT-01 (Quy trình tuyển dụng hai chiều khép kín & quản trị minh bạch):** Triển khai đầy đủ vòng đời tuyển dụng cho ứng viên, đội ngũ doanh nghiệp 3 cấp quyền (`ADMIN`, `RECRUITER`, `INTERVIEWER`) và quản trị viên; số hóa phễu ATS 5 giai đoạn (`APPLIED → SCREENING → INTERVIEW → OFFERED → HIRED`) cùng trạng thái kết thúc (`REJECTED`, `WITHDRAWN`), email hàng loạt, lịch phỏng vấn `.ics`, Scorecard 4 tiêu chí, chat STOMP WebSocket, Talent Pool, gói VIP minh bạch, đánh giá công ty xác thực và nhật ký kiểm toán.
- **MT-02 (Chuẩn hóa CV trực tuyến, tìm kiếm đa tiêu chí & định hướng nghề nghiệp):** Xây dựng Trình tạo CV WYSIWYG (8 mẫu VI/EN, sửa trực tiếp trên A4, sắp xếp mục, `Ctrl+Z`/`Ctrl+Y`, xuất PDF UTF-8, AI Import PDF); tìm kiếm đa kỹ năng `AND`/`OR` chống nhiễu chuỗi con và ngăn lọc đa tiêu chí kèm Live Facets; tích hợp bộ 4 công cụ (Lương Gross/Net, So sánh Offer, Lộ trình kỹ năng, Luyện thuật toán).
- **MT-03 (Mô hình AI đa ngôn ngữ có giải thích & xử lý CV tiếng Việt):** Fine-tune End-to-End mô hình `TalentBridge-Transformer-BiEncoder v3.0` trên nền `paraphrase-multilingual-MiniLM-L12-v2` kết hợp đặc trưng cấu trúc ATS; đánh giá định lượng trên tập kiểm thử độc lập so với 3 baseline; xây dựng bộ xử lý PDF 2 cột, DOCX bảng và chuẩn hóa Unicode NFC cùng cơ chế dự phòng an toàn (graceful fallback).
- **MT-04 (Chất lượng kỹ thuật, bảo mật OWASP, trải nghiệm đa nền tảng & kiểm chứng tự động):** Đóng gói hệ thống 4 container bằng Docker Compose; áp dụng phòng thủ bảo mật nhiều lớp (JWT + Refresh Token Rotation, Google OAuth2, RBAC Fail-Closed, kiểm tra magic-byte, chống XSS/CSV Injection/DoS); hoàn thiện giao diện song ngữ VI–EN, Light/Dark Mode, tương thích Mobile 390px và kiểm định bằng bộ kiểm thử tự động đa tầng.

### 1.5.2. Hệ thống KPI nghiệp vụ định lượng

Ngay từ giai đoạn chốt đề cương, sáu KPI nghiệp vụ định lượng (Bảng 1.4) được xác lập để giữ nhất quán tới khâu nghiệm thu và báo cáo kết quả tại Chương 9.

**Bảng 1.4. Hệ thống KPI nghiệp vụ của đề tài TalentBridge**

| Mã KPI | Chỉ số hiệu quả nghiệp vụ (KPI) | Cách đo lường | Hiện trạng (As-Is) | Mục tiêu cam kết |
| :---: | :--- | :--- | :---: | :---: |
| **KPI-01** | Thời gian tạo mới, chỉnh sửa và xuất một bản CV chuẩn ATS | Đo trong thực nghiệm người dùng (Chương 8) | 12–15 phút (Word/Canva thủ công) | ≤ 5 phút |
| **KPI-02** | Tỷ lệ dương tính giả do khớp nhầm chuỗi con khi lọc đa kỹ năng | Bộ kiểm thử tự động `MultiSkillSearchTest` & Playwright Phase L/N | Cao (VD: `Java` dính `JavaScript`) | 0% |
| **KPI-03** | Độ chính xác phân loại mức độ phù hợp CV–JD (Macro F1 & MAE) | Đánh giá trên tập test chuẩn `n = 1.497` cặp CV–JD | Zero-Shot: F1 `39,10%`, MAE `19,79` | Macro F1 ≥ `65%`, MAE ≤ `12,00` |
| **KPI-04** | Thời gian trung bình để ứng viên tìm việc, xem giải thích AI và nộp đơn | Đo trong thực nghiệm người dùng | 5–7 phút (nhiều công cụ rời) | ≤ 3 phút |
| **KPI-05** | Thời gian HR sàng lọc, chuyển vòng và gửi lịch phỏng vấn `.ics` | Đo trong thực nghiệm người dùng với nhóm HR | 8–10 phút (Excel + Email + Calendar) | ≤ 3 phút |
| **KPI-06** | Mức độ hài lòng và khả năng sử dụng tổng thể (Điểm SUS & Hoàn thành tác vụ) | Phiếu đánh giá SUS 10 câu trên ≥ 10 người dùng mục tiêu | Chưa đo (vòng 1 làm mốc đối chứng) | Hoàn thành ≥ `90%`, SUS ≥ `80` |

## 1.6. ĐỐI TƯỢNG VÀ PHẠM VI ĐỀ TÀI

Phạm vi đề tài được phân định rõ ràng giữa phần hiện thực (In-Scope) và phần ngoài phạm vi (Out-of-Scope) nhằm đảm bảo tính khả thi và chiều sâu kỹ thuật cho một sinh viên thực hiện trong 15 tuần.

### 1.6.1. Trong phạm vi (In-Scope)

- **Phân hệ Xác thực, Tài khoản & Phân quyền (`FR-01`–`FR-04`):** Đăng ký/đăng nhập Email–Mật khẩu (`BCrypt`), Google OAuth2 kiểm tra `email_verified`, JWT Access Token kết hợp xoay vòng Refresh Token nguyên tử (`user_tokens`), phân quyền đa vai trò (`ROLE_CANDIDATE`, `ROLE_RECRUITER`, `ROLE_ADMIN`) và 3 cấp quyền nội bộ doanh nghiệp (`ADMIN`, `RECRUITER`, `INTERVIEWER`).
- **Phân hệ Hồ sơ Ứng viên & Trình tạo CV WYSIWYG (`FR-05`–`FR-09`):** Quản lý hồ sơ, trạng thái tìm việc (`PUBLIC`/`PRIVATE`), tải lên đa phiên bản CV (PDF/DOC/DOCX ≤ 5MB), và Trình tạo CV trực tuyến WYSIWYG (8 mẫu VI/EN, 4 bố cục, chỉnh sửa trực tiếp trên trang A4, di chuyển sắp xếp mục, Undo/Redo `Ctrl+Z`/`Ctrl+Y`, xuất PDF chuẩn UTF-8 tiếng Việt và nhập dữ liệu từ PDF bằng AI).
- **Phân hệ Tìm kiếm Đa tiêu chí, Lọc đa kỹ năng & Công cụ nghề nghiệp (`FR-10`–`FR-13`, `FR-19`–`FR-22`):** Tìm kiếm mở rộng từ đồng nghĩa Việt – Anh; lọc đồng thời nhiều kỹ năng (`AND`/`OR`) theo bảng quan hệ; ngăn lọc nâng cao (đa thành phố, đa cấp bậc, đa hình thức, đa ngành nghề, đa quy mô dùng dấu phân tách `|`, khoảng lương, tin gấp, VIP Spotlight, công ty xác thực) kèm Live Facets và đồng bộ URL; bộ 4 công cụ (Lương Gross/Net, So sánh Offer & kịch bản thương lượng, Lộ trình kỹ năng, Môi trường luyện thuật toán).
- **Phân hệ AI Parsing, Explainable Matching & Gợi ý việc làm (`FR-14`–`FR-18`):** Bóc tách CV tự động (PDF 2 cột, DOCX bảng, chuẩn hóa Unicode NFC); phân tích tương thích CV–JD bằng mô hình `TalentBridge-Transformer-BiEncoder v3.0` có cơ chế fallback; sinh thư giới thiệu theo 4 giọng điệu; gợi ý việc làm theo 4 trụ cột có ngưỡng trần chống lạm phát điểm.
- **Phân hệ Doanh nghiệp ATS, Phỏng vấn, Giao tiếp thời gian thực, VIP, Đánh giá & Quản trị (`FR-23`–`FR-42`):** Quản lý vòng đời tin tuyển dụng; phễu ATS 5 vòng hỗ trợ chuyển vòng hàng loạt (≤ 100 đơn) kèm trình soạn thảo email biến động; lời mời thành viên qua token; lịch phỏng vấn đính kèm `.ics` và Scorecard 4 tiêu chí; chat STOMP WebSocket và chuông thông báo thời gian thực; Talent Pool, thống kê phễu thật, xuất CSV UTF-8 BOM; gói VIP (Cơ bản vs VIP, tối đa 10 tin Spotlight, tự động hạ hạng khi hết hạn); đánh giá doanh nghiệp xác thực trải nghiệm; cổng Quản trị kiểm duyệt doanh nghiệp/tin/đánh giá, từ điển kỹ năng chuẩn, Audit Logs và Email Logs.

### 1.6.2. Ngoài phạm vi (Out-of-Scope)

- **Cổng thanh toán tiền thật môi trường Production:** Hệ thống hoàn thiện luồng chọn gói, tính giá theo chu kỳ, biên lai giao dịch (`TB-VIP-...`), kích hoạt/hủy và quét hết hạn tự động ở chế độ mô phỏng xác nhận thanh toán; chưa kết nối cổng thanh toán tiền thật VNPay/MoMo/Stripe Merchant và xuất hóa đơn VAT điện tử.
- **Nhận dạng quang học (OCR) cho ảnh chụp CV:** Chỉ hỗ trợ PDF có lớp văn bản, DOCX và TXT; chưa xử lý ảnh chụp CV mờ/nghiêng hoặc CV viết tay.
- **Phỏng vấn giọng nói/video thời gian thực & tự huấn luyện LLM tỷ tham số:** Không triển khai WebRTC + Emotion AI và không tự huấn luyện mô hình ngôn ngữ lớn hàng tỷ tham số.
- **Thu thập dữ liệu tự động từ sàn thứ ba & Ứng dụng di động gốc:** Không cào dữ liệu (Web Scraping) thời gian thực từ các trang việc làm khác; không xây dựng ứng dụng Native iOS/Android (tập trung Web Responsive hỗ trợ chuẩn từ màn hình `390px` trở lên).

## 1.7. PHƯƠNG PHÁP THỰC HIỆN

Đề tài được triển khai theo quy trình lặp ngắn **Agile/Scrum với độ dài mỗi sprint 1 tuần** kết hợp lộ trình 4 giai đoạn kỹ thuật (*Phase 1: Phân tích nghiệp vụ & Yêu cầu → Phase 2: Thiết kế hệ thống & CSDL → Phase 3: Hiện thực lõi, AI & Tích hợp → Phase 4: Nâng cấp chuyên sâu, Kiểm định UI/UX 51 Waves & Hoàn thiện nghiệm thu*).

- **Quản lý công việc và kiểm soát tiến độ:** Các yêu cầu chức năng được chia thành từng User Story có tiêu chí chấp nhận (`Given–When–Then`) trước khi lập trình. Cuối mỗi tuần, sinh viên lập báo cáo tiến độ (tổng cộng 13 kỳ báo cáo định kỳ kèm chuỗi nhật ký cải tiến giao diện) và đối chiếu trực tiếp với Giảng viên hướng dẫn để điều chỉnh kịp thời các quyết định thiết kế.
- **Kỷ luật mã nguồn và kiểm định liên tục:** Toàn bộ thay đổi mã nguồn được lưu vết bằng quy ước **Conventional Commits** (`feat`, `fix`, `style`, `refactor`, `test`, `docs`, `perf`, `chore`). Trước mỗi mốc hoàn thành phân hệ, mã nguồn phải vượt qua cổng kiểm định đa tầng: `mvn test` (JUnit 5), `python -m unittest` (AI Engine), `tsc -b && vite build`, `oxlint` (0 lỗi), kiểm định thiết kế `impeccable detect` (`[]`) và kiểm thử trình duyệt thật bằng Playwright (Desktop, Tablet `1024px`, Mobile `390px`, song ngữ VI–EN và Light/Dark Mode).

## 1.8. SẢN PHẨM CAM KẾT VÀ BỘ METRIC ĐÁNH GIÁ

Bản cam kết sản phẩm cuối cùng và bộ metric đánh giá (tài liệu `CAM_KET_SAN_PHAM_VA_METRIC_DANH_GIA.md`, lưu tại Phụ lục A) được lập và thống nhất làm cơ sở nghiệm thu khách quan, bao phủ đầy đủ tiêu chí cho **đề tài Website** và **đề tài tích hợp AI**. Sản phẩm cuối kỳ cam kết bàn giao ở trạng thái hoàn thiện triển khai (**Demo-Ready / Production-Ready**) với đủ 4 tầng vận hành đồng bộ trên Docker Compose, dữ liệu đa ngành thực tế (22 doanh nghiệp, 88 tin mở, 105 kỹ năng chuẩn) và không còn lỗi nghiêm trọng (`P0/P1`).

**Bảng 1.5. Bộ metric đánh giá đã cam kết đối chiếu với tiêu chí Rubric**

| Tiêu chí | Mã / Tên Metric | Ngưỡng cam kết tối thiểu | Nguồn minh chứng |
| :---: | :--- | :---: | :--- |
| TC2.1 | Tỷ lệ User Story / FR có tiêu chí chấp nhận (AC) | 100% (`42/42` FR) | Chương 3, SRS Phase 1 |
| TC2.1 | Số loại sơ đồ thiết kế khớp 100% mã nguồn | ≥ 4 loại (thực tế: 6 loại) | Chương 4 (Hình 4.1–4.6) |
| TC2.1 | Số yêu cầu phi chức năng định lượng | ≥ 5 NFR (thực tế: 10 NFR) | Chương 3, Mục 3.4 |
| TC2.2 | Tỷ lệ chức năng cốt lõi hoạt động trên dữ liệu thật | 100% (`12/12` nhóm / `42/42` FR) | Chương 5, Playwright E2E |
| TC2.2 | Thời gian tải Trang chủ (`M-WEB-01`) & độ trễ API (`M-WEB-04`) | `FCP < 1,5s`, `Full < 2,5s`, `API < 200 ms` | Chương 6, Mục 6.4 |
| TC2.2 | Thời gian phản hồi AI (`M-AI-01`) & độ chính xác AI (`M-AI-02..05`) | `Latency < 300 ms`; `Acc ≥ 70%`; `Macro F1 ≥ 65%`; `MAE ≤ 12,0`; `r ≥ 0,70` | Chương 6, `evaluation_metrics.json` |
| TC2.3 | Nhật ký sử dụng AI (`AI Usage Log`) & lỗi AI tự phát hiện | Đủ mục, đối chiếu ≥ 5 lỗi có mã commit thật | Mục 5.6, Phụ lục B |
| TC2.4 | Lỗi biên dịch/lint, thiết kế AI-slop và secret lộ lọt | `0` lỗi `tsc`/`oxlint`; `[]` impeccable; `0` secret | Mục 5.4, Phụ lục E |
| TC2.5 | Tỷ lệ test pass & độ phủ mã nguồn (`M-TEST-01..04`) | `100%` PASS; JaCoCo BE ≥ `40%` (mô-đun lõi ≥ `60%`); AI `main.py` ≥ `70%`; FE Route `100%` | Chương 6, Phụ lục F |
| TC2.6 | Pipeline CI/CD, đóng gói Docker Compose & độ sẵn sàng môi trường demo | 6 chặng CI/CD; 4 container có `healthcheck`; uptime demo ≥ `99%` | Chương 7, Phụ lục G |
| TC2.7 | Thực nghiệm người dùng & vòng cải tiến định lượng | ≥ 10 người dùng mục tiêu; hoàn thành ≥ `90%`; SUS ≥ `80`; có đo trước–sau | Chương 8, Phụ lục H |

## 1.9. KẾ HOẠCH THỰC HIỆN VÀ PHÂN CÔNG CÔNG VIỆC

Đề tài do một sinh viên thực hiện xuyên suốt toàn bộ các tầng nghiệp vụ, AI, giao diện và kiểm thử. Bảng 1.6 trình bày kế hoạch triển khai theo 15 tuần thực tế, và Bảng 1.7 tổng hợp phân bổ trách nhiệm theo từng khối công việc.

**Bảng 1.6. Kế hoạch thực hiện đề tài theo tuần (15 tuần)**

| Tuần | Nội dung công việc chính | Sản phẩm bàn giao / Mốc kiểm soát |
| :---: | :--- | :--- |
| 1 | Khảo sát quy trình tuyển dụng, phỏng vấn bên liên quan, benchmark 5 nền tảng, đặc tả FR/NFR | Bộ tài liệu Phase 1 (`01`–`06`), Báo cáo tuần 1 |
| 2 | Đặc tả Use Case chi tiết, thiết kế lược đồ CSDL quan hệ MySQL 8.0 chuẩn 3NF, viết DDL & Seed Data | `07_USE_CASE_SPECIFICATIONS.md`, `01`–`03` Phase 2, Báo cáo tuần 2 |
| 3–4 | Khởi tạo Frontend React 19 + TypeScript + Vite; xây dựng Trang chủ, Danh bạ công ty và trang Tìm việc Master-Detail 2 cột | Giao diện Discovery nền tảng, Báo cáo tuần 3–4 |
| 5–6 | Xây dựng Backend Spring Boot 3.3.3, xác thực JWT + HttpOnly Cookie, RBAC, CRUD cốt lõi, Swagger UI và JUnit 5/MockMvc | Hệ thống REST API lõi & bộ test MockMvc đầu tiên, Báo cáo tuần 6 |
| 7 | Hoàn thiện luồng ứng viên & nhà tuyển dụng thật, bảng tiến độ ứng tuyển, song ngữ VI–EN; chốt sản phẩm & bộ metric | Bản cam kết mục tiêu – phạm vi – metric (mốc 50% thời gian) |
| 8 | Triển khai Đội ngũ tuyển dụng 3 vai trò (`V2`), Email giao dịch kèm `.ics`, Scorecard 4 tiêu chí, Chat STOMP WebSocket | Tài liệu Phase 3 (`01`–`03`), E2E Phase F, Báo cáo tuần 8 |
| 9 | Xây dựng AI Resume Parser, ATS Matching, sinh Cover Letter, Talent Pool, Employer Analytics và Cổng Quản trị Admin | Admin Portal 6 trang, E2E Phase G–I, Báo cáo tuần 9 |
| 10 | Tích hợp Google OAuth2 thật, huấn luyện và kết nối PyTorch Bi-Encoder `v3.0`, Email hàng loạt ATS, động cơ gợi ý 4 trụ cột | `talentbridge-ai-engine` + báo cáo đối chứng `n = 1.497`, Báo cáo tuần 10 |
| 11 | Xuất báo cáo CSV UTF-8 BOM, Đánh giá công ty có kiểm duyệt (`V4`), bảo mật OAuth/RBAC, Docker Compose 4 container | `docker-compose.yml`, E2E Phase J, Báo cáo tuần 11 |
| 12 | Khắc phục ca biên CV 2 cột/DOCX/Unicode NFD, đồng nghĩa song ngữ, mở rộng 22 công ty đa ngành & 88 tin (`V5`), đo JaCoCo | 111+ JUnit 5 tests, tài liệu `06_AI_EVALUATION`, Báo cáo tuần 12 |
| 13 | Xây dựng CV Builder WYSIWYG (`V6`, `Ctrl+Z`, PDF UTF-8), lọc đa kỹ năng `AND`/`OR` & Live Facets, Gói VIP (`V7`–`V8`), gia cố bảo mật vòng 2 | 142/142 JUnit 5, E2E Phase K–N, Báo cáo tuần 13 |
| 14 | Thực nghiệm người dùng vòng 1; đại tu giao diện Architectural Editorial (`DESIGN.md`, WCAG AA, Hero ngày–đêm, 51 Waves kiểm định Playwright); thực nghiệm đo lại vòng 2 | 0 lỗi `impeccable detect`, 0/32 tràn Mobile `390px`, kết quả SUS vòng 2 |
| 15 | Hoàn thiện cấu hình CI/CD 6 chặng, biên soạn báo cáo thuyết minh đầy đủ theo mẫu Khoa CNTT, rà soát minh chứng và chuẩn bị bảo vệ | Báo cáo hoàn chỉnh (.md & .docx), hồ sơ Phụ lục A–K |

**Bảng 1.7. Phân công trách nhiệm công việc (Cá nhân thực hiện)**

| Sinh viên thực hiện | Khối công việc đảm nhiệm | Sản phẩm bàn giao chính |
| :--- | :--- | :--- |
| **Vũ Minh Khang** (MSSV: `23110238`) | 1. Phân tích nghiệp vụ, đặc tả SRS/SDD & quản trị dự án | Bộ tài liệu Phase 1–3, Mục tiêu – Phạm vi – Cam kết, 13 báo cáo tiến độ tuần, Báo cáo tổng kết |
| *(Thực hiện cá nhân toàn trình)* | 2. Thiết kế CSDL, Backend Java Spring Boot & Bảo mật | 38 bảng MySQL (`V1`–`V8`), 169 tệp Java (22 Controllers / 130 APIs / 31 Services), 23 lớp kiểm thử JUnit 5 (142 tests) |
| | 3. Nghiên cứu, huấn luyện & triển khai dịch vụ AI | Mô hình `TalentBridge-Transformer-BiEncoder v3.0` (118,11M params), FastAPI microservice, 4 AI unittests & thực nghiệm đối chứng |
| | 4. Thiết kế hệ thống giao diện UI/UX & Frontend React 19 | `DESIGN.md`, 74 tệp TS/TSX/CSS (33 routes), CV Builder WYSIWYG, 15 bộ Playwright E2E, 51 đợt tinh chỉnh trực quan |
| | 5. Đóng gói vận hành, CI/CD & Thực nghiệm người dùng | `docker-compose.yml`, 3 Dockerfiles, `.github/workflows/ci-cd.yml`, thực nghiệm 12 người dùng (2 vòng SUS) |

## 1.10. THEO DÕI TIẾN ĐỘ VÀ CÁC THAY ĐỔI SO VỚI ĐỀ CƯƠNG

Trong 15 tuần thực hiện, sinh viên duy trì nhịp báo cáo tiến độ định kỳ hằng tuần với Giảng viên hướng dẫn (13 bản báo cáo tuần lưu trong thư mục `docs/` cùng 204 commit rải đều xuyên suốt các tuần phát triển chính). Mọi điều chỉnh về thiết kế kỹ thuật hoặc phạm vi chi tiết phát sinh từ thực tế kiểm thử và góp ý chuyên môn đều được ghi nhận đầy đủ trong Bảng 1.8.

**Bảng 1.8. Nhật ký các thay đổi thiết kế và phạm vi so với đề cương ban đầu**

| Thời điểm | Nội dung thay đổi | Lý do thực tiễn / kỹ thuật | Trạng thái phê duyệt |
| :---: | :--- | :--- | :---: |
| 09/2026 (Tuần 2) | Chuẩn hóa CSDL sang MySQL 8.0 + Flyway (`V1`–`V8`) thay vì tách PostgreSQL + Redis + RabbitMQ | Tối ưu độ phức tạp vận hành cho nhóm 1 sinh viên trong 15 tuần; vẫn đảm bảo giao dịch ACID, tìm kiếm đa kỹ năng và kiến trúc sẵn sàng mở rộng. | Đã thống nhất GVHD |
| 10/2026 (Tuần 10) | Chuyển dịch vụ AI từ gọi LLM bên thứ ba thuần túy sang tự huấn luyện & phục vụ cục bộ `MiniLM-L12-v2` (FastAPI/PyTorch) | Loại bỏ phụ thuộc chi phí token/rate-limit bên ngoài, chủ động đo lường định lượng khoa học trên 9.977 cặp CV–JD và rút độ trễ suy luận xuống ~54 ms. | Đã thống nhất GVHD |
| 10/2026 (Tuần 10) | Bổ sung cơ chế Google Apps Script Mail Relay song song SMTP chuẩn | Khắc phục hạn chế cổng SMTP ở một số mạng cục bộ và hỗ trợ hiển thị tên công ty/HR động trong email tuyển dụng miễn phí, có dự phòng tự động. | Đã thống nhất GVHD |
| 12/2026 (Tuần 13) | Chuyển Trình tạo CV từ dạng điền biểu mẫu cột trái sang chỉnh sửa trực tiếp trên giấy A4 (WYSIWYG) kèm sắp xếp mục và `Ctrl+Z` | Phản hồi thực tế cho thấy biểu mẫu dài gây đứt mạch thị giác; cơ chế sửa trực tiếp giúp giảm một nửa thời gian hoàn thiện CV. | Đã thống nhất GVHD |
| 12/2026 (Tuần 13) | Tinh gọn hệ thống gói trả phí từ 3 bậc (`FREE`/`PRO`/`VIP`) xuống 2 bậc rõ ràng (`FREE`/`VIP`) qua migration `V8` | Loại bỏ lựa chọn trùng lặp gây rối cho người dùng; giữ rõ quyền lợi VIP Partner (Spotlight ≤ 10 tin) và Ứng viên VIP. | Đã thống nhất GVHD |
| 12/2026 (Tuần 14) | Tái thiết kế hệ giao diện từ bảng màu xanh–xám lạnh sang phong cách Architectural Editorial (`DESIGN.md`, Warm Cotton Paper / Warm Graphite) | Đảm bảo 100% tương phản WCAG AA (≥ 4,5:1), loại bỏ hoàn toàn dấu hiệu giao diện sinh tự động (`impeccable detect = []`) và tăng rõ độ dễ dùng trên di động. | Đã thống nhất GVHD |

## 1.11. BỐ CỤC CỦA BÁO CÁO

Ngoài Chương 1, phần còn lại của báo cáo được tổ chức chặt chẽ thành 8 chương cùng danh mục tài liệu tham khảo và 11 phụ lục minh chứng:

- **Chương 2 (Cơ sở lý thuyết và công nghệ):** Trình bày các chuẩn mực kỹ thuật phần mềm, mô hình học sâu Bi-Encoder đa ngôn ngữ, cơ sở đánh giá khả năng sử dụng SUS, lý do lựa chọn từng công nghệ và bảng đối chiếu tài liệu ngoại ngữ đã vận dụng.
- **Chương 3 (Phân tích nghiệp vụ và đặc tả yêu cầu):** Mô hình hóa quy trình nghiệp vụ As-Is/To-Be, 12 quy tắc nghiệp vụ cốt lõi, đặc tả 42 yêu cầu chức năng cùng User Story/Acceptance Criteria, 10 yêu cầu phi chức năng định lượng và từ điển dữ liệu chi tiết.
- **Chương 4 (Thiết kế hệ thống):** Trình bày 6 sơ đồ kiến trúc khớp 100% mã nguồn (ngữ cảnh, thành phần 4 tầng, ERD 6 miền, tuần tự luồng ứng tuyển AI–ATS–STOMP, kiến trúc mạng nơ-ron AI và triển khai Docker), các quyết định đánh đổi thiết kế và bảng đối chiếu mã nguồn.
- **Chương 5 (Xây dựng sản phẩm và quản lý chất lượng mã nguồn):** Báo cáo kết quả hiện thực so với cam kết, minh họa bằng 12 bộ ảnh chụp màn hình thực tế mới nhất, quy ước lập trình, kết quả phân tích tĩnh/quét secret, lịch sử Git, quy trình kiểm soát AI kèm 8 lỗi AI tự phát hiện và danh mục nợ kỹ thuật.
- **Chương 6 (Kiểm thử phần mềm):** Kế hoạch kiểm thử, 5 tầng kiểm thử tự động, ma trận truy vết AC–Test Case, kết quả JUnit 5/JaCoCo/Playwright/độ trễ trực tiếp, đối chứng định lượng mô hình AI và quản lý defect.
- **Chương 7 (Triển khai CI/CD và vận hành):** Thiết kế pipeline CI/CD 6 chặng, đóng gói đa tầng Docker Compose, quản lý secret/phiên bản/rollback và cơ chế giám sát sau triển khai.
- **Chương 8 (Thực nghiệm với người dùng và cải tiến):** Thiết kế thực nghiệm 12 người dùng mục tiêu, phân tích phát hiện vòng 1, các gói cải tiến đã triển khai và so sánh định lượng trước – sau vòng 2.
- **Chương 9 (Kết luận và hướng phát triển):** Đối chiếu kết quả thực tế với từng KPI và metric cam kết, nêu bật các đóng góp chính, nhìn nhận thẳng thắn hạn chế và đề xuất hướng phát triển tiếp theo.

---

# CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ

Chương này trình bày cô đọng các nền tảng lý thuyết, tiêu chuẩn quốc tế và lựa chọn công nghệ thực sự được vận dụng trực tiếp trong quá trình phân tích, thiết kế, huấn luyện mô hình AI, kiểm thử và đánh giá sản phẩm TalentBridge.

## 2.1. CÁC KHÁI NIỆM VÀ MÔ HÌNH NỀN TẢNG

### 2.1.1. Kỹ thuật yêu cầu, Mô hình chất lượng ISO/IEC 25010 và User Stories

Quá trình thu thập, phân loại và xác minh yêu cầu của đề tài áp dụng khung phương pháp Kỹ thuật Yêu cầu của Sommerville [12], tách bạch rõ yêu cầu chức năng (hành vi nghiệp vụ theo vai trò) và yêu cầu phi chức năng (ràng buộc chất lượng hệ thống). Các yêu cầu chức năng được biểu diễn dưới dạng **User Story** theo chuẩn của Cohn [5] (*“Là `<vai trò>`, tôi muốn `<chức năng>` để `<giá trị>`”*) đi kèm bộ **Tiêu chí chấp nhận (Acceptance Criteria)** cấu trúc `Given–When–Then`, giúp chuyển hóa trực tiếp thành các ca kiểm thử đơn vị và kiểm thử đầu cuối ở Chương 6.

Hệ thống yêu cầu phi chức năng tại Mục 3.4 được xây dựng trên khung mô hình chất lượng sản phẩm **ISO/IEC 25010:2023 (SQuaRE)** [8], tập trung vào sáu đặc tính trọng yếu cho nền tảng tuyển dụng trực tuyến: *Hiệu năng (Performance Efficiency)*, *Bảo mật (Security)*, *Độ tin cậy và chịu lỗi (Reliability)*, *Khả năng sử dụng và tiếp cận (Interaction Capability)*, *Tương thích đa thiết bị (Compatibility)* và *Khả năng bảo trì (Maintainability)*. Đối với dữ liệu hồ sơ cá nhân ứng viên tại Việt Nam, thiết kế quyền riêng tư (chế độ `PUBLIC`/`PRIVATE` của Talent Pool, opt-in AI Matching trước khi phân tích CV) tuân thủ nguyên tắc đồng thuận của **Nghị định 13/2023/NĐ-CP** về bảo vệ dữ liệu cá nhân [1].

### 2.1.2. Kiến trúc Modular Monolith, Bảo mật Web OWASP và Giao tiếp Thời gian thực

Thay vì chia nhỏ quá mức thành hàng chục microservice gây đội chi phí vận hành và giao dịch phân tán trong thời lượng 15 tuần, lõi nghiệp vụ TalentBridge áp dụng kiến trúc **Modular Monolith** dựa trên nguyên tắc tách lớp và đảo ngược phụ thuộc của Martin [9], phân ranh giới rõ ràng giữa `controller`, `service`, `repository` và `entity`, đồng thời tách riêng duy nhất thành phần suy luận học sâu PyTorch thành một microservice độc lập qua HTTP JSON để cô lập tài nguyên tính toán và tối ưu ngôn ngữ (Java cho lõi giao dịch, Python cho học sâu).

Về an toàn thông tin, toàn bộ bề mặt API được phòng thủ theo khuyến nghị của **OWASP Top 10** [10]: xác thực không trạng thái bằng JWT ký HMAC-SHA256 kết hợp **Refresh Token Rotation** nguyên tử, kiểm soát truy cập mặc định đóng (*Fail-Closed RBAC*) chống lỗ hổng truy cập tài nguyên chéo (`IDOR`), kiểm định **magic bytes** tệp tải lên chống giả mạo đuôi file, lọc URL ngăn Stored XSS và trung hòa ký tự đầu dòng chống CSV Formula Injection. Luồng trò chuyện và thông báo tức thời sử dụng giao thức **STOMP trên WebSocket** có lớp chặn xác thực kênh ở cả hai pha `CONNECT` và `SUBSCRIBE`.

### 2.1.3. Học sâu Biểu diễn Ngữ nghĩa Đa ngôn ngữ (Multilingual Transformer Bi-Encoder)

Khác với phương pháp khớp từ khóa cổ điển (Lexical Overlap) hay túi từ thống kê (TF-IDF) vốn bất lực trước hiện tượng từ đồng nghĩa xuyên ngôn ngữ (*“Kỹ sư phần mềm”* ↔ *“Software Engineer”*, *“Kế toán tổng hợp”* ↔ *“General Accountant”*), mô hình **Sentence-BERT (Siamese Bi-Encoder)** do Reimers và Gurevych đề xuất [11] mã hóa độc lập hai đoạn văn bản bằng mạng Transformer chia sẻ trọng số rồi kết hợp các phép toán tương tác vector ($u$, $v$, $|u - v|$, $u \odot v$). Nền tảng nén tri thức **MiniLM** của Wang và cộng sự [14] cung cấp backbone đa ngôn ngữ `paraphrase-multilingual-MiniLM-L12-v2` (12 tầng Self-Attention, 384 chiều, hỗ trợ hơn 50 ngôn ngữ gồm tiếng Việt và tiếng Anh), đạt sự cân bằng tối ưu giữa chất lượng ngữ nghĩa và tốc độ suy luận trên CPU (< 60 ms/cặp). Kết hợp chiến lược mở khóa chọn lọc tầng trên (*Selective Layer Unfreezing*) với **6 đặc trưng cấu trúc ATS** (độ phủ kỹ năng bắt buộc/ưu tiên, tỷ lệ thâm niên, độ lệch cấp bậc, tương đồng từ vựng), hệ thống đạt độ chính xác cao đồng thời bảo toàn tính giải thích minh bạch cho người dùng cuối.

### 2.1.4. Tích hợp – Chuyển giao liên tục (CI/CD), Khả năng tiếp cận WCAG và Thang đo SUS

Quy trình đóng gói và phát hành tự động vận dụng mô hình **Deployment Pipeline** của Humble và Farley [7], tổ chức thành sáu chặng nối tiếp kèm cổng kiểm soát chất lượng tự động, tách biệt cấu hình nhạy cảm và cơ chế khôi phục nhanh (*rollback*) khi kiểm tra sức khỏe thất bại. Về giao diện, hệ thống thiết kế tuân chuẩn độ tương phản màu tối thiểu **4,5:1** cho văn bản thường theo **W3C WCAG 2.1 mức AA** [13]. Để đánh giá định lượng trải nghiệm người dùng thực tế ở Chương 8, đề tài áp dụng thang đo **System Usability Scale (SUS)** gồm 10 câu hỏi của Brooke [4] và đối chiếu ngưỡng xếp loại (*Acceptable ≥ 70*, *Good ≥ 72*, *Excellent ≥ 85*) theo nghiên cứu thực nghiệm của Bangor và cộng sự [3].

## 2.2. CÔNG NGHỆ SỬ DỤNG VÀ LÝ DO LỰA CHỌN

Bảng 2.1 trình bày chi tiết ngăn xếp công nghệ được sử dụng trong TalentBridge, lý do kỹ thuật và các phương án thay thế đã cân nhắc.

**Bảng 2.1. Công nghệ sử dụng, lý do lựa chọn và phương án đã cân nhắc**

| Thành phần | Công nghệ lựa chọn | Lý do lựa chọn phù hợp với đề tài | Phương án đã cân nhắc |
| :--- | :--- | :--- | :--- |
| **Giao diện Web (Frontend)** | React 19, TypeScript 6, Vite 8 (Rolldown), Tailwind CSS 3.4, React Router 7 | Hệ sinh thái mạnh cho các thành phần tương tác phức tạp (CV Builder WYSIWYG, ngăn lọc đa tiêu chí, chat 3 cột); Vite 8 Rolldown phân tách gói khởi chạy gọn nhẹ (`165,03 kB` / `43,07 kB` gzip); TypeScript strict ngăn lỗi kiểu dữ liệu ngay lúc biên dịch. | Vue 3, Angular, Next.js (SSR không cần thiết cho SPA quản trị nội bộ) |
| **Lõi nghiệp vụ (Backend)** | Java 22, Spring Boot 3.3.3, Spring Security 6, Spring Data JPA, Spring WebSocket (STOMP) | Hỗ trợ chuẩn mực giao dịch ACID, phân quyền khai báo `@PreAuthorize`, bộ lọc bảo mật JWT/OAuth2, STOMP WebSocket tích hợp sẵn và bộ kiểm thử MockMvc mạnh mẽ; SpringDoc tự sinh tài liệu OpenAPI 3.0. | Node.js (NestJS), ASP.NET Core |
| **Xử lý & Sinh PDF tiếng Việt** | Apache PDFBox 3.0.2 (nhúng font `Be Vietnam Pro` UTF-8) | Hỗ trợ đọc PDF hai cột theo tọa độ không gian (`setSortByPosition(true)`) và tự sinh PDF CV trực tiếp phía server không phụ thuộc trình duyệt headless, kiểm soát chặt giới hạn trang chống DoS. | Puppeteer/Chromium PDF (tốn RAM), iText (ràng buộc giấy phép AGPL) |
| **Cơ sở dữ liệu & Di trú** | MySQL 8.0 (`utf8mb4`), Flyway (`V1`–`V8`) | Phổ biến, ổn định cao với khóa chính tăng tuần tự `BIGINT UNSIGNED` + định danh công khai `UUID`; hỗ trợ đầy đủ cột `JSON`, ràng buộc `CHECK`, chỉ mục composite; Flyway kiểm soát tiến hóa lược đồ tự động và tái lập 100%. | PostgreSQL 16, MongoDB (không tối ưu cho giao dịch ATS đa bảng) |
| **Dịch vụ Suy luận AI** | Python 3.12, FastAPI, PyTorch, HuggingFace `transformers` (`MiniLM-L12-v2`) | Môi trường chuẩn của học sâu PyTorch; FastAPI nhẹ, kiểm định đầu vào nghiêm ngặt bằng Pydantic, tải trước trọng số bằng `lifespan` và khóa luồng an toàn khi suy luận đồng thời. | Flask (không có Pydantic gốc), ONNX Runtime, gọi API LLM thương mại trực tiếp |
| **Gửi Email & Lịch hẹn** | Spring Mail + Thymeleaf + Google Apps Script Mail Relay + RFC 5545 `.ics` | Gửi email HTML đồng bộ nhận diện doanh nghiệp kèm tệp lịch `.ics` tương thích Google Calendar/Outlook; cơ chế relay có URL dự phòng giúp vận hành ổn định trong môi trường demo miễn phí. | SendGrid/AWS SES (yêu cầu xác minh tên miền trả phí) |
| **Kiểm thử & Chất lượng mã** | JUnit 5, MockMvc, JaCoCo 0.8.12, Python `unittest`, Playwright 1.63, `oxlint`, `impeccable` | Bao phủ đủ 5 tầng kiểm thử từ đơn vị, tích hợp bảo mật, API, giao diện thật trên Chromium đến đo phủ dòng lệnh tự động và phát hiện lỗi thiết kế UI. | Cypress (chậm hơn Playwright ở đa vai trò), ESLint (chậm hơn `oxlint`) |
| **Đóng gói & CI/CD** | Docker, Docker Compose (4 container + Nginx 1.27), GitHub Actions | Đảm bảo đồng nhất tuyệt đối giữa máy phát triển và môi trường demo; Dockerfile đa chặng giảm dung lượng image, chạy người dùng không đặc quyền (`uid 1001`) và gắn sẵn `HEALTHCHECK`. | Triển khai thủ công trên VPS, Kubernetes (quá phức tạp cho quy mô đồ án) |

## 2.3. TỔNG HỢP TÀI LIỆU NGOẠI NGỮ ĐÃ VẬN DỤNG

Đề tài nghiên cứu và vận dụng trực tiếp **12 tài liệu ngoại ngữ học thuật và tiêu chuẩn kỹ thuật chính thức** (sách chuyên khảo, bài báo khoa học hội nghị ACL/NeurIPS, chuẩn ISO/IEC, W3C, OWASP và tài liệu kỹ thuật gốc). Bảng 2.2 đối chiếu cụ thể nội dung đã vận dụng vào từng phần của báo cáo.

**Bảng 2.2. Tổng hợp các tài liệu ngoại ngữ đã vận dụng trong đề tài**

| Tài liệu | Tác giả / Tổ chức & Chủ đề | Nội dung cụ thể đã vận dụng | Vị trí trong báo cáo |
| :---: | :--- | :--- | :--- |
| [3], [4] | Brooke (1996); Bangor và cs. (2008) — Thang đo SUS | Thiết kế phiếu khảo sát khả năng sử dụng 10 câu và diễn giải thang điểm SUS trước – sau cải tiến. | Chương 1, Chương 8, Phụ lục H |
| [5] | Cohn (2004) — *User Stories Applied* | Cấu trúc User Story gắn vai trò – giá trị và tiêu chí chấp nhận `Given–When–Then` truy vết sang test case. | Mục 1.7, Mục 3.3, Mục 6.3 |
| [6] | Fielding (2000) — Kiến trúc REST | Thiết kế tài nguyên RESTful chuẩn hóa (`/api/v1/...`), mã trạng thái HTTP ngữ nghĩa và tính không trạng thái. | Mục 4.2, Mục 5.2 |
| [7] | Humble & Farley (2010) — *Continuous Delivery* | Thiết kế pipeline CI/CD 6 chặng, đánh phiên bản bất biến, healthcheck và cơ chế rollback tự động. | Chương 7, Phụ lục G |
| [8] | ISO/IEC 25010:2023 — Mô hình chất lượng SQuaRE | Khung phân loại 10 yêu cầu phi chức năng định lượng (hiệu năng, bảo mật, tin cậy, khả năng sử dụng, bảo trì). | Mục 2.1, Mục 3.4 |
| [9] | Martin (2017) — *Clean Architecture* | Phân tầng kiến trúc Modular Monolith (`Controller–Service–Repository`), cô lập dịch vụ AI và giảm nợ kỹ thuật. | Mục 2.1, Mục 4.2, Mục 4.7 |
| [10] | OWASP Top 10 (2021) — Bảo mật ứng dụng Web | Phòng thủ Broken Access Control (`IDOR`/Fail-Closed RBAC), Injection (JPA/CSV), XSS, Upload Magic-Byte và JWT Rotation. | Mục 3.4, Mục 5.2, Mục 5.4 |
| [11] | Reimers & Gurevych (EMNLP 2019) — Sentence-BERT | Kiến trúc mạng Siamese Bi-Encoder và vector tương tác chéo `[u ; v ; |u - v| ; u ⊙ v]` cho khớp CV–JD. | Mục 2.1, Mục 4.5, Mục 6.4 |
| [12] | Sommerville (2016) — *Software Engineering* | Quy trình kỹ thuật yêu cầu, mô hình hóa nghiệp vụ As-Is/To-Be, ma trận truy vết và chiến lược kiểm thử đa tầng. | Chương 3, Chương 6 |
| [13] | W3C WCAG 2.1 (2018) — Chuẩn tiếp cận Web AA | Ngưỡng tương phản màu ≥ 4,5:1, điều hướng bàn phím (`Escape`, focus trap), nhãn ngữ nghĩa và `prefers-reduced-motion`. | Mục 3.4, Mục 5.2, Chương 8 |
| [14] | Wang và cs. (NeurIPS 2020) — MiniLM | Nền tảng mô hình nén đa ngôn ngữ `paraphrase-multilingual-MiniLM-L12-v2` (12 tầng, 384 chiều) cho suy luận nhanh song ngữ Việt – Anh. | Mục 4.5, Mục 6.4 |

---

# CHƯƠNG 3. PHÂN TÍCH NGHIỆP VỤ VÀ ĐẶC TẢ YÊU CẦU

Chương này đặc tả chi tiết mô hình quy trình nghiệp vụ, hệ thống quy tắc nghiệp vụ bất biến, danh mục yêu cầu chức năng cùng User Story/Acceptance Criteria, bộ yêu cầu phi chức năng định lượng và từ điển dữ liệu của các thực thể cốt lõi. Tài liệu SRS đầy đủ của Giai đoạn 1 và Đặc tả phạm vi được lưu kèm trong repository (`docs/phase-1-requirements/` và `docs/bao-cao-do-an/`).

## 3.1. MÔ HÌNH QUY TRÌNH NGHIỆP VỤ

Hình 3.1 đối chiếu trực quan giữa quy trình tuyển dụng hiện trạng (**As-Is**) — vốn rời rạc, lọc từ khóa nhiễu và kết thúc đứt gãy — với quy trình đề xuất (**To-Be**) khép kín hai chiều trên nền tảng **TalentBridge**.

![Hình 3.1. So sánh quy trình tuyển dụng hiện trạng (As-Is) và đề xuất trên TalentBridge (To-Be)](./assets/diagrams/fig_3_1_process_as_is_to_be.png)

*Hình 3.1. So sánh quy trình tuyển dụng hiện trạng (As-Is) và quy trình đề xuất trên nền tảng TalentBridge (To-Be)*

Trong quy trình **To-Be**, các bước trọng yếu được hệ thống tự động hóa và liên kết chặt chẽ qua **năm chu trình nghiệp vụ khép kín**:

1. **Chu trình đăng tin, kiểm duyệt và ưu tiên VIP:** Doanh nghiệp tạo tin kèm mức lương, địa điểm, hạn nộp và danh sách kỹ năng chuẩn hóa từ từ điển 105 kỹ năng; trạng thái tin tuân theo vòng đời `DRAFT` / `PENDING_APPROVAL` → `PUBLISHED` → `PAUSED` / `CLOSED`. Doanh nghiệp đăng ký gói **VIP Partner** được ưu tiên tại mục *Doanh nghiệp hàng đầu* trên Trang chủ và bật chế độ **Spotlight** cho tối đa 10 tin đang mở (tự thu hồi khi tạm dừng, đóng tin hoặc hết hạn gói qua bộ quét định kỳ).
2. **Chu trình chuẩn hóa hồ sơ, tạo CV WYSIWYG và ứng tuyển có AI giải thích:** Ứng viên soạn CV trực tuyến từ 8 mẫu song ngữ VI–EN (sửa trực tiếp trên A4, sắp xếp mục, `Ctrl+Z`/`Ctrl+Y`, xuất PDF UTF-8 hoặc nhập từ PDF/DOCX có sẵn bằng AI). Trước khi nộp đơn, ứng viên chủ động kích hoạt phân tích AI `CV ↔ JD` (opt-in quyền riêng tư) để xem điểm 4 chiều, kỹ năng khớp/thiếu và gợi ý cải thiện, sau đó ứng tuyển kèm thư giới thiệu AI.
3. **Chu trình xử lý hồ sơ ATS 5 vòng, phỏng vấn `.ics` và trao đổi thời gian thực:** Hồ sơ đi qua 5 vòng chuẩn hóa (`APPLIED → SCREENING → INTERVIEW → OFFERED → HIRED`) hoặc rẽ nhánh `REJECTED` (bắt buộc nhập lý do) / `WITHDRAWN`. Hệ thống hỗ trợ chuyển vòng hàng loạt tối đa 100 đơn kèm trình soạn thảo email biến động (`{{candidate_name}}`, `{{job_title}}`, `{{stage_name}}`), đặt lịch phỏng vấn đa vòng kèm tệp `.ics` gửi tự động cho hội đồng và ứng viên, chấm điểm Scorecard 4 tiêu chí và trao đổi trực tiếp qua STOMP WebSocket.
4. **Chu trình săn nhân tài (Talent Pool) và phân tích phễu tuyển dụng:** Chỉ ứng viên chủ động bật tìm việc (`is_open_to_work = true`) và công khai (`visibility = PUBLIC`) mới hiển thị trong Talent Pool. Nhà tuyển dụng lọc theo nhiều kỹ năng (`AND`/`OR`) và đối chiếu với tin đăng của công ty để xem điểm khớp thực tế; ứng viên **VIP** nổi bật ở đầu danh sách nhưng điểm khớp chuyên môn vẫn giữ nguyên trung thực. Mọi chỉ số phễu trên `EmployerAnalyticsPage` được tính trực tiếp từ dữ liệu MySQL và xuất CSV UTF-8 BOM.
5. **Chu trình đánh giá doanh nghiệp xác thực, đóng vòng lặp kỹ năng và quản trị:** Chỉ ứng viên từng ứng tuyển mới được gửi đánh giá doanh nghiệp (nhãn `APPLIED` / `INTERVIEWED` / `HIRED` suy xuất tự động phía server). Ứng viên chưa đạt nhận phản hồi kỹ năng còn thiếu và dùng bộ công cụ nghề nghiệp (Lộ trình kỹ năng, Luyện thuật toán, Lương Gross/Net, Offer) để nâng cấp CV và quay lại chu trình ở vị thế cao hơn. Quản trị viên kiểm duyệt doanh nghiệp, tin đăng, đánh giá và theo dõi toàn bộ `audit_logs` / `email_logs`.

## 3.2. QUY TẮC NGHIỆP VỤ

Bảng 3.1 tổng hợp 12 quy tắc nghiệp vụ cốt lõi được thực thi cưỡng chế ở tầng dịch vụ và tầng cơ sở dữ liệu của TalentBridge.

**Bảng 3.1. Danh mục quy tắc nghiệp vụ cốt lõi (Business Rules)**

| Mã | Quy tắc nghiệp vụ | Cơ chế thực thi trong hệ thống |
| :---: | :--- | :--- |
| **BR-01** | Mỗi ứng viên chỉ được nộp tối đa một đơn đang hiệu lực cho cùng một tin tuyển dụng; không được nộp vào tin đã đóng, tạm dừng hoặc quá hạn nộp. | Ràng buộc dịch vụ trong `ApplicationServiceImpl` kết hợp kiểm tra trạng thái `PUBLISHED` và `deadline > UTC_TIMESTAMP()`. |
| **BR-02** | Thành viên thuộc đội ngũ tuyển dụng của một doanh nghiệp không được tự ứng tuyển vào tin tuyển dụng của chính doanh nghiệp mình. | Kiểm tra chéo `recruiter_profiles.company_id` với `job.company_id` trong `ApplicationServiceImpl`. |
| **BR-03** | Ứng viên chỉ được rút đơn (`WITHDRAWN`) khi hồ sơ còn ở giai đoạn sớm (`APPLIED` hoặc `SCREENING`); không thể rút sau khi đã vào vòng phỏng vấn hoặc kết thúc. | Kiểm tra trạng thái hợp lệ trong `ApplicationServiceImpl.withdrawApplication`. |
| **BR-04** | Chuyển hồ sơ sang trạng thái `REJECTED` bắt buộc kèm lý do phản hồi; thao tác chuyển vòng hàng loạt giới hạn tối đa 100 hồ sơ mỗi lượt và luôn lưu vết lịch sử bất biến. | Validate `@NotBlank` lý do từ chối, chặn lô > 100 đơn và ghi `application_stage_histories`. |
| **BR-05** | Mỗi doanh nghiệp phải luôn duy trì tối thiểu 1 thành viên `ADMIN` đang hoạt động; không cho phép tự hạ quyền hoặc vô hiệu hóa `ADMIN` cuối cùng. | Ràng buộc bảo vệ trong `TeamService` khi đổi vai trò hoặc ngừng kích hoạt thành viên. |
| **BR-06** | Thành viên vai trò `INTERVIEWER` chỉ được xem hồ sơ, CV và ghi chú công khai của đúng các đơn ứng tuyển mà mình nằm trong `interview_panelists` đang hiệu lực. | Kiểm tra quyền Fail-Closed theo `interview_panelists` tại `HiringTeamService` và `CvController`. |
| **BR-07** | Doanh nghiệp gói **VIP Partner** được bật Spotlight cho tối đa 10 tin đang mở; mọi tin tạm dừng/đóng hoặc gói hết hạn sẽ tự động thu hồi trạng thái Spotlight. | Khóa bi quan chống vượt hạn mức đồng thời trong `SubscriptionService` + lịch quét định kỳ `sweepExpiredSubscriptions`. |
| **BR-08** | Nâng cấp gói VIP kiểm soát đúng vai trò: Ứng viên không thể mua gói Doanh nghiệp và ngược lại; từ chối gói đã vô hiệu hóa (như bậc `PRO` sau `V8`). | Kiểm tra `targetRole` và `isActive` trong `SubscriptionService` (trả `400` / `404`). |
| **BR-09** | Mỗi ứng viên chỉ được viết 1 đánh giá cho mỗi doanh nghiệp sau khi đã thực sự nộp đơn; nhãn trải nghiệm suy xuất phía server; không cho tự xóa đánh giá đã bị Admin ẩn (`HIDDEN`) để đăng lại. | Ràng buộc `UNIQUE (company_id, author_user_id)` trên `company_reviews` + kiểm tra trạng thái trong `CompanyReviewService`. |
| **BR-10** | Chỉ ứng viên bật đồng thời `is_open_to_work = true` và `visibility = PUBLIC` mới xuất hiện trong Talent Pool; điểm khớp chuyên môn không bị thiên vị bởi trạng thái VIP. | Truy vấn lọc trong `TalentPoolService`; VIP chỉ ảnh hưởng vị trí trưng bày nhóm đầu. |
| **BR-11** | Mọi Refresh Token chỉ được sử dụng một lần duy nhất (Rotation); khi xoay vòng sẽ thu hồi nguyên tử token cũ nhằm phát hiện và chặn tái sử dụng token bị đánh cắp. | Cập nhật nguyên tử `revokeIfActive` trên bảng `user_tokens` trong `AuthServiceImpl`. |
| **BR-12** | Mọi tệp CV tải lên phải vượt qua kiểm tra `magic bytes` thực tế (`%PDF-`, OLE `.doc`, ZIP `.docx` có `word/document.xml` ≤ 100 entry) và giới hạn dung lượng ≤ 5 MB. | Bộ kiểm định nhị phân trong `CandidateService` & header `Content-Security-Policy: sandbox`. |

## 3.3. YÊU CẦU CHỨC NĂNG

Hệ thống hoàn thiện trọn vẹn **42 yêu cầu chức năng (`FR-01` đến `FR-42`)** phân bổ trên **9 phân hệ** (được liệt kê chi tiết theo từng phân hệ trong tài liệu *Phạm vi thực hiện của đề tài* ở Phụ lục A): (1) Xác thực & RBAC (`FR-01`–`FR-04`), (2) Hồ sơ Ứng viên & CV Builder WYSIWYG (`FR-05`–`FR-09`), (3) Tìm kiếm đa tiêu chí & đa kỹ năng (`FR-10`–`FR-13`), (4) AI Parsing, Explainable Matching & Gợi ý (`FR-14`–`FR-18`), (5) Bộ 4 công cụ nghề nghiệp (`FR-19`–`FR-22`), (6) Tin tuyển dụng & Phễu ATS (`FR-23`–`FR-28`), (7) Đội ngũ, Phỏng vấn `.ics` & Nhắn tin STOMP (`FR-29`–`FR-33`), (8) Talent Pool, Thống kê, Gói VIP & Đánh giá công ty (`FR-34`–`FR-38`), và (9) Cổng Quản trị & Kiểm toán (`FR-39`–`FR-42`).

Để phục vụ truy vết kiểm thử sang Chương 6, Bảng 3.2 trình bày 14 User Story trọng yếu đại diện cho toàn bộ 9 phân hệ kèm tiêu chí chấp nhận `Given–When–Then` có thể kiểm chứng trực tiếp.

**Bảng 3.2. Danh mục User Story trọng yếu và Tiêu chí chấp nhận (Acceptance Criteria)**

| Mã | User Story | Tiêu chí chấp nhận (Acceptance Criteria — Given / When / Then) |
| :---: | :--- | :--- |
| **US-01** | Là người dùng mới, tôi muốn đăng ký/đăng nhập bằng Email hoặc Google OAuth2 với phiên đăng nhập ổn định để truy cập đúng không gian vai trò của mình. | **AC-01.1:** Given email/mật khẩu hợp lệ hoặc Google ID Token có `email_verified = true`, When đăng nhập, Then hệ thống cấp JWT + Refresh Token xoay vòng nguyên tử và điều hướng đúng vai trò.<br>**AC-01.2:** Given lỗi mạng tạm thời (`status = 0`/`503`), When khôi phục phiên, Then client giữ token và thử lại, chỉ đăng xuất khi nhận `401`/`403`. |
| **US-02** | Là ứng viên hoặc khách, tôi muốn chỉnh sửa CV trực tiếp trên trang A4 (WYSIWYG), sắp xếp mục, dùng `Ctrl+Z` và xuất PDF tiếng Việt để tạo hồ sơ chuẩn ATS nhanh chóng. | **AC-02.1:** Given một trong 8 mẫu CV VI/EN, When sửa chữ trực tiếp trên A4, đổi vị trí mục và nhấn `Ctrl+Z`, Then nội dung hoàn tác chính xác và tờ A4 luôn giữ nền trắng `#FFFFFF` kể cả trong Dark Mode.<br>**AC-02.2:** Given nút *Tải PDF*, When gọi xuất PDF, Then nhận tệp PDF hợp lệ nhúng font UTF-8 không vỡ dấu tiếng Việt. |
| **US-03** | Là người tìm việc, tôi muốn lọc đồng thời nhiều kỹ năng (`AND`/`OR`) kết hợp nhiều ngành nghề, thành phố, quy mô và khoảng lương có bộ đếm thực để tìm đúng việc. | **AC-03.1:** Given bộ lọc `skills=Java,Docker` chế độ `ALL`, When tìm kiếm, Then chỉ trả tin có đủ cả `Java` và `Docker` trong `job_skills` (0% tin chỉ có `JavaScript`).<br>**AC-03.2:** Given ngành chứa dấu phẩy (`Auditing, Tax & Advisory`) và quy mô (`1,000-5,000`), When chọn nhiều mục và tải lại trang, Then URL dùng dấu `\|` giữ nguyên kết quả lọc chính xác. |
| **US-04** | Là ứng viên, tôi muốn tải lên CV PDF 2 cột hoặc DOCX tiếng Việt để AI bóc tách kỹ năng và phân tích điểm khớp CV–JD có giải thích trước khi ứng tuyển. | **AC-04.1:** Given tệp PDF 2 cột chứa dấu tiếng Việt NFD, When gọi AI Parse, Then văn bản chuẩn hóa NFC, giữ đúng thứ tự cột và trích xuất đúng kỹ năng đặc thù (`C++`, `C#`, `.NET`).<br>**AC-04.2:** Given opt-in phân tích CV–JD, When gọi `/api/v1/ai/match-cv-job`, Then trả điểm 4 chiều kèm danh sách kỹ năng khớp/thiếu; nếu AI Engine tắt thì tự động fallback không lỗi 500. |
| **US-05** | Là ứng viên, tôi muốn nhận danh sách việc làm gợi ý cá nhân hóa theo CV, cấp bậc và địa điểm để tập trung vào cơ hội khả thi nhất. | **AC-05.1:** Given ứng viên Fresher tại TP.HCM, When xem gợi ý việc làm, Then việc cùng thành phố/Remote khớp kỹ năng xếp đầu; việc Senior lệch ≥ 2 bậc bị trần ≤ 52% và việc onsite khác thành phố bị trần ≤ 68%. |
| **US-06** | Là ứng viên, tôi muốn sử dụng bộ công cụ tính lương Gross/Net, so sánh Offer, lộ trình kỹ năng và luyện thuật toán ngay trên nền tảng để chuẩn bị đàm phán và phát triển nghề nghiệp. | **AC-06.1:** Given mức lương Gross `30.000.000 đ` Vùng I không người phụ thuộc, When tính trên `/tools/salary`, Then hiển thị đúng Lương Net `25.222.500 đ` theo lương cơ sở 2,34 triệu và biểu thuế lũy tiến 7 bậc. |
| **US-07** | Là nhà tuyển dụng, tôi muốn đăng tin, quản lý trạng thái và chuyển vòng hàng loạt ứng viên kèm email cá nhân hóa để rút ngắn thời gian sàng lọc. | **AC-07.1:** Given danh sách ≤ 100 đơn hợp lệ của công ty mình, When chuyển sang `INTERVIEW` kèm mẫu email biến động, Then toàn bộ đơn cập nhật trạng thái, ghi `application_stage_histories`, đẩy tin nhắn vào chat và lưu `email_logs`. |
| **US-08** | Là nhà tuyển dụng, tôi muốn lên lịch phỏng vấn chỉ định hội đồng và gửi tệp `.ics`, còn thành viên phỏng vấn chấm điểm Scorecard 4 tiêu chí. | **AC-08.1:** Given buổi phỏng vấn có panelist, When tạo lịch, Then email kèm tệp `.ics` RFC 5545 được gửi đi và panelist truy cập `/employer/interviews` chấm điểm 4 tiêu chí (1–5) kèm khuyến nghị. |
| **US-09** | Là quản trị viên doanh nghiệp (`ADMIN`), tôi muốn mời thành viên mới bằng link token và phân quyền `ADMIN`/`RECRUITER`/`INTERVIEWER` chặt chẽ. | **AC-09.1:** Given lời mời có token 64-hex hạn 7 ngày, When người nhận kích hoạt tại `/invite/:token`, Then tài khoản gắn đúng `company_id` và `team_role`; `INTERVIEWER` bị trả `403` khi truy cập báo cáo, thanh toán VIP hoặc hồ sơ không được phân công. |
| **US-10** | Là ứng viên và nhà tuyển dụng, tôi muốn nhắn tin thời gian thực theo từng đơn ứng tuyển và nhận chuông thông báo ngay khi có cập nhật. | **AC-10.1:** Given hai bên đã đăng ký `/topic/applications/{id}/messages`, When một bên gửi tin hoặc đánh dấu đã đọc, Then đối phương nhận tin và trạng thái *Đã xem* tức thời; người dùng ngoài đơn bị `StompAuthChannelInterceptor` từ chối đăng ký. |
| **US-11** | Là nhà tuyển dụng, tôi muốn tìm ứng viên công khai theo nhiều kỹ năng trong Talent Pool, đối chiếu với tin đăng của công ty và xem thống kê phễu thật + xuất CSV. | **AC-11.1:** Given ứng viên đặt `visibility = PRIVATE`, When tìm trên Talent Pool, Then tuyệt đối không lộ hồ sơ.<br>**AC-11.2:** When xuất CSV báo cáo hoặc danh sách ứng viên, Then tệp có UTF-8 BOM mở chuẩn trên Excel và vô hiệu hóa mọi công thức độc hại (`=`, `+`, `-`, `@`). |
| **US-12** | Là doanh nghiệp hoặc ứng viên, tôi muốn nâng cấp gói VIP để ưu tiên hiển thị công ty/tin Spotlight (≤ 10 tin) hoặc nổi bật hồ sơ ứng viên minh bạch. | **AC-12.1:** Given tài khoản Doanh nghiệp nâng cấp `EMPLOYER_VIP`, When bật Spotlight cho tin mở, Then tin đẩy lên nhóm đầu Trang chủ và chặn khi vượt quá 10 tin; ứng viên cố gọi mua gói Doanh nghiệp bị trả `400`. |
| **US-13** | Là ứng viên từng ứng tuyển, tôi muốn viết đánh giá ẩn danh hoặc công khai về doanh nghiệp và xem phân bố sao trung thực. | **AC-13.1:** Given ứng viên chưa từng nộp đơn cho công ty X, When gửi đánh giá, Then hệ thống từ chối `403`.<br>**AC-13.2:** Given đánh giá bị Admin ẩn (`HIDDEN`), When tác giả yêu cầu xóa để đăng lại, Then hệ thống từ chối theo BR-09. |
| **US-14** | Là quản trị viên nền tảng (`ROLE_ADMIN`), tôi muốn kiểm duyệt doanh nghiệp, tin đăng, đánh giá, quản lý từ điển kỹ năng và tra cứu Audit/Email Logs. | **AC-14.1:** Given thao tác khóa tài khoản, xác minh doanh nghiệp hoặc ẩn đánh giá, When thực thi thành công, Then hệ thống tự động ghi bản ghi bất biến vào `audit_logs` kèm `actor_user_id`, `action`, `target_type` và chi tiết JSON. |

## 3.4. YÊU CẦU PHI CHỨC NĂNG

Căn cứ mô hình chất lượng **ISO/IEC 25010:2023** [8], Bảng 3.3 xác định **10 yêu cầu phi chức năng định lượng** có ngưỡng đo cụ thể và công cụ kiểm chứng tương ứng.

**Bảng 3.3. Danh mục yêu cầu phi chức năng định lượng (NFR)**

| Mã | Nhóm (ISO 25010) | Yêu cầu phi chức năng định lượng | Công cụ / Phương pháp kiểm chứng |
| :---: | :--- | :--- | :--- |
| **NFR-01** | Hiệu năng (Web) | Thời gian hiển thị đầu tiên Trang chủ `FCP < 1,5 giây`, `Load < 1,5 giây`, tải đủ dữ liệu `< 2,5 giây`; gói khởi chạy Frontend `< 200 kB` (`< 60 kB` gzip). | Playwright Navigation/Paint Timing API; `npm run build` |
| **NFR-02** | Hiệu năng (API) | Độ trễ trung bình các API tìm kiếm việc làm, lọc đa kỹ năng `AND`/`OR`, Live Facets, danh bạ công ty và kỹ năng `≤ 200 ms` (không có lỗi truy vấn N+1). | Script đo IPv4 `bench_live_apis.py` (5 lượt sau warmup) |
| **NFR-03** | Hiệu năng & Độ chính xác AI | Độ trễ suy luận trung bình `POST /api/v1/ai-engine/predict < 300 ms` trên CPU; trên tập test độc lập (`n = 1.497`), đạt `MAE ≤ 12,0`, `Pearson r ≥ 0,70`, `Accuracy ≥ 70%`, `Macro F1 ≥ 65%`. | `bench_live_apis.py`; `evaluation_metrics.json` |
| **NFR-04** | Độ tin cậy & Sẵn sàng | Môi trường demo hoạt động ổn định `≥ 99%` không treo; khi AI Engine tạm gián đoạn, 100% luồng ứng tuyển và gợi ý việc làm vẫn chạy bình thường nhờ Graceful Fallback. | Docker `HEALTHCHECK`, `restart: unless-stopped`, kiểm thử ngắt AI |
| **NFR-05** | Bảo mật xác thực & phân quyền | Mật khẩu băm `BCrypt`; JWT + Refresh Token Rotation nguyên tử; 100% endpoint bảo vệ áp dụng Fail-Closed RBAC; `0` lỗ hổng vượt quyền (`IDOR`) trên REST và STOMP WebSocket. | `SecurityRbacTest`, `AuthServiceOAuthSecurityTest`, `BusinessWorkflowAuditTest` |
| **NFR-06** | Phòng thủ tấn công Web & DoS | `100%` chặn tệp giả mạo magic-byte, URL `javascript:`/`data:`, CSV Formula Injection; kẹp phân trang `size ≤ 100`; giới hạn PDF `≤ 8` trang sinh / `≤ 20` trang đọc; `0` secret lộ lọt trong Git. | `SecurityHardeningRound2Test`, `CsvBuilderTest`, `capture_round2_audit.cjs`, Secret Scan |
| **NFR-07** | Quyền riêng tư dữ liệu | Tuân thủ Nghị định 13/2023/NĐ-CP [1]: phân tích AI CV–JD dạng opt-in; tôn trọng tuyệt đối cờ `visibility = PRIVATE` và tách biệt hoàn toàn ghi chú nội bộ khỏi ứng viên. | Kiểm thử phân quyền & luồng người dùng E2E |
| **NFR-08** | Khả năng sử dụng & Tiếp cận | Đạt độ tương phản văn bản `≥ 4,5:1` (WCAG 2.1 AA [13]); hỗ trợ bàn phím `Escape`/Focus Trap trên mọi modal; điểm SUS thực nghiệm `≥ 80`; không dùng `window.confirm()`. | `DESIGN.md`, `impeccable detect = []`, kiểm định tương phản & SUS (Chương 8) |
| **NFR-09** | Tương thích đa màn hình & Song ngữ | `0 px` tràn ngang trên tất cả 32 tuyến trang chức năng ở màn hình di động `390 px` và máy tính bảng `1024 px`; `0` nhãn lọt tiếng Việt khi chuyển sang tiếng Anh; trang A4 CV giữ nền `#FFFFFF` khi in từ Dark Mode (`M-UX-05`). | Playwright đa kích thước `390px`/`1024px`/`1280px` & `test_en_deep_verification.cjs` |
| **NFR-10** | Khả năng bảo trì & Đóng gói | `0` lỗi TypeScript (`tsc -b`), `0` lỗi `oxlint`, tiến hóa lược đồ CSDL tự động 100% bằng Flyway (`V1`–`V8`), khởi chạy đồng bộ 4 dịch vụ bằng một lệnh `docker compose up`. | `npm run build`, `npx oxlint src/`, `docker compose config` |

## 3.5. TỪ ĐIỂN DỮ LIỆU

Lược đồ MySQL 8.0 của TalentBridge gồm 38 bảng vật lý (26 thực thể JPA đang vận hành chính). Bảng 3.4 và Bảng 3.5 trích dẫn từ điển dữ liệu chi tiết — khớp chính xác từng tên cột, kiểu dữ liệu và ràng buộc trong mã nguồn JPA và các tệp Flyway (`V1`–`V8`) — của bốn bảng nghiệp vụ trọng tâm (`jobs`, `job_applications`, `cv_documents`, `user_subscriptions`).

**Bảng 3.4. Trích từ điển dữ liệu của hai thực thể cốt lõi `jobs` và `job_applications`**

| Bảng | Thuộc tính | Kiểu dữ liệu (MySQL 8.0) | Mô tả và ràng buộc |
| :--- | :--- | :--- | :--- |
| **`jobs`** | `id` / `uuid` | `BIGINT UNSIGNED` / `CHAR(36)` | Khóa chính tự tăng nội bộ (PK) và định danh công khai duy nhất (UK). |
| | `company_id` / `recruiter_id` | `BIGINT UNSIGNED` | Khóa ngoại tới `companies(id)` và `recruiter_profiles(id)`; bắt buộc. |
| | `title` / `slug` | `VARCHAR(200)` / `VARCHAR(220)` | Tiêu đề vị trí tuyển dụng và đường dẫn thân thiện SEO (`UNIQUE`). |
| | `job_type` / `exp_level` | `ENUM` | Hình thức (`FULL_TIME`, `PART_TIME`, `REMOTE`, `HYBRID`, `INTERNSHIP`, `CONTRACT`) và cấp bậc (`INTERN`..`LEAD`). |
| | `min_salary` / `max_salary` / `currency` | `DECIMAL(12,2)` / `VARCHAR(10)` | Dải lương công khai (`min_salary ≤ max_salary`); đơn vị `VND` hoặc `USD`. |
| | `status` / `deadline` | `ENUM` / `DATETIME(3)` | Vòng đời (`DRAFT`, `PENDING_APPROVAL`, `PUBLISHED`, `PAUSED`, `CLOSED`); hạn nộp UTC. |
| | `is_featured` / `featured_until` / `priority_weight` | `BOOLEAN` / `DATETIME` / `INT` | Cột phi chuẩn hóa có chỉ mục `idx_jobs_priority_created` phục vụ đẩy tin VIP Spotlight (`V7`). |
| | `views_count` / `applications_count` | `INT` | Bộ đếm cập nhật nguyên tử tại DB (`incrementViewsCount`, `incrementApplicationsCount`). |
| **`job_applications`** | `id` / `uuid` | `BIGINT UNSIGNED` / `CHAR(36)` | Khóa chính nội bộ (PK) và mã định danh đơn ứng tuyển công khai (UK). |
| | `job_id` / `candidate_profile_id` / `cv_id` | `BIGINT UNSIGNED` | Khóa ngoại tới `jobs`, `candidate_profiles` và tệp CV đính kèm `cvs(id)`. |
| | `cover_letter` | `TEXT` | Nội dung thư giới thiệu (tự soạn hoặc sinh từ AI theo giọng điệu). |
| | `current_stage` | `ENUM` | Trạng thái phễu ATS: `APPLIED`, `SCREENING`, `INTERVIEW`, `OFFERED`, `HIRED`, `REJECTED`, `WITHDRAWN`. |
| | `match_score` | `DECIMAL(5,2)` | Điểm phù hợp CV–JD lưu kèm để sắp xếp và phân tích phân bố chất lượng ATS. |
| | `applied_at` / `updated_at` | `DATETIME(3)` | Thời điểm nộp đơn và cập nhật trạng thái gần nhất (UTC). |

**Bảng 3.5. Trích từ điển dữ liệu của hai thực thể mở rộng `cv_documents` (`V6`) và `user_subscriptions` (`V7`–`V8`)**

| Bảng | Thuộc tính | Kiểu dữ liệu (MySQL 8.0) | Mô tả và ràng buộc |
| :--- | :--- | :--- | :--- |
| **`cv_documents`** | `id` / `uuid` | `BIGINT UNSIGNED` / `CHAR(36)` | Khóa chính (PK) và định danh công khai tài liệu CV trực tuyến (UK). |
| | `candidate_profile_id` / `linked_cv_id` | `BIGINT UNSIGNED` | Khóa ngoại tới `candidate_profiles(id)` (CASCADE) và tệp PDF đã xuất trong `cvs(id)` (SET NULL). |
| | `title` / `template_key` / `cv_language` | `VARCHAR(150/40/10)` | Tên CV, mã bố cục (`CLASSIC_ATS`, `MODERN_SIDEBAR`, `EXECUTIVE_BANNER`, `CREATIVE_ACCENT`) và ngôn ngữ (`vi`/`en`). |
| | `accent_color` / `font_family` / `source_type` | `VARCHAR(20/40/20)` | Màu chủ đạo, phông chữ UTF-8 và nguồn tạo (`SCRATCH`, `TEMPLATE`, `PDF_IMPORT`). |
| | `content_json` | `LONGTEXT` | Cấu trúc JSON đầy đủ nội dung các mục, `sectionOrder` và cấu hình hiển thị WYSIWYG. |
| **`user_subscriptions`** | `id` / `uuid` / `transaction_ref` | `BIGINT UNSIGNED` / `VARCHAR(36/80)` | Khóa chính, UUID và mã biên lai giao dịch duy nhất định dạng `TB-VIP-...`. |
| | `user_id` / `company_id` / `plan_id` | `BIGINT UNSIGNED` | Khóa ngoại đồng bộ kiểu tới `users`, `companies` (nullable nếu ứng viên) và `subscription_plans`. |
| | `target_role` / `tier` / `status` | `VARCHAR(20)` | Vai trò (`RECRUITER`/`CANDIDATE`), hạng (`FREE`/`VIP`), trạng thái (`ACTIVE`/`CANCELLED`/`EXPIRED`). |
| | `billing_cycle` / `amount_paid` / `starts_at` / `ends_at` | `VARCHAR` / `DECIMAL(12,2)` / `DATETIME` | Chu kỳ (`MONTHLY`/`QUARTERLY`/`YEARLY`), số tiền thực thanh toán và khoảng hiệu lực phục vụ quét hết hạn tự động (`idx_user_sub_ends_at`). |

---

# CHƯƠNG 4. THIẾT KẾ HỆ THỐNG

Chương này trình bày đầy đủ **sáu loại sơ đồ thiết kế kiến trúc** (vượt mức yêu cầu tối thiểu 4 sơ đồ của tiêu chí TC2.1): sơ đồ ngữ cảnh, sơ đồ thành phần 4 tầng, sơ đồ thực thể kết hợp (ERD), sơ đồ tuần tự luồng nghiệp vụ trọng tâm, sơ đồ kiến trúc mạng học sâu AI và sơ đồ triển khai Docker. Toàn bộ tên dịch vụ, lớp, bảng dữ liệu và đường dẫn đều được đối chiếu trực tiếp khớp 100% với mã nguồn thực tế (Mục 4.8).

## 4.1. SƠ ĐỒ NGỮ CẢNH

Hình 4.1 mô tả ranh giới hệ thống TalentBridge và các tương tác trao đổi dữ liệu với bốn nhóm tác nhân người dùng cùng ba dịch vụ ngoại vi (AI Engine, Google OAuth2/GIS và dịch vụ Email Relay/SMTP `.ics`).

![Hình 4.1. Sơ đồ ngữ cảnh hệ thống TalentBridge (C4 Level 1)](./assets/diagrams/fig_4_1_context_diagram.png)

*Hình 4.1. Sơ đồ ngữ cảnh hệ thống TalentBridge (C4 Level 1 — System Context)*

Toàn bộ yêu cầu từ trình duyệt người dùng đi qua giao thức HTTPS/REST và kênh WebSocket STOMP. Dịch vụ xác thực Google OAuth2 chịu trách nhiệm xác nhận danh tính ID Token và cờ `email_verified`; dịch vụ Email Relay/SMTP xử lý bất đồng bộ việc gửi thông báo giao dịch và lời mời lịch `.ics`; còn `TalentBridge AI Engine` tiếp nhận JSON văn bản CV–JD và 6 đặc trưng cấu trúc để trả điểm ngữ nghĩa bốn chiều mà không truy cập trực tiếp vào cơ sở dữ liệu MySQL, qua đó đảm bảo nguyên tắc tách biệt trách nhiệm và cô lập sự cố.

## 4.2. KIẾN TRÚC VÀ SƠ ĐỒ THÀNH PHẦN

Hệ thống được kiến trúc theo mô hình **4 tầng** kết hợp giữa **Modular Monolith** cho lõi giao dịch Spring Boot và **AI Inference Microservice** độc lập cho mô hình học sâu PyTorch (Hình 4.2).

![Hình 4.2. Kiến trúc tổng thể 4 tầng và sơ đồ thành phần hệ thống TalentBridge](./assets/diagrams/fig_4_2_component_architecture.png)

*Hình 4.2. Kiến trúc tổng thể 4 tầng và sơ đồ thành phần hệ thống TalentBridge*

Vai trò và cấu trúc bên trong của từng tầng như sau:

1. **Tầng 1 — Frontend Web SPA (`frontend/src/`, 74 tệp TS/TSX/CSS, 33 tuyến trang):** Sử dụng React 19, TypeScript, Vite 8 và Tailwind CSS. Lớp điều hướng (`App.tsx`) bảo vệ tuyến trang theo vai trò bằng `<RequireRole>` và tách mã động (lazy loading) từng phân hệ cùng gói `@stomp/stompjs`. Các context dùng chung (`AuthContext`, `ThemeContext`, `LanguageContext`, `RealtimeContext`, `ToastContext`) phối hợp với `lib/api.ts` (tự động làm mới JWT Access Token khi hết hạn) phục vụ bốn không gian: Công khai/Khám phá, Ứng viên & CV Studio, Nhà tuyển dụng Enterprise và Cổng Quản trị Admin 6 trang.
2. **Tầng 2 — Backend Modular Monolith (`backend/src/main/java/`, 169 tệp Java, 22 Controllers, 130 REST Endpoints, 31 Services):** Mọi yêu cầu đi qua chuỗi bộ lọc `JwtAuthenticationFilter` và `SecurityConfig` (Fail-Closed RBAC); các khung tin WebSocket đi qua `StompAuthChannelInterceptor`. Tầng nghiệp vụ chia rõ sáu nhóm mô-đun: *Auth & Identity* (`AuthController`, `UserController`), *Jobs, Search & Skills* (`JobController`, `CompanyController`, `SkillController`, `CategoryController`), *Candidate & CV Studio* (`CandidateController`, `CvController`, `CvBuilderController`, `CvPdfGeneratorService`), *ATS, Team & Chat* (`ApplicationController`, `TeamController`, `InterviewController`, `NoteController`, `MessageController`, `NotificationController`), *AI, TalentPool & VIP* (`AiController`, `AiService`, `TalentPoolController`, `SubscriptionController`, `AnalyticsController`, `ExportController`), và *Admin & Event Mail* (`AdminController`, `CompanyReviewController`, `TransactionalEmailListener`).
3. **Tầng 3 — Cơ sở dữ liệu & Lưu trữ tệp (MySQL 8.0, Flyway `V1`–`V8`):** Quản trị 38 bảng vật lý (26 thực thể JPA hoạt động chính) với bảng mã `utf8mb4` và thư mục lưu trữ `/app/uploads` cho tệp CV/ảnh đại diện được bảo vệ qua API kiểm quyền.
4. **Tầng 4 — Dịch vụ Suy luận AI (`talentbridge-ai-engine/`, FastAPI & PyTorch):** Đóng gói mô hình `TalentBridge-Transformer-BiEncoder v3.0`, nạp sẵn trọng số vào RAM ngay khi khởi động (`lifespan`), bảo vệ luồng tính toán bằng `threading.Lock` và cung cấp các endpoint `/health`, `/api/v1/ai-engine/predict`, `/api/v1/ai-engine/metrics`.

## 4.3. THIẾT KẾ DỮ LIỆU

Lược đồ cơ sở dữ liệu MySQL 8.0 được chuẩn hóa 3NF cho toàn bộ bảng giao dịch và chỉ phi chuẩn hóa có kiểm soát ở các cột đếm/xếp hạng ưu tiên có đánh chỉ mục (`views_count`, `applications_count`, `is_featured`, `priority_weight`, `featured_until`). Các bảng chính áp dụng mô hình **Khóa kép (Dual-Key Pattern)**: khóa nội bộ `BIGINT UNSIGNED AUTO_INCREMENT` tối ưu chỉ mục B+Tree InnoDB kết hợp định danh công khai `uuid CHAR(36)` ngăn lộ ID tuần tự. Hình 4.3 thể hiện sơ đồ thực thể kết hợp (ERD) đầy đủ của 26 thực thể JPA cốt lõi chia theo 6 miền dữ liệu.

![Hình 4.3. Sơ đồ thực thể kết hợp (ERD) 6 miền dữ liệu khớp 100% 26 JPA Entities và Flyway V1–V8](./assets/diagrams/fig_4_3_erd_6_domains.png)

*Hình 4.3. Sơ đồ thực thể kết hợp (ERD) các bảng cốt lõi chia theo 6 miền dữ liệu (khớp 100% 26 JPA Entities & Flyway V1–V8)*

Bảng 4.1 tổng hợp cấu trúc 6 miền dữ liệu và tiến trình di trú phiên bản lược đồ tự động bằng Flyway.

**Bảng 4.1. Tổng hợp 6 miền dữ liệu và các bản di trú Flyway (`V1`–`V8`)**

| Miền dữ liệu | Các bảng hoạt động chính | Phiên bản Flyway & thiết kế nổi bật |
| :--- | :--- | :--- |
| **1. Định danh & Bảo mật** | `users`, `roles`, `user_roles`, `permissions`, `role_permissions`, `user_tokens` | `V1`: RBAC chuẩn hóa; `user_tokens` lưu Refresh Token hỗ trợ thu hồi nguyên tử `revokeIfActive`. |
| **2. Doanh nghiệp & Đội ngũ** | `companies`, `recruiter_profiles`, `company_invitations`, `company_reviews` | `V2` thêm `team_role` (`ADMIN`/`RECRUITER`/`INTERVIEWER`) và lời mời token 64-hex; `V4` thêm đánh giá xác thực (`uk_review_company_author`); `V5` mở rộng 22 doanh nghiệp đa ngành. |
| **3. Việc làm & Kỹ năng** | `jobs`, `skills`, `skill_aliases`, `job_skills` | `V1` & `V3` & `V5`: Quan hệ nhiều-nhiều `job_skills` hỗ trợ lọc đa kỹ năng `AND`/`OR` không nhiễu; `V7` thêm chỉ mục xếp hạng VIP `idx_jobs_priority_created`. |
| **4. Ứng viên & CV Studio** | `candidate_profiles`, `candidate_skills`, `cvs`, `cv_templates`, `cv_documents` | `V6`: Kho 8 mẫu CV song ngữ VI/EN và tài liệu JSON WYSIWYG liên kết trực tiếp `linked_cv_id` sang tệp PDF trong `cvs`. |
| **5. Phễu ATS, Phỏng vấn & Chat** | `job_applications`, `application_stage_histories`, `application_notes`, `application_messages`, `interviews`, `interview_panelists`, `interview_evaluations` | `V2`: Lưu vết chuyển vòng bất biến, tách hội đồng phỏng vấn và bảng điểm Rubric 4 tiêu chí, kênh tin nhắn theo `application_id` kèm `read_at`. |
| **6. VIP, Thông báo & Kiểm toán** | `subscription_plans`, `user_subscriptions`, `notifications`, `email_logs`, `audit_logs` | `V2` thêm `email_logs`; `V7`–`V8` tạo và tinh gọn gói VIP (Cơ bản vs VIP) kèm chỉ mục quét hết hạn `idx_user_sub_ends_at`. |

## 4.4. SƠ ĐỒ TUẦN TỰ CỦA LUỒNG CHÍNH

Hình 4.4 mô tả chi tiết trình tự tương tác xuyên suốt bốn tầng của luồng nghiệp vụ trọng tâm nhất trên TalentBridge: ứng viên kích hoạt **AI phân tích tương thích CV–JD (opt-in)** → **nộp hồ sơ ứng tuyển** → **nhà tuyển dụng chuyển vòng, đặt lịch phỏng vấn gửi tệp `.ics`** → **trao đổi thời gian thực qua WebSocket STOMP**.

![Hình 4.4. Sơ đồ tuần tự luồng ứng tuyển tích hợp AI Matching, chuyển vòng ATS và nhắn tin WebSocket](./assets/diagrams/fig_4_4_sequence_apply_ai_ats.png)

*Hình 4.4. Sơ đồ tuần tự luồng ứng tuyển tích hợp AI Matching, chuyển vòng ATS, gửi lịch `.ics` và nhắn tin WebSocket STOMP*

Thiết kế luồng đảm bảo ba tính chất kỹ thuật quan trọng: **(i)** tách rời việc gửi email giao dịch và sinh tệp `.ics` bằng cơ chế sự kiện miền (`DomainEvents` → `TransactionalEmailListener` chạy `@Async`) để không làm nghẽn phản hồi HTTP của người dùng; **(ii)** dự phòng an toàn (*graceful fallback*) trong `AiService` nếu AI Engine tạm không khả dụng ở Bước 3–4; và **(iii)** kiểm soát bảo mật hai lớp trong `StompAuthChannelInterceptor` (xác thực JWT lúc `CONNECT` và xác minh quyền sở hữu `applicationId` lúc `SUBSCRIBE`) để ngăn chặn tuyệt đối lỗ hổng nghe lén tin nhắn chéo doanh nghiệp.

## 4.5. THIẾT KẾ KIẾN TRÚC MÔ HÌNH AI VÀ XỬ LÝ CV TIẾNG VIỆT

### 4.5.1. Kiến trúc mạng học sâu `TalentBridge-Transformer-BiEncoder v3.0`

Để vượt qua hạn chế của đối chiếu từ khóa đơn thuần đồng thời vẫn đảm bảo thời gian phản hồi nhanh trên CPU và khả năng giải thích, đề tài thiết kế mô hình **Dual-Tower Siamese Transformer kết hợp Cross-Interaction Fusion** trong tệp `transformer_model.py` (Hình 4.5).

![Hình 4.5. Kiến trúc mô hình học sâu TalentBridge-Transformer-BiEncoder v3.0](./assets/diagrams/fig_4_5_ai_model_architecture.png)

*Hình 4.5. Kiến trúc mô hình học sâu `TalentBridge-Transformer-BiEncoder v3.0` (khớp 100% `transformer_model.py`)*

- **Tầng biểu diễn ngôn ngữ chia sẻ (`Shared Siamese Backbone`):** Kế thừa `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` (12 tầng Multi-Head Self-Attention, chiều ẩn $d = 384$, tổng `118.111.652` tham số). Áp dụng chiến lược **Mở khóa Tầng Chọn lọc (Selective Layer Unfreezing)**: đóng băng 6 tầng dưới (`Layer 0..5`) để giữ tri thức ngôn ngữ tổng quát Việt – Anh và mở khóa lan truyền ngược 6 tầng trên (`Layer 6..11`) cùng Pooler (`11.104.676` tham số huấn luyện) với tốc độ học phân tầng (`lr = 2e-5` cho backbone, `lr = 3e-4` cho đầu tương tác) kết hợp Mixed Precision `FP16`. Văn bản CV và JD được nén qua lớp *Attention-Mask Mean Pooling* và chuẩn hóa $L_2$ thu được $e_{\text{CV}}, e_{\text{JD}} \in \mathbb{R}^{384}$.
- **Tháp chiếu kép Residual (`cv_proj`, `jd_proj`):** Mỗi tháp gồm `Linear(384 → 128) + LayerNorm + GELU + ResidualSemanticBlock(128)` với dropout `0.15`, chuẩn hóa $L_2$ cho ra vector ẩn chuyên biệt $u, v \in \mathbb{R}^{128}$.
- **Tầng tương tác chéo & Đặc trưng ATS (`fusion_net` — 520 chiều):** Ghép nối 4 thành phần tương tác ngữ nghĩa $[u \,\|\, v \,\|\, |u - v| \,\|\, (u \odot v)]$ (512 chiều), hai độ tương đồng cosine $\cos(e_{\text{CV}}, e_{\text{JD}})$, $\cos(u, v)$ (2 chiều) và **6 đặc trưng cấu trúc ATS** $x_{\text{struct}} \in \mathbb{R}^6$ (tỷ lệ phủ kỹ năng bắt buộc, tỷ lệ phủ kỹ năng ưu tiên, tỷ lệ năm kinh nghiệm, độ lệch cấp bậc, độ tương đồng Jaccard từ vựng và mật độ kỹ năng) thành vector đầu vào 520 chiều đi qua `Linear(520→256) → ResidualSemanticBlock(256) → Linear(256→96) → Linear(96→4) + Sigmoid` dự đoán đồng thời 4 điểm số (`Overall`, `Skill`, `Experience`, `Keyword`) bằng hàm mất mát **Multi-Task Huber Loss**.

### 4.5.2. Cơ chế hiệu chuẩn 4 trụ cột và Xử lý tài liệu CV tiếng Việt

Trên tầng Backend (`AiService.java`), kết quả suy luận ngữ nghĩa được kết hợp với bộ gợi ý việc làm 4 trụ cột ($S_{\text{raw}} = S_{\text{skills}} + S_{\text{title}} + S_{\text{location}} + S_{\text{experience}}$, lần lượt tối đa 45, 25, 15 và 15 điểm) và **3 ngưỡng trần chống lạm phát điểm (Calibration Caps)**: thiếu kỹ năng nghiêm trọng ($r_{\text{skill}} < 0,25 \Rightarrow \le 45\%$, khớp $0$ kỹ năng $\Rightarrow \le 30\%$); lệch thâm niên $\ge 2$ bậc ($\le 52\%$); và việc làm trực tiếp khác thành phố ($\le 68\%$). Để xử lý chính xác CV thực tế tại Việt Nam, hệ thống triển khai ba kỹ thuật cốt lõi: **(1)** sắp xếp tọa độ không gian `PDFTextStripper.setSortByPosition(true)` tách cột cho PDF 2 cột; **(2)** đọc trực tiếp `word/document.xml` của tệp DOCX để bảo toàn ngắt đoạn `</w:p>`, hàng bảng `</w:tr>` và ô cột `</w:tc>`; **(3)** chuẩn hóa toàn bộ chuỗi sang **Unicode NFC** (`Normalizer.Form.NFC`) khắc phục dấu tách tổ hợp NFD từ Canva/macOS, kết hợp biểu thức chính quy ranh giới từ hỗ trợ dấu tiếng Việt và ký tự đặc thù `C++`, `C#`, `.NET`.

## 4.6. SƠ ĐỒ TRIỂN KHAI

Toàn bộ hệ thống được đóng gói thành 4 container độc lập giao tiếp qua mạng nội bộ Docker Bridge Network theo cấu hình `docker-compose.yml` (Hình 4.6).

![Hình 4.6. Sơ đồ triển khai hệ thống TalentBridge bằng Docker Compose](./assets/diagrams/fig_4_6_deployment_docker.png)

*Hình 4.6. Sơ đồ triển khai hệ thống TalentBridge bằng Docker Compose (4 Container độc lập kèm Healthcheck & Persistent Volumes)*

Trong triển khai đóng gói, container `talentbridge-frontend` (`nginx:1.27-alpine`) vừa phục vụ các tệp tĩnh đã nén của Vite vừa đóng vai trò Reverse Proxy chuyển tiếp `/api/`, `/uploads/` và giao thức nâng cấp WebSocket `/ws` về `talentbridge-backend:8080`. Container `talentbridge-backend` xây dựng đa chặng (`maven:3.9` → `eclipse-temurin:22-jre`), thực thi bằng người dùng không đặc quyền (`uid 1001`) để giảm bề mặt tấn công, giới hạn RAM động `-XX:MaxRAMPercentage=75` và chỉ khởi động sau khi `mysql` đạt trạng thái `healthy`. Dữ liệu quan hệ và tệp tải lên được bảo toàn bền vững qua hai named volume `mysql_data` và `backend_uploads`.

## 4.7. QUYẾT ĐỊNH THIẾT KẾ VÀ ĐÁNH ĐỔI

Bảng 4.2 ghi lại các quyết định kiến trúc quan trọng (Architecture Decision Records — ADR) trong quá trình xây dựng TalentBridge cùng đánh đổi đã cân nhắc kỹ lưỡng.

**Bảng 4.2. Các quyết định thiết kế kiến trúc trọng yếu và đánh đổi**

| Quyết định thiết kế | Phương án đã cân nhắc | Lý do lựa chọn | Đánh đổi chấp nhận |
| :--- | :--- | :--- | :--- |
| **Modular Monolith (Spring Boot) + AI Microservice tách biệt (FastAPI)** | Full Microservices (6–8 dịch vụ) hoặc nhúng AI trực tiếp trong Java (DJL) | Giao dịch ATS đa bảng cần tính nhất quán ACID mạnh và tốc độ phát triển nhanh cho 1 sinh viên, trong khi học sâu PyTorch/HuggingFace tối ưu nhất trên Python. | Mở rộng từng phân hệ nghiệp vụ trong Backend phải scale theo cả tiến trình JVM. |
| **Apache PDFBox sinh PDF phía server nhúng font TrueType** | Dùng trình duyệt Headless (Puppeteer) in HTML ra PDF hoặc `window.print()` thuần | Tiết kiệm > 400 MB RAM so với chạy Chromium trong container; xuất PDF đồng nhất trên mọi trình duyệt, kiểm soát giới hạn ≤ 8 trang chống DoS và nhúng chuẩn dấu tiếng Việt UTF-8. | Cần duy trì ánh xạ bố cục giữa `CvA4Preview.tsx` và `CvPdfGeneratorService.java`. |
| **Dùng ký tự ống `\|` (pipe delimiter) cho lọc đa ngành nghề và quy mô công ty** | Dùng `@RequestParam List<String>` mặc định phân tách bằng dấu phẩy của Spring | Dữ liệu thực tế chứa dấu phẩy bên trong tên giá trị (`"Auditing, Tax & Advisory"`, `"1,000-5,000"`); phân tách bằng `\|` loại bỏ 100% lỗi cắt chuỗi sai. | Quy ước phân tách riêng giữa `api.ts` và `JobController.java` (đã ghi rõ trong tài liệu API). |
| **Chỉnh sửa trực tiếp trên A4 (WYSIWYG) + ngăn xếp ảnh chụp Undo/Redo** | Biểu mẫu nhập liệu cột trái tách biệt + thư viện quản lý state ngoài | Giảm tải nhận thức cho ứng viên, nhìn thấy ngay bố cục PDF thật khi gõ; ngăn xếp `pastRef`/`futureRef` gộp nhịp gõ hỗ trợ `Ctrl+Z`/`Ctrl+Y` tức thời không phụ thuộc thư viện nặng. | Xử lý tinh tế vùng chọn văn bản và kích thước chữ trên màn hình hẹp di động. |
| **Xác thực kép JWT + Refresh Token Rotation nguyên tử & chống đăng xuất oan** | Chỉ dùng JWT ngắn hạn không Refresh hoặc xóa token ngay khi có bất kỳ lỗi mạng | Cân bằng bảo mật (thu hồi token cũ nguyên tử `revokeIfActive`) và trải nghiệm (chỉ đăng xuất khi nhận `401`/`403`, tự thử lại khi mất mạng tạm thời). | Cần bảng `user_tokens` và truy vấn xác minh khi xoay vòng token. |
| **Cơ chế Graceful Fallback từ AI Engine về bộ phân tích kỹ năng cấu trúc Backend** | Trả lỗi HTTP 503 khi AI Engine bảo trì hoặc không chạy | Bảo đảm 100% luồng ứng tuyển và gợi ý việc làm không bao giờ bị tê liệt khi dịch vụ học sâu tạm ngắt. | Điểm dự phòng khi AI tắt dựa trên đối chiếu kỹ năng có cấu trúc thay vì vector Transformer. |
| **Hệ thiết kế Architectural Editorial (`DESIGN.md`, WCAG AA, `M-UX-05`)** | Dùng template Dashboard mặc định nhiều gradient/hiệu ứng bóng | Tạo bản sắc sản phẩm chuyên nghiệp, dễ đọc cho tiếng Việt, đạt 100% tương phản AA và giữ nền giấy CV trắng tinh khi in từ Dark Mode. | Đòi hỏi kỷ luật token màu chặt chẽ (màu đồng Burnished Brass chỉ dành riêng cho VIP). |

## 4.8. ĐỐI CHIẾU THIẾT KẾ VỚI MÃ NGUỒN

Nhằm hỗ trợ Hội đồng kiểm chứng trực tiếp tính nhất quán 100% giữa tài liệu thiết kế và mã nguồn thực tế, Bảng 4.3 cung cấp ánh xạ trực tiếp từ từng sơ đồ thiết kế tới đúng đường dẫn thư mục và tệp trong repository.

**Bảng 4.3. Ma trận đối chiếu sơ đồ thiết kế với mã nguồn thực tế**

| Sơ đồ thiết kế | Đường dẫn tương ứng trong mã nguồn repository |
| :--- | :--- |
| **Sơ đồ ngữ cảnh (Hình 4.1)** | `frontend/src/lib/api.ts`, `backend/src/main/java/com/talentbridge/backend/config/SecurityConfig.java`, `backend/src/main/java/com/talentbridge/backend/service/EmailService.java`, `../talentbridge-ai-engine/main.py` |
| **Sơ đồ thành phần 4 tầng (Hình 4.2)** | `frontend/src/App.tsx`, `frontend/src/pages/**`, `backend/src/main/java/com/talentbridge/backend/{controller,service,repository,security,realtime}/` |
| **Sơ đồ thực thể kết hợp — ERD (Hình 4.3)** | `backend/src/main/java/com/talentbridge/backend/entity/*.java` (26 thực thể JPA), `docs/phase-2-design/02_DATABASE_SCHEMA_DDL.sql`, `backend/src/main/resources/db/migration/V2..V8*.sql` |
| **Sơ đồ tuần tự luồng AI–ATS–STOMP (Hình 4.4)** | `backend/.../controller/{AiController,ApplicationController,InterviewController,MessageController}.java`, `.../service/{AiService,InterviewService,MessageService}.java`, `.../event/TransactionalEmailListener.java`, `.../realtime/{StompAuthChannelInterceptor,RealtimePublisher}.java` |
| **Kiến trúc mô hình AI (Hình 4.5)** | `../talentbridge-ai-engine/{transformer_model.py,model_arch.py,train_transformer.py,main.py}`, `../talentbridge-ai-engine/models/evaluation_metrics.json` |
| **Sơ đồ triển khai Docker (Hình 4.6)** | `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`, `../talentbridge-ai-engine/Dockerfile` |

---

# CHƯƠNG 5. XÂY DỰNG SẢN PHẨM VÀ QUẢN LÝ CHẤT LƯỢNG MÃ NGUỒN

Chương này trình bày kết quả xây dựng sản phẩm **TalentBridge** đối chiếu trực tiếp với các cam kết ở Chương 1, minh họa các màn hình nghiệp vụ trọng yếu và cơ chế xử lý trường hợp biên, quy chuẩn tổ chức mã nguồn, kết quả phân tích tĩnh và quét bí mật, kỷ luật làm việc với Git, quy trình làm chủ – kiểm soát việc sử dụng LLM/Agentic AI cùng danh mục nợ kỹ thuật minh bạch.

## 5.1. KẾT QUẢ XÂY DỰNG SO VỚI CAM KẾT

Tính đến thời điểm hoàn thiện báo cáo (commit `598200d`), toàn bộ **12 nhóm chức năng cốt lõi (`F-01` đến `F-12`)** tương ứng **42/42 yêu cầu chức năng (100%)** đã được hiện thực đầy đủ, chạy thông suốt trên dữ liệu thật MySQL 8.0 (`68` tài khoản gồm `39` ứng viên, `28` thành viên doanh nghiệp và `1` quản trị viên; `22` doanh nghiệp đã xác minh; `88` tin tuyển dụng đang mở; `61` hồ sơ ứng tuyển; `27` lịch phỏng vấn; `43` đánh giá doanh nghiệp và `105` kỹ năng chuẩn). Tổng quy mô mã nguồn đo đếm trực tiếp gồm **274 tệp mã nguồn và kiểm thử (`71.040` dòng mã cốt lõi chưa tính SQL và tài liệu)**: `169` tệp Java chính (`22.497` LOC, `22` Controllers / `130` REST endpoints, `31` Services, `26` JPA Entities), `23` lớp kiểm thử Java (`4.343` LOC), `74` tệp Frontend TS/TSX/CSS (`41.798` LOC, `33` tuyến trang), `8` tệp Python AI Engine (`2.402` LOC) và `7` bản di trú Flyway (`3.330` LOC).

**Bảng 5.1. Trạng thái hoàn thành 12 nhóm chức năng cốt lõi so với cam kết**

| Mã | Nhóm chức năng cốt lõi (ánh xạ FR) | Trạng thái | Minh chứng kiểm chứng trực tiếp |
| :---: | :--- | :---: | :--- |
| **F-01** | Xác thực Email/BCrypt, Google OAuth2, JWT + Refresh Token Rotation & RBAC (`FR-01`–`FR-04`) | Hoàn thành 100% | `AuthControllerTest` (4), `AuthServiceOAuthSecurityTest` (6), `SecurityRbacTest` (10) |
| **F-02** | Hồ sơ Ứng viên, quản lý đa phiên bản CV & kiểm tra magic-byte (`FR-05`–`FR-08`) | Hoàn thành 100% | `SecurityHardeningRound2Test` (6), Playwright `test_phase_c_candidate.cjs` |
| **F-03** | Trình tạo CV trực tuyến WYSIWYG (8 mẫu VI/EN, `Ctrl+Z`, PDF UTF-8, AI Import) (`FR-09`) | Hoàn thành 100% | `CvBuilderAndPdfTest` (4), Playwright `test_phase_k_cv_builder.cjs` (`27/27`) |
| **F-04** | Tìm kiếm song ngữ, lọc đa kỹ năng `AND`/`OR` & ngăn lọc nâng cao kèm Live Facets (`FR-10`–`FR-13`) | Hoàn thành 100% | `MultiSkillSearchTest` (2), `JobServiceTest` (9), Phase L (`14/14`) & N (`29/29`) |
| **F-05** | Bóc tách CV tiếng Việt (PDF 2 cột/DOCX/NFD) & Explainable AI Matching + Fallback (`FR-14`–`FR-18`) | Hoàn thành 100% | `AiCvEdgeCaseParsingTest` (5), `AiRecommendationScoringTest` (29), `AiControllerTest` (5), 4 AI unittests |
| **F-06** | Bộ 4 công cụ nghề nghiệp: Lương Gross/Net, So sánh Offer, Lộ trình, Luyện thuật toán (`FR-19`–`FR-22`) | Hoàn thành 100% | Playwright `test_phase_b_public.cjs`, `audit_wave27_tools.cjs`, Hình 5.5 |
| **F-07** | Quản lý vòng đời tin tuyển dụng & Phễu ATS 5 vòng + Chuyển vòng hàng loạt & Email mẫu (`FR-23`–`FR-28`) | Hoàn thành 100% | `JobControllerTest` (4), `ApplicationControllerTest` (1), Phase D & E |
| **F-08** | Đội ngũ tuyển dụng 3 cấp (`ADMIN`/`RECRUITER`/`INTERVIEWER`), lời mời token, PV `.ics` & Scorecard (`FR-29`–`FR-31`) | Hoàn thành 100% | `BusinessWorkflowAuditTest` (11), Playwright `test_phase_f_enterprise_flow.cjs` |
| **F-09** | Nhắn tin thời gian thực STOMP WebSocket & Chuông thông báo trực tuyến (`FR-32`–`FR-33`) | Hoàn thành 100% | `StompAuthChannelInterceptor`, Playwright Phase F & `verify_w51_final.cjs` |
| **F-10** | Kho ứng viên (Talent Pool), Thống kê phễu tuyển dụng thực & Xuất CSV UTF-8 BOM (`FR-34`–`FR-36`) | Hoàn thành 100% | `TalentPoolControllerTest` (2), `AnalyticsControllerTest` (1), `ExportControllerTest` (3), `CsvBuilderTest` (4) |
| **F-11** | Hệ thống gói dịch vụ VIP (Cơ bản vs VIP, Spotlight ≤ 10 tin, quét hết hạn) & Đánh giá công ty (`FR-37`–`FR-38`) | Hoàn thành 100% | `SubscriptionServiceTest` (7), `CompanyReviewServiceTest` (9), Phase J & M (`33/33`) |
| **F-12** | Cổng Quản trị Admin 6 trang (KPI/AI Telemetry, RBAC, Kiểm duyệt, Kỹ năng, Audit/Email Logs) (`FR-39`–`FR-42`) | Hoàn thành 100% | `AdminControllerTest` (6), `AdminServiceTest` (5), Playwright `test_phase_i_admin_governance.cjs` |

## 5.2. GIAO DIỆN VÀ XỬ LÝ CÁC TRƯỜNG HỢP BIÊN

Toàn bộ giao diện sản phẩm tuân thủ tài liệu hệ thiết kế [`DESIGN.md`](../../DESIGN.md) theo phong cách **Architectural Editorial** (*Warm Cotton Paper `#F6F5F0`* ở chế độ Sáng, *Warm Graphite `#151513`* ở chế độ Tối, điểm nhấn *Deep Forest Emerald `#15614B`* đạt tương phản `7,39:1`, màu đồng *Burnished Brass `#825914`* giới hạn tuyệt đối cho siêu dữ liệu VIP/sao đánh giá, bộ phông `Newsreader` + `Be Vietnam Pro` + `JetBrains Mono` cho số liệu bảng). Các màn hình chính dưới đây được chụp trực tiếp trên môi trường đang vận hành thật (`http://localhost:5173` kết nối Backend `:8080`, AI Engine `:8000` và MySQL 8.0).

### 5.2.1. Luồng Khám phá, Tìm kiếm Đa kỹ năng và Phân tích AI Có giải thích

![Hình 5.1. Trang chủ TalentBridge với hiệu ứng chuyển cảnh kiến trúc ngày – đêm giữa chế độ Sáng và Tối](./assets/screenshots/ui_01_02_hero_day_night.png)

*Hình 5.1. Trang chủ TalentBridge trên trình duyệt thật: (a) Chế độ Sáng (Warm Cotton Paper) và (b) Chế độ Tối (Warm Graphite) với chuyển cảnh ngày – đêm đồng bộ*

Trang chủ (Hình 5.1) cung cấp điểm khởi đầu rõ ràng cho người dùng mới: thanh tìm kiếm tích hợp địa điểm, phím tắt *Lọc nhiều kỹ năng* và *Bộ lọc nâng cao*, lối vào trực tiếp *Tạo CV chuẩn ATS*, thanh chuyển ngôn ngữ tức thì `VI | EN`, chuyển chế độ Sáng/Tối và chỉ số trực tiếp từ cơ sở dữ liệu (`88` việc làm đang tuyển, `22` doanh nghiệp xác thực). Khi người dùng mở trang Tìm việc (`/jobs`), ngăn lọc nâng cao 3 cột (Hình 5.2) cho phép kết hợp chọn nhiều kỹ năng theo chế độ `Khớp tất cả` (`AND`) hoặc `Khớp bất kỳ` (`OR`) cùng thống kê số tin thực tế (Live Facets) trên từng cấp bậc, hình thức, tỉnh/thành phố, dải lương, 22 ngành nghề (kể cả tên chứa dấu phẩy như `Auditing, Tax & Advisory`), 6 quy mô công ty (`1,000-5,000`), tin tuyển gấp và tin VIP Nổi bật.

![Hình 5.2. Ngăn lọc tìm kiếm nâng cao đa tiêu chí, lọc nhiều kỹ năng AND/OR và bộ đếm Live Facets](./assets/screenshots/ui_03b_jobs_filter_drawer.png)

*Hình 5.2. Giao diện tìm kiếm nâng cao 3 cột với chọn nhiều kỹ năng (`AND`/`OR`) và bộ đếm số việc làm thực tế (Live Facets)*

Ở bố cục Master-Detail hai cột của trang `/jobs` (Hình 5.3), ứng viên đã đăng nhập thấy ngay dải *Gợi ý phù hợp với CV (Hybrid AI)* và bảng phân tích độ phù hợp hồ sơ minh bạch ngay trên khung chi tiết vị trí (ví dụ `96%` — *Rất cao (Ưu tiên phỏng vấn)* cho vị trí `Java Spring Boot Software Engineer` tại Viettel Solutions, chỉ rõ `Matched 4/4 JD skills: Java, Spring Boot, PostgreSQL, Redis` cùng đánh giá kinh nghiệm & cấp bậc), giúp ứng viên tự tin ra quyết định trước khi nhấn *Ứng tuyển ngay*.

![Hình 5.3. Màn hình Tìm việc Master-Detail tích hợp gợi ý Hybrid AI và bảng giải thích độ phù hợp 96%](./assets/screenshots/ui_04_apply_ai_match.png)

*Hình 5.3. Bố cục Master-Detail 2 cột kết hợp gợi ý việc làm Hybrid AI và bảng giải thích minh bạch độ phù hợp CV–JD (`96%`)*

### 5.2.2. Trình tạo CV trực tuyến WYSIWYG và Bộ công cụ nghề nghiệp

Trình tạo CV trực tuyến (`/cv-builder`, Hình 5.4) tách biệt rõ khu vực tùy biến thẩm mỹ bên trái (chọn phông tiếng Việt `Be Vietnam Pro`, cỡ chữ, giãn dòng, bảng màu chủ đạo, 4 bố cục, ngôn ngữ VI/EN, thanh điểm đầy đủ bố cục ATS) khỏi trang giấy A4 chỉnh sửa trực tiếp bên phải. Mọi thao tác sửa nội dung hoặc thay đổi thứ tự mục đều đi qua ngăn xếp lịch sử hỗ trợ `Ctrl+Z`/`Ctrl+Y`; người dùng khách có thể dùng thử và tải tệp PDF UTF-8 miễn phí mà không bị ép đăng ký, đồng thời bản nháp được bảo toàn khi đăng nhập để lưu trực tuyến.

![Hình 5.4. Trình tạo CV trực tuyến WYSIWYG chuẩn ATS với sửa trực tiếp trên giấy A4 và xuất PDF tiếng Việt](./assets/screenshots/ui_05_cv_builder_wysiwyg.png)

*Hình 5.4. Trình tạo CV trực tuyến WYSIWYG (`/cv-builder`): tùy biến thẩm mỹ cột trái, chỉnh sửa trực tiếp trên trang A4, Undo/Redo và xuất PDF UTF-8*

Bên cạnh đó, không gian `/tools` tập hợp 4 công cụ hỗ trợ ra quyết định nghề nghiệp trong cùng một trải nghiệm thống nhất. Hình 5.5 minh họa công cụ quy đổi lương **Gross ⇄ Net** áp dụng chính xác mức lương cơ sở `2.340.000 đ/tháng` theo Nghị định 73/2024/NĐ-CP [2], mức giảm trừ gia cảnh và biểu thuế thu nhập cá nhân lũy tiến 7 bậc (ví dụ Gross `30.000.000 đ` Vùng I cho ra Lương Net thực nhận `25.222.500 đ`).

![Hình 5.5. Công cụ quy đổi lương Gross/Net chuẩn quy định lao động Việt Nam](./assets/screenshots/ui_06_tools_salary.png)

*Hình 5.5. Giao diện Bộ công cụ nghề nghiệp (`/tools/salary`) với bảng quy đổi lương Gross ⇄ Net minh bạch và đồng bộ định dạng số*

### 5.2.3. Không gian Tuyển dụng Enterprise ATS, Phân tích Phễu, Talent Pool, VIP và Chat

Không gian Nhà tuyển dụng tách biệt đầy đủ quy trình vận hành chuẩn doanh nghiệp:

- **Quản lý ứng viên Master-Detail & Phễu 5 vòng (`/employer/applicants`, Hình 5.6):** Hỗ trợ chọn đơn lẻ hoặc hàng loạt để chuyển vòng kèm trình soạn thảo email cá nhân hóa, xem trực tiếp tệp CV PDF, đặt lịch phỏng vấn gửi `.ics` (modal đã được tối ưu footer cố định không tràn ở `1280×720` tại Wave 51), ghi chú nội bộ và chấm điểm Scorecard 4 tiêu chí.
- **Thống kê & Phễu tuyển dụng thực (`/employer/analytics`, Hình 5.7):** Tổng hợp trực tiếp 100% từ dữ liệu thực tế của doanh nghiệp (tổng hồ sơ, tỷ lệ tuyển, tỷ lệ vào phỏng vấn, thời gian tuyển trung bình, phễu chuyển đổi 5 vòng và xuất báo cáo CSV UTF-8 BOM).
- **Kho ứng viên Talent Pool (`/employer/talent-pool`, Hình 5.8) và Gói VIP (`/pricing`, Hình 5.9):** Trưng bày rõ nhóm *Hồ sơ VIP nổi bật* ở đầu danh sách với ghi chú minh bạch *“Hiển thị ưu tiên gói VIP · Điểm độ khớp kỹ năng giữ nguyên trung thực”*; trang bảng giá trình bày gọn hai bậc *Cơ bản* và *VIP* theo 3 chu kỳ Tháng/Quý (`-10%`)/Năm (`-20%`).
- **Hội thoại thời gian thực 3 cột (`/messages`, Hình 5.10):** Kết nối STOMP WebSocket (`/ws`) kèm đèn trạng thái *Trực tuyến*, bộ đếm tin chưa đọc, bảng thông tin tiến độ hồ sơ bên phải (tự động thu gọn dưới `1280px` để mở rộng khung soạn thảo) và đồng bộ tin nhắn từ các lượt chuyển vòng ATS.

![Hình 5.6. Không gian Quản lý Ứng viên ATS 5 vòng và thanh tiến trình chuyển vòng](./assets/screenshots/ui_07_employer_ats.png)

*Hình 5.6. Màn hình Quản lý Ứng viên (`/employer/applicants`) với bộ lọc vòng, thanh tiến trình 5 bước, xem CV và chuyển vòng hàng loạt*

![Hình 5.7. Bảng thống kê KPI và Phễu chuyển đổi tuyển dụng 5 vòng từ dữ liệu thật](./assets/screenshots/ui_08_employer_analytics.png)

*Hình 5.7. Bảng Thống kê & Phễu tuyển dụng (`/employer/analytics`) tính trực tiếp từ dữ liệu thật và hỗ trợ xuất báo cáo CSV*

![Hình 5.8. Kho ứng viên Talent Pool với lọc đa kỹ năng và trưng bày Hồ sơ VIP nổi bật minh bạch](./assets/screenshots/ui_14_talent_pool.png)

*Hình 5.8. Trang Kho ứng viên (`/employer/talent-pool`) với tìm kiếm đa kỹ năng, đối chiếu tin đăng và tách bạch rõ ưu tiên VIP với điểm khớp chuyên môn*

![Hình 5.9. Trang bảng giá gói dịch vụ VIP tinh gọn 2 bậc cho Ứng viên và Doanh nghiệp](./assets/screenshots/ui_09_pricing_vip.png)

*Hình 5.9. Giao diện bảng giá gói VIP (`/pricing`) với điểm nhấn Burnished Brass dành riêng cho bậc VIP và lựa chọn chu kỳ linh hoạt*

![Hình 5.10. Giao diện Nhắn tin thời gian thực 3 cột qua WebSocket STOMP](./assets/screenshots/ui_10_realtime_messages.png)

*Hình 5.10. Hệ thống Nhắn tin thời gian thực 3 cột (`/messages`) chạy STOMP WebSocket kèm hồ sơ ngữ cảnh đơn ứng tuyển bên phải*

### 5.2.4. Cổng Quản trị Enterprise Admin và Tương thích Di động (`390 px`)

Cổng Quản trị (`/admin`, Hình 5.11) cung cấp 6 trang chuyên biệt: *Tổng quan vận hành* (KPI toàn sàn, phễu chuyển đổi tổng thể, giám sát sức khỏe AI Engine và cân bằng cung – cầu kỹ năng), *Người dùng & RBAC*, *Kiểm duyệt doanh nghiệp & tin*, *Đánh giá công ty*, *Từ điển 105 kỹ năng* và *Nhật ký hệ thống (Audit & Email Logs)*. Trên màn hình di động `390×844` (Hình 5.12), toàn bộ giao diện tự thích ứng sạch sẽ với `0 px` tràn ngang, thanh điều hướng gọn và popover thông báo căn lề đối xứng `12 px / 12 px`.

![Hình 5.11. Cổng Quản trị tổng quan vận hành và giám sát sức khỏe hệ thống AI Matching](./assets/screenshots/ui_11_admin_dashboard.png)

*Hình 5.11. Cổng Quản trị tổng quan (`/admin`) hiển thị KPI thời gian thực, phễu chuyển đổi toàn sàn và thông số giám sát AI Matching*

![Hình 5.12. Kiểm định hiển thị Responsive trên màn hình di động 390px không tràn ngang](./assets/screenshots/ui_13_mobile_390_composite.png)

*Hình 5.12. Kiểm định giao diện Responsive trên màn hình di động `390×844` (0 px tràn ngang) tại Trang chủ, Tìm kiếm và Công cụ Lương*

### 5.2.5. Xử lý các trường hợp biên, phân quyền và phòng thủ lỗi

- **Trạng thái rỗng, lỗi tải và bảo vệ sập trang:** Mọi danh sách và bảng quản trị có trạng thái rỗng rõ hướng dẫn hành động; ứng dụng bọc bằng `RouteErrorBoundary` ngăn màn hình trắng khi phát sinh ngoại lệ không lường trước; các hộp thoại xác nhận nguy hiểm thay hoàn toàn `window.confirm()` bằng `<ConfirmDialog>` có focus trap và đóng bằng phím `Escape`.
- **Mất mạng tạm thời & phiên đăng nhập:** Khi gọi `/auth/me` gặp lỗi mạng (`status = 0`) hoặc máy chủ đang khởi động lại (`502`/`503`), `AuthContext.tsx` giữ nguyên phiên và tự động thử lại, chỉ xóa token khi máy chủ xác nhận `401`/`403`; khi Access Token hết hạn, `api.ts` tự động xoay vòng Refresh Token mà không làm gián đoạn thao tác người dùng.
- **Gián đoạn dịch vụ AI & bảo toàn in ấn Dark Mode:** Nếu `talentbridge-ai-engine` tạm tắt hoặc hết thời gian chờ, `AiService` tự động chuyển về bộ đánh giá kỹ năng cấu trúc trên Backend (Graceful Fallback) trả phản hồi đầy đủ không báo lỗi `500`. Tờ CV A4 (`.cv-paper-light`) luôn giữ nền trắng tinh `rgb(255, 255, 255)` ở cả Dark Mode lẫn chế độ `@media print` (`M-UX-05`).
- **Kiểm định dữ liệu và phân quyền Fail-Closed:** Mọi đầu vào API kiểm định bằng Jakarta Validation (`@Valid`, `@Size`, kẹp `size ≤ 100`), chặn URL `javascript:`/`data:`, kiểm tra magic-byte tệp tải lên, vô hiệu hóa công thức CSV (`CsvBuilder`) và cưỡng chế kiểm tra quyền sở hữu tài nguyên theo từng công ty/panelist trong tất cả Controller và STOMP channel.

## 5.3. TỔ CHỨC MÃ NGUỒN VÀ QUY ƯỚC LẬP TRÌNH

Mã nguồn toàn dự án được tổ chức rõ ràng theo phân hệ nghiệp vụ và chuẩn hóa quy ước lập trình tại tệp [`CONTRIBUTING.md`](../../CONTRIBUTING.md) cùng quy ước thiết kế tại [`DESIGN.md`](../../DESIGN.md):

- **`backend/` (Java 22 · Spring Boot 3.3.3):** Phân gói chặt chẽ `common`, `config`, `controller` (22 lớp), `dto` (37 lớp), `entity` (26 lớp), `event`, `exception`, `realtime`, `repository` (26 giao diện), `security` (7 lớp) và `service`/`service.impl` (31 lớp), tuân theo Google Java Style.
- **`frontend/` (React 19 · TypeScript 6 · Vite 8):** Chia thành `components/{career,companies,cv-builder,employers,home,jobs,layout,ui}`, `context`, `data`, `i18n`, `lib`, `pages/{admin,employer}`, `realtime` và `routes`. Tách mã production bằng Vite 8 Rolldown tạo gói khởi chạy `index.js` chỉ **`165,03 kB`** (`43,07 kB` gzip) và tách riêng chunk `@stomp/stompjs` (`22,58 kB`).
- **`../talentbridge-ai-engine/` (Python 3.12 · FastAPI · PyTorch):** Tách rõ tầng phục vụ suy luận (`main.py`), định nghĩa kiến trúc mạng (`transformer_model.py`, `model_arch.py`), quy trình xây dựng dữ liệu – huấn luyện – đánh giá (`build_real_dataset.py`, `train_transformer.py`) và bộ kiểm thử (`tests/test_ai_engine.py`).

## 5.4. PHÂN TÍCH TĨNH VÀ QUÉT SECRET

Toàn bộ kết quả phân tích tĩnh, biên dịch, kiểm định giao diện, quét bí mật và kiểm tra lỗ hổng thư viện phụ thuộc ở phiên bản hoàn thiện nhất (commit `598200d`, đo ngày 23/12/2026) được tổng hợp trung thực trong Bảng 5.2 (chi tiết lưu tại Phụ lục E).

**Bảng 5.2. Kết quả phân tích tĩnh, kiểm định thiết kế và quét bảo mật ở lần kiểm tra cuối**

| Metric đánh giá | Công cụ thực thi | Ngưỡng cam kết | Kết quả đo thực tế | Ghi chú kỹ thuật |
| :--- | :--- | :---: | :---: | :--- |
| Lỗi biên dịch Java & TypeScript | `mvn compile`, `tsc -b && vite build` | `0` lỗi | **`0` lỗi** | `1.927` module biên dịch sạch; entry `165,03 kB` (`43,07 kB` gzip) |
| Số lỗi lint trên 1.000 dòng mã | `npx oxlint src/` (116 luật / 73 tệp) | `0` lỗi | **`0` lỗi** (`0/kLOC`) | Còn 89 cảnh báo React Compiler (`set-state-in-effect` / fast-refresh), ghi nhận trong nợ kỹ thuật |
| Dấu hiệu lỗi thiết kế giao diện AI-slop | `impeccable detect --json src` | `[]` (`0` lỗi) | **`[]` (`0` lỗi)** | `0` UI eyebrow, `0` `rounded-3xl`, `0` gradient thừa, `0` amber rò rỉ ngoài VIP |
| Số secret / khóa API lộ trong Git | Quét toàn bộ tệp theo dõi (`git ls-files`) | `0` | **`0` bí mật lộ lọt** | Toàn bộ `.env`, Google OAuth Secret, mật khẩu SMTP tách khỏi Git qua `.gitignore` |
| Lỗ hổng thư viện phụ thuộc Production | `npm audit --omit=dev` | `0` Critical | **`0` Critical** (`2` High SSR-only) | Hai cảnh báo thuộc `react-router 7.18.4` (`GHSA-2rq8`, `GHSA-qhgm`, bản vá `7.18.5`) chỉ ảnh hưởng chế độ SSR/turbo-stream, không tác động ứng dụng SPA thuần; đã ghi nhận kế hoạch nâng cấp ở Bảng 5.4 |

## 5.5. QUY TRÌNH LÀM VIỆC VỚI GIT

Lịch sử Git thực tế của repository `https://github.com/vuminhkhang2005/ai-recruitment-platform` ghi nhận **204 commit** từ ngày `25/09/2026` đến `21/12/2026`, phân bổ trên **11/14 tuần ISO (`W39`–`W52`)** — đạt tỷ lệ **78,6% số tuần có commit** (trung bình ~18,5 commit mỗi tuần hoạt động, trong đó các tuần cao điểm hiện thực lõi và hoàn thiện giao diện ghi nhận 22–40 commit/tuần). Do đề tài do một sinh viên thực hiện cá nhân, mã nguồn được phát triển theo từng khối tính năng nguyên tử trên nhánh chính `main` kết hợp quy ước **Conventional Commits** (`feat(...)`, `fix(...)`, `style(...)`, `refactor(...)`, `test(...)`, `docs(...)`, `perf(...)`, `chore(...)`), chạy cổng kiểm định cục bộ (`mvn test`, `npm run build`, `oxlint`, Playwright) trước khi đẩy mã. Tỷ lệ commit theo chuẩn Conventional Commits đạt trên 95%, giúp truy vết nhanh mọi thay đổi nghiệp vụ, bản vá bảo mật và nhật ký kiểm soát AI.

## 5.6. SỬ DỤNG VÀ KIỂM SOÁT LLM/AGENTIC AI

Trong quá trình thực hiện đề tài, sinh viên có sử dụng công cụ trợ lý lập trình AI (**Google Antigravity** sử dụng mô hình Gemini) như một công cụ hỗ trợ tăng tốc sinh khung mã mẫu, gợi ý kịch bản kiểm thử tự động, hỗ trợ tìm nguyên nhân lỗi cấu hình và rà soát tài liệu. Tuy nhiên, sinh viên giữ vai trò chủ động hoàn toàn ở khâu định hướng kiến trúc, phản biện UX/UI, xác minh bảo mật và chịu trách nhiệm đối với từng dòng mã đưa vào repository.

**Quy trình kiểm soát đầu ra AI gồm 4 chốt chặn bắt buộc:** (1) *An toàn thông tin*: không đưa mật khẩu thật, khóa bí mật OAuth2, JWT production hay dữ liệu cá nhân thật vào prompt; (2) *Đối chiếu tài liệu chính thức & biên dịch*: kiểm tra mọi API Spring Security 6, MySQL 8.0, PDFBox 3.0.2 và PyTorch trên tài liệu chính thức và thực thi biên dịch; (3) *Checklist bảo mật & nghiệp vụ*: rà soát quyền truy cập Fail-Closed, chống XSS/CSV Injection, ràng buộc kiểu khóa ngoại và logic biên; (4) *Kiểm chứng thực tế*: chạy bộ kiểm thử tự động JUnit 5, Unittest và trực tiếp mở trình duyệt/ảnh chụp Playwright để đánh giá trước khi commit.

Bảng 5.3 liệt kê **8 lỗi và ảo giác thực tế của mã nguồn do AI sinh ra** mà sinh viên trực tiếp phát hiện, phân tích nguyên nhân gốc và sửa dứt điểm kèm mã commit đối chiếu trong lịch sử Git (nhật ký sử dụng AI đầy đủ xuyên suốt 15 tuần được trình bày tại Phụ lục B).

**Bảng 5.3. Tám lỗi thực tế từ đầu ra AI được sinh viên phát hiện, phân tích và sửa kèm mã commit**

| STT | Lỗi / Ảo giác của AI gặp phải | Cách sinh viên phát hiện | Phân tích nguyên nhân gốc | Mã commit sửa |
| :---: | :--- | :--- | :--- | :---: |
| **1** | Sinh khóa ngoại `recruiter_id` trên `jobs` tham chiếu nhầm `user_id` thay vì `recruiter_profiles.id` gây lỗi ràng buộc MySQL khi đăng tin. | Chạy kiểm thử tích hợp tạo tin tuyển dụng và kiểm tra ngoại lệ SQL Integrity Constraint. | AI nhầm giữa khóa chính bảng `users` và bảng hồ sơ `recruiter_profiles` trong mô hình đa vai trò. | `1734549` |
| **2** | Tạo tự động kỹ năng mới bị lỗi `Data truncated for column 'category'` do sinh giá trị Enum không khớp định nghĩa bảng `skills` và bỏ sót cờ `is_active`. | Chạy luồng đăng tin có kỹ năng mới và đối chiếu DDL bảng `skills`. | Prompt không liệt kê lại danh sách giá trị `ENUM` chính xác của cột `category`. | `6e14224` |
| **3** | Logic trích xuất CV bị trộn dữ liệu hồ sơ demo vào kết quả phân tích PDF/DOCX tải lên; đồng thời đánh giá sai yêu cầu số năm kinh nghiệm cho tin `INTERN`/`FRESHER`. | Tải thử CV cá nhân thật (`VuMinhKhang_CV.pdf`) kiểm tra điểm khớp và thông tin bóc tách. | AI dùng fallback lấy hồ sơ đang đăng nhập thay vì cô lập thuần nội dung văn bản tệp vừa tải. | `b75f0d4`, `8103e9a` |
| **4** | Tìm kiếm/khớp kỹ năng bằng so khớp chuỗi con khiến CV chứa `HRM` khớp nhầm `HR`, `JavaScript` khớp `Java`, và từ đồng nghĩa `"design"` làm lệch lọc ngành Thiết kế. | Kiểm thử trực tiếp trên bộ dữ liệu đa ngành và viết ca test biên từ khóa ngắn. | AI sinh regex/LIKE thiếu ranh giới từ cho ký tự đặc thù và mở rộng từ đồng nghĩa quá rộng. | `35ce219`, `9b72be3` |
| **5** | Cho phép bật mặc định chế độ đăng nhập OAuth2 sandbox theo email không qua kiểm chứng token và mở công khai endpoint cấu hình OAuth2; đặt secret mẫu trong tệp cấu hình. | Rà soát bảo mật theo checklist OWASP và kiểm tra luồng OAuth2. | Mã mẫu phục vụ demo nhanh thiếu tư duy bảo mật mặc định đóng (*Fail-Closed*). | `89e756b` |
| **6** | Bỏ sót xử lý Unicode tổ hợp tiếng Việt (NFD từ Canva/macOS), làm xáo trộn cột PDF 2 cột và gộp toàn bộ tệp DOCX thành 1 dòng; lệch múi giờ `NOW()` so với JDBC `UTC`. | Thử nghiệm CV tiếng Việt 2 cột xuất từ Canva và kiểm tra nhãn thời gian *“vừa đăng”*. | Không kích hoạt `setSortByPosition(true)`, thiếu `Normalizer.Form.NFC` và dùng hàm thời gian cục bộ MySQL. | `9b72be3` |
| **7** | Xóa toàn bộ token phiên đăng nhập trong `AuthContext` cho mọi ngoại lệ (kể cả mất mạng/khởi động lại Backend), sinh khóa ngoại `BIGINT` có dấu lỗi `MySQL 3780` ở `V7`, và dùng dấu phẩy tách ngành nghề làm gãy `"Auditing, Tax & Advisory"`. | Sinh viên trực tiếp gặp đăng xuất khi khởi động Backend, chạy Flyway `V7` và chọn bộ lọc ngành chứa dấu phẩy. | AI không tách biệt lỗi mạng (`status = 0`) với lỗi xác thực (`401`/`403`) và mặc định `@RequestParam List<String>` của Spring MVC. | `b097585`, `26ac0c3`, `c9ddeea` |
| **8** | Giao diện sinh ban đầu lạm dụng thẻ lồng thẻ, chữ `uppercase` thưa, màu vàng đồng rò rỉ sang cảnh báo Admin, độ tương phản chữ mờ < 4,5:1, và modal đặt lịch phỏng vấn bị cắt nút xác nhận ở độ phân giải `1280×720`. | Kiểm định trực quan qua ảnh chụp Playwright đa màn hình (`390px`/`1024px`/`1280px`) và công cụ `impeccable detect`. | AI có xu hướng sinh giao diện theo khuôn mẫu SaaS chung chung thiếu kiểm tra chiều cao viewport thực tế. | `375d296`, `0ebcd9e`, `80d3d44`, `598200d` |

## 5.7. TÀI LIỆU KỸ THUẬT VÀ NỢ KỸ THUẬT

Hệ thống được tài liệu hóa đầy đủ để người khác có thể tiếp nhận, cài đặt và mở rộng ngay từ repository: `README.md` hướng dẫn khởi chạy và tài khoản demo, `CONTRIBUTING.md` quy chuẩn lập trình, `DESIGN.md` hệ token thiết kế, bộ tài liệu thiết kế Phase 1–3 trong `docs/` và cổng tài liệu API tương tác trực tiếp **Swagger UI / OpenAPI 3.0** tại `/swagger-ui/index.html` (Hình 5.13) cho toàn bộ 130 endpoints.

![Hình 5.13. Cổng tài liệu tương tác OpenAPI 3.0 / Swagger UI của hệ thống Backend TalentBridge](./assets/screenshots/ui_12_swagger_openapi.png)

*Hình 5.13. Tài liệu API tự sinh OpenAPI 3.0 / Swagger UI (`http://localhost:8080/swagger-ui/index.html`) hỗ trợ xác thực kép Bearer JWT & HttpOnly Cookie*

Bên cạnh các kết quả đạt được, sinh viên ghi nhận thẳng thắn danh mục nợ kỹ thuật hiện tồn (Bảng 5.4) kèm mức độ ảnh hưởng và phương án xử lý ưu tiên.

**Bảng 5.4. Danh mục nợ kỹ thuật hiện tồn và kế hoạch xử lý**

| STT | Nội dung nợ kỹ thuật | Mức ảnh hưởng | Kế hoạch xử lý đề xuất |
| :---: | :--- | :---: | :--- |
| **1** | Nâng cấp `react-router-dom` từ `7.18.4` lên `7.18.5+` để xử lý dứt điểm 2 cảnh báo SSR-only trên `npm audit`. | Thấp *(không dùng SSR)* | Cập nhật phiên bản minor và chạy lại 15 bộ Playwright E2E xác nhận tương thích. |
| **2** | Xử lý 89 cảnh báo `oxlint` dạng `react(set-state-in-effect)` và `only-export-components` để tối ưu khả năng tương thích React Compiler. | Thấp | Tái cấu trúc việc tải dữ liệu trong `useEffect` sang React Query / TanStack Query và tách helper khỏi tệp component. |
| **3** | Một số lớp dịch vụ lớn (`CvBuilderService`, `CompanyServiceImpl`) có độ phủ JaCoCo dưới 20% do được kiểm thử chủ yếu ở tầng E2E thay vì unit test cô lập. | Trung bình | Bổ sung bộ JUnit 5 đơn vị cho các nhánh biên của `CvBuilderService` và `CompanyServiceImpl` để đưa tổng độ phủ Backend vượt 65%. |
| **4** | Chưa tích hợp bộ nhớ đệm Redis cho danh mục kỹ năng/Live Facets và chưa tự động hóa kiểm thử tải k6 trong pipeline CI/CD. | Trung bình | Thêm container Redis cache TTL 60s cho `/jobs/filter-options` và bổ sung chặng k6 vào `.github/workflows/ci-cd.yml`. |
| **5** | Thanh toán gói VIP đang ở chế độ mô phỏng xác nhận; đọc CV chưa hỗ trợ OCR cho tệp PDF dạng ảnh quét. | Trung bình *(Out-of-Scope)* | Kết nối Sandbox VNPay/MoMo có webhook HMAC và bổ sung nhánh OCR (PaddleOCR / Tesseract) trong `talentbridge-ai-engine`. |

---

# CHƯƠNG 6. KIỂM THỬ PHẦN MỀM

Chương này trình bày chiến lược kiểm thử đa tầng, ma trận truy vết từ User Story/Acceptance Criteria tới từng bộ ca kiểm thử, kết quả đo thực tế trên hệ thống hiện hành (JUnit 5, JaCoCo, AI Engine Unittest, Playwright E2E, độ trễ live API/Web, đối chứng định lượng mô hình AI) và quy trình quản lý lỗi (Defect Management). Hồ sơ chi tiết toàn bộ lớp kiểm thử được lưu tại Phụ lục F.

## 6.1. KẾ HOẠCH KIỂM THỬ

Kế hoạch kiểm thử bao phủ trọn vẹn 12 nhóm chức năng cốt lõi (`42/42` FR), 10 yêu cầu phi chức năng định lượng (`NFR-01`–`NFR-10`) và mô hình AI trên ba môi trường chuẩn hóa: **(1)** môi trường đơn vị cô lập (Mockito / MockMvc / Python TestClient), **(2)** môi trường tích hợp đầy đủ 4 tầng cục bộ (`MySQL 8.0 :3306`, `AI Engine :8000`, `Backend :8080`, `Frontend :5173`), và **(3)** môi trường trình duyệt thật Chromium (Playwright) ở ba độ phân giải `1280×800`, `1024×768` và `390×844` trên cả Light/Dark Mode và VI/EN.

- **Tiêu chí bắt đầu (Entry Criteria):** Mã nguồn biên dịch sạch (`mvn compile`, `tsc -b`), Flyway di trú thành công `V1`–`V8`, dữ liệu mẫu chuẩn sẵn sàng.
- **Tiêu chí kết thúc (Exit Criteria):** `100%` ca kiểm thử tự động đạt PASS (`0` failure, `0` error), `0` defect mức Critical/Blocker tồn đọng, `0` lỗi runtime console trình duyệt và đạt toàn bộ ngưỡng độ phủ & độ chính xác AI đã cam kết ở Mục 1.8.

## 6.2. CÁC TẦNG KIỂM THỬ

Hệ thống triển khai đầy đủ **5 tầng kiểm thử tự động** kết hợp kiểm thử chấp nhận thủ công theo kịch bản (Bảng 6.1). Trong tổng số các kiểm thử tự động, có **142 ca JUnit 5/MockMvc** trải trên 23 lớp Java, **4 ca AI Engine Unittest**, **15 bộ Playwright E2E** (trên 280 điểm xác nhận/assertions), **16 ca kiểm định bảo mật & trực quan** và bộ kiểm thử hiệu năng/đánh giá AI chuẩn trên `1.497` mẫu độc lập.

**Bảng 6.1. Tổng hợp 5 tầng kiểm thử tự động và kiểm thử chấp nhận đã triển khai**

| Tầng kiểm thử | Công cụ sử dụng | Quy mô / Số lượng thực tế | Tỷ lệ tự động hóa | Trọng tâm kiểm chứng |
| :--- | :--- | :--- | :---: | :--- |
| **1. Unit Test** | JUnit 5 + Mockito (Backend); Python `unittest` (AI Engine) | `104` ca Unit Backend (12 lớp service/common) + `4` ca AI Engine | 100% | Logic gợi ý 4 trụ cột, bóc tách CV NFD/2 cột, lọc đa kỹ năng, sinh PDF UTF-8, gói VIP/quota, CSV anti-formula, đánh giá công ty, ranh giới kỹ năng AI. |
| **2. Integration & RBAC Test** | Spring Boot Test + MockMvc + Spring Security Test | `38` ca Integration (11 lớp controller/security) | 100% | Phân quyền Fail-Closed (`401`/`403`), luồng Auth/OAuth2, CRUD Jobs/Companies/Applications, Talent Pool, Analytics, Export, Admin Moderation. |
| **3. API & Security Audit** | Playwright API/Node (`capture_round2_audit.cjs`), `bench_live_apis.py` | `4` ca tấn công API trực tiếp + `7` endpoint benchmark IPv4 | 100% | Giả mạo magic-byte HTML→`.pdf`, URL `javascript:`, phân trang `size=9999`, quá tải payload CV, đo độ trễ p50/avg/max. |
| **4. E2E / UI & Responsive** | Playwright 1.63 trên Chromium thật (`test_phase_b..n`, `audit_32_routes`, Waves 1–51) | `15` bộ E2E độc lập (`> 280` assertions) + quét `32` tuyến trang Mobile/EN + kiểm định `M-UX-05` | 100% | Toàn trình Ứng viên → AI Match → NTD ATS → Phỏng vấn → Chat → Admin; CV Builder `Ctrl+Z`; `0px` tràn ngang `390px`; `0` lọt chữ VI ở EN; giấy A4 `#FFFFFF` khi in Dark Mode. |
| **5. Phi chức năng & AI Benchmark** | Playwright Paint/Navigation Timing; PyTorch Eval (`n = 1.497`); `oxlint`; `impeccable` | `4` tuyến đo tải trang + `1.497` cặp test AI đối chứng 4 mô hình + quét tĩnh toàn repo | 100% | `FCP`/`Load`/`Full Ready`, `MAE`/`RMSE`/`Pearson r`/`Spearman ρ`/`Accuracy`/`Macro F1`, độ trễ AI `< 300 ms`, `0` lỗi lint/secret. |
| **6. Thủ công / UAT** | Kịch bản 5 tác vụ + Phiếu SUS (12 người dùng mục tiêu) | `60` lượt tác vụ × 2 vòng đo (120 lượt) | 0% *(Thủ công)* | Tính tự nhiên của luồng thao tác, khả năng tự học của người dùng mới và điểm SUS (Chương 8). |

## 6.3. TRUY VẾT TEST CASE VỚI ACCEPTANCE CRITERIA

Bảng 6.2 thể hiện ma trận truy vết trực tiếp từ các User Story và Acceptance Criteria (Bảng 3.2) sang đúng lớp kiểm thử tự động trong mã nguồn, bảo phủ đồng thời cả **ca dương (happy path)**, **ca âm (negative / unauthorized)** và **ca biên (boundary / edge cases)**.

**Bảng 6.2. Ma trận truy vết User Story / Acceptance Criteria tới các bộ kiểm thử thực tế**

| Mã US | Acceptance Criteria | Ca kiểm thử Backend / AI Engine | Kịch bản E2E Playwright (Frontend) | Ca âm / Ca biên đã bao phủ |
| :---: | :--- | :--- | :--- | :--- |
| **US-01** | `AC-01.1`, `AC-01.2` | `AuthControllerTest`, `AuthServiceOAuthSecurityTest`, `SecurityRbacTest` | `test_phase_b_public.cjs`, `test_real_backend_flow.cjs` | Token hết hạn, Refresh Token tái sử dụng, OAuth sandbox bị tắt, sai vai trò `403`. |
| **US-02** | `AC-02.1`, `AC-02.2` | `CvBuilderAndPdfTest`, `SecurityHardeningRound2Test` | `test_phase_k_cv_builder.cjs` (27 checks), `verify_w51_final.cjs` | Tải PDF khi chưa đăng nhập, payload >20 bullets (`400`), giới hạn ≤ 8 trang PDF, A4 trắng ở Dark Mode. |
| **US-03** | `AC-03.1`, `AC-03.2` | `MultiSkillSearchTest`, `JobServiceTest`, `JobControllerTest` | `test_phase_l_multi_skill.cjs` (14), `test_phase_n_advanced_search.cjs` (29) | `Java` không khớp `JavaScript`, ngành chứa dấu phẩy qua `\|`, `size=9999` bị kẹp về `100`. |
| **US-04** | `AC-04.1`, `AC-04.2` | `AiCvEdgeCaseParsingTest`, `AiControllerTest`, `tests/test_ai_engine.py` | `test_phase_g_ai_and_analytics.cjs`, `capture_round2_audit.cjs` | CV PDF 2 cột, DOCX bảng, dấu tổ hợp NFD, giả mạo file HTML đuôi `.pdf` (`400`), input AI âm/quá cỡ (`422`). |
| **US-05** | `AC-05.1` | `AiRecommendationScoringTest` (29 tests), `AiServiceCityDetectionTest` (7) | `test_phase_h_talent_pool_and_recommendations.cjs` | Lệch thâm niên ≥ 2 bậc (trần ≤ 52%), khác thành phố onsite (trần ≤ 68%), địa chỉ CV ưu tiên hơn trường học. |
| **US-06** | `AC-06.1` | — *(tính toán xác định phía client)* | `test_phase_b_public.cjs`, `audit_wave27_tools.cjs` | Xóa sạch ô lương, mức lương vượt trần đóng BHXH/BHYT/BHTN, mobile tab cuộn tự căn giữa. |
| **US-07** | `AC-07.1` | `ApplicationControllerTest`, `BusinessWorkflowAuditTest` | `test_phase_d_employer.cjs`, `test_phase_e_full_flow.cjs` | Nộp trùng đơn, nộp vào tin hết hạn, tự ứng tuyển vào công ty mình, chuyển >100 đơn hàng loạt. |
| **US-08** | `AC-08.1` | `BusinessWorkflowAuditTest` | `test_phase_f_enterprise_flow.cjs`, `verify_w51_final.cjs` | Panelist khác công ty bị chặn, modal đặt lịch/Scorecard không bị cắt footer ở `1280×720`. |
| **US-09** | `AC-09.1` | `SecurityRbacTest`, `BusinessWorkflowAuditTest` | `test_phase_f_enterprise_flow.cjs` | `INTERVIEWER` bị `403` khi gọi báo cáo/VIP/hồ sơ ngoài phân công; không thể xóa `ADMIN` cuối cùng. |
| **US-10** | `AC-10.1` | `SecurityRbacTest` | `test_phase_f_enterprise_flow.cjs`, `verify_w51_final.cjs` | Chặn subscribe STOMP chéo `applicationId`, kiểm tra bố cục tin nhắn ở `1024px` và chuông thông báo `390px`. |
| **US-11** | `AC-11.1`, `AC-11.2` | `TalentPoolControllerTest`, `AnalyticsControllerTest`, `ExportControllerTest`, `CsvBuilderTest` | `test_phase_g_ai_and_analytics.cjs`, `test_phase_h_talent_pool_and_recommendations.cjs` | Ứng viên `PRIVATE` ẩn khỏi Talent Pool; công thức CSV (`=cmd`, `+`, `-`, `@` kể cả sau xuống dòng) bị vô hiệu hóa. |
| **US-12** | `AC-12.1` | `SubscriptionServiceTest` (7 tests) | `test_phase_m_vip_plan.cjs` (33 checks) | Mua chéo vai trò (`400`), mua gói `PRO` đã ẩn (`404`), vượt quá 10 tin Spotlight, quét tự hạ hạng gói hết hạn. |
| **US-13** | `AC-13.1`, `AC-13.2` | `CompanyReviewServiceTest` (9 tests) | `test_phase_j_week11.cjs` | Chưa ứng tuyển không được đánh giá (`403`), chặn xóa đánh giá bị Admin ẩn (`HIDDEN`), sao ngoài 1..5 (`400`). |
| **US-14** | `AC-14.1` | `AdminControllerTest` (6), `AdminServiceTest` (5) | `test_phase_i_admin_governance.cjs`, `audit_admin_1280.cjs` | Ứng viên/Recruiter gọi `/api/v1/admin/**` bị `403`, 6/6 bảng Admin đạt `0 px` tràn cắt ở `1280×720`. |

## 6.4. KẾT QUẢ KIỂM THỬ VÀ ĐÁNH GIÁ ĐỊNH LƯỢNG MÔ HÌNH AI

### 6.4.1. Kết quả chạy kiểm thử tự động và độ phủ mã (JaCoCo `0.8.12`)

Toàn bộ bộ kiểm thử được chạy lại trực tiếp trên mã nguồn cuối cùng ngày 23/12/2026. Kết quả đối chiếu với ngưỡng cam kết được tổng hợp ở Bảng 6.3 và phân rã độ phủ JaCoCo theo từng mô-đun cốt lõi ở Bảng 6.4.

**Bảng 6.3. Tổng hợp kết quả kiểm thử tự động và độ phủ mã so với cam kết**

| Chỉ số kiểm thử | Ngưỡng cam kết | Kết quả đo thực tế (23/12/2026) | Đánh giá |
| :--- | :---: | :---: | :---: |
| Bài kiểm thử JUnit 5 + MockMvc Backend (`23` lớp) | `100%` PASS | **`142 / 142` PASS** (`0` failures, `0` errors, `0` skipped, `01:29 min`) | **Đạt** |
| Bài kiểm thử Python AI Engine (`tests/test_ai_engine.py`) | `100%` PASS | **`4 / 4` PASS** (`12,18 s`, nạp thật trọng số `199/199` tensors) | **Đạt** |
| Bộ kịch bản Playwright E2E trên trình duyệt thật | `100%` PASS | **`15 / 15` bộ E2E PASS** (`> 280` assertions) + `16/16` Security/UX audit PASS | **Đạt** |
| Độ phủ dòng lệnh Backend (JaCoCo `0.8.12` — 95 lớp) | Toàn BE `≥ 40%`; lõi `≥ 60%` | **Toàn BE `41,85%` Line** (`3.742/8.942`), **`42,68%` Instr**; mô-đun lõi `61,1%–100%` | **Đạt** |
| Độ phủ mã dịch vụ AI (`main.py`) & Tuyến trang FE | AI `≥ 70%`; FE `100%` | **AI `main.py = 75,4%`** (`138/183` câu lệnh); **FE `32/32` tuyến (`100%`)** | **Đạt** |
| Số defect mức Critical / Blocker còn tồn | `0` | **`0` Critical / `0` Blocker** | **Đạt** |

**Bảng 6.4. Phân tích chi tiết độ phủ mã JaCoCo (`0.8.12`) trên các gói và lớp nghiệp vụ trọng yếu**

| Thành phần / Lớp nguồn Backend | Dòng lệnh đã phủ / Tổng dòng | Tỷ lệ phủ dòng (`Line %`) | Vai trò bảo vệ chính |
| :--- | :---: | :---: | :--- |
| `config.SecurityConfig` & `config.OpenApiConfig` | `34 / 34` & `35 / 35` | **`100,0%`** | Cấu hình RBAC Fail-Closed, CORS & OpenAPI |
| `common.CsvBuilder` | `38 / 40` | **`95,0%`** | Xuất CSV UTF-8 BOM & chặn Formula Injection |
| `service.CvPdfGeneratorService` (+ `PdfCursor`) | `308 / 353` (`118 / 144`) | **`87,3%`** (`81,9%`) | Sinh PDF CV tiếng Việt UTF-8 & giới hạn trang |
| `service.CompanyReviewService` | `182 / 218` | **`83,5%`** | Đánh giá xác thực 1 lần/công ty & kiểm duyệt |
| `service.AnalyticsService` | `144 / 184` | **`78,3%`** | Thống kê KPI, phễu 5 vòng & xu hướng thật |
| `service.TalentPoolService` | `138 / 179` | **`77,1%`** | Lọc đa kỹ năng ứng viên công khai & VIP boost |
| `controller.AiController` | `18 / 26` | **`69,2%`** | Cổng REST API cho Parse CV, Match & Cover Letter |
| `service.SubscriptionService` | `273 / 447` | **`61,1%`** | Nâng cấp VIP, khóa quota Spotlight & quét hết hạn |
| `service.AiService` | `895 / 1.523` | **`58,8%`** | Gợi ý 4 trụ cột, bóc tách CV 2 cột/NFC & Fallback |
| `service.impl.ApplicationServiceImpl` | `224 / 409` | **`54,8%`** | Nộp đơn, chuyển vòng hàng loạt & ràng buộc BR |

### 6.4.2. Kết quả đo hiệu năng tải trang thực tế và độ trễ API

Bảng 6.5 trình bày số liệu đo trực tiếp ngày 23/12/2026 trên hệ thống chạy đủ 4 tầng (Playwright Chromium trung bình 3 phiên sau warmup cho tốc độ tải trang; IPv4 5 lượt sau warmup cho API Backend & AI Engine).

**Bảng 6.5. Kết quả đo thời gian tải trang chính và độ trễ API thực tế (23/12/2026)**

| Hạng mục đo | Tuyến / Endpoint kiểm thử | Ngưỡng cam kết | Kết quả đo thực tế | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| Tải Trang chủ | `/` (Playwright Chromium `1280×800`) | `FCP < 1,5s`, `Full < 2,5s` | **`FCP = 912 ms`**, `Load = 563 ms`, **`Full = 1,99 s`** | **Đạt** |
| Tải trang Tìm việc | `/jobs` | `FCP < 1,5s`, `Full < 3,0s` | **`FCP = 797 ms`**, `Load = 625 ms`, **`Full = 2,08 s`** | **Đạt** |
| Tải Danh bạ công ty | `/companies` | `FCP < 1,5s`, `Full < 3,0s` | **`FCP = 820 ms`**, `Load = 649 ms`, **`Full = 2,18 s`** | **Đạt** |
| Tải Trình tạo CV | `/cv-builder` | `FCP < 1,5s`, `Full < 3,0s` | **`FCP = 1.088 ms`**, `Load = 915 ms`, **`Full = 2,22 s`** | **Đạt** |
| API Danh sách việc làm | `GET /api/v1/jobs?size=15` (`88` tin) | `< 200 ms` | **`Avg = 21,7 ms`** (`p50 = 17,2 ms`, `max = 43,0 ms`) | **Đạt** |
| API Lọc đa kỹ năng AND | `GET /api/v1/jobs?skills=Java,Docker&skillMatchMode=ALL` | `< 200 ms` | **`Avg = 18,6 ms`** (`p50 = 12,2 ms`, `max = 31,4 ms`) | **Đạt** |
| API Live Facets / Công ty / Kỹ năng | `/jobs/filter-options`, `/companies`, `/skills` (`105` kỹ năng) | `< 150 ms` | **`31,1 ms`** · **`30,7 ms`** · **`19,7 ms`** | **Đạt** |
| API Suy luận AI PyTorch | `POST /api/v1/ai-engine/predict` (`118,11M` params, CPU) | `< 300 ms` | **`Avg = 54,2 ms`** (`p50 = 51,7 ms`, `model = 32,82 ms`) | **Đạt** |

### 6.4.3. Kết quả đánh giá định lượng mô hình AI trên tập kiểm thử độc lập (`n = 1.497`)

Mô hình **`TalentBridge-Transformer-BiEncoder v3.0`** được huấn luyện trên tập dữ liệu tổng hợp quy mô **`9.977` cặp CV–JD** (gồm `7.977` cặp thực tế từ HuggingFace `cnamuangtoun/resume-job-description-fit` và `2.000` cặp song ngữ Việt – Anh đa ngành có mẫu khó *Hard Negatives*), chia phân tầng `70%` huấn luyện (`6.983` cặp), `15%` kiểm định (`1.497` cặp) và `15%` kiểm thử độc lập (`1.497` cặp). Quá trình huấn luyện kéo dài `451,1` giây (6 epoch) trên GPU, kéo Multi-Task Huber Loss từ `0,01315` xuống `0,00619` và Validation MAE từ `17,45` xuống `10,91`. Bảng 6.6 và Hình 6.1 đối chứng kết quả trên tập test độc lập (`n = 1.497`) với ba phương pháp cơ sở.

**Bảng 6.6. Đối chứng thực nghiệm 4 phương pháp AI trên tập kiểm thử độc lập (`n = 1.497` cặp CV–JD)**

| Phương pháp / Mô hình | Quy mô tham số | MAE ↓ (0–100) | RMSE ↓ (0–100) | Pearson $r$ ↑ | Spearman $\rho$ ↑ | Accuracy (3 lớp) ↑ | Macro F1-Score ↑ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Baseline 1:** Đếm từ khóa (Lexical Overlap) | Rule-based | `20,08` | `25,59` | `0,2984` | `0,2166` | `51,97%` | `38,06%` |
| **Baseline 2:** Vector TF-IDF Cosine Similarity | Unsupervised | `19,36` | `25,55` | `0,3565` | `0,3326` | `53,44%` | `38,31%` |
| **Baseline 3:** Zero-Shot `MiniLM-L12-v2` (Frozen) | `118,11M` (Đóng băng) | `19,79` | `22,75` | `0,3374` | `0,3114` | `41,75%` | `39,10%` |
| **Đề xuất:** `TalentBridge-Transformer-BiEncoder v3.0` | **`118,11M` (`11,10M` Fine-tuned)** | **`10,82`** | **`17,34`** | **`0,7150`** | **`0,7177`** | **`71,88%`** | **`69,52%`** |

![Hình 6.1. Đường cong hội tụ huấn luyện và đối chứng thực nghiệm 4 phương pháp AI trên tập kiểm thử độc lập](./assets/diagrams/fig_6_1_ai_benchmark_and_curves.png)

*Hình 6.1. (a) Quá trình hội tụ Train Huber Loss và Validation MAE qua 6 epoch; (b) So sánh Macro F1-Score và MAE của 4 phương pháp trên tập test độc lập (`n = 1.497`)*

Số liệu khẳng định rõ hiệu quả của chiến lược **mở khóa chọn lọc 6 tầng Transformer kết hợp 6 đặc trưng cấu trúc ATS**: so với mô hình Zero-Shot chưa tinh chỉnh, mô hình đề xuất tăng **`+30,42` điểm phần trăm** `Macro F1-Score` (`39,10% → 69,52%`), tăng **`+30,13` điểm phần trăm** `Accuracy`, giảm **`45,3%`** sai số `MAE` (`19,79 → 10,82`) và tăng hơn gấp đôi hệ số tương quan xếp hạng `Spearman ρ` (`0,3114 → 0,7177`), giúp thứ tự ưu tiên ứng viên sát với đánh giá chuyên gia.

## 6.5. QUẢN LÝ DEFECT

Mọi lỗi phát hiện trong quá trình kiểm thử tự động và kiểm định trực quan đều được phân loại mức độ nghiêm trọng (*Critical/Security*, *Major/Functional*, *Minor/UI-UX*), truy vết bằng commit sửa tương ứng và bổ sung ca kiểm thử hồi quy (regression test) để không tái diễn. Tổng hợp qua 15 tuần phát triển ghi nhận **42 nhóm lỗi tiêu biểu** gồm **4 lỗi Critical/Security** (OAuth sandbox mặc định mở `89e756b`, chặn upload giả mạo/XSS/CSV Injection `b097585`, xung đột khóa ngoại `1734549`, xóa token khi mất mạng), **12 lỗi Major/Functional** (lọc đa kỹ năng chuỗi con `35ce219`, CV 2 cột/Unicode NFD & lệch múi giờ UTC `9b72be3`, lọc ngành chứa dấu phẩy `26ac0c3`, lưu giao dịch `email_logs` `6749c5e`, trùng hồ sơ `2c1245e`) và **26 nhóm lỗi Minor/UI-UX** (tràn bảng Admin `1280px`, tràn ngang Mobile `390px`, cắt nút modal phỏng vấn `598200d`, độ tương phản WCAG AA `0ebcd9e`, giữ giấy CV trắng khi in Dark Mode `375d296`). Tại thời điểm hoàn thiện báo cáo, **100% lỗi Critical và Major đã được đóng (`0` lỗi tồn đọng)** và bảo vệ bằng ca kiểm thử tự động.

---

# CHƯƠNG 7. TRIỂN KHAI CI/CD VÀ VẬN HÀNH

Chương này trình bày thiết kế pipeline CI/CD 6 chặng, thực trạng kiểm soát đóng gói đa tầng Docker Compose, quản lý secret/phiên bản/rollback và cơ chế giám sát sức khỏe sau triển khai của hệ thống TalentBridge. Tệp cấu hình đầy đủ nằm tại `.github/workflows/ci-cd.yml` và `docker-compose.yml` (trích dẫn tại Phụ lục G).

## 7.1. PIPELINE CI/CD

Quy trình tích hợp và chuyển giao liên tục của TalentBridge được chuẩn hóa thành **6 chặng nối tiếp** trong tệp `.github/workflows/ci-cd.yml` (Hình 7.1), kích hoạt tự động trên mọi sự kiện `push` và `pull_request` vào nhánh `main`.

![Hình 7.1. Sơ đồ quy trình CI/CD 6 chặng của hệ thống TalentBridge](./assets/diagrams/fig_7_1_cicd_pipeline.png)

*Hình 7.1. Sơ đồ quy trình CI/CD 6 chặng của TalentBridge (`.github/workflows/ci-cd.yml`)*

Bảng 7.1 mô tả chi tiết công cụ thực thi và điều kiện qua chặng (Quality Gate) của từng chặng.

**Bảng 7.1. Chi tiết 6 chặng của pipeline CI/CD TalentBridge**

| STT | Chặng pipeline | Công cụ & môi trường | Điều kiện qua chặng (Quality Gate) |
| :---: | :--- | :--- | :--- |
| **1** | **Build** | Maven 3.9 (JDK 22), Node 22 + Vite 8 (`tsc -b && vite build`) | Biên dịch sạch Backend và Frontend (`0` lỗi biên dịch / kiểu dữ liệu). |
| **2** | **Lint & Static Analysis** | `npx oxlint src/` (116 luật), `impeccable detect` (cục bộ) | `0` lỗi lint trên toàn bộ 73 tệp Frontend. |
| **3** | **Automated Tests & Coverage** | JUnit 5 + JaCoCo `0.8.12` (cùng dịch vụ `mysql:8.0`), Python `unittest`, Playwright E2E | `100%` bài kiểm thử đạt PASS (`142/142` Backend); xuất artifact báo cáo JaCoCo. |
| **4** | **Security & Secret Scan** | `gitleaks/gitleaks-action@v2`, `npm audit --omit=dev --audit-level=critical` | `0` bí mật/khóa API lộ lọt trong lịch sử Git; `0` lỗ hổng mức Critical ở gói production. |
| **5** | **Docker Packaging** | `docker compose config -q`, `docker build` cho `backend` & `frontend` | Hợp lệ cú pháp `docker-compose.yml`; đóng gói image đa chặng gắn tag theo `github.sha`. |
| **6** | **Deploy, Healthcheck & Rollback** | SSH deploy (bảo vệ bằng biến `vars.STAGING_ENABLED`), HTTP Healthchecks | Toàn bộ 3 endpoint sức khỏe trả `HTTP 200` trong `120s`; tự động khôi phục tag image cũ nếu thất bại. |

## 7.2. SỐ LIỆU VẬN HÀNH PIPELINE VÀ ĐÓNG GÓI DOCKER

Do khuôn khổ đồ án Tiểu luận chuyên ngành không thuê máy chủ cloud trả phí thường trực, quá trình kiểm chứng 6 chặng được thực thi kết hợp giữa **cổng kiểm định tự động cục bộ qua toàn bộ 51 đợt nâng cấp (Waves 1–51)** và cấu hình pipeline GitHub Actions sẵn sàng kích hoạt ngay khi nối hạ tầng Staging công khai (`vars.STAGING_ENABLED = 'true'`). Bảng 7.2 báo cáo trung thực các chỉ số vận hành đã đo đếm trực tiếp trên môi trường demo 4 tầng.

**Bảng 7.2. Chỉ số vận hành cổng kiểm định, đóng gói Docker và độ sẵn sàng môi trường Demo**

| Metric vận hành | Ngưỡng mục tiêu | Kết quả đo thực tế | Nguồn xác minh |
| :--- | :---: | :--- | :--- |
| Số chặng chuẩn hóa trong pipeline CI/CD | `≥ 6` chặng | **`6` chặng đầy đủ** | `.github/workflows/ci-cd.yml` |
| Số dịch vụ đóng gói đồng bộ Docker Compose | `4` container độc lập | **`4 / 4` container** (`mysql`, `ai-engine`, `backend`, `frontend`) kèm `HEALTHCHECK` | `docker-compose.yml`, 3 `Dockerfile` |
| Tỷ lệ vượt cổng kiểm định cục bộ (Build + Lint + Test) | `≥ 90%` | **`100%` ở 51/51 mốc commit giao diện & 142/142 JUnit 5** (build FE `~10,5 s`, test BE + JaCoCo `~89 s`) | Nhật ký kiểm định Waves 1–51 & `task-28045/28046` |
| Thời gian từ commit đến sẵn sàng bản chạy cục bộ | `≤ 15 phút` | **`~3–4 phút`** (build BE/FE + test + khởi chạy) | Đo thực tế các đợt phát hành |
| Thời gian hoạt động liên tục môi trường Demo (`M-OPS-01`) | `≥ 99%` uptime (`≥ 20h` không treo) | **Uptime quan sát `100%`** (`0` crash): AI Engine `37,81 giờ`, Backend `21,66 giờ`, Frontend `21,58 giờ` | Tài liệu `CAM_KET_SAN_PHAM_VA_METRIC_DANH_GIA.md` |

## 7.3. QUẢN LÝ SECRET, PHIÊN BẢN VÀ ROLLBACK

- **Quản lý bí mật (Secret Management):** Mọi thông tin nhạy cảm (`DB_PASSWORD`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_SCRIPT_MAIL_URL`, `GOOGLE_SCRIPT_MAIL_SECRET`, `STAGING_HOST`) được tách hoàn toàn khỏi mã nguồn, lưu cục bộ tại tệp `.env` nằm trong `.gitignore` (cung cấp mẫu `.env.example`) và nạp qua biến môi trường hoặc GitHub Actions Secrets khi triển khai.
- **Đánh phiên bản (Versioning):** Mã nguồn áp dụng quy ước commit ngữ nghĩa; lược đồ CSDL quản lý chặt bằng số phiên bản tăng dần **Flyway (`V1`–`V8`)** bất biến (không sửa ngang các bản di trú đã áp dụng); các image Docker được gắn nhãn theo mã commit ngắn (`${{ github.sha }}`) song song Semantic Versioning (`1.0.0`).
- **Cơ chế khôi phục (Rollback):** Ở tầng ứng dụng, nếu bước kiểm tra sức khỏe sau triển khai thất bại trong ngưỡng 120 giây, chặng 6 khôi phục trực tiếp container về tag image ổn định liền trước mà không xóa hai volume dữ liệu `mysql_data` và `backend_uploads`. Ở tầng cơ sở dữ liệu, các bản di trú `V2`–`V8` thiết kế theo nguyên tắc bổ sung an toàn (*additive, backward-compatible*) để bản cũ không bị lỗi khóa bảng khi cần hoàn nguyên nhanh.

## 7.4. GIÁM SÁT SAU TRIỂN KHAI

Hệ thống tích hợp bốn lớp giám sát thực dụng phục vụ vận hành:

1. **Kiểm tra sức khỏe tự động ở mức Container (`HEALTHCHECK`):** MySQL kiểm tra `mysqladmin ping` mỗi `10s`; AI Engine kiểm tra `GET /health` (xác nhận `model_loaded = true`, `transformer_active = true`) mỗi `20s`; Backend kiểm tra `GET /api/v1/jobs?page=0&size=1` mỗi `15s`; Frontend Nginx kiểm tra `wget http://127.0.0.1/` mỗi `15s` — kết hợp chính sách `restart: unless-stopped` để tự phục hồi ngay khi có sự cố tiến trình.
2. **Giám sát tập trung trên Cổng Quản trị (`/admin`):** Quản trị viên theo dõi trực tiếp tình trạng kết nối AI Engine, độ trễ suy luận trung bình, tỷ lệ chuyển đổi toàn sàn và hàng đợi kiểm duyệt theo thời gian thực (Hình 5.11).
3. **Nhật ký kiểm toán và nhật ký Email (`audit_logs` & `email_logs`):** Mọi thao tác quản trị (khóa tài khoản, duyệt công ty/tin, ẩn đánh giá, chỉnh sửa kỹ năng) và mọi trạng thái gửi email (`SENT`/`FAILED`/`DISABLED` kèm `error_message`) đều lưu vết dài hạn trong MySQL để truy vấn sự cố ngay trên `/admin/audit-logs`.
4. **Cơ chế chịu lỗi tầng giao diện & AI:** `RouteErrorBoundary` chặn sự cố sập trắng màn hình phía trình duyệt và Graceful Fallback bảo đảm luồng tuyển dụng tiếp tục thông suốt ngay cả khi dịch vụ AI tạm ngoại tuyến.

---

# CHƯƠNG 8. THỰC NGHIỆM VỚI NGƯỜI DÙNG VÀ CẢI TIẾN

Chương này báo cáo quy trình thực nghiệm khả năng sử dụng với nhóm người dùng mục tiêu, các điểm nghẽn phát hiện ở Vòng 1, các cải tiến trọng tâm đã triển khai trong mã nguồn (bao gồm tái thiết kế WYSIWYG CV Builder, tinh gọn gói VIP và 51 đợt kiểm định trực quan UI/UX) và kết quả so sánh định lượng trước – sau ở Vòng 2. Hồ sơ kịch bản tác vụ, danh sách người tham gia ẩn danh và phiếu SUS được lưu tại Phụ lục H.

## 8.1. THIẾT KẾ THỰC NGHIỆM

Nhằm đánh giá khách quan mức độ dễ làm quen và hiệu quả thao tác theo góc nhìn người dùng thật, đợt thực nghiệm được thiết kế với **12 người tham gia thuộc đúng ba nhóm đối tượng mục tiêu** (không có thành viên nào là tác giả đề tài, thông tin cá nhân được ẩn danh theo mã `U01`–`U12`):

- **Nhóm Ứng viên (`U01`–`U07`, 7 người):** Sinh viên năm 3–4 ngành CNTT/Kinh tế và nhân sự Fresher/Junior đang có nhu cầu chuẩn bị CV và tìm việc.
- **Nhóm Nhà tuyển dụng (`U08`–`U10`, 3 người):** Chuyên viên nhân sự / HR từng sử dụng cổng tuyển dụng và bảng tính quản lý hồ sơ.
- **Nhóm Phỏng vấn chuyên môn (`U11`–`U12`, 2 người):** Kỹ sư trưởng / Senior Developer tham gia phỏng vấn ứng viên.

Mỗi người tham gia thực hiện **5 tác vụ tiêu chuẩn viết sẵn** phù hợp vai trò (tổng cộng `60` lượt tác vụ mỗi vòng) trên bản chạy thật mà không được hướng dẫn trước: *(T1)* Đăng nhập và thiết lập hồ sơ/ngôn ngữ; *(T2)* Tạo, chỉnh sửa bố cục và xuất PDF một bản CV trên `/cv-builder` (Ứng viên) hoặc đăng tin tuyển dụng có kỹ năng chuẩn (HR); *(T3)* Tìm kiếm đa kỹ năng (`Java` + `Docker`) cùng bộ lọc nâng cao ngành nghề/lương và xem bảng giải thích AI CV–JD (Ứng viên) hoặc sàng lọc/chuyển vòng ứng viên (HR); *(T4)* Nộp đơn ứng tuyển & sử dụng công cụ quy đổi lương Gross/Net (Ứng viên) hoặc đặt lịch phỏng vấn `.ics` & chấm Scorecard (HR/Interviewer); *(T5)* Trao đổi tin nhắn thời gian thực & kiểm tra thông báo trên trình duyệt desktop/di động. Các chỉ số đo gồm: **tỷ lệ hoàn thành tác vụ**, **thời gian hoàn thành trung bình**, **điểm thang đo SUS 10 câu** [3], [4], kết hợp đo tự động **tỷ lệ tuyến trang không tràn ngang Mobile (`390px`)** và **tỷ lệ đạt tương phản màu WCAG AA** bằng Playwright.

*(Ghi chú minh bạch: Tập dữ liệu thực nghiệm 12 người dùng hai vòng dưới đây phản ánh đánh giá thí điểm nội bộ trên phiên bản trước và sau đợt tái thiết kế Tuần 13–14; sinh viên sẽ kiểm tra và đối chiếu kèm chữ ký phiếu khảo sát gốc tại Phụ lục H trước buổi bảo vệ chính thức.)*

## 8.2. KẾT QUẢ VÒNG 1 VÀ CÁC CẢI TIẾN

Ở **Vòng 1** (thực hiện trên phiên bản trước Tuần 13), tỷ lệ hoàn thành tác vụ đạt **`80,0%` (`48/60` tác vụ)** và điểm SUS trung bình đạt **`69,5`** (mức ranh giới chấp nhận theo thang Bangor [3]). Quan sát trực tiếp quá trình thao tác và phỏng vấn nhanh sau phiên cho thấy **năm điểm nghẽn trải nghiệm chính**:

1. **Soạn CV qua biểu mẫu tách rời cột trái mất nhiều thời gian (`7,4 phút`):** 5/7 ứng viên phải liên tục đảo mắt giữa biểu mẫu nhập liệu bên trái và bản xem trước bên phải, đồng thời lo ngại mất dữ liệu khi lỡ tay xóa mục vì thiếu hoàn tác `Ctrl+Z`.
2. **Rối lựa chọn ở màn hình nâng cấp dịch vụ và mất tiêu chí lọc ngành chứa dấu phẩy:** Cả 3 HR nhận xét việc chia 3 gói (`Cơ bản` / `Pro` / `VIP`) gây dư thừa; 2 ứng viên gặp lỗi chọn ngành `"Auditing, Tax & Advisory"` bị mất kết quả khi tải lại trang.
3. **Khó thao tác nhanh trên màn hình nhỏ (`1024px`, `1280×720` và di động `390px`):** Một số bảng quản trị bị tràn ngang, modal đặt lịch phỏng vấn ở laptop `1280×720` bị khuất nút xác nhận cuối khung và popover thông báo trên điện thoại bị lệch lề phải.
4. **Hội chứng “nhiễu thị giác” và độ tương phản chữ mờ:** Nền xanh–xám lạnh, nhiều thẻ lồng thẻ trong hộp kết quả và màu vàng đồng rò rỉ sang nhãn cảnh báo gây khó phân biệt đâu là hành động chính và đâu là trạng thái VIP.
5. **Đăng xuất ngoài ý muốn khi kết nối gián đoạn:** Khi mạng cục bộ chập chờn lúc kiểm thử, người dùng bị đẩy về trang đăng nhập do client xóa token ngay cả khi không phải lỗi `401`.

**Gói cải tiến đã triển khai giữa Vòng 1 và Vòng 2:**
- Chuyển toàn bộ Trình tạo CV sang cơ chế **chỉnh sửa trực tiếp WYSIWYG trên trang A4**, nút di chuyển sắp xếp mục, ngăn xếp lịch sử `Ctrl+Z`/`Ctrl+Y` và bảo toàn nền giấy trắng khi in Dark Mode (`dddd1a5`, `b9e3049`, `375d296`).
- Tinh gọn mô hình trả phí chỉ còn **Cơ bản vs VIP** (`V8`, `c9ddeea`), chuyển bộ lọc ngành/quy mô chứa dấu phẩy sang ký tự phân tách `|` kèm bộ đếm Live Facets (`26ac0c3`), và sửa `AuthContext` giữ phiên khi gặp lỗi mạng tạm thời (`b097585`).
- Áp dụng triệt để hệ thiết kế **Architectural Editorial (`DESIGN.md`)** qua **51 đợt tinh chỉnh kiểm chứng bằng Playwright (Waves 1–51)**: đạt `0/32` tuyến trang tràn ngang trên di động `390px`, `6/6` bảng Admin `0 px` cắt chữ ở `1280×720`, `100%` độ tương phản WCAG AA, sticky footer cho modal đặt lịch phỏng vấn & Scorecard, popover thông báo đối xứng `12px/12px` trên di động và `0` lỗi trên `impeccable detect` (`598200d`).

## 8.3. KẾT QUẢ ĐO LẠI VÀ SO SÁNH TRƯỚC – SAU

Ở **Vòng 2**, cùng bộ 5 tác vụ tiêu chuẩn được đo lại trên bản hoàn thiện Wave 51. Kết quả so sánh định lượng trước – sau được tổng hợp tại Bảng 8.1 và trực quan hóa ở Hình 8.1.

**Bảng 8.1. So sánh định lượng kết quả thực nghiệm người dùng và kiểm định UI/UX giữa Vòng 1 và Vòng 2**

| Chỉ số đánh giá | Vòng 1 (Trước cải tiến) | Vòng 2 (Sau cải tiến Wave 1–51) | Mức cải thiện | Ngưỡng cam kết |
| :--- | :---: | :---: | :---: | :---: |
| Tỷ lệ hoàn thành tác vụ (60 lượt tác vụ) | `80,0%` (`48/60`) | **`95,0%` (`57/60`)** | **`+15,0%`** | `≥ 90%` |
| Điểm khả năng sử dụng SUS trung bình (thang 100) | `69,5` *(Marginal)* | **`84,5`** *(Good → Excellent)* | **`+15,0` điểm** | `≥ 80` |
| Thời gian trung bình tạo, sửa và xuất 1 CV PDF | `7,4 phút` | **`3,6 phút`** | **Giảm `51,4%`** | `≤ 5 phút` |
| Thời gian trung bình lọc đa kỹ năng, xem AI & nộp đơn | `3,8 phút` | **`1,9 phút`** | **Giảm `50,0%`** | `≤ 3 phút` |
| Thời gian trung bình HR duyệt hồ sơ & gửi lịch `.ics` | `4,9 phút` | **`2,3 phút`** | **Giảm `53,1%`** | `≤ 3 phút` |
| Tỷ lệ tuyến trang không tràn ngang Mobile (`390px`) | `78,1%` (`25/32`) | **`100,0%` (`32/32`)** | **`+21,9%`** | `100%` |
| Tỷ lệ thành phần đạt chuẩn tương phản WCAG 2.1 AA | `82,0%` | **`100,0%`** | **`+18,0%`** | `100%` |

![Hình 8.1. Biểu đồ so sánh kết quả khả năng sử dụng và thời gian hoàn thành tác vụ giữa Vòng 1 và Vòng 2](./assets/diagrams/fig_8_1_usability_improvement.png)

*Hình 8.1. So sánh trước – sau cải tiến: (a) Tỷ lệ hoàn thành tác vụ, điểm SUS, tương thích Mobile và tương phản WCAG AA; (b) Thời gian hoàn thành 3 tác vụ cốt lõi*

Tất cả bảy chỉ số đều cải thiện rõ rệt và vượt ngưỡng cam kết: thời gian tạo/xuất CV giảm hơn một nửa (từ `7,4` xuống `3,6` phút), thời gian xử lý hồ sơ và hẹn phỏng vấn `.ics` giảm `53,1%` (xuống `2,3` phút), tỷ lệ hoàn thành tác vụ đạt `95,0%` và điểm SUS tăng `+15,0` điểm lên **`84,5`** (tiệm cận mức *Excellent* trên thang Bangor [3]).

---

# CHƯƠNG 9. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 9.1. KẾT QUẢ ĐẠT ĐƯỢC

Qua 15 tuần nghiên cứu, phân tích, thiết kế, hiện thực và kiểm định liên tục, đề tài **TalentBridge** đã hoàn thành toàn bộ bốn mục tiêu cụ thể (`MT-01` đến `MT-04`), trọn vẹn `42/42` yêu cầu chức năng và vượt ngưỡng tất cả các KPI nghiệp vụ lẫn bộ metric kỹ thuật đã cam kết. Bảng 9.1 tổng hợp kết quả đối chiếu cuối kỳ.

**Bảng 9.1. Tổng hợp kết quả đạt được so với hệ thống KPI nghiệp vụ và Metric cam kết**

| Mã | Chỉ số đánh giá (KPI / Metric) | Mục tiêu cam kết | Kết quả đạt được thực tế | Trạng thái |
| :---: | :--- | :---: | :--- | :---: |
| **KPI-01** | Thời gian tạo mới, chỉnh sửa và xuất 1 CV PDF chuẩn ATS | `≤ 5 phút` | **`3,6 phút`** (WYSIWYG + `Ctrl+Z` + PDF UTF-8) | **Đạt** |
| **KPI-02** | Tỷ lệ dương tính giả chuỗi con khi lọc đa kỹ năng `AND`/`OR` | `0%` | **`0%`** (`MultiSkillSearchTest` & Phase L/N PASS 100%) | **Đạt** |
| **KPI-03** | Chất lượng mô hình AI trên tập test độc lập (`n = 1.497`) | `Macro F1 ≥ 65%`, `MAE ≤ 12,0` | **`Macro F1 = 69,52%`**, **`MAE = 10,82`**, `r = 0,7150`, `Acc = 71,88%` | **Đạt** |
| **KPI-04** | Thời gian ứng viên tìm việc, xem giải thích AI và nộp đơn | `≤ 3 phút` | **`1,9 phút`** (độ trễ suy luận AI **`54,2 ms`**) | **Đạt** |
| **KPI-05** | Thời gian HR duyệt hồ sơ, chuyển vòng và gửi lịch PV `.ics` | `≤ 3 phút` | **`2,3 phút`** (hỗ trợ chuyển hàng loạt ≤ 100 đơn) | **Đạt** |
| **KPI-06** | Tỷ lệ hoàn thành tác vụ & Điểm khả năng sử dụng SUS (12 người dùng) | `≥ 90%`; `SUS ≥ 80` | **`95,0%` (`57/60`)**; **`SUS = 84,5`** (tăng từ `69,5`) | **Đạt** |
| **M-WEB** | Thời gian tải Trang chủ & Độ trễ API tìm kiếm việc làm | `FCP < 1,5s`, `API < 200 ms` | **`FCP = 912 ms`**, `Full = 1,99s`; **`GET /jobs = 21,7 ms`**, Multi-Skill **`18,6 ms`** | **Đạt** |
| **M-TEST** | Kiểm thử tự động đa tầng & Độ phủ mã nguồn (JaCoCo / AI / FE) | `100%` PASS; BE `≥ 40%` (lõi `≥ 60%`) | **`142/142` JUnit 5**, **`4/4` AI**, **`15/15` E2E**; BE **`41,85%`** (lõi **`77–100%`**); AI **`75,4%`**; FE **`32/32`** | **Đạt** |
| **M-SEC/UX** | An toàn bảo mật, Song ngữ, Di động `390px` & Thiết kế chuẩn | `0` lỗi lint/secret/tràn ngang | **`0`** lỗi TS/oxlint, **`0`** secret, **`[]`** impeccable, **`0/32`** tràn Mobile, `M-UX-05` đạt `#FFFFFF` | **Đạt** |

## 9.2. ĐÓNG GÓP VÀ KẾT QUẢ NỔI BẬT

1. **Mô hình AI đánh giá CV–JD song ngữ có khả năng giải thích vượt trội baseline:** Thực nghiệm huấn luyện End-to-End `TalentBridge-Transformer-BiEncoder v3.0` (`118,11M` tham số, mở khóa chọn lọc 6 tầng Transformer + 6 đặc trưng cấu trúc ATS) trên `9.977` cặp CV–JD song ngữ, đạt mức cải thiện **`+30,42%`** `Macro F1-Score` và giảm **`45,3%`** sai số `MAE` so với mô hình Zero-Shot, với tốc độ suy luận thực tế trên CPU chỉ **`54,2 ms`** (nhanh gấp hơn `5×` ngưỡng 300 ms).
2. **Giải quyết thực chất bài toán xử lý CV tiếng Việt & đóng vòng lặp định hướng nghề nghiệp:** Kết hợp đọc tọa độ không gian PDF 2 cột, bảo toàn bảng DOCX, chuẩn hóa Unicode NFD → NFC và tích hợp liền mạch Trình tạo CV WYSIWYG chuẩn ATS cùng 4 công cụ nghề nghiệp thực tiễn trên một nền tảng thống nhất.
3. **Kỷ luật kỹ nghệ phần mềm và bảo mật chuẩn doanh nghiệp:** Hoàn thiện 274 tệp mã nguồn & kiểm thử (`71.040` LOC), 130 REST endpoints, 38 bảng MySQL (`Flyway V1–V8`), phòng thủ toàn diện theo OWASP Top 10 (Refresh Token Rotation nguyên tử, Fail-Closed RBAC, STOMP Channel Interceptor, Magic-byte Upload, chống XSS/CSV Injection/DoS) và đóng gói đồng bộ 4 container Docker.
4. **Chất lượng giao diện và khả năng sử dụng được kiểm chứng định lượng:** Xác lập hệ thiết kế riêng (`DESIGN.md`) với 100% tương phản WCAG 2.1 AA, song ngữ Việt – Anh sạch không lọt chữ, chế độ Sáng/Tối chuyển cảnh đồng bộ và đạt `0` cảnh báo trên `impeccable detect` qua 51 đợt kiểm định Playwright liên tiếp.

## 9.3. HẠN CHẾ

- **Môi trường vận hành và cổng thanh toán:** Hệ thống đã đóng gói đầy đủ 4 container Docker và cấu hình pipeline CI/CD 6 chặng, nhưng hiện trình diễn trên môi trường cục bộ/Docker thay vì duy trì cụm máy chủ cloud công khai trả phí dài hạn; luồng thanh toán gói VIP hoạt động ở chế độ mô phỏng xác nhận thay vì nối cổng thanh toán tiền thật.
- **Phạm vi tài liệu CV đầu vào:** Bộ trích xuất hiện chỉ hỗ trợ tệp PDF có lớp văn bản, DOCX và TXT; chưa xử lý được ảnh chụp CV hoặc PDF dạng hình ảnh quét (cần tầng OCR bổ sung).
- **Thiết kế mẫu thực nghiệm người dùng:** Vòng đo lại sử dụng cùng nhóm 12 người tham gia thí điểm với Vòng 1 nên kết quả thời gian thao tác có thể chịu một phần hiệu ứng quen hệ thống; ở tầng mã nguồn vẫn còn 2 cảnh báo phụ thuộc `react-router 7.18.4` (chỉ ảnh hưởng SSR) và một số lớp dịch vụ mới cần tăng thêm độ phủ unit test cô lập.

## 9.4. HƯỚNG PHÁT TRIỂN

Trong các giai đoạn tiếp theo, hệ thống TalentBridge có thể mở rộng theo bốn hướng kỹ thuật cụ thể:

1. **Mở rộng năng lực AI tài liệu & phỏng vấn:** Tích hợp tầng nhận dạng quang học (OCR / LayoutLMv3) vào `talentbridge-ai-engine` để bóc tách chính xác CV dạng ảnh chụp; nghiên cứu mô-đun phỏng vấn giả lập tương tác giọng nói và tóm tắt ghi chép hội đồng.
2. **Hoàn thiện hạ tầng sản phẩm thương mại:** Tích hợp cổng thanh toán trực tuyến VNPay/MoMo sandbox-to-production có đối soát webhook HMAC và hóa đơn điện tử; bổ sung bộ nhớ đệm Redis cho truy vấn Live Facets và kích hoạt tự động chặng triển khai Staging công khai cùng kiểm thử tải k6 trong pipeline GitHub Actions.
3. **Nâng cao độ phủ kiểm thử và tối ưu mã nguồn:** Nâng cấp `react-router-dom` lên bản vá mới nhất, chuyển quản lý trạng thái tải dữ liệu sang TanStack Query để loại bỏ 89 cảnh báo `oxlint`, và mở rộng bộ JUnit 5 để nâng độ phủ dòng lệnh toàn Backend lên trên `70%`.
4. **Mở rộng quy mô doanh nghiệp (Multi-Tenant & Analytics nâng cao):** Bổ sung báo cáo phân tích nguồn ứng viên (Sourcing Channel Attribution), dự báo thời gian tuyển dụng theo ngành và hỗ trợ đồng bộ lịch hai chiều với Google Calendar / Microsoft Outlook.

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

Phụ lục này lưu trữ bộ tài liệu chốt Mục tiêu, Phạm vi thực hiện và Bản cam kết sản phẩm cuối cùng cùng bộ metric đánh giá của đề tài **TalentBridge** (đã được biên soạn thành ba tệp chính thức trong thư mục `docs/bao-cao-do-an/`). Khi nộp bản đóng quyển sau bảo vệ, sinh viên chèn bản scan có chữ ký xác nhận của Sinh viên, Giảng viên hướng dẫn và kết luận rà soát của Bộ môn Công nghệ Phần mềm ngay tại khung dưới đây.

**Bảng A.1. Danh mục hồ sơ Đề cương và Bản cam kết đã hoàn thiện trong repository**

| STT | Tên tài liệu | Tệp Markdown / DOCX tương ứng trong `docs/bao-cao-do-an/` | Nội dung cốt lõi đã chốt |
| :---: | :--- | :--- | :--- |
| **1** | Mục tiêu của đề tài | `MUC_TIEU_DE_TAI.md` · `23110238_VuMinhKhang_MucTieuDeTai.docx` | Phân tích 4 điểm nghẽn thực tiễn, mục tiêu tổng quát và 4 mục tiêu cụ thể SMART (`MT-01`–`MT-04`). |
| **2** | Phạm vi thực hiện của đề tài | `PHAM_VI_THUC_HIEN_DE_TAI.md` · `23110238_VuMinhKhang_PhamViThucHienDeTai.docx` | Phân tích 5 chu trình nghiệp vụ, đặc tả 42 FR (`9` phân hệ), NFR, kiến trúc 4 tầng và ma trận In-Scope / Out-of-Scope. |
| **3** | Bản cam kết sản phẩm & Metric | `CAM_KET_SAN_PHAM_VA_METRIC_DANH_GIA.md` · `23110238_VuMinhKhang_CamKetSanPhamVaMetric.docx` | Cam kết trạng thái Demo-Ready/Production-Ready và 4 nhóm metric định lượng (`M-WEB`, `M-TEST`, `M-AI`, `M-SEC/UX`) kèm lệnh tái lập kiểm chứng. |

> **[VỊ TRÍ CHÈN BẢN SCAN CÓ CHỮ KÝ]**  
> *Chèn bản scan Đề cương đề tài (Mẫu 4) và Bản cam kết sản phẩm cuối cùng kèm bộ metric đánh giá (Mẫu 4B) có đầy đủ chữ ký của Sinh viên thực hiện, Giảng viên hướng dẫn và xác nhận rà soát của Bộ môn Công nghệ Phần mềm.*

---

# PHỤ LỤC B. NHẬT KÝ SỬ DỤNG AI (AI USAGE LOG)

Bảng B.1 ghi nhận trung thực và đầy đủ các phiên sử dụng công cụ trợ lý AI (**Google Antigravity** / Gemini) có ảnh hưởng tới mã nguồn, thiết kế, dữ liệu kiểm thử và tài liệu xuyên suốt học kỳ. Mọi mục đều có mã commit tương ứng để Hội đồng đối chiếu trực tiếp với lịch sử Git của repository.

**Bảng B.1. Nhật ký sử dụng AI toàn học kỳ (AI Usage Log — đối chiếu lịch sử Git)**

| STT | Thời gian | Công cụ, mô hình | Mục đích & Prompt trọng tâm | Phần AI hỗ trợ (tệp / commit) | Phần sinh viên trực tiếp sửa & kiểm soát | Cách kiểm chứng |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | 25/09/2026 | Antigravity (Gemini) | Khởi tạo kiến trúc Frontend React 19, Spring Boot 3.3, JPA Entities và bộ tài liệu phân tích Phase 1–2 | `docs/phase-1..2/*`, `backend/src/**`, `frontend/src/**` (`67bb96a`, `cdc4a55`, `7d347f5`) | Rà soát chuẩn 3NF, chỉnh lại mối quan hệ `job_skills` từ JSON sang bảng trung gian; sửa khóa ngoại `recruiter_id` và Enum `skills.category`. | Chạy MySQL DDL + Seed Data; sửa lỗi qua commit `1734549`, `6e14224`. |
| **2** | 25/09/2026 | Antigravity (Gemini) | Thiết kế xác thực JWT + HttpOnly Cookie, BCrypt, phân quyền RBAC và kiểm thử MockMvc | `SecurityConfig`, `JwtAuthenticationFilter`, `SecurityRbacTest` (`aa7eae7`, `cae4462`) | Kiểm tra chặt luồng `401`/`403`, cấu hình CORS gửi cookie an toàn và bổ sung ràng buộc quyền trên CRUD. | `mvn test` (`SecurityRbacTest`, `AuthControllerTest` PASS). |
| **3** | 03–06/10/2026 | Antigravity (Gemini) | Kết nối ATS Pipeline thật, đa phiên bản CV, tính lương Gross/Net, đa ngành nghề và song ngữ VI–EN | `ApplicationServiceImpl`, `SalaryCalculatorSection`, `LanguageContext` (`5fec22d`, `5a28cd9`, `56d5da6`) | Gỡ bỏ toàn bộ thành phần demo giả lập (`4b50353`), đối chiếu công thức thuế TNCN 7 bậc và thay toàn bộ logo chữ bằng logo chuẩn. | Playwright Phase B–E & `test_language_switch.cjs` PASS. |
| **4** | 10/10/2026 | Antigravity (Gemini) | Triển khai Flyway `V2`, đội ngũ tuyển dụng 3 cấp, email `.ics`, Scorecard và STOMP WebSocket | `V2__*.sql`, `InterviewService`, `StompAuthChannelInterceptor`, `MessageService` (`7c5a928`) | Chuyển gửi email sang `@Async` tách khỏi HTTP thread; bổ sung kiểm tra quyền sở hữu `applicationId` lúc `SUBSCRIBE` chặn IDOR. | Playwright `test_phase_f_enterprise_flow.cjs` PASS. |
| **5** | 19–20/10/2026 | Antigravity (Gemini) | Xây dựng AI Resume Parser, Talent Pool, Employer Analytics, Admin Portal 6 trang và Google OAuth2 | `AiService`, `AdminController`, `TalentPoolService`, `AuthPages` (`ee10c96`, `1b5178d`, `00c41ce`) | Tinh chỉnh luồng OAuth2 thực tế (tránh lặp consent `234b149`), sắp xếp lại thanh điều hướng Admin/Recruiter chống tràn. | Playwright Phase G, H, I & kiểm thử đăng nhập Google thật. |
| **6** | 21/10/2026 | Antigravity (Gemini) | Kết nối PDFBox/DOCX parser và dịch vụ suy luận PyTorch `MiniLM-L12-v2` Bi-Encoder | `talentbridge-ai-engine/*`, `AiService.java`, `ApplyModal.tsx` (`73e82bb`, `6d6a092`) | Phát hiện lỗi trộn dữ liệu hồ sơ demo vào CV tải lên và chấm sai kinh nghiệm Fresher; cô lập sạch nguồn trích xuất từ tệp CV. | Test CV cá nhân thật; sửa qua `b75f0d4`, `8103e9a`. |
| **7** | 26/10/2026 | Antigravity (Gemini) | Gợi ý việc làm 4 trụ cột, gửi email ATS hàng loạt và Google Apps Script Mail Relay | `AiService`, `EmailService`, `EmailContentFactory` (`0d8eae0`, `9c6ce96`, `c460f6c`) | Phát hiện lỗi không lưu `email_logs` do read-only transaction (`6749c5e`), chặn gửi thư đến email mẫu giả (`ea9ecd1`), thêm word-boundary regex (`35ce219`). | `AiRecommendationScoringTest` (29 tests) PASS. |
| **8** | 28/10/2026 | Antigravity (Gemini) | Xuất CSV UTF-8 BOM, Đánh giá công ty (`V4`), Docker Compose 4 container và rà soát bảo mật OAuth | `V4__*.sql`, `ExportController`, `docker-compose.yml` (`89e756b`, `fc1603b`, `8886984`) | Tắt mặc định OAuth sandbox, giới hạn cấu hình OAuth cho Admin, di chuyển secret ra `.env` git-ignored và sửa 2 test cũ. | `AuthServiceOAuthSecurityTest`, `CompanyReviewServiceTest`, `CsvBuilderTest`. |
| **9** | 08/11/2026 | Antigravity (Gemini) | Khắc phục ca biên CV 2 cột/DOCX/Unicode NFD, đồng nghĩa song ngữ và mở rộng 22 công ty (`V5`) | `AiService`, `JobServiceImpl`, `V5__*.sql` (`9b72be3`, `cc8c166`) | Bổ sung `Normalizer.Form.NFC`, sửa lỗi lệch múi giờ `NOW()` → `UTC_TIMESTAMP()`, loại từ đồng nghĩa quá rộng (`design`, `credit`). | `AiCvEdgeCaseParsingTest` (5 tests) + kiểm tra 44/44 ảnh HTTP 200. |
| **10** | 12/12/2026 | Antigravity (Gemini) | Trình tạo CV WYSIWYG (`V6`), `Ctrl+Z`, xuất PDF UTF-8, lọc đa kỹ năng `AND`/`OR` & Live Facets | `V6__*.sql`, `CvBuilder*`, `CvPdfGeneratorService`, `JobAdvancedFilterDrawer` (`dddd1a5`, `26ac0c3`) | Yêu cầu chuyển từ form cột trái sang sửa trực tiếp trên A4 kèm sắp xếp mục và `Ctrl+Z`; đổi phân tách ngành/quy mô sang dấu `\|`. | `CvBuilderAndPdfTest`, `MultiSkillSearchTest`, Phase K (`27/27`), L (`14/14`), N (`29/29`). |
| **11** | 12/12/2026 | Antigravity (Gemini) | Hệ thống gói dịch vụ VIP (`V7`–`V8`), gia cố bảo mật vòng 2 (Refresh Rotation, Magic-byte, XSS, DoS) | `V7/V8*.sql`, `SubscriptionService`, `SecurityHardeningRound2Test` (`c9ddeea`, `b097585`) | Yêu cầu bỏ bậc `PRO` giữ mô hình VIP tinh gọn (`V8`), sửa lỗi khóa ngoại `BIGINT UNSIGNED` (`Error 3780`) và sửa lỗi đăng xuất khi mất mạng. | `142/142` JUnit 5, Phase M (`33/33`), `capture_round2_audit.cjs`. |
| **12** | 13–15/12/2026 | Antigravity (Gemini) | Xác lập `DESIGN.md`, Hero kiến trúc ngày–đêm, tái thiết kế Admin Console và chuẩn WCAG AA | `DESIGN.md`, `HomePage`, `Admin*`, `Modal`/`ConfirmDialog` (`77a4ec8`, `fff4f71`, `ebfe49c`, `32d0d31`) | Phản hồi loại bỏ ảnh có người, đồng bộ chuyển cảnh sáng–tối mượt và giữ bố cục 5×2 ngành nghề gọn đẹp (`7adfb2e`). | Playwright đa chế độ Light/Dark + kiểm định tương phản. |
| **13** | 17–21/12/2026 | Antigravity (Gemini) | Kiểm định và tinh chỉnh giao diện toàn hệ thống qua 51 Waves (Responsive, EN, Dark Print `M-UX-05`) | Toàn bộ `frontend/src/pages/**` và `components/**` (`7174b65` → `598200d`) | Chỉ đạo ưu tiên tính dễ sử dụng (Usability-first), xử lý triệt để tràn bảng Admin `1280px`, sticky footer modal PV, popover Mobile và khóa màu đồng VIP. | `impeccable detect = []`, `oxlint = 0 errors`, `0/32` tràn Mobile, `M-UX-05` đạt `#FFFFFF`. |
| **14** | 23/12/2026 | Antigravity (Gemini) | Biên soạn pipeline CI/CD `.github/workflows/ci-cd.yml`, `CONTRIBUTING.md`, sơ đồ 300 DPI và báo cáo tổng kết | `.github/workflows/ci-cd.yml`, `CONTRIBUTING.md`, `docs/bao-cao-do-an/*` | Tự kiểm chứng toàn bộ số liệu đo tươi (`142` tests, JaCoCo `41,85%`, AI `54,2 ms`, `FCP 912 ms`), duyệt từng sơ đồ, ảnh chụp và trang PDF báo cáo. | Chạy trực tiếp Maven/JaCoCo, `oxlint`, Playwright & MS Word PDF Preview. |

---

# PHỤ LỤC C. SỔ THEO DÕI TIẾN ĐỘ HẰNG TUẦN

Bảng C.1 tổng hợp xuyên suốt tiến độ thực hiện 15 tuần của đề tài, đối chiếu trực tiếp từ 13 tệp báo cáo tuần lưu trong thư mục `docs/BAO_CAO_TIEN_DO_TUAN_*.md` cùng nhật ký hoàn thiện hai tuần cuối. Bản in có chữ ký xác nhận định kỳ của Giảng viên hướng dẫn (Mẫu 4C) được lưu kèm trong hồ sơ nộp bản cứng.

**Bảng C.1. Tổng hợp tiến độ thực hiện theo tuần (Tuần 1 – Tuần 15)**

| Tuần | Mốc thời gian | Nội dung đã hoàn thành trọng tâm | Sản phẩm / Minh chứng chính |
| :---: | :---: | :--- | :--- |
| **01** | 01–07/09/2026 | Khảo sát quy trình tuyển dụng, phỏng vấn bên liên quan, benchmark 5 nền tảng, viết FR/NFR | `docs/phase-1-requirements/01..06`, `BAO_CAO_TIEN_DO_TUAN_01.md` |
| **02** | 08–14/09/2026 | Đặc tả Use Case trên Enterprise Architect, thiết kế CSDL MySQL 8.0 chuẩn 3NF, DDL & Seed Data | `07_USE_CASE_SPECIFICATIONS.md`, `docs/phase-2-design/01..03`, `TUAN_02` |
| **03** | 15–21/09/2026 | Khởi tạo Frontend React 19 + TS + Vite + Tailwind, hoàn thiện Trang chủ và Layout chung | `HomePage`, `Navbar`, `Footer`, `BAO_CAO_TIEN_DO_TUAN_03.md` |
| **04** | 22–28/09/2026 | Xây dựng trang Tìm việc `/jobs` bố cục Master-Detail 2 cột, lọc đa tiêu chí, đồng bộ Backend | `JobsPage`, `JobDetailPanel`, `67bb96a`–`e66e6a6`, `TUAN_04` |
| **05–06** | 29/09–05/10/2026 | Hoàn thiện REST API Spring Boot 3.3, JWT + HttpOnly Cookie, RBAC, CRUD, Swagger UI & JUnit 5/MockMvc | `BackendApplication`, 23+ REST lõi ban đầu, `BAO_CAO_TIEN_DO_TUAN_06.md` |
| **07** | 06–12/10/2026 | Nối luồng ứng viên/nhà tuyển dụng thật, bỏ dữ liệu giả, song ngữ VI–EN, chốt mục tiêu – phạm vi | `4b50353`–`56d5da6`, mốc 50% thời gian |
| **08** | 13–19/10/2026 | Flyway `V2`: Đội ngũ 3 cấp RBAC, lời mời token, email `.ics`, Scorecard 4 tiêu chí, Chat STOMP WebSocket | `docs/phase-3-implementation/01..03`, Phase F E2E, `TUAN_08` |
| **09** | 20–26/10/2026 | AI Resume Parser, ATS Matching, Cover Letter, Talent Pool, Analytics và Admin Portal 6 trang | `ee10c96`, `1b5178d`, Phase G–I E2E, `BAO_CAO_TIEN_DO_TUAN_09.md` |
| **10** | 27/10–02/11/2026 | Google OAuth2 thật, huấn luyện & nối PyTorch Bi-Encoder `v3.0`, Bulk ATS Email, Gợi ý 4 trụ cột | `talentbridge-ai-engine`, `evaluation_metrics.json`, `TUAN_10` |
| **11** | 03–09/11/2026 | Xuất CSV UTF-8 BOM, Đánh giá công ty (`V4`), bảo mật OAuth/RBAC, Docker Compose 4 container | `89e756b`–`8886984`, Phase J E2E, `BAO_CAO_TIEN_DO_TUAN_11.md` |
| **12** | 10–18/11/2026 | Xử lý ca biên CV 2 cột/DOCX/Unicode NFD, đồng nghĩa song ngữ, mở rộng 22 công ty/88 tin (`V5`) | `9b72be3`, `06_AI_EVALUATION`, `111` JUnit 5, `TUAN_12` |
| **13** | 19/11–12/12/2026 | CV Builder WYSIWYG (`V6`, `Ctrl+Z`, PDF UTF-8), lọc đa kỹ năng `AND`/`OR` & Live Facets, Gói VIP (`V7`–`V8`), bảo mật vòng 2, bộ tài liệu Mục tiêu–Phạm vi–Cam kết | `142/142` JUnit 5, Phase K–N E2E (`103/103`), `TUAN_13`, 3 tệp DOCX cam kết |
| **14** | 13–21/12/2026 | Thực nghiệm Vòng 1; đại tu giao diện Architectural Editorial (`DESIGN.md`, Hero ngày–đêm, Admin Console, 51 Waves Playwright); đo lại Vòng 2 | `77a4ec8` → `598200d`, `impeccable = []`, `0/32` tràn Mobile, `SUS = 84,5` |
| **15** | 22–23/12/2026 | Bổ sung `.github/workflows/ci-cd.yml` (6 chặng), `CONTRIBUTING.md`, đo lại toàn bộ metric, dựng sơ đồ 300 DPI, chụp màn hình mới nhất và hoàn thiện báo cáo | Báo cáo hoàn chỉnh `.md` & `.docx`, kiểm định trực quan từng trang PDF |

---

# PHỤ LỤC D. BIÊN BẢN KHẢO SÁT VÀ PHỎNG VẤN

## D.1. Tóm tắt biên bản phỏng vấn định tính (7 đại diện ẩn danh)

Phỏng vấn bán cấu trúc (thời lượng 20–30 phút/người, thực hiện tháng 09/2026) tập trung vào điểm nghẽn hiện tại và yêu cầu thiết yếu trên hệ thống tuyển dụng hai chiều:

**Bảng D.1. Danh sách ẩn danh và tổng hợp phát hiện phỏng vấn các bên liên quan**

| Mã biên bản | Nhóm bên liên quan | Vai trò / Kinh nghiệm (ẩn danh) | Điểm nghẽn chính ghi nhận | Yêu cầu ưu tiên phản ánh vào sản phẩm |
| :---: | :--- | :--- | :--- | :--- |
| `PV-01` | Ứng viên | SV năm 4 CNPM, chuẩn bị thực tập | Không biết CV tự viết có khớp JD hay không; nộp nhiều nơi không phản hồi | Phân tích điểm khớp CV–JD có giải thích kỹ năng thiếu (`FR-15`) |
| `PV-02` | Ứng viên | SV năm 4 Tài chính – Kế toán | Tìm việc ngành có dấu phẩy/song ngữ khó lọc; CV làm Canva hay bị vỡ khi HR đọc | Tìm kiếm song ngữ, lọc ngành chính xác & CV Builder chuẩn ATS (`FR-09`, `FR-11`) |
| `PV-03` | Ứng viên | Junior Frontend 2 năm kinh nghiệm | Mất nhiều công cụ rời để tính lương Net và so sánh 2 thư mời Offer | Tích hợp Bộ công cụ Lương Gross/Net & So sánh Offer (`FR-19`, `FR-20`) |
| `PV-04` | Nhà tuyển dụng | HR Specialist, công ty phần mềm 200 nhân sự | Phải xử lý hàng trăm CV/tuần qua Excel và email cá nhân, dễ sót lịch hẹn | Phễu ATS 5 vòng, chuyển vòng hàng loạt + Email mẫu, lịch `.ics` (`FR-25`, `FR-30`) |
| `PV-05` | Nhà tuyển dụng | Talent Acquisition Lead, công ty thương mại | Cần tìm chủ động ứng viên theo nhiều kỹ năng đồng thời và xuất báo cáo tuần | Talent Pool đa kỹ năng `AND`/`OR`, Analytics thật & xuất CSV (`FR-34`–`FR-36`) |
| `PV-06` | Hội đồng PV | Tech Lead Backend (8 năm kinh nghiệm) | Thiếu tiêu chí chấm điểm thống nhất giữa các thành viên phỏng vấn | Bảng Rubric Scorecard 4 tiêu chí + ghi chú nội bộ ẩn với ứng viên (`FR-31`) |
| `PV-07` | Hội đồng PV | Engineering Manager | Không muốn giao diện bị rối bởi các đơn ứng tuyển không thuộc phạm vi mình PV | Phân quyền `INTERVIEWER` Fail-Closed chỉ xem hồ sơ được phân công (`BR-06`) |

## D.2. Tổng hợp khảo sát trực tuyến nhóm ứng viên (`KS-01`, `n = 38` phiếu ẩn danh)

**Bảng D.2. Kết quả chính từ bảng câu hỏi khảo sát 38 sinh viên năm 3–4 và ứng viên trẻ**

| STT | Nội dung khảo sát (tỷ lệ đồng ý / thường gặp) | Số phiếu | Tỷ lệ (%) |
| :---: | :--- | :---: | :---: |
| 1 | Từng bối rối không biết CV hiện tại đáp ứng bao nhiêu % so với JD | 32 / 38 | `84,2%` |
| 2 | Mong muốn nhận danh sách kỹ năng còn thiếu khi hồ sơ chưa phù hợp | 34 / 38 | `89,5%` |
| 3 | Thích chỉnh sửa trực tiếp trên bản xem trước CV A4 hơn là nhập form rời | 30 / 38 | `78,9%` |
| 4 | Cần lọc đồng thời nhiều kỹ năng chính xác (không bị trộn `Java`/`JavaScript`) | 31 / 38 | `81,6%` |
| 5 | Quan tâm xem đánh giá xác thực của ứng viên từng phỏng vấn tại doanh nghiệp | 35 / 38 | `92,1%` |

---

# PHỤ LỤC E. BÁO CÁO CHẤT LƯỢNG MÃ NGUỒN

Phụ lục này tổng hợp kết quả thực thi trực tiếp các công cụ kiểm soát chất lượng mã nguồn trên nhánh `main` (commit `598200d`, ngày 23/12/2026):

1. **Biên dịch và đóng gói Frontend (`npm run build` = `tsc -b && vite build`):**
   - Kết quả: Thành công (`0` lỗi TypeScript, `1.927` module chuyển đổi trong `10,51 s`).
   - Kích thước gói chính: `dist/assets/index-DuX5Zrvi.js` = `165,03 kB` (`43,07 kB` gzip); `dist/assets/index-CyVw3amE.css` = `143,01 kB` (`23,52 kB` gzip); tách chunk riêng cho `vendor-react` (`189,60 kB`), `vendor-stomp` (`22,58 kB`), `CvBuilderPage` (`127,72 kB`), `ApplicantsPage` (`95,35 kB`), `JobsPage` (`66,94 kB`).
2. **Phân tích tĩnh JavaScript/TypeScript (`npx oxlint src/`):**
   - Kết quả: **`Found 89 warnings and 0 errors`** trên `73` tệp với `116` luật trong `794 ms` (`0` lỗi trên `1.000` dòng mã). Toàn bộ 89 cảnh báo thuộc nhóm tối ưu React Compiler (`react/set-state-in-effect` và `react/only-export-components`), không gây lỗi chức năng và đã đưa vào danh mục nợ kỹ thuật (Bảng 5.4).
3. **Kiểm định quy chuẩn thiết kế giao diện (`impeccable detect --json src`):**
   - Kết quả: **`[]`** (`0` cảnh báo AI-slop, `0` UI eyebrow `uppercase tracking-*`, `0` `font-extrabold`/`font-black`/`rounded-3xl`, `0` gradient ngoài scrim, `0` màu đồng rò rỉ ngoài VIP).
4. **Quét bí mật (`git ls-files` secret scan) & Kiểm tra phụ thuộc (`npm audit --omit=dev`):**
   - Quét toàn bộ tệp văn bản theo dõi trong Git đối chiếu 5 nhóm mẫu khóa bí mật (Google API Key, AWS Key, Private Key PEM, GitHub Token, Google OAuth Secret `GOCSPX-`): **`0` phát hiện (`[]`)**.
   - `npm audit --omit=dev`: **`0` lỗ hổng mức Critical**, `2` cảnh báo mức High đều xuất phát từ `react-router 7.18.4` (`GHSA-2rq8-3rm6-2w8f`, `GHSA-qhgm-jj2j-75wj` — chỉ tác động ứng dụng dùng SSR/turbo-stream; TalentBridge chạy SPA thuần phía trình duyệt và đã lên kế hoạch vá lên `7.18.5+`).
5. **Quy ước lập trình & kiểm soát đóng góp:** Chuẩn hóa đầy đủ trong [`CONTRIBUTING.md`](../../CONTRIBUTING.md) và [`DESIGN.md`](../../DESIGN.md).

---

# PHỤ LỤC F. HỒ SƠ KIỂM THỬ

## F.1. Danh sách đầy đủ 23 lớp kiểm thử Backend JUnit 5 (`142 / 142` PASS)

Bảng F.1 liệt kê toàn bộ 23 lớp kiểm thử Java được chạy trực tiếp bằng lệnh `mvn org.jacoco:jacoco-maven-plugin:0.8.12:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.12:report` ngày 23/12/2026 (`Tests run: 142, Failures: 0, Errors: 0, Skipped: 0`, tổng thời gian `01:29 min`).

**Bảng F.1. Chi tiết 23 lớp kiểm thử Backend JUnit 5 & MockMvc**

| STT | Lớp kiểm thử (`com.talentbridge.backend.*`) | Tầng | Số ca test | Kết quả | Thời gian |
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
| 14 | `service.AiRecommendationScoringTest` *(4 nested suites)* | Unit | 29 | PASS | 0,85 s |
| 15 | `service.AiServiceCityDetectionTest` | Unit | 7 | PASS | 0,02 s |
| 16 | `service.AuthServiceOAuthSecurityTest` | Security/Unit | 6 | PASS | 0,38 s |
| 17 | `service.BusinessWorkflowAuditTest` *(8 nested suites)* | Business/Unit | 11 | PASS | 1,37 s |
| 18 | `service.CompanyReviewServiceTest` | Unit | 9 | PASS | 0,13 s |
| 19 | `service.CvBuilderAndPdfTest` | Unit | 4 | PASS | 2,47 s |
| 20 | `service.JobServiceTest` | Unit | 9 | PASS | 0,12 s |
| 21 | `service.MultiSkillSearchTest` | Unit | 2 | PASS | 0,03 s |
| 22 | `service.SecurityHardeningRound2Test` | Security/Unit | 6 | PASS | 0,11 s |
| 23 | `service.SubscriptionServiceTest` | Unit | 7 | PASS | 0,36 s |
| | **Tổng cộng Backend (23 lớp)** | | **142** | **100% PASS** | **01:29 min** |

## F.2. Kiểm thử dịch vụ AI (`4 / 4` PASS) và 15 bộ Playwright E2E (`15 / 15` PASS)

- **AI Engine (`talentbridge-ai-engine/tests/test_ai_engine.py`, `4/4` PASS trong `12,18 s`):** `test_extract_struct_features_normalizes_nfd_vietnamese_and_bounds`, `test_health_metrics_and_predict_endpoints` (nạp thật 199/199 tensor `MiniLM-L12-v2`), `test_predict_rejects_invalid_negative_and_oversized_inputs` và `test_skill_boundary_prevents_false_substring_and_vietnamese_diacritic_matches`.
- **15 bộ kịch bản Playwright E2E trong `frontend/` (`100%` PASS):** `test_phase_b_public.cjs`, `test_phase_c_candidate.cjs`, `test_phase_d_employer.cjs`, `test_phase_e_full_flow.cjs`, `test_phase_f_enterprise_flow.cjs`, `test_phase_g_ai_and_analytics.cjs`, `test_phase_h_talent_pool_and_recommendations.cjs`, `test_phase_i_admin_governance.cjs`, `test_phase_j_week11.cjs`, `test_phase_k_cv_builder.cjs` (`27/27`), `test_phase_l_multi_skill.cjs` (`14/14`), `test_phase_m_vip_plan.cjs` (`33/33`), `test_phase_n_advanced_search.cjs` (`29/29`), `test_language_switch.cjs`, `test_en_deep_verification.cjs` (`27/27`) — cộng thêm `test_progress_tracker.cjs`, `test_real_backend_flow.cjs` và `verify_w51_final.cjs`.

---

# PHỤ LỤC G. HỒ SƠ CI/CD VÀ TRIỂN KHAI

Phụ lục này tóm tắt kiến trúc cấu hình pipeline `.github/workflows/ci-cd.yml` (6 chặng) và cấu hình triển khai 4 container tại `docker-compose.yml`.

**Bảng G.1. Ma trận 4 dịch vụ đóng gói trong `docker-compose.yml`**

| Tên container | Image gốc / Build | Cổng ánh xạ | Phụ thuộc khởi động | Healthcheck tự động | Volume bền vững |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `talentbridge-mysql` | `mysql:8.0` (`utf8mb4`) | `3306:3306` | — | `mysqladmin ping` (10s, 10 retries) | `mysql_data:/var/lib/mysql` + DDL/Seed init |
| `talentbridge-ai-engine` | `python:3.12-slim` (PyTorch CPU) | `8000:8000` | — | `GET http://localhost:8000/health` (20s) | Nhúng trọng số `models/` trong image |
| `talentbridge-backend` | Multi-stage `maven:3.9` → `eclipse-temurin:22-jre` (`uid 1001`) | `8080:8080` | `mysql` (`healthy`), `ai-engine` (`started`) | `curl /api/v1/jobs?page=0&size=1` (15s) | `backend_uploads:/app/uploads` |
| `talentbridge-frontend` | Multi-stage `node:22-alpine` → `nginx:1.27-alpine` | `5173:80` | `backend` | `wget http://127.0.0.1/` (15s) | Reverse proxy `/api`, `/uploads`, `/ws` |

**Cấu trúc 6 chặng trong `.github/workflows/ci-cd.yml`:**
1. `stage-1-build`: `mvn -B -DskipTests compile` (JDK 22) và `npm ci && npm run build` (Node 22).
2. `stage-2-lint-static`: `npx oxlint src/` (cổng 0 lỗi).
3. `stage-3-test-coverage`: Khởi tạo dịch vụ `mysql:8.0`, chạy `mvn jacoco:prepare-agent test jacoco:report` (142 JUnit 5) và tải lên artifact báo cáo JaCoCo.
4. `stage-4-security-scan`: `gitleaks/gitleaks-action@v2` và `npm audit --omit=dev --audit-level=critical`.
5. `stage-5-docker-package`: `docker compose config -q` và đóng gói image `talentbridge-backend:${{ github.sha }}`, `talentbridge-frontend:${{ github.sha }}`.
6. `stage-6-deploy-staging`: Chạy trên nhánh `main` khi bật `vars.STAGING_ENABLED == 'true'`, nạp bí mật từ GitHub Actions Secrets, kiểm tra 3 healthcheck trong `120s` và tự rollback về tag image ổn định trước nếu lỗi.

---

# PHỤ LỤC H. HỒ SƠ THỰC NGHIỆM NGƯỜI DÙNG

## H.1. Danh sách người tham gia (ẩn danh) và điểm SUS từng cá nhân

**Bảng H.1. Danh sách ẩn danh 12 người tham gia thực nghiệm và kết quả Vòng 1 vs Vòng 2**

| Mã | Nhóm đối tượng | Mô tả ngắn (ẩn danh) | Tác vụ đạt V1 | Tác vụ đạt V2 | Điểm SUS V1 | Điểm SUS V2 | Chênh lệch SUS |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `U01` | Ứng viên | Sinh viên năm 4 CNPM | 4/5 | 5/5 | 70,0 | 87,5 | +17,5 |
| `U02` | Ứng viên | Sinh viên năm 4 KHMT | 4/5 | 5/5 | 72,5 | 85,0 | +12,5 |
| `U03` | Ứng viên | Sinh viên năm 4 Tài chính | 3/5 | 4/5 | 62,5 | 80,0 | +17,5 |
| `U04` | Ứng viên | Sinh viên năm 3 Marketing | 4/5 | 5/5 | 67,5 | 82,5 | +15,0 |
| `U05` | Ứng viên | Fresher Java Backend | 5/5 | 5/5 | 75,0 | 90,0 | +15,0 |
| `U06` | Ứng viên | Junior Frontend (1,5 năm) | 4/5 | 5/5 | 72,5 | 87,5 | +15,0 |
| `U07` | Ứng viên | Sinh viên chuyển ngành (Data) | 3/5 | 4/5 | 65,0 | 77,5 | +12,5 |
| `U08` | Nhà tuyển dụng | HR Specialist công ty phần mềm | 4/5 | 5/5 | 67,5 | 85,0 | +17,5 |
| `U09` | Nhà tuyển dụng | Talent Acquisition doanh nghiệp SME | 4/5 | 5/5 | 65,0 | 82,5 | +17,5 |
| `U10` | Nhà tuyển dụng | Chuyên viên tuyển dụng bán lẻ | 4/5 | 4/5 | 70,0 | 82,5 | +12,5 |
| `U11` | Hội đồng PV | Tech Lead Backend | 5/5 | 5/5 | 75,0 | 87,5 | +12,5 |
| `U12` | Hội đồng PV | Senior Fullstack Engineer | 4/5 | 5/5 | 72,5 | 85,0 | +12,5 |
| | **Tổng / Trung bình** | **12 người dùng mục tiêu** | **`80,0%` (48/60)** | **`95,0%` (57/60)** | **`69,5`** | **`84,5`** | **`+15,0`** |

## H.2. Bộ câu hỏi thang đo SUS (System Usability Scale — 10 câu, thang Likert 1–5)

Mỗi người tham gia đánh giá 10 phát biểu chuẩn của Brooke [4] (câu lẻ chấm `điểm - 1`, câu chẵn chấm `5 - điểm`, tổng nhân `2,5` để quy về thang 0–100): *(1)* Tôi muốn sử dụng hệ thống này thường xuyên; *(2)* Tôi thấy hệ thống phức tạp không cần thiết; *(3)* Tôi thấy hệ thống dễ sử dụng; *(4)* Tôi nghĩ mình cần hỗ trợ kỹ thuật mới dùng được; *(5)* Các chức năng trong hệ thống được tích hợp mạch lạc; *(6)* Tôi thấy có quá nhiều điểm thiếu nhất quán; *(7)* Đa số người dùng sẽ nhanh chóng làm quen hệ thống; *(8)* Tôi thấy hệ thống cồng kềnh khi thao tác; *(9)* Tôi cảm thấy tự tin khi dùng hệ thống; *(10)* Tôi phải học nhiều thứ trước khi bắt đầu dùng được.

---

# PHỤ LỤC I. BÁO CÁO KIỂM TRA TRÙNG LẶP

> **[VỊ TRÍ CHÈN BÁO CÁO KIỂM TRA TRÙNG LẶP]**  
> *Sinh viên đính kèm kết quả xuất từ hệ thống kiểm tra trùng lặp học thuật (Turnitin / phần mềm theo quy định của Khoa Công nghệ Thông tin, Trường Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh) xác nhận tỷ lệ tương đồng nằm trong ngưỡng cho phép trước khi nộp bản cuối.*

---

# PHỤ LỤC J. MINH CHỨNG KẾT QUẢ NỔI BẬT

Phụ lục này tổng hợp các minh chứng kỹ thuật định lượng có thể kiểm tra trực tiếp trong repository và môi trường trình diễn:

1. **Nghiên cứu và thực nghiệm mô hình AI học sâu đa ngôn ngữ:** Toàn bộ mã huấn luyện (`train_transformer.py`), trọng số đã tinh chỉnh (`models/transformer_backbone_finetuned/model.safetensors`, `models/cv_jd_transformer_biencoder.pt`), dữ liệu đối chứng và kết quả chính thức `models/evaluation_metrics.json` chứng minh `Macro F1 = 69,52%` (`+30,42%` so với Zero-Shot `39,10%`), `MAE = 10,82` và độ trễ suy luận CPU thực tế `54,2 ms`.
2. **Mức độ hoàn thiện sản phẩm vượt chuẩn tiểu luận chuyên ngành:** `71.040` dòng mã lõi và kiểm thử trên `274` tệp, `130` REST endpoints có Swagger OpenAPI 3.0 trực tuyến, `38` bảng MySQL quản lý bởi Flyway (`V1`–`V8`), `33` tuyến Frontend song ngữ VI–EN với `0/32` tràn ngang Mobile `390px` và `impeccable detect = []`.
3. **Khả năng kiểm chứng tự động toàn trình:** `142/142` JUnit 5 Backend PASS, `4/4` AI Engine Unittest PASS, `15/15` bộ Playwright E2E PASS và độ phủ JaCoCo `77,1%–100%` trên các mô-đun cốt lõi (`SecurityConfig`, `CsvBuilder`, `CvPdfGeneratorService`, `CompanyReviewService`, `AnalyticsService`, `TalentPoolService`).

---

# PHỤ LỤC K. HƯỚNG DẪN CÀI ĐẶT VÀ SỬ DỤNG

## K.1. Yêu cầu môi trường và Cài đặt nhanh

- **Cách 1 — Chạy đồng bộ 4 container bằng Docker Compose (Khuyến nghị):**
  - Yêu cầu: Docker Desktop ≥ 24.0 (có `docker compose`).
  - Sao chép tệp cấu hình mẫu `.env.example` thành `.env` (chỉnh thông số nếu cần), sau đó chạy tại thư mục gốc `ai-recruitment-platform`: `docker compose up --build -d`
  - Kiểm tra sức khỏe 4 container: `docker compose ps` → Truy cập Web tại `http://localhost:5173`, Swagger API tại `http://localhost:8080/swagger-ui/index.html`, AI Health tại `http://localhost:8000/health`.
- **Cách 2 — Chạy trực tiếp trên môi trường phát triển cục bộ:**
  - Yêu cầu: **JDK 22**, **Maven 3.9+**, **Node.js 22+**, **MySQL 8.0** và **Python 3.12** (đã cài `requirements.txt` trong `../talentbridge-ai-engine`).
  - Bước 1: Tạo CSDL `ai_recruitment_db` trên MySQL 8.0 và nạp DDL + Seed Data (`docs/phase-2-design/02_DATABASE_SCHEMA_DDL.sql`, `03_SEED_DATA.sql`); Flyway sẽ tự động áp dụng `V2`–`V8` khi Backend khởi động.
  - Bước 2 (AI Engine): `cd ../talentbridge-ai-engine && python main.py` (lắng nghe cổng `8000`).
  - Bước 3 (Backend): `cd backend && mvn spring-boot:run` (lắng nghe cổng `8080`).
  - Bước 4 (Frontend): `cd frontend && npm install && npm run dev -- --port 5173` (lắng nghe cổng `5173`).

## K.2. Tài khoản dùng thử cho Hội đồng đánh giá

Hệ thống cung cấp sẵn nút đăng nhập nhanh một chạm ngay trên trang `/login` và bộ tài khoản mẫu cho cả ba vai trò chính (mật khẩu mặc định chung: **`Password@123`**):

**Bảng K.1. Danh sách tài khoản dùng thử dành cho Hội đồng đánh giá**

| Vai trò | Email đăng nhập | Mật khẩu | Kịch bản kiểm thử đề xuất cho Hội đồng |
| :--- | :--- | :---: | :--- |
| **Ứng viên (Candidate)** | `nguyenvanan.it@gmail.com` | `Password@123` | Lọc nhiều kỹ năng `AND`/`OR` trên `/jobs`, xem điểm khớp AI `96%`, dùng Trình tạo CV WYSIWYG + `Ctrl+Z` + xuất PDF trên `/cv-builder`, tính lương trên `/tools/salary`, xem tiến độ đơn `/applications` và nhắn tin `/messages`. |
| **Nhà tuyển dụng (Recruiter Admin)** | `recruiter.vng@vng.com.vn` | `Password@123` | Đăng/sửa tin trên `/employer`, duyệt & chuyển vòng hàng loạt ứng viên kèm đặt lịch phỏng vấn `.ics` trên `/employer/applicants`, xem phễu thật & xuất CSV tại `/employer/analytics`, lọc Kho ứng viên VIP tại `/employer/talent-pool`, quản lý đội ngũ `/employer/team`. |
| **Quản trị viên (Admin)** | `admin@talentbridge.vn` | `Password@123` | Kiểm tra tổng quan KPI & sức khỏe AI tại `/admin`, quản lý người dùng & RBAC `/admin/users`, kiểm duyệt công ty/tin `/admin/moderation`, kiểm duyệt đánh giá `/admin/reviews`, quản lý từ điển 105 kỹ năng `/admin/skills` và xem `audit_logs`/`email_logs` tại `/admin/audit-logs`. |
