# Khám phá · Ngày 3/8 — bảy trạng thái trên chín bản ghi thật

Cùng vỏ Ngày 2, thêm **một dải trạng thái** dưới band: bảy bước, mỗi bước một URL,
mỗi bước một tình huống xấu có thật. Mục tiêu không phải vẽ thêm màn đẹp mà để
Home/Browse/Search/Map **đứng được** khi dữ liệu trống, hết chỗ, bị huỷ, người xem
là khách hoặc là host.

## Quyết định & phạm vi

- `docs/prototypes/decisions/day-03.json` **không tồn tại** trong workspace này.
  `dis-base` vì thế lấy từ `docs/prototypes/decisions/day-01.json`: **`code`** —
  dựng tiếp từ code hiện tại, không dựng lại từ ảnh.
- Bản trước là `docs/prototypes/day-02-shell/discover/`; thư mục này được copy
  nguyên rồi mới sửa. Không sửa `src/`, `ios/`, migration. Không deploy.
- Bảy bước thay vì ba bốn bước Ngày 2, vì mỗi lens/trạng thái cần một màn thật:
  khách, tối nay trống, khu vực trống, tìm 0, bản đồ 0 pin, thành viên đã lưu, host.
- Ảnh trong `frames/` là ảnh chụp màn thật của prototype, không phải ảnh app khác
  dán vào. Bản ghi đóng (hết chỗ / đã huỷ) không có cover trong repo nên dùng
  **dải trạng thái chữ**, không mượn ảnh của buổi khác.

## Giữ gì từ Ngày 2

- **Một band** `banbe · Sài Gòn · search / map / avatar`; không thêm band thứ hai.
- **Một hàng nội dung** ở Browse: kicker, tiêu đề, phạm vi, số buổi, chip lọc.
- **Card ảnh-trên**, stub ngày, kicker loại · khu vực, tên serif, giờ địa điểm, giá;
  lead biên tập duy nhất ở Home.
- **Panel phải** chỉ ở Home, chỉ từ 1194; Browse/Tìm/Bản đồ dùng trọn chiều ngang.
- **Dock 5 cụm** (Home · Lịch · + · Hộp thư · Tài khoản) ở **cả bốn khung**, đúng
  như vỏ Ngày 2; Home sáng. Không thay bằng một thanh khác.
- **Bản đồ + danh sách cùng một tập kết quả**, bong bóng = số dòng của khu vực;
  sheet nổi; không có “Search here”.
- **Giờ theo `Asia/Ho_Chi_Minh`**, đồng hồ cố định **12:00 ICT, thứ Bảy 28.11.2026**;
  giá đọc thẳng là đồng, không nhân/chia.

## Đổi gì, vì sao

- **Dải trạng thái 7 chip + lens Khách/Thành viên/Host** ngay dưới band. Chip đổi
  `#bN`; lens đổi cách đọc cùng dữ liệu, không đổi bản ghi. Ở 390 dải thành hai
  hàng (lens trên, chip dưới); từ 834 một hàng. Chip đang chọn tự vào tầm nhìn.
- **Chín bản ghi**: 7 production `status=live` + 2 catalogue có trạng thái đóng
  (`fanci` hết chỗ, `bandai` huỷ 5 giờ trước). Thêm hai bản ghi này là cách duy
  nhất để thấy trạng thái đóng bằng dữ liệu thật của app, vì query discovery
  production chỉ lấy `status='live'`.
- **Home khách**: banner “Bạn đang xem với tư cách khách” đặt trên hero, không
  chặn nội dung; khách vẫn mở được card, sheet sự kiện, bản đồ, tìm kiếm. Nút lưu
  mở đúng lời nhắc đăng nhập (copy từ `GuestPromptSheet` / `guestAccess`).
- **Home tối nay trống**: Thảo Điền là khu vực thật, tối nay 0 buổi; nói rõ 1 buổi
  ở khu vực khác và 1 buổi cuối tuần tại đây, kèm ba lối ra. Panel phải (≥1194)
  đổi thành “Trạng thái trống”, không giả vờ có một buổi đang chọn.
- **Browse khu vực trống**: Gò Vấp có trong `AREA_COORDS` nhưng 0 buổi tuần này.
  Hàng **loại** luôn hiện (6 chip, đếm toàn thành phố), hàng **khu vực** có đủ 7
  chip; chọn một loại sẽ trả khu vực về “Tất cả” để không kẹt ở tổ hợp 0 × 0.
  Lối ra: xem tất cả 9 buổi, mở bản đồ, về bảng tin.
- **Tìm “jazz”**: 0 kết quả; giữ đúng câu của code (“Không có kết quả cho …”,
  “Thử một từ ngắn hơn, tên khu vực, hoặc một danh mục.”), thêm nút xoá và 5 loại
  thật làm lối ra. Mục “Tìm gần đây” đổi thành **“Gợi ý tìm”** vì prototype không
  có lịch sử tìm thật; 4 từ là gợi ý thao tác, không phải lịch sử của máy.
- **Bản đồ Gò Vấp**: 0 pin, 0 dòng; sheet nói “Không có pin nào ở Gò Vấp.” và
  “Tuần này 8 buổi đang mở nằm ở 5 khu vực khác.”; nút bỏ lọc đưa về **5 pin /
  8 dòng**. Không có nút “Search here” giả.
- **Thành viên**: “Đã lưu 2 buổi · mở trong Lịch của bạn”, tim đã lưu trên card;
  bỏ lưu được tại chỗ. Hai buổi là **kịch bản người xem** (`bunchay`, `saxsang`),
  không phải số đọc từ bảng `favorites`.
- **Host**: strip “Bạn tổ chức · Nhà Chung · 7 buổi đang mở trong tuần này · 2 buổi
  hôm nay”; 6 row-card + lead mang dấu “Bạn tổ chức”; panel có khối Host. Buổi của
  chính host không bị gắn “Đã lưu” để không lẫn hai vai.
- **Card đóng**: `fanci` / `bandai` dùng dải chữ HẾT CHỖ / ĐÃ HỦY thay ảnh; trạng
  thái, giờ, giá vẫn đọc được; mở sheet có lối sang cụm Sự kiện (và nhắn host với
  hết chỗ). Không mượn ảnh, không vẽ QR hay số chỗ.
- **Panel trống** không còn câu “chọn một buổi ở danh sách bên trái” khi danh sách
  rỗng; nó nói rõ đang trống và đưa hai lối ra có số thật.
- **Host cluster Ngày 3 chưa có `host/index.html`** (chỉ `.gitkeep`), nên mọi link
  Host trong màn và trong dock trỏ **app thật** `https://www.banbe.app/projects`,
  có nhãn `app thật`. Các link nội bộ còn lại (`event`, `me`, `onboarding`) đều
  tồn tại và đã HEAD 200. Đây là link production duy nhất trong màn.

## Bảy trạng thái

Mỗi dòng là một chip trong dải; URL công khai là `?embed=1&step=N`, deep link là
`#bN`. Ảnh tương ứng `frames/discover-0N-{390,834,1194,1440}.png`.

| # | URL | Màn · lens | Dữ liệu tạo trạng thái | Lối ra |
| --- | --- | --- | --- | --- |
| 1 | `#b1` | Home · khách | 9 buổi; `fanci` hết chỗ, `bandai` đã huỷ 5 giờ trước; banner khách | Đăng nhập; mở sheet; lưu → lời nhắc; mọi card vẫn xem được |
| 2 | `#b2` | Home · Tối nay · Thảo Điền | 0 buổi tối nay tại đây; 1 buổi tối nay toàn thành phố (`bunchay`); 1 buổi cuối tuần tại đây (`saxsang`) | Xem cuối tuần ở Thảo Điền (1); xem tối nay toàn thành phố (1); về bảng tin |
| 3 | `#b3` | Browse · Gò Vấp | 0 buổi trong tuần; Gò Vấp là khu vực thật, 0 bản ghi | Xem tất cả 9 buổi; chọn loại (Nhạc 2…); mở bản đồ; về bảng tin |
| 4 | `#b4` | Tìm · “jazz” | 0 kết quả; không bản ghi nào khớp `jazz` | Xoá từ khoá; 5 loại thật; về bảng tin |
| 5 | `#b5` | Bản đồ · Gò Vấp | 0 pin, 0 dòng; 8 buổi đang mở ở 5 khu vực khác | Bỏ lọc khu vực → 5 pin / 8 dòng; về bảng tin |
| 6 | `#b6` | Home · thành viên | 2 buổi đã lưu: `bunchay`, `saxsang`; các buổi khác bình thường | Bỏ lưu tại tim; mở Lịch của bạn; mở chi tiết |
| 7 | `#b7` | Home · host | 7 buổi của `org_a96236c5` (“Nhà Chung”); 2 buổi hôm nay (`chophien`, `bunchay`) | Mở cụm Host · app thật; mở chi tiết; về bảng tin |

Lens mặc định: 1–2 khách, 3–6 thành viên, 7 host. Đổi lens trong cùng bước được;
chip trạng thái giữ nguyên bước.

## Bốn khung & số đo

Đo bằng Chromium 1:1, `deviceScaleFactor=1`, reduced-motion, viewport đúng khung,
ngày 2026-11-29.

| Khung | Band | Dải trạng thái | Main | Panel | Feed | Lead | Dock |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 390×844 | 61 px | **107 px**, 2 hàng | 390 × 580 | không | **1 cột**, card 354 | 354 × 268 | 360 × 64, 5 slot |
| 834×1194 | 64 px | 63 px, 1 hàng | 834 × 1067 | không | **2 cột**, card 385 | 786 × 330 | 380 × 66, 5 slot |
| 1194×834 | 66 px | 63 px, 1 hàng | 884 | **310 px** (Home 1,2,6,7) | **2 cột**, card 406 | 828 × 220 | 380 × 66, 5 slot |
| 1440×900 | 67 px | 63 px, 1 hàng | 944 | **336 px** (Home 1,2,6,7) | **2 cột**, card 432 | 880 × 262 | 380 × 66, 5 slot |

- Ở 1440 cả khung đọc rộng **1280**, đặt từ x=80; main 944 + panel 336. Không kéo
  card hết chiều ngang.
- `scrollWidth === clientWidth` ở cả bốn khung, cả bảy bước; không tràn ngang.
- Mọi chip trạng thái và nút lens cao **44 px**; dock 5 slot; panel chỉ mở đúng
  bốn bước Home ở ≥1194, không mở ở Browse/Tìm/Bản đồ.
- Ở 390 hàng 7 chip cuộn ngang; chip đang chọn được đưa vào tầm. Ảnh b7 có thể bắt
  đầu từ chip 3 vì chip 7 ở cuối hàng — đó là cuộn có chủ ý, không phải mất chip.

## Dữ liệu thật

Đồng hồ cố định **12:00 ICT, thứ Bảy 28.11.2026**. Bảy dòng production đọc ngày
**2026-11-27**, đều `status='live'`, `visibility='public'`, organizer
`org_a96236c5`; hai dòng catalogue đọc từ `src/data/events.js` (`STATUS`).

| id | Tên | Bắt đầu (ICT) | Kết thúc | Khu vực | Loại | Giá | Nguồn / trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `chophien` | Chợ Phiên Sân Thượng | T7 28.11 · 16:00 | kết thúc mở | Quận 1 | Pop-up | Miễn phí | production · live |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11 · 18:30 | 21:00 | Quận 10 | Supper club | 380.000₫ | production · live |
| `saxsang` | Sax Buổi Sáng | CN 29.11 · 10:00 | 12:00 | Thảo Điền | Nhạc | 150.000₫ | production · live |
| `tranhtoi` | Trăng Tối Acoustic | T2 30.11 · 20:00 | 22:30 | Quận 1 | Nhạc | 220.000₫ | production · live |
| `gomxanh` | Gốm Xanh Biên Hoà | T3 01.12 · 18:00 | 21:00 | Quận 1 | Phòng tranh | 120.000₫ | production · live |
| `phimcu` | Phim Cũ, Ảnh Mới | T4 02.12 · 17:00 | 21:00 | Quận 5 | Phòng tranh | 90.000₫ | production · live |
| `maydo` | Một Buổi May Đo | T5 03.12 · 15:00 | 18:00 | Bình Thạnh | Thời trang | 650.000₫ | production · live |
| `fanci` | Fanci: Đêm Thử Đồ | CN 29.11 · 19:00 | kết thúc mở | Quận 1 | Thời trang | 500.000₫ | catalogue · live + `soldOut` |
| `bandai` | Bàn Dài №4 | T2 30.11 · 19:00 | kết thúc mở | Thảo Điền | Supper club | 1.200.000₫ | catalogue · `cancelled`, `cancelledHoursAgo: 5` |

- **Đếm tab**: Dành cho bạn **9**, Tối nay **1** (`bunchay`; `chophien` 16:00 đã
  trước cửa sổ 17:00), Cuối tuần **4** (`chophien`, `bunchay`, `saxsang`, `fanci`).
- **Khu vực**: Quận 1 4 · Quận 10 1 · Thảo Điền 2 · Quận 5 1 · Bình Thạnh 1 ·
  Gò Vấp **0**. Tổng 9.
- **Loại**: Supper club 2 · Nhạc 2 · Phòng tranh 2 · Thời trang 2 · Pop-up 1.
- **Bản đồ**: bỏ `bandai` (cancelled) → **8 dòng live**, 5 khu vực, pin 4 · 1 ·
  1 · 1 · 1; `fanci` vẫn nằm trong 8 vì `status='live'` + soldOut. Tổng bong bóng
  = 8, đã kiểm.
- **Host**: 7 dòng production đều thuộc `org_a96236c5`, 2 buổi hôm nay; 2 dòng
  catalogue thuộc Fanci/Bàn Dài, không phải của host.
- **Giá**: các số trong fixture là đồng; không nhân/chia minor unit, không làm
  tròn. Không hiển thị `seats_remaining` vì fixture không có; hết chỗ là cờ
  `soldOut` của catalogue.
- **Ngày catalogue**: `src/data/events.js` dùng ngày tương đối (`Th 5, 09.07` /
  `Th 6, 10.07`); prototype re-anchor theo `catalogStartMs` thành **CN 29.11** và
  **T2 30.11**, 19:00, đúng quy tắc của app. Đây **không phải** dòng production
  mới đọc từ Supabase.

### Caveat quan trọng về huỷ

Query discovery production lọc `status='live'`, nên một sự kiện `cancelled` **không
xuất hiện** trong Home/Browse/Map thật. Card `bandai` trong bản này lấy từ catalogue
tĩnh của app (`STATUS.cancelled`), không phải một dòng production. Tương tự, `fanci`
là catalogue `soldOut`; 7 dòng production không có buổi hết chỗ. Nếu chỉ dùng
production, hai trạng thái đóng này sẽ **chưa có** trong discovery — đây là lý do
bản ghi catalogue được dùng thay vì bịa một event mới.

## “Chưa có” — không vẽ

| Trạng thái | Vì sao không dựng |
| --- | --- |
| **Giữ chỗ hết hạn** trên Discover | `bookings.status='expired'` / `payment_state='expired'` chỉ có UI ở Vé/PaymentDetails; Discover không có booking. Ghi “chưa có”, không vẽ một banner hết hạn giả. |
| **Sự kiện cancelled thật trong discovery** | Query production chỉ lấy `status='live'`; chỉ catalogue `bandai` có. Card này được ghi nguồn catalogue, không nhận là production. |
| **Loading / error state** | Không có component/route tương ứng trong bốn màn này; không vẽ skeleton hay màn lỗi giả. |
| **Guest có feed cá nhân hoá** | Khách xem cùng 9 buổi; không có “6 buổi khớp sở thích” cho tài khoản khách. |
| **Saved đọc từ DB** | Bảng `favorites` không được truy vấn; 2 buổi đã lưu là kịch bản của người xem, các id là thật. |
| **Host quản lý ngay trong Discover** | Chỉ có strip + link sang Host (app thật); không có nút sửa/xoá/doanh thu trong cụm này. |
| **Danh sách chờ** | App chỉ có chat với host, không có waitlist UI; nút “Nhắn host” không hứa một danh sách. |
| **Lịch sử tìm** | Prototype không có local history; “Tìm gần đây” đã đổi thành “Gợi ý tìm”, không giả lịch sử. |
| **Số chỗ còn lại** | `seats_remaining` không có trong fixture; chỉ có cờ hết chỗ. |

## Nguồn

Đọc ngày **2026-11-29**. Nguồn ngoài chỉ học cách giải quyết cùng một việc; không
copy pixel, không dán màn app khác.

| Nguồn | URL / đường dẫn | Học gì | Giữ gì | Bỏ gì |
| --- | --- | --- | --- | --- |
| **Luma Discover** | <https://lu.ma/discover> | Hàng sự kiện trên màn rộng: ảnh bìa, giờ địa phương, nhịp ngày; không kéo card | Ảnh-trên, stub ngày, giờ theo nơi diễn ra, lead biên tập | Feed vô tận, hero thành phố, lịch tháng |
| **Airbnb** | <https://airbnb.com> | Map và list cùng một tập kết quả; panel/sheet thay vì chuyển trang; số đếm trên pin | Sheet nổi, parity `5 điểm · 8 dòng`, bong bóng = số dòng | Widget đặt chỗ, “Search here”, giá/đêm |
| **NN/g — Empty state interface design** | <https://www.nngroup.com/articles/empty-state-interface-design/> | Nói rõ cái gì trống, cho learning cue, và luôn có lối đi trực tiếp | Số 0 + câu giải thích + 2–3 lối ra thật | Minh hoạ trang trí, emoji, nút “thử lại” vô nghĩa |
| **Trong nhà — archive Home v3.2 / map-v5** | `docs/prototypes/archive/banbe-home-v3.2-standalone.html` · `docs/prototypes/archive/map-options-v5.html` | Hero serif, lead, map + list overlay, nhịp giấy | Ngữ pháp đó với dữ liệu thật | Pixel, carousel, tuần trong feed |
| **Trong nhà — Ngày 2** | `docs/prototypes/day-02-shell/discover/` | Band, hàng nội dung, card, panel Home, dock 5 cụm | Vỏ và nhịp đã chốt | Bốn bước cũ; thay bằng bảy trạng thái |
| **Trong nhà — code (chỉ đọc)** | `src/screens/Home.jsx` · `Browse.jsx` · `MapExplore.jsx` · `components/home/HomeShellV5.jsx` · `screens/GuestPromptSheet.jsx` · `lib/guestAccess.js` · `data/events.js` | Câu chữ trống, guest prompt, trạng thái `soldOut` / `cancelled`, khu vực thật, giờ/giá | Câu chữ và trạng thái có thật | Màn hình/khối app chưa từng có |

Không tải ảnh nguồn vào `research/`; ba nguồn ngoài được đọc trực tiếp, không dùng
asset trả phí.

## Đã kiểm

- **280/280 kiểm tra đạt** (`check-states.mjs`): 7 bước × 4 khung, không console
  error, đúng bước, đủ 7 chip, không tràn ngang, dock 5 cụm, panel đúng bước/khung,
  cùng các assert dữ liệu: 9 buổi, 2 dấu đã lưu, 6 chip loại, 7 dấu host, 0 pin,
  0 kết quả, 5 pin/8 dòng sau khi bỏ lọc, bong bóng = 8 dòng.
- **Tương tác**: khách mở chi tiết; khách lưu → lời nhắc đăng nhập; `fanci` → sheet
  hết chỗ; `bandai` → sheet đã huỷ 5 giờ trước; tab Dành cho bạn/Tối nay/Cuối tuần
  = 9/1/4; Browse chọn Nhạc rời Gò Vấp → 2 buổi; bản đồ bỏ lọc → 5 pin/8 dòng;
  xoá “jazz” → gợi ý hiện lại; bỏ một tim → 1 buổi đã lưu; `Làm lại` về bước 1;
  Back về bước trước; Esc đóng lớp sự kiện; deep link `#b6` mở đúng bước.
- **Link**: mọi `href="../…"` nội bộ HEAD 200 (`event`, `me`, `onboarding`,
  `discover`); Host trỏ app thật và có nhãn `app thật`.
- **Ảnh**: 35 ảnh — 28 frame 7 bước × 4 khung, 1 overview 1440, 6 ảnh phụ
  (guest sheet, sold-out sheet, cancelled sheet, hai card đóng ở 1440, map đã bỏ
  lọc, Browse loại Nhạc). Không ảnh vỡ, không 404; capture script reload nếu một
  ảnh không hoàn tất.
- **Không sửa** `src/`, `ios/`, migration; không deploy; không thêm dependency.

### Chưa kiểm

- Chỉ **Chromium** (Playwright bundled); chưa Safari 16.2/iOS, Firefox, screen
  reader, zoom 200%, bàn phím Tab qua toàn bộ thứ tự, `prefers-reduced-motion`
  bằng mắt (capture chỉ chạy reduced-motion).
- Chưa kéo/pinch bản đồ bằng ngón thật; nút zoom có trong DOM nhưng lượt này chỉ
  kiểm trạng thái 0 pin và bỏ lọc.
- Chưa đăng nhập thật, chưa đọc `favorites` từ Supabase; saved/host là kịch bản
  của prototype trên bản ghi thật.
- Chưa kiểm app thật `https://www.banbe.app/projects` sau khi bấm Host (link có
  nhãn app thật, mở tab mới).
- Chưa kiểm trạng thái giữ chỗ hết hạn trên Vé/PaymentDetails (ngoài cụm này);
  trên Discover nó **chưa có**.

## Lệnh đã chạy

```sh
# server tĩnh phục vụ docs/prototypes (lượt này dùng Bun.serve ở 4194)
BASE=http://127.0.0.1:4194/day-03-states_V3/discover/index.html \
  node docs/prototypes/day-03-states_V3/discover/check-states.mjs
# 280/280 kiểm tra đạt

node docs/prototypes/day-03-states_V3/discover/capture-discover.mjs \
  --url http://127.0.0.1:4194
# capture-discover: 35 image(s) → day-03-states_V3/frames
```

## Tệp

`index.html` · `screen.css` · `screen.js` · `notes.md` · `photos/` (7 cover + 2 map
plate) · `map-build.mjs` · `check-states.mjs` · `capture-discover.mjs`.
Frame: `frames/discover-{01..07}-{390,834,1194,1440}.png`,
`frames/discover-overview-1440.png`, `frames/discover-x{1..6}-*.png`,
`frames/capture.md`.
