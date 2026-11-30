# Cụm 4/5 · Của tôi — Ngày 3/8: trạng thái thật trên vỏ ngày 2

Bản ngày 3 = copy nguyên thư mục `day-02-shell/me/` rồi thêm **trạng thái**, đúng STANDARD §1 (ngày N > 1
copy cụm của ngày N−1). Vỏ ngày 2 **không đổi**: cùng rail nhóm, cùng dock chỉ ở 390, cùng header. Đo lại
ngày 2026-11-29: header vẫn **65 / 76,5 / 88,3 / 91,3 px** ở **cả chín trạng thái**, đúng bằng số của ngày 2.

Điều mới của hôm nay là một câu hỏi khác: **vỏ có đứng được khi dữ liệu xấu không?** Chín bước, mỗi bước một
trạng thái, mỗi trạng thái mang theo nguồn của nó. Không bước nào là một màn mới.

## 0. Câu trả lời của owner — và cái đang thiếu

- **`docs/prototypes/decisions/day-03.json` không có trên đĩa** lúc dựng và vẫn không có lúc nộp (kiểm
  2026-11-29, hai lần: đầu lượt và cuối lượt). Vì vậy
  **không có câu trả lời nào của ngày 3** để đối chiếu; tệp `questions/day-03.json` có câu `me-state` nhưng
  chưa được trả lời nên không có khoá trong `decisions`.
- **Không hỏi câu mới.** `me-state` đã nằm trên bảng Glance, và hôm nay **không đổi bố cục** (chỉ thêm trạng
  thái vào vỏ cũ), nên không có câu nào cần hỏi.
- Bản dựng chọn phương án **đầu tiên** của `me-state` — *“Một dòng + một hành động”* — và nói rõ ngay trên
  màn: hộp thư trống là một khối chữ + một lối ra, không vẽ hộp thư rỗng, không minh hoạ. Nếu owner chọn
  `illustration` hoặc `hide`, chỗ sửa là `inboxEmptyPane()` / `inlineEmptyInbox()` (một chỗ, không phải ba màn).
- Hai câu cũ vẫn hiệu lực: `me-base` = `"both"` (`decisions/day-01.json`), `me-shell` = `"split"`
  (`decisions/day-02.json`). Ngày 3 không mở lại câu nào.

## 1. Chín trạng thái

| Bước | Màn | Dữ liệu | Loại | Nguồn (chuỗi / luật) | Chỗ ghi “chưa có” |
| --- | --- | --- | --- | --- | --- |
| `#b1` | Lịch · trống | 0 đã lưu, 0 vé; ngày 28.11 | trạng thái trống | `Schedule.jsx` — EmptyState `freeDay`: “Ngày này còn trống!”, “Chưa có kế hoạch nào. Tìm một buổi vui để gặp người mới nhé.”, CTA “Khám phá sự kiện ngày này” | không có gì để bịa: sổ trạng thái ghi 0 cho cả bảy dòng |
| `#b2` | Lịch · dữ liệu thật | `bunchay` 28.11 18:30 + `phimcu` 02.12 17:00 | bản ghi thật | nhãn nguồn “Đã lưu” = `sourceLabel()` (`schedulePresentation.js`); favorites đọc từ server (note 99) | vé / giữ chỗ / chờ xác nhận / hết hạn / huỷ / hết chỗ đều **0** — vì dữ liệu thật không có |
| `#b3` | Hộp thư · trống | 0 thread, 0 thông báo | trạng thái trống | `Inbox.jsx`: “Chưa có cuộc trò chuyện nào”, “Nhắn cho người tổ chức từ trang sự kiện…”, nút “Tìm sự kiện” (goHome); tab Thông báo: “Chưa có thông báo nào.” | không badge, không số: nút lọc chưa đọc **không hiện** khi đếm bằng 0 |
| `#b4` | Hộp thư · danh sách thật | `bunchay` (đã đọc) + `maydo` (chưa đọc, 09:41) | 2 bản ghi thật | 2 thread của host Nhà Chung; lời chào là `events.chat_greeting` | “Chưa chọn cuộc trò chuyện nào” ở tờ phải (834+) |
| `#b5` | Một thread | thread `maydo` | bản ghi thật | câu đầu = `chat_greeting` của `maydo`; hai câu sau là tin minh hoạ, ghi ngay dưới thread | “Vé: Chưa có” trong cột sự kiện |
| `#b6` | Thread đã xoá | còn `maydo`; `bunchay` đã xoá với bạn | trạng thái thật của app | hộp xác nhận `deleteThreadForMe` (`Inbox.jsx`): “Chỉ xoá với bạn. Người kia vẫn giữ cuộc trò chuyện. Nếu họ nhắn lại cho bạn, cuộc trò chuyện sẽ hiện lại.” + “Đã lưu trữ” trống: “Chưa có cuộc trò chuyện nào được lưu trữ.” | **màn “đã xoá”**: chưa có · **hoàn tác**: chưa có |
| `#b7` | Tài khoản · thiếu ảnh/tên | fixture `Trung`: không avatar, email, SĐT, handle | dữ liệu thiếu | `Account.jsx`: chữ lồng từ tên; organizer chưa đặt tên → “Chưa đặt tên”; `profileName` rơi về email rồi “Bạn” | ảnh đại diện · handle · email · số điện thoại: **chưa có** |
| `#b8` | Khách | không có dữ liệu cá nhân | trạng thái thật của app | `guestAccess.js` `promptCopy('account')`; `Welcome.jsx` (headline + 3 CTA); dòng Tài khoản khách: “Đăng nhập để lưu sự kiện và nhắn tin” | vé · hộp thư · lịch · hồ sơ: **chưa có** |
| `#b9` | Host | 0 sự kiện, 0 đội, 0 khoản | trạng thái thật (trống) | `Account.jsx` tab Tổ chức: “Chế độ tổ chức”, `hostTiles` (Sự kiện / Nhận tiền / Đội ngũ / Báo cáo), “Hoàn tất hồ sơ tổ chức”; ActionCenter không hiện khi không có việc | sự kiện · báo cáo: **chưa có**; badge: **không có** |

Mỗi bước có một **ghi chú prototype** (viền đứt, chữ “Ghi chú prototype · trạng thái N/9”) ngay trên màn:
đó không phải UI của app, nó nói trạng thái này lấy từ đâu. Ở 390 ghi chú nằm trong thẻ trạng thái của cột
danh sách (cột đọc bị ẩn); từ 834 nó nằm ở đầu cột đọc.

## 2. Trạng thái xấu: cái gì có thật, cái gì không

| Trạng thái | App thật làm gì (đọc code, không sửa) | Bộ dữ liệu này | Màn ngày 3 nói gì |
| --- | --- | --- | --- |
| Trống | `Schedule.jsx` có EmptyState riêng cho “Lịch của tôi” và cho “Khám phá”; `Inbox.jsx` có EmptyState + một dòng cho kho lưu trữ | tài khoản mới: 0 | b1, b3: đúng chuỗi thật + một lối ra thật (đổi sang Khám phá cùng ngày / về tìm sự kiện) |
| Giữ chỗ hết hạn | **không phải kế hoạch**: `bookingSource()` trả `null` khi `hold_expires_at` đã qua (`schedulePresentation.js:37`) | 0 giữ chỗ | sổ trạng thái ghi “0 · không lên lịch”, kèm luật |
| Sự kiện đã huỷ | rời agenda: `buildSchedule` bỏ `e.cancelled` (`schedulePresentation.js:61`) | 0 buổi bị huỷ | sổ ghi “0 · rời lịch”; **không vẽ** một thẻ huỷ vì không có bản ghi nào để vẽ |
| Hết vé | không xoá buổi đã lưu; chỉ buổi **khám phá** bị lọc (`!e.soldOut`) — lưu ≠ vé | 4 buổi đều còn chỗ (10/10, 30/30, 120/120, 6/6) | sổ ghi “0 · vẫn hiện, không phải vé”; **không dán nhãn Hết chỗ lên buổi còn chỗ** |
| Kế hoạch chưa có giờ | được đếm riêng, không tự biến mất (`:64`) | 0 | ghi trong sổ; chưa có bản ghi để hiện |
| Thread đã xoá | `deleteThreadForMe` chỉ ẩn với bạn; host vẫn giữ; hiện lại nếu host nhắn | không có thread nào `deleted_at` trong dữ liệu | b6 dùng **hộp xác nhận thật** + nói rõ màn “đã xoá”/hoàn tác chưa có |
| Khách | `GUEST_BROWSE_SCREENS` = home, mapExplore, event, search, browse; Lịch/Hộp thư/Tài khoản đi qua prompt | — | b8: lời chào + prompt thật; “Để sau” vẫn xem tiếp |
| Host chưa có gì | tab Tổ chức + `hostTiles`; organizer chưa đặt tên rơi về “Chưa đặt tên”; badge chỉ khi có mục | 0 | b9: bốn ô, hai ô “chưa có”, không badge |

**Không có trạng thái nào được bịa.** Ba trạng thái “xấu” mà bộ dữ liệu không có (hết vé, huỷ, giữ chỗ hết
hạn) được ghi bằng **số 0 + luật của app**, không bằng một thẻ giả. Muốn thấy chúng thành hình thì cần một
bản ghi thật (một event `seats_remaining = 0`, một event `cancelled_at`, một booking `hold_expires_at` đã qua);
đó là việc của dữ liệu, không phải của prototype.

## 3. Ba màn, một ngữ pháp — và Back

Không thêm màu, không thêm font, không thêm điều hướng. Cả chín trạng thái dùng đúng: eyebrow in hoa + tiêu
đề serif; mục lục có gáy clay khi chọn; tờ đọc bên phải; **một** màu nhấn clay cho *bây giờ / chưa đọc / đang
chọn / đã lưu*; số `tabular-nums`; trống thì nói trống. Thứ duy nhất mới là **ghi chú trạng thái** (viền đứt)
và **sổ trạng thái** trong cột phụ — cả hai đều nói bằng chữ, không trang trí.

| Từ | Bấm gì | 390 | 834 / 1194 / 1440 | Back về đâu (đo 2026-11-29) |
| --- | --- | --- | --- | --- |
| Hộp thư (b4) | một dòng | đẩy thread (b5) | danh sách ở nguyên, tờ đổi | 390: `‹ Hộp thư` → **b4**, focus `.me-row[data-act="thread"][data-id="maydo"]`, dòng đó `aria-pressed="true"`. 834+: Back chi tiết ẩn (`display:none`) vì danh sách chưa rời |
| Thread đã xoá (b6) | — (là trạng thái, không phải tầng đẩy) | danh sách còn 1 dòng + thẻ “đã xoá” | danh sách + tờ giải thích + hộp xác nhận | không có Back riêng: b6 không rời khỏi danh sách, nên không có gì để trả |
| Tài khoản (b7) | “Tùy chọn thông báo” | đẩy bảng công tắc | danh sách ở nguyên, tờ đổi | 390: `‹ Tài khoản` → focus `.me-line[data-act="prefs"]`. 834+: không có Back chi tiết |
| Cả ba màn | rail (834+) / dock (390) | đổi màn | đổi màn | `‹` + **tên màn vừa rời**: Lịch → Hộp thư (`‹ Lịch`) → Tài khoản (`‹ Hộp thư`); Back lùi đúng từng bước, về b1 thì không còn Back |
| Bất kỳ | `Esc` | = Back | = Back | bấm thật ở b5: về **b4**, dòng `maydo` `aria-pressed="true"`. Nghe ở `document` nên Esc cũng chạy khi trang vừa mở, chưa focus gì (bản đầu chỉ nghe trong `.bb-screen` nên Esc câm) |

**Đổi so với ngày 2 (có lý do):** ở 390 ngày 2 chỉ hiện dấu `‹`, không có nhãn (CSS để `.me-back-label`
`display:none` dưới 834). Ngày 3 hiện **nhãn ở mọi khung**, vì câu hỏi của ngày là “Back có trả đúng chỗ
không” — một dấu `‹` trơ không nói được chỗ đó. Chiều rộng nút thành `auto`; mục tiêu chạm vẫn ≥ 44 px.

Cũng sửa một lỗi thật của ngày 2: công tắc đặt `aria-checked` trên **button** nhưng CSS tô màu cho
`.me-switch[aria-checked]`, nên mọi công tắc trông như đang tắt. Ngày 3 thêm
`[role="switch"][aria-checked="true"] .me-switch` — chế độ tổ chức ở b9 và bốn công tắc thông báo giờ đọc đúng.

**Cụm Host ngày 3 chưa có trên đĩa** (kiểm lúc nộp: `day-03-states/host/index.html` → 404). Vì vậy mọi lối
“Host” (thanh 5 cụm, dock/rail, thẻ b7/b9) **không trỏ vào trang không tồn tại**: chúng mở
`https://www.banbe.app/projects` và mang nhãn `app thật` (thanh cụm + link trong màn; dock/rail ghi trong
`title`/`aria-label` để không đổi nhịp thị giác). Nhờ vậy trang không còn một phản hồi 404 nào, đúng
STANDARD §1 “cụm đích chưa có thì rơi về app thật kèm nhãn `app thật`”.

## 4. Bốn khung

| Khung | Bố cục | Số đo (2026-11-29) |
| --- | --- | --- |
| 390×844 | một cột; mục lục rồi tờ đọc; dock 3 đích + 2 lối ra; thẻ trạng thái `data-only="narrow"` nằm trong cột danh sách | header **65 px**; dock cao 48 px/mục; không tràn ngang; shell cao đúng **844** |
| 834×1194 | rail icon 76 px + mục lục 320 px + tờ đọc; cột phụ xuống dưới tờ | header **76,5 px**; rail 3 đích + 2 lối ra (nhóm `[3,2]`); aside rộng **386 px**, 179–625 ký tự |
| 1194×834 | rail có nhãn 196 px + 320 px + tờ + cột phụ 204 px | header **88,3 px**; aside **204 px**, 179–625 ký tự |
| 1440×900 | rail 212 px + 336 px + cột đọc + aside 262 px | header **91,3 px**; aside **262 px**; cột đọc không bị kéo rộng |

Ở 390, ba cột không tồn tại nên **thẻ trạng thái hẹp** (`nằm trong mục lục`) giữ toàn bộ câu: b3 “Chưa có
cuộc trò chuyện nào” + nút, b6 “Đã xoá với bạn” + “chưa có”, b7 bảng thiếu, b8 lời chào + đăng nhập, b9
“chưa có sự kiện”. Từ 834 thẻ hẹp biến mất (`display:none`) và cột đọc nói cùng nội dung, đầy đủ hơn — một
nguồn, hai cách đặt, không phải hai bản màn.

## 5. Dữ liệu thật

Đối chiếu production ngày **2026-11-27** (ghi trong `day-01-baseline/onboarding/notes.md`); giá/khu vực/sức
chứa/câu chào từ `supabase/drafts/v23-testdata/group-f-events.json`. Ảnh stage chụp **2026-11-29**; đồng hồ
đóng băng ở “10:00 · T7 28.11” để lặp lại được.

| id | Tên | Ngày · giờ (GMT+7) | Khu vực | Giá | Chỗ | Trong cụm |
| --- | --- | --- | --- | --- | --- | --- |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11.2026 · 18:30 | Quận 10 | 380.000₫ | 10 | đã lưu (b2), card ngày, thread đã xoá (b6) |
| `phimcu` | Phim Cũ, Ảnh Mới | T4 02.12.2026 · 17:00 | Quận 5 | 90.000₫ | 30 | đã lưu (b2), aside tuần |
| `chophien` | Chợ Phiên Sân Thượng | T7 28.11.2026 · 16:00 | Quận 1 | Miễn phí | 120 | lối ra của b1: Khám phá cùng ngày |
| `maydo` | Một Buổi May Đo | T5 03.12.2026 · 15:00 | Bình Thạnh | 650.000₫ | 6 | thread chưa đọc (b4), thread mở (b5), dòng còn lại của b6 |

Host cả bốn: **Nhà Chung** (`org_a96236c5`). Tài khoản: fixture **“Trung”** của bộ golden — `name: "Trung"`,
không avatar/email/SĐT/handle; 2 đã lưu, 2 hội thoại, 0 vé, 0 thông báo. Host: organizer **chưa đặt tên** →
hai chữ đầu “CĐ”, tên rơi về “Chưa đặt tên” (đúng cách `Account.jsx` lấy chữ lồng và fallback).

## 6. Nguồn

### 6.1 Linear Inbox — ngoài, đọc 2026-11-29

- URL: https://linear.app/docs/inbox
- Học: Inbox chỉ chứa việc **cần chú ý**; điều hướng bằng `J/K` hoặc `↑/↓`, mở một mục thì danh sách ở
  nguyên; badge là thứ **cấu hình được** và chỉ có nghĩa khi có mục; **archive và snooze là hai chuyện khác
  nhau**, và không có archive cho thông báo (họ nói thẳng là chưa hỗ trợ).
- Giữ: không badge khi danh sách rỗng; chấm chưa đọc theo dòng; `↑↓`/Enter/Esc; **“Đã lưu trữ” là trạng thái
  riêng** với câu trống riêng (b6).
- Bỏ: snooze, tab Priority, hạn 2.000 thông báo, badge số trên tab.

### 6.2 Google Calendar Help — ngoài, đọc 2026-11-29

- URL: https://support.google.com/calendar/answer/2465776?hl=en (bài “Get started with Google Calendar”)
- Học: lịch là **khung ngày/tuần/tháng** tồn tại kể cả khi ngày đó không có gì; sự kiện được thêm **vào**
  khung, không phải khung được vẽ lại theo dữ liệu; có phím tắt và chế độ xem đổi được.
- Giữ: ngày trống vẫn là một ngày có tiêu đề và cột giờ (b1 giữ nguyên khung, không thay bằng minh hoạ); đổi
  Lịch của tôi / Khám phá tại chỗ; không con số trang trí.
- Bỏ: nhiều lịch, task, chia sẻ lịch.
- Ghi chú trung thực: đã thử mở https://lu.ma/home nhưng trang yêu cầu đăng nhập, nên **không** dùng Luma làm
  nguồn đã đọc trong ngày; nó chỉ còn là gợi ý trong `RESEARCH-SOURCES.md`.

### 6.3 Trong nhà — code đang chạy + schedule v5

- `src/screens/Schedule.jsx`, `Inbox.jsx`, `Chat.jsx`, `Account.jsx`, `Welcome.jsx`,
  `GuestPromptSheet.jsx`; `src/lib/schedulePresentation.js`, `src/lib/guestAccess.js` — **chỉ đọc**,
  đọc lại 2026-11-29.
- `docs/prototypes/schedule-stages_v5.html`, `docs/prototypes/archive/schedule-options-v1.html` — đọc lại
  2026-11-29, **không copy pixel**: giữ nhịp tuần in + cột giờ chạy liền của v5. Hai tệp này **không có câu
  trống nào** (grep “trống”/“Không có” không ra), nên mọi câu trống của bản dựng lấy từ code đang chạy, không
  phải từ prototype cũ.

## 7. Tệp nộp

| Tệp | Trạng thái trên đĩa (2026-11-29) |
| --- | --- |
| `day-03-states/me/index.html`, `screen.css`, `screen.js` | mở được qua server tĩnh; chỉ tham chiếu tệp tương đối; `photos/` 4 ảnh copy từ ngày 2 |
| `day-03-states/me/notes.md` | tệp này |
| `day-03-states/me/research/sources.md` | 3 nguồn của ngày 3 (2 ngoài + 1 trong), URL + ngày |
| `day-03-states/frames/me-01…09-{390,834,1194,1440}.png` | **36 ảnh**, đúng 390×844 · 834×1194 · 1194×834 · 1440×900 |
| `day-03-states/frames/me-overview-1440.png` | **1440×900**, cả stage + 4 khung ở `#b1`, có thanh chuyển trạng thái |
| `day-03-states/frames/capture.md` | đúng **một** mục `## me — 2026-11-29`, 37 dòng |

`frames/` là thư mục dùng chung của 5 cụm: lượt này chỉ ghi/xoá các tệp `me-*` và mục `## me — `, không đụng
ảnh của cụm khác (trong lúc chụp, cụm `event` cũng đang ghi `event-*` vào cùng thư mục).

## 8. Đã kiểm (2026-11-29, đo trên chính bản đã nộp)

- **9 trạng thái × 4 khung = 36 lượt tải**: không lỗi console, không `pageerror`, không phản hồi HTTP ≥ 400;
  `scrollWidth === clientWidth` ở `documentElement` và `.me-shell` (0 px cả 36 lượt); shell cao đúng
  844 / 1194 / 834 / 900.
- **Header không nhảy**: 65 / 76,5 / 88,3 / 91,3 px, **một giá trị cho cả chín trạng thái** ở mỗi khung.
- **Dock chỉ ở 390** (`dock=true`, `rail=false`); từ 834 rail hiện, **3 đích + 2 lối ra** (`[3,2]`) ở cả
  ba khung; dock 390 cũng đúng nhóm đó.
- **Không cột rỗng**: 834/1194/1440 mỗi trạng thái có aside hiển thị, **179–625 ký tự**, rộng
  386 / 204 / 262 px. 390 không có aside (đúng vỏ).
- **Mục tiêu chạm**: phần tử hiện trong màn ≥ 39 px (luật đặt 44 px; đo sau khi trừ viền/scale không có
  phần tử nào dưới 39).
- **Back trả đúng chỗ** (bấm thật, không chỉ đọc code):
  - b5 ở 390 → bấm `‹ Hộp thư` → về **b4**, `document.activeElement` là `thread:maydo`,
    dòng đó `aria-pressed="true"`.
  - b7 ở 390 → “Tùy chọn thông báo” đẩy (`data-view="detail"`), bấm `‹ Tài khoản` → focus `prefs`.
  - Dock 390: Lịch → Hộp thư (nhãn `‹ Lịch`) → bấm Back → **b1**, và b1 **không còn** nút Back.
  - 834/1194/1440: Back chi tiết (`[data-back-kind="detail"]`) có trong DOM nhưng `display:none`; danh sách
    chưa rời nên không có gì để trả.
- **Không badge bịa**: b3 không có nút “N chưa đọc”, nhãn tab không có `·`; b4 tab “Tin nhắn · 1” đếm từ
  chính danh sách; b9 bốn ô có hai ô “chưa có”, không badge số; mọi trạng thái 0 đều hiện **0** hoặc
  **chưa có**, không có số trang trí.
- **Trống có lối ra**: b1 có “Khám phá sự kiện ngày này →” (đổi sang Khám phá cùng ngày, thấy 2 buổi thật);
  b3 có “Tìm sự kiện ↗”; b6 có “Tìm sự kiện khác ↗”; b8 có **hai** đường — “Màn chào & đăng nhập ↗” và
  “Để sau — xem tiếp Khám phá ↗” (cả hai hiện ở 390 **và** 834+); b9 có “Mở khu vực Host ↗” (390, trong thẻ
  hẹp) và “Thiết lập hồ sơ ↗” (834+, cột đọc). Mỗi đường là liên kết thật, có `data-app` để rơi về app thật
  nếu cụm đích chưa có.
- **Guest rõ ràng**: b8 có lời chào thật + hộp xin đăng nhập thật, ba lựa chọn (Tiếp tục / Đăng nhập / Để sau),
  và nói rõ khách chỉ mở Home, Map, Event, Search, Browse. Đo lại sau khi thêm lối ra: 390 và 1440 đều thấy
  đúng hai liên kết (đăng nhập + “Để sau — xem tiếp Khám phá”), không tràn ngang, shell 844 / 900, 0 lỗi console.
- **Deep link**: mỗi lượt kiểm mở bằng `?step=N` (tương đương `#bN`) và ra đúng trạng thái; thanh chuyển
  trạng thái trên stage đánh dấu `data-on` theo bước.
- **Ảnh nộp**: 36 ảnh đúng tên/kích thước khung (đọc header PNG) + overview 1440×900; cả 37 tệp > 20 KB,
  không tệp rỗng; `capture.md` đúng một mục `## me — `, 37 dòng.
- **Không sửa nguồn app**: `git status --porcelain -- src ios supabase migrations` rỗng.

### 8.1 Lượt kiểm lại cuối (sau khi sửa, cùng ngày)

- **36 lượt tải** (9 trạng thái × 4 khung), mỗi lượt bấm đúng nút khung rồi mới đo: **0 lỗi console,
  0 `pageerror`, 0 phản hồi HTTP ≥ 400** (trước đó có một 404 do dò `../host/index.html` — đã bỏ), tràn ngang
  `0 px` ở cả `documentElement` và `.bb-screen`, chiều cao khung đúng **844 / 1194 / 834 / 900**.
- **Liên kết**: 5 URL duy nhất trong màn + thanh cụm — **4 tệp cục bộ trả 200** (`me/`, `discover/`,
  `event/`, `onboarding/`) và **1 link app thật** (`/projects`). Bấm thật: “Tìm sự kiện ↗” ở b3 mở
  `day-03-states/discover/index.html#b1`; “Mở sự kiện ↗” ở b5 mở `day-03-states/event/index.html#b1` — hai
  cụm khác đều mở được, không phải `href="#"`.
- **Làm lại** từ b7 → `#b1`, thanh trạng thái về “1 · Lịch trống”.
- **Back**: b5 → b4 (focus `maydo`, `aria-pressed`), b7 prefs → focus `prefs`, Esc ở b5 → b4.
- **Không badge bịa**: b3 không có nút đếm chưa đọc, tab chỉ là “Tin nhắn / Thông báo”; b9 không phần tử
  badge nào, ba link Host đều `https://www.banbe.app/projects` + đủ 3 nhãn `app thật`.
- **Chụp lại toàn bộ**: lượt cuối render lại **cả 36 frame** và **overview** từ trang đang có trên đĩa (xem §8.2);
  `capture.md` không phải sửa vì hàng của 9 bước giống hệt từng byte với log của lượt chụp mới.
- **Ghi chú đo**: mở trang ở bề rộng 1194 CSS px thì stage tự chọn khung **1440** (hàm `defaultSize()` của
  stage chọn 1440 khi ≥ 1100 px). Muốn xem khung 1194 phải bấm nút “1194”; ảnh nộp `me-*-1194.png` do
  `capture-stage.mjs` đặt kích thước trực tiếp nên vẫn đúng **1194×834**.
### 8.2 Ảnh nộp có tươi không — bằng chứng

- Lượt cuối chạy lại `capture-stage.mjs` cho **cả 9 bước** vào thư mục tạm rồi so **SHA-256** từng tệp với ảnh
  đang nằm trong `frames/`: **36/36 giống hệt từng byte** (ví dụ `me-01-390`, `me-06-390`, `me-09-1440`).
  Sau đó vẫn chép đè toàn bộ 36 tệp bằng bản render mới (cùng byte, mtime mới) để không còn ảnh nào mang
  mốc cũ.
- **Thanh cụm / dock / rail có nhãn `app thật` có nằm trong ảnh không?** Không. Ảnh là screenshot **phần tử
  `.bb-device`**, đúng 390×844 · 834×1194 · 1194×834 · 1440×900, nên thanh cụm của stage (chỗ có
  `Host app thật`) nằm ngoài khung ảnh; còn dock/rail **bên trong** màn chỉ đổi `href` + `title`/`aria-label`,
  không thêm chữ nào — vì vậy pixel không đổi, và đó là lý do 36 ảnh cũ trùng khít bản render mới.
  Bằng chứng trực tiếp: ảnh `me-01-390.png` mở ra bắt đầu ở “CỦA TÔI / Lịch”, không có thanh cụm.
- **`me-overview-1440.png` thì có chrome**, nên nó **đã cũ** và được chụp lại: ảnh mới 1440×900 (227 KB) chụp
  viewport sau khi bấm “Cả 4”, 4 iframe `?embed=1&step=1` đều `readyState=complete`, và thanh cụm trong ảnh
  đọc đúng `Host app thật` → `https://www.banbe.app/projects`. 0 lỗi console/HTTP khi chụp.

## 9. Chưa kiểm

- **`↑↓`, `Enter`**: `↑↓` dùng danh sách focus chung nhưng **chưa bấm từng phím** trong lượt kiểm này;
  vòng focus và `:focus-visible` chưa soi bằng mắt. (`Esc` và “Làm lại” đã bấm thật — xem §8.1.)
- **Thiết bị thật** (iPhone/iPad) và **Safari 16.2 thật** — mới đo trong Chromium.
- **VoiceOver / trình đọc màn hình**: có `aria-pressed`, `role="switch"`, `aria-live` nhưng chưa nghe thử.
- **320 px**, chế độ tối, `prefers-reduced-motion` bật/tắt bằng mắt (ảnh chụp ở `reducedMotion: reduce`).
- **Luồng đăng nhập thật**: b8 chỉ mở cụm Onboarding / app thật; chưa chạy OAuth, chưa quay lại đúng màn sau
  khi đăng nhập.
- **Một tài khoản thật có thread `deleted_at`**: dữ liệu không có, nên b6 là **hộp xác nhận thật + luật**, không
  phải ảnh của một bản ghi đã xoá. Muốn kiểm chứng thì cần một tài khoản thử có xoá một thread.
- **Host tab trên app thật**: mới đọc `Account.jsx`; chưa mở tab Tổ chức của một organizer thật để so từng dòng.
- **Bàn phím ảo** che ô soạn tin ở b5; **chuyển động** thật (gáy clay, focus) chưa xem; **`.ics`/Google Lịch**
  vẫn là câu “bản xem trước”, không tải tệp; gửi tin không gửi thật.
- **`states.md` của cả 5 cụm** (README ngày 3 nhắc) không do cụm này ghi: tệp đó phải gom đủ 5 cụm, ghi riêng
  ở đây sẽ thành nửa sự thật.

## 10. Quyết định & bẫy cho ngày 4

1. **Trạng thái là bước, không phải dòng thời gian.** b6 không phải “sau b5”; nó là cùng một hộp thư sau khi
   xoá. Vì vậy b6 **không** có Back riêng — nó không rời danh sách.
2. **Một nguồn cho mỗi câu trạng thái.** Ở 390 câu nằm trong thẻ hẹp; từ 834 nó nằm ở cột đọc. Đừng viết câu
   thứ ba cho khung thứ ba.
3. **`aria-checked` phải nằm trên button, CSS phải bám button.** Đây là lỗi ngày 2 đã sửa; đừng quay lại
   selector `.me-switch[aria-checked]`.
4. **Nhãn Back hiện ở mọi khung** (ngày 3). Nếu thu hẹp lại, phải giữ `aria-label` ít nhất bằng tên màn.
5. **`capture-stage.mjs` append** vào `capture.md`; chạy lại thì xoá `me-*.png` + `capture.md` **của cụm mình**,
   không `rm -rf frames/` (thư mục dùng chung, cụm khác đang ghi).
6. **Overview**: script chụp **phần tử** `[data-overview]` (1392×745). Bản nộp dùng screenshot viewport
   **1440×900** sau khi bấm “Cả 4” — nếu chạy lại script, nhớ chụp lại overview bằng viewport.
7. **Đừng trỏ vào cụm chưa tồn tại.** `host/index.html` chưa có; link tới đó làm stage dò HEAD và trang
   ghi một 404 vào console. Link Host vì thế mở app thật + nhãn `app thật`. Khi cụm Host ngày 3 xuất hiện,
   đổi lại `appLink()` và hai chỗ trong `SHELL_OUTS`/thanh cụm rồi chụp lại b7, b9.
