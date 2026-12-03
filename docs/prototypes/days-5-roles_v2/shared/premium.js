/* days-5-roles_v2 · ? help affordance.
   Hover/focus on a pointer screen (≥700), tap everywhere. The panel is
   rendered by the cluster's template; this file only owns behaviour, so a
   re-render never leaves a stale listener behind. */
(() => {
  'use strict';

  const hoverable = window.matchMedia('(hover: hover) and (min-width: 700px)');
  let open = null;
  let suppressFocusOpen = false;

  function panelFor(button) {
    const id = button.getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  }

  function openHelp(button, panel, pinned = false) {
    if (!button || !panel) return;
    if (open && open.panel !== panel) closeHelp();
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    open = { button, panel, pinned: pinned || !!open?.pinned };
  }

  function closeHelp() {
    if (!open) return;
    open.panel.hidden = true;
    open.button.setAttribute('aria-expanded', 'false');
    open = null;
  }

  /* Trả focus về ? mà không để focusin mở lại panel vừa đóng. */
  function returnFocus(button) {
    if (!button) return;
    suppressFocusOpen = true;
    button.focus();
    setTimeout(() => { suppressFocusOpen = false; }, 0);
  }

  function buttonFrom(event) {
    return event.target.closest('[data-help]');
  }

  document.addEventListener('click', (event) => {
    const closer = event.target.closest('[data-help-close]');
    if (closer) {
      event.preventDefault();
      const button = open?.button;
      closeHelp();
      returnFocus(button);
      return;
    }
    const button = buttonFrom(event);
    if (button) {
      event.preventDefault();
      const panel = panelFor(button);
      /* Hover may already have opened it. The first click pins it so it
         survives the pointer leaving; the next click closes it. */
      if (panel && panel.hidden) openHelp(button, panel, true);
      else if (open && !open.pinned) open.pinned = true;
      else closeHelp();
      return;
    }
    if (open && !event.target.closest('.ui-help-block')) {
      const button = open.button;
      closeHelp();
      returnFocus(button);
    }
  });

  /* Capture: Escape belongs to the panel while it is open. Without this the
     screen's own Escape handler also runs and pushes the thread back to the
     list, so one key would close the help AND navigate. */
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !open) return;
    event.preventDefault();
    event.stopPropagation();
    const button = open.button;
    closeHelp();
    returnFocus(button);
  }, true);

  /* Chỉ dấu ? mới mở. Trước đây rê qua cả tiêu đề “Hoạt động” cũng mở panel
     và che dòng đầu của danh sách — owner muốn hover đúng dấu hỏi. */
  document.addEventListener('pointerover', (event) => {
    if (!hoverable.matches) return;
    const button = event.target.closest('[data-help]');
    if (!button) return;
    const panel = panelFor(button);
    if (panel && open?.panel !== panel) openHelp(button, panel);
  });

  document.addEventListener('pointerout', (event) => {
    if (!hoverable.matches || !open || open.pinned) return;
    const block = event.target.closest('.ui-help-block');
    if (!block || block.contains(event.relatedTarget)) return;
    closeHelp();
  });

  /* Keyboard: tabbing to ? shows the same panel hover shows. Enter/Space then
     pins it through the click handler, so the pointer is never required. */
  document.addEventListener('focusin', (event) => {
    if (!hoverable.matches || suppressFocusOpen) return;
    const block = event.target.closest('.ui-help-block');
    if (!block) return;
    const button = block.querySelector('[data-help]');
    const panel = block.querySelector('.ui-help-panel');
    if (button && panel && document.activeElement === button && open?.panel !== panel) openHelp(button, panel);
  });
  document.addEventListener('focusout', (event) => {
    if (!hoverable.matches || !open || open.pinned) return;
    const block = event.target.closest('.ui-help-block');
    if (!block || block.contains(event.relatedTarget)) return;
    closeHelp();
  });

  /* A re-render replaces the panel; drop the reference rather than pointing
     at detached nodes. The next hover/tap opens the new one. */
  const observer = new MutationObserver(() => {
    if (open && !document.body.contains(open.panel)) open = null;
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
