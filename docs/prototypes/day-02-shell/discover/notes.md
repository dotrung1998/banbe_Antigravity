# Khám phá · Ngày 2/8 — một band chung, một hàng nội dung, card ảnh trên

Bốn cửa vào **cùng bảy buổi thật** giờ dùng **một band chung** và **một dock chung**.
Discover không còn rail 10 mục, không còn dải tuần, không còn hai panel cùng kể một
chuyện. Ở ≥1194 chỉ Home có **một cột chi tiết**; Browse, Tìm và Bản đồ dùng trọn chiều
ngang. Đây là phần Discover của Plan Ngày 2; không sửa `src/`, `ios/`, migration.

## Ngữ pháp hiện tại

**Band — cùng một node DOM ở cả bốn bước.** Wordmark `banbe` · khu vực `Sài Gòn` ·
ba nút tròn 44 px **search / map / avatar**. Không ô search, không đồng hồ, không
“Vé của tôi” trong band. Avatar mở `../me/index.html#b4`. Search chỉ là **màn Tìm**
(bước 3): bấm icon search thì sang bước 3 và focus ô; gõ “nhạc” còn đúng 2 dòng.

Band giữ đúng lựa chọn đã chốt trong `PLAN.md` §1.3: không thêm back hay tiêu đề thứ
hai vào band, vì tiêu đề/phạm vi của Browse là **một hàng nội dung dưới band**, không
phải một band thứ hai.

**Dưới band — đúng một hàng nội dung ở Browse.** Kicker `DUYỆT THEO LOẠI`, tiêu đề
`Tất cả`, phạm vi `28.11 → 03.12 · giờ Sài Gòn`, số `7 BUỔI`, rồi **một** hàng chip
loại: Tất cả 7 · Supper club 1 · Nhạc 2 · Phòng tranh 2 · Thời trang 1 · Pop-up 1.
Chip lọc tại chỗ; “Tất cả” mở lại 7 dòng. Ở 390 hàng chip cuộn ngang, vẫn cao 44 px.

**Feed.** Card ảnh-trên (ảnh 16:10, stub ngày ở góc, kicker loại · khu vực, tên serif,
giờ địa điểm, giá), một cột ở 390 và hai cột từ 834. Lead ở Home vẫn là card biên tập
duy nhất có ảnh lớn + tiêu đề trên ảnh; các card sau giữ nhịp ngày. Tìm và sheet Bản đồ
vẫn dùng compact row có thumbnail, không đổi.

**Không còn.** `<aside data-rail>`, `.rail-week`, `.rail-types`, mọi `weekHTML()`;
không một phần tử rail/week nào trong DOM ở cả bốn bước. Không còn “Chỉ mục” /
“Theo loại” / card loại thứ hai ở cột phải. Cột phải chỉ có `pdetail` của buổi đang
chọn, và chỉ ở Home ≥1194.

## Bốn bước

1. **Home** — hero serif, tab *Dành cho bạn / Tối nay / Cuối tuần*, hàng chip loại,
   lead Bữa Chay, feed theo ngày. ≥1194 có cột chi tiết bên phải; chọn card đổi đúng
   một chi tiết, không mở modal và không đổi URL.
2. **Duyệt theo loại** — một hàng nội dung (kicker + `Tất cả` + phạm vi + số buổi +
   một hàng chip), rồi danh sách theo ngày. Chip lọc tại chỗ; không panel ở mọi khung.
3. **Tìm** — ô search là nội dung của màn, có nút xoá 44 px; kết quả theo tên/loại/khu
   vực, tổng kết `2 kết quả · giờ Sài Gòn · 1 loại`; không panel.
4. **Bản đồ** — map tràn phần nội dung, sheet nổi 5 pin / 7 dòng, parity
   `5 điểm · 7 dòng`; không panel. Mọi bước giữ dock chung, Home sáng.

## Đo được (check-shell, 28.11.2026)

| Khung | Band (4 bước) | Panel | Feed | Dock | Map |
| --- | --- | --- | --- | --- | --- |
| 390×844 | 61 px · 61 · 61 · 61 | không | 1 cột | 5 slot, Home sáng | tràn main; sheet đáy 32% |
| 834×1194 | 64 px · 64 · 64 · 64 | không | 2 cột | 5 slot, Home sáng | tràn main; sheet nổi |
| 1194×834 | 66 px · 66 · 66 · 66 | **310 px, chỉ Home** | 2 cột | 5 slot, Home sáng | tràn main; sheet nổi 340 |
| 1440×900 | 67 px · 67 · 67 · 67 | **336 px, chỉ Home** | 2 cột | 5 slot, Home sáng | tràn main; sheet nổi |

- **248 check ok / 0 fail**: 390 64, 834 57, 1194 63, 1440 63. Không console error,
  không tràn ngang (`scrollWidth === clientWidth`), không ảnh vỡ.
- Mỗi bước: đúng **1 band**, **3 action**, không input trong band; **1 dock**, đúng
  **1 slot** `aria-current="page"` là Home.
- `railCount = 0`, `weekCount = 0` ở cả 16 lần đo.
- Panel: `none` ở 390/834 và ở Browse/Tìm/Map; `flex` chỉ Home ≥1194. `panelDetail = 1`,
  `panelCards = 0`, `panelTypes = 0`, không chuỗi “Chỉ mục” / “Theo loại”.
- Điểm chạm: band 44×44; **mọi chip đang render** cao 44: 6 chip loại ở Home/Browse,
  3 recent ở Tìm, 1 chip trạng thái ở Bản đồ; nút sheet ≥44. Type chip vẫn bị cấm
  xuất hiện ở Tìm/Bản đồ bằng assert riêng.
- Map: 5 pin, 7 dòng, bong bóng = 7, **0 pin dưới sheet** ở cả bốn khung.
- Link trong trang/code Discover: chỉ đường dẫn tương đối trong prototype
  (`../discover`, `../event`, `../me`, `../host`, `../onboarding`); **0 href production,
  0 `data-app`, 0 `target="_blank"`** trong `index.html` và `screen.js`. Từ khoá
  `banbe.app` / `data-app` chỉ còn trong **selector của checker** để bắt lỗi, không
  phải điều hướng.
- Bốn cụm còn lại của Ngày 2 vẫn có link production ngoài phạm vi Bước 2; không sửa.

### Lệnh đã chạy

```sh
node docs/prototypes/day-02-shell/discover/check-shell.mjs \
  --url http://127.0.0.1:4192 \
  --shots docs/prototypes/day-02-shell/frames/shell-v2
# shell ok — 248 ok / 0 fail

node docs/prototypes/day-02-shell/check-dock.mjs \
  --url http://127.0.0.1:4192 \
  --shots docs/prototypes/day-02-shell/frames/shell-v2
# all dock checks passed — 4/4 khung

node docs/prototypes/day-02-shell/discover/check-mutations.mjs \
  --url http://127.0.0.1:4192
# 8/8 CAUGHT; BASELINE exit 0, 248 ok / 0 fail
```

### Mutation proof

`check-mutations.mjs` gài **8 lỗi bị cấm** vào file prototype, chạy đúng checker,
đọc dòng `FAIL` mong đợi rồi trả file trong `finally`; SHA-256 của `index.html`,
`screen.js`, `screen.css` trước/sau giống nhau. Không có lỗi nào được bỏ qua:

| Lỗi gài | Assert bắt được |
| --- | --- |
| rail quay lại DOM | `no rail in the DOM` |
| dải tuần quay lại | `no week ribbon in the DOM` |
| “Loại” lặp vào panel phải | `panel is the selected detail only` |
| href `data-app` production | `no production links / data-app / target blank` |
| chip bị ép 30 px | `every chip on this screen meets 44 px` |
| chip Bản đồ bị ép 30 px | `every chip on this screen meets 44 px` |
| tràn ngang trong feed | `no horizontal overflow, no broken image` |
| ảnh lệch khỏi border card | `first feed card is photo-on-top with date stub` |

**2 px không còn là dung sai.** `.row-card` là border-box với `border: 1px` mỗi bên
(`screen.css:2155-2161`), `.row-photo` là `width:100%` của content box
(`screen.css:2163-2168`). Vì thế ảnh đúng phải rộng `card.w - 2` và thụt **1 px**
mỗi bên; checker dùng 0,5 px cho làm tròn subpixel và kiểm cả inset trái/phải.
Ca gài `margin-left: 3px` bị bắt (`inset.left = 4`).

**Chip 44 px** chạy ở **mọi bước**, không chỉ Home/Browse: 6 `.chip` ở Home/Browse,
3 `.recent` ở Tìm, 1 `.map-chip` ở Bản đồ; nếu ai gắn thêm `.chip` vào màn khác,
số đo lệch kỳ vọng và fail. Ca `.map-chip` 30 px cũng bị bắt.

## Ảnh đã mở

- `frames/shell-v2/discover-{1,2,3,4}-{390,834,1194,1440}.png` — 16 ảnh.
- `frames/shell-v2/dock-discover-b1-{390,834,1194,1440}.png` — dock.
- `frames/shell-v2/dock-sheet-{390,834,1194,1440}.png` — sheet “Tạo sự kiện + 5 cụm”,
  dòng Khám phá có “Đang ở đây”.
- Đã mở ảnh gốc ở 390/834/1194/1440 cho Home, Browse, Tìm, Bản đồ; đã phóng to vùng
  band/map khi cần. Không còn cắt nhãn nghiêm trọng, không còn panel trái/phải trùng
  thông tin. Ở 390 hàng chip cuộn ngang có chủ ý; ở 390/834 các card dưới màn hình
  nằm dưới dock như app thật và cuộn lên được.

## Chưa kiểm

- Chỉ Chromium; chưa Safari/iOS 16.2, Firefox, screen reader, zoom 200%.
- Chưa kéo/pinch bản đồ bằng ngón thật; chưa thử clipboard/share (không thuộc Discover).
- Dữ liệu là ảnh chụp production ngày 27.11.2026; giờ/giá không tự cập nhật.
- Các cụm Onboarding / Sự kiện / Của tôi / Host của Ngày 2 do phần khác dựng; lượt này
  chỉ kiểm Discover và không sửa nội dung bốn cụm đó.

## Dữ liệu thật (đọc production 2026-11-27)

Bảy sự kiện `status = live`, `tz = Asia/Ho_Chi_Minh`; giờ là giờ địa điểm. Đồng hồ
prototype cố định **12:00 ICT, thứ Bảy 28.11.2026** để cả ba tab có dữ liệu thật:
For You 7, Tối nay 1, Cuối tuần 3.

| id | tên | bắt đầu | kết thúc | khu vực | loại | giá |
| --- | --- | --- | --- | --- | --- | --- |
| `chophien` | Chợ Phiên Sân Thượng | T7 28.11 · 16:00 | kết thúc mở | Quận 1 | pop-up | miễn phí |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11 · 18:30 | 21:00 | Quận 10 | supper club | 380.000₫ |
| `saxsang` | Sax Buổi Sáng | CN 29.11 · 10:00 | 12:00 | Thảo Điền | nhạc | 150.000₫ |
| `tranhtoi` | Trăng Tối Acoustic | T2 30.11 · 20:00 | 22:30 | Quận 1 | nhạc | 220.000₫ |
| `gomxanh` | Gốm Xanh Biên Hoà | T3 01.12 · 18:00 | 21:00 | Quận 1 | phòng tranh | 120.000₫ |
| `phimcu` | Phim Cũ, Ảnh Mới | T4 02.12 · 17:00 | 21:00 | Quận 5 | phòng tranh | 90.000₫ |
| `maydo` | Một Buổi May Đo | T5 03.12 · 15:00 | 18:00 | Bình Thạnh | thời trang | 650.000₫ |

Năm khu vực (tâm = trung bình toạ độ thật của các buổi trong khu vực): Quận 1 3 buổi,
Quận 10 1, Thảo Điền 1, Quận 5 1, Bình Thạnh 1. `seats_remaining` không hiển thị.

Bản đồ: tiles Esri World Light Gray, hai plate thật `photos/map-saigon-tall.jpg`
(390) và `photos/map-saigon.jpg` (≥834), nhuộm giấy bằng CSS, ghi công
**© Esri · HERE · Garmin · OSM** trên bản đồ.

## Nguồn

| Nguồn | Đọc | Học gì | Giữ gì | Bỏ gì |
| --- | --- | --- | --- | --- |
| Material Design 3 · Navigation rail | 2026-11-28 | rail cho medium/expanded, 3–7 đích, active rõ | bài học về một nav cấp app | rail, FAB, màu/typography Material |
| Luma Discover | 2026-11-28 | feed ảnh bìa, giờ địa phương, cột đọc không kéo card | ảnh-trên, giờ địa điểm, nhịp ngày | feed vô tận, hero thành phố |
| Airbnb | 2026-11-28 | map + list cùng một tập, lọc tại chỗ | sheet/list overlay, số đếm trên map | widget đặt chỗ, “Search here” |
| Trong nhà — archive Home v3.2 / map-v5 | 2026-11-28 | hero serif, lead, pin + list overlay | ngữ pháp đó với dữ liệu thật | pixel, carousel, tuần trong feed |
| Trong nhà — code (chỉ đọc) | 2026-11-28 | Home band + tab; Browse band riêng; Map full-bleed | một band, khu vực, search/map/avatar, tab thời gian | band gập khi cuộn, hai band, rail |

## Tệp

`index.html` · `screen.css` · `screen.js` · `notes.md` · `photos/` (7 cover + 2 map
plate) · `map-build.mjs` · `capture-discover.mjs` · `check-shell.mjs` ·
`check-mutations.mjs`.
