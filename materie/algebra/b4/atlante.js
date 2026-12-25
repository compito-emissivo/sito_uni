/* Algebra lineare · Blocco 4 · Laboratori: Gauss passo per passo (lab_gauss.js), Sistemi con parametro (lab_parametro.js) e Matrice come trasformazione (lab_trasforma.js).
 * Qui stanno i conti provati dai test e usati anche altrove: sistemi scritti a mano e mosse sulle righe in frazioni esatte (AlgCore), insiemi di soluzioni,
 * polinomi nel parametro e casi speciali, nucleo e punti fissi di matrici scritte a mano, e i generatori delle domande di prima (id e tool nascosti restano validi).
 * Esiti con opts.onResult('atlas-b4-<tool>-<n>', ok), <tool> = uno dei tool nascosti. Test: tests/atlante_algebra_b4_test.js. Niente determinante: è della settimana 12. */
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

/* ======== sistemi pronti ======== */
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
 var s = String(txt).replace(/−|–/g, '-').replace(/·|×/g, '*').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (e) { return '^' + e.split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); }).join(''); }).replace(/\s+/g, ''), i = 0;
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
  if (pk() === '^') { i++; var m = /^\d+/.exec(s.slice(i)); if (!m) return null; i += m[0].length; var e = +m[0]; if (e > 8) return null; var r = [C.ONE]; for (var j = 0; j < e; j++) r = pmul(r, b); return r; }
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
var TOOLS = [
 { id: 'gauss', title: 'Gauss passo per passo', desc: 'Le righe della matrice si muovono e le equazioni, rette o piani, girano intorno alle soluzioni. Tutti i sistemi delle schede e del compitino, una mossa alla volta.', largo: true, units: ['d4s-2', 'd4s-1', 'd4s-3', 'd5-1', 'd5-2', 'd6-4', 'd6-5'] },
 { id: 'parametro', title: 'Sistemi con parametro', desc: 'Si muove k e rette e piani si spostano: si vede quando le soluzioni sono una, nessuna o infinite. Gli esercizi della scheda 5 passo per passo, con Gauss sui polinomi.', largo: true, units: ['d4s-1', 'd4s-3', 'd5-2'] },
 { id: 'trasforma', title: 'Matrice come trasformazione', desc: 'Il piano e lo spazio si deformano davanti a te: si trascinano le colonne e griglia, cerchio, cubo e sfera le seguono. Nucleo, preimmagini e punti fissi, con gli esercizi delle schede 5 e 6.', largo: true, units: ['d5-5', 'd5-4', 'd6-1', 'd6-2', 'd6-3'] },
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
 version: '2.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  function esito(t, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b4-' + t + '-' + (++nEsiti), ok); }
  (opts.tool ? [opts.tool] : ['gauss', 'parametro', 'trasforma']).forEach(function (t) { var a = document.createElement('div'); el.appendChild(a); g.ALGLAB[t].mount(a, esito, opts.dati); });
 },
 _core: { parseSistema: parseSistema, testoSistema: testoSistema, applica: applica, strMossa: strMossa, forma: forma, soluzioni: soluzioni, stessoInsieme: stessoInsieme, suggerita: suggerita, descriviSol: descriviSol, nomeInsieme: nomeInsieme,
  genSistema: genSistema, genGauss: genGauss, verificaSoluzione: verificaSoluzione, verificaUguale: verificaUguale, verificaGeneratore: verificaGeneratore, verificaNumero: verificaNumero,
  parseVoce: parseVoce, leggiMatrice: leggiMatrice, analizza: analizza, nucleoF: nucleoF, mvF: mvF, interp: interp, genTrasf: genTrasf, descriviSottospazio: descriviSottospazio, NOMI: NOMI, PRESET2: PRESET2, PRESET3: PRESET3, ESEMPI: ESEMPI, TOOLS: TOOLS,
  parsePoly: parsePoly, pstr: pstr, peval: peval, pmul: pmul, padd: padd, psub: psub, pdivmod: pdivmod, pgcd: pgcd, detP: detP, parseSistemaK: parseSistemaK, testoSistemaK: testoSistemaK,
  rangoGenerico: rangoGenerico, ptrim: ptrim, radiciRazionali: radiciRazionali, sostituisci: sostituisci, esitoIn: esitoIn, analizzaK: analizzaK, riassuntoK: riassuntoK, verificaValori: verificaValori, genSistemaK: genSistemaK, genParametro: genParametro, ESEMPI_K: ESEMPI_K }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB4;
})(typeof window !== 'undefined' ? window : globalThis);
