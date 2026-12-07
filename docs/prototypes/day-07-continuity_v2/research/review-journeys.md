# Review: 4 hành trình thật qua lớp Nối liền (ngày 7)

Người xem: senior UX, lần đầu dùng, thẳng thắn. Chạy bằng Playwright/Chromium headless trên bản phục vụ ở `127.0.0.1:4177`, chỉ đi bằng link/nút thật (state pill của stage chỉ dùng khi ghi rõ). Ảnh và script ở `/private/tmp/claude-501/s/159719774545/scratchpad/journeys/`.

## Verdict

- **Continuity: 5/10.** Lớp `continuity.js` làm đúng ba việc nhỏ và làm tử tế: nút "Về <cụm> · bN" trả đúng bước, scroll được nhớ (500px khôi phục chính xác), vé mang `?ticket=` và hàng "Từ vé" được đánh dấu, Hub mang tên buổi. Nhưng "nối liền" mới nối **địa chỉ**, chưa nối **người dùng**: vai (Khách/Thành viên/Host), tab, gu thật và ý định (đang giữ chỗ buổi nào) đều rơi rụng khi qua cụm hoặc khi Back. Dải "Dành cho bạn · từ 3 câu trả lời" **không đổi thứ tự thẻ nào** (đã đo: `chophien,bunchay,saxsang,tranhtoi,gomxanh` giống hệt có và không có `?types=`), nên lời hứa của nó là giả.
- **Hub premium: 7.5/10.** Giống một trang review chuyên nghiệp hơn là dev page: serif lớn, tab pill có đếm state, bảng "Vừa đi qua đâu" và "Năm câu Glance" đọc được ngay. Trừ điểm: khung app thấp (~640px) nên dock nổi đè giữa thẻ ở chế độ "Vừa", hero chiếm gần cả màn đầu, mở mặc định ở Khám phá thay vì Onboarding, và ở 390 thì phần chrome (hàng 390/834/…, Trạng thái, Vai, 17 state pill) đẩy chính chiếc điện thoại xuống tận ~y=1300.

Ghi chú môi trường: server dev trả `ERR_CONNECTION_RESET` ngẫu nhiên và Google Fonts được tải từ mạng ngoài (có một lần trang hiện không CSS), nên cần retry khi tự động hoá; đừng đổ cho prototype.

---

## Hành trình 1: khách mới, onboarding → gu → For You → mở buổi → giữ chỗ → đăng nhập

| # | Hành động | Đến | Mang theo gì | Vấn đề |
|---|---|---|---|---|
| 1 | Mở `onboarding#b1`, "Bắt đầu 3 câu hỏi" | `#b2` | Không | Tốt. Welcome tối màu, các cụm sau sáng màu: nhảy theme không báo. |
| 2 | Chọn Nhạc + Supper club, Tiếp; Cuối tuần, Tiếp; Thấp | `#b3` → `#b4` | `bb:onboarding:state` | "Tiếp" ở b3 chạy cả khi chưa chọn gì, trong khi b4 bắt chọn một mức: không nhất quán. |
| 3 | "Xem Dành cho bạn" | `#b5` reveal | 3 câu trả lời hiện lại | Reveal nói "1 buổi khớp" nhưng nút chính nói "Vào Home xem 7 buổi" (và sau đó Home nói 9 buổi). Ba con số cho một tập sự kiện. |
| 4 | "Vào Home xem 7 buổi" | `discover?foryou=1&from=onboarding&fb=5&types=music,supper#b1` | Chỉ **loại** (2/3 câu); thời gian "Cuối tuần" và ngân sách "Thấp" rơi | Dải ghi "Dành cho bạn · từ 3 CÂU trả lời" nhưng chỉ dùng 1 câu. Thẻ không đổi thứ tự. Tab đang mở là "Tất cả", không phải For You. Đầu trang ghi "9 buổi tuần này" trong khi onboarding nói "Bảy buổi". |
| 5 | Mở Bữa Chay Sân Gạch | `event?from=discover&fb=1&event=bunchay#b9` (khách) | Pill "Về Khám phá b1" | `foryou=1&types=` **không** nằm trong `originHref()`, nên Back sẽ mất gu. |
| 6 | Back trong app (`data-v23-back`) | `discover?back=1&from=event&fb=9#b1` | Scroll | **Dải gu biến mất** (`.bb-cont-taste` = false). Pill giờ là "Về Sự kiện b9": đi vòng ping-pong chứ không phải đường về. |
| 7 | Mở lại buổi, "Đăng nhập để giữ chỗ" | `onboarding?from=event&fb=9#b8` | Không có `event=bunchay` | Màn đăng nhập nói chung chung "Giữ lựa chọn, nhận vé", không nhắc tên buổi đang giữ. |
| 8 | Nút Back trong app ở màn đăng nhập | `onboarding#b7` | Không | Nhãn "‹ Tổ chức", đích là câu hỏi "Bạn có muốn tổ chức buổi của mình?": người đang muốn đặt vé bị ném vào luồng Host. "Where am I?" rõ nhất toàn bộ phiên. |
| 9 | Nhập email, "Gửi mã 8 số" | Vẫn `#b8` | Không | Chỉ ra hộp "Bản xem trước… không tạo phiên". **Ngõ cụt**: không có đường nào đăng nhập xong rồi quay lại giữ chỗ. Muốn thấy `#b9` phải bấm state pill của stage. |
| 10 | "Xem tiếp với tư cách khách" | `discover?foryou=1#b1` (không `types`) | Mất gu | Dải hiện "Chưa chọn gu, nên mọi buổi xếp ngang nhau" ngay sau khi vừa chọn gu. |

## Hành trình 2: thành viên, khám phá → bản đồ → danh sách (lọc còn?) → buổi → vé → Của tôi

| # | Hành động | Đến | Mang theo gì | Vấn đề |
|---|---|---|---|---|
| 1 | Role Thành viên, tab Cuối tuần, loại Nhạc | `discover#b1` | Lọc trong state | Header vẫn "Mọi nơi · 9 buổi tuần này" khi list chỉ còn 1 buổi; loại Nhạc không có chip hiển thị trên list. |
| 2 | "Xem trên bản đồ" | `#b5` | Chip "Cuối tuần ×", "Nhạc ×", "1 buổi" | Rất tốt: lọc hiện thành chip, bottom sheet đếm đúng. Giờ ghi "CN 29.11 · 10:00" trong khi list ghi "Mai · 10:00" (hai cách gọi một thời điểm). |
| 3 | "Danh sách" | `#b1` | Cuối tuần + Nhạc **giữ nguyên** | Pass. |
| 4 | Mở Sax Buổi Sáng | Sheet nhanh | — | Nút chính là "Đã lưu" (toggle), "Giữ chỗ trên trang sự kiện" là một `<p class="ev-note">`, **không bấm được** (screen.js:1165). 8/9 buổi không có đường đặt chỗ. Hứa một cửa, không có cửa. |
| 5 | Mở Bữa Chay (buổi duy nhất có trang), 2 vé, "Giữ chỗ" | `event#b2` | `qty=2` | Nhãn Back "Về Sự kiện" nhưng href là Khám phá. |
| 6 | "Giữ 2 chỗ" | `#b3` | 29:59 đếm ngược | Banner vai nói "vé QR chỉ mở sau khi **Host** xác nhận", thân trang nói "**banbe tự xác nhận**, khoảng 1 phút". Mâu thuẫn trực tiếp. Không có CTA nào đi tiếp sau khi chuyển khoản. |
| 7 | State pill "4 Vé sống" (không có link thật) | `#b4` | Vé 1/2 | Back "Về Sự kiện" vẫn đưa về Khám phá (`fb=3`). |
| 8 | "Xem lịch của bạn" | `me?from=event&fb=4&ticket=bunchay#b2` | Ngày 28, hàng "Từ vé" có khung clay | Làm tốt, nhưng `scrollIntoView` đẩy dải "Từ vé · cùng một buổi" ra khỏi màn hình đầu: người dùng chỉ thấy chip nhỏ "Từ vé". Dải còn viết "bộ đếm vé của tài khoản mẫu là 0 vì fixture…": ngôn ngữ prototype lọt vào UI sản phẩm. Hàng chỉ ghi 380.000₫ (mua 2 vé = 760.000₫). |

## Hành trình 3: host, Của tôi → Host → Hub → Tiền & cửa → Back

| # | Hành động | Đến | Mang theo gì | Vấn đề |
|---|---|---|---|---|
| 1 | Me, role Host, "Mở Hosting" | `host?from=me&fb=1#b1` | Pill "Về Của tôi b1" | Banner nói "Bạn tổ chức 4 buổi sắp tới", đích là **bản nháp** "Nháp. Chỉ bạn thấy" của chính Bữa Chay Sân Gạch, buổi đã live ở Khám phá và đã bán 2 vé ở Sự kiện. Cùng một buổi, hai trạng thái. Không có tên buổi (không có `?event=`). |
| 2 | "Xem ở cụm Sự kiện" | `event?from=me&fb=1#b1` | — | Vai **rơi**: Me đang là Host (`bb:me:state.role=host`) nhưng Event cho xem "Thành viên · Bạn giữ chỗ 30 phút". Chủ buổi thấy giao diện người mua. |
| 3 | Event b11 (Host), "Mở Hub của buổi này" | `host?event=bunchay&from=event&fb=11#b6` | Dải "Đang mở từ Sự kiện · Bữa Chay Sân Gạch · T7 28.11" | Tốt. Nhưng link nói "Hub", màn tên "Đội & quyền". |
| 4 | "Tiền & cửa" | `#b8` | Dải giữ nguyên | Link nói "Tiền & cửa", màn tên "Xác nhận tiền vào". Copy lộ `organizerAccount` (tên trường code). Dock không highlight tab nào (không có tab Hosting). |
| 5 | Chip "Trang sự kiện" | `event?from=host&fb=8&event=bunchay#b1` | — | Về trang **b1 vai Thành viên** thay vì b11. Host thấy lại ô "Giữ chỗ". `data-cont-event` luôn hardcode `#b1`. |
| 6 | Pill "Về Sự kiện b11" | `event?back=1&from=host&fb=8#b11` | Đúng bước, đúng vai Host | Đúng. Nhưng pill giờ là "Về Host b8": chỉ nhớ một bước, không có stack. |

## Hành trình 4: người dùng cũ bấm Back 5 lần từ sâu trong Sự kiện

Đường: Khám phá (Thành viên, cuộn 500px) → Bữa Chay b1 → Giữ chỗ b2 → Thanh toán b3.

| # | Back kiểu | Đến | Mang theo gì | Vấn đề |
|---|---|---|---|---|
| 1 | Back trong app | `event#b1` (nhảy qua b2) | Cùng buổi | Nhãn "Khám phá", đích là b1. Link `data-v23-back` đã stale (`fb=3`). |
| 2 | Back trong app | `discover?back=1…#b1` | Scroll 500 **được khôi phục** | Vai **Thành viên → Khách**; tab **Dành cho bạn → Tất cả**; người vừa giữ chỗ giờ thấy "Bạn đang xem với tư cách khách · Đăng nhập". Mất vai và tab. |
| 3 | Back thứ 3, 4, 5 | Không đổi | — | Đứng im im lặng, không báo "đã về gốc". |
| 2' | Browser Back x5 (từ b3) | b2 → b1 → discover (Khách) → `about:blank` → `about:blank` | Hash step mỗi bước là một history entry | Hai lần Back cuối thoát khỏi prototype hoàn toàn. Browser Back không dùng `?back=1` nên không khôi phục scroll/state. |

## Lớp dùng chung (context strip, "Về <cụm>", dock)

- **Nút "Về <cụm> · bN"** nằm trong `.bb-stage-caption`, tức là **ngoài khung điện thoại**, giữa dãy chrome review. Trong app thật không tồn tại: người dùng thật chỉ có Back trong app (đôi khi sai nhãn). Chữ "b5", "b9" là mã state của dev. Ở hub (`?embed=1`) nó bị tắt hẳn (`paintReturn` return khi `EMBED`), nên chế độ trình diễn chính lại là chế độ không có lớp nối.
- **Dải ngữ cảnh** (`.bb-cont-ctx`, `.bb-cont-taste`): hợp ngôn ngữ thiết kế (viền mảnh, kicker clay, serif), không giống bolt-on. Nhưng ở 390 dải gu bị bó: "Đổi gu" rơi một mình xuống dòng riêng; dải Host chiếm ~100px đầu màn; dải vé bị cuộn mất. Chúng là thẻ trong luồng, không phải thanh trạng thái, nên không giữ chỗ cố định.
- **Dock** (Home · Lịch · "+" · Hộp thư · Tài khoản): đẹp, nổi như iOS. Nhưng không có chỗ cho Host/Hub/Event; ở Host nó không highlight gì, ở Event b3 nó biến mất. Người dùng không có điểm neo bất biến.
- **Chrome stage ở 390**: ~1300px chrome trước điện thoại (hàng 390/834/…, Màn, Trạng thái, Vai, hàng state). Đây là công cụ review, không phải app, nhưng reviewer ở màn hẹp sẽ đánh giá "điện thoại bé tí nằm dưới".

---

## Findings

### P0 (chặn hành trình)

**P0-1. Gu onboarding không làm gì ở Khám phá.** `injectDiscoverTaste()` (`shared/continuity.js`) chỉ vẽ dải; `discover/screen.js` không đọc `types`/`foryou` để sắp xếp. Đo: thứ tự thẻ giống hệt. Fix: trong `discover/screen.js` (hàm dựng danh sách Home) đọc `URLSearchParams.get('types')` và đẩy các `ev.type` khớp lên đầu, gắn nhãn "Khớp gu" trên thẻ; đồng thời đổi chữ dải thành "từ <N> câu bạn đã trả lời" theo số trường thật được dùng, hoặc mang cả `when`/`budget` vào `types`-giống param.

**P0-2. Vai (role) không đi theo qua cụm, và rơi khi quay về.** Mỗi cụm giữ role trong `bb:<cụm>:state` riêng (`bb:me:state.role=host` không được Event/Discover đọc). Hệ quả: Host sang Event thành "Thành viên", Thành viên Back về Discover thành "Khách". Fix: trong `continuity.js`, thêm một khoá `bb:continuity:role` ghi mỗi khi `[data-role]` đổi và đọc ở `onReady()` của mọi cụm trước khi cụm tự vẽ (map `host`→`owner`/`Chủ sự kiện` cho Event); hoặc mang `role=` trong `decorate()` và `originHref()`.

**P0-3. Đăng nhập là ngõ cụt và không nhớ ý định.** `onboarding#b8` nhận `from=event&fb=9` nhưng không `event=`, không có đường quay lại giữ chỗ, "Gửi mã 8 số" chỉ in hộp xem trước, và ‹ Back trỏ tới `#b7` "Tổ chức". Fix: `decorate()` thêm `event=` khi `CLUSTER==='event'`; trong `onboarding/screen.js` ở `#b8` đổi tiêu đề thành "Đăng nhập để giữ chỗ <tên buổi>" khi có `?event=`, và thêm CTA "Giả lập: đã đăng nhập → quay lại giữ chỗ" trỏ `originHref()`; đặt head-back của `#b8` về `originHref()` với nhãn `META[FROM].label`.

**P0-4. 8/9 buổi của Khám phá không có đường đặt chỗ cho thành viên.** `discover/screen.js:1165` render `<p class="ev-note">… trên trang sự kiện</p>` không bấm được. Fix: biến dòng đó thành `<a class="btn-line" ${cross('event','../event/index.html','#b1')}>` mở trang Bữa Chay kèm banner "Bản mẫu chỉ có một trang sự kiện" hoặc hiển thị đúng buổi đã bấm bằng `event=<id>`; tối thiểu, bỏ câu hứa.

### P1 (làm người dùng lạc)

**P1-1. Nhãn Back nói một đằng, href một nẻo.** `rewriteAppBack()` chỉ sửa `[data-head-back-label]`/`.v23-back-label`, còn các màn b2/b3/b4 của Event hiện "Về Sự kiện" (text cứng) nhưng href là Khám phá; Đăng nhập hiện "‹ Tổ chức". Fix: trong `rewriteAppBack()` gán `textContent` cho mọi `.bb-screen a[href*="back=1"] , .bb-screen button[data-head-back]` bằng `Về ${label}`, hoặc quét nhãn con `span:not(.ev-ico)`.

**P1-2. Back mất tab/lọc khi quay lại từ cụm khác.** `originHref()` chỉ mang `back/from/fb/event/ticket`. Khôi phục scroll hoạt động, tab "Dành cho bạn" → "Tất cả" thì không. Fix: lưu `{tab,type,area,query}` của Discover vào `sessionStorage['bb:continuity:view:discover']` trong `snapshotScroll()` và áp lại trong `restoreAfterPaint()` khi `BACK`; đưa `foryou/types` vào `originHref()` khi `FROM==='discover'`.

**P1-3. "Về <cụm>" chỉ nhớ 1 bước (ping-pong).** Sau khi quay về, pill đổi thành "Về <cụm vừa rời>" thay vì đường lên. Fix: giữ một stack trong `sessionStorage['bb:continuity:trail']` (push ở `decorate()`, pop khi `BACK=1`); pill hiển thị đỉnh stack, không hiển thị cụm vừa rời.

**P1-4. Chip "Trang sự kiện" của Host về b1 vai Thành viên.** `data-cont-event` handler hardcode `url.hash='#b1'`. Fix: dùng `#b11` khi cụm hiện tại là `host` và `FOCUS_EVENT` có (và role host đã mang theo, xem P0-2).

**P1-5. "Mở Hosting" từ Của tôi đến bản nháp, không phải buổi.** `me` link `../host/index.html#b1`. Banner "4 buổi sắp tới" mâu thuẫn với "Nháp. Chỉ bạn thấy" của buổi đang live. Fix: link `me` Host trỏ `#b8`/`#b6` kèm `event=bunchay`, hoặc đổi dữ liệu host `#b1` để buổi `bunchay` không là bản nháp.

**P1-6. Mâu thuẫn xác nhận thanh toán.** Banner vai Event ("vé QR chỉ mở sau khi Host xác nhận") vs trang b3 ("banbe tự xác nhận, khoảng 1 phút"); migration 213 đã bỏ tự động xác nhận. Fix: `event/screen.js` (chuỗi "banbe tự xác nhận…" ở bước 3 và mục "Đặt chỗ được bảo vệ" #3) → "Host xác nhận khi tiền về, thường trong vài phút".

**P1-7. Ba con số cho một tập sự kiện: 1 / 7 / 9.** Onboarding reveal ("1 buổi khớp", nút "7 buổi"), Khám phá ("9 buổi tuần này", "Tất cả 9 buổi"). Fix: lấy tổng từ `fixture.js` một nơi (`shared/fixture.js` → `events.length`) và dùng cho cả ba màn; bỏ "Bảy buổi" gõ tay.

**P1-8. Hub: khung app thấp, mở sai cụm, không có nút "Bắt đầu từ đầu".** Frame "Vừa" ~640px đặt dock giữa thẻ; tab mặc định là Khám phá. Fix: `index.html` — đặt `data-cluster="onboarding"` làm tab khởi tạo (hoặc nhớ tab cuối), đặt chiều cao khung theo `calc(100vh - 140px)`; thêm một dải "Hành trình" gồm 4 nút chạy 4 chuỗi link ở trên (guest/member/host/back×5) thay cho một random walk.

### P2 (đánh bóng)

**P2-1.** Pill "Về Onboarding **b5**" và mọi "bN" là mã dev. Fix: `paintReturn()` bỏ `<span class="bb-cont-b">` khi không ở chế độ review (`?review=1`), hoặc đổi thành tên màn ("Về Gợi ý").

**P2-2.** `?embed=1` tắt pill nên chế độ hub không có lớp nối. Fix: `paintReturn()` bỏ điều kiện `EMBED`, hoặc để hub vẽ pill ngoài iframe bằng `postMessage`.

**P2-3.** Dải vé bị `scrollIntoView` đẩy mất. `injectMeTicket()` → chỉ cuộn khi hàng ngoài tầm nhìn, hoặc cuộn `block:'nearest'` để dải còn thấy; sửa chữ "fixture…" thành câu sản phẩm.

**P2-4.** Dải gu hẹp ở 390: `.bb-cont-taste a` (`margin-left:auto`) rơi dòng riêng. Fix: `.bb-cont-taste{display:grid;grid-template-columns:1fr auto}`, "Đổi gu" ở cột phải đứng ngang kicker.

**P2-5.** Nhiều tên cho một khái niệm: "Hub / Đội & quyền", "Tiền & cửa / Xác nhận tiền vào", "Host / Hosting / Vận hành", "Mai · 10:00 / CN 29.11". Fix: chốt một từ trong `shared/fixture.js` (labels) và dùng ở `injectHostEvent()` links, tiêu đề `host/screen.js#b6/#b8`, và định dạng ngày Map.

**P2-6.** Header Discover không theo lọc ("9 buổi tuần này" khi còn 1). Fix: `discover/screen.js` dựng subtitle từ số kết quả hiện tại.

**P2-7.** Không có tín hiệu "đã về gốc": Back lần 3-5 không làm gì. Fix: khi `originHref()` null, ẩn nút Back hoặc hiện toast "Đây là màn gốc".

**P2-8.** Dock biến mất ở Event b3 và không highlight ở Host; Hosting không có tab. Fix: `shared/dock.js` thêm trạng thái "giữ highlight của cụm gốc" theo `FROM`.

**P2-9.** Theme nhảy: Onboarding welcome tối, các cụm khác sáng. Nếu cố ý, thêm chuyển cảnh; nếu không, đồng bộ `data-theme` qua `palette-v3.css`.
