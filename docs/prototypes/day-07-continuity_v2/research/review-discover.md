# Review · cụm discover (day-07, #b1..#b7)

Verdict (blunt):
- Clarity 6/10: the Home feed is understandable, but a first-timer meets a header, a role band, a search box, tabs and a guest banner before the first event, and the first card is cut by the dock.
- Premium 6.5/10: photo cards, lineart empties and the type scale are good. Dev chrome inside the phone, a literal "#b1" in copy, the cancelled event in the main feed and a map with 0 pins make it feel like a prototype.
- 1440 is intentional on Home and Map, but the host feed stretches (P1-7). The stage chrome on a real 390 viewport is not responsive (P1-6).

Method: Playwright, `.bb-device` at 390x844 (size button 390) and 1440x900, all 7 states plus scrolled shots; clicks on map, card, search. Screenshots are in `/private/tmp/claude-501/s/159719774545/scratchpad/discover/` (p1..p7*.png, s*_1440*.png). Source was not edited. Line numbers are for `day-07-continuity/discover/screen.js` / `screen.css` unless noted.

## P0

1. **#b7, 390 and 1440. A literal "#b1" in the host card copy.** The link reads "Quản lý buổi của bạn #b1 ->". Why: a debug hash leaks into user-facing text. Line 1154 already has the right text without it. Fix: delete `#b1` from the label at screen.js:534 (`<a class="host-link" ...>`).

2. **#b1/#b6/#b7/#b5, 390. Role/permission chrome inside the phone.** The "Vai · Khách / chi xem; giu cho can tai khoan / Bang quyen" band (`.roleband.rb-band`, screen.js:575) takes about 60 px of the top, above search, on every state. On #b5 the first map chip is "Thanh vien luu duoc" (screen.js:232, `map:'lưu được'`), a role label shown as if it were a filter. Why: a real user has no "role"; it pushes the first event below the fold and is the first thing they read. Fix: render the band only under the stage's role switch, not in `.sh-top`. Drop the role chip from the map chip row (the `map` field) and keep only filters (Cả tuần, area).

3. **#b1, 390. First 5 seconds: no event is fully visible.** The order is logo/area/map/settings, role band, search, 3 tabs, a 3-line guest banner ("Ban dang xem voi tu cach khach..."), the date, and only then the hero card, whose title ("Chợ Phiên Sân / Thượng") is cut by the scroll frame above the dock at y~725. Why: no hook and no sense of "what is on tonight". Fix: move the guest banner below the hero rail or collapse it to a one-line row (screen.js:~806-830, `.gn-link`). Cut the role band (P0-2). Aim for the hero card fully visible at 844 px.

4. **#b1, 390 and 1440. The cancelled event "Ban Dai No4" (struck-through 1.200.000d, red "Đã huỷ") and the sold-out "Fanci" (HẾT placeholder) sit in the main "Gần bạn" feed between live events.** Why: discovery should not show dead ends, and the grey hatched thumbnails break the photo rhythm. Fix: filter `statusOf(ev) === 'cancelled'` out of the Home list (screen.js:~842 list build, `statusOf` at :184). Keep sold-out events but sort them last, with a real photo desaturated, not the hatch placeholder.

5. **#b5, 390 and 1440. Map with 0 pins, a washed-out basemap and a state with nothing to do.** The page says "Khong co buoi nao o Go Vap" and has no pin, no hint of where events are, and the basemap is faded to near-white so the river is the only structure. Why: the state is honest but the map looks empty and broken, and the sheet is a dead end ("Bo loc khu vuc" and "Ve bang tin"). Fix: when an area has 0 events, auto-fit to the nearest area with events and draw its pins dimmed, with the sheet CTA "Xem 4 buổi ở Quận 1" (map pins in screen.js near :1016 `Gần nhất`; basemap opacity in screen.css `.map` rules). Keep the chips.

## P1

6. **Stage chrome at a real 390 viewport (hub or a phone).** The phone is scaled to 0.49 (192 px wide) and the page shows unstyled default-border state buttons ("1 · Home", "2 · Tối nay trống"...) taking the top half. Why: a reviewer on a phone judges the chrome, not the app. Fix: `../shared/stage.css`: under 600 px viewport scale the device to full width, collapse `.bb-states` into a horizontal scroll row with the same pill style as `.bb-sizes`.

7. **#b7 and #b1, 1440. Rows stretch to two columns with the price pinned to the far edge of a ~600 px row** (title at x~254, "380.000d" at x~620, 400 px away, "Miễn phí" at x~1290). Why: eye travel and misaligned prices. Fix: at >=1100 px make `.nearest-list` rows `max-width: 420px` or switch to a 3-up card grid like the hero rail. Place price directly under the title in the same column.

8. **#b3, #b5, 390. Count mismatch.** The heading says "Gò Vấp chưa có buổi nào" while the chips read "Tất cả 9, Supper club 2, Nhạc 2...", and the header pill shows "0 buoi tuan nay". Why: contradictory numbers. Fix: compute chip counts from the area scope (0), or hide the chip row on an empty area and show "9 buổi ở nơi khác".

9. **#b1/#b6, 390. Three date formats on one screen:** "Thứ Bảy, 28 tháng 11", the pill "Hôm nay · 16:00", and the list header "Hôm nay T7 28.11 / Mai CN 29.11 / T2 30.11". Why: "one word per concept" is the day-7 rule. Fix: use one pattern: "Hôm nay · T7 28/11" for headers (`dayName`/`dayShort`, screen.js:120-135), and drop the "Thứ Bảy, 28 tháng 11" line above the rail.

10. **#b6, 390. "Đã lưu" is not a saved list.** The state is the For You feed plus a one-line "Đã lưu 2 buổi · mở trong Lịch của bạn". Why: a first-time user tapping the heart expects to see what they saved; the arrow sends them to another tab. Fix: show the 2 saved events as the first section ("Đã lưu · 2") with their hearts filled, then For You. Back from the Lịch tab must return to this scroll position.

11. **#b1, 390. Mascot (nón lá) sits on top of the content bottom-right** (`.nl-companion`, shared/nonla.css:28), overlapping the heart and price column ("Miễn phí" row on #b5 sheet, #b4 heart) and the map zoom/fullscreen button at 1440 (#b5). The "?" badge is about 12 px. Why: it covers actionable controls and the badge is too small to tap. Fix: dock it above the dock on the left or inside the dock's centre gap, set `bottom: calc(var(--dock-h) + 16px)` and `right: 12px` and hide it on #b5 map; badge >= 44 px hit area via padding.

12. **#b1/#b4/#b5, 390. Content is clipped in the middle of text by a hard edge above the dock** (title "Chợ Phiên Sân" on #b1, the row "Quận 1 · còn chỗ / Miễn phí" overlap at y~725 on #b5, the "Bữa Chay Sân Gạch" row on #b4). Why: reads as a layout bug. Fix: replace the hard cut with a 24 px fade mask on `.sh-frame` bottom (`mask-image: linear-gradient(#000 calc(100% - 24px), transparent)`), and add bottom padding = dock height to `.sh-main`.

13. **#b2, 390. "Xem cuối tuần ở Thảo Điền (1)" and "Xem mọi khu vực tối nay (1)"** use "(1)" counts that read like a code, and the empty-state lineart is the same size as in #b3/#b4 though only #b2 has a moon. Why: the label is not natural Vietnamese. Fix: "Xem 1 buổi cuối tuần ở Thảo Điền" / "Xem 1 buổi tối nay ở nơi khác" (screen.js, the `Xem cuối tuần ở` template).

14. **#b4, 390. Search "jazz" with 0 results.** The primary CTA is "Xem cả 9 buổi" (a reset, not a recovery), and the "Thử một loại" chips at the bottom are the useful part but sit below the fold. Why: a dead end with one useful exit hidden. Fix: put "Thử một loại" chips directly under the message, make "Xoá từ khoá" the primary, and show up to 3 near matches (type = nhạc).

15. **#b1/#b6/#b7, 390. Tabs change between roles:** guest "Tối nay / Cuối tuần / Tất cả", member "Dành cho bạn / Tối nay / Cuối tuần", host "Dành cho bạn / Tối nay / Cuối tuần". "Tất cả" vs "Dành cho bạn" are different concepts and "Gần bạn" is used as a heading but the list is sorted by time, not distance. Why: "Gần bạn · Tất cả" says nearby but shows by date. Fix: heading "Sắp diễn ra" for time-sorted lists (screen.js:842), keep "Gần bạn" only when sorted by distance.

16. **#b7, 390. Host card text.** "Bạn tổ chức · Nhà Chung / 7 buổi đang mở trong tuần này · 2 buổi hôm nay" and every row/card repeats "Bạn tổ chức" in the place of the area. Why: the repeated label removes the area info the row needs and "Bạn tổ chức" under a heart-less row is noise. Fix: show the area, and mark own events with a small "Của bạn" badge on the thumbnail.

17. **#b1, 390. Header controls.** The area pill truncates to "0 buổi t..." on #b5 and the "Tất cả / Mọi nơi" condensed pill is a two-line control with a 10 px second line. The icon buttons are 44 (good), but the pill's second line is about 11 px. Why: truncation and tiny text. Fix: `.sh-area` min text 12 px, truncate the label not the count ("Gò Vấp · 0 buổi").

## P2

18. **#b1, 390. Hero card text over photo.** Title is 2 lines at about 24 px on a mid-grey photo; "Miễn phí / Còn chỗ" 14 px white on a light region (the second card's watermelon crates) falls below 4.5:1. Fix: raise the bottom scrim in `.hero-card::after` to 0.75 black at the base and add `text-shadow: 0 1px 8px rgba(0,0,0,.4)`.

19. **#b1/#b6, 390. Radii and shadows are inconsistent:** hero cards ~28 px, thumbnails ~14 px, type tiles ~16 px, search 24 px, chips full pill, guest banner square (no card). Fix: use three radii (28 cards, 16 tiles/thumbs, pill) in `shared/v2.css`; wrap the guest banner in the same card style or drop it to a thin line.

20. **#b1, 390. Browse by type tiles are cut at the right edge** ("Phòng" is clipped) with no scroll hint. That is correct for a rail, but all other rails show a pager dot row and this one does not. Fix: add a right-edge fade or a peek of exactly half a tile.

21. **#b1, 390. Price/heart alignment in rows.** The price sits on the meta line at the right, the heart on the title line, and "Miễn phí" is bold-black like paid prices. Fix: one right column: heart (44 hit area) above, price below, "Miễn phí" in the accent colour so free events stand out.

22. **#b5, 1440. The list panel is an opaque 400 px card floating at the left with a serif "Gò Vấp" heading while every other heading is sans** (screen.css, `.map-sheet h2`). Fix: use the sans heading style; add a count ("0 buổi") and a drag-free close for desktop.

23. **#b5, 390. The sheet has a drag handle but the first rows are hidden behind the dock.** At peek height the CTA is visible but "Gần nhất" content needs scrolling; no peek-height cue ("3 buổi gần nhất"). Fix: add a count to the sheet header and make the sheet scroll area end above the dock.

24. **All states, 390. Small type:** "Vai ·" label is 11 px, "T7 28.11" meta 11-12 px, and the secondary grey (#8a8378-ish on #f5f0e6) on meta lines is below 4.5:1 for the "Quận 1 · còn chỗ" line. Fix: min 12 px, darken `--muted` in `shared/palette-v3.css` to reach 4.5:1.

25. **Continuity (checked by click).** Card tap goes to `event/index.html?from=discover&fb=6&event=bunchay#b1`, so Back returns to the right discover state (good). The map button from Home opens `#b5` but the type chip I set on Home was not visibly carried as a map chip (only "Cả tuần" and the area chip appear), and the map list resets to "Gần nhất". Fix: carry the active type as a removable chip in `data-open-map="keep"` handling (screen.js, the `data-open-map` branch of the click handler at ~:1624) and show it first.

## What to keep
Lineart empties (#b2 to #b4), the photo hero rail with pager dots, the dock with a centred "+", the "Xem trên bản đồ" card at the end of the feed (shows a mini map, a count and an arrow), the type tiles with counts, and the area pill pattern.
