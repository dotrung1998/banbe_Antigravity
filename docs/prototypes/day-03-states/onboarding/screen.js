/* Cụm onboarding · Ngày 3/8 · đứng riêng, toàn màn
   Four first-run states + two login states, all seeded from the URL
   (`?state=new|two|skipped|return|login-empty|login-bad`) and from the
   stage's state switcher. State lives in sessionStorage under
   `bb:onboarding:state`, so Làm lại clears it.

   Data checked 30.11.2026 00:45 (+07) through
   https://www.banbe.app/api/photo-share?eid=<id>; the three earlier events
   (chophien, bunchay, saxsang) are already past and are not counted as open.
   The four ids below are the open window, 30.11 → 03.12, Sài Gòn time. */
(() => {
  const CLUSTER = 'onboarding';
  const STORE = `bb:${CLUSTER}:state`;
  const MAX_PRICE = 650000;

  const EVENTS = [
    { id: 'tranhtoi', name: 'Trăng Tối Acoustic', type: 'music', area: 'Quận 1', dayName: 'Thứ Hai', short: 'T2', day: 30, month: 'T11', monthNum: 11, time: '20:00', minutes: 1200, price: 220000, iso: '2026-11-30', weekday: 1, photo: 'photos/DSCF4212.jpg' },
    { id: 'gomxanh', name: 'Gốm Xanh Biên Hoà', type: 'gallery', area: 'Quận 1', dayName: 'Thứ Ba', short: 'T3', day: 1, month: 'T12', monthNum: 12, time: '18:00', minutes: 1080, price: 120000, iso: '2026-12-01', weekday: 2, photo: 'photos/DSCF2539.jpg' },
    { id: 'phimcu', name: 'Phim Cũ, Ảnh Mới', type: 'gallery', area: 'Quận 5', dayName: 'Thứ Tư', short: 'T4', day: 2, month: 'T12', monthNum: 12, time: '17:00', minutes: 1020, price: 90000, iso: '2026-12-02', weekday: 3, photo: 'photos/DSCF2023.jpg' },
    { id: 'maydo', name: 'Một Buổi May Đo', type: 'fashion', area: 'Bình Thạnh', dayName: 'Thứ Năm', short: 'T5', day: 3, month: 'T12', monthNum: 12, time: '15:00', minutes: 900, price: 650000, iso: '2026-12-03', weekday: 4, photo: 'photos/DSCF4254.jpg' },
  ].sort((a, b) => a.iso.localeCompare(b.iso) || a.minutes - b.minutes);

  /* Only the types that actually have an open event, in the app's order. */
  const TYPES = [
    ['music', 'Nhạc'],
    ['gallery', 'Phòng tranh'],
    ['fashion', 'Thời trang'],
  ];
  const TYPE_LABEL = Object.fromEntries(TYPES);
  const TYPE_EMOJI = { music: '🎵', gallery: '🖼️', fashion: '👗' };
  const AVAILABILITY = [
    ['weekdays', 'Ngày thường'],
    ['weekends', 'Cuối tuần'],
    ['daytime', 'Ban ngày'],
    ['evening', 'Buổi tối'],
  ];
  const AVAILABILITY_LABEL = Object.fromEntries(AVAILABILITY);
  const AVAILABILITY_EMOJI = { weekdays: '📅', weekends: '🎉', daytime: '☀️', evening: '🌙' };
  const BUDGET = [
    { key: 'free', cap: 0, label: 'Chỉ sự kiện miễn phí', short: 'Miễn phí' },
    { key: 'low', cap: 200000, label: 'Thấp · đến 200.000₫', short: 'Đến 200.000₫' },
    { key: 'medium', cap: 600000, label: 'Trung bình · 200.000₫ – 600.000₫', short: 'Đến 600.000₫' },
    { key: 'flexible', cap: Infinity, label: 'Linh hoạt · không giới hạn', short: 'Không giới hạn' },
  ];
  const BUDGET_EMOJI = { free: '🆓', low: '🪙', medium: '💵', flexible: '💎' };
  const STEPS = ['Chào', 'Sở thích', 'Thời gian', 'Ngân sách', 'Dành cho bạn', 'Bản tin', 'Tổ chức', 'Đăng nhập', 'Xong'];
  const TOTAL_FLOW = 8;
  const PAPER_STATE_STEPS = [2, 3, 4, 6, 7, 8];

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

  let demoName = DEMO[params.get('state')] ? params.get('state') : null;
  let state = demoName ? clone(DEMO[demoName].data) : load();
  let current = 1;
  let firstRender = true;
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
  const eventHref = (ev) => `https://www.banbe.app/event/${ev.id}`;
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
    a.title = `${ev.name} · mở trang sự kiện thật`;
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
      ? 'Bốn buổi, ba loại'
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
      : '4 buổi ngày thường, 0 buổi cuối tuần';
    setText('[data-evidence="availability"] [data-ev-title]', title);
    setText('[data-evidence="availability"] [data-ev-copy]',
      picked.length
        ? 'Đây là những buổi rơi vào giờ bạn chọn. Bỏ chọn để xem lại cả tuần.'
        : 'Đây là những buổi thật trong bốn ngày tới. Chọn giờ bạn hay rảnh, chúng tôi xếp chúng lên trước.');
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
    ruler.innerHTML = `<div class="ruler-track"><div class="ruler-line"></div><div class="ruler-band"></div>${dots}</div>
      <div class="ruler-scale"><span>0₫</span><span>650.000₫</span></div>
      <p class="ruler-note">Bốn mức giá thật. Cao nhất 650.000₫.</p>`;
  }

  function renderBudget() {
    const picked = BUDGET.find((b) => b.key === state.budget) || null;
    const cap = picked ? picked.cap : Infinity;
    const list = EVENTS.filter((ev) => ev.price <= cap);
    const title = !picked
      ? '90.000₫ → 650.000₫'
      : picked.key === 'flexible'
        ? 'Cả bốn buổi'
        : picked.key === 'free'
          ? `${list.length} buổi miễn phí`
          : `${list.length} buổi đến ${money(picked.cap)}`;
    setText('[data-evidence="budget"] [data-ev-title]', title);
    setText('[data-evidence="budget"] [data-ev-copy]',
      'Mức bạn chọn chỉ đổi Dành cho bạn. Mọi sự kiện vẫn tìm thấy ở Browse.');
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

    const sub = !answered
      ? 'Bạn chưa trả lời câu nào. Đây là bốn buổi gần nhất.'
      : matches.length === 0
        ? 'Không có buổi nào khớp cả ba lựa chọn. Đây là bốn buổi gần nhất; Dành cho bạn không bao giờ trống.'
        : `${matches.length} buổi khớp với lựa chọn của bạn. Bốn buổi vẫn ở đây, khớp trước.`;
    setText('[data-reveal-sub]', sub);

    const chips = [
      { key: 'interests', label: 'Sở thích', value: joinLabels(state.interests, TYPE_LABEL) },
      { key: 'availability', label: 'Thời gian', value: joinLabels(state.availability, AVAILABILITY_LABEL) },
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
    const back = $('[data-return-banner]');
    if (back) back.hidden = !state.seenReveal;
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

    if (submit) submit.hidden = !valid;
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
        ? 'Đã thử · vẫn chưa có phiên đăng nhập.'
        : 'Chưa có phiên đăng nhập.';
    }
    const label = $('[data-login-label]');
    if (label) label.textContent = state.login.method === 'password' ? 'Đăng nhập' : 'Gửi mã 8 số';
  }

  function loginNoteText() {
    return state.login.method === 'password'
      ? 'Bản xem trước: không đăng nhập, không tạo phiên. Trong app thật, bạn sẽ vào Home với vé của mình.'
      : `Bản xem trước: mã 8 số sẽ gửi tới ${state.login.email.trim()} trong app thật. Không gửi email nào và không tạo phiên ở đây.`;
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
    const note = $('[data-login-note]');
    if (note) {
      note.hidden = !state.login.submitted;
      if (state.login.submitted) note.textContent = loginNoteText();
    }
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
      <div><span>Chế độ tổ chức</span><span>${skipped ? 'Không hỏi · Tắt' : state.hosting ? 'Bật' : 'Tắt'} · <button type="button" data-go="7" aria-label="Sửa Chế độ tổ chức">Sửa</button></span></div>`;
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
    if (sheetOpen) closeSheet({ restoreFocus: false, refresh: false });
    const layer = $('[data-sheet-layer]');
    const panel = $('[data-sheet]');
    const body = $('[data-sheet-body]');
    if (!layer || !panel || !body) return;
    sheetKey = key;
    sheetTrigger = trigger || null;
    setText('[data-sheet-kicker]', `Vẫn ở màn ${current}/${TOTAL_FLOW} · chỉnh nhanh`);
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
    $$('[data-group="budget"] .budget-row').forEach((btn) => {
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

  function syncFeedback() {
    const put = (key, text) => {
      const node = $(`[data-feedback="${key}"]`);
      if (!node) return;
      node.hidden = !text;
      node.textContent = text || '';
    };
    put('interests', state.interests.length
      ? `${state.interests.map((k) => TYPE_EMOJI[k]).join(' ')} · chỉ những loại này được gắn ★`
      : '');
    put('availability', state.availability.length
      ? `${state.availability.map((k) => AVAILABILITY_EMOJI[k]).join(' ')} · giờ khác vẫn hiện, chỉ xếp sau`
      : '');
    put('budget', !state.budget ? ''
      : state.budget === 'free' ? '🆓 · chỉ sự kiện miễn phí'
        : state.budget === 'flexible' ? '💎 · không giới hạn giá'
          : `${BUDGET_EMOJI[state.budget]} · ẩn sự kiện vượt mức này`);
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
    host.hidden = current === 1 || current === 5 || current === 9;
    let answered = 0;
    $$('[data-paper-step]', host).forEach((item) => {
      const n = Number(item.dataset.paperStep);
      const [status, note] = railStatusFor(n);
      item.dataset.state = state.skippedAll && n <= 4 ? 'todo' : status;
      const glyph = $('.paper-state-glyph', item);
      if (glyph) {
        glyph.textContent = state.skippedAll && n <= 4 ? '–'
          : status === 'done' ? '✓'
            : status === 'todo' ? '○'
              : status === 'on' ? 'Bật'
                : status === 'off' ? 'Tắt' : '';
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
        <a class="idx-brand" href="https://www.banbe.app/" target="_blank" rel="noreferrer">banbe</a>
        <span>first-run · 3 câu · 8 màn</span>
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
      <div class="idx-row"><span>Tổ chức</span><b data-idx-value="hosting">Tắt</b></div>
      <div class="idx-row"><span>Đăng nhập</span><b data-idx-value="login">Chưa</b></div>
      <div class="idx-exits">
        <button type="button" data-go="1">Về Welcome</button>
        <a href="https://www.banbe.app/" target="_blank" rel="noreferrer">Ra app <span aria-hidden="true">↗</span></a>
        <a href="../event/index.html">Cụm khác · Sự kiện (cụm 3) <span aria-hidden="true">↗</span></a>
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
      section.hidden = Number(section.dataset.step) !== current;
      section.setAttribute('aria-current', Number(section.dataset.step) === current ? 'step' : 'false');
    });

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

    const live = $('[data-live]');
    if (live) live.textContent = current <= TOTAL_FLOW
      ? `Bước ${current}/${TOTAL_FLOW}, ${STEPS[current - 1]}`
      : `Xong, ${STEPS[current - 1]}`;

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
  }

  function buildShell() {
    buildTypeGlyphs();
    buildPaperState();
    buildDraftPanel();
    $$('[data-progressdots]').forEach((dots) => {
      for (let i = 0; i < TOTAL_FLOW; i += 1) dots.append(document.createElement('i'));
    });
    buildRuler();
    syncShell();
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
      }
      return;
    }

    const budget = event.target.closest('.budget-row');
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
