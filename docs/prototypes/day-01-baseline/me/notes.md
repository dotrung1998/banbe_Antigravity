# Cụm 4/5 · Của tôi — Schedule · Inbox/Chat · Account (Ngày 1/8)

Bản lớn đầu tiên của cụm `me`, dựng từ **code đang chạy** (`src/screens/Schedule.jsx`,
`Inbox.jsx`, `Chat.jsx`, `Account.jsx`) và từ **schedule v5 trong nhà**
(`docs/prototypes/schedule-stages_v5.html`, `archive/schedule-options-v1.html`), đúng như
`decisions/day-01.json` › `me-base: "Schedule từ v5, Inbox/Account từ code"`. Đây là bản đầu tiên của cụm nên
không có `index.before.html`, không có frames cũ để giữ.

Đích của bản này: ba màn mở được một mình, bấm qua lại, và **khác nhau thật** giữa 390, iPad dọc, iPad ngang và
browser. Trên lớn, cụm là **master–detail** (danh sách trái, tờ nội dung phải), không phải ba trang điện thoại
xếp cạnh.

## Bốn bước

| Bước | Màn | Điểm thị giác có chủ đích | Dữ liệu |
| --- | --- | --- | --- |
| `#b1` | Lịch (Schedule) | **Sổ tuần in**: 7 cột ngày trên một đường kẻ đậm, rồi một **cột giờ** chạy liền từ dải tuần xuống agenda, đường "Bây giờ" bằng nét đứt màu clay. Sự kiện đã lưu đóng **dấu ĐÃ LƯU** nghiêng 1° thay cho thanh màu. | 2 sự kiện đã lưu thật + 1 gợi ý khám phá thật cùng ngày |
| `#b2` | Hộp thư (Inbox) | Danh sách là **mục lục có gáy**: mỗi dòng một gáy clay khi đang chọn, chưa đọc là một chấm sáp, không phải badge số. Ở 834+ tờ bên phải **chưa chọn lá thư** nên nói thẳng "Chọn một lá thư" kèm gợi ý bàn phím và số đếm thật, không tự mở sẵn một thread. | 2 cuộc trò chuyện thật (host + sự kiện), 1 chưa đọc |
| `#b3` | Một cuộc trò chuyện | **Lá thư**, không phải bong bóng chat: người gửi in hoa nhỏ, thân thư 14,5/1,55, thư của bạn thụt vào sau một gáy clay, cuối thư có dòng "tin minh hoạ". | Lời chào host là câu thật trong app; 2 câu còn lại là mẫu |
| `#b4` | Tài khoản (Account) | **Trang hộ chiếu**: chữ lồng trong ô 58 px, hai đường kẻ đậm, ba con số lớn (đã lưu / hội thoại / vé) đặt trên đường kẻ mảnh, rồi sổ nhóm có nhãn. | 1 tài khoản fixture của bộ golden, 0 vé, 0 thông báo |

## Ngữ pháp dùng chung cho cả ba màn

1. **Cùng một đầu trang**: nhãn nhỏ in hoa `CỦA TÔI` + tiêu đề serif, một đường kẻ dưới, một nút duy nhất bên
   phải (`Hôm nay` · `1 chưa đọc` · không có). Back nằm bên trái tiêu đề, không nằm trong nội dung.
2. **Cùng một mục lục trái**: dòng 50–60 px, kẻ hairline, tiêu đề serif 15,5–16,5, meta 11,5 tabular, đầu dòng
   phải là giá/giờ/số. Chọn = **gáy clay 2 px + nền clay 9 %**, không tô đậm cả dòng.
3. **Cùng một tờ phải**: nhãn nhỏ, tiêu đề serif 30–44, dòng phụ 12,5, rồi nội dung. Không có card lơ lửng.
4. **Một màu nhấn duy nhất**: clay `#9c5b3b` chỉ dùng cho *bây giờ*, *chưa đọc*, *đang chọn* và con dấu ĐÃ LƯU.
   Không màn nào có màu riêng.
5. **Số có nghĩa**: giờ và giá luôn `font-variant-numeric: tabular-nums`; giá đúng đơn vị VND; giờ theo
   `Asia/Ho_Chi_Minh` và có dòng "Giờ Sài Gòn (GMT+7)".
6. **Trống thì nói trống**: mỗi màn có ít nhất một câu nói rõ cái chưa có (chưa có vé, chưa có thông báo, chưa
   dựng màn nào), không giữ chỗ bằng badge.

## Bố cục theo khung

| Khung | Cụm này làm gì | Kiểm |
| --- | --- | --- |
| 390×844 | **Một cột.** Dock 5 chỗ ở đáy (Lịch · Hộp thư · Tài khoản · Khám phá ↗ · Host ↗). Lịch cuộn liền: tuần → đã lưu → ngày. Hộp thư và Tài khoản **đẩy** tờ chi tiết lên, Back ở góc trái. Ô soạn tin dính đáy khung, không nằm lửng giữa trang. | không tràn ngang; mọi hàng ≥ 44 px; ô soạn nằm trong thanh cuộn riêng, **chưa thử bàn phím ảo thật** |
| 834×1194 | **Ba vùng**: rail icon 76 px · mục lục 320 px · tờ nội dung. Danh sách **không rời màn** khi mở một thread; tờ đổi. Bằng chứng (bảng số thật) xuống dưới tờ, không có cột thứ tư. `b2` mở ra tờ **trống có chủ ý** (chưa chọn lá thư), `b3` mới là lá thư — hai bước là hai trạng thái thật, không phải cùng một ảnh chụp hai lần. | không phải màn 390 kéo giãn; dòng chữ ≤ 58ch |
| 1194×834 | **Bốn vùng**: rail có nhãn 196 px · mục lục 300 px · tờ · aside 224 px có số thật (tuần này / sự kiện của thread / tài khoản). Cuộn độc lập ở mục lục và tờ. Ở `b2`, aside đếm chính hai dòng đang có trong mục lục. | mở chi tiết không mất ngữ cảnh; aside có dữ liệu thật, không phải cột trang trí |
| 1440×900 | Rail 212 px có nhãn · mục lục 336 px · cột đọc ~600 px · aside 262 px. Đầu trang canh đúng lề mục lục (trái) và lề tờ (phải). | không có khoảng trống chết ở cột đọc; không kéo card; Tab/Enter/↑↓/Esc dùng được |

Container queries (`@container screen (min-width: 834px)`, `1194px`, `1440px`), không `@media` theo viewport.
Không `position: fixed`; tờ và mục lục dùng `absolute`/`sticky` bên trong `.bb-screen`, cao `100%`.

## Back trả đúng chỗ — cách làm

Có hai loại Back, và CSS phân biệt chúng:

- `data-back-kind="detail"`: mở chi tiết **trong cùng màn** (thread ở 390, nhóm Thông báo ở 390). Ẩn từ 834 trở
  lên bằng `@container screen (min-width: 834px) { .me-back[data-back-kind="detail"] { display: none } }`, vì
  danh sách vẫn nằm đó, một nút Back sẽ là nói dối.
- `data-back-kind="trail"`: đổi màn (Lịch → Hộp thư → Tài khoản). Nhãn ghi đúng màn vừa rời (`‹ Hộp thư`), bấm
  là về đúng bước đó và `trail` được bỏ một mục.

Đo thật bằng Playwright (2026-11-27): ở 390, mở thread `maydo` thì mục lục biến mất, tờ hiện, Back hiện; bấm Back
thì mục lục trở lại, **focus về đúng dòng `maydo`** và dòng đó vẫn ở trạng thái đã chọn (`aria-pressed="true"`).
Ở 834, mở cùng thread thì cả hai cột vẫn còn và **không có** nút Back chi tiết. Đi Lịch → Hộp thư → Tài khoản rồi
Back hai lần trả về Hộp thư rồi Lịch, đúng thứ tự.

`Esc` = Back. `↑`/`↓` đi trong mục lục và tờ. `Enter` mở dòng đang focus (mọi dòng là `<button>` thật, không phải
`div` giả nút).

## Dữ liệu thật

Bộ dữ liệu của ngày 1: **2 sự kiện đã lưu, 2 cuộc trò chuyện, 1 tài khoản**. Bảy sự kiện nhóm F của đợt test data
v2.3 đang mở trên production (28.11 – 03.12.2026). Tên, ngày, giờ đã được đối chiếu trên production ngày
**2026-11-27** trong `docs/prototypes/day-01-baseline/onboarding/notes.md`; giá, khu vực, sức chứa, mô tả và câu
chào lấy từ `supabase/drafts/v23-testdata/group-f-events.json` (áp dụng 2026-11-13). Không tự đổi giá, không tự
đổi giờ.

| id | Tên | Ngày · giờ (GMT+7) | Khu vực | Giá | Chỗ | Trong cụm |
| --- | --- | --- | --- | --- | --- | --- |
| `bunchay` | Bữa Chay Sân Gạch | T7 28.11.2026 · 18:30 | Quận 10 | 380.000₫ | 10 | đã lưu, thread 1, ngày mặc định |
| `phimcu` | Phim Cũ, Ảnh Mới | T4 02.12.2026 · 17:00 | Quận 5 | 90.000₫ | 30 | đã lưu |
| `chophien` | Chợ Phiên Sân Thượng | T7 28.11.2026 · 16:00 | Quận 1 | Miễn phí | 120 | gợi ý khám phá cùng ngày |
| `maydo` | Một Buổi May Đo | T5 03.12.2026 · 15:00 | Bình Thạnh | 650.000₫ | 6 | thread 2 (chưa đọc) |

Host của cả bốn: **Nhà Chung** (`org_a96236c5`), tên thật của organizer sau lần đổi tên trong đợt test data.

**Hai cuộc trò chuyện**

| Thread | Người tham gia | Câu thật | Câu mẫu |
| --- | --- | --- | --- |
| `bunchay` | Nhà Chung · về Bữa Chay Sân Gạch | Lời chào `"Chào bạn! Bữa này thuần chay. Có câu hỏi gì cứ nhắn mình."` (events.chat_greeting) | câu hỏi của khách và câu trả lời của host về sữa/chè |
| `maydo` | Nhà Chung · về Một Buổi May Đo | Lời chào `"Chào bạn! Mặc một chiếc áo bạn thích nhất để thợ tham khảo dáng nhé."` (events.chat_greeting) | câu hỏi size và câu trả lời của host |

Repo **không có nội dung tin nhắn thật** trong DB, nên hai câu mỗi thread là mẫu và được ghi rõ ngay trong màn
("Hai câu còn lại là tin minh hoạ"). Người tham gia, sự kiện, giờ, giá, khu vực là thật.

**Một tài khoản**: fixture `user "Trung", goer` của bộ golden
(`docs/agent-os/vault/golden/README.md`, chụp 2026-11-21). Repo không có email, số điện thoại, handle hay ảnh đại
diện của tài khoản này, nên màn chỉ hiện chữ lồng **T** và một dòng vai trò, không bịa ảnh hay `@handle`.

**Cái không có dữ liệu, và đã nói rõ trong màn**

- **0 vé sắp tới**, **0 thông báo**: bản dựng chọn trạng thái trống để thử màn trống; đây không phải số đọc từ
  production. Tab Thông báo nói thẳng "Chưa có thông báo nào" và giải thích vì sao (lưu không phải vé).
- **Đang theo dõi, Đội sự kiện, Năm của bạn, Hồ sơ, Gợi ý, Quyền riêng tư, Hướng dẫn, Hỏi đáp, Điều khoản**:
  chưa dựng, mỗi dòng ghi `chưa tải` / `chưa dựng` / `app thật` ngay ở đầu dòng phải, bấm vào thì hiện một câu
  giải thích. Không có dòng nào giả vờ mở được.
- **Phần thưởng**: không hiện, vì công tắc `rewards` đang tắt trên production (note 51/58). Đó cũng là lý do ô
  thứ tư của dãy ô là Trợ giúp trong code thật, không phải một badge mới.

## Không badge bịa

Mọi con số trên ba màn, kèm nguồn:

| Số | Ở đâu | Nguồn |
| --- | --- | --- |
| `2` | Đã lưu (mục lục Lịch, ô Tài khoản, aside) | đúng 2 sự kiện trong `state.saved` (bunchay, phimcu) |
| `1` | `Tin nhắn · 1`, nút `1 chưa đọc`, aside `b2` | đúng 1 thread có `unread` và chưa mở (maydo) |
| `2` | Hội thoại (ô Tài khoản), `2 cuộc trò chuyện` (aside `b2`) | đúng 2 thread trong bộ dữ liệu |
| `0` | Vé sắp tới, Thông báo | trạng thái trống có thật của bộ dữ liệu, ghi rõ là bản dựng — và ở Tài khoản có hẳn một câu giải thích ngay dưới dãy ô |
| `10`, `30`, `120`, `6` | "chỗ" trong card và aside | `capacity` thật của từng sự kiện trong group-f JSON |
| `2 sự kiện` | đầu mục Đã lưu | đếm từ danh sách đang hiện, không phải số viết tay |

Không có số nào được cộng thêm cho đẹp. Mở thread `maydo` thì chấm chưa đọc biến mất, `Tin nhắn · 1` và
`1 chưa đọc` về 0 ngay, vì đó là cùng một phép đếm.

## Làm lại, deep link, trạng thái

- `#b1`…`#b4` mở thẳng đúng bước; Back của trình duyệt đi lại được (`BBStage` giữ hash).
- **Làm lại** xoá `sessionStorage` khoá `bb:me:state` (ngày đang xem, chế độ, thread, bộ lọc, công tắc, tin đã
  gửi, sự kiện đã lưu thêm) và về `#b1`.
- Thao tác được trong bản dựng: chọn ngày, đổi tuần, `Hôm nay`, `Lịch của tôi`/`Khám phá`, lưu/bỏ lưu một gợi ý
  khám phá, mở thread (đánh dấu đã đọc), gửi một câu (chỉ trong phiên, không gửi thật), đổi 4 công tắc thông báo,
  bật `Chế độ tổ chức` để thấy 4 mục của host, chuyển màn bằng dock/rail và Back.
- Nút `Thêm vào lịch (.ics)` và `Google Lịch` chỉ hiện một câu "bản xem trước", không tải file, không mở tab.

## Liên kết cụm

- **Đo lại trên đĩa 2026-11-27 (cuối ngày):** cả năm cụm đều có `index.html` — `../onboarding/`, `../discover/`,
  `../event/`, `../host/`. Vì vậy link sang cụm khác là **link local sống**, không còn rơi về app thật.
- Đường sang cụm khác: `Khám phá ↗` (dock 390, rail 834+, → `../discover/`), `Mở sự kiện ↗` (card Lịch, đầu lá
  thư, aside → `../event/`), `Host ↗` (dock/rail → `../host/`), thanh 5 cụm ngoài stage (→ `../onboarding/`).
- Mỗi link vẫn giữ `data-app` (`/`, `/projects`, `/event/bunchay`): stage chỉ rơi về đó khi tệp local trả 404, và
  trên `file://` stage không kiểm HEAD nên link local được giữ nguyên. Đây là lưới an toàn, không phải trạng thái
  hiện tại. Bốn trang nhóm F vẫn trả 200 ngày 2026-11-27 (ghi trong `onboarding/notes.md`).

## Nguồn

### 1. Notion Calendar — lịch trên màn rộng

- URL: https://www.notion.com/product/calendar — đọc **2026-11-27**.
- Học: lịch là **một mặt phẳng thời gian** (cột giờ, dải nhiều ngày, nhiều múi giờ), chi tiết là một panel bên
  cạnh chứ không phải trang mới; điều hướng bằng bàn phím thuộc về sản phẩm, không phải phần thêm.
- Giữ: cột giờ chạy liền, dải tuần có số ngày lớn, "bây giờ" là một đường sống; panel chi tiết giữ nguyên danh
  sách.
- Bỏ: lưới tháng đầy đủ (cụm này chỉ cần tuần + ngày), thanh công cụ nhiều tầng của desktop calendar.

### 2. Linear Inbox — hộp thư dày mà vẫn đọc được

- URL: https://linear.app/docs/inbox — đọc **2026-11-27**.
- Học: chia **tab Priority/Other** thay vì một dòng dài; chưa đọc là trạng thái của từng dòng; `J/K` và `Enter`
  để đi và mở; mở một mục vẫn giữ danh sách; **không có archive cho thông báo** nên không được vẽ ra hành động
  không tồn tại.
- Giữ: hai tab Tin nhắn/Thông báo, chấm chưa đọc theo dòng, phím lên/xuống, danh sách không rời màn ở 834+.
- Bỏ: badge số trên từng mục, snooze, phím tắt một chữ (chưa có trong app), nút lưu trữ giả.

### 3. Trong nhà — schedule v5 và code đang chạy

- Nguồn: `docs/prototypes/schedule-stages_v5.html` (bản đã chốt, 2102 dòng) + `docs/prototypes/archive/schedule-options-v1.html`
  + `src/screens/Schedule.jsx`, `Inbox.jsx`, `Chat.jsx`, `Account.jsx` — đọc **2026-11-27**, không copy pixel.
- Học từ v5: **cột giờ + gáy thời gian** (`.a-time` / `.a-spine` / `.a-node`), con dấu trạng thái thay cho thanh
  màu, "Bây giờ" là một dòng có chấm, ngày trống vẫn giữ hình lịch. Từ code: nhãn thật (`Lịch của tôi`,
  `Khám phá`, `Đã lưu`, `Hoạt động`, `Tin nhắn`, `Thông báo`, `Tùy chọn thông báo`), câu chào thật của host,
  nhóm và thứ tự dòng của Account, và việc "Đã lưu" là favorites đọc từ server chứ không phải lịch cục bộ.
- Giữ: ngữ pháp thời gian của v5, chữ và nhãn của app, thứ tự nhóm trong Account.
- Đổi: bỏ palette riêng của v5 (giờ chỉ còn clay), bỏ dải màu trạng thái, thay bong bóng chat bằng lá thư, gộp ba
  màn vào một khung mục lục/tờ, thêm master–detail thật ở 834+ (code hiện tại chỉ có một cột ở mọi khung web).

## Tệp nộp

| Tệp | Trạng thái trên đĩa (2026-11-27) |
| --- | --- |
| `me/index.html`, `me/screen.css`, `me/screen.js`, `me/photos/` (4 ảnh) | mở bằng `file://` là chạy; `index.html` chỉ tham chiếu tệp tương đối, không có `http(s)` |
| `me/notes.md` | tệp này |
| `me/research/sources.md` | 3 nguồn (2 ngoài + 1 trong), URL + ngày đọc |
| `frames/me-01…04-{390,834,1194,1440}.png` | 16 ảnh: 390×844 · 834×1194 · 1194×834 · 1440×900 |
| `frames/me-overview-1440.png` | **1440×900**, ảnh cả stage (thanh trên + 4 khung cạnh nhau), không phải ảnh cắt 1392×745 |
| `frames/capture.md` | một mục `## me — 2026-11-27`, 17 dòng (16 khung + overview) |

## Đã kiểm (2026-11-27, đo lại trên chính bản đã nộp)

- **Tự đứng một mình:** mở `file:///…/me/index.html` — stage báo ready, **không một request mạng nào** (mọi
  request đều `file:`), không lỗi console, ảnh trong trang decode được, bốn nút 390/834/1194/1440 đổi đúng
  `--bb-w`/`--bb-h`, bốn bước 1–4 render đủ tiêu đề. Cùng bản đó qua `http://127.0.0.1:4173` cũng sạch.
- **16 ảnh + overview:** đúng tên, đúng kích thước khung (đọc thẳng header PNG); mỗi ảnh được giải mã lại và lấy
  mẫu 64×64 — mỗi ảnh có 211–516 màu, độ sáng trung bình 226–239, không ảnh nào trắng hay hỏng. `me-02` và `me-03` **khác nhau** ở cả ba
  khung lớn (md5 khác); trước khi sửa chúng trùng nhau vì `b2` mở sẵn một thread.
- **Bố cục:** 4 khung × 4 bước — `scrollWidth === clientWidth` ở `documentElement` và `.me-shell`, khung cao đúng
  844/1194/834/900, không lỗi console; 834+ luôn có cả mục lục và tờ; 390 luôn một cột.
- **Back trả đúng chỗ:** 390 mở `maydo` → mục lục biến mất, Back hiện, bấm Back → mục lục trở lại, **focus ở
  đúng dòng `maydo`**, dòng vẫn `aria-pressed="true"`; 834 mở cùng thread → cả hai cột còn, **không** có Back chi
  tiết; trail 390 Lịch → Hộp thư → Tài khoản, Back hai lần → Hộp thư → Lịch, nhãn Back ghi `Hộp thư`.
- **Không badge bịa:** `2` ở đầu mục Đã lưu = 2 dòng đã lưu đang hiện; `1 chưa đọc` = `Tin nhắn · 1` = 1 dòng
  `data-unread` = 1 chấm; ô Tài khoản `2 / 2 / 0` khớp số dòng của `b1` và `b2`; aside đọc lại đúng bốn số đó;
  tab Thông báo ghi "Chưa có thông báo" chứ không hiện `0`; 9 dòng `chưa tải`/`chưa dựng`/`app thật` đều tự ghi
  nhãn và có câu giải thích khi bấm.
- **Ba màn cùng ngữ pháp:** ở cả bốn khung, ba màn có cùng nhãn `Của tôi` in hoa 9,5 px, cùng họ serif cho tiêu
  đề (31/36/42/42 px theo khung, giống nhau giữa ba màn), tiêu đề tờ cùng họ serif; control nhỏ nhất đang hiện là
  **44 px**.
- **Liên kết cụm:** `../discover/index.html` và `../host/index.html` tồn tại trên đĩa; `../event/` và `../onboarding/`
  cũng vậy (kiểm bằng `existsSync` trên chính `href` trong màn). Bấm `Khám phá ↗` từ rail thì cụm Khám phá mở thật
  (`…/discover/index.html#b1`, tiêu đề "banbe prototype · Khám phá"), không rơi về app thật.
- `#b3` mở thẳng bước 3; `Làm lại` về `#b1` và xoá lựa chọn; bàn phím Tab/Enter/↑↓/Esc chạy.
- Ảnh bìa thật: DSCF6107, DSCF2023, DSCF7597, DSCF4254 trong `photos/`, không 404.
- **Chụp lại:** sau khi `b2` đổi sang trạng thái "chưa chọn lá thư", toàn bộ 16 khung được chụp lại **giữ nguyên
  tên tệp**, và overview được chụp lại ở đúng 1440×900 (bản trước là ảnh cắt phần tử 1392×745).

## Chưa kiểm

- **Chưa nhìn trên thiết bị thật** (iPhone/iPad) và chưa thử bàn phím ảo che ô soạn trong Safari thật.
- Chưa kiểm `prefers-reduced-motion` bằng mắt: ảnh chụp dùng `reducedMotion: reduce` và bản tĩnh vẫn đọc được,
  nhưng không có bản động để so.
- Chưa kiểm dark mode: cụm cố ý chỉ dựng nền giấy sáng (app có giao diện tối, bản dựng chưa có).
- Chưa có bản 320 px; dưới 360 px dải tuần 7 cột sẽ rất chật, chưa đo.
- Chưa chạy `impeccable critique`; mới tự soát bằng ảnh chụp 4 khung.
- Trạng thái 0 vé / 0 thông báo là lựa chọn của bộ dữ liệu, không phải số liệu production của tài khoản.
- Nội dung hai câu mỗi thread là mẫu; chưa lấy từ DB thật.

## Ghi chú kỹ thuật cho ngày sau

- **Bẫy capture**: `shared/capture-stage.mjs` chờ mọi `<img>` load xong. Ảnh `loading="lazy"` nằm trong tờ bị
  `display:none` (thread ở 390) **không bao giờ** phát sự kiện load, nên script treo vô hạn. Đã bỏ `loading="lazy"`
  khỏi mọi ảnh của cụm; cụm sau dùng ảnh trong pane ẩn thì đừng đặt lazy.
- **Bẫy back**: một nút Back chi tiết hiện ở 834+ là sai ngữ nghĩa; phân biệt bằng `data-back-kind` và ẩn bằng
  container query, đừng ẩn bằng JS theo `window.innerWidth` (sai ngay khi xem trong overview 4 iframe).
- **Bẫy khung**: `align-items: stretch` + `grid-template-rows: minmax(min-content, 1fr)` là cách để ô soạn tin
  dính đáy tờ ở 1194/1440 mà nội dung dài vẫn cuộn được.
- **Bẫy hai bước trùng ảnh**: nếu `b2` và `b3` cùng mở sẵn một thread thì ở 834+ hai bước ra **cùng một ảnh**
  (chỉ khác nút Back đã bị ẩn), tức là 16 khung mà thật ra chỉ có 3 trạng thái. Cách đúng: `b2` là master–detail
  **chưa chọn** (`state.inboxSelected = false`, tờ nói "Chọn một lá thư"), `b3` mới đặt lựa chọn. Đừng "sửa" bằng
  cách đổi thread mặc định — như thế `b2` vẫn là một trang chi tiết trá hình.

## Câu hỏi mở (không chặn bản nộp)

1. Tên màn: app web đang gọi là **"Hoạt động"**, iOS gọi là Inbox, bản này dùng **"Hộp thư"** và giữ "Hoạt động"
   làm nhãn nhỏ phía trên. Nếu owner chọn "Hộp thư" thì note 99/Route cần đổi một lần cho cả hai nền tảng.
2. Ở 834, aside bằng chứng đang nằm **dưới** tờ (không đủ chỗ cho cột thứ tư). Nếu owner muốn 834 cũng có 4 vùng
   thì mục lục phải xuống 260 px và cột đọc còn ~450 px.
