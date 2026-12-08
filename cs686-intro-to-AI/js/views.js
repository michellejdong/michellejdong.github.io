/* CS 686 Study Desk, pages: home, a lecture, study plan, hours log, flashcards, the lab, the library. */
(function () {
  'use strict';
  var A = window.App, C = A.C, D = A.D, h = A.h, btn = A.btn, ic = A.ic, LEC = A.LEC, ENV = A.ENV, section = A.section, fmtHM = A.fmtHM, clamp = A.clamp;
  function S() { return A.state(); }
  var WORLD = { intro: 'Start here', drep: 'A certain world: represent and reason', dplan: 'A certain world: plan', dlearn: 'A certain world: learn', urep: 'An uncertain world: represent and reason', uplan: 'An uncertain world: plan', ulearn: 'An uncertain world: learn' };

  /* ---------- pieces ---------- */
  function demoBox(id) {
    var d = D.byId[id], l = LEC[d.lec], body = h('div'), box = h('section', { class: 'demo w-' + (l ? l.part : 'intro'), 'aria-label': d.title }, h('h3', null, d.title), h('p', null, d.blurb), body);
    try { var c = d.mount(body); if (typeof c === 'function') A.cleanups.push(c); } catch (e) { body.append(h('p', { class: 'hint' }, 'This demo could not start in this browser.')); if (window.console) console.error(e); }
    function tried() { box.removeEventListener('pointerdown', tried); box.removeEventListener('input', tried); if (!A.done('demo_' + id)) A.setDone('demo_' + id, true); }
    box.addEventListener('pointerdown', tried); box.addEventListener('input', tried);
    return box;
  }
  A.demoBox = demoBox;
  function lnode(l, nx, small) {
    var pr = A.lecProg(l);
    return h('a', { class: 'lnode w-' + l.part + (pr >= 0.995 ? ' done' : nx === l ? ' next' : ''), href: '#lec-' + l.id, style: '--p:' + Math.round(pr * 100) }, h('span', { class: 'n' }, h('span', null, l.n)), h('span', null, l.title, small ? null : h('small', null, A.starRow(A.stars(l)), ' ', fmtHM(l.secs / 60) + ' of video')));
  }
  function firstSentence(s) { var i = s.indexOf('. '); return i > 0 ? s.slice(0, i + 1) : s; }
  function resRow(r) { var play = A.playHere(r[3], r[1]); return h('div', { class: 'row' }, h('span', { class: 'kind' }, A.KIND[r[0]] || ''), h('div', { class: 'grow' }, A.link(r[3], r[1]), h('small', null, r[2] + '. ' + r[4])), play); }
  A.conceptPop = function (key) { var close = A.overlay(h('div', { class: 'lbx', role: 'dialog', 'aria-label': 'Definition', style: 'max-width:760px' }, h('div', { class: 'tbar' }, h('b', null, 'Definition'), btn([ic('x')], function () { close(); }, 'sm')), h('div', { style: 'padding:12px' }, A.conceptCard(key, { open: true, noId: true, onPick: function (k) { close(); A.conceptPop(k); } })))); };

  /* ---------- practice questions ---------- */
  // pool: [{lid, i}]. A round asks `size` of them: never seen first, then missed, then the ones answered longest ago.
  A.quizRound = function (pool, size, opt) {
    opt = opt || {};
    var st = S(), qk = function (p) { return p.lid + '_q' + p.i; }, wrap = h('div');
    var order = pool.map(function (p) { var r = st.qq[qk(p)]; return { p: p, rank: !r ? 0 : r[0] ? 2 : 1, t: r ? r[1] : 0, j: Math.random() }; }).sort(function (a, b) { return a.rank - b.rank || (a.rank === 2 ? a.t - b.t : 0) || a.j - b.j; });
    var qs = order.slice(0, Math.min(size, order.length)).sort(function (a, b) { return a.j - b.j; }).map(function (o) { return o.p; }), ans = [], res = h('p', { class: 'readout', 'aria-live': 'polite' }), again = h('div', { class: 'ctl' });
    function result() {
      var n = ans.filter(function (x) { return x !== undefined; }).length, right = qs.filter(function (p, i) { return ans[i] === C.notes[p.lid].quiz[p.i].a; }).length;
      if (n < qs.length) { res.textContent = 'Answered ' + n + ' of ' + qs.length + '.'; return; }
      var pct = Math.round(100 * right / qs.length), msg = right + ' of ' + qs.length + ' correct (' + pct + '%). ';
      if (opt.lid && qs.length >= 5) { var best = A.quizBest(LEC[opt.lid]); if (best == null || pct > best) A.award(function () { S().quiz[opt.lid] = [pct, Date.now()]; }); msg += pct >= 80 ? 'That passes this lecture’s practice.' : 'A pass is 80%. Read the explanations, then try another round.'; if (pct === 100) A.cheer('A perfect round', 'target'); }
      res.textContent = msg; again.replaceChildren(btn('Another round', function () { var nx = A.quizRound(pool, size, opt); wrap.replaceWith(nx); A.polish(nx); if (nx.scrollIntoView) nx.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 'pri'));
      if (opt.onDone) opt.onDone(pct);
    }
    wrap.append.apply(wrap, qs.map(function (p, i) {
      var q = C.notes[p.lid].quiz[p.i], why = h('div', { class: 'why' }), opts = h('div', { class: 'opts' }, q.o.map(function (o, j) {
        var b = A.html('button', null, o); b.type = 'button';
        b.addEventListener('click', function () {
          if (ans[i] !== undefined) return; ans[i] = j;
          Array.prototype.forEach.call(opts.children, function (x, k) { x.disabled = true; if (k === q.a) x.classList.add('right'); else if (k === j) x.classList.add('wrong'); });
          why.innerHTML = (j === q.a ? '<b>Correct.</b> ' : '<b>Not quite.</b> ') + q.w; A.polish(why); // explanations written for this site
          A.award(function () { S().qq[qk(p)] = [j === q.a ? 1 : 0, Date.now()]; }); result();
        });
        return b;
      }));
      return A.polish(h('div', { class: 'q' }, opt.mixed ? h('div', { style: 'margin-bottom:6px' }, h('a', { class: 'tag w w-' + LEC[p.lid].part, href: '#lec-' + p.lid }, 'Lecture ' + LEC[p.lid].n + ': ' + LEC[p.lid].title)) : null, A.html('p', null, (i + 1) + '. ' + q.q), opts, why), 1);
    }));
    wrap.append(res, again); result();
    return wrap;
  };
  function quizBlock(l) {
    var n = C.notes[l.id].quiz.length, pool = C.notes[l.id].quiz.map(function (q, i) { return { lid: l.id, i: i }; }), slot = h('div'), info = h('span', { class: 'hint' });
    function paint() { var b = A.quizBest(l), seen = pool.filter(function (p) { return S().qq[p.lid + '_q' + p.i]; }).length; info.textContent = (b != null ? 'Best round: ' + b + '%. ' : '') + seen + ' of ' + n + ' questions tried.'; }
    function start(size) { slot.replaceChildren(A.quizRound(pool, size, { lid: l.id, onDone: paint })); A.polish(slot); }
    paint();
    return h('div', null, h('div', { class: 'ctl' }, btn('Start a round of ' + Math.min(6, n), function () { start(6); }, 'pri'), n > 6 ? btn('All ' + n + ' questions', function () { start(n); }) : null, info), slot);
  }

  /* ---------- tutor: asks Claude on your own account, where the page is hosted by Claude ---------- */
  var Sample = null, tutorSlots = [];
  if (ENV.hosted) window.claude.use('sample').then(function (fn) { Sample = fn || null; tutorSlots.forEach(function (f) { f(); }); }, function () { Sample = null; });
  var TUTOR_ERR = { rate_limited: 'Too many questions for now, or you have reached a usage limit. Try again later.', session_expired: 'You need to sign in to Claude again.', refused: 'Claude declined that question. Try asking it another way.', empty_completion: 'No answer came back. Try a shorter or simpler question.', prompt_too_large: 'That question is too long.', upstream_error: 'The answer was interrupted. You can ask again.' };
  function tutorView(l) {
    var wrap = h('section', { class: 'sec', id: 's-ask', hidden: true }, h('h2', null, ic('bulb'), 'Ask about this lecture', h('small', null, 'Answers come from Claude and count against your own Claude usage')));
    var n = C.notes[l.id], turns = [], chat = h('div', { class: 'chat' }), ta = h('textarea', { id: 'ask-' + l.id, rows: 2, placeholder: 'Ask a question about ' + l.title.toLowerCase() }), ctl = null, note = h('p', { class: 'hint', 'aria-live': 'polite' });
    var tmp = document.createElement('div'); tmp.innerHTML = n.body; // notes written for this site
    var rules = 'You are a patient tutor for a graduate student preparing for CS 686, Introduction to Artificial Intelligence, at the University of Waterloo. The course follows Poole and Mackworth, Artificial Intelligence: Foundations of Computational Agents, 2nd edition. The student is a graduate student who is comfortable with university mathematics. ' +
      'Answer questions about the lecture below. Be accurate and concrete, prefer a small worked example to a general statement, and say so plainly when something is outside the lecture. Spell out abbreviations the first time. Keep answers under about 250 words unless asked for more. ' +
      'Format: plain paragraphs, optional short lists with "- ", **bold** for a key term, LaTeX math inside \\( \\) or \\[ \\]. No headings and no tables.\n\n' +
      'LECTURE ' + l.n + ': ' + l.title + '\nSummary: ' + n.sum + '\nKey points:\n- ' + n.keys.join('\n- ') + '\n\nStudy notes (may be cut short):\n' + tmp.textContent.replace(/\s+/g, ' ').slice(0, 9000);
    var askB = btn('Ask', function () { ask(ta.value); }, 'pri'), stopB = btn('Stop', function () { if (ctl) ctl.abort(); }); stopB.hidden = true;
    function ask(q) {
      q = String(q || '').trim(); if (!q || !Sample || ctl) return;
      ta.value = ''; note.textContent = ''; turns.push({ role: 'user', content: q });
      var out = h('div', { class: 'msg' }, 'Thinking…'); chat.append(h('div', { class: 'msg me' }, q), out);
      ctl = new AbortController(); askB.disabled = true; stopB.hidden = false;
      Sample([{ role: 'user', content: rules }].concat(turns.slice(-8)), { cache: false, signal: ctl.signal, onText: function (u) { out.textContent = u.text; } })
        .then(function (r) { A.md(out, r.text); turns.push({ role: 'assistant', content: r.text }); if (r.truncated) note.textContent = 'The answer was cut short. Ask for less at a time.'; },
          function (e) {
            var code = e && e.code; turns.pop();
            if (e && e.text && code !== 'refused') A.md(out, e.text); else out.remove();
            if (code === 'not_granted' || code === 'sampling_disabled' || code === 'not_declared' || code === 'capability_disabled' || code === 'capability_removed') { wrap.hidden = true; Sample = null; }
            else if (code !== 'cancelled') note.textContent = TUTOR_ERR[code] || TUTOR_ERR.upstream_error;
          })
        .then(function () { ctl = null; askB.disabled = false; stopB.hidden = true; });
    }
    var quick = ['Explain the main idea of this lecture another way.', 'Give me a small worked example with numbers.', 'Ask me three harder questions, one at a time, and check my answers.', 'What do students usually get wrong here?'];
    wrap.append(h('div', { class: 'ctl' }, quick.map(function (q) { return btn(q, function () { ask(q); }, 'sm'); })), chat, h('label', { class: 'vh', for: 'ask-' + l.id }, 'Your question'), ta, h('div', { class: 'ctl' }, askB, stopB), note);
    var reveal = function () { if (Sample) wrap.hidden = false; }; tutorSlots.push(reveal); reveal();
    A.cleanups.push(function () { tutorSlots = tutorSlots.filter(function (f) { return f !== reveal; }); if (ctl) ctl.abort(); });
    return wrap;
  }

  /* ---------- home ---------- */
  A.views.home = function () {
    var st = S(), p = A.overall(), nx = A.nextItem(), nl = A.nextLecture(), tm = A.totalMin(), wk = A.weekMin(), goal = st.set.goal * 60, now = new Date(), term = A.parseDay(C.course.termStart), daysTo = Math.ceil((term - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / A.DAY), lv = A.level(), left = A.hoursLeft(), sk = A.streak();
    var el = h('div');
    el.append(h('div', { class: 'hero' }, h('div', null, h('h1', null, 'Introduction to Artificial Intelligence'),
      h('p', null, 'CS 686, from Jesse Hoey’s recorded lectures: sixteen lectures, 42 recordings, ten hours of video. ' + (daysTo > 0 ? 'Winter 2027 classes begin ' + A.fmtDate(term) + ', in ' + daysTo + (daysTo === 1 ? ' day.' : ' days.') : 'Winter 2027 classes began ' + A.fmtDate(term) + '.'))),
      h('div', { class: 'lv' }, h('div', { class: 'badge-lv', 'aria-hidden': 'true' }, String(lv.n)), h('div', null, h('b', null, 'Level ' + lv.n + ': ' + lv.name), h('span', null, lv.hi == null ? lv.pts + ' points. The top level.' : (lv.hi - lv.pts) + ' points to ' + lv.next)))));
    var quests = A.quests();
    el.append(h('div', { class: 'grid g2', style: 'margin-top:14px' },
      h('div', { class: 'panel nextup' }, h('span', { class: 'k' }, nx ? 'Next up' : 'All done'), nx ? h('h2', null, A.lecName(nx.l)) : h('h2', null, 'You have finished every lecture.'), nx ? h('p', { style: 'margin:0' }, nx.text + '.') : h('p', { style: 'margin:0' }, 'Keep the ideas fresh with flashcards and the exam review.'), nx ? A.html('p', 'hint', firstSentence(C.notes[nx.l.id].sum)) : null,
        h('div', { class: 'ctl', style: 'margin:4px 0 0' }, nx ? h('a', { class: 'btn gold', href: '#lec-' + nx.l.id }, [ic('play', 'fill'), 'Continue']) : h('a', { class: 'btn gold', href: '#review' }, 'Open the exam review'), nx && !st.timer.on ? btn('Start the timer on it', function () { A.timerStart(nx.l.id); location.hash = 'lec-' + nx.l.id; }) : null)),
      h('div', { class: 'panel' }, h('h2', { style: 'font-size:1.15rem;margin-bottom:4px' }, 'Today'), quests.map(function (q) { var dn = q.v >= q.of; return h('div', { class: 'quest' + (dn ? ' done' : '') }, h('span', { class: 'qi' }, ic(dn ? 'check' : q.icon)), h('span', { class: 'qt' }, q.t, h('small', null, dn ? 'Done' : Math.floor(q.v) + ' of ' + q.of + (q.unit ? ' ' + q.unit : ''))), h('div', { class: 'meter', style: 'width:5rem;margin:0' }, h('i', { style: 'width:' + clamp(100 * q.v / q.of, 0, 100).toFixed(0) + '%' }))); }))));
    el.append(h('div', { class: 'grid g4', style: 'margin-top:14px' },
      h('div', { class: 'panel stat' }, h('b', null, Math.round(p * 100) + '%'), h('span', null, 'of the course done'), h('div', { class: 'meter' }, h('i', { style: 'width:' + (100 * p).toFixed(1) + '%' }))),
      h('div', { class: 'panel stat' }, h('b', null, fmtHM(wk)), h('span', null, 'this week, goal ' + fmtHM(goal)), h('div', { class: 'meter' }, h('i', { style: 'width:' + clamp(100 * wk / goal, 0, 100).toFixed(0) + '%' }))),
      h('div', { class: 'panel stat' }, h('b', null, fmtHM(tm)), h('span', null, 'studied in total'), h('div', { class: 'hint', style: 'margin-top:6px' }, left > 0 ? 'About ' + fmtHM(left * 60) + ' to go' + (tm >= 120 && p >= 0.08 ? ' at your pace' : '') : 'Nothing left')),
      h('div', { class: 'panel stat' }, h('b', null, sk + (sk === 1 ? ' day' : ' days')), h('span', null, 'in a row'), h('div', { class: 'hint', style: 'margin-top:6px' }, sk ? 'Study today to keep it going' : 'Any study today starts a streak'))));

    // where the slide decks have not been found yet, offer to add them once
    var slideSlot = h('div'); el.append(slideSlot);
    A.Slides.status().then(function (o) {
      var n = C.lectures.filter(function (l) { return o[l.id]; }).length; if (n >= C.lectures.length || !slideSlot.isConnected) return;
      slideSlot.replaceChildren(h('div', { class: 'panel', style: 'margin-top:14px' }, h('h2', { style: 'font-size:1.15rem;margin-bottom:6px' }, n ? 'Slide decks ready to read here: ' + n + ' of ' + C.lectures.length : 'Read the slides inside this site'),
        h('p', { class: 'hint', style: 'margin:0 0 10px;max-width:76ch' }, 'Add your copies of the lecture slides once. After that every lecture page has a slide reader, and the notes show the slides’ own figures beside each section.'), A.slideImporter(function () { A.route(true); }, true)));
    });

    var s1 = section('map', 'The course map', 'Seven parts. Gold marks where you are.', 'map');
    s1.append(h('div', { class: 'worlds' }, C.parts.map(function (pt) {
      var ls = C.lectures.filter(function (l) { return l.part === pt.id; }), dn = ls.filter(function (l) { return A.lecProg(l) >= 0.995; }).length;
      return h('section', { class: 'world w-' + pt.id, style: 'grid-area:' + pt.id }, h('header', null, h('b', null, pt.title), h('span', null, WORLD[pt.id] + '. ' + dn + ' of ' + ls.length + ' done')), h('div', { class: 'nodes' }, ls.map(function (l) { return lnode(l, nl); })));
    })), h('p', { class: 'legend' }, 'The lectures run in number order: across the middle row, then across the bottom row. A star each for the recordings, for the slides, readings and notes, and for a practice round at 80%.'));
    el.append(s1);

    var got = {}; A.earned().forEach(function (b) { got[b[0]] = 1; });
    var s2 = section('badges', 'Badges', Object.keys(got).length + ' of ' + A.BADGES.length + ' earned', 'trophy');
    s2.append(h('div', { class: 'badges' }, A.BADGES.map(function (b) { return h('div', { class: 'badge' + (got[b[0]] ? ' got' : ''), title: b[4] }, h('span', { class: 'bi' }, ic(b[2])), b[1], h('small', { style: 'font-weight:400;color:var(--ink2)' }, got[b[0]] ? 'Earned' : b[4])); })));
    el.append(s2);

    var s3 = section('week', 'This week', '', 'chart'), days = A.byDay(), mon = A.monday(now), mx = 30, i, cells = [];
    for (i = 0; i < 7; i++) mx = Math.max(mx, days[A.dayKey(A.addDays(mon, i))] || 0);
    for (i = 0; i < 7; i++) { var d = A.addDays(mon, i), m = days[A.dayKey(d)] || 0; cells.push(h('div', { class: A.dayKey(d) === A.dayKey(now) ? 'today' : '' }, h('i', { style: 'height:' + (100 * m / mx).toFixed(0) + '%' }), h('span', null, m ? fmtHM(m) : ' '), h('span', null, A.WD[d.getDay()]))); }
    var todo = { v: 0, vs: 0, sl: 0, rd: 0, nt: 0, qz: 0 };
    C.lectures.forEach(function (l) { var q = A.lecParts(l); todo.v += l.vids.length - q.vn; todo.vs += l.secs - q.vs; if (!q.slides) todo.sl++; todo.rd += l.read.length - q.rd; if (!q.notes) todo.nt++; if (!q.quiz) todo.qz++; });
    s3.append(h('div', { class: 'grid g2' }, h('div', { class: 'panel' }, h('div', { class: 'days' }, cells), h('p', { class: 'hint', style: 'margin:10px 0 0' }, 'The timer at the top records a session each time you stop it. You can also add time by hand in the ', h('a', { href: '#log' }, 'hours log'), '.')),
      h('div', { class: 'panel' }, h('b', { style: 'font-family:var(--ui)' }, 'Still to do'), h('ul', { class: 'goals', style: 'margin-top:6px' }, h('li', null, todo.v + ' recordings (' + fmtHM(todo.vs / 60) + ')'), h('li', null, todo.sl + ' slide decks'), h('li', null, todo.rd + ' textbook sections'), h('li', null, todo.nt + ' sets of notes'), h('li', null, todo.qz + ' practice rounds to pass')), h('p', { class: 'hint', style: 'margin:8px 0 0' }, h('a', { href: '#plan' }, 'Week-by-week plan'), ' and ', h('a', { href: '#review' }, 'exam review')))));
    el.append(s3);
    return el;
  };

  /* ---------- a lecture ---------- */
  var LT = {};
  A.views.lec = function (id) {
    var l = LEC[id], n = C.notes[id], part = A.partOf(l), el = h('div', { class: 'w-' + l.part }), dock = h('div', { class: 'dock' }), prev = C.lectures[l.idx - 1], nxt = C.lectures[l.idx + 1];
    var ds = (C.derive || []).filter(function (d) { return d.lec === id; }), tasks = (C.enrich[id] && C.enrich[id].tasks) || [], panels = {}, tabBar, hl = null, viewer = null, slideRow = null, heads = [];
    var chips = h('div', { class: 'objs' }), ringB = h('b'), ring = h('span', { class: 'ring big', role: 'img' }, ringB), starBox = h('span');
    function chip(label, done, icon, go) { return h('button', { type: 'button', class: 'obj' + (done ? ' done' : ''), onclick: go }, ic(done ? 'check' : icon), label); }
    function paintHead() {
      var q = A.lecParts(l), pr = Math.round(A.lecProg(l) * 100), qb = A.quizBest(l);
      ring.style.setProperty('--p', pr); ring.setAttribute('aria-label', pr + ' percent done'); ringB.textContent = pr + '%'; starBox.replaceChildren(A.starRow(A.stars(l)));
      chips.replaceChildren(chip('Recordings ' + q.vn + ' of ' + l.vids.length, q.vn === l.vids.length, 'play', function () { var w = el.querySelector('.watch'); if (w) w.scrollIntoView({ behavior: 'smooth', block: 'start' }); }),
        chip('Slides', q.slides, 'slides', function () { jump('s-slides'); }), chip('Reading ' + q.rd + ' of ' + l.read.length, q.rd === l.read.length, 'book', function () { jump('s-read'); }),
        chip('Notes', q.notes, 'pencil', function () { jump('s-notes'); }), chip(qb != null ? 'Practice, best ' + qb + '%' : 'Practice round', q.quiz, 'quiz', function () { show('practice'); tabBar.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
      if (slideRow) slideRow.setChecked(q.slides);
    }
    A.onRefresh = paintHead;
    el.append(h('div', { class: 'lhead' }, h('div', null, h('div', { class: 'kicker' }, part.title, h('span', { class: 'tag w' }, 'Lecture ' + l.n), h('span', { style: 'font-weight:400;color:var(--ink2)' }, 'Given ' + l.dates)), h('h1', null, l.title), A.html('p', null, n.sum), chips),
      h('div', { style: 'display:grid;gap:8px;justify-items:center' }, ring, starBox, !S().timer.on ? btn([ic('clock'), 'Time this'], function (e) { A.timerStart(l.id); e.currentTarget.remove(); }, 'sm') : null)));

    var sw = section('watch', 'Watch', 'Jesse Hoey’s recordings, ' + fmtHM(l.secs / 60) + ' in all', 'play'); sw.append(A.watchBlock(l)); el.append(sw);

    function jump(sid) { show('learn'); var t = el.querySelector('#' + sid); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    function learn() {
      var box = h('div');
      box.append(h('nav', { class: 'subnav', style: 'position:static', 'aria-label': 'Parts of this page' }, [['s-keys', 'Key points'], ['s-slides', 'Slides'], ['s-read', 'Read'], ['s-notes', 'Notes']].map(function (x) { return h('button', { type: 'button', onclick: function () { jump(x[0]); } }, x[1]); })));
      var s0 = section('keys', 'What to take away', '', 'star');
      s0.append(h('ol', { class: 'keys' }, n.keys.map(function (k) { return A.html('li', null, '<div>' + k + '</div>'); })), h('h3', { style: 'font-size:1.05rem;margin:16px 0 6px' }, 'Afterwards you can'), h('ul', { class: 'goals' }, n.goals.map(function (g) { return A.html('li', null, g); })));
      box.append(s0);

      var s2 = section('slides', 'Slides', C.slideIdx[id].n + ' slides', 'slides'); viewer = A.slideViewer(l, { dock: dock, onDone: paintHead });
      slideRow = A.checkRow(id + '_slides', [h('b', null, 'I have read the slides'), h('small', null, 'Ticked for you when you reach the last slide. Your copy is "' + A.FILES[id] + '.pdf"; the lecturer’s is ', A.link(A.pdfUrl(l), 'here'), ', also as a ', A.link(C.base + l.slides + '-nup.pdf', 'six-per-page handout'), '.')]);
      var rows = [slideRow]; (l.hand || []).forEach(function (x) { rows.push(h('div', { class: 'row' }, h('span', { class: 'kind' }, 'Handout'), h('div', { class: 'grow' }, A.link(C.base + x[0] + '.pdf', x[1]), h('small', null, 'By the lecturer. ' + x[2])))); });
      s2.append(viewer, h('div', { class: 'rows', style: 'margin-top:12px' }, rows)); box.append(s2);

      var s3 = section('read', 'Read', 'Assigned: ' + n.assigned, 'book'), list = A.readList(l);
      s3.append(h('div', { class: 'rows' }, l.read.map(function (r, i) { var info = A.secInfo(r); return A.checkRow(A.rk(l, r), [A.link(info.url, info.label, null, list[i].title, list, i), info.inside ? h('small', null, 'This is ' + info.inside + ' in the online edition.') : null]); })),
        h('p', { class: 'hint' }, 'Poole and Mackworth, 2nd edition, free to read online. ', ENV.local ? 'A section opens beside this page, so you can read it next to the notes. ' : 'In the copy of this site in your course folder, a section opens beside the page instead of in a new tab. ', 'In the 3rd edition the same material is in ', l.e3.map(function (c, i) { return [i ? ' and ' : '', A.link(C.book3.pre + c + '.html', 'chapter ' + c + ', ' + C.book3.ch[c])]; }).reduce(function (a, b) { return a.concat(b); }, []), '.'));
      box.append(s3);

      var s4 = section('notes', 'Notes', 'Select any text to highlight it', 'pencil'), body = h('div', { class: 'prose' });
      body.innerHTML = n.body; // notes written for this site
      C.mathifyBody(body); A.typeset(body);
      // sections: number the headings, spell out abbreviations afresh in each, then add the key point, drawn figures and the slides' figures
      var kids = Array.prototype.slice.call(body.childNodes), groups = [], cur = null;
      kids.forEach(function (k) { if (k.nodeName === 'H3') { cur = { h: k, nodes: [] }; groups.push(cur); } else if (cur) cur.nodes.push(k); });
      heads = groups.map(function (g) { return g.h; });
      groups.forEach(function (g, i) {
        var counts = {}; A.expandAcr(g.h, counts, 1); g.nodes.forEach(function (k) { if (k.nodeType === 1) A.expandAcr(k, counts, 1); });
        g.h.id = 'n-' + id + '-' + i; g.h.prepend(h('span', { class: 'num', 'data-x': '1' }, String(i + 1)));
        var after = g.h, en = C.enrich[id], put = function (x) { if (x) { after.parentNode.insertBefore(x, after.nextSibling); after = x; } };
        if (en && en.k && en.k[i]) put(A.polish(h('div', { class: 'kp', 'data-x': '1' }, ic('star', 'fill'), A.html('div', null, '<small>Key point</small>' + en.k[i]))));
        if (g.nodes.length) after = g.nodes[g.nodes.length - 1]; // the drawn figures and the slides' figures close the section
        ((window.Plot && window.Plot.figures(id, i)) || []).forEach(put);
        put(A.slideStrip(l, i));
      });
      // a bold term that has a definition opens it
      body.querySelectorAll('b').forEach(function (b) { if (b.closest('[data-x]')) return; var t = b.textContent.trim().replace(/[.,:;]$/, ''), k = A.resolveTerm(t) || A.resolveTerm(t.replace(/s$/, '')); if (!k) return; b.classList.add('tlb'); b.tabIndex = 0; b.setAttribute('role', 'button'); b.title = 'Open the definition'; var f = function () { var sel = window.getSelection(); if (sel && !sel.isCollapsed) return; A.conceptPop(k); }; b.addEventListener('click', f); b.addEventListener('keydown', function (e) { if (e.key === 'Enter') f(); }); });
      hl = A.highlighter(body, l, function () { if (panels.mine && panels.mine._hl) panels.mine._hl(); });
      s4.append(body, h('div', { class: 'rows', style: 'margin-top:18px;max-width:76ch' }, A.checkRow(id + '_notes', h('b', null, 'I have studied these notes'))));
      box.append(s4);
      return box;
    }
    function defs() { return h('div', null, h('p', { class: 'hint', style: 'max-width:76ch' }, n.terms.length + ' definitions from this lecture. The whole course is in the ', h('a', { href: '#glossary' }, 'glossary'), ' and on the ', h('a', { href: '#concepts' }, 'concept map'), '.'), A.defList(l)); }
    function derivs() { return ds.length ? h('div', null, h('p', { class: 'hint', style: 'max-width:76ch' }, 'Each result one step at a time, with the reason for every line and the rule it uses.'), ds.map(function (d) { return A.derivation(d); })) : h('p', { class: 'hint' }, 'This lecture has no long derivation. All of them are listed under ', h('a', { href: '#derivations' }, 'Derivations'), '.'); }
    function practice() {
      var box = h('div');
      if (l.demos.length) { var s5 = section('try', 'Try it', l.demos.length + (l.demos.length === 1 ? ' experiment' : ' experiments'), 'flask'); l.demos.forEach(function (d) { if (D.byId[d]) s5.append(demoBox(d)); }); box.append(s5); }
      var s6 = section('quiz', 'Practice questions', 'Score 80% on a round to pass', 'quiz'); s6.append(quizBlock(l)); box.append(s6);
      if (tasks.length) { var s7 = section('tasks', 'Exam-style questions', 'Work them on paper first', 'target'); tasks.forEach(function (t, j) { s7.append(A.taskEl(l, t, j)); }); box.append(s7); }
      box.append(tutorView(l));
      return box;
    }
    function more() { var box = h('div'); box.append(h('p', { class: 'hint', style: 'max-width:76ch' }, 'Other people explaining the same ideas.' + (A.Video.ok ? ' YouTube videos can play here in the corner while you keep reading.' : '')), h('div', { class: 'rows' }, l.more.map(resRow))); return box; }
    function mine() {
      var list = h('div', { class: 'hllist' }), box = h('div', null, A.notesEditor(l), h('section', { class: 'sec' }, h('h2', null, ic('marker'), 'Your highlights', h('small', null, 'Select text in the notes to add one')), list));
      box._hl = function () {
        var items = hl ? hl.items() : [];
        list.replaceChildren.apply(list, items.length ? items.map(function (x) { return h('button', { type: 'button', class: 'hl-' + x.c, title: x.lost ? 'The notes changed and this passage could not be found again' : 'Go to this passage', onclick: function () { show('learn'); setTimeout(function () { hl.jump(x.id); }, 60); } }, x.q.replace(/￼/g, ' [formula] ') + (x.q.length >= 300 ? '…' : '')); }) : [h('p', { class: 'hint', style: 'margin:0' }, 'Nothing highlighted in this lecture yet.')]);
      };
      box._hl(); return box;
    }
    var BUILD = { learn: learn, defs: defs, derive: derivs, practice: practice, more: more, mine: mine }, holder = h('div');
    function show(t) {
      if (!BUILD[t]) t = 'learn'; LT[id] = t;
      if (t === 'mine' && !panels.learn) { panels.learn = learn(); panels.learn.hidden = true; holder.append(panels.learn); A.polish(panels.learn); } // the highlights live in the notes
      if (!panels[t]) { panels[t] = BUILD[t](); holder.append(panels[t]); A.polish(panels[t]); }
      Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== t; });
      Array.prototype.forEach.call(tabBar.children, function (b) { b.setAttribute('aria-selected', b.dataset.id === t ? 'true' : 'false'); });
    }
    tabBar = A.tabs([['learn', 'Learn', null, 'book'], ['defs', 'Definitions', n.terms.length, 'list'], ['derive', 'Derivations', ds.length || null, 'steps'], ['practice', 'Practice', n.quiz.length + tasks.length, 'quiz'], ['more', 'More', null, 'shelf'], ['mine', 'My notes', null, 'marker']], LT[id] || 'learn', show, 'tabs');
    el.append(tabBar, holder, dock);
    el.append(h('div', { class: 'ctl', style: 'margin-top:28px' }, prev ? h('a', { class: 'btn', href: '#lec-' + prev.id }, [ic('left'), 'Lecture ' + prev.n + ': ' + prev.title]) : null, nxt ? h('a', { class: 'btn', href: '#lec-' + nxt.id }, ['Lecture ' + nxt.n + ': ' + nxt.title, ic('right')]) : h('a', { class: 'btn', href: '#review' }, 'On to the exam review')));
    show(LT[id] || 'learn'); paintHead();
    A.openTab = show;
    A.openSlides = function (p) { show('learn'); if (viewer) setTimeout(function () { viewer.goTo(p); }, 80); };
    A.scrollToSection = function (i) { show('learn'); var t = heads[i]; if (t) setTimeout(function () { t.scrollIntoView({ block: 'start' }); }, 60); };
    A.cleanups.push(function () { A.openTab = A.openSlides = A.scrollToSection = null; });
    return el;
  };

  /* ---------- study plan ---------- */
  A.views.plan = function () {
    var st = S(), el = h('div', null, h('div', { class: 'ph' }, h('h1', null, 'Study plan'), h('p', null, 'The lectures spread over the weeks you choose, in proportion to their video length. The estimate assumes about two and a half hours of study for each hour of video, until your own pace is known.')));
    var start = A.parseDay(st.set.start), end = A.parseDay(st.set.end); if (end < start) end = A.addDays(start, 6);
    var span = Math.round((end - start) / A.DAY), nW = Math.max(1, Math.ceil((span + 1) / 7)), weeks = [], cum = 0, i, today = new Date(), nl = A.nextLecture(); today.setHours(0, 0, 0, 0);
    for (i = 0; i < nW; i++) weeks.push({ from: A.addDays(start, 7 * i), to: A.addDays(start, Math.min(7 * i + 6, span)), lecs: [] });
    C.lectures.forEach(function (l) { weeks[Math.min(nW - 1, Math.floor((cum + l.secs / 2) / A.TOTAL * nW))].lecs.push(l); cum += l.secs; });
    function setF(id, label, type, val, attrs, onchange) { var inp = h('input', Object.assign({ type: type, id: id, value: val }, attrs || {})); inp.addEventListener('change', function () { onchange(inp.value); }); return h('label', { for: id }, label, inp); }
    function upd(k, v) { var s = S(); s.set[k] = v; s.set.t = Date.now(); A.save(); A.route(true); }
    el.append(h('form', { class: 'add panel', onsubmit: function (e) { e.preventDefault(); } },
      setF('plan-start', 'Start on', 'date', st.set.start, null, function (v) { if (A.validDay(v)) upd('start', v); }), setF('plan-end', 'Finish by', 'date', st.set.end, null, function (v) { if (A.validDay(v)) upd('end', v); }),
      setF('plan-goal', 'Weekly goal, hours', 'number', st.set.goal, { min: 0.5, max: 80, step: 0.5, style: 'width:6rem' }, function (v) { upd('goal', clamp(+v || 5, 0.5, 80)); }),
      h('span', { class: 'hint', style: 'max-width:44ch' }, 'Winter 2027 classes begin Monday, January 11, 2027, and final exams begin Thursday, April 15 (', A.ext('https://uwaterloo.ca/important-dates/undergraduate/2026-2027/classes-begin', 'University of Waterloo important dates'), ').')));
    var s = section('weeks', 'Week by week', '', 'calendar');
    s.append(h('div', { class: 'rows' }, weeks.map(function (w, k) {
      var secs = w.lecs.reduce(function (a, l) { return a + l.secs; }, 0), doneAll = w.lecs.length && w.lecs.every(function (l) { return A.lecProg(l) >= 0.995; }), now = today >= w.from && today <= w.to, past = today > w.to, logged = A.minIn(w.from.getTime(), A.addDays(w.to, 1).getTime());
      return h('div', { class: 'wk' + (now ? ' now' : '') }, h('div', null, h('b', { style: 'font-family:var(--ui)' }, 'Week ' + (k + 1)), h('small', { style: 'display:block;color:var(--ink2)' }, A.fmtShort(w.from) + ' to ' + A.fmtShort(w.to)), h('span', { class: 'tag' + (doneAll ? ' ok' : ' g') }, doneAll ? 'Done' : now ? 'This week' : past ? 'Behind' : 'Coming up')),
        h('div', { class: 'lst' }, w.lecs.length ? w.lecs.map(function (l) { return lnode(l, nl, true); }) : h('span', { class: 'hint' }, 'Review and catch up')),
        h('div', { class: 'meta', style: 'text-align:right;font-size:.9rem;color:var(--ink2)' }, 'about ' + fmtHM(secs / 60 * A.EST), h('br'), fmtHM(secs / 60) + ' of video', h('br'), logged ? fmtHM(logged) + ' logged' : ''));
    })));
    el.append(s);
    var s2 = section('term', 'Once the term starts', '', 'bulb');
    s2.append(h('div', { class: 'prose' }, h('p', null, 'The course page says the Spring 2022 material here is not the Winter 2027 site, so expect a new schedule, new assignments and possibly a different order. When the new page appears, match each of its lectures to a box on the course map and use these notes as the second pass.'),
      h('p', null, 'In Spring 2022 the midterm was on June 8, shortly after the supervised learning lecture (7a), so lectures 1a to 7a make a natural first block and 8a to 10c the second. The ', h('a', { href: '#review' }, 'exam review'), ' has a day-by-day plan for each exam, and a place for the graduate project.')));
    el.append(s2);
    return el;
  };

  /* ---------- hours log ---------- */
  A.views.log = function () {
    var st = S(), el = h('div', null, h('div', { class: 'ph' }, h('h1', null, 'Hours log'), h('p', null, fmtHM(A.totalMin()) + ' studied over ' + st.sessions.length + (st.sessions.length === 1 ? ' session' : ' sessions') + '. The timer in the top bar adds a session each time you stop it.')));
    var act = A.activeDays(), mon = A.monday(new Date()), cells = [], i, tk = A.dayKey(new Date());
    for (i = 17 * 7; i > -7; i--) { var d = A.addDays(mon, -i + 0), k = A.dayKey(d), m = act[k] || 0; if (d > new Date()) { cells.push(h('i', { style: 'visibility:hidden' })); continue; } cells.push(h('i', { class: (m >= 90 ? 'a3' : m >= 30 ? 'a2' : m > 0 ? 'a1' : '') + (k === tk ? ' td' : ''), title: A.fmtDate(d) + (m >= 1 ? ': ' + fmtHM(m) : m > 0 ? ': some activity' : '') })); }
    var s0 = section('heat', 'The last four months', 'Darker squares are longer days; each column is a week', 'flame'); s0.append(h('div', { class: 'panel' }, h('div', { class: 'heat' }, cells))); el.append(s0);
    var s1w = section('weeks', 'Last eight weeks', 'Green bars met the weekly goal of ' + fmtHM(st.set.goal * 60), 'chart'), ws = [], mx = st.set.goal * 60;
    for (i = 7; i >= 0; i--) { var a = A.addDays(mon, -7 * i), mm = A.minIn(a.getTime(), a.getTime() + 7 * A.DAY); ws.push([a, mm]); mx = Math.max(mx, mm); }
    s1w.append(h('div', { class: 'panel' }, h('div', { class: 'weeks' }, ws.map(function (w) { return h('div', null, h('i', { class: w[1] >= st.set.goal * 60 ? 'met' : '', style: 'height:' + (100 * w[1] / mx).toFixed(0) + '%', title: fmtHM(w[1]) }), h('span', null, A.fmtShort(w[0]), h('br'), w[1] ? fmtHM(w[1]) : ' ')); }))));
    el.append(s1w);

    var s1 = section('add', 'Add time by hand', '', 'clock'), fd = h('input', { type: 'date', id: 'add-date', value: A.dayKey(new Date()) }), fm = h('input', { type: 'number', id: 'add-min', min: 1, max: 600, value: 30, style: 'width:6rem' }), fl = h('select', { id: 'add-lec' }, h('option', { value: '' }, 'General study'), C.lectures.map(function (l) { return h('option', { value: l.id }, A.lecName(l)); })), fn = h('input', { type: 'text', id: 'add-note', maxlength: 120, placeholder: 'Optional' }), msg = h('span', { class: 'hint', 'aria-live': 'polite' });
    s1.append(h('form', { class: 'add panel', onsubmit: function (e) { e.preventDefault(); var m = clamp(Math.round(+fm.value || 0), 0, 600); if (!A.validDay(fd.value) || m < 1) { msg.textContent = 'Enter a date and at least 1 minute.'; return; } var d = A.parseDay(fd.value); d.setHours(12); A.award(function () { A.addSession(d.getTime(), m, fl.value, fn.value.trim()); }); A.route(true); } },
      h('label', { for: 'add-date' }, 'Date', fd), h('label', { for: 'add-min' }, 'Minutes', fm), h('label', { for: 'add-lec' }, 'What', fl), h('label', { for: 'add-note' }, 'Note', fn), h('button', { type: 'submit', class: 'btn pri' }, 'Add to the log'), msg));
    el.append(s1);

    var s2 = section('sessions', 'Sessions', '', 'list');
    s2.append(st.sessions.length ? h('div', { class: 'rows' }, st.sessions.slice().reverse().slice(0, 200).map(function (x) {
      var del = btn('Remove', function () { if (del.dataset.sure) { var s = S(); s.gone[x.id] = Date.now(); s.sessions = s.sessions.filter(function (y) { return y.id !== x.id; }); A.save(); A.route(true); } else { del.dataset.sure = '1'; del.textContent = 'Really remove?'; del.classList.add('warn'); } }, 'sm');
      return h('div', { class: 'row' }, h('span', { class: 'meta', style: 'width:7.5rem' }, A.fmtDate(x.s)), h('b', { style: 'width:6rem;font-variant-numeric:tabular-nums' }, fmtHM(x.m)), h('div', { class: 'grow' }, x.l && LEC[x.l] ? h('a', { href: '#lec-' + x.l }, A.lecName(LEC[x.l])) : 'General study', x.n ? h('small', null, x.n) : null), del);
    })) : h('p', { class: 'hint' }, 'No sessions yet. Press "Start studying" at the top when you begin.'));
    el.append(s2);

    var s3 = section('bylec', 'Time by lecture', '', 'chart'), per = {}; st.sessions.forEach(function (x) { per[x.l || ''] = (per[x.l || ''] || 0) + x.m; });
    s3.append(h('div', { class: 'scroll' }, h('table', { class: 'tbl num' }, h('thead', null, h('tr', null, ['Lecture', 'Logged', 'Video length', 'Done'].map(function (x) { return h('th', null, x); }))),
      h('tbody', null, C.lectures.map(function (l) { return h('tr', null, h('td', null, h('a', { href: '#lec-' + l.id }, A.lecName(l))), h('td', null, per[l.id] ? fmtHM(per[l.id]) : '–'), h('td', null, fmtHM(l.secs / 60)), h('td', null, Math.round(A.lecProg(l) * 100) + '%')); }), h('tr', null, h('td', null, 'General study'), h('td', null, per[''] ? fmtHM(per['']) : '–'), h('td', null, ''), h('td', null, ''))))));
    el.append(s3);

    var s4 = section('backup', 'Backup', '', 'shelf'), bt = h('textarea', { id: 'backup-text', rows: 3, placeholder: 'Paste a backup here to merge it in' }), bm = h('span', { class: 'hint', 'aria-live': 'polite' });
    s4.append(h('p', { class: 'hint', style: 'max-width:76ch' }, 'Progress, hours, points and quiz results are saved automatically (' + (A.syncText || 'in this browser') + '). A backup is a copy of them as text. It is also how you carry progress between the page Claude hosts and the copy in your course folder: copy it in one, merge it in the other. It does not include your written notes, highlights or transcripts.'),
      h('div', { class: 'ctl' }, btn('Copy a backup', function () { var txt = JSON.stringify(S()); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { bm.textContent = 'Copied. Paste it somewhere safe.'; }, function () { bt.value = txt; bt.select(); bm.textContent = 'Copy the text in the box.'; }); }),
        btn('Merge the pasted backup', function () { try { var b = JSON.parse(bt.value); if (!A.isObj(b) || !A.isObj(b.prog)) throw 0; A.setState(A.merge(S(), b)); A.save(); bm.textContent = 'Merged.'; A.refresh(); } catch (e) { bm.textContent = 'That is not a backup from this site.'; } }), bm),
      h('label', { class: 'vh', for: 'backup-text' }, 'Backup text'), bt);
    el.append(s4);
    return el;
  };

  /* ---------- flashcards ---------- */
  var CS = { scope: '' };
  A.views.cards = function () {
    var T = A.terms, cur = null, shown = false, box = h('div', { class: 'flip' }), stats = h('div', { class: 'boxes', 'aria-live': 'polite' }), ctl = h('div', { class: 'ctl' });
    var opts = [['', 'All lectures']].concat(C.lectures.map(function (l) { return [l.id, A.lecName(l)]; })).concat(C.topics.map(function (t) { return ['g:' + t[0], 'Topic: ' + t[1]]; }));
    var sel = D.select('cards-scope', 'Cards from', opts, CS.scope, function (v) { CS.scope = v; pick(); });
    function pool() { var s = CS.scope; return T.filter(function (t) { return !s || (s.indexOf('g:') === 0 ? t.g === s.slice(2) : t.l.id === s); }); }
    function box0(t) { var c = S().cards[t.key]; return c ? c[0] : 0; }
    function pick() {
      var st = S(), P = pool().slice().sort(function (a, b) { return (box0(a) - box0(b)) || ((st.cards[a.key] ? st.cards[a.key][1] : 0) - (st.cards[b.key] ? st.cards[b.key][1] : 0)); });
      var low = P.length ? P.filter(function (t) { return box0(t) === box0(P[0]); }).slice(0, 8) : [], last = cur; cur = low[Math.floor(Math.random() * low.length)] || null; if (cur === last && low.length > 1) cur = low[(low.indexOf(cur) + 1) % low.length]; shown = false; draw();
    }
    function mark(known) { var c = cur; A.award(function () { S().cards[c.key] = [known ? Math.min(3, box0(c) + 1) : 0, Date.now()]; }); pick(); }
    function flip() { if (!cur) return; shown = !shown; var c = box.querySelector('.card'); if (c) c.classList.toggle('shown', shown); controls(); }
    function controls() {
      ctl.replaceChildren.apply(ctl, !cur ? [] : shown ? [btn([ic('check'), 'I knew it'], function () { mark(true); }, 'pri'), btn('Not yet', function () { mark(false); }), h('a', { class: 'btn', href: '#' + A.cHash(cur.key) }, 'Everything about it'), h('span', { class: 'hint' }, 'Keys: 1 knew it, 2 not yet')] : [btn('Show the definition', flip, 'pri'), h('span', { class: 'hint' }, 'Say it to yourself first. Space turns the card.')]);
    }
    function draw() {
      var P = pool(), k = [0, 0, 0, 0]; P.forEach(function (t) { k[box0(t)]++; });
      stats.replaceChildren(h('span', null, P.length + ' cards'), h('span', null, 'New or missed: ' + k[0]), h('span', null, 'Right once: ' + k[1]), h('span', null, 'Right twice: ' + k[2]), h('span', { style: 'background:color-mix(in srgb, var(--good) 22%, var(--paper2))' }, 'Known: ' + k[3]));
      if (!cur) { box.replaceChildren(h('p', { class: 'hint' }, 'No cards here.')); controls(); return; }
      var x = cur.x, back = h('div', { class: 'face back' }, h('span', { class: 'hint' }, cur.term), A.html('div', null, C.defOf(cur.key)), x.e && x.e.length ? A.eqBox(A.eqOf(cur, 0)) : null, x.x ? A.html('p', 'hint', '<b>Example.</b> ' + x.x) : null);
      box.replaceChildren(h('div', { class: 'card w-' + cur.l.part, onclick: function (e) { if (!e.target.closest('a')) flip(); } }, h('div', { class: 'face front' }, h('span', { class: 'tag w' }, 'Lecture ' + cur.l.n + ': ' + cur.l.title), h('h2', null, cur.term), x.s ? h('div', { class: 'hint' }, 'Symbol: ', A.tex(x.s)) : null), back));
      A.polish(box); controls();
    }
    function key(e) { var t = e.target; if (t && (t.nodeName === 'INPUT' || t.nodeName === 'TEXTAREA' || t.nodeName === 'SELECT' || t.nodeName === 'BUTTON' || t.nodeName === 'A')) return; if (document.querySelector('.scrim')) return; if (e.key === ' ') { e.preventDefault(); flip(); } else if (shown && e.key === '1') mark(true); else if (shown && e.key === '2') mark(false); }
    document.addEventListener('keydown', key); A.cleanups.push(function () { document.removeEventListener('keydown', key); });
    pick();
    return h('div', null, h('div', { class: 'ph' }, h('h1', null, 'Flashcards'), h('p', null, 'One card for each of the ' + T.length + ' definitions. Cards you miss come back first, and a card counts as known after three correct answers in a row.')), h('div', { class: 'ctl' }, sel.el), box, ctl, stats);
  };

  /* ---------- the lab ---------- */
  A.views.lab = function () {
    var tried = D.list.filter(function (d) { return A.done('demo_' + d.id); }).length, order = D.list.slice().sort(function (a, b) { return (LEC[a.lec] ? LEC[a.lec].idx : 0) - (LEC[b.lec] ? LEC[b.lec].idx : 0); });
    return h('div', null, h('div', { class: 'ph' }, h('h1', null, 'Interactive lab'), h('p', null, D.list.length + ' experiments and plots, ' + tried + ' tried so far. Each one runs the real algorithm or formula from the lecture, usually on the lecture’s own example, so you can change the inputs and watch what happens.')),
      h('div', { class: 'labgrid' }, order.map(function (d) { var l = LEC[d.lec]; return h('a', { class: 'labcard w-' + l.part, href: '#lab-' + d.id }, h('b', null, d.title), h('p', null, d.blurb), h('span', null, h('span', { class: 'tag w' }, 'Lecture ' + l.n), ' ', A.done('demo_' + d.id) ? h('span', { class: 'tag ok' }, [ic('check'), 'Tried']) : null)); })));
  };
  A.views.demo = function (id) { var d = D.byId[id], l = LEC[d.lec]; return h('div', null, h('p', { class: 'crumbs' }, h('a', { href: '#lab' }, 'Interactive lab'), ' / ', h('a', { href: '#lec-' + l.id }, A.lecName(l))), demoBox(id)); };

  /* ---------- library ---------- */
  A.views.library = function () {
    var q = h('input', { type: 'search', id: 'lq', placeholder: 'Filter the library' }), el = h('div', null, h('div', { class: 'ph' }, h('h1', null, 'Library'), h('p', null, 'Every document, video and book section in one place. The lecturer’s own material comes first.')), h('div', { class: 'ctl' }, h('label', { class: 'vh', for: 'lq' }, 'Filter the library'), q));
    function row(kind, link, small, meta, extra) { return h('div', { class: 'row' }, h('span', { class: 'kind' }, kind), h('div', { class: 'grow' }, link, small ? h('small', null, small) : null), meta ? h('span', { class: 'meta' }, meta) : null, extra || null); }
    function block(id, title, small, rows, icon) { var s = section(id, title, small, icon); s.append(h('div', { class: 'rows' }, rows)); el.append(s); return s; }
    block('course', 'The course', 'Spring 2022 offering', [row('Page', A.link(C.course.page, 'CS 486/686 course page'), 'Schedule, slides, videos. The page notes it is not the Winter 2027 site.'), row('PDF', A.link(C.course.outline, 'Official course outline, Spring 2022')), row('Page', A.link(C.course.projects, 'Project guidelines'), 'Required for CS 686.')], 'home');
    var status = h('p', { class: 'hint', 'aria-live': 'polite' }), tags = {};
    var ss = block('slides', 'Slides', 'Your copies are in Documents, ' + A.FOLDER, C.lectures.map(function (l) { tags[l.id] = h('span', { class: 'tag g' }, 'Not added'); return row('PDF', h('a', { href: '#lec-' + l.id, onclick: function (e) { e.preventDefault(); A.go('lec-' + l.id, function () { if (A.openSlides) A.openSlides(+A.pos('sl_' + l.id) || 1); }); } }, A.lecName(l)), [A.FILES[l.id] + '.pdf. Lecturer’s copy: ', A.link(A.pdfUrl(l), 'PDF'), ', ', A.link(C.base + l.slides + '-nup.pdf', 'six per page')], l.size, tags[l.id]); }), 'slides');
    function paintStatus() { A.Slides.status().then(function (o) { var n = 0; C.lectures.forEach(function (l) { var ok = !!o[l.id]; if (ok) n++; tags[l.id].className = 'tag ' + (ok ? 'ok' : 'g'); tags[l.id].textContent = ok ? 'Ready to read here' : 'Not added'; }); status.textContent = n + ' of 16 decks can be read inside this site.' + (n < 16 ? (ENV.local ? ' The others were not found beside the site; add them below.' : ' Add the rest below.') : ''); imp.hidden = n === 16; }); }
    var imp = A.slideImporter(paintStatus); ss.append(status, imp); paintStatus();
    var hand = [], seen = {}; C.lectures.forEach(function (l) { (l.hand || []).forEach(function (x) { if (!seen[x[0]]) { seen[x[0]] = 1; hand.push(row('PDF', A.link(C.base + x[0] + '.pdf', x[1]), x[2] + ' Used in lecture ' + l.n + '.')); } }); });
    block('handouts', 'Lecturer’s handouts', 'Worked examples that the slides point to', hand, 'pencil');
    var vids = []; C.lectures.forEach(function (l) { l.vids.forEach(function (v) { vids.push(row('Video', h('a', { href: '#lec-' + l.id }, A.vidName(l, v)), l.title, A.fmtVid(v[2]), A.ext('https://youtu.be/' + v[0], [ic('ext')], 'btn sm'))); }); });
    block('videos', 'Lecture recordings', '42 recordings, ' + fmtHM(A.TOTAL / 60), vids, 'play');
    var used = {}; C.lectures.forEach(function (l) { l.read.forEach(function (r) { (used[r] = used[r] || []).push(l); }); });
    var bk = [row('Book', A.link(C.book2.toc, 'Artificial Intelligence: Foundations of Computational Agents, 2nd edition'), 'Poole and Mackworth, 2017. The edition the section numbers refer to.'), row('Book', A.link(C.book3.toc, '3rd edition'), 'Poole and Mackworth, 2023. Used by the Fall 2026 offering. Neural networks, causality and reinforcement learning have their own chapters.')];
    Object.keys(C.book2.ch).forEach(function (ch) { var t = C.book2.ch[ch]; bk.push(row('Chapter', A.link(C.book2.pre + ch + '.html', 'Chapter ' + ch + ': ' + t[0]))); t.slice(1).forEach(function (title, i) { var key = ch + '.' + (i + 1), ls = used[key] || []; if (/^References/.test(title)) return; bk.push(row('', A.link(C.book2.pre + ch + '.S' + (i + 1) + '.html', key + '  ' + title), null, ls.length ? 'Lecture ' + ls.map(function (l) { return l.n; }).join(', ') : '')); }); });
    block('book', 'Textbook directory', ENV.local ? 'Sections open beside the page. A lecture number marks assigned reading.' : 'A lecture number marks assigned reading', bk, 'book');
    block('shelf', 'Other courses, books and tools', 'For a second explanation', C.shelves.map(function (r) { return row(A.KIND[r[0]], A.link(r[3], r[1]), r[2] + '. ' + r[4], null, A.playHere(r[3], r[1])); }), 'shelf');
    q.addEventListener('input', function () { var needle = q.value.trim().toLowerCase(); el.querySelectorAll('.row').forEach(function (r) { r.hidden = !!needle && r.textContent.toLowerCase().indexOf(needle) < 0; }); });
    return el;
  };
})();
