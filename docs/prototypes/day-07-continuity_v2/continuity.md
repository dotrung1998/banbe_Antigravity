# Nối liền · Ngày 7

**Câu hỏi của ngày:** khi rời một màn, người dùng còn mang theo gì — và bấm Back thì về đâu?

**Bản nộp:** 5 cụm ở `day-07-continuity/` (copy nguyên 51 state V3 từ `day-06-devices/`), một lớp
dùng chung `shared/continuity.js` + `continuity.css`, và hub `index.html` mở cả 5 cụm trong một vỏ.

**Không làm:** không thêm state, không đổi hash `#bN`, không sửa `src/`, `ios/`, migration, không deploy.
Mọi thứ ngày 7 thêm vào là **lớp phủ** trên state có sẵn.

## 1. Cách kiểm

```bash
cd docs/prototypes
python3 -m http.server 4176 --bind 127.0.0.1
node day-07-continuity/tools/check-continuity.cjs
```

- Mở hub: `http://127.0.0.1:4176/day-07-continuity/` → 5 tab, đổi 390/834/1440/Vừa, bấm **Đi 12 bước**.
- Checker kiểm: 51 state × 390/1440 (đúng state, đủ số state, không tràn ngang, console sạch, không 404),
  5 luồng quyết định, 12 bước × 5 cụm chỉ bằng link thật, và một từ cho một khái niệm.
- Kết quả lần chạy cuối: **589 pass · 0 fail · 102 state loads** (xem §7). Log không có mục `✗`.

## 2. Bảng từ → đến

**Đọc cột trạng thái:**

- **sống** — link đã đúng từ baseline; ngày 7 chỉ xác nhận và gắn ngữ cảnh.
- **hụt → đã sửa** — link sai/thiếu, đã sửa trong bản này.
- **đổi giọng** — link sống, nhưng chữ đổi để cùng một khái niệm.
- **hụt chấp nhận** — không sửa được bằng prototype (thiếu dữ liệu thật); ghi rõ ở §6.

### 2.1 onboarding · 9 state

| Từ | Đến | Mang gì | Trạng thái |
| --- | --- | --- | --- |
| `#b1` · "Bỏ qua" | Khám phá `#b1` | `from=onboarding&fb=1`; không gu | sống |
| `#b2`–`#b4` · trả lời 3 câu | `#b5` (reveal) | `interests` trong `bb:onboarding:state` | sống |
| `#b5` · nút chính của reveal | Khám phá `?foryou=1&types=…#b1` | `types` + `from/fb` | **hụt → đã sửa** (trước chỉ `#b1`) |
| `#b5` · "Chỉnh gu" | `#b2` | — | sống |
| `#b6` · ngân sách | `#b7` (consent) | — | sống |
| `#b7` · đồng ý | `#b8` | — | sống |
| `#b8` · khách · "Xem sự kiện" | Sự kiện `#b1` hoặc `#b9` | `from/fb` | sống |
| `#b8` · khách · "Vào Của tôi" | Của tôi `#b2` | `from/fb` | sống |
| `#b9` · đăng nhập xong | Của tôi `#b2` | `from/fb` | sống |
| `#b9` · "Về trang chủ" | Khám phá `#b1` | `from/fb` | sống |
| `#b1` · lối host | Host `#b6` / `#b8` | `from/fb`; event mặc định `bunchay` | sống |

**Hụt dữ liệu:** `#b4` (availability) và `#b6` (budget) không có đích trong `discover` — Home chỉ có
trục gu. Không bịa một bộ lọc mới; xem §6.

### 2.2 discover · 7 state

| Từ | Đến | Mang gì | Trạng thái |
| --- | --- | --- | --- |
| `#b1` · card `bunchay` | Sự kiện `#b9` (khách) / `#b1` (thành viên) | `event=bunchay` + `from/fb` | sống (baseline: khách mở thẳng vé) |
| `#b1` · "Bản đồ" | `#b5` `?map=all` | — | sống |
| `#b5` · nút danh sách | `#b1` | `tab/type/area/query` | **hụt → đã sửa** (trước rơi lọc) |
| `#b1`/`#b5` · card sự kiện | Sự kiện `#b1`/`#b9` | `event=` + `from/fb` | sống |
| `#b4` · kết quả tìm | Sự kiện `#b1`/`#b9` | `event=` + `from/fb` | sống |
| `#b1` · dải "Dành cho bạn" → "Đổi gu" | Onboarding `#b2` | `from=discover&fb=1` | **hụt → đã thêm** |
| dock · Của tôi | Của tôi `#b2` / `#b4` / `#b7` | `from/fb` | sống |
| dock · Host | Host `#b1` | `from/fb` | sống |
| `#b3` · "Tạo sự kiện" | Host `#b1` | `from/fb` | sống |

**Đổi giọng trong cụm:** panel vai dùng "Mở Hub của buổi" và "Mở Tiền & cửa" thay cho
"Project Hub" / "Money & door" (xem §3).

### 2.3 event · 17 state

| Từ | Đến | Mang gì | Trạng thái |
| --- | --- | --- | --- |
| `#b1` · Back trên header | Cụm đã mở nó (`discover` / `me` / `host`) `#b1` | `back=1`, `from/fb`, scroll | **hụt → đã sửa** (trước luôn về Khám phá) |
| `#b9` · Back của vé | Cụm gốc, đúng bước | `back=1`, `from/fb`, scroll | **hụt → đã sửa** (nhãn + đích) |
| `#b4` · "Đã có vé" / vé của tôi | Của tôi `#b2` `?ticket=bunchay` | `ticket=` + `from/fb` | **hụt → đã sửa** (trước chỉ `#b2`) |
| `#b9` · "Nhắn Host" | Của tôi `#b4` `?thread=bunchay` | `thread=` + `from/fb` | **hụt → đã sửa** (mở đúng thread) |
| `#b1` · menu · "Mở Hub của buổi này" | Host `?event=bunchay#b6` | `event=` + `from/fb` | **hụt → đã sửa** (trước `#b1`/`#b2`) |
| role panel · "Tiền & cửa" | Host `?event=bunchay#b8` | `event=` + `from/fb` | **hụt → đã sửa** (nhãn + đích) |
| role panel · "Mở Hub của buổi này" | Host `?event=bunchay#b6` | `event=` + `from/fb` | **hụt → đã sửa** |
| role panel · "Project Hub" (đội) | Host `?event=bunchay#b6` | `event=` + `from/fb` | **hụt → đã sửa** + đổi giọng → "Mở Hub của buổi" |
| admin · "Mở danh sách đã gỡ" | Host `?event=bunchay#b5` | `event=` + `from/fb` | **hụt → đã sửa** |
| `#b1` · "Xem trang như khách" / chân trang | Khám phá `#b1` | `from/fb` | sống |
| `#b1` · "Báo cáo sự kiện" | Của tôi `#b4` `?thread=bunchay` | `thread=` | **hụt → đã sửa** |
| 10 link "Khám phá" còn lại | Khám phá `#b1` | `from/fb` | sống |

**Ghi chú:** event là cụm duy nhất có **ba** cụm có thể mở nó. Vì vậy `data-head-back` không còn là
một hằng số; `continuity.js` thay `href` bằng `originHref()` và nhãn bằng `BB_ORIGIN_LABEL`, còn
`event/screen.js` đọc biến đó khi vẽ header.

### 2.4 me · 9 state

| Từ | Đến | Mang gì | Trạng thái |
| --- | --- | --- | --- |
| `#b2` · hàng `bunchay` | Sự kiện `#b1` | `event=` + `from/fb` | sống |
| `#b2` · Back | Cụm gốc / Khám phá | `back=1`, `from/fb`, scroll | sống |
| `#b4` · thread `bunchay` | `#b5` (nội bộ) | `thread` trong state | sống |
| `#b5` · Back | `#b4` | `scrollMemo` của danh sách | sống |
| `#b2` · dải vé (khi đến từ Sự kiện) | giữ nguyên `#b2`, đánh dấu hàng | `ticket=bunchay` | **hụt dữ liệu** (xem §6) |
| dock · Khám phá | Khám phá `#b1` | `from/fb` | sống |
| dock · Host | Host `#b1` | `from/fb` | sống |
| `#b7` · đăng nhập | Onboarding `#b8` | `from/fb` | sống |
| `#b3` · "Tạo sự kiện" | Host `#b1` | `from/fb` | sống |

### 2.5 host · 9 state

| Từ | Đến | Mang gì | Trạng thái |
| --- | --- | --- | --- |
| `#b1` · "Xem trang sự kiện" | Sự kiện `#b1` | `event=` + `from/fb` | sống |
| `#b1` · "Xem vé của tôi" | Của tôi `#b2` | `from/fb` | sống |
| dải ngữ cảnh · "Trang sự kiện" | Sự kiện `#b1` | `event=` + `from/fb` | **hụt → đã thêm** |
| dải ngữ cảnh · "Đội & quyền" | `#b6` (cùng cụm) | `event` giữ nguyên | sống |
| dải ngữ cảnh · "Tiền & cửa" | `#b8` (cùng cụm) | `event` giữ nguyên | sống |
| `#b2` · Hub của buổi | `#b2` (cùng cụm) | — | sống |
| `#b5` · danh sách đã gỡ (admin) | `#b5` (cùng cụm) | — | sống |

## 3. Một từ cho một khái niệm

| Khái niệm | Từ chốt | Chỗ đã đổi | Trạng thái |
| --- | --- | --- | --- |
| Người tổ chức | **Host** | nhãn "Chủ nhà" trong thông tin buổi, dải vai, câu quyền | **đổi giọng** |
| Khu tiền & cửa | **Tiền & cửa** | "Money & door" trong menu, role panel, bảng quyền Host | **đổi giọng** |
| Hub của một buổi | **Hub của buổi** (không "Project Hub") | role panel của đội, bảng quyền Host | **đổi giọng** |
| Nút mở việc quản lý | **Mở Hub của buổi này** | menu sự kiện của Host | **đổi giọng** |
| Cụm | **Onboarding · Khám phá · Sự kiện · Của tôi · Host** | thanh 5 cụm + dock ở cả 5 cụm | sống |

Không đổi: "chủ nhà" viết thường trong câu giải thích (ví dụ "nếu chủ nhà huỷ") vẫn là danh từ
chung; **nhãn vai** mới là "Host". Không đổi tên sự kiện, giá, hay copy của từng state.

## 4. 12 bước

Có hai cách đi, cùng một luật: **chỉ link thật**, không gọi thẳng `#bN`.

1. **Hub** — bấm "Đi 12 bước": bắt đầu ở Khám phá `#b1`, mỗi bước chọn một link chéo cụm đang nhìn
   thấy trong iframe; nếu state không có link chéo, dùng nút chuyển state của chính state đó và ghi
   loại `state` (không phải `link`). Bảng trail ghi rõ từng bước.
2. **Checker** — mỗi cụm 12 bước; lấy `a[href]` trong `#bb-screen` + dock, bỏ link cùng cụm, seed cố
   định; fallback `.bb-clusters a` và không bấm lại cụm đang đứng. Mọi lần đọc step đều qua
   `waitForStage` (stageReady + `BBStage.step` là số; reload một lần nếu request bị reset).

**Kết quả hub (lần chạy cuối):** 12/12 bước, **0 ngõ cụt**, đi qua **cả 5 cụm**; 8 bước bằng link,
4 bước fallback `state`. Trail: Khám phá b1 → Onboarding b8 → Của tôi b4 → Khám phá b1 → Của tôi b7 →
Sự kiện b13 → Của tôi b2 → Host b7 → Của tôi b7 → Khám phá b1 → Của tôi b2 → Sự kiện b6 → Khám phá b1.
Checker theo cụm (5 × 12) cũng pass trong cùng tiến trình; xem §7.

## 5. Những chỗ đã sửa

1. **Onboarding** — CTA của reveal đi `discover/index.html?foryou=1#b1`; `discover` đọc `?types=` và
   dựng dải "Dành cho bạn · từ 3 câu trả lời" + link "Đổi gu".
2. **Discover** — `TASTE` thay ba chỗ `INTERESTS.includes`; `evHref()` mang `event`, `from`, `fb`;
   `data-open-map="keep"`; Map→Home giữ `tab/type/area/query`; card không còn mở sheet khi là sự kiện thật.
3. **Event** — tách `MONEY` (`#b8`) và `TEAM` (`#b6`) thay vì một `HUB` dùng lẫn: Finance → "Tiền & cửa" `#b8`;
   Manager/Lane/Helper → "Mở Hub của buổi" `#b6`; menu/admin → `#b5`/`#b6` kèm `?event=bunchay`. `head-back`
   và nhãn Back đổi theo cụm gốc; "Chủ nhà" → "Host"; "Money & door" → "Tiền & cửa"; "Project Hub" →
   "Mở Hub của buổi".
4. **Me** — `?ticket=` mở đúng ngày, tô hàng `bunchay`, thêm dải "Từ vé · cùng một buổi";
   `?thread=` tự mở đúng thread; nút "Về <cụm> · bN" trên caption.
5. **Host** — dải "Đang mở từ Sự kiện" ở mỗi `.st-scroll`, có `#b6`, `#b8` và "Trang sự kiện";
   link về Event giữ `?event=bunchay`.
6. **Cả 5 cụm** — title/crumb "Ngày 7/8 … Nối liền"; nạp `continuity.css/js`; thanh 5 cụm có sẵn
   được giữ nguyên và được `decorate()` gắn `from/fb` khi bấm.
7. **Hub** — 5 tab iframe `?embed=1`, đổi 390/834/1440/Vừa, trail 12 bước, 5 câu Glance, link
   `continuity.md`.
8. **Me** — các nhãn "Project Hub"/"Mở Project Hub" còn sót ở context đội, kênh đội, dự án và help
   đổi thành "Hub của buổi"/"Mở Hub của buổi"; link mang `?event=bunchay#b6` để Host mở đúng dải
   "Đang mở từ Sự kiện" thay vì một Host trống.
9. **Host #b8 + event** — chữ visible "Money & door" còn ở thẻ `mdxCard` (#b8), hai mask `noMoney`
   ("Finance & door") và sheet check-in của Event đổi thành "Tiền & cửa"/"Finance".
10. **Harness** — `waitForStage()` dùng chung sau mọi navigation: chờ `stageReady=1`, `BBStage.step`
    là số, đúng cluster/step; reload một lần nếu `screen.js` bị reset. Bỏ mọi đọc step sau
    `waitForTimeout`; walk theo cụm chờ URL đích + stage, fallback thanh cụm không bấm lại cụm hiện tại.

## 6. Hụt chấp nhận (không sửa bằng dữ liệu giả)

1. **Fixture `me` không có booking/vé.** Vì vậy "vé → Của tôi" mở đúng ngày, đánh dấu đúng hàng nếu
   có, và dải vé ghi thẳng: bộ đếm của tài khoản mẫu là 0, app thật mở đúng bản ghi vé. Không thêm
   hàng vé giả, không tạo state thứ 10.
2. **Availability (`#b4`) và budget (`#b6`) của onboarding không có đích.** `discover` chỉ có trục
   "gu" (`types`); không có control availability/budget để áp. Mang một thứ không có đích là giả vờ.
3. **`event=` chỉ hiện trong Host.** Me hiện **vé** (đúng object), Discover hiện **gu** (đúng filter);
   không lặp tên sự kiện ở nơi không có hành động nào gắn với nó.
4. **Nút "Về <cụm> · bN" là chrome của stage**, không phải UI app. Trong app, Back là `[data-head-back]`
   / `[data-v23-back]`; nút stage chỉ để người review thoát nhanh. Ở `?embed=1` nút này ẩn, vì hub
   đã có 5 tab.
5. **2 px ở `.bb-device` tại 390** là scrollbar/rounding của khung, không phải vùng cuộn app;
   `.bb-screen` luôn 0 tràn. Checker cho phép ≤2 px ở device và ≤1 px ở screen.
6. **Hub walk có thể dùng nút chuyển state** khi state không có link chéo; bước đó được ghi `state`,
   không phải `link`. Đó là fallback có tên, không phải ngõ cụt.

## 7. Đã kiểm / chưa kiểm

**Đã kiểm bằng máy:**

- 51 state × 390/1440: 102 lượt tải; mỗi lượt 4 check (state, số state, tràn ngang, console) + 1
  check từ vựng = **510 check ma trận**, tất cả pass; không mục `✗`, không 404.
- Luồng 2a–2g **pass trong cùng một tiến trình**: onboarding→For You→quay về; Back + khôi phục scroll;
  vé→Lịch; Lịch→Sự kiện→Back; Home↔Map giữ Quận 10; dải Host + host→event→Back; event→Host #b6.
- 5 walk 12 bước theo cụm **pass**; hub **12/12, 0 ngõ cụt, cả 5 cụm**, 8 link + 4 state.
- Từ vựng: mỗi state ở cả 2 khung có `#bb-screen` không chứa "Project Hub"/"Money & door"/"Chủ nhà";
  chỉ còn trong comment. "chủ nhà" viết thường trong câu giải thích được giữ theo luật ngày 7.
- `node --check` 5 `screen.js` + `host/roles.js` + `shared/continuity.js` + checker.
- **Lần chạy cuối: `PASS · 589 pass · 0 fail · 102 state loads`.**

**Chưa kiểm:**

- Backend thật: auth, RLS/RPC, payment, QR, check-in. Mọi thao tác vẫn là mô phỏng client.
- Safari/iOS thật, trình đọc màn hình, dark mode, bàn phím toàn trình.
- 834/1194 bằng mắt: checker chỉ đo 390/1440; 834/1194 đã có từ day 6 nhưng không đo lại từng state.
- Chưa nhìn từng frame bằng mắt; chưa chụp frame ngày 7.
- Đã commit + push 2026-12-07, chưa deploy.
