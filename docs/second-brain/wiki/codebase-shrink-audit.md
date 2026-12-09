# Codebase shrink audit — how to repeat it

The 2026-12-09 pass (`.claude/notes/102-codebase-shrink-audit.md`) removed ~800 lines of provable dead code
without changing a screen, route, RPC or policy, and added one small hardening: a per-instance rate limiter on the
three email-sending auth actions (IP + address key, `x-real-ip` only, fail-open when the IP is unknown). The same
pass closed two carried findings: the public Supabase config now has one source, and `/api/payment-document` takes
the caller's token only from the `Authorization` header. This note records the method so the next pass is cheaper.

## Tool

```sh
npx -y @el4cteo/shrink-anything@latest scan        # candidates, changes nothing
npx -y @el4cteo/shrink-anything@latest scan --all  # every candidate + why
```

`shrink-anything` counts names, not a call graph. It can miss dead code but never invents it. Its output is a
**lead list**, not a work order:

- It reports `docs/prototypes/**` as dead. That is a deliverable; exclude it.
- It reports UIKit/SwiftUI entry points (`makeUIView`, `updateUIView`, `makeCoordinator`) as dead. The framework
  calls them; they are not dead.
- It reports an exported constant with one textual use as dead even when that use is inside a JSX branch it did not
  read. Always re-grep with the file open.

A `cut -- <check>` run is only safe where the check actually compiles or exercises the language being cut.
Here `npm run build && npm run test:unit` covers web and `api/`, and the iOS app is built with `xcodebuild`.
Never run an automatic cut across Swift with only the web check. On 2026-12-09 only `scan` ran: `cut` would have
tried to edit Swift under a check that cannot compile it.

## The rule used here

A symbol or file may go only if **all** of these are true:

1. No reference in `src/`, `api/`, `apps/ios/`, `scripts/`, `tests/` or config (`vercel.json`, `project.yml`,
   `supabase/config.toml`, Playwright configs).
2. No string, selector, route, `@AppStorage` key, notification name, plist value or xcodegen glob can reach it.
3. A build that compiles its language passes afterwards.
4. The diff is a deletion, not a rename or a re-style.

Not in scope: applied migrations, `docs/prototypes/**`, public API shapes, anything behind a switch that is
currently off.

## After the cuts

- `npm run build`, `npm run test:unit`, the focused Playwright spec for the touched screen, and the iOS build.
- Refresh the code graph: `graphify update .` then `node scripts/second-brain-code-graph.mjs`.
- Write the counts and every deliberate non-change into the note; the next pass should not re-litigate them.

## Closed in the same pass (2026-12-09)

- **One Supabase config.** `src/data/supabase.json` is the only copy of the public project URL and anon key.
  `src/lib/supabaseConfig.js` (web), `api/_lib/supabaseConfig.js` (API), `tests/supabaseConfig.js` (fixtures) and
  the iOS `AppConfig` read it; `apps/ios/project.yml` bundles the JSON. Server and Vite env values still win.
- **No long-lived payment-document session token in a URL.** `api/payment-document.js` ignores `?token=` and reads
  only the bearer header the iOS web view already sends. Uploaded documents keep the 600-second Storage signed
  URL; that short-lived `?token=` is the intended storage credential, not the session token this finding covered.

## Known follow-ups (not done)

- Make the `/api/auth` email limiter global (it is per instance today; no shared store exists without a migration
  or new service, so it stays documented as a limitation).
- Rewrite the 9 stale `tests/public/**` specs. The suite now runs: HEAD and the working tree both report 53 pass /
9 fail after the one regression (a missing `X` glyph in the type sheet) was fixed. The rest are old IDs/copy, not a
browser problem. See note 102 for the HEAD-versus-working-tree table.
- Clear the 3 dev-only `wrangler` → `miniflare` → `ws` advisories; `npm audit --omit=dev` is already clean.
