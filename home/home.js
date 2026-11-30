/*
 * Portfolio V2 homepage renderer.
 * Reads window.SITE_CONFIG (home/site-config.js) and window.PROJECTS (projects.js)
 * and builds the page. Nothing here is tied to a specific project, colour or order.
 *
 * Debug / preview helpers:
 *   ?flagship=<project-id>   preview another flagship (disable with allowPreviewOverrides:false)
 *   ?film=<seconds>          freeze the background film at a moment (see cinematic.js)
 *   window.RHHome            { config, setFlagship(id), flagship() }
 */
(() => {
  'use strict';
  const DEFAULT_CFG = { sections: [], nav: { primary: [], secondary: [], more: [] }, work: {}, profile: {}, links: {}, branding: { colors: {} }, identity: {}, background: {}, animation: {} };
  const cfg = Object.assign({}, DEFAULT_CFG, window.SITE_CONFIG || {});
  if (!window.SITE_CONFIG) console.warn('[home] SITE_CONFIG missing — using empty defaults.');
  /* Only published, public records are eligible for the homepage. Records without a `visibility`
     field (all of V1's) are public. Future values: 'unlisted' | 'private' | 'draft' | 'archived' are excluded. */
  const catalog = (Array.isArray(window.PROJECTS) ? window.PROJECTS : []).filter(p => !p.visibility || p.visibility === 'public');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isExt = u => /^https?:\/\//i.test(u);
  const extAttrs = u => (isExt(u) ? ' target="_blank" rel="noopener noreferrer"' : '');

  /* ---------- Icons ---------- */
  const ICONS = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    briefcase: 'M3 8h18v12H3zM9 8V5h6v3M3 13h18', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.5-6 8-6s8 2 8 6',
    mail: 'M3 6h18v12H3zM3 7l9 7 9-7', play: 'M8 5l11 7-11 7z', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 118 0v3',
    more: 'M5 12h.01M12 12h.01M19 12h.01', arrow: 'M5 12h14M13 6l6 6-6 6', pause: 'M8 5v14M16 5v14', film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4'
  };
  const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[n] || ''}"/></svg>`;
  const solidPlay = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4v16l13-8z"/></svg>';

  /* ---------- Branding → CSS variables ---------- */
  (function applyBranding() {
    const root = document.documentElement.style, c = (cfg.branding && cfg.branding.colors) || {};
    ['obsidian', 'charcoal', 'graphite', 'gold', 'ivory'].forEach(k => c[k] && root.setProperty('--' + k, c[k]));
    if (cfg.branding && cfg.branding.fonts && cfg.branding.fonts.body) root.setProperty('--font', cfg.branding.fonts.body);
    const intensity = (cfg.animation && cfg.animation.intensity) || 'cinematic';
    if (cfg.animation && cfg.animation.reveal !== false && intensity !== 'off' && !reduced.matches) document.documentElement.classList.add('anim');
  })();

  /* ---------- Project data helpers (reuse the existing catalog) ---------- */
  const byId = id => catalog.find(p => p.id === id);
  const projectHref = p => p.page || (p.links && p.links[0] && p.links[0][1]) || `WorkSample.html#${p.id}`;
  const projectCta = p => (p.page ? 'View case study' : (p.links && p.links[0] ? p.links[0][0] : 'View in archive'));
  const toneColor = p => ((cfg.branding && cfg.branding.toneColors) || {})[p.tone] || '';
  const fmtDate = iso => { const d = new Date(iso + 'T00:00:00Z'); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };

  function resolveFlagshipId(override) {
    let id = override || cfg.flagshipProjectId;
    if (!override && cfg.allowPreviewOverrides) { const q = new URLSearchParams(location.search).get('flagship'); if (q && byId(q)) id = q; }
    if (byId(id)) return id;
    const fallback = catalog.filter(p => p.featured).sort((a, b) => a.featured - b.featured)[0] || catalog[0];
    if (id) console.warn(`[home] flagshipProjectId "${id}" not found in projects.js — falling back to "${fallback && fallback.id}".`);
    return fallback ? fallback.id : null;
  }
  let flagshipId = resolveFlagshipId();

  const featuredProjects = () => {
    const w = cfg.work || {};
    let list = Array.isArray(w.featuredProjectIds) ? w.featuredProjectIds.map(byId).filter(Boolean) : catalog.filter(p => p.featured).sort((a, b) => a.featured - b.featured);
    if (w.excludeFlagshipFromFeatured !== false) list = list.filter(p => p.id !== flagshipId);
    return list.slice(0, w.featuredCount || 4);
  };
  const recentProjects = () => {
    const rank = p => (p.portfolioUpdated ? Date.parse(p.portfolioUpdated) : -Infinity);
    return catalog.filter(p => p.portfolioUpdated).slice().sort((a, b) => (rank(b) - rank(a)) || ((a.featured || 99) - (b.featured || 99))).slice(0, (cfg.work || {}).recentCount || 5);
  };
  const mediaFor = p => {
    const m = (p.media || []).map(x => ({ type: x.type === 'video' ? 'video' : 'image', src: x.src, poster: x.poster || x.thumbnail || x.src, thumb: x.thumbnail || x.poster || x.src, alt: x.alt || p.title }));
    if (!m.length && p.cover) m.push({ type: 'image', src: p.cover, poster: p.cover, thumb: p.thumb || p.cover, alt: p.coverAlt || p.title });
    return m;
  };

  /* ---------- Hero bindings (hero markup is static HTML so it paints without waiting for JS) ---------- */
  function bindHero() {
    const id = cfg.identity || {};
    const set = (sel, txt) => { const e = $(sel); if (e && txt) e.textContent = txt; };
    set('[data-bind="intro"]', id.intro); set('[data-bind="headline"]', id.headline);
    if (id.roles && id.roles.length) set('[data-bind="roles"]', id.roles.join('. ') + '.');
    const p = $('[data-bind="primaryCta"]'), s = $('[data-bind="secondaryCta"]');
    if (p && id.primaryCta) { $('[data-label]', p).textContent = id.primaryCta.label; p.setAttribute('href', id.primaryCta.href); }
    if (s && id.secondaryCta) { s.textContent = id.secondaryCta.label; s.setAttribute('href', id.secondaryCta.href); }
    const em = cfg.branding && cfg.branding.emblem, img = $('.hero__emblem');
    if (em && img) { img.src = em.src; img.width = em.width; img.height = em.height; img.alt = em.alt || ''; }
    // Opening background poster follows config.background.initial
    const bg = cfg.background || {}, scene = (bg.scenes || []).find(s => s.id === bg.initial);
    if (scene && scene.id !== 'horizon') {
      const pic = $('.hero__media picture');
      if (pic) pic.innerHTML = `<source media="(max-aspect-ratio: 1/1)" srcset="${esc(scene.srcMobile || scene.src)}"><source media="(max-width: 1400px)" srcset="${esc(scene.src1280 || scene.src)}"><img class="hero__poster" src="${esc(scene.src)}" width="1672" height="941" alt="" decoding="async">`;
    }
  }

  /* ---------- Navigation ---------- */
  function navItem(n) { return n.soon ? '' : `<a class="nav__link" href="${esc(n.href)}"${n.id === 'home' ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`; }
  function renderNav() {
    const nav = cfg.nav || {}, em = (cfg.branding && cfg.branding.emblem) || {};
    const brand = `<a class="nav__brand" href="index.html" aria-label="${esc(cfg.site && cfg.site.name)} — home"><img src="${esc(em.src)}" width="${em.width || 540}" height="${em.height || 315}" alt=""></a>`;
    const soon = (nav.secondary || []).map(n => `<button type="button" class="nav__soon${n.discreet ? ' nav__soon--discreet' : ''}" data-soon="${esc(n.note || n.label + ' is coming soon.')}" aria-label="${esc(n.label)} — coming soon">${n.discreet ? icon(n.icon) : `<span>${esc(n.label)}</span><small>Soon</small>`}</button>`).join('');
    $('#site-nav').innerHTML = `<nav class="nav glass" aria-label="Primary">${brand}<div class="nav__links">${(nav.primary || []).map(navItem).join('')}</div><span class="nav__sep" aria-hidden="true"></span>${soon}</nav>
      <a class="mbrand glass" href="index.html" aria-label="${esc(cfg.site && cfg.site.name)} — home"><img src="${esc(em.src)}" width="${em.width || 540}" height="${em.height || 315}" alt=""></a>`;
    const dockItems = (nav.primary || []).map(n => `<a href="${esc(n.href)}"${n.id === 'home' ? ' aria-current="page"' : ''}>${icon(n.icon)}<span>${esc(n.label)}</span></a>`).join('');
    $('#site-dock').innerHTML = `<nav class="dock glass" aria-label="Mobile">${dockItems}<button type="button" data-more aria-haspopup="dialog">${icon('more')}<span>More</span></button></nav>`;
    const sheetItems = (nav.secondary || []).map(n => `<li><button type="button" class="sheet__item" data-soon="${esc(n.note || n.label + ' is coming soon.')}">${esc(n.label)}<small>Coming soon</small></button></li>`).join('')
      + (nav.more || []).map(n => `<li><a href="${esc(n.href)}">${esc(n.label)}${icon('arrow')}</a></li>`).join('')
      + (cfg.links && cfg.links.github ? `<li><a href="${esc(cfg.links.github)}" target="_blank" rel="noopener noreferrer">GitHub${icon('arrow')}</a></li>` : '');
    $('#site-sheet').innerHTML = `<dialog class="sheet" aria-label="More destinations"><h2>More</h2><ul>${sheetItems}</ul><button type="button" class="sheet__close" data-close>Close</button></dialog>`;
    const dlg = $('dialog.sheet'), more = $('[data-more]');
    more.addEventListener('click', () => (dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '')));
    $('[data-close]', dlg).addEventListener('click', () => (dlg.close ? dlg.close() : dlg.removeAttribute('open')));
    dlg.addEventListener('click', e => { if (e.target === dlg && dlg.close) dlg.close(); });
    // "Soon" items are honest: they only explain, never navigate.
    let timer;
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-soon]'); if (!b) return;
      const t = $('#toast'); t.textContent = b.dataset.soon; t.classList.add('is-on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('is-on'), 2800);
    });
    const navEl = $('.nav'); const onScroll = () => navEl.classList.toggle('is-scrolled', scrollY > 40);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- Sections ---------- */
  const secHead = (eyebrow, title, lede, extra = '') => `<header class="sec-head" data-reveal><p class="eyebrow">${esc(eyebrow)}</p>${title ? `<h2>${title}</h2>` : ''}${lede ? `<p class="lede">${esc(lede)}</p>` : ''}${extra}</header>`;

  function flagshipHTML(p) {
    if (!p) return '';
    const accent = toneColor(p), media = mediaFor(p);
    const details = (p.details || []).slice(0, 3).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    const links = [];
    if (p.page) links.push(`<a class="btn btn--primary" href="${esc(p.page)}">Read the case study ${icon('arrow')}</a>`);
    (p.links || []).forEach(([label, url]) => links.push(`<a class="link" href="${esc(url)}"${extAttrs(url)}>${esc(label)}${icon('arrow')}</a>`));
    const brand = p.brand && p.brand.icon ? `<div class="flagship__brand"><img src="${esc(p.brand.icon)}" alt="" width="54" height="54"></div>` : '';
    return `<div class="wrap">
      ${secHead('Flagship project', '', '')}
      <div class="flagship__grid${mediaFor(p).length ? '' : ' flagship__grid--solo'}">
        <div class="flagship__info" data-reveal>
          ${brand}
          <p><span class="chip"><i></i>${esc(p.status || 'Project')}</span></p>
          <h2 id="flagship-title">${esc(p.title)}</h2>
          <p class="flagship__disc">${esc(p.discipline || '')}</p>
          <p class="flagship__desc">${esc(p.summary || p.description || '')}</p>
          ${p.note ? `<p class="flagship__note">${esc(p.note)}</p>` : ''}
          ${details ? `<dl class="facts">${details}</dl>` : ''}
          ${p.tags && p.tags.length ? `<ul class="tags" aria-label="Technology and skills">${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
          <div class="actions">${links.join('')}</div>
        </div>
        ${mediaFor(p).length ? `<div class="flagship__media" data-reveal data-d=".12s">
          <div class="stage" data-stage></div>
          <div class="stage__cap"><span data-cap></span><span data-count></span></div>
          <div class="thumbs" data-thumbs></div>
        </div>` : ''}
      </div>
    </div>`;
  }
  function wireFlagship(root, p) {
    const media = mediaFor(p), stage = $('[data-stage]', root), cap = $('[data-cap]', root), count = $('[data-count]', root), thumbs = $('[data-thumbs]', root);
    if (!stage || !media.length) return;
    const MAX = 7; let cur = 0;
    const show = i => {
      cur = (i + media.length) % media.length; const m = media[cur];
      stage.innerHTML = '';
      const poster = document.createElement('img'); poster.src = m.type === 'video' ? m.poster : m.src; poster.alt = m.type === 'video' ? '' : m.alt; poster.decoding = 'async'; poster.loading = cur === 0 ? 'eager' : 'lazy';
      if (m.type !== 'video') { const bg = document.createElement('img'); bg.className = 'stage__bg'; bg.alt = ''; bg.setAttribute('aria-hidden', 'true'); bg.src = m.thumb || m.src; stage.appendChild(bg); }
      stage.appendChild(poster);
      if (m.type === 'video') {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'stage__play'; b.setAttribute('aria-label', 'Play video: ' + m.alt); b.innerHTML = `<span>${solidPlay}</span>`;
        b.addEventListener('click', () => { const v = document.createElement('video'); v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'metadata'; v.poster = m.poster; v.src = m.src; v.setAttribute('aria-label', m.alt); stage.innerHTML = ''; stage.appendChild(v); v.play().catch(() => {}); });
        stage.appendChild(b);
      }
      if (media.length > 1) {
        stage.insertAdjacentHTML('beforeend', `<button type="button" class="stage__nav stage__nav--prev glass" aria-label="Previous"> ${icon('arrow')}</button><button type="button" class="stage__nav stage__nav--next glass" aria-label="Next">${icon('arrow')}</button>`);
        $('.stage__nav--prev', stage).addEventListener('click', () => show(cur - 1)); $('.stage__nav--next', stage).addEventListener('click', () => show(cur + 1));
      }
      cap.textContent = m.alt; count.textContent = media.length > 1 ? `${cur + 1} / ${media.length}` : '';
      $$('.thumb', thumbs).forEach((t, k) => t.setAttribute('aria-current', String(k === cur)));
    };
    if (media.length > 1) {
      thumbs.innerHTML = media.slice(0, MAX).map((m, i) => `<button type="button" class="thumb" aria-label="Show: ${esc(m.alt)}"><img src="${esc(m.thumb)}" alt="" loading="lazy" decoding="async">${m.type === 'video' ? solidPlay : ''}</button>`).join('')
        + (media.length > MAX && p.page ? `<a class="thumbs__more" href="${esc(p.page)}">+${media.length - MAX} more in the case study</a>` : '');
      $$('.thumb', thumbs).forEach((t, i) => t.addEventListener('click', () => show(i)));
      root.addEventListener('keydown', e => { if (e.target.closest('video')) return; if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
    } else thumbs.remove();
    show(0);
  }
  function renderFlagship(sectionEl) {
    const p = byId(flagshipId);
    if (!p) return false;                       // no eligible project: the section is hidden, not faked
    sectionEl.innerHTML = flagshipHTML(p);
    sectionEl.style.setProperty('--accent', (p && toneColor(p)) || 'var(--gold)');
    sectionEl.setAttribute('aria-labelledby', 'flagship-title');
    if (p) { wireFlagship(sectionEl, p); observeReveal(sectionEl); }
  }

  const cardHTML = p => {
    const accent = toneColor(p), href = projectHref(p);
    return `<a class="card" href="${esc(href)}"${extAttrs(href)} data-reveal style="--accent:${accent || 'var(--gold)'}">
      ${p.thumb || p.cover ? `<div class="card__img"><img src="${esc(p.thumb || p.cover)}" alt="${esc(p.coverAlt || '')}" width="800" height="500" loading="lazy" decoding="async" style="${p.focus ? 'object-position:' + esc(p.focus) : ''}"></div>` : `<div class="card__img card__img--art" aria-hidden="true">${esc(p.title)}</div>`}
      <div class="card__body"><div class="card__meta"><span class="card__status"><i></i>${esc(p.status || '')}</span><span>${esc(p.year || '')}</span></div>
        <h3>${esc(p.title)}</h3><p>${esc(p.summary || '')}</p>
        ${p.tags && p.tags.length ? `<ul class="tags">${p.tags.slice(0, 3).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <span class="card__cta">${esc(projectCta(p))} ${icon('arrow')}</span></div></a>`;
  };
  function renderWork(el) {
    const feat = featuredProjects(), recent = recentProjects();
    el.innerHTML = `<div class="wrap">
      <header class="sec-head sec-head__row" data-reveal><div style="display:grid;gap:1rem;max-width:40rem"><p class="eyebrow">Selected work</p><h2 id="work-title">Games, systems, and websites.</h2></div><a class="link" href="WorkSample.html">All ${catalog.length} projects ${icon('arrow')}</a></header>
      ${feat.length ? `<div class="cards">${feat.map(cardHTML).join('')}</div>` : ''}
      ${recent.length ? `<div class="recent" data-reveal><h3>Recently updated</h3><ol>${recent.map(p => { const href = projectHref(p); return `<li><a href="${esc(href)}"${extAttrs(href)}><time datetime="${esc(p.portfolioUpdated)}">${esc(fmtDate(p.portfolioUpdated))}</time><strong>${esc(p.title)}</strong><span class="type">${esc(p.discipline || p.status || '')}</span>${icon('arrow')}</a></li>`; }).join('')}</ol><p class="recent__note">Dates are when each project was last updated in this portfolio, taken from the repository history.</p></div>` : ''}
    </div>`;
    el.setAttribute('aria-labelledby', 'work-title');
  }

  function renderBuilding(el) {
    const b = cfg.building || {}, re = new RegExp(b.statusPattern || 'in development|pre-production|prototype|research', 'i');
    let list = Array.isArray(b.ids) ? b.ids.map(byId).filter(Boolean) : catalog.filter(p => re.test(p.status || ''));
    list = list.filter(p => p.id !== flagshipId).slice(0, b.max || 4);
    if (!list.length) return false;
    el.innerHTML = `<div class="wrap"><header class="sec-head" data-reveal><p class="eyebrow">Currently building</p><h2 id="building-title">What’s in progress.</h2></header>
      <ul class="building">${list.map(p => { const href = projectHref(p); return `<li data-reveal style="--accent:${toneColor(p) || 'var(--gold)'}"><a href="${esc(href)}"${extAttrs(href)}><span class="card__status"><i></i>${esc(p.status || '')}</span><strong>${esc(p.title)}</strong><span class="type">${esc(p.discipline || '')}</span>${icon('arrow')}</a></li>`; }).join('')}</ul>
      <p class="recent__note">Based on each project’s listed status.</p></div>`;
    el.setAttribute('aria-labelledby', 'building-title');
  }

  function renderExperience(el) {
    const pr = cfg.profile || {};
    const jobs = (pr.experience || []).map(e => `<div class="entry"><small>${esc(e.period)}</small><b>${esc(e.role)}</b><p>${esc(e.summary)}</p></div>`).join('');
    const edu = (pr.education || []).map(e => `<div class="entry"><small>${esc(e.period)}</small><b>${esc(e.school)}</b><p>${esc(e.place)}</p></div>`).join('');
    const acc = (pr.accomplishments || []).map(a => `<div class="entry"><small>${esc(a.year)}</small><b>${esc(a.title)}</b><p>${esc(a.text)}</p></div>`).join('');
    const certs = (pr.certifications || []).map(c => `<li><span>${esc(c.name)}</span><time>${esc(c.date)}</time></li>`).join('');
    el.innerHTML = `<div class="wrap">
      ${secHead('Experience & achievements', 'Practice, proof, and the fundamentals.', 'Verified from my résumé and credentials. Nothing here is padded.')}
      <div class="cols" data-reveal>
        <div><h3>Experience</h3>${jobs}${edu ? `<h3 style="margin-top:2rem">Education</h3>${edu}` : ''}</div>
        <div><h3>Accomplishments</h3>${acc}</div>
        <div><h3>${(pr.certifications || []).length} certifications</h3><ul class="certs">${certs}</ul></div>
      </div>
      ${(pr.skills || []).length ? `<div class="skills" data-reveal><h3>Skills</h3><ul class="tags">${pr.skills.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
      <div class="exp__foot" data-reveal><a class="link" href="Resume.html">Full résumé ${icon('arrow')}</a><a class="link" href="${esc(pr.certificationsHref || 'Certifications.html')}">Credential details ${icon('arrow')}</a></div>
    </div>`;
    el.classList.add('section--alt'); el.setAttribute('aria-labelledby', 'experience-title');
    $('.sec-head h2', el).id = 'experience-title';
  }

  function renderAbout(el) {
    const pr = cfg.profile || {}, a = pr.about || {}, po = pr.portrait;
    const facts = (a.facts || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    const links = (a.links || []).map(l => l.primary ? `<a class="btn btn--glass" href="${esc(l.href)}">${esc(l.label)} ${icon('arrow')}</a>` : `<a class="link" href="${esc(l.href)}">${esc(l.label)}${icon('arrow')}</a>`).join('');
    const planned = cfg.showPlanned ? `<div class="planned" data-reveal>${(cfg.planned || []).map(x => `<div><small>Planned · not available yet</small><b>${esc(x.title)}</b><p>${esc(x.text)}</p></div>`).join('')}</div>` : '';
    el.innerHTML = `<div class="wrap"><div class="about">
      ${po ? `<figure class="portrait" data-reveal><img src="${esc(po.src)}" width="${po.width}" height="${po.height}" alt="${esc(po.alt)}" loading="lazy" decoding="async"></figure>` : ''}
      <div class="about__copy" data-reveal data-d=".1s"><p class="eyebrow">About</p><h2 class="title" id="about-title">${esc(a.heading || '')}</h2>${(a.paragraphs || []).map(t => `<p>${esc(t)}</p>`).join('')}${facts ? `<dl class="facts">${facts}</dl>` : ''}<div class="actions">${links}</div></div>
    </div>${planned}</div>`;
    el.setAttribute('aria-labelledby', 'about-title');
  }

  function renderContact(el) {
    const l = cfg.links || {}, pr = cfg.profile || {};
    el.innerHTML = `<div class="wrap"><p class="eyebrow">Contact</p><h2 id="contact-title">Let’s build something.</h2><p class="lede">Internships, collaborations on games and websites, or an interesting idea.</p>
      <div class="contact__row">${l.email ? `<a class="btn btn--primary" href="mailto:${esc(l.email)}">${esc(l.email)}</a>` : ''}<a class="btn btn--glass" href="Contact.html">Contact page ${icon('arrow')}</a>${l.github ? `<a class="btn btn--glass" href="${esc(l.github)}" target="_blank" rel="noopener noreferrer">GitHub ${icon('arrow')}</a>` : ''}</div>
      ${pr.status ? `<p class="contact__status"><i></i>${esc(pr.status)} · ${esc(pr.location || '')}</p>` : ''}</div>`;
    el.classList.add('contact'); el.setAttribute('aria-labelledby', 'contact-title');
  }

  const RENDERERS = { flagship: renderFlagship, building: renderBuilding, work: renderWork, experience: renderExperience, about: renderAbout, contact: renderContact };

  function renderSections() {
    const main = $('#sections'); main.innerHTML = '';
    (cfg.sections || []).forEach(s => {
      if (!s || s.enabled === false) return;
      const fn = RENDERERS[s.id]; if (!fn) { console.warn(`[home] Unknown section id "${s.id}" in SITE_CONFIG.sections — skipped.`); return; }
      const el = document.createElement('section'); el.className = `section section--${s.id}` + (s.id === 'flagship' ? ' flagship' : ''); el.id = s.id === 'work' ? 'work' : s.id; el.dataset.section = s.id;
      main.appendChild(el); if (fn(el) === false) el.remove();
    });
    observeReveal(main);
    const first = $('#sections > section'), cue = $('.hero__cue'); if (cue && first) cue.setAttribute('href', '#' + first.id);
  }

  /* ---------- Footer ---------- */
  function renderFooter() {
    const nav = cfg.nav || {}, l = cfg.links || {}, em = (cfg.branding && cfg.branding.emblem) || {}, f = cfg.footer || {}, yr = new Date().getFullYear(), start = (cfg.site && cfg.site.startYear) || yr;
    $('#site-footer').innerHTML = `<footer class="footer"><div class="wrap"><div class="footer__grid">
      <div class="footer__lead"><img src="${esc(em.src)}" width="${em.width}" height="${em.height}" alt="${esc(em.alt || '')}"><b>${esc((cfg.site && cfg.site.name) || '')}</b><p>${esc(f.tagline || '')}</p></div>
      <nav aria-label="Footer"><h2>Navigate</h2><ul>${(nav.primary || []).map(n => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join('')}</ul></nav>
      <div><h2>Explore</h2><ul>${(nav.more || []).map(n => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join('')}${(nav.secondary || []).map(n => `<li><span class="soon">${esc(n.label)}<small>Soon</small></span></li>`).join('')}</ul></div>
      <div><h2>Elsewhere</h2><ul>${l.github ? `<li><a href="${esc(l.github)}" target="_blank" rel="noopener noreferrer">GitHub</a></li>` : ''}${l.email ? `<li><a href="mailto:${esc(l.email)}">${esc(l.email)}</a></li>` : ''}<li><span class="soon">${esc((cfg.profile && cfg.profile.location) || '')}</span></li></ul></div>
    </div><div class="footer__base"><span>© ${start < yr ? start + '–' : ''}${yr} ${esc((cfg.site && cfg.site.name) || '')}. All rights reserved.</span><span>${esc(f.note || '')}</span></div></div></footer>`;
  }

  /* ---------- Reveal ---------- */
  let io;
  function observeReveal(root) {
    const items = $$('[data-reveal]:not(.is-in)', root);
    if (!document.documentElement.classList.contains('anim') || !('IntersectionObserver' in window)) { items.forEach(e => e.classList.add('is-in')); return; }
    io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    items.forEach(e => { const d = e.dataset.d; if (d) e.style.setProperty('--d', d); io.observe(e); });
  }

  /* ---------- Cinematic film ---------- */
  function startFilm() {
    const hero = $('.hero'), canvas = $('#hero-canvas'), bg = cfg.background || {}, intensity = (cfg.animation && cfg.animation.intensity) || 'cinematic';
    const btn = $('[data-film-toggle]'), name = $('[data-scene-name]'), ticks = $$('.hero__ticks i'), ticksBox = $('.hero__ticks');
    if (ticksBox) ticksBox.innerHTML = (bg.scenes || []).map(() => '<i></i>').join('');
    const tickEls = $$('.hero__ticks i');
    if (!window.RHCinematic || !canvas || bg.mode === 'static' || !(bg.scenes || []).length) { if (btn) btn.hidden = true; return null; }
    const film = RHCinematic.create({
      hero, canvas, scenes: bg.scenes, initial: bg.initial, mode: bg.mode, intensity,
      onScene: (i, s) => { if (name && s) name.textContent = s.name; tickEls.forEach((t, k) => t.style.setProperty('--p', k === i ? 1 : 0)); },
      onState: playing => { if (!btn) return; btn.setAttribute('aria-pressed', String(!playing)); $('span', btn).textContent = playing ? 'Pause' : 'Play'; btn.setAttribute('aria-label', playing ? 'Pause background film' : 'Play background film'); btn.querySelector('svg path').setAttribute('d', ICONS[playing ? 'pause' : 'play']); }
    });
    if (btn) { if (film.disabled) btn.hidden = true; btn.addEventListener('click', () => film.toggle()); }
    if (film.disabled && name) { const s = (bg.scenes || []).find(x => x.id === bg.initial) || bg.scenes[0]; name.textContent = s.name; }
    return film;
  }

  /* ---------- Boot ---------- */
  function boot() {
    document.documentElement.classList.add('js');
    bindHero(); renderNav(); renderSections(); renderFooter();
    window.RHHome = {
      config: cfg,
      flagship: () => flagshipId,
      setFlagship(id) { flagshipId = resolveFlagshipId(id); renderSections(); return flagshipId; }
    };
    window.RHHome.film = startFilm();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
