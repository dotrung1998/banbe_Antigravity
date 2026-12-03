// Verify the discover prototype at the four stage frames and the four steps:
// console errors, horizontal overflow, the map's bubble/list parity, and the
// controls' tap sizes. Writes temporary screenshots to /tmp for review.
//
//   node docs/prototypes/day-01-baseline/discover/check-frames.mjs --url http://127.0.0.1:4191
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? String(args[i + 1] || '') : fallback;
};
const base = (arg('url', 'http://127.0.0.1:4191') + '/day-01-baseline/discover/index.html').replace(/\/+$/, '');
const SIZES = { '390': [390, 844], '834': [834, 1194], '1194': [1194, 834], '1440': [1440, 900] };
const OUT = '/tmp/bb-discover';
const steps = (arg('steps', '1,2,3,4')).split(',').map(Number);
const sizes = (arg('sizes', '390,834,1194,1440')).split(',');

const browser = await chromium.launch();
let failures = 0;
try {
  for (const step of steps) {
    for (const size of sizes) {
      const [w, h] = SIZES[size];
      const context = await browser.newContext({
        viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'vi-VN',
        timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('requestfailed', (r) => errors.push(`request failed: ${r.url()} ${r.failure()?.errorText || ''}`));
      const url = `${base}?embed=1&capture=1&step=${step}`;
      await page.goto(url, { waitUntil: 'load', timeout: 30000 });
      await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
      await page.waitForTimeout(350);
      const info = await page.evaluate(() => {
        const screen = document.getElementById('bb-screen');
        const active = [...document.querySelectorAll('.dsc')].find((s) => !s.hidden);
        const tiny = [...(active?.querySelectorAll('button, a[href], input') || [])]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return false;
            return r.height < 32 || r.width < 24;
          })
          .map((el) => `${el.tagName.toLowerCase()}.${el.className.split(' ')[0] || ''}:${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`);
        const pins = [...document.querySelectorAll('.pin')].map((p) => ({
          label: p.getAttribute('aria-label'),
          muted: p.dataset.muted,
          pressed: p.getAttribute('aria-pressed'),
          num: p.querySelector('b')?.textContent,
          inView: (() => {
            const r = p.getBoundingClientRect();
            const sheet = document.querySelector('.map-sheet')?.getBoundingClientRect();
            if (!sheet) return true;
            const overlapX = Math.min(r.right, sheet.right) - Math.max(r.left, sheet.left);
            const overlapY = Math.min(r.bottom, sheet.bottom) - Math.max(r.top, sheet.top);
            return overlapX <= 0 || overlapY <= 0;
          })(),
        }));
        const parity = document.querySelector('.sheet-parity')?.textContent?.trim();
        const squashedRows = [...document.querySelectorAll('.sheet-rows .row')].filter((row) => {
          const main = row.querySelector('.row-main');
          const r = row.getBoundingClientRect();
          return !main || main.getBoundingClientRect().width < 130 || r.height > 96;
        }).length;
        const rows = document.querySelectorAll('.sheet-rows .row').length;
        const bubbleTotal = pins.filter((p) => p.muted === 'false').reduce((n, p) => n + (Number(p.num) || 0), 0);
        const broken = [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src'));
        const imgBroken = broken.length;
        return {
          overflow: active ? active.scrollWidth - active.clientWidth : null,
          screenOverflow: screen.scrollWidth - screen.clientWidth,
          tiny: tiny.slice(0, 8),
          pins, parity, rows, bubbleTotal, imgBroken, broken, squashedRows,
          step: active?.dataset.step,
          mapSheetOpen: document.querySelector('[data-map-stage]')?.dataset.sheetOpen,
        };
      });
      const tag = `b${step}-${size}`;
      const problems = [];
      if (errors.length) problems.push(`console: ${errors.slice(0, 2).join(' | ')}`);
      if (info.overflow > 0 || info.screenOverflow > 0) problems.push(`overflow ${info.overflow}/${info.screenOverflow}`);
      if (info.imgBroken) problems.push(`${info.imgBroken} broken image(s): ${info.broken.join(', ')}`);
      if (info.tiny.length && size === '390') problems.push(`small controls: ${info.tiny.join(', ')}`);
      if (step === 4) {
        if (info.bubbleTotal !== info.rows) problems.push(`bubble ${info.bubbleTotal} ≠ rows ${info.rows}`);
        if (info.parity !== `${info.pins.filter((p) => p.muted === 'false').length} điểm · ${info.rows} dòng`) problems.push(`parity text "${info.parity}"`);
        const hidden = info.pins.filter((p) => !p.inView);
        if (hidden.length) problems.push(`${hidden.length} pin(s) under the sheet: ${hidden.map((p) => p.label).join('; ')}`);
      }
      if (step === 4) {
        await page.evaluate(() => document.querySelector('.pin[data-muted="false"]')?.click());
        await page.waitForTimeout(250);
        const filtered = await page.evaluate(() => {
          const rows = [...document.querySelectorAll('.sheet-rows .row')];
          const areas = rows.map((r) => r.querySelector('.row-meta')?.textContent || '');
          return {
            rows: rows.length,
            bubbles: [...document.querySelectorAll('.pin[data-muted="false"] b')].reduce((n, b) => n + (Number(b.textContent) || 0), 0),
            parity: document.querySelector('.sheet-parity')?.textContent?.trim(),
            title: document.querySelector('.sheet-title h2')?.textContent?.trim(),
            areas,
          };
        });
        if (filtered.rows !== filtered.bubbles) problems.push(`filtered: bubble ${filtered.bubbles} ≠ rows ${filtered.rows}`);
        if (filtered.parity !== `1 điểm · ${filtered.rows} dòng`) problems.push(`filtered parity "${filtered.parity}"`);
        if (!filtered.title?.startsWith(`${filtered.rows}`)) problems.push(`filtered title "${filtered.title}"`);
        const pickedArea = await page.evaluate(() => [...document.querySelectorAll('.map-chip b')].pop()?.textContent || '');
        if (!filtered.areas.every((t) => t.includes(pickedArea))) problems.push(`filtered rows outside "${pickedArea}"`);
      }
      await page.screenshot({ path: `${OUT}/${tag}.png`, animations: 'disabled' });
      if (problems.length) { failures += 1; console.log(`FAIL ${tag}: ${problems.join(' · ')}`); }
      else console.log(`ok   ${tag}  pins:${info.pins.length} rows:${info.rows}`);
      await context.close();
    }
  }
} finally {
  await browser.close();
}
console.log(failures ? `${failures} frame(s) need work → ${OUT}` : `all frames ok → ${OUT}`);
process.exit(failures ? 1 : 0);
