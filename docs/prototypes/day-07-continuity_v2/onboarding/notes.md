# Cụm 1/5 · Onboarding & first-run · vai

## Ngày 6 · Thiết bị — 2026-12-05

Bản chạy ở `day-06-devices/onboarding/`, nền `days-5-roles_v3/onboarding/`; **9 state giữ nguyên**.
Đo bằng `../tools/measure-devices.cjs` (9 state × 5 khung) và `../tools/check-keyboard.cjs`.

| Khung | Bố cục thực tế | Kết quả đo |
| --- | --- | --- |
| 390×844 | một tờ giấy, không cột bằng chứng; CTA `Bắt đầu` nằm trong màn đầu | 0 tràn ngang, 0 lỗi |
| 834×1194 | tờ làm bài + `aside` bằng chứng (7 buổi thật); panel không đè tờ | 0 tràn, không cắt chữ |
| 1194×834 | tờ hẹp hơn, rail index bên trái xuất hiện khi đủ chỗ | 0 tràn |
| 1440×900 | nội dung dừng ở `max-width`, không kéo dài dòng | 0 tràn |
| Split 597×834 | **một cột**: bằng chứng và index gập xuống/biến mất; chip wrap, không tile nào bị bóp | 0 tràn |

**Vỡ và sửa**

- `Chọn` trong hàng chip bị 34×44 vì `.bb-screen .r-answers .chip button` đặt `min-width:0`; thêm selector
  ba lớp trong `shared/devices.css`, giờ **44×44**. Nút `Sửa` trong `choice-summary` 23×44 cũng lên 44×44.
- Ở 834/1194/1440, `h1` nhận viền đen khi stage focus bằng chương trình. Đây là lỗi do lớp ngày 6 tự gây ra:
  rule `[tabindex]:focus-visible` quá rộng. Đã bỏ `[tabindex="-1"]` khỏi rule và tắt outline cho heading.
- Không đổi nhịp 320/90/360/760 ms, không đổi thứ tự state, không đổi seed.

**Bàn phím**

- `Tab` đi qua đủ 6 điểm dừng của màn đầu, ring hiện trên nền tối; `Enter` trên tile = chọn, không submit sớm.
- `Bàn phím` mở ở 390/Split/834: ô đăng nhập cuộn vào tầm nhìn, `Esc` đóng bàn phím và **focus ở lại ô nhập**;
  gõ vào ô rồi đóng/mở lại thì giá trị vẫn còn, `Làm lại` mới xoá.
- 1440 tắt nút bàn phím (không có bàn phím ảo trên desktop); không có action nào chỉ dùng hover.

**Chưa kiểm**: bàn phím cứng iPad thật và bàn phím hệ điều hành iOS; chỉ đo bản mô phỏng chiều cao.
Nguồn: Apple Onboarding + Keyboards + `day-05-roles_v3/onboarding/notes.md`, xem `../research/sources-devices.md`.

**Ngày 5/8 · dựng 02.12.2026 · đứng riêng, toàn màn · nền V3/day-04**

Bản này copy nguyên cụm onboarding của ngày 4 (`../day-04-motion/onboarding/`, chính nó copy V3 của ngày 3) rồi
**chỉ thêm lớp vai**. Chín màn, URL `#b1`–`#b9`, kiểu ô, tiến độ 9 vạch, bốn seed first-run và hai seed Login giữ
nguyên; nhịp 320/90/360/760ms giữ nguyên. Không dựng lại màn nào, không đổi state nào.

- Mở stage: `http://127.0.0.1:4174/day-05-roles/onboarding/index.html`
- Vai: `?role=guest|member|host|team|admin`, team: `&team=manager|finance|lane|helper`
- Mở thẳng một màn: `?role=host#b7` (deep link `#bN` vẫn thắng, Back/Forward vẫn đi lại được)
- Ảnh chụp: `?embed=1&capture=1&role=…&step=…` (ẩn stage, tắt animation, Reduce Motion)
- Nộp: `index.html`, `screen.css`, `screen.js`, `notes.md`, `check-roles.mjs`, `capture-roles.mjs`,
  `../frames/onboarding-*.png` + `../frames/capture.md`

## 1 · Giữ gì từ V3 / ngày 4

- **Đủ 9 state**: Chào · Sở thích · Thời gian · Ngân sách · Dành cho bạn · Bản tin · Tổ chức · Đăng nhập · Xong.
  `check-roles.mjs` kiểm `document.querySelectorAll('[data-step]').length === 9` ở **mọi** vai và mọi khung.
- **Đúng grammar**: ô chọn nền ink + check góc, tiến độ 9 vạch, eyebrow “Câu n/3”, serif cho tiêu đề, panel bằng chứng
  bên phải ở 834+, lề 20/24/32, không `position: fixed`, container query theo `.bb-screen`.
- **Đúng luồng**: màn đầu vẫn là lời mời + bằng chứng (7 buổi thật), **không phải tờ khai**; consent và đăng nhập
  đứng **sau** Dành cho bạn (giá trị trước, hỏi sau); “Bỏ qua” vẫn vào Home/Map/Sự kiện mà không khoá gì.
- **URL + Làm lại**: `#b1`–`#b9`, `?state=new|two|skipped|return|login-empty|login-bad` vẫn chạy; `Làm lại` xoá
  `bb:onboarding:*` **và** trả vai về `Khách`, team về `Manager`.
- **Nhịp**: không thêm animation nào; Reduce Motion vẫn tắt mọi animation/delay như ngày 4.

## 2 · Chỉ thêm: một dải vai + bốn khối

| Chỗ | Thêm gì | Vì sao ở đây |
| --- | --- | --- |
| Đầu khung | `.ob-rolebar`: chip tên vai + một dòng quyền + (≥1194) một dòng lý do | Vai phải **nhìn thấy** trong ảnh tĩnh, không nằm trong tooltip hay màu |
| Màn 1 · Chào | chữ chào, ghi chú quyền bỏ qua, nhãn nút bỏ qua, footnote | Đây là chỗ khách/member/host khác nhau ngay từ câu đầu |
| Màn 7 · Tổ chức | `.role-gate`: khoá/mở + **vì sao** + một việc tiếp theo | Consent tổ chức là chỗ quyền thật sự khác nhau |
| Màn 8 · Đăng nhập | khách thấy form; người đã có phiên thấy `.role-session` (không nhập lại) | Không bắt người đã đăng nhập “đăng nhập để giữ lựa chọn” |
| Màn 9 · Xong | CTA cuối theo vai + một dòng lý do + hàng “Vai” trong bảng tóm tắt | Việc tiếp theo của host/team/admin khác khách/member |
| Màn 5 · Dành cho bạn | ẩn nút “Đăng nhập để giữ lựa chọn” với người đã có phiên | Tránh một lời mời vô nghĩa |

Sáu màn còn lại (2, 3, 4, 6) **không đổi chữ theo vai**: câu hỏi sở thích/giờ/ngân sách và bản tin là như nhau cho
mọi người. Chỉ dải vai đổi. Đây là lý do không dựng lại state: vai là **lớp**, không phải nhánh màn hình.

## 3 · Bảng vai (màn 1 · 7 · 8 · 9)

| Vai | Chữ chào (1) | Quyền bỏ qua | Consent tổ chức (7) | Đăng nhập (8) | CTA cuối (9) |
| --- | --- | --- | --- | --- | --- |
| **Khách** | “Những buổi nhỏ, đáng để ra ngoài.” | “Bỏ qua, xem sự kiện ngay” · xem Home/Map/Event, giữ ghế cần tài khoản | **Bị khoá: cần tài khoản** · lý do “chưa có phiên đăng nhập” · “Đăng nhập để bật” | Form email/Google + “Xem tiếp với tư cách khách” | **Vào Home** + Mở bản đồ |
| **Thành viên** | “Chào lại. Bạn đã có tài khoản.” | “Bỏ qua, vào Home” · tài khoản/vé/tin nhắn không đổi | **Bật được ngay** · “Vì sao mở: tài khoản thành viên…” | Phiên “Thành viên” · Vào Home + Xem vé của tôi | **Xem vé của tôi** + Vào Home |
| **Host** | “Chào lại. Bạn đang là host.” | “Bỏ qua, vào Hosting” · không đụng Hosting/buổi đang mở | **Đang bật vì bạn là host** · công tắc khoá · “Mở Hosting” · lý do | Phiên “Host” · Vào Hosting + Vào Home | **Vào Hosting** + Vào Home |
| **Team** (4 vai) | “Chào lại. Bạn vào với tư cách đội.” | “Bỏ qua, mở Dự án” · quyền trong dự án không đổi | **Không cần bật** · quyền do host cấp · “Mở Dự án” | Phiên “Manager/Finance/Lane lead/Helper” | **Mở Dự án** + Vào Home · “Quyền tạo sự kiện: không có.” |
| **Admin** (ngoại lệ) | “Chào. Bạn xem bản này với quyền admin.” | “Bỏ qua, vào Admin” | **Không áp dụng cho admin** | Phiên “Admin banbe” · Mở Admin | **Mở Admin** + “Ngoại lệ: chỉ hiện khi tài khoản có quyền admin.” |

Bốn vai trong team đổi **chữ**, không chỉ nhãn: Manager “xem việc, tiền và cửa”; Finance “xem tiền và xác nhận đã
nhận tiền”; Lane lead “xem cửa và điểm danh theo cổng”; Helper “chỉ thấy việc được giao”. Câu này lặp trong gate
(màn 7) và trong phiên (màn 8), đúng mô tả quyền ở note 76/212/214/215.

Hàng “Chế độ tổ chức” trong tóm tắt màn 8/9 cũng theo vai, không lấy giá trị first-run: host “Bật · theo vai host”,
team “Host của dự án”, admin “Không áp dụng”. Trước khi sửa, ảnh host/team hiện “Tắt” ngay cạnh CTA Hosting/Dự án —
đúng loại mâu thuẫn mà lớp vai phải tránh.

**Quyền bỏ qua** là thứ khác nhau thật, không phải nhãn trang trí: khách bỏ qua thì chỉ xem; member bỏ qua thì
tài khoản/vé không đổi; host bỏ qua thì Hosting không đổi; team bỏ qua thì quyền dự án không đổi. Câu này nằm ngay
dưới nút ở màn 1 và trong tóm tắt màn 9.

## 4 · Gate nói vì sao (không nút nào bị chặn mà im)

| Vai | Trạng thái công tắc | Lý do hiện trên màn | Nút dẫn đi đâu |
| --- | --- | --- | --- |
| Khách | `disabled` + `aria-disabled` | “Vì sao khoá: chưa có phiên đăng nhập.” | “Đăng nhập để bật” → màn 8 (không phải nút chết) |
| Thành viên | mở | “Vì sao mở: tài khoản thành viên có thể bật chế độ tổ chức…” | không cần |
| Host | `disabled`, `aria-checked=true` | “Vì sao khoá công tắc: trạng thái host do tài khoản quyết định, không do first-run.” | “Mở Hosting” |
| Team | `disabled` | “Vì sao không bật: quyền trong dự án do host cấp.” | “Mở Dự án” |
| Admin | **thẻ consent bị ẩn** (không có công tắc để bật) | “Lý do hiện: quyền admin banbe.” | không có (không áp dụng) |

`check-roles.mjs` kiểm **cả** hai điều: gate có chữ “vì sao/lý do”, **và** khối lý do nằm trọn trên footer sticky ở
cả 4 khung (390/834/1194/1440) — không phải cuộn mới đọc được. Ở 390 và 1194 có rule nén riêng cho khối này.

## 5 · Admin chỉ thấy nếu có lý do

- Admin **không** phải một bước, không nằm trong luồng thường. Nó chỉ vào bằng `?role=admin` (deep link của người
  chụp/người thử) và **mọi chỗ** đều nói lý do: dải vai đổi dòng phải sang “Lý do: tài khoản có quyền admin banbe.”,
  gate ghi “Không áp dụng cho admin”, màn 9 ghi “Ngoại lệ: chỉ hiện khi tài khoản có quyền admin.”
- Nút “Admin · có lý do” ở thanh stage có viền đứt để người review biết đây là ngoại lệ, không phải vai thứ năm
  của người dùng thật.
- Không có dữ liệu admin nào được bịa: không tên, không email, không số lượng.
- Riêng màn 7, thẻ “Chế độ tổ chức” bị **ẩn hẳn** với admin (và cả team): để một công tắc “Đang tắt” mời bật rồi nói “không áp dụng” ngay dưới là tự mâu thuẫn. Câu hỏi màn 7 đổi theo vai: admin “Bạn xem bản này với quyền admin.”, team “Bạn vào bằng lời mời của dự án.”; guest/member/host giữ câu V3.

## 6 · Chỗ app chưa có (bảng gap)

| Điều prototype giả định | App hiện tại | Hệ quả cho ngày 8 |
| --- | --- | --- |
| Một “vai” đọc được trong first-run | App chỉ có phiên đăng nhập + `GuestBrowseBanner` (“Bạn đang xem với tư cách khách”); không có nhãn vai trong onboarding | Cần một `viewerRole` dẫn xuất (guest/member/host/team/admin) trước khi dựng lớp này |
| Team có vai Manager/Finance/Lane lead/Helper ngay từ first-run | Quyền team nằm trong Event Project Hub (note 76, migration 210–215); onboarding không biết dự án nào | Chỉ hiện vai team khi có lời mời/dự án; nếu không, đừng bịa “một dự án” |
| Admin có lối vào từ onboarding | Admin ở Account › Admin / feature switches (note 54/171); không có màn first-run cho admin | Không thêm bước admin vào onboarding; giữ ngoại lệ có lý do |
| Host thấy “đang bật” vì là host | `chế độ tổ chức` là một công tắc trong Tài khoản; app không khoá công tắc theo trạng thái host | Nếu áp dụng, cần đọc `is_host` thật; nếu không, bỏ phần khoá |
| “Dự án” có tên/id để mở | Prototype cố ý **không** đặt tên/id dự án, chỉ nói “một dự án” | Muốn CTA “Mở Dự án” thật thì phải truyền project id từ lời mời |
| Màn 1/7/8/9 đổi chữ theo vai | `EventOnboarding.jsx` chỉ có consent digest/hosting; `Login.jsx` chỉ có “khách” qua `authMandatory` và copy chung | Đây là phần phải viết mới, không phải chỉ đổi CSS |

Đường dẫn mission ghi `src/screens/App.jsx` **không tồn tại**; app dùng `src/App.jsx`. Đã đọc `Login.jsx` (toàn bộ),
`EventOnboarding.jsx` (dòng 580/666), `GuestPromptSheet.jsx` (dòng 46–60). Không sửa file nào trong `src/`, `ios/`,
`supabase/`.

## 7 · Nguồn

Hai nguồn ngoài + một nguồn ngoài bổ sung, đọc **02.12.2026**, lấy từ `../RESEARCH-SOURCES.md › onboarding`:

| Nguồn | URL | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- |
| NN/g · Mobile-App Onboarding | https://www.nngroup.com/articles/mobile-app-onboarding | Bỏ qua được thì nên cho bỏ qua; onboarding đắt sự chú ý; khoe tính năng ở lần đầu thường bị skip | Nút bỏ qua ở **mọi** màn hỏi, giá trị trước khi đăng nhập, không thêm bước vai | Tour dài, màn chào tính năng |
| NN/g · Onboarding Tutorials vs. Contextual Help | https://www.nngroup.com/articles/onboarding-tutorials | “Push revelation” bị bỏ qua vì không đúng ngữ cảnh; giải thích nên nằm ngay chỗ dùng | Lý do quyền nằm ngay trong gate màn 7 và phiên màn 8 | Pop-up tour, màn “bạn là ai” riêng |
| Luma Help · Adding Hosts and Managers | https://help.luma.com/p/adding-hosts-and-managers-to-your-event | Host/Manager/Check-in-only là **tên vai + phạm vi** nói bằng chữ, cấp theo từng người | Gọi đúng tên vai team + phạm vi ngay trong câu | Không copy UI quản lý host của họ |

Nguồn trong nhà và code (chỉ đọc):

- `../day-04-motion/onboarding/` — đọc 02.12.2026. Giữ nguyên 9 state, nhịp, type, seed; chỉ thêm lớp vai.
- `../day-03-states_V3/README.md` + `onboarding/notes.md` — baseline 51 state; onboarding 9 state.
- `../archive/banbe-onboarding-v5-standalone.html` — đọc 02.12.2026. Giữ thứ tự ba câu → Dành cho bạn → consent;
  bỏ khung điện thoại và pixel cũ.
- `src/screens/Login.jsx`, `src/screens/EventOnboarding.jsx`, `src/screens/GuestPromptSheet.jsx`, `src/App.jsx`
  (chỉ đọc) — câu chữ thật: “Bạn đang xem với tư cách khách”, “Tạo tài khoản để lưu, giữ chỗ và nhắn tin cho host.”,
  “Bạn chưa đăng nhập: chưa có gì được lưu…”.

## 8 · Dữ liệu thật

Bảy buổi của fixture V3 (cùng bộ với cụm discover, `BB_FIXTURE.now = 12:00 T7 28.11.2026`, giờ Sài Gòn). Tên, giá,
khu đã đối chiếu production ngày 30.11.2026 (xem `../day-04-motion/onboarding/notes.md` §7); ngày trong ảnh là ngày
fixture, không phải “hôm nay”:

| id | Tên | Bắt đầu (+07) | Khu | Giá |
| --- | --- | --- | --- | --- |
| `chophien` | Chợ Phiên Sân Thượng | T7 28.11.2026 · 16:00 | Quận 1 | 0₫ |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11.2026 · 18:30 | Quận 10 | 380.000₫ |
| `saxsang` | Sax Buổi Sáng | CN 29.11.2026 · 10:00 | Thảo Điền | 150.000₫ |
| `tranhtoi` | Trăng Tối Acoustic | T2 30.11.2026 · 20:00 | Quận 1 | 220.000₫ |
| `gomxanh` | Gốm Xanh Biên Hoà | T3 01.12.2026 · 18:00 | Quận 1 | 120.000₫ |
| `phimcu` | Phim Cũ, Ảnh Mới | T4 02.12.2026 · 17:00 | Quận 5 | 90.000₫ |
| `maydo` | Một Buổi May Đo | T5 03.12.2026 · 15:00 | Bình Thạnh | 650.000₫ |

Không có tài khoản, dự án hay email nào được bịa: vai là **lens**, không phải một hàng dữ liệu. Không có “2 vé”,
“3 buổi của bạn” hay tên người dùng nào trong bản này.

## 9 · Kiểm

`node docs/prototypes/day-05-roles/onboarding/check-roles.mjs` → **1117 pass · 0 fail**:

- 5 vai × 4 màn (1, 7, 8, 9) × 4 khung: đúng 9 section, đúng 1 màn hiện, `data-role-lens` đúng, không tràn ngang
  (`scrollWidth === clientWidth`), không ảnh gãy, không lỗi console, không request 4xx/5xx.
- Màn 1: chữ chào + ghi chú quyền bỏ qua + nhãn bỏ qua khác nhau; **ba vai guest/member/host cho ba cặp
  (title, skip) khác nhau** và **ba CTA cuối khác nhau** (Vào Home / Xem vé của tôi / Vào Hosting).
- Màn 7: gate hiện, có “vì sao/lý do”, công tắc khoá đúng vai, host thấy `aria-checked=true`, và khối lý do
  **không bị footer che** ở cả 4 khung.
- Màn 8: khách thấy form; member/host/team/admin thấy phiên, không thấy form; phiên nói rõ quyền.
- Màn 9: có hàng “Vai”, có CTA, chỉ admin mới thấy câu lý do admin.
- 4 vai team: gate gọi đúng tên (Manager/Finance/Lane lead/Helper), chip đúng, công tắc khoá.
- Admin: dải vai bắt đầu bằng “Lý do:”.
- Đủ 9 state V3 ở khách: mỗi `#b1`–`#b9` mở đúng một màn, có tiêu đề, không tràn ngang, console sạch.
- Bấm bộ chuyển vai ở stage: đổi tại chỗ (không nhảy màn), chip đổi theo, URL ghi `role=`; chọn Team hiện hàng 4 vai; chọn Lane lead đổi chip; nút “Đăng nhập để bật” của gate sang đúng màn 8.
- Deep link `#b7` giữ vai member; `Làm lại` về bước 1, vai về Khách, xoá `bb:onboarding:role`.

Ảnh: **69 PNG của cụm này** — 16 frame bước (1, 7, 8, 9 × 390/834/1194/1440, đúng 390×844 · 834×1194 · 1194×834 · 1440×900) + 1 overview 4-up (1392×745, cùng cách chụp ngày 4, không phải frame) + 52 frame theo vai
(member/host: 1, 8, 9; team Finance + admin: 7, 9; Manager/Lane lead/Helper: 7; mỗi tổ hợp đủ 4 khung).
`frames/` là thư mục dùng chung của ngày 5: cụm discover (phiên song song) có 35 ảnh riêng ở đó.
`frames/capture.md` thì **chỉ còn cụm onboarding**: 69 dòng, mỗi ảnh một dòng kèm màn, vai, khung, script, URL và
ngày chụp; mục discover đã được tách ra theo yêu cầu "một tệp tự chứa" (ảnh discover vẫn nguyên, chạy
`discover/capture-discover.mjs` để ghi lại nhật ký riêng).

**Đã mở full-size cả 69 ảnh** (17 ảnh bước/overview + 52 ảnh vai), đúng khung ghi trong tên: 390×844 ·
834×1194 · 1194×834 · 1440×900, không ảnh nào trắng, không bị cắt, không dính chrome trình duyệt, không chồng footer.
Mỗi ảnh vai đọc được dải vai; ảnh 7 đọc được lý do khoá/mở; ảnh 9 đúng CTA của vai; bốn ảnh team đọc ra bốn phạm vi
khác nhau; ảnh admin chỉ có khi `?role=admin` và luôn có lý do. Hai lỗi tìm thấy khi soi ảnh đã sửa trong prototype
và **chụp lại**, không sửa tay ảnh:

1. Màn 8/9 của host và team ghi “Chế độ tổ chức — Tắt / Không hỏi · Tắt” cạnh thẻ phiên “Host” và CTA Hosting.
   Nay hàng tóm tắt theo vai: host “Bật · theo vai host”, team “Host của dự án”, admin “Không áp dụng”.
2. Màn 7 của team/admin vẫn hiện thẻ consent “Đang tắt” mời bật, rồi nói “không cần/không áp dụng” ngay dưới.
   Nay thẻ được ẩn với team/admin; câu hỏi đổi thành “Bạn vào bằng lời mời của dự án.” (team) và “Bạn xem bản này
   với quyền admin.” (admin).

Đã mở full-size 5 ảnh khác biệt (`01-390`, `07-390`, `08-834`, `08-1440`) và overview, rồi phóng 5× mép phải:
**không ảnh nộp nào có scrollbar hay chrome trình duyệt**. Mép phải ở 390 là màu nền đặc `rgb(20,18,14)`, ở 834/1440 là
panel/nền đồng nhất; ảnh không bị cắt. Khác biệt khi chụp lại nằm trong collage ảnh welcome (ảnh bị cắt/lệch vài px
lúc tải) và anti-alias, **không phải scrollbar**. Vì ảnh nộp đã sạch nên không chụp lại ảnh nào.

## 10 · Liên kết cụm khác

- Sống: **discover** (`../discover/index.html#b1`, `?map=all#b5`) — cụm discover của ngày 5 đã có, nên CTA “Vào Home”,
  “Mở bản đồ”, “Xem tiếp với tư cách khách” đi thẳng sang đó.
- Chưa có: `../event`, `../me`, `../host` — stage tự rơi về app thật (badge “app thật” bị `shared/v2.css` ẩn, giống
  ngày 4), **không 404**. Đây là lý do các link đó không được tính là “sống” trong lần kiểm này.
- Trong ảnh, mọi CTA vai đều mang `data-app` để rơi về `https://www.banbe.app/...` nếu cụm chưa có.

## 11 · Chưa kiểm

- Safari/iOS thật, VoiceOver, bàn phím ảo; thứ tự Tab qua **thanh chuyển vai** ở stage (nằm ngoài khung, không nằm
  trong 9 màn) chưa thử bằng bàn phím.
- Phiên đăng nhập thật, Supabase, quyền team/admin thật: tất cả là lens, không có auth nào chạy.
- iPad split view / xoay ngang, print, dark theme toàn app (chỉ hero màn 1 là tối).
- 52/69 ảnh không mở full-size; mới soi overview + 13 ảnh.
- `shared/v2.css` ẩn badge “app thật” của link trong màn (kế thừa ngày 4) — nếu ngày 8 cần nhãn, sửa ở đó, không
  sửa trong cụm này.

## 12 · Tệp

```
docs/prototypes/day-05-roles/onboarding/
  index.html           9 màn V3 + dải vai + 4 khối vai + thanh chuyển vai ở stage
  screen.css           V3 + nhịp ngày 4 + khối "Ngày 5 · lớp vai" (cuối file)
  screen.js            V3 + nhịp + ROLE module (ROLES/TEAM_ROLES, applyRole, syncRoleLayer)
  notes.md
  check-roles.mjs      1117 assertion
  capture-roles.mjs    52 ảnh theo vai
  photos/              7 ảnh thật (4 của V3 + 3 collage)
docs/prototypes/day-05-roles/frames/
  onboarding-01/07/08/09-{390,834,1194,1440}.png   16 frame (khách)
  onboarding-role-*.png                            52 frame theo vai
  onboarding-overview-1440.png
  capture.md                                       69 dòng, chỉ cụm onboarding, mỗi ảnh một dòng
```

## 2026-12-03 · review UI/UX

- Dải vai dùng chung; lưới của cụm được scope `.bb-screen .ob-rolebar` để không thua file shared nạp sau: 1 cột ở 390, 2 cột từ 700, `id line why` từ 1194. Dòng quyền dùng 12 px như 4 cụm.
- Band 48 px (khách 66) ở 390 và 30 px ở 1440; nền tối trên màn chào giữ nguyên.
- Check `check-roles.mjs` **1117/1117** trên server Node 4180; cờ đúng là `BB_BASE`, không phải `BASE`. Check bắt một lỗi thật: hộp lý do 390 guest b7 chạm footer 8 px; đã bớt 10 px đệm trên của `.ob-foot` ở 390, hộp lý do còn cách footer 2,1 px.

## 2026-12-06 · Ngày 7 — Nối liền

- **Cửa vào:** hub `?embed=1#b1`; link "Đổi gu" từ Khám phá `#b2`; link `#b8` từ Của tôi.
- **Cửa ra:** Khám phá `?foryou=1&types=…#b1` (reveal `#b5`), Khám phá `#b1` (bỏ qua), Sự kiện `#b1`/`#b9`, Của tôi `#b2`, Host `#b6`/`#b8`.
- **Mang theo:** `interests` trong `bb:onboarding:state` → `types`; `from/fb` để cụm đích vẽ nút về; scroll từng vùng.
- **Đã sửa:** CTA của reveal trỏ `?foryou=1` (trước chỉ `#b1`); 9 state và `#bN` giữ nguyên.
- **Hụt chấp nhận:** availability `#b4` và budget `#b6` chưa có đích trong Khám phá; không bịa bộ lọc mới.
- **Kiểm:** ma trận 9 state × 390/1440 không mục trượt; luồng `onb-next` nằm trong `tools/check-continuity.cjs`.

## v2 (2026-12-07)

Source: `../research/review-onboarding.md` + `../research/grill-v2.md`. Only this folder was edited. Every `#bN` state, testid and cross-cluster link is kept.

Changed
- Moments: b1 `warm` lg, b5 `cheer` md (beside the title), b9 `wink` md; the corner figure steps away on those screens.
- b1: eager/`fetchpriority=high` hero photos + `<link rel=preload>` (4 photos) + dark placeholder; the two competing small paragraphs became one 14px sentence; skip is a quiet underlined link "Xem sự kiện trước"; the footnote sits under it; collage 214px so the figure fits.
- Progress: the 9-segment bar is removed from the markup; each question shows only "Câu n/3 · …" (13px bold). b6/b7 say "· 1/2" and "· 2/2" and share one card style.
- b2–b4: the primary button is honest: "Tiếp · 2 đã chọn" when something is chosen, a quiet "Bỏ qua câu này" when nothing is. b2 sub no longer uses the feature name.
- b5: h1 "7 buổi sắp tới cho bạn" (or "N buổi hợp với bạn" once answered); CTA "Xem cả 7 buổi ở Khám phá" (all 7 are in the list, the sticky bar only hid rows 5-7); empty answers collapse to one line "Chưa có gu nào · Chọn"; the login button shows only for a guest who answered; "Thiết lập thêm" -> "Tiếp: bản tin".
- b7 (guest): one locked card ("Chế độ Host / Cần đăng nhập để bật…" + Đăng nhập), the switch card and "Vì sao khoá" are gone; more bottom padding so nothing sits under the sticky bar.
- b8: "Gửi mã 8 số" always visible (disabled until the email is valid); h1 "Đăng nhập để giữ ghế"; the repeated "không cần tài khoản" sentence removed.
- b9: the 5-row "Bỏ qua" table and check mark replaced by the figure + one sentence.
- Word list: Home -> Khám phá, Hosting / Chế độ tổ chức -> Chế độ Host, tab "Tổ chức" -> Host, Dự án / Nhóm dự án -> Bàn làm việc, hủy -> huỷ, "Gợi ý" stage button -> "Dành cho bạn"; internal links use → (the `external` icon became `forward`).
- One date format: dd.mm everywhere ("T7 28.11"), no year. Fixture date not moved.
- `text-wrap: balance` on titles; consent switch text 15px ink.

Skipped
- P1 5 (b1 dark vs cream fade into b2): b1 stays the dark welcome; no extra transition added (palette unchanged per grill #15).
- P2 24 (1440 right-hand column, photos to the right): not touched; at 1440x900 the b1 buttons still sit below the fold because the stage chrome takes ~230px, the paper scrolls.
- P2 14 (price dots on b4) and P2 23 (whole-row tap target on the b6 switch): not done.
- Whole-row b6 toggle and the b4 ruler labels left as they were.
- Old Playwright specs and `check-continuity.cjs` not re-run; they may look for "Vào Home", "Trả lời 3 câu" or the hidden login submit.

### v2 · journeys
- P0-3: with `from=event` (and `event=`) #b8 reads "Đăng nhập để giữ chỗ <tên buổi>"; "Gửi mã" shows a simulated success and a primary "Quay lại giữ chỗ" link to `../event/index.html?event=<id>#b2`.
- #b8 back: "Về Sự kiện" (from=event), "Về <cụm>" for other origins, otherwise the real previous step ("Host").
- P1-7: reveal title is "N trong 7 buổi hợp với bạn"; total 7 (open events) matches the CTA and Khám phá's "7 buổi đang mở".

## 2026-12-08 · reveal foot + dải giấy dưới tờ

- 1194: `.app-body` dưới tờ giấy dùng `--bb-paper` (trước là `--shell-desk`), nên 46 px chừa cho trợ lý lấp ló
  đọc như phần cuối của tờ chứ không phải một dải màu.
- Reveal foot: khi vai không có nút đăng nhập (Thành viên/Host/Đội/Admin), CTA chính chiếm cả hàng
  (`:has` trên `.r-foot`), không còn nửa phải trống.
- Kiểm: Playwright 1194 vai Thành viên; checker `589 pass · 0 fail`.

## 2026-12-08 · tờ giấy chạy tới mép + không đẩy chữ

- Bỏ `--nl-tip` toàn cụm: mở bubble không kéo giãn đáy tờ, không đẩy footer/chữ lên, không loé dải màu.
- Card `.ob` giữ chỗ cho hình *bên trong*: `padding-bottom: var(--nl-cover)` + footer sticky `bottom:
  var(--nl-cover)`; `.app-paper` không còn margin đáy. Ở 1194 card chạy tới mép nên nón lấp ló trên giấy;
  ở 1440 hình chỉ lấp ló 38 px ở mép dưới card (cột phải), 46 px chừa sẵn trong card, nên không che dòng
  gợi ý cuối và không đứng trên desk.
- Kiểm: Playwright 390/split/834/1194/1440 × 9 bước: mở bubble ở 390/834/1440 và các bước kiểm lại ở
  1194/split không đổi scroll/footer; card chạm mép khung ở mọi width; checker `PASS · 589 pass · 0 fail ·
  102 state loads`.
