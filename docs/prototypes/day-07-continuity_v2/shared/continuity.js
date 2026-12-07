/* Ngày 7 · Nối liền — một lớp, không sửa màn nào.
 *
 * Hợp đồng với 5 cụm của ngày 6:
 *   - Mỗi link sang cụm khác mang `?from=<cụm>&fb=<bước>` (fb = nơi vừa rời).
 *   - Nút "Về <cụm> · bN" trên caption của stage trả về đúng bước, `?back=1`
 *     để cụm đích khôi phục đúng scroll của từng vùng cuộn.
 *   - Back trong app (head-back của Sự kiện) trỏ về cụm đã mở nó, không phải
 *     luôn về Khám phá.
 *   - Ngữ cảnh đi theo: gu của onboarding → For You; vé → Lịch đúng buổi;
 *     sự kiện của Host → bàn làm việc có tên buổi.
 *
 * Không có màn giả, không thêm state, không đổi #bN. Nếu một cụm chưa có
 * cụm đích, stage của ngày 6 vẫn rơi về app thật kèm nhãn "app thật".
 */
(() => {
  const stage = document.querySelector('[data-stage]');
  if (!stage) return;

  const CLUSTER = stage.dataset.cluster;
  const META = {
    onboarding: { label: 'Onboarding', path: '../onboarding/index.html' },
    discover: { label: 'Khám phá', path: '../discover/index.html' },
    event: { label: 'Sự kiện', path: '../event/index.html' },
    me: { label: 'Của tôi', path: '../me/index.html' },
    host: { label: 'Host', path: '../host/index.html' },
  };
  const TYPE_LABEL = {
    supper: 'Supper club',
    music: 'Nhạc',
    gallery: 'Phòng tranh',
    fashion: 'Thời trang',
    popup: 'Pop-up',
  };
  const EVENT_NAME = {
    bunchay: { name: 'Bữa Chay Sân Gạch', when: 'T7 28.11 · 18:30 – 21:00' },
    phimcu: { name: 'Phim Cũ, Ảnh Mới', when: 'T4 02.12 · 17:00 – 21:00' },
    chophien: { name: 'Chợ Phiên Sân Thượng', when: 'T7 28.11 · 16:00' },
    maydo: { name: 'Một Buổi May Đo', when: 'T5 03.12 · 15:00 – 18:00' },
  };
  const params = new URLSearchParams(location.search);
  const FROM = params.get('from');
  const FROM_STEP = Math.max(1, Number(params.get('fb')) || 1);
  const BACK = params.get('back') === '1';
  const EMBED = params.get('embed') === '1';
  const FOCUS_TICKET = params.get('ticket');
  const FOCUS_EVENT = params.get('event');
  const SCROLL_KEY = `bb:continuity:scroll:${CLUSTER}`;
  const doc = document.documentElement;

  const stepNow = () => Math.max(1, Number(window.BBStage?.step) || 1);
  const clusterOf = (url) => {
    const m = String(url.pathname).match(/\/(onboarding|discover|event|me|host)\/index\.html$/);
    return m ? m[1] : null;
  };
  const eventInfo = (id) => EVENT_NAME[id] || { name: id || 'Buổi đang mở', when: '' };

  /* ── v2 · trail: Back returns to the page exactly as it was ────────
     Every cross-cluster click records where it left: cluster, step, the
     state's human name and the page's full query (role, tab, taste, its
     own origin). Back rebuilds that query, so the page we return to still
     knows who the viewer is and where IT came from: no ping-pong, no
     guest-after-Back, and a multi-hop Back climbs the real path. */
  const TRAIL_KEY = 'bb:continuity:trail';
  const readTrail = () => { try { return JSON.parse(sessionStorage.getItem(TRAIL_KEY) || '[]'); } catch { return []; } };
  const writeTrail = (t) => { try { sessionStorage.setItem(TRAIL_KEY, JSON.stringify(t.slice(-12))); } catch {} };
  const stepName = (n) => {
    const dot = document.querySelector(`[data-step-dot="${n}"]`);
    const raw = (dot?.textContent || '').replace(/^\s*\d+\s*·\s*/, '').trim();
    return raw || '';
  };
  function pushTrail() {
    const q = new URLSearchParams(location.search);
    q.delete('back');
    const entry = { c: CLUSTER, s: stepNow(), name: stepName(stepNow()), q: q.toString() };
    const t = readTrail().filter((e) => !(e.c === entry.c));
    t.push(entry);
    writeTrail(t);
  }
  const trailFor = (c) => readTrail().filter((e) => e.c === c).pop() || null;

  /* ── scroll: nhớ từng vùng cuộn của cụm, không chỉ một con số ─────
     Discover cuộn [data-main], Event cuộn ba vùng khác nhau, Me cuộn
     .me-scroll/.me-letters, Host cuộn .st-scroll của section đang mở.
     Một con số scrollTop duy nhất sẽ trả sai chỗ ở 1194/1440. */
  function scrollables() {
    const screen = document.querySelector('.bb-screen');
    if (!screen) return [];
    return [screen, ...screen.querySelectorAll('*')]
      .filter((el) => el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 24);
  }
  function sigOf(el) {
    const stepEl = el.closest('[data-step]');
    const step = stepEl ? stepEl.getAttribute('data-step') : 'x';
    const cls = [...el.classList].slice(0, 2).join('.') || el.tagName.toLowerCase();
    return `${step}:${el.tagName.toLowerCase()}.${cls}`;
  }
  function snapshotScroll() {
    const seen = new Map();
    const out = {};
    scrollables().forEach((el) => {
      if (el.scrollTop < 1) return;
      const sig = sigOf(el);
      const n = seen.get(sig) || 0;
      seen.set(sig, n + 1);
      out[`${sig}#${n}`] = Math.round(el.scrollTop);
    });
    try { sessionStorage.setItem(SCROLL_KEY, JSON.stringify(out)); } catch { /* private mode */ }
  }
  function restoreScroll() {
    let data = {};
    try { data = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '{}'); } catch { return; }
    if (!data || !Object.keys(data).length) return;
    const seen = new Map();
    scrollables().forEach((el) => {
      const sig = sigOf(el);
      const n = seen.get(sig) || 0;
      seen.set(sig, n + 1);
      const top = data[`${sig}#${n}`];
      if (typeof top === 'number' && Math.abs(el.scrollTop - top) > 1) el.scrollTop = top;
    });
  }
  function restoreAfterPaint() {
    if (!BACK) return;
    const run = () => restoreScroll();
    run();
    requestAnimationFrame(run);
    requestAnimationFrame(() => requestAnimationFrame(run));
    window.setTimeout(run, 80);
    window.setTimeout(run, 220);
    /* Nội dung có thể cao lên sau khi ảnh/font vẽ xong; thử lại muộn hơn. */
    window.setTimeout(run, 400);
    window.setTimeout(run, 700);
    window.setTimeout(run, 1200);
    if (document.fonts?.ready) document.fonts.ready.then(run).catch(() => {});
  }

  /* ── link: mang theo nơi vừa rời + ngữ cảnh của cụm ─────────────── */
  function onboardingTaste() {
    try {
      const raw = sessionStorage.getItem('bb:onboarding:state');
      if (!raw) return [];
      const state = JSON.parse(raw);
      return Array.isArray(state.interests) ? state.interests.filter((k) => TYPE_LABEL[k]) : [];
    } catch { return []; }
  }

  function decorate(anchor) {
    let url;
    try { url = new URL(anchor.getAttribute('href'), location.href); } catch { return; }
    if (url.origin !== location.origin) return;
    const target = clusterOf(url);
    if (!target || target === CLUSTER) return;

    snapshotScroll();
    pushTrail();
    url.searchParams.set('from', CLUSTER);
    url.searchParams.set('fb', String(stepNow()));
    if (EMBED) url.searchParams.set('embed', '1');
    if (new URLSearchParams(location.search).get('roles') === '1') url.searchParams.set('roles', '1');

    /* v2: the viewer stays the same person across feeds. A member who opens
       Khám phá from Lịch must not land there as a guest. Only the feed
       clusters take the role; event/host keep their per-state roles. */
    if (['discover', 'me'].includes(target) && !url.searchParams.has('role')) {
      const here = new URLSearchParams(location.search).get('role')
        || document.querySelector('.bb-screen')?.dataset.role
        || document.querySelector('[data-roleband][data-role]')?.dataset.role;
      if (here && ['guest', 'member', 'host', 'admin'].includes(here)) url.searchParams.set('role', here);
    }

    /* Onboarding → Home: decision `onb-next` = For You có gu vừa chọn. */
    if (CLUSTER === 'onboarding' && target === 'discover') {
      url.searchParams.set('foryou', '1');
      const taste = onboardingTaste();
      if (taste.length) url.searchParams.set('types', taste.join(','));
    }
    /* Vé → Lịch: decision `me-ticket` = cùng một vé, mở đúng ngày. */
    if (CLUSTER === 'event' && target === 'me' && (url.hash === '#b2' || !url.hash)) {
      url.searchParams.set('ticket', FOCUS_TICKET || 'bunchay');
    }
    /* Nhắn Host → đúng thread của buổi, không phải hộp thư chung. */
    if (CLUSTER === 'event' && target === 'me' && url.hash === '#b4') {
      url.searchParams.set('thread', FOCUS_TICKET || 'bunchay');
    }
    /* Sự kiện → Host: decision `host-handoff` = mở đúng event trong Hub. */
    if (CLUSTER === 'event' && target === 'host') {
      url.searchParams.set('event', FOCUS_EVENT || 'bunchay');
    }
    /* Sự kiện → Đăng nhập: nhớ buổi đang giữ để quay lại đúng chỗ. */
    if (CLUSTER === 'event' && target === 'onboarding' && !url.searchParams.has('event')) {
      url.searchParams.set('event', FOCUS_EVENT || 'bunchay');
    }
    if (CLUSTER === 'host' && target === 'event' && FOCUS_EVENT) {
      url.searchParams.set('event', FOCUS_EVENT);
    }
    anchor.setAttribute('href', url.href);
  }

  /* ── "Về <cụm> · bN" trên caption của stage ─────────────────────── */
  function originHref() {
    const meta = META[FROM];
    if (!meta) return null;
    const url = new URL(meta.path, location.href);
    const saved = trailFor(FROM);
    if (saved && saved.s === FROM_STEP) {
      url.search = saved.q;
      url.searchParams.set('back', '1');
      if (EMBED) url.searchParams.set('embed', '1');
      url.hash = `#b${saved.s}`;
      return url.href;
    }
    url.searchParams.set('back', '1');
    url.searchParams.set('from', CLUSTER);
    url.searchParams.set('fb', String(stepNow()));
    if (EMBED) url.searchParams.set('embed', '1');
    if (FOCUS_EVENT && ['event', 'host', 'me'].includes(FROM)) url.searchParams.set('event', FOCUS_EVENT);
    if (FOCUS_TICKET && FROM === 'me') url.searchParams.set('ticket', FOCUS_TICKET);
    url.hash = `#b${FROM_STEP}`;
    return url.href;
  }

  function paintReturn() {
    if (!FROM || FROM === CLUSTER) return;
    const where = trailFor(FROM)?.name || '';
    const label = `Về ${META[FROM]?.label || FROM}${where ? ` · ${where}` : ''}`;
    if (EMBED) {
      /* The hub draws this pill outside its iframe. */
      try { window.parent?.postMessage({ type: 'bb-return', label, href: originHref() }, location.origin); } catch {}
      return;
    }
    const caption = document.querySelector('.bb-stage-caption');
    if (!caption || caption.querySelector('[data-cont-return]')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bb-cont-return';
    btn.dataset.contReturn = '1';
    btn.innerHTML = `<span class="bb-cont-arrow" aria-hidden="true">←</span> ${label}`;
    btn.setAttribute('aria-label', `${label}, đúng chỗ vừa rời`);
    btn.addEventListener('click', () => {
      const href = originHref();
      if (href) window.location.href = href;
    });
    caption.append(btn);
  }

  /* ── Back trong app phải trả về cụm đã mở nó ───────────────────── */
  function rewriteAppBack() {
    if (!FROM || FROM === CLUSTER) return;
    const href = originHref();
    if (!href) return;
    const label = META[FROM]?.label;
    /* Nhãn Back phải gọi tên nơi sẽ quay về, không phải luôn "Khám phá". */
    window.BB_ORIGIN_LABEL = label;
    document
      .querySelectorAll('.bb-screen a[data-head-back], .bb-screen a[data-v23-back], .bb-screen a[data-nav-ctl], .bb-screen a.headback')
      .forEach((anchor) => {
        try {
          const url = new URL(anchor.getAttribute('href'), location.href);
          if (!clusterOf(url)) return;
          anchor.setAttribute('href', href);
          anchor.setAttribute('aria-label', `Về ${label}`);
          /* v2: hard-coded words inside the control must name the target too. */
          if (!anchor.querySelector('[data-head-back-label], .v23-back-label')) {
            const walker = document.createTreeWalker(anchor, NodeFilter.SHOW_TEXT);
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
              const m = n.nodeValue.match(/^(\s*‹?\s*)(Về\s+)?(Khám phá|Sự kiện|Onboarding|Của tôi|Host|Tổ chức|Lịch|Hộp thư|Tài khoản)(\s*)$/);
              if (m && label) n.nodeValue = `${m[1]}${m[2] || ''}${label}${m[4]}`;
            }
          }
        } catch { /* ignore malformed href */ }
      });
    document.querySelectorAll('.bb-screen [data-head-back-label], .bb-screen .v23-back-label').forEach((node) => {
      if (label) node.textContent = label;
    });
  }

  /* ── dải ngữ cảnh trong màn ────────────────────────────────────── */
  function contextStrip(kind) {
    const el = document.createElement('div');
    el.className = 'bb-cont-ctx';
    el.dataset.contCtx = kind;
    return el;
  }

  function injectDiscoverTaste() {
    if (CLUSTER !== 'discover' || params.get('foryou') !== '1') return;
    const main = document.querySelector('[data-main]');
    if (!main || main.querySelector('[data-cont-taste]')) return;
    const taste = (params.get('types') || '').split(',').filter((k) => TYPE_LABEL[k]);
    const strip = document.createElement('div');
    strip.className = 'bb-cont-taste';
    strip.dataset.contTaste = '1';
    strip.innerHTML = taste.length
      ? `<span class="k">Dành cho bạn · theo gu bạn vừa chọn</span>
         <span class="chips">${taste.map((k) => `<span class="chip">${TYPE_LABEL[k]}</span>`).join('')}</span>
         <a href="../onboarding/index.html?from=discover&fb=${stepNow()}#b2">Đổi gu</a>`
      : `<span class="k">Dành cho bạn</span>
         <span class="n">Chưa chọn gu, nên mọi buổi xếp ngang nhau.</span>
         <a href="../onboarding/index.html?from=discover&fb=${stepNow()}#b2">Trả lời 3 câu</a>`;
    main.prepend(strip);
  }

  function injectMeTicket() {
    if (CLUSTER !== 'me' || !FOCUS_TICKET) return;
    const shell = document.querySelector('#bb-screen .me-shell');
    const body = shell?.querySelector('.me-body');
    if (!body || shell.dataset.screen !== 'schedule' || shell.dataset.step !== '2') return;
    const info = eventInfo(FOCUS_TICKET);
    const row = shell.querySelector(`.me-ev-main[data-id="${FOCUS_TICKET}"]`);
    if (row) row.closest('.me-ev')?.classList.add('is-cont-ticket');
    if (body.querySelector('[data-cont-ctx="ticket"]')) return;
    const strip = contextStrip('ticket');
    strip.innerHTML = `<p class="k">Từ vé · cùng một buổi</p>
      <p class="t"><b>${info.name}</b>${info.when ? ` · ${info.when}` : ''}</p>
      <p class="n">Lịch mở đúng ngày của buổi này. Vé và mã QR nằm ở hàng được đánh dấu.</p>`;
    body.prepend(strip);
    if (row) window.setTimeout(() => row.scrollIntoView({ block: 'nearest', behavior: 'instant' }), 60);
    else {
      /* Vé ở một ngày khác trong tuần: bấm đúng ô ngày một lần, rồi thôi. */
      const day = FOCUS_TICKET === 'phimcu' ? '2026-12-02' : FOCUS_TICKET === 'maydo' ? '2026-12-03' : '2026-11-28';
      const dayBtn = shell.querySelector(`[data-act="day"][data-day="${day}"]`);
      if (dayBtn && !doc.dataset.contTicketTried) {
        doc.dataset.contTicketTried = '1';
        dayBtn.click();
      }
    }
  }

  function injectMeThread() {
    if (CLUSTER !== 'me' || !params.get('thread')) return;
    const id = params.get('thread');
    const shell = document.querySelector('#bb-screen .me-shell');
    if (!shell || shell.dataset.screen !== 'inbox' || shell.dataset.step !== '4') return;
    if (doc.dataset.contThreadTried) return;
    const row = shell.querySelector(`[data-act="thread"][data-id="${id}"]`);
    if (!row) return;
    doc.dataset.contThreadTried = '1';
    row.click();
  }

  function injectHostEvent() {
    if (CLUSTER !== 'host' || !FOCUS_EVENT) return;
    const info = eventInfo(FOCUS_EVENT);
    document.querySelectorAll('.st-scroll').forEach((scroll) => {
      if (scroll.querySelector('[data-cont-ctx="host"]')) return;
      const strip = contextStrip('host');
      strip.innerHTML = `<p class="k">Đang mở từ Sự kiện</p>
        <p class="t"><b>${info.name}</b>${info.when ? ` · ${info.when}` : ''}</p>
        <div class="links">
          <a href="#b6">Đội &amp; quyền</a>
          <a href="#b8">Tiền &amp; cửa</a>
          <button type="button" data-cont-event>Trang sự kiện</button>
        </div>`;
      scroll.prepend(strip);
    });
  }

  function injectTicketChipStyle() {
    if (!doc.dataset.contStyle) {
      doc.dataset.contStyle = '1';
    }
  }

  /* ── wire ──────────────────────────────────────────────────────── */
  function onReady() {
    paintReturn();
    rewriteAppBack();
    injectDiscoverTaste();
    injectMeTicket();
    injectMeThread();
    injectHostEvent();
    injectTicketChipStyle();
    restoreAfterPaint();
    snapshotScroll();
    doc.dataset.contReady = CLUSTER;
  }

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest?.('a[href]');
    if (anchor) decorate(anchor);
    const eventBtn = event.target.closest?.('[data-cont-event]');
    if (eventBtn) {
      const url = new URL('../event/index.html', location.href);
      url.searchParams.set('from', CLUSTER);
      url.searchParams.set('fb', String(stepNow()));
      if (FOCUS_EVENT) url.searchParams.set('event', FOCUS_EVENT);
      pushTrail();
      /* A host opening its own event sees the host view of the page. */
      url.hash = CLUSTER === 'host' ? '#b11' : '#b1';
      window.location.href = url.href;
    }
  }, true);

  let scrollTimer = 0;
  document.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(snapshotScroll, 120);
  }, { capture: true, passive: true });
  window.addEventListener('pagehide', snapshotScroll);
  window.addEventListener('popstate', () => {
    paintReturn();
    rewriteAppBack();
    window.setTimeout(() => {
      injectDiscoverTaste();
      injectMeTicket();
      injectMeThread();
      injectHostEvent();
      restoreAfterPaint();
    }, 80);
  });
  window.addEventListener('hashchange', () => {
    window.setTimeout(() => {
      injectDiscoverTaste();
      injectMeTicket();
      injectMeThread();
      injectHostEvent();
    }, 60);
  });

  /* Cụm tự vẽ lại (discover/me) sau mỗi paint: chèn lại dải nếu nó bị xoá. */
  const screen = document.querySelector('.bb-screen');
  if (screen && 'MutationObserver' in window) {
    let raf = 0;
    new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        injectDiscoverTaste();
        injectMeTicket();
        injectMeThread();
        injectHostEvent();
      });
    }).observe(screen, { childList: true, subtree: true });
  }

  if (document.readyState === 'complete') onReady();
  else document.addEventListener('DOMContentLoaded', onReady);
  window.addEventListener('load', () => window.setTimeout(onReady, 60));
})();
