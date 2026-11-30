# Cụm 4/5 · Của tôi — Ngày 4/8: nhịp trên chín trạng thái V3

Bản ngày 4 = **copy nguyên** `day-03-states_V3/me/` sang `day-04-motion/me/` (STANDARD §1, ngày N copy cụm
ngày N−1, không dựng lại). Chín trạng thái, URL `#b1…#b9`, kiểu chữ, khoảng cách, icon, dock/rail và mọi chuỗi
thật **giữ nguyên từng chữ**. Việc của hôm nay chỉ là **nhịp**: mở thread, Back, đổi tab, đổi tuần — và bản
tĩnh khi bật Reduce Motion.

Không thêm màn, không thêm state, không đổi bố cục. Tệp dùng chung `../shared/` (dock, v2, fixture, icons)
được copy từ V3 vì `day-04-motion/` chưa có thư mục đó; nội dung y hệt.

## 0. Câu trả lời của owner

- `docs/prototypes/decisions/day-04.json` có khoá **`me-motion` = `slide`** — nhãn *“Trượt ngang 300 ms”*,
  trả lời lúc `2026-11-30T22:53:48+07:00`. Bản dựng làm đúng lựa chọn đó: chuyển chỗ thật (mở thread, Back)
  trượt ngang, **300 ms** khi đi tới và **260 ms** khi lùi.
- **Không hỏi câu mới.** Hôm nay không đổi bố cục, không đổi state, nên không có câu nào cần hỏi; câu
  `me-motion` đã có trên bảng Glance.
- Hai câu cũ vẫn hiệu lực: `me-base` = `"both"` (`decisions/day-01.json`), `me-shell` = `"split"`
  (`decisions/day-02.json`). Ngày 4 không mở lại câu nào.

## 1. Chín trạng thái (giữ nguyên V3)

| Bước | Màn | Dữ liệu | Loại | Nguồn (chuỗi / luật) | Chỗ ghi “chưa có” |
| --- | --- | --- | --- | --- | --- |
| `#b1` | Lịch · trống | 0 đã lưu, 0 vé; ngày 28.11 | trạng thái trống | `Schedule.jsx` — EmptyState `freeDay`: “Ngày này còn trống!”, “Chưa có kế hoạch nào. Tìm một buổi vui để gặp người mới nhé.”, CTA “Khám phá sự kiện ngày này” | sổ trạng thái ghi 0 cho cả bảy dòng |
| `#b2` | Lịch · dữ liệu thật | `bunchay` 28.11 18:30 + `phimcu` 02.12 17:00 | bản ghi thật | nhãn nguồn “Đã lưu” = `sourceLabel()` (`schedulePresentation.js`); favorites đọc từ server (note 99) | vé / giữ chỗ / chờ xác nhận / hết hạn / huỷ / hết chỗ đều **0** |
| `#b3` | Hộp thư · trống | 0 thread, 0 thông báo | trạng thái trống | `Inbox.jsx`: “Chưa có cuộc trò chuyện nào”, “Nhắn cho người tổ chức từ trang sự kiện…”, nút “Tìm sự kiện”; tab Thông báo: “Chưa có thông báo nào.” | không badge, không số: nút lọc chưa đọc **không hiện** khi đếm bằng 0 |
| `#b4` | Hộp thư · danh sách thật | `bunchay` (đã đọc) + `maydo` (chưa đọc, 09:41) | 2 bản ghi thật | 2 thread của host Nhà Chung; lời chào là `events.chat_greeting` | “Chưa chọn cuộc trò chuyện nào” ở tờ phải (834+) |
| `#b5` | Một thread | thread `maydo` | bản ghi thật | câu đầu = `chat_greeting` của `maydo`; hai câu sau là tin minh hoạ, ghi ngay dưới thread | “Vé: Chưa có” trong cột sự kiện |
| `#b6` | Thread đã xoá | còn `maydo`; `bunchay` đã xoá với bạn | trạng thái thật của app | hộp xác nhận `deleteThreadForMe` (`Inbox.jsx`): “Chỉ xoá với bạn. Người kia vẫn giữ cuộc trò chuyện…” + “Đã lưu trữ” trống: “Chưa có cuộc trò chuyện nào được lưu trữ.” | **màn “đã xoá”**: chưa có · **hoàn tác**: chưa có |
| `#b7` | Tài khoản · thiếu ảnh/tên | fixture `Trung`: không avatar, email, SĐT, handle | dữ liệu thiếu | `Account.jsx`: chữ lồng từ tên; organizer chưa đặt tên → “Chưa đặt tên”; `profileName` rơi về email rồi “Bạn” | ảnh đại diện · handle · email · số điện thoại: **chưa có** |
| `#b8` | Khách | không có dữ liệu cá nhân | trạng thái thật của app | `guestAccess.js` `promptCopy('account')`; `Welcome.jsx` (headline + 3 CTA); dòng Tài khoản khách: “Đăng nhập để lưu sự kiện và nhắn tin” | vé · hộp thư · lịch · hồ sơ: **chưa có** |
| `#b9` | Host | 0 sự kiện, 0 đội, 0 khoản | trạng thái thật (trống) | `Account.jsx` tab Tổ chức: “Chế độ tổ chức”, `hostTiles`, “Hoàn tất hồ sơ tổ chức” | sự kiện · báo cáo: **chưa có**; badge: **không có** |

## 2. Trạng thái xấu: cái gì có thật, cái gì không (giữ nguyên V3)

| Trạng thái | App thật làm gì (đọc code, không sửa) | Bộ dữ liệu này | Màn nói gì |
| --- | --- | --- | --- |
| Trống | `Schedule.jsx` có EmptyState riêng cho “Lịch của tôi” và “Khám phá”; `Inbox.jsx` có EmptyState + một dòng cho kho lưu trữ | tài khoản mới: 0 | b1, b3: đúng chuỗi thật + một lối ra thật |
| Giữ chỗ hết hạn | **không phải kế hoạch**: `bookingSource()` trả `null` khi `hold_expires_at` đã qua (`schedulePresentation.js:37`) | 0 giữ chỗ | sổ ghi “0 · không lên lịch”, kèm luật |
| Sự kiện đã huỷ | rời agenda: `buildSchedule` bỏ `e.cancelled` (`schedulePresentation.js:61`) | 0 buổi bị huỷ | sổ ghi “0 · rời lịch”; **không vẽ** thẻ huỷ |
| Hết vé | không xoá buổi đã lưu; chỉ buổi khám phá bị lọc (`!e.soldOut`) | 4 buổi đều còn chỗ (10/10, 30/30, 120/120, 6/6) | sổ ghi “0 · vẫn hiện, không phải vé” |
| Kế hoạch chưa có giờ | đếm riêng, không tự biến mất (`:64`) | 0 | ghi trong sổ |
| Thread đã xoá | `deleteThreadForMe` chỉ ẩn với bạn; hiện lại nếu host nhắn | không có thread `deleted_at` | b6 dùng hộp xác nhận thật + nói rõ màn “đã xoá”/hoàn tác chưa có |
| Khách | `GUEST_BROWSE_SCREENS` = home, mapExplore, event, search, browse | — | b8: lời chào + prompt thật; “Để sau” vẫn xem tiếp |
| Host chưa có gì | tab Tổ chức + `hostTiles`; organizer → “Chưa đặt tên”; badge chỉ khi có mục | 0 | b9: bốn ô, hai ô “chưa có”, không badge |

## 3. Ba màn, một ngữ pháp — và Back

Không thêm màu, font hay điều hướng. Back vẫn trả đúng chỗ vừa rời, và từ ngày 4 nó **lùi bằng chuyển động
ngược chiều** với lúc đi tới (xem §4), không phải một cú nhảy.

| Từ | Bấm gì | 390 | 834 / 1194 / 1440 | Back về đâu |
| --- | --- | --- | --- | --- |
| Hộp thư (b4) | một dòng | đẩy thread (b5), trượt vào từ phải 300 ms | danh sách ở nguyên, tờ đổi (fade 180 ms) | 390: `‹ Hộp thư` → **b4**, trượt về từ trái 260 ms, focus `thread:maydo`, dòng `aria-pressed="true"`. 834+: Back chi tiết ẩn |
| Tài khoản (b7) | “Tùy chọn thông báo” | đẩy bảng công tắc 300 ms | danh sách ở nguyên, tờ đổi | 390: `‹ Tài khoản` → focus `prefs`, scroll của danh sách về đúng chỗ cũ |
| Cả ba màn | rail (834+) / dock (390) | đổi màn, trượt 300 ms | đổi màn | `‹` + **tên màn vừa rời**; Back lùi 260 ms, về b1 thì không còn Back |
| Bất kỳ | `Esc` | = Back | = Back | bấm thật ở b5: về **b4**, dòng `maydo` `aria-pressed="true"` |

## 4. Nhịp — bốn chuyển động, bốn con số

### 4.1 Bảng thời gian (đo trên bản đang nộp, Chromium)

| Việc | Chuyển động | Thời lượng | Easing | Ghi chú |
| --- | --- | --- | --- | --- |
| Vào màn lần đầu | mờ dần + nhích lên 10 px | **240 ms** | `cubic-bezier(.2,0,0,1)` | dưới 400 ms “vào màn” của Material, không chặn đọc |
| Chuyển state (thanh 9 bước) | mờ + nhích 6 px | **180 ms** | như trên | đổi state là đổi nội dung, không phải đổi chỗ |
| Đổi tab (Tin nhắn/Thông báo, Tổ chức/Cá nhân) | chỉ mờ dần | **180 ms** | `ease-out` | không trượt: cùng một chỗ, chỉ đổi tờ |
| Đổi tuần (‹ ›, “Hôm nay”, chọn ngày) | trượt 14 px theo chiều thời gian | **220 ms** | `cubic-bezier(.2,0,0,1)` | tuần sau vào từ phải, tuần trước từ trái |
| **Mở thread / mở cài đặt / đổi màn** | **trượt ngang 30 px + mờ** | **300 ms** | `cubic-bezier(.2,0,0,1)` | đúng lựa chọn `me-motion = slide` của owner |
| **Back** | trượt ngược 24 px | **260 ms** | như trên | lùi nhanh hơn vì đích đã biết |
| Phản hồi bấm (mọi nút, dòng, chip) | `scale(.985)` | **90 ms** | `ease` | dưới 150 ms, thấy trước khi bấm tiếp |
| Gửi tin, bật/tắt công tắc, “Đã lưu” | không chuyển màn; chỉ dòng flash 1 câu | — | — | thông tin trả lời tại chỗ, không dựng màn mới |

Không cử động nào dài quá **300 ms**; không cử động nào giữ con trỏ: nội dung mới nhận bấm ngay từ frame đầu
(đã bấm Back giữa lúc đang trượt tới — vẫn về đúng b4).

### 4.2 Vì sao từng số

- **Vào màn 240 ms, không phải 400 ms**: Material 3 dành 400 ms cho “enter the screen” của một màn lớn; ở đây
  khung chỉ 390–1440 px và nội dung đã có sẵn, nên lấy giữa khoảng Material (300 ms) và phản hồi (100 ms) —
  đủ thấy hướng, không bắt chờ.
- **Lùi 260 ms < tới 300 ms**: Material nói rõ transition đóng/dismiss dùng thời lượng ngắn hơn vì “cần ít chú ý
  hơn việc tiếp theo của người dùng” (drawer mở 250 ms, đóng 200 ms).
- **Tab 180 ms**: NN/g xếp “simple feedback” quanh 100 ms và “thay đổi màn lớn” 200–300 ms; đổi tab không đổi
  chỗ nên nằm giữa hai mốc đó.
- **Tuần 220 ms**: dải ngày là một vật thể chạy ngang, hướng phải nói chiều thời gian — 220 ms đủ để mắt bắt
  hướng, ngắn hơn “đổi màn” vì chỉ một dải chuyển.
- **Bấm 90 ms**: NN/g: phản hồi đơn giản ~100 ms thì “cảm giác tức thì”; dưới ngưỡng đó vẫn thấy.
- **Không dùng hiệu ứng cho thứ không đổi chỗ**: mở/đóng hộp xác nhận, flash “Đã lưu”, công tắc — chúng trả lời
  bằng chữ và trạng thái, thêm trượt sẽ làm chậm việc đọc.

### 4.3 Không nhảy scroll

- Mỗi chỗ đứng có một khoá: `bước : view : tuần` (Lịch) hoặc `bước : view : thread` (Hộp thư). `paint()` nhớ
  `scrollTop` của `.me-scroll`, `.me-index`, `.me-pane` trước khi thay DOM và trả lại đúng khoá đó.
- **Cùng chỗ** (đổi tab, đổi ngày trong tuần, bật công tắc, gửi tin): giữ nguyên scroll đang có.
- **Chỗ khác** (mở thread, mở cài đặt, Back): lấy scroll đã nhớ của chỗ đó; chưa từng tới thì bắt đầu ở đầu.
  Sang tuần mới: ở đầu; quay lại tuần cũ: đúng chỗ cũ (đo: 120 → tuần sau 0 → quay lại **120**).
- **Không neo scroll**: `overflow-anchor: none` trên ba vùng cuộn. Trình duyệt mặc định “neo” vào phần tử cũ khi
  DOM bị thay — chính là cú nhảy khi đổi tuần; tắt neo rồi tự trả scroll.
- **Không cuộn trang stage**: bỏ `scrollIntoView` khi trả focus (chỉ `focus({preventScroll:true})`), nên
  `window.scrollY` vẫn **0** sau khi mở thread và sau khi Back ở cả bốn khung.

### 4.4 Reduce Motion — bản tĩnh

`@media (prefers-reduced-motion: reduce)` tắt **toàn bộ** keyframe của cụm và transition của nút; nội dung,
state, focus và scroll giữ nguyên. Đo bằng context `reducedMotion: 'reduce'`: `animation-name` = `none` ở cả
9 trạng thái, mở thread ra đúng b5 ngay, Back về b4 đúng dòng, scroll danh sách về **160 px** như trước khi mở.
Ảnh nộp được chụp trong chế độ này (`capture-stage.mjs` đặt `reducedMotion: 'reduce'`), nên mọi frame là bản
tĩnh thật, không phải một khoảnh khắc giữa animation.

## 5. Bốn khung

| Khung | Bố cục (không đổi từ V3) | Số đo |
| --- | --- | --- |
| 390×844 | một cột; mục lục rồi tờ đọc; dock 3 đích + 2 lối ra | shell **844**; trượt 30 px bị `.me-shell` cắt, không tràn ngang (0 px) |
| 834×1194 | rail 76 px + mục lục 320 px + tờ đọc + cột phụ xuống dưới | shell **1194**; Back chi tiết ẩn |
| 1194×834 | rail có nhãn + 320 px + tờ + cột phụ 204 px | shell **834**; `.me-index`/`.me-pane` cuộn riêng, nhớ scroll từng vùng |
| 1440×900 | rail 212 px + 336 px + cột đọc + aside 262 px | shell **900**; cột đọc không bị kéo rộng |

## 6. Dữ liệu thật

Đối chiếu production **2026-11-27** (ghi trong `day-01-baseline/onboarding/notes.md`); giá/khu vực/sức chứa/câu
chào từ `supabase/drafts/v23-testdata/group-f-events.json`. Đồng hồ đóng băng ở “12:00 · T7 28.11” để lặp lại.

| id | Tên | Ngày · giờ (GMT+7) | Khu vực | Giá | Chỗ | Trong cụm |
| --- | --- | --- | --- | --- | --- | --- |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11.2026 · 18:30 | Quận 10 | 380.000₫ | 10 | đã lưu (b2), card ngày, thread đã xoá (b6) |
| `phimcu` | Phim Cũ, Ảnh Mới | T4 02.12.2026 · 17:00 | Quận 5 | 90.000₫ | 30 | đã lưu (b2), aside tuần |
| `chophien` | Chợ Phiên Sân Thượng | T7 28.11.2026 · 16:00 | Quận 1 | Miễn phí | 120 | lối ra của b1 |
| `maydo` | Một Buổi May Đo | T5 03.12.2026 · 15:00 | Bình Thạnh | 650.000₫ | 6 | thread chưa đọc (b4), thread mở (b5) |

Host cả bốn: **Nhà Chung** (`org_a96236c5`). Tài khoản: fixture **“Trung”** — không avatar/email/SĐT/handle;
2 đã lưu, 2 hội thoại, 0 vé, 0 thông báo. Organizer chưa đặt tên → chữ lồng “CĐ”, tên rơi về “Chưa đặt tên”.

## 7. Nguồn

### 7.1 Material Design 3 — Easing and duration (ngoài, đọc 2026-11-30)

- URL: https://m3.material.io/styles/motion/easing-and-duration
- Học: bảng cặp easing/thời lượng mặc định — *emphasized decelerate 400 ms* cho “enter the screen”,
  *emphasized accelerate 200 ms* cho “exit the screen”, *standard 300 ms* cho chuyển động bắt đầu và kết thúc
  trên màn; easing chuẩn `cubic-bezier(0.2, 0, 0, 1)`; transition đóng/dismiss ngắn hơn transition mở.
- Giữ: đúng curve `cubic-bezier(.2,0,0,1)` cho mọi trượt; lùi (pop) **ngắn hơn** đi tới.
- Bỏ: 400/500 ms của “emphasized” — quá dài cho một khung 390 px, và cảm giác “chờ” đúng là thứ ngày 4 muốn
  tránh.

### 7.2 NN/g — Executing UX Animations: Duration and Motion Characteristics (ngoài, đọc 2026-11-30)

- URL: https://www.nngroup.com/articles/animation-duration/
- Học: phần lớn animation nên nằm trong **100–500 ms**; phản hồi đơn giản (checkbox, công tắc) khoảng **100 ms**;
  thay đổi màn lớn **200–300 ms**; từ **500 ms** trở lên bắt đầu thành “drag”; nên chọn thời lượng ngắn nhất mà
  không giật.
- Giữ: 90 ms cho phản hồi bấm; 180–300 ms cho mọi chuyển màn; không có cử động nào ≥ 500 ms.
- Bỏ: các animation trang trí (parallax, blur) — không giúp hiểu chỗ vừa tới.

### 7.3 Trong nhà (đọc lại 2026-11-30)

- `day-03-states_V3/me/notes.md` + `day-03-states_V3/README.md`: chuẩn type/spacing/icon/dock, chín state,
  luật `schedulePresentation.js`, chỗ nào ghi “chưa có”. Ngày 4 **không** đổi câu nào của V3.
- `rig/README.md` + `RESEARCH-video-repos.md`: luật “một ý mỗi shot”, “caption giữ ≥ 1,5 s”, “không hiệu ứng vì
  hiệu ứng”, `scale` tối đa ~1,08. Rig là của cụm onboarding (Remotion, ảnh thật); cụm Của tôi chốt nhịp bằng
  số đo trong trình duyệt, không dựng video.
- `docs/prototypes/schedule-stages_v5.html`, `archive/schedule-options-v1.html`: nhịp tuần in + cột giờ chạy liền
  (không copy pixel).
- `src/screens/{Schedule,Inbox,Chat,Account,Welcome}.jsx`, `src/lib/{schedulePresentation,guestAccess}.js` —
  **chỉ đọc**, không sửa.

Ghi chú trung thực: `https://lu.ma/home` vẫn là tường đăng nhập nên **không** được tính là nguồn đã đọc.

## 8. Tệp nộp

| Tệp | Trạng thái trên đĩa (2026-11-30) |
| --- | --- |
| `day-04-motion/me/index.html` | crumb “Ngày 4/8 · Cụm 4/5 · Của tôi · nhịp”, `data-steps="9"`, thanh 9 state, 5 link cụm |
| `day-04-motion/me/screen.css` | CSS V3 + khối “NGÀY 4 · NHỊP” (7 keyframe, 90 ms phản hồi, `overflow-anchor: none`, khối reduce) |
| `day-04-motion/me/screen.js` | V3 + `scrollMemo`/`scrollKey()`, `playMotion()`, `motionForDay()`, `paint({motion})`, bỏ `scrollIntoView` |
| `day-04-motion/me/notes.md` | tệp này |
| `day-04-motion/me/research/sources.md` | 3 nguồn của ngày 4 (2 ngoài + 1 trong), URL + ngày |
| `day-04-motion/frames/me-01…09-{390,834,1194,1440}.png` | **36 ảnh**, đúng 390×844 · 834×1194 · 1194×834 · 1440×900 |
| `day-04-motion/frames/me-overview-1440.png` | **1440×900**, stage + 4 khung ở `#b1` |
| `day-04-motion/frames/capture.md` | đúng **một** mục `## me — 2026-11-30`, 37 dòng |

`frames/` dùng chung cho 5 cụm: lượt này chỉ ghi `me-*` và mục `## me —`; mục `## discover —` của cụm khác còn
nguyên.

## 9. Đã kiểm (2026-11-30, đo trên chính bản đã nộp)

- **36 lượt tải** (9 trạng thái × 4 khung, mỗi lượt bấm đúng nút khung): **0 lỗi console, 0 `pageerror`,
  0 phản hồi HTTP ≥ 400**, tràn ngang **0 px** ở `documentElement` và `.bb-screen` (kể cả lúc đang trượt),
  chiều cao shell đúng **844 / 1194 / 834 / 900**, thanh trạng thái đúng b1…b9.
- **Nhịp đo được**: mở thread `animation-name: me-push`, `300 ms`; Back `me-pop`, `260 ms`; state bar `me-state`,
  `180 ms`; tuần `me-week-next` / `me-week-prev`, `220 ms`; tab `me-tab`, `180 ms`. Bấm Back **giữa** lúc đang
  trượt tới: vẫn về b4, chạy `me-pop` — animation không chặn bấm.
- **Không nhảy scroll**: danh sách tài khoản 390 cuộn **200 px** → mở “Tùy chọn thông báo” → Back → **200 px**,
  focus `prefs`; đổi tuần khi đang ở **120 px** → tuần mới ở **0** → quay lại **120 px**, đúng tuần cũ;
  `window.scrollY` = **0** sau mở thread và sau Back ở cả bốn khung.
- **Reduce Motion**: `animation-name: none` ở cả 9 trạng thái, mở/Back đúng chỗ, scroll **160 px** được giữ;
  0 lỗi console.
- **Liên kết**: 8 URL duy nhất trong màn + thanh cụm, tất cả **200** và **không** `href="#"`: `me/`, `discover/`,
  `event/`, `onboarding/`, `host/` (bản ngày 4 đều đã có trên đĩa) + 3 ảnh `photos/`. Bấm thật: b3 “Tìm sự kiện ↗”
  mở `day-04-motion/discover/index.html#b1`; b5 “Mở sự kiện ↗” mở `day-04-motion/event/index.html#b1`.
- **Làm lại** từ b7 → `#b1`, thanh trạng thái về “1 · Lịch trống”.
- **Không badge bịa**: b3 không nút đếm chưa đọc; b9 không phần tử badge, ba ô “chưa có” + luật; b6 “Đã lưu trữ”
  trống nói trống.
- **Ảnh nộp**: 36 frame + overview đúng kích thước (đọc header PNG), tệp nhỏ nhất > 20 KB, không tệp rỗng;
  cả 36 frame trùng **byte-for-byte** với lần render lại từ trang đang có (SHA-256, chép đè bằng bản mới).
  Overview chụp lại bằng viewport 1440×900 sau khi bấm “Cả 4”; 4 iframe `readyState=complete`; 0 lỗi HTTP.
- **Không sửa nguồn app**: `git status --porcelain -- src ios supabase migrations` rỗng.

### 9.1 Chưa kiểm

- **`↑↓` / `Enter`** trong danh sách: dùng chung logic focus nhưng chưa bấm từng phím; vòng `:focus-visible`
  chưa soi bằng mắt.
- **Thiết bị thật** (iPhone/iPad) và **Safari 16.2**: mới đo trong Chromium; chưa đo `will-change`/compositor
  trên máy thật.
- **VoiceOver**: có `aria-pressed`, `role="switch"`, `aria-live` cho flash nhưng chưa nghe thử.
- **320 px**, **dark mode**, **Reduce Motion bật bằng tay trong OS** (mới mô phỏng qua Playwright).
- **Luồng OAuth thật** và quay lại đúng màn sau đăng nhập; **tab Host trên app thật**; **một tài khoản thật có
  thread `deleted_at`**; **bàn phím ảo** che ô soạn tin; **`.ics`/Google Lịch** vẫn chỉ là câu xem trước.
- **Cảm giác nhịp bằng mắt trên máy thật**: các con số đo bằng computed style + attribute; chưa quay video để
  so cảm giác 300/260 ms.

## 10. Bẫy cho ngày 5

1. **`overflow-anchor`**: đừng bỏ dòng `overflow-anchor: none` — không có nó, đổi tuần/tab sẽ nhảy scroll dù
   `scrollMemo` đúng.
2. **`scrollIntoView` trong lúc trả focus** sẽ cuộn cả trang stage (đo được `window.scrollY = 75` ở 390). Chỉ
   `focus({ preventScroll: true })`; scroll của vùng cuộn do `scrollMemo` lo.
3. **Playwright `click` tự cuộn phần tử vào view** — khi đo scroll phải bấm bằng `element.click()` trong trang,
   nếu không sẽ đo nhầm cú cuộn của công cụ thành lỗi của app.
4. **`capture-stage.mjs` append** vào `capture.md`: chạy lại thì gom về **một** mục `me —` (chạy vào thư mục tạm
   rồi thay mục cũ), không `rm -rf frames/` vì cụm khác đang ghi cùng thư mục.
5. **Overview**: script chụp phần tử `[data-overview]` (1392×745); bản nộp dùng screenshot viewport **1440×900**
   sau khi bấm “Cả 4”.
6. **Motion phải là CSS, không thư viện** (STANDARD ngày 4) và **không đặt animation lên phần tử cuộn**: trượt
   `.me-main`, không trượt `.me-scroll`, nếu không sẽ sinh thanh cuộn phụ giữa animation.
7. **Khung 1194**: mở trang ở bề rộng ≥ 1100 px thì stage tự chọn 1440; muốn xem/đo 1194 phải bấm nút “1194”.
