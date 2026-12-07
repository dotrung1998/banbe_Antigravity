# Tự grill · Ngày 7 — Nối liền

Ba vòng, không phải một. Vòng 2 chỉ hỏi những câu **phụ thuộc** câu trả lời vòng 1; vòng 3 hỏi
những câu mà nếu trả lời sai sẽ làm bản nộp **sai một cách âm thầm** (test vẫn xanh). Mỗi câu ghi:
căng thẳng · câu trả lời đã chọn · nếu chọn khác thì đổi gì.

## Vòng 1 — cái gì thật sự phải đi theo?

**1. "Back" ở đây là nút nào?**
Căng thẳng: có ba thứ cùng tên — Back của trình duyệt, nút Back trong app, và nút "Về <cụm>" của
stage. Nếu chỉ sửa một cái, người dùng gặp ba hành vi khác nhau.
Chọn: **cả ba cùng một đích**, nhưng khác tầng. Trong app, Back đi theo stack nội bộ (Reserve → Detail
→ origin); Back của trình duyệt đi theo history thật; nút trên caption stage là **lối thoát của
người review**, luôn về đúng cụm gốc và đúng bước.
Đổi gì: `continuity.js` thêm `rewriteAppBack()` cho `[data-head-back]`, `[data-v23-back]`,
`[data-nav-ctl]`; stage thêm nút "Về … · bN". Không thêm nút thứ tư.

**2. Có phải mọi link chéo cụm đều mang origin, hay chỉ 5 luồng chính?**
Căng thẳng: mang hết thì URL dài; chỉ 5 luồng thì các link phụ thành cửa một chiều.
Chọn: **mọi link cùng origin**, gắn tại lúc bấm (`decorate()`), không sửa từng `href` trong HTML.
Nhờ vậy link mới thêm sau này cũng không chết, và chỉ có một chỗ để sửa.
Đổi gì: `?from=<cụm>&fb=<bước>` xuất hiện trên cả link phụ; `from` được đọc lại để vẽ nút về.

**3. Khôi phục scroll: một con số cho cả cụm hay từng vùng?**
Căng thẳng: một con số đúng ở 390 nhưng sai ở 1440, vì map/list/detail là ba vùng cuộn khác nhau.
Chọn: **từng vùng**, khoá `bb:continuity:scroll:<cluster>` là một map `{vùng: scrollTop}`.
Đổi gì: `saveScroll()` ghi mọi `[data-scroll]`, `.bb-screen`, `.st-scroll`; `restoreScroll()` chạy
sau paint, không trước.

**4. Đích không có object thật thì làm gì?**
Căng thẳng: "vé → Của tôi" cần một hàng vé; fixture `me` **không có** booking. Bịa một hàng là phá
luật "không tạo màn giả"; không làm gì là link chết.
Chọn: **mở đúng ngày + đánh dấu hàng nếu có, còn không thì nói thật**. Dải ngữ cảnh ghi "vé này
không có trong fixture"; không thêm hàng giả.
Đổi gì: `injectMeTicket()` chỉ tô hàng `[data-id="bunchay"]` khi nó tồn tại; `continuity.md` ghi
đây là **hụt dữ liệu chấp nhận**, không phải bug.

**5. Ngày 7 có được đổi chữ không?**
Căng thẳng: continuity là chuyện điều hướng; đổi chữ có thể thành một đợt copy sweep không ai yêu cầu.
Chọn: **chỉ đổi khi hai từ đang gọi cùng một khái niệm**: "Chủ nhà" → "Host"; "Money & door" →
"Tiền & cửa"; "Quản lý sự kiện" (khi đang ở Host) → "Mở Hub của buổi này". Không đổi gì khác.
Đổi gì: 5 chỗ trong `event/index.html` + `event/screen.js`; bảng từ vựng trong `continuity.md`.

## Vòng 2 — cái gì phụ thuộc câu trả lời trên?

**6. Nút "Về <cụm>" nằm ở đâu?**
Căng thẳng: đặt trong app thì phải sửa layout 5 cụm và có thể che header; đặt ngoài app thì không
phải "sản phẩm".
Chọn: **trên caption stage**, cùng chỗ với tên cụm và số bước. Nó là chrome của bản review, không
phải UI của app. Trong app đã có Back riêng.
Đổi gì: `continuity.css` chỉ style `.cont-return`, không đụng `.bb-screen`.

**7. Ở Event, Back từ Reserve (b6) về đâu?**
Căng thẳng: origin (Khám phá) hay Detail (b4)? Nếu luôn origin, người dùng mất chỗ đang xem; nếu
luôn Detail, họ phải bấm Back hai lần mới thoát.
Chọn: **stack**: Reserve → Detail → origin. Back trong app là pop một tầng; chỉ tầng cuối mới rời cụm.
Đổi gì: `backTarget()` giữ nguyên; `originHref()` chỉ dùng cho tầng cuối và cho nút stage.

**8. Map → danh sách có giữ bộ lọc không?**
Căng thẳng: đây là nửa còn lại của `dis-next=keep`. Giữ thì URL phải mang `tab/type/area/query`;
không giữ thì Map thành ngõ cụt mềm.
Chọn: **giữ**, và chỉ Map→list. Browse → Home vẫn là "về nhà", không mang filter.
Đổi gì: `mapKeepHref()`; `data-open-map="keep"` trên nút list.

**9. Onboarding mang theo gu, hay mang cả availability/budget?**
Căng thẳng: #b4 hỏi availability, #b6 hỏi budget; nếu chỉ mang `types` thì hai câu kia như bị bỏ.
Chọn: **chỉ `types`**, vì Home chỉ có trục "gu" là thấy được; availability/budget không có control
tương ứng trong fixture discover. Mang một thứ không có đích là giả vờ.
Đổi gì: `?types=` chỉ chứa interest; `continuity.md` ghi hụt "availability/budget chưa có đích".

**10. "12 bước ngẫu nhiên" đo bằng gì?**
Căng thẳng: nếu cho phép gọi thẳng `#bN` thì bước nào cũng "đi được"; nếu chỉ link trong màn thì
nhiều state không có link chéo.
Chọn: **chỉ link thật**, 12 bước mỗi cụm, seed cố định. Khi một state không có link chéo, dùng
dock/thanh cụm — nhưng **ghi lại** là đã dùng fallback. Một state không có đường nào là fail.
Đổi gì: `walkCluster()` chỉ lấy `a[href]`, bỏ link `#`, bỏ `javascript:`; log từng bước.

## Vòng 3 — cái gì có thể làm test xanh mà bản nộp vẫn sai?

**11. Một link mở sheet (không đổi cụm) có được tính là một bước?**
Căng thẳng: về mặt DOM nó là `<a>`, nhưng người dùng không "sang cụm".
Chọn: **không**. Bước chỉ tính khi `clusterOf(url) !== cluster`. Link mở sheet bị bỏ qua, và nếu
không còn link nào khác thì fallback dock/thanh cụm.
Đổi gì: `walkCluster()` lọc theo cluster đích, không chỉ theo `href`.

**12. State không có link chéo nào thì sao?**
Căng thẳng: có thể coi là "không cần", nhưng như vậy 12 bước chỉ đi trong một cụm.
Chọn: **dock và thanh cụm là sàn**. Nếu cả hai đều không có, đó là fail. Hub (5 tab) là đường cuối.
Đổi gì: checker thử `#bb-screen a`, `.bb-dock-layer a`, rồi `.bb-clusters a`.

**13. Có thêm state nào cho ngày 7 không?**
Căng thẳng: dải ngữ cảnh, hàng vé, chip "vé" trông như state mới; thêm state sẽ phá 51 state và hash.
Chọn: **không**. Tất cả là **lớp phủ** (overlay) do `continuity.js` bơm vào state có sẵn. `#bN`
không đổi, `window.bbScreen.steps` không đổi.
Đổi gì: không sửa `screen.js` của me/host/onboarding; chỉ `discover` và `event` vì có logic đích.

**14. Cái gì chấp nhận là hụt, không sửa?**
Căng thẳng: nếu không liệt kê, người đọc tưởng mọi thứ đã sống.
Chọn: ba hụt: (a) fixture `me` không có vé/booking thật; (b) availability/budget của onboarding
không có đích trong discover; (c) nút "Về <cụm>" là chrome review, không phải UI app. Ghi rõ trong
`continuity.md`, không giấu.
Đổi gì: mục "Hụt chấp nhận" thay vì sửa bằng dữ liệu giả.

## Câu tôi vẫn muốn hỏi owner (không chặn bản nộp)

1. **"Vé → Của tôi" khi chưa có booking**: có muốn một state "vé đã huỷ / không tìm thấy" không?
   Tôi chọn không, vì nó là màn mới và làm loãng 51 state.
2. **Host có nhiều buổi**: dải ngữ cảnh hiện chỉ một `event`. Khi có 3 buổi, "Mở Hub" nên mở buổi
   gần nhất hay danh sách? Tôi chọn buổi đang xem (`?event=`), vì đó là ngữ cảnh đang có.

## Tự chấm sau 3 vòng

- **Điều hướng**: mọi link chéo đều mang origin; Back trong app là pop; nút stage là lối thoát. Ổn.
- **Ngữ cảnh**: gu, vé, event, thread, scroll đều có khoá riêng. Ổn.
- **Trung thực dữ liệu**: không thêm hàng vé giả; ba hụt được ghi. Ổn.
- **Còn yếu**: chưa có test tự động cho nhãn Back đổi theo origin (chỉ có test href); nếu cần, thêm
  một assert `[data-head-back-label]` trong checker.
