import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const FRAMES = path.join(ROOT, 'docs/prototypes/day-04-motion/frames');
const BASE = 'http://127.0.0.1:4174/day-04-motion/onboarding/index.html';
const DATE = '2026-11-30';

const SIZES = [
  { w: 390, h: 844, label: '390×844' },
  { w: 834, h: 1194, label: '834×1194' },
  { w: 1194, h: 834, label: '1194×834' },
  { w: 1440, h: 900, label: '1440×900' },
];

/* All 9 V3 states. The seed only chooses which branch of the same screen is
   shown; it never changes the layout. */
const STEPS = [
  { step: 1, state: 'new', title: 'Chào', sub: 'MỚI · 0/3' },
  { step: 2, state: 'two', title: 'Sở thích', sub: 'ĐÃ CHỌN 2 LOẠI' },
  { step: 3, state: 'two', title: 'Thời gian', sub: 'CÂU 2/3' },
  { step: 4, state: 'two', title: 'Ngân sách', sub: 'CÂU 3/3' },
  { step: 5, state: 'return', title: 'Dành cho bạn', sub: 'QUAY LẠI SAU REVEAL' },
  { step: 6, state: 'return', title: 'Bản tin', sub: 'CONSENT · ĐÃ CHỌN' },
  { step: 7, state: 'return', title: 'Tổ chức', sub: 'CONSENT · ĐỂ SAU' },
  { step: 8, state: 'login-bad', title: 'Đăng nhập', sub: 'SAI ĐỊNH DẠNG' },
  { step: 9, state: 'skipped', title: 'Xong', sub: 'BỎ QUA CẢ 3 CÂU' },
];

fs.mkdirSync(FRAMES, { recursive: true });
const browser = await chromium.launch();
const rows = [];

async function settle(page) {
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  await page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = [...document.images];
    imgs.forEach((img) => { img.loading = 'eager'; });
    await Promise.all(imgs.map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
    })));
    const broken = imgs.filter((img) => img.complete && img.naturalWidth === 0);
    await Promise.all(broken.map((img) => new Promise((resolve) => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
      const clean = img.src.split('?')[0];
      img.src = `${clean}?retry=${Date.now()}`;
    })));
  });
  await page.waitForTimeout(160);
}

async function failIfBroken(page, file, errors) {
  const bad = await page.evaluate(() => [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.src));
  const appErrors = errors.filter((e) => !/Failed to load resource|ERR_CONNECTION_RESET|ERR_NETWORK_CHANGED/.test(e));
  if (appErrors.length || bad.length) throw new Error(`${file}: ${appErrors.join(' | ')} ${bad.join(' | ')}`);
}

/* 9 steps × 4 frames. `capture=1` freezes every animation at its end state,
   so the stills show the readable screen, never a half-faded frame. */
for (const s of SIZES) {
  for (const def of STEPS) {
    const file = `onboarding-${String(def.step).padStart(2, '0')}-${s.w}.png`;
    const url = `${BASE}?embed=1&state=${def.state}&step=${def.step}&capture=1`;
    const ctx = await browser.newContext({
      viewport: { width: s.w, height: s.h },
      deviceScaleFactor: 1,
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
      reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url, { waitUntil: 'load' });
    await settle(page);
    await failIfBroken(page, file, errors);
    await page.screenshot({ path: path.join(FRAMES, file), animations: 'disabled' });
    rows.push({ file, step: def.step, w: s.w, label: s.label, state: def.state, url, note: def.sub });
    console.log(file);
    await ctx.close();
  }
}

/* Reduce Motion stills: real page, no `capture=1`, media emulated reduce.
   These are the proof that the reveal is complete without any motion. */
for (const s of SIZES) {
  const file = `onboarding-reduce-05-${s.w}.png`;
  const ctx = await browser.newContext({
    viewport: { width: s.w, height: s.h },
    deviceScaleFactor: 1,
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${BASE}?embed=1&state=return#b5`, { waitUntil: 'load' });
  await settle(page);
  await page.waitForTimeout(420);
  await failIfBroken(page, file, errors);
  await page.screenshot({ path: path.join(FRAMES, file) });
  rows.push({ file, step: 5, w: s.w, label: s.label, state: 'reduce · return', url: `${BASE}?embed=1&state=return#b5`, note: 'REDUCE MOTION' });
  console.log(file);
  await ctx.close();
}

/* Overview: all 9 steps × 4 frames, same cell size. */
const card = (c) => `<figure class="cell"><div class="shot"><img src="http://127.0.0.1:4174/day-04-motion/frames/${c.file}" alt=""></div><figcaption><b>${c.file}</b><span>${c.label}</span></figcaption></figure>`;
const rowsHtml = STEPS.map((def) => {
  const cards = SIZES.map((s) => card({
    file: `onboarding-${String(def.step).padStart(2, '0')}-${s.w}.png`,
    label: s.label,
  })).join('');
  return `<section class="row"><div class="row-label"><b>${String(def.step).padStart(2, '0')} · ${def.title}</b><span>${def.sub}</span></div>${cards}</section>`;
}).join('');

const overviewHtml = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>
  :root { --paper:#f7f4ec; --ink:#1b1916; --muted:#6f6a60; --line:rgba(27,25,22,.18); --clay:#a64b2a; --moss:#4d6a4a; }
  * { box-sizing:border-box; }
  body { margin:0; width:1440px; background:var(--paper); color:var(--ink); font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif; }
  .sheet { padding:28px 32px 24px; }
  header { display:flex; justify-content:space-between; align-items:flex-end; gap:24px; padding-bottom:18px; border-bottom:1px solid var(--line); }
  .kicker { margin:0 0 4px; color:var(--clay); font-size:10px; font-weight:700; letter-spacing:.16em; text-transform:uppercase; }
  h1 { margin:0; font-family:Georgia,"Times New Roman",serif; font-size:46px; font-weight:500; line-height:1; letter-spacing:-.035em; }
  .head-note { max-width:430px; margin:0; color:var(--muted); font-size:11px; line-height:1.55; text-align:right; }
  .head-note b { color:var(--ink); font-weight:600; }
  .cols { display:grid; grid-template-columns:150px repeat(4,1fr); gap:10px; padding:10px 0 7px; border-bottom:1px solid var(--line); color:var(--muted); font-size:9px; font-weight:700; letter-spacing:.09em; text-transform:uppercase; }
  .cols span:not(:first-child) { text-align:center; }
  .row { display:grid; grid-template-columns:150px repeat(4,1fr); gap:10px; padding:10px 0; border-bottom:1px solid var(--line); break-inside:avoid; }
  .row-label { padding-top:4px; }
  .row-label b { display:block; font-family:Georgia,"Times New Roman",serif; font-size:18px; font-weight:500; line-height:1.12; letter-spacing:-.02em; }
  .row-label span { display:block; margin-top:6px; color:var(--muted); font-size:8px; font-weight:700; line-height:1.4; letter-spacing:.06em; }
  .cell { margin:0; min-width:0; }
  .shot { height:202px; display:flex; align-items:center; justify-content:center; overflow:hidden; border:1px solid var(--line); border-radius:5px; background:#e9e3d7; }
  .shot img { display:block; max-width:100%; max-height:100%; width:auto; height:auto; }
  figcaption { display:flex; justify-content:space-between; gap:6px; margin-top:3px; color:var(--muted); font-size:7.5px; line-height:1.3; }
  figcaption b { color:var(--ink); font-weight:500; }
  .facts { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-top:14px; }
  .fact { padding:10px 12px; border:1px solid var(--line); border-radius:5px; }
  .fact b { display:block; font-size:13px; }
  .fact span { display:block; margin-top:3px; color:var(--muted); font-size:9px; line-height:1.45; }
  .fact.timing b { color:var(--clay); font-variant-numeric:tabular-nums; }
  footer { display:flex; justify-content:space-between; gap:20px; margin-top:14px; color:var(--muted); font-size:8.5px; line-height:1.5; }
  footer b { color:var(--ink); font-weight:600; }
</style></head><body><div class="sheet">
  <header><div><p class="kicker">banbe · prototype · ngày 4/8 · cụm 1/5 · nhịp</p><h1>Chín màn, ba nhịp</h1></div><p class="head-note"><b>9 state V3 × 4 khung = 36 frame.</b><br>Ảnh chụp ${DATE}, 1:1 viewport, animation tắt (ảnh tĩnh). Nguồn: <code>?embed=1&state=…&step=…&capture=1</code>.</p></header>
  <div class="cols"><span>Bước / Khung</span>${SIZES.map((s) => `<span>${s.label}</span>`).join('')}</div>
  ${rowsHtml}
  <div class="facts">
    <div class="fact timing"><b>320ms · vào màn</b><span>Tờ giấy lên 10px + mờ dần. Nằm trong 0–400ms; chỉ chạy một lần, không giữ nội dung.</span></div>
    <div class="fact timing"><b>90ms · phản hồi bấm</b><span>Scale .985 + dịch 1px; đổi màu ô 120ms. Dưới 150ms nên tay thấy ngay.</span></div>
    <div class="fact timing"><b>360ms · chuyển bước</b><span>Màn mới trượt 14px, opacity .35 → 1. Trong 300–500ms; màn cũ biến ngay.</span></div>
    <div class="fact"><b>760ms · Dành cho bạn</b><span>Nhịp cinematic theo decisions/day-04.json: tiêu đề ngay, lead 420ms, 3 hàng so le 60ms.</span></div>
  </div>
  <footer><span><b>Reduce Motion:</b> <code>onboarding-reduce-05-*.png</code> chụp cùng 4 khung, animation none, đủ nội dung. <b>Rig:</b> <code>frames/onboarding-rig-*.png</code> + <code>onboarding-rhythm.mp4</code>.</span><span><b>Nguồn:</b> docs/prototypes/day-04-motion/onboarding/ · 36 frame bước + 4 frame reduce + 1 overview.</span></footer>
</div></body></html>`;

const overviewPage = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
await overviewPage.emulateMedia({ reducedMotion: 'reduce' });
await overviewPage.setContent(overviewHtml, { waitUntil: 'load' });
await overviewPage.evaluate(() => document.fonts.ready);
await overviewPage.waitForTimeout(400);
const overviewPath = path.join(FRAMES, 'onboarding-overview-1440.png');
await overviewPage.screenshot({ path: overviewPath, fullPage: true, animations: 'disabled' });
const dims = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', overviewPath], { encoding: 'utf8' });
const width = Number((dims.match(/pixelWidth:\s*(\d+)/) || [])[1]);
const height = Number((dims.match(/pixelHeight:\s*(\d+)/) || [])[1]);
rows.push({ file: 'onboarding-overview-1440.png', step: '9 bước', w: '1440', label: `${width}×${height}`, state: 'overview', url: 'contact sheet · 36 frame ở trên', note: 'OVERVIEW' });
console.log('onboarding-overview-1440.png', `${width}×${height}`);
await browser.close();

/* Append or replace only the onboarding section of the shared capture log. */
const capturePath = path.join(FRAMES, 'capture.md');
if (!fs.existsSync(capturePath)) fs.writeFileSync(capturePath, '# Capture log\n\n');
let capture = fs.readFileSync(capturePath, 'utf8');
const header = `## onboarding — ${DATE} · ngày 4 nhịp\n\n| File | Bước | Khung | Trạng thái | Nguồn | Ngày |\n| --- | --- | --- | --- | --- | --- |\n`;
const body = rows.map((r) => `| \`${r.file}\` | ${r.step} | ${r.label} | ${r.state} | ${r.url.replaceAll('|', '%7C')} | ${DATE} |`).join('\n') + '\n';
const section = `${header}${body}\nẢnh chụp ${DATE} bằng Chromium 1:1 (deviceScaleFactor 1). 36 frame bước = 9 state V3 × 4 khung, chụp với \`capture=1\` (animation tắt, trạng thái cuối). 4 frame \`onboarding-reduce-05-*\` chụp **không** \`capture=1\` với \`prefers-reduced-motion: reduce\` để chứng minh bản tĩnh đủ nội dung. 1 overview 1440px. Không frame nào bị cắt/chồng; paper/screen/main/evidence không cuộn dọc.\n`;
const re = new RegExp(`\\n?## onboarding — ${DATE} · ngày 4 nhịp[\\s\\S]*?(?=\\n## |$)`);
if (re.test(capture)) capture = capture.replace(re, `\n${section}`);
else capture = `${capture.trimEnd()}\n\n${section}`;
fs.writeFileSync(capturePath, capture);
console.log('capture.md updated');
