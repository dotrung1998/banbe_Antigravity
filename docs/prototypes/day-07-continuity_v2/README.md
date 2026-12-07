# Ngày 7 v2 · Nối liền, dễ hiểu, premium

**Bản này:** sao chép từ `../day-07-continuity/` (bản 1 giữ nguyên để so sánh), rồi sửa sau 6 review mắt mới
(`research/review-*.md`) và 4 vòng tự grill (`research/grill-v2.md`). Hub: `index.html` (link "So với bản 1").

**Đổi lớn so với bản 1**
- Dải "Vai · …" ra khỏi điện thoại; bật lại bằng nút **Dải vai** trên thanh stage hoặc `?roles=1`. Panel vai của
  Sự kiện vẫn giữ cho Host, đội và admin, vì panel đó có hành động thật.
- Nón lá có hai vai. Khoảnh khắc là nhân vật lớn 96–168 px, có quầng thở, đứng ở màn chào, màn trống và màn vui.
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

---

# Ngày 7 · Nối liền: 5 cụm, một app

**Lăng kính:** nối 5 cụm của 7 ngày — mọi nút chính dẫn sang cụm tương ứng, Back trả đúng chỗ, cùng một từ cho cùng một khái niệm.

**Baseline:** 51 state V3 ở `../day-06-devices/`; giữ nguyên hash `#bN`, không tạo màn giả.

**Đọc trước:** cả 5 cụm của `day-06-devices/` + `roles.md`, `devices.md`, `states.md`, `shell.md`, `motion.md` · `../decisions/day-07.json`.

**Nộp:** `<cụm>/index.html` có thanh chuyển cụm và link chéo thật · `continuity.md` ở `day-07-continuity/`: bảng từ → đến + sống/hụt/đổi giọng · `index.html` ở đây mở được cả 5 cụm trong một vỏ.

**Xong khi:** bấm 12 bước ngẫu nhiên không gặp ngõ cụt; mỗi hàng "hụt" trong bảng đã được sửa hoặc ghi rõ là chấp nhận.
