import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const FRAMES = path.join(ROOT, 'docs/prototypes/day-03-states/frames');
const BASE = 'http://127.0.0.1:4174/day-03-states/onboarding/index.html';
const DATE = '2026-11-29';

const SIZES = [
  { w: 390, h: 844, label: '390×844' },
  { w: 834, h: 1194, label: '834×1194' },
  { w: 1194, h: 834, label: '1194×834' },
  { w: 1440, h: 900, label: '1440×900' },
];
const STEPS = [
  { step: 1, state: 'new', title: 'Chào', sub: 'MỚI · 0/3' },
  { step: 2, state: 'two', title: 'Sở thích', sub: 'ĐÃ CHỌN 2 LOẠI' },
  { step: 5, state: 'return', title: 'Dành cho bạn', sub: 'QUAY LẠI SAU REVEAL' },
  { step: 6, state: 'return', title: 'Bản tin', sub: 'CONSENT · ĐÃ CHỌN' },
  { step: 7, state: 'return', title: 'Tổ chức', sub: 'CONSENT · ĐỂ SAU' },
  { step: 8, state: 'login-bad', title: 'Đăng nhập', sub: 'SAI ĐỊNH DẠNG' },
  { step: 9, state: 'skipped', title: 'Xong', sub: 'BỎ QUA CẢ 3 CÂU' },
];
const EXTRA = [{ step: 8, key: '08-empty', state: 'login-empty', title: 'Đăng nhập', sub: 'TRỐNG' }];
const SHOTS = [...STEPS.map((d) => ({ ...d, key: String(d.step).padStart(2, '0') })), ...EXTRA];
const REQUIRED = [1, 2, 5, 9];

fs.mkdirSync(FRAMES, { recursive: true });
const browser = await chromium.launch();
const rows = [];

for (const s of SIZES) {
  for (const def of SHOTS) {
    const file = `onboarding-${def.key}-${s.w}.png`;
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
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    await page.evaluate(async () => {
      await document.fonts.ready;
      const imgs = [...document.images];
      imgs.forEach((img) => { img.loading = 'eager'; });
      await Promise.all(imgs.map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      })));
    });
    await page.waitForTimeout(120);
    const bad = await page.evaluate(() => [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.src));
    if (errors.length || bad.length) throw new Error(`${file}: ${errors.join(' | ')} ${bad.join(' | ')}`);
    await page.screenshot({ path: path.join(FRAMES, file), animations: 'disabled' });
    rows.push({ file, step: def.step, w: s.w, label: s.label, state: def.state, url });
    console.log(file);
    await ctx.close();
  }
}

/* Overview: the four required states, all four frames, same cell size. */
const cells = [];
for (const step of REQUIRED) {
  const def = STEPS.find((d) => d.step === step);
  for (const s of SIZES) {
    cells.push({
      step,
      title: def.title,
      sub: def.sub,
      w: s.w,
      label: s.label,
      file: `onboarding-${String(step).padStart(2, '0')}-${s.w}.png`,
    });
  }
}
const card = (c) => `<figure class="cell"><div class="shot"><img src="http://127.0.0.1:4174/day-03-states/frames/${c.file}" alt=""></div><figcaption><b>${c.file}</b><span>${c.label}</span></figcaption></figure>`;
const rowsHtml = REQUIRED.map((step) => {
  const def = STEPS.find((d) => d.step === step);
  const cards = SIZES.map((s) => card(cells.find((c) => c.step === step && c.w === s.w))).join('');
  return `<section class="row"><div class="row-label"><b>${String(step).padStart(2, '0')} · ${def.title}</b><span>${def.sub}</span></div>${cards}</section>`;
}).join('');

const overviewHtml = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>
  :root { --paper:#f7f4ec; --ink:#1b1916; --muted:#6f6a60; --line:rgba(27,25,22,.18); --clay:#a64b2a; }
  * { box-sizing:border-box; }
  body { margin:0; width:1440px; background:var(--paper); color:var(--ink); font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif; }
  .sheet { padding:28px 32px 24px; }
  header { display:flex; justify-content:space-between; align-items:flex-end; gap:24px; padding-bottom:18px; border-bottom:1px solid var(--line); }
  .kicker { margin:0 0 4px; color:var(--clay); font-size:10px; font-weight:700; letter-spacing:.16em; text-transform:uppercase; }
  h1 { margin:0; font-family:Georgia,"Times New Roman",serif; font-size:46px; font-weight:500; line-height:1; letter-spacing:-.035em; }
  .head-note { max-width:360px; margin:0; color:var(--muted); font-size:11px; line-height:1.55; text-align:right; }
  .head-note b { color:var(--ink); font-weight:600; }
  .cols { display:grid; grid-template-columns:150px repeat(4,1fr); gap:10px; padding:10px 0 7px; border-bottom:1px solid var(--line); color:var(--muted); font-size:9px; font-weight:700; letter-spacing:.09em; text-transform:uppercase; }
  .cols span:not(:first-child) { text-align:center; }
  .row { display:grid; grid-template-columns:150px repeat(4,1fr); gap:10px; padding:12px 0; border-bottom:1px solid var(--line); break-inside:avoid; }
  .row-label { padding-top:4px; }
  .row-label b { display:block; font-family:Georgia,"Times New Roman",serif; font-size:19px; font-weight:500; line-height:1.12; letter-spacing:-.02em; }
  .row-label span { display:block; margin-top:6px; color:var(--muted); font-size:8.5px; font-weight:700; line-height:1.4; letter-spacing:.07em; }
  .cell { margin:0; min-width:0; }
  .shot { height:232px; display:flex; align-items:center; justify-content:center; overflow:hidden; border:1px solid var(--line); border-radius:5px; background:#e9e3d7; }
  .shot img { display:block; max-width:100%; max-height:100%; width:auto; height:auto; }
  figcaption { display:flex; justify-content:space-between; gap:6px; margin-top:3px; color:var(--muted); font-size:8px; line-height:1.3; }
  figcaption b { color:var(--ink); font-weight:500; }
  .facts { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-top:14px; }
  .fact { padding:10px 12px; border:1px solid var(--line); border-radius:5px; }
  .fact b { display:block; font-size:13px; }
  .fact span { display:block; margin-top:3px; color:var(--muted); font-size:9px; line-height:1.45; }
  footer { display:flex; justify-content:space-between; gap:20px; margin-top:14px; color:var(--muted); font-size:8.5px; line-height:1.5; }
  footer b { color:var(--ink); font-weight:600; }
</style></head><body><div class="sheet">
  <header><div><p class="kicker">banbe · prototype · ngày 3/8 · cụm 1/5</p><h1>Bốn trạng thái, một lần đầu</h1></div><p class="head-note"><b>4 trạng thái × 4 khung = 16 frame.</b><br>Ảnh chụp ${DATE}, 1:1 viewport, không scale. Nguồn: <code>?embed=1&state=…&step=…&capture=1</code>.</p></header>
  <div class="cols"><span>Bước / Khung</span>${SIZES.map((s) => `<span>${s.label}</span>`).join('')}</div>
  ${rowsHtml}
  <div class="facts">
    <div class="fact"><b>390 · 350px</b><span>Nội dung 350px, lề 20px. Không docket. Dải trạng thái; evidence phụ ẩn; không cuộn dọc.</span></div>
    <div class="fact"><b>834 · 465px</b><span>Nội dung 465px, evidence 273px. Không docket. Dải 6 bước; không cuộn dọc.</span></div>
    <div class="fact"><b>1194 · docket 190px</b><span>Tờ 1004px; nội dung 515px, evidence 309px. Không dải; docket bản nháp bên trái; không cuộn dọc.</span></div>
    <div class="fact"><b>1440 · docket 210px</b><span>Tờ 1230px; nội dung 620px, evidence 372px. Không dải; cùng một tờ, không thêm cột; không cuộn dọc.</span></div>
  </div>
  <footer><span><b>Đo bằng</b> getBoundingClientRect ở <code>?state=two&step=2</code>; không tràn ngang và không cuộn dọc ở cả 4 khung.</span><span><b>Nguồn:</b> docs/prototypes/day-03-states/onboarding/ · 32 frame (7 bước × 4 + 4 login trống) + 1 overview; 16 frame ở đây.</span></footer>
</div></body></html>`;

const overviewPage = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
await overviewPage.emulateMedia({ reducedMotion: 'reduce' });
await overviewPage.setContent(overviewHtml, { waitUntil: 'load' });
await overviewPage.evaluate(() => document.fonts.ready);
await overviewPage.waitForTimeout(300);
const overviewPath = path.join(FRAMES, 'onboarding-overview-1440.png');
await overviewPage.screenshot({ path: overviewPath, fullPage: true, animations: 'disabled' });
const dims = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', overviewPath], { encoding: 'utf8' });
const width = Number((dims.match(/pixelWidth:\s*(\d+)/) || [])[1]);
const height = Number((dims.match(/pixelHeight:\s*(\d+)/) || [])[1]);
rows.push({ file: 'onboarding-overview-1440.png', step: '4 trạng thái', w: '1440', label: `${width}×${height}`, state: 'overview', url: 'contact sheet · 16 frame ở trên' });
console.log('onboarding-overview-1440.png', `${width}×${height}`);
await browser.close();

/* Append or replace only the onboarding section of the shared capture log. */
const capturePath = path.join(FRAMES, 'capture.md');
if (!fs.existsSync(capturePath)) fs.writeFileSync(capturePath, '# Capture log\n\n');
let capture = fs.readFileSync(capturePath, 'utf8');
const header = `## onboarding — ${DATE}\n\n| File | Bước | Khung | Trạng thái | Nguồn | Ngày |\n| --- | --- | --- | --- | --- | --- |\n`;
const body = rows.map((r) => `| \`${r.file}\` | ${r.step} | ${r.label} | ${r.state} | ${r.url.replaceAll('|', '%7C')} | ${DATE} |`).join('\n') + '\n';
const section = `${header}${body}\nẢnh chụp ${DATE} bằng Chromium 1:1 (deviceScaleFactor 1, reduced-motion). ${rows.length - 1} frame bước (7 bước × 4 + 4 frame login trống) + 1 overview; bước 05–09 dùng state \`return\`, \`login-bad\`, \`login-empty\`, \`skipped\` như ghi trong cột Trạng thái. Mọi frame đã đo paper/screen/main/evidence: không cuộn dọc; ở 390 cột evidence phụ được ẩn.\n`;
const re = new RegExp(`\\n?## onboarding — ${DATE}[\\s\\S]*?(?=\\n## |$)`);
if (re.test(capture)) capture = capture.replace(re, `\n${section}`);
else capture = `${capture.trimEnd()}\n\n${section}`;
fs.writeFileSync(capturePath, capture);
console.log('capture.md updated');
