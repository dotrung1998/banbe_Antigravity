import test from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter, createAuthEmailThrottle, clientIp } from '../../api/_lib/rateLimit.js';

const req = (ip) => ({ headers: ip ? { 'x-real-ip': ip } : {} });

test('the window allows max calls, refuses the next, and resets afterwards', () => {
  const hit = createRateLimiter({ windowMs: 60_000, max: 3 });
  const t0 = 1_000_000;
  assert.equal(hit('k', t0).ok, true);
  assert.equal(hit('k', t0 + 1).ok, true);
  assert.equal(hit('k', t0 + 2).ok, true);
  const blocked = hit('k', t0 + 3);
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfter >= 1 && blocked.retryAfter <= 60);
  assert.equal(hit('k', t0 + 60_000).ok, true);
});

test('keys are independent and an empty key is never limited', () => {
  const hit = createRateLimiter({ windowMs: 1_000, max: 1 });
  assert.equal(hit('a').ok, true);
  assert.equal(hit('a').ok, false);
  assert.equal(hit('b').ok, true);
  assert.equal(hit('').ok, true);
  assert.equal(hit('').ok, true);
});

test('a full map evicts instead of clearing every window', () => {
  const hit = createRateLimiter({ windowMs: 60_000, max: 1, maxKeys: 3 });
  for (let i = 0; i < 30; i += 1) hit(`late-${i}`, 10_000 + i);
  // An early key was evicted; a recent key still keeps its own window.
  assert.equal(hit('late-29', 10_030).ok, false);
});

test('clientIp reads x-real-ip only', () => {
  assert.equal(clientIp(req('203.0.113.5')), '203.0.113.5');
  assert.equal(clientIp({ headers: { 'x-forwarded-for': '1.2.3.4' } }), '');
  assert.equal(clientIp(undefined), '');
});

test('a caller cannot lock out an address from another IP', () => {
  const check = createAuthEmailThrottle({ perAddress: 2, perIp: 100 });
  assert.equal(check(req('198.51.100.1'), 'victim@test.dev').ok, true);
  assert.equal(check(req('198.51.100.1'), 'victim@test.dev').ok, true);
  assert.equal(check(req('198.51.100.1'), 'victim@test.dev').ok, false);
  // The victim, or an attacker on another address, still gets through.
  assert.equal(check(req('198.51.100.2'), 'victim@test.dev').ok, true);
});

test('one IP is capped across different addresses', () => {
  const check = createAuthEmailThrottle({ perAddress: 8, perIp: 3 });
  assert.equal(check(req('203.0.113.9'), 'a@test.dev').ok, true);
  assert.equal(check(req('203.0.113.9'), 'b@test.dev').ok, true);
  assert.equal(check(req('203.0.113.9'), 'c@test.dev').ok, true);
  const blocked = check(req('203.0.113.9'), 'd@test.dev');
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfter >= 1);
  assert.equal(check(req('203.0.113.10'), 'd@test.dev').ok, true);
});

test('without an address the throttle fails open', () => {
  const check = createAuthEmailThrottle({ perAddress: 1, perIp: 1 });
  for (let i = 0; i < 5; i += 1) assert.equal(check(req(''), 'a@test.dev').ok, true);
});
