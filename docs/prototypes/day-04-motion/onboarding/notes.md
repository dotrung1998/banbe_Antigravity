# Cụm 1/5 · Onboarding & first-run · nhịp

**Ngày 4/8 · dựng 30.11.2026 · đứng riêng, toàn màn**

Bản này copy nguyên cụm V3 của ngày 3 (`../day-03-states_V3/onboarding/`) rồi **chỉ thêm nhịp**. V3 vẫn là chuẩn: 9 màn/URL `#b1`–`#b9`, kiểu ô, tiến độ 9 vạch, type/spacing/icon, bốn seed first-run và hai seed Login. Không dựng lại V1/V2.

- Mở stage: `http://127.0.0.1:4174/day-04-motion/onboarding/index.html`
- Mở thẳng một màn: `?state=new|two|skipped|return|login-empty|login-bad#bN`
- Ảnh chụp dùng `?embed=1&state=…&step=…&capture=1` (ẩn stage, tắt animation).
- Nộp: `index.html`, `screen.css`, `screen.js`, `notes.md`, `frames/onboarding-*.png` (36 frame bước + 4 reduce + 1 overview), `frames/capture.md`.

## 1 · Ba nhịp đã chốt

Ba số nằm ở đầu khối `Ngày 4 · nhịp` trong `screen.css` dưới dạng token, và hiện trong dòng hint của stage:

| Nhịp | Số | Nằm ở đâu | Vì sao số này |
| --- | --- | --- | --- |
| Vào màn | **320ms** (0–400) | `--m-enter`; `.bb-screen[data-enter="1"] .app-paper` + `.w-collage` | Tờ giấy lên 10px và hiện dần. 320ms đủ để mắt thấy “trang vừa tới”, vẫn dưới 400ms nên người bấm Bắt đầu không phải chờ; không giữ nội dung ở opacity 0. |
| Phản hồi bấm | **90ms** (<150) | `--m-press`; `.btn:active`, `.tile:active`, `.switch:active`, …; đổi màu ô 120ms | 90ms là ngưỡng “tức thì” khi tay chạm; chỉ `transform: scale(.985)` + 1px nên không đổi bố cục, không làm CTA nhảy. Đổi màu ô 120ms vẫn dưới 150ms. |
| Chuyển bước | **360ms** (300–500) | `--m-step`; `.ob.is-entering` | Màn mới trượt 14px, opacity .35 → 1. 360ms nằm giữa 300–500, đủ thấy hướng đi nhưng không bắt đọc lại; màn cũ biến ngay nên không có hai màn cùng đọc. |
| Dành cho bạn (riêng) | **760ms** (cinematic 600–900) | `--m-reveal`; các rule `.ob[data-step="5"].is-current …` | Theo `decisions/day-04.json` (`onb-motion: cinematic`). Tiêu đề hiện từ 0ms; lead 140–560ms; 6 hàng so le 50ms, hàng cuối kết thúc 760ms. Đây là nhịp kể, không phải nhịp chuyển bước, và không giữ nội dung quá 760ms. |

`prefers-reduced-motion: reduce` đặt `animation: none`, `animation-delay: 0ms`, `transition: none` cho toàn `.bb-screen`; ảnh tĩnh vẫn đủ nội dung (xem mục 4).

## 2 · Chín màn V3 và bốn seed

| Bước | Màn | Seed dùng để chụp | Trạng thái |
| --- | --- | --- | --- |
| 1 | Chào | `new` | Không câu trả lời, không consent; không phải tờ khai |
| 2 | Sở thích | `two` | `interests = ['music','gallery']` |
| 3 | Thời gian | `two` | Câu 2/3; chưa chọn thời gian |
| 4 | Ngân sách | `two` | Câu 3/3; chưa chọn ngân sách |
| 5 | Dành cho bạn | `return` | 2 loại + buổi tối + trung bình; `digest = true`; `seenReveal = true` |
| 6 | Bản tin | `return` | Consent bản tin thứ Năm đang bật |
| 7 | Tổ chức | `return` | Consent tổ chức đang tắt; nút “Để sau” vẫn hiện |
| 8 | Đăng nhập | `login-bad` | `ban@email`; đã blur; lỗi đúng câu app |
| 9 | Xong | `skipped` | `skippedAll = true`; mọi câu trả lời bị xoá |

Hai seed Login còn lại: `login-empty` (email rỗng, không lỗi, không nút gửi, có helper) và `login-bad` (sai định dạng). Consent chỉ có `true`/`false`: “Để sau” ghi `false`, không có giá trị thứ ba.

## 3 · Giữ gì, đổi gì

**Giữ nguyên từ V3**

- 9 section `[data-step="1..9"]`, deep link `#bN`, Back/Forward, `Làm lại` xoá `bb:onboarding:state`.
- Kiểu ô đã chọn (nền ink, viền ink, check ở góc), bộ icon nét 1.8, tiến độ **9 vạch** + eyebrow “Câu n/3”.
- Bốn màn hỏi/consent, hai màn Login, màn Xong; mọi đường thoát Home/Map/Sự kiện (nay trỏ sang cụm day-04 đang sống, fallback app thật, không 404).
- Type/spacing/lề 20/26/44/56, ba vùng 390/834/1194/1440, ảnh thật trong `photos/`.
- Docket “Bản nháp” và dải “Trả lời” vẫn **ẩn ở mọi khung** đúng như V3 polish 30.11 (“một bộ đếm tiến độ”).

**Chỉ thêm cho ngày 4**

- Token nhịp + 5 keyframe + rule `:active` + stagger reveal; không thư viện ngoài.
- `screen.js`: thêm class `is-current`/`is-entering` và `data-enter` để CSS biết lần vẽ đầu và lần đổi màn. Không đổi luồng, seed hay dữ liệu.

**Bốn sửa nhỏ, có lý do**

1. **Login nói thật**: bản V3 đang ghi “Đã gửi mã 8 số tới …” dù không gửi gì. Ngày 4 đổi thành “Bản xem trước: mã 8 số sẽ gửi tới … trong app thật. Không gửi email nào và không tạo phiên ở đây.”; Google ghi “không mở, không tạo phiên”. Không có phiên, avatar hay token.
2. **CTA reveal ở 1194/1440**: V3 để `.r-foot` static, mà reveal có 1 lead + 6 hàng nên CTA rơi dưới đáy. Ngày 4 pin foot như 390/834; nội dung vẫn cuộn dưới foot.
3. **Reveal so le đủ 6 hàng**: V3 chỉ so le 3 hàng đầu; 3 hàng sau hiện cùng lúc. Ngày 4 so le 50ms/hàng, tổng vẫn 760ms.
4. **Link cụm**: thanh 5 cụm và các link trong màn trỏ `../discover`, `../event`, `../me`, `../host` của chính `day-04-motion/` (đã có bản cụm khác); `data-app` vẫn là fallback “app thật” nếu cụm chưa sống.

## 4 · Reduce Motion

`@media (prefers-reduced-motion: reduce)` cuối `screen.css` tắt **mọi** animation/transition và delay trong `.bb-screen`. Không còn trạng thái “chờ 140ms mới thấy lead”: reveal hiện đủ tiêu đề, chips, lead, 6 hàng, CTA ngay từ frame đầu.

- Ảnh chứng minh: `frames/onboarding-reduce-05-{390,834,1194,1440}.png`, chụp **không** `capture=1`, `reducedMotion: 'reduce'`, sau 900ms.
- `check-states.mjs` kiểm thêm: `matchMedia` đúng, `animationName === 'none'` trên section/title/lead/row/paper, `animationDelay === '0s'`, mọi hàng opacity 1, CTA vẫn thấy.
- Bản tĩnh vẫn dùng được: không có control nào phụ thuộc animation để hiện; `.is-entering` chỉ là hiệu ứng, không phải điều kiện hiển thị.

## 5 · Rig Remotion (ảnh thật)

Rig dùng **chính 9 ảnh 390×844** của bản nộp (`frames/onboarding-01..09-390.png`), copy vào `docs/prototypes/rig/public/screens/onb04/`. Không vẽ lại màn hình, không dùng ảnh minh hoạ.

- Composition: `OnboardingRhythm`, 720×960, 30fps, **378 frame = 12,6s**.
- Mỗi màn giữ 42 frame (1,4s); vào màn 10 frame (333ms ở 30fps), chuyển bước 11 frame (366,7ms), bấm 3 frame (100ms), reveal 23 frame (766,7ms). Đây là làm tròn lên frame gần nhất của 320/90/360/760ms; CSS vẫn chạy đúng ms, rig chỉ để so bằng mắt.
- Still chứng minh: `frames/onboarding-rig-01-enter.png` (frame 5), `-02-press` (61), `-03-step` (89), `-04-reveal` (180); MP4 `frames/onboarding-rhythm.mp4` (884KB).
- Lệnh:
  ```bash
  cd docs/prototypes/rig
  npx remotion compositions src/index.js
  npx remotion render src/index.js OnboardingRhythm out/onboarding-rhythm.mp4 --codec=h264
  npx remotion still src/index.js OnboardingRhythm out/rhythm-enter.png --frame=5
  ```
- Reveal có thêm diagram 3 thanh đúng offset thật: tiêu đề 0–320, lead 140–560, hàng 190–710 (ms), để so nhịp mà không phải dựng lại từng phần tử của ảnh.

## 6 · Nguồn

Hai nguồn ngoài, đọc **30.11.2026**, lấy từ `../RESEARCH-SOURCES.md › onboarding`:

| Nguồn | URL | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- |
| Duolingo | https://duolingo.com | Một câu một màn, tiến độ thấy được, phản hồi chạm tức thì; trả lời xong mới đi tiếp | Tiến độ 9 vạch, phản hồi bấm 90ms, không chặn câu hỏi | Không copy màu, linh vật hay streak |
| Headspace | https://headspace.com | Khoảng trắng và nhịp thở: nội dung đến chậm, không nhồi chữ | Nhịp vào 320ms, reveal 760ms có thứ tự, tiêu đề đọc ngay | Không copy illustration/âm thanh |

Một nguồn trong nhà:

- `docs/prototypes/archive/banbe-onboarding-v5-standalone.html` — đọc **30.11.2026**. Giữ thứ tự ba câu → Dành cho bạn → consent; bỏ khung điện thoại, overlay và pixel cũ.
- Baseline bắt buộc: `../day-03-states_V3/onboarding/` + `../day-03-states_V3/README.md` — đọc **30.11.2026**. Giữ nguyên 9 state/type/spacing/icon; chỉ thêm nhịp.
- Code chỉ đọc: `src/screens/App.jsx`, `src/screens/Login.jsx`, `src/screens/EventOnboarding.jsx`. Không sửa.

## 7 · Dữ liệu thật

Kiểm **30.11.2026 00:45 +07** bằng `GET https://www.banbe.app/api/photo-share?eid=<id>`; đọc tên, ngày, giờ, khu, giá, ảnh.

| id | Tên | Bắt đầu (+07) | Khu | Giá | Ảnh |
| --- | --- | --- | --- | --- | --- |
| `tranhtoi` | Trăng Tối Acoustic | Thứ Hai 30.11.2026 · 20:00 | Quận 1 | 220.000₫ | `DSCF4212.jpg` |
| `gomxanh` | Gốm Xanh Biên Hoà | Thứ Ba 01.12.2026 · 18:00 | Quận 1 | 120.000₫ | `DSCF2539.jpg` |
| `phimcu` | Phim Cũ, Ảnh Mới | Thứ Tư 02.12.2026 · 17:00 | Quận 5 | 90.000₫ | `DSCF2023.jpg` |
| `maydo` | Một Buổi May Đo | Thứ Năm 03.12.2026 · 15:00 | Bình Thạnh | 650.000₫ | `DSCF4254.jpg` |

Bốn buổi này là toàn bộ cửa sổ đang mở lúc kiểm. `chophien`, `bunchay`, `saxsang` đã qua nên không tính vào “4 buổi đang mở”. Bước 5 khi trả lời đủ ba câu: 3 buổi khớp (nhạc + phòng tranh + buổi tối + đến 600k); `maydo` 650k bị loại. V3 hiện **tất cả bảy** buổi trong danh sách (1 lead + 6 hàng), buổi khớp đứng trước; vì vậy paper cuộn ở bước 5, CTA vẫn pin.

Không có sự kiện hết vé/huỷ/giữ chỗ hết hạn trong bốn id này; các trạng thái đó thuộc cụm Event, không vẽ ở đây.

## 8 · Consent & Login: thật đến đâu

- **Consent**: hai consent thật của web — bản tin thứ Năm (`digest`) và chế độ tổ chức (`hosting`). Mặc định tắt; “Để sau” ghi `false`; bật tổ chức không tạo sự kiện. Push chưa có trên web nên không vẽ. Lưu trong `sessionStorage`, không gọi Supabase.
- **Login trống**: đúng `Login.jsx` — không lỗi đỏ, không nút gửi, chỉ helper “Nhập email để nhận mã.”. Đây là **chưa có lỗi trống**, không phải lỗi bị ẩn.
- **Login sai định dạng**: đúng câu “Email chưa đúng định dạng (ví dụ: ban@email.com)”, không nút gửi.
- **Không gửi thật**: bấm gửi chỉ đổi dòng trạng thái thành “Đã thử · vẫn chưa có phiên đăng nhập.” và ghi chú “Bản xem trước … Không gửi email nào và không tạo phiên ở đây.”. Google không mở popup, không tạo phiên.
- Không avatar, tên, token hay dòng “Đã đăng nhập”. Home/Map/Sự kiện luôn mở.

## 9 · Bố cục và kiểm

- **9 màn × 4 khung**, không tràn ngang; 390 một cột, 834 hai cột, 1194/1440 một tờ rộng (docket đã bỏ theo V3 polish).
- 8 màn đầu/consent/login không cuộn dọc. **Riêng bước 5** paper cuộn 215px (390), 65px (834), 197px (1194), 151px (1440) vì V3 hiện 1 lead + 6 hàng; CTA `.r-foot` sticky nằm trong đáy khung ở cả 4 khung. Đây là hiện trạng V3, không phải cắt nội dung: danh sách cuộn dưới CTA.
- 390: mọi control ≥44px; focus thấy được; Tab/Enter/Escape dùng được.
- `node docs/prototypes/day-04-motion/onboarding/check-states.mjs` → **797 pass · 0 fail**:
  - 36 tổ hợp 9 màn × 4 khung: đúng một section, không lỗi console/page, không tràn ngang, không ảnh gãy, docket/strip ẩn, tiến độ đúng `n/9`, heading đúng, có đường thoát, 44px ở 390.
  - 8 màn ngoài reveal: `paper/screen/main/evidence/body` không cuộn, không phần tử dưới đáy. Reveal: CTA sticky thấy được; phần list dưới đáy là nội dung cuộn.
  - Nhịp: token 320/90/360/760 đúng khoảng; paper enter `ob-paper-in .32s`; bước `ob-step-in .36s`, opacity khởi đầu .35, sau 430ms opacity 1; bấm thật bằng chuột: scale <1, transition 90ms, `offsetHeight` không đổi; reveal title delay 0, 6 hàng `ob-row-in`, hàng cuối kết thúc ≤760ms, sau 820ms opacity 1.
  - Reduce: animation none, delay 0, 6 hàng opacity 1, CTA thấy.
  - Flow, consent, login, no-match, stage, deep link `#b5`, link cụm V3 đều 200.
- Ảnh: **36 frame bước + 4 reduce + 1 overview = 41 PNG**; overview 1440×2393, đủ 36 ô. Thêm 4 still rig + 1 MP4. Kích thước frame đúng 390×844, 834×1194, 1194×834, 1440×900.
- Đã mở overview + 8 frame full-size (01-390, 02-1440, 05-390, 05-1440, 06-390, 08-834, reduce-05-390, 04 rig still). Không thấy CTA mất, chữ chồng, ô ảnh trống. 36 frame còn lại chỉ xem qua overview, không mở từng ảnh full-size.
- Mtime: source mới nhất `screen.js`/`screen.css` trước 17:20; frame sớm nhất 17:18; rig 17:21; MP4 17:22. Ảnh mới hơn source.
- Không sửa `src/`, `ios/`, `supabase/`; không deploy, không commit.

**Chưa kiểm**: Safari/iOS thật, VoiceOver, bàn phím ảo, Supabase/OAuth thật, đo bằng Performance API (số nhịp đọc từ CSS, không đo jank), MP4 trên nhiều trình phát, scrollbar macOS. Rig dùng ảnh tĩnh 390 nên không chứng minh layout 834/1194/1440 trong video; các frame PNG mới là bằng chứng layout.

## 10 · Tệp

```
docs/prototypes/day-04-motion/onboarding/
  index.html            9 màn V3 + stage, hint nhịp
  screen.css            2.569 dòng: V3 + khối "Ngày 4 · nhịp"
  screen.js             1.422 dòng: V3 + is-current/is-entering
  notes.md
  photos/               7 ảnh thật (4 của V3 + 3 collage)
  capture-states.mjs    41 ảnh + overview + capture.md
  check-states.mjs      797 assertion
docs/prototypes/day-04-motion/frames/
  onboarding-01..09-{390,834,1194,1440}.png   36 frame
  onboarding-reduce-05-{390,834,1194,1440}.png 4 frame
  onboarding-overview-1440.png                 1440×2393
  onboarding-rig-01-enter.png … 04-reveal.png  4 still rig
  onboarding-rhythm.mp4                        378 frame, 12,6s
  capture.md
docs/prototypes/rig/src/onb04.js
docs/prototypes/rig/src/OnboardingRhythm.jsx
docs/prototypes/rig/public/screens/onb04/step-01..09.png
```
