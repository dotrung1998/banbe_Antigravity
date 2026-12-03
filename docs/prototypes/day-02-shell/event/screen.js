/* Event cluster in the day-2 shell: Event Detail → Reserve → 30-minute hold → Ticket.
   Everything is client-side. The event data is real; the booking, attendees,
   codes and QR are a clearly-marked design sample. */
(() => {
  const KEY = 'bb:event:';
  const PRICE = 380000;
  const CAPACITY = 10;
  const MAX_QTY = 6;
  const HOLD_MS = 30 * 60 * 1000;
  const TZ = 'Asia/Ho_Chi_Minh';
  const CODES = ['BCH-7K4Q', 'BCH-9M2T', 'BCH-3N8V', 'BCH-5P1L', 'BCH-2R6K', 'BCH-8T4D'];

  const DEFAULTS = () => ({
    qty: 2,
    page: 0,
    saved: false,
    holdStart: null,
    confirmed: false,
    confirmedAt: null,
    attendees: [
      { name: 'Minh Anh', dob: '1996-03-14', email: '' },
      { name: 'Thu Hà', dob: '1998-08-22', email: '' },
    ],
  });

  const state = load();
  const screen = document.querySelector('.ev-screen');
  let currentStep = 1;
  let busy = false;
  let success = false;
  let expiredNotified = false;
  let renderedQty = -1;
  let lastQrKey = '';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const reduceMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const fmtVnd = (n) => `${new Intl.NumberFormat('vi-VN').format(n)}₫`;
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  function load() {
    const base = DEFAULTS();
    try {
      const raw = sessionStorage.getItem(`${KEY}state`);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      const attendees = Array.isArray(saved.attendees) && saved.attendees.length
        ? saved.attendees.map((a) => ({ name: '', dob: '', email: '', ...a }))
        : base.attendees;
      return { ...base, ...saved, attendees };
    } catch {
      return base;
    }
  }

  function save() {
    try { sessionStorage.setItem(`${KEY}state`, JSON.stringify(state)); } catch { /* private mode */ }
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function displayDob(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function clockText(ms) {
    const parts = new Intl.DateTimeFormat('vi-VN', {
      timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(ms));
    const get = (type) => parts.find((p) => p.type === type)?.value || '';
    return `${get('hour')}:${get('minute')}`;
  }

  function dayMonthText(ms) {
    const parts = new Intl.DateTimeFormat('vi-VN', {
      timeZone: TZ, day: '2-digit', month: '2-digit',
    }).formatToParts(new Date(ms));
    const get = (type) => parts.find((p) => p.type === type)?.value || '';
    return `${get('day')}.${get('month')}`;
  }

  const confirmedText = (ms) => (ms ? `${dayMonthText(ms)} · ${clockText(ms)}` : '');

  function holdLeft() {
    if (!state.holdStart) return HOLD_MS;
    return Math.max(0, state.holdStart + HOLD_MS - Date.now());
  }

  const isExpired = () => !!state.holdStart && !state.confirmed && holdLeft() === 0;
  const liveBooking = () => state.confirmed || (!!state.holdStart && !isExpired());
  const heldQty = () => (liveBooking() ? state.qty : 0);
  const seatsLeft = () => Math.max(0, CAPACITY - heldQty());
  const phase = () => (state.confirmed ? 'confirmed' : (isExpired() ? 'expired' : 'holding'));

  function mmss(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  function attendeeIssue(index) {
    const a = state.attendees[index];
    if (!a) return `Nhập họ tên cho vé ${index + 1}`;
    if ((a.name || '').trim().length < 2) return `Nhập họ tên cho vé ${index + 1}`;
    if (!a.dob) return `Chọn ngày sinh cho vé ${index + 1}`;
    if (a.dob > todayIso()) return `Kiểm tra ngày sinh của vé ${index + 1}`;
    if (index > 0 && (a.email || '').trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim())) {
      return `Kiểm tra email của vé ${index + 1}`;
    }
    return null;
  }

  function firstIssue() {
    for (let i = 0; i < state.qty; i += 1) {
      const issue = attendeeIssue(i);
      if (issue) return issue;
    }
    return null;
  }

  function ensureAttendees() {
    while (state.attendees.length < state.qty) {
      state.attendees.push({ name: '', dob: '', email: '' });
    }
  }

  function text(selector, value) {
    $$(selector).forEach((node) => { node.textContent = value; });
  }

  function updateHeader() {
    const title = currentStep === 1 ? 'Sự kiện' : currentStep === 2 ? 'Giữ chỗ' : 'Vé';
    const back = currentStep === 1 ? 'Khám phá' : 'Sự kiện';
    text('[data-head-title]', title);
    text('[data-head-back-label]', back);
    const link = $('[data-head-back]');
    if (link) link.setAttribute('aria-label', `Về ${back}`);
    const detail = $('[data-detail-scroll]');
    screen.dataset.over = currentStep === 1 && (!detail || detail.scrollTop < 24) ? '1' : '0';
  }

  function render(step) {
    currentStep = clamp(Number(step) || 1, 1, 4);
    // A deep link into the hold or the ticket creates the state that screen needs.
    if (currentStep >= 3 && !state.holdStart) {
      state.holdStart = Date.now();
      expiredNotified = false;
    }
    if (currentStep === 4 && !state.confirmed) {
      state.confirmed = true;
      state.confirmedAt = Date.now();
      state.holdStart = state.holdStart || Date.now() - 8 * 60 * 1000;
    }
    if (currentStep >= 3) save();

    const detail = $('.ev-step[data-step="1"]');
    const reserve = $('.ev-step[data-step="2"]');
    const ticket = $('.ev-step[data-step="3"]');
    if (detail) detail.hidden = currentStep !== 1;
    if (reserve) reserve.hidden = currentStep !== 2;
    if (ticket) ticket.hidden = currentStep < 3;

    screen.dataset.flow = currentStep > 1 ? '1' : '0';

    const scroller = currentStep === 1 ? $('[data-detail-scroll]') : currentStep === 2 ? $('.flow-scroll') : $('.ticket-scroll');
    if (scroller) scroller.scrollTop = 0;
    updateHeader();

    renderAttendees(true);
    updateAll();
    requestAnimationFrame(updateSpy);
  }

  function updateAll() {
    state.qty = clamp(Number(state.qty) || 1, 1, Math.min(MAX_QTY, CAPACITY));
    ensureAttendees();
    state.page = clamp(Number(state.page) || 0, 0, state.qty - 1);

    const total = PRICE * state.qty;
    const issue = firstIssue();
    const live = liveBooking();

    text('[data-seats]', `${seatsLeft()} chỗ`);
    text('[data-order-total]', fmtVnd(total));
    text('[data-order-line]', `${state.qty} vé × ${fmtVnd(PRICE)}`);
    text('[data-order-qty]', String(state.qty));
    text('[data-qty-label]', `${state.qty} vé`);
    text('[data-qty-total]', fmtVnd(total));
    const qtyOut = $('[data-qty-out]');
    if (qtyOut) qtyOut.textContent = String(state.qty);

    const long = busy ? 'Đang giữ chỗ…' : success ? 'Đã giữ chỗ ✓' : live ? 'Xem vé của bạn' : issue ? 'Thiếu thông tin' : `Giữ ${state.qty} chỗ · 30 phút`;
    const short = busy ? 'Đang giữ…' : success ? 'Đã giữ ✓' : live ? 'Xem vé' : issue ? 'Thiếu thông tin' : `Giữ ${state.qty} chỗ`;
    text('[data-hold-label]', long);
    text('[data-hold-label-short]', short);
    $$('[data-hold]').forEach((button) => {
      button.disabled = busy || success || (!live && !!issue);
    });
    $$('[data-qty]').forEach((button) => { button.disabled = live; });

    const reason = $('[data-hold-reason]');
    if (reason) {
      const show = !live && !busy && !success && issue;
      reason.hidden = !show;
      reason.textContent = show ? `${issue}.` : '';
    }

    updateExisting();
    updateLedger();
    updateTicket();
    updateSave();
  }

  function updateExisting() {
    const banner = $('[data-existing]');
    if (!banner) return;
    const live = liveBooking();
    banner.hidden = !live;
    if (!live) return;
    text('[data-existing-text]', state.confirmed ? 'Bạn đã có vé cho buổi này.' : `Bạn đang giữ ${state.qty} chỗ cho buổi này.`);
    const link = $('[data-existing-link]');
    if (link) link.dataset.go = state.confirmed ? '4' : '3';
  }

  function updateLedger() {
    const ledger = $('[data-ledger]');
    if (!ledger) return;
    const taken = heldQty();
    const released = isExpired();
    ledger.replaceChildren();
    for (let i = 0; i < CAPACITY; i += 1) {
      const tick = document.createElement('i');
      if (released) tick.className = 'released';
      else if (i < taken) tick.className = 'taken';
      ledger.append(tick);
    }
  }

  function updateSave() {
    const button = $('[data-save]');
    if (!button) return;
    button.setAttribute('aria-pressed', state.saved ? 'true' : 'false');
    button.setAttribute('aria-label', state.saved ? 'Bỏ lưu sự kiện' : 'Lưu sự kiện');
  }

  let holdSeq = 0;

  function renderAttendees(force = false) {
    const box = $('[data-attendees]');
    if (!box) return;
    if (!force && renderedQty === state.qty) return;
    renderedQty = state.qty;
    ensureAttendees();
    box.innerHTML = state.attendees.slice(0, state.qty).map((a, i) => {
      const name = `<label class="field"><span>Họ và tên</span><input data-att="${i}" data-field="name" value="${esc(a.name)}" autocomplete="off" placeholder="Họ và tên"></label>`;
      const dob = i === 0
        ? `<div class="field"><span>Ngày sinh</span><div class="readonly">${esc(displayDob(a.dob))}<em>từ hồ sơ</em></div></div>`
        : `<label class="field"><span>Ngày sinh</span><input class="dob-input" type="date" data-att="${i}" data-field="dob" value="${esc(a.dob)}" max="${todayIso()}"></label>`;
      const email = i > 0
        ? `<label class="field"><span>Email (không bắt buộc)</span><input type="email" data-att="${i}" data-field="email" value="${esc(a.email)}" autocomplete="off" inputmode="email" placeholder="Email (không bắt buộc)"></label>`
        : '';
      return `<div class="attendee"><div class="attendee-head"><b>Vé ${i + 1}</b><span>${i === 0 ? 'của bạn' : 'khách'}</span></div>${name}${dob}${email}</div>`;
    }).join('');
  }

  function updateTicket() {
    const p = phase();
    const confirmed = p === 'confirmed';
    const holdingView = p === 'holding' || p === 'expired';
    const page = state.page;
    const attendee = state.attendees[page] || { name: '' };
    const holder = (attendee.name || '').trim() || 'Bạn';
    const label = `Vé ${page + 1}/${state.qty}`;
    const ref = CODES[page] || CODES[0];

    text('[data-holder]', holder);
    text('[data-page-label]', `${label} · ${holder}`);
    text('[data-page-tag]', label);
    text('[data-page-count]', `${page + 1} / ${state.qty}`);
    text('[data-ticket-code]', confirmed ? `${ref}-MẪU` : '•••• ••••');
    text('[data-ref-code]', ref);
    if (confirmed && !state.confirmedAt) state.confirmedAt = Date.now();
    text('[data-stamp-label]', confirmed ? 'Xác nhận' : 'Giữ đến');
    text('[data-stamp-time]', confirmed ? confirmedText(state.confirmedAt) : state.holdStart ? clockText(state.holdStart + HOLD_MS) : '');
    text('[data-confirmed-at]', confirmedText(state.confirmedAt));

    const status = $('[data-status]');
    if (status) {
      status.className = `statusstrip is-${p}`;
      if (confirmed) {
        text('[data-status-title]', 'Đã xác nhận');
        text('[data-status-sub]', `Nhà Chung xác nhận lúc ${confirmedText(state.confirmedAt)}`);
      } else if (p === 'expired') {
        text('[data-status-title]', 'Đã hết 30 phút giữ chỗ');
        text('[data-status-sub]', 'Chỗ đã được nhả. Về sự kiện để giữ lại.');
      } else {
        text('[data-status-title]', `Đang giữ ${state.qty} chỗ`);
        text('[data-status-sub]', 'Chuyển khoản cho Nhà Chung trước khi hết giờ');
      }
    }

    const timer = $('[data-countdown]');
    if (timer) {
      timer.hidden = confirmed;
      timer.textContent = p === 'holding' ? mmss(holdLeft()) : '00:00';
    }

    const stamp = $('[data-stamp]');
    if (stamp) {
      stamp.className = `stamp is-${p}`;
      stamp.textContent = confirmed ? 'ĐÃ XÁC NHẬN' : p === 'expired' ? 'HẾT HẠN' : 'ĐANG GIỮ';
    }

    $$('[data-side-holding]').forEach((el) => { el.hidden = !holdingView; });
    $$('[data-side-confirmed]').forEach((el) => { el.hidden = !confirmed; });
    $$('[data-when="holding"]').forEach((el) => { el.hidden = !holdingView; });
    $$('[data-when="confirmed"]').forEach((el) => { el.hidden = !confirmed; });
    $$('[data-confirm]').forEach((button) => {
      button.disabled = p !== 'holding';
      button.textContent = p === 'expired' ? 'Đã hết hạn giữ chỗ' : 'Mô phỏng: Nhà Chung xác nhận';
    });

    const prev = $('[data-page="-1"]');
    const next = $('[data-page="1"]');
    if (prev) prev.disabled = page <= 0;
    if (next) next.disabled = page >= state.qty - 1;

    const qrLive = $('[data-qr]');
    const qrLocked = $('[data-qr-locked]');
    if (qrLive) qrLive.hidden = !confirmed;
    if (qrLocked) qrLocked.hidden = confirmed;
    if (confirmed) updateQr(ref);

    const journeyTicket = $('[data-journey-ticket]');
    if (journeyTicket) journeyTicket.className = confirmed ? 'done' : 'now';

    text('[data-whatsnext]', confirmed
      ? 'Vé đã sẵn sàng. Ngày 28.11 lúc 18:30, tại Quận 10.'
      : 'Chuyển khoản cho Nhà Chung, rồi chờ xác nhận. Vé và QR mở sau khi chủ nhà xác nhận.');
    text('[data-wn-text]', 'Nhắn Nhà Chung');
    text('[data-demo-note]', confirmed
      ? 'QR trong vé chỉ là mẫu. Không dùng để vào cửa.'
      : 'Nút xác nhận chỉ để đi tiếp trong prototype. App thật chờ chủ nhà xác nhận.');
  }

  function updateQr(ref) {
    if (lastQrKey === ref) return;
    lastQrKey = ref;
    const art = $('[data-qr-art]');
    if (art) art.innerHTML = qrSvg(ref);
  }

  function qrSvg(seed) {
    const N = 25;
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seed.length; i += 1) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    let t = h >>> 0;
    const random = () => {
      t += 0x6d2b79f5;
      let r = t;
      r = Math.imul(r ^ (r >>> 15), r | 1);
      r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
    const finder = (x, y) => {
      if (x === 0 || x === 6 || y === 0 || y === 6) return true;
      return x >= 2 && x <= 4 && y >= 2 && y <= 4;
    };
    let cells = `<rect width="${N}" height="${N}" fill="#fff"/>`;
    for (let y = 0; y < N; y += 1) {
      for (let x = 0; x < N; x += 1) {
        const topLeft = x < 7 && y < 7;
        const topRight = x >= N - 7 && y < 7;
        const bottomLeft = x < 7 && y >= N - 7;
        let on;
        if (topLeft) on = finder(x, y);
        else if (topRight) on = finder(x - (N - 7), y);
        else if (bottomLeft) on = finder(x, y - (N - 7));
        else if (x === 7 || y === 7 || x === N - 8 || y === N - 8) on = false;
        else on = random() > 0.54;
        if (on) cells += `<rect x="${x}" y="${y}" width="1" height="1" fill="#1b1916"/>`;
      }
    }
    return `<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges" role="img" aria-label="QR mẫu, không dùng để vào cửa">${cells}</svg>`;
  }

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    $$('.sectiontabs button').forEach((button) => button.classList.toggle('on', button.dataset.jump === id));
  }

  function updateSpy() {
    if (currentStep !== 1) return;
    const scroller = $('[data-detail-scroll]');
    if (!scroller) return;
    const line = scroller.getBoundingClientRect().top + 170;
    const sections = $$('[data-spy]');
    const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
    let active = 'i-when';
    if (atEnd && sections.length) {
      active = sections[sections.length - 1].id;
    } else {
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= line) active = section.id;
      });
    }
    $$('.sectiontabs button').forEach((button) => button.classList.toggle('on', button.dataset.jump === active));
  }

  function placeHold() {
    if (liveBooking()) {
      if (window.BBStage) window.BBStage.go(state.confirmed ? 4 : 3);
      return;
    }
    if (busy) return;
    const issue = firstIssue();
    if (issue) { updateAll(); return; }
    const seq = ++holdSeq;
    busy = true;
    success = false;
    updateAll();
    window.setTimeout(() => {
      if (seq !== holdSeq) return;
      state.holdStart = Date.now();
      state.confirmed = false;
      state.confirmedAt = null;
      state.page = 0;
      expiredNotified = false;
      busy = false;
      success = true;
      save();
      updateAll();
      window.setTimeout(() => {
        if (seq !== holdSeq) return;
        success = false;
        updateAll();
        if (window.BBStage) window.BBStage.go(3);
      }, 460);
    }, 760);
  }

  function tick() {
    if (!state.holdStart || state.confirmed) return;
    const left = holdLeft();
    if (left === 0) {
      if (!expiredNotified) {
        expiredNotified = true;
        updateAll();
      }
      return;
    }
    if (currentStep >= 3) {
      $$('[data-countdown]').forEach((node) => { if (!node.hidden) node.textContent = mmss(left); });
    }
  }

  function onClick(event) {
    const go = event.target.closest('[data-go]');
    if (go) {
      event.preventDefault();
      if (window.BBStage) window.BBStage.go(Number(go.dataset.go));
      return;
    }
    const jump = event.target.closest('[data-jump]');
    if (jump) { scrollToSection(jump.dataset.jump); return; }
    const saveButton = event.target.closest('[data-save]');
    if (saveButton) { state.saved = !state.saved; save(); updateSave(); return; }
    const qtyButton = event.target.closest('[data-qty]');
    if (qtyButton && !qtyButton.disabled) {
      const next = clamp(state.qty + Number(qtyButton.dataset.qty), 1, Math.min(MAX_QTY, CAPACITY));
      if (next !== state.qty) {
        state.qty = next;
        ensureAttendees();
        state.page = Math.min(state.page, state.qty - 1);
        save();
        renderAttendees(true);
        updateAll();
      }
      return;
    }
    const holdButton = event.target.closest('[data-hold]');
    if (holdButton) { placeHold(); return; }
    const confirmButton = event.target.closest('[data-confirm]');
    if (confirmButton) {
      if (confirmButton.disabled || phase() !== 'holding') return;
      state.confirmed = true;
      state.confirmedAt = Date.now();
      save();
      updateAll();
      if (window.BBStage) window.BBStage.go(4);
      return;
    }
    const pageButton = event.target.closest('[data-page]');
    if (pageButton && !pageButton.disabled) {
      state.page = clamp(state.page + Number(pageButton.dataset.page), 0, state.qty - 1);
      save();
      updateAll();
    }
  }

  function onInput(event) {
    const input = event.target.closest('[data-att]');
    if (!input) return;
    const index = Number(input.dataset.att);
    const field = input.dataset.field;
    if (!state.attendees[index] || !field) return;
    state.attendees[index][field] = input.value;
    save();
    updateAll();
  }

  function wireShell() {
    const detail = $('[data-detail-scroll]');
    detail?.addEventListener('scroll', () => {
      if (currentStep !== 1) return;
      const over = detail.scrollTop < 24;
      if ((screen.dataset.over === '1') !== over) {
        screen.dataset.over = over ? '1' : '0';
      }
      requestAnimationFrame(updateSpy);
    }, { passive: true });

    $('[data-head-back]')?.addEventListener('click', (event) => {
      if (currentStep === 1) return;
      event.preventDefault();
      if (window.BBStage) window.BBStage.go(1);
    });

    $$('[data-shell-option]').forEach((button) => {
      button.addEventListener('click', () => {
        const mode = button.dataset.shellOption === 'bare' ? 'bare' : 'rail';
        screen.dataset.shell = mode;
        $$('[data-shell-option]').forEach((option) => {
          option.setAttribute('aria-pressed', option.dataset.shellOption === mode ? 'true' : 'false');
        });
      });
    });
  }

  function init() {
    wireShell();
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onInput);
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (event.target.closest('input, textarea, select')) return;
      if (currentStep > 1 && window.BBStage) window.BBStage.go(1);
    });
    window.setInterval(tick, 1000);
    updateAll();
  }

  function reset() {
    const fresh = DEFAULTS();
    state.qty = fresh.qty;
    state.page = fresh.page;
    state.saved = fresh.saved;
    state.holdStart = fresh.holdStart;
    state.confirmed = fresh.confirmed;
    state.confirmedAt = fresh.confirmedAt;
    state.attendees = fresh.attendees;
    busy = false;
    success = false;
    holdSeq += 1;
    expiredNotified = false;
    renderedQty = -1;
    lastQrKey = '';
    try {
      Object.keys(sessionStorage)
        .filter((key) => key.startsWith(KEY))
        .forEach((key) => sessionStorage.removeItem(key));
    } catch { /* private mode */ }
    render(1);
  }

  init();
  window.bbScreen = { steps: 4, render, reset };
})();
