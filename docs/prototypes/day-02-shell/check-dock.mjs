// Verify the shared dock (phase 1: Discover only).
//   node docs/prototypes/day-02-shell/check-dock.mjs --url http://127.0.0.1:4191 \
//     --shots docs/prototypes/day-02-shell/frames/shell-v2
//
// Checks: one pill, five slots, Home active, ≥44 px targets, no horizontal
// overflow, plus sheet with create + five clusters, Esc/focus return, internal
// links only, no production href, every target 200.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? String(args[i + 1] || '') : fallback;
};
const BASE = (arg('url', 'http://127.0.0.1:4191') + '/day-02-shell/discover/index.html').replace(/\/+$/, '');
const shots = arg('shots', '');
const SIZES = { '390': [390, 844], '834': [834, 1194], '1194': [1194, 834], '1440': [1440, 900] };
if (shots) await mkdir(path.resolve(shots), { recursive: true });

const browser = await chromium.launch();
let failures = 0;
const check = (name, pass, detail = '') => {
  if (!pass) failures += 1;
  console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};

try {
  for (const [size, [w, h]] of Object.entries(SIZES)) {
    const context = await browser.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: 1,
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('requestfailed', (r) => {
      const why = r.failure()?.errorText || '';
      if (why.includes('ERR_ABORTED')) return;
      errors.push(`request failed: ${r.url()} ${why}`);
    });

    await page.goto(`${BASE}?embed=1&capture=1&step=1#b1`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
      await Promise.all([...document.images].map((img) => (img.complete ? Promise.resolve() : new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      }))));
    });
    await page.waitForTimeout(200);

    const metrics = await page.evaluate(() => {
      const dock = document.querySelector('.bb-dock');
      const slots = [...document.querySelectorAll('.bb-dock-slot')];
      const screen = document.querySelector('.bb-screen');
      const device = document.querySelector('.bb-device');
      const home = document.querySelector('.bb-dock-slot[data-slot="home"]');
      return {
        docks: document.querySelectorAll('.bb-dock').length,
        slots: slots.length,
        dockH: dock?.offsetHeight || 0,
        minSlotH: slots.length ? Math.min(...slots.map((el) => el.offsetHeight)) : 0,
        home: home?.getAttribute('aria-current') || '',
        overflow: screen ? screen.scrollWidth - screen.clientWidth : null,
        gap: device && dock ? Math.round(device.getBoundingClientRect().bottom - dock.getBoundingClientRect().bottom) : null,
        plus: !!document.querySelector('[data-bb-dock-open]'),
      };
    });

    check(`${size}: one dock`, metrics.docks === 1, String(metrics.docks));
    check(`${size}: five slots`, metrics.slots === 5, String(metrics.slots));
    check(`${size}: pill height 60–70`, metrics.dockH >= 60 && metrics.dockH <= 70, `${metrics.dockH}px`);
    check(`${size}: targets ≥44`, metrics.minSlotH >= 44, `${metrics.minSlotH}px`);
    check(`${size}: Home is current`, metrics.home === 'page', metrics.home);
    check(`${size}: no horizontal overflow`, metrics.overflow !== null && metrics.overflow <= 1, `${metrics.overflow}`);
    check(`${size}: bottom gap ${size === '390' ? 12 : 20}`, Math.abs((metrics.gap ?? -1) - (size === '390' ? 12 : 20)) <= 1, `${metrics.gap}px`);
    check(`${size}: plus exists`, metrics.plus);

    if (shots) {
      await page.screenshot({ path: path.resolve(shots, `dock-discover-b1-${size}.png`) });
    }

    await page.click('[data-bb-dock-open]');
    await page.waitForTimeout(160);
    const opened = await page.evaluate(() => {
      const layer = document.querySelector('[data-bb-sheet]');
      const plus = document.querySelector('[data-bb-dock-open]');
      const current = document.querySelector('[data-bb-sheet-cluster="discover"]');
      return {
        open: layer && !layer.hidden,
        rows: document.querySelectorAll('.bb-sheet-row').length,
        primary: document.querySelector('.bb-sheet-primary')?.textContent.replace(/\s+/g, ' ').trim() || '',
        current: current?.querySelector('.bb-sheet-here')?.textContent.trim() || '',
        expanded: plus?.getAttribute('aria-expanded') || '',
        dialog: layer?.querySelector('[role="dialog"]')?.getAttribute('aria-modal') || '',
      };
    });
    check(`${size}: sheet opens`, opened.open === true);
    check(`${size}: create + five rows`, opened.rows === 6, String(opened.rows));
    check(`${size}: create row first`, /Tạo sự kiện/.test(opened.primary), opened.primary);
    check(`${size}: current cluster marked`, /Đang ở đây/.test(opened.current), opened.current);
    check(`${size}: aria-expanded`, opened.expanded === 'true', opened.expanded);
    check(`${size}: dialog is modal`, opened.dialog === 'true', opened.dialog);

    if (shots) {
      await page.screenshot({ path: path.resolve(shots, `dock-sheet-${size}.png`) });
    }

    const hrefs = await page.evaluate(() => [...document.querySelectorAll('.bb-dock a, [data-bb-sheet] a')]
      .map((a) => ({ href: a.getAttribute('href') || '', abs: a.href })));
    check(`${size}: ten dock/sheet links`, hrefs.length === 10, String(hrefs.length));
    check(`${size}: no production link`, hrefs.every((x) => !/banbe\.app/i.test(x.href) && !/banbe\.app/i.test(x.abs)));
    check(`${size}: all links relative`, hrefs.every((x) => x.href.startsWith('../') || x.href.startsWith('#')));
    for (const link of hrefs) {
      const target = new URL(link.abs);
      target.hash = '';
      const response = await context.request.head(target.toString());
      check(`${size}: ${link.href} → 200`, response.status() === 200, String(response.status()));
    }

    await page.keyboard.press('Escape');
    await page.waitForTimeout(120);
    const closed = await page.evaluate(() => ({
      hidden: document.querySelector('[data-bb-sheet]')?.hidden === true,
      focusPlus: document.activeElement === document.querySelector('[data-bb-dock-open]'),
    }));
    check(`${size}: Esc closes sheet`, closed.hidden === true);
    check(`${size}: focus returns to plus`, closed.focusPlus === true);
    check(`${size}: no console errors`, errors.length === 0, errors.join(' | '));
    await context.close();
  }
} finally {
  await browser.close();
}

console.log(failures ? `\n${failures} failure(s)` : '\nall dock checks passed');
process.exitCode = failures ? 1 : 0;
