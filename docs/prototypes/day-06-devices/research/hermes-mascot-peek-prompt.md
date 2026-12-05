# Prompt gửi Hermes `frontend` — linh vật lấp ló (2026-12-04, đợt 5)

> Gửi một lần, chỉ research (không đọc repo, không sửa file).

Bối cảnh: prototype app sự kiện Việt Nam, phong cách quiet paper. Linh vật nón lá
56–64 px đứng ở góc dưới phải khung màn. Vấn đề: để nó không đè nội dung, mọi
vùng cuộn đang phải cắt đáy 104 px (desktop) đến 158 px (điện thoại) và chừa một
dải giấy trống dài ở đáy màn hình; owner nói dải trắng đó chiếm cả một phần màn
hình và muốn linh vật "nhô lấp ló ở đâu đó" mà không phải tống một mảng trắng chỉ
để chứa nó. Kích thước màn: điện thoại 390×844 có dock nổi cao ~72 px cách đáy
10 px; tablet 834×1194 cũng có dock; desktop 1194×834 và 1440×900 có rail trái
84 px, không dock, nội dung tối đa 1200 px. Trên điện thoại, lề hai bên của dock
khoảng 20 px; góc dưới phải màn hình là vùng trống.

Ràng buộc: một linh vật mỗi màn; 9 biểu cảm; chạm để mở bubble gợi ý (không tự
mở); palette paper/surface/ink/clay; không thêm màu; tôn trọng reduce-motion;
linh vật phải nhận ra được là nón lá; không được che chữ, giá, nút hành động.

Câu hỏi (tối đa 380 từ, tiếng Việt, chỉ nguyên tắc và số đo):

1. Có những mẫu "peek" nào cho một companion nhỏ mà không cần dải chừa riêng?
   So sánh 3 mẫu: (a) thò ra từ mép phải màn hình (bị cắt một nửa), (b) núp sau
   dock/thanh đáy, chỉ nhô nón và mắt lên, (c) đứng trong lề giấy bên phải ở
   desktop. Ưu/nhược từng mẫu về nhận diện, cảm giác "sống", khả năng chạm và
   việc che nội dung.
2. Với mẫu được chọn, bao nhiêu phần trăm thân hình nên hiện? Nêu số đo theo
   từng bề rộng. Dưới bao nhiêu thì nó thành một icon lạc lõng?
3. Khi người dùng chạm, linh vật nên trượt ra khỏi chỗ nấp hay bubble mở ngay
   tại chỗ? Nêu cách xử lý để không che nút/chữ, và cách đóng.
4. Vùng chạm tối thiểu 44 px giữ thế nào khi chỉ một phần hình hiện ra?
5. Ba lỗi thường gặp của mẫu peek (ví dụ: trông như badge lỗi, bị cắt cụt, nhấp
   nháy khi đổi màn) và cách tránh.
