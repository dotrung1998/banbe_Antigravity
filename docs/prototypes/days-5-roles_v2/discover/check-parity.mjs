/* Cấu trúc 7 state V3: Ngày 5 phải trùng day-04 ở cả bốn khung.
   Chạy: BASE=http://127.0.0.1:4202 node check-parity.mjs */
import { chromium } from 'playwright';

const ORIGIN = (process.env.BASE || 'http://127.0.0.1:4202').replace(/\/+$/, '');
const SIZES = [[390, 844], [834, 1194], [1194, 834], [1440, 900]];
const STEPS = [1, 2, 3, 4, 5, 6, 7];
const browser = await chromium.launch();
let total = 0;
let failed = 0;

function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

for (const [w, h] of SIZES) {
  for (const step of STEPS) {
    const rows = {};
    for (const [day, path] of [
      ['day04', '/day-04-motion/discover/index.html'],
      ['day05', '/day-05-roles/discover/index.html'],
    ]) {
      const context = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto(`${ORIGIN}${path}?embed=1&capture=1&step=${step}`, { waitUntil: 'load' });
      await page.waitForTimeout(280);
      rows[day] = await page.evaluate(() => ({
        view: document.querySelector('.view')?.className || '',
        tabs: [...document.querySelectorAll('.tabs .tab')].map((e) => e.textContent.trim()),
        pcards: document.querySelectorAll('.pcard').length,
        rows: document.querySelectorAll('.rrow').length,
        daygroups: document.querySelectorAll('.daygroup').length,
        tiles: document.querySelectorAll('.tstrip .tile').length,
        chips: document.querySelectorAll('.chips .chip').length,
        pins: document.querySelectorAll('.pin').length,
        mapStage: document.querySelectorAll('.map-stage').length,
        mapSheet: document.querySelectorAll('.map-sheet').length,
        empty: document.querySelectorAll('.empty, .map-empty-card').length,
        emptyTitle: document.querySelector('.empty-title')?.textContent?.trim() || '',
        stateChips: document.querySelectorAll('.bb-states [data-step-dot]').length,
      }));
      await context.close();
    }
    total += 1;
    const diffs = Object.keys(rows.day04).filter((key) => !same(rows.day04[key], rows.day05[key]));
    const ok = diffs.length === 0 && rows.day05.stateChips === 7;
    if (!ok) {
      failed += 1;
      console.log(`FAIL ${w} #b${step}`, diffs.map((key) => `${key}: ${JSON.stringify(rows.day04[key])} → ${JSON.stringify(rows.day05[key])}`).join(' ; '), `states=${rows.day05.stateChips}`);
    }
  }
}
await browser.close();
console.log(`\n${total - failed}/${total} state × khung trùng cấu trúc day-04`);
process.exit(failed ? 1 : 0);
