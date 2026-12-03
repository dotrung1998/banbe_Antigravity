# Ngày 2/8 · Cụm 1/5 · Onboarding & first-run

**Một tờ giấy trong vỏ.** Giữ tám bước của day-1; đặt tờ giấy vào vỏ chung: header 54 px ở mọi khung, rail 76/204/220 px từ 834, **không dock trong suốt flow**. Ở 390 chỉ còn header + tờ giấy; ở 834/1194/1440 tờ giấy vẫn là tờ giấy (758/958/1180 px) và cột đọc 418/506/620 px, không bị rail bóp thành cột hẹp.

**Sửa theo review 28.11:** rail đọc được bước nào đã trả lời (✓/○, Bật/Tắt); bước 2 thành lưới 5 loại + **Tất cả loại** với glyph của app; thêm frame consent 06 và state strip trong tờ giấy ở 390. Ảnh nộp: **5 bước (1/2/5/6/8) × 4 khung = 20 frame**.

**Mtime UTC 28.11.2026:** `index.html` 09:58:50.422 · `screen.css` 10:01:21.970 · `screen.js` **10:03:41.438** (source mới nhất). 20 frame + overview: **10:03:47.320–10:03:57.291** (oldest `onboarding-01-390.png`, newest `onboarding-overview-1440.png`). **21/21 PNG mới hơn source; không recapture.**

Bản này **không deploy, không commit**. Chỉ sửa trong `docs/prototypes/day-02-shell/onboarding/` và `frames/`.

## Chạy

```bash
python3 -m http.server 4174 --bind 127.0.0.1 --directory docs/prototypes
# http://127.0.0.1:4174/day-02-shell/onboarding/index.html
# 1:1: ?embed=1&step=5&capture=1
```

Stage có 4 khung + **Cả 4**, **Làm lại**, thanh 5 cụm, deep link `#bN`, rail 8 chương. Không `position: fixed`; tờ giấy tự cuộn trong `.app-paper`, header/rail đứng yên.

## Quyết định `onb-shell` — câu trả lời còn trống

`docs/prototypes/decisions/day-02.json` **không tồn tại** lúc dựng (28.11.2026). Câu `onb-shell` trong `docs/prototypes/questions/day-02.json` có ba lựa chọn `alone / in-shell / both` và **chưa được trả lời**. Mission chỉ hướng “thử đặt nó trong rail như một trang mà vẫn tách khỏi app”, nên bản này chọn **in-shell, tách khỏi app**:

- onboarding là **một trang** trong nhóm “Trước khi vào app” của rail, không phải tab thứ năm;
- ở 390 **không render dock**; lối ra nằm trong header;
- tờ giấy vẫn giữ 8 bước và hai cột nội dung/bằng chứng từ 834.

Đây là **giả định theo mission**, không phải câu trả lời của owner. Nếu owner chọn `alone`, phần cần bỏ là rail page card + nhóm “Trước khi vào app”; tờ giấy không đổi. Nếu chọn `both`, phải dựng thêm biến thể dock ở 390 — biến thể đó **xung đột** với yêu cầu “390 không có dock trong suốt flow” của mission này. Không hỏi thêm vì bố cục đã được mission chỉ định; câu hỏi duy nhất còn mở là `onb-shell`.

## Vỏ chung

Một vỏ, hai tầng:

- `.app-shell` = `.app-head` (54 px) + `.app-body` (`.app-rail` + `.app-paper`).
- Header giống nhau ở mọi khung: `banbe` (44 px target) · `Onboarding` + “Tờ giấy · trước khi vào app” · **Ra app ↗** (production). Ở 390 đây là lối thoát thường trực duy nhất.
- Rail chỉ hiện từ 834: **76 px** icon + số, **204 px** từ 1194, **220 px** từ 1440. Từ 1194 mới hiện nhãn chữ; 834 chỉ hiện số 01–08 + trạng thái: ✓/○ cho 2–4/8, Tắt/Bật cho 6–7 (9px).
- Rail có hai nhóm: **App** (Home, Khám phá, Sự kiện, Của tôi, Host — link ra app thật, có ↗) và **Trước khi vào app** (page card `Onboarding`, `aria-current="page"`, icon tờ giấy, rồi 8 chương). Nhóm thứ hai là **mục lục**, không phải bộ tab.
- Ở 390 `.app-rail { display: none }`; **không có dock nào trong DOM** (`[data-dock]`, `.dock`, `.app-dock` → 0) ở cả 32 tổ hợp.
- Tờ giấy cuộn trong `.app-paper`; header và rail không cuộn. Không dùng `position: fixed`; chỉ có một `@media (prefers-reduced-motion: reduce)`, toàn bộ layout dùng `@container screen` (834 / 1194 / 1440).

## Chỉnh theo review 28.11

### Rail: bước nào đã trả lời

- Hai–bốn là câu hỏi: `done` → **✓**, `todo` → **○**. Sáu–bảy là consent: `on` → **Bật**, `off` → **Tắt**. Tám là đăng nhập: `done` → **✓**, `todo` → **○**. Một và năm là mốc, không có trạng thái.
- Trạng thái do `railStatusFor()` + `syncRailStatus()` tính từ `state`, chạy trong `save()`, `reset()` và `buildShell()`. Đây là glyph trạng thái, không phải nút riêng; cả hàng vẫn là nút chuyển bước. `aria-label` của hàng được cập nhật (“Bước 2 · Sở thích · chưa trả lời” / “... · đã trả lời”; “Bước 6 · Bản tin · đang tắt”); glyph có `aria-hidden`.
- Ở 1194/1440 nhãn chữ hiện; bước đã trả lời có nhãn mực đậm, bước chưa trả lời mờ; bước đang xem có vạch vàng bên trái. Ở 834 nhãn chữ ẩn, nhưng **glyph vẫn ở cuối mỗi số** cho 2–4 và 8; 6–7 hiện “Tắt”/“Bật” 9px ở mép phải; rail vẫn vừa.
- Legend **“✓ đã trả lời ○ chưa”** ở chân rail từ 1194; 834 không có legend, chỉ có glyph. Đây là chỗ rail 76 px phải thỏa hiệp.

### Bước 2: 5 loại + Tất cả loại

- Năm tile category + tile thứ sáu **Tất cả loại**. Sáu ô bằng nhau ở mọi khung: **171 / 205 / 163 / 201 px** ở 390/834/1194/1440; 2 cột ở 390/834, 3 cột ở 1194/1440. Đã bỏ rule `.tiles[data-group="interests"] .tile:last-child { grid-column: span 2; }` từng làm ô thứ năm full 2 cột (335 px ở 1194).
- Icon category là **glyph path của app**, lấy từ `src/components/home/HomeDiscoveryParts.jsx` (`TYPE_ICON_PATHS`, stroke 1.7), không còn emoji. Sáu glyph: supper (nĩa/dao), nhạc (nốt), gallery (khung), fashion (móc), pop-up (cửa hàng), tất cả (lưới 4 ô).
- Ô **Tất cả loại** là `button.tile.tile-all[data-open-interests]` thật, cùng surface/viền với 5 tile (không dashed để không đọc thành ô trống/disabled), mở đúng sheet “Sở thích” sẵn có; chọn/bỏ chọn cập nhật tile, `data-all-count` (“5 loại” → “1 đã chọn”) và rail bước 2. Đóng sheet trả focus về ô này. Đây là “ô kiểu chọn để xem tất cả category”, không phải ô chọn tất cả.

### 390: trạng thái nằm trong tờ giấy

- Không rail. Ở 390, thanh 8 đoạn `q-progress` được ẩn và thay bằng `.ob-paper-state` ở đầu `.app-paper`: 6 mục **Sở thích · Thời gian · Ngân sách · Bản tin · Tổ chức · Đăng nhập**, glyph ✓/○/Tắt/Bật, count `0/3 câu`.
- Strip do `buildPaperState()` + `syncPaperState()` cập nhật cùng `railStatusFor()`; mỗi mục có `aria-label` (“Sở thích: chưa trả lời”…), glyph `aria-hidden`. Đây là thông tin, không phải nút.
- Strip hiện ở bước 2–4, 6–8; ẩn ở 1 (chưa có gì để trả lời) và 5 (reveal đã có ba hàng “Sở thích: … / Thời gian: … / Ngân sách: …”, tức state nằm ngay trong nội dung).
- 390: strip dùng đúng 350 px nội dung; không tràn; paper vẫn 390. Các ảnh 02/06/08 chứng minh; 05 chứng minh state qua ba hàng reveal.

## Bề rộng đo được

Đo live ở trạng thái bước 5 đã trả lời, viewport đúng 390×844, 834×1194, 1194×834, 1440×900; “nội dung” là bên trong padding của cột, không phải bề rộng cột.

| Khung | Head | Rail | Paper | Tờ giấy | Main (cột / nội dung) | Evidence (cột / nội dung) | Dock |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 390×844 | 54 | ẩn | 390 | 390 | 390 / **350** | 390 / **350** (xếp dưới) | không |
| 834×1194 | 54 | 76 | 758 | 758 | 470 / **418** | 288 / **243** | không |
| 1194×834 | 54 | 204 | 990 | 958 | 594 / **506** | 364 / **303** | không |
| 1440×900 | 54 | 220 | 1220 | 1180 | 732 / **620** | 448 / **371** | không |

Ba bề rộng nội dung phải đo theo mission: **418 / 506 / 620 px** ở 834 / 1194 / 1440. Cả ba đều rộng hơn màn 390 (350 px nội dung), nên rail không biến tờ giấy thành cột hẹp. Tờ giấy là **758 / 958 / 1180 px**, không phải một cột 390 đặt giữa khoảng trắng. Đo lại 28.11.2026 sau khi thêm 6 tile + state strip 390: các số **không đổi** — nội dung **350 / 418 / 506 / 620**, paper **390 / 758 / 990 / 1220**, state strip dùng đúng 350 px ở 390; không có tràn ngang.

So với day-1 (số cột, không phải số nội dung):

| Khung | Day-1 main / evidence | Day-2 main / evidence | Việc vỏ làm |
| --- | --- | --- | --- |
| 834 | 488 / 346 | 470 / **288** | rail 76 lấy chỗ; cột đọc gần như giữ (470), evidence mất 58 |
| 1194 | 660 / 356 | 594 / **364** | rail 204; main mất 66, evidence tăng 8; mục lục 8 bước ra khỏi giấy |
| 1440 | 680 / 400 | **732** / **448** | rail nội bộ 200 của day-1 ra ngoài; giấy hẹp 100 nhưng cả hai cột rộng hơn |

## Vỏ giúp gì

1. **390:** header 54 px giữ brand, tên cụm và “Ra app” trong tầm tay ở cả 8 bước; không cần dock. Nếu bỏ header, lối ra duy nhất còn lại là các link khách ở bước 1/5/8 hoặc footer từng bước — người dùng kẹt ở bước 2–4/6–7. Ở 390, state strip trong paper cho biết câu nào đã trả lời và consent Tắt/Bật mà không cần dock.
2. **834:** rail cho một chỗ đứng thật cho cụm: page card + 8 số + 5 đích app, mà cột đọc vẫn 470 (nội dung 418) — rộng hơn màn 390. Tờ giấy vẫn hai cột, không thành một cột 390 kéo dài.
3. **1194:** mục lục 8 chương **ra khỏi tờ giấy**. Nhờ vậy tờ giấy chỉ còn main + evidence, không phải ba vùng như day-1; nội dung chính 506 vẫn đọc được, evidence 303 có dữ liệu thật. Đây là chỗ vỏ làm việc rõ nhất: nếu bỏ rail, phải nhét lại outline vào giấy (quay về ba vùng) hoặc bỏ mất định vị.
4. **1440:** rail 220 lấp phần bàn giấy bên trái; tờ giấy 1180 vẫn là một tờ, cột đọc **620** và evidence **448** — rộng hơn day-1 (680/400 trong 1280) ở cả hai cột vì rail 200 cũ đã ra ngoài. Đây là khung vỏ “ăn” chỗ thừa và trả lại chỗ đọc.
5. **Một vỏ:** head 54, cùng page card, cùng 8 chương, cùng trạng thái bước ở 834/1194/1440; 390 chỉ còn head. Cùng một `BBStage.go` và cùng `#bN`, không có hai bản onboarding.

**Nếu bỏ vỏ:** 390 mất “Ra app” thường trực; 834/1194 phải đưa 8 chương trở lại trong giấy (day-1: rail 178, ba vùng) hoặc bỏ mục lục; 1440 mất rail 220 và cột đọc trở về 680/400. Vậy vỏ **không thừa**. Nhưng “làm việc” không có nghĩa “miễn phí”: ở 834/1194 nó lấy chỗ của evidence/main, ghi ở dưới.

## Vỏ cản gì

1. **834 là khung chật nhất.** Rail 76 px chỉ đủ icon + số + glyph trạng thái; nhãn app 10 px, nhãn chương **không hiện** (chỉ có `aria-label`). Người nhìn thấy 01–08 như một dải số, không biết tên chương; chỉ đọc được ✓/○ + Tắt/Bật 9px. Nếu mở nhãn, rail phải rộng thêm và tờ giấy mất thêm chỗ; 76 là thỏa hiệp.
2. **834 evidence chỉ còn 243 px nội dung** — hẹp nhất trong bốn khung. Card bằng chứng chuyển sang hai hàng (ảnh trên, chữ dưới); vẫn đọc được nhưng đây là chỗ vỏ lấy đi nhiều nhất (346 → 288 cột).
3. **1194 main mất 66 px** so với day-1 (660 → 594 cột; nội dung 506). Rail chiếm 204/1194 = 17,1% khung. Vẫn rộng hơn 390, nhưng không còn thoáng như day-1. Evidence chỉ tăng 8 px, nên lợi ích chủ yếu là **mục lục ra ngoài**, không phải cột đọc rộng hơn.
4. **Ba lớp tiến độ.** Ở 834+ tờ giấy vẫn có 8 đoạn ở đầu mỗi bước; rail có 8 số, tô bước hiện tại **và** thêm ✓/○/Bật/Tắt. Ở 390, thanh 8 đoạn được ẩn, state strip 6 mục thay vào. Ở 1194/1440 cùng một trạng thái được nói hai lần; ở 834 chỉ còn glyph + Tắt/Bật 9px, không có legend, nên người dùng phải suy ra ○ = chưa. Nó giúp định vị nhưng là chi tiết thừa nếu tối giản; nếu bỏ, quay lại đúng vấn đề owner nêu.
5. **390 không có dock** — đúng yêu cầu nhưng là cái giá: người quen dock của app không thấy Home/Map/Event thường trực. Họ phải đọc header (“Ra app”) hoặc xuống bước 5 để gặp ba link khách. Đây là lý do cụm này **không hợp dock**: onboarding là một tờ giấy, không phải tab; dock sẽ cạnh tranh với nhịp đọc và làm flow thành một tab của app.
6. **Page card không bấm được** (bạn đang ở đó). Ở 834 nó trông như một mục nav đã chọn; không có hành động là đúng nhưng có thể gây thắc mắc. Chưa thấy người dùng thật phản ứng.

## “Rail không làm mất chất giấy”

- Tờ giấy vẫn là **một tờ**: 758 / 958 / 1180 px, hai cột main + evidence từ 834, nền giấy, serif, ảnh thật, không card nào bị kéo giãn.
- Nội dung chính **418 / 506 / 620 px**, đều > 350 (nội dung 390). Không có khung nào biến thành cột hẹp kiểu 320.
- Không tràn ngang: `document.scrollWidth === clientWidth` và `paper.scrollWidth === paper.clientWidth` ở **32/32** tổ hợp 8 bước × 4 khung; 0 ảnh vỡ.
- Rail **không phủ** lên giấy: nó là cột flex riêng, không `position: fixed`, không overlay. Ở 1194/1440 tờ giấy có rãnh 16/20 px; ở 834 sát rail.
- Mục lục ra khỏi giấy làm tờ giấy **giống giấy hơn**, không phải ba pane của app. Đó là lý do chọn in-shell thay vì nhét rail vào trong tờ giấy.

## Một trang, không phải tab

- Không có `role="tablist"`, `role="tab"`, `aria-selected` trong HTML. 8 chương là `<button class="rail-step" aria-current="step">`; page card là một marker `aria-current="page"`, không phải tab.
- 5 đích app trong rail là **link ra app thật** (↗), không phải sibling của tờ giấy; chúng không đổi nội dung tờ giấy.
- 390 không có dock, không có tab bar; chỉ header + tờ giấy.
- Đổi chương là đổi **section đang hiện trong cùng một tờ giấy**, cùng head/rail, cùng URL `#bN`; Back của stage đi 3 → 2 → 1; deep link `#b2` mở thẳng bước 2.
- Kiểm: 0 dock, 0 tablist, đúng 1 section hiện ở 32/32; không có màn thứ hai.

## Giữ gì / đổi gì

**Giữ từ day-1:**

- Màn đầu **không phải tờ khai**: không input, không email, không tài khoản; 7 buổi thật, 2 lựa chọn, 3 link khách.
- Consent và đăng nhập **sau giá trị**: 5 reveal → 6 bản tin (mặc định tắt, “Để sau”) → 7 tổ chức (mặc định tắt, “Để sau”) → 8 đăng nhập (Google / mã email / mật khẩu; khách vẫn xem).
- **Skip được**: “Xem trước Dành cho bạn” ở 1; “Bỏ qua cả 3 câu” ở 2/3/4; “Để sau” ở 6/7; link khách ở 1/5/8; **Ra app** ở mọi bước; rail App ở 834+.
- 8 bước, dữ liệu, ảnh, sheet sửa tại chỗ, Làm lại, deep link, kiểu giấy/mực/serif.

**Đổi có chủ đích:**

- Bao màn trong `.app-shell`; thêm header 54, rail 3 bề rộng, page card + 8 chương; **bỏ 8 `<aside class="ob-rail">` bên trong tờ giấy** (tránh hai rail).
- Tờ giấy thành vùng cuộn riêng; đổi bước/Làm lại đưa paper về đầu; sheet/demo lưu–khôi phục scroll của paper.
- Welcome bỏ brand/ngày trùng header, đổi thành “01 · Chào” + “Sài Gòn · 27.11.2026”; brand đã ở header.
- 1440: tờ giấy 1180 thay vì 1280; 1194: hai cột thay vì ba vùng; 834: hai cột vẫn giữ, evidence hẹp hơn.
- Stage hint đổi thành “Vỏ chung: rail ≥834 · không dock trong flow · 8 bước · #b5 mở thẳng · Làm lại = về bước 1”.
- Bước 2: 6 ô bằng nhau; 5 loại + **Tất cả loại**; glyph app thay emoji; ô Tất cả mở sheet, không chọn tất cả. Hết ô Pop-up full-width.
- Rail: thêm ✓/○ (2–4, 8) và Bật/Tắt (6–7) + legend; 834 glyph + Tắt/Bật 9px. Đây là chỉnh theo review 28.11.
- 390: state strip 6 mục trong paper (2–4, 6–8); ẩn ở 1/5 (5 là reveal có answer rows); q-progress ẩn ở 390.
- Ảnh nộp: thêm bước 2 + consent 06; **5 bước × 4 khung = 20 frame** + overview 5 hàng.

**Vì sao:** mission yêu cầu một vỏ chung và hỏi cụm nào không hợp. Onboarding hợp rail ở 834+ vì nó là một tài liệu có mục lục; không hợp dock vì nó là một tờ giấy tuần tự, không phải tab. Đã thử in-shell thay vì alone; số đo cho thấy vỏ **có** làm việc (nhất là 1440 và việc đưa mục lục ra ngoài ở 1194), nhưng **có giá** ở 834/1194.

## Dữ liệu thật

7 sự kiện nhóm F, test data v2.3, 28.11–03.12.2026; tên/ngày/giờ đối chiếu production ngày **2026-11-27** qua `https://www.banbe.app/api/photo-share?eid=<id>` (`og:description`); giá/loại/khu vực/cover từ `supabase/drafts/v23-testdata/group-f-events.json`. Không đổi dữ liệu trong ngày 2; **chưa fetch lại ngày 28.11**.

| id | Tên | Loại | Ngày · giờ | Khu vực | Giá | Cover |
| --- | --- | --- | --- | --- | --- | --- |
| `chophien` | Chợ Phiên Sân Thượng | Pop-up | T7 28.11 · 16:00 | Quận 1 | 0₫ (Miễn phí) | `DSCF7597.jpg` |
| `bunchay` | Bữa Chay Sân Gạch | Supper club | T7 28.11 · 18:30 | Quận 10 | 380.000₫ | `DSCF6107.jpg` |
| `saxsang` | Sax Buổi Sáng | Nhạc | CN 29.11 · 10:00 | Thảo Điền | 150.000₫ | `DSCF4282.jpg` |
| `tranhtoi` | Trăng Tối Acoustic | Nhạc | T2 30.11 · 20:00 | Quận 1 | 220.000₫ | `DSCF4212.jpg` |
| `gomxanh` | Gốm Xanh Biên Hoà | Gallery | T3 01.12 · 18:00 | Quận 1 | 120.000₫ | `DSCF2539.jpg` |
| `phimcu` | Phim Cũ, Ảnh Mới | Gallery | T4 02.12 · 17:00 | Quận 5 | 90.000₫ | `DSCF2023.jpg` |
| `maydo` | Một Buổi May Đo | Fashion | T5 03.12 · 15:00 | Bình Thạnh | 650.000₫ | `DSCF4254.jpg` |

Trường `price` của seed được hiển thị như **đồng** (0 / 380.000 / …), không dùng `price_vnd` minor units. Giờ theo `Asia/Ho_Chi_Minh`; cover là ảnh thật trong `photos/`.

Với seed của bước 5 (`availability: evening + daytime`, `budget: medium` = đến 600.000₫, `interests: []`), 6/7 buổi khớp — tất cả trừ `maydo` (650.000₫). Vì vậy frame 5 đọc “6 buổi khớp với lựa chọn của bạn”, lead là `chophien`.

## Link ra ngoài cụm

- **4 link cụm khác** trong thanh 5 cụm của stage: `../discover/index.html`, `../event/index.html`, `../me/index.html`, `../host/index.html` — HEAD **200** ngày 28.11.2026; title lần lượt “Khám phá — Home · Duyệt · Tìm · Bản đồ”, “Sự kiện · Ngày 2/8”, “Của tôi”, “host · Create + Project Hub + Admin”. Không cần fallback “app thật” lúc chụp; nếu file cụm đích biến mất, `stage.js` vẫn thay bằng `data-app` + nhãn “app thật”.
- **Rail App** (5 link, 3 URL): `https://www.banbe.app/` (Home, Khám phá, Sự kiện), `/schedule` (Của tôi), `/projects` (Host) — GET **200** ngày 28.11.2026.
- **Link khách** ở 1/5/8 (9 link, 3 URL): Home `/`, Map `/map`, Sự kiện `/` — GET **200** ngày 28.11.2026.
- **Demo sự kiện** mở trong tờ giấy; nút “Mở trên app thật” → `/` (200). Không có 7 URL event riêng trong flow này.
- Điều kiện “≥1 link sang cụm khác” đạt với **4 link sống**; thanh 5 cụm nằm ngoài khung 1:1 nên không thấy trong PNG, nhưng có trong `index.html` và bấm được ở stage.

## Nguồn

Hai nguồn ngoài **trong mục `onboarding` của `RESEARCH-SOURCES.md`** là NN/g và Luma; hai nguồn Apple HIG thêm vào cho quyết định vỏ (rail/dock). Một nguồn trong là archive v5, thêm day-1 baseline để so. Không tải ảnh nguồn mới; 7 ảnh sự kiện là ảnh thật của app, đã có từ day-1.

| Nguồn | URL · ngày đọc | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- |
| **NN/g — Onboarding Tutorials vs. Contextual Help** (ngoài, trong danh sách onboarding) | https://www.nngroup.com/articles/onboarding-tutorials/ · 28.11.2026 | Tour bị bỏ qua, dễ quên, làm gián đoạn; phải dễ dismiss **và** tìm lại; progressive disclosure; trợ giúp đặt cạnh đúng bước, không bắt nhớ | “Bỏ qua cả 3 câu”, “Để sau”, link khách, **Ra app** ở mọi bước; rail 8 chương như mục lục để tìm lại; bằng chứng nằm cạnh câu hỏi | Tour modal chặn app, không có đường quay lại, bắt đọc hết mới được dùng |
| **Luma** (ngoài, trong danh sách onboarding) | https://lu.ma · 28.11.2026 | Trang chủ đặt **Create Your First Event** (host) và **Discover Events** (guest) cạnh nhau; discovery là nội dung chính, không phải một tour | Tách host thành bước riêng (7), không phải tab host; khách vẫn xem được; onboarding là một bề mặt riêng | Hai CTA ngang hàng tranh nhau ở màn đầu; mật độ marketing/carousel của Luma |
| **Apple HIG — Sidebars** (ngoài, thêm cho vỏ) | https://developer.apple.com/design/human-interface-guidelines/sidebars · 28.11.2026 | Sidebar chiếm chỗ; khi hẹp phải thu gọn/đổi sang tab bar; giữ vùng nội dung ổn định; iPad có thể adapt | Rail chỉ từ 834; 76 px số ở 834, nhãn từ 1194; tờ giấy giữ nguyên bề rộng đọc | Sidebar rộng 240 px ở 834 (sẽ bóp tờ giấy còn ~590) |
| **Apple HIG — Tab bars** (ngoài, thêm cho vỏ) | https://developer.apple.com/design/human-interface-guidelines/tab-bars · 28.11.2026 | Tab bar dành cho đích cấp 1, giữ state; ẩn tab bar làm mất định vị, trừ tác vụ tự chứa/modal | Tờ giấy tự chứa, không dock; **Ra app** + link khách thay dock; không thêm tab Onboarding thứ năm | Dock trong flow, tab thứ năm, ẩn dock mà không có lối ra |
| **Archive — `banbe-onboarding-v5-standalone.html`** (trong) | `docs/prototypes/archive/banbe-onboarding-v5-standalone.html` · 28.11.2026 | `.ob { position: absolute; inset: 0 }`: onboarding phủ lên app, một câu một màn, không có rail bước; dock là của app cấp 1 | Tờ giấy phủ/chiếm chỗ riêng, không dock trong flow, một câu một màn | Chỉ có khung điện thoại, không có rail/desktop; không copy pixel |
| **Day-1 baseline** (trong) | `docs/prototypes/day-01-baseline/onboarding/` · đọc 27–28.11.2026 | 8 bước, nhịp giấy/mực/serif, hai cột 834, ba vùng 1194 (rail 178 + evidence 356), 1280 ở 1440; sheet sửa tại chỗ | Nội dung 8 bước, câu chữ, dữ liệu, sheet, Làm lại, deep link, thang chữ | Rail 178/200 **bên trong** giấy, 1280 ở 1440, brand/ngày lặp trong welcome |

## Đã kiểm

| Việc | Cách kiểm | Kết quả |
| --- | --- | --- |
| 8 bước × 4 khung | `check-frames.mjs`, Chromium/Playwright, viewport đúng, `?embed=1&capture=1` | **32/32 pass**: `document` và `paper` không tràn ngang; đúng 1 section; 0 ảnh vỡ; 0 dock; rail ẩn ở 390 / 76–204–220 ở 834–1440; 8 bước; active đúng; rail vừa chiều cao; head 54; 0 console/page error |
| Bề rộng | `measure.mjs`, bước 5 đã trả lời | **350 / 418 / 506 / 620** nội dung chính; paper **390 / 758 / 990 / 1220**; sheet **390 / 758 / 958 / 1180**; rail **0 / 76 / 204 / 220**; dock **không** ở cả 4 |
| Rail trạng thái | 1194 bước 2: chọn Nhạc → 2 `done ✓`; 3/4 `○`; 6/7 `Tắt`; 8 `○`; điền email + submit → 8 `✓`, 6 `Bật`; `BBStage.reset()` → 2–4 `○`, 6/7 `Tắt`, 8 `○`; 834 bước 6 → 6/7 `Tắt` hiện 9px, 2/3/4/8 `○`, rail vừa; seed bước 5 → 3/4 `✓`, 2/8 `○`, 6/7 `Tắt` | Đúng; 0 console error |
| 390 state strip | 390 bước 2/6/8; bước 5 | 6 mục; `0/3 câu`; bước 2 “Sở thích ○ / Bản tin Tắt”; bước 6 consent `Tắt`; bước 1/5 ẩn; bước 5 answer rows; paper 390/390 | Đúng; không tràn |
| Bước 2 · 6 ô | 390/834/1194/1440, `step=2&capture=1` | 6 tile **171 / 205 / 163 / 201** bằng nhau; 2 cột ở 390/834, 3 cột ở 1194/1440; 6 SVG, 0 emoji; 5 loại + Tất cả loại |
| Tất cả loại | 390: mở ô 6 → chọn Nhạc → Esc | Sheet 5 option 54, top 326, đáy 844; screen inert; focus panel; Esc → layer hidden, focus ô Tất cả; count "1 đã chọn"; rail 2 ✓ |
| Rail bấm | 1194 rail `05` → bước 5; 834 rail `03` → bước 3 | Đúng bước, `aria-current="step"` đúng, paper về đầu |
| Rail bàn phím | 1194: Tab 8 lần → brand, exit, 5 app, rồi `01`; Tab thêm 2 → `03`; Enter | Bước 3, rail active 3, `#b3`, scroll 0; Esc → bước 2; focus ring **2 px solid**; 390: brand → exit → nút trong giấy, không rail |
| Làm lại (nút thật) | Stage `#b8`, bấm `.bb-reset` | Về `#b1`, bước 1, state `null` |
| Làm lại (state hỗn hợp) | Bước 8 với interests `music`, availability `evening`, budget `low`, digest/hosting bật, email + mật khẩu | `BBStage.reset()`: state key **null**, 0 `[data-group] [aria-pressed=true]`, 2 toggle `false`, method `code`, email/password rỗng, note ẩn, reveal “Chưa chọn” ×3, scroll 0, rail 1 |
| Lịch sử | Stage non-embed: `go(2)`, `go(3)`, Back ×2 | 3 → 2 → 1; hash `#b3 → #b2 → #b1` |
| Deep link | `#b8`, `#b2` | Mở thẳng 8 / 2; rail active đúng |
| 390 không dock | 32 tổ hợp + đo | 0 `[data-dock]`/`.dock`/`.app-dock`; header 54; brand target 44; 0 control <44 ở cả 8 bước |
| Tờ giấy cuộn | Step 2, scroll 280 rồi Next | Bước 3, paper scroll **0**; đổi bước không mang scroll cũ |
| Sheet 390 | Mở từ “Sửa” ở bước 5 | Top 388, đáy 844, rộng 390; option 54; screen inert; focus trong panel; Esc đóng, focus trả về `Sửa`, bước vẫn 5 |
| Demo | Mở/đóng ở bước 5 | Paper scroll 200 → 0 khi mở → 200 khi đóng; focus về lead card |
| Link | HEAD 4 cụm local; GET 3 URL production | 4 × 200; 3 × 200; không 404 trong 32 frame |
| Frame | `capture-all.mjs`, `overview.mjs` | 20 PNG 1:1 + overview 1440×1775; 5 hàng × 4 cột; bước 1/2/5/6/8; bước 5 seed đã trả lời; 21 PNG; mtime **10:03:47.320–10:03:57.291Z** > source cuối **10:03:41.438Z**; không recapture |
| Reduced motion | Tất cả capture với `reducedMotion: 'reduce'` | Ảnh tĩnh đầy đủ, không thiếu nội dung; không có animation phụ thuộc |

## Chưa kiểm

- **Thiết bị thật**: chưa mở trên iPhone/iPad/Safari; chỉ Chromium desktop với viewport đúng. Chưa kiểm safe-area, bàn phím thật che ô nhập ở bước 8, touch target trên kính.
- **VoiceOver/AT**: chưa đọc thứ tự rail + page card + 8 chương bằng trình đọc màn hình; `aria-current`/`aria-label` mới kiểm bằng code.
- **Rail 834 với người thật**: nhãn 10 px và 8 số không tên là thỏa hiệp chưa được thử với người dùng; có thể họ cần nhãn chương hơn là giữ 76 px.
- **1194 thấp hơn 834**: rail có `overflow-y:auto`, nhưng chưa thử ở chiều cao < 780; ở 1194×834 rail vừa đúng.
- **Ba lớp tiến độ**: chưa thử bỏ 8 đoạn ở 834+ để xem rail một mình có đủ định vị không; 390 đã thay bằng state strip.
- **Page card không bấm được**: chưa thử với người dùng; có thể gây hiểu nhầm là nút.
- **Consent 7 không nằm trong 5 frame** (1/2/5/6/8; 06 đã có ảnh; STANDARD gốc yêu cầu 3 bước, bước 2 + consent được thêm theo review 28.11); màn 7 có trong prototype, đã kiểm hình học trong 32 tổ hợp, nhưng chưa có ảnh riêng.
- **Rail 834 với trạng thái**: glyph ✓/○ và Tắt/Bật 9px đã có, nhưng ở 76 px không có legend; chưa thử với người thật/AT.
- **390 state strip**: 6 mục, count 0/3, ẩn ở 1/5; chưa đọc bằng AT/người thật; bước 5 dựa vào ba hàng answer trong reveal; q-progress ẩn ở 390.
- **Tất cả loại**: ô thứ 6 đã là tile thật (không dashed), mở đúng sheet; chưa thử với người dùng thật để xem có bị đọc thành loại thứ 6 không.
- **Glyph category**: path lấy từ app, đã so visual; chưa đặt cạnh Home thật để so từng path ở mọi DPR.
- **Dữ liệu 28.11**: giá/giờ/chỗ lấy ngày 27.11.2026, chưa fetch lại production ngày 28.11; 7 trang event chưa mở lại.
- **App thật**: chỉ kiểm HTTP 200 của Home/Schedule/Projects/Map; chưa đăng nhập, chưa mua vé, chưa kiểm luồng thật.
- **Quyết định `onb-shell`**: owner chưa trả lời; bản này là in-shell theo mission. Nếu chọn `alone`/`both`, bố cục phải đổi.
- **Dark mode**: prototype chỉ có nền sáng; app thật có theme tối, chưa đối chiếu.
- **Focus toàn trang**: mới kiểm rail + sheet + demo; chưa Tab hết 8 bước một mạch ở 1440.
- **capture.md dùng chung**: một lần cụm khác chạy `capture-stage` đã ghi đè cả file; mục onboarding đã được thêm lại. Nếu chạy lại script shared cho cụm khác, kiểm lại mục `## onboarding` trước khi nộp.

## Tệp

- `index.html` — stage + 8 bước trong `.app-shell` (head 54, rail, paper), `.ob-paper-state` trong paper, 5 cụm, deep link, sheet/demo.
- `screen.css` — vỏ + rail + container queries 834/1194/1440; paper cuộn; state strip 390 + ẩn q-progress; không `position: fixed`.
- `screen.js` — `buildAppRail`, 8 chương, `buildPaperState`/`syncPaperState`, scroll reset, sheet/demo; `BBStage` contract.
- `photos/` — 7 cover thật; `research/` giữ từ day-1.
- `capture-all.mjs` — 20 frame 1:1 (5 bước 1/2/5/6/8 × 4 khung, seed bước 5).
- `capture-step5.mjs` — 4 frame bước 5 đã trả lời + kiểm cột action.
- `overview.mjs` — overview 5×4, 1440×1775.
- `measure.mjs` — bảng bề rộng; `check-frames.mjs` — audit 8×4 + file set 20 frame.
- `../frames/onboarding-{01,02,05,06,08}-{390,834,1194,1440}.png` + `onboarding-overview-1440.png` + `capture.md`.

Không sửa `src/`, `ios/`, migration; không deploy; không commit/push (không được yêu cầu).
