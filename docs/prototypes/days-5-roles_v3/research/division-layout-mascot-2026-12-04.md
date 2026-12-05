# Division · layout rộng + hệ biểu cảm nón lá

- Ngày: 2026-12-04
- Công cụ: Hermes `frontend` v0.23.6 (`hermes -p frontend chat --oneshot -Q --format text --query-file`).
- Phạm vi: chỉ nghiên cứu division/layout và interaction; không cho bot đọc hay sửa code.
- Người áp dụng: đã đọc output, chọn lọc nguyên tắc và tự chỉnh prototype V3.

## Output Hermes (nguyên văn)

# Nguyên tắc division và linh vật cho "quiet paper"

Đây là nghiên cứu thuần, chưa đọc repo. Các số đo là khuyến nghị, chưa kiểm trên thiết bị (UNVERIFIED).

## 1. Browse/Danh sách ở 1440px

Nguyên tắc nền:
- Dòng chữ tối đa 60–72 ký tự (khoảng 560–640px). Chỉ cột chữ bị giới hạn, còn trang thì không.
- Chiều rộng thừa dùng làm lề giấy và một cột phụ có chức năng thật, không phải lưới thẻ đều.
- Danh sách theo ngày là nhịp đọc dọc. Ngày là mốc, sự kiện là dòng.
- Nền giấy `#f7f3ea` chạy full-bleed. Chỉ nội dung được đặt vào khung.

### Phương án A: Sổ lịch hai cột (ngày bên trái, sự kiện bên phải)

- Khung tối đa 1040px, canh giữa. Cột ngày 160px, gutter 40px, cột sự kiện tối đa 640px, và 200px còn lại để trống làm lề.
- Cột ngày dùng serif lớn ("Thứ Sáu 4") và dính (sticky) theo nhóm. Cột sự kiện là các dòng ngang gồm ảnh nhỏ 96px, tiêu đề serif, nơi chốn và giờ.
- Chọn khi: mỗi ngày có 1–3 sự kiện, tổng từ 8 item trở lên, ưu tiên đọc tuần tự.
- Nhóm 1 item: dòng đó vẫn nằm cạnh nhãn ngày, nên không còn nửa phải trống. Chiều cao nhóm tối thiểu bằng nhãn ngày (khoảng 88px).
- Lưu ý: cách này bỏ hẳn chia 2 cột trong từng nhóm, đây là lỗi gốc của vấn đề hiện tại.

### Phương án B: Dòng chính + cột phụ "Gợi ý"/bản đồ nhỏ

- Dòng chính 640px, gutter 56px, cột phụ 320px sticky, tổng khoảng 1016px. Cột phụ chứa bộ lọc đang bật, bản đồ nhỏ của vùng đang xem, và "Đã lưu gần đây".
- Chọn khi: có từ 12 item trở lên và người dùng thường lọc theo khu vực hoặc loại. Cột phụ phải có việc thật để làm.
- Nhóm 1 item: giữ nguyên dòng đơn trong cột chính, không ghép đôi.
- Dưới 1100px thì cột phụ gập thành thanh lọc ở trên.
- Nhân vật nón lá vẫn nằm trong app bar, không chuyển xuống cột phụ.

### Phương án C: Biên tập không đối xứng (một "nổi bật" + danh sách)

- Hàng đầu có 1 sự kiện nổi bật rộng 720px (ảnh lớn, tiêu đề serif lớn) lệch trái, và bên phải 320px là "Sắp tới trong tuần" dạng danh sách chữ. Phần dưới là danh sách một cột 640px, canh trái cùng trục với hàng đầu. Tổng khoảng 1080px, gutter 40px.
- Chọn khi: từ 5 item trở lên, trong đó có ít nhất 1 sự kiện đáng làm điểm nhấn, và trang cần "có hồn" hơn tính tiện ích.
- Nhóm 1 item: xếp theo trục dọc, không cần đối trọng.
- Rủi ro: điểm nhấn phải thay đổi theo dữ liệu, không thì thành banner quảng cáo.

### Cách chọn một phương án

- Chọn A mặc định. Nó sửa đúng lỗi, ít phụ thuộc dữ liệu và ít code nhất.
- Thêm B khi cột phụ có chức năng thật.
- Chỉ dùng C ở Home hoặc đầu trang Browse, không dùng cho cả danh sách.

### Quy tắc chung

- Ngưỡng chia khung: dưới 720px một cột, từ 720 đến 1100px một cột 640px canh giữa, từ 1100px trở lên dùng A/B/C.
- Không tăng cỡ chữ theo viewport. Chữ nội dung giữ 15–16px, tiêu đề serif tối đa 28–32px.
- Không dùng lưới thẻ đều 3–4 cột, vì sẽ thành lưới hành chính.
- Khoảng cách dọc giữa các nhóm ngày là 40–48px, giữa các dòng trong nhóm là 16px.
- Mỗi nhóm chỉ có một đường kẻ mảnh phía trên (1px, mực ở độ mờ thấp), không dùng ô viền.
- Ngày không có sự kiện thì ẩn, không hiển thị nhóm rỗng.

## 2. Hệ biểu cảm linh vật nón lá

### Nguyên tắc

- Linh vật chỉ ở trong chrome, kích thước 28–36px, và chỉ dùng mực cùng clay đã có.
- Biểu cảm đổi theo trạng thái màn hình, không đổi theo thời gian.
- Chỉ dùng 3 trục chuyển động: nghiêng nón, chớp mắt (dấu chấm trên vành) và nhún nhẹ. Không có tay chân, không có chữ chạy.
- Mỗi màn hình có đúng một biểu cảm, và chỉ đổi khi trạng thái đổi.

### Bảng 8 biểu cảm

- **Nghỉ (rest):** nón thẳng, mắt mở. Là biểu cảm mặc định, dùng ở Home và Profile.
- **Chào (greet):** nón nghiêng 8° sang phải, một lần chớp. Dùng ở Onboarding bước 1 và khi mở app lần đầu mỗi phiên.
- **Tò mò (curious):** nón nghiêng 6° sang trái, mắt hơi lệch về phía nội dung. Dùng ở Onboarding các câu hỏi và Host khi bắt đầu tạo sự kiện.
- **Tìm (look):** nón hơi ngẩng, mắt nhìn ra ngoài. Dùng ở Map, và gợi ý bấm vào vùng bản đồ.
- **Trống (empty):** nón hơi cúi, mắt nửa nhắm. Dùng ở Empty (không kết quả) và Saved khi chưa có gì.
- **Mời (invite):** nón thẳng, một chấm clay nhỏ cạnh vành. Dùng ở Saved dành cho khách, cùng nhãn "Gợi ý" gắn với bước đăng nhập.
- **Vui (pleased):** mắt cong, nhún nhẹ một lần. Dùng ở Event Ticket khi giữ chỗ thành công và Host khi đăng sự kiện xong.
- **Lặng (quiet):** mắt khép, nón thẳng. Dùng khi đang tải hoặc thao tác chờ, và ở hồ sơ khi đang chỉnh sửa.

### Vi mô chuyển động

- **Idle:** nón dịch 1px theo trục dọc, chu kỳ 4s, easing `ease-in-out`, chỉ bắt đầu sau 6s đứng yên và dừng ngay khi người dùng cuộn.
- **Blink:** 120ms đóng và 120ms mở, cách nhau ngẫu nhiên 5–9s. Tuyệt đối không chớp đồng bộ giữa các màn hình.
- **Tilt:** 240ms, `cubic-bezier(.2,.8,.2,1)`, tối đa 8°, trả về 0° sau khi đổi biểu cảm.
- **Pop:** scale 1 → 1.08 → 1 trong 280ms, easing `cubic-bezier(.3,1.4,.5,1)`. Chỉ dùng cho "Vui", tối đa một lần mỗi sự kiện.
- **Đổi biểu cảm:** chuyển cross-fade 160ms, không biến hình giữa các biểu cảm.

### Quy tắc để không "quá lố"

- Không quá 1 chuyển động nổi bật mỗi màn hình mỗi lần vào, và không lặp lại khi quay lại màn hình trong cùng phiên.
- Bong bóng chỉ mở khi chạm. Nhãn "Gợi ý" chỉ xuất hiện ở các bước quyết định (đăng nhập, giữ chỗ, đăng sự kiện).
- Mỗi gợi ý chỉ hiện một lần cho mỗi người dùng. Chạm lại sẽ hiện nội dung khác hoặc thu về dấu chấm, không lặp câu cũ.
- Bong bóng gói trong 1 câu, tối đa 90 ký tự, nằm dưới app bar và không che nút hay nội dung chính.
- Tôn trọng `prefers-reduced-motion`: tắt idle, tilt và pop, chỉ giữ cross-fade. Biểu cảm vẫn đổi bằng ảnh tĩnh.
- Không âm thanh, không rung. Không dùng linh vật cho lỗi nghiêm trọng hay thanh toán (dùng chữ thẳng).
- Kiểm tra: nếu che đi linh vật mà màn hình vẫn dùng được và không thiếu thông tin, thì linh vật đang ở đúng vai trò.

## Việc tiếp theo

- Nếu muốn kiểm trên prototype, tôi đề xuất dựng phương án A ở 1440 và 1024 rồi chụp màn hình so sánh. Tôi chưa chạy bước này.

## Đã áp dụng trong V3

- **Browse/List rộng:** bỏ trần 680px ở 1100+; `.view` dùng 1200px, cùng trục với header. (Đợt 1 dùng `auto-fit` nên nhóm 1 sự kiện chiếm trọn hàng; **đợt 2 đã thay đổi**: nhóm 1 sự kiện co về 680px canh trái, xem `division-single-row-mascot-2026-12-04.md`.) Nhóm nhiều sự kiện vẫn chia hai cột.
- **Bài học A (sổ lịch):** giữ nhịp ngày → dòng, không dựng lưới thẻ đều; chỉ phần nội dung bị giới hạn bề ngang, nền giấy chạy full-bleed.
- **Stage 1440:** ở viewport ≥1440, khung 1440 dùng hết bề ngang thay vì thu nhỏ và chừa hai dải desk trống; caption/role/step vẫn còn, app tự cuộn bên trong.
- **Biểu cảm:** 9 biểu cảm trong một sprite (calm, warm, curious, thinking, wink, focus, cheer, cozy, listening), map theo cụm + bước + role và theo view thực tế (Browse đã lưu, Search, Map, Empty). Một linh vật, một bubble, chỉ mở khi chạm.
- **Chuyển động:** idle rất nhẹ 6.4s; pop 240ms khi đổi biểu cảm; bubble mở thì nghe (listening); `prefers-reduced-motion` tắt idle/pop/transform. Không âm thanh, không tự mở bubble.

## Giữ lại có chủ ý (khác khuyến nghị Hermes)

- Giữ mascot 40px thay vì 28–36px: đây là kích thước đã được duyệt và cần đủ rõ để thấy biểu cảm; không giảm theo khuyến nghị nghiên cứu.
- Không thêm màu mới, không thêm linh vật thứ hai, không tự động mở bubble, không đổi copy gợi ý hiện có.
- Không dùng blink tự động vì sprite tĩnh; thay bằng biểu cảm theo trạng thái + idle/pop tiết chế.
