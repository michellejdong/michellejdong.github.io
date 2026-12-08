/* À voix haute — standalone build only: what the site brings itself when it runs outside Claude.
   - a direct line from the visitor's browser to an AI service, with the visitor's own key or their own OpenRouter sign-in;
   - dictation by the browser's speech recognition;
   - saving a file.
   A key is read from the visitor's own field, kept in this browser only, and sent to the chosen service only. */
(function () {
  'use strict';
  const A = window.AVH, h = A.h;
  A.standalone = true;

  /* ---------- where a key lives ---------- */
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  /* A page opened from the disk shares its storage with every other local file, so nothing is kept there past the tab. */
  const canKeep = location.protocol === 'https:' || (location.protocol === 'http:' && local);
  const K = 'avh1:link-key:';
  const mem = {};
  function getKey(id) {
    if (mem[id]) return mem[id];
    try { return (mem[id] = sessionStorage.getItem(K + id) || (canKeep ? localStorage.getItem(K + id) : '') || ''); } catch (e) { return ''; }
  }
  function setKey(id, key, keep) {
    mem[id] = key;
    try { sessionStorage.setItem(K + id, key); } catch (e) { /* kept in memory only */ }
    try { if (keep && canKeep) localStorage.setItem(K + id, key); else localStorage.removeItem(K + id); } catch (e) { /* same */ }
  }
  function dropKey(id) { delete mem[id]; try { sessionStorage.removeItem(K + id); } catch (e) { } try { localStorage.removeItem(K + id); } catch (e) { } }

  /* ---------- the services ---------- */
  const TRY_OTHER = ' Si cela persiste, passez par OpenRouter ou par le copier-coller.';
  const PROV = {
    anthropic: { name: 'Claude (Anthropic)', kind: 'anthropic', base: 'https://api.anthropic.com/v1', site: 'https://platform.claude.com/', siteName: 'platform.claude.com',
      note: 'Les modèles Claude, par l’API d’Anthropic.' },
    openai: { name: 'ChatGPT : les modèles GPT (OpenAI)', kind: 'openai', base: 'https://api.openai.com/v1', site: 'https://platform.openai.com/', siteName: 'platform.openai.com',
      note: 'Les modèles GPT, ceux de ChatGPT, par l’API d’OpenAI.' },
    google: { name: 'Gemini (Google)', kind: 'google', base: 'https://generativelanguage.googleapis.com/v1beta', site: 'https://aistudio.google.com/', siteName: 'aistudio.google.com',
      note: 'Les modèles Gemini, par l’API de Google.' },
    xai: { name: 'Grok (xAI)', kind: 'openai', base: 'https://api.x.ai/v1', site: 'https://console.x.ai/', siteName: 'console.x.ai',
      note: 'Les modèles Grok, par l’API de xAI.' },
    openrouter: { name: 'OpenRouter : Claude, GPT, Gemini, Grok, Mistral…', kind: 'openai', base: 'https://openrouter.ai/api/v1', site: 'https://openrouter.ai/', siteName: 'openrouter.ai', pkce: true,
      note: 'Un seul compte pour de nombreux modèles. Vos demandes passent par OpenRouter, qui les transmet au modèle choisi.' },
    mistral: { name: 'Mistral', kind: 'openai', base: 'https://api.mistral.ai/v1', site: 'https://console.mistral.ai/', siteName: 'console.mistral.ai', unsure: true,
      note: 'Les modèles Mistral, par l’API de Mistral. Les appels depuis une page web n’ont pas pu être vérifiés pour ce service.' },
    local: { name: 'Un modèle sur mon ordinateur (Ollama, LM Studio)', kind: 'openai', base: 'http://localhost:11434/v1', noKey: true,
      note: 'Un modèle qui tourne sur votre machine : rien ne la quitte. Le serveur local doit accepter les demandes de cette page (pour Ollama, la variable OLLAMA_ORIGINS).' }
  };
  const LOCAL_OK = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{2,5})?(\/[\w\-./]*)?$/;
  const lists = {};                       // models read from each service, this session
  const ui = { note: null, edit: false }; // what the settings section is showing

  /* ---------- requests ---------- */
  function fault(status, body) {
    const er = body && body.error;
    let detail = (er && (typeof er === 'string' ? er : er.message)) || (body && typeof body.message === 'string' ? body.message : '') || '';
    detail = String(detail).replace(/\s+/g, ' ').slice(0, 240);
    let code = status === 401 ? 'bad_key' : status === 403 ? 'forbidden' : status === 402 ? 'no_credit' : status === 404 ? 'no_model' : status === 429 ? 'rate_limited'
      : status === 400 || status === 422 ? 'bad_request' : status >= 500 ? 'upstream_error' : 'http_' + status;
    if (code === 'bad_request' && /api.?key/i.test(detail) && /valid|invalid|missing|expired/i.test(detail)) code = 'bad_key';
    return { code: code, detail: detail, status: status };
  }
  async function http(url, init, signal) {
    let r;
    try { r = await fetch(url, Object.assign({ signal: signal || undefined, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' }, init)); }
    catch (e) { throw { code: e && e.name === 'AbortError' ? 'cancelled' : 'blocked' }; }
    let body = null;
    try { const t = await r.text(); body = t ? JSON.parse(t) : null; } catch (e) { body = null; }
    if (!r.ok) throw fault(r.status, body);
    if (body && body.error && !body.choices && !body.content && !body.candidates && !body.data && !body.models && !body.key) throw fault(Number(body.error.code) || 500, body);
    return body || {};
  }
  /* Anthropic documents two ways to present a key: the long-standing x-api-key header, and Authorization with the current
     API version. The first is the one known to work from a browser; if it is refused, the second is tried, and the one
     that answers is kept. A key that belongs to a whole organization also names its workspace. */
  let anthStyle = 0;
  function anthHeaders(key, style) {
    const hd = style === 0 ? { 'x-api-key': key, 'anthropic-version': '2023-06-01' } : { authorization: 'Bearer ' + key, 'anthropic-version': '2026-10-21' };
    hd['content-type'] = 'application/json'; hd['anthropic-dangerous-direct-browser-access'] = 'true';
    const ws = (A.store.get('prefs').aiWorkspace || '').trim();
    if (WS_OK.test(ws)) hd['anthropic-workspace-id'] = ws;
    return hd;
  }
  const WS_OK = /^wrkspc_[A-Za-z0-9]{6,64}$/;
  async function anth(url, init, key, signal) {
    try { return await http(url, Object.assign({}, init, { headers: anthHeaders(key, anthStyle) }), signal); }
    catch (e) {
      if (e.code !== 'blocked' && e.code !== 'bad_key' && e.code !== 'bad_request') throw e;
      let d;
      try { d = await http(url, Object.assign({}, init, { headers: anthHeaders(key, 1 - anthStyle) }), signal); } catch (e2) { throw e; }
      anthStyle = 1 - anthStyle;
      return d;
    }
  }
  const headersFor = (P, key) => (P.kind === 'anthropic' ? anthHeaders(key, anthStyle)
    : P.kind === 'google' ? { 'x-goog-api-key': key, 'content-type': 'application/json' }
      : Object.assign({ 'content-type': 'application/json' }, key ? { authorization: 'Bearer ' + key } : {}));

  async function listModels(id, key, base, signal) {
    const P = PROV[id], hd = headersFor(P, key);
    if (P.kind === 'anthropic') {
      const d = await anth(base + '/models?limit=100', {}, key, signal);
      return (d.data || []).filter((m) => m && m.id && m.lifecycle !== 'retired').map((m) => ({ id: m.id, name: m.display_name || '', line: m.line || '', life: m.lifecycle || '' }));
    }
    if (P.kind === 'google') {
      const d = await http(base + '/models?pageSize=200', { headers: hd }, signal);
      return (d.models || []).filter((m) => m && m.name && (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0).map((m) => ({ id: String(m.name).replace(/^models\//, ''), name: m.displayName || '' }));
    }
    const d = await http(base + '/models', { headers: hd }, signal);
    const arr = Array.isArray(d) ? d : d.data || d.models || [];
    return arr.filter((m) => m && (m.id || m.name)).map((m) => ({ id: m.id || m.name, name: m.name && m.name !== m.id ? m.name : '', created: m.created || 0 })).sort((a, b) => b.created - a.created);
  }
  /* A sensible first choice; the visitor can always pick another. */
  function pick(id, list) {
    const ids = list.map((m) => m.id);
    const first = (re) => ids.find((x) => re.test(x));
    const ver = (x) => { const m = /(\d+(?:\.\d+)?)/.exec(x.replace(/^[^/]*\//, '')); return m ? parseFloat(m[1]) : 0; };
    const best = (re) => ids.filter((x) => re.test(x)).sort((a, b) => ver(b) - ver(a))[0];
    if (id === 'anthropic') { const s = list.find((m) => m.line === 'sonnet' && (!m.life || m.life === 'active')); return (s && s.id) || first(/sonnet/) || ids[0]; }
    if (id === 'google') return best(/^gemini-[\d.]+-flash$/) || first(/^gemini.*flash(?!.*(lite|image|tts|live|audio))/) || first(/^gemini/) || ids[0];
    if (id === 'openrouter') return best(/^anthropic\/claude-sonnet-[\d.]+$/) || first(/^anthropic\/claude.*sonnet/) || first(/^openrouter\/auto$/) || ids[0];
    if (id === 'openai') return best(/^gpt-[\d.]+$/) || first(/^gpt-(?!.*(audio|realtime|image|tts|transcribe|search|instruct|codex))/) || ids[0];
    if (id === 'xai') return best(/^grok-[\d.]+$/) || first(/^grok-(?!.*(image|imagine|vision|code))/) || ids[0];
    if (id === 'mistral') return first(/^mistral-medium-latest$/) || first(/^mistral-large-latest$/) || first(/latest$/) || ids[0];
    return ids[0];
  }

  function cfg() {
    const p = A.store.get('prefs'), id = PROV[p.aiProv] ? p.aiProv : null;
    if (!id) return null;
    const P = PROV[id];
    return { id: id, P: P, key: getKey(id), model: ((p.aiModels || {})[id] || '').trim(), base: id === 'local' && LOCAL_OK.test(p.aiLocal || '') ? p.aiLocal.replace(/\/+$/, '') : P.base };
  }
  const ready = () => { const c = cfg(); return !!(c && c.model && (c.key || c.P.noKey)); };

  async function complete(c, prompt, signal) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 240000);
    if (signal) { if (signal.aborted) ctl.abort(); else signal.addEventListener('abort', () => ctl.abort(), { once: true }); }
    const hd = headersFor(c.P, c.key);
    try {
      if (c.P.kind === 'anthropic') {
        const send = (max) => anth(c.base + '/messages', { method: 'POST', body: JSON.stringify({ model: c.model, max_tokens: max, messages: [{ role: 'user', content: prompt }] }) }, c.key, ctl.signal);
        let d;
        try { d = await send(16000); } catch (e) { if (e.code === 'bad_request' && /max_tokens/i.test(e.detail || '')) d = await send(4096); else throw e; }
        if (d.stop_reason === 'refusal') throw { code: 'refused' };
        return { text: (d.content || []).filter((b) => b && b.type === 'text').map((b) => b.text).join(''), truncated: d.stop_reason === 'max_tokens' };
      }
      if (c.P.kind === 'google') {
        const d = await http(c.base + '/models/' + encodeURIComponent(c.model) + ':generateContent', { method: 'POST', headers: hd, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }) }, ctl.signal);
        if (d.promptFeedback && d.promptFeedback.blockReason) throw { code: 'refused' };
        const cand = (d.candidates || [])[0] || {};
        const text = ((cand.content && cand.content.parts) || []).filter((x) => x && typeof x.text === 'string' && !x.thought).map((x) => x.text).join('');
        if (!text && /SAFETY|RECITATION|BLOCKLIST|PROHIBITED/.test(cand.finishReason || '')) throw { code: 'refused' };
        return { text: text, truncated: cand.finishReason === 'MAX_TOKENS' };
      }
      const d = await http(c.base + '/chat/completions', { method: 'POST', headers: hd, body: JSON.stringify({ model: c.model, messages: [{ role: 'user', content: prompt }] }) }, ctl.signal);
      const ch = (d.choices || [])[0] || {}, msg = ch.message || {};
      let content = msg.content;
      if (Array.isArray(content)) content = content.map((x) => (typeof x === 'string' ? x : (x && x.text) || '')).join('');
      if (!content && (ch.finish_reason === 'content_filter' || msg.refusal)) throw { code: 'refused' };
      return { text: String(content || '').replace(/<think>[\s\S]*?<\/think>\s*/g, ''), truncated: ch.finish_reason === 'length' };
    } finally { clearTimeout(timer); }
  }

  /* ---------- the tutor's line ---------- */
  const cache = new Map();
  async function sample(input, opts) {
    opts = opts || {};
    const c = cfg();
    if (!c || !c.model || !(c.key || c.P.noKey)) throw { code: 'no_key' };
    const prompt = A.flatPrompt(input);
    const ck = opts.cache ? c.id + '|' + c.model + '|' + prompt : null;
    if (ck && cache.has(ck)) return { text: cache.get(ck), truncated: false };
    const r = await complete(c, prompt, opts.signal);
    if (!r.text.trim()) throw { code: 'empty_completion' };
    if (ck) { cache.set(ck, r.text); if (cache.size > 60) cache.delete(cache.keys().next().value); }
    if (opts.onText) { try { opts.onText({ text: r.text, delta: r.text }); } catch (e) { /* the page's own handler */ } }
    return r;
  }
  sample.json = async function (input, opts) {
    const prompt = A.flatPrompt(input);
    let v = A.parseLoose((await sample(prompt, opts)).text);
    if (v === undefined) v = A.parseLoose((await sample(prompt + '\n\nReturn ONLY valid JSON: no commentary before or after.', Object.assign({}, opts, { cache: false }))).text);
    if (v === undefined) throw { code: 'invalid_json' };
    return v;
  };

  /* ---------- OpenRouter sign-in (PKCE): the visitor signs in on openrouter.ai and comes back with a key of their own ---------- */
  const PK = 'avh1:pkce';
  const pkceOK = !!(window.crypto && crypto.subtle && crypto.getRandomValues) && (location.protocol === 'https:' || local);
  const b64u = (buf) => btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  async function startPkce() {
    const verifier = b64u(crypto.getRandomValues(new Uint8Array(32)));
    const challenge = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    const state = b64u(crypto.getRandomValues(new Uint8Array(12)));
    sessionStorage.setItem(PK, JSON.stringify({ verifier: verifier, state: state, t: Date.now(), keep: !!A.store.get('prefs').aiKeep }));
    location.assign('https://openrouter.ai/auth?callback_url=' + encodeURIComponent(location.origin + location.pathname) + '&code_challenge=' + challenge + '&code_challenge_method=S256&state=' + state);
  }
  async function finishPkce() {
    let code = null, st = null, saved = null;
    try { const q = new URLSearchParams(location.search); code = q.get('code'); st = q.get('state'); saved = JSON.parse(sessionStorage.getItem(PK) || 'null'); } catch (e) { return; }
    if (!code || !saved) return;
    try { sessionStorage.removeItem(PK); } catch (e) { }
    // The one-time code leaves the address bar before anything else happens.
    try { history.replaceState(null, '', location.pathname + '#reglages'); } catch (e) { }
    const p = A.store.get('prefs');
    p.aiProv = 'openrouter'; p.tutor = 'api'; A.store.save('prefs');
    if ((st && st !== saved.state) || Date.now() - saved.t > 15 * 60000) { ui.note = ['no', 'La connexion à OpenRouter n’a pas abouti. Recommencez.']; A.emit('link'); return; }
    ui.note = ['', 'Connexion à OpenRouter en cours…']; A.emit('link');
    try {
      const d = await http('https://openrouter.ai/api/v1/auth/keys', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: code, code_verifier: saved.verifier, code_challenge_method: 'S256' }) });
      if (!d.key) throw { code: 'bad_request' };
      setKey('openrouter', String(d.key), saved.keep);
      try { lists.openrouter = await listModels('openrouter', getKey('openrouter'), PROV.openrouter.base); } catch (e) { /* the model can be typed */ }
      p.aiModels = p.aiModels || {};
      if (!p.aiModels.openrouter && lists.openrouter) p.aiModels.openrouter = pick('openrouter', lists.openrouter) || '';
      A.store.save('prefs');
      ui.note = ['ok', 'OpenRouter est relié. Choisissez un modèle, puis essayez-le.'];
    } catch (e) { ui.note = ['no', 'La connexion à OpenRouter n’a pas abouti. ' + why(e)]; }
    A.emit('link'); A.emit('cap', 'link');
  }

  /* ---------- the settings section ---------- */
  const ERR = {
    blocked: 'Le navigateur n’a pas pu joindre ce service.', bad_key: 'Le service a refusé la clé.', forbidden: 'Le service a refusé cette demande pour votre clé.', no_credit: 'Ce compte n’a plus de crédit.',
    no_model: 'Le service ne connaît pas ce modèle.', rate_limited: 'Le service est saturé, ou votre limite est atteinte. Réessayez plus tard.', bad_request: 'Le service a rejeté la demande.',
    upstream_error: 'Le service est en panne pour le moment. Réessayez.', cancelled: 'Demande interrompue.', empty_completion: 'Le modèle n’a rien répondu.', refused: 'Le modèle a refusé de répondre.', no_key: 'Rien n’est encore relié.'
  };
  const BLOCKED = ' Vérifiez votre connexion ; il arrive aussi qu’un service refuse les appels venant d’une page web.' + TRY_OTHER;
  function why(e) { return (ERR[e && e.code] || 'La demande a échoué (' + ((e && e.code) || 'erreur') + ').') + (e && e.detail ? ' « ' + String(e.detail).slice(0, 160) + ' »' : ''); }
  function panel(changed) {
    const p = A.store.get('prefs');
    p.aiModels = p.aiModels || {};
    const box = h('div', { class: 'stack lk' });
    let busy = false;
    const cur = () => (PROV[p.aiProv] ? p.aiProv : 'anthropic');
    const baseOf = (id) => (id === 'local' && LOCAL_OK.test(p.aiLocal || '') ? p.aiLocal.replace(/\/+$/, '') : PROV[id].base);
    const keep = () => !!p.aiKeep && canKeep;
    function say(kind, text) { ui.note = text ? [kind, text] : null; draw(); const s = box.querySelector('.lk-status'); if (s) s.focus(); }
    async function connect(value) {
      const id = cur(), P = PROV[id], key = String(value || '').trim();
      if (!key && !P.noKey) { say('no', 'Collez d’abord une clé.'); return; }
      busy = true; say('', 'Lecture de la liste des modèles…');
      try {
        const list = await listModels(id, key, baseOf(id));
        lists[id] = list;
        if (key) setKey(id, key, keep());
        if (!p.aiModels[id] || !list.some((m) => m.id === p.aiModels[id])) p.aiModels[id] = pick(id, list) || '';
        p.aiProv = id; p.tutor = 'api'; A.store.save('prefs'); ui.edit = false; busy = false;
        say('ok', list.length ? 'Relié : ' + list.length + ' modèles trouvés. Choisissez-en un, puis essayez-le.' : 'Relié. Saisissez un nom de modèle, puis essayez-le.');
      } catch (e) {
        busy = false;
        if (e.code === 'bad_key' || e.code === 'forbidden') { say('no', why(e)); changed(); return; }
        // The list could not be read, but the key may still work: keep it and let the trial decide.
        if (key) setKey(id, key, keep());
        p.aiProv = id; A.store.save('prefs'); ui.edit = false;
        say('no', why(e) + (e.code === 'blocked' ? BLOCKED : '') + ' Vous pouvez aussi saisir un nom de modèle et l’essayer.');
      }
      changed();
    }
    async function trial() {
      const c = cfg();
      if (!c || !c.model) { say('no', 'Choisissez d’abord un modèle.'); return; }
      if (!c.key && !c.P.noKey) { say('no', 'Reliez d’abord une clé.'); return; }
      busy = true; say('', 'Essai en cours…');
      try {
        const r = await complete(c, 'Réponds par un seul mot, sans ponctuation : bonjour', null);
        busy = false; p.tutor = 'api'; A.store.save('prefs');
        say('ok', 'Tout fonctionne. Le modèle a répondu : « ' + r.text.trim().slice(0, 60) + ' »');
      } catch (e) { busy = false; say('no', why(e) + (e.code === 'blocked' ? BLOCKED : '')); }
      changed();
    }
    function draw() {
      A.clear(box);
      const id = cur(), P = PROV[id], key = getKey(id), list = lists[id] || [];
      const sel = h('select', { id: 'lk-prov', onchange: () => { p.aiProv = sel.value; A.store.save('prefs'); ui.note = null; ui.edit = false; draw(); changed(); const again = A.$('#lk-prov'); if (again) again.focus(); } },
        Object.keys(PROV).map((k) => h('option', { value: k, selected: k === id }, PROV[k].name)));
      A.add(box, h('div', { class: 'field' }, h('label', { for: 'lk-prov' }, 'Service'), sel,
        h('p', { class: 'hint' }, P.note, P.site ? [' Les clés se créent sur ', A.ext(P.siteName, P.site), '. L’usage est facturé à ce compte, à part d’un abonnement à une application.'] : null)));
      if (id === 'local') {
        const addr = h('input', { type: 'url', id: 'lk-local', value: p.aiLocal || P.base, spellcheck: 'false', autocomplete: 'off' });
        const saveAddr = () => { const v = addr.value.trim(); if (LOCAL_OK.test(v)) { p.aiLocal = v; A.store.save('prefs'); } else say('no', 'L’adresse doit commencer par http://localhost ou http://127.0.0.1.'); };
        addr.addEventListener('change', saveAddr);
        A.add(box, h('div', { class: 'field' }, h('label', { for: 'lk-local' }, 'Adresse du serveur local'), addr,
          h('p', { class: 'hint' }, 'Ollama : http://localhost:11434/v1 · LM Studio : http://localhost:1234/v1')),
        h('div', { class: 'row' }, A.btn('Lire les modèles', 'redo', () => { if (LOCAL_OK.test(addr.value.trim())) { p.aiLocal = addr.value.trim(); A.store.save('prefs'); connect(''); } else saveAddr(); }, 'pri')));
      } else if (key && !ui.edit) {
        A.add(box, h('div', { class: 'row' }, h('span', { class: 'chip still' }, 'Clé reliée : …' + key.slice(-4)),
          A.btn('Changer de clé', 'pen', () => { ui.edit = true; draw(); const k = A.$('#lk-key'); if (k) k.focus(); }, 'sm ghost'),
          A.btn('Oublier la clé', 'x', () => { dropKey(id); ui.note = ['', 'Clé oubliée sur cet appareil.']; draw(); changed(); }, 'sm ghost')));
      } else {
        const inp = h('input', { type: 'password', id: 'lk-key', autocomplete: 'off', spellcheck: 'false', placeholder: 'Collez votre clé', 'aria-describedby': 'lk-safe' });
        const go = () => connect(inp.value);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
        if (P.pkce && pkceOK) A.add(box, h('div', { class: 'row' }, A.btn('Se connecter à OpenRouter', 'link', () => { startPkce().catch(() => say('no', 'La connexion n’a pas pu démarrer.')); }, 'pri'), h('span', { class: 'small muted' }, 'ou collez une clé :')));
        A.add(box, h('div', { class: 'field' }, h('label', { for: 'lk-key' }, 'Clé d’API'), h('div', { class: 'row' }, h('div', { style: { flex: '1 1 240px' } }, inp), A.btn('Relier', 'check', go, P.pkce && pkceOK ? '' : 'pri'), ui.edit ? A.btn('Annuler', 'x', () => { ui.edit = false; draw(); }, 'ghost') : null)));
      }
      if (!P.noKey) {
        if (canKeep) {
          const box2 = h('input', { type: 'checkbox', id: 'lk-keep', checked: !!p.aiKeep });
          box2.addEventListener('change', () => { p.aiKeep = box2.checked; A.store.save('prefs'); const k = getKey(id); if (k) setKey(id, k, box2.checked); });
          A.add(box, h('label', { class: 'lk-check', for: 'lk-keep' }, box2, h('span', null, 'Garder la clé sur cet appareil. Sinon, elle est oubliée à la fermeture de l’onglet.')));
        } else A.add(box, h('p', { class: 'small muted' }, 'Page ouverte depuis un fichier : la clé est oubliée à la fermeture de l’onglet.'));
      }
      if (key || P.noKey) {
        const dl = h('datalist', { id: 'lk-models' }, list.slice(0, 400).map((m) => h('option', { value: m.id }, m.name || '')));
        const model = h('input', { type: 'text', id: 'lk-model', list: 'lk-models', value: p.aiModels[id] || '', spellcheck: 'false', autocomplete: 'off', placeholder: list.length ? 'Choisissez dans la liste' : 'Nom exact du modèle' });
        const saveModel = () => { p.aiModels[id] = model.value.trim(); A.store.save('prefs'); changed(); };
        model.addEventListener('change', saveModel);
        A.add(box, h('div', { class: 'field' }, h('label', { for: 'lk-model' }, 'Modèle'), h('div', { class: 'row' }, h('div', { style: { flex: '1 1 240px' } }, model, dl),
          A.btn('Essayer', 'play', () => { p.aiModels[id] = model.value.trim(); A.store.save('prefs'); trial(); }, 'pri'),
          !list.length && !P.noKey ? A.btn('Lire les modèles', 'redo', () => connect(key), 'ghost') : null),
        list.length ? h('p', { class: 'hint' }, 'Un modèle plus petit répond plus vite et coûte moins ; un plus grand corrige plus finement.') : null));
      }
      if (id === 'anthropic') {
        const ws = h('input', { type: 'text', id: 'lk-ws', value: p.aiWorkspace || '', spellcheck: 'false', autocomplete: 'off', placeholder: 'wrkspc_…' });
        ws.addEventListener('change', () => { const v = ws.value.trim(); if (!v || WS_OK.test(v)) { p.aiWorkspace = v; A.store.save('prefs'); } else say('no', 'Un identifiant d’espace de travail commence par wrkspc_.'); });
        A.add(box, h('details', { class: 'rl-peek', open: !!p.aiWorkspace }, h('summary', null, 'Clé d’organisation ?'),
          h('div', { class: 'field', style: { marginTop: '8px' } }, h('label', { for: 'lk-ws' }, 'Espace de travail'), ws,
            h('p', { class: 'hint' }, 'À remplir seulement si votre clé vaut pour toute une organisation : la console Claude donne l’identifiant de l’espace de travail à utiliser. Une clé créée dans un espace de travail n’en a pas besoin.'))));
      }
      const n = ui.note;
      if (!ready()) A.add(box, h('p', { class: 'small muted' }, 'Tant que rien n’est relié, le tuteur passe par le copier-coller.'));
      A.add(box, h('p', { class: 'small lk-status' + (n && n[0] ? ' ' + n[0] : ''), role: 'status', tabindex: '-1' }, busy ? h('span', { class: 'dots' }) : null, n ? n[1] : ''));
      A.add(box, h('p', { class: 'auto', id: 'lk-safe', lang: 'en' }, P.noKey ? 'Requests go from this browser to the server on your own computer, and nowhere else.'
        : 'Your key stays in this browser and is sent only to the service you choose; this site has no server of its own. Anyone who can use this browser profile can read a kept key: do not keep one on a shared computer, and set a spending limit in the service’s console.'));
    }
    draw();
    return box;
  }

  A.link.register({
    ready: ready, sampler: sample, panel: panel,
    describe() { const c = cfg(); return c ? c.P.name.replace(/ :.*$/, '') + (c.model ? ' · ' + c.model : '') : ''; }
  });

  /* ---------- dictation by the browser ---------- */
  function browserDictation() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    let onPartial = () => { }, onFinal = () => { }, onState = () => { };
    let rec = null, want = false, startedAt = 0, quick = 0, reason = 'stopped';
    const state = (s, r) => { try { onState({ state: s, reason: r }); } catch (e) { /* the page's own handler */ } };
    function begin(lang, first) {
      return new Promise((resolve, reject) => {
        let settled = !first, failed = false;
        const r = (rec = new SR());
        r.lang = lang; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
        r.onstart = () => { startedAt = Date.now(); if (!settled) { settled = true; state('listening'); resolve(); } };
        r.onresult = (e) => {
          let interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const res = e.results[i], t = res[0] ? res[0].transcript : '';
            if (res.isFinal) { if (t.trim()) onFinal({ text: ' ' + t.trim() }); } else interim += t;
          }
          onPartial({ text: interim.trim() });
        };
        r.onerror = (e) => {
          if (e.error === 'no-speech' || e.error === 'aborted') return; // "end" follows, and listening resumes if still wanted
          want = false;
          reason = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'not_granted' : e.error === 'language-not-supported' ? 'unavailable' : 'upstream_error';
          if (!settled) { settled = true; failed = true; reject({ code: reason }); }
        };
        r.onend = () => {
          if (rec !== r) return;
          if (failed) { rec = null; return; } // the refusal has already been reported through start()
          if (want) { // the browser stops by itself after a silence: carry on until the visitor stops
            quick = Date.now() - startedAt < 1200 ? quick + 1 : 0;
            if (quick < 4) { begin(lang, false).catch(() => { }); return; }
            want = false; reason = 'upstream_error';
          }
          rec = null;
          if (!settled) { settled = true; reject({ code: reason === 'stopped' ? 'unavailable' : reason }); return; }
          state('idle', reason);
        };
        try { r.start(); } catch (e) { rec = null; want = false; if (!settled) { settled = true; reject({ code: 'unavailable' }); } else state('idle', 'upstream_error'); }
      });
    }
    return {
      onPartial(f) { onPartial = f; }, onFinal(f) { onFinal = f; }, onState(f) { onState = f; },
      start() { if (want) return Promise.resolve(); want = true; quick = 0; reason = 'stopped'; return begin(A.store.get('prefs').accent || 'fr-FR', true); },
      stop() { want = false; reason = 'stopped'; try { if (rec) rec.stop(); } catch (e) { } return Promise.resolve(); }
    };
  }
  A.setCap('dictation', browserDictation());

  /* ---------- saving a file ---------- */
  A.setCap('downloads', {
    async save(o) {
      const name = String((o && o.filename) || 'a-voix-haute.txt');
      const type = /\.html?$/.test(name) ? 'text/html' : /\.json$/.test(name) ? 'application/json' : 'text/plain';
      const url = URL.createObjectURL(new Blob([o && o.data != null ? o.data : ''], { type: type + ';charset=utf-8' }));
      const a = h('a', { href: url, download: name, style: { display: 'none' } });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
  });

  finishPkce();
})();
