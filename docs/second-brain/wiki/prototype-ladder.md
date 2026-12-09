# Prototype ladder — day 1–7 built and verified, day 8 not written

Canonical source: `docs/prototypes/README.md` (the ladder, its 6 rules, the missions) and each day's own
`README.md` / `notes.md`. This page is the vault's summary of **where the ladder stands**, so the next agent
does not have to read eight folders to find out. Prototypes never touch app source (rule 5): nothing here is
implemented in the app until a separate apply session.

## Where it stands (2026-12-06)

| Day | Folder | State on disk |
| --- | --- | --- |
| 1 · baseline | `day-01-baseline/` | done |
| 2 · shell | `day-02-shell/` | done |
| 3 · states | `day-03-states_V3/` | **51 states, the baseline from day 4 on** (V1/V2 are history only) |
| 4 · motion | `day-04-motion/` | done; copies the V3 clusters and adds rhythm |
| 5 · roles | `day-05-roles/`, `days-5-roles_v2/`, `days-5-roles_v3/` | **three passes**; `days-5-roles_v3/` (2026-12-04) is the newest |
| 6 · devices | `day-06-devices/` | **done 2026-12-05**: 5 clusters × 5 frames (incl. Split 597), `devices.md`, 255-run measurement, 31/31 keyboard, `decisions/day-06.json` |
| 7 · continuity | `day-07-continuity/` | **built + verified 2026-12-06**: continuity layer, context strips, 5-tab hub; 51 states unchanged; **589 pass · 0 fail · 102 state loads** |
| 7 · continuity v2 | `day-07-continuity_v2/` | **committed + pushed 2026-12-07**: 6 fresh-eye reviews + 4 self-grill rounds (`research/grill-v2.md`); role band out of the phone ("Dải vai" toggle), big nón lá moments + corner helper that steps away, Back trail that carries role/tab/taste, taste reorders Khám phá, sign-in remembers the event, dev strings removed, one word per concept; v1 kept for comparison; **589 pass · 0 fail · 102 state loads** (4 assertions updated for intentional changes). **2026-12-08 mascot pass (uncommitted)**: straw halo removed (figure + say line only), four new faces (`wave`, `sleepy`, `shy`, `wow`), idle/moment face rotation, step tips become 2–4 typed messages with “Gợi ý khác”; at 1194/Account 1440 the helper only peeks 38 px above the bottom edge with 46 px kept clear inside the sheet, opening a hint no longer moves the page (`--nl-tip` removed everywhere: no jump, no band), the onboarding sheet runs to the bottom edge and keeps its 46 px inside the card (at 1440 the helper peeks over the card's bottom edge, inside the card, not on the desk), the onboarding reveal CTA spans the row for members, and Discover’s gear opens an app-style quick panel instead of Account; checker still **589/0** |
| 8 · review | `day-08-review/` | README + research + frames only: **no review, no APPLY prompt** |

`days-5-roles_v3/` is a presentation revision of day 5, not a new lens: same states, URLs, step order and data
as v2. It is the "Quiet paper + nón lá" pass.

## Day 6 — devices (2026-12-05)

Built on `days-5-roles_v3/` without touching `src/`, `ios/` or migrations. All **51 states** are kept; the
new work is the **fifth frame (Split 50/50 597×834)**, a **simulated keyboard** that shrinks `.bb-screen` by
`--bb-kb`, and the fixes those two exposed.

- **Answers on record** in `decisions/day-06.json`: onboarding `wide`, discover `map` (Split is compact, so
  map + sheet), event `url-state` (`?qty=` beside `#bN`), me `month-side`, host `side`.
- **What broke at which frame**: `Chọn` 34 px and `Sửa` 23 px (onboarding), photo button 40 px and no
  Enter/Esc path (discover), a compact scroll-reveal that left the first section invisible over the buy bar
  and a lost qty on refresh (event), premium CSS pinning the me pill to 36 and aside link to 40, and a black
  `h1` focus box plus a non-closing Esc confirm (host). All fixed in `shared/devices.css` / the cluster's
  `screen.css`/`screen.js`; the three remaining small targets are documented exceptions with a 44 px hit
  area or 24 px + spacing.
- **Checks**: `measure-devices.cjs` **255 runs, 0 frame issues** (0 overflow/404/console error, 0 real small
targets; 103 documented exceptions); `check-keyboard.cjs` **31/31** green; `capture-devices.cjs` writes
  `frames/day6-2026-12-05/` + `frames/capture.md` (PNG gitignored).
- **Not checked**: real iPad/Magic Keyboard, iOS on-screen keyboard, Safari 16.2, rotation mid-flow, 100+ row data.
  The keyboard is a height simulation, not an OS keyboard.
- **Committed + pushed** 2026-12-05 on `main` (`55a305f0`).

## Day 5 v3 — what it changed (2026-12-04)

- **One palette, one surface.** Home had five beige tones in one screen; v3 keeps paper `#f7f3ea`,
  surface `#fcfaf5`, field `#efe8db`, ink `#1b1813`, muted `#6b6457` and uses **clay `#9b5a3b` only for state**
  (saved heart, selected tab, primary button). Gradient band, guest-note beige, header-pill beige, radial in
  "Của tôi" and clay links/footers are gone; Home measures **2 background colours in the viewport**.
- **Wider layout.** From 1100 px Browse/Search use a 1200 px column instead of being clamped to 680; a day with
  a single event keeps `.daygroup` / `.rows` / `.rrow` at **680 px, left-aligned from 700 px**, so a one-event
  day no longer leaves half a 1200 px row empty.
- **Nón lá companion inside the chrome.** One figure per screen, peeking from the bottom-right of `.bb-device`:
  56 px below 752 px, 64 px from 752 px; it hides behind the 390 dock or the ticket bar, sits in the 40 px strip
  at 1194, and stands fully in the page margin at 1440. Nine expressions in one sprite
  (`shared/nonla-expressions.svg`), a 44×44 transparent tap target, a "?" badge only on decision steps, and a
  bubble that is pushed above sticky content instead of covering it.
- **Role band shared.** `shared/roleband.css` is the single role layer for all five clusters; the 2026-12-03
  review rewrote the role sentences without `·`, `remove` or `check-in` (it says "quét cổng").
- **Roles stay a lens.** Eight identities (guest, member, host, Manager, Finance, Lane lead, Helper, admin) with
  a 5-job × 8-role matrix. The prototype says so itself: hiding a button is not permission — the real barrier
  is RLS/RPC (`.claude/notes/76-event-project-hub.md`, `.claude/notes/48-ux-psychology-friction-pass.md`).

## What was checked (and what was not)

Documented in `days-5-roles_v3/AUDIT-v3.md`, `discover/notes.md` and the folder READMEs:

- 24 combinations = 6 screens × 390/834/1194/1440, closed and open: **48 captures** with measurements
  (`frames/peek-2026-12-04/_measure.json`), 0 text/price/button boxes drawn inside the figure's box, 44×44 tap
  target, bubble inside the frame with **0 intersections** across 24 open states, 0 console/page errors.
- 23 expression cases; `discover/check-states.mjs` 466/466, `check-roles.mjs` 317/317 (315/315 after the
  roleband rewrite), `check-parity.mjs` 28/28 states against day 4.
- **Not checked:** Safari/iOS and Firefox (Chromium headless only), real devices, VoiceOver/keyboard order inside
  the permission and remove sheets, slow network. Frames are `.png` and therefore **gitignored** — only the code,
  notes and the 130 MB of local frames' text companions are tracked.

## Owner answers on record

`decisions/day-01…04.json`, `day-06.json` and `day-07.json` exist; **`day-05.json` is absent**, so the day-5
questions on the Glance board are unanswered (the day-5 notes say this explicitly). Day 6 answered 2026-12-05
(wide / map / url-state / month-side / side). Day 7 was
answered 2026-12-03 18:00–18:02 ICT: For You "có gu vừa chọn"; discovery keeps its filter + position; Back
returns exactly where the viewer left, including scroll; the schedule opens the same ticket on its own day; a
Host hand-off opens the right event inside the Hub.

## Day 6 evidence lives in

`docs/prototypes/day-06-devices/{devices.md, README.md, research/sources-devices.md}`, each cluster's
`notes.md` section `## Ngày 6 · Thiết bị`, and the two harnesses in `tools/`. The hub is
`day-06-devices/index.html`.

## Day 7 evidence lives in

`docs/prototypes/day-07-continuity/{continuity.md,index.html,shared/continuity.js,shared/continuity.css,tools/check-continuity.cjs}`,
plus each cluster's `notes.md` section `## Ngày 7 — Nối liền`. The five clusters keep the 51 V3 states and `#bN`;
day 7 only adds the continuity layer, the context strips and the hub. `decisions/day-07.json` is unchanged.
**Final verification 2026-12-06:** one fresh process + fresh server — 102 state loads (51 × 390/1440),
510 matrix checks incl. per-state vocabulary, flows 2a–2g, five 12-step cluster walks, and the hub
12/12 across all five clusters with 0 dead ends: **589 pass, 0 fail**. The harness waits for
`stageReady` + integer `BBStage.step` after every navigation (reload once), so no fake `#bundefined`.
Committed + pushed 2026-12-07, no deploy.

## Where the next agent starts

1. `docs/prototypes/README.md` → the day to work on → that day's five cluster folders.
2. `days-5-roles_v3/AUDIT-v3.md` for the newest visual decisions, `roles.md` for the permission matrices.
3. `questions/day-0N.json` and `decisions/day-0N.json` before asking anything: answers live there, not in chat.
4. Do not edit `src/`, `ios/` or migrations from a prototype session; applying is a separate session after the
   day-8 APPLY prompt.

#prototypes #vault
