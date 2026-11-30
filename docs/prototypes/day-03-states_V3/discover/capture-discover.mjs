// Chụp cụm 2/5 Ngày 3: 7 trạng thái × 4 khung, overview và 6 ảnh phụ.
//   node docs/prototypes/day-03-states/discover/capture-discover.mjs --url http://127.0.0.1:4194
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? String(args[i + 1] || '') : fallback;
};
const base = (arg('url', 'http://127.0.0.1:4194') + '/day-03-states/discover/index.html').replace(/\/+$/, '');
const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.resolve(arg('out', path.join(HERE, '..', 'frames')));
const SIZES = { '390': [390, 844], '834': [834, 1194], '1194': [1194, 834], '1440': [1440, 900] };
const STEPS = [1, 2, 3, 4, 5, 6, 7];
const DATE = new Date().toISOString().slice(0, 10);
const pad2 = (n) => String(n).padStart(2, '0');

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const rows = [];

async function open(size, step, { embed = true } = {}) {
  const [w, h] = SIZES[size];
  const context = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: 'light',
    locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const url = `${base}?${embed ? 'embed=1&capture=1&' : 'capture=1&'}step=${step}`;
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
  await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
  await page.waitForFunction(() => [...document.images].every((img) => img.complete), null, { timeout: 8000 });
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const broken = await page.evaluate(() => [...document.images]
      .filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.getAttribute('src')));
    if (!broken.length) break;
    if (attempt === 1) throw new Error(`broken image(s) at step ${step}, ${size}: ${broken.join(', ')}`);
    await page.reload({ waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
    await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
    await page.waitForFunction(() => [...document.images].every((img) => img.complete), null, { timeout: 8000 });
  }
  await page.waitForTimeout(350);
  return { page, context, url };
}

async function shot(page, context, file, label, url, step, size, note) {
  await page.screenshot({ path: path.join(OUT, file), animations: 'disabled' });
  rows.push(`| \`${file}\` | ${step} | ${size} | ${label}${note ? ` · ${note}` : ''} | ${url} | ${DATE} |`);
  console.log(`shot ${file}`);
  await context.close();
}

try {
  for (const step of STEPS) {
    for (const size of Object.keys(SIZES)) {
      const { page, context, url } = await open(size, step);
      await shot(page, context, `discover-${pad2(step)}-${size}.png`, `Bước ${step}`, url, step, size);
    }
  }

  // ── ảnh phụ mang ba kiểm tra của brief ─────────────────────────────
  {
    const { page, context, url } = await open('390', 1);
    await page.locator('.row-card [data-save]').first().click();
    await page.waitForTimeout(250);
    await shot(page, context, 'discover-x1-guest-sheet-390.png', 'Bước 1 · khách lưu buổi', url, 1, '390', 'lời nhắc đăng nhập đúng chỗ, vẫn xem được');
  }
  {
    const { page, context, url } = await open('390', 1);
    await page.locator('[data-ev="fanci"]').click();
    await page.waitForTimeout(250);
    await shot(page, context, 'discover-x2-soldout-sheet-390.png', 'Bước 1 · hết chỗ', url, 1, '390', 'Fanci · catalogue soldOut');
  }
  {
    const { page, context, url } = await open('390', 1);
    await page.locator('[data-ev="bandai"]').click();
    await page.waitForTimeout(250);
    await shot(page, context, 'discover-x3-cancelled-sheet-390.png', 'Bước 1 · đã huỷ', url, 1, '390', 'Bandai · catalogue cancelled 5 giờ trước');
  }
  {
    const { page, context, url } = await open('1440', 1);
    await page.evaluate(() => document.querySelector('[data-ev="bandai"]')?.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(250);
    await shot(page, context, 'discover-x4-home-closed-1440.png', 'Bước 1 · hai card đã đóng', url, 1, '1440', 'cuộn tới Fanci và Bandai');
  }
  {
    const { page, context, url } = await open('1440', 5);
    await page.locator('.map-sheet [data-clear="area"]').click();
    await page.waitForTimeout(400);
    await shot(page, context, 'discover-x5-map-cleared-1440.png', 'Bước 5 · bỏ lọc', url, 5, '1440', '5 pin · 8 dòng');
  }
  {
    const { page, context, url } = await open('1440', 3);
    await page.locator('.chip[data-type="music"]').click();
    await page.waitForTimeout(300);
    await shot(page, context, 'discover-x6-browse-type-1440.png', 'Bước 3 · chọn loại Nhạc', url, 3, '1440', 'lối ra khỏi khu vực trống');
  }

  // ── overview: bốn khung cạnh nhau ─────────────────────────────────
  {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: 'light',
      locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const url = `${base}?capture=1`;
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
    await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
    await page.click('[data-size="all"]');
    await page.waitForTimeout(1200);
    const file = 'discover-overview-1440.png';
    await page.locator('[data-overview]').screenshot({ path: path.join(OUT, file), animations: 'disabled' });
    rows.push(`| \`${file}\` | 1 | 1440 | Cả 4 khung · bước 1 | ${url} | ${DATE} |`);
    console.log(`shot ${file}`);
    await context.close();
  }
} finally {
  await browser.close();
}

const captureFile = path.join(OUT, 'capture.md');
let existing = '';
try {
  existing = await readFile(captureFile, 'utf8');
} catch {
  existing = '# Capture log\n';
}
const section = `\n## discover — ${DATE}\n\n| File | Bước | Khung | Trạng thái | Nguồn | Ngày |\n| --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n\nẢnh chụp Chromium 1:1 (deviceScaleFactor 1, reduced-motion, giờ Asia/Ho_Chi_Minh), 28 frame 7 bước × 4 khung + overview + 6 ảnh phụ. Mọi ảnh dùng dữ liệu thật trong \`screen.js\`; không có màn hình bịa.\n`;
await writeFile(captureFile, `${existing.trimEnd()}\n${section}`, 'utf8');
console.log(`capture-discover: ${rows.length} image(s) → ${OUT}`);
