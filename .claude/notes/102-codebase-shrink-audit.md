# 102 — codebase shrink + security audit (2026-12-09)

**Status: IMPLEMENTED LOCALLY (web + iOS), not committed.**
No rendered screen, route, RPC, RLS policy or migration changed. The only user-visible API behaviour change is
that the three email-sending auth actions now answer `429 RATE_LIMITED` after repeated requests (details below).
Two non-user-facing hardenings are closed in the same pass: the public Supabase config has one source, and
`/api/payment-document` accepts the caller's token only in the `Authorization` header.
Work done with `shrink-anything` v0.5.5 (`npx @el4cteo/shrink-anything scan`) plus a manual audit of every
candidate and of the API surface. Only `scan` was used: `cut -- <check>` would have to compile Swift, and the web
check cannot see a broken Swift file. The tool has no `report` state to show because no cut ran.

## Self-grill rounds (decisions, answered before acting)

1. **Rewrite or shrink?** Shrink. A rewrite cannot be proved equal, and this repo has two live clients.
   Only provable dead code goes; no renames, no style edits.
2. **What counts as dead?** Zero references across `src/`, `api/`, `apps/ios/`, `scripts/`, `tests/` and the
   config files, checked with ripgrep, and no way to be reached by a string, a selector, a route, a plist key, an
   xcodegen glob or a test id. "Probably dead" items stay.
3. **Do prototypes count?** No. `docs/prototypes/` is a deliverable ladder, not app code. `shrink-anything`
   reports tens of thousands of lines there; all of it was excluded.
4. **Do migrations count?** No. Applied migrations are history; editing one makes the file lie about production.
   Dead-looking SQL objects were left alone.
5. **Can a Swift cut be trusted without a build?** No. This repo has Xcode 27.2 and XcodeGen, so the iOS app is
   built after the cuts (`xcodebuild -scheme BanbeApp -destination 'generic/platform=iOS Simulator'`).
   A Swift cut that only "looks unused" and cannot be compiled here would have stayed.
6. **Do tiny one-liners matter?** Only when they are exports nothing reads, or when they are the only reader of
   an import. Removing a documented mirror of a Swift twin is not a win, so `THEME_CHOICES`, `PHASES`,
   `CONSENTS` and `CORE_LOOP_KINDS` stayed.
7. **Security scope?** Web bundle, API routes, auth, uploads, webhooks, Wallet and the repo's tracked files.
   Database policies are out of scope here; they are applied migrations (the last audit of them is note 61).
8. **What must not change?** Feature switches, payment/refund/dispute flows, RLS-backed reads, routes, deep links,
   storage paths, cron URLs, Wallet URLs and the public API shapes.
9. **Can the anon key have one source across JS and Swift?** Yes. `src/data/supabase.json` is the only copy; web
   and API wrappers, the test helper and the iOS bundle all read it. Swift cannot import JS, so the JSON is added
   to the app target as a resource — one data file, not a second literal.
10. **Can the document token move out of the query string without a client change?** Yes. The iOS web view already
    sets the caller's token as a bearer header on its initial request, and uploaded documents already use a
    short-lived Storage signed URL. The `?token=` fallback was unused; it is removed, not replaced.

## Removed (evidence: zero references)

Web, ~186 lines:

| File | Removed |
| --- | --- |
| `src/lib/submittedEvents.jsx` | `SubmittedEventsRow` (77 lines) + its only imports; the hooks stay |
| `src/screens/sheets/ProfileShareSheet.jsx` | `ShareCardRow` (Account now links the card from `MoreRow`) |
| `src/components/home/UnifiedHomeParts.jsx` | web `UnifiedStateBar` + its `SYNC`/`MAP` glyph constants; the shared `X` glyph stays (the live type sheet uses it) |
| `src/screens/CreateEvent.jsx` | `IMPORT_FIELD_LABELS` |
| `src/screens/AccountTiles.jsx` | `AccountSectionLabel` |
| `src/lib/excelEventImport.js` | `CANONICAL_CATEGORIES` (the mapping function owns this) |
| `src/screens/BottomTabBar.jsx` | `DOCK_ORDER` (the component builds its own item list) |
| `src/screens/MapExplore.jsx` | `CAT_GLYPH` |
| `src/screens/EventDetail.jsx` | `IconCalendar` |
| `src/screens/sheets/PulseViewer.jsx` | `EDGE_ZONE_PX` (the comment keeps the 24 px rule) |
| `src/theme.js`, `src/lib/keychain.js`, `src/lib/hostReveal.js`, `src/components/project/ProjectUI.jsx`, `src/data/events.js` | `inkDeep`, `resetMine`, `easeOut`, `TOKENS`, `CREATE_PHOTO_SLOT_IDS` |
| `src/index.css` | dead `.bb-pop-in`/`bbPopNum` and `.bb-hiw-flow`/`bbHiwFlow` rules; renamed the later `bbRiseIn` to `bbRiseInDetail` (see the follow-up section) |

iOS, ~135 lines + 10 KB:

| Path | Removed |
| --- | --- |
| `apps/ios/BanbeApp/ViewModels/HomeViewModel.swift` | whole file; the feed loads through `AppState` |
| `apps/ios/BanbeApp/Models/PhotoCatalog.swift` | whole file; no caller, and it duplicated `LOCAL_PHOTOS` |
| `apps/ios/BanbeApp/Models/Thread.swift` | `ChatThread` (a `threads` mirror nothing decodes) |
| `apps/ios/BanbeApp/State/AppState+Data.swift` | `OrganizerRef`, `HoldSeatsParams` (pre-attendee booking leftover) |
| `apps/ios/BanbeApp/State/AppState+Payments.swift` | `BookingIDRow` |
| `apps/ios/BanbeApp/Views/UnifiedDiscoveryViews.swift` | Swift `UnifiedStateBar` |
| `apps/ios/BanbeApp/Resources/banbe_event_template.xlsx` | iOS has no Excel entry point; `scripts/generate-template.js` no longer writes it |
| `apps/ios/BanbeApp/Views/Components.swift` | stale `PhotoCatalog` comment |

Repo, ~520 lines:

- `supabase/functions/send-otp/{index,verify}.ts` and `signed-qr/index.ts` — no reference in web, API, iOS, scripts or
  `config.toml`; phone OTP uses `supabase.auth.signInWithOtp`, not these functions. Removing the source does not
  undeploy anything that may exist in the Supabase project.
- `seed.sql` + the `[db.seed]` entry — documented broken in three notes and the reason `supabase db reset` failed.
  The seed is now disabled; local fixtures stay in `supabase/_localtest/`.
- `.oxlintrc.json` — no `oxlint` install and no lint script.
- `@types/react`, `@types/react-dom`, `@types/nodemailer` — no TypeScript app code and no typecheck script.
- `better-auth` moved to `devDependencies` — only the local Cloudflare spike imports it, not the deployed API.
- `README.md` — was the untouched Vite template; now states the real layout, commands, env rules and deploy targets.
- `.env.example` — added the server values the code reads but the file never named (Wallet, other bank feeds,
  `CRON_SECRET`, `SUPABASE_ANON_KEY`, `VITE_AUTH_REDIRECT_URL`, `VITE_APP_STORE_URL`).
- `package.json`: real name `banbe`, `engines.node >= 22` (matches CI's `lts/*` and the production runtime).

## Follow-up pass, same day: browser proof, CSS, production dependencies

**Playwright.** Vite listened on `[::1]` while Chromium dialed `127.0.0.1`, so the navigation aborted before the first
assertion. Both configs now start `vite --host 127.0.0.1` and use `http://127.0.0.1:<port>`. The root config
ignores `tests/public/**`, so each public spec has exactly one runner; `playwright.public.config.js` is that runner.
No public CI job was kept: the suite still has 9 pre-existing failures, so a blocking job would be red. There is no
`continue-on-error` anywhere in `.github/workflows/playwright.yml`.

To prove which failures this pass caused, I ran the same 62-test public suite on pristine HEAD (`6dcb91b1`) in a
separate worktree with its own `npm ci` (`/tmp/banbe-head`, now removed). The worktree had only the same IPv4
`baseURL`/`webServer` change in `playwright.public.config.js`, so its server could start; no app source changed.
Results: HEAD **53 passed, 9 failed**; working tree before the fix **49 passed, 13 failed**; working tree after the
fix **53 passed, 9 failed**. The final working tree and HEAD fail exactly the same nine tests. The WT-before
column comes from the first full list-reporter run; the HEAD and WT-after results were saved as JSON.

| Test (file:line) | HEAD | WT before fix | WT after fix / re-run | Attribution |
| --- | --- | --- | --- | --- |
| `browse-v23:72` Browse by type opens every event | fail | fail | fail | pre-existing at HEAD |
| `browse-v23:101` See all carries Home three tabs | fail | fail | fail | pre-existing at HEAD |
| `browse-v23:164` rail of four ends in See all | fail | fail | fail | pre-existing at HEAD |
| `browse-v23:327` end and empty cards use the v2.3 paper card | fail | fail | fail | pre-existing at HEAD |
| `browse-v23:342` closing an event flies the cover back | pass | fail | pass 2/2 isolated; pass final | not caused; flaky |
| `browse-v23:362` font choice | pass | fail | pass 2/2 isolated; pass final | not caused; flaky |
| `home-hero:79` Home opens on the photo hero | fail | fail | fail | pre-existing at HEAD |
| `home-unified:64` tabs are the shared time | timeout | timeout | timeout | pre-existing at HEAD |
| `home-unified:79` a type tile filters Home in place | timeout | timeout | timeout | pre-existing at HEAD |
| `home-unified:100` All types: the sheet searches types | pass | fail | fail 2/2 before fix; pass 2/2 after; pass final | **caused by this pass; fixed** |
| `home-v23-pager:59` switch on: the Shortlist pages four rows | pass | fail | pass 2/2 isolated; pass final | not caused; flaky |
| `onboarding-v5:177` v5: skip everything ends on the recap | fail | fail | fail | pre-existing at HEAD |
| `signin-morph-tour:82` success: ✓ then exactly one hand-off | fail | fail | fail | pre-existing at HEAD |

**Regression found and fixed.** The existing pass removed `UnifiedStateBar` from `UnifiedHomeParts.jsx` and its
`SYNC`/`MAP`/`X` constants, but the live `UnifiedTypeSheet` still uses `X` in its close button. The sheet threw on
open (`home-type-sheet` never rendered); HEAD has `X`, so it passed there. Restored the one `X` path constant. The
type-sheet test now passes 2/2 and in the full suite; that was the only failure caused by this pass. The other
three WT-only failures pass at HEAD, pass 2/2 in isolation on the working tree, and pass in the final full run.
They are flaky, not caused by this pass. The remaining nine fail identically at HEAD; they are test/UI drift
(`browse-scope-foryou` needs preferences, the end card is no longer dashed, `onboarding-consent-hosting` is absent,
the tour opens on "Your For You picks"). They were not rewritten.

`npx playwright test tests/countdown.spec.js --project=chromium`: **10 tests, 8 passed, 2 failed** (signed-out Home
vs mandatory login; a time-sensitive `endedHoursAgo` assertion). The full root suite still needs a resolvable
`SUPABASE_SERVICE_ROLE_KEY`; only this spec was run.

**CSS.** The later top-level `@keyframes bbRiseIn` is now `bbRiseInDetail`, used only by `.bb-rise-in` (Event
Detail); `.bb-wel-rise` and the inline `bbRiseIn` users keep the 24 px definition. Removed the dead `.bb-pop-in` +
`bbPopNum` and the unused `.bb-hiw-flow` + `bbHiwFlow` rules, including their reduced-motion mentions. A real
browser rule scan shows one top-level `bbRiseIn`, one `bbRiseInDetail`, and no `bb-pop-in`, `bbPopNum` or
`bbHiwFlow`. The base `bbHiwFlow` keyframes and `.bb-hiw-flow` rule are gone; the separate `bbHiwFlowDown` keyframes
and `.bb-hiw-flow-down` rule remain and still animate. The repeated `banbeIn`, `bbIn`, `banbeSheetIn` and
`banbeEventIn` names are intentional `prefers-reduced-motion` overrides nested inside `@media`, not duplicates.

**Production dependencies.** `npm audit fix` bumped `dompurify` to 3.5.1 (via `jspdf`) and `node-forge` to 1.4.4
(via `passkit-generator`); the `package.json` ranges already allowed both, so only the lockfile changed.
`npm audit --omit=dev` now reports **0 vulnerabilities**. Proof after the bump: the real `renderTicketPdf` produced a
103,680-byte PDF (`%PDF-` head, `%%EOF` tail) in Chromium, and `buildPass` produced a 44,105-byte `.pkpass` zip with
`pass.json`, `manifest.json`, a 1,879-byte signature, icons and logo. Dev-only `npm audit` still reports 3 high in
`wrangler` → `miniflare` → `ws`; clearing them needs a major `wrangler` bump.

## Security review

No exploitable code-level hole was found in the routes reviewed: `api/auth` (deletion needs the caller's token +
a short-lived HMAC re-auth proof, admin delete needs role + switch + audit row), `api/notify` (every branch
re-checks organizer ownership through the service role), `api/payment-webhook` (per-provider signature, timing-safe
compare, fails closed), `api/media` (ownership + account gate before presign, image re-validation at finalize),
`api/wallet` (per-pass HMAC token; gift pass keyed by the admission token), `api/photo-share` and
`api/payment-document` (escaped HTML, no-store, validated ids, allowlisted origin), `api/cron` (all jobs fail
closed without `CRON_SECRET`). `api/_lib/paymentDocument.js` and `api/_lib/disputeTranscript.js` escape every
user-controlled value. The client has no `dangerouslySetInnerHTML`; the two `innerHTML` writes in `MapExplore`
insert category glyphs built from a fixed category key.

One hardening was added: the three email-sending auth actions (`send_email_code`, `send_password_reset`,
`signup_password`) now pass a per-instance limiter before any mail or account lookup — 8 messages per address per
caller IP, and 120 per caller IP across addresses, in 15 minutes. The key is IP + address, never the address alone:
an address-only key would let anyone lock a victim out of sign-in. The caller IP comes from `x-real-ip` (set by
Vercel), never from a chosen `x-forwarded-for` hop; without an address the check fails open. A full bucket map
evicts expired or oldest entries instead of clearing every window. Seven unit tests in
`tests/unit/rate-limit.test.mjs`. This is defence in depth, not a global quota: serverless instances do not share
memory, so a botnet spread across instances still gets through. A shared counter (database or edge) is the complete
fix and needs an infrastructure change.

Two findings carried by earlier rounds are now closed in the same pass:

- **The public Supabase anon key has one source.** `src/data/supabase.json` holds the project URL and the public
  anon key. `src/lib/supabaseConfig.js` (web), `api/_lib/supabaseConfig.js` (API), `tests/supabaseConfig.js` (test
    fixtures) and the iOS `AppConfig` all read that file; the iOS app reads the same JSON as a bundle resource added
  by `apps/ios/project.yml`, not a Swift literal.
 Server and Vite env values still win when set, so a deployment can
  point at another project without a code edit. Neither wrapper logs the key, and no response body carries it; it
  remains public and RLS-scoped exactly as before. The two API readers that used env only (`api/auth` and
  `api/_lib/accountGate`) now read the same wrapper, so a missing env value no longer leaves them with no public key
  while the other endpoints fall back. Two operational readers stay env-only on purpose: `tests/e2e/setup.mjs`
  skips without explicit credentials (so a test cannot write production by accident) and `scripts/cloud-notify.mjs`
  requires an explicit key for its optional check. Neither file contains a key literal.
- **No emitted URL carries a long-lived payment-document token.** `api/payment-document.js` now takes the caller's
  token only from `Authorization: Bearer`; `?token=` is ignored. The iOS web view already set that header on its
  own request (`DocumentViews.swift`), and uploaded documents already use a 600-second Storage signed URL. A
  query-only request now returns `401 AUTH_REQUIRED`; a header request reaches id validation. The
  `Referrer-Policy: no-referrer` and `Cache-Control: private, no-store` headers stay. No code path emits the
  caller's Supabase access token in a `/api/payment-document` URL; uploaded documents still use a 600-second
  Storage signed URL, whose `?token=` is short-lived by design and is not the long-lived payment-document token
  this finding covered.

Known risks left in place, with the reason:

1. **The email limiter is per instance, not global.** See the paragraph above. A determined attacker with many IPs,
   many addresses or many instances can still cause sends; the IP + address cap protects a victim's inbox from one
   caller, and a shared carrier NAT could reach the per-IP cap only after 120 requests in 15 minutes. I checked for
   an existing shared store the limiter could use without a migration or a new service; there is none, so this stays
   a documented limitation rather than a guessed fix.
2. **Dev-only audit findings remain.** `npm audit` with devDependencies reports 3 high advisories in
   `wrangler` → `miniflare` → `ws`; `ws` is used by the local Cloudflare spike, not the deployed API. Clearing them
   needs `npm audit fix --force`, a major `wrangler` bump, so they stay. `npm audit --omit=dev` is clean.
3. **Nine public Playwright tests still fail.** They fail identically at HEAD (table above). The one regression this
   pass did cause (the missing `X` in the type sheet) was found and fixed; the three flaky full-run failures are not
   caused by it. No public CI job exists; adding one while these nine fail would only create a red check.
4. **The full root Playwright suite was not run.** It needs `SUPABASE_SERVICE_ROLE_KEY` for the shared signed-in
   account. The focused `countdown` spec ran (8/10); the other root specs and the three-browser matrix were not run.
5. **Not verified here: the database policies.** The last applied-policy audit is note 61. This pass did not
   query production. Note 48's anon read of organizer bank columns was closed by migration 185 (applied per note
   61), but that is a note-level fact, not a query made today.

## Deliberately not changed

- `docs/prototypes/**` (the 8-day ladder) — a deliverable, not app code.
- `supabase/migrations/**` — applied history.
- `netlify.toml` — cannot prove from the repo whether a Netlify site is still attached.
- One-off `scripts/migrate-*` / `backfill-*` — operational tools; moving them could break a documented runbook.
- The nine pre-existing public failures were not rewritten. Their assertions target IDs/copy absent from HEAD;
  fixing them is test maintenance, not a shrink cut.
- iOS Help › Host guide still has an "Importing from Excel" page that says "Choose 'Upload a completed file'",
  although the iOS entry point was removed earlier. The copy is shared with the web guide; changing it is a copy
  decision, not part of this cleanup.

## Verification (this pass)

- `npm run build` — exit 0 (6.13 s; only the existing >500 kB chunk and JSX warnings).
- `npm run test:unit` — **1098/1098 pass**, 0 fail.
- Playwright public suite — the table in the follow-up section is the record: HEAD 53/9, WT 49/13 before the `X`
  fix, 53/9 after. The one regression is fixed; the three WT-only flakes are not caused by this pass; the remaining
  nine fail at HEAD too. The earlier `Channel closed` / `ERR_ABORTED` cause (IPv6-only Vite listener) is fixed.
- Playwright root config — `countdown.spec.js`, chromium: **10 tests, 8 passed, 2 failed**. One failure is the
  signed-out Home test against the mandatory login; one is a time-sensitive `endedHoursAgo` assertion. The full
  root suite still needs a service-role key.
- CSS in Chromium — one top-level `bbRiseIn`, one `bbRiseInDetail`; `.bb-wel-rise` and inline `bbRiseIn` resolve to
  `bbRiseIn`, `.bb-rise-in` to `bbRiseInDetail`. The base `bbHiwFlow` keyframes and `.bb-hiw-flow` rule are gone;
  the separate `bbHiwFlowDown` keyframes and `.bb-hiw-flow-down` rule remain.
- `npm audit --omit=dev` — **0 vulnerabilities**; `dompurify@3.5.1`, `node-forge@1.4.4`.
- Ticket PDF — `renderTicketPdf` in Chromium on the shared-config pass: **89,158 bytes**, starts `%PDF-`, ends
  `%%EOF` (the earlier dependency-proof fixture produced 103,680; both are valid PDFs).
- Wallet pass — `buildPass` with generated test certs on the same pass: **44,056-byte zip** with `pass.json`,
  `manifest.json`, a 1,891-byte `signature`, `icon.png`, `icon@2x.png`, `logo.png`, `logo@2x.png`; `pass.json`
  carries the QR barcode, entry code, event fields and `relevantDate`.
- Shared config — a search of the current source/config tree (`src/`, `api/`, `apps/ios/`, `tests/`, `scripts/`)
  finds the anon-key literal only in `src/data/supabase.json`; `src/lib/supabaseConfig.js`,
  `api/_lib/supabaseConfig.js` and `tests/supabaseConfig.js` read it, and iOS `AppConfig` reads the bundled copy.
  `BanbeApp.app/supabase.json` is present after `xcodegen generate` + build. Generated `dist/`, the gitignored
  `.env`, and separate git worktrees also contain the key by design/independently, not as app source copies. A direct
  import of the API wrapper and `node --check` on every changed JS file passed.
- Payment document — a query-only `?token=` request now returns `401 AUTH_REQUIRED`; a bearer header reaches id
  validation (`400 VALID_DOCUMENT_REQUIRED` for a bad id), so the header path is intact. No code emits the caller's
  Supabase access token in a `/api/payment-document` URL; uploaded files keep their 600-second Storage signed-URL
  token. iOS sets `Authorization: Bearer` on the web view request.
- Public suite after these changes — **53 passed, 9 failed**, the same nine listed in the table.
- iOS: `xcodegen generate` then `xcodebuild -scheme BanbeApp -destination 'generic/platform=iOS Simulator'` —
  **exit 0**, `BUILD SUCCEEDED`, 0 `error:` lines. The new `BanbeAppTests/AppConfigTests` reads both values from
  the bundled JSON on the simulator (see below). No Xcode UI test was run.
- iOS runtime config — `AppConfigTests.testSharedSupabaseConfigIsBundledAndReadable`: **1/1 pass**; it asserts
  `AppConfig.supabaseURL` is a valid URL and `AppConfig.supabaseAnonKey` is non-empty and JWT-shaped, without
  printing the key. This exercises `Bundle.main` reading `supabase.json` in the app process.
- Code graph: **refreshed** — `graphify update .` then `node scripts/second-brain-code-graph.mjs`, both exit 0.
  The first attempt was stopped after 15 minutes without output; the second completed at 16:01.
  `docs/second-brain/graph/*` now describes the cut code.
- Not run: the full root Playwright suite and its Firefox/WebKit projects (needs the signed-in test account and
  service key), the 9 remaining stale public specs were not repaired, the iOS UI tests, an authenticated
  `/api/payment-document` render (needs a real session), a Vercel build/deploy (the API config import was checked
  with Node and an esbuild bundle), and any device check. Production was not touched.
