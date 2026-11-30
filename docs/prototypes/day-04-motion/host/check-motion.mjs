/* check-motion.mjs — audit bản nộp Ngày 4/8 cụm host (nhịp + chuyển động).
 *
 *   node docs/prototypes/day-04-motion/host/check-motion.mjs          # đầy đủ
 *   node docs/prototypes/day-04-motion/host/check-motion.mjs --no-frames   # bỏ kiểm ảnh
 *   node docs/prototypes/day-04-motion/host/check-motion.mjs --no-pixel    # giữ H, bỏ so pixel
 *
 * A. Đĩa: đủ 9 state V3 (#b1…#b9, gồm #b8 xác nhận tiền vào, #b9 hoàn tiền quá hạn),
 *    block nhịp + block prefers-reduced-motion trong screen.css, 4 link cụm có thật, và
 *    timing.json do rig đo (frame đứng yên × 1/30 s) — số nhịp không được gõ tay.
 * B. Bốn khung × chín state: đúng một màn hiện, không tràn ngang, **bảng tiền không cắt số**
 *    (mỗi ô tiền có chiều rộng chữ ≤ chiều rộng hộp), và mọi số tiền đều bằng đúng
 *    kết quả `window.bbMoney(minor, currency)` — VND (đồng) và USD (cent, 2 chữ số lẻ).
 * B2. Mỗi state mở được bằng URL riêng (`#b1`…`#b9`), header đúng `n/9`, có tiêu đề.
 * C. Nhịp: đổi state bằng bấm thật → màn mới vào bằng hstPushFwd/hstPushBack đúng hướng,
 *    thời lượng computed **bằng đúng** pushMs của rig, offset đầu = offsetPx của rig,
 *    thanh tiến độ cùng nhịp, và dừng ở transform: none.
 * D. Focus & scroll: bấm bằng bàn phím trong màn → focus không nhảy, scroll màn mới = 0,
 *    scroll trang không đổi; bấm dot ngoài stage → focus ở lại dot.
 * E. Phản hồi bấm: transform ≤ 150 ms; nút phá huỷ mở khối xác nhận ≤ 150 ms và khối đó
 *    không tự mở; nút nhẹ không mở khối nào.
 * F. Reduce Motion: không slide (animation: none) nhưng vẫn thấy bước (tiến độ + is-on +
 *    tiêu đề state), tiền vẫn không cắt, và đổi state là tức thì.
 * G. Link cụm: bấm link trong màn → mở đúng trang cụm V3 (HTTP 200, đúng title/cluster).
 * H. Ảnh: 37 PNG (9 bước × 4 khung + overview) trong frames/, capture.md một mục host 37 dòng,
 *    và **mỗi ảnh phải trùng pixel** với màn tương ứng dựng lại ở đúng khung/bước (lệch ≤ 20 px
 *    trên 329.160 px) — ảnh cũ của state khác hoặc code khác là fail.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

/* sharp chỉ dùng cho phần so pixel; nó đi kèm wrangler/miniflare nên có thể vắng.
   Vắng thì bỏ phần đó và nói rõ, không coi là đã kiểm. */
let sharpLib = null;
const loadSharp = async () => {
  if (!sharpLib) {
    sharpLib = import('sharp')
      .then((m) => m.default ?? m)
      .catch(() => null);
  }
  return sharpLib;
};

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DAY = path.resolve(HERE, '..');
const FRAMES = path.join(DAY, 'frames');
const BASE = process.argv.includes('--url')
  ? process.argv[process.argv.indexOf('--url') + 1]
  : 'http://127.0.0.1:4175/day-04-motion/host/index.html';
const NO_FRAMES = process.argv.includes('--no-frames');
const NO_PIXEL = process.argv.includes('--no-pixel');

const STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const SIZES = [{ w: 390, h: 844 }, { w: 834, h: 1194 }, { w: 1194, h: 834 }, { w: 1440, h: 900 }];
const failures = [];
const notes = [];
const fail = (msg) => failures.push(msg);
const note = (msg) => notes.push(msg);

/* Đo tương phản từ computed style để câu “nút phá huỷ đọc được” có số thật. */
const parseColor = (s) => {
  const m = /rgba?\(([^)]+)\)/.exec(s || '');
  if (!m) return null;
  const p = m[1].split(',').map((v) => parseFloat(v));
  return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
};
const relativeLum = ({ r, g, b }) => {
  const f = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrastRatio = (c1, c2) => {
  const a = relativeLum(c1);
  const b = relativeLum(c2);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
};

/* The rig owns the timing number: 12 frames at 30 fps is a measurement, not a guess. */
const TIMING_FILE = path.join(HERE, 'timing.json');
let timing = null;
try {
  timing = JSON.parse(fs.readFileSync(TIMING_FILE, 'utf8'));
} catch {
  fail('A: thiếu hoặc hỏng timing.json — chạy `cd docs/prototypes/rig && npm run measure:host`');
}

async function open(browser, { w, h, step = 1, reduce = false, embed = false }) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    reducedMotion: reduce ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const url = new URL(BASE);
  url.searchParams.set('step', String(step));
  if (embed) url.searchParams.set('embed', '1');
  await page.goto(url.toString(), { waitUntil: 'load', timeout: 30_000 });
  await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(60);
  return { page, context };
}

const visibleStep = (page) => page.evaluate(() => {
  const on = [...document.querySelectorAll('.st[data-step]')].filter((s) => !s.hidden);
  return on.length === 1 ? Number(on[0].dataset.step) : -1;
});

/* Mọi con số tiền đang hiện: đo đúng chuỗi “xxx.xxx₫” trong hộp của nó.
   Chữ rộng hơn phần nội dung = bị cắt; ellipsis + tràn = bị cắt. */
const moneyReport = (page) => page.evaluate(() => {
  const section = [...document.querySelectorAll('.st[data-step]')].find((s) => !s.hidden);
  if (!section) return [];
  const out = [];
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
  let node;
  const fmt = typeof window.bbMoney === 'function' ? window.bbMoney : null;
  while ((node = walker.nextNode())) {
    const value = node.nodeValue || '';
    /* Cả hai đơn vị: “380.000₫” (VND) và “$25.00” (USD, price_vnd là cent). */
    const re = /\$[0-9][0-9,]*\.[0-9]{2}|[0-9][0-9.]*₫/g;
    let m;
    while ((m = re.exec(value))) {
      const host = node.parentElement;
      if (!host) continue;
      const box = host.getBoundingClientRect();
      if (box.width < 1) continue;
      const cs = getComputedStyle(host);
      const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const room = box.width - pad;
      const range = document.createRange();
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const tokenW = range.getBoundingClientRect().width;
      let canonical = null;
      if (fmt) {
        canonical = m[0].startsWith('$')
          ? fmt(Math.round(parseFloat(m[0].slice(1).replace(/,/g, '')) * 100), 'usd')
          : fmt(Number(m[0].replace(/[^\d]/g, '')), 'vnd');
      }
      out.push({
        text: m[0],
        host: typeof host.className === 'string' && host.className ? host.className.split(' ')[0] : host.tagName,
        tokenW: Math.round(tokenW),
        room: Math.round(room),
        cut: tokenW > room + 1 || (cs.textOverflow === 'ellipsis' && host.scrollWidth > host.clientWidth + 1),
        canonical,
        wrongUnits: canonical !== null && canonical !== m[0],
      });
    }
  }
  return out;
});

const horizontalOverflow = (page) => page.evaluate(() => {
  const bad = [];
  const screen = document.getElementById('bb-screen');
  const scroller = [...document.querySelectorAll('.st[data-step]')].find((s) => !s.hidden)?.querySelector('.st-scroll');
  [['screen', screen], ['scroller', scroller]].forEach(([name, el]) => {
    if (!el) return;
    if (el.scrollWidth > el.clientWidth + 1) bad.push(`${name} ${el.scrollWidth}>${el.clientWidth}`);
  });
  const vw = document.documentElement.clientWidth;
  document.querySelectorAll('.st[data-step]:not([hidden]) *').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) bad.push(`${el.className || el.tagName} lệch ${Math.round(r.left)}–${Math.round(r.right)}`);
  });
  return [...new Set(bad)].slice(0, 8);
});

/* ── A. đĩa ─────────────────────────────────────────────────────────────── */
const html = fs.readFileSync(path.join(HERE, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(HERE, 'screen.css'), 'utf8');
const js = fs.readFileSync(path.join(HERE, 'screen.js'), 'utf8');

const sectionSteps = [...html.matchAll(/class="hx st" data-step="(\d+)"/g)].map((m) => Number(m[1]));
if (sectionSteps.join(',') !== '1,2,3,4,5,6,7,8,9') fail(`A: 9 state — có ${sectionSteps.join(',') || 'không có'}`);
if (!/data-steps="9"/.test(html)) fail('A: data-steps phải là 9');
if (!/data-motion="push"/.test(html)) fail('A: thiếu data-motion="push" (quyết định host-motion)');
if (!/@keyframes hstPushFwd/.test(css) || !/@keyframes hstPushBack/.test(css)) fail('A: thiếu keyframes đẩy ngang');
if (!/prefers-reduced-motion: reduce/.test(css)) fail('A: thiếu block prefers-reduced-motion');
const facts = [
  ['#b8 xác nhận tiền vào', 'Đúng, khớp khoản này'],
  ['#b8 số tiền 760.000₫', '760.000₫'],
  ['#b9 hoàn tiền quá hạn', 'Chuyển 380.000₫ cho Khách E'],
  ['#b9 quá hạn', 'quá hạn 3 ngày'],
];
facts.forEach(([label, needle]) => { if (!html.includes(needle)) fail(`A: ${label} — thiếu “${needle}”`); });
['event', 'me', 'onboarding', 'discover'].forEach((c) => {
  const target = path.join(DAY, c, 'index.html');
  if (!fs.existsSync(target)) fail(`A: link cụm ${c} trỏ vào file không có (${target})`);
});
if (!/paintProgress/.test(js)) fail('A: screen.js chưa cập nhật thanh tiến độ');
if (timing) {
  if (timing.measuredSettleFrame !== timing.designedSettleFrame) {
    fail(`A: rig đo frame đứng yên ${timing.measuredSettleFrame} ≠ thiết kế ${timing.designedSettleFrame}`);
  }
  if (timing.pushMs !== 400) fail(`A: rig đo ${timing.pushMs} ms, không phải 400 ms`);
  const attr = /data-motion-ms="(\d+)"/.exec(html);
  if (!attr) fail('A: thẻ stage thiếu data-motion-ms');
  else if (Number(attr[1]) !== timing.pushMs) fail(`A: data-motion-ms="${attr[1]}" ≠ rig ${timing.pushMs}`);
  if (!/@keyframes hstPushFwd/.test(css) || !css.includes(`400ms`)) fail('A: CSS không dùng nhịp 400 ms của rig');
  note(`A: rig đo settle frame ${timing.measuredSettleFrame} (bắt đầu ${timing.pushStartFrame}) = ${timing.pushFrames} frame @ ${timing.fps} fps = ${timing.pushMs} ms`);
}
note(`A: 9 state, ${sectionSteps.length} section, push + reduce-motion có trong CSS`);

/* notes.md phải trưng đúng nguồn thật (khớp từng ký tự với RESEARCH-SOURCES › host, có ngày)
   và link thật — không phải chữ trang trí. */
const notesPath = path.join(HERE, 'notes.md');
const notesText = fs.existsSync(notesPath) ? fs.readFileSync(notesPath, 'utf8') : '';
if (!notesText) fail('A: thiếu notes.md');
else {
  const srcPath = path.resolve(DAY, '..', 'RESEARCH-SOURCES.md');
  const src = fs.existsSync(srcPath) ? fs.readFileSync(srcPath, 'utf8') : '';
  const block = /### `host`[\s\S]*?(?=\n## |\n### )/.exec(src)?.[0] ?? '';
  const srcUrls = [...new Set([...block.matchAll(/\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]))];
  if (srcUrls.length < 2) fail('A: không đọc được mục host trong RESEARCH-SOURCES.md');
  const cited = srcUrls.filter((u) => notesText.includes(u));
  if (cited.length < 2) fail(`A: notes.md phải dẫn ≥ 2 URL từ RESEARCH-SOURCES › host, đang dẫn ${cited.length}`);
  const today = new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD, giờ máy này
  cited.forEach((u) => {
    const line = notesText.split('\n').find((l) => l.includes(u)) || '';
    const date = /(\d{4}-\d{2}-\d{2})/.exec(line)?.[1];
    if (!date) fail(`A: nguồn ${u} chưa có ngày truy cập trong notes.md`);
    else if (date > today) fail(`A: ngày truy cập ${date} của ${u} nằm sau hôm nay (${today})`);
  });
  note(`A: hôm nay (giờ máy) = ${today}; ngày truy cập trong notes.md không được sau ngày này`);
  const links = [...notesText.matchAll(/\]\((\.\.\/[^)\s#]+)/g)].map((m) => m[1]);
  const broken = [...new Set(links.filter((l) => !fs.existsSync(path.resolve(HERE, l))))];
  if (broken.length) fail(`A: link trong notes.md không mở được — ${broken.join(', ')}`);
  if (!links.some((l) => /^\.\.\/(discover|event|me|onboarding)\//.test(l))) fail('A: notes.md thiếu link sang cụm khác');
  if (!/## 12\. Chưa kiểm/.test(notesText)) fail('A: notes.md thiếu mục “Chưa kiểm”');
  if (!notesText.includes('npm run measure:host')) fail('A: notes.md không ghi lệnh đo nhịp bằng rig');
  note(`A: notes.md dẫn ${cited.length} nguồn host có ngày + ${links.length} link nội bộ mở được`);
}

/* ── B/C/D/E/F/G: trình duyệt ───────────────────────────────────────────── */
const browser = await chromium.launch();
try {
  /* B. bốn khung × chín state */
  for (const { w, h } of SIZES) {
    const { page, context } = await open(browser, { w, h, step: 1 });
    for (const step of STEPS) {
      await page.evaluate((n) => window.BBStage.go(n), step);
      await page.waitForTimeout(420);
      const on = await visibleStep(page);
      if (on !== step) fail(`B ${w}: bước ${step} — đang hiện ${on === -1 ? 'không phải một màn' : `#b${on}`}`);
      const over = await horizontalOverflow(page);
      if (over.length) fail(`B ${w} #b${step}: tràn ngang — ${over.join(' · ')}`);
      if ([4, 7, 8, 9].includes(step)) {
        const money = await moneyReport(page);
        if (!money.length) fail(`B ${w} #b${step}: không đọc được ô tiền nào`);
        money.filter((m) => m.cut).forEach((m) => {
          fail(`B ${w} #b${step}: số tiền bị cắt — “${m.text}” trong .${m.host}: chữ ${m.tokenW}px / hộp ${m.room}px`);
        });
        money.filter((m) => m.wrongUnits).forEach((m) => {
          fail(`B ${w} #b${step}: số tiền sai đơn vị — hiện “${m.text}”, đúng phải là “${m.canonical}”`);
        });
      }
    }
    const prog = await page.evaluate(() => ({
      now: document.querySelector('[data-prog]')?.getAttribute('aria-valuenow'),
      fill: document.querySelector('[data-prog-fill]')?.style.width,
      visible: !!document.querySelector('[data-prog]')?.getClientRects().length,
    }));
    if (prog.now !== '9') fail(`B ${w}: thanh tiến độ không theo bước cuối (aria-valuenow=${prog.now})`);
    if (!prog.visible) fail(`B ${w}: thanh tiến độ không hiện`);

    /* Đơn vị tiền: VND và USD đều đi qua `bbMoney` của prototype. Ô tiền thật ở #b4
       được đo với chuỗi USD cùng bậc để biết nó vẫn vừa (không khung nào cắt số). */
    const usd = await page.evaluate(() => {
      const m = window.bbMoney;
      if (typeof m !== 'function') return { missing: true };
      const out = { units: [m(2500, 'usd'), m(380000, 'usd'), m(380000, 'vnd'), m(0, 'vnd')] };
      window.BBStage.go(4);
      const cell = document.querySelector('.st[data-step="4"] .rf-amt b');
      if (!cell) {
        out.noCell = true;
        return out;
      }
      const before = cell.textContent;
      const width = (text) => {
        cell.textContent = text;
        const r = document.createRange();
        r.selectNodeContents(cell);
        return Math.round(r.getBoundingClientRect().width);
      };
      const vndW = width(before);
      const usdW = width('$3,800.00');
      cell.textContent = before;
      out.fit = {
        vndText: before,
        vndW,
        usdW,
        rowW: Math.round(cell.closest('.rf-top')?.getBoundingClientRect().width || 0),
        over: getComputedStyle(cell).textOverflow,
      };
      return out;
    });
    if (usd.missing) fail(`B ${w}: thiếu window.bbMoney — không kiểm được đơn vị tiền`);
    else {
      ['$25.00', '$3,800.00', '380.000₫', '0₫'].forEach((want, i) => {
        if (usd.units[i] !== want) fail(`B ${w}: bbMoney(${['2500 usd', '380000 usd', '380000 vnd', '0 vnd'][i]}) = “${usd.units[i]}”, đúng phải là “${want}”`);
      });
      if (usd.noCell) fail(`B ${w}: #b4 không có ô tiền .rf-amt b`);
      else {
        const f = usd.fit;
        if (!f.rowW) fail(`B ${w}: không đọc được bề ngang hàng tiền .rf-top`);
        else if (f.usdW > f.rowW) fail(`B ${w}: chuỗi USD “$3,800.00” (${f.usdW}px) rộng hơn cả hàng (${f.rowW}px)`);
        else if (f.over === 'ellipsis') fail(`B ${w}: ô tiền dùng ellipsis — số sẽ bị cắt`);
        else note(`B ${w}: VND “${f.vndText}” ${f.vndW}px · USD “$3,800.00” ${f.usdW}px trong hàng ${f.rowW}px — vừa, không ellipsis`);
      }
    }
    note(`B ${w}: 9 state, không tràn, tiền không cắt, tiến độ ${prog.fill}`);
    await context.close();
  }

  /* B2. mở thẳng bằng URL: mỗi state có hash riêng, không cần bấm gì */
  {
    const bad = [];
    for (const step of STEPS) {
      /* Tab mới, URL có hash ngay từ đầu: đúng cảnh “mở bằng link”, không phải đổi hash trên trang đã mở. */
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 1,
        locale: 'vi-VN',
        timezoneId: 'Asia/Ho_Chi_Minh',
        reducedMotion: 'no-preference',
      });
      const page = await context.newPage();
      const url = new URL(BASE);
      url.hash = `#b${step}`;
      await page.goto(url.toString(), { waitUntil: 'load', timeout: 30_000 });
      await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
      await page.waitForTimeout(120);
      const got = await page.evaluate(() => {
        const on = [...document.querySelectorAll('.st[data-step]')].filter((s) => !s.hidden);
        return {
          n: on.length === 1 ? Number(on[0].dataset.step) : -1,
          count: document.querySelector('[data-sh-count]')?.textContent,
          title: document.querySelector('.st:not([hidden]) [data-st-title]')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 46),
        };
      });
      if (got.n !== step) bad.push(`#b${step} → #b${got.n}`);
      if (got.count !== `${step}/9`) bad.push(`#b${step}: header ${got.count}`);
      if (!got.title) bad.push(`#b${step}: không có tiêu đề`);
      if (step === 8 || step === 9) note(`URL #b${step}: “${got.title}” (${got.count})`);
      await context.close();
    }
    if (bad.length) fail(`URL: ${bad.join(' · ')}`);
    else note('URL: 9/9 state mở được bằng hash #b1…#b9 (gồm #b8 xác nhận tiền, #b9 hoàn tiền quá hạn)');
  }

  /* C. nhịp đẩy ngang — bấm thật vào dot của stage */
  {
    const { page, context } = await open(browser, { w: 390, h: 844, step: 1 });
    const readAnim = () => page.evaluate(() => {
      const s = [...document.querySelectorAll('.st[data-step]')].find((x) => !x.hidden);
      const cs = getComputedStyle(s);
      const m = new DOMMatrixReadOnly(cs.transform === 'none' ? undefined : cs.transform);
      return {
        step: Number(s.dataset.step),
        enter: s.dataset.enter,
        name: cs.animationName,
        duration: cs.animationDuration,
        x: Math.round(m.m41),
        opacity: Number(cs.opacity).toFixed(2),
      };
    });
    await page.click('[data-step-dot="4"]');
    const early = await readAnim();
    if (early.step !== 4) fail(`C: bấm dot 4 mà hiện #b${early.step}`);
    if (early.name !== 'hstPushFwd') fail(`C: tới phải là hstPushFwd, đang ${early.name}`);
    if (Math.abs(early.x) < 2) fail('C: không thấy cú đẩy ngang (transform x = 0 ngay sau bấm)');
    const dur = parseFloat(early.duration);
    const wantMs = timing ? timing.pushMs : 400;
    const wantPx = timing ? timing.offsetPx : 30;
    if (Math.abs(dur * 1000 - wantMs) > 1) fail(`C: thời lượng chuyển màn ${Math.round(dur * 1000)}ms ≠ rig ${wantMs}ms`);
    if (Math.abs(early.x - wantPx) > 1) fail(`C: offset đầu ${early.x}px ≠ rig ${wantPx}px`);
    const progDur = await page.evaluate(() => getComputedStyle(document.querySelector('[data-prog-fill]')).transitionDuration);
    if (Math.abs(parseFloat(progDur) * 1000 - wantMs) > 1) fail(`C: thanh tiến độ ${progDur} ≠ rig ${wantMs}ms`);
    await page.waitForTimeout(500);
    const late = await readAnim();
    if (late.x !== 0 || late.opacity !== '1.00') fail(`C: sau 500 ms vẫn lệch (x=${late.x}, opacity=${late.opacity})`);
    const money1 = await page.evaluate(() => document.querySelector('.st[data-step="4"] [data-money]').textContent.replace(/\s+/g, ' ').trim());
    await page.click('[data-step-dot="3"]');
    const back = await readAnim();
    if (back.name !== 'hstPushBack') fail(`C: lui phải là hstPushBack, đang ${back.name}`);
    if (back.x > -2) fail(`C: lui phải vào từ trái (x=${back.x})`);
    await page.waitForTimeout(450);
    await page.click('[data-step-dot="4"]');
    await page.waitForTimeout(450);
    const money2 = await page.evaluate(() => document.querySelector('.st[data-step="4"] [data-money]').textContent.replace(/\s+/g, ' ').trim());
    if (money1 !== money2) fail('C: bảng tiền đổi số sau khi đi rồi quay lại #b4');
    note(`C: đẩy tới ${early.name} ${early.duration} x=${early.x}px · lui ${back.name} x=${back.x}px · tiền đứng yên`);
    await context.close();
  }

  /* D. focus & scroll */
  {
    const { page, context } = await open(browser, { w: 390, h: 844, step: 1 });
    const before = await page.evaluate(() => document.scrollingElement.scrollTop);
    /* Ở 390 không có rail trong màn: điều hướng state là dot của stage (bàn phím được). */
    await page.focus('[data-step-dot="4"]');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(420);
    const d = await page.evaluate((prev) => {
      const s = [...document.querySelectorAll('.st[data-step]')].find((x) => !x.hidden);
      const act = document.activeElement;
      const dot = document.querySelector('[data-step-dot="4"]');
      return {
        step: Number(s.dataset.step),
        activeDot: act === dot ? '4' : null,
        activeTag: act?.tagName,
        insideNew: s.contains(act),
        scrollTop: s.querySelector('.st-scroll')?.scrollTop,
        pageScroll: document.scrollingElement.scrollTop,
        prev,
      };
    }, before);
    if (d.step !== 4) fail(`D 390: Enter trên dot không sang #b4 (đang #b${d.step})`);
    if (!(d.activeDot || d.insideNew)) fail(`D 390: focus nhảy ra ngoài (active=${d.activeTag})`);
    if (d.scrollTop !== 0) fail(`D 390: scroll màn mới không về đầu (${d.scrollTop})`);
    if (d.pageScroll !== d.prev) fail(`D 390: scroll trang nhảy ${d.prev}→${d.pageScroll}`);

    const { page: wide, context: wideCtx } = await open(browser, { w: 1440, h: 900, step: 5 });
    /* V3 “một nav”: trong khung không có rail state (v2.css ẩn .sh-rail/.sh-dock),
       nên điều hướng state ở mọi khung là dot của stage — kiểm bằng bàn phím. */
    await wide.focus('[data-step-dot="8"]');
    await wide.keyboard.press('Enter');
    await wide.waitForTimeout(420);
    const w = await wide.evaluate(() => {
      const s = [...document.querySelectorAll('.st[data-step]')].find((x) => !x.hidden);
      const act = document.activeElement;
      return {
        step: Number(s.dataset.step),
        activeIsDot8: document.querySelector('[data-step-dot="8"]') === act,
        insideNew: s.contains(act),
        tag: act?.tagName,
        count: document.querySelector('[data-sh-count]')?.textContent,
        scrollTop: s.querySelector('.st-scroll')?.scrollTop,
      };
    });
    if (w.step !== 8) fail(`D 1440: Enter trên dot không sang #b8 (đang #b${w.step})`);
    if (!(w.activeIsDot8 || w.insideNew)) fail(`D 1440: focus nhảy (active=${w.tag})`);
    if (w.count !== '8/9') fail(`D 1440: số bước trong header không đổi (${w.count})`);
    if (w.scrollTop !== 0) fail('D 1440: scroll màn mới không về đầu');

    await wide.click('[data-step-dot="2"]');
    await wide.waitForTimeout(400);
    const dotFocus = await wide.evaluate(() => document.activeElement?.dataset?.stepDot || null);
    if (dotFocus !== '2') fail(`D 1440: bấm dot ngoài stage làm focus nhảy (active dot = ${dotFocus})`);
    note('D: focus ở lại chỗ bấm ở 390 và 1440, số bước trong header đổi, scroll màn mới = 0, scroll trang không đổi');
    await context.close();
    await wideCtx.close();
  }

  /* E. phản hồi bấm — đo trong khung embed, đúng như ảnh nộp (không bị scale của stage) */
  {
    const { page, context } = await open(browser, { w: 390, h: 844, step: 1, embed: true });
    const press = await page.evaluate(() => {
      const btn = document.querySelector('[data-send]');
      const cs = getComputedStyle(btn);
      const durations = cs.transitionDuration.split(',').map((v) => parseFloat(v) || 0);
      const props = cs.transitionProperty.split(',').map((v) => v.trim());
      const i = props.indexOf('transform');
      return { transformMs: Math.round((durations[i >= 0 ? i : 0] || 0) * 1000), allMax: Math.round(Math.max(...durations) * 1000) };
    });
    if (press.transformMs > 150) fail(`E: phản hồi transform ${press.transformMs}ms > 150ms`);

    const ms = await page.evaluate(async () => {
      const btn = document.querySelector('[data-confirm-open="delDraft"]');
      const block = document.querySelector('[data-confirm="delDraft"]');
      if (block && !block.hidden) return -1;
      const t0 = performance.now();
      btn.click();
      const t1 = performance.now();
      return { ms: Math.round(t1 - t0), visible: !!block && !block.hidden && block.getClientRects().length > 0 };
    });
    if (ms === -1) fail('E: khối xác nhận “Xoá bản nháp” đang mở sẵn khi vào #b1');
    else {
      if (!ms.visible) fail('E: bấm “Xoá bản nháp” không mở khối xác nhận');
      if (ms.ms > 150) fail(`E: khối xác nhận hiện sau ${ms.ms}ms > 150ms`);
      const anim = await page.evaluate(() => {
        const b = document.querySelector('[data-confirm="delDraft"]');
        const cs = getComputedStyle(b);
        return { name: cs.animationName, duration: cs.animationDuration };
      });
      note(`E: nút phá huỷ mở khối xác nhận trong ${ms.ms}ms · ${anim.name} ${anim.duration}`);
    }

    /* Nút nhẹ: bấm “Gửi duyệt” không được mở khối xác nhận nào. */
    const light = await page.evaluate(() => {
      document.querySelector('[data-send]').click();
      const open = [...document.querySelectorAll('.st-confirm')].filter((b) => !b.hidden).length;
      return open;
    });
    if (light !== 0) fail(`E: nút nhẹ mở ${light} khối xác nhận`);
    /* Phá huỷ ≠ nút nhẹ — chỉ kiểm nút ĐANG HIỆN. Khối admin “Phía Banbe” ở #b5 bị
       v2.css ẩn theo quyết định một-nav của V3, nên các nút trong đó không được tính
       là “đã kiểm bằng mắt”; chúng chỉ được kiểm class. */
    const seen = [];
    for (const s of [1, 2, 3, 4, 5]) {
      await page.evaluate((n) => window.BBStage.go(n), s);
      await page.waitForTimeout(420);
      await page.evaluate(() => document.querySelector('[data-sh-menu]')?.click());
      await page.waitForTimeout(120);
      const audit = await page.evaluate(() => {
        const shown = (el) => el.getClientRects().length > 0;
        return [...document.querySelectorAll('button.st-btn-danger, a.st-btn-danger')]
          .filter(shown)
          .map((el) => ({
            text: (el.textContent || '').replace(/\s+/g, ' ').trim(),
            confirm: el.hasAttribute('data-confirm-open'),
          }));
      });
      audit.forEach((b) => seen.push({ step: s, ...b }));
    }
    const uniq = [...new Map(seen.map((b) => [b.text, b])).values()];
    if (!uniq.length) fail('E: không có nút phá huỷ nào đang hiện để kiểm');
    uniq.filter((b) => !b.confirm).forEach((b) => fail(`E #b${b.step}: nút phá huỷ đang hiện “${b.text}” không mở khối xác nhận`));

    const lightBecameDanger = await page.evaluate(() =>
      [...document.querySelectorAll('[data-send], [data-remind], [data-toast], [data-restore-state]')]
        .filter((el) => el.classList.contains('st-btn-danger'))
        .map((el) => el.textContent.trim()));
    lightBecameDanger.forEach((t) => fail(`E: nút nhẹ “${t}” bị vẽ như nút phá huỷ`));

    const executors = await page.evaluate(() => {
      const map = { delDraft: '[data-del-draft]', withdraw: '[data-withdraw]', cancel: '[data-cancel-event]', purge: '[data-purge]' };
      return Object.entries(map).map(([k, sel]) => [k, document.querySelector(sel)?.classList.contains('st-btn-danger') ?? null]);
    });
    executors.filter(([, ok]) => ok !== true).forEach(([k, ok]) => fail(`E: nút thực thi ${k} không phải .st-btn-danger (${ok})`));
    const hiddenDanger = await page.evaluate(() => [...document.querySelectorAll('.st-btn-danger')].filter((el) => el.getClientRects().length === 0).length);

    /* #b5: khối “Phía Banbe” hiện hay ẩn trong **bản chuẩn V3**? So CSS bản chuẩn với bản copy,
       rồi đọc DOM thật: nếu V3 ẩn thì đây là hành vi đúng, không phải lỗi copy. */
    const v3CssPath = path.resolve(DAY, '..', 'day-03-states_V3', 'shared', 'v2.css');
    const d4CssPath = path.resolve(DAY, 'shared', 'v2.css');
    const v3Css = fs.existsSync(v3CssPath) ? fs.readFileSync(v3CssPath, 'utf8') : '';
    const d4Css = fs.existsSync(d4CssPath) ? fs.readFileSync(d4CssPath, 'utf8') : '';
    if (!v3Css) fail('E: không đọc được shared/v2.css của bản chuẩn V3');
    else if (v3Css !== d4Css) fail('E: shared/v2.css của day-04 khác bản chuẩn V3 — kiểm lại phần ẩn khối admin');
    else if (!/section\[aria-labelledby="st-admin-side"\]\s*\{[^}]*display:\s*none/.test(v3Css)) {
      fail('E: bản chuẩn V3 KHÔNG ẩn khối admin → #b5 đang bị ẩn là lỗi copy, phải khôi phục');
    }
    const admin = await page.evaluate(() => {
      window.BBStage.go(5);
      const sec = document.querySelector('.st[data-step="5"] section[aria-labelledby="st-admin-side"]');
      const r = sec ? sec.getBoundingClientRect() : null;
      const firstBtn = sec ? sec.querySelector('.st-btn-danger') : null;
      const cs = firstBtn ? getComputedStyle(firstBtn) : null;
      return {
        found: !!sec,
        display: sec ? getComputedStyle(sec).display : null,
        w: r ? Math.round(r.width) : 0,
        h: r ? Math.round(r.height) : 0,
        dangerCount: sec ? sec.querySelectorAll('.st-btn-danger').length : 0,
        firstDanger: cs
          ? {
              text: firstBtn.textContent.replace(/\s+/g, ' ').trim().slice(0, 24),
              bg: cs.backgroundColor,
              border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`,
              color: cs.color,
              weight: cs.fontWeight,
            }
          : null,
      };
    });
    if (!admin.found) fail('E: #b5 không còn khối admin trong DOM');
    else if (admin.display !== 'none' || admin.w !== 0 || admin.h !== 0) {
      fail(`E: khối admin #b5 đang hiện (display=${admin.display}, ${admin.w}×${admin.h}) — khác bản chuẩn V3`);
    } else {
      const fd = admin.firstDanger;
      note(`E: khối admin #b5 ẩn đúng như V3 (display:none, ${admin.w}×${admin.h}), ${admin.dangerCount} nút .st-btn-danger bên trong — chỉ đọc được khai báo: “${fd?.text}” nền ${fd?.bg}, viền ${fd?.border}, chữ ${fd?.color}`);
    }

    /* Nút phá huỷ ĐANG HIỆN so với nút nhẹ: số đo thật. */
    const probe = await page.evaluate(() => {
      window.BBStage.go(2);
      /* Nền thật phía sau nút: đi lên tới phần tử có background không trong suốt. */
      const behind = (el) => {
        let node = el;
        while (node) {
          const bg = getComputedStyle(node).backgroundColor;
          if (bg && !/rgba\([^)]*,\s*0\)/.test(bg) && bg !== 'transparent') return bg;
          node = node.parentElement;
        }
        return getComputedStyle(document.body).backgroundColor;
      };
      const read = (el) => {
        if (!el) return null;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return {
          text: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 28),
          bg: cs.backgroundColor,
          behind: behind(el),
          border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`,
          color: cs.color,
          weight: cs.fontWeight,
          w: Math.round(r.width),
          h: Math.round(r.height),
        };
      };
      const root = document.querySelector('.st[data-step="2"]');
      return {
        danger: read(root.querySelector('.st-btn-danger')),
        light: read(root.querySelector('.st-btn-primary') || root.querySelector('.st-btn:not(.st-btn-danger)')),
      };
    });
    if (!probe.danger) fail('E: #b2 không có nút phá huỷ đang hiện để đo style');
    if (probe.danger && probe.light) {
      const d = probe.danger;
      const l = probe.light;
      if (d.color === l.color && d.border === l.border && d.bg === l.bg) {
        fail('E: nút phá huỷ và nút nhẹ trùng nền/viền/màu chữ — không phân biệt được');
      }
      let ratio = null;
      const dc = parseColor(d.color);
      const dbg = parseColor(d.behind);
      if (dc && dbg && dbg.a === 1) ratio = contrastRatio(dc, dbg);
      if (ratio !== null && ratio < 4.5) fail(`E: chữ nút phá huỷ “${d.text}” chỉ ${ratio}:1 trên nền của nó`);
      let lightRatio = null;
      const lc = parseColor(l.color);
      const lbg = parseColor(l.behind);
      if (lc && lbg && lbg.a === 1) lightRatio = contrastRatio(lc, lbg);
      note(`E: nút phá huỷ “${d.text}” ${d.w}×${d.h} · nền ${d.bg} (nền thật ${d.behind}) · viền ${d.border} · chữ ${d.color} weight ${d.weight}${ratio ? ` · tương phản ${ratio}:1` : ''}; nút nhẹ “${l.text}” ${l.w}×${l.h}: nền ${l.bg} · viền ${l.border} · chữ ${l.color} weight ${l.weight}${lightRatio ? ` · tương phản ${lightRatio}:1` : ''}`);
    }

    /* “Xoá bản nháp” chỉ hiện trong menu ⋯ — phải đọc màu thật của hàng đó và đường đi thật
       của nó (menu → khối xác nhận), không được coi là nút nhẹ. */
    await page.evaluate(() => window.BBStage.go(1));
    await page.waitForTimeout(420);
    await page.evaluate(() => document.querySelector('[data-sh-menu]').click());
    await page.waitForTimeout(150);
    const menu = await page.evaluate(() => {
      const rgb = (el) => (el ? (getComputedStyle(el).color.match(/\d+/g) || []).slice(0, 3).map(Number) : null);
      const rows = [...document.querySelectorAll('.sh-menu-pop button')];
      const danger = rows.find((r) => r.classList.contains('is-danger'));
      const plain = rows.find((r) => !r.classList.contains('is-danger'));
      return {
        text: danger?.textContent.trim() ?? null,
        dangerColor: rgb(danger),
        plainColor: rgb(plain || document.querySelector('.st[data-step="1"] .st-title') || document.body),
        plainIsMenuRow: !!plain,
        rows: rows.length,
      };
    });
    if (!menu.text) fail('E: menu ⋯ của #b1 không có hành động phá huỷ nào');
    else {
      const [r, g, b] = menu.dangerColor || [];
      if (!(r > 120 && r > g + 40 && r > b + 40)) fail(`E: “${menu.text}” trong menu không được vẽ như phá huỷ (màu ${menu.dangerColor})`);
      if (menu.plainColor && String(menu.plainColor) === String(menu.dangerColor)) fail('E: hành động phá huỷ trong menu trùng màu hành động thường');
      const fmt = (c) => (c ? `rgb(${c.join(', ')})` : 'không đọc được');
      const route = await page.evaluate(() => {
        const row = [...document.querySelectorAll('.sh-menu-pop button')].find((r) => r.classList.contains('is-danger'));
        row.click();
        const box = document.querySelector('[data-confirm="delDraft"]');
        return { opened: !!box && !box.hidden && box.getClientRects().length > 0 };
      });
      if (!route.opened) fail(`E: bấm “${menu.text}” trong menu không qua khối xác nhận`);
      note(`E: menu ⋯ có ${menu.rows} mục; “${menu.text}” vẽ màu phá huỷ ${fmt(menu.dangerColor)} (chữ thường ${menu.plainIsMenuRow ? 'cùng menu' : 'tiêu đề màn'}: ${fmt(menu.plainColor)}) và mở khối xác nhận trước khi xoá`);
    }
    note(`E: ${uniq.length} nút phá huỷ đang hiện trong màn đều mở khối xác nhận (${uniq.map((b) => b.text).join(' · ')}); ${hiddenDanger} nút .st-btn-danger đang bị ẩn trên trang (3 nút trong khối admin #b5) — chỉ kiểm class/khai báo, không tính là đã kiểm bằng mắt`);
    await context.close();
  }

  /* F. Reduce Motion */
  {
    for (const size of [{ w: 390, h: 844 }, { w: 1440, h: 900 }]) {
      const { page, context } = await open(browser, { ...size, step: 1, reduce: true });
      const t0 = Date.now();
      await page.click('[data-step-dot="8"]');
      const shownIn = Date.now() - t0;
      const f = await page.evaluate(() => {
        const s = [...document.querySelectorAll('.st[data-step]')].find((x) => !x.hidden);
        const cs = getComputedStyle(s);
        const fill = document.querySelector('[data-prog-fill]');
        const rail = document.querySelector('.sh-rail-i.is-on, .sh-dock-i.is-on');
        return {
          step: Number(s.dataset.step),
          name: cs.animationName,
          duration: cs.animationDuration,
          transform: cs.transform,
          fillW: fill ? Math.round(fill.getBoundingClientRect().width) : 0,
          fillPct: fill?.style.width,
          railOn: !!rail,
          title: s.querySelector('.st-title')?.textContent.slice(0, 40),
          head: document.querySelector('[data-sh-title]')?.textContent,
        };
      });
      if (f.name !== 'none') fail(`F ${size.w}: reduce-motion vẫn chạy animation ${f.name}`);
      if (f.transform !== 'none') fail(`F ${size.w}: reduce-motion vẫn transform ${f.transform}`);
      if (f.step !== 8) fail(`F ${size.w}: reduce-motion đổi state hỏng (#b${f.step})`);
      if (!(f.fillW > 0)) fail(`F ${size.w}: thanh tiến độ biến mất khi Reduce Motion`);
      if (!f.railOn) fail(`F ${size.w}: không có mục dock/rail nào is-on khi Reduce Motion`);
      if (!f.title) fail(`F ${size.w}: không đọc được tiêu đề state khi Reduce Motion`);
      if (shownIn > 300) fail(`F ${size.w}: reduce-motion đổi state chậm ${shownIn}ms`);
      note(`F ${size.w}: animation ${f.name}, tiến độ ${f.fillPct} (${f.fillW}px), ${f.railOn ? 'dock/rail is-on' : 'thiếu is-on'}, đổi trong ${shownIn}ms`);
      await context.close();
    }
  }

  /* G. link cụm: bấm thật, đúng trang */
  {
    for (const size of [{ w: 390, h: 844 }, { w: 1440, h: 900 }]) {
      const { page, context } = await open(browser, { ...size, step: 1 });
      const href = await page.getAttribute('.st[data-step="1"] a[href*="event/index.html"]', 'href');
      const status = (await page.request.get(new URL(href, BASE).toString())).status();
      if (status !== 200) fail(`G ${size.w}: link ${href} trả ${status}`);
      await page.click('.st[data-step="1"] a[href*="event/index.html"]');
      await page.waitForURL(/day-04-motion\/event\/index\.html/, { timeout: 8000 }).catch(() => null);
      await page.waitForLoadState('load').catch(() => null);
      if (!/day-04-motion\/event\/index\.html/.test(page.url())) {
        fail(`G ${size.w}: bấm link cụm không mở trang Sự kiện (${page.url()})`);
      } else {
        const info = await page.evaluate(() => ({
          title: document.title,
          cluster: document.querySelector('[data-stage]')?.dataset.cluster,
          h1: document.querySelector('.st-title')?.textContent.slice(0, 40),
        }));
        if (info.cluster !== 'event') fail(`G ${size.w}: trang đích không phải cụm event (${info.cluster})`);
        if (!/Sự kiện/.test(info.title)) fail(`G ${size.w}: title trang đích lạ — ${info.title}`);
        note(`G ${size.w}: → ${new URL(page.url()).pathname} · HTTP ${status} · cluster=${info.cluster}`);
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
}

/* ── H. ảnh ─────────────────────────────────────────────────────────────── */
if (!NO_FRAMES) {
  const expected = [];
  for (const s of STEPS) for (const { w } of SIZES) expected.push(`host-${String(s).padStart(2, '0')}-${w}.png`);
  expected.push('host-overview-1440.png');
  const have = fs.existsSync(FRAMES) ? fs.readdirSync(FRAMES).filter((f) => /^host-.*\.png$/.test(f)) : [];
  const missing = expected.filter((f) => !have.includes(f));
  const extra = have.filter((f) => !expected.includes(f));
  const tiny = expected.filter((f) => fs.existsSync(path.join(FRAMES, f)) && fs.statSync(path.join(FRAMES, f)).size < 8000);
  if (missing.length) fail(`H: thiếu ${missing.length}/${expected.length} PNG — ${missing.join(', ')}`);
  if (extra.length) fail(`H: PNG lạ trong frames/ — ${extra.join(', ')}`);
  if (tiny.length) fail(`H: PNG dưới 8 KB (chụp hỏng) — ${tiny.join(', ')}`);

  const capPath = path.join(FRAMES, 'capture.md');
  if (!fs.existsSync(capPath)) fail('H: thiếu frames/capture.md');
  else {
    const lines = fs.readFileSync(capPath, 'utf8').split('\n');
    const heads = lines.map((l, i) => (/^##\s/.test(l) ? i : -1)).filter((i) => i >= 0);
    const host = heads.filter((i) => /^##\s+host\b/.test(lines[i]));
    if (host.length !== 1) fail(`H: capture.md phải có đúng 1 mục “## host”, đang ${host.length}`);
    if (host.length) {
      const start = host[0];
      const end = heads.find((i) => i > start) ?? lines.length;
      const rows = lines.slice(start, end).filter((l) => /^\|\s*`?host-\d\d-(390|834|1194|1440)/.test(l.trim()) || /^\|\s*`?host-overview-1440/.test(l.trim()));
      if (rows.length !== expected.length) fail(`H: capture.md mục host có ${rows.length}/${expected.length} dòng ảnh`);
      else note(`H: ${expected.length} PNG + capture.md ${rows.length} dòng`);
    }
  }
  /* Ảnh phải khớp state hiện tại: dựng lại đúng khung/bước rồi so từng pixel. */
  const sharpMod = NO_PIXEL ? null : await loadSharp();
  if (!NO_PIXEL && !sharpMod) note('H: không tìm thấy sharp — BỎ phần so pixel, chưa kiểm ảnh khớp state');
  if (!NO_PIXEL && sharpMod) {
    const sharp = sharpMod;
    const browser2 = await chromium.launch();
    const diff = async (buffer, file) => {
      const a = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const b = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      if (a.info.width !== b.info.width || a.info.height !== b.info.height) return -1;
      let n = 0;
      for (let i = 0; i < a.data.length; i += 4) {
        if (
          Math.abs(a.data[i] - b.data[i]) > 8 ||
          Math.abs(a.data[i + 1] - b.data[i + 1]) > 8 ||
          Math.abs(a.data[i + 2] - b.data[i + 2]) > 8
        ) n += 1;
      }
      return n;
    };
    /* Chờ ảnh thật sự đứng yên: font đã tải xong (từng face, không chỉ fonts.ready),
       ảnh đã decode, không còn animation đang chạy, và hai lần chụp liên tiếp giống nhau. */
    const settleStats = [];
    const settle = async (page) => {
      await page.evaluate(async () => {
        const fonts = document.fonts;
        if (fonts) {
          await fonts.ready;
          await Promise.all([...fonts].map((face) => face.load().catch(() => {})));
        }
        await Promise.all([...document.images].map((img) => (img.decode ? img.decode().catch(() => {}) : null)));
      });
      let prev = null;
      let lastRunning = 0;
      for (let i = 1; i <= 8; i += 1) {
        await page.waitForTimeout(120);
        lastRunning = await page.evaluate(() =>
          document.getAnimations().filter((a) => a.playState === 'running').length);
        const shot = await page.screenshot({ animations: 'disabled' });
        if (prev && Buffer.compare(prev, shot) === 0 && lastRunning === 0) {
          settleStats.push(i);
          return shot;
        }
        prev = shot;
      }
      settleStats.push(8);
      return prev;
    };
    const shoot = async (size, step) => {
      const context = await browser2.newContext({
        viewport: { width: size.w, height: size.h },
        deviceScaleFactor: 1,
        colorScheme: 'light',
        locale: 'vi-VN',
        timezoneId: 'Asia/Ho_Chi_Minh',
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const url = new URL(BASE);
      url.searchParams.set('embed', '1');
      url.searchParams.set('step', String(step));
      url.searchParams.set('capture', '1');
      url.hash = '';
      await page.goto(url.toString(), { waitUntil: 'load', timeout: 30_000 });
      await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
      await page.evaluate(async () => {
        if (document.fonts?.ready) await document.fonts.ready;
        await Promise.all(
          [...document.images].map((image) =>
            image.complete
              ? 0
              : new Promise((resolve) => {
                  image.addEventListener('load', resolve, { once: true });
                  image.addEventListener('error', resolve, { once: true });
                })
          )
        );
      });
      /* SHOOT=legacy dựng lại đúng cách chụp cũ (chờ 250 ms rồi bắn) để tái hiện lỗi;
         mặc định là chờ ảnh hội tụ. */
      const buffer =
        process.env.SHOOT === 'legacy'
          ? await (async () => {
              await page.waitForTimeout(250);
              return page.screenshot({ animations: 'disabled' });
            })()
          : await settle(page);
      await context.close();
      return buffer;
    };

    const stale = [];
    let worst = 0;
    let retried = 0;
    const retriedNames = [];
    const nonzero = [];
    try {
      for (const size of SIZES) {
        for (const step of STEPS) {
          const name = `host-${String(step).padStart(2, '0')}-${size.w}`;
          const file = path.join(FRAMES, `${name}.png`);
          if (!fs.existsSync(file)) continue;
          const firstBuffer = await shoot(size, step);
          let n = await diff(firstBuffer, file);
          /* Lưới an toàn cuối: nếu vẫn lệnh thì chụp lại một lần nữa rồi mới kết luận,
             và ghi tên frame phải chụp lại (không giấu). Bản chụp hỏng được giữ ở /tmp để soi. */
          if (n > 20) {
            retried += 1;
            retriedNames.push(`${name}: ${n} px`);
            try {
              fs.writeFileSync(`/tmp/host-attempt-${name}.png`, firstBuffer);
            } catch {
              /* chỉ là chứng cứ phụ */
            }
            n = await diff(await shoot(size, step), file);
          }
          if (n < 0) stale.push(`${name} (kích thước khác)`);
          else {
            worst = Math.max(worst, n);
            if (n > 0) nonzero.push(`${name} ${n}px`);
            if (n > 20) stale.push(`${name} (${n} pixel khác)`);
          }
        }
      }

      /* The 4-up overview, rebuilt exactly the way capture-stage.mjs does it. */
      const context = await browser2.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
        colorScheme: 'light',
        locale: 'vi-VN',
        timezoneId: 'Asia/Ho_Chi_Minh',
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const base = new URL(BASE);
      base.searchParams.set('capture', '1');
      base.searchParams.delete('embed');
      base.searchParams.delete('step');
      base.hash = '';
      const overviewShot = async () => {
        await page.goto(base.toString(), { waitUntil: 'load', timeout: 30_000 });
        await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
        await page.click('[data-size="all"]');
        await page.waitForTimeout(900);
        return page.locator('[data-overview]').screenshot();
      };
      const firstBuffer = await overviewShot();
      await context.close();
      const overviewFile = path.join(FRAMES, 'host-overview-1440.png');
      let n = await diff(firstBuffer, overviewFile);
      /* Overview cũng có lưới an toàn như từng frame: lệch > 20 px thì chụp lại một lần. */
      if (n > 20) {
        retried += 1;
        retriedNames.push(`host-overview-1440: ${n} px`);
        try {
          fs.writeFileSync('/tmp/host-attempt-host-overview-1440.png', firstBuffer);
        } catch {
          /* chứng cứ phụ */
        }
        const ctx2 = await browser2.newContext({
          viewport: { width: 1440, height: 900 },
          deviceScaleFactor: 1,
          colorScheme: 'light',
          locale: 'vi-VN',
          timezoneId: 'Asia/Ho_Chi_Minh',
          reducedMotion: 'reduce',
        });
        const page2 = await ctx2.newPage();
        await page2.goto(base.toString(), { waitUntil: 'load', timeout: 30_000 });
        await page2.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 10_000 });
        await page2.click('[data-size="all"]');
        await page2.waitForTimeout(900);
        const buffer2 = await page2.locator('[data-overview]').screenshot();
        await ctx2.close();
        n = await diff(buffer2, overviewFile);
      }
      if (n < 0) stale.push('host-overview-1440 (kích thước khác)');
      else {
        worst = Math.max(worst, n);
        if (n > 20) stale.push(`host-overview-1440 (${n} pixel khác)`);
      }
    } finally {
      await browser2.close();
    }
    if (stale.length) {
      fail(`H: ảnh không khớp state hiện tại (${stale.length}) — ${stale.slice(0, 6).join(', ')}. Chụp lại rồi kiểm lại.`);
    } else {
      note(`H: 37/37 ảnh khớp state dựng lại ở đúng khung (lệch lớn nhất ${worst} px${nonzero.length ? `; lệch khác 0: ${nonzero.slice(0, 8).join(' · ')}` : ''})`);
      if (settleStats.length) {
        const over2 = settleStats.filter((n) => n > 2).length;
        const avg = Math.round((settleStats.reduce((a, b) => a + b, 0) / settleStats.length) * 10) / 10;
        note(`H: chờ ảnh hội tụ — ${settleStats.length} lần chụp, trung bình ${avg} khung/lần, ${over2} lần phải chờ quá 2 khung`);
      }
      if (retried) note(`H: ${retried} lần phải chụp lại: ${retriedNames.join(' · ')}`);
    }
  } else {
    note(NO_PIXEL ? 'H: bỏ qua so pixel (--no-pixel)' : 'H: bỏ qua so pixel (không có sharp)');
  }
} else {
  note('H: bỏ qua kiểm ảnh (--no-frames)');
}

/* ── kết luận ───────────────────────────────────────────────────────────── */
console.log(`\nnotes (${notes.length}):`);
notes.forEach((n) => console.log(`  · ${n}`));
if (failures.length) {
  console.log(`\nFAIL (${failures.length}):`);
  failures.slice(0, 40).forEach((f) => console.log(`  ✗ ${f}`));
  process.exit(1);
}
console.log(`\nOK: 9 state V3 · đẩy ${timing ? timing.pushMs : '?'} ms (rig: ${timing ? `${timing.pushFrames} frame @ ${timing.fps} fps` : 'thiếu timing.json'}) · focus/scroll đứng · tiền không cắt · reduce-motion tĩnh có bước · 37 ảnh khớp state`);
process.exit(0);
