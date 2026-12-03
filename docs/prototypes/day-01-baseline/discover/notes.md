# Khám phá · Ngày 1/8 — Home + Browse/Search + Map

Home, Danh sách (Browse by type), Tìm và Bản đồ là bốn cửa vào **cùng một tập bảy buổi thật**.
Tab thời gian, loại, khu vực và từ khoá nằm trong một state chung (`bb:discover:state`), nên lọc ở
đâu thì ba nơi kia đổi theo. Số trên bong bóng bản đồ luôn bằng số dòng của danh sách.

## Bốn bước

1. **Home** — ba tab *Dành cho bạn · Tối nay · Cuối tuần*, hero serif, dải tuần bảy ngày có chấm
   đếm, một lead card lớn rồi các dòng; panel phải giữ *Tối nay*, *Cuối tuần*, *Bản đồ*, *Theo loại*.
2. **Danh sách** — thời khoá biểu theo ngày, chips **loại** và **khu vực** lọc tại chỗ, panel chỉ mục
   theo loại/khu vực. Đây là “Browse by type” thật: chọn loại không rời màn, không có lưới trung gian.
3. **Tìm** — ô tìm thật (gõ “nhạc” ra đúng 2 buổi), gợi ý loại/khu vực kèm số, rồi
   **“Xem N kết quả trên bản đồ”** mang nguyên từ khoá sang Map.
4. **Bản đồ** — toàn màn, danh sách là overlay; pin đặt ở tâm toạ độ thật của từng khu vực.
   Chạm một pin: danh sách lọc còn đúng số của pin, các pin khác thành chấm rỗng không số.

## Bố cục — khác biệt thật giữa bốn khung

| Khung | Home / Danh sách / Tìm | Bản đồ |
| --- | --- | --- |
| 390×844 | một cột; panel xuống dưới; lead 268 px; tap ≥ 32 px (đo tự động) | map toàn màn; sheet đáy peek 36%, mở 86%; list cuộn trong sheet |
| 834×1194 | feed + panel 288 px bên phải | map toàn màn; panel nổi 370 px bên trái, list cuộn riêng |
| 1194×834 | rail 190 + feed + panel 285 | map toàn màn; panel nổi 370 trái; nhãn bản đồ lệch sang phải |
| 1440×900 | shell **1280** (lề 80), rail 200 + feed 620 + panel 336; card không giãn | map toàn màn; panel nổi 384 trái; search/lens đặt trong dải 424→1420 |

Mỗi màn có một điểm thị giác có chủ đích: Home là **lead card** (ảnh thật, serif trắng trên scrim tối);
Danh sách là **tiêu đề 52 px + đường kẻ đen dưới mỗi ngày**; Tìm là **tiêu đề serif của từ khoá**;
Map là **bong bóng đất nung trên bản đồ giấy**.

## Giữ gì, đổi gì, vì sao

- **Giữ từ code** (`src/lib/homeDiscovery.js`, `MapExplore.jsx`): cửa sổ giờ theo múi giờ địa điểm —
  Tối nay **17:00 hôm nay → 04:00 mai**, Cuối tuần **T6 17:00 → T2 00:00**; For You xếp trong từng
  ngày, buổi khớp sở thích trước rồi theo giờ; không có nút “Search here”.
- **Giữ từ archive Home v3.2**: hero serif + dải tuần có chấm; **bỏ** “Your events”, carousel và
  các khối trang trí; **thêm** panel bốn thẻ và lead card vì feed một cột cần một điểm neo.
- **Giữ từ archive map-options-v5**: pin + danh sách overlay; **đổi**: bubble gộp theo *khu vực*
  (không theo cụm tự động), số = số dòng, pin khác thành chấm rỗng khi lọc, sheet kéo được bằng nút.
- **Đổi so với code**: Browse by type lọc tại chỗ thay vì mở danh sách mới; Map không có “Search here”;
  search trả kết quả theo loại/tên/khu vực và dẫn sang Map với đúng tập đó.
- Không copy pixel archive; dùng token giấy/mực/clay của vỏ stage, serif của app cho tiêu đề.

## Dữ liệu thật (đọc production 2026-11-27)

Bảy sự kiện `status = live`, `tz = Asia/Ho_Chi_Minh`, đọc từ Supabase REST production; giờ là giờ
địa điểm. Trang thật: `https://www.banbe.app/event/<id>`.

| id | tên | bắt đầu | kết thúc | khu vực | loại | giá |
| --- | --- | --- | --- | --- | --- | --- |
| `chophien` | Chợ Phiên Sân Thượng | T7 28.11 · 16:00 | kết thúc mở | Quận 1 | pop-up | miễn phí |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11 · 18:30 | 21:00 | Quận 10 | supper club | 380.000₫ |
| `saxsang` | Sax Buổi Sáng | CN 29.11 · 10:00 | 12:00 | Thảo Điền | nhạc | 150.000₫ |
| `tranhtoi` | Tràng Tối Acoustic | T2 30.11 · 20:00 | 22:30 | Quận 1 | nhạc | 220.000₫ |
| `gomxanh` | Gốm Xanh Biên Hoà | T3 01.12 · 18:00 | 21:00 | Quận 1 | phòng tranh | 120.000₫ |
| `phimcu` | Phim Cũ, Ảnh Mới | T4 02.12 · 17:00 | 21:00 | Quận 5 | phòng tranh | 90.000₫ |
| `maydo` | Một Buổi May Đo | T5 03.12 · 15:00 | 18:00 | Bình Thạnh | thời trang | 650.000₫ |

Năm khu vực (tâm = trung bình toạ độ thật của các buổi trong khu vực, không phải tâm quận):
**Quận 1** 3 buổi (10.7749, 106.6965) · **Quận 10** 1 (10.7734, 106.6679) ·
**Thảo Điền** 1 (10.8031, 106.7354) · **Quận 5** 1 (10.7548, 106.6667) · **Bình Thạnh** 1 (10.8029, 106.7095).

**Đồng hồ prototype**: `NOW = 12:00 ICT, thứ Bảy 28.11.2026` (05:00Z), cố định để cả ba tab có dữ
liệu thật — For You 7, Tối nay 1, Cuối tuần 3. Đây là đồng hồ của bản dựng, không phải “hôm nay”.
`seats_remaining` **không hiển thị** (note 50: cột này không giảm, hiển thị sẽ sai).

Bản đồ: tiles **Esri World Light Gray** (không cần khoá), tải một lần bằng `map-build.mjs` thành hai
plate thật — `photos/map-saigon-tall.jpg` 612×1346 (z13) cho 390 và `photos/map-saigon.jpg`
1981×2052 (z14) cho ≥834 — rồi nhuộm giấy bằng CSS. Ghi công **© Esri · HERE · Garmin · OSM** ngay
trên bản đồ. (Lần đầu dùng CARTO thì tile trả về watermark “API KEY REQUIRED”, nên đã đổi.)

## Nguồn

| Nguồn | URL | Đọc | Học gì | Giữ gì | Bỏ gì |
| --- | --- | --- | --- | --- | --- |
| Luma Discover | https://lu.ma/discover | 2026-11-27 | hàng sự kiện trên màn rộng: ảnh bìa, thời gian, không kéo card | nhịp card + giờ địa phương + một lead lớn | feed vô tận, hero “thành phố nổi bật” |
| Airbnb | https://airbnb.com | 2026-11-27 | map + list là cùng một tập kết quả; panel thay vì chuyển trang | panel/list overlay, lọc tại chỗ, số đếm trên bản đồ | widget đặt chỗ, bản đồ làm mặc định |
| Trong nhà (không copy pixel) | `archive/banbe-home-v3.2-standalone.html`, `archive/map-options-v5.html` | 2026-11-27 | hero serif + dải tuần; pin + list overlay | ngữ pháp đó, đổi theo dữ liệu thật | pixel, carousel, “Search here”, cụm tự động |

## Đã kiểm

- `node check-frames.mjs --url …`: **16/16 frame ok** — không console error, `scrollWidth === clientWidth`,
  không ảnh vỡ, control ≥ 32 px ở 390, **5 pin / 7 dòng** khớp, không pin nào nằm dưới sheet, dòng trong
  sheet không bị bóp. Kiểm thêm trạng thái lọc: chạm pin Quận 1 → **1 điểm · 3 dòng**, tiêu đề
  “3 buổi ở Quận 1”, cả 3 dòng đều thuộc Quận 1. (Sheet sự kiện trước đây mở trên nền trong suốt vì
  `.dsc-layer` nằm ngoài `.bb-screen` và không nhận token; đã đưa token lên cả hai selector — ảnh
  `discover-sheet-*` chụp lại sau khi sửa, card giấy đặc, chữ đọc được.)
- `node check-flow.mjs --url …`: mở thẳng `#b2/#b3/#b4`; tab 7/1/3 với lead đúng (Tối nay =
  Bữa Chay 18:30, Cuối tuần = Chợ Phiên); xoá chip thời gian về For You; nút kính lúp mở Tìm;
  gõ “nhạc” → 2 kết quả → “Xem 2 kết quả trên bản đồ” → 2 dòng, 2 điểm; chạm pin → 1 dòng;
  xoá chip khu vực → 2; mở card bằng Enter/click và đóng sheet bằng **Escape**; **Làm lại** từ Map
  trả về Home sạch (không chip, không bộ lọc trong sessionStorage); không console error.
- **Link cụm khác**: bấm “Mở ở cụm Sự kiện” ở **390 / 834 / 1194 / 1440** — tới
  `../event/index.html` (200, tiêu đề “Sự kiện · Ngày 1/8”, 4 bước), Back về Home vẫn ở tab **Tối nay**
  với đúng 1 buổi; không console error. Cùng lúc kiểm nav **Onboarding** (`../onboarding/index.html`) là link sống.
- Ảnh: đã xem trực tiếp 390/834/1194/1440 cho Home, Danh sách, Bản đồ; tab Tối nay/Cuối tuần;
  search đã gõ; map đã lọc; sheet sự kiện (390/1440); overview.

## Chưa kiểm

- Safari/iOS 16.2 thật và Firefox; chỉ chạy Chromium. Chưa thử zoom 200%, 320 px, screen reader,
  hay đi hết thứ tự Tab bằng bàn phím (mới kiểm Escape và phím ←/→ của tab).
- Link cụm Sự kiện mới kiểm *đến nơi*: trang 200, tiêu đề, 4 bước, quay lại giữ state; chưa đi hết
  các bước bên trong cụm Sự kiện (ngoài phạm vi cụm này).
- Kéo sheet bằng tay (chỉ nút “Mở danh sách”/“Thu gọn”), pinch trên thiết bị thật (chỉ nút +/− và
  lăn chuột), và giật/kéo bản đồ bằng ngón.
- Dữ liệu là ảnh chụp production ngày 27.11.2026; sẽ lệch khi production đổi. Giá/giờ không tự cập nhật.
- Nội dung ảnh cover lấy từ `onboarding/photos/` (cùng bộ 7 buổi), không phải ảnh mới của từng buổi.

## Liên kết cụm khác

- **Trong màn, ở mọi khung**: mở một card (Home, Danh sách, hoặc list trong Bản đồ) → sheet sự kiện
  có hàng **“Mở ở cụm Sự kiện →”** trỏ `../event/index.html`, trang thật của **cụm 3/5** trong repo
  (HTTP 200, tiêu đề “banbe prototype · Sự kiện · Ngày 1/8”, 4 bước). Chọn cụm Sự kiện vì đó là màn
  tự nhiên tiếp theo sau một card và là cụm kế tiếp trong cùng ngày; khi bấm rồi Back, tab/thời gian
  của Discover còn nguyên (`bb:discover:state`). Ảnh: `discover-sheet-390/834/1440.png`.
- **Trên vỏ**: nav 5 cụm có **Onboarding** (`../onboarding/index.html`, cụm 1/5) là link nội bộ sống;
  rail trái (≥1194) lặp lại link này. **Của tôi / Host** vẫn trỏ app thật và mang nhãn “app thật”.
- **Bằng chứng**: `check-flow.mjs` bấm link ở **390, 834, 1194, 1440** — link hiện, điều hướng tới
  trang Sự kiện, `Back` về đúng Home với tab **Tối nay** còn nguyên (chip + lead Bữa Chay Sân Gạch),
  không console error ở cả bốn khung.

## Tệp

`index.html` · `screen.css` · `screen.js` · `notes.md` · `photos/` (7 cover + 2 map plate) ·
`map-build.mjs` (dựng lại plate từ Esri) · `check-frames.mjs` (audit bốn khung) ·
`check-flow.mjs` (đi lại bằng tương tác) · `capture-discover.mjs` (chụp frame + ghi `frames/capture.md`).
