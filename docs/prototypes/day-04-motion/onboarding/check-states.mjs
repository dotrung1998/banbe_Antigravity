import { chromium } from 'playwright';

const BASE = 'http://127.0.0.1:4174/day-04-motion/onboarding/index.html';
const SIZES = [
  { w: 390, h: 844 },
  { w: 834, h: 1194 },
  { w: 1194, h: 834 },
  { w: 1440, h: 900 },
];
const CASES = [
  { name: 'new', step: 1, label: 'mới', title: 'Những buổi nhỏ' },
  { name: 'two', step: 2, label: 'đã chọn 2 loại', title: 'Bạn thấy gì vui?' },
  { name: 'two', step: 3, label: 'câu 2 · thời gian', title: 'Bạn thường rảnh khi nào?' },
  { name: 'two', step: 4, label: 'câu 3 · ngân sách', title: 'Giá vé bao nhiêu' },
  { name: 'return', step: 5, label: 'quay lại sau reveal', title: 'Bảy buổi' },
  { name: 'return', step: 6, label: 'consent · bản tin đã chọn', title: 'Một email mỗi tuần' },
  { name: 'return', step: 7, label: 'consent · tổ chức để sau', title: 'Bạn có muốn' },
  { name: 'login-bad', step: 8, label: 'login · sai định dạng', title: 'Giữ lựa chọn' },
  { name: 'skipped', step: 9, label: 'bỏ qua cả 3 câu', title: 'Vào xem' },
];

let pass = 0;
let fail = 0;
const failures = [];
function ok(condition, message) {
  if (condition) { pass += 1; return; }
  fail += 1;
  failures.push(message);
  console.log('FAIL', message);
}

function url(name, step, capture = true) {
  const u = new URL(BASE);
  if (capture) u.searchParams.set('embed', '1');
  u.searchParams.set('state', name);
  u.searchParams.set('step', String(step));
  if (capture) u.searchParams.set('capture', '1');
  return u.toString();
}

async function settleImages(page) {
  await page.waitForTimeout(80);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = [...document.images];
    imgs.forEach((img) => { img.loading = 'eager'; });
    await Promise.all(imgs.map((img) => img.complete ? 0 : new Promise((resolve) => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
    })));
    const broken = imgs.filter((img) => img.complete && img.naturalWidth === 0);
    await Promise.all(broken.map((img) => new Promise((resolve) => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
      const clean = img.src.split('?')[0];
      img.src = `${clean}?retry=${Date.now()}`;
    })));
  });
  await page.waitForTimeout(100);
}

/* Local Python http.server can reset one connection under a long matrix; a
   retried-but-loaded image is not an app error, a broken one still fails. */
const resourceError = (text) => /Failed to load resource|ERR_CONNECTION_RESET|ERR_NETWORK_CHANGED/.test(text);

const browser = await chromium.launch();

/* ── matrix: all 9 V3 states × all 4 frames ─────────────────────── */
for (const c of CASES) {
  for (const s of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push('PAGE ' + e.message));
    await page.goto(url(c.name, c.step), { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    await settleImages(page);

    const m = await page.evaluate(({ w, step }) => {
      const visible = [...document.querySelectorAll('[data-step]')].filter((el) => !el.hidden);
      const all = [...document.querySelectorAll('[data-step]')];
      const sec = visible[0];
      const paper = document.querySelector('[data-paper]');
      const screenEl = document.querySelector('.bb-screen');
      const index = document.querySelector('[data-index]');
      const strip = document.querySelector('[data-paper-state]');
      const cs = (el) => getComputedStyle(el);
      const main = sec.querySelector('.ob-main');
      const evidence = sec.querySelector('.ob-evidence');
      const paperBox = paper.getBoundingClientRect();
      const contentOver = [...sec.querySelectorAll('*')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.bottom > paperBox.top + paper.clientHeight + 1;
      }).map((el) => (el.className || el.tagName).toString().slice(0, 48));
      const controls = [...sec.querySelectorAll('button, a[href], input:not([type="hidden"]), [role="switch"]')]
        .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && cs(el).display !== 'none' && !el.closest('[hidden]'); });
      const small = w === 390 ? controls.filter((el) => el.getBoundingClientRect().height < 44).map((el) => ({ t: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40), h: Math.round(el.getBoundingClientRect().height) })) : [];
      return {
        stageSteps: document.querySelector('[data-stage]')?.dataset.steps,
        sections: all.length,
        visible: visible.length,
        step: sec?.dataset.step,
        overflow: document.documentElement.scrollWidth !== document.documentElement.clientWidth || paper.scrollWidth !== paper.clientWidth,
        paperOver: paper.scrollHeight - paper.clientHeight,
        screenOver: screenEl.scrollHeight - screenEl.clientHeight,
        mainOver: main.scrollHeight - main.clientHeight,
        evidenceOver: evidence && cs(evidence).display !== 'none' ? evidence.scrollHeight - evidence.clientHeight : 0,
        bodyOver: document.documentElement.scrollHeight - document.documentElement.clientHeight,
        contentOver,
        indexDisplay: cs(index).display,
        stripDisplay: cs(strip).display,
        small,
        broken: [...document.images].filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.getAttribute('src')),
        dock: document.querySelectorAll('.app-dock, .app-rail, [data-dock]').length,
        eventDemo: document.querySelectorAll('[data-event-demo]').length,
        title: sec.querySelector('[data-focus]')?.innerText.replace(/\s+/g, ' ').trim(),
        hasExit: !!sec.querySelector('[data-go], a[href^="https://www.banbe.app"]'),
        loginSession: sec.querySelector('[data-login-session]')?.textContent.trim() || '',
        loginError: sec.querySelector('[data-email-error]')?.hidden === false,
        loginSubmit: sec.querySelector('[data-login-submit]')?.hidden === false,
        loginHelp: sec.querySelector('[data-email-help]')?.hidden === false,
        consentChecked: sec.querySelector('[role="switch"]')?.getAttribute('aria-checked'),
        returnShown: sec.querySelector('[data-return-banner]')?.hidden === false,
        progressBars: sec.querySelectorAll('[data-progressdots] i').length,
        progressOn: sec.querySelectorAll('[data-progressdots] i[data-on]').length,
        footVisible: (() => {
          const foot = sec.querySelector('.ob-foot');
          if (!foot) return false;
          const r = foot.getBoundingClientRect();
          return r.height > 0 && r.top >= paperBox.top - 1 && r.bottom <= paperBox.top + paper.clientHeight + 1;
        })(),
      };
    }, { w: s.w, step: c.step });

    const tag = `${c.name}/${c.step} ${s.w}`;
    const appErrors = errors.filter((e) => !resourceError(e));
    ok(appErrors.length === 0, `${tag} console errors: ${appErrors.join(' | ')}`);
    ok(m.stageSteps === '9' && m.sections === 9, `${tag} stage declares ${m.stageSteps}, ${m.sections} sections`);
    ok(m.visible === 1 && m.step === String(c.step), `${tag} visible section ${m.visible} step ${m.step}`);
    ok(!m.overflow, `${tag} horizontal overflow`);
    /* V3's reveal shows one lead + six rows inside the paper scroll; its CTA
       is sticky and stays visible. Every other screen fits without scroll. */
    const revealScrolls = c.step === 5;
    ok(revealScrolls || m.paperOver <= 1, `${tag} vertical scroll in paper (${m.paperOver}px)`);
    ok(m.screenOver <= 1, `${tag} vertical scroll in screen (${m.screenOver}px)`);
    ok(revealScrolls || m.mainOver <= 1, `${tag} main content clipped (${m.mainOver}px)`);
    ok(m.evidenceOver <= 1, `${tag} evidence clipped (${m.evidenceOver}px)`);
    ok(m.bodyOver <= 1, `${tag} page scrolls vertically (${m.bodyOver}px)`);
    ok(revealScrolls || m.contentOver.length === 0, `${tag} content below the frame: ${JSON.stringify(m.contentOver)}`);
    if (revealScrolls) ok(m.footVisible, `${tag} reveal CTA not visible above the sticky foot`);
    ok(m.small.length === 0, `${tag} controls under 44px: ${JSON.stringify(m.small)}`);
    ok(m.broken.length === 0, `${tag} broken images: ${JSON.stringify(m.broken)}`);
    ok(m.dock === 0, `${tag} app dock/rail present`);
    ok(m.eventDemo === 0, `${tag} leftover event demo present`);
    ok(m.hasExit, `${tag} no exit`);
    /* V3 polish (2026-11-30): one progress counter. The old docket and the
       answer strip are intentionally gone at every width. */
    ok(m.indexDisplay === 'none', `${tag} docket should be hidden (${m.indexDisplay})`);
    ok(m.stripDisplay === 'none', `${tag} answer strip should be hidden (${m.stripDisplay})`);
    if ([2, 3, 4, 5, 6, 7, 8].includes(c.step)) {
      ok(m.progressBars === 9 && m.progressOn === c.step, `${tag} progress ${m.progressOn}/${m.progressBars} for step ${c.step}`);
    } else {
      ok(m.progressBars === 0, `${tag} progress bars outside the question flow (${m.progressBars})`);
    }
    ok(m.title?.includes(c.title), `${tag} wrong heading: ${m.title}`);

    if (c.step === 5) ok(m.returnShown, `${tag} return banner hidden`);
    if (c.step === 6) ok(m.consentChecked === 'true', `${tag} digest not already on`);
    if (c.step === 7) ok(m.consentChecked === 'false', `${tag} hosting should be off (để sau)`);
    if (c.step === 8) {
      ok(m.loginError, `${tag} invalid email error missing`);
      ok(!m.loginSubmit, `${tag} submit visible with invalid email`);
      ok(m.loginSession.includes('Chưa có phiên'), `${tag} invalid login invented a session`);
    }
    await ctx.close();
  }
}

/* ── three timing numbers + real motion ──────────────────────────── */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN', reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${BASE}?embed=1&state=new#b1`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');

  const tokens = await page.evaluate(() => {
    const cs = getComputedStyle(document.querySelector('.bb-screen'));
    const ms = (v) => Number((v.match(/([\d.]+)ms/) || [])[1]);
    return { enter: ms(cs.getPropertyValue('--m-enter')), press: ms(cs.getPropertyValue('--m-press')), step: ms(cs.getPropertyValue('--m-step')), reveal: ms(cs.getPropertyValue('--m-reveal')) };
  });
  ok(tokens.enter > 0 && tokens.enter <= 400, `motion: enter ${tokens.enter}ms outside 0–400`);
  ok(tokens.press > 0 && tokens.press < 150, `motion: press ${tokens.press}ms not under 150`);
  ok(tokens.step >= 300 && tokens.step <= 500, `motion: step ${tokens.step}ms outside 300–500`);
  ok(tokens.reveal <= 900, `motion: reveal ${tokens.reveal}ms outside cinematic 600–900`);

  /* Enter: re-arm the first-paint flag (the real one clears at 400ms). */
  const enter = await page.evaluate(() => {
    const screen = document.querySelector('.bb-screen');
    const paper = document.querySelector('[data-paper]');
    screen.dataset.enter = '1';
    const cs = getComputedStyle(paper);
    return { name: cs.animationName, dur: cs.animationDuration, delay: cs.animationDelay };
  });
  ok(enter.name === 'ob-paper-in' && enter.dur === '0.32s' && enter.delay === '0s', `motion: paper enter ${JSON.stringify(enter)}`);

  /* Step change: 360ms, new screen readable by 420ms. */
  await page.click('[data-testid="welcome-start"]');
  await page.waitForTimeout(40);
  const stepNow = await page.evaluate(() => {
    const s = document.querySelector('[data-step]:not([hidden])');
    const cs = getComputedStyle(s);
    return { step: s.dataset.step, name: cs.animationName, dur: cs.animationDuration, opacity: Number(cs.opacity), cls: s.classList.contains('is-entering') };
  });
  ok(stepNow.step === '2' && stepNow.name === 'ob-step-in' && stepNow.dur === '0.36s', `motion: step ${JSON.stringify(stepNow)}`);
  ok(stepNow.opacity >= 0.35, `motion: step starts below readable opacity (${stepNow.opacity})`);
  await page.waitForTimeout(430);
  const stepDone = await page.evaluate(() => {
    const s = document.querySelector('[data-step]:not([hidden])');
    return { opacity: Number(getComputedStyle(s).opacity), leaving: s.classList.contains('is-entering') };
  });
  ok(stepDone.opacity === 1 && !stepDone.leaving, `motion: step did not settle ${JSON.stringify(stepDone)}`);

  /* Press: real mouse down, transform within 90ms, never moves layout. */
  const boxBefore = await page.locator('[data-group="interests"] [data-value="music"]').boundingBox();
  const layoutBefore = await page.evaluate(() => document.querySelector('[data-group="interests"] [data-value="music"]').offsetHeight);
  await page.mouse.move(boxBefore.x + boxBefore.width / 2, boxBefore.y + boxBefore.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(35);
  const pressed = await page.evaluate(() => {
    const tile = document.querySelector('[data-group="interests"] [data-value="music"]');
    const cs = getComputedStyle(tile);
    return { transform: cs.transform, scale: new DOMMatrixReadOnly(cs.transform).a, dur: cs.transitionDuration, h: tile.offsetHeight };
  });
  await page.mouse.up();
  ok(pressed.scale < 0.999, `motion: press scale ${pressed.scale} (${pressed.transform})`);
  ok(pressed.dur.split(',').some((d) => Number(d.replace('s', '')) <= 0.15), `motion: press duration ${pressed.dur}`);
  ok(pressed.h === layoutBefore, `motion: press changed layout height ${layoutBefore} → ${pressed.h}`);

  /* Reveal: title 0ms, all rows stagger, everything visible by 760ms. */
  await page.evaluate(() => window.BBStage.go(5));
  await page.waitForTimeout(60);
  const reveal = await page.evaluate(() => {
    const sec = document.querySelector('[data-step="5"]');
    const title = getComputedStyle(sec.querySelector('.r-masthead'));
    const rows = [...sec.querySelectorAll('.r-list li')].map((li) => {
      const cs = getComputedStyle(li);
      return { delay: cs.animationDelay, dur: cs.animationDuration, name: cs.animationName };
    });
    return { titleDelay: title.animationDelay, rowCount: rows.length, rows };
  });
  ok(reveal.titleDelay === '0s', `motion: reveal title delayed ${reveal.titleDelay}`);
  ok(reveal.rowCount >= 1 && reveal.rows.every((r) => r.name === 'ob-row-in'), `motion: reveal rows ${JSON.stringify(reveal.rows)}`);
  const total = Math.max(...reveal.rows.map((r) => (Number(r.delay.replace('s', '')) + Number(r.dur.replace('s', ''))) * 1000), 0);
  ok(total <= 760, `motion: reveal last row ends at ${total}ms`);
  await page.waitForTimeout(820);
  const revealDone = await page.evaluate(() => [...document.querySelectorAll('[data-step="5"] .r-list li')].every((li) => Number(getComputedStyle(li).opacity) === 1));
  ok(revealDone, 'motion: reveal rows not all visible after 760ms');
  ok(errors.length === 0, `motion: page errors ${errors.join(' | ')}`);
  await ctx.close();
}

/* ── reduce motion: no animation, no delay, everything readable ───── */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}?embed=1&state=return#b5`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  await page.waitForTimeout(900);
  const m = await page.evaluate(() => {
    const q = (sel) => getComputedStyle(document.querySelector(sel));
    const rows = [...document.querySelectorAll('[data-step="5"] .r-list li')];
    return {
      mq: matchMedia('(prefers-reduced-motion: reduce)').matches,
      sec: q('[data-step="5"]').animationName,
      title: q('[data-step="5"] .r-masthead').animationName,
      lead: q('[data-step="5"] .r-lead-slot').animationName,
      row: q('[data-step="5"] .r-list li').animationName,
      rowDelay: q('[data-step="5"] .r-list li').animationDelay,
      paper: q('[data-paper]').animationName,
      opacities: rows.map((li) => Number(getComputedStyle(li).opacity)),
      visibleRows: rows.filter((li) => li.getBoundingClientRect().height > 0).length,
      paperOver: document.querySelector('[data-paper]').scrollHeight - document.querySelector('[data-paper]').clientHeight,
      ctaVisible: (() => {
        const paper = document.querySelector('[data-paper]');
        const foot = document.querySelector('[data-step="5"] .r-foot');
        const p = paper.getBoundingClientRect();
        const f = foot.getBoundingClientRect();
        return f.height > 0 && f.top >= p.top - 1 && f.bottom <= p.top + paper.clientHeight + 1;
      })(),
    };
  });
  ok(m.mq, 'reduce: media query not active');
  ok([m.sec, m.title, m.lead, m.row, m.paper].every((n) => n === 'none'), `reduce: animation still on ${JSON.stringify(m)}`);
  ok(m.rowDelay === '0s', `reduce: stagger delay kept (${m.rowDelay})`);
  ok(m.opacities.every((o) => o === 1) && m.visibleRows === m.opacities.length, `reduce: rows not static ${JSON.stringify(m.opacities)}`);
  ok(m.paperOver > 0 ? m.ctaVisible : true, `reduce: reveal CTA hidden (${m.paperOver}px scroll)`);
  await ctx.close();
}

/* ── flow: new → answers → skip → redo → welcome ─────────────────── */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${BASE}?embed=1&capture=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  const step = () => page.evaluate(() => document.querySelector('[data-step]:not([hidden])')?.dataset.step);
  const docketCount = () => page.evaluate(() => document.querySelector('[data-idx-count]')?.textContent.trim());

  await page.click('[data-testid="welcome-start"]');
  ok(await step() === '2', 'flow: start does not open question 1');
  await page.click('[data-group="interests"] [data-value="music"]');
  await page.click('[data-group="interests"] [data-value="gallery"]');
  ok(await page.evaluate(() => document.querySelectorAll('[data-group="interests"] [aria-pressed="true"]').length) === 2, 'flow: two interest tiles not selected');
  await page.click('[data-testid="next-2"]');
  ok(await step() === '3', 'flow: interests next does not open question 2');
  await page.click('[data-testid="next-3"]');
  ok(await step() === '4', 'flow: availability next does not open question 3');
  await page.click('[data-testid="back-4"]');
  ok(await step() === '3', 'flow: back does not return to question 2');
  await page.click('[data-testid="back-3"]');
  ok(await step() === '2', 'flow: back does not return to question 1');
  ok(await page.evaluate(() => document.querySelectorAll('[data-group="interests"] [aria-pressed="true"]').length) === 2, 'flow: answers lost on back');
  await page.click('[data-testid="back-2"]');
  await page.click('[data-testid="welcome-skip"]');
  ok(await step() === '9', 'flow: skip all does not open the finish screen');
  ok((await docketCount()) === '0/3', `flow: docket after skip ${await docketCount()}`);
  await page.click('[data-testid="skipped-redo"]');
  ok(await step() === '2', 'flow: redo does not open question 1');
  ok(await page.evaluate(() => document.querySelectorAll('[data-group="interests"] [aria-pressed="true"]').length) === 0, 'flow: redo kept old answers');
  await page.click('[data-testid="back-2"]');
  ok(await step() === '1', 'flow: back from question 1 does not return to Welcome');
  ok(errors.length === 0, `flow: page errors ${errors.join(' | ')}`);
  await ctx.close();
}

/* ── exits: Home / Map / Event are real app links, not dead ends ─── */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN' });
  const page = await ctx.newPage();
  await page.goto(url('skipped', 9), { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  const exits = await page.evaluate(() => ['skipped-home', 'skipped-map', 'skipped-event'].map((id) => {
    const a = document.querySelector(`[data-testid="${id}"]`);
    return { id, href: a?.getAttribute('href'), target: a?.getAttribute('target') };
  }));
  ok(exits.every((e) => e.href && (e.href.startsWith('https://www.banbe.app') || /^\.\.\/(discover|event)\//.test(e.href))), `exits: skip screen does not link to Home/Map/Event (${JSON.stringify(exits)})`);
  for (const e of exits.filter((x) => x.href && !x.href.startsWith('https://'))) {
    const r = await page.request.get(new URL(e.href, page.url()).toString());
    ok(r.ok(), `exits: ${e.id} target not live`);
  }
  await ctx.close();
}

/* ── consent: agree, để sau, both kinds ──────────────────────────── */
{
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, locale: 'vi-VN' });
  const page = await ctx.newPage();
  await page.goto(url('return', 6), { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  const step = () => page.evaluate(() => document.querySelector('[data-step]:not([hidden])')?.dataset.step);
  const docket = (key) => page.evaluate((k) => document.querySelector(`[data-idx-value="${k}"]`)?.textContent.trim(), key);

  ok(await page.getAttribute('[data-testid="consent-digest"]', 'aria-checked') === 'true', 'consent: digest not shown as chosen');
  await page.click('[data-testid="digest-later"]');
  ok(await step() === '7', 'consent: digest để sau does not continue');
  ok(await docket('digest') === 'Tắt', 'consent: digest để sau did not store off');
  ok(await page.getAttribute('[data-testid="consent-hosting"]', 'aria-checked') === 'false', 'consent: hosting not off');
  await page.click('[data-testid="consent-hosting"]');
  ok(await page.getAttribute('[data-testid="consent-hosting"]', 'aria-checked') === 'true', 'consent: hosting switch does not turn on');
  ok(await docket('hosting') === 'Bật', 'consent: hosting on not reflected');
  await page.click('[data-testid="hosting-later"]');
  ok(await step() === '8', 'consent: hosting để sau does not continue');
  ok(await docket('hosting') === 'Tắt', 'consent: hosting để sau did not store off');
  await ctx.close();
}

/* ── login: empty vs invalid vs submit; no fake session ──────────── */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN' });
  const page = await ctx.newPage();
  let popups = 0;
  page.on('popup', () => { popups += 1; });

  await page.goto(url('login-empty', 8), { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  ok(await page.isHidden('[data-testid="login-error"]'), 'login: empty state shows an error');
  ok(await page.isHidden('[data-testid="login-submit"]'), 'login: empty state shows submit');
  ok(await page.isVisible('[data-email-help]'), 'login: empty helper hidden');
  ok(await page.inputValue('[data-testid="login-email"]') === '', 'login: empty seed has text');
  await page.fill('[data-testid="login-email"]', 'ban@email');
  await page.press('[data-testid="login-email"]', 'Tab');
  ok(await page.isVisible('[data-testid="login-error"]'), 'login: invalid email no error after blur');
  ok((await page.textContent('[data-testid="login-error"]')).includes('Email chưa đúng định dạng'), 'login: error copy is not the app copy');
  ok(await page.isHidden('[data-testid="login-submit"]'), 'login: invalid email still allows submit');
  ok((await page.textContent('[data-testid="login-session"]')).includes('Chưa có phiên'), 'login: invalid email invented a session');

  await page.fill('[data-testid="login-email"]', 'ban@email.com');
  ok(await page.isVisible('[data-testid="login-submit"]'), 'login: valid email does not reveal submit');
  await page.click('[data-testid="login-submit"]');
  ok((await page.textContent('[data-testid="login-note"]')).includes('Không gửi email'), 'login: submit does not say nothing was sent');
  ok((await page.textContent('[data-testid="login-session"]')).includes('vẫn chưa có phiên'), 'login: submit invented a session');
  ok(await page.isVisible('[data-testid="login-submit"]'), 'login: submit disappeared after a simulated send');
  ok(await page.evaluate(() => !document.querySelector('[data-user], .avatar, .user-avatar')), 'login: user chrome appeared');
  ok(popups === 0, 'login: a real popup opened');

  await page.click('[data-testid="login-google"]');
  ok((await page.textContent('[data-login-note]')).includes('không mở, không tạo phiên'), 'login: Google copy does not disclaim');
  ok((await page.textContent('[data-login-session]')).includes('Chưa có phiên'), 'login: Google invented a session');
  ok(popups === 0, 'login: Google opened a real popup');
  await ctx.close();
}

/* ── no match: For You still shows one lead + three rows ─────────── */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}?embed=1&capture=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  await page.click('[data-testid="welcome-start"]');
  await page.click('[data-group="interests"] [data-value="music"]');
  await page.click('[data-testid="next-2"]');
  await page.click('[data-testid="next-3"]');
  await page.click('[data-group="budget"] [data-value="free"]');
  await page.click('[data-testid="next-4"]');
  await page.waitForTimeout(80);
  const m = await page.evaluate(() => ({
    step: document.querySelector('[data-step]:not([hidden])')?.dataset.step,
    sub: document.querySelector('[data-reveal-sub]')?.textContent.trim(),
    lead: document.querySelectorAll('[data-reveal-lead] .r-lead').length,
    rows: document.querySelectorAll('[data-reveal-list] li').length,
  }));
  ok(m.step === '5', 'no-match: reveal did not open');
  ok(m.sub?.includes('Không có buổi nào khớp'), `no-match: wrong copy ${m.sub}`);
  ok(m.lead === 1 && m.rows === 6, `no-match: ${m.lead} lead / ${m.rows} rows (V3 shows all seven)`);
  await ctx.close();
}

/* ── reset + state switcher + deep links + Escape ───────────────── */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  const step = () => page.evaluate(() => document.querySelector('[data-step]:not([hidden])')?.dataset.step);
  const pressed = () => page.evaluate(() => [...document.querySelectorAll('[data-demo-state]')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.demoState));

  await page.click('[data-demo-state="two"]');
  await page.waitForTimeout(80);
  ok(await step() === '2', 'stage: 2 loại seed opens the wrong step');
  ok((await pressed()).join() === 'two', `stage: pressed state ${await pressed()}`);
  ok(new URL(page.url()).searchParams.get('state') === 'two', 'stage: state not written to URL');

  await page.click('[data-demo-state="skipped"]');
  await page.waitForTimeout(80);
  ok(await step() === '9', 'stage: bỏ qua seed opens the wrong step');

  await page.keyboard.press('Escape');
  await page.waitForTimeout(80);
  ok(await step() === '1', 'stage: Escape on Xong does not go to Welcome');

  await page.click('[data-reset]');
  await page.waitForTimeout(80);
  ok(await step() === '1', 'stage: Làm lại does not open Welcome');
  ok((await page.evaluate(() => document.querySelector('[data-idx-count]')?.textContent.trim())) === '0/3', 'stage: Làm lại kept answers');
  ok(!new URL(page.url()).searchParams.get('state'), 'stage: Làm lại kept the state seed');
  await ctx.close();
}

/* deep link #b5 without a step param */
{
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, locale: 'vi-VN' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}?embed=1&state=return#b5`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  ok(await page.evaluate(() => document.querySelector('[data-step]:not([hidden])')?.dataset.step) === '5', 'deep link #b5 does not open the reveal');
  ok(await page.evaluate(() => document.querySelector('[data-step="5"] [data-return-banner]')?.hidden === false), 'deep link #b5 missing return banner');
  await ctx.close();
}

/* ── cluster links: V3 clusters are live, no dir listing ────────── */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}?embed=1&state=skipped#b9`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  await page.waitForTimeout(1400);
  const links = await page.evaluate(() => [...document.querySelectorAll('.bb-clusters a')].map((a) => ({ cluster: a.dataset.cluster, href: a.getAttribute('href'), badge: !!a.querySelector('.bb-fallback') })));
  const local = links.filter((l) => l.cluster !== 'onboarding' && l.href && !l.badge);
  ok(local.length >= 1, `clusters: no live other cluster (${JSON.stringify(links)})`);
  for (const l of local) {
    const r = await page.request.get(new URL(l.href, page.url()).toString());
    const body = await r.text();
    ok(r.ok() && !/Directory listing for/i.test(body), `clusters: ${l.cluster} is not a live page`);
  }
  const cross = await page.evaluate(() => [...document.querySelectorAll('[data-step]:not([hidden]) [data-cross-cluster]')].map((a) => ({ cluster: a.dataset.crossCluster, href: a.getAttribute('href') })));
  ok(cross.length >= 1, `clusters: no in-screen link to another cluster (${JSON.stringify(cross)})`);
  for (const c of cross) {
    const r = await page.request.get(new URL(c.href, page.url()).toString());
    ok(r.ok(), `clusters: in-screen ${c.cluster} link is not reachable`);
  }
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} pass · ${fail} fail`);
if (fail) {
  console.log(failures.join('\n'));
  process.exit(1);
}
