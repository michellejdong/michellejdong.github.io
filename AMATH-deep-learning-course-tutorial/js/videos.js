/* Videos at the end of each unit's notes (data/videos.js). Each video is a card: a 16:9 poster, the title, channel and
   length, and a line on what it shows and how it fits the unit. A video plays inside the page only where YouTube allows
   it: the page has to be served over http or https (YouTube refuses to play in a page opened straight from a file) and
   must not sit inside another site's frame (the Claude viewer blocks frames from other sites, and remote pictures).
   Everywhere else the poster and the button open the video on YouTube, and the poster shows the title instead of the
   video's own picture. */
(() => {
  'use strict';
  const A = window.App, h = A.h, inline = A.inline;
  const framed = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  const canPlay = () => /^https?:$/.test(location.protocol) && !framed;
  const watchUrl = (v) => 'https://www.youtube.com/watch?v=' + v.id + (v.start ? '&t=' + v.start + 's' : '');
  const plain = (t) => String(t).replace(/\$([^$]*)\$/g, '$1').replace(/\*/g, '');
  const note = () => canPlay() ? 'Play a video here, or open it on YouTube.'
    : framed ? 'In this viewer the videos open on YouTube, because it does not let a page play videos from other sites. To play them inside the page, open the site from the zip with the small web server described in its README.'
      : 'The videos open on YouTube, because YouTube does not play inside a page opened straight from a file. To play them here, start the small web server described in README.md and open the address it prints.';
  const card = (v) => {
    const label = h('span', { class: 'vp-label' }, h('span', { class: 'vp-by' }, v.by), v.len ? h('span', { class: 'vp-len' }, v.len) : null);
    const poster = h('a', { class: 'vposter', href: watchUrl(v), rel: 'noopener', target: framed ? null : '_blank', 'aria-label': 'Watch on YouTube: ' + plain(v.title) + ', ' + v.by },
      h('span', { class: 'vp-title', 'aria-hidden': 'true' }, plain(v.title)), h('span', { class: 'vp-play', 'aria-hidden': 'true' }), label);
    if (canPlay()) { const img = h('img', { alt: '', loading: 'lazy', decoding: 'async', src: 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg' });
      img.addEventListener('error', () => img.remove()); img.addEventListener('load', () => { if (img.naturalWidth < 200) img.remove(); else poster.classList.add('has-img'); }); poster.prepend(img); }
    const media = h('div', { class: 'vmedia' }, poster);
    const play = canPlay() ? h('button', { type: 'button', class: 'btn sm pri', onclick: () => {
      media.replaceChildren(h('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0' + (v.start ? '&start=' + v.start : ''), title: plain(v.title),
        allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }));
      play.remove(); } }, 'Play here') : null;
    return h('article', { class: 'vcard' }, media, h('div', { class: 'vbody' }, h('h3', { class: 'vt' }, h('a', { href: watchUrl(v), rel: 'noopener', target: framed ? null : '_blank' }, inline(v.title))),
      h('p', { class: 'vby' }, v.by + (v.len ? ', ' + v.len : '') + (v.kind ? '. ' + v.kind : '')), h('p', { class: 'vwhat' }, inline(v.what)),
      h('div', { class: 'vbtns' }, play, h('a', { class: 'btn sm', href: watchUrl(v), rel: 'noopener', target: framed ? null : '_blank' }, 'Open on YouTube')))); };
  /* the section at the end of a unit's notes, or null for a unit without videos */
  A.videoSection = (u) => { const list = (A.videos || {})[u.id]; if (!list || !list.length) return null;
    return h('section', { class: 'videos', id: 'sec-videos', 'data-noterms': '' }, h('h2', null, 'Watch: the ideas of Unit ' + u.n + ' explained visually'),
      h('p', { class: 'small muted' }, note()), h('div', { class: 'vgrid' }, list.map(card))); };
})();
