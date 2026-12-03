# Vỏ chung Ngày 2 — một header, một rail, một dock

Vỏ dưới đây là bản **cụm Host dựng và đo** (`day-02-shell/host/`). Nó không phải bản vẽ lại của
`shared/stage.css` (đó là khung ngoài của prototype); đây là vỏ **bên trong màn**: thứ thay cho
header riêng của từng màn.

## 1. Bốn phần

| Phần | Ở đâu | Việc |
| --- | --- | --- |
| `sh-head` | trên cùng, mọi khung | ảnh/route host · kicker + tiêu đề màn · trạng thái · gập panel (chỉ 834) · `⋯` |
| `sh-rail` | cột trái, **1194 / 1440** | 10 màn chia **3 nhóm**: Dựng sự kiện (1–5) · Điều hành (6–9) · Quản trị (10), + link sang cụm khác |
| `sh-dock` | **390**: đáy, 4 mục · **834**: dải trên, 10 bước | đổi màn không cần quay lại |
| `sh-body` | giữa | chỗ của màn; `position: relative` để section `inset: 0` |

## 2. Số đo (một bộ, không đổi theo cụm)

| Khung | header | rail | dock | lề trái nội dung = lề header |
| --- | --- | --- | --- | --- |
| 390×844 | 56 px | — | 58 px, 4 mục | 16 px |
| 834×1194 | 60 px | — | 44–46 px, 10 bước | 30 px |
| 1194×834 | 60 px | 200 px | tắt | 34 px |
| 1440×900 | 64 px | 232 px | tắt | 48 px |

Điểm chạm: mọi mục rail/dock ≥ 44 px (đo trong `check-shell.mjs`, không đo bằng mắt).
Container queries `@container screen (min-width: …)`; không `position: fixed`; không `@media` theo viewport
(ngoài `prefers-reduced-motion`).

## 3. Vì sao cụm Host hợp với vỏ này

- **Create** cần *rail + form + preview*: rail giữ 5 bước, panel giữ bản xem trước; ở 834 panel **gập được**
  (852 px → 0, lưới 2 → 1 cột) để form lấy lại chiều ngang khi cần.
- **Money & door** là bảng: ở 1194/1440 nó cần chiều ngang, không cần cột đọc — cùng một rail nhưng main
  bỏ trần 780 px và bảng có tiêu đề cột.
- **Admin** là màn thứ ba của cùng công việc, không phải tab của Hub: rail đưa nó thành **1 lần bấm** thay vì
  `⋯ → Quản trị` như code hôm nay.

Chỗ vỏ **cản**: Hub (Tổng quan/Việc/Đội/Tiền) vốn đã có tab riêng; rail 10 mục làm phẳng 4 tab đó thành
4 dòng cùng cấp với 5 bước Create, nên ở 1194/1440 tab của Hub bị ẩn để không lặp. Ai đang ở trong Hub sẽ
mất cảm giác "4 tab của một sự kiện" mà chỉ còn "dòng thứ 7 trong danh sách". Đó là giá phải trả để Admin và
Money cách một lần bấm.

## 4. Trạng thái từng cụm

| Cụm | Owner chọn (`decisions/day-02.json`) | Vỏ này | Ghi chú |
| --- | --- | --- | --- |
| host | `split-steps` — Cột bước + preview | **có** — `day-02-shell/host/` | bản tham chiếu: rail bước + preview ở 1194/1440, dải bước + panel gập ở 834, từng bước ở 390 |
| onboarding | `alone` — Đứng riêng, toàn màn | chưa áp trong bản này | đúng như vỏ dự đoán: không rail, không gì cạnh tranh sự chú ý; vẫn phải đặt trong khung đọc trên màn lớn, không phải cột 390 giữa khoảng trắng |
| discover | `two` — Hai cột + rail | chưa áp trong bản này | rail giữ điều hướng, danh sách cạnh chi tiết; dock 390 thay thanh lọc cố định |
| event | `sticky` — Panel dính bên phải | chưa áp trong bản này | một cột đọc + panel hành động dính: rail có thể thừa, cần lý do bằng chữ nếu bỏ |
| me | `split` — Danh sách + nội dung | chưa áp trong bản này | master–detail; rail 10 mục không thay được lưới tuần |

Vỏ chỉ đáng dùng nếu **bỏ nó đi thì màn đổi thật**: ở Host, bỏ rail/dock thì phải quay lại 4–6 lần bấm để
tới Tiền/Quản trị (`notes.md` có bảng trước/sau). Cụm nào bỏ vỏ mà vẫn y hệt thì ghi rõ là vỏ thừa.

Chỉ **host** có bản dựng trong lượt này; bốn cụm còn lại là quyết định của owner cho mission của chúng — bảng trên
chỉ ghi lựa chọn đã chốt, không phải trạng thái đã dựng.
