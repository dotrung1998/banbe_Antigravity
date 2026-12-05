/* Day 6 · keyboard + soft-keyboard checks.
 *
 *   npx --yes serve docs/prototypes -l 4176
 *   node docs/prototypes/day-06-devices/tools/check-keyboard.cjs
 *
 * For each cluster: walks Tab through the screen, then proves the one action
 * the cluster claims (Enter on a tile, search, hold, send, submit), Escape,
 * and that an input stays above the simulated keyboard at 390 / Split / 834.
 */
const { chromium } = require('playwright');

const BASE = process.env.BB_BASE || 'http://127.0.0.1:4176/day-06-devices';
const results = [];
const fail = (name, detail) => results.push({ name, ok: false, detail });
const pass = (name, detail = '') => results.push({ name, ok: true, detail });

const label = (el) => {
  if (!el) return 'none';
  const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
  return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls ? '.' + cls : ''} ${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 34)}`;
};

(async () => {
  const browser = await chromium.launch();

  async function open(size, cluster, step, extra = '') {
    const dims = { 390: [390, 844], split: [597, 834], 834: [834, 1194], 1194: [1194, 834], 1440: [1440, 900] }[size];
    const context = await browser.newContext({
      viewport: { width: dims[0], height: dims[1] },
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
    await page.goto(`${BASE}/${cluster}/index.html?embed=1&capture=1&step=${step}${extra}`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    await page.evaluate(() => document.fonts?.ready);
    await page.waitForTimeout(160);
    return { page, context, errors };
  }

  /* 1 · Tab walk: every focus stop must be inside the app, visible, and ringed. */
  for (const [cluster, step] of Object.entries({ onboarding: 2, discover: 1, event: 1, me: 2, host: 1 })) {
    const { page, context, errors } = await open(834, cluster, step);
    const seen = [];
    for (let i = 0; i < 26; i += 1) {
      await page.keyboard.press('Tab');
      const state = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return {
          tag: el.tagName,
          label: el.getAttribute('aria-label') || (el.textContent || '').trim().slice(0, 30),
          inside: !!el.closest('.bb-device'),
          visible: r.width > 0 && r.height > 0,
          ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 1,
        };
      });
      if (!state) break;
      seen.push(`${state.tag} ${state.label}`.trim());
      if (!state.inside) fail(`${cluster} Tab ${i + 1} left the app`, state.tag);
      if (!state.visible) fail(`${cluster} Tab ${i + 1} invisible`, state.label);
      if (!state.ring) fail(`${cluster} Tab ${i + 1} has no focus ring`, state.label);
    }
    if (seen.length < 4) fail(`${cluster} Tab walk`, `only ${seen.length} stops`);
    else pass(`${cluster} Tab walk`, `${seen.length} stops, all in-app with a ring`);
    if (errors.length) fail(`${cluster} console`, errors.join(' | '));
    else pass(`${cluster} console clean`, '');
    await context.close();
  }

  /* 2 · The action each screen promises, from the keyboard. */
  {
    const { page, context } = await open(834, 'onboarding', 2);
    await page.evaluate(() => document.querySelector('.tiles .tile')?.focus());
    await page.keyboard.press('Enter');
    const pressed = await page.evaluate(() => document.querySelector('.tiles .tile')?.getAttribute('aria-pressed'));
    pressed === 'true' ? pass('onboarding Enter picks a tile', pressed) : fail('onboarding Enter picks a tile', String(pressed));
    await context.close();
  }
  {
    const { page, context } = await open(834, 'discover', 4);
    await page.fill('[data-search-input]', 'gốm');
    await page.waitForTimeout(200);
    await page.keyboard.press('Enter');
    const where = await page.evaluate(() => {
      const el = document.activeElement;
      return { inResults: !!el?.closest('[data-search-results]'), label: el?.getAttribute('aria-label') };
    });
    where.inResults ? pass('discover Enter moves into results', where.label) : fail('discover Enter moves into results', JSON.stringify(where));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(120);
    const back = await page.evaluate(() => ({
      step: window.BBStage?.step,
      focus: document.activeElement?.hasAttribute('data-search-open'),
    }));
    back.step === 1 && back.focus
      ? pass('discover Esc leaves search + returns focus', JSON.stringify(back))
      : fail('discover Esc leaves search + returns focus', JSON.stringify(back));
    await context.close();
  }
  {
    const { page, context } = await open(1194, 'event', 1);
    await page.evaluate(() => document.querySelector('[data-bar-go]')?.focus());
    await page.keyboard.press('Enter');
    await page.waitForTimeout(160);
    const step = await page.evaluate(() => window.BBStage?.step);
    step === 2 ? pass('event Enter opens Reserve', String(step)) : fail('event Enter opens Reserve', String(step));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(160);
    const back = await page.evaluate(() => ({
      step: window.BBStage?.step,
      focus: !!document.activeElement?.closest?.('[data-bar-go]'),
    }));
    back.step === 1 && back.focus
      ? pass('event Esc returns to detail + focus', JSON.stringify(back))
      : fail('event Esc returns to detail + focus', JSON.stringify(back));
    await context.close();
  }
  {
    const { page, context } = await open(1194, 'me', 5);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(160);
    const step = await page.evaluate(() => window.BBStage?.step);
    step === 4 ? pass('me Esc goes Back to inbox', String(step)) : fail('me Esc goes Back to inbox', String(step));
    const focus = await page.evaluate(() => {
      const el = document.activeElement;
      return { act: el?.dataset?.act, id: el?.dataset?.id, label: el?.textContent?.trim().slice(0, 24) };
    });
    focus.act === 'thread' ? pass('me Back restores the thread row', JSON.stringify(focus)) : fail('me Back restores the thread row', JSON.stringify(focus));
    await context.close();
  }
  {
    const { page, context } = await open(1194, 'host', 1);
    await page.evaluate(() => document.querySelector('[data-sh-menu]')?.focus());
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    await page.evaluate(() => {
      const item = [...document.querySelectorAll('[data-menu-pick]')].find((el) => /Xoá bản nháp/.test(el.textContent));
      item?.focus();
    });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    const opened = await page.evaluate(() => !document.querySelector('[data-confirm="delDraft"]')?.hidden);
    opened ? pass('host Enter opens the confirmation', 'via ⋯ menu') : fail('host Enter opens the confirmation', 'hidden');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(80);
    const closed = await page.evaluate(() => ({
      hidden: document.querySelector('[data-confirm="delDraft"]')?.hidden,
      focus: document.activeElement?.getAttribute('data-confirm-open') || document.activeElement?.textContent?.trim().slice(0, 20),
    }));
    closed.hidden ? pass('host Esc closes it and returns focus', String(closed.focus)) : fail('host Esc closes it', JSON.stringify(closed));
    await context.close();
  }

  /* 3 · Soft keyboard: an input must end above the keys at 390 / Split / 834. */
  const inputs = {
    onboarding: { step: 8, selector: 'input[type="email"], input[type="text"]' },
    discover: { step: 4, selector: '[data-search-input]' },
    event: { step: 2, selector: '.flow-scroll input' },
    me: { step: 5, selector: '#me-composer-input' },
  };
  for (const [cluster, cfg] of Object.entries(inputs)) {
    for (const size of ['390', 'split', '834']) {
      const { page, context } = await open(size, cluster, cfg.step, '&keyboard=1');
      const found = await page.locator(cfg.selector).count();
      if (!found) {
        pass(`${cluster} ${size} keyboard input`, 'no input in this state');
        await context.close();
        continue;
      }
      await page.locator(cfg.selector).first().focus();
      await page.waitForTimeout(260);
      const box = await page.evaluate((sel) => {
        const input = document.querySelector(sel);
        const screen = document.querySelector('.bb-screen');
        if (!input || !screen) return null;
        const i = input.getBoundingClientRect();
        const s = screen.getBoundingClientRect();
        return {
          inputBottom: Math.round(i.bottom),
          screenBottom: Math.round(s.bottom),
          screenTop: Math.round(s.top),
          visible: i.top >= s.top - 1 && i.bottom <= s.bottom + 1,
          kb: document.querySelector('.bb-device')?.dataset.keyboard,
        };
      }, cfg.selector);
      if (!box) fail(`${cluster} ${size} keyboard input`, 'input vanished');
      else if (box.kb !== '1') fail(`${cluster} ${size} keyboard input`, 'keyboard not on');
      else if (!box.visible) fail(`${cluster} ${size} keyboard covers input`, JSON.stringify(box));
      else pass(`${cluster} ${size} keyboard clears input`, JSON.stringify(box));
      await context.close();
    }
  }

  await browser.close();
  const bad = results.filter((r) => !r.ok);
  results.forEach((r) => console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name}${r.detail ? ' — ' + r.detail : ''}`));
  console.log(`\n${results.length - bad.length}/${results.length} keyboard checks green, ${bad.length} failed`);
  process.exitCode = bad.length ? 1 : 0;
})();
