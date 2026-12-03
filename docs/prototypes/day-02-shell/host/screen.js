/* banbe prototype · cụm host · Ngày 1/8
   Hợp đồng stage: window.bbScreen = { steps, render, reset }.
   Mọi lựa chọn nằm trong sessionStorage `bb:host:*` để nút Làm lại xoá được.
   Prototype không ghi gì lên banbe: mỗi hành động chỉ đổi trạng thái trên màn này. */
(() => {
  const KEY = {
    draft: 'bb:host:draft',
    tasks: 'bb:host:tasks',
    money: 'bb:host:money',
  };
  const STEPS = 10;
  const nf = new Intl.NumberFormat('vi-VN');

  const read = (key, fallback) => {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  };
  const write = (key, value) => {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
  };

  /* ───────── money in minor units (price_vnd) ───────── */
  const VND = 'VND', USD = 'USD';
  const minorFromInput = (raw, currency) => {
    const text = String(raw ?? '').trim().replace(/\s/g, '');
    if (!text) return null;
    if (currency === USD) {
      const n = Number(text.replace(',', '.'));
      return Number.isFinite(n) ? Math.round(n * 100) : null;
    }
    const digits = text.replace(/[^\d]/g, '');
    return digits ? Number(digits) : null;
  };
  const money = (minor, currency) => {
    if (minor == null) return '—';
    if (minor <= 0) return 'Miễn phí';
    if (currency === USD) return `$${(minor / 100).toFixed(2)}`;
    return `${nf.format(minor)}₫`;
  };

  /* ───────── real dates used by the draft ───────── */
  const DAYS = [
    { iso: '2026-12-03', wd: 'T5', label: 'Thứ Năm, 03 tháng 12 năm 2026', short: 'T5 · 03.12' },
    { iso: '2026-12-04', wd: 'T6', label: 'Thứ Sáu, 04 tháng 12 năm 2026', short: 'T6 · 04.12' },
    { iso: '2026-12-05', wd: 'T7', label: 'Thứ Bảy, 05 tháng 12 năm 2026', short: 'T7 · 05.12' },
    { iso: '2026-12-06', wd: 'CN', label: 'Chủ Nhật, 06 tháng 12 năm 2026', short: 'CN · 06.12' },
    { iso: '2026-12-07', wd: 'T2', label: 'Thứ Hai, 07 tháng 12 năm 2026', short: 'T2 · 07.12' },
    { iso: '2026-12-08', wd: 'T3', label: 'Thứ Ba, 08 tháng 12 năm 2026', short: 'T3 · 08.12' },
    { iso: '2026-12-09', wd: 'T4', label: 'Thứ Tư, 09 tháng 12 năm 2026', short: 'T4 · 09.12' },
  ];
  const TYPE_LABEL = { supper: 'Supper club', music: 'Nhạc', gallery: 'Phòng tranh', fashion: 'Thời trang', popup: 'Pop-up' };

  /* The app's own category glyphs (src/components/home/HomeDiscoveryParts.jsx),
     the same six drawings onboarding uses: one stroke weight, no emoji. */
  const TYPE_ICON_PATHS = {
    all: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
    supper: ['M7 3v7a2 2 0 0 0 4 0V3', 'M9 10v11', 'M16 3c-1.7 1.2-2.5 3.3-2.5 6.2V13H17V3', 'M17 13v8'],
    music: ['M9 18V5.5l11-2v12', 'M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18z', 'M20 15.5a2.5 2.5 0 1 1-2.5-2.5 2.5 2.5 0 0 1 2.5 2.5z'],
    gallery: ['M4 5h16v14H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5L20 17.5', 'M15.5 9.5h.01'],
    fashion: ['M12 6.5a1.8 1.8 0 1 1 1.8-1.8c0 1.2-1.8 1.6-1.8 3', 'M12 7.7 3.6 14.2c-.8.6-.4 1.8.6 1.8h15.6c1 0 1.4-1.2.6-1.8L12 7.7'],
    popup: ['M3 10l2-5h14l2 5', 'M3 10c0 1.4 1.3 2.5 3 2.5S9 11.4 9 10c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5', 'M5 12.5V20h14v-7.5', 'M10 20v-4.5h4V20'],
  };
  const typeGlyph = (key, size = 15) => {
    const paths = TYPE_ICON_PATHS[key] || TYPE_ICON_PATHS.all;
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
  };

  const DRAFT_DEFAULT = {
    hostName: 'Nhà Chung',
    altName: '',
    name: 'Canh Chua Chủ Nhật',
    type: 'supper',
    intro: 'Bữa cơm miền Tây quanh một nồi canh chua.\n\nBàn tròn, ăn chung, cá kho tộ và rau luộc chấm quẹt.',
    description: 'Một bữa cơm miền Tây trong căn nhà phố ở Phú Nhuận. Nồi canh chua cá lóc nấu với bạc hà, đậu bắp và me chua, ăn cùng cá kho tộ và rau luộc chấm kho quẹt. Bàn tròn, ăn chung, xới cơm cho nhau. Chủ nhà kể chuyện quê ở Cần Thơ trong lúc mọi người ăn.',
    greeting: 'Chào bạn! Có món nào bạn không ăn được thì nhắn mình trước nhé.',
    greetingEn: '',
    date: '2026-12-05',
    time: '19:00',
    end: '21:30',
    endOpen: false,
    tz: 'Asia/Ho_Chi_Minh',
    area: 'Phú Nhuận',
    neighborhood: 'Khu phố 7',
    price: '450000',
    currency: VND,
    seats: 14,
    access: 'open',
    visibility: 'public',
    cover: 'photos/DSCF6107.jpg',
    photos: ['photos/DSCF6107.jpg', 'photos/DSCF4212.jpg', 'photos/DSCF2539.jpg'],
    submitted: false,
    blanked: false,
  };
  let draft = { ...DRAFT_DEFAULT, ...read(KEY.draft, {}) };

  /* ───────── hub: sample tasks (labelled in the UI) ───────── */
  const TASKS_DEFAULT = [
    { id: 't1', lane: 'place', title: 'Chốt quyền sử dụng ga-ra', who: 'khoa', due: '2026-11-04', status: 'done' },
    { id: 't2', lane: 'place', title: 'Đo lại sân gạch cho 10 người', who: 'khoa', due: '2026-11-27', status: 'open' },
    { id: 't3', lane: 'kitchen', title: 'Đặt đậu hũ của cô Ba', who: 'mai', due: '2026-11-26', status: 'open' },
    { id: 't4', lane: 'kitchen', title: 'Chốt thực đơn 5 món', who: 'mai', due: '2026-11-24', status: 'done' },
    { id: 't5', lane: 'kitchen', title: 'Mua rau ở chợ sáng 28.11', who: 'mai', due: '2026-11-28', status: 'done' },
    { id: 't6', lane: 'service', title: 'Mượn thêm 10 ghế gỗ', who: 'trang', due: '2026-11-27', status: 'open' },
    { id: 't7', lane: 'guests', title: 'Gửi lời nhắn mở đầu cho khách', who: 'linh', due: '2026-11-25', status: 'done' },
    { id: 't8', lane: 'guests', title: 'Xác nhận tên người đi cùng', who: 'linh', due: '2026-11-26', status: 'blocked', why: '2 khách chưa gửi tên' },
    { id: 't9', lane: 'comms', title: 'Chụp ảnh bàn tiệc trước giờ mở cửa', who: 'linh', due: '2026-11-28', status: 'open' },
    { id: 't10', lane: 'dayof', title: 'Xếp bàn tròn và đèn', who: 'me', due: '2026-11-28', status: 'done' },
  ];
  let tasks = read(KEY.tasks, TASKS_DEFAULT);
  const LANES = [
    { id: 'place', name: 'Địa điểm', lead: 'Khoa' },
    { id: 'kitchen', name: 'Bếp', lead: 'Mai' },
    { id: 'service', name: 'Dịch vụ', lead: 'Trang' },
    { id: 'guests', name: 'Khách', lead: 'Linh' },
    { id: 'comms', name: 'Truyền thông', lead: 'Linh' },
    { id: 'dayof', name: 'Ngày G', lead: 'Bạn' },
  ];
  const WHO = { me: 'Bạn', linh: 'Linh', mai: 'Mai', khoa: 'Khoa', trang: 'Trang' };
  const initial = (name) => (name === 'Bạn' ? 'NC' : name.slice(0, 1).toUpperCase());

  /* ───────── hub: sample money rows (labelled in the UI) ───────── */
  const MONEY_DEFAULT = [
    { id: 'b1', guest: 'Khách A', qty: 2, unit: 380000, placed: '22.11 · 09:12', status: 'confirmed' },
    { id: 'b2', guest: 'Khách B', qty: 2, unit: 380000, placed: '23.11 · 20:41', status: 'confirmed' },
    { id: 'b3', guest: 'Khách C', qty: 1, unit: 380000, placed: '24.11 · 08:05', status: 'confirmed' },
    { id: 'b4', guest: 'Khách D', qty: 2, unit: 380000, placed: '26.11 · 19:20', status: 'pending', marked: '26.11' },
    { id: 'b5', guest: 'Khách E', qty: 1, unit: 380000, placed: '25.11 · 11:02', status: 'refund', overdue: 1 },
  ];
  let orders = read(KEY.money, MONEY_DEFAULT);

  /* ───────── admin: real events (verified 2026-11-27) + one labelled example ───────── */
  const ADMIN_ROWS = [
    { id: 'bunchay', name: 'Bữa Chay Sân Gạch', host: 'Nhà Chung', date: '28.11.2026', price: 380000, currency: VND, status: 'live', bookings: 7, refunds: 1, disputes: 0, seats: 10 },
    { id: 'tranhtoi', name: 'Trăng Tối Acoustic', host: 'Nhà Chung', date: '30.11.2026', price: 220000, currency: VND, status: 'live', bookings: 0, refunds: 0, disputes: 0, seats: 30 },
    { id: 'gomxanh', name: 'Gốm Xanh Biên Hoà', host: 'Nhà Chung', date: '01.12.2026', price: 120000, currency: VND, status: 'live', bookings: 0, refunds: 0, disputes: 0, seats: 25 },
    { id: 'maydo', name: 'Một Buổi May Đo', host: 'Nhà Chung', date: '03.12.2026', price: 650000, currency: VND, status: 'live', bookings: 0, refunds: 0, disputes: 0, seats: 6 },
    { id: 'chophien', name: 'Chợ Phiên Sân Thượng', host: 'Nhà Chung', date: '28.11.2026', price: 0, currency: VND, status: 'live', bookings: 0, refunds: 0, disputes: 0, seats: 120 },
    { id: 'vaicu', name: 'Đổi Đồ Vải Cũ', host: 'Nhà Chung', date: '14.11.2026', price: 100000, currency: VND, status: 'ended', bookings: 0, refunds: 0, disputes: 0, seats: 40 },
    { id: 'mau-1', name: 'Bữa Tối Thử Nghiệm', host: 'Nhà Chung', date: '21.11.2026', price: 0, currency: VND, status: 'removed', bookings: 0, refunds: 0, disputes: 0, seats: 8, purgeable: true, reason: 'Sự kiện thử nghiệm', sample: true },
  ];
  const STATUS = {
    live: ['Đang mở', 'is-paid'],
    review: ['Chờ duyệt', 'is-wait'],
    ended: ['Đã kết thúc', ''],
    cancelled: ['Đã huỷ', 'is-alert'],
    removed: ['Đã gỡ', 'is-alert'],
  };
  let adminRows = ADMIN_ROWS.map((r) => ({ ...r }));
  const adminSelected = new Set();
  const adminExpanded = new Set();
  let adminFilter = '';
  let adminQuery = '';
  let adminAllExpanded = false;
  let removeTargets = [];
  let purgeTarget = null;

  /* ───────── helpers ───────── */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const state = { step: 1, submitted: false };

  /* ───────── vỏ chung: một header, một rail, một dock ───────── */
  const shRoot = $('[data-sh]');
  const shTitle = $('[data-sh-title]');
  const shKicker = $('[data-sh-kicker]');
  const shDraft = $('[data-sh-draft]');
  const shMenu = $('[data-sh-menu]');
  /* 390/834: dock bốn màn; mỗi màn là một nhóm bước. 1194+: rail chỉ đúng bước. */
  const groupOf = (n) => (n <= 5 ? 1 : n <= 8 ? 6 : n);

  function syncShell(n) {
    const section = $(`.hx[data-step="${n}"]`);
    const bar = section ? $('.hx-bar', section) : null;
    const barTitle = bar ? $('.hx-bar-title', bar) : null;
    const barKicker = bar ? $('.hx-kicker', bar) : null;
    if (shTitle) shTitle.textContent = (barTitle ? barTitle.textContent : '').trim() || `Bước ${n}`;
    if (shKicker) shKicker.textContent = (barKicker ? barKicker.textContent : '').replace(/\s+/g, ' ').trim() || 'Host';
    /* One ⋯ button, two sheets: the draft menu while building, the project menu once it exists. */
    if (shMenu) shMenu.dataset.sheetOpen = n <= 5 ? 'draftMenu' : 'moreMenu';
    if (shDraft) {
      shDraft.textContent = n <= 5
        ? (draft.submitted ? 'Đã gửi duyệt' : 'Nháp đã lưu')
        : n === 10 ? `${adminRows.length} sự kiện` : 'Đang mở · 28.11';
    }
    $$('[data-sh-ready]').forEach((el) => { el.textContent = n <= 5 ? footText() : 'Trang sự kiện'; });
    $$('.sh-rail-i').forEach((btn) => {
      const on = Number(btn.dataset.go) === n;
      btn.classList.toggle('is-on', on);
      if (on) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    const group = groupOf(n);
    $$('.sh-dock-i').forEach((btn) => {
      btn.classList.toggle('is-on', Number(btn.dataset.go) === group);
    });
  }
  const saveDraft = () => write(KEY.draft, draft);

  const dayFor = (iso) => (iso ? DAYS.find((d) => d.iso === iso) || null : null);

  function stubMeta() {
    const end = draft.endOpen ? 'kết thúc mở' : nextDayEnd() ? `${draft.end} (hôm sau)` : draft.end;
    const when = draft.time ? `${draft.time} – ${end}` : 'Chưa có giờ';
    return `${when} · ${draft.area || 'chưa có nơi'}`;
  }
  const nextDayEnd = () => !!draft.end && !!draft.time && draft.end < draft.time;

  function syncStub() {
    const minor = minorFromInput(draft.price, draft.currency);
    const priceText = money(minor, draft.currency);
    const day = dayFor(draft.date);
    $$('[data-stub-name], [data-stub-name2]').forEach((el) => { el.textContent = draft.name.trim() || 'Chưa có tên'; });
    $$('[data-stub-date]').forEach((el) => { el.textContent = day ? day.short : 'Chưa có ngày'; });
    $$('[data-stub-when]').forEach((el) => { el.textContent = day ? `${day.short} · ${draft.time}` : 'Chưa có ngày'; });
    $$('[data-stub-meta]').forEach((el) => { el.textContent = stubMeta(); });
    $$('[data-stub-price], [data-stub-price2]').forEach((el) => { el.textContent = priceText; });
    $$('[data-stub-seats]').forEach((el) => { el.textContent = `${draft.seats} chỗ`; });
    $$('[data-stub-type]').forEach((el) => { el.innerHTML = `${typeGlyph(draft.type, 12)}${TYPE_LABEL[draft.type] || 'Sự kiện'}`; });
    $$('[data-type-icon]').forEach((el) => { el.innerHTML = typeGlyph(el.dataset.typeIcon); });
    $$('[data-stub-intro]').forEach((el) => { el.textContent = draft.intro.split('\n')[0]; });
    $$('[data-stub-count]').forEach((el) => {
      if (!draft.date) { el.textContent = 'Chưa chọn ngày'; return; }
      const days = Math.round((Date.parse(`${draft.date}T00:00:00+07:00`) - Date.parse('2026-11-27T00:00:00+07:00')) / 86400000);
      el.textContent = days > 1 ? `Còn ${days} ngày` : days === 0 ? 'Hôm nay' : days > 0 ? 'Ngày mai' : 'Đã qua';
    });
    $$('[data-date-sentence]').forEach((el) => { el.textContent = day ? `${day.label}.` : 'Chưa chọn ngày.'; });
    $$('[data-seats-out]').forEach((el) => { el.textContent = String(draft.seats); });
    $$('[data-seats-free]').forEach((el) => { el.textContent = `${draft.seats} còn trống`; });
    $$('[data-total]').forEach((el) => { el.textContent = minor == null || minor <= 0 ? 'Miễn phí' : money(minor * draft.seats, draft.currency); });
    $$('[data-price-unit]').forEach((el) => { el.textContent = draft.currency === USD ? '$' : '₫'; });
    $$('[data-money-echo]').forEach((el) => {
      const unit = draft.currency === USD ? 'cent' : 'đồng';
      el.innerHTML = minor == null
        ? 'Chưa có giá. Để trống nghĩa là miễn phí.'
        : `Lưu ${minor} (${unit}). Khách thấy <b>${money(minor, draft.currency)}</b>.`;
    });
    $$('[data-usd-note]').forEach((el) => { el.hidden = draft.currency !== USD; });
    $$('[data-foot-ready]').forEach((el) => { el.textContent = footText(); });
  }

  /* The English greeting is optional, so it never blocks sending (see step 5's note). */
  const blocking = () => missingList().filter((m) => m !== 'greeting');
  const footText = () => (blocking().length ? `Còn ${blocking().length} mục` : 'Sẵn sàng gửi');

  function syncForm() {
    $$('[data-draft]').forEach((el) => {
      const key = el.dataset.draft;
      if (el.type === 'checkbox') el.checked = !!draft[key];
      else el.value = draft[key] ?? '';
    });
    $$('[data-chips]').forEach((group) => {
      const key = group.dataset.chips;
      $$('.hx-chip', group).forEach((chip) => {
        const on = chip.dataset.value === draft[key];
        chip.classList.toggle('is-on', on);
        chip.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
    $$('[data-pricechips] .hx-chip').forEach(() => {});
    $$('[data-currency]').forEach((btn) => {
      const on = btn.dataset.currency === draft.currency;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-day]').forEach(() => {});
    $$('.hx-day').forEach((btn) => {
      const on = btn.dataset.date === draft.date;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('.hx-area').forEach((btn) => {
      const on = btn.dataset.area === draft.area;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-pricechips] .hx-chip').forEach((chip) => {
      const on = minorFromInput(draft.price, draft.currency) === Number(chip.dataset.price);
      chip.classList.toggle('is-on', on);
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const access = $('[data-access-hint]');
    if (access) {
      access.textContent = draft.access === 'invite'
        ? 'Chỉ người bạn thêm vào danh sách mời mới thấy nút giữ chỗ. Họ vẫn trả tiền như bình thường.'
        : 'Ai có tài khoản cũng giữ chỗ được. Bạn vẫn xác nhận từng khoản thanh toán.';
    }
    const typeHint = $('[data-type-hint]');
    if (typeHint) {
      typeHint.textContent = draft.type === 'supper'
        ? 'Supper club hỏi thêm thực đơn, ăn kiêng và tuổi tối thiểu.'
        : `${TYPE_LABEL[draft.type]} có bộ câu hỏi riêng, như lineup cho buổi nhạc.`;
    }
    const cover = $('#hx-cover');
    if (cover) cover.src = draft.cover;
    syncStub();
    syncPreflight();
    syncSubmitted();
    syncShell(state.step);
  }

  function missingList() {
    const minor = minorFromInput(draft.price, draft.currency);
    const missing = [];
    if (!draft.hostName.trim()) missing.push('host');
    if (!draft.name.trim()) missing.push('name');
    if (!draft.type) missing.push('type');
    if (draft.description.trim().length < 20) missing.push('story');
    if (!draft.date || !draft.time) missing.push('date');
    if (!draft.area) missing.push('place');
    if (minor == null) missing.push('price');
    if (!(draft.seats > 0)) missing.push('seats');
    if (!draft.photos.length) missing.push('photos');
    if (!draft.greetingEn.trim()) missing.push('greeting');
    return missing;
  }

  function syncPreflight() {
    const missing = missingList();
    $$('[data-preflight]').forEach((list) => {
      let left = 0;
      $$('li', list).forEach((li) => {
        const ok = !missing.includes(li.dataset.check);
        if (!ok) left += 1;
        li.classList.toggle('is-ok', ok);
        const mark = li.querySelector('span');
        if (mark) mark.textContent = ok ? '✓' : '!';
      });
      // The heading tells the truth for its own list: this step's gaps, not the whole draft's.
      const title = list.closest('.hx-check')?.querySelector('.hx-panel-k');
      if (title) title.textContent = left ? 'Còn thiếu' : 'Đủ mục của bước này';
    });
    $$('[data-ready-score]').forEach((el) => { el.textContent = `${10 - missing.length}/10`; });
    $$('[data-foot-ready]').forEach((el) => { el.textContent = footText(); });
  }

  function syncSubmitted() {
    $$('[data-submitbox]').forEach((el) => { el.hidden = draft.submitted; });
    $$('[data-submitted]').forEach((el) => { el.hidden = !draft.submitted; });
    $$('[data-submit]').forEach((btn) => {
      btn.disabled = draft.submitted;
      if (btn.closest('.hx-foot')) {
        btn.textContent = draft.submitted ? 'Đã gửi duyệt' : 'Gửi duyệt →';
        // Below 834 the panel is gone, so the footer is the only live route on.
        btn.hidden = draft.submitted;
      }
    });
    $$('[data-foot-hub]').forEach((btn) => { btn.hidden = !draft.submitted; });
    if (draft.submitted) {
      $$('[data-foot-ready]').forEach((el) => { el.textContent = 'Đã gửi duyệt'; });
    }
  }

  /* ───────── hub: tasks ───────── */
  const fmtDay = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}` : '');
  const todayISO = '2026-11-27';
  const isLate = (t) => t.status !== 'done' && t.status !== 'blocked' && t.due && t.due < todayISO;

  function taskRow(t) {
    const li = document.createElement('li');
    li.className = `hx-task${t.status === 'done' ? ' is-done' : ''}${isLate(t) ? ' is-late' : ''}${t.status === 'blocked' ? ' is-blocked' : ''}`;
    li.dataset.task = t.id;
    const dueLabel = t.status === 'blocked' ? `Chờ: ${t.why || 'chưa rõ'}` : t.due ? `Hạn ${fmtDay(t.due)}${isLate(t) ? ' · quá hạn' : ''}` : 'Chưa đặt hạn';
    li.innerHTML = `
      <button type="button" class="hx-taskcheck" data-task-toggle aria-pressed="${t.status === 'done'}" aria-label="Đánh dấu xong: ${t.title}"><span>✓</span></button>
      <div class="hx-task-b">
        <span class="hx-task-t">${t.title}</span>
        <span class="hx-task-m">
          <span class="hx-task-who"><span class="hx-avatar hx-avatar-sm">${initial(WHO[t.who] || 'Bạn')}</span>${WHO[t.who] || 'Bạn'}</span>
          <span class="hx-task-due">${dueLabel}</span>
        </span>
      </div>`;
    return li;
  }

  function renderTasks() {
    const listFor = (lane) => tasks.filter((t) => t.lane === lane);
    $$('[data-tasklist]').forEach((list) => {
      const lane = list.dataset.tasklist;
      list.replaceChildren();
      if (lane === 'home') {
        const blocked = tasks.filter((t) => t.status === 'blocked');
        const late = tasks.filter(isLate);
        const open = tasks.filter((t) => t.status === 'open' && !isLate(t));
        [...blocked, ...late, ...open].slice(0, 3).forEach((t) => list.append(taskRow(t)));
        return;
      }
      listFor(lane).forEach((t) => list.append(taskRow(t)));
    });
    LANES.forEach((lane) => {
      const mine = listFor(lane.id);
      const done = mine.filter((t) => t.status === 'done').length;
      const head = $(`[data-lane-group="${lane.id}"] .hx-lane-h span`);
      if (head) head.textContent = `${lane.lead} · ${done}/${mine.length}`;
      const chip = $(`.hx-lanechip[data-lane="${lane.id}"] b`);
      if (chip) chip.textContent = String(mine.length);
    });
    const done = tasks.filter((t) => t.status === 'done').length;
    $$('[data-ready-big]').forEach((el) => { el.textContent = `${done}/${tasks.length}`; });
    const bars = $('[data-lanebars]');
    if (bars) {
      bars.replaceChildren();
      LANES.forEach((lane) => {
        const mine = listFor(lane.id);
        const d = mine.filter((t) => t.status === 'done').length;
        const li = document.createElement('li');
        li.innerHTML = `<span>${lane.name}</span><i><b style="width:${mine.length ? Math.round((d / mine.length) * 100) : 0}%"></b></i><span>${d}/${mine.length}</span>`;
        bars.append(li);
      });
    }
    const hero = $('[data-hero-ready]');
    if (hero) hero.textContent = `${done}/${tasks.length}`;
  }

  /* ───────── hub: money ───────── */
  function moneyRow(o) {
    const row = document.createElement('div');
    row.className = 'hx-trow hx-moneyrow';
    row.setAttribute('role', 'row');
    row.dataset.order = o.id;
    const total = o.qty * o.unit;
    const stamp = o.status === 'confirmed' ? '<span class="hx-stamp is-paid">Đã trả</span>'
      : o.status === 'pending' ? '<span class="hx-stamp is-wait">Chờ xác nhận</span>'
        : o.status === 'refund' ? '<span class="hx-stamp is-alert">Xin hoàn</span>'
          : '<span class="hx-stamp">Đã hoàn</span>';
    const act = o.status === 'pending'
      ? `<button type="button" class="hx-mini" data-pay="${o.id}">Xác nhận</button>`
      : o.status === 'refund'
        ? `<button type="button" class="hx-mini hx-mini-alert" data-refund="${o.id}">Trả lời</button>`
        : `<button type="button" class="hx-mini" data-order-info="${o.id}">Chi tiết</button>`;
    row.innerHTML = `
      <span class="hx-person"><span class="hx-avatar hx-avatar-sm">${o.guest.slice(-1)}</span><span><b>${o.guest}</b><small>đặt ${o.placed}${o.overdue ? ` · quá hạn ${o.overdue} ngày` : ''}</small></span></span>
      <span class="hx-cell" data-label="Vé">${o.qty} vé</span>
      <span class="hx-cell hx-num" data-label="Số tiền"><b>${money(total, VND)}</b></span>
      <span class="hx-cell" data-label="Trạng thái">${stamp}</span>
      <span class="hx-cell" data-label="Cửa">—</span>
      <span class="hx-cell hx-cell-act">${act}</span>`;
    return row;
  }

  function renderMoney() {
    const body = $('[data-money-rows]');
    if (body) {
      body.replaceChildren();
      orders.forEach((o) => body.append(moneyRow(o)));
    }
    const confirmed = orders.filter((o) => o.status === 'confirmed');
    const seats = confirmed.reduce((a, o) => a + o.qty, 0);
    const amount = confirmed.reduce((a, o) => a + o.qty * o.unit, 0);
    const pending = orders.filter((o) => o.status === 'pending');
    const refunds = orders.filter((o) => o.status === 'refund');
    $$('[data-money-total]').forEach((el) => { el.textContent = money(amount, VND); });
    $$('[data-money-confirmed]').forEach((el) => { el.textContent = money(amount, VND); });
    $$('[data-money-count]').forEach((el) => { el.textContent = `${orders.length} đơn`; });
    const stat = (name, value) => $$(`[data-stat="${name}"]`).forEach((el) => { el.textContent = value; });
    stat('seats', `${seats} chỗ`);
    stat('pending', String(pending.length));
    stat('pendingAmount', money(pending.reduce((a, o) => a + o.qty * o.unit, 0), VND));
    stat('refund', String(refunds.length));
    stat('refundNote', refunds.some((o) => o.overdue) ? `quá hạn ${Math.max(...refunds.map((o) => o.overdue || 0))} ngày` : 'không quá hạn');
    stat('held', `${seats + pending.reduce((a, o) => a + o.qty, 0)}/10`);
    stat('free', `${10 - seats - pending.reduce((a, o) => a + o.qty, 0)} còn trống`);
  }

  /* ───────── admin ───────── */
  const blockedRow = (r) => r.status !== 'removed' && (r.bookings > 0 || r.refunds > 0 || r.disputes > 0);
  const blockerText = (r) => {
    const parts = [];
    if (r.bookings > 0) parts.push(`${r.bookings} đặt chỗ đang hiệu lực, người tổ chức cần huỷ sự kiện`);
    if (r.refunds > 0) parts.push(`${r.refunds} khoản hoàn tiền chưa xong, người tổ chức cần hoàn tất hoàn tiền`);
    if (r.disputes > 0) parts.push(`${r.disputes} tranh chấp đang mở, xử lý trong Tranh Chấp Thanh Toán`);
    return parts.length ? `${parts.join(' · ')}.` : '';
  };
  const removable = (r) => r.status !== 'removed' && !blockedRow(r);

  function adminRow(r) {
    const row = document.createElement('div');
    row.className = `hx-arow${r.status === 'removed' ? ' is-removed' : ''}${r.sample ? ' is-sample' : ''}`;
    row.setAttribute('role', 'row');
    row.dataset.admin = r.id;
    const sel = adminSelected.has(r.id);
    const open = adminExpanded.has(r.id);
    const [label, tone] = STATUS[r.status] || [r.status, ''];
    const acts = [];
    if (r.status === 'removed') {
      acts.push('<button type="button" class="hx-mini" data-admin-restore-one>Khôi phục</button>');
      if (r.purgeable) acts.push('<button type="button" class="hx-mini hx-mini-alert" data-admin-purge-one>Xoá hẳn</button>');
    } else if (removable(r)) {
      acts.push('<button type="button" class="hx-mini hx-mini-alert" data-admin-remove-one>Gỡ</button>');
    }
    row.innerHTML = `
      <button type="button" class="hx-sel" data-admin-select aria-pressed="${sel}" aria-label="${sel ? 'Bỏ chọn' : 'Chọn'} ${r.name}"><span>✓</span></button>
      <div class="hx-arow-main">
        <button type="button" class="hx-arow-name" data-admin-open aria-expanded="${open}">${r.name}</button>
        <div class="hx-arow-sub"><span>${r.date} · ${r.host}</span></div>
        ${blockedRow(r) ? `<p class="hx-blocked">${blockerText(r)}</p>` : ''}
        ${r.status === 'removed' ? `<p class="hx-note">Lý do: ${r.reason || '—'}</p>` : ''}
      </div>
      <div class="hx-arow-cells">
        <span class="hx-cell" data-label="Ngày">${r.date}</span>
        <span class="hx-cell hx-num" data-label="Giá">${money(r.price, r.currency)}</span>
        <span class="hx-cell" data-label="Trạng thái"><span class="hx-stamp ${tone}">${label}</span></span>
        <span class="hx-cell" data-label="Trong sự kiện">${r.bookings} đặt chỗ · ${r.refunds} hoàn · ${r.disputes} tranh chấp</span>
      </div>
      <div class="hx-arow-acts">${acts.join('')}</div>
      ${open ? `<div class="hx-arow-details">
        <div><span>Người tổ chức</span><b>${r.host}</b></div>
        <div><span>Số chỗ</span><b>${r.seats}</b></div>
        <div><span>Giá vé</span><b>${money(r.price, r.currency)}</b></div>
        <div><span>Đặt chỗ</span><b>${r.bookings} đang hiệu lực</b></div>
        <div><span>ID</span><b>${r.id}</b></div>
      </div>` : ''}`;
    return row;
  }

  function renderAdmin() {
    const host = $('[data-admin-rows]');
    if (!host) return;
    const rows = adminRows.filter((r) => {
      const byStatus = !adminFilter || (adminFilter === 'orphan' ? false : r.status === adminFilter);
      const byText = !adminQuery || r.name.toLowerCase().includes(adminQuery);
      return byStatus && byText;
    });
    host.replaceChildren();
    rows.forEach((r) => host.append(adminRow(r)));
    $$('[data-admin-shown]').forEach((el) => { el.textContent = `${rows.length} sự kiện`; });
    $$('[data-admin-count]').forEach((el) => { el.textContent = `${adminRows.length} sự kiện`; });
    const bar = $('[data-admin-sel]');
    if (bar) bar.hidden = adminSelected.size === 0;
    $$('[data-admin-selected]').forEach((el) => { el.textContent = String(adminSelected.size); });
    const selectedRows = adminRows.filter((r) => adminSelected.has(r.id));
    const blocked = selectedRows.filter(blockedRow).length;
    $$('[data-admin-blocked]').forEach((el) => { el.textContent = blocked ? ` · ${blocked} chưa gỡ được` : ''; });
    const restore = $('[data-admin-restore]');
    if (restore) restore.hidden = !selectedRows.some((r) => r.status === 'removed');
    const remove = $('[data-admin-remove]');
    if (remove) {
      const n = selectedRows.filter(removable).length;
      remove.disabled = n === 0;
      remove.textContent = n ? `Gỡ sự kiện (${n})` : 'Gỡ sự kiện';
    }
  }

  /* ───────── sheets + toast ───────── */
  let opener = null;
  let toastTimer = null;

  function openSheet(name) {
    const layer = $('[data-sheet-layer]');
    const sheet = $(`[data-sheet="${name}"]`);
    if (!layer || !sheet) return;
    opener = document.activeElement;
    $$('[data-sheet]').forEach((s) => { s.hidden = s !== sheet; });
    layer.hidden = false;
    sheet.hidden = false;
    sheet.scrollTop = 0;
    requestAnimationFrame(() => sheet.focus());
    if (name === 'adminRemove') prepareRemoveSheet();
    if (name === 'adminPurge') preparePurgeSheet();
    if (name === 'cancelEvent') {
      const input = $('[data-cancel-word]');
      const confirm = $('[data-cancel-confirm]');
      if (input) input.value = '';
      if (confirm) confirm.disabled = true;
    }
  }

  function closeSheet() {
    const layer = $('[data-sheet-layer]');
    if (!layer) return;
    layer.hidden = true;
    $$('[data-sheet]').forEach((s) => { s.hidden = true; });
    if (opener && typeof opener.focus === 'function') opener.focus();
    opener = null;
  }

  function toast(message) {
    const el = $('[data-toast]');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function prepareRemoveSheet() {
    removeTargets = adminRows.filter((r) => adminSelected.has(r.id) && removable(r)).map((r) => r.id);
    const blocked = adminRows.filter((r) => adminSelected.has(r.id) && blockedRow(r));
    $$('[data-remove-title]').forEach((el) => { el.textContent = removeTargets.length === 1 ? 'Gỡ 1 sự kiện' : `Gỡ ${removeTargets.length} sự kiện`; });
    const warn = $('[data-remove-warn]');
    if (warn) warn.textContent = blocked.length ? `${blocked.length} sự kiện trong lựa chọn chưa gỡ được: ${blockerText(blocked[0])}` : '';
    const reason = $('[data-remove-reason]');
    if (reason) reason.value = '';
    $$('[data-remove-confirm]').forEach((btn) => { btn.disabled = true; });
    $$('.hx-quickreasons .hx-chip').forEach((chip) => chip.classList.remove('is-on'));
  }

  function preparePurgeSheet() {
    const ack = $('[data-purge-ack]');
    const confirm = $('[data-purge-confirm]');
    if (ack) ack.checked = false;
    if (confirm) confirm.disabled = true;
    const name = purgeTarget ? adminRows.find((r) => r.id === purgeTarget)?.name : '';
    const title = $('[data-sheet="adminPurge"] h2');
    if (title) title.textContent = name ? `Xoá vĩnh viễn “${name}”` : 'Xoá vĩnh viễn sự kiện';
  }

  /* ───────── step navigation ───────── */
  const sections = $$('[data-step]').filter((s) => s.classList.contains('hx'));
  const titles = ['Tạo sự kiện, người tổ chức', 'Tạo sự kiện, cơ bản', 'Tạo sự kiện, giờ và nơi', 'Tạo sự kiện, vé', 'Tạo sự kiện, ảnh và gửi', 'Hub, tổng quan', 'Hub, việc', 'Hub, đội', 'Hub, tiền và cổng', 'Quản lý sự kiện'];

  function render(step) {
    const n = Math.max(1, Math.min(STEPS, Number(step) || 1));
    state.step = n;
    sections.forEach((section) => { section.hidden = Number(section.dataset.step) !== n; });
    closeSheet();
    const live = $('[data-live]');
    if (live) live.textContent = `Bước ${n}/${STEPS}, ${titles[n - 1]}`;
    // The only header is the shell's; the old per-step h1 is display:none.
    if (shTitle) shTitle.focus({ preventScroll: true });
    syncShell(n);
    const body = $(`[data-step="${n}"] .hx-body`);
    if (body) body.scrollTop = 0;
    if (n === 7) renderTasks();
    if (n === 9) renderMoney();
    if (n === 10) renderAdmin();
    syncForm();
  }

  function reset() {
    draft = { ...DRAFT_DEFAULT, photos: [...DRAFT_DEFAULT.photos] };
    tasks = TASKS_DEFAULT.map((t) => ({ ...t }));
    orders = MONEY_DEFAULT.map((o) => ({ ...o }));
    adminRows = ADMIN_ROWS.map((r) => ({ ...r }));
    adminSelected.clear();
    adminExpanded.clear();
    adminFilter = '';
    adminQuery = '';
    adminAllExpanded = false;
    if (shRoot) { shRoot.dataset.panel = 'open'; }
    $$('[data-sh-panel]').forEach((btn) => { btn.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-label', 'Gập bảng bên cạnh'); });
    saveDraft();
    write(KEY.tasks, tasks);
    write(KEY.money, orders);
    const search = $('[data-admin-search]');
    if (search) search.value = '';
    $$('[data-status]').forEach((chip) => {
      const on = chip.dataset.status === '';
      chip.classList.toggle('is-on', on);
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    render(1);
  }

  /* 834: the panel folds away so the form (or the table) gets the width back. */
  document.addEventListener('click', (event) => {
    const fold = event.target.closest('[data-sh-panel]');
    if (!fold || !shRoot) return;
    const folded = shRoot.dataset.panel === 'folded';
    shRoot.dataset.panel = folded ? 'open' : 'folded';
    fold.setAttribute('aria-pressed', folded ? 'false' : 'true');
    fold.setAttribute('aria-label', folded ? 'Gập bảng bên cạnh' : 'Mở bảng bên cạnh');
  });

  /* ───────── one delegated listener ───────── */
  document.addEventListener('click', (event) => {
    const go = event.target.closest('[data-go]');
    if (go) {
      event.preventDefault();
      // A step link can live inside a sheet (the hub's ⋯ opens Admin); the sheet
      // must not stay over the new step.
      closeSheet();
      if (window.BBStage) window.BBStage.go(Number(go.dataset.go));
      return;
    }

    const open = event.target.closest('[data-sheet-open]');
    if (open) { event.preventDefault(); openSheet(open.dataset.sheetOpen); return; }
    if (event.target.closest('[data-sheet-close]')) { closeSheet(); return; }

    const toastBtn = event.target.closest('[data-toast]');
    if (toastBtn) { closeSheet(); toast(toastBtn.dataset.toast); return; }

    const toggle = event.target.closest('[data-toggle]');
    if (toggle) {
      const panel = $(`[data-panel="${toggle.dataset.toggle}"]`);
      if (panel) {
        panel.hidden = !panel.hidden;
        toggle.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
      }
      return;
    }

    const chip = event.target.closest('[data-chips] .hx-chip');
    if (chip) {
      const group = chip.closest('[data-chips]');
      draft[group.dataset.chips] = chip.dataset.value;
      saveDraft();
      syncForm();
      return;
    }

    const priceChip = event.target.closest('[data-pricechips] .hx-chip');
    if (priceChip) {
      draft.price = priceChip.dataset.price;
      saveDraft();
      syncForm();
      return;
    }

    const cur = event.target.closest('[data-currency]');
    if (cur) {
      if (cur.dataset.currency !== draft.currency) {
        draft.currency = cur.dataset.currency;
        draft.price = '';
        saveDraft();
        syncForm();
        toast(draft.currency === USD ? 'Nhập giá bằng USD, ví dụ 12.50' : 'Nhập giá bằng đồng, ví dụ 450000');
      }
      return;
    }

    const day = event.target.closest('.hx-day');
    if (day) { draft.date = day.dataset.date; saveDraft(); syncForm(); return; }

    const area = event.target.closest('.hx-area');
    if (area) { draft.area = area.dataset.area; saveDraft(); syncForm(); return; }

    const stepBtn = event.target.closest('[data-seats]');
    if (stepBtn) {
      draft.seats = Math.max(1, Math.min(200, draft.seats + Number(stepBtn.dataset.seats)));
      saveDraft();
      syncForm();
      return;
    }

    const coverBtn = event.target.closest('[data-set-cover]');
    if (coverBtn) {
      const figure = coverBtn.closest('.hx-photo');
      const img = figure?.querySelector('img');
      if (img) {
        draft.cover = img.getAttribute('src');
        $$('.hx-photo').forEach((p) => p.classList.toggle('is-cover', p === figure));
        saveDraft();
        syncForm();
        toast('Đã đặt ảnh bìa (prototype)');
      }
      return;
    }

    if (event.target.closest('[data-add-photo]')) { toast('Prototype: chưa mở thư viện ảnh'); return; }
    if (event.target.closest('[data-add-included]')) { toast('Prototype: thêm mục trong bản thật'); return; }

    if (event.target.closest('[data-submit]')) {
      if (blocking().length) {
        toast('Còn mục bắt buộc chưa điền');
        return;
      }
      draft.submitted = true;
      saveDraft();
      syncForm();
      toast('Prototype: đã gửi duyệt trên màn này');
      return;
    }

    if (event.target.closest('[data-confirm-delete]')) {
      draft = { ...DRAFT_DEFAULT, photos: [...DRAFT_DEFAULT.photos], name: '', intro: '', description: '', greeting: '', price: '' };
      saveDraft();
      closeSheet();
      if (window.BBStage) window.BBStage.go(1);
      syncForm();
      toast('Đã xoá bản nháp trên máy này');
      return;
    }

    if (event.target.closest('[data-blank-confirm]')) {
      draft.date = '';
      draft.time = '';
      draft.end = '';
      draft.price = '';
      draft.type = '';
      draft.blanked = true;
      saveDraft();
      closeSheet();
      syncForm();
      toast('Đã xoá phần điền sẵn');
      return;
    }

    /* tasks */
    const taskToggle = event.target.closest('[data-task-toggle]');
    if (taskToggle) {
      const id = taskToggle.closest('[data-task]').dataset.task;
      const task = tasks.find((t) => t.id === id);
      if (task) {
        task.status = task.status === 'done' ? 'open' : 'done';
        write(KEY.tasks, tasks);
        renderTasks();
      }
      return;
    }

    const composerBtn = event.target.closest('[data-task-compose]');
    if (composerBtn) {
      const form = $('[data-composer]');
      if (form) {
        form.hidden = !form.hidden;
        composerBtn.setAttribute('aria-expanded', form.hidden ? 'false' : 'true');
        if (!form.hidden) $('[data-task-title]')?.focus();
      }
      return;
    }

    const laneChip = event.target.closest('[data-lane]');
    if (laneChip) {
      const group = $(`[data-lane-group="${laneChip.dataset.lane}"]`);
      group?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }

    if (event.target.closest('[data-approve]')) {
      const note = $('[data-approve-note]');
      if (note) note.textContent = 'Prototype: chưa duyệt. Trong bản thật, duyệt xong là hạng mục Truyền thông xuất hiện cho cả đội.';
      return;
    }
    if (event.target.closest('[data-reject]')) {
      const note = $('[data-approve-note]');
      if (note) note.textContent = 'Từ chối cần một lý do để Linh biết vì sao. Prototype chưa hỏi.';
      return;
    }

    /* money */
    const pay = event.target.closest('[data-pay]');
    if (pay) { state.paying = pay.dataset.pay; openSheet('confirmPay'); return; }
    const refund = event.target.closest('[data-refund]');
    if (refund) { openSheet('refundAsk'); return; }
    if (event.target.closest('[data-pay-confirm]')) {
      const order = orders.find((o) => o.id === state.paying);
      if (order) {
        order.status = 'confirmed';
        delete order.marked;
        write(KEY.money, orders);
      }
      closeSheet();
      renderMoney();
      toast('Prototype: đã xác nhận trên màn này, chưa ghi vào banbe');
      return;
    }
    if (event.target.closest('[data-refund-confirm]')) {
      const order = orders.find((o) => o.status === 'refund');
      if (order) { order.status = 'refunded'; delete order.overdue; write(KEY.money, orders); }
      closeSheet();
      renderMoney();
      toast('Prototype: đã đánh dấu đã hoàn trên màn này');
      return;
    }
    const orderInfo = event.target.closest('[data-order-info]');
    if (orderInfo) { toast('Prototype: chi tiết đơn nằm trong màn Xác minh của app thật'); return; }
    const focusMoney = event.target.closest('[data-money-focus]');
    if (focusMoney) {
      $$('.hx-moneyrow').forEach((r) => r.classList.remove('is-focus'));
      const target = focusMoney.dataset.moneyFocus === 'pending'
        ? $('.hx-moneyrow [data-pay]')
        : focusMoney.dataset.moneyFocus === 'refund' ? $('.hx-moneyrow [data-refund]') : null;
      const row = target?.closest('.hx-moneyrow');
      if (row) { row.classList.add('is-focus'); row.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      else if (focusMoney.dataset.moneyFocus === 'door') $('.hx-door')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }

    if (event.target.closest('[data-cancel-confirm]')) {
      closeSheet();
      toast('Prototype: chưa huỷ sự kiện. Bản thật mở luồng hoàn tiền cho 7 khách.');
      return;
    }

    if (event.target.closest('[data-copy-invite]')) {
      try { navigator.clipboard?.writeText('https://www.banbe.app/join/BEP-13'); } catch { /* no clipboard */ }
      toast('Đã sao chép liên kết mẫu');
      return;
    }
    if (event.target.closest('[data-new-code]')) {
      const code = Math.random().toString(36).slice(2, 6).toUpperCase();
      $$('.hx-invite-link b').forEach((el) => { el.textContent = `BEP-${code}`; });
      toast('Mã mới chỉ tồn tại trong prototype');
      return;
    }

    /* admin */
    const sel = event.target.closest('[data-admin-select]');
    if (sel) {
      const id = sel.closest('[data-admin]').dataset.admin;
      if (adminSelected.has(id)) adminSelected.delete(id); else adminSelected.add(id);
      renderAdmin();
      return;
    }
    const openRow = event.target.closest('[data-admin-open]');
    if (openRow) {
      const id = openRow.closest('[data-admin]').dataset.admin;
      if (adminExpanded.has(id)) adminExpanded.delete(id); else adminExpanded.add(id);
      renderAdmin();
      return;
    }
    const removeOne = event.target.closest('[data-admin-remove-one]');
    if (removeOne) {
      const id = removeOne.closest('[data-admin]').dataset.admin;
      adminSelected.clear();
      adminSelected.add(id);
      renderAdmin();
      openSheet('adminRemove');
      return;
    }
    const restoreOne = event.target.closest('[data-admin-restore-one]');
    if (restoreOne) {
      const id = restoreOne.closest('[data-admin]').dataset.admin;
      const row = adminRows.find((r) => r.id === id);
      if (row) { row.status = 'live'; row.reason = ''; }
      renderAdmin();
      toast('Prototype: đã khôi phục trên danh sách này');
      return;
    }
    const purgeOne = event.target.closest('[data-admin-purge-one]');
    if (purgeOne) {
      purgeTarget = purgeOne.closest('[data-admin]').dataset.admin;
      openSheet('adminPurge');
      return;
    }
    if (event.target.closest('[data-admin-all]')) {
      const rows = adminRows.filter((r) => (!adminFilter || r.status === adminFilter) && (!adminQuery || r.name.toLowerCase().includes(adminQuery)));
      if (rows.every((r) => adminSelected.has(r.id))) adminSelected.clear();
      else rows.forEach((r) => adminSelected.add(r.id));
      renderAdmin();
      return;
    }
    if (event.target.closest('[data-admin-clear]')) { adminSelected.clear(); renderAdmin(); return; }
    if (event.target.closest('[data-admin-expand]')) {
      adminAllExpanded = !adminAllExpanded;
      adminExpanded.clear();
      if (adminAllExpanded) adminRows.forEach((r) => adminExpanded.add(r.id));
      renderAdmin();
      return;
    }
    if (event.target.closest('[data-admin-restore]')) {
      const ids = adminRows.filter((r) => adminSelected.has(r.id) && r.status === 'removed').map((r) => r.id);
      ids.forEach((id) => { const row = adminRows.find((r) => r.id === id); if (row) { row.status = 'live'; row.reason = ''; } });
      adminSelected.clear();
      renderAdmin();
      toast(`Prototype: khôi phục ${ids.length} sự kiện trên danh sách này`);
      return;
    }
    if (event.target.closest('[data-admin-remove]')) { openSheet('adminRemove'); return; }

    const reasonChip = event.target.closest('[data-reason]');
    if (reasonChip) {
      const area = $('[data-remove-reason]');
      if (area) area.value = reasonChip.dataset.reason;
      $$('.hx-quickreasons .hx-chip').forEach((c) => c.classList.toggle('is-on', c === reasonChip));
      $$('[data-remove-confirm]').forEach((btn) => { btn.disabled = false; });
      return;
    }
    if (event.target.closest('[data-remove-confirm]')) {
      const n = removeTargets.length;
      removeTargets.forEach((id) => {
        const row = adminRows.find((r) => r.id === id);
        if (row) {
          row.status = 'removed';
          row.reason = $('[data-remove-reason]')?.value || '—';
          row.purgeable = row.bookings === 0;
        }
      });
      adminSelected.clear();
      closeSheet();
      renderAdmin();
      toast(`Prototype: đã gỡ ${n} sự kiện trên danh sách này, chưa ghi vào banbe`);
      return;
    }
    if (event.target.closest('[data-purge-confirm]')) {
      adminRows = adminRows.filter((r) => r.id !== purgeTarget);
      purgeTarget = null;
      closeSheet();
      renderAdmin();
      toast('Prototype: đã xoá khỏi danh sách này, chưa xoá gì thật');
      return;
    }
    const statusChip = event.target.closest('[data-status]');
    if (statusChip) {
      adminFilter = statusChip.dataset.status;
      $$('[data-status]').forEach((c) => {
        const on = c === statusChip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      adminSelected.clear();
      renderAdmin();
      return;
    }
  });

  document.addEventListener('input', (event) => {
    const field = event.target.closest('[data-draft]');
    if (field) {
      const key = field.dataset.draft;
      if (field.type === 'checkbox') draft[key] = field.checked;
      else if (key === 'seats') draft[key] = Math.max(0, Number(field.value) || 0);
      else if (key === 'price') draft[key] = field.value.replace(/[^\d.,]/g, '');
      else draft[key] = field.value;
      const currencyEcho = $('[data-money-line]');
      if (currencyEcho) currencyEcho.textContent = '';
      saveDraft();
      syncStub();
      syncPreflight();
      return;
    }

    const cancelWord = event.target.closest('[data-cancel-word]');
    if (cancelWord) {
      const confirm = $('[data-cancel-confirm]');
      if (confirm) confirm.disabled = cancelWord.value.trim().toUpperCase() !== 'HUỶ';
      return;
    }
    const reason = event.target.closest('[data-remove-reason]');
    if (reason) {
      $$('[data-remove-confirm]').forEach((btn) => { btn.disabled = reason.value.trim().length < 3; });
      return;
    }
    const search = event.target.closest('[data-admin-search]');
    if (search) { adminQuery = search.value.trim().toLowerCase(); renderAdmin(); }
  });

  document.addEventListener('change', (event) => {
    const ack = event.target.closest('[data-purge-ack]');
    if (ack) {
      const confirm = $('[data-purge-confirm]');
      if (confirm) confirm.disabled = !ack.checked;
    }
  });

  document.addEventListener('submit', (event) => {
    const composer = event.target.closest('[data-composer]');
    if (!composer) return;
    event.preventDefault();
    const title = $('[data-task-title]')?.value.trim();
    if (!title) { $('[data-task-title]')?.focus(); return; }
    tasks.push({
      id: `n${Date.now()}`,
      lane: $('[data-task-lane]')?.value || 'kitchen',
      title,
      who: $('[data-task-who]')?.value || 'me',
      due: null,
      status: 'open',
    });
    write(KEY.tasks, tasks);
    $('[data-task-title]').value = '';
    renderTasks();
    toast('Đã thêm việc trên màn này');
    $('[data-task-title]')?.focus();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const layer = $('[data-sheet-layer]');
      if (layer && !layer.hidden) { event.preventDefault(); closeSheet(); }
    }
  });

  window.bbScreen = { steps: STEPS, render, reset };

  /* initial paint (stage calls render again once it is ready) */
  renderTasks();
  renderMoney();
  renderAdmin();
  syncForm();
})();
