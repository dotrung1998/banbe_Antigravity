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
  };

  const DEFAULTS = () => ({
    qty: 1,
    page: 0,
    saved: false,
    holdStart: null, // fixture time the hold was placed (always FX.now)
    holdReal: null, // real wall time it was placed, only for the countdown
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
    const title = view === 'detail' ? 'Sự kiện' : view === 'reserve' ? 'Giữ chỗ' : 'Vé';
    const back = view === 'detail' ? 'Khám phá' : 'Sự kiện';
    text('[data-head-title]', title);
    text('[data-head-back-label]', back);
    const link = $('[data-head-back]');
    if (link) link.setAttribute('aria-label', `Về ${back}`);
    const detail = $('[data-detail-scroll]');
    screen.dataset.over = view === 'detail' && (!detail || detail.scrollTop < 24) ? '1' : '0';
  }

  function render(step) {
    currentStep = clamp(Number(step) || 1, 1, 13);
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
    }
    if (cfg.ticket === 'confirmed') {
      state.confirmed = true;
      state.confirmedAt = CONFIRMED_AT;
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
    if (detail) detail.hidden = cfg.view !== 'detail';
    if (reserve) reserve.hidden = cfg.view !== 'reserve';
    if (ticket) ticket.hidden = cfg.view !== 'ticket';

    screen.dataset.flow = cfg.view === 'detail' ? '0' : '1';

    const scroller = cfg.view === 'detail' ? $('[data-detail-scroll]') : cfg.view === 'reserve' ? $('.flow-scroll') : $('.ticket-scroll');
    if (scroller) scroller.scrollTop = 0;
    updateHeader();
    updateStateBar();

    renderAttendees(true);
    updateAll();
    requestAnimationFrame(updateSpy);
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
    updateSave();
  }

  function applyDetail(cfg) {
    if (cfg.view !== 'detail') return;
    const st = cfg.state;

    const docketOn = st === 'soldout' || st === 'cancelled' || st === 'ended';
    const docket = $('[data-docket]');
    if (docket) docket.hidden = !docketOn;
    if (docketOn) {
      const copy = {
        soldout: {
          kicker: 'Hết chỗ',
          title: '10 chỗ đã có người giữ.',
          sub: 'Sự kiện vẫn diễn ra. Muốn chờ chỗ trống thì nhắn Nhà Chung.',
          chip: '',
          primary: { label: 'Tìm buổi khác', href: '../discover/index.html#b1' },
          secondary: { label: 'Nhắn Nhà Chung', href: '../me/index.html#b4' },
        },
        cancelled: {
          kicker: 'Đã huỷ',
          title: 'Buổi này không diễn ra.',
          sub: 'Nếu bạn đã chuyển tiền, Nhà Chung có trách nhiệm hoàn tiền cho bạn.',
          chip: '',
          primary: { label: 'Nhắn Nhà Chung', href: '../me/index.html#b4' },
          secondary: { label: 'Tìm buổi khác', href: '../discover/index.html' },
        },
        ended: {
          kicker: 'Đã kết thúc',
          title: 'Bữa tối đã diễn ra tối 28.11.',
          sub: 'Vé không còn dùng để vào cửa. Biên nhận (nếu có) nằm trong Của tôi.',
          chip: '',
          primary: { label: 'Xem lại trong Của tôi', href: '../me/index.html#b2' },
          secondary: { label: 'Tìm buổi khác', href: '../discover/index.html' },
        },
      }[st];
      text('[data-docket-kicker]', copy.kicker);
      text('[data-docket-title]', copy.title);
      text('[data-docket-sub]', copy.sub);
      text('[data-docket-chip]', copy.chip);
      $$('[data-docket-chip]').forEach((chip) => { chip.hidden = !copy.chip; });
      const primary = $('[data-docket-primary]');
      const secondary = $('[data-docket-secondary]');
      if (primary) {
        primary.href = copy.primary.href;
        primary.innerHTML = `${esc(copy.primary.label)} ${icon('forward', 16)}`;
      }
      if (secondary) {
        secondary.href = copy.secondary.href;
        secondary.innerHTML = `${esc(copy.secondary.label)} ${icon('forward', 16)}`;
      }
    }

    const badge = $('[data-hero-badge]');
    if (badge) {
      badge.hidden = !docketOn || st === 'soldout';
      badge.textContent = st === 'cancelled' ? 'Đã huỷ' : st === 'ended' ? 'Đã kết thúc' : '';
    }

    const inviteCard = $('[data-invite-card]');
    if (inviteCard) inviteCard.hidden = st !== 'invite';
    const heroInvite = $('[data-hero-invite]');
    if (heroInvite) heroInvite.hidden = st !== 'invite';

    const guest = $('[data-guest]');
    if (guest) guest.hidden = cfg.role !== 'guest';
    const host = $('[data-host]');
    if (host) host.hidden = cfg.role !== 'host';

    // Say each state once: the hero badge and the docket carry it, so the price row only hides its seats.
    const seatsBlock = $('[data-pricelead-seats]');
    if (seatsBlock) seatsBlock.hidden = st === 'cancelled' || st === 'ended';
    const flag = $('[data-pricelead-flag]');
    if (flag) flag.hidden = true;

    // The host manages, it does not save or message itself.
    const isHost = cfg.role === 'host';
    $$('[data-save], [data-host-hide]').forEach((node) => { node.hidden = isHost; });

    const panel = cfg.role === 'host' ? 'host'
      : st === 'soldout' ? 'soldout'
        : st === 'cancelled' ? 'cancelled'
          : st === 'ended' ? 'ended' : 'live';
    $$('[data-panel]').forEach((node) => { node.hidden = node.dataset.panel !== panel; });

    const liveCta = $('[data-live-cta]');
    if (liveCta) liveCta.textContent = cfg.role === 'guest' ? 'Đăng nhập để giữ chỗ' : 'Giữ chỗ · 380.000₫';
    const note = $('[data-reserve-note]');
    if (note) note.hidden = panel !== 'live';

    const bottomData = {
      live: cfg.role === 'guest'
        ? { price: '380.000₫', sub: 'Đăng nhập để giữ chỗ', cta: 'Đăng nhập để giữ chỗ', href: '../onboarding/index.html#b8' }
        : cfg.role === 'host'
          ? { price: '380.000₫', sub: 'Chủ nhà · 10 chỗ · 0 đã đặt', cta: 'Quản lý sự kiện', href: '../host/index.html#b1' }
          : { price: '380.000₫', sub: `${seatsLeft()} chỗ · giữ 30 phút`, cta: 'Giữ chỗ', href: '#b2' },
      invite: { price: '380.000₫', sub: `${seatsLeft()} chỗ · giữ 30 phút`, cta: 'Giữ chỗ', href: '#b2' },
      soldout: { price: '380.000₫', sub: 'Đã kín 10/10 chỗ', cta: 'Tìm buổi khác', href: '../discover/index.html#b1' },
      cancelled: { price: '380.000₫', sub: 'Không nhận giữ chỗ', cta: 'Nhắn về hoàn tiền', href: '../me/index.html#b4' },
      ended: { price: '380.000₫', sub: 'T7 28.11 · 18:30 – 21:00', cta: 'Xem lại trong Của tôi', href: '../me/index.html#b2' },
    }[st];
    if (bottomData) {
      text('[data-bottom-price]', bottomData.price);
      text('[data-bottom-sub]', bottomData.sub);
      const cta = $('[data-bottom-cta]');
      if (cta) {
        cta.textContent = bottomData.cta;
        cta.setAttribute('href', bottomData.href);
      }
    }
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
    text('[data-ticket-code]', alive ? ref : '•••• ••••');
    text('[data-ref-code]', ref);
    text('[data-page-eyebrow]', 'Vé của bạn');

    // Dead tickets keep the real confirmation time; the stamp alone says the state.
    const stampLabel = p === 'expired' ? 'Hết hạn lúc' : p === 'holding' ? 'Giữ đến' : 'Xác nhận';
    const holdUntil = clockText((state.holdStart || NOW) + HOLD_MS);
    // A live ticket from today's hold (12:00) is confirmed a few minutes later;
    // cancelled/ended tickets were booked earlier and keep 25.11 20:41.
    const confAt = p === 'confirmed' ? NOW + 8 * 60 * 1000 : CONFIRMED_AT;
    const stampTime = p === 'expired' || p === 'holding' ? holdUntil : confirmedText(confAt);
    text('[data-stamp-label]', stampLabel);
    text('[data-stamp-time]', stampTime);
    text('[data-confirmed-at]', confirmedText(confAt));

    const copyMap = {
      holding: {
        title: `Đang giữ ${state.qty} chỗ · Giữ đến ${holdUntil}`,
        sub: 'Chuyển khoản cho Nhà Chung trước khi hết giờ',
      },
      confirmed: {
        title: 'Đã xác nhận',
        sub: `Nhà Chung xác nhận lúc ${confirmedText(confAt)}`,
      },
      expired: {
        title: 'Hết hạn giữ chỗ',
        sub: `Hết 30 phút lúc ${holdUntil}. Chỗ đã được nhả.`,
      },
      cancelled: {
        title: 'Đã huỷ',
        sub: 'Vé không còn hiệu lực. Hoàn tiền do Nhà Chung xử lý.',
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

    const journeyTicket = $('[data-journey-ticket]');
    if (journeyTicket) journeyTicket.className = p === 'holding' ? 'now' : 'done';
    const journeyDot = $('[data-journey-dot]');
    if (journeyDot) journeyDot.className = p === 'holding' ? 'now' : 'done';
    // Dead tickets are not a step of the booking any more.
    const journeyBar = $('[data-ticket-journey]');
    if (journeyBar) journeyBar.hidden = p === 'expired' || p === 'cancelled' || p === 'ended';

    const wn = {
      holding: { text: 'Chuyển khoản cho Nhà Chung, rồi chờ xác nhận. Vé và QR mở sau khi chủ nhà xác nhận.', link: 'Nhắn Nhà Chung', href: '../me/index.html#b4' },
      confirmed: { text: `Vé đã sẵn sàng. Ngày 28.11 lúc 18:30, tại ${PLACE}.`, link: 'Nhắn Nhà Chung', href: '../me/index.html#b4' },
      expired: { text: 'Bạn chưa chuyển khoản trước khi hết giờ, nên chỗ đã mở lại cho người khác. Bạn có thể giữ lại nếu vẫn còn chỗ trống.', link: null, href: null },
      cancelled: { text: 'Buổi này không diễn ra. Nếu bạn đã chuyển tiền, Nhà Chung có trách nhiệm hoàn tiền cho bạn.', link: 'Nhắn Nhà Chung', href: '../me/index.html#b4' },
      ended: { text: 'Vé không còn dùng để vào cửa. Biên nhận (nếu có) vẫn nằm trong Của tôi.', link: null, href: null },
    }[p];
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

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    $$('.sectiontabs button').forEach((button) => button.classList.toggle('on', button.dataset.jump === id));
  }

  function updateSpy() {
    if (currentStep !== 1 && cfgNow().view !== 'detail') return;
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

    const bottom = event.target.closest('[data-bottom-cta]');
    if (bottom) {
      const role = roleNow();
      if (role === 'guest') {
        event.preventDefault();
        openGate();
        return;
      }
      return; // host → ../host/index.html#b1, live/invite #b2, sold out/cancelled/ended real links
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

    const jump = event.target.closest('[data-jump]');
    if (jump) { scrollToSection(jump.dataset.jump); return; }

    const signinInline = event.target.closest('[data-live-cta]');
    if (signinInline && roleNow() === 'guest') { openGate(); return; }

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
    detail?.addEventListener('scroll', () => {
      if (cfgNow().view !== 'detail') return;
      const over = detail.scrollTop < 24;
      if ((screen.dataset.over === '1') !== over) {
        screen.dataset.over = over ? '1' : '0';
      }
      requestAnimationFrame(updateSpy);
    }, { passive: true });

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
      if (gateOpen()) { closeGate(); return; }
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
    render(1);
  }

  init();
  window.bbScreen = { steps: 13, render, reset };
})();
