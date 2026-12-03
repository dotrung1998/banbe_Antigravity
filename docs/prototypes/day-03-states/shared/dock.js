/* Shared dock controller · Ngày 2
   Mount one [data-bb-dock] layer per cluster. The layer is a sibling of the
   cluster screen, so re-rendering the screen never removes the dock.

   API:
     BBDock.mount(el)            mount one root (idempotent)
     BBDock.setActive(slot)      'home' | 'schedule' | 'inbox' | 'account' | 'none'
     BBDock.setVisible(boolean)  hide/show the whole layer (used by Onboarding/Host)
     BBDock.openSheet() / closeSheet()
*/
(() => {
  const CLUSTERS = [
    { key: 'onboarding', label: 'Onboarding', href: '../onboarding/index.html#b1', sub: 'Tờ giấy · 8 bước' },
    { key: 'discover', label: 'Khám phá', href: '../discover/index.html#b1', sub: 'Home · Duyệt · Tìm · Bản đồ' },
    { key: 'event', label: 'Sự kiện', href: '../event/index.html#b1', sub: 'Chi tiết · Giữ chỗ · Vé' },
    { key: 'me', label: 'Của tôi', href: '../me/index.html#b1', sub: 'Lịch · Hộp thư · Tài khoản' },
    { key: 'host', label: 'Host', href: 'https://www.banbe.app/projects', sub: 'app thật · Hub · Việc · Đội · Tiền' },
  ];

  const ICON = {
    home: '<path d="M4 10.5 12 4l8 6.5V20h-6v-5h-4v5H4z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M3.5 9.7h17M8 3v4M16 3v4"/>',
    inbox: '<path d="M4 5.5h16v13H4z"/><path d="m4 6.5 8 5.5 8-5.5"/>',
    account: '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>',
  };

  const SLOTS = [
    { key: 'home', label: 'Home', href: '../discover/index.html#b1', icon: 'home' },
    { key: 'schedule', label: 'Lịch', href: '../me/index.html#b1', icon: 'calendar' },
    { key: 'create', label: 'Tạo', plus: true },
    { key: 'inbox', label: 'Hộp thư', href: '../me/index.html#b2', icon: 'inbox' },
    { key: 'account', label: 'Tài khoản', href: '../me/index.html#b4', icon: 'account' },
  ];
  const ACTIVE = new Set(['home', 'schedule', 'inbox', 'account', 'none']);

  let root = null;
  let sheet = null;
  let trigger = null;
  let active = 'home';
  let visible = true;
  let open = false;
  let lastFocus = null;

  const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name] || ''}</svg>`;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function dockHTML() {
    return `<nav class="bb-dock" aria-label="Điều hướng chính">
      ${SLOTS.map((slot) => {
        if (slot.plus) {
          return `<button type="button" class="bb-dock-slot bb-dock-plus" data-bb-dock-open aria-haspopup="dialog" aria-expanded="false" aria-label="Tạo sự kiện hoặc chuyển cụm">+</button>`;
        }
        return `<a class="bb-dock-slot" data-slot="${slot.key}" href="${slot.href}" aria-label="${slot.label}">
          ${icon(slot.icon)}<span>${slot.label}</span>
        </a>`;
      }).join('')}
    </nav>`;
  }

  function sheetHTML() {
    const current = root?.dataset.cluster || '';
    return `<div class="bb-sheet-layer" data-bb-sheet hidden>
      <button type="button" class="bb-sheet-scrim" data-bb-sheet-close tabindex="-1" aria-label="Đóng bảng chuyển cụm"></button>
      <section class="bb-sheet" role="dialog" aria-modal="true" aria-labelledby="bb-dock-sheet-title" tabindex="-1">
        <span class="bb-sheet-grab" aria-hidden="true"></span>
        <header class="bb-sheet-head">
          <div>
            <p class="bb-sheet-kicker">Chuyển cụm</p>
            <h2 class="bb-sheet-title" id="bb-dock-sheet-title">Đi đâu?</h2>
            <p class="bb-sheet-sub">Tạo sự kiện mới, hoặc mở một cụm khác trong prototype.</p>
          </div>
          <button type="button" class="bb-sheet-x" data-bb-sheet-close aria-label="Đóng">×</button>
        </header>
        <div class="bb-sheet-rows">
          <a class="bb-sheet-row bb-sheet-primary" href="https://www.banbe.app/projects" target="_blank" rel="noreferrer">
            <span class="bb-sheet-plus" aria-hidden="true">+</span>
            <span class="bb-sheet-copy"><b>Tạo sự kiện</b><small>Host · wizard 5 bước</small></span>
            <span class="bb-sheet-go" aria-hidden="true">→</span>
          </a>
          ${CLUSTERS.map((cluster, index) => `
            <a class="bb-sheet-row" data-bb-sheet-cluster="${cluster.key}" href="${cluster.href}">
              <span class="bb-sheet-num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
              <span class="bb-sheet-copy"><b>${esc(cluster.label)}</b><small>${esc(cluster.sub)}</small></span>
              ${cluster.key === current
                ? '<span class="bb-sheet-here">Đang ở đây</span>'
                : '<span class="bb-sheet-go" aria-hidden="true">→</span>'}
            </a>`).join('')}
        </div>
        <p class="bb-sheet-note">Bản xem trước. Không rời prototype, không mở app thật.</p>
      </section>
    </div>`;
  }

  function apply() {
    if (!root) return;
    root.hidden = !visible;
    root.querySelectorAll('.bb-dock-slot[data-slot]').forEach((slot) => {
      if (active !== 'none' && slot.dataset.slot === active) slot.setAttribute('aria-current', 'page');
      else slot.removeAttribute('aria-current');
    });
    trigger?.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function closeSheet() {
    if (!open || !sheet) return;
    open = false;
    sheet.hidden = true;
    trigger?.setAttribute('aria-expanded', 'false');
    const back = lastFocus && lastFocus !== document.body ? lastFocus : trigger;
    back?.focus?.({ preventScroll: true });
  }

  function openSheet() {
    if (!sheet || open) return;
    lastFocus = document.activeElement;
    open = true;
    sheet.hidden = false;
    trigger?.setAttribute('aria-expanded', 'true');
    const dialog = sheet.querySelector('.bb-sheet');
    dialog?.focus({ preventScroll: true });
  }

  function wire() {
    root.addEventListener('click', (event) => {
      if (event.target.closest('[data-bb-dock-open]')) {
        event.preventDefault();
        openSheet();
        return;
      }
      if (event.target.closest('[data-bb-sheet-close]')) {
        event.preventDefault();
        closeSheet();
        return;
      }
      const row = event.target.closest('.bb-sheet-row');
      if (row) closeSheet();
    });

    /* Capture so Escape closes the dock sheet before a cluster's own layer. */
    document.addEventListener('keydown', (event) => {
      if (open && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeSheet();
      }
    }, true);

    sheet.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || !open) return;
      const focusables = [...sheet.querySelectorAll('a[href], button:not([disabled]):not([tabindex="-1"])')]
        .filter((el) => el.getClientRects().length > 0);
      if (!focusables.length) {
        event.preventDefault();
        sheet.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function mount(el) {
    if (!el) return;
    if (el.dataset.bbDockMounted === '1') {
      root = el;
      sheet = el.querySelector('[data-bb-sheet]');
      trigger = el.querySelector('[data-bb-dock-open]');
      apply();
      return;
    }
    root = el;
    root.classList.add('bb-dock-layer');
    root.innerHTML = dockHTML() + sheetHTML();
    sheet = root.querySelector('[data-bb-sheet]');
    trigger = root.querySelector('[data-bb-dock-open]');
    if (root.dataset.dockActive && ACTIVE.has(root.dataset.dockActive)) active = root.dataset.dockActive;
    visible = root.dataset.dockVisible !== 'false';
    root.dataset.bbDockMounted = '1';
    wire();
    apply();
  }

  function setActive(slot) {
    active = ACTIVE.has(slot) ? slot : 'none';
    apply();
  }

  function setVisible(next) {
    visible = !!next;
    if (!visible) closeSheet();
    apply();
  }

  function autoMount() {
    document.querySelectorAll('[data-bb-dock]').forEach((el) => {
      if (el.dataset.bbDockMounted !== '1') mount(el);
    });
  }

  window.BBDock = { mount, setActive, setVisible, openSheet, closeSheet };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
  else autoMount();
})();
