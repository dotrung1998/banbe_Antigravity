/* Build the day-02 overview from the 20 captured frames.
   Five rows (steps 1, 2, 5, 6, 8) × four frames, so the single image shows the
   welcome, the three questions, the reveal, consent and the login at 390 / 834 / 1194 / 1440.
   Images are embedded as data URLs, so this needs no server.

   Usage: node docs/prototypes/day-02-shell/onboarding/overview.mjs
*/
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const framesDir = path.resolve(here, '../frames');
const outFile = path.join(framesDir, 'onboarding-overview-1440.png');

const STEPS = [
  { n: 1, label: 'Chào', group: 'Welcome · màn đầu không phải tờ khai' },
  { n: 2, label: 'Sở thích', group: '3 câu hỏi · 5 loại + Tất cả loại' },
  { n: 5, label: 'Dành cho bạn', group: 'For You reveal · đã trả lời' },
  { n: 6, label: 'Bản tin', group: 'Consent · mặc định tắt' },
  { n: 8, label: 'Đăng nhập', group: 'Login · sau giá trị' },
];
const SIZES = [
  { w: 390, h: 844 },
  { w: 834, h: 1194 },
  { w: 1194, h: 834 },
  { w: 1440, h: 900 },
];
const pad = (n) => String(n).padStart(2, '0');

const rows = [];
for (const step of STEPS) {
  const cells = [];
  for (const size of SIZES) {
    const file = `onboarding-${pad(step.n)}-${size.w}.png`;
    const bytes = await readFile(path.join(framesDir, file));
    cells.push(`<figure class="cell">
      <div class="shot"><img src="data:image/png;base64,${bytes.toString('base64')}" alt="Bước ${step.n}, khung ${size.w}"></div>
      <figcaption><span class="file">${file}</span><span class="dim">${size.w}×${size.h}</span></figcaption>
    </figure>`);
  }
  rows.push(`<div class="rowhead"><b>${pad(step.n)} · ${step.label}</b><span>${step.group}</span></div>${cells.join('')}`);
}

const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #f7f4ec; color: #1b1916; }
  body { font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; }
  .sheet { width: 1440px; padding: 28px 32px 34px; }
  header { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; padding-bottom: 16px; border-bottom: 1px solid rgba(27,25,22,.18); }
  .kicker { margin: 0 0 5px; font-size: 10px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: #85502e; }
  h1 { margin: 0; font-family: Georgia, "Times New Roman", serif; font-size: 38px; font-weight: 500; line-height: 1; letter-spacing: -.025em; }
  header p { margin: 0; max-width: 470px; font-size: 12px; line-height: 1.55; color: rgba(27,25,22,.62); text-align: right; }
  .grid { display: grid; grid-template-columns: 176px repeat(4, minmax(0, 1fr)); gap: 9px 11px; margin-top: 18px; align-items: stretch; }
  .corner, .colhead { padding: 7px 9px; border-bottom: 1px solid rgba(27,25,22,.16); font-size: 9px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: rgba(27,25,22,.55); }
  .colhead { text-align: center; }
  .rowhead { display: flex; flex-direction: column; justify-content: center; gap: 3px; padding: 12px 9px; border-top: 1px solid rgba(27,25,22,.12); }
  .rowhead b { font-family: Georgia, "Times New Roman", serif; font-size: 16px; font-weight: 500; line-height: 1.15; }
  .rowhead span { font-size: 9px; letter-spacing: .06em; text-transform: uppercase; color: rgba(27,25,22,.5); line-height: 1.45; }
  .cell { margin: 0; padding: 7px 7px 6px; display: flex; flex-direction: column; gap: 5px; background: #fff; border: 1px solid rgba(27,25,22,.13); border-radius: 9px; box-shadow: 0 6px 16px -14px rgba(27,25,22,.35); min-width: 0; }
  .shot { height: 248px; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #f7f4ec; border-radius: 5px; }
  .shot img { display: block; max-width: 100%; max-height: 248px; object-fit: contain; box-shadow: 0 1px 4px rgba(27,25,22,.12); }
  figcaption { display: flex; justify-content: space-between; gap: 6px; min-width: 0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 8.5px; line-height: 1.35; color: rgba(27,25,22,.58); }
  .file { overflow-wrap: anywhere; }
  .dim { flex: none; font-variant-numeric: tabular-nums; }
  .shell { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 16px; }
  .measure { padding: 11px 13px; border: 1px solid rgba(27,25,22,.14); border-radius: 9px; background: #fbf8f1; }
  .measure b { display: block; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: rgba(27,25,22,.55); }
  .measure strong { display: block; margin-top: 3px; font-family: Georgia, "Times New Roman", serif; font-size: 19px; font-weight: 500; }
  .measure span { display: block; margin-top: 3px; font-size: 10.5px; line-height: 1.45; color: rgba(27,25,22,.62); }
  footer { display: flex; justify-content: space-between; gap: 24px; margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(27,25,22,.16); font-size: 10px; line-height: 1.5; color: rgba(27,25,22,.58); }
</style></head><body>
<main class="sheet">
  <header>
    <div><p class="kicker">banbe · prototype · ngày 2/8 · cụm 1/5</p><h1>Một tờ giấy trong vỏ</h1></div>
    <p>5 bước × 4 khung = 20 frame.<br>Rail ở ≥834 (76 · 204 · 220 px), không dock trong flow.<br>Chụp 28.11.2026 · 1:1 từ <code>?embed=1&amp;capture=1</code>.</p>
  </header>
  <div class="grid">
    <div class="corner">Bước / khung</div>
    ${SIZES.map((s) => `<div class="colhead">${s.w}×${s.h}</div>`).join('')}
    ${rows.join('')}
  </div>
  <div class="shell">
    <div class="measure"><b>390 · chỉ header</b><strong>350 px</strong><span>Paper 390, nội dung chính 350. Không rail, không dock; lối ra nằm trong header.</span></div>
    <div class="measure"><b>834 · rail 76</b><strong>418 px</strong><span>Paper 758; nội dung chính 418 (vẫn rộng hơn màn 390), evidence 243.</span></div>
    <div class="measure"><b>1194 · rail 204</b><strong>506 px</strong><span>Paper 990, tờ giấy 958 trong rãnh 16; evidence 303. Rail mang 8 chương.</span></div>
    <div class="measure"><b>1440 · rail 220</b><strong>620 px</strong><span>Tờ giấy 1180 trong rãnh 20; evidence 371. Cột đọc không bị kéo thành 1440.</span></div>
  </div>
  <footer><span>20 frame chụp 1:1; 32/32 tổ hợp live đã qua <code>scrollWidth === clientWidth</code> (document và paper), không ảnh vỡ, đúng một bước hiện, 0 dock, 0 lỗi console.</span><span>Nguồn: docs/prototypes/day-02-shell/frames/</span></footer>
</main>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
  });
  await page.screenshot({ path: outFile, fullPage: true });
  const size = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  console.log(`overview: ${outFile} (${size.w}×${size.h})`);
} finally {
  await browser.close();
}
