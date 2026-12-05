# Ngày 5 · vai — bản v3 “Quiet paper + nón lá”

Bản v3 của `days-5-roles`. State, URL, thứ tự bước và dữ liệu của v2 giữ nguyên;
bố cục nới ở 1100 px để hết cột trống, hàng chỉ có một sự kiện co về **680 px**
canh trái từ 700 px, còn lại đổi lớp trình bày và thêm một companion nón lá
**nằm trong chrome theo luồng nội dung**. Bản v2 đã audit
vẫn nguyên ở `../days-5-roles_v2/`; `AUDIT-v2.md` trong folder này là bản ghi
lịch sử.

**Mở:** `index.html` — một trang vào năm cụm; hoặc từng cụm `discover/`,
`event/`, `me/`, `host/`, `onboarding/`.

**Ảnh:** `frames/v3-2026-12-04/` (PNG bị `.gitignore`
`/docs/prototypes/**/*.png`; xem README trong đó — 64 khung matrix, cả bubble
đóng và mở, cộng 4 khung Browse Nhạc ở 1194/1440 cho trạng thái một sự kiện mỗi
ngày).

**Đọc:** `AUDIT-v3.md` (palette, linh vật, bộ ảnh lấp ló 2026-12-04, lỗi
thị giác và cách sửa gốc) ·
`research/design-division-2026-12-04.md` và
`research/division-layout-mascot-2026-12-04.md`,
`research/division-single-row-mascot-2026-12-04.md` (Hermes `frontend` + cách áp
dụng), `research/hermes-mascot-compact.md` (Hermes `frontend` + `lead` cho đợt thu nhỏ
dụng vào prototype).

## Đã đổi

- **Home**: một nền giấy, một surface; bỏ gradient band, nền be của guest note
  và header pill; link/footer về mực; clay chỉ còn ở trạng thái.
- **Toàn app**: cùng paper/surface/clay; bỏ radial ở Của tôi; dải vai phẳng.
- **Bố cục rộng**: từ 1100 px, Browse/Search dùng cột 1200 px thay vì bị kẹp
  680 px. Từ 700 px, một ngày chỉ có 1 sự kiện giữ `.daygroup`, `.rows` và
  `.rrow` ở **680 px canh trái**; tiêu đề ngày, số “1 buổi”, giá và tim kết thúc
  cùng mép, không còn hàng 1200 px với khoảng giữa trống. Ngày có 2+ sự kiện vẫn
  chia hai cột (1194: 503 px/hàng; 1440: 580 px/hàng). Ở stage 1440, khung app
  dùng hết bề ngang thay vì thu nhỏ và chừa hai dải desk; caption/role/step vẫn ở
  trên.
-   **Linh vật nón lá**: một con mỗi màn ở cả năm cụm, **lấp ló** ở góc dưới
  phải khung app (`.bb-device`): chỉ nón + vành + mặt + hai mắt nhô lên khỏi
  dock/thanh đáy hoặc mép dưới màn hình, phần thân bị cắt đúng đường mép ấy.
  Cỡ **56 px** dưới 752 px và **64 px** từ 752 px (một bạn nhỏ, không phóng
  to thêm ở desktop — xem `research/hermes-mascot-compact.md` và
  `research/hermes-mascot-peek.md`). Phần nhô: **34 px** ở 390, **36 px** ở
  834, **38 px** ở 1194 (dải 40 px); 1440 đứng trọn **64 px** trong lề giấy
  phải (Home 78, Host 90, Event 88–120, Onboarding 130), riêng Của tôi 1440
  chỉ có 32 px lề nên dùng dải 40 px. Ở 390 hình núp sau dock (đỉnh 76 px)
  hoặc thanh vé (78 px); 834 dock canh giữa 227–607 nên hình nép mép dưới ở
  góc; 1194 và Của tôi 1440 nằm trong dải 40 px sát đáy. Không màn nào chừa
  dải riêng: `nonla.js` đặt `--nl-cover` = đỉnh hình + **8 px** trên
  `.bb-device` (42/44 px; 118 px khi núp sau dock 390; dải 40 px =
  38 + 2; 8 px ở 1440 margin), các cụm cắt vùng cuộn theo biến đó — `.app-paper` (onboarding),
  `.sh-main` (discover), `.v23-scroll` + flow/ticket (event), `.st-scroll`
  (host), `.me-main` (me). `.sh-frame` dưới 1100 không còn chừa 96 px cho
  dock (chỉ Map giữ, vì sheet ghim đáy), nên 834 dùng được chỗ bên cạnh
  dock. Hình không nhảy giữa các bước; Của tôi 834 không cần inset cột phải
  nữa. Chạm: hình trượt hẳn ra khỏi chỗ nấp (~250 ms) rồi bubble mở **phía
  trên đỉnh hình**, canh phải theo mép phải hình, đuôi hướng xuống mặt.
  Bubble không đè chữ/giá/nút: vùng cuộn thường nhường một dải bằng
  `--nl-tip` (đáy vùng cuộn lùi lên trên bubble 8 px); nội dung ghim
  (`sticky`/`fixed`, như thẻ đặt chỗ Event 1194/1440) thì bubble leo lên
  trên nó thay vì cắt, và đuôi tự ẩn khi bubble ở xa hình. Không bao giờ ra
  ngoài khung. Vùng chạm **44×44 px** trong suốt, dừng ở đường cắt để không
  giành tap của dock. Có **9 biểu cảm** trong một sprite: calm, warm,
  curious, thinking, wink, focus, cheer, cozy và listening; biểu cảm đổi
  theo cụm + bước + vai, và theo view thực tế (Browse đã lưu, Search, Map,
  Empty). Mở bubble thì mặt “listening”, đóng trả về biểu cảm của màn.
- **Gợi ý**: chỉ bước quan trọng mới có badge “?” **20 px** trên vành nón ở
  **mọi bề rộng** (vùng chạm 44 px); pill “Gợi ý” 24 px cũ đã bỏ vì nó to
  hơn cả phần hình nhô ra. Chạm badge/linh vật mới mở một câu ngắn;
  `Esc`/`×` đóng, auto-hide 9 s; không tự mở.

## Kiểm tra

- **24 tổ hợp = 6 màn × 390/834/1194/1440**, đóng và mở: **48 ảnh** ở
  `frames/peek-2026-12-04/` (Playwright, DPR 2, `?embed=1&capture=1`,
  reduced motion) + `_measure.json`. Đo lại: phần nhô **34 px** (390),
  **36 px** (834), **38 px** (1194; Của tôi 1440 trong dải 40 px), **64 px**
  đứng trọn lề phải (1440 Home/Host/Event/Onboarding); `--nl-cover` = đỉnh
  hình + **8 px** (42–44 px; 118 px khi núp sau dock 390; 8 px ở 1440
  margin); **0** ô chữ/ảnh/nút được vẽ trong hộp hình (`elementsFromPoint`
  7×7 trên 24 state đóng); vùng chạm **44×44 px**; chạm mở **24/24**;
  bubble **254×101 px** (390) / **280×87 px** (834+), nằm trong khung,
  **giao với mọi chữ/giá/nút/CTA = 0 ở 24/24 state mở** (đo trên rect đã
  cắt theo `overflow` và khung; `_measure.json` ghi từng phần tử), chữ
  trong bubble không bị cắt; 0 console/page error. Đã xem cả 48 ảnh (24 mở
  từng ảnh, 24 đóng qua contact sheet) — không ảnh nào sai.
- **23 case biểu cảm**: đủ 8 mặt theo trạng thái + `listening` khi mở bubble;
  0 console/page error; ảnh sprite tải đúng. Chuyển route/filter giữ mascot
  trong DOM ngay frame kế tiếp nhờ `MutationObserver`, không còn khoảng trống
  500 ms.
- Chi tiết số đo và bảng tip ở `AUDIT-v3.md`.
