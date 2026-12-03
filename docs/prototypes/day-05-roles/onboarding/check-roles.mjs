// Kiểm lớp vai của cụm onboarding (ngày 5) ở 390 và 1440.
//   npx --yes serve docs/prototypes -l 4173
//   BASE=http://127.0.0.1:4173/day-05-roles/onboarding/index.html \
//     node docs/prototypes/day-05-roles/onboarding/check-roles.mjs
//
// Mỗi vai phải: giữ đủ 9 section V3, đổi chữ/trạng thái ở màn 1 · 7 · 8 · 9,
// không tràn ngang, không lỗi console, không ảnh gãy, và không nút nào mở
// hành động bị khoá mà thiếu lý do ngay trong khối.
import { chromium } from 'playwright';

const BASE = process.env.BASE || process.env.BB_BASE || 'http://127.0.0.1:4173/day-05-roles/onboarding/index.html';
const SIZES = { 390: [390, 844], 834: [834, 1194], 1194: [1194, 834], 1440: [1440, 900] };
const ROLES = ['guest', 'member', 'host', 'team', 'admin'];
const STEPS = [1, 7, 8, 9];

let pass = 0;
const fails = [];
const ok = (cond, label) => {
  if (cond) pass += 1;
  else fails.push(label);
};

const url = (role, step, extra = '') =>
  `${BASE}?role=${role}&team=finance&step=${step}&embed=1&capture=1${extra}`;

const browser = await chromium.launch();
try {
  for (const [size, [w, h]] of Object.entries(SIZES)) {
    for (const role of ROLES) {
      for (const step of STEPS) {
        const context = await browser.newContext({
          viewport: { width: w, height: h },
          deviceScaleFactor: 1,
          colorScheme: 'light',
          locale: 'vi-VN',
          timezoneId: 'Asia/Ho_Chi_Minh',
          reducedMotion: 'reduce',
        });
        const page = await context.newPage();
        const errors = [];
        page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
        page.on('pageerror', (e) => errors.push(String(e)));
        const responses = [];
        page.on('response', (r) => { if (r.status() >= 400) responses.push(`${r.status()} ${r.url()}`); });

        process.stdout.write(`· ${size} ${role} b${step}\n`);
        await page.goto(url(role, step), { waitUntil: 'load', timeout: 30000 });
        await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 30000 });
        await page.waitForTimeout(150);

        const data = await page.evaluate(() => {
          const screen = document.querySelector('.bb-screen');
          const visible = [...document.querySelectorAll('[data-step]')].filter((s) => !s.hidden);
          const q = (sel) => document.querySelector(sel);
          const text = (sel) => (q(sel) ? q(sel).textContent.trim().replace(/\s+/g, ' ') : '');
          const step1 = q('[data-step="1"]');
          const step7 = q('[data-step="7"]');
          const step8 = q('[data-step="8"]');
          const step9 = q('[data-step="9"]');
          const hosting = q('[data-toggle="hosting"]');
          const gate = q('[data-role-gate]');
          const session = q('[data-role-session]');
          const loginCard = q('[data-step="8"] .login-card');
          const fin = q('[data-role-finish]');
          const gateRect = gate ? gate.getBoundingClientRect() : null;
          const footRect = q('[data-step="7"] .ob-foot')?.getBoundingClientRect();
          return {
            gateWhole: !!(gateRect && footRect && gateRect.bottom <= footRect.top + 1),
            sections: document.querySelectorAll('[data-step]').length,
            visible: visible.length,
            roleChip: text('[data-role-chip]'),
            roleLine: text('[data-role-line]'),
            roleLens: screen.dataset.roleLens,
            wTitle: text('[data-step="1"] .w-title'),
            wNote: text('[data-role-note]'),
            skip: text('[data-skip-label]'),
            gateVisible: !!gate && !gate.hidden,
            gateText: gate ? gate.textContent.trim().replace(/\s+/g, ' ') : '',
            hostingDisabled: hosting ? hosting.disabled : null,
            hostingChecked: hosting ? hosting.getAttribute('aria-checked') : null,
            loginVisible: !!loginCard && !loginCard.hidden,
            sessionVisible: !!session && !session.hidden,
            sessionText: session ? session.textContent.trim().replace(/\s+/g, ' ') : '',
            loginTitle: text('#ob-h1-8'),
            finPrimary: fin && fin.querySelector('.btn-primary') ? fin.querySelector('.btn-primary').textContent.trim() : '',
            finPrimaryHref: fin && fin.querySelector('.btn-primary') ? fin.querySelector('.btn-primary').getAttribute('href') : '',
            finText: fin ? fin.textContent.trim().replace(/\s+/g, ' ') : '',
            roleDd: text('[data-role-dd]'),
            overflow: screen ? screen.scrollWidth > screen.clientWidth + 1 : true,
            brokenImgs: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
            step1Visible: !!step1 && !step1.hidden,
            step7Visible: !!step7 && !step7.hidden,
            step8Visible: !!step8 && !step8.hidden,
            step9Visible: !!step9 && !step9.hidden,
          };
        });

        const tag = `${size} ${role} b${step}`;
        ok(data.sections === 9, `${tag}: 9 section`);
        ok(data.visible === 1, `${tag}: đúng 1 màn hiện`);
        ok(data.roleLens === role, `${tag}: data-role-lens=${role}`);
        ok(!data.overflow, `${tag}: không tràn ngang`);
        ok(data.brokenImgs === 0, `${tag}: ảnh không gãy`);
        ok(errors.length === 0, `${tag}: console sạch (${errors[0] || ''})`);
        ok(responses.length === 0, `${tag}: không request 4xx/5xx (${responses[0] || ''})`);
        ok(data.roleLine.length > 20, `${tag}: dải vai có lý do`);
        ok(data.roleChip.length > 0, `${tag}: dải vai có tên vai`);

        if (step === 1) {
          ok(data.step1Visible, `${tag}: màn chào hiện`);
          ok(data.wTitle.length > 10, `${tag}: chữ chào`);
          ok(data.wNote.length > 30, `${tag}: ghi chú quyền bỏ qua`);
          ok(data.skip.length > 8, `${tag}: nhãn bỏ qua theo vai`);
        }
        if (step === 7) {
          ok(data.step7Visible, `${tag}: consent tổ chức hiện`);
          ok(data.gateVisible, `${tag}: khối lý do hiện`);
          ok(/vì sao|lý do/i.test(data.gateText), `${tag}: gate nói vì sao`);
          ok(data.gateWhole, `${tag}: lý do không bị footer che`);
          ok(data.hostingDisabled === (role !== 'member'), `${tag}: công tắc khoá đúng vai`);
          if (role === 'host') ok(data.hostingChecked === 'true', `${tag}: host thấy đang bật`);
        }
        if (step === 8) {
          ok(data.step8Visible, `${tag}: màn đăng nhập hiện`);
          ok(data.loginVisible === (role === 'guest'), `${tag}: khách nhập, người có phiên không`);
          ok(data.sessionVisible === (role !== 'guest'), `${tag}: phiên hiện đúng vai`);
          if (role !== 'guest') ok(data.sessionText.length > 30, `${tag}: phiên nói rõ quyền`);
        }
        if (step === 9) {
          ok(data.step9Visible, `${tag}: màn xong hiện`);
          ok(data.roleDd === '', `${tag}: bảng tóm tắt không lặp vai`);
          ok(data.finPrimary.length > 0, `${tag}: CTA cuối`);
          ok(/admin/i.test(data.finText) === (role === 'admin'), `${tag}: chỉ admin thấy lý do admin`);
        }
        await context.close();
      }
    }
  }

  // Ba vai phải thật sự khác nhau ở chữ chào + CTA cuối.
  const shots = {};
  for (const role of ['guest', 'member', 'host']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(url(role, 1), { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    const one = await page.evaluate(() => ({
      title: document.querySelector('[data-step="1"] .w-title').textContent.trim(),
      skip: document.querySelector('[data-skip-label]').textContent.trim(),
    }));
    await page.goto(url(role, 9), { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    const nine = await page.evaluate(() => {
      const fin = document.querySelector('[data-role-finish]');
      return {
        cta: fin.querySelector('.btn-primary').textContent.trim(),
        href: fin.querySelector('.btn-primary').getAttribute('href'),
      };
    });
    shots[role] = { ...one, ...nine };
    await context.close();
  }
  ok(new Set(Object.values(shots).map((s) => `${s.title}|${s.skip}`)).size === 3, 'ba vai khác chữ chào + quyền bỏ qua');
  ok(new Set(Object.values(shots).map((s) => `${s.cta}|${s.href}`)).size === 3, 'ba vai khác CTA cuối');
  ok(shots.guest.cta.startsWith('Vào Home'), 'khách vào Home');
  ok(shots.host.cta.includes('Hosting'), 'host vào Hosting');

  // Bốn vai trong team: gate phải gọi đúng tên vai, không chỉ đổi màu.
  for (const [team, label] of [['manager', 'Manager'], ['finance', 'Finance'], ['lane', 'Lane lead'], ['helper', 'Helper']]) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`${BASE}?role=team&team=${team}&step=7&embed=1`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    const gate = await page.evaluate(() => ({
      text: document.querySelector('[data-role-gate]').textContent.replace(/\s+/g, ' '),
      locked: document.querySelector('[data-toggle=hosting]').disabled,
      chip: document.querySelector('[data-role-chip]').textContent.trim(),
    }));
    ok(gate.text.includes('Không cần chế độ tổ chức'), `team ${team}: gate nói vì sao`);
    ok(gate.locked, `team ${team}: công tắc khoá`);
    ok(gate.chip === label, `team ${team}: chip đúng vai`);
    await context.close();
  }

  // Admin: lý do hiện ngay trong dải vai, không phải suy ra từ màu.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`${BASE}?role=admin&step=9&embed=1`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    const why = await page.evaluate(() => document.querySelector('[data-role-why]').textContent.trim());
    ok(/^Lý do:/.test(why), 'admin: dải vai nói lý do hiện');
    await context.close();
  }

  // Đủ 9 state V3 ở khách: mỗi #bN mở đúng màn, có tiêu đề, không tràn, không lỗi.
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    for (let step = 1; step <= 9; step += 1) {
      await page.goto(`${BASE}?role=guest&step=${step}&embed=1`, { waitUntil: 'load' });
      await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
      const r = await page.evaluate(() => {
        const on = [...document.querySelectorAll('[data-step]')].filter((s) => !s.hidden);
        const h = on[0] ? on[0].querySelector('h1') : null;
        const screen = document.querySelector('.bb-screen');
        return {
          n: on.length,
          step: on[0] ? on[0].dataset.step : null,
          heading: h ? h.textContent.trim() : '',
          overflow: screen.scrollWidth > screen.clientWidth + 1,
        };
      });
      ok(r.n === 1 && Number(r.step) === step, `V3 b${step}: đúng một màn`);
      ok(r.heading.length > 0, `V3 b${step}: có tiêu đề`);
      ok(!r.overflow, `V3 b${step}: không tràn ngang`);
    }
    ok(errors.length === 0, `V3 9 bước: console sạch (${errors[0] || ''})`);
    await context.close();
  }

  // Bộ chuyển vai ở stage: bấm là đổi tại chỗ, không nhảy màn.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`${BASE}?role=guest&step=7`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    await page.click('[data-role="host"]');
    await page.waitForTimeout(150);
    const host = await page.evaluate(() => ({ step: window.BBStage.step, chip: document.querySelector('[data-role-chip]').textContent.trim(), url: location.search }));
    ok(host.step === 7, 'đổi vai không nhảy màn');
    ok(host.chip === 'Host', 'bấm Host đổi chip');
    ok(/role=host/.test(host.url), 'đổi vai ghi vào URL');
    await page.click('[data-role="team"]');
    await page.waitForTimeout(120);
    ok(await page.evaluate(() => !document.querySelector('[data-team-switch]').hidden), 'chọn Team hiện hàng 4 vai');
    await page.click('[data-team-role="lane"]');
    await page.waitForTimeout(120);
    ok(await page.evaluate(() => document.querySelector('[data-role-chip]').textContent.trim()) === 'Lane lead', 'chọn Lane lead đổi chip');
    await page.click('[data-role="guest"]');
    await page.waitForTimeout(120);
    await page.click('[data-testid="gate-signin"]');
    await page.waitForTimeout(180);
    const after = await page.evaluate(() => ({ step: window.BBStage.step, card: !document.querySelector('[data-step="8"] .login-card').hidden }));
    ok(after.step === 8 && after.card, 'gate “Đăng nhập để bật” sang màn 8');
    await context.close();
  }

  // Deep link #b7 và Làm lại.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${BASE}?role=member&embed=1#b7`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
  const deep = await page.evaluate(() => ({
    step: window.BBStage.step,
    gate: !document.querySelector('[data-role-gate]').hidden,
    role: document.querySelector('.bb-screen').dataset.roleLens,
  }));
  ok(deep.step === 7, 'deep link #b7 mở bước 7');
  ok(deep.gate, '#b7 có khối lý do');
  ok(deep.role === 'member', 'deep link giữ vai member');
  await page.evaluate(() => window.BBStage.reset());
  await page.waitForTimeout(80);
  const after = await page.evaluate(() => ({
    step: window.BBStage.step,
    role: document.querySelector('.bb-screen').dataset.roleLens,
    chip: document.querySelector('[data-role-chip]').textContent.trim(),
    stored: sessionStorage.getItem('bb:onboarding:role'),
  }));
  ok(after.step === 1, 'Làm lại về bước 1');
  ok(after.role === 'guest' && after.chip === 'Khách', 'Làm lại trả vai về Khách');
  ok(!after.stored, 'Làm lại xoá vai đã lưu');
  await context.close();
} finally {
  await browser.close();
}

console.log(`\n${pass} pass · ${fails.length} fail`);
if (fails.length) {
  console.log(fails.map((f) => `✗ ${f}`).join('\n'));
  process.exit(1);
}
console.log('✓ lớp vai: 3 vai nhìn thấy được · gate nói vì sao · đủ 9 state V3');
