# Contract for section builders

Folder: `docs/prototypes/ios-widgets-notifications/`. One review page (`index.html`) is assembled by
`python3 build.py` from `shared/page.html` + `sections/NN-name.html`. **You own exactly one section file.** Never edit
`shared/*`, `build.py`, another section, or anything outside this folder. Do not commit. No app code (`src/`, `apps/`).

## Read first
- `research/ios-specs.md` (sizes, AOD, Live Activity, notification rules)
- `research/vn-market.md` (VN habits, tone, privacy on lock screen)
- `research/occasions.md` + `shared/occasions.js` (occasion ids, dates, colours, sensitivities)
- `shared/shell.css` — every class you may use (device frames, widgets, notifications, themes). Read it fully.

## Section markup
```html
<section class="wsec" id="sec-lock">           <!-- your id is given in your brief -->
  <style>/* optional, every selector prefixed with #sec-lock */</style>
  <header class="wsec-head"><h2>…</h2><p>…</p></header>
  <h3 class="wsub">Sub group title</h3>
  <div class="wgrid">                           <!-- or "wgrid wide" for full phones / wide items -->
    <article class="wcard" data-id="L-tet-01" data-occ="tet tet-runup" data-surface="Lock · rectangular">
      <div class="wstage">  …the design…  </div>  <!-- add class "dark" for dark stage -->
      <div class="wmeta">
        <h3>Short Vietnamese name of the design</h3>
        <p>What the user sees / when it appears (1–2 lines).</p>
        <p class="why">Vì sao: the UX/VN-market reason (1 line, cite research when you can).</p>
      </div>
    </article>
  </div>
</section>
```
- `data-id`: unique, prefix given in your brief, then occasion, then number (`L-tet-01`).
- `data-occ`: space-separated occasion ids from `shared/occasions.js` (`any` = every day). The page filters by it and
  the review UI adds pick buttons + tags automatically — do not add your own.
- Device: `<div class="dev" style="--s:.62"><div class="iphone">…</div></div>` (portrait 402×874 pt) or `.dev.land`
  for StandBy. A loose widget/banner at real size needs no wrapper; to scale one use
  `<div class="fit" style="--w:346;--h:162;--s:.8">…</div>`.
- Themes: put `th-<name>` on the widget/phone element and use `var(--o-bg) --o-bg2 --o-ink --o-acc --o-acc2 --o-soft`
  (or `.o-surface`, `.o-pill`). Add your own motifs with inline SVG/CSS (lanterns, mai flowers, fireworks, goat…) — no
  emoji as the main art, no external images except the real banbe photos below and `../../../public/banbe-mark.png`.

## Real data (never invent other events/hosts/prices)
- Signed-in user: Minh Anh. Host: **Nhà Chung** (7 live events).
- Event: **Bữa Chay Sân Gạch** · Supper club · Quận 10 · Khu phố 4 · T7 28.11 · 18:30–21:00 · 380.000₫ · 10 chỗ ·
  giữ chỗ 30 phút · tối đa 6 vé/người. You may show the same host running themed nights for an occasion as an
  illustration, but name them clearly as samples (e.g. "Tất niên ở Nhà Chung (mẫu)").
- Photos (relative to `index.html`): `../../../public/photos/optimized/` + one of
  `DSCF2023.webp DSCF6107.webp DSCF4254.webp DSCF7597.webp DSCF1683.webp DSCF2060.webp DSCF2128.webp DSCF4039.webp`
  (check they exist with `ls`). Photos only on full-colour home-screen widgets, notifications thumbnails and
  wallpapers — never inside lock-screen accessories, AOD or tinted/clear widgets (iOS renders those monochrome).
- banbe brand: paper `#F7F4EC`, ink `#1B1916`, clay `#9C5B3B`, honey `#7F560F`, plum `#6B4E7C`; serif titles
  (`var(--serif)`), Be Vietnam Pro body; iOS chrome uses `var(--ios)`.

## Copy rules
Vietnamese with diacritics, warm and plain, 0–1 emoji, no forced slang. Respect the sensitivity notes per occasion
(mùng 1 / giao thừa / 27/7 / Vu Lan: greetings only, no selling). Lock screen while locked: name, time, countdown only;
QR, amounts, attendee names behind unlock (show the redacted variant where relevant).

## Quality bar
Each design must look like real iOS (correct sizes from the spec, glass, type) and like banbe (paper/serif/clay), and be
distinct — vary layout, typography and motif, not just colour. Prefer fewer, excellent designs over filler, but hit the
count in your brief. After writing, run `python3 build.py` to check the page assembles, and make sure your HTML is
well-formed (every tag closed). Final reply: ≤150 words — file written, number of designs, any gaps.
