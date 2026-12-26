/* The focus room: lofi beats and ambient sounds synthesized live with the Web Audio API (no recordings, nothing
   downloaded), a focus timer with short and long breaks, a distraction-free reading mode, and comfort settings for
   long sessions (text size, line spacing, width, warm light, calm motion). Settings are kept in S.focus. */
(() => {
  'use strict';
  const A = window.App, h = A.h, s = A.s;
  /* fills in missing settings in place: the objects stay the same, so a reference taken earlier stays live */
  const fillIn = (o, d) => { Object.keys(d).forEach((k) => { if (!(k in o)) o[k] = d[k]; }); return o; };
  const F = () => { const S = A.S(); if (!S.focus) S.focus = {}; const f = S.focus;
    f.mix = fillIn(f.mix || {}, { master: 0.7, music: 0.7, rain: 0, cafe: 0, fire: 0, waves: 0, brown: 0, tempo: 'medium' });
    f.timer = fillIn(f.timer || {}, { phase: 'focus', running: false, endsAt: 0, left: 0, count: 0, preset: 'classic', custom: [25, 5, 15], autoBreak: true });
    f.comfort = fillIn(f.comfort || {}, { size: 1, lh: 1.6, width: 'normal', warm: false, calm: false }); return f; };
  const save = () => A.save();
  const root = document.documentElement;

  /* ============ sound ============ */
  let ctx = null, E = null;
  const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const noiseBuf = (c, sec, brown) => { const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
    if (brown) { const fade = Math.floor(c.sampleRate * 0.05); for (let i = 0; i < fade; i++) { const k = i / fade; d[i] *= k; d[n - 1 - i] *= k; } } return b; };
  const crackleBuf = (c) => { const n = Math.floor(c.sampleRate * 3.7), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.006;
    for (let k = 0; k < 70; k++) { const p = Math.floor(Math.random() * (n - 40)), a = Math.pow(Math.random(), 3) * 0.9 * (Math.random() < 0.5 ? -1 : 1); for (let j = 0; j < 30; j++) d[p + j] += a * Math.exp(-j / 4); } return b; };
  const impulse = (c, sec, decay) => { const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); } return b; };
  const curve = (k) => { const n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(k * x) / Math.tanh(k); } return c; };

  /* chords: rootless jazz voicings, one per bar */
  const Q = { M9: [4, 7, 11, 14], m9: [3, 7, 10, 14], m11: [3, 7, 10, 14, 17], '13': [4, 10, 14, 21], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10] };
  const PROGS = [[[2, 'm9'], [7, '13'], [0, 'M9'], [9, 'm9']], [[5, 'M9'], [4, 'm9'], [2, 'm9'], [0, 'M9']], [[0, 'M9'], [9, 'm9'], [2, 'm11'], [7, '13']],
    [[9, 'm9'], [5, 'M9'], [0, 'M9'], [7, '13']], [[2, 'm9'], [7, '13'], [4, 'm7'], [9, 'm9']], [[5, 'M9'], [7, '13'], [4, 'm9'], [9, 'm11']]];
  const KEYS = [5, 3, 2, 0, 8, 10], PENTA = [0, 2, 4, 7, 9], TEMPO = { slow: 70, medium: 78, upbeat: 86 };
  const KICKS = [[0, 1.75, 2.5], [0, 2.5], [0, 0.75, 2.5], [0, 2.25, 2.5]], COMP = [[[0, 1.75, 1], [2.5, 1.4, 0.8]], [[0, 3.8, 1]], [[0, 1.4, 1], [1.5, 0.9, 0.6], [3, 1, 0.85]], [[0, 1.75, 1], [2.5, 1.4, 0.8]]];

  const build = (c) => {
    const g = (v, to) => { const n = c.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    const filt = (type, f, q, to) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q != null) n.Q.value = q; if (to) n.connect(to); return n; };
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 14; comp.ratio.value = 3; comp.attack.value = 0.012; comp.release.value = 0.3; comp.connect(c.destination);
    const master = g(0, comp);
    const music = g(0, null), sat = c.createWaveShaper(); sat.curve = curve(1.4); sat.oversample = '2x'; const tape = filt('lowpass', 5600, 0.4, master); music.connect(sat); sat.connect(tape);
    const verb = c.createConvolver(); verb.buffer = impulse(c, 2.6, 2.4); const verbOut = g(0.3, music); verb.connect(verbOut);
    const keys = g(0.5, null), keysLp = filt('lowpass', 2300, 0.6, music); keys.connect(keysLp); const keysSend = g(0.45, verb); keys.connect(keysSend);
    const bass = g(0.55, null), bassLp = filt('lowpass', 360, 0.7, music); bass.connect(bassLp);
    const drums = g(0.6, null), drumLp = filt('lowpass', 10000, 0.3, music); drums.connect(drumLp); const drumSend = g(0.1, verb); drums.connect(drumSend);
    const lead = g(0.22, music), leadSend = g(0.7, verb); lead.connect(leadSend);
    const wob = c.createOscillator(); wob.frequency.value = 0.31; const wobG = g(6, null); wob.connect(wobG); wob.start();
    const white = noiseBuf(c, 2.3), brown = noiseBuf(c, 5.1, true);
    const vinylSrc = c.createBufferSource(); vinylSrc.buffer = crackleBuf(c); vinylSrc.loop = true; const vinylHp = filt('highpass', 900, 0.5, music), vinyl = g(0.3, vinylHp); vinylSrc.connect(vinyl); vinylSrc.start();
    /* ambient channels */
    const ch = {}; ['rain', 'cafe', 'fire', 'waves', 'brown'].forEach((k) => { ch[k] = g(0, master); });
    const loop = (buf, to, rate) => { const src = c.createBufferSource(); src.buffer = buf; src.loop = true; if (rate) src.playbackRate.value = rate; src.connect(to); src.start(c.currentTime, Math.random() * buf.duration); return src; };
    const lfo = (f, depth, param) => { const o = c.createOscillator(); o.frequency.value = f; const gg = g(depth, null); o.connect(gg); gg.connect(param); o.start(); };
    { const lp = filt('lowpass', 2600, 0.3, ch.rain), hp = filt('highpass', 420, 0.4, lp), gg = g(0.32, hp); loop(white, gg); lfo(0.07, 420, lp.frequency); }
    { const bp = filt('bandpass', 620, 0.6, ch.cafe), gg = g(0.85, bp); loop(brown, gg); lfo(0.17, 0.18, gg.gain); const bp2 = filt('bandpass', 1500, 1.2, ch.cafe), g2 = g(0.12, bp2); loop(white, g2, 0.8); lfo(0.29, 0.05, g2.gain); }
    { const lp = filt('lowpass', 320, 0.5, ch.fire), gg = g(0.9, lp); loop(brown, gg, 0.7); }
    const wavesF = filt('lowpass', 500, 0.4, null), wavesG = g(0.0001, ch.waves); wavesF.connect(wavesG); loop(white, wavesF);
    { const gg = g(0.7, ch.brown); loop(brown, gg); }
    return { c, master, music, keys, bass, drums, lead, verb, wobG, white, brown, ch, wavesF, wavesG };
  };

  /* one-shot voices */
  const env = (p, t, a, peak, d, end) => { p.cancelScheduledValues(t); p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(peak, t + a); p.exponentialRampToValueAtTime(Math.max(0.0001, peak * 0.4), t + a + d); p.exponentialRampToValueAtTime(0.0001, end); };
  const tone = (type, f, t, to) => { const o = E.c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); return o; };
  const vca = (to) => { const n = E.c.createGain(); n.gain.value = 0; n.connect(to); return n; };
  const noise = (t, dur, to, buf) => { const src = E.c.createBufferSource(); src.buffer = buf || E.white; src.connect(to); src.start(t, Math.random() * (src.buffer.duration - dur - 0.05)); src.stop(t + dur + 0.02); return src; };
  const kick = (t, v) => { v *= 0.75; const a = vca(E.drums), o = tone('sine', 150, t, a); o.frequency.exponentialRampToValueAtTime(46, t + 0.12); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v, t + 0.004); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.45); o.start(t); o.stop(t + 0.5); };
  const snare = (t, v) => { const a = vca(E.drums), bp = E.c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1750; bp.Q.value = 0.7; bp.connect(a); noise(t, 0.22, bp);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v * 0.8, t + 0.003); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    const b = vca(E.drums), o = tone('triangle', 186, t, b); b.gain.setValueAtTime(0.0001, t); b.gain.linearRampToValueAtTime(v * 0.5, t + 0.002); b.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); o.start(t); o.stop(t + 0.12); };
  const hat = (t, v, open) => { const a = vca(E.drums), hp = E.c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5200; hp.connect(a); const d = open ? 0.24 : 0.045; noise(t, d + 0.02, hp);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v * 0.5, t + 0.002); a.gain.exponentialRampToValueAtTime(0.0001, t + d); };
  const epiano = (t, m, dur, v) => { const f = midiHz(m), a = vca(E.keys), end = t + dur + 0.6, w = E.wobG;
    [[1, 1], [2, 0.16], [4.01, 0.05]].forEach(([mul, lvl], i) => { const gg = vca(a); const o = tone('sine', f * mul, t, gg); if (i < 2) { w.connect(o.detune); o.onended = () => { try { w.disconnect(o.detune); } catch (e) { /* already gone */ } }; }
      gg.gain.setValueAtTime(lvl, t); if (i === 2) gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.start(t); o.stop(end + 0.05); });
    env(a.gain, t, 0.007, v, 0.9, end); };
  const bassNote = (t, m, dur, v) => { v *= 0.5; const a = vca(E.bass), tg = vca(a); tg.gain.value = 0.35; const o = tone('triangle', midiHz(m), t, tg), o2 = tone('sine', midiHz(m), t, a); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v, t + 0.012);
    a.gain.setValueAtTime(v, t + dur * 0.8); a.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.12); [o, o2].forEach((x) => { x.start(t); x.stop(t + dur + 0.2); }); };
  const leadNote = (t, m, dur, v) => { const a = vca(E.lead), o = tone('sine', midiHz(m), t, a), g2 = vca(a); g2.gain.value = 0.06; const o2 = tone('triangle', midiHz(m) * 2, t, g2);
    const vib = E.c.createOscillator(), vg = E.c.createGain(); vib.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(7, t + 0.35); vib.connect(vg); vg.connect(o.detune);
    env(a.gain, t, 0.03, v, 0.7, t + dur + 0.9); [o, o2, vib].forEach((x) => { x.start(t); x.stop(t + dur + 1); }); };
  const chime = () => { if (!ensure()) return; const t = E.c.currentTime + 0.05; [72, 76, 79, 84].forEach((m, i) => { const a = vca(E.master), o = tone('sine', midiHz(m), t + i * 0.16, a);
    a.gain.setValueAtTime(0.0001, t + i * 0.16); a.gain.linearRampToValueAtTime(0.16, t + i * 0.16 + 0.01); a.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.16 + 1.6); o.start(t + i * 0.16); o.stop(t + i * 0.16 + 1.7); });
    E.master.gain.setTargetAtTime(F().mix.master, E.c.currentTime, 0.05); setTimeout(() => applyMix(), 2600); };

  /* the song: a key, a progression of four bars, comping, bass, drums and a sparse melody */
  const song = { key: 5, prog: 0, bar: 0, step: 0, next: 0, voicing: null, playing: false };
  const newTune = () => { song.key = KEYS[Math.floor(Math.random() * KEYS.length)]; song.prog = Math.floor(Math.random() * PROGS.length); song.bar = 0; song.voicing = null; };
  const voice = (rootPc, q) => { const iv = Q[q]; let best = null, bestD = 1e9; for (let base = 40; base <= 60; base++) { if (base % 12 !== rootPc) continue; const notes = iv.map((x) => base + x);
      if (notes[0] < 50 || notes[notes.length - 1] > 76) continue; const c0 = notes.reduce((a, b) => a + b, 0) / notes.length, prev = song.voicing ? song.voicing.reduce((a, b) => a + b, 0) / song.voicing.length : 62, d = Math.abs(c0 - prev);
      if (d < bestD) { bestD = d; best = notes; } } return best || iv.map((x) => 52 + ((rootPc + 12 - 4) % 12) + x); };
  const scheduleBar = (t0, spb) => { const prog = PROGS[song.prog], [deg, q] = prog[song.bar % 4], rootPc = (song.key + deg) % 12, sw = (p) => { const f = p % 1; return f === 0.5 ? 0.1 * spb : f === 0.25 || f === 0.75 ? 0.05 * spb : 0; };
    const at = (p, j) => t0 + p * spb + sw(p) + (j || 0) * (Math.random() * 0.012);
    const breakdown = song.bar % 16 === 15, intro = song.bar < 1; song.voicing = voice(rootPc, q);
    const comp = COMP[Math.floor(Math.random() * COMP.length)]; comp.forEach(([p, d, v]) => song.voicing.forEach((m, i) => epiano(at(p) + i * (0.012 + Math.random() * 0.01), m, d * spb, (0.11 + Math.random() * 0.03) * v)));
    if (!intro) { const bassRoot = 36 + ((rootPc + 12 - 0) % 12); [[0, 1.3, 1], [2.5, 0.45, 0.8], [3, 0.8, 0.85]].forEach(([p, d, v], i) => bassNote(at(p), i === 2 && Math.random() < 0.5 ? bassRoot + 7 : bassRoot, d * spb, 0.5 * v)); }
    if (!intro && !breakdown) { KICKS[(song.bar >> 1) % KICKS.length].forEach((p) => kick(at(p), 0.9 - (p % 1 ? 0.2 : 0)));
      [1, 3].forEach((p) => snare(at(p) + 0.018, 0.55 + Math.random() * 0.1)); if (Math.random() < 0.3) snare(at(3.75), 0.16);
      for (let p = 0; p < 4; p += 0.5) { if (Math.random() < 0.08) continue; const open = p === 3.5 && song.bar % 4 === 3; hat(at(p), (p % 1 ? 0.32 : 0.5) + Math.random() * 0.12, open); } }
    if (song.bar > 1 && Math.random() < 0.45) { const n = 1 + Math.floor(Math.random() * 3), ps = [0.5, 1.5, 2, 2.75, 3.5].sort(() => Math.random() - 0.5).slice(0, n).sort((a, b) => a - b);
      ps.forEach((p) => { const deg2 = PENTA[Math.floor(Math.random() * PENTA.length)], m = 72 + ((song.key + deg2) % 12) + (Math.random() < 0.3 ? 12 : 0); leadNote(at(p), Math.min(88, m), (0.6 + Math.random() * 0.9) * spb, 0.12); }); }
    song.bar++; if (song.bar % 8 === 0 && Math.random() < 0.35) song.prog = Math.floor(Math.random() * PROGS.length); };

  /* ambient events: rain drops, café clinks, fire crackles, waves */
  const amb = { drop: 0, clink: 0, crack: 0, wave: 0 };
  const scheduleAmbient = (until) => { const m = F().mix, c = E.c;
    if (m.rain > 0) { while (amb.drop < until) { const t = amb.drop, a = vca(E.ch.rain), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2500 + Math.random() * 3800; bp.Q.value = 3; bp.connect(a); noise(t, 0.03, bp);
      a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(0.03 + Math.random() * 0.08, t + 0.002); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.025); amb.drop += -Math.log(Math.random() + 1e-6) / 9; } } else amb.drop = until;
    if (m.cafe > 0) { while (amb.clink < until) { const t = amb.clink, f0 = 2600 + Math.random() * 1800; [1, 1.48].forEach((k) => { const a = vca(E.ch.cafe), o = tone('sine', f0 * k, t, a); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(0.022 / k, t + 0.003); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.start(t); o.stop(t + 0.4); });
      amb.clink += 2 + Math.random() * 9; } } else amb.clink = until;
    if (m.fire > 0) { while (amb.crack < until) { const t = amb.crack, a = vca(E.ch.fire), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900 + Math.random() * 2400; hp.connect(a); noise(t, 0.012, hp);
      a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(Math.pow(Math.random(), 2) * 0.5 + 0.03, t + 0.001); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.008 + Math.random() * 0.02); amb.crack += Math.random() < 0.25 ? 0.03 + Math.random() * 0.05 : -Math.log(Math.random() + 1e-6) / 5; } } else amb.crack = until;
    if (m.waves > 0) { while (amb.wave < until) { const t = amb.wave, P = 7 + Math.random() * 4, gp = E.wavesG.gain, fp = E.wavesF.frequency;
      gp.setValueAtTime(0.04, t); gp.linearRampToValueAtTime(0.55, t + P * 0.45); gp.exponentialRampToValueAtTime(0.04, t + P); fp.setValueAtTime(320, t); fp.linearRampToValueAtTime(1500, t + P * 0.45); fp.exponentialRampToValueAtTime(320, t + P); amb.wave += P; } } else amb.wave = until; };

  let timerId = 0;
  const tick = () => { if (!E) return; const c = E.c, ahead = document.hidden ? 2.6 : 0.4, until = c.currentTime + ahead, spb = 60 / TEMPO[F().mix.tempo || 'medium'];
    if (song.playing) { if (song.next < c.currentTime) song.next = c.currentTime + 0.08; while (song.next < until) { scheduleBar(song.next, spb); song.next += 4 * spb; } }
    scheduleAmbient(until); };
  const ensure = () => { if (E) { if (E.c.state === 'suspended') E.c.resume(); return true; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { A.toast('No sound here', 'This browser has no Web Audio.'); return false; }
    try { ctx = new AC({ latencyHint: 'playback' }); } catch (e) { try { ctx = new AC(); } catch (e2) { A.toast('No sound here', 'The browser did not allow audio.'); return false; } }
    E = build(ctx); const t = ctx.currentTime; amb.drop = amb.clink = amb.crack = amb.wave = t + 0.1; applyMix(true); timerId = setInterval(tick, 100); tick(); return true; };
  const anySound = () => song.playing || ['rain', 'cafe', 'fire', 'waves', 'brown'].some((k) => F().mix[k] > 0);
  const applyMix = (now) => { if (!E) return; const m = F().mix, t = E.c.currentTime, tc = now ? 0.01 : 0.12;
    E.master.gain.setTargetAtTime(anySound() ? m.master : 0, t, tc); E.music.gain.setTargetAtTime(song.playing ? m.music * 0.9 : 0, t, song.playing ? 0.6 : 0.25);
    ['rain', 'cafe', 'fire', 'waves', 'brown'].forEach((k) => E.ch[k].gain.setTargetAtTime(m[k] * (k === 'brown' ? 0.5 : 1), t, 0.4));
    if (!anySound()) setTimeout(() => { if (E && !anySound() && E.c.state === 'running') E.c.suspend(); }, 1500); else if (E.c.state === 'suspended') E.c.resume(); };
  const setMusic = (on) => { if (on && !ensure()) return; song.playing = !!on; if (on) { if (!song.voicing) newTune(); song.next = E.c.currentTime + 0.15; } applyMix(); A.emit('music', song.playing); paintAll(); };
  const setVol = (k, v) => { F().mix[k] = v; save(); if (v > 0) ensure(); applyMix(); paintDock(); };

  /* ============ the timer ============ */
  const PRESETS = { classic: [25, 5, 15, '25 + 5 min'], long: [50, 10, 20, '50 + 10 min'], deep: [90, 20, 30, '90 + 20 min'] };
  const mins = (phase) => { const t = F().timer, p = t.preset === 'custom' ? t.custom : PRESETS[t.preset] || PRESETS.classic; return phase === 'focus' ? p[0] : phase === 'short' ? p[1] : p[2]; };
  const NAMES = { focus: 'Focus', short: 'Short break', long: 'Long break' };
  const BREAKS = ['Stand up and stretch your back and shoulders.', 'Look at something far away for 20 seconds: your eyes will thank you.', 'Drink a glass of water.', 'Walk around for a few minutes.',
    'Close your eyes and take ten slow breaths.', 'Say out loud one thing you learned in the last session.', 'Open a window or step outside for some air.'];
  let started = 0;
  const leftMs = () => { const t = F().timer; return t.running ? Math.max(0, t.endsAt - Date.now()) : t.left || mins(t.phase) * 6e4; };
  const fmt = (ms) => { const sec = Math.ceil(ms / 1000), m = Math.floor(sec / 60); return m + ':' + String(sec % 60).padStart(2, '0'); };
  const logFocus = (ms) => { if (ms > 30e3 && A.petBump) { A.petBump('f', ms / 6e4); save(); } };
  const start = (phase) => { const t = F().timer; if (phase && phase !== t.phase) { t.phase = phase; t.left = 0; } const dur = t.left || mins(t.phase) * 6e4;
    t.running = true; t.endsAt = Date.now() + dur; t.left = 0; started = Date.now(); save(); A.focusOnBreak = t.phase !== 'focus'; A.emit('timer', { event: 'start', phase: t.phase }); paintAll(); };
  const pause = () => { const t = F().timer; if (!t.running) return; t.left = Math.max(1000, t.endsAt - Date.now()); t.running = false; if (t.phase === 'focus') logFocus(Date.now() - started); save(); paintAll(); };
  const reset = () => { const t = F().timer; if (t.running && t.phase === 'focus') logFocus(Date.now() - started); t.running = false; t.left = 0; save(); A.focusOnBreak = false; paintAll(); };
  const skip = () => { const t = F().timer; if (t.running && t.phase === 'focus') logFocus(Date.now() - started); t.running = false; t.left = 0; t.phase = t.phase === 'focus' ? ((t.count + 1) % 4 === 0 ? 'long' : 'short') : 'focus'; save(); A.focusOnBreak = false; paintAll(); };
  const complete = () => { const t = F().timer, was = t.phase; t.running = false; t.left = 0; chime();
    if (was === 'focus') { logFocus(mins('focus') * 6e4); t.count = (t.count || 0) + 1; const next = t.count % 4 === 0 ? 'long' : 'short'; t.phase = next; save();
      const tip = BREAKS[Math.floor(Math.random() * BREAKS.length)];
      A.emit('timer', { event: 'end', phase: 'focus', text: mins('focus') + ' minutes of focus done' + (t.count % 4 === 0 ? ', and four sessions in a row' : '') + '. Time for a ' + (next === 'long' ? 'long' : 'short') + ' break: ' + tip,
        acts: t.autoBreak ? [['Skip the break', () => { skip(); }]] : [['Start the break', () => start(next)]] });
      A.toast(NAMES.focus + ' session done', 'Break: ' + tip); if (t.autoBreak) start(next); else paintAll(); }
    else { t.phase = 'focus'; save(); A.focusOnBreak = false; A.emit('timer', { event: 'end', phase: was, text: 'Break over. Ready for the next ' + mins('focus') + ' minutes?', acts: [['Start focusing', () => start('focus')]] }); A.toast('Break over', 'Start the next session when you are ready.'); paintAll(); } };
  setInterval(() => { const t = A.S().focus && A.S().focus.timer; if (t && t.running && Date.now() >= t.endsAt) complete(); paintTimers(); }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) paintTimers(); });

  /* ============ long sessions, kept healthy ============ */
  let lastInput = Date.now(), sinceBreak = 0, activeLog = 0, nudged = 0;
  ['pointerdown', 'keydown', 'scroll', 'wheel'].forEach((ev) => window.addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true }));
  setInterval(() => { const t = A.S().focus && A.S().focus.timer; const active = !document.hidden && Date.now() - lastInput < 150e3;
    if (!active) { if (Date.now() - lastInput > 5 * 6e4) sinceBreak = 0; return; } if (t && t.running) { sinceBreak = 0; return; }
    sinceBreak += 0.5; activeLog += 0.5; if (A.petBump && activeLog >= 1) { A.petBump('a', activeLog); activeLog = 0; }
    if (sinceBreak >= 50 && Date.now() - nudged > 45 * 6e4 && A.pet) { nudged = Date.now(); A.pet.say('You have been studying for about 50 minutes. A 5-minute break helps it stick.', { force: (A.S().pet || {}).msgs !== 'quiet', mood: 'think', ms: 15e3,
      acts: [['Start a 5-minute break', () => { F().timer.phase = 'short'; F().timer.left = 5 * 6e4; start(); }], ['Later', () => { sinceBreak = 30; }]] }); } }, 30e3);

  /* ============ comfort and focus mode ============ */
  const applyComfort = () => { const c = F().comfort; root.style.setProperty('--cz-size', String(c.size)); root.style.setProperty('--cz-lh', String(c.lh));
    root.classList.toggle('cz', c.size !== 1 || c.lh !== 1.6); root.classList.toggle('cz-wide', c.width === 'wide'); root.classList.toggle('calm-motion', !!c.calm);
    let w = document.getElementById('warm-light'); if (c.warm && !w) { w = h('div', { id: 'warm-light', 'aria-hidden': 'true' }); document.body.append(w); } if (!c.warm && w) w.remove(); };
  const setComfort = (k, v) => { F().comfort[k] = v; save(); applyComfort(); paintAll(); };
  let focusMode = false;
  const setFocusMode = (on) => { focusMode = !!on; root.classList.toggle('focus-mode', focusMode); paintAll(); if (focusMode) A.toast('Focus mode', 'The menus are hidden. Press Escape or Exit focus mode to bring them back.'); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && focusMode && !document.querySelector('.pet-panel:not([hidden]), #focus-pop:not([hidden])')) setFocusMode(false); });

  /* ============ interface: header button, popover, dock and page ============ */
  const PHONES = 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z';
  const ico = (d, size) => s('svg', { viewBox: '0 0 24 24', width: size || 18, height: size || 18, 'aria-hidden': 'true', focusable: 'false' }, s('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  const PLAY = 'M8 5v14l11-7z', PAUSE = 'M8 5v14M16 5v14';
  let pop = null, popOpen = false, dock = null;
  A.hudButtons = (A.hudButtons || []).concat([() => { const t = F().timer;
    return h('button', { class: 'iconbtn focus-btn' + (song.playing || t.running ? ' live' : ''), type: 'button', id: 'focus-toggle', title: 'Focus room: timer and sounds', 'aria-label': 'Focus room: timer, lofi beats and sounds', 'aria-expanded': String(popOpen), 'aria-controls': 'focus-pop',
      onclick: (e) => { e.stopPropagation(); popOpen ? closePop(true) : openPop(); } }, ico(PHONES), t.running ? h('span', { class: 'fb-min', 'aria-hidden': 'true' }, String(Math.ceil(leftMs() / 6e4))) : null); }]);
  const openPop = () => { popOpen = true; if (!pop) { pop = h('div', { class: 'focus-pop', id: 'focus-pop', role: 'dialog', 'aria-label': 'Focus room' }); document.body.append(pop); } pop.hidden = false; placePop(); paintPop(); A.hud();
    const f = pop.querySelector('button'); if (f) f.focus(); };
  const closePop = (refocus) => { popOpen = false; if (pop) pop.hidden = true; A.hud(); if (refocus) { const b = document.getElementById('focus-toggle'); if (b) b.focus(); } };
  const placePop = () => { const b = document.getElementById('focus-toggle'); if (!b || !pop) return; const r = b.getBoundingClientRect(); pop.style.top = Math.round(r.bottom + 8) + 'px'; pop.style.right = Math.max(8, Math.round(window.innerWidth - r.right)) + 'px'; };
  window.addEventListener('resize', () => { if (popOpen) placePop(); });
  document.addEventListener('click', (e) => { if (popOpen && e.target.isConnected && !e.target.closest('#focus-pop, #focus-toggle')) closePop(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && popOpen) { e.preventDefault(); closePop(true); } });

  const SOUNDS = [['rain', 'Rain'], ['cafe', 'Café'], ['fire', 'Fireplace'], ['waves', 'Waves'], ['brown', 'Brown noise']];
  const slider = (k, label) => { const m = F().mix, id = 'mix-' + k + '-' + Math.random().toString(36).slice(2, 6);
    const inp = h('input', { type: 'range', id, min: 0, max: 1, step: 0.05, value: m[k], 'aria-label': label + ' volume', oninput: (e) => { setVol(k, +e.target.value); syncRow(row); } });
    const row = h('div', { class: 'mix-row' + (m[k] > 0 ? ' on' : ''), 'data-k': k }, h('button', { type: 'button', class: 'mix-tog', 'aria-pressed': String(m[k] > 0), 'aria-label': (m[k] > 0 ? 'Mute ' : 'Play ') + label,
      onclick: () => { const v = F().mix[k] > 0 ? 0 : 0.5; setVol(k, v); inp.value = v; syncRow(row); } }, label), inp); return row; };
  const syncRow = (row) => { const k = row.dataset.k, on = F().mix[k] > 0, b = row.querySelector('.mix-tog'); row.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', (on ? 'Mute ' : 'Play ') + b.textContent); };
  const musicRow = () => { const m = F().mix; return h('div', { class: 'mix-music' }, h('button', { type: 'button', class: 'btn sm pri mm-play', 'aria-pressed': String(song.playing), onclick: () => setMusic(!song.playing) }, ico(song.playing ? PAUSE : PLAY, 16), song.playing ? 'Pause lofi beats' : 'Play lofi beats'),
    h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: m.music, 'aria-label': 'Lofi beats volume', oninput: (e) => { F().mix.music = +e.target.value; save(); applyMix(); } })); };
  const timerBox = (big) => { const t = F().timer, ms = leftMs(), tot = mins(t.phase) * 6e4, frac = 1 - ms / tot;
    const R = big ? 86 : 30, C = 2 * Math.PI * R, sz = 2 * R + (big ? 22 : 10);
    const ring = s('svg', { viewBox: '0 0 ' + sz + ' ' + sz, width: sz, height: sz, class: 'tm-ring', 'aria-hidden': 'true' }, s('circle', { cx: sz / 2, cy: sz / 2, r: R, class: 'tm-track' }),
      s('circle', { cx: sz / 2, cy: sz / 2, r: R, class: 'tm-arc', 'stroke-dasharray': C, 'stroke-dashoffset': C * (1 - frac), transform: 'rotate(-90 ' + sz / 2 + ' ' + sz / 2 + ')' }));
    return h('div', { class: 'tm' + (big ? ' big' : '') + ' ph-' + t.phase, 'data-tm': '' }, h('div', { class: 'tm-dial' }, ring, h('div', { class: 'tm-read' }, h('b', { class: 'tm-time' }, fmt(ms)), h('span', null, NAMES[t.phase]))),
      h('div', { class: 'tm-btns' }, h('button', { type: 'button', class: 'btn sm pri', onclick: () => (t.running ? pause() : start()) }, t.running ? 'Pause' : t.left ? 'Resume' : 'Start ' + (t.phase === 'focus' ? 'focusing' : 'the break')),
        h('button', { type: 'button', class: 'btn sm', onclick: reset, disabled: !t.running && !t.left }, 'Reset'), h('button', { type: 'button', class: 'btn sm', onclick: skip }, t.phase === 'focus' ? 'Skip to break' : 'Skip the break'))); };
  const paintPop = () => { if (!pop || pop.hidden) return; const c = F().comfort;
    pop.replaceChildren(h('div', { class: 'fp-head' }, h('h2', null, 'Focus room'), h('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Close', onclick: () => closePop(true) }, '\u00d7')),
      timerBox(false), musicRow(), h('div', { class: 'mix' }, SOUNDS.map((x) => slider(x[0], x[1]))),
      h('div', { class: 'pp-row wrap' }, h('button', { type: 'button', class: 'btn sm', 'aria-pressed': String(focusMode), onclick: () => setFocusMode(!focusMode) }, focusMode ? 'Exit focus mode' : 'Focus mode'),
        h('button', { type: 'button', class: 'btn sm', 'aria-pressed': String(!!c.warm), onclick: () => setComfort('warm', !c.warm) }, c.warm ? 'Warm light on' : 'Warm light'),
        h('a', { class: 'btn sm', href: '#focus', onclick: (e) => { e.preventDefault(); closePop(false); A.go('focus'); } }, 'Open the focus room')),
      h('p', { class: 'small muted' }, 'All sounds are made live in your browser.')); };
  const buildDock = () => { dock = h('div', { class: 'focus-dock', id: 'focus-dock', hidden: true }); document.body.append(dock); paintDock(); };
  const paintDock = () => { if (!dock) return; const t = F().timer, show = t.running || t.left || song.playing || focusMode; dock.hidden = !show; if (!show) return;
    dock.replaceChildren(...[t.running || t.left ? h('span', { class: 'fd-time ph-' + t.phase, 'data-tm-time': '' }, NAMES[t.phase] + ' ' + fmt(leftMs())) : null,
      t.running || t.left ? h('button', { type: 'button', class: 'linkbtn small', onclick: () => (t.running ? pause() : start()) }, t.running ? 'Pause' : 'Resume') : null,
      h('button', { type: 'button', class: 'fd-music', 'aria-label': song.playing ? 'Pause lofi beats' : 'Play lofi beats', 'aria-pressed': String(song.playing), onclick: () => setMusic(!song.playing) }, ico(song.playing ? PAUSE : PLAY, 15), 'lofi'),
      focusMode ? h('button', { type: 'button', class: 'linkbtn small', onclick: () => setFocusMode(false) }, 'Exit focus mode') : null].filter(Boolean)); };
  const paintTimers = () => { const ms = leftMs(); document.querySelectorAll('[data-tm]').forEach((el) => { const tt = el.querySelector('.tm-time'); if (tt) tt.textContent = fmt(ms);
      const arc = el.querySelector('.tm-arc'); if (arc) { const C = +arc.getAttribute('stroke-dasharray'), tot = mins(F().timer.phase) * 6e4; arc.setAttribute('stroke-dashoffset', String(C * (ms / tot))); } });
    document.querySelectorAll('[data-tm-time]').forEach((el) => { el.textContent = NAMES[F().timer.phase] + ' ' + fmt(ms); });
    const fm = document.querySelector('#focus-toggle .fb-min'); if (fm) fm.textContent = String(Math.ceil(ms / 6e4)); };
  const paintAll = () => { paintPop(); paintDock(); A.hud(); if (pageHost && pageHost.isConnected) paintPage(); };

  /* the scene at the top of the focus room: a window (rain when it rains), a shelf of books in the part colors, a framed
     ReLU, a lamp, a mug, and Relu at the desk, with headphones while the beats play */
  const scene = () => { const m = F().mix, rain = m.rain > 0, night = A.isDark();
    const drops = []; if (rain) for (let i = 0; i < 30; i++) { const x = 52 + (i * 37) % 240, y = 50 + (i * 53) % 190; drops.push(s('line', { x1: x, y1: y, x2: x - 4, y2: y + 14, class: 'sc-drop', style: 'animation-delay:' + (-(i * 0.17) % 1.1).toFixed(2) + 's' })); }
    const pet = A.pet ? A.pet.svg(song.playing ? 'm-phones m-happy' : 'm-happy') : null; if (pet) { pet.setAttribute('x', 318); pet.setAttribute('y', 206); pet.setAttribute('width', 128); pet.setAttribute('height', 128); }
    const books = [[372, 58, 'p1'], [388, 70, 'p2'], [404, 52, 'p3'], [420, 64, 'p4'], [440, 46, 'p5'], [456, 60, 'p6']].map(([x, hgt, c], i) => s('rect', { x, y: 118 - hgt, width: i === 4 ? 18 : 14, height: hgt, rx: 2, class: 'sc-book', style: 'fill:var(--' + c + ')' }));
    return s('svg', { viewBox: '0 0 600 440', preserveAspectRatio: 'xMidYMax meet', class: 'scene' + (night ? ' night' : ''), role: 'img', 'aria-label': 'A study desk by a window' + (rain ? ' in the rain' : '') + ', with a lamp, books, a mug and Relu' + (song.playing ? ' wearing headphones' : '') },
      s('defs', null, s('linearGradient', { id: 'sc-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, class: 'sc-sky0' }), s('stop', { offset: 0.6, class: 'sc-sky1' }), s('stop', { offset: 1, class: 'sc-sky2' })),
        s('radialGradient', { id: 'sc-lamp' }, s('stop', { offset: 0, class: 'sc-l0' }), s('stop', { offset: 1, class: 'sc-l1' })), s('clipPath', { id: 'sc-win' }, s('rect', { x: 40, y: 40, width: 262, height: 222, rx: 10 }))),
      s('rect', { x: 0, y: 0, width: 600, height: 440, class: 'sc-wall' }),
      s('rect', { x: 40, y: 40, width: 262, height: 222, rx: 10, fill: 'url(#sc-sky)' }),
      s('g', { 'clip-path': 'url(#sc-win)' }, s('circle', { cx: 240, cy: 88, r: 20, class: 'sc-moon' }), s('path', { d: 'M40 222 L84 196 L124 210 L168 182 L214 204 L256 190 L302 210 L302 262 L40 262 Z', class: 'sc-hill' }), s('g', { class: 'sc-rain' }, drops)),
      s('rect', { x: 40, y: 40, width: 262, height: 222, rx: 10, class: 'sc-frame' }), s('line', { x1: 171, y1: 40, x2: 171, y2: 262, class: 'sc-frame' }), s('line', { x1: 40, y1: 150, x2: 302, y2: 150, class: 'sc-frame' }),
      s('rect', { x: 352, y: 118, width: 196, height: 8, rx: 3, class: 'sc-shelf' }), ...books,
      s('path', { d: 'M500 118 h30 l-4 -26 h-22 z', class: 'sc-pot' }), s('path', { d: 'M515 92 c -18 -6 -22 -24 -12 -34 c 6 10 10 20 12 34 c 2 -16 8 -30 22 -36 c 4 14 -6 30 -22 36', class: 'sc-leaf' }),
      s('g', { class: 'sc-poster' }, s('rect', { x: 352, y: 150, width: 96, height: 70, rx: 6 }), s('path', { d: 'M364 206 h72 M364 206 v-44', class: 'sc-ax' }), s('polyline', { points: '364,206 396,206 432,170', class: 'sc-relu' })),
      s('circle', { cx: 540, cy: 240, r: 130, fill: 'url(#sc-lamp)', class: 'sc-glow' }),
      s('rect', { x: 0, y: 330, width: 600, height: 110, class: 'sc-desk' }), s('rect', { x: 0, y: 324, width: 600, height: 10, rx: 3, class: 'sc-desk-top' }),
      s('path', { d: 'M556 326 L556 220 L524 190', class: 'sc-lamp-arm' }), s('path', { d: 'M502 172 L544 194 L526 218 L482 198 Z', class: 'sc-lamp-head' }), s('rect', { x: 534, y: 318, width: 44, height: 9, rx: 3, class: 'sc-lamp-arm' }),
      s('rect', { x: 216, y: 298, width: 74, height: 13, rx: 2, class: 'sc-book b1' }), s('rect', { x: 222, y: 285, width: 64, height: 13, rx: 2, class: 'sc-book b2' }), s('rect', { x: 210, y: 311, width: 84, height: 13, rx: 2, class: 'sc-book b3' }),
      s('path', { d: 'M128 290 h36 v28 a6 6 0 0 1 -6 6 h-24 a6 6 0 0 1 -6 -6 z', class: 'sc-mug' }), s('path', { d: 'M164 297 a9 9 0 0 1 0 16', class: 'sc-mug-h' }),
      s('g', { class: 'sc-steam' }, s('path', { d: 'M139 282 c -6 -8 6 -12 0 -22' }), s('path', { d: 'M152 280 c -6 -8 6 -12 0 -22' })), pet); };
  let pageHost = null;
  const paintPage = () => { const c = F().comfort, t = F().timer, seg = (opts, cur, set, label) => h('div', { class: 'seg', role: 'group', 'aria-label': label }, opts.map((o) => h('button', { type: 'button', 'aria-pressed': String(o[0] === cur), onclick: () => set(o[0]) }, o[1])));
    const d = (A.S().pet || {}).days || {}, todayK = new Date(), k = todayK.getFullYear() + '-' + String(todayK.getMonth() + 1).padStart(2, '0') + '-' + String(todayK.getDate()).padStart(2, '0'), fm = Math.round((d[k] || {}).f || 0);
    pageHost.replaceChildren(
      h('div', { class: 'fr-top' }, h('div', { class: 'fr-scene' }, scene()), h('div', { class: 'fr-timer card' }, timerBox(true),
        h('p', { class: 'small muted' }, 'Sessions finished in this cycle: ' + (t.count % 4) + ' of 4. Focus today: ' + fm + ' minute' + (fm === 1 ? '' : 's') + '.'),
        h('div', { class: 'pp-row wrap' }, seg(Object.keys(PRESETS).map((p) => [p, PRESETS[p][3]]), t.preset, (v) => { t.preset = v; t.left = 0; save(); paintAll(); }, 'Timer lengths')),
        h('label', { class: 'pp-switch small' }, h('input', { type: 'checkbox', checked: !!t.autoBreak, onchange: (e) => { t.autoBreak = e.target.checked; save(); } }), h('span', null, 'Start breaks by themselves when a session ends')))),
      h('div', { class: 'fr-grid' },
        h('section', { class: 'card' }, h('h2', null, 'Sounds'), h('p', { class: 'small muted' }, 'Lofi beats and ambient sounds, made live in your browser from oscillators and noise: an original tune each time, never a recording.'),
          musicRow(), h('div', { class: 'pp-row wrap' }, seg([['slow', 'Slow'], ['medium', 'Medium'], ['upbeat', 'Upbeat']], F().mix.tempo, (v) => { F().mix.tempo = v; save(); paintAll(); }, 'Tempo'),
            h('button', { type: 'button', class: 'btn sm', onclick: () => { newTune(); A.toast('A new tune', 'A new key and chord progression.'); } }, 'New tune')),
          h('div', { class: 'mix' }, SOUNDS.map((x) => slider(x[0], x[1]))),
          h('label', { class: 'mix-row master' }, h('span', null, 'All sounds'), h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: F().mix.master, 'aria-label': 'Volume of all sounds', oninput: (e) => { F().mix.master = +e.target.value; save(); applyMix(); } }))),
        h('section', { class: 'card' }, h('h2', null, 'Reading comfort'), h('p', { class: 'small muted' }, 'For long sessions. These settings apply to every page and are kept in this browser.'),
          h('div', { class: 'cz-row' }, h('span', null, 'Text size'), seg([[0.9, 'Small'], [1, 'Normal'], [1.12, 'Large'], [1.25, 'Larger']], c.size, (v) => setComfort('size', v), 'Text size')),
          h('div', { class: 'cz-row' }, h('span', null, 'Line spacing'), seg([[1.6, 'Normal'], [1.75, 'Relaxed'], [1.9, 'Airy']], c.lh, (v) => setComfort('lh', v), 'Line spacing')),
          h('div', { class: 'cz-row' }, h('span', null, 'Reading width'), seg([['normal', 'Normal'], ['wide', 'Wide']], c.width, (v) => setComfort('width', v), 'Reading width')),
          h('label', { class: 'pp-switch' }, h('input', { type: 'checkbox', checked: !!c.warm, onchange: (e) => setComfort('warm', e.target.checked) }), h('span', null, 'Warm light: a faint amber tint, easier in the evening')),
          h('label', { class: 'pp-switch' }, h('input', { type: 'checkbox', checked: !!c.calm, onchange: (e) => setComfort('calm', e.target.checked) }), h('span', null, 'Calm motion: no moving decorations')),
          h('div', { class: 'pp-row' }, h('button', { type: 'button', class: 'btn sm pri', 'aria-pressed': String(focusMode), onclick: () => setFocusMode(!focusMode) }, focusMode ? 'Exit focus mode' : 'Turn on focus mode'), h('span', { class: 'small muted' }, 'Hides the menus while you read.')))),
      h('section', { class: 'col fr-tips' }, h('h2', null, 'Long sessions that stay comfortable'),
        h('ul', null, h('li', null, 'Work in sessions with breaks. The timer starts each break for you, and Relu says what to do with it.'),
          h('li', null, 'Look far away now and then: 20 seconds at something 20 feet away rests the eyes.'),
          h('li', null, 'Keep a question list. Note a question under any section, and clear the list in Relu\'s panel at the end of the day.'),
          h('li', null, 'Stop while it still feels easy, and sleep on it: memories consolidate overnight. Review the key ideas the next morning.')))); };
  A.views.focus = () => { pageHost = h('div', { class: 'fr' }); paintPage();
    return h('div', { class: 'page' }, h('div', { class: 'col' }, h('h1', null, 'Focus room'), h('p', { class: 'lead' }, 'A timer with breaks, lofi beats and rain made live in your browser, and settings for long, comfortable reading.')), pageHost); };

  A.focus = { start: (phase) => start(phase), pause, running: () => F().timer.running, left: () => fmt(leftMs()), toggleMusic: () => setMusic(!song.playing), playing: () => song.playing, setFocusMode, chime,
    /* for tests: build the graph on an OfflineAudioContext and schedule a few bars */
    renderTest: (seconds, withAmb) => { withAmb = withAmb !== false; const OAC = window.OfflineAudioContext; const oc = new OAC(2, Math.round(44100 * seconds), 44100), save0 = E; E = build(oc); E.master.gain.value = 0.8; E.music.gain.value = 0.7;
      ['rain', 'cafe', 'fire', 'waves', 'brown'].forEach((k) => { E.ch[k].gain.value = withAmb ? 0.25 : 0; }); const keep = Object.assign({}, F().mix); Object.assign(F().mix, withAmb ? { rain: 0.5, cafe: 0.5, fire: 0.5, waves: 0.5, brown: 0.5 } : { rain: 0, cafe: 0, fire: 0, waves: 0, brown: 0 });
      newTune(); song.voicing = null; song.bar = 0; const spb = 60 / 78; let t = 0.05; while (t < seconds - 0.5) { scheduleBar(t, spb); t += 4 * spb; } amb.drop = amb.clink = amb.crack = amb.wave = 0.05; scheduleAmbient(seconds);
      Object.assign(F().mix, keep); const p = oc.startRendering(); E = save0; return p; } };
  A.on('start', () => { applyComfort(); buildDock(); const t = F().timer; if (t.running && Date.now() >= t.endsAt) { t.running = false; t.left = 0; save(); } if (t.running) started = Date.now(); });
  A.on('route', () => { if (popOpen) closePop(false); paintDock(); });
})();
