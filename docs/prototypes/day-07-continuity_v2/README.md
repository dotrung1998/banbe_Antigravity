# Ngày 7 v2 · Nối liền, dễ hiểu, premium

**Bản này:** sao chép từ `../day-07-continuity/` (bản 1 giữ nguyên để so sánh), rồi sửa sau 6 review mắt mới
(`research/review-*.md`) và 4 vòng tự grill (`research/grill-v2.md`). Hub: `index.html` (link "So với bản 1").

**Đổi lớn so với bản 1**
- Dải "Vai · …" ra khỏi điện thoại; bật lại bằng nút **Dải vai** trên thanh stage hoặc `?roles=1`. Panel vai của
  Sự kiện vẫn giữ cho Host, đội và admin, vì panel đó có hành động thật.
- Nón lá có hai vai. Khoảnh khắc là nhân vật lớn 96–168 px, không nền hay quầng màu, đứng trực tiếp trên giấy
  của màn (chỉ có câu nói dưới chân nếu màn đặt), ở màn chào, màn trống và màn vui.
  Trợ lý góc tự lui ở màn có moment và ở các bước tiền hoặc giữ chỗ (`data-nonla-quiet`), và trả lại chỗ trống
  khi lui.
- Back mang theo người dùng: vai, tab, gu và đường về của chính trang đó (trail trong `sessionStorage`). Pill ghi
  tên màn, không ghi mã "bN". Hub vẽ pill ngoài iframe.
- Gu onboarding thật sự xếp lại Khám phá ("Khớp gu"). Đăng nhập từ Sự kiện nhớ buổi đang giữ và có "Quay lại
  giữ chỗ". Thành viên giữ chỗ được ở mọi buổi.
- Bỏ chuỗi lộ code (`#b1`, tên file .js, `1/9`). Một từ cho một khái niệm: Khám phá, Host, bàn làm việc, Tiền & cửa,
  Hộp thư, huỷ. Giờ prototype ghi rõ là T7 28.11.2026.
- Stage ở màn hẹp: không tràn ngang, điện thoại rộng hết bề ngang (370 px thay vì 169–285 px).

**Kiểm:** `BB_BASE=http://127.0.0.1:<port>/day-07-continuity_v2 node day-07-continuity_v2/tools/check-continuity.cjs`.
Ghi chú từng cụm nằm trong mục "## v2 (2026-12-07)" của `<cụm>/notes.md`.

## 2026-12-08 · linh vật: bỏ quầng vàng, thêm mặt chờ, thêm kiểu gợi ý

- **Bỏ nền vàng.** `.nl-moment-halo` (quầng rơm mờ sau hình) đã xoá khỏi `shared/nonla.js`,
  `shared/nonla.css`, `discover/screen.css` và `onboarding/screen.css`. Khoảnh khắc giờ chỉ là hình cắt trên
  giấy của màn + câu nói; màn chào có thêm một câu ngắn dưới hình.
- **Bốn biểu cảm mới** trong `shared/nonla-expressions.svg`: `wave` (vẫy tay), `sleepy` (ngủ gật), `shy`
  (ngại, mắt nhìn sang), `wow` (tròn mắt, tay lên cằm). Cùng bảng màu và dáng cũ, chỉ đổi mắt, miệng, tay.
- **Mặt khi chờ.** Trợ lý góc đổi khuôn mặt mỗi 6.8–11 giây khi không có bubble/sheet (`IDLE_FACES` theo cụm);
  khung hình lớn đổi giữa các mặt cùng tông mỗi 9 giây (`MOMENT_ROTATION`, không áp cho `cheer`/`focus`/`thinking`).
- **Nhiều kiểu lời nhắc.** `TIPS` giờ là danh sách theo bước, 2–4 câu mỗi bước, bốn loại: **Gợi ý · Đi nhanh ·
  Lưu ý · Nhẹ nhàng**; bước không có câu riêng dùng `DEFAULT_TIPS`. Bubble có số thứ tự (1/3) và nút "Gợi ý khác";
  bấm hình lần nữa cũng sang câu kế tiếp. Bước mới mở lại từ câu đầu.
- **Lấp ló, không dải màu.** Ở 1194 (và Tài khoản 1440) trợ lý chỉ nhô 38 px nón + mặt trên mép dưới; phần cuối
  tờ giấy chừa 46 px *bên trong* tờ (không phải dải desk) nên hình không che nội dung.
- **Mở gợi ý không đổi layout.** Bubble bay trên tờ và không còn đặt `--nl-tip`, nên bấm hình ở **bất kỳ màn nào**
  cũng không đẩy chữ lên, không kéo giãn đáy giấy và không loé dải màu; nó chỉ lách lên trên thanh/footer dính đáy
  (để không che nút chính) rồi đứng gần hình nhất có thể. Hết bấm thì mọi thứ về đúng chỗ.
- **Onboarding: tờ giấy chạy tới mép.** Card `.ob` giữ 46 px cho hình *bên trong* (padding + offset cho footer
  sticky) thay vì cắt đáy tờ, nên ở 1194 hình lấp ló trên chính tờ giấy. Ở 1440 hình chỉ lấp ló nón + mặt
  ở mép dưới card (cột phải, 46 px chừa sẵn trong card), nên không che dòng gợi ý cuối và không đứng trên desk.
- **Reveal foot.** Khi vai không có nút đăng nhập (Thành viên/Host/Đội/Admin), CTA chính của bước 5 chiếm cả hàng
  thay vì để nửa phải trống.
- **Bảng cài đặt nhanh.** Nút bánh răng ở Khám phá mở bottom sheet “Cài đặt nhanh” (tài khoản, Lịch / Đã lưu /
  Hộp thư, “Mở cài đặt đầy đủ”) giống quick panel của app, thay vì nhảy thẳng sang Của tôi #b7; đóng bằng X,
  scrim hoặc Esc và trợ lý góc lui khi sheet mở.
- **Kiểm:** `node --check shared/nonla.js`; checker `589 pass · 0 fail · 102 state loads`; xem bằng mắt màn chào,
  Lịch trống và bubble trên Khám phá (ảnh kiểm tạm đã xoá).

---

# Ngày 7 · Nối liền: 5 cụm, một app

**Lăng kính:** nối 5 cụm của 7 ngày — mọi nút chính dẫn sang cụm tương ứng, Back trả đúng chỗ, cùng một từ cho cùng một khái niệm.

**Baseline:** 51 state V3 ở `../day-06-devices/`; giữ nguyên hash `#bN`, không tạo màn giả.

**Đọc trước:** cả 5 cụm của `day-06-devices/` + `roles.md`, `devices.md`, `states.md`, `shell.md`, `motion.md` · `../decisions/day-07.json`.

**Nộp:** `<cụm>/index.html` có thanh chuyển cụm và link chéo thật · `continuity.md` ở `day-07-continuity/`: bảng từ → đến + sống/hụt/đổi giọng · `index.html` ở đây mở được cả 5 cụm trong một vỏ.

**Xong khi:** bấm 12 bước ngẫu nhiên không gặp ngõ cụt; mỗi hàng "hụt" trong bảng đã được sửa hoặc ghi rõ là chấp nhận.
