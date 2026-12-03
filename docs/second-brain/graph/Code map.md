---
tags: [code-graph]
---
# Code map — open this before grepping the repo

> Generated from `graphify-out/graph.json` (graph written 2026-12-03 21:31 UTC · repo HEAD `dffb997d` · graphify base commit `dffb997d`): **20,295 symbols**, 51,251 edges, 26 areas. Do not hand-edit — run `node scripts/second-brain-code-graph.mjs`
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
| Secondary screens (iOS) | 1201 | 30 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| Web App Shell & Theme | 494 | 99 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| PressableButtonStyle | 381 | 11 | [[graph/pressablebuttonstyle|PressableButtonStyle]] |
| EventOnboarding.jsx | 343 | 13 | [[graph/eventonboarding-jsx|EventOnboarding.jsx]] |
| AppState+Data.swift | 329 | 2 | [[graph/appstate-data-swift|AppState+Data.swift]] |
| Rewards schema (SQL) | 326 | 24 | [[graph/rewards-schema-sql|Rewards schema (SQL)]] |
| MapExploreView | 325 | 3 | [[graph/mapexploreview|MapExploreView]] |
| AppState+Payments.swift | 262 | 1 | [[graph/appstate-payments-swift|AppState+Payments.swift]] |
| EventDetail.jsx | 262 | 34 | [[graph/eventdetail-jsx|EventDetail.jsx]] |
| ref_node_assert | 260 | 36 | [[graph/ref-node-assert|ref_node_assert]] |
| Schema & migrations (SQL) | 243 | 66 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| Params | 236 | 11 | [[graph/params|Params]] |
| URL | 233 | 8 | [[graph/url|URL]] |
| Tour, calendar & sharing (web) | 232 | 34 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |
| EventDetailView | 195 | 4 | [[graph/eventdetailview|EventDetailView]] |
| BanBeContext.jsx | 193 | 27 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| AppState+Rewards.swift | 191 | 4 | [[graph/appstate-rewards-swift|AppState+Rewards.swift]] |
| CreateEventView | 191 | 1 | [[graph/createeventview|CreateEventView]] |
| MapExplore.jsx | 187 | 23 | [[graph/mapexplore-jsx|MapExplore.jsx]] |
| events.js | 173 | 31 | [[graph/events-js|events.js]] |
| Rewards.jsx | 142 | 14 | [[graph/rewards-jsx|Rewards.jsx]] |
| Components.swift | 138 | 2 | [[graph/components-swift|Components.swift]] |
| HomeHeroSection | 102 | 2 | [[graph/homeherosection|HomeHeroSection]] |
| AccountView | 87 | 4 | [[graph/accountview|AccountView]] |
| AppState+Team.swift | 78 | 2 | [[graph/appstate-team-swift|AppState+Team.swift]] |
| ProjectUI.jsx | 50 | 5 | [[graph/projectui-jsx|ProjectUI.jsx]] |

## Hot files (highest coupling — read carefully before editing)

| File | Symbols | Degree | Area |
| --- | ---: | ---: | --- |
| `apps/ios/BanbeApp/State/AppState.swift` | 276 | 4191 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Data.swift` | 306 | 1445 | [[graph/appstate-data-swift|AppState+Data.swift]] |
| `src/theme.js` | 46 | 1387 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| `apps/ios/BanbeApp/Views/MapExploreView.swift` | 196 | 1130 | [[graph/mapexploreview|MapExploreView]] |
| `apps/ios/BanbeApp/Views/OnboardingViews.swift` | 191 | 1029 | [[graph/createeventview|CreateEventView]] |
| `apps/ios/BanbeApp/State/AppState+Payments.swift` | 262 | 996 | [[graph/appstate-payments-swift|AppState+Payments.swift]] |
| `apps/ios/BanbeApp/Views/Components.swift` | 133 | 913 | [[graph/components-swift|Components.swift]] |
| `apps/ios/BanbeApp/State/AppState+Reports.swift` | 59 | 904 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| `src/state/BanBeContext.jsx` | 42 | 844 | [[graph/banbecontext-jsx|BanBeContext.jsx]] |
| `apps/ios/BanbeApp/Views/EventDetailView.swift` | 175 | 831 | [[graph/eventdetailview|EventDetailView]] |
| `apps/ios/BanbeApp/Views/HomeView.swift` | 88 | 622 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| `supabase/migrations/20260906000001_001_core_schema.sql` | 7 | 578 | [[graph/schema-migrations-sql|Schema & migrations (SQL)]] |
| `apps/ios/BanbeApp/Models/CatalogEvent.swift` | 109 | 497 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| `apps/ios/BanbeApp/Views/OnboardingFlowViews.swift` | 100 | 493 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| `apps/ios/BanbeApp/State/AppState+Rewards.swift` | 138 | 492 | [[graph/appstate-rewards-swift|AppState+Rewards.swift]] |
| `docs/prototypes/day-05-roles/me/screen.js` | 91 | 488 | [[graph/eventonboarding-jsx|EventOnboarding.jsx]] |
| `apps/ios/BanbeApp/Models/EventProject.swift` | 123 | 487 | [[graph/pressablebuttonstyle|PressableButtonStyle]] |
| `apps/ios/BanbeApp/Views/HowBanbeWorksView.swift` | 83 | 486 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| `docs/prototypes/days-5-roles_v2/me/screen.js` | 92 | 477 | [[graph/eventonboarding-jsx|EventOnboarding.jsx]] |
| `docs/prototypes/day-05-roles/event/screen.js` | 86 | 472 | — |
| `docs/prototypes/days-5-roles_v2/event/screen.js` | 86 | 472 | — |
| `apps/ios/BanbeApp/Lib/MapDiscovery.swift` | 83 | 466 | [[graph/mapexploreview|MapExploreView]] |
| `supabase/migrations/20261231000210_210_event_project_core.sql` | 94 | 428 | [[graph/rewards-schema-sql|Rewards schema (SQL)]] |
| `apps/ios/BanbeApp/Lib/OnboardingFlow.swift` | 99 | 412 | [[graph/url|URL]] |
| `src/components/project/ProjectUI.jsx` | 29 | 408 | [[graph/projectui-jsx|ProjectUI.jsx]] |
| `apps/ios/BanbeApp/Lib/ReportsPresentation.swift` | 70 | 406 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| `src/App.jsx` | 57 | 406 | [[graph/web-app-shell-theme|Web App Shell & Theme]] |
| `apps/ios/BanbeAppUITests/UITestAuthHelpers.swift` | 8 | 399 | [[graph/params|Params]] |
| `apps/ios/BanbeApp/State/AppState+Surveys.swift` | 107 | 393 | [[graph/secondary-screens-ios|Secondary screens (iOS)]] |
| `src/screens/CreateEvent.jsx` | 39 | 385 | [[graph/tour-calendar-sharing-web|Tour, calendar & sharing (web)]] |

Every hot file has exactly one home — its own community when that is big enough, otherwise the area it links to most. `—` only appears for a file no area links to at all: open that one directly.

## Related notes

- [[Home]] · [[wiki/Project map]] · [[wiki/Conventions]] · [[Decisions]]
- Coverage: code structure only. Behaviour, status and history live in `.claude/notes/` and the wiki.
