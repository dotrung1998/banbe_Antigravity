# iOS widgets, AOD, StandBy, Live Activities, notifications: spec sheet for mockups

Target iOS 26 (Liquid Glass), fallback iOS 17/18. Units are pt (CSS px at 1x).
Legend: **[HIG]** = read from Apple HIG on 2026-11-30. **[~]** = approximate / from memory or community sources, verify in Xcode before pixel-locking.

Sources
- Widgets HIG: https://developer.apple.com/design/human-interface-guidelines/widgets
- Live Activities HIG: https://developer.apple.com/design/human-interface-guidelines/live-activities
- Always On HIG: https://developer.apple.com/design/human-interface-guidelines/always-on
- Notifications HIG: https://developer.apple.com/design/human-interface-guidelines/notifications
- Managing notifications HIG: https://developer.apple.com/design/human-interface-guidelines/managing-notifications
- WidgetKit: https://developer.apple.com/documentation/widgetkit , ActivityKit: https://developer.apple.com/documentation/activitykit
- Optimizing for accented rendering + Liquid Glass: https://developer.apple.com/documentation/widgetkit/optimizing-your-widget-for-accented-rendering-mode-and-liquid-glass
- WWDC23 10184 (Live Activities), WWDC26 223 (Live Activities): https://developer.apple.com/videos/play/wwdc2026/223/

## 1. Home screen + Lock Screen widget sizes

HIG table "iOS dimensions" [HIG], by portrait screen size:

| Screen | Small | Medium | Large | Circular | Rectangular | Inline |
|---|---|---|---|---|---|---|
| 430x932 (Plus / Pro Max 15-16) | 170x170 | 364x170 | 364x382 | 76x76 | 172x76 | 257x26 |
| 393x852 (iPhone 15/16) | 158x158 | 338x158 | 338x354 | 72x72 | 160x72 | 234x26 |
| 390x844 | 158x158 | 338x158 | 338x354 | 72x72 | 160x72 | 234x26 |
| 375x812 (mini) | 155x155 | 329x155 | 329x345 | 72x72 | 157x72 | 225x26 |

Not in the HIG table (screens 402x874 Pro, 440x956 Pro Max), so estimates [~]:

| Device | Small | Medium | Large | Circular | Rectangular | Inline |
|---|---|---|---|---|---|---|
| iPhone 16/17 Pro 402x874 | ~162x162 | ~346x162 | ~346x366 | ~76x76 | ~172x76 | ~257x26 |
| iPhone 16/17 Pro Max 440x956 | ~170x170 | ~364x170 | ~364x382 | ~76x76 | ~172x76 | ~257x26 |

Use 402x874 phone frame; scale grid by the 393 row if you want a conservative design (widgets are laid out in a 4-column grid; small = 2x2, medium = 4x2, large = 4x4 cells, ~16 pt gutters) [~].

- systemExtraLarge: iPad only (also Mac/visionOS). Not for iPhone.
- Home Screen corner radius: ~22 pt on small (about 21.5 at 158 pt) and scales with size; concentric with the 16 pt margin. In code use `ContainerRelativeShape` rather than hard-coding [HIG + ~]. Icon-grid radius for comparison ~ 13.5 pt per 60 pt icon.
- Margins [HIG]: 16 pt standard; 11 pt for tight inner groups (buttons, background shapes); smaller on Lock Screen and StandBy.
- Text [HIG]: system font, 11 pt minimum; Dynamic Type Large to AX5 supported. Prefer SF Pro, SF Symbols. Large numerals 28-34 pt semibold/bold [~]; headline 15-17 pt; caption 11-13 pt.

### Lock Screen accessories [HIG sizes above]
- accessoryCircular 72-76 pt circle, accessoryRectangular ~160-172 x 72-76, accessoryInline ~234-257 x 26 (single line, text + SF Symbol only, no images/color).
- Placement [~]: inline sits directly above the clock (next to the date, a single row); the circular/rectangular row sits below the clock, up to 4 circular, or 2 circular + 1 rectangular, or 1 rectangular wide row (two rows not allowed for rectangular + inline mixing; rectangular takes 2 slots).
- Lock Screen widgets are always vibrant (monochrome, translucent material over the wallpaper). In iOS 26 the clock gets Liquid Glass and can be large ("Glass" or "Solid" clock styles) [~].

## 2. Rendering modes [HIG]

| Mode | Where | Design implication |
|---|---|---|
| Full color | Home Screen light/dark, Today View, StandBy (background removed), CarPlay | Normal design; backgrounds, photos, brand color OK |
| Accented (tinted, iOS 18) | Home Screen when user picks Tinted | System splits view into accent group + primary group (`widgetAccentable`), tints both white or the picked tint, desaturates images. Do not rely on color for meaning |
| Clear (iOS 26) | Home Screen when user picks Clear | System desaturates, adds translucency, highlights and Liquid Glass material. Treat like accented: simple glyphs, high contrast, no photographic hero |
| Vibrant | Lock Screen, StandBy Night Mode | Monochrome; pixel opacity controls blur-material strength; full-opacity white/light gray for primary, darker gray for secondary; no photos, no colored fills |

Rules: avoid full-color images in tinted/clear modes (they get desaturated or look out of place); convey meaning with text + icon not color alone; widget background should be "removable" for StandBy.

## 3. Always-On Display (AOD) [HIG Always On + Live Activities]

- iPhone 14 Pro and later: when the phone is face up/idle, the Lock Screen stays on dimmed at a reduced refresh rate (1 Hz) with luminance cut sharply; wallpaper dims/darkens (iOS 16+; on iOS 26 the wallpaper dims strongly while the clock, widgets, Live Activities and notifications stay visible) [~ for specifics].
- Widgets and Live Activities remain visible with reduced luminance; colors are adapted by the system. Tint colors and light-colored fills lose contrast; verify contrast.
- No animation in AOD for Live Activities (system does not run animations) [HIG].
- Notifications still arrive in AOD; tapping the display wakes it.
- Privacy: redact sensitive info (balances, health); keep glanceable info where useful (flight arrival, ride arrived). Users can turn AOD off.
- Layout: keep it stable on enter/exit; dim secondary text, remove rich images/large fills, infrequent subtle updates (e.g. only update score on change).
- Mockup "phone off/dimmed" look: near-black (#000 to #0A0A0C) wallpaper at ~10-20% brightness, clock + widgets in dim gray-white (~55-70% white), no color fills, Live Activity bar with muted colors, status icons faded [~].

## 4. StandBy [HIG Widgets, Live Activities]

- Landscape, charging, locked. Two small system widgets side by side, scaled up (about 2x; each ~ half-screen) to fill the screen; background removed; also clock and photo pages [HIG + ~].
- Smaller margins; large text, minimal rich imagery; mark background removable.
- Night Mode: in low light the system renders monochrome red tint (vibrant mode) [HIG]. Check contrast with red-only palette.
- Live Activity in StandBy: minimal presentation by default; tap opens Lock Screen presentation scaled 2x, custom background color extended to the full screen; default background blends with bezel; keep standard margins [HIG].
- Smart Stack in StandBy rotates widgets; relevant widgets surface automatically [~].

## 5. Live Activities [HIG]

Official iOS dimensions table:

| Screen | Compact (each of leading/trailing) | Minimal | Expanded | Lock Screen | Limited width |
|---|---|---|---|---|---|
| 430x932 | 62.33x36.67 | 36.67-45 x 36.67 | 408 x 84-160 | 408 x 84-160 | 28x28 |
| 393x852 | 52.33x36.67 | 36.67-45 x 36.67 | 371 x 84-160 | 371 x 84-160 | 28x28 |
| 402x874 (Pro, ~) | ~52-54x36.67 | 36.67-45x36.67 | ~380 x 84-160 | ~380 x 84-160 | 28x28 |

- Max Lock Screen height 160 pt; min 84 pt; height can change dynamically.
- Lock Screen standard layout margin 14 pt (align with notifications) [HIG]. Lock Screen banner radius ~ 24-26 pt [~].
- Dynamic Island pill idle ~ 126x37 pt (iPhone 15/16 Pro), top inset ~ 11 pt [~]. Expanded island width ~ screen minus 2x~11 pt, corner radius ~ 44 pt [~]. Island background always opaque black; cannot customize. Dark mode key line tint is customizable.
- Presentations: compact (leading + trailing flank the camera, one activity), minimal (up to 3 activities, one attached, others detached circle/oval), expanded (long press or system alert; regions leading, trailing, center, bottom), Lock Screen, StandBy (minimal, tap = 2x Lock Screen).
- Text: large, medium weight or heavier; small text sparingly. Logo mark without container, never the full app icon. No ads/promos.
- Limits [HIG + ~]: for tasks not exceeding 8 hours; the activity can run up to 8 h active, then ends; stays on Lock Screen up to 4 h after ending (total 12 h) [HIG says "up to four hours" after end]; dismissal policy custom (15 to 30 min recommended). Dynamic Island removal on end is immediate.
- Updates: update only when content changes; alerts (screen lights, expanded island/banner, sound) only for essential events; don't also send a push for the same update. Updates via ActivityKit local or push (APNs liveactivity type); payload ~4 KB; budget throttled by priority [~]. Animations max 2 s.
- Interactive: one button/toggle max (App Intents); deep link to precise screen.
- Good banbe cases: seat-hold countdown (30 min), "tickets confirm in N min" / host confirm 1 h, event starts in 1h / countdown to doors, ticket at the door (QR big on Lock Screen, redacted), check-in status, refund progress.

## 6. Notifications

Anatomy [HIG + ~]:
- Banner on iOS 26: Liquid Glass rounded rectangle (radius ~ 26-28 pt), ~ 14 pt inner padding, app icon 38-40 pt rounded square at leading edge (communication notifications: sender avatar with small app icon badge), title bold 15 pt, optional subtitle 15 pt, body 15 pt up to ~4 lines (system truncates; ~ 4 lines banner, more when expanded), time ("now", "5m ago") top right in secondary 13 pt, optional thumbnail (attachment) trailing ~ 44-48 pt square, expanded long-press view with media and up to 4 action buttons (HIG: up to four) [HIG for 4].
- Title: short, title case, no trailing punctuation; body: complete sentences, sentence case; never repeat app name/icon [HIG].
- Hidden previews: body placeholder generic ("New comment") [HIG].
- Interruption levels (UNNotificationInterruptionLevel): passive (no sound/light, goes to Notification Center), active (default), time-sensitive (breaks through Focus/Scheduled Summary; needs entitlement; appears with a time-sensitive label), critical (overrides mute/DND; needs special Apple entitlement; not for banbe) [~ from UserNotifications docs].
- Communication notifications: sender avatar + name via INSendMessageIntent; for host/guest chat on banbe [~].
- Grouping: `threadIdentifier` groups by event; summary argument ("+3 more notifications"); Scheduled Summary bundles non-urgent (passive) ones; Notification Center stacks [~].
- Actions: up to 4, short title-case verbs with SF icon, non-destructive preferred, no "Open app" action [HIG].
- Rich: Notification Service Extension for image/media attachments; Notification Content Extension for custom expanded UI [~].
- Apple Intelligence summaries (iOS 18.1+/26): the system may summarise stacked notifications in an italic-less condensed line with a small sparkle icon; keep first sentence self-contained, avoid emoji-only or ambiguous openers so summaries stay accurate [~].
- Best practice [HIG]: concise, timely, no duplicate pushes for the same thing, no sensitive data, don't command in-app tasks, badge only unread count, use foreground handling in-app, use alerts not notifications for errors.

## 7. Interactive widgets, Smart Stack, controls

- iOS 17: Button and Toggle in widgets via App Intents (`Button(intent:)`), no scrolling, no text input; keep one primary action [~].
- Smart Stack: stack of widgets of one size that rotates by relevance; supply `TimelineEntryRelevance` / `RelevantContext`; iOS 17+ "widget suggestions" [~].
- Control Center controls (iOS 18): ControlWidgetButton/Toggle, 1x1 / 2x1 / 2x2 [~]; also Lock Screen bottom two slots and Action button. Square glass tile, SF Symbol + label.
- Deep links: `widgetURL` (one per widget) or `Link` in medium/large; tap opens exact event.

## 8. Glanceability guidance

- Min text 11 pt (widgets); use semibold+ for key info; Live Activity medium weight or heavier.
- 1 key fact + 1 action per small widget; 2-3 rows medium; list of up to 3-4 events large.
- Provide placeholder/redacted (`.redacted(reason: .placeholder)`, `privacySensitive()`) variant when locked; never show tickets/QR/payment details on Lock Screen without protected data check.
- Use color + icon + text (never color only) given tinted/clear/vibrant modes.
- Dynamic Type must not clip; test AX sizes.

## Glass look for CSS [~]
- Liquid Glass chip: `background: rgba(255,255,255,0.18); backdrop-filter: blur(24px) saturate(180%); border: 1px solid rgba(255,255,255,0.35); box-shadow: inset 0 1px 0 rgba(255,255,255,0.5), 0 8px 24px rgba(0,0,0,0.18)`.
- Notification banner (dark wallpaper): rgba(255,255,255,0.16) fill + blur 30 px; light mode rgba(255,255,255,0.55) with dark text.
- Lock Screen widget vibrant: white at 85% / 55% opacity text on blurred wallpaper, no fills.
- Clear/tinted home widget: grayscale glyphs, tint #FFFFFF or accent, translucent glass fill.
