/* CS 686 Study Desk, exam review: what to go over before the midterm and the final, day by day; exam-style questions; cheat sheets; the project. */
(function () {
  'use strict';
  var A = window.App, C = A.C, h = A.h, btn = A.btn, ic = A.ic, LEC = A.LEC;
  var R = { tab: 'mid', sheet: 'mid' };
  function S() { return A.state(); }
  function midTo() { var s = S().set.midTo; return LEC[s] ? s : 'l7a'; }
  function scope(exam) { var end = LEC[exam === 'mid' ? midTo() : 'l10c'].idx; return C.lectures.filter(function (l) { return l.idx <= end; }); }
  function tasksOf(l) { return (C.enrich[l.id] && C.enrich[l.id].tasks) || []; }
  function known(l) { var n = C.notes[l.id].terms.length, k = 0, i, c; for (i = 0; i < n; i++) { c = S().cards[l.id + '_t' + i]; if (c && c[0] >= 2) k++; } return n ? k / n : 0; }
  function ready(l) { // how prepared a lecture looks, from what has been ticked, answered and practiced
    var ts = tasksOf(l), td = ts.filter(function (t, j) { return A.done('tk_' + l.id + '_' + j); }).length, qb = A.quizBest(l) || 0;
    return 0.4 * A.lecProg(l) + 0.3 * qb / 100 + (ts.length ? 0.15 * known(l) + 0.15 * td / ts.length : 0.3 * known(l));
  }
  A.ready = ready;
  var CHECKS = [['Reread the key points', 'pencil'], ['Flashcards until every term is right twice', 'cards'], ['A practice round at 80% or better', 'quiz'], ['Work the exam-style questions', 'target']];
  function checkChip(key, label, icon) {
    var b = h('button', { type: 'button', class: 'obj' + (A.done(key) ? ' done' : ''), 'aria-pressed': A.done(key) ? 'true' : 'false' }, ic(A.done(key) ? 'check' : icon), label);
    b.addEventListener('click', function () { var v = !A.done(key); A.setDone(key, v); b.classList.toggle('done', v); b.setAttribute('aria-pressed', v ? 'true' : 'false'); b.replaceChildren(ic(v ? 'check' : icon), label); });
    return b;
  }

  function taskEl(l, t, j) {
    var key = 'tk_' + l.id + '_' + j, ans = A.html('div', 'ans', t.a), cb = h('input', { type: 'checkbox', id: 'c-' + key, checked: A.done(key) }), show = btn('Show the worked answer', function () { ans.hidden = !ans.hidden; show.textContent = ans.hidden ? 'Show the worked answer' : 'Hide the answer'; }, 'sm');
    ans.hidden = true; cb.addEventListener('change', function () { A.setDone(key, cb.checked); });
    return A.polish(h('div', { class: 'task w-' + l.part }, h('div', { class: 'ctl tight', style: 'margin:0 0 6px' }, h('a', { class: 'tag w', href: '#lec-' + l.id }, 'Lecture ' + l.n + ': ' + l.title)), A.html('div', null, t.q), h('div', { class: 'ctl' }, show, h('label', { class: 'chk', for: 'c-' + key }, cb, 'I worked this through on paper')), ans), 1);
  }
  A.taskEl = taskEl;

  function planView(exam) {
    var X = C.exams[exam], ls = scope(exam), set = S().set, dateKey = exam === 'mid' ? 'mid' : 'fin', when = A.validDay(set[dateKey]) ? A.parseDay(set[dateKey]) : null, N = X.days, el = h('div'), midEnd = LEC[midTo()].idx;
    function upd(k, v) { var s = S(); s.set[k] = v; s.set.t = Date.now(); A.save(); A.route(true); }
    var di = h('input', { type: 'date', id: 'ex-date', value: set[dateKey] || '' }); di.addEventListener('change', function () { upd(dateKey, A.validDay(di.value)); });
    var form = h('form', { class: 'add panel', onsubmit: function (e) { e.preventDefault(); } }, h('label', { for: 'ex-date' }, 'Date of your ' + X.name.toLowerCase(), di));
    if (exam === 'mid') { var sel = h('select', { id: 'ex-to' }, C.lectures.map(function (l) { return h('option', { value: l.id, selected: l.id === midTo() }, 'Lecture ' + l.n + ': ' + l.title); })); sel.addEventListener('change', function () { upd('midTo', sel.value); }); form.append(h('label', { for: 'ex-to' }, 'It covers up to and including', sel)); }
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var left = when ? Math.round((when - today) / A.DAY) : null;
    form.append(h('span', { class: 'hint', style: 'max-width:46ch' }, when ? (left > 0 ? left + (left === 1 ? ' day' : ' days') + ' to go. ' : left === 0 ? 'That is today. ' : 'That date has passed. ') : 'Set the date once the Winter 2027 outline announces it, and the days below get real dates. ', 'In Spring 2022 it was ' + X.s22 + '.'));
    el.append(form);

    // readiness
    var total = ls.reduce(function (a, l) { return a + l.secs; }, 0), overall = ls.reduce(function (a, l) { return a + l.secs * ready(l); }, 0) / total, pct = Math.round(overall * 100);
    var s1 = A.section('ready', 'How ready you are', ls.length + ' lectures in scope', 'target');
    s1.append(h('div', { class: 'panel ready' }, h('span', { class: 'ring big', style: '--p:' + pct, role: 'img', 'aria-label': pct + ' percent ready' }, h('b', null, pct + '%')),
      h('div', null, h('b', null, pct >= 85 ? 'You are in good shape.' : pct >= 55 ? 'Well under way.' : pct > 0 ? 'A start has been made.' : 'Nothing counted yet.'), h('p', { class: 'hint', style: 'margin:4px 0 0' }, 'This counts four things for each lecture: the lecture itself finished, your best practice round, flashcards you got right twice, and exam-style questions worked. The weakest lectures are listed first.'))),
      h('div', { class: 'rows', style: 'margin-top:12px' }, ls.slice().sort(function (a, b) { return ready(a) - ready(b); }).map(function (l) { var r = Math.round(ready(l) * 100); return h('div', { class: 'rl w-' + l.part }, h('span', { class: 'n' }, l.n), h('a', { href: '#lec-' + l.id }, l.title), h('div', { class: 'meter w' }, h('i', { style: 'width:' + r + '%' })), h('span', { class: 'pc' }, r + '%')); })));
    el.append(s1);

    // day by day
    var work = N - 2, w = ls.map(function (l) { return l.secs * (exam === 'fin' && l.idx > midEnd ? 1.7 : 1); }), tw = w.reduce(function (a, b) { return a + b; }, 0), days = [], cum = 0, i;
    for (i = 0; i < N; i++) days.push([]);
    ls.forEach(function (l, k) { days[Math.min(work - 1, Math.floor((cum + w[k] / 2) / tw * work))].push(l); cum += w[k]; });
    var s2 = A.section('days', 'Day by day', N + ' days, ending the day before the exam', 'calendar');
    s2.append(h('p', { class: 'hint', style: 'max-width:76ch;margin:0 0 10px' }, exam === 'fin' ? 'The final covered the whole term in Spring 2022. This plan gives the lectures after the midterm more of the time, because they have not been examined yet.' : 'One pass over each lecture, then two days of mixed practice. Tick a step when it is done; each one counts toward your points.'));
    s2.append(h('div', { class: 'rows' }, days.map(function (dl, k) {
      var date = when ? A.addDays(when, -(N - k)) : null, isToday = date && A.dayKey(date) === A.dayKey(today), body;
      if (k === N - 2) body = h('div', { class: 'objs' }, checkChip('rv_' + exam + '_mix_0', 'A mixed round of ten questions, twice', 'quiz'), checkChip('rv_' + exam + '_mix_1', 'Three exam-style questions against the clock', 'clock'), checkChip('rv_' + exam + '_mix_2', 'Redo every question you got wrong', 'target'));
      else if (k === N - 1) body = h('div', { class: 'objs' }, checkChip('rv_' + exam + '_last_0', 'Read the cheat sheet once, slowly', 'list'), checkChip('rv_' + exam + '_last_1', 'Skim the formula sheet', 'sigma'), checkChip('rv_' + exam + '_last_2', 'Stop early and sleep', 'moon'));
      else body = dl.length ? dl.map(function (l) { return h('div', { class: 'w-' + l.part, style: 'margin:0 0 8px' }, h('a', { href: '#lec-' + l.id, style: 'font:700 .98rem var(--ui);color:var(--w-ink);text-decoration:none' }, 'Lecture ' + l.n + ': ' + l.title), h('div', { class: 'objs', style: 'margin-top:6px' }, CHECKS.map(function (c, j) { return j === 3 && !tasksOf(l).length ? null : checkChip('rv_' + exam + '_' + l.id + '_' + j, c[0], c[1]); }))); }) : h('span', { class: 'hint' }, 'Catch up, or rest.');
      return h('div', { class: 'wk' + (isToday ? ' now' : '') }, h('div', null, h('b', null, date ? A.fmtDate(date) : (N - k) + (N - k === 1 ? ' day before' : ' days before')), h('small', { style: 'display:block;color:var(--ink2)' }, k === N - 2 ? 'Mixed practice' : k === N - 1 ? 'The day before' : 'Day ' + (k + 1))), h('div', null, body), h('span'));
    })));
    el.append(s2);

    // practice
    var pool = []; ls.forEach(function (l) { C.notes[l.id].quiz.forEach(function (q, j) { pool.push({ lid: l.id, i: j }); }); });
    var s3 = A.section('mixed', 'Mixed practice round', pool.length + ' questions in scope', 'quiz'), slot = h('div');
    s3.append(h('div', { class: 'ctl' }, btn('Start a round of ten', function () { slot.replaceChildren(A.quizRound(pool, 10, { mixed: true })); A.polish(slot); }, 'pri'), h('span', { class: 'hint' }, 'Questions you have missed or never seen come first.')), slot);
    el.append(s3);
    var ts = []; ls.forEach(function (l) { tasksOf(l).forEach(function (t, j) { ts.push(taskEl(l, t, j)); }); });
    if (ts.length) { var s4 = A.section('tasks', 'Exam-style questions', ts.length + ' longer questions with worked answers', 'target'); s4.append(h('p', { class: 'hint', style: 'max-width:76ch;margin:0 0 10px' }, 'Written for this site in the style of the questions this course has set: trace an algorithm by hand, compute a probability or a value, or explain when a guarantee holds. Work each one on paper before opening the answer.')); ts.forEach(function (t) { s4.append(t); }); el.append(s4); }

    // more questions elsewhere
    var chs = []; ls.forEach(function (l) { l.read.forEach(function (r) { var c = +String(r).split('.')[0]; if (chs.indexOf(c) < 0 && C.book2.ch[c]) chs.push(c); }); });
    var s5 = A.section('elsewhere', 'More questions to practice on', '', 'book');
    s5.append(h('div', { class: 'rows' },
      h('div', { class: 'row' }, h('span', { class: 'kind' }, 'Book'), h('div', { class: 'grow' }, h('b', null, 'End-of-chapter exercises in the textbook'), h('div', { class: 'pills', style: 'margin-top:6px' }, chs.filter(function (c) { return C.book2.ch[c].indexOf('Exercises') > 0; }).map(function (c) { return A.link(C.book2.pre + c + '.S' + C.book2.ch[c].indexOf('Exercises') + '.html', 'Chapter ' + c + ': ' + C.book2.ch[c][0], null, 'Exercises, chapter ' + c); })))),
      h('div', { class: 'row' }, h('span', { class: 'kind' }, 'Tests'), h('div', { class: 'grow' }, A.link('https://cs.uwaterloo.ca/~ppoupart/teaching/cs486-spring23/tests.html', 'Tests page of the Spring 2023 offering'), h('small', null, 'Pascal Poupart taught CS 486/686 that term and posts past tests with solutions. A different instructor, so the emphasis differs, but the format is the closest public example.'))),
      h('div', { class: 'row' }, h('span', { class: 'kind' }, 'Tests'), h('div', { class: 'grow' }, A.link('https://cs.uwaterloo.ca/~ppoupart/teaching/cs486-winter26/tests.html', 'Tests page of the Winter 2026 offering'), h('small', null, 'The most recent offering by the same instructor.'))),
      h('div', { class: 'row' }, h('span', { class: 'kind' }, 'Goals'), h('div', { class: 'grow' }, A.link('https://cs.uwaterloo.ca/~a23gao/cs486686_f21/goals.pdf', 'Learning goals for every lecture, Fall 2021'), h('small', null, 'Alice Gao’s list of what you should be able to do after each lecture. A good self-test: can you do each one without notes?')))));
    el.append(s5);
    return el;
  }

  function sheetView() {
    var el = h('div'), box = h('div', { class: 'cheat' }), tmp = document.createElement('div');
    function draw() {
      var ls = scope(R.sheet);
      box.replaceChildren.apply(box, ls.map(function (l) {
        var n = C.notes[l.id], eqs = [], traps = [];
        A.terms.forEach(function (t) { if (t.l === l && t.w >= 2) (t.x.e || []).forEach(function (e, i) { if (eqs.length < 7) eqs.push(A.eqOf(t, i)); }); });
        tmp.innerHTML = n.body; tmp.querySelectorAll('.trap').forEach(function (t) { var b = t.firstElementChild; if (b && b.nodeName === 'B' && /^common slips?\.?$/i.test(b.textContent.trim()) && t.firstChild === b) b.remove(); traps.push(t.innerHTML); }); // notes written for this site
        return A.polish(h('section', { class: 'blk w-' + l.part, id: 'cs-' + l.id }, h('h3', null, h('a', { href: '#lec-' + l.id, style: 'color:inherit;text-decoration:none' }, l.n + '  ' + l.title)),
          h('h4', null, 'Key points'), h('ul', null, n.keys.map(function (k) { return A.html('li', null, k); })),
          eqs.length ? h('h4', null, 'Formulas') : null, eqs.map(function (q) { return h('div', { class: 'f' }, h('b', null, q.label), A.tex(q.tex, true)); }),
          traps.length ? h('h4', null, 'Common slips') : null, traps.length ? h('ul', null, traps.map(function (t) { return A.html('li', null, t); })) : null), 1);
      }));
    }
    var seg = A.tabs([['mid', 'For the midterm'], ['fin', 'For the final']], R.sheet, function (m) { R.sheet = m; draw(); });
    el.append(h('div', { class: 'ctl noprint' }, seg, A.ENV.hosted ? h('span', { class: 'hint' }, 'To print it, open the copy of this site in your course folder, which has a Print button.') : btn([ic('list'), 'Print'], function () { window.print(); }, 'sm'), h('a', { class: 'btn sm', href: '#formulas' }, [ic('sigma'), 'Full formula sheet'])),
      h('p', { class: 'hint noprint', style: 'max-width:76ch' }, 'One block per lecture: what to remember, the formulas worth knowing cold, and the slips that cost marks. It is a review aid; check the outline for what, if anything, may be brought into the exam.'), box);
    draw();
    return el;
  }

  function projectView() {
    var steps = [['Pick a question you would enjoy answering', 'Something small enough to finish: reproduce a result, compare two methods from the course on one data set, or apply one to a problem from your own field.'], ['Write the proposal', 'The problem, what you will build or measure, the data, and how you will know whether it worked.'], ['Run the experiments', 'Keep a log of every run and its settings. Negative results are still results.'], ['Write the report', 'State the question, the method, the evidence and what you would do next.']];
    return h('div', null, h('div', { class: 'panel', style: 'max-width:80ch' }, h('h2', { style: 'font-size:1.2rem;margin-bottom:6px' }, 'The CS 686 project'),
      h('p', null, 'Graduate students do a project on top of the lectures. In the Spring 2022 offering it counted for 30% of the CS 686 grade, beside assignments at 25%, the midterm at 10% and the final at 35%. The proposal was due before the midterm and the finished project before the final exam.'),
      h('p', { class: 'hint' }, 'Those numbers are from the 2022 outline. Check the Winter 2027 outline when it is posted. ', A.link(C.course.projects, 'Project guidelines from the course page'), ' and the ', A.link(C.course.outline, 'Spring 2022 outline'), '.')),
      h('div', { class: 'rows', style: 'margin-top:14px;max-width:80ch' }, steps.map(function (s, i) { return A.checkRow('pj_' + i, [h('b', null, s[0]), h('small', null, s[1])]); })));
  }

  A.views.review = function () {
    var body = h('div'), el = h('div', null, h('div', { class: 'ph noprint' }, h('h1', null, 'Exam review'), h('p', null, 'A plan for the days before each exam, exam-style questions with worked answers, and a cheat sheet to read on the last day.')));
    function show(t) { R.tab = t; body.replaceChildren(t === 'sheet' ? sheetView() : t === 'proj' ? projectView() : planView(t)); A.polish(body); }
    el.append(A.tabs([['mid', 'Before the midterm', null, 'target'], ['fin', 'Before the final', null, 'trophy'], ['sheet', 'Cheat sheets', null, 'list'], ['proj', 'Project', null, 'bulb']], R.tab, show, 'tabs'), body);
    show(R.tab);
    return el;
  };
})();
