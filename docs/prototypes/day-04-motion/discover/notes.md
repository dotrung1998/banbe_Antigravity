# Khám phá · Ngày 4/8 — nhịp cho bảy trạng thái V3

Prototype, không phải sản phẩm. Không sửa `src/`, `ios/`, migration; không deploy.
Bản trước: `docs/prototypes/day-03-states_V3/discover/` — chép nguyên thư mục,
giữ nguyên bố cục, chữ, ảnh, icon, URL và dock V3; chỉ thêm nhịp.

## 0. Quyết định & phạm vi

- `docs/prototypes/decisions/day-04.json` có **`dis-motion = stagger`**
  (“So le 40ms”, chốt 2026-11-30 22:50). Tệp **không có** khoá `dis-base`;
  vì vậy nền của cụm lấy từ bản V3 đã chốt ở Ngày 3, không dựng lại từ V1/V2.
- V3 là bộ **51 state** của 5 cụm. Cụm này giữ **đúng 7 state** của Khám phá,
  không thêm/bớt state, không đổi bố cục để “làm mới”.
- Chỉ thêm: một bảng nhịp dùng chung, entry khi đổi bước, phản hồi tab/card/nút,
  sheet vào/ra, map pan/zoom, và bản tĩnh `prefers-reduced-motion`.
- Panel Home (band, hàng tab, banner khách/host) và dock V3 được giữ nguyên.
  Bản V3 hiện có **không có cột phải**; bản này cũng không dựng thêm cột phải,
  vì mọi thay đổi chỉ được phép nằm ở nhịp.
- Cụm này **không dùng `rig/`**: `rig/` là đường chốt timing của onboarding.
  Ở đây số đo lấy trực tiếp trên Chromium 1:1 (xem §2, §8); không dựng MP4
  rồi suy ngược ra CSS.

## 1. Nhịp đã chốt

Một nguồn số: `MOTION` trong `screen.js`; CSS chép đúng từng giá trị.

| Việc | Thời gian | Easing / cơ chế | Ghi chú |
| --- | --- | --- | --- |
| Vào màn khi đổi bước | **220ms**, so le **40ms** mỗi khối, tối đa 5 khối | `cubic-bezier(0.22, 0.8, 0.3, 1)` | Chỉ chạy khi đổi `step`; tổng tối đa 220 + 4×40 = **380ms**. Không chạy lại khi đổi tab/lọc. |
| Tab | **120ms** cho gạch chân và màu; nhấn 90ms | `cubic-bezier(0.22, 0.8, 0.3, 1)` / `ease` | Nội dung mới hiện ngay; gạch chân chỉ là phản hồi, không chặn đọc. |
| Nhấn card / row | **90ms** scale, **140ms** opacity | `ease` | `scale(0.994)`; không đổi kích thước layout. |
| Nút, chip, ô tìm, icon | **90ms** transform, **120ms** màu | `ease` | `scale(0.97)`; không di chuyển các phần tử xung quanh. |
| Sheet vào | **240ms** card, **160ms** scrim | `cubic-bezier(0.22, 0.8, 0.3, 1)` / `ease` | Sheet chiếm màn; dock nằm dưới scrim. |
| Sheet ra | **180ms** card + scrim | `cubic-bezier(0.4, 0, 1, 1)` / `ease` | Đóng bằng X, Esc hoặc bấm nền; CTA không bị che. |
| Map zoom | **180ms** cho `map-world` và pin | `cubic-bezier(0.22, 0.8, 0.3, 1)` | Pin inverse-scale cùng clock; kéo bản đồ thì transition = `none`. |
| Giữ chỗ / nút chính | **90ms** phản hồi | `ease` | Không khóa nút, không chờ animation. |

### Vì sao các số này

- **Tab 120ms** nằm dưới ngưỡng 150ms của bài kiểm và dưới token short3 (150ms)
  của Material 3; tab là thao tác lặp lại nên phải trả lời trước khi người dùng
  kịp “chờ”.
- **Sheet 240ms** gần token medium1 (250ms) của Material 3, nhưng ngắn hơn
  container transform 400–500ms vì đây là sheet nội dung, không phải chuyển
  toàn màn hình. Đóng 180ms ngắn hơn mở, đúng hướng “exit nhanh hơn enter”.
- **Entry 220 + 40ms** chỉ để người xem thấy màn mới đã đổi; không dùng cho
  tab/lọc vì như vậy sẽ làm thao tác lặp lại chậm.
- **Map 180ms** đủ để mắt bám chuyển động, ngắn hơn một frame cảm nhận rõ;
  pin và world dùng cùng clock nên không có hiện tượng pin “nhảy” sau khi zoom.
- **Reduce Motion**: không parallax, không trượt, không fade; nội dung vẫn đủ.

### Đo trên bản đang nộp (2026-11-30)

Tab, 6 lần bấm thật ở 390 và 1440, mỗi lần lấy tab kế tiếp chưa chọn:

| Khung | Sync trong handler | `lastPaintMs` | Tới frame thứ hai |
| --- | --- | --- | --- |
| 390 | 2.4–4.1ms | 2.2–4.0ms | 4.4–16.4ms |
| 1440 | 2.2–3.1ms | 2.1–3.0ms | 14.4–15.9ms |

Cả 12 lượt đều **< 150ms**; gạch chân CSS kết thúc ở 120ms. Con số 14–16ms
là hai frame của Chromium headless, không phải thời gian xử lý thêm.

Sheet, đo hộp CTA `Giữ chỗ` sau khi mở từ row `saxsang`:

| Khung | Card sheet (top–bottom) | CTA (top–bottom) | Trong khung? |
| --- | --- | --- | --- |
| 390×844 | 318–844 | **716–764** | có, cách đáy 80px |
| 834×1194 | 692–1170 | **1098–1146** | có, cách đáy 48px |
| 1194×834 | 332–810 | **738–786** | có, cách đáy 48px |
| 1440×900 | 398–876 | **804–852** | có, cách đáy 48px |

Dock vẫn tồn tại trong DOM nhưng nằm **dưới** scrim/sheet; không có phần tử
dock nào đè lên CTA. Đây là lý do sheet nằm trong một layer riêng phủ kín màn
(`.dsc-layer`, `position: absolute; inset: 0`), không phải một card trong luồng.

Map, đo ở state 5 sau khi bỏ lọc khu vực:

- Trước khi bỏ lọc: **0 pin**, 0 kết quả tại Gò Vấp; sheet chỉ có câu trống và
  3 buổi **Gần nhất** ở khu vực khác. Sau khi bỏ: **5 pin, 8 dòng**, tổng số
  trên 5 bong bóng = **8** = đúng số dòng.
- Zoom **1 → 1.25** trong 180ms; ở khung giữa 40ms, world 1.081 và pin 0.935;
  khi kết thúc, pin vẫn **58.9×68px** như trước zoom (sai lệch < 1px).
- Kéo bản đồ: `[data-dragging="true"]` đặt transition của world và pin thành
  `none`; thả tay mới trả lại 180ms.

## 2. Bảy trạng thái V3

Mỗi dòng là một chip trong dải trạng thái; URL công khai `?embed=1&step=N`,
deep link `#bN`. Ảnh tương ứng `frames/discover-0N-{390,834,1194,1440}.png`.

| # | URL | Màn · lens | Dữ liệu tạo trạng thái | Lối ra |
| --- | --- | --- | --- | --- |
| 1 | `#b1` | Home · khách | 9 buổi; `fanci` hết chỗ, `bandai` đã huỷ 5 giờ trước; banner khách; tab Tất cả | Đăng nhập; mở sheet; lưu → lời nhắc; mọi card vẫn xem được |
| 2 | `#b2` | Home · Tối nay · Thảo Điền | 0 buổi tối nay tại đây; 1 buổi tối nay toàn thành phố (`bunchay`); 1 buổi cuối tuần tại đây (`saxsang`) | Xem cuối tuần ở Thảo Điền (1); xem tối nay toàn thành phố (1); về bảng tin |
| 3 | `#b3` | Browse · Gò Vấp | 0 buổi trong tuần; Gò Vấp là khu vực thật, 0 bản ghi | Xem tất cả 9 buổi; chọn loại (Nhạc 2…); mở bản đồ; về bảng tin |
| 4 | `#b4` | Tìm · “jazz” | 0 kết quả; không bản ghi nào khớp `jazz` | Xoá từ khoá; 5 loại thật; về bảng tin |
| 5 | `#b5` | Bản đồ · Gò Vấp | 0 pin, 0 kết quả; sheet nói rõ Gò Vấp trống và đưa 3 buổi **Gần nhất** ở khu vực khác | Bỏ lọc khu vực → 5 pin / 8 dòng; về bảng tin |
| 6 | `#b6` | Home · thành viên | 2 buổi đã lưu: `bunchay`, `saxsang`; các buổi khác bình thường | Bỏ lưu tại tim; mở Lịch của bạn; mở chi tiết |
| 7 | `#b7` | Home · host | 7 buổi của `org_a96236c5` (“Nhà Chung”); 2 buổi hôm nay (`chophien`, `bunchay`) | Mở cụm Host; mở chi tiết; về bảng tin |

Lens mặc định: 1–2 khách, 3–6 thành viên, 7 host. Đổi lens trong cùng bước được;
chip trạng thái giữ nguyên bước. Dải 7 chip chỉ nằm trên **stage** duyệt bài,
không nằm trong ảnh nộp (ảnh dùng `?capture=1` để chỉ còn màn app).

## 3. Bốn khung & vỏ V3

Đo bằng Chromium 1:1, `deviceScaleFactor=1`, `?embed=1`, reduced-motion.
Kích thước là hộp thật của màn app, không phải ảnh stage đã thu nhỏ.

| Khung | Màn app | Header | Main | Band Home | Card nổi bật | Dock |
| --- | --- | --- | --- | --- | --- | --- |
| 390×844 | 390×844 | 390×64 | 390×684 | 390×455 | 268×360 | 360×64, 5 slot |
| 834×1194 | 834×1194 | 834×64 | 834×1034 | 834×455 | 300×360 | 380×66, 5 slot |
| 1194×834 | 1110×834, rail trái 84 | 1110×64 | 1110×770 | 1110×552 | 333×416 | 84×834, rail dọc |
| 1440×900 | 1356×900, rail trái 84 | 1356×64 | 1356×836 | 1356×616 | 384×480 | 84×900, rail dọc |

- `scrollWidth === clientWidth` ở cả bốn khung và bảy bước; **0px** tràn ngang.
- Dock V3: 5 slot ở 390/834, rail dọc 84px ở 1194/1440; Home luôn sáng.
- 390 và 834 dùng một cột nội dung; 1194/1440 giữ nhịp band rộng, không kéo
  card hết chiều ngang. Không thêm panel/cột phải mới.
- Mọi control trong màn cao tối thiểu 40px theo spec chung; chip trạng thái
  trên stage cao 44px. Không có control nào bị đặt dưới đáy khung.

## 4. Dữ liệu thật & nghĩa của ba tab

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

- **Đếm tab**: Dành cho bạn **9**, Tối nay **1** (`bunchay`; `chophien` 16:00
  đã trước cửa sổ 17:00), Cuối tuần **4** (`chophien`, `bunchay`, `saxsang`,
  `fanci`).
- **Cửa sổ tab**: Tối nay = 17:00 hôm nay đến 04:00 mai; Cuối tuần = T6 17:00
  đến T2 00:00; Dành cho bạn = toàn bộ tuần đang mở. Đây là cùng một predicate
  `inTab()` cho Home, số đếm và danh sách, không có tab trang trí.
- **Khu vực**: Quận 1 4 · Quận 10 1 · Thảo Điền 2 · Quận 5 1 · Bình Thạnh 1 ·
  Gò Vấp **0**. Tổng 9.
- **Loại**: Supper club 2 · Nhạc 2 · Phòng tranh 2 · Thời trang 2 · Pop-up 1.
- **Bản đồ**: bỏ `bandai` (cancelled) → **8 dòng live**, 5 khu vực, pin 4 · 1 ·
  1 · 1 · 1; `fanci` vẫn nằm trong 8 vì `status='live'` + soldOut. Tổng bong bóng
  = 8, đã kiểm bằng DOM.
- **Giờ theo tz địa điểm**: mọi giờ đi qua `Intl.DateTimeFormat` với
  `Asia/Ho_Chi_Minh`; không cộng tay offset, không dùng giờ máy. `end` hiển thị
  theo giờ địa điểm; qua nửa đêm ghi “(hôm sau)”.
- **Không “Search here”**: nút duy nhất trong sheet map là **Bỏ lọc khu vực**,
  đưa về cùng tập dữ liệu; không có nút tìm lại theo khung nhìn giả.
- **Bong bóng = số dòng**: mỗi pin mang số đếm của khu vực; tổng 5 pin = 8 dòng
  của danh sách. Không có bong bóng trang trí.

### Caveat dữ liệu đóng

Query discovery production lọc `status='live'`, nên một sự kiện `cancelled` không
xuất hiện trong Home/Browse/Map thật. Card `bandai` lấy từ catalogue tĩnh của app
(`STATUS.cancelled`), không phải dòng production. Tương tự, `fanci` là catalogue
`soldOut`; 7 dòng production không có buổi hết chỗ. Nếu chỉ dùng production, hai
trạng thái đóng này sẽ chưa có trong discovery; đây là lý do dùng bản ghi catalogue
thay vì bịa event mới. `bandai` không được tính vào 8 dòng/bong bóng map.

## 5. Reduce Motion — bản tĩnh vẫn hiểu

- JS: `prefersReduced()` đọc `matchMedia('(prefers-reduced-motion: reduce)')`.
  Khi bật, `markEnter()` **không** gắn `.m-enter`, đặt `data-enter="0"`.
- CSS: toàn bộ animation entry, gạch tab, scrim, sheet bị `animation: none`;
  transition của tab/card/chip/map/pin bị `transition: none`; `:active` không
  scale. Nội dung `.m-enter` giữ `opacity: 1`.
- Sheet đóng **ngay** (`closeLayer` thấy `prefersReduced()` thì `finish()` luôn,
  không chờ 180ms). Map zoom tới ngay, vẫn đúng tỷ lệ 1.25.
- Không có parallax, không trượt, không fade; thứ tự đọc, số đếm, tab, CTA và
  đường thoát giữ nguyên. Ảnh `discover-x5-static-390.png` là bản tĩnh của state 1.
- Đã kiểm bằng Playwright với `reducedMotion: 'reduce'`: `data-enter=0`,
  `.m-enter=0`, band opacity 1, tab animation `none`, pcard transition `0s`,
  sheet đóng ngay; vẫn thấy đủ nội dung và CTA.

## 6. Đã thử state 1, 5–7

- **State 1 — Home khách.** Banner khách nằm trên hero, không chặn card. Mở
  `saxsang` bằng bấm row: sheet lên 240ms, CTA `Giữ chỗ` ở 716–764 trong khung
  844; bấm X đóng 180ms. Tim trên card mở lời nhắc đăng nhập, không lưu giả.
  Tab Tất cả hiện 9; đổi sang Tối nay/Cuối tuần thấy đúng 1/4.
- **State 5 — Map Gò Vấp.** 0 pin; sheet nói rõ “Không có buổi nào ở Gò Vấp”
  và đưa 3 buổi **Gần nhất** ở khu vực khác, không giả vờ có kết quả tại chỗ.
  Bấm **Bỏ lọc khu vực** → 5 pin, 8 dòng, tổng bong bóng 8. Bấm `+` → zoom 1.25
  trong 180ms; đo giữa nhịp world 1.081 / pin 0.935; kết thúc pin vẫn 58.9×68.
  Kéo bản đồ không transition; pin không nhảy khỏi toạ độ.
- **State 6 — Đã lưu.** Hai tim đã lưu (`bunchay`, `saxsang`), banner “Đã lưu 2
  buổi · mở trong Lịch của bạn”. Bỏ lưu tại chỗ được, có toast; mở lại vẫn đúng.
- **State 7 — Host.** Strip “Bạn tổ chức · Nhà Chung · 7 buổi đang mở trong tuần
  này · 2 buổi hôm nay”; 6 row-card + lead mang dấu “Bạn tổ chức”. Buổi của host
  không bị gắn “Đã lưu”. Link Host mở `../host/index.html#b1` (HTTP 200).

## 7. Nguồn

Hai nguồn ngoài bắt buộc của discover, cộng hai nguồn về nhịp đọc trong lượt này.
Không copy pixel; chỉ lấy nguyên tắc.

| Nguồn | URL | Đọc | Học được | Áp vào đâu | Không lấy |
| --- | --- | --- | --- | --- | --- |
| **Luma Discover** | <https://lu.ma/discover> | 2026-11-29 | Discovery là một dòng chảy ngày/khu vực, tab rõ nghĩa, card đủ giờ/địa điểm/giá; trạng thái trống nói thẳng và giữ lối ra | Thứ tự band → tab → card → ngày; tab Tối nay/Cuối tuần; empty state có việc để làm | Không copy logo/màu/chữ; không dựng “featured” giả |
| **Airbnb** | <https://www.airbnb.com/> | 2026-11-29 | Map và list là cùng một tập kết quả; bong bóng đếm được; sheet thay vì chuyển trang | Map 5 pin/8 dòng, tổng bong bóng 8; sheet sự kiện; không “Search here” | Không lấy widget đặt chỗ, giá/đêm, bản đồ nền |
| **Material Design 3 — Easing & duration** | <https://m3.material.io/styles/motion/easing-and-duration/tokens-specs> | 2026-11-30 | Short 150–200ms cho điều khiển nhỏ; medium 250ms cho vùng vừa; exit ngắn hơn enter; duration tăng theo quãng đường | Tab 120ms, sheet 240/180ms, map 180ms, card 140ms | Không dùng spring mặc định của M3 Expressive; không kéo 400–500ms vào sheet nội dung |
| **Apple HIG — Motion** | <https://developer.apple.com/design/human-interface-guidelines/motion> | 2026-11-30 | Motion phải ngắn, có mục đích, không bắt người dùng chờ; luôn có đường tắt theo Reduce Motion | Entry 220ms, không khóa thao tác, bản tĩnh đầy đủ | Không dùng hiệu ứng trang trí, không parallax |
| **Trong nhà — V3** | `docs/prototypes/day-03-states_V3/discover/` | 2026-11-29 | Vỏ, 7 state, panel Home, dock, dữ liệu, URL | Toàn bộ baseline | Không sửa file V3; không copy thêm pixel từ V1/V2 |
| **Trong nhà — archive** | `docs/prototypes/archive/banbe-home-v3.2-standalone.html`, `archive/map-options-v5.html` | 2026-11-29 | Nhịp band Home và sheet map đã thử | Đối chiếu cảm giác nhanh/chậm | Không copy pixel, không hồi sinh option đã bỏ |

Nguồn code chỉ đọc: `src/screens/Home.jsx`, `src/screens/Browse.jsx`,
`src/screens/MapExplore.jsx`, `src/components/home/HomeShellV5.jsx` (đọc ở lượt V3,
đối chiếu lại tên trạng thái/dữ liệu khi làm Ngày 4). Không sửa file nào.

## 8. Đã kiểm (2026-11-30, trên bản đang nộp)

- **`check-states.mjs` → 468/468 kiểm tra đạt.** Bảy state × bốn khung: đúng một
  màn, không lỗi console/pageerror, không phản hồi ≥400, không tràn ngang, đủ
  7 chip, dock 5 cụm, CTA/empty state đúng, deep link `?step=N` và `#bN` đúng.
- **`check-motion.mjs` → 87/87 kiểm tra nhịp đạt.** Gồm: đủ 7 state; entry chỉ
  khi đổi bước; tab <150ms; sheet CTA trong khung ở cả bốn khung; map 5 pin/8
  dòng + zoom 1.25 không nhảy; Reduce Motion tĩnh; state 6/7; 4 link cụm trả
  HTTP 200.
- **Ảnh**: 34 PNG discover = **28 frame** (7 bước × 4 khung) + **5 ảnh bằng
  chứng** (`x1` sheet CTA, `x2` map đã zoom, `x3` Saved, `x4` Host, `x5` bản
  tĩnh) + **1 overview**. 28 frame đúng 390×844 · 834×1194 · 1194×834 ·
  1440×900; overview thực tế 1392×745 (stage co lại, không phải frame app).
- **`frames/capture.md`**: đúng **một** mục `## discover — Ngày 4 · 2026-11-30`
  với **34 dòng** ảnh. Tệp dùng chung với 5 cụm; script chỉ thay mục discover,
  giữ nguyên các mục `me`, `host`, `event`, `onboarding` đang có.
- **Link cụm**: `onboarding`, `me`, `host`, `event` đều trả **200**; màn có
  link thật sang cụm khác, có `data-app` để rơi về app nếu cụm đích chưa có.
- **Không sửa nguồn app**: `git status --porcelain -- src ios supabase migrations`
  rỗng. Không deploy, không commit.

Lệnh tái lập:

```bash
BASE=http://127.0.0.1:4194/day-04-motion/discover/index.html \
  node docs/prototypes/day-04-motion/discover/check-states.mjs
node docs/prototypes/day-04-motion/discover/check-motion.mjs
node docs/prototypes/day-04-motion/discover/capture-discover.mjs \
  --url http://127.0.0.1:4194
```

## 9. Chưa kiểm

- Safari/iOS thật, Firefox; mới chạy Chromium headless.
- iPhone/iPad thật, cảm giác mượt bằng tay, pinch thật, trackpad; chưa quay
  video 60fps.
- VoiceOver/screen reader, bàn phím ảo, zoom trình duyệt 200%, font size lớn.
- Không chụp giữa animation: Playwright screenshot không ổn định và dễ tạo ảnh
  “đứng” sai; thay bằng số đo sync/paint/frame và 5 ảnh bằng chứng tĩnh. Vì vậy
  không có ảnh MP4/khung 160ms trong bộ nộp.
- Nội dung bên trong các cụm `event`, `me`, `onboarding`, `host` do các cụm khác
  phụ trách; lượt này chỉ kiểm link trả 200, không đánh giá nội dung của họ.
- Chưa kiểm mạng chậm/offline; ảnh và font tải qua HTTP tĩnh cục bộ.

## 10. Tệp nộp

| Tệp | Trạng thái trên đĩa (2026-11-30) |
| --- | --- |
| `day-04-motion/discover/index.html` | 88 dòng; title/crumb Ngày 4; 7 chip; 5 link cụm có `data-app` |
| `day-04-motion/discover/screen.css` | 1.132 dòng; V3 + block nhịp/reduced-motion ở cuối |
| `day-04-motion/discover/screen.js` | 1.417 dòng; V3 + `MOTION`, `markEnter`, `lastPaintMs`, sheet close 180ms |
| `day-04-motion/discover/check-states.mjs` | 468 assertion; mặc định trỏ bản Ngày 4 |
| `day-04-motion/discover/check-motion.mjs` | 87 assertion nhịp/CTA/map/reduce/link |
| `day-04-motion/discover/capture-discover.mjs` | tái lập 28 frame + 5 ảnh bằng chứng + overview + mục capture |
| `day-04-motion/discover/photos/` | 10 tệp: 7 ảnh event thật, wordmark, 2 map |
| `day-04-motion/frames/discover-01…07-{390,834,1194,1440}.png` | 28 frame, đúng bốn kích thước |
| `day-04-motion/frames/discover-x1…x5-*.png` | 5 ảnh bằng chứng |
| `day-04-motion/frames/discover-overview-1440.png` | overview 1392×745 |
| `day-04-motion/frames/capture.md` | mục discover 34 dòng; các cụm khác giữ nguyên |
| `day-04-motion/discover/notes.md` | tệp này |

Không có migration, không có thay đổi `src/`/`ios/`, không deploy.
