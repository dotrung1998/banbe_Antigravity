# Event Detail · Reserve/Hold · Ticket — Ngày 4/8 · Cụm 3/5

Bản **copy nguyên cụm V3** `docs/prototypes/day-03-states_V3/event/` sang `docs/prototypes/day-04-motion/event/`, không dựng lại: giữ đủ **17 state** `#b1…#b17`, URL, type/spacing/icon/dock, sự kiện thật, hold 30 phút và tờ vé. Ngày 4 chỉ thêm **lớp nhịp**: hero parallax nhẹ, stub, reserve bar, QR; CTA trước hero; state 14–17 tĩnh. V3 vẫn là nguồn chuẩn.

**Một sự kiện thật:** `bunchay` — **Bữa Chay Sân Gạch**, Thứ Bảy **28.11.2026**, 18:30–21:00 `Asia/Ho_Chi_Minh`, **380.000₫** một vé, **10 chỗ**, **0 booked**, dữ liệu đọc ngày **2026-11-27**. Frame chụp ngày **2026-11-30**. Ảnh bìa/gallery là ảnh thật của sự kiện, chép local.

Đồng hồ **trong khung** là fixture `12:00 · T7 28.11` — lúc sự kiện còn 6 giờ 30 phút — không phải ngày chụp **30.11**. Vì frame chụp **sau** ngày diễn ra: “còn vé / đang giữ / vé sống” là **kịch bản snapshot của luồng đặt chỗ**, không phải tuyên bố sự kiện đang mở bán hôm nay; “đã kết thúc” (`#b7`, `#b13`) mới là trạng thái khớp đồng hồ thật sau 21:00; hết vé / huỷ / giữ chỗ hết hạn / bốn kết quả tiền là **state scenario** lấy đúng vocabulary của app.

**Glance:** `docs/prototypes/decisions/day-04.json` có `evt-motion = subtle` — *“Parallax nhẹ + tắt khi Reduce Motion”* (`2026-11-30T22:50:23+07:00`). Không đổi bố cục nên không hỏi; **0/2 câu hỏi** đã dùng.

## Giữ theo mission

| Yêu cầu | Thực tế trong bản này |
| --- | --- |
| Copy V3, đủ 17 state | `index.html` `data-steps="17"`, `screen.js` `TOTAL_STEPS = 17`; giữ `#b1…#b17`; không thêm state/panel/screen |
| Một sự kiện thật | id **`bunchay`** · 28.11.2026 · dữ liệu đọc **2026-11-27** · frame **2026-11-30** |
| Giữ 30 phút giữ ghế | `HOLD_MS = (FX_EVENT.holdMinutes || 30) * 60 * 1000` (`screen.js:13`); fixture `holdMinutes: 30` (`shared/fixture.js:38`); `#b8` seed 31 phút trước |
| QR mẫu phải ghi rõ | chỉ vé sống `#b4` có QR vào cửa; watermark **`MẪU`**, mã hiển thị **`BCH-7K4Q-MẪU`**, dòng “QR mẫu · không dùng để vào cửa”; sheet QR chuyển khoản cũng ghi “Mã mẫu…” |
| Ít nhất một link sang cụm khác | Onboarding, Discover, Của tôi (lịch/hộp thư), Host — bảng “Liên kết cụm”, đều **HTTP 200** |
| Không bịa trạng thái | 17 bước lấy từ `event_status`, `event_visibility`, `payment_state`, `TICKET_CASES`; mục “Kiểm kê chưa có” nói rõ phần đề xuất |
| Nhịp vào 0–400 ms | hero **380 ms**, bar **160 ms**, title **340 ms**, stub **280 ms** |
| Phản hồi bấm <150 ms | transform **110 ms**; transition màu max **120 ms** |
| Chuyển màn 300–500 ms | vùng cuộn **320 ms**; CTA đáy đứng yên |
| Reduce Motion vẫn đủ | block `@media` tắt animation/transition/translate/clip; 69 frame đều chụp bằng `reducedMotion: reduce` |

## Chạy

```bash
python3 -m http.server 4395 --bind 127.0.0.1 --directory docs/prototypes
# http://127.0.0.1:4395/day-04-motion/event/index.html
```

`#b1`…`#b17` mở thẳng từng trạng thái (không embed); embed dùng `?embed=1&step=N`. `Làm lại` xoá toàn bộ key `bb:event:*`, về bước 1 và `#b1`. Thanh trạng thái nằm trong caption của stage — **không có trong frame** (frame là `embed=1`), nhưng có trong **overview** để thấy đủ 17 nút.

## 17 bước và nhịp của từng bước

| # | URL | Màn | Trạng thái | Nhịp / chuyển động | Nguồn code / schema |
| --- | --- | --- | --- | --- | --- |
| 1 | `#b1` | Event Detail | **Còn vé** | hero clip 380 ms; stub 280; bar/CTA 160 (390/834) hoặc 280 (1194/1440); parallax 24 px/3%; CTA opacity 1 từ khung đầu | `event_status='live'`; `reserveBarState='reserve'` |
| 2 | `#b2` | Reserve | Form giữ chỗ, 30 phút | `.flow-scroll` 320 ms; thanh CTA đáy không animate | `Reserve.jsx`; `reserveBarState='reserve'` |
| 3 | `#b3` | Thanh toán | **Đang giữ** | `.ticket-scroll` 320 ms; status tint 180 ms; đồng hồ tick 1 s; **không có QR trên tờ vé**, chỉ sheet QR chuyển khoản mẫu 180 ms | `ticketCase='holding'` → `qr:'lock'` |
| 4 | `#b4` | Ticket | **Vé sống** | ô QR vào cửa fade 220 ms; mã `-MẪU`; không animate số | `upcoming/today` → `qr:'ok'`; `ticketQrShowsToken` |
| 5 | `#b5` | Event Detail | **Hết vé** | note 220 ms; bar single; không có CTA giữ chỗ | `soldOut` flag / 0 chỗ; **không có `sold_out` trong enum** |
| 6 | `#b6` | Event Detail | **Đã huỷ** | note 220 ms; status tint 180 ms; không hiệu ứng trên nội dung chết | `event_status='cancelled'` |
| 7 | `#b7` | Event Detail | **Đã kết thúc** | note 220 ms; không hiệu ứng | `event_status='ended'` / `endedHoursAgo` |
| 8 | `#b8` | Ticket | **Giữ chỗ hết hạn** | ô khoá 220 ms; đồng hồ `00:00` tĩnh; “Giữ lại chỗ” → `#b2` | `payment_state='expired'` → `ticketCase='expired'`, `qr:'void'` |
| 9 | `#b9` | Event Detail | **Khách chưa đăng nhập** | CTA đăng nhập; không animation che lời nhắc; Esc đóng | `GUEST_BROWSE_SCREENS` có `event`; prompt context `reserve` |
| 10 | `#b10` | Event Detail | **Invite-only** | chip + card điều kiện; note 220 ms; điều kiện đứng trước CTA | `event_visibility='invite'`; card là **đề xuất** |
| 11 | `#b11` | Event Detail | **Host** | note 220 ms; bar single; không tự giữ chỗ | `s.myOrgEventKeys`; menu chỉ “Chia sẻ lên Story” |
| 12 | `#b12` | Ticket | **Vé huỷ** | refund card tĩnh; status tint 180; QR void 220 | `ticketCase='cancelled'` → `qr:'void'` |
| 13 | `#b13` | Ticket | **Vé đã qua** | status tint; QR past 220 | `ticketCase='ended'` → `qr:'past'` |
| 14 | `#b14` | Bank sheet | **Khớp tiền** | **0 ms** — không entrance, không animate số/hàng | `bank:'matched'`; V3 mới, **đề xuất** |
| 15 | `#b15` | Bank sheet | **Sai số tiền** | **0 ms**; số thiếu/thừa đứng yên | `bank:'mismatch'`; V3 mới, **đề xuất** |
| 16 | `#b16` | Bank sheet | **Trả trễ** | **0 ms**; không đếm ngược, không trượt | `bank:'late'`; V3 mới, **đề xuất** |
| 17 | `#b17` | Bank sheet | **Trả hai lần** | **0 ms**; hai khoản là dữ kiện, không phải hiệu ứng | `bank:'duplicate'`; V3 mới, **đề xuất** |

`event_status` chỉ có **`draft · review · live · cancelled · ended`**; **không có `sold_out`**. “Hết vé” là trạng thái UI dẫn từ số chỗ/flag, đúng như `reserveBarState` xử lý. `event_visibility` chỉ có **`public · invite`**.

## Nhịp: CTA trước hero, chuyển màn không giấu nút

- **Vào màn:** bar/CTA dịch 10 px trong **160 ms** (390/834) hoặc nằm trong stub settle **280 ms** (1194/1440). Hero chỉ **380 ms** và chỉ clip 5% chân ảnh, không scale 1.07. CTA xong trước hero **220 ms** (390/834) và **100 ms** (1194/1440). CTA **opacity luôn 1** — không có màn nào bắt người dùng chờ fade.
- **Tiêu đề / stub:** title 300 ms + 40 ms delay, dịch 14 px; stub 280 ms, dịch 14 px; cả hai đọc được trong lúc dịch.
- **Chuyển màn:** chỉ `.flow-scroll` / `.ticket-scroll` chạy **320 ms**; `.bottombar` của Reserve là sibling nên CTA đứng yên. Đây là chuyển màn thật (detail ↔ reserve ↔ ticket).
- **Phản hồi bấm:** transform **110 ms**, `scale(0.98)`; transition màu **120 ms**. Không đổi layout, không nhảy chữ.
- **QR:** sheet mở ngay; card dịch 8 px trong **180 ms**, opacity 1; scrim 140 ms; nút đóng được focus ngay trong handler. Không có overlay nào chặn QR/đóng.
- **State tiền 14–17:** **0 ms**. Không animate số, không count-up, không stagger hàng. Đây là kết quả tài chính, phải đọc được ngay.
- **Parallax:** `--dp` 0→1 trong 260 px scroll; ảnh dịch **24 px**, scale **1.03** — nhẹ hơn V3 36 px/4%; tắt hoàn toàn khi Reduce Motion.

`rig/` (Remotion) là công cụ của **Onboarding**, không dùng cho Event: Event là máy trạng thái DOM, nên timing được chốt bằng token CSS và đo computed style trong Chromium. Bảng đầy đủ ở `docs/prototypes/day-04-motion/motion.md`.

## QR mẫu: chỉ vé sống mới có QR vào cửa

App chốt bằng `ticketQrShowsToken(qr)`: chỉ **`ok`** và **`in`** được vẽ token thật (`ticketStatus.js:41-43`). `TICKET_CASES` gắn:

| Bước | `ticketCase` | `qr` | Trong bản này |
| --- | --- | --- | --- |
| `#b3` đang giữ | `holding` | `lock` | Không có QR trên tờ vé; sheet QR chuyển khoản là **mẫu**, không phải QR vào cửa |
| `#b4` vé sống | `upcoming` / `today` | `ok` | **QR mẫu** + watermark `MẪU`, mã `BCH-7K4Q-MẪU` |
| `#b8` hết hạn | `expired` | `void` | ô khoá gắn nhãn hết hạn; mã che `•••• ••••` |
| `#b12` vé huỷ | `cancelled` | `void` | ô gạch chéo “QR không còn hiệu lực”; mã che |
| `#b13` vé đã qua | `ended` | `past` | ô xám “QR không còn hiệu lực”; mã che |

- **Chỉ `#b4` có QR vào cửa.** Mọi trạng thái khác không vẽ token; không có QR “mờ” nào có thể bị quét.
- QR mẫu có bốn lớp phân biệt: watermark **`MẪU`**, mã hiển thị kết thúc **`-MẪU`**, dòng **“QR mẫu · không dùng để vào cửa”**, chân vé **“vé mẫu cho bản thiết kế”**. Sheet chuyển khoản ở `#b3` thêm **“Mã mẫu cho bản thiết kế.”**
- Nội dung chuyển khoản vẫn là `BCH-7K4Q` (mã đối chiếu mẫu), không phải mã vé; mã vé hiển thị thêm `-MẪU` chỉ để không ai nhầm là vé thật.
- **Mã chữ bị che ở vé chết** là quyết định nhỏ của bản này (app chỉ quy định QR, chưa quy định mã chữ ở vé huỷ/kết thúc).

## Reduce Motion: bản tĩnh vẫn đủ

`motion.css` có block `@media (prefers-reduced-motion: reduce)`:

- tắt animation của hero/stub/bar/title, `.flow-scroll`, `.ticket-scroll`, note, ô QR, statusdot;
- `translate: none`, `opacity: 1`, `clip-path: none`; hero `transform: none` (mất parallax);
- `.qrsheet` và card không animate; card opacity 1, vẫn focus nút đóng;
- tắt transition/`scale(0.98)` của CTA/chip/nút.

Toàn bộ **69 frame** được chụp bằng `reducedMotion: 'reduce'` (`capture-event-day4.mjs`), nên bản nộp nhìn thấy là bản tĩnh đầy đủ, không phải ảnh của một animation đang chạy.

## Liên kết cụm (đã kiểm HTTP 200)

| Cụm | Link trong prototype | Dùng ở đâu | Kiểm 2026-11-30 |
| --- | --- | --- | --- |
| Onboarding | `../onboarding/index.html#b8` | nút Đăng nhập ở lời nhắc khách | **200** |
| Discover | `../discover/index.html` | Back, logo, rail/dock, “Tìm buổi khác”, 2 card cuối bài | **200** |
| Của tôi · lịch | `../me/index.html#b2` | vé sống, vé đã qua, “Xem lại trong Của tôi” | **200** |
| Của tôi · hộp thư | `../me/index.html#b4` | hết vé, huỷ, hoàn tiền, nhắn host | **200** |
| Host | `../host/index.html#b1` | “Quản lý sự kiện” / “Xem danh sách khách” | **200** |

Thanh chuyển 5 cụm ở stage cũng trỏ 5 file local; cả 5 **200**, nên **không có fallback `app thật`** nào được kích hoạt trong lượt kiểm này. Các link vẫn giữ `data-app` để nếu một cụm bị thay/thay đổi đường dẫn thì stage rơi về app thật kèm nhãn, thay vì 404. Bốn cụm còn lại do các lượt day-4 khác dựng; Event chỉ link, không sửa file của họ.

## Kiểm kê “chưa có”

| Trạng thái / thứ | App có? | Bằng chứng | Trong bản này |
| --- | --- | --- | --- |
| `sold_out` như `event_status` | **Chưa có** | enum `event_status` chỉ `draft/review/live/cancelled/ended` (`20260906000001_001_core_schema.sql:10`) | “Hết vé” là UI dẫn xuất ở `#b5` |
| waitlist / hàng chờ | **Chưa có** | chỉ câu chat “Hết chỗ · nhắn để vào danh sách chờ” (`EventDetail.jsx:406`) | Không vẽ hàng chờ; chỉ chat |
| màn quản lý lời mời cho host | **Chưa có** | Help nói thẳng; không có màn trong cụm | `#b10` card điều kiện là **đề xuất** |
| màn cho người không được mời | **Chưa có** | app không cho họ xem sự kiện | Không vẽ màn “không có quyền” |
| nút “Quản lý sự kiện” trên Event Detail | **Chưa có** | host chỉ có menu “Chia sẻ lên Story” | `#b11` nút quản lý là **đề xuất** |
| hoàn tiền tự động trong cụm | **Chưa có** | copy chỉ nói trách nhiệm chủ nhà + chat | `#b6/#b12` không có nút hoàn tự động |
| bốn state tiền 14–17 | **Đề xuất V3** | bank sheet chưa có màn tương ứng trong app | Giữ đủ 4 state, ghi **Đề xuất** |
| QR vào cửa khi vé chết | **Bị chặn thật** | `ticketQrShowsToken` chỉ `ok`/`in` | Chỉ `#b4` có QR vào cửa |

Ba vai và chip invite vẫn giữ đúng dữ liệu thật: `GUEST_BROWSE_SCREENS`, `event_visibility='public'/'invite'`, `myOrgEventKeys`.

## Nguồn

**2 ngoài** (nhóm **Eventbrite** + **Luma** trong mục `event` của `RESEARCH-SOURCES.md`; URL cụ thể là trang policy/help, không phải event page/checkout) + **2 trong**.

### 1. Eventbrite — huỷ sự kiện và nghĩa vụ hoàn tiền (ngoài)

- Nhóm nguồn: **Eventbrite** trong mục `event`; đây là trang policy huỷ, không phải trang checkout được liệt kê.
- URL: https://www.eventbrite.com/help/en-us/articles/724340/eventbrites-cancelled-event-policy
- Ngày đọc: **2026-11-30** (nội dung lấy từ excerpt của công cụ tìm kiếm; trang chặn `curl` bằng **403**, không phải 404 — cùng hành vi đã ghi ở V3 ngày 29.11).
- Học: khi organizer huỷ, sự kiện không diễn ra; organizer phải huỷ trên hệ thống, báo người mua và **hoàn tất cả đơn**; payout bị giữ để xử lý hoàn. Đây là **nghĩa vụ trạng thái**, không phải một biến thể của “hết vé”.
- **Đã đổi trong states:** `#b6` và `#b12` tách khỏi `#b5` bằng copy trách nhiệm hoàn tiền + docket/stamp đỏ; `#b14` (khớp tiền) là trạng thái riêng, không dùng animation để “che” một khoản chưa hoàn.
- Bỏ: email tự động, hoàn tiền tự động, waitlist — banbe không có trong cụm này.
- Vì sao nguồn này ảnh hưởng nhịp: trạng thái huỷ/hoàn phải **đứng yên và đọc được ngay**; vì vậy `#b6/#b12` chỉ có note/tint, không có entrance hào nhoáng.

### 2. Luma — visibility và invite-only (ngoài)

- Nhóm nguồn: **Luma** trong mục `event`; đây là trang help visibility, không phải event page được liệt kê.
- URL: https://help.luma.com/p/setting-your-event-visibility
- Ngày đọc: **2026-11-30**, HTTP **200**.
- Học: visibility là **lớp riêng** (Public / Private / Member-Only); private = unlisted, chỉ người có link đăng ký; member-only ẩn với non-member nhưng direct link vẫn mở. Điều kiện truy cập được giải thích tách khỏi trạng thái bán.
- **Đã đổi trong states:** `#b10` đặt chip `Riêng tư · theo lời mời` và card điều kiện **trước** CTA; note chỉ settle 220 ms, không có animation nào che điều kiện. Nội dung điều kiện lấy từ Help banbe, không từ Luma.
- Bỏ: cơ chế link/visibility của Luma; banbe chỉ có enum `public · invite` và chưa có màn quản lý lời mời.

### 3. Trong nhà — archive motion v2.3 + Ticket A (trong)

- Tệp: `docs/prototypes/archive/homescreen-event-detail-motion-v2-3.html`, `docs/prototypes/archive/banbe_ticket_A_whatsnext_v2.html` — đọc **2026-11-30**.
- Học/giữ: ảnh lớn + tên serif + con dấu ngày; tờ vé giấy có stamp, đường bấm, QR, dải what’s next; `heroIn` 1400 ms/scale 1.07 và `dbar` 460 ms.
- **Đã đổi trong states:** giữ **ý** hero settle và paper bar nhưng rút hero còn **380 ms/clip 5%**, bar còn **160/280 ms**, vì CTA phải xong trước hero. Giữ ý QR lock; rút sheet còn **180 ms**, bỏ blur để QR vẫn đọc được. Không copy pixel, không chuyển động cũ.

### 4. Trong nhà — V3 + code đang chạy (trong, chỉ đọc)

- `docs/prototypes/day-03-states_V3/event/` — copy **2026-11-30**; giữ nguyên 17 state, URL, type/spacing/icon/dock, không dựng lại V1/V2.
- `src/screens/EventDetail.jsx`, `Reserve.jsx`, `Confirmed.jsx`; `src/lib/reserveBar.js`, `ticketStatus.js`; `supabase/migrations/20260906000001_001_core_schema.sql`, `20260913000026_026_payment_state_machine.sql` — đọc **2026-11-30**, không sửa dòng nào.
- Học/giữ: đúng bộ trạng thái, đúng câu bar, đúng `ticketCase`/`qr`, đúng copy hoàn tiền/hết hạn/kết thúc, đúng quyền xem của khách, đúng chip invite, đúng `hold_seats` 30 phút.

## Đối chiếu mission

| Yêu cầu | Ở đâu trong bản này |
| --- | --- |
| Copy `day-03-states_V3/event/` sang day-04, giữ 17 state | “17 bước”; `data-steps="17"`; `TOTAL_STEPS = 17`; không thêm state |
| Chốt nhịp hero, stub, reserve bar, QR | “Nhịp: CTA trước hero…”; `motion.css`; `motion.md` |
| CTA trước khi hero xong | đo 160/280 ms < 380 ms; CTA opacity 1 từ khung đầu |
| State 14–17 tĩnh, không animate số | `.bankflow` 0 ms; đo `animation-name: none` |
| Reduce Motion: bản tĩnh vẫn đủ | block `@media`; 69 frame chụp reduce; QR vẫn mở/focus |
| Một sự kiện thật, 30 phút, QR mẫu | “Một sự kiện thật”; `HOLD_MS`; watermark/mã/nhãn `MẪU` |
| 2 nguồn ngoài, URL + ngày | “Nguồn” 1–2, đọc 2026-11-30 |
| Ít nhất 1 link sang cụm khác | “Liên kết cụm”: 5 link local 200 |
| Nộp index/notes/frames/overview/capture | “Tệp” và “Đã kiểm” |
| Không sửa src/ios/migration, không deploy | “Đã kiểm”: `git status` rỗng; không deploy/commit |

## Đã kiểm

| Hạng mục | Cách kiểm | Kết quả |
| --- | --- | --- |
| 17 state × 4 khung | Playwright Chromium, `?embed=1&step=N&capture=1`, 390×844 / 834×1194 / 1194×834 / 1440×900 | **68/68 render**; 0 console error; 0 page error; 0 request failed; 0 local 4xx |
| Trạng thái theo bước | Assert `data-state`, `data-role`, `data-view`, note, seat, bar, status, countdown, QR live/lock/void/past, mã `-MẪU`, bank title | **Pass** cả 4 khung |
| Tràn ngang | `documentElement.scrollWidth - innerWidth` và `.ev-screen.scrollWidth - clientWidth` | **0** ở 68 lượt |
| 17 nút state bar | Bấm từng nút ở 1440, đọc `#bN` + `aria-current` | **17/17** đúng |
| Deep link / Back | Mở `#b12`, bấm Back → `state=cancelled`, `view=detail`, note “Hoàn tiền 100%” | **Pass** |
| Làm lại | Từ `#b4`, bấm `Làm lại` | Về `#b1`, caption “1 · Còn vé”, `sessionStorage` key `bb:event:*` **rỗng** (đã sửa lỗi ghi lại default) |
| Khách | `#b9`, bấm CTA đáy → lời nhắc; Esc đóng | **Pass** |
| Hết hạn → giữ lại | `#b8`, bấm “Giữ lại chỗ” ở 390 (ticket-actions) và 834/1440 (sidecard) | **Pass** → view `reserve`, “Giữ 1 chỗ · 30 phút” |
| CTA trước hero | Đọc `--m-in`, animation duration; 390/834 bar 160 ms; 1194/1440 stub 280 ms; hero 380 ms | **Pass**; CTA visible/opacity 1 ở entry |
| Phản hồi bấm | Computed transition của CTA/chip/nút | **110 ms** transform; màu max **120 ms** |
| Chuyển màn | Computed `--m-view` và animation `.flow-scroll`/`.ticket-scroll` | **320 ms** |
| QR reveal | Mở sheet ở `#b3`; đo handler, focus, SVG, animation | **2,4 ms**; close focused; SVG có; `evSheetIn` **0.18 s**; card opacity 1 |
| State 14–17 tĩnh | `animation-name` của `.bankflow`, `.bank-main`, `.bank-rows`, hàng, nút | **`none`** cả bốn state |
| Reduce Motion | Context `reducedMotion: 'reduce'`; hero/stub/bar/title/section/CTA/QR | **animation none**, section opacity 1, CTA opacity 1, QR opacity 1 + focus |
| Parallax | `scrollTop 260`; đọc transform + overflow | `matrix(1.03, 0, 0, 1.03, 0, 24)`; overflow **0** |
| 5 link cụm | GET 5 file local | **200** cả 5; stage không fallback |
| Ảnh | 69 file; `sips` dimensions; md5 | **69/69**; 68 frame đúng 4 kích thước; overview **1440×900**; **0 md5 trùng** |
| `capture.md` ↔ đĩa | 69 dòng event; kiểm từng file | **69/69** tồn tại; đủ 17×4 + overview; ngày **2026-11-30** |
| JS | `node --check screen.js` | **Pass** |
| `src / ios / supabase / migrations` | `git status --porcelain -- src ios supabase migrations` | **Rỗng**; không deploy/commit |
| Mắt | Đã xem `01-390`, `03-390`, `04-390`, `08-390`, `14-390`, `15-390`, `01-834`, `01-1440`, overview, QR sheet final | Không thấy tràn/chữ cắt ở các frame đã xem; **không rà 69 ảnh** |

**Lỗi đã bắt và sửa trong lượt này:**
- V3 ghi notes là watermark `MẪU` và mã `-MẪU`, nhưng markup thật chỉ có `QR` và mã không hậu tố. Đã sửa ở day-4: watermark `MẪU`, mã `BCH-7K4Q-MẪU`, note/chân vé/sheet đều ghi mẫu.
- `Làm lại` để lại key `bb:event:v2:state` vì `render(1)` ghi default trở lại. Đã thêm `isDefaultState()` để `save()` xoá key khi state đúng default; kiểm lại key rỗng.
- QR sheet ban đầu fade từ opacity 0.88 và dịch 18 px, làm lộ chữ phía sau và cắt 4 px ở đáy trong frame đầu. Đã bỏ fade, dịch còn 8 px; card opacity 1, đóng được focus ngay.

## Chưa kiểm

- **Chưa chạy trên iPhone/iPad/Safari thật**: mới Chromium headless ở 4 viewport; chưa kiểm touch, safe-area, scroll momentum, bàn phím ảo, font fallback.
- **Chưa test VoiceOver/screen reader**, tương phản từng cặp màu, dark mode (màn không có dark mode), zoom 200%, `prefers-reduced-transparency`.
- **Chưa quét lại toàn bộ 44 px/focus cho 17 state** sau khi copy; bản này giữ nguyên kích thước V3. CTA/QR/nút chính đã kiểm, chưa đo từng chip/nút phụ.
- **Chưa nối backend**: hold là `sessionStorage`; không gọi `hold_seats`; không chuyển khoản, không thu tiền, không tạo vé; QR là SVG mẫu, không quét; nút xác nhận/theo dõi là mô phỏng.
- **30 phút hết hạn kiểm bằng seed**, không chờ thật; giờ xác nhận là mẫu, không phải giờ host xác nhận thật.
- **Invite-only chưa kiểm với backend**: tài khoản Minh Anh được mời là kịch bản; không kiểm danh sách mời, không kiểm người không được mời (app không cho họ xem).
- **Host chưa kiểm khi đăng nhập thật**: link mở cụm Host day-4; chưa kiểm quyền/không quyền của tài khoản.
- **Không có waitlist thật**: chỉ chat; chưa kiểm hành vi khi host trả lời.
- **Dữ liệu là ảnh chụp 27.11.2026**; sự kiện đã qua ngày 28.11 nên “còn vé” chỉ là snapshot lịch sử. Nếu production đổi giá/ngày/chỗ, frame không còn khớp.
- **Các cụm day-4 khác do lượt khác dựng**: link 200 tại thời điểm kiểm, chưa kiểm toàn bộ state của họ; fallback `app thật` có wiring nhưng không được kích hoạt vì cả 5 file local đều 200.
- **Eventbrite đọc qua excerpt**, không mở bằng browser thật trong lượt này; trang chặn `curl` 403. Luma 200.
- **Không dùng `rig/` Remotion cho Event**: rig dành cho Onboarding; timing Event đo trực tiếp trong Chromium, chưa render MP4.
- **Chưa đo frame budget/CPU thấp**, chưa test 60 Hz vs 120 Hz; timing là thời lượng CSS, không phải cam kết về jank.

## Tệp

```
docs/prototypes/day-04-motion/event/
  index.html          # copy V3 + crumb day-4 + motion.css + QR sample labels + link cụm day-4
  motion.css          # lớp nhịp: entrance, view, press, QR, bank static, reduce-motion
  screen.css          # copy nguyên V3, không sửa số đo
  screen.js           # copy V3 + link cụm day-4 + mã -MẪU + isDefaultState() cho Làm lại
  notes.md            # file này
  photos/             # ảnh thật của bunchay, copy từ V3
docs/prototypes/day-04-motion/shared/   # copy V3: fixture/icons/dock/v2
docs/prototypes/day-04-motion/frames/
  event-01-390.png … event-17-1440.png  # 68 frame, reduced-motion
  event-overview-1440.png               # 1440×900, đủ 17 nút state
  capture.md                            # 69 dòng event, URL 4395, ngày 2026-11-30
docs/prototypes/day-04-motion/motion.md # bảng nhịp + đo
```

Không sửa `src/`, `ios/`, `supabase/`, migration; không deploy; không commit/push.
