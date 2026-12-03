/* Measure what the shared shell costs at each frame.
   At every size: header, rail, paper (the scroller), the paper sheet, the main
   column's content width and the evidence column's content width, plus whether
   a dock exists. Step 5, answered state, so the reveal's full list is measured.

   Usage (preview server already running):
     node docs/prototypes/day-02-shell/onboarding/measure.mjs
*/
import { chromium } from 'playwright';

const baseUrl = 'http://127.0.0.1:4174/day-02-shell/onboarding/index.html';
const SIZES = [
  { w: 390, h: 844 },
  { w: 834, h: 1194 },
  { w: 1194, h: 834 },
  { w: 1440, h: 900 },
];
const STATE = {
  interests: [],
  availability: ['evening', 'daytime'],
  budget: 'medium',
  digest: false,
  hosting: false,
  login: { email: '', password: '', method: 'code', submitted: false },
};

const browser = await chromium.launch();
const rows = [];
try {
  for (const size of SIZES) {
    const context = await browser.newContext({
      viewport: { width: size.w, height: size.h },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
      locale: 'vi-VN',
    });
    await context.addInitScript((state) => {
      sessionStorage.setItem('bb:onboarding:state', JSON.stringify(state));
    }, STATE);
    const page = await context.newPage();
    await page.goto(`${baseUrl}?embed=1&step=5&capture=1`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    await page.waitForTimeout(200);
    const m = await page.evaluate(() => {
      const box = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return 0;
        return Math.round(el.getBoundingClientRect().width);
      };
      const content = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return 0;
        const style = getComputedStyle(el);
        return Math.round(el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
      };
      const visible = '.ob:not([hidden])';
      return {
        head: box('.app-head'),
        rail: box('[data-shell-rail]'),
        railDisplay: getComputedStyle(document.querySelector('[data-shell-rail]')).display,
        paper: box('[data-paper]'),
        sheet: box(`${visible}`),
        mainColumn: box(`${visible} .ob-main`),
        mainContent: content(`${visible} .ob-main`),
        evidenceColumn: box(`${visible} .ob-evidence`),
        evidenceContent: content(`${visible} .ob-evidence`),
        dock: !!document.querySelector('[data-dock], .dock, .app-dock'),
        railFits: (() => {
          const rail = document.querySelector('[data-shell-rail]');
          return rail.scrollHeight <= rail.clientHeight + 1;
        })(),
      };
    });
    rows.push({ frame: `${size.w}×${size.h}`, ...m });
    await context.close();
  }
} finally {
  await browser.close();
}

console.log('Vỏ chung · bề rộng đo bằng CSS px (step 5, trạng thái đã trả lời)\n');
for (const row of rows) {
  console.log(`${row.frame}  head ${row.head} · rail ${row.railDisplay === 'none' ? 'ẩn' : `${row.rail}px`} · paper ${row.paper} · sheet ${row.sheet}`);
  console.log(`          main ${row.mainColumn} (nội dung ${row.mainContent}) · evidence ${row.evidenceColumn} (nội dung ${row.evidenceContent}) · dock ${row.dock ? 'có' : 'không'} · rail vừa ${row.railFits}`);
}
