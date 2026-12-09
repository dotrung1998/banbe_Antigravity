# Home

Index for the banbe second brain. Keep this page short: it is a map, not a note.

## Start here

- [[START-HERE]] — the graph-first entry point: three hops before any repo scan
- [[graph/Code map|Code map]] — generated code map (one note per area; `Cmd+G` for the live graph)
- [[Decisions]] — what was decided and why (the anti-re-litigation log)
- [[wiki/Project map]] — where everything lives in the repo
- [[wiki/Conventions]] — how this project builds, verifies and ships
- [[Skills/README]] — turning a repeated process into a callable skill
- [[audits/index|Audits]] — the one daily audit: `docs/audits` reports + the `docs/agent-os` lenses
- [[wiki/prototype-priority]] — 3 màn prototype ưu tiên (2026-11-21) + backlog
- [[kanban/README|Mission Kanban]] — TODO · DOING · DONE cho audit và apply
- [[AGENTS]] — the rules agents follow in this vault

## Bot sources

Chín bot Hermes ghi nguồn thô vào thư mục riêng, đã gitignore nhưng mở được ngay trong Obsidian:

| Bot | Nguồn |
| --- | --- |
| `lead` | [[raw/inbox/bots/lead/INDEX\|lead]] |
| `writer` | [[raw/inbox/bots/writer/INDEX\|writer]] |
| `ios` | [[raw/inbox/bots/ios/INDEX\|ios]] |
| `historian` | [[raw/inbox/bots/historian/INDEX\|historian]] |
| `frontend` | [[raw/inbox/bots/frontend/INDEX\|frontend]] |
| `auditor` | [[raw/inbox/bots/auditor/INDEX\|auditor]] |
| `finder` | [[raw/inbox/bots/finder/INDEX\|finder]] |
| `banker` | [[raw/inbox/bots/banker/INDEX\|banker]] |
| `devops` | [[raw/inbox/bots/devops/INDEX\|devops]] |

Quy ước và guard đọc/ghi: [[AGENTS#Bot source folders]].

## Live areas

| Area | Canonical note |
| --- | --- |
| Payments / escrow | `.claude/notes/01-hold-payment.md`, `02-confirm-qr.md`, `16-refund-lifecycle.md` |
| Auth and onboarding | `09-auth-onboarding.md`, `10-oauth-login.md`, `48-ux-psychology-friction-pass.md` |
| Home / discovery | `50-discovery-home-host-recipe.md`, `81-web-v23-home-detail.md`, `93`–`98` |
| Map | `72-map-viewport-discovery.md`, `73`, `74`, `79` |
| Rewards | `36-rewards-badges-…`, `58-rewards-v2-…`, `59-rewards-policy-…` |
| Event Project Hub | `76-event-project-hub.md` |
| Prototypes (8-day ladder) | `docs/prototypes/README.md`, [[wiki/prototype-ladder]] — day 1–7 built (day 7: continuity layer + hub, verified 589/0), day 8 not written |
| Retention / growth | `docs/retention-delight-plan.md` |
| Platform features | `90-modern-web-guidance-pass.md` (read before adding any web API) |
| Code health / dead code | `.claude/notes/102-codebase-shrink-audit.md`, [[wiki/codebase-shrink-audit]] |

## Recently captured

<!-- New captures go in raw/inbox; promote the keepers into the wiki and link them here. -->

- **2026-12-09** — **codebase shrink + security audit** (`shrink-anything` scan, then hand checks): ~800 lines removed across web, iOS and repo config with no screen, route, RPC or policy changed — unused web rows/constants, `HomeViewModel`/`PhotoCatalog`/`ChatThread`/`HoldSeatsParams`/`UnifiedStateBar` in iOS plus an unused 10 KB xlsx, the three unused Supabase Edge Functions, the broken root `seed.sql`, `.oxlintrc.json` and three unused `@types` packages; README rewritten from the Vite template, `.env.example` completed, `better-auth` moved to devDependencies. API review found no exploitable code hole; the follow-up closed the query-string document token (header only now) and the six anon-key copies (one shared `src/data/supabase.json` for web, API, tests and the iOS bundle), while the email limiter stays per-instance.
 Also added a per-instance limiter on the three email-sending auth actions (IP + address key, `x-real-ip`, fail-open without it) after the audit showed the endpoint could be used to bomb an inbox and, keyed by address alone, to lock a victim out. Checks: web build green, unit 1098/1098, iOS simulator build exit 0; code graph refreshed. Follow-up: the public Playwright suite now runs after Vite was bound to `127.0.0.1`; pristine HEAD and the working tree both report 53 pass / 9 fail, one type-sheet regression was found and fixed, and the remaining nine failures are pre-existing. See `.claude/notes/102-codebase-shrink-audit.md` and [[wiki/codebase-shrink-audit]].
- **2026-12-08** — day 7 v2 **mascot pass** in `docs/prototypes/day-07-continuity_v2/`: the straw-yellow halo is gone (the figure now sits straight on the screen's paper with its say line), four new faces (`wave`, `sleepy`, `shy`, `wow`) + idle face rotation, and each step's single tip became 2–4 typed messages (**Gợi ý · Đi nhanh · Lưu ý · Nhẹ nhàng**) with a “Gợi ý khác” button; at 1194 (and Account 1440) the helper now only peeks 38 px above the bottom edge, 46 px of the sheet is kept clear *inside* the paper so it never covers content, opening a hint never moves the page at all (no `--nl-tip`, so no jump, no pushed-up text and no band on any cluster), the onboarding sheet now runs to the bottom edge with its 46 px kept inside the card (at 1440 the helper peeks over the card's bottom edge, inside the card, not on the desk), the onboarding reveal CTA spans the row for members, and Discover’s gear opens an app-style quick panel (account, Lịch/Đã lưu/Hộp thư, full settings) instead of jumping to Account. Checker **589 pass · 0 fail · 102 state loads**. See [[wiki/prototype-ladder]].
- **2026-12-07** — day 7 **v2** in `docs/prototypes/day-07-continuity_v2/` (v1 untouched for comparison): 6 fresh-eye reviews (avg clarity 6.7, premium 6.2), 4 self-grill rounds, 5 cluster fixers + a journeys fixer; role band out of the phone, big nón lá moments, Back trail carrying role/tab/taste, taste really reorders Khám phá. Checker **589 pass · 0 fail** (4 assertions updated for intentional changes). Committed + pushed 2026-12-07. See [[wiki/prototype-ladder]].
- **2026-12-05** — day 6 devices built across all five clusters: Split 597 + simulated keyboard, 255-run frame measurement with 0 issues, 31/31 keyboard checks, five Glance answers in `decisions/day-06.json`; committed + pushed `55a305f0`, details in [[wiki/prototype-ladder]].
- **2026-12-06** — day 7 continuity built + verified across all five clusters: shared `continuity.js`/`css`, cross-cluster links with origin + scroll, hub with five tabs and a 12-step walk, `continuity.md`; 51 states unchanged. Final run: **589 pass · 0 fail · 102 state loads**, hub 12/12 all five clusters, 0 dead ends. Committed + pushed 2026-12-07.
- **2026-12-05** — day 5 v3 prototype ("Quiet paper + nón lá") committed; ladder state, checks and the missing day-7 `continuity.md` / day-8 review recorded in [[wiki/prototype-ladder]].
- **2026-12-03** — day-7 owner answers on record (`docs/prototypes/decisions/day-07.json`): For You có gu, keep filter + position, Back to the exact spot, one ticket per day, Host hand-off into the right Hub event.
- **2026-12-02** — day 5 role layer reviewed with Hermes `frontend` (`docs/prototypes/days-5-roles_v3/research/hermes-bot-review.md`).
