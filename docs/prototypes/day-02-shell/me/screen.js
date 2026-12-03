/* Cụm "Của tôi" · Ngày 2/8 — Schedule · Inbox/Chat · Account, inside one shell.
 *
 * Ngày 2 thêm đúng ba thứ vào bản ngày 1, không dựng lại màn:
 *   1. rail nhóm 3 mục (Của tôi) + 2 lối ra (Đi tiếp) từ 834; dock chỉ ở 390,
 *      cũng chia nhóm bằng một nét gāy;
 *   2. header có ô hành động 44 px luôn được giữ, nên ba màn cùng chiều cao bar;
 *   3. tờ sự kiện trong Lịch (data-act="event") để có đường Back thứ hai:
 *      sự kiện → đúng ngày + đúng dòng vừa rời.
 *
 * One grammar for the three screens:
 *   eyebrow + serif title in a paper header, a ruled index on the left, a
 *   reading sheet on the right, one clay accent reserved for now / unread /
 *   selected. The year is frozen at 2026-11-27, 21:07 Saigon so the prototype
 *   is repeatable; every event, price, area and greeting is real (see notes.md).
 *
 * Contract: window.bbScreen = { steps: 4, render, reset }.
 * 390 pushes a detail over the list. 834 and up keep the list and swap the
 * sheet, which is the whole point of the cluster on large frames.
 */
(() => {
  'use strict';

  const KEY = 'bb:me:state';
  const TODAY = '2026-11-28';
  const NOW_TEXT = 'Bây giờ 10:00 · T7 28.11';

  /* ── real data (nhanh F test data v2.3, đối chiếu production 2026-11-27) ── */
  const EV = {
    bunchay: {
      id: 'bunchay', title: 'Bữa Chay Sân Gạch', type: 'supper', cat: 'Supper club',
      day: '2026-11-28', time: '18:30', area: 'Quận 10',
      price: '380.000₫', seats: 10,
      photo: 'photos/DSCF6107.jpg', host: 'Nhà Chung',
      note: 'Không món giả thịt. Đậu hũ tự làm, rau chợ sáng.',
      greeting: 'Chào bạn! Bữa này thuần chay. Có câu hỏi gì cứ nhắn mình.',
      url: 'https://www.banbe.app/event/bunchay',
    },
    phimcu: {
      id: 'phimcu', title: 'Phim Cũ, Ảnh Mới', type: 'gallery', cat: 'Phòng tranh',
      day: '2026-12-02', time: '17:00', area: 'Quận 5',
      price: '90.000₫', seats: 30,
      photo: 'photos/DSCF2023.jpg', host: 'Nhà Chung',
      note: 'Hai mươi cuộn phim tráng sau ba mươi năm, treo cạnh ảnh chụp lại.',
      greeting: 'Chào bạn! Kha có mặt cả buổi để kể chuyện từng cuộn phim.',
      url: 'https://www.banbe.app/event/phimcu',
    },
    chophien: {
      id: 'chophien', title: 'Chợ Phiên Sân Thượng', type: 'popup', cat: 'Pop-up',
      day: '2026-11-28', time: '16:00', area: 'Quận 1',
      price: 'Miễn phí', seats: 120,
      photo: 'photos/DSCF7597.jpg', host: 'Nhà Chung',
      note: 'Bốn quầy thủ công. Vào cửa tự do, ghé lúc nào cũng được.',
      greeting: 'Chào bạn! Ghé lúc nào cũng được trong buổi chiều.',
      url: 'https://www.banbe.app/event/chophien',
    },
    maydo: {
      id: 'maydo', title: 'Một Buổi May Đo', type: 'fashion', cat: 'Thời trang',
      day: '2026-12-03', time: '15:00', area: 'Bình Thạnh',
      price: '650.000₫', seats: 6,
      photo: 'photos/DSCF4254.jpg', host: 'Nhà Chung',
      note: 'Thợ chính đo từng số, chọn vải, may xong trong hai tuần.',
      greeting: 'Chào bạn! Mặc một chiếc áo bạn thích nhất để thợ tham khảo dáng nhé.',
      url: 'https://www.banbe.app/event/maydo',
    },
  };
  const EVENTS = Object.values(EV);
  const BASE_SAVED = ['bunchay', 'phimcu'];

  /* The app's own category glyphs (src/components/home/HomeDiscoveryParts.jsx),
     the same six drawings onboarding and the discover screens use. */
  const TYPE_ICON_PATHS = {
    all: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
    supper: ['M7 3v7a2 2 0 0 0 4 0V3', 'M9 10v11', 'M16 3c-1.7 1.2-2.5 3.3-2.5 6.2V13H17V3', 'M17 13v8'],
    music: ['M9 18V5.5l11-2v12', 'M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18z', 'M20 15.5a2.5 2.5 0 1 1-2.5-2.5 2.5 2.5 0 0 1 2.5 2.5z'],
    gallery: ['M4 5h16v14H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5L20 17.5', 'M15.5 9.5h.01'],
    fashion: ['M12 6.5a1.8 1.8 0 1 1 1.8-1.8c0 1.2-1.8 1.6-1.8 3', 'M12 7.7 3.6 14.2c-.8.6-.4 1.8.6 1.8h15.6c1 0 1.4-1.2.6-1.8L12 7.7'],
    popup: ['M3 10l2-5h14l2 5', 'M3 10c0 1.4 1.3 2.5 3 2.5S9 11.4 9 10c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5', 'M5 12.5V20h14v-7.5', 'M10 20v-4.5h4V20'],
  };
  const catGlyph = (key, size = 11) => {
    const paths = TYPE_ICON_PATHS[key] || TYPE_ICON_PATHS.all;
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
  };

  const THREADS = [
    {
      id: 'bunchay', ev: 'bunchay', unread: false,
      at: 'Hôm qua',
      last: 'Không có sữa trong thực đơn. Chè tráng miệng nấu bằng nước cốt dừa.',
    },
    {
      id: 'maydo', ev: 'maydo', unread: true,
      at: '09:41',
      last: 'Được nhé. Bạn mang theo một chiếc áo đang mặc vừa để thợ lấy dáng.',
    },
  ];

  /* Host greeting lines are the real events.chat_greeting values. The two
     guest lines and the two host replies are marked as sample copy in the
     thread itself and in notes.md. */
  const MSGS = {
    bunchay: [
      { who: 'host', day: 'Hôm qua', at: '20:14', text: EV.bunchay.greeting },
      { who: 'me', day: 'Hôm qua', at: '20:31', text: 'Mình không ăn được sữa nhưng ăn trứng được. Bữa này có món nào dùng sữa không?' },
      { who: 'host', day: 'Hôm qua', at: '20:38', text: 'Không có sữa trong thực đơn. Chè tráng miệng nấu bằng nước cốt dừa.' },
    ],
    maydo: [
      { who: 'host', day: 'Hôm qua', at: '18:02', text: EV.maydo.greeting },
      { who: 'me', day: 'Hôm qua', at: '18:20', text: 'Mình cao 1m72, áo thường mặc size M. Buổi này đo luôn được không?' },
      { who: 'host', day: 'Hôm nay', at: '09:41', text: 'Được nhé. Bạn mang theo một chiếc áo đang mặc vừa để thợ lấy dáng.' },
    ],
  };

  const PREFS = [
    { key: 'push', label: 'Thông báo đẩy', sub: 'Tin nhắn mới và nhắc trước giờ bắt đầu', on: false },
    { key: 'digest', label: 'Email thứ Năm hằng tuần', sub: 'Ba buổi gần bạn nhất, mặc định tắt', on: false },
    { key: 'reminder', label: 'Nhắc trước 24 giờ', sub: 'Một lần cho mỗi vé đã xác nhận', on: true },
    { key: 'hosting', label: 'Chế độ tổ chức', sub: 'Bật để tạo và quản lý sự kiện', on: false },
  ];

  const DEFAULT_STATE = {
    view: 'page',
    day: '2026-11-28',
    mode: 'mine',
    thread: 'bunchay',
    inboxSelected: false,
    eventId: null,
    tab: 'messages',
    filter: 'all',
    accountDetail: false,
    saved: BASE_SAVED.slice(),
    prefs: { push: false, digest: false, reminder: true, hosting: false },
    read: {},
    sent: {},
  };

  const SCREEN_LABEL = { schedule: 'Lịch', inbox: 'Hộp thư', account: 'Tài khoản' };

  /* ── state, storage ──────────────────────────────────────────────── */
  function load() {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (!raw) return structuredCloneSafe(DEFAULT_STATE);
      const saved = JSON.parse(raw);
      return {
        ...structuredCloneSafe(DEFAULT_STATE),
        ...saved,
        prefs: { ...DEFAULT_STATE.prefs, ...(saved.prefs || {}) },
        read: { ...(saved.read || {}) },
        sent: { ...(saved.sent || {}) },
        eventId: EV[saved.eventId] ? saved.eventId : null,
        saved: Array.isArray(saved.saved) ? saved.saved.filter((id) => EV[id]) : BASE_SAVED.slice(),
      };
    } catch {
      return structuredCloneSafe(DEFAULT_STATE);
    }
  }
  function structuredCloneSafe(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function persist() {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  }

  let state = load();
  let screen = 'schedule';
  let trail = [];
  let lastStep = 1;
  let flashText = '';
  let pendingFocus = null;
  let savedListScroll = 0;
  const root = document.getElementById('bb-screen');

  /* ── dates, text ─────────────────────────────────────────────────── */
  const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const WDFULL = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const MONTHS = ['tháng 1', 'tháng 2', 'tháng 3', 'tháng 4', 'tháng 5', 'tháng 6', 'tháng 7', 'tháng 8', 'tháng 9', 'tháng 10', 'tháng 11', 'tháng 12'];
  const esc = (value) => String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');

  function parts(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return { y, m, d };
  }
  function dow(iso) {
    const { y, m, d } = parts(iso);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  }
  function addDays(iso, n) {
    const { y, m, d } = parts(iso);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  }
  function mondayOf(iso) {
    return addDays(iso, -((dow(iso) + 6) % 7));
  }
  function shortDate(iso) {
    const { m, d } = parts(iso);
    return `${WD[dow(iso)]} ${pad2(d)}.${pad2(m)}`;
  }
  function longDate(iso) {
    const { m, d } = parts(iso);
    return `${WDFULL[dow(iso)]}, ${d} ${MONTHS[m - 1]}`;
  }
  function monthLabel(iso) {
    const { y, m } = parts(iso);
    return `Tháng ${m} · ${y}`;
  }
  function weekRange(iso) {
    const start = mondayOf(iso);
    const end = addDays(start, 6);
    const a = parts(start);
    const b = parts(end);
    /* Short and numeric on purpose: the index column is 280 px at 834 and the
       month label plus two arrows has to stay on one line there. */
    return a.m === b.m ? `${a.d} – ${b.d}.${pad2(b.m)}` : `${a.d}.${pad2(a.m)} – ${b.d}.${pad2(b.m)}`;
  }
  function weekDays(iso) {
    const start = mondayOf(iso);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }

  const savedIds = () => state.saved.filter((id) => EV[id]);
  const savedEvents = () => savedIds().map((id) => EV[id]).sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`));
  const isSaved = (id) => state.saved.includes(id);
  const unreadCount = () => THREADS.filter((t) => t.unread && !state.read[t.id]).length;
  const isUnread = (t) => !!t.unread && !state.read[t.id];

  function eventsOn(iso) {
    return EVENTS.filter((e) => e.day === iso).sort((a, b) => a.time.localeCompare(b.time));
  }
  function savedOn(iso) {
    return savedEvents().filter((e) => e.day === iso);
  }
  function nextSavedDay(from) {
    for (let i = 1; i <= 60; i += 1) {
      const iso = addDays(from, i);
      if (savedOn(iso).length) return iso;
    }
    return null;
  }
  function nextDiscoverDay(from) {
    for (let i = 1; i <= 60; i += 1) {
      const iso = addDays(from, i);
      if (eventsOn(iso).length) return iso;
    }
    return null;
  }

  /* ── icons ───────────────────────────────────────────────────────── */
  const svg = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const ICON = {
    schedule: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M3.5 9.7h17M8 3v4M16 3v4"/>'),
    inbox: svg('<path d="M3.5 6.5h17v11h-17z"/><path d="M3.5 7.5 12 13l8.5-5.5"/>'),
    account: svg('<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>'),
    discover: svg('<circle cx="12" cy="12" r="8.5"/><path d="M15.4 8.6l-2 4.8-4.8 2 2-4.8z"/>'),
    host: svg('<path d="M4 19.5V7l7-3 7 3v12.5"/><path d="M9.5 19.5v-5h5v5"/>'),
  };

  /* ── shared chrome (the shell) ──────────────────────────────────────
     Both navigations are built from one list, so the rail and the dock can
     never disagree about which three screens exist or in what order. */
  const SHELL_ITEMS = [
    { key: 'schedule', step: 1, label: 'Lịch' },
    { key: 'inbox', step: 2, label: 'Hộp thư', dot: true },
    { key: 'account', step: 4, label: 'Tài khoản' },
  ];
  const SHELL_OUTS = [
    { key: 'discover', label: 'Khám phá', href: '../discover/index.html', app: 'https://www.banbe.app/' },
    { key: 'host', label: 'Host', href: '../host/index.html', app: 'https://www.banbe.app/projects' },
  ];

  function dock() {
    return `<nav class="me-dock sh-dock" aria-label="Điều hướng chính">
      <div class="sh-dock-group" role="group" aria-label="Của tôi">
        ${SHELL_ITEMS.map((item) => `
          <button type="button" class="me-dock-item" data-act="nav" data-step="${item.step}"
            ${screen === item.key ? 'aria-current="page"' : ''}>
            ${ICON[item.key]}<span>${item.label}${item.dot && unreadCount() > 0 ? ' ·' : ''}</span>
          </button>`).join('')}
      </div>
      <span class="sh-dock-rule" aria-hidden="true"></span>
      <div class="sh-dock-outs" role="group" aria-label="Cụm khác">
        ${SHELL_OUTS.map((out) => `
          <a class="me-dock-item" href="${out.href}" data-app="${out.app}" data-cluster="${out.key}">
            ${ICON[out.key]}<span>${out.label} <span class="me-out">↗</span></span>
          </a>`).join('')}
      </div>
    </nav>`;
  }

  function rail() {
    return `<nav class="me-rail sh-rail" aria-label="Điều hướng chính">
      <span class="me-rail-mark" aria-hidden="true">b</span>
      <div class="sh-rail-group" role="group" aria-labelledby="sh-rail-me">
        <p class="me-kicker sh-rail-label" id="sh-rail-me">Của tôi</p>
        ${SHELL_ITEMS.map((item) => `
          <button type="button" class="me-rail-item" data-act="nav" data-step="${item.step}"
            ${screen === item.key ? 'aria-current="page"' : ''} aria-label="${item.label}" title="${item.label}">
            ${ICON[item.key]}<span>${item.label}</span>
          </button>`).join('')}
      </div>
      <div class="sh-rail-group sh-rail-outs" role="group" aria-labelledby="sh-rail-out">
        <p class="me-kicker sh-rail-label" id="sh-rail-out">Đi tiếp</p>
        ${SHELL_OUTS.map((out) => `
          <a class="me-rail-item" href="${out.href}" data-app="${out.app}" data-cluster="${out.key}"
            aria-label="${out.label}" title="${out.label}">
            ${ICON[out.key]}<span>${out.label} <span class="me-out">↗</span></span>
          </a>`).join('')}
      </div>
    </nav>`;
  }

  function backTarget() {
    /* Step 3 is the thread as its own screen. At 390 that is a push, so it gets
       a Back control; from 834 up the list never left, so the control is hidden. */
    if (lastStep === 3) return { kind: 'detail', step: 2, label: 'Hộp thư' };
    /* The event sheet lives inside Lịch: Back returns to the day it was opened
       from, and the bar names that day, not the screen. */
    if (screen === 'schedule' && state.eventId) {
      return { kind: 'detail', step: lastStep, label: shortDate(EV[state.eventId].day) };
    }
    if (state.view === 'detail') return { kind: 'detail', step: lastStep, label: SCREEN_LABEL[screen] };
    const top = trail[trail.length - 1];
    return top ? { kind: 'trail', step: top.step, label: top.label } : null;
  }

  function bar() {
    const back = backTarget();
    const titles = { schedule: 'Lịch', inbox: 'Hộp thư', account: 'Tài khoản' };
    const controls = {
      schedule: `<button type="button" class="me-pill" data-act="today" ${state.day === TODAY ? 'disabled' : ''}>Hôm nay</button>`,
      inbox: `<button type="button" class="me-pill" data-act="filter" data-filter="${state.filter === 'unread' ? 'all' : 'unread'}" aria-pressed="${state.filter === 'unread'}">${unreadCount()} chưa đọc</button>`,
      account: '',
    };
    return `<header class="me-bar sh-bar">
      <div class="me-bar-lead">
        ${back ? `<button type="button" class="me-back" data-act="back" data-back-kind="${back.kind}" aria-label="Quay lại ${esc(back.label)}">‹<span class="me-back-label">${esc(back.label)}</span></button>` : ''}
        <div>
          <p class="me-eyebrow">Của tôi</p>
          <h1 class="me-title">${titles[screen]}</h1>
        </div>
      </div>
      <div class="me-bar-end">${controls[screen]}</div>
    </header>`;
  }

  /* ── schedule ────────────────────────────────────────────────────── */
  function scheduleIndex() {
    const days = weekDays(state.day);
    const dotSource = state.mode === 'mine' ? savedEvents() : EVENTS;
    const dotsOn = new Set(dotSource.map((e) => e.day));
    const saved = savedEvents();
    return `<section class="me-index" aria-label="Tuần và sự kiện đã lưu">
      <div class="me-month">
        <p class="me-kicker">${monthLabel(state.day)}</p>
        <div class="me-monthnav">
          <button type="button" data-act="shiftweek" data-n="-7" aria-label="Tuần trước">‹</button>
          <span>${weekRange(state.day)}</span>
          <button type="button" data-act="shiftweek" data-n="7" aria-label="Tuần sau">›</button>
        </div>
      </div>

      <div class="me-week" role="group" aria-label="Chọn ngày">
        ${days.map((iso) => {
          const { d } = parts(iso);
          const on = iso === state.day;
          const has = dotsOn.has(iso);
          return `<button type="button" class="me-wd" data-act="day" data-day="${iso}"
            aria-pressed="${on}" ${iso === TODAY ? 'data-today="1"' : ''}
            aria-label="${longDate(iso)}${has ? ', có sự kiện' : ''}">
            <span class="me-wd-l">${WD[dow(iso)]}</span>
            <span class="me-wd-d">${d}</span>
            <span class="me-wd-dot" ${has ? '' : 'hidden'}></span>
          </button>`;
        }).join('')}
      </div>
      <p class="me-tz">Giờ Sài Gòn (GMT+7)</p>

      <div class="me-sec-head">
        <h2>Đã lưu</h2>
        <span>${saved.length} sự kiện</span>
      </div>
      <div class="me-rows">
        ${saved.length ? saved.map((ev) => `
          <button type="button" class="me-row" data-act="saved" data-id="${ev.id}" data-day="${ev.day}"
            aria-pressed="${ev.day === state.day}" aria-label="Mở ngày ${esc(ev.title)}">
            <img class="me-thumb" src="${ev.photo}" alt="" width="42" height="42">
            <span class="me-row-text">
              <span class="me-row-title">${esc(ev.title)}</span>
              <span class="me-row-meta">${shortDate(ev.day)} · ${ev.time} · ${esc(ev.area)}</span>
            </span>
            <span class="me-row-end">${esc(ev.price)}<span class="me-stamp">đã lưu</span></span>
          </button>`).join('') : '<p class="me-empty-row">Chưa lưu sự kiện nào. Dấu ♡ trên trang sự kiện sẽ đưa buổi đó vào đây.</p>'}
      </div>
      <p class="me-note">Sự kiện bạn lưu (♡) hiện ở đây trên mọi thiết bị. Lưu không phải là vé.</p>
    </section>`;
  }

  function nowBar() {
    return `<div class="me-nowbar" aria-label="${NOW_TEXT}"><span>${NOW_TEXT}</span><span aria-hidden="true"></span></div>`;
  }

  function scheduleCard(ev, mode) {
    const saved = isSaved(ev.id);
    const discover = mode === 'discover';
    return `<div class="me-slot" data-saved="${saved && !discover ? '1' : '0'}">
      <span class="me-slot-time">${ev.time}</span>
      <span class="me-slot-rail" aria-hidden="true"><i></i></span>
      <article class="me-card ${discover ? 'me-card-disc' : ''}">
        <div class="me-card-head">
          <p class="me-kicker">${discover ? 'Gợi ý khám phá' : `<span class="me-kicker-type">${catGlyph(ev.type)}${esc(ev.cat)}</span>`}</p>
          ${saved && !discover ? '<span class="me-stamp">đã lưu</span>' : ''}
        </div>
        <h3 class="me-card-title">${esc(ev.title)}</h3>
        <p class="me-card-meta">${esc(ev.area)} · ${ev.seats} chỗ · ${esc(ev.price)} · ${shortDate(ev.day)}</p>
        <p class="me-card-note">${esc(ev.note)}</p>
        <div class="me-card-acts">
          <button type="button" class="me-link" data-act="event" data-id="${ev.id}" aria-expanded="${state.eventId === ev.id}">${state.eventId === ev.id ? 'Đang mở' : 'Chi tiết trong lịch'}</button>
          ${discover
            ? (saved
              ? `<button type="button" class="me-link" data-act="unsave" data-id="${ev.id}">Bỏ lưu</button>`
              : `<button type="button" class="me-link" data-act="save" data-id="${ev.id}">♡ Lưu vào lịch banbe</button>`)
            : `<button type="button" class="me-link" data-act="cal" data-id="${ev.id}">Thêm vào lịch (.ics)</button>`}
          <a class="me-link" href="../event/index.html" data-app="${ev.url}">Trang sự kiện ↗</a>
        </div>
      </article>
    </div>`;
  }

  function scheduleAside() {
    const saved = savedEvents();
    return `<aside class="me-aside" aria-label="Tóm tắt tuần">
      <p class="me-kicker">Tuần này</p>
      <p class="me-aside-num">${saved.length}<span>sự kiện đã lưu</span></p>
      <ul class="me-aside-list">
        ${saved.map((ev) => `<li><span>${shortDate(ev.day)}</span><b>${esc(ev.title)}</b></li>`).join('')}
        <li><span>Vé sắp tới</span><b>0</b></li>
      </ul>
      <p class="me-note">Lưu là một danh sách, không phải đặt chỗ. Chưa có vé nào trong tài khoản này.</p>
      <hr class="me-aside-rule">
      <a class="me-link" href="../discover/index.html" data-app="https://www.banbe.app/">Tìm thêm buổi khác ↗</a>
      <p class="me-note">Giờ và giá lấy từ production ngày 27.11.2026. Giá là VND, price_vnd là đơn vị nhỏ.</p>
    </aside>`;
  }

  function schedulePane() {
    const items = state.mode === 'mine' ? savedOn(state.day) : eventsOn(state.day);
    const next = state.mode === 'mine' ? nextSavedDay(state.day) : nextDiscoverDay(state.day);
    const empty = items.length === 0;
    return `<section class="me-pane" aria-label="Ngày đang xem">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">${state.day === TODAY ? 'Hôm nay' : 'Đang xem'}</p>
            <h2 class="me-pane-title">${longDate(state.day)}</h2>
            <p class="me-pane-sub">${empty
              ? (state.mode === 'mine' ? 'Chưa có kế hoạch nào trong ngày này.' : 'Không có sự kiện công khai nào trong ngày này.')
              : `${items.length} buổi · bắt đầu ${items[0].time} · ${esc(items[0].area)}`}</p>
            <div class="me-seg" role="tablist" aria-label="Lịch của tôi hoặc Khám phá">
              <button type="button" class="me-seg-btn" role="tab" data-act="mode" data-mode="mine" aria-selected="${state.mode === 'mine'}">Lịch của tôi</button>
              <button type="button" class="me-seg-btn" role="tab" data-act="mode" data-mode="discover" aria-selected="${state.mode === 'discover'}">Khám phá</button>
            </div>
          </div>

          ${nowBar()}

          ${state.eventId ? eventSheet(EV[state.eventId]) : ''}

          ${empty ? `<div class="me-empty">
            <h3>${state.mode === 'mine' ? 'Ngày này còn trống' : 'Hôm nay chưa có buổi nào'}</h3>
            <p>${state.mode === 'mine'
              ? 'Không có sự kiện đã lưu nào trong ngày này. Ngày có chấm là ngày có sự kiện đã lưu.'
              : 'Không có sự kiện công khai nào ngày này. Ngày có chấm là ngày có sự kiện.'}</p>
            ${next ? `<button type="button" class="me-link" data-act="day" data-day="${next}">Tới ${shortDate(next)} →</button>` : ''}
          </div>` : `<div class="me-agenda">${items.map((ev) => scheduleCard(ev, state.mode)).join('')}</div>`}

          <p class="me-note">${state.mode === 'mine'
            ? 'Sự kiện đã lưu hiện trên lịch ở mọi thiết bị. Thêm vào lịch chỉ tạo file .ics trên máy bạn.'
            : 'Gợi ý khám phá là sự kiện công khai, không phải vé. Nét đứt để không lẫn với kế hoạch đã lưu.'}</p>
          <p class="me-foot">Của tôi · Lịch · dữ liệu 27.11.2026 · giá VND</p>
        </div>
        ${scheduleAside()}
      </div>
    </section>`;
  }

  /* The event sheet is the second Back path: opened from a card in Lịch, it
     closes back onto the same day and the same button. It never leaves the
     cluster, so the list stays one tap behind it. */
  function eventSheet(ev) {
    const saved = isSaved(ev.id);
    return `<article class="sh-event" tabindex="-1" aria-label="Chi tiết ${esc(ev.title)} trong lịch">
      <div class="sh-event-head">
        <img class="sh-event-photo" src="${ev.photo}" alt="" width="84" height="84">
        <div>
          <p class="me-kicker"><span class="me-kicker-type">${catGlyph(ev.type)}${esc(ev.cat)}</span> · ${saved ? 'đã lưu' : 'gợi ý khám phá'}</p>
          <h3 class="sh-event-title">${esc(ev.title)}</h3>
          <p class="sh-event-meta">${longDate(ev.day)} · ${ev.time} · ${esc(ev.area)}</p>
        </div>
      </div>
      <dl class="sh-event-facts">
        <div><dt>Giá</dt><dd>${esc(ev.price)}</dd></div>
        <div><dt>Chỗ</dt><dd>${ev.seats}</dd></div>
        <div><dt>Giờ</dt><dd>${ev.time} GMT+7</dd></div>
        <div><dt>Host</dt><dd>${esc(ev.host)}</dd></div>
      </dl>
      <p class="sh-event-note">${esc(ev.note)}</p>
      <div class="sh-event-acts">
        ${saved
          ? `<button type="button" class="me-link" data-act="unsave" data-id="${ev.id}">Bỏ lưu</button>`
          : `<button type="button" class="me-link" data-act="save" data-id="${ev.id}">♡ Lưu vào lịch banbe</button>`}
        <button type="button" class="me-link" data-act="cal" data-id="${ev.id}">Thêm vào lịch (.ics)</button>
        <a class="me-link" href="../event/index.html" data-app="${ev.url}">Trang sự kiện ↗</a>
      </div>
      <p class="me-note">Tờ này nằm trong Lịch. Đóng bằng Back để về đúng ngày và đúng dòng vừa rời. Giữ chỗ vẫn ở trang sự kiện.</p>
    </article>`;
  }

  /* ── inbox ───────────────────────────────────────────────────────── */
  function threadSnippet(th) {
    const sent = state.sent[th.id] || [];
    return sent.length ? sent[sent.length - 1].text : th.last;
  }

  function inboxIndex() {
    if (state.tab === 'notifications') {
      return `<section class="me-index" aria-label="Thông báo">
        <div class="me-month"><p class="me-kicker">Hoạt động</p></div>
        <p class="me-empty-row">Chưa có thông báo nào. Bản dựng không có vé, thanh toán hay hoàn tiền nào để thông báo.</p>
      </section>`;
    }
    const rows = THREADS.filter((th) => state.filter !== 'unread' || isUnread(th));
          return `<section class="me-index" aria-label="Cuộc trò chuyện">
      <div class="me-month"><p class="me-kicker">Hoạt động</p></div>
      <div class="me-seg" role="tablist" aria-label="Tin nhắn hoặc Thông báo">
        <button type="button" class="me-seg-btn" role="tab" data-act="tab" data-tab="messages" aria-selected="${state.tab === 'messages'}">Tin nhắn${unreadCount() ? ` · ${unreadCount()}` : ''}</button>
        <button type="button" class="me-seg-btn" role="tab" data-act="tab" data-tab="notifications" aria-selected="${state.tab === 'notifications'}">Thông báo</button>
      </div>
      <div class="me-chips" role="group" aria-label="Lọc cuộc trò chuyện">
        <button type="button" class="me-chip" data-act="filter" data-filter="all" aria-pressed="${state.filter === 'all'}">Tất cả</button>
        <button type="button" class="me-chip" data-act="filter" data-filter="unread" aria-pressed="${state.filter === 'unread'}">Chưa đọc</button>
      </div>
      <div class="me-rows">
        ${rows.length ? rows.map((th) => {
          const ev = EV[th.ev];
          const unread = isUnread(th);
          const active = state.thread === th.id;
          return `<button type="button" class="me-row" data-act="thread" data-id="${th.id}"
            data-unread="${unread ? '1' : '0'}" aria-pressed="${active}" aria-label="Mở cuộc trò chuyện ${esc(ev.title)}">
            <img class="me-thumb" src="${ev.photo}" alt="" width="42" height="42">
            <span class="me-row-text">
              <span class="me-row-title">${unread ? '<span class="me-dot" aria-label="Chưa đọc"></span>' : ''}${esc(ev.title)}</span>
              <span class="me-row-meta">${esc(ev.host)} · ${shortDate(ev.day)}</span>
              <span class="me-row-snippet">${esc(threadSnippet(th))}</span>
            </span>
            <span class="me-row-end">${th.at}</span>
          </button>`;
        }).join('') : '<p class="me-empty-row">Không có cuộc trò chuyện chưa đọc.</p>'}
      </div>
      <p class="me-note">Cuộc trò chuyện chỉ có khi bạn nhắn host hoặc host nhắn bạn. Không có badge tự sinh.</p>
    </section>`;
  }

  function messageBlock(msg) {
    return `<div class="me-msg" data-mine="${msg.who === 'me' ? '1' : '0'}">
      <div class="me-msg-meta"><b>${msg.who === 'me' ? 'Bạn' : esc(EV[state.thread].host)}</b><span>${msg.at}</span></div>
      <p class="me-msg-text">${esc(msg.text)}</p>
    </div>`;
  }

  function threadBody(th) {
    const ev = EV[th.ev];
    const msgs = MSGS[th.ev].concat(state.sent[th.id] || []);
    let lastDay = '';
    return msgs.map((msg) => {
      const head = msg.day !== lastDay ? `<div class="me-dayrule">${msg.day}</div>` : '';
      lastDay = msg.day;
      return head + messageBlock(msg);
    }).join('');
  }

  function threadAside(ev) {
    return `<aside class="me-aside" aria-label="Sự kiện của cuộc trò chuyện">
      <p class="me-kicker">Sự kiện</p>
      <p class="me-aside-num">${esc(ev.price)}<span>mỗi vé</span></p>
      <ul class="me-aside-list">
        <li><span>Ngày</span><b>${shortDate(ev.day)}</b></li>
        <li><span>Giờ</span><b>${ev.time}</b></li>
        <li><span>Khu vực</span><b>${esc(ev.area)}</b></li>
        <li><span>Chỗ</span><b>${ev.seats}</b></li>
        <li><span>Đã lưu</span><b>${isSaved(ev.id) ? 'Có' : 'Không'}</b></li>
        <li><span>Vé</span><b>Chưa có</b></li>
      </ul>
      <a class="me-link" href="../event/index.html" data-app="${ev.url}">Mở trang sự kiện ↗</a>
      <p class="me-note">Đây là cuộc trò chuyện, không phải đặt chỗ. Giữ chỗ nằm ở trang sự kiện.</p>
    </aside>`;
  }

  /* Master–detail with nothing chosen yet: the list is on screen, the sheet is
     honest about it. This is what makes b2 and b3 two different states at 834
     and up, instead of the same pixels twice. */
  function inboxEmptyPane() {
    const unread = THREADS.filter(isUnread);
    return `<section class="me-pane" aria-label="Chưa chọn cuộc trò chuyện">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Hộp thư</p>
            <h2 class="me-pane-title">Chọn một<br>lá thư</h2>
            <p class="me-pane-sub">Danh sách bên trái ở nguyên khi bạn mở một cuộc trò chuyện. ${THREADS.length} cuộc trò chuyện, ${unreadCount()} chưa đọc.</p>
          </div>
          <div class="me-empty">
            <h3>Chưa chọn cuộc trò chuyện nào</h3>
            <p>Bấm một dòng ở mục lục, hoặc dùng bàn phím: ↑ ↓ để chọn, Enter để mở, Esc để quay lại.</p>
            ${unread.length ? `<button type="button" class="me-link" data-act="thread" data-id="${unread[0].id}">Mở cuộc trò chuyện chưa đọc →</button>` : ''}
          </div>
          <p class="me-foot">Của tôi · Hộp thư · không badge tự sinh</p>
        </div>
        <aside class="me-aside" aria-label="Trong hộp thư">
          <p class="me-kicker">Trong hộp thư</p>
          <p class="me-aside-num">${THREADS.length}<span>cuộc trò chuyện</span></p>
          <ul class="me-aside-list">
            ${THREADS.map((t) => `<li><span>${isUnread(t) ? '● ' : ''}${esc(EV[t.ev].host)}</span><b>${esc(EV[t.ev].title)}</b></li>`).join('')}
            <li><span>Chưa đọc</span><b>${unreadCount()}</b></li>
          </ul>
          <p class="me-note">Chưa đọc là chấm trên dòng, không phải badge số. Con số đếm từ chính danh sách bên trái.</p>
        </aside>
      </div>
    </section>`;
  }

  function inboxPane() {
    if (state.tab === 'notifications') {
      return `<section class="me-pane" aria-label="Thông báo">
        <div class="me-pane-grid">
          <div class="me-pane-main">
            <div class="me-pane-head">
              <p class="me-kicker">Hộp thư · Thông báo</p>
              <h2 class="me-pane-title">Chưa có<br>thông báo</h2>
              <p class="me-pane-sub">Tài khoản này không có vé, thanh toán, hoàn tiền hay tranh chấp nào, nên chưa có gì để báo.</p>
            </div>
            <div class="me-empty">
              <h3>Khi có, thông báo sẽ ở đây</h3>
              <p>Vé được xác nhận, nhắc trước giờ bắt đầu, hoàn tiền đã gửi, và thay đổi từ host. Cùng một danh sách với app thật, không thêm loại mới.</p>
              <button type="button" class="me-link" data-act="tab" data-tab="messages">Về Tin nhắn →</button>
            </div>
          </div>
          <aside class="me-aside" aria-label="Vì sao trống">
            <p class="me-kicker">Vì sao trống</p>
            <p class="me-note" style="margin-top:8px">Chưa có đặt chỗ nào. Hai sự kiện đã lưu không tạo thông báo, vì lưu không phải là vé.</p>
            <hr class="me-aside-rule">
            <a class="me-link" href="../event/index.html" data-app="https://www.banbe.app/event/bunchay">Xem một sự kiện ↗</a>
          </aside>
        </div>
      </section>`;
    }
    if (!state.inboxSelected) return inboxEmptyPane();
    const th = THREADS.find((row) => row.id === state.thread) || THREADS[0];
    const ev = EV[th.ev];
    return `<section class="me-pane" aria-label="Cuộc trò chuyện">
      <div class="me-pane-grid">
        <div class="me-pane-main me-letter">
          <div class="me-pane-head">
            <p class="me-kicker">Cuộc trò chuyện</p>
            <h2 class="me-pane-title">${esc(ev.host)}</h2>
            <p class="me-pane-sub">Về ${esc(ev.title)} · ${shortDate(ev.day)} · ${ev.time}</p>
          </div>
          <a class="me-letter-head" href="../event/index.html" data-app="${ev.url}">
            <img src="${ev.photo}" alt="" width="48" height="48">
            <span><strong>${esc(ev.title)}</strong><small>${esc(ev.area)} · ${esc(ev.price)}</small></span>
            <span class="me-link">Mở sự kiện ↗</span>
          </a>
          <div class="me-letters">${threadBody(th)}</div>
          <p class="me-sample">Lời chào của host là câu thật trong app. Hai câu còn lại là tin minh hoạ. Người tham gia, sự kiện, giờ và giá là thật.</p>
          <form class="me-composer" data-compose="${th.id}">
            <label class="me-sr" for="me-composer-input">Viết cho ${esc(ev.host)}</label>
            <input id="me-composer-input" name="text" placeholder="Viết cho ${esc(ev.host)}…" autocomplete="off">
            <button type="submit">Gửi</button>
          </form>
        </div>
        ${threadAside(ev)}
      </div>
    </section>`;
  }

  /* ── account ─────────────────────────────────────────────────────── */
  function accountIndex() {
    const hosting = state.prefs.hosting;
    return `<section class="me-index" aria-label="Tài khoản">
      <div class="me-id">
        <span class="me-monogram" aria-hidden="true">T</span>
        <span>
          <span class="me-name">Trung</span>
          <span class="me-role">Người tham gia</span>
        </span>
      </div>

      <div class="me-tiles">
        <button type="button" class="me-tile" data-act="flash" data-msg="Chưa có vé nào. Hai sự kiện đã lưu không phải là đặt chỗ.">
          <b>0</b><span>Vé sắp tới</span>
        </button>
        <button type="button" class="me-tile" data-act="nav" data-step="1">
          <b>${savedIds().length}</b><span>Đã lưu</span>
        </button>
        <button type="button" class="me-tile" data-act="nav" data-step="2">
          <b>${THREADS.length}</b><span>Hội thoại</span>
        </button>
      </div>

      <p class="me-note me-zero-note">Chưa có vé nào: bộ dữ liệu của tài khoản này không có đặt chỗ, và lưu không phải là đặt chỗ. Ô “Vé sắp tới” để 0 vì thế, không phải badge giữ chỗ.</p>

      <div class="me-group">
        <h2>Hoạt động</h2>
        ${line({ label: 'Đang theo dõi', sub: 'Host và người tổ chức bạn theo', end: 'chưa tải', msg: 'Chưa có dữ liệu theo dõi trong bản dựng.' })}
        ${line({ label: 'Đội sự kiện', sub: 'Lời mời và thành viên', end: 'chưa tải', msg: 'Chưa có đội nào trong bản dựng.' })}
        ${line({ label: 'Năm của bạn trên banbe', sub: 'Số liệu cá nhân', end: 'chưa dựng', msg: 'Bản dựng chưa có số liệu năm.' })}
      </div>

      <div class="me-group">
        <h2>Ứng dụng</h2>
        ${line({ label: 'Hồ sơ và đăng nhập', sub: 'Tên, số điện thoại, mật khẩu', end: 'chưa dựng', msg: 'Bản dựng không có email hay số điện thoại thật để mở.' })}
        ${line({ label: 'Tùy chọn thông báo', sub: 'Đẩy, email thứ Năm, nhắc 24 giờ', end: hosting ? '4 bật' : '1 bật', act: 'prefs', active: state.accountDetail })}
        ${line({ label: 'Gợi ý Dành cho bạn', sub: 'Sở thích và mục tiêu', end: 'chưa dựng', msg: 'Bản dựng chưa có màn sở thích.' })}
        ${line({ label: 'Quyền riêng tư và bảo mật', sub: 'Face ID, người bị chặn, xoá tài khoản', end: 'chưa dựng', msg: 'Bản dựng chưa có màn bảo mật.' })}
      </div>

      <div class="me-group">
        <h2>Tổ chức</h2>
        <button type="button" class="me-line" data-act="pref" data-key="hosting" role="switch" aria-checked="${hosting}">
          <span class="me-line-text">
            <span class="me-line-label">Chế độ tổ chức</span>
            <span class="me-line-sub">${hosting ? 'Đang bật. Bốn mục của host hiện bên dưới.' : 'Bật để tạo và quản lý sự kiện'}</span>
          </span>
          <span class="me-switch" aria-hidden="true"><i></i></span>
        </button>
        ${hosting ? `
          ${line({ label: 'Sự kiện', sub: 'Nháp, chờ duyệt, đã đăng', end: 'chưa có', msg: 'Chưa có sự kiện nào do tài khoản này tổ chức.' })}
          ${line({ label: 'Nhận tiền', sub: 'Xác nhận, hoàn tiền, chứng từ', end: 'chưa có', msg: 'Chưa có khoản nào cần xác nhận.' })}
          ${line({ label: 'Đội ngũ', sub: 'Lời mời, thành viên', end: 'chưa có', msg: 'Chưa có đội nào.' })}
          ${line({ label: 'Báo cáo', sub: 'Số liệu tổ chức', end: 'chưa có', msg: 'Chưa có số liệu tổ chức.' })}` : ''}
      </div>

      <div class="me-group">
        <h2>Hỗ trợ</h2>
        ${line({ label: 'Hướng dẫn', sub: 'Cách đặt chỗ, huỷ, hoàn tiền', end: 'app thật', msg: 'Hướng dẫn chỉ có trong app thật.' })}
        ${line({ label: 'Hỏi và Đáp', sub: 'Câu hỏi thường gặp', end: 'app thật', msg: 'Hỏi và Đáp chỉ có trong app thật.' })}
        ${line({ label: 'Điều khoản và chính sách', sub: 'Bản hiện hành', end: 'app thật', msg: 'Điều khoản chỉ có trong app thật.' })}
      </div>
      <p class="me-note">Tài khoản trong bản dựng là fixture “Trung, người tham gia” của bộ golden. Không hiện email, số điện thoại hay ảnh đại diện vì repo không có dữ liệu đó.</p>
    </section>`;
  }

  function line({ label, sub, end, act, msg, active }) {
    if (act === 'prefs') {
      return `<button type="button" class="me-line" data-act="prefs" aria-current="${active ? 'true' : 'false'}">
        <span class="me-line-text"><span class="me-line-label">${label}</span><span class="me-line-sub">${sub}</span></span>
        <span class="me-line-end">${end || ''} ›</span>
      </button>`;
    }
    return `<button type="button" class="me-line" data-act="flash" data-msg="${esc(msg || '')}">
      <span class="me-line-text"><span class="me-line-label">${label}</span><span class="me-line-sub">${sub}</span></span>
      <span class="me-line-end">${end || ''}</span>
    </button>`;
  }

  function accountPane() {
    if (state.accountDetail) return prefsPane();
    return `<section class="me-pane" aria-label="Tài khoản">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Tài khoản</p>
            <h2 class="me-pane-title">Trung</h2>
            <p class="me-pane-sub">Người tham gia · 1 tài khoản · dữ liệu 27.11.2026</p>
          </div>
          <div class="me-counts">
            <div><b>${savedIds().length}</b><span>Đã lưu</span></div>
            <div><b>${THREADS.length}</b><span>Hội thoại</span></div>
            <div><b>0</b><span>Vé sắp tới</span></div>
          </div>

          <h3 class="me-h3">Đang chờ bạn</h3>
          <p class="me-quiet">Không có việc nào. Không có vé, khoản thanh toán, hoàn tiền hay tranh chấp nào đang mở. Mục này chỉ hiện việc thật, không giữ chỗ bằng badge.</p>

          <h3 class="me-h3">Tiếp theo</h3>
          <div class="me-rows">
            <button type="button" class="me-row" data-act="nav" data-step="1">
              <span class="me-thumb" aria-hidden="true" style="display:grid;place-items:center">${ICON.schedule}</span>
              <span class="me-row-text"><span class="me-row-title">Mở Lịch</span><span class="me-row-meta">2 sự kiện đã lưu, ngày gần nhất ${shortDate(savedEvents()[0] ? savedEvents()[0].day : TODAY)}</span></span>
              <span class="me-row-end">›</span>
            </button>
            <button type="button" class="me-row" data-act="nav" data-step="2">
              <span class="me-thumb" aria-hidden="true" style="display:grid;place-items:center">${ICON.inbox}</span>
              <span class="me-row-text"><span class="me-row-title">Mở Hộp thư</span><span class="me-row-meta">${unreadCount()} chưa đọc · ${THREADS.length} cuộc trò chuyện</span></span>
              <span class="me-row-end">›</span>
            </button>
            <a class="me-row" href="../event/index.html" data-app="https://www.banbe.app/event/bunchay" style="text-decoration:none">
              <span class="me-thumb" aria-hidden="true" style="display:grid;place-items:center">${ICON.discover}</span>
              <span class="me-row-text"><span class="me-row-title">Mở sự kiện đã lưu</span><span class="me-row-meta">Bữa Chay Sân Gạch · ${shortDate('2026-11-28')}</span></span>
              <span class="me-row-end">↗</span>
            </a>
          </div>

          <p class="me-note">Phần thưởng không hiện vì công tắc Phần thưởng đang tắt trên production. Đó là lý do ô thứ tư của dãy ô là Trợ giúp, không phải một badge mới.</p>
          <p class="me-foot">Của tôi · Tài khoản · một tài khoản thật, không badge tự sinh</p>
        </div>
        ${accountAside()}
      </div>
    </section>`;
  }

  function accountAside() {
    return `<aside class="me-aside" aria-label="Tóm tắt">
      <p class="me-kicker">Có thật trong bản dựng</p>
      <ul class="me-aside-list">
        <li><span>Đã lưu</span><b>${savedIds().length} sự kiện</b></li>
        <li><span>Hội thoại</span><b>${THREADS.length}</b></li>
        <li><span>Vé</span><b>0</b></li>
        <li><span>Thông báo</span><b>0</b></li>
      </ul>
      <p class="me-note">Không có số nào được thêm cho đẹp. Trống thì ghi trống.</p>
      <hr class="me-aside-rule">
      <p class="me-kicker">Lối sang cụm khác</p>
      <a class="me-link" href="../discover/index.html" data-app="https://www.banbe.app/">Khám phá sự kiện ↗</a><br>
      <a class="me-link" href="../host/index.html" data-app="https://www.banbe.app/projects">Khu vực host ↗</a>
    </aside>`;
  }

  function prefsPane() {
    return `<section class="me-pane" aria-label="Tùy chọn thông báo">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Tài khoản · Cài đặt</p>
            <h2 class="me-pane-title">Thông báo</h2>
            <p class="me-pane-sub">Chỉ bốn công tắc app thật sự có. Không có loại thông báo nào được thêm cho bản dựng.</p>
          </div>
          <div class="me-prefs">
            ${PREFS.map((pref) => `
              <button type="button" class="me-pref" data-act="pref" data-key="${pref.key}" role="switch" aria-checked="${state.prefs[pref.key]}">
                <span class="me-pref-text">
                  <span class="me-pref-label">${pref.label}</span>
                  <span class="me-pref-sub">${pref.sub}</span>
                </span>
                <span class="me-switch" aria-hidden="true"><i></i></span>
              </button>`).join('')}
          </div>
          <p class="me-note">Nhắc 24 giờ đang bật cho vé đã xác nhận. Email thứ Năm mặc định tắt, giống bản app thật. Đẩy cần quyền thông báo trên thiết bị.</p>
          <p class="me-note">Bản dựng không gửi thông báo, không ghi vào tài khoản. Công tắc chỉ đổi trong phiên này.</p>
          <p class="me-foot">Của tôi · Tài khoản · Thông báo · bốn công tắc có thật</p>
        </div>
        ${accountAside()}
      </div>
    </section>`;
  }

  /* ── paint ───────────────────────────────────────────────────────── */
  function captureScroll() {
    return {
      scroll: root.querySelector('.me-scroll')?.scrollTop || 0,
      index: root.querySelector('.me-index')?.scrollTop || 0,
      pane: root.querySelector('.me-pane')?.scrollTop || 0,
    };
  }
  function restoreScroll(snap) {
    const scroll = root.querySelector('.me-scroll');
    if (scroll) scroll.scrollTop = snap.scroll;
    const index = root.querySelector('.me-index');
    if (index) index.scrollTop = snap.index;
    const pane = root.querySelector('.me-pane');
    if (pane) pane.scrollTop = snap.pane;
  }

  function bodyHtml() {
    if (screen === 'schedule') return scheduleIndex() + schedulePane();
    if (screen === 'inbox') return inboxIndex() + inboxPane();
    return accountIndex() + accountPane();
  }

  function paint({ keepScroll = false } = {}) {
    const snap = keepScroll ? captureScroll() : null;
    const view = screen === 'schedule' && state.eventId ? 'event' : state.view;
    root.innerHTML = `<div class="me-shell sh-shell" data-screen="${screen}" data-view="${view}" data-step="${lastStep}">
      ${rail()}
      <div class="me-main">
        ${bar()}
        <div class="me-scroll"><div class="me-body">${bodyHtml()}</div></div>
        <p class="me-flash" role="status" aria-live="polite">${esc(flashText)}</p>
        ${dock()}
      </div>
    </div>`;
    if (snap) restoreScroll(snap);
    if (pendingFocus) {
      const target = root.querySelector(pendingFocus);
      pendingFocus = null;
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function render(step) {
    lastStep = Math.max(1, Math.min(4, Number(step) || 1));
    flashText = '';
    state.eventId = null;
    if (lastStep === 1) { screen = 'schedule'; state.view = 'page'; }
    if (lastStep === 2) {
      screen = 'inbox';
      if (state.view !== 'detail') state.view = 'index';
      state.inboxSelected = false;
    }
    if (lastStep === 3) { screen = 'inbox'; state.view = 'detail'; state.inboxSelected = true; }
    if (lastStep === 4) { screen = 'account'; state.view = state.accountDetail ? 'detail' : 'index'; }
    if (screen === 'inbox' && state.view === 'detail') state.read[state.thread] = true;
    persist();
    paint();
  }

  function go(step) {
    if (window.BBStage) window.BBStage.go(step);
    else render(step);
  }

  function navigate(step) {
    if (step === lastStep) { paint(); return; }
    trail.push({ step: lastStep, label: SCREEN_LABEL[screen] });
    go(step);
  }

  function back() {
    const target = backTarget();
    if (!target) return;
    if (target.kind === 'detail') {
      if (screen === 'schedule' && state.eventId) {
        const id = state.eventId;
        state.eventId = null;
        state.view = 'page';
        pendingFocus = `[data-act="event"][data-id="${id}"]`;
        persist();
        paint({ keepScroll: true });
        const scroll = root.querySelector('.me-scroll');
        if (scroll) scroll.scrollTop = savedListScroll;
        return;
      }
      if (lastStep === 3) {
        state.view = 'index';
        pendingFocus = '[data-act="thread"][data-id="' + state.thread + '"]';
        persist();
        go(2);
        return;
      }
      if (screen === 'account') state.accountDetail = false;
      state.view = 'index';
      pendingFocus = screen === 'inbox' ? '[data-act="thread"][data-id="' + state.thread + '"]' : '[data-act="prefs"]';
      persist();
      paint({ keepScroll: true });
      return;
    }
    if (trail.length) trail.pop();
    if (target.step === 2) {
      state.view = 'index';
      pendingFocus = '[data-act="thread"][data-id="' + state.thread + '"]';
    }
    go(target.step);
  }

  /* ── interactions ────────────────────────────────────────────────── */
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-act]');
    if (!el || !root.contains(el)) return;
    const act = el.dataset.act;
    if (act !== 'flash') flashText = '';

    if (act === 'nav') { navigate(Number(el.dataset.step)); return; }
    if (act === 'back') { back(); return; }
    if (act === 'day') {
      state.day = el.dataset.day;
      state.eventId = null;
      persist();
      paint();
      return;
    }
    if (act === 'saved') {
      state.day = el.dataset.day;
      state.eventId = null;
      persist();
      paint();
      return;
    }
    if (act === 'shiftweek') {
      state.day = addDays(state.day, Number(el.dataset.n));
      state.eventId = null;
      persist();
      paint();
      return;
    }
    if (act === 'today') { state.day = TODAY; state.eventId = null; persist(); paint(); return; }
    if (act === 'event') {
      const id = el.dataset.id;
      savedListScroll = root.querySelector('.me-scroll')?.scrollTop || 0;
      state.eventId = state.eventId === id ? null : id;
      state.day = EV[id].day;
      persist();
      paint({ keepScroll: true });
      if (root.querySelector('.me-index')?.offsetParent === null) {
        const scroll = root.querySelector('.me-scroll');
        if (scroll) scroll.scrollTop = 0;
      }
      const sheet = root.querySelector('.sh-event');
      if (sheet) sheet.focus({ preventScroll: true });
      return;
    }
    if (act === 'mode') { state.mode = el.dataset.mode; persist(); paint(); return; }
    if (act === 'tab') {
      state.tab = el.dataset.tab;
      persist();
      paint();
      return;
    }
    if (act === 'filter') { state.filter = el.dataset.filter; persist(); paint(); return; }
    if (act === 'thread') {
      state.thread = el.dataset.id;
      state.inboxSelected = true;
      state.read[el.dataset.id] = true;
      state.view = 'detail';
      persist();
      paint();
      root.querySelector('#me-composer-input')?.focus({ preventScroll: true });
      return;
    }
    if (act === 'prefs') {
      state.accountDetail = true;
      state.view = 'detail';
      persist();
      paint();
      return;
    }
    if (act === 'pref') {
      const key = el.dataset.key;
      state.prefs[key] = !state.prefs[key];
      flashText = state.prefs[key] ? 'Đã bật. Chỉ đổi trong phiên này, không ghi vào tài khoản.' : 'Đã tắt. Chỉ đổi trong phiên này.';
      persist();
      paint({ keepScroll: true });
      const again = root.querySelector(`[data-act="pref"][data-key="${key}"]`);
      again?.focus({ preventScroll: true });
      return;
    }
    if (act === 'save') {
      const id = el.dataset.id;
      if (!state.saved.includes(id)) state.saved.push(id);
      flashText = 'Đã thêm vào lịch banbe. Chỉ trong bản dựng này, không phải đặt chỗ.';
      persist();
      paint({ keepScroll: true });
      return;
    }
    if (act === 'unsave') {
      const id = el.dataset.id;
      state.saved = state.saved.filter((value) => value !== id);
      flashText = 'Đã bỏ lưu. Chỉ trong bản dựng này.';
      persist();
      paint({ keepScroll: true });
      return;
    }
    if (act === 'cal') {
      flashText = 'Bản xem trước. File .ics và Google Lịch chỉ mở trong app thật.';
      paint({ keepScroll: true });
      return;
    }
    if (act === 'flash') {
      flashText = el.dataset.msg || 'Chưa có trong bản dựng này.';
      paint({ keepScroll: true });
      el.focus?.({ preventScroll: true });
    }
  });

  root.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-compose]');
    if (!form) return;
    event.preventDefault();
    const input = form.querySelector('input[name="text"]');
    const text = (input?.value || '').trim();
    if (!text) return;
    const id = form.dataset.compose;
    state.sent[id] = (state.sent[id] || []).concat({ who: 'me', day: 'Hôm nay', at: '21:07', text });
    state.read[id] = true;
    flashText = 'Đã gửi trong bản dựng. Không gửi tin thật.';
    persist();
    paint({ keepScroll: true });
    root.querySelector('#me-composer-input')?.focus({ preventScroll: true });
  });

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const target = backTarget();
      if (target) { event.preventDefault(); back(); }
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const items = [...root.querySelectorAll('.me-index [data-act], .me-pane [data-act]')]
      .filter((node) => node.offsetParent !== null && !node.hasAttribute('disabled'));
    const at = items.indexOf(document.activeElement);
    if (at === -1) return;
    const next = items[at + (event.key === 'ArrowDown' ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    next.focus();
  });

  function reset() {
    state = structuredCloneSafe(DEFAULT_STATE);
    screen = 'schedule';
    trail = [];
    flashText = '';
    pendingFocus = null;
    savedListScroll = 0;
    persist();
  }

  window.bbScreen = {
    steps: 4,
    render,
    reset,
  };
})();
