// Chụp cụm 2/5 Ngày 4: 7 trạng thái × 4 khung, overview và 8 ảnh nhịp.
//   node docs/prototypes/day-04-motion/discover/capture-discover.mjs --url http://127.0.0.1:4194
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? String(args[i + 1] || '') : fallback;
};
const base = (arg('url', 'http://127.0.0.1:4194') + '/day-04-motion/discover/index.html').replace(/\/+$/, '');
const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.resolve(arg('out', path.join(HERE, '..', 'frames')));
const SIZES = { '390': [390, 844], '834': [834, 1194], '1194': [1194, 834], '1440': [1440, 900] };
const STEPS = [1, 2, 3, 4, 5, 6, 7];
const DATE = new Date().toISOString().slice(0, 10);
const pad2 = (n) => String(n).padStart(2, '0');

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const rows = [];

async function open(size, step, { reduce = true } = {}) {
  const [w, h] = SIZES[size];
  const context = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: 'light',
    locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh',
    reducedMotion: reduce ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const url = `${base}?embed=1&capture=1&step=${step}`;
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
  await page.waitForTimeout(reduce ? 350 : 450);
  return { page, context, url };
}

async function shot(page, context, file, label, url, step, size, note) {
  await page.screenshot({ path: path.join(OUT, file), animations: 'disabled' });
  rows.push(`| \`${file}\` | ${step} | ${size} | ${label}${note ? ` · ${note}` : ''} | ${url} | ${DATE} |`);
  console.log(`shot ${file}`);
  await context.close();
}

try {
  /* 7 states × 4 frames, static final (Reduce Motion) */
  for (const step of STEPS) {
    for (const size of Object.keys(SIZES)) {
      const { page, context, url } = await open(size, step);
      await shot(page, context, `discover-${pad2(step)}-${size}.png`, `Bước ${step} · tĩnh`, url, step, size, 'reduced-motion');
    }
  }

  /* Five evidence frames for the checks that are not a layout: the sheet CTA,
     the cleared map after zoom, Saved, Host, and the Reduce Motion answer. */
  {
    const { page, context, url } = await open('390', 1, { reduce: false });
    await page.locator('.rrow[data-ev="saxsang"]').click();
    await page.waitForTimeout(320);
    await page.screenshot({ path: path.join(OUT, 'discover-x1-sheet-cta-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x1-sheet-cta-390.png\` | 1 | 390 | Sheet · CTA Giữ chỗ trong khung | ${url} | ${DATE} |`);
    console.log('shot discover-x1-sheet-cta-390.png');
    await context.close();
  }
  {
    const { page, context, url } = await open('1440', 5, { reduce: false });
    await page.locator('.map-sheet [data-clear="area"]').click();
    await page.waitForTimeout(650);
    await page.locator('[data-zoom="in"]').click();
    await page.waitForTimeout(260);
    await page.screenshot({ path: path.join(OUT, 'discover-x2-map-zoomed-1440.png'), animations: 'disabled' });
    rows.push(`| \`discover-x2-map-zoomed-1440.png\` | 5 | 1440 | Map zoom 1.25 · 5 pin/8 dòng | ${url} | ${DATE} |`);
    console.log('shot discover-x2-map-zoomed-1440.png');
    await context.close();
  }
  {
    const { page, context, url } = await open('390', 6);
    await page.screenshot({ path: path.join(OUT, 'discover-x3-saved-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x3-saved-390.png\` | 6 | 390 | Thành viên · 2 buổi đã lưu | ${url} | ${DATE} |`);
    console.log('shot discover-x3-saved-390.png');
    await context.close();
  }
  {
    const { page, context, url } = await open('390', 7);
    await page.screenshot({ path: path.join(OUT, 'discover-x4-host-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x4-host-390.png\` | 7 | 390 | Host · Nhà Chung, 7 buổi | ${url} | ${DATE} |`);
    console.log('shot discover-x4-host-390.png');
    await context.close();
  }
  {
    const { page, context, url } = await open('390', 1);
    await page.screenshot({ path: path.join(OUT, 'discover-x5-static-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x5-static-390.png\` | 1 | 390 | Bản tĩnh · Reduce Motion, không so le | ${url} | ${DATE} |`);
    console.log('shot discover-x5-static-390.png');
    await context.close();
  }

  /* overview: four frames side by side */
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
const section = `\n## discover — Ngày 4 · ${DATE}\n\n| File | Bước | Khung | Trạng thái | Nguồn | Ngày |\n| --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n\nẢnh chụp Chromium 1:1 (deviceScaleFactor 1, giờ Asia/Ho_Chi_Minh). 28 frame chuẩn 7 bước × 4 khung chạy \`reducedMotion: reduce\`; 5 ảnh \`x1–x5\` là bằng chứng cho sheet/CTA, map đã lọc, Saved, Host và bản tĩnh. Không có màn hình bịa; mọi ảnh dùng dữ liệu trong \`screen.js\`.\n`;
/* frames/ is shared by five clusters: replace only this cluster's section. */
const withoutDiscover = existing.replace(/\n## discover — [\s\S]*?(?=\n## |\s*$)/g, '').trimEnd();
await writeFile(captureFile, `${withoutDiscover}\n${section}`, 'utf8');
console.log(`capture-discover day-04: ${rows.length} image(s) → ${OUT}`);
