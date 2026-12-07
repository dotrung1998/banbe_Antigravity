/* Ngày 4/8 · cụm host · chín state V3 trên cùng một vỏ, thêm nhịp đẩy ngang.
   Hợp đồng stage: window.bbScreen = { steps, render, reset }.
   Không gọi mạng, không sửa app thật: mọi con số đọc từ mô hình của code (events.status,
   refund_claims, projectRoleMatrix) và từ bản ghi thật `bunchay` / `saxsang-0`. */

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const STEPS = 9;
  const PREFIX = 'bb:host:';

  /* Trạng thái nói một lần trên mỗi màn: tiêu đề header. Vùng live chỉ đọc tiêu đề đó. */
  const META = {
    1: { title: 'Nháp' },
    2: { title: 'Chờ duyệt' },
    3: { title: 'Bị trả lại' },
    4: { title: 'Huỷ & hoàn tiền' },
    5: { title: 'Đã gỡ' },
    6: { title: 'Đội & quyền' },
    7: { title: 'Trống' },
    8: { title: 'Xác nhận tiền vào' },
    9: { title: 'Hoàn tiền quá hạn' },
  };

  /* Bảng quyền: chép nguyên 19 hàng của src/lib/projectRoleMatrix.js (mỗi ô là một canProject()).
     yes · no · lane (chỉ hạng mục của mình) · grant (host cấp mới có) · propose (đề xuất, host duyệt). */
  const COLS = ['host', 'manager', 'finance', 'lane_lead', 'helper'];
  const ROLE_NAME = { host: 'Host', manager: 'Manager', finance: 'Finance', lane_lead: 'Lane lead', helper: 'Helper' };
  const MATRIX = [
    ['Xem mọi thứ (trừ tiền)', ['yes', 'yes', 'yes', 'yes', 'yes']],
    ['Cập nhật việc của mình', ['yes', 'yes', 'yes', 'yes', 'yes']],
    ['Hỏi, cập nhật, bỏ phiếu', ['yes', 'yes', 'yes', 'yes', 'yes']],
    ['Đăng đề xuất', ['yes', 'yes', 'yes', 'yes', 'no']],
    ['Tạo, giao, sửa, xoá việc', ['yes', 'yes', 'no', 'lane', 'no']],
    ['Chốt quyết định', ['yes', 'yes', 'no', 'lane', 'no']],
    ['Sửa, xoá bài của mình (khi chưa ai phản hồi)', ['yes', 'yes', 'yes', 'yes', 'yes']],
    ['Xoá bài của người khác', ['yes', 'yes', 'no', 'no', 'no']],
    ['Mời người', ['yes', 'yes', 'no', 'no', 'no']],
    ['Đổi vai, cấp quyền', ['yes', 'no', 'no', 'no', 'no']],
    ['Thêm, đổi tên, lưu trữ hạng mục', ['yes', 'propose', 'no', 'no', 'no']],
    ['Sửa kênh của đội', ['yes', 'propose', 'no', 'no', 'no']],
    ['Duyệt đề xuất hạng mục, kênh', ['yes', 'no', 'no', 'no', 'no']],
    ['Sửa chương trình ngày diễn ra', ['yes', 'yes', 'no', 'no', 'no']],
    ['Khôi phục từ thùng rác', ['yes', 'yes', 'no', 'no', 'no']],
    ['Xoá vĩnh viễn', ['yes', 'no', 'no', 'no', 'no']],
    ['Xem tiền, xác nhận thanh toán', ['yes', 'grant', 'yes', 'grant', 'grant']],
    ['Check-in khách', ['yes', 'grant', 'yes', 'grant', 'grant']],
    ['Đổi tài khoản nhận tiền, huỷ sự kiện', ['yes', 'no', 'no', 'no', 'no']],
  ];
  /* Ký hiệu ô: icon chung (BBIcon) hoặc chấm CSS, không dùng ký tự font. */
  const icon = (name, size) => (window.BBIcon ? window.BBIcon(name, size) : '');
  const mark = (c, size = 16) => {
    if (c === 'yes') return icon('check', size);
    if (c === 'no') return icon('circle', size);
    if (c === 'propose') return icon('clock', size);
    return `<i class="st-dot is-${c}" style="--d:${Math.round(size * 0.62)}px"></i>`;
  };
  const LEGEND_ORDER = ['yes', 'no', 'lane', 'grant', 'propose'];
  function paintIcons(root = document) {
    $$('[data-icon]', root).forEach((el) => {
      if (el.firstElementChild) return;
      el.innerHTML = icon(el.dataset.icon, Number(el.dataset.iconSize) || 16);
      el.setAttribute('aria-hidden', 'true');
      el.classList.add('st-ico');
    });
  }
  const CELL_TEXT = { yes: 'Được', no: 'Không', lane: 'Chỉ hạng mục của mình', grant: 'Host cấp mới có', propose: 'Đề xuất, Host duyệt' };
  /* Mobile reads eight key actions; the other eleven stay one tap away.
     Keyed by label, not row number, so reordering the matrix cannot silently
     change which eight actions a phone shows. */
  const ROLE_KEY_LABELS = [
    'Xem mọi thứ (trừ tiền)',
    'Tạo, giao, sửa, xoá việc',
    'Chốt quyết định',
    'Mời người',
    'Đổi vai, cấp quyền',
    'Xem tiền, xác nhận thanh toán',
    'Check-in khách',
    'Đổi tài khoản nhận tiền, huỷ sự kiện',
  ];
  const CELL_SHORT = { yes: 'được', no: 'không', lane: 'hạng mục', grant: 'Host cấp', propose: 'đề xuất' };

  const screen = $('#bb-screen');
  const sections = $$('.st[data-step]');
  const sh = $('[data-sh]');
  const live = $('[data-live]');
  const toastEl = $('[data-toastmsg]');
  let toastTimer = null;
  let step = 1;

  const store = {
    get(k, d = null) { try { const v = sessionStorage.getItem(PREFIX + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { sessionStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { /* private mode */ } },
    clear() { try { Object.keys(sessionStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => sessionStorage.removeItem(k)); } catch { /* ignore */ } },
  };

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3400);
  }

  function paintProgress(num) {
    const fill = $('[data-prog-fill]');
    if (fill) fill.style.width = `${((num / STEPS) * 100).toFixed(3)}%`;
    const track = $('[data-prog]');
    if (track) {
      track.setAttribute('aria-valuenow', String(num));
      track.setAttribute('aria-valuetext', `${num}/${STEPS} · ${META[num].title}`);
    }
    const count = $('[data-sh-count]');
    if (count) count.textContent = `${num}/${STEPS}`;
  }

  /* Nhịp: mỗi lần đổi state là một cú đẩy ngang 400 ms theo hướng đi (tới = vào từ phải,
     lui = vào từ trái); thanh tiến độ dưới header đi cùng nhịp và không bao giờ biến mất.
     Focus chỉ rời chỗ khi chỗ đang đứng biến mất cùng màn cũ; scroll của trang không đụng. */
  /* Màn tiền: nón lá góc lui đi (một nhân vật một lúc, không đè nút chính). */
  const QUIET_STEPS = [4, 8, 9];
  function render(n) {
    const num = Math.max(1, Math.min(STEPS, Number(n) || 1));
    const first = !document.documentElement.dataset.step;
    const dir = num === step ? 'none' : num > step ? 'fwd' : 'back';
    const active = document.activeElement;
    step = num;
    const meta = META[num];

    sections.forEach((s) => {
      const on = Number(s.dataset.step) === num;
      s.hidden = !on;
      s.toggleAttribute('data-nonla-quiet', on && QUIET_STEPS.includes(num));
      if (on) s.dataset.enter = dir; else delete s.dataset.enter;
    });

    const title = $('[data-sh-title]');
    if (title) title.textContent = meta.title;
    if (live) live.textContent = meta.title;
    /* Hộp xác nhận không bao giờ tự mở lại: mỗi lần vào một màn, mọi hộp đều đóng. */
    $$('.st-confirm').forEach((b) => { b.hidden = true; });
    closeMenu();

    $$('.sh-rail-i, .sh-dock-i').forEach((b) => {
      const on = Number(b.dataset.go) === num;
      b.classList.toggle('is-on', on);
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    paintProgress(num);

    const scroll = $(`.st[data-step="${num}"] .st-scroll`);
    if (scroll && dir !== 'none') scroll.scrollTop = 0;
    const t = $(`.st[data-step="${num}"] .st-title`);
    const stays = active && active !== document.body && active !== document.documentElement
      && active.isConnected && active.getClientRects().length > 0;
    if (!first && t && !stays) { try { t.focus({ preventScroll: true }); } catch { /* older engines */ } }

    document.documentElement.dataset.step = String(num);
    if (window.BBStage && typeof window.BBStage.sync === 'function') window.BBStage.sync(num);
  }

  /* ── bảng quyền ── */
  function paintMatrix() {
    const tbody = $('[data-matrix]');
    if (!tbody || tbody.childElementCount) return;
    tbody.innerHTML = MATRIX.map(([label, cells]) => `<tr><th scope="row">${label}</th>${cells
      .map((c, i) => `<td><span class="st-cell is-${c}" role="img" aria-label="${ROLE_NAME[COLS[i]]}: ${CELL_TEXT[c]}">${mark(c, 16)}</span></td>`)
      .join('')}</tr>`).join('');
    const legend = $('[data-legend]');
    if (legend) legend.innerHTML = LEGEND_ORDER.map((c) => `<span class="st-legend-i is-${c}"><span class="st-cell" aria-hidden="true">${mark(c, 12)}</span>${CELL_TEXT[c]}</span>`).join('');
  }

  function paintRole(role) {
    $$('.st-role').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === role)));
    const line = $('[data-role-line]');
    if (line) line.innerHTML = `Đang xem quyền: <b>${ROLE_NAME[role]}</b>`;
    const list = $('[data-rolelist]');
    if (!list) return;
    const idx = COLS.indexOf(role);
    const row = ([label, cells]) => {
      const c = cells[idx];
      return `<li class="is-${c}" aria-label="${label}: ${CELL_TEXT[c]}"><span class="st-cell" aria-hidden="true">${mark(c, 16)}</span><span class="st-rl-label">${label}</span>${c === 'yes' ? '' : `<span class="st-rl-v">${CELL_SHORT[c]}</span>`}</li>`;
    };
    const key = ROLE_KEY_LABELS.map((label) => MATRIX.find(([l]) => l === label)).filter(Boolean);
    const rest = MATRIX.filter(([label]) => !ROLE_KEY_LABELS.includes(label));
    list.innerHTML = key.map(row).join('')
      + `<li class="st-rl-more"><details><summary>${rest.length} việc khác</summary><ul class="st-rolelist-rest">${rest.map(row).join('')}</ul></details></li>`;
  }
  /* roles.js switches the active role; let the mobile comparison list follow it
     instead of staying on Host while the band and tab card say Manager. */
  window.bbRoleView = paintRole;

  /* ── hoàn tiền: một mô hình cho #b4 (A, B, C) và #b9 (E) ──
     Trạng thái một khoản: owed / overdue (chờ bạn chuyển) → watching (đã sao chép, chờ sao kê)
     → sent (ngân hàng báo tiền ra) → bank (khớp số tiền, tài khoản, nội dung).
     needdest: ngân hàng không chia sẻ tài khoản trả tiền, khách phải chọn tài khoản đã lưu.
     manual: ngân hàng của host chưa kết nối, host đánh dấu bằng mã tham chiếu. Không có ảnh ở đâu cả. */
  /* Một hàm tiền cho cả hai đơn vị mà app lưu: `price_vnd` là **minor units**.
     VND không có phần lẻ (380000 → 380.000₫); USD là cent (2500 → $25.00, hai chữ số lẻ).
     Không tự đổi tiền tệ, không làm tròn, không gắn “₫” vào số USD. */
  const money = (minor, currency = 'vnd') => {
    const v = Math.round(Number(minor) || 0);
    if (String(currency).toLowerCase() === 'usd') {
      return `$${(v / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `${v.toLocaleString('vi-VN')}₫`;
  };
  const vnd = (n) => money(n, 'vnd');
  const CLAIMS0 = {
    A: {
      who: 'Khách A', tickets: 2, amount: 760000, why: 'bạn huỷ · hoàn 100%', due: 'T4 2.12', st: 'owed',
      dest: { short: 'VCB ···· 4821', name: 'NGUYEN MINH ANH', bank: 'Vietcombank', acct: '0071004594821', from: 'feed' },
      ref: 'RF-K7Q2BC',
    },
    B: { who: 'Khách B', tickets: 1, amount: 380000, why: 'bạn huỷ · hoàn 100%', st: 'needdest', dest: null },
    C: {
      who: 'Khách C', tickets: 2, amount: 760000, why: 'bạn huỷ · hoàn 100%', st: 'bank', sentAt: '27.11 · 18:05', bankAt: '27.11 · 18:06',
      dest: { short: 'MB ···· 9917', name: 'TRAN THU THAO', bank: 'MB Bank', acct: '0360129179917', from: 'feed' },
      ref: 'RF-P3M8BC', closes: '4.12',
    },
    E: {
      who: 'Khách E', tickets: 2, amount: 380000, why: 'khách huỷ 30 giờ trước · hoàn 50%', due: 'T4 25.11', late: 'quá 3 ngày', st: 'overdue',
      dest: { short: 'ACB ···· 6630', name: 'PHAM GIA HUY', bank: 'ACB', acct: '20488716630', from: 'feed' },
      ref: 'RF-H2D9BC',
    },
  };
  const NOW_SENT = '28.11 · 12:04';
  let claims = {};
  const watchTimers = {};
  function loadClaims() {
    const saved = store.get('claims', {});
    claims = {};
    Object.keys(CLAIMS0).forEach((k) => {
      claims[k] = { ...CLAIMS0[k], ...(saved[k] || {}) };
      /* Tải lại giữa lúc chờ sao kê: ngân hàng đã báo trong lúc đó. */
      if (claims[k].st === 'watching' || claims[k].st === 'sent') Object.assign(claims[k], { st: 'bank', sentAt: NOW_SENT, bankAt: NOW_SENT, closes: '5.12' });
    });
  }
  function saveClaim(k, patch) {
    Object.assign(claims[k], patch);
    const saved = store.get('claims', {});
    saved[k] = { ...(saved[k] || {}), ...patch };
    store.set('claims', saved);
  }
  const copyText = (c) => `${c.dest.bank} · ${c.dest.acct} · ${c.dest.name} · ${c.amount} · ${c.ref}`;
  const isOwed = (st) => st === 'owed' || st === 'overdue';

  const BADGE = {
    owed: ['is-alert', 'Chờ bạn chuyển'],
    overdue: ['is-alert', 'Quá hạn'],
    watching: ['is-wait', 'Chờ sao kê'],
    sent: ['is-wait', 'Đã chuyển'],
    bank: ['is-ok', 'Ngân hàng xác nhận'],
    manual: ['is-wait', 'Bạn đã đánh dấu'],
    needdest: ['is-wait', 'Chờ khách chọn tài khoản'],
  };

  function stepsHtml(c) {
    const st = c.st;
    const s1 = isOwed(st)
      ? ['is-now', st === 'overdue' ? `${c.late} · hạn ${c.due}` : `hạn ${c.due}`]
      : st === 'needdest' ? ['', 'khi khách chọn xong tài khoản'] : ['is-done', 'xong'];
    const s2 = st === 'watching' ? ['is-now', 'đang chờ ngân hàng báo']
      : st === 'sent' || st === 'bank' ? ['is-done', c.sentAt || NOW_SENT]
        : st === 'manual' ? ['is-done', `bạn đánh dấu · ${c.manualRef}`] : ['', ''];
    const s3 = st === 'sent' ? ['is-now', 'đang khớp']
      : st === 'bank' ? ['is-done', `${c.bankAt || NOW_SENT} · tự động`]
        : st === 'manual' ? ['is-skip', 'ngân hàng chưa kết nối'] : ['', 'tự động, không cần ảnh'];
    const li = ([cls, sub], label) => `<li class="${cls}"><i aria-hidden="true">${cls === 'is-done' ? icon('check', 12) : ''}</i><b>${label}</b><span>${sub}</span></li>`;
    return `<ol class="rf-steps" aria-label="Tiến độ khoản hoàn">${li(s1, 'Chờ bạn chuyển')}${li(s2, 'Đã chuyển')}${li(s3, 'Ngân hàng xác nhận')}</ol>`;
  }

  function claimHtml(k) {
    const c = claims[k];
    const [bcls, btxt] = BADGE[c.st];
    const badge = c.st === 'overdue' ? `Quá hạn · ${c.late.replace('quá ', '')}` : btxt;
    const dest = c.dest
      ? `<div class="rf-dest"><span class="rf-dest-ic">${icon('bank', 16)}</span><span class="rf-dest-b"><b>${c.dest.short} · ${c.dest.name}</b><small>Tài khoản khách đã trả tiền, lấy từ sao kê ngân hàng. Không ai gõ tay.</small></span></div>`
      : `<div class="rf-dest is-missing"><span class="rf-dest-ic">${icon('bank', 16)}</span><span class="rf-dest-b"><b>Ngân hàng của khách không chia sẻ tài khoản trả tiền</b><small>Khách chọn một tài khoản đã lưu, đứng tên chính họ. Bạn chuyển được ngay sau đó.</small></span></div>`;
    const kv = c.dest && (isOwed(c.st) || c.st === 'watching')
      ? `<dl class="rf-kv"><div><dt>Số tiền</dt><dd>${vnd(c.amount)}</dd></div><div><dt>Nội dung</dt><dd>${c.ref}</dd></div></dl>` : '';
    let act = '';
    if (isOwed(c.st)) {
      act = `<div class="st-actions"><button type="button" class="st-btn st-btn-primary" data-rf-copy="${k}" data-copy-text="${copyText(c)}">${icon('copy', 16)}Sao chép số TK, số tiền, nội dung</button>`
        + `<button type="button" class="st-btn" data-rf-manual-open="${k}">Đánh dấu bằng mã tham chiếu</button></div>`
        + `<p class="rf-line">Ngân hàng của bạn đã kết nối banbe. Chuyển xong trong app ngân hàng là khoản này tự đánh dấu.</p>`
        + `<div class="rf-manual" data-rf-manual="${k}" hidden><label class="st-field"><span>Mã tham chiếu trong app ngân hàng</span><input class="st-input" type="text" data-rf-manual-ref="${k}" placeholder="Ví dụ FT26332 11447" autocomplete="off" inputmode="text"></label>`
        + `<p class="rf-line">Chỉ dùng khi ngân hàng chưa kết nối. Không cần ảnh: mã tham chiếu đối chiếu được với ngân hàng, ảnh thì không.</p>`
        + `<div class="st-actions"><button type="button" class="st-btn st-btn-primary" data-rf-manual-save="${k}" disabled>Đánh dấu đã chuyển</button><button type="button" class="st-btn" data-rf-manual-close="${k}">Thôi</button></div></div>`;
    } else if (c.st === 'watching' || c.st === 'sent') {
      act = `<p class="rf-live"><span class="rf-pulse" aria-hidden="true"></span>${c.st === 'watching' ? 'Đang theo dõi sao kê. Khi tiền rời tài khoản của bạn, khoản này tự chuyển sang Đã chuyển.' : 'Ngân hàng báo tiền đã ra. Đang khớp số tiền, tài khoản và nội dung.'}</p>`
        + `<div class="st-actions"><button type="button" class="st-btn" data-rf-copy="${k}" data-copy-text="${copyText(c)}">${icon('copy', 16)}Sao chép lại</button></div>`;
    } else if (c.st === 'bank') {
      act = `<p class="rf-line is-ok">${icon('check', 16)}<span>Khớp số tiền, tài khoản và nội dung ${c.ref}. Khách bấm đã nhận, hoặc tự đóng ngày ${c.closes || '5.12'}.</span></p>`;
    } else if (c.st === 'manual') {
      act = `<p class="rf-line is-wait">${icon('clock', 16)}<span>Bạn đánh dấu đã chuyển, mã ${c.manualRef}. Khách có 7 ngày để báo chưa nhận, sau đó tự đóng.</span></p>`;
    } else if (c.st === 'needdest') {
      act = `<div class="st-actions"><button type="button" class="st-btn" data-rf-nudge="${k}">Nhắc ${c.who} chọn tài khoản</button></div>`;
    }
    return `<li class="rf is-${c.st}" data-claim="${k}">`
      + `<div class="rf-top"><span class="rf-who"><b>${c.who}</b><small>${c.tickets} vé · ${c.why}</small></span><span class="rf-amt"><b>${vnd(c.amount)}</b><span class="st-badge ${bcls}">${badge}</span></span></div>`
      + stepsHtml(c) + dest + kv + act + '</li>';
  }

  function paintMoney() {
    const box = $('[data-money]');
    if (!box) return;
    const keys = ['A', 'B', 'C'];
    const group = (fn) => keys.filter((k) => fn(claims[k].st));
    const sum = (ks) => ks.reduce((t, k) => t + claims[k].amount, 0);
    const names = (ks) => (ks.length ? ks.map((k) => claims[k].who).join(', ') : '0 khoản');
    const g = {
      you: group((st) => isOwed(st) || st === 'watching'),
      guest: group((st) => st === 'needdest'),
      sent: group((st) => st === 'sent' || st === 'manual'),
      bank: group((st) => st === 'bank'),
    };
    const row = (label, v, em, cls = '') => `<div class="${cls}"><dt>${label}</dt><dd>${v} <em>${em}</em></dd></div>`;
    box.innerHTML = row('Đã nhận', '1.900.000₫', '5 vé × 380.000₫')
      + row('Phải hoàn', '1.900.000₫', '100% · bạn huỷ')
      + row('Chờ bạn chuyển', vnd(sum(g.you)), names(g.you), g.you.length ? 'is-alert' : '')
      + row('Chờ khách nhập tài khoản', vnd(sum(g.guest)), names(g.guest))
      + row('Đã chuyển, chờ ngân hàng', vnd(sum(g.sent)), names(g.sent))
      + row('Ngân hàng đã xác nhận', vnd(sum(g.bank)), names(g.bank), g.bank.length ? 'is-ok' : '');
    const bar = $('[data-money-bar]');
    if (bar) bar.innerHTML = [['bank', g.bank], ['sent', g.sent], ['guest', g.guest], ['you', g.you]]
      .map(([cls, ks]) => (ks.length ? `<i class="is-${cls}" style="flex:${sum(ks)}"></i>` : '')).join('');
    const done = $('[data-money-done]');
    if (done) done.textContent = `${g.bank.length + g.sent.length}/3 đã chuyển`;

    const waits = $('[data-waits]');
    if (waits) {
      const w = (a, b, chipCls, chip) => `<div class="st-wait-row"><span class="st-who">${a}</span><span class="st-arrow">${icon('forward', 16)}</span><span class="st-who">${b}</span></div><p class="st-wait-chip ${chipCls}">${chip}</p>`;
      const line = (k) => {
        const c = claims[k];
        if (isOwed(c.st)) return w(c.who, 'Bạn', 'is-alert', `Chờ bạn chuyển · ${vnd(c.amount)}`);
        if (c.st === 'watching' || c.st === 'sent') return w('Bạn', 'Ngân hàng', 'is-wait', `Chờ sao kê · ${vnd(c.amount)}`);
        if (c.st === 'needdest') return w('Bạn', c.who, 'is-wait', `Chờ khách chọn tài khoản · ${vnd(c.amount)}`);
        if (c.st === 'manual') return w('Bạn', c.who, 'is-wait', 'Đã đánh dấu · chờ khách bấm đã nhận');
        return w('Bạn', c.who, 'is-ok', 'Ngân hàng đã xác nhận · chờ khách bấm đã nhận');
      };
      waits.innerHTML = keys.map(line).join('');
    }
    const tl = $('[data-tl-a]');
    if (tl) {
      const a = claims.A;
      const [cls, t, sub] = a.st === 'bank' ? ['is-done', 'Khách A: ngân hàng xác nhận', `${a.bankAt} · tự động`]
        : a.st === 'manual' ? ['is-done', 'Khách A: bạn đánh dấu đã chuyển', `mã ${a.manualRef}`]
          : a.st === 'watching' || a.st === 'sent' ? ['is-now', 'Khách A: chờ sao kê', 'tự đánh dấu khi tiền ra']
            : ['is-now', 'Khách A: chờ bạn chuyển', `hạn ${a.due}`];
      tl.className = cls;
      tl.innerHTML = `<b>${t}</b><span>${sub}</span>`;
    }
  }

  function paintOverdue() {
    const e = claims.E;
    const open = !isOwed(e.st) && e.st !== 'watching' && e.st !== 'sent';
    const li = $('[data-od-publish]');
    if (li) {
      li.className = open ? 'is-ok' : 'is-lock';
      const ic = $('.od-ic', li);
      if (ic) ic.innerHTML = icon(open ? 'check' : 'lock', 16);
      const s = $('[data-od-publish-s]', li);
      if (s) s.textContent = open ? `Đã mở lại lúc ${(e.bankAt || NOW_SENT).split(' · ')[1] || '12:04'}` : 'Khoá cho tới khi khoản này được chuyển';
    }
    const k = $('[data-od-kicker]');
    if (k) {
      k.textContent = open ? (e.st === 'manual' ? 'Bạn đã đánh dấu đã chuyển' : 'Đã chuyển · ngân hàng xác nhận') : 'Hoàn tiền quá hạn 3 ngày';
      k.classList.toggle('is-ok', open);
    }
    const title = $('#st-h9');
    if (title) title.textContent = open ? 'Đã chuyển 380.000đ. Bạn đăng sự kiện mới được rồi' : 'Chuyển 380.000đ cho Khách E để đăng sự kiện mới';
    const chip = $('[data-od-chip]');
    if (chip) { chip.className = `st-wait-chip ${open ? 'is-ok' : 'is-alert'}`; chip.textContent = open ? 'Đã chuyển · chờ khách bấm đã nhận' : 'Quá hạn 3 ngày · 380.000₫'; }
    const tl = $('[data-od-tl]');
    if (tl) { tl.className = open ? 'is-done' : 'is-now'; tl.innerHTML = open ? `<b>Bạn chuyển</b><span>${e.st === 'manual' ? `mã ${e.manualRef}` : `${e.bankAt} · ngân hàng xác nhận`}</span>` : '<b>Bạn chuyển</b><span>ngân hàng tự xác nhận</span>'; }
  }

  function paintClaims() {
    $$('[data-claims]').forEach((ul) => { ul.innerHTML = ul.dataset.claims.split(',').map(claimHtml).join(''); });
    paintMoney();
    paintOverdue();
    paintPayCta();
  }

  /* Nút chính của màn tiền: dính ở đáy, trên dock. Chỉ hiện khi khoản còn chờ bạn chuyển. */
  function paintPayCta() {
    $$('[data-pay-cta]').forEach((box) => {
      const k = box.dataset.payCta;
      const c = claims[k];
      const owed = c && c.dest && isOwed(c.st);
      box.hidden = !owed;
      box.innerHTML = owed
        ? `<button type="button" class="st-btn st-btn-primary st-btn-block" data-rf-copy="${k}" data-copy-text="${copyText(c)}">${icon('copy', 16)}Chuyển ${vnd(c.amount)} cho ${c.who}</button><p class="st-sticky-s">Bấm để chép số tài khoản, số tiền và nội dung.</p>`
        : '';
    });
  }

  function startWatch(k) {
    clearTimeout(watchTimers[k]);
    saveClaim(k, { st: 'watching' });
    paintClaims();
    watchTimers[k] = setTimeout(() => {
      saveClaim(k, { st: 'sent', sentAt: NOW_SENT });
      paintClaims();
      watchTimers[k] = setTimeout(() => {
        saveClaim(k, { st: 'bank', bankAt: NOW_SENT, closes: '5.12' });
        paintClaims();
        toast(k === 'E' ? 'Ngân hàng xác nhận 380.000₫ · đã mở lại việc đăng sự kiện mới' : `Ngân hàng xác nhận ${vnd(claims[k].amount)} cho ${claims[k].who}`);
      }, 1400);
    }, 2600);
  }

  /* ── #b8 · có phải khoản này không ── */
  const GV = {
    wait: ['Thanh toán', 'Đã nhờ Nhà Chung kiểm tra', 'Nhà Chung có 1 giờ để xem trong app ngân hàng. Chỗ của bạn vẫn được giữ.'],
    yes: ['Vé của bạn', 'Đã thanh toán. 2 vé đã mở', 'Nhà Chung xác nhận khoản 760.000₫ lúc 12:01. Mã QR của 2 vé nằm trong Lịch của bạn.'],
    no: ['Thanh toán', 'Nhà Chung chưa thấy khoản của bạn', 'Xem trong app ngân hàng tiền đã đi chưa. Chỗ vẫn được giữ đến 12:58. Hết giờ mà chưa khớp, banbe mở cuộc trò chuyện với Nhà Chung.'],
  };
  function paintMatch() {
    const st = store.get('match', 'wait');
    const card = $('[data-mx]');
    if (!card) return;
    card.dataset.state = st;
    const badge = $('[data-mx-badge]');
    if (badge) {
      badge.className = `st-badge ${st === 'yes' ? 'is-ok' : 'is-wait'}`;
      badge.textContent = st === 'yes' ? 'Đã khớp với Khách D' : st === 'no' ? 'Không phải của Khách D' : 'Chưa khớp';
    }
    const actions = $('[data-mx-actions]');
    if (actions) actions.hidden = st !== 'wait';
    const res = $('[data-mx-result]');
    if (res) {
      res.hidden = st === 'wait';
      res.className = `mx-result is-${st}`;
      res.innerHTML = st === 'yes'
        ? `<p>${icon('check', 16)}<span><b>Đã khớp lúc 12:01.</b> Đơn của Khách D chuyển sang Đã thanh toán, 2 vé đã mở.</span></p>`
        : st === 'no'
          ? `<p>${icon('clock', 16)}<span><b>Tiếp tục chờ.</b> Khoản 760.000₫ ở lại sao kê, chưa thuộc về ai. Đơn của Khách D chờ tới 12:58, banbe vẫn tự dò.</span></p><div class="st-actions"><button type="button" class="st-btn" data-mx-yes>Đổi ý, khớp khoản này</button></div>`
          : '';
    }
    const need = $('[data-mx-need]');
    if (need) { need.classList.toggle('is-alert', st === 'wait'); $('dd', need).innerHTML = st === 'wait' ? '1 <small>khoản</small>' : '0 <small>khoản</small>'; }
    const hold = $('[data-mx-hold]');
    if (hold) hold.textContent = st === 'yes' ? 'đã thành vé' : '12:58';
    const chip = $('[data-mx-chip]');
    if (chip) {
      chip.className = `st-wait-chip ${st === 'yes' ? 'is-ok' : st === 'no' ? 'is-wait' : 'is-alert'}`;
      chip.textContent = st === 'yes' ? 'Xong · Khách D đã có vé' : st === 'no' ? 'Tiếp tục chờ · còn 58 phút' : 'Chờ bạn xem · còn 58 phút';
    }
    const who = $('[data-mx-waitwho]');
    if (who) who.textContent = st === 'no' ? 'tiền về' : 'Bạn';
    const tl = $('[data-mx-tl]');
    if (tl) { tl.className = st === 'wait' ? 'is-now' : 'is-done'; tl.innerHTML = st === 'yes' ? '<b>Bạn xác nhận</b><span>12:01 · một chạm</span>' : st === 'no' ? '<b>Bạn bấm Không phải</b><span>12:01 · tiếp tục chờ</span>' : '<b>Bạn xác nhận</b><span>một chạm</span>'; }
    const gv = $('[data-gv]');
    if (gv) {
      const [k, t, b] = GV[st];
      gv.className = `gv-screen is-${st}`;
      gv.innerHTML = `<p class="gv-k">${k}</p><p class="gv-t">${t}</p><p class="gv-b">${b}</p>`;
    }
  }

  /* ── hành động ── */
  /* ⋯ menu: lists the current state's [data-menu-item] actions (e.g. Xoá bản nháp),
     which stay out of the action row; picking one triggers the original button. */
  let menuPop = null;
  function closeMenu() {
    if (!menuPop || menuPop.hidden) return;
    menuPop.hidden = true;
    $$('[data-sh-menu]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }
  function openMenu(btn) {
    const items = $$(`.st[data-step="${step}"] [data-menu-item]`);
    if (!menuPop) {
      menuPop = document.createElement('div');
      menuPop.className = 'sh-menu-pop';
      menuPop.setAttribute('role', 'menu');
      menuPop.hidden = true;
      menuPop.addEventListener('click', (ev) => {
        const item = ev.target.closest('[data-menu-pick]');
        if (!item) return;
        ev.stopPropagation();
        const target = items.length ? $$(`.st[data-step="${step}"] [data-menu-item]`)[Number(item.dataset.menuPick)] : null;
        closeMenu();
        if (target) target.click();
      });
    }
    const host = btn.offsetParent || btn.parentElement;
    host.appendChild(menuPop);
    menuPop.innerHTML = items.length
      ? items.map((el, i) => `<button type="button" role="menuitem" data-menu-pick="${i}" class="${el.classList.contains('st-btn-danger') ? 'is-danger' : ''}">${el.textContent.trim()}</button>`).join('')
      : '<p class="is-empty">Không có thao tác nào khác ở trạng thái này.</p>';
    menuPop.style.top = `${btn.offsetTop + btn.offsetHeight + 6}px`;
    menuPop.style.right = `${Math.max(8, host.clientWidth - (btn.offsetLeft + btn.offsetWidth))}px`;
    menuPop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    menuPop.querySelector('button')?.focus({ preventScroll: true });
  }
  /* Ngày 6: Escape closes the open confirmation, not only the ⋯ menu. Focus
     goes back to the button that opened it, so the keyboard user is not
     dropped at the top of the document. */
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    const box = $('.st-confirm:not([hidden]):not([hidden=""])');
    if (box) {
      ev.preventDefault();
      box.hidden = true;
      const opener = box.dataset.confirm ? $(`[data-confirm-open="${box.dataset.confirm}"]`) : null;
      const back = opener && opener.offsetParent ? opener : $('[data-sh-menu]');
      back?.focus({ preventScroll: true });
      return;
    }
    closeMenu();
  });

  function onClick(event) {
    const menuBtn = event.target.closest('[data-sh-menu]');
    if (menuBtn) {
      if (menuPop && !menuPop.hidden) closeMenu(); else openMenu(menuBtn);
      return;
    }
    if (menuPop && !menuPop.hidden && !event.target.closest('.sh-menu-pop')) closeMenu();

    const go = event.target.closest('[data-go]');
    if (go) { render(Number(go.dataset.go)); return; }

    const t = event.target.closest('[data-toast]');
    if (t) { toast(t.dataset.toast); return; }

    const panel = event.target.closest('[data-sh-panel]');
    if (panel && sh) {
      const closed = sh.dataset.panel === 'closed';
      sh.dataset.panel = closed ? 'open' : 'closed';
      panel.setAttribute('aria-pressed', String(!closed));
      panel.setAttribute('aria-label', closed ? 'Gập bảng bên cạnh' : 'Mở bảng bên cạnh');
      return;
    }

    const open = event.target.closest('[data-confirm-open]');
    if (open) {
      const box = $(`[data-confirm="${open.dataset.confirmOpen}"]`);
      if (box) {
        box.hidden = false;
        const first = $('input, textarea, button', box);
        if (first) first.focus({ preventScroll: true });
      }
      return;
    }
    const close = event.target.closest('[data-confirm-close]');
    if (close) {
      const box = close.closest('.st-confirm');
      if (box) {
        box.hidden = true;
        const opener = box.dataset.confirm ? $(`[data-confirm-open="${box.dataset.confirm}"]`) : null;
        const back = opener && opener.offsetParent ? opener : $('[data-sh-menu]');
        back?.focus({ preventScroll: true });
      }
      return;
    }

    if (event.target.closest('[data-send]')) {
      store.set('status', 'review');
      toast('Đã gửi banbe duyệt.');
      render(2);
      return;
    }
    const remind = event.target.closest('[data-remind]');
    if (remind) {
      const n = store.get('remind', 1) + 1;
      store.set('remind', n);
      paintRemind();
      toast(`Đã nhắc banbe lần ${n}.`);
      return;
    }
    const copy = event.target.closest('[data-rf-copy]');
    if (copy) {
      const k = copy.dataset.rfCopy;
      const text = copy.dataset.copyText;
      const c = claims[k];
      const done = () => toast(`Đã sao chép ${c.dest.short}, ${vnd(c.amount)}, ${c.ref}. Dán vào app ngân hàng.`);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
        else done();
      } catch { done(); }
      if (claims[k].st !== 'watching' && claims[k].st !== 'sent') startWatch(k);
      return;
    }
    const mOpen = event.target.closest('[data-rf-manual-open]');
    if (mOpen) {
      const box = $(`[data-rf-manual="${mOpen.dataset.rfManualOpen}"]`);
      if (box) { box.hidden = false; const i = $('input', box); if (i) i.focus({ preventScroll: true }); }
      return;
    }
    const mClose = event.target.closest('[data-rf-manual-close]');
    if (mClose) { const box = $(`[data-rf-manual="${mClose.dataset.rfManualClose}"]`); if (box) box.hidden = true; return; }
    const mSave = event.target.closest('[data-rf-manual-save]');
    if (mSave) {
      const k = mSave.dataset.rfManualSave;
      const ref = ($(`[data-rf-manual-ref="${k}"]`) || {}).value || '';
      saveClaim(k, { st: 'manual', manualRef: ref.trim().toUpperCase() });
      paintClaims();
      toast(k === 'E' ? 'Đã đánh dấu đã chuyển · đã mở lại việc đăng sự kiện mới' : `Đã đánh dấu đã chuyển cho ${claims[k].who}`);
      return;
    }
    const nudge = event.target.closest('[data-rf-nudge]');
    if (nudge) {
      nudge.disabled = true;
      nudge.textContent = `Đã nhắc ${claims[nudge.dataset.rfNudge].who}`;
      toast(`Đã nhắc ${claims[nudge.dataset.rfNudge].who} chọn tài khoản nhận.`);
      return;
    }
    if (event.target.closest('[data-mx-yes]')) { store.set('match', 'yes'); paintMatch(); toast('Đã khớp 760.000₫ với đơn của Khách D.'); return; }
    if (event.target.closest('[data-mx-no]')) { store.set('match', 'no'); paintMatch(); toast('Đã để lại khoản này. Đơn của Khách D tiếp tục chờ.'); return; }
    if (event.target.closest('[data-withdraw]')) {
      const wbox = event.target.closest('[data-withdraw]').closest('.st-confirm');
      if (wbox) wbox.hidden = true;
      const why = ($('[data-withdraw-reason]') || {}).value || '';
      store.set('withdrawReason', why.trim());
      toast('Đã rút khỏi hàng duyệt · sự kiện về bản nháp.');
      render(1);
      return;
    }
    if (event.target.closest('[data-cancel-event]')) {
      const cbox = event.target.closest('[data-cancel-event]').closest('.st-confirm');
      if (cbox) cbox.hidden = true;
      toast('Sự kiện đã chuyển sang đã huỷ.');
      render(4);
      return;
    }
    if (event.target.closest('[data-fix]')) {
      const row = $('.st[data-step="3"] .st-card-alert');
      if (row) { row.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      toast('Ô cần sửa: ảnh 2/3. Thêm ảnh thứ 3 rồi gửi lại.');
      return;
    }
    if (event.target.closest('[data-resubmit]')) {
      store.set('resubmitted', true);
      toast('Đã gửi lại · chờ banbe duyệt.');
      render(2);
      return;
    }
    const restore = event.target.closest('[data-restore]');
    if (restore) {
      const row = restore.closest('.st-adminrow');
      if (row) {
        /* Admin khôi phục: đưa sự kiện về live, hiện lại với khách — phải qua khối xác nhận. */
        const badge = $('.st-badge', row);
        if (badge && !badge.dataset.was) {
          badge.dataset.was = `${badge.className}|${badge.textContent}`;
          badge.className = 'st-badge is-ok';
          badge.textContent = 'Đang mở · live';
        }
        restore.disabled = true;
        const box = restore.closest('.st-confirm');
        if (box) box.hidden = true;
        toast('Đã khôi phục sự kiện.');
        return;
      }
      $$('[data-restore-state]').forEach((el) => { el.hidden = false; });
      toast('Đã ghi yêu cầu xem lại.');
      return;
    }
    if (event.target.closest('[data-del-draft]')) {
      const dbox = event.target.closest('[data-del-draft]').closest('.st-confirm');
      if (dbox) dbox.hidden = true;
      toast('Bản nháp chưa từng có đặt chỗ nên xoá không phát sinh hoàn tiền.');
      return;
    }
    if (event.target.closest('[data-purge]')) {
      toast('Không xoá được vì sự kiện đã có đặt chỗ.');
      const box = $('[data-confirm="purge"]');
      if (box) box.hidden = true;
      return;
    }

    const role = event.target.closest('.st-role');
    if (role) {
      /* A comparison chip is a real role switch: band, tab card, facts and URL
         must follow the role whose permission list is shown. */
      const next = role.dataset.role === 'lane_lead' ? 'lane' : role.dataset.role;
      if (window.bbRoles && ['host', 'manager', 'finance', 'lane', 'helper'].includes(next)) {
        window.bbRoles.set(next);
      } else {
        paintRole(role.dataset.role);
      }
      return;
    }
  }

  function onInput(event) {
    const m = event.target.closest('[data-rf-manual-ref]');
    if (m) {
      const btn = $(`[data-rf-manual-save="${m.dataset.rfManualRef}"]`);
      if (btn) btn.disabled = m.value.replace(/\s/g, '').length < 6;
      return;
    }
    const w = event.target.closest('[data-withdraw-reason]');
    if (w) {
      const btn = $('[data-withdraw]');
      if (btn) btn.disabled = w.value.trim().length < 3;
      return;
    }
    const c = event.target.closest('[data-cancel-word]');
    if (c) {
      const btn = $('[data-cancel-event]');
      const ok = ['HUỶ', 'HUY', 'HỦY'].includes(c.value.trim().toUpperCase());
      if (btn) btn.disabled = !ok;
      return;
    }
    const ack = event.target.closest('[data-purge-ack]');
    if (ack) {
      const btn = $('[data-purge]');
      if (btn) btn.disabled = !ack.checked;
    }
  }

  function fromHash() {
    const m = /^#b(\d+)$/.exec(location.hash || '');
    return m ? Number(m[1]) : null;
  }

  /* Lời nhắc banbe: đã nhắc 1 lần sẵn; mỗi lần bấm cộng thêm, đọc lại sau khi tải lại. */
  function paintRemind() {
    const n = store.get('remind', 1);
    const btn = $('[data-remind]');
    if (btn) {
      btn.disabled = n > 1;
      btn.textContent = n > 1 ? `Đã nhắc lại (đã nhắc ${n} lần)` : 'Nhắc lại (đã nhắc 1 lần)';
    }
    const line = $('[data-remind-line]');
    if (line) line.textContent = `đã nhắc ${n} lần · 28.11`;
  }

  function reset() {
    store.clear();
    Object.values(watchTimers).forEach(clearTimeout);
    loadClaims();
    paintClaims();
    paintMatch();
    paintRemind();
    $$('.st-confirm').forEach((b) => { b.hidden = true; });
    $$('[data-restore-state]').forEach((el) => { el.hidden = true; });
    $$('.st-adminrow .st-badge[data-was]').forEach((b) => {
      const [cls, txt] = b.dataset.was.split('|');
      b.className = cls;
      b.textContent = txt;
      delete b.dataset.was;
    });
    $$('.st-adminrow [data-restore]').forEach((b) => { b.disabled = false; });
    $$('[data-withdraw-reason], [data-cancel-word]').forEach((i) => { i.value = ''; });
    $$('[data-withdraw], [data-cancel-event], [data-purge]').forEach((b) => { b.disabled = true; });
    const ack = $('[data-purge-ack]');
    if (ack) ack.checked = false;
    paintRole('host');
    render(1);
    if (location.hash && location.hash !== '#b1') { try { history.replaceState(null, '', '#b1'); } catch { /* ignore */ } }
  }

  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  window.addEventListener('hashchange', () => { const n = fromHash(); if (n && n !== step) render(n); });

  paintIcons();
  paintMatrix();
  paintRole('host');
  paintRemind();
  loadClaims();
  paintClaims();
  paintMatch();
  /* Trang khôi phục từ bfcache: không giữ hộp xác nhận nào đang mở. */
  window.addEventListener('pageshow', () => { $$('.st-confirm').forEach((b) => { b.hidden = true; }); });

  const params = new URLSearchParams(location.search);
  const embedStep = params.get('embed') === '1' ? Number(params.get('step') || 0) : 0;
  render(embedStep || fromHash() || 1);

  window.bbScreen = { steps: STEPS, render, reset };
  window.bbMoney = money; // checker dùng để đối chiếu số hiển thị với minor units
  document.documentElement.dataset.stageReady = '1';
})();
