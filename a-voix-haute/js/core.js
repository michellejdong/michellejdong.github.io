/* À voix haute — core: DOM helpers, events, saved state, platform capabilities, voice, tutor */
(function () {
  'use strict';
  const A = (window.AVH = window.AVH || {});
  A.data = A.data || {};

  /* ---------- DOM ---------- */
  A.$ = (s, r) => (r || document).querySelector(s);
  A.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const SVGNS = 'http://www.w3.org/2000/svg';
  function build(el, attrs, kids) {
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.setAttribute('class', v);
      else if (k === 'text') el.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
    (function add(list) {
      for (const c of list) {
        if (c == null || c === false) continue;
        if (Array.isArray(c)) add(c);
        else el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
      }
    })(kids);
    return el;
  }
  A.h = (tag, attrs, ...kids) => build(document.createElement(tag), attrs, kids);
  A.s = (tag, attrs, ...kids) => build(document.createElementNS(SVGNS, tag), attrs, kids);
  A.clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
  /* Append children, skipping null and false and flattening arrays (native append would print "null"). */
  A.add = function (el) { build(el, null, Array.prototype.slice.call(arguments, 1)); return el; };

  const ICONS = {
    play: 'M7 5l12 7-12 7z', stop: 'M7 7h10v10H7z', slow: 'M4 15a8 8 0 0116 0M12 15l4-5M3 19h18',
    mic: 'M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM6 11a6 6 0 0012 0M12 17v4M8 21h8',
    keep: 'M7 3h10v18l-5-4-5 4z', more: 'M5 12h.01M12 12h.01M19 12h.01', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5',
    pen: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z',
    twin: 'M4 7h9v9H4zM11 11h9v9h-9z', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12l5 5 9-10', left: 'M14 6l-6 6 6 6', right: 'M10 6l6 6-6 6',
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', book: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11', globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    game: 'M6 3h12v18H6zM9 7h.01M15 17h.01M12 12h.01', exam: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3', media: 'M4 5h16v11H4zM10 8l5 2.5-5 2.5zM8 20h8',
    note: 'M5 3h14v18H5zM9 3v18M12 8h4M12 12h4', user: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21a8 8 0 0116 0', look: 'M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z',
    gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
    plus: 'M12 5v14M5 12h14', redo: 'M20 11a8 8 0 10-2.3 5.7M20 4v7h-7', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
    wave: 'M3 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0', print: 'M7 8V3h10v5M7 17H4v-7h16v7h-3M7 14h10v7H7z', map: 'M12 12m-2 0a2 2 0 104 0 2 2 0 10-4 0M12 10V4M12 14v6M10.5 11L5 8M13.5 13l5.5 3M10.5 13L5 16M13.5 11L19 8',
    clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2', verb: 'M5 5v14M5 12h6M11 12c0-4 3-7 8-7M11 12c0 4 3 7 8 7M11 12h8', words: 'M3 19l4.5-13h1L13 19M5 14.5h6M15 13.5a3 3 0 106 0 3 3 0 00-6 0M21 10.5V19', flag: 'M5 21V4h11l-2 4 2 4H5', spark: 'M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3'
  };
  A.icon = (name, size) => A.s('svg', { viewBox: '0 0 24 24', width: size || 18, height: size || 18, class: 'ic', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, A.s('path', { d: ICONS[name] || ICONS.more }));
  A.btn = (label, icon, onClick, cls) => A.h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: onClick }, icon ? A.icon(icon) : null, label ? A.h('span', null, label) : null);
  A.ibtn = (title, icon, onClick, cls) => A.h('button', { type: 'button', class: 'ibtn ' + (cls || ''), title: title, 'aria-label': title, onclick: onClick }, A.icon(icon));

  /* ---------- events ---------- */
  const bus = {};
  A.on = (e, f) => { (bus[e] = bus[e] || []).push(f); return () => { bus[e] = (bus[e] || []).filter((g) => g !== f); }; };
  A.emit = (e, d) => { (bus[e] || []).slice().forEach((f) => { try { f(d); } catch (err) { console.error(err); } }); };

  /* ---------- toast ---------- */
  A.toast = function (msg, kind) {
    let box = A.$('#toasts');
    if (!box) return;
    const t = A.h('div', { class: 'toast ' + (kind || ''), role: 'status' }, msg);
    box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, kind === 'err' ? 6000 : 3200);
  };

  /* ---------- saved state ---------- */
  const LS = 'avh1:';
  const BUCKETS = ['prefs', 'cards0', 'cards1', 'cards2', 'cards3', 'marks', 'ideas', 'errors', 'links', 'progress', 'mine', 'portrait', 'exam'];
  const state = {}, dirty = new Set(), writing = new Set(), known = new Set();
  let uid = null, pulled = false, flushTimer = null;
  function lsGet(k) { try { const v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  A.ls = { get: lsGet, set: lsSet, del(k) { try { localStorage.removeItem(LS + k); } catch (e) { } } };
  A.store = {
    get(b) { return state[b] || (state[b] = lsGet(b) || {}); },
    save(b) { const s = A.store.get(b); s._t = Date.now(); lsSet(b, s); dirty.add(b); schedule(); A.emit('store', b); },
    synced() { return !!(A.cap.db && uid && pulled && known.size > 0); }
  };
  function docRef(b) { return A.cap.db.doc('data/users/' + uid + '/' + b); }
  function schedule() { clearTimeout(flushTimer); flushTimer = setTimeout(flush, 1800); }
  async function flush() {
    if (!A.cap.db || !uid || !pulled) return;
    for (const b of Array.from(dirty)) {
      if (writing.has(b) || !known.has(b)) continue;
      dirty.delete(b); writing.add(b);
      try {
        const body = JSON.parse(JSON.stringify(state[b] || {}));
        if (JSON.stringify(body).length > 240000) { console.warn('bucket too large to sync', b); continue; }
        await docRef(b).set(body);
      } catch (e) {
        if (e && e.code === 'unavailable') dirty.add(b); else console.warn('save', b, e && e.code);
      } finally { writing.delete(b); }
    }
    if (dirty.size) schedule();
  }
  async function pull() {
    if (pulled || !A.cap.db || !uid) return;
    for (const b of BUCKETS) {
      try {
        const snap = await docRef(b).get();
        const local = A.store.get(b);
        if (snap.exists) {
          const remote = snap.data() || {};
          known.add(b);
          if ((remote._t || 0) > (local._t || 0)) { state[b] = JSON.parse(JSON.stringify(remote)); lsSet(b, state[b]); A.emit('store', b); }
          else if ((local._t || 0) > (remote._t || 0)) dirty.add(b);
        } else if (!(snap.metadata && snap.metadata.fromCache)) { // an authoritative "nothing stored yet"
          known.add(b);
          if (local._t) dirty.add(b);
        }
      } catch (e) { /* keep the local copy; this bucket is not written until a read has answered */ }
    }
    pulled = true; schedule(); A.emit('synced');
    if (known.size < BUCKETS.length) setTimeout(() => { pulled = false; pull(); }, 30000);
  }

  /* ---------- capabilities ---------- */
  A.cap = { db: null, user: null, sample: null, tts: null, dictation: null, downloads: null };
  A.capState = 'none';
  const capP = {};
  function adopt(n, v) {
    A.cap[n] = v || null;
    if (n === 'dictation' && v) wireDictation(v);
    if (n === 'tts' && v && v.onState) { try { v.onState((e) => A.emit('tts', e)); } catch (e) { } }
  }
  (function initCaps() {
    if (!window.claude || typeof window.claude.use !== 'function') { A.capState = 'absent'; return; }
    A.capState = 'pending';
    Object.keys(A.cap).forEach((n) => {
      let p; try { p = window.claude.use(n); } catch (e) { return; }
      capP[n] = Promise.resolve(p).then(async (v) => {
        adopt(n, v);
        if (n === 'user' && v) { try { uid = await v.id(); } catch (e) { uid = null; } }
        if (A.cap.db && uid) pull();
        A.emit('cap', n);
      }).catch(() => { });
    });
  })();
  A.getUid = () => uid;
  /* Settles once this view has said whether it has the capability, or after `ms`: an absent one can take a minute to say so. */
  A.whenCap = (n, ms) => (capP[n] ? Promise.race([capP[n], new Promise((r) => setTimeout(r, ms || 2500))]) : Promise.resolve());
  /* For the build of the site that runs outside Claude and brings its own microphone and file saving. */
  A.setCap = function (n, v) { if (!(n in A.cap) || A.cap[n] || !v) return; adopt(n, v); A.emit('cap', n); };

  /* ---------- voice: listen (model audio) and say (dictation) ---------- */
  const voice = (A.voice = { cur: null });
  function prefs() { return A.store.get('prefs'); }
  const TTS_MSG = {
    no_gesture: 'Click once in the page first, then press play again.', busy: 'The microphone is in use — stop dictation first.',
    rate_limited: 'Audio is rate-limited for the moment. Try again shortly.', not_granted: 'Reading aloud is switched off for this page (Permissions menu).',
    unavailable: 'Audio is not available right now.', upstream_error: 'The audio service failed. Try again.'
  };
  voice.say = async function (text, opt) {
    opt = opt || {};
    const t = A.cap.tts, p = prefs();
    const lang = p.accent || 'fr-FR';
    const rate = opt.rate || p.rate || 1;
    // A short line that could pass for English is joined to its neighbour, and a lone word gets a French word in front:
    // the voice guesses a line's language from its words wherever it cannot be told.
    // (Only for Claude's voices: the browser's own voice is told its language outright.)
    const X = t && A.lex && A.lex.ready && A.lex.cue ? A.lex : null;
    if (Array.isArray(text)) {
      const lines = text.map((l) => (typeof l === 'string' ? { text: l } : Object.assign({}, l))).filter((l) => l.text);
      if (X) for (let i = 0; i < lines.length && lines.length > 1; i++) {
        if (X.soundsFrench(lines[i].text)) continue;
        if (i + 1 < lines.length) { lines[i + 1].text = lines[i].text + ' ' + lines[i + 1].text; lines.splice(i, 1); i--; } else { lines[i - 1].text += ' ' + lines[i].text; lines.splice(i, 1); }
      }
      if (X && lines.length === 1) lines[0].text = X.cue(lines[0].text, opt);
      text = lines.map((l) => Object.assign({ language: lang }, l));
    } else text = X && !opt.raw ? X.cue(text, opt) : String(text);
    if (t) {
      try {
        const what = Array.isArray(text) ? text : String(text).slice(0, 1990);
        const o = { language: lang, rate: rate };
        if (p.voice) o.voice = p.voice;
        await t.speak(what, o);
        return true;
      } catch (e) {
        if (e && e.code === 'stopped') return false;
        if (!opt.quiet) A.toast(TTS_MSG[e && e.code] || 'Audio failed.', 'err');
        return false;
      }
    }
    try {
      const ss = window.speechSynthesis;
      if (ss && window.SpeechSynthesisUtterance) {
        ss.cancel();
        const whole = Array.isArray(text) ? text.map((l) => l.text || l).join(' ') : String(text);
        const vs = voice.browserVoices(lang);
        const v = vs.find((x) => x.voiceURI === p.bvoice) || vs.find((x) => x.lang.replace('_', '-').toLowerCase() === lang.toLowerCase()) || vs[0];
        // Some browsers cut a long utterance short, so a long text is said sentence by sentence.
        const parts = whole.length > 180 ? (whole.match(/[^.!?…]+[.!?…]+["»”)]*\s*|[^.!?…]+$/g) || [whole]) : [whole];
        const run = ++sayRun;
        return await new Promise((done) => {
          let left = parts.length;
          const end = () => { if (--left <= 0) done(run === sayRun); };
          parts.forEach((part) => {
            const u = new SpeechSynthesisUtterance(part.trim());
            u.lang = v ? v.lang : lang; u.rate = Math.max(0.5, Math.min(1.4, rate * 0.95));
            if (v) u.voice = v;
            u.onend = end; u.onerror = end;
            ss.speak(u);
          });
          setTimeout(() => done(false), 1000 * (15 + whole.length / 6));
        });
      }
    } catch (e) { /* fall through */ }
    A.toast(A.standalone ? 'This browser has no speech voice. Chrome, Edge and Safari have French voices.' : 'Audio is not available in this view. Open the site in the Claude desktop app or in Chrome.', 'err');
    return false;
  };
  let sayRun = 0;
  /* The browser's own voices for a language, best first; they can arrive a moment after the page. */
  voice.browserVoices = function (lang) {
    try {
      const two = String(lang || prefs().accent || 'fr-FR').slice(0, 2).toLowerCase();
      return window.speechSynthesis.getVoices().filter((x) => x.lang && x.lang.toLowerCase().indexOf(two) === 0);
    } catch (e) { return []; }
  };
  try { if (window.speechSynthesis && window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', () => A.emit('cap', 'voices')); } catch (e) { }
  voice.stop = function () {
    try { if (A.cap.tts) A.cap.tts.stop().catch(() => { }); else if (window.speechSynthesis) { sayRun++; window.speechSynthesis.cancel(); } } catch (e) { }
  };
  voice.canListen = () => !!A.cap.dictation;
  function wireDictation(d) {
    try {
      d.onPartial((e) => { const c = voice.cur; if (c && c.h.onText) c.h.onText((c.text + ' ' + (e.text || '')).trim(), false); });
      d.onFinal((e) => { const c = voice.cur; if (!c) return; c.text = (c.text + (e.text || '')).replace(/^\s+/, ''); if (c.h.onText) c.h.onText(c.text, true); });
      d.onState((e) => {
        A.emit('dictation', e);
        const c = voice.cur;
        if (c && e.state === 'idle' && c.live) { c.live = false; voice.cur = null; if (c.h.onDone) c.h.onDone(c.text.trim(), e.reason); }
      });
    } catch (e) { console.warn('dictation wiring', e); }
  }
  const DICT_MSG = {
    not_granted: 'Dictation is switched off for this page. You can type your answer instead.', dismissed: 'Dictation was not allowed this time. Click the microphone to be asked again.',
    unavailable: 'Dictation is not available here (or not in French yet). Type your answer instead.', rate_limited: 'Dictation is busy. Try again in a moment.',
    upstream_error: 'The microphone or speech service failed. Try again.', no_gesture: 'Click the microphone button directly to start.'
  };
  /* Outside Claude the microphone belongs to the browser, and so does the remedy. */
  const OWN_DICT_MSG = {
    not_granted: 'The browser did not allow the microphone. Allow it for this page (the icon in the address bar), or type your answer.',
    unavailable: 'Speech recognition is not available in this browser. Type your answer instead.', upstream_error: 'The microphone or the browser’s speech service failed. Try again.'
  };
  /* Call straight from a click handler: nothing may be awaited before it. */
  voice.listen = function (handlers) {
    const d = A.cap.dictation;
    if (!d) return null;
    if (voice.cur && voice.cur.live) { voice.cur.stop(); return null; }
    const ses = { h: handlers || {}, text: '', live: true };
    voice.cur = ses;
    const lang = (prefs().accent || 'fr-FR');
    let p;
    try { p = d.start({ language: lang.slice(0, 2) }); } catch (e) { p = Promise.reject(e); }
    Promise.resolve(p).catch((e) => {
      if (!ses.live) return;
      ses.live = false; if (voice.cur === ses) voice.cur = null;
      if (e && e.code !== 'stopped') A.toast((A.standalone && OWN_DICT_MSG[e.code]) || DICT_MSG[e && e.code] || 'Dictation failed.', 'err');
      if (ses.h.onError) ses.h.onError(e);
    });
    ses.stop = function () { try { d.stop().catch(() => { }); } catch (e) { } };
    return ses;
  };

  /* ---------- tutor (in-page Claude) ---------- */
  const AI_MSG = {
    absent: 'The tutor is not available in this view.', not_granted: 'The tutor is switched off for this page.', sampling_disabled: 'The tutor is not available on this account.',
    rate_limited: 'The tutor is busy or your usage limit is reached. Try again later.', refused: 'The tutor declined that request.', invalid_json: 'The tutor’s answer came back garbled. Try again.',
    upstream_error: 'Connection problem. Try again.', empty_completion: 'The tutor returned nothing. Try again.', session_expired: 'Please sign in to Claude again.', cancelled: '',
    off: 'The tutor is switched off. You can switch it back on in Réglages.',
    blocked: 'The browser could not reach the AI service. Check your connection; some services also refuse calls that come from a web page. The copy-and-paste link in Réglages always works.',
    bad_key: 'The AI service refused the key. Check it in Réglages.', forbidden: 'The AI service refused this request for your key.', no_credit: 'The AI account has no credit left.',
    no_model: 'The AI service does not know this model. Choose another one in Réglages.', bad_request: 'The AI service rejected the request.', no_key: 'No key is connected yet. Open Réglages to connect one.'
  };
  /* The tutor is Claude inside this page when the view offers it; otherwise the link the visitor chose (js/relay.js). */
  A.ai = {
    label: '',
    ok() { return !!A.cap.sample || !!(A.link && A.link.usable()); },
    msg(e) {
      let c = e && e.code;
      if (c === 'absent' && A.link && !A.link.usable()) c = 'off';
      const m = AI_MSG[c] != null ? AI_MSG[c] : 'The tutor could not answer (' + (c || 'error') + ').';
      return m && e && e.detail ? m + ' (' + String(e.detail).slice(0, 200) + ')' : m;
    },
    async sampler() {
      if (!A.cap.sample) await A.whenCap('sample');
      return (!A.ai.noClaude && A.cap.sample) || (A.link ? A.link.sampler() : null);
    },
    async call(json, input, o) {
      let s = await A.ai.sampler();
      if (!s) throw { code: 'absent' };
      try { return await (json ? s.json(input, o) : s(input, o)); }
      catch (e) {
        // An account that may not use Claude inside pages still has the visitor's own link.
        if (!(e && e.code === 'sampling_disabled' && s === A.cap.sample && A.link)) throw e;
        A.ai.noClaude = true;
        const other = A.link.sampler();
        if (!other) throw e;
        A.emit('cap', 'link');
        return json ? other.json(input, o) : other(input, o);
      }
    },
    async json(prompt, opt) {
      opt = opt || {};
      return A.ai.call(true, prompt, { modelTier: opt.tier || 'quick', cache: opt.cache === undefined ? { gcTime: 3600000 } : opt.cache, signal: opt.signal });
    },
    async text(input, opt) {
      opt = opt || {};
      const r = await A.ai.call(false, input, { modelTier: opt.tier || 'quick', cache: opt.cache === undefined ? false : opt.cache, signal: opt.signal, onText: opt.onText });
      return r.text;
    },
    /* Run a tutor call with a visible waiting state inside `box`; resolves null on failure. */
    async run(box, label, fn) {
      const wait = A.h('p', { class: 'wait' }, A.h('span', { class: 'dots' }), label || 'The tutor is thinking…');
      if (box) { box.appendChild(wait); }
      A.ai.label = label || '';
      try { const v = await fn(); wait.remove(); return v; }
      catch (e) { wait.remove(); const m = A.ai.msg(e); if (m && box) box.appendChild(A.h('p', { class: 'warn' }, m)); else if (m) A.toast(m, 'err'); return null; }
      finally { A.ai.label = ''; }
    }
  };

  /* ---------- small utilities ---------- */
  A.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  A.dayIndex = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  A.pick = (arr, n) => arr[((n % arr.length) + arr.length) % arr.length];
  A.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  A.fmtTime = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  A.safeUrl = (u) => (typeof u === 'string' && /^https:\/\//.test(u) ? u : null);
  A.ext = (label, url, cls) => { const u = A.safeUrl(url); return u ? A.h('a', { href: u, target: '_blank', rel: 'noopener noreferrer', class: cls || 'ext' }, label) : A.h('span', null, label); };
})();
