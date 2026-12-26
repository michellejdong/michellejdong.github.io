/* Views, part 2: review, library, glossary, formula sheet, the course, progress. */
(() => {
  'use strict';
  const A = window.App, h = A.h, inline = A.inline;
  const unitLink = (id) => { const u = A.unit(id); return h('a', { class: 'tag', href: '#u-' + id, title: u.title }, 'Unit ' + u.n); };
  const takePending = () => { const p = A.pending || {}; A.pending = null; return p; };

  /* ---------- all figures ---------- */
  A.views.figures = () => { const S = A.S(), col = h('div', { class: 'col' }), total = Object.values(A.demos).reduce((a, d) => a + d.missions.length, 0), done = Object.keys(S.missions).length;
    col.append(h('h1', null, 'Figures'), h('p', { class: 'lead' }, 'Every figure you can operate, in the order of the units. Each one is an experiment with two or three missions; completing a mission reveals what it shows.'),
      h('p', { class: 'small muted' }, 'Missions completed: ' + done + ' of ' + total + '.'));
    A.parts.forEach((p) => { const sec = h('section', { class: 'toc', 'data-part': p.id }, h('h2', null, h('i', { class: 'key', 'aria-hidden': 'true' }), 'Part ' + p.n + '. ' + p.title)); col.append(sec);
      A.units.filter((u) => u.part === p.id).forEach((u) => u.demos.forEach((id, i) => { const d = A.demos[id]; if (!d) return; const n = d.missions.filter((m) => S.missions[id + ':' + m.id]).length;
        sec.append(h('a', { class: 'tocrow', href: '#u-' + u.id + '-play' }, h('span', { class: 'n' }, u.n + '.' + (i + 1)), h('span', { class: 't' }, h('b', null, d.title), h('span', null, 'Unit ' + u.n + ': ' + u.title)), h('span', { class: 'dots', 'aria-hidden': 'true' }),
          h('span', { class: 'pips', title: 'Missions' }, d.missions.map((m) => h('i', null, h('b', { style: { width: S.missions[id + ':' + m.id] ? '100%' : '0' } })))), h('span', { class: 'pct' }, n + ' of ' + d.missions.length))); })); });
    return h('div', { class: 'page' }, col); };

  /* ---------- mixed review ---------- */
  A.views.review = () => {
    const st = { part: 'all', n: 0, ok: 0 }, score = h('span'), list = h('div');
    const paint = () => { score.textContent = st.n ? 'Answered ' + st.n + ' of 5. Correct: ' + st.ok + '.' : 'Five questions, drawn at random.'; };
    const draw = () => { const pool = []; A.units.forEach((u) => { if (st.part !== 'all' && u.part !== st.part) return; (A.quiz[u.id] || { mcq: [] }).mcq.forEach((m) => pool.push([u, m])); });
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
      st.n = 0; st.ok = 0; list.replaceChildren(...pool.slice(0, 5).map((x, i) => { const box = A.mcq(x[1], 'Question ' + (i + 1), null, (ok) => { st.n++; if (ok) st.ok++; paint(); });
        box.append(h('p', { class: 'small muted' }, 'From ', h('a', { href: '#u-' + x[0].id }, 'Unit ' + x[0].n + ': ' + x[0].title))); return box; })); paint(); };
    const sel = h('select', { id: 'review-part', onchange: (e) => { st.part = e.target.value; draw(); } }, h('option', { value: 'all' }, 'the whole guide'), A.parts.map((p) => h('option', { value: p.id }, 'Part ' + p.n + ': ' + p.title)));
    draw();
    return h('div', { class: 'page' }, h('div', { class: 'col' }, h('h1', null, 'Mixed review'),
      h('p', { class: 'lead' }, 'Questions from different units, in random order. Recalling an idea outside the unit where you met it is what makes it stick.'),
      h('div', { class: 'filters' }, h('label', { class: 'pick', for: 'review-part' }, 'Draw from', sel), h('button', { type: 'button', class: 'btn sm', onclick: draw }, 'New draw')),
      h('div', { class: 'scoreline' }, score), list, h('p', { class: 'small muted' }, 'Review answers are for practice. They do not change your progress or points.'))); };

  /* ---------- library ---------- */
  A.views.library = () => {
    const pend = takePending(), st = { kind: 'all', unit: pend.unit || 'all', q: pend.q || '' }, list = h('div'), count = h('p', { class: 'small muted' });
    const KINDS = [['all', 'Everything'], ['book', 'Books'], ['notes', 'Lecture notes'], ['paper', 'Papers'], ['survey', 'Surveys'], ['video', 'Videos'], ['course', 'Courses'], ['frontier', 'At the frontier']];
    const chips = h('div', { class: 'filters', role: 'group', 'aria-label': 'Kind of source' }, KINDS.map((k) => h('button', { type: 'button', class: 'chip', 'data-k': k[0], 'aria-pressed': String(k[0] === st.kind), onclick: () => { st.kind = k[0]; chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.k === st.kind))); paint(); } }, k[1])));
    const paint = () => { const q = st.q.trim().toLowerCase(), rows = A.library.filter((r) => (st.kind === 'all' || (st.kind === 'frontier' ? r.frontier : r.kind === st.kind)) && (st.unit === 'all' || r.units.includes(st.unit)) && (!q || (r.title + ' ' + r.by + ' ' + r.note).toLowerCase().includes(q)));
      count.textContent = 'Showing ' + rows.length + ' of ' + A.library.length + ' sources.';
      list.replaceChildren(...(rows.length ? rows.map((r) => h('div', { class: 'res' }, h('div', { class: 'kind' }, A.kindName(r.kind)), h('div', null, h('div', { class: 'ti' }, A.link(r.url, r.title)), h('div', { class: 'by' }, r.by + (r.year ? ', ' + r.year : '')), h('div', { class: 'nt' }, r.note),
        h('div', { style: { marginTop: '4px' } }, r.units.map(unitLink), r.frontier ? h('span', { class: 'tag front' }, 'At the frontier') : null, r.pack ? h('span', { class: 'tag pack' }, 'in the materials zip') : null)))) : [h('p', null, 'Nothing matches these filters. Clear the search box or choose Everything.')])); };
    const search = h('input', { type: 'search', id: 'lib-q', placeholder: 'Title, author or topic', value: st.q, oninput: (e) => { st.q = e.target.value; paint(); } });
    const unitSel = h('select', { id: 'lib-unit', onchange: (e) => { st.unit = e.target.value; paint(); } }, h('option', { value: 'all' }, 'all units'), A.units.map((u) => h('option', { value: u.id, selected: u.id === st.unit }, 'Unit ' + u.n + ': ' + u.title)));
    paint();
    return h('div', { class: 'page' }, h('div', { class: 'col' }, h('h1', null, 'Library'),
      h('p', { class: 'lead' }, 'Every book, set of notes, paper and lecture video this guide points to. Almost all are free to read or watch. Where a note says so, a library is needed.'),
      h('p', { class: 'small muted' }, 'Links were checked between December 18 and 26, 2026. Sources marked as in the materials zip are in the separate download of PDFs that goes with this guide. At the frontier shows the current research that the units point to.'),
      chips, h('div', { class: 'filters' }, h('label', { class: 'pick', for: 'lib-unit' }, 'Used in', unitSel), h('label', { class: 'pick', for: 'lib-q' }, 'Search', search)), count, list)); };

  /* ---------- glossary ---------- */
  const whyOf = (g) => { const w = A.whyForTerm ? A.whyForTerm(g.term) : null; return w ? h('p', { class: 'g-why' }, h('span', { class: 'why-h' }, 'Why it matters. '), inline(w.text)) : null; };
  A.views.glossary = () => {
    const pend = takePending(), dl = h('dl', { class: 'gloss' }), none = h('p', { hidden: true }, 'No term matches. Try a shorter word.'); let q = pend.q || '';
    const paint = () => { const t = q.trim().toLowerCase(), rows = A.glossary.filter((g) => !t || (g.term + ' ' + g.also + ' ' + g.def + ' ' + (g.sym || '')).toLowerCase().includes(t));
      dl.replaceChildren(...rows.flatMap((g) => { const src = A.termSource ? A.termSource(A.term(slugOf(g)) || g) : null;
        return [h('dt', { id: 'g-' + (g.id || slugOf(g)) }, h('span', null, g.term), g.sym ? h('span', { class: 'g-sym', title: 'Symbol' }, A.tex(g.sym)) : null),
          h('dd', { 'data-term-self': g.id || slugOf(g) }, g.eq ? h('div', { class: 'g-eq' }, A.tex(g.eq, true)) : null, h('p', null, inline(g.def)), whyOf(g),
            h('p', { class: 'g-src' }, src && src.sec ? h('a', { href: '#u-' + src.unit.id + '-learn', onclick: (e) => { e.preventDefault(); A.go('u-' + src.unit.id + '-learn', { scrollTo: 'sec-' + src.sec.id }); } }, 'Defined in ' + src.n + ' ' + src.sec.title) : unitLink(g.unit)))]; }));
      none.hidden = rows.length > 0; };
    const slugOf = (g) => g.id || g.term.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0142/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    paint();
    return h('div', { class: 'page' }, h('div', { class: 'col' }, h('h1', null, 'Glossary'), h('p', { class: 'lead', 'data-noterms': '' }, A.glossary.length + ' terms, each with its symbol and defining equation where it has one, and the section that defines it. The same terms are clickable throughout the notes.'),
      h('div', { class: 'filters' }, h('label', { class: 'pick', for: 'gl-q' }, 'Find a term', h('input', { type: 'search', id: 'gl-q', value: q, placeholder: 'for example: margin', oninput: (e) => { q = e.target.value; paint(); } }))), none, dl)); };

  /* ---------- formula sheet ---------- */
  A.views.sheet = () => h('div', { class: 'page' }, h('div', { class: 'col sheet' }, h('h1', null, 'Formula sheet'),
    h('p', { class: 'lead' }, 'The statements worth knowing by heart, each with the conditions under which it holds and the unit that proves or explains it.'),
    h('p', { class: 'small muted' }, 'For the whole course on two printed pages, see the ', h('a', { href: '#cheatsheet' }, 'cheat sheet'), '.'),
    A.sheet.map((grp) => { const p = A.part(grp.part); return [h('h2', null, 'Part ' + p.n + '. ' + p.title), grp.items.map((it) => { const c = A.conceptForSheet ? A.conceptForSheet(it.name) : null;
      return h('div', { class: 'thm' }, h('div', { class: 'head' }, it.name, ' ', unitLink(it.unit)), A.tex(it.tex, true), h('p', { class: 'small muted' }, inline(it.when)), c ? A.whyBlock(c) : null); })]; })));

  /* ---------- the course ---------- */
  const table = (head, rows) => h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, head.map((c) => h('th', { scope: 'col' }, c)))), h('tbody', null, rows.map((r) => h('tr', null, r.map((c, i) => h(i ? 'td' : 'th', i ? null : { scope: 'row' }, c)))))));
  const units = (...ids) => ids.map((id) => unitLink(id));
  A.views.course = () => h('div', { class: 'page' }, h('div', { class: 'col' }, h('h1', null, 'The course'),
    h('p', { class: 'lead' }, 'What the University of Waterloo publishes about AMATH 446/646, Introduction to the Mathematics of Deep Learning, and how this guide relates to it.'),
    h('h2', null, 'What the department says'),
    h('p', null, 'The Applied Mathematics course list describes a theoretical introduction to the mathematics of deep learning, open to upper-year undergraduates and graduate students with a strong background in advanced calculus, linear algebra and introductory probability or statistics. It names Professor Jun Liu as instructor and says self-contained notes are provided where possible. The tentative topics, in the department\'s wording:'),
    h('ul', null, A.parts.filter((p) => !p.beyond).map((p) => h('li', null, h('b', null, { found: '', approx: 'Approximation theory: ', opt: 'Optimization theory: ', gen: 'Generalization theory: ' }[p.id]), p.outline))),
    h('h2', null, 'Offerings'),
    table(['Term', 'Listed as', 'Meets', 'Room', 'Enrolled'], [
      ['Winter 2025', 'AMATH 900 LEC 002, held with AMATH 495 LEC 002 (a topics course)', 'Mon and Wed, 2:30 to 3:50 pm', 'Not in the public schedule: the building and room field is blank', 'AMATH 900: 10 of 15'],
      ['Winter 2026', 'AMATH 495 LEC 001, held with AMATH 900 LEC 001', 'Mon and Wed, 11:30 am to 12:50 pm', 'Not in the public schedule: the field is blank', 'AMATH 495: 11 of 15. AMATH 900: 17 of 25'],
      ['Winter 2027', 'AMATH 446 LEC 001 (class 7526), held with AMATH 646 LEC 001 (class 7527)', 'Mon and Wed, 2:30 to 3:50 pm', 'Not assigned yet', 'AMATH 446: 44 of 50. AMATH 646: 8 of 25']]),
    h('p', { class: 'small muted' }, 'From the university\'s schedule of classes as it stood on December 18, 2026. No offering has a classroom there: the building and room field is blank for Winter 2025 and Winter 2026, and for Winter 2027 neither a room nor an instructor had been assigned yet. Once a room is assigned it appears in the schedule of classes (linked below) and in Quest for enrolled students, and the course outline on LEARN gives it too. The instructor\'s office is MC 6108, as listed on his Waterloo.AI page. The department describes the course as new from 2025 and as a core course of its scientific machine learning program. It now has its own catalog numbers, 446 and 646.'),
    h('h2', null, 'What is not public'),
    h('p', null, 'The instructor\'s notes. A search of the open web in December 2026 found no course website, posted notes or detailed outline. They most likely go to enrolled students through the university\'s learning system, which is an assumption that could not be confirmed. To get them, enroll in or ask to audit the course, or write to the instructor through the profile page linked below.'),
    h('p', null, 'So this guide is not the course. It is an independent arrangement of standard public sources around the department\'s outline: the unit notes, figures, problems and quiz questions are written for this guide, and every theorem is attributed to its source. Where the course and this guide differ, the course is right about the course.'),
    h('h2', null, 'How the units map onto the outline'),
    table(['Outline item', 'Units'], [
      ['Background the outline takes for granted (Preliminaries)', units('probability', 'linear', 'biasvar', 'classical', 'unsupervised')],
      ['Introduction to learning with neural networks', units('learning', 'networks')], ['Density', units('density')], ['Approximation degree, lower and upper bounds', units('rates')], ['Benefits of depth', units('depth')], ['The curse of dimensionality', units('dimension')],
      ['Gradient descent, convergence analysis', units('gd')], ['Accelerated gradient descent', units('momentum')], ['Stochastic gradient descent', units('sgd')], ['Avoidance of saddle points', units('saddles')],
      ['Generalization bounds, VC-dimension', units('vc')], ['Rademacher complexity', units('rademacher')], ['PAC-Bayes bounds', units('pacbayes')], ['Rethinking the generalization of deep neural networks', units('rethinking')],
      ['Not in the outline (Part V)', units('architectures', 'dynamics', 'rl', 'verify')], ['Not in the outline (Part VI)', units('ntk', 'implicit', 'init', 'diffusion')],
      ['Not in the outline (Part VII)', units('meanfield', 'rmt', 'adaptive', 'scaling')], ['Not in the outline (Part VIII)', units('definable', 'circuits', 'regularity')], ['Not in the outline (Part IX)', units('convnets', 'sequence', 'transformers', 'graphs', 'operators')]]),
    h('h2', { id: 'sec-beyond' }, 'Beyond the outline: topics that may come up'),
    h('p', null, 'The published topics are those of Parts I to IV. Part V adds four units that the outline does not list. They are a projection, chosen because of what the instructor works on, and the course may not cover them. Jun Liu is a professor of applied mathematics and holds a Canada Research Chair in Hybrid Systems and Control. He co-wrote a book on model-based reinforcement learning. His recent work learns Lyapunov functions with physics-informed neural networks that solve Zubov\'s equation, verifies them with SMT solvers (the LyZNet tool), and computes controllers by policy iteration with such networks, again with verified stability.'),
    table(['Unit', 'Why it is likely to come up'], [
      [units('architectures'), 'Every theorem of Parts II to IV is about fully connected networks; a course on deep learning usually says what changes for convolutional, recurrent, attention and graph networks, and residual networks lead straight to the next unit.'],
      [units('dynamics'), 'Residual networks as discretized ODEs, Lyapunov stability, physics-informed networks, and neural Lyapunov functions from Zubov\'s equation: the closest match to the instructor\'s own research.'],
      [units('rl'), 'Reinforcement learning grew out of dynamic programming and optimal control, which belong to control theory, the instructor\'s field. He co-wrote a book on model-based reinforcement learning (Farsi and Liu, 2022), and his group runs policy iteration with physics-informed networks (2024).'],
      [units('verify'), 'Proving properties of trained networks, with interval bounds, Lipschitz constants and exact solvers, is the other half of the instructor\'s method: networks propose certificates, solvers check them.']]),
    h('p', { class: 'small muted' }, 'Sources: the instructor\'s department profile (linked below); his papers on physics-informed neural network Lyapunov functions (2023), LyZNet (2024) and policy iteration (2024); his book with Milad Farsi (2022); and the University of Waterloo news article "Who watches the AI watchman?". All but the profile are in the library.'),
    h('h2', { id: 'sec-further' }, 'Beyond the outline: generally useful topics'),
    h('p', null, 'Part VI adds four more units that are not tied to the instructor\'s research. They are topics that most courses and recent textbooks on the theory of deep learning now cover, and each answers a question that Parts I to IV leave open. Like Part V, they are a choice of this guide, not of the course.'),
    table(['Unit', 'Why it is useful'], [
      [units('ntk'), 'The neural tangent kernel is the one regime in which training a wide network is fully understood: it explains why gradient descent fits the training data (Part III) and links networks to kernel methods, whose generalization Part IV can bound. It also marks what that regime cannot do.'],
      [units('implicit'), 'Unit 14 asks why interpolating networks generalize. Much of the answer is the implicit bias of the training algorithm: which of the many interpolants gradient descent returns, and how the step size, the parameterization and the initialization change it.'],
      [units('init'), 'Before any theorem about training applies, the network has to be trainable at initialization. The variance and correlation recursions explain the standard initializations, vanishing and exploding gradients, and what normalization layers do.'],
      [units('diffusion'), 'Generative models learn distributions instead of functions. Their objectives are divergences and bounds from probability, and diffusion models reduce generation to learning a score by regression, a problem of approximation and generalization like the others in this guide.']]),
    h('p', { class: 'small muted' }, 'Sources: the papers listed with each unit, all in the library, and the books of Bach and of Prince, which cover most of these topics.'),
    h('h2', { id: 'sec-prelim' }, 'Before Part I: preliminaries'),
    h('p', null, 'The Preliminaries collect the machine learning that the outline takes for granted, without the linear algebra and calculus that a student of this course already has. They are a choice of this guide, written to be read before Part I or looked up when a later unit needs them.'),
    table(['Unit', 'What it prepares'], [
      [units('probability'), 'Probability spaces and σ-algebras, expectation, conditioning, Gaussians and tail bounds: the language of the risk (Unit 1), of concentration and generalization bounds (Units 11 to 13) and of stochastic gradients (Unit 9).'],
      [units('linear'), 'Least squares, maximum likelihood, logistic and softmax regression: the models that a network generalizes, and where the usual losses come from.'],
      [units('biasvar'), 'Bias and variance, ridge and lasso, cross-validation and early stopping: the classical picture that Unit 14 and Unit 24 revisit.'],
      [units('classical'), 'Nearest neighbors, trees, bagging and boosting: the methods networks are measured against, and what each one assumes.'],
      [units('unsupervised'), 'Principal components, k-means, mixtures and the EM algorithm, and autoencoders: learning without labels, and the spectral ideas of Units 19 and 24.']]),
    h('h2', { id: 'sec-advanced' }, 'Beyond the outline: advanced topics'),
    h('p', null, 'Part VII goes further than Parts V and VI while staying general: four topics from current research that change how the results of Parts II to IV are read. Like Parts V and VI, they are a choice of this guide, not of the course.'),
    table(['Unit', 'Why it is useful'], [
      [units('meanfield'), 'The neural tangent kernel of Unit 19 freezes the features. The mean-field scaling lets them move, turns training into a flow of a distribution of units, and explains when wide networks learn features and how learning rates transfer across widths.'],
      [units('rmt'), 'When the dimension grows with the number of samples, classical asymptotics fail. Random matrix theory gives exact risk curves for ridge regression, the peak of double descent, the threshold at which PCA sees a signal, and the conditions for benign overfitting that Unit 14 asks about.'],
      [units('adaptive'), 'Part III analyzes gradient descent and SGD, but networks are trained with Adam and learning-rate schedules. This unit gives what is known: preconditioning, regret bounds, the invariances and failures of Adam, and the noise floor that schedules and batch sizes trade against.'],
      [units('scaling'), 'Approximation and generalization rates predict power laws in size and data. Scaling laws measure them, decide how to spend a compute budget, and connect the exponents to spectra and to the dimension of the data.']]),
    h('h2', { id: 'sec-algorithmic' }, 'Beyond the outline: algorithmic approximation'),
    h('p', null, 'Part VIII follows a newer line of work, by Kratsios and co-authors and in the o-minimal literature, that replaces smoothness by algorithmic complexity as the measure of what a network costs. It sits after Part VII rather than inside Part II because it uses the generalization theory of Part IV as much as the approximation theory of Part II.'),
    table(['Unit', 'Why it is useful'], [
      [units('definable'), 'Why can every common architecture be learned from finitely many samples, while a single sine unit cannot? Tameness, made precise by o-minimal structures, gives finite VC-dimension for every definable network, whatever its weights, and convergence of gradient methods on its loss.'],
      [units('circuits'), 'Functions computed by short algorithms are computed by small networks: Boolean gates, minima and comparators are exact ReLU units, and shortest paths, sorting and iterative numerical methods compile into networks far smaller than the generic rates of Part II predict.'],
      [units('regularity'), 'The rates of Part II depend on smoothness. This unit runs the scale from continuous to analytic targets, shows what adaptivity buys for Besov functions, and uses a square root and a Brownian path to show that the length of the shortest description, not smoothness, sets the size of a network.']]),
    h('p', { class: 'small muted' }, 'Sources: the papers listed with each unit, all in the library, among them van den Dries (1998) and Kratsios and co-authors (2025, 2026).'),
    h('h2', { id: 'sec-families' }, 'Beyond the outline: neural network families'),
    h('p', null, 'Part IX gives each major family of networks a unit of its own. Unit 15 introduced them in one section each; here each is studied as deeply as the fully connected network is in Parts II to IV: what it can represent, how it trains, and where it provably fails. Like the other parts beyond the outline, this is a choice of this guide, not of the course.'),
    table(['Unit', 'Why it is useful'], [
      [units('convnets'), 'Convolution is the oldest built-in symmetry. Fourier analysis explains filters, receptive fields and the aliasing that strides cause; the scattering transform shows how stability to deformations is possible; and the sample-efficiency gap proves what the symmetry is worth.'],
      [units('sequence'), 'Recurrent networks are dynamical systems, the instructor\'s own subject. The unit covers what they can compute and remember, why long memory is expensive, and the state space models, HiPPO, S4 and Mamba, that now compete with transformers on long sequences.'],
      [units('transformers'), 'The architecture of current language models, read as mathematics: attention as kernel smoothing and associative memory, why depth needs residual connections, how a forward pass can run gradient descent, and what fixed-depth transformers cannot compute.'],
      [units('graphs'), 'Message passing on graphs has three well-understood limits, the Weisfeiler–Leman test, oversmoothing and oversquashing, each with a short proof and a family of remedies.'],
      [units('operators'), 'Neural operators learn the solution maps of PDEs, which ties this course to scientific computing and to the physics-informed networks of Unit 16, and their theory meets the approximation rates of Parts II and VIII in infinite dimensions.']]),
    h('p', { class: 'small muted' }, 'Sources: the papers listed with each unit, all in the library, and the survey of geometric deep learning by Bronstein, Bruna, Cohen and Veličković (2021).'),
    h('h2', null, 'A possible pace for a twelve-week term'),
    table(['Weeks', 'Part', 'Units'], [['1 and 2', 'I. Foundations', '1 and 2'], ['3 to 5', 'II. Approximation', '3 to 6'], ['6 to 8', 'III. Optimization', '7 to 10'], ['9 to 11', 'IV. Generalization', '11 to 14'], ['12', 'Review', 'Mixed review, the formula sheet, and one paper read closely (Unit 14)']]),
    h('p', { class: 'small muted' }, 'The split is a suggestion. The course\'s own pacing is not published. Part V fits a longer term, a project, or reading alongside Parts III and IV: Unit 16 after Unit 8, Unit 17 after Unit 9, Unit 18 after Unit 12. Part VI can be read the same way: Unit 21 after Unit 2, Unit 19 and Unit 20 after Unit 14, Unit 22 after Unit 13, where the KL divergence first appears. The Preliminaries come before Unit 1 or as needed. Part VII fits after Part VI: Unit 23 after Unit 19, Unit 24 after Unit 14, Unit 25 after Unit 9, Unit 26 last. Part VIII fits after Part IV: Unit 27 after Unit 11, Unit 28 after Unit 5, Unit 29 after Unit 6. Part IX extends Unit 15: Units 30 and 33 after Unit 15, Units 31 and 34 after Unit 16, and Unit 32 after Unit 20.'),
    h('h2', null, 'Official pages'),
    h('ul', null, [['https://uwaterloo.ca/applied-mathematics/current-undergraduates/undergraduate-course-list', 'Department course list, with the description and topics'], ['https://uwaterloo.ca/applied-mathematics/program-and-course-info', 'Program and course information'],
      ['https://classes.uwaterloo.ca/cgi-bin/cgiwrap/infocour/salook.pl?level=under&sess=1271&subject=AMATH&cournum=446', 'Schedule of classes, Winter 2027, AMATH 446'], ['https://classes.uwaterloo.ca/cgi-bin/cgiwrap/infocour/salook.pl?level=grad&sess=1271&subject=AMATH&cournum=646', 'Schedule of classes, Winter 2027, AMATH 646'],
      ['https://uwflow.com/course/amath446', 'UW Flow page for AMATH 446'], ['https://uwaterloo.ca/applied-mathematics/profiles/jun-liu', 'Instructor profile'], ['https://uwaterloo.ca/artificial-intelligence-institute/contacts/jun-liu', 'Instructor\'s Waterloo.AI page, with his office']].map((x) => h('li', null, A.link(x[0], x[1])))),
    h('h2', null, 'The materials zip'),
    h('p', null, 'A separate download, AMATH446-646_Math-of-Deep-Learning_materials.zip, goes with this guide. It holds 24 PDFs of open books and lecture notes and a script that fetches 49 more open-access papers. Library entries marked as in the materials zip are in it.')));

  /* ---------- progress ---------- */
  A.views.progress = () => {
    const S = A.S(), L = A.level(), ring = h('span', { class: 'ring big' }, String(L.n)); ring.style.setProperty('--p', L.p);
    const frac = (done, all) => (all ? done + ' of ' + all : 'none');
    const rows = A.units.map((u) => { const q = A.quiz[u.id] || { mcq: [], problems: [] }, ms = A.missionKeys(u), st = A.unitStats(u);
      return [h('a', { href: '#u-' + u.id, 'data-part': u.part }, u.n + '. ' + u.title), frac(Object.keys(S.read[u.id] || {}).length, u.sections.length), frac(ms.filter((k) => S.missions[k]).length, ms.length), frac(Object.keys(S.solved[u.id] || {}).length, q.problems.length),
        frac(Object.values(S.quiz[u.id] || {}).filter((v) => v === 'r').length, q.mcq.length), h('div', { 'data-part': u.part }, Math.round(st.mastery * 100) + '%', h('div', { class: 'meter' }, h('b', { style: { width: Math.round(st.mastery * 100) + '%' } })))]; });
    const confirmRow = h('div', { class: 'filters', hidden: true }, h('span', null, 'Erase all progress and points kept in this browser?'),
      h('button', { type: 'button', class: 'btn sm danger', onclick: () => { A.reset(); A.toast('Progress erased', ''); A.route(); } }, 'Erase'), h('button', { type: 'button', class: 'btn sm', onclick: () => { confirmRow.hidden = true; } }, 'Keep my progress'));
    return h('div', { class: 'page' }, h('div', { class: 'col' }, h('h1', null, 'Progress'),
      h('div', { class: 'levelrow' }, ring, h('div', null, h('b', null, 'Level ' + L.n), h('div', { class: 'muted' }, L.xp + ' points. ' + (150 - (L.xp % 150)) + ' more to the next level.'))),
      h('p', { class: 'small muted' }, 'Points: 5 for a section read, 15 for a mission, 10 for a problem worked, 10 for a quiz question answered correctly on the first try. Each is awarded once.')),
      h('h2', null, 'By unit'), table(['Unit', 'Sections read', 'Missions', 'Problems', 'Quiz, first try', 'Mastery'], rows),
      h('div', { class: 'col' }, h('h2', null, 'Badges'), h('div', { class: 'badges' }, A.badges.map((b) => h('div', { class: 'badge' + (S.awards['badge:' + b.id] ? ' on' : '') }, h('b', null, (S.awards['badge:' + b.id] ? '\u2713 ' : '') + b.name), b.how))),
        h('h2', null, 'Start over'), h('p', { class: 'small muted' }, 'Progress is stored in this browser only. Nothing is sent anywhere.'),
        h('button', { type: 'button', class: 'btn sm', onclick: () => { confirmRow.hidden = false; } }, 'Erase my progress'), confirmRow)); };
})();
