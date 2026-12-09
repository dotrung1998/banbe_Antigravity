// Small per-instance limiter for the email-sending auth actions.
//
// Serverless instances do not share memory, so this is defence in depth, not a
// global quota: a botnet spread across instances still gets through. What it
// does stop is one caller looping on one instance. A shared counter (database
// or edge) is the complete fix and needs an infrastructure change.
//
// The key is IP + address, never the address alone: keying on the address would
// let anyone lock a victim out of sign-in by requesting codes for their email.

export function createRateLimiter({ windowMs, max, maxKeys = 5000 }) {
  const buckets = new Map();

  return function hit(key, now = Date.now()) {
    if (!key) return { ok: true, retryAfter: 0 };

    const found = buckets.get(key);
    if (!found || now - found.start >= windowMs) {
      if (!found && buckets.size >= maxKeys) {
        // Drop expired windows first; if every window is still live, drop the
        // oldest. Never clear the whole map: one attacker must not be able to
        // reset everyone's window.
        for (const [k, b] of buckets) {
          if (now - b.start >= windowMs) buckets.delete(k);
        }
        if (buckets.size >= maxKeys) buckets.delete(buckets.keys().next().value);
      }
      buckets.set(key, { start: now, count: 1 });
      return { ok: true, retryAfter: 0 };
    }

    found.count += 1;
    if (found.count <= max) return { ok: true, retryAfter: 0 };
    return { ok: false, retryAfter: Math.max(1, Math.ceil((found.start + windowMs - now) / 1000)) };
  };
}

/**
 * The caller's address from `x-real-ip` (set by Vercel), or '' when absent.
 * `x-forwarded-for` is deliberately not used: its hops depend on the proxy
 * chain, so a wrong pick buckets every user behind one proxy together.
 */
export function clientIp(req) {
  const real = req?.headers?.['x-real-ip'];
  const value = String(Array.isArray(real) ? real[0] : real || '').trim();
  return value;
}

/**
 * Policy for the three email-sending auth actions: 8 messages per address per
 * caller IP, and 120 per caller IP across addresses, in 15 minutes. Without an
 * address the limiter fails open, so local development and an unusual runtime
 * still work; production always has `x-real-ip`.
 */
export function createAuthEmailThrottle({ windowMs = 15 * 60_000, perAddress = 8, perIp = 120 } = {}) {
  const address = createRateLimiter({ windowMs, max: perAddress });
  const ip = createRateLimiter({ windowMs, max: perIp });

  return function check(req, email) {
    const client = clientIp(req);
    if (!client) return { ok: true, retryAfter: 0 };
    const byAddress = address(`ip+email:${client}|${email}`);
    const byIp = ip(`ip:${client}`);
    if (byAddress.ok && byIp.ok) return { ok: true, retryAfter: 0 };
    return { ok: false, retryAfter: Math.max(byAddress.retryAfter, byIp.retryAfter) };
  };
}
