# Khám phá · app hiện tại vs prototype V3 · plan

Ngày: 2026-11-30. Đối chiếu app thật (www.banbe.app, khách, 390 và 1440) với `day-03-states_V3/discover/`.
Quyết định do owner chốt qua 7 câu hỏi (cách /grill-me). Lượt này **chỉ viết plan**; chưa sửa code.

## 1. So sánh nhanh

| Phần | App hiện tại | Prototype V3 | Tốt hơn |
| --- | --- | --- | --- |
| Header | Logo, "Mọi nơi ▾", 3 icon tròn (tìm, bản đồ, ⚙) | Logo, chip khu vực, nút chữ "Bản đồ" | V3 (rõ chữ), **lấy ⚙ của app** |
| Tìm | Icon kính lúp | Thanh tìm 48px | V3 |
| Thời gian | Tab gạch chân "Tối nay · Cuối tuần · Tất cả", mặc định Tất cả | Chip có số, mặc định "Cho bạn" | Chip V3 + **logic của app** |
| Khách | Thẻ "Bạn đang xem với tư cách khách" chiếm ~190px | Không banner; hỏi đăng nhập khi bấm ♡ / Giữ chỗ | V3 |
| Khối đầu | Pager vuốt ngang trên dải tối, chữ đè ảnh, chấm trang, ló mép | Cột card lớn | **Pager của app**, chữ dưới ảnh |
| "Trực tiếp" | Chữ chạy Pulse + ❙❙ | Không có | V3 (bỏ) |
| Theo loại | Lưới 6 ô, chiếm ~nửa màn, loại 0 bị mờ | Chip "Loại ▾" | V3 + **dải icon gọn** |
| Danh sách | Hàng gọn "Gần bạn" (ảnh 80px), 4–5 buổi/màn | Card lớn, ~1,5 buổi/màn | **App**, chữ to hơn |
| Buổi đã đóng | Ẩn | Card lớn nền sọc | Mới: **hàng gọn ở cuối ngày** |
| Cuối feed | Thẻ "Xem trên bản đồ · 4 sự kiện" | Không | **App** |
| Cuộn | Header gập, pill "Tất cả · Mọi nơi" | Header cố định | **App** |
| Trống | (không xem được ở khách) | 1 câu, 1 nút, "Gần nhất" | V3 (giữ) |
| Chữ | Kicker VIẾT HOA tracking rộng, nhiều chữ 11–12px | Sàn 13px, kicker thường | V3 |

## 2. Quyết định đã chốt

1. **Khối đầu = pager vuốt ngang**, 3–5 buổi sắp diễn ra (đang mở, không hết chỗ/huỷ). Ảnh 4:3 bo góc, **chữ dưới ảnh trên nền giấy** (tên 22px serif, giờ 15px, giá · chỗ 15px đậm), ♡ 44px, chip ngày trên ảnh. Không dải nền tối.
2. **Dưới pager = danh sách gọn** kiểu app, nhóm theo ngày ("Hôm nay", "Mai", "T4 2.12"). Mỗi hàng: ảnh 88px; giờ · loại 13px; tên 17px; khu vực · giá · chỗ 15px; ♡ 44px; cả hàng là nút (≥ 88px cao).
3. **Theo loại = chip "Loại ▾" + dải icon gọn** cao 72px, vuốt ngang, nằm giữa pager và danh sách. Ô: icon 20 + tên + số buổi. Chỉ loại có buổi.
4. **Không có dòng "Trực tiếp".** Tín hiệu xã hội chỉ đặt trên card khi có số thật ("còn 3 chỗ").
5. **Chip thời gian của V3, logic của app:** khách / chưa trả lời sở thích → "Tất cả · Tối nay · Cuối tuần · Loại", mặc định Tất cả; đã trả lời → "Cho bạn · Tối nay · Cuối tuần · Loại".
6. **Buổi đã đóng** (hết chỗ, đã huỷ) xuống cuối danh sách của ngày đó, hàng gọn mờ có nhãn "Hết chỗ" / "Đã huỷ". Không bao giờ vào pager.
7. Lấy thêm từ app:
   - **Thẻ "Xem trên bản đồ · N buổi cùng kết quả"** cuối feed (bản đồ mở giữ bộ lọc).
   - **Header gập khi cuộn** qua 72px: một hàng mỏng, pill giữa "Tất cả · Sài Gòn" bấm để đổi nhanh (theo note 95).
   - **Pager ló mép + chấm trang.**
   - **Nút ⚙ cài đặt** 40px ở header (owner chọn giữ). Header: logo · chip khu vực · [Bản đồ] · ⚙.

Đề xuất của manager (chưa hỏi, áp dụng nếu owner không đổi): ở ≥1100px pager thành **hàng 3 card không vuốt**,
dải loại thành một hàng chip, danh sách gọn chia **2 cột** trong khung 1200px; 834 = pager vuốt + danh sách 1 cột rộng 680px.

## 3. Việc cần làm (chỉ trong `day-03-states_V3/discover/`)

| # | Việc | File | Effort |
| --- | --- | --- | --- |
| 1 | Header: thêm ⚙ 40px (mở `../me/index.html#b7`); giữ chip khu vực + "Bản đồ" | `screen.js` header render, `screen.css` | S |
| 2 | Chip thời gian theo lens: khách/không sở thích → "Tất cả" mặc định | `screen.js` PRESETS + tabs | S |
| 3 | Pager: markup, scroll-snap ngang, ló mép 24px, chấm trang theo `scrollLeft`, ♡ | `screen.js` homeHTML, `screen.css` | M |
| 4 | Dải loại 72px (thay `typerow` mở rộng); chip "Loại ▾" vẫn mở bộ lọc | `screen.js`, `screen.css` | S |
| 5 | Danh sách gọn nhóm theo ngày; buổi đóng xuống cuối ngày, nhãn trạng thái | `screen.js` cardHTML → rowHTML, `screen.css` | M |
| 6 | Thẻ "Xem trên bản đồ" cuối feed, giữ bộ lọc khi mở map | `screen.js` (openMap), `screen.css` | S |
| 7 | Header gập > 72px (hysteresis 24px), pill đổi nhanh | `screen.js` scroll listener trên `.sh-main`, `screen.css` | M |
| 8 | Wide: pager → 3 card tĩnh; danh sách 2 cột; 834 một cột 680px | `screen.css` container queries | S |
| 9 | Áp danh sách gọn cho Browse (#b3), "Gần nhất" ở trạng thái trống, Đã lưu (#b6), Host (#b7) | `screen.js` | S |
| 10 | Cập nhật `check-states.mjs` theo bố cục mới | `check-states.mjs` | S |

Không đụng: `shared/*`, các cụm khác, V1/V2, `src/`, `ios/`.

## 4. Kiểm tra sau khi làm

- 7 state × 375 / 390 / 834 / 1440, `?embed=1`, tải mới từng state: không lỗi console, không tràn ngang, không ảnh hỏng, không chữ < 13px trong khung (trừ nhãn dock), vùng chạm ≥ 44px, ≤ 1 nút chính mỗi màn.
- Ở 390 #b1: thấy pager + dải loại + ít nhất 1 hàng danh sách trong màn đầu (≤ 844px).
- Luồng: vuốt pager → chấm trang đổi; chạm card/hàng Bữa Chay → event#b1 (khách #b9, host #b11); chạm buổi khác → sheet; ♡ khi là khách → sheet đăng nhập; thẻ bản đồ → map giữ bộ lọc; cuộn > 72px → header gập, pill đổi nhanh hoạt động; buổi hết chỗ/huỷ ở cuối ngày.
- Bộ kiểm 51 state của V3 vẫn sạch.

## 5. Ghi nhận về app thật (ngoài phạm vi prototype)

- Home của app ở 390: chữ của khối phía dưới ("…theo loại", "Xem tất cả 4") **hiện xuyên qua dock** khi cuộn. Nền dock quá trong, hoặc nội dung không chừa đáy. Nên kiểm trong `src/` (dock + padding đáy của Home).
- Kicker VIẾT HOA tracking rộng và chữ 11–12px trên Home app (giờ · loại, "THỨ HAI, 30 THÁNG 11") trái với thang chữ đã chốt cho prototype.
- Ảnh thư viện của sự kiện production (Notre-Dame cho "Một Buổi May Đo") đọc như châu Âu, không phải Sài Gòn.
