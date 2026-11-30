/* Digital business card: a real vCard download and a QR code for the verified portfolio URL. Only verified details are included. */
(() => {
  'use strict';
  const RH = window.RH, { cfg, $, esc, icon } = RH;
  const fold = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  function vcard() {
    const l = cfg.links || {}, name = (cfg.site && cfg.site.name) || 'River Hine', parts = name.split(' '), last = parts.pop(), first = parts.join(' ');
    const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${fold(name)}`, `N:${fold(last)};${fold(first)};;;`, `TITLE:${fold(((cfg.identity && cfg.identity.roles) || []).join(', '))}`];
    if (l.email) lines.push(`EMAIL;TYPE=INTERNET:${l.email}`);
    if (cfg.site && cfg.site.url) lines.push(`URL:${cfg.site.url}`);
    if (l.github) lines.push(`URL:${l.github}`);
    lines.push('END:VCARD'); return lines.join('\r\n') + '\r\n';
  }
  function boot() {
    RH.mountChrome('');
    const l = cfg.links || {}, em = cfg.branding.emblem, url = (cfg.site && cfg.site.url) || location.href.split('?')[0], name = (cfg.site && cfg.site.name) || '';
    document.title = `Digital business card | ${name}`;
    let qr = '';
    try { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 4, scalable: true, alt: `QR code for ${url}`, title: 'QR code' }); } catch (e) { qr = ''; }
    $('#card').innerHTML = `<a class="back" href="index.html">${icon('back')} Home</a>
      <article class="vcard" aria-label="Digital business card">
        <img class="emb" src="${esc(em.src)}" width="${em.width}" height="${em.height}" alt="${esc(em.alt || 'RH emblem')}">
        <div><h1>${esc(name)}</h1><p class="roles">${esc(((cfg.identity && cfg.identity.roles) || []).join(' · '))}</p></div>
        <div class="btns"><button class="btn btn--primary" type="button" id="save">Save contact ${icon('download')}</button><button class="btn btn--glass" type="button" id="share">Share ${icon('share')}</button></div>
        <ul>
          <li><a href="${esc(url)}"><span><small>Portfolio</small>${esc(url.replace(/^https?:\/\//, ''))}</span>${icon('arrow')}</a></li>
          ${l.github ? `<li><a href="${esc(l.github)}" target="_blank" rel="noopener noreferrer"><span><small>GitHub</small>${esc(l.github.replace(/^https?:\/\//, ''))}</span>${icon('arrow')}</a></li>` : ''}
          ${l.email ? `<li><a href="mailto:${esc(l.email)}"><span><small>Email</small>${esc(l.email)}</span>${icon('arrow')}</a></li>` : ''}
        </ul>
        ${qr ? `<div class="qrwrap"><div class="qr">${qr}</div><p class="qrcap" style="margin-top:.9rem">Scan to open this portfolio. The saved contact includes only the name, title, email and the links above.</p></div>` : ''}
      </article>`;
    $('#save').addEventListener('click', () => {
      const blob = new Blob([vcard()], { type: 'text/vcard;charset=utf-8' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name.replace(/\s+/g, '-') + '.vcf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      RH.toast('Contact file downloaded.');
    });
    $('#share').addEventListener('click', async () => {
      const data = { title: name, text: `${name} — ${((cfg.identity && cfg.identity.roles) || []).join('. ')}.`, url };
      try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(url); RH.toast('Link copied.'); } } catch (e) { if (e && e.name !== 'AbortError') RH.toast('Sharing isn’t available here. The link is shown above.'); }
    });
    window.RHCard = { vcard };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
