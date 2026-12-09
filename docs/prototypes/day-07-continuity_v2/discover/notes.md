# Khám phá · Ngày 5/8 — cùng bảy state V3, tám vai nhìn thấy được

## Ngày 6 · Thiết bị — 2026-12-05

Bản chạy ở `day-06-devices/discover/`; **7 state giữ nguyên**, không thêm state cho bản đồ.
Đo bằng `../tools/measure-devices.cjs` và `../tools/check-keyboard.cjs`.

| Khung | Bố cục thực tế | Kết quả đo |
| --- | --- | --- |
| 390×844 | một cột; rail thẻ đầu trang cố ý hớt thẻ thứ ba để mời vuốt | 0 tràn ngang, 0 lỗi |
| 834×1194 | header + feed một cột rộng; bản đồ `#b5` là map + sheet, không phải panel | 0 tràn |
| 1194×834 | map + panel danh sách; bubble và số dòng khớp nhau | 0 tràn |
| 1440×900 | nội dung dừng ở `max-width`, map lấp phần còn lại | 0 tràn |
| Split 597×834 | **compact**: map + sheet; search và filter nằm trong sheet, không mở panel thứ hai | 0 tràn |

**Vỡ và sửa**

- Nút ảnh `.hbtn.hbtn-photo` 40×40 → **44×44**. Chip và ô khu vực đã đủ 44 sau lớp sửa.
- `.ec-pill` trong thẻ trống vẫn **40 px** vì nó là pill trang trí trên ảnh; đã có `::after` cao 44 px
  làm vùng bấm, ghi ở `devices.md`. Không phóng to pill vì sẽ đè minh hoạ thẻ.
- `Enter` trong ô tìm giờ focus **kết quả đầu tiên** thay vì không làm gì; `Esc` từ danh sách kết quả
  trả về Home (bước 1) và đặt focus lại **nút mở Search**. Cả hai đều có trong harness.
- Không thêm nút “Search here” giả ở map Split; số trên bubble vẫn là số dòng thật của list.

**Bàn phím**: không có action nào chỉ hover; `Tab` đi qua chip, thẻ, nút map, search; ring hiện rõ trên
ảnh. Ô tìm ở 390/Split/834 không bị bàn phím che.

**Chưa kiểm**: xoay iPad thật khi map đang mở; pinch/zoom bản đồ trong Split. Nguồn: Apple Split views +
Material window size classes + `day-05-roles_v3/discover/notes.md`, xem `../research/sources-devices.md`.

Prototype, không phải sản phẩm. Không sửa `src/`, `ios/`, migration; không deploy.
Bản trước: `docs/prototypes/day-04-motion/discover/`. Bản này chép nguyên thư mục
Ngày 4, giữ nguyên bảy state, URL, chữ, ảnh, icon, dock, dữ liệu và nhịp; chỉ thêm
**lớp vai** và ba thứ đi kèm: dải vai, bảng quyền, cổng chặn có lý do.

## 0. Quyết định & phạm vi

- `docs/prototypes/decisions/day-05.json` **không có trên đĩa** (chỉ có day-01…day-04).
  Vì vậy cụm lấy nền từ bản Ngày 4 đã chốt, không dựng lại từ V1/V2. Câu hỏi
  `dis-role` trên Glance chưa có câu trả lời; mission đã nói rõ phải giữ guest
  `#b1`, saved `#b6`, host `#b7` trong cùng một Home, nên **không hỏi thêm**.
- Không đổi bố cục để “làm mới”. Bảy chip state, thứ tự, URL `#b1`…`#b7`, grammar
  V3 và dải state giữ nguyên. Bảng quyền là **help sheet** mở trên state hiện tại,
  không phải state thứ tám.
- Bộ chuyển vai nằm trên **caption của stage**, ngoài bốn khung được chụp. Trong
  màn, mỗi view có một dải chữ nêu vai; Map có chip vai riêng. Vì vậy khác quyền
  nhìn thấy được ngay cả trong ảnh nộp, không cần nhìn stage.
- `?role=` là công cụ duyệt bài để chụp cùng một state ở nhiều vai; `#bN` vẫn là
  deep link công khai duy nhất. Đổi vai không đổi state.

## 1. Giữ gì, thêm gì

### Giữ nguyên

- **7 state V3**: Home khách, Tối nay trống, Duyệt Gò Vấp, Tìm “jazz”, Map Gò Vấp,
  Home thành viên đã lưu, Home host. Đúng thứ tự và đúng nhãn.
- Toàn bộ dữ liệu 9 bản ghi, đồng hồ cố định, cách tính Tối nay/Cuối tuần, giờ
  theo `Asia/Ho_Chi_Minh`, bong bóng = số dòng list, empty state có lối ra, không
  có “Search here” giả.
- Bố cục 390 / 834 / 1194 / 1440, dock 5 cụm, pager, type strip, map sheet, nhịp
  Ngày 4 và bản tĩnh `prefers-reduced-motion`.

### Thêm

1. **Dải vai** ở đầu mỗi view, bằng chữ: `Vai · Khách`, `Vai · Manager`… kèm một
   câu quyền của vai và nút **Bảng quyền**. Đây là chỗ đầu tiên đọc được “ai đang
   xem”, không dựa vào màu.
2. **Dải host / đội / admin** thay cho banner khách khi vai đổi:
   - Host: “Bạn tổ chức · Nhà Chung · 7 buổi đang mở trong tuần này · 2 buổi hôm nay”.
   - Manager / Finance / Lane lead / Helper: “Bạn là &lt;vai&gt; · Nhà Chung”, việc
     được làm và việc không được làm, link mở Project Hub / Money & door / đội.
   - Admin: “9 bản ghi toàn hệ thống · 4 remove đang chặn (…)” và link quản lý.
3. **Nhãn trên hàng**: `Bạn tổ chức` (host), `Đội · Manager`… (team), `Admin`
   (admin). Hàng của host/team không còn tim; admin vẫn thấy tim như tài khoản
   cá nhân nhưng có thêm hành động remove trong sheet.
4. **Bảng quyền 5 việc × 8 vai** (xem §2), mở từ dải vai hoặc chip vai trên Map.
5. **Cổng chặn có lý do** cho lưu, giữ chỗ và sửa của đội (xem §6).
6. **Admin remove** có điều kiện, lý do bắt buộc, thông báo và Hoàn tác (xem §5).
7. **Link cụm khác** có địa chỉ app thật để rơi về khi cụm đích chưa có, kèm nhãn
   `app thật`; không để 404 (xem §9).

## 2. Bảng quyền — xem, lưu, mua, sửa, remove

Đây là bảng đang hiện trong sheet **Bảng quyền**; mỗi vai có một dòng. `Có*` là
có điều kiện, đọc câu ngay dưới bảng.

| Vai | Xem | Lưu | Mua | Sửa | Remove |
| --- | --- | --- | --- | --- | --- |
| Khách | Có | Không | Không | Không | Không |
| Thành viên | Có | Có | Có | Không | Không |
| Host | Có | Có* | Có | Có* | Không |
| Manager | Có | Có | Có | Có* | Không |
| Finance | Có | Có | Có | Có* | Không |
| Lane lead | Có | Có | Có | Có* | Không |
| Helper | Có | Có | Có | Không | Không |
| Admin | Có | Có | Có | Có | Có ĐK |

- **Có*** của Host: chỉ bảy buổi mình tổ chức; không tự lưu buổi mình tổ chức.
  Host huỷ buổi (có hoàn tiền), không remove.
- **Có*** của Manager: việc đội, mô tả đội và lời mời; giá, nội dung và thời gian
  của buổi do host.
- **Có*** của Finance: xác nhận tiền vào, hoàn tiền và cửa vào; không sửa nội dung.
- **Có*** của Lane lead: check-in lane của mình trong ngày diễn ra; không sửa giá
  hay nội dung.
- **Có*** của Helper: chỉ xem và check-in khi được Lane lead giao; không sửa gì.
- **Có ĐK** của Admin: remove khi không còn vé đang giữ, vé đã bán, hoàn tiền mở
  hoặc tranh chấp mở; cần lý do; remove thật ghi lịch sử và báo host.

Bảng nói rõ **đây là lớp hiển thị của prototype**; app thật kiểm tra quyền ở
server (RLS/RPC), ẩn nút không phải là bảo vệ. Bảng không đổi dải state; mở/đóng
bằng X, nút Đóng, Esc hoặc bấm nền, và trở về đúng state đang xem.

Ở 390, mở sheet là thấy trọn **5 việc × 8 vai** ngay, không phải cuộn tới ma
trận: card 68–844, `.perm-now` 201–477, bảng 519–810, `scrollTop` 0. Đo lại ở cả
bốn khung khi mở sheet:

| Khung | Card (đỉnh–đáy) | Bảng (đỉnh–đáy) | 5 việc | 8 vai |
| --- | --- | --- | --- | --- |
| 390×844 | 68–844 | 519–810 | đủ | đủ |
| 834×1194 | 139–1055 | 527–818 | đủ | đủ |
| 1194×834 | 50–784 | 438–729 | đủ | đủ |
| 1440×900 | 54–846 | 442–733 | đủ | đủ |

Ở 390 và 1194, phần ghi chú điều kiện nằm dưới bảng và còn phải cuộn; bảng 5×8
thì trọn trong khung. Đây là chủ ý: bảng là thứ cần đọc trước, ghi chú là phụ.

## 3. Bảy state V3 (không đổi)

Lens mặc định: 1–2 Khách, 3–6 Thành viên, 7 Host. Ảnh tương ứng
`day-05-roles/frames/discover-0{1..7}-{390,834,1194,1440}.png` (đường dẫn tính từ `docs/prototypes/`).

| # | URL | Màn · vai mặc định | Dữ liệu tạo trạng thái | Lối ra |
| --- | --- | --- | --- | --- |
| 1 | `#b1` | Home · Khách | 9 buổi; `fanci` hết chỗ, `bandai` đã huỷ 5 giờ trước; banner khách; tab Tất cả | Đăng nhập; mở sheet; lưu/giữ chỗ → cổng nói lý do; mọi card vẫn xem được |
| 2 | `#b2` | Home · Tối nay · Thảo Điền · Khách | 0 buổi tối nay tại đây; 1 buổi tối nay toàn thành phố (`bunchay`); 1 buổi cuối tuần tại đây (`saxsang`) | Xem cuối tuần ở Thảo Điền (1); xem tối nay toàn thành phố (1); về bảng tin |
| 3 | `#b3` | Duyệt · Gò Vấp · Thành viên | 0 buổi trong tuần; Gò Vấp là khu vực thật, 0 bản ghi | Xem tất cả 9 buổi; chọn loại; mở bản đồ; về bảng tin |
| 4 | `#b4` | Tìm “jazz” · Thành viên | 0 kết quả; không bản ghi nào khớp `jazz` | Xoá từ khoá; 5 loại thật; về bảng tin |
| 5 | `#b5` | Bản đồ · Gò Vấp · Thành viên | 0 pin, 0 kết quả; sheet nói rõ Gò Vấp trống và đưa 3 buổi **Gần nhất** ở khu vực khác | Bỏ lọc khu vực → 5 pin / 8 dòng; về bảng tin |
| 6 | `#b6` | Home · Thành viên · đã lưu | 2 buổi đã lưu: `bunchay`, `saxsang`; các buổi khác bình thường | Bỏ lưu tại tim; mở Lịch của bạn; mở chi tiết |
| 7 | `#b7` | Home · Host | 7 buổi của `org_a96236c5` (“Nhà Chung”); 2 buổi hôm nay (`chophien`, `bunchay`) | Mở cụm Host; mở chi tiết; về bảng tin |

Đổi vai trong cùng bước được; chip state giữ nguyên bước. Bảy chip chỉ nằm trên
stage duyệt bài, không nằm trong ảnh nộp (`?capture=1`).

## 4. Khác quyền nhìn thấy được bằng chữ/trạng thái

| Việc nhìn | Khách | Thành viên | Host | Đội dự án | Admin |
| --- | --- | --- | --- | --- | --- |
| Dải đầu màn | “Khách · chỉ xem · lưu và giữ chỗ cần tài khoản” | “Thành viên · xem, lưu, giữ chỗ · sửa chỉ khi là host” | “Host · xem, sửa buổi mình · không tự lưu buổi mình” | “Bạn là Manager/Finance/Lane lead/Helper …” | “Admin · xem tất cả · remove có điều kiện” |
| Số hàng trong Home | 9; ở state Đã lưu thì thấy cổng, không thấy hàng | 9 (2 nếu đang ở state Đã lưu) | 7 | 7 | 9 |
| Tim trên hàng | Có, bấm mở cổng đăng nhập | Có, lưu tại chỗ | Không trên buổi mình | Không trên buổi dự án | Có |
| Nhãn hàng | — | — | `Bạn tổ chức` | `Đội · Manager`… | `Admin` |
| Hành động trong sheet | `Đăng nhập để giữ chỗ` | `Lưu` / `Giữ chỗ` | `Quản lý buổi` | `Sửa buổi` mở cổng giải thích; link Project Hub / Money & door | `Remove buổi` + `Quản lý sự kiện` |
| Map | Chip “Khách chỉ xem” | Chip “Thành viên lưu được” | Chip “Host 7 buổi” | Chip “Manager đội dự án”… | Chip “Admin 9 bản ghi” |

Không có khác biệt nào chỉ dựa vào màu: mỗi dải có nhãn chữ, mỗi hành động bị
chặn có câu giải thích, mỗi vai có một dòng trong bảng quyền. Riêng state Đã lưu
(`#b6`): thành viên thấy 2 hàng đã lưu; khách thấy cổng “Danh sách đã lưu cần
tài khoản”, không thấy dữ liệu của thành viên.

## 5. Admin remove — điều kiện, lý do, Hoàn tác

- Vào từ sheet của một bản ghi khi vai là Admin: **Remove buổi**.
- Sheet kiểm tra ba thứ trước khi cho bấm: vé đang giữ/đã bán, hoàn tiền đang mở,
  tranh chấp đang mở. Nếu có chặn, nút vẫn bấm được nhưng **không xoá**; lỗi nói
  rõ lý do và cách gỡ.
- `bunchay` là ca bị chặn thật trong prototype: **“1 vé đang giữ đến 12:30”**.
  `fanci` bị chặn vì hết chỗ; `bandai` vì đã huỷ và hoàn tiền có thể còn mở.
- `phimcu` là ca đủ điều kiện **trong prototype** vì bộ dữ liệu này không có
  booking nào cho nó. Chọn lý do (Trùng lặp / Host yêu cầu / Vi phạm chính sách)
  rồi remove: hàng biến khỏi danh sách, dải admin còn 8 bản ghi, thông báo
  “Đã remove Phim Cũ, Ảnh Mới · Host yêu cầu” hiện ở đầu màn với **Hoàn tác**.
  Hoàn tác trả lại 9 bản ghi.
- Đây là **mô phỏng prototype**, không phải quy tắc thật. App thật chặn ở server
  khi còn booking/refund/dispute, ghi lý do, báo host và giữ lịch sử; không có
  chuyện client chỉ ẩn hàng. Ghi rõ để người review không tưởng đã nối backend.
- Sau khi remove, màn được đưa về đầu để thông báo + Hoàn tác nằm trong tầm nhìn,
  kể cả khi thao tác từ một hàng đã cuộn xuống.

## 6. Cổng chặn — không nút nào dẫn tới hành động bị chặn mà không nói vì sao

| Nút | Vai | Khi bấm | Câu nói lý do |
| --- | --- | --- | --- |
| Tim trên hàng/card | Khách | Không lưu | “Đăng nhập để lưu” · “Danh sách đã lưu đi theo tài khoản…” · “Bạn vẫn xem được Home, Duyệt, Tìm và Bản đồ khi chưa đăng nhập.” |
| Mở state Đã lưu `#b6` | Khách | Không thấy 2 hàng của thành viên | “Danh sách đã lưu cần tài khoản.” + Đăng nhập + Về bảng tin |
| `Giữ chỗ` trong sheet | Khách | Không giữ | “Đăng nhập để giữ chỗ” · cần tài khoản để giữ 30 phút và nhận vé QR. |
| `Sửa buổi` trong sheet | Manager / Finance / Lane lead / Helper | Không sửa | “Sửa buổi này cần quyền host” + đúng việc vai được làm + link Project Hub / Money & door / đội. |
| `Remove buổi` | Admin | Chỉ xoá khi đủ điều kiện | Trước khi bấm đã hiện “Chưa remove được: 1 vé đang giữ đến 12:30”; bấm vẫn bị chặn và hiện lỗi. |
| `Remove buổi` thiếu lý do | Admin | Không xoá | “Chọn lý do trước khi remove…” |

Mọi cổng đều có đường thoát: Đóng, Để sau, Đăng nhập, hoặc mở cụm đích. Không
có nút nào chỉ quay về im lặng.

## 7. Dữ liệu thật & nghĩa ba tab (không đổi từ Ngày 4)

Đồng hồ cố định **12:00 ICT, thứ Bảy 28.11.2026**. Bảy dòng production đọc ngày
**2026-11-27**, đều `status='live'`, `visibility='public'`, organizer
`org_a96236c5`; hai dòng catalogue đọc từ `src/data/events.js` (`STATUS`).

| id | Tên | Bắt đầu (ICT) | Kết thúc | Khu vực | Loại | Giá | Nguồn / trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `chophien` | Chợ Phiên Sân Thượng | T7 28.11 · 16:00 | kết thúc mở | Quận 1 | Pop-up | Miễn phí | production · live |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11 · 18:30 | 21:00 | Quận 10 | Supper club | 380.000₫ | production · live |
| `saxsang` | Sax Buổi Sáng | CN 29.11 · 10:00 | 12:00 | Thảo Điền | Nhạc | 150.000₫ | production · live |
| `tranhtoi` | Trăng Tối Acoustic | T2 30.11 · 20:00 | 22:30 | Quận 1 | Nhạc | 220.000₫ | production · live |
| `gomxanh` | Gốm Xanh Biên Hoà | T3 01.12 · 18:00 | 21:00 | Quận 1 | Phòng tranh | 120.000₫ | production · live |
| `phimcu` | Phim Cũ, Ảnh Mới | T4 02.12 · 17:00 | 21:00 | Quận 5 | Phòng tranh | 90.000₫ | production · live |
| `maydo` | Một Buổi May Đo | T5 03.12 · 15:00 | 18:00 | Bình Thạnh | Thời trang | 650.000₫ | production · live |
| `fanci` | Fanci: Đêm Thử Đồ | CN 29.11 · 19:00 | kết thúc mở | Quận 1 | Thời trang | 500.000₫ | catalogue · live + `soldOut` |
| `bandai` | Bàn Dài №4 | T2 30.11 · 19:00 | kết thúc mở | Thảo Điền | Supper club | 1.200.000₫ | catalogue · `cancelled`, `cancelledHoursAgo: 5` |

`tranhtoi` mang cờ `dispute` **chỉ trong prototype** để có bằng chứng cho điều kiện
“tranh chấp mở”; dữ liệu app thật không có tranh chấp nào ở bản ghi này.

- **Đếm tab**: Dành cho bạn **9**, Tối nay **1** (`bunchay`; `chophien` 16:00
  đã trước cửa sổ 17:00), Cuối tuần **4** (`chophien`, `bunchay`, `saxsang`, `fanci`).
- **Cửa sổ**: Tối nay = 17:00 hôm nay đến 04:00 mai; Cuối tuần = T6 17:00 đến
  T2 00:00; Dành cho bạn = toàn bộ tuần đang mở. Một predicate cho cả số đếm và list.
- **Khu vực**: Quận 1 4 · Quận 10 1 · Thảo Điền 2 · Quận 5 1 · Bình Thạnh 1 ·
  Gò Vấp **0**. Tổng 9.
- **Loại**: Supper club 2 · Nhạc 2 · Phòng tranh 2 · Thời trang 2 · Pop-up 1.
- **Bản đồ**: bỏ `bandai` (cancelled) → **8 dòng live**, 5 khu vực, pin 4 · 1 · 1 ·
  1 · 1; tổng bong bóng 8 = đúng số dòng. `fanci` vẫn trong 8 vì live + soldOut.
- **Giờ theo tz địa điểm**: mọi giờ đi qua `Intl.DateTimeFormat` với
  `Asia/Ho_Chi_Minh`; không cộng tay offset, không dùng giờ máy.
- **Không “Search here”**: nút duy nhất trong sheet map trống là **Bỏ lọc khu
  vực**, đưa về cùng tập dữ liệu; không có nút tìm lại theo khung nhìn giả.

## 8. Nguồn

Hai nguồn ngoài của discover (đã dùng ở Ngày 4, giữ nguyên nguyên tắc) và hai
nguồn ngoài về mô hình vai cho lớp Ngày 5. Không copy pixel, không dán màn app khác.

| Nguồn | URL | Đọc | Học được | Áp vào đâu | Không lấy |
| --- | --- | --- | --- | --- | --- |
| **Luma Discover** | <https://lu.ma/discover> | 2026-11-29 | Discovery là dòng chảy ngày/khu vực; tab rõ nghĩa; card đủ giờ/địa điểm/giá; empty state nói thẳng và giữ lối ra | Thứ tự band → tab → card → ngày; tab Tối nay/Cuối tuần; empty state có việc để làm | Logo/màu/chữ; “featured” giả |
| **Airbnb** | <https://www.airbnb.com/> | 2026-11-29 | Map và list là cùng một tập kết quả; bong bóng đếm được; sheet thay vì chuyển trang | Map 5 pin/8 dòng, tổng bong bóng 8; sheet sự kiện; không “Search here” | Widget đặt chỗ, giá/đêm, bản đồ nền |
| **Linear — Members and roles** | <https://linear.app/docs/members-roles> | 2026-12-02 | Vai workspace ít nhưng rõ (Admin/Member/Guest); quyền được viết thành việc làm được, không bằng màu | Tám vai của prototype, mỗi vai một dòng quyền và một câu “việc gì” | Không copy mô hình trả phí; không thêm custom role |
| **GitHub — Repository roles** | <https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/repository-roles-for-an-organization> | 2026-12-02 | Thang Read → Triage → Write → Maintain → Admin; quyền phá huỷ chỉ ở Admin; mỗi mức là một tập việc | Tách `Sửa` khỏi `Remove`; remove chỉ Admin + điều kiện; team chỉ sửa phần việc của mình | Không copy tên role hay bảng quyền của GitHub |
| **Trong nhà — V3 / Ngày 4** | `docs/prototypes/day-04-motion/discover/` | 2026-12-02 | Vỏ, bảy state, panel Home, dock, dữ liệu, URL, nhịp | Toàn bộ baseline | Không sửa file Ngày 4; không copy thêm pixel từ V1/V2 |
| **Trong nhà — archive** | `docs/prototypes/archive/banbe-home-v3.2-standalone.html`, `archive/map-options-v5.html` | 2026-11-29 | Nhịp band Home và sheet map đã thử | Đối chiếu cảm giác nhanh/chậm, cách sheet nằm trên dock | Không copy pixel, không hồi sinh option đã bỏ |
| **Trong nhà — note khách/đội** | `.claude/notes/48-ux-psychology-friction-pass.md`, `.claude/notes/76-event-project-hub.md`, `.claude/notes/54-admin-event-removal.md` | 2026-12-02 | Khách chỉ đọc Home/Map/Event; team có Manager/Finance/Lane lead/Helper; admin remove có điều kiện, lý do, lịch sử | Câu gate khách, bốn vai đội, điều kiện remove | Không nối backend, không giả lập quyền server |

Nguồn code chỉ đọc: `src/screens/Home.jsx`, `src/screens/Browse.jsx`,
`src/screens/MapExplore.jsx`, `src/components/home/HomeShellV5.jsx` (đối chiếu tên
trạng thái/dữ liệu; không sửa file nào).

## 9. Đã kiểm (2026-12-02, trên bản đang nộp)

- **`check-states.mjs` → 466/466 kiểm tra đạt.** Bảy state × bốn khung: đúng một
  màn, không lỗi console/pageerror, không phản hồi ≥400, không tràn ngang, đủ 7
  chip, dock 5 cụm, CTA/empty state đúng, deep link `#bN` đúng.
  - Hai kỳ vọng của bản Ngày 4 đã chỉnh cho đúng bố cục mới, không phải nới lỏng
    hành vi: ngưỡng hysteresis đổi từ 50px sang 100px vì dải vai cao 61px đẩy
    thanh tìm xuống (fold sau 117px, unfold dưới 93px); phép kiểm chip map tìm
    chip “Cuối tuần” thay vì lấy chip đầu, vì chip đầu giờ là chip vai.
- **`check-roles.mjs` → 317/317 kiểm tra đạt.** Tám vai × bốn khung: dải vai gọi
  đúng tên, đủ 7 chip state, 8 nút vai, không tràn ngang, không lỗi console;
  khách vẫn xem đủ Home/Duyệt/Tìm/Bản đồ **ở cả bốn khung** (dải vai hoặc chip
  vai map đều nói “Khách”, không mở lớp chặn, không tràn); gate lưu và gate giữ
  chỗ nói lý do; member lưu tại chỗ; host/team 7 hàng, không tim, nhãn đúng; bảng
  quyền 5 dòng việc + 8 dòng vai + 5 cột, **trọn trong khung ở cả bốn width**;
  admin remove bị chặn vì vé, remove được `phimcu`, Hoàn tác trả 9 hàng; khách ở
  `#b6` thấy cổng thay vì hàng đã lưu; map của host/Manager cùng 7 buổi như Home
  (5 pin), không lẫn bản ghi ngoài dự án; mọi link cụm khác có địa chỉ app thật;
  bấm link cụm thiếu mở app thật (không pop-up bị chặn, không 404); ít nhất một
  link cụm sống trong repo (onboarding); dải host có chữ **`Host #b1`**.
- **`check-parity.mjs` → 28/28 state × khung trùng cấu trúc day-04.** So `.view`,
  tab, số pcard/rrow/daygroup/tile/chip/pin, map stage/sheet, empty state và 7
  chip state; cả bốn khung 390/834/1194/1440 × bảy state đều khớp. Đây là kiểm
  cấu trúc, không so pixel; lớp vai được phép thêm chữ và nút.
- **`node --check screen.js`** — pass; `node --check` cho ba script kiểm cũng pass.
- **Ảnh**: 55 PNG trong `day-05-roles/frames/` = **28 frame** (7 bước × 4 khung)
  + **12 ảnh khách** `discover-guest-{browse,search,map}-{390,834,1194,1440}`
  + **12 ảnh bằng chứng** (`x1` gate lưu, `x2` bảng quyền 1440, `x3` bảng quyền
  390, `x4` remove bị chặn, `x5` remove xong + Hoàn tác, `x6` dải Manager,
  `x7` bộ chuyển vai trên stage, `x8` gate giữ chỗ, `x9` gate sửa của team,
  `x10` remove thiếu lý do, `x11` remove bị chặn vì hoàn tiền, `x12` remove bị
  chặn vì tranh chấp) + **2 ảnh bảng quyền** 834/1194 + **1 overview**. 28 frame đúng 390×844 · 834×1194 ·
  1194×834 · 1440×900; overview thực tế 1392×745 (stage co lại). Ảnh `x3` mới
  thay ảnh cũ bị cắt dòng “Xem”; ảnh cũ đã xoá.
- **`frames/capture.md`**: mục `## discover — Ngày 5 · 2026-12-02` với 55 dòng
  ảnh, nối sau mục onboarding; các mục của cụm khác giữ nguyên. Bản sao nhật ký
  riêng ở `discover/capture-discover.md` cũng có đủ 55 dòng.
- Đã xem bằng mắt: Home khách 390/1440, state 02 khách 390/1440, state 06 thành
  viên 390/1440, Map Gò Vấp khách 390/1194, Duyệt khách 1440, Tìm khách 834,
  Host 390 (link `Host #b1`), bảng quyền 390/834/1194/1440, gate lưu, gate giữ
  chỗ, gate sửa của Manager, remove bị chặn vì vé, remove thiếu lý do, remove bị
  chặn vì hoàn tiền, remove bị chặn vì tranh chấp, remove xong + Hoàn tác, dải Manager (`Host #b6`), overview.
  Bảng quyền 390 đọc trọn 5 dòng Xem/Lưu/Mua/Sửa/Remove và 8 dòng vai; dòng
  “Xem” không còn bị cắt. Ảnh remove xong đã sửa một lỗi thật: sau remove từ
  hàng đã cuộn, màn không về đầu nên thông báo/Hoàn tác nằm ngoài tầm nhìn;
  `paint` `keepScroll:false` giờ đặt `scrollTop = 0`.
- **Link cụm**: `onboarding` trả 200; `event`, `me`, `host` chưa có file trong
  `day-05-roles/` nên thanh 5 cụm hiện badge **`app thật`** ngay cạnh ba link đó.
  Khi bấm, link thử file rồi mở app thật ở cùng tab (không dùng `window.open` sau
  một fetch vì bị chặn pop-up); trang không gọi HEAD lúc tải nên không có 404
  trong console. Đây là fallback có chủ đích của STANDARD, không phải link chết.
- **Không sửa nguồn app**: `git status --porcelain -- src ios supabase migrations`
  rỗng. Không deploy, không commit.

Lệnh tái lập:

```bash
# một static server bất kỳ trỏ docs/prototypes, ví dụ:
python3 -m http.server 4202 --bind 127.0.0.1 --directory docs/prototypes
BASE=http://127.0.0.1:4202/day-05-roles/discover/index.html \
  node docs/prototypes/day-05-roles/discover/check-states.mjs
BASE=http://127.0.0.1:4202/day-05-roles/discover/index.html \
  node docs/prototypes/day-05-roles/discover/check-roles.mjs
BASE=http://127.0.0.1:4202 \
  node docs/prototypes/day-05-roles/discover/check-parity.mjs
node docs/prototypes/day-05-roles/discover/capture-discover.mjs \
  --url http://127.0.0.1:4202
# sau khi chụp, nối mục discover vào frames/capture.md (giữ mục onboarding, không lặp):
grep -q '^## discover — Ngày 5' docs/prototypes/day-05-roles/frames/capture.md || \
  awk '/^## discover — Ngày 5/{f=1} f' \
    docs/prototypes/day-05-roles/discover/capture-discover.md \
    >> docs/prototypes/day-05-roles/frames/capture.md
```

## 10. Chưa kiểm

- Safari/iOS thật, Firefox; mới chạy Chromium headless. Chưa kiểm `color-mix()`
  trên Safari 16.2, dù bản Ngày 4 đã dùng cùng token.
- iPhone/iPad thật, cảm giác chạm, pinch thật, trackpad; chưa quay video 60fps.
- VoiceOver/screen reader, bàn phím ảo, zoom trình duyệt 200%, font size lớn.
  Đã dùng Tab/Enter/Esc ở màn chính nhưng chưa kiểm toàn bộ focus order của
  bảng quyền và sheet remove.
- Bảng quyền 5×8 đã trọn trong khung ở cả bốn width, không phải cuộn để thấy
  dòng đầu. Ở 390 và 1194, phần ghi chú điều kiện dưới bảng còn phải cuộn; ở 834
  và 1440 ghi chú hiện đủ. Chưa kiểm bàn phím cuộn trong sheet.
- Nội dung bên trong `event`, `me`, `host`, `onboarding` do các cụm khác phụ
  trách; lượt này chỉ kiểm link và fallback, không đánh giá nội dung của họ.
- Chưa kiểm mạng chậm/offline; ảnh và font tải qua HTTP tĩnh cục bộ.
- Chưa kiểm quyền server thật; bảng quyền và remove chỉ là lớp prototype.

## 11. Tệp nộp

Đường dẫn tính từ `docs/prototypes/`; các mẫu `{}`, `..` và `*` là glob.

| Tệp | Trạng thái trên đĩa (2026-12-02) |
| --- | --- |
| `day-05-roles/discover/index.html` | title/crumb Ngày 5; 7 chip; 8 nút vai trên stage; link cụm có fallback |
| `day-05-roles/discover/screen.css` | V3 + dải vai, dải host/đội/admin, bảng quyền, remove, responsive |
| `day-05-roles/discover/screen.js` | V3 + `ROLES`/`CAPS`/`MATRIX`/`CAP_DETAIL`, gate, remove, vai, fallback link |
| `day-05-roles/discover/check-states.mjs` | 466 assertion state/layout, đã chỉnh 2 kỳ vọng theo dải vai |
| `day-05-roles/discover/check-roles.mjs` | 317 assertion vai/gate/bảng quyền/remove/link, gồm 4 width |
| `day-05-roles/discover/check-parity.mjs` | 28 phép so cấu trúc 7 state × 4 khung với day-04 |
| `day-05-roles/discover/capture-discover.mjs` | tái lập 28 frame + 12 ảnh khách + 12 bằng chứng + 2 permissions + overview; ghi `capture-discover.md` và nối mục vào `frames/capture.md` |
| `day-05-roles/discover/photos/` | 10 tệp: 7 ảnh event thật, wordmark, 2 map |
| `day-05-roles/frames/discover-0{1..7}-{390,834,1194,1440}.png` | 28 frame, đúng bốn kích thước |
| `day-05-roles/frames/discover-guest-*-{390,834,1194,1440}.png` | 12 ảnh khách vẫn xem Duyệt/Tìm/Bản đồ |
| `day-05-roles/frames/discover-x{1..12}-*.png` + `day-05-roles/frames/discover-permissions-{834,1194}.png` | 14 ảnh bằng chứng lớp vai, bảng quyền, gate, remove |
| `day-05-roles/frames/discover-overview-1440.png` | overview 1392×745 |
| `day-05-roles/discover/capture-discover.md` | 55 dòng, mỗi ảnh discover một dòng |
| `day-05-roles/frames/capture.md` | 69 dòng onboarding + 55 dòng discover, không trùng mục |
| `day-05-roles/discover/notes.md` | tệp này |

Các mẫu `{…}`, `..` và `*` ở bảng trên là glob, không phải tên tệp literal;
danh sách 55 tệp cụ thể nằm trong `frames/capture.md` và
`discover/capture-discover.md`.

Không có migration, không có thay đổi `src/`/`ios/`, không deploy.

## 2026-12-03 · review UI/UX

- Dải vai dùng chung `../shared/roleband.css`; câu vai viết lại bỏ chuỗi `·` và từ `remove`/`check-in`, dùng `quét cổng`.
- Dải team/admin không lặp tên vai nữa: dòng đầu là `Dự án Nhà Chung` / `Quản trị banbe`; bỏ sọc 3 px. `Hoàn tác` thành pill 44 px thay link gạch chân.
- Check `check-roles.mjs` đổi bài "cụm thiếu → app thật" thành "link event mở prototype" vì cả 5 cụm đã có; chạy 4180: **315/315**.
- Đo 390: band 62 px (Finance dài 2 dòng), không tràn; xem `../research/hermes-bot-review.md`.

## 2026-12-06 · Ngày 7 — Nối liền

- **Cửa vào:** onboarding reveal/bỏ qua; dock từ Của tôi/Host; "Đổi gu" quay lại.
- **Cửa ra:** Sự kiện (card/sheet/search), Của tôi `#b2`/`#b4`/`#b7`, Host `#b1`, Onboarding `#b2`.
- **Mang theo:** `event=`, `from/fb`; `tab/type/area/query` khi Map→list; `types` khi For You.
- **Đã sửa:** `TASTE` thay ba chỗ `INTERESTS.includes`; `evHref()` mang `event/from/fb`; `data-open-map="keep"`; Map→Home giữ lọc; dải "Dành cho bạn · từ 3 câu trả lời" + "Đổi gu"; nhãn "Mở Hub của buổi"/"Mở Tiền & cửa" thay "Project Hub"/"Money & door".
- **Ghi chú:** card của khách mở thẳng vé `#b9` (baseline day 4), không phải detail; Back nhìn thấy được ở vé là `[data-v23-back]`, không phải `[data-head-back]` của header.
- **Hụt chấp nhận:** không có state detail riêng cho khách; không thêm state.
- **Kiểm:** ma trận 7 state × 390/1440; luồng `evt-back` + `dis-next` trong checker.

## v2 (2026-12-07)

Changes (screen.js, screen.css, index.html, shared/dock.js; nothing outside `discover/`):
- P0: removed the leaked `#b1` / `Host #b5` strings from the host, team and admin strips; the role is no longer a map chip (map chips are now only time, query, type, area); b1 at 390 shows the first hero card whole (guest banner is one 44 px card line, the date kicker above the rail is gone); cancelled events leave every feed (only the admin audit lists them), sold-out events form a last, dimmed "Hết chỗ" group with the real cover desaturated (Fanci reuses the fashion cover, since the catalogue row has none); map with 0 pins draws the nearest area's pin dimmed plus a dot for the empty area, sheet CTA "Xem N buổi ở <khu>" (nearest by distance: Bình Thạnh for Gò Vấp).
- P1: counts agree with the heading (empty area hides the type chips, CTA says "Xem 8 buổi ở nơi khác", header pill "Gò Vấp / 0 buổi" no longer truncates, host header counts 7); fade mask + 56 px bottom padding on the scroller so no line is cut at the dock; one date format "T7 28.11" (rows, headings, chips); same tab order for every role (first tab "Tất cả" for a guest, "Dành cho bạn" otherwise); feed heading "Sắp diễn ra" ("Gần bạn" only meant distance); rows keep price next to the title (right column: heart, price; free in accent; 3-column grid at 1100+, columns from 340 px); own events show the area and a "Của bạn"/"Của đội" badge on the thumbnail; b6 shows "Đã lưu · 2" as the first section with filled hearts, then the rest of the feed.
- Moments (md): b2, b4 and the empty map sheet (b5); b3 keeps the line-art (one moment max per screen, grill rule). b4 now has "Xoá từ khoá" as the primary, type chips directly under the message, and three near matches (jazz -> Nhạc).
- P2: stronger hero scrim and text shadow, type rail right-edge fade, sans sheet heading with count ("0 buổi ở Gò Vấp"), calmer basemap, 12 px floor in header pills, `--muted` darkened to #5f584c, "(1)" counts rewritten as words.
- Word list: Home -> Khám phá (stage button, STEPS captions, dock label, banner), Hub -> Bàn làm việc, "Bảng tin" -> Khám phá, "Bạn tổ chức" -> "Bạn là host" / "Của bạn".
- Checked with Playwright at 390 and 1440, #b1-#b7, default, `?role=member`, `?role=host`: no console errors, no horizontal overflow, no `#bN` text in the phone.

Skipped, with reasons:
- P1-6 stage chrome at a real 390 viewport and P1-11 corner mascot placement: both live in `../shared/` (stage.css, nonla.css), out of scope here. The mascot already steps away when a moment is visible.
- P1-10 "Back from Lịch returns to the same scroll": needs a change in the `me` cluster.
- P2-19 full radius unification in `shared/v2.css`: only the guest banner was brought to the card radius; thumbnails and tiles keep 14-16 px.
- P2-25 type chip carried to the map: `openMap` already copies the type and the map draws a type chip; not re-tested, no change made.
- The 1440 empty-state moment is centered in a left-aligned 560 px column (cosmetic).

### v2 · journeys
- P0-1: with `?types=a,b` the Dành cho bạn tab (also for a guest) puts matching `ev.type` first in the pager and in the list (own "Khớp gu của bạn" block, then "Các buổi khác"), each match carries a "Khớp gu" label. `?foryou=1` alone ranks nothing. No params, no change.
- Taste strip is now rendered by discover (`data-cont-taste`, so the shared injector skips it) and says "theo 1 câu trả lời": only the types travel in the URL.
- P0-4: the non-link "Giữ chỗ trên trang sự kiện" is a real link to `../event/index.html?event=<id>#b1`.
- P1-7 / P2-6: header subtitle is computed ("7 buổi đang mở · 1 hết chỗ · …"); the area chip counts open events only; host/team "7 buổi" text now comes from `OWN_N`, "8 buổi" from `OPEN_N`.

## 2026-12-08 · linh vật lấp ló + bảng cài đặt nhanh

- 1194 và Tài khoản 1440: trợ lý góc chỉ nhô 38 px trên mép dưới (`data-mode="peek-edge"`), `--nl-cover: 46`
  giữ hàng cuối bên trong tờ giấy nên chip lọc cuối hàng không còn bị che. Sửa ở `../shared/nonla.js` +
  `../shared/nonla.css`.
- **Bỏ hẳn `--nl-tip`.** Bubble không kéo giãn đáy giấy ở bất kỳ cụm nào: mở gợi ý không đẩy chữ, không loé
  dải màu, không nhảy scroll. Nó chỉ lách lên trên thanh/footer dính đáy để không che nút chính. `shared/nonla.js`
  (`placeBubble`) + bỏ `+ var(--nl-tip)` ở `discover/screen.css`, `event/screen.css`, `host/screen.css`,
  `me/screen.css`, `onboarding/screen.css`.
- Nút bánh răng trên band: mở bottom sheet **Cài đặt nhanh** thay vì link sang Của tôi #b7 — tài khoản
  (đổi theo vai), Lịch / Đã lưu / Hộp thư, rồi "Mở cài đặt đầy đủ"; X, scrim, Esc đóng; trợ lý góc lui khi mở.
  `discover/index.html`, `discover/screen.js`, `discover/screen.css`.
- Kiểm: Playwright 390/597/834/1194/1440 × 9 bước onboarding + 7/11/9/9 state các cụm: mở bubble không
  đặt `--nl-tip`, không đổi scroll/footer; ảnh dải đáy không có vệt desk; frame-diff 390/1194/1440 chỉ đổi
  đúng vùng bubble. Click tự động ở 597/1194 dưới tải nhanh thỉnh thoảng bị nuốt (mở lại từng trang thì được)
  — flake của harness, không phải UI. Checker `PASS · 589 pass · 0 fail · 102 state loads`.
