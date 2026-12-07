# Review onboarding (day-07-continuity, #b1..#b9)

Chụp bằng Playwright: 390×844 (`?embed=1`, chỉ phần điện thoại), 1440×900 (stage đầy đủ), cộng một lượt bấm CTA b1→b5.
Nguồn: `onboarding/index.html`, `screen.css`, `screen.js`, `shared/roleband.css`.

**Verdict**
- Clarity 7/10: từng màn một ý, tiêu đề rõ. Trừ điểm vì band "Vai · Khách" đứng trên cùng mọi màn, vì b5 đếm "7 buổi" mà chỉ liệt kê 4, và vì b7 bị khoá ngay từ đầu.
- Premium 6/10: serif tiêu đề, tile và nút đen rất đẹp. Bị kéo xuống bởi dev chrome trong khung điện thoại, b1 tối còn b2–b9 sáng, nón lá bị chôn ở góc, và ảnh hero ở 1440 lúc tải bị khung trống.
- Ổn về tap target: không có nút nào trong `.bb-screen` nhỏ hơn 44.

## P0

1. **b1–b9 · 390 + 1440 · dev chrome nằm trong điện thoại.** Band "Vai · Khách / Chưa đăng nhập · xem Home, Map, Event · giữ ghế và nhắn host cần tài khoản" (2 dòng, ~65px) nằm trên cùng mọi màn; ở 1440 còn thêm "Vai chỉ đổi chữ và quyền, không đổi 9 màn". Người dùng thật không có thứ này. Nó đẩy nội dung xuống, lặp lại lời b1 và b8, và phá cảm giác sản phẩm. Fix: ẩn `.rb-band` khi `?embed=1` hoặc không có `?role=` (rule trong `shared/roleband.css:36`, markup `onboarding/index.html:104`). Chỉ hiện ở hub.
2. **b5 · 390 + 1440 · "Vào Home xem 7 buổi" nhưng chỉ thấy 4 buổi.** Danh sách cắt ở 3 dòng + 1 thẻ nổi bật, mà không có "Xem thêm". Tiêu đề "Bảy buổi, một phút." không nói gì ("một phút" là gì?). Fix: đổi h1 thành "7 buổi sắp tới, hợp với bạn" (hoặc "Gợi ý đầu tiên cho bạn"), thêm dòng "+3 buổi nữa" dẫn vào Home (`index.html` section `data-step="5"`, dòng ~267).
3. **b1 · 1440 · ảnh hero lúc tải là hai khung viền trống.** `photos/*.jpg` lazy-load; sau 1.5s vẫn còn hai ô trống (thấy trong ảnh chụp). Ở 390 ảnh lên bình thường. Với màn đầu tiên đây là khoảnh khắc hỏng nhất. Fix: bỏ `loading="lazy"` ở ảnh b1, thêm `decoding="async"` và nền placeholder tối cho `.ob-welcome` collage; preload 4 ảnh trong `<head>`.
4. **b7 · 390 · công tắc bị khoá ngay lần đầu, khối "Bị khoá" bị cắt dưới nút Tiếp.** Dòng "Vì sao khoá: chưa có phiên đăng nhập" bị đè bởi nút sticky; card thứ hai có bán kính và nền khác card thứ nhất. Người dùng thấy: một câu hỏi, một công tắc không bấm được, một cảnh báo. Fix: với khách chỉ hiện một card, ghi "Cần đăng nhập để bật. Bạn bật sau trong Tài khoản" cùng nút "Đăng nhập" nhỏ; bỏ dòng "Vì sao khoá"; thêm padding-bottom cho vùng cuộn bằng chiều cao footer (`screen.css`, `.ob-host` hoặc `.ob` scroll container).

## P1

5. **b1 vs b2–b9 · 390.** b1 nền đen, các màn sau nền kem, không có chuyển cảnh nói rõ vì sao. Cảm giác hai app. Fix: giữ b1 tối nhưng cho một chuyển fade 320ms vào b2, hoặc đưa b1 về kem với hero ảnh; nên chọn một. (`screen.css` `.ob-welcome` background.)
6. **b1 · 390 · nón lá nhỏ và chỉ là nút "?" ở góc dưới phải** (`shared/nonla.*`), chồng gần nút. Nó đáng là điểm nhận diện thương hiệu nhưng người dùng không nhận ra. Fix: cho nón lá đứng cạnh h1 ở b1 và b9 (ví dụ 72px, biểu cảm "chào" / "xong" từ `nonla-expressions.svg`), góc "?" để ở b2–b8.
7. **b1 · 390 · khoảng trống ~120px giữa đoạn chữ và nút, hero co lại ở đầu.** Ảnh 4 tấm chiếm ~220px nhưng trên cùng còn dải mất ở dòng "01 · Chào / Sài Gòn · 28.11.2026". Fix: bố cục flex `justify-content: space-between`, tăng ảnh hero lên ~280px.
8. **b1 · 390 · hai đoạn chữ cuối ("Mỗi buổi vài chỗ…" và "Xem được Home, Map…") cạnh tranh nhau,** cỡ chữ 14 và 12, cái nhỏ có độ tương phản thấp trên nền tối. Fix: gộp thành một câu 15px; chuyển phần "giữ ghế cần đăng nhập" xuống một dòng 12px sát nút "Bỏ qua".
9. **b1 · hai nút "Bắt đầu 3 câu hỏi" và "Bỏ qua, xem sự kiện ngay" có độ nặng gần bằng nhau** (cùng cao 48, cả hai bo tròn, một trắng một viền). "Bỏ qua" nghe là điều tiêu cực. Fix: đổi nhãn "Xem sự kiện trước", giảm xuống kiểu `link-quiet` hoặc outline nhẹ hơn (`screen.css` `.btn-ghost`).
10. **Ngày tháng cũ.** b1, b5, b9: "28.11.2026", "Bảy buổi đang mở, 28.11 – 03.12", "Sáu ngày tới" khi hôm nay là 07.12.2026. Người đánh giá sẽ thấy dữ liệu chết. Fix: đẩy fixture (`shared/fixture.js`) sang tuần hiện hành, hoặc ghi nhãn "dữ liệu mẫu" một lần ở hub.
11. **b2 · 390 · "Câu 1/3 · Sở thích" nhỏ (11px, màu nâu nhạt) nằm ngay trên h1, và thanh 9 vạch phía trên gây hiểu nhầm** (9 vạch = 9 màn, nhưng nhãn nói 3 câu). Fix: chỉ giữ thanh tiến độ 3 vạch trong khối câu hỏi, hoặc đổi nhãn thành "Câu 1 trên 3" ở 13px đậm (`.ob-eyebrow`).
12. **b2 · 390 · "Tiếp" luôn bật dù chưa chọn gì,** bấm đi tiếp sang b3 rồi b5 với "Chưa chọn" cả ba (đã thử). Tiện nhưng không báo trước. Fix: khi chưa chọn, đổi nút thành "Bỏ qua câu này" (kiểu quiet), khi đã chọn mới là "Tiếp · 2 đã chọn".
13. **b2 · 390 · "Đây là gợi ý Dành cho bạn trên Home"** nối chữ viết hoa "Dành cho bạn" như tên tính năng mà người mới chưa biết. Fix: "Chúng tôi dùng để xếp sự kiện hợp bạn lên trước trên Home."
14. **b4 · 390 · đồ thị giá là một dải chấm không nhãn,** ở giữa "Bảy mức giá. Cao nhất 650.000₫." là câu máy móc; "Thấp / Trung bình / Linh hoạt" không nói giá trị cho tới dòng nhỏ 12px. Fix: đưa mức giá lên dòng đầu tile (`Đến 200k`), tên tile chỉ là phụ; hoặc bỏ dải chấm.
15. **b5 · 390 · "Sở thích / Thời gian / Ngân sách: Chưa chọn · Chọn"** chiếm một thẻ lớn chữ đậm ngay trên danh sách, làm trang trông như tờ khai chưa điền. Fix: khi chưa chọn gì, thu thành một dòng "Chưa có gu nào · Chọn" và đẩy danh sách lên.
16. **b5 · 390 · hai nút lớn ngang nhau ("Vào Home xem 7 buổi" và "Đăng nhập để giữ lựa chọn"),** nút thứ hai vẫn dùng khi chưa chọn gì nên "giữ lựa chọn" vô nghĩa; thêm "Thiết lập thêm" mơ hồ. Fix: khi chưa chọn gì ẩn nút đăng nhập, "Thiết lập thêm" đổi thành "Tiếp: bản tin" để người dùng biết còn b6–b8.
17. **b6/b7 · 390 · hai màn "Trước khi vào Home" gần giống nhau** (toggle + "Tiếp" + "Để sau"), khoảng trống ~200px giữa card và nút. Hai ý (bản tin, chế độ tổ chức) khác bản chất mà cùng khuôn. Fix: gộp thành một màn có hai hàng công tắc, hoặc ít nhất cho b7 là thẻ "Bạn là host?" nhẹ hơn; nếu giữ riêng, canh card xuống giữa.
18. **b8 · 390 · "Giữ lựa chọn, nhận vé." nhưng khách chưa chọn gì,** và đoạn dưới nhắc "Không cần tài khoản để xem sự kiện" thành hai lần (cũng dòng cuối). Nút duy nhất đúng hướng là Google, còn "Mã qua email / Mật khẩu" là tab nhỏ không có CTA gửi mã (không có nút "Gửi mã"). Fix: thêm nút chính "Gửi mã" dưới ô Email, bỏ một trong hai câu lặp, đổi h1 theo trạng thái ("Đăng nhập để giữ ghế").

## P2

19. **b9 · 390 · "Đã bỏ qua 3 câu" cùng ba hàng "Bỏ qua"** là một bảng chỉ để nói không có gì; hai hàng "Không hỏi · Tắt" khó hiểu ("không hỏi" ai?). Fix: thu về một câu "Bạn có thể chọn gu bất cứ lúc nào trong Tài khoản" + nón lá cầm vé.
20. **b9 · 390 · bốn CTA** (Vào Home đen, Mở bản đồ be, hai link nhỏ). Biểu tượng "↗" (external) dùng cho cả điều hướng nội bộ, gây tưởng mở tab ngoài. Fix: dùng mũi tên "→" cho `roleLink` (`screen.js:1081`, `index.html:494`), giữ "↗" chỉ cho link ngoài.
21. **Một từ một khái niệm.** "Home" (Anh) trộn với "Khám phá" (tab thật trong dock) và "Xem trên Khám phá"; "Dành cho bạn" vs "Gợi ý" (tên màn #b5 trong thanh Màn của stage) vs "Gu"; "Host" vs "Tổ chức" (b7 tiêu đề "Tổ chức", nút "Tổ chức sự kiện"). Chọn: "Khám phá" cho tab, "Dành cho bạn" cho danh sách, "Chủ trì/Host" cho một nhãn.
22. **b3 · b4 · 390 · tiêu đề serif ở 30px giữ hai dòng với dấu hỏi ("thì thoải mái?")** làm gãy ý ("Giá vé bao nhiêu / thì thoải mái?"). Fix: `text-wrap: balance` trên `.ob h1`.
23. **b6 · 390 · công tắc 52×32 nhìn nhỏ và nhãn "Đang tắt / Nhận bản tin" 11–13px xám nhạt** (ước tính tương phản ~3.5:1). Fix: bấm được toàn hàng, nhãn 15px ink, trạng thái bằng chữ đậm.
24. **1440 · mọi màn · điện thoại giãn thành một "tờ" ngang 730px** cộng cột bằng chứng bên phải: có chủ đích (7 buổi thật, ngày), nhưng ở b1 cột phải là danh sách bảng tính còn phần ảnh trống; ở b5 cột phải lặp lại nội dung bên trái ("Sáu ngày, bảy buổi" + "Chưa cần chọn ngay"). Fix: ở b1 để ảnh lớn sang cột phải; ở b5 bỏ cột lặp hoặc thay bằng bản đồ nhỏ. Nón lá ở 1440 bị đẩy sát mép dưới phải, ngoài "tờ".
25. **Chrome stage ở 390 trong hub:** hàng 390/834/…, Màn, Trạng thái, Vai chiếm ~430px trước khi thấy điện thoại (ảnh chụp hub 390). Chỉ ảnh hưởng người xem prototype, nhưng khiến buổi review đầu tiên trông rối. Fix: gập ba hàng điều khiển thành một nút "Điều khiển" ở dưới 600px (`shared/stage.css`).

## Điều làm tốt, giữ lại
- Một ý mỗi màn, tiêu đề serif có giọng, tile chọn có icon và số buổi thật.
- Giá trị trước, hỏi sau: login (b8) đứng sau reveal (b5); "Bỏ qua" luôn có.
- Mọi nút trong `.bb-screen` đạt 44×44; b5 dẫn tiếp sang Khám phá (`?foryou=1`) đúng như bảng ở `continuity.md` §2.1.
