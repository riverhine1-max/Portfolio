/*
 * Portfolio V2 — shared core. Loaded by every V2 page (home, library, project, showcase, card).
 * Provides: config + catalog access, safe HTML helpers, icons, project helpers, media stage,
 * project cards, the floating navigation / mobile dock / footer, toast and the ⌘K palette.
 * Everything is driven by window.SITE_CONFIG (home/site-config.js) and window.PROJECTS (projects.js).
 */
(() => {
  'use strict';
  const cfg = Object.assign({ nav: { primary: [], secondary: [], more: [] }, work: {}, profile: {}, links: {}, branding: { colors: {} }, identity: {}, background: {}, animation: {}, site: {}, footer: {} }, window.SITE_CONFIG || {});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isExt = u => /^https?:\/\//i.test(u);
  const extAttrs = u => (isExt(u) ? ' target="_blank" rel="noopener noreferrer"' : '');

  /* ---------- Icons ---------- */
  const ICONS = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    briefcase: 'M3 8h18v12H3zM9 8V5h6v3M3 13h18', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.5-6 8-6s8 2 8 6',
    mail: 'M3 6h18v12H3zM3 7l9 7 9-7', play: 'M8 5l11 7-11 7z', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 118 0v3',
    more: 'M5 12h.01M12 12h.01M19 12h.01', arrow: 'M5 12h14M13 6l6 6-6 6', pause: 'M8 5v14M16 5v14',
    search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4', close: 'M6 6l12 12M18 6L6 18', expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
    list: 'M4 6h16M4 12h16M4 18h16', download: 'M12 4v11M7 11l5 5 5-5M5 20h14', share: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7', back: 'M19 12H5M11 6l-6 6 6 6'
  };
  const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[n] || ''}"/></svg>`;
  const solidPlay = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4v16l13-8z"/></svg>';

  /* ---------- Branding → CSS variables ---------- */
  (function applyBranding() {
    const root = document.documentElement; root.classList.add('js');
    const c = (cfg.branding && cfg.branding.colors) || {};
    ['obsidian', 'charcoal', 'graphite', 'gold', 'ivory'].forEach(k => c[k] && root.style.setProperty('--' + k, c[k]));
    if (cfg.branding && cfg.branding.fonts && cfg.branding.fonts.body) root.style.setProperty('--font', cfg.branding.fonts.body);
    const intensity = (cfg.animation && cfg.animation.intensity) || 'cinematic';
    if (cfg.animation && cfg.animation.reveal !== false && intensity !== 'off' && !reduced.matches) root.classList.add('anim');
  })();

  /* ---------- Catalog (only published, public records are eligible) ---------- */
  const catalog = (Array.isArray(window.PROJECTS) ? window.PROJECTS : []).filter(p => !p.visibility || p.visibility === 'public');
  const byId = id => catalog.find(p => p.id === id);
  /* Existing case-study pages keep their routes; projects without one get the shared detail template. */
  const detailHref = p => `Project.html?id=${encodeURIComponent(p.id)}`;
  const projectHref = p => p.page || detailHref(p);
  const projectCta = p => (p.page ? 'View case study' : 'View project');
  const toneColor = p => ((cfg.branding && cfg.branding.toneColors) || {})[p.tone] || '';
  const fmtDate = iso => { const d = new Date(iso + 'T00:00:00Z'); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };
  const mediaFor = p => {
    const m = (p.media || []).map(x => ({ type: x.type === 'video' ? 'video' : 'image', src: x.src, poster: x.poster || x.thumbnail || x.src, thumb: x.thumbnail || x.poster || x.src, alt: x.alt || p.title }));
    if (!m.length && p.cover) m.push({ type: 'image', src: p.cover, poster: p.cover, thumb: p.thumb || p.cover, alt: p.coverAlt || p.title });
    return m;
  };
  const featuredOrder = () => catalog.filter(p => p.featured).sort((a, b) => a.featured - b.featured);
  const collections = () => (cfg.collections || []).filter(c => c && c.enabled !== false);
  const inCollection = (p, c) => !c || !c.filter || ((!c.filter.categories || c.filter.categories.some(k => (p.categories || []).includes(k))) && (!c.filter.ids || c.filter.ids.includes(p.id)));
  const statusGroupOf = p => { const gs = cfg.statusGroups || []; const g = gs.find(g => new RegExp(g.match, 'i').test(p.status || '')); return g ? g.id : 'other'; };

  /* ---------- Cards ---------- */
  const cardHTML = (p, opts = {}) => {
    const href = projectHref(p), accent = toneColor(p);
    return `<a class="card" href="${esc(href)}" ${opts.reveal === false ? '' : 'data-reveal'} data-id="${esc(p.id)}" style="--accent:${accent || 'var(--gold)'}">
      ${p.thumb || p.cover ? `<div class="card__img"><img src="${esc(p.thumb || p.cover)}" alt="${esc(p.coverAlt || '')}" width="800" height="500" loading="lazy" decoding="async" style="${p.focus ? 'object-position:' + esc(p.focus) : ''}"></div>` : `<div class="card__img card__img--art" aria-hidden="true">${esc(p.title)}</div>`}
      <div class="card__body"><div class="card__meta"><span class="card__status"><i></i>${esc(p.status || '')}</span><span>${esc(p.year || '')}</span></div>
        <h3>${esc(p.title)}</h3><p>${esc(p.summary || '')}</p>
        ${p.tags && p.tags.length ? `<ul class="tags">${p.tags.slice(0, 3).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <span class="card__cta">${esc(projectCta(p))} ${icon('arrow')}</span></div></a>`;
  };

  /* ---------- Media stage (screenshots + videos, no fabricated media) ---------- */
  function mountStage(root, p, max = 7) {
    const media = mediaFor(p), stage = $('[data-stage]', root), cap = $('[data-cap]', root), count = $('[data-count]', root), thumbs = $('[data-thumbs]', root);
    if (!stage || !media.length) return;
    let cur = 0;
    const show = i => {
      cur = (i + media.length) % media.length; const m = media[cur];
      stage.innerHTML = '';
      if (m.type !== 'video') { const bg = document.createElement('img'); bg.className = 'stage__bg'; bg.alt = ''; bg.setAttribute('aria-hidden', 'true'); bg.src = m.thumb || m.src; stage.appendChild(bg); }
      const poster = document.createElement('img'); poster.src = m.type === 'video' ? m.poster : m.src; poster.alt = m.type === 'video' ? '' : m.alt; poster.decoding = 'async'; poster.loading = cur === 0 ? 'eager' : 'lazy';
      stage.appendChild(poster);
      if (m.type === 'video') {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'stage__play'; b.setAttribute('aria-label', 'Play video: ' + m.alt); b.innerHTML = `<span>${solidPlay}</span>`;
        b.addEventListener('click', () => { const v = document.createElement('video'); v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'metadata'; v.poster = m.poster; v.src = m.src; v.setAttribute('aria-label', m.alt); stage.innerHTML = ''; stage.appendChild(v); v.play().catch(() => {}); });
        stage.appendChild(b);
      }
      if (media.length > 1) {
        stage.insertAdjacentHTML('beforeend', `<button type="button" class="stage__nav stage__nav--prev glass" aria-label="Previous">${icon('arrow')}</button><button type="button" class="stage__nav stage__nav--next glass" aria-label="Next">${icon('arrow')}</button>`);
        $('.stage__nav--prev', stage).addEventListener('click', () => show(cur - 1)); $('.stage__nav--next', stage).addEventListener('click', () => show(cur + 1));
      }
      if (cap) cap.textContent = m.alt; if (count) count.textContent = media.length > 1 ? `${cur + 1} / ${media.length}` : '';
      if (thumbs) $$('.thumb', thumbs).forEach((t, k) => t.setAttribute('aria-current', String(k === cur)));
    };
    if (thumbs) {
      if (media.length > 1) {
        thumbs.innerHTML = media.slice(0, max).map(m => `<button type="button" class="thumb" aria-label="Show: ${esc(m.alt)}"><img src="${esc(m.thumb)}" alt="" loading="lazy" decoding="async">${m.type === 'video' ? solidPlay : ''}</button>`).join('')
          + (media.length > max ? `<a class="thumbs__more" href="${esc(p.page || detailHref(p))}">+${media.length - max} more${p.page ? ' in the case study' : ''}</a>` : '');
        $$('.thumb', thumbs).forEach((t, i) => t.addEventListener('click', () => show(i)));
        root.addEventListener('keydown', e => { if (e.target.closest('video') || /input|textarea|select/i.test(e.target.tagName)) return; if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
      } else thumbs.remove();
    }
    show(0);
  }

  /* ---------- Reveal ---------- */
  let io;
  function observeReveal(root = document) {
    const items = $$('[data-reveal]:not(.is-in)', root);
    if (!document.documentElement.classList.contains('anim') || !('IntersectionObserver' in window)) { items.forEach(e => e.classList.add('is-in')); return; }
    io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    items.forEach(e => { const d = e.dataset.d; if (d) e.style.setProperty('--d', d); io.observe(e); });
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('is-on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('is-on'), 2800); }

  /* ---------- Navigation, dock, footer ---------- */
  const emblem = () => (cfg.branding && cfg.branding.emblem) || { src: 'Images/brand/rh-orbital.webp', width: 540, height: 315, alt: 'RH' };
  const isCurrent = (n, current) => n.id === current;

  function mountChrome(current) {
    ['site-nav', 'site-dock', 'site-sheet', 'site-footer'].forEach(id => {
      if (document.getElementById(id)) return;
      const d = document.createElement('div'); d.id = id;
      if (id === 'site-footer') document.body.appendChild(d); else document.body.insertBefore(d, document.body.firstChild);
    });
    if (!$('#toast')) { const t = document.createElement('p'); t.id = 'toast'; t.className = 'toast glass'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    const nav = cfg.nav || {}, em = emblem(), name = (cfg.site && cfg.site.name) || '';
    const link = n => `<a class="nav__link${n.accent ? ' nav__link--accent' : ''}" href="${esc(n.href)}"${isCurrent(n, current) ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`;
    const secondary = (nav.secondary || []).map(n => n.soon
      ? `<button type="button" class="nav__soon${n.discreet ? ' nav__soon--discreet' : ''}" data-soon="${esc(n.note || n.label + ' is coming soon.')}" aria-label="${esc(n.label)} — coming soon">${n.discreet ? icon(n.icon) : `<span>${esc(n.label)}</span><small>Soon</small>`}</button>`
      : link(Object.assign({ accent: true }, n))).join('');
    $('#site-nav').innerHTML = `<nav class="nav glass" aria-label="Primary"><a class="nav__brand" href="index.html" aria-label="${esc(name)} — home"><img src="${esc(em.src)}" width="${em.width}" height="${em.height}" alt=""></a><div class="nav__links">${(nav.primary || []).map(link).join('')}</div><span class="nav__sep" aria-hidden="true"></span>${secondary}<button type="button" class="nav__icon" data-palette aria-label="Search (Ctrl K)" title="Search · Ctrl/⌘ K">${icon('search')}</button></nav>
      <a class="mbrand glass" href="index.html" aria-label="${esc(name)} — home"><img src="${esc(em.src)}" width="${em.width}" height="${em.height}" alt=""></a>
      <button type="button" class="mbrand mbrand--search glass" data-palette aria-label="Search">${icon('search')}</button>`;
    $('#site-dock').innerHTML = `<nav class="dock glass" aria-label="Mobile">${(nav.primary || []).map(n => `<a href="${esc(n.href)}"${isCurrent(n, current) ? ' aria-current="page"' : ''}>${icon(n.icon)}<span>${esc(n.label)}</span></a>`).join('')}<button type="button" data-more aria-haspopup="dialog">${icon('more')}<span>More</span></button></nav>`;
    const sheetItems = (nav.secondary || []).map(n => n.soon ? `<li><button type="button" class="sheet__item" data-soon="${esc(n.note || n.label + ' is coming soon.')}">${esc(n.label)}<small>Coming soon</small></button></li>` : `<li><a href="${esc(n.href)}">${esc(n.label)}${icon('arrow')}</a></li>`).join('')
      + (nav.more || []).map(n => `<li><a href="${esc(n.href)}">${esc(n.label)}${icon('arrow')}</a></li>`).join('')
      + (cfg.links && cfg.links.github ? `<li><a href="${esc(cfg.links.github)}" target="_blank" rel="noopener noreferrer">GitHub${icon('arrow')}</a></li>` : '');
    $('#site-sheet').innerHTML = `<dialog class="sheet" aria-label="More destinations"><h2>More</h2><ul>${sheetItems}</ul><button type="button" class="sheet__close" data-close>Close</button></dialog>`;
    const dlg = $('dialog.sheet'), more = $('[data-more]');
    more.addEventListener('click', () => (dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '')));
    $('[data-close]', dlg).addEventListener('click', () => (dlg.close ? dlg.close() : dlg.removeAttribute('open')));
    dlg.addEventListener('click', e => { if (e.target === dlg && dlg.close) dlg.close(); });
    document.addEventListener('click', e => { const b = e.target.closest('[data-soon]'); if (b) toast(b.dataset.soon); });
    const navEl = $('.nav'); const onScroll = () => navEl.classList.toggle('is-scrolled', scrollY > 40);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* footer */
    const l = cfg.links || {}, f = cfg.footer || {}, yr = new Date().getFullYear(), start = (cfg.site && cfg.site.startYear) || yr;
    $('#site-footer').innerHTML = `<footer class="footer"><div class="wrap"><div class="footer__grid">
      <div class="footer__lead"><img src="${esc(em.src)}" width="${em.width}" height="${em.height}" alt="${esc(em.alt || '')}"><b>${esc(name)}</b><p>${esc(f.tagline || '')}</p></div>
      <nav aria-label="Footer"><h2>Navigate</h2><ul>${(nav.primary || []).map(n => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join('')}</ul></nav>
      <div><h2>Explore</h2><ul>${(nav.secondary || []).map(n => n.soon ? `<li><span class="soon">${esc(n.label)}<small>Soon</small></span></li>` : `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join('')}${(nav.more || []).map(n => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join('')}</ul></div>
      <div><h2>Elsewhere</h2><ul>${l.github ? `<li><a href="${esc(l.github)}" target="_blank" rel="noopener noreferrer">GitHub</a></li>` : ''}${l.email ? `<li><a href="mailto:${esc(l.email)}">${esc(l.email)}</a></li>` : ''}<li><span class="soon">${esc((cfg.profile && cfg.profile.location) || '')}</span></li></ul></div>
    </div><div class="footer__base"><span>© ${start < yr ? start + '–' : ''}${yr} ${esc(name)}. All rights reserved.</span><span>${esc(f.note || '')}</span></div></div></footer>`;
    mountPalette();
  }

  /* ---------- Command palette / search (Ctrl/⌘ K) ---------- */
  function paletteIndex() {
    const pages = (cfg.search && cfg.search.pages) || [];
    const items = pages.map(p => ({ kind: 'Page', title: p.label, text: p.keywords || '', href: p.href }));
    catalog.forEach(p => items.push({ kind: 'Project', title: p.title, text: [p.discipline, p.status, p.summary, (p.tags || []).join(' '), (p.categories || []).join(' ')].join(' '), href: projectHref(p), sub: p.discipline || p.status || '' }));
    return items;
  }
  function mountPalette() {
    if ($('#palette')) return;
    const d = document.createElement('dialog'); d.id = 'palette'; d.className = 'palette'; d.setAttribute('aria-label', 'Search');
    d.innerHTML = `<form method="dialog" class="palette__bar">${icon('search')}<input type="search" id="palette-input" placeholder="Search projects and pages" autocomplete="off" spellcheck="false" aria-controls="palette-list" aria-label="Search projects and pages"><kbd>Esc</kbd></form><ul id="palette-list" role="listbox" aria-label="Results"></ul><p class="palette__hint"><span>↑ ↓ to move</span><span>Enter to open</span></p>`;
    document.body.appendChild(d);
    const input = $('#palette-input', d), list = $('#palette-list', d), index = paletteIndex(); let sel = 0, shown = [];
    const render = () => {
      const q = input.value.trim().toLowerCase(), terms = q.split(/\s+/).filter(Boolean);
      shown = index.map(it => { const t = it.title.toLowerCase(), h = (t + ' ' + it.text.toLowerCase()); if (terms.some(w => !h.includes(w))) return null; let s = 1; if (!q) s = it.kind === 'Page' ? 3 : 1; else { if (t.startsWith(q)) s += 6; else if (t.includes(q)) s += 4; s += terms.filter(w => t.includes(w)).length; } return [s, it]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => x[1]);
      sel = Math.min(sel, Math.max(shown.length - 1, 0));
      list.innerHTML = shown.length ? shown.map((it, i) => `<li role="option" id="pal-${i}" aria-selected="${i === sel}"><a href="${esc(it.href)}"><span class="palette__kind">${esc(it.kind)}</span><span class="palette__title">${esc(it.title)}</span>${it.sub ? `<span class="palette__sub">${esc(it.sub)}</span>` : ''}</a></li>`).join('') : `<li class="palette__empty">No results for “${esc(input.value)}”.</li>`;
      input.setAttribute('aria-activedescendant', shown.length ? 'pal-' + sel : '');
    };
    input.addEventListener('input', () => { sel = 0; render(); });
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); d.close ? d.close() : d.removeAttribute('open'); return; }   // search inputs would otherwise just clear their text
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(shown.length, 1); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(shown.length, 1); render(); }
      else if (e.key === 'Enter' && shown[sel]) { e.preventDefault(); location.href = shown[sel].href; }
    });
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    const open = () => { input.value = ''; sel = 0; render(); d.showModal ? d.showModal() : d.setAttribute('open', ''); input.focus(); };
    document.addEventListener('click', e => { if (e.target.closest('[data-palette]')) open(); });
    document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); d.open ? d.close() : open(); } });
  }

  window.RH = { cfg, catalog, $, $$, esc, isExt, extAttrs, icon, ICONS, solidPlay, byId, detailHref, projectHref, projectCta, toneColor, fmtDate, mediaFor, featuredOrder, collections, inCollection, statusGroupOf, cardHTML, mountStage, observeReveal, toast, mountChrome, reduced };
})();
