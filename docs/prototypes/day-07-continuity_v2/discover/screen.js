/* Cụm Khám phá · Ngày 5/8 · 2026-12-02
The same seven V3 states and the same nine records, now under a role lens:

     role      who is looking                         one visible difference
     guest     no account                             can browse; save and reserve say why
     member    signed in                              saves, holds a seat
     host      organises the seven Nhà Chung events   manage strip; own events have no heart
     manager   project team · Manager                 team strip; edit work, not price
     finance   project team · Finance                 team strip; money and door, not copy
     lane      project team · Lane lead               team strip; check-in, not price
     helper    project team · Helper                  team strip; view + delegated check-in
     admin     banbe                                  all records; remove with a reason, gated

   The seven V3 states keep their order, URLs, copy and data. Roles only add a
   text layer and gates; nothing is hidden behind a colour. The nine records and
   the fixed clock are the day-04 fixture, read 2026-11-27.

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
  /* Ngày 4 · nhịp đã chốt (decisions/day-04.json: dis-motion = stagger 40ms).
     All values are milliseconds; the CSS mirrors them one-for-one. */
  const MOTION = { enter: 220, stagger: 40, tab: 120, press: 90, card: 140, sheetIn: 240, sheetOut: 180, map: 180 };
  const prefersReduced = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TYPES = {
    supper: { label: 'Supper club', ink: '#6b6357' },
    music: { label: 'Nhạc', ink: '#6b6357' },
    gallery: { label: 'Phòng tranh', ink: '#6b6357' },
    fashion: { label: 'Thời trang', ink: '#6b6357' },
    popup: { label: 'Pop-up', ink: '#6b6357' },
  };
  const TYPE_ORDER = ['supper', 'music', 'gallery', 'fashion', 'popup'];
  const INTERESTS = ['supper', 'music', 'gallery'];
  /* Ngày 7: onboarding carries the chosen taste in ?types=. It re-ranks For You
     only; the type filter itself stays where the reader left it. */
  const TASTE_PARAM = new URLSearchParams(location.search).get('types');
  const TASTE = TASTE_PARAM ? TASTE_PARAM.split(',').filter((k) => TYPES[k]) : INTERESTS;
  /* v2 journeys: a taste that really came from the URL (onboarding → Khám phá). Only then does the
     feed put matching types first and label them; without ?types= nothing changes. */
  const JOURNEY_FORYOU = new URLSearchParams(location.search).get('foryou') === '1';
  const TASTE_URL = TASTE_PARAM ? TASTE_PARAM.split(',').filter((k) => TYPES[k]) : [];
  const TASTE_ON = TASTE_URL.length > 0;

  /* Seven production rows: id, name, type, area, coords, start (UTC), end,
     price_vnd in đồng (minor-unit column read as VND), cover. All status=live,
     visibility=public, organizer org_a96236c5 ("Nhà Chung"). Read 2026-11-27. */
  const LIVE = [
    { id: 'chophien', name: 'Chợ Phiên Sân Thượng', type: 'popup', area: 'Quận 1', lat: 10.771408, lng: 106.698212, start: '2026-11-28T09:00:00Z', end: '', price: 0, photo: 'photos/DSCF7597.jpg' },
    { id: 'bunchay', name: 'Bữa Chay Sân Gạch', type: 'supper', area: 'Quận 10', lat: 10.773418, lng: 106.667932, start: '2026-11-28T11:30:00Z', end: '21:00', price: 380000, photo: 'photos/DSCF6107.jpg' },
    { id: 'saxsang', name: 'Sax Buổi Sáng', type: 'music', area: 'Thảo Điền', lat: 10.803116, lng: 106.735408, start: '2026-11-29T03:00:00Z', end: '12:00', price: 150000, photo: 'photos/DSCF4282.jpg' },
    { id: 'tranhtoi', name: 'Trăng Tối Acoustic', type: 'music', area: 'Quận 1', lat: 10.776884, lng: 106.700512, start: '2026-11-30T13:00:00Z', end: '22:30', price: 220000, photo: 'photos/DSCF4212.jpg', dispute: true },
    { id: 'gomxanh', name: 'Gốm Xanh Biên Hoà', type: 'gallery', area: 'Quận 1', lat: 10.774188, lng: 106.693448, start: '2026-12-01T11:00:00Z', end: '21:00', price: 120000, photo: 'photos/DSCF2539.jpg' },
    { id: 'phimcu', name: 'Phim Cũ, Ảnh Mới', type: 'gallery', area: 'Quận 5', lat: 10.754812, lng: 106.666704, start: '2026-12-02T10:00:00Z', end: '21:00', price: 90000, photo: 'photos/DSCF2023.jpg' },
    { id: 'maydo', name: 'Một Buổi May Đo', type: 'fashion', area: 'Bình Thạnh', lat: 10.802884, lng: 106.709516, start: '2026-12-03T08:00:00Z', end: '18:00', price: 650000, photo: 'photos/DSCF4254.jpg' },
  ].map((ev) => ({ ...ev, status: 'live', host: 'Nhà Chung', own: true, source: 'production' }));

  /* Two catalogue rows with the app's own closed states. They have no cover in
     this repo; their card is a status band rather than another event's photo.
     fanci: STATUS.soldOut; bandai: STATUS.cancelled + cancelledHoursAgo 5. */
  const CLOSED = [
    { id: 'fanci', name: 'Fanci: Đêm Thử Đồ', type: 'fashion', area: 'Quận 1', lat: 10.7769, lng: 106.7009, start: '2026-11-29T12:00:00Z', end: '', price: 500000, photo: 'photos/DSCF4254.jpg', status: 'live', soldOut: true, host: 'Fanci Club', own: false, source: 'catalogue' },
    { id: 'bandai', name: 'Bàn Dài №4', type: 'supper', area: 'Thảo Điền', lat: 10.8033, lng: 106.7378, start: '2026-11-30T12:00:00Z', end: '', price: 1200000, photo: null, status: 'cancelled', cancelledHoursAgo: 5, host: 'Bàn Dài', own: false, source: 'catalogue' },
  ];

  const OWN_N = LIVE.length;
  const EVENTS = [...LIVE, ...CLOSED].map((ev) => ({ ...ev, startMs: Date.parse(ev.start) }));
  const OPEN_N = EVENTS.filter((ev) => ev.status !== 'cancelled' && !ev.soldOut).length;
  const AREA_ZERO = 'Gò Vấp'; // real app area (src/data/events.js AREA_COORDS), no event this week
  const AREA_COORDS = { 'Gò Vấp': { lat: 10.8386, lng: 106.6652 } };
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
  function dayKey(ms) {
    const z = zoned(ms);
    return `${z.y}-${PAD(z.m)}-${PAD(z.d)}`;
  }
  const timeOf = (ms) => { const z = zoned(ms); return `${PAD(z.h)}:${PAD(z.min)}`; };
  const dayShort = (ms) => { const z = zoned(ms); return `${WEEK[z.wd]} ${PAD(z.d)}.${PAD(z.m)}`; };
  /* One date format in the whole cluster: T7 28.11. */
  const dayLong = dayShort;
  const TOMORROW_KEY = dayKey(MIDNIGHT + DAY + 12 * 3600000);
  /* Day label for list headings and chips: Hôm nay · Mai · T4 2.12 */
  const dayName = (ms) => {
    const key = dayKey(ms);
    if (key === TODAY_KEY) return 'Hôm nay';
    if (key === TOMORROW_KEY) return 'Mai';
    const z = zoned(ms);
    return dayShort(ms);
  };
  const endOf = (ev) => (ev.end ? ev.end.slice(0, 5) : 'kết thúc mở');
  const endNextDay = (ev) => (ev.end && ev.end.slice(0, 5) < timeOf(ev.startMs) ? ' (hôm sau)' : '');
  const price = (v) => (v === 0 ? 'Miễn phí' : `${new Intl.NumberFormat('vi-VN').format(v)}₫`);
  const count = (n) => NUM_WORD[n] || String(n);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  /* Seats: only the fixture event has a real capacity; the rest say "Còn chỗ", never a made-up number. */
  const isFx = (ev) => ev.id === FX_EVENT.id;
  const seats = (ev) => (isFx(ev) && FX_EVENT.capacity ? `còn ${FX_EVENT.capacity} chỗ` : 'Còn chỗ');
  const priceSeats = (ev) => `${price(ev.price)} · ${seats(ev)}`;
  const ctaWord = (ev) => (ev.price ? 'Giữ chỗ' : 'Đăng ký');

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
    tonight: 'Tối nay · 17:00 hôm nay – 04:00 mai',
    weekend: 'Cuối tuần · T6 17:00 – T2 00:00',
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
    const list = activeEvents()
      .filter((ev) => inTab(ev, tab))
      .filter((ev) => type === 'all' || ev.type === type)
      .filter((ev) => area === 'all' || ev.area === area)
      .filter((ev) => matchesQuery(ev, query))
      .sort((a, b) => a.startMs - b.startMs);
    if (!ranked || tab !== 'foryou') return list;
    return list.slice().sort((a, b) => {
      const day = dayKey(a.startMs).localeCompare(dayKey(b.startMs));
      if (day) return day;
      const ma = TASTE.includes(a.type) ? 0 : 1;
      const mb = TASTE.includes(b.type) ? 0 : 1;
      return ma - mb || a.startMs - b.startMs;
    });
  }
  const statusOf = (ev) => (ev.status === 'cancelled' ? 'cancelled' : ev.soldOut ? 'soldout' : 'live');
  const statusLabel = (ev) => (statusOf(ev) === 'cancelled' ? 'Đã huỷ' : statusOf(ev) === 'soldout' ? 'Hết chỗ' : 'Đang mở');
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
    { n: 1, label: 'Khám phá', full: 'Khám phá · khách · tuần này', view: 'home', lens: 'guest' },
    { n: 2, label: 'Tối nay', full: 'Tối nay trống · Thảo Điền', view: 'home', lens: 'guest' },
    { n: 3, label: 'Khu vực', full: 'Duyệt · Gò Vấp trống', view: 'browse', lens: 'member' },
    { n: 4, label: 'Tìm', full: 'Tìm “jazz” · 0 kết quả', view: 'search', lens: 'member' },
    { n: 5, label: 'Bản đồ', full: 'Bản đồ · Gò Vấp · 0 pin', view: 'map', lens: 'member' },
    { n: 6, label: 'Đã lưu', full: 'Khám phá · thành viên · 2 buổi đã lưu', view: 'home', lens: 'member' },
    { n: 7, label: 'Host', full: `Khám phá · host · ${OWN_N} buổi của bạn`, view: 'home', lens: 'host' },
  ];
  const PRESETS = {
    1: { tab: 'foryou', type: 'all', area: 'all', query: '', mapArea: null, selected: 'bunchay', sheetOpen: false },
    2: { tab: 'tonight', type: 'all', area: 'Thảo Điền', query: '', mapArea: null, selected: null, sheetOpen: false },
    3: { tab: 'foryou', type: 'all', area: AREA_ZERO, query: '', mapArea: null, selected: null, sheetOpen: false },
    4: { tab: 'foryou', type: 'all', area: 'all', query: 'jazz', mapArea: null, selected: null, sheetOpen: false },
    5: { tab: 'foryou', type: 'all', area: AREA_ZERO, query: '', mapArea: AREA_ZERO, selected: null, sheetOpen: true },
    6: { tab: 'foryou', type: 'all', area: 'all', query: '', mapArea: null, selected: 'bunchay', sheetOpen: false },
    7: { tab: 'foryou', type: 'all', area: 'all', query: '', mapArea: null, selected: 'bunchay', sheetOpen: false },
  };
  /* Ngày 5 · lớp vai. One sentence per role, not a colour. */
  const ROLES = {
    guest: { label: 'Khách', group: 'Cá nhân', short: 'chỉ xem; giữ chỗ cần tài khoản', map: 'chỉ xem' },
    member: { label: 'Thành viên', group: 'Cá nhân', short: 'lưu, giữ chỗ; sửa khi là host', map: 'lưu được' },
    host: { label: 'Host', group: 'Cá nhân', short: 'sửa buổi mình; không tự lưu buổi mình', map: `${OWN_N} buổi` },
    manager: { label: 'Manager', group: 'Đội dự án', short: 'sửa việc đội; không sửa giá', map: 'đội dự án' },
    finance: { label: 'Finance', group: 'Đội dự án', short: 'xác nhận tiền vào, cửa vào; hoàn tiền cần Host duyệt', map: 'đội dự án' },
    lane: { label: 'Lane lead', group: 'Đội dự án', short: 'quét cổng khu mình; không sửa giá', map: 'đội dự án' },
    helper: { label: 'Helper', group: 'Đội dự án', short: 'quét cổng khi được cấp', map: 'đội dự án' },
    admin: { label: 'Admin', group: 'banbe', short: 'xem tất cả; gỡ có điều kiện', map: '9 bản ghi' },
  };
  const ROLE_ORDER = ['guest', 'member', 'host', 'manager', 'finance', 'lane', 'helper', 'admin'];
  const CAPS = [
    { key: 'view', label: 'Xem' },
    { key: 'save', label: 'Lưu' },
    { key: 'buy', label: 'Mua' },
    { key: 'edit', label: 'Sửa' },
    { key: 'remove', label: 'Remove' },
  ];
  /* xem · lưu · mua · sửa · remove — the five words the mission asked for. */
  const MATRIX = {
    guest: ['Có', 'Không', 'Không', 'Không', 'Không'],
    member: ['Có', 'Có', 'Có', 'Không', 'Không'],
    host: ['Có', 'Có*', 'Có', 'Có*', 'Không'],
    manager: ['Có', 'Có', 'Có', 'Có*', 'Không'],
    finance: ['Có', 'Có', 'Có', 'Có*', 'Không'],
    lane: ['Có', 'Có', 'Có', 'Có*', 'Không'],
    helper: ['Có', 'Có', 'Có', 'Không', 'Không'],
    admin: ['Có', 'Có', 'Có', 'Có', 'Có ĐK'],
  };
  const CAP_DETAIL = {
    guest: {
      view: ['Được', `${OPEN_N} buổi đang mở, buổi hết chỗ xếp cuối; buổi đã huỷ không hiện.`],
      save: ['Không', 'Cần tài khoản: danh sách đã lưu đi theo tài khoản.'],
      buy: ['Không', 'Cần tài khoản để giữ chỗ và nhận vé QR.'],
      edit: ['Không', 'Chỉ host của buổi sửa được nội dung, giá và đội.'],
      remove: ['Không', 'Chỉ admin được remove, và chỉ khi không còn vé.'],
    },
    member: {
      view: ['Được', `${OPEN_N} buổi đang mở, buổi hết chỗ xếp cuối; buổi đã huỷ không hiện.`],
      save: ['Được', '2 buổi đang lưu; tim đổi tại chỗ, có Hoàn tác.'],
      buy: ['Được', 'Giữ 30 phút, chuyển khoản trực tiếp cho host.'],
      edit: ['Không', 'Chỉ host của buổi sửa được; thành viên không có quyền host.'],
      remove: ['Không', 'Chỉ admin được remove.'],
    },
    host: {
      view: ['Được', `${OWN_N} buổi bạn tổ chức, 2 buổi hôm nay.`],
      save: ['Có*', 'Được với buổi người khác; không tự lưu buổi mình tổ chức.'],
      buy: ['Được', 'Mua buổi của người khác; buổi mình tổ chức thì quản lý.'],
      edit: ['Có*', `Nội dung, giá, thời gian và đội của ${OWN_N} buổi bạn tổ chức.`],
      remove: ['Không', 'Host huỷ buổi (có hoàn tiền); chỉ admin remove.'],
    },
    manager: {
      view: ['Được', `${OWN_N} buổi của dự án Nhà Chung.`],
      save: ['Được', 'Được với buổi ngoài dự án; không lưu hộ buổi của dự án.'],
      buy: ['Được', 'Mua buổi ngoài dự án; buổi của dự án mở Bàn làm việc của buổi.'],
      edit: ['Có*', 'Việc đội, mô tả đội và lời mời. Giá, nội dung và thời gian do host.'],
      remove: ['Không', 'Chỉ admin remove; Manager không xoá buổi.'],
    },
    finance: {
      view: ['Được', `${OWN_N} buổi của dự án, gồm tiền và cửa vào.`],
      save: ['Được', 'Được với buổi ngoài dự án.'],
      buy: ['Được', 'Mua buổi ngoài dự án; tiền của dự án ở Tiền & cửa.'],
      edit: ['Có*', 'Xác nhận tiền vào, hoàn tiền và cửa vào. Không sửa nội dung buổi.'],
      remove: ['Không', 'Chỉ admin remove; Finance không xoá buổi.'],
    },
    lane: {
      view: ['Được', `${OWN_N} buổi của dự án, gồm lane của bạn.`],
      save: ['Được', 'Được với buổi ngoài dự án.'],
      buy: ['Được', 'Mua buổi ngoài dự án.'],
      edit: ['Có*', 'Check-in lane của bạn trong ngày diễn ra. Không sửa giá hay nội dung.'],
      remove: ['Không', 'Chỉ admin remove.'],
    },
    helper: {
      view: ['Được', `${OWN_N} buổi của dự án.`],
      save: ['Được', 'Được với buổi ngoài dự án.'],
      buy: ['Được', 'Mua buổi ngoài dự án.'],
      edit: ['Không', 'Chỉ check-in khi Lane lead giao; không sửa nội dung hay giá.'],
      remove: ['Không', 'Chỉ admin remove.'],
    },
    admin: {
      view: ['Được', '9 bản ghi toàn hệ thống, gồm đã huỷ; remove cũng thấy.'],
      save: ['Được', 'Lưu như một tài khoản cá nhân.'],
      buy: ['Được', 'Hỗ trợ khách giữ chỗ; vé về tài khoản khách.'],
      edit: ['Được', 'Mọi buổi, có ghi lý do và lịch sử.'],
      remove: ['Có ĐK', 'Chặn khi còn vé đang giữ, hoàn tiền hoặc tranh chấp; cần lý do.'],
    },
  };
  const STEP_LENS = Object.fromEntries(STEPS.map((s) => [s.n, s.lens]));

  const fresh = () => {
    const slices = {};
    STEPS.forEach((s) => { slices[s.n] = { ...PRESETS[s.n] }; });
    return { lens: { ...STEP_LENS }, slices, saved: ['bunchay', 'saxsang'], sheet: null, guest: false, typeOpen: false, areaMenu: false, quickMenu: false, folded: false, removed: [], notice: null };
  };
  let state = fresh();
  /* ?map=all (from Onboarding "Mở bản đồ"): open the map over every area, not the empty-area preset. */
  if (new URLSearchParams(location.search).get('map') === 'all') {
    state.slices[5] = { ...PRESETS[5], area: 'all', mapArea: null, sheetOpen: false };
  }
  /* ?role= is a review aid for the four-frame captures; #bN stays the only public deep link. */
  const ROLE_PARAM = new URLSearchParams(location.search).get('role');
  if (ROLE_PARAM && ROLES[ROLE_PARAM]) {
    STEPS.forEach((s) => { state.lens[s.n] = ROLE_PARAM; });
  }
  let currentStep = 1;
  let lastFocus = null;

  const screenEl = document.getElementById('bb-screen');
  const layerEl = document.querySelector('[data-layer]');
  const appEl = document.querySelector('.sh-app');
  const mainEl = document.querySelector('[data-main]');
  const topEl = document.querySelector('[data-top]');
  const statesEl = document.querySelector('[data-states]');
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const slice = () => state.slices[currentStep];
  const lens = () => state.lens[currentStep];
  const role = () => state.lens[currentStep] || 'guest';
  const roleMeta = () => ROLES[role()];
  const isGuest = () => role() === 'guest';
  const isHost = () => role() === 'host';
  const isTeam = () => ['manager', 'finance', 'lane', 'helper'].includes(role());
  const isAdmin = () => role() === 'admin';
  /* A cancelled event is a dead end in discovery: only the admin audit still lists it. */
  const activeEvents = () => EVENTS.filter((ev) => !state.removed.includes(ev.id) && (ev.status !== 'cancelled' || isAdmin()));
  const isSaved = (ev) => state.saved.includes(ev.id);
  const scoped = (list) => list.filter((ev) => ((isHost() || isTeam()) ? ev.own : true));
  const roleTag = (ev) => {
    if (isAdmin()) return 'Duyệt & gỡ';
    if (!ev.own) return '';
    if (isHost()) return 'Của bạn';
    if (isTeam()) return 'Của đội';
    return '';
  };
  const removeBlock = (ev) => {
    if (ev.id === FX_EVENT.id) return `1 vé đang giữ đến ${FX.holdUntilText || '12:30'}`;
    if (ev.dispute) return '1 tranh chấp đang mở';
    if (ev.soldOut) return 'Đã bán vé (hết chỗ)';
    if (ev.status === 'cancelled') return 'Đã huỷ · hoàn tiền có thể còn mở';
    return '';
  };
  const stepMeta = (n) => STEPS.find((s) => s.n === n) || STEPS[0];
  const viewOf = (n) => stepMeta(n).view;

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
    match: I('star', 12),
    down: I('down', 16),
    check: I('check', 12),
    savedMeta: I('heart', 12),
    host: I('calendar', 16),
    clock: I('clock', 12),
    tag: I('tag', 12),
    heart: I('heart', 20),
    heartFill: I('heart', 20).replace('fill="none"', 'fill="currentColor"'),
    heartBig: I('heart', 20),
    heartInline: I('heart', 16),
    heartInlineFill: I('heart', 16).replace('fill="none"', 'fill="currentColor"'),
    account: I('account', 20),
    /* BBIcon has no gear: one outline gear, stroke 1.8 like the shared set. */
    gear: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  };
  const G = {
    all: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
    supper: ['M7 3v7a2 2 0 0 0 4 0V3', 'M9 10v11', 'M16 3c-1.7 1.2-2.5 3.3-2.5 6.2V13H17V3', 'M17 13v8'],
    music: ['M9 18V5.5l11-2v12', 'M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18z', 'M20 15.5a2.5 2.5 0 1 1-2.5-2.5 2.5 2.5 0 0 1 2.5 2.5z'],
    gallery: ['M4 5h16v14H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5L20 17.5', 'M15.5 9.5h.01'],
    fashion: ['M12 6.5a1.8 1.8 0 1 1 1.8-1.8c0 1.2-1.8 1.6-1.8 3', 'M12 7.7 3.6 14.2c-.8.6-.4 1.8.6 1.8h15.6c1 0 1.4-1.2.6-1.8L12 7.7'],
    popup: ['M3 10l2-5h14l2 5', 'M3 10c0 1.4 1.3 2.5 3 2.5S9 11.4 9 10c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5', 'M5 12.5V20h14v-7.5', 'M10 20v-4.5h4V20'],
  };
  const glyph = (type, size = 14) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${(G[type] || G.supper).map((d) => `<path d="${d}"/>`).join('')}</svg>`;

  /* ── links ───────────────────────────────────────────────────────── */
  /* Cross-cluster links keep ?embed=1 so a frame inside the review stage stays a frame. */
  const EMBED = new URLSearchParams(location.search).get('embed') === '1';
  const link = (path, hash = '') => `${path}${EMBED ? '?embed=1' : ''}${hash}`;
  /* A sibling cluster from Ngày 5 may not be built yet. Every cross-cluster link carries
     the real app address; one click probes the local file and falls back with the label
     "app thật" instead of landing on a 404. The probe is on click, not on load, so a
     missing sibling does not pollute the console of a page that never asks for it. */
  const APP = {
    onboarding: 'https://www.banbe.app/welcome',
    event: 'https://www.banbe.app/event/bunchay',
    me: 'https://www.banbe.app/schedule',
    host: 'https://www.banbe.app/projects',
    admin: 'https://www.banbe.app/admin/events/manage',
  };
  const cross = (cluster, path, hash = '') => `href="${link(path, hash)}" data-cross-cluster="${cluster}" data-app-fallback="${APP[cluster]}"`;
  const LOGIN_HREF = () => link('../onboarding/index.html', '#b8');
  /* Bữa Chay is the only record with an Event page in this prototype:
     guest #b9, member #b1, host #b11. Every other card opens the quick sheet. */
  const evHref = () => {
    const query = new URLSearchParams({ from: 'discover', fb: String(currentStep), event: FX_EVENT.id });
    if (EMBED) query.set('embed', '1');
    return `../event/index.html?${query}${lens() === 'guest' ? '#b9' : lens() === 'host' ? '#b11' : '#b1'}`;
  };
  function goEventPage() {
    const href = evHref();
    fetch(href, { method: 'HEAD' })
      .then((response) => { window.location.href = response.ok ? href : APP.event; })
      .catch(() => { window.location.href = APP.event; });
  }
  function fallbackLink(linkEl) {
    const app = linkEl.dataset.appFallback;
    if (!app) return;
    linkEl.href = app;
    linkEl.removeAttribute('target');
    linkEl.rel = 'noreferrer';
    if (!linkEl.querySelector('.bb-fallback')) {
      const badge = document.createElement('span');
      badge.className = 'bb-fallback';
      badge.textContent = 'app thật';
      linkEl.append(badge);
    }
    /* Same tab, after an async probe: window.open here is blocked as a pop-up. */
    window.location.href = app;
  }
  function openCrossLink(linkEl) {
    const href = linkEl.getAttribute('href');
    if (!href || !linkEl.dataset.appFallback) return;
    fetch(href, { method: 'HEAD' })
      .then((response) => {
        if (response.ok) window.location.href = href;
        else fallbackLink(linkEl);
      })
      .catch(() => fallbackLink(linkEl));
  }

  /* ── shared partials ─────────────────────────────────────────────── */
  const sectionTitle = (text, n) => `<h2 class="sec-title">${text}${n ? `<span class="n">${n}</span>` : ''}</h2>`;
  const nearestRows = (n) => scoped(activeEvents().filter((ev) => ev.startMs >= NOW && statusOf(ev) === 'live'))
    .sort((a, b) => a.startMs - b.startMs)
    .slice(0, n);
  const nearestHTML = (n = 3) => {
    const rows = nearestRows(n);
    if (!rows.length) return '';
    return `<section class="nearest" aria-label="Sắp diễn ra">
      ${sectionTitle('Sắp diễn ra')}
      <div class="rows">${rows.map((ev) => rowHTML(ev, { day: true })).join('')}</div>
    </section>`;
  };
  /* Empty state: one sentence, one primary (the best way out), one quiet link. */
  const art = (kind, cls) => (window.BB_LINEART ? window.BB_LINEART.svg(kind, cls) : '');
  const emptyHTML = ({ title, primary, secondary = '', scene = '', moment = '' }) => `<section class="empty" data-empty="true">
      ${moment ? `<div data-nonla-moment="${moment}" data-size="md"></div>` : scene ? `<div class="empty-art">${art(scene)}</div>` : ''}
      <p class="empty-title">${title}</p>
      <div class="empty-actions">${primary}${secondary}</div>
    </section>`;

  function typeRowHTML({ allAreas = false } = {}) {
    const s = slice();
    const base = scoped(rowsFor(s, { type: 'all', query: '', ...(allAreas ? { area: 'all' } : {}) }));
    const counts = {};
    base.forEach((ev) => { counts[ev.type] = (counts[ev.type] || 0) + 1; });
    const shown = TYPE_ORDER.filter((k) => counts[k]);
    return `<div class="chips" role="group" aria-label="Loại sự kiện">
      <button type="button" class="chip" data-type="all" aria-pressed="${s.type === 'all'}">Tất cả<span class="n">${base.length}</span></button>
      ${shown.map((k) => `<button type="button" class="chip" data-type="${k}" aria-pressed="${s.type === k}">${glyph(k, 16)}${TYPES[k].label}<span class="n">${counts[k]}</span></button>`).join('')}
    </div>`;
  }
  /* 72px type strip between the pager and the list: only types that have events. */
  function typeStripHTML() {
    const s = slice();
    const base = scoped(rowsFor(s, { type: 'all', query: '' }));
    const counts = {};
    base.forEach((ev) => { counts[ev.type] = (counts[ev.type] || 0) + 1; });
    const shown = TYPE_ORDER.filter((k) => counts[k]);
    if (!shown.length && s.type === 'all') return '';
    const tile = (k, label, n) => `<button type="button" class="tile" data-type="${k}" aria-pressed="${s.type === k}">${glyph(k, 20)}<span class="tile-text"><b>${label}</b><span class="n">${n} buổi</span></span></button>`;
    return `<div class="tstrip" role="group" aria-label="Theo loại">
      ${tile('all', 'Tất cả', base.length)}
      ${shown.map((k) => tile(k, TYPES[k].label, counts[k])).join('')}
    </div>`;
  }
  function areaRowHTML() {
    const s = slice();
    const base = rowsFor(s, { type: 'all', area: 'all', query: '' });
    const counts = {};
    base.forEach((ev) => { counts[ev.area] = (counts[ev.area] || 0) + 1; });
    return `<div class="chips" role="group" aria-label="Khu vực">
      <button type="button" class="chip" data-area="all" aria-pressed="${s.area === 'all'}">Mọi khu vực<span class="n">${base.length}</span></button>
      ${ALL_AREAS.map((a) => `<button type="button" class="chip" data-area="${esc(a)}" aria-pressed="${s.area === a}">${esc(a)}<span class="n">${counts[a] || 0}</span></button>`).join('')}
    </div>`;
  }
  function hostStrip() {
    const mine = activeEvents().filter((ev) => ev.own);
    const today = mine.filter((ev) => dayKey(ev.startMs) === TODAY_KEY);
    return `<div class="host-strip" data-host-strip data-role="host">
      <b>Bạn là host · Nhà Chung</b>
      <span>${mine.length} buổi đang mở trong tuần này · ${today.length} buổi hôm nay</span>
      <a class="host-link" ${cross('host', '../host/index.html', '#b1')}>Quản lý buổi của bạn ${ICON.arrow}</a>
    </div>`;
  }
  /* The four team roles share the project but not the pen: each strip names the project scope
     and the line it may cross. Same paper card as the host strip, so the grammar does not move. */
  function teamStrip() {
    const mine = activeEvents().filter((ev) => ev.own);
    const today = mine.filter((ev) => dayKey(ev.startMs) === TODAY_KEY);
    const copy = {
      manager: ['Sửa việc đội, mô tả đội và lời mời. Giá, nội dung và thời gian do host.', '#b6', 'Mở Bàn làm việc'],
      finance: ['Xác nhận tiền vào, hoàn tiền và cửa vào. Không sửa nội dung buổi.', '#b4', 'Mở Tiền & cửa'],
      lane: ['Check-in lane của bạn trong ngày diễn ra. Không sửa giá hay nội dung.', '#b6', 'Mở đội & quyền'],
      helper: ['Chỉ xem. Check-in khi Lane lead giao, không sửa gì.', '#b6', 'Mở đội & quyền'],
    }[role()];
    return `<div class="host-strip team-strip" data-team-strip data-role="${role()}">
      <b>Dự án Nhà Chung</b>
      <span>${mine.length} buổi của dự án, ${today.length} buổi hôm nay. ${copy[0]}</span>
      <a class="host-link" ${cross('host', '../host/index.html', copy[1])}>${copy[2]} ${ICON.arrow}</a>
    </div>`;
  }
  function adminStrip() {
    const all = activeEvents();
    const blocked = all.filter((ev) => removeBlock(ev));
    const names = blocked.slice(0, 2).map((ev) => ev.name).join(', ');
    return `<div class="host-strip admin-strip" data-admin-strip data-role="admin">
      <b>Quản trị banbe</b>
      <span>${all.length} bản ghi toàn hệ thống. ${blocked.length ? `${blocked.length} thao tác gỡ đang chặn (${esc(names)})` : 'Không thao tác gỡ nào bị chặn'}. Mọi thao tác gỡ cần lý do.</span>
      <a class="host-link" ${cross('admin', '../host/index.html', '#b5')}>Quản lý sự kiện ${ICON.arrow}</a>
    </div>`;
  }
  function noticeHTML() {
    if (!state.notice) return '';
    return `<div class="role-notice" role="status">
      <span>${esc(state.notice.text)}</span>
      <button type="button" class="rb-link" data-undo-remove>Hoàn tác</button>
    </div>`;
  }
  /* The role band is the one place the role is named on every screen. It is text first:
     the label, the one-line right it has, and a real link to the five-word table. */
  function roleBandHTML() {
    const meta = roleMeta();
    return `<div class="roleband rb-band" data-roleband data-role="${role()}">
      <span class="rb-band-id"><span class="rb-band-k">Vai ·</span><b class="rb-band-name">${meta.label}</b></span>
      <p class="rb-band-line">${meta.short}</p>
      <button type="button" class="rb-perms rb-band-perms" data-perms aria-haspopup="dialog">Bảng quyền</button>
    </div>${noticeHTML()}`;
  }
  function savedLine() {
    return `<a class="saved-line" ${cross('me', '../me/index.html', '#b2')}>
      ${I('heart', 16)}<span><b>Đã lưu ${state.saved.length} buổi</b> · mở trong Lịch của bạn</span>${ICON.arrow}
    </a>`;
  }

  /* ── header ──────────────────────────────────────────────────────── */
  function areaMenuHTML() {
    const s = slice();
    const counts = {};
    activeEvents().forEach((ev) => { counts[ev.area] = (counts[ev.area] || 0) + 1; });
    const item = (key, label, n) => `<button type="button" role="menuitemradio" aria-checked="${s.area === key}" data-area-pick="${esc(key)}"><span>${label}</span><span class="n">${n}</span></button>`;
    return `<div class="sh-menu" role="menu" aria-label="Khu vực">
      ${item('all', WHERE_ALL, activeEvents().length)}
      ${ALL_AREAS.map((a) => item(a, esc(a), counts[a] || 0)).join('')}
    </div>`;
  }
  /* "Tất cả" until the viewer has answered the interest questions (guests never have); then "Cho bạn". */
  const tabLabel = (k) => (k === 'foryou' ? (isGuest() && !TASTE_ON ? 'Tất cả' : 'Dành cho bạn') : k === 'tonight' ? 'Tối nay' : 'Cuối tuần');
  /* v2: one order for every role. The first tab is the whole week: "Tất cả" for a guest, "Dành cho bạn" once there is a taste. */
  const tabKeys = () => ['foryou', 'tonight', 'weekend'];
  const WHERE_ALL = 'Mọi nơi';
  const BAND_DATE = `${WEEK_FULL[nowZ.wd]}, ${nowZ.d} tháng ${nowZ.m}`;
  /* Mở bảng nhanh như app thật; Cài đặt đầy đủ vẫn nằm sau một dòng trong đó. */
  const gearHTML = () => `<button type="button" class="sh-icon sh-gear" data-quick-settings aria-haspopup="dialog" aria-expanded="false" aria-label="Cài đặt nhanh">${ICON.gear}</button>`;
    /* The folded band's menu: the view (For you / Tonight / Weekend) and the area, one tap each. */
  function quickMenuHTML() {
    const s = slice();
    const counts = {};
    activeEvents().forEach((ev) => { counts[ev.area] = (counts[ev.area] || 0) + 1; });
    const tab = (k) => `<button type="button" role="menuitemradio" aria-checked="${s.tab === k}" data-quick-tab="${k}"><span>${tabLabel(k)}</span><span class="n">${scoped(rowsFor(s, { tab: k, query: '' })).length}</span></button>`;
    const area = (key, label, n) => `<button type="button" role="menuitemradio" aria-checked="${s.area === key}" data-area-pick="${esc(key)}"><span>${label}</span><span class="n">${n}</span></button>`;
    return `<div class="sh-menu sh-menu-quick" role="menu" aria-label="Đổi nhanh">
      ${tabKeys().map(tab).join('')}
      <p class="sh-menu-title">Khu vực</p>
      ${area('all', WHERE_ALL, activeEvents().length)}
      ${ALL_AREAS.map((a) => area(a, esc(a), counts[a] || 0)).join('')}
    </div>`;
  }
  /* The app's band: wordmark, the area pill, then three 40px circles. Search is a circle only while the big
     search bar is out of sight (folded Home) and on Browse/Map; the map circle becomes "Danh sách" on the map. */
  function topHTML() {
    const s = slice();
    const view = viewOf(currentStep);
    const where = s.area === 'all' ? WHERE_ALL : esc(s.area);
    const folded = state.folded && view === 'home';
    const areaCount = scoped(rowsFor(s, { tab: 'foryou', type: 'all', query: '' })).filter((ev) => statusOf(ev) === 'live').length; // whole week in this area, whatever the lens or saved filter
    const brand = `<button type="button" class="sh-brand" data-go-step="1" aria-label="banbe, về Khám phá"><img src="photos/banbe-wordmark.png" alt="" width="80" height="36" draggable="false"></button>`;
    const searchCircle = (folded || view === 'browse' || view === 'map')
      ? `<button type="button" class="sh-icon sh-search" data-search-open aria-label="Tìm buổi, khu vực">${ICON.search}</button>` : '';
    const mapCircle = view === 'map'
      ? `<button type="button" class="sh-icon" data-go-step="1" aria-label="Danh sách">${I('home', 20)}</button>`
      : `<button type="button" class="sh-icon" data-open-map="keep" aria-label="Bản đồ">${ICON.map}</button>`;
    const middle = folded
      ? `<div class="sh-areawrap sh-quick">
        <button type="button" class="sh-pill2" data-quick-open aria-haspopup="menu" aria-expanded="${state.quickMenu}"><span class="sp-a">${tabLabel(s.tab)}</span><span class="sp-b">${I('pin', 12)}${where}</span></button>
        ${state.quickMenu ? quickMenuHTML() : ''}
      </div>`
      : `<div class="sh-areawrap">
        <button type="button" class="sh-area" data-area-menu aria-haspopup="menu" aria-expanded="${state.areaMenu}">${I('pin', 16)}<span class="sa-text"><span class="sa-a">${where}</span><span class="sa-b">${areaCount} buổi</span></span>${I('down', 12)}</button>
        ${state.areaMenu ? areaMenuHTML() : ''}
      </div>`;
    const topSearch = view === 'home' && !folded
      ? `<button type="button" class="searchbar sh-search-top" data-search-open>${ICON.search}<span>Tìm buổi, khu vực</span></button>` : '';
    return `${brand}${middle}${topSearch}<div class="sh-ctrls">${searchCircle}${mapCircle}${gearHTML()}</div>`;
  }

  /* ── pager cards + list rows ─────────────────────────────────────── */
  function saveButton(ev, cls) {
    const on = lens() !== 'guest' && isSaved(ev);
    return `<button type="button" class="${cls}" data-save="${ev.id}" aria-pressed="${on}" aria-label="${on ? 'Bỏ lưu' : 'Lưu'} ${esc(ev.name)}" data-focus-key="save-${cls}-${ev.id}"><span>${on ? ICON.heartFill : ICON.heart}</span></button>`;
  }
  const whenLine = (ev) => `${dayLong(ev.startMs)} · ${timeOf(ev.startMs)} – ${endOf(ev)}${endNextDay(ev)}`;
  const hasHeart = (ev) => !((isHost() || isTeam()) && ev.own) && statusOf(ev) !== 'cancelled';
    /* Closed rows (sold out, cancelled) never enter the pager and sink to the end of their day. */
  function feedOrder(list, ranked) {
    const rank = (ev) => (ranked && !TASTE.includes(ev.type) ? 1 : 0);
    return list.slice().sort((a, b) => dayKey(a.startMs).localeCompare(dayKey(b.startMs))
      || (statusOf(a) === 'live' ? 0 : 1) - (statusOf(b) === 'live' ? 0 : 1)
      || rank(a) - rank(b)
      || a.startMs - b.startMs);
  }
  const matchOn = () => TASTE_ON && slice().tab === 'foryou' && !isHost() && !isTeam();
  const isMatch = (ev) => matchOn() && TASTE_URL.includes(ev.type);
  const matchTag = (cls) => `<span class="${cls}">Khớp gu</span>`;
  const capFirst = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  /* Seat text for a live row: the real count only where the fixture has one. */
  const seatText = (ev) => (isFx(ev) && FX_EVENT.capacity ? `còn ${FX_EVENT.capacity} chỗ` : 'còn chỗ');
  function pcardHTML(ev, i = 0) {
    return `<article class="pcard" data-ev="${ev.id}" data-status="live" data-role="${role()}"${i === 0 ? ' data-current="true"' : ''} data-focus-key="ev-${ev.id}" role="link" tabindex="0" aria-label="${esc(ev.name)}, ${dayName(ev.startMs)} ${timeOf(ev.startMs)}">
      ${ev.photo
        ? `<img class="pc-img" src="${ev.photo}" alt="Ảnh cover của ${esc(ev.name)}" decoding="async" draggable="false">`
        : `<span class="pc-art" aria-hidden="true">${glyph(ev.type, 96)}</span>`}
      <span class="pc-shade" aria-hidden="true"></span>
      <span class="pc-chip">${dayName(ev.startMs)} · ${timeOf(ev.startMs)}</span>
      ${hasHeart(ev) ? saveButton(ev, 'hbtn hbtn-photo') : ''}
      <span class="pc-over">
        <span class="pc-kind"><span class="pc-badge">${glyph(ev.type, 20)}</span><span class="pc-kicker">${esc(TYPES[ev.type].label)}</span>${isMatch(ev) ? matchTag('pc-match') : ''}</span>
        <span class="pc-title">${esc(ev.name)}</span>
        <span class="pc-foot"><span>${price(ev.price)}</span><span>${roleTag(ev) && !isAdmin() ? `${roleTag(ev)} · ` : ''}${capFirst(seatText(ev))}</span></span>
      </span>
    </article>`;
  }
  /* 3 to 5 events still open, soonest first, on a warm paper band. Swipes sideways and shows the next card's edge;
     at 1100+ it is three static cards. */
  /* End cards after the photos: "Xem tất cả N" for this tab (its line art + chip, Sửa sở thích for members), then
     "Thử thay" cards for other tabs that have events, then Duyệt theo loại when there is room. Paper surface, one action each. */
  const TRY_ORDER = ['weekend', 'tonight', 'foryou'];
  const tabChip = (k) => (k === 'foryou' && lens() !== 'guest' ? `<span class="ec-chip">${I('star', 12)}${tabLabel(k)}</span>` : `<span class="ec-chip">${tabLabel(k)}</span>`);
  function endCardsHTML(s, rows, nPhotos) {
    const seeAll = `<div class="ecard ecard-all" data-end="all">
        <button type="button" class="ec-hit" data-see-all aria-label="Xem tất cả ${rows.length} buổi trong mục ${esc(tabLabel(s.tab))}"></button>
        ${lens() === 'member' ? `<a class="ec-pill" ${cross('onboarding', '../onboarding/index.html', '#b2')}>${I('filter', 12)}Sửa sở thích</a>` : ''}
        <span class="ec-art">${art(s.tab)}</span>
        ${tabChip(s.tab)}
        <span class="ec-text"><span class="ec-title">Xem tất cả ${rows.length}</span><span class="ec-sub">buổi trong mục này${ICON.arrow}</span></span>
      </div>`;
    const tries = TRY_ORDER.filter((k) => k !== s.tab)
      .map((k) => ({ k, n: scoped(rowsFor(s, { tab: k, query: '' })).length }))
      .filter((t) => t.n > 0 && !(t.k === 'foryou' && s.tab !== 'foryou' && t.n === rows.length))
      .slice(0, 2);
    const tryCard = (t, first) => `<div class="ecard ecard-try" data-end="try">
        <button type="button" class="ec-hit" data-try-tab="${t.k}" aria-label="Thử thay: ${esc(tabLabel(t.k))}, ${t.n} buổi"></button>
        <span class="ec-kicker">${first ? 'Thử thay' : 'Hoặc'}</span>
        <span class="ec-art">${art(t.k)}</span>
        <span class="ec-text"><span class="ec-title">${tabLabel(t.k)}</span><span class="ec-sub">${t.n} buổi</span></span>
        <span class="ec-go" aria-hidden="true">${ICON.arrow}</span>
      </div>`;
    const browse = `<div class="ecard ecard-try" data-end="browse">
        <button type="button" class="ec-hit" data-open-browse aria-label="Duyệt theo loại"></button>
        <span class="ec-kicker">${tries.length ? 'Hoặc' : 'Thử thay'}</span>
        <span class="ec-art">${art('browse')}</span>
        <span class="ec-text"><span class="ec-title">Duyệt theo loại</span><span class="ec-sub">${TYPE_ORDER.length} loại</span></span>
        <span class="ec-go" aria-hidden="true">${ICON.arrow}</span>
      </div>`;
    const cards = [seeAll, ...tries.map((t, i) => tryCard(t, i === 0))];
    if (tries.length < 2) cards.push(browse);
    /* Under three photos the three-up grid has room: the first end cards fill it. */
    const fill = Math.max(0, 3 - nPhotos);
    return {
      track: cards.map((c, i) => (i < fill ? c.replace('class="ecard ', 'data-fill="true" class="ecard ') : c)).join(''),
      more: `<div class="pager-more"><button type="button" class="linkbtn" data-see-all>Xem tất cả ${rows.length} buổi${ICON.arrow}</button>${tries.map((t) => `<button type="button" class="linkbtn" data-try-tab="${t.k}">${tabLabel(t.k)} · ${t.n} buổi</button>`).join('')}<button type="button" class="linkbtn" data-open-browse>Duyệt theo loại</button></div>`,
      count: cards.length,
    };
  }
  function pagerHTML(rows) {
    const list = rows.filter((ev) => statusOf(ev) === 'live').sort((a, b) => (isMatch(b) ? 1 : 0) - (isMatch(a) ? 1 : 0) || a.startMs - b.startMs).slice(0, 5);
    if (!list.length) return '';
    const end = endCardsHTML(slice(), rows, list.length);
    const total = list.length + end.count;
    return `<section class="band" data-band aria-label="Sắp diễn ra">
      <div class="band-in">
        <div class="pager">
          <div class="pager-track" data-pager tabindex="0" role="group" aria-label="Sắp diễn ra, vuốt ngang để xem thêm">${list.map((ev, i) => pcardHTML(ev, i)).join('')}${end.track}</div>
          ${end.more}
          ${total > 1 ? `<div class="pager-dots" data-pager-dots aria-hidden="true">${Array.from({ length: total }, (_, i) => `<span${i === 0 ? ' aria-current="true"' : ''}></span>`).join('')}</div>` : ''}
        </div>
      </div>
    </section>`;
  }
  function rowHTML(ev, { day = false } = {}) {
    const status = statusOf(ev);
    const tag = roleTag(ev);
    const where = status === 'cancelled'
      ? `${esc(ev.area)} · Đã huỷ`
      : status === 'soldout'
        ? `${esc(ev.area)} · Hết chỗ`
        : isAdmin() && tag
          ? `${esc(ev.area)} · ${esc(tag)}`
          : `${esc(ev.area)} · ${seatText(ev)}`;
    const lead = day ? `${dayShort(ev.startMs)} · ` : '';
    const own = tag && !isAdmin() ? `<span class="rr-own">${esc(tag)}</span>` : '';
    const thumb = ev.photo
      ? `<span class="rr-thumb" data-status="${status}"><img src="${ev.photo}" alt="" decoding="async" draggable="false">${own}</span>`
      : `<span class="rr-thumb rr-band" data-status="${status}" aria-hidden="true">${status === 'cancelled' ? 'Huỷ' : 'Hết'}</span>`;
    return `<div class="rrow" data-ev="${ev.id}" data-status="${status}" data-role="${role()}" data-focus-key="ev-${ev.id}" role="link" tabindex="0" aria-label="${esc(ev.name)}, ${statusLabel(ev)}">
      ${thumb}
      <span class="rr-body">
        <span class="rr-kicker">${lead}${timeOf(ev.startMs)} · ${esc(TYPES[ev.type].label)}</span>
        <span class="rr-title">${esc(ev.name)}${isMatch(ev) ? matchTag('rr-match') : ''}</span>
        <span class="rr-where">${where}</span>
      </span>
      <span class="rr-side">
        ${hasHeart(ev) ? saveButton(ev, 'hbtn hbtn-row') : '<span class="rr-noheart" aria-hidden="true"></span>'}
        <b class="rr-price${ev.price === 0 ? ' is-free' : ''}">${price(ev.price)}</b>
      </span>
    </div>`;
  }
  const compactHTML = (ev) => rowHTML(ev, { day: true });
  const rowGroupsHTML = (list, ranked) => {
    const open = list.filter((ev) => statusOf(ev) !== 'soldout');
    const full = list.filter((ev) => statusOf(ev) === 'soldout').sort((a, b) => a.startMs - b.startMs);
    const daysOf = (items) => dayGroups(feedOrder(items, ranked)).map((g) => `<section class="daygroup" data-day="${g.key}">
      <h2 class="day-label">${dayName(g.ms)}${/^(Hôm nay|Mai)$/.test(dayName(g.ms)) ? `<span class="n">${dayShort(g.ms)}</span>` : ''}</h2>
      <div class="rows">${g.rows.map((ev) => rowHTML(ev)).join('')}</div>
    </section>`).join('');
    /* With a taste from onboarding: matching types as their own block first, the rest after it. */
    const hit = matchOn() ? open.filter(isMatch) : [];
    const days = hit.length && hit.length < open.length
      ? `<p class="match-head" data-match-head>Khớp gu của bạn<span class="n">${hit.length}</span></p>${daysOf(hit)}<p class="match-head match-rest">Các buổi khác<span class="n">${open.length - hit.length}</span></p>${daysOf(open.filter((ev) => !isMatch(ev)))}`
      : daysOf(open);
    /* Sold-out events stay as a "hot" signal, but last, dimmed, and out of the day order. */
    const tail = full.length ? `<section class="daygroup daygroup-full" data-day="soldout">
      <h2 class="day-label">Hết chỗ<span class="n">${full.length}</span></h2>
      <div class="rows">${full.map((ev) => rowHTML(ev)).join('')}</div>
    </section>` : '';
    return days + tail;
  };
  /* The end of the feed: the map with the same filters, as one card. */
  function mapCardHTML(rows) {
    const n = rows.filter((ev) => statusOf(ev) !== 'cancelled').length;
    return `<button type="button" class="mapcard" data-open-map="keep">
      <span class="mc-art" aria-hidden="true"><svg viewBox="0 0 76 60" width="76" height="60"><path d="M0 22h76M32 0v60" stroke="var(--paper)" stroke-width="7" fill="none"/><path d="M15 12a5 5 0 1 1 10 0c0 4-5 8-5 8s-5-4-5-8z" fill="var(--ink)"/><path d="M44 40a5 5 0 1 1 10 0c0 4-5 8-5 8s-5-4-5-8z" fill="var(--ink)"/><path d="M52 12a5 5 0 1 1 10 0c0 4-5 8-5 8s-5-4-5-8z" fill="var(--clay)"/></svg></span>
      <span class="mc-text"><b>Xem trên bản đồ</b><span>${n} buổi · cùng kết quả</span></span>
      <span class="mc-go" aria-hidden="true">${ICON.arrow}</span>
    </button>`;
  }

  /* ── Home ────────────────────────────────────────────────────────── */
  function homeEmpty(s) {
    const where = s.area === 'all' ? '' : ` ở ${esc(s.area)}`;
    if (s.tab === 'tonight') {
      const here = scoped(rowsFor(s, { tab: 'weekend', query: '' })).length;
      const elsewhere = scoped(rowsFor(s, { area: 'all', query: '' })).length;
      const primary = here
        ? `<button type="button" class="btn-ink" data-tab="weekend">Xem ${here} buổi cuối tuần${where}</button>`
        : s.area !== 'all'
          ? `<button type="button" class="btn-ink" data-clear="area">Xem mọi khu vực</button>`
          : `<button type="button" class="btn-ink" data-tab="foryou">Xem cả tuần</button>`;
      const secondary = elsewhere && s.area !== 'all'
        ? `<button type="button" class="linkbtn" data-clear="area">Xem ${elsewhere} buổi tối nay ở nơi khác</button>`
        : `<button type="button" class="linkbtn" data-open-map>Mở bản đồ</button>`;
      return emptyHTML({ title: `Tối nay chưa có buổi nào${where}.`, primary, secondary, moment: 'curious' }) + nearestHTML(3);
    }
    return emptyHTML({
      scene: 'all',
      title: 'Không có buổi nào khớp bộ lọc này.',
      primary: '<button type="button" class="btn-ink" data-clear-all>Bỏ mọi bộ lọc</button>',
      secondary: '<button type="button" class="linkbtn" data-open-map>Mở bản đồ</button>',
    }) + nearestHTML(3);
  }
  /* One count, told the same way as Onboarding: buổi đang mở, then how many are full. */
  function feedCountText(rows) {
    const open = rows.filter((ev) => statusOf(ev) === 'live').length;
    const full = rows.filter((ev) => statusOf(ev) === 'soldout').length;
    return `${open} buổi đang mở${full ? ` · ${full} hết chỗ` : ''} · ${matchOn() ? 'khớp gu trước' : 'sớm nhất trước'}`;
  }
  /* The taste strip says how many answers it really used: only the types travel in the URL, so one. */
  function tasteStripHTML() {
    if (!(JOURNEY_FORYOU || TASTE_ON) || slice().tab !== 'foryou' || isHost() || isTeam() || isAdmin()) return '';
    const back = cross('onboarding', '../onboarding/index.html', '#b2');
    return TASTE_ON
      ? `<div class="bb-cont-taste" data-cont-taste="1"><span class="k">Dành cho bạn · theo 1 câu trả lời</span>
          <span class="chips">${TASTE_URL.map((k) => `<span class="chip">${esc(TYPES[k].label)}</span>`).join('')}</span>
          <a ${back}>Đổi gu</a></div>`
      : `<div class="bb-cont-taste" data-cont-taste="1"><span class="k">Dành cho bạn</span>
          <span class="n">Chưa chọn gu, nên mọi buổi xếp ngang nhau.</span><a ${back}>Trả lời 3 câu</a></div>`;
  }
  function homeHTML() {
    const s = slice();
    /* State 6: the account's saved events come first, then the rest of the feed. */
    const showSaved = currentStep === 6 && lens() === 'member';
    const savedRows = showSaved ? scoped(activeEvents().filter((ev) => isSaved(ev))).sort((a, b) => a.startMs - b.startMs) : [];
    const rows = scoped(rowsFor(s)).filter((ev) => !showSaved || !isSaved(ev));
    const typeOn = s.type !== 'all';
    const ranked = s.tab === 'foryou' && (!isGuest() || TASTE_ON);
    const savedSection = savedRows.length ? `<section class="hm-wrap hm-saved" aria-label="Đã lưu">
        <div class="hm-saved-head"><h2 class="hm-h2">Đã lưu<span class="hm-h2-tab"> · ${savedRows.length}</span></h2>
          <a class="linkbtn" ${cross('me', '../me/index.html', '#b2')}>Mở trong Lịch ${ICON.arrow}</a></div>
        <div class="rows">${savedRows.map((ev) => rowHTML(ev)).join('')}</div>
      </section>` : '';
    const where = s.area === 'all' ? 'Sài Gòn' : esc(s.area);
    const guestNote = isGuest()
      ? `<div class="guestnote" data-guest-note>
          <div class="gn-text"><b>Bạn đang xem như khách</b><span>Đăng nhập để lưu và giữ chỗ</span></div>
          <a class="gn-link" ${cross('onboarding', '../onboarding/index.html', '#b8')}>Đăng nhập</a>
        </div>` : '';
    const roleStrip = isHost() ? hostStrip() : isTeam() ? teamStrip() : isAdmin() ? adminStrip() : '';
    const lens2 = `${tasteStripHTML()}${roleStrip}${lens() === 'member' && !showSaved ? savedLine() : ''}${guestNote}`;
    const tabs = `<nav class="hm-tabs" aria-label="Thời gian"><div class="hm-wrap"><div class="tabs" role="tablist" aria-label="Thời gian">
        ${tabKeys().map((k) => `<button type="button" class="tab" role="tab" data-tab="${k}" aria-selected="${s.tab === k}" data-focus-key="tab-${k}">${tabLabel(k)}</button>`).join('')}
      </div></div></nav>`;
    const head = `<h1 class="sr-only">Sự kiện ở ${where}</h1>
      <div class="hm-wrap hm-searchwrap"><button type="button" class="searchbar home-search" data-search-open>${ICON.search}<span>Tìm buổi, khu vực</span></button></div>
      ${tabs}`;
    /* Saved belongs to an account. A guest on the saved step gets the gate, not the member's two rows. */
    if (currentStep === 6 && isGuest()) {
      return `<div class="view view-home">${roleBandHTML()}${head}
        <div class="hm-wrap hm-body">${emptyHTML({
          scene: 'all',
          title: 'Danh sách đã lưu cần tài khoản.',
          primary: `<a class="btn-ink" ${cross('onboarding', '../onboarding/index.html', '#b8')}>Đăng nhập</a>`,
          secondary: '<button type="button" class="linkbtn" data-go-step="1">Về Khám phá</button>',
        })}</div>
      </div>`;
    }
    if (!rows.length) {
      return `<div class="view view-home">${roleBandHTML()}${head}
        <div class="hm-wrap hm-body">${lens2}${typeOn ? typeStripHTML() : ''}${homeEmpty(s)}</div>
      </div>`;
    }
    return `<div class="view view-home">${roleBandHTML()}${head}
      <div class="hm-wrap hm-lens">${lens2}</div>
      ${savedSection}
      ${pagerHTML(rows)}
      <div class="hm-wrap hm-body">
        <h2 class="hm-h2 hm-types-h">Duyệt theo loại</h2>
        ${typeStripHTML()}
        <div class="hm-listhead"><h2 class="hm-h2">Sắp diễn ra<span class="hm-h2-tab"> · ${tabLabel(s.tab)}</span></h2><p class="hm-sub" data-feed-count>${feedCountText(rows)}</p></div>
        <div class="feed-list">${rowGroupsHTML(rows, ranked)}</div>
        ${mapCardHTML(rows)}
        <div class="feed-end"><button type="button" class="linkbtn" data-open-browse>Mở danh sách theo ngày</button></div>
        <p class="hm-foot">banbe · chọn một buổi, gặp vài người</p>
      </div>
    </div>`;
  }

  /* ── Browse ──────────────────────────────────────────────────────── */
  function browseHTML() {
    const s = slice();
    const rows = rowsFor(s);
    const groups = dayGroups(rows);
    const heading = s.area !== 'all' ? s.area : s.type !== 'all' ? TYPES[s.type].label : s.query ? `“${s.query}”` : 'Tất cả buổi';
    const range = rows.length ? `${dayShort(rows[0].startMs).split(' ')[1]} – ${dayShort(rows[rows.length - 1].startMs).split(' ')[1]}` : '';
    return `<div class="view view-browse">
      ${roleBandHTML()}
      <header class="page-head" data-browse-head>
        <button type="button" class="backlink" data-go-step="1">${I('back', 16)}Khám phá</button>
        <h1 class="page-title">${esc(heading)}</h1>
        ${rows.length ? `<p class="page-sub">${rows.length} buổi${range ? ` · ${range}` : ''}</p>` : ''}
      </header>
      ${lens() === 'member' ? savedLine() : ''}
      ${groups.length ? `<div class="filters">${typeRowHTML({ allAreas: true })}</div>` : ''}
      ${groups.length ? groups.map((g) => `<section class="daygroup" data-day="${g.key}">
        <h2 class="day-title">${dayLong(g.ms)}<span class="n">${g.rows.length} buổi</span></h2>
        <div class="rows">${feedOrder(g.rows, false).map((ev) => rowHTML(ev)).join('')}</div>
      </section>`).join('') : emptyHTML({
        scene: 'browse',
        title: `${s.area === 'all' ? 'Chưa' : esc(s.area) + ' chưa'} có buổi nào trong tuần này.`,
        primary: `<button type="button" class="btn-ink" data-clear-all>Xem ${scoped(rowsFor(s, { area: 'all', tab: 'foryou', type: 'all', query: '' })).length} buổi ở nơi khác</button>`,
        secondary: '<button type="button" class="linkbtn" data-open-map>Mở bản đồ</button>',
      }) + nearestHTML(3)}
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
  const QUERY_HINT = { jazz: 'music', nhac: 'music', acoustic: 'music', sax: 'music', concert: 'music', tranh: 'gallery', gom: 'gallery', phim: 'gallery', an: 'supper', chay: 'supper', 'do': 'fashion' };
  const suggestType = (k, n) => `<button type="button" class="suggest" data-type="${k}" data-to="browse"><span class="glyph">${glyph(k, 20)}</span><b>${TYPES[k].label}</b><span class="n">${n} buổi</span></button>`;
  const suggestArea = (a, n) => `<button type="button" class="suggest" data-area="${esc(a)}" data-to="browse"><span class="glyph">${I('pin', 20)}</span><b>${esc(a)}</b><span class="n">${n} buổi</span></button>`;
  function searchResultsHTML() {
    const s = slice();
    if (!s.query) {
      return `<section class="sgroup">
        ${sectionTitle('Gợi ý tìm')}
        <div class="recents">${['nhạc', 'quận 1', 'chợ', 'jazz'].map((q) => `<button type="button" class="chip" data-recent="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      </section>
      <section class="sgroup">
        ${sectionTitle('Theo loại', TYPE_ORDER.length)}
        ${TYPE_ORDER.map((k) => suggestType(k, activeEvents().filter((ev) => ev.type === k).length)).join('')}
      </section>
      <section class="sgroup">
        ${sectionTitle('Khu vực', AREAS.length)}
        ${AREAS.map((a) => suggestArea(a, activeEvents().filter((ev) => ev.area === a).length)).join('')}
      </section>`;
    }
    const { list, types, areas } = searchMatches();
    if (!list.length) {
      /* Near matches: a word that names a kind of event ("jazz") points at that type. */
      const hint = QUERY_HINT[fold(s.query)] || null;
      const near = scoped(activeEvents().filter((ev) => ev.startMs >= NOW && statusOf(ev) === 'live' && (!hint || ev.type === hint)))
        .sort((a, b) => a.startMs - b.startMs).slice(0, 3);
      return emptyHTML({
        moment: 'thinking',
        title: `Không có buổi nào cho “${esc(s.query)}”.`,
        primary: '<button type="button" class="btn-ink" data-search-clear>Xoá từ khoá</button>',
        secondary: `<button type="button" class="linkbtn" data-open-browse>Xem cả ${activeEvents().length} buổi</button>`,
      }) + `<section class="sgroup">
        ${sectionTitle('Thử một loại')}
        <div class="recents">${TYPE_ORDER.map((k) => `<button type="button" class="chip" data-type="${k}" data-to="browse">${glyph(k, 16)}${TYPES[k].label}</button>`).join('')}</div>
      </section>` + (near.length ? `<section class="nearest" aria-label="Gần với từ khoá">
        ${sectionTitle(hint ? `Gần với “${esc(s.query)}” · ${TYPES[hint].label}` : 'Sắp diễn ra')}
        <div class="rows">${near.map((ev) => rowHTML(ev, { day: true })).join('')}</div>
      </section>` : '');
    }
    return `<p class="search-summary"><b>${list.length}</b> kết quả cho “${esc(s.query)}”</p>
      <div class="rows">${list.map((ev) => compactHTML(ev)).join('')}</div>
      ${types.length ? `<section class="sgroup">${sectionTitle('Loại', types.length)}${types.map((k) => suggestType(k, list.filter((ev) => ev.type === k).length)).join('')}</section>` : ''}
      ${areas.length ? `<section class="sgroup">${sectionTitle('Khu vực', areas.length)}${areas.map((a) => suggestArea(a, list.filter((ev) => ev.area === a).length)).join('')}</section>` : ''}
      <button type="button" class="search-maps" data-map-results>${ICON.mapCta}<span>Xem ${list.length} kết quả trên bản đồ</span></button>`;
  }
  function searchHTML() {
    const s = slice();
    return `<div class="view view-search">
      ${roleBandHTML()}
      <div class="searchrow">
        <form class="searchfield" role="search" data-search-form>
          ${ICON.searchField}
          <input type="search" data-search-input value="${esc(s.query)}" placeholder="Tìm buổi, khu vực" aria-label="Tìm sự kiện" autocomplete="off" enterkeyhint="search">
          <button type="button" class="search-clear" data-search-clear aria-label="Xoá từ khoá"${s.query ? '' : ' hidden'}>${ICON.closeInline}</button>
        </form>
        <button type="button" class="linkbtn" data-go-step="1">Huỷ</button>
      </div>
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
  const mapScope = (s) => (s.tab === 'foryou' ? 'Cả tuần' : WINDOW_LABEL[s.tab].split(' · ')[0]);
  const sheetToggleLabel = (open, n) => (open ? 'Thu gọn' : n ? `Mở danh sách (${n})` : 'Mở danh sách');
  function mapHTML() {
    const s = slice();
    const cfg = mapConfig();
    /* The map never shows a cancelled row, so its count is "chưa huỷ". */
    /* A host/team lens scopes the map to the same project events as Home, Browse and Search,
       so the role chip's "7 buổi" and the sheet's row count cannot disagree. */
    const base = scoped(activeEvents()
      .filter((ev) => statusOf(ev) !== 'cancelled')
      .filter((ev) => inTab(ev, s.tab))
      .filter((ev) => s.type === 'all' || ev.type === s.type)
      .filter((ev) => matchesQuery(ev, s.query)));
    const rows = base.filter((ev) => s.area === 'all' || ev.area === s.area);
    const clusters = clustersOf(base);
    const numbered = rows.length ? (s.area !== 'all' ? clusters.filter((c) => c.area === s.area).length : clusters.length) : 0;
    const openAreas = clusters.length;
    /* An area with nothing in it is never a dead end: the nearest area that has events is drawn dimmed, with a way in. */
    const zero = !rows.length && s.area !== 'all' ? AREA_COORDS[s.area] : null;
    const km = (a, b) => Math.hypot((a.lat - b.lat) * 111, (a.lng - b.lng) * 109);
    const nearest = zero && clusters.length ? clusters.slice().sort((a, b) => km(a, zero) - km(b, zero))[0] : null;
    const ghostPins = nearest ? (() => {
      const here = pinPct(cfg, zero.lat, zero.lng);
      const there = pinPct(cfg, nearest.lat, nearest.lng);
      return `<span class="pin-here" style="left:${here.x.toFixed(2)}%;top:${here.y.toFixed(2)}%" aria-hidden="true"><i></i><span>${esc(s.area)}</span></span>
        <button type="button" class="pin" data-ghost="true" data-map-area="${esc(nearest.area)}" aria-label="${esc(nearest.area)} · ${nearest.n} buổi, gần ${esc(s.area)} nhất" style="left:${there.x.toFixed(2)}%;top:${there.y.toFixed(2)}%"><b>${nearest.n}</b><span>${esc(nearest.area)}</span></button>`;
    })() : '';
    const pins = !rows.length ? ghostPins : clusters.map((c) => {
      const p = pinPct(cfg, c.lat, c.lng);
      const isNumbered = s.area === 'all' || c.area === s.area;
      return `<button type="button" class="pin" data-map-area="${esc(c.area)}" aria-pressed="${s.area === c.area}" aria-label="${esc(c.area)} · ${c.n} buổi" data-muted="${!isNumbered}" data-focus-key="pin-${esc(c.area)}" style="left:${p.x.toFixed(3)}%;top:${p.y.toFixed(3)}%">
        <b>${isNumbered ? c.n : '·'}</b><span>${esc(c.area)}</span>
      </button>`;
    }).join('');
    const x = (key, label) => `<button type="button" data-clear="${key}" aria-label="${label}">${ICON.closeMeta}</button>`;
    const chips = [`<span class="map-chip"><b>${mapScope(s)}</b>${s.tab !== 'foryou' ? x('tab', 'Bỏ lọc thời gian') : ''}</span>`];
    if (s.query) chips.push(`<span class="map-chip"><b>“${esc(s.query)}”</b>${x('query', 'Xoá từ khoá')}</span>`);
    if (s.type !== 'all') chips.push(`<span class="map-chip"><b>${esc(TYPES[s.type].label)}</b>${x('type', 'Bỏ lọc loại')}</span>`);
    if (s.area !== 'all') chips.push(`<span class="map-chip"><b>${esc(s.area)}</b>${x('area', 'Bỏ lọc khu vực')}</span>`);

    return `<div class="view view-map"><div class="map-stage" data-map-stage data-sheet-open="${s.sheetOpen}" data-empty="${!rows.length}">
      <div class="map-world" data-map-world style="width:100%;height:100%">
        <img class="map-img" src="${cfg.src}" alt="Bản đồ Sài Gòn: ${base.length} buổi chưa huỷ ở ${openAreas} khu vực">
        <div class="map-tint"></div>
        <div class="map-pins">${pins}</div>
      </div>
      <div class="map-vignette"></div>
      <div class="map-top"><div class="map-chips">${chips.join('')}</div></div>
      <div class="map-zoom" role="group" aria-label="Thu phóng bản đồ">
        <button type="button" data-zoom="in" aria-label="Phóng to" data-focus-key="zoom-in">${I('plus', 16)}</button>
        <button type="button" data-zoom="out" aria-label="Thu nhỏ" data-focus-key="zoom-out">${I('minus', 16)}</button>
        <button type="button" data-zoom="fit" aria-label="Về khung ban đầu" data-focus-key="zoom-fit">${I('expand', 16)}</button>
      </div>
      <div class="map-attr">© Esri · HERE · Garmin · OSM</div>
      ${state.notice ? `<div class="map-toast" role="status"><span>${esc(state.notice.text)}</span><button type="button" data-undo-remove>Hoàn tác</button></div>` : ''}
      <section class="map-sheet" data-map-sheet aria-label="Danh sách trên bản đồ">
        <span class="sheet-grab" aria-hidden="true"></span>
        <header class="sheet-head">
          <div class="sheet-title">
            <h2>${!rows.length ? `<b>0</b><span>buổi${s.area !== 'all' ? ` ở ${esc(s.area)}` : ''}</span>` : `<b>${rows.length}</b><span>buổi${s.area !== 'all' ? ` ở ${esc(s.area)}` : ''}</span>`}</h2>
            ${rows.length ? `<p>${numbered} khu vực · chưa huỷ</p>` : ''}
          </div>
          ${rows.length ? `<button type="button" class="sheet-toggle" data-sheet-toggle aria-expanded="${s.sheetOpen}">${sheetToggleLabel(s.sheetOpen, rows.length)}</button>` : ''}
        </header>
        <div class="sheet-rows" data-sheet-rows>
          ${rows.length ? rows.map((ev) => compactHTML(ev)).join('') : `<div class="map-empty-card" data-empty="true">
            <div data-nonla-moment="curious" data-size="md"></div>
            <p class="empty-title">Chưa có buổi nào ở ${esc(s.area)}.</p>
            <div class="empty-actions">
              ${nearest ? `<button type="button" class="btn-ink" data-map-area="${esc(nearest.area)}">Xem ${nearest.n} buổi ở ${esc(nearest.area)}</button>` : ''}
              <button type="button" class="linkbtn" data-clear="area">Xem mọi khu vực</button>
            </div>
            <h3 class="sec-title">Sắp diễn ra</h3>
            ${nearestRows(3).map((ev) => compactHTML(ev)).join('')}
          </div>`}
        </div>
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

  /* ── layer: event sheet, permission table, guest + role gates ────── */
  /* One entry for every card and row: Bữa Chay leaves for its Event page, the rest open the quick sheet.
     Admin and team stay here even on Bữa Chay, because their action (remove / Project Hub) lives in the sheet. */
  function activate(id, trigger) {
    const ev = EVENTS.find((e) => e.id === id);
    if (!ev) return;
    if (isFx(ev) && statusOf(ev) === 'live' && !isAdmin() && !isTeam()) { goEventPage(); return; }
    openEvent(id, trigger);
  }
  function openLayer(trigger) {
    const wasHidden = layerEl.hidden;
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    layerClosing = false;
    lastFocus = trigger || document.activeElement;
    layerEl.hidden = false;
    layerEl.classList.remove('is-closing');
    /* A sheet that is already mounted keeps its still state: re-rendering it after a save must not replay the rise. */
    layerEl.classList.toggle('is-still', !wasHidden);
    screenEl.classList.add('is-locked');
  }
  function openEvent(id, trigger) {
    const ev = EVENTS.find((e) => e.id === id);
    if (!ev) return;
    openLayer(trigger);
    state.sheet = id;
    state.guest = false;
    const status = statusOf(ev);
    const ownHost = isHost() && ev.own;
    const ownTeam = isTeam() && ev.own;
    const own = ownHost || ownTeam;
    const guest = isGuest();
    const saved = !guest && !own && isSaved(ev);
    const teamCopy = {
      manager: ['Mở Bàn làm việc', '#b6', 'Manager sửa việc đội và mô tả đội; giá, nội dung và thời gian của buổi do host.'],
      finance: ['Mở Tiền & cửa', '#b4', 'Finance xác nhận tiền vào, hoàn tiền và cửa vào; không sửa nội dung buổi.'],
      lane: ['Mở đội & quyền', '#b6', 'Lane lead check-in lane của mình trong ngày diễn ra; không sửa giá hay nội dung.'],
      helper: ['Mở đội & quyền', '#b6', 'Helper chỉ xem và check-in khi được Lane lead giao; không sửa gì.'],
    }[role()];
    const stateBlock = status === 'cancelled'
      ? `<p class="ev-state" data-status="cancelled"><b>Đã huỷ ${ev.cancelledHoursAgo || 0} giờ trước</b><span>Không nhận đặt chỗ. Hoàn tiền cho khách đã mua vé nằm ở Trung tâm hoàn tiền.</span></p>`
      : status === 'soldout'
        ? `<p class="ev-state" data-status="soldout"><b>Hết chỗ</b><span>Không còn chỗ để giữ. Nhắn host để hỏi danh sách chờ.</span></p>`
        : '';
    const saveBtn = (cls) => `<button type="button" class="${cls}" data-sheet-save="${ev.id}" aria-pressed="${saved}">${saved ? ICON.heartInlineFill : ICON.heartInline}${saved ? 'Đã lưu' : 'Lưu'}</button>`;
    const adminActions = isAdmin()
      ? `<button type="button" class="btn-danger" data-admin-remove="${ev.id}">Remove buổi</button>
         <a class="btn-line" ${cross('admin', '../host/index.html', '#b5')}>Quản lý sự kiện ${ICON.arrow}</a>
         <p class="ev-note">Admin · remove cần lý do và chỉ khi không còn vé, hoàn tiền hay tranh chấp.</p>`
      : '';
    /* No other live row has a reserve page here, so a member's primary is Save and a quiet line says
       where reserving happens; a guest's primary is Reserve, which asks them to sign in.
       Team roles get the project action and a real gate for "Sửa", with the reason on the button's door. */
    const actions = status === 'cancelled'
      ? `<button type="button" class="btn-ink" data-close-layer>Xem buổi khác</button>${adminActions}`
      : status === 'soldout'
        ? `<a class="btn-ink" ${cross('me', '../me/index.html', '#b4')}>Nhắn host ${ICON.arrow}</a>
           <button type="button" class="linkbtn" data-close-layer>Đóng</button>${adminActions}`
        : ownHost
          ? `<a class="btn-ink" ${cross('host', '../host/index.html', '#b1')}>Quản lý buổi của bạn ${ICON.arrow}</a>
             <button type="button" class="linkbtn" data-close-layer>Đóng</button>`
          : ownTeam
            ? `<a class="btn-ink" ${cross('host', '../host/index.html', teamCopy[1])}>${teamCopy[0]} ${ICON.arrow}</a>
               <button type="button" class="btn-line" data-gate="edit">Sửa buổi</button>
               <p class="ev-note">${teamCopy[2]} <b>Không sửa được ở đây.</b></p>`
            : guest
              ? `<button type="button" class="btn-ink" data-guest-prompt="reserve">${ctaWord(ev)}</button>
                 ${saveBtn('btn-line')}
                 <p class="ev-note">Khách xem được trang này. Lưu và giữ chỗ cần tài khoản.</p>`
              : `${isAdmin() ? saveBtn('btn-line') : saveBtn('btn-ink')}
                 <a class="btn-line" data-sheet-event href="../event/index.html?event=${ev.id}${EMBED ? '&embed=1' : ''}#b1" data-cross-cluster="event" data-app-fallback="${APP.event}">${isAdmin() ? 'Xem trang sự kiện' : `${ctaWord(ev)} trên trang sự kiện`}${ICON.arrow}</a>${adminActions}`;
    const close = `<button type="button" class="ev-close" data-close-layer aria-label="Đóng">${ICON.close}</button>`;
    layerEl.innerHTML = `<button type="button" class="ev-scrim" data-close-layer aria-label="Đóng"></button>
      <article class="ev-card" role="dialog" aria-modal="true" aria-labelledby="ev-title" tabindex="-1" data-status="${status}">
        ${ev.photo
          ? `<figure class="ev-photo"><img src="${ev.photo}" alt="Ảnh cover của ${esc(ev.name)}">${close}</figure>`
          : `<figure class="ev-photo ev-band" data-status="${status}"><span class="card-stamp">${status === 'cancelled' ? 'Đã huỷ' : 'Hết chỗ'}</span>${close}</figure>`}
        <div class="ev-body">
          <p class="card-kicker">${esc(TYPES[ev.type].label)} · ${esc(ev.area)}${own ? ` · ${esc(roleTag(ev))}` : isAdmin() ? ` · ${esc(roleTag(ev))}` : ''}</p>
          <h2 id="ev-title">${esc(ev.name)}</h2>
          <p class="ev-when">${whenLine(ev)}</p>
          <p class="ev-price">${status === 'live' ? (own ? `${roleTag(ev)} · ${price(ev.price)}` : isAdmin() ? `${roleTag(ev)} · ${price(ev.price)}` : priceSeats(ev)) : price(ev.price)}</p>
          ${stateBlock}
          ${ev.price && status === 'live' && !own && !isAdmin() ? `<p class="ev-note">Giữ ${FX_EVENT.holdMinutes || 30} phút, chuyển khoản trực tiếp cho ${esc(ev.host)}.</p>` : ''}
          <div class="ev-actions">${actions}</div>
        </div>
      </article>`;
    layerEl.querySelector('.ev-card')?.focus({ preventScroll: true });
  }
  function openGuest(trigger, reason = 'save') {
    openLayer(trigger);
    state.guest = true;
    state.sheet = null;
    const reserve = reason === 'reserve';
    layerEl.innerHTML = `<button type="button" class="ev-scrim" data-close-layer aria-label="Đóng"></button>
      <article class="ev-card ev-guest" role="dialog" aria-modal="true" aria-labelledby="guest-title" tabindex="-1">
        <div class="ev-body">
          <span class="guest-art" aria-hidden="true">${reserve ? I('calendar', 20) : ICON.heartBig}</span>
          <h2 id="guest-title">${reserve ? 'Đăng nhập để giữ chỗ' : 'Đăng nhập để lưu'}</h2>
          <p class="guest-lead">${reserve ? 'Giữ chỗ trong vài giây và nhận vé QR trong tài khoản của bạn.' : 'Danh sách đã lưu đi theo tài khoản, mở lại trên web hay trong ứng dụng.'}</p>
          <p class="ev-note">Bạn vẫn xem được Khám phá, Duyệt, Tìm và Bản đồ khi chưa đăng nhập.</p>
          <div class="ev-actions">
            <a class="btn-ink" ${cross('onboarding', '../onboarding/index.html', '#b8')}>Đăng nhập</a>
            <button type="button" class="linkbtn" data-close-layer>Để sau</button>
          </div>
        </div>
      </article>`;
    layerEl.querySelector('.ev-card')?.focus({ preventScroll: true });
  }
  /* The five-word table. The sheet is a prototype help layer, not a V3 state: it opens over the
     current state and closes back into it, so the seven-state band never changes. */
  const capDetail = (r, key) => (CAP_DETAIL[r] && CAP_DETAIL[r][key]) || ['—', ''];
  function permsHTML() {
    const r = role();
    const meta = ROLES[r];
    const capRows = CAPS.map((c) => {
      const [value, why] = capDetail(r, c.key);
      const kind = value === 'Không' ? 'no' : value === 'Được' ? 'yes' : 'cond';
      return `<div class="perm-row" data-cap="${c.key}"><span class="perm-k">${c.label}</span><span class="perm-v" data-v="${kind}">${value}</span><span class="perm-w">${why}</span></div>`;
    }).join('');
    const matrix = `<div class="perm-tablewrap"><table class="perm-table">
      <caption>8 vai × 5 việc · * có điều kiện, đọc dòng của vai</caption>
      <thead><tr><th scope="col">Vai</th>${CAPS.map((c) => `<th scope="col">${c.label}</th>`).join('')}</tr></thead>
      <tbody>${ROLE_ORDER.map((k) => `<tr${k === r ? ' data-current="true"' : ''}><th scope="row">${ROLES[k].label}${k === r ? ' <span class="perm-you">· bạn</span>' : ''}</th>${MATRIX[k].map((v, i) => `<td data-col="${CAPS[i].key}">${v}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
    const notes = `<ul class="perm-notes">
      <li><b>Có*</b> của host: chỉ buổi mình tổ chức; không tự lưu buổi mình.</li>
      <li><b>Có*</b> của Manager: việc đội và mô tả đội, không sửa giá hay nội dung.</li>
      <li><b>Có*</b> của Finance: tiền vào, hoàn tiền và cửa vào.</li>
      <li><b>Có*</b> của Lane lead: check-in lane của mình.</li>
      <li><b>Có ĐK</b> của Admin: remove khi không còn booking, hoàn tiền hay tranh chấp; cần lý do.</li>
    </ul>`;
    return `<button type="button" class="ev-scrim" data-close-layer aria-label="Đóng"></button>
      <article class="perm-card" role="dialog" aria-modal="true" aria-labelledby="perm-title" tabindex="-1">
        <header class="perm-head">
          <p class="card-kicker">Lớp vai · bản prototype</p>
          <h2 id="perm-title">Bảng quyền</h2>
          <p class="perm-lead">Bạn đang xem là <b>${meta.label}</b>. ${meta.short}.</p>
          <button type="button" class="ev-close" data-close-layer aria-label="Đóng">${ICON.close}</button>
        </header>
        <div class="perm-scroll">
          <section class="perm-now" aria-label="Quyền của ${meta.label}">
            <h3>Vai này làm được gì</h3>
            <div class="perm-rows">${capRows}</div>
          </section>
          <section class="perm-matrix" aria-label="Bảng quyền của 8 vai">
            <h3>So với 7 vai còn lại</h3>
            ${matrix}
            ${notes}
          </section>
          <p class="perm-foot">Đây là lớp hiển thị của prototype. App thật kiểm tra quyền ở server (RLS/RPC): ẩn nút không phải là bảo vệ.</p>
          <button type="button" class="btn-line perm-close" data-close-layer>Đóng</button>
        </div>
      </article>`;
  }
  function openPerms(trigger) {
    openLayer(trigger);
    state.sheet = null;
    state.guest = false;
    layerEl.innerHTML = permsHTML();
    layerEl.querySelector('.perm-card')?.focus({ preventScroll: true });
  }
  function openGate(kind, trigger) {
    openLayer(trigger);
    state.sheet = null;
    state.guest = false;
    const copy = {
      manager: ['Sửa buổi này cần quyền host', 'Vai này sửa việc đội, mô tả đội và lời mời; giá, nội dung và thời gian của buổi do host quyết định.', 'Mở Bàn làm việc', '#b6'],
      finance: ['Sửa buổi này cần quyền host', 'Vai này xác nhận tiền vào, hoàn tiền và cửa vào; nội dung, giá và thời gian của buổi do host quyết định.', 'Mở Tiền & cửa', '#b4'],
      lane: ['Sửa buổi này cần quyền host', 'Vai này quét cổng khu mình trong ngày diễn ra; giá, nội dung và thời gian của buổi do host quyết định.', 'Mở đội & quyền', '#b6'],
      helper: ['Sửa buổi này cần quyền host', 'Vai này chỉ xem và quét cổng khi được Lane lead giao; không sửa nội dung, giá hay thời gian.', 'Mở đội & quyền', '#b6'],
    }[role()] || ['Sửa buổi này cần quyền host', 'Chỉ host của buổi sửa được nội dung, giá và đội.', 'Mở Bàn làm việc', '#b6'];
    layerEl.innerHTML = `<button type="button" class="ev-scrim" data-close-layer aria-label="Đóng"></button>
      <article class="ev-card ev-gate" role="dialog" aria-modal="true" aria-labelledby="gate-title" tabindex="-1">
        <div class="ev-body">
          <span class="guest-art" aria-hidden="true">${I('lock', 20)}</span>
          <p class="card-kicker">Vì sao bị chặn</p>
          <h2 id="gate-title">${copy[0]}</h2>
          <p class="guest-lead">${copy[1]}</p>
          <p class="ev-note">Không có nút nào ở đây sửa được thay bạn: quyền được kiểm tra ở server, không chỉ ẩn nút.</p>
          <div class="ev-actions">
            <a class="btn-ink" ${cross('host', '../host/index.html', copy[3])}>${copy[2]} ${ICON.arrow}</a>
            <button type="button" class="btn-line" data-close-layer>Đóng</button>
          </div>
        </div>
      </article>`;
    layerEl.querySelector('.ev-card')?.focus({ preventScroll: true });
  }
  function openRemove(id, trigger) {
    const ev = EVENTS.find((e) => e.id === id);
    if (!ev || !isAdmin()) return;
    openLayer(trigger);
    state.sheet = null;
    state.guest = false;
    const block = removeBlock(ev);
    const source = ev.source === 'production' ? 'Bộ dữ liệu prototype không có booking nào cho buổi này.' : 'Bản ghi catalogue; prototype không có booking.';
    const tickets = block || '0 trong prototype';
    layerEl.innerHTML = `<button type="button" class="ev-scrim" data-close-layer aria-label="Đóng"></button>
      <article class="ev-card ev-remove" role="dialog" aria-modal="true" aria-labelledby="rm-title" tabindex="-1">
        <div class="ev-body">
          <p class="card-kicker">Admin · remove</p>
          <h2 id="rm-title">${esc(ev.name)}</h2>
          <p class="ev-when">${whenLine(ev)}</p>
          <div class="rm-state" data-blocked="${block ? 'true' : 'false'}">
            <b>${block ? 'Chưa remove được' : 'Đủ điều kiện trong prototype'}</b>
            <span>${block ? `${block}. Remove bị chặn để không mất vé, hoàn tiền hay tranh chấp.` : source}</span>
          </div>
          <ul class="rm-checks">
            <li data-block="${block ? 'true' : 'false'}"><span>Vé đang giữ / đã bán</span><b>${esc(tickets)}</b></li>
            <li><span>Hoàn tiền đang mở</span><b>${ev.status === 'cancelled' ? 'Có thể còn mở' : '0'}</b></li>
            <li><span>Tranh chấp đang mở</span><b>${ev.dispute ? '1 đang mở' : '0'}</b></li>
          </ul>
          <label class="rm-field">Lý do remove
            <select data-remove-reason aria-describedby="rm-why">
              <option value="">Chọn lý do…</option>
              <option value="duplicate">Trùng lặp</option>
              <option value="host">Host yêu cầu</option>
              <option value="policy">Vi phạm chính sách</option>
            </select>
          </label>
          <p class="rm-error" data-rm-error id="rm-why" role="alert" tabindex="-1" hidden></p>
          <div class="ev-actions">
            <button type="button" class="btn-danger" data-remove-confirm="${ev.id}">Remove buổi</button>
            <button type="button" class="btn-line" data-close-layer>Đóng</button>
          </div>
          <p class="ev-note">Remove thật ghi lý do, báo host và giữ lịch sử; hoàn tiền và tranh chấp phải đóng trước.</p>
        </div>
      </article>`;
    layerEl.querySelector('.ev-card')?.focus({ preventScroll: true });
  }
  let closeTimer = null;
  let layerClosing = false;
  function closeLayer(immediate = false) {
    if (layerEl.hidden || layerClosing) return;
    const finish = () => {
      closeTimer = null;
      layerClosing = false;
      layerEl.hidden = true;
      layerEl.replaceChildren();
      layerEl.classList.remove('is-closing', 'is-still');
      screenEl.classList.remove('is-locked');
      state.sheet = null;
      state.guest = false;
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    };
    if (immediate || prefersReduced()) { finish(); return; }
    layerClosing = true;
    layerEl.classList.add('is-closing');
    layerEl.classList.remove('is-still');
    closeTimer = window.setTimeout(finish, MOTION.sheetOut);
  }

  /* ── state strip ─────────────────────────────────────────────────── */
  function statesHTML() {
    return `<span class="sh-states-label">Trạng thái</span>
      <div class="sh-lens" role="radiogroup" aria-label="Người xem">
        ${ROLE_ORDER.map((k) => `<button type="button" role="radio" data-lens="${k}" aria-checked="${lens() === k}">${ROLES[k].label}</button>`).join('')}
      </div>
      <span class="sh-states-sep" aria-hidden="true"></span>
      <div class="st-chips" role="group" aria-label="Trạng thái dữ liệu">
        ${STEPS.map((s) => `<button type="button" class="st-chip" data-state-step="${s.n}" aria-current="${currentStep === s.n ? 'page' : 'false'}" aria-label="Bước ${s.n}: ${esc(s.full)}" title="${esc(s.full)}"><b>${s.n}</b>${esc(s.label)}</button>`).join('')}
      </div>`;
  }
  function syncLens() {
    $$('[data-lens]', statesEl).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.lens === lens())));
  }

  /* ── the role switch, on the stage (outside the frame) ────────────── */
  const roleSwitchEl = document.querySelector('[data-role-switch]');
  function roleSwitchHTML() {
    let out = '<span class="bb-roles-label">Vai</span>';
    let group = '';
    ROLE_ORDER.forEach((k) => {
      const meta = ROLES[k];
      if (meta.group !== group) {
        group = meta.group;
        out += `<span class="bb-roles-group">${group}</span>`;
      }
      out += `<button type="button" data-role="${k}" aria-pressed="${role() === k}" title="${meta.short}">${meta.label}</button>`;
    });
    out += `<span class="bb-role-note" data-role-note>${roleMeta().label} · ${roleMeta().short}</span>`;
    return out;
  }
  function syncRoleSwitch() {
    if (roleSwitchEl && !roleSwitchEl.dataset.built) {
      roleSwitchEl.innerHTML = roleSwitchHTML();
      roleSwitchEl.dataset.built = '1';
    }
    $$('[data-role]', roleSwitchEl || document).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === role())));
    const note = $('[data-role-note]', roleSwitchEl || document);
    if (note) note.textContent = `${roleMeta().label} · ${roleMeta().short}`;
  }
  function setRole(next) {
    if (!ROLES[next]) return;
    state.lens[currentStep] = next;
    if (!layerEl.hidden) closeLayer(true);
    syncLens();
    syncRoleSwitch();
    paint();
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
      $$('.chips, .tstrip', mainEl).forEach((row) => {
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
  let enterSeq = 0;
  let enterTimer = null;
  let lastPaintMs = 0;
  function markEnter() {
    enterSeq += 1;
    const seq = enterSeq;
    if (enterTimer) { clearTimeout(enterTimer); enterTimer = null; }
    const targets = [
      ...mainEl.querySelectorAll(':scope > .view > *:not(.map-stage)'),
      ...mainEl.querySelectorAll('.map-stage > .map-top, .map-stage > .map-sheet, .map-stage > .map-zoom'),
    ].filter((el) => !el.hidden && el.getClientRects().length > 0).slice(0, 5);
    if (prefersReduced() || !targets.length) { appEl.dataset.enter = '0'; return; }
    targets.forEach((el, i) => {
      el.classList.add('m-enter');
      el.style.setProperty('--m-i', String(i));
    });
    appEl.dataset.enter = '1';
    enterTimer = window.setTimeout(() => {
      if (seq !== enterSeq) return;
      appEl.dataset.enter = '0';
      targets.forEach((el) => {
        el.classList.remove('m-enter');
        el.style.removeProperty('--m-i');
      });
      enterTimer = null;
    }, MOTION.enter + MOTION.stagger * (targets.length - 1) + MOTION.stagger * 2);
  }
  function paint({ keepScroll = true, enter = false } = {}) {
    const started = performance.now();
    appEl.dataset.enter = '0';
    const y = mainEl.scrollTop;
    const focusKey = document.activeElement?.dataset?.focusKey || null;
    mainEl.dataset.map = viewOf(currentStep) === 'map' ? 'true' : 'false';
    appEl.dataset.view = viewOf(currentStep);
    if (viewOf(currentStep) !== 'home') state.folded = false;
    appEl.dataset.fold = String(state.folded);
    topEl.innerHTML = topHTML();
    mainEl.innerHTML = viewFor(currentStep);
    window.BBDock?.setActive('home');
    if (keepScroll) mainEl.scrollTop = y;
    else {
      /* Removing a row while scrolled must put the Undo notice in view, not above it. */
      mainEl.scrollTop = 0;
      state.folded = false;
    }
    afterPaint();
    syncFold();
    restoreFocus(focusKey);
    lastPaintMs = performance.now() - started;
    appEl.dataset.paintMs = lastPaintMs.toFixed(1);
    if (enter) markEnter();
  }
  /* Moving between the steps inside the app keeps who is looking: a guest stays a guest. */
  function goStep(n) {
    state.lens[n] = lens();
    if (window.BBStage) window.BBStage.go(n);
  }
  function renderTop() {
    topEl.innerHTML = topHTML();
  }
  function render(step) {
    const next = clampNum(Number(step) || 1, 1, STEPS.length);
    currentStep = next;
    state.typeOpen = false;
    state.areaMenu = false;
    state.quickMenu = false;
    state.folded = false;
    appEl.dataset.step = String(next);
    statesEl.innerHTML = statesHTML();
    syncRoleSwitch();
    paint({ keepScroll: false, enter: true });
    requestAnimationFrame(() => {
      $('.st-chip[aria-current="page"]', statesEl)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }
  function seedStep(n) {
    state.slices[n] = { ...PRESETS[n] };
    state.lens[n] = STEP_LENS[n];
  }
  /* keepArea: the feed-end card opens the map with exactly the filters the list had, area included. */
  function openMap(keepArea = false) {
    const s = slice();
    const area = keepArea ? s.area : 'all';
    state.slices[5] = {
      ...PRESETS[5],
      tab: s.tab,
      type: s.type,
      area,
      query: s.query,
      mapArea: area === 'all' ? null : area,
      sheetOpen: false,
    };
    goStep(5);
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
    state.typeOpen = false;
    /* Browse is the type axis: choosing a type widens back to the whole city,
       otherwise type + an empty area would keep producing zero rows. */
    if (viewOf(currentStep) === 'browse') { s.area = 'all'; s.mapArea = null; }
    paint();
  }
  function setArea(area) {
    const s = slice();
    s.area = area === 'all' || ALL_AREAS.includes(area) ? area : 'all';
    s.mapArea = s.area === 'all' ? null : s.area;
    state.areaMenu = false;
    paint();
  }
  function toggleSave(id, trigger) {
    if (lens() === 'guest') { openGuest(trigger, 'save'); return; }
    state.saved = isSaved({ id }) ? state.saved.filter((x) => x !== id) : [...state.saved, id];
    if (!layerEl.hidden && state.sheet) { openEvent(state.sheet, trigger); }
    syncSaves();
  }
  /* A heart changes in place: a repaint would send the pager back to its first card. */
  function syncSaves() {
    $$('[data-save]', mainEl).forEach((b) => {
      const ev = EVENTS.find((e) => e.id === b.dataset.save);
      if (!ev) return;
      const on = lens() !== 'guest' && isSaved(ev);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', `${on ? 'Bỏ lưu' : 'Lưu'} ${ev.name}`);
      const span = b.firstElementChild;
      if (span) span.innerHTML = on ? ICON.heartFill : ICON.heart;
    });
    const line = $('.saved-line b', mainEl);
    if (line) line.textContent = `Đã lưu ${state.saved.length} buổi`;
  }
  /* Header fold: the big search bar is the trigger. Once it has scrolled out of sight the header shows a small
     search circle (and the quick pill); back in view, the circle goes. 24px of hysteresis, so it never flickers. */
  function setFold(next) {
    if (state.folded === next) return;
    state.folded = next;
    state.areaMenu = false;
    state.quickMenu = false;
    appEl.dataset.fold = String(next);
    renderTop();
  }
  function syncFold() {
    if (viewOf(currentStep) !== 'home') { if (state.folded) setFold(false); return; }
    const bar = $('.home-search', mainEl);
    if (!bar || !bar.offsetParent) { if (state.folded) setFold(false); return; }
    const bottom = bar.getBoundingClientRect().bottom - mainEl.getBoundingClientRect().top;
    if (!state.folded && bottom < 4) setFold(true);
    else if (state.folded && bottom > 28) setFold(false);
  }
  const onMainScroll = syncFold;
  /* The band's backdrop and the peeking card follow the card that is in view. */
  function onPagerScroll(track) {
    const kids = [...track.children];
    const first = kids[0];
    const dots = track.parentElement.querySelector('[data-pager-dots]');
    if (!first || !dots) return;
    const step = (kids[1] ? kids[1].offsetLeft - first.offsetLeft : first.offsetWidth + 12) || 1;
    let i = Math.round(track.scrollLeft / step);
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) i = kids.length - 1;
    i = Math.max(0, Math.min(kids.length - 1, i));
    [...dots.children].forEach((d, k) => d.toggleAttribute('aria-current', k === i));
    kids.forEach((c, k) => { if (k === i) c.setAttribute('data-current', 'true'); else c.removeAttribute('data-current'); });
  }
  function returnToEvents() {
    mainEl.scrollTop = 0;
    syncFold();
  }
  function paintSearch() {
    const results = $('[data-search-results]', mainEl);
    if (results) results.innerHTML = searchResultsHTML();
    const clear = $('[data-search-clear]', mainEl);
    if (clear) clear.hidden = !slice().query;
  }

  /* ── events ──────────────────────────────────────────────────────── */
  /* Sibling-cluster links probe on click. If the Ngày 5 file is not there yet, the
     link becomes the real app and says "app thật" instead of opening a 404. */
  document.addEventListener('click', (event) => {
    const crossLink = event.target.closest?.('a[data-app-fallback]');
    if (!crossLink) return;
    event.preventDefault();
    openCrossLink(crossLink);
  });
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-go-step],[data-open-map],[data-open-browse],[data-see-all],[data-try-tab],[data-tab],[data-ev],[data-open-sheet],[data-type],[data-area],[data-clear],[data-clear-all],[data-search-open],[data-area-menu],[data-area-pick],[data-type-toggle],[data-guest-prompt],[data-sheet-toggle],[data-zoom],[data-map-area],[data-recent],[data-search-clear],[data-map-results],[data-close-layer],[data-save],[data-sheet-save],[data-state-step],[data-lens],[data-quick-open],[data-quick-tab],[data-quick-settings],[data-perms],[data-gate],[data-admin-remove],[data-remove-confirm],[data-undo-remove]');
    if ((state.areaMenu || state.quickMenu) && !event.target.closest('.sh-areawrap')) { state.areaMenu = false; state.quickMenu = false; renderTop(); }
    const roleBtn = event.target.closest('[data-role-switch] [data-role]');
    if (roleBtn) { setRole(roleBtn.dataset.role); return; }
    if (!el) return;

    if (el.hasAttribute('data-quick-settings')) { openQuick(el); return; }
    if (el.hasAttribute('data-close-layer')) { closeLayer(); return; }
    if (el.hasAttribute('data-perms')) { openPerms(el); return; }
    if (el.hasAttribute('data-gate')) { openGate(el.dataset.gate, el); return; }
    if (el.hasAttribute('data-admin-remove')) { openRemove(el.dataset.adminRemove, el); return; }
    if (el.hasAttribute('data-undo-remove')) {
      const id = state.notice?.undoId;
      if (!id) return;
      state.removed = state.removed.filter((x) => x !== id);
      state.notice = null;
      paint({ keepScroll: false });
      return;
    }
    if (el.hasAttribute('data-remove-confirm')) {
      const ev = EVENTS.find((e) => e.id === el.dataset.removeConfirm);
      const err = $('[data-rm-error]', layerEl);
      const reason = $('[data-remove-reason]', layerEl)?.value || '';
      if (!ev) return;
      const block = removeBlock(ev);
      if (block) {
        if (err) {
          err.hidden = false;
          err.textContent = `Chưa remove được: ${block}. Đóng vé, hoàn tiền hoặc tranh chấp trước rồi thử lại.`;
          err.focus({ preventScroll: true });
        }
        return;
      }
      if (!reason) {
        if (err) {
          err.hidden = false;
          err.textContent = 'Chọn lý do trước khi remove. Không có lý do thì không ghi được lịch sử và host không biết vì sao.';
          err.focus({ preventScroll: true });
        }
        return;
      }
      const reasonText = { duplicate: 'Trùng lặp', host: 'Host yêu cầu', policy: 'Vi phạm chính sách' }[reason] || reason;
      state.removed = [...state.removed, ev.id];
      state.saved = state.saved.filter((x) => x !== ev.id);
      state.notice = { text: `Đã remove ${ev.name} · ${reasonText}`, undoId: ev.id };
      closeLayer(true);
      paint({ keepScroll: false });
      return;
    }
    if (el.hasAttribute('data-area-menu')) { state.areaMenu = !state.areaMenu; renderTop(); return; }
    if (el.hasAttribute('data-quick-open')) { state.quickMenu = !state.quickMenu; renderTop(); return; }
    if (el.hasAttribute('data-quick-tab')) { state.quickMenu = false; setTab(el.dataset.quickTab); returnToEvents(); renderTop(); return; }
    if (el.hasAttribute('data-area-pick')) { const folded = state.folded; state.quickMenu = false; setArea(el.dataset.areaPick); if (folded) returnToEvents(); renderTop(); return; }
    if (el.hasAttribute('data-type-toggle')) { state.typeOpen = !state.typeOpen; paint(); return; }
    if (el.hasAttribute('data-guest-prompt')) { openGuest(el, el.dataset.guestPrompt); return; }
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
      goStep(4);
      requestAnimationFrame(() => $('[data-search-input]', mainEl)?.focus({ preventScroll: true }));
      return;
    }
    if (el.hasAttribute('data-open-map')) { openMap(el.dataset.openMap === 'keep'); return; }
    if (el.hasAttribute('data-see-all')) {
      const s = slice();
      state.slices[3] = { ...PRESETS[3], tab: s.tab, type: s.type, area: s.area };
      goStep(3);
      return;
    }
    if (el.hasAttribute('data-try-tab')) { setTab(el.dataset.tryTab); returnToEvents(); return; }
    if (el.hasAttribute('data-open-browse')) {
      /* Full list: Browse over every area, not the empty-area state #b3 seeds. */
      state.slices[3] = { ...PRESETS[3], area: 'all', type: slice().type };
      goStep(3);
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
      goStep(5);
      return;
    }
    if (el.hasAttribute('data-tab')) { setTab(el.dataset.tab); return; }
    if (el.hasAttribute('data-type')) {
      if (currentStep === 4 || currentStep === 5) {
        const target = state.slices[3];
        target.type = el.dataset.type;
        target.area = 'all';
        target.query = '';
        goStep(3);
        return;
      }
      const t = el.dataset.type;
      setType(el.classList.contains('tile') && el.getAttribute('aria-pressed') === 'true' ? 'all' : t);
      return;
    }
    if (el.hasAttribute('data-area')) {
      if (currentStep === 4 || currentStep === 5) {
        const target = state.slices[3];
        target.area = el.dataset.area;
        target.query = '';
        goStep(3);
        return;
      }
      setArea(el.dataset.area);
      return;
    }
    if (el.hasAttribute('data-open-sheet')) { openEvent(el.dataset.openSheet, el); return; }
    if (el.hasAttribute('data-ev')) { activate(el.dataset.ev, el); return; }
    if (el.hasAttribute('data-go-step')) {
      const n = Number(el.dataset.goStep);
      if (n === 5) { openMap(true); return; }
      /* Ngày 7: Map → danh sách giữ đúng bộ lọc và khu vực của Map, không
         trả về Home mặc định. Đây là nửa còn lại của decision `dis-next`.
         Chỉ Map→Home; Browse→Home vẫn là việc khác. */
      if (n === 1 && currentStep === 5) {
        const s = slice();
        state.slices[1] = { ...PRESETS[1], tab: s.tab, type: s.type, area: s.area, query: s.query };
      }
      goStep(n);
    }
  });

  /* ── quick settings: bảng nhanh thay cho trang Cài đặt đầy đủ ──────── */
  const QUICK_ROLE = {
    guest: { name: 'Khách', note: 'chỉ xem · đăng nhập để lưu và giữ chỗ', avatar: 'K' },
    member: { name: 'Minh Anh', note: 'Tài khoản cá nhân · đã lưu 2 buổi', avatar: 'MA' },
    host: { name: 'Nhà Chung', note: 'Host · quản lý 7 buổi', avatar: 'NC' },
    team: { name: 'Minh Anh', note: 'Manager · đội của Nhà Chung', avatar: 'MA' },
    admin: { name: 'banbe', note: 'Admin · có lý do', avatar: 'BA' },
  };
  let quickTrigger = null;
  function fillQuick(layer) {
    const copy = QUICK_ROLE[role()] || QUICK_ROLE.member;
    const set = (sel, text) => { const el = $(sel, layer); if (el) el.textContent = text; };
    set('[data-quick-avatar]', copy.avatar);
    set('[data-quick-name]', copy.name);
    set('[data-quick-role]', copy.note);
    for (const slot of $$('[data-quick-icon]', layer)) {
      if (!slot.firstChild && window.BBIcon) slot.innerHTML = window.BBIcon(slot.dataset.quickIcon, 22);
    }
  }
  function openQuick(trigger) {
    const layer = $('[data-quick-sheet]');
    if (!layer) return;
    fillQuick(layer);
    quickTrigger = trigger;
    layer.hidden = false;
    trigger?.setAttribute('aria-expanded', 'true');
    $('.sh-quick-panel', layer)?.focus({ preventScroll: true });
  }
  function closeQuick() {
    const layer = $('[data-quick-sheet]');
    if (!layer || layer.hidden) return;
    layer.hidden = true;
    quickTrigger?.setAttribute('aria-expanded', 'false');
    quickTrigger?.focus?.({ preventScroll: true });
    quickTrigger = null;
  }
  document.addEventListener('click', (event) => {
    if (event.target.closest?.('[data-quick-close]')) closeQuick();
  });

  document.addEventListener('input', (event) => {
    const input = event.target.closest?.('[data-search-input]');
    if (!input) return;
    slice().query = input.value.slice(0, 60);
    paintSearch();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !$('[data-quick-sheet]')?.hidden) { event.preventDefault(); closeQuick(); return; }
    if (event.key === 'Escape' && !layerEl.hidden) { event.preventDefault(); closeLayer(); return; }
    if (event.key === 'Escape' && (state.areaMenu || state.quickMenu)) { state.areaMenu = false; state.quickMenu = false; renderTop(); return; }
    /* Ngày 6: after Enter puts focus on a result, Escape still leaves Search. */
    if (event.key === 'Escape' && currentStep === 4 && !event.target.closest?.('[data-search-input]')) {
      event.preventDefault();
      goStep(1);
      /* Ngày 6: Home is a new DOM, so put focus back on the control that
         opens Search instead of dropping it on <body>. */
      requestAnimationFrame(() => {
        const openers = $$('[data-search-open]', mainEl);
        const opener = openers.find((el) => el.offsetParent !== null) || openers[0];
        opener?.focus({ preventScroll: true });
      });
      return;
    }
    const card = event.target.closest?.('.pcard[data-ev], .rrow[data-ev]');
    if (card && event.target === card && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      activate(card.dataset.ev, card);
      return;
    }
    const input = event.target.closest?.('[data-search-input]');
    if (input) {
      /* Ngày 6: Enter moves into the results instead of doing nothing. With
         no result it lands on the empty card's real way out. */
      if (event.key === 'Enter') {
        event.preventDefault();
        const first = $('[data-search-results] .rrow[data-ev], [data-search-results] a[href], [data-search-results] button', mainEl);
        first?.focus({ preventScroll: false });
        return;
      }
      if (event.key !== 'Escape') return;
      event.preventDefault();
      if (input.value) {
        slice().query = '';
        input.value = '';
        paintSearch();
        const clear = $('[data-search-clear]', mainEl);
        if (clear) clear.hidden = true;
        input.focus({ preventScroll: true });
      } else {
        goStep(1);
      }
      return;
    }
    const tab = event.target.closest?.('.tab[role="tab"]');
    if (tab && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      event.preventDefault();
      const tabs = $$('.tab[role="tab"]', mainEl);
      const i = tabs.indexOf(tab);
      const next = tabs[(i + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next?.focus();
      next?.click();
    }
  });

  mainEl.addEventListener('scroll', onMainScroll, { passive: true });
  mainEl.addEventListener('scroll', (event) => {
    if (event.target.matches?.('[data-pager]')) onPagerScroll(event.target);
  }, { passive: true, capture: true });

  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => {
      if (viewOf(currentStep) === 'map') layoutMap();
    }).observe(screenEl);
  }
  window.addEventListener('resize', () => {
    if (viewOf(currentStep) === 'map') layoutMap();
  });

  window.bbScreen = {
    steps: STEPS.length,
    roles: ROLE_ORDER,
    render,
    motion: MOTION,
    get role() { return role(); },
    get lastPaintMs() { return lastPaintMs; },
    reset() {
      state = fresh();
      closeLayer(true);
      mapRefs = null;
      syncLens();
      syncRoleSwitch();
    },
  };
  syncRoleSwitch();
})();
