---
tags: [code-graph]
---
# Code map — open this before grepping the repo

> Generated from `graphify-out/graph.json` (graph written 2026-12-07 01:02 UTC · repo HEAD `fef9ad39` · graphify base commit `fef9ad39`): **21,919 symbols**, 54,969 edges, 26 areas. Do not hand-edit — run `node scripts/second-brain-code-graph.mjs`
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
| Inbox & notifications (iOS) | 1508 | 36 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| BanBeContext.jsx | 662 | 29 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| Web App Shell & Theme | 476 | 100 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| Rewards schema (SQL) | 326 | 24 | [[graph/rewards-schema-sql|Rewards schema (SQL)]] |
| MapExploreView | 325 | 3 | [[graph/mapexploreview|MapExploreView]] |
| Components.swift | 302 | 15 | [[graph/components-swift|Components.swift]] |
| AppState+Payments.swift | 262 | 1 | [[graph/appstate-payments-swift|AppState+Payments.swift]] |
| CreateEventView | 246 | 4 | [[graph/createeventview|CreateEventView]] |
| Schema & migrations (SQL) | 243 | 66 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| OnboardingTourController | 237 | 3 | [[graph/onboardingtourcontroller|OnboardingTourController]] |
| EventDetailView | 216 | 3 | [[graph/eventdetailview|EventDetailView]] |
| Home.jsx | 201 | 28 | [[graph/home-jsx|Home.jsx]] |
| HomeView.swift | 201 | 9 | [[graph/homeview-swift|HomeView.swift]] |
| SwipeSafeButton | 200 | 5 | [[graph/swipesafebutton|SwipeSafeButton]] |
| EventDetail.jsx | 197 | 23 | [[graph/eventdetail-jsx|EventDetail.jsx]] |
| Tour, calendar & sharing (web) | 188 | 20 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |
| events.js | 174 | 30 | [[graph/events-js|events.js]] |
| EventOnboarding.jsx | 156 | 12 | [[graph/eventonboarding-jsx|EventOnboarding.jsx]] |
| mapDiscovery.js | 143 | 18 | [[graph/mapdiscovery-js|mapDiscovery.js]] |
| AppState+Rewards.swift | 138 | 1 | [[graph/appstate-rewards-swift|AppState+Rewards.swift]] |
| SwiftUI | 134 | 15 | [[graph/swiftui|SwiftUI]] |
| Project Tasks & Day-of (iOS) | 123 | 1 | [[graph/project-tasks-day-of-ios|Project Tasks & Day-of (iOS)]] |
| AdminManageEventsView | 122 | 4 | [[graph/adminmanageeventsview|AdminManageEventsView]] |
| NotificationsView | 93 | 2 | [[graph/notificationsview|NotificationsView]] |
| ProjectUI.jsx | 63 | 7 | [[graph/projectui-jsx|ProjectUI.jsx]] |
| Secondary screens (iOS) | 57 | 4 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |

## Hot files (highest coupling — read carefully before editing)

| File | Symbols | Degree | Area |
| --- | ---: | ---: | --- |
| `apps/ios/BanbeApp/State/AppState.swift` | 276 | 4191 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Data.swift` | 306 | 1445 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `src/theme.js` | 46 | 1387 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| `apps/ios/BanbeApp/Views/MapExploreView.swift` | 196 | 1130 | [[graph/mapexploreview|MapExploreView]] |
| `apps/ios/BanbeApp/Views/OnboardingViews.swift` | 191 | 1029 | [[graph/createeventview|CreateEventView]] |
| `apps/ios/BanbeApp/State/AppState+Payments.swift` | 262 | 996 | [[graph/appstate-payments-swift|AppState+Payments.swift]] |
| `apps/ios/BanbeApp/Views/Components.swift` | 133 | 913 | [[graph/components-swift|Components.swift]] |
| `apps/ios/BanbeApp/State/AppState+Reports.swift` | 59 | 904 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `src/state/BanBeContext.jsx` | 42 | 844 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| `apps/ios/BanbeApp/Views/EventDetailView.swift` | 175 | 831 | [[graph/eventdetailview|EventDetailView]] |
| `apps/ios/BanbeApp/Views/HomeView.swift` | 88 | 622 | [[graph/homeview-swift|HomeView.swift]] |
| `supabase/migrations/20260906000001_001_core_schema.sql` | 7 | 578 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `apps/ios/BanbeApp/Models/CatalogEvent.swift` | 109 | 497 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `apps/ios/BanbeApp/Views/OnboardingFlowViews.swift` | 100 | 493 | [[graph/onboardingtourcontroller|OnboardingTourController]] |
| `apps/ios/BanbeApp/State/AppState+Rewards.swift` | 138 | 492 | [[graph/appstate-rewards-swift|AppState+Rewards.swift]] |
| `docs/prototypes/day-05-roles/me/screen.js` | 91 | 488 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| `apps/ios/BanbeApp/Models/EventProject.swift` | 123 | 487 | [[graph/project-tasks-day-of-ios|Project Tasks & Day-of (iOS)]] |
| `apps/ios/BanbeApp/Views/HowBanbeWorksView.swift` | 83 | 486 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `docs/prototypes/day-06-devices/event/screen.js` | 87 | 480 | — |
| `docs/prototypes/day-07-continuity/event/screen.js` | 87 | 480 | — |
| `docs/prototypes/day-06-devices/me/screen.js` | 92 | 477 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| `docs/prototypes/day-07-continuity/me/screen.js` | 92 | 477 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| `docs/prototypes/days-5-roles_v2/me/screen.js` | 92 | 477 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| `docs/prototypes/days-5-roles_v3/me/screen.js` | 92 | 477 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| `docs/prototypes/day-05-roles/event/screen.js` | 86 | 472 | — |
| `docs/prototypes/days-5-roles_v2/event/screen.js` | 86 | 472 | — |
| `docs/prototypes/days-5-roles_v3/event/screen.js` | 86 | 472 | — |
| `apps/ios/BanbeApp/Lib/MapDiscovery.swift` | 83 | 466 | [[graph/mapexploreview|MapExploreView]] |
| `supabase/migrations/20261231000210_210_event_project_core.sql` | 94 | 428 | [[graph/rewards-schema-sql|Rewards schema (SQL)]] |
| `apps/ios/BanbeApp/Lib/OnboardingFlow.swift` | 99 | 412 | [[graph/onboardingtourcontroller|OnboardingTourController]] |

Every hot file has exactly one home — its own community when that is big enough, otherwise the area it links to most. `—` only appears for a file no area links to at all: open that one directly.

## Related notes

- [[Home]] · [[wiki/Project map]] · [[wiki/Conventions]] · [[Decisions]]
- Coverage: code structure only. Behaviour, status and history live in `.claude/notes/` and the wiki.
