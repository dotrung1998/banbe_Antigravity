Write a UI/UX review kit for "banbe", a Vietnamese event-booking app, day-5 prototype (`docs/prototypes/day-05-roles/`). Five clusters: onboarding, discover, event, me, host. Same screens and data, a role layer: guest, member, host, manager, finance, lane lead, helper, admin. The prototype is static HTML/CSS/JS; the band is now one shared component: kicker `Vai · <role>`, role name bold, one sentence of permission, a 44 px outlined `Bảng quyền` button; 390 px is two rows (62–71 px), ≥700 px one row (63 px); host adds four permission chips. The owner's earlier complaint: the old me band had a 3 px clay left stripe, uppercase `VAI · THÀNH VIÊN`, a duplicated "Bạn là thành viên", and an underlined `Bảng quyền` link at the bottom right; it looked like a pasted blockquote. It is fixed.

Do not read files and do not use tools. Use this context. Return ONLY the markdown below, no preamble, English prose with Vietnamese UI strings, maximum 900 words:

## 1. Personas (5)
Five people who actually use banbe, each with: goal on this screen, what they look at first, the failure they would report, and the one sentence they would say. Cover: a first-time guest on an iPhone; a returning member who has booked twice; a host running a 120-seat supper club; a Finance team member doing a door shift; a banbe admin.

## 2. One role-band brief
What the shared band must say, what it must never look like, placement, how it wraps at 390 / 834 / 1194 / 1440, its one action, and how permission is signalled without colour alone. Implementable in HTML/CSS, no framework.

## 3. Twelve-point checklist
Numbered, each with a pass/fail criterion: hierarchy, duplication, alignment/grid, contrast >= 4.5:1, 44 px targets, text-not-colour, Vietnamese copy tone (no dash-separated idea strings), empty/blocked states, consistency across five clusters, keyboard/focus, reduced motion, overlap/print/long text. Make every criterion testable.
