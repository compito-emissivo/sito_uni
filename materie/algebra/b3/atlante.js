/* Algebra lineare · Blocco 3 · Laboratori: Vettori nello spazio (V3) e Rette e piani (V4).
 * Qui stanno i generatori di domande, la correzione delle risposte scritte e l'elenco degli strumenti: tutto esatto con AlgCore.
 * L'interfaccia sta in lab_vettori.js e lab_rette.js (base comune js/lab, core/banco.js, core/spazio.js).
 * Esiti: opts.onResult('atlas-b3-<tool>-<n>', ok); <tool> è uno dei tool nascosti qui sotto, così un errore rimette
 * "da rivedere" proprio l'argomento della domanda. Test: tests/atlante_algebra_b3_test.js, lab_vettori_b3_test.js, lab_rette_b3_test.js. */
(function (g) {
'use strict';
var C = g.AlgCore || (typeof require !== 'undefined' ? require('../core/esatto.js') : null);
var V = C.V;
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function rv(k, a, b) { var o = []; for (var i = 0; i < (k || 3); i++) o.push(rnd(a === undefined ? -3 : a, b === undefined ? 3 : b)); return o; }
function rvNZ(a, b) { var v; do { v = rv(3, a, b); } while (!v[0] && !v[1] && !v[2]); return v; }
function fq(x) { return C.str(x).replace('-', '−'); }
function fv(v) { return '(' + v.map(fq).join(', ') + ')'; }
function fsq(sq) { return C.strSqrt(sq); }
function gradi(x) { return (Math.round(x * 10) / 10).toString().replace('.', ',') + '°'; }
function angTesto(c2, segno, gr) { var n = C.angoloNotevole(c2, segno); return n !== null ? n + '°' : '≈ ' + gradi(gr); }

/* ---------- verifiche delle risposte scritte (pure, testate) ---------- */
function verificaNumero(txt, atteso) { var x = C.parseQ(txt); if (!x) return { ok: false, msg: 'Scrivi un numero (anche frazione, es. −3/4).' }; return { ok: C.eq(x, atteso) }; }
function verificaVettore(txt, atteso) { var x = C.parseVettore(txt, atteso.length); if (!x) return { ok: false, msg: 'Scrivi ' + atteso.length + ' coordinate, es. (1, −2, 3/4), 1 −2 3/4 (con gli spazi) oppure 5/9(2, 2, 1).' }; return { ok: C.veq(x, atteso) }; }
function verificaRadicale(txt, sqAtteso, segno) { var x = C.parseRadicale(txt); if (!x) return { ok: false, msg: 'Scrivi un numero, anche con radici: 3, 2/3, √2, 2√3/3, 20/√29.' }; return { ok: C.eq(x.sq, sqAtteso) && x.s === (segno === undefined ? (C.isZ(sqAtteso) ? 0 : 1) : segno) }; }
function verificaPiano(txt, atteso) { var p = C.parsePiano(txt); if (!p) return { ok: false, msg: 'Scrivi un\'equazione come 2x − y + 3z = 4.' }; return { ok: C.stessoPiano(p, atteso) }; }
function verificaRettaCart(t1, t2, r) { // due equazioni cartesiane che descrivono esattamente la retta r
 var p1 = C.parsePiano(t1), p2 = C.parsePiano(t2); if (!p1 || !p2) return { ok: false, msg: 'Scrivi due equazioni come x − 3y = −5.' };
 if (C.proporzionali(p1.n, p2.n)) return { ok: false, msg: 'Le due equazioni descrivono piani paralleli o uguali: non bastano per una retta.' };
 return { ok: C.suPiano(r.P, p1) && C.suPiano(r.P, p2) && C.isZ(C.dot(p1.n, r.v)) && C.isZ(C.dot(p2.n, r.v)) };
}

/* ---------- generatori di esercizi (dati interi piccoli, risposte esatte) ---------- */
var ANG_NOT = [0, 30, 45, 60, 90, 120, 135, 150, 180];
function genVettori(tipo) {
 var u, v, k = 0;
 if (tipo === 'ang') { // coppie con angolo notevole, non banale
  do { u = rvNZ(-2, 2); v = rvNZ(-2, 2); k++; } while ((C.angoloNotevole(C.cos2(V(u), V(v)), C.sgn(C.dot(V(u), V(v)))) === null || C.proporzionali(V(u), V(v)) && Math.random() < 0.8) && k < 500);
 } else if (tipo === 'proj') { u = rv(3, -3, 4); do { v = rvNZ(-2, 2); } while (C.isNull(V(v))); }
 else { u = rvNZ(-3, 3); v = rvNZ(-3, 3); if (tipo === 'cross' || tipo === 'area') while (C.proporzionali(V(u), V(v))) v = rvNZ(-3, 3); }
 u = V(u); v = V(v);
 var e = { tipo: tipo, u: u, v: v };
 if (tipo === 'segno') { var s = C.sgn(C.dot(u, v)); e.testo = 'Guarda u e v nel disegno: il prodotto scalare ⟨u, v⟩ è positivo, nullo o negativo?'; e.opz = ['positivo (angolo acuto)', 'nullo (angolo retto)', 'negativo (angolo ottuso)']; e.ok = s > 0 ? 0 : s === 0 ? 1 : 2; e.tool = 'vang'; e.sol = '⟨u, v⟩ = ' + fq(C.dot(u, v)); }
 if (tipo === 'scal') { e.testo = 'Calcola ⟨u, v⟩.'; e.att = C.dot(u, v); e.forma = 'numero'; e.tool = 'vscal'; e.sol = fq(e.att); }
 if (tipo === 'ang') { var c2 = C.cos2(u, v), sg = C.sgn(C.dot(u, v)); e.testo = 'Che angolo formano u e v?'; e.opz = ANG_NOT.map(function (x) { return x + '°'; }); e.ok = ANG_NOT.indexOf(C.angoloNotevole(c2, sg)); e.tool = 'vang'; e.sol = 'cos θ = ' + C.strCos(u, v) + ' → θ = ' + C.angoloNotevole(c2, sg) + '°'; }
 if (tipo === 'proj') { e.testo = 'Calcola la proiezione ortogonale di u sulla retta generata da v.'; e.att = C.proj(u, v); e.forma = 'vettore'; e.tool = 'vproj'; e.sol = '⟨u, v⟩/‖v‖² · v = ' + fq(C.dot(u, v)) + '/' + fq(C.norm2(v)) + ' · ' + fv(v) + ' = ' + fv(e.att); }
 if (tipo === 'cross') { e.testo = 'Calcola u × v.'; e.att = C.cross(u, v); e.forma = 'vettore'; e.tool = 'vcross'; e.sol = fv(e.att); }
 if (tipo === 'area') { e.testo = 'Area del parallelogramma di lati u e v (puoi scrivere radici: √46, 2√3…).'; e.att = C.norm2(C.cross(u, v)); e.forma = 'radicale'; e.tool = 'vcross'; e.sol = '‖u × v‖ = ‖' + fv(C.cross(u, v)) + '‖ = ' + fsq(e.att); }
 return e;
}
function rettaCasuale() { return C.retta(rv(3, -2, 2), rvNZ(-2, 2)); }
function genRette(tipo) {
 var e = { tipo: tipo }, r1, r2, p, P, k = 0;
 if (tipo === 'pos2r') {
  var caso = ['incidenti', 'parallele', 'sghembe', 'incidenti', 'sghembe', 'coincidenti'][rnd(0, 5)];
  r1 = rettaCasuale();
  do {
   if (caso === 'parallele') r2 = C.retta(C.vadd(r1.P, V(rvNZ(-2, 2))), C.vscale(rnd(1, 2) * (Math.random() < 0.5 ? -1 : 1), r1.v));
   else if (caso === 'coincidenti') r2 = C.retta(C.vadd(r1.P, C.vscale(rnd(-2, 2), r1.v)), C.vscale(rnd(1, 2) * (Math.random() < 0.5 ? -1 : 1), r1.v));
   else if (caso === 'incidenti') { var X = C.vadd(r1.P, C.vscale(rnd(-1, 2), r1.v)), w = V(rvNZ(-2, 2)); r2 = C.retta(C.vsub(X, C.vscale(rnd(-1, 1) || 1, w)), w); }
   else r2 = rettaCasuale();
   k++;
  } while (C.posizioneRette(r1, r2).tipo !== caso && k < 500);
  e.A = { k: 'retta', r: r1 }; e.B = { k: 'retta', r: r2 };
  e.testo = 'Prevedi dalle equazioni: le rette r e s sono…'; e.opz = ['incidenti', 'parallele', 'sghembe', 'coincidenti'];
  e.ok = e.opz.indexOf(C.posizioneRette(r1, r2).tipo); e.tool = 'rpos'; e.coperto = true;
 }
 if (tipo === 'rp') {
  var c = ['incidente', 'incidente', 'parallela', 'contenuta'][rnd(0, 3)];
  do { r1 = rettaCasuale(); var n = V(rvNZ(-2, 2)); if (c !== 'incidente') { // n ⟂ v
    var N = C.nucleo([r1.v]); n = C.primitivo(C.vadd(C.vscale(rnd(-1, 1), N[0]), C.vscale(rnd(1, 2), N[1]))); }
   var Q0 = c === 'contenuta' ? r1.P : C.vadd(r1.P, V(rv(3, -2, 2)));
   p = C.pianoPerPuntoNormale(Q0, n); k++;
  } while (C.posizioneRettaPiano(r1, p).tipo !== c && k < 500);
  e.A = { k: 'retta', r: r1 }; e.B = { k: 'piano', p: p };
  var pos = C.posizioneRettaPiano(r1, p);
  e.testo = 'La retta r e il piano π: si incontrano in un solo punto? Se sì, scrivilo; altrimenti scegli il caso.';
  e.opz = ['in un solo punto', 'r è parallela a π (disgiunta)', 'r è contenuta in π']; e.ok = ['incidente', 'parallela', 'contenuta'].indexOf(pos.tipo);
  if (pos.tipo === 'incidente') { e.att = pos.punto; e.forma = 'vettore'; e.dopo = true; } e.tool = 'rint';
 }
 if (tipo === 'projr') { // come la domanda 3 del compitino
  r1 = C.retta(Math.random() < 0.5 ? [0, 0, 0] : rv(3, -2, 2), rvNZ(-2, 2)); do { P = V(rv(3, -3, 3)); } while (C.suRetta(P, r1));
  e.A = { k: 'retta', r: r1 }; e.P = P; e.testo = 'Calcola la proiezione ortogonale R del punto P sulla retta r (come nella domanda 3 del compitino).'; e.att = C.proiettaSuRetta(P, r1); e.forma = 'vettore'; e.tool = 'rproj';
 }
 if (tipo === 'projp') { p = C.piano(rvNZ(-2, 2), rnd(-4, 4)); do { P = V(rv(3, -3, 3)); } while (C.suPiano(P, p)); e.B = { k: 'piano', p: p }; e.P = P; e.testo = 'Calcola la proiezione ortogonale del punto P sul piano π.'; e.att = C.proiettaSuPiano(P, p); e.forma = 'vettore'; e.tool = 'rproj'; }
 if (tipo === 'distp') { p = C.piano(rvNZ(-2, 2), rnd(-4, 4)); do { P = V(rv(3, -3, 3)); } while (C.suPiano(P, p)); e.B = { k: 'piano', p: p }; e.P = P; e.testo = 'Distanza del punto P dal piano π (puoi scrivere radici: 2/3, √6, 5√14/14…).'; e.att = C.dist2PuntoPiano(P, p); e.forma = 'radicale'; e.tool = 'rdist'; }
 if (tipo === 'piano3') {
  var A0, B0, C0; do { A0 = V(rv(3, -2, 2)); B0 = V(rv(3, -2, 2)); C0 = V(rv(3, -2, 2)); } while (C.isNull(C.cross(C.vsub(B0, A0), C.vsub(C0, A0))));
  p = C.pianoPerTrePunti(A0, B0, C0); e.B = { k: 'piano', p: p }; e.punti = [A0, B0, C0];
  e.testo = 'Scrivi un\'equazione cartesiana del piano per A = ' + fv(A0) + ', B = ' + fv(B0) + ', C = ' + fv(C0) + '.'; e.att = p; e.forma = 'piano'; e.tool = 'rpiano'; e.coperto = true;
 }
 if (tipo === 'cart') {
  var P1 = V(rv(3, -2, 2)), P2; do { P2 = V(rv(3, -2, 2)); } while (C.veq(P1, P2));
  r1 = C.rettaPerPunti(P1, P2); e.A = { k: 'retta', r: r1 }; e.punti = [P1, P2];
  e.testo = 'Scrivi equazioni cartesiane della retta per A = ' + fv(P1) + ' e B = ' + fv(P2) + ' (due equazioni).'; e.att = r1; e.forma = 'retta'; e.tool = 'rpiano'; e.coperto = true;
 }
 if (tipo === 'angpp') {
  var n1, n2; do { n1 = V(rvNZ(-2, 2)); n2 = V(rvNZ(-2, 2)); k++; } while ((C.proporzionali(n1, n2) || C.angoloNotevole(C.cos2(n1, n2), 1) === null) && k < 800);
  e.A = { k: 'piano', p: C.piano(n1, rnd(-2, 2)) }; e.B = { k: 'piano', p: C.piano(n2, rnd(-2, 2)) };
  e.testo = 'Angolo tra i piani π₁ e π₂ (tra 0° e 90°).'; e.opz = ['0°', '30°', '45°', '60°', '90°']; e.ok = e.opz.indexOf(C.angoloNotevole(C.cos2(n1, n2), 1) + '°'); e.tool = 'rang';
 }
 return e;
}

/* ---------- descrizioni (testo) degli oggetti ---------- */
function descrRetta(r) {
 var car = C.cartesianeRetta(r);
 return { vett: fv(r.P) + ' + t' + fv(r.v), par: 'x = ' + lin(r.P[0], r.v[0]) + ', y = ' + lin(r.P[1], r.v[1]) + ', z = ' + lin(r.P[2], r.v[2]), cart: C.strPiano(car[0]) + ' ;  ' + C.strPiano(car[1]) };
 function lin(a, b) { var s = C.isZ(a) ? '' : fq(a); if (C.isZ(b)) return s || '0'; var bb = C.abs(b), seg = C.sgn(b) < 0 ? (s ? ' − ' : '−') : (s ? ' + ' : ''); return s + seg + (C.eq(bb, C.ONE) ? '' : fq(bb)) + 't'; }
}
function descrPiano(p) { return { cart: C.strPiano(p), n: fv(C.primitivo(p.n)) }; }

/* ---------- oggetti scritti a mano e loro rapporto ---------- */
var MODI = [
 ['rpd', 'Retta: punto e direttore', ['punto', 'direttore'], ['(1, 0, 2)', '(2, 1, −1)']],
 ['rpp', 'Retta: per due punti', ['A', 'B'], ['(0, 0, 0)', '(2, 2, 1)']],
 ['rc', 'Retta: equazioni cartesiane', ['1ª equazione', '2ª equazione'], ['x − y = 0', 'x − 2z = 0']],
 ['pc', 'Piano: equazione cartesiana', ['equazione'], ['x + y + z = 3']],
 ['ppn', 'Piano: punto e normale', ['punto', 'normale'], ['(0, 0, 1)', '(0, 0, 1)']],
 ['p3', 'Piano: per tre punti', ['A', 'B', 'C'], ['(1, 0, 0)', '(0, 1, 0)', '(0, 0, 1)']]
];
function costruisci(modo, testi) { // → {k:'retta', r} | {k:'piano', p} | {err}
 try {
  var vv = function (i) { var x = C.parseVettore(testi[i], 3); if (!x) throw new Error('coordinate non valide: ' + testi[i]); return x; };
  var pp = function (i) { var x = C.parsePiano(testi[i]); if (!x) throw new Error('equazione non valida: ' + testi[i]); return x; };
  if (modo === 'rpd') { var d = vv(1); if (C.isNull(d)) throw new Error('il direttore non può essere nullo'); return { k: 'retta', r: C.retta(vv(0), d) }; }
  if (modo === 'rpp') { var A = vv(0), B = vv(1); if (C.veq(A, B)) throw new Error('servono due punti distinti'); return { k: 'retta', r: C.rettaPerPunti(A, B) }; }
  if (modo === 'rc') { var r = C.rettaDaPiani(pp(0), pp(1)); if (!r) throw new Error('i due piani sono paralleli o uguali: non definiscono una retta'); return { k: 'retta', r: r }; }
  if (modo === 'pc') return { k: 'piano', p: pp(0) };
  if (modo === 'ppn') { var n = vv(1); if (C.isNull(n)) throw new Error('la normale non può essere nulla'); return { k: 'piano', p: C.pianoPerPuntoNormale(vv(0), n) }; }
  if (modo === 'p3') { var a = vv(0), b = vv(1), c = vv(2); if (C.isNull(C.cross(C.vsub(b, a), C.vsub(c, a)))) throw new Error('i tre punti sono allineati: non individuano un piano'); return { k: 'piano', p: C.pianoPerTrePunti(a, b, c) }; }
 } catch (e) { return { err: e.message }; }
}
/* relazione tra due oggetti: testo e oggetti da disegnare */
function relazione(A, B) {
 var out = { righe: [], disegno: [] };
 if (A.k === 'retta' && B.k === 'retta') {
  var x = C.posizioneRette(A.r, B.r); out.righe.push(['posizione', x.tipo + (x.tipo === 'incidenti' ? ' in ' + fv(x.punto) : '')]);
  if (x.tipo === 'incidenti') { out.disegno.push(['punto', x.punto]); var an = C.angoloRette(A.r.v, B.r.v); out.righe.push(['angolo tra le rette', angTesto(an.cos2, 1, an.gradi) + '  (|cos| = ' + fsq(an.cos2) + ')']); }
  if (x.tipo === 'parallele' || x.tipo === 'sghembe') out.righe.push(['distanza', fsq(C.dist2Rette(A.r, B.r))]);
  if (x.tipo === 'sghembe') { var pc = C.perpendicolareComune(A.r, B.r); out.disegno.push(['seg', pc[0], pc[1]]); out.righe.push(['perpendicolare comune', fv(pc[0]) + ' — ' + fv(pc[1])]); var an2 = C.angoloRette(A.r.v, B.r.v); out.righe.push(['angolo tra i direttori', angTesto(an2.cos2, 1, an2.gradi)]); }
  if (x.tipo === 'parallele') { var H = C.proiettaSuRetta(B.r.P, A.r); out.disegno.push(['seg', B.r.P, H]); }
 } else if (A.k === 'piano' && B.k === 'piano') {
  var y = C.posizionePiani(A.p, B.p); out.righe.push(['posizione', y.tipo]);
  if (y.tipo === 'incidenti') { out.disegno.push(['retta', y.retta]); out.righe.push(['retta comune', descrRetta(y.retta).vett]); var a3 = C.angoloPiani(A.p.n, B.p.n); out.righe.push(['angolo tra i piani', angTesto(a3.cos2, 1, a3.gradi) + '  (|cos| = ' + fsq(a3.cos2) + ')']); }
  if (y.tipo === 'paralleli') { var P0 = C.proiettaSuPiano(V([0, 0, 0]), A.p); out.righe.push(['distanza', fsq(C.dist2PuntoPiano(P0, B.p))]); out.disegno.push(['seg', P0, C.proiettaSuPiano(P0, B.p)]); }
 } else {
  var R = A.k === 'retta' ? A : B, Pn = A.k === 'piano' ? A : B, z = C.posizioneRettaPiano(R.r, Pn.p);
  out.righe.push(['posizione', z.tipo === 'incidente' ? 'la retta incontra il piano in ' + fv(z.punto) : z.tipo === 'parallela' ? 'retta parallela al piano (disgiunta)' : 'retta contenuta nel piano']);
  if (z.tipo === 'incidente') { out.disegno.push(['punto', z.punto]); var a4 = C.angoloRettaPiano(R.r.v, Pn.p.n); out.righe.push(['angolo retta–piano', angTesto(a4.sin2, 1, a4.gradi) + '  (sin = ' + fsq(a4.sin2) + ')']); }
  if (z.tipo === 'parallela') { out.righe.push(['distanza', fsq(C.dist2PuntoPiano(R.r.P, Pn.p))]); out.disegno.push(['seg', R.r.P, C.proiettaSuPiano(R.r.P, Pn.p)]); }
 }
 return out;
}

var TOOLS = [
 { id: 'vettori', title: 'Vettori nello spazio', desc: 'Somma, angolo, proiezione e prodotto vettoriale in 3D: si trascinano le punte e ogni esercizio della scheda si costruisce passo per passo.', largo: true, units: ['d3-1', 'd3-3', 'd3-5', 'd4-1', 'd4-3', 'd4-4'] },
 { id: 'rette', title: 'Rette e piani', desc: 'Posizioni, intersezioni, proiezioni, distanze e angoli: si trascinano rette e piani veri, e gli angoli si guardano in vera grandezza.', largo: true, units: ['d3-2', 'd3-4', 'd4-2', 'd4-3', 'd4-5'] },
 // nascosti: servono a rimettere "da rivedere" l'argomento giusto quando una domanda è sbagliata
 { id: 'vscal', title: 'Prodotto scalare', units: ['d3-3'], nascosto: true },
 { id: 'vang', title: 'Angolo tra vettori', units: ['d4-1'], nascosto: true },
 { id: 'vproj', title: 'Proiezione su un vettore', units: ['d4-3'], nascosto: true },
 { id: 'vcross', title: 'Prodotto vettoriale', units: ['d4-4'], nascosto: true },
 { id: 'rpos', title: 'Posizione di due rette', units: ['d3-4'], nascosto: true },
 { id: 'rint', title: 'Retta e piano', units: ['d4-5'], nascosto: true },
 { id: 'rproj', title: 'Proiezione di un punto', units: ['d4-3'], nascosto: true },
 { id: 'rdist', title: 'Distanza punto–piano', units: ['d4-3'], nascosto: true },
 { id: 'rpiano', title: 'Equazioni di rette e piani', units: ['d3-2'], nascosto: true },
 { id: 'rang', title: 'Angolo tra piani', units: ['d4-2'], nascosto: true }
];
var nEsiti = 0;
g.AtlasAlgB3 = {
 version: '2.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  function esito(t, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b3-' + t + '-' + (++nEsiti), ok); }
  (opts.tool ? [opts.tool] : ['vettori', 'rette']).forEach(function (t) { var a = document.createElement('div'); el.appendChild(a); g.ALGLAB[t].mount(a, esito, opts.dati); });
 },
 _core: { genVettori: genVettori, genRette: genRette, verificaNumero: verificaNumero, verificaVettore: verificaVettore, verificaRadicale: verificaRadicale, verificaPiano: verificaPiano, verificaRettaCart: verificaRettaCart, costruisci: costruisci, relazione: relazione, descrRetta: descrRetta, MODI: MODI }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB3;
})(typeof window !== 'undefined' ? window : globalThis);
