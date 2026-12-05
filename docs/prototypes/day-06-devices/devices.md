# Thiết bị · Ngày 6/8

**2026-12-05 · `docs/prototypes/day-06-devices/` · nền `days-5-roles_v3` · 51 state giữ nguyên**

Cùng một state phải đứng được ở năm khung. Bảng này là kết quả đo, không phải mô tả ý định:
mỗi ô dưới đây là một lượt chạy Playwright thật trên `python3 -m http.server`, không phải ảnh dựng tay.

## Cách đo

```bash
cd docs/prototypes && python3 -m http.server 4176 --bind 127.0.0.1
node docs/prototypes/day-06-devices/tools/measure-devices.cjs   # 51 state × 5 khung
node docs/prototypes/day-06-devices/tools/check-keyboard.cjs    # Tab/Enter/Esc + bàn phím
node docs/prototypes/day-06-devices/tools/capture-devices.cjs   # ảnh + frames/capture.md
```

- **Khung**: 390×844 · 834×1194 · 1194×834 · 1440×900 · **Split 50/50 597×834**.
- **"Vỡ"** = tràn ngang (`scrollWidth > clientWidth`), chữ bị cắt mà không có ellipsis, phần tử
  nằm ngoài khung nhìn, page error/console error/404, hoặc target chính dưới 44 px **không** có
  vùng bấm bù.
- **Không tính**: rail/carousel cố ý hớt thẻ kế tiếp, map tile, và ba ngoại lệ ghi ở dưới.
- Ảnh chụp dùng `deviceScaleFactor: 2`, `prefers-reduced-motion: reduce`; PNG gitignore.

## Bảng 5 cụm × 5 khung

| Cụm | 390×844 | 834×1194 | 1194×834 | 1440×900 | Split 597×834 |
| --- | --- | --- | --- | --- | --- |
| **Onboarding** (9) | 1 cột, CTA trong màn đầu · **đạt** | tờ + aside bằng chứng · **đạt** | thêm rail index · **đạt** | max-width, không kéo dòng · **đạt** | 1 cột, chip wrap · **đạt** |
| **Khám phá** (7) | 1 cột, rail hớt thẻ 3 · **đạt** | feed 1 cột, map + sheet · **đạt** | map + panel · **đạt** | map lấp phần còn lại · **đạt** | compact: map + sheet · **đạt** |
| **Sự kiện** (17) | 1 cột, thanh mua đáy · **đạt** | 1 cột rộng, thanh mua đáy · **đạt** | 2 cột + aside · **đạt** | 2 cột, hero 520 · **đạt** | 1 cột, aside gập · **đạt** |
| **Của tôi** (9) | 1 cột, dock, composer · **đạt** | 2 cột: tháng 320 + tờ · **đạt** | rail + tháng + tờ + tuần · **đạt** | 4 vùng, rộng hơn · **đạt** | 1 cột, Back giữ dòng · **đạt** |
| **Host** (9) | 1 cột, panel xuống dưới · **đạt** | 2 cột: nội dung + panel · **đạt** | rail + nội dung + panel · **đạt** | max-width, panel phải · **đạt** | 1 cột, 3 thẻ số đọc được · **đạt** |

**Kết quả thô:** `255` lượt (51 × 5) · **0** tràn ngang · **0** chữ cắt thật · **0** page error ·
**0** console error · **0** HTTP 404 · **0** target lỗi · **103** ngoại lệ 44 px có chủ đích (bảng dưới).

Không có ô nào "vỡ" sau khi sửa. Trước khi sửa, 127 lượt có target nhỏ; con số còn lại chỉ là
ba loại ngoại lệ đã đo, không phải target bị bỏ sót.

## Bàn phím

| Cụm | Tab (số điểm dừng) | Enter | Esc | Bàn phím ảo 390 / Split / 834 |
| --- | --- | --- | --- | --- |
| Onboarding | 17, tất cả trong app, có ring | chọn tile, không submit sớm | đóng bàn phím | ô đăng nhập 395/386/652 < đáy 548/538/898 |
| Khám phá | 26, ring trên ảnh | focus kết quả đầu trong ô tìm | rời ô tìm về bước 1, trả focus | ô tìm 184/184/193 < đáy |
| Sự kiện | 16, ring trên ảnh tối | mở Reserve từ thanh mua | về `#b1`, **trả focus thanh mua** | ô liên hệ 306/301/809 < đáy |
| Của tôi | 25 | mở dòng (chuột/chạm); Enter trên control có sẵn | Back về hộp thư, **focus lại đúng dòng** | composer 416/482/433 < đáy |
| Host | 9, menu `⋯` mở bằng Enter/Space | mở xác nhận qua menu | đóng xác nhận, **trả focus** | không có ô nhập ngoài sheet |

`31/31` phép kiểm xanh (`tools/check-keyboard.cjs`), gồm 10 lượt Tab walk + console sạch,
9 lượt Enter/Esc (4 trong đó kiểm focus trả về) và 12 lượt bàn phím ảo (4 cụm × 3 khung).
Không có action nào chỉ mở bằng hover; mọi nút đều là `<button>`/`<a>` thật.

## Ngoại lệ 44 px — đã đo, có vùng bấm bù

| Phần tử | Kích thước thấy | Vùng bấm thật | Ở đâu | Vì sao giữ |
| --- | --- | --- | --- | --- |
| `.me-wd` (7 ngày) | 39×56 (38 ở 1194), cách 6 px | 39×56 + khoảng cách | Me, lịch tháng | Bảy ô 44 px không vừa cột 320; 2.5.8 cho phép 24 px + khoảng cách, ô vẫn cao 56 |
| `.v23-savechip` | 80×32 / 131×32 | **44** cao nhờ `::after { inset:-6px }` | Event, tear-off | Chip nằm trên đường tear-off 32 px; phóng to sẽ phá tờ vé |
| `.ec-pill` | 127×40 | **44** cao nhờ `::after { inset:-2px }` | Discover, thẻ trống | Pill nằm trên minh hoạ thẻ; 40 px là nhịp của thẻ, không phải target chính |

Ba ngoại lệ này chiếm đúng **103** lượt trong báo cáo (42 + 50 + 11). Tất cả nút điều khiển
chính — search, chip, map, mua vé, gửi, back — đều ≥ 44 px.

## Cái gì đã vỡ và sửa ở khung nào

| Cụm | Vỡ | Sửa |
| --- | --- | --- |
| Onboarding | `Chọn` 34×44 do `.r-answers .chip button { min-width:0 }`; `Sửa` 23×44; heading bị viền đen khi focus | selector ba lớp đưa cả hai về **44×44**; bỏ `[tabindex="-1"]` khỏi rule ring |
| Khám phá | nút ảnh 40×40; `Enter` trong ô tìm không làm gì; `Esc` không rời Search | nút ảnh **44×44**; Enter focus kết quả đầu; Esc về bước 1 + trả focus |
| Sự kiện | Split để trống dải nội dung đầu trang (reveal chờ scroll); refresh mất số vé; save chip 32 | compact luôn hiện section; `?qty=`; `::after` 44 px cho save chip |
| Của tôi | pill 36, link aside 40 do cascade của lớp premium; Esc không trả focus dòng | selector ba lớp → **44**; Esc trả focus đúng `[data-act="thread"]` |
| Host | `h1` viền đen; `Esc` không đóng xác nhận, không trả focus | tắt ring cho heading; Esc đóng `.st-confirm`, trả focus nút/menu |

Chi tiết từng cụm nằm ở `<cụm>/notes.md`, mục `## Ngày 6 · Thiết bị`.

## Bằng chứng & giới hạn

- `tools/measure-devices.cjs` → `255` entry, `0` frame issue; log cuối: `0 frame issues`.
- `tools/check-keyboard.cjs` → `31/31 keyboard checks green, 0 failed`.
- `tools/capture-devices.cjs` → **127 ảnh** trong `frames/day6-2026-12-05/` + bảng `frames/capture.md`, 0 lỗi.
- **Chưa kiểm**: iPad/Magic Keyboard thật, bàn phím hệ điều hành iOS, Safari 16.2 thật, xoay máy
  giữa chừng, dữ liệu 100+ dòng. Bàn phím ảo là mô phỏng chiều cao (`--bb-kb`), không phải bàn phím OS.
- Không sửa `src/`, `ios/`, migration; không deploy. Ảnh PNG không commit.
