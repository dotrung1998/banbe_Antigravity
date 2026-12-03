/* Cụm onboarding · Ngày 1/8 · 2026-11-27
   The eight screens share one state object, stored in sessionStorage under
   `bb:onboarding:state` so the stage's Làm lại can clear every choice.

   Data: the seven production events below were checked on 2026-11-27 through
   https://www.banbe.app/api/photo-share?eid=<id> (og:description gives the
   venue day and time) and the v2.3 test-data seed (prices, type, cover).
   Covers are the real event photos from app/public/photos. */
(() => {
  const CLUSTER = 'onboarding';
  const STORE = `bb:${CLUSTER}:state`;
  const MAX_PRICE = 650000;

  const EVENTS = [
    { id: 'chophien', name: 'Chợ Phiên Sân Thượng', type: 'popup', area: 'Quận 1', dayName: 'Thứ Bảy', short: 'T7', day: 28, month: 'T11', monthNum: 11, time: '16:00', minutes: 960, price: 0, iso: '2026-11-28', weekday: 6, photo: 'photos/DSCF7597.jpg' },
    { id: 'bunchay', name: 'Bữa Chay Sân Gạch', type: 'supper', area: 'Quận 10', dayName: 'Thứ Bảy', short: 'T7', day: 28, month: 'T11', monthNum: 11, time: '18:30', minutes: 1110, price: 380000, iso: '2026-11-28', weekday: 6, photo: 'photos/DSCF6107.jpg' },
    { id: 'saxsang', name: 'Sax Buổi Sáng', type: 'music', area: 'Thảo Điền', dayName: 'Chủ Nhật', short: 'CN', day: 29, month: 'T11', monthNum: 11, time: '10:00', minutes: 600, price: 150000, iso: '2026-11-29', weekday: 0, photo: 'photos/DSCF4282.jpg' },
    { id: 'tranhtoi', name: 'Trăng Tối Acoustic', type: 'music', area: 'Quận 1', dayName: 'Thứ Hai', short: 'T2', day: 30, month: 'T11', monthNum: 11, time: '20:00', minutes: 1200, price: 220000, iso: '2026-11-30', weekday: 1, photo: 'photos/DSCF4212.jpg' },
    { id: 'gomxanh', name: 'Gốm Xanh Biên Hoà', type: 'gallery', area: 'Quận 1', dayName: 'Thứ Ba', short: 'T3', day: 1, month: 'T12', monthNum: 12, time: '18:00', minutes: 1080, price: 120000, iso: '2026-12-01', weekday: 2, photo: 'photos/DSCF2539.jpg' },
    { id: 'phimcu', name: 'Phim Cũ, Ảnh Mới', type: 'gallery', area: 'Quận 5', dayName: 'Thứ Tư', short: 'T4', day: 2, month: 'T12', monthNum: 12, time: '17:00', minutes: 1020, price: 90000, iso: '2026-12-02', weekday: 3, photo: 'photos/DSCF2023.jpg' },
    { id: 'maydo', name: 'Một Buổi May Đo', type: 'fashion', area: 'Bình Thạnh', dayName: 'Thứ Năm', short: 'T5', day: 3, month: 'T12', monthNum: 12, time: '15:00', minutes: 900, price: 650000, iso: '2026-12-03', weekday: 4, photo: 'photos/DSCF4254.jpg' },
  ].sort((a, b) => a.iso.localeCompare(b.iso) || a.minutes - b.minutes);

  const TYPES = [
    ['supper', 'Supper club'],
    ['music', 'Nhạc'],
    ['gallery', 'Phòng tranh'],
    ['fashion', 'Thời trang'],
    ['popup', 'Pop-up'],
  ];
  const TYPE_LABEL = Object.fromEntries(TYPES);
  const AVAILABILITY = [
    ['weekdays', 'Ngày thường'],
    ['weekends', 'Cuối tuần'],
    ['daytime', 'Ban ngày'],
    ['evening', 'Buổi tối'],
  ];
  const AVAILABILITY_LABEL = Object.fromEntries(AVAILABILITY);
  const BUDGET = [
    { key: 'free', cap: 0, label: 'Chỉ sự kiện miễn phí', short: 'Miễn phí' },
    { key: 'low', cap: 200000, label: 'Thấp · đến 200.000₫', short: 'Đến 200.000₫' },
    { key: 'medium', cap: 600000, label: 'Trung bình · 200.000₫ – 600.000₫', short: 'Đến 600.000₫' },
    { key: 'flexible', cap: Infinity, label: 'Linh hoạt · không giới hạn', short: 'Không giới hạn' },
  ];
  const STEPS = ['Chào', 'Sở thích', 'Thời gian', 'Ngân sách', 'Dành cho bạn', 'Bản tin', 'Tổ chức', 'Đăng nhập'];
  const PAPER_STATE_STEPS = [2, 3, 4, 6, 7, 8];

  /* The shared shell. The rail is app chrome: five destinations that leave the
     paper, then the paper itself as a page (not a tab) with its own outline. */
  const SHELL_ICONS = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>',
    compass: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6Z"/><path d="M14 5v14" stroke-dasharray="2 3"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    page: '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M4 1.5h8L18 7v15.5H4z"/><path d="M12 1.5V7h6"/></svg>',
  };
  const APP_LINKS = [
    { key: 'home', label: 'Home', href: 'https://www.banbe.app/', icon: 'home' },
    { key: 'discover', label: 'Khám phá', href: 'https://www.banbe.app/', icon: 'compass' },
    { key: 'event', label: 'Sự kiện', href: 'https://www.banbe.app/', icon: 'ticket' },
    { key: 'me', label: 'Của tôi', href: 'https://www.banbe.app/schedule', icon: 'calendar' },
    { key: 'host', label: 'Host', href: 'https://www.banbe.app/projects', icon: 'plus' },
  ];

  /* The app's own category glyphs (src/components/home/HomeDiscoveryParts.jsx).
     One stroke weight, line style, no emoji; onboarding uses the same drawings so
     the paper does not invent a second icon language. */
  const TYPE_ICON_PATHS = {
    all: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
    supper: ['M7 3v7a2 2 0 0 0 4 0V3', 'M9 10v11', 'M16 3c-1.7 1.2-2.5 3.3-2.5 6.2V13H17V3', 'M17 13v8'],
    fashion: ['M12 6.5a1.8 1.8 0 1 1 1.8-1.8c0 1.2-1.8 1.6-1.8 3', 'M12 7.7 3.6 14.2c-.8.6-.4 1.8.6 1.8h15.6c1 0 1.4-1.2.6-1.8L12 7.7'],
    gallery: ['M4 5h16v14H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5L20 17.5', 'M15.5 9.5h.01'],
    music: ['M9 18V5.5l11-2v12', 'M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18z', 'M20 15.5a2.5 2.5 0 1 1-2.5-2.5 2.5 2.5 0 0 1 2.5 2.5z'],
    popup: ['M3 10l2-5h14l2 5', 'M3 10c0 1.4 1.3 2.5 3 2.5S9 11.4 9 10c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5', 'M5 12.5V20h14v-7.5', 'M10 20v-4.5h4V20'],
  };

  const blank = () => ({
    interests: [],
    availability: [],
    budget: null,
    digest: false,
    hosting: false,
    login: { email: '', password: '', method: 'code', submitted: false },
  });

  function load() {
    try {
      const raw = sessionStorage.getItem(STORE);
      if (!raw) return blank();
      const parsed = JSON.parse(raw);
      const base = blank();
      return {
        ...base,
        ...parsed,
        interests: Array.isArray(parsed.interests) ? parsed.interests.filter((k) => TYPE_LABEL[k]) : [],
        availability: Array.isArray(parsed.availability) ? parsed.availability.filter((k) => AVAILABILITY_LABEL[k]) : [],
        budget: BUDGET.some((b) => b.key === parsed.budget) ? parsed.budget : null,
        digest: parsed.digest === true,
        hosting: parsed.hosting === true,
        login: { ...base.login, ...(parsed.login || {}) },
      };
    } catch {
      return blank();
    }
  }

  let state = load();
  let current = 1;
  let firstRender = true;
  let demoOpen = false;
  let demoTrigger = null;
  let demoScrollTop = 0;
  let sheetOpen = false;
  let sheetKey = null;
  let sheetTrigger = null;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const pad = (n) => String(n).padStart(2, '0');
  const money = (value) => (value === 0 ? 'Miễn phí' : `${new Intl.NumberFormat('vi-VN').format(value)}₫`);
  const typeGlyph = (key, size = 22) => {
    const paths = TYPE_ICON_PATHS[key] || TYPE_ICON_PATHS.all;
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
  };
  const save = () => {
    try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch { /* private mode */ }
    syncRailStatus();
  };

  function sectionFor(step) {
    return $(`[data-step="${step}"]`);
  }

  function setText(sel, text) {
    const node = $(sel);
    if (node) node.textContent = text;
  }

  /* ── event helpers ─────────────────────────────────────────────── */
  const matchesAvailability = (ev, key) => {
    if (key === 'weekdays') return ev.weekday >= 1 && ev.weekday <= 5;
    if (key === 'weekends') return ev.weekday === 0 || ev.weekday === 6;
    if (key === 'daytime') return ev.minutes < 17 * 60;
    if (key === 'evening') return ev.minutes >= 17 * 60;
    return false;
  };
  const budgetCap = (key) => (BUDGET.find((b) => b.key === key) || {}).cap ?? Infinity;

  function matchesAll(ev, s = state) {
    if (s.interests.length && !s.interests.includes(ev.type)) return false;
    if (s.availability.length && !s.availability.some((k) => matchesAvailability(ev, k))) return false;
    if (s.budget && ev.price > budgetCap(s.budget)) return false;
    return true;
  }
  const hasAnswers = (s = state) => s.interests.length > 0 || s.availability.length > 0 || !!s.budget;

  function typeCounts() {
    const m = {};
    EVENTS.forEach((ev) => { m[ev.type] = (m[ev.type] || 0) + 1; });
    return m;
  }
  const TYPE_COUNTS = typeCounts();

  function eventHref(ev) {
    return `https://www.banbe.app/event/${ev.id}`;
  }

  function openEvent(a, ev) {
    a.href = eventHref(ev);
    a.target = '_blank';
    a.rel = 'noreferrer';
    a.title = `${ev.name} · màn demo trong prototype`;
    a.setAttribute('aria-haspopup', 'dialog');
    a.dataset.eventId = ev.id;
  }

  function openDemo(ev, trigger) {
    const panel = $('[data-event-demo]');
    const screen = $('.bb-screen');
    if (!panel || !screen) return;
    const paper = $('[data-paper]');
    demoTrigger = trigger || null;
    demoScrollTop = paper ? paper.scrollTop : 0;
    screen.dataset.demo = '1';
    if (paper) paper.scrollTop = 0;

    setText('[data-demo-step]', `Bước ${current}/${STEPS.length} · ${STEPS[current - 1]}`);
    setText('[data-demo-note]', `Bạn vẫn đang trong onboarding, bước ${current}/${STEPS.length}. Đây là màn sự kiện demo: chưa giữ ghế, chưa nhận vé.`);
    setText('[data-demo-kicker]', `${TYPE_LABEL[ev.type]} · ${dateLine(ev)}`);
    setText('[data-demo-title]', ev.name);
    setText('[data-demo-meta]', `${ev.time} · ${ev.area}, Sài Gòn`);
    setText('[data-demo-price]', money(ev.price));
    setText('[data-demo-copy]', 'Ngày, giờ, khu vực và giá lấy từ sự kiện thật trên banbe. Màn demo chưa có mô tả của host hay số chỗ còn lại.');

    const photo = $('[data-demo-photo]', panel);
    if (photo) {
      photo.src = ev.photo;
      photo.alt = `Ảnh bìa ${ev.name}`;
    }
    const real = $('[data-demo-real]', panel);
    if (real) real.href = eventHref(ev);

    demoOpen = true;
    $$('[data-step]').forEach((section) => { section.inert = true; });
    panel.hidden = false;
    $('[data-demo-title]', panel)?.focus({ preventScroll: true });
  }

  function closeDemo({ restoreFocus = true } = {}) {
    if (!demoOpen) return;
    const panel = $('[data-event-demo]');
    const screen = $('.bb-screen');
    demoOpen = false;
    if (panel) panel.hidden = true;
    $$('[data-step]').forEach((section) => { section.inert = false; });
    if (screen) delete screen.dataset.demo;
    const paper = $('[data-paper]');
    if (paper) paper.scrollTop = demoScrollTop;
    const trigger = demoTrigger;
    demoTrigger = null;
    if (restoreFocus && trigger) trigger.focus({ preventScroll: true });
  }

  function dateLine(ev) {
    return `${ev.dayName}, ${ev.day}.${ev.monthNum}`;
  }

  /* ── edit sheet · stay on the current step ─────────────────────── */
  const SHEET_META = {
    interests: {
      title: 'Sở thích',
      sub: 'Chọn loại bạn thích. Chọn nhiều được; bỏ chọn để xem lại tất cả.',
      clear: 'Bỏ chọn tất cả',
    },
    availability: {
      title: 'Thời gian rảnh',
      sub: 'Chọn những lúc bạn thường rảnh. Chọn nhiều được; bỏ chọn để xem lại cả tuần.',
      clear: 'Bỏ chọn tất cả',
    },
    budget: {
      title: 'Ngân sách',
      sub: 'Chọn một mức giá thoải mái. Bỏ chọn nếu không muốn giới hạn.',
      clear: 'Bỏ giới hạn',
    },
    digest: {
      title: 'Bản tin thứ Năm',
      sub: 'Một email mỗi tuần, chỉ khi tuần đó có sự kiện. Tắt lại bất cứ lúc nào.',
      toggleLabel: 'Nhận bản tin thứ Năm',
      onHint: 'Đang bật · một email mỗi tuần',
      offHint: 'Đang tắt · không gửi email',
    },
    hosting: {
      title: 'Chế độ tổ chức',
      sub: 'Bật Hosting trên Home và thêm Host trong Tài khoản. Không tạo sự kiện nào cho tới khi bạn bấm tạo.',
      toggleLabel: 'Bật chế độ tổ chức',
      onHint: 'Đang bật · Hosting trên Home',
      offHint: 'Đang tắt · chỉ xem với tư cách khách',
    },
  };

  function sheetOptionRow(group, value, label, count, pressed) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sheet-option';
    btn.dataset.sheetOption = group;
    btn.dataset.value = value;
    btn.setAttribute('aria-pressed', String(pressed));
    const copy = document.createElement('span');
    copy.className = 'sheet-option-copy';
    const name = document.createElement('b');
    name.textContent = label;
    const meta = document.createElement('small');
    meta.textContent = count;
    copy.append(name, meta);
    const check = document.createElement('span');
    check.className = 'sheet-check';
    check.setAttribute('aria-hidden', 'true');
    check.textContent = '✓';
    btn.append(copy, check);
    return btn;
  }

  function sheetOptions(key) {
    if (key === 'interests') {
      return TYPES.map(([value, label]) => sheetOptionRow(
        'interests', value, label, `${TYPE_COUNTS[value] || 0} buổi`, state.interests.includes(value),
      ));
    }
    if (key === 'availability') {
      return AVAILABILITY.map(([value, label]) => sheetOptionRow(
        'availability', value, label, `${EVENTS.filter((ev) => matchesAvailability(ev, value)).length} buổi`, state.availability.includes(value),
      ));
    }
    if (key === 'budget') {
      return BUDGET.map((tier) => sheetOptionRow(
        'budget', tier.key, tier.label,
        tier.cap === Infinity ? `${EVENTS.length} buổi` : `${EVENTS.filter((ev) => ev.price <= tier.cap).length} buổi`,
        state.budget === tier.key,
      ));
    }
    return [];
  }

  function sheetToggleRow(key, meta) {
    const on = state[key] === true;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sheet-toggle-row';
    btn.dataset.sheetToggle = key;
    btn.setAttribute('role', 'switch');
    btn.setAttribute('aria-checked', String(on));
    const copy = document.createElement('span');
    copy.className = 'sheet-option-copy';
    const name = document.createElement('b');
    name.textContent = meta.toggleLabel;
    const hint = document.createElement('small');
    hint.setAttribute('data-sheet-toggle-label', '');
    hint.textContent = on ? meta.onHint : meta.offHint;
    copy.append(name, hint);
    const track = document.createElement('span');
    track.className = 'switch-track';
    track.setAttribute('aria-hidden', 'true');
    const knob = document.createElement('span');
    knob.className = 'switch-knob';
    track.append(knob);
    btn.append(copy, track);
    return btn;
  }

  function syncSheetState() {
    $$('[data-sheet-option]').forEach((btn) => {
      const group = btn.dataset.sheetOption;
      const on = group === 'budget'
        ? state.budget === btn.dataset.value
        : (state[group] || []).includes(btn.dataset.value);
      btn.setAttribute('aria-pressed', String(on));
    });
    $$('[data-sheet-toggle]').forEach((btn) => {
      const key = btn.dataset.sheetToggle;
      const meta = SHEET_META[key];
      const on = state[key] === true;
      btn.setAttribute('aria-checked', String(on));
      const label = $('[data-sheet-toggle-label]', btn);
      if (label && meta) label.textContent = on ? meta.onHint : meta.offHint;
    });
    const meta = sheetKey ? SHEET_META[sheetKey] : null;
    const clear = $('[data-sheet-clear]');
    if (clear && meta?.clear) {
      const has = sheetKey === 'budget'
        ? !!state.budget
        : (state[sheetKey] || []).length > 0;
      clear.hidden = !has;
    }
  }

  function openSheet(key, trigger) {
    const meta = SHEET_META[key];
    if (!meta) return;
    if (demoOpen) closeDemo({ restoreFocus: false });
    if (sheetOpen) closeSheet({ restoreFocus: false, refresh: false });
    const layer = $('[data-sheet-layer]');
    const panel = $('[data-sheet]');
    const body = $('[data-sheet-body]');
    if (!layer || !panel || !body) return;
    sheetKey = key;
    sheetTrigger = trigger || null;
    setText('[data-sheet-kicker]', `Vẫn ở bước ${current}/${STEPS.length} · chỉnh nhanh`);
    setText('[data-sheet-title]', meta.title);
    setText('[data-sheet-sub]', meta.sub);
    body.replaceChildren();
    body.scrollTop = 0;
    if (key === 'digest' || key === 'hosting') {
      body.append(sheetToggleRow(key, meta));
    } else {
      const list = document.createElement('div');
      list.className = 'sheet-options';
      list.append(...sheetOptions(key));
      body.append(list);
    }
    const clear = $('[data-sheet-clear]');
    if (clear) {
      clear.textContent = meta.clear || 'Bỏ chọn';
      clear.hidden = !meta.clear;
    }
    layer.hidden = false;
    sheetOpen = true;
    const screen = $('.bb-screen');
    const bar = $('.bb-bar');
    if (screen) screen.inert = true;
    if (bar) bar.inert = true;
    syncSheetState();
    panel.focus({ preventScroll: true });
  }

  function closeSheet({ restoreFocus = true, refresh = true } = {}) {
    if (!sheetOpen) return;
    const key = sheetKey;
    const trigger = sheetTrigger;
    sheetOpen = false;
    sheetKey = null;
    sheetTrigger = null;
    const layer = $('[data-sheet-layer]');
    if (layer) layer.hidden = true;
    const screen = $('.bb-screen');
    const bar = $('.bb-bar');
    if (screen) screen.inert = false;
    if (bar) bar.inert = false;
    if (refresh) refreshSheetHost();
    if (restoreFocus) {
      const next = key ? $$(`[data-edit="${key}"]`).find((node) => node.offsetParent !== null) : null;
      (next || trigger)?.focus({ preventScroll: true });
    }
  }

  function refreshSheetHost() {
    if (current === 2) renderInterests();
    if (current === 3) renderAvailability();
    if (current === 4) renderBudget();
    if (current === 5) renderReveal();
    if (current === 8) renderChoiceSummary();
  }

  function applySheetChoice(group, value) {
    if (group === 'budget') {
      state.budget = state.budget === value ? null : value;
    } else {
      const list = state[group];
      if (!Array.isArray(list)) return;
      const at = list.indexOf(value);
      if (at >= 0) list.splice(at, 1);
      else list.push(value);
    }
    save();
    syncPressed();
    syncSheetState();
    refreshSheetHost();
  }

  function clearSheetChoice() {
    if (!sheetKey) return;
    if (sheetKey === 'budget') state.budget = null;
    else if (sheetKey === 'interests' || sheetKey === 'availability') state[sheetKey] = [];
    else return;
    save();
    syncPressed();
    syncSheetState();
    refreshSheetHost();
  }

  function toggleSheetConsent(key) {
    if (key !== 'digest' && key !== 'hosting') return;
    state[key] = !state[key];
    save();
    syncToggles();
    syncSheetState();
    refreshSheetHost();
  }

  function sheetFocusables() {
    const panel = $('[data-sheet]');
    if (!panel) return [];
    return $$('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])', panel)
      .filter((node) => !node.hidden && node.offsetParent !== null);
  }

  function trapSheetFocus(event) {
    const panel = $('[data-sheet]');
    const items = sheetFocusables();
    if (!panel || !items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !panel.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !panel.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  }

  function welcomeRow(ev) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    openEvent(a, ev);
    a.innerHTML = `<span class="w-date"><b>${ev.day}</b><small>${ev.month}</small></span>
      <span><span class="w-name">${ev.name}</span><span class="w-meta-line">${TYPE_LABEL[ev.type]} · ${ev.area} · ${ev.time}</span></span>
      <span class="w-price">${money(ev.price)}</span>`;
    li.append(a);
    return li;
  }

  function evidenceCard(ev, badge = false) {
    const a = document.createElement('a');
    a.className = 'ev-row';
    openEvent(a, ev);
    a.innerHTML = `<img src="${ev.photo}" alt="" loading="lazy">
      <span><b>${ev.name}${badge ? '<span class="ev-badge" aria-label="Khớp với lựa chọn"></span>' : ''}</b>
      <small>${TYPE_LABEL[ev.type]} · ${ev.area} · ${ev.short} ${ev.day}.${ev.monthNum}, ${ev.time}</small></span>
      <span class="ev-price">${money(ev.price)}</span>`;
    return a;
  }

  function fillCards(container, list, badgeFn = () => false) {
    if (!container) return;
    container.replaceChildren();
    list.forEach((ev) => container.append(evidenceCard(ev, badgeFn(ev))));
  }

  function weekCells(target, activeFor) {
    if (!target) return;
    const days = [];
    EVENTS.forEach((ev) => {
      let day = days.find((d) => d.iso === ev.iso);
      if (!day) {
        day = { iso: ev.iso, day: ev.day, month: ev.month, short: ev.short, count: 0, events: [] };
        days.push(day);
      }
      day.count += 1;
      day.events.push(ev);
    });
    target.replaceChildren();
    days.forEach((day) => {
      const on = activeFor ? day.events.some(activeFor) : true;
      const cell = document.createElement('div');
      cell.className = 'ev-day';
      cell.dataset.on = String(on);
      cell.innerHTML = `<em>${day.short}</em><b>${day.day}</b><small>${day.count} buổi</small>`;
      target.append(cell);
    });
  }

  /* ── welcome ───────────────────────────────────────────────────── */
  function renderWelcome() {
    const list = $('[data-welcome-list]');
    if (!list) return;
    list.replaceChildren(...EVENTS.map(welcomeRow));
  }

  /* ── question 1 · interests ────────────────────────────────────── */
  function renderInterests() {
    const picked = state.interests;
    const list = picked.length ? EVENTS.filter((ev) => picked.includes(ev.type)) : EVENTS;
    const title = !picked.length
      ? 'Bảy buổi, năm loại'
      : picked.length === 1
        ? `${TYPE_LABEL[picked[0]]}: ${list.length} buổi`
        : `${picked.length} loại, ${list.length} buổi`;
    setText('[data-evidence="interests"] [data-ev-title]', title);
    setText('[data-evidence="interests"] [data-ev-copy]',
      picked.length
        ? 'Đây là những buổi thuộc loại bạn chọn. Bỏ chọn để xem lại tất cả.'
        : 'Chọn loại bạn thích, danh sách bên dưới đổi theo. Không chọn gì thì vẫn xem được tất cả.');
    fillCards($('[data-evidence="interests"] [data-ev-cards]'), list.slice(0, 3));
    setText('[data-evidence="interests"] [data-ev-note]',
      TYPES.map(([key, label]) => `${TYPE_COUNTS[key] || 0} ${label}`).join(' · '));
  }

  /* ── question 2 · availability ─────────────────────────────────── */
  function renderAvailability() {
    const picked = state.availability;
    const list = picked.length
      ? EVENTS.filter((ev) => picked.some((k) => matchesAvailability(ev, k)))
      : EVENTS;
    const title = picked.length
      ? `${list.length} buổi khớp giờ bạn chọn`
      : `${EVENTS.filter((ev) => matchesAvailability(ev, 'weekends')).length} buổi cuối tuần, ${EVENTS.filter((ev) => matchesAvailability(ev, 'evening')).length} buổi tối`;
    setText('[data-evidence="availability"] [data-ev-title]', title);
    setText('[data-evidence="availability"] [data-ev-copy]',
      picked.length
        ? 'Đây là những buổi rơi vào giờ bạn chọn. Bỏ chọn để xem lại cả tuần.'
        : 'Đây là những buổi thật trong tuần này. Chọn giờ bạn hay rảnh, chúng tôi xếp chúng lên trước.');
    weekCells($('[data-evidence="availability"] [data-ev-week]'),
      picked.length ? (ev) => picked.some((k) => matchesAvailability(ev, k)) : null);
    fillCards($('[data-evidence="availability"] [data-ev-cards]'), list.slice(0, 3));
  }

  /* ── question 3 · budget ───────────────────────────────────────── */
  function buildRuler() {
    const ruler = $('[data-ruler]');
    if (!ruler) return;
    const dots = EVENTS.map((ev) => {
      const left = (ev.price / MAX_PRICE) * 100;
      return `<i class="ruler-dot" data-price="${ev.price}" style="left:${left.toFixed(2)}%" title="${ev.name}: ${money(ev.price)}"></i>`;
    }).join('');
    ruler.innerHTML = `<div class="ruler-track"><div class="ruler-line"></div><div class="ruler-band"></div>${dots}</div>
      <div class="ruler-scale"><span>0₫</span><span>650.000₫</span></div>
      <p class="ruler-note">Bảy mức giá thật. Cao nhất 650.000₫.</p>`;
  }

  function renderBudget() {
    const picked = BUDGET.find((b) => b.key === state.budget) || null;
    const cap = picked ? picked.cap : Infinity;
    const list = EVENTS.filter((ev) => ev.price <= cap);
    const title = !picked
      ? 'Từ miễn phí đến 650.000₫'
      : picked.key === 'flexible'
        ? 'Cả bảy buổi'
        : picked.key === 'free'
          ? `${list.length} buổi miễn phí`
          : `${list.length} buổi đến ${money(picked.cap)}`;
    setText('[data-evidence="budget"] [data-ev-title]', title);
    setText('[data-evidence="budget"] [data-ev-copy]',
      picked
        ? 'Mức bạn chọn chỉ đổi Dành cho bạn. Mọi sự kiện vẫn tìm thấy ở Browse.'
        : 'Mức bạn chọn chỉ đổi Dành cho bạn. Mọi sự kiện vẫn tìm thấy ở Browse.');
    fillCards($('[data-evidence="budget"] [data-ev-cards]'), list.slice(0, 4));

    const ruler = $('[data-ruler]');
    if (!ruler) return;
    const pct = !picked ? 0 : picked.key === 'flexible' ? 100 : Math.min(100, (picked.cap / MAX_PRICE) * 100);
    ruler.style.setProperty('--cap', `${pct}%`);
    $$('.ruler-dot', ruler).forEach((dot) => {
      dot.dataset.over = String(Number(dot.dataset.price) > cap);
    });
  }

  /* ── 5 · reveal ────────────────────────────────────────────────── */
  function renderReveal() {
    const answered = hasAnswers();
    const matches = EVENTS.filter((ev) => matchesAll(ev));
    const fallback = answered && matches.length === 0;
    const showBadges = answered && !fallback;
    const ordered = [...EVENTS].sort((a, b) => {
      if (showBadges) {
        const am = matchesAll(a) ? 1 : 0;
        const bm = matchesAll(b) ? 1 : 0;
        if (am !== bm) return bm - am;
      }
      return a.iso.localeCompare(b.iso) || a.minutes - b.minutes;
    });

    const sub = !answered
      ? 'Bạn bỏ qua ba câu, đây là bảy buổi gần nhất.'
      : fallback
        ? 'Không có buổi nào khớp cả ba lựa chọn. Đây là bảy buổi gần nhất.'
        : `${matches.length} buổi khớp với lựa chọn của bạn. Tất cả bảy buổi vẫn ở đây, khớp trước.`;
    setText('[data-reveal-sub]', sub);

    const chips = [
      { key: 'interests', label: 'Sở thích', value: state.interests.map((k) => TYPE_LABEL[k]).join(', ') },
      { key: 'availability', label: 'Thời gian', value: state.availability.map((k) => AVAILABILITY_LABEL[k]).join(', ') },
      { key: 'budget', label: 'Ngân sách', value: (BUDGET.find((b) => b.key === state.budget) || {}).short || '' },
    ];
    const answers = $('[data-reveal-answers]');
    if (answers) {
      answers.innerHTML = chips.map((c) => {
        const action = c.value ? 'Sửa' : 'Chọn';
        return `<span class="chip"><span class="chip-copy"><span>${c.label}:</span><b>${c.value || 'Chưa chọn'}</b></span><button type="button" data-edit="${c.key}" aria-haspopup="dialog" aria-label="${action} ${c.label}">${action}</button></span>`;
      }).join('');
    }

    const lead = ordered[0];
    const leadEl = $('[data-reveal-lead]');
    if (leadEl && lead) {
      const isMatch = showBadges && matchesAll(lead);
      leadEl.replaceChildren();
      const a = document.createElement('a');
      a.className = 'r-lead';
      openEvent(a, lead);
      a.innerHTML = `<img src="${lead.photo}" alt="">
        <div class="r-lead-body">
          <div class="r-lead-top"><span>${isMatch ? 'Khớp · ' : ''}${TYPE_LABEL[lead.type]} · ${dateLine(lead)}</span><span>${money(lead.price)}</span></div>
          <h3>${lead.name}</h3>
          <div class="r-lead-meta"><span><b>${lead.time}</b></span><span>${lead.area}</span><span>Giữ ghế 30 phút</span></div>
          <span class="r-lead-cta">Xem sự kiện <span aria-hidden="true">→</span></span>
        </div>`;
      leadEl.append(a);
    }

    const list = $('[data-reveal-list]');
    if (list) {
      list.replaceChildren();
      ordered.slice(1).forEach((ev) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.className = 'r-row';
        openEvent(a, ev);
        const isMatch = showBadges && matchesAll(ev);
        a.innerHTML = `<span class="r-day"><b>${ev.day}</b><small>${ev.month}</small></span>
          <span><span class="r-row-name">${ev.name}</span><small class="r-row-meta">${TYPE_LABEL[ev.type]} · ${ev.area} · ${ev.short} ${ev.day}.${ev.monthNum}, ${ev.time}</small></span>
          <span class="r-row-price">${money(ev.price)}${isMatch ? '<em>Khớp</em>' : ''}</span>`;
        li.append(a);
        list.append(li);
      });
    }

    weekCells($('[data-reveal-week]'), null);
  }

  /* ── 6 · digest ────────────────────────────────────────────────── */
  function renderDigest() {
    const list = $('[data-digest-list]');
    if (!list) return;
    list.innerHTML = EVENTS.slice(0, 3).map((ev) => `<li><b>${ev.day}</b><div><b>${ev.name}</b><small>${ev.short} ${ev.day}.${ev.monthNum} · ${ev.time} · ${ev.area}</small></div></li>`).join('');
  }

  /* ── 8 · login ─────────────────────────────────────────────────── */
  const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());

  function loginValid() {
    const l = state.login;
    return l.method === 'password' ? emailOk(l.email) && l.password.length > 0 : emailOk(l.email);
  }

  function updateLoginSubmit() {
    const btn = $('[data-login-submit]');
    if (btn) btn.disabled = !loginValid();
    const label = $('[data-login-label]');
    if (label) label.textContent = state.login.method === 'password' ? 'Đăng nhập' : 'Gửi mã 8 số';
  }

  function showLoginNote(text) {
    const note = $('[data-login-note]');
    if (!note) return;
    note.hidden = false;
    note.textContent = text;
  }

  function renderLogin() {
    const email = $('[data-login-email]');
    const password = $('[data-login-password]');
    if (email && email.value !== state.login.email) email.value = state.login.email;
    if (password && password.value !== state.login.password) password.value = state.login.password;
    $$('[data-method]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.method === state.login.method));
    });
    const passwordField = $('[data-password-field]');
    if (passwordField) passwordField.hidden = state.login.method !== 'password';
    updateLoginSubmit();
    const error = $('[data-email-error]');
    if (error) error.hidden = true;
    if (state.login.submitted) {
      showLoginNote(state.login.method === 'password'
        ? 'Trong app thật, bạn sẽ vào Home với vé của mình. Bản xem trước không tạo phiên đăng nhập.'
        : `Trong app thật, một mã 8 số sẽ được gửi tới ${state.login.email}. Bản xem trước không gửi gì và không tạo phiên.`);
    } else {
      const note = $('[data-login-note]');
      if (note) note.hidden = true;
    }
  }

  function renderChoiceSummary() {
    const el = $('[data-choice-summary]');
    if (!el) return;
    el.innerHTML = `
      <div><span>Bản tin thứ Năm</span><span>${state.digest ? 'Bật' : 'Tắt'} · <button type="button" data-edit="digest" aria-haspopup="dialog" aria-label="Sửa Bản tin thứ Năm">Sửa</button></span></div>
      <div><span>Chế độ tổ chức</span><span>${state.hosting ? 'Bật' : 'Tắt'} · <button type="button" data-edit="hosting" aria-haspopup="dialog" aria-label="Sửa Chế độ tổ chức">Sửa</button></span></div>`;
  }

  /* ── state → controls ──────────────────────────────────────────── */
  function syncToggles() {
    $$('[data-toggle]').forEach((btn) => {
      const on = state[btn.dataset.toggle] === true;
      btn.setAttribute('aria-checked', String(on));
      const label = $('[data-toggle-label]', btn);
      if (label) label.textContent = on ? 'Đang bật' : 'Đang tắt';
    });
  }

  function syncPressed() {
    $$('[data-group="interests"] .tile[data-value]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(state.interests.includes(btn.dataset.value)));
    });
    $$('[data-group="availability"] .tile[data-value]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(state.availability.includes(btn.dataset.value)));
    });
    $$('[data-group="budget"] .budget-row').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(state.budget === btn.dataset.value));
    });
    const allTile = $('[data-open-interests]');
    if (allTile) {
      const picked = state.interests.length;
      const count = $('[data-all-count]', allTile);
      if (count) count.textContent = picked ? `${picked} đã chọn` : `${TYPES.length} loại`;
      allTile.setAttribute('aria-label', `Xem tất cả ${TYPES.length} loại sự kiện${picked ? `, đã chọn ${picked}` : ''}`);
    }
  }

  function syncChoiceCounts() {
    $$('[data-count]').forEach((node) => {
      const key = node.dataset.count;
      if (TYPE_COUNTS[key] != null) {
        node.textContent = `${TYPE_COUNTS[key]} buổi`;
        return;
      }
      if (AVAILABILITY_LABEL[key]) {
        node.textContent = `${EVENTS.filter((ev) => matchesAvailability(ev, key)).length} buổi`;
        return;
      }
      const tier = BUDGET.find((b) => b.key === key);
      if (tier) node.textContent = tier.cap === Infinity ? '7 buổi' : `${EVENTS.filter((ev) => ev.price <= tier.cap).length} buổi`;
    });
  }

  /* ── render ────────────────────────────────────────────────────── */
  function render(step) {
    if (sheetOpen) closeSheet({ restoreFocus: false, refresh: false });
    if (demoOpen) closeDemo({ restoreFocus: false });
    const sections = $$('[data-step]');
    current = Math.max(1, Math.min(sections.length, Number(step) || 1));
    sections.forEach((section) => {
      section.hidden = Number(section.dataset.step) !== current;
      section.setAttribute('aria-current', Number(section.dataset.step) === current ? 'step' : 'false');
    });

    $$('[data-step-label]').forEach((node) => { node.textContent = `${current}/${sections.length}`; });
    $$('[data-progressdots]').forEach((dots) => {
      [...dots.children].forEach((dot, i) => dot.toggleAttribute('data-on', i < current));
    });
    syncPaperState();
    $$('.rail-step').forEach((btn) => {
      if (Number(btn.dataset.go) === current) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
    const paper = $('[data-paper]');
    if (paper && !firstRender) paper.scrollTop = 0;

    if (current === 1) renderWelcome();
    if (current === 2) renderInterests();
    if (current === 3) renderAvailability();
    if (current === 4) renderBudget();
    if (current === 5) renderReveal();
    if (current === 6) renderDigest();
    if (current === 8) { renderLogin(); renderChoiceSummary(); }

    const live = $('[data-live]');
    if (live) live.textContent = `Bước ${current}/${sections.length}, ${STEPS[current - 1]}`;

    if (!firstRender) {
      const heading = sectionFor(current)?.querySelector('[data-focus]');
      heading?.focus({ preventScroll: true });
    }
    firstRender = false;
  }

  function reset() {
    if (sheetOpen) closeSheet({ restoreFocus: false, refresh: false });
    const paper = $('[data-paper]');
    if (paper) paper.scrollTop = 0;
    state = blank();
    try { sessionStorage.removeItem(STORE); } catch { /* ignore */ }
    const email = $('[data-login-email]');
    const password = $('[data-login-password]');
    if (email) email.value = '';
    if (password) password.value = '';
    const error = $('[data-email-error]');
    if (error) error.hidden = true;
    const note = $('[data-login-note]');
    if (note) { note.hidden = true; note.textContent = ''; }
    syncToggles();
    syncPressed();
    syncChoiceCounts();
    syncRailStatus();
    renderChoiceSummary();
    // Steps 5 and 8 are hidden now, but their DOM must be clean before the next visit.
    renderReveal();
    renderLogin();
  }

  /* ── static shell (rail, progress dots, ruler) ─────────────────── */
  function railStatusFor(n) {
    if (n === 2) return state.interests.length ? ['done', 'đã trả lời'] : ['todo', 'chưa trả lời'];
    if (n === 3) return state.availability.length ? ['done', 'đã trả lời'] : ['todo', 'chưa trả lời'];
    if (n === 4) return state.budget ? ['done', 'đã trả lời'] : ['todo', 'chưa trả lời'];
    if (n === 6) return state.digest ? ['on', 'đang bật'] : ['off', 'đang tắt'];
    if (n === 7) return state.hosting ? ['on', 'đang bật'] : ['off', 'đang tắt'];
    if (n === 8) return state.login.submitted ? ['done', 'đã gửi'] : ['todo', 'chưa gửi'];
    return ['na', ''];
  }

  function syncRailStatus() {
    const rail = $('[data-shell-rail]');
    if (!rail) return;
    $$('.rail-step', rail).forEach((btn) => {
      const n = Number(btn.dataset.go);
      const [status, note] = railStatusFor(n);
      btn.dataset.state = status;
      const glyph = $('.rail-state', btn);
      if (glyph) {
        glyph.textContent = status === 'done' ? '✓'
          : status === 'todo' ? '○'
            : status === 'on' ? 'Bật'
              : status === 'off' ? 'Tắt' : '';
      }
      btn.setAttribute('aria-label', `Bước ${n} · ${STEPS[n - 1]}${note ? ` · ${note}` : ''}`);
    });
    syncPaperState();
  }

  function buildPaperState() {
    const host = $('[data-paper-state]');
    if (!host) return;
    host.innerHTML = `<p class="ob-paper-state-head"><span>Trả lời</span><b data-paper-state-count>0/3 câu</b></p><ol class="ob-paper-state-list">${PAPER_STATE_STEPS.map((n) => `<li data-paper-step="${n}"><span>${STEPS[n - 1]}</span><i class="paper-state-glyph" aria-hidden="true"></i></li>`).join('')}</ol>`;
  }

  function syncPaperState() {
    const host = $('[data-paper-state]');
    if (!host) return;
    host.hidden = current === 1 || current === 5;
    let answered = 0;
    $$('[data-paper-step]', host).forEach((item) => {
      const n = Number(item.dataset.paperStep);
      const [status, note] = railStatusFor(n);
      item.dataset.state = status;
      const glyph = $('.paper-state-glyph', item);
      if (glyph) {
        glyph.textContent = status === 'done' ? '✓'
          : status === 'todo' ? '○'
            : status === 'on' ? 'Bật'
              : status === 'off' ? 'Tắt' : '';
      }
      item.setAttribute('aria-label', `${STEPS[n - 1]}: ${note}`);
      if (n >= 2 && n <= 4 && status === 'done') answered += 1;
    });
    const count = $('[data-paper-state-count]', host);
    if (count) count.textContent = `${answered}/3 câu`;
  }

  function buildAppRail() {
    const rail = $('[data-shell-rail]');
    if (!rail) return;
    const apps = APP_LINKS.map((item) => `<a class="rail-app" href="${item.href}" target="_blank" rel="noreferrer" data-shell-app="${item.key}" aria-label="${item.label} · mở app thật">${SHELL_ICONS[item.icon]}<span>${item.label}</span><span class="rail-external" aria-hidden="true">↗</span></a>`).join('');
    const steps = STEPS.map((label, i) => `<li><button type="button" class="rail-step" data-go="${i + 1}" data-state="na" aria-label="Bước ${i + 1} · ${label}"><b>${pad(i + 1)}</b><span>${label}</span><i class="rail-state" aria-hidden="true"></i></button></li>`).join('');
    rail.innerHTML = `
      <p class="rail-cap">App</p>
      ${apps}
      <span class="rail-rule" aria-hidden="true"></span>
      <div class="rail-paper">
        <p class="rail-cap"><span class="rail-cap-short">Tờ giấy</span><span class="rail-cap-long">Trước khi vào app</span></p>
        <div class="rail-page" aria-current="page">
          ${SHELL_ICONS.page}
          <span class="rail-page-copy"><b>Onboarding</b><small>tờ giấy · 8 bước</small></span>
        </div>
        <ol class="rail-steps" aria-label="Tám bước của tờ giấy">${steps}</ol>
      </div>
      <p class="rail-foot"><span class="rail-legend"><b>✓</b> đã trả lời <b class="rail-legend-hollow">○</b> chưa</span><br>Bản xem trước.<br>Không lưu lựa chọn nào.</p>`;
  }

  function buildTypeGlyphs() {
    $$('[data-type-icon]').forEach((el) => {
      el.innerHTML = typeGlyph(el.dataset.typeIcon);
    });
  }

  function buildShell() {
    buildAppRail();
    buildTypeGlyphs();
    buildPaperState();
    syncRailStatus();

    $$('[data-progressdots]').forEach((dots) => {
      for (let i = 0; i < STEPS.length; i += 1) dots.append(document.createElement('i'));
    });

    buildRuler();
    syncToggles();
    syncPressed();
    syncChoiceCounts();
    renderChoiceSummary();
  }

  /* ── events ────────────────────────────────────────────────────── */
  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-sheet-close]')) {
      event.preventDefault();
      closeSheet();
      return;
    }

    const edit = event.target.closest('[data-edit]');
    if (edit) {
      event.preventDefault();
      openSheet(edit.dataset.edit, edit);
      return;
    }

    const sheetOption = event.target.closest('[data-sheet-option]');
    if (sheetOption) {
      applySheetChoice(sheetOption.dataset.sheetOption, sheetOption.dataset.value);
      return;
    }

    if (event.target.closest('[data-sheet-clear]')) {
      clearSheetChoice();
      return;
    }

    const sheetToggle = event.target.closest('[data-sheet-toggle]');
    if (sheetToggle) {
      toggleSheetConsent(sheetToggle.dataset.sheetToggle);
      return;
    }

    const eventLink = event.target.closest('[data-event-id]');
    if (eventLink) {
      const ev = EVENTS.find((item) => item.id === eventLink.dataset.eventId);
      if (ev) {
        event.preventDefault();
        openDemo(ev, eventLink);
      }
      return;
    }

    if (event.target.closest('[data-demo-close]')) {
      closeDemo();
      return;
    }

    const go = event.target.closest('[data-go]');
    if (go && window.BBStage) {
      window.BBStage.go(Number(go.dataset.go));
      return;
    }

    const allTypes = event.target.closest('[data-open-interests]');
    if (allTypes) {
      openSheet('interests', allTypes);
      return;
    }

    const tile = event.target.closest('.tile');
    if (tile) {
      const group = tile.closest('[data-group]')?.dataset.group;
      const value = tile.dataset.value;
      if (group === 'interests' || group === 'availability') {
        const list = state[group];
        const at = list.indexOf(value);
        if (at >= 0) list.splice(at, 1);
        else list.push(value);
        save();
        syncPressed();
        if (group === 'interests') renderInterests();
        else renderAvailability();
      }
      return;
    }

    const budget = event.target.closest('.budget-row');
    if (budget) {
      const value = budget.dataset.value;
      state.budget = state.budget === value ? null : value;
      save();
      syncPressed();
      renderBudget();
      return;
    }

    const toggle = event.target.closest('[data-toggle]');
    if (toggle) {
      const key = toggle.dataset.toggle;
      state[key] = !state[key];
      save();
      syncToggles();
      renderChoiceSummary();
      return;
    }

    const method = event.target.closest('[data-method]');
    if (method) {
      state.login.method = method.dataset.method;
      state.login.submitted = false;
      save();
      renderLogin();
      return;
    }

    if (event.target.closest('[data-login-submit]')) {
      if (!loginValid()) {
        const error = $('[data-email-error]');
        if (error) error.hidden = false;
        return;
      }
      const error = $('[data-email-error]');
      if (error) error.hidden = true;
      state.login.submitted = true;
      save();
      showLoginNote(state.login.method === 'password'
        ? 'Trong app thật, bạn sẽ vào Home với vé của mình. Bản xem trước không tạo phiên đăng nhập.'
        : `Trong app thật, một mã 8 số sẽ được gửi tới ${state.login.email}. Bản xem trước không gửi gì và không tạo phiên.`);
      return;
    }

    if (event.target.closest('[data-testid="login-google"]')) {
      state.login.submitted = false;
      save();
      showLoginNote('Google mở cửa sổ đăng nhập trong app thật. Bản xem trước không mở.');
    }
  });

  document.addEventListener('input', (event) => {
    const email = event.target.closest('[data-login-email]');
    if (email) {
      state.login.email = email.value;
      state.login.submitted = false;
      save();
      updateLoginSubmit();
      const note = $('[data-login-note]');
      if (note) note.hidden = true;
      const error = $('[data-email-error]');
      if (error && emailOk(email.value)) error.hidden = true;
      return;
    }
    const password = event.target.closest('[data-login-password]');
    if (password) {
      state.login.password = password.value;
      state.login.submitted = false;
      save();
      updateLoginSubmit();
    }
  });

  document.addEventListener('focusout', (event) => {
    const email = event.target.closest('[data-login-email]');
    if (!email) return;
    const error = $('[data-email-error]');
    if (error) error.hidden = email.value.trim().length === 0 || emailOk(email.value);
  });

  document.addEventListener('keydown', (event) => {
    if (sheetOpen) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSheet();
        return;
      }
      if (event.key === 'Tab') {
        trapSheetFocus(event);
        return;
      }
    }

    if (demoOpen && event.key === 'Escape') {
      event.preventDefault();
      closeDemo();
      return;
    }
    const field = event.target.closest('[data-login-email], [data-login-password]');
    if (field && event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) {
      if (loginValid()) $('[data-login-submit]')?.click();
      return;
    }
    if (event.key === 'Escape') {
      if (event.target.matches('input')) { event.target.blur(); return; }
      if (current > 1 && window.BBStage) window.BBStage.go(current - 1);
    }
  });

  buildShell();

  window.bbScreen = { steps: STEPS.length, render, reset, closeDemo, closeSheet };
})();
