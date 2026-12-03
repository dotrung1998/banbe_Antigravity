/* Audit the host cluster against the mission + STANDARD.
   A. Per step × frame (10 × 4), loaded through ?embed=1&step=N&capture=1:
        - no horizontal overflow (documentElement and .bb-screen)
        - exactly that step's section is visible
        - no broken images, no console.error / pageerror
        - every visible tap target is at least 44 px tall (STANDARD §6.6)
        - money in minor units (VND stored as dong, USD as cents)
        - destructive buttons styled apart from quiet ones
   B. frames/ holds the whole step × frame matrix + the overview, names matching
      host-<NN>-<width>.png, nothing else named host-*.
   C. every relative link resolves to a real file (the five-cluster bar included).
   D. A real click-through of all 10 steps at each of the 4 frames, plus deep
      links #b1…#b10, browser Back, Làm lại, and the three interactive flows.
   Usage: node docs/prototypes/day-01-baseline/host/check-hub.mjs [--url URL] */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const at = args.indexOf('--url');
const baseUrl = at >= 0 && args[at + 1]
  ? args[at + 1]
  : 'http://127.0.0.1:4175/day-01-baseline/host/index.html';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FRAMES = path.resolve(HERE, '..', 'frames');
const PROTOTYPES = path.resolve(HERE, '..', '..');           // docs/prototypes
const pad = (n) => String(n).padStart(2, '0');

const STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SIZES = [
  { w: 390, h: 844 },
  { w: 834, h: 1194 },
  { w: 1194, h: 834 },
  { w: 1440, h: 900 },
];
const MIN_TAP = 44;
const CLUSTERS = ['onboarding', 'discover', 'event', 'me', 'host'];
const failures = [];
const notes = [];

/* Load the page and wait for the stage. Chromium sometimes needs a second go on a
   long run; a retry is a harness concern, the assertions after it are unchanged. */
async function openStage(page, url) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
    try {
      await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
      return true;
    } catch {
      if (attempt === 1) return false;
    }
  }
  return false;
}

/* ── B. frame matrix on disk ─────────────────────────────────────────────── */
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
  if (missing.length) failures.push(`frames: missing ${missing.length} — ${missing.slice(0, 4).join(', ')}${missing.length > 4 ? ' …' : ''}`);
  if (extra.length) failures.push(`frames: unexpected names ${extra.join(', ')}`);
  if (tiny.length) failures.push(`frames: files under 8 KB ${tiny.join(', ')}`);
  notes.push(`frames: ${expected.length - missing.length}/${expected.length} PNG present (10 steps × 4 frames + overview)`);
}

/* ── C. relative links resolve to real files ─────────────────────────────── */
{
  const html = fs.readFileSync(path.join(HERE, 'index.html'), 'utf8');
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  const local = [...new Set(hrefs.filter((h) => !/^(https?:|mailto:|#)/.test(h)))];
  const dead = local.filter((h) => {
    const clean = decodeURIComponent(h.split('#')[0].split('?')[0]);
    if (!clean) return false;
    const target = clean.endsWith('/') ? path.resolve(HERE, clean) : path.resolve(HERE, clean);
    return !fs.existsSync(target);
  });
  if (dead.length) failures.push(`links: dead relative hrefs ${dead.join(', ')}`);
  const clusters = [...html.matchAll(/data-cluster="([a-z]+)"[^>]*>/g)].map((m) => m[1]);
  const barBlock = html.slice(html.indexOf('bb-clusters'), html.indexOf('bb-controls'));
  for (const c of CLUSTERS) {
    const link = barBlock.match(new RegExp(`<a href="([^"]+)" data-cluster="${c}"`));
    if (!link) { failures.push(`cluster bar: no link for ${c}`); continue; }
    const target = path.resolve(HERE, link[1].split('#')[0]);
    if (!fs.existsSync(target)) failures.push(`cluster bar: ${c} → ${link[1]} does not exist`);
    if (!fs.existsSync(path.resolve(PROTOTYPES, 'day-01-baseline', c))) failures.push(`cluster bar: ${c} folder missing on disk`);
  }
  notes.push(`links: ${local.length} relative hrefs checked, ${CLUSTERS.length} cluster entries resolved on disk`);
}

/* ── A. per step × frame ─────────────────────────────────────────────────── */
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

      const report = await page.evaluate((minTap) => {
        const screen = document.querySelector('.bb-screen');
        const sections = [...document.querySelectorAll('.hx[data-step]')];
        const visible = sections.filter((s) => !s.hidden && s.getBoundingClientRect().height > 0);
        const broken = [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.getAttribute('src'));
        const small = [...document.querySelectorAll('.hx button, .hx a, .hx input, .hx select, .hx textarea, .hx [role="button"]')]
          .filter((el) => {
            const cs = getComputedStyle(el);
            if (cs.visibility === 'hidden' || cs.display === 'none') return false;
            if (el.type === 'hidden') return false;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return false;
            // Layout px: the stage scales the device with a transform, and a 44 px
            // target must stay 44 px in the design, not in the scaled screenshot.
            const scale = (() => {
              const s = document.querySelector('.bb-screen');
              return s && s.offsetWidth ? s.getBoundingClientRect().width / s.offsetWidth : 1;
            })();
            return r.height / scale < minTap;
          })
          .map((el) => `${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''} ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`);
        const chrome = [...document.querySelectorAll('.bb-clusters a, .bb-sizes button, .bb-reset')]
          .filter((el) => el.getBoundingClientRect().height < minTap)
          .map((el) => `${String(el.className).split(' ')[0] || el.dataset.cluster} ${Math.round(el.getBoundingClientRect().height)}px`);
        const danger = [...document.querySelectorAll('.hx-btn-danger, .hx-btn-danger-ghost')]
          .filter((el) => el.getBoundingClientRect().height > 0)
          .map((el) => ({
            cls: String(el.className),
            bg: getComputedStyle(el).backgroundColor,
            border: getComputedStyle(el).borderTopColor,
          }));
        return {
          docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          screenOverflow: screen ? screen.scrollWidth - screen.clientWidth : 0,
          visibleSteps: visible.map((s) => s.dataset.step),
          expected: String(document.querySelector('.bb-stage-main')?.dataset.currentStep ?? ''),
          broken,
          small: [...new Set(small)],
          chrome: [...new Set(chrome)],
          scale: (() => {
            const s = document.querySelector('.bb-screen');
            return s && s.offsetWidth ? s.getBoundingClientRect().width / s.offsetWidth : 1;
          })(),
          danger,
          quietBg: (() => {
            const btn = document.querySelector('.hx-btn-ghost');
            return btn ? getComputedStyle(btn).backgroundColor : null;
          })(),
          stubPrice: [...document.querySelectorAll('[data-stub-price2]')].map((el) => el.textContent)[0] || null,
          moneyTotal: [...document.querySelectorAll('[data-money-total]')].map((el) => el.textContent)[0] || null,
          moneyEcho: [...document.querySelectorAll('[data-money-echo]')].map((el) => el.textContent.trim())[0] || null,
          usd: (() => {
            const t = document.querySelector('.hx[data-step="4"]')?.textContent || '';
            return t.includes('$12.50 lưu là 1250') && t.includes('giá lưu bằng cent');
          })(),
        };
      }, MIN_TAP);

      const tag = `step ${step} · ${size.w}×${size.h}`;
      if (report.docOverflow > 0 || report.screenOverflow > 0) failures.push(`${tag}: horizontal overflow ${report.docOverflow}/${report.screenOverflow}`);
      if (report.visibleSteps.join(',') !== String(step)) failures.push(`${tag}: visible step ${report.visibleSteps.join(',') || 'none'}, expected ${step}`);
      if (report.broken.length) failures.push(`${tag}: broken images ${report.broken.join(', ')}`);
      if (errors.length) failures.push(`${tag}: console ${errors.join(' | ').slice(0, 300)}`);
      if (report.small.length) failures.push(`${tag}: tap targets under ${MIN_TAP}px — ${report.small.join(' / ')}`);


      for (const d of report.danger) {
        if (/hx-btn-ghost/.test(d.cls)) failures.push(`${tag}: a destructive button also carries hx-btn-ghost (${d.cls})`);
        if (report.quietBg && d.bg === report.quietBg && !/danger-ghost/.test(d.cls)) {
          failures.push(`${tag}: destructive button looks like a quiet one (${d.cls})`);
        }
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

  /* ── D1. click-through of all 10 steps at each frame ───────────────────── */
  for (const size of SIZES) {
    const context = await browser.newContext({ viewport: { width: size.w, height: size.h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    if (!(await openStage(page, `${baseUrl}#b1`))) { failures.push(`click-through ${size.w}×${size.h}: stage never became ready`); await context.close(); continue; }
    const tag = `click-through ${size.w}×${size.h}`;
    const hash = () => page.evaluate(() => location.hash);

    const expectStep = async (n, how) => {
      await page.waitForTimeout(90);
      const visible = await page.evaluate(() => [...document.querySelectorAll('.hx[data-step]')]
        .filter((s) => !s.hidden && s.getBoundingClientRect().height > 0).map((s) => s.dataset.step));
      if (visible.join(',') !== String(n)) failures.push(`${tag}: ${how} showed step ${visible.join(',') || 'none'}, expected ${n}`);
      if ((await hash()) !== `#b${n}`) failures.push(`${tag}: ${how} left the hash at ${await hash()}, expected #b${n}`);
      const straySheet = await page.locator('[data-sheet]:not([hidden])').count();
      if (straySheet) failures.push(`${tag}: ${how} left ${straySheet} sheet(s) open`);
    };

    for (const n of [2, 3, 4, 5]) {
      await page.locator(`.hx:not([hidden]) [data-go="${n}"]`).first().click();
      await expectStep(n, `click to step ${n}`);
    }
    // 5 → 6 goes through the real submit flow.
    // The submit box is replaced by the footer button at ≥ 834, so pick the visible one.
    await page.locator('.hx:not([hidden]) [data-submit]:visible').first().click();
    await page.waitForTimeout(300);
    const sent = await page.locator('[data-submitted]').first().evaluate((el) => !el.hidden);
    if (!sent) {
      const why = await page.evaluate(() => document.querySelector('[data-live-toast], .hx-toast')?.textContent?.trim() || document.body.innerText.slice(0, 200));
      failures.push(`${tag}: submit at step 5 did not send — ${why}`);
    } else {
      // Two blocks carry the state: the panel's (≥ 834) and the column's (< 834).
      await page.waitForFunction(() => [...document.querySelectorAll('[data-submitted]')].some((el) => {
        if (el.hidden) return false;
        const r = el.getBoundingClientRect();
        return r.height > 0 && r.width > 0;
      }), null, { timeout: 5000 }).catch(async () => {
        const debug = await page.evaluate(() => {
          const el = document.querySelector('[data-submitted]');
          const sec = el?.closest('.hx[data-step]');
          return { hidden: el?.hidden, rect: el?.getBoundingClientRect().height, step: sec?.dataset.step, secHidden: sec?.hidden, head: document.querySelector('.bb-stage-main')?.dataset.currentStep };
        });
        failures.push(`${tag}: the submitted block never became visible — ${JSON.stringify(debug)}`);
      });
    }
    // After sending there is always a live route to the Hub: the footer button on a
    // phone, the panel card from 834 up.
    const footHub = page.locator('[data-foot-hub]:visible');
    if (await footHub.count()) await footHub.first().click();
    else if (await page.locator('[data-submitted]:visible [data-go="6"]').count()) await page.locator('[data-submitted]:visible [data-go="6"]').first().click();
    else failures.push(`${tag}: nothing in the submitted state leads to the Hub`);
    await expectStep(6, 'submit → Hub');

    for (const n of [7, 8, 9]) {
      await page.locator(`.hx:not([hidden]) .hx-tab[data-go="${n}"]`).first().click();
      await expectStep(n, `Hub tab to ${n}`);
    }
    // 9 → 10 through the hub's ⋯ menu (the app's admin entry).
    await page.locator('.hx:not([hidden]) [data-sheet-open="moreMenu"]').first().click();
    await page.waitForSelector('[data-sheet="moreMenu"]:not([hidden])');
    await page.locator('[data-sheet="moreMenu"] [data-go="10"]').click();
    await expectStep(10, '⋯ menu → Admin');
    await page.locator('.hx[data-step="10"] [data-go="6"]').click();
    await expectStep(6, 'Admin back to Hub');

    // Browser Back returns to Admin.
    await page.goBack();
    await page.waitForTimeout(200);
    if (!(await page.locator('.hx[data-step="10"]').isVisible())) failures.push(`${tag}: Back did not return to the Admin step (${await hash()})`);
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

  // A pending payment becomes confirmed, in dong.
  await page.click('[data-pay]');
  await page.waitForSelector('[data-sheet="confirmPay"]:not([hidden])');
  await page.click('[data-pay-confirm]');
  await page.waitForTimeout(150);
  const total = await page.locator('[data-money-total]').innerText();
  if (total !== '2.660.000₫') failures.push(`after confirming a payment the total is ${total}, expected 2.660.000₫`);
  if ((await page.locator('[data-stat="pending"]').innerText()) !== '0') failures.push('pending count did not go to 0');

  // Tasks: one more row, without leaving the hub.
  await page.locator('.hx:not([hidden]) .hx-tab[data-go="7"]').click();
  await page.waitForTimeout(120);
  const before = await page.locator('[data-tasklist="kitchen"] .hx-task').count();
  await page.click('[data-task-compose]');
  await page.fill('[data-task-title]', 'Thử thêm việc trên dòng');
  await page.press('[data-task-title]', 'Enter');
  await page.waitForTimeout(120);
  const after = await page.locator('[data-tasklist="kitchen"] .hx-task').count();
  if (after !== before + 1) failures.push(`inline task did not land in its lane (${before} -> ${after})`);

  // Admin: destructive needs a reason and is visually apart.
  await page.evaluate(() => window.BBStage.go(10));
  await page.waitForTimeout(120);
  await page.locator('.hx:not([hidden]) [data-admin-remove-one]').first().click();
  await page.waitForSelector('[data-sheet="adminRemove"]:not([hidden])');
  if (!(await page.locator('[data-remove-confirm]').isDisabled())) failures.push('remove confirm was enabled without a reason');
  await page.click('.hx-quickreasons .hx-chip');
  if (await page.locator('[data-remove-confirm]').isDisabled()) failures.push('remove confirm stayed disabled after a quick reason');
  await page.click('[data-sheet-close]');

  // The hub's destructive cancel is a heavy button, not a quiet one.
  await page.evaluate(() => window.BBStage.go(6));
  await page.waitForTimeout(120);
  const cancel = await page.evaluate(() => {
    const btn = document.querySelector('[data-sheet-open="cancelEvent"]');
    if (!btn) return null;
    const cs = getComputedStyle(btn);
    const quiet = document.querySelector('.hx-btn-ghost');
    // offsetHeight is layout px; the rect is scaled by the stage transform.
    return { cls: btn.className, bg: cs.backgroundColor, quiet: quiet ? getComputedStyle(quiet).backgroundColor : null, h: btn.offsetHeight };
  });
  if (!cancel) failures.push('the hub has no cancel-event button');
  else {
    if (!/hx-btn-danger/.test(cancel.cls)) failures.push(`cancel event is not a danger button (${cancel.cls})`);
    if (cancel.bg === cancel.quiet) failures.push('cancel event looks like a quiet button');
    if (cancel.h < MIN_TAP) failures.push(`cancel event is ${cancel.h}px tall`);
  }

  // Làm lại clears the draft and goes back to step 1.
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

console.log(`\nnotes (${notes.length}):`);
notes.slice(0, 12).forEach((n) => console.log(`  · ${n}`));
if (failures.length) {
  console.log(`\nFAIL (${failures.length}):`);
  failures.forEach((f) => console.log(`  ✗ ${f}`));
  process.exit(1);
}
console.log('\nOK: 10 steps × 4 frames, click-through, deep links, Làm lại, taps ≥44px, frame matrix, links, money in minor units, destructive apart.');
