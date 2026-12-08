/* À voix haute — the cheatsheet as one printable document (one sheet per page) */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = G.AVH, L = A.lang, D = A.data;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const HUE = { gn: '#0b7682', pro: '#7a4fd0', conj: '#0f8f5f', temps: '#2563eb', cons: '#c81e66', phrase: '#e8650a', prep: '#a9780a', expr: '#d92b26', oral: '#1d4ed8', riches: '#0c1a3c', c2: '#8f2d8c' };
  const TCOL = { pres: '#0f8f5f', past: '#2563eb', fut: '#e8650a', cond: '#7a4fd0', subj: '#c81e66', imp: '#d92b26', lit: '#5b6b8c', nf: '#6f7c96' };
  const CSS = [
    '@page{size:Letter;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0}',
    'body{font-family:var(--ui);color:#0c1a3c;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
    ':root{--ui:"Bricolage Grotesque","Avenir Next","Segoe UI",system-ui,sans-serif;--fr:"Newsreader","Iowan Old Style",Georgia,serif;--dp:"Bodoni Moda","Didot",Georgia,serif}',
    '.pg{width:8.5in;height:11in;padding:.46in .55in .4in;position:relative;overflow:hidden;page-break-after:always;break-after:page;background:#fff}',
    '.pg.flow{height:auto;min-height:11in;overflow:visible}',
    '.in{font-size:var(--fs,9.4pt);line-height:1.34}',
    '.hd{display:flex;gap:.16in;align-items:flex-end;border-bottom:2.2pt solid var(--b);padding-bottom:.07in;margin-bottom:.1in}',
    '.num{font-family:var(--dp);font-style:italic;font-weight:900;font-size:3.9em;line-height:.74;color:var(--b)}',
    '.hd h1{font-family:var(--dp);font-weight:800;font-size:1.95em;line-height:1.02;margin:0;letter-spacing:-.01em}',
    '.hd .br{font-size:.86em;font-weight:700;color:var(--b)}.hd .lv{margin-left:auto;font-size:.82em;font-weight:800;white-space:nowrap;border:1pt solid #0c1a3c;border-radius:3pt;padding:1pt 5pt}',
    '.f{border-left:3.4pt solid var(--b);background:#f3f8fd;padding:.05in .11in;margin-bottom:.09in}.f p{margin:1.4pt 0;font-family:var(--fr);font-size:1.03em}.f b{font-family:var(--ui);font-size:.9em}',
    'h2{font-size:.82em;font-weight:800;margin:.08in 0 .03in;color:var(--b)}',
    'table{border-collapse:collapse;width:100%;font-family:var(--fr);font-size:.97em;margin-bottom:.05in}th{font-family:var(--ui);font-size:.8em;text-align:left;padding:1pt 4pt;border-bottom:.8pt solid #0c1a3c}td{padding:.6pt 4pt;border-bottom:.4pt solid #dbe7f3;white-space:nowrap}td i{font-style:normal;color:#6f7c96}',
    '.tn{display:inline-block;font-family:var(--ui);font-size:.8em;font-weight:800;color:#fff;border-radius:2.5pt;padding:.6pt 4.5pt;margin-bottom:1.5pt}',
    '.mk{font-family:var(--fr);font-size:.98em;margin-bottom:.06in}.mk b{font-family:var(--ui);font-size:.82em;color:var(--b)}',
    '.s{display:grid;grid-template-columns:1.9em 1fr;gap:0 3pt;padding:2.3pt 0;border-bottom:.4pt solid #dbe7f3;break-inside:avoid}.s .l{font-size:.72em;font-weight:800;color:#fff;border-radius:2.5pt;height:1.5em;line-height:1.5em;text-align:center;margin-top:1.2pt}',
    '.s .fr{font-family:var(--fr);font-size:1.1em;line-height:1.26}.s .en{font-size:.84em;color:#46557d}.s .tg{font-size:.76em;color:var(--b);font-weight:600}',
    '.x{background:#fff3e6;border-radius:3pt;padding:.04in .1in;margin-top:.07in;font-family:var(--fr);font-size:1em}.x p{margin:1.2pt 0}.x p:before{content:"! ";font-family:var(--ui);font-weight:800;color:#e8650a}',
    '.ft{position:absolute;left:.55in;right:.55in;bottom:.2in;display:flex;justify-content:space-between;font-size:6.6pt;color:#6f7c96}',
    '.cover{display:flex;flex-direction:column;justify-content:space-between;background:#e4f0fb}.cover .m{font-family:var(--dp);font-style:italic;font-weight:900;font-size:86pt;line-height:.84;letter-spacing:-.04em}.cover h2{font-family:var(--dp);font-size:27pt;font-weight:700;color:#0c1a3c;margin:0 0 6pt}.cover p{font-size:11pt;max-width:5.4in;line-height:1.45}',
    '.bars{display:flex;height:.34in}.bars span{flex:1}',
    '.toc h3{font-size:9.6pt;margin:8pt 0 2pt;display:flex;gap:6pt;align-items:baseline}.toc h3 small{font-weight:500;color:#46557d}.toc ol{list-style:none;margin:0;padding:0;columns:2;column-gap:.3in;font-family:var(--fr);font-size:9.6pt}.toc li{display:flex;gap:6pt;padding:1pt 0;break-inside:avoid}.toc li b{font-family:var(--dp);font-style:italic;min-width:1.5em}.toc li span{margin-left:auto;font-family:var(--ui);font-size:7pt;color:#6f7c96;white-space:nowrap}',
    '.key{display:flex;flex-wrap:wrap;gap:4pt;margin-top:8pt}.key span{font-size:7.4pt;font-weight:800;color:#fff;border-radius:2.5pt;padding:1pt 5pt}'
  ].join('\n');
  const LVC = { A1: TCOL.pres, A2: TCOL.pres, B1: TCOL.past, B2: TCOL.cond, C1: TCOL.subj, C2: '#0c1a3c' };
  function tables(p, fem) {
    let out = '';
    p.v.forEach((spec) => {
      const T = L.TENSES[spec.t] || {}, cols = [];
      spec.verbs.forEach((v) => { const base = v.replace(/^s['’]|^se /, ''), tb = L.conj.table(base, { pron: base !== v, fem: fem }); const blk = tb && tb.find((b) => b.id === spec.t); if (blk) cols.push({ v: v, rows: blk.rows }); });
      for (let k = 0; k < cols.length; k += 6) {
        const part = cols.slice(k, k + 6), n = Math.max.apply(null, part.map((c) => c.rows.length));
        out += '<span class="tn" style="background:' + (TCOL[T.fam] || '#0c1a3c') + '">' + esc(T.fr || spec.t) + '</span><table><tr>' + part.map((c) => '<th>' + esc(c.v) + '</th>').join('') + '</tr>';
        for (let i = 0; i < n; i++) out += '<tr>' + part.map((c) => { const r = c.rows[i]; return '<td>' + (r ? '<i>' + esc(r.s) + '</i>' + esc(r.v) : '') + '</td>'; }).join('') + '</tr>';
        out += '</table>';
      }
    });
    return out;
  }
  A.printPage = function (p, o) {
    o = o || {};
    const B = D.BRANCHES[p.b], fs = o.fit && o.fit[p.n] ? '--fs:' + o.fit[p.n] + 'pt;' : '';
    const fl = (f) => { const t = L.typo(f), k = t.indexOf(' : '); return '<p>' + (k > 0 && k < 46 ? '<b>' + esc(t.slice(0, k)) + '</b> : ' + esc(t.slice(k + 3)) : esc(t)) + '</p>'; };
    return '<section class="pg' + (o.flow ? ' flow' : '') + '" data-n="' + p.n + '" style="--b:' + HUE[p.b] + ';' + fs + '"><div class="in">' +
      '<div class="hd"><div class="num">' + p.n + '</div><div><div class="br">' + esc(B.fr) + '</div><h1>' + esc(L.typo(p.t)) + '</h1></div><div class="lv">' + p.lv[0] + (p.lv[1] !== p.lv[0] ? ' → ' + p.lv[1] : '') + '</div></div>' +
      (p.f.length ? '<div class="f">' + p.f.map(fl).join('') + '</div>' : '') + tables(p, o.fem !== false) +
      (p.m.length ? '<div class="mk"><b>Marqueurs </b>' + esc(L.typo(p.m.join(' · '))) + '</div>' : '') +
      '<h2>Phrases</h2>' + p.s.map((s) => '<div class="s"><div class="l" style="background:' + LVC[s.lv] + '">' + s.lv + '</div><div><div class="fr">' + esc(L.typo(s.fr)) + '</div><div class="en">' + esc(s.en) + '</div><div class="tg">' + esc(L.typo(s.tags.join(' · '))) + '</div></div></div>').join('') +
      (p.x.length ? '<div class="x">' + p.x.map((x) => '<p>' + esc(L.typo(x)) + '</p>').join('') + '</div>' : '') +
      '</div><div class="ft"><span>À voix haute · Aide-mémoire</span><span>' + (p.r.length ? 'Voir aussi : pages ' + p.r.join(', ') + ' · ' : '') + p.n + ' / ' + D.AIDE.length + '</span></div></section>';
  };
  A.printHTML = function (o) {
    o = o || {};
    const fit = o.fit || D.PRINT_FIT || null, flow = o.flow !== false && !o.fixed;
    const nS = D.AIDE.reduce((a, p) => a + p.s.length, 0);
    const cover = '<section class="pg cover"><div><div class="bars">' + D.BRANCH_ORDER.map((b) => '<span style="background:' + HUE[b] + '"></span>').join('') + '</div></div>' +
      '<div><div class="m">À voix<br>haute</div></div><div><h2>Aide-mémoire, de A1 à C2</h2><p>' + D.AIDE.length + ' pages, ' + nS + ' phrases. Chaque page : la règle en quelques lignes, les six personnes, les marqueurs qui appellent le temps, puis des phrases où plusieurs points se rencontrent, avec leur traduction et leurs étiquettes. À lire à voix haute.</p>' +
      '<div class="key">' + ['A1–A2', 'B1', 'B2', 'C1', 'C2'].map((x, i) => '<span style="background:' + [TCOL.pres, TCOL.past, TCOL.cond, TCOL.subj, '#0c1a3c'][i] + '">' + x + '</span>').join('') + '</div></div></section>';
    const toc = '<section class="pg toc"><div class="in" style="--fs:9.4pt"><div class="hd" style="--b:#0c1a3c"><div><h1>Sommaire</h1></div></div>' +
      D.BRANCH_ORDER.map((b) => '<h3 style="color:' + HUE[b] + '">' + esc(D.BRANCHES[b].fr) + ' <small>' + esc(D.BRANCHES[b].en) + '</small></h3><ol>' + D.AIDE.filter((p) => p.b === b).map((p) => '<li><b style="color:' + HUE[b] + '">' + p.n + '</b>' + esc(L.typo(p.t)) + '<span>' + p.lv[0] + (p.lv[1] !== p.lv[0] ? '–' + p.lv[1] : '') + '</span></li>').join('') + '</ol>').join('') +
      '</div><div class="ft"><span>À voix haute · Aide-mémoire</span><span>Conjugaisons : lexique Lefff (LGPL-LR)</span></div></section>';
    return '<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><title>Aide-mémoire · À voix haute</title><style>' + (o.fontCss || '') + CSS + '</style></head><body>' +
      cover + toc + D.AIDE.map((p) => A.printPage(p, { fit: fit, flow: flow, fem: o.fem })).join('') + '</body></html>';
  };
})();
