/* Audit the day-02 onboarding frame set: 8 steps × 4 viewports, plus the
   shared shell rules.
   For every live step/size:
     - documentElement.scrollWidth === clientWidth
     - the paper (the scroller) has no horizontal overflow
     - exactly that step's section is visible
     - no broken images
     - no dock anywhere in the DOM (this cluster deliberately omits it)
     - header is the same 54 px band and its exit is a real app link
     - 390: rail display none, no rail step reachable
     - 834+: rail display flex, 8 steps, active step matches, rail fits
     - at 390 no visible control is shorter than 44 px
     - no console.error and no pageerror
   For the files: exactly 20 frames (steps 1, 2, 5, 6, 8) + the overview.

   Usage (preview server already running):
     node docs/prototypes/day-02-shell/onboarding/check-frames.mjs
     node ... --url http://127.0.0.1:4174/day-02-shell/onboarding/index.html
*/
import { chromium } from 'playwright';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const urlAt = args.indexOf('--url');
const baseUrl = urlAt >= 0 && args[urlAt + 1]
  ? args[urlAt + 1]
  : 'http://127.0.0.1:4174/day-02-shell/onboarding/index.html';
const framesDir = path.resolve(here, '../frames');
const FRAME_STEPS = [1, 2, 5, 6, 8];
const STEPS = [1, 2, 3, 4, 5, 6, 7, 8];
const SIZES = [
  { w: 390, h: 844 },
  { w: 834, h: 1194 },
  { w: 1194, h: 834 },
  { w: 1440, h: 900 },
];
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const pngSize = (bytes) => ({ w: bytes.readUInt32BE(16), h: bytes.readUInt32BE(20) });
const pad2 = (n) => String(n).padStart(2, '0');
const failures = [];

/* ── files: 20 frames + one overview ─────────────────────────────── */
const frames = FRAME_STEPS.flatMap((step) => SIZES.map((size) => ({
  size,
  name: `onboarding-${pad2(step)}-${size.w}.png`,
})));
const overviewName = 'onboarding-overview-1440.png';
const present = (await readdir(framesDir)).filter((name) => name.startsWith('onboarding-') && name.endsWith('.png'));
const expected = [...frames.map((frame) => frame.name), overviewName];
if (present.sort().join('|') !== expected.sort().join('|')) {
  failures.push(`file set mismatch: expected ${frames.length} frames + overview, found ${present.length} PNGs`);
}
for (const frame of frames) {
  if (!present.includes(frame.name)) continue;
  const bytes = await readFile(path.join(framesDir, frame.name));
  if (!bytes.subarray(0, 8).equals(PNG_SIG)) {
    failures.push(`${frame.name}: not a PNG`);
    continue;
  }
  const { w, h } = pngSize(bytes);
  if (w !== frame.size.w || h !== frame.size.h) failures.push(`${frame.name}: ${w}×${h}, expected ${frame.size.w}×${frame.size.h}`);
}
let overview = null;
if (present.includes(overviewName)) {
  const overviewBytes = await readFile(path.join(framesDir, overviewName));
  overview = overviewBytes.subarray(0, 8).equals(PNG_SIG) ? pngSize(overviewBytes) : null;
  if (!overview) failures.push(`${overviewName}: not a PNG`);
  else if (overview.w !== 1440) failures.push(`${overviewName}: width ${overview.w}, expected 1440`);
}
console.log(`files: ${frames.length} frames + overview${overview ? ` (${overview.w}×${overview.h})` : ''}, ${present.length} PNGs`);

/* ── live pages ──────────────────────────────────────────────────── */
const browser = await chromium.launch();
let passed = 0;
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
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
      });
      page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

      const target = new URL(baseUrl);
      target.searchParams.set('embed', '1');
      target.searchParams.set('step', String(step));
      target.searchParams.set('capture', '1');
      target.hash = '';
      await page.goto(target.toString(), { waitUntil: 'load', timeout: 30_000 });
      await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
      await page.evaluate(async () => {
        if (document.fonts?.ready) await document.fonts.ready;
        await Promise.all([...document.images].map((image) => (image.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              image.addEventListener('load', resolve, { once: true });
              image.addEventListener('error', resolve, { once: true });
            }))));
      });
      await page.waitForTimeout(150);

      const m = await page.evaluate((expectedStep) => {
        const doc = document.documentElement;
        const paper = document.querySelector('[data-paper]');
        const rail = document.querySelector('[data-shell-rail]');
        const header = document.querySelector('.app-head');
        const exit = document.querySelector('.app-head-exit');
        const visible = [...document.querySelectorAll('[data-step]')]
          .filter((section) => {
            const rect = section.getBoundingClientRect();
            return !section.hidden && getComputedStyle(section).display !== 'none' && rect.width > 0 && rect.height > 0;
          })
          .map((section) => Number(section.dataset.step));
        const broken = [...document.images]
          .filter((img) => img.complete && img.naturalWidth === 0)
          .map((img) => img.currentSrc || img.src);
        const small = [...document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="switch"]')]
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return rect.width > 0 && rect.height > 0
              && style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0
              && !el.closest('[hidden]');
          })
          .map((el) => {
            const rect = el.getBoundingClientRect();
            return {
              tag: el.tagName.toLowerCase(),
              cls: String(el.className || '').split(/\s+/).filter(Boolean).join('.'),
              text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 42),
              w: Math.round(rect.width),
              h: Math.round(rect.height),
            };
          })
          .filter((control) => control.h < 44);
        const steps = [...document.querySelectorAll('.rail-step')];
        return {
          doc: [doc.scrollWidth, doc.clientWidth],
          paper: [paper?.scrollWidth || 0, paper?.clientWidth || 0],
          visible,
          expectedVisible: visible.length === 1 && visible[0] === expectedStep,
          broken,
          small,
          dock: !!document.querySelector('[data-dock], .dock, .app-dock'),
          railDisplay: rail ? getComputedStyle(rail).display : null,
          railWidth: rail ? Math.round(rail.getBoundingClientRect().width) : 0,
          railSteps: steps.length,
          railActive: document.querySelector('.rail-step[aria-current="step"]')?.dataset.go || null,
          railFits: rail ? rail.scrollHeight <= rail.clientHeight + 1 : true,
          headH: header ? Math.round(header.getBoundingClientRect().height) : 0,
          exitHref: exit?.getAttribute('href') || '',
          footerVisible: [...document.querySelectorAll('.rail-step')]
            .filter((el) => el.getBoundingClientRect().width > 0).length,
        };
      }, step);

      const overflow = m.doc[0] !== m.doc[1] || m.paper[0] !== m.paper[1];
      const small = size.w === 390 ? m.small : [];
      const railOk = size.w === 390
        ? m.railDisplay === 'none' && m.footerVisible === 0
        : m.railDisplay === 'flex' && m.railWidth >= 76 && m.railSteps === 8 && m.railActive === String(step) && m.railFits;
      const headerOk = m.headH === 54 && m.exitHref.startsWith('https://www.banbe.app');
      const ok = !overflow && m.expectedVisible && m.broken.length === 0 && small.length === 0
        && errors.length === 0 && !m.dock && railOk && headerOk;
      const detail = [
        `doc ${m.doc[0]}/${m.doc[1]}`,
        `paper ${m.paper[0]}/${m.paper[1]}`,
        `sections ${m.visible.join(',') || 'none'}${m.expectedVisible ? '' : ' FAIL'}`,
        `rail ${m.railDisplay}/${m.railWidth} steps ${m.railSteps} active ${m.railActive} fit ${m.railFits}`,
        `head ${m.headH}`,
        `dock ${m.dock ? 'YES' : 'no'}`,
        `broken ${m.broken.length}`,
        size.w === 390 ? `small@390 ${small.length}` : null,
        `errors ${errors.length}`,
      ].filter(Boolean).join(' · ');
      console.log(`${ok ? 'PASS' : 'FAIL'} step ${step} ${size.w}: ${detail}`);
      if (ok) passed += 1;
      else {
        failures.push(`step ${step} ${size.w}: ${detail}`);
        for (const img of m.broken) failures.push(`  broken image: ${img}`);
        for (const control of small) failures.push(`  under 44px: ${control.tag}.${control.cls} h=${control.h} w=${control.w} “${control.text}”`);
        for (const error of errors) failures.push(`  ${error}`);
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
}

console.log(`\n${passed}/${STEPS.length * SIZES.length} live frames pass`);
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n${failures.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log('PASS: 8 steps × 4 frames — no overflow, one section, no dock, rail fits and tracks the step, header 54, 390 controls >=44, 0 errors.');
}
