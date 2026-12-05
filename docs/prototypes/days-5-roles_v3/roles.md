# Ngày 5 · Vai — một dải, tám danh tính

**Mở tất cả năm cụm:** `index.html` (một trang vào, mọi link cụm đều cục bộ).

Lớp vai của cả 5 cụm (onboarding, discover, event, me, host) nằm trong một dải duy nhất:
`shared/roleband.css`. Cùng một màn, cùng một dữ liệu, chỉ khác quyền — và quyền phải
**đọc được bằng chữ**, không phải bằng màu.

> Ảnh owner gửi (dải `VAI · THÀNH VIÊN`, gạch clay 3 px, chữ hoa, "Bạn là thành viên",
> link "Bảng quyền" gạch chân rơi xuống góc) là **trước** bản này. Bản hiện tại thay bằng
> dải 48–79 px ở 390 (host 198 px khi có 4 chip): kicker `Vai · Thành viên`, một câu quyền,
> một nút `Bảng quyền` 44 px. Biên bản review + persona: `research/hermes-bot-review.md`.

## 1. Ma trận quyền

### 1.1 Ngoài dự án (app)

| Vai | Xem Home/Map/Event | Lưu | Giữ chỗ | Vé QR | Nhắn host | Tạo sự kiện | Admin |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Khách | Có | Không | Không (cần tài khoản) | Không | Không | Không | Không |
| Thành viên | Có | Có | Có | Sau khi host xác nhận | Có | Qua Hosting | Không |
| Host | Có | Có | **Không** (buổi của mình) | Vé của người khác | Hộp thư khách | Có | Không |
| Admin | Có | Có | Có (như người dùng) | Vé của mình | Không có hộp thư host | Không | Có, có điều kiện |

### 1.2 Trong dự án (Event Project Hub)

| Vai | 6 tab | Việc | Mời / đổi vai | Tiền | Cổng | Sửa nội dung, giá | Huỷ buổi | Gỡ sự kiện |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Host | 6/6 | Tạo, giao, duyệt | Có | Xem + xác nhận | Quét | Có | Có (theo luật hoàn tiền) | Không |
| Manager | 6/6 (tiền khoá) | Tạo, giao | Lane lead / Helper | Chỉ khi Host cấp | Chỉ khi Host cấp | Không | Không | Không |
| Finance | 6/6 | Đọc | Đọc | Xem + xác nhận | Quét | Không | Không | Không |
| Lane lead | 6/6 (tiền khoá) | Trong lane mình | Đọc | Không | Lane mình | Không | Không | Không |
| Helper | 6/6 (tiền khoá) | Được giao | Đọc | Không | Chưa cấp | Không | Không | Không |
| Admin (banbe) | 0/6 | Không | Không | Không | Không | Không | Không | Duyệt / gỡ / khôi phục, có điều kiện |

`Có*` trong các bảng cụm = có điều kiện, câu ngay dưới bảng nói điều kiện. Hai chỗ dễ đọc sai:

- **Manager/Finance/Lane/Helper vẫn mua vé cá nhân được.** Lớp vai ưu tiên việc đội và đổi CTA
  chính, không thu hồi quyền mua vé của một thành viên.
- **Admin không phải vai dự án.** Admin đứng ngoài Hub (0/6), không thấy tiền, không quét cổng,
  không làm thay host; admin chỉ duyệt, gỡ, khôi phục và thấy tranh chấp khách mở.

**Ẩn UI không phải quyền.** Mọi bảng trên là lăng kính của prototype. Hàng rào thật là RLS/RPC
(note 76, migration 210–215; guest: note 48). Không nút nào được dẫn tới hành động bị chặn mà
không nói vì sao — đó là điều kiện "Xong" của ngày 5.

## 2. Dải vai

### 2.1 Cấu trúc

```
Host:
[avatar]  Vai · <Vai>   [fact]                 [Đổi vai] [Bảng quyền]
          <một câu quyền>
          [chip] [chip] [chip] [chip]          (cả 390 lẫn 1440)

Me / discover / event / onboarding:
Vai · <Vai>   [fact]                           [Bảng quyền]
<một câu quyền>                                (Đổi vai ở chrome ngoài khung)
```

- **Kicker** `Vai ·` + tên vai, 11 px, chữ thường, `--rb-muted`. Không viết hoa toàn bộ.
- **Tên vai** 13 px 650, `--rb-ink`. Host cũng bold vai; tên người nằm ở header và
  `aria-label` của avatar, không lặp trong dải.
- **Fact** ngắn (dự án, `Bạn tổ chức · 4 buổi sắp tới`, `Toàn hệ thống`) chỉ khi có;
  không lặp lại tên vai.
- **Câu quyền** một câu, 12 px, `--rb-muted`; mỗi cụm một câu, không dùng lại câu "Bạn là …".
- **Chip** chỉ ở host, cả 390 lẫn 1440: `Tab`, `Tiền`, `Cổng`, `Huỷ sự kiện`; chip xám = chưa cấp,
  chip viền = có.
- **Hành động**: một nút `Bảng quyền` 44 px, viền 1 px, không gạch chân. Host đặt `Đổi vai`
  (menu) ngay trong dải; 4 cụm còn lại đặt bộ chuyển vai ở chrome ngoài khung — cụm nào cũng
  đổi vai được.
- Không avatar ở me/discover/event (dải là status bar, không phải thẻ người); host có avatar vì
  band nằm trong Hub và người đang xem là một thành viên cụ thể.

### 2.2 Không bao giờ

- Gạch màu 3 px bên trái, nền tint theo vai (honey cho guest, moss cho team, alert cho admin).
- `VAI · THÀNH VIÊN` viết hoa + một câu `Bạn là thành viên` lặp lại cùng ý.
- Link `Bảng quyền` gạch chân trôi ở góc dưới; nút phải là một target 44 px.
- Màu là tín hiệu quyền duy nhất. Khác quyền phải nằm ở chữ, chip, CTA và lý do khoá.
- Dải không chip 48–79 px ở 390 (onboarding 48–66; me 62–72; discover 62–79; event 71); host có 4 chip là 198 px (hai hàng), không cố nén thêm.

### 2.3 Token và breakpoint

| Token | Ý nghĩa | me | discover | event | host | onboarding |
| --- | --- | --- | --- | --- | --- | --- |
| `--rb-paper` | nền nút | `--me-panel` | `--paper` | `--ev-paper` | `--bb-paper` | `--bb-paper` |
| `--rb-bg` | nền dải | `--me-panel` + 3 % ink | `--paper` + 3 % ink | `--ev-table` + 3 % ink | `--bb-field` | `--bb-paper` |
| `--rb-rule` | hairline | `--me-rule` | `--rule-soft` | `--ev-rule` | `--bb-rule` | `--ob-line` |
| `--rb-ink` | chữ chính | `--me-ink` | `--ink` | `--ev-ink` | `--bb-ink` | `--bb-ink` |
| `--rb-muted` | chữ phụ | `--me-muted` | `--muted` | `--ev-ink2` | 70 % `--bb-ink` | `--ob-muted` |
| `--rb-pad` | lề ngang | 20 | 16 / 32 | `max(20px, (100% - 1200px)/2 + 20px)` | 16 | 20 / 32 |

- `< 700 px`: hai hàng (kicker + tên + fact, rồi câu quyền, rồi hành động); nút 44 px.
- `≥ 700 px`: một hàng; câu quyền ở giữa; hành động cuối hàng; host đặt chip dưới hàng đầu.
- Đo thật 2026-12-03 (Playwright, Chromium): me 62–72/63, discover 62–79/63, event 71/63,
  onboarding 48–66/30 (30 vì 1440 một hàng), host 198/96 (390/1440).
- Container query của me dùng `@container screen`; `container-name: screen` nằm ở
  `.bb-screen` trong `docs/prototypes/shared/stage.css`, không phải trong `me/screen.css`.
  Đừng xoá nếu thấy rule "không có container".

### 2.4 Tiếp cận

- Tương phản đo bằng công thức WCAG trên màu đã composite: thấp nhất **5,47:1** (me); host
  5,88 sau khi nâng muted lên 70 %; discover 6,17; event 6,47; onboarding tối 9,14 / sáng 4,77.
- Nút 44 px, focus ring 2 px `--rb-ink`; transition 160 ms, `prefers-reduced-motion: reduce`
  tắt transition của nút.
- Dải không phải landmark; tiêu đề màn vẫn là `h1`. Nút có `aria-haspopup="dialog"` và
  `aria-expanded` theo sheet quyền.

## 3. Năm cụm, một grammar

| Cụm | Root | Bộ chuyển vai | Vị trí dải | Hành động | Bước |
| --- | --- | --- | --- | --- | --- |
| onboarding | `.ob-rolebar.rb-band` | 5 nhóm + 4 vai team | trên bước, dưới nav | không (chỉ câu quyền) | `#b1`, `#b8` |
| discover | `.roleband.rb-band` | 8 vai | dưới hàng tìm/lọc | `Bảng quyền` | `#b1`, `#b7` |
| event | `.roleband.rb-band` | 8 vai | trên hero | `Bảng quyền` | `#b1` |
| me | `.me-roleband.rb-band` | 8 vai | dưới header tài khoản | `Bảng quyền` | `#b4`, `#b7`, `#b9` |
| host | `.rb.rb-band` | 8 vai + menu trong band | đầu Hub | `Đổi vai` + `Bảng quyền` | `#b1` |

Onboarding cố ý không có nút `Bảng quyền`: đó là first-run, chưa có màn quyền để mở; nó dùng
`data-role-chip` + `data-role-line` để check script giữ hợp đồng.

## 4. Review UI/UX 2026-12-03

Xem `research/hermes-bot-review.md` cho persona kit đầy đủ (5 persona, brief, checklist 12 điểm,
findings). Tóm tắt việc đã sửa trong lượt này ở bảng dưới; mọi thay đổi chỉ nằm trong
`docs/prototypes/`.

| # | Vấn đề | Sửa | Bằng chứng |
| --- | --- | --- | --- |
| 1 | 5 dải vai khác nhau (blockquote, card, chip, link trôi) | Một component `shared/roleband.css`, 5 cụm load cuối | 5 root cùng `.rb-band`; `:where()` cho token mặc định |
| 2 | Gạch clay 3 px + chữ hoa + "Bạn là thành viên" lặp | Kicker thường + một câu quyền + nút 44 px | `frames/roleband-2026-12-03/me-member-390.png` |
| 3 | Nền tint theo vai (honey/moss/alert) | Nền giấy trung tính; quyền bằng chữ/chip | computed bg mỗi cụm |
| 4 | Cao 95–243 px ở 390 | 48–79 px (host có chip 198) | đo Playwright 390/1440; `frames/roleband-2026-12-03/` |
| 5 | `Chủ nhà` vs `Host`; `Finance & door` vs `Finance`; `Banbe` vs `Admin` | Một tên vai cho cả 5 cụm | event/host labels |
| 6 | Câu host 3–4 dòng | Câu 2 dòng, chi tiết ở chip + sheet | host 198 px |
| 7 | `esc is not defined` ở host | Thêm helper `esc` cục bộ | host render 0 page error |
| 8 | Token mặc định shared đè token cụm | `:where(.rb-band)` | bg từng cụm đúng |
| 9 | Host muted 4,59:1 sát ngưỡng | `.70` ink → **5,88:1** | contrast script |
| 10 | Rule me cũ còn sót (`padding`, `.me-roleband-dot`) | Xoá | `me/screen.css` |
| 11 | Onboarding grid thua file shared nạp sau; `.role-why` không có area | Scope `.bb-screen .ob-rolebar`, 1/2/3 cột, `id line why` | 48–66/30 px |
| 12 | Khối việc me vẫn là blockquote (sọc 3 px, chữ hoa, màu vai) | Bỏ sọc, kicker 11 px chữ thường muted; bỏ tên vai khỏi h3/kicker hộp thư | `frames/roleband-2026-12-03/me-roles-390.png` |
| 13 | Dải team/admin discover lặp tên vai | Đổi thành `Dự án Nhà Chung` / `Quản trị banbe`; bỏ sọc | `frames/roleband-2026-12-03/discover-manager-390.png` |
| 14 | Host bold tên người, 4 cụm kia bold vai | Host bold vai; tên ở header/avatar | host 198/96 |
| 15 | Finance ba cách nói, có chỗ như tự hoàn tiền | Me/discover: `hoàn tiền cần Host duyệt` | me 72 px (2 dòng) |
| 16 | Số buổi/admin lệch giữa cụm | `4 buổi sắp tới`; admin `Toàn hệ thống` | band text |
| 17 | `Hoàn tác` là link 12 px gạch chân | Pill 44 px, viền, focus ring | `discover/screen.css` |
| 18 | Trang Tài khoản lặp vai 3 lần (header, dải, thẻ dự án); thẻ dự án còn sọc 3 px | Header nói phạm vi (`Đội dự án · Nhà Chung`, `Tài khoản cá nhân`); thẻ dự án bỏ dòng Vai và sọc | `frames/roleband-2026-12-03/me-manager-390.png` |
| 19 | Consent host + adminband còn sọc 3 px | Bỏ sọc, giữ viền 1 px; xoá `.rb-id`/`.rb-line` chết ở host/event/discover | `frames/roleband-2026-12-03/onboarding-guest-390.png` |
| 20 | Discover lặp `Đội · Manager` 12 lần ở danh sách b1 | Tag thành `Đội của bạn` / `Duyệt & gỡ`; check tag đổi hợp đồng (nay 319) | `frames/roleband-2026-12-03/discover-manager-b1-390.png` |
| 21 | Onboarding còn "Bạn là ..." trong welcome/login/session/finish | Bỏ mệnh đề vai; login/session/finish dùng phạm vi (tài khoản/tổ chức/dự án/quản trị) | `frames/roleband-2026-12-03/onboarding-member-1440.png` |
| 22 | Host CR foot "Bạn là Host"; host container CSS chết | "Sửa được mọi bước..."; xoá `.rb` grid + `.rb-id`/`.rb-line`/`.rb-actions` ở 560/834 | `host/roles.css` |

Ảnh after của lượt review nằm trong `frames/roleband-2026-12-03/` (10 ảnh + README); các frame cũ
trong `frames/` vẫn là bản chụp day-5 trước review, không ghi đè lịch sử. Đã kiểm: `node --check` 5 file JS; Playwright 390/1440 trên 5 cụm (không overflow, không page
 error); contrast script; 3 check script trên server Node 4180 — host **348/348**, discover
 **319/319**, onboarding **1117/1117**. Check onboarding bắt thêm một lỗi thật: hộp lý do 390
 guest b7 chạm footer 8 px; đã bớt 10 px đệm trên của footer. Probe Tài khoản ở 390: member/admin
 chỉ còn 1 lần tên vai (trong dải), manager 1 lần trong dải, thẻ dự án không còn `Manager` và có
 `border-left` 1 px. Discover b1 không còn tag `Đội · Manager`; onboarding không còn `Bạn là`
 trong welcome/login/session/finish; gap gate/footer ở 390 guest b7 là 10 px. Hub `index.html`:
 5 thẻ mở đúng 5 cụm; 5 link ở thanh cụm Host đều mở local, 0 nhãn `app thật`; 390/1440
 không tràn ngang, 0 page error; “Cả 4” ở host 1440 vừa 900 px (không cắt hàng dưới). Chưa kiểm: trình đọc màn hình thật, Safari/iOS thật, bảng quyền với dữ liệu
 host thật nhiều dự án.

## 5. Việc còn lại cho ngày 6–8

- Nối `?role=` vào một viewerRole thật ở app (hiện là công cụ soát, không phải deep link).
- Bảng quyền và dữ liệu vai (label, câu quyền, fact) đang là 5 bản copy; khi làm app, gom về một fixture/API quyền.
- Host có nhiều dự án: band phải chọn dự án đang mở, không hard-code "Bữa Chay Sân Gạch".
- Kiểm lại bằng trình đọc màn hình và Safari 16.2 trước khi chép sang app thật.

## 6. Review 2026-12-03 · Lịch gọn, Đội gọn

Hai màn được chỉnh vì quá nhiều chữ và lịch bị một sự kiện chiếm quá nhiều chỗ:

- **Của tôi › Lịch** (`me/index.html` step 2): hàng lịch 57 px (390) / 59 px (1440) thay card ~200 px;
  tiêu đề + một dòng meta; chi tiết, `.ics`, trang sự kiện nằm trong menu `⋯`; ♡ lưu ngay ở Khám phá;
  “Đã lưu” gấp một dòng ở điện thoại, mở sẵn từ 834; sheet sự kiện có Back, Đóng và Escape; block vai gọn.
- **Host › Đội & quyền** (`host/index.html` step 6): tiêu đề “Ai làm được gì”, lede đúng Host/Finance;
  6 tab thành chip; danh sách mobile 8 việc chính + gấp 11 việc còn lại; bỏ 4 chip fact khỏi band ở mobile,
  giữ caveat Finance demo; chip là chuyển vai thật (band, tab card, URL và quyền theo), nên Manager thấy
  **5/6** với Tiền & cổng khoá, Finance thấy **6/6** + “Uỷ quyền BẬT (demo)”; dòng “Đang xem quyền: …” chỉ còn là nhãn.
- Ảnh: `frames/review-2026-12-03/` (before/after 390/834/1440, inbox, đã lưu, menu, sheet).
  Đã kiểm 390/834/1440 không tràn ngang, 0 page error; host **348/348**; direct link host/manager/finance/lane/helper
  khớp chip/list/tab card; inbox 390/834/1440 hàng 80–83 px, timestamp bên phải, thấy 2 thread; menu chỉ một cái mở,
  đóng bằng Escape/click ngoài; fold mở ghi “11 việc khác” (không còn “Còn 11”). Chưa kiểm: trình đọc màn hình thật, Safari/iOS thật.
