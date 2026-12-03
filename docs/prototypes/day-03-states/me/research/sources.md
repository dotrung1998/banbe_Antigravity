# Nguồn · cụm Của tôi · Ngày 3/8 (2026-11-29)

Hai nguồn ngoài + một nguồn trong, đúng STANDARD §0. Ảnh nguồn không có: cả hai trang ngoài là tài liệu chữ,
không có ảnh nào được dùng làm mặt màn.

| Nguồn | URL | Ngày đọc | Học gì | Giữ gì | Bỏ gì |
| --- | --- | --- | --- | --- | --- |
| Linear Inbox (ngoài) | https://linear.app/docs/inbox | 2026-11-29 | Inbox chỉ chứa việc cần chú ý; `J/K` hoặc `↑/↓`, mở mục thì danh sách ở nguyên; badge là thứ cấu hình được và chỉ có nghĩa khi có mục; archive và snooze là hai chuyện khác, và họ nói thẳng là chưa có archive cho thông báo | Không badge khi danh sách rỗng; chấm chưa đọc theo dòng; `↑↓`/Enter/Esc; “Đã lưu trữ” là trạng thái riêng có câu trống riêng (b6) | Snooze, tab Priority, hạn 2.000, badge số trên tab |
| Google Calendar Help (ngoài) | https://support.google.com/calendar/answer/2465776?hl=en | 2026-11-29 | Lịch là khung ngày/tuần/tháng tồn tại kể cả khi ngày đó trống; sự kiện được thêm vào khung, không vẽ lại khung theo dữ liệu; có phím tắt và đổi được độ chi tiết | Ngày trống vẫn giữ tiêu đề ngày + cột giờ, không thay bằng minh hoạ (b1); đổi Lịch của tôi / Khám phá tại chỗ; không số trang trí | Nhiều lịch, task, chia sẻ lịch |
| Trong nhà | `src/screens/{Schedule,Inbox,Chat,Account,Welcome,GuestPromptSheet}.jsx`, `src/lib/{schedulePresentation,guestAccess}.js`; `docs/prototypes/schedule-stages_v5.html`, `docs/prototypes/archive/schedule-options-v1.html` | 2026-11-29 (đọc lại) | Code đang chạy là nguồn của mọi câu trạng thái: EmptyState của Schedule/Inbox, hộp xác nhận xoá thread, fallback “Chưa đặt tên”/chữ lồng, prompt của khách, luật giữ chỗ hết hạn/huỷ của `schedulePresentation.js`. V5 giữ nhịp tuần in + cột giờ chạy liền, **không copy pixel** | Ngữ pháp giấy của v5 (tuần in, cột giờ, mục lục có gáy) và toàn bộ chuỗi thật của code | Câu trống của prototype cũ — hai tệp trong nhà **không có** câu “trống”/“Không có” nào (grep 2026-11-29), nên không dùng được làm nguồn chữ |

Ghi chú trung thực: đã thử mở https://lu.ma/home (mục `me` của `RESEARCH-SOURCES.md`) nhưng trang yêu cầu đăng
nhập, nên Luma **không** được tính là nguồn đã đọc trong ngày 3. Chi tiết “học gì / giữ gì / bỏ gì” nằm ở
`../notes.md` §6.
