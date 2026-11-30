/* Project detail template: used for every project (existing case-study pages keep their own routes and are linked from here). */
(() => {
  'use strict';
  const RH = window.RH, { cfg, catalog, $, esc, icon, byId, extAttrs, toneColor, fmtDate } = RH;
  function boot() {
    RH.mountChrome('projects');
    const id = new URLSearchParams(location.search).get('id'), p = byId(id), root = $('#detail');
    if (!p) {
      document.title = 'Project not found | River Hine';
      const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m);
      root.innerHTML = `<div class="empty"><p class="eyebrow">404</p><h1 class="title" style="font:560 2.4rem/1.1 var(--font)">That project isn’t in the catalog.</h1><p>It may have moved or isn’t public. Browse everything that is.</p><a class="btn btn--primary" href="Projects.html">All projects ${icon('arrow')}</a></div>`;
      return;
    }
    document.title = `${p.title} | River Hine`;
    const desc = document.querySelector('meta[name="description"]'); if (desc) desc.content = p.summary || '';
    const accent = toneColor(p) || 'var(--gold)', media = RH.mediaFor(p), cover = p.cover || p.thumb;
    const facts = [...(p.details || []), ['Year', p.year], ['Listed status', p.status], p.portfolioUpdated ? ['Updated in portfolio', fmtDate(p.portfolioUpdated)] : null, p.era ? ['Chapter', p.era] : null].filter(Boolean).filter(x => x[1]);
    const related = catalog.filter(q => q.id !== p.id && (q.categories || []).some(c => (p.categories || []).includes(c))).sort((a, b) => (a.featured || 99) - (b.featured || 99)).slice(0, 3);
    const links = [];
    if (p.page) links.push(`<a class="btn btn--primary" href="${esc(p.page)}">Read the full case study ${icon('arrow')}</a>`);
    (p.links || []).forEach(([label, url]) => links.push(`<a class="${p.page ? 'link' : 'btn btn--glass'}" href="${esc(url)}"${extAttrs(url)}>${esc(label)} ${icon('arrow')}</a>`));
    root.innerHTML = `<a class="back" href="Projects.html">${icon('back')} All projects</a>
      <section class="detail__hero" style="--accent:${accent}">${cover ? `<img class="bg" src="${esc(cover)}" alt="" fetchpriority="high">` : ''}<div class="in">
        <p><span class="chip" style="--accent:${accent}"><i></i>${esc(p.status || 'Project')}</span></p>
        <h1>${esc(p.title)}</h1><p class="flagship__disc" style="color:${accent}">${esc(p.discipline || '')}</p><p class="lede" style="color:var(--ivory-70)">${esc(p.summary || '')}</p>
        ${links.length ? `<div class="actions">${links.join('')}</div>` : ''}</div></section>
      <div class="detail__grid">
        <div>${p.description && !p.page ? `<p class="detail__desc">${esc(p.description)}</p>` : ''}${p.note ? `<p class="flagship__note" style="margin-bottom:2rem">${esc(p.note)}</p>` : ''}
          ${media.length ? `<div class="flagship__media"><div class="stage" data-stage></div><div class="stage__cap"><span data-cap></span><span data-count></span></div><div class="thumbs" data-thumbs></div></div>` : '<p class="results">No screenshots or videos are published for this project yet.</p>'}</div>
        <aside class="detail__side" aria-label="Project details">
          ${facts.length ? `<div><h2>Details</h2><dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>` : ''}
          ${p.tags && p.tags.length ? `<div><h2>Technology</h2><ul class="tags">${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
          ${p.timelineCopy ? `<div><h2>In the timeline</h2><p class="flagship__desc">${esc(p.timelineCopy)}</p></div>` : ''}
        </aside>
      </div>
      ${related.length ? `<section class="related"><h2>Related work</h2><div class="cards">${related.map(q => RH.cardHTML(q, { reveal: false })).join('')}</div></section>` : ''}`;
    RH.mountStage(root, p, 11);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
