// Verify Discover after Bước 2 — the app's one band and one content grammar:
//   · one paper band at every step: wordmark · area · search · map · avatar
//   · no rail (old nav, week strip, type list), no week ribbon in the DOM
//   · Browse has exactly one content row: title + scope + one type-chip row
//   · ≥1194 panel only on Home and only the selected event (no index cards)
//   · feed cards: photo on top, date stub, time/price; lead stays editorial
//   · the shared dock is the only navigation; Home is current on all steps
//   · zero production href / data-app / target=_blank; no horizontal overflow
//
//   node docs/prototypes/day-02-shell/discover/check-shell.mjs \
//     --url http://127.0.0.1:4192 --shots docs/prototypes/day-02-shell/frames/shell-v2
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? String(args[i + 1] || '') : fallback;
};
const ROOT = arg('url', 'http://127.0.0.1:4191').replace(/\/+$/, '');
const BASE = `${ROOT}/day-02-shell/discover/index.html`;
const SHOTS = arg('shots', '');
const SIZES = { '390': [390, 844], '834': [834, 1194], '1194': [1194, 834], '1440': [1440, 900] };
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch();
let failures = 0;
const check = (name, pass, detail = '') => {
  if (!pass) failures += 1;
  console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};
const wait = (page, ms = 220) => page.waitForTimeout(ms);
const stepNow = (page) => page.evaluate(() => Number(document.querySelector('.sh-app')?.dataset.step || 0));

async function open(size, step = 1) {
  const [w, h] = SIZES[size];
  const context = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${BASE}?embed=1&capture=1&step=${step}#b${step}`, { waitUntil: 'load', timeout: 30000 });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10000 });
  await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
  await wait(page, 260);
  return { page, context, errors };
}

const metrics = (page) => page.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const qa = (s) => [...document.querySelectorAll(s)];
  const box = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, top: b.top, bottom: b.bottom, left: b.left, right: b.right }; };
  const band = q('.sh-top');
  const dock = q('[data-bb-dock]');
  const panel = q('[data-panel]');
  const main = q('[data-main]');
  const view = q('.view-home, .view-browse, .view-search, .view-map');
  const card = q('.view-home .feed-list .row-card');
  const photo = card?.querySelector('.row-photo');
  const title = card?.querySelector('.row-title');
  const browse = q('.view-browse .browse-head');
  const sheet = q('.map-sheet');
  const pins = qa('.pin').map((p) => ({ muted: p.dataset.muted === 'true', n: Number(p.querySelector('b')?.textContent) || 0 }));
  // Every chip-shaped element that is rendered on this screen: type chips,
  // recent searches and the map scope chip. The chip contract is 44 px even
  // when a chip is a status label rather than a control.
  const chipControls = qa('.chip, .recent, .map-chip');
  const typeChips = qa('.chip');
  const feedCards = qa('.view-home .feed-list .row-card').map((el) => box(el));
  const panelBox = panel && !panel.hidden ? box(panel) : null;
  const mainBox = box(main);
  const widths = feedCards.map((c) => c.w);
  const tops = [...new Set(feedCards.map((c) => Math.round(c.top)))];
  const panelOverCards = panelBox ? feedCards.filter((c) => (
    Math.min(c.right, panelBox.right) - Math.max(c.left, panelBox.left) > 0.5
    && Math.min(c.bottom, panelBox.bottom) - Math.max(c.top, panelBox.top) > 0.5
  )).length : 0;
  return {
    step: Number(q('.sh-app')?.dataset.step),
    bandCount: qa('.sh-top').length,
    bandH: Math.round(box(band)?.h || 0),
    bandProbe: band?.dataset.shellProbe || '',
    bandChildren: band ? band.children.length : 0,
    bandArea: band?.querySelector('.sh-area')?.textContent.replace(/\s+/g, ' ').trim() || '',
    bandAreaDisplay: band ? getComputedStyle(band.querySelector('.sh-area')).display : '',
    bandActions: qa('.sh-top .sh-actions > *').length,
    bandInputs: qa('.sh-top input').length,
    bandSearch: !!q('.sh-top [data-search-open]'),
    bandMap: !!q('.sh-top [data-go-step="4"]'),
    avatarHref: q('.sh-top .sh-avatar')?.getAttribute('href') || '',
    railCount: qa('[data-rail], .sh-rail, .rail-week, .rail-types, .rail-foot, .sh-nav').length,
    weekCount: qa('.week, .week-note, .rail-week').length,
    dockCount: qa('[data-bb-dock]').length,
    dockDisplay: dock ? getComputedStyle(dock).display : 'none',
    dockCurrent: qa('[data-bb-dock] [aria-current="page"]').map((a) => a.textContent.replace(/\s+/g, ' ').trim()),
    panelDisplay: panel ? getComputedStyle(panel).display : 'none',
    panelHidden: panel?.hidden,
    panelW: Math.round(box(panel)?.w || 0),
    panelCards: qa('[data-panel] .pcard').length,
    panelTypes: qa('[data-panel] [data-type], [data-panel] [data-area]').length,
    panelDetail: qa('[data-panel] [data-panel-detail]').length,
    panelText: panel?.textContent.replace(/\s+/g, ' ').trim() || '',
    mainW: Math.round(box(main)?.w || 0),
    frameCols: getComputedStyle(q('.sh-frame')).gridTemplateColumns,
    browseHead: qa('.view-browse .browse-head').length,
    browseTitle: q('.view-browse .browse-head .page-title')?.textContent.trim() || '',
    browseScope: q('.view-browse .browse-scope')?.textContent.replace(/\s+/g, ' ').trim() || '',
    browseChips: qa('.view-browse .browse-head .chips').length,
    browseAreaChips: qa('.view-browse [data-area]').length,
    browseToolbar: qa('.view-browse .toolbar, .view-browse .page-head').length,
    searchInputs: qa('[data-search-input]').length,
    searchResults: qa('.view-search [data-search-results] .row').length,
    searchSummary: q('.search-summary')?.textContent.replace(/\s+/g, ' ').trim() || '',
    searchFieldInBand: qa('.sh-top [data-search-input]').length,
    card: box(card),
    photo: box(photo),
    photoInset: card && photo ? { left: photo.getBoundingClientRect().left - card.getBoundingClientRect().left, right: card.getBoundingClientRect().right - photo.getBoundingClientRect().right } : null,
    title: box(title),
    cardStub: card?.querySelector('.row-stub')?.textContent.replace(/\s+/g, ' ').trim() || '',
    cardMeta: card?.querySelector('.row-meta')?.textContent.replace(/\s+/g, ' ').trim() || '',
    cardPrice: card?.querySelector('.row-price')?.textContent.trim() || '',
    cardTitle: card?.querySelector('.row-title')?.textContent.trim() || '',
    lead: box(q('.view-home .lead')),
    overflow: q('#bb-screen').scrollWidth - q('#bb-screen').clientWidth,
    mainOverflow: main.scrollWidth - main.clientWidth,
    broken: qa('img').filter((i) => i.complete && i.naturalWidth === 0).length,
    prod: qa('a[href*="banbe.app"], [data-app], a[target="_blank"]').map((a) => a.getAttribute('href') || a.outerHTML.slice(0, 80)),
    links: qa('a[href]').map((a) => ({ href: a.getAttribute('href'), abs: a.href })).filter((x) => !x.href.startsWith('#')),
    feedCount: feedCards.length,
    cardWidthSpread: widths.length ? Math.max(...widths) - Math.min(...widths) : 0,
    cardRowCount: tops.length,
    panelOverCards,
    columnsClear: !panelBox || mainBox.right <= panelBox.left + 0.5,
    touch: {
      band: qa('.sh-top button, .sh-top a').map((el) => ({ w: Math.round(box(el)?.w || 0), h: Math.round(box(el)?.h || 0) })),
      chips: chipControls.map((el) => ({ w: Math.round(box(el)?.w || 0), h: Math.round(box(el)?.h || 0) })),
    },
    chipCount: chipControls.length,
    typeChipCount: typeChips.length,
    map: q('.view-map [data-map-stage]') ? {
      fills: Math.abs(box(main).w - box(q('.view-map [data-map-stage]')).w) <= 1 && Math.abs(box(main).h - box(q('.view-map [data-map-stage]')).h) <= 1,
      pins: pins.filter((p) => !p.muted).length,
      bubbles: pins.filter((p) => !p.muted).reduce((n, p) => n + p.n, 0),
      rows: qa('.sheet-rows .row').length,
      parity: sheet?.querySelector('.sheet-parity')?.textContent.replace(/\s+/g, ' ').trim() || '',
      underSheet: qa('.pin').filter((p) => {
        const b = p.getBoundingClientRect();
        const sb = sheet?.getBoundingClientRect();
        if (!sb) return false;
        return Math.min(b.right, sb.right) - Math.max(b.left, sb.left) > 0 && Math.min(b.bottom, sb.bottom) - Math.max(b.top, sb.top) > 0;
      }).length,
    } : null,
  };
});

try {
  for (const size of Object.keys(SIZES)) {
    const { page, context, errors } = await open(size, 1);
    await page.evaluate(() => { document.querySelector('[data-top]').dataset.shellProbe = 'same'; });
    const heights = [];
    const mainAreas = [];
    const panelAreas = [];
    for (const step of [1, 2, 3, 4]) {
      if (step > 1) {
        await page.evaluate((s) => window.BBStage.go(s), step);
        await wait(page, 280);
      }
      const m = await metrics(page);
      const tag = `${size} b${step}`;
      heights.push(m.bandH);
      mainAreas.push(m.mainW);
      panelAreas.push(m.panelDisplay);
      check(`${tag}: one shared band, three actions`, m.bandCount === 1 && m.bandChildren === 3 && m.bandActions === 3, `${m.bandCount}/${m.bandChildren}/${m.bandActions}`);
      check(`${tag}: band = wordmark + area + search + map + avatar, no field`, m.bandArea === 'Sài Gòn' && m.bandAreaDisplay !== 'none' && m.bandSearch && m.bandMap && m.avatarHref === '../me/index.html#b4' && m.bandInputs === 0, JSON.stringify({ area: m.bandArea, display: m.bandAreaDisplay, search: m.bandSearch, map: m.bandMap, avatar: m.avatarHref, inputs: m.bandInputs }));
      check(`${tag}: no rail in the DOM`, m.railCount === 0, `${m.railCount}`);
      check(`${tag}: no week ribbon in the DOM`, m.weekCount === 0, `${m.weekCount}`);
      check(`${tag}: one dock, Home current`, m.dockCount === 1 && m.dockDisplay !== 'none' && m.dockCurrent.length === 1 && m.dockCurrent[0].includes('Home'), JSON.stringify(m.dockCurrent));
      check(`${tag}: no production links / data-app / target blank`, m.prod.length === 0, m.prod.slice(0, 2).join(' | '));
      check(`${tag}: no horizontal overflow, no broken image`, m.overflow === 0 && m.mainOverflow === 0 && m.broken === 0, `${m.overflow}/${m.mainOverflow}/${m.broken}`);
      check(`${tag}: band controls meet 44 px`, m.touch.band.every((b) => b.w >= 44 && b.h >= 44), JSON.stringify(m.touch.band));
      const expectedChips = step === 1 || step === 2 ? 6 : step === 3 ? 3 : 1;
      check(`${tag}: every chip on this screen meets 44 px`, m.chipCount === expectedChips && m.touch.chips.every((b) => b.h >= 44), JSON.stringify({ expected: expectedChips, measured: m.chipCount, first: m.touch.chips.slice(0, 2) }));
      if (step === 3 || step === 4) check(`${tag}: type chips stay on Home and Browse`, m.typeChipCount === 0, `${m.typeChipCount}`);
      check(`${tag}: one detail panel only on Home ≥1194`, m.panelDisplay === (step === 1 && (size === '1194' || size === '1440') ? 'flex' : 'none'), `${m.panelDisplay}/${m.panelHidden}/${m.panelW}`);
      if (m.panelDisplay !== 'none') {
        check(`${tag}: panel is the selected detail only`, m.panelDetail === 1 && m.panelCards === 0 && m.panelTypes === 0 && !/Chỉ mục|Theo loại|Danh mục|\bLoại\b/i.test(m.panelText), JSON.stringify({ detail: m.panelDetail, cards: m.panelCards, types: m.panelTypes, text: m.panelText.slice(0, 90) }));
        check(`${tag}: detail column has its declared width`, m.panelW === (size === '1440' ? 336 : 310), `${m.panelW}`);
        check(`${tag}: detail column clears the feed`, m.columnsClear && m.panelOverCards === 0, JSON.stringify({ clear: m.columnsClear, over: m.panelOverCards }));
      }
      if (step === 2) {
        check(`${tag}: exactly one Browse content row`, m.browseHead === 1 && m.browseTitle && m.browseScope && m.browseChips === 1, JSON.stringify({ head: m.browseHead, title: m.browseTitle, scope: m.browseScope, chips: m.browseChips }));
        check(`${tag}: Browse has no second area-chip row / toolbar`, m.browseAreaChips === 0 && m.browseToolbar === 0, `${m.browseAreaChips}/${m.browseToolbar}`);
      }
      if (step === 3) {
        check(`${tag}: Search field lives in the Search screen only`, m.searchFieldInBand === 0 && m.searchInputs === 1, `${m.searchFieldInBand}/${m.searchInputs}`);
      }
      if (step !== 3) check(`${tag}: no search input outside Search`, m.searchInputs === 0, `${m.searchInputs}`);
      if (step === 1) {
        // CSS box model: .row-card is border-box with a 1px border on each side;
        // .row-photo is width:100% of the content box. So the photo must be
        // exactly card.w - 2 and sit 1px inside each edge. The 0.5 allowance
        // is subpixel rounding, not a 2px layout tolerance.
        const photoBox = m.card && m.photo
          && Math.abs(m.photo.w - (m.card.w - 2)) <= 0.5
          && m.photoInset && Math.abs(m.photoInset.left - 1) <= 0.5 && Math.abs(m.photoInset.right - 1) <= 0.5;
        check(`${tag}: first feed card is photo-on-top with date stub`, !!m.card && !!m.photo && !!m.title && m.photo.top <= m.title.top && !!m.cardStub && !!m.cardPrice && !!photoBox, JSON.stringify({ card: m.card, photo: m.photo, inset: m.photoInset, title: m.title, stub: m.cardStub, price: m.cardPrice }));
        check(`${tag}: feed cards keep one width and one row grid`, m.cardWidthSpread <= 0.5 && m.cardRowCount === Math.ceil(m.feedCount / (size === '390' ? 1 : 2)), JSON.stringify({ count: m.feedCount, spread: m.cardWidthSpread, rows: m.cardRowCount }));
        check(`${tag}: lead card is present and wider than a row card`, !!m.lead && m.lead.w === m.mainW - (size === '390' ? 36 : size === '834' ? 48 : size === '1194' ? 56 : 64), JSON.stringify({ lead: m.lead, main: m.mainW }));
      }
      if (step === 4) {
        check(`${tag}: map fills the main area`, m.map?.fills === true, JSON.stringify(m.map));
        check(`${tag}: 5 pins, 7 rows, bubbles = rows`, m.map?.pins === 5 && m.map?.rows === 7 && m.map?.bubbles === 7 && m.map?.parity === '5 điểm · 7 dòng', JSON.stringify(m.map));
        check(`${tag}: no pin under the sheet`, m.map?.underSheet === 0, `${m.map?.underSheet}`);
      }
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/discover-${step}-${size}.png` });
    }
    check(`${size}: the band is one node across four steps`, await page.evaluate(() => document.querySelector('[data-top]').dataset.shellProbe === 'same'));
    check(`${size}: band height does not change between steps`, new Set(heights).size === 1, heights.join('/'));
    check(`${size}: no console errors across four steps`, errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  }

  /* Band shortcuts + Home → Browse → Search → Map, at the phone width. */
  {
    const { page, context, errors } = await open('390', 1);
    await page.click('.view-home .chip[data-type="music"]');
    await wait(page, 300);
    const typed = await page.evaluate(() => ({
      step: Number(document.querySelector('.sh-app').dataset.step),
      title: document.querySelector('.view-browse .page-title')?.textContent.trim(),
      pressed: document.querySelector('.view-browse .chip[data-type="music"]')?.getAttribute('aria-pressed'),
      rows: document.querySelectorAll('.view-browse .feed-list .row-card').length,
    }));
    check('390: Home type chip opens Browse with that type', typed.step === 2 && typed.title === 'Nhạc' && typed.pressed === 'true' && typed.rows === 2, JSON.stringify(typed));
    await page.click('.view-browse .chip[data-type="all"]');
    await wait(page, 240);
    check('390: Browse “Tất cả” widens in place', (await page.evaluate(() => document.querySelectorAll('.view-browse .feed-list .row-card').length)) === 7);
    await page.click('.sh-top [data-search-open]');
    await wait(page, 300);
    const focused = await page.evaluate(() => ({ step: Number(document.querySelector('.sh-app').dataset.step), tag: document.activeElement?.tagName, attr: document.activeElement?.hasAttribute('data-search-input') }));
    check('390: band search icon opens Search and focuses the field', focused.step === 3 && focused.attr === true, JSON.stringify(focused));
    await page.fill('[data-search-input]', 'nhạc');
    await wait(page, 280);
    const searched = await page.evaluate(() => ({
      value: document.querySelector('[data-search-input]').value,
      rows: document.querySelectorAll('[data-search-results] .row').length,
      summary: document.querySelector('.search-summary')?.textContent.replace(/\s+/g, ' ').trim(),
      focus: document.activeElement?.hasAttribute('data-search-input'),
    }));
    check('390: typing “nhạc” keeps the field and finds 2 rows', searched.value === 'nhạc' && searched.rows === 2 && /2/.test(searched.summary || '') && searched.focus === true, JSON.stringify(searched));
    await page.click('.search-clear');
    await wait(page, 220);
    await page.click('.sh-top [data-go-step="4"]');
    await wait(page, 360);
    const mapped = await page.evaluate(() => ({
      step: Number(document.querySelector('.sh-app').dataset.step),
      pins: document.querySelectorAll('.pin[data-muted="false"]').length,
      rows: document.querySelectorAll('.sheet-rows .row').length,
      panel: getComputedStyle(document.querySelector('[data-panel]')).display,
    }));
    check('390: band map icon opens Map, no panel, full set', mapped.step === 4 && mapped.pins === 5 && mapped.rows === 7 && mapped.panel === 'none', JSON.stringify(mapped));
    await page.evaluate(() => window.BBStage.go(1));
    await wait(page, 260);
    await page.click('.view-home .lead');
    await wait(page, 280);
    const sheet = await page.evaluate(() => ({
      open: !document.querySelector('[data-layer]').hidden,
      links: [...document.querySelectorAll('.ev-card a[href]')].map((a) => a.getAttribute('href')),
      cta: document.querySelector('.ev-actions .btn-ink')?.getAttribute('href'),
    }));
    check('390: event sheet CTA is the prototype Event cluster, no production', sheet.open && sheet.cta === '../event/index.html' && sheet.links.every((h) => !/banbe\.app|^https?:/i.test(h)), JSON.stringify(sheet));
    check('390: no console errors on the walk', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  }

  /* The owner's wide-screen duplicate: selecting a row changes the only detail. */
  for (const size of ['1194', '1440']) {
    const { page, context, errors } = await open(size, 1);
    const first = await page.evaluate(() => ({
      title: document.querySelector('[data-panel-detail] .pdetail-title')?.textContent.trim(),
      lead: document.querySelector('.lead .lead-title')?.textContent.trim(),
      selected: document.querySelector('.lead')?.dataset.selected,
    }));
    const row = page.locator('.view-home .feed-list .row-card').first();
    const rowTitle = (await row.locator('.row-title').textContent()).trim();
    await row.click();
    await wait(page, 300);
    const after = await page.evaluate(() => ({
      title: document.querySelector('[data-panel-detail] .pdetail-title')?.textContent.trim(),
      selected: document.querySelector('.view-home .feed-list .row-card[data-selected="true"] .row-title')?.textContent.trim(),
      sheet: document.querySelector('[data-layer]').hidden,
      cards: document.querySelectorAll('[data-panel] .pcard').length,
    }));
    check(`${size}: Home starts with the lead detail`, first.title === first.lead && first.selected === 'true', JSON.stringify(first));
    check(`${size}: a card updates the one detail, no modal or index card`, after.title === rowTitle && after.selected === rowTitle && after.sheet === true && after.cards === 0, JSON.stringify({ rowTitle, after }));
    check(`${size}: no console errors on the detail walk`, errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  }

  /* Every href in the four views is local; the stage cluster links are local too. */
  {
    const { page, context } = await open('1440', 1);
    const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href]')]
      .map((a) => ({ href: a.getAttribute('href'), abs: a.href }))
      .filter((x) => !x.href.startsWith('#')));
    const origin = new URL(BASE).origin;
    check('all anchors are same-origin (no production)', hrefs.every((x) => x.abs.startsWith(origin)), hrefs.filter((x) => !x.abs.startsWith(origin)).map((x) => x.href).join(' | '));
    await context.close();
  }
} finally {
  await browser.close();
}

console.log(failures ? `${failures} shell check(s) failed` : 'shell ok');
process.exit(failures ? 1 : 0);
