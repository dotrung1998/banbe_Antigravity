/* Cụm Khám phá · Ngày 3/8 · 2026-11-29
   The same nine records as the app, now under a state lens:

     1  Home, guest          guest banner, sold out + cancelled cards, save prompts
     2  Home, tonight        a real area with nothing on tonight, and the ways out
     3  Browse               a real area with no events this week
     4  Search               a real query with zero results
     5  Map                  the same area, zero pins, zero rows
     6  Home, member         the two saved records, marked in the feed
     7  Home, host           the seven records this account organises

   Seven live production rows (read 2026-11-27) plus two catalogue rows whose
   own status is sold out / cancelled (src/data/events.js, STATUS map). The two
   catalogue dates are relative ("Th 5, 09.07" / "Th 6, 10.07") and are
   re-anchored to this prototype's fixed clock with the same +N-day rule the
   app uses (catalogStartMs): CN 29.11 and T2 30.11, 19:00.

   No fabricated counts: every empty state says which record/area/query makes
   it empty, and every one has at least two real ways out. Times stay in the
   venue zone (Asia/Ho_Chi_Minh). No "Search here". Nothing here writes src/,
   ios/ or a migration. */
(() => {
  const CLUSTER = 'discover';
  const TZ = 'Asia/Ho_Chi_Minh';
  const TZ_OFFSET_MIN = 7 * 60;
  const DAY = 86400000;
  const FX = window.BB_FIXTURE || {};
  /* The shared fixed clock (shared/fixture.js): 12:00, Sat 28.11.2026 in Saigon. */
  const NOW = FX.now || Date.UTC(2026, 10, 28, 5, 0);
  const FX_EVENT = FX.event || { id: 'bunchay', capacity: 10, holdMinutes: 30 };
  const WEEK = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const WEEK_FULL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const NUM_WORD = { 0: 'Không', 1: 'Một', 2: 'Hai', 3: 'Ba', 4: 'Bốn', 5: 'Năm', 6: 'Sáu', 7: 'Bảy', 8: 'Tám', 9: 'Chín', 10: 'Mười' };
  const PAD = (n) => String(n).padStart(2, '0');

  const TYPES = {
    supper: { label: 'Supper club', ink: '#6b6357' },
    music: { label: 'Nhạc', ink: '#6b6357' },
    gallery: { label: 'Phòng tranh', ink: '#6b6357' },
    fashion: { label: 'Thời trang', ink: '#6b6357' },
    popup: { label: 'Pop-up', ink: '#6b6357' },
  };
  const TYPE_ORDER = ['supper', 'music', 'gallery', 'fashion', 'popup'];
  const INTERESTS = ['supper', 'music', 'gallery'];

  /* Seven production rows: id, name, type, area, coords, start (UTC), end,
     price_vnd in đồng (minor-unit column read as VND), cover. All status=live,
     visibility=public, organizer org_a96236c5 ("Nhà Chung"). Read 2026-11-27. */
  const LIVE = [
    { id: 'chophien', name: 'Chợ Phiên Sân Thượng', type: 'popup', area: 'Quận 1', lat: 10.771408, lng: 106.698212, start: '2026-11-28T09:00:00Z', end: '', price: 0, photo: 'photos/DSCF7597.jpg' },
    { id: 'bunchay', name: 'Bữa Chay Sân Gạch', type: 'supper', area: 'Quận 10', lat: 10.773418, lng: 106.667932, start: '2026-11-28T11:30:00Z', end: '21:00', price: 380000, photo: 'photos/DSCF6107.jpg' },
    { id: 'saxsang', name: 'Sax Buổi Sáng', type: 'music', area: 'Thảo Điền', lat: 10.803116, lng: 106.735408, start: '2026-11-29T03:00:00Z', end: '12:00', price: 150000, photo: 'photos/DSCF4282.jpg' },
    { id: 'tranhtoi', name: 'Trăng Tối Acoustic', type: 'music', area: 'Quận 1', lat: 10.776884, lng: 106.700512, start: '2026-11-30T13:00:00Z', end: '22:30', price: 220000, photo: 'photos/DSCF4212.jpg' },
    { id: 'gomxanh', name: 'Gốm Xanh Biên Hoà', type: 'gallery', area: 'Quận 1', lat: 10.774188, lng: 106.693448, start: '2026-12-01T11:00:00Z', end: '21:00', price: 120000, photo: 'photos/DSCF2539.jpg' },
    { id: 'phimcu', name: 'Phim Cũ, Ảnh Mới', type: 'gallery', area: 'Quận 5', lat: 10.754812, lng: 106.666704, start: '2026-12-02T10:00:00Z', end: '21:00', price: 90000, photo: 'photos/DSCF2023.jpg' },
    { id: 'maydo', name: 'Một Buổi May Đo', type: 'fashion', area: 'Bình Thạnh', lat: 10.802884, lng: 106.709516, start: '2026-12-03T08:00:00Z', end: '18:00', price: 650000, photo: 'photos/DSCF4254.jpg' },
  ].map((ev) => ({ ...ev, status: 'live', host: 'Nhà Chung', own: true, source: 'production' }));

  /* Two catalogue rows with the app's own closed states. They have no cover in
     this repo; their card is a status band rather than another event's photo.
     fanci: STATUS.soldOut; bandai: STATUS.cancelled + cancelledHoursAgo 5. */
  const CLOSED = [
    { id: 'fanci', name: 'Fanci: Đêm Thử Đồ', type: 'fashion', area: 'Quận 1', lat: 10.7769, lng: 106.7009, start: '2026-11-29T12:00:00Z', end: '', price: 500000, photo: null, status: 'live', soldOut: true, host: 'Fanci Club', own: false, source: 'catalogue' },
    { id: 'bandai', name: 'Bàn Dài №4', type: 'supper', area: 'Thảo Điền', lat: 10.8033, lng: 106.7378, start: '2026-11-30T12:00:00Z', end: '', price: 1200000, photo: null, status: 'cancelled', cancelledHoursAgo: 5, host: 'Bàn Dài', own: false, source: 'catalogue' },
  ];

  const EVENTS = [...LIVE, ...CLOSED].map((ev) => ({ ...ev, startMs: Date.parse(ev.start) }));
  const AREA_ZERO = 'Gò Vấp'; // real app area (src/data/events.js AREA_COORDS), no event this week
  const AREAS = [...new Set(EVENTS.map((ev) => ev.area))];
  const ALL_AREAS = [...AREAS, AREA_ZERO];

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
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  /* Seats: only the fixture event has a real capacity; the rest say "Còn chỗ", never a made-up number. */
  const isFx = (ev) => ev.id === FX_EVENT.id;
  const seats = (ev) => (isFx(ev) && FX_EVENT.capacity ? `${FX_EVENT.capacity} chỗ` : 'Còn chỗ');
  const priceSeats = (ev) => `${price(ev.price)} · ${seats(ev)}`;
  const ctaWord = (ev) => (ev.price ? 'Giữ chỗ' : 'Đăng ký');
  const holdNote = (ev) => (ev.price ? `giữ ${FX_EVENT.holdMinutes || 30} phút` : 'đăng ký miễn phí');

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
  function rowsFor(s, over = {}) {
    const tab = over.tab ?? s.tab;
    const type = over.type ?? s.type;
    const area = over.area ?? s.area;
    const query = over.query ?? s.query;
    const ranked = over.ranked ?? false;
    const list = EVENTS
      .filter((ev) => inTab(ev, tab))
      .filter((ev) => type === 'all' || ev.type === type)
      .filter((ev) => area === 'all' || ev.area === area)
      .filter((ev) => matchesQuery(ev, query))
      .sort((a, b) => a.startMs - b.startMs);
    if (!ranked || tab !== 'foryou') return list;
    return list.slice().sort((a, b) => {
      const day = dayKey(a.startMs).localeCompare(dayKey(b.startMs));
      if (day) return day;
      const ma = INTERESTS.includes(a.type) ? 0 : 1;
      const mb = INTERESTS.includes(b.type) ? 0 : 1;
      return ma - mb || a.startMs - b.startMs;
    });
  }
  const statusOf = (ev) => (ev.status === 'cancelled' ? 'cancelled' : ev.soldOut ? 'soldout' : 'live');
  const statusLabel = (ev) => (statusOf(ev) === 'cancelled' ? 'Đã hủy' : statusOf(ev) === 'soldout' ? 'Hết chỗ' : 'Đang mở');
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

  /* ── the seven states ────────────────────────────────────────────── */
  const STEPS = [
    { n: 1, label: 'Home', full: 'Home · khách · tuần này', view: 'home', lens: 'guest' },
    { n: 2, label: 'Tối nay', full: 'Tối nay trống · Thảo Điền', view: 'home', lens: 'guest' },
    { n: 3, label: 'Khu vực', full: 'Duyệt · Gò Vấp trống', view: 'browse', lens: 'member' },
    { n: 4, label: 'Tìm', full: 'Tìm “jazz” · 0 kết quả', view: 'search', lens: 'member' },
    { n: 5, label: 'Bản đồ', full: 'Bản đồ · Gò Vấp · 0 pin', view: 'map', lens: 'member' },
    { n: 6, label: 'Đã lưu', full: 'Home · thành viên · 2 buổi đã lưu', view: 'home', lens: 'member' },
    { n: 7, label: 'Host', full: 'Home · host · 7 buổi của bạn', view: 'home', lens: 'host' },
  ];
  const HOME_STEPS = STEPS.filter((s) => s.view === 'home').map((s) => s.n);
  const PRESETS = {
    1: { tab: 'foryou', type: 'all', area: 'all', query: '', mapArea: null, selected: 'bunchay', sheetOpen: false },
    2: { tab: 'tonight', type: 'all', area: 'Thảo Điền', query: '', mapArea: null, selected: null, sheetOpen: false },
    3: { tab: 'foryou', type: 'all', area: AREA_ZERO, query: '', mapArea: null, selected: null, sheetOpen: false },
    4: { tab: 'foryou', type: 'all', area: 'all', query: 'jazz', mapArea: null, selected: null, sheetOpen: false },
    5: { tab: 'foryou', type: 'all', area: AREA_ZERO, query: '', mapArea: AREA_ZERO, selected: null, sheetOpen: true },
    6: { tab: 'foryou', type: 'all', area: 'all', query: '', mapArea: null, selected: 'bunchay', sheetOpen: false },
    7: { tab: 'foryou', type: 'all', area: 'all', query: '', mapArea: null, selected: 'bunchay', sheetOpen: false },
  };
  const LENSES = { guest: 'Khách', member: 'Thành viên', host: 'Host' };
  const STEP_LENS = Object.fromEntries(STEPS.map((s) => [s.n, s.lens]));

  const fresh = () => {
    const slices = {};
    STEPS.forEach((s) => { slices[s.n] = { ...PRESETS[s.n] }; });
    return { lens: { ...STEP_LENS }, slices, saved: ['bunchay', 'saxsang'], sheet: null, guest: false };
  };
  let state = fresh();
  /* ?map=all (from Onboarding "Mở bản đồ"): open the map over every area, not the empty-area preset. */
  if (new URLSearchParams(location.search).get('map') === 'all') {
    state.slices[5] = { ...PRESETS[5], area: 'all', mapArea: null, sheetOpen: false };
  }
  let currentStep = 1;
  let lastFocus = null;

  const screenEl = document.getElementById('bb-screen');
  const layerEl = document.querySelector('[data-layer]');
  const appEl = document.querySelector('.sh-app');
  const mainEl = document.querySelector('[data-main]');
  const panelEl = document.querySelector('.sh-panel');
  const statesEl = document.querySelector('[data-states]');
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const slice = () => state.slices[currentStep];
  const lens = () => state.lens[currentStep];
  const isSaved = (ev) => state.saved.includes(ev.id);
  const savedOnly = () => currentStep === 6;
  const scoped = (list) => list.filter((ev) => (lens() !== 'host' || ev.own) && (!savedOnly() || isSaved(ev)));
  const stepMeta = (n) => STEPS.find((s) => s.n === n) || STEPS[0];
  const viewOf = (n) => stepMeta(n).view;
  /* Reserve goes to the Event cluster only for the fixture event: #b2 signed in, #b9 for a guest. */
  const reserveHref = () => `../event/index.html#${lens() === 'guest' ? 'b9' : 'b2'}`;

  /* ── icons ───────────────────────────────────────────────────────── */
  /* One shared outline set (shared/icons.js). Sizes: 20 header/nav,
     16 inline/CTA, 12 meta rows. Same meaning, same icon. */
  const I = (name, size) => window.BBIcon(name, size);
  const ICON = {
    search: I('search', 20),
    searchField: I('search', 16),
    map: I('map', 20),
    mapCta: I('map', 16),
    pin: I('pin', 12),
    pinInline: I('pin', 16),
    arrow: I('forward', 16),
    arrowMeta: I('forward', 12),
    close: I('close', 20),
    closeInline: I('close', 16),
    closeMeta: I('close', 12),
    match: I('check', 12),
    check: I('check', 12),
    savedMeta: I('heart', 12),
    host: I('calendar', 16),
    clock: I('clock', 12),
    tag: I('tag', 12),
    heart: I('heart', 20),
    heartFill: I('heart', 20).replace('fill="none"', 'fill="currentColor"'),
    heartBig: I('heart', 20),
    account: I('account', 20),
  };
  const G = {
    all: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
    supper: ['M7 3v7a2 2 0 0 0 4 0V3', 'M9 10v11', 'M16 3c-1.7 1.2-2.5 3.3-2.5 6.2V13H17V3', 'M17 13v8'],
    music: ['M9 18V5.5l11-2v12', 'M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18z', 'M20 15.5a2.5 2.5 0 1 1-2.5-2.5 2.5 2.5 0 0 1 2.5 2.5z'],
    gallery: ['M4 5h16v14H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5L20 17.5', 'M15.5 9.5h.01'],
    fashion: ['M12 6.5a1.8 1.8 0 1 1 1.8-1.8c0 1.2-1.8 1.6-1.8 3', 'M12 7.7 3.6 14.2c-.8.6-.4 1.8.6 1.8h15.6c1 0 1.4-1.2.6-1.8L12 7.7'],
    popup: ['M3 10l2-5h14l2 5', 'M3 10c0 1.4 1.3 2.5 3 2.5S9 11.4 9 10c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5', 'M5 12.5V20h14v-7.5', 'M10 20v-4.5h4V20'],
  };
  const glyph = (type, size = 14) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${(G[type] || G.supper).map((d) => `<path d="${d}"/>`).join('')}</svg>`;

  /* ── shared partials ─────────────────────────────────────────────── */
  function typeChips({ home = false, allAreas = false } = {}) {
    const s = slice();
    const base = scoped(rowsFor(s, { type: 'all', query: '', ...(allAreas ? { area: 'all' } : {}) }));
    const counts = {};
    base.forEach((ev) => { counts[ev.type] = (counts[ev.type] || 0) + 1; });
    const to = home ? ' data-to="browse"' : '';
    const shown = TYPE_ORDER.filter((k) => counts[k]);
    return `<details class="v2-filter">
      <summary><span class="v2-filter-k">Loại</span><b>${s.type === 'all' ? 'Tất cả' : TYPES[s.type].label}</b><span class="v2-filter-n">${base.length}</span><span class="v2-filter-caret" aria-hidden="true">⌄</span></summary>
      <div class="chips" role="group" aria-label="Loại sự kiện">
        <button type="button" class="chip" data-type="all"${to} aria-pressed="${s.type === 'all'}">${glyph('all', 14)}Tất cả<span class="n">${base.length}</span></button>
        ${shown.map((k) => `<button type="button" class="chip" data-type="${k}"${to} aria-pressed="${s.type === k}"><span style="color:${s.type === k ? 'inherit' : TYPES[k].ink}">${glyph(k, 14)}</span>${TYPES[k].label}<span class="n">${counts[k]}</span></button>`).join('')}
      </div>
    </details>`;
  }
  function areaChips() {
    const s = slice();
    const base = rowsFor(s, { type: 'all', area: 'all', query: '' });
    const counts = {};
    base.forEach((ev) => { counts[ev.area] = (counts[ev.area] || 0) + 1; });
    return `<details class="v2-filter v2-filter-area">
      <summary><span class="v2-filter-k">Khu vực</span><b>${s.area === 'all' ? 'Tất cả' : esc(s.area)}</b><span class="v2-filter-n">${s.area === 'all' ? base.length : counts[s.area] || 0}</span><span class="v2-filter-caret" aria-hidden="true">⌄</span></summary>
      <div class="chips area-chips" role="group" aria-label="Khu vực">
        <button type="button" class="chip" data-area="all" aria-pressed="${s.area === 'all'}">Tất cả<span class="n">${base.length}</span></button>
        ${ALL_AREAS.map((a) => `<button type="button" class="chip" data-area="${esc(a)}" aria-pressed="${s.area === a}">${esc(a)}<span class="n">${counts[a] || 0}</span></button>`).join('')}
      </div>
    </details>`;
  }
  function guestBanner() {
    return `<div class="v2-guestline" data-guest-banner>
      <span><b>Khách</b> · xem tự do, lưu và giữ chỗ cần tài khoản</span>
      <a href="../onboarding/index.html#b8" data-cross-cluster="onboarding">Đăng nhập</a>
    </div>`;
  }
  function hostStrip() {
    const mine = EVENTS.filter((ev) => ev.own);
    const today = mine.filter((ev) => dayKey(ev.startMs) === TODAY_KEY);
    return `<div class="host-strip" data-host-strip>
      <span class="hs-mark" aria-hidden="true">${ICON.host}</span>
      <div class="hs-copy">
        <b>Bạn tổ chức · Nhà Chung</b>
        <span>${mine.length} buổi đang mở trong tuần này · ${today.length} buổi hôm nay</span>
      </div>
      <a href="../host/index.html#b1" data-cross-cluster="host">Quản lý buổi của bạn ${ICON.arrow}</a>
    </div>`;
  }
  function savedLine() {
    return `<a class="saved-line" href="../me/index.html#b2" data-cross-cluster="me">
      ${I('heart', 16)}<span><b>Đã lưu ${state.saved.length} buổi</b> · mở trong Lịch của bạn</span>${ICON.arrow}
    </a>`;
  }

  /* ── cards ───────────────────────────────────────────────────────── */
  function saveButton(ev) {
    const on = lens() !== 'guest' && isSaved(ev);
    return `<button type="button" class="row-save" data-save="${ev.id}" aria-pressed="${on}" aria-label="${on ? 'Bỏ lưu' : 'Lưu'} ${esc(ev.name)}" data-focus-key="save-${ev.id}">${on ? ICON.heartFill : ICON.heart}</button>`;
  }
  function photoHTML(ev) {
    const z = zoned(ev.startMs);
    return `<span class="row-photo">
      <img src="${ev.photo}" alt="Ảnh cover của ${esc(ev.name)}" loading="lazy">
      <span class="row-stub"><b>${z.d}</b><span>${WEEK[z.wd]} · ${PAD(z.m)}</span></span>
      ${INTERESTS.includes(ev.type) ? `<span class="row-match">${ICON.match} Khớp sở thích</span>` : ''}
      ${saveButton(ev)}
    </span>`;
  }
  function bandHTML(ev) {
    const status = statusOf(ev);
    return `<span class="row-photo row-band" data-status="${status}">
      <span class="band-kicker">${esc(TYPES[ev.type].label)} · ${esc(ev.area)}</span>
      <span class="band-stamp">${status === 'cancelled' ? 'ĐÃ HỦY' : 'HẾT CHỖ'}</span>
      <span class="band-meta">${dayShort(ev.startMs)} · ${timeOf(ev.startMs)} · ${price(ev.price)}</span>
      ${saveButton(ev)}
    </span>`;
  }
  function rowBody(ev) {
    const status = statusOf(ev);
    const own = lens() === 'host' && ev.own;
    const saved = lens() !== 'guest' && !own && isSaved(ev);
    const line = status === 'cancelled'
      ? 'Đã hủy · không nhận đặt chỗ'
      : status === 'soldout'
        ? 'Hết chỗ · nhắn để vào danh sách chờ'
        : own
          ? price(ev.price)
          : `${priceSeats(ev)}${saved ? ' · Đã lưu' : ''}`;
    const cta = own
      ? ` · <b class="row-cta">Quản lý ${ICON.arrowMeta}</b>`
      : status === 'live'
      ? ` · <b class="row-cta">${ctaWord(ev)} ${ICON.arrowMeta}</b>`
      : status === 'soldout'
        ? ` · <b class="row-cta">Nhắn host ${ICON.arrowMeta}</b>`
        : '';
    return `<span class="row-body">
      <span class="row-kicker">${esc(TYPES[ev.type].label)} · ${esc(ev.area)}${own ? '<span class="host-chip">Bạn tổ chức</span>' : ''}</span>
      <span class="row-title">${esc(ev.name)}</span>
      <span class="row-meta"><b>${timeOf(ev.startMs)} – ${endOf(ev)}${endNextDay(ev)}</b><span>${dayLong(ev.startMs)}</span></span>
      <span class="row-statusline" data-status="${status}">${line}${cta}</span>
    </span>`;
  }
  function cardHTML(ev) {
    const s = slice();
    const status = statusOf(ev);
    const selected = currentStep !== 4 && currentStep !== 5 && s.selected === ev.id;
    return `<article class="row row-card" data-ev="${ev.id}" data-status="${status}" data-selected="${selected}" data-focus-key="ev-${ev.id}" role="button" tabindex="0" aria-label="${esc(ev.name)} · ${statusLabel(ev)}">
      ${status === 'live' && ev.photo ? photoHTML(ev) : bandHTML(ev)}
      ${rowBody(ev)}
    </article>`;
  }
  function leadHTML(ev) {
    const own = lens() === 'host' && ev.own;
    const saved = lens() !== 'guest' && !own && isSaved(ev);
    const tags = [own ? 'Bạn tổ chức' : '', saved ? 'Đã lưu' : ''].filter(Boolean).join(' · ');
    return `<button type="button" class="lead" data-ev="${ev.id}" data-focus-key="ev-${ev.id}">
      <img src="${ev.photo}" alt="Ảnh cover của ${esc(ev.name)}">
      ${INTERESTS.includes(ev.type) ? `<span class="lead-tag">${ICON.match} Khớp sở thích</span>` : ''}
      <span class="lead-stub"><b>${zoned(ev.startMs).d}</b><span>${WEEK[zoned(ev.startMs).wd]} · ${PAD(zoned(ev.startMs).m)}</span></span>
      <span class="lead-body">
        <span class="lead-kicker">${esc(TYPES[ev.type].label)} · ${esc(ev.area)}${tags ? ` · ${tags}` : ''}</span>
        <span class="lead-title">${esc(ev.name)}</span>
        <span class="lead-meta"><b>${timeOf(ev.startMs)} – ${endOf(ev)}${endNextDay(ev)}</b><span>giờ Sài Gòn</span><span>·</span><span>${dayLong(ev.startMs)}</span></span>
        <span class="lead-cta"><span class="lead-cta-pill">${own ? 'Quản lý' : ctaWord(ev)} ${ICON.arrow}</span><span class="lead-cta-note">${own ? price(ev.price) : `${priceSeats(ev)} · ${holdNote(ev)}`}</span></span>
      </span>
    </button>`;
  }

  /* ── empty state card ───────────────────────────────────────────── */
  function stateCard({ kicker, title, body, actions }) {
    return `<section class="statecard" data-empty="true">
      <span class="statecard-zero" aria-hidden="true">0</span>
      <div class="statecard-copy">
        <p class="kicker">${kicker}</p>
        <h3>${title}</h3>
        <p>${body}</p>
        <div class="statecard-actions">${actions}</div>
      </div>
    </section>`;
  }

  /* ── Home ────────────────────────────────────────────────────────── */
  function homeTitle(tab, n, area, type = 'all') {
    if (!n) {
      const where = tab === 'tonight' ? 'Tối nay' : tab === 'weekend' ? 'Cuối tuần' : 'Tuần này';
      return `${where},\n${area === 'all' ? 'Sài Gòn' : esc(area)}.`;
    }
    const what = type === 'all' ? 'buổi' : `buổi ${TYPES[type].label.toLowerCase()}`;
    if (tab === 'tonight') return `${count(n)} ${what},\ntối nay.`;
    if (tab === 'weekend') return `${count(n)} ${what},\ncuối tuần.`;
    return `${count(n)} ${what},\nmột tuần.`;
  }
  function homeHTML() {
    const s = slice();
    const tabOnly = scoped(EVENTS.filter((ev) => inTab(ev, s.tab)));
    /* The hero counts what the feed shows: tab + area + the chosen type. */
    const tabRows = scoped(rowsFor(s, { query: '' }));
    const rows = scoped(rowsFor(s, { ranked: true }));
    const interestHits = tabRows.filter((ev) => INTERESTS.includes(ev.type)).length;
    const range = (() => {
      const list = tabRows.length ? tabRows : EVENTS;
      const a = dayShort(list[0].startMs).split(' ')[1];
      const z = dayShort(list[list.length - 1].startMs).split(' ')[1];
      return a === z ? a : `${a} → ${z}`;
    })();
    const elsewhereTonight = tabOnly.filter((ev) => ev.area !== s.area).length;
    const weekendHere = s.area === 'all' ? 0 : EVENTS.filter((ev) => inTab(ev, 'weekend') && ev.area === s.area).length;
    const weekendAll = EVENTS.filter((ev) => inTab(ev, 'weekend')).length;
    const lede = s.tab === 'foryou'
      ? `${range} · ${interestHits ? `${interestHits} buổi khớp sở thích của bạn` : 'chưa có buổi nào khớp sở thích của bạn'}`
      : s.tab === 'tonight'
        ? (tabRows.length
          ? `Bắt đầu sau 17:00 hôm nay · còn ${weekendAll} buổi cuối tuần`
          : `Không có buổi nào ở ${esc(s.area)} tối nay · ${elsewhereTonight} buổi ở khu vực khác · ${weekendHere} buổi cuối tuần ở đây`)
        : `Từ tối thứ Sáu đến hết Chủ nhật · ${range}`;
    const rest = rows.slice(1);
    const leadIsLive = rows.length && statusOf(rows[0]) === 'live' && rows[0].photo;

    return `<div class="view view-home">
      ${lens() === 'guest' ? guestBanner() : ''}
      ${lens() === 'host' ? hostStrip() : ''}
      <div class="hero">
        <p class="kicker">${s.tab === 'tonight' ? 'Tối nay · 17:00 → 04:00' : s.tab === 'weekend' ? 'Cuối tuần · T6 17:00 → T2 00:00' : `${dayLong(NOW)} · Sài Gòn`}</p>
        <h1 class="hero-title">${homeTitle(s.tab, tabRows.length, s.area, s.type)}</h1>
        <p class="hero-lede">${lede}</p>
      </div>
      <div class="dsc-tabs" role="tablist" aria-label="Khoảng thời gian">
        ${[['foryou', 'Dành cho bạn'], ['tonight', 'Tối nay'], ['weekend', 'Cuối tuần']].map(([k, label]) => {
          const n = scoped(EVENTS.filter((ev) => inTab(ev, k))).length;
          return `<button type="button" class="dsc-tab" role="tab" data-tab="${k}" aria-selected="${s.tab === k}" data-focus-key="tab-${k}">${label}<span class="n">${n}</span></button>`;
        }).join('')}
      </div>
      ${lens() === 'member' ? savedLine() : ''}
      ${typeChips({ home: true })}
      <div class="feed">
        ${rows.length ? `
          ${leadIsLive ? leadHTML(rows[0]) : ''}
          <div class="feed-list">${(leadIsLive ? rest : rows).map((ev) => cardHTML(ev)).join('')}</div>
          ${s.tab === 'tonight' ? `<div class="next-block">
            <div class="next-head"><h3>Còn cuối tuần</h3><span class="n">${weekendAll} buổi</span></div>
            ${EVENTS.filter((ev) => inTab(ev, 'weekend')).sort((a, b) => a.startMs - b.startMs).map((ev) => compactHTML(ev)).join('')}
            <button type="button" class="pcard-action" data-tab="weekend">Xem cả cuối tuần ${ICON.arrow}</button>
          </div>` : ''}
          <div class="feed-end"><span class="idx">${rows.length}</span><span>buổi trong tuần này · giờ Sài Gòn</span><button type="button" data-open-browse>Mở danh sách</button></div>
        ` : emptyFor(s)}
      </div>
    </div>`;
  }
  function emptyFor(s) {
    if (s.tab === 'tonight') {
      return stateCard({
        kicker: `Tối nay · ${esc(s.area)}`,
        title: `Tối nay chưa có sự kiện nào ở ${esc(s.area)}.`,
        body: 'Sax Buổi Sáng mở lúc 10:00 Chủ nhật, không phải tối nay. Buổi duy nhất của tối nay đang ở Quận 10.',
        actions: `<button type="button" class="btn-ink" data-tab="weekend">Xem cuối tuần (1)</button>
          <button type="button" class="btn-line" data-clear="area">Xem mọi khu vực (1 tối nay)</button>
          <button type="button" class="btn-line" data-open-map>Mở bản đồ</button>`,
      });
    }
    return stateCard({
      kicker: `${esc(WINDOW_LABEL[s.tab].split(' · ')[0])} · ${s.area === 'all' ? 'Sài Gòn' : esc(s.area)}`,
      title: 'Không có buổi nào khớp bộ lọc này.',
      body: 'Bỏ một bộ lọc, xem cả tuần, hoặc mở bản đồ để thấy chín buổi nằm ở đâu.',
      actions: `<button type="button" class="btn-ink" data-clear-all>Bỏ mọi bộ lọc</button>
        <button type="button" class="btn-line" data-tab="weekend">Xem cuối tuần</button>
        <button type="button" class="btn-line" data-open-map>Mở bản đồ</button>`,
    });
  }

  /* ── Browse ──────────────────────────────────────────────────────── */
  function browseHTML() {
    const s = slice();
    const rows = rowsFor(s);
    const groups = dayGroups(rows);
    const liveN = rows.filter((ev) => statusOf(ev) === 'live').length;
    const soldN = rows.filter((ev) => statusOf(ev) === 'soldout').length;
    const cancelN = rows.filter((ev) => statusOf(ev) === 'cancelled').length;
    const heading = s.area !== 'all' ? s.area : s.type !== 'all' ? TYPES[s.type].label : s.query ? `“${s.query}”` : 'Tất cả';
    const range = rows.length ? `${dayShort(rows[0].startMs).split(' ')[1]} → ${dayShort(rows[rows.length - 1].startMs).split(' ')[1]}` : '—';

    return `<div class="view view-browse">
      <header class="browse-head" data-browse-head>
        <div class="browse-head-row">
          <div class="browse-head-text">
            <p class="kicker">Duyệt theo loại</p>
            <h1 class="page-title">${esc(heading)}</h1>
          </div>
          <span class="browse-count"><b>${rows.length}</b><span>buổi</span></span>
        </div>
        <p class="browse-scope"><b>${range}</b><span>·</span><span>giờ Sài Gòn</span>${rows.length ? `<span>·</span><b>${liveN} đang mở · ${soldN} hết chỗ · ${cancelN} đã hủy</b>` : ''}</p>
        ${typeChips({ allAreas: true })}
        ${areaChips()}
      </header>
      ${lens() === 'member' ? savedLine() : ''}
      ${groups.length ? groups.map((g) => `<section class="daygroup" data-day="${g.key}">
        <div class="dayhead"><h2>${dayLong(g.ms)}</h2><span class="n">${g.rows.length} buổi</span></div>
        <div class="feed-list">${g.rows.map((ev) => cardHTML(ev)).join('')}</div>
      </section>`).join('') : stateCard({
        kicker: `Duyệt theo loại · ${esc(s.area)}`,
        title: `${esc(s.area)} chưa có buổi nào trong tuần này.`,
        body: 'Khu vực này có trong danh sách địa điểm của app, nhưng chín buổi của tuần đều ở Quận 1, Quận 10, Thảo Điền, Quận 5 và Bình Thạnh.',
        actions: `<button type="button" class="btn-ink" data-clear-all>Xem tất cả ${EVENTS.length} buổi</button>
          <button type="button" class="btn-line" data-open-map>Mở bản đồ</button>
          <button type="button" class="btn-line" data-go-step="1">Về bảng tin</button>`,
      })}
      ${rows.length ? `<div class="endcard">
        <h3>Hết danh sách.</h3>
        <p><b>${rows.length} buổi</b> trên ${AREAS.length} khu vực và ${TYPE_ORDER.filter((k) => EVENTS.some((ev) => ev.type === k)).length} loại. Mọi thời gian đều theo múi giờ nơi diễn ra.</p>
        <div class="endcard-actions">
          <button type="button" class="btn-ink" data-open-map>${ICON.mapCta} Xem trên bản đồ</button>
          <button type="button" class="btn-line" data-go-step="1">Về bảng tin</button>
        </div>
      </div>` : ''}
    </div>`;
  }

  /* ── Search ──────────────────────────────────────────────────────── */
  function searchMatches() {
    const s = slice();
    const list = rowsFor(s, { tab: 'foryou', type: 'all', area: 'all', query: s.query });
    const f = fold(s.query);
    const types = f ? TYPE_ORDER.filter((k) => fold(TYPES[k].label).includes(f) || f.includes(fold(TYPES[k].label))) : [];
    const areas = f ? AREAS.filter((a) => fold(a).includes(f) || f.includes(fold(a))) : [];
    return { list, types, areas };
  }
  function compactHTML(ev) {
    const status = statusOf(ev);
    const saved = lens() !== 'guest' && isSaved(ev);
    const line = status === 'cancelled' ? 'Đã hủy' : status === 'soldout' ? 'Hết chỗ' : price(ev.price);
    return `<button type="button" class="row row-compact" data-ev="${ev.id}" data-status="${status}" data-focus-key="ev-${ev.id}">
      ${ev.photo ? `<span class="row-thumb"><img src="${ev.photo}" alt=""></span>` : `<span class="row-thumb row-thumb-band" data-status="${status}" aria-hidden="true">${status === 'cancelled' ? 'HỦY' : 'HẾT'}</span>`}
      <span class="row-body">
        <span class="row-kicker">${timeOf(ev.startMs)} · ${dayShort(ev.startMs)}</span>
        <span class="row-title">${esc(ev.name)}</span>
        <span class="row-meta">${esc(TYPES[ev.type].label)} · ${esc(ev.area)} · ${line}${saved ? ' · Đã lưu' : ''}</span>
      </span>
      <span class="row-arrow">${ICON.arrow}</span>
    </button>`;
  }
  function searchResultsHTML() {
    const s = slice();
    if (!s.query) {
      return `<p class="search-hint">Không cần dấu: “nhac” cũng ra “Nhạc”.</p>
      <div class="sgroup">
        <div class="sgroup-head"><h2>Gợi ý tìm</h2><span class="n">4 gợi ý</span></div>
        <div class="recents">${['nhạc', 'quận 1', 'chợ', 'jazz'].map((q) => `<button type="button" class="recent" data-recent="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      </div>
      <div class="sgroup">
        <div class="sgroup-head"><h2>Theo loại</h2><span class="n">${TYPE_ORDER.length} loại</span></div>
        ${TYPE_ORDER.map((k) => {
          const n = EVENTS.filter((ev) => ev.type === k).length;
          return `<button type="button" class="suggest" data-type="${k}" data-to="browse"><span class="glyph" style="color:${TYPES[k].ink}">${glyph(k, 16)}</span><span><b>${TYPES[k].label}</b></span><span class="n">${n} buổi</span></button>`;
        }).join('')}
      </div>
      <div class="sgroup">
        <div class="sgroup-head"><h2>Khu vực</h2><span class="n">${AREAS.length} khu vực</span></div>
        ${AREAS.map((a) => {
          const n = EVENTS.filter((ev) => ev.area === a).length;
          return `<button type="button" class="suggest" data-area="${esc(a)}" data-to="browse"><span class="glyph">${ICON.pinInline}</span><span><b>${esc(a)}</b></span><span class="n">${n} buổi</span></button>`;
        }).join('')}
      </div>`;
    }
    const { list, types, areas } = searchMatches();
    return `<p class="search-summary"><b>${list.length}</b> kết quả<span>·</span><span>giờ Sài Gòn</span>${types.length ? `<span>·</span><span>${types.length} loại</span>` : ''}${areas.length ? `<span>·</span><span>${areas.length} khu vực</span>` : ''}</p>
    ${list.length ? `<div class="sgroup"><div class="sgroup-head"><h2>Sự kiện</h2><span class="n">${list.length}</span></div>${list.map((ev) => compactHTML(ev)).join('')}</div>` : stateCard({
      kicker: 'Tìm kiếm · giờ Sài Gòn',
      title: `Không có kết quả cho “${esc(s.query)}”`,
      body: 'Thử một từ ngắn hơn, tên khu vực, hoặc một danh mục.',
      actions: `<button type="button" class="btn-ink" data-search-clear>Xoá từ khoá</button>
        <button type="button" class="btn-line" data-go-step="1">Về bảng tin</button>`,
    })}
    ${types.length ? `<div class="sgroup"><div class="sgroup-head"><h2>Loại</h2><span class="n">${types.length}</span></div>${types.map((k) => {
      const n = list.filter((ev) => ev.type === k).length;
      return `<button type="button" class="suggest" data-type="${k}" data-to="browse"><span class="glyph" style="color:${TYPES[k].ink}">${glyph(k, 16)}</span><span><b>${TYPES[k].label}</b></span><span class="n">${n} buổi</span></button>`;
    }).join('')}</div>` : ''}
    ${!list.length ? `<div class="sgroup"><div class="sgroup-head"><h2>Thử một danh mục</h2><span class="n">${TYPE_ORDER.length} loại thật</span></div>
      ${TYPE_ORDER.map((k) => {
        const n = EVENTS.filter((ev) => ev.type === k).length;
        return `<button type="button" class="suggest" data-type="${k}" data-to="browse"><span class="glyph" style="color:${TYPES[k].ink}">${glyph(k, 16)}</span><span><b>${TYPES[k].label}</b></span><span class="n">${n} buổi</span></button>`;
      }).join('')}
      </div>
      <div class="sgroup"><div class="sgroup-head"><h2>Hoặc một khu vực</h2><span class="n">${AREAS.length} khu vực</span></div>
      ${AREAS.map((a) => `<button type="button" class="suggest" data-area="${esc(a)}" data-to="browse"><span class="glyph">${ICON.pinInline}</span><span><b>${esc(a)}</b></span><span class="n">${EVENTS.filter((ev) => ev.area === a).length} buổi</span></button>`).join('')}</div>` : ''}
    ${areas.length ? `<div class="sgroup"><div class="sgroup-head"><h2>Khu vực</h2><span class="n">${areas.length}</span></div>${areas.map((a) => `<button type="button" class="suggest" data-area="${esc(a)}" data-to="browse"><span class="glyph">${ICON.pinInline}</span><span><b>${esc(a)}</b></span><span class="n">${list.filter((ev) => ev.area === a).length} buổi</span></button>`).join('')}</div>` : ''}
    ${list.length ? `<button type="button" class="search-maps" data-map-results>${ICON.mapCta}<span>Xem ${list.length} kết quả trên bản đồ</span><span class="n">${list.length}</span></button>` : ''}`;
  }
  function searchHTML() {
    const s = slice();
    return `<div class="view view-search">
      <form class="search-field" role="search" data-search-form>
        ${ICON.searchField}
        <input type="search" data-search-input value="${esc(s.query)}" placeholder="Tìm buổi, loại, khu vực" aria-label="Tìm sự kiện" autocomplete="off" enterkeyhint="search">
        <button type="button" class="search-clear" data-search-clear aria-label="Xoá từ khoá"${s.query ? '' : ' hidden'}>${ICON.closeInline}</button>
      </form>
      <div data-search-results>${searchResultsHTML()}</div>
    </div>`;
  }

  /* ── Map ─────────────────────────────────────────────────────────── */
  const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  const mapConfig = () => (mainEl.clientWidth >= 560 ? MAP_WIDE : MAP_TALL);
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
  function mapScope(s) {
    const tab = s.tab === 'foryou' ? 'Cả tuần' : WINDOW_LABEL[s.tab].split(' · ')[0];
    return tab;
  }
  const sheetToggleLabel = (open, n) => (open ? 'Thu gọn' : n ? `Mở danh sách (${n})` : 'Mở danh sách');
  function mapHTML() {
    const s = slice();
    const cfg = mapConfig();
    const base = EVENTS
      .filter((ev) => statusOf(ev) !== 'cancelled')
      .filter((ev) => inTab(ev, s.tab))
      .filter((ev) => s.type === 'all' || ev.type === s.type)
      .filter((ev) => matchesQuery(ev, s.query));
    const rows = base.filter((ev) => s.area === 'all' || ev.area === s.area);
    const clusters = clustersOf(base);
    const numbered = rows.length ? (s.area !== 'all' ? clusters.filter((c) => c.area === s.area).length : clusters.length) : 0;
    /* The map never shows a cancelled row, so its count is "chưa hủy";
       Browse counts all nine including the closed ones. */
    const openAll = base;
    const openAreas = clustersOf(base).length;
    const pins = rows.length ? clusters.map((c) => {
      const p = pinPct(cfg, c.lat, c.lng);
      const isNumbered = s.area === 'all' || c.area === s.area;
      return `<button type="button" class="pin" data-map-area="${esc(c.area)}" aria-pressed="${s.area === c.area}" aria-label="${esc(c.area)} · ${c.n} buổi" data-muted="${!isNumbered}" data-focus-key="pin-${esc(c.area)}" style="left:${p.x.toFixed(3)}%;top:${p.y.toFixed(3)}%">
        <b>${isNumbered ? c.n : '·'}</b><span>${esc(c.area)}</span>
      </button>`;
    }).join('') : '';
    const chips = [`<span class="map-chip"><b>${mapScope(s)}</b>${s.tab !== 'foryou' ? '<button type="button" data-clear="tab" aria-label="Bỏ lọc thời gian">${ICON.closeMeta}</button>' : ''}</span>`];
    if (s.query) chips.push(`<span class="map-chip"><b>“${esc(s.query)}”</b><button type="button" data-clear="query" aria-label="Xoá từ khoá">${ICON.closeMeta}</button></span>`);
    if (s.type !== 'all') chips.push(`<span class="map-chip"><b>${esc(TYPES[s.type].label)}</b><button type="button" data-clear="type" aria-label="Bỏ lọc loại">${ICON.closeMeta}</button></span>`);
    if (s.area !== 'all') chips.push(`<span class="map-chip"><b>${esc(s.area)}</b><button type="button" data-clear="area" aria-label="Bỏ lọc khu vực">${ICON.closeMeta}</button></span>`);

    return `<div class="view view-map"><div class="map-stage" data-map-stage data-sheet-open="${s.sheetOpen}">
      <div class="map-world" data-map-world style="width:100%;height:100%">
        <img class="map-img" src="${cfg.src}" alt="Bản đồ Sài Gòn: ${openAll.length} buổi chưa hủy ở ${openAreas} khu vực">
        <div class="map-tint"></div>
        <div class="map-pins">${pins}</div>
      </div>
      <div class="map-vignette"></div>
      <div class="map-top">
        <div class="map-scope">
          <span class="map-scope-label">Bản đồ · giờ Sài Gòn</span>
        </div>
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
            <h2>${!rows.length ? `<span>${esc(s.area)}</span>` : s.area !== 'all' ? `<b>${rows.length}</b><span>buổi chưa hủy ở ${esc(s.area)}</span>` : `<b>${rows.length}</b><span>buổi chưa hủy</span>`}</h2>
          </div>
          <div class="sheet-tools">
            ${rows.length ? `<span class="sheet-parity">${numbered} khu vực</span>` : ''}
            <button type="button" class="sheet-toggle" data-sheet-toggle aria-expanded="${s.sheetOpen}">${sheetToggleLabel(s.sheetOpen, rows.length)}</button>
          </div>
        </header>
        <div class="sheet-rows" data-sheet-rows>
          ${rows.length ? rows.map((ev) => compactHTML(ev)).join('') : `<div class="map-empty-card" data-empty="true">
            <span class="statecard-zero" aria-hidden="true">0</span>
            <h3>Không có pin nào ở ${esc(s.area)}.</h3>
            <p>Tuần này ${openAll.length} buổi chưa hủy nằm ở ${openAreas} khu vực khác. Bộ lọc khu vực đang giữ bản đồ ở đây.</p>
            <div class="statecard-actions">
              <button type="button" class="btn-ink" data-clear="area">Bỏ lọc khu vực</button>
              <button type="button" class="btn-line" data-go-step="1">Về bảng tin</button>
            </div>
          </div>`}
        </div>
        ${rows.length ? '<footer class="sheet-foot"><span class="dot"></span><span>Chạm một điểm để lọc danh sách</span></footer>' : ''}
      </section>
    </div></div>`;
  }
  let mapRefs = null;
  const clampNum = (n, min, max) => Math.max(min, Math.min(max, n));
  function clampMapPan() {
    if (!mapRefs) return;
    const { w, h, W, H } = mapRefs;
    const z = state.slices[5].zoom || 1;
    const maxX = Math.max(0, (w * z - W) / 2);
    const maxY = Math.max(0, (h * z - H) / 2);
    slice().panX = clampNum(slice().panX || 0, -maxX, maxX);
    slice().panY = clampNum(slice().panY || 0, -maxY, maxY);
  }
  function applyMapTransform() {
    if (!mapRefs) return;
    const s = slice();
    const z = s.zoom || 1;
    mapRefs.world.style.transform = `translate(-50%, -50%) translate(${(s.panX || 0).toFixed(1)}px, ${(s.panY || 0).toFixed(1)}px) scale(${z.toFixed(3)})`;
    mapRefs.world.style.setProperty('--pin-scale', String(1 / z));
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
      start = { x: event.clientX, y: event.clientY, px: slice().panX || 0, py: slice().panY || 0 };
      stage.dataset.dragging = 'true';
      stage.setPointerCapture?.(event.pointerId);
    });
    stage.addEventListener('pointermove', (event) => {
      if (!start) return;
      const scale = stage.getBoundingClientRect().width / stage.offsetWidth || 1;
      slice().panX = start.px + (event.clientX - start.x) / scale;
      slice().panY = start.py + (event.clientY - start.y) / scale;
      applyMapTransform();
    });
    const end = () => {
      if (!start) return;
      start = null;
      stage.dataset.dragging = 'false';
      clampMapPan();
      applyMapTransform();
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('dragstart', (event) => event.preventDefault());
  }
  function setZoom(next) {
    const s = slice();
    s.zoom = clampNum(next, 1, 2.2);
    clampMapPan();
    applyMapTransform();
  }

  /* ── detail column (Home ≥1194) ─────────────────────────────────── */
  function panelEmptyHTML() {
    const s = slice();
    const weekendN = rowsFor(s, { tab: 'weekend' }).length;
    const tonightN = rowsFor(s, { tab: 'tonight', area: 'all' }).length;
    return `<article class="pdetail is-empty" data-panel-empty="true">
      <p class="kicker">Trạng thái trống</p>
      <p class="pdetail-empty">Không có buổi nào trong ${esc(s.area)} tối nay, nên chưa có gì để chọn. Dùng một lối ra ở danh sách bên trái, hoặc hai nút dưới đây.</p>
      <div class="pdetail-actions">
        <button type="button" class="btn-ink" data-tab="weekend">Xem cuối tuần ở ${esc(s.area)} (${weekendN})</button>
        <button type="button" class="btn-line" data-clear="area">Xem tối nay toàn thành phố (${tonightN})</button>
      </div>
    </article>`;
  }
  function panelHTML() {
    const s = slice();
    const rows = scoped(rowsFor(s, { ranked: true }));
    const ev = rows.find((e) => e.id === s.selected) || rows[0] || null;
    if (!ev) return panelEmptyHTML();
    const status = statusOf(ev);
    const n = rows.indexOf(ev) + 1;
    const own = lens() === 'host' && ev.own;
    const saved = lens() !== 'guest' && !own && isSaved(ev);
    const media = ev.photo
      ? `<figure class="pdetail-photo">
          <img src="${ev.photo}" alt="Ảnh cover của ${esc(ev.name)}">
          <span class="pdetail-date"><b>${zoned(ev.startMs).d}</b><span>${WEEK[zoned(ev.startMs).wd]} · ${PAD(zoned(ev.startMs).m)}</span></span>
        </figure>`
      : `<figure class="pdetail-photo pdetail-band" data-status="${status}"><span class="band-stamp">${status === 'cancelled' ? 'ĐÃ HỦY' : 'HẾT CHỖ'}</span></figure>`;
    const stateLine = status === 'cancelled'
      ? `<p class="pdetail-state" data-status="cancelled">Đã hủy ${ev.cancelledHoursAgo || 0} giờ trước · không nhận đặt chỗ. Hoàn tiền ở Trung tâm hoàn tiền.</p>`
      : status === 'soldout'
        ? `<p class="pdetail-state" data-status="soldout">Hết chỗ · nhắn host để vào danh sách chờ.</p>`
        : '';
    /* Only the fixture event leaves for the Event cluster; any other live
       row opens its own sheet here instead of landing on Bữa Chay. */
    const reserveLabel = `${ctaWord(ev)} <span>· ${priceSeats(ev)}</span> ${ICON.arrow}`;
    const actions = status === 'cancelled'
      ? ''
      : status === 'soldout'
        ? `<a class="pdetail-primary" href="../me/index.html#b4" data-cross-cluster="me">Nhắn host ${ICON.arrow}</a>`
        : own
          ? (isFx(ev)
            ? `<a class="pdetail-primary" href="../event/index.html#b11" data-cross-cluster="event">Quản lý sự kiện ${ICON.arrow}</a>`
            : `<a class="pdetail-primary" href="../host/index.html#b1" data-cross-cluster="host">Quản lý buổi của bạn ${ICON.arrow}</a>`)
        : `${isFx(ev)
            ? `<a class="pdetail-primary" href="${reserveHref()}" data-cross-cluster="event">${reserveLabel}</a>`
            : `<button type="button" class="pdetail-primary" data-open-sheet="${ev.id}">${reserveLabel}</button>`}
           <button type="button" class="pdetail-sheet pdetail-save" data-save="${ev.id}">${saved ? 'Đã lưu · bỏ lưu' : 'Lưu'}</button>`;
    return `<article class="pdetail" data-panel-detail="${ev.id}" data-status="${status}">
      <div class="pdetail-head"><p class="kicker">Đang chọn</p><span>${n} / ${rows.length}</span></div>
      ${media}
      <div class="pdetail-body">
        <p class="pdetail-kicker">${esc(TYPES[ev.type].label)} · ${esc(ev.area)}${own ? ' · Bạn tổ chức' : ''}</p>
        <h2 class="pdetail-title">${esc(ev.name)}</h2>
        <p class="pdetail-when"><b>${dayLong(ev.startMs)} · ${timeOf(ev.startMs)} – ${endOf(ev)}${endNextDay(ev)}</b><span>giờ Sài Gòn</span></p>
        <p class="pdetail-price">${price(ev.price)}<span>${ev.price ? ' / vé' : ''}</span></p>
        ${stateLine}
        ${status === 'live' && !own ? `<p class="pdetail-note">${ev.price ? `Giữ ${FX_EVENT.holdMinutes || 30} phút. Chuyển khoản trực tiếp cho host.` : 'Đăng ký miễn phí.'}</p>` : ''}
        ${own ? `<div class="pdetail-host"><b>Bạn tổ chức buổi này</b></div>` : ''}
        ${actions}
      </div>
    </article>`;
  }

  /* ── layer: event sheet + guest prompt ──────────────────────────── */
  function openEvent(id, trigger) {
    const ev = EVENTS.find((e) => e.id === id);
    if (!ev) return;
    lastFocus = trigger || document.activeElement;
    state.sheet = id;
    state.guest = false;
    layerEl.hidden = false;
    screenEl.classList.add('is-locked');
    const status = statusOf(ev);
    const own = lens() === 'host' && ev.own;
    const saved = lens() !== 'guest' && !own && isSaved(ev);
    const stateBlock = status === 'cancelled'
      ? `<p class="ev-state" data-status="cancelled"><b>Đã hủy ${ev.cancelledHoursAgo || 0} giờ trước</b><span>Không nhận đặt chỗ. Hoàn tiền cho khách đã mua vé nằm ở Trung tâm hoàn tiền.</span></p>`
      : status === 'soldout'
        ? `<p class="ev-state" data-status="soldout"><b>Hết chỗ</b><span>Không còn chỗ để giữ. Nhắn host để hỏi danh sách chờ.</span></p>`
        : '';
    /* Only the fixture event links out (reserve → Event #b2 / guest #b9, page → #b1).
       Other rows keep their reserve button here, inert, and get no event-page link. */
    const reserveLabel = `${ctaWord(ev)} · ${priceSeats(ev)} ${ICON.arrow}`;
    const actions = status === 'cancelled'
      ? `<button type="button" class="btn-ink" data-close-layer>Xem buổi khác</button>`
      : status === 'soldout'
        ? `<a class="btn-ink" href="../me/index.html#b4" data-cross-cluster="me">Nhắn host ${ICON.arrow}</a>
           <button type="button" class="btn-line" data-close-layer>Đóng</button>`
        : own
          ? `${isFx(ev)
              ? `<a class="btn-ink" href="../event/index.html#b11" data-cross-cluster="event">Quản lý sự kiện ${ICON.arrow}</a>`
              : `<a class="btn-ink" href="../host/index.html#b1" data-cross-cluster="host">Quản lý buổi của bạn ${ICON.arrow}</a>`}
             <button type="button" class="btn-line" data-close-layer>Đóng</button>`
        : `${isFx(ev)
            ? `<a class="btn-ink" href="${reserveHref()}" data-cross-cluster="event" data-reserve>${reserveLabel}</a>
               <a class="btn-line" href="../event/index.html#b1" data-cross-cluster="event">Xem trang sự kiện</a>`
            : `<button type="button" class="btn-ink" data-reserve aria-disabled="true">${reserveLabel}</button>`}
           <button type="button" class="btn-line" data-sheet-save="${ev.id}">${saved ? 'Đã lưu · bỏ lưu' : 'Lưu sự kiện'}</button>
           <button type="button" class="btn-line" data-close-layer>Đóng</button>`;
    layerEl.innerHTML = `<button type="button" class="ev-scrim" data-close-layer aria-label="Đóng"></button>
      <article class="ev-card" role="dialog" aria-modal="true" aria-labelledby="ev-title" tabindex="-1" data-status="${status}">
        ${ev.photo
          ? `<figure class="ev-photo"><img src="${ev.photo}" alt="Ảnh cover của ${esc(ev.name)}"><button type="button" class="ev-close" data-close-layer aria-label="Đóng">${ICON.close}</button></figure>`
          : `<figure class="ev-photo ev-band" data-status="${status}"><span class="band-stamp">${status === 'cancelled' ? 'ĐÃ HỦY' : 'HẾT CHỖ'}</span><button type="button" class="ev-close" data-close-layer aria-label="Đóng">${ICON.close}</button></figure>`}
        <div class="ev-body">
          <p class="kicker">${esc(TYPES[ev.type].label)} · ${esc(ev.area)}${own ? ' · Bạn tổ chức' : ''}</p>
          <h2 id="ev-title">${esc(ev.name)}</h2>
          <p class="ev-when"><b>${dayLong(ev.startMs)} · ${timeOf(ev.startMs)} – ${endOf(ev)}${endNextDay(ev)}</b><span>giờ Sài Gòn</span></p>
          <p class="ev-price">${price(ev.price)}<span>${ev.price ? ' / vé' : ''}</span></p>
          ${stateBlock}
          <ul class="ev-facts">
            <li><span aria-hidden="true">${ICON.clock}</span><div><b>Giờ</b>${timeOf(ev.startMs)} – ${endOf(ev)}${endNextDay(ev)} · giờ Sài Gòn</div></li>
            <li><span aria-hidden="true">${ICON.pin}</span><div><b>Khu vực</b>${esc(ev.area)}</div></li>
            <li><span aria-hidden="true">${ICON.tag}</span><div><b>Giá</b>${ev.price ? `${price(ev.price)} / vé${status === 'live' ? ` · ${seats(ev)}` : ''} · chuyển khoản trực tiếp cho ${esc(ev.host)}` : `Miễn phí${status === 'live' ? ` · ${seats(ev)}` : ''}`}</div></li>
          </ul>
          <div class="ev-actions">
            ${actions}
          </div>
        </div>
      </article>`;
    layerEl.querySelector('.ev-card')?.focus();
  }
  function openGuest(trigger) {
    lastFocus = trigger || document.activeElement;
    state.guest = true;
    state.sheet = null;
    layerEl.hidden = false;
    screenEl.classList.add('is-locked');
    layerEl.innerHTML = `<button type="button" class="ev-scrim" data-close-layer aria-label="Đóng"></button>
      <article class="ev-card ev-guest" role="dialog" aria-modal="true" aria-labelledby="guest-title" tabindex="-1">
        <div class="ev-body">
          <span class="guest-art" aria-hidden="true">${ICON.heartBig}</span>
          <p class="kicker">Khách · chưa đăng nhập</p>
          <h2 id="guest-title">Lưu sự kiện này</h2>
          <p class="guest-lead">Đăng nhập để lưu sự kiện và xem lại trên mọi thiết bị.</p>
          <ul class="guest-benefits">
            <li><span aria-hidden="true">${ICON.check}</span>Danh sách của bạn đi theo tài khoản, mở lại trên web hay trong ứng dụng</li>
            <li><span aria-hidden="true">${ICON.check}</span>Giữ chỗ trong vài giây, nhận vé QR</li>
            <li><span aria-hidden="true">${ICON.check}</span>Nhắn trực tiếp cho host</li>
          </ul>
          <p class="guest-note">Bạn vẫn xem được Home, Duyệt, Tìm và Bản đồ khi chưa đăng nhập.</p>
          <div class="ev-actions">
            <a class="btn-ink" href="../onboarding/index.html#b8" data-cross-cluster="onboarding">Tiếp tục</a>
            <a class="btn-line" href="../onboarding/index.html#b8" data-cross-cluster="onboarding">Đăng nhập</a>
            <button type="button" class="btn-line" data-close-layer>Để sau</button>
          </div>
        </div>
      </article>`;
    layerEl.querySelector('.ev-card')?.focus();
  }
  function closeLayer() {
    if (layerEl.hidden) return;
    layerEl.hidden = true;
    layerEl.replaceChildren();
    screenEl.classList.remove('is-locked');
    state.sheet = null;
    state.guest = false;
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }

  /* ── state strip ─────────────────────────────────────────────────── */
  function statesHTML() {
    return `<span class="sh-states-label">Trạng thái</span>
      <div class="sh-lens" role="radiogroup" aria-label="Người xem">
        ${Object.entries(LENSES).map(([k, label]) => `<button type="button" role="radio" data-lens="${k}" aria-checked="${lens() === k}">${label}</button>`).join('')}
      </div>
      <span class="sh-states-sep" aria-hidden="true"></span>
      <div class="st-chips" role="group" aria-label="Trạng thái dữ liệu">
        ${STEPS.map((s) => `<button type="button" class="st-chip" data-state-step="${s.n}" aria-current="${currentStep === s.n ? 'page' : 'false'}" aria-label="Bước ${s.n}: ${esc(s.full)}" title="${esc(s.full)}"><b>${s.n}</b>${esc(s.label)}</button>`).join('')}
      </div>`;
  }
  function syncLens() {
    $$('[data-lens]', statesEl).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.lens === lens())));
  }

  /* ── render + paint ──────────────────────────────────────────────── */
  function viewFor(step) {
    if (viewOf(step) === 'home') return homeHTML();
    if (viewOf(step) === 'browse') return browseHTML();
    if (viewOf(step) === 'search') return searchHTML();
    return mapHTML();
  }
  function restoreFocus(key) {
    if (!key) return;
    const el = document.querySelector(`[data-focus-key="${key}"]`);
    if (el) el.focus({ preventScroll: true });
  }
  function centerChips() {
    requestAnimationFrame(() => {
      $$('.chips', mainEl).forEach((row) => {
        const on = $('[aria-pressed="true"]', row);
        if (!on || row.scrollWidth <= row.clientWidth + 1) return;
        const r = on.getBoundingClientRect();
        const rr = row.getBoundingClientRect();
        const target = row.scrollLeft + (r.left - rr.left) - (row.clientWidth - r.width) / 2;
        row.scrollLeft = Math.max(0, Math.min(row.scrollWidth - row.clientWidth, target));
      });
    });
  }
  function afterPaint() {
    centerChips();
    if (viewOf(currentStep) === 'map') {
      layoutMap();
      wireMapDrag();
    }
    if (viewOf(currentStep) === 'search') {
      const input = $('[data-search-input]', mainEl);
      if (input && state.focusSearch) {
        state.focusSearch = false;
        input.focus({ preventScroll: true });
      }
    }
  }
  function paint({ keepScroll = true } = {}) {
    const y = mainEl.scrollTop;
    const focusKey = document.activeElement?.dataset?.focusKey || null;
    const showPanel = panelOn() && HOME_STEPS.includes(currentStep);
    mainEl.dataset.map = viewOf(currentStep) === 'map' ? 'true' : 'false';
    mainEl.innerHTML = viewFor(currentStep);
    panelEl.hidden = !showPanel;
    appEl.dataset.panel = String(showPanel);
    panelEl.innerHTML = showPanel ? panelHTML() : '';
    window.BBDock?.setActive('home');
    if (keepScroll) mainEl.scrollTop = y;
    afterPaint();
    restoreFocus(focusKey);
  }
  const panelOn = () => screenEl.clientWidth >= 1194;
  function render(step) {
    const next = clampNum(Number(step) || 1, 1, STEPS.length);
    currentStep = next;
    appEl.dataset.step = String(next);
    statesEl.innerHTML = statesHTML();
    paint({ keepScroll: false });
    requestAnimationFrame(() => {
      $('.st-chip[aria-current="page"]', statesEl)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }
  function seedStep(n) {
    state.slices[n] = { ...PRESETS[n] };
    state.lens[n] = STEP_LENS[n];
  }
  function openMap() {
    const s = slice();
    state.slices[5] = {
      ...PRESETS[5],
      tab: s.tab,
      type: s.type,
      area: 'all',
      query: s.query,
      mapArea: null,
      sheetOpen: false,
    };
    if (window.BBStage) window.BBStage.go(5);
  }
  function setTab(tab) {
    if (!['foryou', 'tonight', 'weekend'].includes(tab)) return;
    slice().tab = tab;
    paint();
  }
  function setType(type) {
    if (type !== 'all' && !TYPES[type]) return;
    const s = slice();
    s.type = type;
    /* Browse is the type axis: choosing a type widens back to the whole city,
       otherwise type + an empty area would keep producing zero rows. */
    if (viewOf(currentStep) === 'browse') { s.area = 'all'; s.mapArea = null; }
    paint();
  }
  function setArea(area) {
    const s = slice();
    s.area = area === 'all' || ALL_AREAS.includes(area) ? area : 'all';
    s.mapArea = s.area === 'all' ? null : s.area;
    paint();
  }
  function toggleSave(id, trigger) {
    if (lens() === 'guest') { openGuest(trigger); return; }
    state.saved = isSaved({ id }) ? state.saved.filter((x) => x !== id) : [...state.saved, id];
    if (!layerEl.hidden && state.sheet) { openEvent(state.sheet, trigger); return; }
    paint();
  }
  function paintSearch() {
    const results = $('[data-search-results]', mainEl);
    if (results) results.innerHTML = searchResultsHTML();
    const clear = $('[data-search-clear]', mainEl);
    if (clear) clear.hidden = !slice().query;
  }

  /* ── events ──────────────────────────────────────────────────────── */
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-go-step],[data-open-map],[data-open-browse],[data-tab],[data-ev],[data-open-sheet],[data-type],[data-area],[data-clear],[data-clear-all],[data-search-open],[data-sheet-toggle],[data-zoom],[data-map-area],[data-recent],[data-search-clear],[data-map-results],[data-close-layer],[data-save],[data-sheet-save],[data-state-step],[data-lens]');
    if (!el) return;

    if (el.hasAttribute('data-close-layer')) { closeLayer(); return; }
    if (el.hasAttribute('data-lens')) {
      state.lens[currentStep] = el.dataset.lens;
      syncLens();
      paint();
      return;
    }
    if (el.hasAttribute('data-state-step')) {
      const n = Number(el.dataset.stateStep);
      seedStep(n);
      if (window.BBStage) window.BBStage.go(n);
      return;
    }
    if (el.hasAttribute('data-save') || el.hasAttribute('data-sheet-save')) {
      event.preventDefault();
      event.stopPropagation();
      toggleSave(el.dataset.save || el.dataset.sheetSave, el);
      return;
    }
    if (el.hasAttribute('data-search-open')) {
      if (currentStep !== 4) state.slices[4] = { ...PRESETS[4], query: '' };
      state.focusSearch = true;
      if (window.BBStage) window.BBStage.go(4);
      requestAnimationFrame(() => $('[data-search-input]', mainEl)?.focus({ preventScroll: true }));
      return;
    }
    if (el.hasAttribute('data-open-map')) { openMap(); return; }
    if (el.hasAttribute('data-open-browse')) {
      /* Full list: Browse over every area, not the empty-area state #b3 seeds. */
      state.slices[3] = { ...PRESETS[3], area: 'all', type: slice().type };
      if (window.BBStage) window.BBStage.go(3);
      return;
    }
    if (el.hasAttribute('data-zoom')) {
      const s = slice();
      if (el.dataset.zoom === 'in') setZoom((s.zoom || 1) + 0.25);
      if (el.dataset.zoom === 'out') setZoom((s.zoom || 1) - 0.25);
      if (el.dataset.zoom === 'fit') { s.zoom = 1; s.panX = 0; s.panY = 0; clampMapPan(); applyMapTransform(); }
      return;
    }
    if (el.hasAttribute('data-sheet-toggle')) {
      const s = slice();
      s.sheetOpen = !s.sheetOpen;
      const stage = $('[data-map-stage]', screenEl);
      if (stage) stage.dataset.sheetOpen = String(s.sheetOpen);
      el.setAttribute('aria-expanded', String(s.sheetOpen));
      const n = rowsFor(s).filter((ev) => statusOf(ev) !== 'cancelled').length;
      el.textContent = sheetToggleLabel(s.sheetOpen, n);
      return;
    }
    if (el.hasAttribute('data-clear-all')) {
      const s = slice();
      s.type = 'all';
      s.area = 'all';
      s.query = '';
      s.tab = 'foryou';
      s.mapArea = null;
      paint();
      return;
    }
    if (el.hasAttribute('data-clear')) {
      const s = slice();
      const key = el.dataset.clear;
      if (key === 'type') s.type = 'all';
      if (key === 'area') { s.area = 'all'; s.mapArea = null; }
      if (key === 'query') s.query = '';
      if (key === 'tab') s.tab = 'foryou';
      paint();
      return;
    }
    if (el.hasAttribute('data-map-area')) {
      const s = slice();
      s.mapArea = s.mapArea === el.dataset.mapArea ? null : el.dataset.mapArea;
      s.area = s.mapArea || 'all';
      paint();
      const rows = $('[data-sheet-rows]', screenEl);
      if (rows) rows.scrollTop = 0;
      return;
    }
    if (el.hasAttribute('data-recent')) {
      slice().query = el.dataset.recent;
      paint();
      return;
    }
    if (el.hasAttribute('data-search-clear')) {
      slice().query = '';
      const input = $('[data-search-input]', mainEl);
      const results = $('[data-search-results]', mainEl);
      if (input) input.value = '';
      if (results) results.innerHTML = searchResultsHTML();
      el.hidden = true;
      input?.focus({ preventScroll: true });
      return;
    }
    if (el.hasAttribute('data-map-results')) {
      const s = slice();
      state.slices[5] = { ...PRESETS[5], tab: 'foryou', type: 'all', query: s.query, area: 'all', mapArea: null, sheetOpen: false };
      if (window.BBStage) window.BBStage.go(5);
      return;
    }
    if (el.hasAttribute('data-tab')) { setTab(el.dataset.tab); return; }
    if (el.hasAttribute('data-type')) {
      if (currentStep === 4 || currentStep === 5) {
        const target = state.slices[3];
        target.type = el.dataset.type;
        target.area = 'all';
        target.query = '';
        if (window.BBStage) window.BBStage.go(3);
        return;
      }
      setType(el.dataset.type);
      return;
    }
    if (el.hasAttribute('data-area')) {
      if (currentStep === 4 || currentStep === 5) {
        const target = state.slices[3];
        target.area = el.dataset.area;
        target.query = '';
        if (window.BBStage) window.BBStage.go(3);
        return;
      }
      setArea(el.dataset.area);
      return;
    }
    if (el.hasAttribute('data-open-sheet')) { openEvent(el.dataset.openSheet, el); return; }
    if (el.hasAttribute('data-ev')) {
      if (HOME_STEPS.includes(currentStep) && screenEl.clientWidth >= 1194) {
        slice().selected = el.dataset.ev;
        paint();
        return;
      }
      openEvent(el.dataset.ev, el);
      return;
    }
    if (el.hasAttribute('data-go-step')) {
      const n = Number(el.dataset.goStep);
      if (n === 5) { openMap(); return; }
      if (window.BBStage) window.BBStage.go(n);
    }
  });

  document.addEventListener('input', (event) => {
    const input = event.target.closest?.('[data-search-input]');
    if (!input) return;
    slice().query = input.value.slice(0, 60);
    paintSearch();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !layerEl.hidden) { event.preventDefault(); closeLayer(); return; }
    const card = event.target.closest?.('.row-card[data-ev]');
    if (card && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      if (HOME_STEPS.includes(currentStep) && screenEl.clientWidth >= 1194) {
        slice().selected = card.dataset.ev;
        paint();
      } else {
        openEvent(card.dataset.ev, card);
      }
      return;
    }
    const input = event.target.closest?.('[data-search-input]');
    if (input) {
      if (event.key === 'Enter') { event.preventDefault(); return; }
      if (event.key !== 'Escape') return;
      event.preventDefault();
      if (input.value) {
        slice().query = '';
        input.value = '';
        paintSearch();
        const clear = $('[data-search-clear]', mainEl);
        if (clear) clear.hidden = true;
        input.focus({ preventScroll: true });
      } else if (window.BBStage) {
        window.BBStage.go(1);
      }
      return;
    }
    const tab = event.target.closest?.('.dsc-tab[data-tab]');
    if (tab && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      event.preventDefault();
      const tabs = $$('.dsc-tab[data-tab]', mainEl);
      const i = tabs.indexOf(tab);
      const next = tabs[(i + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next?.focus();
      next?.click();
    }
  });

  let lastWide = panelOn();
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => {
      const wide = panelOn();
      if (wide !== lastWide) {
        lastWide = wide;
        paint();
      } else if (viewOf(currentStep) === 'map') {
        layoutMap();
      }
    }).observe(screenEl);
  }
  window.addEventListener('resize', () => {
    if (viewOf(currentStep) === 'map') layoutMap();
  });

  /* Header icons come from the same shared set (20 nav, 12 for the area meta). */
  $$('[data-icon]').forEach((el) => {
    el.outerHTML = window.BBIcon(el.dataset.icon, Number(el.dataset.iconSize) || 20);
  });

  window.bbScreen = {
    steps: STEPS.length,
    render,
    reset() {
      state = fresh();
      closeLayer();
      mapRefs = null;
    },
  };
})();
