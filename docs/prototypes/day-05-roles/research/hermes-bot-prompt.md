You are the UI/UX reviewer for "banbe", a Vietnamese event-booking app. Review the day-5 prototype at `docs/prototypes/day-05-roles/` — five clusters (onboarding, discover, event, me, host), each a working mobile+desktop screen with a role layer (guest / member / host / manager / finance / lane lead / helper / admin).

Read these before answering:
- `docs/prototypes/day-05-roles/README.md`
- `docs/prototypes/missions/STANDARD.md`
- `docs/prototypes/questions/day-05.json`
- every `index.html`, `screen.js`, `screen.css` in the five cluster folders, plus `shared/roleband.css`, `host/roles.js`, `host/roles.css`, and the five `notes.md` files
- use `?embed=1&role=<role>#<step>` in the browser if you need to inspect a state (a local server may not be running; read the code instead)

The owner's original complaint was the old "me" role band at 390 px: a 3 px clay left stripe, uppercase `VAI · THÀNH VIÊN`, a duplicated "Bạn là thành viên", a gray sub-line, and an underlined "Bảng quyền" link hanging at the bottom right — it looked like a pasted blockquote. That band has since been replaced by one shared component (`shared/roleband.css`) across all five clusters. Do not just repeat that old finding: judge what is in the files now.

Return ONLY a markdown review kit, no preamble. English prose, Vietnamese UI strings where relevant. Maximum 1400 words.

## 1. Personas (5)
Five people who actually use banbe, each with: goal on this screen, what they look at first, the failure they would report, and the one sentence they would say. Cover: a first-time guest on an iPhone; a returning member who has booked twice; a host running a 120-seat supper club; a Finance team member doing a door shift; a banbe admin.

## 2. One role-band brief
The shared component they would all agree on: what it must say, what it must never look like, placement, how it wraps at 390 / 834 / 1194 / 1440, the one action, and how permission is signalled without colour alone. Keep it implementable.

## 3. Twelve-point review checklist
Numbered, each with a pass/fail criterion: hierarchy, duplication, alignment/grid, contrast >= 4.5:1, 44 px targets, text-not-colour, copy tone (Vietnamese, no dash-separated idea strings), empty/blocked states, consistency across the five clusters, keyboard/focus, reduced motion, and overlap/print/long text. Make each criterion testable.

## 4. Findings in the CURRENT prototype
8–12 concrete findings, most severe first. For each: cluster + step or file:line, what is wrong, which persona/checklist item it fails, severity (P0/P1/P2), and the exact fix direction (no code). Include at least three findings that are NOT about the role band (copy, hierarchy, state, responsive, accessibility). If something is already good, do not invent a problem.

## 5. What to keep
3–5 things the current prototype does well and must not be lost in the fix pass.
