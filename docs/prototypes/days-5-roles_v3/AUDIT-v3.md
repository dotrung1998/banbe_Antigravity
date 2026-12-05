# Ngày 5 · vai — bản v3 “Quiet paper + nón lá”

Bản v3 kế thừa `../days-5-roles_v2/`: **state, URL, thứ tự bước và dữ liệu không
đổi**; bố cục mở rộng ở 1100 px và hàng một sự kiện co về 680 px canh trái từ
700 px (xem §4.7). Ba lớp mới:
palette phẳng hơn, companion nón lá đặt **trong chrome theo luồng nội dung**,
và một nhãn “Gợi ý” chỉ ở những bước cần quyết định. Không sửa `screen.js` của
cụm nào; companion là file ngoài, tự tìm host trong dải vai / app bar / sheet
head của màn đang hiện.

Mở `index.html` hoặc từng cụm. Ảnh: `frames/v3-2026-12-04/` (PNG bị gitignore;
README trong đó liệt kê 64 khung matrix + 2 khung Đã lưu rộng). Đầu vào division:
`research/design-division-2026-12-04.md` và bản bổ sung
`research/division-layout-mascot-2026-12-04.md` (Hermes `frontend`, chỉ research).

---

## 1. Vì sao Home rối, và cách sửa

Screenshot owner nêu có năm tông be trong cùng một màn: header pill, dải vai,
guest banner, band gradient và chip đang chọn; clay còn nằm ở link, icon, footer.
Ảnh sự kiện nhiều màu, nên lớp UI mà cũng nhiều màu thì mắt không có chỗ nghỉ.

Bản v3 giữ đúng bốn vai:

| Vai | Mã | Dùng cho |
|---|---|---|
| paper | `#f7f3ea` | nền màn, header, dải vai, band, footer |
| surface | `#fcfaf5` | card, header pill, ô tìm kiếm, bubble |
| field | `#efe8db` | chip/tile đang chọn, ô nhập |
| ink | `#1b1813` | chữ, link, icon, viền |
| muted | `#6b6457` | meta, nhãn phụ |
| clay | `#9b5a3b` | **chỉ** trạng thái: tim đã lưu, tab/rail đang chọn, nút chính |

Đã bỏ:

- gradient ở band Home và radial ở `me-shell`;
- nền be của guest note (còn một dải hairline);
- nền be của header pill (về surface);
- clay ở link/footer (về ink, gạch chân khi hover);
- nền be của role band (về paper, cùng một đường kẻ).

Đo computed ở Home 1440, sau khi CSS áp:

- `.sh-top`, `.roleband`, `.band` → `rgb(247, 243, 234)`;
- `.searchbar`, `.sh-area` → `rgb(252, 250, 245)`;
- `.guestnote` → `rgba(0, 0, 0, 0)`.

Đúng **2 nền** trong viewport Home. Ở 390/834/1194 kết quả giống. Các cụm khác
đưa paper/surface/clay về cùng họ; event giữ `--ev-table` cho cuống vé, me giữ
panel chrome, onboarding giữ panel chờ — đây là các surface có chức năng, không
phải band màu trang trí.

Phạm vi đã sửa:

- `shared/palette-v3.css`: token paper/surface/field/clay, override event/me/
  onboarding, bỏ radial `me-shell`, role band phẳng.
- `discover/screen.css`: token Home, header pill, search, tab, guest strip,
  band, pager, map card, role band, link/footer.
- 5 `index.html`: thêm `palette-v3.css`, `nonla.css`, `nonla.js`; crumb v3.

Không đổi ảnh, tỉ lệ ảnh, thang chữ, khoảng cách hay thứ tự nội dung.

---

## 2. Linh vật nón lá

### Asset

Một figure trích từ `../non-la-motion-study.html`, giờ có **9 biểu cảm trong
một sprite** `shared/nonla-expressions.svg` (viewBox `18 24 164 164`): calm,
warm, curious, thinking, wink, focus, cheer, cozy, listening. Cùng dáng nón
lá/mặt/áo đất nung, cùng nét với study; chỉ mắt, miệng, tay, độ nghiêng đầu và
một vài dấu nhỏ đổi. Đây là illustration, không phải token UI: màu rơm/da/đất
nung chỉ nằm trong file SVG. `shared/nonla-guide.svg` được giữ làm bản tĩnh
tham chiếu nhưng app không render nó nữa.

### Một con mỗi màn, nằm trong chrome

Companion **không còn là lớp nổi**. Không có `.nl-layer`, không đặt
`absolute`/`fixed` theo khung app và không dựa vào z-index để đè nội dung. Nó là
một item của grid/flex trong chrome hiện tại, nên bounding box của nó không thể cắt
vào card, giá, CTA hay hàng danh sách. Badge hint vẫn là lớp `absolute` trong
companion; **bubble cũng không còn absolute**. Khi người dùng chạm, JS chuyển
bubble vào một hàng `.nl-tiprow` mới của host: hàng đó nằm trong luồng layout,
đẩy nội dung xuống thay vì phủ lên. Đóng thì hàng bị xoá và bubble trở lại
companion (ẩn). Bubble mang token riêng của `.nl-tiprow` (surface, hairline,
ink, muted, clay) và font sans của companion; đuôi bubble được JS canh theo tâm
mascot, kể cả khi mascot không nằm ở mép phải (host 390, map).

| Cụm / state | Host | Cách đặt | Nhãn |
|---|---|---|---|
| onboarding, cả 9 bước | `.ob-rolebar` | ô `companion` trong lưới; <700: `id companion` / `line line`; ≥700: `id line companion`; ≥1194: `id line why companion` | có ở 1, 2, 5, 8 |
| discover Home / Browse / Search / empty / saved | `.rb-band` | `.nl-actions` ở ô `action`, cạnh nút “Bảng quyền” | có ở 1, 2, 6 (theo vai) |
| discover Map (không có role band) | `.map-sheet .sheet-head` | cùng hàng với tiêu đề khu vực và nút mở sheet; bubble chèn sau `.sheet-head` trong sheet | không |
| event detail | `.rb-band` | `.nl-actions` ở ô `action`, cạnh “Bảng quyền” | có ở 1, 3, 4, 8, 9 (theo vai) |
| event ticket / bank | `.apphead .headactions` | cạnh nút chia sẻ; dải vai đang ẩn; bubble vào hàng đầu của `.ticketflow`/`.bankflow` dưới app bar | có ở 4 |
| event invited (không có “Bảng quyền”) | `.rb-band` | thẳng vào ô `action` có sẵn, không tạo hàng mới | không |
| me, cả 9 bước | `.rb-band` | `.nl-actions` ở ô `action`, cạnh “Bảng quyền” | có ở 1, 2, 8 |
| host, cả 9 bước | `.rb-band-actions` | cùng hàng flex với “Đổi vai” + “Bảng quyền” | có ở 1, 8, 9 |

### Biểu cảm theo trạng thái

Mỗi màn chỉ có một mascot; mặt đổi khi cụm/bước/vai đổi, hoặc khi view thực tế
đổi. Không đổi theo thời gian, không tự mở bubble.

| Biểu cảm | Dùng ở |
|---|---|
| `calm` | Home member, event bình thường, me bước 2 |
| `warm` | onboarding 1/5, Home/Browse Đã lưu của member |
| `curious` | onboarding câu hỏi, Search, Map, Home guest, event invited |
| `thinking` | Home/Browse empty, event hết hạn/ sự cố host |
| `wink` | Saved gate của guest, onboarding 8, me 8, event 9 guest |
| `focus` | Host bước 1, event giữ chỗ, Home host |
| `cheer` | Event ticket thành công, host xác nhận tiền |
| `cozy` | Me bước 1 |
| `listening` | Chỉ khi bubble đang mở |

Idle là một nhịp dọc **0,7 px / 6,4 s**; đổi mặt có pop **240 ms**. Bubble mở
thì dừng idle và nghiêng nhẹ 1,2°; đóng trả lại mặt của màn. Reduced motion tắt
idle/pop/transform, giữ mặt tĩnh.

Kích thước theo bề rộng: nút mascot **64 px** từ 700 px và **56 px** dưới
700 px; trong app bar hẹp là **60/52 px** để vừa chiều cao 54–68 px của bar.
Figure lấp đầy lòng nút (padding 2 px), nên thân nón/mặt/áo rõ hơn hẳn ô 40 px
cũ mà vẫn không tràn ra ngoài chrome. Companion cao đúng bằng nút; lúc đóng
không tạo thêm hàng; lúc mở, `.nl-tiprow` là **một hàng mới** trong
band/flow/sheet, và hàng nội dung bên dưới bị đẩy xuống. Hint là badge tròn
**24 px** ở góc mascot dưới 700 px; từ 700 px là pill chữ “Gợi ý”
**48,6 × 26 px** bên trái mascot. Ở 390 px badge chỉ nhô 5 px vào padding của
dải, không lấn chữ hay nút.

### Guidance: nhãn nhỏ, không tự mở

Lần đầu làm, bubble tự mở sau khi vào màn và che tiêu đề card ở Home / nút xác
nhận ở host. Đã bỏ auto-open. Bây giờ:

- Bước quan trọng: một nhãn nhỏ cạnh linh vật; bước không quan trọng **không có
  nhãn**.
- Chạm nhãn hoặc linh vật: mở đúng một câu trong `.nl-tiprow` ngay dưới
  chrome, bubble rộng 254 px, tự tắt sau 9 s. Nội dung bên dưới dời xuống chứ
  không bị bubble phủ.
- Đóng bằng `×` hoặc `Esc`; `aria-expanded` trên linh vật, bubble
  `role="status" aria-live="polite"`, nút đóng có vùng chạm 44 px.
- Bước không có tip: không có nhãn; linh vật vẫn hiện, chạm thì trả câu mặc định
  “Mình ở đây khi cần. Bước quan trọng mình sẽ nhắc.”
- Đổi bước/đổi role: bubble đóng, nhãn cập nhật. Nguồn bước là
  `[data-stage].dataset.currentStep`, nên hoạt động cả trong `?embed=1` (stage
  đổi bước bằng `BBStage.go` mà không ghi hash) và ở stage thường.
- Poll 500 ms giữ companion ở đúng chrome sau mỗi lần cụm render lại; không can
  thiệp vào render của cụm.

Đo ở **cả hai trạng thái**. Lúc đóng, phần được đo là mascot + hint. Lúc mở,
bubble là một item trong `.nl-tiprow` và được đo cùng mascot; không có
overlay, không tăng z-index, không giảm kích thước. Nội dung dưới hàng tip
được đẩy xuống, nên giao hình học vẫn là **0 px²**. Ảnh `*-open` ghi lại đúng
trạng thái mở này.

### Bảng tip

| Cụm | Bước có tip | Điều kiện |
|---|---|---|
| onboarding | 1, 2, 5, 8 | mọi vai |
| discover | 1, 6 | chỉ guest |
| discover | 2 | mọi vai (empty) |
| event | 1 | chỉ guest |
| event | 3, 4, 8, 9 | 3/4/8 mọi vai; 9 guest |
| me | 1, 2, 8 | mọi vai |
| host | 1, 8, 9 | mọi vai |

Nội dung là một câu, không dạy lại toàn bộ màn; ví dụ event 3 “Giữ chỗ 30 phút.
Thanh toán xong mới có vé.”, host 8 “Chỉ xác nhận khi tiền đã vào. Vé mở sau đó.”

---

## 3. Division: đã theo gì, khác gì

Hermes `frontend` trả về bốn nguyên tắc palette (một nền + một nền phụ + một
mực + một nhấn; tối đa 2 nền/viewport; clay chỉ hành động/trạng thái; ảnh là
nguồn màu), ba nguyên tắc linh vật (một con/màn, nhỏ hơn ảnh, không đè ảnh,
cùng nét/màu) và ba dấu hiệu premium (2 họ chữ, thang cố định, tương phản
4.5:1, nhịp 4–32).

Đã theo: palette 4 vai; Home 2 nền; clay chỉ trạng thái; một con/màn; không
gradient mới; không thêm họ chữ; token thay vì chỉnh lẻ.

Khác có chủ ý:

1. **Linh vật luôn hiện**, không chỉ ở điểm quyết định — owner yêu cầu “ở khắp
   mọi nơi”. Phần guidance mới chỉ xuất hiện ở bước quan trọng. Đây là lý do
   mascot có mặt cả ở bước không có tip, với câu mặc định khi chạm.
2. **Không auto-open**. Guidance vẫn “ngắn” và đúng chỗ, nhưng không chiếm màn;
   người dùng chủ động mở.
3. **Không còn trade-off “linh vật nổi đè card”**. Bản trước để mascot absolute
   và đè lên card Home / hàng “Lịch của tôi” ở 390. Bản này đưa nó vào role
   band/app bar/sheet head: ở 390 nó chia ô action với “Bảng quyền”, onboarding
   có ô companion riêng, host nằm trong `.rb-band-actions`, event ticket nằm
   trong `.headactions`, map nằm trong `.sheet-head`. Bubble mở cũng vào hàng
   tip trong luồng, không dùng overlay. Giao với nội dung là **0 px²** ở cả
   **204 state đóng** và **204 state mở** đã đo.
4. **Màu vật liệu của illustration** (rơm, da, áo đất nung) không phải token UI;
   nó không được dùng cho link/chip/button.

Giới hạn corpus: guard của Hermes chặn bốn file Agency Agents, nên câu trả lời
là **UNVERIFIED với corpus**; nguồn có thật là bản ghi đọc corpus 2026-12-03.
Không có trích dẫn corpus mới cho v3. Xem
`research/design-division-2026-12-04.md`.

---

## 4. Đã kiểm

### 4.1 · Bubble đóng: 51 state × 4 = 204 state

Mỗi cụm được mở một lần ở mỗi bề rộng, rồi đi qua **toàn bộ** bước bằng
`BBStage.go` + `BBNonla.sync`, không reload. Vì vậy cùng một state có cùng DOM
như ảnh chụp. Tất cả ở trạng thái bubble đóng.

| Cụm | Số state | Giao | Tràn ngang | Console/page |
|---|---:|---:|---:|---:|
| onboarding | 36 | 0 px² | 0 | 0 |
| discover | 28 | 0 px² | 0 | 0 |
| event | 68 | 0 px² | 0 | 0 |
| me | 36 | 0 px² | 0 | 0 |
| host | 36 | 0 px² | 0 | 0 |
| **Tổng** | **204** | **0** | **0** | **0** |

Khoảng cách cạnh gần nhất của bộ 20 ảnh lõi được ghi ở §4.1c/§4.1d; bảng này
là kiểm tra toàn bộ 204 state sau khi tăng mascot, nên chỉ cần giao = 0 và
không có tràn/lỗi.

Cách đo:

- Lấy `getBoundingClientRect()` của mascot và của hint (nếu đang hiện).
- Duyệt các phần tử nội dung đang hiện trong `.bb-screen`: `h1–h4`, `p`, `li`,
  `button`, `a`, `input`, `select`, `textarea`, `article`, `figure`, `.pcard`,
  `.rrow`, `.st-card`, `.me-line`, `.v23-bar`, `.map-chip`, `.pin`,
  `.rb-band-id`, `.rb-band-line`, `.rb-facts`, `.rb-band-actions`, `.role-why`,
  `.headbtn`, `.sheet-row`.
- Bỏ ancestor/descendant của companion và chính companion/hint; bỏ phần tử
  `display:none`, `visibility:hidden`, opacity 0, hoặc rect ≤ 1 px.
- Giao = diện tích phần chồng theo trục x × trục y; ghi nhận nếu > 0,1 px².
  Khoảng cách = khoảng hở cạnh gần nhất (0 nếu giao).

Kết quả tổng:

- **204/204** state có đúng **1** `.nl-companion` và **1** `.nl-mascot`; không
  state nào mất mascot hoặc để nó rời khỏi `.bb-screen`.
- **0** state có giao với nội dung; **0** overflow
  (`documentElement.scrollWidth - clientWidth` và `.bb-screen` đều 0).
- **0** console error, **0** page error trong suốt 204 state.
- **204/204** state giữ đúng bước yêu cầu; **204/204** bubble đóng lúc đo.
- **68** lượt state × bề rộng có hint; đúng các bước trong bảng tip, không có
  nhãn ở bước không quan trọng.
- Mascot đo được **56×56** ở 390 và **64×64** ở 834/1194/1440; app bar hẹp
  **52×52** / **60×60**.

### 4.1b · Bubble mở: 51 state × 4 = 204 state

Mỗi state được mở bằng một cú chạm thật vào `.nl-mascot`, chờ 140 ms rồi đo
trước auto-hide. Cùng bộ 51 bước và 4 bề rộng như 4.1.

| Cụm | State mở | Giao bubble/mascot với nội dung | Tràn ngang | Console/page |
|---|---:|---:|---:|---:|
| onboarding | 36 | 0 px² | 0 | 0 |
| discover | 28 | 0 px² | 0 | 0 |
| event | 68 | 0 px² | 0 | 0 |
| me | 36 | 0 px² | 0 | 0 |
| host | 36 | 0 px² | 0 | 0 |
| **Tổng** | **204** | **0** | **0** | **0** |

Bubble mở **204/204**, đúng **1** bubble và **1** mascot mỗi state; bubble
**254×81,8 px** (hoặc **254×101,3 px** ở Home), luôn nằm trong viewport.
`.nl-tiprow` xuất hiện ở **160** state dạng band, **40** state dạng flow và **4**
state dạng sheet (map). Không state nào mất mascot, tràn ngang hoặc báo lỗi.

### 4.1c · 20 ảnh lõi, bubble mở

Đo trên đúng 5 cụm × 4 bề rộng của bộ ảnh lõi. Mỗi ô là **0 px² giao · khoảng
cách cạnh gần nhất** giữa bubble và phần tử nội dung gần nhất.

| Cụm / state mở | 390 | 834 | 1194 | 1440 |
|---|---:|---:|---:|---:|
| onboarding · bước 1 | 0 px² · 10 px | 0 px² · 33,3 px | 0 px² · 34,6 px | 0 px² · 34,6 px |
| discover Home · bước 1 | 0 px² · 14,2 px | 0 px² · 20 px | 0 px² · 12 px | 0 px² · 12 px |
| event detail · bước 1 | 0 px² · 9 px | 0 px² · 20 px | 0 px² · 20 px | 0 px² · 20 px |
| me · bước 8 | 0 px² · 9,3 px | 0 px² · 20 px | 0 px² · 20 px | 0 px² · 20 px |
| host · bước 8 | 0 px² · 17 px | 0 px² · 14 px | 0 px² · 14 px | 0 px² · 14 px |

Các số trên là **đúng** 20 ảnh lõi; bảng 4.1b là toàn bộ 204 state. Không có
state nào để bubble chạm nội dung sau khi tip row đã dành chỗ.

Ví dụ bounding box lúc mở:

| Ảnh mở | Bubble | Hàng tip | Gần nhất |
|---|---|---|---|
| onboarding 390 | x116–370, y108,8–190,5 | band | 10 px |
| discover Home 390 | x120–374, y137–238,3 | band | 14,2 px |
| event ticket 390 | x116–370, y62–143,8 | flow | 13,5 px |
| discover Map 390 | **x16–270**, y473,6–555,4 | sheet | 10 px |
| host 390 | x104–358, y204,6–286,3 | band | 17 px |

Bộ đo 32 state của bộ ảnh (20 ảnh lõi + 12 fallback) dùng thêm bộ dò nội dung
rộng: mọi phần tử có **text node trực tiếp**, mọi
`button/a/input/select/textarea`, và các card/hàng đã biết. Nền bản đồ
`.map-img` bị sheet che được coi là trang trí, không phải card/chữ/CTA/hàng.

### 4.1d · 20 ảnh lõi, bubble đóng

Bảng dưới là khoảng cách tới phần tử nội dung gần nhất ở **đúng state được
chụp** trong bộ 5 cụm × 4 bề rộng; đây không phải giá trị nhỏ nhất trên toàn
bộ các bước (bảng 4.1 mới là min toàn cụm).

| Cụm / ảnh lõi | 390 | 834 | 1194 | 1440 |
|---|---:|---:|---:|---:|
| onboarding · bước 1 | 32,4 px | 38 px | 43,5 px | 43,5 px |
| discover Home · bước 1 | 18,6 px | 77,6 px | 116,4 px | 150,9 px |
| event detail · bước 1 | 12 px | 38,2 px | 32 px | 143,7 px |
| me · bước 8 | 22,8 px | 25 px | 109,7 px | 114,3 px |
| host · bước 8 | 19,7 px | 32,9 px | 118,8 px | 132,9 px |

Ví dụ bounding box (trạng thái tĩnh):

| Ảnh / state | Mascot | Host | Giao |
|---|---|---|---|
| discover Home 390, guest, b1 | x318–374, y72–128 | `.nl-actions` trong `.rb-band` | 0 px² |
| discover Home 1440, guest, b1 | x1344–1408, y73–137 | `.nl-actions` trong `.rb-band` | 0 px² |
| event detail 390, guest, b1 | x314–370, y15–71 | `.nl-actions` trong `.rb-band` | 0 px² |
| event ticket 390, member, b4 | x318–370, y0,5–52,5 | `.headactions` | 0 px² |
| event invited 390, b10 | x314–370, y8–64 | ô `action` của `.rb-band` | 0 px² |
| me 390, guest, b8 | x314–370, y81–137 | `.nl-actions` trong `.rb-band` | 0 px² |
| host 390, host, b8 | x222,4–278,4, y137,6–193,6 | `.rb-band-actions` | 0 px² |
| onboarding 390, guest, b1 | x314–370, y6–62 | ô `companion` của `.ob-rolebar` | 0 px² |
| discover Map 390, member, b5 | x98,3–150,3, y400,6–452,6 | `.sheet-head` | 0 px² |

### 4.2 · Ảnh dựng lại

**64 ảnh matrix + 4 ảnh Browse Nhạc** trong `frames/v3-2026-12-04/`, gồm cả
trạng thái đóng và mở:

- 5 cụm lõi × 4 bề rộng × 2 trạng thái = 40: `onboarding-welcome`,
  `discover-home`, `event-detail`, `me-guest`, `host-confirm`; mỗi state có
  ảnh thường và ảnh `-open`.
- 3 đường fallback × 4 × 2 = 24: `event-ticket` (apphead), `discover-map`
  (sheet head), `event-invited` (role band không nút).
- 4 ảnh bổ sung cho `discover-browse-music` ở 1194 và 1440 (đóng/mở), dựng
  sau đợt tăng mascot + co hàng một sự kiện; xem §4.7.

Mọi ảnh dùng `?embed=1&capture=1`, viewport đúng kích thước, `locale=vi-VN`,
`timezone=Asia/Ho_Chi_Minh`, `reducedMotion=reduce`, `animations=disabled`.
Ảnh thường không mở bubble; ảnh `*-open` mở bằng một cú chạm vào mascot.

Ở ảnh mở, bubble rộng **254 px**, nằm trong `.nl-tiprow` của host và nằm trọn
trong viewport; hàng tip đẩy nội dung xuống. Ví dụ Home 390
`x120–374, y137–238,3`, host 390 `x104–358, y204,6–286,3`, event ticket 390
`x116–370, y62–143,8`, map 390 `x16–270, y473,6–555,4`. Không còn ảnh open nào
là overlay đè lên nội dung.

### 4.3 · Hành vi (23/23) + focus + auto-hide

- discover: bước 2 hiện nhãn, mở đúng câu “Tối nay trống…”, `Esc` đóng; bước 3
  không có nhãn; chạm mascot trả câu mặc định.
- event: state 3 mở “Giữ chỗ 30 phút…”; state 9 mở “Đăng nhập để giữ chỗ…”.
- me bước 8: “Hộp thư cần tài khoản…”.
- onboarding bước 8: “Đăng nhập để lưu buổi…”.
- host bước 8: “Chỉ xác nhận khi tiền đã vào…”.
- member Home: không có nhãn guest; mascot vẫn hiện; chạm trả câu mặc định.
- Bàn phím: Enter trên nhãn mở bubble và đưa focus sang nút đóng; `Esc` đóng,
  trả focus về mascot; `×` đóng, trả focus về mascot.
- Auto-hide: bubble đóng sau 9 s; `aria-expanded` về `false`; focus trả về
  mascot.
- Bộ kiểm được chạy lại sau khi bubble chuyển vào `.nl-tiprow`: **23/23 pass**;
  focus khi mở là `nl-close`, khi đóng là `nl-mascot`; 0 console/page error.
- Ticket/flow, reserve/flow, map/sheet và host/band: mở → đúng hàng tip; `Esc` →
  hàng biến mất, bubble ẩn, focus về mascot; đổi bước khi đang mở cũng đóng
  hàng. 4/4 case + đổi bước pass, 0 console/page error.
- 0 console/page error trong bộ kiểm hành vi.

### 4.4 · Palette

Các phép đo palette ở mục 1 vẫn giữ nguyên sau khi chỉ đổi `nonla.css` và
`nonla.js`: Home 1440 còn đúng hai nền paper/surface; guest note trong suốt;
role band/band cùng paper. `nonla.css` không khai báo token màu nền mới, chỉ
dùng paper/surface/ink/clay đã có; bubble dùng lại đúng các token đó.

### 4.5 · Lỗi thị giác đã tìm thấy và cách sửa gốc

Đã mở và duyệt **64/64 ảnh** (8 state × 4 bề rộng × 2 trạng thái). Bốn lỗi
thật, đều sửa ở token/layout; không giảm kích thước mascot/bubble, không tăng
z-index, không ẩn nội dung, không đổi palette.

| # | Lỗi thấy trong ảnh | Gốc | Sửa gốc |
|---|---|---|---|
| 1 | **32/32 ảnh mở**: bubble là chữ trần, không có nền/viền/shadow; chữ đổi màu theo host (trắng trên dải tối onboarding, đen trên giấy); kicker và nút đóng mất màu muted. Ở 1440 nó trông như một nhãn chữ lạc trong dải. | `--nl-paper/surface/ink/muted/rule/clay` chỉ khai báo trên `.nl-companion`; bubble chuyển sang `.nl-tiprow` nằm ngoài companion nên không kế thừa token. Bubble cũng mất `font-family` sans của companion. | Khai báo token trên `.nl-companion, .nl-tiprow`; đặt `font-family` + smoothing trực tiếp cho `.nl-bubble`. Giữ nguyên 254 px, palette và không z-index. Computed: nền `rgb(252, 250, 245)`, viền hairline, shadow, chữ ink. |
| 2 | **Map 390/834/1194/1440**: bubble dạt sang phải sheet, đuôi chỉ vào mép phải trống; mascot ở đầu sheet bên trái (tâm 117/135/219/219 px) nên bubble và mascot lệch trục. | `.nl-tiprow` mặc định `justify-content: flex-end` cho mọi placement. | Riêng `data-placement="sheet"` dùng `justify-content: flex-start`; bubble về cột trái của sheet: 16–270 / 33–287 / 117–371 / 117–371 px, đuôi canh tâm mascot (148/147/147/147 px). |
| 3 | **Host 390**: bubble ở phải dải (104–358) nhưng mascot nằm giữa hàng action (tâm 241,4 px); đuôi mặc định ở ~339 px, cách mascot ~98 px, nên card trông rời. | Đuôi luôn `right: 14px`, không biết tâm mascot. | `alignBubbleTail()` đo tâm mascot và đặt `--nl-tail-right`; host 390 = **112 px** (đuôi ở 241 px), các host/flow/band khác = 14–15 px. Bubble không đổi vị trí hay kích thước. |
| 4 | **Event ticket + map**: hàng tip có `border-bottom` chạy hết chiều ngang, thành một dải chrome thứ hai, nhất là khi card chỉ nằm một phía. | Rule chung cho flow/sheet thêm border dưới. | Bỏ `border-bottom`; giữ `background: inherit`. Card tự có viền/shadow; chrome chỉ còn đường của host, tip đọc như một ghi chú giấy trong luồng. |

Trong lúc dựng lại, phép đo computed bắt thêm một lỗi sửa: gộp token ban đầu
làm `.nl-tiprow` thừa `height: 40px` của companion, khiến bubble 81,8 px tràn
khỏi hàng. Đã tách block token khỏi block layout của companion; đo lại hàng tip
91,8 / 99,8 / 111,3 px và bubble nằm trọn trong hàng. Lỗi này không có trong 64
ảnh cuối.

### 4.6 · Duyệt 64/64 ảnh

Mỗi dòng là một state × bề rộng, gồm **2 ảnh** (đóng và mở): 32 dòng = 64 ảnh.
Cột “Mở” là nhận xét sau bản sửa cuối; mọi ảnh đã được mở lại, không suy đoán
từ số đo. Ảnh chụp đầu trang, nhưng các vùng cuộn vẫn cuộn được sau khi hàng
tip chèn: `.sh-main`, `.v23-scroll`, `.st-scroll`, `.ticket-scroll`,
`.sheet-rows` đều `overflow-y: auto` và có `scrollHeight > clientHeight`, nên
phần cuối không bị cắt cứng. Onboarding 390 không có vùng cuộn vì nội dung vẫn
vừa khung sau khi mở.

| State · width | Bubble đóng | Bubble mở |
|---|---|---|
| onboarding-welcome · 390 | Badge “?”; dải tối; không cắt. | Card phải 116–370; đuôi 351; hero dưới, không chồng. |
| onboarding-welcome · 834 | Pill “Gợi ý”; role bar một dòng. | Card 556–810; đuôi 790; hero dưới. |
| onboarding-welcome · 1194 | Pill; dòng “why” bên phải. | Card 908–1162; hero dưới. |
| onboarding-welcome · 1440 | Pill; why; lề giấy ngoài. | Card 1154–1408; dải tối full-bleed, card neo mascot. |
| discover-home · 390 | Badge; “Bảng quyền”; không tràn. | Card 120–374, cao 101,3; search/tab dưới. |
| discover-home · 834 | Pill; dải vai một dòng. | Card 556–810; tab dưới; carousel peek có chủ ý. |
| discover-home · 1194 | Pill; ba card, card cuối peek trong pager. | Card 908–1162; không tràn trang. |
| discover-home · 1440 | Pill; ba card đủ. | Card 1154–1408; tab dưới. |
| event-detail · 390 | Badge; role bar ba dòng; CTA sticky che cuối trang khi cuộn. | Card 116–370; hero dưới. |
| event-detail · 834 | Pill; role bar một dòng. | Card 560–814; hero dưới. |
| event-detail · 1194 | Pill; ticket card chồng hero theo layout. | Card 920–1174; hero dưới. |
| event-detail · 1440 | Pill; ticket card; không lặp chrome. | Card 1046–1300; hero dưới. |
| me-guest · 390 | Badge; role bar; aside xuống dưới. | Card 116–370; aside không bị che. |
| me-guest · 834 | Pill; role bar một dòng. | Card 560–814; nội dung dưới. |
| me-guest · 1194 | Pill; rail trái. | Card 916–1170; rail/aside không bị che. |
| me-guest · 1440 | Pill; rail trái. | Card 1158–1412; nội dung dưới. |
| host-confirm · 390 | Badge; mascot giữa hàng `.rb-band-actions`. | Card 104–358; đuôi 112 → tâm mascot 241. |
| host-confirm · 834 | Pill; action row đủ. | Card 540–794; đuôi 15; CTA dưới. |
| host-confirm · 1194 | Pill; action row đủ. | Card 892–1146; đuôi 15. |
| host-confirm · 1440 | Pill; action row đủ. | Card 1080–1334; đuôi 15. |
| event-ticket · 390 | Badge; apphead; progress bar. | Card flow 116–370; progress dưới. |
| event-ticket · 834 | Pill; apphead. | Card 540–794; nav tab dưới; khoảng trắng stage có sẵn. |
| event-ticket · 1194 | Pill; apphead. | Card 916–1170; nav dưới. |
| event-ticket · 1440 | Pill; apphead. | Card 1038–1292; nav dưới. |
| discover-map · 390 | Không hint; sheet head; hàng đầu còn trong vùng cuộn. | Card trái 16–270; đuôi 117; hàng dưới. |
| discover-map · 834 | Không hint; sheet trái. | Card 33–287; đuôi 135. |
| discover-map · 1194 | Không hint; rail + sheet. | Card 117–371; đuôi 219. |
| discover-map · 1440 | Không hint; rail + sheet. | Card 117–371; đuôi 219. |
| event-invited · 390 | Không hint; role bar hai dòng; hero. | Card 116–370; hero dưới. |
| event-invited · 834 | Không hint; role bar một dòng. | Card 560–814; hero dưới. |
| event-invited · 1194 | Không hint; role bar; ticket card. | Card 920–1174; nội dung dưới. |
| event-invited · 1440 | Không hint; role bar; ticket card. | Card 1046–1300; nội dung dưới. |

### 4.7 · Đợt sửa bố cục rộng + biểu cảm

Screenshot owner ở 1440 cho thấy hai lỗi gốc, không phải lỗi màu:

1. **Browse bị kẹp 680 px**: rule `.view:not(.view-map):not(.view-home)` đặt
   `max-width: 680px` từ 700 px và một rule muộn hơn lặp lại đúng 680 px, nên
   ở 1440 nội dung vẫn nằm giữa với lề trống hai bên. Sửa: từ 1100 px, view
   Browse/Search dùng **1200 px**; bỏ rule 680 muộn. Đo lại: `.view` Browse
   **1200 px** tại 1440 (trước **680 px**).
2. **Nhóm ngày 1 sự kiện kéo hết bề ngang**: `.rows` ở 1100+ là grid 2 cột
   cố định; mỗi ngày chỉ có 1 hàng nên cột 2 trống, còn hàng kéo 1200 px với
   giá/tim ở tận mép phải. Sửa: từ 700 px, `.rows` có đúng một `.rrow` bị giới
   hạn **680 px** và `.daygroup` cũng **680 px**, nên cả tiêu đề ngày, đường kẻ,
   “1 buổi”, hàng, tim và giá kết thúc cùng một mép trái. Từ 1100 px track là
   `minmax(0, 680px)`; nhóm 2+ hàng vẫn dùng `auto-fit` hai cột.
   Đo: 1194 `.view` **1046 px**, daygroup/row **680 px**; 1440 `.view`
   **1200 px**, daygroup/row **680 px**; nhóm 2 hàng ở 1194 là **2 × 503 px**,
   ở 1440 là **2 × 580 px**. 390 vẫn đầy cột **358 px** để không bóp mobile.
3. **Hai dải desk ngoài khung stage 1440**: stage thu nhỏ device để vừa chiều
   cao, nên ở desktop còn hai dải be. Sửa: tại viewport ≥1440, device 1440 dùng
   `width:100vw`, cao bằng viewport trừ bar/caption; app tự cuộn bên trong.
   Caption/role/step vẫn hiện. Đo ở 1600×1066: device **1600×890**, `x=0`,
   `right=1600`, không tràn ngang; caption 113 px, role/step vẫn bấm được.
4. **Mascot 40 px trông như icon bị cụt ở góc**: nút chỉ 40×40, figure 34–36 px,
   nên thân/mặt không đọc được. Sửa: nút **64 px** ở dải vai tablet/desktop,
   **56 px** dưới 700 px; trong app bar hẹp **60/52 px** cho vừa chiều cao
   54–68 px. Figure lấp đầy lòng nút, cùng một sprite 9 biểu cảm; dải vai 1194
   cao **83 px** (trước 63 px) nhưng vẫn là một dòng, không tạo hàng rỗng.
   Không cho figure tràn khỏi nút vì app bar cắt overflow.

**Biểu cảm:** thay `<img>` tĩnh bằng inline `<svg><use>` trỏ vào sprite 9
symbol. `expressionFor()` đọc cụm/bước/vai, và với discover đọc thêm view đang
render: Browse đã lưu → `warm`, Browse empty → `thinking`, Search/Map →
`curious`, Saved gate của guest → `wink`. Mở bubble → `listening`; đóng trả
base. MutationObserver gắn lại mascot ngay frame kế tiếp khi cluster render lại
(trước đó poll 500 ms làm mascot biến mất tạm thời sau click route/filter).

**Đo lại sau đợt sửa:** 204 state đóng + 204 state mở (51 bước × 4 bề rộng)
vẫn **0 px²** giao, **0** tràn ngang, **0** console/page error, đúng **1**
mascot mỗi state; phép đo hàng một sự kiện cho 680 px canh trái ở 1194/1440,
503/580 px cho nhóm hai hàng. Kiểm biểu cảm **23 case** của đợt trước vẫn giữ
nguyên logic (sprite/mapping không đổi); 64 ảnh matrix đã dựng lại với mascot
mới, thêm 4 ảnh `discover-browse-music` ở 1194/1440. Ảnh 1194 mở đã duyệt:
bubble 254×81,8 px trong hàng tip, role band 176,8 px khi mở, không tràn; ảnh
1440 cho thấy 2 nhóm ngày, mỗi nhóm/daygroup/row **680 px** canh trái.

Các bảng 4.1c/4.1d là số đo của bộ ảnh lõi sau lần dựng lại này; bảng 4.1 là
kiểm tra toàn bộ 204 state, không còn dùng các khoảng cách của bản mascot 40 px.

### 4.8 · Đợt chỉnh linh vật đứng góc (2026-12-04, lần 2)

Screenshot owner ở Của tôi 1440 cho thấy ba lỗi, đều ở linh vật chứ không ở màu:

1. **Linh vật hơi quá to** sau lần phóng trước: 220 px ở desktop chiếm gần hết
   chiều cao khối phải. Sửa: `--nl-size` còn **112 px** ở 390, **166 px** ở 834
   và **196 px** từ 1194 (công thức nội suy giữ nguyên, chỉ hạ hai đầu). Đo lại:
   nút mascot **112 / 166 / 196 / 196 px** ở 390 / 834 / 1194 / 1440.
2. **Linh vật bị đẩy sang trái ở màn Của tôi nhưng không ở Hộp thư**: khối
   `sideFloor` cũ gặp một liên kết trong cột `Tóm tắt` nằm dưới góc, và lùi
   hẳn sang trái `W - hit.left + 12` — ở khung 1600 px là **331 px**, tức gần
   một phần ba bề ngang. Hộp thư không có liên kết đó nên linh vật đứng yên,
   thành hai vị trí khác nhau cho cùng một màn. Sửa: bỏ hẳn `sideFloor`; linh
   vật đứng ở góc, chỉ nhường chỗ cho thanh/cột **ghim** (dock, ô soạn tin,
   cột đặt vé) và nhảy tối đa **16%** chiều cao (trước 22–34%) khi có nút ngay
   dưới chân. Lề góc khi đó: **6 px** dưới 700, **18 px** 700–1099, **24 px**
   từ 1100 (trước luôn 18 px từ 700).
3. **Khung 1440 bị đẩy sát đáy cửa sổ**: device 1440 full-bleed cao đúng
   `100vh − bar − caption`, nên đáy app trùng mép cửa sổ và linh vật đứng sát
   mép dưới. Sửa trong `stage.css`: `.bb-fit` cao `100vh − bar − caption − 20px`,
   device giữ bo góc **14 px** và đổ bóng như một cửa sổ, chừa **20 px** desk
   dưới. Đo ở 1600×1066: device `top 208`, `bottom 1046` (**20 px** dưới nó).

**Đo lại sau đợt sửa** (`/tmp/banbe-v4/corner-check.mjs`, khung thật, không
embed): Của tôi bước 6/7/8/9 tại 1600×1066, 1600×900 và 1440×900 — cả 12 state
đều **right 24 px / bottom 24 px** đo từ mép device, mascot **196 px**, không
tràn ngang, 0 console/page error. Trước đó cùng bước 7 ở khung 1600×900 bị lách
sang trái **331 px**.

**408 state** (204 đóng + 204 mở, 51 bước × 4 bề rộng, bản embed): đúng **1**
mascot mỗi state, **0** tràn ngang, mascot nằm trọn khung, chạm mở được ở cả
204 state, bubble trong viewport, **0** console/page error. Phép đo “0 px² giao
với nội dung” của bản mascot nằm trong chrome **không còn đúng** với mô hình
lớp nổi: linh vật đứng trên vùng nội dung ở góc, nên bộ đếm giao ghi nhận giao
tại các màn có hàng/card chạm góc (nhiều nhất ở onboarding 390/1440 và event
390). Đó là hệ quả của mô hình hiện tại, không phải hồi quy của đợt này — cỡ
nhỏ hơn và bỏ lách trái chỉ làm giảm diện tích giao. Nếu cần “không che nội
dung” tuyệt đối thì phải chừa góc trong layout từng cụm, việc đó chưa làm.

### 4.9 · Đợt chừa góc cho linh vật (2026-12-04, lần 3)

Owner: hình đã đứng đúng góc, nhưng ở **834** nó che mấy dòng số của cột
“Tóm tắt host”, ở **390** nó đè lên chữ trong card trống; cần chừa sẵn khoảng,
giữ một vị trí, và nhỏ hơn một xíu. Đo lại thì có ba nguyên nhân riêng:

1. **Cỡ còn lớn**: 112/166/196 px. Sửa: **104 / 152 / 180 px** (390 / 834 /
từ 1194), công thức nội suy giữ nguyên: `0.1081` dưới 834, `0.0778` từ 834.
2. **834 — cột Tóm tắt nằm ngay trong góc**: dưới 1194 cột này không phải cột
   mà là khối cuối trang, rộng hết pane, hàng nhãn/số canh phải; hình đứng ở
   góc nên che đúng các giá trị. Sửa: `me/screen.css` cho `.me-aside` chừa
   `padding-right: var(--nl-clear)` trong khoảng 834–1193. Đo ở 834: chữ của
   cột kết thúc **626**, hình bắt đầu **664** — cách 38 px.
3. **390 — hình nhảy lên vì một hàng danh sách**: `liftFloor` cũ nhấc hình
   lên khi có control ngay dưới chân (≤16% chiều cao); ở bước 9 (Tài khoản ›
   Tổ chức) hàng `.me-line` đầu tiên nằm dưới góc nên hình nhảy **80 px** lên
   và rơi vào card trống “Chưa có sự kiện, chưa có đội”. Sửa: bỏ hẳn
   `liftFloor` (`shared/nonla.js`). Ban đầu chỉ cụm `me` bỏ; khi cắt vùng
   cuộn cho cả 5 cụm thì control trong nội dung đã bị cắt, nên nhấc theo
   control chỉ làm hình nhảy và để lại dải trống. Nay hình đứng trên một
   đường đáy chung của dải bề rộng (xem dưới), không phụ thuộc thanh nào.

**Chừa góc:** `shared/nonla.css` đặt `--nl-size` và `--nl-clear` trên cả
`.bb-screen` (cha của mọi màn) lẫn `.nl-companion`, để layout dùng chung một
số: `--nl-clear` = hộp hình + lề góc + khe thở (**120 px** ở 390, **184 px**
từ 834). `me/screen.css` cho `.me-pane` kết thúc bằng `padding-bottom:
var(--nl-clear)` — cuối danh sách luôn nằm trên hình. Ở 390 chỉ mục của Hộp
thư/Tài khoản (view index, đứng một mình) cũng chừa như vậy; mục lục Lịch
thì không, vì nó nằm trên tờ đọc và sẽ đẩy tờ đọc xuống dưới hình. Rule phải
viết `.bb-screen .me-shell .me-pane` (0,3,0) vì `premium.css` nạp sau
`screen.css` và đặt `.v2-me .me-pane` (0,2,0).

**Cắt vùng cuộn, cả 5 cụm (đo lại cùng ngày).** Phần chừa `--nl-clear` chỉ
đặt khoảng trống ở **cuối** danh sách, nên khi cuộn giữa chừng hàng vẫn đi qua
dưới hình — lỗi thấy ở 390 bước 7–9 cụm Của tôi, và cùng cơ chế ở 4 cụm còn
lại. Sửa gốc: `shared/nonla.js` đo hộp hình rồi đặt `--nl-cover` trên
`.bb-device`; mỗi cụm cắt **vùng cuộn của màn** theo biến đó, nên mọi scroll
offset đều dừng trên hộp hình, không phải chỉ chừa padding cuối danh sách:

- `onboarding`: `.app-paper` (vùng cuộn của màn); `.app-body` nhận nền đêm
  dưới 1194 và mặt bàn từ 1194 để dải dưới liền màu.
- `discover`: `.sh-main` (Home/Search; dưới 1100 trừ 96 px `.sh-frame` đã chừa
  cho dock: `calc(var(--nl-cover) - 96px)`); bước 5 (Map) ở <700
  `.sheet-rows` cắt theo `cover - 96`; từ 700 `.map-attr` đặt
  `right: calc(var(--nl-size) + 34px)` để dòng attribution không nằm dưới hình.
- `event`: `.v23-scroll`; flow đặt hàng `.flow-scroll` cắt `cover - 73px`
  (thanh `.bottombar` 73 px nằm dưới chân hình); ticket flow
  `.ticket-scroll` cắt `cover`.
- `host`: `.st-scroll`.
- `me`: `.me-main`.

`--nl-cover` **không** được khai báo lại trên `.bb-screen`: lần đo đầu dính
đúng lỗi này, giá trị dự phòng ở `.bb-screen` che giá trị đo của `.bb-device`
(pane nhận 234 px thay vì 190 px) và 390 vẫn còn 33 giao điểm.

**Một toạ độ cho mỗi bề rộng.** Không còn bộ giải “nhấc lên / lách trái” theo
từng thanh: `.bb-device` luôn đặt `--nl-right` = lề 6/18/24, và trên khung dọc
(H > W) `--nl-bottom` = **86 px** — đúng chiều cao thanh ghim cao nhất (toolbar
vé của Event, 86 px), nên dock 72 px và flow bar 73 px nằm dưới chân hình, còn
toolbar 86 px đỡ đúng đáy hình. Trên khung ngang (1024/1194/1440) không có
thanh đáy nên hình giữ góc 18/24. Vì vậy mỗi bề rộng chỉ còn **một cặp toạ độ**
(đáy, phải) cho mọi bước của cả 5 cụm — Event hết 3–4 vị trí:

**Event bản rộng (≥1100).** Cột vé ghim 380 px không bị bóp: phần đệm phải của
cả trang (`clamp(var(--gutter), 600px + var(--nl-size) + 24px - 50cqw,
var(--nl-size) + 24px)`) chừa đúng dải của hình, nên các cột dừng ở mép trái hộp
hình, thẻ vé giữ 380 px và nút đặt vé vẫn trên màn; mép phải tiêu đề và padding
nav đi theo cùng đường. Nếu chừa bên trong `.v23-aside` thì ở 1194 thẻ chỉ còn
200 px, save chip xuống dòng và nút reserve rơi dưới khung 834 px.

**Event điện thoại (dưới 700).** Thanh đặt vé đầy đủ (sau khi cuộn) cao
172 px và hàng chip vé 1/2/3/4+ chia đều cả thanh; chip thứ tư nằm dưới hình.
Thanh chừa gutter phải bằng `--nl-size + 8px` (112 px ở 390, 116 ở 430), nên
hàng chip và nút dừng trái mép hộp hình, còn nền thanh vẫn chạy hết mép — hình
đứng trên phần trống của thanh.

**Onboarding 390 bước Chào.** Tờ Chào là tờ đêm (`--ob-night`); dưới 1194
khung dưới vết cắt nhận cùng màu đêm (`.bb-screen:has(.ob-welcome.is-current)
.app-body`), nên không còn dải giấy sáng dưới chân hình; từ 1194 vẫn là mặt bàn
(`--shell-desk`).

**Đo lại 51 bước × 7 bề rộng × 5 scroll offset** (0/25/50/75/100%,
`/tmp/banbe-v4/guard-7w.mjs`, phép đo cắt chữ theo khung cuộn nên chỉ tính phần
thực sự được vẽ): **0** giao điểm chữ ↔ hộp hình, **0** tràn ngang, **0**
console/page error, và **đúng 1 cặp toạ độ hình mỗi bề rộng** trên cả 5 cụm
(guard báo `distinct positions=1` ở cả 7 bề rộng; riêng Event 1440 đo lại
một lượt solo sau khi lượt chạy song song với bộ ảnh bị máy chủ tĩnh đứt kết
nối — vẫn 1 vị trí, 0 chữ, 0 lỗi):

| Bề rộng | Cỡ hình | Toạ độ (đáy, phải) | `--nl-cover` | Đáy vùng cuộn | Đỉnh hộp hình |
|---|---|---|---|---|---|
| 390×844 | 104 | 86, 6 | 206 | 638 | 654 |
| 430×932 | 108,3 | 86, 6 | 210 | 722 | 737,7 |
| 768×1024 | 144,9 | 86, 18 | 247 | 777 | 793,1 |
| 834×1194 | 152 | 86, 18 | 254 | 940 | 956 |
| 1024×768 | 166,8 | 18, 18 | 201 | 567 | 583,2 |
| 1194×834 | 180 | 24, 24 | 220 | 614 | 630 |
| 1440×900 | 180 | 24, 24 | 220 | 680 | 696 |

Bảng là mức chung của cả 5 cụm (onboarding, discover, event, host, me); mọi
vùng cuộn kết thúc **16 px** trên đỉnh hộp hình (chênh 0,3 px do làm tròn
`--nl-cover` ở 430).

Cỡ và lề góc giữ nguyên **104/152/180** và **6/18/24** (đợt thu nhỏ cuối ngày
đổi thành **56/64** — xem mục 6). Cột “Tóm tắt” ở
834–1193 vẫn `padding-right: 184 px`: ở 834 chữ kết thúc **626**, hình bắt
đầu **664** (cách 38 px); `.me-pane` kết thúc **940**, trên đỉnh hình **956**
(đáy pane theo `--nl-cover`).

---

## 5. File đã chạm

- `shared/palette-v3.css` — token toàn app, role band phẳng, bỏ radial me.
- `shared/nonla.css` — companion in-flow: `.nl-actions`, host actions, onboarding
  companion grid, map sheet head, hint badge/pill; `.nl-tiprow` là hàng layout
  cho bubble mở, mang token surface/ink/clay và font sans; bubble
  `position: relative` không z-index; sheet tip row canh trái; idle/pop và
  reduced-motion cho `.nl-figure`.
- `shared/nonla.js` — TIPS, step/role detection, tìm host theo thứ tự band →
  apphead → map sheet; bubble mở vào tip row (band/flow/sheet), đóng trả bubble
  về companion; `alignBubbleTail()` canh đuôi theo tâm mascot; aria; expression
  map, inline sprite, MutationObserver + poll 500 ms.
- `shared/nonla-expressions.svg` — sprite 9 biểu cảm, một figure.
- `shared/nonla-guide.svg` — bản tĩnh tham chiếu, không render.
- `shared/stage.css`, `shared/stage.js` — stage 1440 full-bleed, giữ caption.
- `discover/screen.css` — Home v3, view 1200 px at 1100+, daygroup/row 680 px
  canh trái khi ngày chỉ có 1 sự kiện, auto-fit hai cột khi có 2+.
- 5 `index.html` — link CSS/JS, crumb v3.
- `README.md`, `AUDIT-v3.md`, `research/design-division-2026-12-04.md`,
  `research/division-layout-mascot-2026-12-04.md`,
  `research/division-single-row-mascot-2026-12-04.md`,
  `frames/v3-2026-12-04/README.md`.

Đợt 2026-12-04 lần 2: `shared/nonla.css` (cỡ 112/166/196), `shared/nonla.js`
(bỏ `sideFloor`, trần nhảy 16%, lề góc 6/18/24), `shared/stage.css` (khung 1440
chừa 20 px dưới, bo 14 px), `README.md`, `AUDIT-v3.md`.

Đợt 2026-12-04 lần 3: `shared/nonla.css` (cỡ 104/152/180, `--nl-clear` trên
`.bb-screen`), `shared/nonla.js` (cụm `me` không nhấc hình vì hàng danh sách),
`me/screen.css` (pane/index chừa đáy, cột Tóm tắt chừa phải ở 834–1193),
`README.md`, `AUDIT-v3.md`.

Đợt 2026-12-04 lần 3 (tiếp): `shared/nonla.js` (`--nl-cover` + 16 px, bỏ
`liftFloor`; sau đó bỏ hẳn bộ giải obstacle, đặt một toạ độ đáy/phải cố định
mỗi dải), `shared/nonla.css` (bỏ khai báo `--nl-cover` trên `.bb-screen`),
`onboarding/screen.css` (cắt `.app-paper` + khung đêm cho bước Chào),
`discover/screen.css` (cắt `.sh-main`, `.sheet-rows`, dời `.map-attr`),
`event/screen.css` (cắt `.v23-scroll`/`.flow-scroll`/`.ticket-scroll`, dải phải
204 px cho trang rộng, gutter phải trong thanh đặt vé ở điện thoại), `event/index.html`, `host/screen.css`, `me/screen.css`
(cắt vùng cuộn từng cụm), `tools/capture-v3.cjs` (dựng lại 68 ảnh),
`frames/v3-2026-12-04/README.md`, `README.md`, `AUDIT-v3.md`.

`AUDIT-v2.md` và `research/design-division-2026-12-03.md` được giữ làm lịch sử.

---

## 6. Đợt 2026-12-04 · linh vật nhỏ lại (56 / 64 px)

Owner: linh vật “chiếm nhiều chỗ quá”, muốn “nhỏ nhắn, xinh xắn… vừa đủ nhìn lại
không chiếm nhiều diện tích”, tham chiếu một blob ~56 px trong app chat. Đợt 2 đã
tăng nó lên 104/152/180 px, nên đợt này là bài toán tránh cả hai cực: không cụt
như icon 40 px, không choán chỗ như bản 180 px.

Hai division Hermes được hỏi (`frontend`, `lead`), nguyên văn và các quyết định
ở `research/hermes-mascot-compact.md`. Kết luận dùng: **một cỡ nhỏ cố định**,
màn rộng không phải lý do để linh vật to lên; nhãn gợi ý tách khỏi vành mũ;
bubble không đè lên hình.

### Đo lại (24 state: Home, Event detail, Host confirm, Map × 390/834/1440 × đóng/mở)

| Bề rộng | Hình | `--nl-cover` | Lề phải / đáy | Nhãn (đóng) | Bubble (mở) |
|---|---|---|---|---|---|
| 390×844 | **56×56** | **158 px** (trước 206) | 6 / 86 | badge “?” **20×20** | 254×82–101, trái **72**, trên hình |
| 834×1194 | **64×64** | **166 px** (trước 254) | 18 / 86 | pill **49×24** | 280×87, trái **470**, trên hình |
| 1440×900 | **64×64** | **104 px** (trước 220) | 24 / 24 | pill **49×24** | 280×87, trái **1070**, trên hình |

- **0** tràn ngang ở cả 24 state; **1** mascot mỗi state; `data-away` đúng.
- Pill “Gợi ý” từ 700 px **không còn giao với hộp hình** (`overlapsFig: false`
  ở cả 834 và 1440, trước đây chồng lên vành mũ); badge “?” dưới 700 px vẫn đặt
  trên vành như một chấm thông báo, vùng chạm 44 px nhờ `::after`.
- Bubble **không giao với hộp hình** ở mọi state mở (trước đây đè 18% chiều rộng
  hình); đuôi 6 px chỉ về phía mặt.
- Vùng cuộn dừng **16 px** trên đỉnh hình ở cả 5 cụm (390: 158, 768/834: 166,
  1194/1440: 104), nên vẫn không hàng chữ nào trôi qua dưới hình.
- Bộ ảnh `frames/v3-2026-12-04/` (68 khung) dựng lại bằng `tools/capture-v3.cjs`;
  không có page/console error.

### File đã chạm (đợt 4)

- `shared/nonla.css` — cỡ `clamp(56 → 64)` (bỏ bậc 152/180), `--nl-clear`
  68/88 px, badge “?” 20 px, pill “Gợi ý” 24 px đứng cách mặt 6 px, bubble cách
  hình 2 px, bóng đổ và biên độ idle/hover/hello nhỏ lại.
- `shared/nonla.js` — `placeBubble()` tính chỗ trống theo chiều rộng hình thật
  (trước là 82% hình) để bubble đứng cạnh chứ không đè vành mũ.
- `event/screen.css` — ghi chú dải phải 56–64 px thay cho 60–180 px.
- `README.md`, `AUDIT-v3.md`, thêm `research/hermes-mascot-compact.md` và
  `research/hermes-mascot-compact-prompt.md`.

## 7. Đợt 2026-12-04 · linh vật lấp ló (34 / 36 / 38 px)

Owner chốt 1C/2a/3a/4a/5a sau vòng grill: hình chỉ nhô nón + vành + mặt
lên khỏi dock/thanh đáy hoặc mép dưới màn, thân bị cắt đúng đường mép ấy; không
màn nào chừa dải giấy riêng. 1440 đứng trọn trong lề phải; 1194 (và Của tôi
1440) dùng dải 40 px sát đáy. Bằng chứng: 48 ảnh trong
`frames/peek-2026-12-04/` + `_measure.json`, dựng bằng
`tools/capture-peek.cjs`.

### Hình học đã đo (24 state đóng)

| Màn | W | mode | nhô | `--nl-cover` | đỉnh nội dung (y) | khe hình→nội dung | hit |
|---|---|---|---|---|---|---|---|
| home | 390 | peek | 34 | 118 | 726 | 8 | 44×44 |
| home | 834 | peek | 36 | 44 | 1150 | 8 | 44×44 |
| home | 1194 | band | 38 | 40 | 794 | 2 | 44×44 |
| home | 1440 | margin | 64 | 8 | 892 | -80 | 64×64 |
| event | 390 | peek | 34 | 120 | 724 | 8 | 44×44 |
| event | 834 | peek | 36 | 44 | 1150 | 8 | 44×44 |
| event | 1194 | band | 38 | 40 | 794 | 2 | 44×44 |
| event | 1440 | margin | 64 | 8 | 892 | -80 | 64×64 |
| ticket | 390 | peek | 34 | 42 | 802 | 8 | 44×44 |
| ticket | 834 | peek | 36 | 44 | 1150 | 8 | 44×44 |
| ticket | 1194 | band | 38 | 40 | 794 | 2 | 44×44 |
| ticket | 1440 | margin | 64 | 8 | 892 | -80 | 64×64 |
| me | 390 | peek | 34 | 118 | 726 | 8 | 44×44 |
| me | 834 | peek | 36 | 44 | 1150 | 8 | 44×44 |
| me | 1194 | band | 38 | 40 | 794 | 2 | 44×44 |
| me | 1440 | band | 38 | 40 | 860 | 2 | 44×44 |
| host | 390 | peek | 34 | 118 | 726 | 8 | 44×44 |
| host | 834 | peek | 36 | 44 | 1150 | 8 | 44×44 |
| host | 1194 | band | 38 | 40 | 794 | 2 | 44×44 |
| host | 1440 | margin | 64 | 8 | 892 | -80 | 64×64 |
| onboarding | 390 | peek | 34 | 42 | 802 | 8 | 44×44 |
| onboarding | 834 | peek | 36 | 44 | 1150 | 8 | 44×44 |
| onboarding | 1194 | band | 38 | 40 | 794 | 2 | 44×44 |
| onboarding | 1440 | margin | 64 | 8 | 892 | -80 | 64×64 |

`mode`: `peek` = núp sau dock/thanh hoặc mép dưới; `band` = dải 40 px ở
1194/Của tôi 1440; `margin` = đứng trọn lề phải 1440. `khe` = đỉnh hình −
đỉnh vùng nội dung: 8 px ở các mode peek, 2 px ở dải 40 (38 + 2), và −80 px
ở 1440 margin vì hình đứng bên lề, đỉnh cao hơn đỉnh vùng nội dung 80 px;
hai bên không giao nhau theo x (hình ở lề 32–40 px bên phải nội dung).
Không state nào có
`painted` khác rỗng: lấy mẫu `elementsFromPoint` 7×7 trong hộp hình nhìn thấy
không thấy chữ, ảnh hay nút nào của màn.

### Bubble khi mở (24 state mở)

Bubble mở **phía trên đỉnh hình**, canh phải theo mép phải hình, đuôi hướng
xuống mặt (4a). Nó không phủ chữ/giá/nút ở bất kỳ state nào: vùng cuộn thường
nhường một dải bằng `--nl-tip` (đáy vùng cuộn lùi lên trên đỉnh bubble 8 px);
nội dung ghim (`sticky`/`fixed`) không bị cắt — bubble leo lên trên nó. Vì
vậy `tip` bằng 0 ở các state mà vùng trên hình vốn đã trống; 112–183 px ở các
state phải cắt nội dung cuộn.

| Màn | W | bubble (w×h) | hộp (l, t, r, b) | trong khung | giao chữ/nút | tip | đuôi |
|---|---|---|---|---|---|---|---|
| home | 390 | 254×101 | 115, 603, 369, 704 | có | 0 | 131 px | có |
| home | 834 | 280×87 | 536, 1013, 816, 1100 | có | 0 | 145 px | ẩn |
| home | 1194 | 280×87 | 890, 675, 1170, 762 | có | 0 | 127 px | có |
| home | 1440 | 280×87 | 1152, 717, 1432, 804 | có | 0 | 183 px | có |
| event | 390 | 254×82 | 118, 620, 372, 702 | có | 0 | 112 px | có |
| event | 834 | 280×87 | 536, 1021, 816, 1108 | có | 0 | 137 px | có |
| event | 1194 | 280×87 | 890, 363, 1170, 450 | có | 0 | 0 px | ẩn |
| event | 1440 | 280×87 | 1152, 363, 1432, 450 | có | 0 | 0 px | ẩn |
| ticket | 390 | 254×82 | 130, 698, 384, 780 | có | 0 | 112 px | có |
| ticket | 834 | 280×87 | 536, 1035, 816, 1122 | có | 0 | 0 px | có |
| ticket | 1194 | 280×87 | 890, 675, 1170, 762 | có | 0 | 0 px | có |
| ticket | 1440 | 280×87 | 1152, 717, 1432, 804 | có | 0 | 0 px | có |
| me | 390 | 254×82 | 115, 622, 369, 704 | có | 0 | 112 px | có |
| me | 834 | 280×87 | 536, 1013, 816, 1100 | có | 0 | 0 px | ẩn |
| me | 1194 | 280×87 | 890, 675, 1170, 762 | có | 0 | 0 px | có |
| me | 1440 | 280×87 | 1136, 741, 1416, 828 | có | 0 | 0 px | có |
| host | 390 | 254×82 | 115, 622, 369, 704 | có | 0 | 112 px | có |
| host | 834 | 280×87 | 536, 1013, 816, 1100 | có | 0 | 0 px | ẩn |
| host | 1194 | 280×87 | 890, 675, 1170, 762 | có | 0 | 127 px | có |
| host | 1440 | 280×87 | 1152, 717, 1432, 804 | có | 0 | 183 px | có |
| onboarding | 390 | 254×82 | 130, 698, 384, 780 | có | 0 | 112 px | có |
| onboarding | 834 | 280×87 | 536, 1035, 816, 1122 | có | 0 | 0 px | có |
| onboarding | 1194 | 280×87 | 890, 675, 1170, 762 | có | 0 | 0 px | có |
| onboarding | 1440 | 280×87 | 1152, 717, 1432, 804 | có | 0 | 0 px | có |

Cách đo giao: trong `.bb-device`, mọi text leaf, `img`/`picture`, `a`,
`button`, `input`, `select`, `textarea`, `[role=button]`, `label` đang hiển
thị được cắt theo các tổ tiên `overflow` và theo khung; giao với rect bubble
phải rỗng. `_measure.json` ghi từng phần tử trong `bubble.overlaps`; cả 24
state mở đều `overlapCount: 0`.

Ghi chú state đặc biệt: Event 1194/1440 có thẻ đặt chỗ `position: sticky` ở
cột phải (đỉnh 439) nên bubble không thể ở ngay trên hình mà không đè thẻ;
bubble leo lên trên thẻ (đuôi ẩn) và nằm trên vùng ảnh hero — không có chữ,
giá hay nút nào dưới nó, thẻ đặt chỗ vẫn nguyên vẹn. Ticket/Onboarding 390
có hình nép mép dưới (`--nl-cover` 42) nên bubble nằm sát đáy, ngay trên hình. Ở 834 Home/Host/Me dock
nằm giữa bubble và hình nên đuôi ẩn; bubble vẫn cách dock 8 px.

Bubble 254×101 px ở 390 (chữ 2 dòng), 280×87 px từ 834 (một số state 390 có
bubble 254×82 khi câu ngắn hơn); không state nào cắt chữ trong bubble
(`textClipped: false`), không state nào ra ngoài khung.

### Ảnh đã xem

Đã xem **cả 48 ảnh** của bộ cuối: 24 ảnh mở xem từng ảnh (bản 760 px, cộng
ảnh gốc khi cần), 24 ảnh đóng xem qua contact sheet 4×6 đối chiếu với bảng đo
(phần nhô 34/36/38, dải 40, lề 8). Không thấy bubble đè chữ/nút, không ảnh nào
lệch thiết kế; event 1194/1440 là chỗ duy nhất bubble nằm trên ảnh hero (trên
thẻ đặt chỗ, không có chữ) — lý do ghi ở trên.

### File đã chạm (đợt 5)

- `shared/nonla.css` — bỏ pill “Gợi ý” ≥700 px (chỉ còn badge “?” 20 px trên
  vành), thêm `--nl-hide`/`--nl-lift`, `clip-path` trên `.nl-figure`,
  `.is-open` nâng hình lên khỏi chỗ nấp, hit box 44×44 trong suốt; bubble
  `[data-bubble="above"]` canh phải, đuôi xuống, `[data-tail="none"]` ẩn đuôi.
- `shared/nonla.js` — `cornerBar()` dò dock/thanh phủ góc; `layout()` tính
  `peek`/`band`/`margin`, đặt `--nl-right/--nl-bottom/--nl-hide/--nl-lift`
  và `--nl-cover` (8 px trên đỉnh hình, 40 px ở dải); `placeBubble()` đặt
  bubble trên đỉnh hình, đo `clipRect()` của chữ/nút trong khung, nâng bubble
  lên trên nội dung ghim và chỉ đặt `--nl-tip` khi còn nội dung cuộn bị đè.
- `discover/screen.css` — `.sh-frame` thôi chừa 96 px cho dock (chỉ Map giữ),
  `.sh-main` cắt đáy ở `--nl-cover` + `--nl-tip`.
- `me/screen.css` — `.me-pane`/`.me-index` dùng `--nl-cover`, bỏ inset
  `--nl-clear` ở 834–1193; `event/screen.css` bỏ gutter phải của thanh vé 390.
- `tools/capture-peek.cjs`, `frames/peek-2026-12-04/` (48 ảnh + measure),
  `README.md`, `AUDIT-v3.md`, `research/hermes-mascot-peek.md` (+ prompt).

