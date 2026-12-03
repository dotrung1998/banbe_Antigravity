/* Capture the five deliverable steps at all four sizes in one run.
   Steps 1, 2, 6 and 8 use the default state; step 5 is seeded with the answered
   state (only availability + budget, no interests), matching capture.md.

   Every frame gets a fresh context, so no state leaks between shots. The
   script also asserts the paper does not overflow, exactly one section is
   visible, the rail is hidden at 390 and flex above it, and no dock exists.

   Usage (preview server already running):
     node docs/prototypes/day-02-shell/onboarding/capture-all.mjs
*/
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const framesDir = path.resolve(here, '../frames');
const args = process.argv.slice(2);
const urlAt = args.indexOf('--url');
const baseUrl = urlAt >= 0 && args[urlAt + 1]
  ? args[urlAt + 1]
  : 'http://127.0.0.1:4174/day-02-shell/onboarding/index.html';

const SIZES = [
  { w: 390, h: 844 },
  { w: 834, h: 1194 },
  { w: 1194, h: 834 },
  { w: 1440, h: 900 },
];
const SEED = {
  interests: [],
  availability: ['evening', 'daytime'],
  budget: 'medium',
  digest: false,
  hosting: false,
  login: { email: '', password: '', method: 'code', submitted: false },
};
const STEPS = [1, 2, 5, 6, 8];

const browser = await chromium.launch();
let shots = 0;
try {
  for (const size of SIZES) {
    for (const step of STEPS) {
      const context = await browser.newContext({
        viewport: { width: size.w, height: size.h },
        deviceScaleFactor: 1,
        colorScheme: 'light',
        locale: 'vi-VN',
        timezoneId: 'Asia/Ho_Chi_Minh',
        reducedMotion: 'reduce',
      });
      if (step === 5) {
        await context.addInitScript((state) => {
          sessionStorage.setItem('bb:onboarding:state', JSON.stringify(state));
        }, SEED);
      } else {
        await context.addInitScript(() => sessionStorage.clear());
      }
      const page = await context.newPage();
      console.log(`shoot step ${step} · ${size.w}`);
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
      await page.waitForTimeout(250);

      const state = await page.evaluate(() => {
        const paper = document.querySelector('[data-paper]');
        const visible = [...document.querySelectorAll('[data-step]')].filter((section) => !section.hidden);
        return {
          doc: [document.documentElement.scrollWidth, document.documentElement.clientWidth],
          paper: [paper.scrollWidth, paper.clientWidth],
          visible: visible.map((section) => section.dataset.step),
          dock: !!document.querySelector('[data-dock], .dock, .app-dock'),
          rail: getComputedStyle(document.querySelector('[data-shell-rail]')).display,
          head: Math.round(document.querySelector('.app-head').getBoundingClientRect().height),
        };
      });
      if (state.doc[0] !== state.doc[1]) throw new Error(`${step}/${size.w}: document overflow ${state.doc.join('/')}`);
      if (state.paper[0] !== state.paper[1]) throw new Error(`${step}/${size.w}: paper overflow ${state.paper.join('/')}`);
      if (state.visible.length !== 1 || state.visible[0] !== String(step)) {
        throw new Error(`${step}/${size.w}: sections ${JSON.stringify(state.visible)}`);
      }
      if (state.dock) throw new Error(`${step}/${size.w}: a dock is present`);
      if (size.w === 390 ? state.rail !== 'none' : state.rail !== 'flex') {
        throw new Error(`${step}/${size.w}: rail ${state.rail}`);
      }
      if (state.head !== 54) throw new Error(`${step}/${size.w}: head ${state.head}`);

      const file = `onboarding-${String(step).padStart(2, '0')}-${size.w}.png`;
      await page.screenshot({ path: path.join(framesDir, file), animations: 'disabled' });
      console.log(`shot ${file}`);
      shots += 1;
      await context.close();
    }
  }
  console.log(`capture-all: ${shots} image(s) → ${framesDir}`);
  console.log('steps: 1 Chào · 2 Sở thích · 5 Dành cho bạn · 6 Bản tin · 8 Đăng nhập');
} finally {
  await browser.close();
}
