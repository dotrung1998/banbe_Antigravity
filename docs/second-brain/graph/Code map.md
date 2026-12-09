---
tags: [code-graph]
---
# Code map — open this before grepping the repo

> Generated from `graphify-out/graph.json` (graph written 2026-12-09 15:01 UTC · repo HEAD `6dcb91b1` · graphify base commit `6dcb91b1`): **22,436 symbols**, 56,219 edges, 26 areas. Do not hand-edit — run `node scripts/second-brain-code-graph.mjs`
>
> **Fresh:** the graph was written after the current HEAD commit, so it includes the committed code.

## Three hops, no repo scan

1. Match the task to an **Area** below (or open the graph view and look for the cluster).
2. Open the area note. Read **Start with** and **Key symbols**.
3. Open that `file:line`. Only then search the repo — and if the graph had no answer, add it to `raw/inbox/`.

If a file disagrees with a note, the file wins: the graph is stale. Refresh with `graphify update .` then this script. Freshness check: graph commit vs `git rev-parse --short HEAD`.

**One file, one area.** Every file is listed under exactly one area — the one holding most of its symbols — so a `file:line` has a single home. A hot file whose own community is below the cut is homed to the area it links to most, so the most-coupled files always have a note. The script checks this and refuses to write a map where a file sits in two areas; `areas.json` pins up to three files per area, and its `label` field is a hand-fixed name a refresh will not undo.

## Areas

| Area | Symbols | Files | Open |
| --- | ---: | ---: | --- |
| Schema & migrations (SQL) | 811 | 70 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| Inbox & notifications (iOS) | 749 | 19 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| useBanBe | 415 | 89 | [[graph/usebanbe|useBanBe]] |
| Tour, calendar & sharing (web) | 407 | 48 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |
| MapExploreView | 328 | 4 | [[graph/mapexploreview|MapExploreView]] |
| AppState+Data.swift | 325 | 2 | [[graph/appstate-data-swift|AppState+Data.swift]] |
| AppState+Payments.swift | 302 | 4 | [[graph/appstate-payments-swift|AppState+Payments.swift]] |
| EventDetail.jsx | 294 | 36 | [[graph/eventdetail-jsx|EventDetail.jsx]] |
| SupabaseService | 286 | 8 | [[graph/supabaseservice|SupabaseService]] |
| Home.jsx | 276 | 45 | [[graph/home-jsx|Home.jsx]] |
| CreateEventView | 215 | 5 | [[graph/createeventview|CreateEventView]] |
| EventDetailView | 211 | 4 | [[graph/eventdetailview|EventDetailView]] |
| Rewards schema (SQL) | 196 | 19 | [[graph/rewards-schema-sql|Rewards schema (SQL)]] |
| RewardsPayload | 192 | 4 | [[graph/rewardspayload|RewardsPayload]] |
| mapDiscovery.js | 177 | 20 | [[graph/mapdiscovery-js|mapDiscovery.js]] |
| ReportsPresentation | 174 | 6 | [[graph/reportspresentation|ReportsPresentation]] |
| ProjectUI.jsx | 170 | 22 | [[graph/projectui-jsx|ProjectUI.jsx]] |
| AppState+Surveys.swift | 164 | 3 | [[graph/appstate-surveys-swift|AppState+Surveys.swift]] |
| theme.js | 160 | 20 | [[graph/theme-js|theme.js]] |
| flagOn | 148 | 24 | [[graph/flagon|flagOn]] |
| Components.swift | 133 | 1 | [[graph/components-swift|Components.swift]] |
| HomeView | 115 | 4 | [[graph/homeview|HomeView]] |
| public.profiles | 108 | 20 | [[graph/public-profiles|public.profiles]] |
| ConfirmedView | 107 | 2 | [[graph/confirmedview|ConfirmedView]] |
| HomeView · 2 files | 104 | 2 | [[graph/homeview-2|HomeView · 2 files]] |
| NotificationsView | 77 | 3 | [[graph/notificationsview|NotificationsView]] |

## Hot files (highest coupling — read carefully before editing)

| File | Symbols | Degree | Area |
| --- | ---: | ---: | --- |
| `apps/ios/BanbeApp/State/AppState.swift` | 276 | 4188 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Data.swift` | 303 | 1434 | [[graph/appstate-data-swift|AppState+Data.swift]] |
| `src/theme.js` | 45 | 1376 | [[graph/theme-js|theme.js]] |
| `apps/ios/BanbeApp/Views/MapExploreView.swift` | 196 | 1130 | [[graph/mapexploreview|MapExploreView]] |
| `apps/ios/BanbeApp/Views/OnboardingViews.swift` | 191 | 1029 | [[graph/createeventview|CreateEventView]] |
| `apps/ios/BanbeApp/State/AppState+Payments.swift` | 261 | 994 | [[graph/appstate-payments-swift|AppState+Payments.swift]] |
| `apps/ios/BanbeApp/Views/Components.swift` | 133 | 913 | [[graph/components-swift|Components.swift]] |
| `apps/ios/BanbeApp/State/AppState+Reports.swift` | 59 | 901 | [[graph/reportspresentation|ReportsPresentation]] |
| `src/state/BanBeContext.jsx` | 42 | 842 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |
| `apps/ios/BanbeApp/Views/EventDetailView.swift` | 175 | 831 | [[graph/eventdetailview|EventDetailView]] |
| `apps/ios/BanbeApp/Views/HomeView.swift` | 88 | 622 | [[graph/homeview-2|HomeView · 2 files]] |
| `supabase/migrations/20260906000001_001_core_schema.sql` | 7 | 578 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `apps/ios/BanbeApp/Models/CatalogEvent.swift` | 109 | 497 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `apps/ios/BanbeApp/Views/OnboardingFlowViews.swift` | 100 | 493 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Rewards.swift` | 138 | 492 | [[graph/rewardspayload|RewardsPayload]] |
| `docs/prototypes/day-05-roles/me/screen.js` | 91 | 488 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `apps/ios/BanbeApp/Models/EventProject.swift` | 123 | 487 | [[graph/supabaseservice|SupabaseService]] |
| `docs/prototypes/day-07-continuity_v2/me/screen.js` | 94 | 487 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `apps/ios/BanbeApp/Views/HowBanbeWorksView.swift` | 83 | 486 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `docs/prototypes/day-06-devices/event/screen.js` | 87 | 480 | — |
| `docs/prototypes/day-07-continuity_v2/event/screen.js` | 87 | 480 | — |
| `docs/prototypes/day-07-continuity/event/screen.js` | 87 | 480 | — |
| `docs/prototypes/day-06-devices/me/screen.js` | 92 | 477 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `docs/prototypes/day-07-continuity/me/screen.js` | 92 | 477 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `docs/prototypes/days-5-roles_v2/me/screen.js` | 92 | 477 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `docs/prototypes/days-5-roles_v3/me/screen.js` | 92 | 477 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `docs/prototypes/day-05-roles/event/screen.js` | 86 | 472 | — |
| `docs/prototypes/days-5-roles_v2/event/screen.js` | 86 | 472 | — |
| `docs/prototypes/days-5-roles_v3/event/screen.js` | 86 | 472 | — |
| `apps/ios/BanbeApp/Lib/MapDiscovery.swift` | 83 | 466 | [[graph/mapexploreview|MapExploreView]] |

Every hot file has exactly one home — its own community when that is big enough, otherwise the area it links to most. `—` only appears for a file no area links to at all: open that one directly.

## Related notes

- [[Home]] · [[wiki/Project map]] · [[wiki/Conventions]] · [[Decisions]]
- Coverage: code structure only. Behaviour, status and history live in `.claude/notes/` and the wiki.
