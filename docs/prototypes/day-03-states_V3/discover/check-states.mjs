/* Khám phá V3 · kiểm 7 trạng thái ở 375 / 390 / 834 / 1440, ?embed=1, tải mới từng trạng thái.
   Chạy: node docs/prototypes/day-03-states_V3/discover/check-states.mjs
   Cần một server tĩnh phục vụ docs/prototypes (mặc định 4396). */
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:4396/day-03-states_V3/discover/index.html';
const SIZES = [[375, 812], [390, 844], [834, 1194], [1440, 900]];
const results = [];
let failures = 0;
function check(name, ok, detail = '') {
  results.push({ name, ok });
  if (!ok) { failures += 1; console.log('FAIL', name, detail); }
}
const ctxOpts = (w, h) => ({ viewport: { width: w, height: h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
async function open(browser, w, h, hash, errors, failed) {
  const ctx = await browser.newContext(ctxOpts(w, h));
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(`page: ${e.message}`));
  page.on('requestfailed', (r) => failed.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${BASE}?embed=1${hash}`, { waitUntil: 'load' });
  await page.waitForTimeout(450);
  return { ctx, page };
}

const browser = await chromium.launch();
const under44 = new Set();
for (const [w, h] of SIZES) {
  for (let step = 1; step <= 7; step += 1) {
    const errors = [];
    const failed = [];
    const { ctx, page } = await open(browser, w, h, `#b${step}`, errors, failed);
    const s = await page.evaluate(() => {
      const q = (sel) => document.querySelector(sel);
      const main = q('.sh-main');
      const screen = q('.bb-screen');
      const visible = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
      const small = [];
      const walker = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (!n.textContent.trim() || !n.parentElement || !visible(n.parentElement)) continue;
        if (n.parentElement.closest('.sr-only')) continue;
        const fs = parseFloat(getComputedStyle(n.parentElement).fontSize);
        if (fs < 11) small.push(`${fs}:${n.textContent.trim().slice(0, 20)}`);
      }
      const taps = [...main.querySelectorAll('button, a[href], [role="link"]')]
        .filter((e) => visible(e) && !e.closest('[data-pager]') || (e.matches('.pcard') && visible(e)))
        .filter((e) => !e.matches('.pcard'))
        .map((e) => { const r = e.getBoundingClientRect(); return { cls: e.className || e.tagName, w: Math.round(r.width), h: Math.round(r.height) }; })
        .filter((t) => Math.min(t.w, t.h) < 44);
      const topTaps = [...document.querySelectorAll('.sh-top button, .sh-top a')].filter(visible).map((e) => { const r = e.getBoundingClientRect(); return { cls: e.className, w: Math.round(r.width), h: Math.round(r.height) }; }).filter((t) => Math.min(t.w, t.h) < 44);
      const imgs = [...document.querySelectorAll('img')].filter(visible);
      return {
        step: q('.sh-app')?.dataset.step,
        overflow: main.scrollWidth > main.clientWidth + 1 || document.documentElement.scrollWidth > document.documentElement.clientWidth,
        brokenImgs: imgs.filter((i) => !i.complete || i.naturalWidth === 0).length,
        small,
        taps,
        topTaps,
        primaries: [...main.querySelectorAll('.btn-ink')].filter(visible).length,
        gear: q('.sh-gear')?.getAttribute('href'),
        gearLabel: q('.sh-gear')?.getAttribute('aria-label'),
        gearSize: (() => { const r = q('.sh-gear')?.getBoundingClientRect(); return r ? [Math.round(r.width), Math.round(r.height)] : null; })(),
        topOverflow: (() => { const t = q('.sh-top'); return t.scrollWidth > t.clientWidth + 1; })(),
        text: main.innerText,
        pcards: document.querySelectorAll('.pcard').length,
        rows: document.querySelectorAll('.rrow').length,
        pins: document.querySelectorAll('.pin').length,
        tabs: [...document.querySelectorAll('.tab[role="tab"]')].map((c) => c.textContent.trim()),
        searchCircle: !!q('.sh-top .sh-search'),
        brand: !!q('.sh-top .sh-brand img'),
        guestNote: !!q('.guestnote'),
        band: !!q('.band'),
        live: !!q('.liveline') || /Trực tiếp/.test(document.body.innerText),
        badges: document.querySelectorAll('.pcard .pc-badge svg[aria-hidden="true"]').length,
        bandBg: !!q('.band-bg'),
        dock: getComputedStyle(q('.bb-dock-layer')).display,
        dockSlots: document.querySelectorAll('.bb-dock-slot').length,
      };
    });
    const tag = `${w}·b${step}`;
    check(`${tag} không lỗi console`, errors.length === 0, errors.join(' | '));
    check(`${tag} không request lỗi`, failed.length === 0, failed.join(' | '));
    check(`${tag} đúng bước`, s.step === String(step), s.step);
    check(`${tag} không tràn ngang`, !s.overflow);
    check(`${tag} không ảnh hỏng`, s.brokenImgs === 0, s.brokenImgs);
    check(`${tag} không chữ < 11px`, s.small.length === 0, s.small.join(' | '));
    check(`${tag} header không tràn`, !s.topOverflow);
    check(`${tag} ≤ 1 nút chính`, s.primaries <= 1, s.primaries);
    check(`${tag} dock 5 mục`, s.dock !== 'none' && s.dockSlots === 5, `${s.dock} · ${s.dockSlots}`);
    s.taps.forEach((t) => under44.add(`${t.cls} ${t.w}x${t.h}`));
    s.topTaps.forEach((t) => under44.add(`header ${t.cls} ${t.w}x${t.h}`));
    check(`${tag} vùng chạm trong nội dung ≥ 40px`, s.taps.every((t) => Math.min(t.w, t.h) >= 40), JSON.stringify(s.taps.filter((t) => Math.min(t.w, t.h) < 40)));
    if (step !== 5 || w >= 0) {
      check(`${tag} gear 40px, Cài đặt, me#b7`, step === 5 || (s.gearLabel === 'Cài đặt' && /me\/index\.html(\?embed=1)?#b7$/.test(s.gear) && s.gearSize[0] === 40 && s.gearSize[1] === 40), `${s.gearLabel} ${s.gear} ${s.gearSize}`);
    }
    if (step === 1) {
      check(`${tag} tab khách = Tối nay · Cuối tuần · Tất cả, mở ở Tất cả`, s.tabs.join('|') === 'Tối nay|Cuối tuần|Tất cả', s.tabs.join('|'));
      check(`${tag} thẻ khách + dải giấy (không đen, không ảnh mờ) + thẻ có icon loại + không có Trực tiếp + câu cuối`, s.guestNote && s.band && !s.bandBg && !s.live && s.badges === s.pcards && s.pcards > 0 && s.text.includes('Đăng nhập') && s.text.includes('chọn một buổi, gặp vài người'));
      check(`${tag} header: logo, chưa có nút tìm khi thanh lớn còn thấy`, s.brand && !s.searchCircle);
      check(`${tag} pager 5 card (3 hiện ở 1440)`, s.pcards === 5, s.pcards);
      check(`${tag} có hết chỗ + đã huỷ`, s.text.includes('Hết chỗ') && s.text.includes('Đã huỷ'));
      check(`${tag} có thẻ Xem trên bản đồ`, s.text.includes('Xem trên bản đồ') && s.text.includes('cùng kết quả'));
    }
    if (step === 2) {
      check(`${tag} line art Tối nay`, (await page.locator('.empty-art svg').count()) === 1);
      check(`${tag} empty Tối nay`, s.text.includes('Tối nay chưa có buổi nào ở Thảo Điền.'));
      check(`${tag} Gần nhất là hàng gọn`, s.rows >= 3 && s.text.includes('Gần nhất'), s.rows);
      check(`${tag} 1 nút chính`, s.primaries === 1, s.primaries);
    }
    if (step === 3) {
      check(`${tag} line art duyệt`, (await page.locator('.empty-art svg').count()) === 1);
      check(`${tag} 0 buổi Gò Vấp`, s.text.includes('Gò Vấp chưa có buổi nào trong tuần này.'));
      check(`${tag} có đã lưu`, s.text.includes('Đã lưu 2 buổi'));
      check(`${tag} Gần nhất là hàng gọn`, s.rows >= 3, s.rows);
    }
    if (step === 4) {
      check(`${tag} line art tìm 0`, (await page.locator('.empty-art svg').count()) === 1);
      check(`${tag} 0 kết quả jazz`, s.text.includes('Không có buổi nào cho “jazz”.'));
    }
    if (step === 5) {
      check(`${tag} 0 pin`, s.pins === 0, s.pins);
      check(`${tag} copy 0 pin`, s.text.includes('Không có buổi nào ở Gò Vấp.'));
      check(`${tag} không có Search here`, !/search here/i.test(s.text));
    }
    if (step === 6) {
      check(`${tag} tab thành viên = Dành cho bạn đầu tiên`, s.tabs[0] === 'Dành cho bạn', s.tabs.join('|'));
      check(`${tag} member đã lưu`, s.text.includes('Đã lưu 2 buổi'));
      check(`${tag} 2 buổi đã lưu trong danh sách`, (await page.locator('.rrow [data-save][aria-pressed="true"]').count()) === 2);
      check(`${tag} thành viên không có thẻ khách`, !s.guestNote);
    }
    if (step === 7) {
      check(`${tag} host strip Nhà Chung`, s.text.includes('Nhà Chung'));
      check(`${tag} 7 hàng Bạn tổ chức`, (await page.locator('.rrow .rr-meta', { hasText: 'Bạn tổ chức' }).count()) === 7);
      check(`${tag} link host`, (await page.locator('a[data-cross-cluster="host"]').count()) >= 1);
    }
    if (step === 1) {
      /* layout per width */
      const lay = await page.evaluate(() => {
        const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const body = document.querySelector('.hm-body');
        const cs = getComputedStyle(body);
        const bodyW = Math.round(body.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
        const band = document.querySelector('.band').getBoundingClientRect();
        const main = document.querySelector('.sh-main').getBoundingClientRect();
        const cards = [...document.querySelectorAll('.pcard')].filter(vis);
        const rows = [...document.querySelectorAll('.feed-list .rrow')];
        const lefts = new Set(rows.slice(0, 4).map((r) => Math.round(r.getBoundingClientRect().left)));
        const strip = document.querySelector('.tstrip').getBoundingClientRect();
        return { viewW: bodyW, bandFull: Math.round(band.width) === Math.round(main.width), visibleCards: cards.length, cols: lefts.size, stripH: Math.round(strip.height), trackOverflow: (() => { const t = document.querySelector('.pager-track'); return t.scrollWidth > t.clientWidth + 1; })() };
      });
      if (w >= 1100) {
        check(`${tag} dưới pager có hàng Xem tất cả`, (await page.locator('.pager-more:visible [data-see-all]').count()) === 1);
        check(`${tag} pager 3 card tĩnh`, lay.visibleCards === 3 && !lay.trackOverflow, JSON.stringify(lay));
        check(`${tag} danh sách 2 cột`, lay.cols === 2, JSON.stringify(lay));
      } else {
        check(`${tag} pager vuốt ngang`, lay.trackOverflow, JSON.stringify(lay));
        check(`${tag} danh sách 1 cột`, lay.cols === 1, JSON.stringify(lay));
        check(`${tag} dải loại cao 72`, lay.stripH === 72, lay.stripH);
        if (w >= 700) check(`${tag} cột 680`, lay.viewW === 680, lay.viewW);
      }
      check(`${tag} dải tối full bề ngang`, lay.bandFull, JSON.stringify(lay));
      if (w >= 1100) check(`${tag} cột 1200`, lay.viewW === 1200, lay.viewW);
    }
    await ctx.close();
  }
}

/* ── luồng ở 390 ─────────────────────────────────────────────────── */
{
  const errors = [];
  let { ctx, page } = await open(browser, 390, 844, '#b1', errors, []);
  /* pager: vuốt → chấm trang đổi */
  const dot = () => page.evaluate(() => [...document.querySelectorAll('[data-pager-dots] span')].findIndex((d) => d.hasAttribute('aria-current')));
  check('pager: chấm đầu sáng', (await dot()) === 0);
  await page.evaluate(() => { const t = document.querySelector('[data-pager]'); t.scrollTo({ left: t.children[1].offsetLeft - t.children[0].offsetLeft, behavior: 'instant' }); });
  await page.waitForTimeout(250);
  check('pager: vuốt sang card 2 → chấm 2', (await dot()) === 1, await dot());
  await page.evaluate(() => { const t = document.querySelector('[data-pager]'); t.scrollTo({ left: 99999, behavior: 'instant' }); });
  await page.waitForTimeout(250);
  const nDots = await page.locator('[data-pager-dots] span').count();
  check('pager: chấm gồm 5 ảnh + thẻ cuối', nDots === 5 + (await page.locator('.ecard').count()) && nDots >= 7, nDots);
  check('pager: cuối → chấm cuối', (await dot()) === nDots - 1, `${await dot()} / ${nDots}`);
  check('thẻ cuối: Xem tất cả + Thử thay + line art, không còn nút Sửa sở thích với khách', (await page.locator('.ecard-all svg.lineart').count()) === 1 && (await page.locator('.ecard-try svg.lineart').count()) >= 1 && (await page.locator('.ecard-all .ec-title').innerText()).startsWith('Xem tất cả') && (await page.locator('.ec-pill').count()) === 0);
  const ecSize = await page.evaluate(() => { const a = document.querySelector('.pcard').getBoundingClientRect(); const b = document.querySelector('.ecard').getBoundingClientRect(); return [Math.round(a.width), Math.round(a.height), Math.round(b.width), Math.round(b.height)].join(); });
  check('thẻ cuối cùng cỡ thẻ ảnh', ecSize.split(',')[0] === ecSize.split(',')[2] && ecSize.split(',')[1] === ecSize.split(',')[3], ecSize);
  /* tim trong pager không làm pager nhảy về đầu */
  await page.evaluate(() => { const t = document.querySelector('[data-pager]'); t.scrollTo({ left: 0, behavior: 'instant' }); t.scrollTo({ left: t.children[4].offsetLeft - t.children[0].offsetLeft, behavior: 'instant' }); });
  await page.waitForTimeout(250);
  await page.locator('.pcard .hbtn').nth(4).click();
  await page.waitForTimeout(200);
  check('guest: ♡ trong pager mở lời nhắc đăng nhập', (await page.locator('.ev-guest').count()) === 1);
  check('guest: pager giữ vị trí', (await dot()) === 4, await dot());
  await page.evaluate(() => { const t = document.querySelector('[data-pager]'); t.scrollTo({ left: 99999, behavior: 'instant' }); });
  await page.waitForTimeout(250);
  await page.locator('.ev-card [data-close-layer]').last().click();
  /* tim ở hàng */
  await page.locator('.rrow .hbtn').first().click();
  check('guest: ♡ ở hàng mở lời nhắc đăng nhập', (await page.locator('.ev-guest').count()) === 1);
  await page.locator('.ev-card [data-close-layer]').last().click();
  /* thẻ cuối: Thử thay đổi tab, Xem tất cả mở danh sách theo ngày */
  await page.locator('.ecard-try [data-try-tab]').first().click();
  await page.waitForTimeout(250);
  check('Thử thay: đổi tab', (await page.locator('.tab[aria-selected="true"]').innerText()) !== 'Tất cả');
  await page.evaluate(() => { const t = document.querySelector('[data-pager]'); t.scrollTo({ left: 0, behavior: 'instant' }); });
  await page.locator('[data-pager] [data-see-all]').click();
  await page.waitForTimeout(250);
  check('Xem tất cả: mở danh sách theo ngày', (await page.locator('.view-browse .daygroup').count()) >= 1 && (await page.locator('.view-browse .page-title').count()) === 1);
  await page.goBack().catch(() => {});
  await page.close();
  const re = await open(browser, 390, 844, '#b1', errors, []);
  page = re.page;
  /* buổi khác mở sheet */
  await page.locator('.rrow[data-ev="saxsang"]').click();
  check('hàng Sax mở sheet nhanh', (await page.locator('.ev-card[role="dialog"] #ev-title').innerText()) === 'Sax Buổi Sáng');
  await page.keyboard.press('Escape');
  /* buổi đóng nằm cuối ngày, không vào pager */
  const order = await page.evaluate(() => [...document.querySelectorAll('.daygroup')].map((g) => [...g.querySelectorAll('.rrow')].map((r) => r.dataset.status).join(',')));
  check('buổi đóng ở cuối ngày', order.every((o) => !/soldout,live|cancelled,live/.test(o)) && order.some((o) => /soldout|cancelled/.test(o)), order.join(' / '));
  check('buổi đóng không vào pager', (await page.locator('.pcard[data-ev="fanci"], .pcard[data-ev="bandai"]').count()) === 0);
  /* header: thanh tìm lớn thu thành nút tìm nhỏ khi cuộn qua */
  await page.evaluate(() => { document.querySelector('.sh-main').scrollTop = 0; });
  await page.waitForTimeout(250);
  check('header chưa gập ở đầu trang, chưa có nút tìm', (await page.locator('.sh-app').getAttribute('data-fold')) === 'false' && (await page.locator('.sh-top .sh-search').count()) === 0);
  const hdr0 = await page.locator('.sh-top').evaluate((e) => Math.round(e.getBoundingClientRect().height));
  await page.evaluate(() => { document.querySelector('.sh-main').scrollTop = 200; });
  await page.waitForTimeout(250);
  check('cuộn qua thanh tìm: header gập, nút tìm hiện', (await page.locator('.sh-app').getAttribute('data-fold')) === 'true' && (await page.locator('.sh-top .sh-search').count()) === 1);
  const pillText = await page.locator('.sh-pill2').innerText();
  check('header gập có pill Tất cả + Mọi nơi', pillText.includes('Tất cả') && pillText.includes('Mọi nơi'), pillText);
  check('header cao không đổi khi gập', (await page.locator('.sh-top').evaluate((e) => Math.round(e.getBoundingClientRect().height))) === hdr0);
  await page.evaluate(() => { document.querySelector('.sh-main').scrollTop = 50; });
  await page.waitForTimeout(150);
  check('hysteresis: ở 50px vẫn gập', (await page.locator('.sh-app').getAttribute('data-fold')) === 'true');
  await page.locator('[data-quick-open]').click();
  check('pill mở menu đổi nhanh', (await page.locator('.sh-menu-quick').count()) === 1);
  await page.locator('[data-quick-tab="tonight"]').click();
  await page.waitForTimeout(250);
  check('pill đổi sang Tối nay + về đầu + mở gập', (await page.locator('.tab[aria-selected="true"]').innerText()).includes('Tối nay') && (await page.locator('.sh-app').getAttribute('data-fold')) === 'false' && (await page.evaluate(() => document.querySelector('.sh-main').scrollTop)) === 0);
  await page.evaluate(() => { document.querySelector('.sh-main').scrollTop = 200; });
  await page.evaluate(() => { document.querySelector('.sh-main').scrollTop = 0; });
  await page.waitForTimeout(250);
  check('cuộn về đầu: header mở lại', (await page.locator('.sh-app').getAttribute('data-fold')) === 'false');
  await page.goto(`${BASE}?embed=1#b1`, { waitUntil: 'load' });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(350);
  /* thẻ bản đồ giữ bộ lọc */
  await page.locator('.tab[data-tab="weekend"]').click();
  await page.locator('.mapcard').scrollIntoViewIfNeeded();
  await page.locator('.mapcard').click();
  await page.waitForTimeout(300);
  check('thẻ bản đồ mở map giữ lọc Cuối tuần', (await page.locator('.map-chip').first().innerText()).includes('Cuối tuần') && (await page.locator('.sh-app').getAttribute('data-step')) === '5');
  check('map giữ pin', (await page.locator('.pin').count()) >= 1);
  /* loại */
  await page.goto(`${BASE}?embed=1#b1`, { waitUntil: 'load' });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(350);
  await page.locator('.tile[data-type="music"]').click();
  check('dải loại: Nhạc còn 2 hàng', (await page.locator('.feed-list .rrow').count()) === 2, await page.locator('.feed-list .rrow').count());
  await page.locator('.tile[data-type="music"]').click();
  check('dải loại: bấm lại bỏ lọc', (await page.locator('.feed-list .rrow').count()) === 9);
  /* Chip "Loại ▾" đã bỏ: dải loại là lối lọc theo loại duy nhất ở Home. */
  check('không còn chip Loại', (await page.locator('[data-type-toggle]').count()) === 0);
  /* Bữa Chay → Event (khách #b9) */
  await page.goto(`${BASE}?embed=1#b1`, { waitUntil: 'load' });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(350);
  const href = async (sel, hash) => {
    const c = await browser.newContext(ctxOpts(390, 844));
    const pg = await c.newPage();
    await pg.goto(`${BASE}?embed=1${hash}`, { waitUntil: 'load' });
    await pg.waitForTimeout(350);
    await pg.locator(sel).first().click();
    await pg.waitForLoadState('load');
    const u = pg.url();
    await c.close();
    return u;
  };
  const u1 = await href('.rrow[data-ev="bunchay"]', '#b1');
  check('khách: hàng Bữa Chay → event#b9', /event\/index\.html\?embed=1#b9$/.test(u1), u1);
  const u2 = await href('.pcard[data-ev="bunchay"]', '#b6');
  check('thành viên: card Bữa Chay → event#b1', /event\/index\.html\?embed=1#b1$/.test(u2), u2);
  const u3 = await href('.rrow[data-ev="bunchay"]', '#b7');
  check('host: hàng Bữa Chay → event#b11', /event\/index\.html\?embed=1#b11$/.test(u3), u3);
  const u4 = await href('.sh-gear', '#b1');
  check('⚙ → me#b7', /me\/index\.html\?embed=1#b7$/.test(u4), u4);
  check('không lỗi khi tương tác', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
{
  /* Browse, Search, Map vẫn chạy */
  const errors = [];
  let r = await open(browser, 390, 844, '#b3', errors, []);
  await r.page.locator('.tile, .chip[data-type="music"]').first().click().catch(() => {});
  await r.page.locator('.chip[data-type="music"]').click();
  check('browse: chọn Nhạc → 2 hàng, rời Gò Vấp', (await r.page.locator('.view-browse .rrow').count()) === 2, await r.page.locator('.view-browse .rrow').count());
  await r.ctx.close();
  r = await open(browser, 390, 844, '#b5', errors, []);
  await r.page.locator('.map-sheet [data-clear="area"]').click();
  await r.page.waitForTimeout(300);
  check('map: bỏ lọc ra 5 pin', (await r.page.locator('.pin').count()) === 5);
  check('map: 8 dòng chưa huỷ', (await r.page.locator('[data-sheet-rows] [data-ev]').count()) === 8, await r.page.locator('[data-sheet-rows] [data-ev]').count());
  await r.ctx.close();
  r = await open(browser, 390, 844, '#b6', errors, []);
  const before = await r.page.locator('.rrow [data-save][aria-pressed="true"]').count();
  await r.page.locator('.rrow [data-save][aria-pressed="true"]').first().click();
  check('member: tim đổi trạng thái tại chỗ', (await r.page.locator('.rrow [data-save][aria-pressed="true"]').count()) === before - 1);
  check('member: dòng đã lưu đổi số', (await r.page.locator('.saved-line').innerText()).includes('Đã lưu 1 buổi'));
  await r.ctx.close();
  check('không lỗi ở browse/map/saved', errors.length === 0, errors.join(' | '));
}
console.log('Vùng chạm dưới 44px (kích thước theo spec chung: chip 40, nút tròn header 40):', [...under44].join(' ; '));

await browser.close();
console.log(`\n${results.length - failures}/${results.length} kiểm tra đạt${failures ? ` · ${failures} lỗi` : ''}`);
process.exit(failures ? 1 : 0);
