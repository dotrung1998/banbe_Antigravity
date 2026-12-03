/* Ngày 3/8 · cụm host · bảy trạng thái xấu trên cùng một vỏ.
   Hợp đồng stage: window.bbScreen = { steps, render, reset }.
   Không gọi mạng, không sửa app thật: mọi con số đọc từ mô hình của code (events.status,
   refund_claims, projectRoleMatrix) và từ bản ghi thật `bunchay` / `saxsang-0`. */

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const STEPS = 7;
  const PREFIX = 'bb:host:';

  const META = {
    1: { kicker: 'Nháp · chưa gửi', title: 'Nháp', chip: 'Nháp', cls: 'is-draft', live: 'Nháp: chỉ chủ sự kiện, chưa gửi Banbe' },
    2: { kicker: 'Chờ duyệt · Banbe đang xem', title: 'Chờ duyệt', chip: 'Chờ duyệt', cls: 'is-review', live: 'Chờ duyệt: Banbe là bên có hành động tiếp theo' },
    3: { kicker: 'Bị trả lại · cần sửa', title: 'Bị trả lại', chip: 'Trả lại', cls: 'is-reject', live: 'Bị trả lại: Banbe trả lại, chờ chủ sự kiện sửa' },
    4: { kicker: 'Đã huỷ · hoàn tiền', title: 'Huỷ & hoàn tiền', chip: 'Đã huỷ', cls: 'is-alert', live: 'Đã huỷ: ba khoản hoàn, một khoản quá hạn' },
    5: { kicker: 'Đã gỡ · Banbe quyết', title: 'Đã gỡ', chip: 'Đã gỡ', cls: 'is-removed', live: 'Đã gỡ: chủ sự kiện chờ Banbe xem lại' },
    6: { kicker: 'Hub · Đội & quyền', title: 'Đội & quyền', chip: 'Đội', cls: 'is-wait', live: 'Đội và quyền: bốn vai, mười chín việc' },
    7: { kicker: 'Chưa có gì · ngày đầu', title: 'Trống', chip: 'Trống', cls: 'is-draft', live: 'Trống: không việc, không đơn, không khoản hoàn' },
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
  const CELL = { yes: '●', no: '○', lane: '◐', grant: '◇', propose: '△' };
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

    const kick = $('[data-sh-kicker]');
    if (kick) kick.textContent = meta.kicker;
    const title = $('[data-sh-title]');
    if (title) title.textContent = meta.title;
    const chip = $('[data-sh-chip]');
    if (chip) { chip.textContent = meta.chip; chip.className = `sh-draft ${meta.cls}`; }
    if (live) live.textContent = `Bước ${num}/${STEPS} · ${meta.live}`;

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
      .map((c, i) => `<td><span class="st-cell ${c === 'yes' ? 'is-yes' : c === 'no' ? 'is-no' : 'is-' + c}" aria-label="${ROLE_NAME[COLS[i]]}: ${CELL_TEXT[c]}">${CELL[c]}</span></td>`)
      .join('')}</tr>`).join('');
  }

  function paintRole(role) {
    $$('.st-role').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === role)));
    const line = $('[data-role-line]');
    if (line) line.innerHTML = `Đang xem: <b>${ROLE_NAME[role]}</b> — ${ROLE_LINE[role]}`;
    const list = $('[data-rolelist]');
    if (!list) return;
    const idx = COLS.indexOf(role);
    list.innerHTML = MATRIX.map(([label, cells]) => {
      const c = cells[idx];
      return `<li class="is-${c}"><span class="st-cell" aria-hidden="true">${CELL[c]}</span>${label}<span>${CELL_TEXT[c]}</span></li>`;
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
    if (wait) wait.innerHTML = 'Đang chờ <b>khách A</b> xác nhận. Không xác nhận thì tự đóng sau 7 ngày (127).';
    btn.disabled = true;
    btn.textContent = 'Đã đánh dấu · chờ khách';

    const ledger = $('.st[data-step="4"] .st-facts');
    if (ledger) {
      const over = $('div.is-alert', ledger);
      if (over) {
        over.classList.remove('is-alert');
        const dd = $('dd', over);
        if (dd) dd.innerHTML = '0₫ <em>0 khoản quá hạn</em>';
      }
    }
    store.set('refundA', 'sent');
    toast('Đã đánh dấu đã chuyển 760.000₫ · chờ Khách A xác nhận');
  }

  /* ── hành động ── */
  function onClick(event) {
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
      toast('Đã gửi Banbe duyệt · trạng thái chuyển sang review');
      render(2);
      return;
    }
    const remind = event.target.closest('[data-remind]');
    if (remind) {
      const n = store.get('remind', 0) + 1;
      store.set('remind', n);
      remind.textContent = `Đã nhắc · lần ${n}`;
      remind.disabled = true;
      toast(`Đã nhắc Banbe · admin_remind_count = ${n}`);
      return;
    }
    if (event.target.closest('[data-withdraw]')) {
      const wbox = event.target.closest('[data-withdraw]').closest('.st-confirm');
      if (wbox) wbox.hidden = true;
      const why = ($('[data-withdraw-reason]') || {}).value || '';
      store.set('withdrawReason', why.trim());
      toast('Đã rút khỏi hàng duyệt · về draft, hết chờ Banbe');
      render(1);
      return;
    }
    if (event.target.closest('[data-cancel-event]')) {
      const cbox = event.target.closest('[data-cancel-event]').closest('.st-confirm');
      if (cbox) cbox.hidden = true;
      toast('Prototype: sự kiện chuyển sang đã huỷ, không gọi server');
      render(4);
      return;
    }
    if (event.target.closest('[data-fix]')) {
      const row = $('.st[data-step="3"] .st-card-alert');
      if (row) { row.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      toast('Ô cần sửa: ảnh 2/3 — thêm ảnh thứ 3 rồi gửi lại');
      return;
    }
    if (event.target.closest('[data-resubmit]')) {
      store.set('resubmitted', true);
      toast('Đã gửi lại · resubmission_count = 2 · chờ Banbe');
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
        toast('Prototype: khôi phục về live, không gọi server');
        return;
      }
      $$('[data-restore-state]').forEach((el) => { el.hidden = false; });
      toast('Đã ghi yêu cầu xem lại · Banbe là bên quyết (đề xuất)');
      return;
    }
    if (event.target.closest('[data-del-draft]')) {
      const dbox = event.target.closest('[data-del-draft]').closest('.st-confirm');
      if (dbox) dbox.hidden = true;
      toast('Prototype: nháp chưa từng có đặt chỗ nên xoá không phát sinh hoàn tiền');
      return;
    }
    if (event.target.closest('[data-purge]')) {
      toast('Prototype: không xoá thật — luật purgeable kiểm ở server');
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

  function reset() {
    store.clear();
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

  paintMatrix();
  paintRole('host');

  const params = new URLSearchParams(location.search);
  const embedStep = params.get('embed') === '1' ? Number(params.get('step') || 0) : 0;
  render(embedStep || fromHash() || 1);

  window.bbScreen = { steps: STEPS, render, reset };
  document.documentElement.dataset.stageReady = '1';
})();
