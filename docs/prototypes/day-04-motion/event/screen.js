/* Event cluster, day 3: the same real event (bunchay) under five bad states,
   three roles and three dead-ticket cases. Everything is client-side. The event
   data is real; booking, attendees, codes and QR are a clearly-marked sample. */
(() => {
  // V2: one shared story (shared/fixture.js). The clock is fixed at FX.now (12:00 T7 28.11);
  // a hold placed "now" reads "Giữ đến 12:30" and the countdown only uses real elapsed time.
  const FX = window.BB_FIXTURE || {};
  const FX_EVENT = FX.event || {};
  const KEY = 'bb:event:v2:';
  const PRICE = FX_EVENT.price || 380000;
  const CAPACITY = FX_EVENT.capacity || 10;
  const MAX_QTY = FX_EVENT.maxPerPerson || 6;
  const HOLD_MS = (FX_EVENT.holdMinutes || 30) * 60 * 1000;
  const TZ = FX.tz || 'Asia/Ho_Chi_Minh';
  const NOW = FX.now || Date.parse('2026-11-28T12:00:00+07:00');
  const PLACE = FX_EVENT.place || 'Quận 10 · Khu phố 4';
  const AREA = FX_EVENT.area || 'Quận 10';
  const CODES = ['BCH-7K4Q', 'BCH-9M2T', 'BCH-3N8V', 'BCH-5P1L', 'BCH-2R6K', 'BCH-8T4D'];
  // The host confirmed on 25.11 20:41, before the 27.11 10:20 cancellation.
  const CONFIRMED_AT = (FX.timeline && FX.timeline.confirmed) || Date.parse('2026-11-25T20:41:00+07:00');
  const icon = (name, size = 16) => (typeof window.BBIcon === 'function' ? window.BBIcon(name, size) : '');

  const STEPS = {
    1: { view: 'detail', state: 'live', role: 'member', name: 'Còn vé' },
    2: { view: 'reserve', state: 'live', role: 'member', name: 'Giữ chỗ' },
    3: { view: 'ticket', state: 'live', role: 'member', ticket: 'holding', name: 'Đang giữ' },
    4: { view: 'ticket', state: 'live', role: 'member', ticket: 'confirmed', name: 'Vé sống' },
    5: { view: 'detail', state: 'soldout', role: 'member', name: 'Hết vé' },
    6: { view: 'detail', state: 'cancelled', role: 'member', name: 'Đã huỷ' },
    7: { view: 'detail', state: 'ended', role: 'member', name: 'Đã kết thúc' },
    8: { view: 'ticket', state: 'live', role: 'member', ticket: 'expired', name: 'Hết hạn giữ' },
    9: { view: 'detail', state: 'live', role: 'guest', name: 'Khách' },
    10: { view: 'detail', state: 'invite', role: 'invited', name: 'Invite-only' },
    11: { view: 'detail', state: 'live', role: 'host', name: 'Host' },
    12: { view: 'ticket', state: 'cancelled', role: 'member', ticket: 'cancelled', name: 'Vé huỷ' },
    13: { view: 'ticket', state: 'ended', role: 'member', ticket: 'ended', name: 'Vé đã qua' },
    14: { view: 'bank', state: 'live', role: 'member', bank: 'matched', name: 'Khớp tiền' },
    15: { view: 'bank', state: 'live', role: 'member', bank: 'mismatch', name: 'Sai số tiền' },
    16: { view: 'bank', state: 'live', role: 'member', bank: 'late', name: 'Trả trễ' },
    17: { view: 'bank', state: 'live', role: 'member', bank: 'duplicate', name: 'Trả hai lần' },
  };
  const BANK_QTY = 2; // the bank states tell one sample story: two tickets, 2 × 380.000₫
  const TOTAL_STEPS = 17;
  const variants = { 12: false, 15: false, 16: false };
  // Sample accounts, masked: the account the guest paid from, and a saved one.
  const PAYER = 'VCB ···· 4821 · NGUYEN MINH ANH';
  const SAVED = 'MB Bank ···· 9917 · NGUYEN MINH ANH';

  const DEFAULTS = () => ({
    qty: 1,
    page: 0,
    saved: false,
    holdStart: null, // fixture time the hold was placed (always FX.now)
    holdReal: null, // real wall time it was placed, only for the countdown
    confirmed: false,
    confirmedAt: null,
    via: null, // 'bank' when the bank feed confirmed the payment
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

  // Làm lại must leave no choice behind. A render() after reset writes the default
  // state again, so the key is removed whenever the state is exactly the default.
  function isDefaultState() {
    const d = DEFAULTS();
    return state.qty === d.qty
      && state.page === d.page
      && state.saved === d.saved
      && state.holdStart === d.holdStart
      && state.holdReal === d.holdReal
      && state.confirmed === d.confirmed
      && state.confirmedAt === d.confirmedAt
      && state.via === d.via
      && JSON.stringify(state.attendees) === JSON.stringify(d.attendees);
  }

  function save() {
    try {
      if (isDefaultState()) {
        sessionStorage.removeItem(`${KEY}state`);
        return;
      }
      sessionStorage.setItem(`${KEY}state`, JSON.stringify(state));
    } catch { /* private mode */ }
  }

  function todayIso() {
    const d = new Date(NOW);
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
    if (!state.holdStart || !state.holdReal) return HOLD_MS;
    return Math.max(0, HOLD_MS - (Date.now() - state.holdReal));
  }

  const isExpired = () => !!state.holdStart && !state.confirmed && holdLeft() === 0;
  const liveBooking = () => state.confirmed || (!!state.holdStart && !isExpired());
  const heldQty = () => (liveBooking() ? state.qty : 0);
  const seatsLeft = () => Math.max(0, CAPACITY - heldQty());

  const cfgNow = () => STEPS[currentStep] || STEPS[1];
  const roleNow = () => cfgNow().role;
  const eventState = () => cfgNow().state;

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

  function backTarget() {
    if (currentStep === 12) return 6;
    if (currentStep === 13) return 7;
    return 1;
  }

  function updateHeader() {
    const view = cfgNow().view;
    const holding = view === 'ticket' && cfgNow().ticket === 'holding';
    const title = view === 'detail' ? 'Sự kiện' : view === 'reserve' ? 'Giữ chỗ' : view === 'bank' || holding ? 'Thanh toán' : 'Vé';
    const back = view === 'detail' ? 'Khám phá' : 'Sự kiện';
    text('[data-head-title]', title);
    text('[data-head-back-label]', back);
    const link = $('[data-head-back]');
    if (link) link.setAttribute('aria-label', `Về ${back}`);
    const detail = $('[data-detail-scroll]');
    screen.dataset.over = view === 'detail' && (!detail || detail.scrollTop < 24) ? '1' : '0';
  }

  function render(step) {
    if (Number(step) !== currentStep) { variants[12] = false; variants[15] = false; variants[16] = false; }
    currentStep = clamp(Number(step) || 1, 1, TOTAL_STEPS);
    const cfg = cfgNow();

    // Each deep link materialises the state its screen needs, and forces its ticket phase.
    // Fixture clock: every hold was placed at FX.now (12:00), so it runs until 12:30.
    if (cfg.view === 'ticket' && !state.holdStart) { state.holdStart = NOW; state.holdReal = Date.now(); }
    if (cfg.ticket === 'holding') {
      state.confirmed = false;
      state.confirmedAt = null;
      // Entering the hold state always starts a fresh 30-minute countdown.
      state.holdStart = NOW;
      state.holdReal = Date.now();
      expiredNotified = false;
      state.via = null;
    }
    if (cfg.ticket === 'confirmed') {
      state.confirmed = true;
      state.confirmedAt = CONFIRMED_AT;
    }
    if (cfg.view === 'bank') {
      state.qty = BANK_QTY;
      ensureAttendees();
      if (!state.holdStart) { state.holdStart = NOW; state.holdReal = Date.now(); }
    }
    if (cfg.ticket === 'expired') {
      // The same 12:00 hold, seen after 12:30: "Hết hạn lúc 12:30".
      state.confirmed = false;
      state.confirmedAt = null;
      state.holdStart = NOW;
      state.holdReal = Date.now() - (HOLD_MS + 60 * 1000);
      expiredNotified = false;
    }
    if (cfg.ticket === 'cancelled' || cfg.ticket === 'ended') {
      state.confirmed = true;
      state.confirmedAt = CONFIRMED_AT;
    }
    if (cfg.view !== 'ticket') {
      // The detail states are snapshots: a confirmation from a previous ticket step must not turn
      // "sold out" into "you hold 2 seats", but a live hold may still reduce the seats shown.
      expiredNotified = false;
    }
    save();

    screen.dataset.state = cfg.state;
    screen.dataset.role = cfg.role;
    screen.dataset.view = cfg.view;

    const detail = $('.ev-step[data-step="1"]');
    const reserve = $('.ev-step[data-step="2"]');
    const ticket = $('.ev-step[data-step="3"]');
    const bankSec = $('.ev-step[data-step="bank"]');
    if (bankSec) bankSec.hidden = cfg.view !== 'bank';
    if (detail) detail.hidden = cfg.view !== 'detail';
    if (reserve) reserve.hidden = cfg.view !== 'reserve';
    if (ticket) ticket.hidden = cfg.view !== 'ticket';

    screen.dataset.flow = cfg.view === 'detail' ? '0' : '1';

    const scroller = cfg.view === 'detail' ? $('[data-detail-scroll]') : cfg.view === 'reserve' ? $('.flow-scroll') : cfg.view === 'bank' ? $('.bankflow .ticket-scroll') : $('.ticketflow .ticket-scroll');
    if (scroller) scroller.scrollTop = 0;
    updateHeader();
    updateStateBar();

    renderAttendees(true);
    updateAll();
    requestAnimationFrame(() => { onDetailScroll(); placeInk(); });
  }

  function updateStateBar() {
    $$('[data-state-step]').forEach((button) => {
      const on = Number(button.dataset.stateStep) === currentStep;
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.setAttribute('aria-current', on ? 'step' : 'false');
    });
    text('[data-caption-state]', `${currentStep} · ${cfgNow().name}`);
  }

  function updateAll() {
    state.qty = clamp(Number(state.qty) || 1, 1, Math.min(MAX_QTY, CAPACITY));
    ensureAttendees();
    state.page = clamp(Number(state.page) || 0, 0, state.qty - 1);

    const cfg = cfgNow();
    const total = PRICE * state.qty;
    const issue = firstIssue();
    const live = liveBooking();
    const seatCount = cfg.view === 'detail' && cfg.state === 'soldout' ? 0 : seatsLeft();

    text('[data-seats]', `${seatCount} chỗ`);
    text('[data-order-total]', fmtVnd(total));
    text('[data-order-line]', `${state.qty} vé × ${fmtVnd(PRICE)}`);
    text('[data-order-qty]', String(state.qty));
    text('[data-qty-label]', `${state.qty} vé`);
    text('[data-qty-total]', fmtVnd(total));
    const qtyOut = $('[data-qty-out]');
    if (qtyOut) qtyOut.textContent = String(state.qty);

    const long = busy ? 'Đang giữ chỗ…' : success ? 'Đã giữ chỗ' : live ? 'Xem vé của bạn' : issue ? 'Thiếu thông tin' : `Giữ ${state.qty} chỗ · 30 phút`;
    const short = busy ? 'Đang giữ…' : success ? 'Đã giữ' : live ? 'Xem vé' : issue ? 'Thiếu thông tin' : `Giữ ${state.qty} chỗ`;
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

    applyDetail(cfg);
    updateExisting();
    updateLedger();
    updateTicket();
    updateBank();
    updateRefundCard();
    updateCaption();
    updateSave();
  }

  const DETAIL_COPY = {
    live: { note: null },
    invite: { k: 'Bạn đã được mời', t: 'Buổi này chỉ dành cho khách của Nhà Chung. Bạn có thể giữ chỗ ngay.' },
    soldout: { k: 'Muốn chờ chỗ trống?', t: 'Sự kiện vẫn diễn ra. Nhắn Nhà Chung để được báo khi có người nhả chỗ.' },
    cancelled: { k: 'Hoàn tiền 100%', t: 'Nếu bạn đã chuyển tiền, tiền hoàn về đúng tài khoản đã trả. Nhà Chung chuyển hoàn cho bạn.' },
    ended: { k: 'Biên nhận', t: 'Vé không còn dùng để vào cửa. Biên nhận (nếu có) nằm trong Của tôi.' },
    host: { k: 'Bạn là chủ nhà', t: 'Khách thấy đúng trang này. 10 chỗ, 0 đã đặt.' },
  };

  function countdownText() {
    const start = FX_EVENT.start || Date.parse('2026-11-28T18:30:00+07:00');
    const mins = Math.max(0, Math.round((start - NOW) / 60000));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `Hôm nay · còn ${h} giờ${m ? ` ${m} phút` : ''}`;
  }

  function applyDetail(cfg) {
    if (cfg.view !== 'detail') return;
    const st = cfg.state;
    const role = cfg.role;
    const isHost = role === 'host';
    const live = st === 'live' || st === 'invite';
    const booked = role === 'member' && live && liveBooking();

    $$('[data-invite-pill]').forEach((n) => { n.hidden = st !== 'invite'; });
    // The host manages, it does not save, message or report itself.
    $$('[data-host-hide]').forEach((node) => { node.hidden = isHost; });
    $$('[data-host-only]').forEach((node) => { node.hidden = !isHost; });
    $$('[data-save]').forEach((node) => { node.hidden = isHost && node.closest('.v23-nav') ? false : node.hidden; });

    // Stub: the countdown only while the event is still ahead; the seat pill (or the stamp) carries the state once.
    const count = $('[data-stub-count]');
    if (count) {
      count.hidden = !live && st !== 'soldout';
      const span = count.lastChild;
      if (span) span.textContent = countdownText();
    }
    const seats = seatsLeft();
    const seat = $('[data-seat-pill]');
    const seatText = $('[data-seat-text]');
    const stamp = $('[data-stamp-v23]');
    let kind = 'open';
    let label = `Còn ${seats} vé`;
    if (st === 'soldout') { kind = 'alert'; label = 'Hết vé'; }
    else if (st === 'cancelled') { kind = 'alert'; label = 'Đã huỷ'; }
    else if (st === 'ended') { kind = 'done'; label = 'Đã kết thúc'; }
    else if (isHost) { label = `Còn ${CAPACITY} vé`; }
    else if (seats <= 3) kind = 'few';
    if (seat) { seat.dataset.kind = kind; seat.hidden = booked; }
    if (seatText) seatText.textContent = label;
    if (stamp) {
      stamp.hidden = !booked;
      if (booked) {
        stamp.dataset.kind = state.confirmed ? 'confirmed' : 'held';
        text('[data-stamp-text]', state.confirmed ? 'Đã xác nhận' : 'Đã giữ');
        const ico = $('[data-stamp-ico]');
        if (ico) ico.innerHTML = icon(state.confirmed ? 'check' : 'clock', 12);
      }
    }
    const lip = $('[data-lip]');
    if (lip) lip.hidden = !live && st !== 'soldout';

    const copy = DETAIL_COPY[isHost ? 'host' : st];
    const note = $('[data-v23-note]');
    if (note) {
      note.hidden = !copy || !copy.k;
      if (copy && copy.k) {
        text('[data-v23-note-k]', copy.k);
        text('[data-v23-note-t]', copy.t);
      }
    }

    // Bar: the reserve controls only where reserving is possible; every other state is one row, one solid button.
    const reserveBar = $('[data-bar-reserve]');
    const single = $('[data-bar-single]');
    const barEl = $('[data-v23-bar]');
    const canReserve = live && !isHost && !booked;
    if (reserveBar) reserveBar.hidden = !canReserve;
    if (single) single.hidden = canReserve;
    if (barEl) barEl.dataset.mode = canReserve ? 'reserve' : 'single';
    if (canReserve) {
      const cap = qtyCap();
      if (state.qty > cap) state.qty = cap;
      syncBar();
    } else {
      const one = $('[data-single-1]');
      const two = $('[data-single-2]');
      const set = (el, label, href, go) => {
        if (!el) return;
        el.hidden = !label;
        if (!label) return;
        el.textContent = label;
        el.setAttribute('href', href);
        if (go) el.dataset.go = go; else delete el.dataset.go;
      };
      if (isHost) { set(one, 'Quản lý sự kiện', '../host/index.html#b1'); set(two, null); }
      else if (booked) { set(one, state.confirmed ? 'Xem vé của bạn' : 'Xem vé và trả tiền', '#', state.confirmed ? '4' : '3'); set(two, null); }
      else if (st === 'soldout') { set(one, 'Tìm buổi khác', '../discover/index.html#b1'); set(two, 'Nhắn Nhà Chung', '../me/index.html#b4'); }
      else if (st === 'cancelled') { set(one, 'Nhắn Nhà Chung', '../me/index.html#b4'); set(two, 'Tìm buổi khác', '../discover/index.html'); }
      else { set(one, 'Xem lại trong Của tôi', '../me/index.html#b2'); set(two, 'Tìm buổi khác', '../discover/index.html'); }
    }
  }

  // Ticket quantity: 1 · 2 · 3 · 4+ with a stepper, capped at 6 per person and at the seats left.
  function qtyCap() {
    const free = cfgNow().state === 'soldout' ? 0 : CAPACITY;
    return Math.max(1, Math.min(MAX_QTY, free));
  }

  function syncBar() {
    const cfg = cfgNow();
    const guest = cfg.role === 'guest';
    const cap = qtyCap();
    const q = clamp(state.qty, 1, cap);
    const more = q >= 4;
    $$('.v23-chip[data-q]').forEach((chip) => {
      const n = Number(chip.dataset.q);
      chip.setAttribute('aria-pressed', !more && n === q ? 'true' : 'false');
      chip.disabled = n > cap;
    });
    const moreChip = $('[data-q-more]');
    const stepper = $('[data-stepper]');
    const chips = $('[data-chips]');
    if (moreChip) {
      moreChip.hidden = more;
      moreChip.disabled = cap < 4;
      moreChip.setAttribute('aria-pressed', 'false');
    }
    if (stepper) stepper.hidden = !more;
    if (chips) chips.dataset.more = more ? 'on' : 'off';
    text('[data-qnum]', String(q));
    const minus = $('[data-q-step="-1"]');
    const plus = $('[data-q-step="1"]');
    if (minus) minus.disabled = false;
    if (plus) plus.disabled = false;
    text('[data-bar-total]', fmtVnd(PRICE * q));
    text('[data-bar-sub]', q === 1 ? 'Tổng · 1 vé' : `Tổng · ${q} vé × ${fmtVnd(PRICE)}`);
    const compactNow = !isWide() && $('[data-v23-bar]')?.dataset.compact === 'true';
    text('[data-bar-go-label]', guest ? (compactNow ? 'Đăng nhập' : 'Đăng nhập để giữ chỗ') : 'Giữ chỗ');
    const line = $('[data-guestline]');
    if (line) {
      line.hidden = q === 1;
      text('[data-guestline-text]', `Bạn và ${q - 1} khách. Mỗi vé cần tên và ngày sinh.`);
      const dots = $('[data-dots]');
      if (dots) dots.innerHTML = '<i></i>'.repeat(q);
    }
    text('[data-bar-trust-text]', 'Hoàn tiền 100% nếu chủ nhà huỷ');
    requestAnimationFrame(placeInk);
  }

  // At >= 1100 the reserve controls live inside the ticket card (sticky booking card); below that they float.
  function isWide() {
    const scr = document.getElementById('bb-screen');
    return !!scr && scr.clientWidth >= 1100;
  }

  function placeBar() {
    const bar = $('[data-v23-bar]');
    const stub = $('[data-stub]');
    const lip = $('[data-lip]');
    const root = $('.ev-step.v23');
    if (!bar || !stub || !root) return;
    const wide = isWide();
    if (wide && bar.parentElement !== stub) stub.insertBefore(bar, lip);
    else if (!wide && bar.parentElement !== root) root.appendChild(bar);
    bar.dataset.wide = wide ? 'true' : 'false';
    syncBar();
  }

  function placeInk() {
    const ink = $('[data-ink]');
    const chips = $('[data-chips]');
    if (!ink || !chips || chips.offsetParent === null) return;
    const more = chips.dataset.more === 'on';
    const target = more ? $('[data-slot]') : $('.v23-chip[aria-pressed="true"]');
    if (!target) return;
    ink.style.left = `${target.offsetLeft}px`;
    ink.style.width = `${target.offsetWidth}px`;
  }

  function setQty(next, fromUser) {
    const cap = qtyCap();
    const n = clamp(next, 1, cap);
    if (fromUser && next > cap) {
      refuse(cap >= MAX_QTY ? `Tối đa ${MAX_QTY} vé mỗi người` : `Chỉ còn ${cap} vé`);
    }
    if (n === state.qty) { syncBar(); return; }
    state.qty = n;
    ensureAttendees();
    state.page = Math.min(state.page, state.qty - 1);
    save();
    renderedQty = -1;
    syncBar();
  }

  let refuseTimer = 0;
  function refuse(message) {
    const node = $('[data-refusal]');
    if (!node) return;
    node.textContent = message;
    node.hidden = false;
    node.classList.remove('shake');
    void node.offsetWidth;
    node.classList.add('shake');
    window.clearTimeout(refuseTimer);
    refuseTimer = window.setTimeout(() => { node.hidden = true; }, 2000);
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
    const soldout = eventState() === 'soldout' && cfgNow().view === 'detail';
    const taken = soldout ? CAPACITY : heldQty();
    const released = ticketState() === 'expired';
    ledger.replaceChildren();
    for (let i = 0; i < CAPACITY; i += 1) {
      const tick = document.createElement('i');
      if (released) tick.className = 'released';
      else if (i < taken) tick.className = 'taken';
      ledger.append(tick);
    }
  }

  function updateSave() {
    $$('[data-save]').forEach((button) => {
      button.setAttribute('aria-pressed', state.saved ? 'true' : 'false');
      button.setAttribute('aria-label', state.saved ? 'Bỏ lưu sự kiện' : 'Lưu sự kiện');
    });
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

  function ticketState() {
    const cfg = cfgNow();
    if (cfg.view !== 'ticket') return null;
    const forced = cfg.ticket;
    if (forced === 'cancelled' || forced === 'ended' || forced === 'expired' || forced === 'confirmed') return forced;
    if (isExpired()) return 'expired';
    return 'holding';
  }

  function updateTicket() {
    const p = ticketState();
    if (!p) return;
    const alive = p === 'confirmed';
    const page = state.page;
    const attendee = state.attendees[page] || { name: '' };
    const holder = (attendee.name || '').trim() || 'Bạn';
    const label = `Vé ${page + 1}/${state.qty}`;
    const ref = CODES[page] || CODES[0];

    text('[data-holder]', holder);
    text('[data-page-label]', `${label} · ${holder}`);
    text('[data-page-tag]', label);
    text('[data-page-count]', `${page + 1} / ${state.qty}`);
    text('[data-ticket-code]', alive ? `${ref}-MẪU` : '•••• ••••');
    text('[data-ref-code]', ref);
    text('[data-page-eyebrow]', 'Vé của bạn');

    // Dead tickets keep the real confirmation time; the stamp alone says the state.
    const stampLabel = p === 'expired' ? 'Hết hạn lúc' : p === 'holding' ? 'Giữ đến' : 'Xác nhận';
    const holdUntil = clockText((state.holdStart || NOW) + HOLD_MS);
    // A live ticket from today's hold (12:00) is confirmed a few minutes later;
    // cancelled/ended tickets were booked earlier and keep 25.11 20:41.
    const confAt = p === 'confirmed' ? NOW + (state.via === 'bank' ? 60 : 8 * 60) * 1000 : CONFIRMED_AT;
    const stampTime = p === 'expired' || p === 'holding' ? holdUntil : confirmedText(confAt);
    text('[data-stamp-label]', stampLabel);
    text('[data-stamp-time]', stampTime);
    text('[data-confirmed-at]', confirmedText(confAt));

    const copyMap = {
      holding: {
        title: `Đang giữ ${state.qty} chỗ · Giữ đến ${holdUntil}`,
        sub: 'Trả cho Nhà Chung trước khi hết giờ',
      },
      confirmed: {
        title: 'Đã xác nhận',
        sub: `${state.via === 'bank' ? 'Ngân hàng báo tiền về' : 'Nhà Chung xác nhận'} lúc ${confirmedText(confAt)}`,
      },
      expired: {
        title: 'Hết hạn giữ chỗ',
        sub: `Hết 30 phút lúc ${holdUntil}. Chỗ đã được nhả.`,
      },
      cancelled: {
        title: 'Đã huỷ',
        sub: 'Vé không còn hiệu lực. Chủ nhà huỷ nên hoàn 100%.',
      },
      ended: {
        title: 'Đã kết thúc',
        sub: 'Vé không còn dùng để vào cửa. Biên nhận nằm trong Của tôi.',
      },
    };
    const status = $('[data-status]');
    if (status) {
      status.className = `statusstrip is-${p}`;
      text('[data-status-title]', copyMap[p].title);
      text('[data-status-sub]', copyMap[p].sub);
    }

    const timer = $('[data-countdown]');
    if (timer) {
      const timed = p === 'holding' || p === 'expired';
      timer.hidden = !timed;
      timer.textContent = p === 'holding' ? mmss(holdLeft()) : '00:00';
      timer.setAttribute('aria-label', p === 'expired' ? 'Đã hết hạn giữ chỗ' : 'Thời gian giữ chỗ còn lại');
    }

    const stamp = $('[data-stamp]');
    if (stamp) {
      stamp.className = `stamp is-${p}`;
      stamp.textContent = p === 'confirmed' ? 'Đã xác nhận'
        : p === 'expired' ? 'Hết hạn'
          : p === 'cancelled' ? 'Đã huỷ'
            : p === 'ended' ? 'Đã kết thúc' : 'Đang giữ';
    }

    $$('[data-side]').forEach((el) => { el.hidden = el.dataset.side !== p; });
    $$('[data-sidefoot]').forEach((el) => { el.hidden = p !== 'holding'; });
    $$('[data-when]').forEach((el) => { el.hidden = el.dataset.when !== p; });
    $$('[data-confirm]').forEach((button) => {
      button.disabled = p !== 'holding';
      button.textContent = p === 'expired' ? 'Đã hết hạn giữ chỗ' : 'Giả lập: chủ nhà xác nhận';
    });

    const prev = $('[data-page="-1"]');
    const next = $('[data-page="1"]');
    if (prev) prev.disabled = page <= 0;
    if (next) next.disabled = page >= state.qty - 1;

    const qrLive = $('[data-qr]');
    const qrLocked = $('[data-qr-locked]');
    const qrVoid = $('[data-qr-void]');
    const qrPast = $('[data-qr-past]');
    if (qrLive) qrLive.hidden = !alive;
    if (qrLocked) qrLocked.hidden = !(p === 'holding' || p === 'expired');
    if (qrVoid) qrVoid.hidden = p !== 'cancelled';
    if (qrPast) qrPast.hidden = p !== 'ended';
    const lockedText = $('[data-qr-locked-text]');
    if (lockedText) lockedText.innerHTML = p === 'expired' ? 'Hết hạn giữ chỗ<br>QR không mở' : 'QR mở khi<br>Nhà Chung xác nhận';
    if (alive) updateQr(ref);

    const journeyPay = $('[data-journey-pay]');
    if (journeyPay) journeyPay.className = p === 'holding' ? 'now' : 'done';
    const journeyTicket = $('[data-journey-ticket]');
    if (journeyTicket) journeyTicket.className = p === 'confirmed' ? 'now' : '';
    const journeyDot = $('[data-journey-dot]');
    if (journeyDot) journeyDot.className = p === 'holding' ? 'now' : 'done';
    const journeyDot4 = $('[data-journey-dot4]');
    if (journeyDot4) journeyDot4.className = p === 'confirmed' ? 'now' : '';
    text('[data-journey-count]', p === 'confirmed' ? 'Bước 4/4' : 'Bước 3/4');
    const payview = $('[data-payview]');
    const ticketview = $('[data-ticketview]');
    if (payview) payview.hidden = p !== 'holding';
    if (ticketview) ticketview.hidden = p === 'holding';
    $$('[data-pay-qr-art]').forEach((n) => { n.innerHTML = qrSvg(CODES[0]); });
    // Dead tickets are not a step of the booking any more.
    const journeyBar = $('[data-ticket-journey]');
    if (journeyBar) journeyBar.hidden = p === 'expired' || p === 'cancelled' || p === 'ended';

    const wn = {
      holding: { text: 'Chuyển khoản cho Nhà Chung, rồi chờ xác nhận. Vé và QR mở sau khi chủ nhà xác nhận.', link: 'Nhắn Nhà Chung', href: '../me/index.html#b4' },
      confirmed: { text: `Vé đã sẵn sàng. Ngày 28.11 lúc 18:30, tại ${PLACE}.`, link: 'Nhắn Nhà Chung', href: '../me/index.html#b4' },
      expired: { text: 'Bạn chưa chuyển khoản trước khi hết giờ, nên chỗ đã mở lại cho người khác. Bạn có thể giữ lại nếu vẫn còn chỗ trống.', link: null, href: null },
      cancelled: { text: 'Buổi này không diễn ra. Tiền hoàn theo các bước bên dưới.', link: null, href: null },
      ended: { text: 'Vé không còn dùng để vào cửa. Biên nhận (nếu có) vẫn nằm trong Của tôi.', link: null, href: null },
    }[p];
    const wnBox = $('.whatsnext');
    if (wnBox) wnBox.hidden = p === 'cancelled';
    text('[data-whatsnext]', wn.text);
    const wnLink = $('[data-wn-link]');
    if (wnLink) {
      wnLink.hidden = !wn.link;
      if (wn.link) {
        text('[data-wn-text]', wn.link);
        wnLink.setAttribute('href', wn.href);
      }
    }

    text('[data-demo-note]', p === 'confirmed'
      ? 'QR trong vé chỉ là mẫu. Không dùng để vào cửa.'
      : p === 'holding'
        ? 'Nút xác nhận chỉ để đi tiếp trong prototype. App thật chờ chủ nhà xác nhận.'
        : 'Vé, mã và QR trong bản này là mẫu thiết kế; không dùng để vào cửa.');
  }

  // ---------- refunds (guest side): to the paying account, shown masked ----------
  let refundPick = 0; // 0 = first saved account
  function refundHtml(o) {
    const id = o.id;
    const steps = `
      <ol class="rf-steps">
        <li class="is-now"><span class="rf-n">1</span><div><b>${esc(o.sender)} chuyển hoàn</b><span>Hạn ${esc(o.due)}</span></div></li>
        <li><span class="rf-n">2</span><div><b>Ngân hàng xác nhận tiền đã đi</b><span>banbe đọc sao kê, không cần ảnh chụp</span></div></li>
      </ol>`;
    const dest = o.noShare
      ? `<div class="rf-warn"><b>Ngân hàng không chia sẻ tài khoản bạn đã trả</b><span>Chọn một tài khoản đã lưu. Chỉ nhận tài khoản mang tên bạn.</span></div>
         <div class="rf-pick" role="radiogroup" aria-label="Tài khoản nhận hoàn tiền">
           <button type="button" role="radio" aria-checked="${refundPick === 0}" data-rf-pick="0"><span class="rf-radio"></span><span>${esc(SAVED)}</span></button>
           <button type="button" role="radio" aria-checked="${refundPick === 1}" data-rf-pick="1"><span class="rf-radio"></span><span>Thêm tài khoản mang tên bạn</span></button>
         </div>`
      : `<div class="rf-dest"><span class="ev-ico">${icon('bank', 16)}</span><div><small>Về tài khoản bạn đã trả</small><b>${esc(PAYER)}</b></div></div>`;
    const overdue = o.overdue
      ? `<div class="rf-help"><button type="button" class="ghost" disabled>Nhờ banbe can thiệp</button><p class="hint">Mở sau ${esc(o.dueShort)} nếu ${esc(o.sender)} chưa chuyển.</p></div>`
      : '';
    return `
      <div class="rf-head"><h2 id="${id}">Hoàn tiền ${esc(fmtVnd(o.amount))}</h2><span class="chip">${esc(o.chip)}</span></div>
      <p class="rf-why">${esc(o.why)}</p>
      ${dest}
      ${steps}
      ${overdue}
      <p class="hint">banbe không bao giờ hỏi OTP, số thẻ hay phí hoàn tiền.</p>`;
  }

  function updateRefundCard() {
    const card = $('[data-refundcard]');
    if (!card) return;
    const show = ticketState() === 'cancelled';
    card.hidden = !show;
    if (!show) { card.replaceChildren(); return; }
    card.innerHTML = refundHtml({
      id: 'rf-t', amount: PRICE * state.qty, chip: '100%', why: 'Chủ nhà huỷ buổi này nên hoàn đủ.',
      noShare: variants[12], sender: 'Nhà Chung', due: '02.12 (3 ngày làm việc)', dueShort: '02.12', overdue: true,
    });
  }

  // ---------- bank outcomes: one guest screen per label ----------
  const BANK_ICON = { matched: 'check', mismatch: 'alert', late: 'clock', duplicate: 'refund' };

  function bankConfig() {
    const key = cfgNow().bank;
    const total = PRICE * BANK_QTY;
    const T = fmtVnd(total);
    const one = fmtVnd(PRICE);
    const ref = CODES[0];
    const row = (k, v, cls = '') => `<div class="${cls}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`;
    if (key === 'matched') {
      return {
        tone: 'ok', kicker: 'Khớp tiền', title: `Đã nhận ${T}. Vé của bạn đã mở.`,
        lede: 'Ngân hàng báo tiền về, đúng số tiền và đúng nội dung. Nhà Chung không phải làm gì.',
        rows: row('Đã nhận', T) + row('Cần trả', `${T} (${BANK_QTY} vé × ${one})`) + row('Nội dung', ref) + row('Xác nhận lúc', '12:01 · tự động'),
        primary: { label: 'Xem vé của bạn', act: 'ticket' }, secondary: { label: 'Về sự kiện', act: 'event' },
      };
    }
    if (key === 'mismatch') {
      if (variants[15]) {
        const over = fmtVnd(PRICE * 3);
        return {
          tone: 'ok', kicker: 'Sai số tiền', title: `Bạn chuyển thừa ${one}`,
          lede: `Ngân hàng báo về ${over}, vé vẫn mở theo đúng ${T}. Phần thừa đang tự hoàn, bạn không cần làm gì.`,
          rows: row('Đã nhận', over) + row('Cần trả', T) + row('Thừa', one) + row('Nội dung', ref),
          refund: { amount: PRICE, chip: 'Tự động', why: `Bạn chuyển thừa ${one}, banbe tạo lệnh hoàn ngay.` },
          primary: { label: 'Xem vé của bạn', act: 'ticket' }, secondary: { label: 'Về sự kiện', act: 'event' },
        };
      }
      return {
        tone: 'warn', kicker: 'Sai số tiền', title: `Mới nhận ${one} trên ${T}`,
        lede: `Còn thiếu ${one}. Chỗ vẫn giữ đến 12:30. Bạn chuyển nốt, hoặc lấy 1 vé với số tiền đã trả.`,
        rows: row('Đã nhận', one) + row('Cần trả', `${T} (${BANK_QTY} vé)`) + row('Còn thiếu', one) + row('Nội dung', ref),
        primary: { label: `Chuyển nốt ${one}`, act: 'pay' }, secondary: { label: 'Chỉ lấy 1 vé', act: 'one' },
      };
    }
    if (key === 'late') {
      if (variants[16]) {
        return {
          tone: 'ok', kicker: 'Trả trễ', title: 'Tiền về trễ nhưng chỗ vẫn còn',
          lede: 'Tiền về lúc 12:41, sau khi hết giờ giữ 12:30. Hai chỗ chưa có ai lấy, nên bạn vẫn có vé.',
          rows: row('Đã nhận', `${T} lúc 12:41`) + row('Hết giờ giữ', '12:30') + row('Nội dung', ref),
          primary: { label: 'Xem vé của bạn', act: 'ticket' }, secondary: { label: 'Về sự kiện', act: 'event' },
        };
      }
      return {
        tone: 'bad', kicker: 'Trả trễ', title: 'Tiền về sau khi hết giờ giữ',
        lede: 'Tiền về lúc 12:41, sau 12:30, và chỗ đã có người khác. Bạn không mất tiền, banbe hoàn toàn bộ cho bạn.',
        rows: row('Đã nhận', `${T} lúc 12:41`) + row('Hết giờ giữ', '12:30') + row('Nội dung', ref),
        refund: { amount: total, chip: 'Tự động', why: 'Hết chỗ khi tiền về, nên hoàn đủ.' },
        primary: { label: 'Tìm buổi khác', act: 'discover' }, secondary: { label: 'Về sự kiện', act: 'event' },
      };
    }
    return {
      tone: 'ok', kicker: 'Trả hai lần', title: 'Bạn đã chuyển hai lần',
      lede: 'Hai khoản cùng nội dung. Khoản đầu là vé của bạn. Khoản thứ hai đang tự hoàn, bạn không cần làm gì.',
      rows: row('Khoản 1', `${T} lúc 12:01`) + row('Khoản 2', `${T} lúc 12:02`) + row('Nội dung', ref),
      refund: { amount: total, chip: 'Tự động', why: 'Khoản chuyển lần hai bị trùng, banbe tạo lệnh hoàn ngay.' },
      primary: { label: 'Xem vé của bạn', act: 'ticket' }, secondary: { label: 'Về sự kiện', act: 'event' },
    };
  }

  function updateBank() {
    if (cfgNow().view !== 'bank') return;
    const cfg = bankConfig();
    const mark = $('[data-bank-mark]');
    if (mark) {
      mark.dataset.tone = cfg.tone;
      mark.innerHTML = icon(BANK_ICON[cfgNow().bank], 20);
    }
    text('[data-bank-kicker]', cfg.kicker);
    text('[data-bank-title]', cfg.title);
    text('[data-bank-lede]', cfg.lede);
    const rows = $('[data-bank-rows]');
    if (rows) rows.innerHTML = cfg.rows;
    const refund = $('[data-bank-refund]');
    if (refund) {
      refund.hidden = !cfg.refund;
      if (cfg.refund) {
        refund.innerHTML = refundHtml({ id: 'rf-t2', ...cfg.refund, noShare: false, sender: 'Nhà Chung', due: '3 ngày làm việc', dueShort: '', overdue: false });
      } else refund.replaceChildren();
    }
    const primary = $('[data-bank-primary]');
    const secondary = $('[data-bank-secondary]');
    if (primary) { primary.textContent = cfg.primary.label; primary.dataset.act = cfg.primary.act; }
    if (secondary) { secondary.textContent = cfg.secondary.label; secondary.dataset.act = cfg.secondary.act; }
  }

  function bankAct(act) {
    if (act === 'ticket') { state.via = 'bank'; state.confirmed = true; state.confirmedAt = CONFIRMED_AT; save(); if (window.BBStage) window.BBStage.go(4); return; }
    if (act === 'one') { state.qty = 1; state.via = 'bank'; state.confirmed = true; state.confirmedAt = CONFIRMED_AT; state.page = 0; save(); renderedQty = -1; if (window.BBStage) window.BBStage.go(4); return; }
    if (act === 'pay') { toast('Mở app ngân hàng, đã điền sẵn số tiền còn thiếu'); return; }
    if (act === 'discover') { window.location.href = '../discover/index.html#b1'; return; }
    if (window.BBStage) window.BBStage.go(1);
  }

  // Stage caption (outside the frame): the bank-feed simulator and one variant switch per state.
  const VARIANT_LABEL = {
    12: ['Giả lập: ngân hàng không chia sẻ tài khoản', 'Giả lập: ngân hàng chia sẻ tài khoản'],
    15: ['Giả lập: chuyển thừa', 'Giả lập: chuyển thiếu'],
    16: ['Giả lập: hết chỗ', 'Giả lập: còn chỗ'],
  };
  function updateCaption() {
    const bankSim = $('[data-bank-sim]');
    if (bankSim) bankSim.disabled = ticketState() !== 'holding';
    const v = $('[data-variant]');
    if (!v) return;
    const labels = VARIANT_LABEL[currentStep];
    v.hidden = !labels;
    if (labels) v.textContent = labels[variants[currentStep] ? 1 : 0];
  }

  // QR sheet over the pay screen.
  function openQr() {
    const sheet = $('[data-qrsheet]');
    if (!sheet) return;
    sheet.hidden = false;
    $('[data-qr-close]', sheet)?.focus();
  }
  function closeQr() { const sheet = $('[data-qrsheet]'); if (sheet) sheet.hidden = true; }
  const qrOpen = () => !!$('[data-qrsheet]') && !$('[data-qrsheet]').hidden;

  function copyValue(value, label) {
    try { const job = navigator.clipboard?.writeText(value); if (job && job.catch) job.catch(() => {}); } catch { /* blocked */ }
    toast(label);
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
    return `<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges" role="img" aria-label="Mã QR vào cửa">${cells}</svg>`;
  }

  function scrollToSection(name) {
    const scroller = $('[data-detail-scroll]');
    const target = document.getElementById(`sec-${name}`);
    if (!scroller || !target) return;
    const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 120;
    scroller.scrollTo({ top, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }

  // Scroll-linked chrome: hero parallax, glass nav after 140px, reading progress, tab spy, bar compact <-> full.
  function onDetailScroll() {
    const scroller = $('[data-detail-scroll]');
    const root = $('.ev-step.v23');
    if (!scroller || !root || cfgNow().view !== 'detail') return;
    const y = scroller.scrollTop;
    const hero = $('[data-hero]');
    if (hero) hero.style.setProperty('--dp', String(clamp(y / 260, 0, 1)));
    const navOn = y > 140;
    const nav = $('[data-v23-nav]');
    if (nav) {
      nav.classList.toggle('on', navOn);
      nav.setAttribute('aria-hidden', navOn ? 'false' : 'true');
      $$('[data-nav-ctl]').forEach((c) => { c.tabIndex = navOn ? 0 : -1; });
    }
    $('[data-v23-back]')?.classList.toggle('hide', navOn);
    if (!navOn) closeMenu();
    const max = scroller.scrollHeight - scroller.clientHeight;
    const bar = $('[data-v23-progress]') || $('[data-progress]');
    if (bar) bar.parentElement.style.setProperty('--prog', String(max > 0 ? clamp(y / max, 0, 1) : 0));
    const bar2 = $('[data-v23-bar]');
    if (bar2 && bar2.dataset.mode === 'reserve') {
      const wasCompact = bar2.dataset.compact === 'true';
      const compact = wasCompact ? y <= 40 : y < 12;
      const next = compact ? 'true' : 'false';
      if (bar2.dataset.compact !== next) { bar2.dataset.compact = next; syncBar(); }
    }
    updateSpy();
    revealSections();
  }

  function updateSpy() {
    const scroller = $('[data-detail-scroll]');
    if (!scroller) return;
    const line = scroller.getBoundingClientRect().top + 170;
    const secs = $$('[data-sec]');
    const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
    let active = secs.length ? secs[0].dataset.sec : 'overview';
    if (atEnd && secs.length) active = secs[secs.length - 1].dataset.sec;
    else secs.forEach((sec) => { if (sec.getBoundingClientRect().top <= line) active = sec.dataset.sec; });
    $$('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === active));
  }

  function revealSections() {
    const scroller = $('[data-detail-scroll]');
    if (!scroller) return;
    const bottom = scroller.getBoundingClientRect().bottom;
    $$('.v23-sec:not(.in)').forEach((sec) => {
      if (sec.getBoundingClientRect().top < bottom - 40) sec.classList.add('in');
    });
  }

  function closeMenu() {
    const menu = $('[data-more-menu]');
    const btn = $('[data-more]');
    if (menu) menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function openGate() {
    const gate = $('[data-signgate]');
    if (!gate) return;
    gate.hidden = false;
    gate.querySelector('[data-signgate-close]')?.focus();
  }

  function closeGate() {
    const gate = $('[data-signgate]');
    if (gate) gate.hidden = true;
  }

  const gateOpen = () => !!$('[data-signgate]') && !$('[data-signgate]').hidden;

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
      state.holdStart = NOW;
      state.holdReal = Date.now();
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
    if (cfgNow().view !== 'ticket') return;
    const p = ticketState();
    if (p !== 'holding') return;
    const left = holdLeft();
    if (left === 0) {
      if (!expiredNotified) {
        expiredNotified = true;
        updateAll();
      }
      return;
    }
    $$('[data-countdown]').forEach((node) => { if (!node.hidden) node.textContent = mmss(left); });
  }

  function onClick(event) {
    const gateClose = event.target.closest('[data-signgate-close]');
    if (gateClose) { closeGate(); return; }
    const gate = $('[data-signgate]');
    if (gate && event.target === gate) { closeGate(); return; }

    const signin = event.target.closest('[data-signin]');
    if (signin) { openGate(); return; }

    if (event.target.closest('[data-qr-close]')) { closeQr(); return; }
    const qrSheet = $('[data-qrsheet]');
    if (qrSheet && event.target === qrSheet) { closeQr(); return; }
    if (event.target.closest('[data-qr-open]')) { openQr(); return; }
    if (event.target.closest('[data-bank-open]')) { event.preventDefault(); toast('Mở app ngân hàng, đã điền sẵn tài khoản, số tiền và nội dung'); return; }
    const copyRow = event.target.closest('[data-copy], [data-copy-total], [data-copy-ref]');
    if (copyRow) {
      if (copyRow.hasAttribute('data-copy-total')) copyValue(String(PRICE * state.qty), 'Đã sao chép số tiền');
      else if (copyRow.hasAttribute('data-copy-ref')) copyValue(CODES[0], 'Đã sao chép nội dung chuyển khoản');
      else copyValue(copyRow.dataset.copy, 'Đã sao chép tài khoản nhận');
      return;
    }
    const bankBtn = event.target.closest('[data-bank-primary], [data-bank-secondary]');
    if (bankBtn) { bankAct(bankBtn.dataset.act); return; }
    const bankSimBtn = event.target.closest('[data-bank-sim]');
    if (bankSimBtn) {
      if (!bankSimBtn.disabled && window.BBStage) { state.via = 'bank'; window.BBStage.go(14); }
      return;
    }
    const variantBtn = event.target.closest('[data-variant]');
    if (variantBtn) { variants[currentStep] = !variants[currentStep]; updateAll(); return; }
    const rfPick = event.target.closest('[data-rf-pick]');
    if (rfPick) { refundPick = Number(rfPick.dataset.rfPick); updateRefundCard(); return; }

    if (!event.target.closest('.v23-menuwrap')) closeMenu();

    const chip = event.target.closest('.v23-chip[data-q]');
    if (chip && !chip.disabled) { setQty(Number(chip.dataset.q), true); return; }
    if (event.target.closest('[data-q-more]')) { setQty(Math.max(4, state.qty), true); return; }
    const step = event.target.closest('[data-q-step]');
    if (step) {
      const next = state.qty + Number(step.dataset.qStep);
      if (next < 4) setQty(3, false); else setQty(next, true);
      return;
    }
    if (event.target.closest('[data-bar-go]')) {
      if (roleNow() === 'guest') { openGate(); return; }
      if (window.BBStage) window.BBStage.go(2);
      return;
    }
    const tab = event.target.closest('[data-tab]');
    if (tab) { scrollToSection(tab.dataset.tab); return; }
    const savechip = event.target.closest('[data-savechip]');
    if (savechip) {
      const on = savechip.getAttribute('aria-pressed') !== 'true';
      savechip.setAttribute('aria-pressed', on ? 'true' : 'false');
      const phone = savechip.dataset.savechip === 'phone';
      const label = savechip.querySelector('[data-savechip-label]');
      if (label) label.textContent = on ? (phone ? 'Đã thêm' : 'Đã lưu') : (phone ? 'Lịch điện thoại' : 'banbe');
      toast(on ? (phone ? 'Đã thêm vào lịch điện thoại' : 'Đã lưu vào lịch banbe') : 'Đã bỏ khỏi lịch');
      return;
    }
    if (event.target.closest('[data-directions]')) { event.preventDefault(); toast('Mở chỉ đường trong Bản đồ'); return; }
    const moreBtn = event.target.closest('[data-more]');
    if (moreBtn) {
      const menu = $('[data-more-menu]');
      const open = !!menu && menu.hidden;
      if (menu) menu.hidden = !open;
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }
    if (event.target.closest('[data-menu-copy]')) {
      closeMenu();
      try { navigator.clipboard?.writeText(`banbe.app/event/${FX_EVENT.id || 'bunchay'}`)?.catch?.(() => {}); } catch { /* blocked */ }
      toast('Đã sao chép liên kết sự kiện');
      return;
    }
    const aboutMore = event.target.closest('[data-about-more]');
    if (aboutMore) {
      const about = $('[data-about]');
      const open = aboutMore.getAttribute('aria-expanded') !== 'true';
      about?.classList.toggle('open', open);
      aboutMore.setAttribute('aria-expanded', open ? 'true' : 'false');
      text('[data-about-more-label]', open ? 'Thu gọn' : 'Xem thêm');
      return;
    }

    const go = event.target.closest('[data-go]');
    if (go) {
      event.preventDefault();
      if (roleNow() === 'guest' && ['2', '3', '4'].includes(go.dataset.go)) {
        openGate();
        return;
      }
      if (window.BBStage) window.BBStage.go(Number(go.dataset.go));
      return;
    }

    const saveButton = event.target.closest('[data-save]');
    if (saveButton) {
      state.saved = !state.saved;
      save();
      updateSave();
      toast(state.saved ? 'Đã lưu sự kiện' : 'Đã bỏ lưu');
      return;
    }

    const shareButton = event.target.closest('[data-share]');
    if (shareButton) {
      // No network: copy the link text and say so.
      const link = `banbe.app/event/${FX_EVENT.id || 'bunchay'}`;
      try {
        const job = navigator.clipboard?.writeText(link);
        if (job && job.catch) job.catch(() => {});
      } catch { /* clipboard blocked */ }
      toast('Đã sao chép liên kết sự kiện');
      return;
    }

    const follow = event.target.closest('[data-follow]');
    if (follow) {
      const on = follow.getAttribute('aria-pressed') !== 'true';
      follow.setAttribute('aria-pressed', on ? 'true' : 'false');
      follow.innerHTML = on ? `${icon('check', 16)} Đang theo dõi Nhà Chung` : 'Theo dõi Nhà Chung';
      return;
    }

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

    const copyButton = event.target.closest('[data-copy-transfer]');
    if (copyButton) {
      const total = $('[data-order-total]')?.textContent || '';
      const ref = $('[data-ref-code]')?.textContent || '';
      const label = copyButton.innerHTML;
      const done = () => {
        copyButton.innerHTML = `${icon('check', 16)} Đã sao chép`;
        window.setTimeout(() => { copyButton.innerHTML = label; }, 1600);
      };
      try {
        const job = navigator.clipboard?.writeText(`${total} · ${ref}`);
        if (job && job.then) job.then(done, done); else done();
      } catch (err) { done(); }
      return;
    }

    const confirmButton = event.target.closest('[data-confirm]');
    if (confirmButton) {
      if (confirmButton.disabled || ticketState() !== 'holding') return;
      state.confirmed = true;
      state.confirmedAt = CONFIRMED_AT;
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
    detail?.addEventListener('scroll', onDetailScroll, { passive: true });
    window.addEventListener('resize', () => requestAnimationFrame(placeBar));
    placeBar();
    const scr = document.getElementById('bb-screen');
    if (scr && window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(placeBar)).observe(scr);

    $('[data-head-back]')?.addEventListener('click', (event) => {
      if (cfgNow().view === 'detail') return;
      event.preventDefault();
      if (window.BBStage) window.BBStage.go(backTarget());
    });

    $$('[data-state-step]').forEach((button) => {
      button.addEventListener('click', () => {
        if (window.BBStage) window.BBStage.go(Number(button.dataset.stateStep));
      });
    });
  }

  let toastTimer = 0;
  function toast(message) {
    const node = $('[data-toast]');
    if (!node) return;
    node.textContent = message;
    node.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { node.hidden = true; }, 1800);
  }

  function paintIcons() {
    $$('[data-icon]').forEach((node) => {
      node.innerHTML = icon(node.dataset.icon, Number(node.dataset.iconSize) || 16);
    });
  }

  function paintFixture() {
    text('[data-fx-place]', PLACE);
    text('[data-fx-area]', AREA);
  }

  function init() {
    paintIcons();
    paintFixture();
    wireShell();
    // ?embed=1: BBStage does not listen to the hash there, so in-frame #bN links re-render here.
    if (document.documentElement.dataset.embed === '1') {
      window.addEventListener('hashchange', () => {
        const m = /^#b(\d+)$/.exec(location.hash);
        if (!m) return;
        const step = Number(m[1]);
        if (window.BBStage) window.BBStage.go(step); else render(step);
      });
    }
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onInput);
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (event.target.closest('input, textarea, select')) return;
      if (qrOpen()) { closeQr(); return; }
      if (gateOpen()) { closeGate(); return; }
      const menu = $('[data-more-menu]');
      if (menu && !menu.hidden) { closeMenu(); return; }
      if (cfgNow().view !== 'detail' && window.BBStage) window.BBStage.go(backTarget());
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
    state.holdReal = fresh.holdReal;
    state.confirmed = fresh.confirmed;
    state.confirmedAt = fresh.confirmedAt;
    state.via = null;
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
    closeGate();
    closeQr();
    refundPick = 0;
    render(1);
  }

  init();
  window.bbScreen = { steps: TOTAL_STEPS, render, reset };
})();
