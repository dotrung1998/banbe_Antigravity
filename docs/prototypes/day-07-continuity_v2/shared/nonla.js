/* Ngày 5 · v3 · linh vật nón lá
   Companion là một bạn nhỏ **lấp ló** ở góc dưới phải khung màn
   (.bb-device): chỉ nón + mặt + hai mắt nhô lên khỏi dock/thanh đáy hoặc
   mép dưới màn hình, phần thân bị cắt đúng đường mép ấy. Nó nằm ngoài vùng
   cuộn nên không bị render của cụm xoá; mỗi cụm cắt vùng cuộn của mình ở
   --nl-cover để hàng cuối không bao giờ nằm dưới hình. 1440: đứng trọn
   trong lề giấy phải; 1194 (và Tài khoản 1440): dải 40 px sát đáy.
   Khi có sheet/menu/modal mở thì nó lui đi. Chỉ hình, badge "?" và bubble
   bắt chạm; phần còn lại của hộp không chặn gì. Chạm: hình trượt hẳn ra
   khỏi chỗ nấp rồi mới mở bubble; đóng thì trượt về. */
(() => {
  const TIPS = {
    onboarding: {
      1: 'Bắt đầu nhẹ thôi. Bạn bỏ qua được bất cứ lúc nào.',
      2: 'Chọn vài loại bạn thích để Home gợi ý đúng hơn.',
      5: 'Đây là gợi ý đầu tiên. Đổi sở thích bất cứ lúc nào.',
      8: 'Đăng nhập để lưu buổi và giữ chỗ.',
    },
    discover: {
      1: { roles: ['guest'], text: 'Khách vẫn xem được. Đăng nhập khi muốn lưu hoặc giữ chỗ.' },
      2: 'Tối nay trống ở khu này. Thử cuối tuần xem sao.',
      6: { roles: ['guest'], text: 'Danh sách đã lưu cần tài khoản. Đăng nhập để mở.' },
    },
    event: {
      1: { roles: ['guest'], text: 'Đăng nhập để giữ chỗ. Giá và giờ vẫn xem được.' },
      3: 'Giữ chỗ 30 phút. Thanh toán xong mới có vé.',
      4: 'Vé chỉ mở khi buổi còn sống. Đưa QR ở cửa.',
      8: 'Đã hết 30 phút giữ chỗ. Chọn lại ghế nếu còn.',
      9: 'Đăng nhập để giữ chỗ. Giá và giờ vẫn xem được.',
    },
    me: {
      1: 'Lịch trống thì cứ khám phá trước. Lưu buổi để thấy ở đây.',
      2: 'Buổi đã lưu nằm ở đây. Mở vé từ Lịch.',
      8: 'Hộp thư cần tài khoản. Đăng nhập để nhắn chủ nhà.',
    },
    host: {
      1: 'Bản nháp chỉ bạn thấy. Gửi duyệt khi đủ thông tin.',
      8: 'Chỉ xác nhận khi tiền đã vào. Vé mở sau đó.',
      9: 'Quá hạn hoàn tiền thì chuyển banbe xử lý.',
    },
  };
  const DEFAULT_TEXT = 'Mình ở đây khi cần. Bước quan trọng mình sẽ nhắc.';

  /* Một khuôn mặt cho mỗi loại khoảnh khắc, không phải mỗi màn hình một linh vật.
     Màu và dáng giữ nguyên; chỉ mắt, miệng, tay và độ nghiêng đầu đổi. */
  const EXPRESSIONS = {
    onboarding: { 1: 'warm', 2: 'curious', 5: 'warm', 8: 'wink' },
    discover: {
      1: { guest: 'curious', default: 'calm' },
      2: 'thinking',
      3: 'thinking',
      4: 'curious',
      5: 'curious',
      6: { guest: 'wink', default: 'warm' },
      7: 'focus',
    },
    event: {
      1: { guest: 'focus', default: 'calm' },
      2: 'calm',
      3: 'focus',
      4: 'cheer',
      5: 'cheer',
      6: 'cheer',
      7: 'cheer',
      8: 'thinking',
      9: { guest: 'wink', default: 'focus' },
      10: 'curious',
      11: 'focus',
    },
    me: { 1: 'cozy', 2: 'calm', 8: 'wink' },
    host: { 1: 'focus', 8: 'cheer', 9: 'thinking' },
  };
  const FALLBACK_EXPRESSION = { onboarding: 'warm', discover: 'calm', event: 'focus', me: 'cozy', host: 'focus' };
  const EXPRESSION_NAMES = new Set(['calm', 'warm', 'curious', 'thinking', 'wink', 'focus', 'cheer', 'cozy', 'listening']);

  /* While a sheet or modal is open the figure steps away entirely. */
  const SUPPRESS = [
    '[aria-modal="true"]', 'dialog[open]', '.bb-sheet-layer', '.rolesheet', '.qrsheet',
    '.signgate', '.hx-sheet-layer', '.me-sheet-layer', '.ob-sheet-layer', '.dsc-layer',
  ].join(',');

  let companion = null;
  let button = null;
  let hint = null;
  let bubble = null;
  let textEl = null;
  let timer = 0;
  let open = false;
  let placeTimer = 0;
  let lastKey = '';
  let baseExpression = '';
  let expressionTimer = 0;
  let helloTimer = 0;
  let device = null;
  let screenObserver = null;
  let watchedScreen = null;
  let layoutFrame = 0;
  const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  const $ = (sel, root = document) => root.querySelector(sel);

  function cluster() {
    const stage = $('[data-stage]');
    const body = document.body;
    return (stage && stage.dataset.cluster)
      || ($('.bb-screen') && $('.bb-screen').dataset.cluster)
      || (body.className.match(/v2-(\w+)/) || [])[1]
      || 'discover';
  }

  function step() {
    const live = Number(document.querySelector('[data-stage]')?.dataset.currentStep);
    if (Number.isFinite(live) && live >= 1) return live;
    const q = new URLSearchParams(location.search).get('step');
    if (q && /^\d+$/.test(q)) return Number(q);
    const hash = location.hash.match(/#b(\d+)/);
    if (hash) return Number(hash[1]);
    return 1;
  }

  function role() {
    const c = cluster();
    const s = step();
    if (c === 'event') {
      if (s === 9) return 'guest';
      if (s === 10) return 'invited';
      if (s === 11) return 'host';
    }
    const q = new URLSearchParams(location.search).get('role');
    if (q) return q;
    const scr = $('.bb-screen');
    if (scr && scr.dataset.role) return scr.dataset.role;
    const band = $('.roleband[data-role]');
    if (band && band.dataset.role) return band.dataset.role;
    return 'member';
  }

  function tipFor() {
    const c = cluster();
    const s = step();
    const entry = TIPS[c] && TIPS[c][s];
    if (!entry) return '';
    if (typeof entry === 'string') return entry;
    return (!entry.roles || entry.roles.includes(role())) ? entry.text : '';
  }

  function expressionFor() {
    const c = cluster();
    /* Discover has four routes behind the same stage step. Read the rendered
       view so browsing saved events still gets the warm face, not the empty
       state's thinking face left over from the previous step. */
    if (c === 'discover') {
      const view = $('.bb-screen .view');
      if (view) {
        if (view.classList.contains('view-map') || view.classList.contains('view-search')) return 'curious';
        const emptyText = view.querySelector('.empty')?.textContent || '';
        if (view.classList.contains('view-browse')) {
          if (emptyText) return 'thinking';
          if (view.querySelector('.saved-line')) return 'warm';
        }
        if (view.classList.contains('view-home') && emptyText && /Danh sách đã lưu/.test(emptyText)) return 'wink';
        if (emptyText) return 'thinking';
      }
    }
    const entry = EXPRESSIONS[c] && EXPRESSIONS[c][step()];
    if (!entry) return FALLBACK_EXPRESSION[c] || 'calm';
    if (typeof entry === 'string') return entry;
    return entry[role()] || entry.default || FALLBACK_EXPRESSION[c] || 'calm';
  }

  /* Swap one sprite symbol rather than loading another character. The short
     class flash is only a reaction to a real state change; idle is a separate,
     much slower loop. */
  function setExpression(name) {
    if (!button || !EXPRESSION_NAMES.has(name)) return;
    if (button.dataset.expression === name) return;
    button.dataset.expression = name;
    const use = $('.nl-figure use', button);
    if (use) use.setAttribute('href', `../shared/nonla-expressions.svg#nonla-${name}`);
    button.classList.remove('is-changing');
    void button.offsetWidth;
    button.classList.add('is-changing');
    window.clearTimeout(expressionTimer);
    expressionTimer = window.setTimeout(() => button?.classList.remove('is-changing'), 260);
  }

  /* A new tip for this step: a small hop and a wave of the whole figure, so
     the eye finds it. Skipped under reduced motion (CSS also drops it). */
  function hello() {
    if (!companion || reduceMotion?.matches) return;
    companion.classList.remove('is-hello');
    void companion.offsetWidth;
    companion.classList.add('is-hello');
    window.clearTimeout(helloTimer);
    helloTimer = window.setTimeout(() => companion?.classList.remove('is-hello'), 1300);
  }

  function visible(el) {
    if (!el || el.hidden || el.closest('[hidden]')) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 8 && r.height > 8;
  }

  function findDevice() {
    const screen = $('.bb-screen');
    return screen?.closest('.bb-device') || $('.bb-device') || null;
  }

  function bubbleHTML() {
    return `<div class="nl-bubble" role="status" aria-live="polite" hidden>
      <span class="nl-kicker">Gợi ý</span>
      <p class="nl-text"></p>
      <button type="button" class="nl-close" aria-label="Đóng gợi ý">
        <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg>
      </button>
    </div>`;
  }

  /* A bottom bar only hides the figure if it reaches the bottom-right corner.
     The phone dock does (15..375 on a 390 frame); the tablet dock and the
     834 reserve bar are centred, so there the screen's bottom edge is the
     hiding line instead. Returns the bar's top above the frame's bottom and
     how far its right edge sits from the frame's right, in device pixels. */
  function cornerBar() {
    if (!device) return null;
    const W = device.offsetWidth;
    const dr = device.getBoundingClientRect();
    const scale = dr.width / W || 1;
    let best = null;
    for (const el of device.querySelectorAll('.bb-dock, .v23-bar')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      const top = (dr.bottom - r.top) / scale;
      const rightInset = (dr.right - r.right) / scale;
      if (rightInset > 40 || top < 40 || top > 160) continue;
      if (!best || top > best.top) best = { top, rightInset };
    }
    return best;
  }

  /* Everything in device pixels (the stage scales the device with a
     transform, so client rects are divided by that scale).

     Resting geometry, approved 2026-12-04:
     · 390: 34 px of the figure above the dock/reserve bar (or the frame's
       bottom edge when nothing reaches the corner).
     · 834: 36 px, always from the frame's bottom edge (the dock is centred).
     · 1194: 38 px from the bottom edge, inside a 40 px band.
     · 1440: the figure stands fully in the right paper margin (8 px), except
       the Account screen, whose pane reaches the right edge, so it uses the
       1194 rule.
     Content ends --nl-cover above the frame's bottom: 8 px above the visible
     hat, or the band itself. No screen reserves a strip for the figure. */
  function layout() {
    if (!companion || !device) return;
    const W = device.offsetWidth;
    const H = device.offsetHeight;
    if (!W || !H || !device.getBoundingClientRect().width) return;

    /* v2: a big "moment" figure already on screen, or a flow step that marked
       itself quiet (pay, reserve, money), means the corner figure steps away:
       one character at a time, and never over a primary action. */
    const quiet = !!device.querySelector('[data-nonla-quiet]')
      || [...device.querySelectorAll('.nl-moment')].some((el) => visible(el));
    const suppressed = quiet || [...device.querySelectorAll(SUPPRESS)].some((el) => !companion.contains(el) && visible(el));
    if (suppressed) {
      if (open) hide();
      companion.dataset.away = 'true';
      /* v2: an absent figure needs no room. Content ends at the bottom bar
         (or the frame's edge), not at the line kept for a hat that left. */
      if (quiet) {
        const bar = W < 1100 ? cornerBar() : null;
        device.style.setProperty('--nl-cover', `${bar ? Math.round(bar.top) : 0}px`);
      }
      return;
    }

    const size = button.offsetWidth ? { w: button.offsetWidth, h: button.offsetHeight } : { w: 0, h: 0 };
    if (!size.w) return;

    const margin = W < 700 ? 6 : W >= 1100 ? 24 : 18;
    let mode = 'peek';
    let right = margin;
    let bottom = 0;
    let hide = 0;
    let cover = 8;

    if (W >= 1280 && cluster() !== 'me') {
      /* Desktop: the page's right margin is the home. No vertical band. */
      mode = 'margin';
      hide = 0;
      right = 8;
      bottom = 24;
      cover = 8;
    } else if (W >= 1100) {
      /* 1194 (and the 1440 Account screen): a 40 px band at the bottom edge,
         of which 38 px is the figure. */
      mode = 'band';
      hide = Math.max(0, size.h - 38);
      right = margin;
      bottom = -hide;
      cover = 40;
    } else {
      const peek = W < 752 ? 34 : 36;
      const bar = cornerBar();
      const line = bar ? bar.top : 0;
      hide = Math.max(0, size.h - peek);
      right = bar ? Math.round(bar.rightInset + 6) : margin;
      bottom = Math.round(line - hide);
      cover = Math.round(line + peek + 8);
    }

    companion.dataset.mode = mode;
    companion.dataset.away = 'false';
    companion.style.setProperty('--nl-right', `${Math.round(right)}px`);
    companion.style.setProperty('--nl-bottom', `${Math.round(bottom)}px`);
    companion.style.setProperty('--nl-hide', `${Math.round(hide)}px`);
    companion.style.setProperty('--nl-lift', `${Math.round(hide)}px`);
    /* A screen's scroll areas end above this line (see each screen.css), so no
       line of text can show under the figure, even halfway down a long list:
       the content is not merely padded at its end, it is cut before the box. */
    device.style.setProperty('--nl-cover', `${cover}px`);
    if (open) placeBubble();
  }

  function queueLayout() {
    if (layoutFrame) return;
    layoutFrame = requestAnimationFrame(() => {
      layoutFrame = 0;
      layout();
    });
  }

  /* The bubble opens above the figure's head, right-aligned with the figure
     and tail pointing down at the face. While it is open the page yields the
     band it covers: --nl-tip stretches the bottom margin of the screen's
     scroll area, so the scroll content ends 8 px above the bubble's top and
     no page word, price, “Còn chỗ” chip or button can sit under it.

     Two kinds of obstruction are handled differently:
     · content pinned to the screen (position: sticky/fixed, e.g. the event
       page's booking card) is never cut — the bubble climbs above the
       topmost pinned word/box instead (owner's rule: bubble in real empty
       space, never over a CTA);
     · ordinary scrolling content yields through --nl-tip. */
  function clipRect(el) {
    if (!device) return null;
    const r = el.getBoundingClientRect();
    const dr = device.getBoundingClientRect();
    let l = Math.max(r.left, dr.left), t = Math.max(r.top, dr.top);
    let rr = Math.min(r.right, dr.right), b = Math.min(r.bottom, dr.bottom);
    for (let a = el.parentElement; a && a !== device; a = a.parentElement) {
      const as = getComputedStyle(a);
      if (as.position === 'fixed') break;
      if (!/hidden|auto|scroll|clip/.test(`${as.overflow} ${as.overflowX} ${as.overflowY}`)) continue;
      const ar = a.getBoundingClientRect();
      l = Math.max(l, ar.left); t = Math.max(t, ar.top);
      rr = Math.min(rr, ar.right); b = Math.min(b, ar.bottom);
    }
    return rr - l < 1 || b - t < 1 ? null : { left: l, top: t, right: rr, bottom: b };
  }

  function placeBubble() {
    if (!bubble || bubble.hidden || !device) return;
    companion.dataset.bubble = 'above';
    bubble.style.removeProperty('bottom');
    device.style.removeProperty('--nl-tip');
    const dr = device.getBoundingClientRect();
    const scale = device.offsetWidth ? dr.width / device.offsetWidth : 1;
    const btm = parseFloat(companion.style.getPropertyValue('--nl-bottom')) || 0;
    const lift = parseFloat(companion.style.getPropertyValue('--nl-lift')) || 0;
    let need = (button.offsetHeight || 64) + 8;
    let tip = 0;
    const hit = (r, b) => r.right > b.left + 0.5 && r.left < b.right - 0.5 && r.bottom > b.top + 0.5 && r.top < b.bottom - 0.5;

    const collect = () => {
      const b = bubble.getBoundingClientRect();
      const out = [];
      for (const el of device.querySelectorAll('.bb-dock, .v23-bar')) {
        if (!visible(el)) continue;
        const r = clipRect(el) || el.getBoundingClientRect();
        if (r.width < 40 || r.height < 20) continue;
        if (hit(r, b)) out.push({ top: r.top, pinned: true });
      }
      for (const el of device.querySelectorAll('*')) {
        if (el.closest('.nl-companion')) continue;
        if (el.matches('svg, path, use, script, style, svg *')) continue;
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
        const control = el.matches('a, button, input, select, textarea, [role="button"], label, img, picture');
        if (!own && !control) continue;
        const es = getComputedStyle(el);
        if (es.display === 'none' || es.visibility === 'hidden' || Number(es.opacity) === 0) continue;
        const r = clipRect(el);
        if (!r || !hit(r, b)) continue;
        let pinned = false;
        for (let a = el; a && a !== device; a = a.parentElement) {
          const pos = getComputedStyle(a).position;
          if (pos === 'fixed' || pos === 'sticky') { pinned = true; break; }
        }
        out.push({ top: r.top, pinned });
      }
      return out;
    };

    for (let pass = 0; pass < 6; pass++) {
      bubble.style.bottom = `${need}px`;
      const found = collect();
      const pinned = found.filter((h) => h.pinned);
      if (pinned.length) {
        const top = Math.min(...pinned.map((h) => h.top));
        const next = Math.max(need, Math.ceil((dr.bottom - top) / (scale || 1) + 8 - btm - lift));
        if (next > need) { need = next; continue; }
      }
      if (found.length) {
        const cover = parseFloat(getComputedStyle(device).getPropertyValue('--nl-cover')) || 0;
        const want = Math.max(0, Math.ceil(btm + lift + need + bubble.offsetHeight + 8 - cover));
        if (want > tip) { tip = want; device.style.setProperty('--nl-tip', `${tip}px`); continue; }
      }
      break;
    }
    bubble.style.bottom = `${need}px`;
    if (!tip) device.style.removeProperty('--nl-tip');
    const b = bubble.getBoundingClientRect();
    const fig = companion.getBoundingClientRect();
    companion.dataset.tail = b.bottom < fig.top - 24 ? 'none' : 'point';
  }

  function show(text) {
    if (!bubble || !button) return;
    textEl.textContent = text;
    bubble.hidden = false;
    companion.classList.add('is-open');
    placeBubble();
    requestAnimationFrame(() => placeBubble());
    clearTimeout(placeTimer);
    placeTimer = window.setTimeout(placeBubble, 340);
    baseExpression = expressionFor();
    setExpression('listening');
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-label', 'Trợ lý nón lá. Đóng gợi ý.');
    open = true;
    clearTimeout(timer);
    timer = window.setTimeout(() => hide(), 9000);
    if (document.activeElement === hint || document.activeElement === button) {
      $('.nl-close', bubble)?.focus({ preventScroll: true });
    }
  }

  function hide() {
    if (!bubble || !button) return;
    const focusInside = bubble.contains(document.activeElement);
    clearTimeout(timer);
    timer = 0;
    clearTimeout(placeTimer);
    placeTimer = 0;
    bubble.hidden = true;
    bubble.style.removeProperty('bottom');
    device?.style.removeProperty('--nl-tip');
    companion.classList.remove('is-open');
    setExpression(baseExpression || expressionFor());
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', tipFor() ? 'Trợ lý nón lá. Có gợi ý cho bước này.' : 'Trợ lý nón lá. Mở gợi ý.');
    open = false;
    if (focusInside && button.isConnected) button.focus({ preventScroll: true });
  }

  function toggle() {
    if (open) hide();
    else show(tipFor() || DEFAULT_TEXT);
  }


  /* ── v2 · moments ───────────────────────────────────────────────────────
     The corner figure is a helper; a moment is the character itself, large
     and central, the way an assistant's presence fills an empty or happy
     screen. A cluster only writes a placeholder:
       <div data-nonla-moment="cheer" data-size="lg" data-say="Vé đã sẵn sàng!"></div>
     and this file fills it (sizes sm 96 · md 128 · lg 168). Placeholders are
     found on every sync, so a cluster re-render never loses its figure. */
  const MOMENT_SIZES = { sm: 96, md: 128, lg: 168 };
  function fillMoments() {
    for (const el of document.querySelectorAll('[data-nonla-moment]:not([data-nl-filled])')) {
      const name = EXPRESSION_NAMES.has(el.dataset.nonlaMoment) ? el.dataset.nonlaMoment : 'warm';
      const px = MOMENT_SIZES[el.dataset.size] || MOMENT_SIZES.md;
      const say = el.dataset.say || '';
      el.dataset.nlFilled = '1';
      el.classList.add('nl-moment');
      el.style.setProperty('--nl-m', `${px}px`);
      el.innerHTML = `<span class="nl-moment-halo" aria-hidden="true"></span>
        <svg class="nl-moment-fig" viewBox="18 24 164 164" role="img" aria-label="Nón lá">
          <use href="../shared/nonla-expressions.svg#nonla-${name}"></use>
        </svg>${say ? `<p class="nl-moment-say">${say.replace(/[<>&]/g, '')}</p>` : ''}`;
    }
  }

  /* The figure lives in the frame, beside .bb-screen, so a cluster render
     never removes it. If the stage swaps the device, follow it. */
  function attach() {
    const next = findDevice();
    if (!next) {
      if (open) hide();
      companion.remove();
      device = null;
      return;
    }
    if (next !== device || companion.parentElement !== next) {
      device = next;
      device.append(companion);
      device.addEventListener('scroll', queueLayout, { capture: true, passive: true });
    }
  }

  function sync() {
    fillMoments();
    if (!companion) return;
    companion.dataset.cluster = cluster();
    attach();
    watchScreen();
    const text = tipFor();
    const nextExpression = expressionFor();
    if (open) baseExpression = nextExpression;
    else setExpression(nextExpression);
    const key = `${cluster()}:${step()}:${role()}`;
    if (key !== lastKey) {
      const first = !lastKey;
      lastKey = key;
      hide();
      companion.classList.toggle('has-tip', !!text);
      if (hint) {
        hint.hidden = !text;
        hint.title = text || '';
      }
      button.title = text || 'Mở gợi ý';
      button.setAttribute('aria-label', text ? 'Trợ lý nón lá. Có gợi ý cho bước này.' : 'Trợ lý nón lá. Mở gợi ý.');
      if (text || first) hello();
    }
    layout();
  }

  function watchScreen() {
    const screen = $('.bb-screen');
    if (!screen || screen === watchedScreen) return;
    screenObserver?.disconnect();
    watchedScreen = screen;
    screenObserver = new MutationObserver(() => { fillMoments(); queueLayout(); });
    screenObserver.observe(screen, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'open'] });
  }

  function mount() {
    if (companion) return;
    companion = document.createElement('div');
    companion.className = 'nl-companion';
    companion.dataset.cluster = cluster();
    companion.dataset.away = 'true';
    companion.innerHTML = `
      ${bubbleHTML()}
      <button type="button" class="nl-hint" hidden aria-label="Mở gợi ý">Gợi ý</button>
      <button type="button" class="nl-mascot" data-expression="calm" aria-expanded="false" aria-label="Trợ lý nón lá. Mở gợi ý.">
        <svg class="nl-figure" viewBox="18 24 164 164" aria-hidden="true" focusable="false">
          <use href="../shared/nonla-expressions.svg#nonla-calm"></use>
        </svg>
        <span class="nl-hit" aria-hidden="true"></span>
      </button>`;
    button = $('.nl-mascot', companion);
    hint = $('.nl-hint', companion);
    bubble = $('.nl-bubble', companion);
    textEl = $('.nl-text', companion);

    button.addEventListener('click', toggle);
    hint.addEventListener('click', toggle);
    $('.nl-close', companion).addEventListener('click', (event) => {
      event.stopPropagation();
      hide();
    });

    sync();
  }

  function boot() {
    mount();
    if (!companion) return;
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    window.addEventListener('resize', queueLayout);
    reduceMotion?.addEventListener?.('change', () => companion?.classList.remove('is-hello'));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && open) {
        event.stopPropagation();
        hide();
      }
    }, true);
    /* The stage and the cluster render asynchronously; a light poll keeps the
       tip tied to the visible step and the figure clear of bottom chrome
       without touching the cluster's own render code. */
    window.setInterval(sync, 500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.BBNonla = {
    show: (text) => show(text || DEFAULT_TEXT),
    hide,
    sync,
    moments: fillMoments,
  };
})();
