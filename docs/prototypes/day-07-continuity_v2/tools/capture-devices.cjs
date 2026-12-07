/* Bộ ảnh Ngày 6 · Thiết bị · 2026-12-05.
 *
 *   node docs/prototypes/day-06-devices/tools/capture-devices.cjs
 *   node …/capture-devices.cjs --clusters=me,host --sizes=split
 *
 * Server tĩnh phải chạy từ docs/prototypes ở cổng 4176:
 *   python3 -m http.server 4176 --bind 127.0.0.1
 *
 * Mặc định: mọi state ở 834 và Split 597; một state đại diện mỗi cụm ở
 * 390/1194/1440; ảnh bàn phím cho từng cụm. Ảnh chụp đúng
 * khung .bb-device (không chụp desk), deviceScaleFactor 2, reduced motion.
 * PNG nằm trong frames/ và bị .gitignore; capture.md thì không.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://127.0.0.1:4176/day-06-devices';
const OUT = path.join(__dirname, '..', 'frames', 'day6-2026-12-05');
const TABLE = path.join(__dirname, '..', 'frames', 'capture.md');

const STEPS = { onboarding: 9, discover: 7, event: 17, me: 9, host: 9 };
const HERO = { onboarding: 1, discover: 1, event: 1, me: 2, host: 1 };
const SIZES = {
  390: [390, 844],
  834: [834, 1194],
  1194: [1194, 834],
  1440: [1440, 900],
  split: [597, 834],
};
const SIZE_ORDER = ['390', '834', '1194', '1440', 'split'];

const arg = (name) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3).split(',').filter(Boolean) : null;
};
const pick = (list, allowed) => (list ? list.filter((v) => allowed.includes(v)) : allowed);
const clusters = pick(arg('clusters'), Object.keys(STEPS));
const sizes = pick(arg('sizes'), SIZE_ORDER);
const only = arg('steps'); // e.g. --steps=1,4
const scale = Number(arg('scale')?.[0] || 2);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const rows = [];
  const failures = [];

  async function capture(name, { cluster, step, keyboard = false, size }) {
    const [w, h] = SIZES[size];
    const ctx = await browser.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: scale,
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
      reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    const q = `embed=1&capture=1&step=${step}${keyboard ? '&keyboard=1' : ''}`;
    const res = await page.goto(`${BASE}/${cluster}/index.html?${q}`, { waitUntil: 'load' });
    if (!res || res.status() !== 200) failures.push(`${name}-${size}: HTTP ${res?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 15000 });
    /* Khung Split cần một nhịp để grid đổi cột; bàn phím cần một nhịp để
       --bb-screen hạ chiều cao. */
    await page.waitForTimeout(keyboard ? 650 : 500);
    const device = page.locator('.bb-device');
    const file = path.join(OUT, `${name}-${SIZES[size][0]}.png`);
    await device.screenshot({ path: file });
    const box = await device.boundingBox();
    rows.push({ name, cluster, step, size, keyboard, file: path.relative(path.join(__dirname, '..'), file), w: Math.round(box.width), h: Math.round(box.height), errors });
    if (errors.length) failures.push(`${name}-${size}: ${errors.slice(0, 2).join(' | ')}`);
    await ctx.close();
  }

  for (const cluster of clusters) {
    const steps = [];
    for (let i = 1; i <= STEPS[cluster]; i += 1) {
      if (!only || only.includes(String(i))) steps.push(i);
    }
    for (const step of steps) {
      const name = `${cluster}-${String(step).padStart(2, '0')}`;
      if (sizes.includes('834')) await capture(name, { cluster, step, size: '834' });
      if (sizes.includes('split')) await capture(name, { cluster, step, size: 'split' });
    }
    if (!only || only.includes(String(HERO[cluster]))) {
      for (const size of ['390', '1194', '1440'].filter((s) => sizes.includes(s))) {
        await capture(`${cluster}-${String(HERO[cluster]).padStart(2, '0')}`, { cluster, step: HERO[cluster], size });
      }
    }
    /* Bàn phím: màn có ô nhập thật của từng cụm. */
    const kb = { onboarding: 8, discover: 3, event: 2, me: 5, host: 9 }[cluster];
    if (kb && (!only || only.includes(`kb${kb}`)) && sizes.includes('390')) {
      await capture(`${cluster}-${String(kb).padStart(2, '0')}-kb`, { cluster, step: kb, keyboard: true, size: '390' });
    }
    if (kb && (!only || only.includes(`kb${kb}`)) && sizes.includes('split')) {
      await capture(`${cluster}-${String(kb).padStart(2, '0')}-kb`, { cluster, step: kb, keyboard: true, size: 'split' });
    }
  }

  rows.sort((a, b) => a.cluster.localeCompare(b.cluster) || a.step - b.step || SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size) || Number(a.keyboard) - Number(b.keyboard));
  const lines = [
    '# Ảnh Ngày 6 · Thiết bị · 2026-12-05',
    '',
    `Dựng bằng \`tools/capture-devices.cjs\` (Playwright, Chromium, 2×), server \`python3 -m http.server 4176 --bind 127.0.0.1\`.`,
    'Mỗi ảnh là đúng khung `.bb-device` (không có desk); kích thước ở cột cuối. PNG bị gitignore; bảng này thì không.',
    '',
    '| Ảnh | Cụm | State | Khung | Kích thước | Ghi chú |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows.map((r) => `| \`${path.basename(r.file)}\` | ${r.cluster} | #b${r.step} | ${r.size} | ${r.w}×${r.h} | ${r.keyboard ? 'bàn phím mở' : ''} |`),
    '',
    `**${rows.length} ảnh · ${failures.length} lỗi.**`,
    failures.length ? `\n${failures.map((f) => `- ${f}`).join('\n')}` : '\nKhông có page error hay console error trong lần chụp.',
    '',
  ];
  fs.writeFileSync(TABLE, lines.join('\n'));
  console.log(`captured ${rows.length} frames into ${OUT}`);
  console.log(failures.length ? `FAILURES\n${failures.join('\n')}` : 'errors: none');
  await browser.close();
  if (failures.length) process.exitCode = 1;
})();
