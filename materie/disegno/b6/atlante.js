/* Disegno tecnico · laboratori del Blocco 6 (slide 5, p. 67–117): sezioni e tratteggio. Cinque strumenti:
 *  tavolo   – Tavolo da disegno: pezzo dato con la traccia A–A, si disegna la sezione e si tratteggia; confronto con quella calcolata
 *  piano    – il piano di taglio si sposta e la sezione cambia dal vivo; domanda: quale traccia dà questa sezione?
 *  giusta   – quattro disegni della stessa sezione, tre con gli errori tipici delle slide 70–74 e 106
 *  insieme  – complessivo in sezione: che cosa si tratteggia, che cosa resta bianco, tratteggi diversi tra pezzi a contatto
 *  prova    – perno con intaglio a V (esercizio 3 di una prova in itinere vera, più varianti): si prevede la sezione, poi si scopre
 * Verdetti calcolati dai pezzi in 3D; prove in tests/atlante_disegno_b6_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), P = g.DisPezzi || req('../core/pezzi.js'), F = g.DisFoglio || req('../core/foglio.js'), T = g.DisTavolo || req('../core/tavolo.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var h = U.h, X = [1, 0, 0], Z = [0, 0, 1], u = S.unione, m = S.meno, b = S.scatola, V = S._vec;

/* ================= sezione corrente di un pezzo ================= */
function conPiano(p, y) { return { id: p.id, nome: p.nome, dim: p.dim, solido: p.solido, senzaNervature: p.senzaNervature, sez: [[null, null, y]] }; }
function firma(R) { return R.linee.map(function (l) { return [l.a, l.b].map(function (q) { return q.map(function (x) { return Math.round(x * 10); }).join(); }).sort().join(';'); }).sort().join('|') + '#' + R.archi.map(function (c) { return c.c.concat([c.r, c.a0, c.a1]).map(function (x) { return Math.round(x * 10); }).join(); }).sort().join('|') + '#' + R.zone.map(function (z) { return Math.round(z.area / 5); }).sort().join(); }
/* domanda: quattro piani con sezioni tutte diverse, il primo è quello giusto */
function genPiano(p, rnd) {
 rnd = rnd || Math.random; var ys = [], y; for (y = 2.5; y < p.dim[1]; y += 5) ys.push(y); ys.sort(function () { return rnd() - 0.5; }); var out = [], fi = [];
 ys.forEach(function (y) { if (out.length === 4) return; var R = T.sezione(conPiano(p, y)), f = firma(R); if (R.curve.length || !R.zone.length || fi.indexOf(f) >= 0) return; fi.push(f); out.push(y); }); return out.length === 4 ? out : null;
}

/* ================= varianti sbagliate ================= */
/* sagoma: quadretti coperti dal pezzo dietro il piano */
function sagoma(p) { var A = T.maschera(p), s = p.solido, sup = S.superfici(s), M = new Uint8Array(A.n * A.m); for (var j = 0; j < A.m; j++) for (var i = 0; i < A.n; i++) { var x = A.b[0] + (i + 0.5) / 2, z = A.b[1] + (j + 0.5) / 2; if (x < 0 || x > p.dim[0] || z < 0 || z > p.dim[2]) continue; var y = 0; p.sez.forEach(function (t) { if ((t[0] === null || x > t[0]) && (t[1] === null || x < t[1])) y = t[2]; }); if (S.intervalli(s, sup, [x, 0, z], [0, 1, 0], y, p.dim[1] + 1).length) M[j * A.n + i] = 1; } return { b: A.b, n: A.n, m: A.m, M: M }; }
function area(Z) { var n = 0; for (var i = 0; i < Z.M.length; i++) n += Z.M[i]; return n / 4; }
function maschFn(A, B, f) { var M = new Uint8Array(A.M.length); for (var i = 0; i < M.length; i++) M[i] = f(A.M[i], B.M[i]) ? 1 : 0; return { b: A.b, n: A.n, m: A.m, M: M }; }
var PERCHE = {
 giusta: 'È quella giusta: tratteggio solo sul materiale tagliato e tutti gli spigoli in vista dietro il piano.',
 dietro: 'Mancano gli spigoli in vista dietro il piano di taglio (slide 70–71).',
 pieno: 'I vuoti sono tratteggiati: fori e cave non contengono materiale da tagliare.',
 vuoti: 'Il tratteggio è al contrario: sta sui vuoti e non sul materiale tagliato.',
 nervatura: 'La nervatura è tratteggiata: tagliata per il lungo resta bianca (slide 106).',
 specchio: 'È specchiata: non rispetta il verso delle frecce (slide 72).',
 esterna: 'È la vista esterna: il piano di taglio non è stato applicato.'
};
/* quattro disegni { k, linee, archi, campo } della stessa sezione: il primo è giusto */
function genGiusta(p, rnd) {
 rnd = rnd || Math.random; var R = T.sezione(p), A = T.maschera(p), G = sagoma(p), dis = [], s = p.senzaNervature || p.solido;
 function mat(x, z) { return p.sez.some(function (t) { return (t[0] === null || x > t[0]) && (t[1] === null || x < t[1]) && s.dentro([x, t[2] + 1e-4, z]); }); }
 dis.push({ k: 'giusta', linee: R.linee, archi: R.archi, campo: A });
 // solo i contorni del materiale tagliato
 var L = R.linee.map(function (l) { var d = [l.b[0] - l.a[0], l.b[1] - l.a[1]], q = Math.hypot(d[0], d[1]), n = Math.max(1, Math.round(q)), out = [], ini = null; for (var i = 0; i <= n; i++) { var t = (i + 0.5) / n, x = l.a[0] + t * d[0], z = l.a[1] + t * d[1], e = i < n && mat(x - d[1] / q * 0.2, z + d[0] / q * 0.2) !== mat(x + d[1] / q * 0.2, z - d[0] / q * 0.2); if (e && ini === null) ini = i; if (!e && ini !== null) { out.push({ a: [l.a[0] + d[0] * ini / n, l.a[1] + d[1] * ini / n], b: [l.a[0] + d[0] * i / n, l.a[1] + d[1] * i / n], tipo: 'v' }); ini = null; } } return out; }).reduce(function (a, c) { return a.concat(c); }, []);
 function lung(q) { return q.reduce(function (t, l) { return t + Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]); }, 0); }
 var alt = []; if (lung(R.linee) - lung(L) > 8) alt.push({ k: 'dietro', linee: L, archi: [], campo: A });
 var vu = maschFn(A, G, function (a, q) { return q && !a; }); if (area(vu) > 40) { alt.push({ k: 'pieno', linee: R.linee, archi: R.archi, campo: G }); alt.push({ k: 'vuoti', linee: R.linee, archi: R.archi, campo: vu }); }
 if (p.senzaNervature) alt.unshift({ k: 'nervatura', linee: R.linee.filter(function (l) { var d = [l.b[0] - l.a[0], l.b[1] - l.a[1]], q = Math.hypot(d[0], d[1]), x = (l.a[0] + l.b[0]) / 2, z = (l.a[1] + l.b[1]) / 2, y = p.sez[0][2] + 1e-4; return !(p.solido.dentro([x - d[1] / q * 0.2, y, z + d[0] / q * 0.2]) && p.solido.dentro([x + d[1] / q * 0.2, y, z - d[0] / q * 0.2])); }), archi: R.archi, campo: T.maschera({ dim: p.dim, sez: p.sez, solido: p.solido }) });
 var W = p.dim[0], sp = { k: 'specchio', linee: R.linee.map(function (l) { return { a: [W - l.a[0], l.a[1]], b: [W - l.b[0], l.b[1]], tipo: 'v' }; }), archi: R.archi.map(function (c) { return { c: [W - c.c[0], c.c[1]], r: c.r, a0: Math.PI - c.a1, a1: Math.PI - c.a0, intero: c.intero, tipo: 'v' }; }), campo: { b: A.b, n: A.n, m: A.m, M: A.M.map(function (_, i) { return A.M[i - i % A.n + A.n - 1 - i % A.n]; }) } };
 if (area(maschFn(A, sp.campo, function (a, q) { return a !== q; })) > 30) alt.push(sp);
 var E = S.vista(p.solido, 'A', { senzaAssi: true }); if (!E.curve.length) alt.push({ k: 'esterna', linee: E.linee, archi: E.archi, campo: null });
 var primo = p.senzaNervature ? alt.splice(0, 1) : [], altri = alt.sort(function () { return rnd() - 0.5; }); dis = dis.concat(primo, altri).slice(0, 4); return dis.length === 4 ? dis : null;
}
function figura(d, dim) { var s = ''; if (d.campo) T.righeCampo(d.campo).forEach(function (r) { s += F.linea(r[0], r[1], 'f', [0, 0]); }); s += F.vista({ linee: d.linee, archi: d.archi, curve: [] }, [0, 0]); var k = Math.max(dim[0], dim[2]); return F.svg(s, [dim[0] / 2 - k / 2, dim[2] / 2 - k / 2, dim[0] / 2 + k / 2, dim[2] / 2 + k / 2], 5, 'style="display:block;width:100%"'); }

/* ================= complessivi: pezzi inventati, tagliati dal piano y = 0 ================= */
function cz(x, z, r, a) { return S.cilindro([x, 0, z], Z, r, a); } function cx(x, z, r, a) { return S.cilindro([x, 0, z], X, r, a); }
var INSIEMI = [
 { id: 'bullone', nome: 'Due piastre con bullone', fa: function () { return [
  { nome: 'piastra inferiore', solido: m(b(0, -30, 0, 90, 60, 20), cz(45, -1, 9, 22)) }, { nome: 'piastra superiore', solido: m(b(0, -30, 20, 90, 60, 15), cz(45, 19, 9, 17)) },
  { nome: 'vite', intero: 'gli organi filettati non si sezionano per il lungo', solido: u(cz(45, -10, 15, 10), cz(45, 0, 8, 56)) }, { nome: 'rosetta', intero: 'rosette e rondelle sono elementi unificati e non si sezionano', solido: m(cz(45, 35, 17, 3), cz(45, 34, 9, 5)) }, { nome: 'dado', intero: 'i dadi sono elementi unificati e non si sezionano', solido: m(cz(45, 38, 15, 13), cz(45, 37, 8, 15)) }]; } },
 { id: 'albero', nome: 'Albero su boccola', fa: function () { return [
  { nome: 'supporto', solido: m(u(b(10, -30, 0, 50, 60, 70), b(0, -30, 0, 70, 60, 12)), cx(9, 40, 20, 52)) }, { nome: 'boccola', solido: m(u(cx(10, 40, 20, 50), cx(4, 40, 26, 6)), cx(3, 40, 12, 58)) },
  { nome: 'anello distanziale', solido: m(cx(60, 40, 20, 10), cx(59, 40, 12, 12)) }, { nome: 'albero', intero: 'gli alberi pieni non si sezionano per il lungo', solido: u(cx(-15, 40, 12, 105), cx(70, 40, 18, 8)) }]; } },
 { id: 'perno', nome: 'Forcella con perno', fa: function () { return [
  { nome: 'forcella', solido: m(b(0, -20, 0, 75, 40, 50), b(-1, -21, 15, 51, 42, 20), cz(25, -1, 8, 52)) }, { nome: 'tirante', solido: m(b(-45, -14, 16, 88, 28, 18), cz(25, 15, 13, 20)) },
  { nome: 'boccola', solido: m(cz(25, 16, 13, 18), cz(25, 15, 8, 20)) }, { nome: 'perno', intero: 'perni e spine non si sezionano per il lungo', solido: u(cz(25, -8, 8, 58), cz(25, 50, 13, 7)) }]; } },
 { id: 'linguetta', nome: 'Mozzo con linguetta', fa: function () { return [
  { nome: 'mozzo', solido: m(u(cx(10, 35, 25, 50), cx(28, 35, 35, 14)), cx(9, 35, 14, 52), b(9, -4, 44, 52, 8, 9)) }, { nome: 'linguetta', intero: 'chiavette e linguette non si sezionano per il lungo', solido: b(18, -4, 44, 34, 8, 8) },
  { nome: 'albero', intero: 'gli alberi non si sezionano per il lungo: si apre solo una sezione parziale attorno alla sede', solido: m(u(cx(-10, 35, 14, 78), cx(-10, 35, 20, 20)), b(18, -4, 44, 34, 8, 8)) }]; } }
];
INSIEMI.forEach(function (q) { var c = null; Object.defineProperty(q, 'pezzi', { get: function () { return c || (c = q.fa()); } }); });
/* pezzi a contatto nel piano di taglio (almeno 3 mm di bordo comune) */
function contatti(pz) {
 var n = pz.length, C = [], i, j; for (i = 0; i < n; i++) C.push(pz.map(function () { return 0; }));
 function chi(x, z) { for (var k = 0; k < n; k++) if (pz[k].solido.dentro([x, 1e-4, z])) return k; return -1; }
 var B = pz.reduce(function (a, p) { var q = p.solido.box; return [Math.min(a[0], q[0][0]), Math.min(a[1], q[0][2]), Math.max(a[2], q[1][0]), Math.max(a[3], q[1][2])]; }, [1e9, 1e9, -1e9, -1e9]), prima = [];
 for (var z = B[1] + 0.25; z < B[3]; z += 0.5) { var riga = []; j = -1; for (var x = B[0] + 0.25; x < B[2]; x += 0.5) { var k = chi(x, z), s = prima[riga.length]; if (k >= 0 && j >= 0 && j !== k) { C[j][k]++; C[k][j]++; } if (k >= 0 && s >= 0 && s !== undefined && s !== k) { C[s][k]++; C[k][s]++; } riga.push(k); j = k; } prima = riga; }
 return C.map(function (r) { return r.map(function (v) { return v >= 6; }); });
}
/* scelta per pezzo: '' | '45' | '135' | '45f'; restituisce gli errori in parole */
function correggiInsieme(q, sc) {
 var pz = q.pezzi, C = contatti(pz), e = []; pz.forEach(function (p, i) { if (p.intero && sc[i]) e.push(p.nome[0].toUpperCase() + p.nome.slice(1) + ': va lasciato bianco, ' + p.intero + '.'); if (!p.intero && !sc[i]) e.push(p.nome[0].toUpperCase() + p.nome.slice(1) + ': è tagliato dal piano, va tratteggiato.'); });
 pz.forEach(function (p, i) { for (var j = i + 1; j < pz.length; j++) if (C[i][j] && sc[i] && sc[i] === sc[j] && !p.intero && !pz[j].intero) e.push(p.nome[0].toUpperCase() + p.nome.slice(1) + ' e ' + pz[j].nome + ' si toccano: serve un tratteggio diverso per inclinazione o passo.'); }); return e;
}
var TRATTI = { '45': { ang: 45, passo: 3 }, '135': { ang: 135, passo: 3 }, '45f': { ang: 45, passo: 1.7 } };

/* ================= interfacce ================= */
function toolTavolo(el, opts) {
 el.appendChild(h('div', { class: 'nt', style: 'margin:0 0 10px', text: 'Disegna la sezione A–A al posto della vista di fronte: contorni, spigoli in vista dietro il piano, assi, poi ▨ Tratteggio dentro le zone tagliate. Un quadretto = 5 mm.' }));
 var n = 0; return T.monta(el, { sez: true, dati: opts.dati, onEsito: function (ok) { if (opts.onResult) opts.onResult('atlas-b6-tavolo-' + (++n), ok); } });
}
function pezzoSez(ok, liv) { for (var i = 0; i < 120; i++) { var p = Math.random() < 0.5 ? U.pick(P.sezioni) : P.casualeSez(U.rnd(1, 9999), liv || U.rnd(1, 3)); if (ok(p)) return p; } return P.sezioni[3]; }
function toolPiano(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = U.esitoFn('b6', st, opts), cv = h('canvas', { class: 'tred' }), tre = null, fo = h('div', { class: 'carta' }), q = h('div', {}), y = 0, p = null, attesa = null;
 var ELENCO = P.tutti.filter(function (z) { return ['cavacieca', 'squadraforata', 'supporto', 'spallato', 'staffa', 'cavecrociate', 'nervatura'].indexOf(z.id) >= 0; }).concat(P.sezioni.filter(function (z) { return z.id === 's-scatola' || z.id === 's-cava'; }));
 var sel = U.selettore(ELENCO.map(function (z) { return [z.id, z.nome]; }), 's-scatola', function (v) { st.ex = null; st.esito = null; metti(P.trova(v)); }), cur = null, cb = h('div', {});
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Il piano si sposta, la sezione cambia' }), fo, h('div', { class: 'riga' }, [h('label', { text: 'Pezzo' }), sel]), cb]), h('div', { class: 'pan' }, [cv, h('div', { class: 'nt', text: 'In arancio il materiale tagliato. Trascina per girare.' }), q])])]));
 function metti(z) { p = z; y = p.dim[1] / 2; cb.innerHTML = ''; cur = U.cursore('Profondità del piano', 0.5, p.dim[1] - 0.5, 0.5, y, 'mm', function (v) { y = v; clearTimeout(attesa); attesa = setTimeout(upd, 15); }); cb.appendChild(cur); if (!tre) tre = F.gira3D(cv, p.solido, { az: 0.45, el: 0.4 }); upd(); }
 function nuova() { var f = null, z; for (var i = 0; !f && i < 40; i++) { z = U.pick(ELENCO); f = genPiano(z); } p = z; var o = U.mescola([0, 1, 2, 3]); st.ex = { tool: 'piano', ys: o.map(function (i) { return f[i]; }), ok: o.indexOf(0) }; st.esito = null; st.scelta = undefined; metti(p); }
 function upd() {
  var e = st.ex, cop = e && !st.esito, yy = e ? e.ys[e.ok] : y, z = conPiano(p, yy), R = T.sezione(z), o = F.posti(p.dim), s = F.vista(R, [0, 0]) + F.vista(S.vista(p.solido, 'B'), o.B, { nascoste: true }), W = p.dim[0];
  cb.style.display = e ? 'none' : ''; sel.value = p.id;
  if (!e) s += T.traccia(z, o.B).svg; else e.ys.forEach(function (v, i) { var col = st.esito ? (i === e.ok ? '#12854a' : i === st.scelta ? '#e8590c' : '#9aa0ad') : '#1c62d1'; s += F.linea([-7, v], [W + 7, v], 'a', o.B, col) + '<text x="' + (W + 9) + '" y="' + (-(o.B[1] + v) + 1.6) + '" font-size="5" fill="' + col + '">' + (i + 1) + '</text>'; });
  s += '<text x="0" y="' + (-p.dim[2] - 4) + '" font-size="4.5" fill="#1b2233">' + (e ? 'sezione da riconoscere' : 'A–A') + '</text>';
  fo.innerHTML = F.svg(s, [-9, o.B[1] - 5, W + 9, p.dim[2] + 8], 6);
  var sol = cop ? p.solido : S.taglia(p.solido, 'A', { tratti: z.sez }); tre.solido(sol);
  q.innerHTML = ''; q.appendChild(h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:12px' }));
  if (e) { q.appendChild(h('div', { style: 'font-size:16px;margin-bottom:6px', text: 'Quale piano, visto dall\'alto, dà la sezione disegnata sopra?' })); e.ys.forEach(function (v, i) { var bt = h('button', { class: 'eb', text: 'Piano ' + (i + 1), onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === e.ok }; esito(i === e.ok); upd(); } }); q.appendChild(bt); });
   if (st.esito) q.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto: il 3D ora mostra il taglio' : '❌ Era il piano ' + (e.ok + 1) + ': il 3D ora mostra il taglio' })); }
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: e ? 'Altra domanda' : 'Quale piano è?', onclick: nuova }), e ? h('button', { class: 'eb', text: 'Torna a spostare il piano', onclick: function () { st.ex = null; st.esito = null; upd(); } }) : null, h('span', { class: 'nt', text: st.punti.tot ? ' Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 metti(P.trova('s-scatola'));
}
function toolGiusta(el, opts) {
 T.stile(); var st = U.nuovoStato(), esito = U.esitoFn('b6', st, opts), fo = h('div', { class: 'carta' }), cv = h('canvas', { class: 'tred' }), box = h('div', { style: 'display:none;margin-top:8px' }, [cv]), tre = null, q = h('div', {});
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Il pezzo e la traccia A–A' }), fo, box]), h('div', { class: 'pan' }, [q])])]));
 function nuova() { var f = null, p; while (!f) { p = pezzoSez(function (z) { return z.modo !== 'semi' && T.adattoSez(z); }); f = genGiusta(p); } var o = U.mescola([0, 1, 2, 3]); st.ex = { tool: 'giusta', p: p, fig: o.map(function (i) { return f[i]; }), ok: o.indexOf(0) }; st.esito = null; st.scelta = undefined; upd(); }
 function upd() {
  var e = st.ex, p = e.p, tr = T.traccia(p, [0, 0]), cp = F.campo(p.dim, 'C', [p.dim[0] + p.dim[1] + 24, 0]);
  fo.innerHTML = F.svg(F.vista(S.vista(p.solido, 'B'), [0, 0]) + tr.svg + F.vista(S.vista(p.solido, 'C'), [cp[2], 0]) + '<text x="0" y="8" font-size="4" fill="#5a6480">dall\'alto</text><text x="' + cp[0] + '" y="8" font-size="4" fill="#5a6480">da sinistra</text>', [-13, -4, cp[2] + 3, Math.max(p.dim[1], p.dim[2]) + 3], 6);
  q.innerHTML = ''; q.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: 'Quale disegno è la sezione A–A corretta?' })); var gr = h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' });
  e.fig.forEach(function (d, i) { var col = st.esito ? (i === e.ok ? 'var(--ok)' : i === st.scelta ? 'var(--rv)' : 'transparent') : 'transparent'; gr.appendChild(h('button', { class: 'carta', 'aria-label': 'disegno ' + (i + 1), style: 'padding:0;border:3px solid ' + col + ';cursor:pointer;border-radius:10px;font:inherit;text-align:left;vertical-align:top', html: figura(d, p.dim) + (st.esito ? '<div style="color:#1b2233;font-size:13px;line-height:1.35;padding:2px 8px 8px">' + PERCHE[d.k] + '</div>' : ''), onclick: function () { if (st.esito) return; st.scelta = i; st.esito = { ok: i === e.ok }; esito(i === e.ok); upd(); } })); }); q.appendChild(gr);
  box.style.display = st.esito ? '' : 'none';
  if (st.esito) { q.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto: leggi il motivo sotto ogni disegno' })); var t = S.taglia(p.solido, 'A', { tratti: p.sez }); if (!tre) tre = F.gira3D(cv, t, { az: 0.45, el: 0.4 }); tre.solido(t); }
  q.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altro pezzo', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}
function toolInsieme(el, opts) {
 T.stile(); var st = { q: INSIEMI[0], sc: {}, esito: null, n: 0, primo: true }, fo = h('div', { class: 'carta', 'data-altrove': 'il tratteggio di ogni pezzo si sceglie anche dai menu accanto' }), q = h('div', {});
 var sel = U.selettore(INSIEMI.map(function (x) { return [x.id, x.nome]; }), 'bullone', function (v) { st.q = INSIEMI.filter(function (x) { return x.id === v; })[0]; st.sc = {}; st.esito = null; st.primo = true; upd(); });
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Tratteggia il complessivo' }), fo, h('div', { class: 'nt', text: 'Il piano passa per l\'asse. Clicca un pezzo per cambiare il tratteggio: bianco, 45°, 135°, 45° più fitto.' })]), h('div', { class: 'pan' }, [h('div', { class: 'riga' }, [h('label', { text: 'Complessivo', style: 'min-width:0' }), sel]), q])])]));
 function upd() {
  var pz = st.q.pezzi, R = S.vista(pz.map(function (p, i) { return { solido: p.solido, nome: String(i), intero: !st.sc[i], tratteggio: TRATTI[st.sc[i]] || TRATTI['45'] }; }), 'A', { sezione: { tratti: [[null, null, 0]] } }), nudi = S.vista(pz.map(function (p) { return { solido: p.solido, intero: !!p.intero }; }), 'A', { sezione: { tratti: [[null, null, 0]] }, soloVisibili: true });
  nudi.tratteggi = R.tratteggi; var s = F.vista(nudi, [0, 0], { nascoste: false }), bx = nudi.box; fo.innerHTML = F.svg(s, bx, 9); var svg = fo.firstChild; svg.style.cursor = 'pointer';
  svg.addEventListener('click', function (e) { var a = svg.getScreenCTM(); if (!a) return; var c = new DOMPoint(e.clientX, e.clientY).matrixTransform(a.inverse()), k = -1; pz.forEach(function (p, i) { if (p.solido.dentro([c.x, 1e-4, -c.y])) k = i; }); if (k < 0) return; var O = ['', '45', '135', '45f']; st.sc[k] = O[(O.indexOf(st.sc[k] || '') + 1) % 4]; st.esito = null; st.ult = k; upd(); });
  q.innerHTML = ''; pz.forEach(function (p, i) { q.appendChild(h('div', { class: 'riga' }, [h('label', { text: p.nome }), U.selettore([['', 'bianco'], ['45', '45°'], ['135', '135°'], ['45f', '45° fitto']], st.sc[i] || '', function (v) { st.sc[i] = v; st.esito = null; upd(); })])); });
  q.appendChild(h('button', { class: 'eb prim', style: 'margin-top:8px', text: 'Verifica', onclick: function () { st.esito = correggiInsieme(st.q, st.sc); if (st.primo) { st.primo = false; if (opts.onResult) opts.onResult('atlas-b6-insieme-' + (++st.n), !st.esito.length); } upd(); } }));
  if (st.esito) { q.appendChild(h('div', { class: 'fbk ' + (st.esito.length ? 'no' : 'si'), text: st.esito.length ? '❌ Da correggere' : '✅ Tratteggio giusto' })); if (st.esito.length) q.appendChild(h('ul', { class: 'com' }, st.esito.map(function (x) { return h('li', { text: x }); }))); else q.appendChild(h('ul', { class: 'com' }, pz.filter(function (p) { return p.intero; }).map(function (p) { return h('li', { text: p.nome[0].toUpperCase() + p.nome.slice(1) + ' in bianco: ' + p.intero + '.' }); }))); }
 }
 upd();
}

/* ================= perno con intaglio a V (90°) e gola, asse Z; il piano A–A è x = 0 e si guarda da sinistra ================= */
var VERA = { D: 36, d: 22, H: 70, h: 46, prof: 13, g: 3, hg: 1.5, sm: 1.5 };
function perno(q) {
 var R = q.D / 2, r = q.d / 2, f = q.H - q.prof, w = q.g / 2 + q.prof - q.hg, y = q.hg + f;
 var solido = m(u(S.cono([0, 0, 0], Z, r - q.sm, r, q.sm), cz(0, q.sm, r, q.h - q.sm), cz(0, q.h, R, q.H - q.h)), S.prisma([[-q.g / 2, f], [q.g / 2, f], [q.g / 2, y], [w + 1, q.H + 1], [-w - 1, q.H + 1], [-q.g / 2, y]], 'y', -R - 5, R + 5));
 return { q: q, solido: solido, fondo: f, mezzaV: w, riga: 2 * Math.sqrt(R * R - w * w), rigaGola: 2 * Math.sqrt(R * R - q.g * q.g / 4), quotaGola: y };
}
function varPerno(rnd) {
 rnd = rnd || Math.random; function k(a) { return a[Math.floor(rnd() * a.length)]; }
 var D = k([36, 40, 44, 50]), H = k([60, 70, 80]), testa = k([24, 26, 30]); return { D: D, d: k([20, 22, 26]), H: H, h: H - testa, prof: k([10, 12, 13, 15]), g: k([3, 4]), hg: k([1.5, 2]), sm: k([1.5, 2]) };
}
function mm(x) { return String(Math.round(x * 10) / 10).replace('.', ',') + ' mm'; }
function domandePerno(p) {
 var q = p.q; return [
  { t: 'Fino a che altezza arriva il tratteggio?', o: [mm(p.fondo), mm(q.H), mm(p.quotaGola), mm(q.h)], p: 'Il piano corre lungo il fondo della gola: ' + mm(q.H) + ' − ' + mm(q.prof) + ' = ' + mm(p.fondo) + '.' },
  { t: 'Che cosa si vede sopra il tratteggio?', o: ['Il fianco dell\'intaglio, bianco', 'Niente, il foglio resta vuoto', 'Altro materiale tratteggiato', 'La V dell\'intaglio a tratti'], p: 'Dietro il piano resta metà della testa: si vede il fianco inclinato, che non è tagliato.' },
  { t: 'Quanto è lunga la riga in cima?', o: [mm(p.riga), mm(q.D), mm(2 * p.mezzaV), mm(p.rigaGola)], p: 'In cima l\'intaglio dista ' + mm(p.mezzaV) + ' dall\'asse: la corda del cerchio è 2 · √(' + String(q.D / 2) + '² − ' + String(p.mezzaV).replace('.', ',') + '²) = ' + mm(p.riga) + '.' },
  { t: 'Che linee sono i due lati del fianco inclinato?', o: ['Archi di ellisse', 'Segmenti verticali', 'Segmenti a 45°', 'Archi di cerchio'], p: 'Un piano inclinato taglia un cilindro secondo un\'ellisse. A mano si trova qualche punto e si raccorda.' }];
}
function toolProva(el, opts) {
 T.stile(); var st = { n: 0 }, fo = h('div', { class: 'carta' }), q = h('div', {}), cv = h('canvas', { class: 'tred' }), box = h('div', { style: 'display:none;margin-top:8px' }, [cv]), tre = null, p, D, ris, esito;
 el.appendChild(h('div', { class: 'fis dis' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Perno con intaglio a V' }), fo, box]), h('div', { class: 'pan' }, [q])])]));
 function metti(v) { p = perno(v); D = domandePerno(p).map(function (d) { return { d: d, ord: U.mescola([0, 1, 2, 3]) }; }); ris = {}; esito = null; st.vera = v === VERA; upd(); }
 function upd() {
  var v = p.q, R = v.D / 2, dx = v.D + 26, A = S.vista(p.solido, 'A'), s = F.vista(A, [0, 0], { nascoste: false });
  s += F.linea([0, v.H + 3], [0, v.H + 10], 'v', [0, 0]) + F.linea([0, -10], [0, -3], 'v', [0, 0]);
  [[v.H + 8], [-8]].forEach(function (c) { var y = c[0]; s += F.linea([-11, y], [-3, y], 'v', [0, 0]) + '<path d="M0 ' + (-y) + 'l-4 -1.2v2.4z" fill="#1b2233"/><text x="-15.5" y="' + (-y + 1.6) + '" font-size="4.5" fill="#1b2233">A</text>'; });
  if (esito) s += F.vista(S.vista(p.solido, 'C', { sezione: { tratti: [[null, null, 0]] } }), [dx, 0], { nascoste: false }) + '<text x="' + (dx - 5) + '" y="' + (-v.H - 7) + '" font-size="4.5" fill="#1b2233">A–A</text>';
  else s += '<rect x="' + (dx - R - 2) + '" y="' + (-v.H - 2) + '" width="' + (v.D + 4) + '" height="' + (v.H + 4) + '" fill="none" stroke="#9aa0ad" stroke-width=".3" stroke-dasharray="2 1.5"/><text x="' + dx + '" y="' + (-v.H / 2) + '" font-size="4" text-anchor="middle" fill="#5a6480">sezione A–A: ?</text>';
  fo.innerHTML = F.svg(s, [-R - 4, -12, dx + R + 4, v.H + 13], 6);
  q.innerHTML = ''; q.appendChild(h('div', { class: 'nt', text: st.vera ? 'Pezzo dell\'esercizio 3 di una prova in itinere vera (file "Esempio prova in itinere").' : 'Variante con altre misure.' }));
  q.appendChild(h('div', { style: 'margin:6px 0 10px', text: 'Testa ⌀' + v.D + ', gambo ⌀' + v.d + ' lungo ' + mm(v.h) + ', altezza totale ' + mm(v.H) + '. Intaglio a V di 90° profondo ' + mm(v.prof) + ' in tutto, con gola larga ' + mm(v.g) + ' e profonda ' + mm(v.hg) + '. Smusso ' + mm(v.sm).replace(' mm', '') + ' × 45°. Disegna prima la sezione su carta, poi rispondi.' }));
  D.forEach(function (x, i) {
   var se = U.selettore([['', 'scegli…']].concat(x.ord.map(function (k) { return [String(k), x.d.o[k]]; })), ris[i] === undefined ? '' : String(ris[i]), function (w) { ris[i] = w === '' ? undefined : +w; }); se.setAttribute('aria-label', x.d.t); if (esito) se.disabled = true;
   q.appendChild(h('div', { style: 'margin-bottom:10px' }, [h('div', { text: (i + 1) + '. ' + x.d.t }), se, esito ? h('div', { class: 'fbk ' + (ris[i] === 0 ? 'si' : 'no'), text: (ris[i] === 0 ? '✅ ' : '❌ ' + x.d.o[0] + '. ') + x.d.p }) : null]));
  });
  box.style.display = esito ? '' : 'none'; if (esito) { var t = S.taglia(p.solido, 'C', { tratti: [[null, null, 0]] }); if (!tre) tre = F.gira3D(cv, t, { az: 1.15, el: 0.35 }); tre.solido(t); }
  var msg = h('span', { class: 'nt', style: 'margin-left:8px' });
  q.appendChild(h('div', {}, [esito ? null : h('button', { class: 'eb prim', text: 'Verifica e mostra la sezione', onclick: function () { if (D.some(function (_, i) { return ris[i] === undefined; })) { msg.textContent = 'Rispondi a tutte e quattro.'; return; } esito = true; if (opts.onResult) opts.onResult('atlas-b6-prova-' + (++st.n), D.every(function (_, i) { return ris[i] === 0; })); upd(); } }),
   h('button', { class: 'eb', text: 'Altre misure', onclick: function () { metti(varPerno()); } }), st.vera ? null : h('button', { class: 'eb', text: 'Misure della prova vera', onclick: function () { metti(VERA); } }), msg]));
 }
 metti(VERA);
}

var TOOLS = [
 { id: 'tavolo', title: 'Tavolo da disegno: la sezione', units: ['d5-10', 'd5-16', 'd5-12', 'd5-11'], largo: true, desc: 'Disegna la sezione A–A e tratteggia: il sito controlla linee, assi e zone tagliate' },
 { id: 'piano', title: 'Sposta il piano di taglio', units: ['d5-9'] },
 { id: 'giusta', title: 'Qual è la sezione giusta?', units: ['d5-10', 'd5-15'] },
 { id: 'insieme', title: 'Tratteggia il complessivo', units: ['d5-15', 'd5-16'] },
 { id: 'prova', title: 'Prova vera: perno con intaglio', units: ['d5-10'] }
];
var FN = { tavolo: toolTavolo, piano: toolPiano, giusta: toolGiusta, insieme: toolInsieme, prova: toolProva };
g.AtlasDisB6 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolTavolo)(a, opts); g.DisBanco.sistema(a); },
 _core: { conPiano: conPiano, firma: firma, genPiano: genPiano, sagoma: sagoma, area: area, genGiusta: genGiusta, PERCHE: PERCHE, INSIEMI: INSIEMI, contatti: contatti, correggiInsieme: correggiInsieme, VERA: VERA, perno: perno, varPerno: varPerno, domandePerno: domandePerno, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasDisB6;
})(typeof window !== 'undefined' ? window : globalThis);
