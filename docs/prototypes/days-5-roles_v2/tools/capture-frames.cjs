const { chromium } = require('playwright');
const fs = require('fs');
const DIR = 'docs/prototypes/days-5-roles_v2/frames/v2-2026-12-03';
const BASE = 'http://127.0.0.1:4180/days-5-roles_v2';
const H = { '390': 844, '834': 1194, '1194': 834, '1440': 900 };

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const browser = await chromium.launch();
  const records = [];
  const failures = [];

  async function shot(name, { cluster = 'me', size = '1194', role = 'manager', step = 5, act = null, measure = null } = {}) {
    const context = await browser.newContext({ viewport: { width: Number(size), height: H[size] }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    let loaded = false;
    for (let attempt = 0; attempt < 4 && !loaded; attempt += 1) {
      errors.length = 0;
      await page.goto(`${BASE}/${cluster}/index.html?embed=1&role=${role}&step=${step}&r=${attempt}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(320);
      loaded = await page.evaluate(() => {
        const screen = document.querySelector('.bb-screen');
        return !!screen && getComputedStyle(screen).getPropertyValue('--ui-ink').trim() !== '';
      });
    }
    if (!loaded) failures.push(`${name}: premium.css never applied`);
    if (act) await act(page);
    await page.locator('.bb-screen').screenshot({ path: `${DIR}/${name}.png` });
    if (measure) {
      const out = await page.evaluate(measure);
      records.push(`${name}: ${JSON.stringify(out)}`);
      if ('overlap' in out && out.overlap) failures.push(`FAIL ${name}: toast overlaps new text`);
      if ('toastParent' in out && out.toastParent !== 'me-composer') failures.push(`FAIL ${name}: toast parent ${out.toastParent}`);
      if ('overflow' in out && out.overflow) failures.push(`FAIL ${name}: horizontal overflow`);
      if ('textInView' in out && !out.textInView) failures.push(`FAIL ${name}: new text not fully in view`);
      const wantComposer = { '834': 615, '1194': 717, '1440': 779, '390': 655 }[size];
      if (wantComposer && 'composer' in out && out.composer !== wantComposer) failures.push(`FAIL ${name}: composer ${out.composer} != ${wantComposer}`);
      if (wantComposer && 'composerTop' in out && out.composerTop !== wantComposer) failures.push(`FAIL ${name}: composerTop ${out.composerTop} != ${wantComposer}`);
      if ('toastGap' in out && out.toastGap !== 7 && out.toastBelow !== 7) failures.push(`FAIL ${name}: toast gap above=${out.toastGap} below=${out.toastBelow}`);
      const wantMeta = { '834': 1, '1194': 0, '1440': 0, '390': 0 }[size];
      if (!('toastGap' in out) && 'metaGap' in out && out.metaGap !== wantMeta) failures.push(`FAIL ${name}: open meta gap ${out.metaGap} != ${wantMeta}`);
    }
    if (errors.length) failures.push(`${name}: ${errors.join(' | ')}`);
    await context.close();
  }

  async function send(p) {
    await p.fill('#me-composer-input', 'Một dòng thử để kiểm tra vị trí thanh soạn tin.');
    await p.click('.me-composer button');
    await p.waitForTimeout(350);
  }

  function openMeasure() {
    const l = document.querySelector('.me-letters');
    const c = document.querySelector('.me-composer');
    const s = document.querySelector('.me-scroll');
    const h = document.querySelector('.me-bar h1');
    const titleThread = document.querySelector('.me-bar .me-title-thread');
    const box = l.getBoundingClientRect();
    const labels = [...document.querySelectorAll('.me-dayrule')]
      .filter((x) => { const r = x.getBoundingClientRect(); return r.bottom > box.top && r.top < box.bottom; });
    const sticky = labels.filter((x) => x.getBoundingClientRect().top <= box.top + 1).pop() || labels[0];
    const lr = sticky.getBoundingClientRect();
    const firstMeta = [...document.querySelectorAll('.me-msg-meta')]
      .find((x) => x.getBoundingClientRect().top >= lr.bottom - 1);
    return {
      pageScrollTop: s.scrollTop,
      lettersScrollTop: l.scrollTop,
      lettersScrollable: l.scrollHeight > l.clientHeight + 1,
      composerTop: Math.round(c.getBoundingClientRect().top),
      lettersBottom: Math.round(l.getBoundingClientRect().bottom),
      title: h.textContent.trim(),
      nameVisible: !!titleThread && getComputedStyle(titleThread).display !== 'none',
      metaGap: firstMeta ? Math.round(firstMeta.getBoundingClientRect().top - lr.bottom) : null,
      metaText: firstMeta?.textContent.trim(),
    };
  }

  function sentMeasure() {
    const l = document.querySelector('.me-letters');
    const c = document.querySelector('.me-composer');
    const f = document.querySelector('.me-flash');
    const s = document.querySelector('.me-scroll');
    const a = document.querySelector('.me-aside');
    const d = document.querySelector('.bb-dock');
    const box = l.getBoundingClientRect();
    const labels = [...document.querySelectorAll('.me-dayrule')]
      .filter((x) => x.getBoundingClientRect().bottom > box.top && x.getBoundingClientRect().top < box.bottom);
    const sticky = labels.filter((x) => x.getBoundingClientRect().top <= box.top + 1).pop() || labels[0];
    const lr = sticky.getBoundingClientRect();
    const under = document.elementFromPoint(lr.left + 12, lr.bottom + 1);
    const firstMeta = [...document.querySelectorAll('.me-msg-meta')]
      .find((x) => x.getBoundingClientRect().top >= lr.bottom - 1);
    const last = [...document.querySelectorAll('.me-msg')].pop();
    const text = last.querySelector('.me-msg-text');
    const tr = text.getBoundingClientRect();
    const fr = f.getBoundingClientRect();
    const cr = c.getBoundingClientRect();
    return {
      composer: Math.round(cr.top), toastParent: f.parentElement.className,
      toastGap: Math.round(cr.top - fr.bottom), toastBelow: Math.round(fr.top - cr.bottom),
      toast: { top: Math.round(fr.top), bottom: Math.round(fr.bottom), height: Math.round(fr.height) },
      text: { top: Math.round(tr.top), bottom: Math.round(tr.bottom) },
      overlap: tr.bottom > fr.top && tr.top < fr.bottom,
      textInView: tr.top >= box.top && tr.bottom <= box.bottom,
      scroll: Math.round(l.scrollTop), scrollH: l.scrollHeight, page: Math.round(s.scrollTop),
      under: under?.tagName + '.' + (under?.className || ''), underText: under?.textContent?.trim().slice(0, 18),
      metaGap: firstMeta ? Math.round(firstMeta.getBoundingClientRect().top - lr.bottom) : null,
      metaText: firstMeta?.textContent.trim(),
      aside: a ? Math.round(a.getBoundingClientRect().bottom) : null,
      dock: d ? Math.round(d.getBoundingClientRect().top) : null,
      overflow: document.documentElement.scrollWidth > innerWidth,
    };
  }

  await shot('me-inbox-1194', { step: 5, measure: openMeasure });
  await shot('me-inbox-1440', { size: '1440', step: 5, measure: openMeasure });
  await shot('me-inbox-help-1194', { step: 5, act: async (p) => {
    await p.locator('[data-help]').hover();
    await p.waitForTimeout(200);
    const open = await p.locator('[data-help]').getAttribute('aria-expanded');
    records.push(`help hover aria-expanded=${open}`);
  } });
  await shot('me-inbox-help-834', { size: '834', step: 5, act: async (p) => {
    await p.locator('[data-help]').hover();
    await p.waitForTimeout(200);
  } });
  await shot('me-inbox-help-1440', { size: '1440', step: 5, act: async (p) => {
    await p.locator('[data-help]').hover();
    await p.waitForTimeout(200);
  } });
  await shot('me-inbox-list-1194', { step: 4 });
  await shot('me-inbox-390', { size: '390', step: 5, measure: openMeasure });
  await shot('me-inbox-help-390', { size: '390', step: 4, act: async (p) => {
    await p.locator('[data-help]').click();
    await p.waitForTimeout(250);
  } });
  await shot('me-inbox-list-390', { size: '390', step: 4, measure: () => {
    const row = document.querySelector('.me-teamrow a');
    return { teamLinkFont: row ? getComputedStyle(row).fontFamily.split(',')[0] : 'missing', teamLinkColor: row ? getComputedStyle(row).color : 'missing', headFont: getComputedStyle(document.querySelector('.me-sec-head h2')).fontSize };
  } });
  await shot('me-schedule-390', { size: '390', step: 2, role: 'host' });
  await shot('me-schedule-1194', { size: '1194', step: 2, role: 'host' });
  await shot('me-schedule-1440', { size: '1440', step: 2, role: 'host' });
  await shot('me-account-390', { size: '390', step: 7 });
  await shot('me-account-1194', { size: '1194', step: 7 });
  await shot('me-inbox-834', { size: '834', step: 5, measure: openMeasure });
  await shot('me-inbox-834-sent', { size: '834', step: 5, act: send, measure: sentMeasure });
  await shot('me-inbox-1194-sent', { step: 5, act: send, measure: sentMeasure });
  await shot('me-inbox-1440-sent', { size: '1440', step: 5, act: send, measure: sentMeasure });
  await shot('me-inbox-390-sent', { size: '390', step: 5, act: send, measure: sentMeasure });
  await shot('me-schedule-834', { size: '834', step: 2, role: 'host' });
  await shot('me-account-834', { size: '834', step: 7 });
  await shot('host-1440', { cluster: 'host', size: '1440', step: 1 });
  await shot('host-390', { cluster: 'host', size: '390', step: 1 });
  await shot('discover-1440', { cluster: 'discover', size: '1440', step: 1, role: 'member' });
  await shot('discover-390', { cluster: 'discover', size: '390', step: 1, role: 'member' });
  await shot('event-1440', { cluster: 'event', size: '1440', step: 1, role: 'member' });
  await shot('event-390', { cluster: 'event', size: '390', step: 1, role: 'member' });
  await shot('onboarding-1440', { cluster: 'onboarding', size: '1440', step: 7, role: 'member' });
  await shot('onboarding-390', { cluster: 'onboarding', size: '390', step: 7, role: 'member' });

  console.log(records.join('\n'));
  console.log(failures.length ? failures.join('\n') : 'ALL CLEAN');
  await browser.close();
})();
