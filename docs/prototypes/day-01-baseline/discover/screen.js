/* Cụm Khám phá · Ngày 1/8 · 2026-11-27
   One set of seven production events, three ways of looking at it:
   the feed (Home), the timetable (Browse by type) and the map.

   Data: the seven events were read from production on 2026-11-27 through the
   public REST endpoint (id, name, area, lat, lng, starts_at in UTC, end_time,
   price_vnd, cat_key, tz). Photos are the events' real covers, compressed.
   NOW is fixed at Sat 28.11.2026 12:00 Asia/Ho_Chi_Minh so the Tonight and
   Weekend windows have something true to show. Every displayed time is
   formatted with that venue zone, never with the viewer's clock.

   Layout is CSS (@container screen). This file owns the shared state, the
   three views and the map camera; it never changes src/, ios/ or migrations. */
(() => {
  const CLUSTER = 'discover';
  const STORE = `bb:${CLUSTER}:state`;
  const TZ = 'Asia/Ho_Chi_Minh';
  const TZ_OFFSET_MIN = 7 * 60; // Vietnam has no DST
  const DAY = 86400000;
  const NOW = Date.UTC(2026, 10, 28, 5, 0); // 12:00, Sat 28.11.2026 in Saigon
  const WEEK = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const WEEK_FULL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const NUM_WORD = { 1: 'Một', 2: 'Hai', 3: 'Ba', 4: 'Bốn', 5: 'Năm', 6: 'Sáu', 7: 'Bảy', 8: 'Tám', 9: 'Chín', 10: 'Mười' };
  const PAD = (n) => String(n).padStart(2, '0');

  const TYPES = {
    supper: { label: 'Supper club', ink: '#a2542f' },
    music: { label: 'Nhạc', ink: '#3f5a43' },
    gallery: { label: 'Phòng tranh', ink: '#8a6a1f' },
    fashion: { label: 'Thời trang', ink: '#6b4a63' },
    popup: { label: 'Pop-up', ink: '#2f5563' },
  };
  const TYPE_ORDER = ['supper', 'music', 'gallery', 'fashion', 'popup'];
  const INTERESTS = ['supper', 'music', 'gallery'];

  // id + starts_at (UTC) + coords are production values, read 2026-11-27.
  const EVENTS = [
    { id: 'chophien', name: 'Chợ Phiên Sân Thượng', type: 'popup', area: 'Quận 1', lat: 10.771408, lng: 106.698212, start: '2026-11-28T09:00:00Z', end: '', price: 0, photo: 'photos/DSCF7597.jpg' },
    { id: 'bunchay', name: 'Bữa Chay Sân Gạch', type: 'supper', area: 'Quận 10', lat: 10.773418, lng: 106.667932, start: '2026-11-28T11:30:00Z', end: '21:00', price: 380000, photo: 'photos/DSCF6107.jpg' },
    { id: 'saxsang', name: 'Sax Buổi Sáng', type: 'music', area: 'Thảo Điền', lat: 10.803116, lng: 106.735408, start: '2026-11-29T03:00:00Z', end: '12:00', price: 150000, photo: 'photos/DSCF4282.jpg' },
    { id: 'tranhtoi', name: 'Trăng Tối Acoustic', type: 'music', area: 'Quận 1', lat: 10.776884, lng: 106.700512, start: '2026-11-30T13:00:00Z', end: '22:30', price: 220000, photo: 'photos/DSCF4212.jpg' },
    { id: 'gomxanh', name: 'Gốm Xanh Biên Hoà', type: 'gallery', area: 'Quận 1', lat: 10.774188, lng: 106.693448, start: '2026-12-01T11:00:00Z', end: '21:00', price: 120000, photo: 'photos/DSCF2539.jpg' },
    { id: 'phimcu', name: 'Phim Cũ, Ảnh Mới', type: 'gallery', area: 'Quận 5', lat: 10.754812, lng: 106.666704, start: '2026-12-02T10:00:00Z', end: '21:00', price: 90000, photo: 'photos/DSCF2023.jpg' },
    { id: 'maydo', name: 'Một Buổi May Đo', type: 'fashion', area: 'Bình Thạnh', lat: 10.802884, lng: 106.709516, start: '2026-12-03T08:00:00Z', end: '18:00', price: 650000, photo: 'photos/DSCF4254.jpg' },
  ].map((ev) => ({ ...ev, startMs: Date.parse(ev.start) }));

  const MAP_TALL = { src: 'photos/map-saigon-tall.jpg', bounds: { north: 10.892, south: 10.665, west: 106.65, east: 106.755 } };
  const MAP_WIDE = { src: 'photos/map-saigon.jpg', bounds: { north: 10.86, south: 10.687, west: 106.6, east: 106.77 } };

  /* ── time, in the venue zone ─────────────────────────────────────── */
  const partsFmt = new Intl.DateTimeFormat('en-GB', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: TZ,
  });
  function zoned(ms) {
    const o = {};
    for (const p of partsFmt.formatToParts(ms)) o[p.type] = p.value;
    const y = Number(o.year);
    const m = Number(o.month);
    const d = Number(o.day);
    return { y, m, d, h: Number(o.hour), min: Number(o.minute), wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
  }
  const nowZ = zoned(NOW);
  const MIDNIGHT = Date.UTC(nowZ.y, nowZ.m - 1, nowZ.d) - TZ_OFFSET_MIN * 60000;
  const TODAY_KEY = `${nowZ.y}-${PAD(nowZ.m)}-${PAD(nowZ.d)}`;
  const dayKey = (ms) => {
    const z = zoned(ms);
    return `${z.y}-${PAD(z.m)}-${PAD(z.d)}`;
  };
  const timeOf = (ms) => { const z = zoned(ms); return `${PAD(z.h)}:${PAD(z.min)}`; };
  const dayShort = (ms) => { const z = zoned(ms); return `${WEEK[z.wd]} ${PAD(z.d)}.${PAD(z.m)}`; };
  const dayLong = (ms) => { const z = zoned(ms); return `${WEEK_FULL[z.wd]} · ${PAD(z.d)}.${PAD(z.m)}`; };
  const endOf = (ev) => (ev.end ? ev.end.slice(0, 5) : 'kết thúc mở');
  const endNextDay = (ev) => (ev.end && ev.end.slice(0, 5) < timeOf(ev.startMs) ? ' (hôm sau)' : '');
  const price = (v) => (v === 0 ? 'Miễn phí' : `${new Intl.NumberFormat('vi-VN').format(v)}₫`);
  const count = (n) => NUM_WORD[n] || String(n);

  // The app's own windows (src/lib/homeDiscovery.js): tonight = 17:00 → 04:00
  // anchored on today's night; weekend = Friday 17:00 → Monday 00:00.
  const tonightNight = nowZ.h < 4 ? MIDNIGHT - DAY : MIDNIGHT;
  const WINDOWS = {
    foryou: [NOW, Infinity],
    tonight: [Math.max(NOW, tonightNight + 17 * 3600000), tonightNight + DAY + 4 * 3600000],
    weekend: (() => {
      const mondayIndex = (new Date(Date.UTC(nowZ.y, nowZ.m - 1, nowZ.d)).getUTCDay() + 6) % 7;
      const friday = MIDNIGHT + (4 - mondayIndex) * DAY;
      return [Math.max(NOW, friday + 17 * 3600000), friday + 3 * DAY];
    })(),
  };
  const inTab = (ev, tab) => ev.startMs >= WINDOWS[tab][0] && ev.startMs < WINDOWS[tab][1];

  const WINDOW_LABEL = {
    foryou: 'Cả tuần',
    tonight: 'Tối nay · 17:00 hôm nay → 04:00 mai',
    weekend: 'Cuối tuần · T6 17:00 → T2 00:00',
  };

  /* ── filters ─────────────────────────────────────────────────────── */
  const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
  function matchesQuery(ev, q) {
    const f = fold(q);
    if (!f) return true;
    return fold(ev.name).includes(f) || fold(TYPES[ev.type].label).includes(f) || fold(ev.area).includes(f);
  }
  function rowsFor({ tab = state.tab, type = state.type, area = state.area, query = state.query, ranked = false } = {}) {
    const list = EVENTS
      .filter((ev) => inTab(ev, tab))
      .filter((ev) => type === 'all' || ev.type === type)
      .filter((ev) => area === 'all' || ev.area === area)
      .filter((ev) => matchesQuery(ev, query))
      .sort((a, b) => a.startMs - b.startMs);
    if (!ranked || tab !== 'foryou') return list;
    // For You ranks inside each day: a matching type first, then the clock.
    return list.slice().sort((a, b) => {
      const day = dayKey(a.startMs).localeCompare(dayKey(b.startMs));
      if (day) return day;
      const ma = INTERESTS.includes(a.type) ? 0 : 1;
      const mb = INTERESTS.includes(b.type) ? 0 : 1;
      return ma - mb || a.startMs - b.startMs;
    });
  }

  const AREAS = [...new Set(EVENTS.map((ev) => ev.area))];
  const clustersOf = (list) => {
    const map = new Map();
    for (const ev of list) {
      const c = map.get(ev.area) || { area: ev.area, lat: 0, lng: 0, rows: [] };
      c.lat += ev.lat;
      c.lng += ev.lng;
      c.rows.push(ev);
      map.set(ev.area, c);
    }
    return [...map.values()]
      .map((c) => ({ ...c, lat: c.lat / c.rows.length, lng: c.lng / c.rows.length, n: c.rows.length }))
      .sort((a, b) => b.n - a.n || a.area.localeCompare(b.area, 'vi'));
  };
  const dayGroups = (list) => {
    const out = [];
    for (const ev of list) {
      const key = dayKey(ev.startMs);
      const group = out.find((g) => g.key === key);
      if (group) group.rows.push(ev);
      else out.push({ key, ms: ev.startMs, rows: [ev] });
    }
    return out;
  };

  /* ── state ───────────────────────────────────────────────────────── */
  const fresh = () => ({
    tab: 'foryou',
    type: 'all',
    area: 'all',
    query: '',
    recent: ['nhạc', 'quận 1', 'chợ'],
    mapArea: null,
    sheetOpen: false,
    zoom: 1,
    panX: 0,
    panY: 0,
    dayFocus: null,
    sheetEvent: null,
  });
  function load() {
    try {
      const raw = sessionStorage.getItem(STORE);
      const parsed = raw ? JSON.parse(raw) : null;
      if (!parsed || typeof parsed !== 'object') return fresh();
      const base = fresh();
      return {
        ...base,
        tab: ['foryou', 'tonight', 'weekend'].includes(parsed.tab) ? parsed.tab : base.tab,
        type: parsed.type === 'all' || TYPES[parsed.type] ? parsed.type : 'all',
        area: AREAS.includes(parsed.area) ? parsed.area : 'all',
        query: typeof parsed.query === 'string' ? parsed.query.slice(0, 60) : '',
        recent: Array.isArray(parsed.recent) ? parsed.recent.filter((x) => typeof x === 'string').slice(0, 6) : base.recent,
        mapArea: AREAS.includes(parsed.mapArea) ? parsed.mapArea : null,
        sheetOpen: parsed.sheetOpen === true,
        zoom: Number.isFinite(parsed.zoom) ? Math.min(2.2, Math.max(1, parsed.zoom)) : 1,
        panX: Number.isFinite(parsed.panX) ? parsed.panX : 0,
        panY: Number.isFinite(parsed.panY) ? parsed.panY : 0,
        sheetEvent: null,
        dayFocus: null,
      };
    } catch {
      return fresh();
    }
  }
  let state = load();
  let currentStep = 1;
  let lastFocus = null;
  const screenEl = document.getElementById('bb-screen');
  const layerEl = document.querySelector('[data-layer]');
  const sections = [...document.querySelectorAll('.dsc[data-step]')];
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const save = () => {
    const { sheetEvent, dayFocus, ...rest } = state;
    try { sessionStorage.setItem(STORE, JSON.stringify(rest)); } catch { /* private mode */ }
  };

  /* ── icons ───────────────────────────────────────────────────────── */
  const ICON = {
    search: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    map: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
    pin: '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    arrow: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
    chevron: '<svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    close: '<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    clock: '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    star: '<svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
  };
  /* Category icons are the app's own drawn glyphs, the same set the onboarding
     tiles use (TYPE_ICON_PATHS in src/components/home/HomeDiscoveryParts.jsx,
     stroke 1.7): no emoji. `all` is the sixth glyph, the tile that stands for
     every type. */
  const TYPE_ICON_PATHS = {
    all: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
    supper: ['M7 3v7a2 2 0 0 0 4 0V3', 'M9 10v11', 'M16 3c-1.7 1.2-2.5 3.3-2.5 6.2V13H17V3', 'M17 13v8'],
    music: ['M9 18V5.5l11-2v12', 'M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18z', 'M20 15.5a2.5 2.5 0 1 1-2.5-2.5 2.5 2.5 0 0 1 2.5 2.5z'],
    gallery: ['M4 5h16v14H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5L20 17.5', 'M15.5 9.5h.01'],
    fashion: ['M12 6.5a1.8 1.8 0 1 1 1.8-1.8c0 1.2-1.8 1.6-1.8 3', 'M12 7.7 3.6 14.2c-.8.6-.4 1.8.6 1.8h15.6c1 0 1.4-1.2.6-1.8L12 7.7'],
    popup: ['M3 10l2-5h14l2 5', 'M3 10c0 1.4 1.3 2.5 3 2.5S9 11.4 9 10c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5', 'M5 12.5V20h14v-7.5', 'M10 20v-4.5h4V20'],
  };
  const glyph = (type, size = 14) => {
    const paths = TYPE_ICON_PATHS[type] || TYPE_ICON_PATHS.all;
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ── shared partials ─────────────────────────────────────────────── */
  function topBar() {
    return `<header class="dsc-top">
      <span class="brand">banbe</span>
      <span class="area-chip">${ICON.pin}Sài Gòn</span>
      <span class="top-clock">${timeOf(NOW)} · GMT+7</span>
      <button type="button" class="icon-btn" data-go-step="3" aria-label="Tìm kiếm">${ICON.search}</button>
    </header>`;
  }
  const LENSES = [
    { key: 'home', label: 'Bảng tin', step: 1 },
    { key: 'browse', label: 'Danh sách', step: 2 },
    { key: 'map', label: 'Bản đồ', step: 4 },
  ];
  function lensRow(active) {
    return `<div class="lens-row"><nav class="lens" aria-label="Ba cách nhìn cùng một tập">
      ${LENSES.map((l) => `<button type="button" data-go-step="${l.step}"${active === l.key ? ' aria-current="page"' : ''}>${l.label}</button>`).join('')}
    </nav></div>`;
  }
  function weekHTML(rows, tab) {
    const byDay = new Map();
    for (const ev of rows) {
      const k = dayKey(ev.startMs);
      byDay.set(k, (byDay.get(k) || 0) + 1);
    }
    const windowDays = new Set();
    if (tab !== 'foryou') {
      const end = Math.min(WINDOWS[tab][1], MIDNIGHT + 7 * DAY);
      for (let ms = MIDNIGHT; ms < end; ms += DAY) {
        const n = zoned(ms);
        if (ms + DAY > WINDOWS[tab][0]) windowDays.add(`${n.y}-${PAD(n.m)}-${PAD(n.d)}`);
      }
    }
    const cells = [];
    for (let i = 0; i < 7; i += 1) {
      const ms = MIDNIGHT + i * DAY;
      const key = dayKey(ms);
      const n = byDay.get(key) || 0;
      const z = zoned(ms);
      const dots = `<span class="dots" aria-hidden="true">${Array.from({ length: Math.min(n, 4) }, () => '<i></i>').join('')}</span>`;
      cells.push(`<div class="week-day" data-today="${key === TODAY_KEY}" data-window="${windowDays.has(key)}" data-empty="${n === 0}">
        <span class="wd">${WEEK[z.wd]}</span>
        <span class="dn">${PAD(z.d)}</span>
        ${dots}
      </div>`);
    }
    return `<div class="week" role="img" aria-label="Tuần này: ${rows.length} buổi trên bảy ngày, hôm nay ${nowZ.d}.${PAD(nowZ.m)}">${cells.join('')}</div>`;
  }
  function activeChips() {
    const chips = [];
    if (state.type !== 'all') chips.push(`<span class="map-chip"><b>${esc(TYPES[state.type].label)}</b><button type="button" data-clear="type" aria-label="Bỏ lọc ${esc(TYPES[state.type].label)}">×</button></span>`);
    if (state.area !== 'all') chips.push(`<span class="map-chip"><b>${esc(state.area)}</b><button type="button" data-clear="area" aria-label="Bỏ lọc ${esc(state.area)}">×</button></span>`);
    if (state.query) chips.push(`<span class="map-chip"><b>“${esc(state.query)}”</b><button type="button" data-clear="query" aria-label="Xoá từ khoá">×</button></span>`);
    if (state.tab !== 'foryou') chips.push(`<span class="map-chip"><b>${esc(WINDOW_LABEL[state.tab].split(' · ')[0])}</b><button type="button" data-clear="tab" aria-label="Bỏ lọc thời gian">×</button></span>`);
    if (!chips.length) return '';
    return `<div class="map-chips" aria-label="Bộ lọc đang dùng">${chips.join('')}</div>`;
  }
  function matchTag(ev) {
    return INTERESTS.includes(ev.type) ? `<span class="match"><i aria-hidden="true"></i>Khớp sở thích</span>` : '';
  }
  function rowHTML(ev, { compact = false } = {}) {
    const time = timeOf(ev.startMs);
    return `<button type="button" class="row" data-ev="${ev.id}">
      <span class="row-time">${time}<small>${dayShort(ev.startMs).split(' ')[0]} ${dayShort(ev.startMs).split(' ')[1]}</small></span>
      <span class="row-thumb"><img src="${ev.photo}" alt=""></span>
      <span class="row-body">
        <span class="row-title">${esc(ev.name)}</span>
        <span class="row-meta"><span class="narrow-only">${dayShort(ev.startMs)} · ${time} · </span>${esc(TYPES[ev.type].label)} · ${esc(ev.area)}</span>
        <span class="row-price">${price(ev.price)}${compact ? '' : matchTag(ev)}</span>
      </span>
      <span class="row-arrow">${ICON.arrow}</span>
    </button>`;
  }
  function railHTML(active) {
    const tabRows = rowsFor({ type: 'all', area: 'all', query: '' });
    const groups = dayGroups(tabRows);
    const typeCounts = {};
    tabRows.forEach((ev) => { typeCounts[ev.type] = (typeCounts[ev.type] || 0) + 1; });
    const days = [];
    for (let i = 0; i < 7; i += 1) {
      const ms = MIDNIGHT + i * DAY;
      const key = dayKey(ms);
      const group = groups.find((g) => g.key === key);
      const n = group ? group.rows.length : 0;
      const z = zoned(ms);
      days.push(`<button type="button" data-day-jump="${key}" data-today="${key === TODAY_KEY}">
        <span class="d">${PAD(z.d)}</span><span class="m">${WEEK[z.wd]}</span>
        <span class="c">${Array.from({ length: Math.min(n, 3) }, () => '<i></i>').join('')}${n > 3 ? '<span>…</span>' : ''}</span>
        <span class="m">${n || ''}</span>
      </button>`);
    }
    return `<div class="rail-inner">
      <div>
        <p class="rail-label">Ba cách nhìn</p>
        <nav class="rail-nav" aria-label="Ba cách nhìn">
          ${LENSES.map((l) => `<button type="button" data-go-step="${l.step}"${active === l.key ? ' aria-current="page"' : ''}>${l.key === 'map' ? ICON.map : l.key === 'browse' ? ICON.search : ''}<span>${l.label}</span></button>`).join('')}
        </nav>
      </div>
      <div>
        <p class="rail-label">Tuần này · ${tabRows.length} buổi</p>
        <div class="rail-week" role="group" aria-label="Bảy ngày">${days.join('')}</div>
      </div>
      <div>
        <p class="rail-label">Loại</p>
        <div class="rail-types">
          ${TYPE_ORDER.map((k) => `<button type="button" data-type="${k}" data-to="browse">${glyph(k, 13)}<span>${TYPES[k].label}</span><b>${typeCounts[k] || 0}</b></button>`).join('')}
        </div>
      </div>
      <div class="rail-foot">
        <a href="https://www.banbe.app/schedule" target="_blank" rel="noreferrer">Lịch của tôi <span class="tag">app thật</span></a>
        <a href="https://www.banbe.app/projects" target="_blank" rel="noreferrer">Host <span class="tag">app thật</span></a>
        <a href="../onboarding/index.html">Onboarding <span class="tag">cụm 1</span></a>
      </div>
    </div>`;
  }
  function typesCard(rows) {
    const counts = {};
    rows.forEach((ev) => { counts[ev.type] = (counts[ev.type] || 0) + 1; });
    const max = Math.max(1, ...Object.values(counts));
    return `<article class="pcard">
      <div class="pcard-head"><p class="kicker">Theo loại</p><span class="pcard-note">${rows.length} buổi</span></div>
      <div class="bars">
        ${TYPE_ORDER.map((k) => `<button type="button" class="bar" data-type="${k}" data-to="browse" aria-pressed="${state.type === k}">
          <span class="lab">${glyph(k, 12)}${TYPES[k].label}</span><span class="n">${counts[k] || 0}</span>
          <span class="rail"><b style="width:${Math.round(((counts[k] || 0) / max) * 100)}%"></b></span>
        </button>`).join('')}
      </div>
    </article>`;
  }
  function mapCard(rows) {
    const clusters = clustersOf(rows);
    return `<article class="pcard">
      <p class="kicker">Bản đồ</p>
      <div class="mini"><img src="photos/map-saigon.jpg" alt="Bản đồ Sài Gòn thật, bảy sự kiện nằm ở năm khu vực"></div>
      <p class="pcard-line"><b>${clusters.length} điểm · ${rows.length} dòng</b></p>
      <p class="pcard-note">Một tập, ba cách nhìn. Bong bóng đếm đúng số dòng trong danh sách.</p>
      <button type="button" class="pcard-action" data-go-step="4">Mở bản đồ ${ICON.arrow}</button>
    </article>`;
  }

  /* ── Home ────────────────────────────────────────────────────────── */
  function homeTitle(tab, n) {
    if (tab === 'tonight') return `${count(n)} buổi,\ntối nay.`;
    if (tab === 'weekend') return `${count(n)} buổi,\ncuối tuần.`;
    return `${count(n)} buổi,\nmột tuần.`;
  }
  function homeHTML() {
    const tabRows = rowsFor({ type: 'all', area: 'all', query: '', ranked: true });
    const rows = rowsFor({ ranked: true });
    const tonight = EVENTS.filter((ev) => inTab(ev, 'tonight'));
    const weekend = EVENTS.filter((ev) => inTab(ev, 'weekend')).sort((a, b) => a.startMs - b.startMs);
    const interestHits = tabRows.filter((ev) => INTERESTS.includes(ev.type)).length;
    const range = (() => {
      const list = tabRows.length ? tabRows : EVENTS;
      return `${dayShort(list[0].startMs).split(' ')[1]} → ${dayShort(list[list.length - 1].startMs).split(' ')[1]}`;
    })();
    const lede = state.tab === 'foryou'
      ? `${tabRows.length} sự kiện · ${range} · ${interestHits} buổi khớp sở thích của bạn`
      : state.tab === 'tonight'
        ? `${tabRows.length} buổi bắt đầu sau 17:00 hôm nay · còn ${weekend.length} buổi cuối tuần`
        : `${tabRows.length} sự kiện từ tối thứ Sáu đến hết Chủ Nhật · ${range}`;
    const rowsForTypes = rowsFor({ type: 'all' });
    const rest = rows.slice(1);
    const extras = state.tab === 'tonight' ? weekend.filter((ev) => !rows.includes(ev)) : [];

    return `<div class="dsc-page"><div class="dsc-shell">
      ${topBar()}
      ${lensRow('home')}
      <div class="hero">
        <p class="kicker">${state.tab === 'tonight' ? 'Tối nay · 17:00 → 04:00' : state.tab === 'weekend' ? 'Cuối tuần · T6 17:00 → T2 00:00' : `${dayLong(NOW)} · Sài Gòn`}</p>
        <h1 class="hero-title">${homeTitle(state.tab, tabRows.length)}</h1>
        <p class="hero-lede">${lede}</p>
      </div>
      <div class="dsc-tabs" role="tablist" aria-label="Khoảng thời gian">
        ${[['foryou', 'Dành cho bạn'], ['tonight', 'Tối nay'], ['weekend', 'Cuối tuần']].map(([k, label]) => `<button type="button" class="dsc-tab" role="tab" data-tab="${k}" aria-selected="${state.tab === k}" data-focus-key="tab-${k}">${label}<span class="n">${EVENTS.filter((ev) => inTab(ev, k)).length}</span></button>`).join('')}
      </div>
      ${weekHTML(tabRows, state.tab)}
      <p class="week-note"><b>${WINDOW_LABEL[state.tab]}</b><span>${tabRows.length} buổi · ${tabRows.length} chấm</span></p>
      ${activeChips()}
      <div class="dsc-body">
        <aside class="dsc-rail" aria-label="Chỉ mục">${railHTML('home')}</aside>
        <main class="dsc-main">
          ${rows.length ? `
            ${leadHTML(rows[0])}
            <div class="feed-list">${rest.map((ev) => rowHTML(ev)).join('')}</div>
            ${extras.length ? `<div class="next-block">
              <div class="next-head"><h3>Còn cuối tuần</h3><span class="n">${extras.length} buổi</span></div>
              ${extras.map((ev) => rowHTML(ev, { compact: true })).join('')}
              <button type="button" class="pcard-action" data-tab="weekend">Xem cả cuối tuần ${ICON.arrow}</button>
            </div>` : ''}
            <div class="feed-end"><span class="idx">${rows.length}</span><span>buổi trong tuần này · giờ Sài Gòn</span><button type="button" data-go-step="2">Mở danh sách</button></div>
          ` : emptyHTML('Không có buổi nào khớp bộ lọc này.')}
        </main>
        <aside class="dsc-panel" aria-label="Tuần này">
          <article class="pcard dark">
            <p class="kicker">Tối nay</p>
            <p class="pcard-big">${tonight.length}<small>buổi</small></p>
            <p class="pcard-line">${tonight.length ? `${esc(tonight[0].name)} · ${timeOf(tonight[0].startMs)} · ${esc(tonight[0].area)}` : 'Không có buổi nào bắt đầu sau 17:00 hôm nay.'}</p>
            <p class="pcard-note">Cửa sổ 17:00 hôm nay → 04:00 mai, theo giờ Sài Gòn.</p>
            <button type="button" class="pcard-action" data-tab="tonight">Xem tối nay ${ICON.arrow}</button>
          </article>
          <article class="pcard">
            <div class="pcard-head"><p class="kicker">Cuối tuần</p><span class="pcard-note">${weekend.length} buổi</span></div>
            <div class="pcard-list">
              ${weekend.map((ev) => `<button type="button" data-ev="${ev.id}"><span>${dayShort(ev.startMs)} · ${timeOf(ev.startMs)}</span><b>${esc(ev.name)}</b></button>`).join('')}
            </div>
            <button type="button" class="pcard-action" data-tab="weekend">Xem cuối tuần ${ICON.arrow}</button>
          </article>
          ${mapCard(rowsForTypes)}
          ${typesCard(rowsForTypes)}
        </aside>
      </div>
    </div></div>`;
  }
  function leadHTML(ev) {
    return `<button type="button" class="lead" data-ev="${ev.id}">
      <img src="${ev.photo}" alt="Ảnh cover của ${esc(ev.name)}">
      ${INTERESTS.includes(ev.type) ? `<span class="lead-tag">${ICON.star} Khớp sở thích</span>` : ''}
      <span class="lead-stub"><b>${zoned(ev.startMs).d}</b><span>${WEEK[zoned(ev.startMs).wd]} · ${PAD(zoned(ev.startMs).m)}</span></span>
      <span class="lead-body">
        <span class="lead-kicker">${esc(TYPES[ev.type].label)} · ${esc(ev.area)} · ${ev.price ? price(ev.price) : 'Miễn phí'}</span>
        <span class="lead-title">${esc(ev.name)}</span>
        <span class="lead-meta"><b>${timeOf(ev.startMs)} – ${endOf(ev)}${endNextDay(ev)}</b><span>giờ Sài Gòn</span><span>·</span><span>${dayLong(ev.startMs)}</span></span>
      </span>
    </button>`;
  }
  function emptyHTML(text) {
    return `<div class="endcard">
      <h3>Không có gì ở đây.</h3>
      <p>${esc(text)} Bỏ bộ lọc, xem cả tuần, hoặc mở bản đồ để thấy bảy buổi nằm ở đâu.</p>
      <div class="endcard-actions">
        <button type="button" class="btn-ink" data-clear-all>Bỏ mọi bộ lọc</button>
        <button type="button" class="btn-line" data-tab="weekend">Xem cuối tuần</button>
        <button type="button" class="btn-line" data-go-step="4">Mở bản đồ</button>
      </div>
    </div>`;
  }

  /* ── Browse by type ─────────────────────────────────────────────── */
  function browseHTML() {
    const rows = rowsFor();
    const groups = dayGroups(rows);
    const tabRows = rowsFor({ type: 'all', area: 'all', query: '' });
    const typeBase = rowsFor({ type: 'all' });
    const areaBase = rowsFor({ area: 'all' });
    const typeCounts = {};
    typeBase.forEach((ev) => { typeCounts[ev.type] = (typeCounts[ev.type] || 0) + 1; });
    const areaCounts = {};
    areaBase.forEach((ev) => { areaCounts[ev.area] = (areaCounts[ev.area] || 0) + 1; });
    const heading = state.type !== 'all' ? TYPES[state.type].label : state.query ? `“${state.query}”` : 'Tất cả';
    const kicker = state.type !== 'all' ? 'Duyệt theo loại' : state.query ? 'Tìm trong bảy buổi' : 'Duyệt theo loại';
    const range = rows.length ? `${dayShort(rows[0].startMs).split(' ')[1]} → ${dayShort(rows[rows.length - 1].startMs).split(' ')[1]}` : '—';

    return `<div class="dsc-page"><div class="dsc-shell">
      ${topBar()}
      ${lensRow('browse')}
      <div class="page-head">
        <p class="kicker">${kicker}</p>
        <h1 class="page-title">${esc(heading)}</h1>
        <p class="count-line"><b>${rows.length} buổi</b><span class="sep"></span><span>${range}</span><span class="sep"></span><span>giờ Sài Gòn</span></p>
      </div>
      ${weekHTML(rows, state.tab)}
      <p class="week-note"><b>${WINDOW_LABEL[state.tab]}</b><span>${rows.length} buổi · ${rows.length} chấm</span></p>
      ${state.tab !== 'foryou' ? `<div class="map-chips"><span class="map-chip"><b>${esc(WINDOW_LABEL[state.tab].split(' · ')[0])}</b><button type="button" data-clear="tab" aria-label="Bỏ lọc thời gian">×</button></span></div>` : ''}
      <div class="dsc-body">
        <aside class="dsc-rail" aria-label="Chỉ mục">${railHTML('browse')}</aside>
        <main class="dsc-main">
          <div class="chips" role="group" aria-label="Loại sự kiện">
            <span class="chip-label">Loại</span>
            <button type="button" class="chip" data-type="all" data-focus-key="chip-all" aria-pressed="${state.type === 'all'}">${glyph('all', 14)}Tất cả<span class="n">${typeBase.length}</span></button>
            ${TYPE_ORDER.filter((k) => typeCounts[k]).map((k) => `<button type="button" class="chip" data-type="${k}" data-focus-key="chip-${k}" aria-pressed="${state.type === k}">${glyph(k, 14)}${TYPES[k].label}<span class="n">${typeCounts[k]}</span></button>`).join('')}
          </div>
          <div class="chips" role="group" aria-label="Khu vực" style="margin-top:6px">
            <span class="chip-label">Khu vực</span>
            <button type="button" class="chip" data-area="all" aria-pressed="${state.area === 'all'}">Tất cả<span class="n">${areaBase.length}</span></button>
            ${AREAS.filter((a) => areaCounts[a]).map((a) => `<button type="button" class="chip" data-area="${esc(a)}" aria-pressed="${state.area === a}">${esc(a)}<span class="n">${areaCounts[a]}</span></button>`).join('')}
          </div>
          <div class="toolbar"><span>Sắp xếp · <b>sớm nhất</b></span><span class="right">${ICON.clock} Giờ theo Sài Gòn (GMT+7)</span></div>
          ${groups.length ? groups.map((g) => `<section class="daygroup" data-day="${g.key}">
            <div class="dayhead"><h2>${dayLong(g.ms)}</h2><span class="n">${g.rows.length} buổi</span></div>
            ${g.rows.map((ev) => `<button type="button" class="brow" data-ev="${ev.id}">
              <span class="brow-time">${timeOf(ev.startMs)}<small>${endOf(ev) === 'kết thúc mở' ? 'mở' : endOf(ev)}</small></span>
              <span class="brow-thumb"><img src="${ev.photo}" alt=""></span>
              <span>
                <span class="brow-title">${esc(ev.name)}</span>
                <span class="brow-meta">${esc(TYPES[ev.type].label)} · ${esc(ev.area)} ${INTERESTS.includes(ev.type) ? '· <span class="match"><i></i>Khớp</span>' : ''}</span>
                <span class="brow-price">${price(ev.price)} <span>/ vé</span></span>
              </span>
              <span class="row-arrow">${ICON.arrow}</span>
            </button>`).join('')}
          </section>`).join('') : emptyHTML('Không có buổi nào khớp bộ lọc này.')}
          <div class="endcard">
            <h3>Hết tuần này.</h3>
            <p><b>${rows.length} buổi</b> trên ${AREAS.length} khu vực và ${TYPE_ORDER.filter((k) => typeCounts[k]).length} loại. Mọi thời gian đều theo múi giờ nơi diễn ra.</p>
            <div class="endcard-actions">
              <button type="button" class="btn-ink" data-go-step="4">${ICON.map} Xem trên bản đồ</button>
              <button type="button" class="btn-line" data-go-step="1">Về bảng tin</button>
            </div>
          </div>
          <p class="week-note" style="justify-content:space-between"><span><b>${tabRows.length}</b> buổi trong tuần</span><span>${rows.length} chấm trên dải tuần</span></p>
        </main>
        <aside class="dsc-panel" aria-label="Chỉ mục">
          <article class="pcard">
            <p class="kicker">Chỉ mục</p>
            <div class="pcard-list">
              ${TYPE_ORDER.map((k) => `<button type="button" data-type="${k}" data-to="browse">${glyph(k, 13)}${TYPES[k].label}<b>${typeCounts[k] || 0}</b></button>`).join('')}
            </div>
          </article>
          <article class="pcard">
            <div class="pcard-head"><p class="kicker">Khu vực</p><span class="pcard-note">${AREAS.length}</span></div>
            <div class="pcard-list">
              ${AREAS.map((a) => `<button type="button" class="area" data-area="${esc(a)}" aria-pressed="${state.area === a}">${esc(a)}<b>${areaCounts[a] || 0}</b></button>`).join('')}
            </div>
            <p class="pcard-note">Ba khu vực đông nhất: ${AREAS.map((a) => ({ a, n: areaCounts[a] || 0 })).sort((x, y) => y.n - x.n).slice(0, 3).map((x) => x.a).join(' · ')}.</p>
          </article>
          ${mapCard(rows)}
        </aside>
      </div>
    </div></div>`;
  }

  /* ── Search ─────────────────────────────────────────────────────── */
  function searchMatches() {
    const q = state.query;
    const list = rowsFor({ tab: 'foryou', type: 'all', area: 'all', query: q });
    const f = fold(q);
    const types = f ? TYPE_ORDER.filter((k) => fold(TYPES[k].label).includes(f) || f.includes(fold(TYPES[k].label))) : [];
    const areas = f ? AREAS.filter((a) => fold(a).includes(f) || f.includes(fold(a))) : [];
    return { list, types, areas };
  }
  function searchResultsHTML() {
    if (!state.query) {
      return `<div class="hero" style="margin-top:16px">
        <p class="kicker">Tìm · ${EVENTS.length} buổi đang mở</p>
        <h1 class="search-title">Tìm một buổi,<br>một khu vực.</h1>
        <p class="hero-lede">Tên buổi, loại, hoặc khu vực. Không cần dấu: “nhac” cũng ra “Nhạc”.</p>
      </div>
      <div class="sgroup">
        <div class="sgroup-head"><h2>Tìm gần đây</h2><span class="n">trên máy này</span></div>
        <div class="recents">${state.recent.map((q) => `<button type="button" class="recent" data-recent="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      </div>
      <div class="sgroup">
        <div class="sgroup-head"><h2>Theo loại</h2><span class="n">${TYPE_ORDER.length} loại</span></div>
        ${TYPE_ORDER.map((k) => {
          const n = EVENTS.filter((ev) => ev.type === k).length;
          return `<button type="button" class="suggest" data-type="${k}" data-to="browse"><span class="glyph">${glyph(k, 16)}</span><span><b>${TYPES[k].label}</b></span><span class="n">${n} buổi</span></button>`;
        }).join('')}
      </div>
      <div class="sgroup">
        <div class="sgroup-head"><h2>Khu vực</h2><span class="n">${AREAS.length} khu vực</span></div>
        ${AREAS.map((a) => {
          const n = EVENTS.filter((ev) => ev.area === a).length;
          return `<button type="button" class="suggest" data-area="${esc(a)}" data-to="browse"><span class="glyph">${ICON.pin}</span><span><b>${esc(a)}</b></span><span class="n">${n} buổi</span></button>`;
        }).join('')}
      </div>`;
    }
    const { list, types, areas } = searchMatches();
    return `<div class="hero" style="margin-top:16px">
      <p class="kicker">Kết quả · giờ Sài Gòn</p>
      <h1 class="search-title">“${esc(state.query)}”</h1>
      <p class="hero-lede">${list.length} sự kiện${types.length ? ` · ${types.length} loại` : ''}${areas.length ? ` · ${areas.length} khu vực` : ''} trong bảy buổi đang mở.</p>
    </div>
    ${list.length ? `<div class="sgroup"><div class="sgroup-head"><h2>Sự kiện</h2><span class="n">${list.length}</span></div>${list.map((ev) => rowHTML(ev, { compact: true })).join('')}</div>` : ''}
    ${types.length ? `<div class="sgroup"><div class="sgroup-head"><h2>Loại</h2><span class="n">${types.length}</span></div>${types.map((k) => {
      const n = list.filter((ev) => ev.type === k).length;
      return `<button type="button" class="suggest" data-type="${k}" data-to="browse"><span class="glyph">${glyph(k, 16)}</span><span><b>${TYPES[k].label}</b></span><span class="n">${n} buổi</span></button>`;
    }).join('')}</div>` : ''}
    ${areas.length ? `<div class="sgroup"><div class="sgroup-head"><h2>Khu vực</h2><span class="n">${areas.length}</span></div>${areas.map((a) => `<button type="button" class="suggest" data-area="${esc(a)}" data-to="browse"><span class="glyph">${ICON.pin}</span><span><b>${esc(a)}</b></span><span class="n">${list.filter((ev) => ev.area === a).length} buổi</span></button>`).join('')}</div>` : ''}
    ${list.length ? `<button type="button" class="search-maps" data-map-results>${ICON.map}<span>Xem ${list.length} kết quả trên bản đồ</span><span class="n">${list.length}</span></button>` : `<p class="empty-note">Không có sự kiện nào khớp. Thử “nhạc”, “quận 1”, hoặc xoá từ khoá.</p>`}`;
  }
  function searchHTML() {
    return `<div class="dsc-page"><div class="dsc-shell">
      ${topBar()}
      <div class="search-head">
        <button type="button" class="back" data-go-step="1" aria-label="Về bảng tin">‹</button>
        <label class="search-field">
          ${ICON.search}
          <input type="search" data-search-input value="${esc(state.query)}" placeholder="Tên buổi, loại, khu vực" autocomplete="off" enterkeyhint="search" aria-label="Tìm sự kiện">
          <button type="button" class="search-clear" data-search-clear aria-label="Xoá từ khoá" ${state.query ? '' : 'hidden'}>${ICON.close}</button>
        </label>
      </div>
      <div class="dsc-body" style="margin-top:0">
        <aside class="dsc-rail" aria-label="Chỉ mục">${railHTML('')}</aside>
        <main class="dsc-main" data-search-results>${searchResultsHTML()}</main>
        <aside class="dsc-panel" aria-label="Phạm vi">
          <article class="pcard">
            <p class="kicker">Đang tìm trong</p>
            <p class="pcard-big">${EVENTS.length}<small>buổi</small></p>
            <p class="pcard-line">${AREAS.length} khu vực · ${TYPE_ORDER.length} loại · 28.11 → 03.12</p>
            <p class="pcard-note">Cùng một tập với Home, Danh sách và Bản đồ. Tìm theo tên, loại hoặc khu vực.</p>
          </article>
          <article class="pcard">
            <div class="pcard-head"><p class="kicker">Ba khu vực</p><span class="pcard-note">nhiều buổi</span></div>
            <div class="pcard-list">
              ${AREAS.map((a) => ({ a, n: EVENTS.filter((ev) => ev.area === a).length })).sort((x, y) => y.n - x.n).slice(0, 3).map(({ a, n }) => `<button type="button" class="area" data-area="${esc(a)}" data-to="browse">${esc(a)}<b>${n} buổi</b></button>`).join('')}
            </div>
            <p class="pcard-note">Toạ độ thật của từng buổi, không phải tâm quận.</p>
          </article>
          <article class="pcard dark">
            <p class="kicker">Một tập</p>
            <p class="pcard-line" style="margin-top:8px">Bảy buổi này là cùng một tập ở Home, Danh sách, Tìm và Bản đồ. Lọc ở đâu, ba nơi kia đổi theo.</p>
            <button type="button" class="pcard-action" data-go-step="4">Mở bản đồ ${ICON.arrow}</button>
          </article>
        </aside>
      </div>
    </div></div>`;
  }

  /* ── Map ─────────────────────────────────────────────────────────── */
  const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  const mapConfig = () => (screenEl.clientWidth >= 834 ? MAP_WIDE : MAP_TALL);
  const mapAspect = (cfg) => {
    const { north, south, west, east } = cfg.bounds;
    return ((east - west) * Math.PI) / 180 / (mercY(north) - mercY(south));
  };
  const pinPct = (cfg, lat, lng) => {
    const { north, south, west, east } = cfg.bounds;
    return {
      x: ((lng - west) / (east - west)) * 100,
      y: ((mercY(north) - mercY(lat)) / (mercY(north) - mercY(south))) * 100,
    };
  };
  function mapSheetTitle(rows) {
    if (state.mapArea) return `<b>${rows.length}</b><span>buổi ở ${esc(state.mapArea)}</span>`;
    return `<b>${rows.length}</b><span>buổi trong khung này</span>`;
  }
  function mapHTML() {
    const cfg = mapConfig();
    const all = rowsFor({ area: 'all' });
    const rows = rowsFor();
    const clusters = clustersOf(all);
    const numbered = state.mapArea ? clusters.filter((c) => c.area === state.mapArea).length : clusters.length;
    const pins = clusters.map((c) => {
      const p = pinPct(cfg, c.lat, c.lng);
      const isNumbered = !state.mapArea || c.area === state.mapArea;
      return `<button type="button" class="pin" data-map-area="${esc(c.area)}" aria-pressed="${state.mapArea === c.area}" aria-label="${esc(c.area)} · ${c.n} buổi" data-muted="${!isNumbered}" style="left:${p.x.toFixed(3)}%;top:${p.y.toFixed(3)}%">
        <b>${isNumbered ? c.n : '·'}</b><span>${esc(c.area)}</span>
      </button>`;
    }).join('');
    const scope = state.tab === 'foryou' ? 'Cả tuần' : WINDOW_LABEL[state.tab].split(' · ')[0];
    const chips = [];
    chips.push(`<span class="map-chip"><b>${scope}</b>${state.tab !== 'foryou' ? '<button type="button" data-clear="tab" aria-label="Bỏ lọc thời gian">×</button>' : ''}</span>`);
    if (state.query) chips.push(`<span class="map-chip"><b>“${esc(state.query)}”</b><button type="button" data-clear="query" aria-label="Xoá từ khoá">×</button></span>`);
    if (state.type !== 'all') chips.push(`<span class="map-chip"><b>${esc(TYPES[state.type].label)}</b><button type="button" data-clear="type" aria-label="Bỏ lọc loại">×</button></span>`);
    if (state.mapArea) chips.push(`<span class="map-chip"><b>${esc(state.mapArea)}</b><button type="button" data-clear="area" aria-label="Bỏ lọc khu vực">×</button></span>`);

    return `<div class="dsc-page">
      <div class="map-stage" data-map-stage data-sheet-open="${state.sheetOpen}">
        <div class="map-world" data-map-world style="width:100%;height:100%">
          <img class="map-img" src="${cfg.src}" alt="Bản đồ Sài Gòn thật: năm khu vực có bảy sự kiện đang mở">
          <div class="map-tint"></div>
          <div class="map-pins">${pins}</div>
        </div>
        <div class="map-vignette"></div>
        <div class="map-top">
          <div class="map-brandrow">
            <span class="map-brand">banbe</span>
            <span class="map-clock">${ICON.clock} ${timeOf(NOW)} · Sài Gòn</span>
          </div>
          <nav class="lens map-lens" aria-label="Ba cách nhìn cùng một tập">
            ${LENSES.map((l) => `<button type="button" data-go-step="${l.step}"${l.key === 'map' ? ' aria-current="page"' : ''}>${l.label}</button>`).join('')}
          </nav>
          <button type="button" class="map-search" data-go-step="3">
            ${ICON.search}<span>${state.query ? `“<b>${esc(state.query)}</b>”` : 'Tìm sự kiện, khu vực'}</span><span class="n">${rowsFor({ tab: 'foryou' }).length} buổi</span>
          </button>
          <div class="map-chips">${chips.join('')}</div>
        </div>
        <div class="map-zoom" role="group" aria-label="Thu phóng bản đồ">
          <button type="button" data-zoom="in" aria-label="Phóng to" data-focus-key="zoom-in">+</button>
          <button type="button" data-zoom="out" aria-label="Thu nhỏ" data-focus-key="zoom-out">−</button>
          <button type="button" data-zoom="fit" aria-label="Về khung ban đầu" data-focus-key="zoom-fit">⤢</button>
        </div>
        <div class="map-attr">© Esri · HERE · Garmin · OSM · vị trí thật</div>
        <section class="map-sheet" data-map-sheet aria-label="Danh sách trên bản đồ">
          <span class="sheet-grab" aria-hidden="true"></span>
          <header class="sheet-head">
            <div class="sheet-title">
              <p class="kicker">Bản đồ · giờ Sài Gòn</p>
              <h2>${mapSheetTitle(rows)}</h2>
            </div>
            <div class="sheet-tools">
              <span class="sheet-parity">${numbered} điểm · ${rows.length} dòng</span>
              <button type="button" class="sheet-toggle" data-sheet-toggle aria-expanded="${state.sheetOpen}">${state.sheetOpen ? 'Thu gọn' : `Mở danh sách (${rows.length})`}</button>
            </div>
          </header>
          <div class="sheet-rows" data-sheet-rows>
            ${rows.length ? rows.map((ev) => rowHTML(ev, { compact: true })).join('') : `<p class="map-empty">Không có buổi nào khớp bộ lọc. Bỏ lọc để thấy bảy buổi.</p>`}
          </div>
          <footer class="sheet-foot"><span class="dot"></span><span><b>${rows.length}</b> dòng · ${numbered} khu vực</span><span style="margin-left:auto">Chạm một điểm để lọc danh sách</span></footer>
        </section>
      </div>
    </div>`;
  }

  /* ── map camera ──────────────────────────────────────────────────── */
  let mapRefs = null;
  const clampNum = (n, min, max) => Math.max(min, Math.min(max, n));
  function clampMapPan() {
    if (!mapRefs) return;
    const { w, h, W, H } = mapRefs;
    const z = state.zoom;
    const maxX = Math.max(0, (w * z - W) / 2);
    const maxY = Math.max(0, (h * z - H) / 2);
    state.panX = clampNum(state.panX || 0, -maxX, maxX);
    state.panY = clampNum(state.panY || 0, -maxY, maxY);
  }
  function applyMapTransform() {
    if (!mapRefs) return;
    const { world } = mapRefs;
    const z = state.zoom;
    world.style.transform = `translate(-50%, -50%) translate(${state.panX.toFixed(1)}px, ${state.panY.toFixed(1)}px) scale(${z.toFixed(3)})`;
    world.style.setProperty('--pin-scale', String(1 / z));
  }
  function layoutMap() {
    const stage = $('[data-map-stage]', screenEl);
    const world = $('[data-map-world]', screenEl);
    if (!stage || !world) return;
    const cfg = mapConfig();
    const ar = mapAspect(cfg);
    const W = stage.offsetWidth;
    const H = stage.offsetHeight;
    let w = W;
    let h = W / ar;
    if (h < H) { h = H; w = h * ar; }
    world.style.width = `${Math.round(w)}px`;
    world.style.height = `${Math.round(h)}px`;
    mapRefs = { stage, world, w, h, W, H };
    clampMapPan();
    applyMapTransform();
  }
  function wireMapDrag() {
    const stage = $('[data-map-stage]', screenEl);
    if (!stage || stage.dataset.drag === '1') return;
    stage.dataset.drag = '1';
    let start = null;
    stage.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      if (event.target.closest('button, a, .map-sheet, .map-top, .map-zoom, .map-attr')) return;
      start = { x: event.clientX, y: event.clientY, px: state.panX || 0, py: state.panY || 0 };
      stage.dataset.dragging = 'true';
      stage.setPointerCapture?.(event.pointerId);
    });
    stage.addEventListener('pointermove', (event) => {
      if (!start) return;
      const scale = stage.getBoundingClientRect().width / stage.offsetWidth || 1;
      state.panX = start.px + (event.clientX - start.x) / scale;
      state.panY = start.py + (event.clientY - start.y) / scale;
      applyMapTransform();
    });
    const end = () => {
      if (!start) return;
      start = null;
      stage.dataset.dragging = 'false';
      clampMapPan();
      applyMapTransform();
      save();
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('dragstart', (event) => event.preventDefault());
  }
  function setZoom(next) {
    state.zoom = clampNum(next, 1, 2.2);
    clampMapPan();
    applyMapTransform();
    save();
  }

  /* ── event sheet ─────────────────────────────────────────────────── */
  function openEvent(id, trigger) {
    const ev = EVENTS.find((e) => e.id === id);
    if (!ev) return;
    lastFocus = trigger || document.activeElement;
    state.sheetEvent = id;
    layerEl.hidden = false;
    screenEl.classList.add('is-locked');
    layerEl.innerHTML = `<button type="button" class="ev-scrim" data-close-layer aria-label="Đóng"></button>
      <article class="ev-card" role="dialog" aria-modal="true" aria-labelledby="ev-title" tabindex="-1">
        <figure class="ev-photo">
          <img src="${ev.photo}" alt="Ảnh cover của ${esc(ev.name)}">
          <button type="button" class="ev-close" data-close-layer aria-label="Đóng">×</button>
        </figure>
        <div class="ev-body">
          <p class="kicker">${esc(TYPES[ev.type].label)} · ${esc(ev.area)}</p>
          <h2 id="ev-title">${esc(ev.name)}</h2>
          <p class="ev-when"><b>${dayLong(ev.startMs)} · ${timeOf(ev.startMs)} – ${endOf(ev)}${endNextDay(ev)}</b><span>giờ Sài Gòn</span></p>
          <p class="ev-price">${price(ev.price)}<span>${ev.price ? ' / vé' : ''}</span></p>
          <ul class="ev-facts">
            <li><span aria-hidden="true">◷</span><div><b>Giờ theo nơi diễn ra</b>${timeOf(ev.startMs)} – ${endOf(ev)}${endNextDay(ev)}, ${TZ}</div></li>
            <li><span aria-hidden="true">◎</span><div><b>Vị trí thật</b>${esc(ev.area)} · ${ev.lat.toFixed(4)}, ${ev.lng.toFixed(4)}</div></li>
            <li><span aria-hidden="true">★</span><div><b>Giá</b>${price(ev.price)} · đơn vị VND, không làm tròn</div></li>
          </ul>
          <p class="ev-note">Bản xem trước: không giữ ghế, không thanh toán. Dữ liệu và ảnh cover của sự kiện, đọc từ production ngày 27.11.2026.</p>
          <div class="ev-actions">
            <a class="btn-ink" href="https://www.banbe.app/event/${ev.id}" target="_blank" rel="noreferrer">Mở trên app thật ↗</a>
            <button type="button" class="btn-line" data-close-layer>Đóng</button>
          </div>
          <a class="ev-cluster" href="../event/index.html" data-cross-cluster="event">Mở ở cụm Sự kiện ${ICON.arrow}<span class="tag">cụm 3/5 · bản mẫu</span></a>
        </div>
      </article>`;
    layerEl.querySelector('.ev-card')?.focus();
  }
  function closeEvent() {
    if (layerEl.hidden) return;
    layerEl.hidden = true;
    layerEl.replaceChildren();
    screenEl.classList.remove('is-locked');
    state.sheetEvent = null;
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    lastFocus = null;
  }

  /* ── render + paint ──────────────────────────────────────────────── */
  function viewFor(step) {
    if (step === 1) return homeHTML();
    if (step === 2) return browseHTML();
    if (step === 3) return searchHTML();
    return mapHTML();
  }
  function restoreFocus(key) {
    if (!key) return;
    const el = document.querySelector(`[data-focus-key="${key}"]`);
    if (el) el.focus({ preventScroll: true });
  }
  function afterPaint() {
    if (currentStep === 4) {
      layoutMap();
      wireMapDrag();
    }
    if (currentStep === 2 && state.dayFocus) {
      const target = $(`[data-day="${state.dayFocus}"]`, screenEl);
      state.dayFocus = null;
      if (target) {
        target.scrollIntoView({ block: 'start' });
        target.classList.add('is-flash');
        window.setTimeout(() => target.classList.remove('is-flash'), 1400);
      }
    }
  }
  function render(step) {
    const next = clampNum(Number(step) || 1, 1, 4);
    currentStep = next;
    sections.forEach((section) => { section.hidden = Number(section.dataset.step) !== next; });
    const mount = sections[next - 1].querySelector('[data-mount]');
    mount.innerHTML = viewFor(next);
    closeEvent();
    screenEl.scrollTop = 0;
    afterPaint();
  }
  function paint() {
    const mount = sections[currentStep - 1].querySelector('[data-mount]');
    const focusKey = document.activeElement?.dataset?.focusKey || null;
    const y = screenEl.scrollTop;
    mount.innerHTML = viewFor(currentStep);
    screenEl.scrollTop = y;
    afterPaint();
    restoreFocus(focusKey);
  }
  function paintSearchResults() {
    const box = $('[data-search-results]', screenEl);
    if (box) box.innerHTML = searchResultsHTML();
    const clear = $('[data-search-clear]', screenEl);
    if (clear) clear.hidden = !state.query;
  }
  function setTab(tab) {
    if (!['foryou', 'tonight', 'weekend'].includes(tab) || state.tab === tab) return;
    state.tab = tab;
    save();
    paint();
  }
  function setType(type) {
    if (type !== 'all' && !TYPES[type]) return;
    state.type = type;
    save();
    paint();
  }
  function setArea(area) {
    state.area = area === 'all' || AREAS.includes(area) ? area : 'all';
    state.mapArea = state.area === 'all' ? null : state.area;
    save();
    paint();
  }
  function setQuery(q, { only = false } = {}) {
    state.query = String(q || '').slice(0, 60);
    save();
    if (only) paintSearchResults();
    else paint();
  }
  function commitRecent(q) {
    const t = q.trim();
    if (!t) return;
    state.recent = [t, ...state.recent.filter((x) => fold(x) !== fold(t))].slice(0, 6);
    save();
  }

  /* ── events ──────────────────────────────────────────────────────── */
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-go-step],[data-tab],[data-ev],[data-type],[data-area],[data-clear],[data-clear-all],[data-day-jump],[data-sheet-toggle],[data-zoom],[data-map-area],[data-recent],[data-search-clear],[data-map-results],[data-close-layer]');
    if (!el) return;

    if (el.hasAttribute('data-close-layer')) { closeEvent(); return; }
    if (el.hasAttribute('data-zoom')) {
      if (el.dataset.zoom === 'in') setZoom(state.zoom + 0.25);
      if (el.dataset.zoom === 'out') setZoom(state.zoom - 0.25);
      if (el.dataset.zoom === 'fit') { state.zoom = 1; state.panX = 0; state.panY = 0; clampMapPan(); applyMapTransform(); save(); }
      return;
    }
    if (el.hasAttribute('data-sheet-toggle')) {
      state.sheetOpen = !state.sheetOpen;
      const stage = $('[data-map-stage]', screenEl);
      if (stage) stage.dataset.sheetOpen = String(state.sheetOpen);
      el.setAttribute('aria-expanded', String(state.sheetOpen));
      const rows = rowsFor();
      el.textContent = state.sheetOpen ? 'Thu gọn' : `Mở danh sách (${rows.length})`;
      save();
      return;
    }
    if (el.hasAttribute('data-clear-all')) {
      state.type = 'all';
      state.area = 'all';
      state.query = '';
      state.tab = 'foryou';
      save();
      paint();
      return;
    }
    if (el.hasAttribute('data-clear')) {
      const key = el.dataset.clear;
      if (key === 'type') state.type = 'all';
      if (key === 'area') { state.area = 'all'; state.mapArea = null; }
      if (key === 'query') state.query = '';
      if (key === 'tab') state.tab = 'foryou';
      save();
      paint();
      return;
    }
    if (el.hasAttribute('data-map-area')) {
      const area = el.dataset.mapArea;
      state.mapArea = state.mapArea === area ? null : area;
      state.area = state.mapArea || 'all';
      save();
      paint();
      const rows = $('[data-sheet-rows]', screenEl);
      if (rows) rows.scrollTop = 0;
      return;
    }
    if (el.hasAttribute('data-day-jump')) {
      state.dayFocus = el.dataset.dayJump;
      if (window.BBStage) window.BBStage.go(2);
      return;
    }
    if (el.hasAttribute('data-recent')) { setQuery(el.dataset.recent); return; }
    if (el.hasAttribute('data-search-clear')) {
      setQuery('');
      $('[data-search-input]', screenEl)?.focus();
      return;
    }
    if (el.hasAttribute('data-map-results')) {
      commitRecent(state.query);
      state.tab = 'foryou';
      state.mapArea = null;
      save();
      if (window.BBStage) window.BBStage.go(4);
      return;
    }
    if (el.hasAttribute('data-tab')) { setTab(el.dataset.tab); return; }
    if (el.hasAttribute('data-type')) {
      setType(el.dataset.type);
      if (el.dataset.to === 'browse' && currentStep !== 2 && window.BBStage) window.BBStage.go(2);
      return;
    }
    if (el.hasAttribute('data-area')) {
      const area = el.dataset.area;
      setArea(area === 'all' ? 'all' : area);
      if (el.dataset.to === 'browse' && currentStep !== 2 && window.BBStage) window.BBStage.go(2);
      return;
    }
    if (el.hasAttribute('data-ev')) { openEvent(el.dataset.ev, el); return; }
    if (el.hasAttribute('data-go-step')) {
      if (window.BBStage) window.BBStage.go(Number(el.dataset.goStep));
    }
  });

  document.addEventListener('input', (event) => {
    const input = event.target.closest('[data-search-input]');
    if (!input) return;
    setQuery(input.value, { only: true });
  });

  document.addEventListener('keydown', (event) => {
    const input = event.target.closest?.('[data-search-input]');
    if (input) {
      if (event.key === 'Enter') { event.preventDefault(); commitRecent(input.value); input.blur(); }
      if (event.key === 'Escape') {
        event.preventDefault();
        if (input.value) { setQuery('', { only: true }); input.value = ''; }
        else if (window.BBStage) window.BBStage.go(1);
      }
      return;
    }
    if (event.key === 'Escape' && !layerEl.hidden) { event.preventDefault(); closeEvent(); return; }
    const tab = event.target.closest?.('[data-tab]');
    if (tab && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      event.preventDefault();
      const tabs = $$('[data-tab]', screenEl);
      const i = tabs.indexOf(tab);
      const next = tabs[(i + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next?.focus();
      next?.click();
    }
  });

  const bucket = () => (screenEl.clientWidth >= 834 ? 'wide' : 'tall');
  let lastBucket = bucket();
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => {
      const b = bucket();
      if (b !== lastBucket) {
        lastBucket = b;
        paint();
      } else if (currentStep === 4) {
        layoutMap();
      }
    }).observe(screenEl);
  }
  window.addEventListener('resize', () => {
    if (currentStep === 4) layoutMap();
  });

  window.bbScreen = {
    steps: 4,
    render,
    reset() {
      state = fresh();
      save();
      closeEvent();
      mapRefs = null;
    },
  };
})();
