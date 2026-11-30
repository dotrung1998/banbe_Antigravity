# VN market research for banbe iOS widgets, Live Activities, push (2026-11-30)

Method: ~10 web searches. Vietnam-specific, push/widget-specific data is THIN. Most "facts" below are
news/marketing-blog level, not rigorous surveys. [judgement] marks my own inference. Treat everything as
hypotheses to A/B test with banbe's own cohorts.

## 1. iPhone / iOS share

- Statcounter (web traffic, mobile OS): iOS about 39% of Vietnam mobile traffic, Android about 61% (June 2026
  snapshot). Traffic share, not device share. https://gs.statcounter.com/os-market-share/mobile-/viet-nam
- Statista (citing Statcounter): Android largest in 2025, iOS second.
  https://www.statista.com/statistics/928956/vietnam-mobile-os-market-share/
- Counterpoint Q1 2025: market -5% YoY, Samsung led (28%), Apple shipments +37% YoY, fastest of the top group.
  https://counterpointresearch.com/en/insights/vietnam-smartphone-market-q1-2025
- Canalys (via press): Apple passed Xiaomi to be #2 in Q2 2025.
  https://vneconomy.vn/apple-da-chiem-cho-cua-xiaomi-thanh-hang-dien-thoai-ban-chay-thu-hai-tai-viet-nam.htm
- iPhone 16 Pro Max was the only premium phone in Vietnam's top 5 in Q1 2025; 20M VND+ segment is Apple-dominated.
  https://e.vnexpress.net/news/tech/tech-news/iphone-16-pro-max-only-premium-smartphone-in-vietnam-top-5-4896981.html
- NOT FOUND: iPhone share by age or by HCMC/Hanoi; iOS version split (Statcounter has a page, figures not
  retrievable here). A Báo Pháp Luật piece (Sept 2026) claims Apple share dropped around the iPhone 18 launch;
  unverified. https://doanhnhan.baophapluat.vn/thi-phan-sut-giam-apple-tim-luc-day-tu-dong-iphone-18-va-phien-ban-gap-duo.html
- [judgement] Nationally iOS is a minority (~4 in 10 web traffic) but urban, 18-35, event-going, higher-income users
  skew far more iPhone. banbe's iOS-only widgets reach the right segment, not the mass market. Check the real iOS
  version split in banbe's own analytics before choosing a deployment target; Live Activities need iOS 16.1+,
  interactive widgets 17+, controls 18+.

## 2. Phone habits, apps, widgets

- DataReportal Jan 2025: ~127M mobile connections (126% of population), 76.2M social identities.
  https://datareportal.com/reports/digital-2025-vietnam
- Facebook is the most-cited platform, then Zalo, then YouTube (Decision Lab via Statista, Q3 2025). Gen Z/Y primary
  app was Facebook in Q2 2024 (n=439 Gen Z, small). TikTok reaches 80%+ of Gen Z (older data). A 2025-26 industry
  report says Zalo is overtaking YouTube in Gen Z's top-3 and Facebook is losing appeal with them.
  https://statista.com/statistics/1428180/vietnam-leading-primary-social-media-apps-by-generation
  https://vietnamnet.vn/en/digital-landscape-shows-shift-toward-experience-led-competition-report-says-2493816.html
- Zalo: ~74.7M active users, 87% usage (Infobip). Zalo notification/ZNS is a parallel reminder channel to push.
  https://www.infobip.com/zalo
- Locket Widget: widely described by VN retailers (FPT Shop, Thế Giới Di Động, GearVN) as a Gen Z phenomenon since
  2022 and "hot app of 2023", home-screen photo widget. No VN download numbers found. Still a useful precedent: VN
  Gen Z does put social/photo widgets on the home screen.
  https://fptshop.com.vn/tin-tuc/danh-gia/locket-la-gi-162675
- Lunar-calendar widgets: "Lịch Việt - Lịch Vạn Niên" shows 15M+ downloads on its App Store page; vLunar and
  Lịch Việt 4.0 also have widgets. Tết countdown widgets are taught in mainstream guides (CellphoneS, TheDayBefore
  app). https://apps.apple.com/sc/app/6749473194
  https://cellphones.com.vn/sforum/cach-them-widget-countdown-tet
- NOT FOUND: % of VN iPhone users with any widget, notification-fatigue surveys, per-app notification opt-out rates.
- [judgement] Home screen is crowded with Zalo/Messenger/FB/TikTok/Shopee/Grab/MoMo/banking badges. Expect low
  tolerance for banbe pushes that are not tied to a ticket or a friend. The countdown + lunar widget habit is real,
  so a "days until your night" countdown fits an existing behaviour.

## 3. Copy tone

Honest gap: searches found no documented Shopee/Grab/MoMo/Highlands/TCH/Ticketbox push copy teardown. Only generic
sources:
- Generic benchmarks: keep titles ~48 chars, body ~100; emoji lift engagement if sparing; deadline/FOMO phrasing is
  common. (Netcore, Adjust VN: https://www.adjust.com/vi/blog/how-to-develop-a-successfull-push-notification-strategy/)
  Test whether translated "Limited / Hurry" patterns work in Vietnamese, per the sources.
- Gen Z language: slang makes brands sound conversational (Vifon "xài đồ ELM" etc.), but forced Gen Z-speak can
  backfire; Gen Z trusts spontaneous community content over polished ads; authenticity wins.
  https://advertisingvietnam.com/article/xu-huong-su-dung-slang-trong-chien-luoc-marketing-vifon-viet-nam-dung-tu-long-trong-chien-dich-quang-ba-bo-gia-vi-toan-nang-tren-mang-xa-hoi-elm-tro-thanh-cum-tu-long-cua-nam-tai-giai-wechoice-award-2023-p25083
  https://vietcetera.com/vn/doc-vi-gen-z-loi-giai-cho-bai-toan-hoc-bua-cua-nganh-truyen-thong-va-quang-cao
  Gen Z spelling variants ("khum", "hong", "ko") exist: https://24hmoney.vn/news/giai-ma-cac-ngon-ngu-cua-gen-z-c53a1389759.html
- NOT FOUND: data on diacritics vs no-diacritics in push, "bạn/mình/cậu" preference, social-proof copy results.
- [judgement] Always write WITH diacritics (iOS renders them fine; no-diacritics reads as spam or old SMS).
  Pronouns: system/ticket messages neutral and short, no pronoun or "bạn". Social/community lines can use warmer
  "mình"/"tụi mình" (banbe's own voice) but avoid heavy slang; at most one slang word and never in transactional
  pushes (hold expiring, QR ready). 0-1 emoji, functional (a pin, a clock), not decorative. Verify banbe copy
  against the app's existing no-dash/no-semicolon copy rule (note 57).
- [judgement] Social proof should be real and specific: "3 người bạn đã giữ chỗ" only for actual follows/contacts;
  "còn 2 chỗ" only from real seat counts (the app already tracks `seats_remaining`, note 50 warns it is not always
  decremented: do not publish it in a widget until verified). Fake urgency in a market already used to Shopee-style
  countdowns will be read as noise.

## 4. Timing and cultural calendar

- Generic benchmark (Batch 2025, 800B messages, cross-market): opens 4.5-5.1% for 8:00-19:00 sends, falling hourly
  to 3.2% at 23:00; triggered/contextual pushes 14.4% vs 4.19% generic. Not VN-specific.
  https://doc.batch.com/guides-and-best-practices/orchestration/what-is-the-best-time-to-send-push-notifications
- VN marketing blogs (not studies): lunch 11:30-13:30 and evening 19:30-21:00 are peak; TikTok peak ~18-20h;
  parents online after 21h. https://www.misaeshop.vn/?p=8859 https://www.misaeshop.vn/?p=25953
  [judgement] Consistent with banbe's event cadence: "tonight" nudges at 11:30-13:30, reminders ~2-3h before,
  "this weekend" on Thu/Fri evening. Do not send promotions after ~22:00 local; send in the event's venue time zone
  (banbe has per-event `tz`; US users must not get VN-time pushes).
- Tháng cô hồn (7th lunar month): avoids weddings, groundbreakings, openings, large purchases; one Hải Phòng
  dealer reports at least -20% sales; since 2022 reports say the barrier is fading (some +10-15%), and experts say
  no proof, it is a purchase-avoidance mindset. https://vnexpress.net/kieng-thang-co-hon-4496971.html
  https://vnbusiness.vn/thang-co-hon-giam-gia-hang-hoa-de-keo-khach.html (2026's ended in Aug/Sept.)
  [judgement] Low risk for casual events, but do not use "khai trương / grand opening / lucky" framing then, and
  expect softer demand for pop-up "launches". Next 7th lunar month: use a lunar-calendar library, never hard-code.
- Lunar/Tết: Tết countdown and lunar-date widgets are an established habit (section 2). [judgement] Offer a
  lunar date line (e.g. "15 âm lịch") on event widgets as an option; around Tết (late Jan-Feb) switch to a quieter
  tone, avoid pushes on mùng 1-3 unless ticket-critical.
- Colours/numbers (general cultural knowledge; I did not source them via search, so treat as [judgement]):
  red/gold = luck and celebration, white/black = mourning; 4 (tử) is avoided, 8 liked, 9 and 6 fine. Practical:
  no black-and-white-only or white-flower imagery for "event cancelled" cards; do not display "4" as a hero
  count or "4 chỗ còn lại" in a lucky-red style; red is an alert colour in banbe, but red + gold on VN screens
  reads festive, so keep alert red distinct from banbe's `alert` token meaning. Use "Cancelled/Huỷ" in neutral
  tones, never ominous ones.

## 5. Lock-screen privacy

- iOS offers "Show Previews: Always / When Unlocked / Never"; VN tech press (FPT Shop, 24hStore) teaches hiding
  message content, which means users know and use it. https://fptshop.com.vn/tin-tuc/thu-thuat/an-noi-dung-tin-nhan-tren-iphone-207832
  https://plo.vn/ky-nguyen-so/2-cach-giup-ban-han-che-bi-lo-thong-tin-khi-xai-iphone-post623552.html
- VN users receive banking balance-change (biến động số dư) notifications on lock screens daily, so seeing
  money details on a lock screen is normalised, but no source on QR tickets specifically. NOT FOUND: any survey
  on ticket QR on lock screen.
- [judgement] A QR on the lock screen or in a visible widget invites shoulder-surfing and screenshots, and
  banbe's QR is the entry credential (and the per-attendee names/DOB are PII, note 27). Default: lock-screen
  widget shows event name/time/countdown only; QR appears only when device is unlocked (use
  `.privacySensitive()`/redaction in widgets, which iOS hides on a locked device when Show Previews is off) or
  after tapping into Face ID. Live Activity: do not put full QR or attendee names; show "Vé sẵn sàng · mở để quét".
  Prices/amounts: omit or optional; refunds/disputes never on lock screen. Offer a settings toggle "Hiện chi tiết
  trên màn hình khoá".

## Design-actionable summary

1. iOS = ~39% of VN web traffic but heavily urban/young; target urban event-goers, still verify iOS version split.
2. Countdown + lunar-date widgets are an existing VN habit: ship "N ngày nữa" countdown as the hero widget.
3. Competing notification noise is huge (Zalo/FB/TikTok/Shopee/banks): only send tied to a ticket/hold/host.
4. Triggered pushes beat generic ones ~3x (14.4% vs 4.2%, cross-market): lean on hold-expiry, doors-open, QR-ready.
5. Window: 11:30-13:30 and 19:30-21:00 local; quiet after ~22:00; use event venue time zone.
6. Copy with diacritics, light warm tone, at most one emoji; transactional pushes plain.
7. Social proof/scarcity only with real data; seats_remaining must be verified first.
8. Lock screen: no QR, names, DOB or amounts while locked; reveal after unlock; add a privacy toggle.
9. Lunar-aware: optional âm lịch line; quiet around Tết; no "khai trương/lucky" framing in tháng 7 âm.
10. Avoid the number 4 as a styled hero figure and avoid mourning-looking (white/black) cancel states.
11. Zalo ZNS is a likely parallel reminder channel for non-push users [judgement; out of scope].
12. Most numbers here are thin: instrument banbe's own opt-in, open and widget-install rates before tuning.
