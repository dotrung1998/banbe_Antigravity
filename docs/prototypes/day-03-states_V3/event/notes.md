# Event Detail · Reserve/Hold · Ticket — Ngày 3/8 · Cụm 3/5

Bản **nâng từ** `docs/prototypes/day-02-shell/event/`, không dựng lại: giữ sự kiện thật, ảnh, vỏ day-2, luồng giữ chỗ 30 phút và tờ vé. Ngày 3 thêm **lớp trạng thái**: 5 trạng thái xấu, 3 vai và 3 kiểu vé chết. **V3 bổ sung bốn state tiền 14–17** (khớp, sai số, trả trễ, trả hai lần), nâng cụm lên **17 state**. Mỗi trạng thái có một URL `#bN` và một nút trong thanh trạng thái ngoài thiết bị.

**Một sự kiện thật:** `bunchay` — **Bữa Chay Sân Gạch**, Thứ Bảy **28.11.2026**, 18:30–21:00 `Asia/Ho_Chi_Minh`, **380.000₫** một vé, **10 chỗ**, **0 booked**, dữ liệu đọc ngày **2026-11-27**. Frame chụp ngày **2026-11-29**. Ảnh bìa/gallery là ảnh thật của sự kiện, chép local. Vé, mã, QR, người tham dự và giờ xác nhận là **mẫu thiết kế**, ghi rõ trên màn.

Vì frame chụp **sau** ngày diễn ra: **“còn vé / đang giữ / vé sống” là kịch bản snapshot của luồng đặt chỗ**, không phải tuyên bố sự kiện đang mở bán hôm nay; **“đã kết thúc” khớp đồng hồ thật**; **hết vé / huỷ / giữ chỗ hết hạn** là state scenario lấy đúng vocabulary của app, không phải trạng thái production hiện tại của `bunchay`.

**Glance:** `docs/prototypes/decisions/day-03.json` **không tồn tại** — thư mục `decisions/` chỉ có `README.md`, `day-01.json`, `day-02.json`. Kế thừa câu day-2 `evt-shell = sticky` — *“Panel dính bên phải”* (`day-02.json`, `2026-11-28T16:31:09+07:00`). Không hỏi lại; **0/2 câu hỏi** đã dùng.

## Giữ theo mission

| Yêu cầu | Thực tế trong bản này |
| --- | --- |
| Một sự kiện thật | id **`bunchay`** · Bữa Chay Sân Gạch · 28.11.2026 · dữ liệu đọc **2026-11-27** · frame **2026-11-29** |
| Giữ 30 phút giữ ghế | `HOLD_MS = 30 * 60 * 1000` (`screen.js:9`); đồng hồ 30:00 → 00:00; `#b8` seed 31 phút trước để thấy hết hạn; không gọi backend |
| QR mẫu phải ghi rõ | chỉ `#b4`; watermark **`MẪU`**, mã **`-MẪU`**, dòng “QR mẫu · không dùng để vào cửa” |
| Ít nhất một link sang cụm khác | Onboarding, Discover, Của tôi (lịch/hộp thư) — bảng “Liên kết cụm”, đều **HTTP 200** khi kiểm |
| Không bịa trạng thái | 17 bước lấy từ `event_status`, `event_visibility`, `payment_state`, `TICKET_CASES`; mục “Kiểm kê chưa có” nói rõ phần đề xuất |

## Chạy

```bash
python3 -m http.server 4395 --bind 127.0.0.1 --directory docs/prototypes
# http://127.0.0.1:4395/day-03-states_V3/event/index.html
```

Frame được chụp ngày 29.11 qua cổng **4390** (xem `capture.md`); nội dung tĩnh nên cổng chỉ là nguồn chụp, không phải một phần của màn. Preview hiện tại ở **4395**.

`#b1`…`#b17` mở thẳng từng trạng thái (không embed); embed dùng `?embed=1&step=N`. `Làm lại` xoá `bb:event:state`, đóng lời nhắc đăng nhập, về bước 1 và `#b1`. Thanh trạng thái nằm trong caption của stage — **không có trong frame** (frame là `embed=1`), nhưng có trong **overview** để thấy đủ 17 nút.

## 17 bước

| # | URL | Màn | Trạng thái | Nguồn trong code / schema | App có? |
| --- | --- | --- | --- | --- | --- |
| 1 | `#b1` | Event Detail | **Còn vé** | `event_status='live'` + `reserveBarState='reserve'`; fill 10 chỗ, booked 0 | **Có** |
| 2 | `#b2` | Reserve | Form giữ chỗ, 30 phút | `Reserve.jsx`; `reserveBarState='reserve'` | **Có** |
| 3 | `#b3` | Ticket | **Đang giữ** | `ticketCase='holding'` → `qr:'lock'` | **Có** |
| 4 | `#b4` | Ticket | **Vé sống** | `upcoming/today` → `qr:'ok'`; `ticketQrShowsToken` | **Có** |
| 5 | `#b5` | Event Detail | **Hết vé** | `soldOut` flag / 0 chỗ; `reserveBarState='soldOut'` | **Có ở bar**, không phải `event_status` |
| 6 | `#b6` | Event Detail | **Đã huỷ** | `event_status='cancelled'`; `reserveBarState='cancelled'` | **Có** |
| 7 | `#b7` | Event Detail | **Đã kết thúc** | `event_status='ended'` / `endedHoursAgo`; `reserveBarState='ended'` | **Có** |
| 8 | `#b8` | Ticket | **Giữ chỗ hết hạn** | `payment_state='expired'` → `ticketCase='expired'`, `qr:'void'` | **Có ở vé**; detail không có state riêng |
| 9 | `#b9` | Event Detail | **Khách chưa đăng nhập** | `GUEST_BROWSE_SCREENS` có `event`; prompt context `reserve` | **Có** (copy lời nhắc thật) |
| 10 | `#b10` | Event Detail | **Invite-only** | `event_visibility='invite'`; `ev.inviteOnly` → chip `Riêng tư · theo lời mời` | **Có chip**; khối điều kiện là **đề xuất** |
| 11 | `#b11` | Event Detail | **Host** | `s.myOrgEventKeys`; menu chỉ có “Chia sẻ lên Story” | **Có một phần**; nút quản lý là **đề xuất** |
| 12 | `#b12` | Ticket | **Vé huỷ** | `ticketCase='cancelled'` (eventCancelled) → `qr:'void'` | **Có** |
| 13 | `#b13` | Ticket | **Vé đã qua** | `ticketCase='ended'` → `qr:'past'` | **Có** |
| 14 | `#b14` | Bank sheet | **Khớp tiền** | `bank:'matched'`; V3 mới | **Đề xuất** |
| 15 | `#b15` | Bank sheet | **Sai số tiền** | `bank:'mismatch'`; V3 mới | **Đề xuất** |
| 16 | `#b16` | Bank sheet | **Trả trễ** | `bank:'late'`; V3 mới | **Đề xuất** |
| 17 | `#b17` | Bank sheet | **Trả hai lần** | `bank:'duplicate'`; V3 mới | **Đề xuất** |

`event_status` trong schema chỉ có **`draft · review · live · cancelled · ended`**; **không có `sold_out`**. “Hết vé” là trạng thái UI dẫn từ số chỗ/flag, đúng như `reserveBarState` xử lý. `event_visibility` chỉ có **`public · invite`**.

## Năm trạng thái xấu

### 1 · Còn vé (`#b1`)
- Ảnh bìa thật + con dấu 28; `380.000₫`, **10 chỗ còn lại**; panel giữ chỗ dính bên phải ở 834+ / thanh đáy ở 390.
- Đây cũng là trạng thái **“trống” theo nghĩa chưa có ai đặt**: dữ liệu thật `booked = 0` ngày 27.11. Không có màn “danh sách trống” riêng trong cụm này; “trống” không bị vẽ thành màn không tồn tại.
- `reserveBarState` trả `reserve`; CTA thật là `Giữ chỗ · 380.000₫`.

### 2 · Hết vé (`#b5`)
- Docket màu mật ong: **“10 chỗ đã có người giữ.”**, chip `0/10`; badge trên hero `HẾT CHỖ`; số chỗ `0 chỗ`.
- Không còn CTA giữ chỗ. Lối ra duy nhất đúng app: **“Nhắn Nhà Chung”** → chat (`me#inbox`). App dùng câu **“Hết chỗ · nhắn để vào danh sách chờ”**; **không có bảng danh sách chờ** trong schema hay màn nào, nên bản này **không vẽ hàng chờ** — chỉ chat, và nói rõ điều đó trong panel.
- Đây là chỗ dễ bịa nhất: bản này không vẽ danh sách chờ hay vị trí hàng, và không mượn màn của nền tảng khác.

### 3 · Huỷ (`#b6`)
- Docket **đỏ đất**: **“Sự kiện đã bị huỷ”**, tiêu đề “Buổi này không diễn ra.”, chip `ĐÃ HUỶ`; badge hero `ĐÃ HUỶ`.
- Giá vẫn hiện `380.000₫` để đối chiếu, nhưng cột chỗ đổi thành **“Đã huỷ · không nhận giữ chỗ”**.
- Panel: ngày/giá gốc + câu đúng từ `ticketCopy('cancelled', {eventCancelled:true})`: **“Nếu bạn đã chuyển tiền, người tổ chức có trách nhiệm hoàn tiền cho bạn.”**
- Lối ra: **Nhắn Nhà Chung về hoàn tiền** (`me#inbox`) + **Tìm buổi khác** (`discover`). Không có nút “hoàn tiền tự động”, vì app không có luồng đó trong cụm này.

### 4 · Đã kết thúc (`#b7`)
- Docket **xám giấy**: **“Sự kiện đã kết thúc”**, “Buổi này đã xong.”, chip `ĐÃ XONG`; badge hero `ĐÃ KẾT THÚC`.
- Panel: **“Vé không còn dùng để vào cửa; biên nhận (nếu có) nằm trong Của tôi.”** + **Xem lại trong Của tôi** (`me#schedule`) + **Theo dõi Nhà Chung**.
- `Theo dõi host` là nút **có thật** trên Event Detail khi `isOver && evOrganizerId`; trạng thái theo dõi trong prototype chỉ là mô phỏng (`aria-pressed`), không gọi backend.
- Không dùng từ “hoàn tiền” ở đây: sự kiện đã diễn ra, khác với bị huỷ.

### 5 · Giữ chỗ hết hạn (`#b8`)
- Tờ vé giữ nguyên ngày/giờ/chỗ; status **“Đã hết 30 phút giữ chỗ”**, đồng hồ **`00:00`**, stamp **`HẾT HẠN`**, QR **không mở** (ô khoá có nhãn “Hết hạn giữ chỗ / QR không mở”), mã vé che `•••• ••••`.
- Panel vé: **“Chỗ đã được nhả.”** + câu đúng `ticketCopy('expired')`: *“Bạn chưa chuyển khoản trước khi hết giờ giữ chỗ, nên chỗ đã được mở lại cho người khác. Bạn có thể giữ chỗ lại nếu vẫn còn chỗ trống.”*
- Lối ra: **Giữ lại chỗ** → `#b2` (form thật, đồng hồ bắt đầu lại) + **Về sự kiện**. Ở 390 nút “Mô phỏng chủ nhà xác nhận” bị khoá; side card ở 834+ thay bằng “Giữ lại chỗ”.

## Bốn state tiền V3 (14–17)

V3 thêm bốn kết quả thanh toán, cùng một tờ bank sheet; mỗi state là một kết quả, không phải một màn mới:

| # | URL | Kết quả | Copy chính |
| --- | --- | --- | --- |
| 14 | `#b14` | Khớp tiền | “Đã nhận … Vé của bạn đã mở.” |
| 15 | `#b15` | Sai số tiền | Chuyển thừa → “Bạn chuyển thừa …”; chuyển thiếu → “Mới nhận … trên …” |
| 16 | `#b16` | Trả trễ | “Tiền về trễ nhưng chỗ vẫn còn” hoặc “Tiền về sau khi hết giờ giữ” |
| 17 | `#b17` | Trả hai lần | “Bạn đã chuyển hai lần” |

Đây là **state V3 mới**, chưa có trong bộ frame 1–13; app thật chưa có màn tương ứng nên bảng ghi **Đề xuất**.

## Ba vai

### Khách (`#b9`)
- Strip thật theo Help: **“Bạn đang xem với tư cách khách.”** + **“Đăng nhập để giữ chỗ. Bạn sẽ quay lại đúng sự kiện này.”**
- CTA panel/thanh đáy: **Đăng nhập để giữ chỗ** → mở lời nhắc. Lời nhắc dùng đúng copy `promptCopy('reserve')`: tiêu đề **“Giữ chỗ của bạn”**, thân như trên, benefit **“Giữ chỗ trong vài giây, nhận vé QR”**; nút **Đăng nhập** + **Để sau**.
- Help nói lời nhắc thật có ba lựa chọn **Tiếp tục (tạo tài khoản) · Đăng nhập · Để sau**; prototype chỉ dựng hai nút và ghi rõ điều đó ở chân lời nhắc. Link mở cụm Onboarding (`../onboarding/index.html`, có thật trong repo).
- Khách vẫn đọc được toàn bộ trang; chỉ hành động giữ chỗ bị chặn. Đúng `GUEST_BROWSE_SCREENS` + prompt context `reserve`.

### Invite-only (`#b10`)
- Chip thật trên hero: **`Riêng tư · theo lời mời`** (`ev.inviteOnly`).
- Khối điều kiện (đề xuất) trả lời ba câu, chỉ dùng fact từ Help:
  1. **Ai xem được:** người Nhà Chung đã mời.
  2. **Ai đặt được:** người được mời, sau khi đăng nhập.
  3. **Quản lý lời mời:** **hiện chưa có màn hình cho host**; app chỉ có chip này trên trang sự kiện.
- **Không vẽ màn cho người không được mời.** Help nói rõ: sự kiện “Private ▪︎ invite only” **chỉ người được host mời mới xem và đặt được** — người không được mời không thấy trang, nên một màn “bạn không có quyền” sẽ là màn không tồn tại. Vì vậy `#b10` là **kịch bản tài khoản Minh Anh đã được mời**, ghi ngay trong card là kịch bản prototype.
- App thật **chưa có** khối giải thích điều kiện; card này là đề xuất mới, không phải màn đã có.

### Host (`#b11`)
- Strip **“Bạn là chủ nhà”**, **“Nhà Chung · sự kiện của bạn”**, CTA **Quản lý sự kiện**; panel host nói rõ **10 chỗ · 0 đã đặt** (dữ liệu 27.11) và **“Bạn không giữ chỗ cho chính mình.”**
- App thật: Event Detail của `myOrgEventKeys` chỉ thêm menu **“Chia sẻ lên Story”**; **không có nút “Quản lý sự kiện”** trên Event Detail. Nút này là **đề xuất**, ghi rõ trong UI.
- Cụm **Host V3 có 9 state** (`../host/index.html`); link mở đúng cụm Host, không còn rơi về app thật.

## QR chỉ khi vé sống

App chốt bằng `ticketQrShowsToken(qr)`: chỉ **`ok`** và **`in`** được vẽ token thật. `TICKET_CASES` gắn:

| Bước | `ticketCase` | `qr` | Trong bản này |
| --- | --- | --- | --- |
| `#b3` đang giữ | `holding` | `lock` | ô khoá + đồng hồ; mã che |
| `#b4` vé sống | `upcoming` / `today` | `ok` | **QR mẫu** + watermark `MẪU`, mã `BCH-7K4Q-MẪU` |
| `#b8` hết hạn | `expired` | `void` | ô khoá gắn nhãn hết hạn; mã che |
| `#b12` vé huỷ | `cancelled` | `void` | ô gạch chéo đỏ “Vé đã huỷ”; mã che |
| `#b13` vé đã qua | `ended` | `past` | ô xám “Sự kiện đã kết thúc”; mã che |

- **Chỉ `#b4` có QR.** Mọi trạng thái khác đều không vẽ token; không có QR “mờ” nào có thể bị quét.
- QR mẫu có ba lớp phân biệt: watermark **`MẪU`** trên mã, mã kết thúc **`-MẪU`**, dòng **“QR mẫu · không dùng để vào cửa”**; chân vé ghi **“vé mẫu cho bản thiết kế”**.
- **Mã chữ bị che ở vé chết** là quyết định nhỏ của bản này (app chỉ quy định QR, chưa quy định mã chữ ở vé huỷ/kết thúc). Ghi ở đây để không bị hiểu là hành vi đã có.
- Vé “sống” ở đây = booking đã xác nhận **và** sự kiện chưa huỷ/chưa kết thúc; đúng thứ tự `ticketCase` (cancelled/expired đứng trước upcoming).

## Huỷ khác kết thúc ở đâu

| | **Huỷ `#b6` / `#b12`** | **Kết thúc `#b7` / `#b13`** |
| --- | --- | --- |
| Ai làm | Host huỷ sự kiện | Đồng hồ đã qua giờ kết thúc |
| Màu / nhãn | Đỏ đất, `ĐÃ HUỶ` | Xám giấy, `ĐÃ KẾT THÚC` / `ĐÃ XONG` |
| Tiêu đề | “Sự kiện đã bị huỷ” / “Buổi này không diễn ra.” | “Sự kiện đã kết thúc” / “Buổi này đã xong.” |
| Tiền | **Chủ nhà chịu trách nhiệm hoàn tiền** nếu đã chuyển | Không nhắc hoàn tiền; biên nhận (nếu có) trong Của tôi |
| Hành động | Nhắn Nhà Chung về hoàn tiền | Xem lại trong Của tôi / Theo dõi host |
| Vé | Stamp `ĐÃ HUỶ`, ô gạch chéo đỏ, **không QR** | Stamp `ĐÃ KẾT THÚC`, ô xám, **không QR** |
| Lý do | “Vé không còn dùng để vào cửa” | “Vé không còn dùng để vào cửa” |

Hai trạng thái chỉ trùng đúng một câu factual (“vé không còn dùng để vào cửa”); **màu, tiêu đề, trách nhiệm tiền, hành động và stamp đều khác**. Đây là kiểm “huỷ/ended khác nhau”, không phải hai bản copy của cùng một màn.

## Lối ra

| Trạng thái | Lối ra chính | Lối ra phụ |
| --- | --- | --- |
| Còn vé | Giữ chỗ (panel/thanh đáy) | Back → Discover; rail/dock; 2 card cuối bài |
| Hết vé | Nhắn Nhà Chung (chat) | Tìm buổi khác → Discover |
| Huỷ | Nhắn Nhà Chung về hoàn tiền | Tìm buổi khác → Discover |
| Kết thúc | Xem lại trong Của tôi | Theo dõi host; Tìm buổi khác |
| Hết hạn giữ | Giữ lại chỗ → `#b2` | Về sự kiện `#b1` |
| Khách | Đăng nhập (lời nhắc) | Để sau (đóng); vẫn đọc được trang |
| Invite | Giữ chỗ (đã được mời) | Nhắn Nhà Chung; chip điều kiện |
| Host | Quản lý sự kiện (app thật) | Xem danh sách khách; chia sẻ lên Story (menu thật) |
| Vé huỷ | Nhắn Nhà Chung về hoàn tiền | Về sự kiện đã huỷ `#b6` |
| Vé đã qua | Xem lại trong Của tôi | Về sự kiện đã kết thúc `#b7` |

Back: `#b3/#b4/#b8` → `#b1`; `#b12` → `#b6`; `#b13` → `#b7`; `#b2` → `#b1`; detail → `../discover/index.html`. Ngoài ra rail/dock/2 card cuối bài/“Nhắn Nhà Chung”/“Xem lịch” đều là link sang cụm khác.

## Liên kết cụm (đã kiểm HTTP)

| Cụm | Link trong prototype | Dùng ở đâu | Kiểm 2026-11-29 |
| --- | --- | --- | --- |
| Onboarding | `../onboarding/index.html` | nút Đăng nhập ở lời nhắc khách | **200** |
| Discover | `../discover/index.html` | Back, logo, rail/dock, “Tìm buổi khác”, 2 card cuối bài | **200** |
| Của tôi · lịch | `../me/index.html#schedule` | vé sống, vé đã qua, “Xem lại trong Của tôi” | **200** |
| Của tôi · hộp thư | `../me/index.html#inbox` | hết vé, huỷ, hoàn tiền, nhắn host | **200** |
| Host (chưa dựng) | `https://www.banbe.app/projects` + nhãn `app thật` | “Quản lý sự kiện” / “Xem danh sách khách” | app thật, không phải local |

Ít nhất bốn link local ở trên là **link sang cụm khác**; kiểm bằng HTTP 200 cùng ngày. Cụm Host ngày 3 chỉ có `.gitkeep`, nên link Host mở app thật và được gắn nhãn, không tạo màn giả.

## Kiểm kê “chưa có” theo trạng thái và vai

Bảng tách **trạng thái lưu trong schema** khỏi **cách UI dẫn ra**. “Chưa có” = app không có dữ liệu/màn đó; bản này không vẽ.

| Trạng thái | App có? | Bằng chứng code/schema | Trong bản này |
| --- | --- | --- | --- |
| Còn vé | **Có** | `event_status AS ENUM ('draft', 'review', 'live', 'cancelled', 'ended')` (`20260906000001_001_core_schema.sql:10`); `reserveBarState` trả `reserve` (`reserveBar.js:60-67`) | `#b1` |
| Hết vé | **Chưa có status**; có UI dẫn xuất | enum trên **không có `sold_out`**; `soldOut: row.seats_remaining != null && row.seats_remaining <= 0` (`BanBeContext.jsx:113`); `if (soldOut) return 'soldOut'` (`reserveBar.js:64`); nhãn “Hết chỗ · nhắn để vào danh sách chờ” (`EventDetail.jsx:406`) | `#b5`; không thêm enum/bảng |
| Huỷ | **Có** | `event_status='cancelled'`; `if (cancelled) return 'cancelled'` (`reserveBar.js:63`); `TICKET_CASES.cancelled = { qr: 'void' }` (`ticketStatus.js:10`) | `#b6`, `#b12` |
| Đã kết thúc | **Có** | `event_status='ended'`; `endedHoursAgo` (`BanBeContext.jsx:358-359`); `if (ended)` (`reserveBar.js:61`); `TICKET_CASES.ended = { qr: 'past' }` (`ticketStatus.js:15`) | `#b7`, `#b13` |
| Giữ chỗ hết hạn | **Có ở vé**; Event Detail **chưa có state riêng** | `payment_state AS ENUM ('holding', 'pending_verification', 'confirmed', 'expired', 'disputed', 'cancelled')` (`20260913000026_026_payment_state_machine.sql:36-42`); `TICKET_CASES.expired = { qr: 'void' }` (`ticketStatus.js:11`) | `#b8` |
| Khách chưa đăng nhập | **Có** | `GUEST_BROWSE_SCREENS = new Set(['home','mapExplore','event','search','browse'])` (`guestAccess.js:11`); prompt context `reserve` | `#b9` |
| Invite-only | **Có dữ liệu + chip**; card điều kiện **chưa có** | `event_visibility AS ENUM ('public', 'invite')` (`20260906000001_001_core_schema.sql:13`); `{ev.inviteOnly && <span data-testid="event-invite-chip">…}` (`EventDetail.jsx:1105-1106`) | `#b10`; card là đề xuất |
| Host | **Có một phần**; nút quản lý **chưa có** | `s.myOrgEventKeys.includes(ev.key)` chỉ mở menu “Chia sẻ lên Story” (`EventDetail.jsx:880-883`) | `#b11`; nút quản lý là đề xuất |
| QR khi vé sống | **Có gate thật** | `ticketQrShowsToken(qr)` chỉ trả true cho `ok` và `in` (`ticketStatus.js:41-43`); `TICKET_CASES` | chỉ `#b4` |

**Chưa có, không vẽ:**
- `sold_out` như một `event_status` — **chưa có**; “hết vé” chỉ là UI dẫn xuất.
- waitlist/hàng chờ, vị trí hàng — **chưa có**; chỉ câu chat.
- màn quản lý lời mời cho host — **chưa có**; Help nói thẳng (`help/host.js:137`).
- màn cho người không được mời — **chưa có**; app không cho họ xem sự kiện.
- nút “Quản lý sự kiện” trên Event Detail — **chưa có**; chỉ “Chia sẻ lên Story”.
- luồng hoàn tiền **trong cụm này** — **chưa có**; copy chỉ nói trách nhiệm chủ nhà + chat.
- empty-state danh sách khách/đặt chỗ **trong cụm này** — **chưa có**; “trống” ở đây là `booked = 0` thật.
- khối điều kiện invite — **chưa có**; card trong `#b10` là đề xuất.
- mã vé bị che ở vé chết — **chưa có**; quyết định của bản này, app chỉ quy định QR.
- cụm Host ngày 3 — **chưa dựng** (`.gitkeep`); link mở app thật.

Không phải “chưa có”: lời nhắc đăng nhập ba lựa chọn **có thật**; bản này rút còn hai nút và ghi rõ ở chân lời nhắc.

## Vỏ và bốn khung

Giữ nguyên CSS vỏ day-2, không sửa số đo: header **54/64/68**, rail mỏng **76/84** ở 1194/1440, **không rail** ở 834, dock **54** ở 390, panel giữ chỗ dính bên phải ở 834+. Nội dung mới chỉ **chèn vào dòng chảy**: docket sau hero, strip vai sau docket, card invite sau pricelead, state panel thay reserve card. Không thêm cột, không `position: fixed`, mọi thứ trong `.bb-screen`.

- **390:** một cột; docket + strip + thanh đáy 68; panel ẩn (đúng day-2), nên trạng thái phải đọc được từ docket/thanh đáy. Đã kiểm frame 05/06: CTA một dòng, không tràn.
- **834:** hai cột, không rail; docket chạy hết chiều rộng, panel 318 ở phải. `#b6/#b7` đặt copy dài trong panel, vẫn thấy CTA.
- **1194/1440:** rail + page; docket full-bleed theo page, panel 326/352. Invite card full width nhưng prose giới hạn ~62ch; panel vẫn ở phải.
- **Nút thử vỏ A/B của day-2 đã bỏ** ở ngày 3: day-2 đã chốt A (rail mỏng), và caption cần chỗ cho 17 nút trạng thái. Không phải thay đổi bố cục màn; chỉ bỏ control thử nghiệm.

Thanh trạng thái chia 5 nhóm — **Sự kiện** (1·5·6·7), **Luồng** (2·3·4), **Vé xấu** (8·12·13), **Vai** (9·10·11), **Tiền** (14·15·16·17) — mỗi nút mang số bước để đối chiếu URL. Ở 1440 thanh nằm một hàng; hẹp hơn thì tự wrap; overview cho thấy toàn bộ.

## Giữ chỗ 30 phút

- Giữ nguyên mô phỏng day-2: bấm `Giữ 2 chỗ` → 760 ms → “Đang giữ”, 460 ms → màn vé; đồng hồ chạy mỗi giây từ `30:00`; hết hạn → `00:00`, stamp `HẾT HẠN`, QR vẫn khoá, nút xác nhận khoá, giữ lại được.
- `#b3` tạo hold khi mở thẳng; `#b4` tạo vé xác nhận; `#b8` seed hold **31 phút trước** để thấy hết hạn ngay; `#b12/#b13` dùng vé đã xác nhận với giờ mẫu **27.11 · 20:41** (trước ngày diễn ra).
- **Lỗi bắt khi kiểm cuối:** vào `#b3` sau `#b13` thừa hưởng `holdStart` cũ 26 giờ nên mở ra `00:00`. Đã sửa: mỗi lần vào trạng thái **đang giữ**, đồng hồ bắt đầu lại; kiểm lại thấy `29:58` sau 1,6 giây.
- 30 phút là **mô phỏng `sessionStorage`**, không gọi `hold_seats`, không giữ ghế thật, không thanh toán. Nút “Mô phỏng: Nhà Chung xác nhận” chỉ để đi tiếp trong prototype.

## Dữ liệu thật

| Trường | Giá trị | Nguồn |
| --- | --- | --- |
| id | `bunchay` | `events` / `group-f-events.json` |
| Tên | Bữa Chay Sân Gạch | `events` |
| Ngày · giờ | **28.11.2026**, 18:30–21:00 `Asia/Ho_Chi_Minh` | production; `time` 18:30, end 21:00 |
| Giá | **380.000₫** (`price_vnd = 380000` minor units) | `events`; group-f |
| Sức chứa · đã đặt | **10 chỗ · 0 booked**, đọc 27.11.2026 | `events`; `get_public_event_fill` |
| Khu vực | Quận 10 · Khu phố 4 | group-f |
| Chủ nhà | Nhà Chung | `events` / organizers |
| Ảnh | cover + gallery 1–2, chép local từ `photos` | `photos[0..2]` |
| Ẩm thực · tuổi · cồn · mặc | Thuần chay · từ 16 · không cồn · thoải mái | `details` |
| Greeting | “Chào bạn! Bữa này thuần chay…” | `greeting[0]` |

Giá là VND, **không chia 100**; sự kiện không có giá USD nên không hiện USD. Ba điểm dữ liệu thật dùng xuyên suốt: **id + ngày/giờ**, **380.000₫**, **10 chỗ**. Frame ngày **29.11.2026**; dữ liệu vẫn là ảnh chụp **27.11.2026** (footer ghi đúng).

### Mẫu thiết kế (không phải dữ liệu thật)

| Thứ | Giá trị |
| --- | --- |
| Người tham dự | Minh Anh (14.03.1996), Thu Hà (22.08.1998); email `minhanh@example.com` |
| Mã vé | `BCH-7K4Q`, `BCH-9M2T`; hiện thêm `-MẪU` khi vé sống |
| QR | SVG sinh tại chỗ, watermark `MẪU`, không quét để vào cửa |
| Giờ xác nhận | **27.11 · 20:41** (mẫu cố định, trước ngày diễn ra) |
| Lời mời | Kịch bản: Minh Anh đã được mời; không kiểm với backend |
| Nút xác nhận / theo dõi | Mô phỏng; không gọi backend, không tạo vé thật |

## Nguồn

**2 ngoài** (Eventbrite, Luma) + **3 trong** (archive, code/schema, Help/vỏ).

### 1. Eventbrite — huỷ sự kiện và nghĩa vụ hoàn tiền (ngoài)

- Nguồn thuộc mục **`event`** của `docs/prototypes/RESEARCH-SOURCES.md` (nhóm Eventbrite).
- URL đã mở: https://www.eventbrite.com/help/en-us/articles/724340/eventbrites-cancelled-event-policy — **2026-11-29** (URL chuyển hướng tới bài hiện hành).
- Học: khi organizer huỷ, sự kiện không diễn ra; organizer phải báo người mua và hoàn tiền; payout bị giữ để xử lý hoàn. Trang huỷ là **lời giải thích + nghĩa vụ**, không phải một biến thể của “hết vé”.
- Đã đổi gì trong các trạng thái: `#b6` và `#b12` tách khỏi `#b5` bằng docket đỏ đất, câu trách nhiệm hoàn tiền (copy có sẵn của banbe) và CTA nhắn host; `#b5` vẫn là sự kiện diễn ra, CTA chat.
- Bỏ: email tự động, hoàn tiền tự động, waitlist — banbe không có trong cụm này.
- Giới hạn đọc: trang trả nội dung cho công cụ đọc web ngày 29.11; `curl` bị **403** vì Eventbrite chặn bot, không phải 404.

### 2. Luma — visibility và invite-only (ngoài)

- Nguồn thuộc mục **`event`** của `RESEARCH-SOURCES.md` (nhóm Luma).
- URL đã mở: https://help.luma.com/p/setting-your-event-visibility — **2026-11-29**, HTTP 200.
- Học: visibility là **lớp riêng** (Public / Private / Member-Only); private = unlisted, chỉ người có link đăng ký; member-only ẩn với non-member nhưng direct link vẫn mở. Điều kiện truy cập được giải thích tách khỏi trạng thái bán.
- Đã đổi gì trong các trạng thái: `#b10` đặt điều kiện thành một lớp **trước** CTA, dùng chip `Riêng tư · theo lời mời`; nội dung điều kiện lấy từ Help banbe, không từ Luma. Không dựng màn cho người không được mời, vì Help nói họ không thấy sự kiện.
- Bỏ: cơ chế link/visibility của Luma. banbe chỉ có enum `public · invite` và chưa có màn quản lý lời mời.

### 3. Trong nhà — Event Detail v2.3 + Ticket A / what’s next v2

- Tệp: `docs/prototypes/archive/homescreen-event-detail-motion-v2-3.html`, `docs/prototypes/archive/banbe_ticket_A_whatsnext_v2.html` — đọc **2026-11-27** (day 2), dùng lại ngữ pháp.
- Học/giữ: ảnh lớn + tên serif + con dấu ngày; tờ vé giấy có stamp, đường bấm, QR, dải what’s next. Không copy pixel, không chuyển động cũ.

### 4. Trong nhà — code đang chạy + schema (chỉ đọc)

- `src/screens/EventDetail.jsx`, `Reserve.jsx`, `Confirmed.jsx`; `src/lib/reserveBar.js`, `ticketStatus.js`, `ticketCopy.js`, `guestAccess.js`; `supabase/migrations/20260906000001_001_core_schema.sql`; `src/data/events.js` — đọc **2026-11-29**.
- Học/giữ: đúng bộ trạng thái, đúng câu bar, đúng `ticketCase`/`qr`, đúng copy hoàn tiền/hết hạn/kết thúc, đúng quyền xem của khách, đúng chip invite.
- Bỏ: checkout/payment/backend; không sửa một dòng nào.

### 5. Trong nhà — Help & vỏ ngày 2

- `src/data/help/personal.js` (khách, invite-only), `src/data/help/host.js` (invite-only, chưa có màn quản lý lời mời) — đọc **2026-11-29**.
- `docs/prototypes/day-02-shell/event/notes.md` + `shell.md` — đọc **2026-11-28**; giữ vỏ sticky, rail mỏng, dock, panel phải.

## Đối chiếu mission

| Yêu cầu | Ở đâu trong bản này |
| --- | --- |
| 5 trạng thái: còn vé, hết vé, huỷ, kết thúc, hết hạn | “17 bước” + “Năm trạng thái xấu” (`#b1`, `#b5`, `#b6`, `#b7`, `#b8`); 14–17 là bốn state tiền V3 |
| Invite-only, guest, host, QR chỉ khi vé sống | “Ba vai” + “QR chỉ khi vé sống” + “Kiểm kê chưa có” |
| Ghi trạng thái chưa có, không vẽ màn không tồn tại | “Kiểm kê chưa có” |
| 2 nguồn ngoài + 1 trong, URL + ngày | “Nguồn”: 1–2 ngoài, 3–5 trong |
| Sự kiện thật, 30 phút, QR mẫu | “Giữ theo mission” + “Dữ liệu thật” |
| Link sang cụm khác | “Liên kết cụm” (4 link local, 200) |
| Nộp index/notes/frames/overview/capture | “Tệp” + audit capture 53/53 |
| Không sửa src/ios/migration, không deploy | “Đã kiểm” + “Tệp” |

## Đã kiểm

| Hạng mục | Cách kiểm | Kết quả |
| --- | --- | --- |
| State 1–13 × 4 khung | Chromium headless, `?embed=1&step=N&capture=1`, viewport 390×844 / 834×1194 / 1194×834 / 1440×900 | **52/52 render** cho state 1–13; 0 console error; 0 page error; 0 request failed |
| 4 state tiền V3 (14–17) | Chưa chụp/kiểm lại | **Chưa kiểm**; V3 mới thêm, không ghi đè kết quả 1–13 |
| Đúng trạng thái theo bước | Assert visibility: docket 5/6/7; guest 9; invite card 10; host 11; QR live 4; QR lock 3+8; QR void 12; QR past 13 | **Pass** cả 4 khung |
| Copy trạng thái | Assert text: “10 chỗ” + “danh sách chờ” (5); “trách nhiệm hoàn tiền” (6); “đã xong” (7); `00:00` + “hết 30 phút” (8); mã không `MẪU` + “Đã huỷ” (12); “đã kết thúc” (13); mã `-MẪU` (4) | **Pass** cả 4 khung |
| State bar + deep link | Bấm **cả 17 nút** → đúng `#bN` + đúng `view/state`; `Làm lại` → `#b1`; mở `#b9`, `#b10`, `#b11`, `#b12`, `#b13` | **Pass 13/13 (1–13)**; 14–17 chưa kiểm |
| Nút đáy 390 | `#b1` → bấm `Giữ chỗ` → `#b2`, header “Giữ chỗ” | **Pass** |
| Guest | `#b9` có strip; bấm CTA đáy → lời nhắc “Giữ chỗ của bạn”; Esc đóng | **Pass**; không tạo tài khoản giả |
| Back | `#b12` → `#b6`; `#b13` → `#b7` | **Pass** |
| Hết hạn → giữ lại | `#b8`, bấm “Giữ lại chỗ” | **Pass** → `#b2` |
| Invite / host | `#b10` card + chip hero; `#b11` strip + panel | **Pass** |
| Chạm | Quét control hiển thị ở các màn detail 1/5/6/7/9/10/11 (390) | **0 control < 44 px**; ticket dùng pager 44 và CTA 50, không quét lại toàn bộ |
| Ảnh | 53 PNG; `sips` dimensions; md5 | **Pass**: 52 frame đúng 4 kích thước; overview **1440×900**; 0 md5 trùng; 0 ảnh vỡ trong render |
| JS | `node --check screen.js` | **Pass** |
| `src / ios / supabase / migrations` | `git status --porcelain -- src ios supabase migrations` | **Pass**: rỗng; không deploy |
| Hold sau vé chết | `#b13` → `#b3`, đọc đồng hồ | **Bắt lỗi `00:00`, đã sửa**; kiểm lại `29:58`, QR vẫn khoá |
| Preflight link nội bộ | Bỏ `data-app` khỏi trang event (mọi đích local đã 200) để stage không còn 35 HEAD preflight; chạy lại matrix | **Pass**: `ALL_OK`; probe 3 lần 0 requestfailed/console |
| Nguồn ngoài | Mở Eventbrite policy + Luma visibility ngày 2026-11-29 | **Pass**: Luma **200**; Eventbrite đọc được nội dung (curl **403** vì chặn bot) |
| `capture.md` ↔ đĩa | 53 dòng event; kiểm từng file + đủ 13×4 + overview | **Pass**: 53/53 file tồn tại, 0 thiếu |
| Frame ↔ HTML | Render lại `event-05-390` và `event-09-390` sau khi bỏ thuộc tính vô hình; so md5 với frame đã nộp | **Pass**: cả hai **byte-identical**; matrix vẫn 52/52 |

**Flake hạ tầng đã xử lý:** hai lần matrix đầu timeout 10 s khi chờ `stageReady`; server Python đôi lúc reset `stage.js` dưới tải 52 context, và preflight HEAD của `data-app` tạo 35 request aborted. Đã chuyển kiểm sang static server keep-alive và bỏ `data-app` không dùng; lần cuối `ALL_OK`, probe 3×0 requestfailed/console. Đây là lỗi harness, không phải màn.

**Đã xem bằng mắt:** `event-05-1440`, `event-06-390`, `event-07-834`, `event-10-1440`, `event-12-390`, `event-13-390`, `event-08-1440`, `event-04-390`, `event-05-390`, `event-06-390`, `event-09` (sau khi đổi copy), overview. Không xem từng pixel của 52 frame.

## Chưa kiểm

- **Chưa chạy trên iPhone/iPad/Safari thật**: mới Chromium headless ở 4 viewport; chưa kiểm touch, safe-area, scroll momentum, bàn phím ảo, font fallback.
- **Chưa test VoiceOver/screen reader**, tương phản từng cặp màu, dark mode (màn không có dark mode), zoom 200%.
- **Chưa nối backend**: hold là `sessionStorage`; không gọi `hold_seats`; không chuyển khoản, không thu tiền, không tạo vé; QR là SVG mẫu, không quét; nút xác nhận/theo dõi là mô phỏng.
- **30 phút hết hạn kiểm bằng seed**, không chờ thật; giờ xác nhận là mẫu cố định 27.11 · 20:41, không phải giờ host xác nhận thật.
- **Invite-only chưa kiểm với backend**: tài khoản Minh Anh được mời là kịch bản; không kiểm danh sách mời, không kiểm người không được mời (app không cho họ xem).
- **Host chưa kiểm khi đăng nhập thật**: cụm Host ngày 3 chưa dựng; link mở `https://www.banbe.app/projects`, chưa kiểm quyền/không quyền của tài khoản.
- **Không có waitlist thật**: chỉ chat; chưa kiểm hành vi khi host trả lời.
- **Dữ liệu là ảnh chụp 27.11.2026**; sự kiện đã qua ngày 28.11 nên “còn vé” chỉ là snapshot lịch sử. Nếu production đổi giá/ngày/chỗ, frame không còn khớp.
- **Panel trạng thái ở 834/1194/1440 chưa đo chiều cao so với viewport**; frame cho thấy CTA trên fold nhưng chưa đo như day-2.
- **Chỉ xem mẫu frame**, không rà 52 ảnh; chưa kiểm 390 với nội dung dài nhất (invite card + docket cùng lúc — hai trạng thái loại trừ nhau).
- **Nguồn ngoài chưa mở bằng browser thật**: Eventbrite đọc qua công cụ web (curl 403 vì chặn bot), Luma 200; chưa kiểm layout trang nguồn.
- **Không so toàn bộ 52 frame**: chỉ render lại `05` và `09` ở 390, cả hai byte-identical; các frame còn lại không recapture.
- **Ảnh thật nhưng chưa xác nhận credit với host**; ảnh lấy từ `photos` của sự kiện, nén local.
- **Không hỏi câu nào**: không có câu nào làm đổi bố cục; `day-03.json` thiếu nên kế thừa `sticky` từ day-2.

## Tệp

```text
docs/prototypes/day-03-states_V3/event/
  index.html              # stage 17 bước + state bar + docket/vai/ticket states
  screen.css              # vỏ day-2 + CSS trạng thái (không sửa số đo vỏ)
  screen.js               # map 17 bước, 30 phút, QR gate, back, reset, guest gate
  notes.md                # tệp này
  photos/cover.jpg        # ảnh bìa thật
  photos/gallery-1.jpg    # ảnh thật
  photos/gallery-2.jpg    # ảnh thật
docs/prototypes/day-03-states_V3/frames/
  event-01-{390,834,1194,1440}.png   # Còn vé
  event-02-…                         # Reserve
  event-03-…                         # Đang giữ (QR khoá)
  event-04-…                         # Vé sống (QR mẫu)
  event-05-…                         # Hết vé
  event-06-…                         # Đã huỷ
  event-07-…                         # Đã kết thúc
  event-08-…                         # Giữ chỗ hết hạn
  event-09-…                         # Khách
  event-10-…                         # Invite-only
  event-11-…                         # Host
  event-12-…                         # Vé huỷ
  event-13-…                         # Vé đã qua
  event-overview-1440.png            # 4 khung + state bar, 1440×900
  capture.md                         # 53 dòng event, ngày 2026-11-29
docs/prototypes/day-03-states_V3/states.md  # mục event
src/, ios/, supabase/migrations          # không sửa
```

`capture.md` là log chung của `frames/`; mục `event` có 53 dòng cho **state 1–13** (mỗi state × 4 khung + overview), ngày **2026-11-29**; kiểm lại **53/53 file tồn tại**, đủ `event-01…13-{390,834,1194,1440}` + overview. **14–17 chưa có frame** trong lượt đó. URL trong log là URL lúc chụp (**4390**); preview hiện tại ở **4395**, cùng nội dung tĩnh. Các mục cụm khác trong file do lần chụp khác thêm, không bị sửa. Không commit, không push, không deploy.
