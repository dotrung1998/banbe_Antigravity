# banbe

banbe is a small-event discovery and ticketing product: a React web app, a SwiftUI iOS app, and a Vercel serverless API on top of Supabase (Postgres + RLS + Storage).

## Layout

| Path | What it is |
| --- | --- |
| `src/` | Web app (React 19 + Vite). `src/screens/` holds screens, `src/lib/` holds shared rules, `src/data/` holds shared JSON. |
| `api/` | Vercel serverless functions. `api/_lib/` holds shared code and `api/_lib/handlers/` holds handlers routed by the public functions. |
| `apps/ios/` | SwiftUI app. `apps/ios/project.yml` is the XcodeGen source; the `.xcodeproj` is generated and not committed. |
| `supabase/migrations/` | Database schema, RLS policies, RPCs and jobs. Applied with the Supabase CLI. |
| `tests/` | `tests/unit/` runs on `node:test`; `tests/*.spec.js` and `tests/public/` run on Playwright. |
| `docs/second-brain/` | The project vault. Start at `docs/second-brain/START-HERE.md`. |
| `.claude/notes/` | Feature history and status, one note per change. Read the matching note before changing an area. |

## Requirements

- Node.js 22 or newer, npm.
- Xcode 16 or newer and XcodeGen for the iOS app.
- The Supabase CLI for local database work.

## Commands

```sh
npm ci                      # install exact dependencies
npm run dev                 # web app on http://127.0.0.1:5173
npm run build               # production web build
npm run test:unit           # unit tests (node:test)
npx playwright test         # browser tests (needs a running app and test env)
npx playwright test -c playwright.public.config.js   # public-page, signed-out specs
cd apps/ios && xcodegen generate   # regenerate the Xcode project after adding files
```

## Environment

Copy `.env.example` and fill in the values. Client-exposed values must use the `VITE_` prefix. Server values (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `CRON_SECRET`, bank, Wallet, MapKit and APNs keys) must never use `VITE_` and must never be committed.

Supabase is the source of truth for schema and access rules. Do not restate an RLS rule in application code as the only check; the database policy decides, and the server code may add a second check but never replace it.

## Deploy

- Web and API: Vercel, from `main`. `vercel.json` holds the rewrites, cron jobs and image settings.
- Database: Supabase project, migrations applied with the Supabase CLI. Read `.claude/notes/61-retention-run-production-log.md` before applying anything to production.
- iOS: Xcode archive, signed with the team configuration in `apps/ios/Config/`.

## Working in this repo

- Read `docs/second-brain/START-HERE.md` before searching the code. The generated code map points at the area that owns each file.
- Keep the vault current in the same session as a change. See `CLAUDE.md` for the rule.
- Commits go to `main` with no bot trailer.
