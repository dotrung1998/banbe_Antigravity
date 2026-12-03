# Nguồn nghiên cứu — cụm `event` · 2026-11-27

Hai nguồn ngoài + ba nguồn trong cho Event Detail · Reserve/Hold · Ticket. Đọc ngày **2026-11-27**; không tải ảnh nguồn ngoài vào repo, chỉ đọc trang công khai. Ảnh thật của sự kiện nằm trong `day-01-baseline/event/photos/`.

| Nguồn | URL / tệp | Ngày | Học gì |
| --- | --- | --- | --- |
| Luma event page | https://lu.ma | 2026-11-27 | Một cột đọc + một cột hành động; giá và số chỗ cạnh CTA; trang sự kiện không thành lưới card ở màn rộng. |
| Stripe Checkout | https://stripe.com/payments/checkout | 2026-11-27 | Một đường tiền rõ: đơn giá × số lượng, phí, tổng; tổng lớn nhất; không phí ẩn. |
| Trong nhà — Event Detail v2.3 | `docs/prototypes/archive/homescreen-event-detail-motion-v2-3.html` | 2026-11-27 | Ảnh lớn + tên serif + nhịp giấy; thông tin đọc như trang biên tập. |
| Trong nhà — Ticket A v2 | `docs/prototypes/archive/banbe_ticket_A_whatsnext_v2.html` | 2026-11-27 | Vé là tờ giấy có ngày, chỗ, giờ, mã, đường bấm, dải “what’s next”. |
| Trong nhà — code | `src/screens/EventDetail.jsx`, `Reserve.jsx`, `Confirmed.jsx` (chỉ đọc) | 2026-11-27 | Field, luồng giữ chỗ 30 phút, chủ nhà xác nhận, QR sau xác nhận, tên/ngày sinh từng vé. |

**Giữ / bỏ:** giữ ảnh bìa, nhịp serif, card reserve dính, cặp giá–chỗ, đường tiền `2 × 380.000₫ → 760.000₫`, tờ vé giấy và QR mẫu; bỏ checkout thẻ, thu tiền, chuyển động dài, story row và mọi pixel copy. Chi tiết ở `day-01-baseline/event/notes.md` › `## Nguồn`.
