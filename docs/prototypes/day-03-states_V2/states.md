# Trạng thái · Ngày 3/8

Cập nhật **2026-11-29**. Mỗi cụm một mục; cụm nào chưa được lượt này kiểm thì ghi rõ, không tự nhận trạng thái của cụm khác.

## `event` — Event Detail · Reserve/Hold · Ticket (đã dựng)

Một sự kiện thật: **`bunchay` — Bữa Chay Sân Gạch**, 28.11.2026 18:30–21:00, 380.000₫, 10 chỗ, dữ liệu đọc **2026-11-27**, frame **2026-11-29**. 13 trạng thái, mỗi trạng thái một URL.

| # | URL | Trạng thái | Lấy từ | App có? |
| --- | --- | --- | --- | --- |
| 1 | `#b1` | Còn vé | `event_status='live'`; `reserveBarState='reserve'`; fill 10/0 | Có |
| 2 | `#b2` | Reserve / giữ chỗ 30 phút | `Reserve.jsx`; hold 30 phút | Có |
| 3 | `#b3` | Ticket đang giữ | `ticketCase='holding'` → `qr:'lock'` | Có |
| 4 | `#b4` | Ticket vé sống | `upcoming/today` → `qr:'ok'`; QR mẫu | Có |
| 5 | `#b5` | Hết vé | `soldOut` flag / 0 chỗ; `reserveBarState='soldOut'` | Có ở bar; **không phải `event_status`** |
| 6 | `#b6` | Sự kiện đã huỷ | `event_status='cancelled'`; `reserveBarState='cancelled'` | Có |
| 7 | `#b7` | Sự kiện đã kết thúc | `event_status='ended'` / `endedHoursAgo` | Có |
| 8 | `#b8` | Giữ chỗ hết hạn | `payment_state='expired'` → `ticketCase='expired'`, `qr:'void'` | Có ở vé |
| 9 | `#b9` | Khách chưa đăng nhập | `GUEST_BROWSE_SCREENS` có `event`; prompt `reserve` | Có (copy lời nhắc thật) |
| 10 | `#b10` | Invite-only | `event_visibility='invite'`; `ev.inviteOnly` → chip | Có chip; **khối điều kiện là đề xuất** |
| 11 | `#b11` | Host | `s.myOrgEventKeys`; Event Detail chỉ có “Chia sẻ lên Story” | Một phần; **nút quản lý là đề xuất** |
| 12 | `#b12` | Vé huỷ | `ticketCase='cancelled'` → `qr:'void'` | Có |
| 13 | `#b13` | Vé đã qua | `ticketCase='ended'` → `qr:'past'` | Có |

**Bắt buộc đã đủ:** còn vé (1) · hết vé (5) · huỷ (6) · đã kết thúc (7) · giữ chỗ hết hạn (8), cộng khách (9) · invite-only (10) · host (11) · vé huỷ (12) · vé kết thúc (13).

**Chốt QR:** chỉ `#b4` vẽ QR (vé sống, `ticketQrShowsToken('ok'|'in')`). `#b3` khoá, `#b8` không mở, `#b12` void, `#b13` past; mã chữ cũng che ở vé chết (đề xuất của bản này).

**Huỷ ≠ kết thúc:** đỏ đất + trách nhiệm hoàn tiền của chủ nhà + nhắn host, so với xám giấy + biên nhận/recap + theo dõi host. Khác màu, tiêu đề, tiền, hành động, stamp vé.

**App chưa có (không vẽ):** `event_status` không có `sold_out`; không có bảng/hàng chờ (chỉ chat); không có màn host quản lý lời mời; không có màn cho người không được mời (app không cho họ xem); không có nút “Quản lý sự kiện” trên Event Detail; không có luồng hoàn tiền tự động.

Chi tiết, nguồn ngoài (Eventbrite, Luma), ảnh và phần chưa kiểm: `event/notes.md`. Frame: `frames/event-{01..13}-{390,834,1194,1440}.png` + `frames/event-overview-1440.png`.

## `discover` — Home · Browse/Search · Map (đã dựng)

Bảy trạng thái, mỗi trạng thái một chip/URL `#bN`; dữ liệu đọc **2026-11-27** (7 dòng production) + catalogue `src/data/events.js` (`fanci`, `bandai`), frame **2026-11-29**. Đồng hồ cố định 12:00 ICT 28.11.2026.

| # | URL | Trạng thái | Lấy từ | App có? |
| --- | --- | --- | --- | --- |
| 1 | `#b1` | Home · khách · 9 buổi, hết chỗ + đã huỷ | `GuestPromptSheet`/`guestAccess`; `fanci` soldOut; `bandai` cancelled 5h | Có banner/prompt; **card đóng lấy từ catalogue** |
| 2 | `#b2` | Home · Tối nay · Thảo Điền trống | `HomeShellV5` empty Tonight; `bunchay` tối nay; `saxsang` cuối tuần | Có |
| 3 | `#b3` | Browse · Gò Vấp trống | `AREA_COORDS` Gò Vấp; 0 event tuần này; type/area chips | Có empty state; **type row là bổ sung** |
| 4 | `#b4` | Tìm “jazz” · 0 kết quả | `Search.jsx` no-results copy | Có |
| 5 | `#b5` | Bản đồ · Gò Vấp · 0 pin | `MapExplore.jsx` empty filters; 8 live/5 areas | Có; **không có “Search here”** |
| 6 | `#b6` | Home · thành viên · 2 đã lưu | `favorites` là kịch bản (`bunchay`, `saxsang`) | Có saved UI; số 2 không đọc DB |
| 7 | `#b7` | Home · host · 7 buổi của Nhà Chung | `org_a96236c5` sở hữu 7 production; 2 hôm nay | Có lens; Host cluster Ngày 3 chưa có → link app thật |

**Bắt buộc đã đủ:** khu vực trống (3) · Tonight trống (2) · search 0 (4) · map 0 pin (5) · sold out/cancelled (1) · khách (1) · member saved (6) · host (7).

**App chưa có / không vẽ:** giữ chỗ hết hạn trên Discover (`payment_state='expired'` chỉ ở Vé); sự kiện cancelled thật trong discovery (query production lọc `status='live'`; card `bandai` là catalogue); loading/error; guest feed cá nhân hoá; waitlist UI; số chỗ còn lại; lịch sử tìm (đã đổi thành “Gợi ý tìm”). Chi tiết + đo + nguồn: `discover/notes.md`. Frame: `frames/discover-{01..07}-{390,834,1194,1440}.png` + overview + 6 ảnh phụ.

## `host` — Create · Hub · Money & door · Admin (đã dựng)

Bảy trạng thái xấu trên cùng vỏ Ngày 2, mỗi trạng thái một URL `#bN`. Dữ liệu đọc **2026-11-29** từ code + catalogue
(`bunchay` 28.11.2026 18:30, 380.000₫, 10 chỗ; host `org_a96236c5` “Nhà Chung”), frame **2026-11-29**.

| # | URL | Trạng thái | Ai đang chờ ai | App có? |
| --- | --- | --- | --- | --- |
| 1 | `#b1` | Nháp | bạn → chính bạn | `status='draft'` |
| 2 | `#b2` | Chờ duyệt | host → Banbe | `status='review'`, `admin_remind_count` (148) |
| 3 | `#b3` | Bị trả lại | Banbe → host | `draft` + `rejection_reason` (085/109) |
| 4 | `#b4` | Huỷ + hoàn tiền | khách A → host · host → khách B · khách C → xác nhận | `cancelled` + `refund_claims` (`owed`/`host_marked_sent`/`disputed`), `needsDestination`, tự đóng 7 ngày (127) |
| 5 | `#b5` | Đã gỡ | host → Banbe | `status='removed'` + `removal_reason`/`removed_from_status` (188); `purgeable` (189) |
| 6 | `#b6` | Đội & quyền | Helper/Lane lead → Manager · Finance → Host | `projectRoleMatrix.js` 19 hàng × 5 vai; chỉ-đọc sau huỷ/gỡ |
| 7 | `#b7` | Trống | không ai | `moneySummary()` = 0, `readiness()` 0/0 |

**Bắt buộc đã đủ:** nháp (1) · chờ duyệt (2) · bị trả lại (3) · huỷ có refund (4) · bị remove (5), cộng team (6) · trống (7).
**Không vẽ vì app chưa có:** màn host đọc lý do bị gỡ + xin xem lại (khối trong `#b5` mang nhãn **ĐỀ XUẤT**) ·
luồng khiếu nại chính thức · hạn cam kết duyệt · huỷ tự động hoàn tiền · trạng thái `sold_out` (không phải `event_status`).
Chi tiết, bảng quyền, số bấm trước/sau, nguồn và phần chưa kiểm: `host/notes.md`.
Frame: `frames/host-{01..07}-{390,834,1194,1440}.png` + `frames/host-overview-1440.png` (29 ảnh).

## `onboarding` · `me` — không ghi ở lượt này

Ba mục **event**, **discover**, **host** đã dựng và tự kiểm trong `day-03-states/`. **Onboarding** và **me** chưa có bản day-3;
hai cụm đó không được tự nhận trạng thái ở đây, mỗi cụm tự thêm mục của mình khi bản day-3 của cụm đó xong. Link Host trong
discover vẫn trỏ trang quản lý thật `https://www.banbe.app/projects` và mang nhãn **`app thật`**, vì đó là bản discover;
bản host day-3 nằm ở `day-03-states/host/index.html`.
