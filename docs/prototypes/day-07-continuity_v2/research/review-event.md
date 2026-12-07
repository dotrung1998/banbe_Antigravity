# Review: cluster `event` (day-07, #b1..#b17)

**Verdict**
- Clarity 8/10: title, date, venue, price and the CTA are all visible in the first 5 seconds at 390. The money flow is the clearest part ("banbe không giữ tiền", pay direct to host).
- Premium 7/10: serif titles, the ticket stub with its perforation and the paper tones are good. It loses points to dev chrome inside the phone, mascot collisions, and a 1440 layout that is a stretched phone.
- Method: Playwright screenshots of all 17 states in the 390 frame (the stage scales it to about 276 px wide, so small-text findings are partly an artifact) and about 6 states at 1440. Not exercised: the CTA click-through and the 44 px tap targets (taken from the notes, not measured).

## P0

1. **#b1, #b5, #b6, #b7, #b9, #b10, #b11 · 390 and 1440: the "Vai · Thành viên · Bảng quyền" band is a dev tool pinned above the hero.**
   - Problem: it is a permanent strip with a sentence and a "Bảng quyền" button. On 1440 the large "Quyền của Thành viên" panel (Giữ chỗ / Vé của bạn / Dữ liệu người khác) sits above the fold, under the hero.
   - Why: a real user never sees "Vai". It pushes the hero down and makes the first impression "admin tool", not "event".
   - Fix: in `event/roles.css`, hide `.rolepanel` and the role band outside prototype mode (for example `body:not([data-proto]) [data-roleband]`). Keep a role chip only for host/team, as a small pill on the hero. Move "Bảng quyền" into the ⋯ menu.

2. **#b2 · 390: the nón lá mascot covers the primary CTA.**
   - Problem: the mascot sits on top of the "Giữ 1 chỗ" label, in the bottom-right corner of the sticky bar.
   - Why: it hides the one button that matters and looks like a bug.
   - Fix: shared `nonla.css` should raise the mascot above the sticky bar (`bottom: calc(var(--bar-h) + 8px)`) and hide it while `.ev-step.flow` is active. In `screen.css`, give `.v23-bar` and the flow footer a z-index above `.nonla` plus `pointer-events:none` on the mascot over the button.

3. **#b1, #b9, #b11 · 390: "Cần biết" and the first content are covered by the sticky bar and the mascot.**
   - Problem: below the stub, the first section is an empty strip with only a heading, with the mascot peeking from the bar. The content starts under the bar.
   - Why: with the bar always docked, half a screen of the primary view shows no useful content. The page feels empty and the mascot peeks out as a stray, half-cut asset.
   - Fix: add `padding-bottom` equal to the bar height to `.v23-body`. Pull the first "Cần biết" row (Tuổi / Đồ uống) up under the stub. Show the mascot only on the empty, error and success states.

4. **#b3 · 390: the payment screen stacks four competing blocks before the money step is explained.**
   - Problem: a hold timer, the amount, "Mở app ngân hàng", "Hiện mã QR", a 3-step card ("Lần đầu trả trên banbe") and "Chuyển tay nếu cần" all share the screen. The mascot sits at the bottom-right.
   - Why: this is the trust moment. The timer is the strongest thing on screen, the reassurance ("banbe không giữ tiền") is small grey text, and "Hiện mã QR" is a text link with a weak tap area.
   - Fix: lead with a recipient line (avatar plus "Nhà Chung · VCB ···· 4821"), then the amount, then the CTA. Make "Hiện mã QR" a secondary 44 px button (`.pay-qr` in `screen.css`). Collapse the 3-step card for returning payers. Add "banbe không giữ tiền" as a badge under the CTA.

## P1

5. **#b1 and all stubs · 390: the sticky ticket picker has misaligned labels.**
   - Problem: "4+ vé" sits lower than "1 vé / 2 vé / 3 vé".
   - Fix: `.v23-chip.is-more .c-s` and `.c-l` need the same `line-height` and `align-items:center` as the other chips (`screen.css`).

6. **#b1, #b5, #b9 · 390: three calendar actions in the stub compete.**
   - Problem: "Lưu ngày", "banbe" and "Lịch điện thoại" sit in a row. "banbe" is the only one with no verb. "Lưu ngày" reads like a label, not a button.
   - Why: concept drift. "Lưu" is also used for saving the event (the ♥ in the nav).
   - Fix: reword to "Thêm vào lịch banbe" / "Thêm vào lịch điện thoại", and put them in a single "Thêm vào lịch" menu if there is no room. Keep "Lưu" for the ♥ only.

7. **#b8 · 390: the expired state looks less alarming than it is.**
   - Problem: "Hết hạn giữ chỗ" with a 00:00 timer sits above a full ticket (the card still shows the date, name and price) with a striped QR placeholder. The CTA is "Giữ lại chỗ" at the bottom of the scroll.
   - Fix: grey out the ticket card (`opacity:.6`, no `box-shadow`) and dock "Giữ lại chỗ" in the sticky footer. Add "Không mất tiền nếu bạn chưa chuyển." under the title.

8. **#b4, #b8, #b12, #b13 · 390: the ticket pager shows a disabled "1/1" pager with two grey chevrons.**
   - Problem: it is shown even with one ticket. The two chevron boxes are low contrast.
   - Fix: hide `.ticket-pager` when `count === 1`.

9. **#b4 · 390: the QR block is the weakest part of the best-looking state.**
   - Problem: the QR is about 90 px wide inside a frame, with a sample watermark (`MẪU`) over it. The right column lists "Mã vé / Host / Xác nhận". Gate staff would want the QR large, and the code is not copyable.
   - Fix: make the QR at least 60% of the card width, centred, with the code underneath as a copy chip. Move "Host" and "Xác nhận" below. Keep the "MẪU" mark as is.

10. **#b14, #b15, #b16, #b17 · 390: the bank states have no path back to the event or the ticket above the fold.**
    - Problem: #b14 is good (clear title, two CTAs). #b16 ("Tiền về sau khi hết giờ giữ") pushes the main action under a long refund card; the CTA is cut at the bottom edge.
    - Fix: put the primary CTA of every bank state in a sticky footer (same `.v23-bar` pattern). Shorten the refund card to the destination line and one status line.

11. **#b1 · 1440: the stub floats right over the hero and the left column is an empty photo.**
    - Problem: a 660 px-tall hero with the title at the bottom-left, the stub overlapping at the right, and the mobile column layout under it. The first screen shows no description.
    - Fix: cap hero height at 420 px at ≥1194 (`.v23-hero-img` in `screen.css`). Put the stub and the reserve bar in a sticky right column (`position:sticky; top:96px`). Use the left column for "Cần biết" and the description so the page shows content on load.

12. **#b5, #b6, #b7 · 390: a long "Giữ chỗ" panel sits above the fold on 1440, hiding the reason the state differs.**
    - Problem: #b5 says "Hết vé" in a pill, but the role panel still reads "Bạn giữ chỗ, vé thuộc về bạn". Contradictory copy for a sold-out, cancelled or ended event.
    - Fix: drive the panel copy from `state`, or drop the panel for non-live states (same fix as finding 1).

13. **#b6, #b12 · 390: refund copy uses two phrasings for the same money.**
    - Problem: "hoàn tiền theo chính sách của chủ nhà", "Host huỷ nên hoàn 100%", "Nhà Chung chuyển hoàn cho bạn", "chủ nhà", "Host" are all used for the same person.
    - Why: one word per concept is the day-7 goal.
    - Fix: pick "Host" for the role and "Nhà Chung" for the name. Replace "chủ nhà" in `screen.js` copy strings and `index.html`. Use "Hoàn tiền" (not "hoàn trả") everywhere.

## P2

14. **#b1 · 390: "Hôm nay · còn 6 giờ 30 phút" contradicts the "ended" states.** It is static in the fixture, so every state shows the same time. Fix: derive from the state (`#b7`, `#b13` should say "Đã kết thúc").

15. **#b1 · 390: "Từ 16 tuổi" and "Supper club" pills read the same weight.** Fix: make the age pill an outlined chip at 80% opacity, or move it into "Cần biết" (`.v23-pill.age`).

16. **#b2 · 390: the form shows prefilled name and email as plain inputs.** "Tài khoản của bạn · Đổi trong Tài khoản" is in the alert colour but is not an error. Fix: use ink-muted for it and make "Đổi trong Tài khoản" a real link to the Me cluster (`../me/index.html#b4`).

17. **#b2 · 390: the event thumbnail row truncates the address ("Quận 10 · ...").** Fix: show date and time only on this row and put the address in the 2-line detail, or allow 2 lines.

18. **#b1 · 390: nav-bar tabs ("Tổng quan / Bao gồm / Host / Ảnh / Bảo vệ") and the ♥ ⤴ ⋯ icons look close at small width.** Check that the tabs are at least 44 px tall and the icons have 44 px targets (stated in the notes but not measured here).

19. **#b3, #b4, #b8 · 390: the "Bước x/4" progress bar uses the same pill colour as the disabled chevrons.** The completed steps are clay, the current step is ink. Fix: use ink for completed, clay only for the current step, so progress reads at a glance.

20. **#b9 · 390: the guest CTA "Đăng nhập để giữ chỗ" is good, but the band says "Tên khách, doanh thu và tài khoản nhận tiền bị ẩn".** That is host-facing vocabulary the guest does not need. Fix: replace with "Đăng nhập để giữ chỗ trong 30 giây."

21. **#b11 · 390: the host view's CTAs "Tiền & cửa" and "Mở Hub của buổi này" use mixed language.** Fix: "Tiền & cửa" and "Mở bàn làm việc" or keep "Hub" everywhere (note 76 uses "Hub").

22. **All states · 390: the back control changes its label (Khám phá on detail, Sự kiện on flow, icon only on tickets).** Fix: one rule. The label is always the previous screen's name. Set `[data-head-back-label]` from the continuity history (`shared/continuity.js`).

23. **#b4 · 390: the host link "Nhắn Nhà Chung →" is the only cross-cluster exit from the ticket.** There is no "Xem trong Lịch" link to Me/Schedule. Fix: add "Xem trong Lịch của tôi" under the ready banner, linking to `../me/index.html#b4` with the continuity back-stack.

24. **#b1 · 390: the stub's "Chỉ đường" button is small (about 28 px high at 390).** Fix: raise it to 44 px with `::after` inset (same trick as the save-the-date chip).

25. **1440 · all states: the mascot sits at the bottom-right corner on every page with the "?" badge, overlapping the right column's last CTA on #b3.** Fix: anchor it to the phone or content column, not the viewport.
