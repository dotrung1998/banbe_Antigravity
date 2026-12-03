# PLAN — Ngày 2 · một dock, một band, không hyperlink sang app thật

**Trạng thái:** Plan + wireframe đã được owner duyệt 28.11.2026. **Bước 1 owner đã OK; Bước 2 xong kỹ thuật 28.11.2026 — chờ owner OK.** Bước 3–7 chưa bắt đầu.
**Phạm vi:** chỉ `docs/prototypes/day-02-shell/**`. Không đụng `src/`, `ios/`, `supabase/`, migration, không deploy, không commit.
**Nguồn quyết định:** 4 vòng grill ngày 28.11.2026. Các lựa chọn hôm nay **thay** phần rail trong `decisions/day-02.json` (`two`, `split-steps`, `sticky` vẫn giữ phần bố cục, nhưng rail/dock cũ bị bỏ).
**Wireframe duyệt bố cục:** `PLAN-WIREFRAME.html` — 5 cụm, 30 bước, 4 khung, chỉ khối + tên khối, không ảnh/dữ liệu app.

---

## 1. Chốt sau 4 vòng

### 1.1 Dock chung

- Một pill nổi **5 slot: Home · Lịch · + · Hộp thư · Tài khoản**, giữ nguyên ở 390 / 834 / 1194 / 1440.
- Home → `../discover/index.html#b1`; Lịch → `../me/index.html#b1`; Hộp thư → `../me/index.html#b2`; Tài khoản → `../me/index.html#b4`.
- Nút **+ giữ hình plus**; mở **bottom sheet** (mọi khung) gồm:
  1. **Tạo sự kiện** → `../host/index.html#b1` (wizard 5 bước);
  2. 5 cụm: Onboarding (`#b1`), Khám phá (`#b1`), Sự kiện (`#b1`), Của tôi (`#b1`), Host (`#b6` — Hub).
  Cụm đang đứng có nhãn “Đang ở đây”.
- Slot sáng:
  | Cụm / bước | Slot sáng |
  | --- | --- |
  | Discover 1–4 | Home |
  | Me 1 / 2 / 3 / 4 | Lịch / Hộp thư / Hộp thư (thread) / Tài khoản |
  | Host 6–10 (Hub, Việc, Đội, Tiền, Quản trị) | Home |
  | Onboarding 8 | Không slot nào |
- **Ngoại lệ không có dock:**
  - Toàn bộ cụm **Sự kiện** (chỉ Back, đúng ngữ pháp màn đẩy).
  - **Host bước 1–5** (Create là màn đẩy toàn màn).
  - **Onboarding bước 1–7** (chỉ hiện ở bước 8).
- Không còn nav cấp app nào khác: bỏ rail Discover, rail Event, rail 10 mục Host, rail/dock 3+2 của Me, rail App + mục lục 8 bước Onboarding. Chỉ giữ **stepper/tab cục bộ trong nội dung** (5 bước Create, 4 tab Hub, 8 bước onboarding, split của Me).

### 1.2 Onboarding

- **Không còn bất kỳ link `banbe.app` nào** — kể cả “Ra app”, 5 link app ở rail, 9 link guest, link demo sự kiện.
- Guest links (bước 1, 5, 8) trỏ vào cụm: Home → `../discover/index.html`, Map → `../discover/index.html#b4`, Sự kiện → `../event/index.html`; bỏ nhãn/aria “trên app thật”.
- Demo sự kiện trong onboarding: nút cuối trỏ `../event/index.html`, nhãn “Mở trong cụm Sự kiện”.
- Dock chỉ ở bước 8, không slot sáng; các bước khác ẩn.
- Bỏ rail trái (5 link app + mục lục 8 bước); giữ tiến độ trong nội dung.

### 1.3 Discover

- Band đúng app: **wordmark · khu vực · search icon · map icon · avatar**. Bỏ clock, “Vé của tôi · app thật”, ô search khỏi band. Avatar → `me#b4`.
- Ô search nằm trong **màn Tìm** (bước 3); bấm icon search ở band thì sang bước 3 và focus ô.
- Giữ hàng tab **For You / Tối nay / Cuối tuần**.
- **Bỏ dải tuần** ở mọi nơi (Home, Browse, map sheet) — owner đổi từ “tuần vào lại feed” sang “bỏ hẳn” ở vòng 3.
- **Bỏ rail**; “Loại” thành **chip**: ở Home chọn loại → sang Browse đã lọc; ở Browse chip lọc tại chỗ. Không còn danh sách loại thứ hai.
- **Bỏ panel “Chỉ mục / Theo loại”**. Ở ≥1194 cột phải chỉ còn **chi tiết buổi đang chọn**, và chỉ ở bước 1 (Home). Bước 2–4 không có cột phải.
- Card theo ngữ pháp thật (ảnh trên, stub ngày, tên, giờ/giá) nhưng giữ nhịp biên tập + lead hiện có; không chép nguyên hero rail 268×360.
- CTA trong sheet sự kiện: “Mở trang sự kiện” → `../event/index.html` (không sang production).

### 1.4 Sự kiện (Event)

- Bỏ rail 4 đích và thanh thử “Rail mỏng / Ẩn rail”; chỉ còn **Back**.
- Không dock ở cả 4 bước.
- Nút chia sẻ: **chép URL prototype hiện tại** + báo “Đã chép liên kết”; không mở `banbe.app`.
- Các link nội bộ (Nhắn host, Khám phá, Lịch) bỏ `data-app`.

### 1.5 Của tôi (Me)

- Bỏ rail 3 mục + “Khám phá/Host” và dock 3+2 cũ; dùng dock chung ở **cả 4 bước**.
- Thread (bước 3) có dock, **Hộp thư sáng**.
- Tài khoản → nhóm **Tổ chức** có hai dòng:
  - **Hosting** → `../host/index.html#b6` (Hub);
  - **Quản trị sự kiện** → `../host/index.html#b10`.
  Hai dòng **luôn hiện** trong nhóm Tổ chức (kể cả khi công tắc đang tắt) để bản dựng luôn có lối vào Host; công tắc hiện có vẫn bật/tắt được, khi tắt thêm chú thích ngắn “Đang tắt · bản dựng vẫn mở lối xem Host”.
- Bỏ link `banbe.app` trong aside và `data-app` trên link nội bộ.

### 1.6 Host

- Bỏ rail 10 mục, dock 10 bước cũ, rail 5 bước trong Create, rail 4 tab trong Hub.
- Giữ **stepper 5 bước** trong Create và **4 tab Hub** trong nội dung.
- Dock chung chỉ ở **bước 6–10**, Home sáng; bước 1–5 ẩn.
- Back của Create → `../discover/index.html`; Back của Hub/Quản trị → `../me/index.html#b4` (Tài khoản).
- Bỏ mọi link “Hosting trên app thật”, `data-app`, `target="_blank"`; chỉ giữ mã mời dạng chuỗi copy (không phải điều hướng) và ghi chú rõ trong notes.

### 1.7 Link production

- Trong 5 cụm: **0 thẻ `<a>`/`<button>` điều hướng tới `https://www.banbe.app`**, 0 `target="_blank"`, 0 `data-app` (để `stage.js` không còn đường fallback sang app thật).
- Stage bar 5 cụm vẫn giữ `data-cluster` để đánh dấu cụm, nhưng bỏ `data-app`.
- `docs/prototypes/shared/stage.js` **không sửa**; chỉ bỏ attribute ở các trang.
- Comment, notes, chuỗi mã mời không tính là điều hướng — sẽ liệt kê riêng trong báo cáo.

---

## 2. Hợp đồng dock chung

**File mới**

- `docs/prototypes/day-02-shell/shared/dock.css`
- `docs/prototypes/day-02-shell/shared/dock.js`

**Cách gắn**

- Mỗi trang có đúng một `<div data-bb-dock></div>` đặt **ngoài** vùng `screen.js` render (sibling của `.bb-screen` / `#bb-screen`), để render lại không xoá dock.
- Trang load `../shared/dock.css` + `../shared/dock.js` (sau `stage.js`, trước `screen.js`).
- API:
  - `BBDock.setActive('home' | 'schedule' | 'inbox' | 'account' | 'none')`
  - `BBDock.setVisible(true | false)`
  - `BBDock.openSheet()` / `BBDock.closeSheet()`
- Mặc định ban đầu lấy từ `data-dock-active` / `data-dock-visible` trên root; `screen.js` cập nhật khi đổi bước.

**Hình**

- Pill nổi, đáy giữa, 5 slot; slot “+” nhô cao hơn, các slot còn lại icon + nhãn.
- Điểm chạm ≥ 44×44; pill cao 64 px; rộng tối đa 360 px; bo tròn; nền giấy, viền mảnh, bóng nhẹ.
- Dùng container query theo `.bb-screen`, không `position: fixed`; dock `position: absolute` trong lớp phủ đáy màn.
- Luôn chừa `padding-bottom` cho nội dung để dock không che footer/nút cuối (390 và 834/1194/1440).
- `aria-label="Điều hướng chính"`; slot hiện tại `aria-current="page"`; “+” có `aria-haspopup="dialog"`.

**Sheet “+”**

- Bottom sheet + scrim, rộng tối đa 420 px, mở/đóng bằng nút, scrim, Esc; focus vào tiêu đề khi mở, trả focus về nút “+”.
- Dòng đầu “Tạo sự kiện” có mô tả “Wizard 5 bước · Host”; 5 dòng cụm có mô tả một dòng; dòng cụm hiện tại ghi “Đang ở đây”.
- Không có link production; mọi href là tương đối trong `day-02-shell`.

---

## 3. Thứ tự làm — dừng chờ OK sau từng bước

### Bước 1 — Dock chung + sheet (nền, gắn vào Discover)

**Trạng thái:** ✅ owner OK — `check-dock.mjs` pass 4/4 khung (4 lần lặp: một dock, 5 slot, sheet, 10 link nội bộ 200, Esc/focus, không lỗi console); ảnh đã lưu.

**Việc**

- Tạo `shared/dock.css`, `shared/dock.js` theo hợp đồng trên.
- Gắn dock vào `discover/index.html`; bỏ dock 4 mục cũ của Discover.
- `discover/screen.js`: bỏ `renderDock()` cũ, gọi `BBDock.setActive('home')`; giữ nguyên phần còn lại của Discover.
- `discover/screen.css`: bỏ/đổi tên rule `.sh-dock` cũ, thêm chỗ chừa đáy.
- Tạo `check-dock.mjs` (Playwright) với pha 1: đúng 1 dock, 5 slot, 4 khung, sheet mở/đóng, href 200, không `banbe.app`, không tràn ngang.

**File:** `shared/dock.css` (mới), `shared/dock.js` (mới), `discover/index.html`, `discover/screen.js`, `discover/screen.css`, `check-dock.mjs` (mới).

**OK khi**

- 390/834/1194/1440: một dock 5 slot, Home sáng, điểm chạm ≥44, không đè nội dung.
- “+” mở sheet; “Tạo sự kiện” → `host#b1`; 5 cụm đúng href; Esc/scrim đóng; focus trả về “+”.
- `rg "banbe\.app"` trong dock/sheet = 0; `check-dock.mjs` pha 1 pass.

**Ảnh:** `frames/shell-v2/dock-discover-b1-{390,834,1194,1440}.png` + `dock-sheet-{390,834,1194,1440}.png`.

**Gate:** owner OK mới sang bước 2.

---

### Bước 2 — Discover: band thật, bỏ rail/tuần, chip, cột phải chỉ còn chi tiết

**Trạng thái:** ✅ xong kỹ thuật 28.11.2026 — `check-shell.mjs` **248 ok / 0 fail** ở 4 khung (390 64, 834 57, 1194 63, 1440 63); `check-dock.mjs` pass 4/4; `check-mutations.mjs` **8/8 ca gài lỗi bị bắt**, baseline xanh lại, hash ba file không đổi. Ảnh 16 khung + 4 sheet đã lưu và mở. Không còn rail/tuần trong DOM, panel chỉ còn chi tiết ở Home ≥1194, 0 link production trong trang/code Discover. **Chờ owner OK.**

**Việc**

- Band: bỏ `<label class="sh-search">`, clock, “Vé của tôi”; thêm 3 nút tròn **search / map / avatar** (avatar → `me#b4`).
- Search: chuyển field + nút xoá vào `searchHTML()` (bước 3); `syncHeader()` đổi thành đồng bộ field trong màn Tìm; icon search ở band gọi `BBStage.go(3)` rồi focus.
- Bỏ `<aside data-rail>`, `railInner()`, `renderRail()`, CSS rail; bỏ mọi link app trong rail.
- Bỏ `weekHTML()` khỏi Home/Browse/map sheet và CSS `.week`; không còn dải tuần.
- Thêm hàng **chip loại** (glyph + nhãn + số) ở Home và Browse:
  - Home: chọn → `state.type`, sang bước 2;
  - Browse: lọc tại chỗ; chip “Tất cả” để xoá.
- Browse có **một hàng nội dung dưới band** (không phải band thứ hai): tiêu đề “Duyệt theo loại”, phạm vi đang xem (loại/thời gian/số buổi) và hàng chip; hàng này không dính khi cuộn.
- Panel: `showPanel` chỉ còn `next === 1 && panelOn()`; nội dung chỉ `pdetail`; xoá `typesCard()`, `mapCard()`, mọi “Chỉ mục / Theo loại”.
- Card: đổi `rowHTML` sang card ảnh-trên + stub ngày + tên + giờ/giá, giữ lead và nhịp feed; không thêm dữ liệu.
- Sheet sự kiện: CTA → `../event/index.html`.
- Bỏ `data-app` khỏi link nội bộ; cập nhật `discover/check-shell.mjs` và `discover/notes.md`.

**File:** `discover/index.html`, `discover/screen.js`, `discover/screen.css`, `discover/check-shell.mjs`, `discover/check-mutations.mjs` (mới), `discover/notes.md`, `check-dock.mjs` (mở rộng).

**OK khi**

- Band chỉ còn wordmark · khu vực · search · map · avatar; không còn ô search/clock/Vé.
- Bước 3 có ô search; gõ “nhạc” lọc đúng 2 dòng; icon search từ bước 1 sang bước 3 và focus.
- Không còn rail; không còn dải tuần; không còn “Loại” thứ hai ở panel.
- ≥1194 bước 1 có đúng một cột phải chi tiết; bước 2–4 không cột phải; 390/834 không cột phải.
- `check-shell.mjs` (đã sửa) + `check-dock.mjs` pass; không link production.

**Đối chiếu band với Plan/wireframe đã duyệt**

| Phần tử | Nguồn đã chốt | Code hiện tại | Kết luận |
| --- | --- | --- | --- |
| **back** | `PLAN.md:43` chỉ định band **wordmark · khu vực · search · map · avatar**; `PLAN-WIREFRAME.html:394-395` vẽ đúng 5 ô đó | `discover/index.html:52-66`: không có nút back | **Không thêm back**: đây là band Home-style đã chốt; back thuộc cụm Event, không phải band Discover |
| **tiêu đề / phạm vi** | `PLAN.md:160` + `PLAN-WIREFRAME.html:651-653`: một hàng nội dung dưới band | `screen.js:390` `browseHTML()` dựng `.browse-head` với kicker, `Tất cả`, phạm vi, số buổi | Không lặp trong band; đúng một hàng |
| **tìm trong phạm vi** | `PLAN.md:44` + `PLAN-WIREFRAME.html:399`: ô search ở màn Tìm, icon ở band | `index.html:56` icon search; `screen.js:466-471` field chỉ trong `searchHTML()` | Đúng lựa chọn: band chỉ có icon, không có field |
| **map** | `PLAN.md:43`; `PLAN-WIREFRAME.html:395` | `index.html:59` nút `data-go-step="4"` | Đúng |
| **avatar + quick panel** | `PLAN.md:43`; `PLAN.md §5` (Không dựng quick panel; avatar mở Tài khoản) | `index.html:62` anchor `../me/index.html#b4`; không có quick panel | Giữ Home-style, không tự dựng quick panel |

**Kiểm chứng checker (không nới để qua)**

- `discover/check-mutations.mjs` gài lần lượt 7 lỗi vào **file prototype**, chạy đúng `check-shell.mjs`, đọc dòng `FAIL` mong đợi, rồi trả file trong `finally`; cuối cùng so SHA-256 ba file và chạy baseline 4 khung.
- Kết quả: **8/8 CAUGHT**, baseline **248 ok / 0 fail**, không file nào còn thay đổi.

| Lỗi gài | Assert bắt được | Thông điệp thực tế |
| --- | --- | --- |
| rail quay lại DOM | `no rail in the DOM` | `FAIL 390 b1: no rail in the DOM — 2` |
| dải tuần quay lại | `no week ribbon in the DOM` | `FAIL 390 b1: no week ribbon in the DOM — 1` |
| “Loại” lặp vào panel phải | `panel is the selected detail only` | `FAIL 1194 b1: … — {"detail":1,"cards":1,"types":1,…}` |
| href `data-app` production | `no production links / data-app / target blank` | `FAIL 390 b1: … — https://www.banbe.app/` |
| chip bị ép 30 px | `every chip on this screen meets 44 px` | `FAIL 390 b1: … — {"expected":6,"measured":6,"first":[{"h":30},…]}` |
| chip Bản đồ bị ép 30 px | `every chip on this screen meets 44 px` | `FAIL 390 b4: … — {"expected":1,"measured":1,"first":[{"h":30}]}` |
| tràn ngang trong feed | `no horizontal overflow, no broken image` | `FAIL 390 b1: … — 0/1628/0` |
| ảnh lệch khỏi border card | `first feed card is photo-on-top with date stub` | `FAIL 390 b1: … — inset {"left":4,"right":1}` |

**Vì sao không còn “dung sai 2 px”**: `.row-card` là border-box có `border: 1px` mỗi bên (`screen.css:2155-2161`), `.row-photo` là `width: 100%` của content box (`screen.css:2163-2168`). Vì vậy ảnh đúng phải rộng `card.w - 2` và thụt **1 px** mỗi bên. Checker kiểm cả ba điều kiện với dung sai **0,5 px** cho làm tròn subpixel; ca gài `margin-left: 3px` bị bắt với `inset.left = 4`. Không còn dung sai 2 px nào.

**Chip 44 px**: checker chạy **mọi bước** và lấy mọi chip đang render: `.chip` Home/Browse = 6, `.recent` Search = 3, `.map-chip` Bản đồ = 1. Số đo kỳ vọng 6/6/3/1, mỗi phần tử phải cao ≥44; ca gài chip Bản đồ 30 px cũng bị bắt. Type chip vẫn bị cấm xuất hiện ở Search/Map bằng assert riêng.

**Ảnh:** bước 1–4 × 4 khung = 16 ảnh, cộng `dock-sheet-{390,834,1194,1440}.png`.

**Gate:** owner OK.

---

### Bước 3 — Event: chỉ Back, không rail/dock, chia sẻ nội bộ

**Trạng thái:** ⏳ chưa bắt đầu.

**Việc**

- Bỏ `<nav class="rail">`, CSS rail, `data-shell`, nút thử `rail/bare`, handler `data-shell-option`; màn luôn “bare”.
- Giữ header Back → Discover; bỏ `data-app` trên Back và mọi link nội bộ.
- Đổi nút chia sẻ từ `<a target=_blank>` thành `<button>`: copy `location.href` (bỏ hash? giữ nguyên), toast/live “Đã chép liên kết”, fallback khi clipboard bị chặn.
- Không gắn dock.
- Bỏ link production còn lại; ghi notes.

**File:** `event/index.html`, `event/screen.js`, `event/screen.css`, `event/notes.md`, `check-dock.mjs`.

**OK khi**

- 4 bước × 4 khung: không dock, không rail, chỉ Back; không tràn ngang; nội dung không bị hụt cột.
- Chia sẻ: bấm → “Đã chép liên kết”, URL bắt đầu `http://127.0.0.1:...`, không mở tab mới.
- `rg "banbe\.app|data-app=" event/*.html event/*.js` = 0 (trừ notes).
- `check-dock.mjs` xác nhận Event không có dock.

**Ảnh:** `event-01..04-{390,834,1194,1440}.png` (bản mới trong `frames/shell-v2/`).

**Gate:** owner OK.

---

### Bước 4 — Me: dock chung cả 4 bước, Tài khoản có Hosting/Quản trị

**Việc**

- Bỏ `rail()`, `dock()` cũ, `SHELL_ITEMS`, `SHELL_OUTS`, `ICON.discover/host` nếu không dùng; bỏ CSS rail/dock cũ.
- Gắn dock ngoài `#bb-screen`; `render()` gọi `BBDock.setActive(screen === 'schedule' ? 'schedule' : screen === 'inbox' ? 'inbox' : 'account')`; thread vẫn `inbox`.
- Tài khoản → nhóm Tổ chức: thêm hai dòng **Hosting** (`host#b6`) và **Quản trị sự kiện** (`host#b10`), **luôn hiện**; khi `prefs.hosting` tắt thêm chú thích “Đang tắt · bản dựng vẫn mở lối xem Host”; công tắc hiện có giữ nguyên.
- Bỏ `data-app` khỏi link nội bộ; aside “Lối sang cụm khác” giữ link nội bộ, bỏ production.
- Cập nhật `me/notes.md`; mở rộng `check-dock.mjs` cho Me.

**File:** `me/index.html`, `me/screen.js`, `me/screen.css`, `me/notes.md`, `check-dock.mjs`.

**OK khi**

- Cả 4 bước có đúng một dock; active Lịch/Hộp thư/Hộp thư/Tài khoản; thread có dock; dock không che composer/toast.
- Tài khoản có hai dòng mở đúng `host#b6` và `host#b10` ở cả trạng thái bật/tắt chế độ tổ chức; dock không đổi.
- Không còn rail/dock cũ; không production link; `check-dock.mjs` pass.

**Ảnh:** `me-01..04-{390,834,1194,1440}.png`.

**Gate:** owner OK.

---

### Bước 5 — Host: bỏ rail 10, giữ stepper/tab, dock ở 6–10

**Việc**

- Bỏ `<nav class="sh-rail">` 10 mục; bỏ `<nav class="sh-dock">` 10 bước; bỏ `.hx-rail` 5 bước và `.hx-rail-hub` ở cả 4 màn Hub; bỏ CSS tương ứng.
- Gắn dock chung; `syncShell(n)` gọi `BBDock.setVisible(n >= 6)`, `BBDock.setActive('home')`.
- Giữ `hx-progress` (5 bước) và `hx-tabs` (4 tab); kiểm tra tab vẫn đổi bước 6–9.
- Back Create → `../discover/index.html`; Back Hub/Quản trị → `../me/index.html#b4`; bỏ mọi “Hosting trên app thật”, `target=_blank`, `data-app`.
- Admin (bước 10) vẫn là section của Host, nhận link từ Me Account; dock Home sáng.
- Cập nhật `host/check-shell.mjs` theo vỏ mới và `host/notes.md`.

**File:** `host/index.html`, `host/screen.js`, `host/screen.css`, `host/check-shell.mjs`, `host/notes.md`, `check-dock.mjs`.

**OK khi**

- Bước 1–5: không dock, stepper 5 bước vẫn chạy, footer/back rời được về Discover.
- Bước 6–10: dock Home sáng, tab Hub chạy, không rail; bước 10 vào được từ Me Account.
- 834: bảng gập vẫn chạy; 1194/1440: form + preview không bị dock che.
- Không production link; `check-shell.mjs` pass.

**Ảnh:** `host-01, host-06, host-09, host-10` × 4 khung = 16 ảnh.

**Gate:** owner OK.

---

### Bước 6 — Onboarding: bỏ toàn bộ link app thật, guest trỏ cụm, dock chỉ bước 8

**Việc**

- Bỏ `<nav class="app-rail" data-shell-rail>`; bỏ `buildAppRail()`, `APP_LINKS`, `SHELL_ICONS` không dùng; sửa `.app-body` bỏ cột rail.
- Header: brand thành `<span>` (không link), bỏ “Ra app”; bỏ `data-testid="shell-exit"`.
- Guest links 3 chỗ: Home → `../discover/index.html`, Map → `../discover/index.html#b4`, Sự kiện → `../event/index.html`; bỏ `target/_blank`, `data-app`, aria “trên app thật”, dấu ↗.
- Demo: bỏ `data-demo-real` + `eventHref()`; nút cuối → `../event/index.html`, nhãn “Mở trong cụm Sự kiện”.
- Gắn dock ngoài `.app-shell`; `render(step)` gọi `BBDock.setVisible(step === 8)` và `BBDock.setActive('none')`.
- Chừa đáy cho dock ở bước 8; cập nhật `check-frames.mjs` (bỏ assert exit sang app thật, thêm assert không link production + dock bước 8) và `onboarding/notes.md`.

**File:** `onboarding/index.html`, `onboarding/screen.js`, `onboarding/screen.css`, `onboarding/check-frames.mjs`, `onboarding/notes.md`, `check-dock.mjs`.

**OK khi**

- Bước 1–7: không dock; bước 8: dock, không slot sáng, không che login.
- Không còn `href`/`target` production; guest links và demo đi đúng cụm.
- Không còn rail; layout 834/1194/1440 không còn cột trống bên trái.
- `check-frames.mjs` pass.

**Ảnh:** `onboarding-01, -05, -08` × 4 khung = 12 ảnh.

**Gate:** owner OK.

---

### Bước 7 — Kiểm tổng, ảnh cuối, viết lại `shell.md`

**Việc**

- Chạy `check-dock.mjs`, `discover/check-shell.mjs`, `host/check-shell.mjs`, `onboarding/check-frames.mjs`.
- Quét 5 cụm: `rg "https://www\.banbe\.app|data-app=|target=\"_blank\""`, đếm dock/rail/tuần/panel; xác nhận 5 trang trả 200.
- Viết lại `docs/prototypes/day-02-shell/shell.md`: một dock, bảng active, 3 ngoại lệ, band, panel, kích thước, điểm chạm; xoá mô tả rail 10 mục cũ.
- Cập nhật notes 5 cụm (số đo dock/padding, ngoại lệ, ảnh).
- Ghi `frames/capture.md` mục `shell-v2` với URL/ngày/khung; giữ ảnh cũ để đối chiếu.
- Tổng hợp báo cáo trước/sau bằng chữ, không deploy/commit.

**File:** `shell.md`, 5 × `notes.md`, `frames/capture.md`, `check-dock.mjs`, các ảnh `frames/shell-v2/`.

**OK khi**

- 5 cụm đúng bảng dock; không link production; không nav cấp app trùng; không dải tuần; panel phải chỉ còn chi tiết ở Home ≥1194.
- Tất cả check pass; ảnh 4 khung đủ cho từng bước đã chốt.
- `git status` không có file ngoài `docs/prototypes/day-02-shell/` do phiên này tạo/sửa (trừ Plan/notes/ảnh trong đó).

**Gate:** owner OK lần cuối.

---

## 4. Definition of done toàn mission

1. Cả 5 cụm dùng **cùng một dock 5 slot** ở đúng các bước đã chốt; 3 ngoại lệ có lý do bằng chữ trong `shell.md`.
2. Onboarding **không còn hyperlink nào sang app thật**; guest links và demo đi trong prototype.
3. Discover: band thật, search icon + field ở màn Tìm, không rail, không dải tuần, loại bằng chip, **không còn panel “Chỉ mục/Theo loại”**; cột phải chỉ là chi tiết ở Home ≥1194.
4. Không cụm nào còn nav cấp app thứ hai; chỉ stepper/tab cục bộ trong nội dung.
5. 0 `banbe.app` navigation trong 5 cụm; 0 `data-app`; 0 `target="_blank"`.
6. Check scripts pass; ảnh 4 khung cho từng bước; notes + `shell.md` khớp code.
7. Không đụng `src/`, `ios/`, migration; không deploy; không commit.

## 5. Không làm trong mission này

- Không dựng **quick panel** kiểu `QuickSheetV5`; avatar chỉ mở Tài khoản (đã chốt).
- Không thêm dữ liệu/sự kiện mới, không fetch production, không đổi fixture.
- Không làm lại header của Host/Me/Event thành band Discover; chỉ thống nhất **dock**.
- Không thêm trang, route, auth, backend, test framework hay dependency mới.
- Không sửa `docs/prototypes/shared/stage.js`; chỉ bỏ `data-app` ở các trang.
- Không commit, không deploy, không đụng app thật.

## 6. Rủi ro & cách chặn

| Rủi ro | Cách chặn |
| --- | --- |
| Dock che footer/composer/toast | Đo padding đáy từng cụm; ảnh 390 + 834; kiểm tra phần tử cuối cuộn tới được |
| Me render lại xoá dock | Dock là sibling ngoài `#bb-screen`; test đổi bước 1→4 |
| Host create vẫn cần lối ra | Back Create → Discover; footer “Lưu và thoát” giữ; test |
| Search chuyển từ band vào màn Tìm làm hỏng deep link `#b3` | Giữ state trong `sessionStorage`; test gõ “nhạc” sau khi mở `#b3` |
| Xoá rail làm layout 1194 hụt cột | Kiểm ảnh 1194/1440 từng cụm; chỉnh grid + max-width |
| `stage.js` fallback sang app thật | Bỏ toàn bộ `data-app`; quét `rg`; test click khi file đích tồn tại |
| Nút chia sẻ Event bị chặn clipboard | Fallback `document.execCommand('copy')` + thông báo; test |
| Ảnh cũ bị hiểu là bản mới | Ghi ảnh mới vào `frames/shell-v2/`, không ghi đè `frames/*.png` cũ |

## 7. Cách chạy & xác minh

- Serve: `npx --yes serve docs/prototypes -l 4173 --host 127.0.0.1` (dùng lại nếu cổng đã có; không bind 0.0.0.0).
- Kiểm: `node docs/prototypes/day-02-shell/check-dock.mjs`, `node docs/prototypes/day-02-shell/discover/check-shell.mjs --url http://127.0.0.1:4192` và `node docs/prototypes/day-02-shell/discover/check-mutations.mjs --url http://127.0.0.1:4192`.
- Chụp: `node docs/prototypes/shared/capture-stage.mjs --url http://127.0.0.1:4173/day-02-shell/<cụm>/index.html --out docs/prototypes/day-02-shell/frames/shell-v2/<tên>.png --cluster <cụm> --steps <bước>` (đọc `--help` trước; giữ đúng tham số hiện có).
- Mỗi bước: chạy check + 4 ảnh, gửi owner, **dừng chờ OK** rồi mới sang bước sau.
