/* CS 686 Study Desk, understanding: expandable definitions, the concept map, the glossary, the formula sheet, derivations, search. */
(function () {
  'use strict';
  var A = window.App, C = A.C, D = A.D, h = A.h, btn = A.btn, ic = A.ic, LEC = A.LEC;
  function lower(s) { return String(s).toLowerCase(); }
  function plain(s) { return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\\[()[\]]/g, ' ').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}$^_\\]/g, ' ').replace(/\s+/g, ' ').trim(); }
  A.plain = plain;

  /* ---------- the index of concepts ---------- */
  var T = [], BY = {}, NAME = {}, NB = {}, TP = {};
  (C.topics || []).forEach(function (t) { TP[t[0]] = { id: t[0], name: t[1], part: t[2] }; });
  C.lectures.forEach(function (l) { C.notes[l.id].terms.forEach(function (t, i) { var key = l.id + '_t' + i, x = (C.cx && C.cx[key]) || {}, o = { key: key, term: t[0], l: l, x: x, g: TP[x.g] ? x.g : 'ai', w: x.w || 1 }; T.push(o); BY[key] = o; }); });
  T.forEach(function (o) { [o.term].concat(o.x.al || []).forEach(function (n) { n = lower(n); if (!NAME[n]) NAME[n] = o.key; }); });
  function resolve(r) { return BY[r] ? r : NAME[lower(r)] || null; }
  function link2(a, b) { if (!NB[a]) NB[a] = []; if (NB[a].indexOf(b) < 0) NB[a].push(b); }
  T.forEach(function (o) { (o.x.r || []).forEach(function (r) { var k = resolve(r); if (k && k !== o.key) { link2(o.key, k); link2(k, o.key); } }); });
  T.forEach(function (o) { o.search = lower([o.term].concat(o.x.al || []).join(' ') + ' ' + plain(C.defOf(o.key)) + ' ' + plain(o.x.f) + ' ' + (o.x.e || []).map(function (e) { return e[0]; }).join(' ')); });
  Object.assign(A, { terms: T, termBy: BY, neighbors: NB, topicBy: TP, resolveTerm: resolve });
  function eqOf(o, i) { var e = o.x.e[i], note = (C.eqNote && C.eqNote[o.key + '#' + i]) || []; return { label: e[0], tex: e[1], words: e[2] || note[0] || '', legend: e[3] || note[1] || '' }; }
  A.eqOf = eqOf;
  // the notes of a lecture, cut at their section headings, for finding where a term is used
  var SECS = {};
  function secsOf(lid) { if (!SECS[lid]) SECS[lid] = C.notes[lid].body.split(/<h3>/).slice(1).map(function (p) { var i = p.indexOf('</h3>'); return { title: p.slice(0, i).replace(/<[^>]+>/g, ''), text: lower(p.slice(i + 5).replace(/<[^>]+>/g, ' ')) }; }); return SECS[lid]; }
  A.secsOf = secsOf;
  function findIn(lid, names) { var S = secsOf(lid), i, j; for (i = 0; i < S.length; i++) for (j = 0; j < names.length; j++) if (S[i].text.indexOf(names[j]) >= 0 || lower(S[i].title).indexOf(names[j]) >= 0) return i; return -1; }
  function goSection(lid, i) { return function (e) { if (e) e.preventDefault(); A.go('lec-' + lid, function () { if (A.scrollToSection) A.scrollToSection(i); }); }; }
  A.goSection = goSection;

  function eqBox(q, key) {
    var box = h('div', { class: 'eq' }, key ? h('a', { href: '#' + A.cHash(key), style: 'text-decoration:none' }, h('b', null, q.label)) : h('b', null, q.label), A.tex(q.tex, true));
    if (q.words) box.append(A.html('div', 'say', q.words));
    if (q.legend) box.append(h('ul', { class: 'leg' }, q.legend.split(/;\s+/).map(function (s) { return A.html('li', null, s); })));
    return A.polish(box, 1);
  }
  A.eqBox = eqBox;

  /* ---------- one definition, which opens to show everything known about it ---------- */
  function card(key, opt) {
    opt = opt || {};
    var o = BY[key], x = o.x, l = o.l, d = h('details', { class: 'cc w-' + l.part, id: opt.noId ? null : 'cc-' + key }), body = h('div', { class: 'cb' }), built = false;
    var sum = h('summary', null, h('span', { class: 'tm' }, h('span', { class: 'noacr' }, o.term), x.s ? h('span', { class: 'sy', title: 'Symbol or defining formula' }, A.tex(x.s)) : null), h('span', { class: 'more' }, 'Show'), A.html('span', 'df', C.defOf(key)));
    A.polish(sum, 1); // each definition stands on its own: abbreviations are spelled out afresh in every one
    function pick(k) { return function (e) { if (opt.onPick) { e.preventDefault(); opt.onPick(k); } }; }
    function build() {
      if (built) return; built = true;
      var names = [lower(o.term)].concat((x.al || []).map(lower)), kids = [], where = [], i;
      if (x.al && x.al.length) kids.push(h('p', { class: 'hint' }, 'Also called: ' + x.al.join(', ') + '.'));
      if (x.f) kids.push(h('div', null, h('h4', null, 'Formal statement'), A.html('p', null, x.f)));
      if (x.e && x.e.length) kids.push(h('div', null, h('h4', null, x.e.length === 1 ? 'The equation, and what it says' : 'The equations, and what they say'), x.e.map(function (e, j) { return eqBox(eqOf(o, j)); })));
      if (x.x) kids.push(h('div', null, h('h4', null, 'A simple example'), A.html('p', null, x.x)));
      // where it appears: the notes, other lectures, slides, the textbook, derivations
      i = findIn(l.id, names);
      where.push(h('a', { href: '#lec-' + l.id, onclick: i >= 0 ? goSection(l.id, i) : null }, [ic('pencil'), 'Lecture ' + l.n + (i >= 0 ? ', ' + secsOf(l.id)[i].title : ': ' + l.title)]));
      if (names[0].length >= 5) C.lectures.forEach(function (m) { if (m === l || where.length > 5) return; var j = findIn(m.id, [names[0]]); if (j >= 0) where.push(h('a', { href: '#lec-' + m.id, onclick: goSection(m.id, j) }, [ic('pencil'), 'Lecture ' + m.n + ', ' + secsOf(m.id)[j].title])); });
      var idx = C.slideIdx && C.slideIdx[l.id], seen = {}, n = 0;
      if (idx) idx.titles.forEach(function (t, p) { var lt = lower(t || ''); if (n >= 4 || !lt || seen[lt]) return; if (names.some(function (nm) { return nm.length > 3 ? lt.indexOf(nm) >= 0 : new RegExp('(^|[^a-z])' + nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(lt); })) { seen[lt] = 1; n++; where.push(A.slideLink(l, p + 1, [ic('slides'), 'Slide ' + (p + 1) + ': ' + t])); } });
      (x.b || []).forEach(function (sec) { where.push(A.bookLink(sec)); });
      (C.derive || []).forEach(function (dv) { var txt = lower(dv.title + ' ' + dv.goal); if (dv.lec === l.id && names.some(function (nm) { return nm.length > 3 && txt.indexOf(nm) >= 0; })) where.push(h('a', { href: '#d-' + dv.id }, [ic('steps'), 'Derivation: ' + dv.title])); });
      kids.push(h('div', null, h('h4', null, 'Where it appears'), h('div', { class: 'pills' }, where)));
      var rel = NB[key] || [];
      if (rel.length) kids.push(h('div', null, h('h4', null, 'Connected ideas'), h('div', { class: 'pills' }, rel.map(function (k) { return h('a', { href: '#' + A.cHash(k), class: 'w-' + BY[k].l.part, onclick: pick(k) }, BY[k].term); }))));
      if (!opt.page) kids.push(h('div', { class: 'ctl tight' }, h('a', { class: 'btn sm', href: '#' + A.cHash(key) }, 'Open its own page'), h('a', { class: 'btn sm', href: '#concepts', onclick: function (e) { e.preventDefault(); A.go('concepts', function () { if (A.mapSelect) A.mapSelect(key); }); } }, [ic('map'), 'Show on the map'])));
      body.append.apply(body, kids); A.polish(body, 1);
    }
    d.append(sum, body);
    d.addEventListener('toggle', function () { if (d.open) build(); });
    if (opt.open) { d.open = true; build(); }
    return d;
  }
  A.conceptCard = card;
  A.defList = function (l) {
    var cards = C.notes[l.id].terms.map(function (t, i) { return card(l.id + '_t' + i); }), all = false;
    var box = h('div', null, h('div', { class: 'ctl' }, btn('Open all', function (e) { all = !all; cards.forEach(function (c) { c.open = all; }); e.currentTarget.textContent = all ? 'Close all' : 'Open all'; }, 'sm'), h('a', { class: 'btn sm', href: '#cards' }, [ic('cards'), 'Practice as flashcards']), h('span', { class: 'hint' }, 'Open a definition for its formal statement, equations, an example and where it appears.')), cards);
    return A.polish(box);
  };

  /* ---------- a small picture of one idea and its neighbors ---------- */
  function ego(key, onPick) {
    var NS = 'http://www.w3.org/2000/svg', W = 380, H = 270, cx = W / 2, cy = H / 2, nb = (NB[key] || []).slice(0, 10), svg = document.createElementNS(NS, 'svg');
    function mk(tag, at, text) { var e = document.createElementNS(NS, tag), k; for (k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; return e; }
    function short(s) { return s.length > 24 ? s.slice(0, 22) + '…' : s; }
    function node(x, y, label, cls, k) {
      var t = short(label), w = Math.max(44, t.length * 6.3 + 16), g = mk('g', { class: 'nd ' + cls, tabindex: k ? '0' : null, role: k ? 'link' : null });
      x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x));
      g.append(mk('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12 }), mk('text', { x: x, y: y + 4, 'text-anchor': 'middle' }, t));
      if (k) { var f = function () { if (onPick) onPick(k); else location.hash = A.cHash(k); }; g.addEventListener('click', f); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') f(); }); g.append(mk('title', {}, label)); }
      return g;
    }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', BY[key].term + ' and the ideas connected to it');
    var pts = nb.map(function (k, i) { var a = -Math.PI / 2 + 2 * Math.PI * i / nb.length; return [cx + 140 * Math.cos(a), cy + 105 * Math.sin(a), k]; });
    pts.forEach(function (p) { svg.append(mk('line', { x1: cx, y1: cy, x2: p[0], y2: p[1] })); });
    pts.forEach(function (p) { svg.append(node(p[0], p[1], BY[p[2]].term, '', p[2])); });
    svg.append(node(cx, cy, BY[key].term, 'c', null));
    return h('div', { class: 'ego panel' }, nb.length ? svg : h('p', { class: 'hint', style: 'margin:0' }, 'No connections are recorded for this idea.'));
  }

  A.views.concept = function (key) {
    var o = BY[key], tp = TP[o.g], same = T.filter(function (t) { return t.g === o.g && t !== o; });
    return h('div', { class: 'w-' + o.l.part }, h('p', { class: 'crumbs' }, h('a', { href: '#glossary' }, 'Glossary'), ' / ', h('a', { href: '#concepts' }, tp.name), ' / ', h('a', { href: '#lec-' + o.l.id }, A.lecName(o.l))),
      h('div', { class: 'ph' }, h('h1', null, o.term)),
      h('div', { class: 'atlas' }, h('div', null, card(key, { open: true, page: true, noId: true })),
        h('div', { class: 'cside' }, ego(key), h('div', { class: 'panel' }, h('h4', { style: 'margin-bottom:8px' }, 'More in ' + tp.name), h('div', { class: 'pills' }, same.map(function (t) { return h('a', { href: '#' + A.cHash(t.key) }, t.term); }))),
          h('div', { class: 'ctl tight' }, h('a', { class: 'btn sm', href: '#concepts', onclick: function (e) { e.preventDefault(); A.go('concepts', function () { if (A.mapSelect) A.mapSelect(key); }); } }, [ic('map'), 'Show on the map']), h('a', { class: 'btn sm', href: '#cards' }, [ic('cards'), 'Flashcards'])))));
  };

  /* ---------- the concept map ---------- */
  A.views.concepts = function () {
    var sel = null, tags = {}, cloud = h('div', { class: 'cloud' }), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), wrap = h('div', { class: 'cloudwrap' }, svg, cloud), side = h('div', { class: 'cside' });
    var q = h('input', { type: 'search', id: 'mapq', placeholder: 'Find among ' + T.length + ' concepts' });
    svg.setAttribute('class', 'links'); svg.setAttribute('aria-hidden', 'true');
    C.topics.forEach(function (tp) {
      var list = T.filter(function (t) { return t.g === tp[0]; }).sort(function (a, b) { return b.w - a.w || a.term.localeCompare(b.term); }); if (!list.length) return;
      var lecs = []; list.forEach(function (t) { if (lecs.indexOf(t.l.n) < 0) lecs.push(t.l.n); });
      cloud.append(h('section', { class: 'topic w-' + tp[2] }, h('header', null, tp[1], h('small', null, list.length + ' ideas, lecture ' + lecs.join(', '))),
        h('div', { class: 'tags' }, list.map(function (t) { return (tags[t.key] = h('button', { type: 'button', class: 'tg w' + t.w, 'data-k': t.key, onclick: function () { select(sel === t.key ? null : t.key); } }, t.term)); }))));
    });
    function lines() {
      while (svg.firstChild) svg.firstChild.remove();
      if (!sel || !wrap.isConnected) return;
      var base = wrap.getBoundingClientRect(), a = tags[sel].getBoundingClientRect(), ax = a.left + a.width / 2 - base.left, ay = a.top + a.height / 2 - base.top;
      (NB[sel] || []).forEach(function (k) {
        var b = tags[k].getBoundingClientRect(), bx = b.left + b.width / 2 - base.left, by = b.top + b.height / 2 - base.top, mx = (ax + bx) / 2 + (by - ay) * 0.12, my = (ay + by) / 2 - (bx - ax) * 0.12;
        var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + bx.toFixed(1) + ' ' + by.toFixed(1)); svg.append(p);
      });
    }
    function panel() {
      if (!sel) {
        var hubs = T.slice().sort(function (a, b) { return (NB[b.key] || []).length - (NB[a.key] || []).length; }).slice(0, 10);
        side.replaceChildren(h('div', { class: 'panel' }, h('h2', { style: 'font-size:1.15rem;margin-bottom:6px' }, 'Pick any idea'), h('p', { class: 'hint', style: 'margin:0 0 10px' }, 'Its definition opens here, with its symbol, equations, an example, where it appears in the lectures, slides and textbook, and lines to the ideas it depends on. Larger words matter more.'),
          h('h4', { style: 'margin-bottom:6px' }, 'The most connected ideas'), h('div', { class: 'pills' }, hubs.map(function (t) { return h('button', { type: 'button', onclick: function () { select(t.key); } }, t.term); }))));
        return;
      }
      side.replaceChildren(card(sel, { open: true, onPick: select, noId: true }), ego(sel, select), h('div', { class: 'ctl tight' }, btn('Clear the selection', function () { select(null); }, 'sm')));
      A.polish(side);
    }
    function select(k) {
      sel = k && tags[k] ? k : null;
      Object.keys(tags).forEach(function (t) { tags[t].classList.toggle('sel', t === sel); tags[t].classList.toggle('rel', !!sel && (NB[sel] || []).indexOf(t) >= 0); tags[t].setAttribute('aria-pressed', t === sel ? 'true' : 'false'); });
      cloud.classList.toggle('focus', !!sel); panel(); lines();
      if (sel && window.innerWidth <= 1080 && side.scrollIntoView) side.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    q.addEventListener('input', function () { var needle = lower(q.value.trim()); cloud.classList.toggle('search', !!needle); T.forEach(function (t) { tags[t.key].classList.toggle('hit', !!needle && t.search.indexOf(needle) >= 0); }); });
    function esc(e) { if (e.key === 'Escape' && sel && !document.querySelector('.scrim')) select(null); }
    document.addEventListener('keydown', esc); window.addEventListener('resize', lines);
    var ro = window.ResizeObserver ? new ResizeObserver(function () { lines(); }) : null; if (ro) ro.observe(cloud);
    A.cleanups.push(function () { document.removeEventListener('keydown', esc); window.removeEventListener('resize', lines); if (ro) ro.disconnect(); A.mapSelect = null; });
    A.mapSelect = function (k) { select(k); if (tags[k] && tags[k].scrollIntoView) tags[k].scrollIntoView({ block: 'center' }); setTimeout(lines, 60); };
    panel();
    return h('div', null, h('div', { class: 'ph' }, h('h1', null, 'Concept map'), h('p', null, 'Every idea in the course, gathered into nineteen topics and colored by the part of the course it belongs to. Choose one to see what it means and what it connects to.')),
      h('div', { class: 'ctl' }, h('label', { class: 'vh', for: 'mapq' }, 'Find a concept'), q, h('a', { class: 'btn sm', href: '#glossary' }, [ic('list'), 'Glossary']), h('a', { class: 'btn sm', href: '#formulas' }, [ic('sigma'), 'Formula sheet'])),
      h('div', { class: 'atlas' }, wrap, side));
  };

  /* ---------- glossary ---------- */
  var G = { mode: 'lec', q: '' };
  A.views.glossary = function () {
    var q = h('input', { type: 'search', id: 'glq', placeholder: 'Search ' + T.length + ' definitions', value: G.q }), box = h('div', { class: 'gl' }), count = h('span', { class: 'hint', 'aria-live': 'polite' }), tmr = 0;
    function groups(list) {
      var out = [], by = {}, order = [];
      function add(id, head, t) { if (!by[id]) { by[id] = { head: head, items: [] }; order.push(id); } by[id].items.push(t); }
      if (G.mode === 'lec') list.forEach(function (t) { add(t.l.id, h('h2', { class: 'w-' + t.l.part }, h('a', { href: '#lec-' + t.l.id }, A.lecName(t.l))), t); });
      else if (G.mode === 'topic' || G.mode === 'rel') C.topics.forEach(function (tp) { list.filter(function (t) { return t.g === tp[0]; }).forEach(function (t) { add(tp[0], h('h2', { class: 'w-' + tp[2] }, h('span', { class: 'tag w' }, tp[1])), t); }); });
      else if (G.mode === 'book') { list.slice().sort(function (a, b) { return chOf(a) - chOf(b); }).forEach(function (t) { var ch = chOf(t); add('ch' + ch, h('h2', null, ch < 99 ? A.link(C.book2.pre + ch + '.html', 'Chapter ' + ch + ': ' + C.book2.ch[ch][0]) : 'Not tied to one chapter'), t); }); }
      else list.slice().sort(function (a, b) { return a.term.localeCompare(b.term); }).forEach(function (t) { var c = t.term.charAt(0).toUpperCase(); if (!/[A-Z]/.test(c)) c = '#'; add(c, h('h2', null, c), t); });
      order.forEach(function (id) { out.push(by[id]); });
      return out;
    }
    function chOf(t) { var b = t.x.b && t.x.b[0]; return b ? +String(b).split('.')[0] : 99; }
    function draw() {
      var needle = lower(G.q.trim()), list = T.filter(function (t) { return !needle || t.search.indexOf(needle) >= 0; }), kids = [];
      count.textContent = needle ? list.length + (list.length === 1 ? ' definition matches' : ' definitions match') : T.length + ' definitions';
      groups(list).forEach(function (g) {
        g.head.append(h('small', null, g.items.length + (g.items.length === 1 ? ' term' : ' terms'))); kids.push(g.head);
        if (G.mode === 'rel') g.items.slice().sort(function (a, b) { return (NB[b.key] || []).length - (NB[a.key] || []).length; }).forEach(function (t) {
          var nb = NB[t.key] || []; kids.push(h('div', { class: 'relrow w-' + t.l.part }, h('a', { class: 'rt', href: '#' + A.cHash(t.key) }, t.term), nb.length ? h('div', { class: 'pills' }, nb.map(function (k) { return h('a', { href: '#' + A.cHash(k), class: BY[k].g === t.g ? '' : 'far', title: TP[BY[k].g].name }, BY[k].term); })) : h('span', { class: 'hint' }, 'Stands on its own')));
        });
        else g.items.forEach(function (t) { kids.push(card(t.key, { open: list.length <= 3 && !!needle })); });
      });
      if (!list.length) kids.push(h('p', { class: 'hint' }, 'Nothing matches that. Try a shorter word, or a symbol name such as "gamma".'));
      box.replaceChildren.apply(box, kids); A.polish(box);
    }
    q.addEventListener('input', function () { G.q = q.value; clearTimeout(tmr); tmr = setTimeout(draw, 160); });
    var modes = A.tabs([['lec', 'By lecture'], ['topic', 'By topic'], ['rel', 'By connections'], ['book', 'By textbook chapter'], ['az', 'A to Z']], G.mode, function (m) { G.mode = m; draw(); });
    draw();
    return h('div', null, h('div', { class: 'ph' }, h('h1', null, 'Glossary'), h('p', null, 'Every definition from all sixteen lectures. Open one for its symbol, formal statement, equations with each variable explained, a small example, and where it appears. “By connections” lists, for each idea, the ideas it is tied to; ones from another topic are outlined.')),
      h('div', { class: 'ctl' }, h('label', { class: 'vh', for: 'glq' }, 'Search definitions'), q, modes, count), box);
  };

  /* ---------- formula sheet ---------- */
  A.views.formulas = function () {
    var q = h('input', { type: 'search', id: 'fsq', placeholder: 'Find a formula' }), box = h('div', { class: 'fs' }), n = 0;
    T.forEach(function (t) { n += (t.x.e || []).length; });
    function draw() {
      var needle = lower(q.value.trim()), kids = [];
      C.topics.forEach(function (tp) {
        var eqs = [];
        T.filter(function (t) { return t.g === tp[0]; }).forEach(function (t) { (t.x.e || []).forEach(function (e, i) { var qd = eqOf(t, i); if (!needle || lower(qd.label + ' ' + t.term + ' ' + plain(qd.words)).indexOf(needle) >= 0) eqs.push(eqBox(qd, t.key)); }); });
        if (eqs.length) kids.push(h('section', { class: 'blk w-' + tp[2] }, h('h3', null, tp[1]), eqs));
      });
      box.replaceChildren.apply(box, kids.length ? kids : [h('p', { class: 'hint' }, 'No formula matches that.')]); A.polish(box);
    }
    q.addEventListener('input', draw); draw();
    return h('div', null, h('div', { class: 'ph' }, h('h1', null, 'Formula sheet'), h('p', null, n + ' equations from the course, by topic. Each one says what it means in words and what every symbol stands for. The name of an equation opens its concept.')),
      h('div', { class: 'ctl' }, h('label', { class: 'vh', for: 'fsq' }, 'Find a formula'), q, h('a', { class: 'btn sm', href: '#derivations' }, [ic('steps'), 'Derivations']), h('a', { class: 'btn sm', href: '#review' }, [ic('target'), 'Exam cheat sheets'])), box);
  };

  /* ---------- derivations, one step at a time ---------- */
  function derivation(d, opt) {
    opt = opt || {};
    var cnt = {}, l = LEC[d.lec], N = d.steps.length, key = 'dv_' + d.id, shown = A.done(key) ? N : 0, steps = h('div'), ctl = h('div', { class: 'ctl' }), fin = A.html('div', 'fin', d.end || ''), sec = secsOf(d.lec)[d.sec], tag = h('span', { class: 'tag ok', hidden: !A.done(key) }, [ic('check'), 'Worked through']);
    function stepEl(s, i) {
      var b = h('div', null); if (s.eq) b.append(A.tex(s.eq, true)); b.append(A.html('div', null, s.why)); if (s.by) b.append(A.html('span', 'by', s.by));
      return A.polish(h('div', { class: 'dstep' }, h('span', { class: 'no' }, String(i + 1)), b), 1, cnt);
    }
    function paint(fresh) {
      while (steps.children.length > shown) steps.lastChild.remove();
      while (steps.children.length < shown) steps.append(stepEl(d.steps[steps.children.length], steps.children.length));
      fin.hidden = shown < N || !d.end;
      ctl.replaceChildren.apply(ctl, shown < N ? [btn(shown ? 'Next step' : 'Start the derivation', function () { shown++; paint(true); }, 'pri'), btn('Show all ' + N + ' steps', function () { shown = N; paint(true); }), h('span', { class: 'hint' }, shown ? 'Step ' + shown + ' of ' + N : N + ' steps')] : [btn('Start over', function () { shown = 0; paint(false); }, 'sm'), h('span', { class: 'hint' }, 'All ' + N + ' steps shown')]);
      if (fresh && steps.lastChild && steps.lastChild.scrollIntoView && steps.isConnected) steps.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (shown >= N && !A.done(key)) { A.setDone(key, true); tag.hidden = false; }
    }
    var el = h('article', { class: 'dv w-' + l.part, id: 'dv-' + d.id }, h('header', null, h('h3', null, opt.page ? d.title : h('a', { href: '#d-' + d.id, style: 'color:inherit;text-decoration:none' }, d.title)), A.html('div', 'goal', '<b>To show:</b> ' + d.goal),
      h('div', { class: 'ctl tight' }, h('a', { class: 'tag w', href: '#lec-' + l.id, onclick: sec ? goSection(l.id, d.sec) : null }, 'Lecture ' + l.n + (sec ? ', ' + sec.title : '')), tag)),
      h('div', { class: 'db' }, h('div', { class: 'pre' }, d.assume && d.assume.length ? h('div', null, h('h4', null, 'Assumptions'), h('ul', null, d.assume.map(function (a) { return A.html('li', null, a); }))) : null, d.sym && d.sym.length ? h('div', null, h('h4', null, 'Symbols'), h('ul', null, d.sym.map(function (a) { return A.html('li', null, a); }))) : null), steps, ctl, fin));
    A.polish(el.querySelector('header'), 1, cnt); A.polish(el.querySelector('.pre'), 1, cnt); paint(false); A.polish(fin, 1, cnt);
    return el;
  }
  A.derivation = derivation;
  A.views.derivations = function () {
    var el = h('div', null, h('div', { class: 'ph' }, h('h1', null, 'Derivations'), h('p', null, C.derive.length + ' results worked one step at a time. Each step gives the line, why it holds, and the rule or theorem it uses. The assumptions come first, because most exam questions about a result are really questions about when it stops being true.')));
    C.lectures.forEach(function (l) { var ds = C.derive.filter(function (d) { return d.lec === l.id; }); if (!ds.length) return; var s = h('section', { class: 'sec w-' + l.part }, h('h2', null, h('a', { href: '#lec-' + l.id, style: 'color:inherit;text-decoration:none' }, A.lecName(l)), h('small', null, ds.filter(function (d) { return A.done('dv_' + d.id); }).length + ' of ' + ds.length + ' worked through'))); ds.forEach(function (d) { s.append(derivation(d)); }); el.append(s); });
    return el;
  };
  A.views.derivation = function (id) { var d = C.derive.filter(function (x) { return x.id === id; })[0], l = LEC[d.lec]; return h('div', null, h('p', { class: 'crumbs' }, h('a', { href: '#derivations' }, 'Derivations'), ' / ', h('a', { href: '#lec-' + l.id }, A.lecName(l))), derivation(d, { page: true })); };

  /* ---------- search everything ---------- */
  var IDX = null;
  function index() {
    if (IDX) return IDX; IDX = [];
    function add(grp, icon, title, sub, keys, go, boost) { IDX.push({ g: grp, i: icon, t: title, s: sub || '', lt: lower(title), k: lower(keys || ''), go: go, b: boost || 0 }); }
    [['home', 'Home', 'home'], ['concepts', 'Concept map', 'map'], ['glossary', 'Glossary', 'list'], ['formulas', 'Formula sheet', 'sigma'], ['derivations', 'Derivations', 'steps'], ['lab', 'Interactive lab', 'flask'], ['cards', 'Flashcards', 'cards'], ['review', 'Exam review and cheat sheets', 'target'], ['plan', 'Study plan', 'calendar'], ['log', 'Hours log', 'chart'], ['library', 'Library', 'shelf']].forEach(function (p) { add('Pages', p[2], p[1], '', '', p[0], 4); });
    C.lectures.forEach(function (l) {
      add('Lectures', 'play', A.lecName(l), A.partOf(l).title, C.notes[l.id].sum, 'lec-' + l.id, 6);
      secsOf(l.id).forEach(function (s, i) { add('Sections of the notes', 'pencil', s.title, 'Lecture ' + l.n + ': ' + l.title, '', goSection(l.id, i), 3); });
      var seen = {}; (C.slideIdx[l.id] ? C.slideIdx[l.id].titles : []).forEach(function (t, p) { if (!t || seen[t] || p === 0) return; seen[t] = 1; add('Slides', 'slides', t, 'Lecture ' + l.n + ', slide ' + (p + 1), '', function () { A.pos('sl_' + l.id, p + 1); A.go('lec-' + l.id, function () { if (A.openSlides) A.openSlides(p + 1); }); }, 0); });
    });
    T.forEach(function (t) { add('Definitions', 'book', t.term, plain(C.defOf(t.key)).slice(0, 110), t.search, A.cHash(t.key), 8 + t.w); (t.x.e || []).forEach(function (e) { if (lower(e[0]) !== lower(t.term)) add('Formulas', 'sigma', e[0], t.term, '', A.cHash(t.key), 2); }); });
    (C.derive || []).forEach(function (d) { add('Derivations', 'steps', d.title, 'Lecture ' + LEC[d.lec].n, plain(d.goal), 'd-' + d.id, 5); });
    D.list.forEach(function (d) { add('Interactive lab', 'flask', d.title, d.blurb, '', 'lab-' + d.id, 5); });
    return IDX;
  }
  function search(qs) {
    var toks = lower(qs).split(/\s+/).filter(Boolean), out = [];
    if (!toks.length) return out;
    index().forEach(function (e) {
      var score = e.b, i, tk, at;
      for (i = 0; i < toks.length; i++) { tk = toks[i]; at = e.lt.indexOf(tk); if (at === 0) score += 100; else if (at > 0 && /[^a-z0-9]/.test(e.lt.charAt(at - 1))) score += 60; else if (at > 0) score += 35; else if (e.k.indexOf(tk) >= 0) score += 10; else return; }
      if (e.lt === lower(qs.trim())) score += 80;
      out.push([score, e]);
    });
    out.sort(function (a, b) { return b[0] - a[0] || a[1].t.length - b[1].t.length; });
    return out.slice(0, 36).map(function (x) { return x[1]; });
  }
  function palette() {
    if (document.querySelector('.pal')) return;
    var inp = h('input', { type: 'search', placeholder: 'Search lectures, definitions, formulas, slides, demos', 'aria-label': 'Search the site', autocomplete: 'off' }), res = h('div', { class: 'res', role: 'listbox' }), items = [], cur = 0, close;
    function run(e) { close(); if (typeof e.go === 'function') e.go(); else A.go(e.go); }
    function mark() { items.forEach(function (it, i) { it.el.classList.toggle('cur', i === cur); if (i === cur && it.el.scrollIntoView) it.el.scrollIntoView({ block: 'nearest' }); }); }
    function draw() {
      var qs = inp.value, list = qs.trim() ? search(qs) : index().filter(function (e) { return e.g === 'Pages'; }), groups = [], by = {}, kids = [];
      list.forEach(function (e) { if (!by[e.g]) { by[e.g] = []; groups.push(e.g); } by[e.g].push(e); });
      items = []; cur = 0;
      groups.forEach(function (g) { kids.push(h('div', { class: 'grp' }, g)); by[g].forEach(function (e) { var el = h('a', { class: 'it', href: '#', role: 'option', onclick: function (ev) { ev.preventDefault(); run(e); } }, ic(e.i), h('b', null, e.t), h('small', null, e.s || ' ')); items.push({ el: el, e: e }); kids.push(el); }); });
      if (!list.length) kids.push(h('p', { class: 'hint', style: 'padding:10px 14px;margin:0' }, 'Nothing found. Try another word for it.'));
      res.replaceChildren.apply(res, kids); mark();
    }
    inp.addEventListener('input', draw);
    inp.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); cur = Math.min(items.length - 1, cur + 1); mark(); } else if (e.key === 'ArrowUp') { e.preventDefault(); cur = Math.max(0, cur - 1); mark(); } else if (e.key === 'Enter' && items[cur]) { e.preventDefault(); run(items[cur].e); } });
    close = A.overlay(h('div', { class: 'pal', role: 'dialog', 'aria-label': 'Search' }, inp, res, h('div', { class: 'foot' }, h('span', null, 'Arrow keys to move'), h('span', null, 'Enter to open'), h('span', null, 'Esc to close'))));
    draw(); inp.focus();
  }
  A.search = palette;
  document.getElementById('searchBtn').prepend(ic('search'));
  document.getElementById('searchBtn').addEventListener('click', palette);
  document.addEventListener('keydown', function (e) {
    var t = e.target, typing = t && (t.nodeName === 'INPUT' || t.nodeName === 'TEXTAREA' || t.nodeName === 'SELECT' || t.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); palette(); }
    else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); palette(); }
  });
})();
