// Ảnh theo vai: mỗi vai ở đúng màn nó khác (chào · consent · đăng nhập · xong).
//   node /tmp/bb-static.mjs            # tĩnh, cổng 4174
//   node docs/prototypes/day-05-roles/onboarding/capture-roles.mjs
//
// Ghi frames/onboarding-role-<vai>-<bước>-<khung>.png, nối một mục vào capture.md.
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.BB_BASE || 'http://127.0.0.1:4174/day-05-roles/onboarding/index.html';
const OUT = path.resolve('docs/prototypes/day-05-roles/frames');
const SIZES = { 390: [390, 844], 834: [834, 1194], 1194: [1194, 834], 1440: [1440, 900] };
const SHOTS = [
  { role: 'member', team: '', steps: [1, 8, 9], extra: '' },
  { role: 'host', team: '', steps: [1, 8, 9], extra: '' },
  { role: 'team', team: 'finance', steps: [7, 9], extra: '' },
  { role: 'admin', team: '', steps: [7, 9], extra: '' },
  { role: 'team', team: 'manager', steps: [7], extra: '' },
  { role: 'team', team: 'lane', steps: [7], extra: '' },
  { role: 'team', team: 'helper', steps: [7], extra: '' },
];
const date = new Date().toISOString().slice(0, 10);
const pad2 = (n) => String(n).padStart(2, '0');

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const rows = [];
try {
  for (const shot of SHOTS) {
    for (const step of shot.steps) {
      for (const [size, [w, h]] of Object.entries(SIZES)) {
        const q = new URLSearchParams({ role: shot.role, step: String(step), embed: '1', capture: '1' });
        if (shot.team) q.set('team', shot.team);
        const url = `${BASE}?${q}`;
        const context = await browser.newContext({
          viewport: { width: w, height: h },
          deviceScaleFactor: 1,
          colorScheme: 'light',
          locale: 'vi-VN',
          timezoneId: 'Asia/Ho_Chi_Minh',
          reducedMotion: 'reduce',
        });
        const page = await context.newPage();
        await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
        await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
        await page.evaluate(async () => {
          if (document.fonts?.ready) await document.fonts.ready;
          await Promise.all([...document.images].map((img) => (img.complete
            ? Promise.resolve()
            : new Promise((res) => {
              img.addEventListener('load', res, { once: true });
              img.addEventListener('error', res, { once: true });
            }))));
        });
        await page.waitForTimeout(200);
        const who = shot.team ? `${shot.role}-${shot.team}` : shot.role;
        const file = `onboarding-role-${who}-${pad2(step)}-${size}.png`;
        await page.screenshot({ path: path.join(OUT, file), animations: 'disabled' });
        rows.push(`| \`${file}\` | ${step} · ${who} | ${w}×${h} | ${url} | ${date} |`);
        console.log('shot', file);
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

const captureFile = path.join(OUT, 'capture.md');
let existing = '';
try { existing = await readFile(captureFile, 'utf8'); } catch { existing = '# Capture log\n'; }
const section = `\n## onboarding · vai — ${date}\n\nMỗi vai ở đúng màn nó khác: chào (§1), consent tổ chức (§7), xong (§9).\n\n| File | Bước · vai | Khung | Nguồn | Ngày |\n| --- | --- | --- | --- | --- |\n${rows.join('\n')}\n`;
await writeFile(captureFile, `${existing.trimEnd()}\n${section}`, 'utf8');
console.log(`capture-roles: ${rows.length} ảnh → ${OUT}`);
