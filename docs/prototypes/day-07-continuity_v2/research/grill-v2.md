# Tự grill · Ngày 7 v2 — từ "nối được" sang "dễ hiểu và premium"

Đầu vào là 6 bản review mắt mới trong thư mục này (`review-onboarding|discover|event|me|host|journeys.md`).
Điểm của bản gốc (rõ ràng / premium): onboarding 7/6 · discover 6/6.5 · event 8/7 · me 6/5.5 · host 6.5/6.

Cách grill theo lối grill-me: hỏi một câu, tự trả lời, rồi hỏi tiếp vào chỗ yếu nhất của câu trả lời.
Mỗi câu ghi ba ý: **căng thẳng**, **chọn**, **nếu sai thì lộ ở đâu**.

## Vòng 1 — cái gì làm người dùng thấy "đây là bản nháp"?

**1. Dải "Vai · …" là UI sản phẩm hay công cụ review?**
- Căng thẳng: cả 6 reviewer gọi nó là dev chrome. Dải này cao 64–120 px ở mọi màn, đẩy h1 xuống, và ở event b5–b7 còn nói sai ngữ cảnh ("vé thuộc về bạn" cho buổi đã huỷ). Nhưng nó là bản nộp của ngày 5 (vai).
- Chọn: **công cụ review, mặc định tắt.** Bật lại bằng nút "Dải vai" trên thanh stage hoặc `?roles=1`, lựa chọn nhớ theo trình duyệt. Màn nào cần nói "khách chưa làm được X" thì nói bằng câu của chính màn đó (banner khách, nút "Đăng nhập để giữ chỗ").
- Nếu sai thì lộ ở: màn nào chỉ báo vai qua dải sẽ thành câm. Fixer từng cụm phải kiểm ở vai khách xem còn một tín hiệu trong app không.
- Đã làm: `shared/roleband.css` (đặt trong `stage.css`) ẩn `.rb-band` và `.rolepanel` khi không có `html[data-roles-band]`. `shared/stage.js` thêm nút "Dải vai".

**2. Mascot nón lá: sticker góc hay một nhân vật?**
- Căng thẳng: chủ dự án đã xin "to rõ như Muse của Meta". Reviewer thấy hình 40–64 px nằm ở góc, đè CTA (event b2), đè giá (discover b1) và đè hàng cuối (host).
- Chọn: **hai vai.** Khoảnh khắc (moment) là nhân vật lớn 96/128/168 px, có quầng rơm thở và trôi chậm, đứng giữa màn trống, màn chào và màn vui (vé sẵn sàng). Trợ lý góc giữ vai giúp đỡ, to lên một chút (64–72), và **tự lui** khi màn có moment hoặc màn tự đánh dấu `data-nonla-quiet` (bước trả tiền, giữ chỗ, tiền).
- Nếu sai thì lộ ở: hai mascot cùng lúc, hoặc moment xuất hiện ở màn công việc (form, tiền). Luật: moment chỉ ở màn trống, chào, hoặc ăn mừng. Tối đa một moment mỗi màn.
- Đã làm: API `<div data-nonla-moment="cheer" data-size="lg" data-say="…">` trong `nonla.js` + `nonla.css`, giảm chuyển động khi người dùng bật reduce motion.

**3. Chuỗi lộ code: "#b1", "projectRoleMatrix.js dòng 17-18", "organizerAccount", "1/9".**
- Chọn: xoá hết khỏi điện thoại. Bộ đếm bước thuộc về caption stage.
- Nếu sai thì lộ ở: checker có thể đang tìm "1/9". Fixer chạy checker sau khi xoá.

**4. Khung stage ở viewport 390 thật làm điện thoại co còn 0.49.**
- Chọn: caption thành một hàng vuốt ngang khi màn hẹp hơn 760 px, ẩn hint và crumb, nút trạng thái có kiểu pill chung. Đã làm trong `stage.css`.

## Vòng 2 — hỏi tiếp vào chỗ yếu của vòng 1

**5. Tắt dải vai thì màn 1440 của event mất panel "Quyền của…". Cột phải có trống không?**
- Chọn: chấp nhận. Fixer event kéo stub hoặc tóm tắt lên thay vào, và cap hero ở 420 px.

**6. Moment đặt ở màn nào (đúng một màn mỗi chỗ)?**
- Onboarding: b1 (chào, warm, lg), b5 (reveal, cheer, md), b9 (xong, wink, md).
- Discover: các trạng thái rỗng b2, b4, b5 khi 0 kết quả (thinking hoặc curious, md).
- Event: b4 vé sẵn sàng (cheer, sm, đặt cạnh QR, không đẩy QR xuống dưới màn), b8 hết hạn giữ chỗ (thinking, md).
- Me: b1 lịch trống (cozy, lg), b3 hộp thư trống (listening, md), b8 khách (wink, md).
- Host: b7 trống (focus, md).
- Màn có quiet: event b2, b3; host b4, b8, b9.
- Nếu sai thì lộ ở: moment ở event b4 có thể đẩy QR xuống. Luật: QR luôn nằm trong màn đầu.

**7. Một từ cho một khái niệm. Danh sách chốt:**

| Khái niệm | Dùng | Bỏ |
| --- | --- | --- |
| Feed chính | **Khám phá** | Home (chữ hiển thị) |
| Gợi ý theo gu | **Dành cho bạn** | Gợi ý (khi là tên feed), For You |
| Người tổ chức (vai) | **Host** | Chủ nhà, Chủ sự kiện, Tổ chức (khi là vai) |
| Tên host trong fixture | **Nhà Chung** | — |
| Không gian đội của một buổi | **Bàn làm việc** | Hub, Project Hub |
| Tiền và cửa | **Tiền & cửa** | Money & door, Tiền & cổng |
| Hộp thư | **Hộp thư** · đếm "cuộc trò chuyện" | Hoạt động · cuộc |
| Chế độ host trong tài khoản | **Chế độ Host** | Chế độ tổ chức, Hosting |
| Chính tả | **huỷ**, **banbe** (thường) | hủy, Banbe |
| Link nội bộ | mũi tên → | ↗ (chỉ dùng cho link ra ngoài app) |

- Nếu sai thì lộ ở: `check-continuity.cjs` có bài "một từ". Fixer sửa checker nếu nó đang khoá từ cũ, và ghi lại vào đây.

**8. Ngày fixture cũ (28.11) trong khi hôm nay là 07.12.**
- Căng thẳng: dời ngày ở cả 5 cụm và fixture thì rủi ro cao, lợi ích chỉ là cảm giác.
- Chọn: **không dời.** Đồng hồ của prototype đứng ở T7 28.11.2026, và caption stage nói rõ điều đó ("Giờ prototype: T7 28.11.2026"). Trong một cụm thì chỉ dùng một định dạng ngày.

**9. Buổi đã huỷ hoặc hết chỗ nằm trong feed chính (discover).**
- Chọn: buổi huỷ ra khỏi feed. Buổi hết chỗ xuống cuối và mờ đi, để vẫn có tín hiệu "buổi hot".

**10. Map 0 pin.**
- Chọn: vẫn hiện pin của khu gần nhất ở dạng mờ, kèm một CTA "Xem N buổi ở <khu>". Không để ngõ cụt.

## Vòng 3 — cái gì sai âm thầm, khi test vẫn xanh?

**11. Mang vai qua cụm.** Thành viên đi từ Lịch sang Khám phá bị rơi về Khách. Đã sửa trong `continuity.js` `decorate()`: chỉ mang `role` vào discover và me (event và host giữ vai theo state).

**12. Dải vai ẩn nhưng JS vẫn đo chiều cao.** Event đặt `--roleband-h` từ `offsetHeight`. Khi `display:none` thì giá trị là 0, đúng. Fixer event vẫn phải kiểm khoảng hở trên hero.

**13. Mascot góc lui khi có moment, nhưng moment ở ngoài màn (đã cuộn qua) thì sao?** `visible()` dùng rect của phần tử, không phải viewport. Khi đã cuộn qua, góc vẫn lui. Chấp nhận, vì một màn chỉ cần một nhân vật.

**14. Sticky CTA và dock cắt chữ giữa dòng.** Luật chung: vùng cuộn có `padding-bottom` ít nhất bằng chiều cao thanh đáy + 24, và có mặt nạ mờ 24 px ở mép trên dock. Mỗi cụm tự làm trong `screen.css` của mình.

**15. Có ai trông lại tông tối của onboarding b1 so với các màn kem?** Giữ b1 tối (đó là màn chào), nhưng moment nón lá lớn và một chuyển cảnh sang kem nối hai thế giới. Không đổi palette.

## Chia việc (theo quyền sở hữu file)

- **Mình (luồng chính):** `shared/*` (moment, dải vai, stage, continuity), hub `index.html`, tài liệu, vault.
- **Fixer từng cụm (Sonnet, mỗi cụm một agent):** chỉ sửa trong `<cụm>/`. Discover sở hữu cả `discover/shared/`. Đọc `review-<cụm>.md` và file này. Làm hết P0 và P1, P2 khi rẻ. Không đổi hash `#bN`, không thêm state.

## Vòng 4 — sau khi chạy checker và tự bấm (bắt lỗi của chính mình)

**16. Câu 5 sai một nửa.** `.rolepanel` của Sự kiện không chỉ là lời giải thích: với Host, đội và admin nó chứa
**hành động thật** (mở bàn làm việc, check-in, gỡ sự kiện). Checker 2g bắt được khi link sang Host biến mất.
Sửa: chỉ ẩn panel ở vai khách, thành viên và người được mời. Vai có việc thì giữ panel.

**17. Nón lá lui nhưng chỗ của nó vẫn bị giữ.** Ở vé #b4, vùng cuộn vẫn dừng ở `--nl-cover` (118 px), nên đáy vé
bị cắt. Sửa trong `nonla.js`: khi lui vì có moment hoặc vì quiet, `--nl-cover` về đúng đỉnh thanh đáy (hoặc về 0).

**18. Scroll "lệch" 300 → 155 không phải lỗi app.** Playwright tự cuộn để thẻ vào tầm nhìn trước khi bấm. App lưu
và trả đúng vị trí lúc bấm. Sửa checker: đo sau khi cuộn tới thẻ.

**19. Pill "Về <cụm> · b5" là mã dev.** v2 ghi tên màn ("Về Onboarding · Gợi ý"), lấy từ trail. Checker đổi theo.

**20. Back nhiều bước.** Mỗi lần qua cụm, trail lưu nguyên query của trang vừa rời (vai, tab, gu và chính `from` của
nó). Nhờ vậy Back dựng lại đúng trang và trang đó vẫn biết đường về của nó: hết ping-pong, hết cảnh Back xong
thành Khách.
