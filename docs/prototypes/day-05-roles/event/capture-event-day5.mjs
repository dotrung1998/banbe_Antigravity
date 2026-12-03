// Capture the Event cluster's 17 V3 states at the four stage sizes, the role
// variants that carry the Day-5 layer, and one 4-up overview.
//
//   python3 -m http.server 4396 --bind 127.0.0.1 --directory docs/prototypes
//   node docs/prototypes/day-05-roles/event/capture-event-day5.mjs
//
// Writes frames/event-<step>-<size>.png, frames/event-<tag>-<size>.png,
// frames/event-overview-1440.png and appends the table to frames/capture.md.
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SIZES = {
  390: { w: 390, h: 844 },
  834: { w: 834, h: 1194 },
  1194: { w: 1194, h: 834 },
  1440: { w: 1440, h: 900 },
};
const BASE = process.env.BB_EVENT_URL || 'http://127.0.0.1:4396/day-05-roles/event/index.html';
const OUT = path.resolve('docs/prototypes/day-05-roles/event/frames');
const DATE = '2026-12-02';
const pad2 = (n) => String(n).padStart(2, '0');

const baseShots = Array.from({ length: 17 }, (_, i) => ({ step: i + 1, sizes: ['390', '834', '1194', '1440'] }));
const roleShots = [
  // #b1 is the one state where every lens can be compared side by side at 834.
  ...['guest', 'host', 'manager', 'finance', 'lane', 'helper', 'admin']
    .map((role) => ({ tag: `b01-role-${role}`, step: 1, role, sizes: ['834'] })),
  // Bad states, seen by the people who own the problem.
  { tag: 'b05-role-admin', step: 5, role: 'admin', sizes: ['834'] },
  { tag: 'b05-role-host', step: 5, role: 'host', sizes: ['834'] },
  { tag: 'b06-role-host', step: 6, role: 'host', sizes: ['834'] },
  { tag: 'b07-role-host', step: 7, role: 'host', sizes: ['834'] },
  // #b11 is the owner-side state: host base plus the five team/admin lenses.
  ...['manager', 'finance', 'lane', 'helper', 'admin']
    .flatMap((role) => ({ tag: `b11-role-${role}`, step: 11, role, sizes: ['834', '1440'] })),
  { tag: 'b09-role-guest', step: 9, role: 'guest', sizes: ['390'] },
  { tag: 'b10-role-invited', step: 10, role: 'invited', sizes: ['390'] },
];

// Steps whose lens is locked (ticket/bank) are captured once; the role query is ignored by the screen.
const shots = [...baseShots, ...roleShots];

const urlFor = (step, role) => {
  const u = new URL(BASE);
  u.searchParams.set('embed', '1');
  u.searchParams.set('step', String(step));
  if (role) u.searchParams.set('role', role);
  u.searchParams.set('capture', '1');
  u.hash = '';
  return u.toString();
};

const waitReady = async (page) => {
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
    await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((res) => {
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', res, { once: true });
    }))));
  });
  await page.waitForTimeout(260);
};

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const rows = [];
try {
  for (const shot of shots) {
    for (const size of shot.sizes) {
      const box = SIZES[size];
      const file = `${shot.tag || `event-${pad2(shot.step)}`}-${size}.png`;
      const target = urlFor(shot.step, shot.role);
      let done = false;
      for (let attempt = 1; attempt <= 3 && !done; attempt += 1) {
        const context = await browser.newContext({
          viewport: { width: box.w, height: box.h },
          deviceScaleFactor: 1,
          colorScheme: 'light',
          locale: 'vi-VN',
          timezoneId: 'Asia/Ho_Chi_Minh',
          reducedMotion: 'reduce',
        });
        try {
          const page = await context.newPage();
          const errors = [];
          page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
          page.on('pageerror', (e) => errors.push(`PAGE ${e.message}`));
          await page.goto(target, { waitUntil: 'load', timeout: 30_000 });
          await waitReady(page);
          await page.screenshot({ path: path.join(OUT, file), animations: 'disabled' });
          const overflow = await page.evaluate(() => ({
            doc: document.documentElement.scrollWidth - innerWidth,
            screen: document.querySelector('.ev-screen')?.scrollWidth - document.querySelector('.ev-screen')?.clientWidth,
          }));
          if (overflow.doc > 0 || overflow.screen > 0) errors.push(`overflow ${JSON.stringify(overflow)}`);
          if (errors.length) console.log(`WARN ${file}: ${errors.join(' | ')}`);
          rows.push(`| \`${file}\` | ${shot.step}${shot.role ? ` · ${shot.role}` : ''} | ${box.w}×${box.h} | ${target} | ${DATE} |`);
          console.log(`shot ${file}`);
          done = true;
        } catch (error) {
          console.log(`retry ${file} (${attempt}/3): ${error.message.split('\n')[0]}`);
          await new Promise((resolve) => setTimeout(resolve, 350));
        } finally {
          await context.close();
        }
      }
      if (!done) console.log(`FAILED ${file}`);
    }
  }

  // Overlays are part of the role layer: a team check-in, a helper refusal, an admin removal,
  // the blocked removal and the permission sheet. Each is opened by a real click.
  const overlays = [
    { tag: 'b11-manager-checkin-390', step: 11, role: 'manager', size: '390', open: '[data-role-act="checkin"]' },
    { tag: 'b11-manager-checkin-834', step: 11, role: 'manager', size: '834', open: '[data-rolepanel] [data-checkin-open]' },
    { tag: 'b11-helper-blocked-390', step: 11, role: 'helper', size: '390', open: '[data-role-act="checkin"]' },
    { tag: 'b11-admin-remove-834', step: 11, role: 'admin', size: '834', open: '[data-rolepanel] [data-admin-remove]' },
    { tag: 'b05-admin-remove-blocked-834', step: 5, role: 'admin', size: '834', open: '[data-rolepanel] [data-admin-remove]' },
    { tag: 'b11-manager-perms-834', step: 11, role: 'manager', size: '834', open: '[data-roleband] [data-role-open]' },
  ];
  for (const shot of overlays) {
    const box = SIZES[shot.size];
    const context = await browser.newContext({
      viewport: { width: box.w, height: box.h },
      deviceScaleFactor: 1,
      colorScheme: 'light',
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const target = urlFor(shot.step, shot.role);
    await page.goto(target, { waitUntil: 'load', timeout: 30_000 });
    await waitReady(page);
    await page.locator(shot.open).click();
    await page.waitForTimeout(260);
    const file = `event-${shot.tag}.png`;
    await page.screenshot({ path: path.join(OUT, file), animations: 'disabled' });
    rows.push(`| \`${file}\` | ${shot.step} · ${shot.role} · phiếu | ${box.w}×${box.h} | ${target} | ${DATE} |`);
    console.log(`shot ${file}`);
    await context.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const u = new URL(BASE);
  u.searchParams.set('capture', '1');
  u.searchParams.delete('embed');
  u.searchParams.delete('step');
  u.hash = '';
  await page.goto(u.toString(), { waitUntil: 'load', timeout: 30_000 });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
  await page.click('[data-size="all"]');
  await page.waitForTimeout(900);
  await page.locator('[data-overview]').screenshot({ path: path.join(OUT, 'event-overview-1440.png') });
  rows.push(`| \`event-overview-1440.png\` | cả 4 | 1440×900 | ${u.toString()} | ${DATE} |`);
  console.log('shot event-overview-1440.png');
  await context.close();
} finally {
  await browser.close();
}

const log = path.join(OUT, 'capture.md');
let existing = '';
try {
  existing = await readFile(log, 'utf8');
} catch {
  existing = '# Capture log\n\n| File | Bước | Khung | Nguồn | Ngày |\n| --- | --- | --- | --- | --- |\n';
}
const section = `\n## event · day 5 — ${DATE}\n\n| File | Bước | Khung | Nguồn | Ngày |\n| --- | --- | --- | --- | --- |\n${rows.join('\n')}\n`;
await writeFile(log, `${existing.trimEnd()}\n${section}`, 'utf8');
console.log(`capture: ${rows.length} image(s) → ${OUT}`);
