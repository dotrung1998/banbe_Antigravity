# Event Detail · Reserve/Hold · Ticket — Ngày 5/8 · Cụm 3/5

## Ngày 6 · Thiết bị — 2026-12-05

Bản chạy ở `day-06-devices/event/`; **17 state giữ nguyên**, không thêm màn cho thiết bị.
Đo bằng `../tools/measure-devices.cjs` và `../tools/check-keyboard.cjs`.

| Khung | Bố cục thực tế | Kết quả đo |
| --- | --- | --- |
| 390×844 | một cột; tờ vé cuộn dưới hero; thanh mua nổi ở đáy (1·2·3·4 + Giữ chỗ) | 0 tràn, QR không cắt |
| 834×1194 | **một cột** rộng; panel phải chưa xuất hiện, thanh mua vẫn nổi | 0 tràn |
| 1194×834 | hai cột: nội dung + aside (quyền/người chờ); thanh mua thành cột phải thật | 0 tràn |
| 1440×900 | nội dung dừng ở `max-width`, aside giữ bên phải, hero 520 | 0 tràn |
| Split 597×834 | **một cột**: stub full width, aside gập xuống, thanh mua ở đáy | 0 tràn |

**Vỡ và sửa**

- **Split làm rơi nội dung đầu trang**: `.v23-sec` chỉ được thêm `.in` khi có sự kiện scroll, nên ở 597 (và máy nhỏ)
  khoảng trống trên thanh mua không có chữ cho tới khi người dùng cuộn. Thêm `@container screen (max-width: 640px)`
  cho `.v23-sec` luôn `opacity:1`, bỏ reveal ở compact; reveal vẫn giữ ở 834+.
- **Số vé mất khi refresh**: thêm `?qty=` (`QTY_PARAM`); đọc lúc mở, ghi khi đổi, `Làm lại` xoá cả `#bN` và `qty`.
- Save-the-date chip vẫn **32 px** cho đúng nhịp tear-off; đã có `::after` `inset:-6px` làm vùng bấm **44 px**.
  Đây là ngoại lệ có chủ đích, không phải target 32 px.
- Nút tròn trên stub và chip số vé đã 44 px; không còn nút nào 40 px ở stub.

**Bàn phím**: `Enter` trên thanh mua mở Reserve; `Esc` từ Reserve về đúng `#b1` và trả focus; ô số điện thoại/email
ở 390/Split/834 không bị bàn phím che; `Tab` đi qua stub → thanh mua → nội dung, ring hiện trên ảnh tối.

**Chưa kiểm**: QR thật (QR trong bản là mẫu, có nhãn `MẪU`); xoay iPad khi đang mở Reserve. Nguồn: Apple Layout +
WCAG 2.5.8 + `day-05-roles_v3/event/notes.md`, xem `../research/sources-devices.md`.

Bản này **copy nguyên cụm V3/day-04** `docs/prototypes/day-04-motion/event/` sang `docs/prototypes/day-05-roles/event/`, rồi thêm **một lớp vai** lên đúng màn Event Detail. Không dựng lại màn, không thêm state: vẫn đủ **17 state V3** `#b1…#b17`, giữ URL, type/spacing/icon/dock, sự kiện thật, hold **30 phút** và tờ vé **QR mẫu**. Tổng 51 state của 5 cụm không đổi (17 ở Event + 34 ở bốn cụm còn lại).

**Một sự kiện thật:** id **`bunchay`** — **Bữa Chay Sân Gạch**, Thứ Bảy **28.11.2026**, 18:30–21:00 `Asia/Ho_Chi_Minh`, **380.000₫** một vé, **10 chỗ**, **0 booked**. Dữ liệu đọc ngày **2026-11-27**; frame chụp ngày **2026-12-02**. Ảnh bìa/gallery là ảnh thật của sự kiện, chép local.

Frame chụp **sau** ngày diễn ra. Vì vậy `#b1` (còn vé), `#b3` (đang giữ), `#b4` (vé sống), `#b5` (hết vé), `#b6` (đã huỷ) là **kịch bản snapshot của luồng đặt chỗ**, không phải tuyên bố bunchay đang mở bán hôm nay. `#b7` và `#b13` (đã kết thúc) mới khớp đồng hồ thật sau 21:00. `#b5` đặc biệt: kịch bản “10 chỗ đã có người giữ” — sheet Admin ghi rõ **bunchay thật có 0 vé (27.11.2026)**; `#b6` cũng là kịch bản huỷ. Không có khách thật nào bị bịa.

**Glance:** `docs/prototypes/decisions/day-05.json` **không tồn tại**; câu `evt-role` (“V3 Event: host/guest/team đặt ở đâu?”) **chưa có câu trả lời**. Vì câu đã ở Glance, không hỏi lại; chọn phương án đầu — **dải vai ở đầu trang Event Detail** — đúng chỗ mission đặt team/admin. **0/2 câu hỏi** đã dùng.

## Giữ theo mission

| Yêu cầu | Thực tế trong bản này |
| --- | --- |
| Giữ 17 state V3 | `index.html` `data-steps="17"`, `screen.js` `TOTAL_STEPS = 17`; giữ `#b1…#b17`; không thêm state/màn |
| 51 state, URL, grammar V3 | 17 Event + 34 cụm khác; `#b1…#b17`, `?embed=1&step=N`, bốn khung stage; chỉ thêm `?role=` như **công cụ chụp/kiểm**, không phải state |
| Thêm team check-in / admin remove đúng state | Check-in ở `#b11` cho host + 4 vai đội (manager, finance, lane, helper), mở rộng ở `#b1`; admin ở `#b11` để gỡ, **không** đứng cửa. Admin remove ở `#b1` (được) và `#b5/#b6/#b7` (chặn, nói lý do) |
| Không lộ dữ liệu owner cho guest | `#b9` không render panel host/team; band nói rõ ẩn tên khách, doanh thu, tài khoản nhận tiền; panel khách chỉ có “Thấy / Không thấy / Cần tài khoản” |
| CTA đổi theo quyền | Khách `Đăng nhập để giữ chỗ`; thành viên `Giữ chỗ`; chủ nhà `Quản lý sự kiện`; Manager `Mở check-in`; Finance `Money & door`; Lane lead `Check-in khu Sân khấu`; Helper `Mở check-in` (mở phiếu giải thích); Admin `Quản lý sự kiện (admin)` + `Gỡ sự kiện…` |
| Khác quyền bằng chữ/trạng thái, không chỉ màu | Chip `Vai · …`, ribbon một câu, panel 3 dòng quyền, nút mang tên hành động; màu chỉ phụ |
| Không nút nào dẫn tới hành động bị chặn mà không nói vì sao | Guest save → “Đăng nhập để lưu”; Helper check-in → “Check-in cần được giao”; check-in huỷ/kết thúc → “Cửa vào đã đóng”; admin remove bị chặn → “Chưa gỡ được” + số blocker; confirm chỉ mở sau khi chọn lý do; vai bị khoá có ghi chú |
| Một sự kiện thật | `bunchay` · 28.11.2026 · đọc 27.11.2026 · frame 02.12.2026 |
| Giữ 30 phút giữ ghế | `HOLD_MS = (FX_EVENT.holdMinutes || 30) * 60 * 1000`; fixture `holdMinutes: 30`; `#b3` đếm ngược, “Giữ đến 12:30” |
| QR mẫu phải ghi rõ | chỉ `#b4` có QR vào cửa; watermark **`MẪU`**, mã **`BCH-7K4Q-MẪU`**, dòng “QR mẫu · không dùng để vào cửa”; sheet chuyển khoản cũng “Mã mẫu…” |
| ≥1 link sang cụm khác | Discover **200**, Onboarding **200**, Của tôi **200**; Host **404** → fallback `app thật` |
| Không sửa src/ios/migration, không deploy | `git status` của `src/`, `ios/`, `supabase/` = **0**; không chạy deploy/commit |

## Lớp vai: đặt ở đâu, vì sao nhìn thấy

- **Dải vai (role band)** nằm ngay trên hero, trong màn: chip `Vai · <tên>`, một câu quyền/trạng thái, nút `Bảng quyền`. Đây là thứ luôn thấy trong frame, kể cả 390.
- **Thẻ việc (role panel)** nằm sau stub, trước “Cần biết”: 3 dòng quyền + nút việc. Ở **≥681 px** nó hiện đầy đủ; ở **≤680 px** nó ẩn để không bị thanh CTA dính che mất nửa thẻ — vai vẫn hiện ở band, CTA và sheet `Bảng quyền`. Đây là cách giữ bố cục V3 trên điện thoại, không phải state mới.
- **Role switcher** nằm ở caption của stage, **ngoài frame** (frame là `embed=1`), chỉ để người xem đổi lens; nó không có trong màn.
- **Bảng quyền** là sheet: 7 việc của vai đang xem + bảng so sánh **8 vai × 7 việc**; ở 390 bảng cuộn ngang, có dòng “Vuốt ngang bảng…”.

### 8 vai + 1 state mời

`ROLE_ORDER`: `guest · member · host · manager · finance · lane · helper · admin`. `invited` là **state #b10**, không phải vai thứ chín trong bảng 8 vai: nó là khách có lời mời, chưa đăng nhập.

`ROLE_STEPS`:

| State | Vai mở được | Ghi chú |
| --- | --- | --- |
| `#b1 #b5 #b6 #b7` | cả 8 vai | lens để so sánh; state chuẩn vẫn là `#b9/#b10/#b11` |
| `#b9` | `guest` | khách chưa đăng nhập |
| `#b10` | `invited` | khách được mời, chưa đăng nhập |
| `#b11` | `host · manager · finance · lane · helper · admin` | owner-side |
| `#b2 #b3 #b4 #b8 #b12–17` | `member` | vé/thanh toán là của người mua; role band ẩn, caption ghi “vai khoá ở Thành viên” |

## 17 state và chỗ của team/admin

| # | URL | Màn | Trạng thái V3 | Vai mở | Team check-in / Admin remove |
| --- | --- | --- | --- | --- | --- |
| 1 | `#b1` | Event Detail | Còn vé | 8 vai | check-in mở (host/đội được cấp); admin **gỡ được** khi sổ sạch (0 vé) |
| 2 | `#b2` | Reserve | Form giữ chỗ 30 phút | member | khoá; không phải việc đội |
| 3 | `#b3` | Thanh toán | Đang giữ | member | khoá; QR vào cửa chưa mở |
| 4 | `#b4` | Ticket | Vé sống | member | khoá; QR mẫu `MẪU` |
| 5 | `#b5` | Event Detail | Hết vé | 8 vai | check-in mở cho host/đội; admin remove **bị chặn** vì còn chỗ/vé (kịch bản) |
| 6 | `#b6` | Event Detail | Đã huỷ | 8 vai | check-in **đóng** (“Cửa vào đã đóng”); admin remove **bị chặn** vì hoàn tiền có thể còn |
| 7 | `#b7` | Event Detail | Đã kết thúc | 8 vai | check-in **đóng**; admin remove **bị chặn** vì biên nhận/tranh chấp có thể còn |
| 8 | `#b8` | Ticket | Giữ chỗ hết hạn | member | khoá; “Giữ lại chỗ” về `#b2` |
| 9 | `#b9` | Event Detail | Khách chưa đăng nhập | guest | không có panel đội; chỉ band + CTA đăng nhập |
| 10 | `#b10` | Event Detail | Invite-only | invited | “Đăng nhập để nhận chỗ”; không có bảng quyền 8 vai |
| 11 | `#b11` | Event Detail | Host | 6 owner-side | **check-in** cho host/đội; **admin remove** mở sheet, confirm sau lý do |
| 12 | `#b12` | Ticket | Vé huỷ | member | khoá; QR void |
| 13 | `#b13` | Ticket | Vé đã qua | member | khoá; QR past |
| 14 | `#b14` | Bank sheet | Khớp tiền | member | khoá; không có nút đội |
| 15 | `#b15` | Bank sheet | Sai số tiền | member | khoá |
| 16 | `#b16` | Bank sheet | Trả trễ | member | khoá |
| 17 | `#b17` | Bank sheet | Trả hai lần | member | khoá |

`event_status` chỉ có `draft · review · live · cancelled · ended`; **không có `sold_out`**. “Hết vé” là UI dẫn xuất từ số chỗ, đúng như `reserveBarState` của app.

## Bảng quyền 8 × 7

`Có*` = có điều kiện, đọc dòng giải thích. Bảng này là **lớp hiển thị của prototype** cho trang Event; app thật kiểm tra ở server.

| Vai | Xem trang | Giữ chỗ | Vé của tôi | Check-in | Xem tiền | Quản lý buổi | Gỡ sự kiện |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Khách | Có | Không | Không | Không | Không | Không | Không |
| Thành viên | Có | Có | Có* | Không | Không | Không | Không |
| Chủ nhà | Có | Không | Không | Có | Có | Có | Không |
| Manager | Có | Có* | Có* | Có* | Không | Có* | Không |
| Finance | Có | Có* | Có* | Có | Có | Có* | Không |
| Lane lead | Có | Có* | Có* | Có* | Không | Có* | Không |
| Helper | Có | Có* | Có* | Có* | Không | Không | Không |
| Admin | Có | Có | Có* | Không | Không | Có | Có ĐK |

- **Manager/Finance/Lane/Helper `Giữ chỗ Có*` và `Vé Có*`**: app thật không cấm một thành viên đội mua vé cá nhân. Lớp vai ở đây **ưu tiên việc đội** và thay CTA chính bằng việc đội; nó không thu hồi quyền mua vé. Đây là quyết định của prototype, ghi để không ai đọc thành “đội bị cấm mua vé”.
- **Manager `Check-in Có*`**: phải được chủ nhà cấp (`project_delegate_checkin`); phiên mẫu đang cấp. **Helper `Check-in Có*`**: phiên mẫu **chưa** cấp, nên nút mở phiếu “Check-in cần được giao”, không mở danh sách.
- **Finance `Check-in Có`** vì `memberCaps` cho Finance luôn cả `money` và `checkin`; **Finance `Xem tiền Có`**.
- **Admin `Gỡ Có ĐK`**: chỉ khi không còn `active_bookings`, `unsettled_refunds`, `open_disputes`; bắt buộc lý do ≥3 ký tự; trạng thái `removed`, giữ dữ liệu, báo chủ nhà. Admin **không** đứng cửa và **không** đọc tài khoản nhận tiền.
- **Khách được mời** (state #b10, không nằm trong bảng 8 vai): xem trang **Có**, giữ chỗ **Cần đăng nhập**, vé **Không**, các việc còn lại **Không**.

### Nguồn của bảng

- `src/lib/projectRoleMatrix.js:7-27` — bảng 5 vai Host/Manager/Finance/Lane lead/Helper; `money` và `checkin` là `grant` cho Manager/Lane/Helper, `yes` cho Finance.
- `src/lib/projectPermissions.js:75-80` — `memberCaps`: Finance luôn `{ money: true, checkin: true }`; người khác đọc cờ được cấp.
- `src/lib/projectPermissions.js:124-140` — `checkin` = organizer hoặc `delegate('project_delegate_checkin','checkin')`; `money.view/confirm` tương tự với `project_delegate_payments`; `money.reject` và `refund.approve` chỉ organizer.
- `supabase/migrations/20261231000212_212_delegated_checkin.sql:1-6` — switch `project_delegate_checkin` **seeded OFF**; quyền giao là additive trên `check_in_guest` cũ.
- `supabase/migrations/20261226000189_189_admin_event_removal.sql:173-230` — `admin_remove_events`: `REASON_REQUIRED` nếu <3 ký tự; `HAS_OPEN_OBLIGATIONS` nếu còn booking/refund/dispute; `removed` + notification.
- `src/screens/Reserve.jsx:85` — hold mặc định 30 phút; `src/screens/Confirmed.jsx:61-66` — QR chỉ vẽ khi vé sống; `src/screens/EventDetail.jsx` — vocabulary `reserveBarState`.

## Chỗ nào app chưa có

| Thứ trong bản này | App thật có? | Bằng chứng / cách xử lý |
| --- | --- | --- |
| Dải vai + thẻ việc trên Event Detail | **Chưa có** | App chỉ có bar host/guest/member; vai đội sống trong Project Hub `/e/:id/project`. Đây là lớp đề xuất của Day 5 |
| Nút “Quản lý sự kiện” trên Event Detail | **Chưa có** | Day-04 notes: host chỉ có menu “Chia sẻ lên Story”; nút này là đề xuất, mở cụm Host |
| Check-in ngay trên Event Detail | **Chưa có UI** | Backend delegated check-in có (migration 212), switch **OFF**; UI day-of nằm trong Project Hub, không ở trang Event. Sheet mẫu không gọi RPC |
| Manager/Finance xem tiền trên trang Event | **Chưa có** | Chỉ Project Hub “Money & door”; app không đưa sổ tiền ra trang công khai |
| Admin gỡ ngay trên trang Event | **Chưa có** | App có Admin › Manage events (`admin_remove_events`), không có nút trên Event. Sheet này **mô phỏng**, không gửi gì đi |
| Role switcher 8 vai | **Chưa có** | Đây là chrome của stage prototype, ngoài frame; app dùng context tài khoản/tổ chức |
| Danh sách khách thật | **Không có dữ liệu** | bunchay 0 booked ngày 27.11; hai vé `Minh Anh`/`Thu Hà` là **mẫu**, ghi “Danh sách mẫu” |
| QR vào cửa thật | **Không có** | Chỉ `#b4` có QR **mẫu**; mọi state khác không vẽ token |
| “Hết vé” như enum | **Chưa có** | `event_status` không có `sold_out`; `#b5` là UI dẫn xuất |
| Màn quản lý lời mời | **Chưa có** | `#b10` chỉ là state của người được mời; không dựng màn host mời |
| Màn “không được mời” | **Chưa có** | App không mở trang; bản này không bịa màn đó |
| Hoàn tiền tự động trong cụm | **Chưa có** | Copy chỉ nói trách nhiệm chủ nhà + kênh tranh chấp; không có nút hoàn tự động |

## Nguồn: 2 ngoài + 1 trong (đọc 2026-12-02)

### 1. Luma — Adding Hosts and Managers to Your Event (ngoài)

- URL: **https://help.luma.com/p/adding-hosts-and-managers-to-your-event** — đọc **2026-12-02**, HTTP **200**.
- Học: một người có thể **Manager** (toàn quyền: mời, quản lý thanh toán, thêm/bớt host) hoặc **Non-Manager** (chỉ hiện trên trang, không vào backend); **Check-in staff** chỉ quét/check-in/xem tên-email khách, **không** tải danh sách, sửa event, nhắn khách; Creator không bị gỡ; Manager được thêm/bớt host.
- **Đã đổi trong lớp vai:** tách **Manager** (việc đội, check-in khi được cấp, không mặc định thấy tiền) khỏi **Finance** (tiền + cửa vào) và **Check-in staff** (Lane lead/Helper). Bản này **chặt hơn** Luma: Manager không tự có tiền/check-in; đúng `projectPermissions`. Không copy pixel/UX Luma.

### 2. Eventbrite — Manage roles and permissions (ngoài)

- URL: **https://support.eventbrite.com/hc/en-us/articles/34823801265554-Manage-roles-and-permissions** — đọc **2026-12-02**. URL cũ `.../509534/how-to-manage-roles-and-permissions` chuyển hướng tới đây; `curl` nhận **403** (chặn bot) nhưng trang đọc được qua công cụ.
- Học: **Owner** duy nhất; **Admin** toàn tổ chức (không có “event admin” riêng); role **Check-in attendees / attendees and guests** chỉ check-in; **custom role + Limited event access** cho một vài event; gỡ người là mất quyền ngay; role thừa hưởng theo tổ chức.
- **Đã đổi trong lớp vai:** Admin của bản này là **admin nền tảng banbe**, không phải Admin tổ chức; quyền gỡ có **blocker** và lý do, không phải “Admin thấy mọi thứ”. Cách ly quyền theo event của Eventbrite được giữ ở tinh thần: vai đội chỉ mở đúng buổi/dự án, không lan sang event khác.

### 3. Trong nhà — code quyền thật + archive (trong)

- `src/lib/projectRoleMatrix.js`, `src/lib/projectPermissions.js` — đọc **2026-12-02**; nguồn cho bảng 5 vai và `memberCaps`/`canProject`.
- `supabase/migrations/20261231000212_212_delegated_checkin.sql`, `...189_admin_event_removal.sql` — đọc **2026-12-02**; nguồn cho check-in uỷ quyền (switch OFF) và blocker gỡ.
- Archive **không copy pixel**: `docs/prototypes/archive/homescreen-event-detail-motion-v2-3.html`, `banbe_ticket_A_whatsnext_v2.html` — đọc **2026-12-02**; giữ ý hero/stub/tờ vé, không bê chuyển động hay layout cũ.

## Kiểm đã chạy

| Hạng mục | Cách kiểm | Kết quả |
| --- | --- | --- |
| 17 state × 4 khung | Playwright Chromium, `?embed=1&step=N&capture=1`, 390×844 / 834×1194 / 1194×834 / 1440×900 | **68/68 frame** trong `frames/event-NN-SIZE.png`; **0 tràn** document/screen ở cả 68; **0 console error**; chạy lại riêng **#b5/#b6/#b7/#b10** 16/16, 0 tràn cả band |
| Lớp vai | `?role=` + stage switch; đọc chip/ribbon/CTA | 8 vai trên `#b1`; 6 owner-side trên `#b11`; `#b9` chỉ guest; `#b10` chỉ invited; CTA đúng bảng |
| Team check-in | Manager mở sheet từ bar/panel; tick “Minh Anh” | **1/2 → 2/2 → 1/2**, hoàn tác được; sample label rõ |
| Band theo trạng thái | #b5/#b6/#b7 thành viên + đội + admin | Band nói **hết vé / đã huỷ / đã kết thúc** trước, không còn câu “giữ chỗ 30 phút” trên buổi đã chết |
| Helper bị chặn | Helper bấm “Mở check-in” | Sheet **“Check-in cần được giao”**, 0 hàng khách, link Đội & quyền |
| Check-in state chết | Manager `#b6` (huỷ) | Sheet **“Cửa vào đã đóng”**, không mở danh sách; `#b7` cùng logic |
| Admin remove | Admin `#b1`: chọn lý do → confirm; admin `#b5`: mở sheet từ bar và từ panel | `#b1` **“Đã gỡ · mô phỏng”**; `#b5` **“Chưa gỡ được”**, 0 nút confirm, blocker + kịch bản #b5 |
| Bảng quyền | Manager mở từ band; guest mở ở 390 | **7 hàng việc + 8 hàng bảng**, current row đúng vai; 390 sheet rộng 390, bảng cuộn ngang có hint |
| Guest privacy | 390 + 1440, đọc visible text + sheet quyền | Không có `Minh Anh`, `Thu Hà`, `BCH-`, `VCB`, `MB Bank`, `760.000`, `0 đã đặt`, `10 chỗ đã có người giữ`; chỉ có câu “tài khoản nhận tiền **bị ẩn**”; sheet 7 hàng + bảng 8 hàng, không lộ |
| Nút trong panel | Member panel `Giữ chỗ`; admin panel `Xem vì sao chưa gỡ được` | Member **sang #b2**; admin mở sheet **“Chưa gỡ được”**, 0 confirm |
| Save/share/menu | Guest save gate; member save; share; menu | Gate “Đăng nhập để lưu”; member `aria-pressed=true` + toast; share toast; menu mở |
| Invite | `#b10` ở 4 khung | CTA **“Đăng nhập để nhận chỗ”**, không còn thanh số vé; panel “Giữ chỗ Cần đăng nhập”; không có bảng 8 vai |
| Esc / Làm lại | Esc đóng sheet; reset | Đóng đúng; reset về `#b1`, member, `bb:event:*` rỗng |
| Frame integrity | PIL đọc cả 98 PNG + `capture.md` | 98/98 đúng kích thước theo tên; overview **1440×900**; 98 hàng khớp 98 file, không thiếu base nào |
| Cross-cluster | `curl` local + click fallback | Discover **200**, Onboarding **200**, Của tôi **200**, Host **404**; nút Host gọi đúng `https://www.banbe.app/projects` (test chặn request), nhãn `app thật`; ít nhất một link local 200 |
| Không sửa vùng cấm | `git status -- src ios supabase` | **0 file** thay đổi |

### Chưa kiểm / giới hạn

- Chưa chạy backend thật: RLS/RPC, `admin_remove_events`, `check_in_guest`, payment/QR. Mọi thao tác đội/admin trong bản này là **mô phỏng client**.
- Chưa kiểm đăng nhập, onboarding thật, thanh toán, quét QR, Safari/iOS, screen reader, dark mode.
- Chưa nhìn từng frame bằng mắt; đã xem **01/05/06/07/09/10/11** ở 390, role variants 834, hai sheet admin, sheet check-in, bảng quyền 834 (390 chỉ kiểm DOM), overview. Các frame 1194 chỉ kiểm kích thước/overflow, chưa soi chi tiết.
- Ở 390, stage role switch cao 34 px (chrome ngoài frame), không phải target trong màn.
- Hidden DOM của 17 state chứa **dữ liệu mẫu** của vé (`Minh Anh`, `BCH-…-MẪU`) vì cả 17 state nằm trong một tài liệu. Đó là mẫu, không phải khách thật; app thật bảo vệ bằng RLS/RPC, không bằng ẩn DOM. Không có doanh thu/tài khoản owner trong DOM guest.

## Files

- `docs/prototypes/day-05-roles/event/index.html` — V3/day-04 + band/panel/sheet/role switch.
- `docs/prototypes/day-05-roles/event/screen.js` — lớp vai, CTA, sheet, check-in, remove, gate.
- `docs/prototypes/day-05-roles/event/roles.css` — band/panel/sheet/table/44 px/container queries/reduced motion.
- `docs/prototypes/day-05-roles/event/capture-event-day5.mjs` — script chụp 98 ảnh.
- `docs/prototypes/day-05-roles/event/frames/` — 68 base + 29 role variants (trong đó 6 ảnh sheet/overlay) + `event-overview-1440.png` + `capture.md` = **98 PNG**.
- `notes.md` — file này.

`shared/` (fixture, icons, dock, v2) copy từ day-04; `stage.js/css` dùng bản chung `docs/prototypes/shared/`, không sửa.

## 2026-12-03 · review UI/UX

- Dải vai dùng chung; nhãn `Chủ nhà` đổi thành `Host` cho cùng từ vựng với 4 cụm. Band 71 px ở 390, 63 px ở 1440; không tràn.
- Không đổi ribbon: dữ liệu prototype là supper club 10 chỗ, còn persona 120 chỗ chỉ là lăng kính review.
- Đo lại bằng Playwright; không có check script riêng cho cụm event.

## 2026-12-06 · Ngày 7 — Nối liền

- **Cửa vào:** Khám phá (card/search/map), Của tôi (schedule/inbox), Host (trang sự kiện), Onboarding (khách).
- **Cửa ra:** Khám phá/Của tôi/Host theo **origin**; Của tôi `?ticket=bunchay` (vé) và `?thread=bunchay` (nhắn); Host `?event=bunchay#b6` (đội), `#b8` (tiền), `#b5` (đã gỡ); Onboarding `#b8` (đăng nhập).
- **Mang theo:** `originHref()` + `from/fb` + scroll từng vùng; `BB_ORIGIN_LABEL` cho nhãn Back.
- **Đã sửa:** `data-head-back`/`data-v23-back` trỏ cụm gốc thay vì luôn "Khám phá"; tách `MONEY=#b8` và `TEAM=#b6` (trước `HUB` trỏ #b8 nhưng dùng cho cả "Project Hub"); Finance `Money & door` `#b2` → `Tiền & cửa` `#b8`; Manager/Lane/Helper `Project Hub` `#b2` → `Mở Hub của buổi` `#b6`; nhãn "Chủ nhà" → "Host", "Money & door" → "Tiền & cửa", "Project Hub" → "Mở Hub của buổi".
- **Hụt chấp nhận:** chỉ `bunchay` có trang thật; bốn sự kiện còn lại rơi về app thật kèm nhãn, không dựng trang giả.
- **Kiểm:** ma trận 17 state × 390/1440; luồng `me-ticket`, `me→event→Back`, `host-handoff` trong checker.

## v2 (2026-12-07)

Changes (review-event P0/P1, P2 where cheap; `#b1`..`#b17` and all cross-cluster links unchanged):
- Mascot: `data-nonla-quiet` is toggled on `.bb-screen` by `render()` for b2, b3 and the bank states b14-b17 (it has to be dynamic, shared `nonla.js` finds the attribute anywhere in the device, hidden sections included). Moments: b4 cheer `sm` and b8 thinking `md`, both inside the "What's next" row under the ticket, so the QR stays on the first screen.
- Detail: hero 340 at 390 and 420 at 1100+, `.v23-body` bottom padding 128, aligned picker chips (flex-centered, one line-height), calendar chips with the verb ("Thêm lịch banbe" / "Thêm lịch điện thoại"; "Lưu" stays for the heart), "Chỉ đường" 44px. 1100+: the sticky right column already existed; content now starts under the 420 hero.
- b3 pay: recipient card first (NC, Nhà Chung, Techcombank ···· 3306), amount, dark CTA, moss "banbe không giữ tiền" badge directly under it, 44px "Hiện mã QR" button, 3-step guide folded into a `<details>`.
- b4 ticket: QR 60% of the card (max 280, side by side at 834+), copyable code chip under it, Host and confirmation time below, "Xem trong Lịch" to `../me/index.html#b2`. One ticket: pager and toolbar hidden, label "Vé · name".
- b8 expired: ticket card faded, QR block and holder row removed, "Không mất tiền nếu bạn chưa chuyển.", "Giữ lại chỗ" docked.
- Bank states: action bar sticky at the bottom (ticket / event / discover always reachable).
- One Back rule: every screen's back control shows the previous screen's name.
- Progress dots: finished = ink, current = clay. b2: address wraps to two lines, account link is ink, not alert.
- Words: chủ nhà and Chủ sự kiện -> Host, "Mở Hub" -> "Mở bàn làm việc", Home -> Khám phá (admin copy), "Tiền & cửa" kept.

Skipped:
- P1-1/12 role band and panel: hidden by shared `roleband.css`; copy that said "chủ nhà" was only reworded.
- P2-14 stub countdown: already hidden for ended/cancelled states.
- P2-15 age pill weight: already outlined; left.
- P2-16 link target: review said `../me/index.html#b4`, but me b4 is the inbox; kept b7 (Account).
- P2-18 tab/icon 44px: not measured, nav unchanged.
- P2-20 guest band copy and P2-25 mascot anchoring at 1440: shared nonla.js owns placement.
- Refund card shortening (P1-10): left; the sticky bar solves reachability.

### v2 · journeys
- P1-6: every "banbe tự xác nhận / tự mở / 1 phút / ngân hàng báo" line is now "Host xác nhận khi tiền về, thường trong vài phút" (step 3 guide, order foot, side foot, rolepanel, bank-outcome screens, demo button title).
- P0-4: `?event=<id>` other than bunchay shows "Bạn mở <tên>. Bản mẫu dùng trang Bữa Chay cho mọi buổi." above the stub.
- Sign-in links rely on the shared layer to add `event=`; onboarding defaults to bunchay when it is absent.
- Not changed: "Hoàn tiền tự động 100% nếu Host huỷ" (refund wording, separate from confirmation).
