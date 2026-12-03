// Capture the day-2 discover cluster inside the shared shell: the four screens at
// 390/834/1194/1440, the Tonight / Weekend tab states, the typed search, a filtered
// map and the event sheet, plus the 4-up overview. Appends to frames/capture.md.
//
//   node docs/prototypes/day-02-shell/discover/capture-discover.mjs --url http://127.0.0.1:4191
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? String(args[i + 1] || '') : fallback;
};
const base = (arg('url', 'http://127.0.0.1:4191') + '/day-02-shell/discover/index.html').replace(/\/+$/, '');
const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.resolve(arg('out', path.join(HERE, '..', 'frames')));
const SIZES = { '390': [390, 844], '834': [834, 1194], '1194': [1194, 834], '1440': [1440, 900] };
const SIZES_ORDER = ['390', '834', '1194', '1440'];
const STEPS = arg('steps', '1,2,3,4').split(',').map(Number).filter((n) => n >= 1 && n <= 4);
const PICK_SIZES = arg('sizes', SIZES_ORDER.join(',')).split(',').filter((s) => SIZES[s]);
const EXTRAS = arg('extras', '1') !== '0';
const OVERVIEW = arg('overview', '1') !== '0';
const EXTRA_SIZES = arg('extra-sizes', '390,834,1440').split(',').filter((s) => SIZES[s]);
const DATE = new Date().toISOString().slice(0, 10);
const pad2 = (n) => String(n).padStart(2, '0');

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const rows = [];

async function openStep(size, step) {
  const [w, h] = SIZES[size];
  const context = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: 'light',
    locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const url = `${base}?embed=1&capture=1&step=${step}`;
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
  await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
  await page.waitForFunction(() => [...document.images].every((img) => img.complete), null, { timeout: 8000 });
  // A static server can reset one image request under a burst of contexts. A
  // completed image with naturalWidth 0 is a broken frame; reload once or twice
  // before giving up, so no capture can ship a broken cover.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const broken = await page.evaluate(() => [...document.images]
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.getAttribute('src')));
    if (!broken.length) break;
    if (attempt === 2) throw new Error(`broken image(s) at step ${step}, ${size}: ${broken.join(', ')}`);
    await page.reload({ waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
    await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
    await page.waitForFunction(() => [...document.images].every((img) => img.complete), null, { timeout: 8000 });
    await page.waitForTimeout(350);
  }
  await page.waitForTimeout(300);
  return { page, context, url };
}

async function shot(page, context, file, label, url, step, size, note) {
  await page.screenshot({ path: path.join(OUT, file), animations: 'disabled' });
  rows.push(`| \`${file}\` | ${step} | ${size} | ${label} | ${url} | ${DATE} |`);
  console.log(`shot ${file}${note ? ` (${note})` : ''}`);
  await context.close();
}

try {
  // 1–4 · the four screens at the four frames.
  for (const step of STEPS) {
    for (const size of PICK_SIZES) {
      const { page, context, url } = await openStep(size, step);
      await shot(page, context, `discover-${pad2(step)}-${size}.png`, `Bước ${step}`, url, step, size);
    }
  }

  // Extra states that carry the brief's checks.
  if (EXTRAS) for (const size of EXTRA_SIZES) {
    {
      const { page, context, url } = await openStep(size, 1);
      await page.click('[data-tab="tonight"]');
      await page.waitForTimeout(200);
      await shot(page, context, `discover-tonight-${size}.png`, 'Bước 1 · Tối nay', url, 1, size, 'tab Tối nay');
    }
    {
      const { page, context, url } = await openStep(size, 1);
      await page.click('[data-tab="weekend"]');
      await page.waitForTimeout(200);
      await shot(page, context, `discover-weekend-${size}.png`, 'Bước 1 · Cuối tuần', url, 1, size, 'tab Cuối tuần');
    }
    {
      const { page, context, url } = await openStep(size, 3);
      await page.fill('[data-search-input]', 'nhạc');
      await page.waitForTimeout(200);
      await shot(page, context, `discover-search-typed-${size}.png`, 'Bước 3 · “nhạc”', url, 3, size, 'gõ “nhạc”');
    }
    {
      const { page, context, url } = await openStep(size, 4);
      await page.click('[data-map-area="Quận 1"]');
      await page.waitForTimeout(250);
      await shot(page, context, `discover-map-area-${size}.png`, 'Bước 4 · Quận 1', url, 4, size, 'lọc Quận 1');
    }
    {
      const { page, context, url } = await openStep(size, 1);
      if (size === '1194' || size === '1440') {
        await page.click('.lead');
        await page.waitForTimeout(150);
        await page.click('[data-panel] [data-open-sheet]');
      } else {
        await page.click('.lead');
      }
      await page.waitForTimeout(300);
      await shot(page, context, `discover-sheet-${size}.png`, 'Bước 1 · sheet sự kiện', url, 1, size, 'mở lead, thấy link cụm Sự kiện');
    }
  }

  // Overview: the stage with all four frames side by side (not embed).
  if (OVERVIEW) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: 'light',
      locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const url = `${base}?capture=1`;
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
    await page.click('[data-size="all"]');
    await page.waitForTimeout(1200);
    const file = 'discover-overview-1440.png';
    await page.locator('[data-overview]').screenshot({ path: path.join(OUT, file), animations: 'disabled' });
    rows.push(`| \`${file}\` | 1–4 | 1440 | Cả 4 khung | ${url} | ${DATE} |`);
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
  existing = '# Capture log\n\n| File | Bước | Khung | Trạng thái | Nguồn | Ngày |\n| --- | --- | --- | --- | --- | --- |\n';
}
const section = `\n## discover — ${DATE}\n\n| File | Bước | Khung | Trạng thái | Nguồn | Ngày |\n| --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n`;
await writeFile(captureFile, `${existing.trimEnd()}\n${section}`, 'utf8');
console.log(`capture-discover: ${rows.length} image(s) → ${OUT}`);
