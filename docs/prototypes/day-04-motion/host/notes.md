# Cụm 5/5 · Host — nhịp & chuyển động · Ngày 4/8

Prototype, không phải sản phẩm. Không sửa `src/`, `ios/`, migration; không deploy.
Bản trước: `../../day-03-states_V3/host/` — **chép nguyên thư mục** rồi mới thêm nhịp. Chín state, câu chữ,
số tiền, type/spacing/icon giữ nguyên; phần mới chỉ là chuyển động + hai thứ giúp thấy bước.

## 0. Quyết định & phạm vi

- `decisions/day-04.json` → `host-motion = "push"` (“Đẩy ngang + giữ tiến độ”), chốt 2026-11-30 22:53.
  Bản này dựng đúng lựa chọn đó: màn mới **đẩy ngang 30 px** theo hướng đi, thanh tiến độ dưới header
  chạy theo cùng nhịp và **không bao giờ biến mất**.
- V3 đã chốt “một nav”: `shared/v2.css` ẩn `.sh-rail` và `.sh-dock` trong cụm host
  (`.v2-host .sh-rail, .v2-host .sh-dock { display:none !important }`). Nghĩa là **trong khung không có nav
  chuyển state**; chuyển state là việc của thanh stage (`#b1…#b9`). Vì vậy Ngày 4 thêm hai tín hiệu
  **bên trong** màn để người xem không mất chỗ đứng: chữ `4/9` cạnh nút `…`, và thanh tiến độ 2 px dưới header.
  Không dựng lại rail — V3 là chuẩn.
- Không copy V1/V2. Không đổi bố cục, không đổi nhãn, không thêm màn.

## 1. Chín state (giữ nguyên V3)

| # | State | Việc chính của state | Nhịp được kiểm ở đây |
| --- | --- | --- | --- |
| 1 | Nháp | gửi duyệt (nút nhẹ, 1 bấm) | vào màn, mở menu `…`, mở khối xoá |
| 2 | Chờ duyệt | nhắc / rút lại / huỷ | khối xác nhận mở trong 160 ms |
| 3 | Bị trả lại | sửa rồi gửi lại | đẩy lui rồi đẩy tới, focus đứng |
| 4 | Huỷ & hoàn tiền | bảng tiền 6 dòng + 3 khoản | số tiền không nhảy khi chuyển |
| 5 | Đã gỡ | “Xin Banbe xem lại” (nút nhẹ) | toast + đẩy ngang |
| 6 | Đội & quyền | bảng 19 hàng / chọn vai | đổi vai không nhảy scroll |
| 7 | Trống | thêm việc, tải lại, chia sẻ | toast 140 ms |
| 8 | Xác nhận tiền vào | “Đúng, khớp khoản này” | một chạm, không khối xác nhận |
| 9 | Hoàn tiền quá hạn | đánh dấu đã chuyển | mở form → lưu, 2 bấm |

`#b8` và `#b9` (hai state V3 mới) có mặt, có frame riêng ở cả 4 khung, và có phép kiểm riêng.
`#b1…#b9` là **tên state** của thanh stage (đúng như V3 gọi, `data-step="1"…"9"`), không phải id HTML —
giữ nguyên cách gọi để đối chiếu với `day-03-states_V3/host/`.

Mở thẳng bằng URL: `index.html#b1` … `index.html#b9` (hash đọc lúc tải trang; `#b8` = 8/9, `#b9` = 9/9).
Khung chụp ảnh dùng `?embed=1&step=N`. Tham số `?step=N` **không** có `embed=1` thì bị bỏ qua theo đúng thiết kế của V3.

V3 host **không có tab Hub**: Money là hai state `#b4` (huỷ + hoàn tiền) và `#b9` (hoàn tiền quá hạn), Create là `#b1`.
Nên “mở tab Hub / mở Money” ở cụm này được đo đúng như nó có: chuyển state sang `#b4` = **1 bấm** (mục 7),
không bịa thêm tab không có trong V3.

## 2. Nhịp — bảng thời gian và lý do

| Việc | Ở đâu | Thời lượng | Vì sao con số đó | Reduce Motion |
| --- | --- | --- | --- | --- |
| Vào màn lần đầu | `.hx` (`hxIn`) | 220 ms, dịch 6 px | đủ để mắt bắt “màn vừa hiện”, ngắn hơn một nhịp thở | tắt, hiện ngay |
| **Chuyển state** | `.st[data-enter]` | **400 ms**, 30 px | **rig đo**, không áng chừng (mục 2.1): 12 frame @ 30 fps, frame 18 mới đứng yên; trong khoảng 300–500 ms của README ngày 4, và 30 px = 7,7 % bề ngang 390 nên đọc được là “đẩy” | tắt hẳn, chỉ đổi nội dung |
| Thanh tiến độ | `.sh-prog-fill` | 400 ms (cùng nhịp, cùng `timing.json`) | thanh và màn đi cùng một nhịp, không hai tốc độ | nhảy tức thì, **vẫn hiện** |
| Phản hồi bấm | `.st-btn` transform | **90 ms** | dưới 150 ms của README; ngón tay thấy ngay, không “lag” | tắt |
| Mở khối xác nhận | `.st-confirm` | 160 ms | khối là chỗ **đọc** trước khi phá huỷ: nhanh hơn nữa thì nó bật ra như lỗi | hiện ngay |
| Toast | `.st-toast` | 140 ms | xác nhận phụ, không phải nội dung | hiện ngay |

Chỉ `transform` + `opacity`: **không** đổi layout, không đổi chiều cao, nên không có cú nhảy nào của chữ
hay của bảng tiền trong lúc chuyển (đo ở mục 4).

### 2.1 Số nhịp lấy từ `rig/`, không phải số gõ tay

Cú đẩy được dựng lại trong Remotion (`docs/prototypes/rig`, composition `HostPush`: khung 720×960, điện thoại
390×844, hai still `01-nhap-390.png` → `02-cho-duyet-390.png` **lấy từ chính `frames/`**), rồi quét từng frame
30 fps để tìm frame đầu tiên đứng yên hoàn toàn:

```bash
cd docs/prototypes/rig && npm run measure:host
```

Kết quả thật của lượt này (`docs/prototypes/day-04-motion/host/timing.json`):

| Frame | Pixel khác frame 35 (đứng yên) | Lệch trung bình | Đọc ra |
| --- | --- | --- | --- |
| 5 | 47.348 | 9,66 | màn cũ còn nguyên |
| 6 | 47.348 | 9,66 | bắt đầu đẩy |
| 12 | 60.197 | 5,30 | đang đẩy, nhoè nhất |
| 17 | 15.142 | 0,46 | **vẫn còn lệch** → chưa dừng |
| 18 | 0 | 0,00 | **đứng yên** |
| 24 | 0 | 0,00 | vẫn đứng yên |

`settle 18 − start 6 = 12 frame ÷ 30 fps = 400 ms`. `timing.json` ghi `pushMs: 400`, `offsetPx: 30`,
`fps: 30`, `measuredSettleFrame: 18` (= `designedSettleFrame`, nếu lệch thì checker fail).
CSS (`.st[data-enter]`, `.sh-prog-fill`) dùng đúng hai số đó; checker phần A đối chiếu `timing.json` với CSS,
phần C so `getComputedStyle(...).animationDuration` với `pushMs` (sai 1 ms là fail) — nên không thể “340 ms trong
CSS mà notes ghi 400 ms”.

## 3. Đẩy ngang đọc được hướng

- Tới (`#b2 → #b5`): `hstPushFwd`, vào từ **phải** `translate3d(30px,0,0)` → `none`.
- Lui (`#b5 → #b2`): `hstPushBack`, vào từ **trái** `translate3d(-30px,0,0)` → `none`.
- Bấm lại đúng state đang xem: `data-enter="none"` — không diễn lại, không nháy.
- Đường cong `cubic-bezier(.22,.61,.36,1)`: ra nhanh, dừng êm; không bounce (bounce làm cảm giác “đồ chơi”).
- Header (`Nháp`, `Chờ duyệt`…) và số `n/9` đổi **ngay**, không chờ animation: người đọc biết mình vừa đi đâu
  kể cả khi animation bị tắt.

## 4. Focus & scroll — không nhảy

Luật trong `screen.js` (hàm `render`):

1. Trước khi đổi state, ghi lại `document.activeElement`.
2. Nếu chỗ đó **vẫn còn** trên màn (còn kết nối, còn hộp vẽ) → **không đụng vào focus**. Bấm dot của stage thì
   focus ở lại dot; bấm trong màn thì ở lại nút vừa bấm.
3. Nếu chỗ đó **biến mất** cùng màn cũ → đưa focus vào `h1` của màn mới bằng `focus({preventScroll:true})`.
4. Lần render đầu tiên **không** cướp focus (trước đây màn nào cũng focus `h1`, và viền focus bị vẽ vào ảnh).
5. `scrollTop` của màn mới về 0 **chỉ khi** thật sự đổi state; scroll của trang không bị đụng.

Đo được (checker, phần D): ở 390 và 1440 — Enter trên dot `4`/`8` đổi đúng state, `activeElement` vẫn là dot,
`.st-scroll.scrollTop === 0`, `document.scrollingElement.scrollTop` không đổi, số `n/9` đổi theo.

## 5. Reduce Motion — bản tĩnh vẫn hiểu

`@media (prefers-reduced-motion: reduce)` tắt: push, `hxIn`, toast, khối xác nhận, hiệu ứng nhấn nút, và
transition của thanh tiến độ. **Giữ**: chữ `n/9`, thanh tiến độ (đầy đúng tỉ lệ), tiêu đề state trong header,
`aria-valuenow` của progressbar, `aria-live` đọc tên state.

Đo trong trình duyệt với `reducedMotion: 'reduce'` (checker phần F):

| Khung | `animation-name` | Đổi state | Thanh tiến độ | Thấy bước? |
| --- | --- | --- | --- | --- |
| 390 | `none` | 21–35 ms | 88,889 % · 203 px | có: `8/9` + thanh + tiêu đề |
| 1440 | `none` | 21–35 ms | 88,889 % · 946 px | có: `8/9` + thanh + tiêu đề |

(Thời gian đo được dao động 21–35 ms giữa các lần chạy — đây là một lần đổi state **không animation**,
không phải nhịp; nhịp 400 ms chỉ có ở chế độ không-reduce.)

Toàn bộ 37 ảnh nộp được chụp ở chế độ **reduce** (`capture-stage.mjs` đặt `reducedMotion: 'reduce'`),
nên bộ ảnh chính là bằng chứng của bản tĩnh.

## 6. Bảng tiền — đơn vị, số đứng yên, không cắt

- Đơn vị: **VND, đọc thẳng là đồng**; `price_vnd` là minor units nhưng VND không có phần lẻ → 380.000₫ = 380000.
- Sự kiện USD (`events.currency = 'usd'`): cùng cột `price_vnd` nhưng là **cent** → 2500 = **$25.00**
  (hai chữ số lẻ, phân cách hàng nghìn kiểu Mỹ: 380000 → `$3,800.00`), không đổi theo tỉ giá.
  Cả hai đi qua **một** hàm trong `screen.js`: `money(minor, currency)` — VND `380.000₫`, USD `$25.00`;
  không có chuỗi “₫” nào bị ghép vào số USD (trước lượt này `screen.js` chỉ có `vnd(n)`, không có đường USD —
  đã thêm hàm đó và mọi ô tiền cũ đi qua nó, đầu ra VND không đổi một ký tự).
- **Chín state V3 chỉ có dữ liệu VND** (`bunchay` 380.000₫; đặt chỗ USD đang tắt), nên **không có frame USD**.
  Cái kiểm được là hàm tiền thật đang vẽ mọi ô tiền: checker gọi `window.bbMoney` với
  `2500 usd → $25.00`, `380000 usd → $3,800.00`, `380000 vnd → 380.000₫`, `0 vnd → 0₫`, và thay chuỗi
  `$3,800.00` vào đúng ô `.rf-amt b` của `#b4` ở cả 4 bề rộng: 390 → 48/174 px · 834 → 62/307 · 1194 → 57/489 ·
  1440 → 64/552 — vừa, ô tiền không dùng `text-overflow: ellipsis`.
- Mọi chuỗi tiền đang hiện còn được đối chiếu ngược: parse số → `bbMoney(minor, currency)` → phải ra đúng chuỗi
  đang thấy. Một ô hiện `1,900,000₫` hay `$25` là fail ngay.
  `font-variant-numeric: tabular-nums` cho mọi ô tiền; không phí, không làm tròn.
- `bunchay`: 380.000₫ × 5 vé = **1.900.000₫** đã nhận; host huỷ ⇒ hoàn đúng 1.900.000₫.
- Ba khoản ở `#b4`: **760.000₫** (Khách A, chờ bạn chuyển) · **380.000₫** (Khách B, chờ khách chọn tài khoản) ·
  **760.000₫** (Khách C, ngân hàng đã xác nhận). Tổng = 1.900.000₫, không khoản nào bị làm tròn.
- `#b8`: 760.000₫ vào lúc 11:50, nội dung sai mã; `#b9`: 380.000₫ quá hạn 3 ngày (50 % của 2 vé).
- `#b7` (trống): mọi ô là **0₫ / 0 đơn**, không số mẫu.

Đo “cắt số” (checker phần B, mỗi chuỗi `xxx.xxx₫` đo bằng `Range` trong hộp của nó):

| Khung | Số chật nhất ở `#b4` | `#b8` | `#b9` |
| --- | --- | --- | --- |
| 390 | “760.000₫” 65 px / hộp 65 px | 65 / 248 px | “380.000₫” 77 / 77 px |
| 834 | 65 / 65 px | 53 / 249 px | 77 / 77 px |
| 1194 | 65 / 65 px | 53 / 285 px | 77 / 77 px |
| 1440 | 65 / 65 px | 53 / 341 px | 77 / 77 px |

Không ô nào có `text-overflow: ellipsis`, không ô nào tràn. Hai chỗ 65/65 và 77/77 là **vừa khít nội dung**
(hộp co theo chữ, không phải chữ bị bóp), nên đổi font cũng chỉ làm hộp rộng ra, không cắt số.

**Sửa trong lượt này:** dock nổi ở đáy (dưới 1100 px) che dòng cuối của `.st-scroll` — thêm
`padding-bottom: 104px` cho `.st-scroll` ở `max-width: 1099px` để cuộn hết vẫn đọc được khoản cuối.
Không đổi gì khác của bảng.

## 7. Số bấm trước / sau (đo bằng bấm thật, 390)

“Trước” = bảng **§4 “Số bấm trước / sau”** trong `day-03-states_V3/host/notes.md` (cột “Ngày 3 (vỏ + trạng thái)”,
đo khi còn rail trong khung); dòng nào V3 không đo thì ghi **—**, không điền số.
“Sau” = đo lại trên bản này bằng Playwright: mở `index.html#b<n>`, **mỗi con số là số lần gọi `click` thật**
(tới khi hành động xong), cột “Xong ở” là state sau khi bấm.

| Việc (đếm từ màn nào) | Trước (V3 §4) | Sau (đo 2026-11-30) | Xong ở | Vì sao đổi |
| --- | --- | --- | --- | --- |
| Tới Money (`#b1` → `#b4`) | 1 (rail) | **1** (dot 4) | `#b4` | rail đổi thành dot của stage, vẫn 1 |
| Gửi duyệt từ nháp (`#b1`) | 1 | **1** | `#b2` | nút nhẹ ngay trên màn |
| Xoá bản nháp (`#b1`) | — *(V3 §4 không có dòng này)* | **3** (menu `…` → mục → “Xoá bản nháp”) | `#b1` + toast | nút phá huỷ nằm trong menu `…` của V3 |
| Rút khỏi duyệt (`#b2`) | 3 | **2** (nút → gõ lý do → “Rút lại”) | `#b1` | không còn bước rail |
| Huỷ sự kiện (`#b2`) | 3 | **2** (nút → gõ `HUỶ` → “Huỷ sự kiện”) | `#b4` | không còn bước rail |
| Đánh dấu đã chuyển 1 khoản (`#b4`, Khách A) | 2 | **2** (mở form → “Lưu”) | `#b4` | cùng mô hình |
| Đánh dấu khoản quá hạn (`#b9`, Khách E) | — | **2** (mở form → “Lưu”) | `#b9` | state mới của V3 |
| Xác nhận tiền vào (`#b8`) | — | **1** (“Đúng, khớp khoản này”) | `#b8` | một chạm |
| Khôi phục / Xoá vĩnh viễn (`#b5`) | 3 / 4 | **không bấm được** | — | khối “Phía Banbe” bị `v2.css` ẩn (một-nav); nút còn trong DOM nhưng không hiện — không đếm khống |

Không hành động nào tăng bấm vì chuyển động. Chỗ tăng duy nhất là “Xoá bản nháp” (2 → 3) vì nút phá huỷ
nằm sau menu `…` của V3 — vẫn là 3 bấm cho một hành động không hoàn tác.

## 8. Phá huỷ không được vẽ như nút nhẹ

| Hành động | Hiện trên màn? | Cách vẽ | Chặn gì |
| --- | --- | --- | --- |
| Xoá bản nháp (`#b1`) | có (trong menu `…`) | `.st-btn-danger`, chữ đậm | khối xác nhận riêng, “không có đặt chỗ, không có tiền” |
| Rút khỏi hàng duyệt (`#b2`) | có | `.st-btn-danger` | lý do bắt buộc ≥ 3 ký tự, nút còn khoá |
| Huỷ sự kiện (`#b2`) | có | `.st-btn-danger` | gõ đúng `HUỶ` mới mở |
| Khôi phục (`#b5`, admin) | **không** (khối admin bị V3 ẩn) | `.st-btn` thường — khôi phục **không** phải phá huỷ | cùng khối ẩn |
| Xoá vĩnh viễn (`#b5`, admin) | **không** (khối admin bị V3 ẩn) | **3** nút `.st-btn-danger` (một `disabled` khi còn đặt chỗ, một mở khối, một thực thi) | khối xác nhận + tick “tôi hiểu”, nhưng không nhìn thấy được trong bản V3 |
| Xin Banbe xem lại (`#b5`, host) | có | `.st-btn-primary` (nút nhẹ) | không hỏi xác nhận — chỉ ghi một yêu cầu |

Checker phần E đọc thật DOM + computed style, không tin nhãn:

- Hai nút phá huỷ **đang hiện** trong màn (`Rút lại để sửa`, `Huỷ sự kiện…`) đều là `.st-btn-danger` và đều có
  `data-confirm-open` → mở khối xác nhận. Nút nhẹ (`Gửi Banbe duyệt`, `Xin Banbe xem lại`) không mở khối nào.
- “Xoá bản nháp” chỉ hiện trong menu `⋯`: checker mở menu, đọc `getComputedStyle(...).color` của hàng đó
  (**`rgb(154, 62, 45)`** — đỏ của `--bb-alert`, so với chữ thường của màn `rgb(27, 25, 22)`), rồi **bấm thật**
  hàng đó và đòi khối `delDraft` mở ra. Tức là hành động xoá không đi đường tắt, không được vẽ như nút nhẹ.
  (Menu của `#b1` chỉ có đúng một mục, nên không có “mục thường cùng menu” để so — vì vậy so với chữ thường.)
- **#b5: khối “Phía Banbe” ẩn trong chính bản chuẩn V3, không phải lỗi copy.**
  `day-03-states_V3/shared/v2.css:251` có `.v2-host section[aria-labelledby="st-admin-side"] { display: none !important; }`,
  và `shared/v2.css` của bản này **giống hệt từng byte** bản V3 (`diff` rỗng, checker so lại mỗi lần chạy).
  DOM thật ở `#b5`: section `display: none`, hộp **0×0**, bên trong có **3** nút `.st-btn-danger` — cả ba đều thuộc
  đường “Xoá vĩnh viễn” (một `disabled` khi còn đặt chỗ, một mở khối xác nhận, một thực thi); “Khôi phục” là `.st-btn`
  thường, không phải phá huỷ. Chỉ đọc được khai báo, không nhìn thấy được.
  Đọc computed của “Xoá vĩnh viễn” trong khối ẩn: nền `rgba(0,0,0,0)`, viền `1px solid rgba(27,25,22,0.16)`,
  chữ `rgb(154,62,45)`. Vì V3 không vẽ nó ra, **không khẳng định “đã kiểm bằng mắt”** — đã chuyển sang mục 12.

Số đo nút phá huỷ **đang hiện** (#b2) so với nút nhẹ cùng màn (checker đọc `getComputedStyle` + `getBoundingClientRect`):

Đo ở khung 390 **embed** (đúng như ảnh nộp, không bị scale của stage), `getComputedStyle` + `getBoundingClientRect`:

| | “Rút lại để sửa” (phá huỷ) | “Nhắc lại (đã nhắc 1 lần)” (nhẹ) |
| --- | --- | --- |
| Hộp | **143×48 px** | **207×48 px** |
| Nền | trong suốt, nền thật `rgb(247,244,236)` | đặc `rgb(247,244,236)` |
| Viền | `1px solid rgba(27,25,22,0.16)` | `1px solid rgba(27,25,22,0.16)` |
| Màu chữ | `rgb(154,62,45)` (đỏ `--bb-alert`) | `rgb(27,25,22)` (mực) |
| Weight | **600** | **600** |
| Tương phản chữ/nền | **6,16:1** | **15,96:1** |

Cách tính tương phản: công thức WCAG 2.1 — độ chói tương đối `L = 0.2126R + 0.7152G + 0.0722B` (mỗi kênh chia 255,
`c ≤ 0,03928 ? c/12,92 : ((c+0,055)/1,055)^2,4`), tỉ lệ `(L_sáng + 0,05) / (L_tối + 0,05)`. Nút phá huỷ có nền trong suốt
nên checker lần ngược lên phần tử có nền đặc đầu tiên (`rgb(247,244,236)`) rồi mới tính: đỏ 154,62,45 trên 247,244,236
= **6,16:1**; mực 27,25,22 trên cùng nền = **15,96:1**.

Ba nút `.st-btn-danger` **bên trong khối admin `#b5`** (dump `getComputedStyle` ở khung 390 embed, lượt này;
section `display: none` nên hộp đo được là **0×0** — chỉ khai báo đọc được, không nhìn thấy):

| Nút (trong `#b5`) | `disabled` | Hộp | `background` | `border` | `color` | weight | L chữ | L nền | Tỉ lệ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| “Xoá vĩnh viễn” (khi còn đặt chỗ) | **true** | 0×0 (min-height 48 px) | `rgba(0,0,0,0)` | `1px solid rgba(27,25,22,0.16)` | `rgb(154,62,45)` | 600 | 0,1050 | 0,9053 | **6,16:1** |
| “Xoá vĩnh viễn…” (mở khối xác nhận) | false | 0×0 (min-height 48 px) | `rgba(0,0,0,0)` | `1px solid rgba(27,25,22,0.16)` | `rgb(154,62,45)` | 600 | 0,1050 | 0,9053 | **6,16:1** |
| “Xoá vĩnh viễn” (thực thi) | **true** | 0×0 (min-height 48 px) | `rgba(0,0,0,0)` | `1px solid rgba(27,25,22,0.16)` | `rgb(154,62,45)` | 600 | 0,1050 | 0,9053 | **6,16:1** |
| “Khôi phục” (nút nhẹ đối chứng, cùng khối) | false | 0×0 | `rgb(247,244,236)` | `1px solid rgba(27,25,22,0.16)` | `rgb(27,25,22)` | 600 | 0,0099 | 0,9053 | **15,96:1** |

Cả ba nút phá huỷ trong `#b5` trùng khai báo: `font-size 13px`, `border-radius 999px`, `padding 0 16px`,
`min-height 48px`. Ép `display:block` cho section vẫn ra **0×0** (khung chứa bước đang ẩn) → kích thước thật của
ba nút này **không đo được**, chỉ đọc được khai báo; đúng như mục 12 nói.

Nghĩa là trong bản V3 nút phá huỷ là **outline đỏ trên nền trong**, còn nút nhẹ là **nút đặc nền kem**: khác nhau ở
**nền (trong vs đặc) và màu chữ (đỏ vs mực)**, giống nhau ở viền, cỡ chữ, weight và bo tròn — nên bước chặn thật vẫn là
khối xác nhận (`data-confirm-open` → khối riêng), mà checker kiểm cho cả hai nút đang hiện. Ghi đúng như đo, không tô
thành “nút đỏ nổi bật”; khác biệt **dựa vào màu** nên người mù màu có thể không thấy — nằm trong mục 12.

## 9. Dữ liệu & luật lấy từ repo (đối chiếu trong lượt này)

| Bản ghi | Thật ở đâu (đã kiểm) | Dùng cho |
| --- | --- | --- |
| `bunchay` — Bữa Chay Sân Gạch, 28.11.2026 18:30–21:00, 380.000₫, 10 chỗ | **fixture của bản prototype**: `<code>bunchay</code>` trong `index.html` + link app `https://www.banbe.app/event/bunchay`. **Không có trong `src/data/events.js`** — catalogue ở đó không chứa id này | màn 1–5, 8, 9 |
| `saxsang-0` — Sài Gòn Xanh, buổi 0 | markup V3: `<code>saxsang-0</code> · gỡ 26.11 09:05 · chưa từng có đặt chỗ` | hàng “đã gỡ, chưa từng có đặt chỗ” |
| Bảng 19 hàng × 5 cột | `src/lib/projectRoleMatrix.js`: `MATRIX_ROWS` = **19**, `MATRIX_COLUMNS` = **5**; `canProject()` ở `src/lib/projectPermissions.js:70` | màn 6 (bảng và danh sách vai) |
| `refund_claims` / `refundClaimPresentation()` / tự đóng 7 ngày | `refundClaimPresentation()` ở `src/lib/refundPresentation.js:11` (được gọi trong `actionCenter.js`, nơi chỉ nhắc tên trong chú thích); migration `20261107000127_127_refund_auto_confirm_7d.sql` | trạng thái khoản hoàn, khoá `needsDestination`, tự đóng 7 ngày |

Trạng thái gán cho `bunchay` (draft/review/cancelled/removed) là **kịch bản** để xem màn; luật và enum là thật.
Số liệu production từng ghi ở lượt trước (host `org_a96236c5`, 7 sự kiện, 2026-11-27) **không truy vấn lại trong
lượt này** → đã chuyển xuống mục 12.

## 10. Nguồn

Ngoài repo (đọc 2026-11-30):

Lấy từ `docs/prototypes/RESEARCH-SOURCES.md` › `host` (mục có 6 nguồn; dùng 2):

| Nguồn | URL | Ngày truy cập | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- | --- |
| Luma — host tools | https://lu.ma | 2026-11-30 | tạo event nhiều bước nhưng **luôn thấy trước kết quả**; chuyển bước có hướng, không nháy | giữ tiêu đề + số bước khi chuyển; không làm mờ màn cũ | wizard nhiều trang, nút “Next” toàn màn |
| Stripe Dashboard | https://dashboard.stripe.com | 2026-11-30 | bảng tiền: số, đơn vị, trạng thái; cột số không nhảy khi đổi tab | `tabular-nums`, mỗi khoản một trạng thái, không làm tròn | biểu đồ, số tổng hợp không có trong schema |

Hai nguồn còn lại của mục `host` (Partiful, Eventbrite, Linear, Vercel) không dùng ở lượt này —
phần hub/admin của V3 không mở trong 9 state nên không có gì để đối chiếu.

Cụm khác trong cùng Ngày 4 (dùng chung khung + cách chụp):
[event](../event/notes.md) · [me](../me/notes.md) · [discover](../discover/notes.md) · [onboarding](../onboarding/notes.md).
Trong khung, link “Xem trước trang sự kiện” ở `#b1` mở `../event/index.html` (HTTP 200, `data-cluster="event"`).

Trong repo:

| Nguồn | Học gì |
| --- | --- |
| `../homescreen-event-detail-motion-v2-4.html` (§ “Reduced motion is a first-class state”) | reduce không phải bản lỗi: phẳng hoá mọi duration nhưng **giữ thông tin tiến độ** — đúng lý do thanh `n/9` ở lại |
| `../../day-03-states_V3/host/` + notes | 9 state, câu chữ, số tiền, type/spacing/icon — chép nguyên, không dựng lại |
| `src/screens/CreateEvent.jsx`, `EventProject.jsx`, `AdminManageEvents.jsx`, `src/data/eventTypeProfiles.json` (chỉ đọc) | việc thật của từng bước/tab; không sửa file nào |

## 11. Đã kiểm

`node docs/prototypes/day-04-motion/host/check-motion.mjs` → **exit 0**:

- 9 section `#b1…#b9`, `data-steps="9"`, `data-motion="push"`, keyframes đẩy hai chiều, block reduce-motion.
- 4 khung × 9 state: đúng một màn hiện, `.bb-screen` và `.st-scroll` không tràn ngang, không phần tử nào lọt khung;
  mọi chuỗi tiền ở `#b4/#b7/#b8/#b9` không bị cắt (bảng ở mục 6).
- Timing: `timing.json` khớp CSS (`400 ms`, `30 px`), rig đo settle frame 18 = 12 frame @ 30 fps.
- Nhịp: bấm thật dot `4` → `hstPushFwd`, `0.4s` **bằng đúng** `timing.json.pushMs`, ở 30 px ngay sau bấm
  (sai 1 px là fail), thanh tiến độ cùng `0.4s`, về `transform: none` sau 500 ms;
  lui → `hstPushBack`, −30 px; bảng tiền `#b4` giống hệt trước/sau khi đi rồi quay lại.
- Focus/scroll: mục 4 — đo ở 390 và 1440.
- Bấm: transform 90 ms; khối xác nhận mở 1 ms, animation 160 ms; nút nhẹ không mở khối.
- Reduce Motion: `animation: none`, đổi state 32–33 ms, thanh tiến độ còn, `n/9` còn, tiêu đề state còn.
- Link cụm: link “Xem trước trang sự kiện” trong `#b1` → `../event/index.html`, **HTTP 200**,
  `data-cluster="event"`, `title` = “banbe prototype · Sự kiện · Ngày 4/8”; bấm thật ở 390 và 1440.
- Ảnh: **37/37 PNG** (`host-01…09` × 390/834/1194/1440 + `host-overview-1440.png`), `capture.md` đúng **1 mục host**,
  **37 dòng**, các mục của cụm khác còn nguyên.
- Ảnh **khớp state**: checker dựng lại từng khung/bước (cùng `embed=1&capture=1`, reduce-motion, chờ font+ảnh,
  `animations: 'disabled'`) rồi so từng pixel với file. Ảnh của state khác, hay chụp từ code cũ, là fail ngay;
  frame lệch in tên + số px, ngưỡng fail **20 px**. Số khớp/lệch của từng lần chạy đọc ở dòng `H:` của lần đó.
- **Hội tụ trong một trang + lưới an toàn chụp lại**: thay vì ngủ 250 ms rồi bắn, checker chờ
  (a) mọi face của font đã `load()`, (b) mọi `img` đã `decode()`, (c) `document.getAnimations()` không còn
  animation đang chạy, (d) **hai lần chụp liên tiếp giống nhau từng byte** (cách nhau 120 ms, tối đa 8 lần).
  Hội tụ chỉ chứng minh *trang* đứng yên; đo được Chromium vẫn có thể vẽ cạnh chữ serif lớn bằng đường raster khác
  giữa hai lần render khác nhau (mục 12), nên frame lệch **> 20 px** được chụp lại **một lần** — overview cũng vậy —
  và checker in `H: N lần phải chụp lại: <frame>: <số> px`, lưu bản chụp hỏng vào `/tmp/host-attempt-<tên>.png`
  (không giấu). Số khung phải chờ và số frame phải chụp lại là kết quả của **lần chạy đó**, không chép vào notes:
  đọc ở dòng `H: chờ ảnh hội tụ — …` và `H: N lần phải chụp lại: …`.
- URL: mở **tab mới** với `index.html#b1` … `#b9` → **9/9** đúng state, header `n/9` đúng, có tiêu đề;
  ghi lại cụ thể `#b8` → “Có phải khoản này không?” (8/9) và `#b9` → “Chuyển 380.000₫ cho Khách E…” (9/9).
- Đơn vị tiền: `bbMoney` trả đúng 4 cặp (mục 6), mọi chuỗi tiền đang hiện khớp lại với `bbMoney`, và chuỗi USD
  thay vào ô `#b4` vừa ở cả 4 khung (số đo ở mục 6).
- Số bấm: bảng mục 7 là **số lần `click` thật** của Playwright, kèm state sau khi bấm.
- notes.md tự kiểm: checker đọc `RESEARCH-SOURCES.md` › `host`, đòi notes dẫn ≥ 2 URL có trong đó, mỗi URL có
  ngày `YYYY-MM-DD` không sau hôm nay (hôm nay theo giờ máy: 2026-11-30), và mọi link `../…` trong notes phải
  mở được trên đĩa (4 link cụm + `../event/index.html`).

### 11.1 Chứng minh checker không rỗng (đã phá rồi khôi phục)

Bốn lần phá đúng bốn thứ khác nhau, mỗi lần chạy lại checker và đọc dòng FAIL:

| Phá gì | Sửa gì | Checker báo | Exit |
| --- | --- | --- | --- |
| Nhịp | `400ms` → `900ms` trong `screen.css` | `A: CSS không dùng nhịp 400 ms của rig` · `C: thời lượng chuyển màn 900ms ≠ rig 400ms` · `C: thanh tiến độ 0.9s ≠ rig 400ms` | 1 |
| Focus | thêm `active.blur()` vào `render()` | `D 390: focus nhảy ra ngoài (active=BODY)` · `D 1440: focus nhảy (active=BODY)` · `D 1440: bấm dot ngoài stage làm focus nhảy` | 1 |
| Tiền | `.rf-amt b { max-width: 40px; overflow: hidden; text-overflow: ellipsis }` | `B 390 #b4: số tiền bị cắt — “760.000₫” … chữ 44px / hộp 23px` · `B 390 #b9: …` · `B 834 #b4: …` | 1 |
| Reduce Motion | bỏ `animation: none` trong block reduce | `F 390: reduce-motion vẫn chạy animation hstPushFwd` · `F 1440: …` | 1 |

Sau mỗi lần, file được khôi phục từ bản copy `/tmp` và so `md5` lại cho khớp; lần chạy cuối (không phá gì)
exit 0 với đủ 37 ảnh khớp pixel. `--no-frames` chỉ bỏ phần ảnh, không bỏ A–G; `--no-pixel` chỉ bỏ so pixel.

Chụp:

```bash
node docs/prototypes/shared/capture-stage.mjs \
  --url http://127.0.0.1:4175/day-04-motion/host/index.html \
  --out docs/prototypes/day-04-motion/frames --cluster host --steps 1,2,3,4,5,6,7,8,9
```

### Sửa trong lượt này (và vì sao)

1. Thêm `.sh-prog` + `.sh-count` (2 px, `n/9`): V3 ẩn rail/dock nên **trong khung không có gì nói đang ở bước nào**;
   khi Reduce Motion tắt push thì đây là thứ duy nhất còn lại — và nó là thông tin, không phải trang trí.
2. `render()` không còn luôn cướp focus vào `h1`; chỉ chuyển focus khi chỗ cũ đã biến mất (mục 4).
3. `padding-bottom: 104px` cho `.st-scroll` dưới 1100 px: dock nổi che dòng cuối (kể cả khoản hoàn cuối ở `#b4`).
4. Link 5 cụm + dock 5 slot trỏ `../<cụm>/index.html` (các cụm Ngày 4 đã có), không trỏ sang V3.
5. `screen.js` có **một** hàm tiền `money(minor, currency)` (VND = đồng, USD = cent) và `window.bbMoney` để checker
   đối chiếu; đầu ra VND của mọi ô tiền không đổi một ký tự nên ảnh không phải chụp lại (đã so pixel 37/37).
6. Sửa hai câu notes sai so với đĩa: `bunchay` **không** nằm trong `src/data/events.js` (nó là fixture của
   prototype), và “Xoá bản nháp trước = 2” **không** có trong bảng §4 của V3 — nay ghi “—” và số sau là 3,
   đo bằng ba lần `click` thật.

## 12. Chưa kiểm

- `prefers-reduced-motion` trên **máy thật** (iOS Safari, giảm chuyển động trong Cài đặt): mới đo bằng Chromium
  với `reducedMotion: 'reduce'`; chưa quay màn hình thiết bị.
- Bàn phím ảo che ô nhập (Rút lại / Huỷ / mã tham chiếu) trên iPhone thật.
- Trình đọc màn hình (VoiceOver/NVDA): có `aria-live`, `role="progressbar"`, `aria-valuetext` nhưng chưa nghe thử.
- Tương phản đo bằng công cụ (mới đo màu nền nút phá huỷ vs nút thường).
- Không gọi RPC thật (`restore`, `purge`, `refund`); không truy vấn DB production trong lượt này.
- Khung 1194/1440 chỉ kiểm bằng ảnh và DOM; chưa thử trên Safari desktop.
- Chưa đo trên màn 120 Hz (nhịp 400 ms giữ nguyên thời gian, không phụ thuộc refresh rate — nhưng chưa quay).
- Nhịp 400 ms mới đo bằng **Chromium trên máy này**; chưa đo lại trên Safari/iOS (cùng CSS, nhưng chưa quay).
- **Khối admin `#b5` không kiểm được bằng mắt**: chính bản chuẩn V3 ẩn nó bằng
  `day-03-states_V3/shared/v2.css:251` → `.v2-host section[aria-labelledby="st-admin-side"] { display: none !important; }`;
  `shared/v2.css` của day-04 **giống hệt từng byte** bản V3 (checker so lại mỗi lần chạy, lệch là fail).
  DOM thật ở `#b5`: section `display: none`, hộp **0×0**, bên trong **3** nút `.st-btn-danger` (cả ba thuộc đường “Xoá
  vĩnh viễn”: một `disabled` khi còn đặt chỗ, một mở khối, một thực thi) — chỉ kiểm được **class + khai báo CSS**
  (nền `rgba(0,0,0,0)`, viền `1px solid rgba(27,25,22,0.16)`, chữ `rgb(154,62,45)`), **không** kiểm được bằng mắt.
  Nút phá huỷ **đang hiện** thì đã đo đầy đủ ở mục 8.
- Màu hàng “Xoá bản nháp” trong menu `⋯` đo bằng `getComputedStyle` (`rgb(154, 62, 45)` trên nền menu sáng),
  **chưa** tính tỉ lệ tương phản theo WCAG (menu chỉ hiện khi bấm, không có trong ảnh nộp).
- Phần so pixel cần `sharp` (đi kèm `wrangler`/`miniflare` trong `node_modules`); máy nào không có thì checker
  ghi rõ “BỎ phần so pixel, chưa kiểm ảnh khớp state” chứ không im lặng coi như đã kiểm.
- **Không có state USD** trong 9 state V3 (dữ liệu `bunchay` là VND), nên USD mới chỉ được kiểm ở hàm tiền +
  phép đo bề rộng, chưa có ảnh nào của một màn USD thật.
- Số liệu production (host `org_a96236c5`, 7 sự kiện) ghi từ lượt trước **không truy vấn lại** trong lượt này —
  không dùng làm bằng chứng cho bản nộp.
- **Raster chữ serif lớn lệch giữa hai lần render** (gốc của lỗi `host-07-1440` 292 px): nguyên nhân đã tìm ra —
  không phải state, không phải font thiếu, không phải layout/scroll, mà là **Chromium vẽ cạnh glyph của tiêu đề
  serif lớn bằng đường raster khác** ở một số lần render: hình học y nguyên, chỉ cạnh chữ đổi.
  Bằng chứng đo trong lượt này: (a) tiêu đề `host-07` ở 1440 có `top 88`, `left 174`, `textWidth 401`,
  `Newsreader 30px/600`, `scrollTop = 0`, `0` animation đang chạy, `document.fonts.status = "loaded"` — giống hệt
  giữa lần chụp khớp và lần chụp lệch; (b) lần lệch đo được **292 px** ở bbox **194,31–556,120**, đúng dải tiêu đề;
  (c) mức lệch mỗi kênh trên các pixel đó p50 **42**, p90 **56**, p99 **67**, **max 84** — cỡ khử răng cưa, không
  đổi màu/đổi chữ, cắt ảnh ra nhìn **giống hệt**; (d) chặn hẳn webfont thì lệch **55.796 px** (cả khối chữ) nên
  292 px không phải font thiếu; (e) ảnh hỏng lưu `/tmp/outlier-host07-3.png` để đối chiếu lại.
  Xử lý: hội tụ trong trang (mục 11) + **chụp lại một lần** cho frame lệch > 20 px (overview cũng vậy); ảnh hỏng
  lưu `/tmp/host-attempt-<tên>.png`, tên + số px in ra. Frame nào phải chụp lại, bao nhiêu lần trong một lần chạy:
  xem dòng `H: N lần phải chụp lại: …` của chính lần chạy đó — notes không chép số theo lần. Hiện tượng là chung
  cho cả bộ (không riêng frame nào), nên lưới an toàn áp cho mọi frame và cả overview.
