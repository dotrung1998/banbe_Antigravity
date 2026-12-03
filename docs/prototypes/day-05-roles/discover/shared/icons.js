/* V2 · một bộ icon cho cả 5 cụm (batch 2).
   Nét, viewBox 24, stroke 1.8, đầu tròn, aria-hidden. Hình theo app:
   web BottomTabBar (nhà = Home, phong bì = Hộp thư) và SF Symbols trên iOS.

   BBIcon(name, size = 20, { label }) → chuỗi <svg>. Có label thì role="img" + aria-label.
   Kích thước chuẩn: 20 cho nav/header, 16 inline, 12 trong dòng meta. */
(() => {
  const PATHS = {
    home: '<path d="M4 10.5 12 4l8 6.5V20h-6v-5h-4v5H4z"/>', // house
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.4"/><path d="M3.5 9.7h17M8 3v4M16 3v4"/>', // calendar
    inbox: '<path d="M4 5.5h16v13H4z"/><path d="m4 6.5 8 5.5 8-5.5"/>', // envelope
    account: '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>', // person
    plus: '<path d="M12 5v14M5 12h14"/>', // plus
    back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>', // chevron.left
    close: '<path d="M6 6l12 12M18 6 6 18"/>', // xmark
    forward: '<path d="M5 12h14M13 6l6 6-6 6"/>', // arrow.right
    chevron: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>', // chevron.right
    external: '<path d="M8 16 16 8M9 8h7v7"/>', // arrow.up.right
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', // heart
    share: '<path d="M12 4v11M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/>', // square.and.arrow.up
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', // mappin
    more: '<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>', // ellipsis
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>', // magnifyingglass
    filter: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>', // slider.horizontal.3
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', // checkmark
    circle: '<circle cx="12" cy="12" r="7.5"/>', // circle
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', // clock
    tag: '<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="8.5" r="1.3"/>', // tag
    moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>', // moon
    map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>', // map
    down: '<path d="M6 9.5 12 15.5l6-6"/>', // chevron.down
    minus: '<path d="M5 12h14"/>', // minus
    expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', // arrow.up.left.and.arrow.down.right
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', // lock
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>', // doc.on.doc
    bank: '<path d="M4 9.5 12 4.5l8 5"/><path d="M5.5 10v7M10 10v7M14 10v7M18.5 10v7M4 19.5h16"/>', // building.columns
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>', // qrcode
    refund: '<path d="M9 7 4.5 11.5 9 16"/><path d="M5 11.5h9a5.5 5.5 0 0 1 0 11"/>', // arrow.uturn.left
    alert: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4.5M12 17.2v.3"/>', // exclamationmark.triangle
    star: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>', // star
  };
  const ALIASES = { schedule: 'calendar', envelope: 'inbox', person: 'account', xmark: 'close', arrow: 'forward' };

  function BBIcon(name, size = 20, opts = {}) {
    const key = PATHS[name] ? name : ALIASES[name];
    const body = PATHS[key] || '';
    const a11y = opts.label
      ? `role="img" aria-label="${String(opts.label).replace(/"/g, '&quot;')}"`
      : 'aria-hidden="true" focusable="false"';
    return `<svg class="bb-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${body}</svg>`;
  }
  BBIcon.names = Object.keys(PATHS);
  window.BBIcon = BBIcon;
})();
