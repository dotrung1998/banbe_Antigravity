# Ngày 3 · V3 · Dữ liệu thật, trạng thái thật

Bản V3 dựng từ V2 (2026-11-30). V1 (`../day-03-states/`) và V2 (`../day-03-states_V2/`) giữ nguyên.

**Dùng chung** (`shared/`): `fixture.js` (đồng hồ 12:00 T7 28.11.2026, Minh Anh, Nhà Chung, `bunchay`, mốc thời gian),
`icons.js` (34 icon nét 1.8, `BBIcon(name, size)`), `dock.js/css` (viên dưới 1100px, rail 84px từ 1100px),
`v2.css` (thang chữ 11·12·13·15·17·22·30·40·48, khoảng cách bội 4, lề 16/24/32, serif Newsreader có đủ dấu tiếng Việt).

**51 trạng thái**, mỗi trạng thái một URL `#bN`:

| Cụm | Trạng thái |
| --- | --- |
| onboarding | 9 màn: Chào · Sở thích · Thời gian · Ngân sách · Gợi ý · Tổng hợp · Host · Đăng nhập · Xong |
| discover | 7: Home khách · Tối nay trống · Khu vực trống · Tìm 0 · Bản đồ 0 pin · Đã lưu · Host |
| event | 17: 1 Còn vé · 2 Giữ chỗ · 3 Trả tiền · 4 Vé sống · 5 Hết vé · 6 Đã huỷ · 7 Đã kết thúc · 8 Hết hạn giữ · 9 Khách · 10 Invite-only · 11 Host · 12 Vé huỷ + hoàn tiền · 13 Vé đã qua · 14 Khớp tiền · 15 Sai số tiền · 16 Trả trễ · 17 Trả hai lần |
| me | 9: Lịch trống · Lịch có dữ liệu · Hộp thư trống · Danh sách · Một thread · Thread đã xoá · Tài khoản thiếu ảnh · Khách · Host mới bật |
| host | 9: Nháp · Chờ duyệt · Bị trả lại · Huỷ & hoàn tiền · Đã gỡ · Đội & quyền · Trống · Xác nhận tiền vào · Hoàn tiền quá hạn |

**Mới ở V3:** phần đầu Event Detail theo v2.3 của web app (hero, cuống vé xé, Lưu ngày, nav kính, thanh giữ chỗ nổi);
trả tiền và hoàn tiền theo `../payment-refund-v2-pay-now-refunds.html` (mở app ngân hàng trước, QR trong sheet,
không ảnh chứng từ, mỗi kết quả ngân hàng một màn, hoàn về đúng tài khoản đã trả, luật 100/50/0, quá hạn thì khoá đăng sự kiện);
onboarding một kiểu ô đã chọn, một bộ icon, một bộ đếm tiến độ.

**Số mẫu, không phải dữ liệu thật:** số tài khoản che (VCB ···· 4821, TCB ···· 3307, MB ···· 9917), hạn hoàn 02.12,
giờ ngân hàng báo về, khoản 1.140.000₫ trả dư, Khách A–E.
