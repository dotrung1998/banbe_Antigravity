---
tags: [code-graph]
---
# Code map — open this before grepping the repo

> Generated from `graphify-out/graph.json` (graph written 2026-11-30 15:05 UTC · repo HEAD `ff788661` · graphify base commit `ff788661`): **18,774 symbols**, 48,035 edges, 26 areas. Do not hand-edit — run `node scripts/second-brain-code-graph.mjs`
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
| Browse rules (iOS) | 1097 | 26 | [[graph/browse-rules-ios|Browse rules (iOS)]] |
| Web App Shell & Theme | 446 | 90 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| Inbox & notifications (iOS) | 391 | 3 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| Tour, calendar & sharing (web) | 367 | 29 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |
| MapExploreView | 331 | 6 | [[graph/mapexploreview|MapExploreView]] |
| Secondary screens (iOS) | 306 | 1 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| ref_node_assert | 277 | 36 | [[graph/ref-node-assert|ref_node_assert]] |
| HomeView.swift | 250 | 7 | [[graph/homeview-swift|HomeView.swift]] |
| Schema & migrations (SQL) | 243 | 66 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| PressableButtonStyle | 239 | 12 | [[graph/pressablebuttonstyle|PressableButtonStyle]] |
| Rewards schema (SQL) | 232 | 23 | [[graph/rewards-schema-sql|Rewards schema (SQL)]] |
| EventDetail.jsx | 213 | 23 | [[graph/eventdetail-jsx|EventDetail.jsx]] |
| CreateEventView | 197 | 2 | [[graph/createeventview|CreateEventView]] |
| EventDetailView | 186 | 2 | [[graph/eventdetailview|EventDetailView]] |
| MapExplore.jsx | 178 | 20 | [[graph/mapexplore-jsx|MapExplore.jsx]] |
| BanBeContext.jsx | 152 | 24 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| EventOnboarding.jsx | 152 | 12 | [[graph/eventonboarding-jsx|EventOnboarding.jsx]] |
| V23EventRules.swift | 144 | 3 | [[graph/v23eventrules-swift|V23EventRules.swift]] |
| Account.jsx | 142 | 27 | [[graph/account-jsx|Account.jsx]] |
| Components.swift | 140 | 2 | [[graph/components-swift|Components.swift]] |
| OnboardingFlowState | 140 | 2 | [[graph/onboardingflowstate|OnboardingFlowState]] |
| AppState+Rewards.swift | 138 | 1 | [[graph/appstate-rewards-swift|AppState+Rewards.swift]] |
| Project Tasks & Day-of (iOS) | 123 | 1 | [[graph/project-tasks-day-of-ios|Project Tasks & Day-of (iOS)]] |
| SwipeSafeButton | 123 | 4 | [[graph/swipesafebutton|SwipeSafeButton]] |
| 20261231000210_210_event_project_core.sql | 118 | 7 | [[graph/20261231000210-210-event-project-core-sql|20261231000210_210_event_project_core.sql]] |
| ProjectSheets.jsx | 43 | 4 | [[graph/projectsheets-jsx|ProjectSheets.jsx]] |

## Hot files (highest coupling — read carefully before editing)

| File | Symbols | Degree | Area |
| --- | ---: | ---: | --- |
| `apps/ios/BanbeApp/State/AppState.swift` | 276 | 4191 | [[graph/browse-rules-ios|Browse rules (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Data.swift` | 306 | 1445 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| `src/theme.js` | 46 | 1387 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| `apps/ios/BanbeApp/Views/MapExploreView.swift` | 196 | 1130 | [[graph/mapexploreview|MapExploreView]] |
| `apps/ios/BanbeApp/Views/OnboardingViews.swift` | 191 | 1029 | [[graph/createeventview|CreateEventView]] |
| `apps/ios/BanbeApp/State/AppState+Payments.swift` | 262 | 996 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `apps/ios/BanbeApp/Views/Components.swift` | 133 | 913 | [[graph/components-swift|Components.swift]] |
| `apps/ios/BanbeApp/State/AppState+Reports.swift` | 59 | 904 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `src/state/BanBeContext.jsx` | 42 | 844 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| `apps/ios/BanbeApp/Views/EventDetailView.swift` | 175 | 831 | [[graph/eventdetailview|EventDetailView]] |
| `apps/ios/BanbeApp/Views/HomeView.swift` | 88 | 622 | [[graph/homeview-swift|HomeView.swift]] |
| `supabase/migrations/20260906000001_001_core_schema.sql` | 7 | 578 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `apps/ios/BanbeApp/Models/CatalogEvent.swift` | 109 | 497 | [[graph/browse-rules-ios|Browse rules (iOS)]] |
| `apps/ios/BanbeApp/Views/OnboardingFlowViews.swift` | 100 | 493 | [[graph/browse-rules-ios|Browse rules (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Rewards.swift` | 138 | 492 | [[graph/appstate-rewards-swift|AppState+Rewards.swift]] |
| `apps/ios/BanbeApp/Models/EventProject.swift` | 123 | 487 | [[graph/project-tasks-day-of-ios|Project Tasks & Day-of (iOS)]] |
| `apps/ios/BanbeApp/Views/HowBanbeWorksView.swift` | 83 | 486 | [[graph/browse-rules-ios|Browse rules (iOS)]] |
| `apps/ios/BanbeApp/Lib/MapDiscovery.swift` | 83 | 466 | [[graph/mapexploreview|MapExploreView]] |
| `supabase/migrations/20261231000210_210_event_project_core.sql` | 94 | 428 | [[graph/20261231000210-210-event-project-core-sql|20261231000210_210_event_project_core.sql]] |
| `apps/ios/BanbeApp/Lib/OnboardingFlow.swift` | 99 | 412 | [[graph/onboardingflowstate|OnboardingFlowState]] |
| `src/components/project/ProjectUI.jsx` | 29 | 408 | [[graph/projectsheets-jsx|ProjectSheets.jsx]] |
| `apps/ios/BanbeApp/Lib/ReportsPresentation.swift` | 70 | 406 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `src/App.jsx` | 57 | 406 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| `apps/ios/BanbeAppUITests/UITestAuthHelpers.swift` | 8 | 399 | [[graph/browse-rules-ios|Browse rules (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Surveys.swift` | 107 | 393 | [[graph/browse-rules-ios|Browse rules (iOS)]] |
| `src/screens/CreateEvent.jsx` | 39 | 385 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |
| `docs/prototypes/day-03-states/me/screen.js` | 70 | 374 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |
| `apps/ios/BanbeApp/Views/Sheets.swift` | 60 | 369 | [[graph/browse-rules-ios|Browse rules (iOS)]] |
| `apps/ios/BanbeApp/Views/AccountView.swift` | 59 | 362 | [[graph/browse-rules-ios|Browse rules (iOS)]] |
| `docs/prototypes/day-03-states_V2/me/screen.js` | 69 | 362 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |

Every hot file has exactly one home — its own community when that is big enough, otherwise the area it links to most. `—` only appears for a file no area links to at all: open that one directly.

## Related notes

- [[Home]] · [[wiki/Project map]] · [[wiki/Conventions]] · [[Decisions]]
- Coverage: code structure only. Behaviour, status and history live in `.claude/notes/` and the wiki.
