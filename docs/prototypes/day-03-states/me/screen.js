/* Cụm "Của tôi" · Ngày 3/8 — chín trạng thái thật trên vỏ của ngày 2.
 *
 * Ngày 2 dựng vỏ (rail nhóm + dock + header cùng chiều cao). Ngày 3 không đổi
 * vỏ: nó hỏi vỏ có đứng được khi dữ liệu xấu không. Mỗi bước là MỘT trạng thái,
 * không phải một màn mới, và mọi trạng thái đều mang theo nguồn của nó:
 *
 *   b1  Lịch · tài khoản mới: 0 đã lưu, 0 vé          (chuỗi thật, Schedule.jsx)
 *   b2  Lịch · dữ liệu thật + sổ trạng thái 0          (favorites thật, luật thật)
 *   b3  Hộp thư · chưa có cuộc trò chuyện              (chuỗi thật, Inbox.jsx)
 *   b4  Hộp thư · danh sách thật 2 thread              (2 thread thật)
 *   b5  Một thread đang mở                             (chat_greeting thật)
 *   b6  Thread đã xoá với bạn                          (hộp xác nhận thật)
 *   b7  Tài khoản thiếu ảnh / handle / tên tổ chức     (rơi về thật, Account.jsx)
 *   b8  Khách: lời chào + hộp xin đăng nhập            (Welcome.jsx + guestAccess.js)
 *   b9  Host: chế độ tổ chức đã bật, chưa có gì        (Account.jsx tab Tổ chức)
 *
 * Thứ chưa từng có trong app được ghi "chưa có" ngay trên màn, không vẽ ra:
 * màn "đã xoá" để mở lại, hoàn tác xoá, số badge khi chưa có mục, và bất kỳ
 * trạng thái hết vé / huỷ / giữ chỗ hết hạn nào mà bộ dữ liệu thật không có.
 *
 * Contract: window.bbScreen = { steps: 9, render, reset }.
 */
(() => {
  'use strict';

  const KEY = 'bb:me:state';
  const TODAY = '2026-11-28';
  const NOW_TEXT = 'Bây giờ 10:00 · T7 28.11';

  /* ── dữ liệu thật (nhánh test v2.3, đối chiếu production 2026-11-27) ── */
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

  /* Six glyphs the app already uses (HomeDiscoveryParts.jsx), same as day 2. */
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

  /* Host greeting = events.chat_greeting (real). The guest lines and the second
     host reply are marked as sample copy on the thread itself. */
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

  /* Fixture "Trung" of the golden set: no avatar, no email, no phone, no handle. */
  const ACCOUNT = { name: 'Trung', handle: '', email: '', phone: '', avatar: '' };
  const HOST_FALLBACK = 'Chưa đặt tên';

  /* Nine states. `info` is the prototype margin note: what it is, where the
     string/rule comes from, and what is deliberately absent. */
  const STEPS = {
    1: {
      screen: 'schedule', day: TODAY, mode: 'mine', saved: [],
      info: {
        kind: 'empty', kindLabel: 'Trống',
        title: 'Tài khoản mới: chưa lưu gì, chưa có vé',
        source: 'Chuỗi thật của màn trống — src/screens/Schedule.jsx, EmptyState scene="freeDay". Số 0 là của một tài khoản mới, không phải của tài khoản Trung ở b2.',
        body: 'Ngày 28.11 vẫn có 2 buổi công khai thật (chợ phiên 16:00, bữa chay 18:30). Lối ra nằm ngay trong khối trống, không phải một câu an ủi.',
      },
    },
    2: {
      screen: 'schedule', day: TODAY, mode: 'mine', saved: BASE_SAVED,
      info: {
        kind: 'real', kindLabel: 'Dữ liệu thật',
        title: 'Hai buổi đã lưu, 0 vé, 0 giữ chỗ',
        source: 'Danh sách Đã lưu đọc từ favorites (note 99); nhãn nguồn "Đã lưu" là sourceLabel() của src/lib/schedulePresentation.js.',
        body: 'Sổ bên phải đếm 0 cho vé, giữ chỗ, giữ chỗ hết hạn, huỷ, hết chỗ — vì bộ dữ liệu này thật sự không có. Luật của app được ghi cạnh số 0, không vẽ trạng thái không tồn tại.',
      },
    },
    3: {
      screen: 'inbox', emptyInbox: true,
      info: {
        kind: 'empty', kindLabel: 'Trống',
        title: 'Hộp thư của người chưa nhắn ai',
        source: 'Chuỗi thật — src/screens/Inbox.jsx: EmptyState "Chưa có cuộc trò chuyện nào" + "Nhắn cho người tổ chức từ trang sự kiện…"; tab Thông báo: "Chưa có thông báo nào."',
        body: '0 cuộc trò chuyện, 0 chưa đọc. Không badge vì không có gì để đếm. Hành động "Tìm sự kiện" là hành động thật (goHome).',
      },
    },
    4: {
      screen: 'inbox',
      info: {
        kind: 'real', kindLabel: 'Danh sách thật',
        title: 'Hai cuộc trò chuyện, một chưa đọc',
        source: 'bunchay (đã đọc) + maydo (chưa đọc), cùng host Nhà Chung; lời chào là events.chat_greeting thật.',
        body: 'Ở 390 danh sách này là màn đứng. Bấm một dòng thì đẩy thread (b5), Back trả về đúng dòng đó, và dòng mang aria-pressed="true".',
      },
    },
    5: {
      screen: 'inbox', thread: 'maydo', inboxSelected: true,
      info: {
        kind: 'real', kindLabel: 'Một thread',
        title: 'Thread đang mở: Một Buổi May Đo',
        source: 'Câu đầu là chat_greeting thật của sự kiện maydo; các tin sau là tin minh hoạ, ghi rõ ngay dưới thread.',
        body: 'Mở thread đánh dấu đã đọc, nên số chưa đọc về 0 — không phải badge bị mất. Ở 390 đây là màn đẩy, Back "‹ Hộp thư" về b4.',
      },
    },
    6: {
      screen: 'inbox', deleted: true,
      info: {
        kind: 'deleted', kindLabel: 'Đã xoá',
        title: 'Đã xoá với bạn, host vẫn giữ',
        source: 'Hộp xác nhận thật của src/screens/Inbox.jsx (deleteThreadForMe): "Chỉ xoá với bạn. Người kia vẫn giữ cuộc trò chuyện…"',
        body: 'Sau khi xoá, app chỉ làm dòng biến mất; màn "đã xoá" và nút hoàn tác chưa có. Đã lưu trữ là việc khác, có thật, và trống thì nói trống.',
      },
    },
    7: {
      screen: 'account', accountTab: 'personal',
      info: {
        kind: 'missing', kindLabel: 'Thiếu dữ liệu',
        title: 'Tài khoản thiếu ảnh, handle, tên tổ chức',
        source: 'Rơi về thật của src/screens/Account.jsx: chữ lồng từ tên, organizer chưa đặt tên hiện "Chưa đặt tên", profileName rơi về email rồi "Bạn".',
        body: 'Fixture "Trung" không có avatar, email, số điện thoại hay handle. Mỗi chỗ thiếu được ghi "chưa có" thay vì một ô xám hay một ảnh mẫu.',
      },
    },
    8: {
      screen: 'account', guest: true,
      info: {
        kind: 'guest', kindLabel: 'Khách',
        title: 'Chưa đăng nhập thì chưa có "Của tôi"',
        source: 'src/lib/guestAccess.js (promptCopy "account") + src/screens/Welcome.jsx (lời chào). Khách chỉ mở Home, Map, Event, Search, Browse.',
        body: 'Hai màn thật đặt cạnh nhau cho bước này: lời chào và hộp xin đăng nhập. "Để sau" quay lại xem tiếp — không có ngõ cụt, không màn mới.',
      },
    },
    9: {
      screen: 'account', accountTab: 'host', host: true,
      info: {
        kind: 'host', kindLabel: 'Host',
        title: 'Chế độ tổ chức đã bật, chưa có sự kiện',
        source: 'src/screens/Account.jsx tab Tổ chức: "Chế độ tổ chức", bốn ô hostTiles, organizer "Chưa đặt tên", ActionCenter không hiện khi không có việc.',
        body: 'Badge chỉ hiện khi có mục thật (aria-label "N mục mới"), ở đây 0 nên không badge. Ô "Sự kiện" để trống giá trị thay vì bịa số.',
      },
    },
  };

  const SCREEN_LABEL = { schedule: 'Lịch', inbox: 'Hộp thư', account: 'Tài khoản' };

  const DEFAULT_STATE = {
    mode: 'mine',
    day: TODAY,
    thread: 'maydo',
    inboxSelected: false,
    emptyInbox: false,
    deleted: false,
    eventId: null,
    tab: 'messages',
    filter: 'all',
    accountDetail: false,
    accountTab: 'personal',
    guest: false,
    host: false,
    saved: BASE_SAVED.slice(),
    prefs: { push: false, digest: false, reminder: true, hosting: false },
    read: {},
    sent: {},
  };

  /* ── state, storage ──────────────────────────────────────────────── */
  const clone = (value) => JSON.parse(JSON.stringify(value));
  function load() {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const saved = JSON.parse(raw);
      return {
        ...clone(DEFAULT_STATE),
        ...saved,
        prefs: { ...DEFAULT_STATE.prefs, ...(saved.prefs || {}) },
        read: { ...(saved.read || {}) },
        sent: { ...(saved.sent || {}) },
        saved: Array.isArray(saved.saved) ? saved.saved.filter((id) => EV[id]) : BASE_SAVED.slice(),
      };
    } catch {
      return clone(DEFAULT_STATE);
    }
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
  /* After Back from a thread, b4 is still the list that was left, so the row
     that had been open keeps aria-pressed="true" instead of losing its place. */
  let returnedThread = false;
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
    return a.m === b.m ? `${a.d} – ${b.d}.${pad2(b.m)}` : `${a.d}.${pad2(a.m)} – ${b.d}.${pad2(b.m)}`;
  }
  function weekDays(iso) {
    const start = mondayOf(iso);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }

  const savedIds = () => state.saved.filter((id) => EV[id]);
  const savedEvents = () => savedIds().map((id) => EV[id]).sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`));
  const isSaved = (id) => state.saved.includes(id);
  const threads = () => (state.emptyInbox ? [] : state.deleted ? THREADS.filter((t) => t.id !== 'bunchay') : THREADS);
  const isUnread = (t) => !!t.unread && !state.read[t.id];
  const unreadCount = () => threads().filter(isUnread).length;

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

  /* ── shared chrome (day-2 shell, unchanged) ──────────────────────── */
  const SHELL_ITEMS = [
    { key: 'schedule', step: 1, label: 'Lịch' },
    { key: 'inbox', step: 4, label: 'Hộp thư', dot: true },
    { key: 'account', step: 7, label: 'Tài khoản' },
  ];
  const SHELL_OUTS = [
    { key: 'discover', label: 'Khám phá', href: '../discover/index.html', app: 'https://www.banbe.app/' },
    /* The day-3 host cluster is not on disk yet (checked 2026-11-29). Point at the
       real app instead of a sibling that 404s; STANDARD asks for "app thật" then. */
    { key: 'host', label: 'Host', href: 'https://www.banbe.app/projects', app: null, real: true },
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
          <a class="me-dock-item" href="${out.href}"${out.app ? ` data-app="${out.app}"` : ''}${out.real ? ' target="_blank" rel="noreferrer" title="Host · app thật"' : ''} data-cluster="${out.key}">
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
          <a class="me-rail-item" href="${out.href}"${out.app ? ` data-app="${out.app}"` : ''}${out.real ? ' target="_blank" rel="noreferrer"' : ''} data-cluster="${out.key}"
            aria-label="${out.real ? 'Host · app thật' : out.label}" title="${out.real ? 'Host · app thật' : out.label}">
            ${ICON[out.key]}<span>${out.label} <span class="me-out">↗</span></span>
          </a>`).join('')}
      </div>
    </nav>`;
  }

  function backTarget() {
    if (state.accountDetail) return { kind: 'detail', step: lastStep, label: 'Tài khoản' };
    /* A thread is a push at 390; from 834 the list never left, so CSS hides it. */
    if (lastStep === 5) return { kind: 'detail', step: 4, label: 'Hộp thư' };
    const top = trail[trail.length - 1];
    return top ? { kind: 'trail', step: top.step, label: top.label } : null;
  }

  function bar() {
    const back = backTarget();
    const titles = { schedule: 'Lịch', inbox: 'Hộp thư', account: 'Tài khoản' };
    const controls = {
      schedule: `<button type="button" class="me-pill" data-act="today" ${state.day === TODAY ? 'disabled' : ''}>Hôm nay</button>`,
      inbox: unreadCount() > 0
        ? `<button type="button" class="me-pill" data-act="filter" data-filter="${state.filter === 'unread' ? 'all' : 'unread'}" aria-pressed="${state.filter === 'unread'}">${unreadCount()} chưa đọc</button>`
        : '',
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

  /* The prototype margin note. Marked so nobody reads it as app UI. */
  function stateBand(info) {
    return `<aside class="me-state" data-kind="${info.kind}" aria-label="Ghi chú prototype">
      <p class="me-state-k">Ghi chú prototype · trạng thái ${lastStep}/9 · ${esc(info.kindLabel)}</p>
      <p class="me-state-t">${esc(info.title)}</p>
      <p class="me-state-s">${info.source}</p>
      <p class="me-state-b">${info.body}</p>
    </aside>`;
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
          </button>`).join('') : '<p class="me-empty-row">0 sự kiện. Chưa có gì để mở trong tuần này.</p>'}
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
        <p class="me-source">Nguồn: ${discover ? 'sự kiện công khai (chưa lưu)' : 'Đã lưu · favorites, note 99'} — ${discover ? 'không phải vé' : 'không phải vé'}</p>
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

  function scheduleLedger() {
    const zeros = lastStep === 1;
    return `<div class="me-ledger">
      <p class="me-kicker">Sổ trạng thái</p>
      <ul>
        <li><span>Đã lưu</span><b>${savedEvents().length}</b></li>
        <li><span>Vé / đặt chỗ</span><b>0</b></li>
        <li><span>Đang giữ chỗ</span><b>0</b></li>
        <li><span>Chờ host xác nhận</span><b>0</b></li>
        <li><span>Giữ chỗ đã hết hạn</span><b>0</b><em>không lên lịch</em></li>
        <li><span>Sự kiện đã huỷ</span><b>0</b><em>rời lịch</em></li>
        <li><span>Đã hết chỗ</span><b>0</b><em>vẫn hiện, không phải vé</em></li>
      </ul>
      <p class="me-note">${zeros
        ? 'Tài khoản mới nên mọi dòng bằng 0 — đây là số thật của trạng thái trống, không phải badge giữ chỗ.'
        : 'Số 0 là thật: không có đặt chỗ nào, không buổi nào bị huỷ hay hết chỗ trong bộ dữ liệu này.'}</p>
      <p class="me-rule-src">Luật: <code>schedulePresentation.js</code> — giữ chỗ hết hạn không phải kế hoạch (:37); sự kiện huỷ rời lịch (:61); kế hoạch chưa có giờ được đếm riêng (:64).</p>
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
        <li><span>Thông báo</span><b>0</b></li>
      </ul>
      ${scheduleLedger()}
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
            <h3>${state.mode === 'mine' ? 'Ngày này còn trống!' : (EVENTS.length ? 'Hôm nay chưa có buổi nào' : 'Sắp có buổi mới thôi!')}</h3>
            <p>${state.mode === 'mine'
              ? 'Chưa có kế hoạch nào. Tìm một buổi vui để gặp người mới nhé.'
              : (next ? 'Không có sự kiện công khai nào ngày này. Ngày có chấm là ngày có sự kiện.' : 'Hiện chưa có sự kiện công khai sắp tới nào để đặt chỗ. Xem bản đồ hoặc quay lại sau nhé.')}</p>
            ${state.mode === 'mine'
              ? `<button type="button" class="me-link" data-act="mode" data-mode="discover">Khám phá sự kiện ngày này →</button>`
              : (next
                ? `<button type="button" class="me-link" data-act="day" data-day="${next}">Tới ${shortDate(next)} →</button>`
                : `<a class="me-link" href="../discover/index.html" data-app="https://www.banbe.app/">Mở bản đồ ↗</a>`)}
            <p class="me-exit-note">Lối ra thật của app: đổi sang Khám phá cùng ngày, hoặc mở bản đồ. Không có màn "chưa có gì" riêng.</p>
          </div>` : `<div class="me-agenda">${items.map((ev) => scheduleCard(ev, state.mode)).join('')}</div>`}

          ${stateBand(STEPS[lastStep].info)}
          <p class="me-note">${state.mode === 'mine'
            ? 'Sự kiện đã lưu hiện trên lịch ở mọi thiết bị. Thêm vào lịch chỉ tạo file .ics trên máy bạn.'
            : 'Gợi ý khám phá là sự kiện công khai, không phải vé. Nét đứt để không lẫn với kế hoạch đã lưu.'}</p>
          <p class="me-foot">Của tôi · Lịch · dữ liệu 27.11.2026 · giá VND</p>
        </div>
        ${scheduleAside()}
      </div>
    </section>`;
  }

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
    const list = threads();
    const unread = unreadCount();
    return `<section class="me-index" aria-label="Cuộc trò chuyện">
      <div class="me-month"><p class="me-kicker">Hoạt động</p></div>
      <div class="me-seg" role="tablist" aria-label="Tin nhắn hoặc Thông báo">
        <button type="button" class="me-seg-btn" role="tab" data-act="tab" data-tab="messages" aria-selected="${state.tab === 'messages'}">Tin nhắn${unread ? ` · ${unread}` : ''}</button>
        <button type="button" class="me-seg-btn" role="tab" data-act="tab" data-tab="notifications" aria-selected="${state.tab === 'notifications'}">Thông báo</button>
      </div>
      ${state.tab === 'notifications' ? `<p class="me-empty-row">Chưa có thông báo nào. Tài khoản này không có vé, thanh toán hay hoàn tiền nào để báo.</p>` : `
      <div class="me-chips" role="group" aria-label="Lọc cuộc trò chuyện">
        <button type="button" class="me-chip" data-act="filter" data-filter="all" aria-pressed="${state.filter === 'all'}">Tất cả</button>
        <button type="button" class="me-chip" data-act="filter" data-filter="unread" aria-pressed="${state.filter === 'unread'}">Chưa đọc</button>
      </div>
      ${lastStep === 3 ? inlineEmptyInbox() : ''}
      ${lastStep === 6 ? inlineDeleted() : ''}
      <div class="me-rows">
        ${list.length ? list
          .filter((th) => state.filter !== 'unread' || isUnread(th))
          .map((th) => {
            const ev = EV[th.ev];
            const unreadRow = isUnread(th);
            const active = (lastStep === 5 || returnedThread) && state.thread === th.id;
            return `<button type="button" class="me-row" data-act="thread" data-id="${th.id}"
              data-unread="${unreadRow ? '1' : '0'}" aria-pressed="${active}" aria-label="Mở cuộc trò chuyện ${esc(ev.title)}">
              <img class="me-thumb" src="${ev.photo}" alt="" width="42" height="42">
              <span class="me-row-text">
                <span class="me-row-title">${unreadRow ? '<span class="me-dot" aria-label="Chưa đọc"></span>' : ''}${esc(ev.title)}</span>
                <span class="me-row-meta">${esc(ev.host)} · ${shortDate(ev.day)}</span>
                <span class="me-row-snippet">${esc(threadSnippet(th))}</span>
              </span>
              <span class="me-row-end">${th.at}</span>
            </button>`;
          }).join('')
          : (list.length ? '<p class="me-empty-row">Không có cuộc trò chuyện chưa đọc.</p>' : '')}
      </div>
      <p class="me-note">Cuộc trò chuyện chỉ có khi bạn nhắn host hoặc host nhắn bạn. Không có badge tự sinh.</p>`}
    </section>`;
  }

  /* The 390 frame shows only the index column, so these two states carry their
     whole message inside it; from 834 the pane says the same thing in full. */
  function inlineEmptyInbox() {
    return `<div class="me-inline-state" data-only="narrow">
      <p class="me-state-k">Ghi chú prototype · trạng thái 3/9 · Trống</p>
      <h3>Chưa có cuộc trò chuyện nào</h3>
      <p>Nhắn cho người tổ chức từ trang sự kiện. Cuộc trò chuyện sẽ hiện ở đây.</p>
      <a class="me-link" href="../discover/index.html" data-app="https://www.banbe.app/">Tìm sự kiện ↗</a>
      <p class="me-exit-note">0 cuộc trò chuyện · 0 chưa đọc · không badge.</p>
    </div>`;
  }

  function inlineDeleted() {
    return `<div class="me-inline-state" data-only="narrow" data-kind="deleted">
      <p class="me-state-k">Ghi chú prototype · trạng thái 6/9 · Đã xoá</p>
      <h3>Đã xoá với bạn</h3>
      <p>“Chỉ xoá với bạn. Người kia vẫn giữ cuộc trò chuyện. Nếu họ nhắn lại cho bạn, cuộc trò chuyện sẽ hiện lại.”</p>
      <p>Dòng còn lại là cuộc trò chuyện chưa xoá. Màn “đã xoá” và nút hoàn tác: <b>chưa có</b>.</p>
      <p>Kho lưu trữ trống: “Chưa có cuộc trò chuyện nào được lưu trữ.”</p>
      <a class="me-link" href="../discover/index.html" data-app="https://www.banbe.app/">Tìm sự kiện khác ↗</a>
    </div>`;
  }

  function inboxEmptyPane() {
    return `<section class="me-pane" aria-label="Hộp thư trống">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Hộp thư</p>
            <h2 class="me-pane-title">Chưa có<br>cuộc trò chuyện</h2>
            <p class="me-pane-sub">Một cuộc trò chuyện chỉ hình thành khi bạn nhắn host hoặc host nhắn bạn. Chưa có gì để đánh dấu đã đọc.</p>
          </div>
          ${stateBand(STEPS[lastStep].info)}
          <div class="me-empty">
            <h3>Chưa có cuộc trò chuyện nào</h3>
            <p>Nhắn cho người tổ chức từ trang sự kiện. Cuộc trò chuyện sẽ hiện ở đây.</p>
            <a class="me-link" href="../discover/index.html" data-app="https://www.banbe.app/">Tìm sự kiện ↗</a>
            <p class="me-exit-note">Hành động thật của app là về Home để tìm sự kiện; ở đây nó mở cụm Khám phá.</p>
          </div>
          <h3 class="me-h3">Tab Thông báo</h3>
          <p class="me-quiet">“Chưa có thông báo nào.” Tài khoản này không có vé, thanh toán, hoàn tiền hay tranh chấp nào, nên chưa có gì để báo.</p>
          <p class="me-foot">Của tôi · Hộp thư · không badge tự sinh</p>
        </div>
        ${inboxAside()}
      </div>
    </section>`;
  }

  function inboxBoardPane() {
    const unread = unreadCount();
    return `<section class="me-pane" aria-label="Chưa chọn cuộc trò chuyện">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Hộp thư</p>
            <h2 class="me-pane-title">Chọn một<br>lá thư</h2>
            <p class="me-pane-sub">Danh sách bên trái ở nguyên khi bạn mở một cuộc trò chuyện. ${threads().length} cuộc trò chuyện, ${unread} chưa đọc.</p>
          </div>
          ${stateBand(STEPS[lastStep].info)}
          <div class="me-empty">
            <h3>Chưa chọn cuộc trò chuyện nào</h3>
            <p>Bấm một dòng ở mục lục, hoặc dùng bàn phím: ↑ ↓ để chọn, Enter để mở, Esc để quay lại.</p>
            ${threads().filter(isUnread).length ? `<button type="button" class="me-link" data-act="thread" data-id="${threads().filter(isUnread)[0].id}">Mở cuộc trò chuyện chưa đọc →</button>` : ''}
          </div>
          <p class="me-foot">Của tôi · Hộp thư · không badge tự sinh</p>
        </div>
        ${inboxAside()}
      </div>
    </section>`;
  }

  function inboxDeletedPane() {
    return `<section class="me-pane" aria-label="Cuộc trò chuyện đã xoá">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Hộp thư · Một cuộc trò chuyện đã xoá</p>
            <h2 class="me-pane-title">Đã xoá<br>với bạn</h2>
            <p class="me-pane-sub">Host vẫn giữ cuộc trò chuyện. Nó chỉ biến mất khỏi hộp thư của bạn, và quay lại nếu họ nhắn tiếp.</p>
          </div>
          ${stateBand(STEPS[lastStep].info)}

          <div class="me-dialog" role="group" aria-label="Hộp xác nhận thật của app">
            <p class="me-dialog-k">Hộp xác nhận thật · chép nguyên văn</p>
            <h3>Xoá cuộc trò chuyện này?</h3>
            <p>Chỉ xoá với bạn. Người kia vẫn giữ cuộc trò chuyện. Nếu họ nhắn lại cho bạn, cuộc trò chuyện sẽ hiện lại.</p>
            <div class="me-dialog-acts">
              <span class="me-dialog-btn">Huỷ</span>
              <span class="me-dialog-btn" data-danger="1">Xoá</span>
            </div>
          </div>

          <h3 class="me-h3">Sau khi bấm Xoá</h3>
          <ul class="me-facts">
            <li><span>Dòng trong hộp thư</span><b>biến mất</b></li>
            <li><span>Với host</span><b>vẫn còn</b></li>
            <li><span>Hiện lại khi host nhắn</span><b>có, theo câu trên</b></li>
            <li><span>Màn “đã xoá” để xem lại</span><b class="me-absent">chưa có</b></li>
            <li><span>Hoàn tác</span><b class="me-absent">chưa có</b></li>
          </ul>

          <h3 class="me-h3">Đã lưu trữ — trạng thái khác, có thật</h3>
          <p class="me-quiet">Mục “Đã lưu trữ” nằm trong menu của Hộp thư. Trống thì app nói “Chưa có cuộc trò chuyện nào được lưu trữ.” Ở bước này: 0 cuộc trò chuyện được lưu trữ, 1 dòng còn lại trong hộp thư.</p>

          <p class="me-note">Bước này không phải một dòng thời gian: nó là trạng thái sau khi xoá. Danh sách đầy đủ trước khi xoá ở b4.</p>
          <p class="me-foot">Của tôi · Hộp thư · xoá với bạn, không xoá với host</p>
        </div>
        ${inboxAside()}
      </div>
    </section>`;
  }

  function inboxAside() {
    const list = threads();
    return `<aside class="me-aside" aria-label="Trong hộp thư">
      <p class="me-kicker">Trong hộp thư</p>
      <p class="me-aside-num">${list.length}<span>cuộc trò chuyện</span></p>
      <ul class="me-aside-list">
        ${list.map((t) => `<li><span>${isUnread(t) ? '● ' : ''}${esc(EV[t.ev].host)}</span><b>${esc(EV[t.ev].title)}</b></li>`).join('')}
        <li><span>Chưa đọc</span><b>${unreadCount()}</b></li>
        <li><span>Đã lưu trữ</span><b>0</b></li>
        <li><span>Đã xoá với bạn</span><b>${lastStep === 6 ? 1 : 0}</b></li>
      </ul>
      <p class="me-note">Chưa đọc là chấm trên dòng, không phải badge số. Con số đếm từ chính danh sách bên trái.</p>
      <hr class="me-aside-rule">
      <a class="me-link" href="../discover/index.html" data-app="https://www.banbe.app/">Tìm sự kiện ↗</a>
    </aside>`;
  }

  function messageBlock(msg) {
    const th = THREADS.find((row) => row.id === state.thread) || THREADS[0];
    return `<div class="me-msg" data-mine="${msg.who === 'me' ? '1' : '0'}">
      <div class="me-msg-meta"><b>${msg.who === 'me' ? 'Bạn' : esc(EV[th.ev].host)}</b><span>${msg.at}</span></div>
      <p class="me-msg-text">${esc(msg.text)}</p>
    </div>`;
  }

  function threadBody(th) {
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

  function inboxThreadPane() {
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
          ${stateBand(STEPS[lastStep].info)}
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
            ${stateBand(STEPS[lastStep].info)}
            <div class="me-empty">
              <h3>Khi có, thông báo sẽ ở đây</h3>
              <p>Vé được xác nhận, nhắc trước giờ bắt đầu, hoàn tiền đã gửi, và thay đổi từ host. Cùng một danh sách với app thật, không thêm loại mới.</p>
              <button type="button" class="me-link" data-act="tab" data-tab="messages">Về Tin nhắn →</button>
            </div>
            <p class="me-foot">Của tôi · Hộp thư · Thông báo · 0 mục</p>
          </div>
          ${inboxAside()}
        </div>
      </section>`;
    }
    if (lastStep === 3) return inboxEmptyPane();
    if (lastStep === 6) return inboxDeletedPane();
    if (lastStep === 5) return inboxThreadPane();
    return inboxBoardPane();
  }

  /* ── account ─────────────────────────────────────────────────────── */
  const initialOf = (name) => (name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  function accountTabs() {
    return `<div class="me-seg" role="tablist" aria-label="Tổ chức hoặc Cá nhân">
      <button type="button" class="me-seg-btn" role="tab" data-act="accounttab" data-tab="host" aria-selected="${state.accountTab === 'host'}">Tổ chức</button>
      <button type="button" class="me-seg-btn" role="tab" data-act="accounttab" data-tab="personal" aria-selected="${state.accountTab === 'personal'}">Cá nhân</button>
    </div>`;
  }

  function accountIndexSparse() {
    return `<section class="me-index" aria-label="Tài khoản">
      <div class="me-id">
        <span class="me-monogram" aria-hidden="true" data-photo="0">${initialOf(ACCOUNT.name)}</span>
        <span>
          <span class="me-name">${esc(ACCOUNT.name)}</span>
          <span class="me-role">Thành viên</span>
        </span>
      </div>
      ${accountTabs()}

      <div class="me-tiles">
        <button type="button" class="me-tile" data-act="flash" data-msg="Chưa có vé nào. Hai sự kiện đã lưu không phải là đặt chỗ.">
          <b>0</b><span>Vé sắp tới</span>
        </button>
        <button type="button" class="me-tile" data-act="nav" data-step="1">
          <b>${savedIds().length}</b><span>Đã lưu</span>
        </button>
        <button type="button" class="me-tile" data-act="nav" data-step="4">
          <b>${THREADS.length}</b><span>Hội thoại</span>
        </button>
      </div>

      ${inlineMissing()}

      <div class="me-group">
        <h2>Hoạt động</h2>
        ${line({ label: 'Đang theo dõi', sub: 'Host và người tổ chức bạn theo', end: 'chưa có', msg: 'Bản dựng không có dữ liệu theo dõi.' })}
        ${line({ label: 'Đội sự kiện', sub: 'Lời mời và thành viên', end: 'chưa có', msg: 'Chưa có đội nào trong bản dựng.' })}
        ${line({ label: 'Năm của bạn trên banbe', sub: 'Số liệu cá nhân', end: 'chưa có', msg: 'Bản dựng chưa có số liệu năm.' })}
      </div>

      <div class="me-group">
        <h2>Ứng dụng</h2>
        ${line({ label: 'Hồ sơ & đăng nhập', sub: 'Tên, số điện thoại, mật khẩu', end: 'app thật', msg: 'Màn sửa tên có trong app thật (Account › Hồ sơ & đăng nhập). Prototype chưa dựng màn đó.' })}
        ${line({ label: 'Tùy chọn thông báo', sub: 'Đẩy, email thứ Năm, nhắc 24 giờ', end: '1 bật', act: 'prefs', active: state.accountDetail })}
        ${line({ label: 'Gợi ý Dành cho bạn', sub: 'Sở thích và mục tiêu', end: 'chưa dựng', msg: 'Bản dựng chưa có màn sở thích.' })}
        ${line({ label: 'Giao diện', sub: 'Sáng hoặc Tối', end: 'Sáng', msg: 'Prototype chỉ có một tông giấy.' })}
        ${line({ label: 'Phông chữ & hiển thị khác', sub: 'Phông chữ: Be Vietnam Pro', end: 'app thật', msg: 'Màn này có trong app thật; prototype chưa dựng.' })}
        ${line({ label: 'Ngôn ngữ', sub: 'Tiếng Việt', end: 'VI', msg: 'Prototype chỉ có tiếng Việt.' })}
        ${line({ label: 'Quyền riêng tư & bảo mật', sub: 'Face ID, người bị chặn, xoá tài khoản', end: 'chưa dựng', msg: 'Bản dựng chưa có màn bảo mật.' })}
      </div>

      <div class="me-group">
        <h2>Hỗ trợ</h2>
        ${line({ label: 'Hướng dẫn', sub: 'Cách đặt chỗ, huỷ, hoàn tiền', end: 'app thật', msg: 'Hướng dẫn chỉ có trong app thật.' })}
        ${line({ label: 'Hỏi & Đáp', sub: 'Câu hỏi thường gặp', end: 'app thật', msg: 'Hỏi & Đáp chỉ có trong app thật.' })}
        ${line({ label: 'Điều khoản & chính sách', sub: 'Bản hiện hành', end: 'app thật', msg: 'Điều khoản chỉ có trong app thật.' })}
      </div>
      <p class="me-note">Tài khoản là fixture “Trung” của bộ golden: không có ảnh, email, số điện thoại hay handle. Không hiện ô xám thay cho dữ liệu thiếu.</p>
    </section>`;
  }

  function inlineMissing() {
    return `<div class="me-inline-state" data-only="narrow" data-kind="missing">
      <p class="me-state-k">Ghi chú prototype · trạng thái 7/9 · Thiếu dữ liệu</p>
      <h3>Hồ sơ đang thiếu</h3>
      <ul class="me-facts">
        <li><span>Ảnh đại diện</span><b class="me-absent">chưa có</b></li>
        <li><span>Handle</span><b class="me-absent">chưa có</b></li>
        <li><span>Email</span><b class="me-absent">chưa có</b></li>
        <li><span>Số điện thoại</span><b class="me-absent">chưa có</b></li>
        <li><span>Tên tổ chức</span><b>“${HOST_FALLBACK}”</b></li>
      </ul>
      <p>Thay cho ảnh, app dùng chữ lồng “${initialOf(ACCOUNT.name)}”. Không có handle nên không có nút “Xem hồ sơ”.</p>
      <button type="button" class="me-link" data-act="flash" data-msg="Màn sửa tên có trong app thật. Prototype chưa dựng màn đó — chưa có.">Sửa ở đâu? →</button>
    </div>`;
  }

  function accountIndexHost() {
    return `<section class="me-index" aria-label="Tài khoản tổ chức">
      <div class="me-id" data-host="1">
        <span class="me-monogram" aria-hidden="true" data-wide="1" data-photo="0">${initialOf(HOST_FALLBACK)}</span>
        <span>
          <span class="me-name">${HOST_FALLBACK}</span>
          <span class="me-role">Người tổ chức</span>
        </span>
      </div>
      ${accountTabs()}

      <button type="button" class="me-line me-hostmode" data-act="flash" data-msg="Chế độ tổ chức đang bật. Tắt lúc nào cũng được — trong app thật; prototype không ghi vào tài khoản." role="switch" aria-checked="true">
        <span class="me-line-text">
          <span class="me-line-label">Chế độ tổ chức</span>
          <span class="me-line-sub">Đang bật. Bốn mục của host hiện bên dưới.</span>
        </span>
        <span class="me-switch" aria-hidden="true"><i></i></span>
      </button>

      <div class="me-tiles me-tiles-4">
        <button type="button" class="me-tile" data-act="flash" data-msg="Chưa có sự kiện nào do tài khoản này tổ chức.">
          <b class="me-absent">chưa có</b><span>Sự kiện</span>
        </button>
        <button type="button" class="me-tile" data-act="flash" data-msg="Chưa có khoản nào cần xác nhận.">
          <b>0</b><span>Nhận tiền</span>
        </button>
        <button type="button" class="me-tile" data-act="flash" data-msg="Chưa có đội nào.">
          <b>0</b><span>Đội ngũ</span>
        </button>
        <button type="button" class="me-tile" data-act="flash" data-msg="Chưa có số liệu tổ chức.">
          <b class="me-absent">chưa có</b><span>Báo cáo</span>
        </button>
      </div>

      ${inlineHost()}

      <div class="me-group">
        <h2>Công cụ host</h2>
        ${line({ label: 'Khảo sát & ý tưởng sự kiện', sub: 'Hỏi khách muốn gì trước khi mở bán', end: 'chưa có' })}
        ${line({ label: 'Đăng story', sub: 'Thêm chữ và liên kết, sửa hoặc xóa sau khi đăng', end: 'chưa có' })}
        ${line({ label: 'Hoàn tiền', sub: 'Yêu cầu và trạng thái', end: 'chưa có' })}
        ${line({ label: 'Hoá đơn & biên nhận đã phát hành', sub: 'Chứng từ của khách', end: 'chưa có' })}
        ${line({ label: 'Tài khoản nhận tiền', sub: 'Nơi khách chuyển khoản', end: 'chưa có' })}
      </div>
      <p class="me-note">Bốn ô lấy từ hostTiles: “Sự kiện”, “Nhận tiền”, “Đội ngũ”, “Báo cáo”. Ô nào không có số thì ghi “chưa có”, không để badge rỗng.</p>
    </section>`;
  }

  /* No day-3 host cluster on disk yet: open the real app and say so, rather than
     shipping a link that 404s. Same rule STANDARD gives for a missing cluster. */
  function appLink(label) {
    return `<a class="me-link me-app-link" href="https://www.banbe.app/projects" target="_blank" rel="noreferrer">${label} <span class="me-app-flag">app thật</span></a>`;
  }

  function inlineHost() {
    return `<div class="me-inline-state" data-only="narrow" data-kind="host">
      <p class="me-state-k">Ghi chú prototype · trạng thái 9/9 · Host</p>
      <h3>Chưa có sự kiện, chưa có đội</h3>
      <p>Action Center không hiện gì khi không có việc. Không badge vì không có mục nào.</p>
      ${appLink('Mở khu vực Host ↗')}
    </div>`;
  }

  function accountIndexGuest() {
    return `<section class="me-index" aria-label="Tài khoản khách">
      <div class="me-id" data-guest="1">
        <span class="me-monogram" aria-hidden="true" data-photo="0">K</span>
        <span>
          <span class="me-name">Khách</span>
          <span class="me-role">Chưa đăng nhập</span>
        </span>
      </div>

      ${inlineGuest()}

      <div class="me-group">
        <h2>Vì sao trống</h2>
        ${line({ label: 'Vé & đặt chỗ', sub: 'Cần tài khoản', end: 'chưa có' })}
        ${line({ label: 'Hộp thư', sub: 'Cần tài khoản', end: 'chưa có' })}
        ${line({ label: 'Lịch của tôi', sub: 'Cần tài khoản', end: 'chưa có' })}
      </div>
      <p class="me-note">Khách vẫn xem được Home, Bản đồ, trang sự kiện, Tìm kiếm và Duyệt theo loại. Chỉ bốn thứ cá nhân này cần đăng nhập.</p>
    </section>`;
  }

  function inlineGuest() {
    return `<div class="me-inline-state" data-only="narrow" data-kind="guest">
      <p class="me-state-k">Ghi chú prototype · trạng thái 8/9 · Khách</p>
      <h3>Tìm những buổi gặp gỡ nhỏ đáng để đi</h3>
      <p>Lời chào thật của Welcome: supper club, triển lãm, nhạc và pop-up quanh bạn. Giữ chỗ chỉ trong vài chạm.</p>
      <p>Chạm vào Của tôi thì app mời đăng nhập: “Đăng nhập để xem vé, tin nhắn, lịch và cài đặt của bạn.” Không có hồ sơ, vé hay hộp thư để hiện.</p>
      <p class="me-guest-row">Đăng nhập để lưu sự kiện và nhắn tin</p>
      <a class="me-link" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Màn chào & đăng nhập ↗</a><br>
      <a class="me-link" href="../discover/index.html" data-app="https://www.banbe.app/">Để sau — xem tiếp Khám phá ↗</a>
      <p class="me-exit-note">“Để sau” vẫn xem tiếp được — không có ngõ cụt.</p>
    </div>`;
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

  function fieldRows() {
    return `<ul class="me-facts me-facts-fields">
      <li><span>Ảnh đại diện</span><b class="me-absent">chưa có → chữ lồng “${initialOf(ACCOUNT.name)}”</b></li>
      <li><span>Tên hiển thị</span><b>${esc(ACCOUNT.name)}</b></li>
      <li><span>Handle</span><b class="me-absent">chưa có → không có “Xem hồ sơ”</b></li>
      <li><span>Email</span><b class="me-absent">chưa có</b></li>
      <li><span>Số điện thoại</span><b class="me-absent">chưa có</b></li>
      <li><span>Tên tổ chức</span><b>“${HOST_FALLBACK}”</b></li>
    </ul>`;
  }

  function accountPaneSparse() {
    return `<section class="me-pane" aria-label="Tài khoản">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Tài khoản · Cá nhân</p>
            <h2 class="me-pane-title">${esc(ACCOUNT.name)}</h2>
            <p class="me-pane-sub">Thành viên · 1 tài khoản · chưa có ảnh, chưa có handle</p>
          </div>
          ${stateBand(STEPS[lastStep].info)}

          <h3 class="me-h3">Hồ sơ đang thiếu</h3>
          ${fieldRows()}
          <p class="me-note">Ảnh không có thì app rơi về chữ lồng trên nền clay, không hiện ô trống. Tên không có thì rơi về phần trước @ của email, rồi “Bạn”. Ở fixture này chỉ có tên.</p>

          <h3 class="me-h3">Thẻ tổ chức khi chưa đặt tên</h3>
          <div class="me-hostcard">
            <span class="me-monogram" aria-hidden="true" data-wide="1" data-photo="0">${initialOf(HOST_FALLBACK)}</span>
            <span class="me-hostcard-text">
              <b>${HOST_FALLBACK}</b>
              <small>Người tổ chức · chưa có ảnh bìa</small>
            </span>
            ${appLink('Thiết lập hồ sơ ↗')}
          </div>
          <p class="me-note">“Chưa đặt tên” là chuỗi thật của Account.jsx cho organizer chưa có tên; chữ lồng cũng là cách app lấy hai chữ đầu.</p>

          <h3 class="me-h3">Sửa ở đâu</h3>
          <div class="me-rows">
            ${line({ label: 'Hồ sơ & đăng nhập', sub: 'Tên, số điện thoại, mật khẩu', end: 'app thật', msg: 'Màn này có trong app thật. Prototype chưa dựng — chưa có.' })}
          </div>

          <p class="me-note">Mục “Đang chờ bạn” không có: không vé, không thanh toán, không hoàn tiền, không tranh chấp. Không giữ chỗ bằng badge.</p>
          <p class="me-foot">Của tôi · Tài khoản · một tài khoản thật, không ảnh mẫu</p>
        </div>
        ${accountAsideSparse()}
      </div>
    </section>`;
  }

  function accountAsideSparse() {
    return `<aside class="me-aside" aria-label="Tóm tắt">
      <p class="me-kicker">Có thật trong bản dựng</p>
      <ul class="me-aside-list">
        <li><span>Đã lưu</span><b>${savedIds().length} sự kiện</b></li>
        <li><span>Hội thoại</span><b>${THREADS.length}</b></li>
        <li><span>Vé</span><b>0</b></li>
        <li><span>Thông báo</span><b>0</b></li>
        <li><span>Ảnh đại diện</span><b class="me-absent">chưa có</b></li>
        <li><span>Handle</span><b class="me-absent">chưa có</b></li>
      </ul>
      <p class="me-note">Không có số nào được thêm cho đẹp. Trống thì ghi trống.</p>
      <hr class="me-aside-rule">
      <p class="me-kicker">Lối sang cụm khác</p>
      <a class="me-link" href="../discover/index.html" data-app="https://www.banbe.app/">Khám phá sự kiện ↗</a><br>
      ${appLink('Khu vực host ↗')}
    </aside>`;
  }

  function accountPaneGuest() {
    return `<section class="me-pane" aria-label="Khách">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Tài khoản · Khách</p>
            <h2 class="me-pane-title">Chưa<br>đăng nhập</h2>
            <p class="me-pane-sub">Không có hồ sơ, vé hay hộp thư để hiện. Đây là chỗ app mời đăng nhập, không phải chỗ giả vờ có dữ liệu.</p>
          </div>
          ${stateBand(STEPS[lastStep].info)}

          <div class="me-welcome">
            <p class="me-welcome-k">Màn chào thật · Welcome.jsx</p>
            <h3>Tìm những buổi gặp gỡ nhỏ đáng để đi</h3>
            <p>Supper club, triển lãm, nhạc và pop-up quanh bạn. Giữ chỗ chỉ trong vài chạm.</p>
            <div class="me-welcome-acts">
              <a class="me-btn" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Khám phá sự kiện →</a>
              <a class="me-btn me-btn-quiet" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Tạo tài khoản</a>
              <a class="me-link" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Đã có tài khoản? Đăng nhập</a>
            </div>
          </div>

          <div class="me-prompt" role="group" aria-label="Hộp xin đăng nhập thật">
            <p class="me-dialog-k">Hộp xin đăng nhập thật · guestAccess.js, context “account”</p>
            <h3>Tài khoản của bạn</h3>
            <p>Đăng nhập để xem vé, tin nhắn, lịch và cài đặt của bạn.</p>
            <ul class="me-benefits">
              <li><span aria-hidden="true">♡</span>Lưu sự kiện, xem lại trên mọi thiết bị</li>
              <li><span aria-hidden="true">🎟</span>Giữ chỗ trong vài giây, nhận vé QR</li>
              <li><span aria-hidden="true">💬</span>Nhắn trực tiếp cho host</li>
            </ul>
            <div class="me-prompt-acts">
              <a class="me-btn" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Tiếp tục</a>
              <a class="me-btn me-btn-quiet" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Đăng nhập</a>
            </div>
            <a class="me-link" href="../discover/index.html" data-app="https://www.banbe.app/">Để sau — xem tiếp Khám phá ↗</a>
            <p class="me-exit-note">“Tiếp tục” = tạo tài khoản; “Đăng nhập” = đăng nhập; “Để sau” không chặn gì. Ba lựa chọn thật, không ngõ cụt.</p>
          </div>

          <p class="me-note">Hai màn thật đặt cạnh nhau cho bước này: lời chào (màn đầu của khách) và hộp xin đăng nhập (khi khách chạm vào Của tôi). Không có màn mới nào được vẽ.</p>
          <p class="me-foot">Của tôi · Khách · chưa đăng nhập</p>
        </div>
        ${accountAsideGuest()}
      </div>
    </section>`;
  }

  function accountAsideGuest() {
    return `<aside class="me-aside" aria-label="Vì sao trống">
      <p class="me-kicker">Vì sao trống</p>
      <p class="me-aside-num">0<span>dữ liệu cá nhân</span></p>
      <ul class="me-aside-list">
        <li><span>Đăng nhập</span><b>Chưa</b></li>
        <li><span>Vé</span><b>chưa có</b></li>
        <li><span>Hộp thư</span><b>chưa có</b></li>
        <li><span>Lịch</span><b>chưa có</b></li>
        <li><span>Hồ sơ</span><b>chưa có</b></li>
      </ul>
      <p class="me-note">Khách chỉ đọc Home, Bản đồ, trang sự kiện, Tìm kiếm và Duyệt theo loại. Đây là giới hạn thật, không phải lỗi.</p>
      <hr class="me-aside-rule">
      <a class="me-link" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Màn chào đầy đủ ↗</a>
    </aside>`;
  }

  function accountPaneHost() {
    return `<section class="me-pane" aria-label="Tổ chức">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Tài khoản · Tổ chức</p>
            <h2 class="me-pane-title">${HOST_FALLBACK}</h2>
            <p class="me-pane-sub">Người tổ chức · chưa có sự kiện · chưa có đội</p>
          </div>
          ${stateBand(STEPS[lastStep].info)}

          <h3 class="me-h3">Đang chờ bạn</h3>
          <p class="me-quiet">Không có việc nào. Action Center không hiện gì khi không có việc — không phải một khung rỗng, mà là không có dòng nào.</p>

          <h3 class="me-h3">Hồ sơ tổ chức</h3>
          <div class="me-hostcard">
            <span class="me-monogram" aria-hidden="true" data-wide="1" data-photo="0">${initialOf(HOST_FALLBACK)}</span>
            <span class="me-hostcard-text">
              <b>${HOST_FALLBACK}</b>
              <small>Chọn ảnh bìa, đặt tên và viết vài dòng giới thiệu để khách biết bạn là ai.</small>
            </span>
            ${appLink('Thiết lập hồ sơ ↗')}
          </div>

          <h3 class="me-h3">Bốn mục của host</h3>
          <ul class="me-facts">
            <li><span>Sự kiện</span><b class="me-absent">chưa có</b></li>
            <li><span>Nhận tiền</span><b>0 khoản</b></li>
            <li><span>Đội ngũ</span><b>0 người</b></li>
            <li><span>Báo cáo</span><b class="me-absent">chưa có số liệu</b></li>
          </ul>
          <p class="me-note">Badge chỉ hiện khi có mục thật (“N mục mới”). Ở đây 0 nên không badge, và ô “Sự kiện” không có giá trị vì chưa có sự kiện nào — đúng như app, không phải số 0 bịa.</p>

          <h3 class="me-h3">Công cụ host</h3>
          <div class="me-rows">
            ${line({ label: 'Khảo sát & ý tưởng sự kiện', sub: 'Hỏi khách muốn gì trước khi mở bán', end: 'chưa có' })}
            ${line({ label: 'Đăng story', sub: 'Thêm chữ và liên kết, sửa hoặc xóa sau khi đăng', end: 'chưa có' })}
            ${line({ label: 'Hoàn tiền', sub: 'Yêu cầu và trạng thái', end: 'chưa có' })}
            ${line({ label: 'Hoá đơn & biên nhận đã phát hành', sub: 'Chứng từ của khách', end: 'chưa có' })}
            ${line({ label: 'Tài khoản nhận tiền', sub: 'Nơi khách chuyển khoản', end: 'chưa có' })}
          </div>
          <p class="me-note">Mọi dòng đều có thật trong tab Tổ chức của Account.jsx. Không dòng nào được thêm cho bản dựng.</p>
          <p class="me-foot">Của tôi · Tài khoản · Tổ chức · chưa có sự kiện</p>
        </div>
        ${accountAsideHost()}
      </div>
    </section>`;
  }

  function accountAsideHost() {
    return `<aside class="me-aside" aria-label="Tóm tắt host">
      <p class="me-kicker">Số thật</p>
      <ul class="me-aside-list">
        <li><span>Sự kiện</span><b class="me-absent">chưa có</b></li>
        <li><span>Đội ngũ</span><b>0</b></li>
        <li><span>Khoản chờ xác nhận</span><b>0</b></li>
        <li><span>Badge</span><b>không có</b></li>
        <li><span>Tên tổ chức</span><b>“${HOST_FALLBACK}”</b></li>
      </ul>
      <p class="me-note">Badge không được vẽ khi chưa có mục. Tên tổ chức rơi về “${HOST_FALLBACK}” thay vì để trống.</p>
      <hr class="me-aside-rule">
      ${appLink('Mở khu vực Host ↗')}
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
          <p class="me-note">Nhắc 24 giờ đang bật cho vé đã xác nhận. Email thứ Năm mặc định tắt, giống app thật. Đẩy cần quyền thông báo trên thiết bị.</p>
          <p class="me-note">Bản dựng không gửi thông báo, không ghi vào tài khoản. Công tắc chỉ đổi trong phiên này.</p>
          <p class="me-foot">Của tôi · Tài khoản · Thông báo · bốn công tắc có thật</p>
        </div>
        ${accountAsideSparse()}
      </div>
    </section>`;
  }

  function accountIndex() {
    if (state.guest) return accountIndexGuest();
    if (state.accountTab === 'host') return accountIndexHost();
    return accountIndexSparse();
  }

  function accountPane() {
    if (state.guest) return accountPaneGuest();
    if (state.accountDetail) return prefsPane();
    if (state.accountTab === 'host') return accountPaneHost();
    return accountPaneSparse();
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

  function viewName() {
    if (screen === 'schedule') return state.eventId ? 'event' : 'page';
    if (screen === 'inbox') return lastStep === 5 ? 'detail' : 'index';
    return state.accountDetail ? 'detail' : 'index';
  }

  function paint({ keepScroll = false } = {}) {
    const snap = keepScroll ? captureScroll() : null;
    root.innerHTML = `<div class="me-shell sh-shell" data-screen="${screen}" data-view="${viewName()}" data-step="${lastStep}" data-state-kind="${STEPS[lastStep].info.kind}">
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
    lastStep = Math.max(1, Math.min(9, Number(step) || 1));
    if (lastStep !== 4) returnedThread = false;
    const cfg = STEPS[lastStep];
    screen = cfg.screen;
    state.mode = cfg.mode || 'mine';
    state.day = cfg.day || TODAY;
    state.saved = (cfg.saved || BASE_SAVED).slice();
    state.thread = cfg.thread || 'maydo';
    state.inboxSelected = !!cfg.inboxSelected;
    state.emptyInbox = !!cfg.emptyInbox;
    state.deleted = !!cfg.deleted;
    state.guest = !!cfg.guest;
    state.host = !!cfg.host;
    state.accountTab = cfg.accountTab || 'personal';
    state.accountDetail = false;
    state.eventId = null;
    state.tab = 'messages';
    state.filter = 'all';
    flashText = '';
    if (lastStep === 5) state.read[state.thread] = true;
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
      if (state.accountDetail) {
        state.accountDetail = false;
        pendingFocus = '[data-act="prefs"]';
        persist();
        paint({ keepScroll: true });
        return;
      }
      if (lastStep === 5) {
        pendingFocus = `[data-act="thread"][data-id="${state.thread}"]`;
        returnedThread = true;
        go(4);
        return;
      }
    }
    if (trail.length) trail.pop();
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
    if (act === 'accounttab') {
      go(el.dataset.tab === 'host' ? 9 : 7);
      return;
    }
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
      state.eventId = state.eventId === id ? null : id;
      state.day = EV[id].day;
      persist();
      paint({ keepScroll: true });
      const sheet = root.querySelector('.sh-event');
      if (sheet) sheet.focus({ preventScroll: true });
      return;
    }
    if (act === 'mode') { state.mode = el.dataset.mode; persist(); paint(); return; }
    if (act === 'tab') { state.tab = el.dataset.tab; persist(); paint(); return; }
    if (act === 'filter') { state.filter = el.dataset.filter; persist(); paint(); return; }
    if (act === 'thread') {
      state.thread = el.dataset.id;
      state.inboxSelected = true;
      state.read[el.dataset.id] = true;
      persist();
      go(5);
      return;
    }
    if (act === 'prefs') {
      state.accountDetail = true;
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
      root.querySelector(`[data-act="pref"][data-key="${key}"]`)?.focus({ preventScroll: true });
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

  /* On a fresh load nothing inside the screen holds focus, so the root listener
     above never fires. Escape must still mean Back, with the same target. */
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (document.querySelector('[data-overview]:not([hidden])')) return;
    const target = backTarget();
    if (target) { event.preventDefault(); back(); }
  });

  function reset() {
    state = clone(DEFAULT_STATE);
    screen = 'schedule';
    trail = [];
    flashText = '';
    pendingFocus = null;
    persist();
  }

  window.bbScreen = {
    steps: 9,
    render,
    reset,
  };
})();
