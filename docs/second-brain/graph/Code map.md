---
tags: [code-graph]
---
# Code map — open this before grepping the repo

> Generated from `graphify-out/graph.json` (graph written 2026-12-02 21:30 UTC · repo HEAD `ba26016b` · graphify base commit `ba26016b`): **19,911 symbols**, 50,490 edges, 26 areas. Do not hand-edit — run `node scripts/second-brain-code-graph.mjs`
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
| Inbox & notifications (iOS) | 1278 | 30 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| Web App Shell & Theme | 451 | 94 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| AppState+Payments.swift | 391 | 5 | [[graph/appstate-payments-swift|AppState+Payments.swift]] |
| EventOnboarding.jsx | 391 | 13 | [[graph/eventonboarding-jsx|EventOnboarding.jsx]] |
| MapExploreView | 328 | 4 | [[graph/mapexploreview|MapExploreView]] |
| Rewards schema (SQL) | 326 | 24 | [[graph/rewards-schema-sql|Rewards schema (SQL)]] |
| AppState+Data.swift | 306 | 1 | [[graph/appstate-data-swift|AppState+Data.swift]] |
| CreateEventView | 298 | 5 | [[graph/createeventview|CreateEventView]] |
| PressableButtonStyle | 277 | 11 | [[graph/pressablebuttonstyle|PressableButtonStyle]] |
| EventDetail.jsx | 271 | 30 | [[graph/eventdetail-jsx|EventDetail.jsx]] |
| Schema & migrations (SQL) | 243 | 66 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| Params | 218 | 9 | [[graph/params|Params]] |
| Tour, calendar & sharing (web) | 211 | 24 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |
| HomeShellV5Views.swift | 197 | 4 | [[graph/homeshellv5views-swift|HomeShellV5Views.swift]] |
| EventDetailView | 195 | 3 | [[graph/eventdetailview|EventDetailView]] |
| MapExplore.jsx | 191 | 24 | [[graph/mapexplore-jsx|MapExplore.jsx]] |
| ref_node_assert | 186 | 26 | [[graph/ref-node-assert|ref_node_assert]] |
| URL | 177 | 7 | [[graph/url|URL]] |
| BanBeContext.jsx | 176 | 24 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| AppNotification | 140 | 5 | [[graph/appnotification|AppNotification]] |
| AppState+Rewards.swift | 138 | 1 | [[graph/appstate-rewards-swift|AppState+Rewards.swift]] |
| Components.swift | 133 | 1 | [[graph/components-swift|Components.swift]] |
| CatalogEvent | 126 | 7 | [[graph/catalogevent|CatalogEvent]] |
| Project Tasks & Day-of (iOS) | 123 | 1 | [[graph/project-tasks-day-of-ios|Project Tasks & Day-of (iOS)]] |
| AccountView | 117 | 5 | [[graph/accountview|AccountView]] |
| ProjectUI.jsx | 49 | 5 | [[graph/projectui-jsx|ProjectUI.jsx]] |

## Hot files (highest coupling — read carefully before editing)

| File | Symbols | Degree | Area |
| --- | ---: | ---: | --- |
| `apps/ios/BanbeApp/State/AppState.swift` | 276 | 4191 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Data.swift` | 306 | 1445 | [[graph/appstate-data-swift|AppState+Data.swift]] |
| `src/theme.js` | 46 | 1387 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| `apps/ios/BanbeApp/Views/MapExploreView.swift` | 196 | 1130 | [[graph/mapexploreview|MapExploreView]] |
| `apps/ios/BanbeApp/Views/OnboardingViews.swift` | 191 | 1029 | [[graph/createeventview|CreateEventView]] |
| `apps/ios/BanbeApp/State/AppState+Payments.swift` | 262 | 996 | [[graph/appstate-payments-swift|AppState+Payments.swift]] |
| `apps/ios/BanbeApp/Views/Components.swift` | 133 | 913 | [[graph/components-swift|Components.swift]] |
| `apps/ios/BanbeApp/State/AppState+Reports.swift` | 59 | 904 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `src/state/BanBeContext.jsx` | 42 | 844 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| `apps/ios/BanbeApp/Views/EventDetailView.swift` | 175 | 831 | [[graph/eventdetailview|EventDetailView]] |
| `apps/ios/BanbeApp/Views/HomeView.swift` | 88 | 622 | [[graph/homeshellv5views-swift|HomeShellV5Views.swift]] |
| `supabase/migrations/20260906000001_001_core_schema.sql` | 7 | 578 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `apps/ios/BanbeApp/Models/CatalogEvent.swift` | 109 | 497 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `apps/ios/BanbeApp/Views/OnboardingFlowViews.swift` | 100 | 493 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Rewards.swift` | 138 | 492 | [[graph/appstate-rewards-swift|AppState+Rewards.swift]] |
| `docs/prototypes/day-05-roles/me/screen.js` | 91 | 490 | [[graph/eventonboarding-jsx|EventOnboarding.jsx]] |
| `apps/ios/BanbeApp/Models/EventProject.swift` | 123 | 487 | [[graph/project-tasks-day-of-ios|Project Tasks & Day-of (iOS)]] |
| `apps/ios/BanbeApp/Views/HowBanbeWorksView.swift` | 83 | 486 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `docs/prototypes/day-05-roles/event/screen.js` | 86 | 472 | — |
| `apps/ios/BanbeApp/Lib/MapDiscovery.swift` | 83 | 466 | [[graph/mapexploreview|MapExploreView]] |
| `supabase/migrations/20261231000210_210_event_project_core.sql` | 94 | 428 | [[graph/rewards-schema-sql|Rewards schema (SQL)]] |
| `apps/ios/BanbeApp/Lib/OnboardingFlow.swift` | 99 | 412 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `src/components/project/ProjectUI.jsx` | 29 | 408 | [[graph/projectui-jsx|ProjectUI.jsx]] |
| `apps/ios/BanbeApp/Lib/ReportsPresentation.swift` | 70 | 406 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `src/App.jsx` | 57 | 406 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| `apps/ios/BanbeAppUITests/UITestAuthHelpers.swift` | 8 | 399 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Surveys.swift` | 107 | 393 | [[graph/inbox-notifications-ios|Inbox & notifications (iOS)]] |
| `src/screens/CreateEvent.jsx` | 39 | 385 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |
| `docs/prototypes/day-04-motion/me/screen.js` | 72 | 376 | [[graph/eventonboarding-jsx|EventOnboarding.jsx]] |
| `docs/prototypes/day-03-states/me/screen.js` | 70 | 374 | [[graph/eventonboarding-jsx|EventOnboarding.jsx]] |

Every hot file has exactly one home — its own community when that is big enough, otherwise the area it links to most. `—` only appears for a file no area links to at all: open that one directly.

## Related notes

- [[Home]] · [[wiki/Project map]] · [[wiki/Conventions]] · [[Decisions]]
- Coverage: code structure only. Behaviour, status and history live in `.claude/notes/` and the wiki.
