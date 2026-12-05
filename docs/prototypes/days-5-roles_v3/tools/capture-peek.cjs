/* Capture the 6 screens × 4 widths, closed and open, and measure the
   figure's resting geometry. Writes frames/peek-2026-12-04/ plus
   _measure.json (the numbers quoted in README/AUDIT-v3).

   Run from the repo root with the static server on 4180:
     NODE_PATH=node_modules node docs/prototypes/days-5-roles_v3/tools/capture-peek.cjs */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://127.0.0.1:4180/days-5-roles_v3';
const OUT = path.join(__dirname, '..', 'frames', 'peek-2026-12-04');
const STATES = [
  ['home', 'discover', 1, 'guest'],
  ['event', 'event', 1, 'guest'],
  ['ticket', 'event', 4, 'member'],
  ['me', 'me', 8, 'guest'],
  ['host', 'host', 8, 'host'],
  ['onboarding', 'onboarding', 1, 'guest'],
];
const SIZES = [[390, 844], [834, 1194], [1194, 834], [1440, 900]];

const measure = () => {
  const dev = document.querySelector('.bb-device');
  const comp = document.querySelector('.nl-companion');
  const btn = document.querySelector('.nl-mascot');
  const hit = document.querySelector('.nl-hit');
  const bubble = document.querySelector('.nl-bubble');
  const hint = document.querySelector('.nl-hint');
  const dr = dev.getBoundingClientRect();
  const cr = comp.getBoundingClientRect();
  const cs = getComputedStyle(comp);
  const hide = parseFloat(cs.getPropertyValue('--nl-hide')) || 0;
  const opened = comp.classList.contains('is-open');
  const cover = parseFloat(getComputedStyle(dev).getPropertyValue('--nl-cover')) || 0;
  const tip = parseFloat(getComputedStyle(dev).getPropertyValue('--nl-tip')) || 0;
  const vis = { left: cr.left, right: cr.right, top: cr.top, bottom: opened ? cr.bottom : cr.bottom - hide };
  const hitR = hit.getBoundingClientRect();
  const bubbleR = bubble && !bubble.hidden ? bubble.getBoundingClientRect() : null;

  /* Every visible text leaf, image, link, button and CTA inside the frame,
     clipped by its scroll/clip ancestors, tested against the bubble. Any
     entry here is the owner's rule failing: the tip must not cover a word. */
  const bubbleOverlaps = [];
  if (bubbleR) {
    const clipped = (el) => {
      const r = el.getBoundingClientRect();
      let l = Math.max(r.left, dr.left), t = Math.max(r.top, dr.top);
      let rr = Math.min(r.right, dr.right), bb = Math.min(r.bottom, dr.bottom);
      for (let a = el.parentElement; a && a !== dev; a = a.parentElement) {
        const as = getComputedStyle(a);
        if (as.position === 'fixed') break;
        if (!/hidden|auto|scroll|clip/.test(`${as.overflow} ${as.overflowX} ${as.overflowY}`)) continue;
        const ar = a.getBoundingClientRect();
        l = Math.max(l, ar.left); t = Math.max(t, ar.top);
        rr = Math.min(rr, ar.right); bb = Math.min(bb, ar.bottom);
      }
      return rr - l < 1 || bb - t < 1 ? null : { left: l, top: t, right: rr, bottom: bb };
    };
    for (const el of dev.querySelectorAll('*')) {
      if (el.closest('.nl-companion')) continue;
      if (el.matches('svg, path, use, script, style, svg *')) continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
      const control = el.matches('a, button, input, select, textarea, [role="button"], label, img, picture');
      if (!own && !control) continue;
      const es = getComputedStyle(el);
      if (es.display === 'none' || es.visibility === 'hidden' || Number(es.opacity) === 0) continue;
      const r = clipped(el);
      if (!r) continue;
      if (r.right <= bubbleR.left + 0.5 || r.left >= bubbleR.right - 0.5 || r.bottom <= bubbleR.top + 0.5 || r.top >= bubbleR.bottom - 0.5) continue;
      bubbleOverlaps.push({
        el: el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : ''),
        text: (own ? el.textContent : (el.getAttribute('aria-label') || '')).trim().replace(/\s+/g, ' ').slice(0, 24),
        rect: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)],
      });
    }
  }

  /* What is actually painted in the visible part of the figure? Sample a
     grid and ignore the companion, the frame and the bottom chrome; any
     text/photo/control left is a real overlap. */
  const painted = new Set();
  for (let i = 0; i <= 6; i++) {
    for (let j = 0; j <= 6; j++) {
      const x = vis.left + 2 + (vis.right - vis.left - 4) * (i / 6);
      const y = vis.top + 2 + (vis.bottom - vis.top - 4) * (j / 6);
      for (const el of document.elementsFromPoint(x, y)) {
        if (el.closest('.nl-companion')) continue;
        if (el.closest('.bb-dock, .v23-bar, .bb-device, .bb-screen, .bb-stage, body, html')) break;
        const text = el.children.length === 0 ? (el.textContent || '').trim() : '';
        if (text || el.matches('img, picture')) {
          painted.add(`${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]}:${text ? text.slice(0, 18) : 'img'}`);
          break;
        }
        if (el.matches('button, a')) {
          painted.add(`${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]}:control`);
          break;
        }
      }
    }
  }

  let bubbleOverChrome = false;
  if (bubbleR) {
    for (const el of dev.querySelectorAll('.bb-dock, .v23-bar')) {
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 20) continue;
      if (r.right <= bubbleR.left || r.left >= bubbleR.right || r.bottom <= bubbleR.top || r.top >= bubbleR.bottom) continue;
      bubbleOverChrome = true;
    }
  }
  const hintAfter = hint ? getComputedStyle(hint, '::after') : null;
  return {
    mode: comp.dataset.mode,
    size: Math.round(cr.width),
    hide: Math.round(hide),
    peek: Math.round(vis.bottom - vis.top),
    cover,
    right: Math.round(dr.right - cr.right),
    bottom: Math.round(dr.bottom - cr.bottom),
    tip,
    contentEnd: Math.round(dr.bottom - cover - tip),
    coverGapToFigure: Math.round(vis.top - (dr.bottom - cover - tip)),
    hit: [Math.round(hitR.width), Math.round(hitR.height)],
    hitBottomGap: Math.round(dr.bottom - hitR.bottom),
    hint: hint && !hint.hidden ? {
      rect: [Math.round(hint.getBoundingClientRect().width), Math.round(hint.getBoundingClientRect().height)],
      targetInset: hintAfter ? hintAfter.inset : null,
    } : null,
    bubble: bubbleR ? {
      rect: [Math.round(bubbleR.width), Math.round(bubbleR.height)],
      box: [Math.round(bubbleR.left), Math.round(bubbleR.top), Math.round(bubbleR.right), Math.round(bubbleR.bottom)],
      insideFrame: bubbleR.left >= dr.left && bubbleR.right <= dr.right && bubbleR.top >= dr.top && bubbleR.bottom <= dr.bottom,
      overChrome: bubbleOverChrome,
      overlaps: bubbleOverlaps,
      overlapCount: bubbleOverlaps.length,
      textClipped: [...bubble.querySelectorAll('.nl-kicker, .nl-text')].some((el) => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1),
      tail: bubble.parentElement.dataset.tail || 'point',
    } : null,
    painted: [...painted],
  };
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const rows = [];
  const problems = [];
  for (const [name, cluster, step, role] of STATES) {
    for (const [width, height] of SIZES) {
      const ctx = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 2,
        locale: 'vi-VN',
        reducedMotion: 'reduce',
      });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(`${BASE}/${cluster}/index.html?embed=1&capture=1&role=${role}&step=${step}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 15000 });
      await page.waitForFunction(() => {
        const dev = document.querySelector('.bb-device');
        return dev && getComputedStyle(dev).getPropertyValue('--nl-cover').trim() !== '';
      }, null, { timeout: 8000 });
      await page.waitForTimeout(650);

      const closed = await page.evaluate(measure);
      closed.errors = errors.slice(0, 3);
      closed.name = name;
      closed.width = width;
      closed.state = 'closed';
      rows.push(closed);
      if (closed.painted.length) problems.push(`${name}-${width}: painted content under the figure: ${closed.painted.join(', ')}`);
      const want = closed.mode === 'margin' ? closed.size : closed.mode === 'band' ? 38 : width < 752 ? 34 : 36;
      if (closed.peek !== want) problems.push(`${name}-${width}: peek ${closed.peek}px, want ${want} (mode ${closed.mode})`);
      if (closed.hit[0] < 44 || closed.hit[1] < 44) problems.push(`${name}-${width}: hit ${closed.hit.join('x')}`);
      await page.screenshot({ path: path.join(OUT, `${name}-${width}.png`) });

      /* Tap the 44px box: the figure must slide fully out and the bubble must
         open beside it, inside the frame, with no clipped text. */
      await page.locator('.nl-hit').click({ force: true });
      await page.waitForFunction(() => {
        const b = document.querySelector('.nl-bubble');
        return b && !b.hidden;
      }, null, { timeout: 4000 });
      await page.waitForTimeout(380);
      const open = await page.evaluate(measure);
      open.errors = errors.slice(0, 3);
      open.name = name;
      open.width = width;
      open.state = 'open';
      rows.push(open);
      if (!open.bubble || !open.bubble.insideFrame) problems.push(`${name}-${width}-open: bubble outside the frame`);
      if (open.bubble?.textClipped) problems.push(`${name}-${width}-open: bubble text clipped`);
      if (open.bubble?.overChrome) problems.push(`${name}-${width}-open: bubble covers bottom chrome`);
      if (open.bubble?.overlapCount) problems.push(`${name}-${width}-open: bubble overlaps ${open.bubble.overlapCount}: ${open.bubble.overlaps.map((o) => o.text || o.el).join(' | ')}`);
      if (open.bubble && open.bubble.box[2] > open.rightEdgeOfFigure) problems.push(`${name}-${width}-open: bubble covers the figure`);
      await page.screenshot({ path: path.join(OUT, `${name}-${width}-open.png`) });
      await ctx.close();
    }
  }
  fs.writeFileSync(path.join(OUT, '_measure.json'), JSON.stringify({ capturedAt: new Date().toISOString(), base: BASE, rows }, null, 2));
  console.log(rows.map((r) => `${r.name}-${r.width}${r.state === 'open' ? '-open' : ''} mode=${r.mode} size=${r.size} peek=${r.peek} cover=${r.cover} tip=${r.tip} hit=${r.hit.join('x')} bubble=${r.bubble ? r.bubble.insideFrame + (r.bubble.textClipped ? '/clipped' : '') + ' overlap=' + r.bubble.overlapCount : '-'} painted=${r.painted.length}`).join('\n'));
  console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'PROBLEMS: none');
  await browser.close();
})();
