# Event Detail · Reserve/Hold · Ticket — Ngày 2/8 · Cụm 3/5

Bản **nâng cấp từ** `docs/prototypes/day-01-baseline/event/`, không dựng lại: giữ dữ liệu, ảnh, luồng 30 phút và tờ vé; thêm **vỏ chung** ngày 2. Không sửa `src/`, `ios/` hay migration; không deploy. Đây là stage độc lập trong `docs/prototypes/day-02-shell/event/`.

Một sự kiện thật: **`bunchay` — Bữa Chay Sân Gạch**, Thứ Bảy **28.11.2026**, 18:30–21:00 giờ Việt Nam, **380.000₫** một vé, **10 chỗ**, dữ liệu đọc ngày **2026-11-27**. Frame chụp ngày **2026-11-28**. Vé và QR là **mẫu thiết kế**, ghi rõ bằng watermark và chữ, không dùng để vào cửa.

**Glance đã trả lời câu bố cục:** `evt-shell = sticky` — *“Panel dính bên phải”* (`docs/prototypes/decisions/day-02.json`, 2026-11-28T16:31:09+07:00). Vì vậy giá + số chỗ + CTA nằm trong panel dính bên phải ở 834/1194/1440; ở 390 panel thu thành thanh đáy. Không hỏi lại câu này.

**Vỏ chung:** `docs/prototypes/day-02-shell/shell.md` là bản **cụm Host dựng và đo** (header 56/60/60/64; rail 200/232; dock 58). Cụm event **không dùng nguyên bộ số đo đó**: event là trang đọc + mua, không phải 10 bước điều hành. Bài này dùng **rail mỏng** 76/84 ở 1194/1440, **không rail** ở 834, **dock** 54 ở 390, header 54/64/68. Đây là **chỗ lệch có chủ đích**, có số đo ở dưới; `shell.md` đang ghi cụm event là “chưa áp”, nên file này là lý do bằng chữ để ngày 8 hợp nhất hoặc bác bỏ. Không sửa `shell.md` (file dùng chung của cụm Host).

## Chạy

```bash
python3 -m http.server 4389 --bind 127.0.0.1 --directory docs/prototypes
# http://127.0.0.1:4389/day-02-shell/event/index.html
```

`?embed=1` là chế độ 1:1 không thanh stage, dùng cho iframe và capture. `#b1`…`#b4` mở thẳng từng bước (chế độ không embed; embed dùng `?step=N`). `Làm lại` xoá `bb:event:state`, đưa về bước 1 và `#b1`. Nút **Thử vỏ: Rail mỏng / Ẩn rail · chỉ Back** nằm ở caption của stage, chỉ thấy khi **không** embed; frame bước dùng rail mỏng, overview 1440 chụp cả caption và nút thử.

## Giữ gì

**Từ bản ngày 1 (nâng cấp, không dựng lại):** luồng Event Detail → Reserve/Hold → Confirmed; giá và số chỗ thật; giữ chỗ 30 phút; chủ nhà xác nhận rồi QR mới mở; tên và ngày sinh cho từng vé; tối đa 6 vé mỗi người; banbe không thu tiền, chuyển khoản trực tiếp cho chủ nhà; ảnh bìa/gallery thật; thông tin thuần chay, không cồn, từ 16 tuổi, mặc thoải mái; câu greeting của Nhà Chung.

**Từ vỏ ngày 2:** một header trên cùng ở mọi khung (Back · kicker + tên bước · hành động); rail trái ở 1194/1440; dock đáy ở 390; cùng cách đặt nội dung bằng `@container screen`; stage 5 cụm, deep link `#bN`, **Làm lại**, `sessionStorage` key `bb:event:state`; không `position: fixed`; mọi thứ nằm trong `.bb-screen`, chiều cao `100%`.

**Từ bản trong nhà (chỉ ngữ pháp, không copy pixel):** trang sự kiện serif trên ảnh lớn của Event Detail v2.3; tờ vé giấy có ngày, chỗ, giờ, mã, đường bấm và dải “what’s next” của ticket v2. Giữ vật liệu giấy/mực/đất nung và nhịp vé như một vật thể; bỏ pixel, story row và chuyển động cũ.

**Từ ngoài:** một cột đọc + một cột hành động dính (Luma); một đường tiền rõ ràng `đơn giá × số lượng`, phí, tổng (Stripe Checkout). Không dán màn của app khác vào làm màn banbe.

## Đổi gì

- **Vỏ làm việc thật, không trang trí.** Header 54/64/68 luôn ở `top: 0`; rail 76/84 ở 1194/1440; rail biến mất ở 834; dock 54 chỉ ở 390. Bỏ vỏ (phương án B) thì ảnh rộng hơn nhưng mất điều hướng toàn cục và mất luôn cột mua đúng chỗ; số đo ở dưới.
- **Event Detail là trang sản phẩm.** Ảnh bìa lớn + con dấu ngày **28** + tên serif; một dòng giá `380.000₫` cạnh `10 chỗ còn lại`; ba tile Ngày/Giờ/Địa điểm; rồi mới tới các mục đọc. Panel dính bên phải giữ giá + chỗ + `Giữ chỗ · 380.000₫` khi cuộn.
- **Section index nằm trong cột đọc, không phải rail thứ hai.** Bốn tab `01 Ngày giờ · 02 Về buổi · 03 Bao gồm · 04 Chủ nhà` dính dưới header ở ≥834, rộng bằng nội dung; ở 390 chúng vẫn là một hàng tab gọn. Nhờ vậy không sinh thêm một cột trái thứ hai cạnh rail.
- **Reserve là một màn, không phải wizard.** Tài khoản, số vé, người tham dự và tóm tắt tiền ở cùng một chỗ; order card có đồng hồ `30:00` và câu “chưa trả tiền ở bước này”. 390 chỉ còn thanh đáy 69 px; 834+ order card dính trong cột phải.
- **Ticket là một tờ giấy trên bàn.** Nền tối hơn, tờ vé có stamp, đường bấm, hai vết khía, QR và mã. Đang giữ thì QR **khoá** và đồng hồ chạy; xác nhận xong mới mở QR **mẫu**. Mỗi lần một vé, có pager cho 2 vé. 834 đặt tờ vé giữa bàn; 1194/1440 đặt trên đầu và cuộn.
- **30 phút là trạng thái thật trong prototype.** Đồng hồ bắt đầu khi bấm giữ; hết hạn hiện `00:00`, stamp `HẾT HẠN`, QR vẫn khoá, nút xác nhận bị khoá, và có thể quay lại Reserve để giữ lại. Đây là mô phỏng `sessionStorage`, không gọi `hold_seats`.
- **QR mẫu không thể nhầm:** watermark `MẪU` trên QR, mã kết thúc `-MẪU`, dòng `QR mẫu · không dùng để vào cửa`, chân vé `vé mẫu cho bản thiết kế`, và ghi chú cạnh nút xác nhận.
- **Sửa lỗi thật khi kiểm tương tác:** lần chạy đầu, chuyển từ bước 1 sang bước 2 làm **cả màn hình trắng**. Nguyên nhân: `screen.dataset.step` trùng với selector `[data-step="1"]` của chính các section, nên lần render thứ hai chọn nhầm `.ev-screen` và gắn `hidden` lên nó. Đã bỏ `data-step` khỏi screen và đổi selector thành `.ev-step[data-step="N"]`; chạy lại 15/15. Các frame chụp trực tiếp từng bước không bị lỗi này, nhưng lỗi chuyển bước là thật và đã được sửa.
- **Section cuối ở đáy trang:** khi cuộn tới cuối, tab cuối (`Chủ nhà`) giữ trạng thái active thay vì bị spy đổi về `Bao gồm`; tiện ích nhỏ nhưng làm tab vừa bấm không bị “nhảy” ngược.

## Vỏ: hai phương án

### A — rail mỏng (được chọn)

- 1194: rail **76 px** (6,4% màn hình), header 68, hero 1118; 1440: rail **84 px** (5,8%), header 68, hero **1356 px** (94,2% màn hình). Nội dung + cột mua vẫn đủ: 1194 content 716 + gap 28 + buy 326 = 1070 trong 1118; 1440 content 748 + gap 44 + buy 352 = 1144 trong 1200.
- Rail giữ 4 đích thật của app — **Khám phá · Lịch · Hộp thư · Tài khoản** — cộng logo, chip ngày `28/11` và avatar `MA`; mục đang mở là Khám phá (sự kiện được mở từ Discover), còn stage 5 cụm đánh dấu **Sự kiện**. Đây là điều hướng toàn cục, không phải 5 cụm nhiệm vụ.
- 834: **không rail**. Nếu thêm rail 76 vào cột đọc 400 thì còn **324 px**, khoảng **34ch** (đo 9,49 px/ch), dưới ngưỡng đọc thoải mái; 400 px / 42,1ch vẫn là mức tốt cho iPad dọc. Vì vậy 834 chỉ có header + nội dung + panel; dock cũng không có.
- 390: header 54 + dock 54; rail không có. Dock giữ 4 đích app; thanh đáy 69 giữ giá + CTA; rail/dock không cùng lúc ở các bước giữ chỗ/vé.

### B — ẩn rail, chỉ Back

- Bật `Ẩn rail · chỉ Back` trong caption (không embed): rail `display: none`, hero rộng 100% màn hình, page vẫn tối đa 1200. Đo ở 1440: hero **1440** (100%) thay vì 1356 (94,2%), page 1200 giữ nguyên, shell-x **148** thay vì 106, page left 120 thay vì 162, header left 0 thay vì 84.
- Đây là phương án đẹp hơn cho ảnh thuần, nhưng event thành một trang gần như khép kín: chỉ còn Back (về Discover) và stage bar 5 cụm; không có Lịch/Hộp thư/Tài khoản trong tầm mắt. Với một trang sản phẩm có CTA giữ chỗ, đó là mất ngữ cảnh chứ không phải tối giản.

### Vì sao chọn A

1. **Ảnh chỉ mất 5,8% / 6,4%**, đổi lại có điều hướng toàn cục và một điểm neo thị giác ở cạnh trái; page vẫn 1200, giá/CTA vẫn ở panel phải.
2. **Rail 200/232 của `shell.md` không dùng được cho event.** Ở 1194, rail 200 để lại 994 px, trong khi content 716 + gap 28 + buy 326 = **1070 px**; thiếu **76 px**, phải bóp cột đọc hoặc cột mua. Ở 1440, rail 232 để lại 1208 px, page 1200 vừa nhưng hero chỉ còn **1208 (83,9%)** thay vì 1356 (94,2%). Với một trang đọc + mua, rail 10 mục của Host là quá nặng.
3. **834 không có rail** vì lý do mật độ ở trên, không phải vì quên. Đây là chỗ “cụm không hợp” được nói rõ: rail chỉ đáng giá khi còn đủ chỗ cho cột đọc; ở 834 thì không.
4. **390 cần dock + bar**, không cần rail; ngón tay cái với tới CTA, còn điều hướng nằm ở dock.

### Chỗ vỏ giúp

- **Back luôn thấy:** header ở `top: 0`, `position: absolute` trong screen, không cuộn; step 1 về `../discover/index.html`, step 2–4 về step 1; title đổi `Sự kiện / Giữ chỗ / Vé`, back label đổi `Khám phá / Sự kiện`. 390 là vòng 44 px; 834+ là pill có chữ. Đo sau khi cuộn 300 px: header top vẫn **0**.
- **Giá + chỗ + CTA không trôi:** panel dính bên phải ở 834/1194/1440; ở 390 thanh đáy 69 px + dock 54 px.
- **Điều hướng toàn cục:** rail/dock đưa Lịch, Hộp thư, Tài khoản trong một lần bấm; stage bar 5 cụm đưa sang cụm khác; hai card `Khám phá` / `Của tôi` ở cuối bài.
- **Nhịp đọc:** header + tab dính cho biết đang ở đâu; panel phải giữ quyết định mua; cột đọc 400/748 không bị kéo thành một dải chữ dài.

### Chỗ vỏ cản

- **Ảnh bị rail lấy chỗ:** 84 px ở 1440 và 76 px ở 1194; hero không còn full-bleed. Header trong suốt phủ **68 px** đầu của ảnh (54 ở 390, 64 ở 834): ảnh vẫn đọc được vì scrim tối, nhưng mép trên của tấm ảnh nằm dưới header.
- **Panel mua dài hơn màn ở 1440/1194:** card 450 px bắt đầu ở 476, đáy **926** trên viewport 900 (26 px dưới); ở 1194 đáy **852** trên 834 (18 px dưới). CTA `Giữ chỗ · 380.000₫` ở 758–798 vẫn thấy, nhưng hàng chủ nhà cuối card cần cuộn thêm 26/18 px. Đây là giá của hero 420 + card 450, không phải bar che.
- **390 bị bar + dock lấy 123 px (14,6%):** scroller còn 721 px, ảnh 338; giá nằm trong thanh đáy nên mô tả phải cuộn. Ở bước 2, bar ở 775, scroller 683; các field dưới cuộn trong scroller, không bị bar phủ.
- **834 mất rail:** điều hướng toàn cục chỉ còn header Back + stage bar; đây là iPad dọc, nơi cột đọc 400 quan trọng hơn một rail 76. Nếu owner muốn rail ở 834, phải chấp nhận cột đọc ~34ch hoặc bỏ bớt cột mua.
- **Rail mỏng vẫn là một cột:** nhãn dọc, 4 mục, không có trạng thái riêng của event; nó là nav của app, không phải mục lục của bài. Mục lục nằm trong content (4 tab) để không có hai rail trái.

### Đo đạc

| Khung | Header | Rail | Dock | Bar đáy | Content | Buy | Prose | Hero | Page |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 390×844 | 54 | — | 54 (top 790) | 69 (top 721) | 350 | — | 350 · 39,1ch · 6 dòng | 338 | 390 |
| 834×1194 | 64 | — | — | — | 400 | 318 | 400 · 42,1ch · 6 dòng | 440 | 834 |
| 1194×834 | 68 | 76 | — | — | 716 | 326 | 624,8 · 65,8ch · 4 dòng | 360 | 1118 |
| 1440×900 | 68 | 84 | — | — | 748 | 352 | 624,8 · 65,8ch · 4 dòng | 420 | 1200 |

- Lề/gutter: 390 **20**, 834 **40**, 1194 **24** (sau rail), 1440 **106** (rail 84 + 22); shell-x bare ở 1440 là **148**. Page 1440 **1200**; page 1194 **1118**; content 834 **400**, buy **318**, gap **36**.
- Panel mua: 834 **318×444** (đáy 950, vừa 1194); 1194 **326×436** (đáy 852, dưới 834 18 px); 1440 **352×450** (đáy 926, dưới 900 26 px). CTA vẫn trên fold ở cả ba.
- Bar/dock 390: bar **69**, dock **54**, tổng **123 = 14,6%** của 844; detail scroller **721**. Bước 1: block cuối **721,3** so với bar top **721** (lệch 0,3 px dưới scrollport, không bị bar phủ). Bước 2: block cuối **774,5** so với bar top **775** (hở 0,5 px). Bar là sibling sau scroller, không `fixed`.
- Section index: sticky dưới header; bấm `Chủ nhà` ở 834 đưa `#i-host` lên top **205** khi scroller đã ở đáy (max scroll, không thể lên 130); tab vẫn active `Chủ nhà`; header bottom 64. Đây là hành vi đúng ở cuối trang.

### Mật độ đọc 834 và 1440

- **834:** cột đọc 400 px, prose 400 px, trung bình **42,1ch**, **6 dòng**, chữ 15,5 px; dòng đầu 54ch. Cột mua 318, gap 36. Không rail/dock/bar. Đây là hai cột thật, không phải 390 kéo giãn.
- **1440:** cột đọc 748 px nhưng prose giữ **624,8 px**, trung bình **65,8ch**, **4 dòng**, chữ 15,5 px; dòng đầu 82ch. Cột mua 352, gap 44; page 1200. Rail 84; hero 1356×420; ảnh chiếm 94,2% màn hình.
- 1194 lặp lại 1440 (624,8 · 65,8ch · 4 dòng) trong page 1118; 390 là 350 · 39,1ch · 6 dòng. 42,1ch ở 834 là mức đọc tốt; 65,8ch ở 1440 hơi dài nhưng vẫn trong một dòng mắt nhờ 4 dòng và nhịp đoạn.

### A/B ở 1440

| | Rail | Hero | Hero share | Page | Shell-x | Page left | Header left |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A · rail mỏng | 84 | 1356 | 94,2% | 1200 | 106 | 162 | 84 |
| B · ẩn rail | 0 | 1440 | 100% | 1200 | 148 | 120 | 0 |

B chỉ hơn 84 px ảnh; đổi lại mất rail. A giữ page 1200, cột mua 352 và toàn bộ điều hướng. Đó là lý do chọn A; B vẫn bấm được bằng nút `Thử vỏ` để so.

### Vỏ có làm việc không?

Có. Bỏ rail (B) thì ảnh đổi 1356 → 1440, page left 162 → 120, header left 84 → 0; bỏ dock ở 390 thì mất 4 đích điều hướng; bỏ header thì mất Back/title/save. Vỏ không phải lớp trang trí: nó quyết định ảnh rộng bao nhiêu, cột đọc đặt ở đâu và CTA nằm trong tầm mắt thế nào. Ở 834, vỏ **không** dùng rail vì nếu dùng thì cột đọc còn ~34ch; đó là chỗ vỏ bị cắt có lý do, không phải sót.

## Bốn bước

| # | Màn | Nội dung | Điểm thị giác có chủ đích |
| --- | --- | --- | --- |
| 1 | Event Detail | Sự kiện thật, bìa, giá/chỗ, 3 tile, mô tả, thực đơn, chủ nhà, ảnh, cách giữ chỗ, link cụm | Ảnh sân gạch + tên serif + con dấu `28`; panel dính bên phải ở 834+ / thanh đáy 390 |
| 2 | Reserve | Tài khoản, số vé, người tham dự, order card, chính sách 30 phút | Order card có đồng hồ `30:00`, `2 × 380.000₫`, phí `0₫`, tổng `760.000₫` |
| 3 | Ticket · đang giữ | Status strip, tờ vé, QR khoá, mã mẫu, dải “what’s next”, side chuyển khoản | Tờ vé trên bàn + đường bấm + QR khoá + đồng hồ `29:59` |
| 4 | Ticket · đã xác nhận | Cùng tờ vé, stamp xanh, QR mẫu, mã `-MẪU`, giờ xác nhận, side vé của bạn | QR mẫu có watermark `MẪU` và dòng “không dùng để vào cửa” |

Bước 3 và 4 là **hai pha của cùng một màn vé**; app thật chuyển pha theo trạng thái booking, còn prototype dùng `#b3`/`#b4` (hoặc `?step=3|4` khi embed) để mở thẳng pha. Header luồng vẫn là `Bước 3/3`; Back ở step 2–4 về step 1.

Ở 834, tờ vé đặt giữa bàn (ảnh + tờ + side); ở 1194/1440 tờ vé ở đầu cột và cuộn; ở 390 một cột, action nằm dưới tờ vé. 390 bước 1 có bar + dock; bước 2 chỉ bar; bước 3/4 không bar/dock, action nằm trong nội dung.

## Giữ chỗ 30 phút

- Bấm `Giữ 2 chỗ` → chờ 760 ms → trạng thái `Đang giữ 2 chỗ`, đồng hồ bắt đầu, 460 ms sau mở màn vé. Tổng khoảng 1,2 giây mô phỏng.
- Đồng hồ `30:00` chạy mỗi giây; còn `29:59` sau giây đầu. Hết hạn: `00:00`, status `Đã hết 30 phút giữ chỗ`, stamp `HẾT HẠN`, QR vẫn khoá, nút xác nhận disabled.
- Đã hết hạn, quay lại Reserve vẫn thấy `Giữ 2 chỗ` và giữ lại được; state mới ghi đè state cũ.
- Reset xoá `bb:event:state`, đưa qty về 2, bỏ confirmed/hold, về bước 1. Sau reset key **không còn** (đã kiểm).
- `#b3` và `#b4` tự tạo state cần thiết khi mở thẳng; reload `#b3` vẫn còn hold. Đây là tiện ích prototype, không phải booking thật.
- 30 phút là **mô phỏng** `sessionStorage`; không gọi `hold_seats`, không giữ ghế thật, không có payment.

## Vé & QR mẫu

- QR là SVG sinh từ mã vé, có watermark chữ `MẪU`; mã hiển thị `BCH-7K4Q-MẪU` / `BCH-9M2T-MẪU`.
- Dòng dưới QR: `QR mẫu · không dùng để vào cửa`. Chân vé: `banbe không thu tiền · vé mẫu cho bản thiết kế`. Ghi chú cạnh nút xác nhận nhắc lại.
- Người tham dự, email, mã vé, nội dung chuyển khoản và giờ xác nhận là **mẫu thiết kế**; giờ xác nhận lấy từ đồng hồ máy theo `Asia/Ho_Chi_Minh` tại lúc bấm nút mô phỏng.
- Nút `Mô phỏng: Nhà Chung xác nhận` chỉ để đi tiếp trong prototype. App thật chờ chủ nhà xác nhận; không có QR thật, không có chuyển khoản, không có tiền.

## Dữ liệu thật

Sự kiện `bunchay` đọc ngày **2026-11-27** từ production `https://www.banbe.app/event/bunchay` (HTTP 200), bảng `events` + RPC `get_public_event_fill`, và `supabase/drafts/v23-testdata/group-f-events.json`.

| Trường | Giá trị | Nguồn |
| --- | --- | --- |
| id | `bunchay` | events / group-f |
| Tên | Bữa Chay Sân Gạch | events / group-f |
| Loại | Supper club (`supper`) | group-f |
| Ngày · giờ | **2026-11-28**, 18:30–21:00 `Asia/Ho_Chi_Minh` | production; `time` 18:30; end 21:00 |
| Giá | **380.000₫** (`price_vnd = 380000` minor units, VND) | group-f; events |
| Sức chứa · đã đặt | **10 chỗ · 0 booked** lúc 2026-11-27 | events; `get_public_event_fill` |
| Khu vực | Quận 10 · Khu phố 4 | group-f |
| Chủ nhà | Nhà Chung | events / organizers |
| Ảnh bìa | `event-photos/bandai/opt-1791600247989-DSCF6107.jpg` → `photos/cover.jpg` | `photos[0]` |
| Ảnh khác | `comnha/DSCF4627.jpg`, `vuonsau/DSCF4880.jpg` → `gallery-1/2.jpg` | `photos[1..2]` |
| Ẩm thực · tuổi · cồn · mặc | Thuần chay / vegan; từ **16**; **không cồn**; mặc thoải mái | `details` |
| Greeting | “Chào bạn! Bữa này thuần chay. Có câu hỏi gì cứ nhắn mình.” | `greeting[0]` |
| Toạ độ | 10.773418, 106.667932 | group-f |

Giá hiển thị là VND, **không có giá USD** cho sự kiện này. `price_vnd` là minor units nên `380000` = `380.000₫`, không chia 100. Ba điểm dữ liệu thật dùng trong mọi khung: **id + ngày/giờ**, **giá 380.000₫**, **10 chỗ**. Frame chụp ngày **2026-11-28**; dữ liệu vẫn là ảnh chụp **2026-11-27** (frame footer ghi đúng ngày đọc).

### Mẫu thiết kế (không phải dữ liệu thật)

| Thứ | Giá trị mẫu |
| --- | --- |
| Người tham dự | Minh Anh (14.03.1996), Thu Hà (22.08.1998); email `minhanh@example.com`; các field này là mẫu |
| Mã vé | `BCH-7K4Q`, `BCH-9M2T`; hiển thị thêm `-MẪU` |
| QR | SVG sinh tại chỗ, watermark `MẪU`, không quét để vào cửa |
| Nội dung chuyển khoản | `BCH-7K4Q` — chỉ là mẫu; không có số tài khoản |
| Giờ xác nhận | Lấy từ đồng hồ máy theo giờ Việt Nam lúc bấm nút mô phỏng |
| Nút xác nhận | Mô phỏng chủ nhà; không gọi backend, không tạo vé thật |

## Liên kết cụm

- Stage bar 5 cụm trỏ local: `../onboarding/index.html`, `../discover/index.html`, `../event/index.html`, `../me/index.html`, `../host/index.html`; cụm Sự kiện có `aria-current="page"`. Các cụm day-02 đã có `index.html`; stage kiểm HEAD và rơi về `data-app` + nhãn `app thật` nếu một cụm thiếu.
- Trong màn event: rail/dock trỏ `../discover/index.html` (Khám phá), `../me/index.html#schedule` (Lịch), `#inbox` (Hộp thư), `#account` (Tài khoản); header Back trỏ `../discover/index.html` ở step 1; hai card cuối bài trỏ Discover và `me#schedule`; `Nhắn Nhà Chung` trỏ `me#inbox`; nút `Xem lịch của bạn` trỏ `me#schedule`. Đây là các link sang cụm khác, không phải màn mới.
- Link production duy nhất: share ở header → `https://www.banbe.app/event/bunchay`; nút `Mở trên banbe` không thêm vì share đã đủ. Production trả 200 ngày 2026-11-27.
- Stage 5 cụm là chrome của prototype; rail/dock 4 mục là nav của app. Cụm Sự kiện không có mục riêng trong rail vì event đang mở từ Discover; stage bar mới là nơi đánh dấu 5 cụm.

## Nguồn

### 1. Luma — event page (ngoài)

- URL: https://lu.ma — đọc **2026-11-27**.
- Học: một cột đọc + một cột hành động; giá và số chỗ nằm cạnh CTA; trang sự kiện không biến thành lưới card khi màn rộng.
- Giữ: ảnh bìa lớn, nhịp đọc một cột, panel dính ở 834/1194/1440, thanh đáy ở 390, cặp giá–chỗ cạnh CTA.
- Bỏ: luồng tài khoản/calendar và các component cụ thể của Luma; không copy pixel.

### 2. Stripe Checkout (ngoài)

- URL: https://stripe.com/payments/checkout — đọc **2026-11-27**.
- Học: một đường tiền không mơ hồ — đơn giá × số lượng, phí, tổng; tổng là con số lớn nhất; không phí ẩn.
- Giữ: `2 × 380.000₫`, `Phí banbe 0₫`, `Tổng 760.000₫`, câu “chưa trả tiền ở bước này”, CTA mang tổng.
- Bỏ: form thẻ và thu tiền; banbe không thu tiền, chuyển khoản trực tiếp cho Nhà Chung.

### 3. Trong nhà — Event Detail v2.3

- Tệp: `docs/prototypes/archive/homescreen-event-detail-motion-v2-3.html` — đọc **2026-11-27**.
- Học: ảnh lớn + tên serif + nhịp giấy; thông tin sự kiện đọc như một trang biên tập, không phải bảng.
- Giữ: ảnh bìa, tên serif, con dấu ngày, màu giấy/mực/đất nung, các mục đọc.
- Bỏ: chuyển động dài, story row, pixel cũ.

### 4. Trong nhà — Ticket A / what’s next v2

- Tệp: `docs/prototypes/archive/banbe_ticket_A_whatsnext_v2.html` — đọc **2026-11-27**.
- Học: vé là một tờ giấy có ngày, chỗ, giờ, mã, đường bấm và dải “what’s next”.
- Giữ: tờ vé trên bàn, stamp, đường bấm, vết khía, QR, dải what’s next.
- Bỏ: pixel cũ và các khối trang trí không còn cần.

### 5. Trong nhà — code đang chạy

- Tệp: `src/screens/EventDetail.jsx`, `src/screens/Reserve.jsx`, `src/screens/Confirmed.jsx` — đọc **2026-11-27**, chỉ đọc.
- Học: field nào có thật, luồng giữ chỗ 30 phút, chủ nhà xác nhận, QR sau xác nhận, tên/ngày sinh từng vé.
- Giữ: luồng và dữ liệu; bỏ phần checkout thật, payment và backend.

### 6. Trong nhà — vỏ ngày 2

- Tệp: `docs/prototypes/day-02-shell/shell.md` + `docs/prototypes/day-02-shell/host/index.html` — đọc **2026-11-28**.
- Học: một header trên cùng, rail ở 1194/1440, dock ở 390, cùng cách đặt màn; rail 10 mục của Host và các số đo 56/60/60/64, 200/232, 58.
- Giữ: cấu trúc header (Back · kicker/title · action), rail trái, dock đáy, container queries, không fixed.
- Bỏ: số đo rail 200/232 và 10 mục của Host cho event; lý do ở mục “Vỏ: hai phương án”. `shell.md` vẫn ghi event “chưa áp”; file này là lý do bằng chữ.

### 7. Bản trước — day 1

- Tệp: `docs/prototypes/day-01-baseline/event/index.html` — đọc **2026-11-27**.
- Học/giữ: dữ liệu, ảnh, luồng 4 bước, giữ chỗ 30 phút, tờ vé, QR mẫu; bản day 2 nâng cấp vỏ, không dựng lại.

## Đã kiểm

| Hạng mục | Cách kiểm | Kết quả |
| --- | --- | --- |
| Dữ liệu thật | `https://www.banbe.app/event/bunchay` (200); `events` + `get_public_event_fill`; `group-f-events.json` | **Pass** 2026-11-27: `bunchay`, 28.11.2026 18:30–21:00, 380.000₫, 10 chỗ, booked 0, Quận 10 · Khu phố 4, Nhà Chung, 3 ảnh thật |
| 4 khung × 4 bước | Chromium headless, `?embed=1&step=N&capture=1`, viewport đúng 390×844 / 834×1194 / 1194×834 / 1440×900 | **Pass 16/16**: `scrollWidth === clientWidth`; 0 ảnh vỡ; 0 console/page error; 0 control < 44 px; header 54/64/68; rail 0/0/76/84; dock 54/0/0/0 |
| A/B vỏ | Bấm `Thử vỏ` (1440; đo bằng programmatic click vì caption ẩn trong embed) | **Pass**: rail 1356 px/94,2% → bare 1440/100%; page 1200 cả hai; shell-x 106 → 148; page left 162 → 120 |
| Tương tác | Playwright: Detail↔Reserve, header Back, `#b3`, browser Back, reset, Esc, hold, expiry, pager, header over→solid, section, A/B | **Pass 15/15**, 0 console/page error; hold `29:59`; QR khoá; confirm mở QR `BCH-7K4Q-MẪU`; pager `Thu Hà`/`BCH-9M2T-MẪU`; expired `00:00`/`HẾT HẠN`; re-hold bật |
| Lỗi chuyển bước | Lần chạy tương tác đầu | **Đã bắt và sửa**: `screen.dataset.step` trùng selector `[data-step="1"]` làm cả screen bị `hidden` ở render thứ hai; bỏ data-step, đổi selector `.ev-step[...]`; chạy lại 15/15 |
| Back luôn thấy | Cuộn detail 300 px, đo header; step 2–4 | **Pass**: header top **0** trước/sau cuộn; Back ở step 1 → Discover, step 2–4 → step 1; title `Sự kiện/Giữ chỗ/Vé` |
| Bar không che nội dung | 390 bước 1 và 2, đo block cuối vs bar top | **Pass**: bước 1 `721,3` vs `721` (0,3 px dưới scrollport); bước 2 `774,5` vs `775` (hở 0,5 px); bar là sibling, không fixed; 834+ không có bar |
| 30 phút hết hạn | Hold thật + seed `holdStart` 31 phút trước, mở `#b3` | **Pass**: `29:59`; `00:00`; `HẾT HẠN`; QR khoá; confirm disabled; quay lại Reserve `Giữ 2 chỗ` vẫn bật |
| QR mẫu | Frame 4 + flow | **Pass**: watermark `MẪU`; mã `BCH-7K4Q-MẪU`; dòng “không dùng để vào cửa”; QR khoá trước xác nhận |
| Giá | VND, minor units | **Pass**: `380.000₫`; `2 × 380.000₫ = 760.000₫`; phí `0₫`; sự kiện **không có giá USD** nên không hiện USD |
| Liên kết cụm | Stage 5 cụm + rail/dock + card + Back | **Pass**: 5 link local; các cụm day-02 có `index.html`; stage HEAD; fallback `app thật` nếu thiếu; production event 200 |
| Frame | 17 PNG; `sips` dimensions; kích thước file; md5 | **Pass**: 16 bước + overview; đúng 390×844 / 834×1194 / 1194×834 / 1440×900; overview **1440×900**; không file trắng, không trùng md5 |
| Chạm / focus | Quét button/a/input ở 16 trạng thái; Tab/Esc | **Pass**: 0 control < 44 px; `:focus-visible` 2 px clay-ink; Esc về step 1 khi không ở input |
| Chuyển động giảm | `prefers-reduced-motion: reduce` trong capture | **Pass**: frame tĩnh vẫn hiểu; không animation bắt buộc; QR/stamp vẫn hiện |
| src / ios / migration | `git status --porcelain -- src ios supabase migrations` | **Pass**: rỗng; chỉ `docs/prototypes/day-02-shell/` thay đổi; không deploy |
| JS | `node --check screen.js` | **Pass** |
| Notes | File này | **Pass**: có giữ/đổi/vì sao, A/B, mật độ 834/1440, Back/bar, dữ liệu, QR mẫu, 2 nguồn ngoài + nguồn trong, đã/chưa kiểm |

Frame chụp ngày **2026-11-28**; dữ liệu đọc **2026-11-27**; Glance trả lời **2026-11-28T16:31:09+07:00**; `shell.md` đọc **2026-11-28**. `capture.md` là log chung của day 2, mục `event` chứa 17 dòng; các cụm khác giữ nguyên mục của họ.

## Chưa kiểm

- **Chưa chạy trên iPhone/iPad/Safari thật**: mới Chromium headless ở 4 viewport; chưa kiểm touch, safe-area, scroll momentum, bàn phím ảo, font fallback trên iOS.
- **Chưa test screen reader/VoiceOver**, tương phản từng cặp màu, hay dark mode (màn không có dark mode). Mới kiểm Tab/Enter/Esc, focus outline và reduced motion.
- **Chưa nối backend**: hold là `sessionStorage`, không gọi `hold_seats`; không chuyển khoản, không thu tiền, không tạo vé; nút xác nhận là mô phỏng; QR là SVG mẫu, không quét.
- **30 phút hết hạn kiểm bằng seed**, không chờ thật 30 phút; giờ xác nhận lấy từ đồng hồ máy, không phải giờ chủ nhà xác nhận thật.
- **Dữ liệu là ảnh chụp 2026-11-27**: nếu production đổi giá/ngày/chỗ hoặc xoá sự kiện, frame và link có thể khác; `booked = 0` tại thời điểm đọc. Sự kiện diễn ra 28.11.2026; frame chụp cùng ngày.
- **Ảnh thật nhưng chưa xác nhận quyền/credit với host**: cover và gallery lấy từ `photos` của sự kiện, đã nén local.
- **Panel mua ở 1440/1194 dài hơn viewport**: đáy card 926/900 và 852/834; CTA vẫn thấy, hàng chủ nhà cần cuộn 26/18 px. Chưa thử trên màn 900 px thật với zoom/OS UI.
- **390**: form dài, các field dưới cuộn trong scroller; bàn phím ảo chưa thử; bar ở 775 không phủ nhưng mép scrollport cắt field cuối — cần kiểm trên máy thật.
- **A/B bare chỉ đo ở 1440**: nút thử nằm trong caption ngoài embed; chưa đo bare ở 834/1194/390.
- **Section index ở đáy trang**: `#i-host` dừng ở 205 (max scroll), tab vẫn active `Chủ nhà`; chưa thử trên Safari với sticky + scroll-margin khác.
- **Vỏ chung `shell.md` chưa hợp nhất**: `shell.md` là bản Host (rail 200/232, header 56/60/60/64, dock 58); event dùng bản mỏng 76/84/54; `shell.md` vẫn ghi event “chưa áp”. Cần owner/ngày 8 quyết định hợp nhất hay giữ lệch; file này là lý do.
- **Các cụm khác là prototype của mission khác**: link local mở được, nhưng nội dung/trạng thái của họ không thuộc lần kiểm này; stage fallback `app thật` nếu thiếu.
- **Chưa kiểm tải chậm/ảnh lỗi**: ảnh local, đã chờ tải xong khi capture.
- **Không hỏi thêm câu nào**: câu chỗ giữ ghế đã có trên Glance (`sticky`); câu rail/bare là thử nghiệm của mission, cả hai đã dựng và đo, không cần hỏi.

## Tệp

```text
docs/prototypes/day-02-shell/event/
  index.html              # stage + header/rail/dock + 4 bước + A/B toggle
  screen.css              # 390 / 834 / 1194 / 1440 bằng @container + reduced motion
  screen.js               # state, hold 30 phút, ticket/QR, reset, deep link, shell
  photos/cover.jpg        # ảnh bìa thật (1600×1067)
  photos/gallery-1.jpg    # ảnh thật
  photos/gallery-2.jpg    # ảnh thật
  notes.md                # tệp này
docs/prototypes/day-02-shell/frames/
  event-01-{390,834,1194,1440}.png   # Event Detail
  event-02-{390,834,1194,1440}.png   # Reserve
  event-03-{390,834,1194,1440}.png   # Ticket đang giữ
  event-04-{390,834,1194,1440}.png   # Ticket đã xác nhận
  event-overview-1440.png            # 4 khung cạnh nhau, 1440×900
  capture.md                         # log chung; mục event 17 dòng
docs/prototypes/day-02-shell/shell.md  # vỏ Host dùng chung; không sửa
docs/prototypes/day-01-baseline/event/ # bản gốc; không sửa
src/, ios/, supabase/migrations        # không sửa
```

Script kiểm tạm (`check-day2.mjs`, `interact-day2.mjs`) đã xoá sau khi chạy; `shared/capture-stage.mjs` là script dùng chung, không sửa. Không commit, không push, không deploy.

## Icon loại trên hero + vé (2026-11-28)

- `hero-kicker` và `paper-kicker` (“Supper club · Quận 10”) giờ có glyph **supper** (nĩa/dao) của app,
  12 px trên hero và 11 px trên vé, `stroke-width: 1.7`, cùng bộ path với onboarding.
- Không thêm icon nào khác; giờ/địa điểm/giá vẫn là chữ.
- **Chưa kiểm:** chưa chụp lại `frames/`; tương phản glyph trên scrim ảnh chỉ suy từ `currentColor` trắng 0.85,
  chưa đo bằng mắt ở 390.
