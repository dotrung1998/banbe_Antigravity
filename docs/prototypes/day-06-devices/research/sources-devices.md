# Nguồn · Ngày 6 · Thiết bị

Mission yêu cầu **2 nguồn ngoài + 1 nguồn trong mỗi cụm**. Tất cả URL dưới đây đã mở ngày
2026-12-05; nguồn trong là bản Ngày 5 v3 đang dựng, không phải tài liệu suy diễn.

## Bảng nguồn theo cụm

| Cụm | Nguồn ngoài 1 | Nguồn ngoài 2 | Nguồn trong | Điều đã lấy |
| --- | --- | --- | --- | --- |
| Onboarding | Apple HIG · Onboarding — <https://developer.apple.com/design/human-interface-guidelines/onboarding> | Apple HIG · Keyboards — <https://developer.apple.com/design/human-interface-guidelines/keyboards> | `day-05-roles_v3/onboarding/notes.md` (9 state, 4 khung, lưới 1/2 cột) | Giữ lời mời trước tờ khai; ở 597/390 bàn phím không được che ô đăng nhập; Enter trên tile = chọn, không phải submit sớm |
| Khám phá | Apple HIG · Split views — <https://developer.apple.com/design/human-interface-guidelines/split-views> | Material 3 · Window size classes — <https://m3.material.io/foundations/layout/applying-layout/window-size-classes> | `day-05-roles_v3/discover/notes.md` + `../roles.md` | Compact (<600) = một cột; medium (600–839) = list/detail; expanded (≥840) = map + panel. Split 597 vì vậy là map + sheet, không phải hai cột |
| Sự kiện | Apple HIG · Layout — <https://developer.apple.com/design/human-interface-guidelines/layout> | WCAG 2.2 · 2.5.8 Target Size (Minimum) — <https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html> | `day-05-roles_v3/event/notes.md` (17 state, cột mua) | Vùng đọc giữ 60–75 ký tự; cột mua là aside thật ở 1194/1440, không phải sticky đè; nút điều khiển chính ≥ 44 px (2.5.8 cho phép 24 px + khoảng cách, nhưng app chọn 44) |
| Của tôi | Apple HIG · Split views — <https://developer.apple.com/design/human-interface-guidelines/split-views> | Apple HIG · Keyboards — <https://developer.apple.com/design/human-interface-guidelines/keyboards> | `day-05-roles_v3/me/notes.md` (9 state, index + pane) | 834/1194/1440 = master-detail thật; 597/390 = một cột, Back trả đúng dòng; composer chat phải nằm trên bàn phím và trên dock |
| Host | Apple HIG · Multitasking — <https://developer.apple.com/design/human-interface-guidelines/multitasking> | Apple HIG · Entering data — <https://developer.apple.com/design/human-interface-guidelines/entering-data> | `day-05-roles_v3/host/notes.md` (9 state vận hành, bảng tiền) | Split 597 không được coi là iPad ngang: một cột, panel phải gập xuống; bảng tiền cuộn trong bảng, số không bị cắt; Esc đóng xác nhận và trả focus |

## Ghi chú đọc nguồn

- **Apple HIG · Layout** dùng chung cho cả 5 cụm: không có "mobile phóng to"; mỗi khung có
  breakpoint riêng, lề 16/24/32, và vùng đọc có `max-width`. Đây là lý do `.bb-screen` là
  container query chứ không phải media query theo cửa sổ.
- **Material window size classes** cho ngưỡng compact/medium/expanded. Apple không đặt số cố
  định cho iPad Split 50/50, nên lấy 597×834 làm trường hợp compact thực tế: 597 < 600.
- **WCAG 2.5.8** là mức AA 24×24 px, không phải 44. App giữ 44 cho điều khiển chính; các
  ngoại lệ 32/39/40 px đều có vùng bấm 44 px hoặc khoảng cách ≥ 24 px và được ghi ở
  `devices.md` mục "Ngoại lệ đã đo".
- **Split views / Multitasking** giải thích vì sao không dùng `position: fixed` cho cột phải:
  ở Split, cột phải không tồn tại; panel phải là một phần của grid, gập xuống dưới.
- **Keyboards** giải thích yêu cầu "ô nhập không bị bàn phím che" và "Enter không được submit
  khi đang gõ IME". Bản này mô phỏng bàn phím bằng `?keyboard=1` (thu `.bb-screen` lại
  `--bb-kb`), không giả lập phím cứng của iPad.

## Nguồn trong đã đối chiếu

- `../missions/STANDARD.md` — 4 khung, Làm lại, `#bN`, liên kết cụm, không sửa `src/`.
- `../missions/plan.json` — mission Ngày 6, 5 câu hỏi Glance.
- `../roles.md` — 8 vai, từ vựng quyền dùng lại trong bảng devices.
- `day-05-roles_v3/event/screen.js` — `TOTAL_STEPS`, `setQty`, `reset`; nơi thêm `?qty=`.
- `day-05-roles_v3/shared/stage.js` + `stage.css` — khung 390/834/1194/1440, `?embed=1`.

## Nguồn đã kiểm nhưng không dùng

- Material 3 `list-detail` canonical URL trả **404** khi kiểm 2026-12-05, nên không đưa vào
  bảng. Ngưỡng lấy từ window size classes thay thế.
- Các bài "iPad split view CSS" không có ngày/phiên bản engine nên không dùng làm căn cứ.
