# Cụm 1/5 · Onboarding & first-run

**Ngày 3/8 · dựng 29–30.11.2026 · đứng riêng, toàn màn**

Một lần đầu có thể bị bỏ dở ở bất kỳ đâu: chưa trả lời, trả lời một phần, bỏ qua cả ba câu, quay lại sau khi đã xem Gợi ý, hoặc dừng ở consent / đăng nhập. **V3 có 9 màn** (Chào · Sở thích · Thời gian · Ngân sách · Gợi ý · Tổng hợp · Host · Đăng nhập · Xong); bốn seed first-run bên dưới là cách xem các nhánh, không phải tổng số state. Không tự tạo phiên đăng nhập.

- Mở stage: `http://127.0.0.1:4174/day-03-states_V3/onboarding/index.html`
- Mở thẳng một trạng thái: `?state=new|two|skipped|return|login-empty|login-bad`
- Ảnh chụp dùng `?embed=1&state=…&step=…&capture=1` (ẩn thanh stage).
- Nộp: `index.html`, `notes.md`, `frames/onboarding-*.png` (bộ frame cũ 32 ảnh bước + 1 overview), `frames/capture.md`.

## 1 · Đã dựng gì

| Bước | Màn | Lấy từ đâu | Ghi chú |
| --- | --- | --- | --- |
| 1 | Chào | 4 sự kiện thật + copy của luồng v5 | Không có input; đây không phải tờ khai |
| 2 | Sở thích | `QUESTIONS[0]`, type có sự kiện thật | 3 loại đang mở: Nhạc, Phòng tranh, Thời trang |
| 3 | Thời gian | `AVAILABILITY` | Ngày thường / Cuối tuần / Ban ngày / Buổi tối |
| 4 | Ngân sách | `BUDGET_TIERS` | 4 mức thật: 0 / 200k / 600k / không giới hạn |
| 5 | Gợi ý | `revealPlan`, không bao giờ trống | Có banner “quay lại sau reveal” — xem mục 6 |
| 6 | Tổng hợp | `CONSENTS` (web) | Consent bản tin thứ Năm 18:00; mặc định tắt |
| 7 | Host | `CONSENTS` (web) | Consent tổ chức; mặc định tắt; không tạo sự kiện nào |
| 8 | Đăng nhập | `Login.jsx` + luồng khách | Trống / sai định dạng; không gửi, không phiên |
| 9 | Xong | Điểm kết thúc của `skipAll` | App thật về Home; màn Xong là đề xuất hiển thị |

**“Đứng riêng”** lấy từ quyết định `onb-shell: alone` của owner trong `docs/prototypes/decisions/day-02.json` (2026-11-28 16:29 +07). Không có app header, rail hay dock. Cột 190/210px bên trái là **bản nháp first-run** của chính màn, không phải điều hướng app; nó chỉ hiện ở 1194/1440.

`docs/prototypes/decisions/day-03.json` **chưa có** vào lúc dựng. Câu `onb-state` trong `docs/prototypes/questions/day-03.json` (consent xuất hiện lúc nào) cũng chưa được owner trả lời. Bản này đặt consent **sau reveal, trước Login**, đúng câu “consent + đăng nhập sau giá trị” trong brief; không coi đó là quyết định đã chốt.

## 2 · Bốn seed first-run trong 9 màn V3

| Trạng thái | Seed | Mở ở | Dữ liệu | Ảnh |
| --- | --- | --- | --- | --- |
| Mới | `new` | 1 · Chào | Không câu trả lời, không consent | `onboarding-01-*` |
| Đã chọn 2 loại | `two` | 2 · Sở thích | `interests = ['music','gallery']`; thời gian/ngân sách chưa | `onboarding-02-*` |
| Bỏ qua cả 3 câu | `skipped` | 9 · Xong | `skippedAll = true`; mọi câu trả lời bị xoá; consent không hỏi | `onboarding-09-*` |
| Quay lại sau reveal | `return` | 5 · Gợi ý | 2 loại + buổi tối + trung bình; `digest = true`; `seenReveal = true` | `onboarding-05-*` |

Hai trạng thái Login đi kèm:

| Trạng thái | Seed | Mở ở | Dữ liệu | Ảnh |
| --- | --- | --- | --- | --- |
| Login trống | `login-empty` | 8 | Cùng 3 câu trả lời; email rỗng | `onboarding-08-empty-*` |
| Login sai định dạng | `login-bad` | 8 | Cùng 3 câu trả lời; `ban@email`; đã blur | `onboarding-08-*` |

Consent đã chọn nằm ở bước 6 (`digest = true`, công tắc “Đang bật”); consent để sau nằm ở bước 7 (`hosting = false`, nút “Để sau” vẫn hiện). Không có giá trị thứ ba “đã để sau” trong app: chỉ có `true`/`false`.

## 3 · Đường thoát của từng trạng thái

| Trạng thái | Tiếp | Bỏ qua | Về Welcome | Lối khác |
| --- | --- | --- | --- | --- |
| Mới | `Bắt đầu` → 2 | `Bỏ qua cả 3 câu` → 9 | — | Home / Map / Sự kiện (app thật) |
| 2 loại | `Tiếp` → 3 | `Bỏ qua cả 3 câu` → 9 | `‹ Chào` → 1 | — |
| Bỏ qua | — | `Đổi ý · trả lời 3 câu` → 2 | `Về Welcome` → 1 | Home / Map / Sự kiện (app thật) |
| Quay lại | `Tiếp tục` → 6; `Đăng nhập` → 8 | — | Banner `Về Welcome` → 1 | `‹ Ngân sách` → 4; sửa từng câu; Home / Map / Sự kiện |
| Consent bản tin | `Tiếp` → 7 | `Để sau` → 7 | `‹ Dành cho bạn` → 5 | Công tắc bật/tắt |
| Consent tổ chức | `Tiếp` → 8 | `Để sau` → 8 | `‹ Bản tin` → 6 | Công tắc bật/tắt |
| Login trống / sai | — | — | `‹ Tổ chức` → 7 | Home / Map / Sự kiện; Google chỉ hiện ghi chú |
| Xong | — | — | `Về Welcome` → 1 | Home / Map / Sự kiện; Đổi ý → 2 |

Không màn nào là ngõ cụt: mọi màn có `data-go` hoặc link app thật; `Escape` lùi một bước (ở màn Xong về Welcome); “Làm lại” trên stage xoá state và mở bước 1. Trạng thái Login không có nút gửi khi email chưa hợp lệ, nên không có vòng lặp “bấm mà không biết vì sao”.

## 4 · Dữ liệu thật

Kiểm **30.11.2026 00:45 +07** bằng `GET https://www.banbe.app/api/photo-share?eid=<id>`; đọc tên, ngày, giờ, khu, giá, và ảnh trả về. Ảnh dùng lại từ `app/public/photos`; không ảnh nào được tạo.

| id | Tên | Bắt đầu (+07) | Khu | Giá | Ảnh | Link |
| --- | --- | --- | --- | --- | --- | --- |
| `tranhtoi` | Trăng Tối Acoustic | Thứ Hai 30.11.2026 · 20:00 | Quận 1 | 220.000₫ | `DSCF4212.jpg` | `https://www.banbe.app/event/tranhtoi` |
| `gomxanh` | Gốm Xanh Biên Hoà | Thứ Ba 01.12.2026 · 18:00 | Quận 1 | 120.000₫ | `DSCF2539.jpg` | `https://www.banbe.app/event/gomxanh` |
| `phimcu` | Phim Cũ, Ảnh Mới | Thứ Tư 02.12.2026 · 17:00 | Quận 5 | 90.000₫ | `DSCF2023.jpg` | `https://www.banbe.app/event/phimcu` |
| `maydo` | Một Buổi May Đo | Thứ Năm 03.12.2026 · 15:00 | Bình Thạnh | 650.000₫ | `DSCF4254.jpg` | `https://www.banbe.app/event/maydo` |

- Bốn buổi này là toàn bộ cửa sổ **đang mở** tại lúc kiểm. `chophien`, `bunchay`, `saxsang` đã qua nên không được tính vào “4 buổi đang mở”.
- Bảng bên phải của bước 1 và 5, và bảng “Bạn vẫn xem được” của bước 9, đều dùng đúng bốn id này.
- Bước 5 khi trả lời đủ ba câu: 3 buổi khớp (nhạc + phòng tranh + buổi tối + đến 600k); `maydo` 650k bị loại. Khi chỉ chọn hai loại, tiêu đề là “2 loại, 3 buổi”.
- Bước 6 là ví dụ email **ba buổi** lấy từ bốn sự kiện trên. App thật gọi bản tin là bản tin cuối tuần; bốn sự kiện đang mở đều là ngày thường, nên bản xem trước ghi “Tuần này” thay vì bịa một sự kiện cuối tuần. Đây là **copy đề xuất**, không phải copy nguyên văn của app.
- Không có sự kiện nào bị hết vé / huỷ / giữ chỗ hết hạn trong bốn id này. Các trạng thái đó thuộc cụm Event, không được vẽ ở đây.

## 5 · Consent và Login: thật đến đâu

### Consent

- App web có hai consent trong luồng này: **bản tin thứ Năm** (`digest`) và **chế độ tổ chức** (`hosting`). `CONSENTS` còn có `push`, nhưng web không có system prompt; **push chưa có trong bản này**.
- Một màn một quyết định. `Để sau` ghi `false` và đi tiếp; `Tiếp` giữ giá trị công tắc. Không có trạng thái “đã để sau” riêng, không có lần hỏi lại trong cùng phiên.
- Bản tin mặc định tắt; chế độ tổ chức mặc định tắt; bật tổ chức không tạo sự kiện nào.
- Prototype lưu lựa chọn trong `sessionStorage` (`bb:onboarding:state`) để reload còn trạng thái. Không ghi Supabase, không gọi `complete_settings_onboarding`.

### Login

- **Trống không phải lỗi** trong `Login.jsx`: nút gửi chỉ xuất hiện khi `emailValid`; email rỗng chỉ hiện dòng “Nhập email để nhận mã.”. Prototype giữ đúng vậy — không có viền đỏ, không có “Email chưa đúng định dạng” khi chưa nhập.
- **Sai định dạng** hiện đúng câu của app: “Email chưa đúng định dạng (ví dụ: ban@email.com)”, sau khi rời ô hoặc gửi. Nút gửi vẫn ẩn.
- **Không gửi thật**: bấm gửi chỉ đổi dòng trạng thái thành “Đã thử · vẫn chưa có phiên đăng nhập.” và ghi chú “Bản xem trước: mã 8 số sẽ gửi tới … trong app thật. Không gửi email nào và không tạo phiên ở đây.”
- **Google** chỉ hiện ghi chú “Google mở cửa sổ đăng nhập trong app thật. Bản xem trước không mở, không tạo phiên.”; không mở popup.
- Không có avatar, tên người dùng, token hay dòng “Đã đăng nhập”. Dòng phiên luôn là “Chưa có phiên đăng nhập.” hoặc “Đã thử · vẫn chưa có phiên đăng nhập.”.
- Luồng này là **khách xem trước**: giữ ba câu trả lời bằng tài khoản là lời mời, không phải hàng rào. Home / Map / Sự kiện luôn mở ở app thật.

## 6 · Chưa có, hoặc là đề xuất

| Thứ | App thật | Bản này |
| --- | --- | --- |
| Lỗi “email trống” | **Chưa có** — chỉ ẩn nút gửi, không báo đỏ | Giữ đúng: dòng hướng dẫn, không lỗi |
| Giá trị consent “để sau” | **Chưa có** — chỉ `false` | `Để sau` ghi `false`; docket hiện “Tắt” |
| Màn quay lại sau reveal | **Chưa có** — sau reveal, resume đi tiếp consent; draft chỉ lưu khi còn câu hỏi | Banner “Bạn đã xem Dành cho bạn” là **đề xuất**; dữ liệu vẫn là dữ liệu thật |
| Màn “Xong” sau khi bỏ qua | **Chưa có** — `skipAll` xong về Home, không hỏi consent | Bước 9 là **đề xuất** để nhìn thấy đã bỏ qua gì; không phải state lưu trong app |
| Consent push | Web **chưa có** system prompt | Không vẽ |
| Phiên đăng nhập / đăng nhập thành công | Có thật, qua Supabase/OAuth | **Chưa vẽ**; vẽ sẽ là bịa phiên |
| Quên mật khẩu, đăng ký, policy consent | Có ở Login | Ngoài cụm này; không dựng |
| `saveFailed`, `settingsFailed` | Có stage trong flow | **Chưa dựng**; ngoài bốn seed first-run |
| Hết vé / huỷ / giữ chỗ hết hạn / host | Thuộc Event / Host / Me | **Chưa có trong cụm onboarding**; không bịa. Link sang cụm Event ở docket |
| For You rỗng | **Chưa có** — `revealPlan` không bao giờ trống; tối đa 5, cố đủ 3 khi có đủ sự kiện | Đã kiểm nhánh không khớp: vẫn 1 lead + 3 row + câu “Không có buổi nào khớp…” |
| Bản tin cuối tuần | Copy thật nói cuối tuần | Bốn sự kiện mở không có cuối tuần; ví dụ ghi “Tuần này” (đề xuất copy). Đây là ảnh dựng, không phải email sẽ gửi đúng tuần |

## 7 · Nguồn

Hai nguồn ngoài, đọc **30.11.2026**, lấy từ `docs/prototypes/RESEARCH-SOURCES.md › onboarding`:

| Nguồn | URL | Học | Giữ | Bỏ |
| --- | --- | --- | --- | --- |
| Luma | https://lu.ma | Guest xem sự kiện trước; host/guest tách; đăng nhập xuất hiện ở hành động giữ chỗ, không chặn xem | Cho khách Home/Map/Event; Login ở cuối; “Để sau” | Không copy giao diện, màu hay calendar của Luma |
| NN/g — onboarding tutorials | https://www.nngroup.com/articles/onboarding-tutorials/ | Tutorial/onboarding nên bỏ qua được, có lối quay lại; đừng bắt buộc tour | Nút bỏ qua ở mọi câu, “Về Welcome”, Escape lùi | Tour bắt buộc, overlay không đóng được |

Một nguồn trong nhà:

- `docs/prototypes/archive/banbe-onboarding-v5-standalone.html` — đọc **30.11.2026**. Giữ thứ tự ba câu → Dành cho bạn → consent; bỏ khung điện thoại, overlay và pixel cũ.
- Đối chiếu code (chỉ đọc, không sửa): `src/lib/onboardingFlow.js`, `src/lib/eventPrefs.js`, `src/screens/EventOnboarding.jsx`, `src/screens/Login.jsx`. Bản trước: `docs/prototypes/day-02-shell/onboarding/index.html`.
- Luật “màn đầu không phải tờ khai” và “consent + đăng nhập sau giá trị” lấy từ brief ngày 3; câu hỏi `onb-state` trong `questions/day-03.json` vẫn chưa có câu trả lời chính thức.

## 8 · Bố cục đã đo

Đo bằng `getBoundingClientRect` ở `?state=two&step=2`, Chromium 1:1, không scale:

| Khung | Tờ | Nội dung chính | Evidence | Docket | Dải trạng thái |
| --- | --- | --- | --- | --- | --- |
| 390×844 | 390 | 350 (lề 20) | ẩn (cột phụ) | không | có, trên câu hỏi |
| 834×1194 | 834 | 465 (main 517, lề 26) | 273 (317, lề 22) | không | có, 6 bước |
| 1194×834 | 1004 | 515 (main 603, lề 44) | 309 (369, lề 30) | 190 | không |
| 1440×900 | 1230 | 620 (main 732, lề 56) | 372 (448, lề 38) | 210 | không |

- Không có tràn ngang ở cả bốn khung; mọi nút/link/input ở 390 cao ≥44px.
- **Không cuộn dọc** ở cả 36 tổ hợp 9 màn × 4 khung: `paper`, `.bb-screen`, `.ob-main`, evidence và `body` đều có `scrollHeight = clientHeight`; không phần tử nào nằm dưới đáy tờ.
- 390 là một cột, evidence phụ ẩn để CTA và nội dung chính nằm trọn trong 844px; đây là responsive, không phải cắt nội dung. 834 là hai cột sau dải 75px; 1194/1440 là ba vùng, docket chỉ là bản nháp.
- Dành cho bạn: 390 dùng lead ngang + 4 buổi; 834 dùng lead dọc + 3 hàng; 1194/1440 dùng lead ngang + 3 hàng. Màn Xong ở 1194 đã bỏ phần tràn 30px; welcome 1194/1440 đã hạ collage để footnote còn 10px thở.

## 9 · Kiểm

- `node docs/prototypes/day-03-states_V3/onboarding/check-states.mjs` → **743 pass · 0 fail** cho **bộ seed cũ**.
  - 10 tổ hợp seed cũ × 4 khung (9 bước + Login trống + Login sai): đúng một section, không lỗi console/page, không tràn ngang, không ảnh gãy, không dock/rail, `hidden` đúng. **V3 9 màn chưa chạy lại toàn bộ matrix sau khi đổi nhãn step 5–7.**
  - Mỗi tổ hợp có 6 assertion chống cuộn/cắt: paper, screen, main, evidence, body và không phần tử nào dưới đáy frame. Đây là kiểm tra mới bắt lỗi 75px ở 834, 84px ở welcome 1194, 30px ở Xong 1194 và 414px ở reveal 1440.
  - 390: mọi control ≥44px; docket ẩn; dải trạng thái hiện đúng bước.
  - 1194/1440: docket 190/210; dải ẩn.
  - Flow: mới → 2 loại → tiếp → lùi (giữ lựa chọn) → bỏ qua → Xong → Đổi ý → Welcome.
  - Consent: bản tin đã bật; “Để sau” ghi tắt; tổ chức bật rồi “Để sau” ghi tắt.
  - Login trống: không lỗi, không nút gửi, có helper; sai định dạng: đúng câu app, không nút gửi; hợp lệ: gửi mô phỏng, ghi chú “không gửi email”, vẫn “chưa có phiên”; Google không popup.
  - Deep link `?state=return#b5` mở đúng reveal + banner; “Làm lại” xoá seed; các nút seed ghi `?state=`.
  - For You không khớp: vẫn 1 lead + 3 row, câu “Không có buổi nào khớp…”.
  - Cụm khác: ít nhất một cluster day-3 trả HTML thật (không phải directory listing); link `../event/index.html` trong docket trả 200; 4 link cluster trong stage đều 200.
- Ảnh: **32 frame bước + 1 overview = 33 PNG** của bộ seed cũ. Kích thước đúng 390×844, 834×1194, 1194×834, 1440×900; overview 1440×1352. Đây không phải bộ frame 9 màn V3.
- Mtime (giờ máy +01): source mới nhất `screen.css` **19:21:39**; frame sớm nhất **19:22:44**; overview **19:22:51**; `capture.md` **19:22:52**. Mọi frame đều sau source.
- Đã mở **33/33 ảnh onboarding cũ** (bộ frame cũ + 4 login trống + overview): không ảnh nào mất CTA, không chữ chồng, không ô ảnh trống; overview hiện đủ 16 frame. Các ảnh cụm khác trong `frames/` không bị script này ghi đè.
- Link đã kiểm: `day-03-states_V3/event` 45.434 B, `discover` 4.709 B, `me` 3.837 B — tất cả 200, không có “Directory listing”.
- Không sửa `src/`, `ios/`, `supabase/` (git diff rỗng cho ba thư mục này). Không deploy, không commit.

**Chưa kiểm**: iPhone/Safari thật, VoiceOver, bàn phím ảo, Supabase/OAuth thật, nội dung bên trong các cụm khác, scrollbar trên macOS. Ảnh chụp chỉ là Chromium headless, `prefers-reduced-motion: reduce`; đã xem từng ảnh onboarding nhưng không đo pixel từng ảnh.

## 10 · Tệp

```
docs/prototypes/day-03-states_V3/onboarding/
  index.html            505 dòng
  screen.css            2.221 dòng (nền day-2 + override day-3 + fit pass)
  screen.js             1.286 dòng
  notes.md
  photos/               4 ảnh dùng thật: DSCF2023, 2539, 4212, 4254
  capture-states.mjs    tái lập 32 frame + overview + capture.md
  check-states.mjs      743 assertion (gồm 6 assertion chống cuộn mỗi tổ hợp)
docs/prototypes/day-03-states_V3/frames/
  onboarding-01..09-{390,834,1194,1440}.png  (frame cũ; V3 9 màn chưa chụp lại)
  onboarding-08-empty-{390,834,1194,1440}.png (4 frame Login trống)
  onboarding-overview-1440.png
  capture.md
```

Bước 01, 02, 05, 06, 07, 08, 09; bước 08 có thêm biến thể `08-empty`. Không có frame cho bước 3/4 vì chúng là câu hỏi một màn, không phải trạng thái first-run được yêu cầu; mở stage để xem.
