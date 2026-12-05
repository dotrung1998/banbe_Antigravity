# Nguồn nghiên cứu · Ngày 5 · Khám phá

Ảnh nguồn: không có. Các nguồn dưới đây được đọc để lấy **nguyên tắc**, không dán
màn hình hay copy pixel. Ngày đọc ghi cạnh từng nguồn; nguồn ngoài của discover
đã dùng từ Ngày 4, hai nguồn vai đọc mới cho Ngày 5.

| Nguồn | URL | Ngày đọc | Dùng cho |
| --- | --- | --- | --- |
| Luma Discover | <https://lu.ma/discover> | 2026-11-29 | Dòng chảy ngày/khu vực, tab rõ nghĩa, card đủ giờ/địa điểm/giá, empty state có lối ra |
| Airbnb | <https://www.airbnb.com/> | 2026-11-29 | Map và list cùng một tập kết quả; bong bóng đếm được; sheet thay vì chuyển trang |
| Linear — Members and roles | <https://linear.app/docs/members-roles> | 2026-12-02 | Vai ít nhưng rõ; quyền viết thành việc làm được, không bằng màu |
| GitHub — Repository roles for an organization | <https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/repository-roles-for-an-organization> | 2026-12-02 | Thang quyền Read → Triage → Write → Maintain → Admin; quyền phá huỷ chỉ ở Admin |
| Trong nhà — V3 / Ngày 4 discover | `docs/prototypes/day-04-motion/discover/` | 2026-12-02 | Vỏ, 7 state, dữ liệu, URL, nhịp, bản tĩnh |
| Trong nhà — archive Home / Map | `docs/prototypes/archive/banbe-home-v3.2-standalone.html`, `archive/map-options-v5.html` | 2026-11-29 | Đối chiếu band Home và sheet map; không hồi sinh option đã bỏ |
| Trong nhà — note khách / đội / admin remove | `.claude/notes/48-ux-psychology-friction-pass.md`, `.claude/notes/76-event-project-hub.md`, `.claude/notes/54-admin-event-removal.md` | 2026-12-02 | Khách chỉ đọc Home/Map/Event; bốn vai đội; remove có điều kiện, lý do, lịch sử |

## Đã áp vào đâu

- **Luma / Airbnb** → giữ nguyên bảy state và grammar discover của Ngày 4; không
  thêm tab giả, không thêm “Search here”, bong bóng vẫn là số dòng.
- **Linear** → tám vai có tên và một câu việc; bảng quyền 5 việc × 8 vai; dải vai
  bằng chữ trên mọi view.
- **GitHub** → tách `Sửa` khỏi `Remove`; team chỉ sửa phần việc của mình; remove
  chỉ Admin và chỉ khi không còn vé/hoàn tiền/tranh chấp.
- **Trong nhà** → giữ đúng 7 state V3, `#b1` guest, `#b6` saved, `#b7` host; không
  sửa `src/`, `ios/`, migration.

## Không lấy

- Không copy logo, màu, chữ, widget đặt chỗ, bản đồ nền của Luma/Airbnb.
- Không copy tên role hay bảng quyền của Linear/GitHub; chỉ lấy cách tách quyền.
- Không dựng màn hình bịa hay backend giả; mọi ảnh dùng dữ liệu trong `screen.js`.

---

# Nguồn nghiên cứu · Ngày 5 · Onboarding & first-run

Đọc **2026-12-02**, lấy từ `../RESEARCH-SOURCES.md › onboarding`. Không dán màn hình, không copy pixel.
Ảnh nguồn: không có (chỉ lấy nguyên tắc).

| Nguồn | URL | Ngày đọc | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- | --- |
| NN/g · Mobile-App Onboarding: An Analysis of Components and Techniques | <https://www.nngroup.com/articles/mobile-app-onboarding> | 2026-12-02 | Bỏ qua được thì nên cho bỏ qua; onboarding đắt sự chú ý; khoe tính năng ở lần đầu thường bị skip | Nút bỏ qua ở mọi màn hỏi; giá trị trước khi đăng nhập; vai không thêm bước | Tour dài, màn chào tính năng |
| NN/g · Onboarding Tutorials vs. Contextual Help | <https://www.nngroup.com/articles/onboarding-tutorials> | 2026-12-02 | “Push revelation” bị bỏ qua vì không đúng ngữ cảnh; giải thích nên nằm ngay chỗ dùng | Lý do quyền nằm trong gate màn 7 và phiên màn 8 | Pop-up tour, màn “bạn là ai” riêng |
| Luma Help · Adding Hosts and Managers to Your Event | <https://help.luma.com/p/adding-hosts-and-managers-to-your-event> | 2026-12-02 | Host/Manager/Check-in-only là tên vai + phạm vi nói bằng chữ, cấp theo từng người | Gọi đúng tên vai team + phạm vi ngay trong câu | Không copy UI quản lý host của họ |

## Đã áp vào đâu

- **NN/g (bỏ qua)** → giữ nguyên nút bỏ qua ở màn 1/2/3/4 và đường “Xem tiếp với tư cách khách” ở màn 8; vai chỉ
  là lớp chữ, không thêm màn.
- **NN/g (contextual help)** → lý do khoá/mở công tắc tổ chức nằm ngay trong khối `.role-gate` màn 7, không mở sheet
  hay tour riêng.
- **Luma** → bốn vai team được gọi tên + phạm vi (Manager/Finance/Lane lead/Helper) trong gate và phiên.
- **Trong nhà** → copy nguyên 9 state V3/day-04; chỉ thêm dải vai và bốn khối; không sửa `src/`, `ios/`, migration.

## Không lấy

- Không copy màu, logo, widget hay màn quản lý host của Luma; không dựng màn “chọn bạn là ai” như Luma.

---

# Nguồn nghiên cứu · Ngày 5 · Cụm Của tôi (Schedule · Inbox · Account)

Đọc **2026-12-02**, lấy từ `../RESEARCH-SOURCES.md › me`. Không dán màn hình, không copy pixel.
Ảnh nguồn: không có (chỉ lấy nguyên tắc).

| Nguồn | URL | Ngày đọc | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- | --- |
| Notion Calendar · Time zones | <https://www.notion.com/help/time-zones> | 2026-12-02 | Lịch nói múi giờ của người xem ngay cạnh lưới; tháng/tuần là một cặp chuyển; “Hôm nay” luôn một chạm | Dòng “Giờ Sài Gòn (GMT+7)”, nút Hôm nay, cặp tuần trước/sau | Nhiều múi giờ song song (banbe đã có `tz` theo sự kiện) |
| Notion Calendar · Keyboard shortcuts | <https://www.notion.com/help/notion-calendar-keyboard-shortcuts> | 2026-12-02 | T = hôm nay, J/K = tuần/tháng; lịch dùng được bằng bàn phím | Nút Hôm nay + điều hướng tuần có `aria-label` | Bộ phím tắt đầy đủ, vì state V3 chưa có và mission cấm đổi grammar |
| Linear · Inbox | <https://linear.app/docs/inbox> | 2026-12-02 | Hộp thư tách “cần chú ý” khỏi “cập nhật”, giữ danh sách khi mở một mục, có lọc chưa đọc | Danh sách ở nguyên khi mở thread; chấm chưa đọc + số đếm; chip Tất cả/Chưa đọc | Tab Priority, snooze, bulk actions — banbe chưa có mô hình đó |
| Trong nhà · `day-04-motion/me`, `src/screens/{Schedule,Inbox,Chat,Account}.jsx`, note 48, note 76 | — | 2026-12-02 | Chín state, câu chữ, số liệu, chuyển động đã duyệt; guest chặn ở client; team bốn vai; tiền/cửa vào kiểm owner chứ không kiểm vai dự án | Toàn bộ 9 state, bốn sự kiện, hai thread, hàng quản trị thật | Không bê pixel từ `schedule-stages_v5` / `archive/schedule-options-v1`; chỉ đọc so ngữ pháp |

## Đã áp vào đâu

- **Notion Calendar (múi giờ + Hôm nay)** → dòng “Giờ Sài Gòn (GMT+7)” dưới lưới tuần, nút “Hôm nay” giữ nguyên chỗ
  ở đầu màn; không thêm bộ chọn múi giờ thứ hai.
- **Notion Calendar (bàn phím)** → chỉ giữ `aria-label` cho tuần trước/sau và nút Hôm nay; không thêm J/K/T vì V3
  chưa có và mission yêu cầu giữ grammar.
- **Linear Inbox (danh sách + đọc)** → ở 834+ danh sách hội thoại đứng yên khi tờ đọc đổi; chấm chưa đọc + “1 chưa
  đọc” đếm thật; chip Tất cả/Chưa đọc. Không dựng tab Priority hay snooze.
- **Trong nhà** → giữ nguyên 9 state V3/day-04; chỉ thêm dải vai, block host/team/admin và bảng quyền; không sửa
  `src/`, `ios/`, migration.

## Không lấy

- Không copy màu, logo, widget hay màn quản lý lịch của Notion/Linear.
- Không thêm state thứ 10, không thêm màn “chọn vai” riêng, không biến `?role=` thành deep link công khai.
- Không coi ẩn tab/hàng là quyền: năm chỗ UI-only được ghi rõ trong `notes.md` và trong bảng quyền của prototype.
