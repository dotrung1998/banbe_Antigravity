/* Ngày 5/8 · cụm Host — lớp vai trên nền V3/day-04.
   Cùng 9 state, cùng URL #b1…#b9, cùng nhịp đẩy ngang. File này chỉ thêm:
   - một dải vai trong màn (chữ trước, màu sau) + bộ chuyển vai ngoài stage;
   - cổng chặn: hành động không thuộc vai thì biến thành lời giải thích có lý do;
   - Tạo sự kiện / tab Hub / Money & door / khối Banbe khác nhau theo vai.
   Không gọi mạng. Dữ liệu lấy từ V3/day-04; luật lấy từ src/lib/projectPermissions.js,
   projectRoleMatrix.js và migration 210–215 (chỉ đọc). */
(() => {
  if (!window.bbScreen) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const PREFIX = 'bb:host:';
  const icon = (name, size = 16) => (window.BBIcon ? window.BBIcon(name, size) : '');

  const ROLE_GROUPS = [
    ['Cá nhân / ngoài dự án', ['guest', 'member', 'host']],
    ['Đội dự án', ['manager', 'finance', 'lane', 'helper']],
    ['Nền tảng', ['admin']],
  ];
  const ROLE_ORDER = ['guest', 'member', 'host', 'manager', 'finance', 'admin', 'lane', 'helper'];

  const ROLES = {
    guest: {
      label: 'Khách', av: 'KH', who: 'Khách · chưa đăng nhập',
      sub: 'Ngoài dự án · chỉ xem trang sự kiện',
      line: 'Bạn chưa có tài khoản. Dự án, tiền và cổng của Nhà Chung không hiện với khách.',
      facts: [['Dự án', 'không thuộc', false], ['Tiền', 'không', false], ['Cổng', 'không', false]],
      tabs: '0/6', money: '—', door: '—', moneyShort: 'không', doorShort: 'không',
    },
    member: {
      label: 'Thành viên', av: 'MH', who: 'Minh · thành viên',
      sub: 'Đã đăng nhập · không thuộc đội của sự kiện',
      line: 'Bạn đã đăng nhập, nhưng không nằm trong đội của Bữa Chay Sân Gạch. Người ngoài dự án không mở được Hub.',
      facts: [['Dự án', 'không thuộc', false], ['Tiền', 'không', false], ['Cổng', 'không', false]],
      tabs: '0/6', money: '—', door: '—', moneyShort: 'không', doorShort: 'không',
    },
    host: {
      label: 'Host', av: 'NC', who: 'Nhà Chung · Host',
      sub: 'Chủ sự kiện · toàn quyền trong dự án',
      line: 'Bạn tạo sự kiện và giữ quyền cuối: nội dung, đội, tiền, cổng, huỷ. Luật hoàn tiền của banbe thì không đổi được.',
      facts: [['Tab', '6/6', true], ['Tiền', 'xem + xác nhận', true], ['Cổng', 'quét', true], ['Huỷ sự kiện', 'có', true]],
      tabs: '6/6', money: 'Xem + xác nhận', door: 'Quét', moneyShort: 'xem + xác nhận', doorShort: 'quét',
    },
    manager: {
      label: 'Manager', av: 'LH', who: 'Linh · Manager',
      sub: 'Đội của Nhà Chung · điều hành dự án',
      line: 'Bạn điều hành việc, chủ đề và lời mời. Nội dung sự kiện do Host; tiền và cổng chỉ mở khi Host cấp.',
      facts: [['Tab', '6/6 · Tiền khoá', false], ['Tiền', 'chưa cấp', false], ['Cổng', 'chưa cấp', false], ['Việc', 'tạo được', true]],
      tabs: '6/6 · Tiền khoá', money: 'Chưa cấp', door: 'Chưa cấp', moneyShort: 'chưa cấp', doorShort: 'chưa cấp',
    },
    finance: {
      label: 'Finance & door', av: 'HY', who: 'Huy · Finance & door',
      sub: 'Đội của Nhà Chung · tiền và cổng',
      line: 'Bạn xác nhận tiền vào và quét cổng. Không huỷ sự kiện, không đổi tài khoản nhận tiền; hoàn tiền cần Host duyệt.',
      facts: [['Tab', '6/6', true], ['Tiền', 'xem + xác nhận', true], ['Cổng', 'quét', true], ['Hoàn tiền', 'Host duyệt', false]],
      tabs: '6/6', money: 'Xem + xác nhận', door: 'Quét', moneyShort: 'xem + xác nhận', doorShort: 'quét',
    },
    lane: {
      label: 'Lane lead', av: 'MT', who: 'Mai · Lane lead · Bếp',
      sub: 'Đội của Nhà Chung · hạng mục Bếp',
      line: 'Bạn chỉ làm trong hạng mục Bếp: việc của Bếp, quét cổng Bếp. Không thấy tiền, không sửa sự kiện.',
      facts: [['Tab', '6/6 · Tiền khoá', false], ['Tiền', 'không', false], ['Cổng', 'Bếp', true], ['Việc', 'chỉ Bếp', true]],
      tabs: '6/6 · Tiền khoá', money: 'Không', door: 'Quét Bếp', moneyShort: 'không', doorShort: 'quét Bếp',
    },
    helper: {
      label: 'Helper', av: 'TT', who: 'Trang · Helper',
      sub: 'Đội của Nhà Chung · việc được giao',
      line: 'Bạn làm việc được giao, hỏi và bỏ phiếu. Không tạo việc, không mời, không thấy tiền, chưa được quét cổng.',
      facts: [['Tab', '6/6 · Tiền khoá', false], ['Tiền', 'không', false], ['Cổng', 'chưa cấp', false], ['Việc', 'được giao', true]],
      tabs: '6/6 · Tiền khoá', money: 'Không', door: 'Chưa cấp', moneyShort: 'không', doorShort: 'chưa cấp',
    },
    admin: {
      label: 'Banbe', av: 'BB', who: 'Banbe · quản trị',
      sub: 'Nền tảng · ngoài dự án của host',
      line: 'Bạn duyệt, gỡ và khôi phục sự kiện; thấy tranh chấp khách mở. Không thấy tiền, không quét cổng, không làm thay host.',
      facts: [['Tab dự án', '0/6', false], ['Duyệt / gỡ', 'có', true], ['Tiền host', 'không', false], ['Cổng', 'không', false]],
      tabs: '0/6', money: 'Không có màn', door: 'Không quét', moneyShort: 'không', doorShort: 'không',
    },
  };

  const STATE = {
    1: { name: 'Nháp', surface: 'Tạo sự kiện', hostSaw: 'bản nháp, ảnh 2/3, địa chỉ chưa xác minh' },
    2: { name: 'Chờ duyệt', surface: 'Event Project Hub', hostSaw: 'chờ 1 ngày 6 giờ, đã nhắc Banbe 1 lần' },
    3: { name: 'Bị trả lại', surface: 'Event Project Hub', hostSaw: 'lý do trả lại: cần 3–8 ảnh, đang có 2' },
    4: { name: 'Huỷ & hoàn tiền', surface: 'Money & door', hostSaw: '3 khoản hoàn, 1 khoản ngân hàng đã xác nhận' },
    5: { name: 'Đã gỡ', surface: 'Admin', hostSaw: 'lý do gỡ, trạng thái trước khi gỡ, 5 đặt chỗ cũ' },
    6: { name: 'Đội & quyền', surface: 'Event Project Hub', hostSaw: 'bảng 19 việc × 5 vai, 4 vai trong đội' },
    7: { name: 'Trống', surface: 'Event Project Hub', hostSaw: '0 việc, 0 đơn, 0 vé' },
    8: { name: 'Xác nhận tiền vào', surface: 'Money & door', hostSaw: '1 khoản 760.000₫ chưa khớp, chỗ giữ đến 12:58' },
    9: { name: 'Hoàn tiền quá hạn', surface: 'Money & door', hostSaw: '1 khoản 380.000₫ quá hạn 3 ngày, khoá đăng sự kiện mới' },
  };

  const SHIELD_TITLE = {
    guest: {
      1: 'Tạo sự kiện cần tài khoản', 2: 'Bản chờ duyệt là việc của host', 3: 'Lý do trả lại chỉ host đọc được',
      4: 'Tiền hoàn của host không hiện với khách', 5: 'Sự kiện này đã bị gỡ', 6: 'Đội của sự kiện là chuyện riêng',
      7: 'Dự án của host không mở với khách', 8: 'Tiền vào của host không hiện với khách', 9: 'Hoàn tiền là việc của host và khách',
    },
    member: {
      1: 'Dự án này chỉ mở cho đội của Nhà Chung', 2: 'Bạn không nằm trong đội của sự kiện này', 3: 'Chỉ đội của dự án thấy lý do trả lại',
      4: 'Bạn không thuộc dự án nên không thấy khoản hoàn', 5: 'Sự kiện này đã bị gỡ', 6: 'Bạn chưa ở trong đội của dự án',
      7: 'Dự án này không phải của bạn', 8: 'Bạn không có quyền ví hay cổng của dự án', 9: 'Khoản hoàn thuộc dự án của host',
    },
  };
  const SHIELD_BODY = {
    guest: 'Màn này nằm trong dự án riêng của Nhà Chung. Khách xem được trang sự kiện công khai, giá và chỗ trống; đăng nhập rồi mới giữ chỗ được.',
    member: 'Minh đã đăng nhập, nhưng dự án chỉ mở cho người có vai trong đội. Vào bằng mã mời hoặc link mời do Host/Manager gửi; app chưa có nút “xin vào”. Muốn tạo sự kiện của riêng bạn, mở Hosting.',
  };
  const SHIELD_FOOT = {
    guest: 'Dữ liệu của Nhà Chung (tiền, khách, cổng) không hiện với khách. Đăng nhập xong bạn sẽ thấy đúng vai của mình.',
    member: 'Thành viên không thuộc dự án không có đường vào Hub. Đây là giới hạn của app, không phải lỗi hiển thị.',
  };

  /* Câu chữ phải đổi theo vai, không chỉ ẩn nút: tiêu đề của V3 viết từ phía Host. */
  const HEAD_MASK = {
    1: { admin: ['Bản nháp của Host. Banbe không sửa', 'Bản nháp tự lưu sau mỗi ô. Việc còn lại nằm ở Host; Banbe chỉ duyệt khi Host gửi.'] },
    2: {
      admin: ['Hàng duyệt · đã chờ 1 ngày 6 giờ', 'Bạn là bên duyệt. Host không sửa được trong lúc chờ; mọi hành động đều ghi audit.'],
      team: ['Chờ Banbe duyệt · 1 ngày 6 giờ', 'Host không sửa được gì trong lúc chờ. Banbe là bên duy nhất có hành động tiếp theo.'],
    },
    3: {
      admin: ['Banbe đã trả lại. Chờ Host sửa', 'Lý do là chữ thật của Banbe. Host sửa đúng ô đó rồi gửi lại; Banbe không sửa nội dung.'],
      team: ['Banbe trả lại. Chờ Host sửa', 'Lý do là chữ thật của Banbe. Host sửa đúng ô đó rồi gửi lại; vai của bạn chỉ đọc.']
    },
    4: { noMoney: ['Ba khoản hoàn đang mở', 'Bạn huỷ nên mọi khách được hoàn 100%. Số tiền và từng khoản chỉ Host và Finance & door thấy.'] },
    5: {
      admin: ['Banbe đã gỡ. Bạn quyết khôi phục hay giữ', 'Sự kiện biến mất khỏi Trang chủ, Bản đồ, Tìm kiếm và trang host. Đặt chỗ, thanh toán và lịch sử vẫn còn; bạn khôi phục được về trạng thái trước.'],
      team: ['Banbe đã gỡ. Host chờ, Banbe quyết', 'Sự kiện biến mất khỏi Trang chủ, Bản đồ, Tìm kiếm và trang host. Đặt chỗ, thanh toán và lịch sử vẫn còn.'],
    },
    8: { noMoney: ['Có phải khoản này không?', 'Có một khoản chuyển khoản chưa khớp với đơn nào. Số tiền chỉ Host và Finance & door thấy; vai khác thấy số khoản cần xem.'] },
    9: { noMoney: ['Hoàn tiền quá hạn 3 ngày', 'Một khoản hoàn đã quá hạn. Chỉ Host thấy số tiền và chuyển được; vai khác thấy việc đang bị khoá.'] },
  };
  const NO_MONEY = ['manager', 'lane', 'helper', 'admin'];

  const stage = $('[data-stage]');
  const screen = $('#bb-screen');
  const toastEl = $('[data-toastmsg]');
  let toastTimer = null;
  let role = 'host';
  let lastVisible = null;
  let menuOpen = false;

  const roleParam = () => {
    const v = new URLSearchParams(location.search).get('role');
    return v && ROLES[v] ? v : null;
  };
  const stored = () => {
    try { const v = sessionStorage.getItem(PREFIX + 'role'); return v && ROLES[v] ? v : null; } catch { return null; }
  };
  const currentRole = () => roleParam() || stored() || 'host';

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3800);
  }

  function saveRole(next) {
    try { sessionStorage.setItem(PREFIX + 'role', next); } catch { /* private mode */ }
    const url = new URL(location.href);
    url.searchParams.set('role', next);
    try { history.replaceState(null, '', url); } catch { /* file:// */ }
  }

  function visibleStep() {
    const sec = $('.st[data-step]:not([hidden])');
    return sec ? Number(sec.dataset.step) : 1;
  }
  const activeSection = () => $(`.st[data-step="${visibleStep()}"]`);

  /* ── stage: 6 vai chính + 2 vai đội hẹp ──────────────────────────── */
  function buildSwitch() {
    const nav = $('[data-role-switch]');
    if (!nav) return;
    const primary = ['guest', 'member', 'host', 'manager', 'finance', 'admin'];
    const narrow = ['lane', 'helper'];
    const btn = (key) => `<button type="button" data-role="${key}" data-group="${narrow.includes(key) ? 'team' : 'main'}" aria-pressed="false" title="${ROLES[key].who}">${ROLES[key].label}</button>`;
    nav.innerHTML = `<span class="bb-roles-label">Xem như</span>${primary.map(btn).join('')}`
      + `<span class="bb-roles-group">Đội, phạm vi hẹp</span>${narrow.map(btn).join('')}`;
  }

  function paintSwitch() {
    $$('[data-role-switch] [data-role]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === role)));
    const live = $('[data-live]');
    if (live) live.textContent = `${STATE[visibleStep()].name} · vai ${ROLES[role].label}`;
    if (stage) stage.dataset.role = role;
  }

  /* ── header: người đang xem, không phải chủ sự kiện ──────────────── */
  function paintHeader() {
    const meta = ROLES[role];
    const av = $('.sh-avatar');
    const name = $('.sh-brand-b b');
    const sub = $('.sh-brand-b small');
    if (av) av.textContent = meta.av;
    if (name) name.textContent = meta.who.split(' · ')[0];
    if (sub) sub.textContent = meta.sub;
    const kicker = $('.sh-kicker');
    if (kicker) kicker.textContent = `Bữa Chay Sân Gạch · ${STATE[visibleStep()].surface}`;
  }

  /* ── dải vai ─────────────────────────────────────────────────────── */
  function bandHTML() {
    const meta = ROLES[role];
    const facts = meta.facts.map(([k, v, on]) => `<span class="rb-fact ${on ? '' : 'is-off'}"><b>${k}</b> ${v}</span>`).join('');
    const demo = role === 'finance' ? '<span class="rb-fact is-off"><b>Uỷ quyền</b> BẬT (demo)</span>' : '';
    return `<span class="rb-id"><span class="rb-av" aria-hidden="true">${meta.av}</span>`
      + `<span class="rb-idb"><span class="rb-kicker">Vai đang xem · ${meta.label}</span><b>${meta.who}</b><small>${meta.sub}</small></span></span>`
      + `<p class="rb-line"><b>Bạn thấy gì:</b> ${meta.line}</p>`
      + `<p class="rb-facts"><span class="rb-fact is-on"><b>Màn</b> ${STATE[visibleStep()].surface}</span>${facts}${demo}</p>`
      + `<div class="rb-actions"><button type="button" class="rb-switch" data-role-menu aria-haspopup="menu" aria-expanded="false">Đổi vai <span class="rb-caret" aria-hidden="true">▾</span></button>`
      + `<button type="button" class="rb-perms" data-perms-go>Bảng quyền</button></div>`;
  }

  function bandEl() {
    let el = $('[data-rb]');
    if (!el) {
      el = document.createElement('div');
      el.className = 'rb';
      el.dataset.rb = '1';
      el.setAttribute('aria-label', 'Vai đang xem và quyền của vai');
    }
    el.dataset.role = role;
    el.innerHTML = bandHTML();
    return el;
  }

  function roleMenuHTML() {
    let html = '';
    ROLE_GROUPS.forEach(([group, keys]) => {
      html += `<p class="rb-menu-k">${group}</p>`;
      keys.forEach((key) => {
        const m = ROLES[key];
        html += `<button type="button" role="menuitemradio" aria-checked="${key === role}" data-role-pick="${key}">`
          + `<b>${m.label}</b><span class="rb-check">${key === role ? 'đang xem' : ''}</span><small>${m.line}</small></button>`;
      });
    });
    return `<div class="rb-menu" data-role-menu-pop role="menu" aria-label="Chọn vai" hidden>${html}</div>`;
  }

  function openRoleMenu() {
    const band = $('[data-rb]');
    if (!band) return;
    let pop = $('[data-role-menu-pop]', band);
    if (!pop) { band.insertAdjacentHTML('beforeend', roleMenuHTML()); pop = $('[data-role-menu-pop]', band); }
    else { pop.innerHTML = roleMenuHTML().replace(/^<div[^>]*>|<\/div>$/g, ''); }
    pop.hidden = false;
    menuOpen = true;
    $('[data-role-menu]', band)?.setAttribute('aria-expanded', 'true');
    $('[data-role-pick][aria-checked="true"]', pop)?.focus({ preventScroll: true });
  }
  function closeRoleMenu(returnFocus = false) {
    const pop = $('[data-role-menu-pop]');
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    menuOpen = false;
    const band = $('[data-rb]');
    $('[data-role-menu]', band)?.setAttribute('aria-expanded', 'false');
    if (returnFocus) $('[data-role-menu]', band)?.focus({ preventScroll: true });
  }

  /* ── tiện ích cổng chặn ──────────────────────────────────────────── */
  function hide(el) {
    if (!el) return;
    el.hidden = true;
    el.dataset.rgHid = '1';
  }
  function restoreHidden() {
    $$('[data-rg-hid]').forEach((el) => { el.hidden = false; delete el.dataset.rgHid; });
  }
  function clearInjected() {
    $$('.rg, .rgs, .cr, .rgtabs-card, .mdx, .door, .finappr, .adminrev, .admindispute, .adminband, .role-x').forEach((n) => n.remove());
    $$('.st.is-shielded').forEach((s) => s.classList.remove('is-shielded'));
    $$('[data-rb]').forEach((b) => b.remove());
  }
  function gate(after, tag, text, opts = {}) {
    if (!after || !after.parentElement) return null;
    const el = document.createElement('div');
    el.className = `rg ${opts.tone || ''}`.trim();
    el.setAttribute('role', 'note');
    el.innerHTML = `<span class="rg-ic" aria-hidden="true">${icon(opts.ok ? 'check' : 'lock', 16)}</span>`
      + `<span class="rg-b"><b>${tag}</b> · ${text}${opts.prop ? ' <span class="rp">ĐỀ XUẤT</span>' : ''}`
      + (opts.action ? `<br><button type="button" class="rg-btn" data-role-act="${opts.action}">${opts.actionLabel}</button>` : '')
      + '</span>';
    after.insertAdjacentElement('afterend', el);
    return el;
  }
  function cardOf(sel) { const el = $(sel); return el ? el.closest('.st-card') : null; }
  function moneyOffCard(step, roleKey) {
    const sec = activeSection();
    if (!sec) return;
    const why = roleKey === 'admin'
      ? 'Banbe không xem tiền của host. Đường duy nhất là tranh chấp do khách mở.'
      : roleKey === 'manager'
        ? 'Manager điều hành dự án, không có <code>caps.money</code>. Host cấp được ở tab Đội.'
        : roleKey === 'lane'
          ? 'Lane lead không có quyền tiền. Chỉ hạng mục Bếp của bạn.'
          : 'Helper không có quyền tiền. Việc của bạn là việc được giao.';
    const tag = roleKey === 'admin' ? 'Banbe không thấy tiền' : 'Số tiền bị ẩn với vai này';
    if (step === 4) {
      hide($('[data-money]', sec)); hide($('[data-money-bar]', sec)); hide($('[data-money-done]', sec));
      hide($('[data-claims="A,B,C"]', sec)); hide($('[data-waits]', sec));
      const head = $('[data-money]', sec)?.previousElementSibling;
      gate($('.rf-head', sec) || head, tag, why, {
        action: roleKey === 'admin' ? 'adm-dispute' : 'ask-grant',
        actionLabel: roleKey === 'admin' ? 'Mở tranh chấp' : 'Nhờ Host cấp quyền',
        prop: roleKey !== 'admin',
      });
      hide($('[data-claims="A,B,C"]', sec)?.closest('.st-card'));
    }
    if (step === 8) {
      hide($('[data-mx]', sec)); hide($('[data-gv]', sec));
      gate($('.mx-stats', sec), tag, why, {
        action: roleKey === 'admin' ? 'adm-dispute' : 'ask-grant',
        actionLabel: roleKey === 'admin' ? 'Mở tranh chấp' : 'Nhờ Host cấp quyền',
        prop: roleKey !== 'admin',
      });
    }
    if (step === 9) {
      hide($('[data-claims="E"]', sec));
      hide($('[data-claims="E"]', sec)?.closest('.st-card'));
      gate($('.od', sec), tag, why, {
        action: roleKey === 'admin' ? 'adm-dispute' : 'ask-grant',
        actionLabel: roleKey === 'admin' ? 'Mở tranh chấp' : 'Nhờ Host cấp quyền',
        prop: roleKey !== 'admin',
      });
      const chip = $('[data-od-chip]', sec);
      if (chip) chip.textContent = roleKey === 'admin' ? 'Tranh chấp đang mở · Banbe xem' : 'Quá hạn · số tiền bị ẩn';
    }
  }
  function maskHead(step) {
    const sec = activeSection();
    if (!sec) return;
    const t = $('.st-title', sec);
    const lede = $('.st-lede', sec);
    if (!t) return;
    const byStep = HEAD_MASK[step];
    if (!byStep) return;
    const mask = step === 5 ? (role === 'host' ? null : role === 'admin' ? byStep.admin : byStep.team)
      : step === 1 || step === 2 || step === 3 ? (role === 'admin' ? byStep.admin : (role === 'host' ? null : byStep.team))
        : (NO_MONEY.includes(role) ? byStep.noMoney : null);
    if (!mask) return;
    if (!sec.dataset.maskT) { sec.dataset.maskT = t.textContent; sec.dataset.maskL = lede ? lede.textContent : ''; }
    t.textContent = mask[0];
    if (lede) lede.textContent = mask[1];
  }
  function unmaskMoneyHead() {
    $$('.st[data-mask-t]').forEach((sec) => {
      const t = $('.st-title', sec);
      const lede = $('.st-lede', sec);
      if (t) t.textContent = sec.dataset.maskT;
      if (lede && sec.dataset.maskL) lede.textContent = sec.dataset.maskL;
      delete sec.dataset.maskT; delete sec.dataset.maskL;
    });
  }

  /* ── Tạo sự kiện (#b1) ───────────────────────────────────────────── */
  function createStrip() {
    const sec = activeSection();
    const main = $('.st-main', sec);
    if (!main) return;
    const host = role === 'host';
    const admin = role === 'admin';
    const el = document.createElement('section');
    el.className = 'cr';
    el.setAttribute('aria-labelledby', 'cr-h');
    if (host) {
      el.innerHTML = `<div class="cr-top"><p class="cr-k" id="cr-h">Tạo sự kiện · bước 3/4</p><span class="cr-now">Vé &amp; giá</span></div>`
        + '<ol class="cr-steps"><li class="is-done">Host<span>Nhà Chung</span></li><li class="is-done">Cơ bản<span>Tên, loại</span></li>'
        + '<li class="is-now">Vé &amp; giá<span>đang ở đây</span></li><li>Ảnh &amp; gửi<span>3 ảnh</span></li></ol>'
        + '<p class="cr-line"><b>380.000₫</b> · 10 chỗ · VND · T7 28.11 · 18:30–21:00</p>'
        + '<p class="cr-foot">Bạn là Host: sửa được mọi bước. Gửi khi đủ 3 ảnh và địa chỉ đã xác minh (cổng 109/105).</p>';
    } else {
      el.innerHTML = `<div class="cr-top"><p class="cr-k" id="cr-h">Tạo sự kiện · chỉ Host</p><span class="cr-now">${admin ? 'Banbe' : ROLES[role].label}</span></div>`
        + `<p class="cr-line">${admin ? 'Banbe duyệt và gỡ sự kiện, không tạo thay host.' : 'Sự kiện do Host tạo và sửa. ' + ROLES[role].label + ' điều hành phần sau khi sự kiện mở.'}</p>`
        + `<p class="cr-foot">${admin ? 'Quyền nền tảng nằm ở Quản lý sự kiện (#b5).' : 'Bạn vẫn thấy bản nháp để hiểu việc đang chờ, nhưng không có nút sửa hay gửi.'}</p>`;
    }
    main.prepend(el);
  }

  /* ── tab theo vai (#b6) ──────────────────────────────────────────── */
  function tabsCard() {
    const sec = activeSection();
    const main = $('.st-main', sec);
    if (!main) return;
    const el = document.createElement('section');
    el.className = 'rgtabs-card st-card';
    el.setAttribute('aria-labelledby', 'rgtabs-h');
    if (role === 'admin') {
      el.innerHTML = '<p class="st-card-k" id="rgtabs-h">Banbe · quyền nền tảng, không phải vai dự án</p>'
        + '<ul class="rgtabs">'
        + '<li><b>Duyệt / trả lại sự kiện</b><span class="rgtabs-v is-on">có</span><small>Admin › Duyệt &amp; Kiểm duyệt (state #b2)</small></li>'
        + '<li><b>Gỡ / khôi phục / xoá vĩnh viễn</b><span class="rgtabs-v is-on">có ĐK</span><small>188/189: chặn khi còn vé, hoàn tiền hoặc tranh chấp (state #b5)</small></li>'
        + '<li><b>Xem tiền của host</b><span class="rgtabs-v is-off">không</span><small>Manage events chỉ trả số đếm và giá vé, không có sổ tiền</small></li>'
        + '<li><b>Quét cổng của host</b><span class="rgtabs-v is-off">không</span><small>Cổng thuộc Host và người được cấp <code>checkin</code></small></li>'
        + '</ul>'
        + '<p class="adminnote">Cột “Banbe” trong bảng dưới là để so, không phải một vai trong <code>projectRoleMatrix</code>.</p>';
    } else {
      const rows = role === 'host'
        ? [['Tổng quan', 'mở', 'đọc + sửa'], ['Việc', 'mở', 'tạo, giao, xoá'], ['Chủ đề', 'mở', 'chốt quyết định'],
          ['Đội', 'mở', 'mời, đổi vai'], ['Tiền & cổng', 'mở', 'xem + xác nhận + quét'], ['Ngày G', 'mở', 'sửa chương trình']]
        : role === 'finance'
          ? [['Tổng quan', 'mở', 'đọc'], ['Việc', 'mở', 'đọc (không sửa)'], ['Chủ đề', 'mở', 'đọc'],
            ['Đội', 'mở', 'đọc (không mời)'], ['Tiền & cổng', 'mở', 'xem + xác nhận + quét'], ['Ngày G', 'mở', 'đọc']]
          : role === 'lane'
            ? [['Tổng quan', 'mở', 'đọc'], ['Việc', 'mở', 'chỉ hạng mục Bếp'], ['Chủ đề', 'mở', 'đăng, bỏ phiếu'],
              ['Đội', 'mở', 'đọc'], ['Tiền & cổng', 'khoá', 'không có quyền tiền'], ['Ngày G', 'mở', 'đọc']]
            : role === 'helper'
              ? [['Tổng quan', 'mở', 'đọc'], ['Việc', 'mở', 'việc được giao'], ['Chủ đề', 'mở', 'hỏi, bỏ phiếu'],
                ['Đội', 'mở', 'đọc'], ['Tiền & cổng', 'khoá', 'không có quyền tiền'], ['Ngày G', 'mở', 'đọc']]
              : [['Tổng quan', 'mở', 'đọc'], ['Việc', 'mở', 'tạo, giao, xoá'], ['Chủ đề', 'mở', 'chốt quyết định'],
                ['Đội', 'mở', 'mời Lane lead / Helper'], ['Tiền & cổng', 'khoá', 'chưa cấp <code>caps.money</code>'], ['Ngày G', 'mở', 'sửa chương trình']];
      el.innerHTML = `<p class="st-card-k" id="rgtabs-h">Tab bạn mở được · ${ROLES[role].tabs}</p>`
        + `<ul class="rgtabs">${rows.map(([t, st, why]) => `<li class="${st === 'mở' ? 'is-on' : 'is-off'}"><b>${t}</b><span class="rgtabs-v">${st}</span><small>${why}</small></li>`).join('')}</ul>`
        + `<p class="adminnote">Tab vẫn hiện cho mọi thành viên (dòng “Xem mọi thứ, trừ tiền”); cái khoá là hành động bên trong. Nguồn: <code>projectRoleMatrix.js</code> 1–19.</p>`;
    }
    const mode = $('.st-rolemode', main);
    if (mode) main.insertBefore(el, mode); else main.prepend(el);
  }

  /* ── Money & door (#b8) ──────────────────────────────────────────── */
  function doorDone() { try { return sessionStorage.getItem(PREFIX + 'doorA') === '1'; } catch { return false; } }

  function mdxCard() {
    const sec = activeSection();
    const main = $('.st-main', sec);
    if (!main) return;
    const m = ROLES[role];
    const el = document.createElement('section');
    el.className = 'st-card mdx';
    el.setAttribute('aria-labelledby', 'mdx-h');
    const moneyWhy = role === 'host' ? 'Bạn là chủ sự kiện: <code>organizerAccount</code> mở cả tiền và cổng.'
      : role === 'finance' ? 'Finance: <code>memberCaps</code> giữ tiền + cổng; hoàn tiền vẫn cần Host duyệt.'
        : role === 'admin' ? 'Banbe không có màn tiền của host; chỉ thấy tranh chấp khách mở.'
          : role === 'manager' ? 'Host chưa cấp <code>caps.money</code> / <code>caps.checkin</code>.'
            : role === 'lane' ? 'Bạn có <code>checkin</code> cho hạng mục Bếp; không có tiền.'
              : 'Bạn chưa được cấp quyền tiền hay cổng.';
    el.innerHTML = '<p class="st-card-k" id="mdx-h">Money &amp; door · cùng một tab, khác vai</p>'
      + '<div class="mdx-grid">'
      + `<div class="mdx-cell ${role === 'host' || role === 'finance' ? 'is-on' : 'is-off'}"><b>Tiền</b><span class="mdx-v">${m.money}</span><small>${moneyWhy}</small></div>`
      + `<div class="mdx-cell ${role === 'host' || role === 'finance' || role === 'lane' ? 'is-on' : 'is-off'}"><b>Cổng</b><span class="mdx-v">${m.door}</span><small>${role === 'lane' ? 'Chỉ vé hạng mục Bếp, không thấy vé hạng mục khác.' : role === 'host' || role === 'finance' ? 'Quét được 5 vé của buổi.' : role === 'admin' ? 'Cổng thuộc host; Banbe không quét.' : 'Cần Host cấp <code>caps.checkin</code>.'}</small></div>`
      + '</div>'
      + `<p class="mdx-foot">${role === 'finance' ? 'Bản demo: uỷ quyền 212/214 đang BẬT. Production đang TẮT — bật lên thì Finance mới thấy đúng như màn này.' : 'Nguồn: <code>projectRoleMatrix.js</code> dòng 17–18 · <code>projectPermissions.js</code> <code>memberCaps</code>.'}</p>`;
    main.insertBefore(el, $('.mx-stats', main)?.nextElementSibling || null);
  }

  function doorCard() {
    const sec = activeSection();
    const main = $('.st-main', sec);
    if (!main) return;
    if (role === 'admin') {
      const g = document.createElement('div');
      g.className = 'rg is-info role-x';
      g.setAttribute('role', 'note');
      g.innerHTML = `<span class="rg-ic" aria-hidden="true">${icon('lock', 16)}</span><span class="rg-b"><b>Banbe không quét cổng của host.</b> Cổng thuộc Host và người được cấp <code>checkin</code> (212). Banbe có Manage events, không có danh sách khách.</span>`;
      const after = $('[data-mx]', main)?.closest('.st-card') || main.lastElementChild;
      after?.insertAdjacentElement('afterend', g);
      return;
    }
    const done = doorDone();
    const lane = role === 'lane';
    const canScan = role === 'host' || role === 'finance' || lane;
    const rows = [
      { id: 'A', name: 'Khách A', n: 2, lane: 'Bếp', state: done ? 'in' : 'out', time: done ? '19:04' : '' },
      { id: 'B', name: 'Khách B', n: 1, lane: 'Sân', state: 'in', time: '18:47' },
      { id: 'C', name: 'Khách C', n: 2, lane: 'Sân', state: 'in', time: '19:02' },
    ].filter((r) => !lane || r.lane === 'Bếp');
    const tickets = rows.reduce((t, r) => t + r.n, 0);
    const checked = rows.filter((r) => r.state === 'in').reduce((t, r) => t + r.n, 0);
    const el = document.createElement('section');
    el.className = 'st-card door';
    el.dataset.door = '1';
    el.setAttribute('aria-labelledby', 'door-h');
    el.innerHTML = `<div class="door-head"><p class="st-card-k" id="door-h">Cổng · hôm nay${lane ? ' · hạng mục Bếp' : ''}</p>`
      + `<span class="door-count" data-door-count>${checked}/${tickets} vé đã vào</span></div>`
      + `<ul class="door-list">${rows.map((r) => `<li class="door-row ${r.state === 'in' ? 'is-in' : 'is-out'} ${r.id === 'A' ? 'is-mine' : ''}" data-door-row="${r.id}">`
        + `<span class="door-av" aria-hidden="true">${r.id}</span><span class="door-b"><b>${r.name} · ${r.n} vé</b><small>Hạng mục ${r.lane}${r.id === 'A' ? ' · giữ chỗ 11:48' : ''}</small></span>`
        + `<span class="door-st">${r.state === 'in' ? `Đã vào ${r.time}` : 'Chưa vào'}</span></li>`).join('')}</ul>`
      + `<div class="door-actions" data-door-actions>${canScan
        ? `<button type="button" class="st-btn st-btn-primary" data-door-scan ${done && !lane ? 'disabled' : ''}>${done ? 'Đã quét · 2 vé' : lane ? 'Quét 2 vé · Bếp' : 'Quét vé'}</button>`
        : `<button type="button" class="st-btn" data-role-act="ask-checkin">Nhờ Host cấp quyền quét</button>`}</div>`
      + `<p class="door-note">${canScan
        ? lane ? 'Bạn chỉ thấy vé hạng mục Bếp. Vé hạng mục Sân do Host hoặc Finance quét.' : 'Quét xong là vé chuyển “đã vào” ngay; banbe chặn quét lại cùng một vé.'
        : 'Chưa được cấp <code>checkin</code> (dòng 18 của bảng). Bạn vẫn thấy danh sách để đối chiếu tại cổng.'}</p>`;
    const anchor = $('[data-mx]', main)?.closest('.st-card') || main.lastElementChild;
    anchor?.insertAdjacentElement('afterend', el);
  }

  /* ── Finance: gửi Host duyệt (mặc định 215) ──────────────────────── */
  function financeApproval() {
    const sec = activeSection();
    const main = $('.st-main', sec);
    if (!main) return;
    const isOverdue = visibleStep() === 9;
    const amount = isOverdue ? '380.000₫' : '1.140.000₫';
    const count = isOverdue ? '1 khoản' : '2 khoản';
    const el = document.createElement('section');
    el.className = 'st-card finappr role-x';
    el.setAttribute('aria-labelledby', 'fin-h');
    el.innerHTML = `<p class="st-card-k" id="fin-h">Finance · hoàn tiền cần Host duyệt</p>`
      + `<div class="finappr-line"><span>${count} đang chờ gửi</span><b>${amount}</b></div>`
      + '<p>Mặc định <code>refund_approval = "host"</code> (migration 215): Finance gửi, Host duyệt, ngân hàng xác nhận. Finance không tự chuyển.</p>'
      + `<div class="st-actions"><button type="button" class="st-btn st-btn-primary" data-fin-send>Gửi Host duyệt ${count}</button><a class="st-btn st-btn-ghost" href="../me/index.html#b2">Mở Lịch <span data-icon="external" data-icon-size="16"></span></a></div>`
      + '<p class="adminnote"><span class="rp">ĐỀ XUẤT</span> Chế độ <code>finance_alone</code> có trong code nhưng đang TẮT; bản này vẽ mặc định an toàn.</p>';
    const anchor = isOverdue ? $('[data-claims="E"]', sec)?.closest('.st-card') : $('[data-claims="A,B,C"]', sec)?.closest('.st-card');
    anchor?.insertAdjacentElement('afterend', el);
  }

  /* ── Banbe: duyệt (#b2), gỡ (#b5), tranh chấp (#b9) ─────────────── */
  function adminBand() {
    const sec = activeSection();
    const scroll = $('.st-scroll', sec);
    if (!scroll) return;
    const el = document.createElement('div');
    el.className = 'adminband role-x';
    el.setAttribute('role', 'status');
    el.innerHTML = `<span class="rg-ic" aria-hidden="true">${icon('account', 16)}</span><span><b>Bạn đang xem với quyền Banbe.</b> Không phải thành viên dự án; mọi thao tác duyệt/gỡ đều ghi audit và không đổi tiền hay cổng của host.</span>`;
    const rb = $('[data-rb]', scroll);
    if (rb) rb.insertAdjacentElement('afterend', el); else scroll.prepend(el);
  }

  function adminReview() {
    const sec = activeSection();
    const main = $('.st-main', sec);
    if (!main) return;
    const el = document.createElement('section');
    el.className = 'st-card adminrev role-x';
    el.setAttribute('aria-labelledby', 'admrev-h');
    el.innerHTML = '<p class="st-card-k" id="admrev-h">Banbe · duyệt sự kiện</p>'
      + '<h2 class="st-card-h">Bữa Chay Sân Gạch · gửi 27.11 · 09:12</h2>'
      + '<p>Đã chờ 1 ngày 6 giờ. Ảnh 2/3: cổng 109 sẽ trả lại nếu duyệt bây giờ. Host đã nhắc 1 lần.</p>'
      + '<div class="st-actions"><button type="button" class="st-btn st-btn-primary" data-adm-approve>Duyệt, mở bán</button>'
      + '<button type="button" class="st-btn" data-adm-return-open>Trả lại kèm lý do</button></div>'
      + '<div class="adminrev-field" data-adm-return hidden><span>Lý do trả lại (bắt buộc, host đọc nguyên văn)</span>'
      + '<input type="text" data-adm-reason placeholder="Ví dụ: cần 3–8 ảnh, đang có 2" autocomplete="off">'
      + '<div class="st-actions"><button type="button" class="st-btn st-btn-danger" data-adm-return-go disabled>Trả lại sự kiện</button>'
      + '<button type="button" class="st-btn st-btn-ghost" data-adm-return-close>Thôi</button></div></div>'
      + '<p class="adminnote"><span class="rp">ĐỀ XUẤT</span> Màn duyệt đầy đủ ở Admin › Duyệt &amp; Kiểm duyệt; state này chỉ cần hai hành động. Nút phá huỷ (gỡ) nằm ở #b5.</p>';
    const eventCard = $('.st-event', main);
    if (eventCard) eventCard.insertAdjacentElement('afterend', el); else main.prepend(el);
  }

  function adminDispute() {
    const sec = activeSection();
    const main = $('.st-main', sec);
    if (!main) return;
    const el = document.createElement('section');
    el.className = 'st-card admindispute role-x';
    el.setAttribute('aria-labelledby', 'admdis-h');
    el.innerHTML = '<p class="st-card-k" id="admdis-h">Tranh chấp · Khách E</p>'
      + '<p>Khách E nhờ banbe vào cuộc lúc 28.11 · 09:15. Đây là đường duy nhất để Banbe thấy việc tiền của host; vẫn không thấy số dư hay tài khoản.</p>'
      + '<div class="st-actions"><button type="button" class="st-btn" data-toast="Đã mở hồ sơ tranh chấp (demo).">Mở hồ sơ tranh chấp</button>'
      + '<button type="button" class="st-btn st-btn-ghost" data-toast="Đã ghi chú vào hồ sơ (demo).">Ghi chú</button></div>'
      + '<p class="adminnote">App: hàng đợi tranh chấp ở Admin › Duyệt &amp; Kiểm duyệt; quyết định trong 2 ngày làm việc.</p>';
    main.appendChild(el);
  }

  /* ── cổng cho khách / thành viên ────────────────────────────────── */
  function shield() {
    const step = visibleStep();
    const sec = activeSection();
    const scroll = $('.st-scroll', sec);
    if (!scroll) return;
    sec.classList.add('is-shielded');
    const isGuest = role === 'guest';
    const evLink = isGuest ? '../event/index.html#b1' : '../event/index.html#b1';
    const el = document.createElement('section');
    el.className = 'rgs role-x';
    el.setAttribute('aria-labelledby', 'rgs-h');
    el.innerHTML = `<p class="rgs-k">${isGuest ? 'Khách · chưa đăng nhập' : 'Thành viên · không thuộc dự án'}</p>`
      + `<h2 id="rgs-h">${SHIELD_TITLE[role][step]}</h2>`
      + `<p>${SHIELD_BODY[role]}</p>`
      + `<p class="rgs-why">Bạn đang ở state <b>${step}/9 · ${STATE[step].name}</b> (${STATE[step].surface}). Nội dung của Nhà Chung không hiện ở đây.</p>`
      + '<ul class="rgs-facts">'
      + `<li><span>Màn này</span><b>${STATE[step].surface}</b></li>`
      + `<li><span>Vai của bạn</span><b>${ROLES[role].label} · ${ROLES[role].tabs} tab</b></li>`
      + '<li><span>Dữ liệu tiền / khách</span><b>Không hiển thị</b></li>'
      + '</ul>'
      + `<div class="rgs-actions">${isGuest
        ? '<button type="button" class="st-btn st-btn-primary" data-role-act="login">Đăng nhập để giữ chỗ</button>'
        : '<button type="button" class="st-btn st-btn-primary" data-role-act="join">Nhập mã mời</button>'}`
      + `<a class="st-btn" href="${evLink}">Xem trang sự kiện <span data-icon="external" data-icon-size="16"></span></a>`
      + (step === 5 && !isGuest ? '<a class="st-btn st-btn-ghost" href="../me/index.html#b2">Xem vé của tôi <span data-icon="external" data-icon-size="16"></span></a>' : '')
      + '</div>'
      + `<p class="rgs-foot">${SHIELD_FOOT[role]}</p>`;
    scroll.appendChild(el);
  }

  /* ── việc của tôi (#b7) ──────────────────────────────────────────── */
  function myTasks() {
    const sec = activeSection();
    const main = $('.st-main', sec);
    if (!main) return;
    const el = document.createElement('section');
    el.className = 'st-card role-x';
    el.setAttribute('aria-labelledby', 'myt-h');
    el.innerHTML = '<p class="st-card-k" id="myt-h">Việc của bạn · hạng mục Bếp</p>'
      + '<ul class="st-plain"><li><b>Đặt 12 bộ bát đĩa</b> · hạn T6 27.11 · đang làm</li><li><b>Xác nhận 2 bếp phụ</b> · xong 26.11</li></ul>'
      + `<p class="adminnote">${role === 'lane' ? 'Bạn tạo và giao việc trong Bếp; ngoài Bếp thì không.' : 'Bạn cập nhật trạng thái việc được giao; Manager tạo và giao việc.'}</p>`;
    main.appendChild(el);
  }

  /* ── bảng quyền: thêm cột Banbe (chỉ để so) ──────────────────────── */
  function addAdminColumn() {
    const table = $('.st-matrix');
    if (!table) return;
    const head = $('thead tr', table);
    if (head && head.children.length === 6) head.insertAdjacentHTML('beforeend', '<th scope="col">Banbe</th>');
    $$('tbody tr', table).forEach((tr) => {
      if (tr.children.length >= 7) return;
      tr.insertAdjacentHTML('beforeend', `<td><span class="st-cell is-no" role="img" aria-label="Banbe: ngoài dự án, không">${icon('circle', 16)}</span></td>`);
    });
    const wrap = $('.st-matrixwrap');
    if (wrap && !$('[data-admin-col-note]')) {
      const cap = $('caption', table);
      if (cap) cap.textContent = 'Ai làm được gì trong dự án của sự kiện · cột Banbe để so, không phải vai dự án';
      wrap.insertAdjacentHTML('beforeend', '<p class="adminnote" data-admin-col-note>Banbe không nằm trong <code>projectRoleMatrix</code>: mọi ô ở cột Banbe là “không”. Quyền nền tảng (duyệt, gỡ, khôi phục) ở Quản lý sự kiện.</p>');
    }
  }

  /* Chữ trong khối “Ai đang chờ ai” viết từ phía Host; đổi cho vai khác,
     và luôn trả lại nguyên văn khi quay về Host. */
  function setCopy(el, text) {
    if (!el) return;
    if (!el.dataset.copyOrig) el.dataset.copyOrig = el.textContent;
    el.textContent = text;
  }
  function restoreCopy(root) {
    $$('[data-copy-orig]', root).forEach((el) => { el.textContent = el.dataset.copyOrig; delete el.dataset.copyOrig; });
  }
  function relabelWait(sec, admin, keepSelf) {
    const wait = $('.st-wait', sec);
    if (!wait) return;
    if (!keepSelf) {
      $$('.st-who', wait).forEach((w) => {
        const t = w.textContent.trim();
        if (t === 'Bạn' || t === 'chính bạn') setCopy(w, 'Host');
      });
      $$('.st-tl b', wait).forEach((b) => {
        const t = b.textContent.trim();
        if (t.startsWith('Bạn ')) setCopy(b, 'Host ' + t.slice(4));
      });
      const chip = $('.st-wait-chip', wait);
      if (chip && chip.textContent.includes('Chờ bạn')) setCopy(chip, chip.textContent.replace('Chờ bạn', 'Chờ Host'));
    }
    const chip = $('.st-wait-chip', wait);
    if (chip && admin && chip.textContent.includes('Chờ Banbe xem lại')) setCopy(chip, chip.textContent.replace('Chờ Banbe xem lại', 'Chờ bạn quyết'));
  }

  /* ── áp dụng vai ─────────────────────────────────────────────────── */
  function applyRole() {
    const next = currentRole();
    if (next !== role) role = next;
    if (!ROLES[role]) role = 'host';
    const step = visibleStep();
    lastVisible = step;

    document.body.dataset.role = role;
    if (screen) screen.dataset.role = role;

    clearInjected();
    restoreHidden();
    unmaskMoneyHead();
    restoreCopy(document);

    const sec = activeSection();
    const scroll = sec ? $('.st-scroll', sec) : null;
    if (!scroll) return;

    paintHeader();
    scroll.prepend(bandEl());
    paintSwitch();

    if (role === 'guest' || role === 'member') {
      shield();
      return;
    }

    const main = $('.st-main', sec);
    const admin = role === 'admin';
    if (role !== 'host') relabelWait(sec, admin, role === 'finance' && step === 8);
    const teamNoMoney = role === 'manager' || role === 'lane' || role === 'helper';

    if (step === 1) createStrip();
    if (step === 6) { tabsCard(); addAdminColumn(); }
    if (step === 8) { mdxCard(); doorCard(); }
    if (step === 7 && (role === 'lane' || role === 'helper')) myTasks();
    if (admin) adminBand();

    /* Hành động thuộc host: hiện lời giải thích thay vì nút chết. */
    if (role !== 'host') {
      if (step === 1) {
        hide($('[data-send]', sec));
        hide($('[data-confirm-open="delDraft"]', sec));
        const g = gate($('.st-actions', main), admin ? 'Banbe không sửa sự kiện' : 'Tạo và gửi sự kiện thuộc Host',
          admin ? 'Banbe duyệt và gỡ, không tạo thay host. Mở Quản lý sự kiện để duyệt.' : `Bạn là ${ROLES[role].label}: đọc được bản nháp và trạng thái, không sửa nội dung hay gửi duyệt.`,
          { action: admin ? 'adm-manage' : null, actionLabel: admin ? 'Mở Quản lý sự kiện (#b5)' : '', prop: false });
        if (g && !admin) g.querySelector('.rg-b').insertAdjacentHTML('beforeend', '<br><span class="adminnote">“Xem trước trang sự kiện” vẫn mở được.</span>');
      }
      if (step === 2) {
        hide($('[data-remind]', sec));
        hide($('[data-confirm-open="withdraw"]', sec));
        hide($('[data-confirm-open="cancel"]', sec));
        const cancelCard = $('[data-confirm-open="cancel"]', sec)?.closest('.st-card');
        if (cancelCard) hide(cancelCard);
        const advice = $('#st-wait2', sec)?.closest('.st-card');
        if (advice) hide(advice);
        gate($('.st-actions', main), admin ? 'Banbe duyệt, không nhắc hay rút' : 'Nhắc, rút, huỷ: thuộc Host',
          admin ? 'Hai hành động đúng của Banbe ở state này: Duyệt, hoặc Trả lại kèm lý do.' : `Bạn đọc được trạng thái chờ. ${ROLES[role].label} không nhắc Banbe, không rút và không huỷ sự kiện.`,
          { action: admin ? 'adm-manage' : 'ask-host', actionLabel: admin ? 'Mở Quản lý sự kiện (#b5)' : 'Nhờ Host làm', prop: false });
      }
      if (step === 3) {
        hide($('[data-fix]', sec));
        hide($('[data-resubmit]', sec));
        setCopy($('.st-next', sec), 'Host thêm ảnh thứ 3, rồi gửi lại. Trong lúc chờ sửa, sự kiện không hiện ở đâu và không nhận đặt chỗ.');
        gate($('.st-actions', sec), admin ? 'Banbe không sửa nội dung' : 'Sửa và gửi lại: thuộc Host',
          admin ? 'Trả lại kèm lý do ở #b2; sửa nội dung là việc của host.' : `Lý do trả lại là chữ thật của Banbe. Chỉ Host sửa ô ảnh và gửi lại; ${ROLES[role].label} đọc được.`,
          { action: admin ? 'adm-manage' : null, actionLabel: admin ? 'Mở Quản lý sự kiện (#b5)' : '', prop: false });
      }
      if (step === 5) {
        const hostCard = $('[data-restore-state]')?.closest('.st-card');
        hide($('[data-restore-state]')?.parentElement?.querySelector('[data-restore]'));
        if (hostCard) {
          gate(hostCard.querySelector('[data-restore-state]') || hostCard.lastElementChild,
            admin ? 'Yêu cầu xem lại thuộc Host' : 'Xin xem lại thuộc Host',
            admin ? 'Banbe là bên quyết: khôi phục hoặc giữ nguyên ở khối dưới.' : `Chỉ Host gửi yêu cầu xem lại. ${ROLES[role].label} đọc lý do và trạng thái trước khi gỡ.`,
            { prop: false });
        }
        if (admin) {
          /* Banbe không cần thẻ “Bạn thấy gì khi mở sự kiện” của host:
             ẩn nó để khối quyết định của Banbe nằm ngay dưới đầu màn. */
          const hostView = $('#st-h-removed', sec)?.closest('.st-card');
          if (hostView) hide(hostView);
          const block = $('section[aria-labelledby="st-admin-side"]', sec);
          if (block && !$('[data-admin-top]', block)) {
            block.insertAdjacentHTML('afterbegin', '<p class="adminnote" data-admin-top>Bạn là Banbe: khôi phục được, xoá vĩnh viễn chỉ khi chưa từng có đặt chỗ (189).</p>');
          }
        }
      }
      if (step === 7 && role !== 'manager') {
        hide($('[data-toast="Đã thêm việc đầu tiên."]', sec));
        gate($('.st-actions', main), admin ? 'Banbe không có việc trong dự án' : 'Chưa có hạng mục để thêm việc',
          admin ? 'Banbe không vào Hub với tư cách thành viên. Việc của Banbe là Manage events.' : `Bạn ${role === 'helper' ? 'nhận việc được giao' : 'cập nhật việc trong hạng mục của mình'}. Tạo việc cần một hạng mục: Manager/Host thêm hạng mục, rồi Lane lead thêm việc trong Bếp.`,
          { action: admin ? 'adm-manage' : null, actionLabel: admin ? 'Mở Quản lý sự kiện (#b5)' : '', prop: false });
      }
    }

    /* Tiền: Host và Finance & door thấy; vai khác nhận lời giải thích. */
    if (teamNoMoney || admin) {
      if (step === 4 || step === 8 || step === 9) {
        moneyOffCard(step, role);
      }
    }
    if (step === 1 || step === 2 || step === 3) maskHead(step);
    if (step === 4 || step === 8 || step === 9) maskHead(step);
    if (step === 5) maskHead(step);
    if (role === 'finance') {
      if (step === 4 || step === 9) {
        $$('[data-rf-copy], [data-rf-manual-open], [data-rf-nudge]', sec).forEach((b) => hide(b));
        financeApproval();
        if (step === 4) {
          const moneyCard = cardOf('[data-money]');
          if (moneyCard) gate($('.rf-head', moneyCard), 'Uỷ quyền tiền đang BẬT (demo)',
            'Production đang TẮT switch 212/214: bật lên thì Finance mới thấy tiền như màn này. Hoàn tiền vẫn cần Host duyệt (215).', { tone: 'is-info', prop: true });
        }
      }
      if (step === 2 || step === 3) {
        /* Finance đọc trạng thái, không nhắc/rút/sửa. */
      }
      if (step === 8) {
        $$('[data-rf-copy]', sec).forEach((b) => { /* không có ở #b8 */ });
      }
    }
    if (step === 2 && admin) adminReview();
    if (step === 9 && admin) { adminDispute(); }
  }

  /* ── sự kiện ─────────────────────────────────────────────────────── */
  document.addEventListener('click', (event) => {
    const roleBtn = event.target.closest('[data-role-switch] [data-role]');
    if (roleBtn) {
      saveRole(roleBtn.dataset.role);
      role = roleBtn.dataset.role;
      applyRole();
      toast(`Đang xem như ${ROLES[role].label}. State giữ nguyên.`);
      return;
    }
    if (event.target.closest('[data-role-menu]')) {
      if (menuOpen) closeRoleMenu(true); else openRoleMenu();
      return;
    }
    const pick = event.target.closest('[data-role-pick]');
    if (pick) {
      saveRole(pick.dataset.rolePick);
      role = pick.dataset.rolePick;
      closeRoleMenu();
      applyRole();
      toast(`Đang xem như ${ROLES[role].label}.`);
      return;
    }
    if (event.target.closest('[data-perms-go]')) { closeRoleMenu(); window.BBStage?.go(6); return; }

    if (menuOpen && !event.target.closest('[data-role-menu-pop]')) closeRoleMenu();

    const act = event.target.closest('[data-role-act]');
    if (act) {
      const kind = act.dataset.roleAct;
      if (kind === 'ask-grant') toast('Đã ghi yêu cầu cấp quyền cho Host. App chưa có màn yêu cầu — ghi chú để ngày 8.');
      if (kind === 'ask-host') toast('Đã ghi nhờ Host làm việc này. Chỉ Host có quyền ở bước đó.');
      if (kind === 'ask-checkin') toast('Đã ghi yêu cầu cấp quyền quét cổng. App chưa có màn yêu cầu — ghi chú để ngày 8.');
      if (kind === 'login') toast('Bản demo: đăng nhập nằm ở cổng thật của app, không vẽ lại màn login ở đây.');
      if (kind === 'join') toast('Mã mời 8 ký tự do Host/Manager gửi; app mở /join/<mã>. Chưa có nút “xin vào”.');
      if (kind === 'adm-manage') window.BBStage?.go(5);
      if (kind === 'adm-dispute') { window.BBStage?.go(9); toast('Đã mở state tranh chấp #b9 (demo).'); }
      return;
    }

    if (event.target.closest('[data-door-scan]')) {
      try { sessionStorage.setItem(PREFIX + 'doorA', '1'); } catch { /* ignore */ }
      applyRole();
      toast(role === 'lane' ? 'Đã check-in Khách A · 2 vé hạng mục Bếp.' : 'Đã check-in Khách A · 2 vé.');
      return;
    }
    if (event.target.closest('[data-fin-send]')) {
      const b = event.target.closest('[data-fin-send]');
      b.disabled = true;
      b.textContent = 'Đã gửi · chờ Host duyệt';
      toast('Đã gửi Host duyệt. Host là người bấm chuyển; ngân hàng tự xác nhận.');
      return;
    }
    if (event.target.closest('[data-adm-approve]')) {
      const b = event.target.closest('[data-adm-approve]');
      b.disabled = true;
      b.textContent = 'Đã duyệt · mở bán';
      toast('Đã duyệt Bữa Chay Sân Gạch. Ghi audit · host được báo.');
      return;
    }
    if (event.target.closest('[data-adm-return-open]')) {
      const f = $('[data-adm-return]');
      if (f) { f.hidden = false; $('[data-adm-reason]', f)?.focus({ preventScroll: true }); }
      return;
    }
    if (event.target.closest('[data-adm-return-close]')) {
      const f = $('[data-adm-return]');
      if (f) f.hidden = true;
      return;
    }
    if (event.target.closest('[data-adm-return-go]')) {
      const b = event.target.closest('[data-adm-return-go]');
      b.disabled = true;
      b.textContent = 'Đã trả lại';
      toast('Đã trả lại kèm lý do. Host đọc nguyên văn và sửa rồi gửi lại.');
      return;
    }
  });

  document.addEventListener('input', (event) => {
    const input = event.target.closest('[data-adm-reason]');
    if (!input) return;
    const btn = $('[data-adm-return-go]');
    if (btn) btn.disabled = input.value.trim().length < 3;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuOpen) { closeRoleMenu(true); }
  }, true);
  document.addEventListener('scroll', (event) => {
    if (!menuOpen) return;
    const pop = $('[data-role-menu-pop]');
    if (pop && event.target instanceof Node && pop.contains(event.target)) return;
    closeRoleMenu();
  }, true);

  /* screen.js tự đổi state trong vài hành động (gửi duyệt, khôi phục…).
     Theo dõi section nào đang hiện để dải vai đi theo, không cần sửa screen.js. */
  const mo = new MutationObserver(() => {
    const step = visibleStep();
    if (step !== lastVisible) applyRole();
  });
  if (screen) mo.observe(screen, { subtree: true, attributes: true, attributeFilter: ['hidden'] });

  window.addEventListener('hashchange', () => setTimeout(applyRole, 0));
  window.addEventListener('pageshow', () => setTimeout(applyRole, 0));

  /* Gói render/reset: stage gọi qua window.bbScreen nên luôn đi qua lớp vai. */
  const baseRender = window.bbScreen.render.bind(window.bbScreen);
  const baseReset = window.bbScreen.reset ? window.bbScreen.reset.bind(window.bbScreen) : null;
  window.bbScreen.render = (n) => { baseRender(n); applyRole(); };
  window.bbScreen.reset = () => {
    if (baseReset) baseReset();
    try { sessionStorage.removeItem(PREFIX + 'role'); sessionStorage.removeItem(PREFIX + 'doorA'); } catch { /* ignore */ }
    try {
      const url = new URL(location.href);
      url.searchParams.delete('role');
      history.replaceState(null, '', url);
    } catch { /* ignore */ }
    role = 'host';
    applyRole();
  };

  buildSwitch();
  role = currentRole();
  applyRole();
  window.bbRoles = {
    roles: ROLES,
    get role() { return role; },
    set(next) { if (ROLES[next]) { saveRole(next); role = next; applyRole(); } },
    apply: applyRole,
  };
  document.documentElement.dataset.rolesReady = '1';
})();
