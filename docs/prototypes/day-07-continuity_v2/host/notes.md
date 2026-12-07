# Cụm 5/5 · Host — vai trên V3 · Ngày 5/8

## Ngày 6 · Thiết bị — 2026-12-05

Bản chạy ở `day-06-devices/host/`; **9 state vận hành giữ nguyên**.
Đo bằng `../tools/measure-devices.cjs` và `../tools/check-keyboard.cjs`.

| Khung | Bố cục thực tế | Kết quả đo |
| --- | --- | --- |
| 390×844 | một cột; panel `Ai đang chờ ai` / `Bước tiếp theo` gập xuống dưới; dock đáy | 0 tràn |
| 834×1194 | **hai cột**: nội dung + panel phải; dock đáy | 0 tràn, chữ không cắt |
| 1194×834 | rail mỏng bên trái + nội dung + panel phải; bảng tiền trong sheet | 0 tràn |
| 1440×900 | rail + nội dung + panel, nội dung dừng ở `max-width` | 0 tràn |
| Split 597×834 | **một cột**: panel xuống dưới; ba thẻ số vẫn đọc được, không cắt số | 0 tràn |

**Vỡ và sửa**

- Heading `Có phải khoản này không?` (và mọi `h1` focus bằng chương trình) bị viền đen ở 834/1194/1440.
  Lỗi do lớp ngày 6 tự gây: rule `[tabindex]:focus-visible` quá rộng. Đã loại `tabindex="-1"` và tắt outline
  cho heading; ring chỉ còn trên control thật.
- `Esc` trước đây không đóng xác nhận đang mở. Giờ `Esc` đóng `.st-confirm[data-confirm]`, trả focus về nút đã mở
  (hoặc `[data-sh-menu]` nếu nút không còn); đóng bằng nút cũng trả focus. `Enter` trên `⋯` mở menu, `Tab` đi vào menu.
- Split 597: bảng tiền/mã giao dịch dài xuống dòng trong thẻ, không đẩy trang ngang; thanh cuộn chỉ nằm trong
  vùng bảng nếu có. Ba thẻ `Từ khớp hôm nay / Cần bạn xem / Chờ đang giữ` giữ 3 cột vì vẫn đọc được;
  không có số bị cắt.
- Nút bàn phím tắt ở 1440; host không có ô nhập trực tiếp ngoài sheet nên kiểm bàn phím tập trung vào
  menu → xác nhận → `Esc`.

**Bàn phím**: `Tab` 9 điểm dừng ở 834, tất cả trong app; không có action chỉ hover (menu `⋯` mở bằng Enter/Space).

**Chưa kiểm**: kéo-thả trên iPad thật; bảng tiền với dữ liệu 100+ dòng (dữ liệu mẫu 2 dòng). Nguồn: Apple
Multitasking + Entering data + `day-05-roles_v3/host/notes.md`, xem `../research/sources-devices.md`.

Prototype nghiên cứu, không phải app thu nhỏ. Không sửa `src/`, `ios/`, migration; không deploy.
Bản trước: `../../day-04-motion/host/` — **chép nguyên thư mục** rồi thêm lớp vai. Chín state, URL,
câu chữ, tiền, type/spacing/icon, `screen.css`/`screen.js` giữ nguyên; phần mới nằm trong
`roles.css` + `roles.js` + vài chỗ trong `index.html`.

## 0. Quyết định & phạm vi

- **Giữ 9 state V3**: `#b1` Nháp · `#b2` Chờ duyệt · `#b3` Bị trả lại · `#b4` Huỷ & hoàn tiền ·
  `#b5` Đã gỡ · `#b6` Đội & quyền · `#b7` Trống · `#b8` Xác nhận tiền vào · `#b9` Hoàn tiền quá hạn.
  Không thêm/bớt state, không đổi `data-step`, không đổi hash `#b1…#b9`, không đổi grammar V3.
- **8 nút vai = 6 nhóm chính + 2 vai đội hẹp**: Khách · Thành viên · Host · Manager ·
  Finance & door · Banbe (6 nhóm), và Lane lead · Helper (2 vai hẹp). Mission liệt kê
  Manager/Finance/Lane lead/Helper/admin nên 8 nút mới phủ đủ 4 vai đội; câu “kiểm 6 vai” được hiểu là
  6 nhóm quyền, còn 2 vai hẹp chứng minh check-in khác nhau trong cùng một đội.
- **Không hỏi câu nào.** `decisions/day-05.json` không có trong repo (chỉ có `questions/day-05.json`);
  câu host-role “admin đặt ở đâu?” đã có trên Glance với 3 lựa chọn. Bản này chọn **Admin chỉ hiện khi
  role = admin** (tab Admin riêng, không chen vào tab thường), đúng tinh thần lựa chọn “hidden”, và
  không hỏi lại vì không đổi bố cục V3. Nếu owner chốt “rail” hay “settings” thì đây là chỗ duy nhất
  phải đổi: `ROLE_ORDER`/`tabsCard()` trong `roles.js`.
- **Vì sao thêm dải vai**: V3 “một nav” ẩn `.sh-rail`/`.sh-dock` trong cụm host. Nếu chỉ đổi dữ liệu
  bên trong, người xem không biết mình đang là ai. Dải `.rb` nằm **trong `.st-scroll`**, ngay trên
  tiêu đề state, thấy ngay khi mở state và không thay nav V3. Dải nói bằng **chữ + trạng thái** (“Bạn thấy gì”,
  “Màn …”, “Tab 6/6”, “Tiền xem + xác nhận”, “Cổng Bếp”, “Huỷ sự kiện cổ”) chứ không chỉ đổi màu.
- **Không thêm màn, không đổi khung**; chỉ thêm một khối trong luồng đọc và các thẻ quyền
  (tab card, money & door, admin) ở nơi V3 đã có chỗ. Ngoại lệ duy nhất: #b6 chuyển một cột ở 834
  để bảng 7 cột không bị bóp (xem §7).

## 1. Chín state V3 (giữ nguyên)

| # | State | Màn V3 | Vai làm gì được ở đây | Frame |
| --- | --- | --- | --- | --- |
| 1 | Nháp | Tạo sự kiện | Host sửa/gửi; team đọc + cổng lý do; khách/member lá chắn | `host-01-*` |
| 2 | Chờ duyệt | Event Project Hub | Host chờ; Banbe duyệt/trả lại; team đọc + cổng | — |
| 3 | Bị trả lại | Event Project Hub | Host sửa ảnh/gửi lại; team/Banbe đọc lý do | — |
| 4 | Huỷ & hoàn tiền | Money & door | Host/Finance thấy tiền; Manager/Lane/Helper/Banbe cổng lý do | — |
| 5 | Đã gỡ | Admin | Banbe khôi phục/xoá; Host xin xem lại; team đọc | — |
| 6 | Đội & quyền | Event Project Hub | 6 tab; bảng 19 việc × 5 vai + cột Banbe để so | `host-06-*` |
| 7 | Trống | Event Project Hub | Manager/Host thêm việc; Lane/Helper đọc việc của mình | — |
| 8 | Xác nhận tiền vào | Money & door | Host/Finance khớp 760.000₫; Lane quét Bếp; vai khác cổng | `host-08-*` |
| 9 | Hoàn tiền quá hạn | Money & door | Host/Finance xử lý 380.000₫; vai khác cổng | `host-09-*` |

Mở thẳng: `index.html#b1` … `index.html#b9`; ảnh chụp dùng `?embed=1&step=N&capture=1`.
`?step` không có `embed=1` bị bỏ qua, đúng thiết kế V3.

## 2. Lớp vai: một dải, một menu, hai đường vào

- **Đổi vai**: bấm `Đổi vai` → chọn vai. **2 bấm**; state không đổi.
  Menu có 8 mục, nhóm “Cá nhân / ngoài dự án” (Khách, Thành viên), “Đội dự án” (Manager, Finance,
  Lane lead, Helper), “Nền tảng” (Banbe). Ở 390 mô tả vai chỉ hiện cho vai đang chọn để 8 mục vừa
  menu tối đa 460 px; ở ≥560 hiện đủ mô tả.
- **Deep link**: `?role=guest|member|host|manager|finance|lane|helper|admin` (aid cho capture/QA).
  Không có query thì đọc `sessionStorage` key `bb:host:role`; mặc định `host`.
- **Làm lại**: 1 bấm, xoá `bb:host:role` + `bb:host:doorA`, bỏ `?role=`, về **Host #b1**. Đã đo:
  `role=host`, `hash=#b1`, `search=''`, `store=null`, band Host.
- **Menu**: `Esc` đóng; scroll ngoài menu đóng; cuộn trong menu không đóng; `Esc` trả focus về nút mở.
  Lớp vai không dùng `position: fixed`; menu là `absolute` trong `.bb-screen` (đã grep `roles.css`/`roles.js`).
- **Không đổi state khi đổi vai**: `applyRole()` chỉ đọc `visibleStep()` và vẽ lại; `bbScreen.render`
  được bọc để vai đi theo state, không gọi render ngược.
- **Giữ nguyên** `screen.css`, `screen.js` (9 state, tiền, refund, admin V3). `index.html` chỉ đổi
  title/crumb/hint, thêm `roles.css` sau `v2.css`, `roles.js` sau `screen.js`, và `<nav data-role-switch>`.

## 3. Bảng quyền (8 vai)

“Chưa cấp” = Host chưa bật capability trong **fixture này**, không phải vai đó bị cấm vĩnh viễn:
`projectRoleMatrix.js` dòng 24–25 ghi Manager/Lane/Helper là **grant** cho tiền và check-in;
Finance giữ cả hai (`memberCaps`, `projectPermissions.js` 54–58). Cột Banbe chỉ để so, không phải vai dự án.

| Vai | Tạo sự kiện | 6 tab Hub | Đội | Tiền | Cổng | Admin |
| --- | --- | --- | --- | --- | --- | --- |
| Khách | không (lá chắn) | 0/6 | không | không | không | không |
| Thành viên (Minh) | không thuộc dự án; tạo event riêng qua Hosting | 0/6 | không | không | không | không |
| Host (Nhà Chung) | sửa + gửi | 6/6 | mời + đổi vai | xem + xác nhận | quét 5 vé | không |
| Manager (Linh) | chỉ đọc bản nháp | 6/6 đọc | mời Lane/Helper | chưa cấp | chưa cấp | không |
| Finance & door (Huy) | không | 6/6 | đọc, không mời | xem + xác nhận (demo) | quét 5 vé | không |
| Lane lead (Mai) | không | 6/6, tiền khoá | đọc | không | quét **2 vé Bếp** | không |
| Helper (Trang) | không | 6/6, tiền khoá | đọc | không | thấy danh sách, **chưa được quét** | không |
| Banbe (admin) | không | 0/6 (không phải thành viên) | tab Admin riêng | không có màn tiền host | không quét | duyệt / gỡ / khôi phục / xoá |

Hai điều bảng này **không** nói:
- Manager/Lane/Helper có thể được Host cấp `caps.money`/`caps.checkin`; bản này cố ý để Manager và
  Helper “chưa cấp” để khác vai nhìn thấy được. Lane có `checkin` Bếp, không có tiền.
- Finance chỉ thấy tiền khi switch uỷ quyền bật + grant còn hạn. Demo bật; production theo note 76
  (migration 212–215) đang TẮT, nên đây là **màn đề xuất có nhãn**, không phải trạng thái production.

## 4. Tiền & check-in

### Tiền

| Chỗ | Dữ liệu | Đơn vị / cách tính |
| --- | --- | --- |
| #b4 | 5 vé × 380.000₫ = **1.900.000₫**; 3 khoản A 760.000₫ (2 vé), B 380.000₫ (1), C 760.000₫ (2) | VND, `price_vnd = 380000` là **minor units**; `bbMoney(380000,'vnd') = 380.000₫` |
| #b8 | khoản vào **760.000₫**, Khách D · 2 vé, giữ đến 12:58 | VND; không đổi sang USD |
| #b9 | khoản quá hạn **380.000₫**, claim E | VND |
| kiểm đơn vị | `bbMoney(2500,'usd') = $25.00`; `bbMoney(0,'vnd') = 0₫` | USD minor units; VND 0 |
| giờ | `18:30 – 21:00`, Thứ Bảy 28.11.2026 | `Asia/Ho_Chi_Minh` (context capture), không theo giờ máy |

`price_vnd` **không** bị chia 100 trong prototype; chỉ đổi hiển thị. USD có màn hình nhưng **paid USD
booking đang tắt theo quyết định owner** (note 60), nên `$25.00` chỉ là kiểm định dạng, không phải
tuyên bố bán vé USD.

### Check-in

| Vai | Thấy gì | Quét được | Sau khi quét |
| --- | --- | --- | --- |
| Host | 3 khách / 5 vé (A 2 Bếp, B 1 Sân, C 2 Sân) | 5 vé | 5/5 |
| Finance | như Host | 5 vé | 5/5 |
| Lane lead | chỉ A · 2 vé Bếp | 2 vé Bếp | 2/2; vé Sân vẫn 3/5 với Host |
| Helper | thấy danh sách, nút “Nhờ Host cấp quyền quét” | không | không đổi |
| Manager | thấy danh sách + lý do chưa cấp | không | không đổi |
| Banbe | không có danh sách khách; cổng thuộc host | không | không đổi |
| Khách/Thành viên | lá chắn, không lộ tên khách | không | không đổi |

Nút quét của Lane chỉ chuyển vé Bếp; bộ đếm là **vé**, không phải hàng khách (A có 2 vé). Đây là chỗ
V3 chưa có: app chỉ có `checkin` theo capability, không có `laneId` trong `canProject('checkin')`
(`projectPermissions.js` 124–125), nên **lane-scoped door là đề xuất**, ghi rõ trong mục 8.

## 5. Khác quyền nhìn thấy được, không nút chết

- **Cổng lý do** (`.rg`) xuất hiện thay vì nút bị chặn: tạo/gửi (#b1), nhắc/rút/huỷ (#b2),
  sửa/gửi lại (#b3), xin xem lại (#b5), thêm việc (#b7), tiền (#b4/#b8/#b9), cổng (#b8).
  Mỗi cổng có: việc bị chặn, vì sao, vai nào làm được; nhiều cổng có thêm hành động thay thế
  (“Nhờ Host cấp quyền”, “Mở Quản lý sự kiện”, “Nhờ Host làm”), cổng không có thì nói rõ ai làm được.
  Không cổng nào chỉ có màu.
- **Lá chắn** cho khách/member: ẩn toàn bộ `.st-head` + `.st-cols` của state, thay bằng một thẻ nói rõ
  “không thuộc dự án”, không hiện tiền/tên khách/địa chỉ/ảnh nháp. Bản cuối đã bỏ dòng
  “Host thấy ở state này: 3 khoản hoàn…” vì nó làm lộ dữ liệu host; chỉ còn “Màn này: Money & door”,
  “Vai của bạn: Khách · 0/6 tab”, “Dữ liệu tiền/khách: Không hiển thị”.
- **Không vẽ nút phá huỷ như nút nhẹ**: `.st-btn-danger` trong `.v2-host` có viền `--bb-alert`,
  chữ đậm 700, nền 10% alert; trong hộp xác nhận, nút đã đủ điều kiện chuyển **nền đỏ đặc**.
  “Huỷ sự kiện…” ở #b2 và “Xoá vĩnh viễn…” ở #b5 là loại này. Nút xoá bị khoá khi sự kiện đã có
  đặt chỗ, kèm câu “Nút xoá bị khoá vì sự kiện đã từng có đặt chỗ…”; không có nút nhẹ nào mở được
  hành động phá huỷ.
- **Phá huỷ chỉ Host/Banbe**: Manager/Finance/Lane/Helper không thấy nút huỷ sự kiện hay xoá vĩnh viễn;
  họ thấy cổng lý do. Banbe xoá được chỉ khi `purgeable` (chưa từng có đặt chỗ), đúng điều kiện
  `AdminManageEvents.jsx` 51–54.

## 6. Số bấm trước / sau (đo thật)

Cách đo: Playwright Chromium, 1440×900, `reducedMotion: reduce`, **state đã mở sẵn**; mỗi click chuột
là 1; không tính cú bấm chọn state trên thanh stage. “Trước” = day-04 host (chưa có lớp vai);
“sau” = day-05. Đổi vai tính 2 (mở menu + chọn); deep link `?role=` tính 0.

| Việc | Trước (day-04) | Sau (day-05) | Ghi chú |
| --- | --- | --- | --- |
| Host xác nhận 760.000₫ ở #b8 | 1 | **1** | lớp vai không thêm bấm cho Host |
| Host quét 5 vé ở #b8 | 1 | **1** | — |
| Đổi Host → Manager | không có | **2** | 0 nếu mở `?role=manager` |
| Manager thấy lý do tiền ở #b8 | không có | **2** | menu + chọn; cổng hiện ngay |
| Finance xác nhận tiền ở #b8 | không có | **3** | menu + chọn + xác nhận |
| Lane quét 2 vé Bếp ở #b8 | không có | **3** | menu + chọn + quét |
| Banbe duyệt ở #b2 | không có | **3** | menu + chọn + duyệt |
| Banbe xem bảng #b6 | không có | **2** | menu + chọn |
| Làm lại | — | **1** | về Host #b1, xoá role/doorA/query |

Đo được bằng script (không chép tay): `host-b8 clicks=1`, `finance-b8=3`, `manager-b8=2`,
`lane-b8=3`, `admin-b2=3`, `admin-b6=2`. Kết quả sau click được kiểm luôn: toast “Đã khớp 760.000₫…”,
“Đã check-in Khách A · 2 vé hạng mục Bếp.”, “Đã duyệt Bữa Chay Sân Gạch…”, bộ đếm `2/2` / `3/5`.

## 7. Bốn khung

| Khung | Dải vai | Thân |
| --- | --- | --- |
| 390×844 | một cột; menu 8 vai cao 460, mô tả chỉ ở vai đang chọn | một cột; dock che đáy như V3, cuộn được |
| 834×1194 | dải 1 hàng: danh tính + facts + 2 nút; menu 330 px bên phải | #b6 chuyển **một cột** để bảng 7 cột đủ rộng (trước đó bảng bị bóp 470 px và chữ “Manager/Finance” dính) |
| 1194×834 | dải 1 hàng, cột đọc 1110 | #b6 hai cột, bảng 690 px; 7 cột vẫn đọc được |
| 1440×900 | cột đọc 1240, dải 1176 | #b6 bảng 764 px; không kéo card |

Lớp vai không thêm `@media (min-width)` cho màn hình; dùng `@container screen` (V3 đã có). Lớp vai
không thêm `100vh`/`position: fixed`. Ảnh 4 khung ở `frames/host-01|06|08|09-*.png` + `host-overview-1440.png`.

## 8. Chỗ app chưa có / khác code (phải nói rõ)

1. **Khách/thành viên không có đường vào Project Hub**: `project.read` chỉ đúng khi `inProject`
   (`projectPermissions.js` 80); app không có lá chắn. Lá chắn trong bản này là **đề xuất**, không
   phải màn đang chạy.
2. **Lane-scoped check-in chưa có**: `checkin` là `org || delegate(caps.checkin)` (dòng 124–125),
   không nhận `laneId`. App chỉ hiện **tên khách** ở cổng uỷ quyền (`ProjectMoney.jsx` 105), chưa
   chia hạng mục. Lane Bếp 2/2 là **đề xuất** để chứng minh khác quyền; production phải thêm lane
   vào RPC/kiểm tra trước khi làm thật.
3. **Manager “chưa cấp” là fixture**: `projectRoleMatrix` 24–25 cho Manager/Lane/Helper **grant** tiền
   và cổng. Không có nghĩa Manager bị cấm; Host cấp thì thấy. Bản này giữ Manager không grant để
   khác vai rõ.
4. **Finance chỉ thấy tiền khi uỷ quyền bật**: `money.*` cần `project_delegate_payments` + grant
   (124–128); hoàn tiền mặc định `refund.approve` chỉ `org` (137–138). Migration 212–215 đã áp dụng
   nhưng các switch đang TẮT (note 76); màn Finance có nhãn “UỶ QUYỀN BẬT (demo)”.
5. **Banbe không phải thành viên dự án**: `project.read` không cho admin; `AdminManageEvents.jsx`
   chỉ remove/restore/purge (10–12, 51–54), không có màn “admin trong Hub”. Tab Admin + cột Banbe
   trong bảng là **đề xuất**; quyền duyệt/gỡ thật nằm ở Manage events.
6. **Host “Xin Banbe xem lại” chưa có trong app**: note 54 nói host được báo nhưng không tự khôi phục;
   nút này là **đề xuất** cho state #b5, không phải luồng đã chạy.
7. **Tạo sự kiện là việc của Host**: `CreateEvent.jsx` mở ở bước Host (dòng 364); không có màn tạo
   cho team. Team chỉ đọc bản nháp + cổng lý do; “tạo event riêng” của member đi qua Hosting.
8. **Bảng V3 có 19 hàng × 5 vai**, không có Banbe: cột Banbe được thêm để so và ghi rõ “không phải
   vai dự án”. `projectRoleMatrix.js` 24–26 là nguồn cho tiền/cổng/huỷ.
9. **USD**: paid booking USD đang tắt (note 60); `$25.00` chỉ là kiểm định dạng. Không tuyên bố bán vé USD.
10. **`decisions/day-05.json` không tồn tại**; đã dùng `questions/day-05.json` + lựa chọn “admin chỉ
    hiện với admin”. Không có câu hỏi nào được hỏi trong lượt này.

## 9. Nguồn

### Ngoài 1 — Stripe · User roles (đọc 2026-12-02)

- URL: https://docs.stripe.com/get-started/account/teams/roles
- Học: role là **tập quyền cụ thể**, không phải nhãn màu; Administrator gần chủ tài khoản nhưng vẫn bị
  chặn vài việc (không xoá bank mặc định, không đổi owner); Analyst/Support có quyền hẹp hơn.
- Giữ: tên vai + một câu quyền ngay cạnh tên; quyền tiền/duyệt tách khỏi quyền đọc; câu “không có
  quyền X” thay vì ẩn nút im lặng.
- Bỏ: mật độ bảng quyền kiểu dashboard Stripe; không copy màu/nhãn.

### Ngoài 2 — Eventbrite · Manage roles and permissions (đọc 2026-12-02)

- URL: https://www.eventbrite.com/help/en-us/articles/509534/how-to-manage-roles-and-permissions
- Học: có role **Check-in attendees** chỉ quét cổng, dùng một login, và **không được gán thêm quyền
  khác**; check-in là việc hẹp, tách khỏi admin; có thể giới hạn thông tin người đó thấy.
- Giữ: Lane lead/Helper là vai cổng hẹp, chỉ thấy vé của mình; Banbe tách khỏi đội; nút quét chỉ hiện
  khi có `checkin`.
- Bỏ: mô hình “Admin áp toàn organization” của Eventbrite; banbe cần admin theo sự kiện/nền tảng và
  không lẫn với Host.

### Trong — code đang chạy (đọc 2026-12-02)

- `src/lib/projectPermissions.js` 20–58, 70–138: `PROJECT_ROLES`, `INVITABLE_ROLES`, `memberCaps`,
  `canProject`; hai định nghĩa Host (`organizerAccount` vs `projectIsHost`) và các switch uỷ quyền.
- `src/lib/projectRoleMatrix.js` 24–26: 19 hàng, tiền/check-in là `grant` cho Manager/Lane/Helper,
  Finance `yes`; huỷ sự kiện/payout chỉ Host.
- `src/screens/EventProject.jsx` 54–68: 6 tab (5 hiện), `canAddTask` cần hạng mục và `task.manage`;
  `src/components/project/ProjectMoney.jsx` 16–18 (Lock khi không có quyền), 103–105 (cổng chỉ tên).
- `src/screens/AdminManageEvents.jsx` 10–12, 51–54: remove cần lý do + chặn khi còn tiền; restore;
  purge chỉ khi chưa từng có booking.
- `src/screens/CreateEvent.jsx` 279–283, 364: form theo `event_type_profiles`, luôn mở bước Host;
  `src/data/eventTypeProfiles.json` cho “Supper club” các field `photos`, `included` (Thực đơn) và
  `dietary`; cổng ảnh 3–8 là luật của V3 (migration 109), không phải profile. Dùng để giữ nhịp 4 bước
  và câu “3 ảnh” trong #b1, không dựng lại toàn bộ form.

## 10. Đã kiểm / chưa kiểm

**Đã kiểm**
- `node check-roles.mjs`: **348/348** kiểm đạt — 8 vai × 9 state; band/menu; state không đổi khi đổi
  vai; guest/member không lộ dữ liệu; Host/Finance thấy tiền; Manager/Lane/Helper/Banbe có cổng lý do;
  Lane 2/2 Bếp; Helper không quét; admin duyệt/khôi phục/xoá; bảng 7 cột; `bbMoney` VND/USD; nút phá
  huỷ đậm; `Làm lại`.
- Probe Playwright **147 trang**: 8 vai × 9 state @390 + 5 vai × 5 state @834/1194/1440; **0 lỗi
  console/pageerror**, **0 tràn ngang**, band luôn nằm trong khung.
- `Làm lại`: role host, `#b1`, không còn `?role`, `bb:host:role`/`doorA` đã xoá.
- Back trình duyệt: `#b6` → Back → `#b1`, vai Manager giữ nguyên; deep link `#bN` mở đúng state.
- Ảnh: **16 frame** = 4 state (#b1 cho overview, #b6, #b8, #b9) × 4 khung + overview + 8 ảnh vai ở 390;
  xem bằng mắt các ảnh guest/member/finance/lane/helper/admin và 834/1194/1440.
- Liên kết cụm: các link V3 `../event/index.html` (trang sự kiện) và `../me/index.html#b2`
  (vé của tôi ở #b5) vẫn sống trong `day-05-roles`; đã kiểm bằng server tĩnh.

**Chưa kiểm**
- Không chạy trên app thật/iOS/Android; không kiểm screen reader, toàn bộ đường Tab, bàn phím ảo.
- Không kiểm Safari 16.2 thật; lớp vai không thêm API mới ngoài `@container` đã có ở V3.
- Không kiểm dark mode (V3 host là light), không kiểm 560–833 px trung gian (chỉ 4 khung chuẩn).
- Không kiểm production/migration/deploy; không dùng dữ liệu production mới.
- Chưa có `roles.md` chung 5 cụm (file cấp ngày); bảng đầy đủ nằm trong notes này.

## 11. Dữ liệu thật dùng trong bản

- `bunchay` — **Bữa Chay Sân Gạch**, Supper club · Quận 10, T7 **28.11.2026**, 18:30–21:00,
  380.000₫/vé, 10 chỗ (V3/day-04).
- `saxsang-0` — **Sài Gòn Xanh · buổi 0**, sự kiện đã gỡ, chưa từng có đặt chỗ (dùng cho purge).
- Claim `RF-K7Q2BC` (A, 760.000₫), `RF-P3M8BC` (B, 380.000₫), `RF-H2D9BC` (C, 760.000₫), `E` (380.000₫).
- Người: Nhà Chung (Host), Linh (Manager), Huy (Finance & door), Mai (Lane lead · Bếp),
  Trang (Helper), Minh (member), Banbe (admin). Đây là fixture prototype, không phải tài khoản production.

## 12. Nộp

- `index.html` + `roles.css` + `roles.js` + `screen.css` + `screen.js` (V3 giữ nguyên).
- `notes.md` (file này).
- `../frames/host-01-390|834|1194|1440.png`, `host-06-*`, `host-08-*`, `host-09-*`;
  `host-overview-1440.png`;
  `host-role-{guest,member,host,manager,finance,lane,helper,admin}-390.png`.
- `../frames/capture.md` — URL, bước, khung, ngày; thêm bảng 8 ảnh vai.

## 13. Liên kết cụm khác

- `../event/index.html#b1` — “Xem trang như khách” / “Xem trước trang sự kiện” / “Mở trang sự kiện”
  (V3 #b2, #b3, #b5, #b7). Đây là link sống sang cụm Event.
- `../me/index.html#b2` — “Xem vé của tôi” ở #b5 (khi không phải khách). Link sống sang cụm Me.
- Không thêm link 404; cụm Host trong thanh 5 cụm tự trỏ `aria-current`.

## 2026-12-03 · review UI/UX

- Dải vai dùng chung: bold vai (`Host`, `Manager`, `Finance`, `Admin`), tên người ở header và `aria-label` avatar; bỏ nhãn `Finance & door`/`Banbe` để cùng tên vai với 4 cụm.
- Câu quyền rút còn 2 dòng; band 198 px ở 390 (có 4 chip) và 96 px ở 1440. `esc` helper đã có, không còn page error.
- `check-roles.mjs` 348/348 trên server Node 4180; đã đổi `LABEL.finance`/`LABEL.admin`.

## 2026-12-06 · Ngày 7 — Nối liền

- **Cửa vào:** Sự kiện (menu/role panel, đúng `?event=bunchay`), Của tôi "Tạo sự kiện", Khám phá dock, Onboarding host.
- **Cửa ra:** Sự kiện `#b1`/`#b11`, Của tôi `#b2`, Khám phá `#b1`.
- **Mang theo:** `?event=` giữ tên buổi; dải "Đang mở từ Sự kiện" ở mỗi `.st-scroll`, có `#b6` (đội), `#b8` (tiền) và "Trang sự kiện"; `from/fb`.
- **Đã sửa:** menu sự kiện `#b6` (trước `#b1`); Finance `#b8` (trước `#b2`); nhãn "Tiền & cửa"/"Hub của buổi"; surface trong `roles.js` đổi "Event Project Hub"/"Money & door" → "Hub của buổi"/"Tiền & cửa".
- **Hụt chấp nhận:** Host là 9 state vòng đời, không có state "Hub" riêng; `#b6` ("Ai làm được gì") là bề mặt gần hub nhất, nên link "Mở Hub" trỏ `#b6`. `?event=` chỉ mang một buổi.
- **Kiểm:** ma trận 9 state × 390/1440; luồng `host-handoff` trong checker.

## v2 (2026-12-07)

Changes (from `research/review-host.md` and `research/grill-v2.md`):
- Dev strings out of the phone: all "Lấy từ code" `.st-src` lines, `PHOTO_COUNT_INVALID`, migration numbers, `<code>` ids, the b8 "Nguồn: projectRoleMatrix.js dòng 17-18 · memberCaps" line and `organizerAccount` (source stays here: b8 role card read `projectRoleMatrix.js` lines 17-18 and `memberCaps`), the ĐỀ XUẤT note in b5, and the in-phone "1/9" counter and progress underline (`.sh-count`, `.sh-prog` hidden; the stage caption owns the counter).
- Role band: the in-phone `.rb-band` stays hidden by shared CSS unless `html[data-roles-band]`; "Xem như" role switching lives in the stage caption only.
- Mascot: `data-nonla-quiet` is toggled by `render()` on the visible section only for b4, b8, b9 (shared `nonla.js` uses `querySelector`, which ignores `hidden`, so a static attribute would silence every state). b7 has `data-nonla-moment="focus" md` with a say line.
- One primary CTA per state, always in the first screen: sticky `.st-sticky` above the dock (b1 Gửi banbe duyệt, b2 Nhắc lại as the safe primary with "Rút lại để sửa" demoted to a text link, b3 Đi tới ô ảnh, b4/b9 "Chuyển Nđ cho Khách" generated by `paintPayCta()` and hidden once paid, b5 Xin banbe xem lại + "trả lời trong 2 ngày làm việc", b7 Thêm việc đầu tiên). b8: Đúng/Không phải directly under the h1, stats next, role explainer card appended at the end.
- b4 shorter (2642 -> 1888 px at 390): headline uses plain "đ" (the ₫ glyph carries its own bar and read as an underline), table kept, one "Việc của bạn" card (claim A), B and C plus history folded into `<details>`, the 3-step ladder hidden in b4, shorter row labels, clay "Áp dụng lúc này" tag on the refund-rule row that applies.
- b1: create-strip trimmed, checklist rows are tappable with a chevron and a right-aligned "thiếu 1". b6: tab chips renamed (Ngày diễn ra, Thảo luận, Công việc) and "6/6 tab mở" is now "Bạn thấy mọi thứ"; role pills 44 px. Meta line is two nowrap facts. b8 stat cards aligned (labels Đã khớp / Cần xem / Chỗ giữ đến, "khoản" under the count).
- Contrast: all muted text uses solid #4d463c at >= 12 px (no opacity), pills darkened (#94422b); checked with an automated pass over every state at 390 and 1440 (remaining flags are tinted-card false positives and a disabled button).
- Word list: banbe lowercase, "Bàn làm việc", "Khám phá", "Tiền & cửa", "Cửa", huỷ, Host (no "Chủ sự kiện"), in-app links use the forward arrow instead of the external one. Bottom padding 152 px under 1100 so the dock never covers the last row; 1440 brand block separated from the title.

Skipped:
- "Gợi ý" hint 44 px: already a 44 px hit area through `.nl-hint::after` in shared `nonla.css`; not mine to change.
- Dock label "Home" and the "Của tôi" crumb: `shared/dock.js`, outside this folder.
- Collapsing the host role bar to a chip (P0 #3): the band is hidden by default now, so not needed.
- Stepper rendering of the b9 ladder and the single card family restyle (P2 #19, #22): the ladder still reads as steps; card kinds left as they are to avoid regressions.
- Residual jargon in the role-gate copy of `roles.js` (migration/cap names in non-Host role explanations) was only swept for the word list, not rewritten.
- Mascot at 1440 in the right margin: shared geometry.
