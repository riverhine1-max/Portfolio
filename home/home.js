/*
 * Portfolio V2 homepage. Builds the page from SITE_CONFIG + the project catalog via the shared core (home/core.js).
 *
 * Debug / preview helpers:
 *   ?flagship=<project-id>   preview another flagship (disable with allowPreviewOverrides:false)
 *   ?film=<seconds>          freeze the background film at a moment (see cinematic.js)
 *   window.RHHome            { config, setFlagship(id), flagship(), film }
 */
(() => {
  'use strict';
  const RH = window.RH, { cfg, catalog, $, $$, esc, icon, byId, projectHref, toneColor, fmtDate, mediaFor, cardHTML, extAttrs, observeReveal } = RH;
  if (!window.SITE_CONFIG) console.warn('[home] SITE_CONFIG missing — using empty defaults.');

  function resolveFlagshipId(override) {
    let id = override || cfg.flagshipProjectId;
    if (!override && cfg.allowPreviewOverrides) { const q = new URLSearchParams(location.search).get('flagship'); if (q && byId(q)) id = q; }
    if (byId(id)) return id;
    const fallback = RH.featuredOrder()[0] || catalog[0];
    if (id) console.warn(`[home] flagshipProjectId "${id}" not found or not eligible — falling back to "${fallback && fallback.id}".`);
    return fallback ? fallback.id : null;
  }
  let flagshipId = resolveFlagshipId();

  const featuredProjects = () => {
    const w = cfg.work || {};
    let list = Array.isArray(w.featuredProjectIds) ? w.featuredProjectIds.map(byId).filter(Boolean) : RH.featuredOrder();
    if (w.excludeFlagshipFromFeatured !== false) list = list.filter(p => p.id !== flagshipId);
    return list.slice(0, w.featuredCount || 4);
  };
  const recentProjects = () => {
    const rank = p => (p.portfolioUpdated ? Date.parse(p.portfolioUpdated) : -Infinity);
    return catalog.filter(p => p.portfolioUpdated).slice().sort((a, b) => (rank(b) - rank(a)) || ((a.featured || 99) - (b.featured || 99))).slice(0, (cfg.work || {}).recentCount || 5);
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
    const bg = cfg.background || {}, scene = (bg.scenes || []).find(s => s.id === bg.initial);
    if (scene && scene.id !== 'horizon') {
      const pic = $('.hero__media picture');
      if (pic) pic.innerHTML = `<source media="(max-aspect-ratio: 1/1)" srcset="${esc(scene.srcMobile || scene.src)}"><source media="(max-width: 1400px)" srcset="${esc(scene.src1280 || scene.src)}"><img class="hero__poster" src="${esc(scene.src)}" width="1672" height="941" alt="" decoding="async">`;
    }
  }

  /* ---------- Sections ---------- */
  const secHead = (eyebrow, title, lede) => `<header class="sec-head" data-reveal><p class="eyebrow">${esc(eyebrow)}</p>${title ? `<h2>${title}</h2>` : ''}${lede ? `<p class="lede">${esc(lede)}</p>` : ''}</header>`;

  function flagshipHTML(p) {
    const media = mediaFor(p);
    const details = (p.details || []).slice(0, 3).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    const links = [];
    if (p.page) links.push(`<a class="btn btn--primary" href="${esc(p.page)}">Read the case study ${icon('arrow')}</a>`); else links.push(`<a class="btn btn--primary" href="${esc(RH.detailHref(p))}">View the project ${icon('arrow')}</a>`);
    (p.links || []).forEach(([label, url]) => links.push(`<a class="link" href="${esc(url)}"${extAttrs(url)}>${esc(label)}${icon('arrow')}</a>`));
    const brand = p.brand && p.brand.icon ? `<div class="flagship__brand"><img src="${esc(p.brand.icon)}" alt="" width="54" height="54"></div>` : '';
    return `<div class="wrap">
      ${secHead('Flagship project', '', '')}
      <div class="flagship__grid${media.length ? '' : ' flagship__grid--solo'}">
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
        ${media.length ? `<div class="flagship__media" data-reveal data-d=".12s"><div class="stage" data-stage></div><div class="stage__cap"><span data-cap></span><span data-count></span></div><div class="thumbs" data-thumbs></div></div>` : ''}
      </div>
    </div>`;
  }
  function renderFlagship(el) {
    const p = byId(flagshipId);
    if (!p) return false;                       // no eligible project: the section is hidden, not faked
    el.innerHTML = flagshipHTML(p);
    el.style.setProperty('--accent', toneColor(p) || 'var(--gold)');
    el.setAttribute('aria-labelledby', 'flagship-title');
    RH.mountStage(el, p);
  }

  function renderBuilding(el) {
    const b = cfg.building || {}, re = new RegExp(b.statusPattern || 'in development|pre-production|prototype|research', 'i');
    let list = Array.isArray(b.ids) ? b.ids.map(byId).filter(Boolean) : catalog.filter(p => re.test(p.status || ''));
    list = list.filter(p => p.id !== flagshipId).slice(0, b.max || 4);
    if (!list.length) return false;
    el.innerHTML = `<div class="wrap"><header class="sec-head" data-reveal><p class="eyebrow">Currently building</p><h2 id="building-title">What’s in progress.</h2></header>
      <ul class="building">${list.map(p => { const href = projectHref(p); return `<li data-reveal style="--accent:${toneColor(p) || 'var(--gold)'}"><a href="${esc(href)}"><span class="card__status"><i></i>${esc(p.status || '')}</span><strong>${esc(p.title)}</strong><span class="type">${esc(p.discipline || '')}</span>${icon('arrow')}</a></li>`; }).join('')}</ul>
      <p class="recent__note">Based on each project’s listed status.</p></div>`;
    el.setAttribute('aria-labelledby', 'building-title');
  }

  function renderWork(el) {
    const feat = featuredProjects(), recent = recentProjects();
    el.innerHTML = `<div class="wrap">
      <header class="sec-head sec-head__row" data-reveal><div style="display:grid;gap:1rem;max-width:40rem"><p class="eyebrow">Selected work</p><h2 id="work-title">Software, AI automation, and games.</h2></div><a class="link" href="Projects.html">All ${catalog.length} projects ${icon('arrow')}</a></header>
      ${feat.length ? `<div class="cards">${feat.map(p => cardHTML(p)).join('')}</div>` : ''}
      <div class="actions" style="margin-top:1.5rem"><a class="link" href="Projects.html?collection=labs">Explore experiments ${icon('arrow')}</a><a class="link" href="Projects.html?collection=other">Other work ${icon('arrow')}</a></div>
      ${recent.length ? `<div class="recent" data-reveal><h3>Recently updated</h3><ol>${recent.map(p => { const href = projectHref(p); return `<li><a href="${esc(href)}"><time datetime="${esc(p.portfolioUpdated)}">${esc(fmtDate(p.portfolioUpdated))}</time><strong>${esc(p.title)}</strong><span class="type">${esc(p.discipline || p.status || '')}</span>${icon('arrow')}</a></li>`; }).join('')}</ol><p class="recent__note">Dates are when each project was last updated in this portfolio, taken from the repository history.</p></div>` : ''}
    </div>`;
    el.setAttribute('aria-labelledby', 'work-title');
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
    const feats = cfg.showPlanned ? `<div class="planned" data-reveal>${(cfg.features || []).map(x => x.href ? `<a class="feature" href="${esc(x.href)}"><small>${esc(x.tag || 'Available')}</small><b>${esc(x.title)}</b><p>${esc(x.text)}</p><span class="card__cta">${esc(x.cta || 'Open')} ${icon('arrow')}</span></a>` : `<div><small>Planned · not available yet</small><b>${esc(x.title)}</b><p>${esc(x.text)}</p></div>`).join('')}</div>` : '';
    el.innerHTML = `<div class="wrap"><div class="about">
      ${po ? `<figure class="portrait" data-reveal><img src="${esc(po.src)}" width="${po.width}" height="${po.height}" alt="${esc(po.alt)}" loading="lazy" decoding="async"></figure>` : ''}
      <div class="about__copy" data-reveal data-d=".1s"><p class="eyebrow">About</p><h2 class="title" id="about-title">${esc(a.heading || '')}</h2>${(a.paragraphs || []).map(t => `<p>${esc(t)}</p>`).join('')}${facts ? `<dl class="facts">${facts}</dl>` : ''}<div class="actions">${links}</div></div>
    </div>${feats}</div>`;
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
      const el = document.createElement('section'); el.className = `section section--${s.id}` + (s.id === 'flagship' ? ' flagship' : ''); el.id = s.id; el.dataset.section = s.id;
      main.appendChild(el); if (fn(el) === false) el.remove();
    });
    observeReveal(main);
    const first = $('#sections > section'), cue = $('.hero__cue'); if (cue && first) cue.setAttribute('href', '#' + first.id);
  }

  /* ---------- Cinematic film ---------- */
  function startFilm() {
    const hero = $('.hero'), canvas = $('#hero-canvas'), bg = cfg.background || {}, intensity = (cfg.animation && cfg.animation.intensity) || 'cinematic';
    const btn = $('[data-film-toggle]'), name = $('[data-scene-name]'), ticksBox = $('.hero__ticks');
    if (ticksBox) ticksBox.innerHTML = (bg.scenes || []).map(() => '<i></i>').join('');
    const tickEls = $$('.hero__ticks i');
    if (!window.RHCinematic || !canvas || bg.mode === 'static' || !(bg.scenes || []).length) { if (btn) btn.hidden = true; return null; }
    const film = RHCinematic.create({
      hero, canvas, scenes: bg.scenes, initial: bg.initial, mode: bg.mode, intensity,
      onScene: (i, s) => { if (name && s) name.textContent = s.name; tickEls.forEach((t, k) => t.style.setProperty('--p', k === i ? 1 : 0)); },
      onState: playing => { if (!btn) return; btn.setAttribute('aria-pressed', String(!playing)); $('span', btn).textContent = playing ? 'Pause' : 'Play'; btn.setAttribute('aria-label', playing ? 'Pause background film' : 'Play background film'); btn.querySelector('svg path').setAttribute('d', RH.ICONS[playing ? 'pause' : 'play']); }
    });
    if (btn) { if (film.disabled) btn.hidden = true; btn.addEventListener('click', () => film.toggle()); }
    if (film.disabled && name) { const s = (bg.scenes || []).find(x => x.id === bg.initial) || bg.scenes[0]; name.textContent = s.name; }
    return film;
  }

  function boot() {
    bindHero(); RH.mountChrome('home'); renderSections();
    window.RHHome = {
      config: cfg,
      flagship: () => flagshipId,
      setFlagship(id) { flagshipId = resolveFlagshipId(id); renderSections(); return flagshipId; }
    };
    window.RHHome.film = startFilm();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
