/* V2 · vài hành vi nhỏ, không đụng logic của từng cụm. */
(() => {
  function cleanMe() {
    const screen = document.querySelector('#bb-screen');
    if (!screen) return;
    screen.querySelectorAll('.me-empty-row').forEach((el) => {
      if (/0 sự kiện/.test(el.textContent || '')) el.remove();
    });
  }

  function start() {
    const lead = document.querySelector('.bb-bar-lead');
    if (lead && !lead.querySelector('.v2-badge')) {
      const badge = document.createElement('a');
      badge.className = 'v2-badge';
      badge.href = '../../day-03-states/PLAN-WIREFRAME.html';
      badge.target = '_blank';
      badge.rel = 'noreferrer';
      badge.title = 'Mở PLAN-WIREFRAME.html của Ngày 3';
      badge.textContent = 'V2 · plan';
      lead.appendChild(badge);
    }

    const screen = document.querySelector('#bb-screen');
    if (screen) {
      new MutationObserver(cleanMe).observe(screen, { childList: true, subtree: true });
      cleanMe();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
