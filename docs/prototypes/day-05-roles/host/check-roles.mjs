/* Ngày 5 · cụm Host — kiểm lớp vai trên 9 state V3.
   Chạy: BASE=http://127.0.0.1:4202/day-05-roles/host/index.html node check-roles.mjs
   Kiểm: 9 state · 8 vai (6 chính + 2 hẹp) · tiền & cổng khác nhau · không nút chặn im lặng. */
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:4202/day-05-roles/host/index.html';
const SIZES = [[390, 844], [834, 1194], [1194, 834], [1440, 900]];
const ROLES = ['guest', 'member', 'host', 'manager', 'finance', 'lane', 'helper', 'admin'];
const LABEL = { guest: 'Khách', member: 'Thành viên', host: 'Host', manager: 'Manager', finance: 'Finance & door', lane: 'Lane lead', helper: 'Helper', admin: 'Banbe' };
const results = [];
let failures = 0;
function check(name, ok, detail = '') {
  results.push({ name, ok });
  if (!ok) { failures += 1; console.log('FAIL', name, detail); }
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
  await page.waitForFunction(() => document.documentElement.dataset.rolesReady === '1', null, { timeout: 10000 });
  await page.waitForTimeout(120);
  return { ctx, page, errors, failed };
}

const browser = await chromium.launch();

/* 1 · cấu trúc: 9 state V3 + 8 nút vai (6 chính, 2 hẹp) */
{
  const { ctx, page, errors } = await open(browser, 1440, 900, 'host', 1);
  check('đủ 9 state trong stage', (await page.locator('.bb-states [data-step-dot]').count()) === 9);
  check('đủ 9 section .st', (await page.locator('.st[data-step]').count()) === 9);
  check('data-steps = 9', (await page.locator('[data-stage]').getAttribute('data-steps')) === '9');
  check('6 nút vai chính', (await page.locator('[data-role-switch] [data-role][data-group="main"]').count()) === 6);
  check('2 nút vai đội hẹp', (await page.locator('[data-role-switch] [data-role][data-group="team"]').count()) === 2);
  check('không lỗi console khi mở', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* 2 · 8 vai × 4 khung × 9 state: một màn hiện, không tràn, không lỗi, dải gọi tên vai */
for (const [w, h] of SIZES) {
  for (const role of ROLES) {
    const { ctx, page, errors, failed } = await open(browser, w, h, role, 1);
    const s = await page.evaluate(() => {
      const screen = document.querySelector('.bb-screen');
      const scroll = document.querySelector('.st:not([hidden]) .st-scroll');
      return {
        role: document.querySelector('[data-rb]')?.dataset.role,
        band: document.querySelector('[data-rb]')?.innerText || '',
        visible: document.querySelectorAll('.st:not([hidden])').length,
        overflow: screen.scrollWidth > screen.clientWidth + 1 || (scroll ? scroll.scrollWidth > scroll.clientWidth + 1 : false),
        shield: !!document.querySelector('.rgs'),
        shieldBody: document.querySelector('.rgs')?.innerText || '',
        mainHidden: (() => { const c = document.querySelector('.st:not([hidden]) .st-cols'); return c ? getComputedStyle(c).display === 'none' : true; })(),
        gates: [...document.querySelectorAll('.rg, .rgs')].map((g) => g.innerText),
      };
    });
    const tag = `${w}·${role}`;
    check(`${tag} không lỗi console`, errors.length === 0, errors.join(' | '));
    check(`${tag} không request lỗi`, failed.length === 0, failed.join(' | '));
    check(`${tag} không tràn ngang`, !s.overflow);
    check(`${tag} đúng một state hiện`, s.visible === 1, s.visible);
    check(`${tag} dải gọi tên ${LABEL[role]}`, s.band.includes(LABEL[role]), s.band.slice(0, 60));
    if (role === 'guest' || role === 'member') {
      check(`${tag} có lá chắn thay nội dung`, s.shield && s.mainHidden, JSON.stringify(s).slice(0, 120));
      check(`${tag} không lộ số tiền host`, !/1\.900\.000|760\.000|380\.000/.test(s.shieldBody), s.shieldBody.slice(0, 80));
    } else {
      check(`${tag} không có lá chắn`, !s.shield);
    }
    if (role !== 'host') check(`${tag} có lý do hiện trên màn`, s.gates.length > 0, s.gates.join(' | ').slice(0, 120));
    if (role === 'host') check(`${tag} Host không bị cổng chặn`, s.gates.length === 0, s.gates.join(' | ').slice(0, 160));
    await ctx.close();
  }
}

/* 3 · khách: đủ 9 state, cổng nói vì sao + vẫn xem được event công khai */
for (const [step, title] of [[1, 'Tạo sự kiện cần tài khoản'], [4, 'Tiền hoàn của host không hiện với khách'], [8, 'Tiền vào của host không hiện với khách'], [9, 'Hoàn tiền là việc của host và khách']]) {
  const { ctx, page } = await open(browser, 390, 844, 'guest', step);
  check(`khách #b${step}: tiêu đề đúng`, (await page.locator('.rgs h2').innerText()).includes(title));
  check(`khách #b${step}: nói cần tài khoản`, (await page.locator('.rgs').innerText()).includes('Đăng nhập'));
  check(`khách #b${step}: có link sự kiện thật`, (await page.locator('.rgs a[href="../event/index.html#b1"]').count()) === 1);
  check(`khách #b${step}: không thấy bảng quyền dự án`, (await page.locator('.st-cols:visible').count()) === 0);
  await ctx.close();
}

/* 4 · thành viên: khác khách bằng chữ + có mã mời */
{
  const { ctx, page } = await open(browser, 390, 844, 'member', 4);
  const body = await page.locator('.rgs').innerText();
  check('thành viên: nói đã đăng nhập nhưng không thuộc dự án', body.includes('Minh') && (body.includes('không thuộc dự án') || body.includes('không có vai')));
  check('thành viên: nút nhập mã mời', (await page.locator('[data-role-act="join"]').count()) === 1);
  check('thành viên: nói app chưa có nút xin vào', body.includes('chưa có nút “xin vào”'), body.slice(0, 120));
  await ctx.close();
}

/* 5 · Host: tiền + cổng đầy đủ, xác nhận 1 bấm, huỷ vẫn là nút phá huỷ */
{
  const b4 = await open(browser, 390, 844, 'host', 4);
  check('host #b4: bảng tiền hiện', (await b4.page.locator('[data-money] dd').first().isVisible()));
  check('host #b4: 3 khoản hoàn', (await b4.page.locator('.st[data-step="4"] .rf[data-claim]').count()) === 3);
  check('host #b4: không bị cổng chặn', (await b4.page.locator('.rg').count()) === 0);
  await b4.ctx.close();

  const b8 = await open(browser, 390, 844, 'host', 8);
  check('host #b8: nút khớp khoản hiện', (await b8.page.locator('[data-mx-yes]').isVisible()));
  check('host #b8: có cổng để quét', (await b8.page.locator('[data-door-scan]').count()) === 1);
  await b8.page.locator('[data-door-scan]').click();
  await b8.page.waitForTimeout(120);
  check('host #b8: quét 1 bấm → 5/5', (await b8.page.locator('[data-door-count]').innerText()).includes('5/5'));
  await b8.page.locator('[data-mx-yes]').click();
  await b8.page.waitForTimeout(120);
  check('host #b8: xác nhận tiền 1 bấm', (await b8.page.locator('[data-mx-result]').innerText()).includes('Đã khớp'));
  await b8.ctx.close();

  const b2 = await open(browser, 390, 844, 'host', 2);
  const danger = await b2.page.locator('[data-confirm-open="cancel"]').evaluate((el) => {
    const cs = getComputedStyle(el);
    return { color: cs.color, weight: cs.fontWeight, border: cs.borderColor, bg: cs.backgroundColor };
  });
  check('host #b2: nút huỷ là màu cảnh báo, đậm', danger.weight === '700' && danger.border !== 'rgba(0, 0, 0, 0)' && danger.color !== 'rgb(27, 25, 22)', JSON.stringify(danger));
  await b2.page.locator('[data-confirm-open="cancel"]').click();
  const confirm = await b2.page.locator('[data-cancel-event]').evaluate((el) => {
    const cs = getComputedStyle(el);
    return { color: cs.color, bg: cs.backgroundColor, disabled: el.disabled };
  });
  check('host #b2: nút xác nhận cuối là nút đỏ đặc, còn khoá', confirm.bg !== 'rgba(0, 0, 0, 0)' && confirm.disabled, JSON.stringify(confirm));
  await b2.page.locator('[data-cancel-word]').fill('HUỶ');
  check('host #b2: gõ HUỶ mới mở', !(await b2.page.locator('[data-cancel-event]').isDisabled()));
  await b2.ctx.close();
}

/* 6 · Manager: không tiền, không cổng, nhưng tạo việc được; mọi chặn đều có chữ */
{
  const b4 = await open(browser, 390, 844, 'manager', 4);
  check('manager #b4: bảng tiền bị ẩn', !(await b4.page.locator('[data-money]').isVisible()));
  check('manager #b4: có lời giải thích tiền', (await b4.page.locator('.rg').first().innerText()).includes('caps.money'));
  check('manager #b4: tiêu đề không còn số tiền', !(await b4.page.locator('#st-h4').innerText()).includes('1.900.000'));
  check('manager #b4: nút chuyển khoản bị ẩn', !(await b4.page.locator('[data-rf-copy]').first().isVisible()));
  await b4.ctx.close();

  const b7 = await open(browser, 390, 844, 'manager', 7);
  check('manager #b7: thêm việc vẫn được', (await b7.page.locator('[data-toast="Đã thêm việc đầu tiên."]').isVisible()));
  await b7.ctx.close();

  const b8 = await open(browser, 390, 844, 'manager', 8);
  check('manager #b8: không nút quét', (await b8.page.locator('[data-door-scan]').count()) === 0);
  check('manager #b8: nói chưa được cấp checkin', (await b8.page.locator('.door-note').innerText()).includes('checkin'));
  check('manager #b8: có nút nhờ Host cấp', (await b8.page.locator('[data-role-act="ask-checkin"]').count()) === 1);
  check('manager #b8: bảng Money & door nói ẩn', (await b8.page.locator('.mdx').innerText()).includes('Chưa cấp'));
  await b8.ctx.close();

  const b6 = await open(browser, 834, 1194, 'manager', 6);
  check('manager #b6: tab Tiền & cổng bị khoá', (await b6.page.locator('.rgtabs li.is-off').innerText()).includes('Tiền & cổng'));
  check('manager #b6: cột Banbe ngoài dự án', (await b6.page.locator('.st-matrix thead th').count()) === 7);
  await b6.ctx.close();
}

/* 7 · Finance: tiền + xác nhận + cổng, hoàn tiền gửi Host duyệt */
{
  const b4 = await open(browser, 390, 844, 'finance', 4);
  check('finance #b4: thấy bảng tiền', (await b4.page.locator('[data-money] dd').first().isVisible()));
  check('finance #b4: có thẻ gửi Host duyệt', (await b4.page.locator('.finappr').innerText()).includes('Host duyệt'));
  check('finance #b4: không tự chuyển khoản', (await b4.page.locator('[data-rf-copy]').first().isVisible()) === false);
  await b4.page.locator('[data-fin-send]').click();
  check('finance #b4: gửi 1 bấm → khoá nút', await b4.page.locator('[data-fin-send]').isDisabled());
  await b4.ctx.close();

  const b8 = await open(browser, 390, 844, 'finance', 8);
  check('finance #b8: xác nhận tiền được', (await b8.page.locator('[data-mx-yes]').isVisible()));
  check('finance #b8: quét cổng được', (await b8.page.locator('[data-door-scan]').isVisible()));
  check('finance #b8: ghi rõ uỷ quyền demo', (await b8.page.locator('.mdx-foot').innerText()).includes('Production đang TẮT'));
  await b8.ctx.close();

  const b9 = await open(browser, 390, 844, 'finance', 9);
  check('finance #b9: không gửi thẳng khoản quá hạn', (await b9.page.locator('[data-rf-copy]').count()) === 0 || !(await b9.page.locator('[data-rf-copy]').first().isVisible()));
  check('finance #b9: có thẻ gửi Host duyệt', (await b9.page.locator('.finappr').count()) === 1);
  await b9.ctx.close();
}

/* 8 · Lane lead: chỉ Bếp; Helper: chưa được quét */
{
  const lane = await open(browser, 390, 844, 'lane', 8);
  check('lane #b8: chỉ 1 hàng Bếp', (await lane.page.locator('[data-door-row]').count()) === 1);
  check('lane #b8: hàng đó là Bếp', (await lane.page.locator('[data-door-row]').innerText()).includes('Bếp'));
  check('lane #b8: nút quét nói Bếp', (await lane.page.locator('[data-door-scan]').innerText()).includes('Bếp'));
  check('lane #b8: không thấy tiền', !(await lane.page.locator('[data-money]').isVisible()));
  await lane.page.locator('[data-door-scan]').click();
  check('lane #b8: quét 1 bấm → 2/2', (await lane.page.locator('[data-door-count]').innerText()).includes('2/2'));
  await lane.ctx.close();

  const helper = await open(browser, 390, 844, 'helper', 8);
  check('helper #b8: không nút quét', (await helper.page.locator('[data-door-scan]').count()) === 0);
  check('helper #b8: thấy danh sách để đối chiếu', (await helper.page.locator('[data-door-row]').count()) === 3);
  check('helper #b8: nói chưa cấp', (await helper.page.locator('.door-note').innerText()).includes('chưa') || (await helper.page.locator('.door-note').innerText()).includes('Chưa'));
  await helper.ctx.close();

  const h7 = await open(browser, 390, 844, 'helper', 7);
  check('helper #b7: có việc được giao', (await h7.page.locator('.st-card', { hasText: 'Việc của bạn' }).count()) >= 1);
  check('helper #b7: không thêm việc', !(await h7.page.locator('[data-toast="Đã thêm việc đầu tiên."]').isVisible()));
  await h7.ctx.close();
}

/* 9 · Banbe: duyệt #b2, gỡ #b5, không tiền/cổng, không vai dự án */
{
  const b2 = await open(browser, 390, 844, 'admin', 2);
  check('admin #b2: thẻ duyệt hiện', (await b2.page.locator('.adminrev').count()) === 1);
  check('admin #b2: dải nói ngoài dự án', (await b2.page.locator('.adminband').innerText()).toLowerCase().includes('không phải thành viên'));
  check('admin #b2: không có nút nhắc chủ', !(await b2.page.locator('[data-remind]').isVisible()));
  await b2.page.locator('[data-adm-approve]').click();
  check('admin #b2: duyệt 1 bấm', await b2.page.locator('[data-adm-approve]').isDisabled());
  await b2.page.locator('[data-adm-return-open]').click();
  check('admin #b2: trả lại cần lý do', await b2.page.locator('[data-adm-return-go]').isDisabled());
  await b2.page.locator('[data-adm-reason]').fill('Cần 3 ảnh');
  check('admin #b2: gõ lý do mới mở', !(await b2.page.locator('[data-adm-return-go]').isDisabled()));
  await b2.ctx.close();

  const b5 = await open(browser, 390, 844, 'admin', 5);
  check('admin #b5: thấy khối Quản lý sự kiện', (await b5.page.locator('section[aria-labelledby="st-admin-side"]').isVisible()));
  check('admin #b5: thấy nút xoá vĩnh viễn', (await b5.page.locator('[data-confirm-open="purge"]').isVisible()));
  check('admin #b5: nút xin xem lại của host bị ẩn', !(await b5.page.locator('.st-card-alert [data-restore]').isVisible()));
  check('admin #b5: có lý do thay nút', (await b5.page.locator('.rg').innerText()).includes('Banbe'));
  await b5.ctx.close();

  const b8 = await open(browser, 390, 844, 'admin', 8);
  check('admin #b8: không thấy tiền', !(await b8.page.locator('[data-money]').isVisible() && await b8.page.locator('[data-mx]').isVisible()));
  check('admin #b8: nói không thấy tiền host', (await b8.page.locator('.rg').first().innerText()).includes('không xem tiền của host'));
  check('admin #b8: không cổng', (await b8.page.locator('[data-door-scan]').count()) === 0 && (await b8.page.locator('.door').count()) === 0);
  await b8.ctx.close();

  const b6 = await open(browser, 834, 1194, 'admin', 6);
  check('admin #b6: cột Banbe cuối bảng', (await b6.page.locator('.st-matrix thead th').last().innerText()) === 'Banbe');
  check('admin #b6: nói Banbe không phải vai dự án', (await b6.page.locator('.adminnote').first().innerText()).includes('projectRoleMatrix'));
  check('admin #b6: nói quyền nền tảng', (await b6.page.locator('.rgtabs-card').first().innerText()).toLowerCase().includes('quyền nền tảng'));
  await b6.ctx.close();

  const b9 = await open(browser, 390, 844, 'admin', 9);
  check('admin #b9: có hồ sơ tranh chấp', (await b9.page.locator('.admindispute').count()) === 1);
  check('admin #b9: không thấy khoản tiền', !(await b9.page.locator('[data-claims="E"]').isVisible()));
  await b9.ctx.close();
}

/* 10 · tiền đúng đơn vị; không trộn ký hiệu */
{
  const { ctx, page } = await open(browser, 390, 844, 'host', 4);
  const money = await page.evaluate(() => ({
    usd1: window.bbMoney(2500, 'usd'),
    usd2: window.bbMoney(380000, 'usd'),
    vnd1: window.bbMoney(380000, 'vnd'),
    vnd0: window.bbMoney(0, 'vnd'),
    texts: [
      ...[...document.querySelectorAll('.st[data-step="4"] .rf-amt b')].map((e) => e.textContent.trim()),
      ...[...document.querySelectorAll('[data-money] dd')].map((e) => (e.firstChild ? e.firstChild.textContent.trim() : '')),
    ].filter(Boolean),
  }));
  check('USD 2500 = $25.00', money.usd1 === '$25.00', money.usd1);
  check('USD 380000 = $3,800.00', money.usd2 === '$3,800.00', money.usd2);
  check('VND 380000 = 380.000₫', money.vnd1 === '380.000₫', money.vnd1);
  check('VND 0 = 0₫', money.vnd0 === '0₫', money.vnd0);
  check('mọi chuỗi tiền đúng dạng', money.texts.every((t) => /^(\d{1,3}(\.\d{3})*₫|\$[\d,]+\.\d{2})$/.test(t)), money.texts.join(' | '));
  check('không có $ lẫn ₫', !money.texts.some((t) => t.includes('$') && t.includes('₫')), money.texts.join(' | '));
  await ctx.close();
}

/* 11 · đổi vai: 1 bấm, state không đổi; deep link ?role giữ đúng */
{
  const { ctx, page } = await open(browser, 1440, 900, 'manager', 8, { embed: false });
  check('đổi vai: đang ở Manager #b8', (await page.locator('[data-rb]').getAttribute('data-role')) === 'manager');
  await page.locator('[data-role-switch] [data-role="finance"]').click();
  await page.waitForTimeout(120);
  check('đổi vai 1 bấm: sang Finance', (await page.locator('[data-rb]').getAttribute('data-role')) === 'finance');
  check('đổi vai: state vẫn #b8', (await page.locator('.st:not([hidden])').getAttribute('data-step')) === '8');
  check('đổi vai: URL giữ role + state', page.url().includes('role=finance') && page.url().includes('#b8'), page.url());
  await page.locator('[data-rb] [data-role-menu]').click();
  check('menu vai: 8 lựa chọn', (await page.locator('[data-role-pick]').count()) === 8);
  await page.locator('[data-role-pick="helper"]').click();
  await page.waitForTimeout(120);
  check('menu vai: sang Helper, state không đổi', (await page.locator('[data-rb]').getAttribute('data-role')) === 'helper' && (await page.locator('.st:not([hidden])').getAttribute('data-step')) === '8');
  await ctx.close();

  const deep = await open(browser, 390, 844, 'lane', 9);
  check('deep link ?role=lane#b9', (await deep.page.locator('[data-rb]').innerText()).includes('Lane lead') && (await deep.page.locator('.st:not([hidden])').getAttribute('data-step')) === '9');
  await deep.ctx.close();
}

/* 12 · trong màn tự đổi state: dải vai đi theo; Làm lại về Host #b1 */
{
  const { ctx, page } = await open(browser, 390, 844, 'host', 1, { embed: false });
  await page.locator('[data-send]').click();
  await page.waitForTimeout(160);
  check('gửi duyệt: sang #b2', (await page.locator('.st:not([hidden])').getAttribute('data-step')) === '2');
  check('gửi duyệt: dải vai vẫn ở màn mới', (await page.locator('.st:not([hidden]) [data-rb]').count()) === 1);
  await page.locator('[data-reset]').click();
  await page.waitForTimeout(180);
  check('Làm lại: về #b1', (await page.locator('.st:not([hidden])').getAttribute('data-step')) === '1');
  check('Làm lại: về vai Host', (await page.locator('[data-rb]').getAttribute('data-role')) === 'host');
  await ctx.close();
}

/* 13 · không nút nào dẫn tới việc bị chặn mà không nói vì sao */
{
  for (const [role, step] of [['manager', 1], ['manager', 2], ['manager', 5], ['lane', 3], ['helper', 7], ['admin', 1], ['admin', 7]]) {
    const { ctx, page } = await open(browser, 390, 844, role, step);
    const state = await page.evaluate(() => {
      const sec = document.querySelector('.st:not([hidden])');
      const gates = [...sec.querySelectorAll('.rg')].map((g) => g.innerText).join(' ');
      const dead = [...sec.querySelectorAll('button')].filter((b) => {
        if (b.closest('.rb') || b.closest('.bb-bar') || b.closest('.bb-states')) return false;
        const visible = !!(b.offsetWidth || b.offsetHeight);
        if (b.textContent.trim() === 'Mở máy quét') return false;
        return visible && b.disabled && !b.closest('.st-confirm') && !b.hasAttribute('data-door-scan') && !b.hasAttribute('data-cancel-event') && !b.hasAttribute('data-withdraw') && !b.hasAttribute('data-purge') && !b.hasAttribute('data-adm-return-go') && !b.hasAttribute('data-mx-yes');
      }).map((b) => b.textContent.trim());
      return { gates, dead, gateCount: sec.querySelectorAll('.rg').length };
    });
    check(`${role} #b${step}: có lời giải thích`, state.gateCount > 0, JSON.stringify(state).slice(0, 160));
    check(`${role} #b${step}: không nút chết im lặng`, state.dead.length === 0, state.dead.join(' | '));
    await ctx.close();
  }
}

/* 14 · link sang cụm khác sống */
{
  const { ctx, page } = await open(browser, 390, 844, 'host', 1);
  const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href^="../"]')].map((a) => a.getAttribute('href')));
  check('có ít nhất 1 link sang cụm khác', hrefs.some((h) => h.includes('../event/')), hrefs.join(' | '));
  let alive = 0;
  for (const h of [...new Set(hrefs.filter((x) => x.includes('../event/')))]) {
    const res = await fetch(new URL(h, BASE).toString());
    if (res.status === 200) alive += 1;
    else check(`link ${h} trả 200`, false, String(res.status));
  }
  check('link sự kiện mở được', alive >= 1, alive);
  await ctx.close();
}

await browser.close();
console.log(`\n${results.length - failures}/${results.length} kiểm tra đạt${failures ? ` · ${failures} lỗi` : ''}`);
process.exit(failures ? 1 : 0);
