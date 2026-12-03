# Cụm 5/5 · Host — Create + Event Project Hub + Admin

Ngày 1/8 · prototype, không phải sản phẩm. `host-base = code`: mọi bố cục dưới đây dựng từ code đang chạy hôm nay (`CreateEvent.jsx`, `EventProject.jsx`, `AdminManageEvents.jsx`, `eventTypeProfiles.json`), không vẽ lại từ ảnh.

Mở: `python3 -m http.server 4175 --bind 127.0.0.1 --directory docs/prototypes` → `/day-01-baseline/host/index.html` (mở một mình, không cần dev server của app). Deep link từng bước: `#b1` … `#b10`. Nút **Làm lại** (thanh trên) xoá `sessionStorage` `bb:host:*` và về bước 1.

## 10 bước trong một khung

| # | Bước | Thuộc | Trong code hôm nay |
| --- | --- | --- | --- |
| 1 | Host | Create | `CreateEvent.jsx` step `host` |
| 2 | Cơ bản | Create | `Basics` (5 phần con) |
| 3 | Giờ & nơi | Create | `When/Where` |
| 4 | Vé | Create | `Tickets` (4 phần con) |
| 5 | Ảnh & gửi | Create | `Photos` + Gửi duyệt |
| 6 | Tổng quan | Hub | `EventProject.jsx` tab Overview |
| 7 | Việc | Hub | tab Tasks |
| 8 | Đội | Hub | tab Team |
| 9 | Tiền & cổng | Hub | `ProjectMoney` + màn Xác minh |
| 10 | Admin | Admin | `AdminManageEvents.jsx` |

## Bấm qua lại 10 bước (đường thật, đã kiểm ở cả 4 khung)

1 → 5 bằng dải bước trên đầu (bấm được ở mọi khung, không phải bấm “Tiếp” 12 lần): `#b1 → #b2 → #b3 → #b4 → #b5`.
5 → 6: **Gửi duyệt** ở footer → khối “Đã gửi · Đang chờ banbe duyệt” → **Mở Hub của sự kiện**.
6 → 9: bốn tab của Hub (Tổng quan · Việc · Đội · Tiền & cổng). “Ngày G” khoá, có tooltip “Mở vào ngày diễn ra”.
9 → 10: nút **⋯** → **Quản trị · Quản lý sự kiện** (đúng đường của app: Admin nằm trong menu tài khoản, không phải tab của Hub). 10 → 6: nút **‹** trên thanh Admin.
Back của trình duyệt đi lại được giữa các bước (mỗi bước là một mục `history`).

## Bốn khung — khác nhau thật, không phải cùng một cột

Container queries trên `.bb-screen`, không `@media` theo viewport; không `position: fixed`.

| Khung | Bố cục | Khác biệt cụ thể |
| --- | --- | --- |
| **390** | một cột, thanh 5 cụm dưới đáy | dải 5 bước nằm ngang dưới tiêu đề, bấm được để nhảy bước; sheet là **bottom sheet**; bảng tiền và bảng admin là **dòng có nhãn**; panel xem trước **không tồn tại**, nên trạng thái “đã gửi” nằm trong cột và footer đổi thành **Mở Hub** |
| **834** | form + panel 300 px | rail bước **biến mất**, thay bằng dải 5 bước trên cùng; sheet thành **side sheet** 420 px; bảng đội có cột thật, bảng tiền/admin vẫn là dòng có nhãn vì 834 không đủ chỗ cho 6 cột; khối “đã gửi” nằm trong panel |
| **1194** | rail 188 + form + preview 336 | rail bước dọc bên trái (đang ở bước nào, còn gì thiếu); **preview sống** cập nhật theo từng lần gõ; bảng tiền và bảng admin thành **bảng nhiều cột thật**, tiêu đề cột hiện lên; admin bỏ rail, chỉ còn bảng + panel luật gỡ |
| **1440** | rail 214 + main (tối đa 780) + panel 392 | form rộng hơn nhưng vẫn có trần để dòng chữ không dài quá; **bảng tiền rộng** (khách · vé · số tiền · trạng thái · cửa · hành động) và 4 ô số liệu trên một hàng; nút footer co lại, không kéo hết chiều ngang |

Mỗi màn một điểm thị giác có chủ đích:

- **Create** — ảnh bìa chiếm nửa màn hình chờ, ba ảnh nhỏ bên dưới chỉ để chọn bìa; con số ngày `Thứ bảy 05.12` in lớn hơn cả tiêu đề bước.
- **Hub Tổng quan** — câu “Còn 1 ngày” là chữ lớn nhất trên màn, ba số `7/10 · 5/10 · 5` đứng cạnh nhau, danh sách “Đang chờ bạn” chỉ 3 dòng.
- **Việc** — dải chip hạng mục (Địa điểm 2 · Bếp 3 · …) là thứ duy nhất cuộn ngang được trên màn; việc bị chặn đứng trước việc quá hạn.
- **Đội** — thẻ link mời in mono trên nền giấy, nút “Tạo mã mới” đứng ngay cạnh.
- **Tiền & cổng** — bảng, không phải thẻ: mỗi dòng một khách, số tiền căn phải theo `tabular-nums`.
- **Admin** — dòng đang bị chặn nói thẳng lý do bằng câu, không bằng icon; nút Gỡ nằm riêng bên phải, viền đỏ, không bao giờ là nút đặc.

## Đếm số bấm trước / sau

Không tính số lần gõ. “Trước” là đường đi trong code hôm nay; “sau” là prototype này.

| Việc | Trước (code) | Sau (prototype) | Đổi bằng cách nào |
| --- | --- | --- | --- |
| Tạo sự kiện → Gửi duyệt | **13** chạm trong màn tạo (mở từ Hosting là 14): Tiếp ở Host 1, 5 phần Cơ bản 5, Giờ & nơi 1, 4 phần Vé 4, Ảnh 1, Gửi duyệt 1 | **2**: bấm “5 · Ảnh” trên dải bước → Gửi duyệt (3 nếu muốn xem lại Vé) | dải bước bấm được ở mọi khung; bản nháp đã có sẵn ảnh nên không phải chọn ảnh để đi tiếp |
| Thêm một việc | **4**: tab Việc → nút + → “Việc mới” trong sheet → Lưu | **3** (2 nếu đang ở tab Việc): ô thêm việc nằm ngay trên danh sách, Enter là xong | không mở sheet, không rời trang |
| Xác nhận một thanh toán | **4** và **phải rời Hub**: “Kiểm tra thanh toán” → màn Xác minh → tìm đơn → xác nhận → hộp xác nhận | **3**, ở lại Hub: tab Tiền & cổng → Xác nhận trên dòng → Xác nhận đã nhận | xác nhận tại dòng, tổng tiền tự cộng lại ngay (1.900.000₫ → 2.660.000₫) |
| Gỡ sự kiện (admin) | **4**: chọn dòng → Gỡ → chọn lý do → Gỡ sự kiện | **4**, giữ nguyên | cố tình không rút ngắn: chỉ đổi cách nói (hậu quả bằng câu), màu (viền đỏ), và dòng bị chặn giải thích vì sao |
| Huỷ sự kiện (host) | không có trong Hub, phải nhớ nó nằm ở màn sự kiện | **2 + gõ “HUỶ”** | đưa vào vùng nguy hiểm của Tổng quan và **thêm** ma sát cho hành động không lấy lại được |

## Giữ gì từ code

- **Thứ tự bước và tên bước** của `CreateEvent.jsx`, kể cả hai bước có phần con (Cơ bản 5 phần, Vé 4 phần) — dải bước vẫn hiện 5 chặng, phần con nằm trong bước.
- **Smart defaults** của `smartDefaults.js`: bản nháp lấy từ sự kiện gần nhất của host, **không** copy tên, **không** điền số chỗ.
- **Cấu trúc Hub** của `EventProject.jsx`: Tổng quan / Việc / Đội / Tiền & cổng, “Ngày G” chỉ mở vào ngày diễn ra.
- **Hạng mục việc** (Địa điểm, Bếp, Dịch vụ, Khách, Truyền thông, Ngày G) và luật “mỗi hạng mục một người phụ trách, tối đa 20 việc”.
- **Admin**: gỡ = trạng thái `removed` (giữ dữ liệu), chặn khi còn đặt chỗ/hoàn tiền/tranh chấp, xoá vĩnh viễn chỉ cho sự kiện chưa từng có đặt chỗ.
- **Đơn vị tiền**: `price_vnd` là minor units. VND lưu bằng **đồng** (450000 = 450.000₫), USD lưu bằng **cent** ($12.50 lưu là 1250). Thanh toán USD đang tắt nên prototype chỉ hiện giá USD ở dạng đọc, không có nút trả.

## Đổi gì và vì sao

1. **Dải bước bấm được** — 13 chạm xuống 2. Người tạo sự kiện đã biết mình muốn sửa gì; bắt bấm Tiếp qua 9 phần con là bắt họ đi lại đường của máy.
2. **Việc thêm ngay trên dòng** — thêm việc là hành động lặp lại nhiều lần nhất trong Hub; mỗi lần một sheet là ba lần đóng mở.
3. **Xác nhận thanh toán tại dòng** — rời Hub sang màn Xác minh làm mất ngữ cảnh “đơn này của khách nào, còn mấy chỗ”.
4. **Huỷ sự kiện vào Hub, có ma sát** — hành động phá huỷ đang bị giấu ở màn khác; chỗ đúng của nó là nơi host nhìn thấy hậu quả (7/10 chỗ) rồi mới bấm.
5. **Bảng tiền thật từ 1194** — dưới 1194 thì dòng có nhãn, vì 6 cột ở 834 sẽ bóp cột tên còn 14 px.
6. **Preview sống chỉ từ 1194** — ở 834 preview là thứ đầu tiên bị bỏ, vì panel 300 px đã giữ phần “còn thiếu gì”.
7. **Trạng thái sau khi gửi có đường đi tiếp** — khối “Đang chờ banbe duyệt” + nút **Mở Hub**: trước đây ở 390 gửi xong là hết đường (panel chứa nút bị `display:none`).

## Dữ liệu thật

Đọc ngày **2026-11-27** qua `https://www.banbe.app/api/photo-share?eid=<id>` (trả về tiêu đề, giờ, địa điểm, giá, số chỗ, host):

| id | Tên | Ngày | Giá | Chỗ | Host |
| --- | --- | --- | --- | --- | --- |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11.2026 18:30 | 380.000₫ | 10 | Nhà Chung |
| `tranhtoi` | (tranh tối) | 30.11.2026 | 220.000₫ | — | — |
| `gomxanh` | (gốm xanh) | 01.12.2026 | 120.000₫ | — | — |
| `maydo` | (máy đỏ) | 03.12.2026 | 650.000₫ | — | — |
| `chophien` | (chợ phiên) | 28.11.2026 | miễn phí | — | — |
| `vaicu` | (vải cũ) | 14.11.2026 | 100.000₫ | — | đã qua |

`bunchay` là sự kiện đã có dùng xuyên suốt Hub, Việc, Đội, Tiền & cổng và Admin. Số liệu trên Hub là số học từ dữ liệu thật của nó: 10 chỗ, 380.000₫/vé, 7 chỗ đã giữ, còn 3.

**Bản nháp** (bước 1–5) là smart defaults thật áp lên dữ liệu thật: sự kiện trước của host là `canhchua` — Canh Chua Chủ Nhật, 25.11.2026, 19:00, 450.000₫, hạng mục `supper`. Nên bản nháp có ngày **05.12.2026** (Thứ bảy đầu tiên cách ≥ 2 ngày tính từ 27.11), giờ 19:00, giá **450000**, địa điểm Phú Nhuận / Khu phố 7, 3 ảnh thật. Tên và số chỗ do host gõ (code cũng không điền hai thứ này). Trạng thái nằm trong `sessionStorage` `bb:host:draft`.

**Dữ liệu mẫu** (có dải `hx-demo` nói rõ trên màn): khách, đơn, việc, người trong đội. Một dòng admin gắn nhãn “ví dụ” cho trạng thái đã gỡ, vì production không có sự kiện nào ở trạng thái đó để đọc.

Ảnh: `host/photos/DSCF6107.jpg`, `DSCF4212.jpg`, `DSCF2539.jpg` — ảnh sự kiện thật của banbe (bản nén ~170–220 KB), không phải ảnh minh hoạ.

## Tiền — đúng đơn vị

| Khách | Vé | Số tiền | Trạng thái |
| --- | --- | --- | --- |
| Linh | 2 | 760.000₫ | chờ xác nhận |
| Mai | 1 | 380.000₫ | xin hoàn, quá hạn 1 ngày (hỏi 26.11, hạn 27.11) |
| 5 chỗ đã xác nhận | 5 | 1.900.000₫ | đã xác nhận |

`check-hub.mjs` kiểm bằng số: tổng trước khi xác nhận là **1.900.000₫**, sau khi xác nhận đơn 760.000₫ là **2.660.000₫**; ô giá của bản nháp ghi `Lưu 450000 (đồng)` và stub ghi `450.000₫`; bước 4 có dòng `$12.50 lưu là 1250` + `giá lưu bằng cent`. Dòng USD trong panel nói rõ “thanh toán USD đang tắt”.

## Hành động phá huỷ — không vẽ như nút nhẹ

| Hành động | Chỗ | Hình thức | Chặn gì |
| --- | --- | --- | --- |
| Huỷ sự kiện | Tổng quan › Vùng nguy hiểm | nút **đặc** màu `--bb-alert`, cả thẻ có nền và viền đỏ nhạt, chữ nói hậu quả (7 khách, mở hoàn tiền, không tác dụng) | sheet đòi gõ `HUỶ` |
| Gỡ sự kiện | Admin, mỗi dòng | `hx-btn-danger-ghost`: viền đỏ, nền trong, **không** phải nút ink đặc | sheet đòi lý do ≥ 3 ký tự; dòng còn đặt chỗ thì nút bị thay bằng câu giải thích |
| Xoá vĩnh viễn | trong sheet gỡ | chỉ mở từ đó, không có lối tắt | chỉ sự kiện chưa từng có đặt chỗ |
| Từ chối một việc (đối chứng) | panel Việc | nút viền mảnh, không màu cảnh báo | — |

`check-hub.mjs` so từng nút `hx-btn-danger*` với nút nhẹ: không nút nào mang `hx-btn-ghost`, nền khác nền nút nhẹ, và không có nút phá huỷ nào thiếu class `danger`; nút huỷ ở Hub còn được đo cao ≥ 44 px.

## Liên kết sang cụm khác (đã kiểm là link sống)

Thanh 5 cụm trên mọi trang, mỗi mục trỏ tới file thật trong `docs/prototypes/day-01-baseline/`:

| Mục | Trỏ tới |
| --- | --- |
| Onboarding | `../onboarding/index.html` |
| Khám phá | `../discover/index.html` |
| Sự kiện | `../event/index.html` |
| Của tôi | `../me/index.html` |
| Host (đang mở) | `../host/index.html` |

Trong màn: rail và panel Hub có **“Trang sự kiện ↗”** → `../event/index.html` (fallback `https://www.banbe.app/event/bunchay` trong `data-app`). Link ra app thật (`https://www.banbe.app/...`) là link ngoài, không tính là link nội bộ gãy. `check-hub.mjs` đọc `index.html`, giải 7 href tương đối và kiểm cả 5 mục cụm trên đĩa.

## Frame và overview

- `frames/host-01-390.png` … `host-10-1440.png`: **40 frame**, đủ ma trận 10 bước × 4 khung, ảnh chụp thật của `index.html` ở đúng bề rộng (390×844, 834×1194, 1194×834, 1440×900).
- `frames/host-overview-1440.png`: **overview là một ảnh**, đúng như STANDARD §5 mục nộp (`<cụm>-overview-1440.png`), 4 khung cạnh nhau của bước 1. Không có trang `overview.html` riêng và STANDARD cũng không đòi.
- `frames/capture.md`: một mục host, bảng 41 dòng ghi file · bước · khung · URL · ngày, kèm lệnh tái lập.
- **Mâu thuẫn STANDARD ↔ mission:** STANDARD §5 cho phép chỉ chụp “3 bước quan trọng nhất”, mission đòi `frames/host-{bước}-{390,834,1194,1440}.png` cho mọi bước. Theo STANDARD khi mâu thuẫn, nhưng 3 bước chỉ là mức tối thiểu, nên bản nộp chụp đủ 10 bước (vượt cả hai) — không có mục nào bị bỏ.

## Điểm chạm ≥ 44 px (đo bằng script, không bằng mắt)

`check-hub.mjs` đo mọi `button`, `a`, `input`, `select`, `textarea`, `[role=button]` trong `.hx` ở **10 bước × 4 khung**, theo px bố cục (chia lại cho tỉ lệ `transform` của stage — đo rect thô sẽ ra 42,55 px cho một nút 50 px).

Đã sửa trong lượt này:

- Ô tick “Không đặt giờ kết thúc” (bước 3) trước đây là `input` 1×1 px ẩn: giờ `input` phủ cả hàng, điểm chạm đo được **52 px**.
- `.hx-mini` (nút nhỏ ở bảng tiền/admin) 40 → **44 px**.
- `.hx-btn-sm` và các nút trong ô thêm việc 42 → **44 px**.

Kết quả hiện tại: **0 điểm chạm dưới 44 px** trong toàn bộ 40 tổ hợp bước × khung.

Ghi chú ngoài phạm vi cụm: các nút của **vỏ stage dùng chung** (`shared/stage.css`: thanh 5 cụm, nút 390/834/1194/1440, Làm lại) cao **34 px**. Đó là file dùng chung của cả 5 cụm, không sửa trong mission này; nếu owner muốn ≥44 px thì sửa một lần ở `shared/stage.css`.

## Kiểm

`node docs/prototypes/day-01-baseline/host/check-hub.mjs` → **OK**, exit 0:

```
step 1: checked 4 frames … step 10: checked 4 frames
click-through 390×844: 10 steps clicked
click-through 834×1194: 10 steps clicked
click-through 1194×834: 10 steps clicked
click-through 1440×900: 10 steps clicked

notes (4):
  · frames: 41/41 PNG present (10 steps × 4 frames + overview)
  · links: 7 relative hrefs checked, 5 cluster entries resolved on disk
  · deep links: #b1…#b10 open their step
  · stage chrome (shared/stage.css, not this cluster): … 34px

OK: 10 steps × 4 frames, click-through, deep links, Làm lại, taps ≥44px, frame matrix, links, money in minor units, destructive apart.
```

Script kiểm:

- **A. 10 bước × 4 khung** (`?embed=1&step=N&capture=1`): không tràn ngang (`documentElement` và `.bb-screen`), đúng **một** section hiện, không ảnh hỏng, không lỗi console/pageerror, mọi điểm chạm ≥ 44 px, tiền đúng minor units, nút phá huỷ khác nút nhẹ.
- **B. Ma trận frame trên đĩa:** đủ 41 file, không tên lạ, không file < 8 KB.
- **C. Link:** 7 href tương đối giải được ra file thật; 5 mục thanh cụm trỏ đúng thư mục đang có.
- **D1. Bấm qua lại 10 bước ở từng khung** bằng điều khiển thật (dải bước → Gửi duyệt → Mở Hub → 4 tab → ⋯ → Quản trị → ‹), mỗi lần kiểm section hiện, hash `#bN`, không sheet nào còn mở; rồi **Back** của trình duyệt quay lại bước 10.
- **D2. Deep link** `#b1`…`#b10`.
- **D3. Giao dịch:** xác nhận thanh toán 760.000₫ → tổng 2.660.000₫, số chờ về 0; thêm việc trên dòng vào đúng hạng mục; nút gỡ bị khoá khi chưa có lý do; nút huỷ ở Hub đo cao và so màu; **Làm lại** xoá bản nháp (giá về 450000) và về `#b1`.

## Chưa kiểm

- Không chạy trên iOS; toàn bộ là bản web tĩnh.
- Bàn phím ảo trên điện thoại thật (có che ô nhập ở 390 hay không) chưa thử; chỉ kiểm được Tab/Enter/Esc trên Chromium.
- Chưa thử với host thật đăng nhập production: bản nháp dựng từ luật của `smartDefaults.js` áp lên dữ liệu `canhchua`, không phải bản ghi draft đọc từ Supabase (không có phiên host trong lúc làm).
- Luồng gửi duyệt dừng ở trạng thái “đã gửi” + toast, không gọi API.
- Mã mời trong thẻ Đội là mã mẫu (`banbe.app/join/BEP-13`), chưa đối chiếu bảng `project_invites`.
- Tương phản màu đo bằng mắt trên frame, chưa đo bằng công cụ; chưa chạy audit accessibility tự động.
- `prefers-reduced-motion` mới kiểm ở mức “trang chạy được khi bật reduce” (mọi lần audit đều chạy với `reducedMotion: reduce`), chưa xem riêng bản tĩnh từng màn.

## Nguồn

- Luma — *Creating an event* — https://help.luma.com/p/creating-an-event — đọc 2026-11-27. **Học:** tạo nhanh, xem trước ngay trong lúc điền; phần cấu hình sâu dời sang tab quản lý thay vì nhồi vào luồng tạo. **Giữ:** preview sống ở 1194/1440, dải bước cho phép nhảy tới đúng phần cần sửa. **Bỏ:** bắt đi hết tuần tự mới thấy kết quả, và bước xác nhận cuối kiểu “review everything” một trang dài.
- Linear — *Project overview* — https://linear.app/docs/project-overview — đọc 2026-11-27. **Học:** một trang tổng quan + sidebar chi tiết, mỗi vùng trả lời đúng một câu hỏi (“còn bao lâu”, “ai đang chờ ai”, “còn bao nhiêu”). **Giữ:** Hub Tổng quan ba số + ba dòng “Đang chờ bạn”, rail bên trái giữ vị trí. **Bỏ:** mật độ icon và màu trạng thái của Linear; banbe dùng chữ và một màu nhấn.
- Trong repo: `.claude/notes/76-event-project-hub.md` (12 pha, 5 switch, màn Money & door giữ kiểm tra owner/`user_id`) cùng `src/screens/EventProject.jsx`, `src/screens/CreateEvent.jsx`, `src/screens/AdminManageEvents.jsx`, `src/data/eventTypeProfiles.json`. **Giữ:** cấu trúc tab, hạng mục việc, luật gỡ của admin. **Bỏ:** đường rời Hub sang màn Xác minh khi xác nhận thanh toán.
