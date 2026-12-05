# Ngày 6 · Thiết bị — năm cụm, năm khung

**Ngày 6/8 · 2026-12-05 · `docs/prototypes/day-06-devices/`**
Nền: `days-5-roles_v3` (bản mới nhất) · 51 state giữ nguyên · không sửa `src/`, `ios/`, migration · không deploy.

Cùng một cụm phải sống ở **390×844**, **834×1194**, **1194×834**, **1440×900** và **Split 50/50 597×834** —
không phải kéo giãn layout điện thoại. Bàn phím thật (Tab/Enter/Esc) và bàn phím ảo đều phải dùng được.
Đây là bản trả lời cho cả năm cụm, không chỉ màn đẹp nhất.

## Mở bản

```bash
cd docs/prototypes
python3 -m http.server 4176 --bind 127.0.0.1
# http://127.0.0.1:4176/day-06-devices/
```

- Mỗi cụm: `day-06-devices/<cụm>/index.html` — deep link `#b1`…`#b17`, `Làm lại` xoá state.
- Stage có **năm khung** (390 · 834 · 1194 · 1440 · Split) và nút **Bàn phím** (thu khung lại như bàn phím ảo).
- `?embed=1&capture=1&step=N` để chụp; `&keyboard=1` mở bàn phím; `?role=` để soát vai (không phải state).
- Split 597 là **compact width** thật (dưới 600), không phải iPad ngang thu nhỏ.

## Năm câu hỏi Glance — đã trả lời

| Câu | Chọn | Vì sao ngắn |
| --- | --- | --- |
| `onb-device` | **Bố cục ngang hai cột** (`wide`) | Giữ 9 state; 834+ có tờ làm bài + cột bằng chứng; 597/390 về một cột |
| `dis-device` | **Map + danh sách** (`map`) | Split là compact: map + sheet; 1194/1440 mới có map + panel |
| `evt-device` | **URL mang trạng thái chọn vé** (`url-state`) | `?qty=2` cạnh `#bN`: refresh/Back giữ lựa chọn, Làm lại xoá cả hai |
| `me-device` | **Lịch tháng + danh sách bên cạnh** (`month-side`) | 1194 giữ tháng + tờ đang đọc; 1440 thêm cột ngữ cảnh; 597/390 một cột |
| `host-device` | **Bên phải, cập nhật live** (`side`) | Panel phải ở 834/1194/1440; Split/390 gập xuống; tiền không cắt số |

Chi tiết + lý do đầy đủ: [`../decisions/day-06.json`](../decisions/day-06.json).

## Nộp gì

| Tệp | Nội dung |
| --- | --- |
| `devices.md` | **Bảng 5 cụm × 5 khung** + bàn phím + ngoại lệ 44 px + bằng chứng đo |
| `<cụm>/notes.md` | Mục `## Ngày 6 · Thiết bị`: cái gì vỡ ở khung nào, sửa thế nào, còn gì chưa kiểm |
| `<cụm>/index.html` + `screen.*` | Năm khung, Split, bàn phím, `?qty=`, Enter/Esc, focus |
| `shared/devices.css` | Lớp sửa ngày 6: Split, bàn phím, focus ring, target 44 px |
| `shared/stage.js` · `stage.css` | Khung Split, trạng thái bàn phím, overview 5 cột |
| `tools/measure-devices.cjs` | Đo 255 lượt (5 cụm × 51 state × 5 khung): tràn, cắt, target, lỗi |
| `tools/check-keyboard.cjs` | 31 phép kiểm Tab/Enter/Esc + bàn phím ảo |
| `tools/capture-devices.cjs` | Bộ ảnh 5 khung + bàn phím + `frames/capture.md` |
| `research/sources-devices.md` | 2 nguồn ngoài + 1 nguồn trong mỗi cụm |

## Kết quả đo (2026-12-05)

- **255/255 lượt khung**: 0 page error, 0 console error, 0 HTTP 404, **0 tràn ngang**.
- **31/31 phép kiểm bàn phím xanh** — Tab đi hết trong khung và có vòng focus; Enter trên tile/ô tìm/thanh mua;
  Esc đóng bàn phím, rời ô tìm (trả focus nút mở), đóng xác nhận host (trả focus) và về đúng bước;
  ô nhập không bị bàn phím che ở 390/Split/834.
- Mọi **target chính ≥ 44 px**; ba loại ngoại lệ 32/39/40 px (save chip, dải 7 ngày, pill thẻ trống) đều có
  vùng bấm 44 px hoặc khoảng cách, ghi ở `devices.md`.
- Ảnh: `frames/day6-2026-12-05/` + `frames/capture.md` (PNG gitignore).

## Cái đã sửa trong ngày 6

1. **Khung Split 597×834** thật: `.bb-device` là container query, mỗi cụm tự đổi cột; không scale.
2. **Bàn phím**: nút `Bàn phím` vẽ bàn phím ảo, hạ `--bb-screen` bằng `--bb-kb`; Esc đóng, focus ở lại ô nhập;
   ô nhập cuộn vào tầm nhìn; bàn phím tắt ở 1440 (không có bàn phím ảo trên desktop).
3. **Focus ring**: sửa lỗi tự gây ra — `[tabindex]` làm h1 nhận viền đen khi focus bằng chương trình;
   chỉ vẽ ring cho `:focus-visible` của control thật, `tabindex="-1"` không vẽ.
4. **Target 44 px**: search/map/chip (discover), pill/aside link 36/40 → 44 (me), `Chọn` 34 và `Sửa` 23 → 44
   (onboarding), nút ảnh 40 → 44 (discover). Ba ngoại lệ có chủ đích: dải 7 ngày 39, save chip 32, `.ec-pill` 40.
5. **Event `?qty=`**: số vé đọc lúc mở, ghi lại khi đổi, Làm lại xoá — refresh/back không mất lựa chọn.
6. **Discover Enter/Esc**: Enter trong ô tìm focus kết quả đầu; Esc từ kết quả về Home (bước 1) và trả focus
   nút mở Search.
7. **Host Esc**: Esc đóng xác nhận đang mở, trả focus về nút mở (hoặc menu nếu không còn); đóng bằng nút cũng trả focus.

## Không làm / biết trước

- Không dựng lại màn nào, không thêm state, không đổi dữ liệu, chữ, ảnh.
- Không kiểm trên iPad/Magic Keyboard thật; bàn phím ảo là **mô phỏng chiều cao**, không phải bàn phím hệ điều hành.
- Không có Safari 16.2 thật trong máy; chỉ dùng CSS đã có trong app (container query, `:focus-visible`, `dvh` có fallback).
- `position: sticky` của cột mua ở event và panel host là grid item, không `fixed`; ở Split chúng gập xuống.
- Ảnh PNG không commit (xem `.gitignore`), chỉ commit bảng `frames/capture.md`.

## Nguồn

2 nguồn ngoài + 1 nguồn trong mỗi cụm, URL đã mở ngày 2026-12-05:
[`research/sources-devices.md`](research/sources-devices.md).

## Liên kết

- Hub năm cụm: [`index.html`](index.html)
- Chuẩn của mission: [`../missions/STANDARD.md`](../missions/STANDARD.md)
- Bản nền: [`../days-5-roles_v3/`](../days-5-roles_v3/)
- Câu hỏi gốc: [`../questions/day-06.json`](../questions/day-06.json) · trả lời: [`../decisions/day-06.json`](../decisions/day-06.json)
