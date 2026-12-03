# Ảnh after · review UI/UX 2026-12-03

Bộ ảnh này chụp **sau** lượt review vai (shared `roleband.css`, sửa trùng vai ở
Tài khoản, bỏ sọc 3 px còn sót). Các frame cũ trong `frames/` là bản chụp day-5
trước review; không ghi đè để giữ lịch sử.

Máy chụp: Playwright Chromium, `reducedMotion: reduce`, locale `vi-VN`; server
tĩnh ở `http://127.0.0.1:4180`. Ảnh là viewport 390 × 844 (trừ ảnh 1440).

| Tệp | Màn | Vai / bước | Điều cần thấy |
| --- | --- | --- | --- |
| `me-member-390.png` | Tài khoản | member `#b7` | Dải `Vai · Thành viên`; header `Tài khoản cá nhân`; không lặp vai |
| `me-manager-390.png` | Tài khoản | manager `#b7` | Dải `Manager`; header `Đội dự án · Nhà Chung`; thẻ dự án không còn dòng Vai / sọc |
| `me-admin-390.png` | Tài khoản | admin `#b9` | Dải `Admin`; header `Quản trị banbe`; dòng quản lý sự kiện dùng `Gỡ` |
| `me-roles-390.png` | Hộp thư | manager `#b4` | Khối `.me-rol` không còn blockquote: không sọc, kicker thường; band `Manager`, không lặp vai |
| `discover-manager-390.png` | Discover | manager `#b7` | Dải `Manager`; strip `Dự án Nhà Chung` không lặp vai, không sọc |
| `discover-manager-b1-390.png` | Discover | manager `#b1` | Danh sách b1: tag `Đội của bạn`, không còn `Đội · Manager` |
| `event-host-390.png` | Event | host `#b1` | Dải `Host`; câu quyền + `Bảng quyền` 44 px |
| `host-host-390.png` | Host | host `#b1` | Dải host phẳng, avatar + 4 chip + `Đổi vai` / `Bảng quyền` |
| `onboarding-guest-390.png` | Onboarding | guest bước 7 | Consent host không còn sọc vàng; hộp lý do nằm trên footer |
| `onboarding-member-1440.png` | Onboarding | member bước 1 | Dải một hàng 30 px ở 1440 |

URL tương ứng:

```text
/day-05-roles/me/index.html?embed=1&role=<member|manager>#b7
/day-05-roles/me/index.html?embed=1&role=admin#b9
/day-05-roles/me/index.html?embed=1&role=manager#b4
/day-05-roles/discover/index.html?embed=1&role=manager#b1
/day-05-roles/discover/index.html?embed=1&role=manager#b7
/day-05-roles/event/index.html?embed=1&role=host#b1
/day-05-roles/host/index.html?embed=1&role=host#b1
/day-05-roles/onboarding/index.html?role=guest&team=finance&step=7&embed=1&capture=1
/day-05-roles/onboarding/index.html?role=member&step=1&embed=1&capture=1
```
