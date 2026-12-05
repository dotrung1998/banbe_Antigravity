# Ảnh kiểm tra v3 · 2026-12-04

Dựng lại bằng `tools/capture-v3.cjs` (Playwright Chromium): viewport đúng kích
thước, `deviceScaleFactor: 2`, `locale=vi-VN`, `timezone=Asia/Ho_Chi_Minh`,
`reducedMotion=reduce`. URL có `?embed=1&capture=1&role=…&step=…` để chỉ chụp
khung app. Ảnh không hậu tố là bubble đóng; `*-open` là sau một cú chạm thật
vào hình (bubble mở, mặt `listening`).

## Mô hình hiện tại

Linh vật là **một lớp nổi** ở góc dưới phải `.bb-device`, không nằm trong
luồng: cỡ **104 / 152 / 180 px** ở 390 / 834 / ≥1194, lề phải **6 / 18 / 24 px**.
Trên khung dọc hình đứng trên **một đường đáy chung 86 px** (thanh ghim cao
nhất — toolbar vé — đỡ đáy hình; dock và flow bar thấp hơn nằm dưới chân),
trên khung ngang ở góc 18/24: đúng một cặp toạ độ mỗi bề rộng cho cả 5 cụm.
Nhãn gợi ý: badge **26×26 px** ở 390, pill **57,2×30 px** từ 700 px. Bubble
**254×81,8 px** ở 390 và **280×87,2 px** từ 700 px (đo ở bước 8), mở/đóng
bằng chạm, `Esc`/`×` đóng, auto-hide 9 s.

**Cả 5 cụm**: `nonla.js` đặt `--nl-cover` trên `.bb-device`, rồi mỗi màn cắt
vùng cuộn của mình theo biến đó (`.app-paper`, `.sh-main`, `.v23-scroll` +
flow/ticket, `.st-scroll`, `.me-main`), nên vùng cuộn kết thúc **16 px** trên
hộp hình ở cả 7 bề rộng 390/430/768/834/1024/1194/1440 — kể cả khi cuộn giữa
danh sách, với một cặp toạ độ hình mỗi bề rộng. Bảng số đo ở
`../../AUDIT-v3.md` mục 4.9.

PNG nằm dưới `/docs/prototypes/**/*.png` nên bị gitignore; đây là bản ghi cục bộ.

## 68 ảnh = 64 matrix + 4 ảnh Browse một-sự-kiện

Tên file: `<state>-<width>.png` (đóng) và `<state>-<width>-open.png` (mở), với
`width` ∈ `390`, `834`, `1194`, `1440`; riêng Browse Nhạc chỉ 1194/1440.

| State | Bước / vai | Nội dung |
|---|---|---|
| `onboarding-welcome` | 1 · guest | Chào, ảnh bìa, companion trong luồng |
| `discover-home` | 1 · guest | Home |
| `event-detail` | 1 · guest | Chi tiết sự kiện |
| `me-guest` | 8 · guest | Của tôi |
| `host-confirm` | 8 · host | Xác nhận tiền |
| `event-ticket` | 4 · member | Vé |
| `discover-map` | 5 · member | Map |
| `event-invited` | 10 · member | Được mời |
| `discover-browse-music` | Browse › Nhạc · member | 2 ngày, mỗi ngày 1 sự kiện; chỉ 1194/1440 |

## Kiểm tra

- 68/68 ảnh dựng lại, **0** console/page error trong lúc chụp.
- Cỡ hình đúng 104/152/180 px ở 390/834/1194/1440; đúng 1 hình mỗi khung.
- Cụm Của tôi: 9 bước × 7 bề rộng × 5 scroll offset — 0 chữ được vẽ chạm hộp
  hình, 0 tràn ngang (chi tiết 4.9).
- Ảnh `*-open` mở được ở cả 8 state × 4 bề rộng; bubble nằm trong viewport.

Chi tiết bảng theo cụm, bảng tip, bảng lỗi và nhận xét bộ ảnh ở
`../../AUDIT-v3.md`.
