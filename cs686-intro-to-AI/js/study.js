/* CS 686 Study Desk, studying: the slide reader and slide figures, video, the side reader, transcripts, LaTeX notes, highlighting. */
(function () {
  'use strict';
  var A = window.App, C = A.C, h = A.h, btn = A.btn, ic = A.ic, ENV = A.ENV, LEC = A.LEC, clamp = A.clamp;
  A.FOLDER = 'CS 486 - Introduction to Artificial Intelligence - Jesse Hoey';
  function debounce(fn, ms) { var t = 0; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
  function iconBtn(icon, label, fn, cls) { var b = btn([ic(icon)], fn, 'sm ' + (cls || '')); b.setAttribute('aria-label', label); b.title = label; return b; }

  /* ================= slides: your own copies of the lecturer's PDFs ================= */
  var Slides = A.Slides = { docs: {}, loading: {}, bytes: {}, have: {}, thumbs: {}, subs: [], asked: [] };
  var dbp = null;
  function idb() {
    if (dbp) return dbp;
    dbp = new Promise(function (res) {
      try { var rq = indexedDB.open('cs486-slides', 1); rq.onupgradeneeded = function () { rq.result.createObjectStore('pdf'); }; rq.onsuccess = function () { res(rq.result); }; rq.onerror = rq.onblocked = function () { res(null); }; }
      catch (e) { res(null); }
    });
    return dbp;
  }
  function idbDo(mode, fn) { return idb().then(function (db) { if (!db) return null; return new Promise(function (res) { try { var tx = db.transaction('pdf', mode), rq = fn(tx.objectStore('pdf')); tx.oncomplete = function () { res(rq && rq.result !== undefined ? rq.result : true); }; tx.onerror = tx.onabort = function () { res(null); }; } catch (e) { res(null); } }); }); }
  function isPdf(buf) { if (!(buf instanceof ArrayBuffer) || buf.byteLength < 1000) return false; var s = new Uint8Array(buf, 0, 4); return s[0] === 37 && s[1] === 80 && s[2] === 68 && s[3] === 70; }
  function fromFolder(lid) { // the copy of this site that sits inside the course folder reads the PDFs beside it
    if (!ENV.local) return Promise.resolve(null);
    return fetch('../' + encodeURIComponent(A.FILES[lid]) + '.pdf').then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (b) { return isPdf(b) ? b : null; }).catch(function () { return null; });
  }
  // The reader's character maps and its stand-ins for fonts a PDF does not carry are kept in two data files and handed over on request.
  var packs = {};
  function pack(name) { if (!packs[name]) packs[name] = fetch('vendor/pdfjs/' + name + '.json').then(function (r) { if (!r.ok) throw new Error('missing ' + name); return r.json(); }); return packs[name]; }
  function unpack(b64) { var s = atob(b64), n = s.length, u = new Uint8Array(n), i; for (i = 0; i < n; i++) u[i] = s.charCodeAt(i); return u; }
  function CMapPack() {}
  CMapPack.prototype.fetch = function (o) { return pack('cmaps').then(function (b) { if (!b[o.name]) throw new Error('No character map named ' + o.name); Slides.asked.push(o.name); return { cMapData: unpack(b[o.name]), compressionType: 1 }; }); };
  function FontPack() {}
  FontPack.prototype.fetch = function (o) { return pack('stdfonts').then(function (b) { if (!b[o.filename]) throw new Error('No font file named ' + o.filename); Slides.asked.push(o.filename); return unpack(b[o.filename]); }); };
  function openPdf(buf) {
    var lib = window.pdfjsLib; if (!lib) return Promise.reject(new Error('The PDF reader did not load'));
    lib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';
    return lib.getDocument({ data: new Uint8Array(buf.slice(0)), CMapReaderFactory: CMapPack, StandardFontDataFactory: FontPack, cMapUrl: 'vendor/pdfjs/', cMapPacked: true, standardFontDataUrl: 'vendor/pdfjs/', isEvalSupported: false }).promise;
  }
  Slides.get = function (lid) { // resolves to the open document, or null when there is no copy to read
    if (Slides.docs[lid]) return Promise.resolve(Slides.docs[lid]);
    if (Slides.loading[lid]) return Slides.loading[lid];
    var p = (Slides.bytes[lid] ? Promise.resolve(Slides.bytes[lid]) : fromFolder(lid).then(function (b) { return b || idbDo('readonly', function (st) { return st.get(lid); }); }))
      .then(function (buf) { if (!isPdf(buf)) return null; return openPdf(buf).then(function (doc) { Slides.docs[lid] = doc; Slides.have[lid] = true; return doc; }); })
      .catch(function () { return null; })
      .then(function (doc) { delete Slides.loading[lid]; return doc; });
    Slides.loading[lid] = p; return p;
  };
  function lidOf(name) { var m = /lecture[\s_-]*0*(\d+)\s*([abc](?![a-z]))?/i.exec(name); if (!m) return null; var id = 'l' + (+m[1]) + (m[2] ? m[2].toLowerCase() : ''); return LEC[id] ? id : null; }
  Slides.importFiles = function (files) {
    var out = { ok: [], bad: [] };
    return Array.prototype.reduce.call(files, function (p, f) {
      return p.then(function () {
        var lid = /\.pdf$/i.test(f.name) && !/nup/i.test(f.name) ? lidOf(f.name) : null;
        if (!lid) { out.bad.push(f.name); return null; }
        return f.arrayBuffer().then(function (buf) {
          if (!isPdf(buf)) { out.bad.push(f.name); return null; }
          Slides.bytes[lid] = buf; delete Slides.docs[lid]; Slides.have[lid] = true; out.ok.push(lid);
          Object.keys(Slides.thumbs).forEach(function (k) { if (k.indexOf(lid + '#') === 0) delete Slides.thumbs[k]; });
          return idbDo('readwrite', function (st) { return st.put(buf, lid); }).then(function (saved) { if (saved) delete Slides.bytes[lid]; });
        }, function () { out.bad.push(f.name); });
      });
    }, Promise.resolve()).then(function () { Slides.subs.slice().forEach(function (f) { try { f(); } catch (e) { /* view gone */ } }); return out; });
  };
  Slides.on = function (fn) { Slides.subs.push(fn); A.cleanups.push(function () { Slides.subs = Slides.subs.filter(function (x) { return x !== fn; }); }); };
  Slides.status = function () { // which decks can be read right now
    return idbDo('readonly', function (st) { return st.getAllKeys(); }).then(function (keys) {
      var o = {}; (Array.isArray(keys) ? keys : []).forEach(function (k) { o[k] = true; }); Object.keys(Slides.have).forEach(function (k) { o[k] = true; });
      if (!ENV.local) return o;
      return Promise.all(C.lectures.map(function (l) { return o[l.id] ? null : fetch('../' + encodeURIComponent(A.FILES[l.id]) + '.pdf', { method: 'HEAD' }).then(function (r) { if (r.ok) o[l.id] = true; }).catch(function () { /* not there */ }); })).then(function () { return o; });
    });
  };
  Slides.render = function (lid, n, canvas, cssW) { // draw page n at the given width in CSS pixels
    return Slides.get(lid).then(function (doc) {
      if (!doc) return false;
      return doc.getPage(n).then(function (page) {
        var v1 = page.getViewport({ scale: 1 }), dpr = Math.min(window.devicePixelRatio || 1, 2), vp = page.getViewport({ scale: cssW * dpr / v1.width });
        canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height); canvas.style.aspectRatio = v1.width + ' / ' + v1.height;
        return page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise.then(function () { return true; });
      });
    }).catch(function () { return false; });
  };
  var tq = [], tbusy = false;
  function pump() {
    if (tbusy) return; var job = tq.shift(); if (!job) return; tbusy = true;
    var cv = document.createElement('canvas'), key = job.lid + '#' + job.n;
    Slides.render(job.lid, job.n, cv, 300).then(function (ok) { if (!ok) return null; return new Promise(function (res) { try { cv.toBlob(function (b) { res(b ? URL.createObjectURL(b) : null); }, 'image/webp', 0.85); } catch (e) { res(null); } }); })
      .then(function (url) { if (!url) delete Slides.thumbs[key]; job.res(url); tbusy = false; pump(); });
  }
  Slides.thumb = function (lid, n) { var key = lid + '#' + n; if (!Slides.thumbs[key]) Slides.thumbs[key] = new Promise(function (res) { tq.push({ lid: lid, n: n, res: res }); pump(); }); return Slides.thumbs[key]; };
  Slides.flush = function () { tq.splice(0).forEach(function (j) { delete Slides.thumbs[j.lid + '#' + j.n]; j.res(null); }); };
  var io = null;
  function thumbBtn(lid, n, onClick, cur) { // a small picture of one slide, drawn only when it scrolls into view
    var idx = C.slideIdx[lid], title = idx.titles[n - 1] || '', img = h('img', { alt: 'Slide ' + n + (title ? ': ' + title : ''), loading: 'lazy' });
    var b = h('button', { type: 'button', class: 'thumb' + (idx.fig[n] ? ' fig' : '') + (cur ? ' cur' : ''), title: 'Slide ' + n + (title ? ': ' + title : ''), 'data-n': n, onclick: function () { onClick(n); } }, img, h('span', null, String(n)));
    b._load = function () { if (b._did) return; b._did = true; Slides.thumb(lid, n).then(function (url) { if (url) img.src = url; else b._did = false; }); };
    if (window.IntersectionObserver) { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.target._load) { e.target._load(); io.unobserve(e.target); } }); }, { rootMargin: '300px' }); io.observe(b); } else b._load();
    return b;
  }
  function pdfUrl(l, page) { return C.base + l.slides + '.pdf' + (page ? '#page=' + page : ''); }
  A.pdfUrl = pdfUrl;

  // the place to add your copies of the slide decks
  function importer(done, small) {
    var inp = h('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true, class: 'vh', id: 'imp-' + Math.random().toString(36).slice(2, 7) }), msg = h('p', { class: 'hint', 'aria-live': 'polite' });
    function take(files) {
      if (!files || !files.length) return; msg.textContent = 'Reading ' + files.length + (files.length === 1 ? ' file' : ' files') + '…';
      Slides.importFiles(files).then(function (r) {
        msg.textContent = (r.ok.length ? 'Added ' + r.ok.length + (r.ok.length === 1 ? ' deck' : ' decks') + '. ' : 'Nothing was added. ') + (r.bad.length ? 'Not recognized: ' + r.bad.slice(0, 3).join(', ') + (r.bad.length > 3 ? ' and ' + (r.bad.length - 3) + ' more' : '') + '. File names need to begin with "Lecture" and its number.' : '');
        if (r.ok.length) { A.toast('Slides added', 'slides'); if (done) done(r); }
      });
    }
    inp.addEventListener('change', function () { take(inp.files); inp.value = ''; });
    var box = h('div', { class: 'drop' + (small ? ' small' : '') }, ic('upload'), h('b', null, small ? 'Add your slide PDFs' : 'Add your slide PDFs to read them here'),
      h('p', { class: 'hint', style: 'margin:0;max-width:60ch' }, 'Choose the files in Documents, in the folder "' + A.FOLDER + '". You can select all sixteen at once. They are read from your computer and kept in this browser; nothing is uploaded.'),
      h('label', { class: 'btn pri', for: inp.id }, 'Choose the PDF files'), inp, msg);
    box.addEventListener('dragover', function (e) { e.preventDefault(); box.classList.add('over'); });
    box.addEventListener('dragleave', function () { box.classList.remove('over'); });
    box.addEventListener('drop', function (e) { e.preventDefault(); box.classList.remove('over'); take(e.dataTransfer && e.dataTransfer.files); });
    return box;
  }
  A.slideImporter = importer;

  // enlarge one slide
  A.lightbox = function (lid, page) {
    var l = LEC[lid], idx = C.slideIdx[lid], n = clamp(page, 1, idx.n), title = h('b'), stage = h('div', { class: 'stage' }), close;
    function show() {
      title.textContent = 'Lecture ' + l.n + ', slide ' + n + ' of ' + idx.n + (idx.titles[n - 1] ? ': ' + idx.titles[n - 1] : '');
      var cv = h('canvas'); Slides.render(lid, n, cv, Math.min(1060, window.innerWidth - 60)).then(function (ok) { if (ok) stage.replaceChildren(cv); else stage.replaceChildren(h('p', { class: 'hint' }, 'This slide could not be drawn.')); });
    }
    function step(d) { var m = clamp(n + d, 1, idx.n); if (m !== n) { n = m; show(); } }
    function key(e) { if (e.key === 'ArrowRight' || e.key === 'PageDown') step(1); else if (e.key === 'ArrowLeft' || e.key === 'PageUp') step(-1); }
    var box = h('div', { class: 'lbx', role: 'dialog', 'aria-label': 'Slide' }, h('div', { class: 'tbar' }, title, iconBtn('left', 'Previous slide', function () { step(-1); }), iconBtn('right', 'Next slide', function () { step(1); }),
      btn('Open in the slide reader', function () { close(); A.pos('sl_' + lid, n); A.go('lec-' + lid, function () { if (A.openSlides) A.openSlides(n); }); }, 'sm'), iconBtn('x', 'Close', function () { close(); })), stage);
    document.addEventListener('keydown', key);
    close = A.overlay(box, function () { document.removeEventListener('keydown', key); });
    show();
  };

  // the slide reader on a lecture page
  A.slideViewer = function (l, opt) {
    opt = opt || {};
    var idx = C.slideIdx[l.id], N = idx.n, cur = clamp(+A.pos('sl_' + l.id) || 1, 1, N), el = h('div', { class: 'sv', tabindex: '0', role: 'group', 'aria-label': 'Slides for lecture ' + l.n });
    var stage = h('div', { class: 'stage' }), film = h('div', { class: 'film' }), pg = h('span', { class: 'pg', 'aria-live': 'polite' }), sel = h('select', { 'aria-label': 'Jump to a slide' }), hole = null, ready = false, lastW = 0, token = 0;
    idx.titles.forEach(function (t, i) { sel.append(h('option', { value: i + 1 }, (i + 1) + '. ' + (t || 'Slide ' + (i + 1)))); });
    sel.addEventListener('change', function () { go(+sel.value); });
    function paintCur() { pg.textContent = cur + ' / ' + N; sel.value = cur; Array.prototype.forEach.call(film.children, function (b) { var on = +b.dataset.n === cur; b.classList.toggle('cur', on); if (on && b.scrollIntoView && el.isConnected) { try { film.scrollTo({ left: b.offsetLeft - film.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } catch (e) { /* older browser */ } } }); }
    function draw() {
      if (!ready) return; var w = Math.max(240, Math.min(980, stage.clientWidth - 24)); lastW = stage.clientWidth; var my = ++token, cv = h('canvas', { role: 'img', 'aria-label': 'Slide ' + cur + ': ' + (idx.titles[cur - 1] || '') });
      Slides.render(l.id, cur, cv, w).then(function (ok) {
        if (my !== token) return;
        var kids = ok ? [cv] : [h('p', { class: 'hint' }, 'This slide could not be drawn.')];
        kids.push(h('button', { type: 'button', class: 'nav l', 'aria-label': 'Previous slide', onclick: function () { go(cur - 1); } }), h('button', { type: 'button', class: 'nav r', 'aria-label': 'Next slide', onclick: function () { go(cur + 1); } }));
        stage.replaceChildren.apply(stage, kids);
      });
    }
    function go(n) {
      n = clamp(n, 1, N); if (n === cur && stage.firstChild) return; cur = n; A.pos('sl_' + l.id, cur); paintCur(); draw();
      if (cur === N && !A.done(l.id + '_slides')) { A.setDone(l.id + '_slides', true); if (opt.onDone) opt.onDone(); }
    }
    function pin() {
      var on = !el.classList.contains('pinned');
      if (on && opt.dock) { hole = h('div', { class: 'pinhole' }, ic('pin'), ' The slides are pinned to the corner. ', btn('Bring them back here', pin, 'sm')); el.parentNode.insertBefore(hole, el); opt.dock.append(el); }
      else if (hole) { hole.parentNode.insertBefore(el, hole); hole.remove(); hole = null; }
      el.classList.toggle('pinned', on); pinB.classList.toggle('on', on); setTimeout(draw, 30);
    }
    var pinB = iconBtn('pin', 'Pin the slides to the corner while you read', pin);
    var bar = h('div', { class: 'tbar' }, h('b', null, 'Slides'), sel, iconBtn('left', 'Previous slide', function () { go(cur - 1); }), pg, iconBtn('right', 'Next slide', function () { go(cur + 1); }), pinB,
      iconBtn('expand', 'Enlarge this slide', function () { A.lightbox(l.id, cur); }), A.link(pdfUrl(l), [ic('ext'), 'PDF'], 'btn sm'));
    el.addEventListener('keydown', function (e) { if (e.target !== el) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(cur + 1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); } else if (e.key === 'Home') go(1); else if (e.key === 'End') go(N); });
    function build() {
      el.replaceChildren(h('div', { class: 'stage' }, h('p', { class: 'hint' }, 'Looking for your copy of the slides…')));
      Slides.get(l.id).then(function (doc) {
        if (!doc) { ready = false; el.replaceChildren(importer(null), h('p', { class: 'hint', style: 'padding:0 14px 12px;margin:0' }, 'Until then, the deck is online: ', A.link(pdfUrl(l), 'slides for lecture ' + l.n + ' (PDF, ' + l.size + ')'), '.')); return; }
        ready = true; film.replaceChildren.apply(film, idx.titles.map(function (t, i) { return thumbBtn(l.id, i + 1, go, i + 1 === cur); }));
        el.replaceChildren(bar, stage, film); paintCur(); draw();
      });
    }
    if (window.ResizeObserver) { var ro = new ResizeObserver(debounce(function () { if (ready && Math.abs(stage.clientWidth - lastW) > 24) draw(); }, 150)); ro.observe(stage); A.cleanups.push(function () { ro.disconnect(); }); }
    Slides.on(build); A.cleanups.push(function () { Slides.flush(); token++; });
    build();
    el.goTo = function (n) { go(n); if (el.scrollIntoView) el.scrollIntoView({ block: 'center' }); };
    return el;
  };

  // the figures of one notes section, straight from the slides
  A.slideStrip = function (l, i) {
    var en = C.enrich[l.id], idx = C.slideIdx[l.id], ranges = en && en.s && en.s[i]; if (!ranges || !ranges.length) return null;
    var pages = [], all = false; ranges.forEach(function (r) { for (var p = r[0]; p <= Math.min(r[1], idx.n); p++) pages.push(p); });
    var figs = pages.filter(function (p) { return idx.fig[p]; }), span = ranges.map(function (r) { return r[0] === r[1] ? String(r[0]) : r[0] + ' to ' + r[1]; }).join(', ');
    var box = h('div', { class: 'strip', 'data-x': '1' }), film = h('div', { class: 'film' });
    function draw(doc) {
      if (!doc) {
        var seen = {}, names = pages.map(function (p) { return [p, idx.titles[p - 1]]; }).filter(function (x) { if (!x[1] || seen[x[1]]) return false; seen[x[1]] = 1; return true; }).slice(0, 7);
        box.replaceChildren(h('header', null, ic('slides'), 'In the lecture slides: ' + (ranges.length === 1 && ranges[0][0] === ranges[0][1] ? 'slide ' : 'slides ') + span),
          h('div', { class: 'pills' }, names.map(function (x) { return A.link(pdfUrl(l, x[0]), x[0] + '. ' + x[1]); })));
        return;
      }
      var show = all || !figs.length ? pages : figs, tog = figs.length && figs.length < pages.length ? btn(all ? 'Figures only' : 'Show all ' + pages.length + ' slides', function () { all = !all; draw(doc); }, 'sm') : null;
      film.replaceChildren.apply(film, show.map(function (p) { return thumbBtn(l.id, p, function (n) { A.lightbox(l.id, n); }); }));
      box.replaceChildren(h('header', null, ic('slides'), (all || !figs.length ? 'From the lecture slides, ' : 'Figures from the lecture slides, ') + (pages.length === 1 ? 'slide ' : 'slides ') + span, tog), film);
    }
    function load() { Slides.get(l.id).then(draw); }
    Slides.on(load); load();
    return box;
  };

  /* ================= links that open beside the page ================= */
  var FRAMEABLE = /^https:\/\/(artint\.info|cs\.uwaterloo\.ca)\//, drawer = null;
  A.canFrame = function (url) { return ENV.local && FRAMEABLE.test(url); };
  function openReader(url, title, list, at) {
    var root = document.getElementById('overlays');
    if (!drawer) {
      var frame = h('iframe', { title: 'Reader', referrerpolicy: 'no-referrer' }), t = h('b'), tools = h('span', { class: 'ctl tight', style: 'margin:0' });
      drawer = h('aside', { class: 'drawer', 'aria-label': 'Side reader' }, h('div', { class: 'tbar' }, t, tools), frame);
      drawer._frame = frame; drawer._title = t; drawer._tools = tools;
    }
    function show(u, name) {
      drawer._title.textContent = name; drawer._frame.src = u;
      var kids = [];
      if (list && list.length > 1) kids.push(iconBtn('left', 'Previous section', function () { if (at > 0) { at--; show(list[at].url, list[at].title); } }), iconBtn('right', 'Next section', function () { if (at < list.length - 1) { at++; show(list[at].url, list[at].title); } }));
      if (list && list[at] && list[at].key) { var k = list[at].key, cb = h('input', { type: 'checkbox', id: 'rd-done', checked: A.done(k) }); cb.addEventListener('change', function () { A.setDone(k, cb.checked); if (A.onRefresh) A.onRefresh(); }); kids.push(h('label', { class: 'chk', for: 'rd-done' }, cb, 'Read')); }
      kids.push(iconBtn('expand', 'Make the reader wider or narrower', function () { document.body.classList.toggle('reader-wide'); }), A.ext(u, [ic('ext')], 'btn sm'), iconBtn('x', 'Close the reader', closeReader));
      drawer._tools.replaceChildren.apply(drawer._tools, kids);
    }
    show(url, title); root.append(drawer); document.body.classList.add('reader-open');
  }
  function closeReader() { if (drawer) { drawer._frame.src = 'about:blank'; drawer.remove(); } document.body.classList.remove('reader-open'); }
  A.closeReader = closeReader;
  // a link out; in the copy on your own computer, pages that allow it open in the side reader instead of a new tab
  A.link = function (url, content, cls, title, list, at) {
    var a = A.ext(url, content, cls);
    if (A.canFrame(url)) a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openReader(url, title || a.textContent, list, at); });
    return a;
  };
  A.openReader = openReader;
  // a link to one slide: enlarges it from your copy when there is one, otherwise opens the lecturer's PDF at that page
  A.slideLink = function (l, page, content, cls) {
    var url = pdfUrl(l, page), a = A.ext(url, content, cls);
    a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; if (Slides.docs[l.id]) { e.preventDefault(); A.lightbox(l.id, page); } else if (A.canFrame(url)) { e.preventDefault(); openReader(url, 'Slides for lecture ' + l.n); } });
    Slides.get(l.id);
    return a;
  };
  A.readList = function (l) { return l.read.map(function (r) { var i = A.secInfo(r); return { url: i.url, title: 'Section ' + i.label.replace('  ', ', '), key: A.rk(l, r) }; }); };
  A.bookLink = function (sec, content, cls) { var i = A.secInfo(sec); return A.link(i.url, content || [ic('book'), sec + ' ' + i.name], cls, 'Section ' + sec + ', ' + i.name); };

  /* ================= video ================= */
  var Video = A.Video = { ok: ENV.local, el: null, cur: null, p: null, pinned: false, tick: 0, slot: null };
  A.ytId = function (url) { var m = /(?:youtu\.be\/|[?&]v=)([\w-]{11})/.exec(url || ''); return m ? m[1] : null; };
  var ytReady = null;
  function yt() {
    if (ytReady) return ytReady;
    ytReady = new Promise(function (res, rej) {
      if (window.YT && window.YT.Player) { res(window.YT); return; }
      var prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = function () { if (prev) prev(); res(window.YT); };
      var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = function () { ytReady = null; rej(new Error('offline')); }; document.head.append(s);
    });
    return ytReady;
  }
  function vEl() {
    if (Video.el) return Video.el;
    var stage = h('div', { class: 'stage' }), title = h('b'), want = +A.pos('rate') || 1, rate = h('select', { 'aria-label': 'Playback speed' }, [0.75, 1, 1.25, 1.5, 1.75, 2].map(function (r) { return h('option', { value: r, selected: r === want }, r + '×'); }));
    rate.addEventListener('change', function () { A.pos('rate', +rate.value); try { if (Video.p) Video.p.setPlaybackRate(+rate.value); } catch (e) { /* not ready yet */ } });
    Video.pinB = btn([ic('pin'), 'Pin'], function () { Video.pin(!Video.pinned); }, 'sm');
    Video.el = h('div', { class: 'player' }, stage, h('div', { class: 'tbar' }, title, rate, Video.pinB, iconBtn('x', 'Close the video', function () { Video.close(); })));
    Video.stage = stage; Video.title = title; return Video.el;
  }
  function vSave() {
    var p = Video.p, c = Video.cur; if (!p || !c || !p.getCurrentTime) return;
    try { var t = p.getCurrentTime(), d = p.getDuration ? p.getDuration() : 0; if (t > 1) A.pos('v_' + c.id, Math.floor(t)); if (c.key && d > 60 && t / d > 0.93 && !A.done(c.key)) { A.setDone(c.key, true); if (Video.onChange) Video.onChange(); } } catch (e) { /* player gone */ }
  }
  function vStop() { vSave(); clearInterval(Video.tick); if (Video.p && Video.p.destroy) { try { Video.p.destroy(); } catch (e) { /* already gone */ } } Video.p = null; }
  function vPlace() { var inSlot = !Video.pinned && Video.slot, target = inSlot ? Video.slot : document.getElementById('overlays'); Video.el.classList.toggle('pinned', !inSlot); Video.pinB.classList.toggle('on', !inSlot); Video.pinB.hidden = !Video.slot; if (Video.el.parentNode !== target) target.append(Video.el); }
  function vBuild(autoplay) {
    var c = Video.cur, holder = h('div'); Video.stage.replaceChildren(holder);
    yt().then(function (YT) {
      if (Video.cur !== c || !holder.isConnected) return;
      var start = +A.pos('v_' + c.id) || 0; if (c.len && start > c.len - 20) start = 0;
      Video.p = new YT.Player(holder, { videoId: c.id, width: '100%', height: '100%', playerVars: { rel: 0, playsinline: 1, start: start, autoplay: autoplay ? 1 : 0, origin: location.origin }, events: {
        onReady: function (e) { try { e.target.setPlaybackRate(+A.pos('rate') || 1); } catch (x) { /* speed stays at 1 */ } },
        onStateChange: function (e) { if (e.data === 2) vSave(); if (e.data === 0) { A.pos('v_' + c.id, 0); if (c.key && !A.done(c.key)) A.setDone(c.key, true); if (Video.onChange) Video.onChange(); if (Video.onEnd) Video.onEnd(c); } },
        onError: function () { Video.stage.replaceChildren(h('div', { class: 'novid' }, h('span', null, 'This video did not load here. ', A.ext('https://youtu.be/' + c.id, 'Open it on YouTube'), '.'))); }
      } });
    }, function () { Video.stage.replaceChildren(h('div', { class: 'novid' }, h('span', null, 'YouTube could not be reached. Check the connection, or ', A.ext('https://youtu.be/' + c.id, 'open the video on YouTube'), '.'))); });
    clearInterval(Video.tick); Video.tick = setInterval(vSave, 5000);
  }
  Video.play = function (c, autoplay) { vEl(); vStop(); Video.cur = c; Video.title.textContent = c.title; if (!Video.slot) Video.pinned = true; vPlace(); vBuild(autoplay !== false); if (Video.onChange) Video.onChange(); };
  Video.pin = function (on) { if (!Video.cur) return; var playing = false; try { playing = !!Video.p && Video.p.getPlayerState() === 1; } catch (e) { /* not ready */ } vStop(); Video.pinned = on || !Video.slot; vPlace(); vBuild(playing); if (Video.onChange) Video.onChange(); };
  Video.close = function () { vStop(); Video.cur = null; Video.pinned = false; if (Video.el) Video.el.remove(); if (Video.onChange) Video.onChange(); };
  Video.seek = function (c, t) { if (Video.cur && Video.cur.id === c.id && Video.p && Video.p.seekTo) { try { Video.p.seekTo(t, true); Video.p.playVideo(); return; } catch (e) { /* rebuild below */ } } A.pos('v_' + c.id, Math.floor(t)); Video.play(c, true); };
  Video.attach = function (slot) { Video.slot = slot; if (Video.cur) vPlace(); };
  Video.detach = function () { Video.onChange = Video.onEnd = null; if (Video.cur && !Video.pinned) Video.close(); Video.slot = null; if (Video.cur) vPlace(); };
  // a "Play here" button for any YouTube link, in the copy that can play video
  A.playHere = function (url, title) { var id = A.ytId(url); if (!Video.ok || !id) return null; return btn([ic('play', 'fill'), 'Play here'], function () { Video.play({ id: id, title: title, key: null }, true); }, 'sm'); };

  /* transcripts: paste YouTube's own transcript and get clean paragraphs with time stamps */
  function parseTs(s) { var p = s.split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; }
  function cleanTranscript(raw) {
    var segs = [], t = null, tsLine = /^(\d{1,2}:)?\d{1,2}:\d{2}$/, tsLead = /^((?:\d{1,2}:)?\d{1,2}:\d{2})\s+(.*)$/;
    String(raw).replace(/\r/g, '').split('\n').forEach(function (ln) {
      ln = ln.trim(); if (!ln) return;
      if (tsLine.test(ln)) { t = parseTs(ln); return; }
      var m = tsLead.exec(ln); if (m) { t = parseTs(m[1]); ln = m[2]; }
      if (/^\d+ (second|minute|hour)s?(,? (and )?\d+ (second|minute)s?)*$/i.test(ln)) return;
      ln = ln.replace(/\[(music|applause|laughter)\]/gi, '').replace(/\s+/g, ' ').trim(); if (ln) segs.push([t, ln]);
    });
    var paras = [], cur = null;
    segs.forEach(function (s) {
      if (!cur) cur = [s[0], s[1]]; else cur[1] += ' ' + s[1];
      var ends = /[.?!]["')\]]?$/.test(s[1]), gap = s[0] != null && cur[0] != null && s[0] - cur[0] >= 50;
      if ((cur[1].length > 480 && ends) || cur[1].length > 900 || (gap && cur[1].length > 260)) { paras.push(cur); cur = null; }
    });
    if (cur) paras.push(cur);
    return paras;
  }
  function transcriptView(c) {
    var box = h('div'), doc;
    function stamp(t) { var label = A.fmtVid(Math.floor(t)); return Video.ok ? h('button', { type: 'button', class: 'btn sm', onclick: function () { Video.seek(c, t); } }, label) : A.ext('https://youtu.be/' + c.id + '?t=' + Math.floor(t), label); }
    function show(d) {
      if (d && Array.isArray(d.p) && d.p.length) {
        var q = h('input', { type: 'search', id: 'trq-' + c.id, placeholder: 'Find in this transcript' }), list = h('div');
        var draw = function () { var needle = q.value.trim().toLowerCase(); list.replaceChildren.apply(list, d.p.filter(function (p) { return A.isObj(p) && (!needle || String(p.x).toLowerCase().indexOf(needle) >= 0); }).map(function (p) { return h('p', { class: 'trp' }, typeof p.t === 'number' ? stamp(p.t) : null, String(p.x)); })); };
        q.addEventListener('input', draw); draw();
        box.replaceChildren(h('div', { class: 'ctl' }, h('label', { class: 'vh', for: 'trq-' + c.id }, 'Find in this transcript'), q, btn('Replace', function () { show(null); }, 'sm'), btn('Remove', function () { doc.set(null); show(null); }, 'sm warn')), list);
      } else {
        var ta = h('textarea', { id: 'tr-' + c.id, rows: 5, placeholder: 'Paste the transcript here' });
        box.replaceChildren(h('p', { class: 'hint' }, 'On YouTube, choose "Show transcript" under the video description, select everything in the transcript panel, copy it and paste it below. It is tidied into paragraphs, each with a time stamp that jumps to that moment. Your copy is saved with your notes and stays private to you.'),
          h('label', { class: 'vh', for: 'tr-' + c.id }, 'Transcript text'), ta, h('div', { class: 'ctl' }, btn('Tidy up and save', function () { var p = cleanTranscript(ta.value).map(function (x) { return x[0] == null ? { x: x[1] } : { t: x[0], x: x[1] }; }); if (!p.length) return; var body = { p: p.slice(0, 2000) }; doc.set(body); show(body); }, 'pri sm')));
      }
    }
    doc = A.textDoc('tr-' + c.id, function (d) { show(d); });
    return box;
  }

  // the list of recordings for a lecture, with the player above it where video can play in the page
  A.watchBlock = function (l) {
    var slot = h('div', { class: 'vslot' }), hole = h('div', { class: 'pinhole', hidden: true }), rows = {}, box = h('div', { class: 'watch' });
    function desc(v) { return { id: v[0], title: A.vidName(l, v), key: l.id + '_v_' + v[0], len: v[2], lid: l.id }; }
    function nextUnwatched(after) { var vs = l.vids, start = after ? vs.findIndex(function (v) { return v[0] === after; }) + 1 : 0, i; for (i = start; i < vs.length; i++) if (!A.done(l.id + '_v_' + vs[i][0])) return vs[i]; return null; }
    function paint() {
      var c = Video.cur; hole.hidden = !(c && Video.pinned);
      if (c && Video.pinned) hole.replaceChildren(ic('pin'), ' Playing in the corner: ' + c.title + '. ', btn('Bring it back here', function () { Video.pin(false); }, 'sm'));
      l.vids.forEach(function (v) { var r = rows[v[0]]; r.classList.toggle('cur', !!(c && c.id === v[0])); r.setChecked(A.done(l.id + '_v_' + v[0])); });
    }
    var list = h('div', { class: 'rows' }, l.vids.map(function (v) {
      var c = desc(v), tr = h('details', { class: 'tr' }, h('summary', null, 'Transcript')), loaded = false, at = +A.pos('v_' + v[0]) || 0;
      tr.addEventListener('toggle', function () { if (tr.open && !loaded) { loaded = true; tr.append(transcriptView(c)); } });
      var head = Video.ok ? [btn([ic('play', 'fill'), at > 5 ? 'Resume' : 'Play'], function () { Video.play(c, true); if (Video.el.scrollIntoView && !Video.pinned) Video.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 'sm pri'), ' ', h('b', null, c.title)]
        : [A.ext('https://youtu.be/' + v[0] + (at > 5 ? '?t=' + at : ''), [ic('play', 'fill'), ' ', c.title])];
      return (rows[v[0]] = A.checkRow(c.key, head, A.fmtVid(v[2]) + (at > 5 && Video.ok ? ', stopped at ' + A.fmtVid(at) : ''), tr));
    }));
    if (Video.ok) {
      Video.attach(slot); Video.onChange = paint;
      Video.onEnd = function (c) { if (c.lid !== l.id) return; var nx = nextUnwatched(c.id); if (nx) Video.play(desc(nx), true); };
      if (!Video.cur) { var first = nextUnwatched() || l.vids[0]; Video.play(desc(first), false); }
      A.cleanups.push(function () { Video.detach(); });
      box.append(slot, hole, list, h('p', { class: 'hint' }, 'A recording is ticked off when you reach its end. Pin the player to keep watching while you read, take notes or move to another page.'));
    } else {
      box.append(h('div', { class: 'panel novid' }, h('b', null, ENV.file ? 'Videos play here when the site is started from its launcher' : 'Videos open on YouTube from this page'),
        h('span', { class: 'hint' }, ENV.file ? 'YouTube refuses to play inside a page that was opened as a file. Double-click "Open Study Desk.command" in the course folder instead, and the videos will play right here.' : 'YouTube cannot play inside a page that Claude hosts. The copy of this site in your course folder plays every recording right here, with speed control, a pinned player and resume. Start it with "Open Study Desk.command".')), list);
    }
    paint();
    return box;
  };

  /* ================= my notes, written with LaTeX ================= */
  A.notesEditor = function (l) {
    var id = 'mine-' + l.id, ta = h('textarea', { id: id, spellcheck: 'true', placeholder: 'Write here. Put mathematics between dollar signs: $V^*(s) = \\max_a Q^*(s,a)$ sits in the line, and $$ ... $$ on its own lines makes a displayed equation. Lines that begin with # are headings, lines that begin with - are list items, and **two stars** make bold.' });
    var pv = h('div', { class: 'pv', 'aria-label': 'Preview' }), st = h('span', { class: 'hint', 'aria-live': 'polite' }), wrap = h('div', { class: 'mynotes' }, ta, pv), typed = false, tmr = 0, ptm = 0;
    function preview() { if (ta.value.trim()) A.md(pv, ta.value); else pv.replaceChildren(h('p', { class: 'hint' }, 'The typeset preview appears here as you write.')); }
    function saveNow() { clearTimeout(tmr); tmr = 0; doc.set({ text: ta.value.slice(0, 120000) }); st.textContent = 'Saved at ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + (A.Remote.mode === 'ok' ? ', to your Claude account' : ', in this browser'); }
    function changed() { typed = true; st.textContent = 'Typing…'; clearTimeout(tmr); tmr = setTimeout(saveNow, 900); clearTimeout(ptm); ptm = setTimeout(preview, 180); }
    function insert(before, after, sample) {
      var s = ta.selectionStart, e = ta.selectionEnd, mid = ta.value.slice(s, e) || sample || '';
      ta.setRangeText(before + mid + (after || ''), s, e, 'end'); ta.focus(); ta.selectionStart = s + before.length; ta.selectionEnd = s + before.length + mid.length; changed();
    }
    var doc = A.textDoc('note-' + l.id, function (d, fromRemote) { if (!typed || !fromRemote) { ta.value = d && typeof d.text === 'string' ? d.text : ''; preview(); if (d && d.t) st.textContent = 'Last saved ' + A.fmtDate(d.t); } });
    ta.addEventListener('input', changed);
    A.cleanups.push(function () { clearTimeout(ptm); if (tmr) { clearTimeout(tmr); if (typed) doc.set({ text: ta.value.slice(0, 120000) }); } });
    var tools = [['Inline math', '$', '$', 'x^2'], ['Equation', '\n$$\n', '\n$$\n', 'P(h \\mid d) \\propto P(d \\mid h)\\,P(h)'], ['Fraction', '\\frac{', '}{}', 'a'], ['Sum', '\\sum_{i=1}^{n} ', '', ''], ['Subscript', '_{', '}', 't'], ['Heading', '\n## ', '\n', 'Heading'], ['List item', '\n- ', '', 'item'], ['Bold', '**', '**', 'key idea']];
    var mode = A.tabs([['both', 'Write and preview'], ['write', 'Write'], ['read', 'Preview']], 'both', function (m) { ta.hidden = m === 'read'; pv.hidden = m === 'write'; wrap.style.gridTemplateColumns = m === 'both' ? '' : '1fr'; if (m !== 'write') preview(); });
    return h('div', null, h('div', { class: 'ctl' }, mode, tools.map(function (t) { return btn(t[0], function () { insert(t[1], t[2], t[3]); }, 'sm'); })),
      h('label', { class: 'vh', for: id }, 'My notes for this lecture'), wrap,
      h('div', { class: 'ctl' }, st, btn('Copy everything', function () { var done = function () { A.toast('Notes copied', 'check'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); }); else ta.select(); }, 'sm')));
  };

  /* ================= highlighting the notes ================= */
  // The notes are treated as one run of characters; each typeset formula counts as a single character, and the furniture this
  // site adds around the notes (key-point boxes, slide strips, figures) is skipped. A highlight is a pair of positions in that run.
  function units(root) {
    var out = [], pos = 0;
    (function walk(n) {
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { if (c.length) { out.push({ node: c, start: pos, len: c.length }); pos += c.length; } }
        else if (c.nodeType === 1) {
          if (c.hasAttribute('data-x') || c.nodeName === 'svg' || c.nodeName === 'SCRIPT' || c.nodeName === 'STYLE') continue;
          if (c.classList.contains('katex')) { out.push({ el: c, start: pos, len: 1 }); pos += 1; } else walk(c);
        }
      }
    })(root);
    out.total = pos; return out;
  }
  function flat(us) { return us.map(function (u) { return u.el ? '￼' : u.node.nodeValue; }).join(''); }
  function offsetOf(root, us, c, o, isEnd) { // position of a selection boundary in the run
    var pre = document.createRange(), n = 0, i, u; try { pre.setStart(root, 0); pre.setEnd(c, o); } catch (e) { return null; }
    for (i = 0; i < us.length; i++) {
      u = us[i];
      if (u.el) { if (u.el.contains(c)) return n + (isEnd ? 1 : 0); if (pre.comparePoint(u.el.parentNode, Array.prototype.indexOf.call(u.el.parentNode.childNodes, u.el) + 1) <= 0) n += 1; else return n; }
      else { if (u.node === c) return n + o; if (pre.comparePoint(u.node, u.node.length) <= 0) n += u.len; else return n; }
    }
    return n;
  }
  function paintOne(root, hl) {
    var us = units(root), i, u, a, b, node, m;
    for (i = us.length - 1; i >= 0; i--) { // back to front, so earlier text nodes are not disturbed
      u = us[i]; a = Math.max(hl.s, u.start); b = Math.min(hl.e, u.start + u.len); if (a >= b) continue;
      m = document.createElement('mark'); m.className = 'hl hl-' + hl.c; m.setAttribute('data-h', hl.id);
      if (u.el) { u.el.parentNode.insertBefore(m, u.el); m.append(u.el); }
      else { node = u.node; if (b - u.start < node.length) node.splitText(b - u.start); if (a - u.start > 0) node = node.splitText(a - u.start); node.parentNode.insertBefore(m, node); m.append(node); }
    }
  }
  function unpaint(root, id) { root.querySelectorAll(id ? 'mark.hl[data-h="' + id + '"]' : 'mark.hl').forEach(function (m) { var p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); m.remove(); p.normalize(); }); }
  A.highlighter = function (root, l, onChange) {
    var items = [], bar = null, shownAt = 0, doc;
    function hideBar() { if (bar) { bar.remove(); bar = null; } }
    function onScroll() { if (Date.now() - shownAt > 350) hideBar(); } // a scroll that merely finishes as the bar appears should not dismiss it
    function persist() { doc.set(items.length ? { h: items.map(function (x) { return { id: x.id, s: x.s, e: x.e, c: x.c, q: x.q }; }) } : null); if (onChange) onChange(items); }
    function repaint() {
      unpaint(root); var text = flat(units(root));
      items.forEach(function (x) {
        x.lost = false;
        if (text.substr(x.s, x.q.length) !== x.q) { var at = text.indexOf(x.q); if (at >= 0) { x.e = at + (x.e - x.s); x.s = at; } else x.lost = true; }
        if (!x.lost) paintOne(root, x);
      });
      if (onChange) onChange(items);
    }
    function showBar(rect, kids) {
      hideBar(); shownAt = Date.now(); bar = h('div', { class: 'hlbar', role: 'toolbar', 'aria-label': 'Highlight' }, kids); document.body.append(bar);
      var w = bar.offsetWidth, x = clamp(rect.left + rect.width / 2 - w / 2 + window.scrollX, 8 + window.scrollX, window.scrollX + document.documentElement.clientWidth - w - 8), y = rect.top + window.scrollY - bar.offsetHeight - 8;
      if (y < window.scrollY + 64) y = rect.bottom + window.scrollY + 8;
      bar.style.left = x + 'px'; bar.style.top = y + 'px';
    }
    function swatches(pick) { return ['y', 'g', 'p', 'b'].map(function (c) { return h('button', { type: 'button', class: 'sw ' + c, 'aria-label': { y: 'Yellow', g: 'Green', p: 'Pink', b: 'Blue' }[c], onmousedown: function (e) { e.preventDefault(); }, onclick: function () { pick(c); } }); }); }
    function onSelect() {
      var sel = window.getSelection(); if (!sel || !sel.rangeCount || sel.isCollapsed) return;
      var r = sel.getRangeAt(0); if (!root.contains(r.commonAncestorContainer)) return;
      var us = units(root), s = offsetOf(root, us, r.startContainer, r.startOffset, false), e = offsetOf(root, us, r.endContainer, r.endOffset, true); if (s == null || e == null || e <= s) return;
      var text = flat(us).slice(s, e); if (!text.trim()) return;
      while (/\s/.test(text.charAt(0))) { text = text.slice(1); s++; } while (/\s/.test(text.charAt(text.length - 1))) { text = text.slice(0, -1); e--; }
      showBar(r.getBoundingClientRect(), [h('span', null, 'Highlight')].concat(swatches(function (c) {
        if (items.length >= 400) { A.toast('That is the most highlights one lecture can hold'); hideBar(); return; }
        var x = { id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), s: s, e: e, c: c, q: text.slice(0, 300) };
        items.push(x); items.sort(function (p, q) { return p.s - q.s; }); sel.removeAllRanges(); hideBar(); paintOne(root, x); persist();
      })));
    }
    function onMark(m) {
      var x = items.filter(function (i) { return i.id === m.getAttribute('data-h'); })[0]; if (!x) return;
      showBar(m.getBoundingClientRect(), swatches(function (c) { x.c = c; root.querySelectorAll('mark.hl[data-h="' + x.id + '"]').forEach(function (k) { k.className = 'hl hl-' + c; }); hideBar(); persist(); })
        .concat([h('button', { type: 'button', onmousedown: function (e) { e.preventDefault(); }, onclick: function () { items = items.filter(function (i) { return i !== x; }); unpaint(root, x.id); hideBar(); persist(); } }, 'Remove')]));
    }
    var later = debounce(onSelect, 10);
    root.addEventListener('mouseup', function (e) { var sel = window.getSelection(); if (sel && !sel.isCollapsed) { later(); return; } var m = e.target.closest && e.target.closest('mark.hl'); if (m) onMark(m); else hideBar(); });
    root.addEventListener('touchend', debounce(onSelect, 350)); root.addEventListener('keyup', function (e) { if (e.shiftKey) later(); });
    function away(e) { if (bar && !bar.contains(e.target) && !root.contains(e.target)) hideBar(); }
    document.addEventListener('mousedown', away); window.addEventListener('scroll', onScroll, { passive: true });
    A.cleanups.push(function () { document.removeEventListener('mousedown', away); window.removeEventListener('scroll', onScroll); hideBar(); });
    doc = A.textDoc('hl-' + l.id, function (d) { items = d && Array.isArray(d.h) ? d.h.filter(function (x) { return A.isObj(x) && typeof x.s === 'number' && typeof x.e === 'number' && x.e > x.s && typeof x.q === 'string'; }).map(function (x) { return { id: String(x.id), s: x.s, e: x.e, c: /^[ygpb]$/.test(x.c) ? x.c : 'y', q: x.q }; }) : []; repaint(); });
    return {
      items: function () { return items; },
      jump: function (id) { var m = root.querySelector('mark.hl[data-h="' + id + '"]'); if (m) { m.scrollIntoView({ block: 'center', behavior: 'smooth' }); m.animate && m.animate([{ outline: '3px solid var(--accent)' }, { outline: '3px solid transparent' }], { duration: 1400 }); } },
      remove: function (id) { items = items.filter(function (i) { return i.id !== id; }); unpaint(root, id); persist(); }
    };
  };
})();
