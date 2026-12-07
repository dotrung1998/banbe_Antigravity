/* Cụm onboarding · Ngày 4/8 · nhịp · đứng riêng, toàn màn
   Four first-run states + two login states, all seeded from the URL
   (`?state=new|two|skipped|return|login-empty|login-bad`) and from the
   stage's state switcher. State lives in sessionStorage under
   `bb:onboarding:state`, so Làm lại clears it.

   "Now" is BB_FIXTURE.now (12:00 T7 28.11.2026, Sài Gòn), the same clock as
   every other cluster. The rows below are the same seven live events as
   discover/screen.js (LIVE); every count on screen is derived from them. */
(() => {
  const CLUSTER = 'onboarding';
  const STORE = `bb:${CLUSTER}:state`;
  const FIX = window.BB_FIXTURE || {};
  const NOW = FIX.now || Date.parse('2026-11-28T12:00:00+07:00');
  const TZ_MS = 7 * 3600 * 1000; // Sài Gòn, không đổi giờ
  const DAY_NAME = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const DAY_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const NUM_WORD = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
  const word = (n) => NUM_WORD[n] || String(n);
  const Word = (n) => { const w = word(n); return w.charAt(0).toUpperCase() + w.slice(1); };
  const DISCOVER_PHOTOS = 'photos/';

  /* Same rows as discover/screen.js LIVE: start in UTC, price in đồng. Seats only
     where the fixture knows them (bunchay = BB_FIXTURE.event.capacity). */
  const SOURCE = [
    { id: 'chophien', name: 'Chợ Phiên Sân Thượng', type: 'popup', area: 'Quận 1', start: '2026-11-28T09:00:00Z', price: 0, photo: `${DISCOVER_PHOTOS}DSCF7597.jpg` },
    { id: 'bunchay', name: 'Bữa Chay Sân Gạch', type: 'supper', area: 'Quận 10', start: '2026-11-28T11:30:00Z', price: 380000, photo: `${DISCOVER_PHOTOS}DSCF6107.jpg` },
    { id: 'saxsang', name: 'Sax Buổi Sáng', type: 'music', area: 'Thảo Điền', start: '2026-11-29T03:00:00Z', price: 150000, photo: `${DISCOVER_PHOTOS}DSCF4282.jpg` },
    { id: 'tranhtoi', name: 'Trăng Tối Acoustic', type: 'music', area: 'Quận 1', start: '2026-11-30T13:00:00Z', price: 220000, photo: 'photos/DSCF4212.jpg' },
    { id: 'gomxanh', name: 'Gốm Xanh Biên Hoà', type: 'gallery', area: 'Quận 1', start: '2026-12-01T11:00:00Z', price: 120000, photo: 'photos/DSCF2539.jpg' },
    { id: 'phimcu', name: 'Phim Cũ, Ảnh Mới', type: 'gallery', area: 'Quận 5', start: '2026-12-02T10:00:00Z', price: 90000, photo: 'photos/DSCF2023.jpg' },
    { id: 'maydo', name: 'Một Buổi May Đo', type: 'fashion', area: 'Bình Thạnh', start: '2026-12-03T08:00:00Z', price: 650000, photo: 'photos/DSCF4254.jpg' },
  ];

  const EVENTS = SOURCE.map((row) => {
    const ms = Date.parse(row.start);
    const d = new Date(ms + TZ_MS);
    const hh = d.getUTCHours();
    const mm = d.getUTCMinutes();
    const monthNum = d.getUTCMonth() + 1;
    const weekday = d.getUTCDay();
    const seats = FIX.event && FIX.event.id === row.id ? FIX.event.capacity : null;
    return {
      ...row,
      ms,
      day: d.getUTCDate(),
      month: `T${monthNum}`,
      monthNum,
      weekday,
      dayName: DAY_NAME[weekday],
      short: DAY_SHORT[weekday],
      time: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
      minutes: hh * 60 + mm,
      iso: d.toISOString().slice(0, 10),
      seats: seats || null,
    };
  }).filter((ev) => ev.ms >= NOW)
    .sort((a, b) => a.ms - b.ms);
  const MAX_PRICE = Math.max(...EVENTS.map((ev) => ev.price));
  const MIN_PRICE = Math.min(...EVENTS.map((ev) => ev.price));

  /* Only the types that actually have an open event, in the app's order. */
  const TYPES = [
    ['supper', 'Supper club'],
    ['music', 'Nhạc'],
    ['gallery', 'Phòng tranh'],
    ['fashion', 'Thời trang'],
    ['popup', 'Pop-up'],
  ].filter(([key]) => EVENTS.some((ev) => ev.type === key));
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
  const STEPS = ['Chào', 'Sở thích', 'Thời gian', 'Ngân sách', 'Dành cho bạn', 'Bản tin', 'Host', 'Đăng nhập', 'Xong'];
  const TOTAL_FLOW = STEPS.length; // 9 màn: 1–8 là luồng chính, 9 là đích khi bỏ qua
  const PAPER_STATE_STEPS = [2, 3, 4, 6, 7, 8];

  const TYPE_ICON_PATHS = {
    all: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
    supper: ['M7 3v7a2 2 0 0 0 4 0V3', 'M9 10v11', 'M16 3c-1.7 1.2-2.5 3.3-2.5 6.2V13H17V3', 'M17 13v8'],
    fashion: ['M12 6.5a1.8 1.8 0 1 1 1.8-1.8c0 1.2-1.8 1.6-1.8 3', 'M12 7.7 3.6 14.2c-.8.6-.4 1.8.6 1.8h15.6c1 0 1.4-1.2.6-1.8L12 7.7'],
    gallery: ['M4 5h16v14H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5L20 17.5', 'M15.5 9.5h.01'],
    music: ['M9 18V5.5l11-2v12', 'M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18z', 'M20 15.5a2.5 2.5 0 1 1-2.5-2.5 2.5 2.5 0 0 1 2.5 2.5z'],
    popup: ['M3 10l2-5h14l2 5', 'M3 10c0 1.4 1.3 2.5 3 2.5S9 11.4 9 10c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5', 'M5 12.5V20h14v-7.5', 'M10 20v-4.5h4V20'],
  };
  /* Câu 2 và 3 dùng cùng họ nét với câu 1 (viewBox 24, nét 1.8, đầu tròn), không emoji. */
  const CHOICE_ICON_PATHS = {
    weekdays: ['M3.5 5h17v15.5h-17z', 'M3.5 9.7h17', 'M8 3v4', 'M16 3v4', 'M7 14.5h7'],
    weekends: ['M3.5 5h17v15.5h-17z', 'M3.5 9.7h17', 'M8 3v4', 'M16 3v4', 'M14.5 13.5h2.5v3h-2.5z'],
    daytime: ['M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z', 'M12 2.5v2', 'M12 19.5v2', 'M2.5 12h2', 'M19.5 12h2', 'M5.3 5.3l1.4 1.4', 'M17.3 17.3l1.4 1.4', 'M5.3 18.7l1.4-1.4', 'M17.3 6.7l1.4-1.4'],
    evening: ['M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z'],
    free: ['M3.5 12.5V4.5h8l9 9-8 8z', 'M8 7.2a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z'],
    low: ['M5 8c0-1.4 3.1-2.5 7-2.5s7 1.1 7 2.5-3.1 2.5-7 2.5-7-1.1-7-2.5z', 'M5 8v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V8', 'M5 12v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4'],
    medium: ['M3.5 6.5h17v11h-17z', 'M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z', 'M6.5 12h.01', 'M17.5 12h.01'],
    flexible: ['M12 12c-1.8-2.4-3.4-3.6-5.2-3.6a3.6 3.6 0 0 0 0 7.2c1.8 0 3.4-1.2 5.2-3.6z', 'M12 12c1.8 2.4 3.4 3.6 5.2 3.6a3.6 3.6 0 0 0 0-7.2c-1.8 0-3.4 1.2-5.2 3.6z'],
  };

  const blank = () => ({
    interests: [],
    availability: [],
    budget: null,
    digest: false,
    hosting: false,
    seenReveal: false,
    skippedAll: false,
    login: { email: '', password: '', method: 'code', submitted: false, checked: false },
  });

  const clone = (value) => JSON.parse(JSON.stringify(value));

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
        seenReveal: parsed.seenReveal === true,
        skippedAll: parsed.skippedAll === true,
        login: { ...base.login, ...(parsed.login || {}) },
      };
    } catch {
      return blank();
    }
  }

  const params = new URLSearchParams(location.search);

  /* The four required first-run states, plus the two login states. Each has a
     start screen and a complete seed; nothing is invented at render time. */
  function seedFor(name) {
    const data = blank();
    if (name === 'two') {
      data.interests = ['music', 'gallery'];
    }
    if (name === 'skipped') {
      data.skippedAll = true;
    }
    if (name === 'return' || name === 'login-empty' || name === 'login-bad') {
      data.interests = ['music', 'gallery'];
      data.availability = ['evening'];
      data.budget = 'medium';
      data.digest = true;
      data.seenReveal = true;
    }
    if (name === 'login-bad') {
      data.login.email = 'ban@email';
      data.login.checked = true;
    }
    const start = {
      new: 1,
      two: 2,
      skipped: 9,
      return: 5,
      'login-empty': 8,
      'login-bad': 8,
    }[name] || 1;
    return { data, start };
  }

  const DEMO = Object.fromEntries(
    ['new', 'two', 'skipped', 'return', 'login-empty', 'login-bad'].map((name) => [name, seedFor(name)]),
  );

  /* ── Ngày 5 · lớp vai ─────────────────────────────────────────
     Same nine V3 screens. The only new layer is *who is looking*: the role
     is read from ?role= (a real deep link) or sessionStorage, never guessed at
     render time. Team roles are the four the Hub actually defines (note 76).
     Admin is an exception, not a step: it is always labelled with its reason. */
  const ROLE_KEY = `bb:${CLUSTER}:role`;
  const TEAM_KEY = `bb:${CLUSTER}:team`;
  const TEAM_ROLES = {
    manager: { label: 'Manager', scope: 'xem việc, tiền và cửa của dự án' },
    finance: { label: 'Finance', scope: 'xem tiền và xác nhận đã nhận tiền' },
    lane: { label: 'Lane lead', scope: 'xem cửa và điểm danh theo cổng' },
    helper: { label: 'Helper', scope: 'chỉ thấy việc được giao' },
  };
  const ROLE_HREF = {
    home: ['../discover/index.html#b1', 'https://www.banbe.app/'],
    map: ['../discover/index.html?map=all#b5', 'https://www.banbe.app/map'],
    event: ['../event/index.html#b1', 'https://www.banbe.app/'],
    tickets: ['../me/index.html#b3', 'https://www.banbe.app/schedule'],
    hosting: ['../host/index.html#b1', 'https://www.banbe.app/projects'],
    project: ['../host/index.html#b6', 'https://www.banbe.app/projects'],
    admin: ['../host/index.html#b8', 'https://www.banbe.app/account'],
  };
  const stored = (key) => { try { return sessionStorage.getItem(key); } catch { return null; } };
  const roleParam = params.get('role');
  const teamParam = params.get('team');

  let demoName = DEMO[params.get('state')] ? params.get('state') : null;
  let state = demoName ? clone(DEMO[demoName].data) : load();
  let current = 1;
  let firstRender = true;
  let sheetOpen = false;
  let sheetKey = null;
  let sheetTrigger = null;
  let role = ['guest', 'member', 'host', 'team', 'admin'].includes(roleParam)
    ? roleParam
    : (['guest', 'member', 'host', 'team', 'admin'].includes(stored(ROLE_KEY)) ? stored(ROLE_KEY) : 'guest');
  let teamRole = TEAM_ROLES[teamParam]
    ? teamParam
    : (TEAM_ROLES[stored(TEAM_KEY)] ? stored(TEAM_KEY) : 'manager');

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const pad = (n) => String(n).padStart(2, '0');
  const money = (value) => (value === 0 ? 'Miễn phí' : `${new Intl.NumberFormat('vi-VN').format(value)}₫`);
  const typeGlyph = (key, size = 22) => {
    const paths = TYPE_ICON_PATHS[key] || CHOICE_ICON_PATHS[key] || TYPE_ICON_PATHS.all;
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
  };

  const typeCounts = () => {
    const m = {};
    EVENTS.forEach((ev) => { m[ev.type] = (m[ev.type] || 0) + 1; });
    return m;
  };
  const TYPE_COUNTS = typeCounts();
  const matchesAvailability = (ev, key) => {
    if (key === 'weekdays') return ev.weekday >= 1 && ev.weekday <= 5;
    if (key === 'weekends') return ev.weekday === 0 || ev.weekday === 6;
    if (key === 'daytime') return ev.minutes < 17 * 60;
    if (key === 'evening') return ev.minutes >= 17 * 60;
    return false;
  };
  const budgetCap = (key) => (BUDGET.find((b) => b.key === key) || {}).cap ?? Infinity;
  const matchesAll = (ev, s = state) => {
    if (s.interests.length && !s.interests.includes(ev.type)) return false;
    if (s.availability.length && !s.availability.some((k) => matchesAvailability(ev, k))) return false;
    if (s.budget && ev.price > budgetCap(s.budget)) return false;
    return true;
  };
  const hasAnswers = (s = state) => s.interests.length > 0 || s.availability.length > 0 || !!s.budget;
  const answeredCount = (s = state) => [s.interests.length > 0, s.availability.length > 0, !!s.budget].filter(Boolean).length;
  /* Only Bữa Chay has an event page in this prototype; the rest open Khám phá. */
  const eventHref = (ev) => (ev && ev.id === 'bunchay' ? '../event/index.html#b1' : '../discover/index.html#b1');
  const icon = (name, size = 16) => (window.BBIcon ? window.BBIcon(name, size) : '');
  const ddmm = (ev) => `${pad(ev.day)}.${pad(ev.monthNum)}`;
  const DAYS = [...new Set(EVENTS.map((ev) => ev.iso))];
  const FIRST = EVENTS[0];
  const LAST = EVENTS[EVENTS.length - 1];
  const todayText = (() => { const d = new Date(NOW + TZ_MS); return `${DAY_SHORT[d.getUTCDay()]} ${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}`; })();
  const SPAN_DAYS = FIRST && LAST ? Math.round((Date.parse(LAST.iso) - Date.parse(FIRST.iso)) / 86400000) + 1 : 0;
  const PRICE_LEVELS = new Set(EVENTS.map((ev) => ev.price)).size;
  const dateLine = (ev) => `${ev.dayName}, ${ev.day}.${ev.monthNum}`;
  const joinLabels = (keys, labels) => keys.map((k) => labels[k]).filter(Boolean).join(', ');

  function setText(sel, text) {
    const node = $(sel);
    if (node) node.textContent = text;
  }

  function setStateParam(name) {
    const url = new URL(location.href);
    if (name) url.searchParams.set('state', name);
    else url.searchParams.delete('state');
    history.replaceState(null, '', url);
  }

  /* A seeded demo is a starting point, not a live mode: the moment the user
     edits or navigates, the URL seed is cleared so a reload cannot undo it. */
  function leaveDemo() {
    if (!demoName) return;
    demoName = null;
    setStateParam(null);
    syncDemoButtons();
  }

  function save() {
    try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch { /* private mode */ }
    syncShell();
  }

  /* ── demo state switcher ───────────────────────────────────────── */
  function syncDemoButtons() {
    $$('[data-demo-state]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.demoState === demoName));
    });
  }

  function applyDemo(name) {
    const def = DEMO[name];
    if (!def) return;
    if (sheetOpen) closeSheet({ restoreFocus: false, refresh: false });
    state = clone(def.data);
    demoName = name;
    try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch { /* ignore */ }
    setStateParam(name);
    syncToggles();
    syncPressed();
    syncChoiceCounts();
    syncShell();
    if (window.BBStage) window.BBStage.go(def.start);
  }

  /* ── welcome / evidence ────────────────────────────────────────── */
  function openEvent(a, ev) {
    a.href = eventHref(ev);
    a.target = '_blank';
    a.rel = 'noreferrer';
    a.title = ev.name;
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
    a.innerHTML = `<img src="${ev.photo}" alt="" decoding="async">
      <span><b>${ev.name}${badge ? '<span class="ev-badge" aria-label="Khớp với lựa chọn"></span>' : ''}</b>
      <small>${TYPE_LABEL[ev.type]} · ${ev.area} · ${ev.short} ${ev.day}.${ev.monthNum}, ${ev.time}${ev.seats ? ` · ${ev.seats} chỗ` : ''}</small></span>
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
    target.style.gridTemplateColumns = `repeat(${days.length}, minmax(0, 1fr))`;
  }

  function renderWelcome() {
    const list = $('[data-welcome-list]');
    if (!list) return;
    list.replaceChildren(...EVENTS.map(welcomeRow));
  }

  function renderSkipList() {
    const list = $('[data-skip-list]');
    if (!list) return;
    list.replaceChildren(...EVENTS.map(welcomeRow));
  }

  /* ── 2 · interests ─────────────────────────────────────────────── */
  function renderInterests() {
    const picked = state.interests;
    const list = picked.length ? EVENTS.filter((ev) => picked.includes(ev.type)) : EVENTS;
    const title = !picked.length
      ? `${Word(EVENTS.length)} buổi, ${word(TYPES.length)} loại`
      : picked.length === 1
        ? `${TYPE_LABEL[picked[0]]}: ${list.length} buổi`
        : `${picked.length} loại, ${list.length} buổi`;
    setText('[data-evidence="interests"] [data-ev-title]', title);
    setText('[data-evidence="interests"] [data-ev-copy]',
      picked.length
        ? 'Đây là những buổi thuộc loại bạn chọn. Bỏ chọn để xem lại tất cả.'
        : 'Chọn loại bạn thích, danh sách bên dưới đổi theo. Không chọn gì thì vẫn xem được tất cả.');
    fillCards($('[data-evidence="interests"] [data-ev-cards]'), list);
    setText('[data-evidence="interests"] [data-ev-note]',
      TYPES.map(([key, label]) => `${TYPE_COUNTS[key] || 0} ${label}`).join(' · '));
  }

  /* ── 3 · availability ──────────────────────────────────────────── */
  function renderAvailability() {
    const picked = state.availability;
    const list = picked.length
      ? EVENTS.filter((ev) => picked.some((k) => matchesAvailability(ev, k)))
      : EVENTS;
    const title = picked.length
      ? `${list.length} buổi khớp giờ bạn chọn`
      : `${EVENTS.filter((ev) => matchesAvailability(ev, 'weekdays')).length} buổi ngày thường, ${EVENTS.filter((ev) => matchesAvailability(ev, 'weekends')).length} buổi cuối tuần`;
    setText('[data-evidence="availability"] [data-ev-title]', title);
    setText('[data-evidence="availability"] [data-ev-copy]',
      picked.length
        ? 'Đây là những buổi rơi vào giờ bạn chọn. Bỏ chọn để xem lại cả tuần.'
        : `Đây là những buổi trong ${word(SPAN_DAYS)} ngày tới. Chọn giờ bạn hay rảnh, chúng tôi xếp chúng lên trước.`);
    weekCells($('[data-evidence="availability"] [data-ev-week]'),
      picked.length ? (ev) => picked.some((k) => matchesAvailability(ev, k)) : null);
    fillCards($('[data-evidence="availability"] [data-ev-cards]'), list);
  }

  /* ── 4 · budget ────────────────────────────────────────────────── */
  function buildRuler() {
    const ruler = $('[data-ruler]');
    if (!ruler) return;
    const dots = EVENTS.map((ev) => {
      const left = (ev.price / MAX_PRICE) * 100;
      return `<i class="ruler-dot" data-price="${ev.price}" style="left:${left.toFixed(2)}%" title="${ev.name}: ${money(ev.price)}"></i>`;
    }).join('');
    ruler.setAttribute('aria-label', `${Word(PRICE_LEVELS)} mức giá, từ ${money(MIN_PRICE)} đến ${money(MAX_PRICE)}`);
    ruler.innerHTML = `<div class="ruler-track"><div class="ruler-line"></div><div class="ruler-band"></div>${dots}</div>
      <div class="ruler-scale"><span>0₫</span><span>${money(MAX_PRICE)}</span></div>
      <p class="ruler-note">${Word(PRICE_LEVELS)} mức giá. Cao nhất ${money(MAX_PRICE)}.</p>`;
  }

  function renderBudget() {
    const picked = BUDGET.find((b) => b.key === state.budget) || null;
    const cap = picked ? picked.cap : Infinity;
    const list = EVENTS.filter((ev) => ev.price <= cap);
    const title = !picked
      ? `${money(MIN_PRICE)} – ${money(MAX_PRICE)}`
      : picked.key === 'flexible'
        ? `Cả ${word(EVENTS.length)} buổi`
        : picked.key === 'free'
          ? `${list.length} buổi miễn phí`
          : `${list.length} buổi đến ${money(picked.cap)}`;
    setText('[data-evidence="budget"] [data-ev-title]', title);
    setText('[data-evidence="budget"] [data-ev-copy]',
      'Mức bạn chọn chỉ đổi Dành cho bạn. Mọi sự kiện vẫn tìm thấy trong Khám phá.');
    fillCards($('[data-evidence="budget"] [data-ev-cards]'), list.length ? list : EVENTS);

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
    const showBadges = answered && matches.length > 0;
    const ordered = [...EVENTS].sort((a, b) => {
      if (showBadges) {
        const am = matchesAll(a) ? 1 : 0;
        const bm = matchesAll(b) ? 1 : 0;
        if (am !== bm) return bm - am;
      }
      return a.iso.localeCompare(b.iso) || a.minutes - b.minutes;
    });

    const n = EVENTS.length;
    const sub = !answered
      ? `Bạn chưa trả lời câu nào. Đây là ${word(n)} buổi gần nhất.`
      : matches.length === 0
        ? `Không có buổi nào khớp cả ba lựa chọn. Đây là ${word(n)} buổi gần nhất.`
        : `${matches.length} buổi khớp với lựa chọn của bạn. Cả ${word(n)} buổi vẫn ở đây, khớp trước.`;
    setText('[data-reveal-sub]', sub);
    const titleEl = $('#ob-h1-5');
    if (titleEl) titleEl.innerHTML = answered && matches.length ? `${matches.length} trong ${n} buổi<br>hợp với bạn` : `${n} buổi sắp tới<br>cho bạn`;
    const nextEl = $('[data-copy="reveal-next"]');
    if (nextEl) nextEl.textContent = `Xem cả ${n} buổi ở Khám phá`;
    const loginBtn = $('[data-testid="reveal-login"]');
    if (loginBtn) loginBtn.hidden = !answered || role !== 'guest';

    const chips = [
      { key: 'interests', label: 'Sở thích', value: state.interests.map((k) => TYPE_LABEL[k]).filter(Boolean).map((l) => '<span class="nowrap">' + l + '</span>').join(', ') },
      { key: 'availability', label: 'Thời gian', value: joinLabels(state.availability, AVAILABILITY_LABEL) },
      { key: 'budget', label: 'Ngân sách', value: (BUDGET.find((b) => b.key === state.budget) || {}).short || '' },
    ];
    const answers = $('[data-reveal-answers]');
    if (answers) {
      answers.classList.toggle('is-empty', !answered);
      answers.innerHTML = !answered ? `<span class="chip-empty">Chưa có gu nào<button type="button" data-edit="interests" aria-haspopup="dialog" aria-label="Chọn sở thích">Chọn</button></span>` : chips.map((c) => {
        const action = c.value ? 'Sửa' : 'Chọn';
        return `<span class="chip"><span class="chip-copy"><span>${c.label}</span><b>${c.value || 'Chưa chọn'}</b></span><button type="button" data-edit="${c.key}" aria-haspopup="dialog" aria-label="${action} ${c.label}">${action}</button></span>`;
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
          <div class="r-lead-meta"><span><b>${lead.time}</b></span><span>${lead.area}</span>${lead.seats ? `<span>${lead.seats} chỗ</span>` : ''}<span>Giữ ghế 30 phút</span></div>
          <span class="r-lead-cta">${lead.id === 'bunchay' ? 'Xem sự kiện' : 'Xem trên Khám phá'} <span class="ob-ico" aria-hidden="true">${icon('forward', 12)}</span></span>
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
          <span><span class="r-row-name">${ev.name}</span><small class="r-row-meta">${TYPE_LABEL[ev.type]} · ${ev.area} · ${ev.short} ${ev.day}.${ev.monthNum}, ${ev.time}${ev.seats ? ` · ${ev.seats} chỗ` : ''}</small></span>
          <span class="r-row-price">${money(ev.price)}${isMatch ? '<em>Khớp</em>' : ''}</span>`;
        li.append(a);
        list.append(li);
      });
    }

    weekCells($('[data-reveal-week]'), null);
    const back = $('[data-return-banner]');
    if (back) back.hidden = !state.seenReveal;
  }

  /* ── 6 · digest ────────────────────────────────────────────────── */
  function renderDigest() {
    const list = $('[data-digest-list]');
    if (!list) return;
    setCopy('digest-title', `Một email,<br>${word(Math.min(3, EVENTS.length))} buổi.`, true);
    list.innerHTML = EVENTS.slice(0, 3).map((ev) => `<li><b>${ev.day}</b><div><b>${ev.name}</b><small>${ev.short} ${ev.day}.${ev.monthNum} · ${ev.time} · ${ev.area}</small></div></li>`).join('');
  }

  /* ── 8 · login ─────────────────────────────────────────────────── */
  /* v2 journeys: a sign-in reached from the Event page remembers why. `from`, `fb` and `event`
     come from the link; the shared layer adds from/fb on the way back. */
  const JOURNEY_FROM = params.get('from');
  const FROM_EVENT = JOURNEY_FROM === 'event';
  const JOURNEY_EVENT_ID = params.get('event') || 'bunchay';
  const JOURNEY_EVENT_NAME = ({
    bunchay: 'Bữa Chay Sân Gạch', chophien: 'Chợ Phiên Sân Thượng', saxsang: 'Sax Buổi Sáng', tranhtoi: 'Trăng Tối Acoustic',
    gomxanh: 'Gốm Xanh Biên Hoà', phimcu: 'Phim Cũ, Ảnh Mới', maydo: 'Một Buổi May Đo', fanci: 'Fanci: Đêm Thử Đồ', bandai: 'Bàn Dài №4',
  })[JOURNEY_EVENT_ID] || '';
  const JOURNEY_ORIGIN = {
    event: ['Sự kiện', '../event/index.html'], discover: ['Khám phá', '../discover/index.html'],
    me: ['Của tôi', '../me/index.html'], host: ['Host', '../host/index.html'],
  }[JOURNEY_FROM] || null;
  function journeyOriginHref(hash) {
    if (!JOURNEY_ORIGIN) return null;
    const url = new URL(JOURNEY_ORIGIN[1], location.href);
    if (FROM_EVENT || params.get('event')) url.searchParams.set('event', JOURNEY_EVENT_ID);
    if (params.get('embed') === '1') url.searchParams.set('embed', '1');
    url.hash = hash;
    return url.href;
  }
  function paintJourney() {
    if (!FROM_EVENT) return;
    const guestCopy = !roleParam || roleParam === 'guest';
    const title = $('[data-role-login-title]');
    if (title && guestCopy) {
      title.textContent = JOURNEY_EVENT_NAME ? `Đăng nhập để giữ chỗ ${JOURNEY_EVENT_NAME}` : 'Đăng nhập để giữ chỗ';
    }
    const sub = $('[data-role-login-sub]');
    if (sub && guestCopy) sub.textContent = 'Chỗ chưa được giữ. Đăng nhập xong, bạn quay lại đúng buổi và chọn số vé.';
    const done = $('[data-login-return]');
    if (done) {
      done.hidden = !state.login.submitted;
      const href = journeyOriginHref('#b2');
      if (href) done.setAttribute('href', href);
    }
  }
  function paintLoginBack() {
    const back = $('[data-testid="back-8"]');
    if (!back || back.dataset.journeyBack) return;
    if (JOURNEY_ORIGIN) {
      back.dataset.journeyBack = '1';
      back.dataset.backOrigin = journeyOriginHref(`#b${Math.max(1, Number(params.get('fb')) || 1)}`);
      const icon = back.querySelector('.ob-ico');
      back.textContent = '';
      if (icon) back.append(icon);
      back.append(document.createTextNode(FROM_EVENT ? 'Về Sự kiện' : `Về ${JOURNEY_ORIGIN[0]}`));
    }
  }
  const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());

  function loginValid() {
    const l = state.login;
    return l.method === 'password'
      ? emailOk(l.email) && l.password.length > 0
      : emailOk(l.email);
  }

  function updateLoginSubmit() {
    const email = String(state.login.email || '').trim();
    const hasEmail = email.length > 0;
    const validEmail = emailOk(email);
    const valid = loginValid();
    const submit = $('[data-login-submit]');
    const wait = $('[data-login-wait]');
    const error = $('[data-email-error]');
    const help = $('[data-email-help]');
    const session = $('[data-login-session]');

    if (submit) { submit.hidden = false; submit.disabled = !valid; submit.setAttribute('aria-disabled', String(!valid)); }
    if (wait) {
      const passwordMissing = state.login.method === 'password' && validEmail && state.login.password.length === 0;
      wait.hidden = !passwordMissing;
      wait.textContent = 'Nhập mật khẩu để tiếp tục.';
    }
    if (error) error.hidden = !(state.login.checked && hasEmail && !validEmail);
    if (help) help.hidden = hasEmail;
    const field = $('[data-login-email]');
    if (field) {
      if (state.login.checked && hasEmail && !validEmail) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
    if (session) {
      session.textContent = state.login.submitted
        ? (FROM_EVENT ? 'Đã đăng nhập (mô phỏng).' : 'Đã thử · vẫn chưa có phiên đăng nhập.')
        : 'Chưa có phiên đăng nhập.';
    }
    const label = $('[data-login-label]');
    if (label) label.textContent = state.login.method === 'password' ? 'Đăng nhập' : 'Gửi mã 8 số';
  }

  function loginNoteText() {
    return state.login.method === 'password'
      ? (FROM_EVENT ? 'Mô phỏng: đã đăng nhập. Bản mẫu không tạo phiên thật.' : 'Bản xem trước không đăng nhập. Không có phiên nào được tạo ở đây.')
      : (FROM_EVENT
        ? `Mô phỏng: mã 8 số đã gửi tới ${state.login.email.trim()} và bạn đã nhập đúng. Bản mẫu không gửi email thật.`
        : `Bản xem trước: mã 8 số sẽ gửi tới ${state.login.email.trim()} trong app thật. Không gửi email nào và không tạo phiên ở đây.`);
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
    paintJourney();
    paintLoginBack();
    const note = $('[data-login-note]');
    if (note) {
      note.hidden = !state.login.submitted;
      if (state.login.submitted) note.textContent = loginNoteText();
    }
  }

  /* Dòng “Chế độ Host” phải khớp với vai: host đang bật sẵn, team do host cấp,
     admin không áp dụng. Không thể để “Tắt” cạnh thẻ phiên “Host”. */
  function hostingSummary() {
    if (role === 'host') return 'Bật · theo quyền tổ chức';
    if (role === 'team') return 'Theo quyền Bàn làm việc';
    if (role === 'admin') return 'Không áp dụng';
    return state.skippedAll ? 'Không hỏi · Tắt' : state.hosting ? 'Bật' : 'Tắt';
  }

  function renderChoiceSummary() {
    const el = $('[data-choice-summary]');
    if (!el) return;
    const skipped = state.skippedAll;
    const value = (list, labels) => (list.length ? joinLabels(list, labels) : 'Chưa chọn');
    el.innerHTML = `
      <div><span>Sở thích</span><span>${skipped ? 'Bỏ qua' : value(state.interests, TYPE_LABEL)} · <button type="button" data-go="2" aria-label="Sửa Sở thích">Sửa</button></span></div>
      <div><span>Thời gian</span><span>${skipped ? 'Bỏ qua' : value(state.availability, AVAILABILITY_LABEL)} · <button type="button" data-go="3" aria-label="Sửa Thời gian">Sửa</button></span></div>
      <div><span>Ngân sách</span><span>${skipped ? 'Bỏ qua' : ((BUDGET.find((b) => b.key === state.budget) || {}).short || 'Chưa chọn')} · <button type="button" data-go="4" aria-label="Sửa Ngân sách">Sửa</button></span></div>
      <div><span>Bản tin thứ Năm</span><span>${skipped ? 'Không hỏi · Tắt' : state.digest ? 'Bật' : 'Tắt'} · <button type="button" data-go="6" aria-label="Sửa Bản tin thứ Năm">Sửa</button></span></div>
      <div><span>Chế độ Host</span><span>${hostingSummary()} · <button type="button" data-go="7" aria-label="Sửa Chế độ Host">Sửa</button></span></div>`;
  }

  /* ── sheet · edit in place ─────────────────────────────────────── */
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
      title: 'Chế độ Host',
      sub: 'Bật Chế độ Host trên Khám phá và thêm Host trong Tài khoản. Không tạo sự kiện nào cho tới khi bạn bấm tạo.',
      toggleLabel: 'Bật chế độ Host',
      onHint: 'Đang bật · Chế độ Host trên Khám phá',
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
    check.innerHTML = icon('check', 12);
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
    if (sheetOpen) closeSheet({ restoreFocus: false, refresh: false });
    const layer = $('[data-sheet-layer]');
    const panel = $('[data-sheet]');
    const body = $('[data-sheet-body]');
    if (!layer || !panel || !body) return;
    sheetKey = key;
    sheetTrigger = trigger || null;
    setText('[data-sheet-kicker]', 'Chỉnh nhanh');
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
    if (current === 8) { renderLogin(); renderChoiceSummary(); }
    syncShell();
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
    state.skippedAll = false;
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
    $$('[data-group="budget"] .tile[data-value]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(state.budget === btn.dataset.value));
    });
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
      if (tier) node.textContent = tier.cap === Infinity ? `${EVENTS.length} buổi` : `${EVENTS.filter((ev) => ev.price <= tier.cap).length} buổi`;
    });
  }

  /* "Tiếp" is honest: with nothing chosen the button says it skips the question. */
  function syncNext() {
    const rows = [
      ['next-2', state.interests.length, `${state.interests.length} đã chọn`, 'Tiếp'],
      ['next-3', state.availability.length, `${state.availability.length} đã chọn`, 'Tiếp'],
      ['next-4', state.budget ? 1 : 0, 'đã chọn', 'Xem gợi ý'],
    ];
    rows.forEach(([id, n, tail, label]) => {
      const btn = $(`[data-testid="${id}"]`);
      if (!btn) return;
      const text = n ? (id === 'next-4' ? label : `${label} · ${tail}`) : 'Bỏ qua câu này';
      btn.classList.toggle('btn-primary', !!n);
      btn.classList.toggle('btn-quiet', !n);
      btn.innerHTML = `${text} <span class="ob-ico" data-icon="forward"></span>`;
      paintIcons();
    });
  }

  function syncFeedback() {
    syncNext();
    const put = (key, text) => {
      const node = $(`[data-feedback="${key}"]`);
      if (!node) return;
      node.hidden = !text;
      node.innerHTML = text ? `${icon('star', 12)}<span>${text}</span>` : '';
    };
    put('interests', state.interests.length
      ? `Dành cho bạn xếp ${joinLabels(state.interests, TYPE_LABEL)} lên trước.`
      : '');
    put('availability', state.availability.length
      ? `Buổi vào ${joinLabels(state.availability, AVAILABILITY_LABEL).toLowerCase()} xếp trước, giờ khác vẫn hiện.`
      : '');
    put('budget', !state.budget ? ''
      : state.budget === 'free' ? 'Dành cho bạn chỉ gợi ý sự kiện miễn phí.'
        : state.budget === 'flexible' ? 'Dành cho bạn gợi ý mọi mức giá.'
          : `Dành cho bạn ẩn buổi trên ${money(BUDGET.find((b) => b.key === state.budget).cap)}.`);
  }

  /* ── status: strip at 390/834, docket at 1194+ ─────────────────── */
  function railStatusFor(n) {
    if (n === 2) return state.interests.length ? ['done', 'đã trả lời'] : ['todo', 'chưa trả lời'];
    if (n === 3) return state.availability.length ? ['done', 'đã trả lời'] : ['todo', 'chưa trả lời'];
    if (n === 4) return state.budget ? ['done', 'đã trả lời'] : ['todo', 'chưa trả lời'];
    if (n === 6) return state.digest ? ['on', 'đang bật'] : ['off', 'đang tắt'];
    if (n === 7) return state.hosting ? ['on', 'đang bật'] : ['off', 'đang tắt'];
    if (n === 8) return state.login.submitted ? ['done', 'đã thử, chưa có phiên'] : ['todo', 'chưa đăng nhập'];
    return ['na', ''];
  }

  function buildPaperState() {
    const host = $('[data-paper-state]');
    if (!host) return;
    host.innerHTML = `<p class="ob-paper-state-head"><span>Trả lời</span><b data-paper-state-count>0/3 câu</b></p><ol class="ob-paper-state-list">${PAPER_STATE_STEPS.map((n) => `<li data-paper-step="${n}"><span>${STEPS[n - 1]}</span><i class="paper-state-glyph" aria-hidden="true"></i></li>`).join('')}</ol>`;
  }

  function syncPaperState() {
    const host = $('[data-paper-state]');
    if (!host) return;
    host.hidden = true; // một bộ đếm: thanh bước + "Câu n/3", không còn dải Trả lời
    let answered = 0;
    $$('[data-paper-step]', host).forEach((item) => {
      const n = Number(item.dataset.paperStep);
      const [status, note] = railStatusFor(n);
      item.dataset.state = state.skippedAll && n <= 4 ? 'todo' : status;
      const glyph = $('.paper-state-glyph', item);
      if (glyph) {
        if (state.skippedAll && n <= 4) glyph.innerHTML = icon('circle', 12);
        else if (status === 'done') glyph.innerHTML = icon('check', 12);
        else if (status === 'todo') glyph.innerHTML = icon('circle', 12);
        else glyph.textContent = status === 'on' ? 'Bật' : status === 'off' ? 'Tắt' : '';
      }
      item.setAttribute('aria-label', state.skippedAll && n <= 4 ? `${STEPS[n - 1]}: bỏ qua` : `${STEPS[n - 1]}: ${note}`);
      if (n >= 2 && n <= 4 && status === 'done') answered += 1;
    });
    const count = $('[data-paper-state-count]', host);
    if (count) count.textContent = state.skippedAll ? '0/3 · bỏ qua' : `${answered}/3 câu`;
  }

  function buildDraftPanel() {
    const host = $('[data-index]');
    if (!host) return;
    host.innerHTML = `
      <div class="idx-head">
        <a class="idx-brand" href="../discover/index.html#b1">banbe</a>
        <span>3 câu · ${TOTAL_FLOW} màn</span>
      </div>
      <p class="idx-kicker">Bản nháp</p>
      <p class="idx-score"><b data-idx-count>0/3</b><span>câu đã trả lời</span></p>
      <ol class="idx-answers">
        <li><button type="button" data-idx-step="2" data-go="2"><span>Sở thích</span><b data-idx-value="interests">Chưa trả lời</b></button></li>
        <li><button type="button" data-idx-step="3" data-go="3"><span>Thời gian</span><b data-idx-value="availability">Chưa trả lời</b></button></li>
        <li><button type="button" data-idx-step="4" data-go="4"><span>Ngân sách</span><b data-idx-value="budget">Chưa trả lời</b></button></li>
      </ol>
      <p class="idx-kicker">Đã chọn</p>
      <div class="idx-row"><span>Bản tin</span><b data-idx-value="digest">Tắt</b></div>
      <div class="idx-row"><span>Host</span><b data-idx-value="hosting">Tắt</b></div>
      <div class="idx-row"><span>Đăng nhập</span><b data-idx-value="login">Chưa</b></div>
      <div class="idx-exits">
        <button type="button" data-go="1">Về màn chào</button>
        <a href="../discover/index.html#b1">Xem tiếp <span class="ob-ico" aria-hidden="true">${icon('forward', 12)}</span></a>
      </div>
      <p class="idx-note">Bản xem trước. Không lưu lên server; phiên này chỉ nằm trong tab.</p>`;
  }

  function syncDraftPanel() {
    const host = $('[data-index]');
    if (!host) return;
    const skipped = state.skippedAll;
    const count = $('[data-idx-count]', host);
    if (count) count.textContent = skipped ? '0/3' : `${answeredCount()}/3`;
    const value = (key, text) => {
      const node = $(`[data-idx-value="${key}"]`, host);
      if (node) node.textContent = text;
    };
    value('interests', skipped ? 'Bỏ qua' : (state.interests.length ? joinLabels(state.interests, TYPE_LABEL) : 'Chưa trả lời'));
    value('availability', skipped ? 'Bỏ qua' : (state.availability.length ? joinLabels(state.availability, AVAILABILITY_LABEL) : 'Chưa trả lời'));
    value('budget', skipped ? 'Bỏ qua' : ((BUDGET.find((b) => b.key === state.budget) || {}).short || 'Chưa trả lời'));
    value('digest', skipped ? 'Không hỏi' : state.digest ? 'Bật' : 'Tắt');
    value('hosting', skipped ? 'Không hỏi' : state.hosting ? 'Bật' : 'Tắt');
    value('login', state.login.submitted ? 'Đã thử · không phiên' : 'Chưa');
    $$('[data-idx-step]', host).forEach((btn) => {
      btn.toggleAttribute('data-on', Number(btn.dataset.idxStep) === current);
    });
  }

  function syncShell() {
    syncPaperState();
    syncDraftPanel();
    syncToggles();
    syncPressed();
    syncChoiceCounts();
    syncFeedback();
    renderChoiceSummary();
    syncDemoButtons();
  }

  /* ── Ngày 5 · vai nhìn thấy được ────────────────────────────────
     Every difference below is words, a locked state or a different action.
     Nothing is only a colour; no CTA opens a door it cannot open without
     saying why in the same block. The nine V3 screens, URLs and grammar are
     untouched: this layer only fills the role blocks that already exist. */
  const roleLink = (kind, cls, label, testid) => {
    const [href, app] = ROLE_HREF[kind] || ROLE_HREF.home;
    return `<a class="${cls}" href="${href}" data-cross-cluster="${kind}" data-app="${app}" data-testid="${testid}">${label} <span aria-hidden="true">${icon('forward', 12)}</span></a>`;
  };
  const redo = (testid = 'role-redo') => `<button type="button" class="link-quiet" data-go="2" data-testid="${testid}">Chọn gu ngay</button>`;

  function roleCopy() {
    const team = TEAM_ROLES[teamRole];
    const base = {
      label: 'Khách',
      line: 'Chưa đăng nhập · xem Khám phá, Bản đồ, Sự kiện · giữ ghế và nhắn host cần tài khoản',
      why: 'Vai chỉ đổi chữ và quyền, không đổi 9 màn',
      welcomeTitle: 'Những buổi nhỏ,<br>đáng để ra ngoài.',
      welcomeLede: 'Mỗi buổi vài chỗ, do người thật tổ chức.',
      welcomeNote: 'Xem được Khám phá, Bản đồ và trang sự kiện ngay. Giữ ghế, nhận vé và nhắn host cần đăng nhập.',
      welcomeFootnote: 'Không cần tài khoản để xem. Chỉ cần khi giữ ghế.',
      skip: 'Xem sự kiện trước',
      loginEyebrow: 'Bước cuối',
      loginTitle: 'Đăng nhập<br>để giữ ghế.',
      loginSub: 'Tạo tài khoản để giữ câu trả lời, nhận vé và nhắn host.',
      session: '',
      finishEyebrow: 'Đã bỏ qua 3 câu',
      finishSub: 'Khám phá đang hiện mọi buổi. Muốn gợi ý sát hơn, bạn chọn gu bất cứ lúc nào trong Tài khoản.',
      gate: `
        <p class="role-gate-t">Chế độ Host</p>
        <p class="role-gate-c">Cần đăng nhập để bật. Bạn bật sau trong Tài khoản cũng được.</p>
        <div class="role-gate-a"><button type="button" class="btn btn-quiet" data-go="8" data-testid="gate-signin">Đăng nhập</button></div>`,
      finish: `
        ${roleLink('home', 'btn btn-primary', 'Vào Khám phá', 'skipped-home')}
        ${roleLink('map', 'btn btn-quiet', 'Mở bản đồ', 'skipped-map')}
        <div class="fin-links">
          ${redo('skipped-redo')}
          ${roleLink('event', 'link-quiet', 'Xem một sự kiện', 'skipped-event')}
        </div>`,
    };

    if (role === 'member') {
      return {
        ...base,
        label: 'Thành viên',
        line: 'Đã đăng nhập · vé và tin nhắn ở Của tôi',
        welcomeTitle: 'Chào lại.<br>Bạn đã có tài khoản.',
        welcomeLede: 'Bỏ qua phần hỏi; vé và tin nhắn vẫn ở Của tôi.',
        welcomeNote: 'Bỏ qua chỉ bỏ ba câu lần này. Tài khoản, vé và tin nhắn không đổi.',
        welcomeFootnote: 'Không cần tạo tài khoản lần nữa.',
        skip: 'Xem Khám phá trước',
        gate: `
          <p class="role-gate-k">Chế độ Host · theo vai</p>
          <p class="role-gate-t">Bật được ngay</p>
          <p class="role-gate-c">Tài khoản này bật được chế độ Host. Không có sự kiện nào được tạo cho tới khi bạn bấm tạo.</p>
          <p class="role-gate-n">Vì sao mở: tài khoản có thể bật chế độ Host mà không cần quyền đặc biệt. Tắt lại bất cứ lúc nào trong Tài khoản.</p>`,
        loginEyebrow: 'Bước cuối · tài khoản',
        loginTitle: 'Bạn đã<br>đăng nhập.',
        loginSub: 'Không cần nhập email lại. Mọi lựa chọn trong phiên này gắn với tài khoản của bạn.',
        session: `
          <p class="role-session-tag">Phiên đang mở</p>
          <p class="role-session-t">Tài khoản</p>
          <p class="role-session-c">Mọi lựa chọn trong phiên này gắn với tài khoản này.</p>
          <div class="role-session-a">
            ${roleLink('home', 'btn btn-primary', 'Vào Khám phá', 'session-home')}
            ${roleLink('tickets', 'btn btn-quiet', 'Xem vé của tôi', 'session-tickets')}
          </div>`,
        finishEyebrow: 'Xong · đã bỏ qua',
        finishSub: 'Bạn bỏ qua ba câu lần này. Tài khoản, vé và tin nhắn không đổi.',
        finish: `
          ${roleLink('tickets', 'btn btn-primary', 'Xem vé của tôi', 'skipped-tickets')}
          ${roleLink('home', 'btn btn-quiet', 'Vào Khám phá', 'skipped-home')}
          <div class="fin-links">${redo()}</div>`,
      };
    }

    if (role === 'host') {
      return {
        ...base,
        label: 'Host',
        line: 'Đã đăng nhập · Chế độ Host và buổi đang mở không đổi',
        welcomeTitle: 'Chào lại.<br>Chế độ Host đã mở sẵn.',
        welcomeLede: 'First-run chỉ hỏi sở thích.',
        welcomeNote: 'Bỏ qua chỉ bỏ phần hỏi sở thích, không đụng Chế độ Host hay buổi đang mở.',
        welcomeFootnote: 'First-run này không đổi quyền tổ chức.',
        skip: 'Mở Chế độ Host trước',
        gate: `
          <p class="role-gate-k">Chế độ Host · theo vai</p>
          <p class="role-gate-t">Đang bật sẵn</p>
          <p class="role-gate-c">Tài khoản này đã có quyền tổ chức. Tắt ở đây không xoá buổi đang mở, chỉ ẩn công cụ tổ chức khỏi Khám phá.</p>
          <div class="role-gate-a">${roleLink('hosting', 'btn btn-quiet', 'Mở Chế độ Host', 'gate-hosting')}</div>
          <p class="role-gate-n">Vì sao khoá công tắc: trạng thái tổ chức do tài khoản quyết định, không do first-run.</p>`,
        loginEyebrow: 'Bước cuối · tổ chức',
        loginTitle: 'Bạn đã đăng nhập<br>vào Chế độ Host.',
        loginSub: 'Chế độ Host đã mở. First-run này không tạo thêm quyền.',
        session: `
          <p class="role-session-tag">Phiên đang mở</p>
          <p class="role-session-t">Host</p>
          <p class="role-session-c">Chế độ Host đang bật trên tài khoản này. Buổi đang mở vẫn nguyên.</p>
          <div class="role-session-a">
            ${roleLink('hosting', 'btn btn-primary', 'Vào Chế độ Host', 'session-hosting')}
            ${roleLink('home', 'btn btn-quiet', 'Vào Khám phá', 'session-home')}
          </div>`,
        finishEyebrow: 'Xong · đã bỏ qua',
        finishSub: 'Bạn bỏ qua ba câu. Buổi đang mở và Chế độ Host không đổi.',
        finish: `
          ${roleLink('hosting', 'btn btn-primary', 'Vào Chế độ Host', 'skipped-hosting')}
          ${roleLink('home', 'btn btn-quiet', 'Vào Khám phá', 'skipped-home')}
          <div class="fin-links">${redo()}</div>`,
      };
    }

    if (role === 'team') {
      return {
        ...base,
        label: team.label,
        line: 'Đã đăng nhập · một dự án · chỉ thấy quyền được cấp',
        welcomeTitle: 'Chào lại.<br>Bạn vào với tư cách đội.',
        welcomeLede: 'Quyền trong dự án do người tổ chức cấp.',
        welcomeNote: `Quyền trong dự án do người tổ chức cấp. Bạn ${team.scope}.`,
        welcomeFootnote: 'Việc được giao nằm trong Dự án, không ở first-run.',
        skip: 'Bỏ qua, mở Dự án',
        gate: `
          <p class="role-gate-k">Chế độ Host · theo vai</p>
          <p class="role-gate-t">Không cần bật</p>
          <p class="role-gate-c">${team.scope.charAt(0).toUpperCase() + team.scope.slice(1)}. Không cần chế độ Host.</p>
          <div class="role-gate-a">${roleLink('project', 'btn btn-quiet', 'Mở Bàn làm việc', 'gate-project')}</div>
          <p class="role-gate-n">Vì sao không bật: quyền trong dự án do người tổ chức cấp.</p>`,
        loginEyebrow: 'Bước cuối · dự án',
        loginTitle: 'Bạn đã đăng nhập<br>vào dự án.',
        loginSub: 'Bạn chỉ thấy việc và dữ liệu được giao trong dự án.',
        session: `
          <p class="role-session-tag">Phiên đang mở</p>
          <p class="role-session-t">Dự án</p>
          <p class="role-session-c">${team.scope.charAt(0).toUpperCase() + team.scope.slice(1)}. Quyền tạo sự kiện thuộc host.</p>
          <div class="role-session-a">
            ${roleLink('project', 'btn btn-primary', 'Mở Bàn làm việc', 'session-project')}
            ${roleLink('home', 'btn btn-quiet', 'Vào Khám phá', 'session-home')}
          </div>`,
        finishEyebrow: 'Xong · đã bỏ qua',
        finishSub: 'Bạn bỏ qua ba câu. Quyền trong dự án không đổi.',
        finish: `
          ${roleLink('project', 'btn btn-primary', 'Mở Bàn làm việc', 'skipped-project')}
          ${roleLink('home', 'btn btn-quiet', 'Vào Khám phá', 'skipped-home')}
          <div class="fin-links">${redo()}<span class="fin-note">Quyền tạo sự kiện: không có.</span></div>`,
      };
    }

    if (role === 'admin') {
      return {
        ...base,
        label: 'Admin',
        line: 'Ngoại lệ · quyền quản trị banbe · chỉ hiện khi có lý do',
        why: 'Lý do: tài khoản có quyền quản trị banbe.',
        welcomeTitle: 'Chào.<br>Bạn xem bản này với quyền quản trị.',
        welcomeLede: 'Màn này không có trong first-run của người thường.',
        welcomeNote: 'Chỉ hiện vì tài khoản này có quyền quản trị banbe. Người thường không thấy dòng này.',
        welcomeFootnote: 'Không có quyền nào được tạo ở đây.',
        skip: 'Bỏ qua, vào Quản trị',
        gate: `
          <p class="role-gate-k">Chế độ Host · theo vai</p>
          <p class="role-gate-t">Không áp dụng cho quyền quản trị</p>
          <p class="role-gate-c">Tài khoản banbe này không tổ chức buổi. Dòng này chỉ hiện vì tài khoản có quyền quản trị.</p>
          <p class="role-gate-n">Lý do hiện: quyền quản trị banbe.</p>`,
        loginEyebrow: 'Bước cuối · quyền quản trị',
        loginTitle: 'Bạn đã đăng nhập<br>với quyền quản trị.',
        loginSub: 'Chỉ hiện vì tài khoản có quyền quản trị banbe. Người thường không thấy màn này.',
        session: `
          <p class="role-session-tag">Phiên đang mở · ngoại lệ</p>
          <p class="role-session-t">Quản trị banbe</p>
          <p class="role-session-c">Không có quyền tổ chức. Chỉ hiện ở đây vì tài khoản có quyền quản trị.</p>
          <div class="role-session-a">
            ${roleLink('admin', 'btn btn-primary', 'Mở Admin', 'session-admin')}
            ${roleLink('home', 'btn btn-quiet', 'Vào Khám phá', 'session-home')}
          </div>`,
        finishEyebrow: 'Xong · đã bỏ qua',
        finishSub: 'Chỉ hiện vì tài khoản có quyền quản trị banbe. Người thường không thấy màn này với quyền quản trị.',
        finish: `
          ${roleLink('admin', 'btn btn-primary', 'Mở Admin', 'skipped-admin')}
          ${roleLink('home', 'btn btn-quiet', 'Vào Khám phá', 'skipped-home')}
          <div class="fin-links"><span class="fin-note">Ngoại lệ: chỉ hiện khi tài khoản có quyền quản trị.</span></div>`,
      };
    }

    return base;
  }

  function syncRoleButtons() {
    $$('[data-role]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.role === role));
    });
    const teamSwitch = $('[data-team-switch]');
    if (teamSwitch) teamSwitch.hidden = role !== 'team';
    $$('[data-team-role]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.teamRole === teamRole));
    });
  }

  function syncRoleParam() {
    const url = new URL(location.href);
    if (role === 'guest') url.searchParams.delete('role');
    else url.searchParams.set('role', role);
    if (role === 'team') url.searchParams.set('team', teamRole);
    else url.searchParams.delete('team');
    history.replaceState(null, '', url);
  }

  function applyRole(name) {
    if (!['guest', 'member', 'host', 'team', 'admin'].includes(name)) return;
    role = name;
    try { sessionStorage.setItem(ROLE_KEY, role); } catch { /* ignore */ }
    syncRoleParam();
    syncRoleButtons();
    if (window.BBStage) window.BBStage.go(current);
    else render(current);
  }

  function applyTeam(name) {
    if (!TEAM_ROLES[name]) return;
    teamRole = name;
    try { sessionStorage.setItem(TEAM_KEY, teamRole); } catch { /* ignore */ }
    syncRoleParam();
    syncRoleButtons();
    if (window.BBStage) window.BBStage.go(current);
    else render(current);
  }

  function syncRoleLayer() {
    const screen = $('.bb-screen');
    if (!screen) return;
    screen.dataset.roleLens = role;
    const copy = roleCopy();
    setText('[data-role-chip]', copy.label);
    setText('[data-role-line]', copy.line);
    setText('[data-role-why]', copy.why);

    /* 1 · chữ chào, quyền bỏ qua */
    const wTitle = $('[data-step="1"] .w-title');
    if (wTitle) wTitle.innerHTML = copy.welcomeTitle;
    setText('[data-step="1"] .w-lede', copy.welcomeLede);
    setText('[data-role-note]', copy.welcomeNote);
    setText('[data-skip-label]', copy.skip);
    setText('[data-role-footnote]', copy.welcomeFootnote);

    /* A signed-in viewer is never offered “đăng nhập để giữ lựa chọn”. */
    const revealLogin = $('[data-testid="reveal-login"]');
    if (revealLogin) revealLogin.hidden = role !== 'guest' || !hasAnswers();

    /* 7 · consent tổ chức: khoá hay mở, và vì sao */
    const gate = $('[data-role-gate]');
    if (gate) {
      gate.innerHTML = copy.gate;
      gate.hidden = false;
    }
    /* Team/admin không có chế độ Host để bật: ẩn hẳn thẻ consent thay vì
       để một công tắc “Đang tắt” mời bật, rồi nói “không áp dụng” ngay dưới. */
    const hostCard = $('.consent-card-host');
    if (hostCard) hostCard.hidden = role === 'admin' || role === 'team' || role === 'guest';

    /* 7 · Host: team/admin không tự tổ chức, nên câu hỏi phải đổi theo vai. */
    const q7 = role === 'team'
      ? {
        eyebrow: 'Trước khi vào Bàn làm việc',
        title: 'Bạn vào bằng<br>lời mời của Bàn làm việc.',
        sub: 'Quyền tổ chức thuộc host của Bàn làm việc. Mở Bàn làm việc để xem đúng phần việc được cấp.',
        note: 'Bàn làm việc do host mở. Bạn chỉ thấy phần việc được cấp.',
      }
      : role === 'admin'
        ? {
          eyebrow: 'Trước khi vào Admin',
          title: 'Bạn xem bản này<br>với quyền admin.',
          sub: 'Không có chế độ Host để bật. Mọi thay đổi quyền nằm trong Admin.',
          note: 'Chỉ tài khoản có quyền admin mới thấy bản này.',
        }
        : null;
    setText('[data-role-q7-eyebrow]', q7 ? q7.eyebrow : 'Trước khi vào Khám phá · 2/2');
    const q7Title = $('[data-role-q7-title]');
    if (q7Title) q7Title.innerHTML = q7 ? q7.title : 'Bạn có muốn<br>làm host?';
    setText('[data-role-q7-sub]', q7 ? q7.sub : 'Bật chế độ Host để tạo sự kiện, mời khách và theo dõi tiền. Không bắt buộc, có thể tắt trong Tài khoản.');
    setText('[data-role-q7-note]', q7 ? q7.note : 'Không có sự kiện nào được tạo cho tới khi bạn bấm tạo.');
    const hostingSwitch = $('[data-toggle="hosting"]');
    if (hostingSwitch) {
      const locked = role !== 'member';
      hostingSwitch.disabled = locked;
      hostingSwitch.setAttribute('aria-disabled', String(locked));
      if (role === 'host') {
        hostingSwitch.setAttribute('aria-checked', 'true');
        const label = $('[data-toggle-label]', hostingSwitch);
        if (label) label.textContent = 'Đang bật';
      }
    }

    /* 8 · đăng nhập: khách nhập, người đã có phiên thì không */
    setText('[data-role-hosting-kicker]', role === 'team' ? 'Theo quyền Bàn làm việc' : role === 'host' ? 'Đang có' : role === 'guest' ? 'Khi có tài khoản' : role === 'admin' ? 'Không áp dụng' : 'Nếu bật');

    /* 8 · đăng nhập: khách nhập, người đã có phiên thì không */
    setText('[data-role-login-eyebrow]', copy.loginEyebrow);
    const loginTitle = $('[data-role-login-title]');
    if (loginTitle) loginTitle.innerHTML = copy.loginTitle;
    setText('[data-role-login-sub]', copy.loginSub);
    paintJourney();
    const loginCard = $('[data-step="8"] .login-card');
    if (loginCard) loginCard.hidden = role !== 'guest';
    const session = $('[data-role-session]');
    if (session) {
      session.hidden = role === 'guest';
      session.innerHTML = role === 'guest' ? '' : copy.session;
    }
    const guestExit = $('[data-step="8"] .login-guest');
    if (guestExit) guestExit.hidden = role !== 'guest';

    /* 9 · CTA cuối: mỗi vai một việc tiếp theo */
    setText('[data-role-fin-eyebrow]', copy.finishEyebrow);
    setText('[data-role-fin-sub]', copy.finishSub);
    const fin = $('[data-role-finish]');
    if (fin) fin.innerHTML = copy.finish;
    setText('[data-role-hosting-dd]', hostingSummary());

    paintIcons();
  }

  /* ── render ────────────────────────────────────────────────────── */
  function render(step) {
    if (sheetOpen) closeSheet({ restoreFocus: false, refresh: false });
    const sections = $$('[data-step]');
    current = Math.max(1, Math.min(sections.length, Number(step) || 1));
    if (current === 9 && !state.skippedAll) {
      state = blank();
      state.skippedAll = true;
      save();
    }
    sections.forEach((section) => {
      const on = Number(section.dataset.step) === current;
      section.hidden = !on;
      section.setAttribute('aria-current', on ? 'step' : 'false');
      section.classList.toggle('is-current', on);
    });

    /* Nhịp: mỗi lần đổi màn/state, màn mới trượt vào 360ms (CSS). Không
       animation nào giữ nội dung ở opacity 0 sau 360ms; reduced motion
       tắt hẳn ở screen.css. Lần vẽ đầu tiên đánh dấu tờ giấy vào 320ms. */
    const screenEl = $('.bb-screen');
    if (screenEl) {
      if (firstRender) {
        screenEl.dataset.enter = '1';
        window.setTimeout(() => { delete screenEl.dataset.enter; }, 400);
      }
      const shown = sections[current - 1];
      if (shown && !firstRender) {
        shown.classList.remove('is-entering');
        void shown.offsetWidth;
        shown.classList.add('is-entering');
        window.setTimeout(() => shown.classList.remove('is-entering'), 420);
      }
    }

    const label = current <= TOTAL_FLOW ? `${current}/${TOTAL_FLOW}` : 'Xong';
    $$('[data-step-label]').forEach((node) => { node.textContent = label; });
    $$('[data-progressdots]').forEach((dots) => {
      [...dots.children].forEach((dot, i) => dot.toggleAttribute('data-on', i < Math.min(current, TOTAL_FLOW)));
    });
    $$('[data-idx-step]').forEach((btn) => {
      btn.toggleAttribute('data-on', Number(btn.dataset.idxStep) === current);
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
    if (current === 9) renderSkipList();

    syncPaperState();
    syncDraftPanel();
    syncToggles();
    syncPressed();
    syncChoiceCounts();
    syncFeedback();
    renderChoiceSummary();
    syncRoleLayer();

    const live = $('[data-live]');
    if (live) live.textContent = STEPS[current - 1];

    if (!firstRender) {
      const heading = $(`[data-step="${current}"] [data-focus]`);
      heading?.focus({ preventScroll: true });
    }
    firstRender = false;
  }

  function reset() {
    if (sheetOpen) closeSheet({ restoreFocus: false, refresh: false });
    const paper = $('[data-paper]');
    if (paper) paper.scrollTop = 0;
    state = blank();
    role = 'guest';
    teamRole = 'manager';
    try { sessionStorage.removeItem(ROLE_KEY); sessionStorage.removeItem(TEAM_KEY); } catch { /* ignore */ }
    syncRoleParam();
    syncRoleButtons();
    demoName = 'new';
    setStateParam(null);
    try { sessionStorage.removeItem(STORE); } catch { /* ignore */ }
    const email = $('[data-login-email]');
    const password = $('[data-login-password]');
    if (email) email.value = '';
    if (password) password.value = '';
    const error = $('[data-email-error]');
    if (error) error.hidden = true;
    const note = $('[data-login-note]');
    if (note) { note.hidden = true; note.textContent = ''; }
    syncShell();
    renderChoiceSummary();
    renderReveal();
    renderLogin();
    syncRoleLayer();
  }

  function skipAll() {
    if (sheetOpen) closeSheet({ restoreFocus: false, refresh: false });
    state = blank();
    state.skippedAll = true;
    demoName = 'skipped';
    try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch { /* ignore */ }
    setStateParam('skipped');
    syncShell();
    if (window.BBStage) window.BBStage.go(9);
  }

  /* ── static build ──────────────────────────────────────────────── */
  function buildTypeGlyphs() {
    $$('[data-type-icon]').forEach((el) => {
      el.innerHTML = typeGlyph(el.dataset.typeIcon);
    });
    $$('[data-choice-icon]').forEach((el) => {
      el.innerHTML = typeGlyph(el.dataset.choiceIcon);
    });
    /* One selected look on all three questions: the check sits in the same
       corner of every tile, hollow until chosen (note 53: tint + outline + check). */
    $$('.tiles .tile').forEach((tile) => {
      if ($('.tile-check', tile)) return;
      const mark = document.createElement('span');
      mark.className = 'tile-check';
      mark.setAttribute('aria-hidden', 'true');
      mark.innerHTML = icon('check', 12);
      tile.append(mark);
    });
  }

  /* Interest tiles come from the derived TYPES, so a type shows only while it has a buổi. */
  function buildInterestTiles() {
    const host = $('[data-interest-tiles]');
    if (!host) return;
    host.innerHTML = TYPES.map(([key, label]) => `<button type="button" class="tile" data-value="${key}" aria-pressed="false"><span class="tile-glyph" data-type-icon="${key}" aria-hidden="true"></span><span class="tile-name">${label}</span><small class="tile-count" data-count="${key}"></small></button>`).join('');
  }

  function setCopy(key, text, html = false) {
    $$(`[data-copy="${key}"]`).forEach((node) => { if (html) node.innerHTML = text; else node.textContent = text; });
  }

  /* Every count and date in the copy is derived from EVENTS and BB_FIXTURE.now. */
  function renderCopy() {
    const n = EVENTS.length;
    const range = FIRST ? `${ddmm(FIRST)} – ${ddmm(LAST)}` : '';
    const lowerType = (label, i) => (i === 0 ? label : label.charAt(0).toLowerCase() + label.slice(1));
    setCopy('today-place', `Sài Gòn · ${todayText}`);
    setCopy('welcome-eyebrow', `${Word(n)} buổi đang mở, ${range}`);
    setCopy('welcome-lede', `${TYPES.map(([, label], i) => lowerType(label, i)).join(', ')}. Mỗi buổi vài chỗ, do người thật tổ chức.`);
    setCopy('days-ahead', `${Word(SPAN_DAYS)} ngày tới`);
    setCopy('welcome-window', `${n} buổi,<br>${range}`, true);
    setCopy('reveal-eyebrow', `Dành cho bạn · ${todayText}`);
    setCopy('reveal-title', `${n} buổi sắp tới<br>cho bạn`, true);
    setCopy('reveal-next', `Xem cả ${n} buổi ở Khám phá`);
    setCopy('reveal-days-k', `${Word(DAYS.length)} ngày`);
    setCopy('reveal-days-t', `${Word(DAYS.length)} ngày,<br>${word(n)} buổi.`, true);
    const every = DAYS.length === SPAN_DAYS;
    setCopy('reveal-days-c', FIRST
      ? `${Word(n)} buổi nằm từ ${FIRST.dayName.toLowerCase()} ${ddmm(FIRST)} đến ${LAST.dayName.toLowerCase()} ${ddmm(LAST)}. ${every ? 'Ngày nào cũng có ít nhất một buổi.' : `${word(SPAN_DAYS - DAYS.length)} ngày không có buổi nào.`}`
      : '');
    setCopy('fin-title', `${Word(n)} buổi,<br>không cần lọc.`, true);
  }

  function paintIcons() {
    $$('[data-icon]').forEach((el) => {
      if (el.firstElementChild) return;
      el.innerHTML = icon(el.dataset.icon, Number(el.dataset.iconSize) || (el.closest('.back') ? 20 : 16));
      el.setAttribute('aria-hidden', 'true');
    });
  }

  function buildShell() {
    buildInterestTiles();
    buildTypeGlyphs();
    renderCopy();
    paintIcons();
    buildPaperState();
    buildDraftPanel();
    $$('[data-progressdots]').forEach((dots) => {
      for (let i = 0; i < TOTAL_FLOW; i += 1) dots.append(document.createElement('i'));
    });
    buildRuler();
    syncShell();
    syncRoleButtons();
    syncRoleLayer();
  }

  /* The static server answers a missing cluster with a directory listing
     (HTTP 200), which the shared stage treats as a live page. Check the body:
     a listing is not a cluster, so it falls back to the real app, labelled. */
  function verifyClusterLinks() {
    if (params.get('embed') === '1') return;
    $$('.bb-clusters a[data-cluster]').forEach(async (link) => {
      if (link.dataset.cluster === CLUSTER || !link.dataset.app) return;
      if (link.getAttribute('href').startsWith(link.dataset.app)) return;
      try {
        const response = await fetch(link.getAttribute('href'));
        const body = await response.text();
        if (response.ok && !/Directory listing for/i.test(body)) return;
      } catch { /* fall through to the real app */ }
      link.href = link.dataset.app;
      link.target = '_blank';
      link.rel = 'noreferrer';
      if (!link.querySelector('.bb-fallback')) {
        const badge = document.createElement('span');
        badge.className = 'bb-fallback';
        badge.textContent = 'app thật';
        link.append(badge);
      }
    });
  }

  /* ── events ────────────────────────────────────────────────────── */
  document.addEventListener('click', (event) => {
    const roleBtn = event.target.closest('[data-role]');
    if (roleBtn) {
      event.preventDefault();
      applyRole(roleBtn.dataset.role);
      return;
    }

    const teamBtn = event.target.closest('[data-team-role]');
    if (teamBtn) {
      event.preventDefault();
      applyTeam(teamBtn.dataset.teamRole);
      return;
    }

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

    if (event.target.closest('[data-skip-all]')) {
      leaveDemo();
      skipAll();
      return;
    }

    const later = event.target.closest('[data-consent-later]');
    if (later) {
      leaveDemo();
      const key = later.dataset.consentLater;
      state[key] = false;
      save();
      syncToggles();
      if (window.BBStage) window.BBStage.go(current + 1);
      return;
    }

    const go = event.target.closest('[data-go]');
    if (go && go.dataset.backOrigin) {
      window.location.href = go.dataset.backOrigin;
      return;
    }
    if (go) {
      leaveDemo();
      const target = Number(go.dataset.go);
      if (current === 5 && (target === 6 || target === 8)) {
        state.seenReveal = true;
        save();
      }
      if (window.BBStage) window.BBStage.go(target);
      return;
    }

    const tile = event.target.closest('.tile');
    if (tile) {
      const group = tile.closest('[data-group]')?.dataset.group;
      const value = tile.dataset.value;
      if (group === 'interests' || group === 'availability') {
        leaveDemo();
        state.skippedAll = false;
        const list = state[group];
        const at = list.indexOf(value);
        if (at >= 0) list.splice(at, 1);
        else list.push(value);
        save();
        syncPressed();
        if (group === 'interests') renderInterests();
        else renderAvailability();
        return;
      }
      if (group !== 'budget') return;
    }

    const budget = event.target.closest('[data-group="budget"] .tile[data-value]');
    if (budget) {
      leaveDemo();
      const value = budget.dataset.value;
      state.skippedAll = false;
      state.budget = state.budget === value ? null : value;
      save();
      syncPressed();
      renderBudget();
      return;
    }

    const toggle = event.target.closest('[data-toggle]');
    if (toggle) {
      leaveDemo();
      const key = toggle.dataset.toggle;
      state[key] = !state[key];
      save();
      syncToggles();
      renderChoiceSummary();
      return;
    }

    const method = event.target.closest('[data-method]');
    if (method) {
      leaveDemo();
      state.login.method = method.dataset.method;
      state.login.submitted = false;
      save();
      renderLogin();
      return;
    }

    if (event.target.closest('[data-login-submit]')) {
      leaveDemo();
      if (!loginValid()) {
        state.login.checked = true;
        updateLoginSubmit();
        return;
      }
      state.login.checked = true;
      state.login.submitted = true;
      save();
      renderLogin();
      return;
    }

    if (event.target.closest('[data-testid="login-google"]')) {
      leaveDemo();
      state.login.submitted = false;
      save();
      const note = $('[data-login-note]');
      if (note) {
        note.hidden = false;
        note.textContent = 'Google mở cửa sổ đăng nhập trong app thật. Bản xem trước không mở, không tạo phiên.';
      }
      const session = $('[data-login-session]');
      if (session) session.textContent = 'Chưa có phiên đăng nhập.';
    }
  });

  document.addEventListener('input', (event) => {
    const email = event.target.closest('[data-login-email]');
    if (email) {
      leaveDemo();
      state.login.email = email.value;
      state.login.submitted = false;
      state.login.checked = false;
      save();
      updateLoginSubmit();
      const note = $('[data-login-note]');
      if (note) note.hidden = true;
      return;
    }
    const password = event.target.closest('[data-login-password]');
    if (password) {
      leaveDemo();
      state.login.password = password.value;
      state.login.submitted = false;
      save();
      updateLoginSubmit();
    }
  });

  document.addEventListener('focusout', (event) => {
    const email = event.target.closest('[data-login-email]');
    if (!email) return;
    state.login.checked = true;
    updateLoginSubmit();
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
    const field = event.target.closest('[data-login-email], [data-login-password]');
    if (field && event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) {
      if (loginValid()) $('[data-login-submit]')?.click();
      return;
    }
    if (event.key === 'Escape') {
      if (event.target.matches('input')) { event.target.blur(); return; }
      if (current === 9) { if (window.BBStage) window.BBStage.go(1); return; }
      if (current > 1 && window.BBStage) window.BBStage.go(current - 1);
    }
  });

  $$('[data-demo-state]').forEach((btn) => {
    btn.addEventListener('click', () => applyDemo(btn.dataset.demoState));
  });

  buildShell();

  window.setTimeout(verifyClusterLinks, 400);

  /* Seed from the URL before the stage reads the hash: a state without an
     explicit ?step opens on its own start screen, a deep link still wins. */
  if (demoName && !params.get('step') && !/^#b\d+$/.test(location.hash)) {
    history.replaceState(null, '', `#b${DEMO[demoName].start}`);
  }

  window.bbScreen = { steps: STEPS.length, render, reset, applyDemo };
})();
