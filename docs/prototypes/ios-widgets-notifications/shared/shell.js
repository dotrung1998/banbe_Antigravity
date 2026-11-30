/* Review UI: occasion filter, "Chọn" toggle + note per design, export of picks.
   Picks live in localStorage (per browser) and can be copied out as JSON to paste in chat/Discord. */
(() => {
  const KEY = 'bb-widget-picks-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  let picks = load();

  const OCC = window.BB_OCCASIONS || [];
  const cards = [...document.querySelectorAll('.wcard')];

  // pick + note controls
  cards.forEach((c) => {
    const id = c.dataset.id;
    const meta = c.querySelector('.wmeta') || c.appendChild(Object.assign(document.createElement('div'), { className: 'wmeta' }));
    if (!meta.querySelector('.wid')) meta.prepend(Object.assign(document.createElement('span'), { className: 'wid', textContent: id }));
    const tags = document.createElement('div'); tags.className = 'wtags';
    const occ = (c.dataset.occ || '').split(/\s+/).filter(Boolean);
    occ.forEach((o) => { const t = document.createElement('span'); t.className = 'wtag'; t.textContent = (OCC.find((x) => x.id === o) || { label: o }).label; tags.append(t); });
    if (c.dataset.surface) { const t = document.createElement('span'); t.className = 'wtag'; t.textContent = c.dataset.surface; tags.append(t); }
    meta.append(tags);
    const row = document.createElement('div'); row.className = 'wpick';
    const b = document.createElement('button'); b.type = 'button';
    const inp = document.createElement('input'); inp.placeholder = 'Ghi chú (tuỳ chọn)'; inp.value = picks[id]?.note || '';
    const paint = () => { const on = !!picks[id]; c.classList.toggle('picked', on); b.textContent = on ? '★ Đã chọn' : '☆ Chọn'; b.setAttribute('aria-pressed', on); };
    b.onclick = () => { if (picks[id]) delete picks[id]; else picks[id] = { note: inp.value, occ, surface: c.dataset.surface || '' }; save(picks); paint(); count(); };
    inp.oninput = () => { if (picks[id]) { picks[id].note = inp.value; save(picks); } };
    row.append(b, inp); meta.append(row); paint();
  });

  // occasion filter
  const occRow = document.querySelector('.occ-row');
  let active = 'all';
  const mk = (id, label) => {
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = label; b.dataset.o = id;
    b.onclick = () => { active = id; apply(); }; occRow.append(b); return b;
  };
  if (occRow) {
    mk('all', 'Tất cả');
    mk('picked', '★ Đã chọn');
    OCC.forEach((o) => { if (cards.some((c) => (c.dataset.occ || '').split(/\s+/).includes(o.id))) mk(o.id, o.label); });
  }
  function apply() {
    occRow?.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', b.dataset.o === active));
    cards.forEach((c) => {
      const occ = (c.dataset.occ || '').split(/\s+/);
      c.hidden = !(active === 'all' || (active === 'picked' ? !!picks[c.dataset.id] : occ.includes(active)));
    });
  }
  apply();

  // export
  const btn = document.querySelector('.picks-btn');
  const dlg = document.querySelector('dialog.picks');
  function count() { if (btn) btn.textContent = `Lựa chọn (${Object.keys(picks).length})`; }
  count();
  btn?.addEventListener('click', () => {
    const out = Object.entries(picks).map(([id, v]) => ({ id, ...v }));
    dlg.querySelector('pre').textContent = JSON.stringify(out, null, 2) || '[]';
    dlg.showModal();
  });
  dlg?.querySelector('[data-copy]')?.addEventListener('click', () => navigator.clipboard?.writeText(dlg.querySelector('pre').textContent));
  dlg?.querySelector('[data-clear]')?.addEventListener('click', () => { if (confirm('Xoá hết lựa chọn?')) { picks = {}; save(picks); location.reload(); } });
})();
