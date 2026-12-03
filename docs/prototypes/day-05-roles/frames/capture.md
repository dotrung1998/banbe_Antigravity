# Ảnh · Ngày 5 · Onboarding & discover

Chụp **02.12.2026** từ `docs/prototypes/day-05-roles/onboarding/index.html` sau khi dựng lớp vai.
Chromium (Playwright), `deviceScaleFactor: 1`, `locale: vi-VN`, `timezoneId: Asia/Ho_Chi_Minh`,
`reducedMotion: reduce`, `colorScheme: light`. Không ảnh nào bị sửa tay; ảnh lỗi được sửa trong prototype rồi chụp lại.

## Chụp lại

```bash
# 1 · server tĩnh (cùng thư mục gốc repo)
node /tmp/bb-static.mjs            # http://127.0.0.1:4174

# 2 · 16 frame bước + overview (khách)
node docs/prototypes/shared/capture-stage.mjs \
  --url "http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest" \
  --out docs/prototypes/day-05-roles/frames --cluster onboarding --steps 1,7,8,9

# 3 · 52 frame theo vai
node docs/prototypes/day-05-roles/onboarding/capture-roles.mjs
```

`capture-stage` ghi URL `?role=guest&embed=1&step=N&capture=1`; `capture-roles` ghi URL
`?role=…&team=…&step=N&embed=1&capture=1`. Cột **Lệnh** dưới đây là script đã chạy, cột **URL** là query chính xác của frame.

## Bảng ảnh (69)

| # | Tệp | Màn | Vai | Khung | Lệnh | URL | Ngày | Đã mở |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `onboarding-01-390.png` | 1 · Chào | Khách | 390×844 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 2 | `onboarding-01-834.png` | 1 · Chào | Khách | 834×1194 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 3 | `onboarding-01-1194.png` | 1 · Chào | Khách | 1194×834 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 4 | `onboarding-01-1440.png` | 1 · Chào | Khách | 1440×900 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 5 | `onboarding-07-390.png` | 7 · Tổ chức | Khách | 390×844 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=7&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 6 | `onboarding-07-834.png` | 7 · Tổ chức | Khách | 834×1194 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=7&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 7 | `onboarding-07-1194.png` | 7 · Tổ chức | Khách | 1194×834 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=7&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 8 | `onboarding-07-1440.png` | 7 · Tổ chức | Khách | 1440×900 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=7&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 9 | `onboarding-08-390.png` | 8 · Đăng nhập | Khách | 390×844 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=8&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 10 | `onboarding-08-834.png` | 8 · Đăng nhập | Khách | 834×1194 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=8&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 11 | `onboarding-08-1194.png` | 8 · Đăng nhập | Khách | 1194×834 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=8&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 12 | `onboarding-08-1440.png` | 8 · Đăng nhập | Khách | 1440×900 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=8&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 13 | `onboarding-09-390.png` | 9 · Xong | Khách | 390×844 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=9&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 14 | `onboarding-09-834.png` | 9 · Xong | Khách | 834×1194 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=9&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 15 | `onboarding-09-1194.png` | 9 · Xong | Khách | 1194×834 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=9&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 16 | `onboarding-09-1440.png` | 9 · Xong | Khách | 1440×900 | `capture-stage` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&embed=1&step=9&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 17 | `onboarding-overview-1440.png` | 1 · Chào (4-up) | Khách | 1440×900 · ảnh 1392×745 | `None` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=guest&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 18 | `onboarding-role-member-01-390.png` | 1 · Chào | Thành viên | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=1&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 19 | `onboarding-role-member-01-834.png` | 1 · Chào | Thành viên | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=1&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 20 | `onboarding-role-member-01-1194.png` | 1 · Chào | Thành viên | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=1&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 21 | `onboarding-role-member-01-1440.png` | 1 · Chào | Thành viên | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=1&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 22 | `onboarding-role-member-08-390.png` | 8 · Đăng nhập | Thành viên | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=8&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 23 | `onboarding-role-member-08-834.png` | 8 · Đăng nhập | Thành viên | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=8&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 24 | `onboarding-role-member-08-1194.png` | 8 · Đăng nhập | Thành viên | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=8&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 25 | `onboarding-role-member-08-1440.png` | 8 · Đăng nhập | Thành viên | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=8&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 26 | `onboarding-role-member-09-390.png` | 9 · Xong | Thành viên | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 27 | `onboarding-role-member-09-834.png` | 9 · Xong | Thành viên | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 28 | `onboarding-role-member-09-1194.png` | 9 · Xong | Thành viên | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 29 | `onboarding-role-member-09-1440.png` | 9 · Xong | Thành viên | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=member&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 30 | `onboarding-role-host-01-390.png` | 1 · Chào | Host | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=1&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 31 | `onboarding-role-host-01-834.png` | 1 · Chào | Host | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=1&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 32 | `onboarding-role-host-01-1194.png` | 1 · Chào | Host | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=1&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 33 | `onboarding-role-host-01-1440.png` | 1 · Chào | Host | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=1&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 34 | `onboarding-role-host-08-390.png` | 8 · Đăng nhập | Host | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=8&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 35 | `onboarding-role-host-08-834.png` | 8 · Đăng nhập | Host | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=8&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 36 | `onboarding-role-host-08-1194.png` | 8 · Đăng nhập | Host | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=8&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 37 | `onboarding-role-host-08-1440.png` | 8 · Đăng nhập | Host | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=8&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 38 | `onboarding-role-host-09-390.png` | 9 · Xong | Host | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 39 | `onboarding-role-host-09-834.png` | 9 · Xong | Host | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 40 | `onboarding-role-host-09-1194.png` | 9 · Xong | Host | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 41 | `onboarding-role-host-09-1440.png` | 9 · Xong | Host | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=host&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 42 | `onboarding-role-team-finance-07-390.png` | 7 · Tổ chức | Đội · Finance | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=finance | 2026-12-02 | ✓ 02.12.2026 |
| 43 | `onboarding-role-team-finance-07-834.png` | 7 · Tổ chức | Đội · Finance | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=finance | 2026-12-02 | ✓ 02.12.2026 |
| 44 | `onboarding-role-team-finance-07-1194.png` | 7 · Tổ chức | Đội · Finance | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=finance | 2026-12-02 | ✓ 02.12.2026 |
| 45 | `onboarding-role-team-finance-07-1440.png` | 7 · Tổ chức | Đội · Finance | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=finance | 2026-12-02 | ✓ 02.12.2026 |
| 46 | `onboarding-role-team-finance-09-390.png` | 9 · Xong | Đội · Finance | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=9&embed=1&capture=1&team=finance | 2026-12-02 | ✓ 02.12.2026 |
| 47 | `onboarding-role-team-finance-09-834.png` | 9 · Xong | Đội · Finance | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=9&embed=1&capture=1&team=finance | 2026-12-02 | ✓ 02.12.2026 |
| 48 | `onboarding-role-team-finance-09-1194.png` | 9 · Xong | Đội · Finance | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=9&embed=1&capture=1&team=finance | 2026-12-02 | ✓ 02.12.2026 |
| 49 | `onboarding-role-team-finance-09-1440.png` | 9 · Xong | Đội · Finance | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=9&embed=1&capture=1&team=finance | 2026-12-02 | ✓ 02.12.2026 |
| 50 | `onboarding-role-team-manager-07-390.png` | 7 · Tổ chức | Đội · Manager | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=manager | 2026-12-02 | ✓ 02.12.2026 |
| 51 | `onboarding-role-team-manager-07-834.png` | 7 · Tổ chức | Đội · Manager | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=manager | 2026-12-02 | ✓ 02.12.2026 |
| 52 | `onboarding-role-team-manager-07-1194.png` | 7 · Tổ chức | Đội · Manager | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=manager | 2026-12-02 | ✓ 02.12.2026 |
| 53 | `onboarding-role-team-manager-07-1440.png` | 7 · Tổ chức | Đội · Manager | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=manager | 2026-12-02 | ✓ 02.12.2026 |
| 54 | `onboarding-role-team-lane-07-390.png` | 7 · Tổ chức | Đội · Lane lead | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=lane | 2026-12-02 | ✓ 02.12.2026 |
| 55 | `onboarding-role-team-lane-07-834.png` | 7 · Tổ chức | Đội · Lane lead | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=lane | 2026-12-02 | ✓ 02.12.2026 |
| 56 | `onboarding-role-team-lane-07-1194.png` | 7 · Tổ chức | Đội · Lane lead | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=lane | 2026-12-02 | ✓ 02.12.2026 |
| 57 | `onboarding-role-team-lane-07-1440.png` | 7 · Tổ chức | Đội · Lane lead | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=lane | 2026-12-02 | ✓ 02.12.2026 |
| 58 | `onboarding-role-team-helper-07-390.png` | 7 · Tổ chức | Đội · Helper | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=helper | 2026-12-02 | ✓ 02.12.2026 |
| 59 | `onboarding-role-team-helper-07-834.png` | 7 · Tổ chức | Đội · Helper | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=helper | 2026-12-02 | ✓ 02.12.2026 |
| 60 | `onboarding-role-team-helper-07-1194.png` | 7 · Tổ chức | Đội · Helper | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=helper | 2026-12-02 | ✓ 02.12.2026 |
| 61 | `onboarding-role-team-helper-07-1440.png` | 7 · Tổ chức | Đội · Helper | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=team&step=7&embed=1&capture=1&team=helper | 2026-12-02 | ✓ 02.12.2026 |
| 62 | `onboarding-role-admin-07-390.png` | 7 · Tổ chức | Admin (ngoại lệ) | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=admin&step=7&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 63 | `onboarding-role-admin-07-834.png` | 7 · Tổ chức | Admin (ngoại lệ) | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=admin&step=7&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 64 | `onboarding-role-admin-07-1194.png` | 7 · Tổ chức | Admin (ngoại lệ) | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=admin&step=7&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 65 | `onboarding-role-admin-07-1440.png` | 7 · Tổ chức | Admin (ngoại lệ) | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=admin&step=7&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 66 | `onboarding-role-admin-09-390.png` | 9 · Xong | Admin (ngoại lệ) | 390×844 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=admin&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 67 | `onboarding-role-admin-09-834.png` | 9 · Xong | Admin (ngoại lệ) | 834×1194 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=admin&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 68 | `onboarding-role-admin-09-1194.png` | 9 · Xong | Admin (ngoại lệ) | 1194×834 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=admin&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |
| 69 | `onboarding-role-admin-09-1440.png` | 9 · Xong | Admin (ngoại lệ) | 1440×900 | `capture-roles` | http://127.0.0.1:4174/day-05-roles/onboarding/index.html?role=admin&step=9&embed=1&capture=1 | 2026-12-02 | ✓ 02.12.2026 |

## Overview

`onboarding-overview-1440.png` là ảnh **4-up của stage** (chụp phần tử `[data-overview]`, nên ảnh là
1392×745 dù stage 1440×900). Nó chứa **đúng 4 frame bước 1 đang có**: `onboarding-01-390.png`,
`onboarding-01-834.png`, `onboarding-01-1194.png`, `onboarding-01-1440.png` — không thêm frame nào khác.
Không có overview riêng cho các bước 7/8/9 hay cho vai; ảnh vai nằm ở 52 dòng `onboarding-role-…`.

## Ghi chú

- 69 dòng = 16 frame bước (1, 7, 8, 9 × 4 khung) + 1 overview + 52 frame vai.
- Tệp này **chỉ** ghi 69 ảnh onboarding; không có mục nào của cụm khác.
- Khung: 390×844 · 834×1194 · 1194×834 · 1440×900. Mọi ảnh đã mở full-size ngày 02.12.2026.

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

## me — 2026-12-02

| File | Bước | Khung | Nguồn | Ngày |
| --- | --- | --- | --- | --- |
| `me-02-390.png` | 2 | 390 | Host · lịch có dữ liệu, khối “2 buổi của bạn hôm nay” | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=2&role=host | 2026-12-02 |
| `me-02-834.png` | 2 | 834 | Host · cùng state, hai cột | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=2&role=host | 2026-12-02 |
| `me-02-1194.png` | 2 | 1194 | Host · rail + tờ đọc | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=2&role=host | 2026-12-02 |
| `me-02-1440.png` | 2 | 1440 | Host · tờ đọc + cột phụ | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=2&role=host | 2026-12-02 |
| `me-04-390.png` | 4 | 390 | Manager · hộp thư, kênh đội, thread cá nhân | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=4&role=manager | 2026-12-02 |
| `me-04-834.png` | 4 | 834 | Manager · danh sách ở nguyên, tờ đọc đổi | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=4&role=manager | 2026-12-02 |
| `me-04-1194.png` | 4 | 1194 | Manager · hai cột, kênh đội trong mục lục | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=4&role=manager | 2026-12-02 |
| `me-04-1440.png` | 4 | 1440 | Manager · cùng state, browser | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=4&role=manager | 2026-12-02 |
| `me-07-390.png` | 7 | 390 | Admin · hồ sơ thiếu dữ liệu + hàng Quản trị | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=7&role=admin | 2026-12-02 |
| `me-07-834.png` | 7 | 834 | Admin · danh tính Quản trị viên, tab Quản trị | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=7&role=admin | 2026-12-02 |
| `me-07-1194.png` | 7 | 1194 | Admin · bảy việc quản trị | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=7&role=admin | 2026-12-02 |
| `me-07-1440.png` | 7 | 1440 | Admin · cùng state, cột quản trị bên trái | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=7&role=admin | 2026-12-02 |
| `me-role-guest-02-390.png` | 2 | 390 | Khách · cổng đăng nhập thay lịch | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=2&role=guest | 2026-12-02 |
| `me-role-guest-02-1440.png` | 2 | 1440 | Khách · cổng + cột “vẫn xem được” | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=2&role=guest | 2026-12-02 |
| `me-role-guest-05-390.png` | 5 | 390 | Khách · mở thread cũng bị cổng | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=5&role=guest | 2026-12-02 |
| `me-role-host-09-390.png` | 9 | 390 | Host · state host trống, bốn ô chưa có | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=9&role=host | 2026-12-02 |
| `me-role-host-09-1440.png` | 9 | 1440 | Host · state host trống, browser | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=9&role=host | 2026-12-02 |
| `me-role-admin-09-390.png` | 9 | 390 | Admin · tab Quản trị, không mượn tab Tổ chức | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=9&role=admin | 2026-12-02 |
| `me-role-admin-09-1440.png` | 9 | 1440 | Admin · tờ Quản trị, 0 mục chờ | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=9&role=admin | 2026-12-02 |
| `me-role-finance-02-390.png` | 2 | 390 | Finance · việc tiền và cửa vào | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=2&role=finance | 2026-12-02 |
| `me-role-lane-02-390.png` | 2 | 390 | Lane lead · check-in lane của mình | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=2&role=lane | 2026-12-02 |
| `me-role-helper-02-390.png` | 2 | 390 | Helper · chỉ check-in khi được giao | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=2&role=helper | 2026-12-02 |
| `me-role-member-07-390.png` | 7 | 390 | Thành viên · lời mời Hosting | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=7&role=member | 2026-12-02 |
| `me-role-team-07-390.png` | 7 | 390 | Manager · tab Cá nhân + dự án + Hosting bị chặn có lý do | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=7&role=manager | 2026-12-02 |
| `me-role-manager-09-390.png` | 9 | 390 | Manager · state host không thuộc vai này | http://127.0.0.1:4173/day-05-roles/me/index.html?embed=1&capture=1&step=9&role=manager | 2026-12-02 |
| `me-overview-1440.png` | 2 | cả 4 | Cả 4 khung · Host · lịch có dữ liệu | http://127.0.0.1:4173/day-05-roles/me/index.html?role=host | 2026-12-02 |

Ảnh chụp Chromium 1:1 (`deviceScaleFactor: 1`, giờ `Asia/Ho_Chi_Minh`) trong chế độ `reducedMotion: reduce`. 12 frame đầu là ba state quan trọng nhất ở bốn khung theo `STANDARD.md` §5 dòng 118 (“Chụp 3 bước quan trọng nhất ở cả 4 khung + 1 overview; không cần mọi bước”), mỗi state dưới một vai khác nhau: **host** ở Lịch, **Manager** ở Hộp thư, **admin** ở Tài khoản. 13 ảnh `me-role-*` chứng minh năm nhóm quyền: khách (2 state), host, Manager, Finance, Lane lead, Helper, thành viên, admin, và state host nhìn từ team. `me-overview-1440.png` là ảnh phần tử stage 1392×745 (cùng quy ước với `discover-overview-1440.png` của cụm 2); ảnh viewport 1440×900 của “Cả 4” bị cắt mất hai khung dưới nên không dùng. Không có màn hình bịa: mọi ảnh dùng bốn sự kiện, hai thread và tài khoản thật trong `screen.js`. Ảnh `me-02-*` có link **Xem buổi ở cụm Sự kiện → `../event/index.html#b1`** (đã bấm thử, mở đúng cụm Sự kiện). Bảng quyền được soát riêng ở cả 4 width và lỗi che đáy được sửa bằng z-index của overlay (20 → 40); sửa này không đổi bất kỳ state nào nên 26 ảnh dưới đây vẫn là bản chụp hiện hành, không phải chụp lại. Các nút Hosting/Project Hub mở app thật kèm nhãn `app thật` vì `host/` chỉ có `.gitkeep`; thanh cụm Host cũng trỏ thẳng app và có nhãn `app thật`, nên không ảnh nào/không lần tải nào tạo 404 `../host/index.html`.

## host — 2026-12-02

| File | Bước | Khung | Nguồn | Ngày |
| --- | --- | --- | --- | --- |
| `host-01-390.png` | 1 | 390×844 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=1&capture=1 | 2026-12-02 |
| `host-01-834.png` | 1 | 834×1194 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=1&capture=1 | 2026-12-02 |
| `host-01-1194.png` | 1 | 1194×834 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=1&capture=1 | 2026-12-02 |
| `host-01-1440.png` | 1 | 1440×900 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=1&capture=1 | 2026-12-02 |
| `host-06-390.png` | 6 | 390×844 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=6&capture=1 | 2026-12-02 |
| `host-06-834.png` | 6 | 834×1194 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=6&capture=1 | 2026-12-02 |
| `host-06-1194.png` | 6 | 1194×834 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=6&capture=1 | 2026-12-02 |
| `host-06-1440.png` | 6 | 1440×900 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=6&capture=1 | 2026-12-02 |
| `host-08-390.png` | 8 | 390×844 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=8&capture=1 | 2026-12-02 |
| `host-08-834.png` | 8 | 834×1194 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=8&capture=1 | 2026-12-02 |
| `host-08-1194.png` | 8 | 1194×834 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=8&capture=1 | 2026-12-02 |
| `host-08-1440.png` | 8 | 1440×900 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=8&capture=1 | 2026-12-02 |
| `host-overview-1440.png` | cả 4 | 1440×900 | http://127.0.0.1:4202/day-05-roles/host/index.html?capture=1 | 2026-12-02 |

## host · ảnh vai — 2026-12-02

| File | Bước | Khung | Nội dung | Nguồn | Ngày |
| --- | --- | --- | --- | --- | --- |
| `host-role-guest-390.png` | 4 | 390×844 | Khách · lá chắn Money & door, không lộ tiền/tên khách | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&role=guest&capture=1#b4 | 2026-12-02 |
| `host-role-member-390.png` | 1 | 390×844 | Thành viên · lá chắn Create, không thuộc dự án | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&role=member&capture=1#b1 | 2026-12-02 |
| `host-role-host-390.png` | 6 | 390×844 | Host · bảng 19 việc × 5 vai + cột Banbe | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&role=host&capture=1#b6 | 2026-12-02 |
| `host-role-manager-390.png` | 8 | 390×844 | Manager · cổng lý do: tiền bị ẩn, Host cấp được | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&role=manager&capture=1#b8 | 2026-12-02 |
| `host-role-finance-390.png` | 8 | 390×844 | Finance · tiền + cổng, nhãn uỷ quyền BẬT (demo) | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&role=finance&capture=1#b8 | 2026-12-02 |
| `host-role-lane-390.png` | 8 | 390×844 | Lane lead · cổng Bếp 2/2, tiền khoá | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&role=lane&capture=1#b8 | 2026-12-02 |
| `host-role-helper-390.png` | 8 | 390×844 | Helper · thấy danh sách, chưa được quét | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&role=helper&capture=1#b8 | 2026-12-02 |
| `host-role-admin-390.png` | 5 | 390×844 | Banbe · khôi phục / xoá vĩnh viễn, không tiền host | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&role=admin&capture=1#b5 | 2026-12-02 |

Ảnh Chromium 1:1, `deviceScaleFactor: 1`, `locale: vi-VN`, `timezoneId: Asia/Ho_Chi_Minh`, `reducedMotion: reduce`. 16 frame `host-01|06|08|09-*` là 4 state ở 4 khung (#b1 cho overview, #b6/#b8/#b9 theo mission); 8 ảnh trên chứng minh 6 nhóm vai + 2 vai đội hẹp. Không có màn hình bịa: mọi ảnh dùng `bunchay` / `saxsang-0`, claim `RF-K7Q2BC`/`RF-P3M8BC`/`RF-H2D9BC`, người thật trong fixture. `host-role-guest-390.png` và `host-role-member-390.png` được chụp lại sau khi bỏ dòng “Host thấy ở state này” khỏi lá chắn; các ảnh host không đổi vì lớp vai không sửa state của Host.

## host · #b9 — 2026-12-02

| File | Bước | Khung | Nguồn | Ngày |
| --- | --- | --- | --- | --- |
| `host-09-390.png` | 9 | 390×844 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=9&capture=1 | 2026-12-02 |
| `host-09-834.png` | 9 | 834×1194 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=9&capture=1 | 2026-12-02 |
| `host-09-1194.png` | 9 | 1194×834 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=9&capture=1 | 2026-12-02 |
| `host-09-1440.png` | 9 | 1440×900 | http://127.0.0.1:4202/day-05-roles/host/index.html?embed=1&step=9&capture=1 | 2026-12-02 |

Bốn khung của state #b9 (hoàn tiền quá hạn 3 ngày, 380.000₫, claim E). Bổ sung sau 12 frame #b1/#b6/#b8 vì mission nêu đích danh #b9; ảnh Chromium 1:1, cùng context giờ/ngôn ngữ với các frame còn lại.
