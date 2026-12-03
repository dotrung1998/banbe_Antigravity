# Cụm 5/5 · Host trong vỏ chung — Create + Event Project Hub + Money & door + Admin

Ngày 2/8 · prototype, không phải sản phẩm. `host-base = code` (day-01) + `host-shell = split-steps` (day-02):
10 màn dưới đây vẫn là 10 màn của code
(`CreateEvent.jsx`, `EventProject.jsx`, `AdminManageEvents.jsx`, `eventTypeProfiles.json`), **chỉ đổi cái vỏ**:
một header, một rail nhóm, một dock. Không dựng lại màn từ đầu — thư mục này là bản Ngày 1 copy sang rồi thay vỏ.

## 0. Câu trả lời của owner (`decisions/day-02.json`)

Lúc dựng cụm này, `docs/prototypes/decisions/day-02.json` **chưa tồn tại** — không có câu trả lời nào để đọc, nên đã
không bịa: giữ nguyên dữ liệu và ngữ pháp của day-01 (`host-base = code`, 10 màn, đơn vị tiền, luật phá huỷ) rồi chỉ
thay vỏ. Owner trả lời sau (file ghi `2026-11-28T16:32:55+07:00`); đọc lại thì bản dựng **khớp**:

| Key | Owner chọn | Lúc | Bản dựng này |
| --- | --- | --- | --- |
| `host-shell` | `split-steps` — **“Cột bước + preview”** (“đổi đâu thấy đó, đúng thế mạnh màn lớn”) | 16:32:20 | 1194/1440: rail bước bên trái + form + preview sống bên phải; 834: dải bước + form + panel gập; 390: từng bước, panel không tồn tại |

Hai lựa chọn còn lại bị loại, và bản dựng cũng cố ý không đi theo:

- **`wizard` (wizard từng bước)** — đúng là màn 390 hiện tại, nhưng trên desktop nó bắt bấm “Tiếp” 4 lần để thấy kết quả;
  đo được: gửi duyệt từ `#b1` chỉ 2 lần bấm vì rail/dải bước nhảy thẳng, wizard sẽ thành 5.
- **`one-page` (một trang dài)** — bỏ “cột bước” là bỏ luôn chỗ đếm còn thiếu gì; người mới phải cuộn qua 5 phần
  không biết mình đang ở đâu, và nút gửi duyệt rời khỏi tầm mắt.

Khác biệt nhỏ, ghi để khỏi hiểu sai: “cột bước” ở 1194/1440 là rail **10 màn chia 3 nhóm** (5 bước Create + 4 phần
Hub + Admin) chứ không chỉ 5 bước Create — vì cụm này gồm ba màn hình. 5 bước Create vẫn là nhóm đầu tiên, đúng
thứ tự `CreateEvent.jsx`.

Mở: `python3 -m http.server 4175 --bind 127.0.0.1 --directory docs/prototypes` →
`/day-02-shell/host/index.html`. Deep link `#b1` … `#b10`. **Làm lại** xoá `sessionStorage` `bb:host:*` và về `#b1`.
`?embed=1` để xem 1:1.

## 1. Vỏ chung — bốn phần, một bộ số đo

| Phần | 390×844 | 834×1194 | 1194×834 | 1440×900 |
| --- | --- | --- | --- | --- |
| `sh-head` (cao) | **56 px** | **60 px** | **60 px** | **64 px** |
| `sh-rail` (rộng) | — | — | **200 px** | **232 px** |
| `sh-dock` (cao) | **58 px**, 4 mục | **45 px**, 10 bước | — | — |
| lề trái header = lề trái nội dung | 16 px | 30 px | 34 px | 48 px |
| cột nội dung (`.hx-main`) | 390 px | 534 px | 658 px | 780 px (trần) |
| panel / preview | — | 300 px (gập được → 0) | 336 px | 392 px |

Đo bằng `check-shell.mjs` (px bố cục, chia lại tỉ lệ `transform` của stage) và bằng một lượt đo riêng ở
`?embed=1`; không đo bằng mắt. Một chi tiết quan trọng: **lề header luôn bằng lề nội dung** ở cả 4 khung —
script so `paddingLeft` của header với `paddingLeft` của `.hx-main` và fail nếu lệch.

Rail chia **3 nhóm**, không phải danh sách 10 dòng phẳng:

- **Dựng sự kiện** — Host · Cơ bản · Giờ & nơi · Vé · Ảnh & gửi (5 bước Create)
- **Điều hành** — Tổng quan · Việc · Đội · Tiền & cổng (Hub)
- **Quản trị** — Quản lý sự kiện (Admin, trong menu tài khoản của app thật)

Dock 390 chỉ 4 mục (**Tạo · Hub · Tiền · Quản trị**) vì ngón tay cái cần đích lớn; 5 bước Create vẫn đi bằng
dải bước trong màn, 4 tab Hub vẫn đi bằng tab. Dock 834 là dải ngang **10 bước** (một dòng, không cuộn ngang).

## 2. Bốn khung khác nhau thật

Container queries `@container screen`, không `@media` theo viewport; không `position: fixed`; chiều cao `100%`.

| Khung | Bố cục | Vỏ làm gì ở khung này |
| --- | --- | --- |
| **390** | một cột + dock đáy | header 56 + dock 58; panel/preview **không tồn tại**, nên "đã gửi" nằm trong cột và footer đổi thành **Mở Hub**; vùng nguy hiểm (huỷ sự kiện) được đưa vào cột vì panel không có |
| **834** | dải dock trên + form + panel 300 | panel **gập được** bằng nút `▤` trên header: 852 px → 0, lưới 2 → 1 cột; đây là chỗ vỏ trả lại chiều ngang cho form/bảng |
| **1194** | rail 200 + form + preview 336 | rail nhóm thay cho rail 5 bước cũ và thay luôn tab Hub (tab bị ẩn để không lặp); preview sống vẫn cập nhật theo từng lần gõ |
| **1440** | rail 232 + main 780 + panel 392 | bảng tiền/admin thành bảng nhiều cột; 4 ô số liệu trên một hàng; lề nội dung 48 px bằng lề header |

## 3. Vỏ giúp gì — đo, không kể

Từ `#b1`, đếm bằng script ở cả 4 khung (`check-shell.mjs`, mục "bấm từ #b1"):

| Đích | Ngày 1 (không vỏ) | Ngày 2 (vỏ này) | Đo được |
| --- | --- | --- | --- |
| **Tiền & cổng** (Money & door, `#b9`) | **4**: Ảnh → Gửi duyệt → Mở Hub → tab Tiền | **1**: một mục rail/dock | 1 ở cả 4 khung |
| **Quản trị** (Admin, `#b10`) | **6**: Ảnh → Gửi duyệt → Mở Hub → tab Tiền → `⋯` → Quản trị | **1** | 1 ở cả 4 khung |
| **Việc** (`#b7`) | 4: Ảnh → Gửi duyệt → Mở Hub → tab Việc | **1** (1194/1440/834) · **2** (390: Hub → tab Việc) | 1 / 2 |
| **Gửi duyệt** (`#b5` → gửi) | 2: Ảnh → Gửi duyệt | **2** — không tăng | 2 ở cả 4 khung |
| Xác nhận một thanh toán | 3 (đứng tại tab Tiền) | **3** — không đổi | luồng chạy được, tổng 1.900.000₫ → 2.660.000₫ |
| Thêm một việc | 3 | **3** | việc mới vào đúng hạng mục |
| Gỡ một sự kiện | 4 | **4** (cố ý giữ) | cần lý do, nút vẫn là viền đỏ |

Ba việc vỏ làm được mà màn Ngày 1 không làm được:

1. **Ba màn hình thành một danh sách.** Create / Hub / Admin vốn là ba màn khác nhau; rail giữ chúng cạnh nhau
   nên đổi màn không phải đi vòng qua Hub rồi qua menu tài khoản.
2. **Một header thay 10 header.** 10 `.hx-bar` cũ (mỗi bước một cái, mỗi cái một bộ nút) bị ẩn; header mới lấy
   tiêu đề/kicker từ chính màn đang mở và chỉ đổi chữ, không đổi hình. Nút `⋯` cũng chỉ còn một: ở bước 1–5 nó
   mở menu **bản nháp**, từ bước 6 trở đi mở menu **dự án** — trước đây là hai cái `⋯` khác nhau ở hai header.
3. **834 gập được panel.** Form Create và bảng tiền đều cần chiều ngang; panel 300 px là thứ đầu tiên bị bỏ khi
   cần, và mở lại bằng một lần bấm, không mất trạng thái.

## 4. Vỏ cản gì — chỗ vỏ làm chậm hoặc làm mờ

- **390 mất 58 px chiều cao cho dock.** Header mới thấp hơn bar cũ (56 so với 64) nhưng thêm dock 58 px, nên
  vùng nội dung từ 780 px xuống còn khoảng 620 px. Với bước 5 (ảnh + checklist 10 mục) phải cuộn nhiều hơn Ngày 1.
- **Hub bị "phẳng hoá".** Ở 1194/1440 tab Hub bị ẩn vì rail đã có 4 đích đó; cái mất là cảm giác "4 tab của **một**
  sự kiện" — Tổng quan/Việc/Đội/Tiền giờ là dòng 6–9 ngang hàng với 5 bước tạo. Ai đang làm việc trong Hub sẽ thấy
  rail rộng hơn cần thiết.
- **Dock 390 không phải bản đồ đầy đủ.** 4 mục là đích lớn, nhưng bước 2–5 và 7–8 vẫn phải đi qua dải bước/tab
  trong màn. Nếu owner muốn "mọi bước cách 1 lần bấm" trên điện thoại thì dock phải cuộn ngang 10 mục — đổi lại
  mục nào cũng nhỏ hơn 44 px hoặc phải cuộn.
- **Tiêu đề lấy từ header cũ trong DOM.** 10 `.hx-bar` vẫn nằm trong file (ẩn) làm nguồn chữ cho header; trong app
  thật nên có một bảng tiêu đề, không nên giữ 10 header ẩn.
- **Admin không còn nút `‹` riêng**: đường về Hub giờ là mục "Tổng quan" trên rail/dock (1 lần bấm, ngang với `‹`).
- **390 từng không có đường huỷ sự kiện.** Nút Huỷ nằm trong panel, mà panel không tồn tại dưới 834 — Ngày 1 điện thoại
  không huỷ được sự kiện. Vỏ buộc phải nhìn lại chỗ đặt hành động phá huỷ: **đã sửa** bằng vùng nguy hiểm trong cột ở
  390 (cùng lời, cùng màu `--bb-alert`, vẫn đòi gõ `HUỶ`), panel từ 834 vẫn giữ bản của nó.

## 5. Bốn khung — ảnh thật

`frames/host-01-390.png` … `host-10-1440.png` = **40 frame** (10 bước × 4 khung), `host-overview-1440.png` = overview
4 khung cạnh nhau của bước 1. Ảnh chụp thật của `index.html` ở đúng bề rộng (390×844, 834×1194, 1194×834, 1440×900),
không phải màn hình bịa. `frames/capture.md` ghi file · bước · khung · URL · ngày (một mục host, 41 dòng).

**Mâu thuẫn STANDARD ↔ mission:** STANDARD §5 chỉ đòi "3 bước quan trọng nhất", mission đòi
`frames/host-{bước}-{390,834,1194,1440}.png` cho mọi bước. Theo STANDARD khi mâu thuẫn, nhưng 3 bước là **mức tối
thiểu**, nên bản nộp chụp đủ 10 bước — vượt cả hai, không bỏ mục nào. Mission cũng đòi `shell.md` ở
`day-02-shell/` — STANDARD §5 không có mục này; đã viết `../shell.md` và không coi đó là thay thế `notes.md`.

## 6. Giữ gì từ code

- **10 màn, đúng thứ tự**: 5 bước Create (kể cả hai bước có phần con: Cơ bản 5 phần, Vé 4 phần), 4 phần Hub,
  và Admin là màn riêng trong menu tài khoản — không biến Admin thành tab của Hub.
- **Smart defaults**: bản nháp lấy ngày/giờ/giá/hạng mục từ sự kiện trước (`canhchua`), **không** copy tên,
  **không** điền số chỗ.
- **Hạng mục việc** (Địa điểm, Bếp, Dịch vụ, Khách, Truyền thông, Ngày G), luật "mỗi hạng mục một người phụ trách".
- **Admin**: gỡ = `removed` (giữ dữ liệu), chặn khi còn đặt chỗ/hoàn tiền/tranh chấp, xoá vĩnh viễn chỉ cho sự kiện
  chưa từng có đặt chỗ.
- **Đơn vị tiền**: `price_vnd` là minor units — VND lưu bằng **đồng** (450000 = 450.000₫), USD lưu bằng **cent**
  ($12.50 lưu là 1250). Thanh toán USD đang tắt nên chỉ hiện giá USD ở dạng đọc.
- Toàn bộ nội dung màn (form, bảng, sheet, 14 sheet, trạng thái gửi duyệt) giữ nguyên như Ngày 1.

## 7. Đổi gì và vì sao

1. **Ba header → một header.** 10 header riêng là 10 chỗ để lệch nhau; một header lấy tiêu đề từ màn đang mở thì
   không lệch được, và nút `⋯` chỉ còn một nghĩa.
2. **Rail 5 bước → rail 3 nhóm 10 màn.** Người tổ chức không nghĩ theo "bước 4 của Create" mà theo "đang dựng hay
   đang chạy sự kiện"; nhóm nói được điều đó, danh sách phẳng thì không.
3. **Dock ở 390 thay vì chỉ có `‹` về Hosting.** Ngày 1 muốn sang Tiền phải đi hết 4 lần bấm; giờ 1.
4. **834: dock 10 bước + panel gập.** Ở 834 không đủ chỗ cho rail dọc mà vẫn cần thấy 10 màn; dải ngang giữ được
   cả hai, và panel gập trả 300 px khi cần.
5. **Huỷ sự kiện có mặt ở 390.** Ngày 1 nút huỷ nằm trong panel — panel không tồn tại dưới 834, nên điện thoại
   **không có đường huỷ**. Nay vùng nguy hiểm nằm trong cột ở 390, vẫn là nút đặc `--bb-alert` + gõ `HUỶ`.
6. **Bỏ trần cột đọc ở 1194/1440 cho Tiền & Admin**, giữ trần 780 px cho form Create — cùng một rail, hai kiểu
   nội dung khác nhau.

## 8. Dữ liệu thật

Đọc ngày **2026-11-27** qua `https://www.banbe.app/api/photo-share?eid=<id>`:

| id | Tên | Ngày | Giá | Chỗ | Host |
| --- | --- | --- | --- | --- | --- |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11.2026 18:30 | 380.000₫ | 10 | Nhà Chung |
| `tranhtoi` | Trăng Tối Acoustic | 30.11.2026 | 220.000₫ | 30 | Nhà Chung |
| `gomxanh` | Gốm Xanh Biên Hoà | 01.12.2026 | 120.000₫ | 25 | Nhà Chung |
| `maydo` | Một Buổi May Đo | 03.12.2026 | 650.000₫ | 6 | Nhà Chung |
| `chophien` | Chợ Phiên Sân Thượng | 28.11.2026 | miễn phí | 120 | Nhà Chung |
| `vaicu` | Đổi Đồ Vải Cũ | 14.11.2026 | 100.000₫ | 40 | đã qua |

`bunchay` là sự kiện xuyên suốt Hub → Tiền → Admin; số trên Hub là số học từ dữ liệu thật của nó (10 chỗ,
380.000₫/vé, 7 đã giữ, 3 còn, 1 chờ 760.000₫, 1 xin hoàn 380.000₫ quá hạn 1 ngày).

Bản nháp (bước 1–5) là smart defaults trên `canhchua`: 05.12.2026 (T7), 19:00–21:30, `price_vnd` 450000,
Phú Nhuận / Khu phố 7, 14 chỗ, 3 ảnh thật (`photos/DSCF6107|4212|2539.jpg`).

**Dữ liệu mẫu** (có dải `hx-demo` nói rõ trên màn): khách, đơn, việc, người trong đội; một dòng admin gắn nhãn
"ví dụ" cho trạng thái đã gỡ vì production không có sự kiện ở trạng thái đó.

## 9. Tiền — đúng đơn vị

| Khách | Vé | Số tiền | Trạng thái |
| --- | --- | --- | --- |
| Linh | 2 | 760.000₫ | chờ xác nhận |
| Mai | 1 | 380.000₫ | xin hoàn, quá hạn 1 ngày (hỏi 26.11, hạn 27.11) |
| 5 chỗ đã xác nhận | 5 | 1.900.000₫ | đã xác nhận |

`check-shell.mjs` kiểm bằng số ở **cả 10 bước × 4 khung**: ô giá ghi `Lưu 450000 (đồng)`, stub ghi `450.000₫`,
bước 4 có dòng `$12.50 lưu là 1250` + `giá lưu bằng cent`, tổng trước khi xác nhận **1.900.000₫**, sau khi xác nhận
đơn 760.000₫ là **2.660.000₫**, số chờ về 0.

## 10. Hành động phá huỷ — không vẽ như nút nhẹ

| Hành động | Chỗ | Hình thức | Chặn gì |
| --- | --- | --- | --- |
| Huỷ sự kiện | Tổng quan › Vùng nguy hiểm (**panel từ 834, cột ở 390** — một trong hai luôn hiện) | nút **đặc** `--bb-alert`, thẻ có nền/viền đỏ nhạt, chữ nói hậu quả (7 khách, mở hoàn tiền, không tác dụng) | sheet đòi gõ `HUỶ` |
| Gỡ sự kiện | Admin, mỗi dòng | viền đỏ, nền trong (`hx-mini-alert`), **không** là nút ink đặc | sheet đòi lý do; dòng còn đặt chỗ thì nút bị thay bằng câu giải thích |
| Xoá vĩnh viễn | trong sheet gỡ | chỉ mở từ đó | chỉ sự kiện chưa từng có đặt chỗ |

Script so từng nút `danger` với nút nhẹ ở cả 40 tổ hợp: không nút nào mang `hx-btn-ghost`, nền khác nền nút nhẹ,
không nút phá huỷ nào thiếu class `danger`, và ở 390 nút huỷ đo được 44 px.

## 11. Liên kết sang cụm khác

Thanh 5 cụm ở mọi trang + **"Trang sự kiện ↗"** ở đáy rail (1194/1440) và **brand "Nhà Chung"** trên header
(→ `../me/index.html`, fallback app thật):

| Mục | Trỏ tới | Trạng thái trên đĩa |
| --- | --- | --- |
| Onboarding | `../onboarding/index.html` | có |
| Khám phá | `../discover/index.html` | có |
| Sự kiện | `../event/index.html` | có |
| Của tôi | `../me/index.html` | có |
| Host (đang mở) | `../host/index.html` | có |

Link trong màn: `../event/index.html` (Hub, 2 chỗ), `../me/index.html` (Đội + brand). Cả 16 href tương đối đều
giải được ra file thật ở lượt kiểm cuối; `stage.js` vẫn có `data-app` làm lưới an toàn nếu cụm đích chưa có.

## 12. Kiểm

`node docs/prototypes/day-02-shell/host/check-shell.mjs` → **exit 0**:

```
step 1..10: checked 4 frames
click-through 390×844 / 834×1194 / 1194×834 / 1440×900: 10 steps clicked

notes:
  · đĩa: 41/41 PNG host · capture.md 41 dòng host (1 mục) · cụm khác còn … dòng
  · links: 16 relative hrefs — 16 on disk · cluster bar 5/5 live
  · shell header: one height per frame — 390: 56px · 834: 60px · 1194: 60px · 1440: 64px
  · panel gập 834: 852px → 0 → 852px, 2 → 1 → 2 cột
  · 390: gửi duyệt 2, Việc 2, Tiền 1, Quản trị 1; 10 bước 11 lần bấm
  · 834/1194/1440: gửi duyệt 2, Việc 1, Tiền 1, Quản trị 1; 10 bước 11 lần bấm
  · deep links: #b1…#b10 open their step

OK: vỏ chung 1 header · rail 10 bước/3 nhóm ở 1194-1440 · dock 4 màn ở 390 · dock 10 bước + panel gập ở 834 ·
10 steps × 4 frames · taps ≥44px · no lost operation · money minor units · destructive apart · click-through +
deep links + Làm lại.
```

Script kiểm những gì:

- **B. Trên đĩa ngay lúc chạy** (thư mục `frames/` dùng chung với 4 cụm khác, đã từng bị xoá PNG host và
  ghi đè `capture.md`): đủ **41 PNG** đúng tên ma trận; `capture.md` có **đúng 41 dòng host** và **đúng 1 mục host**,
  còn dòng của cụm khác thì giữ nguyên. Thiếu file / thiếu dòng / mục trùng / file < 8 KB → **FAIL kèm tên file và
  lệnh chụp lại** (`CẦN CHỤP LẠI: … --steps 8`), không im lặng. `--disk-only` chạy riêng bước này (không mở browser,
  vài giây) để kiểm lại sau khi cụm khác chụp vào `frames/`.
- **A. 10 bước × 4 khung** (`?embed=1&step=N&capture=1`): không tràn ngang; đúng một section hiện; **đúng một**
  header và **không** header riêng nào còn hiện; không ảnh hỏng; không lỗi console/pageerror; mọi điểm chạm
  (cả header/rail/dock) ≥ 44 px; lề header = lề nội dung; số mục dock/rail đúng khung; đúng 1 mục đang mở;
  **thao tác của bước đó vẫn còn** (mỗi bước một danh sách kiểm riêng — form, chip, ngày, giá, submit, composer,
  nút gỡ, ô tìm admin…); tiền đúng minor units; nút phá huỷ khác nút nhẹ.
- **S. Vỏ**: header cùng một chiều cao ở cả 10 bước trong từng khung; panel gập 834 (852 → 0 → 852 px, 2 → 1 → 2 cột,
  `aria-pressed` đổi theo); 390 dock 4 mục; 834 dock 10 bước; 1194/1440 rail 10 mục / 3 nhóm, dock tắt.
- **D1. Bấm qua lại 10 bước ở từng khung** bằng điều khiển thật (dock/rail/tab/dải bước + Gửi duyệt + Mở Hub),
  kiểm section hiện + hash `#bN` + không sheet nào còn mở, rồi **Back** của trình duyệt; sau đó **Làm lại** và đo
  số bấm tới gửi duyệt / Việc / Tiền / Quản trị.
- **D2. Deep link** `#b1`…`#b10`.
- **D3. Giao dịch**: xác nhận 760.000₫ → tổng 2.660.000₫, chờ về 0; thêm việc trên dòng vào đúng hạng mục; nút gỡ
  khoá khi chưa có lý do; nút huỷ ở Hub đo cao + so màu; **Làm lại** trả giá về 450000 và về `#b1`.

## 13. Chưa kiểm

- Không chạy trên iOS; toàn bộ là bản web tĩnh.
- Bàn phím ảo trên điện thoại thật (che ô nhập ở 390 hay không) chưa thử; chỉ kiểm Tab/Enter/Esc trên Chromium.
- Chưa thử với host đăng nhập production: bản nháp dựng từ luật `smartDefaults.js` trên dữ liệu `canhchua`,
  không phải bản ghi draft từ Supabase.
- Luồng gửi duyệt dừng ở trạng thái "đã gửi" + toast, không gọi API. Mã mời trong thẻ Đội là mã mẫu.
- Header lấy tiêu đề từ `.hx-bar` ẩn trong DOM (xem mục 4) — trong app thật cần một bảng tiêu đề.
- Vỏ mới áp cho **cụm host**. Các cụm khác trong `day-02-shell/` do mission riêng quyết định; `shell.md` ghi rõ
  cụm nào chưa áp và vì sao.
- Tương phản màu đo bằng mắt trên frame, chưa đo bằng công cụ; chưa chạy audit accessibility tự động.
- `prefers-reduced-motion`: mọi lượt audit chạy với `reducedMotion: 'reduce'` (trang vẫn dùng được), chưa xem
  riêng bản tĩnh từng màn.
- Ảnh chụp có thể bị mission khác ghi đè `frames/` dùng chung: ở lượt kiểm cuối đủ 41/41; nếu sau đó thiếu, chạy
  lại lệnh chụp ở `frames/capture.md`.

## 14. Nguồn

- **Linear — Projects** — https://linear.app/docs/projects — đọc 2026-11-28. **Học:** rail là **nhóm công việc**,
  không phải danh sách bước; một cột trái giữ nhóm, phần còn lại là một màn rộng, đổi màn không rời ngữ cảnh.
  **Giữ:** rail 3 nhóm + 10 màn, header chỉ đổi chữ. **Bỏ:** mật độ icon và màu trạng thái của Linear.
- **Stripe Dashboard** — https://docs.stripe.com/dashboard/basics — đọc 2026-11-28. **Học:** sidebar cố định +
  **bảng là trang**, số tiền luôn có đơn vị và căn phải. **Giữ:** Money & door bỏ trần cột đọc, bảng nhiều cột,
  `tabular-nums`, panel phải là "làm ngay". **Bỏ:** mật độ KPI và biểu đồ.
- **Trong repo:** `src/screens/EventProject.jsx`, `src/screens/CreateEvent.jsx`, `src/screens/AdminManageEvents.jsx`,
  `src/data/eventTypeProfiles.json` (chỉ đọc) + `.claude/notes/76-event-project-hub.md`. **Giữ:** 4 tab Hub,
  hạng mục việc, luật gỡ của admin. **Bỏ:** đường rời Hub sang màn Xác minh khi xác nhận thanh toán.
- Chi tiết nguồn + ảnh: `../research/sources.md`.

## Icon loại: bỏ emoji, dùng glyph của onboarding (2026-11-28)

- Năm chip **Loại sự kiện** ở bước 2 bỏ emoji (🍽️ 🎷 🖼️ 🧵 🛍️) và render glyph thật qua
  `TYPE_ICON_PATHS` + `typeGlyph()` trong `screen.js`, đổ vào `[data-type-icon]` — đúng sáu path của
  `src/components/home/HomeDiscoveryParts.jsx` mà onboarding dùng (kể cả `all` để dự phòng).
- Bốn dòng `data-stub-type` (“Nhà Chung · Supper club”) của bản nháp cũng lấy `innerHTML = glyph + nhãn`
  (12 px), nên đổi loại là đổi cả icon.
- Emoji còn lại trong cụm **không** phải icon loại (👥 Đội, ✈️/🔎/🔔 trạng thái gửi duyệt, 💳, 🗓) — giữ nguyên.
- **Chưa kiểm:** chưa chụp lại `frames/`; mới kiểm DOM (5/5 chip có svg, 4/4 stub có svg, không còn emoji
  trong nhãn chip).
