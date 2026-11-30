# Ngày 4 · Nhịp chuyển động

**Baseline:** V3 của ngày 3. Cụm Event là bản **copy nguyên** `day-03-states_V3/event/`; lớp nhịp nằm trong `event/motion.css`, không dựng lại màn.
**Phạm vi tài liệu này:** cụm Event (17 state). Các cụm khác thêm mục của mình khi chốt.

`rig/` (Remotion) dùng cho **Onboarding** — nơi cần chốt một đoạn phim trước khi viết CSS. Event không phải một đoạn phim: nó là máy trạng thái trong DOM, nên nhịp được chốt bằng **token CSS + đo computed style trong Chromium**, không render MP4. Lý do: đo trực tiếp thứ người dùng thấy (animation/transition đang chạy), không đo một bản dựng song song có thể lệch.

## Bảng thời gian · Event

| Nhịp | Token | Giá trị | Đo trên | Vì sao |
| --- | --- | --- | --- | --- |
| Vào màn · hero | `--m-in` | **380 ms** | `.v23-hero-img` | Nằm trong ngân sách 0–400 ms. Hero là không khí, không phải cửa: clip 5% dưới chân ảnh, không scale 1.07 như archive 1400 ms. |
| Vào màn · bar/CTA | `--m-cta` | **160 ms** | `.v23-bar[data-wide="false"]` | CTA là việc chính. 160 ms < 380 ms hero; bar dịch 10 px, **opacity luôn 1**, nên bấm được ngay từ khung đầu. |
| Vào màn · tiêu đề | — | **300 ms + 40 ms delay** | `.v23-ttl` | Chữ đọc được trong lúc dịch 14 px; không fade từ 0. |
| Vào màn · stub | — | **280 ms** | `.v23-stub` | Tờ giấy settle sau bar, trước hero; opacity 1, dịch 14 px. |
| Chuyển màn | `--m-view` | **320 ms** | `.flow-scroll`, `.ticket-scroll` | Trong khoảng 300–500 ms. Chỉ nội dung cuộn vào; thanh CTA đáy của Reserve là sibling, không fade. |
| Phản hồi bấm | `--m-press` | **110 ms** | transform của CTA/chip/nút | Dưới 150 ms. Không đổi layout; `scale(0.98)` trên phần tử đang bấm. Transition màu dài nhất 120 ms. |
| QR reveal | `--m-qr` | **180 ms** | `.qrsheet-card` | Card hiện từ opacity 1, dịch 8 px; nút đóng được focus ngay khi mở. Scrim 140 ms. Không có màn chặn. |
| Đổi sắc thái state | — | **180 ms** | `.statusstrip`, `.stamp` | Chỉ màu/nền; không animate số. |
| Ghi chú state | `--m-state` | **220 ms** | `.v23-note`, ô QR | Note hiện từ opacity 0.78; QR đổi ô từ 0.65. Không che nội dung. |
| State tiền 14–17 | — | **0 ms** | `.bankflow` | Kết quả tiền là dữ kiện để đọc, không phải hiệu ứng. Không đếm số, không trượt sheet, không fade hàng. |
| Reduce Motion | — | **0 ms** | toàn `.ev-screen` | Tắt animation/transition/translate/clip; mọi thứ ở trạng thái cuối, opacity 1. |

## Đo thực tế (Chromium headless, 2026-11-30)

- 390 và 834: CTA settle **160 ms**; hero **380 ms** → CTA xong trước hero **220 ms**.
- 1194 và 1440: bar nằm trong stub, stub **280 ms**; hero **380 ms** → CTA xong trước hero **100 ms**. CTA vẫn opacity 1 từ khung đầu.
- Tiêu đề: 300 ms + 40 ms delay = **340 ms**; stub **280 ms**; tất cả trong 400 ms.
- Chuyển màn **320 ms**; phản hồi bấm transform **110 ms**, transition màu max **120 ms**.
- QR: handler mở sheet **2,9 ms**, `document.activeElement` là nút đóng, `data-pay-qr-art` có SVG, card animation `evSheetIn` **0.18 s**.
- State 14–17: `animation-name` của `.bankflow`, `.bank-main`, `.bank-rows`, hàng và nút đều `none`.
- Reduce Motion: `animation-name` của hero/stub/bar/title = `none`; `.v23-sec` opacity 1, transform none; CTA opacity 1; QR card opacity 1, vẫn focus nút đóng.
- Parallax: `scrollTop 260` → `matrix(1.03, 0, 0, 1.03, 0, 24)`; `scrollWidth - innerWidth = 0`. Tắt hoàn toàn khi Reduce Motion.

## Vì sao thứ tự này

1. **CTA trước hero.** Nếu hero chạy 700–1400 ms và CTA cũng chờ, người dùng phải đợi một hiệu ứng để mua vé. Ở đây bar xong 160/280 ms, hero 380 ms; CTA không bao giờ bị opacity 0.
2. **Không fade nội dung quan trọng.** Hero, tiêu đề, stub, bar đều bắt đầu ở opacity 1 (chỉ dịch/clip). Không có chữ nào “hiện dần” rồi mới đọc được.
3. **Chuyển màn chỉ ở vùng cuộn.** Form Reserve và tờ vé trượt nhẹ 8 px/320 ms; CTA đáy đứng yên. Người dùng không mất nút vì đang xem animation.
4. **QR không chặn.** Sheet là lớp phủ, mở ngay; QR và nút đóng có mặt từ khung đầu. 180 ms chỉ là nhịp thị giác, không phải thời gian chờ.
5. **Tiền không diễn.** 14–17 là bốn kết quả của cùng một bank sheet; số tiền, thiếu/thừa, hoàn tiền phải đọc được ngay. Không có count-up, không có stagger hàng.
6. **Reduce Motion vẫn đủ.** Bản tĩnh không phải bản “kém”: hero vẫn có ảnh, stub vẫn đủ ngày/giá/chỗ, bar vẫn có CTA, QR vẫn mở. Chỉ bỏ chuyển động.

## Liên hệ với nguồn

- Archive `homescreen-event-detail-motion-v2-3.html` dùng `heroIn` 1400 ms, scale 1.07 và `dbar` 460 ms. Giữ **ý** hero settle + paper bar; bỏ thời lượng vì nó biến màn thành phim và đẩy CTA ra sau.
- Archive `banbe_ticket_A_whatsnext_v2.html` dùng sheet 380 ms và QR lock blur. Giữ **ý** QR có trạng thái khoá; rút sheet còn 180 ms và không blur nội dung đang đọc.
- Eventbrite (huỷ/hoàn) và Luma (visibility) không dạy nhịp; chúng quyết định **thứ tự thông tin**: trạng thái huỷ/hoàn và điều kiện invite phải đứng trước CTA, không bị animation che.

## Đã/chưa kiểm

Đã đo bằng Playwright Chromium ở 390×844, 834×1194, 1194×834, 1440×900, cả `no-preference` lẫn `reduce`. Chưa đo trên Safari/iOS thật, chưa đo refresh rate/GPU thấp, chưa test Reduce Motion của hệ điều hành thật (chỉ emulate trong Chromium).


## Bảng thời gian · Onboarding

Nguồn: `onboarding/screen.css` khối “Ngày 4 · nhịp”; đo bằng `check-states.mjs` (797 pass). Cụm 1/5 giữ nguyên 9 state V3, chỉ thêm nhịp.

| Nhịp | Token | Giá trị | Đo trên | Vì sao |
| --- | --- | --- | --- | --- |
| Vào màn | `--m-enter` | **320 ms** | `.app-paper`, `.w-collage` | Trong 0–400 ms; tờ lên 10 px, không giữ nội dung ở opacity 0. |
| Phản hồi bấm | `--m-press` | **90 ms** | `:active` của nút/ô/switch | Dưới 150 ms; scale .985 + 1 px, `offsetHeight` không đổi; màu ô 120 ms. |
| Chuyển bước | `--m-step` | **360 ms** | `.ob.is-entering` | Trong 300–500 ms; màn mới trượt 14 px từ opacity .35, màn cũ biến ngay. |
| Reveal · Dành cho bạn | `--m-reveal` | **760 ms** | `.ob[data-step="5"].is-current` | Owner chọn cinematic 600–900 ms; tiêu đề 0–320, lead 140–560, 6 hàng so le 50 ms, hàng cuối 760. Không phải nhịp chuyển bước. |
| Reduce Motion | — | **0 ms** | toàn `.bb-screen` | `animation: none`, delay 0, transition none; 4 ảnh `frames/onboarding-reduce-05-*.png`, CTA vẫn thấy. |

Rig: `OnboardingRhythm` 720×960 · 30fps · 378 frame (12,6 s) từ 9 ảnh 390×844 thật; MP4 `frames/onboarding-rhythm.mp4`, 4 still `frames/onboarding-rig-01..04-*.png`. Ở 30fps, 320/90/360/760 ms làm tròn thành 10/3/11/23 frame; CSS vẫn chạy đúng ms. Chi tiết: `onboarding/notes.md` mục 1 và 5.
