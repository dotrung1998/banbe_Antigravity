/* Dựng lại bộ ảnh v3 · 2026-12-04 (68 ảnh) bằng Playwright Chromium.
 *
 *   node docs/prototypes/days-5-roles_v3/tools/capture-v3.cjs
 *
 * Yêu cầu: preview tĩnh đang chạy ở http://127.0.0.1:4180 (trỏ vào
 * docs/prototypes), Playwright đã cài trong node_modules của repo.
 * Mỗi state: 4 bề rộng × (đóng, mở). Ảnh mở là sau một cú chạm thật vào hình.
 * Ảnh chụp đúng khung app (embed), deviceScaleFactor 2, reduced motion.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'frames', 'v3-2026-12-04');
const BASE = 'http://127.0.0.1:4180/days-5-roles_v3';
const SIZES = [{ w: 390, h: 844 }, { w: 834, h: 1194 }, { w: 1194, h: 834 }, { w: 1440, h: 900 }];

const STATES = [
  { name: 'onboarding-welcome', cluster: 'onboarding', step: 1, role: 'guest' },
  { name: 'discover-home', cluster: 'discover', step: 1, role: 'guest' },
  { name: 'event-detail', cluster: 'event', step: 1, role: 'guest' },
  { name: 'me-guest', cluster: 'me', step: 8, role: 'guest' },
  { name: 'host-confirm', cluster: 'host', step: 8, role: 'host' },
  { name: 'event-ticket', cluster: 'event', step: 4, role: 'member' },
  { name: 'discover-map', cluster: 'discover', step: 5, role: 'member' },
  { name: 'event-invited', cluster: 'event', step: 10, role: 'member' },
];

/* Browse › Nhạc: chỉ 1194 và 1440, như bộ ảnh trước. */
const BROWSE_MUSIC = { cluster: 'discover', step: 1, role: 'member' };

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const browser = await chromium.launch();
  const failures = [];
  let count = 0;

  async function shot(name, { cluster, step, role, browse = false }, { w, h }, open) {
    const context = await browser.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: 2,
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await page.goto(`${BASE}/${cluster}/index.html?embed=1&capture=1&role=${role}&step=${step}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 15000 });
    await page.waitForFunction(() => {
      const dev = document.querySelector('.bb-device');
      return dev && getComputedStyle(dev).getPropertyValue('--nl-cover').trim() !== '';
    }, null, { timeout: 10000 });
    /* The cut reflows the screen once (the paper/list viewport shrinks), so
       let the second layout pass settle before the shot. */
    await page.waitForTimeout(900);

    if (browse) {
      await page.locator('[data-open-browse]').first().click();
      await page.waitForTimeout(350);
      const chip = page.locator('[data-type="music"]').first();
      await chip.scrollIntoViewIfNeeded();
      await chip.click();
      await page.waitForTimeout(350);
    }
    if (open) {
      await page.locator('.nl-mascot').click({ force: true });
      await page.waitForFunction(() => {
        const b = document.querySelector('.nl-bubble');
        return b && !b.hidden;
      }, null, { timeout: 4000 });
      await page.waitForTimeout(260);
    } else {
      await page.waitForTimeout(260);
    }

    const file = path.join(DIR, `${name}-${w}${open ? '-open' : ''}.png`);
    await page.screenshot({ path: file });
    count += 1;
    if (errors.length) failures.push(`${name}-${w}${open ? '-open' : ''}: ${errors.slice(0, 3).join(' | ')}`);
    await context.close();
  }

  for (const state of STATES) {
    for (const size of SIZES) {
      await shot(state.name, state, size, false);
      await shot(state.name, state, size, true);
    }
  }
  for (const size of SIZES.filter((s) => s.w === 1194 || s.w === 1440)) {
    await shot('discover-browse-music', { ...BROWSE_MUSIC, browse: true }, size, false);
    await shot('discover-browse-music', { ...BROWSE_MUSIC, browse: true }, size, true);
  }

  console.log(`captured ${count} frames into ${DIR}`);
  if (failures.length) {
    console.log('FAILURES');
    failures.forEach((f) => console.log(' -', f));
    process.exitCode = 1;
  }
  await browser.close();
})();
