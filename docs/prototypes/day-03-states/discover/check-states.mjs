/* Ngày 3 · cụm 2/5 — kiểm 7 trạng thái ở 4 khung.
   Chạy: node docs/prototypes/day-03-states/discover/check-states.mjs
   Cần một server tĩnh đang phục vụ docs/prototypes (mặc định 4192). */
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:4192/day-03-states/discover/index.html';
const SIZES = [[390, 844], [834, 1194], [1194, 834], [1440, 900]];
const results = [];
let failures = 0;
function check(name, ok, detail = '') {
  results.push({ name, ok });
  if (!ok) { failures += 1; console.log('FAIL', name, detail); }
}

const browser = await chromium.launch();
for (const [w, h] of SIZES) {
  for (let step = 1; step <= 7; step += 1) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push('page: ' + e.message));
    await page.goto(`${BASE}?embed=1&step=${step}`, { waitUntil: 'load' });
    await page.waitForTimeout(350);
    const s = await page.evaluate(() => {
      const q = (sel) => document.querySelector(sel);
      const main = q('.sh-main');
      return {
        step: q('.sh-app')?.dataset.step,
        chips: document.querySelectorAll('.st-chip').length,
        lens: document.querySelector('.sh-lens [aria-checked="true"]')?.dataset.lens,
        dock: getComputedStyle(q('.bb-dock-layer')).display,
        dockSlots: document.querySelectorAll('.bb-dock-slot').length,
        panelHidden: q('.sh-panel').hidden,
        overflowX: main.scrollWidth > main.clientWidth + 1,
        bodyOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        text: main.innerText,
        cards: document.querySelectorAll('[data-ev]').length,
        pins: document.querySelectorAll('.pin').length,
        cross: document.querySelectorAll('.sh-main a[data-cross-cluster]').length,
      };
    });
    const tag = `${w}·b${step}`;
    check(`${tag} không lỗi console`, errors.length === 0, errors.join(' | '));
    check(`${tag} đúng bước`, s.step === String(step), s.step);
    check(`${tag} đủ 7 chip`, s.chips === 7, s.chips);
    check(`${tag} không tràn ngang`, !s.overflowX && !s.bodyOverflow);
    check(`${tag} dock 5 cụm`, s.dock !== 'none' && s.dockSlots === 5, `${s.dock} · ${s.dockSlots}`);
    check(`${tag} panel ${w >= 1194 && [1, 2, 6, 7].includes(step) ? 'mở' : 'ẩn'}`, s.panelHidden === !(w >= 1194 && [1, 2, 6, 7].includes(step)), String(s.panelHidden));
    if (step === 1) {
      check(`${tag} 9 buổi`, s.cards === 9, s.cards);
      check(`${tag} guest banner`, s.text.includes('Bạn đang xem với tư cách khách'));
      check(`${tag} có hết chỗ + đã hủy`, s.text.includes('Hết chỗ') || s.text.includes('HẾT CHỖ'), s.text.slice(0, 80));
      check(`${tag} có link cụm khác`, s.cross >= 1 || (await page.locator('a[data-cross-cluster]').count()) >= 1);
    }
    if (step === 2) {
      check(`${tag} empty Tối nay`, s.text.includes('Tối nay chưa có sự kiện nào ở Thảo Điền.'));
      check(`${tag} có lối ra`, (await page.locator('.btn-ink, .btn-line').count()) >= 2);
    }
    if (step === 3) {
      check(`${tag} 0 buổi Gò Vấp`, s.text.includes('Gò Vấp chưa có buổi nào trong tuần này.'));
      check(`${tag} đủ 6 chip loại`, (await page.locator('.chip[data-type]').count()) === 6);
      check(`${tag} có đã lưu`, s.text.includes('Đã lưu 2 buổi'));
      check(`${tag} có nút xem tất cả`, (await page.locator('[data-clear-all]').count()) === 1);
    }
    if (step === 4) {
      check(`${tag} 0 kết quả jazz`, s.text.includes('Không có kết quả cho “jazz”'));
      check(`${tag} có nút xoá`, (await page.locator('[data-search-clear]').count()) >= 1);
    }
    if (step === 5) {
      check(`${tag} 0 pin`, s.pins === 0, s.pins);
      check(`${tag} copy 0 pin`, s.text.includes('Không có pin nào ở Gò Vấp.'));
      check(`${tag} không có Search here`, !/search here/i.test(s.text));
      check(`${tag} có bỏ lọc`, (await page.locator('[data-clear="area"]').count()) >= 1);
    }
    if (step === 6) {
      check(`${tag} member đã lưu`, s.text.includes('Đã lưu 2 buổi'));
      check(`${tag} 2 dấu đã lưu`, (await page.locator('[data-save][aria-pressed="true"]').count()) + (await page.locator('.lead-kicker', { hasText: 'Đã lưu' }).count()) >= 2);
      check(`${tag} không còn guest banner`, !s.text.includes('tư cách khách'));
    }
    if (step === 7) {
      check(`${tag} host strip Nhà Chung`, s.text.includes('Nhà Chung'));
      check(`${tag} 7 dấu bạn tổ chức`, (await page.locator('.host-chip').count()) + (await page.locator('.lead-kicker', { hasText: 'Bạn tổ chức' }).count()) === 7);
      check(`${tag} link host`, (await page.locator('a[data-cross-cluster="host"]').count()) >= 1);
    }
    await ctx.close();
  }
}

/* ── tương tác ở 390 ─────────────────────────────────────────────── */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${BASE}?embed=1&step=1`, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await page.locator('.lead').click();
  check('guest: vẫn mở được chi tiết', await page.locator('.ev-card').count() === 1 && (await page.locator('.ev-card').innerText()).includes('Mở ở cụm Sự kiện'));
  await page.locator('.ev-card [data-close-layer]').last().click();
  await page.locator('.row-card [data-save]').first().click();
  check('guest: mở lời nhắc đăng nhập', await page.locator('.ev-card.ev-guest').count() === 1);
  check('guest: lời nhắc có nút đăng nhập', (await page.locator('.ev-guest a[href="../onboarding/index.html#b8"]').count()) >= 1);
  await page.locator('.ev-card [data-close-layer]').last().click();
  await page.locator('[data-ev="fanci"]').click();
  check('fanci: sheet hết chỗ', await page.locator('.ev-card [data-status="soldout"]').count() >= 1);
  await page.locator('.ev-card [data-close-layer]').last().click();
  await page.locator('[data-ev="bandai"]').scrollIntoViewIfNeeded();
  await page.locator('[data-ev="bandai"]').click();
  check('bandai: sheet đã hủy + 5 giờ', await page.locator('.ev-state[data-status="cancelled"]').innerText().then((t) => t.includes('5 giờ trước')));
  await page.locator('.ev-card [data-close-layer]').last().click();

  await page.goto(`${BASE}?embed=1&step=3`, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  await page.locator('.chip[data-type="music"]').click();
  check('browse: chọn loại Nhạc rời Gò Vấp', await page.locator('.chip[data-area="all"][aria-pressed="true"]').count() === 1);
  check('browse: Nhạc có 2 buổi', (await page.locator('.row-card').count()) === 2, await page.locator('.row-card').count());

  await page.goto(`${BASE}?embed=1&step=5`, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await page.locator('.map-sheet [data-clear="area"]').click();
  await page.waitForTimeout(300);
  check('map: bỏ lọc ra 5 pin', (await page.locator('.pin').count()) === 5, await page.locator('.pin').count());
  check('map: bỏ lọc ra 8 dòng', (await page.locator('[data-sheet-rows] [data-ev]').count()) === 8, await page.locator('[data-sheet-rows] [data-ev]').count());
  const bubbles = await page.$$eval('.pin b', (els) => els.reduce((n, e) => n + Number(e.textContent || 0), 0));
  check('map: bong bóng = số dòng', bubbles === 8, bubbles);

  await page.goto(`${BASE}?embed=1&step=4`, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  await page.locator('.search-field [data-search-clear]').click();
  check('search: xoá từ khoá', (await page.locator('[data-search-input]').inputValue()) === '');
  check('search: gợi ý hiện lại', (await page.locator('.search-hint').count()) === 1);

  await page.goto(`${BASE}?embed=1&step=1`, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  const primary = '.view-home .lead, .view-home .feed-list .row-card';
  await page.locator('.dsc-tab[data-tab="tonight"]').click();
  check('tab Tối nay = 1 buổi', (await page.locator(primary).count()) === 1, await page.locator(primary).count());
  await page.locator('.dsc-tab[data-tab="weekend"]').click();
  check('tab Cuối tuần = 4 buổi', (await page.locator(primary).count()) === 4, await page.locator(primary).count());
  await page.locator('.dsc-tab[data-tab="foryou"]').click();
  check('tab Dành cho bạn = 9 buổi', (await page.locator(primary).count()) === 9, await page.locator(primary).count());

  await page.goto(`${BASE}?embed=1&step=6`, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  const before = await page.locator('[data-save][aria-pressed="true"]').count();
  await page.locator('[data-save][aria-pressed="true"]').first().click();
  const after = await page.locator('[data-save][aria-pressed="true"]').count();
  check('member: tim đổi trạng thái', after === before - 1, `${before}→${after}`);
  check('member: dòng đã lưu đổi số', (await page.locator('.saved-line').innerText()).includes('Đã lưu 1 buổi'), await page.locator('.saved-line').innerText());
  check('không lỗi khi tương tác', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ── Làm lại · Back · Esc · link nội bộ ──────────────────────────── */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  await page.locator('.st-chip[data-state-step="6"]').click();
  check('hash đổi khi chọn trạng thái', page.url().endsWith('#b6'), page.url());
  await page.locator('[data-reset]').click();
  await page.waitForTimeout(350);
  check('Làm lại về bước 1', (await page.locator('.sh-app').getAttribute('data-step')) === '1');
  await page.locator('.st-chip[data-state-step="2"]').click();
  await page.waitForTimeout(250);
  await page.goBack();
  await page.waitForTimeout(350);
  check('Back về bước trước', (await page.locator('.sh-app').getAttribute('data-step')) === '1', await page.locator('.sh-app').getAttribute('data-step'));

  const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href]')]
    .map((a) => a.getAttribute('href'))
    .filter((h) => h && h.startsWith('../')));
  const urls = [...new Set(hrefs.map((h) => new URL(h, page.url()).href.split('#')[0]))];
  const bad = [];
  for (const u of urls) {
    const r = await fetch(u, { method: 'HEAD' });
    if (!r.ok) bad.push(`${u} (${r.status})`);
  }
  check('mọi link cụm nội bộ có thật', bad.length === 0, bad.join(' | '));
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}?embed=1&step=1`, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await page.locator('.lead').click();
  await page.keyboard.press('Escape');
  check('Esc đóng lớp sự kiện', await page.locator('.ev-card').count() === 0);
  await ctx.close();
}

/* ── deep link #b6 không kèm ?step ───────────────────────────────── */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}?embed=1#b6`, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  check('deep link #b6 mở bước 6', (await page.locator('.sh-app').getAttribute('data-step')) === '6');
  await ctx.close();
}

await browser.close();
console.log(`\n${results.length - failures}/${results.length} kiểm tra đạt${failures ? ` · ${failures} lỗi` : ''}`);
process.exit(failures ? 1 : 0);
