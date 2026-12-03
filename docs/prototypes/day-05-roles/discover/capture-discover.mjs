// Chụp cụm 2/5 Ngày 5: 7 trạng thái × 4 khung, overview và 7 ảnh bằng chứng lớp vai.
//   node docs/prototypes/day-05-roles/discover/capture-discover.mjs --url http://127.0.0.1:4202
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? String(args[i + 1] || '') : fallback;
};
const base = (arg('url', 'http://127.0.0.1:4202') + '/day-05-roles/discover/index.html').replace(/\/+$/, '');
const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.resolve(arg('out', path.join(HERE, '..', 'frames')));
const SIZES = { '390': [390, 844], '834': [834, 1194], '1194': [1194, 834], '1440': [1440, 900] };
const STEPS = [1, 2, 3, 4, 5, 6, 7];
const DATE = new Date().toISOString().slice(0, 10);
const pad2 = (n) => String(n).padStart(2, '0');

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const rows = [];

async function open(size, step, { role = '', reduce = true, embed = true, capture = true } = {}) {
  const [w, h] = SIZES[size];
  const context = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: 'light',
    locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh',
    reducedMotion: reduce ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const query = new URLSearchParams();
  if (embed) query.set('embed', '1');
  if (capture) query.set('capture', '1');
  query.set('step', String(step));
  if (role) query.set('role', role);
  const url = `${base}?${query.toString()}`;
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
  /* 7 states × 4 frames, the default role lens of each state (guest 1–2, member 3–6, host 7) */
  for (const step of STEPS) {
    for (const size of Object.keys(SIZES)) {
      const { page, context, url } = await open(size, step);
      await shot(page, context, `discover-${pad2(step)}-${size}.png`, `Bước ${step} · tĩnh`, url, step, size, 'reduced-motion');
    }
  }

  /* Guest still sees Browse, Search and Map at every width; Home guest is discover-01. */
  for (const size of Object.keys(SIZES)) {
    for (const [step, view, label] of [[3, 'browse', 'Duyệt'], [4, 'search', 'Tìm'], [5, 'map', 'Bản đồ']]) {
      const { page, context, url } = await open(size, step, { role: 'guest' });
      const file = `discover-guest-${view}-${size}.png`;
      await page.screenshot({ path: path.join(OUT, file), animations: 'disabled' });
      rows.push(`| \`${file}\` | ${step} | ${size} | Khách · ${label} vẫn xem được | ${url} | ${DATE} |`);
      console.log(`shot ${file}`);
      await context.close();
    }
  }

  /* Evidence for the role layer: each frame answers a different question. */
  {
    const { page, context, url } = await open('390', 1, { role: 'guest', reduce: false });
    await page.locator('.rrow .hbtn').first().click();
    await page.waitForTimeout(260);
    await page.screenshot({ path: path.join(OUT, 'discover-x1-guest-gate-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x1-guest-gate-390.png\` | 1 | 390 | Khách · lưu bị chặn, nói lý do | ${url} | ${DATE} |`);
    console.log('shot discover-x1-guest-gate-390.png');
    await context.close();
  }
  {
    const { page, context, url } = await open('1440', 1, { role: 'admin', reduce: false });
    await page.locator('.roleband [data-perms]').click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'discover-x2-permissions-1440.png'), animations: 'disabled' });
    rows.push(`| \`discover-x2-permissions-1440.png\` | 1 | 1440 | Admin · bảng quyền 5 việc × 8 vai | ${url} | ${DATE} |`);
    console.log('shot discover-x2-permissions-1440.png');
    await context.close();
  }
  {
    /* No manual scroll: the sheet is sized to the viewport, so opening it already shows
       all five action rows and the 8-role table. */
    const { page, context, url } = await open('390', 1, { role: 'admin', reduce: false });
    await page.locator('.roleband [data-perms]').click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'discover-x3-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x3-390.png\` | 1 | 390 | Admin · bảng quyền 5 việc × 8 vai, dòng Xem không bị cắt ở 390 | ${url} | ${DATE} |`);
    console.log('shot discover-x3-390.png');
    await context.close();
  }
  for (const size of ['834', '1194']) {
    const { page, context, url } = await open(size, 1, { role: 'admin', reduce: false });
    await page.locator('.roleband [data-perms]').click();
    await page.waitForTimeout(300);
    const file = `discover-permissions-${size}.png`;
    await page.screenshot({ path: path.join(OUT, file), animations: 'disabled' });
    rows.push(`| \`${file}\` | 1 | ${size} | Admin · bảng quyền đủ 5 việc × 8 vai | ${url} | ${DATE} |`);
    console.log(`shot ${file}`);
    await context.close();
  }
  {
    const { page, context, url } = await open('390', 7, { role: 'admin', reduce: false });
    await page.locator('.rrow[data-ev="bunchay"]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-admin-remove]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-remove-confirm]').click();
    await page.waitForTimeout(160);
    await page.screenshot({ path: path.join(OUT, 'discover-x4-remove-blocked-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x4-remove-blocked-390.png\` | 7 | 390 | Admin · remove bị chặn vì 1 vé đang giữ | ${url} | ${DATE} |`);
    console.log('shot discover-x4-remove-blocked-390.png');
    await context.close();
  }
  {
    const { page, context, url } = await open('390', 7, { role: 'admin', reduce: false });
    await page.locator('.rrow[data-ev="phimcu"]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-admin-remove]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-remove-reason]').selectOption('host');
    await page.locator('[data-remove-confirm]').click();
    await page.waitForTimeout(320);
    await page.screenshot({ path: path.join(OUT, 'discover-x5-remove-done-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x5-remove-done-390.png\` | 7 | 390 | Admin · remove xong, có Hoàn tác | ${url} | ${DATE} |`);
    console.log('shot discover-x5-remove-done-390.png');
    await context.close();
  }
  {
    const { page, context, url } = await open('390', 7, { role: 'manager', reduce: false });
    await page.screenshot({ path: path.join(OUT, 'discover-x6-team-strip-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x6-team-strip-390.png\` | 7 | 390 | Manager · dải đội, 7 buổi, không tim | ${url} | ${DATE} |`);
    console.log('shot discover-x6-team-strip-390.png');
    await context.close();
  }

  /* The stage with its role switch, outside the four captured frames. */
  {
    const { page, context, url } = await open('1440', 1, { role: 'admin', reduce: false, embed: false, capture: false });
    await page.screenshot({ path: path.join(OUT, 'discover-x7-role-switch-1440.png'), animations: 'disabled' });
    rows.push(`| \`discover-x7-role-switch-1440.png\` | 1 | 1440 | Stage · bộ chuyển 8 vai ngoài 4 khung | ${url} | ${DATE} |`);
    console.log('shot discover-x7-role-switch-1440.png');
    await context.close();
  }

  /* Guest hold gate, team edit gate, remove with no reason, remove over a cancelled/refund row. */
  {
    const { page, context, url } = await open('390', 1, { role: 'guest', reduce: false });
    await page.locator('.rrow[data-ev="saxsang"]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-guest-prompt]').click();
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(OUT, 'discover-x8-guest-hold-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x8-guest-hold-390.png\` | 1 | 390 | Khách · giữ chỗ bị chặn, nói lý do | ${url} | ${DATE} |`);
    console.log('shot discover-x8-guest-hold-390.png');
    await context.close();
  }
  {
    const { page, context, url } = await open('390', 7, { role: 'manager', reduce: false });
    await page.locator('.rrow[data-ev="saxsang"]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-gate="edit"]').click();
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(OUT, 'discover-x9-team-edit-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x9-team-edit-390.png\` | 7 | 390 | Manager · sửa buổi bị chặn, nói lý do | ${url} | ${DATE} |`);
    console.log('shot discover-x9-team-edit-390.png');
    await context.close();
  }
  {
    const { page, context, url } = await open('390', 7, { role: 'admin', reduce: false });
    await page.locator('.rrow[data-ev="phimcu"]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-admin-remove]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-remove-confirm]').click();
    await page.waitForTimeout(180);
    await page.screenshot({ path: path.join(OUT, 'discover-x10-remove-no-reason-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x10-remove-no-reason-390.png\` | 7 | 390 | Admin · remove thiếu lý do, nói lý do | ${url} | ${DATE} |`);
    console.log('shot discover-x10-remove-no-reason-390.png');
    await context.close();
  }
  {
    const { page, context, url } = await open('390', 7, { role: 'admin', reduce: false });
    await page.locator('.rrow[data-ev="bandai"]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-admin-remove]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-remove-confirm]').click();
    await page.waitForTimeout(180);
    await page.screenshot({ path: path.join(OUT, 'discover-x11-remove-refund-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x11-remove-refund-390.png\` | 7 | 390 | Admin · remove bị chặn vì hoàn tiền có thể mở | ${url} | ${DATE} |`);
    console.log('shot discover-x11-remove-refund-390.png');
    await context.close();
  }

  {
    const { page, context, url } = await open('390', 7, { role: 'admin', reduce: false });
    await page.locator('.rrow[data-ev="tranhtoi"]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-admin-remove]').click();
    await page.waitForTimeout(220);
    await page.locator('[data-remove-confirm]').click();
    await page.waitForTimeout(180);
    await page.screenshot({ path: path.join(OUT, 'discover-x12-remove-dispute-390.png'), animations: 'disabled' });
    rows.push(`| \`discover-x12-remove-dispute-390.png\` | 7 | 390 | Admin · remove bị chặn vì tranh chấp mở | ${url} | ${DATE} |`);
    console.log('shot discover-x12-remove-dispute-390.png');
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
    rows.push(`| \`${file}\` | 1 | 1440 | Cả 4 khung · bước 1 · khách | ${url} | ${DATE} |`);
    console.log(`shot ${file}`);
    await context.close();
  }
} finally {
  await browser.close();
}

const captureFile = path.join(HERE, 'capture-discover.md');
let existing = '';
try {
  existing = await readFile(captureFile, 'utf8');
} catch {
  existing = '# Capture log\n';
}
const section = `\n## discover — Ngày 5 · ${DATE}\n\n| File | Bước | Khung | Trạng thái | Nguồn | Ngày |\n| --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n\nẢnh chụp Chromium 1:1 (deviceScaleFactor 1, giờ Asia/Ho_Chi_Minh). 28 frame chuẩn 7 bước × 4 khung chạy \`reducedMotion: reduce\`; 12 ảnh \`discover-guest-*\` chứng minh khách vẫn xem Duyệt/Tìm/Bản đồ ở cả bốn khung; 12 ảnh \`x1–x12\` là bằng chứng cho gate khách lưu/giữ chỗ, bảng quyền 5×8, remove bị chặn/đã xong/thiếu lý do/hoàn tiền/tranh chấp, dải đội và bộ chuyển vai trên stage; \`discover-permissions-834.png\` / \`discover-permissions-1194.png\` là bảng quyền ở hai khung còn lại. Ảnh app không có màn hình bịa; mọi ảnh dùng dữ liệu trong \`screen.js\`.\n`;
/* The cluster keeps its own detailed log; frames/capture.md is shared with the
   other clusters, so append the same section there without touching theirs. */
const withoutDiscover = existing.replace(/\n## discover — Ngày 5 · [\s\S]*?(?=\n## |\s*$)/g, '').trimEnd();
await writeFile(captureFile, `${withoutDiscover}\n${section}`, 'utf8');
const sharedFile = path.join(HERE, '..', 'frames', 'capture.md');
try {
  const shared = await readFile(sharedFile, 'utf8');
  const sharedWithout = shared.replace(/\n## discover — Ngày 5 · [\s\S]*?(?=\n## |\s*$)/g, '').trimEnd();
  await writeFile(sharedFile, `${sharedWithout}\n${section}`, 'utf8');
} catch (err) {
  console.warn(`capture.md chưa cập nhật: ${err.message}`);
}
console.log(`capture-discover day-05: ${rows.length} image(s) → ${OUT}`);
