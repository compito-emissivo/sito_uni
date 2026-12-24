/* Algebra lineare · Blocco 4 · Laboratori: Gauss passo passo (V5, con i sistemi come intersezioni e preimmagini, V6),
 * Sistemi con parametro k (V6 con cursore) e Matrice come trasformazione (V7).
 * Gauss: fai tu le mosse sulle righe della matrice completa; il programma le esegue in frazioni esatte (AlgCore), dice se la
 * matrice è a scalini o ridotta e mostra che le equazioni cambiano ma l'insieme delle soluzioni W = p + W₀ resta lo stesso
 * (con 2 o 3 incognite lo disegna: rette o piani delle righe correnti e, in bianco, le soluzioni).
 * Trasformazione: la griglia, il quadrato (o cubo) unitario, il cerchio (o la sfera), la retta y = 1 (o il piano z = 0) si
 * deformano da I ad A; le colonne sono le immagini di e₁, e₂ (e₃); nucleo e punti fissi calcolati in modo esatto quando le
 * entrate sono razionali (con √ il calcolo è in virgola mobile e lo si dice).
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b4-<tool>-<n>', ok),
 * <tool> = uno dei tool nascosti. Test: tests/atlante_algebra_b4_test.js. Niente determinante: è della settimana 12. */
(function (g) {
'use strict';
var C = g.AlgCore || (typeof require !== 'undefined' ? require('../core/esatto.js') : null);
var V = C.V;
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function fq(x) { return C.str(x).replace(/-/g, '−'); }
function fv(v) { return '(' + v.map(fq).join(', ') + ')'; }
var PED = '₀₁₂₃₄₅₆₇₈₉';
function ped(n) { return String(n).split('').map(function (c) { return PED[+c]; }).join(''); }
function nomeX(j) { return 'x' + ped(j + 1); }

/* ================= Gauss: parte pura (testata) ================= */
/* "1 2 -5 | 2 ; 2 -3 4 | 4" oppure una riga per linea → {M (matrice completa, Q), n (numero di incognite)} o {err} */
function parseSistema(txt) {
 var righe = String(txt).split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(Boolean);
 if (!righe.length) return { err: 'Scrivi almeno una riga, es. 1 2 −5 | 2' };
 if (righe.length > 6) return { err: 'Al massimo 6 equazioni.' };
 var M = [], n = null;
 for (var i = 0; i < righe.length; i++) {
  var parti = righe[i].split('|');
  if (parti.length !== 2) return { err: 'Riga ' + (i + 1) + ': separa i coefficienti dal termine noto con | (es. 1 2 −5 | 2).' };
  var coef = parti[0].trim().split(/[\s,]+/).filter(Boolean).map(C.parseQ), tn = C.parseQ(parti[1].trim());
  if (!coef.length || coef.some(function (x) { return !x; }) || !tn) return { err: 'Riga ' + (i + 1) + ': numeri non validi (usa interi, frazioni come 3/4, decimali).' };
  if (n === null) n = coef.length; else if (coef.length !== n) return { err: 'Tutte le righe devono avere ' + n + ' coefficienti.' };
  M.push(coef.concat([tn]));
 }
 if (n > 6) return { err: 'Al massimo 6 incognite.' };
 return { M: M, n: n };
}
function testoSistema(M) { return M.map(function (r) { return r.slice(0, -1).map(fq).join(' ') + ' | ' + fq(r[r.length - 1]); }).join('\n'); }
/* mosse: {op:'scambia', i, j} | {op:'scala', i, k} | {op:'somma', i, j, k}  (Ri ← Ri + k·Rj) */
function applica(M, mv) {
 var m = M.length, R = M.map(function (r) { return r.slice(); });
 function ok(i) { return Number.isInteger(i) && i >= 0 && i < m; }
 if (mv.op === 'scambia') { if (!ok(mv.i) || !ok(mv.j) || mv.i === mv.j) return { err: 'Scegli due righe diverse.' }; var t = R[mv.i]; R[mv.i] = R[mv.j]; R[mv.j] = t; return { M: R }; }
 if (mv.op === 'scala') { if (!ok(mv.i)) return { err: 'Riga non valida.' }; if (!mv.k || C.isZ(mv.k)) return { err: 'Moltiplicare per 0 cancella un\'equazione: non è una mossa consentita (λ ≠ 0).' }; R[mv.i] = R[mv.i].map(function (x) { return C.mul(mv.k, x); }); return { M: R }; }
 if (mv.op === 'somma') { if (!ok(mv.i) || !ok(mv.j)) return { err: 'Riga non valida.' }; if (mv.i === mv.j) return { err: 'Ri ← Ri + λRi è solo una moltiplicazione per (1 + λ), che può essere 0: usa due righe diverse.' }; if (!mv.k) return { err: 'Scrivi il numero λ.' }; R[mv.i] = R[mv.i].map(function (x, c) { return C.add(x, C.mul(mv.k, M[mv.j][c])); }); return { M: R }; }
 return { err: 'Mossa sconosciuta.' };
}
function strMossa(mv) {
 var i = 'R' + ped(mv.i + 1), j = mv.j !== undefined ? 'R' + ped(mv.j + 1) : '';
 if (mv.op === 'scambia') return i + ' ↔ ' + j;
 if (mv.op === 'scala') return i + ' ← ' + (C.eq(mv.k, -1) ? '−' : fq(mv.k).indexOf('/') > 0 ? '(' + fq(mv.k) + ')' : fq(mv.k)) + i;
 var k = mv.k, a = C.abs(k), s = C.sgn(k) < 0 ? ' − ' : ' + ', c = C.eq(a, C.ONE) ? '' : (fq(a).indexOf('/') > 0 ? '(' + fq(a) + ')' : fq(a));
 return i + ' ← ' + i + s + c + j;
}
function pivotRiga(r, n) { for (var c = 0; c < n; c++) if (!C.isZ(r[c])) return c; return -1; }
/* forma della matrice completa M con n colonne di coefficienti. Pivot e condizioni (0)–(3) sono valutati sulla parte dei
 * coefficienti, come fa Gauss sul sistema: una riga (0 … 0 | c) con c ≠ 0 conta come contraddizione, non come pivot. */
function forma(M, n) {
 var piv = M.map(function (r) { return pivotRiga(r, n); }), scalini = true, ridotta = true, ultimo = -1, nulla = false;
 M.forEach(function (r, i) {
  var p = piv[i];
  if (p < 0) { nulla = true; return; } // riga dei coefficienti nulla (0 … 0 | c)
  if (nulla || p <= ultimo) { scalini = false; }
  ultimo = Math.max(ultimo, p);
  if (!C.eq(r[p], C.ONE)) ridotta = false;
  M.forEach(function (r2, k) { if (k !== i && !C.isZ(r2[p])) { ridotta = false; if (k > i) scalini = false; } });
 });
 if (!scalini) ridotta = false;
 var contr = M.filter(function (r, i) { return piv[i] < 0 && !C.isZ(r[n]); }).length;
 return { piv: piv, scalini: scalini, ridotta: ridotta, contraddizioni: contr };
}
/* insieme delle soluzioni (non dipende dalle mosse): W = x0 + span(base) */
function soluzioni(M, n) {
 var A = M.map(function (r) { return r.slice(0, n); }), b = M.map(function (r) { return r[n]; });
 return C.risolvi(A, b);
}
function stessoInsieme(M1, M2, n) { // stesso insieme di soluzioni (per controllare che le mosse non lo cambino)
 var s1 = soluzioni(M1, n), s2 = soluzioni(M2, n);
 if (s1.tipo === 'nessuna' || s2.tipo === 'nessuna') return s1.tipo === s2.tipo;
 if (s1.base.length !== s2.base.length) return false;
 var A2 = M2.map(function (r) { return r.slice(0, n); }), b2 = M2.map(function (r) { return r[n]; });
 var okx = A2.every(function (r, i) { return C.eq(C.dot(r, s1.x0), b2[i]); });
 return okx && (s1.base.length === 0 || C.stessoSpan(s1.base, s2.base));
}
/* prossima mossa dell'algoritmo di Gauss–Jordan (la prima che il nucleo farebbe da qui), o null se già ridotta */
function suggerita(M, n) { var p = C.rref(M, n).passi; return p.length ? p[0] : null; }
function descriviSol(s, n) {
 if (s.tipo === 'nessuna') return 'nessuna soluzione: W = ∅';
 if (s.tipo === 'unica') return 'una sola soluzione: ' + fv(s.x0);
 var par = ['t', 's', 'u', 'v', 'w', 'r'];
 return 'W = ' + fv(s.x0) + s.base.map(function (v, i) { return ' + ' + par[i] + fv(v); }).join('') + ',  ' + par.slice(0, s.base.length).join(', ') + ' ∈ R';
}
function nomeInsieme(k, n) { return k < 0 ? 'vuoto' : k === 0 ? 'un punto' : k === 1 ? 'una retta' : k === 2 ? (n === 2 ? 'tutto il piano' : 'un piano') : k === 3 && n === 3 ? 'tutto lo spazio' : 'un sottospazio affine di dimensione ' + k; }

/* ---------- generatori di sistemi (interi piccoli) con esito scelto ---------- */
function rv(k, a, b) { var o = []; for (var i = 0; i < k; i++) o.push(rnd(a, b)); return o; }
function genSistema(esito, n, m) {
 n = n || pick([2, 3, 3]); m = m || (n === 2 ? pick([2, 3]) : 3);
 for (var tent = 0; tent < 2000; tent++) {
  var A = [], x = rv(n, -3, 3), b, i;
  if (esito === 'unica') { for (i = 0; i < m; i++) A.push(rv(n, -3, 3)); }
  else {
   var r = esito === 'infinite' ? rnd(1, Math.min(m, n) - 1) : rnd(1, Math.min(m - 1, n)); // rango dei coefficienti
   if (esito === 'nessuna' && r >= m) r = m - 1;
   var base = []; for (i = 0; i < r; i++) base.push(rv(n, -3, 3));
   for (i = 0; i < m; i++) { if (i < r) A.push(base[i].slice()); else { var a1 = rnd(-2, 2), a2 = rnd(-2, 2), riga = base[0].map(function (c, j) { return a1 * c + (r > 1 ? a2 * base[1][j] : 0); }); A.push(riga); } }
   A.sort(function () { return Math.random() - 0.5; });
  }
  b = A.map(function (riga) { return riga.reduce(function (s, c, j) { return s + c * x[j]; }, 0); });
  if (esito === 'nessuna') { var k = rnd(0, m - 1); b[k] += pick([-2, -1, 1, 2, 3]); }
  var M = A.map(function (riga, i2) { return V(riga.concat([b[i2]])); });
  if (M.some(function (riga) { return riga.slice(0, n).every(C.isZ); })) continue; // niente righe banali all'inizio
  if (M.some(function (riga) { return riga.some(function (c) { return Math.abs(C.toNum(c)) > 12; }); })) continue;
  var s = soluzioni(M, n);
  if (s.tipo !== esito) continue;
  if (forma(M, n).scalini) continue; // deve esserci lavoro da fare
  return { M: M, n: n, sol: s };
 }
 return null;
}
function genGauss(tipo) {
 var e = { tipo: tipo }, s;
 if (tipo === 'esito') {
  s = genSistema(pick(['nessuna', 'unica', 'infinite']));
  e.M = s.M; e.n = s.n; e.testo = 'Prima di fare le mosse, prevedi: quante soluzioni ha il sistema? (Fai pure le mosse: il pannello delle soluzioni resta coperto finché non rispondi.)';
  e.opz = ['nessuna', 'una sola', 'infinite']; e.ok = ['nessuna', 'unica', 'infinite'].indexOf(s.sol.tipo); e.tool = 'gesito';
 }
 if (tipo === 'unica') {
  s = genSistema('unica'); e.M = s.M; e.n = s.n; e.att = s.sol.x0; e.forma = 'soluzione';
  e.testo = 'Il sistema ha una sola soluzione: trovala con Gauss e scrivila, es. (1, −2, 3).'; e.tool = 'gsol';
 }
 if (tipo === 'liberi') {
  s = genSistema('infinite', 3, pick([2, 3])); e.M = s.M; e.n = s.n; e.att = C.Q(s.sol.base.length); e.forma = 'numero';
  e.testo = 'Il sistema è compatibile. Quante variabili libere ha? (Quindi: le soluzioni sono una retta o un piano?)'; e.tool = 'gesito';
 }
 if (tipo === 'particolare') {
  s = genSistema('infinite'); e.M = s.M; e.n = s.n; e.forma = 'particolare';
  e.testo = 'Il sistema ha infinite soluzioni. Scrivine una qualsiasi (una soluzione particolare p): è giusta se soddisfa tutte le equazioni.'; e.tool = 'gpart';
 }
 if (tipo === 'omogeneo') {
  do { s = genSistema('infinite', 3, pick([2, 3])); } while (s.sol.base.length !== 1);
  e.M = s.M.map(function (r) { return r.slice(0, -1).concat([C.ZERO]); }); e.n = 3; e.forma = 'generatore'; e.base = soluzioni(e.M, 3).base;
  e.testo = 'Sistema omogeneo: le soluzioni sono una retta per l\'origine. Scrivi un vettore non nullo che la genera (va bene ogni multiplo).'; e.tool = 'gomog';
 }
 return e;
}
/* verifiche delle risposte (pure) */
function verificaSoluzione(txt, M, n) { // una soluzione qualsiasi del sistema
 var x = C.parseVettore(txt, n); if (!x) return { ok: false, msg: 'Scrivi ' + n + ' coordinate, separate da spazi o virgole, es. ' + (n === 2 ? '1 −2' : '1 −2 3/4') + '.' };
 return { ok: M.every(function (r) { return C.eq(C.dot(r.slice(0, n), x), r[n]); }) };
}
function verificaUguale(txt, att) { var x = C.parseVettore(txt, att.length); if (!x) return { ok: false, msg: 'Scrivi ' + att.length + ' coordinate.' }; return { ok: C.veq(x, att) }; }
function verificaGeneratore(txt, base) { // genera la stessa retta (base di un elemento)
 var x = C.parseVettore(txt, base[0].length); if (!x) return { ok: false, msg: 'Scrivi ' + base[0].length + ' coordinate.' };
 if (C.isNull(x)) return { ok: false, msg: 'Il vettore nullo non genera niente: serve un vettore non nullo.' };
 return { ok: C.stessoSpan([x], base) };
}
function verificaNumero(txt, att) { var x = C.parseQ(txt); if (!x) return { ok: false, msg: 'Scrivi un numero.' }; return { ok: C.eq(x, att) }; }

/* ================= Trasformazioni: parte pura (testata) ================= */
/* una voce della matrice: razionale (esatta) oppure con radice, es. √2/2 (allora solo in virgola mobile) */
function parseVoce(s) {
 s = String(s).trim(); if (!s) return null;
 var q = C.parseQ(s); if (q) return { q: q, f: C.toNum(q) };
 var r = C.parseRadicale(s); if (!r) return null;
 var sq = C.sqrtQ(r.sq), f = r.s * Math.sqrt(C.toNum(r.sq));
 return { q: sq.k === BigInt(1) ? (r.s < 0 ? C.neg(sq.c) : sq.c) : null, f: f, testo: s };
}
var R2 = '√2/2', mR2 = '−√2/2';
var PRESET2 = [
 ['s5a1', 'Sett. 5 · a₁ (nulla)', [['0', '0'], ['0', '0']]], ['s5a2', 'Sett. 5 · a₂', [['5', '0'], ['0', '5']]], ['s5a3', 'Sett. 5 · a₃', [['1', '0'], ['0', '0']]], ['s5a4', 'Sett. 5 · a₄', [['0', '0'], ['0', '1']]],
 ['s5a5', 'Sett. 5 · a₅', [['-1', '0'], ['0', '-1']]], ['s5a6', 'Sett. 5 · a₆', [['0', '1'], ['1', '0']]], ['s5a7', 'Sett. 5 · a₇', [[R2, mR2], [R2, R2]]], ['s5a8', 'Sett. 5 · a₈', [['0', '0'], [R2, R2]]],
 ['s5b', 'Sett. 5 · es. 3 (b)', [['2', '3'], ['3', '10']]], ['es57', 'Appunti · esempio 5.7', [['1', '2'], ['0', '1']]], ['r90', 'Rotazione di 90°', [['0', '-1'], ['1', '0']]], ['dil', 'Dilatazione orizzontale', [['2', '0'], ['0', '1']]], ['rx', 'Riflessione asse x', [['1', '0'], ['0', '-1']]]
];
var PRESET3 = [
 ['s6a1', 'Sett. 6 · a₁', [['19', '0', '0'], ['0', '19', '0'], ['0', '0', '19']]], ['s6a2', 'Sett. 6 · a₂', [['1', '0', '0'], ['0', '1', '0'], ['0', '0', '-1']]], ['s6a3', 'Sett. 6 · a₃', [['1', '0', '0'], ['0', '-1', '0'], ['0', '0', '1']]],
 ['s6a4', 'Sett. 6 · a₄', [['-1', '0', '0'], ['0', '-1', '0'], ['0', '0', '1']]], ['s6a5', 'Sett. 6 · a₅', [[R2, mR2, '0'], [R2, R2, '0'], ['0', '0', '1']]], ['s6a6', 'Sett. 6 · a₆', [['0', '0', '0'], ['0', '2', '0'], ['0', '0', '0']]],
 ['s6a7', 'Sett. 6 · a₇', [['0', '1', '0'], ['1', '0', '0'], ['0', '0', '1']]], ['perm', 'Appunti · permutazione ciclica', [['0', '1', '0'], ['0', '0', '1'], ['1', '0', '0']]], ['rotx', 'Appunti · rotazione di 90° intorno a x', [['1', '0', '0'], ['0', '0', '-1'], ['0', '1', '0']]]
];
function leggiMatrice(T) { // T: tabella di stringhe → {F (float), Q (esatta o null)} o {err}
 var F = [], Q = [], esatta = true;
 for (var i = 0; i < T.length; i++) { F.push([]); Q.push([]); for (var j = 0; j < T[i].length; j++) { var v = parseVoce(T[i][j]); if (!v) return { err: 'Voce (' + (i + 1) + ', ' + (j + 1) + ') non valida: usa numeri, frazioni o radici come √2/2.' }; F[i].push(v.f); Q[i].push(v.q); if (!v.q) esatta = false; } }
 return { F: F, Q: esatta ? Q : null };
}
function mvF(F, v) { return F.map(function (r) { return r.reduce(function (s, a, j) { return s + a * v[j]; }, 0); }); }
function interp(F, t) { return F.map(function (r, i) { return r.map(function (a, j) { return (1 - t) * (i === j ? 1 : 0) + t * a; }); }); }
/* nucleo in virgola mobile (per le matrici con √): base approssimata */
function nucleoF(F) {
 var A = F.map(function (r) { return r.slice(); }), m = A.length, n = A[0].length, piv = [], r = 0, eps = 1e-10;
 for (var c = 0; c < n && r < m; c++) {
  var p = r; for (var i = r + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
  if (Math.abs(A[p][c]) < eps) continue;
  var t = A[p]; A[p] = A[r]; A[r] = t; var pv = A[r][c]; A[r] = A[r].map(function (x) { return x / pv; });
  for (i = 0; i < m; i++) if (i !== r) { var f = A[i][c]; A[i] = A[i].map(function (x, j) { return x - f * A[r][j]; }); }
  piv.push(c); r++;
 }
 var base = [];
 for (var j = 0; j < n; j++) if (piv.indexOf(j) < 0) { var x = []; for (var k = 0; k < n; k++) x.push(0); x[j] = 1; piv.forEach(function (pc, ii) { x[pc] = -A[ii][j]; }); base.push(x); }
 return base;
}
/* informazioni sulla trasformazione: nucleo, punti fissi, biettiva (con matrice quadrata: nucleo = {0}) */
function analizza(M) {
 var n = M.F.length, Id = function (i, j) { return i === j ? 1 : 0; };
 if (M.Q) {
  var QmI = M.Q.map(function (r, i) { return r.map(function (a, j) { return C.sub(a, Id(i, j)); }); });
  var N = C.nucleo(M.Q), Fx = C.nucleo(QmI);
  return { esatta: true, nucleo: N, fissi: Fx, rango: n - N.length, biettiva: N.length === 0 };
 }
 var Nf = nucleoF(M.F), Ff = nucleoF(M.F.map(function (r, i) { return r.map(function (a, j) { return a - Id(i, j); }); }));
 return { esatta: false, nucleo: Nf, fissi: Ff, rango: n - Nf.length, biettiva: Nf.length === 0 };
}
function nomeSottospazio(base, n) {
 var k = base.length;
 if (k === 0) return 'solo l\'origine';
 if (k === n) return n === 2 ? 'tutto R²' : 'tutto R³';
 return k === 1 ? 'la retta generata da ' : 'il piano generato da ';
}
function fvF(v) { return '(' + v.map(function (x) { var r = Math.round(x * 1000) / 1000; return (Math.abs(r) < 1e-12 ? 0 : r).toString().replace('-', '−').replace('.', ','); }).join(', ') + ')'; }
function descriviSottospazio(base, n, esatta) {
 var s = nomeSottospazio(base, n); if (base.length === 0 || base.length === n) return s;
 return s + base.map(function (v) { return esatta ? fv(C.primitivo(v)) : '≈ ' + fvF(v); }).join(' e ');
}
/* famiglie con nome (entrate intere): per la domanda "che trasformazione è?" */
var NOMI = [
 ['omotetia di fattore 2', [[2, 0], [0, 2]]], ['omotetia di fattore 3', [[3, 0], [0, 3]]], ['riflessione rispetto all\'asse x', [[1, 0], [0, -1]]], ['riflessione rispetto all\'asse y', [[-1, 0], [0, 1]]],
 ['simmetria rispetto all\'origine', [[-1, 0], [0, -1]]], ['riflessione rispetto alla bisettrice y = x', [[0, 1], [1, 0]]], ['riflessione rispetto alla retta y = −x', [[0, -1], [-1, 0]]],
 ['proiezione ortogonale sull\'asse x', [[1, 0], [0, 0]]], ['proiezione ortogonale sull\'asse y', [[0, 0], [0, 1]]], ['rotazione di 90° antioraria', [[0, -1], [1, 0]]], ['rotazione di 90° oraria', [[0, 1], [-1, 0]]],
 ['dilatazione orizzontale di fattore 2', [[2, 0], [0, 1]]], ['dilatazione verticale di fattore 2', [[1, 0], [0, 2]]], ['identità', [[1, 0], [0, 1]]], ['trasformazione nulla', [[0, 0], [0, 0]]]
];
function matStr(A) { return A.map(function (r) { return r.map(String); }); }
function genTrasf(tipo) {
 var e = { tipo: tipo }, A;
 if (tipo === 'punto') {
  do { A = [rv(2, -3, 3), rv(2, -3, 3)]; } while (A[0].concat(A[1]).filter(function (x) { return x; }).length < 2);
  var v = rv(2, -3, 3); if (!v[0] && !v[1]) v = [1, 2];
  e.T = matStr(A); e.v = V(v); e.att = C.matvec(C.M(A), V(v)); e.forma = 'vettore';
  e.testo = 'Dove va il punto v = ' + fv(V(v)) + '? Calcola A(v) = av (per righe, oppure come ' + fq(V(v)[0]) + '·(1ª colonna) + ' + fq(V(v)[1]) + '·(2ª colonna)).'; e.tool = 'tpunto';
 }
 if (tipo === 'nome') {
  var i = rnd(0, NOMI.length - 3), altri = [], opz;
  while (altri.length < 3) { var k = rnd(0, NOMI.length - 1); if (k !== i && altri.indexOf(k) < 0) altri.push(k); }
  opz = [i].concat(altri).sort(function () { return Math.random() - 0.5; });
  e.T = matStr(NOMI[i][1]); e.opz = opz.map(function (k2) { return NOMI[k2][0]; }); e.ok = opz.indexOf(i); e.coperto = true;
  e.testo = 'Guarda solo la matrice: che trasformazione è? (Suggerimento: le colonne sono le immagini di e₁ ed e₂.)'; e.tool = 'tnome';
 }
 if (tipo === 'nucleo') {
  var rg = pick([0, 1, 1, 2, 2]);
  if (rg === 0) A = [[0, 0], [0, 0]];
  else if (rg === 1) { var r1; do { r1 = rv(2, -3, 3); } while (!r1[0] && !r1[1]); var a = rnd(-2, 2); A = Math.random() < 0.5 ? [r1, [a * r1[0], a * r1[1]]] : [[a * r1[0], a * r1[1]], r1]; }
  else { do { A = [rv(2, -3, 3), rv(2, -3, 3)]; } while (C.rank(C.M(A)) !== 2); }
  e.T = matStr(A); var nb = C.nucleo(C.M(A)).length; e.opz = ['solo l\'origine', 'una retta per l\'origine', 'tutto il piano']; e.ok = nb; e.coperto = true;
  e.testo = 'Prevedi il nucleo Ker(A) = {v : av = 0}: quali punti finiscono nell\'origine?'; e.tool = 'tnucleo';
 }
 if (tipo === 'fissi') {
  do { A = [rv(2, -2, 3), rv(2, -2, 3)]; } while (C.nucleo(C.M([[A[0][0] - 1, A[0][1]], [A[1][0], A[1][1] - 1]])).length !== 1);
  e.T = matStr(A); e.base = C.nucleo(C.M([[A[0][0] - 1, A[0][1]], [A[1][0], A[1][1] - 1]])); e.forma = 'generatore'; e.coperto = true;
  e.testo = 'I punti fissi (av = v) formano una retta per l\'origine: scrivi un vettore non nullo che la genera. (Risolvi (a − I)v = 0, come nell\'es. 3 della settimana 5.)'; e.tool = 'tfissi';
 }
 return e;
}

/* ================= interfaccia ================= */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var CSS = '.av4{color:var(--tx)}.av4 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:14px}' +
 '.av4 .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px}.av4 h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}' +
 '.av4 canvas{background:#0b1020;border-radius:10px;width:100%;aspect-ratio:5/4;display:block}.av4 .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.av4 .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:6px 11px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.av4 .eb:hover{border-color:var(--hd,#9fb4ff)}' +
 '.av4 .eb.on{background:#ff9a3c;color:#111;border-color:#ff9a3c}.av4 .eb.prim{background:var(--ac);border-color:var(--ac);color:#fff}.av4 .eb:disabled{opacity:.45;cursor:default}' +
 '.av4 .kv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:15px}.av4 .kv b{color:var(--mu);font-weight:600}' +
 '.av4 input[type=text]{font:inherit;font-size:15px;padding:6px 8px;width:70px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);min-width:0}.av4 select,.av4 textarea{font:inherit;padding:6px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd)}' +
 '.av4 textarea{width:100%;box-sizing:border-box;font-family:ui-monospace,monospace;font-size:14px}' +
 '.av4 .riga{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.av4 .riga label{font-size:14px;color:var(--mu)}.av4 .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}' +
 '.av4 .fbk{font-weight:700;margin:8px 0 4px}.av4 .fbk.si{color:var(--ok)}.av4 .fbk.no{color:var(--rv)}.av4 .veil{filter:blur(7px);pointer-events:none;user-select:none}.av4 .err{color:var(--rv);font-size:13px}' +
 '.av4 table.mx{border-collapse:separate;border-spacing:0;margin:8px auto;font-size:17px;font-variant-numeric:tabular-nums}.av4 table.mx td{padding:4px 10px;text-align:right;min-width:30px}' +
 '.av4 table.mx td.lb{border-left:2px solid var(--tx);border-top:2px solid var(--tx);border-bottom:2px solid var(--tx);padding:0;min-width:6px;width:6px}.av4 table.mx td.rb{border-right:2px solid var(--tx);border-top:2px solid var(--tx);border-bottom:2px solid var(--tx);padding:0;min-width:6px;width:6px}' +
 '.av4 table.mx td.sep{border-left:1.5px dashed var(--mu)}.av4 table.mx td.pv{background:rgba(255,154,60,.22);border-radius:6px;color:#ffb46b;font-weight:700}.av4 table.mx td.rl{color:var(--mu);font-size:13px;text-align:left;padding-right:4px}' +
 '.av4 .storia{font-size:13px;color:var(--mu);max-height:7.5em;overflow:auto}.av4 .tag{display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;margin:2px;border:1px solid var(--bd)}.av4 .tag.si{color:var(--ok);border-color:var(--ok)}.av4 .tag.no{color:var(--mu)}' +
 '.av4 input[type=range]{width:160px;vertical-align:middle}.av4 .leg{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px}.av4 .mxin input{width:64px;text-align:center}' +
 '@media (min-width:1000px){.av4 .grid{grid-template-columns:minmax(0,3fr) minmax(320px,2fr)}}'; // disegno più grande su schermi larghi
var COLR = ['#ff9a3c', '#4dd4ff', '#c084fc', '#51cf66', '#ff6b9d', '#ffd24a'];

/* pannello domande riusabile */
function pannelloDomanda(qbox, st, e, onEsito, ridisegna, verifica) {
 qbox.innerHTML = '';
 if (!e) { qbox.appendChild(h('div', { class: 'nt', text: 'Scegli un tipo di domanda. Finché non rispondi, i dati restano coperti.' })); return; }
 qbox.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: e.testo }));
 function chiudi(ok) { st.esito = { ok: ok }; onEsito(ok); ridisegna(); }
 if (e.opz) {
  var r = h('div', {});
  e.opz.forEach(function (o, i) {
   var b = h('button', { class: 'eb', text: o, onclick: function () { if (st.esito) return; st.scelta = i; chiudi(i === e.ok); } });
   if (st.esito) { if (i === e.ok) b.style.cssText = 'background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (i === st.scelta) b.style.cssText = 'background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
   r.appendChild(b);
  });
  qbox.appendChild(r);
 }
 if (e.forma && !st.esito) {
  var in1 = h('input', { type: 'text', placeholder: e.forma === 'numero' ? 'es. 2' : e.forma === 'valori' ? 'es. 1, −2' : 'es. 1 −2 3/4', style: 'flex:1;min-width:180px' }), msg = h('div', { class: 'err' });
  var bv = h('button', { class: 'eb prim', text: 'Verifica', onclick: function () {
   if (st.esito) return; var v = verifica(e, in1.value);
   if (v.msg && !v.ok) { msg.textContent = v.msg; return; }
   st.ultimaRisposta = in1.value; chiudi(v.ok);
  } });
  in1.onkeydown = function (ev) { if (ev.key === 'Enter') bv.onclick(); };
  qbox.appendChild(h('div', { class: 'riga' }, [in1, bv])); qbox.appendChild(msg);
 } else if (e.forma && st.ultimaRisposta) qbox.appendChild(h('div', { class: 'nt', text: 'Tua risposta: ' + st.ultimaRisposta }));
 if (st.esito) {
  qbox.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto' }));
  if (e.sol) qbox.appendChild(h('div', { class: 'nt', text: 'Soluzione: ' + e.sol }));
 } else qbox.appendChild(h('button', { class: 'eb', text: 'Mostra la soluzione', onclick: function () { if (!st.esito) { st.ultimaRisposta = ''; chiudi(false); } } }));
}
function tabellaMatrice(M, n, piv, etichette, fmt) {
 var t = h('table', { class: 'mx' }), m = M.length;
 M.forEach(function (r, i) {
  var tr = h('tr', {});
  tr.appendChild(h('td', { class: 'rl', text: etichette ? 'R' + ped(i + 1) : '' }));
  if (i === 0) tr.appendChild(h('td', { class: 'lb', rowspan: m }));
  r.forEach(function (x, j) { var cl = []; if (j === n) cl.push('sep'); if (piv && piv[i] === j) cl.push('pv'); tr.appendChild(h('td', { class: cl.join(' '), text: (fmt || fq)(x) })); });
  if (i === 0) tr.appendChild(h('td', { class: 'rb', rowspan: m }));
  t.appendChild(tr);
 });
 return t;
}

/* ======== V5 + V6 · Gauss passo passo ======== */
var ESEMPI = [
 ['C1', 'Appunti es. 4.9 (una soluzione)', '1 1 1 | 6\n2 3 1 | 11\n1 2 3 | 14'],
 ['C2', 'Appunti es. 4.10 (una retta)', '1 1 1 | 2\n2 2 2 | 4\n1 -1 1 | 0'],
 ['C3', 'Appunti es. 5.2 = note D\'Adderio 1.1', '1 2 -5 | 2\n2 -3 4 | 4\n4 1 -6 | 8'],
 ['imp', 'Appunti p. 36 (impossibile)', '1 1 1 | 2\n2 2 2 | 5'],
 ['sc', 'Appunti p. 36 (serve uno scambio)', '0 1 1 | 2\n1 1 0 | 3'],
 ['D71', 'Note D\'Adderio es. 7.1 (omogeneo)', '1 2 -3 | 0\n2 5 2 | 0\n3 -1 -4 | 0'],
 ['C5', 'Appunti es. 6.5 (un piano)', '1 2 -1 | 0\n2 4 -2 | 0'],
 ['6h', 'Scheda 4, es. 6h (in R²)', '2 5 | -8\n3 -2 | 26'],
 ['6j', 'Scheda 4, es. 6j', '5 -3 7 | 12\n15 -9 8 | 10'],
 ['6k', 'Scheda 4, es. 6k (4 equazioni)', '1 1 1 | 0\n2 1 -1 | -3\n-1 -2 -4 | -3\n2 0 -4 | -6'],
 ['5c', 'Scheda 5, es. 1c con λ = −2', '1 -2 | 1\n2 -1 | -1\n1 1 | -2'],
 ['5c3', 'Scheda 5, es. 1c con λ = 3', '1 -2 | 1\n2 -1 | -1\n1 1 | 3'],
 ['U', 'Compitino 18/02/2026, es. 2: il sistema di U', '1 0 1 -2 1 | 0\n0 1 -1 -1 0 | 0\n2 1 0 0 -1 | 0']
];
function toolGauss(el, opts) {
 var st = { M: null, n: 3, M0: null, storia: [], ex: null, n_es: 0, punti: { ok: 0, tot: 0 }, errMossa: '' };
 var root = h('div', { class: 'av4' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), tab = h('div', {}), tags = h('div', {}), storia = h('div', { class: 'storia' }), merr = h('div', { class: 'err' });
 var sel = h('select', {}, [h('option', { value: '', text: 'Scegli un sistema…' })].concat(ESEMPI.map(function (x) { return h('option', { value: x[0], text: x[1] }); })));
 var ta = h('textarea', { rows: 4, spellcheck: 'false' }), terr = h('div', { class: 'err' });
 var bCarica = h('button', { class: 'eb', text: 'Usa questo sistema', onclick: function () { carica(ta.value); } });
 sel.onchange = function () { var x = ESEMPI.filter(function (z) { return z[0] === sel.value; })[0]; if (x) { ta.value = x[2]; carica(x[2]); } };
 // controlli delle mosse
 var opSel = h('select', {}, [['somma', 'Ri ← Ri + λ·Rj'], ['scala', 'Ri ← λ·Ri (λ ≠ 0)'], ['scambia', 'Ri ↔ Rj']].map(function (x) { return h('option', { value: x[0], text: x[1] }); }));
 var iSel = h('select', {}), jSel = h('select', {}), lam = h('input', { type: 'text', value: '-1', title: 'λ: intero, frazione (−2/3) o decimale' });
 var lI = h('label', { text: 'i' }), lJ = h('label', { text: 'j' }), lL = h('label', { text: 'λ' });
 opSel.onchange = aggiornaCampi;
 function aggiornaCampi() { var o = opSel.value; jSel.style.display = lJ.style.display = o === 'scala' ? 'none' : ''; lam.style.display = lL.style.display = o === 'scambia' ? 'none' : ''; }
 var bApplica = h('button', { class: 'eb prim', text: 'Applica', onclick: function () { mossa(leggiMossa()); } });
 var bSugg = h('button', { class: 'eb', text: 'Suggerisci la prossima mossa', onclick: function () { var s = st.M && suggerita(st.M, st.n); if (!s) { st.errMossa = 'La matrice è già in forma a scalini ridotta.'; upd(); return; } impostaMossa(s); st.errMossa = 'Mossa suggerita (Gauss–Jordan): ' + strMossa(s) + '. Premi Applica.'; upd(); } });
 var bAnnulla = h('button', { class: 'eb', text: 'Annulla', onclick: function () { if (!st.storia.length) return; st.storia.pop(); st.M = st.storia.length ? st.storia[st.storia.length - 1].M : st.M0; upd(); } });
 var bReset = h('button', { class: 'eb', text: 'Da capo', onclick: function () { st.M = st.M0; st.storia = []; upd(); } });
 var kv = h('div', { class: 'kv' }), dati = h('div', {}, [kv]), qbox = h('div', { class: 'qbox' });
 var viste = h('span', {}, [['3d', 'Vista 3D'], ['xy', 'dall\'alto']].map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { vw.vista(x[0]); } }); }));
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Gauss passo passo · le righe cambiano, le soluzioni no' }), cv, h('div', { class: 'riga' }, [viste]),
  h('p', { class: 'nt', text: 'Con 3 incognite ogni riga è un piano, con 2 una retta; in bianco l\'insieme delle soluzioni, che le mosse non cambiano. Righe 0 = 0 non si disegnano; una riga 0 = c (c ≠ 0) rende il sistema impossibile.' }),
  h('div', { class: 'riga' }, [sel]), ta, h('div', { class: 'riga' }, [bCarica, h('span', { class: 'nt', text: 'Una riga per equazione: coefficienti | termine noto (frazioni ammesse).' })]), terr]);
 var tipi = [['esito', 'Quante soluzioni?'], ['unica', 'Trova la soluzione'], ['liberi', 'Variabili libere'], ['particolare', 'Una soluzione particolare'], ['omogeneo', 'Omogeneo: generatore']];
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Matrice completa [a | b]' }), tab, tags,
  h('div', { class: 'riga' }, [opSel, lI, iSel, lJ, jSel, lL, lam, bApplica]), h('div', { class: 'riga' }, [bSugg, bAnnulla, bReset]), merr, storia,
  h('h3', { text: 'Soluzioni (esatte)', style: 'margin-top:12px' }), dati,
  h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }), h('div', {}, tipi.map(function (t) { return h('button', { class: 'eb', text: t[1], onclick: function () { nuova(t[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 5 });

 function leggiMossa() {
  var o = opSel.value, i = +iSel.value, j = +jSel.value, k = o === 'scambia' ? null : C.parseQ(lam.value);
  if (o !== 'scambia' && !k) return { err: 'λ deve essere un numero (anche −2/3).' };
  return o === 'scambia' ? { op: o, i: i, j: j } : o === 'scala' ? { op: o, i: i, k: k } : { op: o, i: i, j: j, k: k };
 }
 function impostaMossa(s) { opSel.value = s.op; iSel.value = s.i; if (s.j !== undefined) jSel.value = s.j; if (s.k) lam.value = fq(s.k); aggiornaCampi(); }
 function mossa(mv) {
  if (!st.M) return; if (mv.err) { st.errMossa = mv.err; upd(); return; }
  var r = applica(st.M, mv); if (r.err) { st.errMossa = r.err; upd(); return; }
  st.M = r.M; st.storia.push({ mv: mv, M: r.M }); st.errMossa = ''; upd();
 }
 function carica(txt) {
  var p = parseSistema(txt); if (p.err) { terr.textContent = p.err; return; }
  terr.textContent = ''; st.ex = null; st.esito = null; impostaSistema(p.M, p.n);
 }
 function impostaSistema(M, n) {
  st.M0 = M; st.M = M; st.n = n; st.storia = []; st.errMossa = ''; ta.value = testoSistema(M);
  [iSel, jSel].forEach(function (s, w) { s.innerHTML = ''; M.forEach(function (_, i) { s.appendChild(h('option', { value: i, text: 'R' + ped(i + 1) })); }); s.value = w === 0 ? (M.length > 1 ? 1 : 0) : 0; });
  vw.imposta({ dim: n === 2 ? 2 : 3 }); upd();
 }
 vw.disegna(function (D) {
  if (!st.M) return; var n = st.n, M = st.M, aperto = !st.ex || st.esito;
  if (n > 3) { D.schermo(14, 24, 'Il disegno c\'è con 2 o 3 incognite: qui ' + n + '.', '#9fb4ff'); return; }
  M.forEach(function (r, i) {
   var a = r.slice(0, n).map(C.toNum), d = C.toNum(r[n]); if (a.every(function (x) { return x === 0; })) return;
   if (n === 3) D.piano(a, d, COLR[i % COLR.length], 'R' + ped(i + 1));
   else { var nn = a[0] * a[0] + a[1] * a[1], P = [a[0] * d / nn, a[1] * d / nn, 0]; D.retta(P, [-a[1], a[0], 0], COLR[i % COLR.length], 'R' + ped(i + 1)); }
  });
  if (!aperto) return;
  var s = soluzioni(M, n); if (s.tipo === 'nessuna') return;
  var x0 = s.x0.map(C.toNum).concat(n === 2 ? [0] : []), B = s.base.map(function (v) { return v.map(C.toNum).concat(n === 2 ? [0] : []); });
  if (B.length === 0) D.punto(x0, '#ffffff', 'soluzione', 7);
  else if (B.length === 1) D.retta(x0, B[0], '#ffffff', 'W');
  else if (B.length === 2 && n === 3) { var nr = g.AlgVista3D._geo.cross(B[0], B[1]); D.piano(nr, g.AlgVista3D._geo.dot(nr, x0), '#ffffff', 'W'); }
 });
 function upd() {
  tab.innerHTML = ''; tags.innerHTML = ''; storia.innerHTML = '';
  if (!st.M) { tab.appendChild(h('div', { class: 'nt', text: 'Scegli un sistema dall\'elenco o scrivine uno.' })); kv.innerHTML = ''; pannelloDomanda(qbox, st, st.ex, esito, upd, verificaG); vw.ridisegna(); return; }
  var n = st.n, f = forma(st.M, n);
  tab.appendChild(tabellaMatrice(st.M, n, f.piv, true));
  tags.appendChild(h('span', { class: 'tag ' + (f.scalini ? 'si' : 'no'), text: (f.scalini ? '✓' : '·') + ' a scalini' }));
  tags.appendChild(h('span', { class: 'tag ' + (f.ridotta ? 'si' : 'no'), text: (f.ridotta ? '✓' : '·') + ' a scalini ridotta' }));
  if (f.contraddizioni) tags.appendChild(h('span', { class: 'tag', style: 'color:var(--rv);border-color:var(--rv)', text: 'riga 0 = c ≠ 0: impossibile' }));
  merr.textContent = st.errMossa;
  storia.textContent = st.storia.length ? 'Mosse: ' + st.storia.map(function (x) { return strMossa(x.mv); }).join(' · ') : 'Nessuna mossa ancora.';
  var s = soluzioni(st.M, n), r = [], invariato = stessoInsieme(st.M0, st.M, n);
  r.push(['incognite', n + '  (' + st.M.length + ' equazioni)']);
  if (f.scalini) {
   var libere = []; for (var j = 0; j < n; j++) if (f.piv.indexOf(j) < 0) libere.push(nomeX(j));
   r.push(['pivot', f.piv.filter(function (p) { return p >= 0; }).map(nomeX).join(', ') || 'nessuno']);
   r.push(['variabili libere', f.contraddizioni ? '— (prima conta la contraddizione)' : (libere.join(', ') || 'nessuna')]);
  } else r.push(['pivot e variabili libere', 'si leggono quando la matrice è a scalini']);
  r.push(['esito', s.tipo === 'nessuna' ? 'nessuna soluzione' : s.tipo === 'unica' ? 'una sola soluzione' : 'infinite soluzioni (' + s.base.length + ' parametr' + (s.base.length === 1 ? 'o' : 'i') + ')']);
  r.push(['insieme W', descriviSol(s, n)]);
  if (s.tipo !== 'nessuna') {
   r.push(['geometricamente', nomeInsieme(s.base.length, n)]);
   if (s.base.length) { r.push(['p (particolare)', fv(s.x0) + '  →  a·p = b ✓'], ['W₀ (omogeneo)', s.base.map(fv).join(', ') + '  →  a·v = 0 ✓'], ['struttura', 'W = p + W₀']); }
  }
  r.push(['dopo le mosse', invariato ? 'stesso insieme di soluzioni del sistema iniziale ✓' : 'ATTENZIONE: insieme cambiato']);
  kv.innerHTML = r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span>' + esc(z[1]) + '</span>'; }).join('');
  dati.classList.toggle('veil', !!(st.ex && !st.esito));
  sel.disabled = ta.disabled = bCarica.disabled = !!(st.ex && !st.esito);
  pannelloDomanda(qbox, st, st.ex, esito, upd, verificaG);
  if (st.ex) qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: function () { st.ex = null; st.esito = null; upd(); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
  vw.ridisegna();
 }
 function verificaG(e, txt) {
  if (e.forma === 'soluzione') return verificaUguale(txt, e.att);
  if (e.forma === 'numero') return verificaNumero(txt, e.att);
  if (e.forma === 'particolare') return verificaSoluzione(txt, e.M, e.n);
  if (e.forma === 'generatore') return verificaGeneratore(txt, e.base);
  return { ok: false };
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b4-' + st.ex.tool + '-' + (++st.n_es), ok); }
 function nuova(t) {
  var e = genGauss(t); if (!e || !e.M) return;
  var s = soluzioni(e.M, e.n); e.sol = descriviSol(s, e.n);
  st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; impostaSistema(e.M, e.n);
 }
 aggiornaCampi(); sel.value = 'C3'; ta.value = ESEMPI[2][2]; carica(ESEMPI[2][2]);
}

/* ======== V7 · Matrice come trasformazione ======== */
function toolTrasforma(el, opts) {
 var st = { dim: 2, T: PRESET2[9][2].map(function (r) { return r.slice(); }), t: 1, mostra: { griglia: true, quadrato: true, cerchio: true, retta: true, nucleo: true, fissi: false }, v: [1, 1, 0], ex: null, n: 0, punti: { ok: 0, tot: 0 } };
 var root = h('div', { class: 'av4' }); root.appendChild(h('style', { text: CSS }));
 var cv = h('canvas', {}), mxin = h('div', { class: 'mxin' }), merr = h('div', { class: 'err' });
 var bDim = h('button', { class: 'eb', onclick: function () { st.dim = st.dim === 2 ? 3 : 2; st.T = (st.dim === 2 ? PRESET2[9] : PRESET3[7])[2].map(function (r) { return r.slice(); }); st.ex = null; st.esito = null; costruisciPreset(); costruisciInput(); costruisciMostra(); vw.imposta({ dim: st.dim }); if (st.dim === 3) vw.vista('3d'); upd(); } });
 var psel = h('select', {});
 psel.onchange = function () { var P = (st.dim === 2 ? PRESET2 : PRESET3).filter(function (x) { return x[0] === psel.value; })[0]; if (P) { st.T = P[2].map(function (r) { return r.slice(); }); costruisciInput(); upd(); } };
 var sl = h('input', { type: 'range', min: 0, max: 100, value: 100 }), slab = h('span', { class: 'nt' });
 sl.oninput = function () { st.t = +sl.value / 100; upd(true); };
 var anim = null, bPlay = h('button', { class: 'eb', text: '▶ da I ad A', onclick: function () {
  if (anim) return; var t0 = null; st.t = 0;
  function passo(ts) { if (t0 === null) t0 = ts; var u = Math.min(1, (ts - t0) / 1600); st.t = u; sl.value = Math.round(u * 100); upd(true); if (u < 1) anim = (g.requestAnimationFrame || setTimeout)(passo); else anim = null; }
  anim = (g.requestAnimationFrame || setTimeout)(passo);
 } });
 var bt = {};
 var nomiMostra = function () { return st.dim === 2 ? [['griglia', 'griglia'], ['quadrato', 'quadrato unitario'], ['cerchio', 'cerchio x² + y² = 1'], ['retta', 'retta y = 1'], ['nucleo', 'nucleo'], ['fissi', 'punti fissi']] : [['griglia', 'griglia di z = 0'], ['quadrato', 'cubo unitario'], ['cerchio', 'sfera (3 cerchi massimi)'], ['retta', 'piano z = 0'], ['nucleo', 'nucleo'], ['fissi', 'punti fissi']]; };
 var mostraBox = h('div', { class: 'riga' });
 function costruisciMostra() { mostraBox.innerHTML = ''; nomiMostra().forEach(function (x) { bt[x[0]] = h('button', { class: 'eb', text: x[1], onclick: function () { st.mostra[x[0]] = !st.mostra[x[0]]; upd(); } }); mostraBox.appendChild(bt[x[0]]); }); }
 var kv = h('div', { class: 'kv' }), dati = h('div', {}, [kv]), qbox = h('div', { class: 'qbox' });
 var viste = h('span', {}, [['3d', 'Vista 3D'], ['xy', 'dall\'alto']].map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { vw.vista(x[0]); } }); }));
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'La matrice come trasformazione · A(v) = av' }), cv,
  h('div', { class: 'riga' }, [bPlay, h('label', { text: 't' }), sl, slab]), mostraBox, h('div', { class: 'riga' }, [bDim, viste]),
  h('p', { class: 'nt', text: 'In tenue la figura di partenza, a colori la sua immagine. Le frecce arancio, azzurra (e viola) sono A(e₁), A(e₂) (e A(e₃)): le colonne della matrice. L\'animazione passa per (1 − t)I + tA; trascina il punto giallo v (in 2D) per vedere A(v).' })]);
 var tipi = [['punto', 'Dove va v?'], ['nome', 'Che trasformazione è?'], ['nucleo', 'Nucleo'], ['fissi', 'Punti fissi']];
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Matrice a' }), h('div', { class: 'riga' }, [psel]), mxin, merr,
  h('h3', { text: 'Dati', style: 'margin-top:12px' }), dati,
  h('h3', { text: '★ Prevedi e verifica (in 2D)', style: 'margin-top:14px' }), h('div', {}, tipi.map(function (t) { return h('button', { class: 'eb', text: t[1], onclick: function () { nuova(t[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 4, dim: 2 });
 vw.maniglie.push({ get: function () { return st.v; }, set: function (P) { st.v = [P[0], P[1], 0]; upd(true); }, col: '#ffd24a', attiva: function () { return st.dim === 2 && (!st.ex || !!st.esito); } });
 function costruisciPreset() { psel.innerHTML = ''; psel.appendChild(h('option', { value: '', text: 'Matrici delle schede e degli appunti…' })); (st.dim === 2 ? PRESET2 : PRESET3).forEach(function (x) { psel.appendChild(h('option', { value: x[0], text: x[1] })); }); }
 function costruisciInput() {
  mxin.innerHTML = ''; var t = h('table', { class: 'mx' }), n = st.dim;
  for (var i = 0; i < n; i++) {
   var tr = h('tr', {}); if (i === 0) tr.appendChild(h('td', { class: 'lb', rowspan: n }));
   for (var j = 0; j < n; j++) (function (i, j) { var inp = h('input', { type: 'text', value: st.T[i][j] }); inp.disabled = !!(st.ex && !st.esito); inp.onchange = function () { st.T[i][j] = inp.value.trim(); upd(); }; tr.appendChild(h('td', {}, [inp])); })(i, j);
   if (i === 0) tr.appendChild(h('td', { class: 'rb', rowspan: n })); t.appendChild(tr);
  }
  mxin.appendChild(t);
 }
 var MAT = null;
 vw.disegna(function (D) {
  if (!MAT) return; var n = st.dim, F = MAT.F, nasc = st.ex && !st.esito, Ft = nasc ? interp(F, 0) : interp(F, st.t);
  function im(p) { var q = mvF(Ft, n === 2 ? [p[0], p[1]] : p); return n === 2 ? [q[0], q[1], 0] : q; }
  var L = 4, k;
  if (n === 2) {
   if (st.mostra.griglia) for (k = -L; k <= L; k++) { if (!k) continue; D.segmento(im([k, -L]), im([k, L]), 'rgba(159,180,255,0.35)', 1); D.segmento(im([-L, k]), im([L, k]), 'rgba(159,180,255,0.35)', 1); }
   D.segmento(im([-L, 0]), im([L, 0]), 'rgba(159,180,255,0.6)', 1.4); D.segmento(im([0, -L]), im([0, L]), 'rgba(159,180,255,0.6)', 1.4);
   if (st.mostra.quadrato) { D.poligono([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.25)'); D.poligono([im([0, 0]), im([1, 0]), im([1, 1]), im([0, 1])], 'rgba(81,207,102,0.22)', '#51cf66'); }
   if (st.mostra.cerchio) { var c0 = [], c1 = []; for (k = 0; k <= 72; k++) { var a = k / 72 * 2 * Math.PI; c0.push([Math.cos(a), Math.sin(a), 0]); c1.push(im([Math.cos(a), Math.sin(a)])); } for (k = 0; k < 72; k++) { D.segmento(c0[k], c0[k + 1], 'rgba(255,255,255,0.22)', 1); D.segmento(c1[k], c1[k + 1], '#ff6b9d', 2.2); } }
   if (st.mostra.retta) { D.segmento([-L, 1, 0], [L, 1, 0], 'rgba(255,255,255,0.22)', 1, true); D.segmento(im([-12, 1]), im([12, 1]), '#ffd24a', 2.2, true); }
   if (!nasc && st.t === 1 && MAT.info) {
    if (st.mostra.nucleo && MAT.info.nucleo.length === 1) { var kv0 = MAT.info.nucleo[0].map(function (x) { return typeof x === 'number' ? x : C.toNum(x); }); D.retta([0, 0, 0], [kv0[0], kv0[1], 0], '#ff4d4d', 'Ker'); }
    if (st.mostra.fissi && MAT.info.fissi.length === 1) { var fx = MAT.info.fissi[0].map(function (x) { return typeof x === 'number' ? x : C.toNum(x); }); D.retta([0, 0, 0], [fx[0], fx[1], 0], '#9ae6b4', 'fissi', true); }
   }
   D.vettore([0, 0, 0], im([1, 0]), '#ff9a3c', 'A(e₁)'); D.vettore([0, 0, 0], im([0, 1]), '#4dd4ff', 'A(e₂)');
   if (!nasc) { D.punto(st.v, '#ffd24a', 'v', 5); D.punto(im([st.v[0], st.v[1]]), '#ffd24a', 'A(v)', 6); D.segmento(st.v, im([st.v[0], st.v[1]]), 'rgba(255,210,74,0.5)', 1, true); }
  } else {
   if (st.mostra.griglia) for (k = -2; k <= 2; k++) { D.segmento(im([k, -2, 0]), im([k, 2, 0]), 'rgba(159,180,255,0.35)', 1); D.segmento(im([-2, k, 0]), im([2, k, 0]), 'rgba(159,180,255,0.35)', 1); }
   if (st.mostra.retta) { var sq = [[-2, -2, 0], [2, -2, 0], [2, 2, 0], [-2, 2, 0]]; D.poligono(sq.map(im), 'rgba(255,210,74,0.12)', 'rgba(255,210,74,0.6)'); }
   if (st.mostra.quadrato) { var V8 = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]; E.forEach(function (e2) { D.segmento(V8[e2[0]], V8[e2[1]], 'rgba(255,255,255,0.18)', 1); D.segmento(im(V8[e2[0]]), im(V8[e2[1]]), '#51cf66', 2); }); }
   if (st.mostra.cerchio) [[0, 1], [0, 2], [1, 2]].forEach(function (ax) { var prev = null; for (k = 0; k <= 60; k++) { var a = k / 60 * 2 * Math.PI, p = [0, 0, 0]; p[ax[0]] = Math.cos(a); p[ax[1]] = Math.sin(a); var q = im(p); if (prev) D.segmento(prev, q, '#ff6b9d', 1.8); prev = q; } });
   if (!nasc && st.t === 1 && MAT.info) {
    var toF = function (v) { return v.map(function (x) { return typeof x === 'number' ? x : C.toNum(x); }); };
    if (st.mostra.nucleo) { if (MAT.info.nucleo.length === 1) D.retta([0, 0, 0], toF(MAT.info.nucleo[0]), '#ff4d4d', 'Ker'); if (MAT.info.nucleo.length === 2) { var nr = g.AlgVista3D._geo.cross(toF(MAT.info.nucleo[0]), toF(MAT.info.nucleo[1])); D.piano(nr, 0, '#ff4d4d', 'Ker'); } }
    if (st.mostra.fissi) { if (MAT.info.fissi.length === 1) D.retta([0, 0, 0], toF(MAT.info.fissi[0]), '#9ae6b4', 'fissi', true); if (MAT.info.fissi.length === 2) { var nf = g.AlgVista3D._geo.cross(toF(MAT.info.fissi[0]), toF(MAT.info.fissi[1])); D.piano(nf, 0, '#9ae6b4', 'fissi'); } }
   }
   D.vettore([0, 0, 0], im([1, 0, 0]), '#ff9a3c', 'A(e₁)'); D.vettore([0, 0, 0], im([0, 1, 0]), '#4dd4ff', 'A(e₂)'); D.vettore([0, 0, 0], im([0, 0, 1]), '#c084fc', 'A(e₃)');
  }
 });
 function formula(M) {
  var n = st.dim, nomi = n === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
  if (!M.Q) return 'A(' + nomi.join(', ') + ') = (' + st.T.map(function (r) {
   var s = ''; r.forEach(function (a, j) { a = a.replace(/-/g, '−'); if (/^[+]?0(\.0*)?$/.test(a) || a === '−0') return; var neg = a[0] === '−', ab = neg ? a.slice(1) : a; s += (neg ? (s ? ' − ' : '−') : (s ? ' + ' : '')) + (ab === '1' ? '' : ab + '·') + nomi[j]; }); return s || '0';
  }).join(', ') + ')';
  return 'A(' + nomi.join(', ') + ') = (' + M.Q.map(function (r) {
   var s = ''; r.forEach(function (a, j) { if (C.isZ(a)) return; var ab = C.abs(a), seg = C.sgn(a) < 0 ? (s ? ' − ' : '−') : (s ? ' + ' : ''); s += seg + (C.eq(ab, C.ONE) ? '' : fq(ab)) + nomi[j]; }); return s || '0';
  }).join(', ') + ')';
 }
 function upd(soloDisegno) {
  bDim.textContent = st.dim === 2 ? 'Passa a R³' : 'Passa a R²'; bDim.disabled = !!st.ex && !st.esito;
  Object.keys(bt).forEach(function (k) { bt[k].classList.toggle('on', !!st.mostra[k]); });
  slab.textContent = 't = ' + st.t.toFixed(2).replace('.', ',');
  var M = leggiMatrice(st.T); merr.textContent = M.err || '';
  if (M.err) { MAT = null; vw.ridisegna(); return; }
  M.info = analizza(M); MAT = M;
  {
   var r = [], n = st.dim, info = M.info;
   r.push(['regola', formula(M)]);
   r.push(['colonne', (n === 2 ? ['A(e₁)', 'A(e₂)'] : ['A(e₁)', 'A(e₂)', 'A(e₃)']).map(function (nm, j) { return nm + ' = ' + (M.Q ? fv(M.Q.map(function (rr) { return rr[j]; })) : '(' + st.T.map(function (rr) { return rr[j]; }).join(', ') + ')'); }).join(';  ')]);
   if (n === 2 && (!st.ex || st.esito)) { var vv = [C.q(Math.round(st.v[0] * 2), 2), C.q(Math.round(st.v[1] * 2), 2)]; r.push(['v e A(v)', fv(vv) + ' ↦ ' + (M.Q ? fv(C.matvec(M.Q, vv)) : fvF(mvF(M.F, [C.toNum(vv[0]), C.toNum(vv[1])])))]); }
   r.push(['nucleo Ker(A)', descriviSottospazio(info.nucleo, n, info.esatta)]);
   r.push(['punti fissi', descriviSottospazio(info.fissi, n, info.esatta)]);
   r.push(['immagine', info.rango === n ? 'tutto R' + (n === 2 ? '²' : '³') : info.rango === 0 ? 'solo l\'origine' : info.rango === 1 ? 'una retta per l\'origine' : 'un piano per l\'origine']);
   r.push(['biettiva', info.biettiva ? 'sì (nucleo = {0}, nessuna informazione persa)' : 'no (punti diversi hanno la stessa immagine)']);
   if (!info.esatta) r.push(['nota', 'entrate con radici: nucleo e punti fissi calcolati in virgola mobile (≈)']);
   kv.innerHTML = r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span>' + esc(z[1]) + '</span>'; }).join('');
   dati.classList.toggle('veil', !!(st.ex && !st.esito));
   if (!soloDisegno) {
    pannelloDomanda(qbox, st, st.ex, esito, upd, function (e, txt) { return e.forma === 'vettore' ? verificaUguale(txt, e.att) : verificaGeneratore(txt, e.base); });
    if (st.ex) qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: function () { st.ex = null; st.esito = null; costruisciInput(); upd(); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
    if (st.ex && st.esito && !st.inputRiaperti) { st.inputRiaperti = true; costruisciInput(); }
   }
  }
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b4-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(tp) {
  var e = genTrasf(tp); if (st.dim !== 2) { st.dim = 2; vw.imposta({ dim: 2 }); costruisciPreset(); costruisciMostra(); }
  st.T = e.T; st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; st.inputRiaperti = false; st.t = 1; sl.value = 100;
  if (e.v) st.v = [C.toNum(e.v[0]), C.toNum(e.v[1]), 0];
  var M = leggiMatrice(e.T), info = analizza(M);
  e.sol = e.forma === 'vettore' ? fv(e.att) : e.forma === 'generatore' ? descriviSottospazio(info.fissi, 2, true) : e.opz[e.ok] + (tp === 'nucleo' ? ': ' + descriviSottospazio(info.nucleo, 2, true) : '');
  costruisciInput(); upd();
 }
 costruisciMostra(); costruisciPreset(); costruisciInput(); upd();
}

/* ======== V6 · Sistemi con parametro k (cursore) ========
 * Le entrate della matrice completa sono polinomi nel parametro (k, oppure λ, t, c, a, h). Calcolo esatto:
 * - rango "generico" di a e di [a | b] = ordine massimo di un minore che non è il polinomio nullo;
 * - il numero di pivot scende proprio nei k che annullano TUTTI i minori di quell'ordine, cioè nelle radici del loro MCD;
 * - le radici razionali si trovano con il teorema delle radici razionali, poi in ciascuna si risolve il sistema sostituendo k
 *   (frazioni esatte); eventuali radici irrazionali sono segnalate e non classificate (niente risultati approssimati spacciati per esatti).
 * Il cursore muove k su multipli di 1/10 (esatti) e si aggancia ai valori speciali; k si può anche scrivere (es. 1/3).
 * Pivot e "rango" qui sono solo un modo di contare i pivot di Gauss: il determinante (settimana 12) non viene nominato. */
var ZB = BigInt(0), UB = BigInt(1);
function bgcdL(a, b) { if (a < ZB) a = -a; if (b < ZB) b = -b; while (b) { var t = a % b; a = b; b = t; } return a; }
function ptrim(p) { p = p.slice(); while (p.length && C.isZ(p[p.length - 1])) p.pop(); return p; }
function pcost(x) { return ptrim([C.Q(x)]); }
function padd(a, b) { var r = []; for (var i = 0; i < Math.max(a.length, b.length); i++) r.push(C.add(a[i] || C.ZERO, b[i] || C.ZERO)); return ptrim(r); }
function pneg(a) { return a.map(C.neg); }
function psub(a, b) { return padd(a, pneg(b)); }
function pmul(a, b) {
 if (!a.length || !b.length) return [];
 var r = [], i, j; for (i = 0; i < a.length + b.length - 1; i++) r.push(C.ZERO);
 for (i = 0; i < a.length; i++) for (j = 0; j < b.length; j++) r[i + j] = C.add(r[i + j], C.mul(a[i], b[j]));
 return ptrim(r);
}
function pdeg(a) { return a.length - 1; } // polinomio nullo: −1
function peval(a, x) { x = C.Q(x); var s = C.ZERO; for (var i = a.length - 1; i >= 0; i--) s = C.add(C.mul(s, x), a[i]); return s; }
function pdivmod(a, b) {
 b = ptrim(b); if (!b.length) throw new Error('divisione per il polinomio nullo');
 var r = ptrim(a), db = pdeg(b), lb = b[db], q = [];
 for (var i = 0; i <= pdeg(r) - db; i++) q.push(C.ZERO);
 while (r.length && pdeg(r) >= db) {
  var c = C.div(r[r.length - 1], lb), s = pdeg(r) - db, sh = [];
  for (i = 0; i < s; i++) sh.push(C.ZERO);
  q[s] = c; r = psub(r, sh.concat(b.map(function (x) { return C.mul(c, x); })));
 }
 return { q: ptrim(q), r: r };
}
function pmonic(a) { if (!a.length) return a; var l = a[a.length - 1]; return a.map(function (x) { return C.div(x, l); }); }
function pgcd(a, b) { a = ptrim(a); b = ptrim(b); while (b.length) { var r = pdivmod(a, b).r; a = b; b = r; } return pmonic(a); }
var APICI = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function pstr(p, sym) {
 sym = sym || 'k'; p = ptrim(p); if (!p.length) return '0';
 var s = '';
 for (var e = p.length - 1; e >= 0; e--) {
  var c = p[e]; if (C.isZ(c)) continue;
  var a = C.abs(c), seg = C.sgn(c) < 0 ? (s ? ' − ' : '−') : (s ? ' + ' : ''), cs = fq(a);
  var mon = e === 0 ? '' : sym + (e > 1 ? String(e).split('').map(function (d) { return APICI[+d]; }).join('') : '');
  if (e > 0 && C.eq(a, C.ONE)) cs = ''; else if (e > 0 && cs.indexOf('/') > 0) cs = '(' + cs + ')';
  s += seg + cs + mon;
 }
 return s;
}
/* un'entrata: "3", "-1/2", "k", "1-k", "2k+1", "k^2-1", "k(k-1)", "(k+1)/2" → polinomio, oppure null */
function parsePoly(txt, sym) {
 var s = String(txt).replace(/−|–/g, '-').replace(/·|×/g, '*').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, ''), i = 0;
 function pk() { return s[i]; }
 function expr() {
  var neg = false, t; if (pk() === '+' || pk() === '-') { neg = pk() === '-'; i++; }
  t = term(); if (t === null) return null; if (neg) t = pneg(t);
  while (pk() === '+' || pk() === '-') { var op = s[i++], u = term(); if (u === null) return null; t = op === '+' ? padd(t, u) : psub(t, u); }
  return t;
 }
 function term() {
  var f = potenza(); if (f === null) return null;
  while (i < s.length) {
   var c = pk(), g2;
   if (c === '*') { i++; g2 = potenza(); if (g2 === null) return null; f = pmul(f, g2); }
   else if (c === '/') { i++; g2 = potenza(); if (g2 === null || pdeg(g2) !== 0) return null; f = f.map(function (x) { return C.div(x, g2[0]); }); }
   else if (c === '(' || c === sym || /[0-9]/.test(c)) { g2 = potenza(); if (g2 === null) return null; f = pmul(f, g2); }
   else break;
  }
  return f;
 }
 function potenza() {
  var b = atomo(); if (b === null) return null;
  if (pk() === '^') { i++; var m = /^\d+/.exec(s.slice(i)); if (!m) return null; i += m[0].length; var e = +m[0]; if (e > 6) return null; var r = [C.ONE]; for (var j = 0; j < e; j++) r = pmul(r, b); return r; }
  return b;
 }
 function atomo() {
  var c = pk(); if (c === undefined) return null;
  if (c === '(') { i++; var e = expr(); if (e === null || pk() !== ')') return null; i++; return e; }
  if (c === sym) { i++; return [C.ZERO, C.ONE]; }
  var m = /^\d+(?:\.\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; return pcost(C.parseQ(m[0])); }
  return null;
 }
 if (!s) return null;
 var r = expr(); return r === null || i !== s.length ? null : r;
}
var SIMBOLI = ['k', 'λ', 'µ', 't', 'c', 'a', 'h'];
function dividiEntrate(s) { // spazi o virgole separano le entrate, tranne dentro le parentesi
 var out = [], cur = '', lv = 0;
 for (var i = 0; i < s.length; i++) { var ch = s[i]; if (ch === '(') lv++; if (ch === ')') lv--; if (/[\s,]/.test(ch) && lv === 0) { if (cur) out.push(cur); cur = ''; } else cur += ch; }
 if (cur) out.push(cur); return out;
}
/* "k 1 1 | 0 ; 1 k 1 | 0 ; 1 1 k | 0" → {M (polinomi), n, sym} o {err} */
function parseSistemaK(txt) {
 txt = String(txt);
 var lettere = (txt.match(/[a-zλµ]/gi) || []).map(function (c) { return c.toLowerCase(); }).filter(function (c, i, a) { return a.indexOf(c) === i; });
 if (lettere.length > 1) return { err: 'Usa un solo parametro (trovati: ' + lettere.join(', ') + ').' };
 if (lettere.length && SIMBOLI.indexOf(lettere[0]) < 0) return { err: 'Il parametro può chiamarsi k, λ, µ, t, c, a oppure h.' };
 var sym = lettere[0] || 'k';
 var righe = txt.toLowerCase().split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(Boolean);
 if (!righe.length) return { err: 'Scrivi almeno una riga, es. 1 k | 2' };
 if (righe.length > 4) return { err: 'Al massimo 4 equazioni.' };
 var M = [], n = null;
 for (var i = 0; i < righe.length; i++) {
  var parti = righe[i].split('|');
  if (parti.length !== 2) return { err: 'Riga ' + (i + 1) + ': separa i coefficienti dal termine noto con | (es. 1 k | 2).' };
  var coefT = dividiEntrate(parti[0].trim()), tnT = dividiEntrate(parti[1].trim());
  if (tnT.length !== 1) return { err: 'Riga ' + (i + 1) + ': il termine noto deve essere una sola entrata (scrivi 2k+1 senza spazi, o tra parentesi).' };
  var coef = coefT.map(function (x) { return parsePoly(x, sym); }), tn = parsePoly(tnT[0], sym);
  if (!coef.length || coef.some(function (x) { return x === null; }) || tn === null) return { err: 'Riga ' + (i + 1) + ': entrata non valida. Esempi: 3, -1/2, ' + sym + ', 1-' + sym + ', 2' + sym + '+1, ' + sym + '^2-1, (' + sym + '+1)/2 (senza spazi dentro un\'entrata).' };
  if (n === null) n = coef.length; else if (coef.length !== n) return { err: 'Tutte le righe devono avere ' + n + ' coefficienti.' };
  M.push(coef.concat([tn]));
 }
 if (n > 4) return { err: 'Al massimo 4 incognite.' };
 if (!M.some(function (r) { return r.some(function (p) { return pdeg(p) >= 1; }); })) return { err: 'Nessun parametro: metti ' + sym + ' in almeno un\'entrata (per i sistemi senza parametro c\'è Gauss passo passo).' };
 return { M: M, n: n, sym: sym };
}
function testoSistemaK(M, sym) { return M.map(function (r) { return r.slice(0, -1).map(function (p) { return pstr(p, sym).replace(/ /g, ''); }).join(' ') + ' | ' + pstr(r[r.length - 1], sym).replace(/ /g, ''); }).join('\n'); }
function detP(M) {
 var n = M.length; if (n === 1) return M[0][0];
 var s = [];
 for (var j = 0; j < n; j++) {
  if (!M[0][j].length) continue;
  var minore = M.slice(1).map(function (r) { return r.filter(function (_, c) { return c !== j; }); });
  var t = pmul(M[0][j], detP(minore)); s = j % 2 ? psub(s, t) : padd(s, t);
 }
 return s;
}
function combinazioni(n, r) { var out = []; (function rec(st, acc) { if (acc.length === r) { out.push(acc.slice()); return; } for (var i = st; i < n; i++) { acc.push(i); rec(i + 1, acc); acc.pop(); } })(0, []); return out; }
/* numero di pivot per k generico (r) e polinomio G le cui radici sono i k dove scende (MCD dei minori r×r) */
function rangoGenerico(M) {
 var m = M.length, n = M[0].length;
 for (var r = Math.min(m, n); r >= 1; r--) {
  var G = null;
  combinazioni(m, r).forEach(function (R) { combinazioni(n, r).forEach(function (Cc) {
   var d = detP(R.map(function (i) { return Cc.map(function (j) { return M[i][j]; }); }));
   if (d.length) G = G === null ? pmonic(d) : pgcd(G, d);
  }); });
  if (G) return { r: r, G: G };
 }
 return { r: 0, G: [C.ONE] };
}
function divisori(N) { // N BigInt > 0 → divisori positivi (null se troppo grande)
 if (N > BigInt(1e12)) return null;
 var out = [], i = UB; for (; i * i <= N; i++) if (N % i === ZB) { out.push(i); if (i * i !== N) out.push(N / i); }
 return out;
}
/* radici razionali (senza ripetizioni, in ordine) e il fattore che resta senza radici razionali */
function radiciRazionali(p) {
 p = ptrim(p); var rad = [], completo = true;
 if (pdeg(p) <= 0) return { radici: [], resto: [C.ONE], completo: true };
 if (C.isZ(p[0])) { rad.push(C.ZERO); while (p.length && C.isZ(p[0])) p = p.slice(1); }
 var trovata = true;
 while (pdeg(p) >= 1 && trovata) {
  trovata = false;
  var L = p.reduce(function (l, x) { return l / bgcdL(l, x.d) * x.d; }, UB), I = p.map(function (x) { return x.n * (L / x.d); });
  var a0 = I[0] < ZB ? -I[0] : I[0], an = I[I.length - 1] < ZB ? -I[I.length - 1] : I[I.length - 1];
  var D0 = divisori(a0), Dn = divisori(an); if (!D0 || !Dn) { completo = false; break; }
  for (var i = 0; i < D0.length && !trovata; i++) for (var j = 0; j < Dn.length && !trovata; j++) for (var sg = 0; sg < 2 && !trovata; sg++) {
   var c = C.q(sg ? -D0[i] : D0[i], Dn[j]);
   if (C.isZ(peval(p, c))) { if (!rad.some(function (x) { return C.eq(x, c); })) rad.push(c); while (C.isZ(peval(p, c))) p = pdivmod(p, [C.neg(c), C.ONE]).q; trovata = true; }
  }
 }
 rad.sort(C.cmp);
 return { radici: rad, resto: pmonic(p), completo: completo };
}
function sostituisci(M, k) { return M.map(function (r) { return r.map(function (p) { return peval(p, k); }); }); }
function esitoIn(M, n, k) {
 var Mk = sostituisci(M, k), s = soluzioni(Mk, n);
 return { tipo: s.tipo, dim: s.tipo === 'nessuna' ? -1 : s.base.length, s: s, Mk: Mk };
}
function tipoDaRanghi(rA, rAb, n) { return rAb > rA ? { tipo: 'nessuna', dim: -1 } : { tipo: rA === n ? 'unica' : 'infinite', dim: n - rA }; }
/* analisi completa al variare di k */
function analizzaK(M, n) {
 var A = M.map(function (r) { return r.slice(0, n); }), gA = rangoGenerico(A), gAb = rangoGenerico(M);
 var gen = tipoDaRanghi(gA.r, gAb.r, n), RA = radiciRazionali(gA.G), RAb = radiciRazionali(gAb.G);
 var cand = RA.radici.slice(); RAb.radici.forEach(function (x) { if (!cand.some(function (y) { return C.eq(x, y); })) cand.push(x); });
 cand.sort(C.cmp);
 var speciali = cand.map(function (k0) { var e = esitoIn(M, n, k0); return { k: k0, tipo: e.tipo, dim: e.dim }; })
  .filter(function (s) { return s.tipo !== gen.tipo || s.dim !== gen.dim; });
 var irr = [];
 [RA.resto, RAb.resto].forEach(function (p) { if (pdeg(p) >= 1 && !irr.some(function (q2) { return !pdivmod(q2, p).r.length && pdeg(q2) === pdeg(p); })) irr.push(p); });
 return { gen: gen, speciali: speciali, irrazionali: irr, completo: RA.completo && RAb.completo, rA: gA.r, rAb: gAb.r, GA: gA.G, GAb: gAb.G };
}
/* esito alla k: quello generico, tranne nei valori speciali (per k razionale coincide con esitoIn: lo controllano i test) */
function esitoTesto(e, n) {
 if (e.tipo === 'nessuna') return 'nessuna soluzione';
 if (e.tipo === 'unica') return 'una sola soluzione';
 return 'infinite soluzioni (' + e.dim + ' parametr' + (e.dim === 1 ? 'o' : 'i') + (n <= 3 ? ': ' + nomeInsieme(e.dim, n) : '') + ')';
}
function riassuntoK(an, n, sym) {
 sym = sym || 'k';
 var L = [], sp = an.speciali.map(function (s) { return fq(s.k); });
 var esclusi = sp.length ? sym + ' ≠ ' + sp.join(', ') : 'ogni ' + sym;
 if (an.irrazionali.length) esclusi += (sp.length ? ' e ' : ' tranne ') + 'le radici di ' + an.irrazionali.map(function (p) { return pstr(p, sym) + ' = 0'; }).join(', ');
 L.push('Per ' + esclusi + ': ' + esitoTesto(an.gen, n) + '.');
 an.speciali.forEach(function (s) { L.push('Per ' + sym + ' = ' + fq(s.k) + ': ' + esitoTesto(s, n) + '.'); });
 if (an.irrazionali.length) L.push('Nelle radici irrazionali di ' + an.irrazionali.map(function (p) { return pstr(p, sym) + ' = 0'; }).join(', ') + ' il numero di pivot scende: vanno studiate a parte (il laboratorio calcola in modo esatto solo con k razionale).');
 if (!an.completo) L.push('Attenzione: coefficienti troppo grandi, la ricerca delle radici razionali non è completa.');
 return L;
}
/* risposta "valori di k": "1, -2" → insieme di razionali; confronto come insiemi */
function verificaValori(txt, att) {
 var t = String(txt).replace(/−/g, '-').trim();
 if (/^(nessun|mai|∅)/i.test(t)) return { ok: att.length === 0 };
 var parti = t.split(/\s*(?:[,;]|\se\s)\s*/).filter(Boolean), v = parti.map(C.parseQ);
 if (!parti.length || v.some(function (x) { return !x; })) return { ok: false, msg: 'Scrivi i valori separati da virgole, es. 1, −2 (o "nessuno").' };
 var u = []; v.forEach(function (x) { if (!u.some(function (y) { return C.eq(x, y); })) u.push(x); });
 return { ok: u.length === att.length && u.every(function (x) { return att.some(function (y) { return C.eq(x, y); }); }) };
}
var ESEMPI_K = [
 ['k22', 'Costruito: due rette, k nei coefficienti', '1 k | 1\nk 1 | 1'],
 ['kpar', 'Costruito: due piani paralleli o coincidenti', '1 1 1 | 1\n2 2 2 | k'],
 ['kret', 'Costruito: rette che ruotano', '1 2 | 3\n2 k | 6'],
 ['S51a', 'Scheda 5, es. 1a (λ → k)', 'k 1 1 | 0\n1 k 1 | 0\n1 1 k | 0'],
 ['S51b', 'Scheda 5, es. 1b (λ → k, in R⁴)', '1 1 1 1 | 0\n1 2 0 0 | 0\nk 0 -1 -1 | 0'],
 ['S51c', 'Scheda 5, es. 1c (λ → k)', '1 -2 | 1\n2 -1 | -1\n1 1 | k'],
 ['M113', 'Maffei 24/25, es. 11.3 (parametro c)', '2 -1 1 6 | 13\n1 1 5 3 | c^2+4\n0 1 3 1 | c\n1 0 2 3 | 7']
];
/* domande: sistemi casuali con k in 1–2 entrate, valori speciali razionali piccoli */
function genSistemaK(cond) {
 for (var tent = 0; tent < 800; tent++) {
  var n = pick([2, 2, 3]), m = n === 2 ? pick([2, 2, 3]) : pick([2, 3, 3]), M = [], i, j;
  for (i = 0; i < m; i++) { var r = []; for (j = 0; j <= n; j++) r.push(pcost(rnd(-3, 3))); M.push(r); }
  var quante = rnd(1, 2);
  for (var q2 = 0; q2 < quante; q2++) { i = rnd(0, m - 1); j = rnd(0, n); M[i][j] = pick([[C.Q(rnd(-2, 2)), C.ONE], [C.Q(rnd(-2, 2)), C.Q(-1)], [C.ZERO, C.Q(pick([2, -2]))]]).slice(); M[i][j] = ptrim(M[i][j]); }
  if (M.some(function (r2) { return r2.slice(0, n).every(function (p) { return !p.length; }); })) continue;
  var an = analizzaK(M, n);
  if (!an.speciali.length || an.irrazionali.length || !an.completo) continue;
  if (an.speciali.some(function (s) { return Math.abs(C.toNum(s.k)) > 4 || s.k.d > BigInt(2); })) continue;
  if (cond && !cond(an, n)) continue;
  return { M: M, n: n, sym: 'k', an: an };
 }
 return null;
}
function genParametro(tipo) {
 var e = { tipo: tipo }, S;
 var OPZ = ['nessuna soluzione', 'una sola soluzione', 'infinite soluzioni'], IDX = { nessuna: 0, unica: 1, infinite: 2 };
 if (tipo === 'kvalore') {
  S = genSistemaK(); if (!S) return null;
  var spec = Math.random() < 0.7, k0;
  if (spec) k0 = pick(S.an.speciali).k;
  else { do { k0 = C.Q(rnd(-3, 3)); } while (S.an.speciali.some(function (s) { return C.eq(s.k, k0); })); }
  var es = esitoIn(S.M, S.n, k0);
  e.k0 = k0; e.opz = OPZ; e.ok = IDX[es.tipo]; e.tool = 'kesito';
  e.testo = 'Quante soluzioni ha il sistema per k = ' + fq(k0) + '? (Sostituisci e fai Gauss, oppure guarda dove si annullano i pivot.)';
 } else if (tipo === 'kgenerico') {
  S = genSistemaK(); if (!S) return null;
  e.opz = OPZ; e.ok = IDX[S.an.gen.tipo]; e.tool = 'kesito';
  e.testo = 'Per k "generico" (cioè tutti i k tranne un numero finito di valori), quante soluzioni ha il sistema?';
 } else if (tipo === 'knessuna' || tipo === 'kinfinite') {
  var voluto = tipo === 'knessuna' ? 'nessuna' : 'infinite';
  S = genSistemaK(function (an) { return an.gen.tipo !== voluto && an.speciali.some(function (s) { return s.tipo === voluto; }); }); if (!S) return null;
  e.att = S.an.speciali.filter(function (s) { return s.tipo === voluto; }).map(function (s) { return s.k; });
  e.forma = 'valori'; e.tool = 'kvalori';
  e.testo = 'Per quali valori di k il sistema ha ' + (voluto === 'nessuna' ? 'NESSUNA soluzione' : 'INFINITE soluzioni') + '? Scrivili tutti, separati da virgole.';
 } else return null;
 e.M = S.M; e.n = S.n; e.sym = 'k'; e.sol = riassuntoK(S.an, S.n, 'k').join(' ');
 return e;
}
var TIPOCOL = { nessuna: '#ff6b6b', unica: '#51cf66', infinite: '#4dd4ff' };
function toolParametro(el, opts) {
 var st = { P: null, an: null, k: C.ZERO, ex: null, esito: null, n_es: 0, punti: { ok: 0, tot: 0 }, R: 5 };
 var root = h('div', { class: 'av4' }); root.appendChild(h('style', { text: CSS + '.av4 .kst{position:relative;height:46px;margin:10px 6px 4px;border-radius:8px}.av4 .kst .mk{position:absolute;top:2px;width:3px;height:26px;margin-left:-1.5px;border-radius:2px}.av4 .kst .lb2{position:absolute;top:30px;font-size:12px;transform:translateX(-50%);white-space:nowrap}.av4 .kst .cur{position:absolute;top:-6px;width:0;height:0;margin-left:-7px;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid #fff}.av4 input.kr{width:100%}.av4 .rias div{margin:3px 0}' }));
 var cv = h('canvas', {}), terr = h('div', { class: 'err' });
 var sel = h('select', {}, [h('option', { value: '', text: 'Scegli un sistema…' })].concat(ESEMPI_K.map(function (x) { return h('option', { value: x[0], text: x[1] }); })));
 var ta = h('textarea', { rows: 4, spellcheck: 'false' });
 var bCarica = h('button', { class: 'eb', text: 'Usa questo sistema', onclick: function () { carica(ta.value); } });
 sel.onchange = function () { var x = ESEMPI_K.filter(function (z) { return z[0] === sel.value; })[0]; if (x) { ta.value = x[2]; carica(x[2]); } };
 var slider = h('input', { type: 'range', class: 'kr', min: -50, max: 50, step: 1, value: 0, 'aria-label': 'valore del parametro' });
 var kin = h('input', { type: 'text', value: '0', title: 'scrivi k esatto: intero, frazione (1/3) o decimale' }), kerr = h('span', { class: 'err' });
 var kLab = h('label', { text: 'k =' }), bK = h('button', { class: 'eb', text: 'Vai', onclick: function () { var x = C.parseQ(kin.value); if (!x) { kerr.textContent = 'numero non valido'; return; } kerr.textContent = ''; impostaK(x); } });
 kin.onkeydown = function (ev) { if (ev.key === 'Enter') bK.onclick(); };
 var spBox = h('span', {}), strip = h('div', { class: 'kst' }), rias = h('div', { class: 'rias' });
 var tab = h('div', {}), tabR = h('div', {}), kv = h('div', { class: 'kv' }), dati = h('div', {}, [kv]), qbox = h('div', { class: 'qbox' }), coperto = h('div', {}, [h('h3', { text: 'Al variare di k (calcolo esatto)', style: 'margin-top:12px' }), strip, rias]);
 var viste = h('span', {}, [['3d', 'Vista 3D'], ['xy', 'dall\'alto']].map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { vw.vista(x[0]); } }); }));
 slider.oninput = function () {
  var x = C.q(+slider.value, 10), best = null;
  if (st.an) st.an.speciali.forEach(function (s) { var d = Math.abs(C.toNum(s.k) - C.toNum(x)); if (d <= 0.15 && (!best || d < best.d)) best = { d: d, k: s.k }; });
  st.k = best ? best.k : x; kin.value = fq(st.k); kerr.textContent = ''; upd(true);
 };
 var left = h('div', { class: 'pan' }, [h('h3', { text: 'Sistema con parametro · muovi k e guarda le equazioni' }), cv, h('div', { class: 'riga' }, [viste]),
  h('p', { class: 'nt', text: 'Ogni riga è una retta (2 incognite) o un piano (3 incognite), disegnata per il k scelto; in bianco le soluzioni. Il cursore si aggancia ai valori speciali di k.' }),
  h('div', { class: 'riga' }, [sel]), ta, h('div', { class: 'riga' }, [bCarica, h('span', { class: 'nt', 'data-grezzo': '1', text: 'Una riga per equazione: coefficienti | termine noto. Entrate senza spazi interni: 1-k, 2k+1, k^2-1, (k+1)/2.' })]), terr]);
 var tipi = [['kvalore', 'Quante soluzioni per k = …?'], ['kgenerico', 'k generico'], ['knessuna', 'Quando nessuna?'], ['kinfinite', 'Quando infinite?']];
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Matrice completa [a | b] con il parametro' }), tab,
  h('div', { class: 'riga' }, [slider]), h('div', { class: 'riga' }, [kLab, kin, bK, kerr, spBox]),
  h('h3', { text: 'Per il k scelto (frazioni esatte)', style: 'margin-top:10px' }), tabR, dati, coperto,
  h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }), h('div', {}, tipi.map(function (t) { return h('button', { class: 'eb', text: t[1], onclick: function () { nuova(t[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 var vw = g.AlgVista3D.crea(cv, { L: 5 });

 function impostaK(x) {
  st.k = x; var v = Math.round(C.toNum(x) * 10);
  if (Math.abs(v) > st.R * 10) { st.R = Math.min(50, Math.ceil(Math.abs(C.toNum(x))) + 1); slider.min = -st.R * 10; slider.max = st.R * 10; }
  slider.value = v; kin.value = fq(x); upd(true);
 }
 function carica(txt) {
  var p = parseSistemaK(txt); if (p.err) { terr.textContent = p.err; return; }
  terr.textContent = ''; st.ex = null; st.esito = null; impostaSistema(p);
 }
 function impostaSistema(p, k0) {
  st.P = p; st.an = analizzaK(p.M, p.n); ta.value = testoSistemaK(p.M, p.sym); kLab.textContent = p.sym + ' =';
  var mx = st.an.speciali.reduce(function (a, s) { return Math.max(a, Math.abs(C.toNum(s.k))); }, 0);
  st.R = Math.min(50, Math.max(5, Math.ceil(mx) + 1)); slider.min = -st.R * 10; slider.max = st.R * 10;
  vw.imposta({ dim: p.n === 2 ? 2 : 3 });
  impostaK(k0 || C.ZERO);
 }
 vw.disegna(function (D) {
  if (!st.P) return; var n = st.P.n, e = esitoIn(st.P.M, n, st.k), M = e.Mk, aperto = !st.ex || st.esito;
  if (n > 3) { D.schermo(14, 24, 'Il disegno c\'è con 2 o 3 incognite: qui ' + n + '.', '#9fb4ff'); return; }
  M.forEach(function (r, i) {
   var a = r.slice(0, n).map(C.toNum), d = C.toNum(r[n]); if (a.every(function (x) { return x === 0; })) return;
   if (n === 3) D.piano(a, d, COLR[i % COLR.length], 'R' + ped(i + 1));
   else { var nn = a[0] * a[0] + a[1] * a[1], P = [a[0] * d / nn, a[1] * d / nn, 0]; D.retta(P, [-a[1], a[0], 0], COLR[i % COLR.length], 'R' + ped(i + 1)); }
  });
  D.schermo(14, 22, st.P.sym + ' = ' + fq(st.k), '#ffffff');
  if (!aperto || e.tipo === 'nessuna') return;
  var s = e.s, x0 = s.x0.map(C.toNum).concat(n === 2 ? [0] : []), B = s.base.map(function (v) { return v.map(C.toNum).concat(n === 2 ? [0] : []); });
  if (B.length === 0) D.punto(x0, '#ffffff', 'soluzione', 7);
  else if (B.length === 1) D.retta(x0, B[0], '#ffffff', 'W');
  else if (B.length === 2 && n === 3) { var nr = g.AlgVista3D._geo.cross(B[0], B[1]); D.piano(nr, g.AlgVista3D._geo.dot(nr, x0), '#ffffff', 'W'); }
 });
 function disegnaStriscia(an, sym) {
  strip.innerHTML = ''; var R = st.R, pos = function (x) { return (Math.max(-R, Math.min(R, C.toNum(x))) + R) / (2 * R) * 100; };
  strip.style.background = 'linear-gradient(' + TIPOCOL[an.gen.tipo] + '55,' + TIPOCOL[an.gen.tipo] + '55) 0 4px/100% 22px no-repeat';
  [-R, 0, R].forEach(function (x) { strip.appendChild(h('span', { class: 'lb2', style: 'left:' + pos(C.Q(x)) + '%;color:var(--mu)', text: String(x).replace('-', '−') })); });
  an.speciali.forEach(function (s) {
   strip.appendChild(h('span', { class: 'mk', style: 'left:' + pos(s.k) + '%;background:' + TIPOCOL[s.tipo], title: sym + ' = ' + fq(s.k) }));
   strip.appendChild(h('span', { class: 'lb2', style: 'left:' + pos(s.k) + '%;color:' + TIPOCOL[s.tipo] + ';font-weight:700', text: fq(s.k) }));
  });
  strip.appendChild(h('span', { class: 'cur', style: 'left:' + pos(st.k) + '%' }));
 }
 function upd(soloK) {
  if (!st.P) return;
  var P = st.P, n = P.n, an = st.an, e = esitoIn(P.M, n, st.k), chiuso = !!(st.ex && !st.esito);
  tab.innerHTML = ''; tab.appendChild(tabellaMatrice(P.M, n, null, true, function (p) { return pstr(p, P.sym).replace(/ /g, ''); }));
  tabR.innerHTML = ''; var RR = C.rref(e.Mk, n), f = forma(RR.R, n);
  tabR.appendChild(h('div', { class: 'nt', text: 'Forma a scalini ridotta (pivot evidenziati):' })); tabR.appendChild(tabellaMatrice(RR.R, n, f.piv, true));
  var r = [];
  r.push(['pivot', RR.pivots.length + ' su ' + n + ' incognite' + (f.contraddizioni ? ' · riga 0 = c ≠ 0' : '')]);
  r.push(['esito', esitoTesto(e, n)]);
  r.push(['insieme W', descriviSol(e.s, n)]);
  kv.innerHTML = r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span' + (z[0] === 'esito' ? ' style="color:' + TIPOCOL[e.tipo] + ';font-weight:700"' : '') + '>' + esc(z[1]) + '</span>'; }).join('');
  disegnaStriscia(an, P.sym);
  rias.innerHTML = ''; riassuntoK(an, n, P.sym).forEach(function (l) { rias.appendChild(h('div', { text: l })); });
  spBox.innerHTML = ''; if (!chiuso) an.speciali.forEach(function (s) { spBox.appendChild(h('button', { class: 'eb', text: P.sym + ' = ' + fq(s.k), style: 'border-color:' + TIPOCOL[s.tipo], onclick: function () { impostaK(s.k); } })); });
  dati.classList.toggle('veil', chiuso); coperto.classList.toggle('veil', chiuso); tabR.classList.toggle('veil', chiuso);
  slider.disabled = kin.disabled = bK.disabled = sel.disabled = ta.disabled = bCarica.disabled = chiuso;
  if (!soloK) {
   pannelloDomanda(qbox, st, st.ex, esito, function () { upd(); }, function (e2, txt) { return verificaValori(txt, e2.att); });
   if (st.ex) qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: function () { st.ex = null; st.esito = null; upd(); } }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
  }
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b4-' + st.ex.tool + '-' + (++st.n_es), ok); }
 function nuova(t) {
  var e = genParametro(t); if (!e) return;
  st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; sel.value = '';
  var k0 = e.k0; if (!k0) { do { k0 = C.Q(rnd(-3, 3)); } while (analizzaK(e.M, e.n).speciali.some(function (s) { return C.eq(s.k, k0); })); }
  impostaSistema({ M: e.M, n: e.n, sym: e.sym }, k0); upd();
 }
 sel.value = 'S51a'; ta.value = ESEMPI_K[3][2]; carica(ESEMPI_K[3][2]); upd();
}

var TOOLS = [
 { id: 'gauss', title: 'Gauss passo per passo', desc: 'Le righe della matrice si muovono e le equazioni, rette o piani, girano intorno alle soluzioni. Tutti i sistemi delle schede e del compitino, una mossa alla volta.', largo: true, units: ['d4s-2', 'd4s-1', 'd4s-3', 'd5-1', 'd5-2', 'd6-4', 'd6-5'] },
 { id: 'parametro', title: 'Sistemi con parametro', desc: 'Si muove k e rette e piani si spostano: si vede quando le soluzioni sono una, nessuna o infinite. Gli esercizi della scheda 5 passo per passo, con Gauss sui polinomi.', largo: true, units: ['d4s-1', 'd4s-3', 'd5-2'] },
 { id: 'trasforma', title: 'Matrice come trasformazione (griglia, cerchio, nucleo, punti fissi in R² e R³)', units: ['d5-5', 'd5-4', 'd6-1', 'd6-2', 'd6-3'] },
 // nascosti: servono a rimettere "da rivedere" l'argomento giusto quando una domanda è sbagliata
 { id: 'gforma', title: 'Forma a scalini ridotta', units: ['d5-2'], nascosto: true },
 { id: 'gesito', title: 'Esito di un sistema', units: ['d4s-3'], nascosto: true },
 { id: 'gsol', title: 'Risolvere con Gauss', units: ['d4s-2'], nascosto: true },
 { id: 'gpart', title: 'Soluzione particolare', units: ['d6-5'], nascosto: true },
 { id: 'gomog', title: 'Sistema omogeneo', units: ['d6-4'], nascosto: true },
 { id: 'kesito', title: 'Sistema con parametro: esito', units: ['d4s-1'], nascosto: true },
 { id: 'kvalori', title: 'Sistema con parametro: valori speciali', units: ['d5-2'], nascosto: true },
 { id: 'tpunto', title: 'Prodotto matrice-vettore', units: ['d5-4'], nascosto: true },
 { id: 'tnome', title: 'Trasformazioni del piano', units: ['d5-5'], nascosto: true },
 { id: 'tnucleo', title: 'Nucleo', units: ['d6-4'], nascosto: true },
 { id: 'tfissi', title: 'Punti fissi', units: ['d6-2'], nascosto: true }
];
var nEsiti = 0;
g.AtlasAlgB4 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var a = h('div', {}), b = h('div', { style: 'margin-top:16px' });
  function esito(t, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b4-' + t + '-' + (++nEsiti), ok); }
  if (opts.tool === 'gauss') { el.appendChild(a); g.ALGLAB.gauss.mount(a, esito, opts.dati); return; }
  if (opts.tool === 'trasforma') { el.appendChild(a); toolTrasforma(a, opts); return; }
  if (opts.tool === 'parametro') { el.appendChild(a); g.ALGLAB.parametro.mount(a, esito, opts.dati); return; }
  var c = h('div', { style: 'margin-top:16px' });
  el.appendChild(a); el.appendChild(c); el.appendChild(b); g.ALGLAB.gauss.mount(a, esito, opts.dati); g.ALGLAB.parametro.mount(c, esito, opts.dati); toolTrasforma(b, opts);
 },
 _core: { parseSistema: parseSistema, testoSistema: testoSistema, applica: applica, strMossa: strMossa, forma: forma, soluzioni: soluzioni, stessoInsieme: stessoInsieme, suggerita: suggerita, descriviSol: descriviSol, nomeInsieme: nomeInsieme,
  genSistema: genSistema, genGauss: genGauss, verificaSoluzione: verificaSoluzione, verificaUguale: verificaUguale, verificaGeneratore: verificaGeneratore, verificaNumero: verificaNumero,
  parseVoce: parseVoce, leggiMatrice: leggiMatrice, analizza: analizza, nucleoF: nucleoF, mvF: mvF, interp: interp, genTrasf: genTrasf, descriviSottospazio: descriviSottospazio, NOMI: NOMI, PRESET2: PRESET2, PRESET3: PRESET3, ESEMPI: ESEMPI, TOOLS: TOOLS,
  parsePoly: parsePoly, pstr: pstr, peval: peval, pmul: pmul, padd: padd, psub: psub, pdivmod: pdivmod, pgcd: pgcd, detP: detP, parseSistemaK: parseSistemaK, testoSistemaK: testoSistemaK,
  rangoGenerico: rangoGenerico, ptrim: ptrim, radiciRazionali: radiciRazionali, sostituisci: sostituisci, esitoIn: esitoIn, analizzaK: analizzaK, riassuntoK: riassuntoK, verificaValori: verificaValori, genSistemaK: genSistemaK, genParametro: genParametro, ESEMPI_K: ESEMPI_K }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB4;
})(typeof window !== 'undefined' ? window : globalThis);
