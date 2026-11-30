/* Projects library: search, collections, status filter, sort, grid/compact view. State is mirrored to the URL so any view can be shared. */
(() => {
  'use strict';
  const RH = window.RH, { cfg, catalog, $, esc, icon } = RH;
  const params = new URLSearchParams(location.search);
  const cols = RH.collections(), groups = cfg.statusGroups || [];
  const state = { q: params.get('q') || '', collection: params.get('collection') || 'all', status: params.get('status') || 'all', sort: params.get('sort') || 'featured', view: params.get('view') === 'list' ? 'list' : 'grid' };
  if (!cols.some(c => c.id === state.collection)) state.collection = 'all';
  if (!groups.some(g => g.id === state.status) && state.status !== 'other') state.status = 'all';
  if (!['featured', 'updated', 'name'].includes(state.sort)) state.sort = 'featured';

  const seen = new Set(); const items = catalog.filter(p => !seen.has(p.id) && seen.add(p.id));     // no duplicate records
  const hay = p => [p.title, p.summary, p.discipline, p.status, p.year, (p.tags || []).join(' '), (p.categories || []).join(' ')].join(' ').toLowerCase();
  const matches = (p, ignoreCollection) => {
    const c = cols.find(c => c.id === state.collection);
    if (!ignoreCollection && !RH.inCollection(p, c)) return false;
    if (state.status !== 'all' && RH.statusGroupOf(p) !== state.status) return false;
    const terms = state.q.toLowerCase().split(/\s+/).filter(Boolean); const h = hay(p);
    return terms.every(t => h.includes(t));
  };
  const rank = p => (p.portfolioUpdated ? Date.parse(p.portfolioUpdated) : -Infinity);
  const sorters = {
    featured: (a, b) => (a.featured || 99) - (b.featured || 99) || (b.timeline || 0) - (a.timeline || 0),
    updated: (a, b) => rank(b) - rank(a) || (a.featured || 99) - (b.featured || 99),
    name: (a, b) => a.title.localeCompare(b.title)
  };

  function syncUrl() {
    const u = new URLSearchParams();
    if (state.q) u.set('q', state.q); if (state.collection !== 'all') u.set('collection', state.collection); if (state.status !== 'all') u.set('status', state.status);
    if (state.sort !== 'featured') u.set('sort', state.sort); if (state.view === 'list') u.set('view', 'list');
    history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
  }

  function renderChips() {
    $('#collections').innerHTML = cols.map(c => `<button type="button" class="chip-btn" data-c="${esc(c.id)}" aria-pressed="${c.id === state.collection}">${esc(c.name)} <span aria-hidden="true" style="opacity:.6">${items.filter(p => matches(p, true) && RH.inCollection(p, c)).length}</span><span class="sr-only"> (${items.filter(p => matches(p, true) && RH.inCollection(p, c)).length} projects)</span></button>`).join('');
  }
  function render() {
    const list = items.filter(p => matches(p)).sort(sorters[state.sort]);
    const grid = $('#grid'); grid.className = 'cards' + (state.view === 'list' ? ' is-compact' : '');
    grid.innerHTML = list.map(p => RH.cardHTML(p, { reveal: false })).join('');
    $('#empty').hidden = list.length > 0; grid.hidden = list.length === 0;
    $('#results').textContent = list.length ? `${list.length} of ${items.length} projects` : 'No matching projects';
    renderChips();
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
    syncUrl();
  }

  function boot() {
    RH.mountChrome('projects');
    const lib = cfg.library || {}; if (lib.heading) $('[data-lib-heading]').textContent = lib.heading; $('[data-lib-lede]').textContent = lib.lede || '';
    $('#status').innerHTML = `<option value="all">All statuses</option>` + groups.map(g => `<option value="${esc(g.id)}">${esc(g.label)}</option>`).join('') + (items.some(p => RH.statusGroupOf(p) === 'other') ? '<option value="other">Other</option>' : '');
    $('#status').value = state.status; $('#sort').value = state.sort; $('#q').value = state.q;
    let t; $('#q').addEventListener('input', e => { state.q = e.target.value; clearTimeout(t); t = setTimeout(render, 120); });
    $('#status').addEventListener('change', e => { state.status = e.target.value; render(); });
    $('#sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
    $('#collections').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { state.collection = b.dataset.c; render(); } });
    document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { state.view = b.dataset.view; render(); }));
    $('#clear').addEventListener('click', () => { Object.assign(state, { q: '', collection: 'all', status: 'all' }); $('#q').value = ''; $('#status').value = 'all'; render(); });
    render();
    document.title = (state.collection !== 'all' ? (cols.find(c => c.id === state.collection) || {}).name + ' · ' : '') + 'Projects | River Hine';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
