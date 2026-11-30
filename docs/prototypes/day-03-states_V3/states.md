# Trạng thái · Ngày 3/8 · V3

Cập nhật **2026-11-30**. V3 là baseline từ ngày 4: **51 state**, mỗi state một URL `#bN`.

| Cụm | Số state | Tên |
| --- | --- | --- |
| `onboarding` | 9 | Chào · Sở thích · Thời gian · Ngân sách · Gợi ý · Tổng hợp · Host · Đăng nhập · Xong |
| `discover` | 7 | Home khách · Tối nay trống · Khu vực trống · Tìm 0 · Bản đồ 0 pin · Đã lưu · Host |
| `event` | 17 | Còn vé · Giữ chỗ · Trả tiền · Vé sống · Hết vé · Đã huỷ · Đã kết thúc · Hết hạn giữ · Khách · Invite-only · Host · Vé huỷ + hoàn tiền · Vé đã qua · Khớp tiền · Sai số tiền · Trả trễ · Trả hai lần |
| `me` | 9 | Lịch trống · Lịch có dữ liệu · Hộp thư trống · Danh sách · Một thread · Thread đã xoá · Tài khoản thiếu ảnh · Khách · Host mới bật |
| `host` | 9 | Nháp · Chờ duyệt · Bị trả lại · Huỷ & hoàn tiền · Đã gỡ · Đội & quyền · Trống · Xác nhận tiền vào · Hoàn tiền quá hạn |

Nguồn chuẩn: `README.md` (51 state) và `notes.md` của từng cụm. Nếu một notes còn nhắc frame/kiểm của bản cũ, phần đó được ghi rõ là **frame cũ**, không phải tổng số state V3.

## `onboarding` — 9 state

| # | URL | Màn |
| --- | --- | --- |
| 1 | `#b1` | Chào |
| 2 | `#b2` | Sở thích |
| 3 | `#b3` | Thời gian |
| 4 | `#b4` | Ngân sách |
| 5 | `#b5` | Gợi ý |
| 6 | `#b6` | Tổng hợp (consent bản tin) |
| 7 | `#b7` | Host (consent tổ chức) |
| 8 | `#b8` | Đăng nhập |
| 9 | `#b9` | Xong |

## `discover` — 7 state

| # | URL | Trạng thái |
| --- | --- | --- |
| 1 | `#b1` | Home khách · 9 buổi, hết chỗ + đã huỷ |
| 2 | `#b2` | Home · Tối nay trống |
| 3 | `#b3` | Browse · khu vực trống |
| 4 | `#b4` | Tìm “jazz” · 0 kết quả |
| 5 | `#b5` | Bản đồ · 0 pin |
| 6 | `#b6` | Home · thành viên · đã lưu |
| 7 | `#b7` | Home · host · 7 buổi của Nhà Chung |

## `event` — 17 state

| # | URL | Trạng thái | Nguồn / ghi chú |
| --- | --- | --- | --- |
| 1 | `#b1` | Còn vé | `event_status='live'` + `reserveBarState='reserve'` |
| 2 | `#b2` | Giữ chỗ | `Reserve.jsx`; hold 30 phút |
| 3 | `#b3` | Trả tiền | Bank sheet |
| 4 | `#b4` | Vé sống | `ticketCase='ok'`; QR mẫu |
| 5 | `#b5` | Hết vé | `soldOut` flag / 0 chỗ |
| 6 | `#b6` | Đã huỷ | `event_status='cancelled'` |
| 7 | `#b7` | Đã kết thúc | `event_status='ended'` / `endedHoursAgo` |
| 8 | `#b8` | Hết hạn giữ | `payment_state='expired'` → `ticketCase='expired'`, `qr:'void'` |
| 9 | `#b9` | Khách | `GUEST_BROWSE_SCREENS` có `event`; prompt `reserve` |
| 10 | `#b10` | Invite-only | `event_visibility='invite'`; chip thật |
| 11 | `#b11` | Host | `s.myOrgEventKeys`; nút quản lý là đề xuất |
| 12 | `#b12` | Vé huỷ + hoàn tiền | `ticketCase='cancelled'` → `qr:'void'` |
| 13 | `#b13` | Vé đã qua | `ticketCase='ended'` → `qr:'past'` |
| 14 | `#b14` | Khớp tiền | `bank:'matched'`; V3 mới |
| 15 | `#b15` | Sai số tiền | `bank:'mismatch'`; V3 mới |
| 16 | `#b16` | Trả trễ | `bank:'late'`; V3 mới |
| 17 | `#b17` | Trả hai lần | `bank:'duplicate'`; V3 mới |

**QR:** chỉ `#b4` vẽ QR sống. `#b3` khoá, `#b8` không mở, `#b12` void, `#b13` past.

**Huỷ ≠ kết thúc:** huỷ có trách nhiệm hoàn tiền + nhắn host; kết thúc có biên nhận/recap + theo dõi host.

## `me` — 9 state

| # | URL | Trạng thái |
| --- | --- | --- |
| 1 | `#b1` | Lịch trống |
| 2 | `#b2` | Lịch có dữ liệu |
| 3 | `#b3` | Hộp thư trống |
| 4 | `#b4` | Danh sách hội thoại |
| 5 | `#b5` | Một thread |
| 6 | `#b6` | Thread đã xoá |
| 7 | `#b7` | Tài khoản thiếu ảnh/tên |
| 8 | `#b8` | Khách |
| 9 | `#b9` | Host mới bật |

## `host` — 9 state

| # | URL | Trạng thái |
| --- | --- | --- |
| 1 | `#b1` | Nháp |
| 2 | `#b2` | Chờ duyệt |
| 3 | `#b3` | Bị trả lại |
| 4 | `#b4` | Huỷ & hoàn tiền |
| 5 | `#b5` | Đã gỡ |
| 6 | `#b6` | Đội & quyền |
| 7 | `#b7` | Trống |
| 8 | `#b8` | Xác nhận tiền vào |
| 9 | `#b9` | Hoàn tiền quá hạn |
