# Division Design · đầu vào cho bản v3

**Nguồn:** Hermes profile `frontend` (Claude Sonnet), chạy một lần ngày
2026-12-04, chỉ trả nguyên tắc — không sửa code, không audit repo.

**Lệnh:** `hermes -p frontend chat --oneshot -Q --format text --query-file
/tmp/banbe-v3/hermes-prompt.md` (exit 0).

**Giới hạn corpus:** guard của bot chặn bốn file
`design-brand-guardian.md`, `design-ui-designer.md`,
`design-ui-finish-gate-reviewer.md`, `design-ux-architect.md` trong
`/Applications/Agency Agents.app/.../corpus-baseline/`. Bot ghi rõ câu trả lời là
**UNVERIFIED với corpus**. Nguồn có thật duy nhất là bản ghi lần đọc corpus ngày
2026-12-03 ở `design-division-2026-12-03.md` (ba điều: nhất quán trước, polish
sau; không gradient/kính/animation để “trông được thiết kế”; token thay vì chỉnh
lẻ). Vì vậy tài liệu này không trích dẫn corpus mới và không dùng câu “corpus
nói” cho các nguyên tắc suy luận.

**Prompt:** mô tả Home có 4–5 tông be + band gradient + guest card + clay ở link/
icon/chip/footer; owner muốn minimal + premium; cần linh vật nón lá hướng dẫn
đúng chỗ. Yêu cầu ba phần: palette + 3 quy tắc đo được; 3 nguyên tắc đặt linh
vật + 2–3 khoảnh khắc nên dùng và 1 nên tránh; 3 dấu hiệu “premium” cụ thể; ghi
rõ file corpus đã dùng; tối đa 450 từ.

## Câu trả lời nguyên văn

Tôi không đọc được 4 file corpus. Đường dẫn `/Applications/Agency Agents.app/.../corpus-baseline/design/` nằm ngoài vùng guard cho phép (lỗi "Blocked"), và repo không có bản sao. Vì vậy các nguyên tắc dưới đây là suy luận của tôi từ bài toán. Chúng không phải trích từ corpus.

Phần duy nhất có nguồn là `docs/prototypes/days-5-roles_v2/research/design-division-2026-12-03.md:72-83`. File đó ghi lại lần đọc corpus hôm 2026-12-03. Nó nêu 3 điều: nhất quán trước, polish sau; không dùng gradient, kính hay animation chỉ để "trông được thiết kế"; token thay vì chỉnh lẻ từng chỗ. Cả ba đều đúng với bài toán này.

**1. Palette (UNVERIFIED với corpus)**
- Giữ **1 nền + 1 nền phụ + 1 mực + 1 nhấn**.
  - Nền: paper duy nhất.
  - Nền phụ: một sắc cùng họ, chỉ dành cho card và chip.
  - Mực: text.
  - Nhấn: clay, dành riêng cho hành động chính và trạng thái đang chọn.
- Moss và honey chỉ xuất hiện khi có trạng thái ngữ nghĩa (còn chỗ, cảnh báo). Không dùng để trang trí.
- Field, band gradient và guest card gộp về paper hoặc nền phụ. Bỏ gradient.
- Ảnh sự kiện là nguồn màu duy nhất. UI xung quanh phải trung tính. Ảnh dùng cùng tỉ lệ khung, cùng bo góc, và có scrim cố định ở nơi chữ đè lên ảnh.
- Ba quy tắc kiểm được:
  1. Không quá 2 sắc nền khác nhau trong một viewport Home, đo bằng computed `background-color`.
  2. Clay chỉ nằm ở nút chính và chip đang chọn. Link, icon và footer chuyển sang mực hoặc muted. Đếm số phần tử clay trên mỗi viewport, tối đa 3.
  3. Mọi màu lấy từ token. Một hex tự do trong CSS của Home là lỗi.

**2. Linh vật nón lá**
- Nguyên tắc:
  1. Linh vật chỉ xuất hiện khi người dùng cần được dẫn đến bước tiếp theo, và luôn đi kèm đúng một hành động.
  2. Một lần một con trên mỗi màn hình, nhỏ hơn ảnh sự kiện, không bao giờ nằm trên ảnh.
  3. Cùng nét vẽ và cùng bảng màu (mực và clay), không thêm màu mới.
- Nên dùng:
  - Trạng thái trống: Tonight không có sự kiện, kèm nút "Xem cuối tuần".
  - Lần đầu vào Home của khách, kèm một lời mời đăng nhập.
  - Gợi ý "For You" khi người dùng chưa chọn sở thích.
- Nên tránh: header, thanh tìm kiếm và danh sách sự kiện đang có dữ liệu. Ở đó linh vật chỉ là trang trí và cạnh tranh với ảnh.

**3. "Premium" (đo được)**
- Chữ: tối đa 2 họ, thang cố định. Tiêu đề mục không nhỏ hơn tên dòng của mục đó.
- Màu: một sắc nền chiếm trên 80% diện tích. Chữ đạt tương phản 4.5:1.
- Nhịp: mọi khoảng cách thuộc bậc 4/8/12/16/24/32. Không có số lẻ. Các thẻ ảnh có cùng tỉ lệ và cùng bo góc.

Corpus đã dùng: không đọc được file nào trong 4 file bạn nêu (`design-brand-guardian.md`, `design-ui-designer.md`, `design-ui-finish-gate-reviewer.md`, `design-ux-architect.md`). Chỉ có bản ghi gián tiếp ở `design-division-2026-12-03.md`. Để có bản có nguồn, hãy cấp cho tôi bản sao các file đó vào inbox của bot, hoặc chạy lại prompt trong phiên có quyền đọc `/Applications`.

## Đã áp vào bản v3

### Palette

- Giữ đúng bốn vai: paper `#f7f3ea`, surface `#fcfaf5`, mực `#1b1813`, nhấn
  clay `#9b5a3b`; thêm field `#efe8db` cho chip đang chọn và ô nhập.
- Home: bỏ gradient band, nền be của guest note, nền be của header pill và
  màu clay ở link/footer. Guest note còn một dải hairline; band phẳng.
- Đo computed ở Home 1440: `.sh-top`, `.roleband`, `.band` cùng
  `rgb(247, 243, 234)`; `.searchbar` và `.sh-area` cùng `rgb(252, 250, 245)`;
  `.guestnote` là `rgba(0, 0, 0, 0)`. Đúng 2 nền trong viewport.
- Các cụm khác dùng cùng paper/surface; event giữ `--ev-table` cho cuống vé
  (một sắc giấy có chức năng), me bỏ radial và giữ panel chrome, onboarding giữ
  panel chờ. Không thêm gradient mới.

### Linh vật

- Một dáng tĩnh trích từ `../non-la-motion-study.html`, bỏ animation; asset
  `shared/nonla-guide.svg` (6.025 byte, viewBox `18 24 164 164`), cùng nét và
  họ màu rơm/đất nung, không dùng làm token UI.
- Có mặt ở cả năm cụm, một con mỗi màn, nằm trong `.bb-device` (sibling của
  `.bb-screen`) nên không cuộn và không bị re-render xoá. Ở desktop có rail,
  nó nằm trong rail trái (x 16–72), ngoài vùng nội dung 84 px.
- Khác có chủ ý với nguyên tắc “chỉ xuất hiện ở điểm quyết định”: owner yêu cầu
  linh vật **ở khắp mọi nơi**. Vì vậy nó luôn hiện như một companion; phần
  guidance mới chỉ xuất hiện ở bước quan trọng, dưới dạng nhãn “Gợi ý” nhỏ.
  Không tự mở bubble, không chiếm header/search.
- Ở 390, companion có thể chạm mép một card/row (Home, Của tôi) nhưng không
  chồng CTA; xem mục đo trong `../AUDIT-v3.md`.

### Premium

- Không thêm họ chữ, không đổi thang chữ hay bố cục của v2; chỉ đổi màu và
  companion. Token thay cho chỉnh lẻ; không gradient/kính; clay chỉ còn ở trạng
  thái (tim đã lưu, tab/rail đang chọn, nút chính).
- Ảnh sự kiện vẫn là nguồn màu lớn nhất; UI quanh ảnh trung tính.

## Không áp

- Không dùng linh vật thay cho hành động chính; nó không tự chặn luồng, không
  tự mở, và ẩn dưới các sheet z-index 40 (thanh toán/soạn tin) để không che form.
- Không thêm màu mới cho UI. Màu vật liệu của linh vật (rơm, da, áo đất nung)
  chỉ nằm trong illustration.
