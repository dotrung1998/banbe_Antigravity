# Ngày 5 · vai — bản v2

> Bản ghi lịch sử của v2. Bản hiện tại là `AUDIT-v3.md`.

Bản sửa của `../day-05-roles/`. Dữ liệu, state, URL và luồng giữ nguyên; chỉ đổi
lớp trình bày. Mở `index.html`, hoặc từng cụm `me/`, `host/`, `discover/`,
`event/`, `onboarding/`.

Ảnh kiểm tra: `frames/v2-2026-12-03/`. Đây là bản ghi v2; `me/notes.md` là bản
ghi gốc của `day-05-roles`.

## Hai lỗi owner nêu

**1. Hộp “Đội dự án · hộp thư” quá to.** Bỏ hẳn hộp đó khỏi luồng đọc. Lời giải
thích nằm sau một dấu `?` trong tiêu đề mục **Hoạt động** — đúng chỗ câu hỏi
“hộp thư này của ai” được hỏi. Web (834/1194/1440): rê đúng dấu `?`, bấm hoặc
tab vào là mở. Mobile (390): chạm để mở, chạm lần nữa để đóng; panel có thêm
nút × 44 px. `Esc` và chạm ra
ngoài cũng đóng. Nút có `aria-expanded`, `aria-controls`; panel `role="region"`,
`aria-label`, tiêu đề + nút đóng. Panel đo được 271×178 ở 1194, 279×178 ở 834,
350×155 ở 390.

**2. Khoảng cách lộn xộn, nhiều font, mục chính quá nhỏ.** Một thang chữ và một
thang cách cho cả cụm Của tôi:

| Vai | Cỡ / cân / dòng | Ghi chú |
|---|---|---|
| Tiêu đề màn | 40 / 500 / 1.02 | Newsreader; 40 ở 1194/1440, 36 ở 834, 30 ở 390 |
| Tên người đối thoại | 34 / 500 / 1.02 | Newsreader; 34 ở 1194, 36 ở 1440, 32 ở 834; app bar 27 ở 390 |
| **Tiêu đề mục** | **20 / 600 / 1.25** | Be Vietnam Pro, màu ink; 48 px + 1 đường kẻ |
| Tên dòng | 15 / 600 / 1.3 | Be Vietnam Pro |
| Thân | 15 / 400 / 1.6 | tin nhắn, mô tả |
| Thân phụ | 13.5 / 400 / 1.6 | dòng hướng dẫn, empty |
| Meta mục | 12.5 / 500 / 1.45 | nhãn mục, aside; màu muted |
| Meta dòng | 12 / 400 / 1.4 | host · ngày, snippet |

Chỉ hai họ chữ. Newsreader chỉ còn ở tiêu đề màn, tên người, ngày lớn, giá, tên
sự kiện trên vé. Mọi nhãn mục, tên dòng, nút, meta mục (12.5/500), meta dòng
(12/400), thân phụ (13.5/400) và tin nhắn là Be Vietnam Pro. Tiêu đề mục 20/600
đo ở 390, 834, 1194 và 1440.

Thang chính: 4 · 8 · 12 · 16 · 24 · 32 · 48. Khoảng giữa các mục luôn lấy từ
thang này. Vài giá trị quang học nhỏ hơn (3 cho icon–chữ, 6 cho nhãn–giờ,
10/14 cho padding icon) chỉ nằm bên trong một dòng, không dùng để ngăn mục.
Tiêu đề mục → nội dung 12; mục → mục 24; ba cột bắt đầu cùng một đường 20;
hàng trong danh sách 12–14 trên/dưới; icon → chữ 4–8.

Kích thước khối bố cục nằm ngoài thang và chỉ dùng một lần: 20 px đường bắt
đầu cột, 28/36 px gutter hai cột, 36/40/44 px padding pane, 96 px chừa dock ở
834. Đây là kích thước khối, không phải khoảng giữa hai mục.

## Đầu vào division

Hermes profile `frontend` đọc corpus **Agency Agents** ngày 2026-12-03:
`design/design-ui-designer.md`, `design-ui-finish-gate-reviewer.md`,
`design-ux-architect.md`, `design-brand-guardian.md`,
`engineering/engineering-frontend-developer.md` (và các file product — không có
file nào về polish UI). Bản ghi đầy đủ ở
`research/design-division-2026-12-03.md`.

Đã theo: tối đa hai họ chữ; tiêu đề mục 18/600 (nâng lên **20** vì owner thấy
17 vẫn nhỏ ở cột 320); một mẫu tiêu đề mục 48 px dùng cho cả ba cột; `?` 44 px
trong tiêu đề, không phải hộp trong nội dung; chỉ dùng thang 4–48; không
gradient/kính/bo quá tay.

## Đã đổi

Các thay đổi kiểu chữ/bố cục dưới đây là thiết kế, không phải hành vi; chỗ đo
hành vi nằm ở bảng trong mục Hộp thư và ở mục Kiểm tra.

### Hộp thư

- **Bỏ hộp giải thích** và **bỏ thẻ vai** trong danh sách. Thẻ vai lặp lại dải
  vai ngay trên; hộp giải thích đẩy cuộc trò chuyện đầu xuống dưới màn 390.
- **`?` trong tiêu đề “Hoạt động”**: 20 px glyph trong 44 px; panel 13.5/1.55
  rộng đúng cột; mobile mở thành khối ngay dưới tiêu đề, không phải sheet che.
  Ở 1194 nút nằm trong cột (right 379 < cột 404), không bị đẩy sang cột giữa.
- **Kênh đội** thành một dòng cuối danh sách: “Kênh đội Zalo · Google Meet —
  Project Hub ↗”, không còn là thẻ thứ hai.
- **Landing 1194**: bỏ tiêu đề 40 px “Chọn một lá thư” và hộp “Chưa chọn cuộc
  trò chuyện nào”; thay bằng mục **Cuộc trò chuyện** 20/600 + một dòng “Chọn
  một cuộc trò chuyện ở danh sách bên trái. Dùng ↑ ↓ rồi Enter.”; không còn
  thẻ, nút, foot. Sidebar “Trong hộp thư” chỉ còn hai tiêu đề + host/ngày, bỏ
  2 cuộc/Chưa đọc/Đã lưu trữ 0/Đã xoá 0 và ghi chú. Tab “Tin nhắn” không còn
  “· 1”; số chưa đọc chỉ còn pill trên + chấm dòng. 390 list cũng chỉ còn
  “Tin nhắn”.
- **Cột trò chuyện từ 834 trở lên là một khung chat thật.** Đầu cột và thanh
  soạn tin đứng yên, chỉ `.me-letters` cuộn; cơ chế dùng chung cho 834/1194/1440,
  không phải override riêng từng bề rộng. Chỗ đặt cột Sự kiện là khác nhau:
  834 xếp dưới thread, 1194/1440 sang phải. Bỏ dòng phụ “Về …” (dải sự kiện đã
  có tên, ngày, giờ, khu vực, giá), nên đầu cột chỉ còn tiêu đề mục + tên người.
  Ở 1194 dải chỉ còn ngày/giờ (khu vực/giá ở cột Sự kiện), nhờ vậy thread vừa
  khung và dải “Hôm qua” không bị đẩy lên trên mép.

  Ở 834 vùng tin nhắn còn 245 px; lần mở cuộn tới **118/363** để meta “Bạn
  18:20” của bubble “Hôm qua” sát nhãn (1 px) và answer 09:41 vẫn hiện; nhãn
  ngày sticky ở mép trên, nên tin đầu tiên nhìn thấy vẫn có “Hôm qua”. Mỗi
  ngày là một `.me-daygroup`, nhãn sticky chỉ thuộc nhóm ngày đó. Sau khi gửi,
  thread cuộn tới **đáy tin cuối**, không tới `scrollHeight`: margin cuối của
  bubble không bị kéo vào. Ở lần mở, nếu ngay dưới nhãn chỉ còn đuôi một
  `.me-msg` không có chữ, thread đưa tin trọn đầu tiên lên sát nhãn và thêm
  đúng phần đệm cuối cần để cuộn tới: 834 mở **118/363** (21 px spacer), meta
  “Bạn 18:20” sát nhãn (1 px, text 24 px; bubble bắt đầu phía trên nhãn),
  answer 09:41 hiện. Sau khi gửi, giữ đáy tin cuối rồi né toast: **185/430**,
  dưới nhãn là đuôi bubble “Mình cao 1m72…” của bubble trước (không có dòng
  chữ trọn — ca bất khả thi hình học ở 245 px, xem Giới hạn), meta đọc được
  đầu tiên “Nhà Chung 09:41” ở 57 px, tin mới **558–582**, toast **584–608**
  (24 px) không chồng. 1194/1440/390 mở: thread vừa khung nên không cuộn; tin
  đầu trong ngày được kéo lên bằng margin-top âm trong cùng `toEnd` (không
  phải container query), nên ngay dưới nhãn là **meta đọc được** (`<b>` của
  “Nhà Chung 18:02”), meta cách nhãn **0 px**, under không còn
  `.me-daygroup`; 834 giữ nguyên 1 px và cách cuộn 118.

  | Bề rộng | Vùng tin nhắn | Thanh soạn tin trước → sau khi gửi | Toast | Cột Sự kiện |
  |---|---|---|---|---|
  | 390 | thread vừa trang lúc mở (page 0), meta “Nhà Chung 18:02” 0 px under `<b>`; sau khi gửi tin một dòng page 16, tin mới ở 599, meta “Nhà Chung 18:02” 0 px | 655 → 655 | cách 7 px, dưới composer | ẩn |
  | 834 | `.me-letters` cuộn, 245 px thấy; mở **118/363** (21 px spacer), meta “Bạn 18:20” sát nhãn (1 px; text 24 px; bubble bắt đầu trên nhãn), answer 09:41; gửi xong **185/430**, dưới nhãn là đuôi bubble “Mình cao…” (không có dòng chữ trọn), meta “Nhà Chung 09:41” 57 px, tin mới 558–582, toast 584–608 (24 px) không chồng | 615 → 615 | cách 7 px, trên composer | dưới thread, 720–1014; dock 1108 |
  | 1194 | mở 362/362, meta “Nhà Chung 18:02” 0 px under `<b>`; sau khi gửi tin một dòng 429/362, cuộn 59, phần tử đầu là chữ trả lời ở 0, meta đầu tiên “Bạn 18:20” 60 px, under `.me-msg-text`, text mới 669–693 | 717 → 717 | cách 7 px, dưới composer | cột phải, 170–463 |
  | 1440 | mở 418/418, meta “Nhà Chung 18:02” 0 px under `<b>`; sau khi gửi tin một dòng vẫn 418/418, cuộn 0, meta “Nhà Chung 18:02” 0 px, tin mới ở 646 | 779 → 779 | cách 7 px, trên composer | cột phải, 174–467 |

  Số **118/185/59/0** là các trạng thái mở/gửi tin một dòng trong frame (834
  mở, 834 gửi, 1194 gửi, 1440 mở/gửi; 390 gửi page 16). Các trạng thái gửi 2/3/5 dòng không
  còn được khẳng định trong bản này; bộ ảnh và bộ đo chỉ dùng tin một dòng.
  Quy tắc vẫn là đáy tin cuối, không phải `scrollHeight`; ở lần mở 834, luật
  tin-trọn-đầu-tiên chỉ thêm đệm cuối để meta “Bạn 18:20” lên sát nhãn,
  không đổi đáy.

  Phạm vi “meta 0”: 1194/1440/390 **mở** (meta “Nhà Chung 18:02”); ở 1194
  **gửi** phần tử đầu là chữ trả lời đọc được ở 0 và meta đầu tiên “Bạn 18:20”
  60; 1440/390 **gửi** meta “Nhà Chung 18:02” 0; 834 **gửi** đuôi bubble + meta
  “Nhà Chung 09:41” 57. Đã đo thêm phương án 834 meta 0: **242/489**
  (pad 60), meta “Nhà Chung 09:41” 0, text mới **501–525**, toast 584–608,
  gap 59 px; hình có khoảng trống lớn dưới tin mới nên giữ **185/430** (đuôi
  bubble + meta 57) — trade-off có số, không phải bỏ sót.

- **390**: tên người đối thoại lên app bar (`Hộp thư · Nhà Chung`), bỏ đầu cột
  lặp lại; cả thread vừa một màn lúc mở, không còn tin cuối bị thanh soạn tin
  che. Sau khi gửi tin một dòng trang cuộn 16 (tin mới ở 599, trên composer 655);
  thanh soạn tin sticky vẫn ở 655. Eyebrow đổi theo cặp span + container
  query, nên 834/1194 vẫn “Của tôi · Hộp thư” chứ không lặp “Hộp thư” hai lần.
- **Aside “Trong hộp thư”**: hai cuộc trò chuyện thành tiêu đề + host/ngày,
  không còn bảng khoá/giá trị, số đếm, hai dòng 0 hay ghi chú.
- Đếm trong tiêu đề rút còn “2 cuộc” để `?` không bị đẩy sang cột giữa; số
  chưa đọc chỉ còn pill ở thanh trên và chấm ở dòng, không lặp ở tab hay
  sidebar. Một gốc từ cho cả màn:
  “cuộc trò chuyện” ở aside/tiêu đề cột, “Trò chuyện” ở ô thống kê; trong giao
  diện render không còn “hội thoại”.
- Xác nhận sau khi gửi là **toast** 24 px (padding 4/12) nằm trong form soạn
  tin; 834/1440 `bottom: calc(100% + 8px)` (đo 7 px trên composer), 1194/390
  `top: calc(100% + 7px)` (đo 7 px dưới composer); tự tắt sau 2,4 s. Không còn
  hàng 34 px đẩy layout rồi nằm lại, và không còn neo `bottom: 200/120px`
  theo bề rộng.

### Lịch

- Bối cảnh host chuyển từ thẻ trên ngày thành dải một dòng sau tab ngày
  (`.me-context`) ở 390/834/1194/1440.
- “Đã lưu” ở 1194 là danh sách thật trong cột trái; ở 390 là fold 48 px. Bỏ
  khoảng cộng đôi giữa hai section khi xếp dọc (44 → 24).
- Tháng, “Đã lưu”, “Tuần này” dùng cùng tiêu đề mục 20/600; số ngày 17/600;
  nhãn thứ 11/600.
- Segmented “Lịch của tôi / Khám phá” dừng ở 440 px ở 1440, không kéo hết cột.

### Tài khoản

- `Hồ sơ đang thiếu` ở 390 là một mục phẳng bắt đầu ở mép cột, không còn hộp
  nét đứt; ở 1194 cùng tiêu đề 20/600 với `Dự án bạn ở` và `Tóm tắt`. Câu về
  tab đổi thành “Vai này chỉ có phần Cá nhân, không có Hosting riêng.” để đúng
  cả khi thanh tab không hiện ở 390.
- Bỏ bóng 4 px dưới khối danh tính ở 390/1194 (nó vẽ thành đường thứ hai dày
  gấp đôi).
- `Dự án bạn ở` và `Hosting` hết màu muted; cân bằng dòng cho giá trị dài.

### Bốn cụm còn lại

Chỉ đổi vai của chữ và nhịp tiêu đề mục ở 1440/390, không đổi bố cục/dữ
liệu/luồng (đây là kiểu chữ, không phải hành vi):
host (nhãn 14, tiêu đề thẻ 17, dòng 15; markup host không có tiêu đề mục
riêng), discover (mục 17, meta 12.5), event (mục 18, hero/giá vẫn serif),
onboarding (mục 18, nhịp 24/12).

## Kiểm tra đã chạy

- `node --check me/screen.js`, `node --check shared/premium.js`.
- 29 ảnh Playwright ở 390, 834, 1194, 1440 (`frames/v2-2026-12-03/`), mỗi ảnh
  một context mới; script chờ `premium.css` thật sự áp (biến `--ui-ink`) và thử
  lại nếu request CSS bị rớt. Có đủ bốn trạng thái gửi: `me-inbox-834-sent`,
  `me-inbox-1194-sent`, `me-inbox-1440-sent`, `me-inbox-390-sent`. Lần capture
  này sạch: không `ERR_CONNECTION_RESET`, 29/29 ảnh non-zero và load được
  (`naturalWidth > 0`), 0 ảnh 0 byte, không FAIL. Danh sách file trên đĩa:
  `discover-1440`, `discover-390`, `event-1440`, `event-390`, `host-1440`,
  `host-390`, `me-account-1194`, `me-account-390`, `me-account-834`,
  `me-inbox-1194-sent`, `me-inbox-1194`, `me-inbox-1440-sent`, `me-inbox-1440`,
  `me-inbox-390-sent`, `me-inbox-390`, `me-inbox-834-sent`, `me-inbox-834`,
  `me-inbox-help-834`, `me-inbox-help-1194`, `me-inbox-help-1440`,
  `me-inbox-help-390`, `me-inbox-list-1194`, `me-inbox-list-390`,
  `me-schedule-1194`, `me-schedule-1440`, `me-schedule-390`,
  `me-schedule-834`, `onboarding-1440`, `onboarding-390`
  (29 file `.png`).
- v2 tự chứa stage: các màn v2 dùng `shared/stage.js`/`shared/stage.css`
  trong folder; `index.html` gốc dùng `shared/stage.css`; bản
  `docs/prototypes/shared/stage.js` đã trả về HEAD. Ngoài v2 còn dirty
  pre-existing: `day-05-roles/`, `second-brain/`, `.hermes/`, `.scratch/`,
  `decisions/day-07.json`.
- Toast: 834/1440 nằm trên thanh soạn tin 7 px; 1194/390 là con của
  `.me-composer`, cách mép dưới composer 7 px. Pill 24 px (padding 4/12) thay
  32 px cũ. 834 gửi: text mới 558–582, toast 584–608, không giao
  (`toastOverText=false`), text in view; 1194 gửi: text 669–693, toast
  801–825; 1440 gửi: text 646–670, toast 748–772; 390 gửi: text 599–623,
  toast 739–763 — cả bốn `toastOverText=false`.
- 834: `.me-letters` 245 px thấy / 430 px nội dung sau gửi (spacer 0.73 px);
  mở 118/363, meta “Bạn 18:20” 1 px; gửi 185/430, dưới nhãn là đuôi bubble
  “Mình cao…” (không có dòng chữ trọn), meta “Nhà Chung 09:41” 57 px, text mới
  558–582, toast 584–608 không chồng, composer **615 → 615**, aside 1014,
  dock 1108, page 0. Ca 834 gửi là bất khả thi để vừa đủ bubble “Hôm qua” +
  answer + tin mới + toast trong 245 px; trạng thái 185 giữ tin mới đọc trọn
  trên toast và không dựng thêm policy cuộn.
- 1194: mở 362/362, meta “Nhà Chung 18:02” 0 px under `<b>`; gửi tin một dòng
  429/362, cuộn 59, phần tử đầu là chữ trả lời ở 0, meta đầu tiên “Bạn 18:20”
  60 px, under `.me-msg-text`, text mới 669–693; composer 717 → 717; toast dưới
  composer 7 px, `toastOverText=false`. 1440: mở 418/418, meta “Nhà Chung 18:02” 0 px
  under `<b>`; gửi xong vẫn 418/418, cuộn 0, meta “Nhà Chung 18:02” 0 px, tin
  mới 646; composer 779 → 779; toast trên composer 7 px. 390: mở page 0, meta
  “Nhà Chung 18:02” 0 px under `<b>`; gửi xong page 16, tin mới 599; composer
  655 → 655; toast dưới composer 7 px,
  `toastOverText=false`.
- Không tràn ngang ở 390/834/1194/1440 (`scrollWidth` của document và
  `.bb-screen`); không console/page error ở bốn bề rộng.
- Đo kiểu chữ ở 390/834/1194/1440: tiêu đề mục 20/600, tên dòng 15/600, meta
  mục 12.5/500, meta dòng 12/400, dòng hướng dẫn 13.5/400.
- 1194 list landing: **Cuộc trò chuyện** 20/600 + dòng hướng dẫn; không còn
  tiêu đề 40 “Chọn một lá thư” hay hộp `.me-empty`; tab “Tin nhắn” không số;
  sidebar hai thread, không số đếm; 390 list cũng “Tin nhắn”.
- Tương tác `?`: ở 834/1194/1440 rê tiêu đề **không** mở (`aria-expanded=false`),
  rê hoặc bấm đúng `?` mở; ở 390 chạm mở → chạm đóng; nút × đóng và trả focus
  về `?` mà không mở lại; chạm ra ngoài đóng và cũng trả focus về `?`; `Esc`
  đóng panel ở cả bốn bề
  rộng, không đổi bước đang xem (kiểm ở bước 4) và không lùi thread ở
  834/1194/1440 (đã chặn handler `Esc` của màn).
- Gửi tin: toast trong form soạn tin, cách 7 px ở cả bốn bề rộng; sau 2,5 s
  toast rỗng và `display:none`. Ở 1194 sau gửi `.me-letters` cuộn 59 px (tin
  một dòng); ở 1440 tin mới vẫn vừa (646, cuộn 0); ở 390 page 16 (tin mới 599);
  ở 834 `.me-letters` cuộn 185 px, text mới 558–582, toast 584–608, không chồng.
- `text-wrap: balance` cho giá trị dài; đã đo lại “Việc đội, lời mời · không sửa
  giá” không còn chữ mồ côi ở 1440.
- Dọn dẹp: `grep` không còn `.hx-section-head`, `.me-state`, `.me-sample`; đã
  xoá `stateBand()`, các dòng ghi chú prototype và CSS chỉ để ẩn chúng.

## Giới hạn

- Đây là prototype tĩnh: không có backend, không kiểm thử trên iOS/Android thật.
- 834 là bố cục hai cột (danh sách + thread); cột Sự kiện nằm dưới thread trong
  cột phải vì không đủ chỗ cho cột thứ ba. Vùng tin nhắn 245 px; mở 118/363,
  meta “Bạn 18:20” 1 px. Gửi xong 185/430: dưới nhãn là đuôi bubble “Mình
  cao…” (không có dòng chữ trọn), meta “Nhà Chung 09:41” 57 px, tin mới
  558–582, toast 584–608 (24 px) không chồng, composer 615. Không thể có
  bubble “Hôm qua” đầy đủ + answer + tin mới + toast trong 245 px; trạng thái
  185 giữ tin mới đọc trọn, không thêm policy cuộn thứ hai. Đây là giới hạn
  hình học, không phải wrapper `.me-daygroup`.
- Ở 1194, dải “Hôm qua” chắc chắn ở lần mở đầu (362/362, meta “Nhà Chung
  18:02” 0 px under `<b>`). Sau khi gửi, thread cuộn 59 px như một chat bình thường; nhãn ngày
  sticky ở mép, không trôi lên trên. Ở 390 sau khi gửi page 16 (tin mới
  599, trên composer 655); thanh soạn tin sticky vẫn đứng yên.
- Bốn cụm ngoài `me` giữ bố cục riêng (host có dải vai đầy đủ hơn); bản v2 chỉ
  đồng bộ vai chữ, không ép chúng thành cùng một màn.
- `me/screen.js` vẫn là file lớn của bản gốc (dữ liệu, state, template, bàn
  phím, scroll). Bản v2 chỉ tách phần trình bày sang `shared/premium.css` và
  hành vi `?` sang `shared/premium.js`; chưa tách template/scroll controller.
- Hover được kiểm bằng Playwright, không phải chuột thật; mobile kiểm bằng
  viewport 390, không phải thiết bị cảm ứng.
