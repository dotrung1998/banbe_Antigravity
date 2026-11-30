# iOS widget, màn khoá và thông báo · theo dịp (2026-11-30)

Mở `index.html` để review (qua server tĩnh ở gốc repo, ví dụ `python3 -m http.server 8765` rồi vào
`/docs/prototypes/ios-widgets-notifications/`). Có 118 design trong 5 phần:

| Phần | File | Số design | Prefix id |
| --- | --- | --- | --- |
| Nghiên cứu nhanh và lịch dịp lễ 12/2026 → 12/2027 | `sections/00-intro.html` + `shared/occasions.js` | 24 dịp | |
| Màn khoá: bật máy, tắt máy (AOD), riêng tư khi khoá | `sections/01-lock.html` | 28 | `L-` |
| Widget màn chính: hằng ngày, theo dịp, chế độ tinted/clear, trong màn hình | `sections/02-home.html` | 35 | `H-` |
| Thông báo: kiểu banner, hành trình vé, theo dịp, ngân hàng câu chữ | `sections/03-notif.html` | 32 | `N-` |
| Live Activity, Dynamic Island, StandBy, điều khiển nhanh | `sections/04-live.html` | 23 | `A-` |

Cách chọn: bấm ☆ Chọn trên thẻ rồi ghi chú nếu cần, lọc theo dịp bằng hàng chip, sau đó bấm **Lựa chọn** → Copy JSON.
Lựa chọn chỉ lưu trong trình duyệt đang dùng.

Nguồn nằm trong `research/` (vn-market, occasions, ios-specs). Những gì chưa kiểm chứng được đánh dấu
[judgement] hoặc C (tự tính). Ví dụ: lịch AFF/Asian Cup 2027 và ngày Pride HCMC chưa xác minh. Ngày bắt đầu tháng cô hồn
và ông Táo là ngày tự tính.

Sửa: mỗi phần nằm trong một file `sections/NN-*.html`, khung chung ở `shared/` (luật viết trong `CONTRACT.md`), rồi
chạy `python3 build.py` để ghép lại `index.html`. Prototype này không động vào `src/` hay `apps/`.
