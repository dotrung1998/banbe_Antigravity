# Event Detail · Reserve/Hold · Ticket — Ngày 1/8 · Cụm 3/5

Bản dựng **từ code hiện tại** theo `docs/prototypes/decisions/day-01.json` (`evt-base = code`, trả lời 2026-11-27). Không sửa `src/`, `ios/` hay migration; không deploy. Đây là một stage độc lập trong `docs/prototypes/day-01-baseline/event/`.

Một sự kiện thật: **`bunchay` — Bữa Chay Sân Gạch**, Thứ Bảy **28.11.2026**, 18:30–21:00 giờ Việt Nam, **380.000₫** một vé, **10 chỗ**, đọc ngày **2026-11-27**. Vé và QR trong bản này là **mẫu thiết kế**, ghi rõ bằng chữ và watermark, không dùng để vào cửa.

## Chạy

```bash
python3 -m http.server 4173 --bind 127.0.0.1 --directory docs/prototypes
# http://127.0.0.1:4173/day-01-baseline/event/index.html
```

`?embed=1` là chế độ 1:1 không thanh stage, dùng cho iframe và capture. `#b1`…`#b4` mở thẳng từng bước. `Làm lại` xoá `bb:event:state`, đưa về bước 1 và `#b1`.

## Giữ gì

**Từ code (chỉ đọc, `evt-base = code`):** luồng Event Detail → Reserve/Hold → Confirmed; giá và số chỗ thật; giữ chỗ 30 phút; chủ nhà xác nhận rồi QR mới mở; tên và ngày sinh cho từng vé; tên/email tài khoản; tối đa 6 vé mỗi người; banbe không thu tiền, chuyển khoản trực tiếp cho chủ nhà; hàng chủ nhà, ảnh bìa và ảnh sự kiện; thông tin loại sự kiện (thuần chay, không cồn, từ 16 tuổi, mặc thoải mái).

**Từ vỏ chung:** stage, bốn khung 390 / 834 / 1194 / 1440 + Cả 4, nút **Làm lại**, thanh 5 cụm, deep link `#bN`, `sessionStorage` key `bb:event:state`. Không `position: fixed`; mọi thứ nằm trong `.bb-screen`; chiều cao `100%`.

**Từ bản trong nhà (chỉ ngữ pháp, không copy pixel):** trang sự kiện serif trên ảnh lớn của Event Detail v2.3; tờ vé giấy có ngày, chỗ, giờ, mã, đường bấm và dải “what’s next” của ticket v2. Giữ vật liệu giấy/mực/đất nung và nhịp vé như một vật thể; bỏ pixel, story row và chuyển động cũ.

**Từ ngoài:** một cột đọc + cột hành động dính (Luma); một đường tiền rõ ràng `đơn giá × số lượng`, phí, tổng (Stripe Checkout). Không dán màn của app khác vào làm màn banbe.

## Đổi gì

- **Event Detail là trang sản phẩm, không phải card.** Ảnh bìa lớn, tên serif, con dấu ngày **28**, một dòng giá `380.000₫` cạnh `10 chỗ còn lại`, ba tile Ngày/Giờ/Địa điểm, rồi mới tới các mục đọc. CTA nằm cạnh giá và chỗ: card dính ở 834+, thanh đáy ở 390.
- **Reserve là một màn, không phải wizard.** Tài khoản, số vé, người tham dự và tóm tắt tiền ở cùng một chỗ; order card có đồng hồ `30:00` và câu “chưa trả tiền ở bước này”. 390 chỉ còn thanh đáy.
- **Ticket là một tờ giấy trên bàn.** Nền tối hơn, tờ vé có stamp, đường bấm, hai vết khía, QR và mã. Đang giữ thì QR **khoá** và đồng hồ chạy; xác nhận xong mới mở QR **mẫu**. Mỗi lần một vé, có pager cho 2 vé.
- **30 phút là trạng thái thật trong prototype.** Đồng hồ bắt đầu khi bấm giữ; hết hạn hiện `00:00`, stamp `HẾT HẠN`, QR vẫn khoá, nút xác nhận bị khoá, và có thể quay lại Reserve để giữ lại. Đây là mô phỏng `sessionStorage`, không gọi `hold_seats`.
- **QR mẫu không thể nhầm:** watermark `MẪU` trên QR, mã kết thúc `-MẪU`, dòng `QR mẫu · không dùng để vào cửa`, chân vé `vé mẫu cho bản thiết kế`, và ghi chú cạnh nút xác nhận.
- **Bốn khung là bốn bố cục thật**, không phải một cột 390 kéo giãn: 390 một cột + thanh đáy; 834 nội dung + cột reserve dính; 1194 thêm rail chỉ mục và trail sự kiện; 1440 cùng ba vùng trong trang tối đa 1200. Tất cả bằng `@container screen`; chỉ có một `@media` cho `prefers-reduced-motion`.
- **Chữ Việt thật, dữ liệu thật:** giá, ngày, giờ, chỗ, khu vực, chủ nhà, mô tả, thực đơn, greeting và ảnh lấy từ sự kiện `bunchay`. Không thêm màn không có trong app.

## Vì sao

Event Detail là nơi quyết định mua: người xem cần thấy **một sự kiện, một giá, một CTA** trong cùng một nhịp đọc. Vì vậy ảnh và con dấu ngày làm điểm thị giác, còn giá + số chỗ + CTA đứng cạnh nhau ở mọi khung. Vé là **vật thể**: nó phải trông như cầm được, có stamp và đường bấm, không phải một card thông tin. 30 phút giữ chỗ là khoảng căng của luồng, nên đồng hồ và QR khoá là điểm thị giác của màn vé; QR mẫu chỉ mở sau khi chủ nhà xác nhận.

## Bốn bước

| # | Màn | Nội dung | Điểm thị giác có chủ đích |
| --- | --- | --- | --- |
| 1 | Event Detail | Sự kiện thật, bìa, giá/chỗ, 3 tile, mô tả, thực đơn, chủ nhà, ảnh, cách giữ chỗ, link cụm | Ảnh sân gạch + tên serif + con dấu `28`; card reserve dính ở 834+ / thanh đáy 390 |
| 2 | Reserve | Tài khoản, số vé, người tham dự, order card, chính sách 30 phút | Order card có đồng hồ `30:00`, `2 × 380.000₫`, phí `0₫`, tổng `760.000₫` |
| 3 | Ticket · đang giữ | Status strip, tờ vé, QR khoá, mã mẫu, dải “what’s next”, side chuyển khoản | Tờ vé trên bàn + đường bấm + QR khoá + đồng hồ `29:59` |
| 4 | Ticket · đã xác nhận | Cùng tờ vé, stamp xanh, QR mẫu, mã `-MẪU`, giờ xác nhận, side vé của bạn | QR mẫu có watermark `MẪU` và dòng “không dùng để vào cửa” |

Bước 3 và 4 là **hai pha của cùng một màn vé**; app thật chuyển pha theo trạng thái booking, còn prototype dùng `#b3`/`#b4` để mở thẳng pha. Header luồng vẫn là `Bước 3/3`.

## Bố cục

| Khung | Cột | Ghi chú |
| --- | --- | --- |
| 390×844 | 1 | Hero 338, price lead, 3 tile; không rail/reserve; thanh đáy 68; vé một tờ, action dưới vé; QR 126 |
| 834×1194 | 2 | Hero 440; nội dung + reserve 318 dính `top: 24px`; không rail, không thanh đáy; tile dùng giá trị ngắn; Reserve 2 cột, order dính; vé 1fr + side 310; không trail |
| 1194×834 | 3 | Hero 320 trong lề 24; rail 206 + nội dung + reserve 326; tile giá trị dài; vé có trail ảnh sự kiện + tờ vé + side 310; dính |
| 1440×900 | 3 | Trang tối đa 1200; hero 400; rail 206 + nội dung + reserve 326; vé 1200; `h1` 64; tờ vé 556; **địa điểm xuống 2 dòng** để không cắt “Khu phố 4”, label tile bám đáy |

Ở 834/1194/1440, cột reserve dính trong vùng cuộn; ở 390 chỉ còn thanh đáy. Ở 390, order card bị ẩn để không có hai bản tóm tắt; ở 834+, order card là nơi duy nhất có CTA. Màn vé ở 834+ đặt tờ giấy giữa bàn; ở 390, tờ vé cuộn trong màn và CTA chính nằm trong tầm ngón tay.

## Giữ chỗ 30 phút

- Bấm `Giữ 2 chỗ` → chờ 760 ms → trạng thái `Đang giữ 2 chỗ`, đồng hồ bắt đầu, 460 ms sau mở màn vé. Tổng khoảng 1,2 giây mô phỏng.
- Đồng hồ `30:00` chạy mỗi giây; còn `29:59` sau giây đầu. Hết hạn: `00:00`, status `Đã hết 30 phút giữ chỗ`, stamp `HẾT HẠN`, QR vẫn khoá, nút xác nhận disabled.
- Đã hết hạn, quay lại Reserve vẫn thấy `Giữ 2 chỗ` và giữ lại được; state mới ghi đè state cũ.
- Reset xoá `bb:event:state`, đưa qty về 2, bỏ confirmed/hold, về bước 1. Sau reset key **không còn** (đã kiểm).
- `#b3` và `#b4` tự tạo state cần thiết khi mở thẳng; reload `#b3` vẫn còn hold. Đây là tiện ích prototype, không phải booking thật.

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

Giá hiển thị là VND, không có giá USD cho sự kiện này. `price_vnd` là minor units nên `380000` = `380.000₫`, không chia 100. Ba điểm dữ liệu thật dùng trong mọi khung: **id + ngày/giờ**, **giá 380.000₫**, **10 chỗ**.

### Mẫu thiết kế (không phải dữ liệu thật)

| Thứ | Giá trị mẫu |
| --- | --- |
| Người tham dự | Minh Anh (14.03.1996), Thu Hà (22.08.1998); email `minhanh@example.com`; các field này là mẫu |
| Mã vé | `BCH-7K4Q`, `BCH-9M2T`; hiển thị thêm `-MẪU` |
| QR | SVG sinh tại chỗ, watermark `MẪU`, không quét để vào cửa |
| Nội dung chuyển khoản | `BCH-7K4Q` — chỉ là mẫu; không có số tài khoản |
| Giờ xác nhận | Lấy từ đồng hồ máy theo giờ Việt Nam lúc bấm nút mô phỏng (frame: `28.11 · 03:03`) |
| Nút xác nhận | Mô phỏng chủ nhà; không gọi backend, không tạo vé thật |

## Liên kết cụm

- Thanh 5 cụm trỏ local: `../onboarding/index.html`, `../discover/index.html`, `../event/index.html`, `../me/index.html`, `../host/index.html`; mục Sự kiện có `aria-current="page"`.
- Trong trang: hai card `Khám phá` → `../discover/index.html` và `Của tôi` → `../me/index.html`; link `Nhắn Nhà Chung` và `Xem lịch của bạn` → `../me/index.html`.
- Cả năm file `index.html` của năm cụm đã có trong `day-01-baseline/`; không có 404 khi mở local. Các link vẫn giữ `data-app` để stage rơi về app thật nếu một cụm bị thiếu sau này.
- `https://www.banbe.app/event/bunchay` trả 200 ngày 2026-11-27; nút `Mở trên banbe` là link production duy nhất trong màn.

## Nguồn

### 1. Luma — event page

- URL: https://lu.ma — đọc **2026-11-27**.
- Học: một cột đọc + một cột hành động; giá và số chỗ nằm cạnh CTA; trang sự kiện không biến thành lưới card khi màn rộng.
- Giữ: ảnh bìa lớn, nhịp đọc một cột, card reserve dính ở 834/1194/1440, thanh đáy ở 390, cặp giá–chỗ cạnh CTA.
- Bỏ: luồng tài khoản/calendar và các component cụ thể của Luma; không copy pixel.

### 2. Stripe Checkout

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

## Đã kiểm

| Hạng mục | Cách kiểm | Kết quả |
| --- | --- | --- |
| Dữ liệu thật | `https://www.banbe.app/event/bunchay` (200); `events` + `get_public_event_fill`; `group-f-events.json` | **Pass** ngày 2026-11-27: `bunchay`, 28.11.2026 18:30–21:00, 380.000₫, 10 chỗ, booked 0, Quận 10 · Khu phố 4, Nhà Chung, 3 ảnh thật |
| 4 khung × 4 bước | Chromium headless, `?embed=1&step=N&capture=1`, viewport đúng 390×844 / 834×1194 / 1194×834 / 1440×900 | **Pass 16/16**: `scrollWidth === clientWidth`; đúng section hiện; 0 ảnh vỡ; 0 console/page error |
| Luồng | Detail → Reserve → Hold → Ticket; đo countdown, QR, mã, stamp; pager sang vé 2 | **Pass**: 29:59; QR khoá khi giữ; xác nhận mở QR mẫu; mã `BCH-7K4Q-MẪU`; pager `Thu Hà` / `BCH-9M2T-MẪU` |
| 30 phút hết hạn | Seed `holdStart` 31 phút trước, mở `#b3` | **Pass**: `Đã hết 30 phút giữ chỗ`, `00:00`, stamp `HẾT HẠN`, QR khoá, nút xác nhận disabled; quay lại Reserve, `Giữ 2 chỗ` vẫn bật; giữ lại được |
| Làm lại | Từ `#b4`, bấm `[data-reset]` | **Pass**: về bước 1, `#b1`, qty 2, `bb:event:state` **null** |
| Deep link + Back + Esc | `#b1`…`#b4`; `#b3` reload; browser Back; Esc ở bước 2 | **Pass**: `#b3` còn hold sau reload; Back về `#b1`; Esc về bước 1 |
| Chạm 390 | Quét mọi button/a/input hiện ở 4 bước, đo hộp | **Pass**: 0 control < 44 px (6 / 9 / 5 / 5 control) |
| Focus / bàn phím | Tab, Enter, Esc; `:focus-visible` | **Pass**: Tab thấy outline; `:focus-visible` 2 px clay-ink; Esc lùi bước khi không ở input |
| Reduced motion | `prefers-reduced-motion: reduce`, mở bước 4 | **Pass**: stamp không animation (`animation-name: none`, duration 0s), QR mẫu vẫn hiện, 0 lỗi |
| Liên kết cụm | 5 nav local + 2 cross card + link `me` | **Pass**: cả 5 `index.html` có thật; `aria-current="page"` ở Sự kiện; không 404; production event 200 |
| Cú pháp / CSS | `node --check screen.js`; đếm ngoặc CSS | **Pass**: JS OK; 475 `{` / 475 `}` |
| Ảnh | 16 frame + 1 overview; đã xem overview + cả 16 frame | **Pass**: 17 PNG trong `frames/`; ảnh thật, không ảnh vỡ |

Frame chụp ngày **2026-11-27 (UTC; 28.11.2026 03:xx giờ Việt Nam)**. `capture.md` ghi URL, bước, khung, ngày.

## Chưa kiểm

- **Chưa chạy trên iPhone/iPad/Safari thật**: mới Chromium headless ở 4 viewport; chưa kiểm touch, safe-area, scroll momentum, font fallback trên iOS.
- **Chưa test screen reader/VoiceOver**, tương phản từng cặp màu, hay dark mode (màn không có dark mode). Mới kiểm Tab/Enter/Esc và outline.
- **Chưa nối backend**: hold là `sessionStorage`, không gọi `hold_seats`; không chuyển khoản, không thu tiền, không tạo vé; nút xác nhận là mô phỏng; QR là SVG mẫu, không quét.
- **30 phút hết hạn kiểm bằng seed**, không chờ thật 30 phút; giờ xác nhận lấy từ đồng hồ máy, không phải giờ chủ nhà xác nhận thật.
- **Dữ liệu là ảnh chụp 2026-11-27**: nếu production đổi giá/ngày/chỗ hoặc xoá sự kiện, frame và link có thể khác; `booked = 0` tại thời điểm đọc.
- **Ảnh thật nhưng chưa xác nhận quyền/credit với host**: cover và gallery lấy từ `photos` của sự kiện, đã nén local.
- **Các cụm khác là prototype của mission khác**: link local mở được file, không phải app thật; `data-app` vẫn là fallback.
- **Bố cục 1440**: cột đọc 456 px, tile địa điểm xuống 2 dòng và label bám đáy; 834/1194/1440 đặt tờ vé giữa bàn, còn nhiều khoảng trống — chủ ý, chưa xem trên iPad thật.
- **Chưa kiểm tải chậm/ảnh lỗi**: ảnh local, đã chờ tải xong khi capture.
- **Không hỏi thêm câu nào**: `evt-base = code` đã trả lời trên Glance; không có thay đổi bố cục nào cần hỏi.

## Tệp

```text
docs/prototypes/day-01-baseline/event/
  index.html              # stage + 4 section + 5 cụm + reserve/ticket
  screen.css              # 390 / 834 / 1194 / 1440 bằng @container + reduced motion
  screen.js               # state, hold 30 phút, ticket/QR, reset, deep link
  photos/cover.jpg        # ảnh bìa thật (1600×1067)
  photos/gallery-1.jpg    # ảnh thật
  photos/gallery-2.jpg    # ảnh thật
  notes.md                # tệp này
docs/prototypes/day-01-baseline/frames/
  event-01-{390,834,1194,1440}.png   # Event Detail
  event-02-{390,834,1194,1440}.png   # Reserve
  event-03-{390,834,1194,1440}.png   # Ticket đang giữ
  event-04-{390,834,1194,1440}.png   # Ticket đã xác nhận
  event-overview-1440.png            # 4 khung cạnh nhau
  capture.md                         # URL, bước, khung, ngày
docs/prototypes/day-01-baseline/research/sources.md
```
