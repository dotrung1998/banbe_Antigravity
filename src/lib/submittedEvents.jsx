import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useBanBe } from '../state/BanBeContext.jsx';
import { EVENTS } from '../data/events.js';
import { supabase } from './supabase.js';

// Host-side review tracking (web port of iOS myPendingEvents /
// myNeedsFixEvents, commit 7fd7086).
//
// Reads this account's own events straight from `events` (RLS lets an owner
// read their own pending/draft rows) instead of the realEventsById cache,
// which is only filled once and would never notice an admin approving or
// sending an event back. Polled every 30s (same cadence as iOS) and on tab
// focus, so the badge drops/rises on its own.
//   pending  = status 'review'                           (waiting for admin)
//   needsFix = status 'draft' AND a rejection_reason     (admin sent it back)

const COLS = 'id, name, status, submitted_at, reviewed_at, rejection_reason, withdrawn_at';
const COLS_REMIND = `${COLS}, admin_remind_count, last_admin_reminded_at`;
const POLL_MS = 30000;

export function useSubmittedEvents(enabled = true) {
  const { state: s } = useBanBe();
  const keys = useMemo(() => (s.myOrgEventKeys || []).filter(k => !EVENTS.some(e => e.key === k)), [s.myOrgEventKeys]);
  const keyStr = keys.join(',');
  const [rows, setRows] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const noRemindCols = useRef(false); // migration 148 not applied -> don't retry with those columns

  const refresh = useCallback(async () => {
    if (!enabled || !keyStr) { setRows([]); setLoaded(true); return; }
    const ids = keyStr.split(',');
    const run = (cols) => supabase.from('events').select(cols).in('id', ids).in('status', ['review', 'draft']);
    let res = await run(noRemindCols.current ? COLS : COLS_REMIND);
    if (res.error && !noRemindCols.current) {
      noRemindCols.current = true;
      res = await run(COLS);
    }
    if (res.error) { console.warn('submitted events load failed:', res.error.message); return; }
    setRows(res.data || []);
    setLoaded(true);
  }, [enabled, keyStr]);

  useEffect(() => {
    refresh();
    if (!enabled || !keyStr) return undefined;
    const t = setInterval(refresh, POLL_MS);
    const onVis = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onVis); };
  }, [refresh, enabled, keyStr]);

  const pending = useMemo(() => rows.filter(r => r.status === 'review')
    .sort((a, b) => new Date(b.submitted_at || 0) - new Date(a.submitted_at || 0)), [rows]);
  const needsFix = useMemo(() => rows.filter(r => r.status === 'draft' && (r.rejection_reason || '').trim()), [rows]);
  return { pending, needsFix, total: pending.length + needsFix.length, loaded, refresh };
}

export function useFormatWhen() {
  const { T } = useBanBe();
  const locale = T('vi-VN', 'en-GB');
  return (iso) => (iso ? new Date(iso).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) : '');
}
