-- Rollback for supabase/drafts/v23-testdata/revive-round2.sql (2026-12-03).
-- Restores events.event_date, events.starts_at and events.status exactly as they were for the 33 rows
-- that script revived. Nothing else is touched, and no other row is referenced.
-- starts_at is recomputed with migration 195's rule, which is what those rows already held before the
-- revive (revive-round2.sql refuses to run otherwise).
-- Run with: supabase db query --linked -f <this file>. It ends in COMMIT; copy it and swap the last line
-- for ROLLBACK to dry-run.
BEGIN;

CREATE TEMP TABLE v23_old (key text PRIMARY KEY, d date, st public.event_status) ON COMMIT DROP;
INSERT INTO v23_old VALUES
  ('giayin',    '2026-11-15', 'ended'),
  ('bangcoi',   '2026-11-14', 'ended'),
  ('vaicu',     '2026-11-14', 'ended'),
  ('compound',  '2026-11-14', 'ended'),
  ('jazzgac',   '2026-11-15', 'ended'),
  ('chieucham', '2026-11-15', 'ended'),
  ('khongnguoi','2026-11-15', 'ended'),
  ('phokhuya',  '2026-11-13', 'ended'),
  ('motlop',    '2026-11-17', 'ended'),
  ('noigiay',   '2026-11-19', 'ended'),
  ('pianomuon', '2026-11-18', 'ended'),
  ('aodaimoi',  '2026-11-27', 'ended'),
  ('dembass',   '2026-11-26', 'ended'),
  ('chophien',  '2026-11-28', 'ended'),
  ('bunchay',   '2026-11-28', 'ended'),
  ('tranhtoi',  '2026-11-30', 'ended'),
  ('saxsang',   '2026-11-29', 'ended'),
  ('gomxanh',   '2026-12-01', 'ended'),
  ('comnha',    '2026-11-23', 'ended'),
  ('phimcu',    '2026-12-02', 'ended'),
  ('bepnho',    '2026-11-21', 'ended'),
  ('maydo',     '2026-12-03', 'live'),
  ('sonmai-2',  '2026-11-24', 'ended'),
  ('bandai',    '2026-11-18', 'ended'),
  ('aeie-2',    '2026-11-20', 'ended'),
  ('banrieng',  '2026-11-21', 'ended'),
  ('orbit',     '2026-11-14', 'ended'),
  ('phong302',  '2026-11-22', 'ended'),
  ('vuonsau',   '2026-11-14', 'ended'),
  ('canhchua',  '2026-11-25', 'ended'),
  ('vungtrang', '2026-11-14', 'ended'),
  ('modular',   '2026-11-13', 'ended'),
  ('fanci',     '2026-11-16', 'ended');

UPDATE events e
   SET event_date = o.d,
       starts_at  = (o.d + e.event_time) AT TIME ZONE e.tz,
       status     = o.st
  FROM v23_old o
 WHERE e.key = o.key;

SELECT e.key, e.status,
       to_char(e.starts_at AT TIME ZONE e.tz, 'Dy DD Mon HH24:MI') AS venue_time
  FROM events e JOIN v23_old o USING (key)
 ORDER BY e.starts_at;

COMMIT;
