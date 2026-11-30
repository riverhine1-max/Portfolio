/* Showcase mode: immersive, full-screen walk through the catalog (or a collection). Keyboard, swipe, autoplay with pause, optional fullscreen. */
(() => {
  'use strict';
  const RH = window.RH, { cfg, catalog, $, esc, icon, toneColor } = RH;
  const $$ = s => [...document.querySelectorAll(s)];
  const params = new URLSearchParams(location.search), cols = RH.collections();
  let collection = cols.some(c => c.id === params.get('collection')) ? params.get('collection') : 'all';
  const sc = cfg.showcase || {}, SECONDS = sc.autoplaySeconds || 9;
  let slides = [], idx = 0, playing = !RH.reduced.matches, elapsed = 0, last = 0, raf = 0;
  const fsOK = !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);

  function build() {
    const c = cols.find(x => x.id === collection);
    const list = catalog.filter(p => RH.inCollection(p, c)).sort((a, b) => (a.featured || 99) - (b.featured || 99) || (b.timeline || 0) - (a.timeline || 0));
    const em = cfg.branding.emblem, bg0 = ((cfg.background.scenes || [])[0] || {}).src1280 || '';
    const intro = sc.includeIntro !== false ? `<section class="slide slide--intro" aria-roledescription="slide" aria-label="Introduction"><div class="slide__bg">${bg0 ? `<img src="${esc(bg0)}" alt="">` : ''}</div><div class="slide__in"><img class="emb" src="${esc(em.src)}" width="${em.width}" height="${em.height}" alt="${esc(em.alt || '')}"><p class="eyebrow">Showcase${c && c.id !== 'all' ? ' · ' + esc(c.name) : ''}</p><h2>${esc((cfg.identity && cfg.identity.headline) || 'Selected work')}</h2><p class="sum">${list.length} project${list.length === 1 ? '' : 's'}. Use the arrow keys, swipe, or the controls below.</p></div></section>` : '';
    const body = list.map((p, i) => {
      const img = p.cover || p.thumb, href = RH.projectHref(p), tone = toneColor(p) || 'var(--gold)';
      return `<section class="slide" aria-roledescription="slide" aria-label="${esc(p.title)}" style="--accent:${tone}"><div class="slide__bg">${img ? `<img src="${esc(img)}" alt="" ${i < 1 ? '' : 'loading="lazy"'} decoding="async" style="${p.focus ? 'object-position:' + esc(p.focus) : ''}">` : ''}</div>
        <div class="slide__in"><p><span class="chip" style="--accent:${tone}"><i></i>${esc(p.status || '')}</span></p><h2>${esc(p.title)}</h2><p class="flagship__disc" style="color:${tone}">${esc(p.discipline || '')}</p><p class="sum">${esc(p.summary || '')}</p>
        ${p.tags && p.tags.length ? `<ul class="tags">${p.tags.slice(0, 5).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <div class="actions"><a class="btn btn--primary" href="${esc(href)}">${esc(RH.projectCta(p))} ${icon('arrow')}</a></div></div></section>`;
    }).join('');
    $('#slides').innerHTML = intro + body;
    slides = $$('.slide');
    show(0, true);
  }

  function show(i, first) {
    if (!slides.length) return;
    idx = (i + slides.length) % slides.length; elapsed = 0;
    slides.forEach((s, k) => { const on = k === idx; s.classList.toggle('is-on', on); s.setAttribute('aria-hidden', String(!on)); if (on) s.removeAttribute('inert'); else s.setAttribute('inert', ''); });
    const img = slides[idx].querySelector('img'); if (img && img.loading === 'lazy') img.loading = 'eager';
    const nxt = slides[(idx + 1) % slides.length].querySelector('img'); if (nxt && nxt.loading === 'lazy') nxt.loading = 'eager';
    $('#count').textContent = `${idx + 1} / ${slides.length}`;
    if (!first) $('#count').setAttribute('aria-label', `Slide ${idx + 1} of ${slides.length}: ${slides[idx].getAttribute('aria-label')}`);
  }
  function setPlaying(v) {
    playing = v; const b = $('#play'); b.setAttribute('aria-pressed', String(!v)); b.setAttribute('aria-label', v ? 'Pause autoplay' : 'Play autoplay');
    b.querySelector('path').setAttribute('d', RH.ICONS[v ? 'pause' : 'play']); last = 0; if (v) kick(); else $('#prog').style.setProperty('--p', 0);
  }
  function frame(now) {
    raf = 0; const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
    const run = playing && !document.hidden;
    if (run) { elapsed += dt; if (elapsed >= SECONDS) show(idx + 1); }
    $('#prog').style.setProperty('--p', playing ? (elapsed / SECONDS).toFixed(3) : 0);
    if (run) raf = requestAnimationFrame(frame); else last = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  function boot() {
    RH.mountChrome('');
    // The showcase is an immersive page of its own: hide the site chrome, keep Exit + controls.
    ['site-nav', 'site-dock', 'site-sheet', 'site-footer'].forEach(id => { const e = document.getElementById(id); if (e) e.hidden = true; });
    $('#collection').innerHTML = cols.map(c => `<option value="${esc(c.id)}"${c.id === collection ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
    $('#collection').addEventListener('change', e => { collection = e.target.value; const u = new URL(location.href); if (collection === 'all') u.searchParams.delete('collection'); else u.searchParams.set('collection', collection); history.replaceState(null, '', u); build(); });
    $('#prev').addEventListener('click', () => show(idx - 1)); $('#next').addEventListener('click', () => show(idx + 1));
    $('#play').addEventListener('click', () => setPlaying(!playing));
    const fs = $('#fs');
    if (fsOK) { fs.hidden = false; fs.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => RH.toast('Full screen isn’t available in this browser.')))); }
    document.addEventListener('keydown', e => {
      if (/input|select|textarea/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
      else if (e.key === ' ' && !/^(button|a)$/i.test(e.target.tagName)) { e.preventDefault(); setPlaying(!playing); }
      else if (e.key.toLowerCase() === 'f' && fsOK) fs.click();
      else if (e.key === 'Escape' && !document.fullscreenElement) $('#exit').click();
    });
    let x0 = null, y0 = 0; const stage = $('#main');
    stage.addEventListener('pointerdown', e => { if (e.target.closest('a,button,select')) return; x0 = e.clientX; y0 = e.clientY; });
    stage.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(idx + (dx < 0 ? 1 : -1)); });
    document.addEventListener('visibilitychange', () => { last = 0; kick(); });
    build(); setPlaying(playing); document.title = 'Showcase | River Hine';
    stage.focus({ preventScroll: true });
    window.RHShowcase = { get index() { return idx; }, get playing() { return playing; }, get count() { return slides.length; }, show };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
