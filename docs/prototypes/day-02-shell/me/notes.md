# Cụm 4/5 · Của tôi — Ngày 2/8: ba màn trong **một vỏ**

Bản ngày 2 = copy nguyên thư mục `day-01-baseline/me/` rồi thêm vỏ, đúng STANDARD §1 (ngày N > 1 copy
cụm của ngày N-1, không dựng lại). Stage, container query, dữ liệu, ngữ pháp giấy và bốn bước giữ nguyên;
phần mới của hôm nay là **vỏ** và **đường Back thứ hai**.

### Câu trả lời của owner — đối chiếu nguyên văn (đọc lại 2026-11-28 16:36)

`decisions/day-02.json` chỉ có **một** khoá thuộc `me`; đã liệt kê toàn bộ khoá của tệp: `onb-shell`,
`dis-shell`, `evt-shell`, `host-shell`, `me-shell` — **không** có câu phụ nào về dock, Back hay cột ngữ cảnh cho
cụm này. Mission ghi “`decisions/day-02.json` (me-base)”, nhưng `me-base` nằm trong `decisions/day-01.json`;
bản dựng đối chiếu cả hai để không bỏ sót câu nào.

| Tệp | Khoá | Giá trị (rút gọn — nguyên khối ở dưới) | Dựng ở đâu |
| --- | --- | --- | --- |
| `decisions/day-02.json` | `me-shell` | `"me-shell": {"choice": "split", "choice_label": "Split: danh sách + nội dung", "note": "", "at": "2026-11-28T16:32:55+07:00"}` | **Khớp, không phải sửa**: `.me-body` = danh sách + nội dung (320 px ở 834/1194, 336 px ở 1440), `.sh-rail` nhóm 3 đích, `.sh-dock` chỉ ở 390 |
| `decisions/day-01.json` | `me-base` | `"me-base": {"choice": "both", "choice_label": "Schedule từ v5, Inbox/Account từ code", "note": "", "at": "2026-11-27T22:18:32+07:00"}` | **Khớp**: Lịch lấy ngữ pháp sổ tuần của `schedule-stages_v5.html` (không copy pixel); Inbox/thread/Account lấy dữ liệu + chuỗi từ `src/screens/{Inbox,Chat,Account}.jsx` |

Nguyên văn trích **nguyên khối** từ tệp, giữ nguyên thụt dòng (script kiểm bằng `notes.includes(...)`):

```json
"me-base": {
      "choice": "both",
      "choice_label": "Schedule từ v5, Inbox/Account từ code",
      "note": "",
      "at": "2026-11-27T22:18:32+07:00"
    }
```

```json
"me-shell": {
      "choice": "split",
      "choice_label": "Split: danh sách + nội dung",
      "note": "",
      "at": "2026-11-28T16:32:55+07:00"
    }
```

Phương án **không** dựng: `single` và `tabs` của `me-shell` — owner chọn `split`, nên hai phương án đó chỉ nằm
ở mục 12 (chỗ sửa nếu đổi ý), không dựng song song. Câu `me-base` không có phương án nào bị bỏ: `both` là cả
hai nguồn, và cả hai đều có mặt.

Lúc dựng (10:19–10:27) câu trả lời chưa được ghi nên bản này đi theo phương án đề xuất của câu hỏi; khi owner ghi lúc
`2026-11-28T16:32:55+07:00` thì bố cục đã dựng **trùng khớp** — không đổi `.me-body`/`.sh-rail`/`.sh-dock`, **không chụp lại frame** (17 ảnh
giữ nguyên). Không hỏi thêm câu nào: câu đã nằm trên bảng Glance.

## 1. Vỏ gồm những gì, và hôm nay thêm gì

Một vỏ = **rail + header + dock + khoảng cách**, dùng chung cho Lịch, Hộp thư, Tài khoản. Điều hướng chỉ
có **một nguồn**: `SHELL_ITEMS` (3 đích) và `SHELL_OUTS` (2 lối sang cụm khác) trong `screen.js`; cả rail
và dock render từ đúng hai mảng đó, nên không thể lệch nhau.

| Phần | 390×844 | 834×1194 | 1194×834 | 1440×900 | Ngày 1 → Ngày 2 |
| --- | --- | --- | --- | --- | --- |
| Header | 65 px | 76,5 px | 88,3 px | 91,3 px | Cùng hình; **thêm ô hành động 44 px luôn giữ chỗ** → Tài khoản hết thấp hơn (63,8 → 65) |
| Rail | không có | 76 px, icon + nhãn nhỏ | 196 px, **có nhãn nhóm** | 212 px, có nhãn nhóm | Thêm 2 nhóm: “Của tôi” (3 đích) · “Đi tiếp” (2 lối), cách nhau một đường kẻ |
| Dock | 3 đích + gạch + 2 lối ra | — | — | — | Trước là 5 chỗ ngang hàng; nay 3 đích nằm trong một nhóm, 2 lối ra ô 60 px |
| Mục lục | toàn khung | 320 px | **320 px** (ngày 1: 300) | 336 px | 1194 nới 20 px để tiêu đề dòng không xuống 2 hàng |
| Tờ nội dung | 354 px (trong khung) | 386 px | 384 px | 516 px | Không đổi ngữ pháp; 1194 nhường aside 20 px |
| Cột ngữ cảnh | ẩn | 386 px (dưới tờ) | 204 px | 262 px | Giữ; mọi bước đều có dữ liệu thật (172–268 ký tự) |

Lề: header canh đúng lề mục lục (`18 · 20 · 22 · 26` px), tờ canh lề riêng (`18 · 26 · 32 · 40` px) — hai
đường canh đó là “cùng khoảng cách” của vỏ, và chúng giống nhau ở cả ba màn vì cùng đọc một biến.

## 2. Bốn bước

| Bước | Màn | Điểm thị giác | Dữ liệu |
| --- | --- | --- | --- |
| `#b1` | Lịch | Sổ tuần in + cột giờ chạy liền; dấu **ĐÃ LƯU** nghiêng; **“Chi tiết trong lịch”** mở tờ sự kiện (mới) | 2 sự kiện đã lưu + 1 gợi ý cùng ngày |
| `#b2` | Hộp thư | Mục lục có gáy; ở 834+ tờ **chưa chọn lá thư** nói thẳng “Chọn một lá thư” | 2 cuộc trò chuyện, 1 chưa đọc |
| `#b3` | Một cuộc trò chuyện | Lá thư (không bong bóng), gáy clay cho tin của bạn, ô soạn dính đáy | Lời chào host là câu thật |
| `#b4` | Tài khoản | Trang hộ chiếu: chữ lồng, 3 con số, sổ nhóm có nhãn | 1 tài khoản fixture, 0 vé, 0 thông báo |

## 3. Bảng đường đi (Back trả đúng chỗ)

| Từ | Bấm gì | 390 | 834 / 1194 / 1440 | Back về đâu |
| --- | --- | --- | --- | --- |
| Lịch (danh sách) | “Chi tiết trong lịch” trên card | **đẩy** tờ sự kiện: ẩn tuần + agenda | tờ hiện **trên đầu trang ngày**, agenda vẫn còn | 390: `‹ T7 28.11` → đúng ngày, focus lại đúng nút vừa bấm. 834+: **không có** Back chi tiết (danh sách và ngày chưa hề rời) |
| Hộp thư | một dòng trong mục lục (hoặc `#b3`) | **đẩy** lá thư (mục lục `display:none`), Back `‹ Hộp thư` 44 px | danh sách ở nguyên, tờ đổi, **không có** Back chi tiết | 390: `‹ Hộp thư` → `index=block`, focus `.me-row[…data-id="maydo"]`, dòng đó `aria-pressed="true"`. 834+: không cần Back — dấu `aria-pressed` trên dòng đang mở chính là chỗ vừa rời |
| Tài khoản | “Tùy chọn thông báo” | **đẩy** bảng công tắc, Back `‹ Tài khoản` 44 px | danh sách ở nguyên, không có Back chi tiết | 390: `‹ Tài khoản` → focus `.me-line[data-act="prefs"]`. 834+: dòng cài đặt mở tại chỗ |
| Cả ba màn | rail (834+) / dock (390) | đổi màn | đổi màn | `‹` + **tên màn vừa rời**: Tài khoản → `‹ Hộp thư` → `‹ Lịch` |
| Bất kỳ | `Esc` | = Back | = Back | như trên |

Đo lại bằng Playwright ngày 2026-11-28 16:44 trên chính bản nộp:

- **390 · sự kiện** → `.me-back` nhãn `‹T7 28.11`, `data-back-kind="detail"`, rộng 44 px, `.me-index=none`;
  bấm Back → `.me-index=block`, focus `.me-link[data-act="event"][data-id="bunchay"]`. `Esc` cho đúng kết quả đó.
  Ở 834 → `index=block, agenda=block, back=detail ẩn (display:none)`.
- **390 · thread `maydo`** → Back `‹Hộp thư` 44 px, `.me-index=none`; bấm → `.me-index=block`, focus
  `.me-row[data-act="thread"][data-id="maydo"]`, thuộc tính `aria-pressed="true"`.
- **390 · Tài khoản → Tùy chọn thông báo** → Back `‹Tài khoản`; bấm → focus `.me-line[data-act="prefs"]`.
- **834 · thread `maydo` / bảng công tắc** → `.me-index=block` và `.me-back[data-back-kind="detail"]` có trong DOM
  nhưng `display:none`, rộng 0 — danh sách chưa hề rời nên không có gì để trả về.
- **Trail 390** (dock): Lịch → Hộp thư (`‹Lịch`, `kind=trail`) → Tài khoản (`‹Hộp thư`, `kind=trail`); bấm Back
  lần lượt về Hộp thư (`‹Lịch`) rồi Lịch (`back=null`) — nhãn luôn là **màn vừa rời**, không phải màn đang đứng.

## 4. Vỏ giúp chỗ nào (đo được, không phải cảm giác)

1. **Cùng một chiều cao bar**: 65 / 76,5 / 88,3 / 91,3 px ở **cả ba màn** (ngày 1 Tài khoản 63,8 px). Ô hành
   động 44 px luôn giữ chỗ chính là thứ làm việc đó — vỏ làm việc bằng cách *không* để header nhảy.
2. **Một danh sách đích, hai nơi hiển thị**: rail và dock cùng đọc `SHELL_ITEMS`; 3 đích + 2 lối ra ở mọi
   khung (đo: `railMain=3`, `railOuts=2` ở 4 khung × 4 bước). Thêm/bớt một đích là sửa một mảng.
3. **Danh sách không rời màn từ 834**: mở thread hay sự kiện, mục lục 320 px vẫn đứng, trang ngày vẫn còn.
   Ở 390 chính vỏ là thứ đẩy/Back — cùng một component, hai hành vi, không phải hai bản màn.
4. **Back là một luật, không phải ba luật**: `data-back-kind="detail"` (Back trong cùng màn) tự ẩn từ 834;
   `trail` (đổi màn) luôn hiện và mang tên màn vừa rời. Ba đường đo ở mục 7 đều về đúng chỗ + đúng focus.
5. **Ở 1440 vỏ không ăn vào cột đọc**: cột đọc 516 px; bỏ rail + mục lục + aside thì `.me-msg-text` chỉ lên
   548 px (nó tự cắt ở `max-width: 58ch`). Tức vỏ lấy 32 px, không phải 384 px — vỏ và ngữ pháp đọc không
   đánh nhau.
6. **Không cột rỗng**: 834/1194/1440 nào cũng có aside thật (172–268 ký tự), và con số trong đó đọc lại
   chính danh sách bên trái, không phải số viết tay.

## 5. Vỏ cản chỗ nào (và đã sửa gì)

1. **1194 là khung tệ nhất.** Cột đọc 384 px — **không rộng hơn** 834 (386 px) dù màn rộng hơn 360 px: phần
   thêm bị rail có nhãn (+120 px) và aside (204 px) lấy. iPad ngang không đọc thoáng hơn iPad dọc. Đã thử
   cách rẻ nhất: mục lục 1194 từ 300 → 320 px (dòng tiêu đề thôi xuống 2 hàng, hàng 92 → 74 px) và aside
   224 → 204. Nếu owner muốn đọc rộng hơn nữa thì phải **bỏ aside ở 1194** (đưa xuống dưới tờ như 834) —
   đó là quyết định bố cục, chưa làm.
2. **Nhãn nhóm lặp chữ.** “CỦA TÔI” hiện ở rail và ở eyebrow header, cách nhau ~90 px ở 1194/1440. Nó chỉ
   đáng giữ vì có nhóm thứ hai “Đi tiếp”; nếu bỏ 2 lối ra thì bỏ luôn nhãn.
3. **Dock 390 chật.** 5 chỗ trong 390 px: 3 đích ~86 px, 2 lối ra 60 px. Dấu `↗` trong dock rơi xuống dòng
   thứ hai trong ảnh đầu tiên → đã ẩn `↗` ở dock (giữ ở rail, nơi có chỗ).
4. **Một ô hành động rỗng ở Tài khoản.** Giữ chỗ 44 px để bar cao bằng nhau; cái giá là 1,2 px chiều cao,
   cái lợi là header đứng yên khi đổi màn. Chấp nhận.
5. **Schedule ở 390 không cần vỏ.** Lịch vốn một cột, rail vô hình, dock chỉ là 3 lối. Nếu cụm này chỉ có
   Lịch thì vỏ là thừa — nó có giá trị vì Hộp thư và Tài khoản cần đẩy và cần Back.

## 6. Cụm nào không hợp với vỏ này — và vì sao

- **Schedule: hợp, nhưng không cần master–detail.** Trang ngày đã là cột phải; không có tầng thứ ba. Vì thế
  tờ sự kiện **chỉ đẩy ở 390**; từ 834 nó nằm trên đầu trang ngày và agenda vẫn còn. Thêm một tầng nữa ở
  iPad là tự tay làm mất ngữ cảnh.
- **Account: hợp, nhưng ở 390 buộc phải đẩy.** Danh sách cài đặt + tờ là hai thứ; nhét vào một cột ở 390 thì
  màn dài gấp ba. Từ 834 danh sách đứng yên.
- **Inbox/thread: hợp nhất** — đúng chỗ vỏ master–detail sinh ra để làm.
- **Không** đưa “Khám phá”, “Host” vào nhóm “Của tôi”: chúng là cụm khác, không phải mục của cụm này. Trộn
  vào là nói dối về cấu trúc app, và dock sẽ đọc thành 5 tab ngang hàng.

## 7. Ngữ pháp giữ nguyên từ ngày 1

Nhãn in hoa + tiêu đề serif; mục lục có gáy clay 2 px khi chọn; tờ đọc bên phải; **một** màu nhấn clay
`#9c5b3b` cho *bây giờ / chưa đọc / đang chọn / đã lưu*; số dùng `tabular-nums`; trống thì nói trống.
Đổi so với ngày 1: ô hành động luôn giữ chỗ, rail/dock chia nhóm, mục lục 1194 rộng 320, tờ sự kiện trong
Lịch, và dock không còn dấu `↗`.

## 8. Dữ liệu thật

Đối chiếu production ngày **2026-11-27** (ghi trong `day-01-baseline/onboarding/notes.md`), giá/khu
vực/sức chứa/câu chào từ `supabase/drafts/v23-testdata/group-f-events.json` (áp dụng 2026-11-13). Ảnh chụp
ngày **2026-11-28**; đồng hồ trong bản dựng đóng băng ở “10:00 · T7 28.11” để lặp lại được.

| id | Tên | Ngày · giờ (GMT+7) | Khu vực | Giá | Chỗ | Trong cụm |
| --- | --- | --- | --- | --- | --- | --- |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11.2026 · 18:30 | Quận 10 | 380.000₫ | 10 | đã lưu, card ngày, thread 1, tờ sự kiện |
| `phimcu` | Phim Cũ, Ảnh Mới | T4 02.12.2026 · 17:00 | Quận 5 | 90.000₫ | 30 | đã lưu, aside tuần |
| `chophien` | Chợ Phiên Sân Thượng | T7 28.11.2026 · 16:00 | Quận 1 | Miễn phí | 120 | gợi ý khám phá cùng ngày |
| `maydo` | Một Buổi May Đo | T5 03.12.2026 · 15:00 | Bình Thạnh | 650.000₫ | 6 | thread 2 (chưa đọc) |

Host cả bốn: **Nhà Chung** (`org_a96236c5`). Hai thread: `bunchay` (đã đọc) và `maydo` (chưa đọc); lời chào
là `events.chat_greeting` thật, hai câu mỗi thread là tin minh hoạ và màn có ghi rõ. Một tài khoản: fixture
`user “Trung”, goer` của bộ golden, không có email/số điện thoại/ảnh nên màn chỉ hiện chữ lồng **T**.
**0 vé, 0 thông báo** là trạng thái trống có thật của bộ dữ liệu, và cả hai chỗ đều có câu giải thích.

## 9. Nguồn

### 9.1 Material Design 3 — Navigation rail (ngoài, mới cho ngày 2)

- URL: https://m3.material.io/components/navigation-rail/guidelines — đọc **2026-11-28**.
- Học: rail dành cho cửa sổ medium → extra-large, **3–7 đích**, đặt **cùng một chỗ trên mọi màn** của app;
  cửa sổ compact thì dùng thanh dưới; nhãn đích không được cắt, không quá hai dòng; đích đang chọn phải
  khác đích thường bằng màu/độ đậm chứ không bằng màu thứ ba.
- Giữ: 3 đích cố định một chỗ, dock thay rail ở 390, nhãn ngắn không cắt, đích đang chọn = nền panel +
  icon clay.
- Bỏ: FAB trong rail, cặp collapsed/expanded có nút menu (prototype không cần), indicator dạng viên thuốc
  của M3 (giữ ngữ pháp giấy của banbe).

### 9.2 Notion Calendar (ngoài, giữ từ ngày 1)

- URL: https://www.notion.com/product/calendar — đọc **2026-11-27**.
- Học: lịch là một mặt phẳng thời gian, chi tiết là **panel cạnh bên**, không phải trang mới; bàn phím
  thuộc về sản phẩm.
- Giữ: cột giờ chạy liền, tuần có số ngày lớn, panel không đẩy danh sách ra khỏi màn.

### 9.3 Linear Inbox (ngoài, giữ từ ngày 1)

- URL: https://linear.app/docs/inbox — đọc **2026-11-27**.
- Học: mật độ cao vẫn đọc được nhờ **nhóm** và trạng thái từng dòng; mở một mục thì danh sách ở nguyên.
- Giữ: hai tab Tin nhắn/Thông báo, chấm chưa đọc theo dòng, ↑↓/Enter/Esc. Bỏ: badge số, snooze.

### 9.4 Trong nhà — schedule v5 + code đang chạy

- Nguồn: `docs/prototypes/schedule-stages_v5.html`, `docs/prototypes/archive/schedule-options-v1.html`,
  `src/screens/Schedule.jsx`, `Inbox.jsx`, `Chat.jsx`, `Account.jsx` — đọc **2026-11-27**, đọc lại phần
  điều hướng **2026-11-28** (chỉ đọc, không sửa).
- Học: v5 đã có rail + cột giờ nhưng **không** có nhóm; code thật điều hướng bằng dock 5 chỗ ở mọi khung
  web. Ngày 2 lấy ý “một chỗ cố định cho 3 đích” của v5, thêm nhóm, và bỏ kiểu 5 chỗ ngang hàng.

## 10. Tệp nộp

| Tệp | Trạng thái trên đĩa (2026-11-28) |
| --- | --- |
| `day-02-shell/me/index.html`, `screen.css`, `screen.js`, `photos/` (4 ảnh) | mở được bằng `file://` và qua server tĩnh; chỉ tham chiếu tệp tương đối |
| `day-02-shell/me/notes.md` | tệp này |
| `day-02-shell/me/research/sources.md` | 3 nguồn của ngày 1 (2 ngoài + 1 trong) + dòng M3 ngày 2 |
| `day-02-shell/frames/me-01…04-{390,834,1194,1440}.png` | 16 ảnh, đúng 390×844 · 834×1194 · 1194×834 · 1440×900 |
| `day-02-shell/frames/me-overview-1440.png` | **1440×900**: cả stage (thanh trên + 4 khung cạnh nhau) ở `#b1` |
| `day-02-shell/frames/capture.md` | một mục `## me — 2026-11-28`, 17 dòng |
| `day-02-shell/shell.md` | luật vỏ chung (một bản cho 5 cụm), viết từ cụm này; cụm khác ghi phần lệch ở đó |

## 11. Đã kiểm (2026-11-28, đo trên chính bản đã nộp)

- **4 khung × 4 bước**: `scrollWidth === clientWidth` ở `documentElement` và `.sh-shell` (0/0 cả 16 lượt);
  khung cao đúng 844 / 1194 / 834 / 900; không lỗi console; cả 4 ảnh trong trang decode được; mục tiêu chạm
  nhỏ nhất đang hiện **44 px** (b4 ở 390: 48 px).
- **Header cùng chiều cao**: 65 / 76,5 / 88,3 / 91,3 px cho **cả ba màn** ở từng khung (chênh 0 px).
- **Dock chỉ ở 390**: `dock=true` ở 390, `false` ở 834/1194/1440; rail ngược lại (`true` từ 834), rộng
  76 / 196 / 212 px; nhãn nhóm **ẩn** ở 834, **hiện** ở 1194/1440; rail luôn 3 đích + 2 lối ra.
- **Không cột rỗng**: 834/1194/1440 mỗi bước có aside hiển thị, nội dung 172–268 ký tự, rộng 386 (834, nằm
  dưới tờ) / 204 / 262 px.
- **Back trả đúng chỗ** (đo lại 16:44, 4 đường): sự kiện ở 390 → `index=block`, focus
  `.me-link[data-act="event"][data-id="bunchay"]` (Esc y hệt); thread `maydo` ở 390 → focus
  `.me-row[…][data-id="maydo"]`, `aria-pressed="true"`; Tài khoản → focus `.me-line[data-act="prefs"]`; trail 390
  Lịch → Hộp thư → Tài khoản lùi đúng từng bước, nhãn là màn vừa rời. Ở 834/1194/1440, Back chi tiết
  (`[data-back-kind="detail"]`) có trong DOM nhưng `display:none`, `.me-index=block` — danh sách chưa rời.
- **Sửa một lỗi mật độ tìm thấy khi đo**: 1194 mục lục 300 px làm tiêu đề dòng xuống 2 hàng, hàng 92 px;
  nới lên 320 px (aside 224 → 204) thì hàng về 74 px, bằng 834 và 1440. Cột đọc 1194 vẫn 384 px.
- **Cột đọc**: 386 (834) / 384 (1194) / 516 (1440) px; ở 1440 bỏ vỏ thì `.me-msg-text` chỉ lên 548 px vì
  `max-width: 58ch` — vỏ lấy 32 px.
- **Ảnh nộp**: 17 ảnh đúng tên/kích thước khung (đọc header PNG), overview 1440×900.

## 12. Chưa kiểm

- **Thiết bị thật** (iPhone/iPad) và **Safari 16.2 thật** — mới đo trong Chromium.
- **Bàn phím ảo** che ô soạn tin ở 390 (ô soạn dính đáy thanh cuộn, chưa thử với keyboard thật).
- **VoiceOver / trình đọc màn hình**: có `aria-current`, `aria-pressed`, `role="switch"`, vùng `role="status"`
  nhưng chưa nghe thử.
- **320 px** và **chế độ tối** của app (prototype chỉ có một tông giấy).
- **Cuộn độc lập khi danh sách dài**: mỗi mục lục hiện chỉ 2 dòng, chưa thử 30 dòng ở 834/1194.
- **Chuyển động thật**: ảnh chụp ở `reducedMotion: reduce`; bản có chuyển động (gáy clay, focus) chưa xem.
- **`.ics` / Google Lịch** vẫn chỉ là câu “bản xem trước”, không tải tệp; gửi tin không gửi thật.
- **Chưa thử phương án khác của `me-shell`**: owner chọn `split` nên hai phương án “mỗi thứ một màn” và
  “tab trong một cột” không được dựng; nếu sau này đổi ý thì chỗ sửa là `.me-body` + `.sh-dock`/`.sh-rail`
  (một chỗ, không phải ba màn). Không có câu trả lời nào khác của `me` (dock, Back, cột ngữ cảnh) trong hai tệp
  `decisions/` — đã liệt kê toàn bộ khoá, nên không có gì bị bỏ sót.

## 13. Bẫy kỹ thuật (cho ngày 3)

- **Một nguồn điều hướng**: `SHELL_ITEMS` / `SHELL_OUTS`. Đừng thêm HTML vào rail rồi quên dock.
- **`data-view="event"`** là trạng thái thứ tư của vỏ, không phải màn mới: 390 ẩn `.me-index` + `.me-agenda`
  bằng container query; 834+ giữ cả hai. Đừng ẩn bằng JS, vì đổi khung là phải đổi ngay.
- **Back từ tờ sự kiện phải trả lại cuộn**: ở 390 mục lục bị `display:none` nên `scrollTop` của nó bằng 0;
  `savedListScroll` giữ vị trí `.me-scroll` trước khi đẩy và trả lại khi Back.
- **`aria-expanded`** trên nút mở tờ; tiêu đề tờ là `<h3>` trong `<article tabindex="-1">` để focus chuyển
  vào tờ khi đẩy.
- **`capture-stage.mjs` append** vào `capture.md` mỗi lần chạy → chạy lại thì xoá `frames/` trước, hoặc dedupe
  mục `## me — <ngày>`.
- **Overview**: ảnh của script là ảnh **phần tử** (1392×745); bản nộp dùng screenshot viewport 1440×900 sau
  khi bấm “Cả 4”.

## Icon loại trong Lịch (2026-11-28)

- `EV` có thêm khoá `type`; kicker loại trên thẻ Lịch và trên tờ sự kiện giờ có glyph của loại
  (`catGlyph()`, 11 px, `currentColor`, stroke 1.7) bọc trong `.me-kicker-type` — cùng bộ path với onboarding,
  không đổi font/letter-spacing của `.me-kicker`.
- Khi thẻ là “Gợi ý khám phá” (không phải mục đã lưu) thì không có glyph, vì đó không phải tên loại.
- **Chưa kiểm:** chưa chụp lại `frames/`; glyph mới kiểm bằng DOM, chưa soi 390/834.
