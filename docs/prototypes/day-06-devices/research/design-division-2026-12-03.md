# Division Design · đầu vào cho bản v2

**Nguồn:** Hermes profile `frontend` (Claude Sonnet), chạy một lần ngày
2026-12-03, chỉ đọc — không audit, không sửa code. Corpus: app **Agency Agents**,
`/Applications/Agency Agents.app/Contents/Resources/resources/corpus-baseline/`.

**File đã đọc:** `design/design-ui-designer.md`,
`design/design-ui-finish-gate-reviewer.md`, `design/design-ux-architect.md`,
`design/design-brand-guardian.md`, `engineering/engineering-frontend-developer.md`.
Các file product không có nội dung về polish UI.

**Prompt:** mô tả đúng bài toán — inbox 3 cột (320/620/262) và 390 px; ba lỗi
owner nêu (hộp giải thích quá to, khoảng cách lộn xộn, quá nhiều font, tiêu đề
mục nhỏ hơn chữ phụ); yêu cầu 6 phần: typography, spacing, section header,
`?`, anti-pattern, “quiet premium”.

Dưới đây là câu trả lời nguyên văn, rút gọn phần suy nghĩ của bot.

## 1. Typography

- Tối đa **hai họ chữ**. Một sans cho toàn bộ UI; mono chỉ cho ID/code. Serif
  không có trong chrome; nếu brand cần, chỉ cho wordmark hoặc một tên sự kiện
  trong cột facts, không cho hàng, nhãn hay meta. *(design-ui-designer;
  design-ui-finish-gate-reviewer — “name the typography role”)*
- Không viết hoa tiêu đề mục, tên dòng, câu tiếng Việt; viết hoa phá dấu.
- Thang 12/14/16/18/20/24: tiêu đề màn 24/700/1.2; **tiêu đề mục 18/600/1.3**;
  tên dòng 15/600/1.35; thân 14/400/1.5; meta 12/400/1.4 muted.
- Kiểm tra phân cấp: tiêu đề mục **không bao giờ nhỏ hơn hàng của nó**
  *(design-ux-architect, “Visual Weight System”)*.

## 2. Nhịp cách

- Bậc 4, 8, 12, 16, 24, 32; thêm 48 cho lề trang. Không số tuỳ hứng.
- Mục → mục 24 (32 trên desktop); lề cột 16 ở 390, 24 ở 620; tiêu đề → nội dung
  12; hàng 12 dọc/16 ngang; trong hàng, tên → meta 4; giữa các meta 8; icon → chữ
  8 ở cỡ 14–16, 4 ở 12. *(design-ui-designer “spacing system”; design-ux-architect
  “8-point vertical rhythm”)*

## 3. Mẫu tiêu đề mục 3 cột

- **Một component** cho cả ba cột: cao 48, lề ngang 16, baseline trùng nhau, 1
  đường kẻ dưới. *(design-ui-finish-gate-reviewer, “Implementation fidelity”)*
- Trái: nhãn 18/600. Ngay sau, đếm 12/400 muted, cách 8.
- Phải: một hành động ghost 14 hoặc icon 32 trong vùng chạm 44.
- 390: ba tiêu đề thành một hàng cùng ngữ pháp, đếm đứng cạnh nhãn — không chỉ
  xếp chồng. *(design-ui-finish-gate-reviewer, “preserves the job”)*

## 4. Dấu `?`

- Đặt **inline, cách nhãn 8 px**, hoặc căn phải trong tiêu đề. Không bao giờ là
  hộp trong luồng nội dung.
- Glyph 16–20 trong vùng chạm 44. *(design-ui-designer, 44 px)*
- Hover/focus mở; click/chạm ghim; Esc hoặc chạm ngoài đóng; mobile mở thành
  sheet nhỏ.
- Markup: `<button type="button" aria-label="Giải thích: …" aria-expanded
  aria-controls>`; panel `role="tooltip"` hoặc vùng `aria-describedby`;
  `:focus-visible` 2 px offset 2; bàn phím đầy đủ; contrast 4.5:1.
  *(design-ui-designer; engineering-frontend-developer)*
- Copy: **1–2 câu, khoảng 140 ký tự**. Panel nói mục này để làm gì, không dạy
  cách app chạy.

## 5. Ba anti-pattern

1. **Visual fragmentation** — sửa bằng token, không bằng chỉnh lẻ từng chỗ.
   *(design-ui-designer; design-brand-guardian)*
2. **Giá trị hard-code theo component** — font hay số cách mới cho một hộp. Sửa
   bằng hệ token, một primary + một secondary. *(design-ux-architect, “semantic
   names”)*
3. **Phân cấp theo default của component library** — mọi block cùng cân, tiêu
   đề mục nhỏ hơn hàng. *(design-ui-finish-gate-reviewer)*

## 6. “Quiet premium”

Corpus không định nghĩa cụm này; đây là điều các file ngụ ý:

- Premium là **baseline nhất quán trước**, polish sau. *(design-ux-architect)*
- Không được nói “sạch” hay “premium” mà không chỉ ra người dùng thấy/làm được gì
  khác. *(design-ui-finish-gate-reviewer)*
- Không gradient, kính, bo quá tay, animation chỉ để “trông được thiết kế”.
  *(design-ui-finish-gate-reviewer)*
- Mật độ và phân cấp theo sản phẩm: sự kiện và hành động kế tiếp là lần đọc đầu.
- Nhất quán giữa các điểm chạm là brand: một giọng, một hệ chữ, một hệ cách.
  *(design-brand-guardian; design-ui-designer)*

## Đã áp vào bản v2

Xem `../AUDIT-v2.md`. Một sai lệch có chủ ý: tiêu đề mục dùng **20/600** thay vì
18/600, vì owner thấy 17 px vẫn nhỏ ở cột 320 px; 20 vẫn lớn hơn tên dòng 15 và
nhỏ hơn tiêu đề màn 34–40. Panel `?` dài hơn 140 ký tự một chút vì phải giữ câu
phân quyền “kênh ngoài banbe chỉ là link, không phải quyền”.
