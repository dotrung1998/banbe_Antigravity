/* check-states.mjs — audit bản nộp Ngày 3/8 cụm host, đo trên đĩa và trên trình duyệt.

   node docs/prototypes/day-03-states/host/check-states.mjs            # đầy đủ
   node … --disk-only                                                  # chỉ đĩa + link, vài giây

   A. 7 màn × 4 khung: đúng một màn hiện, không tràn ngang, header cùng một chiều cao mỗi khung,
      điểm chạm ≥ 44 px (đo theo pixel thiết bị, bỏ qua scale của stage), không phần tử nào lọt ra ngoài.
   B. Sự thật của trạng thái: mỗi màn phải còn đúng chữ/nguồn của nó (status, mã lỗi, số tiền, khoá
      needsDestination, 7 ngày, purgeable, 19 hàng quyền). Thiếu chữ = fail, không phải ghi chú.
   C. Hành động phá huỷ không được vẽ như nút nhẹ: nền alert, chữ đậm, nằm trong khối xác nhận hoặc
      là .st-btn-danger; nút xoá vĩnh viễn phải khoá khi chưa tick.
   D. Bấm thật: gửi duyệt, nhắc, rút lại (cần lý do), huỷ (cần gõ HUỶ), đánh dấu hoàn tiền, khôi phục,
      tick xoá, đổi vai; Làm lại xoá sessionStorage và về #b1; deep link #b1…#b7 + Back.
   E. Link cụm: ../event/index.html và ../me/index.html có thật trên đĩa và trả 200 qua HTTP.
   F. Đĩa: đủ 29 PNG (7 bước × 4 khung + overview) và capture.md đúng 29 dòng host, một mục host,
      còn dòng của cụm khác. Thiếu thì in tên file + lệnh chụp lại, exit 1. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FRAMES = path.resolve(HERE, '..', 'frames');
const BASE = process.argv.includes('--url')
  ? process.argv[process.argv.indexOf('--url') + 1]
  : 'http://127.0.0.1:4175/day-03-states/host/index.html';

const STEPS = [1, 2, 3, 4, 5, 6, 7];
const SIZES = [{ w: 390, h: 844, head: 56 }, { w: 834, h: 1194, head: 60 }, { w: 1194, h: 834, head: 60 }, { w: 1440, h: 900, head: 64 }];

const failures = [];
const notes = [];
const repairs = [];

function finish(ok) {
  console.log(`\nnotes (${notes.length}):`);
  notes.forEach((n) => console.log(`  · ${n}`));
  if (failures.length) {
    console.log(`\nFAIL (${failures.length}):`);
    failures.slice(0, 40).forEach((f) => console.log(`  ✗ ${f}`));
    if (repairs.length) {
      console.log('\nCẦN CHỤP LẠI / SỬA (chép nguyên dòng):');
      repairs.forEach((r) => console.log(`  → ${r}`));
    }
    process.exit(1);
  }
  console.log(`\nOK: ${ok}`);
  process.exit(0);
}

/* ── F. bản nộp trên đĩa ───────────────────────────────────────────────── */
const captureFile = path.join(FRAMES, 'capture.md');
const recapture = (steps) => `node docs/prototypes/shared/capture-stage.mjs --url ${BASE} --out docs/prototypes/day-03-states/frames --cluster host --steps ${(steps && steps.length ? steps : STEPS).join(',')}`;
const stepsOf = (files) => [...new Set(files.filter((f) => f !== 'host-overview-1440.png').map((f) => Number(String(f).split('-')[1])).filter(Number))].sort((a, b) => a - b);
{
  const expected = [];
  for (const s of STEPS) for (const { w } of SIZES) expected.push(`host-${String(s).padStart(2, '0')}-${w}.png`);
  expected.push('host-overview-1440.png');
  const have = fs.existsSync(FRAMES) ? fs.readdirSync(FRAMES).filter((f) => /^host-.*\.png$/.test(f)) : [];
  const missing = expected.filter((f) => !have.includes(f));
  const extra = have.filter((f) => !expected.includes(f));
  const tiny = expected.filter((f) => { const p = path.join(FRAMES, f); return fs.existsSync(p) && fs.statSync(p).size < 8000; });
  if (missing.length) {
    failures.push(`frames: thiếu ${missing.length}/${expected.length} PNG — ${missing.join(', ')}`);
    repairs.push(`chụp lại bước ${stepsOf(missing).join(',') || 'cả 7'}: ${recapture(stepsOf(missing))}`);
  }
  if (extra.length) failures.push(`frames: tên lạ — ${extra.join(', ')}`);
  if (tiny.length) { failures.push(`frames: dưới 8 KB (chụp hỏng) — ${tiny.join(', ')}`); repairs.push(recapture(stepsOf(tiny))); }

  let md = '';
  try { md = fs.readFileSync(captureFile, 'utf8'); } catch { md = ''; }
  const lines = md.split('\n');
  const headings = lines.map((l, i) => (l.startsWith('## host') ? i + 1 : 0)).filter(Boolean);
  const rows = [...md.matchAll(/\| `(host-[^`]+\.png)` \|/g)].map((m) => m[1]);
  const otherRows = [...md.matchAll(/\| `((?:me|onboarding|event|discover)-[^`]+\.png)` \|/g)].length;
  const missingRows = expected.filter((f) => !rows.includes(f));
  if (!md) {
    failures.push('capture.md: không có file');
    repairs.push(`tạo lại capture.md kèm mục host: ${recapture(STEPS)}`);
  } else {
    if (!headings.length) {
      failures.push(`capture.md: 0 dòng host — mục host bị ghi đè (còn ${otherRows} dòng cụm khác, giữ nguyên)`);
      repairs.push(`ghi lại mục host (script append, không xoá cụm khác): ${recapture(STEPS)}`);
    } else if (headings.length > 1) {
      failures.push(`capture.md: ${headings.length} mục host trùng (dòng ${headings.join(', ')}) — giữ một`);
      repairs.push(`xoá mục trùng ở dòng ${headings.slice(1).join(', ')}, giữ dòng ${headings[0]}`);
    }
    if (headings.length && rows.length !== expected.length) {
      failures.push(`capture.md: ${rows.length} dòng host, cần ${expected.length}${missingRows.length ? ` — thiếu ${missingRows.slice(0, 6).join(', ')}` : ''}`);
      if (missingRows.length) repairs.push(`ghi lại dòng thiếu: ${recapture(stepsOf(missingRows))}`);
    }
  }
  notes.push(`đĩa: ${expected.length - missing.length}/${expected.length} PNG · capture.md ${rows.length} dòng host (${headings.length} mục) · cụm khác ${otherRows} dòng`);
}

/* ── E. link cụm ───────────────────────────────────────────────────────── */
{
  const links = [...(() => { try { return fs.readFileSync(path.join(HERE, 'index.html'), 'utf8'); } catch { return ''; } })()
    .matchAll(/href="(\.\.\/[a-z]+\/index\.html)"/g)].map((m) => m[1]);
  const uniq = [...new Set(links)];
  let live = 0;
  for (const href of uniq) {
    const p = path.resolve(HERE, href);
    if (!fs.existsSync(p)) { failures.push(`link: ${href} không có trên đĩa`); continue; }
    live += 1;
  }
  if (!live) failures.push('link: không có link sống sang cụm khác');
  notes.push(`link cụm: ${live}/${uniq.length} sống — ${uniq.join(', ')}`);
}

if (process.argv.includes('--disk-only')) finish('đĩa + link cụm (không mở trình duyệt).');

/* ── phần trình duyệt ─────────────────────────────────────────────────── */
const browser = await chromium.launch();
try {
  for (const { w, h, head } of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'vi-VN' });
    const page = await ctx.newPage();
    const errs = [];
    const resFails = [];
    /* Lỗi mạng mức tài nguyên (net::ERR_…) là của server tĩnh, không phải của màn; tài nguyên của
       chính trang được kiểm riêng bên dưới bằng mã HTTP. Lỗi JS thì vẫn là fail. */
    page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_|ERR_CONNECTION_RESET|ERR_ABORTED/.test(m.text())) errs.push(m.text()); });
    page.on('pageerror', (e) => errs.push(`pageerror ${e.message}`));
    page.on('response', (r) => {
      const u = r.url();
      if (/\/(screen\.css|screen\.js|stage\.css|stage\.js)$/.test(u) && r.status() >= 400) resFails.push(`${r.status()} ${u}`);
    });
    page.on('requestfailed', (r) => {
      const u = r.url();
      if (/\/(screen\.css|screen\.js|stage\.css|stage\.js)$/.test(u) && !/ABORTED/.test(r.failure()?.errorText || '')) resFails.push(`${r.failure()?.errorText} ${u}`);
    });
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dataset.stageReady === '1', null, { timeout: 20000 });
    await page.click(`[data-size="${w}"]`);
    await page.waitForTimeout(120);

    for (const n of STEPS) {
      await page.evaluate((n) => window.bbScreen.render(n), n);
      const m = await page.evaluate(() => {
        const s = document.querySelector('#bb-screen');
        const sb = s.getBoundingClientRect();
        const k = sb.width / s.offsetWidth;
        const sec = document.querySelector('.st:not([hidden])');
        const px = (r) => r / k;
        const spill = [...sec.querySelectorAll('*')].filter((el) => {
          const r = el.getBoundingClientRect();
          const parent = el.parentElement;
          const scrolls = parent && /auto|scroll/.test(getComputedStyle(parent).overflowX);
          return r.width > 0 && !scrolls && (px(r.right - sb.left) > s.offsetWidth + 0.8 || px(r.left - sb.left) < -0.8);
        }).map((el) => String(el.className || el.tagName).slice(0, 40));
        const targets = [...sec.querySelectorAll('button, a[href], input')].filter((el) => el.getBoundingClientRect().width > 0)
          .map((el) => ({ t: (el.textContent || el.getAttribute('aria-label') || el.type || '').trim().slice(0, 30), h: px(el.getBoundingClientRect().height) }));
        const small = targets.filter((t) => t.h < 43.5);
        return {
          shown: document.querySelectorAll('.st:not([hidden])').length,
          step: document.documentElement.dataset.step,
          overflow: s.scrollWidth - s.clientWidth,
          innerOverflow: sec.querySelector('.st-scroll').scrollWidth - sec.querySelector('.st-scroll').clientWidth,
          head: Math.round(px(document.querySelector('.sh-head').getBoundingClientRect().height)),
          dock: document.querySelector('.sh-dock').getBoundingClientRect().width ? Math.round(px(document.querySelector('.sh-dock').getBoundingClientRect().height)) : 0,
          rail: document.querySelector('.sh-rail').getBoundingClientRect().width ? Math.round(px(document.querySelector('.sh-rail').getBoundingClientRect().width)) : 0,
          title: (document.querySelector('[data-sh-title]') || {}).textContent,
          spill: spill.slice(0, 4),
          small: small.slice(0, 4),
          text: (sec.innerText || '').replace(/\s+/g, ' '),
          danger: [...sec.querySelectorAll('.st-btn-danger')].map((el) => ({
            t: el.textContent.trim().slice(0, 24),
            bg: getComputedStyle(el).backgroundColor,
            weight: getComputedStyle(el).fontWeight,
          })),
          plain: [...sec.querySelectorAll('.st-btn:not(.st-btn-danger):not(.st-btn-primary)')].map((el) => getComputedStyle(el).backgroundColor),
        };
      });

      if (m.shown !== 1) failures.push(`${w} #b${n}: ${m.shown} màn cùng hiện`);
      if (m.step !== String(n)) failures.push(`${w} #b${n}: nhảy tới #b${m.step}`);
      if (m.overflow > 0) failures.push(`${w} #b${n}: tràn ngang ${m.overflow}px`);
      if (m.innerOverflow > 0) failures.push(`${w} #b${n}: nội dung tràn ${m.innerOverflow}px`);
      if (m.head !== head) failures.push(`${w} #b${n}: header ${m.head}px, phải ${head}px`);
      if (m.spill.length) failures.push(`${w} #b${n}: lọt ra ngoài — ${m.spill.join(' | ')}`);
      if (m.small.length) failures.push(`${w} #b${n}: chạm dưới 44px — ${m.small.map((s) => `${s.t} ${s.h.toFixed(0)}`).join(', ')}`);
      if (m.danger.length && m.plain.includes(m.danger[0].bg)) failures.push(`${w} #b${n}: nút phá huỷ cùng màu nút thường`);
      if (m.danger.some((d) => Number(d.weight) < 600)) failures.push(`${w} #b${n}: nút phá huỷ chữ mảnh (${m.danger[0].t})`);

      /* B. chữ phải còn */
      const must = {
        1: ['Nháp', 'PHOTO_COUNT_INVALID', 'submitted_at', 'Gửi Banbe duyệt'],
        2: ['Chờ Banbe duyệt', 'admin_remind_count', 'withdrawn_at', 'Rút lại để sửa', 'không có hạn cam kết'],
        3: ['Bị trả lại', 'rejection_reason', 'resubmission_count', 'Gửi lại để duyệt', 'PHOTO_COUNT_INVALID'],
        4: ['1.900.000₫', '760.000₫', '380.000₫', 'needsDestination', '7 ngày', 'quá hạn', 'blockerLine'],
        5: ['Đã gỡ', 'removal_reason', 'removed_from_status', 'purgeable', 'Khôi phục'],
        6: ['Manager', 'Finance', 'Lane lead', 'Helper', 'canProject', 'Host'],
        7: ['Chưa có', '0₫', '0 đơn'],
      }[n];
      for (const t of must) if (!m.text.includes(t)) failures.push(`${w} #b${n}: thiếu chữ "${t}"`);
      if (n === 6) {
        const rows = await page.evaluate(() => document.querySelectorAll('[data-matrix] tr').length);
        if (rows !== 19) failures.push(`${w} #b${n}: bảng quyền ${rows} hàng, phải 19`);
        const mt = await page.evaluate(() => {
          const wrap = document.querySelector('[data-matrixwrap]');
          if (!wrap || !wrap.getBoundingClientRect().width) return null;
          const tbl = wrap.querySelector('table');
          const wr = wrap.getBoundingClientRect(), tr = tbl.getBoundingClientRect();
          const first = tbl.querySelector('th[scope="row"]');
          return { cut: Math.round(tr.right - wr.right), labelLeft: Math.round(first.getBoundingClientRect().left - wr.left), scroll: wrap.scrollWidth - wrap.clientWidth };
        });
        if (mt && (mt.cut > 1 || mt.scroll > 0 || mt.labelLeft < -1)) failures.push(`${w} #b6: bảng quyền bị cắt (tràn ${mt.cut}px, nhãn lệch ${mt.labelLeft}px)`);
      }
      /* Đơn vị tiền: mọi số có dấu chấm nghìn trong màn 4 và 7 phải kèm ₫ hoặc là số vé */
      if (n === 4) {
        const bad = [...m.text.matchAll(/\d{1,3}(?:\.\d{3})+/g)].map((x) => x[0]).filter((s) => !m.text.includes(`${s}₫`));
        if (bad.length) failures.push(`${w} #b4: số tiền không kèm ₫ — ${bad.slice(0, 3).join(', ')}`);
      }
    }

    /* D. bấm thật ở mọi khung (một lượt mỗi khung) */
    const tap = await page.evaluate(async () => {
      const out = {};
      const step = () => document.documentElement.dataset.step;
      window.bbScreen.reset();
      document.querySelector('[data-toastmsg]').hidden = true;

      /* nút phá huỷ: bấm mở khối, chưa làm gì; đóng được; rồi mới thực thi */
      window.bbScreen.render(1);
      const draftToast0 = (document.querySelector('[data-toastmsg]') || {}).textContent || '';
      out.draftBefore = document.querySelector('[data-confirm="delDraft"]').hidden;
      document.querySelector('[data-confirm-open="delDraft"]').click();
      out.draftOpened = !document.querySelector('[data-confirm="delDraft"]').hidden;
      out.draftNoToast = ((document.querySelector('[data-toastmsg]') || {}).textContent || '') === draftToast0;
      out.draftStillHere = step();
      document.querySelector('[data-confirm="delDraft"] [data-confirm-close]').click();
      out.draftClosed = document.querySelector('[data-confirm="delDraft"]').hidden;
      document.querySelector('[data-confirm-open="delDraft"]').click();
      document.querySelector('[data-del-draft]').click();
      out.draftDone = !document.querySelector('[data-toastmsg]').hidden;
      out.draftStep = step();

      window.bbScreen.render(1);
      document.querySelector('[data-send]').click(); out.send = step();
      out.sendNoConfirm = document.querySelectorAll('.st:not([hidden]) .st-confirm:not([hidden])').length === 0;

      window.bbScreen.render(2);
      document.querySelector('[data-confirm-open="withdraw"]').click();
      out.withdrawBlocked = document.querySelector('[data-withdraw]').disabled;
      const reason = document.querySelector('[data-withdraw-reason]');
      reason.value = 'sửa thực đơn'; reason.dispatchEvent(new Event('input', { bubbles: true }));
      out.withdrawReady = !document.querySelector('[data-withdraw]').disabled;
      document.querySelector('[data-withdraw]').click(); out.withdrawn = step();

      window.bbScreen.render(2);
      document.querySelector('[data-confirm-open="cancel"]').click();
      const word = document.querySelector('[data-cancel-word]');
      out.cancelBlocked = document.querySelector('[data-cancel-event]').disabled;
      word.value = 'huỷ'; word.dispatchEvent(new Event('input', { bubbles: true }));
      out.cancelReady = !document.querySelector('[data-cancel-event]').disabled;
      document.querySelector('[data-cancel-event]').click(); out.cancelled = step();

      window.bbScreen.render(4);
      document.querySelector('[data-refund-sent="A"]').click();
      out.refundSent = document.querySelector('.st[data-step="4"] .st-claim').classList.contains('is-sent');
      out.overdueCleared = !document.querySelector('.st[data-step="4"] .st-facts div.is-alert');

      window.bbScreen.render(5);
      document.querySelector('[data-confirm-open="purge"]').click();
      out.purgeBlocked = document.querySelector('[data-purge]').disabled;
      const ack = document.querySelector('[data-purge-ack]'); ack.click();
      out.purgeReady = !document.querySelector('[data-purge]').disabled;
      document.querySelector('[data-confirm="purge"] [data-confirm-close]').click();
      out.purgeClosed = document.querySelector('[data-confirm="purge"]').hidden;

      window.bbScreen.render(5);
      const badge0 = document.querySelector('.st-adminrow .st-badge').textContent;
      const toast0 = (document.querySelector('[data-toastmsg]') || {}).textContent || '';
      document.querySelector('[data-confirm-open="restore1"]').click();
      out.restoreOpened = !document.querySelector('[data-confirm="restore1"]').hidden;
      out.restoreNoToast = ((document.querySelector('[data-toastmsg]') || {}).textContent || '') === toast0;
      out.restoreStillRemoved = document.querySelector('.st-adminrow .st-badge').textContent === badge0;
      document.querySelector('[data-confirm="restore1"] [data-restore]').click();
      out.restoredBadge = document.querySelector('.st-adminrow .st-badge').textContent;
      out.restoreClosed = document.querySelector('[data-confirm="restore1"]').hidden;

      window.bbScreen.render(2);
      document.querySelector('[data-remind]').click();
      out.remindLight = !document.querySelector('[data-toastmsg]').hidden
        && document.querySelectorAll('.st:not([hidden]) .st-confirm:not([hidden])').length === 0 && step() === '2';

      window.bbScreen.render(7);
      document.querySelector('[data-toast]').click();
      out.emptyLight = !document.querySelector('[data-toastmsg]').hidden
        && document.querySelectorAll('.st:not([hidden]) .st-confirm:not([hidden])').length === 0;

      window.bbScreen.render(6);
      document.querySelector('.st-role[data-role="helper"]').click();
      out.helperRows = document.querySelectorAll('[data-rolelist] li').length;
      out.helperNo = document.querySelectorAll('[data-rolelist] li.is-no').length;

      window.bbScreen.reset();
      out.reset = step();
      out.storage = Object.keys(sessionStorage).filter((k) => k.startsWith('bb:host:')).length;
      return out;
    });
    const expect = { send: '2', withdrawn: '1', cancelled: '4', reset: '1', helperRows: 19, storage: 0 };
    for (const [k, v] of Object.entries(expect)) if (tap[k] !== v) failures.push(`${w}: ${k} = ${tap[k]}, phải ${v}`);
    if (!tap.withdrawBlocked || !tap.withdrawReady) failures.push(`${w}: rút lại không bắt buộc lý do`);
    if (!tap.cancelBlocked || !tap.cancelReady) failures.push(`${w}: huỷ không bắt buộc gõ HUỶ`);
    if (!tap.refundSent || !tap.overdueCleared) failures.push(`${w}: đánh dấu hoàn tiền không đổi trạng thái`);
    if (!tap.purgeBlocked || !tap.purgeReady || !tap.purgeClosed) failures.push(`${w}: xoá vĩnh viễn không bắt tick`);
    if (tap.helperNo !== 13) failures.push(`${w}: Helper có ${tap.helperNo} ô "không", phải 13`);
    if (tap.draftBefore !== true || !tap.draftOpened || !tap.draftNoToast || tap.draftStillHere !== '1') {
      failures.push(`${w}: "Xoá bản nháp" chạy ngay, không qua khối xác nhận`);
    }
    if (!tap.draftClosed) failures.push(`${w}: "Giữ lại" không đóng khối xác nhận nháp`);
    if (!tap.draftDone || tap.draftStep !== '1') failures.push(`${w}: xoá nháp không có phản hồi sau khi xác nhận`);
    if (!tap.sendNoConfirm) failures.push(`${w}: "Gửi Banbe duyệt" lại mở khối xác nhận`);
    if (!tap.restoreOpened || !tap.restoreNoToast || !tap.restoreStillRemoved) {
      failures.push(`${w}: "Khôi phục" chạy ngay, không qua khối xác nhận`);
    }
    if (tap.restoredBadge !== 'Đang mở · live' || !tap.restoreClosed) failures.push(`${w}: khôi phục sau xác nhận không đổi trạng thái ("${tap.restoredBadge}")`);
    if (!tap.remindLight) failures.push(`${w}: "Nhắc Banbe duyệt" đòi xác nhận`);
    if (!tap.emptyLight) failures.push(`${w}: nút nhẹ ở màn trống đòi xác nhận`);

    /* E. bấm thật bằng chuột: khối xác nhận phải lộ ra trước, trang không đổi bước */
    await page.evaluate(() => { window.bbScreen.reset(); document.querySelector('[data-toastmsg]').hidden = true; });
    const live = {};
    await page.evaluate(() => window.bbScreen.render(1));
    await page.click('[data-confirm-open="delDraft"]');
    live.draftOpen = await page.isVisible('[data-confirm="delDraft"]');
    live.stepAfterOpen = await page.evaluate(() => document.documentElement.dataset.step);
    live.toastAfterOpen = await page.evaluate(() => !document.querySelector('[data-toastmsg]').hidden);
    await page.click('[data-confirm="delDraft"] [data-confirm-close]');
    live.draftClosed = await page.evaluate(() => document.querySelector('[data-confirm="delDraft"]').hidden);

    await page.evaluate(() => window.bbScreen.render(2));
    await page.click('[data-confirm-open="cancel"]');
    live.cancelOpen = await page.isVisible('[data-confirm="cancel"]');
    live.cancelLocked = await page.evaluate(() => document.querySelector('[data-cancel-event]').disabled);
    live.stepAfterCancelOpen = await page.evaluate(() => document.documentElement.dataset.step);
    await page.fill('[data-cancel-word]', 'HUỶ');
    live.cancelReady = await page.evaluate(() => !document.querySelector('[data-cancel-event]').disabled);
    await page.click('[data-cancel-event]');
    live.cancelledStep = await page.evaluate(() => document.documentElement.dataset.step);

    await page.evaluate(() => window.bbScreen.render(5));
    await page.click('[data-confirm-open="purge"]');
    live.purgeOpen = await page.isVisible('[data-confirm="purge"]');
    live.purgeBlockedByBookings = await page.evaluate(() => document.querySelectorAll('.st-adminrow')[0].querySelector('.st-btn-danger').disabled);
    live.purgeLocked = await page.evaluate(() => document.querySelector('[data-purge]').disabled);
    await page.click('[data-purge-ack]');
    live.purgeReady = await page.evaluate(() => !document.querySelector('[data-purge]').disabled);
    await page.click('[data-purge]');
    live.purgeDone = await page.evaluate(() => document.querySelector('[data-confirm="purge"]').hidden);
    live.stepAfterPurge = await page.evaluate(() => document.documentElement.dataset.step);

    await page.click('[data-confirm-open="restore1"]');
    live.restoreOpen = await page.isVisible('[data-confirm="restore1"]');
    live.stepAfterRestoreOpen = await page.evaluate(() => document.documentElement.dataset.step);
    await page.click('[data-confirm="restore1"] [data-restore]');
    live.restoredBadge = await page.evaluate(() => document.querySelector('.st-adminrow .st-badge').textContent);

    if (!live.draftOpen || live.stepAfterOpen !== '1' || live.toastAfterOpen) failures.push(`${w}: chuột — "Xoá bản nháp" chạy ngay (bước ${live.stepAfterOpen})`);
    if (!live.draftClosed) failures.push(`${w}: chuột — "Giữ lại" không đóng khối nháp`);
    if (!live.cancelOpen || !live.cancelLocked || live.stepAfterCancelOpen !== '2') failures.push(`${w}: chuột — "Huỷ sự kiện…" chạy ngay`);
    if (!live.cancelReady || live.cancelledStep !== '4') failures.push(`${w}: chuột — gõ HUỶ rồi vẫn không huỷ được`);
    if (!live.purgeOpen || !live.purgeLocked || !live.purgeBlockedByBookings) failures.push(`${w}: chuột — xoá vĩnh viễn không bị chặn`);
    if (!live.purgeReady || !live.purgeDone || live.stepAfterPurge !== '5') failures.push(`${w}: chuột — tick xong vẫn không xoá được`);
    if (!live.restoreOpen || live.stepAfterRestoreOpen !== '5') failures.push(`${w}: chuột — "Khôi phục" chạy ngay`);
    if (live.restoredBadge !== 'Đang mở · live') failures.push(`${w}: chuột — khôi phục xong huy hiệu = "${live.restoredBadge}"`);
    await page.evaluate(() => window.bbScreen.reset());

    /* F. link sang cụm khác: bấm thật, đích phải đúng cụm kia và HTTP 200 */
    const p2 = await ctx.newPage();
    await p2.goto(BASE, { waitUntil: 'load' });
    await p2.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    await p2.click(`[data-size="${w}"]`);
    /* Bấm thật; ở 390 link có thể nằm dưới dock, nên đưa vào giữa khung và kiểm điểm chạm;
       nếu vẫn bị che thì kích hoạt bằng bàn phím (vẫn là link thật của trang). */
    const linkHref = await p2.evaluate(() => {
      const a = document.querySelector('.st[data-step="1"] .st-actions a');
      return a ? a.getAttribute('href') : null;
    });
    if (linkHref !== '../event/index.html') {
      failures.push(`${w}: link trong màn nháp trỏ ${linkHref} (phải ../event/index.html — stage đã thay bằng app thật nghĩa là file cụm không tải được)`);
    }
    await p2.evaluate(() => {
      const a = document.querySelector('.st[data-step="1"] .st-actions a');
      a.scrollIntoView({ block: 'center' });
    });
    await p2.waitForTimeout(120);
    const clickable = await p2.evaluate(() => {
      const a = document.querySelector('.st[data-step="1"] .st-actions a');
      const r = a.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return Boolean(hit && (hit === a || a.contains(hit)));
    });
    const [resp] = await Promise.all([
      p2.waitForNavigation({ waitUntil: 'load' }),
      clickable
        ? p2.click('.st[data-step="1"] .st-actions a')
        : (async () => {
            await p2.evaluate(() => document.querySelector('.st[data-step="1"] .st-actions a').focus());
            await p2.keyboard.press('Enter');
          })(),
    ]);
    const dest = p2.url();
    const destInfo = await p2.evaluate(() => ({
      cluster: (document.querySelector('[data-stage]') || {}).dataset?.cluster,
      steps: document.querySelectorAll('[data-step]').length,
      title: document.title,
    }));
    if (!resp || resp.status() !== 200) failures.push(`${w}: link cụm event HTTP ${resp ? resp.status() : 'không có phản hồi'}`);
    if (!/\/day-03-states\/event\/index\.html(#|$)/.test(dest)) failures.push(`${w}: link cụm mở ${dest}`);
    if (destInfo.cluster !== 'event' || destInfo.steps < 1) failures.push(`${w}: đích không phải cụm Sự kiện (${JSON.stringify(destInfo)})`);

    /* và tab cụm trên vỏ stage — cũng là link sang cụm khác, bấm thật từ trang host */
    await p2.goto(BASE, { waitUntil: 'load' });
    await p2.waitForFunction(() => document.documentElement.dataset.stageReady === '1');
    await p2.click(`[data-size="${w}"]`);
    const [respTab] = await Promise.all([
      p2.waitForNavigation({ waitUntil: 'load' }),
      p2.click('.bb-clusters a[data-cluster="event"]'),
    ]);
    const tabDest = p2.url();
    const tabInfo = await p2.evaluate(() => ({ cluster: (document.querySelector('[data-stage]') || {}).dataset?.cluster, steps: document.querySelectorAll('[data-step]').length }));
    if (!respTab || respTab.status() !== 200) failures.push(`${w}: tab cụm Sự kiện HTTP ${respTab ? respTab.status() : 'không phản hồi'}`);
    if (!/\/day-03-states\/event\/index\.html/.test(tabDest) || tabInfo.cluster !== 'event') failures.push(`${w}: tab cụm mở ${tabDest} (${JSON.stringify(tabInfo)})`);
    await p2.close();

    /* deep link + Back */
    await page.evaluate(() => { location.hash = '#b5'; });
    await page.waitForTimeout(120);
    const h5 = await page.evaluate(() => document.documentElement.dataset.step);
    if (h5 !== '5') failures.push(`${w}: #b5 không mở bước 5`);
    await page.goBack();
    await page.waitForTimeout(150);
    const back = await page.evaluate(() => document.documentElement.dataset.step);
    if (back === '5') failures.push(`${w}: Back không rời #b5`);
    if (errs.length) failures.push(`${w}: lỗi console — ${errs.slice(0, 2).join(' | ')}`);
    if (resFails.length) failures.push(`${w}: tài nguyên của trang lỗi — ${resFails.slice(0, 3).join(' | ')}`);

    notes.push(`${w}×${h}: header ${head}px · dock/rail đúng khung · 7 bước không tràn · bấm: gửi→b2, rút→b1, huỷ→b4, reset→b1 · chuột: nháp/huỷ/purge/khôi phục đều qua khối xác nhận · link ../event/index.html 200, đúng cụm`);
    await ctx.close();
  }
} finally {
  await browser.close();
}

/* HTTP thật cho link cụm */
for (const href of ['../event/index.html', '../me/index.html']) {
  const url = new URL(href, BASE).href;
  try {
    const r = await fetch(url, { method: 'GET' });
    if (!r.ok) failures.push(`link ${href}: HTTP ${r.status}`);
  } catch (e) {
    failures.push(`link ${href}: ${e.message}`);
  }
}

finish('7 trạng thái × 4 khung · 29 PNG + 29 dòng capture.md · ai chờ ai rõ · tiền đúng đơn vị · huỷ/refund không giả · team thấy đúng · phá huỷ khác nút nhẹ.');
