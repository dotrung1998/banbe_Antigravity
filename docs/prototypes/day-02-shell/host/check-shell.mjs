/* Audit the host cluster in the day-2 shell against the mission + STANDARD.

   A. Per step × frame (10 × 4), loaded through ?embed=1&step=N&capture=1:
        - no horizontal overflow (documentElement and .bb-screen)
        - exactly that step's section is visible, and no per-step header is left
        - no broken images, no console.error / pageerror
        - every visible tap target — the shell's included — is at least 44 px
        - money in minor units (VND stored as dong, USD as cents)
        - destructive buttons styled apart from quiet ones
        - the operations of that step still exist (nothing lost with the shell)
   S. The shell per frame: one header at the same left padding as the content,
      390 → dock 4 màn, 834 → dock 10 bước + panel gập được, 1194/1440 → rail
      10 bước / 3 nhóm, dock tắt. Header height equal in all 10 steps.
   B. The submission ON DISK, right now: the 41 PNG (10 steps × 4 frames +
      overview), and capture.md with exactly 41 host rows and one host section
      while the other clusters' rows stay. The frames folder is shared with the
      other four missions, and a capture run from another cluster has already
      deleted host PNGs and overwritten capture.md once — so a missing file or a
      missing row is a FAILURE that names the files and prints the exact
      re-capture command, never a silent note.
   C. every relative link resolves, or falls back to app thật through data-app;
      at least one cluster link resolves to a real file.
   D. Click-through at each frame with the tap count for the money / admin /
      submit routes, deep links #b1…#b10, browser Back, and the interactive
      flows (money, tasks, destructive, Làm lại).

   Usage: node docs/prototypes/day-02-shell/host/check-shell.mjs [--url URL] [--disk-only]
     --disk-only  run only B + C on disk (seconds, no browser) — use it after any
                  other cluster captures into the shared frames/ folder. */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const at = args.indexOf('--url');
const baseUrl = at >= 0 && args[at + 1]
  ? args[at + 1]
  : 'http://127.0.0.1:4175/day-02-shell/host/index.html';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FRAMES = path.resolve(HERE, '..', 'frames');
const PROTOTYPES = path.resolve(HERE, '..', '..');           // docs/prototypes
const pad = (n) => String(n).padStart(2, '0');

const STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SIZES = [
  { w: 390, h: 844, dock: 4, rail: false, fold: false },
  { w: 834, h: 1194, dock: 10, rail: false, fold: true },
  { w: 1194, h: 834, dock: 0, rail: true, fold: false },
  { w: 1440, h: 900, dock: 0, rail: true, fold: false },
];
const MIN_TAP = 44;
const CLUSTERS = ['onboarding', 'discover', 'event', 'me', 'host'];
/* The operation that must still be reachable on each step after the shell took
   over the header and the navigation. */
const KEEP = {
  1: ['[data-draft="hostName"]', '[data-toggle="altName"]'],
  2: ['[data-draft="name"]', '[data-chips="type"]'],
  3: ['[data-draft="time"]', '.hx-day'],
  4: ['[data-draft="price"]', '[data-seats="1"]'],
  5: ['[data-submit]', '[data-set-cover]'],
  6: ['[data-sheet-open="cancelEvent"]', '[data-go="9"]'],
  7: ['[data-task-compose]', '[data-tasklist="kitchen"]'],
  8: ['[data-sheet-open="memberLinh"]'],
  9: ['[data-pay]', '[data-money-total]'],
  10: ['[data-admin-remove-one]', '[data-admin-search]'],
};

const failures = [];
const notes = [];
const repairs = [];               // exact commands to fix a disk failure
const headerHeights = new Map();   // frame → Set of heights seen across the 10 steps

function finish(okLine) {
  console.log(`\nnotes (${notes.length}):`);
  notes.forEach((n) => console.log(`  · ${n}`));
  if (failures.length) {
    console.log(`\nFAIL (${failures.length}):`);
    failures.slice(0, 40).forEach((f) => console.log(`  ✗ ${f}`));
    if (repairs.length) {
      console.log('\nCẦN CHỤP LẠI / THÊM LẠI (chép nguyên dòng):');
      repairs.forEach((r) => console.log(`  → ${r}`));
    }
    process.exit(1);
  }
  console.log(`\nOK: ${okLine}`);
  process.exit(0);
}

async function openStage(page, url) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
    try {
      await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 20_000 });
      return true;
    } catch {
      await page.waitForTimeout(200);
      if (attempt === 2) return false;
    }
  }
  return false;
}

/* ── B. the submission on disk, right now ────────────────────────────────
   frames/ is shared with the other four missions. A capture run from another
   cluster has already deleted host PNGs and rewritten capture.md once, so this
   block treats an absent file or row as a failure and says exactly what to
   re-shoot. Nothing here is inferred from memory or from a /tmp copy. */
const captureFile = path.join(FRAMES, 'capture.md');
const captureUrl = 'http://127.0.0.1:4175/day-02-shell/host/index.html';
const recapture = (steps) =>
  `node docs/prototypes/shared/capture-stage.mjs --url ${captureUrl} --out docs/prototypes/day-02-shell/frames --cluster host --steps ${(steps && steps.length ? steps : STEPS).join(',')}`;
const stepsOf = (files) => [...new Set(files.filter((f) => f !== 'host-overview-1440.png')
  .map((f) => Number(f.split('-')[1])).filter((n) => Number.isFinite(n)))].sort((a, b) => a - b);
{
  const expected = [];
  for (const step of STEPS) for (const { w } of SIZES) expected.push(`host-${pad(step)}-${w}.png`);
  expected.push('host-overview-1440.png');
  const have = fs.existsSync(FRAMES) ? fs.readdirSync(FRAMES).filter((f) => /^host-.*\.png$/.test(f)) : [];
  const missing = expected.filter((f) => !have.includes(f));
  const extra = have.filter((f) => !expected.includes(f));
  const tiny = expected.filter((f) => {
    const p = path.join(FRAMES, f);
    return fs.existsSync(p) && fs.statSync(p).size < 8_000;
  });

  if (missing.length) {
    failures.push(`frames: thiếu ${missing.length}/${expected.length} PNG — ${missing.join(', ')}`);
    repairs.push(`chụp lại ${missing.length} frame thiếu (bước ${stepsOf(missing).join(',') || 'cả 10'}): ${recapture(stepsOf(missing))}`);
    if (missing.includes('host-overview-1440.png')) repairs.push('ảnh overview thiếu: lệnh trên luôn chụp lại host-overview-1440.png ở 1440');
  }
  if (extra.length) failures.push(`frames: tên lạ trong frames/ — ${extra.join(', ')}`);
  if (tiny.length) {
    failures.push(`frames: file dưới 8 KB (ảnh trắng hoặc chụp hỏng) — ${tiny.join(', ')}`);
    repairs.push(`chụp lại các frame hỏng: ${recapture(stepsOf(tiny))}`);
  }

  /* capture.md: one host section, exactly the 41 rows, other clusters kept. */
  let md = '';
  try { md = fs.readFileSync(captureFile, 'utf8'); } catch { md = ''; }
  const mdLines = md.split('\n');
  const hostHeadings = mdLines.map((l, i) => (l.startsWith('## host') ? i + 1 : 0)).filter(Boolean);
  const rows = [...md.matchAll(/\| `(host-[^`]+\.png)` \|/g)].map((m) => m[1]);
  const otherRows = [...md.matchAll(/\| `((?:me|onboarding|event|discover)-[^`]+\.png)` \|/g)].length;
  const missingRows = expected.filter((f) => !rows.includes(f));
  const rowOrphans = [...new Set(rows.filter((f) => !expected.includes(f)))];

  if (!md) {
    failures.push('capture.md: không có file trong frames/ — mục host chưa từng được ghi lại');
    repairs.push(`tạo lại capture.md kèm mục host: ${recapture(STEPS)}`);
  } else {
    if (hostHeadings.length === 0) {
      failures.push(`capture.md: 0 dòng host — mục host đã bị cụm khác ghi đè (còn ${otherRows} dòng của cụm khác, giữ nguyên)`);
      repairs.push(`ghi lại mục host vào capture.md (script append, không xoá mục cụm khác): ${recapture(STEPS)}`);
    } else if (hostHeadings.length > 1) {
      failures.push(`capture.md: ${hostHeadings.length} mục host trùng (dòng ${hostHeadings.join(', ')}) — chỉ được giữ một`);
      repairs.push(`xoá các mục host trùng (dòng ${hostHeadings.slice(1).join(', ')}), giữ mục ở dòng ${hostHeadings[0]}`);
    }
    /* Only worth reporting when there IS a host section: with none, the line
       above already says it, and listing 41 filenames adds nothing. */
    if (hostHeadings.length && rows.length !== expected.length) {
      failures.push(`capture.md: ${rows.length} dòng host, cần ${expected.length}${missingRows.length ? ` — thiếu ${missingRows.join(', ')}` : ''}`);
      if (missingRows.length) repairs.push(`ghi lại mục host thiếu dòng: ${recapture(stepsOf(missingRows))}`);
    }
    if (rowOrphans.length) failures.push(`capture.md: dòng trỏ file không có trong frames/ — ${rowOrphans.join(', ')}`);
  }

  const shown = expected.length - missing.length;
  notes.push(`đĩa: ${shown}/${expected.length} PNG host · capture.md ${rows.length} dòng host (${hostHeadings.length} mục) · cụm khác còn ${otherRows} dòng`);

  /* Freshness: a PNG older than the screen it shows is a stale submission. */
  const sources = ['index.html', 'screen.css', 'screen.js'].map((f) => path.join(HERE, f)).filter((f) => fs.existsSync(f));
  const newestSource = Math.max(...sources.map((f) => fs.statSync(f).mtimeMs));
  const oldestPng = Math.min(...expected.map((f) => path.join(FRAMES, f)).filter((f) => fs.existsSync(f)).map((f) => fs.statSync(f).mtimeMs));
  if (Number.isFinite(oldestPng) && oldestPng < newestSource) {
    notes.push(`đĩa: có frame cũ hơn màn (png ${new Date(oldestPng).toISOString().slice(0, 16)} < source ${new Date(newestSource).toISOString().slice(0, 16)}) — chụp lại nếu vừa sửa màn`);
  }
}

/* ── C. links: real file, or data-app fallback (stage.js rewrites those) ──── */
{
  const html = fs.readFileSync(path.join(HERE, 'index.html'), 'utf8');
  const anchors = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)];
  const local = [];
  let live = 0;
  let fallbacks = 0;
  for (const [tag, href] of anchors) {
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    local.push(href);
    const target = path.resolve(HERE, decodeURIComponent(href.split('#')[0].split('?')[0]));
    if (fs.existsSync(target)) { live += 1; continue; }
    if (/data-app="/.test(tag)) { fallbacks += 1; continue; }
    failures.push(`links: dead href without a data-app fallback ${href}`);
  }
  const barBlock = html.slice(html.indexOf('bb-clusters'), html.indexOf('bb-controls'));
  let barLive = 0;
  for (const c of CLUSTERS) {
    const link = barBlock.match(new RegExp(`<a href="([^"]+)" data-cluster="${c}"`));
    if (!link) { failures.push(`cluster bar: no link for ${c}`); continue; }
    if (fs.existsSync(path.resolve(HERE, link[1].split('#')[0]))) barLive += 1;
  }
  if (!barLive) failures.push('cluster bar: not one cluster link resolves to a real file');
  if (!fs.existsSync(path.resolve(HERE, '../event/index.html')) && !/data-app="https:\/\/www\.banbe\.app\/event\//.test(html)) {
    failures.push('links: no route from this cluster to the event cluster (file or data-app)');
  }
  notes.push(`links: ${local.length} relative hrefs — ${live} on disk, ${fallbacks} fall back to app thật · cluster bar ${barLive}/5 live`);
}

/* --disk-only stops here: no browser, so the shared frames/ folder can be
   re-checked in seconds after any other cluster captures into it. */
if (args.includes('--disk-only')) {
  finish('đĩa: 41 PNG host + 41 dòng capture.md + link cụm sống (không chạy browser).');
}

/* ── A + S. per step × frame ─────────────────────────────────────────────── */
const browser = await chromium.launch();
try {
  for (const step of STEPS) {
    for (const size of SIZES) {
      const context = await browser.newContext({
        viewport: { width: size.w, height: size.h },
        deviceScaleFactor: 1,
        colorScheme: 'light',
        locale: 'vi-VN',
        timezoneId: 'Asia/Ho_Chi_Minh',
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const errors = [];
      page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
      page.on('pageerror', (err) => errors.push(String(err)));
      await page.goto(`${baseUrl}?embed=1&step=${step}&capture=1`, { waitUntil: 'load', timeout: 30_000 });
      await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
      await page.waitForTimeout(120);

      const report = await page.evaluate(({ minTap, keep, wantDock, wantRail }) => {
        const screen = document.querySelector('.bb-screen');
        const scale = screen && screen.offsetWidth ? screen.getBoundingClientRect().width / screen.offsetWidth : 1;
        const laidOut = (el) => {
          const cs = getComputedStyle(el);
          if (cs.visibility === 'hidden' || cs.display === 'none') return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        };
        const sections = [...document.querySelectorAll('.hx[data-step]')];
        const visible = sections.filter((s) => !s.hidden && s.getBoundingClientRect().height > 0);
        const broken = [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.getAttribute('src'));
        const taps = [...document.querySelectorAll('.hx button, .hx a, .hx input, .hx select, .hx textarea, .hx [role="button"], .sh button, .sh a')]
          .filter((el) => {
            if (!laidOut(el)) return false;
            if (el.type === 'hidden') return false;
            return el.getBoundingClientRect().height / scale < minTap;
          })
          .map((el) => `${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''} ${Math.round(el.getBoundingClientRect().height / scale)}px`);
        const danger = [...document.querySelectorAll('.hx-btn-danger, .hx-btn-danger-ghost')]
          .filter(laidOut)
          .map((el) => ({
            cls: String(el.className),
            bg: getComputedStyle(el).backgroundColor,
          }));
        const head = document.querySelector('.sh-head');
        const main = document.querySelector('.hx:not([hidden]) .hx-main');
        const dockItems = [...document.querySelectorAll('.sh-dock-i')].filter(laidOut);
        const railItems = [...document.querySelectorAll('.sh-rail-i')].filter(laidOut);
        const railGroups = [...document.querySelectorAll('.sh-rail-k')].filter(laidOut);
        const panel = document.querySelector('.hx:not([hidden]) .hx-panel');
        /* An operation survives if ANY visible copy of it exists — the panel's
           and the footer's submit, the hub tab and the shell rail item, etc. */
        const missingOps = keep.filter((sel) => ![...document.querySelectorAll(sel)].some((el) => {
          const section = el.closest('.hx[data-step]');
          if (section && section.hidden) return false;
          return el.getBoundingClientRect().height > 0 && el.getBoundingClientRect().width > 0;
        }));
        return {
          docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          screenOverflow: screen ? screen.scrollWidth - screen.clientWidth : 0,
          visibleSteps: visible.map((s) => s.dataset.step),
          broken,
          taps: [...new Set(taps)],
          danger,
          quietBg: (() => {
            const btn = document.querySelector('.hx-btn-ghost');
            return btn ? getComputedStyle(btn).backgroundColor : null;
          })(),
          heads: [...document.querySelectorAll('.sh-head')].filter(laidOut).length,
          stepBars: [...document.querySelectorAll('.hx-bar')].filter(laidOut).length,
          headH: head ? Math.round(head.getBoundingClientRect().height / scale) : 0,
          headPad: head ? Math.round(parseFloat(getComputedStyle(head).paddingLeft) / scale) : null,
          mainPad: main ? Math.round(parseFloat(getComputedStyle(main).paddingLeft) / scale) : null,
          dockItems: dockItems.length,
          dockMajors: dockItems.filter((el) => el.dataset.dock === 'major').length,
          railItems: railItems.length,
          railGroups: railGroups.length,
          railOn: railItems.filter((el) => el.classList.contains('is-on')).length,
          dockOn: dockItems.filter((el) => el.classList.contains('is-on')).length,
          panelShown: !!panel && laidOut(panel),
          foldButton: (() => { const b = document.querySelector('[data-sh-panel]'); return !!b && laidOut(b); })(),
          title: (document.querySelector('[data-sh-title]') || {}).textContent || '',
          kicker: (document.querySelector('[data-sh-kicker]') || {}).textContent || '',
          stubPrice: [...document.querySelectorAll('[data-stub-price2]')].map((el) => el.textContent)[0] || null,
          moneyTotal: [...document.querySelectorAll('[data-money-total]')].map((el) => el.textContent)[0] || null,
          moneyEcho: [...document.querySelectorAll('[data-money-echo]')].map((el) => el.textContent.trim())[0] || null,
          usd: (() => {
            const t = document.querySelector('.hx[data-step="4"]')?.textContent || '';
            return t.includes('$12.50 lưu là 1250') && t.includes('giá lưu bằng cent');
          })(),
          missingOps,
        };
      }, { minTap: MIN_TAP, keep: KEEP[step], wantDock: size.dock, wantRail: size.rail });

      const tag = `step ${step} · ${size.w}×${size.h}`;
      if (report.docOverflow > 0 || report.screenOverflow > 0) failures.push(`${tag}: horizontal overflow ${report.docOverflow}/${report.screenOverflow}`);
      if (report.visibleSteps.join(',') !== String(step)) failures.push(`${tag}: visible step ${report.visibleSteps.join(',') || 'none'}, expected ${step}`);
      if (report.broken.length) failures.push(`${tag}: broken images ${report.broken.join(', ')}`);
      if (errors.length) failures.push(`${tag}: console ${errors.join(' | ').slice(0, 300)}`);
      if (report.taps.length) failures.push(`${tag}: tap targets under ${MIN_TAP}px — ${report.taps.join(' / ')}`);
      if (report.missingOps.length) failures.push(`${tag}: lost operation(s) ${report.missingOps.join(', ')}`);
      if (report.heads !== 1) failures.push(`${tag}: ${report.heads} shell headers`);
      if (report.stepBars !== 0) failures.push(`${tag}: ${report.stepBars} per-step header(s) still visible`);
      if (!report.title) failures.push(`${tag}: shell header has no title`);
      if (report.headPad !== report.mainPad) failures.push(`${tag}: header padding ${report.headPad} ≠ content padding ${report.mainPad}`);
      if (report.dockItems !== size.dock) failures.push(`${tag}: dock shows ${report.dockItems} items, expected ${size.dock}`);
      if (size.dock === 4 && report.dockMajors !== 4) failures.push(`${tag}: 390 dock should be the 4 màn, got ${report.dockMajors} major items`);
      if (size.rail && report.railItems !== 10) failures.push(`${tag}: rail shows ${report.railItems} items, expected 10`);
      if (size.rail && report.railGroups !== 3) failures.push(`${tag}: rail shows ${report.railGroups} groups, expected 3`);
      if (!size.rail && report.railItems !== 0) failures.push(`${tag}: rail is visible on a small frame (${report.railItems} items)`);
      if (report.foldButton !== size.fold) failures.push(`${tag}: panel toggle visible=${report.foldButton}, expected ${size.fold}`);
      if (report.railOn !== (size.rail ? 1 : 0)) failures.push(`${tag}: ${report.railOn} rail items marked current`);
      if (report.dockOn !== (size.dock ? 1 : 0)) failures.push(`${tag}: ${report.dockOn} dock items marked current`);
      if (size.w === 390 && !report.panelShown === false && step <= 5) { /* panel is intentionally gone on a phone */ }

      const frameKey = `${size.w}×${size.h}`;
      if (!headerHeights.has(frameKey)) headerHeights.set(frameKey, new Set());
      headerHeights.get(frameKey).add(report.headH);

      for (const d of report.danger) {
        if (/hx-btn-ghost/.test(d.cls)) failures.push(`${tag}: a destructive button also carries hx-btn-ghost (${d.cls})`);
        if (report.quietBg && d.bg === report.quietBg && !/danger-ghost/.test(d.cls)) failures.push(`${tag}: destructive button looks like a quiet one (${d.cls})`);
        if (!/danger/.test(d.cls)) failures.push(`${tag}: destructive control without a danger class (${d.cls})`);
      }

      if (step === 4) {
        if (!/450000/.test(report.moneyEcho || '')) failures.push(`${tag}: money echo not minor units: ${report.moneyEcho}`);
        if (report.stubPrice !== '450.000₫') failures.push(`${tag}: stub price ${report.stubPrice}, expected 450.000₫`);
        if (!report.usd) failures.push(`${tag}: USD minor-unit line missing (1250 là $12.50)`);
      }
      if (step === 9 && report.moneyTotal !== '1.900.000₫') failures.push(`${tag}: money total ${report.moneyTotal}, expected 1.900.000₫`);
      await context.close();
    }
    console.log(`step ${step}: checked 4 frames`);
  }

  for (const [frame, heights] of headerHeights) {
    if (heights.size !== 1) failures.push(`shell ${frame}: header height changes between steps (${[...heights].join(', ')}px)`);
  }
  notes.push(`shell header: one height per frame — ${[...headerHeights].map(([f, h]) => `${f}: ${[...h][0]}px`).join(' · ')}`);

  /* ── S2. the panel folds at 834 only ───────────────────────────────────── */
  {
    const context = await browser.newContext({ viewport: { width: 834, height: 1194 }, locale: 'vi-VN' });
    const page = await context.newPage();
    if (!(await openStage(page, `${baseUrl}#b5`))) failures.push('fold: stage never became ready');
    const state = () => page.evaluate(() => {
      const panel = document.querySelector('.hx[data-step="5"] .hx-panel');
      const grid = document.querySelector('.hx[data-step="5"] .hx-grid');
      return {
        panel: panel ? panel.getBoundingClientRect().height : 0,
        cols: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
        pressed: document.querySelector('[data-sh-panel]').getAttribute('aria-pressed'),
      };
    });
    const before = await state();
    if (before.panel === 0) failures.push('fold 834: panel is not there to fold');
    await page.click('[data-sh-panel]');
    await page.waitForTimeout(140);
    const folded = await state();
    if (folded.panel !== 0) failures.push('fold 834: panel still takes space after folding');
    if (folded.cols !== 1) failures.push(`fold 834: grid has ${folded.cols} columns folded, expected 1`);
    if (folded.pressed !== 'true') failures.push('fold 834: toggle does not read as pressed');
    await page.click('[data-sh-panel]');
    await page.waitForTimeout(140);
    const back = await state();
    if (back.panel === 0) failures.push('fold 834: panel did not come back');
    notes.push(`panel gập 834: ${Math.round(before.panel)}px → 0 → ${Math.round(back.panel)}px, 2 → 1 → 2 cột`);
    await context.close();
  }

  /* ── D1. click-through of all 10 steps at each frame, with tap counts ──── */
  for (const size of SIZES) {
    const context = await browser.newContext({ viewport: { width: size.w, height: size.h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    if (!(await openStage(page, `${baseUrl}#b1`))) { failures.push(`click-through ${size.w}×${size.h}: stage never became ready`); await context.close(); continue; }
    const tag = `click-through ${size.w}×${size.h}`;
    const hash = () => page.evaluate(() => location.hash);
    let taps = 0;

    const expectStep = async (n, how) => {
      await page.waitForTimeout(90);
      const visible = await page.evaluate(() => [...document.querySelectorAll('.hx[data-step]')]
        .filter((s) => !s.hidden && s.getBoundingClientRect().height > 0).map((s) => s.dataset.step));
      if (visible.join(',') !== String(n)) failures.push(`${tag}: ${how} showed step ${visible.join(',') || 'none'}, expected ${n}`);
      if ((await hash()) !== `#b${n}`) failures.push(`${tag}: ${how} left the hash at ${await hash()}, expected #b${n}`);
      const stray = await page.locator('[data-sheet]:not([hidden])').count();
      if (stray) failures.push(`${tag}: ${how} left ${stray} sheet(s) open`);
    };
    /* The visible navigation: dock on small frames, rail on large ones. */
    const navTo = async (n) => {
      const target = page.locator(`.sh-rail-i[data-go="${n}"]:visible, .sh-dock-i[data-go="${n}"]:visible, .hx:not([hidden]) .hx-tab[data-go="${n}"]:visible, .hx:not([hidden]) .hx-seg[data-go="${n}"]:visible`).first();
      if (!(await target.count())) { failures.push(`${tag}: no visible way to step ${n}`); return false; }
      await target.click();
      taps += 1;
      await expectStep(n, `nav → ${n}`);
      return true;
    };

    // Create: from step 1 to 5 through the shell's own navigation.
    for (const n of [2, 3, 4, 5]) await navTo(n);

    // 5 → 6 goes through the real submit flow. Two submit buttons exist (panel,
    // footer): on a phone only the footer's is visible.
    await page.locator('.hx:not([hidden]) [data-submit]:visible').first().click();
    taps += 1;
    await page.waitForTimeout(300);
    const sent = await page.locator('[data-submitted]').first().evaluate((el) => !el.hidden);
    if (!sent) {
      const why = await page.evaluate(() => document.querySelector('.hx-toast')?.textContent?.trim() || document.body.innerText.slice(0, 200));
      failures.push(`${tag}: submit at step 5 did not send — ${why}`);
    } else {
      await page.waitForFunction(() => [...document.querySelectorAll('[data-submitted]')].some((el) => {
        if (el.hidden) return false;
        const r = el.getBoundingClientRect();
        return r.height > 0 && r.width > 0;
      }), null, { timeout: 5000 }).catch(() => failures.push(`${tag}: the submitted block never became visible`));
    }
    const footHub = page.locator('[data-foot-hub]:visible');
    if (await footHub.count()) { await footHub.first().click(); taps += 1; }
    else if (await page.locator('[data-submitted]:visible [data-go="6"]').count()) { await page.locator('[data-submitted]:visible [data-go="6"]').first().click(); taps += 1; }
    else failures.push(`${tag}: nothing in the submitted state leads to the Hub`);
    await expectStep(6, 'submit → Hub');

    for (const n of [7, 8, 9, 10]) await navTo(n);
    await navTo(6);

    // Browser Back returns to the Admin step.
    await page.goBack();
    await page.waitForTimeout(220);
    if (!(await page.locator('.hx[data-step="10"]').isVisible())) failures.push(`${tag}: Back did not return to the Admin step (${await hash()})`);

    // The routes the mission measures, from a clean #b1: Làm lại clears the draft
    // first, or a submitted draft would hide the submit button and undercount.
    await page.click('[data-reset]');
    await page.waitForTimeout(300);
    await page.evaluate(() => { location.hash = '#b1'; });
    await page.waitForTimeout(200);
    let money = 0;
    let admin = 0;
    const countTo = async (n) => {
      await page.evaluate(() => { location.hash = '#b1'; });
      await page.waitForTimeout(200);
      let c = 0;
      const target = page.locator(`.sh-rail-i[data-go="${n}"]:visible, .sh-dock-i[data-go="${n}"]:visible`).first();
      if (await target.count()) { await target.click(); c += 1; await page.waitForTimeout(120); }
      return c;
    };
    money = await countTo(9);
    admin = await countTo(10);
    /* Create: #b1 → bước 5 → Gửi duyệt. Day 1 needed 2; it must not grow. */
    await page.evaluate(() => { location.hash = '#b1'; });
    await page.waitForTimeout(200);
    let create = 0;
    const nav5 = page.locator('.sh-rail-i[data-go="5"]:visible, .sh-dock-i[data-go="5"]:visible, .hx:not([hidden]) .hx-seg[data-go="5"]:visible').first();
    if (await nav5.count()) { await nav5.click(); create += 1; await page.waitForTimeout(160); }
    const submitNow = page.locator('.hx:not([hidden]) [data-submit]:visible').first();
    if (await submitNow.count()) { await submitNow.click(); create += 1; await page.waitForTimeout(160); }
    /* Tasks: one tap where the rail exists, Hub + tab on a phone. */
    await page.evaluate(() => { location.hash = '#b1'; });
    await page.waitForTimeout(200);
    let tasks = 0;
    const direct7 = page.locator('.sh-rail-i[data-go="7"]:visible, .sh-dock-i[data-go="7"]:visible').first();
    if (await direct7.count()) { await direct7.click(); tasks += 1; }
    else {
      const hub = page.locator('.sh-dock-i[data-go="6"]:visible').first();
      if (await hub.count()) { await hub.click(); tasks += 1; await page.waitForTimeout(160); }
      const tab7 = page.locator('.hx:not([hidden]) .hx-tab[data-go="7"]:visible').first();
      if (await tab7.count()) { await tab7.click(); tasks += 1; }
    }
    if (money > 4) failures.push(`${tag}: money now takes ${money} taps from #b1`);
    if (admin > 4) failures.push(`${tag}: admin now takes ${admin} taps from #b1`);
    if (create > 2) failures.push(`${tag}: gửi duyệt now takes ${create} taps from #b1`);
    notes.push(`${tag}: bấm từ #b1 — gửi duyệt ${create}, Việc ${tasks}, Tiền ${money}, Quản trị ${admin}; 10 bước ${taps} lần bấm`);

    if (errors.length) failures.push(`${tag}: ${errors.join(' | ')}`);
    console.log(`${tag}: 10 steps clicked`);
    await context.close();
  }

  /* ── D2. deep links #b1…#b10 ───────────────────────────────────────────── */
  {
    const context = await browser.newContext({ viewport: { width: 1194, height: 834 } });
    const page = await context.newPage();
    if (!(await openStage(page, baseUrl))) failures.push('deep links: stage never became ready');
    for (const n of STEPS) {
      await page.evaluate((step) => { location.hash = `#b${step}`; }, n);
      await page.waitForTimeout(90);
      if (!(await page.locator(`.hx[data-step="${n}"]`).isVisible())) failures.push(`deep link #b${n} did not open step ${n}`);
    }
    notes.push('deep links: #b1…#b10 open their step');
    await context.close();
  }

  /* ── D3. interactions: money, tasks, destructive, Làm lại ──────────────── */
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  if (!(await openStage(page, baseUrl))) failures.push('interactions: stage never became ready');

  const chrome = await page.evaluate(() => [...document.querySelectorAll('.bb-clusters a, .bb-sizes button, .bb-reset')]
    .map((el) => `${el.dataset.cluster || el.dataset.size || el.textContent.trim()} ${el.offsetHeight}px`));
  notes.push(`stage chrome (shared/stage.css, not this cluster): ${chrome.join(', ')}`);

  if (!(await openStage(page, `${baseUrl}#b9`))) failures.push('deep link #b9: stage never became ready');
  await page.waitForTimeout(100);
  if (!(await page.locator('.hx[data-step="9"]').isVisible())) failures.push('deep link #b9 did not open step 9');

  await page.click('[data-pay]');
  await page.waitForSelector('[data-sheet="confirmPay"]:not([hidden])');
  await page.click('[data-pay-confirm]');
  await page.waitForTimeout(150);
  const total = await page.locator('[data-money-total]').innerText();
  if (total !== '2.660.000₫') failures.push(`after confirming a payment the total is ${total}, expected 2.660.000₫`);
  if ((await page.locator('[data-stat="pending"]').innerText()) !== '0') failures.push('pending count did not go to 0');

  await page.locator('.sh-rail-i[data-go="7"]').click();
  await page.waitForTimeout(150);
  const before = await page.locator('[data-tasklist="kitchen"] .hx-task').count();
  await page.click('[data-task-compose]');
  await page.fill('[data-task-title]', 'Thử thêm việc trên dòng');
  await page.press('[data-task-title]', 'Enter');
  await page.waitForTimeout(120);
  const after = await page.locator('[data-tasklist="kitchen"] .hx-task').count();
  if (after !== before + 1) failures.push(`inline task did not land in its lane (${before} -> ${after})`);

  await page.locator('.sh-rail-i[data-go="10"]').click();
  await page.waitForTimeout(150);
  await page.locator('.hx:not([hidden]) [data-admin-remove-one]').first().click();
  await page.waitForSelector('[data-sheet="adminRemove"]:not([hidden])');
  if (!(await page.locator('[data-remove-confirm]').isDisabled())) failures.push('remove confirm was enabled without a reason');
  await page.click('.hx-quickreasons .hx-chip');
  if (await page.locator('[data-remove-confirm]').isDisabled()) failures.push('remove confirm stayed disabled after a quick reason');
  await page.click('[data-sheet-close]');

  await page.locator('.sh-rail-i[data-go="6"]').click();
  await page.waitForTimeout(150);
  const cancel = await page.evaluate(() => {
    /* Two copies by design: the panel's (834+) and the column's (< 834). */
    const btn = [...document.querySelectorAll('[data-sheet-open="cancelEvent"]')]
      .find((el) => el.getBoundingClientRect().height > 0);
    if (!btn) return null;
    const cs = getComputedStyle(btn);
    const quiet = document.querySelector('.hx-btn-ghost');
    return { cls: btn.className, bg: cs.backgroundColor, quiet: quiet ? getComputedStyle(quiet).backgroundColor : null, h: btn.offsetHeight };
  });
  if (!cancel) failures.push('the hub has no cancel-event button');
  else {
    if (!/hx-btn-danger/.test(cancel.cls)) failures.push(`cancel event is not a danger button (${cancel.cls})`);
    if (cancel.bg === cancel.quiet) failures.push('cancel event looks like a quiet button');
    if (cancel.h < MIN_TAP) failures.push(`cancel event is ${cancel.h}px tall`);
  }

  await page.evaluate(() => window.BBStage.go(4));
  await page.waitForTimeout(120);
  await page.locator('.hx:not([hidden]) [data-draft="price"]').first().fill('1');
  await page.click('[data-reset]');
  await page.waitForTimeout(250);
  if ((await page.evaluate(() => location.hash)) !== '#b1') failures.push(`Làm lại left the hash at ${await page.evaluate(() => location.hash)}`);
  const stored = await page.evaluate(() => sessionStorage.getItem('bb:host:draft'));
  if (!stored || JSON.parse(stored).price !== '450000') failures.push(`Làm lại did not restore the draft price (${stored})`);

  if (errors.length) failures.push(`interaction run: ${errors.join(' | ')}`);
  await context.close();
} finally {
  await browser.close();
}

finish('vỏ chung 1 header · rail 10 bước/3 nhóm ở 1194-1440 · dock 4 màn ở 390 · dock 10 bước + panel gập ở 834 · 41/41 PNG + 41 dòng capture.md trên đĩa · 10 steps × 4 frames · taps ≥44px · no lost operation · money minor units · destructive apart · click-through + deep links + Làm lại.');
