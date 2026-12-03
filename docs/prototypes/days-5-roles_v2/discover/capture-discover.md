# Ảnh · Ngày 5 · cụm 2/5 Khám phá (discover)

Nhật ký này thuộc **cụm discover**. Ảnh chụp **02.12.2026** từ `docs/prototypes/day-05-roles/discover/index.html`,
Chromium 1:1 (`deviceScaleFactor: 1`, `locale: vi-VN`, `timezoneId: Asia/Ho_Chi_Minh`). Ảnh app không có màn hình bịa;
mọi ảnh dùng dữ liệu trong `screen.js`. Không ảnh nào bị sửa tay.

## Chụp lại

```bash
# server tĩnh của cụm (mặc định trong script)
node docs/prototypes/day-05-roles/discover/capture-discover.mjs --url http://127.0.0.1:4202
```

Script chạy 7 bước × 4 khung với `reducedMotion: reduce` (bước 1–2 lens khách, 3–6 thành viên, 7 host),
12 ảnh `discover-guest-*`, 12 ảnh `x1–x12`, 2 ảnh `discover-permissions-834.png` / `discover-permissions-1194.png` và overview. Ảnh `x7` là **stage**
(bộ chuyển vai ngoài 4 khung), không phải màn app.

## Đối chiếu

- **55 ảnh** trong thư mục `frames/`: 28 frame bước (7 × 4 khung), 12 ảnh khách Duyệt/Tìm/Bản đồ,
  2 ảnh bảng quyền 834/1194, 12 ảnh `x1–x12`, 1 overview. Mỗi ảnh một dòng ở bảng dưới.
- **35 ảnh gốc** của bản nộp đầu (28 frame + `x1–x7`) đều còn đủ và đúng khung; 19 ảnh còn lại là
  phần mở rộng của cùng cụm (12 ảnh khách, 2 permissions, `x8–x12`, overview).
- Ảnh `discover-overview-1440.png` là 4-up của bước 1 (chụp phần tử `[data-overview]`, 1392×745).
- Không có dòng nào của cụm khác trong tệp này; nhật ký onboarding nằm ở `frames/capture.md`.

## discover — Ngày 5 · 2026-12-02

| File | Bước | Khung | Trạng thái | Nguồn | Ngày |
| --- | --- | --- | --- | --- | --- |
| `discover-01-390.png` | 1 | 390 | Bước 1 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=1 | 2026-12-02 |
| `discover-01-834.png` | 1 | 834 | Bước 1 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=1 | 2026-12-02 |
| `discover-01-1194.png` | 1 | 1194 | Bước 1 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=1 | 2026-12-02 |
| `discover-01-1440.png` | 1 | 1440 | Bước 1 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=1 | 2026-12-02 |
| `discover-02-390.png` | 2 | 390 | Bước 2 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=2 | 2026-12-02 |
| `discover-02-834.png` | 2 | 834 | Bước 2 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=2 | 2026-12-02 |
| `discover-02-1194.png` | 2 | 1194 | Bước 2 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=2 | 2026-12-02 |
| `discover-02-1440.png` | 2 | 1440 | Bước 2 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=2 | 2026-12-02 |
| `discover-03-390.png` | 3 | 390 | Bước 3 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=3 | 2026-12-02 |
| `discover-03-834.png` | 3 | 834 | Bước 3 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=3 | 2026-12-02 |
| `discover-03-1194.png` | 3 | 1194 | Bước 3 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=3 | 2026-12-02 |
| `discover-03-1440.png` | 3 | 1440 | Bước 3 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=3 | 2026-12-02 |
| `discover-04-390.png` | 4 | 390 | Bước 4 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=4 | 2026-12-02 |
| `discover-04-834.png` | 4 | 834 | Bước 4 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=4 | 2026-12-02 |
| `discover-04-1194.png` | 4 | 1194 | Bước 4 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=4 | 2026-12-02 |
| `discover-04-1440.png` | 4 | 1440 | Bước 4 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=4 | 2026-12-02 |
| `discover-05-390.png` | 5 | 390 | Bước 5 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=5 | 2026-12-02 |
| `discover-05-834.png` | 5 | 834 | Bước 5 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=5 | 2026-12-02 |
| `discover-05-1194.png` | 5 | 1194 | Bước 5 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=5 | 2026-12-02 |
| `discover-05-1440.png` | 5 | 1440 | Bước 5 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=5 | 2026-12-02 |
| `discover-06-390.png` | 6 | 390 | Bước 6 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=6 | 2026-12-02 |
| `discover-06-834.png` | 6 | 834 | Bước 6 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=6 | 2026-12-02 |
| `discover-06-1194.png` | 6 | 1194 | Bước 6 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=6 | 2026-12-02 |
| `discover-06-1440.png` | 6 | 1440 | Bước 6 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=6 | 2026-12-02 |
| `discover-07-390.png` | 7 | 390 | Bước 7 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7 | 2026-12-02 |
| `discover-07-834.png` | 7 | 834 | Bước 7 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7 | 2026-12-02 |
| `discover-07-1194.png` | 7 | 1194 | Bước 7 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7 | 2026-12-02 |
| `discover-07-1440.png` | 7 | 1440 | Bước 7 · tĩnh · reduced-motion | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7 | 2026-12-02 |
| `discover-guest-browse-390.png` | 3 | 390 | Khách · Duyệt vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=3&role=guest | 2026-12-02 |
| `discover-guest-search-390.png` | 4 | 390 | Khách · Tìm vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=4&role=guest | 2026-12-02 |
| `discover-guest-map-390.png` | 5 | 390 | Khách · Bản đồ vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=5&role=guest | 2026-12-02 |
| `discover-guest-browse-834.png` | 3 | 834 | Khách · Duyệt vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=3&role=guest | 2026-12-02 |
| `discover-guest-search-834.png` | 4 | 834 | Khách · Tìm vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=4&role=guest | 2026-12-02 |
| `discover-guest-map-834.png` | 5 | 834 | Khách · Bản đồ vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=5&role=guest | 2026-12-02 |
| `discover-guest-browse-1194.png` | 3 | 1194 | Khách · Duyệt vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=3&role=guest | 2026-12-02 |
| `discover-guest-search-1194.png` | 4 | 1194 | Khách · Tìm vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=4&role=guest | 2026-12-02 |
| `discover-guest-map-1194.png` | 5 | 1194 | Khách · Bản đồ vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=5&role=guest | 2026-12-02 |
| `discover-guest-browse-1440.png` | 3 | 1440 | Khách · Duyệt vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=3&role=guest | 2026-12-02 |
| `discover-guest-search-1440.png` | 4 | 1440 | Khách · Tìm vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=4&role=guest | 2026-12-02 |
| `discover-guest-map-1440.png` | 5 | 1440 | Khách · Bản đồ vẫn xem được | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=5&role=guest | 2026-12-02 |
| `discover-x1-guest-gate-390.png` | 1 | 390 | Khách · lưu bị chặn, nói lý do | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=1&role=guest | 2026-12-02 |
| `discover-x2-permissions-1440.png` | 1 | 1440 | Admin · bảng quyền 5 việc × 8 vai | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=1&role=admin | 2026-12-02 |
| `discover-x3-390.png` | 1 | 390 | Admin · bảng quyền 5 việc × 8 vai, dòng Xem không bị cắt ở 390 | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=1&role=admin | 2026-12-02 |
| `discover-permissions-834.png` | 1 | 834 | Admin · bảng quyền đủ 5 việc × 8 vai | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=1&role=admin | 2026-12-02 |
| `discover-permissions-1194.png` | 1 | 1194 | Admin · bảng quyền đủ 5 việc × 8 vai | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=1&role=admin | 2026-12-02 |
| `discover-x4-remove-blocked-390.png` | 7 | 390 | Admin · remove bị chặn vì 1 vé đang giữ | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7&role=admin | 2026-12-02 |
| `discover-x5-remove-done-390.png` | 7 | 390 | Admin · remove xong, có Hoàn tác | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7&role=admin | 2026-12-02 |
| `discover-x6-team-strip-390.png` | 7 | 390 | Manager · dải đội, 7 buổi, không tim | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7&role=manager | 2026-12-02 |
| `discover-x7-role-switch-1440.png` | 1 | 1440 | Stage · bộ chuyển 8 vai ngoài 4 khung | http://127.0.0.1:4202/day-05-roles/discover/index.html?step=1&role=admin | 2026-12-02 |
| `discover-x8-guest-hold-390.png` | 1 | 390 | Khách · giữ chỗ bị chặn, nói lý do | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=1&role=guest | 2026-12-02 |
| `discover-x9-team-edit-390.png` | 7 | 390 | Manager · sửa buổi bị chặn, nói lý do | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7&role=manager | 2026-12-02 |
| `discover-x10-remove-no-reason-390.png` | 7 | 390 | Admin · remove thiếu lý do, nói lý do | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7&role=admin | 2026-12-02 |
| `discover-x11-remove-refund-390.png` | 7 | 390 | Admin · remove bị chặn vì hoàn tiền có thể mở | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7&role=admin | 2026-12-02 |
| `discover-x12-remove-dispute-390.png` | 7 | 390 | Admin · remove bị chặn vì tranh chấp mở | http://127.0.0.1:4202/day-05-roles/discover/index.html?embed=1&capture=1&step=7&role=admin | 2026-12-02 |
| `discover-overview-1440.png` | 1 | 1440 | Cả 4 khung · bước 1 · khách | http://127.0.0.1:4202/day-05-roles/discover/index.html?capture=1 | 2026-12-02 |

Ảnh chụp Chromium 1:1 (deviceScaleFactor 1, giờ Asia/Ho_Chi_Minh). 28 frame chuẩn 7 bước × 4 khung chạy `reducedMotion: reduce`; 12 ảnh `discover-guest-*` chứng minh khách vẫn xem Duyệt/Tìm/Bản đồ ở cả bốn khung; 12 ảnh `x1–x12` là bằng chứng cho gate khách lưu/giữ chỗ, bảng quyền 5×8, remove bị chặn/đã xong/thiếu lý do/hoàn tiền/tranh chấp, dải đội và bộ chuyển vai trên stage; `discover-permissions-834.png` / `discover-permissions-1194.png` là bảng quyền ở hai khung còn lại. Ảnh app không có màn hình bịa; mọi ảnh dùng dữ liệu trong `screen.js`.
