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

  /* ── Ngày 5 · lớp vai ───────────────────────────────────────────────
     Bảy state sự kiện (#b1 #b5 #b6 #b7 #b9 #b10 #b11) mang thêm một lens.
     Không thêm state nào: #b9 vẫn là Khách, #b10 vẫn là Invite-only, #b11 vẫn
     là Host — nay #b11 mở cho cả đội và admin, đúng chỗ việc của họ.
     Năm state vé/thanh toán (#b2 #b3 #b4 #b8 #b12–17) khoá ở thành viên vì
     tờ vé và kết quả chuyển khoản là của người mua, không phải của đội.
     Mọi khác biệt là chữ + trạng thái, không phải chỉ màu. */
  const ROLES = {
    guest: { label: 'Khách', group: 'Cá nhân', short: 'chỉ xem · lưu và giữ chỗ cần tài khoản', ribbon: 'Giá và chỗ công khai. Tên khách, doanh thu và tài khoản nhận tiền bị ẩn.' },
    member: { label: 'Thành viên', group: 'Cá nhân', short: 'xem, lưu, giữ chỗ · vé QR trong tài khoản', ribbon: 'Bạn giữ chỗ 30 phút; vé QR chỉ mở sau khi Host xác nhận.' },
    host: { label: 'Host', group: 'Host', short: 'toàn quyền trên buổi mình tổ chức', ribbon: 'Nhà Chung · 10 chỗ, 0 đã đặt (27.11). Host không tự giữ chỗ buổi mình.' },
    manager: { label: 'Manager', group: 'Đội dự án', short: 'việc đội · check-in khi được cấp', ribbon: 'Nhà Chung · check-in được cấp; xem tiền cần Host cấp thêm.' },
    finance: { label: 'Finance', group: 'Đội dự án', short: 'tiền và cửa vào · không sửa nội dung', ribbon: 'Nhà Chung · xác nhận tiền và cửa vào; không sửa nội dung, giá.' },
    lane: { label: 'Lane lead', group: 'Đội dự án', short: 'check-in khu của mình · không xem tiền', ribbon: 'Nhà Chung · check-in khu Sân khấu; không xem tiền, không sửa giá.' },
    helper: { label: 'Helper', group: 'Đội dự án', short: 'xem · check-in khi được giao', ribbon: 'Nhà Chung · chỉ xem. Chưa được giao check-in: nút mở phiếu giải thích, không mở danh sách.' },
    admin: { label: 'Admin', group: 'banbe', short: 'xem tất cả · gỡ có điều kiện', ribbon: 'banbe · thấy mọi buổi; gỡ được khi không còn vé, hoàn tiền hay tranh chấp.' },
    invited: { label: 'Khách được mời', group: 'Cá nhân', short: 'chỉ người có lời mời mở được trang', ribbon: 'Bạn có lời mời cho buổi này. Người không được mời không mở được trang.' },
  };
  const ROLE_ORDER = ['guest', 'member', 'host', 'manager', 'finance', 'lane', 'helper', 'admin'];
  const OWNER_ROLES = ['host', 'manager', 'finance', 'lane', 'helper', 'admin'];
  /* Vai mở được ở từng state. State vé/thanh toán khoá ở thành viên. */
  const ROLE_STEPS = {
    1: ROLE_ORDER, 5: ROLE_ORDER, 6: ROLE_ORDER, 7: ROLE_ORDER,
    9: ['guest'], 10: ['invited'], 11: OWNER_ROLES,
  };
  const CAPS = [
    { key: 'view', label: 'Xem trang' },
    { key: 'reserve', label: 'Giữ chỗ' },
    { key: 'ticket', label: 'Vé của tôi' },
    { key: 'checkin', label: 'Check-in' },
    { key: 'money', label: 'Xem tiền' },
    { key: 'manage', label: 'Quản lý buổi' },
    { key: 'remove', label: 'Gỡ sự kiện' },
  ];
  const MATRIX = {
    guest: ['Có', 'Không', 'Không', 'Không', 'Không', 'Không', 'Không'],
    member: ['Có', 'Có', 'Có*', 'Không', 'Không', 'Không', 'Không'],
    host: ['Có', 'Không', 'Không', 'Có', 'Có', 'Có', 'Không'],
    manager: ['Có', 'Có*', 'Có*', 'Có*', 'Không', 'Có*', 'Không'],
    finance: ['Có', 'Có*', 'Có*', 'Có', 'Có', 'Có*', 'Không'],
    lane: ['Có', 'Có*', 'Có*', 'Có*', 'Không', 'Có*', 'Không'],
    helper: ['Có', 'Có*', 'Có*', 'Có*', 'Không', 'Không', 'Không'],
    admin: ['Có', 'Có', 'Có*', 'Không', 'Không', 'Có', 'Có ĐK'],
  };
  const CAP_DETAIL = {
    guest: {
      view: ['Có', 'Tên, ảnh, giờ, khu vực, giá, chỗ còn, chính sách hoàn.'],
      reserve: ['Không', 'Cần tài khoản để biết chỗ thuộc về ai và vé có người nhận.'],
      ticket: ['Không', 'Vé nằm trong tài khoản; khách không có vé trước khi đăng nhập.'],
      checkin: ['Không', 'Chỉ Host và đội của buổi mở được danh sách khách.'],
      money: ['Không', 'Doanh thu và tài khoản nhận tiền là dữ liệu của Host.'],
      manage: ['Không', 'Chỉ Host sửa nội dung, giá, thời gian và đội.'],
      remove: ['Không', 'Chỉ banbe gỡ, và chỉ khi không còn vé, hoàn tiền hay tranh chấp.'],
    },
    member: {
      view: ['Có', 'Trang công khai, đúng như khách thấy.'],
      reserve: ['Có', '30 phút giữ chỗ; vé mở sau khi Host xác nhận.'],
      ticket: ['Có*', 'Chỉ khi bạn đã giữ chỗ hoặc mua vé của buổi này.'],
      checkin: ['Không', 'Danh sách khách thuộc Host và đội được cấp.'],
      money: ['Không', 'Không thấy doanh thu hay tài khoản nhận tiền của Host.'],
      manage: ['Không', 'Chỉ Host sửa buổi.'],
      remove: ['Không', 'Chỉ banbe gỡ.'],
    },
    host: {
      view: ['Có', 'Trang của buổi mình tổ chức, kèm dải Host.'],
      reserve: ['Không', 'Host không tự giữ chỗ trên buổi của mình.'],
      ticket: ['Không', 'Vé trên buổi này là của khách, không phải của Host.'],
      checkin: ['Có', 'Mở cửa vào, xem danh sách, check-in và hoàn tác.'],
      money: ['Có', 'Sổ tiền, xác nhận thanh toán, hoàn tiền của buổi.'],
      manage: ['Có', 'Nội dung, giá, thời gian, đội và lời mời.'],
      remove: ['Không', 'Host huỷ buổi (kèm hoàn tiền); gỡ thì chỉ banbe.'],
    },
    manager: {
      view: ['Có', 'Trang của buổi thuộc dự án Nhà Chung.'],
      reserve: ['Có*', 'Vé cá nhân vẫn giữ được; lớp vai này ưu tiên việc đội, không phải cửa mua vé.'],
      ticket: ['Có*', 'Vé cá nhân nếu bạn đã mua; không phải vé hỗ trợ của buổi.'],
      checkin: ['Có*', 'Khi Host cấp; trong phiên mẫu quyền này đang được cấp.'],
      money: ['Không', 'Chưa được cấp; Host cấp trong Đội & quyền.'],
      manage: ['Có*', 'Việc đội, mô tả đội và lời mời; không sửa giá hay nội dung.'],
      remove: ['Không', 'Chỉ banbe gỡ.'],
    },
    finance: {
      view: ['Có', 'Trang của buổi, kèm sổ tiền và cửa vào.'],
      reserve: ['Có*', 'Vé cá nhân vẫn giữ được; lớp vai này ưu tiên sổ tiền và cửa vào.'],
      ticket: ['Có*', 'Vé cá nhân nếu bạn đã mua; không phải vé của dự án.'],
      checkin: ['Có', 'Cùng quyền cửa vào; danh sách thật do buổi cung cấp.'],
      money: ['Có', 'Xác nhận tiền vào, hoàn tiền, mở chứng từ.'],
      manage: ['Có*', 'Chỉ phần tiền và hoàn; không sửa nội dung, giá, thời gian.'],
      remove: ['Không', 'Chỉ banbe gỡ.'],
    },
    lane: {
      view: ['Có', 'Trang của buổi, kèm khu Sân khấu.'],
      reserve: ['Có*', 'Vé cá nhân vẫn giữ được; lớp vai này ưu tiên khu của bạn.'],
      ticket: ['Có*', 'Vé cá nhân nếu bạn đã mua; không phải vé của dự án.'],
      checkin: ['Có*', 'Chỉ vé thuộc khu Sân khấu của bạn.'],
      money: ['Không', 'Sổ tiền thuộc Host và Finance.'],
      manage: ['Có*', 'Việc trong khu; không sửa giá hay nội dung buổi.'],
      remove: ['Không', 'Chỉ banbe gỡ.'],
    },
    helper: {
      view: ['Có', 'Trang của buổi thuộc dự án.'],
      reserve: ['Có*', 'Vé cá nhân vẫn giữ được; lớp vai này ưu tiên việc được giao.'],
      ticket: ['Có*', 'Vé cá nhân nếu bạn đã mua; không phải vé của dự án.'],
      checkin: ['Có*', 'Khi Lane lead hoặc Host giao; phiên mẫu này chưa giao nên nút mở phiếu giải thích.'],
      money: ['Không', 'Sổ tiền thuộc Host và Finance.'],
      manage: ['Không', 'Chỉ cập nhật việc được giao; không sửa buổi.'],
      remove: ['Không', 'Chỉ banbe gỡ.'],
    },
    admin: {
      view: ['Có', 'Mọi buổi, gồm đã huỷ và đã kết thúc.'],
      reserve: ['Có', 'Như một tài khoản cá nhân; không vì vai admin.'],
      ticket: ['Có*', 'Vé cá nhân của admin, không phải vé hỗ trợ.'],
      checkin: ['Không', 'Admin gỡ buổi, không đứng cửa thay đội.'],
      money: ['Không', 'Không đọc tài khoản nhận tiền hay doanh thu của Host.'],
      manage: ['Có', 'Mở trang quản lý sự kiện của banbe.'],
      remove: ['Có ĐK', 'Khi không còn vé, hoàn tiền hay tranh chấp; bắt buộc lý do.'],
    },
  };
  const ROLE_NOTES = {
    guest: { k: 'Đang xem công khai', t: 'Giá và chỗ công khai. Tên khách, doanh thu và tài khoản nhận tiền không hiện ở đây.' },
    host: { k: 'Bạn tổ chức buổi này', t: '10 chỗ, 0 đã đặt (dữ liệu 27.11.2026). Khách thấy đúng trang này, trừ dữ liệu người tổ chức.' },
    manager: { k: 'Đội · Nhà Chung', t: 'Quét cổng đang được cấp; tiền chưa được cấp. Nội dung và giá thuộc người tổ chức.' },
    finance: { k: 'Đội · Nhà Chung', t: 'Bạn xác nhận tiền và cửa vào; không sửa nội dung, giá hay thời gian.' },
    lane: { k: 'Khu Sân khấu', t: 'Bạn quét cổng vé trong khu của mình; không xem tiền, không sửa giá.' },
    helper: { k: 'Đội · Nhà Chung', t: 'Bạn chỉ xem. Quét cổng chỉ mở khi Lane lead hoặc người tổ chức giao.' },
    admin: { k: 'Quản trị · banbe', t: 'Gỡ được khi không còn vé, hoàn tiền hay tranh chấp. Dữ liệu người tổ chức không hiện ở đây.' },
  };
  const APP = {
    onboarding: 'https://www.banbe.app/welcome',
    discover: 'https://www.banbe.app/',
    event: 'https://www.banbe.app/event/bunchay',
    me: 'https://www.banbe.app/schedule',
    inbox: 'https://www.banbe.app/inbox',
    host: 'https://www.banbe.app/projects',
  };
  const SAMPLE_CHECKIN = [
    { name: 'Minh Anh', code: 'BCH-7K4Q-MẪU', lane: 'Sân khấu' },
    { name: 'Thu Hà', code: 'BCH-9M2T-MẪU', lane: 'Sân khấu' },
  ];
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
    lens: {},
    checked: [1],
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
  /* Ngày 6: the chosen number of tickets lives in the URL (`?qty=2`), so a
     refresh or a Back into this frame keeps the choice instead of resetting it.
     It sits beside the stage's #bN; neither replaces the other. */
  const QTY_PARAM = Number(new URLSearchParams(location.search).get('qty'));
  if (Number.isFinite(QTY_PARAM) && QTY_PARAM >= 1) state.qty = Math.floor(QTY_PARAM);
  /* v2 journeys: Khám phá opens this page with ?event=<id>. This prototype has one event page
     (Bữa Chay), so for any other buổi the page says so instead of pretending. */
  const OPENED_EVENT = new URLSearchParams(location.search).get('event');
  const OPENED_NAMES = {
    chophien: 'Chợ Phiên Sân Thượng', saxsang: 'Sax Buổi Sáng', tranhtoi: 'Trăng Tối Acoustic', gomxanh: 'Gốm Xanh Biên Hoà',
    phimcu: 'Phim Cũ, Ảnh Mới', maydo: 'Một Buổi May Đo', fanci: 'Fanci: Đêm Thử Đồ', bandai: 'Bàn Dài №4',
  };
  if (OPENED_EVENT && OPENED_EVENT !== (FX_EVENT.id || 'bunchay')) {
    const note = document.createElement('p');
    note.className = 'ev-proto-note';
    note.dataset.protoNote = '1';
    note.textContent = `${OPENED_NAMES[OPENED_EVENT] ? `Bạn mở ${OPENED_NAMES[OPENED_EVENT]}. ` : ''}Bản mẫu dùng trang Bữa Chay cho mọi buổi.`;
    const mount = () => {
      document.querySelectorAll('.ev-step.detail .v23-col').forEach((col) => {
        if (!col.querySelector('[data-proto-note]')) col.prepend(note.cloneNode(true));
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  }
  // ?role= is a review aid for captures; the public deep link stays #bN.
  const ROLE_PARAM = new URLSearchParams(location.search).get('role');
  if (ROLE_PARAM && ROLES[ROLE_PARAM]) {
    Object.keys(ROLE_STEPS).forEach((n) => {
      if (ROLE_STEPS[n].includes(ROLE_PARAM)) state.lens[n] = ROLE_PARAM;
    });
  }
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
      const lens = saved && saved.lens && typeof saved.lens === 'object' && !Array.isArray(saved.lens) ? saved.lens : base.lens;
      const checked = Array.isArray(saved.checked) ? saved.checked.filter((n) => Number.isInteger(n) && n >= 0 && n < SAMPLE_CHECKIN.length) : base.checked;
      return { ...base, ...saved, attendees, lens, checked };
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
      && JSON.stringify(state.attendees) === JSON.stringify(d.attendees)
      && JSON.stringify(state.lens) === JSON.stringify(d.lens)
      && JSON.stringify(state.checked) === JSON.stringify(d.checked);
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

  function syncUrlQty() {
    try {
      const url = new URL(location.href);
      if (state.qty > 1) url.searchParams.set('qty', String(state.qty));
      else url.searchParams.delete('qty');
      history.replaceState(history.state, '', url);
    } catch { /* file:// or a locked history */ }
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
  const roleNow = () => (state.lens && state.lens[currentStep]) || cfgNow().role;
  const roleMeta = () => ROLES[roleNow()] || ROLES.member;
  const isTeam = () => ['manager', 'finance', 'lane', 'helper'].includes(roleNow());
  const isOwnerSide = () => roleNow() === 'host' || isTeam() || roleNow() === 'admin';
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
    /* Ngày 7: nếu Event được mở từ cụm khác, nhãn Back gọi đúng cụm đó. */
    const back = view === 'detail' ? (window.BB_ORIGIN_LABEL || 'Khám phá') : 'Sự kiện';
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
    // A role lens belongs to its state; never carry one into a state that does not offer it.
    const allowedRoles = ROLE_STEPS[currentStep];
    if (allowedRoles && state.lens[currentStep] && !allowedRoles.includes(state.lens[currentStep])) {
      delete state.lens[currentStep];
    }
    save();

    screen.dataset.state = cfg.state;
    screen.dataset.role = roleNow();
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
    // v2: the reserve, pay and bank-money steps are work screens; the corner mascot steps away (shared nonla.js reads this).
    screen.toggleAttribute('data-nonla-quiet', currentStep === 2 || currentStep === 3 || currentStep >= 14);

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
    updateRoleUI();
  }

  const DETAIL_COPY = {
    live: { note: null },
    invite: { k: 'Bạn đã được mời', t: 'Buổi này chỉ dành cho khách của Nhà Chung. Bạn có thể giữ chỗ ngay.' },
    soldout: { k: 'Muốn chờ chỗ trống?', t: 'Sự kiện vẫn diễn ra. Nhắn Nhà Chung để được báo khi có người nhả chỗ.' },
    cancelled: { k: 'Hoàn tiền 100%', t: 'Nếu bạn đã chuyển tiền, tiền hoàn về đúng tài khoản đã trả. Nhà Chung chuyển hoàn cho bạn.' },
    ended: { k: 'Biên nhận', t: 'Vé không còn dùng để vào cửa. Biên nhận (nếu có) nằm trong Của tôi.' },
    host: { k: 'Bạn tổ chức', t: 'Khách thấy đúng trang này. 10 chỗ, 0 đã đặt.' },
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
    const role = roleNow();
    const isHost = role === 'host';
    const staff = isOwnerSide();
    const live = st === 'live' || st === 'invite';
    const booked = role === 'member' && live && liveBooking();

    $$('[data-invite-pill]').forEach((n) => { n.hidden = st !== 'invite'; });
    // Owner-side roles manage; they do not message or report the event to themselves.
    $$('[data-host-hide]').forEach((node) => { node.hidden = staff; });
    $$('[data-host-only]').forEach((node) => { node.hidden = !isHost; });
    // Messaging needs an account; a guest or an invited guest reads the event, not the inbox.
    $$('.v23-msg').forEach((node) => { node.hidden = staff || role === 'guest' || role === 'invited'; });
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
    else if (isHost || staff) { label = `Còn ${CAPACITY} vé`; }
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

    const copy = roleNote(cfg);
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
    // Guest reserves through the sign-in gate; owner-side roles never reserve their own/project event.
    const canReserve = live && !staff && role !== 'guest' && role !== 'invited' && !booked;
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
      const set = (el, label, opts = {}) => {
        if (!el) return;
        el.hidden = !label;
        el.removeAttribute('data-go');
        el.removeAttribute('data-role-act');
        el.removeAttribute('data-cross');
        el.removeAttribute('data-app-fallback');
        if (!label) return;
        el.textContent = label;
        el.setAttribute('href', opts.href || '#');
        if (opts.go) el.dataset.go = opts.go;
        if (opts.act) el.dataset.roleAct = opts.act;
        if (opts.app) el.dataset.appFallback = opts.app;
        if (opts.cross) el.dataset.cross = '1';
      };
      const MONEY = { href: '../host/index.html?event=bunchay#b8', app: APP.host, cross: true };
      const TEAM = { href: '../host/index.html?event=bunchay#b6', app: APP.host, cross: true };
      if (staff) {
        // One CTA per job, worded as the permission. Sheets open in place; cross links probe the
        // sibling cluster and fall back to the real app instead of a 404.
        if (role === 'host') { set(one, 'Mở bàn làm việc', TEAM); set(two, st === 'live' ? 'Tiền & cửa' : null, MONEY); }
        else if (role === 'manager') { set(one, canCheckin() ? 'Mở check-in' : 'Mở bàn làm việc', canCheckin() ? { act: 'checkin' } : TEAM); set(two, 'Mở bàn làm việc', canCheckin() ? TEAM : null); }
        else if (role === 'finance') { set(one, 'Tiền & cửa', MONEY); set(two, 'Check-in khách', { act: 'checkin' }); }
        else if (role === 'lane') { set(one, 'Check-in khu Sân khấu', { act: 'checkin' }); set(two, 'Mở bàn làm việc', TEAM); }
        else if (role === 'helper') { set(one, 'Mở check-in', { act: 'checkin' }); set(two, 'Mở bàn làm việc', TEAM); }
        else { set(one, 'Quản lý sự kiện (admin)', TEAM); set(two, 'Gỡ sự kiện…', { act: 'remove' }); }
      }
      else if (booked) { set(one, state.confirmed ? 'Xem vé của bạn' : 'Xem vé và trả tiền', { go: state.confirmed ? '4' : '3' }); set(two, null); }
      else if (st === 'soldout') { set(one, 'Tìm buổi khác', { href: '../discover/index.html#b1' }); set(two, role === 'guest' ? null : 'Nhắn Nhà Chung', { href: '../me/index.html#b4', app: APP.inbox }); }
      else if (st === 'cancelled') { set(one, role === 'guest' ? 'Tìm buổi khác' : 'Nhắn Nhà Chung', role === 'guest' ? { href: '../discover/index.html' } : { href: '../me/index.html#b4', app: APP.inbox }); set(two, role === 'guest' ? null : 'Tìm buổi khác', { href: '../discover/index.html' }); }
      else if (st === 'ended') { set(one, role === 'guest' ? 'Tìm buổi khác' : 'Xem lại trong Của tôi', role === 'guest' ? { href: '../discover/index.html' } : { href: '../me/index.html#b2', app: APP.me }); set(two, role === 'guest' ? null : 'Tìm buổi khác', { href: '../discover/index.html' }); }
      else if (role === 'guest' || role === 'invited') { set(one, role === 'invited' ? 'Đăng nhập để nhận chỗ' : 'Đăng nhập để giữ chỗ', { href: '../onboarding/index.html#b8', app: APP.onboarding }); set(two, null); }
      else { set(one, 'Xem lại trong Của tôi', { href: '../me/index.html#b2', app: APP.me }); set(two, 'Tìm buổi khác', { href: '../discover/index.html' }); }
    }
  }

  /* ── lớp vai: dải vai, thẻ việc, bảng quyền, check-in, gỡ ────────── */
  let roleSheetTrigger = null;
  let roleSheetKind = '';

  function roleNote(cfg) {
    const st = cfg.state;
    const role = roleNow();
    // Owner-side roles already carry their state + permissions in the band and the panel;
    // repeating the guest-facing note here would talk to the host as if they were a buyer.
    if (isOwnerSide()) return DETAIL_COPY.live;
    if (st === 'invite') return DETAIL_COPY.invite;
    if (st === 'soldout' || st === 'cancelled' || st === 'ended') return DETAIL_COPY[st];
    if (role === 'invited') return DETAIL_COPY.invite;
    // Guest and member live states are fully explained by the band + panel; no duplicate note.
    if (role === 'guest' || role === 'member') return DETAIL_COPY.live;
    return ROLE_NOTES[role] || DETAIL_COPY.live;
  }

  // Check-in mở cho Host và đội được cấp. Manager/Lane lead/Helper đều là
  // quyền được cấp; trong phiên mẫu Manager và Lane lead đang có, Helper chưa.
  function canCheckin() {
    return ['host', 'manager', 'finance', 'lane'].includes(roleNow());
  }

  function checkinDone() {
    return SAMPLE_CHECKIN.filter((_, i) => state.checked.includes(i)).length;
  }

  // Dữ liệu thật của bunchay: 10 chỗ, 0 đã đặt (27.11.2026). Bốn state tiền
  // và hai tên khách là vé mẫu của luồng đặt chỗ, ghi rõ trên màn.
  function removalCheck(cfg) {
    const st = cfg.state;
    if (st === 'soldout') return { ok: false, tickets: '10 chỗ đã có người giữ', reason: 'Còn vé đang giữ/đã bán. Gỡ bây giờ sẽ mất chỗ của khách, nên chờ xử lý vé trước.' };
    if (st === 'cancelled') return { ok: false, tickets: '0 (dữ liệu 27.11)', reason: 'Buổi đã huỷ; nghĩa vụ hoàn tiền có thể còn mở. Gỡ chỉ khi mọi khoản hoàn đã xong.' };
    if (st === 'ended') return { ok: false, tickets: '0 (dữ liệu 27.11)', reason: 'Buổi đã kết thúc nhưng biên nhận và tranh chấp có thể còn. Kiểm tra sổ trước khi gỡ.' };
    return { ok: true, tickets: '0', reason: '0 vé, 0 hoàn tiền, 0 tranh chấp (dữ liệu 27.11.2026).' };
  }

  function stateClause(cfg) {
    if (cfg.state === 'soldout') return ' Hết vé: không còn chỗ để giữ.';
    if (cfg.state === 'cancelled') return ' Buổi đã huỷ; hoàn tiền theo chính sách của Host.';
    if (cfg.state === 'ended') return ' Buổi đã kết thúc.';
    if (cfg.state === 'invite') return ' Chỉ người có lời mời mở được trang.';
    return '';
  }

  function roleRibbon(cfg) {
    const meta = roleMeta();
    const role = roleNow();
    if (role === 'host') {
      if (cfg.state === 'soldout') return '10 chỗ đã có người giữ (kịch bản #b5). Host xem danh sách khách, không giữ chỗ.';
      if (cfg.state === 'cancelled') return 'Bạn đã huỷ buổi này; hoàn tiền theo chính sách, xử lý trong Tiền & cửa.';
      if (cfg.state === 'ended') return 'Buổi đã kết thúc; sổ tiền và biên nhận vẫn còn trong Tiền & cửa.';
    }
    // Bad states speak first: a member must not read “giữ chỗ 30 phút” on a cancelled or ended event.
    if (cfg.state === 'soldout') {
      if (isOwnerSide()) return 'Hết vé: 10 chỗ đã có người giữ (kịch bản #b5). Đội vẫn mở cửa; admin gỡ bị chặn khi còn vé.';
      return role === 'guest' ? 'Hết vé. Giá và chỗ công khai; dữ liệu Host vẫn ẩn.' : 'Hết vé: không còn chỗ để giữ.';
    }
    if (cfg.state === 'cancelled') {
      if (isOwnerSide()) return 'Buổi đã huỷ; cửa vào đóng, hoàn tiền theo chính sách. Gỡ bị chặn khi còn nghĩa vụ.';
      return role === 'guest' ? 'Buổi đã huỷ. Giá và chính sách hoàn công khai; dữ liệu Host vẫn ẩn.' : 'Buổi đã huỷ; hoàn tiền theo chính sách của Host.';
    }
    if (cfg.state === 'ended') {
      if (isOwnerSide()) return 'Buổi đã kết thúc; cửa vào đóng, chỉ còn sổ tiền và biên nhận để đối soát.';
      return role === 'guest' ? 'Buổi đã kết thúc. Giá và chỗ công khai; dữ liệu Host vẫn ẩn.' : 'Buổi đã kết thúc; vé không còn dùng để vào cửa.';
    }
    if (role === 'invited') return meta.ribbon;
    return `${meta.ribbon}${stateClause(cfg)}`;
  }

  function roleBandHTML() {
    const meta = roleMeta();
    return `<span class="rb-band-id"><span class="rb-band-k">Vai ·</span><b class="rb-band-name">${esc(meta.label)}</b></span>
      <p class="rb-band-line">${esc(roleRibbon(cfgNow()))}</p>
      ${roleNow() === 'invited' ? '' : '<button type="button" class="roleband-perms rb-band-perms" data-role-open aria-haspopup="dialog">Bảng quyền</button>'}`;
  }

  const capRow = (k, v, why, tone) => `<div class="rolecap"><span class="rolecap-k">${k}</span><span class="rolecap-v" data-tone="${tone}">${v}</span><span class="rolecap-w">${why}</span></div>`;
  const panelLink = (label, href, app, cls = '') => `<a class="${cls}" href="${href}" data-app-fallback="${app}">${label}</a>`;
  const panelButton = (label, attr, cls = '') => `<button type="button" class="${cls}" ${attr}>${label}</button>`;
  const permsButton = (cls = 'is-quiet') => panelButton('Bảng quyền', 'data-role-open aria-haspopup="dialog"', cls);

  function rolePanelHTML(cfg) {
    const role = roleNow();
    const meta = roleMeta();
    const live = cfg.state === 'live' || cfg.state === 'invite';
    const rm = removalCheck(cfg);
    if (role === 'guest') {
      return `<div class="rolepanel-head"><div><p class="rolepanel-kicker">Quyền của khách</p><h2>Xem trước khi đăng nhập</h2></div><span class="rolepanel-mark">KHÁCH</span></div>
        <div class="rolepanel-grid">
          ${capRow('Thấy', 'Có', 'Tên buổi, ảnh, giờ, khu vực, giá, chỗ còn và chính sách hoàn.', 'allow')}
          ${capRow('Không thấy', 'Ẩn', 'Tên khách, doanh thu, tài khoản nhận tiền, ghi chú nội bộ.', 'deny')}
          ${capRow('Giữ chỗ', 'Cần tài khoản', 'Vé phải thuộc một tài khoản; đăng nhập rồi quay lại đúng buổi này.', 'cond')}
        </div>
        <div class="rolepanel-actions">${panelLink('Đăng nhập', '../onboarding/index.html#b8', APP.onboarding, 'is-primary')}${panelButton('Bảng quyền', 'data-role-open aria-haspopup="dialog"')}</div>
        <p class="rolepanel-foot">Dải này chỉ là lớp hiển thị. App thật chặn dữ liệu ở server (RLS); ẩn nút không phải là bảo vệ.</p>`;
    }
    if (role === 'member') {
      return `<div class="rolepanel-head"><div><p class="rolepanel-kicker">Quyền của thành viên</p><h2>Bạn giữ chỗ, vé thuộc về bạn</h2></div><span class="rolepanel-mark">THÀNH VIÊN</span></div>
        <div class="rolepanel-grid">
          ${capRow('Giữ chỗ', 'Có', '30 phút; vé chỉ mở sau khi Host xác nhận tiền về.', 'allow')}
          ${capRow('Vé của bạn', 'Trong tài khoản', 'QR chỉ vẽ khi vé sống; vé mẫu ghi rõ MẪU.', 'allow')}
          ${capRow('Dữ liệu người khác', 'Ẩn', 'Không thấy tên khách khác, doanh thu hay tài khoản nhận tiền của Host.', 'deny')}
        </div>
        <div class="rolepanel-actions">${panelButton(liveBooking() ? 'Xem vé của bạn' : 'Giữ chỗ', `data-go="${liveBooking() ? (state.confirmed ? 4 : 3) : 2}"`, 'is-primary')}${permsButton()}</div>
        <p class="rolepanel-foot">Một sự kiện thật: bunchay, đọc 27.11.2026. Vé và bốn kết quả ngân hàng là kịch bản mẫu của luồng đặt chỗ.</p>`;
    }
    if (role === 'invited') {
      return `<div class="rolepanel-head"><div><p class="rolepanel-kicker">Quyền của khách được mời</p><h2>Bạn có lời mời cho buổi này</h2></div><span class="rolepanel-mark">ĐƯỢC MỜI</span></div>
        <div class="rolepanel-grid">
          ${capRow('Mở trang', 'Có lời mời', 'Người không được mời không mở được trang; app không vẽ màn “không có quyền”.', 'allow')}
          ${capRow('Giữ chỗ', 'Cần đăng nhập', 'Đăng nhập bằng tài khoản có lời mời; chỗ chỉ giữ sau đó.', 'cond')}
          ${capRow('Dữ liệu Host', 'Ẩn', 'Tên khách khác, doanh thu và tài khoản nhận tiền không hiện.', 'deny')}
        </div>
        <div class="rolepanel-actions">${panelLink('Đăng nhập để nhận chỗ', '../onboarding/index.html#b8', APP.onboarding, 'is-primary')}</div>
        <p class="rolepanel-foot">Invite-only là state #b10 của V3; khối điều kiện đứng trước CTA, không bị animation che.</p>`;
    }
    if (role === 'host') {
      return `<div class="rolepanel-head"><div><p class="rolepanel-kicker">Bạn tổ chức · Nhà Chung</p><h2>Toàn quyền trên buổi này</h2></div><span class="rolepanel-mark">HOST</span></div>
        <div class="rolepanel-grid">
          ${capRow('Chỗ', cfg.state === 'soldout' ? '10 chỗ · đã giữ hết' : '10 chỗ · 0 đã đặt', cfg.state === 'soldout' ? 'Kịch bản hết vé của #b5; dữ liệu thật ngày 27.11 là 0 đã đặt.' : 'Dữ liệu thật của bunchay, đọc 27.11.2026.', cfg.state === 'soldout' ? 'cond' : 'allow')}
          ${capRow('Tiền', cfg.state === 'cancelled' ? 'Hoàn tiền mở' : '0₫', cfg.state === 'cancelled' ? 'Khách đã trả được hoàn theo chính sách; sổ nằm trong Tiền & cửa.' : 'Chưa có vé nào; Tiền & cửa giữ sổ của buổi.', cfg.state === 'cancelled' ? 'cond' : 'allow')}
          ${capRow('Đội', '4 vai + bạn', 'Manager, Finance, Lane lead, Helper; mời và cấp quyền trong Đội & quyền.', 'allow')}
        </div>
        <div class="rolepanel-actions">${panelLink('Mở bàn làm việc của buổi này', '../host/index.html?event=bunchay#b6', APP.host, 'is-primary')}${panelLink('Tiền & cửa', '../host/index.html?event=bunchay#b8', APP.host)}${permsButton()}</div>
        <p class="rolepanel-foot">Host không tự giữ chỗ trên buổi của mình. Huỷ buổi được (kèm hoàn tiền); gỡ thì chỉ banbe.</p>`;
    }
    if (role === 'manager') {
      return `<div class="rolepanel-head"><div><p class="rolepanel-kicker">Manager · Nhà Chung</p><h2>Việc đội, check-in được cấp</h2></div><span class="rolepanel-mark">MANAGER</span></div>
        <div class="rolepanel-grid">
          ${capRow('Check-in', 'Được cấp', `2 vé mẫu · ${checkinDone()} đã vào. Quyền do Host cấp.`, 'allow')}
          ${capRow('Tiền', 'Chưa cấp', 'Host cấp trong Đội & quyền; Finance luôn có quyền tiền.', 'deny')}
          ${capRow('Nội dung, giá', 'Không sửa', 'Giá, nội dung và thời gian thuộc Host.', 'deny')}
        </div>
        <div class="rolepanel-actions">${panelButton('Mở check-in', 'data-checkin-open', 'is-primary')}${panelLink('Mở bàn làm việc', '../host/index.html?event=bunchay#b6', APP.host)}${permsButton()}</div>
        <p class="rolepanel-foot">Dải Host thay cho nút giữ chỗ: đội không mua vé của buổi mình làm. Quyền được cấp đọc từ server, không từ nút bị ẩn.</p>`;
    }
    if (role === 'finance') {
      return `<div class="rolepanel-head"><div><p class="rolepanel-kicker">Finance · Nhà Chung</p><h2>Tiền và cửa vào, không sửa nội dung</h2></div><span class="rolepanel-mark">FINANCE</span></div>
        <div class="rolepanel-grid">
          ${capRow('Tiền', '0₫ thật', '0 vé đã bán ngày 27.11. Bản mẫu: 2 vé × 380.000₫ = 760.000₫, ghi rõ là mẫu.', 'allow')}
          ${capRow('Check-in', 'Có', 'Cùng quyền cửa vào; danh sách thật do buổi cung cấp.', 'allow')}
          ${capRow('Nội dung, giá', 'Không sửa', 'Finance xác nhận tiền, hoàn tiền và chứng từ; không sửa nội dung buổi.', 'deny')}
        </div>
        <div class="rolepanel-actions">${panelLink('Tiền & cửa', '../host/index.html?event=bunchay#b8', APP.host, 'is-primary')}${panelButton('Check-in khách', 'data-checkin-open')}${permsButton()}</div>
        <p class="rolepanel-foot">Dữ liệu thật của bunchay là 0 vé. Bốn state ngân hàng #b14–17 là vé mẫu, không phải doanh thu của buổi.</p>`;
    }
    if (role === 'lane') {
      return `<div class="rolepanel-head"><div><p class="rolepanel-kicker">Lane lead · khu Sân khấu</p><h2>Check-in trong khu của bạn</h2></div><span class="rolepanel-mark">LANE LEAD</span></div>
        <div class="rolepanel-grid">
          ${capRow('Check-in', 'Trong khu', `Chỉ vé thuộc khu Sân khấu; 2 vé mẫu · ${checkinDone()} đã vào.`, 'cond')}
          ${capRow('Tiền', 'Không', 'Sổ tiền thuộc Host và Finance.', 'deny')}
          ${capRow('Việc trong khu', 'Được', 'Tạo và chốt việc trong khu; không sửa giá hay nội dung buổi.', 'allow')}
        </div>
        <div class="rolepanel-actions">${panelButton('Check-in khu Sân khấu', 'data-checkin-open', 'is-primary')}${panelLink('Mở bàn làm việc', '../host/index.html?event=bunchay#b6', APP.host)}${permsButton()}</div>
        <p class="rolepanel-foot">Quyền check-in của Lane lead chỉ mở vé trong khu mình phụ trách; ngoài khu thì không thấy nút.</p>`;
    }
    if (role === 'helper') {
      return `<div class="rolepanel-head"><div><p class="rolepanel-kicker">Helper · Nhà Chung</p><h2>Chỉ xem, chưa được giao cửa</h2></div><span class="rolepanel-mark">HELPER</span></div>
        <div class="rolepanel-grid">
          ${capRow('Check-in', 'Chưa giao', 'Lane lead hoặc Host giao trong Đội & quyền. Chưa giao thì danh sách khách không mở.', 'deny')}
          ${capRow('Tiền', 'Không', 'Sổ tiền thuộc Host và Finance.', 'deny')}
          ${capRow('Việc', 'Việc được giao', 'Chỉ cập nhật việc của mình; không sửa buổi.', 'cond')}
        </div>
        <div class="rolepanel-actions">${panelButton('Check-in · cần được giao', 'data-checkin-open')}${panelLink('Mở bàn làm việc', '../host/index.html?event=bunchay#b6', APP.host)}${permsButton()}</div>
        <p class="rolepanel-foot">Nút check-in vẫn bấm được để đọc lý do, nhưng không mở danh sách: quyền thiếu thì nói rõ, không im lặng khoá nút.</p>`;
    }
    // admin
    return `<div class="rolepanel-head"><div><p class="rolepanel-kicker">Admin · banbe</p><h2>${rm.ok ? 'Đủ điều kiện gỡ' : 'Chưa gỡ được'}</h2></div><span class="rolepanel-mark">ADMIN</span></div>
      <div class="rolepanel-grid">
        ${capRow('Gỡ sự kiện', rm.ok ? 'Đủ điều kiện' : 'Đang chặn', rm.reason, rm.ok ? 'allow' : 'deny')}
        ${capRow('Dữ liệu Host', 'Ẩn', 'Tài khoản nhận tiền và danh sách khách không mở ở đây.', 'deny')}
        ${capRow('Kiểm tra', `${rm.tickets} · 0 hoàn · 0 tranh chấp`, 'Số của buổi ngày 27.11; state huỷ/kết thúc là kịch bản, ghi rõ trong notes.', 'cond')}
      </div>
      <div class="rolepanel-actions">${panelButton(rm.ok ? 'Gỡ sự kiện…' : 'Xem vì sao chưa gỡ được', 'data-admin-remove', rm.ok ? 'is-danger' : '')}${panelLink('Mở danh sách đã gỡ', '../host/index.html?event=bunchay#b5', APP.host)}${permsButton()}</div>
      <p class="rolepanel-foot">Gỡ = ẩn khỏi Khám phá, Bản đồ, tìm kiếm, trang Host và link trực tiếp; giữ dữ liệu; báo Host; bắt buộc lý do.</p>`;
  }

  function updateRoleUI() {
    const cfg = cfgNow();
    const inDetail = cfg.view === 'detail';
    screen.dataset.role = roleNow();
    const band = $('[data-roleband]');
    if (band) {
      band.hidden = !inDetail;
      band.dataset.role = roleNow();
      band.innerHTML = inDetail ? roleBandHTML() : '';
      requestAnimationFrame(() => {
        screen.style.setProperty('--roleband-h', band.hidden ? '0px' : `${band.offsetHeight}px`);
      });
    }
    const panel = $('[data-rolepanel]');
    if (panel) {
      const html = inDetail ? rolePanelHTML(cfg) : '';
      panel.hidden = !html;
      panel.innerHTML = html;
    }
    syncRoleSwitch();
  }

  /* ── nút chuyển vai trên stage ───────────────────────────────────── */
  function roleSwitchHTML() {
    let out = '<span class="bb-roles-label">Vai</span>';
    let group = '';
    ROLE_ORDER.forEach((key) => {
      const meta = ROLES[key];
      if (meta.group !== group) {
        group = meta.group;
        out += `<span class="bb-roles-group">${group}</span>`;
      }
      out += `<button type="button" data-role="${key}" aria-pressed="false" title="${esc(meta.short)}">${esc(meta.label)}</button>`;
    });
    out += '<span class="bb-role-note" data-role-note></span>';
    return out;
  }

  function roleSwitchNote() {
    const allowed = ROLE_STEPS[currentStep] || [];
    if (!allowed.length) return 'Bước này là vé/thanh toán của người mua: vai khoá ở Thành viên.';
    if (currentStep === 9) return 'State Khách: vai khoá ở Khách.';
    if (currentStep === 10) return 'Invite-only: vai khoá ở Khách được mời; người không được mời không mở được trang.';
    return `${roleMeta().label} · ${roleMeta().short}`;
  }

  function syncRoleSwitch() {
    const el = $('[data-role-switch]');
    if (!el) return;
    if (!el.dataset.built) { el.innerHTML = roleSwitchHTML(); el.dataset.built = '1'; }
    const allowed = ROLE_STEPS[currentStep] || [];
    $$('[data-role]', el).forEach((button) => {
      const key = button.dataset.role;
      button.setAttribute('aria-pressed', String(key === roleNow()));
      button.disabled = !allowed.includes(key);
      button.title = button.disabled ? `Vai này không mở ở bước ${currentStep}` : (ROLES[key]?.short || '');
    });
    const note = $('[data-role-note]', el);
    if (note) note.textContent = roleSwitchNote();
  }

  function setRole(next) {
    const allowed = ROLE_STEPS[currentStep] || [];
    if (!ROLES[next] || !allowed.includes(next)) return;
    state.lens[currentStep] = next;
    save();
    updateAll();
  }

  /* ── phiếu: bảng quyền, check-in, gỡ, vì sao khoá ─────────────────── */
  function sheetFrame(title, kicker, lead, body) {
    return `<header class="rolesheet-head">
      <p class="rolesheet-kicker">${kicker}</p>
      <h2 id="rolesheet-title">${title}</h2>
      <p class="rolesheet-lead">${lead}</p>
      <button type="button" class="rolesheet-close" data-role-close aria-label="Đóng">${icon('close', 20)}</button>
    </header>
    <div class="rolesheet-body">${body}<button type="button" class="btn-line" data-role-close>Đóng</button></div>`;
  }

  function permsHTML() {
    const meta = roleMeta();
    const teamLink = ['host', 'manager'].includes(roleNow())
      ? `<a class="btn-line" href="../host/index.html#b6" data-app-fallback="${APP.host}">Mở Đội &amp; quyền</a>`
      : '';
    const detail = CAP_DETAIL[roleNow()] || {};
    const rows = CAPS.map((cap) => {
      const [value, why] = detail[cap.key] || ['—', ''];
      const kind = value === 'Không' ? 'no' : value === 'Có' ? 'yes' : 'cond';
      return `<div class="perm-row"><span class="perm-k">${cap.label}</span><span class="perm-v" data-v="${kind}">${esc(value)}</span><span class="perm-w">${esc(why)}</span></div>`;
    }).join('');
    const matrix = `<div class="perm-tablewrap"><table class="perm-table">
      <caption>8 vai × 7 việc trên trang sự kiện · * có điều kiện, đọc dòng của vai</caption>
      <thead><tr><th scope="col">Vai</th>${CAPS.map((cap) => `<th scope="col">${cap.label}</th>`).join('')}</tr></thead>
      <tbody>${ROLE_ORDER.map((key) => `<tr${key === roleNow() ? ' data-current="true"' : ''}><th scope="row">${ROLES[key].label}${key === roleNow() ? ' <span class="perm-you">· bạn</span>' : ''}</th>${MATRIX[key].map((value) => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
    return sheetFrame('Bảng quyền', 'Lớp vai · bản prototype', `Bạn đang xem là <b>${meta.label}</b>. ${esc(meta.short)}.`, `
      <h3>Vai này làm được gì</h3>
      <div class="perm-rows">${rows}</div>
      ${teamLink}
      <h3>So sánh 8 vai</h3>
      ${matrix}
      <p class="perm-swipe">Vuốt ngang bảng để xem đủ 7 việc.</p>
      <ul class="perm-notes">
        <li><b>Có*</b> của Host: chỉ buổi mình tổ chức; không tự giữ chỗ buổi mình.</li>
        <li><b>Có*</b> của Manager: việc đội và mô tả đội; check-in và tiền phải được cấp.</li>
        <li><b>Có*</b> của Finance: tiền, hoàn tiền và cửa vào; không sửa nội dung.</li>
        <li><b>Có*</b> của Lane lead: check-in và việc trong khu của mình.</li>
        <li><b>Có ĐK</b> của Admin: chỉ khi không còn vé, hoàn tiền hay tranh chấp; cần lý do.</li>
      </ul>
      <p class="rolesheet-foot">Bảng này là lớp hiển thị của prototype. App thật kiểm tra ở server bằng RLS/RPC: kiểm tra quyền ở UI không thay được kiểm tra ở server, và ẩn nút không phải là bảo vệ.</p>`);
  }

  function checkinHTML() {
    const meta = roleMeta();
    const done = checkinDone();
    const rows = SAMPLE_CHECKIN.map((person, index) => {
      const on = state.checked.includes(index);
      return `<div class="ci-row">
        <span class="ci-name">${esc(person.name)}</span>
        <span class="ci-state" data-on="${on}">${on ? 'Đã vào' : 'Chưa vào'}</span>
        <span class="ci-code">${person.code} · ${person.lane}</span>
        <button type="button" class="${on ? 'is-undo' : ''}" data-ci-toggle="${index}">${on ? 'Hoàn tác check-in' : 'Check-in'}</button>
      </div>`;
    }).join('');
    return sheetFrame('Cửa vào · check-in', `${meta.label} · Nhà Chung`, 'Chỉ người có quyền cửa vào mới mở được danh sách khách.', `
      <p class="ci-sample"><b>Danh sách mẫu.</b> Hai vé mẫu của luồng đặt chỗ, không phải khách thật của bunchay (0 vé ngày 27.11.2026).</p>
      <div class="ci-summary"><b>${done}/2</b><span>vé mẫu đã vào cửa</span></div>
      <div class="ci-list">${rows}</div>
      <p class="rolesheet-foot">Check-in thật ghi vào booking và có hoàn tác; app thật kiểm tra quyền ở server (check_in_guest). Quyền của Manager/Lane lead/Helper là quyền được cấp (migration 212, switch <code>project_delegate_checkin</code> đang OFF).</p>`);
  }

  function blockedCheckinHTML() {
    const meta = roleMeta();
    return sheetFrame('Check-in cần được giao', `${meta.label} · Nhà Chung`, 'Bạn xem được buổi này nhưng chưa có quyền mở danh sách khách.', `
      <div class="gate-card">
        <span class="gate-lock" aria-hidden="true">${icon('lock', 20)}</span>
        <p>Helper chỉ check-in khi Lane lead hoặc Host giao quyền trong <b>Đội &amp; quyền</b>. Quyền đã giao thì mở lại đúng phiếu này.</p>
        <p>Đây không phải lỗi: nút vẫn bấm được để đọc lý do, nhưng không mở danh sách khi quyền chưa có.</p>
        <a class="btn-line" href="../host/index.html#b6" data-app-fallback="${APP.host}">Mở Đội &amp; quyền</a>
      </div>`);
  }

  function closedCheckinHTML() {
    const meta = roleMeta();
    const cancelled = cfgNow().state === 'cancelled';
    return sheetFrame(cancelled ? 'Cửa vào đã đóng' : 'Buổi đã kết thúc', `${meta.label} · Nhà Chung`, cancelled
      ? 'Buổi đã huỷ nên không còn cửa vào để mở.'
      : 'Buổi đã qua giờ kết thúc; danh sách khách chỉ còn để đối soát.', `
      <div class="gate-card">
        <span class="gate-lock" aria-hidden="true">${icon('lock', 20)}</span>
        <p>${cancelled ? 'Không check-in, không hoàn tác vé trên một buổi đã huỷ.' : 'Không check-in mới sau khi buổi đã kết thúc.'} Việc hoàn tiền và tranh chấp, nếu có, vẫn ở <b>Tiền &amp; cửa</b>.</p>
        <p>Đây là trạng thái của buổi, không phải thiếu quyền của bạn.</p>
      </div>`);
  }

  const REMOVE_REASONS = [
    ['policy', 'Vi phạm chính sách của banbe'],
    ['wrong', 'Thông tin sai hoặc gây hiểu nhầm'],
    ['duplicate', 'Trùng với một buổi khác'],
    ['host', 'Host yêu cầu gỡ'],
    ['other', 'Lý do khác'],
  ];

  function removeHTML() {
    const rm = removalCheck(cfgNow());
    const reasonField = rm.ok ? `<label class="rm-field">Lý do gỡ
        <select data-remove-reason>
          <option value="">Chọn lý do…</option>
          ${REMOVE_REASONS.map(([value, label]) => `<option value="${value}">${esc(label)}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="rm-confirm" data-remove-confirm disabled>Gỡ sự kiện</button>` : `<p class="rolesheet-foot"><b>Vì sao bị chặn:</b> ${esc(rm.reason)} Khi sổ sạch, nút gỡ mở lại.</p>`;
    return sheetFrame('Gỡ sự kiện', 'Admin · banbe', 'Gỡ = ẩn khỏi mọi nơi, giữ dữ liệu, báo Host. Bắt buộc lý do.', `
      <div class="rm-state" data-blocked="${!rm.ok}"><b>${rm.ok ? 'Đủ điều kiện trong phiên mẫu' : 'Chưa gỡ được'}</b><span>${esc(rm.reason)}</span></div>
      <ul class="rm-checks">
        <li data-block="${!rm.ok}"><span>Vé đang giữ / đã bán</span><b>${esc(rm.tickets)}</b></li>
        <li><span>Hoàn tiền đang mở</span><b>${cfgNow().state === 'cancelled' ? 'Có thể còn' : '0'}</b></li>
        <li><span>Tranh chấp đang mở</span><b>0</b></li>
      </ul>
      ${reasonField}
      ${cfgNow().state === 'soldout' ? '<p class="rolesheet-foot"><b>Kịch bản #b5:</b> 10 chỗ đã có người giữ. bunchay thật có 0 vé (dữ liệu 27.11.2026); đây là state hết vé của V3, không phải sổ thật của buổi.</p>' : ''}
      <p class="rolesheet-foot">Trong app thật, gỡ chạy qua admin_remove_events: chặn khi còn booking, hoàn tiền hoặc tranh chấp; ghi lý do, báo Host. Phiếu này không gửi gì đi.</p>`);
  }

  function removeDoneHTML(reason) {
    const label = (REMOVE_REASONS.find(([value]) => value === reason) || [])[1] || reason;
    return sheetFrame('Đã gỡ · mô phỏng', 'Admin · banbe', 'Không có thay đổi nào được ghi vào app thật.', `
      <div class="rm-done">
        <span class="rm-done-mark">${icon('check', 12)} ĐÃ GỠ</span>
        <h3>Bữa Chay Sân Gạch</h3>
        <p class="rolesheet-foot">Lý do: <b>${esc(label)}</b>. Host đã được báo (mô phỏng). Dữ liệu vé, hoàn tiền và lịch sử vẫn giữ.</p>
        <p class="rolesheet-foot">Ẩn khỏi Khám phá, Bản đồ, tìm kiếm, trang Host và link trực tiếp. Bản ghi vẫn mở được trong Admin › Manage events để hoàn tác.</p>
      </div>`);
  }

  function openRoleSheet(kind, trigger) {
    const sheet = $('[data-rolesheet]');
    const card = $('[data-rolesheet-body]');
    if (!sheet || !card) return;
    let next = kind;
    if (kind === 'checkin' && ['cancelled', 'ended'].includes(cfgNow().state)) next = 'closed';
    else if (kind === 'checkin' && !canCheckin()) next = 'blocked';
    card.innerHTML = next === 'perms' ? permsHTML() : next === 'checkin' ? checkinHTML() : next === 'closed' ? closedCheckinHTML() : next === 'remove' ? removeHTML() : blockedCheckinHTML();
    sheet.hidden = false;
    screen.dataset.sheet = '1';
    roleSheetKind = next;
    roleSheetTrigger = trigger || null;
    card.focus({ preventScroll: true });
    const select = card.querySelector('[data-remove-reason]');
    select?.addEventListener('change', () => {
      const confirm = card.querySelector('[data-remove-confirm]');
      if (confirm) confirm.disabled = !select.value;
    });
  }

  function closeRoleSheet() {
    const sheet = $('[data-rolesheet]');
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    delete screen.dataset.sheet;
    const card = $('[data-rolesheet-body]');
    if (card) card.innerHTML = '';
    roleSheetKind = '';
    if (roleSheetTrigger && roleSheetTrigger.isConnected) roleSheetTrigger.focus({ preventScroll: true });
    roleSheetTrigger = null;
  }

  function toggleCheckin(index) {
    const set = new Set(state.checked);
    if (set.has(index)) set.delete(index); else set.add(index);
    state.checked = [...set].sort((a, b) => a - b);
    save();
    updateAll();
    openRoleSheet('checkin', roleSheetTrigger);
  }

  // Ticket quantity: 1 · 2 · 3 · 4+ with a stepper, capped at 6 per person and at the seats left.
  function qtyCap() {
    const free = cfgNow().state === 'soldout' ? 0 : CAPACITY;
    return Math.max(1, Math.min(MAX_QTY, free));
  }

  function syncBar() {
    const cfg = cfgNow();
    const guest = roleNow() === 'guest';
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
    text('[data-bar-trust-text]', 'Hoàn tiền 100% nếu Host huỷ');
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
    syncUrlQty();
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
    text('[data-page-label]', state.qty > 1 ? `${label} · ${holder}` : `Vé · ${holder}`);
    const pager = $('[data-pager]');
    if (pager) pager.hidden = state.qty <= 1;
    const toolbar = $('.tickettoolbar');
    if (toolbar) toolbar.hidden = state.qty <= 1;
    const chip = $('[data-copy-ticket]');
    if (chip) chip.hidden = !alive;
    const paperEl = $('.paper');
    if (paperEl) paperEl.dataset.state = p;
    text('[data-page-tag]', state.qty > 1 ? label : 'Vé vào cửa');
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
        sub: `Nhà Chung xác nhận lúc ${confirmedText(confAt)}`,
      },
      expired: {
        title: 'Hết hạn giữ chỗ',
        sub: `Hết 30 phút lúc ${holdUntil}. Chỗ đã được nhả.`,
      },
      cancelled: {
        title: 'Đã huỷ',
        sub: 'Vé không còn hiệu lực. Host huỷ nên hoàn 100%.',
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
      button.textContent = p === 'expired' ? 'Đã hết hạn giữ chỗ' : 'Giả lập: Host xác nhận';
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
      holding: { text: 'Chuyển khoản cho Nhà Chung, rồi chờ xác nhận. Vé và QR mở sau khi Host xác nhận.', link: 'Nhắn Nhà Chung', href: '../me/index.html#b4' },
      confirmed: { text: `Vé đã sẵn sàng. Ngày 28.11 lúc 18:30, tại ${PLACE}.`, link: 'Xem trong Lịch', href: '../me/index.html#b2' },
      expired: { text: 'Không mất tiền nếu bạn chưa chuyển. Chỗ đã mở lại cho người khác, bạn có thể giữ lại nếu vẫn còn chỗ trống.', link: null, href: null },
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
        ? 'Nút xác nhận chỉ để đi tiếp trong prototype. App thật chờ Host xác nhận.'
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
      id: 'rf-t', amount: PRICE * state.qty, chip: '100%', why: 'Host huỷ buổi này nên hoàn đủ.',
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
        lede: 'Tiền đã về, đúng số tiền và đúng nội dung. Host xác nhận khi tiền về, thường trong vài phút.',
        rows: row('Đã nhận', T) + row('Cần trả', `${T} (${BANK_QTY} vé × ${one})`) + row('Nội dung', ref) + row('Xác nhận lúc', '12:01 · Host xác nhận'),
        primary: { label: 'Xem vé của bạn', act: 'ticket' }, secondary: { label: 'Về sự kiện', act: 'event' },
      };
    }
    if (key === 'mismatch') {
      if (variants[15]) {
        const over = fmtVnd(PRICE * 3);
        return {
          tone: 'ok', kicker: 'Sai số tiền', title: `Bạn chuyển thừa ${one}`,
          lede: `Tiền về ${over}, vé vẫn mở theo đúng ${T}. Host hoàn phần thừa, bạn không cần làm gì.`,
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

  function openGate(kind = 'reserve') {
    const gate = $('[data-signgate]');
    if (!gate) return;
    // The gate says which blocked action it is for; a guest never gets a dead button.
    const save = kind === 'save';
    const title = $('[data-signgate-title]', gate);
    const lead = $('[data-signgate-lead]', gate);
    if (title) title.textContent = save ? 'Đăng nhập để lưu' : 'Giữ chỗ của bạn';
    if (lead) lead.textContent = save
      ? 'Danh sách đã lưu đi theo tài khoản, mở lại trên web hay trong ứng dụng.'
      : 'Đăng nhập để giữ chỗ. Bạn sẽ quay lại đúng sự kiện này.';
    gate.hidden = false;
    screen.dataset.sheet = '1';
    gate.querySelector('[data-signgate-close]')?.focus();
  }

  function closeGate() {
    const gate = $('[data-signgate]');
    if (gate) gate.hidden = true;
    delete screen.dataset.sheet;
  }

  const gateOpen = () => !!$('[data-signgate]') && !$('[data-signgate]').hidden;
  const roleSheetOpen = () => { const sheet = $('[data-rolesheet]'); return !!sheet && !sheet.hidden; };

  // A sibling cluster may not be built yet: probe the local file, then fall back to the real app
  // instead of a 404. Same behaviour as the stage links, but for links built after page load.
  function openCrossLink(linkEl) {
    const href = linkEl.getAttribute('href');
    const app = linkEl.dataset.app || linkEl.dataset.appFallback;
    if (!href || href === '#') { if (app) window.location.href = app; return; }
    if (!app) { window.location.href = href; return; }
    fetch(href, { method: 'HEAD' })
      .then((response) => { window.location.href = response.ok ? href : app; })
      .catch(() => { window.location.href = app; });
  }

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
    const roleOpen = event.target.closest('[data-role-open]');
    if (roleOpen) { openRoleSheet('perms', roleOpen); return; }
    const roleAct = event.target.closest('[data-role-act]');
    if (roleAct) { openRoleSheet(roleAct.dataset.roleAct === 'remove' ? 'remove' : 'checkin', roleAct); return; }
    const checkinOpen = event.target.closest('[data-checkin-open]');
    if (checkinOpen) { openRoleSheet('checkin', checkinOpen); return; }
    const removeOpen = event.target.closest('[data-admin-remove]');
    if (removeOpen) { openRoleSheet('remove', removeOpen); return; }
    if (event.target.closest('[data-role-close]')) { closeRoleSheet(); return; }
    const roleSheet = $('[data-rolesheet]');
    if (roleSheet && event.target === roleSheet) { closeRoleSheet(); return; }
    const ciToggle = event.target.closest('[data-ci-toggle]');
    if (ciToggle) { toggleCheckin(Number(ciToggle.dataset.ciToggle)); return; }
    const rmConfirm = event.target.closest('[data-remove-confirm]');
    if (rmConfirm) {
      const select = $('[data-remove-reason]');
      if (!select || !select.value) return;
      const card = $('[data-rolesheet-body]');
      if (card) card.innerHTML = removeDoneHTML(select.value);
      return;
    }
    // Scope to the stage switcher: .ev-screen and .roleband also carry data-role.
    const roleButton = event.target.closest('[data-role-switch] [data-role]');
    if (roleButton && !roleButton.disabled) { setRole(roleButton.dataset.role); return; }
    const cross = event.target.closest('[data-cross], [data-app-fallback]');
    if (cross) { event.preventDefault(); openCrossLink(cross); return; }

    const gateClose = event.target.closest('[data-signgate-close]');
    if (gateClose) { closeGate(); return; }
    const gate = $('[data-signgate]');
    if (gate && event.target === gate) { closeGate(); return; }

    const signin = event.target.closest('[data-signin]');
    if (signin) { openGate('reserve'); return; }

    if (event.target.closest('[data-qr-close]')) { closeQr(); return; }
    const qrSheet = $('[data-qrsheet]');
    if (qrSheet && event.target === qrSheet) { closeQr(); return; }
    if (event.target.closest('[data-qr-open]')) { openQr(); return; }
    if (event.target.closest('[data-bank-open]')) { event.preventDefault(); toast('Mở app ngân hàng, đã điền sẵn tài khoản, số tiền và nội dung'); return; }
    const copyTicket = event.target.closest('[data-copy-ticket]');
    if (copyTicket) { copyValue(CODES[state.page] || CODES[0], 'Đã sao chép mã vé'); return; }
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
      if (roleNow() === 'guest') { openGate('reserve'); return; }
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
      if (label) label.textContent = on ? (phone ? 'Đã thêm vào lịch điện thoại' : 'Đã thêm vào lịch banbe') : (phone ? 'Thêm lịch điện thoại' : 'Thêm lịch banbe');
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
      if (roleNow() === 'guest' || roleNow() === 'invited') { openGate('save'); return; }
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
        syncUrlQty();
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
    const band = $('[data-roleband]');
    if (band && window.ResizeObserver) {
      new ResizeObserver(() => {
        scr.style.setProperty('--roleband-h', band.hidden ? '0px' : `${band.offsetHeight}px`);
      }).observe(band);
    }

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
      if (roleSheetOpen()) { closeRoleSheet(); return; }
      if (qrOpen()) { closeQr(); return; }
      if (gateOpen()) { closeGate(); return; }
      const menu = $('[data-more-menu]');
      if (menu && !menu.hidden) { closeMenu(); return; }
      if (cfgNow().view !== 'detail' && window.BBStage) {
        const back = backTarget();
        window.BBStage.go(back);
        /* Ngày 6: returning to the detail from Reserve should not drop focus
           on <body>; put it back on the bar's primary action. */
        if (back === 1) {
          requestAnimationFrame(() => {
            const bars = [...document.querySelectorAll('[data-bar-go]')];
            (bars.find((el) => el.offsetParent !== null) || bars[0])?.focus({ preventScroll: true });
          });
        }
      }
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
    state.lens = {};
    state.checked = [1];
    try {
      Object.keys(sessionStorage)
        .filter((key) => key.startsWith(KEY))
        .forEach((key) => sessionStorage.removeItem(key));
    } catch { /* private mode */ }
    closeGate();
    closeQr();
    closeRoleSheet();
    refundPick = 0;
    syncUrlQty();
    render(1);
  }

  init();
  window.bbScreen = { steps: TOTAL_STEPS, render, reset };
})();
