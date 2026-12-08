/* À voix haute — the tutor through any AI assistant.
   When Claude is not available inside the page, the page still writes the tutor's request; the visitor carries it
   to the assistant they already use (Claude, ChatGPT, Gemini, Grok…) and brings the answer back.
   This file makes no network call and links no account. */
(function () {
  'use strict';
  const A = window.AVH, h = A.h;

  const APPS = [
    ['claude', 'Claude', 'https://claude.ai/new'],
    ['chatgpt', 'ChatGPT', 'https://chatgpt.com/'],
    ['gemini', 'Gemini', 'https://gemini.google.com/app'],
    ['grok', 'Grok', 'https://grok.com/'],
    ['lechat', 'Le Chat', 'https://chat.mistral.ai/chat'],
    ['copilot', 'Copilot', 'https://copilot.microsoft.com/']
  ];

  /* ---------- reading an answer that should hold JSON ---------- */
  function balancedAt(s, start) {
    const open = s[start], close = open === '{' ? '}' : ']';
    let depth = 0, inStr = false, esc = false;
    for (let i = start; i < s.length; i++) {
      const c = s[i];
      if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
      if (c === '"') inStr = true;
      else if (c === open) depth++;
      else if (c === close && --depth === 0) return s.slice(start, i + 1);
    }
    return null;
  }
  const FIXES = [(x) => x, (x) => x.replace(/,\s*([}\]])/g, '$1'), (x) => x.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1')];
  function parseOne(s) {
    for (const fix of FIXES) { try { const v = JSON.parse(fix(s)); if (v !== null && typeof v === 'object') return v; } catch (e) { /* next */ } }
    return undefined;
  }
  /* The value held in a model's answer, however it is wrapped (code fence, a sentence before or after); undefined if none. */
  A.parseLoose = function (text) {
    if (text == null) return undefined;
    const t = String(text).trim(), tries = [];
    const fence = /```[a-zA-Z]*\s*([\s\S]*?)```/g;
    let m;
    while ((m = fence.exec(t))) tries.push(m[1].trim());
    tries.push(t);
    for (const cand of tries) {
      let v = parseOne(cand);
      if (v !== undefined) return v;
      // the first bracketed span that reads as JSON, skipping brackets that belong to the surrounding prose
      const starts = /[{[]/g;
      let hit, n = 0;
      while ((hit = starts.exec(cand)) && n++ < 40) {
        const span = balancedAt(cand, hit.index);
        if (!span || span.length < 2) continue;
        v = parseOne(span);
        if (v !== undefined) return v;
      }
    }
    return undefined;
  };
  const unfence = (t) => { const m = /^```[a-zA-Z]*\s*\n([\s\S]*?)\n?```$/.exec(t); return m ? m[1].trim() : t; };
  const flat = (input) => (typeof input === 'string' ? input : Array.isArray(input) ? input.map((x) => (x && x.content) || '').join('\n\n') : String(input || ''));
  A.flatPrompt = flat;

  /* ---------- copy ---------- */
  function copySync(text) {
    try {
      const ta = h('textarea', { readonly: true, 'aria-hidden': 'true', style: { position: 'fixed', top: '0', left: '0', width: '1px', height: '1px', opacity: '0' } });
      ta.value = text; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy'); ta.remove(); return !!ok;
    } catch (e) { return false; }
  }
  /* Call from a click. */
  A.copyText = async function (text) {
    if (copySync(text)) return true;
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; } } catch (e) { /* refused */ }
    return false;
  };

  /* ---------- the hand-over ---------- */
  const JSON_HINT = '\n\n(Answer in a single message. Put the JSON in one code block and write nothing else.)';
  let queue = Promise.resolve();
  function ask(prompt, json, signal) {
    const job = () => new Promise((resolve, reject) => open(prompt, json, signal, resolve, reject));
    const p = queue.then(job, job);
    queue = p.catch(() => { });
    return p;
  }
  function open(prompt, json, signal, resolve, reject) {
    if (signal && signal.aborted) { reject({ code: 'cancelled' }); return; }
    const p = A.store.get('prefs'), before = document.activeElement;
    const full = json ? prompt + JSON_HINT : prompt;
    const status = h('p', { class: 'small rl-status', role: 'status' });
    const view = h('textarea', { readonly: true, class: 'rl-prompt', rows: '6', 'aria-label': 'La consigne à donner à votre assistant', spellcheck: 'false' });
    view.value = full;
    const peek = h('details', { class: 'rl-peek' }, h('summary', null, 'Voir la consigne'), view);
    async function carry(appId) {
      const ok = await A.copyText(full);
      if (appId) { p.aiApp = appId; A.store.save('prefs'); }
      if (ok) { status.textContent = 'Consigne copiée. Collez-la dans votre assistant, puis envoyez.'; status.className = 'small rl-status ok'; }
      else { peek.open = true; view.focus(); view.select(); status.textContent = 'La copie automatique est refusée ici. Copiez le texte ci-dessous (Ctrl+C ou ⌘C), puis collez-le dans votre assistant.'; status.className = 'small rl-status no'; }
    }
    const fav = p.aiApp;
    const apps = APPS.slice().sort((a, b) => (b[0] === fav) - (a[0] === fav));
    const links = apps.map((a) => h('a', { class: 'btn' + (a[0] === fav ? ' pri' : ''), href: a[2], target: '_blank', rel: 'noopener noreferrer', onclick: () => { carry(a[0]); } }, A.icon('link'), h('span', null, a[1])));
    const copyOnly = A.btn('Copier seulement', 'twin', () => carry(null), 'ghost');
    const answer = h('textarea', { class: 'rl-answer', rows: '5', placeholder: 'Collez ici la réponse de votre assistant', 'aria-label': 'La réponse de votre assistant', spellcheck: 'false' });
    const err = h('p', { class: 'warn', role: 'alert', hidden: true });
    const fail = (m) => { err.textContent = m; err.hidden = false; answer.focus(); };
    function submit() {
      const t = answer.value.trim();
      if (!t) { fail('Collez d’abord la réponse de votre assistant.'); return; }
      if (!json) { close({ text: unfence(t), truncated: false }); return; }
      const v = A.parseLoose(t);
      if (v === undefined) { fail('Cette réponse n’a pas la forme attendue. Copiez toute la réponse de votre assistant, bloc de code compris, puis recollez-la.'); return; }
      close(v);
    }
    const canRead = A.standalone && navigator.clipboard && navigator.clipboard.readText;
    const paste = canRead ? A.btn('Coller', 'twin', async () => {
      try { const t = await navigator.clipboard.readText(); if (t) { answer.value = t; err.hidden = true; } } catch (e) { answer.focus(); A.toast('Collez avec Ctrl+V ou ⌘V.'); }
    }, 'ghost') : null;
    const dlg = h('div', { class: 'rl', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rl-title' },
      h('div', { class: 'rl-head' }, h('h2', { id: 'rl-title' }, 'Le tuteur, par votre assistant'), A.ibtn('Fermer', 'x', () => close())),
      A.ai.label ? h('p', { class: 'small muted' }, A.ai.label) : null,
      h('section', { class: 'rl-step' },
        h('h3', null, h('span', { class: 'rl-n', 'aria-hidden': 'true' }, '1'), 'Emportez la consigne'),
        h('p', { class: 'small' }, 'Un clic copie la consigne et ouvre l’assistant. Collez-la dans sa zone de message, puis envoyez.'),
        h('div', { class: 'row' }, links, copyOnly), status, peek),
      h('section', { class: 'rl-step' },
        h('h3', null, h('span', { class: 'rl-n', 'aria-hidden': 'true' }, '2'), 'Rapportez la réponse'),
        h('p', { class: 'small' }, 'Copiez toute la réponse de l’assistant, puis collez-la ici.'),
        answer, err, h('div', { class: 'row' }, A.btn('Valider la réponse', 'check', submit, 'pri'), paste, A.btn('Annuler', 'x', () => close(), 'ghost'))),
      h('p', { class: 'small muted', lang: 'en' }, 'No account is linked: you carry the request to your assistant and bring its answer back; the page turns it into the usual cards.' +
        (A.link.direct() ? ' To have answers arrive here by themselves, connect a service in Réglages.' : '')));
    const back = h('div', { class: 'rl-back' }, dlg);
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && e.target === answer) { e.preventDefault(); submit(); return; }
      if (e.key !== 'Tab') return;
      const f = A.$$('a[href], button:not([disabled]), textarea, summary', dlg).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!dlg.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
    const onAbort = () => close();
    let done = false;
    function close(value) {
      if (done) return;
      done = true;
      document.removeEventListener('keydown', onKey, true);
      if (signal) signal.removeEventListener('abort', onAbort);
      back.remove();
      try { if (before && before.focus && document.contains(before)) before.focus(); } catch (e) { /* gone */ }
      if (value === undefined) reject({ code: 'cancelled' }); else resolve(value);
    }
    if (signal) signal.addEventListener('abort', onAbort);
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(back);
    (links[0] || copyOnly).focus();
  }
  const relay = (input, opts) => ask(flat(input), false, opts && opts.signal);
  relay.json = (input, opts) => ask(flat(input), true, opts && opts.signal);

  /* ---------- which link the tutor uses ---------- */
  let direct = null;
  const link = (A.link = {
    apps: APPS,
    /* The standalone build registers its direct line to an AI service here. */
    register(d) { direct = d; A.emit('cap', 'link'); },
    direct: () => direct,
    /* 'claude' inside the page · 'api' the visitor's own connection · 'relay' by hand · 'off' */
    mode() {
      if (A.cap.sample && !A.ai.noClaude) return 'claude';
      const t = A.store.get('prefs').tutor;
      if (t === 'off') return 'off';
      if (direct && t === 'api' && direct.ready()) return 'api';
      return 'relay';
    },
    usable() { return link.mode() !== 'off'; },
    sampler() { const m = link.mode(); return m === 'api' ? direct.sampler : m === 'relay' ? relay : null; },
    /* One sentence for the settings page. */
    describe() {
      const m = link.mode(), p = A.store.get('prefs');
      if (m === 'claude') return [true, 'Tuteur : Claude, dans cette page. Analyses, corrections, jury, nouvelles phrases.'];
      if (m === 'api') return [true, 'Tuteur : ' + direct.describe() + '. Les réponses arrivent dans la page.'];
      if (m === 'relay') { const a = APPS.find((x) => x[0] === p.aiApp); return [true, 'Tuteur : par ' + (a ? a[1] : 'votre assistant') + ', en copier-coller. La page prépare la consigne et lit la réponse que vous rapportez.']; }
      return [false, 'Tuteur éteint. Les analyses locales, les pages, les jeux et le carnet fonctionnent toujours.'];
    },
    /* The settings section. */
    panel() {
      const box = h('div', { class: 'stack' });
      // A pick redraws the section, so the focus is handed back to the chip that is now on.
      const chips = (key, label, opts, cur, onPick) => h('div', { class: 'row optrow', 'data-k': key }, h('span', { class: 'small muted', style: { minWidth: '150px' } }, label), h('div', { class: 'row' },
        opts.map((o) => h('button', { type: 'button', class: 'chip' + (o[0] === cur ? ' on' : ''), 'aria-pressed': String(o[0] === cur), onclick: () => { onPick(o[0]); const on = box.querySelector('[data-k="' + key + '"] .chip.on'); if (on) on.focus(); } }, o[1]))));
      function draw() {
        A.clear(box);
        const p = A.store.get('prefs');
        if (link.mode() === 'claude') { A.add(box, h('p', { class: 'small' }, h('b', { style: { color: 'var(--good)' } }, 'Disponible. '), 'Le tuteur est Claude, dans cette page : rien à régler.')); return; }
        const cur = p.tutor === 'off' ? 'off' : p.tutor === 'api' && direct ? 'api' : 'relay';
        const set = (v) => { p.tutor = v; A.store.save('prefs'); draw(); A.emit('cap', 'link'); };
        A.add(box,
          h('p', { class: 'small' }, A.standalone ? 'Le tuteur écrit les analyses, les corrections, les questions du jury et les nouvelles phrases. Choisissez par où il passe.'
            : 'Dans cette vue, Claude n’est pas disponible à l’intérieur de la page. Le tuteur reste joignable par l’assistant que vous utilisez déjà.'),
          chips('mode', 'Le tuteur passe', [['relay', 'par mon assistant, en copier-coller']].concat(direct ? [['api', 'par une connexion directe']] : []).concat([['off', 'nulle part : sans tuteur']]), cur, set));
        if (cur === 'relay') {
          A.add(box,
            h('p', { class: 'small' }, 'À chaque demande, la page prépare une consigne. Vous la collez dans votre assistant, puis vous rapportez sa réponse : la page en fait des phrases à toucher, des corrections, des fiches. Aucune clé, aucun compte relié.'),
            chips('app', 'Mon assistant', APPS.map((a) => [a[0], a[1]]).concat([['', 'un autre']]), p.aiApp || '', (v) => { p.aiApp = v; A.store.save('prefs'); draw(); A.emit('cap', 'link'); }),
            h('p', { class: 'auto', lang: 'en' }, 'Works with any assistant, signed in as yourself on its own site or app. Nothing from your account comes back to this page except the answer you paste.'));
        } else if (cur === 'api') {
          A.add(box, direct.panel(() => A.emit('cap', 'link')));
        } else {
          A.add(box, h('p', { class: 'small muted' }, 'Les analyses locales, les pages, les jeux et le carnet fonctionnent sans tuteur.'));
        }
      }
      const offs = [A.on('cap', (n) => { if (n === 'sample') draw(); }), A.on('link', draw)];
      if (A.onLeave) A.onLeave(() => offs.forEach((f) => f()));
      draw();
      return box;
    }
  });
})();
