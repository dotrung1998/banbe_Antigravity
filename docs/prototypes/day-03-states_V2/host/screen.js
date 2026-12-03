/* Ngày 3/8 · cụm host · bảy trạng thái xấu trên cùng một vỏ.
   Hợp đồng stage: window.bbScreen = { steps, render, reset }.
   Không gọi mạng, không sửa app thật: mọi con số đọc từ mô hình của code (events.status,
   refund_claims, projectRoleMatrix) và từ bản ghi thật `bunchay` / `saxsang-0`. */

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const STEPS = 7;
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
  };

  /* Bảng quyền: chép nguyên 19 hàng của src/lib/projectRoleMatrix.js (mỗi ô là một canProject()).
     yes · no · lane (chỉ hạng mục của mình) · grant (host cấp mới có) · propose (đề xuất, host duyệt). */
  const COLS = ['host', 'manager', 'finance', 'lane_lead', 'helper'];
  const ROLE_NAME = { host: 'Host', manager: 'Manager', finance: 'Finance & door', lane_lead: 'Lane lead', helper: 'Helper' };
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
  const ROLE_LINE = {
    host: 'người tạo sự kiện. Không phải một vai lưu trong DB; luôn có toàn quyền trong dự án.',
    manager: 'điều hành thay Host: việc, chủ đề, mời người. Không đổi vai, không đụng tiền, không huỷ sự kiện.',
    finance: 'tiền và cổng mặc định; vẫn cần Host cấp cho các việc khác.',
    lane_lead: 'chỉ hạng mục mình phụ trách; đề xuất chứ không tự chốt ngoài hạng mục.',
    helper: 'làm việc được giao, hỏi và bỏ phiếu; không tạo việc, không mời, không xoá bài.',
  };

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

  function render(n) {
    const num = Math.max(1, Math.min(STEPS, Number(n) || 1));
    step = num;
    sections.forEach((s) => { s.hidden = Number(s.dataset.step) !== num; });
    const meta = META[num];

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

    const scroll = $(`.st[data-step="${num}"] .st-scroll`);
    if (scroll) scroll.scrollTop = 0;
    const t = $(`.st[data-step="${num}"] .st-title`);
    if (t && document.activeElement !== t) { try { t.focus({ preventScroll: true }); } catch { /* older engines */ } }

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
    if (line) { const r = ROLE_LINE[role]; line.innerHTML = `Đang xem: <b>${ROLE_NAME[role]}</b>. ${r.charAt(0).toUpperCase()}${r.slice(1)}`; }
    const list = $('[data-rolelist]');
    if (!list) return;
    const idx = COLS.indexOf(role);
    list.innerHTML = MATRIX.map(([label, cells]) => {
      const c = cells[idx];
      return `<li class="is-${c}"><span class="st-cell" aria-hidden="true">${mark(c, 16)}</span>${label}<span>${CELL_TEXT[c]}</span></li>`;
    }).join('');
  }

  /* ── hồ sơ hoàn tiền: đánh dấu đã chuyển ── */
  function markRefundSent(btn) {
    const claim = btn.closest('.st-claim');
    if (!claim || claim.classList.contains('is-sent')) return;
    claim.classList.add('is-sent');
    claim.classList.remove('is-over');
    const badge = $('.st-badge', claim);
    if (badge) { badge.className = 'st-badge is-ok'; badge.textContent = 'Đã gửi · chờ xác nhận'; }
    const wait = $('.st-claim-wait', claim);
    if (wait) wait.innerHTML = 'Đang chờ <b>khách A</b> xác nhận. Không xác nhận thì tự đóng sau 7 ngày.';
    btn.disabled = true;
    btn.textContent = 'Đã đánh dấu · chờ khách';

    const ledger = $('.st[data-step="4"] .st-facts');
    if (ledger) {
      const over = $('div.is-alert', ledger);
      if (over) {
        over.classList.remove('is-alert');
        const dd = $('dd', over);
        if (dd) dd.innerHTML = '0₫ <em>0 khoản chờ bạn</em>';
      }
    }
    store.set('refundA', 'sent');
    toast('Đã đánh dấu đã chuyển 760.000₫ · chờ Khách A xác nhận');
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
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeMenu(); });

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
      if (box) box.hidden = true;
      return;
    }

    if (event.target.closest('[data-send]')) {
      store.set('status', 'review');
      toast('Đã gửi Banbe duyệt.');
      render(2);
      return;
    }
    const remind = event.target.closest('[data-remind]');
    if (remind) {
      const n = store.get('remind', 1) + 1;
      store.set('remind', n);
      paintRemind();
      toast(`Đã nhắc Banbe lần ${n}.`);
      return;
    }
    const copy = event.target.closest('[data-copy]');
    if (copy) {
      const text = copy.dataset.copy;
      const done = () => toast(`Đã sao chép: ${text}`);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
        else done();
      } catch { done(); }
      return;
    }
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
      toast('Đã gửi lại · chờ Banbe duyệt.');
      render(2);
      return;
    }
    const refund = event.target.closest('[data-refund-sent]');
    if (refund) { markRefundSent(refund); return; }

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
    if (role) { paintRole(role.dataset.role); return; }
  }

  function onInput(event) {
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

  /* Lời nhắc Banbe: đã nhắc 1 lần sẵn; mỗi lần bấm cộng thêm, đọc lại sau khi tải lại. */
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

  const claimA = $('.st-claim.is-over');
  const claimAHtml = claimA ? claimA.innerHTML : '';

  function reset() {
    store.clear();
    if (claimA) { claimA.innerHTML = claimAHtml; claimA.classList.add('is-over'); }
    paintRemind();
    $$('.st-confirm').forEach((b) => { b.hidden = true; });
    $$('.st-claim').forEach((c) => c.classList.remove('is-sent'));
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
  /* Trang khôi phục từ bfcache: không giữ hộp xác nhận nào đang mở. */
  window.addEventListener('pageshow', () => { $$('.st-confirm').forEach((b) => { b.hidden = true; }); });

  const params = new URLSearchParams(location.search);
  const embedStep = params.get('embed') === '1' ? Number(params.get('step') || 0) : 0;
  render(embedStep || fromHash() || 1);

  window.bbScreen = { steps: STEPS, render, reset };
  document.documentElement.dataset.stageReady = '1';
})();
