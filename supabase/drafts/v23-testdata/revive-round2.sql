-- v2.3 test data · round 2 (2026-12-03): make the real app's catalogue live again.
-- Round 1 (group-ab-revive.sql, 2026-11-13) put the catalogue on 13 Nov – 3 Dec; that window has
-- now passed (34 ended / 1 live / 1 cancelled at 22:16 venue time), so the app lists nothing upcoming.
--
-- NOT a migration (not in the chain). Run with: supabase db query --linked -f <this file>
-- This file ends in ROLLBACK (dry run). The apply copy swaps the last line for COMMIT.
--
-- What changes: events.event_date, events.starts_at and events.status only.
-- event_time, end_time, end_open, tz, price, capacity, photos, bookings, refunds, disputes, chats and
-- attendees are NOT touched. No DELETE.
-- starts_at follows migration 195's rule: (event_date + event_time) AT TIME ZONE tz
-- (event_time stays each event's own wall-clock time; move the DAY, not the time).
--
-- Deliberately NOT planned, and left exactly as they are:
--   test-s-ki-n-8444c8  11 bookings, 5 refund claims, 6 closed disputes — the record must stay closed
--   aeie                open refund claim, 1 confirmed + 1 cancelled booking; its clone aeie-2 stands in
--   sonmai              cancelled with its cancelled bookings; its clone sonmai-2 stands in
-- banrieng stays visibility = 'invite' on purpose (note 21).
--
-- Rollback: supabase/rollbacks/v23_testdata_revive2_rollback.sql (exact old date and status per key).

BEGIN;

-- d = days after the venue's today (Asia/Ho_Chi_Minh 2026-12-03 22:16 at write time), so the plan
-- covers Fri 4 Dec → Thu 24 Dec: at least one event every day, three each Saturday, tonight excluded
-- because the venue day is nearly over.
CREATE TEMP TABLE v23_plan (key text PRIMARY KEY, d int) ON COMMIT DROP;
INSERT INTO v23_plan VALUES
  ('giayin',      1),  -- Fri 4 Dec 16:00  gallery
  ('bangcoi',     1),  -- Fri 4 Dec 20:00  music
  ('vaicu',       2),  -- Sat 5 Dec 14:00  fashion
  ('compound',    2),  -- Sat 5 Dec 17:00  fashion
  ('jazzgac',     2),  -- Sat 5 Dec 21:00  music
  ('chieucham',   3),  -- Sun 6 Dec 15:00  music
  ('khongnguoi',  3),  -- Sun 6 Dec 17:00  gallery
  ('phokhuya',    4),  -- Mon 7 Dec 23:00  supper
  ('motlop',      5),  -- Tue 8 Dec 19:30  fashion
  ('noigiay',     6),  -- Wed 9 Dec 19:00  gallery
  ('pianomuon',   7),  -- Thu 10 Dec 22:00 music
  ('aodaimoi',    8),  -- Fri 11 Dec 19:00 fashion
  ('dembass',     8),  -- Fri 11 Dec 22:00 music
  ('chophien',    9),  -- Sat 12 Dec 16:00 pop-up
  ('bunchay',     9),  -- Sat 12 Dec 18:30 supper
  ('tranhtoi',    9),  -- Sat 12 Dec 20:00 music
  ('saxsang',    10),  -- Sun 13 Dec 10:00 music
  ('gomxanh',    10),  -- Sun 13 Dec 18:00 gallery
  ('comnha',     11),  -- Mon 14 Dec 19:30 supper
  ('phimcu',     12),  -- Tue 15 Dec 17:00 gallery
  ('bepnho',     13),  -- Wed 16 Dec 19:00 supper
  ('maydo',      14),  -- Thu 17 Dec 15:00 fashion
  ('sonmai-2',   15),  -- Fri 18 Dec 18:30 gallery
  ('bandai',     15),  -- Fri 18 Dec 19:00 supper
  ('aeie-2',     16),  -- Sat 19 Dec 16:00 fashion
  ('banrieng',   16),  -- Sat 19 Dec 19:30 supper (invite-only)
  ('orbit',      16),  -- Sat 19 Dec 20:00 fashion
  ('phong302',   17),  -- Sun 20 Dec 15:00 gallery
  ('vuonsau',    17),  -- Sun 20 Dec 18:00 supper
  ('canhchua',   18),  -- Mon 21 Dec 19:00 supper
  ('vungtrang',  19),  -- Tue 22 Dec 18:00 gallery
  ('modular',    20),  -- Wed 23 Dec 21:30 music
  ('fanci',      21);  -- Thu 24 Dec 19:00 fashion

CREATE TEMP TABLE v23_before ON COMMIT DROP AS
SELECT e.id, e.key, e.status, e.event_date, e.event_time, e.starts_at, e.tz
  FROM events e JOIN v23_plan p ON p.key = e.key;

CREATE TEMP TABLE v23_badges_before ON COMMIT DROP AS
SELECT count(*) AS n FROM reward_user_badges;

-- Guards: the whole plan must match real rows, only ended/live rows may be revived, and every one of
-- them must currently follow the 195 rule (the rollback recomputes starts_at from date + time + tz).
DO $$
DECLARE v_bad text;
BEGIN
  IF (SELECT count(*) FROM v23_before) <> (SELECT count(*) FROM v23_plan) THEN
    RAISE EXCEPTION 'plan/key mismatch: % planned, % found',
      (SELECT count(*) FROM v23_plan), (SELECT count(*) FROM v23_before);
  END IF;
  SELECT string_agg(key || '=' || status, ', ') INTO v_bad
    FROM v23_before WHERE status NOT IN ('ended', 'live');
  IF v_bad IS NOT NULL THEN RAISE EXCEPTION 'refusing: not ended/live: %', v_bad; END IF;
  SELECT string_agg(key, ', ') INTO v_bad
    FROM v23_before
   WHERE starts_at IS DISTINCT FROM ((event_date + event_time) AT TIME ZONE tz);
  IF v_bad IS NOT NULL THEN RAISE EXCEPTION 'refusing: starts_at != date+time at tz: %', v_bad; END IF;
END $$;

WITH d AS (
  SELECT p.key, (now() AT TIME ZONE b.tz)::date AS today
    FROM v23_plan p JOIN v23_before b USING (key)
), t AS (
  SELECT d.key, d.today + p.d AS new_date FROM d JOIN v23_plan p USING (key)
)
UPDATE events e
   SET event_date = t.new_date,
       starts_at  = (t.new_date + e.event_time) AT TIME ZONE e.tz,
       status     = 'live'
  FROM t
 WHERE e.key = t.key;

-- After state in one row: how many live public events are still ahead of the venue's now.
SELECT count(*) FILTER (WHERE status = 'live') AS live_total,
       count(*) FILTER (WHERE status = 'live' AND visibility = 'public'
                          AND starts_at > now()) AS live_public_upcoming,
       min((starts_at AT TIME ZONE tz)::date) FILTER (WHERE status = 'live') AS first_live_day,
       max((starts_at AT TIME ZONE tz)::date) FILTER (WHERE status = 'live') AS last_live_day
  FROM events;

-- Diff, venue time (the CLI prints the LAST statement's result only). Nothing may start soon enough
-- for 167 to end it again (it ends live events 12 h after their start): too_soon must be false everywhere.
SELECT p.d, b.key,
       b.status || ' → ' || e.status AS status,
       to_char(b.starts_at AT TIME ZONE b.tz, 'Dy DD Mon HH24:MI') || ' → ' ||
       to_char(e.starts_at AT TIME ZONE e.tz, 'Dy DD Mon HH24:MI') AS venue_time,
       (e.starts_at < now() + interval '2 hours') AS too_soon,
       (SELECT n FROM v23_badges_before) AS badges_before,
       (SELECT count(*) FROM reward_user_badges) AS badges_after
  FROM v23_before b JOIN events e ON e.id = b.id JOIN v23_plan p ON p.key = b.key
 ORDER BY e.starts_at;

ROLLBACK;
