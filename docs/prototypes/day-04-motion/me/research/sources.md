# Nguồn · cụm Của tôi · Ngày 4/8: nhịp (2026-11-30)

Hai nguồn ngoài + một nguồn trong, đúng STANDARD §0. Không có ảnh nguồn: cả hai trang ngoài là tài liệu chữ,
không có ảnh nào được dùng làm mặt màn.

| Nguồn | URL | Ngày đọc | Học gì | Giữ gì | Bỏ gì |
| --- | --- | --- | --- | --- | --- |
| Material Design 3 — Easing and duration (ngoài) | https://m3.material.io/styles/motion/easing-and-duration | 2026-11-30 | Cặp easing/thời lượng mặc định: emphasized decelerate 400 ms khi vào màn, emphasized accelerate 200 ms khi rời màn, standard 300 ms cho chuyển động bắt đầu và kết thúc trên màn; easing chuẩn `cubic-bezier(0.2, 0, 0, 1)`; transition đóng/dismiss ngắn hơn transition mở | Curve `cubic-bezier(.2,0,0,1)` cho mọi trượt; lùi 260 ms ngắn hơn tới 300 ms; vào màn 240 ms thay vì 400 ms vì khung nhỏ và nội dung đã có | 400/500 ms “emphasized”, scale lớn, blur |
| NN/g — Executing UX Animations: Duration and Motion Characteristics (ngoài) | https://www.nngroup.com/articles/animation-duration/ | 2026-11-30 | Phần lớn animation nên trong 100–500 ms; phản hồi đơn giản (checkbox, công tắc) ~100 ms; thay đổi màn lớn 200–300 ms; từ 500 ms bắt đầu thành “drag”; chọn thời lượng ngắn nhất mà không giật | Phản hồi bấm 90 ms; tab 180 ms; tuần 220 ms; không cử động nào ≥ 500 ms | Animation trang trí, parallax, chuyển động lặp |
| Trong nhà | `day-03-states_V3/{README.md,me/notes.md,me/screen.*}`; `rig/README.md`, `RESEARCH-video-repos.md`; `docs/prototypes/schedule-stages_v5.html`, `archive/schedule-options-v1.html`; `src/screens/{Schedule,Inbox,Chat,Account,Welcome}.jsx`, `src/lib/{schedulePresentation,guestAccess}.js` | 2026-11-30 (đọc lại) | V3 là baseline: 9 state, type/spacing/icon/dock, chuỗi thật, chỗ ghi “chưa có” — ngày 4 copy nguyên và chỉ thêm nhịp. Rig chốt nhịp onboarding bằng ảnh thật (một ý mỗi shot, caption ≥ 1,5 s, không hiệu ứng vì hiệu ứng); v5 giữ nhịp tuần in + cột giờ chạy liền | Ngữ pháp V3 nguyên vẹn; luật “một ý mỗi cử động”, `scale` tối đa ~1,08 (ở đây chỉ 0,985 cho phản hồi bấm) | Không copy pixel từ v5/archive; không dựng video cho cụm này |

Ghi chú trung thực: `https://lu.ma/home` (mục `me` của `RESEARCH-SOURCES.md`) vẫn là tường đăng nhập, nên Luma
**không** được tính là nguồn đã đọc. Chi tiết “học gì / giữ gì / bỏ gì” nằm ở `../notes.md` §7.
