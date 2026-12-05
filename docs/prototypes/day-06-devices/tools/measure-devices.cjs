/* Day 6 · devices — measure every cluster state at every frame.
 *
 *   npx --yes serve docs/prototypes -l 4176
 *   node docs/prototypes/day-06-devices/tools/measure-devices.cjs
 *
 * Writes /tmp/day6-measure.json and screenshots in /tmp/day6-shots.
 * A frame is "broken" when the screen scrolls sideways, an interactive
 * element is smaller than 44 px, a printed control is not reachable by Tab,
 * or console/page errors appear. run-of-show is not guessed: every number
 * below comes from the rendered DOM.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BB_BASE || 'http://127.0.0.1:4176/day-06-devices';
const OUT = process.env.BB_OUT || '/tmp/day6-shots';
const SIZES = {
  390: { w: 390, h: 844, label: 'iPhone 390×844' },
  834: { w: 834, h: 1194, label: 'iPad dọc 834×1194' },
  1194: { w: 1194, h: 834, label: 'iPad ngang 1194×834' },
  1440: { w: 1440, h: 900, label: 'Browser 1440×900' },
  split: { w: 597, h: 834, label: 'Split 50/50 597×834' },
};
const CLUSTERS = {
  onboarding: 9,
  discover: 7,
  event: 17,
  me: 9,
  host: 9,
};
const ROLE = { onboarding: 'guest', discover: 'member', event: 'member', me: 'member', host: 'host' };
const SHOT_STEPS = {
  onboarding: [1, 3, 5, 6, 9],
  discover: [1, 2, 5, 6, 7],
  event: [1, 2, 4, 5, 9, 10, 14],
  me: [1, 2, 5, 8, 9],
  host: [1, 4, 6, 8, 9],
};

fs.mkdirSync(OUT, { recursive: true });

function measureInPage() {
  const screen = document.querySelector('.bb-screen');
  if (!screen) return { fatal: 'no .bb-screen' };
  const r = screen.getBoundingClientRect();
  const visible = (el) => {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
    const b = el.getBoundingClientRect();
    if (b.width <= 1.5 || b.height <= 1.5) return false;
    return true;
  };
  const inScroller = (el) => {
    let node = el.parentElement;
    while (node && node !== screen) {
      const s = getComputedStyle(node);
      if (['auto', 'scroll', 'hidden'].includes(s.overflowX)) return true;
      node = node.parentElement;
    }
    return false;
  };
  const all = [...document.querySelectorAll('.bb-screen *')];
  const clipped = [];
  const textClipped = [];
  const smallTargets = [];
  const smallExceptions = [];
  const notTabbable = [];
  const overflowScroll = [];

  const describe = (el) => {
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 3).join('.') : '';
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${cls ? `.${cls}` : ''}`;
  };

  all.forEach((el) => {
    if (!visible(el)) return;
    const b = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const isFixed = style.position === 'fixed';
    if (isFixed) overflowScroll.push(`fixed:${describe(el)}`);
    const leaksLeft = b.left < r.left - 1;
    const leaksRight = b.right > r.right + 1;
    const insideClipped = el.closest('[data-bb-clip], .bb-overview') && el.closest('[data-bb-clip], .bb-overview') !== screen;
    /* A card rail and the oversized map are scroll surfaces, not leaks. */
    if ((leaksLeft || leaksRight) && !insideClipped && !inScroller(el) && !el.closest('.map-world')) {
      clipped.push({
        el: describe(el),
        left: Math.round(b.left - r.left),
        right: Math.round(b.right - r.right),
        text: (el.textContent || '').trim().slice(0, 40),
      });
    }
    // A nowrap line that cannot fit its own box, where the box is not a scroller.
    if (
      el.childElementCount === 0 &&
      el.textContent.trim() &&
      el.scrollWidth > el.clientWidth + 2 &&
      !['auto', 'scroll'].includes(style.overflowX) &&
      style.textOverflow !== 'ellipsis'
    ) {
      textClipped.push({ el: describe(el), scroll: el.scrollWidth, client: el.clientWidth, text: el.textContent.trim().slice(0, 50) });
    }
    if (['auto', 'scroll'].includes(style.overflowX) && el.scrollWidth > el.clientWidth + 2) {
      overflowScroll.push(`hscroll:${describe(el)} ${el.scrollWidth}>${el.clientWidth}`);
    }
  });

  const interactive = [
    ...document.querySelectorAll('.bb-screen a[href], .bb-screen button, .bb-screen input, .bb-screen select, .bb-screen textarea, .bb-screen [role="button"], .bb-screen [tabindex]'),
  ].filter(visible);
  interactive.forEach((el) => {
    /* tabindex="-1" is programmatic focus (headings), not a target. */
    if (el.getAttribute('tabindex') === '-1') return;
    const b = el.getBoundingClientRect();
    const min = Math.min(b.width, b.height);
    if (min < 44) {
      const item = { el: describe(el), w: Math.round(b.width), h: Math.round(b.height), text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30) };
      /* Documented exceptions: the 7-day strip is 24 px + spacing, and the
         save/empty pills carry their 44 px area on ::after. Counted apart so
         the pass/fail number is about real misses. */
      if (el.matches('.me-wd, .v23-savechip, .ec-pill')) smallExceptions.push(item);
      else smallTargets.push(item);
    }
    const tag = el.tagName.toLowerCase();
    const tabbable =
      ['a', 'button', 'input', 'select', 'textarea'].includes(tag) ||
      el.getAttribute('tabindex') !== null ||
      el.getAttribute('role') === 'button';
    const style = getComputedStyle(el);
    const looksClickable = style.cursor === 'pointer' || el.hasAttribute('onclick');
    if (looksClickable && !tabbable) notTabbable.push(describe(el));
  });

  // Printed `<div onclick>` handlers are the usual keyboard hole; a div with
  // pointer cursor and no tabindex is reported above. Elements hidden from AT
  // but clickable are included on purpose.
  const tabbableCount = interactive.filter((el) => {
    const tag = el.tagName.toLowerCase();
    return ['a', 'button', 'input', 'select', 'textarea'].includes(tag) || el.getAttribute('tabindex') !== null;
  }).length;

  const overflows = {
    doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    screen: screen.scrollWidth - screen.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  };

  return {
    overflows,
    clipped: clipped.slice(0, 14),
    textClipped: textClipped.slice(0, 10),
    smallTargets: smallTargets.slice(0, 14),
    smallCount: smallTargets.length,
    smallExceptions: smallExceptions.slice(0, 14),
    smallExceptionCount: smallExceptions.length,
    notTabbable: [...new Set(notTabbable)].slice(0, 10),
    tabbableCount,
    overflowScroll: [...new Set(overflowScroll)].slice(0, 12),
    screenHeight: Math.round(r.height),
    pageText: (screen.innerText || '').slice(0, 120).replace(/\s+/g, ' '),
  };
}

(async () => {
  const browser = await chromium.launch();
  const report = [];
  const failures = [];

  for (const [size, box] of Object.entries(SIZES)) {
    const context = await browser.newContext({
      viewport: { width: box.w, height: box.h },
      deviceScaleFactor: 1,
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    const failed = [];
    let collecting = false;
    page.on('pageerror', (e) => { if (collecting) errors.push(String(e).split('\n')[0]); });
    page.on('console', (m) => { if (collecting && m.type() === 'error') errors.push(m.text().slice(0, 160)); });
    page.on('response', (res) => { if (collecting && res.status() >= 400) failed.push(`${res.status()} ${res.url().split('/').slice(-2).join('/')}`); });

    for (const [cluster, steps] of Object.entries(CLUSTERS)) {
      for (let step = 1; step <= steps; step += 1) {
        errors.length = 0;
        failed.length = 0;
        const url = `${BASE}/${cluster}/index.html?embed=1&capture=1&step=${step}&role=${ROLE[cluster]}`;
        try {
          collecting = true;
          await page.goto(url, { waitUntil: 'load', timeout: 30000 });
          await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
          await page.evaluate(async () => {
            if (document.fonts?.ready) await document.fonts.ready;
            await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
          });
          await page.waitForTimeout(100);
          collecting = false;
          const m = await page.evaluate(measureInPage);
          const entry = { cluster, step, size, ...m, errors: [...errors], failed: [...failed] };
          report.push(entry);
          if ((SHOT_STEPS[cluster] || []).includes(step)) {
            const name = `${cluster}-${String(step).padStart(2, '0')}-${size}.png`;
            await page.locator('.bb-screen').screenshot({ path: path.join(OUT, name), animations: 'disabled' });
          }
          const bad = [];
          if (m.overflows?.screen > 1) bad.push(`hscroll ${m.overflows.screen}`);
          if (m.clipped?.length) bad.push(`clipped ${m.clipped.length}`);
          if (m.smallCount > 0) bad.push(`small ${m.smallCount}`);
          if (m.notTabbable?.length) bad.push(`not-tabbable ${m.notTabbable.length}`);
          if (errors.length) bad.push(`errors ${errors.join(' | ')}`);
          if (failed.length) bad.push(`404 ${failed.join(',')}`);
          if (bad.length) failures.push(`${cluster} b${step} ${size}: ${bad.join(' · ')}`);
        } catch (error) {
          collecting = false;
          failures.push(`${cluster} b${step} ${size}: threw ${String(error).slice(0, 160)}`);
        }
      }
    }
    console.log(`measured ${size} (${box.label})`);
    await context.close();
  }

  fs.writeFileSync('/tmp/day6-measure.json', JSON.stringify({ report, failures }, null, 2));
  const exceptionCount = report.reduce((n, r) => n + (r.smallExceptionCount || 0), 0);
  console.log(`\n${exceptionCount} documented small targets (7-day strip 24px + spacing; 32px save chips / 40px empty pill with a 44px ::after hit area)`);
  console.log(`${failures.length} frame issues`);
  failures.slice(0, 120).forEach((f) => console.log(' -', f));
  await browser.close();
})();
