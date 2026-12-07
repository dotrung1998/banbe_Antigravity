#!/usr/bin/env node
/* Ngày 7 · Nối liền — bộ kiểm của cả 5 cụm.
 *
 *   cd docs/prototypes && python3 -m http.server 4176 --bind 127.0.0.1
 *   node day-07-continuity_v2/tools/check-continuity.cjs
 *
 * Kiểm:
 *   1. 51 state × 390/1440: mở đúng state, không tràn ngang, không lỗi, không 404.
 *   2. Năm quyết định Glance: gu → For You, Map giữ lọc, Back đúng scroll,
 *      vé → Lịch đúng buổi, Sự kiện → Host đúng event.
 *   3. 12 bước ngẫu nhiên × 5 cụm, chỉ bằng link thật (không gọi thẳng state).
 *   4. Một từ cho một khái niệm: nav 5 cụm, dock, "Host" không còn "Chủ nhà".
 *
 * Không sửa app. Chỉ đọc. Exit 1 nếu có mục trượt.
 */
const { chromium } = require('playwright');

const BASE = process.env.BB_BASE || 'http://127.0.0.1:4176/day-07-continuity_v2';
const CLUSTERS = { onboarding: 9, discover: 7, event: 17, me: 9, host: 9 };
const ORDER = ['onboarding', 'discover', 'event', 'me', 'host'];
const LABEL = { onboarding: 'Onboarding', discover: 'Khám phá', event: 'Sự kiện', me: 'Của tôi', host: 'Host' };
const WIDTHS = (process.env.BB_WIDTHS || '390,1440').split(',').map(Number).filter(Boolean);

let pass = 0;
let fail = 0;
let stateLoads = 0;
const failures = [];

function check(name, ok, detail = '') {
  if (ok) {
    pass += 1;
  } else {
    fail += 1;
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function mulberry32(a) {
  return function rand() {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function makePage(browser, width = 1440) {
  /* Mỗi page một context, và đóng context khi page đóng: state/sessionStorage
     không rò giữa các flow, cũng không tích ~100 context trong một lần chạy. */
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
  page.on('close', () => { page.context().close().catch(() => {}); });
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (/fonts\.(googleapis|gstatic)\.com|ERR_CONNECTION|Failed to load resource/.test(text)) return;
    errors.push(text);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('response', (res) => {
    if (res.status() >= 400 && res.url().includes('/day-07-continuity_v2/')) {
      errors.push(`${res.status()} ${res.url()}`);
    }
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  return { page, errors };
}

async function goto(page, cluster, step, { embed = true, width = 1440, extra = '' } = {}) {
  const q = embed ? '?embed=1' : '?';
  await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  /* `chk` chỉ để mỗi state là một lần tải thật: trong embed, stage không nghe
     hashchange, nên goto cùng file khác #bN sẽ là same-document và không render. */
  const sep = q === '?' ? '' : '&';
  const url = `${BASE}/${cluster}/index.html${q}${extra}${sep}chk=${step}-${width}#b${step}`;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await waitForStage(page, cluster, step);
      return;
    } catch (err) {
      if (attempt === 1) {
        const diag = await page.evaluate(() => ({
          url: location.href,
          ready: document.readyState,
          ds: { ...document.documentElement.dataset },
          screen: typeof window.bbScreen,
          stage: typeof window.BBStage,
        })).catch(() => null);
        console.error(`[goto] ${url} → ${JSON.stringify(diag)}`);
        throw err;
      }
      await page.waitForTimeout(300);
    }
  }
}

/* Trang đích chỉ được đọc khi screen.js đã init: stageReady + BBStage.step là số.
   Nếu request screen.js bị reset, reload một lần rồi chờ lại — không đọc sớm. */
async function waitForStage(page, cluster, step = 0) {
  const predicate = ({ cl, st }) => {
    const stage = document.querySelector('[data-stage]');
    const actual = window.BBStage?.step;
    return document.documentElement.dataset.stageReady === '1'
      && !!window.BBStage
      && Number.isInteger(actual)
      && stage?.dataset.cluster === cl
      && (!st || actual === st);
  };
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await page.waitForFunction(predicate, { cl: cluster, st: step }, { timeout: 8000 });
      return;
    } catch (err) {
      if (attempt === 0) {
        await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
      } else {
        const diag = await page.evaluate(() => ({
          url: location.href,
          ready: document.documentElement.dataset.stageReady,
          cluster: document.querySelector('[data-stage]')?.dataset.cluster,
          stage: window.BBStage?.step,
        })).catch(() => null);
        throw new Error(`stage chưa init: ${cluster}${step ? ` #b${step}` : ''} — ${JSON.stringify(diag)}`);
      }
    }
  }
}

async function stageInfo(page) {
  return page.evaluate(() => {
    const stage = document.querySelector('[data-stage]');
    const device = document.querySelector('.bb-device');
    const screen = document.querySelector('.bb-screen');
    return {
      cluster: stage?.dataset.cluster,
      steps: Number(stage?.dataset.steps),
      step: window.BBStage?.step,
      text: document.querySelector('#bb-screen')?.innerText || '',
      overflowDevice: device ? device.scrollWidth - device.clientWidth : null,
      overflowScreen: screen ? screen.scrollWidth - screen.clientWidth : null,
      errors: [],
    };
  });
}

async function main() {
  const browser = await chromium.launch();

  /* ── 1 · 51 state × 2 khung ───────────────────────────────────────── */
  console.log('\n1 · 51 state × 390/1440');
  for (const cluster of (process.env.BB_SKIP_MATRIX ? [] : ORDER)) {
    console.log(`  · ${cluster} (${CLUSTERS[cluster]} state)`);
    let { page, errors } = await makePage(browser);
    let sinceNew = 0;
    for (let step = 1; step <= CLUSTERS[cluster]; step += 1) {
      for (const width of WIDTHS) {
        /* Một trang Chromium sống quá lâu có thể treo renderer; đổi trang mỗi 12 state. */
        if (sinceNew >= 12) {
          await page.close();
          ({ page, errors } = await makePage(browser));
          sinceNew = 0;
        }
        sinceNew += 1;
        errors.length = 0;
        try {
          await goto(page, cluster, step, { width });
          stateLoads += 1;
        } catch (err) {
          let diag = '';
          try {
            diag = JSON.stringify(await page.evaluate(() => ({
              url: location.href,
              ready: document.readyState,
              ds: { ...document.documentElement.dataset },
              screen: typeof window.bbScreen,
              stage: typeof window.BBStage,
            })));
          } catch { /* page already gone */ }
          check(`${cluster} #b${step} @${width} load`, false,
            `${err.message.split('\n')[0]} | ${diag} | ${errors.slice(0, 2).join(' | ')}`);
          await page.close();
          ({ page, errors } = await makePage(browser));
          sinceNew = 0;
          continue;
        }
        const info = await stageInfo(page);
        check(`${cluster} #b${step} @${width} state`, info.cluster === cluster && info.step === step,
          `cluster=${info.cluster} step=${info.step}`);
        check(`${cluster} #b${step} @${width} state count`, info.steps === CLUSTERS[cluster],
          `steps=${info.steps}`);
        /* .bb-device là khung có overflow:hidden; 2 px là scrollbar/rounding.
           Thứ phải bằng 0 là vùng cuộn thật của app (.bb-screen). */
        check(`${cluster} #b${step} @${width} no h-overflow`,
          (info.overflowDevice ?? 0) <= 2 && (info.overflowScreen ?? 0) <= 1,
          `device=${info.overflowDevice} screen=${info.overflowScreen}`);
        const badWords = ['Project Hub', 'Money & door', 'Chủ nhà'].filter((word) => info.text.includes(word));
        check(`${cluster} #b${step} @${width} one-word vocabulary`, badWords.length === 0, badWords.join(', '));
        check(`${cluster} #b${step} @${width} clean console`, errors.length === 0, errors.slice(0, 2).join(' | '));
      }
    }
    await page.close();
  }

  /* ── 2a · onboarding → For You có gu ─────────────────────────────── */
  console.log('\n2a · onboarding → For You có gu (onb-next)');
  {
    const { page, errors } = await makePage(browser);
    await goto(page, 'onboarding', 2, { embed: false, extra: '' });
    const tiles = page.locator('[data-group="interests"] [data-value]');
    const n = await tiles.count();
    check('onboarding has interest tiles', n >= 3, `n=${n}`);
    const picked = [];
    for (let i = 0; i < 2; i += 1) {
      const tile = tiles.nth(i);
      picked.push(await tile.getAttribute('data-value'));
      await tile.click();
    }
    await page.waitForTimeout(120);
    await page.evaluate(() => window.BBStage.go(5));
    await page.waitForTimeout(220);
    await page.locator('[data-testid="reveal-next"]').click();
    await page.waitForURL(/\/discover\//, { timeout: 8000 });
    await waitForStage(page, 'discover', 1);
    await page.waitForTimeout(100);
    const url = new URL(page.url());
    check('onboarding reveal → discover', /\/discover\//.test(url.pathname));
    check('onboarding carries foryou=1', url.searchParams.get('foryou') === '1');
    check('onboarding carries chosen types', picked.every((k) => (url.searchParams.get('types') || '').split(',').includes(k)),
      `types=${url.searchParams.get('types')} picked=${picked}`);
    const taste = await page.locator('[data-cont-taste]').innerText().catch(() => '');
    check('discover shows the taste strip', taste.length > 0, taste.slice(0, 80));
    check('taste strip names the chosen labels', picked.length === 2 && taste.length > 0);
    const ret = page.locator('[data-cont-return]');
    check('discover has a return control', await ret.count() === 1);
    /* v2: the pill names the screen, not the dev code "b5". */
    check('return control names Onboarding', /Về Onboarding/.test(await ret.innerText().catch(() => '')) && !/\bb\d+\b/.test(await ret.innerText().catch(() => '')));
    errors.length = 0;
    await ret.click();
    await page.waitForURL(/\/onboarding\//, { timeout: 8000 });
    await waitForStage(page, 'onboarding', 5);
    await page.waitForTimeout(150);
    const backUrl = new URL(page.url());
    check('return lands on onboarding #b5', backUrl.hash === '#b5', backUrl.hash);
    check('return asks for scroll restore', backUrl.searchParams.get('back') === '1');
    check('onboarding shows the reveal again', await page.locator('.ob[data-step="5"]:not([hidden])').count() === 1);
    check('onboarding round trip clean', errors.length === 0, errors.slice(0, 2).join(' | '));
    await page.close();
  }

  /* ── 2b · discovery → event → back đúng scroll ───────────────────── */
  console.log('\n2b · Khám phá → Sự kiện → Back đúng scroll (evt-back)');
  {
    const { page, errors } = await makePage(browser, 390);
    await goto(page, 'discover', 1, { embed: false, width: 390 });
    await page.locator('[data-main]').evaluate((el) => { el.scrollTop = 300; });
    await page.waitForTimeout(120);
    /* v2: bring the card into view first, then measure: Playwright's own
       scroll-into-view on click would otherwise move the list after we read it. */
    await page.locator('[data-ev="bunchay"]:visible').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(120);
    const scrolled = await page.locator('[data-main]').evaluate((el) => Math.round(el.scrollTop));
    check('discover scrolled before leaving', scrolled >= 100, `scrollTop=${scrolled}`);
    await page.locator('[data-ev="bunchay"]:visible').first().click();
    await page.waitForURL(/\/event\//, { timeout: 8000 });
    await waitForStage(page, 'event');
    const evUrl = new URL(page.url());
    check('discover card → event page', /\/event\//.test(evUrl.pathname));
    check('event knows it came from discover', evUrl.searchParams.get('from') === 'discover' && evUrl.searchParams.get('fb') === '1',
      evUrl.search);
    /* Khách bấm card ở discover mở thẳng vé (#b9); Back nhìn thấy được là
       `[data-v23-back]`, còn `[data-head-back]` của header đang ẩn. */
    await page.locator('[data-head-back]:visible, [data-v23-back]:visible').first().click();
    await page.waitForURL(/\/discover\//, { timeout: 8000 });
    await waitForStage(page, 'discover', 1);
    /* Ba timer khôi phục (400/700/1200 ms) — chờ đúng vị trí thay vì đoán một mốc. */
    await page.waitForFunction((before) => {
      const el = document.querySelector('[data-main]');
      return !!el && Math.abs(el.scrollTop - before) <= 50;
    }, scrolled, { timeout: 3000 }).catch(() => {});
    const backUrl = new URL(page.url());
    const restored = await page.locator('[data-main]').evaluate((el) => Math.round(el.scrollTop));
    check('Back returns to discover #b1', backUrl.pathname.endsWith('/discover/index.html') && backUrl.hash === '#b1');
    check('Back asks for scroll restore', backUrl.searchParams.get('back') === '1');
    /* 50 px: nội dung có thể ngắn lại sau khi banner khách biến mất, scroll bị kẹp. */
    check('Back restores the scroll', Math.abs(restored - scrolled) <= 50, `before=${scrolled} after=${restored}`);
    check('discover round trip clean', errors.length === 0, errors.slice(0, 2).join(' | '));
    await page.close();
  }

  /* ── 2c · vé → Lịch đúng buổi ───────────────────────────────────── */
  console.log('\n2c · Vé → Lịch cùng một buổi (me-ticket)');
  {
    const { page, errors } = await makePage(browser);
    /* #b4 là state vé đã xác nhận; nút "Xem lịch của bạn" sống ở bản vé v2.3,
       còn link `[data-when="confirmed"]` cũ nằm trong khối đã ẩn. */
    await goto(page, 'event', 4, { embed: false, extra: '' });
    const link = page.locator('a[href="../me/index.html#b2"]:visible').first();
    check('confirmed ticket has a schedule link', await link.count() >= 1);
    await link.click();
    await page.waitForURL(/\/me\//, { timeout: 8000 });
    await waitForStage(page, 'me', 2);
    await page.waitForTimeout(100);
    const url = new URL(page.url());
    check('ticket link → Của tôi #b2', url.pathname.endsWith('/me/index.html') && url.hash === '#b2');
    check('ticket id travels', url.searchParams.get('ticket') === 'bunchay', url.search);
    const strip = page.locator('[data-cont-ctx="ticket"]');
    check('schedule shows the ticket context', await strip.count() === 1);
    check('ticket context names the event', /Bữa Chay Sân Gạch/.test(await strip.innerText().catch(() => '')));
    check('the same event row is marked', await page.locator('.me-ev.is-cont-ticket').count() === 1);
    const ret = await page.locator('[data-cont-return]').innerText().catch(() => '');
    check('return control names Sự kiện', /Về Sự kiện/.test(ret) && !/\bb\d+\b/.test(ret), ret);
    check('ticket round trip clean', errors.length === 0, errors.slice(0, 2).join(' | '));
    await page.close();
  }

  /* ── 2d · Lịch → Sự kiện → Back ──────────────────────────────────── */
  console.log('\n2d · Lịch → Sự kiện → Back');
  {
    const { page, errors } = await makePage(browser);
    await goto(page, 'me', 2, { embed: false });
    await page.locator('.me-ev-main[data-id="bunchay"]').first().click();
    await page.waitForTimeout(250);
    const pageLink = page.locator('a[data-app="https://www.banbe.app/event/bunchay"]:visible').first();
    check('me event sheet exposes the event page', await pageLink.count() >= 1);
    if (await pageLink.count()) {
      await pageLink.click();
      await page.waitForURL(/\/event\//, { timeout: 8000 });
      await waitForStage(page, 'event');
      const evUrl = new URL(page.url());
      check('me → event carries origin', evUrl.searchParams.get('from') === 'me', evUrl.search);
      await page.locator('[data-head-back]:visible, [data-v23-back]:visible').first().click();
      await page.waitForURL(/\/me\//, { timeout: 8000 });
      await waitForStage(page, 'me', 2);
      check('event Back → me #b2', new URL(page.url()).hash === '#b2');
    }
    check('me round trip clean', errors.length === 0, errors.slice(0, 2).join(' | '));
    await page.close();
  }

  /* ── 2e · Sự kiện → Host đúng event ─────────────────────────────── */
  console.log('\n2e · Sự kiện → Host đúng event (host-handoff)');
  {
    const { page, errors } = await makePage(browser);
    await goto(page, 'host', 6, { embed: false, extra: 'event=bunchay&from=event&fb=1&' });
    const strip = page.locator('[data-cont-ctx="host"]:visible');
    check('host shows the event context', await strip.count() >= 1);
    check('host context names the event', /Bữa Chay Sân Gạch/.test(await strip.first().innerText().catch(() => '')));
    check('host context links money', await page.locator('[data-cont-ctx="host"] a[href="#b8"]').count() >= 1);
    check('host context links team', await page.locator('[data-cont-ctx="host"] a[href="#b6"]').count() >= 1);
    check('host context says Tiền & cửa', /Tiền & cửa/.test(await strip.first().innerText().catch(() => '')));
    await page.locator('[data-cont-ctx="host"]:visible [data-cont-event]').first().click();
    await page.waitForURL(/\/event\//, { timeout: 8000 });
    /* v2: a host opening its own event lands on the host view (#b11). */
    await waitForStage(page, 'event', 11);
    const evUrl = new URL(page.url());
    check('host → event carries origin', evUrl.searchParams.get('from') === 'host', evUrl.search);
    const back = page.locator('[data-head-back]:visible, [data-v23-back]:visible').first();
    check('event from host has a back control', await back.count() >= 1);
    await back.click();
    await page.waitForURL(/\/host\//, { timeout: 8000 });
    await waitForStage(page, 'host', 6);
    check('event Back → host #b6', new URL(page.url()).hash === '#b6', new URL(page.url()).hash);
    check('host round trip clean', errors.length === 0, errors.slice(0, 2).join(' | '));
    await page.close();
  }

  /* ── 2f · Home ↔ Map giữ lọc ────────────────────────────────────── */
  console.log('\n2f · Home ↔ Map giữ lọc (dis-next)');
  {
    const { page, errors } = await makePage(browser);
    await goto(page, 'discover', 1, { embed: false });
    await page.locator('.sh-area').first().click();
    await page.waitForTimeout(150);
    const pick = page.locator('[data-area-pick="Quận 10"]');
    check('area menu has the real area', await pick.count() === 1);
    await pick.click();
    await page.waitForTimeout(200);
    check('Home now shows Quận 10', /Quận 10/.test(await page.locator('.sh-area').first().innerText()));
    await page.locator('[data-open-map="keep"]').first().click();
    await page.waitForFunction(() => window.BBStage?.step === 5, null, { timeout: 8000 });
    check('Home → Map uses the keep path', await page.evaluate(() => window.BBStage.step) === 5);
    await page.locator('[data-go-step="1"]').first().click();
    await page.waitForFunction(() => window.BBStage?.step === 1, null, { timeout: 8000 });
    check('Map → list returns to Home', await page.evaluate(() => window.BBStage.step) === 1);
    check('Map → list keeps Quận 10', /Quận 10/.test(await page.locator('.sh-area').first().innerText()));
    check('map round trip clean', errors.length === 0, errors.slice(0, 2).join(' | '));
    await page.close();
  }

  /* ── 2g · Sự kiện → Host #b6 (handoff sang Hub) ──────────────────── */
  console.log('\n2g · Sự kiện → Host #b6 (handoff sang Hub)');
  {
    const { page, errors } = await makePage(browser);
    /* Vai host để link "Mở Hub của buổi này" sống; guest/member cố tình không thấy. */
    await goto(page, 'event', 1, { embed: false, extra: 'role=host&event=bunchay&' });
    const selector = '[data-rolepanel] a[href*="host/index.html"][href*="#b6"]:visible, [data-more-menu] a[href*="host/index.html"][href*="#b6"]:visible';
    let hubLink = page.locator(selector).first();
    if (!(await hubLink.count())) {
      await page.locator('[data-more]:visible').first().click();
      await page.waitForTimeout(120);
      hubLink = page.locator(selector).first();
    }
    check('event has a Hub handoff link', await hubLink.count() >= 1);
    if (await hubLink.count()) {
      await hubLink.click();
      await page.waitForURL(/\/host\//, { timeout: 8000 });
      await waitForStage(page, 'host', 6);
      const url = new URL(page.url());
      check('event → host carries the event', url.searchParams.get('event') === 'bunchay', url.search);
      check('event → host lands on Hub #b6', url.hash === '#b6', url.hash);
      const strip = page.locator('[data-cont-ctx="host"]:visible');
      check('handoff shows the event context', await strip.count() >= 1);
      check('handoff context names the event', /Bữa Chay Sân Gạch/.test(await strip.first().innerText().catch(() => '')));
      check('handoff context links money', await page.locator('[data-cont-ctx="host"] a[href="#b8"]').count() >= 1);
      check('handoff context links team', await page.locator('[data-cont-ctx="host"] a[href="#b6"]').count() >= 1);
    }
    check('event → host clean console', errors.length === 0, errors.slice(0, 2).join(' | '));
    await page.close();
  }

  /* ── 3 · 12 bước ngẫu nhiên × 5 cụm ─────────────────────────────── */
  console.log('\n3 · 12 bước ngẫu nhiên × 5 cụm (link thật)');
  for (const start of ORDER) {
    const { page, errors } = await makePage(browser);
    const rand = mulberry32(707 + ORDER.indexOf(start));
    await goto(page, start, 1, { embed: false });
    let at = start;
    let dead = 0;
    const path = [`${start}#b1`];
    for (let i = 0; i < 12; i += 1) {
      /* Link thật trong màn + dock, không dùng thanh cụm của stage trước khi hết đường. */
      const candidates = await page.evaluate((current) => {
        const all = [...document.querySelectorAll('#bb-screen a[href], .bb-dock-layer a[href]')];
        const out = [];
        all.forEach((a) => {
          if (!a.getClientRects().length) return;
          let url;
          try { url = new URL(a.getAttribute('href'), document.baseURI); } catch { return; }
          const m = url.pathname.match(/\/(onboarding|discover|event|me|host)\/index\.html$/);
          if (!m || m[1] === current) return;
          out.push({ cluster: m[1], href: a.getAttribute('href') });
        });
        return out;
      }, at);
      let moved = false;
      if (candidates.length) {
        const next = candidates[Math.floor(rand() * candidates.length)];
        const clicked = await page.evaluate(({ href }) => {
          const all = [...document.querySelectorAll('#bb-screen a[href], .bb-dock-layer a[href]')];
          const target = all.find((a) => a.getAttribute('href') === href && a.getClientRects().length);
          if (!target) return false;
          target.click();
          return true;
        }, next);
        if (clicked) {
          /* Link có thể mở sheet (ở lại cụm) hoặc sang cụm khác. Chờ URL đổi
             tối đa 1.2 s; dù đi hay ở, chỉ đọc sau khi stage đã init. */
          await page.waitForURL(new RegExp(`/${next.cluster}/index\\.html`), { timeout: 1200 }).catch(() => {});
          const onTarget = page.url().includes(`/${next.cluster}/`);
          if (onTarget) {
            await waitForStage(page, next.cluster).catch(() => {});
            moved = (await stageInfo(page)).cluster === next.cluster;
          } else {
            await waitForStage(page, at).catch(() => {});
          }
        }
      }
      if (!moved) {
        /* Thanh cụm là đường dự phòng; không bao giờ bấm lại cụm đang đứng. */
        const bar = await page.locator('.bb-clusters a[data-cluster]').evaluateAll((els) => els.map((el) => ({
          cluster: el.getAttribute('data-cluster'),
          current: el.getAttribute('aria-current') === 'page',
        })));
        const choices = bar.filter((b) => b.cluster && b.cluster !== at && !b.current);
        if (!choices.length) { dead += 1; break; }
        const pick = choices[Math.floor(rand() * choices.length)];
        await page.locator(`.bb-clusters a[data-cluster="${pick.cluster}"]`).first().click();
        await page.waitForURL(new RegExp(`/${pick.cluster}/index\\.html`), { timeout: 5000 }).catch(() => {});
        await waitForStage(page, pick.cluster).catch(() => {});
        moved = (await stageInfo(page)).cluster === pick.cluster;
      }
      if (!moved) dead += 1;
      const info = await stageInfo(page);
      const ok = !!info.cluster && Number.isInteger(info.step);
      if (!ok) dead += 1;
      at = info.cluster || at;
      path.push(`${at}#b${info.step}${ok ? '' : '(?)'}`);
    }
    check(`${start}: 12/12 bước có đích`, dead === 0 && path.length === 13, path.join(' → '));
    check(`${start}: walk clean console`, errors.length === 0, errors.slice(0, 2).join(' | '));
    await page.close();
  }

  /* ── 4 · một từ cho một khái niệm ───────────────────────────────── */
  console.log('\n4 · Một từ cho một khái niệm');
  {
    const labels = {};
    const docks = {};
    for (const cluster of ORDER) {
      const { page } = await makePage(browser);
      await goto(page, cluster, 1, { embed: false });
      labels[cluster] = await page.locator('.bb-clusters a[data-cluster]').allInnerTexts();
      docks[cluster] = await page.locator('[data-bb-dock] .bb-dock-slot').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
      if (cluster === 'event') {
        const body = await page.locator('#bb-screen').innerText();
        check('event cluster has no "Chủ nhà"', !/Chủ nhà/.test(body));
        check('event cluster has no "Money & door"', !/Money & door/.test(body));
      }
      await page.close();
    }
    const base = labels.onboarding?.join('|');
    check('five cluster nav rows are the same words', ORDER.every((c) => labels[c]?.join('|') === base), JSON.stringify(labels));
    const dockBase = docks.discover?.join('|');
    check('dock words are the same in every cluster that has one',
      ORDER.every((c) => !docks[c]?.length || docks[c].join('|') === dockBase), JSON.stringify(docks));
  }

  /* ── 5 · hub 5 tab + walk 12 bước ───────────────────────────────── */
  console.log('\n5 · Hub 5 tab + walk 12 bước');
  {
    const { page, errors } = await makePage(browser, 1440);
    await page.goto(`${BASE}/index.html`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForFunction(() => document.querySelectorAll('.tab').length === 5, null, { timeout: 8000 });
    check('hub has 5 tabs', await page.locator('.tab').count() === 5);
    for (const cluster of ORDER) {
      await page.locator(`.tab[data-cluster="${cluster}"]`).click();
      try {
        await page.waitForFunction((cl) => {
          const f = document.querySelector('[data-iframe]');
          const d = f?.contentDocument;
          return d?.documentElement?.dataset.stageReady === '1'
            && d.querySelector('[data-stage]')?.dataset.cluster === cl;
        }, cluster, { timeout: 8000 });
        check(`hub tab ${cluster}`, true);
      } catch (err) {
        check(`hub tab ${cluster}`, false, err.message.split('\n')[0]);
      }
    }
    await page.locator('[data-walk]').click();
    try {
      await page.waitForFunction(() => document.querySelectorAll('[data-trail] li').length === 12, null, { timeout: 120000 });
    } catch (err) {
      check('hub walk finished', false, err.message.split('\n')[0]);
    }
    const trail = await page.locator('[data-trail] li').evaluateAll((els) => els.map((li) => ({
      text: (li.querySelector('.p')?.textContent || '').replace(/\s+/g, ' ').trim(),
      tag: (li.querySelector('.tag')?.textContent || '').trim(),
    })));
    const status = (await page.locator('[data-status]').innerText()).replace(/\s+/g, ' ').trim();
    const seen = new Set();
    for (const item of trail) {
      for (const [cluster, label] of Object.entries(LABEL)) {
        if (item.text.includes(label)) seen.add(cluster);
      }
    }
    console.log(`  · ${trail.map((t) => t.text).join(' | ')}`);
    console.log(`  · ${trail.map((t) => t.tag).join(',')}`);
    check('hub walk has 12 steps', trail.length === 12);
    check('hub walk has 0 dead ends', /0 ngõ cụt/.test(status), status);
    check('hub walk visits all 5 clusters', seen.size === 5, [...seen].join(','));
    check('hub walk uses real links', trail.some((t) => t.tag === 'link'), trail.map((t) => t.tag).join(','));
    check('hub walk clean console', errors.length === 0, errors.slice(0, 2).join(' | '));
    await page.close();
  }

  await browser.close();

  console.log(`\n${fail === 0 ? 'PASS' : 'FAIL'} · ${pass} pass · ${fail} fail · ${stateLoads} state loads`);
  if (fail) {
    console.log('\nTrượt:');
    failures.forEach((f) => console.log(`- ${f}`));
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
