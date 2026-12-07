# Ngày 5/8 · Cụm 4/5 · Của tôi — cùng 9 state, tám danh tính (bản gốc day-05-roles)

## Ngày 6 · Thiết bị — 2026-12-05

Bản chạy ở `day-06-devices/me/`; **9 state giữ nguyên**.
Đo bằng `../tools/measure-devices.cjs` và `../tools/check-keyboard.cjs`.

| Khung | Bố cục thực tế | Kết quả đo |
| --- | --- | --- |
| 390×844 | một cột; dock đáy; composer chat nằm trên dock | 0 tràn |
| 834×1194 | **hai cột**: lịch tháng 320 + tờ đang đọc; dải 7 ngày 39×56 | 0 tràn |
| 1194×834 | rail mỏng bên trái + tháng + tờ đang đọc + cột `Tuần này` bên phải | 0 tràn |
| 1440×900 | bốn vùng như 1194, rộng hơn; nội dung không kéo dài dòng | 0 tràn |
| Split 597×834 | **một cột**: danh sách → chi tiết, Back về đúng dòng | 0 tràn |

**Vỡ và sửa**

- `.me-pill` ở header bị lớp premium `.v2-me .me-bar-end .me-pill` ép còn **36 px**, `.me-link` trong aside còn **40 px**.
  Đã thêm selector ba lớp trong `shared/devices.css`, cả hai đo lại **44 px**. Đây là lỗi cascade, không phải CSS gốc sai.
- Dải 7 ngày để **39×56** vì bảy ô 44 px không vừa cột 320; ô vẫn cao 56, cách nhau 6 px, đạt 2.5.8
  (24 px + khoảng cách) và ghi thành ngoại lệ. Không ép 44 làm vỡ lịch tháng.
- `Esc` ở màn chi tiết trả về hộp thư và **focus lại đúng dòng** vừa mở, không nhảy về đầu danh sách.
- Bàn phím chat: composer co lên trên bàn phím ở 390 (416 < 548) và Split (482 < 538); gõ rồi đóng/mở vẫn giữ chữ.

**Bàn phím**: `Tab` 25 điểm dừng, tất cả trong app và có ring; không có hàng nào chỉ hover mới mở được.

**Chưa kiểm**: bàn phím cứng iPad; cuộn vô hạn của hộp thư trên tài khoản thật (dữ liệu mẫu chỉ 9 state).
Nguồn: Apple Split views + Keyboards + `day-05-roles_v3/me/notes.md`, xem `../research/sources-devices.md`.

> **Bản ghi gốc của `day-05-roles` (2026-12-02).** Giao diện trong
> `days-5-roles_v2` đã đổi “hội thoại” → “cuộc trò chuyện”, thay hộp giải thích
> bằng `?`, và `host/` đã có `index.html`; các câu bên dưới là lịch sử, không
> phải mô tả bản v2. Xem `../AUDIT-v2.md`.

> Ngày 5 · 2026-12-02 · `docs/prototypes/day-05-roles/me/` · không sửa `src/`, `ios/`, migration, không deploy
> Nền: `day-04-motion/me` (9 trong 51 state) · đích: `day-05-roles/me` · cùng URL `#b1`–`#b9`
> Chạy: `python3 -m http.server 4173 --directory docs/prototypes` → <http://127.0.0.1:4173/day-05-roles/me/index.html>
> Ảnh: `../frames/me-*` + mục `## me — 2026-12-02` trong `../frames/capture.md`

## 0. Quyết định và câu hỏi

- `decisions/day-05.json` **không tồn tại**; chỉ có `day-01` đến `day-04`. Mission đã nói rõ phần `me-base`, nên
  không hỏi thêm. Ba lựa chọn cũ của V3 vẫn giữ: `me-base` = cả hai (index + pane), `me-shell` = tách hai tờ,
  `me-motion` = trượt ngang theo bước.
- Không thêm state thứ 10, không đổi URL, không đổi thứ tự `b1`–`b9`. Lớp vai chỉ thêm **dải vai** trên đầu màn,
  **block vai** trong màn và **hàng quản trị** trong Tài khoản.
- Tám danh tính, năm nhóm quyền:

  | Nhóm | Danh tính | Vai mặc định ở state |
  | --- | --- | --- |
  | Khách | `guest` | b8 |
  | Thành viên | `member` | b1–b7 |
  | Host | `host` | b9 |
  | Đội dự án | `manager`, `finance`, `lane`, `helper` | không có; chọn ở stage |
  | Quản trị | `admin` | không có; chọn ở stage |

- Bộ chuyển vai nằm **ngoài bốn khung** (trên stage, cạnh nút 390/834/1194/1440) nên không lọt vào ảnh nộp.
  `?role=manager` chỉ là đường chụp/soát; `#bN` vẫn là deep link công khai duy nhất. Chọn vai thì giữ nguyên `#bN`;
  `Làm lại` đưa về `#b1` + `member`.

## 1. Chín state V3, không state nào bị thay

| Bước | Màn | State V3 | Vai mặc định | Lớp vai thêm vào |
| --- | --- | --- | --- | --- |
| b1 | Lịch | Tài khoản mới, chưa lưu, chưa vé | member | dải vai; ở Tài khoản (b7) là lời mời “Bắt đầu hosting” |
| b2 | Lịch | Hai buổi đã lưu, 0 vé / 0 giữ chỗ | member | host: khối “2 buổi của bạn hôm nay”; team: việc được giao; admin: dải quản trị |
| b3 | Hộp thư | Chưa có cuộc trò chuyện | member | dải vai; team: kênh đội; host: hộp thư khách |
| b4 | Hộp thư | Hai thread, một chưa đọc | member | như b3, cộng lý do “Team không đọc hộp thư khách của host” |
| b5 | Hộp thư | Một thread đang mở | member | host: đổi người gửi (host là “Bạn”); team: vẫn thread cá nhân |
| b6 | Hộp thư | Đã xoá với bạn | member | dải vai; ghi chú đây không phải thu hồi |
| b7 | Tài khoản | Thiếu ảnh, handle, tên tổ chức | member | member: lời mời Hosting; team: dự án + Hosting bị chặn; admin: tab + hàng Quản trị |
| b8 | Tài khoản | Khách chưa đăng nhập | **guest** | cổng khách ở cả ba màn, không dựng lịch rỗng giả |
| b9 | Tài khoản | Host chưa có dữ liệu | **host** | host: bốn ô 0 + Hosting; team/admin: nói rõ state này không thuộc vai mình |

Giữ nguyên: câu chữ V3, bốn khung, thứ tự index/pane, số 0/2/2, ảnh thật, focus và scroll, Back, chuyển động
240/300/260 ms. Chỉ thêm dải vai và các block bên dưới. Tổng 51 state của cả ladder không bị đụng: cụm này chỉ sở hữu
9 state, 42 state còn lại vẫn ở nguyên cụm của chúng.

## 2. Năm nhóm vai nhìn thấy khác nhau

Khác biệt nằm ở **chữ và trạng thái**, không phải màu badge. Cùng một state, cùng một bố cục; chỗ đổi là nội dung
được phép thấy và lý do.

### Khách (`guest`)

- Cả Lịch, Hộp thư và Tài khoản bị thay bằng **một cổng** dùng đúng chuỗi `src/lib/guestAccess.js`: “Đăng nhập để lưu
  kế hoạch vào lịch…” / “Đăng nhập để nhắn tin…”. Không vẽ lịch rỗng, không vẽ thread rỗng giả.
- Ba lối ra thật: Đăng nhập/tạo tài khoản → `../onboarding/index.html#b8`; Để sau → `../discover/index.html#b1`;
  Tiếp tục = đăng nhập. Khách **không có Back** vì chưa có chỗ nào để quay lại.
- Từ 1194, cột phụ liệt kê “Khách vẫn xem được”: Home, Bản đồ, Trang sự kiện, Tìm kiếm, Duyệt theo loại = Có;
  Lịch, vé, hộp thư = Không. Đây là `GUEST_BROWSE_SCREENS`, không phải danh sách tự nghĩ.
- Ở b8 khách là mặc định; chọn `guest` ở bất kỳ bước nào cũng ra cổng — vai không làm state biến mất, nó nói
  state này cần gì.

### Thành viên (`member`)

- Lịch: 2 sự kiện đã lưu, không có khối “2 buổi của bạn hôm nay”, không có dải đội/quản trị. Tài khoản: tab Cá nhân,
  0 vé sắp tới, 2 đã lưu, 2 hội thoại; nhóm **Hosting** chỉ là lời mời “Bắt đầu hosting”, không phải bốn ô của host.
- Hộp thư: hai thread cá nhân, không có kênh đội, không có hộp thư khách. Đây là mức tham chiếu để thấy các vai khác
  thêm gì.

### Host (`host`)

- Lịch (b2): dải “Bạn tổ chức · 4 buổi · 2 hôm nay”, khối **“2 buổi của bạn hôm nay”** đặt trên ngày: Chợ Phiên Sân
  Thượng 16:00 (120 chỗ, Quận 1) và Bữa Chay Sân Gạch 18:30 (10 chỗ, Quận 10), kèm lối “Mở Hosting”.
- Hộp thư: khối “Hosting · hộp thư khách”; trong thread, người gửi đổi nhãn — câu của host là **“Bạn”**, câu của khách
  là tên tài khoản. Cùng thread, cùng dữ liệu, chỉ đổi góc nhìn.
- Tài khoản: nhóm **Hosting** thật (4 hàng) đứng trước các nhóm khác; ở b9 host thấy bốn ô 0 và trạng thái “chưa có
  buổi nào”, không mượn dữ liệu của member.
- Host **không** thấy hàng quản trị và không có nút remove giả: remove là việc của admin, kiểm điều kiện ở server.

### Đội dự án (`manager`, `finance`, `lane`, `helper`)

- Lịch: dải “Vai trò trong dự án · Bữa Chay Sân Gạch” + **việc được giao**, khác nhau theo vai:
  - Manager: sửa việc đội, lane, mời Lane lead/Helper; không sửa giá/nội dung, không xem tiền.
  - Finance: xác nhận tiền vào, hoàn tiền, mở cửa vào; không sửa nội dung/giá, không quản lý đội.
  - Lane lead: check-in lane được giao trong ngày; không sang lane khác, không xem tiền.
  - Helper: chỉ check-in khi Lane lead giao; không tự nhận việc, không mời người.
- Team **không thấy “Đã lưu”** của host: danh sách đã lưu là dữ liệu cá nhân, không phải dữ liệu dự án.
- Hộp thư: khối **Kênh đội** (Zalo “Nhóm bếp”, Google Meet “Họp trước giờ”) + câu nói thẳng: **“Team không đọc hộp
  thư khách của host”**. Thread riêng của họ vẫn mở được; đây là ranh giới giữa hộp thư dự án và hộp thư khách.
- Tài khoản: chỉ tab Cá nhân, kèm “Chỉ tab Cá nhân. Manager không có Hosting riêng.”; thẻ **Dự án bạn ở** ghi đúng
  vai; hàng Hosting bị chặn và nói lý do, không dẫn vào màn trống.

### Quản trị (`admin`)

- Lịch: dải “Quản trị · 4 sự kiện toàn hệ thống”; **không** mượn khối “2 buổi của bạn hôm nay” của host.
- Hộp thư: dải quản trị nói rõ “Admin không có hộp thư khách riêng… việc quản trị nằm ở Tài khoản › Quản trị”.
  Admin không đọc hộp thư khách của host.
- Tài khoản: tab **Quản trị** đứng cạnh Cá nhân; bảy hàng thật của `Account.jsx`: Duyệt & kiểm duyệt (0 mục),
  Đội ngũ quản trị (0 lời mời), Quản lý sự kiện (4 buổi), Số liệu & báo cáo (chưa có), Công tắc tính năng (mở),
  Tài khoản thử nghiệm (mở), Hướng dẫn quản trị (mở). Ở b9 admin thấy 0 chờ duyệt / 0 lời mời / 4 sự kiện / 0 tranh chấp.
- Admin **không** thay tab Tổ chức: b9 vẫn là state host, chỉ được nhìn bằng lăng kính quản trị.

## 3. Bảng quyền (8 danh tính)

Mở bằng nút **Bảng quyền** trên dải vai, ở mọi state. Dòng của vai đang xem có nhãn “bạn đang xem”.

| Vai | Được làm | Không được làm |
| --- | --- | --- |
| Khách | Đọc sự kiện công khai trên Home, Map, Sự kiện | Lịch, vé, hộp thư, Hosting, đội dự án, quản trị |
| Thành viên | Lịch và vé của bạn, lưu, giữ chỗ, nhắn host, hồ sơ cá nhân | Hộp thư khách của host, kênh đội, Hosting, quản trị |
| Host | Bốn buổi của Nhà Chung, hộp thư khách, Hosting, đội dự án, báo cáo | Quản trị banbe; remove sự kiện |
| Manager | Việc đội, lời mời Lane lead/Helper, lane, kênh đội, đọc dự án | Sửa giá hay nội dung buổi, tiền, remove |
| Finance | Xác nhận tiền vào, hoàn tiền, cửa vào, kênh đội | Sửa nội dung hay giá, quản lý đội, remove |
| Lane lead | Check-in lane được giao trong ngày diễn ra, kênh đội | Lane khác, sửa giá hay nội dung, tiền, remove |
| Helper | Đọc dự án, kênh đội, check-in khi được Lane lead giao | Tự nhận việc, sửa nội dung, tiền, mời người |
| Admin | Toàn hệ thống, quản lý sự kiện, remove có điều kiện, công tắc tính năng | Dữ liệu riêng tư ngoài phạm vi RPC; remove khi còn vé, hoàn tiền hay tranh chấp |

## 4. Chỗ nào chỉ là ẩn UI

Đây là phần quan trọng nhất của cụm: **ẩn nút không phải là quyền**. Bảng trong màn có đúng năm mục:

1. **Tab Quản trị** chỉ hiện khi `accountType = admin` (`Account.jsx`). Việc bên trong gọi RPC admin; ẩn tab không
   thay được kiểm tra phía server.
2. **Kênh đội (Zalo/Meet)** chỉ là link ngoài do Host đặt trong Project Hub. Ai có URL đều vào được; banbe không kiểm
   tra vai khi mở link. Đây là tiện ích, không phải phân quyền.
3. **Team thấy tiền và cửa vào**: `cap_money` / `cap_checkin` và cờ delegate quyết định nút nào hiện, nhưng RPC tiền
   và cửa vào vẫn kiểm `owner_id` hoặc `user_id`, **không** kiểm vai dự án (note 76). Ẩn nút không đủ.
4. **Khách chỉ đọc**: `GUEST_BROWSE_SCREENS` chặn ở client; dữ liệu công khai vẫn đọc được bằng anon key. Riêng
   `organizers_select_public` đang `USING (true)` cho anon nên cột ngân hàng của organizer đọc được (note 48) —
   đây là lỗ hổng thật, không phải chuyện giao diện.
5. **Thread đã xoá với bạn**: `deleted_at` chỉ ẩn phía người dùng; host vẫn giữ và thread hiện lại khi họ nhắn. Đây
   không phải thu hồi.

Chặn thật đang có: RLS hộp thư và dữ liệu cá nhân; RPC admin; remove sự kiện kiểm vé, hoàn tiền và tranh chấp ở
server (migration 188); RLS organizer chỉ mở cột công khai — trừ lỗ hổng cột ngân hàng ở mục 4. Giao diện này không
được coi là hàng rào bảo mật.

## 5. Link sang cụm khác

Cụm `host/` dưới `day-05-roles/` chỉ có `.gitkeep`, không có `index.html`, nên **không** bịa một prototype host. Ba cụm
thật đang có là `onboarding/`, `discover/`, `event/`; cả ba đều có `index.html` và trả 200.

- Thanh 5 cụm trong `index.html` trỏ thật tới `../onboarding/index.html`, `../discover/index.html`,
  `../event/index.html`; đây là các link tương đối sống, không phải `app thật`.
- Trong màn, khối host ở **b2** có link **“Xem buổi ở cụm Sự kiện ↗”** → `../event/index.html#b1`. Đã bấm thử trong
  Chromium: URL đổi sang `/day-05-roles/event/index.html#b1`, title là “banbe prototype · Sự kiện — lớp vai · Ngày 5/8”.
  Đây là link sang cụm khác có nhãn đúng chỗ nó đi.
- Nút **Mở Hosting / Mở Project Hub** vẫn mở app thật vì chưa có prototype host; nhãn `app thật` nằm ngay trong nút.
  Thanh cụm **Host** cũng trỏ thẳng `https://www.banbe.app/projects` và có nhãn `app thật` nhìn thấy được, nên không
  còn request HEAD 404 vào `../host/index.html`.
- Link sự kiện `Trang sự kiện` của `bunchay` cũng dùng `../event/index.html#b1`; các sự kiện khác dùng `discover` vì
  cụm sự kiện chỉ dựng một trang mẫu.

## 6. Ngữ pháp chung và Back

- Ba màn dùng cùng một ngữ pháp: crumb `Của tôi`, tiêu đề lớn, dải vai, index + pane, dải trạng thái prototype, dock
  5 chỗ. Ở 390 chỉ index; 834 hai cột; 1194 thêm rail; 1440 thêm cột phụ. Không màn nào tự đổi ngữ pháp.
- **Back trong màn** trả đúng chỗ vừa rời: b5 → b4, dòng vừa mở mang `aria-pressed="true"` và được focus lại.
  Browser Back (hashchange) cũng khôi phục đúng dòng đó — thêm ở lượt soát cuối.
- Đổi vai ở stage giữ nguyên `#bN`; `Làm lại` đưa về `#b1` + `member`. Bảng quyền đóng bằng Esc, nút Đóng hoặc bấm
  nền; focus vào sheet khi mở.
- Khách không có Back; ba lối ra của cổng đều là hành động thật (đăng nhập, Khám phá, tiếp tục).
- Không nút nào dẫn tới hành động bị chặn mà im lặng: Hosting của team, remove của host/admin, quyền của khách đều
  nói lý do ngay cạnh nút.

## 7. Dữ liệu thật và chỗ minh hoạ

Bốn sự kiện lấy từ fixture V3 (giá VND, giờ Việt Nam):

| ID | Tên | Thời gian | Khu | Giá | Chỗ |
| --- | --- | --- | --- | --- | --- |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11 · 18:30 | Quận 10 | 380.000₫ | 10 |
| `phimcu` | Phim Cũ, Ấn Mới | T4 02.12 · 17:00 | Quận 5 | 90.000₫ | 30 |
| `chophien` | Chợ Phiên Sân Thượng | T7 28.11 · 16:00 | Quận 1 | 0₫ | 120 |
| `maydo` | Một Buổi May Đo | T5 03.12 · 15:00 | Bình Thạnh | 650.000₫ | 6 |

- Host: Nhà Chung. Hai thread: `bunchay` (đã đọc) và `maydo` (chưa đọc); câu chào đầu là `events.chat_greeting` thật,
  các câu sau là **tin minh hoạ có ghi chú ngay dưới thread**.
- Tài khoản fixture: Minh Anh / minhanh@example.com, 2 đã lưu, 2 hội thoại, 0 vé, 0 giữ chỗ. Đây là fixture của V3,
  không phải người thật; ảnh sự kiện là ảnh thật đã dùng ở day-04.
- Vai và bảng quyền là **lớp prototype**. Tên vai, hàng quản trị, chuỗi guest lấy từ code thật; câu giải thích quyền
  là diễn giải để review, chưa phải copy của app.
- b9 organizer name rơi về “Chưa đặt tên” là fallback thật của `Account.jsx`; dải vai host cố ý không nhắc tên để
  không mâu thuẫn với fallback đó.

## 8. Nguồn (2 ngoài + 1 trong)

Đọc **2026-12-02**, lấy từ `../RESEARCH-SOURCES.md › me`. Không copy pixel, chỉ lấy nguyên tắc.

| Nguồn | URL | Ngày đọc | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- | --- |
| Notion Calendar · Time zones | <https://www.notion.com/help/time-zones> | 2026-12-02 | Lịch nói múi giờ của người xem ngay cạnh lưới; tháng/tuần là một cặp chuyển, “Hôm nay” luôn một chạm | Một dòng “Giờ Sài Gòn (GMT+7)” + nút Hôm nay + cặp tuần trước/sau | Nhiều múi giờ song song (banbe đã có `tz` theo sự kiện, không cần thêm ở prototype) |
| Notion Calendar · Keyboard shortcuts | <https://www.notion.com/help/notion-calendar-keyboard-shortcuts> | 2026-12-02 | T = hôm nay, J/K = tuần/tháng; lịch làm việc được bằng bàn phím, không chỉ chuột | Nút Hôm nay và điều hướng tuần có `aria-label`; không thêm phím tắt mới khi chưa có trong V3 | Bộ phím tắt đầy đủ (J/K, T) vì state V3 chưa có và mission cấm đổi grammar |
| Linear · Inbox | <https://linear.app/docs/inbox> | 2026-12-02 | Hộp thư tách “cần chú ý” khỏi “cập nhật”, giữ danh sách khi mở một mục, có lọc chưa đọc | Danh sách ở nguyên khi mở thread; chấm chưa đọc + số đếm; chip Tất cả/Chưa đọc | Tab Priority, snooze, bulk actions — banbe chưa có mô hình đó, không bịa |
| Trong nhà · `day-04-motion/me` + `src/screens/{Schedule,Inbox,Chat,Account}.jsx` + note 48, 76 | — | 2026-12-02 | Chín state, câu chữ, số liệu và chuyển động đã duyệt; guest bị chặn ở client; team có bốn vai; tiền/cửa vào kiểm owner chứ không kiểm vai dự án | Toàn bộ 9 state, bốn sự kiện, hai thread, hàng quản trị thật | Không bê pixel từ `schedule-stages_v5` hay `archive/schedule-options-v1`; chỉ đọc để so ngữ pháp |

## 9. Ảnh đã nộp

`missions/STANDARD.md` §5, **dòng 118** quy định: **“Chụp 3 bước quan trọng nhất ở cả 4 khung + 1 overview; không cần mọi bước.”**
Vì vậy 3 state × 4 khung + 1 overview là đúng chuẩn; không cần 9 bộ ảnh cho 9 state. Ba state được chọn vì mỗi state
đặt dưới một nhóm vai khác nhau và phủ ba màn: **b2 host · Lịch**, **b4 Manager · Hộp thư**, **b7 admin · Tài khoản**.

- 12 frame chuẩn, đúng bộ `me-{02,04,07}-{390,834,1194,1440}.png`: `me-02-390.png`, `me-02-834.png`,
  `me-02-1194.png`, `me-02-1440.png`, `me-04-390.png`, `me-04-834.png`, `me-04-1194.png`, `me-04-1440.png`,
  `me-07-390.png`, `me-07-834.png`, `me-07-1194.png`, `me-07-1440.png`; mỗi frame đúng kích thước khung.
- `me-overview-1440.png`: cả bốn khung, ảnh phần tử stage 1392×745 (cùng quy ước với cụm 2; ảnh viewport 1440×900
  của “Cả 4” bị cắt mất hai khung dưới nên không dùng).
- 13 ảnh bằng chứng vai, đúng bộ: `me-role-guest-02-390.png`, `me-role-guest-02-1440.png`,
  `me-role-guest-05-390.png`, `me-role-host-09-390.png`, `me-role-host-09-1440.png`, `me-role-admin-09-390.png`,
  `me-role-admin-09-1440.png`, `me-role-finance-02-390.png`, `me-role-lane-02-390.png`,
  `me-role-helper-02-390.png`, `me-role-member-07-390.png`, `me-role-team-07-390.png`,
  `me-role-manager-09-390.png`.
- Không có file `me-*.png` nào khác trong `../frames/`; đúng 26 ảnh, khớp bảng trong `capture.md`.
- Ảnh được chụp lại sau khi thêm link “Xem buổi ở cụm Sự kiện”; `me-02-*` và `me-04-*` hiện có link đó (b4
  Manager dùng link kênh đội + Project Hub, nên link cụm sự kiện nằm ở khối host b2).
- URL, bước, khung, ngày nằm trong `../frames/capture.md`, mục `## me — 2026-12-02`.

## 10. Đã kiểm / chưa kiểm

**Đã kiểm (2026-12-02):**

- 36 lần tải = 9 state × 4 khung: **0 tràn ngang**, 0 lỗi console/pageerror, đúng một dải trạng thái, shell đúng
  chiều cao ở 390/834/1194. Lần chạy cuối sau khi sửa overlay trả `36 LOADS + BACK CLEAN`.
- Năm nhóm vai: khách ra cổng; host b2 có “2 buổi của bạn hôm nay” + hai giờ, host b4 có hộp thư khách; Manager b4
  có kênh đội + “Team không đọc hộp thư khách của host”; Finance/Lane lead/Helper b2 có đúng việc được giao; Manager
  b7 có Hosting bị chặn kèm lý do; admin b7 có tab Quản trị + đúng 7 hàng; thành viên không rò khối host/team/admin.
- Bảng quyền: mở ở **390, 834, 1194, 1440**. Mỗi width: 8 dòng × 3 ô, cả 24 ô nằm trong sheet, `scrollWidth`
  của document/layer/sheet/table đều bằng `clientWidth`; 1 dòng hiện tại có nền clay; 5 mục UI-only cỡ chữ 11.5–12 px;
  cuộn tới cuối thấy dòng UI-only cuối và nút Đóng nằm trên sheet, không bị dock che; Esc đóng; 0 console/pageerror.
- Lỗi tìm thấy và đã sửa **chỉ trong overlay**: `.me-sheet-layer` z-index 20 → 40, vì dock z-index 35 đang nằm trên
  sheet và che đáy bảng ở 390. Không đổi `.me-perm`, không đổi state; 12 frame không bị ảnh hưởng nên không chụp lại.
- Back trong màn b5 → b4 và **browser Back** đều trả `#b4` + dòng `maydo` `aria-pressed="true"`; nút Back trong màn
  còn đặt focus về dòng (browser Back không đặt focus — xem mục chưa kiểm).
- Đổi vai ở stage giữ `#b4`; `Làm lại` về `#b1` + member.
- Link: ba link tương đối trong màn (`onboarding#b8`, `discover#b1`, `event#b1`) đều 200; link **Xem buổi ở cụm Sự
  kiện** đã bấm thật và mở đúng title cụm Sự kiện. Thanh cụm Host trỏ thẳng app + nhãn `app thật`, không còn 404
  `../host/index.html`; các nút Hosting/Project Hub cũng vậy.
- Ảnh đã xem: 390 host/Manager/admin, 1440 host/Manager, 1440 khách, 834 khách, overview host. Các frame còn lại chỉ
  kiểm bằng số đo, chưa soi từng pixel.

**Chưa kiểm:**

- Không chạy app thật, không có backend: bảng quyền là mô tả code, không phải kiểm chứng RLS/RPC trên production.
- Browser Back khôi phục đúng dòng nhưng **không** đặt focus bàn phím; chỉ nút Back trong màn đặt focus. Nếu day 6
  muốn Back của trình duyệt cũng focus, cần một cờ lịch sử riêng.
- Chưa kiểm bảng quyền bằng trình đọc màn hình thật; mới kiểm DOM, kích thước, màu dòng hiện tại và bàn phím Esc.
- Chưa kiểm với dữ liệu host thật có nhiều dự án/đội; mới có một dự án mẫu (Bữa Chay Sân Gạch).

## 11. Bẫy cho day 6

1. **Đừng coi ẩn tab là quyền.** Tab Quản trị, kênh đội, nút tiền/cửa vào đều đang là UI; RPC mới là hàng rào.
2. **Đừng thêm state thứ 10 cho team/admin.** Yêu cầu là cùng state, khác lăng kính. Nếu cần state riêng, đó là
   quyết định mới của owner, không phải mặc định.
3. **Host và member là hai vai chồng nhau.** Host vẫn có lịch đã lưu; đừng xoá dữ liệu member khi đổi sang host.
4. **`?role=` không phải deep link.** Chỉ `#bN` được chia sẻ; role là công cụ soát.
5. **Cụm host chưa dựng.** Khi host có `index.html`, thay các link app thật bằng `../host/index.html#b1` và giữ nhãn
   `app thật` chỉ cho cụm còn thiếu.

## 2026-12-03 · review UI/UX

- Dải vai dùng chung `../shared/roleband.css`: `Vai · Thành viên` + một câu quyền + nút `Bảng quyền` 44 px; 62 px ở 390, 63 px ở 1440. Không còn gạch clay 3 px, chữ hoa hay link gạch chân.
- Khối việc `.me-rol` và kênh đội `.me-channels` bỏ sọc 3 px; kicker 11 px chữ thường, màu muted. Host/Manager/Finance/Lane/Helper/Admin đọc bằng chữ, không bằng màu.
- Sửa trùng số: host ghi `4 buổi sắp tới`; admin bỏ số tuyệt đối, chỉ `Toàn hệ thống`. Finance ghi rõ `hoàn tiền cần Host duyệt`.
- Đo 390/1440: band 62–72 px, không tràn, không page error. Chưa có check script cho cụm me; xem `../roles.md` và `../research/hermes-bot-review.md`.

## 2026-12-06 · Ngày 7 — Nối liền

- **Cửa vào:** Sự kiện (vé/thread), dock, Host `#b2`, Onboarding `#b9`/`#b8`.
- **Cửa ra:** Sự kiện `#b1`, dock Khám phá/Host, Onboarding `#b8`, Host `#b1`/`#b6`.
- **Mang theo:** `ticket=` mở đúng ngày + đánh dấu đúng hàng; `thread=` tự mở đúng thread; `from/fb`; scroll từng vùng.
- **Đã sửa:** dải "Từ vé · cùng một buổi" + tô hàng `bunchay`; `?thread=` mở đúng thread thay vì chỉ hộp thư; nút "Về <cụm> · bN" trên caption stage.
- **Hụt dữ liệu:** fixture `me` không có booking/vé; dải vé ghi rõ bộ đếm là 0 và app thật mở đúng bản ghi. Không thêm hàng giả, không thêm state thứ 10.
- **Kiểm:** ma trận 9 state × 390/1440; luồng `me-ticket` + `me→event→Back` trong checker.

## v2 (2026-12-07)

Source: `../research/review-me.md` and `../research/grill-v2.md`. Only `me/` changed (`screen.js`, `screen.css`). Checked at 390 and 1440 for b1 to b9 with Playwright: no console error, no horizontal overflow, nothing under the dock when scrolled to the bottom, every control 44 px or more.

Changes
- b1 empty calendar: cozy `lg` moment, a solid "Tìm sự kiện" button, then two real events of the day (Chợ Phiên 16:00, Bữa Chay 18:30) that open the in-calendar sheet. From 834 the character sits beside the words so the button stays above the fold. Dev line "Lối ra thật của app" removed.
- "Hôm nay" is no longer `disabled` and faded: at today it is an ink pill with a clay dot and `aria-current="date"`; on another day it reads "Về hôm nay".
- "Đã lưu" opens by default on the phone, with a 56 px row, count and a 44 px chevron.
- One event row: time column right-aligned (52 px), title 17/600 balanced, "loại · khu" line, price in its own right-aligned tabular column, "⋯" 44x44. Discover mode keeps the price in the meta line because it also carries a save button.
- Hộp thư everywhere: section head "Hộp thư", count "N cuộc trò chuyện", account tile "Cuộc trò chuyện". b3 gets a listening `md` moment and a solid "Xem sự kiện để nhắn host" button (phone and 834+).
- b6: the deleted state is a 13 px notice above the list ("Đã xoá 1 cuộc trò chuyện. Chỉ xoá với bạn, host vẫn giữ"); the pane from 834 lost its quoted dialog and "chưa có" rows. No "Hoàn tác": the app has none, so the notice does not promise it.
- b7: "Hoàn thiện hồ sơ 2/5" card with progress bar and one 56 px action per gap (Thêm ảnh, Đặt handle, Thêm số); same actions as pills in the 834+ field list; gap text colour `#6e4a0c`. A "Cài đặt" row sits right under the three tiles and scrolls to the settings group (renamed from "Ứng dụng").
- b8: "Đăng nhập" and "Xem tiếp Khám phá" are 52 px buttons; the guest avatar is a dashed outline with a person icon; wink `md` moment (phone: inline card, 834+: sign-in card). Gate for Lịch and Hộp thư uses the same buttons.
- b9 one source of truth (`HOST_EVENTS` = 4, `HOST_TEAM` = 4, `hostToday()`): tiles 4 / 0 / 4 / "Xem", a "Hôm nay · 2 buổi" card replaces "Chưa có sự kiện, chưa có đội", Host name is "Nhà Chung" (the old "Chưa đặt tên" contradicted the fixture). Pane and aside use the same numbers.
- Words: tab "Host | Cá nhân", "Chế độ Host", "Host" instead of "Hosting" / "Tổ chức", "Khám phá" instead of "Home", internal links use → (the `EXT` helper now draws the forward arrow).
- Role carried: every link from me to Khám phá is built by `discoverHref()` and adds `?role=guest|member|host|admin` (team roles are not valid there and are skipped). Tested: empty-state button lands on `discover?role=member&from=me&fb=1#b1`.
- Thread (b5): host bubble white with border on the left, "Bạn" bubble clay wash on the right, timestamps 12 px, "Mở" at 44 px.
- Cheap P2: kicker "Của tôi" hidden, "Giờ Sài Gòn" line removed, day heading 26 px at 390, 834+ index column 352 px so the seven weekday buttons are 44 wide, code strings (file names, "Luật: ...js", "chép nguyên văn") and `.me-foot` lines hidden or deleted, bottom padding 104 px above the dock.

Skipped
- Segmented "Lịch của tôi | Khám phá" (P2 17): it filters in place and never left the cluster, so the P0 role complaint was the links, now fixed. Kept; moving it would change the layout of b1/b2 for little gain.
- 1440 right column repeating the left (P2 22): it is the evidence aside shared by all states; trimming it would need per-state design.
- Tab order "Tổ chức | Cá nhân" (P2 19): kept Host first, as the app does; only the word changed.
- Admin and team-role blocks still quote file names (`Account.jsx`, "RPC"): they only show when the review tool picks those roles. The permissions sheet is untouched.
- Dev-only STEPS `info` strings (not rendered) were left except the b9 title.
