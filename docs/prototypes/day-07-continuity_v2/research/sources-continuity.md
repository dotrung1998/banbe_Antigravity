# Nguồn nghiên cứu · Ngày 7 — Nối liền

Đọc ngày **2026-12-06**. Mỗi cụm: **2 nguồn ngoài + 1 nguồn trong**. Câu hỏi lọc của ngày 7 không phải
"màn này đẹp không" mà "khi rời màn này, người dùng còn mang theo gì". Vì vậy nguồn ngoài được chọn
theo **chuyển cảnh / quay lại / giữ ngữ cảnh**, không theo bố cục tĩnh.

## onboarding — Welcome · 3 câu · reveal · consent · Login

| Nguồn | URL | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- |
| Apple HIG — Onboarding | https://developer.apple.com/design/human-interface-guidelines/onboarding | Onboarding là cho **lần đầu**; phải bỏ qua được; đừng hỏi lại thứ đã có, đừng kéo dài thành tour | 9 state, nút "Bỏ qua" ở #b1, reveal #b5 là điểm rẽ | Tour nhiều màn sau khi đã trả lời |
| NN/g — Onboarding tutorials vs. contextual help | https://www.nngroup.com/articles/onboarding-tutorials | Hướng dẫn phải **dismiss được và tìm lại được**; dạy đúng lúc tốt hơn dạy trước | Ba câu hỏi ngắn, mỗi câu một màn; không nhồi giải thích | Màn "xem lại onboarding" sau khi hoàn tất |
| Trong nhà — `day-06-devices/onboarding/notes.md` | — | 9 state đã chốt; reveal ở #b5, consent #b7, login #b9 | Nguyên 9 state và hash `#bN` | Đích cũ `#b1` không mang gu |

**Điều chỉ học được từ ngày 7:** câu trả lời ở #b3 không được chết ở #b4. Đích của reveal phải là
`discover/index.html?foryou=1#b1`, và `discover` phải đọc `?types=` để dựng đúng hàng For You.

## discover — Home · Browse/Search · Map

| Nguồn | URL | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- |
| Airbnb | https://www.airbnb.com/ | Map và list là **hai view của cùng một tập kết quả**; đổi view không làm mất bộ lọc | Map→list giữ `tab/type/area/query`; Home↔Map cùng tập | Đồng bộ camera map (không cần cho prototype) |
| MDN — `History.scrollRestoration` | https://developer.mozilla.org/en-US/docs/Web/API/History/scrollRestoration | Trình duyệt chỉ tự khôi phục scroll khi đó là **history navigation**; vùng cuộn tự viết thì phải tự khôi phục (`auto`/`manual`) | Tự lưu `scrollTop` theo **từng vùng cuộn**, không theo trang | Dựa vào `history.scrollRestoration` |
| Trong nhà — `day-06-devices/discover/notes.md` | — | 7 state; `?map=all` là state map; card `bunchay` là object thật duy nhất | 7 state, `?map=all`, card `data-ev="bunchay"` | Nút "Xem map" luôn mở map trống |

**Điều chỉ học được từ ngày 7:** bộ lọc là **ngữ cảnh**, không phải state riêng. Nếu Map→Home làm rơi
`type`, người dùng phải nhớ lại mình vừa lọc gì — đúng thứ MDN/Airbnb đều tránh.

## event — Event Detail · Reserve/Hold · Ticket + QR

| Nguồn | URL | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- |
| Android — Principles of navigation | https://developer.android.com/guide/navigation/navigation-principles | Back **pop stack** trả về nơi vừa đi qua; deep link dựng một stack tổng hợp; Up khác Back | `originHref()` + `fb` = stack một tầng; Back về đúng cụm và scroll | Stack tổng hợp nhiều tầng (quá mức cho prototype) |
| Apple HIG — Navigation and search | https://developer.apple.com/design/human-interface-guidelines/navigation-and-search | Nút Back phải **gọi tên nơi quay về**, không chỉ là mũi tên | `BB_ORIGIN_LABEL`: "Của tôi" / "Host" / "Khám phá" thay cho nhãn cứng | Breadcrumb toàn cục trên mọi màn |
| Trong nhà — `day-06-devices/event/notes.md` | — | 17 state; `data-head-back` chỉ về discover, HUB/MANAGE là link chết | 17 state, QR, tiền & cửa | Back luôn về "Khám phá" |

**Điều chỉ học được từ ngày 7:** một sự kiện có thể được mở từ **ba** nơi (Khám phá, Của tôi, Host).
Back phải là câu trả lời cho "tôi vừa ở đâu", không phải "trang chủ ở đâu".

## me — Schedule · Inbox/Chat · Account

| Nguồn | URL | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- |
| Notion Calendar | https://www.notion.com/product/calendar | Master–detail: lưới giữ nguyên, panel đổi theo object; không mất ngày đang xem | `state.day=TODAY`; hàng `.me-ev-main[data-id]` | Panel thứ hai trên 1440 (chưa cần) |
| NN/g — Recognition and recall | https://www.nngroup.com/articles/recognition-and-recall | Đừng bắt người dùng **tìm lại** object; giữ nó trong tầm nhìn | `?ticket=` mở đúng ngày + đánh dấu đúng hàng | Toast "đã mở vé" (che mất hàng) |
| Trong nhà — `day-06-devices/me/notes.md` | — | 9 state; lịch có dữ liệu ở #b2; inbox #b4, thread #b5; `scrollMemo` đã có | 9 state, `scrollMemo`, sheet sự kiện | Mở Của tôi rồi để người dùng tự cuộn tìm |

**Điều chỉ học được từ ngày 7:** "vé → Của tôi" không phải "mở tab Của tôi"; nó là **cùng một vé**
(`me-ticket=same-object`). Nếu fixture `me` không có booking, phải nói đúng là không có, không bịa.

## host — Create · Hub · Money & door · Admin

| Nguồn | URL | Học gì | Giữ | Bỏ |
| --- | --- | --- | --- | --- |
| Linear — Projects | https://linear.app/ | Hub là **theo từng project**, mở đúng project và nhớ mục đang xem | `?event=bunchay#b6` / `#b8`; dải ngữ cảnh có hai đích | Project switcher (chưa có nhiều project) |
| Stripe Dashboard | https://dashboard.stripe.com/ | Deep link mở đúng **object + trạng thái**; tiền giữ đơn vị, không làm tròn mất nghĩa | `#b8` là Tiền & cửa của đúng `bunchay`; `#b6` là check-in | Bộ lọc toàn dashboard |
| Trong nhà — `day-06-devices/host/notes.md` | — | 9 state vòng đời; Hub #b2, Money #b8; `event` param đã có cho dải ngữ cảnh | 9 state, roleband, `?event=` | Menu sự kiện trỏ `#b1` (Hub trống) |

**Điều chỉ học được từ ngày 7:** "Sự kiện → Host" phải là **bàn giao có ngữ cảnh**
(`host-handoff=contextual`), không phải "mở Host rồi tự tìm buổi". Dải ngữ cảnh là thứ giữ tên buổi
khi người dùng đã sang một cụm khác.

## Nguồn đã đọc nhưng không dùng

- **Browser `history.scrollRestoration = 'manual'`**: chỉ áp cho document, trong khi app cuộn trong
  `.bb-screen` và từng `.st-scroll`; dùng nó sẽ không khôi phục đúng vùng. Giữ cách tự lưu.
- **Breadcrumb đầy đủ**: NN/g nói breadcrumb là **cấu trúc**, không phải lịch sử phiên; app này
  không có cây phân cấp, nên chỉ cần một nút "Về <cụm> · bN" trên caption stage.
