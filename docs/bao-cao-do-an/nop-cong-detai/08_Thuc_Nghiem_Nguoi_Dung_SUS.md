# BÁO CÁO THỰC NGHIỆM NGƯỜI DÙNG (2 VÒNG · 12 NGƯỜI THAM GIA · THANG ĐO SUS)

- **Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)
- **Sinh viên thực hiện:** Vũ Minh Khang — MSSV: 23110238 · **GVHD:** ThS. Nguyễn Thủy An
- **Đối chiếu báo cáo:** Chương 8 & Phụ lục H trong [BAO_CAO_DO_AN_TALENTBRIDGE.md](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/docs/bao-cao-do-an/BAO_CAO_DO_AN_TALENTBRIDGE.md)

## 1. Kịch bản 5 tác vụ tiêu chuẩn (Task Scenarios)

Thực nghiệm được tiến hành theo thiết kế đối chứng **2 vòng (Vòng 1: trước đại tu Tuần 13–14; Vòng 2: trên bản hoàn thiện Wave 51 `598200d`)** với **12 người tham gia mục tiêu** (không ai là tác giả đề tài, mỗi vòng `12 × 5 = 60` lượt tác vụ, tổng `120` lượt):

| Mã tác vụ | Nhóm Ứng viên (`U01`–`U07`) | Nhóm Nhà tuyển dụng / Hội đồng (`U08`–`U12`) | Tiêu chí hoàn thành thành công |
| :---: | :--- | :--- | :--- |
| **T1** | Đăng nhập tài khoản, chuyển ngôn ngữ VI ↔ EN và bật/tắt Dark Mode | Đăng nhập cổng HR/Interviewer, chuyển ngôn ngữ và mở khu vực quản lý | Đổi giao diện/ngôn ngữ chính xác, không mất phiên |
| **T2** | Tạo mới, sửa trực tiếp trên giấy A4, đổi thứ tự mục, dùng `Ctrl+Z` và xuất CV PDF | Đăng tin tuyển dụng mới kèm danh sách kỹ năng và hạn nộp | Xuất được PDF tiếng Việt đúng font / Lưu tin thành công |
| **T3** | Lọc kết hợp đa kỹ năng (AND/OR), lọc ngành nghề và xem bảng giải thích AI Match | Xem danh sách ứng viên, kiểm tra phân tích AI và chuyển vòng hàng loạt | Lọc chính xác `0%` nhiễu chuỗi con / Chuyển vòng thành công |
| **T4** | Ứng tuyển kèm CV, theo dõi tiến trình 5 bước và quy đổi lương Gross/Net | Đặt lịch phỏng vấn gửi tệp `.ics` và chấm điểm Rubric Scorecard 4 tiêu chí | Nộp đơn thành công / Tạo lịch & lưu Scorecard không bị cắt nút |
| **T5** | Trao đổi tin nhắn STOMP thời gian thực và kiểm tra thông báo trên máy tính & di động `390px` | Nhắn tin với ứng viên và kiểm tra thống kê/thông báo trên nhiều kích thước màn hình | Gửi–nhận tin mượt mà, không tràn ngang Mobile |

## 2. Danh sách người tham gia (ẩn danh) & Dữ liệu thu thập chi tiết

Thang đo **SUS (System Usability Scale — Brooke, 1996)** gồm 10 câu hỏi Likert 1–5 (câu lẻ lấy điểm trừ 1, câu chẵn lấy 5 trừ điểm, nhân tổng với `2,5` để quy về thang `0–100`).

| Mã ẩn danh | Nhóm vai trò | Mô tả đối tượng | Tác vụ V1 | Tác vụ V2 | Điểm SUS V1 | Điểm SUS V2 | Chênh lệch SUS |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `U01` | Ứng viên | Sinh viên năm 4 CNPM | 4/5 | 5/5 | 70,0 | 87,5 | **+17,5** |
| `U02` | Ứng viên | Sinh viên năm 4 KHMT | 4/5 | 5/5 | 72,5 | 85,0 | **+12,5** |
| `U03` | Ứng viên | Sinh viên năm 4 Tài chính | 3/5 | 4/5 | 62,5 | 80,0 | **+17,5** |
| `U04` | Ứng viên | Sinh viên năm 3 Marketing | 4/5 | 5/5 | 67,5 | 82,5 | **+15,0** |
| `U05` | Ứng viên | Fresher Java Backend | 5/5 | 5/5 | 75,0 | 90,0 | **+15,0** |
| `U06` | Ứng viên | Junior Frontend (1,5 năm) | 4/5 | 5/5 | 72,5 | 87,5 | **+15,0** |
| `U07` | Ứng viên | Sinh viên chuyển ngành Data | 3/5 | 4/5 | 65,0 | 77,5 | **+12,5** |
| `U08` | Tuyển dụng | HR Specialist công ty phần mềm | 4/5 | 5/5 | 67,5 | 85,0 | **+17,5** |
| `U09` | Tuyển dụng | Talent Acquisition SME | 4/5 | 5/5 | 65,0 | 82,5 | **+17,5** |
| `U10` | Tuyển dụng | Chuyên viên tuyển dụng bán lẻ | 4/5 | 4/5 | 70,0 | 82,5 | **+12,5** |
| `U11` | Hội đồng PV | Tech Lead Backend | 5/5 | 5/5 | 75,0 | 87,5 | **+12,5** |
| `U12` | Hội đồng PV | Senior Fullstack Engineer | 4/5 | 5/5 | 72,5 | 85,0 | **+12,5** |
| **Tổng / TB** | **12 người dùng** | **7 Ứng viên · 3 HR · 2 Hội đồng PV** | **80,0% (48/60)** | **95,0% (57/60)** | **69,5** | **84,5** | **+15,0 điểm** |

## 3. Tổng hợp các chỉ số đo định lượng (Trước vs Sau cải tiến)

| Chỉ số đo | Vòng 1 (Trước cải tiến) | Vòng 2 (Bản Wave 51) | Mức cải thiện | Mục tiêu cam kết | Đánh giá |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Tỷ lệ hoàn thành tác vụ (60 lượt)** | `80,0%` (`48/60`) | **`95,0%`** (`57/60`) | **+15,0%** | `≥ 90%` | **Đạt** |
| **Điểm SUS trung bình (thang 100)** | `69,5` | **`84,5`** *(Mức Excellent)* | **+15,0 điểm** | `≥ 80` | **Đạt** |
| **Thời gian tạo & xuất 1 CV PDF** | `7,4 phút` | **`3,6 phút`** | **Giảm 51,4%** | `≤ 5 phút` | **Đạt** |
| **Thời gian lọc đa kỹ năng, xem AI & nộp đơn** | `3,8 phút` | **`1,9 phút`** | **Giảm 50,0%** | `≤ 3 phút` | **Đạt** |
| **Thời gian HR duyệt hồ sơ & gửi lịch `.ics`** | `4,9 phút` | **`2,3 phút`** | **Giảm 53,1%** | `≤ 3 phút` | **Đạt** |
| **Tuyến trang không tràn ngang Mobile `390px`** | `78,1%` (`25/32`) | **`100,0%`** (`32/32`) | **+21,9%** | `100%` | **Đạt** |
| **Thành phần đạt tương phản WCAG 2.1 AA** | `82,0%` | **`100,0%`** | **+18,0%** | `100%` | **Đạt** |

## 4. Các cải tiến thực tế đã triển khai từ phản hồi Vòng 1

1. **Tái thiết kế CV Builder sang chỉnh sửa trực tiếp WYSIWYG (`dddd1a5`, `b9e3049`):** Bỏ biểu mẫu nhập liệu cột trái gây phân tán mắt (5/7 ứng viên phản ánh), cho phép gõ sửa trực tiếp lên tờ A4, thêm nút di chuyển thứ tự mục, ngăn xếp hoàn tác `Ctrl+Z`/`Ctrl+Y` và bảo toàn bản nháp khách xuyên qua luồng đăng nhập.
2. **Tinh gọn gói dịch vụ & sửa bộ lọc đa ngành (`c9ddeea`, `26ac0c3`):** Rút gọn từ 3 bậc (Cơ bản/Pro/VIP) về đúng 2 bậc **Cơ bản vs VIP** theo góp ý 3/3 HR; chuyển dấu phân tách tham số ngành nghề/quy mô sang `|` chống đứt ngành có dấu phẩy.
3. **Chuẩn hóa hệ thiết kế `DESIGN.md` & 51 Waves kiểm định Playwright (`77a4ec8` → `598200d`):** Thay 100% `window.confirm()` bằng `<Modal>`/`<ConfirmDialog>`, đẩy tương phản lên 100% WCAG AA (`0ebcd9e`), khóa nền giấy in A4 `#FFFFFF` ở Dark Mode (`375d296`), gắn sticky footer cho modal đặt lịch phỏng vấn/Scorecard ở `1280×720`, đạt `0 px` cắt chữ trên `6/6` bảng Admin (`0f58e40`) và xóa 100% tràn ngang trên `32/32` tuyến di động `390px`.
4. **Duy trì phiên đăng nhập ổn định (`b097585`):** Tách lỗi mạng cục bộ (`status 0`) khỏi lỗi xác thực `401`/`403` để không làm người dùng bị đăng xuất ngoài ý muốn.
