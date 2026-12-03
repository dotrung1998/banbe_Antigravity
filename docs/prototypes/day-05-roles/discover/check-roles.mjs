/* Khám phá · Ngày 5 · lớp vai: 8 vai × 5 việc, 7 state V3 không đổi.
   Chạy: BASE=http://127.0.0.1:4202/day-05-roles/discover/index.html node check-roles.mjs */
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:4202/day-05-roles/discover/index.html';
const SIZES = [
  [390, 844],
  [834, 1194],
  [1194, 834],
  [1440, 900],
];
const ROLES = ['guest', 'member', 'host', 'manager', 'finance', 'lane', 'helper', 'admin'];
const results = [];
let failures = 0;
function check(name, ok, detail = '') {
  results.push({ name, ok });
  if (!ok) {
    failures += 1;
    console.log('FAIL', name, detail);
  }
}
const ctxOpts = (w, h) => ({ viewport: { width: w, height: h }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', reducedMotion: 'reduce' });
async function open(browser, w, h, role, step, { embed = true } = {}) {
  const ctx = await browser.newContext(ctxOpts(w, h));
  const page = await ctx.newPage();
  const errors = [];
  const failed = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(`page: ${e.message}`));
  page.on('requestfailed', (r) => failed.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${BASE}?${embed ? 'embed=1&' : ''}role=${role}#b${step}`, { waitUntil: 'load' });
  await page.waitForTimeout(350);
  return { ctx, page, errors, failed };
}

const browser = await chromium.launch();

/* 1 · every role, every frame: the role is named, the frame does not overflow, no console error */
for (const [w, h] of SIZES) {
  for (const role of ROLES) {
    const { ctx, page, errors, failed } = await open(browser, w, h, role, 1);
    const s = await page.evaluate(() => {
      const screen = document.querySelector('.bb-screen');
      const main = document.querySelector('.sh-main');
      return {
        role: document.querySelector('.sh-app')?.dataset.role || window.bbScreen?.role,
        band: document.querySelector('.roleband')?.innerText || '',
        overflow: main.scrollWidth > main.clientWidth + 1 || screen.scrollWidth > screen.clientWidth + 1,
        stateChips: document.querySelectorAll('.bb-states [data-step-dot]').length,
        roleButtons: document.querySelectorAll('[data-role-switch] [data-role]').length,
        guestNote: !!document.querySelector('.guestnote'),
        team: !!document.querySelector('[data-team-strip]'),
        admin: !!document.querySelector('[data-admin-strip]'),
        host: !!document.querySelector('[data-host-strip]'),
        rows: document.querySelectorAll('.rrow').length,
      };
    });
    const tag = `${w}·${role}`;
    check(`${tag} không lỗi console`, errors.length === 0, errors.join(' | '));
    check(`${tag} không request lỗi`, failed.length === 0, failed.join(' | '));
    check(`${tag} không tràn ngang`, !s.overflow);
    check(`${tag} roleband gọi tên vai`, s.band.includes({ guest: 'Khách', member: 'Thành viên', host: 'Host', manager: 'Manager', finance: 'Finance', lane: 'Lane lead', helper: 'Helper', admin: 'Admin' }[role]), s.band);
    check(`${tag} đủ 7 chip state V3`, s.stateChips === 7, s.stateChips);
    check(`${tag} dải vai có 8 nút`, s.roleButtons === 8, s.roleButtons);
    if (role === 'guest') check(`${tag} khách có lời nhắc, không có dải host`, s.guestNote && !s.team && !s.admin && !s.host, JSON.stringify(s));
    if (role === 'member') check(`${tag} thành viên không còn lời nhắc khách`, !s.guestNote, JSON.stringify(s));
    if (role === 'host') check(`${tag} host có dải và 7 hàng`, s.host && s.rows === 7, JSON.stringify(s));
    if (['manager', 'finance', 'lane', 'helper'].includes(role)) check(`${tag} đội có dải riêng và 7 hàng`, s.team && s.rows === 7, JSON.stringify(s));
    if (role === 'admin') check(`${tag} admin có dải và 9 hàng`, s.admin && s.rows === 9, JSON.stringify(s));
    await ctx.close();
  }
}

/* 2 · the role switch on the stage changes the same screen, state band stays 7 */
{
  const { ctx, page, errors } = await open(browser, 1440, 900, 'guest', 1, { embed: false });
  check('stage: 8 nút vai, 7 nút state', (await page.locator('[data-role-switch] [data-role]').count()) === 8 && (await page.locator('.bb-states [data-step-dot]').count()) === 7);
  await page.locator('[data-role-switch] [data-role="admin"]').click();
  await page.waitForTimeout(150);
  check('stage: bấm Admin đổi roleband + giữ bước', (await page.locator('.roleband').innerText()).includes('Admin') && (await page.locator('.sh-app').getAttribute('data-step')) === '1');
  check('stage: nút Admin được chọn', (await page.locator('[data-role-switch] [data-role="admin"]').getAttribute('aria-pressed')) === 'true');
  await page.locator('[data-role-switch] [data-role="guest"]').click();
  await page.waitForTimeout(150);
  check('stage: quay lại Khách', (await page.locator('.roleband').innerText()).includes('Khách') && (await page.locator('.sh-app').getAttribute('data-step')) === '1');
  check('stage: không lỗi', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* 3 · guest keeps every view at every width; both gates say why */
{
  for (const [w, h] of SIZES) {
    for (const [step, view] of [[1, 'view-home'], [3, 'view-browse'], [4, 'view-search'], [5, 'view-map']]) {
      const { ctx, page, errors } = await open(browser, w, h, 'guest', step);
      const state = await page.evaluate(() => ({
        band: document.querySelector('.roleband')?.innerText || document.querySelector('.map-role')?.innerText || '',
        layerOpen: !!document.querySelector('.dsc-layer:not([hidden])'),
        overflow: document.querySelector('.sh-main').scrollWidth > document.querySelector('.sh-main').clientWidth + 1,
      }));
      check(`khách ${w} vẫn xem #b${step}`, (await page.locator(`.${view}`).count()) === 1 && state.band.includes('Khách') && !state.layerOpen);
      check(`khách ${w} #b${step} không lỗi/không tràn`, errors.length === 0 && !state.overflow, errors.join(' | '));
      await ctx.close();
    }
  }
  const g6 = await open(browser, 390, 844, 'guest', 6);
  check('khách #b6 thấy cổng đã lưu, không thấy hàng đã lưu', (await g6.page.locator('.rrow').count()) === 0 && (await g6.page.locator('.empty-title').innerText()).includes('Danh sách đã lưu cần tài khoản'));
  await g6.ctx.close();
  const { ctx, page } = await open(browser, 390, 844, 'guest', 1);
  await page.locator('.rrow .hbtn').first().click();
  await page.waitForTimeout(200);
  check('gate lưu: nói cần tài khoản', (await page.locator('#guest-title').innerText()).includes('Đăng nhập để lưu'));
  check('gate lưu: nói vẫn xem được', (await page.locator('.ev-guest').innerText()).includes('vẫn xem được Home, Duyệt, Tìm và Bản đồ'));
  await ctx.close();

  const g = await open(browser, 390, 844, 'guest', 1);
  await g.page.locator('.rrow[data-ev="saxsang"]').click();
  await g.page.waitForTimeout(150);
  check('gate mua: nút giữ chỗ mở lời nhắc', (await g.page.locator('[data-guest-prompt]').count()) === 1);
  await g.page.locator('[data-guest-prompt]').click();
  await g.page.waitForTimeout(150);
  check('gate mua: nói cần tài khoản để giữ chỗ', (await g.page.locator('#guest-title').innerText()).includes('Đăng nhập để giữ chỗ'));
  await g.ctx.close();
}

/* 4 · member / host / team / admin differences are text, not colour */
{
  const m = await open(browser, 390, 844, 'member', 6);
  check('member: 2 tim đã lưu', (await m.page.locator('.rrow [data-save][aria-pressed="true"]').count()) === 2);
  await m.page.locator('.rrow [data-save][aria-pressed="true"]').first().click();
  check('member: tim đổi tại chỗ + số đổi', (await m.page.locator('.rrow [data-save][aria-pressed="true"]').count()) === 1 && (await m.page.locator('.saved-line').innerText()).includes('Đã lưu 1 buổi'));
  await m.ctx.close();

  const h = await open(browser, 390, 844, 'host', 7);
  check('host: 7 hàng đều "Bạn tổ chức"', (await h.page.locator('.rrow .rr-meta', { hasText: 'Bạn tổ chức' }).count()) === 7);
  check('host: không có tim trên buổi mình', (await h.page.locator('.rrow .hbtn').count()) === 0);
  check('host: link #b1 nói rõ cụm và state', (await h.page.locator('[data-host-strip] .host-link').innerText()).includes('Quản lý buổi của bạn #b1'));
  await h.ctx.close();

  for (const role of ['host', 'manager']) {
    const hm = await open(browser, 390, 844, role, 5);
    await hm.page.locator('.map-sheet [data-clear="area"]').click();
    await hm.page.waitForTimeout(250);
    check(`${role}: map cùng 7 buổi như Home`, (await hm.page.locator('.sheet-rows .rrow').count()) === 7 && (await hm.page.locator('.pin').count()) === 5);
    await hm.ctx.close();
  }

  for (const role of ['manager', 'finance', 'lane', 'helper']) {
    const t = await open(browser, 390, 844, role, 7);
    const strip = await t.page.locator('[data-team-strip]').innerText();
    const label = { manager: 'Manager', finance: 'Finance', lane: 'Lane lead', helper: 'Helper' }[role];
    check(`${role}: dải nói rõ dự án`, strip.includes('Dự án Nhà Chung'), strip.slice(0, 80));
    check(`${role}: hàng mang nhãn đội`, (await t.page.locator('.rrow .rr-meta', { hasText: 'Đội của bạn' }).count()) === 7);
    const roleOnce = await t.page.evaluate((label) => {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n, c = 0;
      while ((n = w.nextNode())) {
        if (n.nodeValue.trim() === label && n.parentElement.checkVisibility()) c += 1;
      }
      return c;
    }, label);
    check(`${role}: tên vai chỉ ở dải`, roleOnce === 1, String(roleOnce));
    check(`${role}: không có tim trên buổi dự án`, (await t.page.locator('.rrow .hbtn').count()) === 0);
    await t.page.locator('.rrow[data-ev="saxsang"]').click();
    await t.page.waitForTimeout(150);
    check(`${role}: sheet có nút Sửa bị chặn`, (await t.page.locator('[data-gate="edit"]').count()) === 1);
    await t.page.locator('[data-gate="edit"]').click();
    await t.page.waitForTimeout(150);
    const gate = await t.page.locator('.ev-gate').innerText();
    check(`${role}: gate nói vì sao + việc của vai`, gate.includes('cần quyền host') && gate.includes('Vai này'));
    await t.ctx.close();
  }
}

/* 5 · permission table: 5 words × 8 roles, the current role is named in text */
{
  const { ctx, page } = await open(browser, 390, 844, 'guest', 1);
  await page.locator('[data-perms]').first().click();
  await page.waitForTimeout(200);
  check('bảng quyền: 5 dòng việc', (await page.locator('.perm-row').count()) === 5);
  check('bảng quyền: 8 dòng vai', (await page.locator('.perm-table tbody tr').count()) === 8);
  check('bảng quyền: 5 cột việc', (await page.locator('.perm-table thead th').count()) === 6);
  const guest = await page.locator('.perm-now').innerText();
  check('bảng quyền khách: xem được, lưu không, mua không', /Xem\s+Được/.test(guest) && /Lưu\s+Không/.test(guest) && /Mua\s+Không/.test(guest), guest);
  check('bảng quyền: nói server kiểm tra', (await page.locator('.perm-foot').innerText()).includes('server'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  check('bảng quyền đóng bằng Esc, về đúng state', (await page.locator('.perm-card').count()) === 0 && (await page.locator('.sh-app').getAttribute('data-step')) === '1');
  await ctx.close();

  /* The table must be readable without a manual scroll at every submitted width. */
  for (const [w, h] of SIZES) {
    const p = await open(browser, w, h, 'admin', 1);
    await p.page.locator('.roleband [data-perms]').click();
    await p.page.waitForTimeout(250);
    const fit = await p.page.evaluate(() => {
      const rect = (sel) => {
        const e = document.querySelector(sel);
        const r = e.getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom) };
      };
      return {
        card: rect('.perm-card'),
        table: rect('.perm-table'),
        labels: [...document.querySelectorAll('.perm-row .perm-k')].map((e) => e.textContent.trim()),
        cols: [...document.querySelectorAll('.perm-table thead th')].slice(1).map((e) => e.textContent.trim()),
        roleRows: document.querySelectorAll('.perm-table tbody tr').length,
        scrollTop: document.querySelector('.perm-scroll').scrollTop,
        vh: innerHeight,
      };
    });
    check(
      `bảng quyền ${w}: đủ 5 việc × 8 vai, không cắt dòng đầu`,
      fit.labels.join(',') === 'Xem,Lưu,Mua,Sửa,Remove'
        && fit.cols.join(',') === 'Xem,Lưu,Mua,Sửa,Remove'
        && fit.roleRows === 8
        && fit.scrollTop === 0
        && fit.card.top >= 0 && fit.card.bottom <= fit.vh + 1
        && fit.table.top >= 0 && fit.table.bottom <= fit.vh + 1,
      JSON.stringify(fit),
    );
    await p.ctx.close();
  }
}

/* 6 · admin remove: blocked case says why; allowed case works and undoes */
{
  const { ctx, page } = await open(browser, 390, 844, 'admin', 7);
  check('admin: 9 bản ghi', (await page.locator('.rrow').count()) === 9);
  await page.locator('.rrow[data-ev="bunchay"]').click();
  await page.waitForTimeout(150);
  await page.locator('[data-admin-remove]').click();
  await page.waitForTimeout(150);
  check('remove: điều kiện chặn hiện trước', (await page.locator('.rm-state').innerText()).includes('1 vé đang giữ đến 12:30'));
  await page.locator('[data-remove-confirm]').click();
  check('remove: bấm vẫn bị chặn + nói lý do', (await page.locator('[data-rm-error]').innerText()).includes('Chưa remove được: 1 vé đang giữ'));
  await page.locator('.ev-card [data-close-layer]').last().click();
  await page.waitForTimeout(250);

  await page.locator('.rrow[data-ev="phimcu"]').click();
  await page.waitForTimeout(150);
  await page.locator('[data-admin-remove]').click();
  await page.waitForTimeout(150);
  check('remove: buổi không booking đủ điều kiện', (await page.locator('.rm-state').innerText()).includes('Đủ điều kiện trong prototype'));
  await page.locator('[data-remove-reason]').selectOption('host');
  await page.locator('[data-remove-confirm]').click();
  await page.waitForTimeout(250);
  check('remove: ghi lý do + ẩn bản ghi', (await page.locator('.role-notice').innerText()).includes('Đã remove Phim Cũ, Ảnh Mới') && (await page.locator('.rrow').count()) === 8);
  await page.locator('[data-undo-remove]').click();
  await page.waitForTimeout(250);
  check('remove: Hoàn tác trả lại 9 bản ghi', (await page.locator('.rrow').count()) === 9 && (await page.locator('.role-notice').count()) === 0);

  await page.locator('.rrow[data-ev="tranhtoi"]').click();
  await page.waitForTimeout(150);
  await page.locator('[data-admin-remove]').click();
  await page.waitForTimeout(150);
  check('remove: tranh chấp mở hiện trong điều kiện', (await page.locator('.rm-checks').innerText()).includes('1 đang mở'));
  await page.locator('[data-remove-confirm]').click();
  check('remove: bấm vẫn bị chặn vì tranh chấp, nói lý do', (await page.locator('[data-rm-error]').innerText()).includes('Chưa remove được: 1 tranh chấp đang mở'));
  await ctx.close();
}

/* 7 · cross-cluster links: local when built, the real app with a visible label when not */
{
  const links = await (async () => {
    const list = [];
    for (const role of ['guest', 'admin']) {
      const { ctx, page } = await open(browser, 390, 844, role, 1);
      list.push(...await page.evaluate(() => [...document.querySelectorAll('a[data-cross-cluster]')].map((a) => ({ href: a.href, app: a.dataset.appFallback }))));
      await ctx.close();
    }
    return [...new Map(list.map((l) => [l.href, l])).values()];
  })();
  check('có ít nhất 1 link sang cụm khác', links.length >= 1, links.map((l) => l.href).join(' | '));
  check('mọi link cụm khác có địa chỉ app thật để rơi về', links.every((l) => /^https:\/\/www\.banbe\.app\//.test(l.app || '')), JSON.stringify(links));
  let localAlive = 0;
  for (const link of links) {
    const res = await fetch(link.href, { method: 'GET' });
    if (res.status === 200) localAlive += 1;
    else check(`link cụm ${link.href.split('/').slice(-2).join('/')} có app thật`, /^https:\/\/www\.banbe\.app\//.test(link.app || ''), `${res.status} ${link.app}`);
  }
  check('ít nhất 1 link cụm sống trong repo', localAlive >= 1, localAlive);

  /* All five clusters exist now, so the event link must open the prototype
     Event page, not a blocked pop-up or a 404. */
  const f = await open(browser, 390, 844, 'guest', 1, { embed: false });
  await f.page.locator('.bb-clusters a[data-cluster="event"]').click();
  await f.page.waitForURL(/\/day-05-roles\/event\/index\.html#b/, { timeout: 5000 }).catch(() => {});
  check('link cụm event mở prototype, không 404', /\/day-05-roles\/event\/index\.html#b/.test(f.page.url()), f.page.url());
  await f.ctx.close();
}

await browser.close();
console.log(`\n${results.length - failures}/${results.length} kiểm tra đạt${failures ? ` · ${failures} lỗi` : ''}`);
process.exit(failures ? 1 : 0);
