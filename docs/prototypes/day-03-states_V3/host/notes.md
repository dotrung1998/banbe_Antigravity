# Cụm 5/5 · Host — chín trạng thái xấu · Ngày 3/8

Prototype, không phải sản phẩm. Không sửa `src/`, `ios/`, migration; không deploy.
Bản trước: `day-02-shell/host/` — chép nguyên thư mục rồi mới sửa, vỏ giữ nguyên.

## 0. Quyết định & phạm vi

- `docs/prototypes/decisions/day-03.json` **không có** trong workspace lúc làm. Không bịa câu trả lời:
  dùng câu trả lời đã có của owner cho cụm này (`decisions/day-02.json` → `host-shell = split-steps`,
  “cột bước + preview”) và `host-base = code`. Ghi ở đây để người review biết vì sao không có mục “theo day-03”.
- Chín bước V3 thay vì mười của Ngày 2: mỗi bước là **một trạng thái xấu**, không phải một bước của form.
  Form Create vẫn còn nguyên trong `day-02-shell/host/` khi cần xem lại.
- Mỗi màn có một khối **“Ai đang chờ ai”** (hai tên + mũi tên + tem trạng thái) và một khối **“Bước tiếp theo”**.
  Đây là yêu cầu chính của Ngày 3, không phải trang trí: cùng một sự kiện, ba trạng thái, ba người chờ khác nhau.

## 1. Chín trạng thái

| # | URL | Trạng thái | Ai đang chờ ai | Bước tiếp theo | Lấy từ (code/schema) |
| --- | --- | --- | --- | --- | --- |
| 1 | `#b1` | Nháp | Bạn → chính bạn | thêm ảnh thứ 3, xác minh địa chỉ, gửi duyệt | `events.status='draft'`, `submitted_at` trống; cổng ảnh 3–8 (109); `address_verified` (105) |
| 2 | `#b2` | Chờ duyệt | Host → Banbe duyệt | nhắc (148) hoặc rút lại (107); không có hạn cam kết trong code | `status='review'`, `submitted_at`, `admin_remind_count`, `last_admin_reminded_at` |
| 3 | `#b3` | Bị trả lại | Banbe → Host | sửa đúng ô, gửi lại; mỗi vòng tính `resubmission_count` | `status='draft'` + `rejection_reason` (085/109), `resubmission_*` (107) |
| 4 | `#b4` | Huỷ + hoàn tiền | Khách A → Host · Host → Khách B · Khách C → xác nhận | chuyển 760.000₫ cho A; B phải tự chọn tài khoản; C tự đóng sau 7 ngày | `status='cancelled'`; `refund_claims.status` = `owed` / `host_marked_sent` / `disputed`; `needsDestination`; 127 |
| 5 | `#b5` | Đã gỡ | Host → Banbe | Banbe khôi phục về trạng thái trước, hoặc giữ | `status='removed'`, `removal_reason`, `removed_from_status`, `removed_at/by` (188); `purgeable` (189) |
| 6 | `#b6` | Đội & quyền | Helper/Lane lead → Manager; Finance → Host; khách → Host | xem bảng 19 hàng, chọn vai | `src/lib/projectRoleMatrix.js` + `canProject()`; `read_only_at`; quyền tiền hết sau ngày diễn ra + 7 ngày |
| 7 | `#b7` | Trống | không ai | chia sẻ trang sự kiện để có đơn đầu | `moneySummary()` = 0 mọi khoá; `readiness()` 0/0 |
| 8 | `#b8` | Xác nhận tiền vào | Khách D → Host | khớp một khoản 760.000₫; khách thấy “đã nhờ kiểm tra”; không ảnh chụp | `mx` bank match; V3 mới |
| 9 | `#b9` | Hoàn tiền quá hạn | Khách E → Host; banbe → Host | chuyển 380.000₫; khoá đăng sự kiện mới tới khi xong | `refund_claims` + `needsDestination`; V3 mới |

### 8 · Xác nhận tiền vào (`#b8`)

- Khách D báo đã chuyển **760.000₫** nhưng nội dung không khớp; host thấy một khoản cùng số tiền và bấm **Đúng, khớp khoản này** hoặc **Không phải**.
- Không có ảnh chụp chuyển khoản: chỉ đọc sao kê/app ngân hàng; khách thấy “đã nhờ kiểm tra”, chỗ vẫn giữ trong lúc host xem.
- Đây là **state V3 mới**, chưa có frame/kiểm riêng.

### 9 · Hoàn tiền quá hạn (`#b9`)

- Khách E huỷ 2 vé, được hoàn **50% = 380.000₫**; quá hạn 3 ngày, banbe đã nhắc và khách nhờ banbe vào cuộc.
- Khoản này **khoá đăng sự kiện mới** cho tới khi chuyển; 7 sự kiện đang mở và vé đã bán không bị ảnh hưởng.
- Đây là **state V3 mới**, chưa có frame/kiểm riêng.

**Mỗi màn có một câu “ai chờ ai” đọc được mà không cần mở gì thêm.** Ở 390 nó nằm ngay dưới nội dung chính;
từ 834 nó là panel phải (gập được bằng `▤`); từ 1194 nó đứng cạnh rail.

## 2. Trạng thái nào app thật có, trạng thái nào chưa

| Trạng thái | App có? | Ghi chú |
| --- | --- | --- |
| `draft` / `review` / `cancelled` / `ended` | Có | enum `event_status` (001) |
| `removed` | Có | thêm vào enum ở 188; đọc/ghi ở `AdminManageEvents.jsx` |
| “Bị trả lại” | Có, **không phải status riêng** | `draft` + `rejection_reason`; mã lỗi server ví dụ `PHOTO_COUNT_INVALID` (109) |
| Khoản hoàn `owed` / `host_marked_sent` / `disputed` | Có | `refund_claims`; `refundClaimPresentation()` quyết định nút nào bấm được |
| “Chờ khách chọn tài khoản” | Có, **không phải status riêng** | `needsDestination` = thiếu `selected_destination_id` hoặc thiếu 3 trường `recipient_snapshot` |
| Host đọc lý do bị gỡ + xin xem lại | **Chưa có** | code chỉ gửi thông báo cho host; khối “Bạn thấy gì khi mở sự kiện” mang nhãn **ĐỀ XUẤT** ngay trên màn |
| Khiếu nại quyết định gỡ (luồng chính thức) | **Chưa có** | không vẽ luồng; chỉ một nút “Xin Banbe xem lại” trong khối đề xuất |
| Hạn cam kết duyệt của Banbe | **Chưa có** | màn 2 nói thẳng “không có hạn cam kết”, chỉ hiện thời gian đã chờ |
| Nút “Xoá vĩnh viễn” khi còn đặt chỗ | **Bị chặn, đúng luật** | nút khoá + lý do; không vẽ như thể bấm được |
| Huỷ sự kiện tự động hoàn tiền | **Chưa có** | huỷ mở khoản hoàn; không có chuyển tiền tự động |

## 3. Bảng quyền của đội

Nguồn duy nhất: `src/lib/projectRoleMatrix.js` — 19 hàng × 5 cột (Host, Manager, Finance & door, Lane lead, Helper),
mỗi ô gắn một `canProject()`; unit test của repo kiểm từng ô có tên hành động. Màn 6 render đúng 19 hàng đó
(`●` được, `○` không, `◐` chỉ hạng mục mình, `◇` Host cấp mới có, `△` đề xuất Host duyệt).

Từ 834 trở lên là **bảng đầy đủ**; ở 390 là **chọn vai + danh sách**: cùng 19 hàng, một cột một lúc — bảng 6 cột
không đọc được trên 390, và bóp chữ lại là cách sai.

Điều bảng nói rõ, và màn hình không được làm mờ:

- **Chỉ Host** đổi tài khoản nhận tiền và huỷ sự kiện (hàng cuối). Manager không, Finance không.
- **Finance & door** có tiền + cổng mặc định; Manager/Lane lead/Helper chỉ có nếu Host cấp (`◇`).
- **Xoá vĩnh viễn** chỉ Host; Manager được khôi phục từ thùng rác nhưng không xoá.
- Khi dự án **chỉ-đọc** (sau khi sự kiện huỷ/gỡ, hoặc quá ngày diễn ra + 7 ngày), mọi ô ghi đều tắt;
  quyền tiền của Finance hết hạn — panel phải nói bằng chữ, không chỉ khoá nút.

## 4. Số bấm trước / sau

Đếm từ màn đầu (`#b1`) tới **hành động chính của trạng thái**; mỗi lần chạm rail/dock hoặc nút là 1.

| Việc | Ngày 1 (không vỏ) | Ngày 2 (vỏ) | Ngày 3 (vỏ + trạng thái) |
| --- | --- | --- | --- |
| Tới Tiền & cổng | 4 | **1** | 1 |
| Tới Quản trị (Quản lý sự kiện) | 6 | **1** | 1 |
| Tới Việc | 4 (390: 5) | **1** (390: 2) | — (Việc nằm ở cụm Hub, không phải trạng thái) |
| Gửi duyệt từ nháp | — | 2 | **1** (nút ngay trên màn nháp) |
| Rút khỏi duyệt | — | — | **3** (rail → nút mở khối → gõ lý do rồi bấm “Rút lại”) |
| Huỷ sự kiện (từ màn chờ duyệt) | — | — | **3** (rail → “Huỷ sự kiện…” mở khối → gõ HUỶ rồi bấm “Huỷ sự kiện”) |
| Khôi phục sự kiện đã gỡ | — | — | **3** (rail → “Khôi phục” mở khối → “Khôi phục về live”) |
| Đánh dấu đã hoàn 1 khoản | 3 (bảng tiền → dòng → nút) | 2 | **2** (rail → nút trên dòng quá hạn) |
| Đổi vai xem quyền | — | — | **2** (rail → chip vai) |
| Xoá vĩnh viễn (đã gỡ, chưa từng có đặt chỗ) | 6 | 2 | **4** (rail → nút → tick xác nhận → bấm “Xoá vĩnh viễn”) |

Không có hành động nào **tăng** số bấm so với Ngày 2 ngoài phần xác nhận cố ý của hành động phá huỷ.

Vỏ vẫn làm việc: bỏ rail/dock thì Tiền/Quản trị quay lại 4–6 bấm; nhưng vỏ **cản** ở một chỗ mới —
khi màn đã là một trạng thái, nhãn rail phải nói trạng thái (Nháp, Chờ duyệt, Đã gỡ) chứ không nói màn,
nếu không người dùng tưởng đang ở cùng một chỗ. Đã đổi nhãn rail/dock theo trạng thái.

## 5. Tiền

Đơn vị: **VND, đọc thẳng là đồng**; `price_vnd` là minor units nhưng VND không có phần lẻ nên 380.000₫ = 380000.
Không phí, không làm tròn, `font-variant-numeric: tabular-nums` để cột số thẳng.

- Một buổi `bunchay`: 380.000₫/vé × 5 vé = **1.900.000₫** đã nhận; huỷ cả buổi ⇒ phải hoàn đúng 1.900.000₫.
- Ba khoản: **760.000₫** (2 vé, quá hạn 1 ngày) · **380.000₫** (1 vé, chờ khách chọn tài khoản) · **760.000₫** (2 vé, đã gửi, chờ xác nhận).
- Màn 7 (trống): mọi ô là **0₫ / 0 đơn** — không có số mẫu, không có biểu đồ rỗng giả.
- Tổng ba khoản = 1.900.000₫; không khoản nào bị làm tròn để “đẹp”.

## 6. Hành động phá huỷ không được vẽ như nút nhẹ

| Hành động | Cách vẽ | Chặn gì |
| --- | --- | --- |
| Xoá bản nháp | nút đỏ đất + khối xác nhận riêng, nói rõ “không có đặt chỗ, không có tiền” | phải bấm qua khối xác nhận |
| Rút khỏi hàng duyệt | nút đỏ + khối xác nhận + **lý do bắt buộc ≥ 3 ký tự** (nút còn khoá) | ghi `withdrawn_at` |
| Huỷ sự kiện | nút đỏ + **gõ đúng chữ HUỶ** mới mở | không huỷ bằng một cú bấm |
| Xoá vĩnh viễn (admin) | nút đỏ trong khối “Không hoàn tác” + **tick “tôi hiểu không thể khôi phục”** | nút khoá khi chưa tick; và khoá hẳn khi sự kiện đã từng có đặt chỗ |
| Khôi phục sự kiện (admin) | nút thường + khối xác nhận riêng, nói rõ “sự kiện hiện lại với khách ngay” | phải qua khối xác nhận; huy hiệu đổi sang “Đang mở · live” |

Nút **“Xin Banbe xem lại”** của host là nút nhẹ: nó chỉ ghi một yêu cầu, không đổi trạng thái sự kiện, nên **không** hỏi xác nhận (1 bấm).

Checker đo màu nền: nút phá huỷ phải khác nền nút thường và chữ ≥ 600. Đo được ở cả 4 khung.

## 7. Bấm thật trong trình duyệt headless (2026-11-29)

Chạy trong `check-states.mjs` (phần D/E/F), ở **cả bốn khung**; ở đây ghi kết quả của 390 và 1440.
Mỗi hàng: bấm bằng chuột thật (Playwright `click`), đọc lại trạng thái trang ngay sau đó.

| Nút (màn) | Bấm 1 | Trang sau bấm 1 | Bấm 2 | Trang sau bấm 2 |
| --- | --- | --- | --- | --- |
| Xoá bản nháp (#b1) | “Xoá bản nháp” | khối xác nhận hiện, vẫn `#b1`, chưa có toast | “Xoá vĩnh viễn” | toast “không phát sinh hoàn tiền”, vẫn `#b1`, khối đóng |
| Huỷ sự kiện (#b2) | “Huỷ sự kiện…” | khối hiện, nút “Huỷ sự kiện” **khoá**, vẫn `#b2` | gõ `HUỶ` → nút mở → bấm | sang `#b4` (đã huỷ, 3 khoản hoàn) |
| Rút lại để sửa (#b2) | “Rút lại để sửa” | khối hiện, nút “Rút lại” **khoá** | gõ lý do ≥3 ký tự → bấm | về `#b1`, ghi `withdrawn_at` |
| Xoá vĩnh viễn (#b5, `saxsang-0`) | “Xoá vĩnh viễn…” | khối hiện, nút **khoá** | tick “tôi hiểu…” → bấm | toast prototype, vẫn `#b5`, khối đóng |
| Xoá vĩnh viễn (#b5, `bunchay`) | — | nút **khoá sẵn** vì đã từng có 5 đặt chỗ (luật `purgeable`, 189) | — | — |
| Khôi phục (#b5) | “Khôi phục” | khối “Khôi phục sự kiện này?” hiện, huy hiệu vẫn “Đã gỡ” | “Khôi phục về live” | huy hiệu “Đang mở · live”, toast prototype |
| Nhắc Banbe duyệt (#b2) | “Nhắc Banbe duyệt” | **không** khối xác nhận; toast + `admin_remind_count` = 1 (lần đầu), nút thành “Đã nhắc · lần 1” và tự khoá | — | — |
| Gửi Banbe duyệt (#b1) | “Gửi Banbe duyệt” | **không** khối xác nhận; sang `#b2` | — | — |
| Thêm việc đầu tiên / Tài lại (#b7) | một bấm | toast prototype, không khối xác nhận | — | — |
| Xin Banbe xem lại (#b5, host) | một bấm | dòng “Đã ghi yêu cầu xem lại” hiện, không khối xác nhận | — | — |

Kết quả đo được (giống nhau ở 390/834/1194/1440): mọi hành động phá huỷ đều **không** chạy ở bấm đầu;
nút nhẹ không mở khối nào. Số bấm ở bảng 4 khớp với lần bấm thật.

### Link sang cụm khác — đo bằng trình duyệt thật

- Trong màn nháp (#b1) có 1 link `../event/index.html` (“Xem trước trang sự kiện”).
  Bấm thật → `…/day-03-states_V3/event/index.html`, **HTTP 200**, `document.title` = “banbe prototype · Sự kiện · Ngày 3/8”,
  `[data-stage][data-cluster="event"]` (`data-steps="13"`, 3 khung trạng thái trong DOM) — đúng cụm Sự kiện,
  không phải file nội bộ host.
- Tab cụm trên vỏ stage (`a[data-cluster="event"]`) cũng mở đúng đích đó, **HTTP 200**.
- Đo lại 4 khung: cả 4 đều 200 và đúng cụm; `../me/index.html` trả 200 qua HTTP.
- Lưu ý khi tự kiểm: `shared/stage.js` đổi link `data-app` sang app thật nếu request `HEAD` của file cụm hỏng.
  Server tĩnh dùng để kiểm phải trả lời `HEAD` (ở đây: `ThreadingHTTPServer` với `protocol_version='HTTP/1.1'`),
  nếu không link trong màn sẽ trỏ `https://www.banbe.app/...` và phép kiểm sẽ báo sai.

## 8. Bản ghi nào là thật, phần nào là kịch bản

Đọc **2026-11-29** từ code/catalogue trong repo; production không được truy vấn trong lượt này.

| Bản ghi | Thật ở đâu | Dùng cho |
| --- | --- | --- |
| `bunchay` — Bữa Chay Sân Gạch | `src/data/events.js`; production 2026-11-27 có buổi này 28.11.2026 18:30–21:00, 380.000₫, 10 chỗ, host `org_a96236c5` “Nhà Chung” (7 sự kiện live) | tên, ngày, giá, số chỗ, id ở màn 1–5 |
| `saxsang-0` | catalogue `saxsang` (Sài Gòn Xanh); hậu tố `-0` là buổi chưa từng mở bán | hàng “đã gỡ, chưa từng có đặt chỗ” ở màn 5 |
| Trạng thái `draft` / `review` / `cancelled` / `removed` trên `bunchay` | **kịch bản**: production `bunchay` đang `live` | màn 1–5; trạng thái và luật là thật, việc gán trạng thái cho bản ghi là để xem màn |
| Ba khoản hoàn A/B/C | **kịch bản** trên `bunchay`; trạng thái, khoá và hạn lấy từ `refund_claims` + `refundClaimPresentation()` + 127 | màn 4 |
| 5 người trong đội | **kịch bản**; vai và quyền lấy từ `projectRoleMatrix.js` | màn 6 |

Không có bản ghi `removed` thật nào được đọc trong lượt này — vì vậy màn 5 ghi rõ chỗ nào là đề xuất,
và không bịa thêm một sự kiện “đã gỡ” thứ ba.

## 9. Nguồn

Ngoài (đọc 2026-11-29):

| Nguồn | URL | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- |
| Stripe Dashboard | https://dashboard.stripe.com | bảng tiền: số, đơn vị, trạng thái; không làm tròn mất nghĩa | bảng 4 dòng + số tabular, mỗi khoản một trạng thái | biểu đồ, số liệu tổng hợp không có trong schema |
| Eventbrite organizer | https://www.eventbrite.com/organizer/overview/ | đơn/hoàn tiền/check-in trên một danh sách; hàng nào bị chặn thì nói lý do | hàng hoàn tiền + lý do khoá nút | mật độ bảng của Eventbrite |
| Vercel — managing deployments | https://vercel.com/docs/deployments/managing-deployments | hành động phá huỷ phải khác nút thường, có bước xác nhận riêng | nút đỏ + khối xác nhận + gõ chữ/tick | luồng “promote/rollback” của họ |

Trong:

| Nguồn | Học gì |
| --- | --- |
| `day-02-shell/host/` (bản trước) | vỏ: header 56/60/60/64, rail 232, dock 58/45, panel gập 834 — giữ nguyên số đo |
| `day-01-baseline/host/` + `src/screens/AdminManageEvents.jsx`, `src/lib/adminEvents.js`, `src/lib/refundPresentation.js`, `src/lib/projectRoleMatrix.js` | chữ thật: `blockerLine()`, `needsDestination`, `purgeable`, 19 hàng quyền |

## 10. Đã kiểm

`node docs/prototypes/day-03-states_V3/host/check-states.mjs` → **exit 0** cho **state 1–7**. V3 thêm `#b8`/`#b9` nhưng chưa có frame/kiểm riêng cho hai state này. Nó kiểm:

- Màn 1–7 × 4 khung: đúng một màn hiện, không tràn ngang (kể cả `.st-scroll`), header đúng 56/60/60/64,
  dock 58/45 và rail 232 đúng khung, không phần tử nào lọt ra ngoài, mọi điểm chạm ≥ 44 px (đo theo pixel
  thiết bị, đã bỏ scale của stage).
- Chữ bắt buộc từng màn (status, mã `PHOTO_COUNT_INVALID`, `needsDestination`, “7 ngày”, `purgeable`,
  19 hàng quyền) — thiếu chữ là fail, không phải ghi chú.
- Số tiền: mọi số có dấu chấm nghìn trong màn 4 phải kèm `₫`.
- Hành động phá huỷ: nền khác nút thường, chữ ≥ 600; xoá vĩnh viễn khoá khi chưa tick.
- Bấm thật ở cả 4 khung: gửi duyệt → `#b2`; rút lại chỉ mở khi có lý do → `#b1`; huỷ chỉ mở khi gõ HUỶ → `#b4`;
  đánh dấu hoàn tiền đổi dòng + xoá “quá hạn”; tick xoá mở nút; đổi vai đổi danh sách; **Làm lại** về `#b1`
  và `sessionStorage` `bb:host:*` = 0.
- **Bấm bằng chuột thật** (không phải `.click()` trong trang) ở cả 4 khung: “Xoá bản nháp”, “Huỷ sự kiện…”,
  “Xoá vĩnh viễn…”, “Khôi phục” đều **chỉ mở khối xác nhận** ở bấm đầu (trang vẫn cùng bước, trạng thái chưa đổi);
  “Giữ lại”/“Giữ nguyên” đóng khối; nút nhẹ (“Gửi Banbe duyệt”, “Nhắc Banbe duyệt”, “Thêm việc đầu tiên”,
  “Tài lại”, “Xin Banbe xem lại”) không mở khối nào. Bảng kết quả: mục 7.
- **Link sang cụm khác**: bấm thật link trong màn nháp và tab cụm trên vỏ → `…/day-03-states_V3/event/index.html`,
  HTTP 200, tiêu đề “Sự kiện · Ngày 3/8”, `[data-stage][data-cluster="event"]`. `../me/index.html` cũng 200.
- Deep link `#b5` mở đúng bước, Back rời được; không lỗi console.
- Đĩa: **29/29 PNG cho state 1–7**, `capture.md` **29 dòng host**, đúng **1 mục host**, 158 dòng của cụm khác còn nguyên; chưa có frame 8–9.

Chụp: `node docs/prototypes/shared/capture-stage.mjs --url http://127.0.0.1:4175/day-03-states_V3/host/index.html
--out docs/prototypes/day-03-states_V3/frames --cluster host --steps 1,2,3,4,5,6,7`
→ `frames/host-{01..07}-{390,834,1194,1440}.png` + `host-overview-1440.png`.

### Soi 29 ảnh (2026-11-29)

Mở **từng** PNG, không chỉ kiểm sự tồn tại:

- Kích thước: 390×844 · 834×1194 · 1194×834 · 1440×900 cho 28 frame, overview 1392×745. **Không file nào lệch.**
- Không trắng/đen: độ sáng mỗi ảnh trải 60+ mức xám (min–max), không ảnh phẳng.
- Không trùng: 29 md5 khác nhau; ảnh mỗi khung là bố cục khác nhau, không phải ảnh 390 phóng to.
- Đúng màn theo bước: tiêu đề + trạng thái + nội dung riêng của nháp / chờ duyệt / bị trả lại / huỷ + hoàn tiền / đã gỡ / đội & quyền / trống.
- Khối **“Ai đang chờ ai”** đúng nơi: dưới nội dung ở 390, panel phải từ 834, cạnh rail từ 1194; bảng quyền 19 hàng hiện từ 834, chọn vai ở 390.

**Năm lỗi tìm thấy khi soi ảnh, đã sửa rồi chụp lại cả 29 ảnh:**

1. Viền focus của `h1` bị vẽ vào **mọi** frame (khung chữ nhật quanh tiêu đề) — `focus()` bằng script làm Chromium coi là `:focus-visible`. Sửa: `.st-title:focus, .st-title:focus-visible { outline: none }`.
2. Bảng quyền ở 1194 **cắt mất chữ đầu của cột nhãn** (“Xem mọi thứ…” thành “1 mọi thứ…”) — bảng tự co và chữ tràn ngược. Sửa: `table-layout: fixed` + cột nhãn 40%, nhãn xuống dòng, wrapper `overflow-x: auto`. Checker thêm phép đo “bảng có bị cắt không”.
3. Ô “không” (○) ở 28% opacity gần như **không đọc được**. Sửa: 50%.
4. Ở 390, dock chỉ hiện mục lớn nên khi đang ở *Chờ duyệt / Bị trả lại / Trống* **không có mục nào sáng** — người dùng mất chỗ đứng. Sửa: mục đang xem luôn hiện (`.sh-dock-i[data-dock="minor"].is-on`), 5 mục vẫn vừa 58 px. Thêm: dòng “Đang xem: Host — Host — …” bị lặp tên vai, đã bỏ tiền tố.
5. Danh sách quyền ở 390: chấm đầu dòng bị `margin-left: auto` (dành cho nhãn trạng thái) đẩy vào giữa, nhãn dòng lệch phải. Sửa: chỉ `span:last-child` nhận `margin-left: auto`, chấm `flex: none; width: 14px`. Đo lại: khung 16 px, danh sách 16→374, không tràn.

### Chụp lại sau khi thêm khối xác nhận “Khôi phục”

`index.html` màn 5 có thêm hai khối `data-confirm="restore1|restore2"` và `screen.js` đóng khối sau khi thực thi,
nên **cả 29 ảnh được chụp lại** (đúng tên file, đúng 390/834/1194/1440, overview 1392×745);
`capture.md` ghi lại 29 dòng host, mục `## host` vẫn chỉ một.

### Overview

- Khối thật trong trang: `<div class="bb-overview" data-overview hidden>`; bấm **Cả 4** thì stage dựng 4 iframe (390/834/1194/1440) — kiểm bằng script: `hidden=false`, 4 iframe.
- Ảnh `frames/host-overview-1440.png` (1392×745) có thật và **được dẫn từ `index.html`**: link “overview 4 khung” trong dải caption, `href="../frames/host-overview-1440.png"`, HTTP 200.

## 11. Chưa kiểm

- Máy iOS thật, bàn phím ảo, `prefers-reduced-motion` trên thiết bị (CSS có nhánh tĩnh, chưa quay màn hình).
- Tương phản đo bằng công cụ (chỉ đo màu nền nút phá huỷ vs nút thường, chưa đo chữ trên ảnh).
- Dữ liệu production cho các trạng thái xấu: không truy vấn DB trong lượt này; luật lấy từ migration + code.
- Luồng thật của Banbe (duyệt, gỡ, khôi phục, xoá vĩnh viễn) — prototype chỉ mô phỏng trạng thái, không gọi RPC.
- Hành vi của host khi **đang** bị gỡ (màn 5) là đề xuất, chưa có trong app; nút “Khôi phục”/“Xin Banbe xem lại”
  chỉ đổi trạng thái trong prototype, không gọi RPC `restore`/`purge` thật.
- Chưa kiểm trên server tĩnh khác (ví dụ `npx serve`): link `data-app` phụ thuộc `HEAD` trả lời được — xem mục 7.
