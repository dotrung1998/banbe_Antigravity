// Walk the prototype the way a stranger would: deep link, tabs, search, map
// filter, event sheet, Back, reset. Prints one line per step and exits 1 on a
// failed assertion.
//
//   node docs/prototypes/day-01-baseline/discover/check-flow.mjs --url http://127.0.0.1:4191
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? String(args[i + 1] || '') : fallback;
};
const BASE = (arg('url', 'http://127.0.0.1:4191') + '/day-01-baseline/discover/index.html').replace(/\/+$/, '');
const browser = await chromium.launch();
let failures = 0;
const check = (name, pass, detail = '') => {
  if (!pass) failures += 1;
  console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};
const step = (page) => page.evaluate(() => {
  const active = [...document.querySelectorAll('.dsc')].find((s) => !s.hidden);
  return { step: active?.dataset.step, text: active?.textContent.replace(/\s+/g, ' ').slice(0, 400) };
});
const wait = (page, ms = 180) => page.waitForTimeout(ms);

try {
  /* ── A · a phone, deep links, tabs, search, map filter, sheet ────────── */
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce' });
  const page = await phone.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(`${BASE}?embed=1&capture=1#b1`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  check('cold open #b1 lands on Home', (await step(page)).step === '1');

  const tabState = async (key) => {
    await page.click(`.dsc:not([hidden]) [role="tab"][data-tab="${key}"]`);
    await wait(page);
    return page.evaluate(() => ({
      kicker: document.querySelector('.dsc:not([hidden]) .kicker')?.textContent.trim(),
      rows: document.querySelectorAll('.dsc:not([hidden]) .feed-list .row').length,
      chip: document.querySelector('.dsc:not([hidden]) [data-clear="tab"]')?.textContent.trim(),
      weekNote: document.querySelector('.dsc:not([hidden]) .week-note')?.textContent.replace(/\s+/g, ' ').trim(),
      lead: document.querySelector('.dsc:not([hidden]) .lead .lead-title')?.textContent.trim(),
    }));
  };
  const friday = await tabState('foryou');
  check('For You: 7 in the week, lead is the soonest', friday.weekNote?.startsWith('Cả tuần') && friday.rows === 6 && friday.lead === 'Bữa Chay Sân Gạch', JSON.stringify(friday));
  const tonight = await tabState('tonight');
  check('Tonight is tonight: window kicker + 1 buổi + one chip', /Tối nay/.test(tonight.kicker || '') && /1 buổi/.test(tonight.weekNote || '') && !!tonight.chip, JSON.stringify(tonight));
  check('Tonight lead is the 18:30 supper, not a tomorrow event', tonight.lead === 'Bữa Chay Sân Gạch', tonight.lead);
  const weekend = await tabState('weekend');
  check('Weekend is Fri 17 → Mon 00 with 3 buổi', /Cuối tuần/.test(weekend.kicker || '') && /3 buổi/.test(weekend.weekNote || ''), JSON.stringify(weekend));
  check('Weekend leads with Saturday', weekend.lead === 'Chợ Phiên Sân Thượng', weekend.lead);
  await page.click('.dsc:not([hidden]) [data-clear="tab"]');
  await wait(page);
  check('clearing the time chip returns to For You', await page.evaluate(() => document.querySelector('.dsc:not([hidden]) .dsc-tab[data-tab="foryou"]')?.getAttribute('aria-selected') === 'true'));

  await page.click('.dsc:not([hidden]) .icon-btn');
  await wait(page, 260);
  check('the header magnifier opens Search', (await step(page)).step === '3');
  await page.fill('[data-search-input]', 'nhạc');
  await wait(page, 260);
  const typed = await page.evaluate(() => ({
    count: document.querySelectorAll('[data-search-results] .srow, [data-search-results] .row').length,
    heading: document.querySelector('.search-title')?.textContent.trim(),
  }));
  check('search “nhạc” finds the two Nhạc events', /nhạc/i.test(typed.heading || '') && typed.count === 2, JSON.stringify(typed));
  await page.click('[data-map-results]');
  await wait(page, 260);
  const onMap = await page.evaluate(() => ({
    step: [...document.querySelectorAll('.dsc')].find((s) => !s.hidden)?.dataset.step,
    rows: document.querySelectorAll('.dsc:not([hidden]) .sheet-rows .row').length,
    bubbles: [...document.querySelectorAll('.dsc:not([hidden]) .pin[data-muted="false"] b')].reduce((n, b) => n + (Number(b.textContent) || 0), 0),
    query: document.querySelector('.dsc:not([hidden]) .map-chip b')?.textContent,
  }));
  check('“Xem 2 kết quả trên bản đồ” carries the query to the Map', onMap.step === '4' && onMap.rows === 2 && onMap.bubbles === 2, JSON.stringify(onMap));
  await page.evaluate(() => document.querySelector('.dsc:not([hidden]) .pin[data-muted="false"]')?.click());
  await wait(page, 220);
  const filtered = await page.evaluate(() => ({
    rows: document.querySelectorAll('.dsc:not([hidden]) .sheet-rows .row').length,
    parity: document.querySelector('.dsc:not([hidden]) .sheet-parity')?.textContent.trim(),
    chips: [...document.querySelectorAll('.dsc:not([hidden]) .map-chip b')].map((b) => b.textContent.trim()),
  }));
  check('a tapped bubble filters the list to its own count', filtered.parity === `1 điểm · ${filtered.rows} dòng`, JSON.stringify(filtered));
  const areaChip = await page.evaluate(() => [...document.querySelectorAll('.dsc:not([hidden]) .map-chip')].find((c) => c.querySelector('button[data-clear="area"]'))?.querySelector('b')?.textContent);
  await page.evaluate(() => document.querySelector('.dsc:not([hidden]) button[data-clear="area"]')?.click());
  await wait(page, 220);
  const cleared = await page.evaluate(() => document.querySelectorAll('.dsc:not([hidden]) .sheet-rows .row').length);
  check(`clearing “${areaChip}” brings the other rows back`, cleared === 2, `${cleared} rows`);

  await page.evaluate(() => window.BBStage.go(1));
  await wait(page, 260);
  await page.click('.dsc:not([hidden]) .lead');
  await wait(page, 220);
  const open = await page.evaluate(() => !document.querySelector('.dsc-layer')?.hidden);
  await page.keyboard.press('Escape');
  await wait(page, 180);
  const closed = await page.evaluate(() => !!document.querySelector('.dsc-layer')?.hidden);
  check('a card opens the event sheet and Escape closes it', open && closed);

  check('no console errors on the phone walk', errors.length === 0, errors.slice(0, 2).join(' | '));
  await phone.close();

  /* ── B · the cross-cluster link, at every breakpoint ─────────────────── */
  for (const [w, h, label] of [[390, 844, '390'], [834, 1194, '834'], [1194, 834, '1194'], [1440, 900, '1440']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`${BASE}?embed=1&capture=1#b1`, { waitUntil: 'load' });
    await p.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    await p.click('.dsc-tab[data-tab="tonight"]');
    await wait(p, 220);
    await p.click('.lead');
    await wait(p, 240);
    const link = p.locator('[data-cross-cluster="event"]');
    const visible = await link.isVisible();
    const href = await link.getAttribute('href');
    await link.scrollIntoViewIfNeeded();
    await Promise.all([
      p.waitForURL(/\/event\/index\.html$/, { timeout: 8000 }),
      link.click(),
    ]);
    await p.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 8000 });
    const target = await p.evaluate(() => ({ title: document.title, steps: window.bbScreen?.steps }));
    await p.goBack();
    await p.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 8000 });
    await wait(p, 320);
    const back = await p.evaluate(() => ({
      step: [...document.querySelectorAll('.dsc')].find((s) => !s.hidden)?.dataset.step,
      tonight: document.querySelector('.dsc:not([hidden]) .dsc-tab[data-tab="tonight"]')?.getAttribute('aria-selected'),
      chip: !!document.querySelector('.dsc:not([hidden]) [data-clear="tab"]'),
      rows: document.querySelectorAll('.dsc:not([hidden]) .feed-list .row').length,
      lead: document.querySelector('.dsc:not([hidden]) .lead .lead-title')?.textContent.trim(),
    }));
    check(`cross-cluster link at ${label}: visible, resolves, keeps the Tonight filter`, visible && href === '../event/index.html' && /Sự kiện/.test(target.title) && target.steps === 4 && back.step === '1' && back.tonight === 'true' && back.chip && back.rows === 0 && back.lead === 'Bữa Chay Sân Gạch' && errs.length === 0, JSON.stringify({ href, target, back, errs: errs.slice(0, 2) }));
    await ctx.close();
  }

  /* ── C · the stage itself: Làm lại from a deep-linked Map ────────────── */
  const wide = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce' });
  const stage = await wide.newPage();
  const hashStep = async (hash) => {
    await stage.goto(`${BASE}${hash}`, { waitUntil: 'load' });
    await stage.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    await wait(stage, 200);
    return (await step(stage)).step;
  };
  const b2 = await hashStep('#b2');
  const b3 = await hashStep('#b3');
  const b4 = await hashStep('#b4');
  check('deep links open Browse, Search and the Map', b2 === '2' && b3 === '3' && b4 === '4', `${b2}/${b3}/${b4}`);
  await stage.goto(`${BASE}#b4`, { waitUntil: 'load' });
  await stage.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  await wait(stage, 200);
  const before = await step(stage);
  await stage.click('[data-reset]');
  await wait(stage, 350);
  const after = await step(stage);
  check('the stage opens a deep link to the Map', before.step === '4');
  const clean = await stage.evaluate(() => ({
    foryou: document.querySelector('.dsc:not([hidden]) .dsc-tab[data-tab="foryou"]')?.getAttribute('aria-selected'),
    chip: !!document.querySelector('.dsc:not([hidden]) [data-clear="tab"]'),
    rows: document.querySelectorAll('.dsc:not([hidden]) .feed-list .row').length,
  }));
  check('Làm lại from the Map returns a clean Home', after.step === '1' && clean.foryou === 'true' && !clean.chip && clean.rows === 6, JSON.stringify(clean));
  const session = await stage.evaluate(() => sessionStorage.getItem('bb:discover:state'));
  check('Làm lại leaves no stale filter in sessionStorage', !session || !JSON.parse(session).mapArea, session || 'empty');
  await wide.close();
} finally {
  await browser.close();
}
console.log(failures ? `${failures} flow check(s) failed` : 'flow ok');
process.exit(failures ? 1 : 0);
