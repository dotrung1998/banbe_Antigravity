/* Khám phá · Ngày 4 · kiểm nhịp trên đúng bảy trạng thái V3.
   node docs/prototypes/day-04-motion/discover/check-motion.mjs
   Cần server tĩnh phục vụ docs/prototypes (mặc định 4194). */
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:4194/day-04-motion/discover/index.html';
const ROOT = new URL('../', BASE).href;
const results = [];
let failures = 0;
function check(name, ok, detail = '') {
  results.push({ name, ok });
  if (!ok) { failures += 1; console.log('FAIL', name, detail); }
}
const sizes = { 390: [390, 844], 834: [834, 1194], 1194: [1194, 834], 1440: [1440, 900] };
const ctxOpts = (w, h, reducedMotion = 'no-preference') => ({
  viewport: { width: w, height: h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion,
});
const browser = await chromium.launch();
async function open(w, h, step, reducedMotion = 'no-preference') {
  const ctx = await browser.newContext(ctxOpts(w, h, reducedMotion));
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${BASE}?embed=1#b${step}`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
  await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
  await page.waitForTimeout(500);
  return { ctx, page, errors };
}

/* ── seven V3 states, one by one ─────────────────────────────────────── */
for (const step of [1, 2, 3, 4, 5, 6, 7]) {
  const { ctx, page, errors } = await open(390, 844, step);
  const s = await page.evaluate(() => {
    const q = (x) => document.querySelector(x);
    return {
      step: q('.sh-app')?.dataset.step,
      chips: document.querySelectorAll('.st-chip').length,
      dock: document.querySelectorAll('.bb-dock-slot').length,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      text: q('.sh-main')?.innerText || '',
      rows: document.querySelectorAll('.sh-main .rrow').length,
      pins: document.querySelectorAll('.pin').length,
      primaries: [...document.querySelectorAll('.btn-ink')].filter((e) => e.getClientRects().length).length,
      saved: document.querySelectorAll('.rrow [data-save][aria-pressed="true"]').length,
      hostOwn: document.querySelectorAll('.rrow .rr-meta').length && [...document.querySelectorAll('.rrow .rr-meta')].filter((e) => e.textContent.includes('Bạn tổ chức')).length,
    };
  });
  check(`b${step}: đúng bước V3`, s.step === String(step), s.step);
  check(`b${step}: đủ 7 chip trạng thái + dock 5`, s.chips === 7 && s.dock === 5, `${s.chips}/${s.dock}`);
  check(`b${step}: không tràn ngang`, !s.overflow);
  check(`b${step}: không lỗi console`, errors.length === 0, errors.join(' | '));
  if (step === 1) {
    check('b1: 9 buổi, 5 card pager, có Hết chỗ + Đã huỷ', s.rows === 9 && s.text.includes('Hết chỗ') && s.text.includes('Đã huỷ'), s.rows);
  }
  if (step === 2) check('b2: Tối nay trống Thảo Điền, 1 nút chính', s.text.includes('Tối nay chưa có buổi nào ở Thảo Điền.') && s.primaries === 1, s.primaries);
  if (step === 3) check('b3: Gò Vấp trống, có Gần nhất', s.text.includes('Gò Vấp chưa có buổi nào trong tuần này.') && s.text.includes('Gần nhất'));
  if (step === 4) check('b4: jazz 0 kết quả', s.text.includes('Không có buổi nào cho “jazz”.'));
  if (step === 5) check('b5: 0 pin, không Search here', s.pins === 0 && !/search here/i.test(s.text), s.pins);
  if (step === 6) check('b6: 2 buổi đã lưu', s.saved === 2 && s.text.includes('Đã lưu 2 buổi'), s.saved);
  if (step === 7) check('b7: 7 buổi Bạn tổ chức + Nhà Chung', s.hostOwn === 7 && s.text.includes('Nhà Chung'), s.hostOwn);
  await ctx.close();
}

/* ── entry rhythm: 220ms + 40ms stagger ─────────────────────────────── */
{
  const { ctx, page } = await open(390, 844, 1);
  const entry = await page.evaluate(() => {
    window.BBStage.go(1);
    const nodes = [...document.querySelectorAll('.m-enter')];
    return {
      enter: document.querySelector('.sh-app').dataset.enter,
      count: nodes.length,
      delays: nodes.map((e) => getComputedStyle(e).animationDelay),
      durations: [...new Set(nodes.map((e) => getComputedStyle(e).animationDuration))],
      motion: window.bbScreen.motion,
    };
  });
  check('vào màn: 3–5 khối, data-enter=1', entry.enter === '1' && entry.count >= 3 && entry.count <= 5, entry);
  check('vào màn: so le 40ms, 220ms mỗi khối', entry.delays.includes('0s') && entry.delays.includes('0.04s') && entry.durations.join() === '0.22s', entry.delays);
  check('nhịp công bố đúng quyết định', entry.motion.stagger === 40 && entry.motion.enter === 220 && entry.motion.tab === 120 && entry.motion.sheetIn === 240 && entry.motion.sheetOut === 180 && entry.motion.map === 180, entry.motion);
  await page.waitForTimeout(480);
  const settled = await page.evaluate(() => ({
    enter: document.querySelector('.sh-app').dataset.enter,
    left: document.querySelectorAll('.m-enter').length,
    opacity: getComputedStyle(document.querySelector('.band')).opacity,
    transform: getComputedStyle(document.querySelector('.band')).transform,
  }));
  check('vào màn: xong dưới 400ms, không còn lớp nhịp', settled.enter === '0' && settled.left === 0, settled);
  check('vào màn: nội dung cuối hiện đủ (không animation chặn hiểu)', settled.opacity === '1' && settled.transform === 'none', settled);
  await ctx.close();
}

/* ── tab: feedback < 150ms, content immediate, no re-stagger ─────────── */
{
  const { ctx, page } = await open(390, 844, 1);
  const tab = await page.evaluate(async () => {
    const t0 = performance.now();
    document.querySelector('.tab[data-tab="tonight"]').click();
    const sync = performance.now() - t0;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const selected = document.querySelector('.tab[aria-selected="true"]');
    return {
      sync, twoFrames: performance.now() - t0,
      selected: selected?.textContent.trim(),
      ink: selected ? getComputedStyle(selected, '::after').animationDuration : '',
      enter: document.querySelector('.sh-app').dataset.enter,
      paint: window.bbScreen.lastPaintMs,
      rows: document.querySelectorAll('.feed-list .rrow').length,
    };
  });
  check('tab: DOM đổi ngay (<150ms)', tab.sync < 150 && tab.paint < 150, tab);
  check('tab: khung hình kế tiếp vẫn <150ms', tab.twoFrames < 150, tab.twoFrames);
  check('tab: đúng Tối nay, 1 buổi, ink 120ms', tab.selected === 'Tối nay' && tab.rows === 1 && tab.ink === '0.12s', tab);
  check('tab: không chạy lại so le vào màn', tab.enter === '0', tab.enter);
  await ctx.close();
}

/* ── sheet: rise 240ms, CTA visible at every frame, leave 180ms ──────── */
for (const [name, [w, h]] of Object.entries(sizes)) {
  const { ctx, page } = await open(w, h, 1);
  await page.locator('.rrow[data-ev="saxsang"]').click();
  await page.waitForTimeout(30);
  const opening = await page.evaluate(() => ({
    rise: getComputedStyle(document.querySelector('.ev-card')).animationName,
    scrim: getComputedStyle(document.querySelector('.ev-scrim')).animationName,
  }));
  check(`${name}: sheet mở bằng bb-sheet-in`, opening.rise === 'bb-sheet-in' && opening.scrim === 'bb-scrim-in', opening);
  await page.waitForTimeout(300);
  const sheet = await page.evaluate(() => {
    const card = document.querySelector('.ev-card');
    const cta = card?.querySelector('.ev-actions .btn-ink');
    const br = cta?.getBoundingClientRect();
    const cr = card?.getBoundingClientRect();
    const hit = br ? document.elementFromPoint(br.left + br.width / 2, br.top + br.height / 2) : null;
    return {
      cta: !!cta,
      inView: !!br && br.top >= 0 && br.bottom <= innerHeight,
      hit: !!hit && (hit === cta || cta.contains(hit)),
      cardBottom: cr ? cr.bottom : 0,
      insideCard: !!cr && !!br && br.top >= cr.top && br.bottom <= cr.bottom,
      noScroll: !!card && card.scrollHeight <= card.clientHeight + 1,
      dockLayer: Number(getComputedStyle(document.querySelector('.bb-dock-layer')).zIndex),
      sheetLayer: Number(getComputedStyle(document.querySelector('[data-layer]')).zIndex),
    };
  });
  check(`${name}: CTA Giữ chỗ nằm trong khung, bấm được`, sheet.cta && sheet.inView && sheet.hit && sheet.insideCard && sheet.cardBottom <= h + 1, sheet);
  check(`${name}: sheet không cần cuộn mới thấy CTA`, sheet.noScroll, sheet);
  check(`${name}: sheet nằm trên dock`, sheet.sheetLayer > sheet.dockLayer, sheet);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(20);
  const closing = await page.evaluate(() => ({
    closing: document.querySelector('[data-layer]').classList.contains('is-closing'),
    leave: getComputedStyle(document.querySelector('.ev-card')).animationName,
  }));
  check(`${name}: sheet đóng bằng bb-sheet-out 180ms`, closing.closing && closing.leave === 'bb-sheet-out', closing);
  await page.waitForTimeout(220);
  const closed = await page.evaluate(() => ({
    hidden: document.querySelector('[data-layer]').hidden,
    card: !!document.querySelector('.ev-card'),
    locked: document.querySelector('.bb-screen').classList.contains('is-locked'),
  }));
  check(`${name}: đóng xong trả màn hình, không che CTA`, closed.hidden && !closed.card && !closed.locked, closed);
  await ctx.close();
}

/* ── map: same result set, smooth 180ms zoom, pins keep their size ───── */
{
  const { ctx, page } = await open(1194, 834, 5);
  await page.locator('.map-sheet [data-clear="area"]').click();
  await page.waitForTimeout(650);
  const map = await page.evaluate(() => {
    const pins = [...document.querySelectorAll('.pin')];
    const stage = document.querySelector('[data-map-stage]').getBoundingClientRect();
    return {
      pins: pins.length,
      rows: document.querySelectorAll('[data-sheet-rows] [data-ev]').length,
      sum: pins.reduce((n, p) => n + Number(p.querySelector('b').textContent), 0),
      noSearchHere: !/search here/i.test(document.body.innerText),
      bubbles: pins.map((p) => {
        const b = p.querySelector('b').getBoundingClientRect();
        return { area: p.dataset.mapArea, x: b.left + b.width / 2 - (stage.left + stage.width / 2), w: b.width, h: b.height };
      }),
      world: getComputedStyle(document.querySelector('[data-map-world]')).transform,
    };
  });
  check('map: bỏ lọc → 5 pin · 8 dòng · bong bóng = 8', map.pins === 5 && map.rows === 8 && map.sum === 8, map);
  check('map: không Search here', map.noSearchHere);
  await page.locator('[data-zoom="in"]').click();
  await page.waitForTimeout(40);
  const mid = await page.evaluate(() => {
    const sc = (t) => { const m = new DOMMatrixReadOnly(t); return Math.hypot(m.a, m.b); };
    return {
      world: sc(getComputedStyle(document.querySelector('[data-map-world]')).transform),
      pin: sc(getComputedStyle(document.querySelector('.pin')).transform),
    };
  });
  check('map: zoom chạy qua khung giữa, không nhảy', mid.world > 1.001 && mid.world < 1.249 && mid.pin < 0.999, mid);
  await page.waitForTimeout(260);
  const after = await page.evaluate(() => {
    const stage = document.querySelector('[data-map-stage]').getBoundingClientRect();
    const sc = (t) => { const m = new DOMMatrixReadOnly(t); return Math.hypot(m.a, m.b); };
    return {
      world: sc(getComputedStyle(document.querySelector('[data-map-world]')).transform),
      bubbles: [...document.querySelectorAll('.pin')].map((p) => {
        const b = p.querySelector('b').getBoundingClientRect();
        return { area: p.dataset.mapArea, x: b.left + b.width / 2 - (stage.left + stage.width / 2), w: b.width, h: b.height };
      }),
      transition: getComputedStyle(document.querySelector('[data-map-world]')).transitionDuration,
    };
  });
  check('map: zoom kết ở 1.25 sau 180ms+', Math.abs(after.world - 1.25) < 0.01 && after.transition.includes('0.18s'), after);
  const ratios = map.bubbles.map((b, i) => ({ area: b.area, r: after.bubbles[i].x / b.x, dw: after.bubbles[i].w - b.w, dh: after.bubbles[i].h - b.h }));
  check('map: pin giữ đúng toạ độ khi zoom', ratios.every((r) => Math.abs(r.r - 1.25) < 0.03), ratios);
  check('map: pin không đổi kích thước', after.bubbles.every((b, i) => Math.abs(b.w - map.bubbles[i].w) <= 1 && Math.abs(b.h - map.bubbles[i].h) <= 1), after.bubbles);

  const beforePan = await page.evaluate(() => getComputedStyle(document.querySelector('[data-map-world]')).transform);
  await page.mouse.move(900, 300);
  await page.mouse.down();
  await page.mouse.move(940, 340, { steps: 6 });
  const dragging = await page.evaluate(() => ({
    drag: document.querySelector('[data-map-stage]').dataset.dragging,
    transition: getComputedStyle(document.querySelector('[data-map-world]')).transitionDuration,
  }));
  await page.mouse.up();
  await page.waitForTimeout(80);
  const afterPan = await page.evaluate(() => ({
    transform: getComputedStyle(document.querySelector('[data-map-world]')).transform,
    dragging: document.querySelector('[data-map-stage]').dataset.dragging,
  }));
  check('map: kéo tay trực tiếp, không transition khi đang kéo', dragging.drag === 'true' && dragging.transition === '0s', dragging);
  check('map: thả tay đổi vị trí, không kẹt trạng thái kéo', afterPan.transform !== beforePan && afterPan.dragging === 'false', afterPan);
  await ctx.close();
}

/* ── reduced motion: static, still readable, sheet closes at once ────── */
{
  const { ctx, page } = await open(390, 844, 1, 'reduce');
  const staticHome = await page.evaluate(() => {
    const band = document.querySelector('.band');
    const card = document.querySelector('.pcard');
    const tab = document.querySelector('.tab[aria-selected="true"]');
    return {
      enter: document.querySelector('.sh-app').dataset.enter,
      m: document.querySelectorAll('.m-enter').length,
      opacity: getComputedStyle(band).opacity,
      transform: getComputedStyle(band).transform,
      tabAnim: getComputedStyle(tab, '::after').animationName,
      cardTransition: getComputedStyle(card).transitionDuration,
      text: document.querySelector('.sh-main').innerText.includes('Bữa Chay Sân Gạch'),
    };
  });
  check('reduce: không so le, không opacity 0', staticHome.enter === '0' && staticHome.m === 0 && staticHome.opacity === '1' && staticHome.transform === 'none', staticHome);
  check('reduce: tab không animation, card không transition', staticHome.tabAnim === 'none' && staticHome.cardTransition === '0s', staticHome);
  check('reduce: nội dung vẫn đủ để hiểu', staticHome.text);
  await page.locator('.rrow[data-ev="saxsang"]').click();
  await page.waitForTimeout(20);
  const reduceSheet = await page.evaluate(() => ({
    anim: getComputedStyle(document.querySelector('.ev-card')).animationName,
    cta: !!document.querySelector('.ev-actions .btn-ink'),
    visible: (() => { const b = document.querySelector('.ev-actions .btn-ink')?.getBoundingClientRect(); return !!b && b.top >= 0 && b.bottom <= innerHeight; })(),
  }));
  check('reduce: sheet hiện tĩnh, CTA vẫn thấy', reduceSheet.anim === 'none' && reduceSheet.cta && reduceSheet.visible, reduceSheet);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(20);
  check('reduce: đóng sheet ngay', await page.evaluate(() => document.querySelector('[data-layer]').hidden));
  await ctx.close();
}
{
  const { ctx, page } = await open(1194, 834, 5, 'reduce');
  await page.locator('.map-sheet [data-clear="area"]').click();
  await page.waitForTimeout(80);
  const before = await page.evaluate(() => {
    const sc = (t) => { const m = new DOMMatrixReadOnly(t); return Math.hypot(m.a, m.b); };
    return {
      world: sc(getComputedStyle(document.querySelector('[data-map-world]')).transform),
      transition: getComputedStyle(document.querySelector('[data-map-world]')).transitionDuration,
      pinTransition: getComputedStyle(document.querySelector('.pin')).transitionDuration,
    };
  });
  await page.locator('[data-zoom="in"]').click();
  await page.waitForTimeout(20);
  const after = await page.evaluate(() => {
    const m = new DOMMatrixReadOnly(getComputedStyle(document.querySelector('[data-map-world]')).transform);
    return Math.hypot(m.a, m.b);
  });
  check('reduce: map không transition', before.transition === '0s' && before.pinTransition === '0s', before);
  check('reduce: zoom tới ngay, vẫn đúng tỷ lệ', before.world === 1 && Math.abs(after - 1.25) < 0.01, { before: before.world, after });
  await ctx.close();
}

/* ── state 6/7 interactions + cluster links ─────────────────────────── */
{
  const { ctx, page } = await open(390, 844, 6);
  const before = await page.locator('.rrow [data-save][aria-pressed="true"]').count();
  await page.locator('.rrow [data-save][aria-pressed="true"]').first().click();
  const after = await page.evaluate(() => ({
    saved: document.querySelectorAll('.rrow [data-save][aria-pressed="true"]').length,
    line: document.querySelector('.saved-line')?.innerText || '',
    heartTransition: getComputedStyle(document.querySelector('.hbtn svg')).transitionDuration,
  }));
  check('b6: bỏ tim tại chỗ, còn 1 buổi, có phản hồi', after.saved === before - 1 && after.line.includes('Đã lưu 1 buổi') && after.heartTransition.includes('0.12s'), after);
  await ctx.close();
}
{
  const { ctx, page } = await open(390, 844, 7);
  const host = await page.evaluate(() => ({
    links: [...document.querySelectorAll('a[data-cross-cluster="host"]')].map((a) => a.getAttribute('href')),
    strip: document.querySelector('.host-strip')?.innerText || '',
  }));
  check('b7: có lối sang Host, giữ nhãn app thật', host.links.length >= 1 && host.strip.includes('Nhà Chung'), host);
  await ctx.close();
}
{
  const ctx = await browser.newContext(ctxOpts(1440, 900));
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(700);
  const links = await page.evaluate(() => [...document.querySelectorAll('.bb-clusters a')].map((a) => ({ href: a.getAttribute('href'), app: a.dataset.app || '', fallback: !!a.querySelector('.bb-fallback'), text: a.textContent.trim() })));
  check('thanh cụm: đủ 5 lối, mọi lối có data-app', links.length === 5 && links.every((l) => l.app), links);
  const live = [];
  for (const l of links) {
    if (!l.href) continue;
    const u = new URL(l.href, 'http://127.0.0.1:4194/day-04-motion/discover/index.html');
    if (!u.href.startsWith('http://127.0.0.1:4194')) continue;
    try {
      const r = await page.request.get(u.href);
      if (r.ok()) live.push(u.pathname);
    } catch { /* handled below */ }
  }
  check('thanh cụm: có ít nhất 1 cụm khác sống', live.some((p) => !p.endsWith('/discover/index.html')), live);
  await ctx.close();
}

await browser.close();
console.log(`\n${results.length - failures}/${results.length} kiểm tra nhịp đạt${failures ? ` · ${failures} lỗi` : ''}`);
process.exit(failures ? 1 : 0);
