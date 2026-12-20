/* Test dei dati del Blocco 6 di Algebra (materie/algebra/b6/dati.js).
 * Ogni risposta è ricontrollata qui in modo indipendente: ranghi con il nucleo esatto (frazioni) e in parallelo con
 * un'eliminazione in virgola mobile scritta qui; coordinate ricalcolate e poi verificate ricombinando la base; nuclei e
 * immagini controllati per sostituzione; esempi ("esiste A con …") costruiti davvero come matrici e controllati; le formule
 * sulle dimensioni (Grassmann, rango–nullità, domanda 5 del compitino) confermate costruendo esempi che raggiungono il valore
 * e controllando che i valori più piccoli siano impossibili. Dove possibile si controlla che le opzioni sbagliate siano sbagliate. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/algebra/materia.js');
require('../materie/algebra/b6/dati.js');
var C = require('../materie/algebra/core/esatto.js'), V = C.V, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var m = SITO.byMateria.algebra, b = m.blocchi.filter(function (x) { return x.id === 'b6'; })[0], Qz = b.quesiti;
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b6-(RA\d+|Q\d+|S(9|10)\.\d+[a-f]?|C\d|M\d+\.\d+|D\d+)|ex-P1-20260218v[123]-5|ex-P2-20260218-(1[abc]|2[BA])|ex-C-20260721-1c)$/.test(v.id); }), b.voci.filter(function (v) { return !/^(b6-|ex-)/.test(v.id); }).map(function (v) { return v.id; }).join(','));
t('nessuna risposta incerta', Object.keys(Qz).every(function (id) { return Qz[id].a !== null; }));
t('ogni unità ha almeno una voce', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id; }); }); }));
t('id delle unità nuovi nella materia (d9-*, d10-*)', b.dispense.every(function (d) { return /^d(9|10)$/.test(d.id) && d.unita.every(function (u) { return u.id.indexOf(d.id + '-') === 0; }); }));
var altri = m.blocchi.filter(function (x) { return x.id !== 'b6'; }), idAltri = {};
altri.forEach(function (bb) { bb.voci.forEach(function (v) { idAltri[v.id] = 1; }); bb.dispense.forEach(function (d) { d.unita.forEach(function (u) { idAltri[u.id] = 1; }); }); });
t('nessun id ripetuto rispetto agli altri blocchi di algebra', b.voci.every(function (v) { return !idAltri[v.id]; }) && b.dispense.every(function (d) { return d.unita.every(function (u) { return !idAltri[u.id]; }); }));
t('risposte giuste distribuite (non sempre la stessa lettera)', [0, 1, 2, 3].filter(function (k) { return Object.keys(Qz).some(function (id) { return Qz[id].a === k; }); }).length === 4);
function A(id) { return Qz[id].a; }
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }

/* ---------- strumenti indipendenti ---------- */
function num(x) { return typeof x === 'number' ? x : C.toNum(x); }
function rangoF(M) { // eliminazione in virgola mobile con pivot parziale
 M = M.map(function (r) { return r.map(num); }); if (!M.length) return 0; var mm = M.length, n = M[0].length, r = 0;
 for (var c = 0; c < n && r < mm; c++) {
  var p = r; for (var i = r + 1; i < mm; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
  if (Math.abs(M[p][c]) < 1e-9) continue; var tmp = M[p]; M[p] = M[r]; M[r] = tmp;
  for (i = r + 1; i < mm; i++) { var f = M[i][c] / M[r][c]; for (var j = c; j < n; j++) M[i][j] -= f * M[r][j]; } r++;
 }
 return r;
}
function rango(vs) { if (!vs.length) return 0; var ex = C.rank(vs.map(V)), fl = rangoF(vs); if (ex !== fl) throw new Error('ranghi diversi ' + ex + ' ' + fl); return ex; }
function trasp(M) { return M[0].map(function (_, j) { return M.map(function (r) { return r[j]; }); }); }
function mv(M, x) { return M.map(function (r) { return r.reduce(function (s, a, j) { return C.add(s, C.mul(a, x[j])); }, C.ZERO); }); }
function veqQ(a, bb) { return a.length === bb.length && a.every(function (x, i) { return C.eq(C.Q(x), C.Q(bb[i])); }); }
function comb(base, c) { var o = base[0].map(function () { return C.ZERO; }); base.forEach(function (v, i) { o = o.map(function (x, k) { return C.add(x, C.mul(c[i], v[k])); }); }); return o; }
/* coordinate con un solve indipendente (Cramer/Gauss scritto qui) controllate ricombinando */
function coordinate(base, v) {
 var n = base.length, M = [], i, j, k;
 for (i = 0; i < n; i++) { M.push([]); for (j = 0; j < n; j++) M[i].push(C.Q(base[j][i])); M[i].push(C.Q(v[i])); }
 for (k = 0; k < n; k++) {
  var p = -1; for (i = k; i < n; i++) if (!C.isZ(M[i][k])) { p = i; break; } if (p < 0) return null;
  var tmp = M[p]; M[p] = M[k]; M[k] = tmp;
  for (i = 0; i < n; i++) if (i !== k) { var f = C.div(M[i][k], M[k][k]); for (j = k; j <= n; j++) M[i][j] = C.sub(M[i][j], C.mul(f, M[k][j])); }
 }
 var x = M.map(function (r, i2) { return C.div(r[n], r[i2]); });
 if (!veqQ(comb(base.map(V), x), v)) throw new Error('coordinate sbagliate');
 return x;
}
function dimKer(M) { return M[0].length - rango(M); }
/* nucleo: i vettori indicati devono stare nel nucleo, essere indipendenti ed essere tanti quanto dim Ker */
function baseNucleo(M, vs) { return vs.every(function (v) { return mv(M.map(V), V(v)).every(C.isZ); }) && rango(vs) === vs.length && vs.length === dimKer(M); }
function colonne(M, idx) { return idx.map(function (j) { return M.map(function (r) { return r[j]; }); }); }
function baseImmagine(M, vs) { var cols = colonne(M, M[0].map(function (_, j) { return j; })); return rango(vs) === vs.length && vs.length === rango(cols) && rango(cols.concat(vs)) === rango(cols); }
function stessoSpan(a, bb) { return rango(a) === rango(bb) && rango(a.concat(bb)) === rango(a); }
function nucleoE(M) { return C.nucleo(C.M(M)); } // solo per costruire esempi, i controlli sono per sostituzione

/* ---------- domande brevi ---------- */
t('Q1: solo {(2, 0), (1, 1)} è una base di R²', A('b6-Q1') === 2 && rango([[2, 0], [1, 1]]) === 2 && rango([[1, 2], [2, 4]]) === 1 && rango([[1, 0], [2, 0], [1, 1]]) === 2 /* genera ma 3 > 2 */);
t('Q2: (1,0,0), (0,1,0), (1,1,0) hanno rango 2 e stanno in z = 0', A('b6-Q2') === 2 && rango([[1, 0, 0], [0, 1, 0], [1, 1, 0]]) === 2);
t('Q3: (1,1,0) si completa con (1,0,0), (0,0,1) ma non con le altre scelte', A('b6-Q3') === 1 && rango([[1, 1, 0], [1, 0, 0], [0, 0, 1]]) === 3 && rango([[1, 1, 0], [2, 2, 0], [0, 0, 1]]) === 2 && rango([[1, 1, 0], [1, 1, 1], [0, 0, 1]]) === 2);
t('Q4: base di {0} = ∅ (opzione b)', /∅, dimensione 0/.test(giusta('b6-Q4')));
t('Q5: dim_R C = 2 con base {1, i}; {i, −i} è dipendente', A('b6-Q5') === 1 && rango([[0, 1], [0, -1]]) === 1);
// Q6: base canonica E_ij di M_2x3 come vettori di R⁶; monomi 1, x, x², x³
(function () { var E = []; for (var i = 0; i < 6; i++) { var e = [0, 0, 0, 0, 0, 0]; e[i] = 1; E.push(e); } t('Q6: dim M₂ₓ₃ = 6, dim R≤3[x] = 4', A('b6-Q6') === 0 && rango(E) === 6 && /6 e 4/.test(giusta('b6-Q6'))); })();
// Q7: 5 vettori di R⁴ casuali sono sempre dipendenti (rango ≤ 4)
(function () { var okk = true; for (var k = 0; k < 200; k++) { var vs = []; for (var i = 0; i < 5; i++) vs.push([0, 1, 2, 3].map(function () { return Math.floor(Math.random() * 11) - 5; })); if (rango(vs) === 5) okk = false; } t('Q7: cinque vettori in dimensione 4 sono dipendenti (prove a campione)', A('b6-Q7') === 1 && okk); })();
t('Q8: risposta b (d indipendenti in dimensione d)', A('b6-Q8') === 1);
t('Q9: 5 incognite, 2 pivot → dim 3 (esempio concreto)', A('b6-Q9') === 1 && dimKer([[1, 0, 2, 0, 1], [0, 1, 1, 3, 0]]) === 3);
t('Q10: (3, 1) = 2·(1, 0) + 1·(1, 1) → (2, 1)', A('b6-Q10') === 2 && veqQ(coordinate([[1, 0], [1, 1]], [3, 1]), [2, 1]));
t('Q11: la proiezione (x, y) ↦ (x, 0) ha rango 1; le altre rango 2', A('b6-Q11') === 3 && rango([[1, 0], [0, 0]]) === 1 && rango([[0, 1], [1, 0]]) === 2 && rango([[3, 0], [0, 3]]) === 2 && rango([[0, -1], [1, 0]]) === 2);
t('Q12: dimensioni uguali (4 = 4) → isomorfi', A('b6-Q12') === 1);
// Q13: in R⁴ due piani con intersezione di dimensione 0, 1, 2
(function () {
 function di(U, W) { return rango(U) + rango(W) - rango(U.concat(W)); }
 var e = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
 t('Q13: esempi con dim(U ∩ W) = 0, 1, 2 in R⁴', A('b6-Q13') === 1 && di([e[0], e[1]], [e[2], e[3]]) === 0 && di([e[0], e[1]], [e[1], e[2]]) === 1 && di([e[0], e[1]], [e[0], e[1]]) === 2);
})();
// Q14: in R⁷, dim U = 4, dim W = 5 → dim ∩ ≥ 2, e 2 si raggiunge, 4 anche
(function () {
 function e(i) { var v = [0, 0, 0, 0, 0, 0, 0]; v[i] = 1; return v; }
 function di(U, W) { return rango(U) + rango(W) - rango(U.concat(W)); }
 var minimo = 99, k; for (k = 0; k < 300; k++) { var U = [], W = [], i; for (i = 0; i < 4; i++) U.push([0, 1, 2, 3, 4, 5, 6].map(function () { return Math.floor(Math.random() * 7) - 3; })); for (i = 0; i < 5; i++) W.push([0, 1, 2, 3, 4, 5, 6].map(function () { return Math.floor(Math.random() * 7) - 3; })); if (rango(U) === 4 && rango(W) === 5) minimo = Math.min(minimo, di(U, W)); }
 t('Q14: dim(U ∩ W) ≥ 4 + 5 − 7 = 2; esempi con 2 e con 4', A('b6-Q14') === 0 && minimo >= 2 && di([e(0), e(1), e(2), e(3)], [e(2), e(3), e(4), e(5), e(6)]) === 2 && di([e(0), e(1), e(2), e(3)], [e(0), e(1), e(2), e(3), e(4)]) === 4);
})();
t('Q15: R⁵ → R³ con rango 3: dim Ker = 2 (esempio)', A('b6-Q15') === 2 && dimKer([[1, 0, 0, 1, 2], [0, 1, 0, 3, 1], [0, 0, 1, 1, 1]]) === 2);
(function () {
 var a = [[1, 2, 1], [1, 2, 3], [2, 4, 4]], R = C.rref(C.M(a));
 t('Q16: forma ridotta come nel testo, pivot nelle colonne 1 e 3', veqQ(R.R[0], [1, 2, 0]) && veqQ(R.R[1], [0, 0, 1]) && R.pivots.join() === '0,2');
 t('Q16: {(1,1,2), (1,3,4)} è base di Im; (1,0,0), (0,1,0) non stanno nemmeno in Im', A('b6-Q16') === 1 && baseImmagine(a, [[1, 1, 2], [1, 3, 4]]) && !baseImmagine(a, [[1, 0, 0], [0, 1, 0]]) && !baseImmagine(a, [[1, 1, 2], [2, 2, 4]]));
})();
t('Q17: R³ → R⁴: esempio iniettivo (rango 3), rango sempre ≤ 3 < 4', A('b6-Q17') === 1 && rango([[1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]]) === 3);
t('Q18: risposta a (iniettiva ⇒ isomorfismo in dimensione uguale)', A('b6-Q18') === 0);
t('Q19: A(3, −1) = 3(2, 1) − (1, 3) = (5, 0)', A('b6-Q19') === 1 && veqQ(mv(C.M([[2, 1], [1, 3]]), V([3, -1])), [5, 0]));
t('Q20: A(x, y) = (x + y, x + y) soddisfa le tre condizioni', A('b6-Q20') === 1 && veqQ(mv(C.M([[1, 1], [1, 1]]), V([1, 1])), [2, 2]) && veqQ(mv(C.M([[1, 1], [1, 1]]), V([1, 0])), [1, 1]));
(function () { var c1 = coordinate([[1, 1], [1, -1]], [0, 1]), c2 = coordinate([[1, 1], [1, -1]], [1, 0]);
 t('Q21: colonne = coordinate in F di A(e₁) = (0, 1) e A(e₂) = (1, 0) → [[1/2, 1/2], [−1/2, 1/2]]', A('b6-Q21') === 1 && veqQ(c1, ['1/2', '-1/2']) && veqQ(c2, ['1/2', '1/2'])); })();
t('Q22: taglia dim W × dim V = 5 × 3', A('b6-Q22') === 1);

/* ---------- scheda 9 ---------- */
t('S9.1a: rango 3 → base', A('b6-S9.1a') === 0 && rango([[1, 1, 1], [-1, 1, 0], [1, 0, -1]]) === 3);
t('S9.1b: contiene 0 → non base', A('b6-S9.1b') === 1 && rango([[0, 0, 0], [1, -2, 3], [-1, 0, 1]]) === 2);
t('S9.1c: rango 3 → base; la relazione dell\'opzione b è falsa', A('b6-S9.1c') === 0 && rango([[1, -1, 0], [1, 0, 1], [0, 2, 1]]) === 3 && !veqQ(comb([V([1, -1, 0]), V([1, 0, 1])], [C.Q(-2), C.Q(2)]), [0, 2, 1]));
t('S9.1d: 2e₁ − 4e₂ + e₃ = 0', A('b6-S9.1d') === 1 && veqQ(comb([V([1, -2, -1]), V([1, -1, 0]), V([2, 0, 2])], V([2, -4, 1])), [0, 0, 0]));
(function () {
 var E = [[1, 1, 0], [1, -1, 0], [0, 0, 1]], ok2 = true;
 [[[1, 0, 0], ['1/2', '1/2', 0]], [[0, 1, 0], ['1/2', '-1/2', 0]], [[0, 0, 1], [0, 0, 1]], [[-1, 2, 3], ['1/2', '-3/2', 3]]].forEach(function (z) { if (!veqQ(coordinate(E, z[0]), z[1])) ok2 = false; });
 // formula generale ((x + y)/2, (x − y)/2, z) su vettori casuali
 for (var k = 0; k < 50; k++) { var x = Math.floor(Math.random() * 21) - 10, y = Math.floor(Math.random() * 21) - 10, z = Math.floor(Math.random() * 21) - 10; if (!veqQ(coordinate(E, [x, y, z]), [C.q(x + y, 2), C.q(x - y, 2), z])) ok2 = false; }
 t('S9.2: coordinate nella base E (quattro vettori e formula generale)', A('b6-S9.2') === 0 && ok2);
})();
// S9.3: polinomi come vettori dei coefficienti (c₀, …, cₙ)
(function () {
 function mono(n, k) { var v = []; for (var i = 0; i <= n; i++) v.push(i === k ? 1 : 0); return v; }
 function somma(n, k) { var v = []; for (var i = 0; i <= n; i++) v.push(i <= k ? 1 : 0); return v; }
 function binom(n, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - i + 1) / i; return r; }
 function unoMenoX(n, k) { var v = []; for (var i = 0; i <= n; i++) v.push(i <= k ? binom(k, i) * (i % 2 ? -1 : 1) : 0); return v; }
 var okb = true;
 for (var n = 1; n <= 6; n++) {
  var a = [], bb = [], c = [], d = [];
  for (var k = 0; k <= n; k++) { a.push(mono(n, k)); bb.push(somma(n, k)); d.push(unoMenoX(n, k)); }
  for (k = 0; k < n; k++) { var v = mono(n, k); v[k + 1] = 1; c.push(v); }
  if (rango(a) !== n + 1 || rango(bb) !== n + 1 || rango(d) !== n + 1 || c.length !== n) okb = false;
 }
 t('S9.3: (a), (b), (d) basi per n = 1…6; (c) ha n elementi', A('b6-S9.3') === 1 && okb);
 var p = [3, 5, -7, 2];
 var ca = coordinate([mono(3, 0), mono(3, 1), mono(3, 2), mono(3, 3)], p), cb = coordinate([somma(3, 0), somma(3, 1), somma(3, 2), somma(3, 3)], p), cd = coordinate([unoMenoX(3, 0), unoMenoX(3, 1), unoMenoX(3, 2), unoMenoX(3, 3)], p);
 t('S9.3c: coordinate (3, 5, −7, 2), (−2, 12, −9, 2), (3, 3, −1, −2)', A('b6-S9.3c') === 0 && veqQ(ca, [3, 5, -7, 2]) && veqQ(cb, [-2, 12, -9, 2]) && veqQ(cd, [3, 3, -1, -2]));
 // controllo diretto di (d) valutando in punti: Σ cᵢ (1 − x)ⁱ = p(x)
 var okv = [-2, -1, 0, 0.5, 1, 3].every(function (x) { var s = 3 + 3 * (1 - x) - Math.pow(1 - x, 2) - 2 * Math.pow(1 - x, 3), pv = 2 * x * x * x - 7 * x * x + 5 * x + 3; return Math.abs(s - pv) < 1e-9; });
 t('S9.3c: verifica per valutazione di 3 + 3(1 − x) − (1 − x)² − 2(1 − x)³', okv);
})();
// S9.4: le condizioni p(0) = p(1) = p(2) = 0 su R≤4[x] (coefficienti c0..c4) → nucleo di dimensione 2
(function () {
 var M = [[1, 0, 0, 0, 0], [1, 1, 1, 1, 1], [1, 2, 4, 8, 16]];
 var q1 = [0, 2, -3, 1, 0], q2 = [0, 0, 2, -3, 1]; // x(x−1)(x−2) = x³ − 3x² + 2x ; x²(x−1)(x−2) = x⁴ − 3x³ + 2x²
 t('S9.4: dim W = 2 e {x(x−1)(x−2), x²(x−1)(x−2)} è base', A('b6-S9.4') === 1 && baseNucleo(M, [q1, q2]) && !baseNucleo(M, [q1]));
})();
// S9.5: Cⁿ come R²ⁿ: (z₁, …, zₙ) ↦ (Re z₁, Im z₁, …); eₖ e i·eₖ diventano i vettori canonici
(function () { var okc = true; for (var n = 1; n <= 4; n++) { var vs = []; for (var k = 0; k < n; k++) { var re = [], im = []; for (var j = 0; j < 2 * n; j++) { re.push(j === 2 * k ? 1 : 0); im.push(j === 2 * k + 1 ? 1 : 0); } vs.push(re, im); } if (rango(vs) !== 2 * n) okc = false; } t('S9.5: dim_R Cⁿ = 2n (n = 1…4)', A('b6-S9.5') === 1 && okc); })();
t('S9.6: dim 2 con base {(−1, 0, 1, 0), (0, 1, 0, 1)}; l\'opzione b non sta in W', A('b6-S9.6') === 0 && baseNucleo([[1, 0, 1, 0], [0, 1, 0, -1]], [[-1, 0, 1, 0], [0, 1, 0, 1]]) && !baseNucleo([[1, 0, 1, 0], [0, 1, 0, -1]], [[1, 0, 1, 0], [0, 1, 0, -1]]));
t('S9.7a: coordinate (1,1,0), (0,1,1), (1,0,1) di rango 3', A('b6-S9.7a') === 0 && rango([[1, 1, 0], [0, 1, 1], [1, 0, 1]]) === 3);
t('S9.7b: coordinate (1,1,0), (1,−1,0), (1,−1,1) di rango 3', A('b6-S9.7b') === 1 && rango([[1, 1, 0], [1, -1, 0], [1, -1, 1]]) === 3);
t('S9.7c: rango 2 e 2(1,1,0) = (1,1,1) + (1,1,−1)', A('b6-S9.7c') === 1 && rango([[1, 1, 0], [1, 1, 1], [1, 1, -1]]) === 2);

/* ---------- scheda 10 ---------- */
(function () {
 function di(U, W) { return rango(U) + rango(W) - rango(U.concat(W)); }
 var minimo = 9; for (var k = 0; k < 200; k++) { var U = [rv3(), rv3()], W = [rv3(), rv3()]; if (rango(U) === 2 && rango(W) === 2) minimo = Math.min(minimo, di(U, W)); }
 function rv3() { return [0, 1, 2].map(function () { return Math.floor(Math.random() * 7) - 3; }); }
 t('S10.1: in R³ due piani si incontrano almeno in una retta; in R⁴ ⟨e₁, e₂⟩ ∩ ⟨e₃, e₄⟩ = {0}', A('b6-S10.1') === 1 && minimo >= 1 && di([[1, 0, 0, 0], [0, 1, 0, 0]], [[0, 0, 1, 0], [0, 0, 0, 1]]) === 0);
})();
(function () {
 var E1 = [[1, 1, 1, 1]], E2 = [[1, 1, 0, 0], [0, 0, 1, -1]];
 var d1 = dimKer(E1), d2 = dimKer(E2), dI = dimKer(E1.concat(E2));
 var B1 = nucleoE(E1).map(function (v) { return v.map(C.toNum); }), B2 = nucleoE(E2).map(function (v) { return v.map(C.toNum); });
 var dS = rango(B1.concat(B2));
 t('S10.2: 3, 2, 1, 4 (e Grassmann torna)', A('b6-S10.2') === 0 && d1 === 3 && d2 === 2 && dI === 1 && dS === 4 && dS + dI === d1 + d2);
})();
t('S10.3: 16 + 19 − 24 = 11 ≤ dim ≤ min(16, 19) = 16', A('b6-S10.3') === 1 && 16 + 19 - 24 === 11);
(function () {
 var casi = [['a', [[2, 1, 1], [1, -1, 0]], 1, 2, false], ['b', [[1, -2, 1], [0, 0, 0]], 2, 1, false], ['c', [[2, 0], [1, 3], [1, 0]], 0, 2, false],
  ['d', [[1, 1], [2, 2], [3, 3]], 1, 1, false], ['e', [[2, 1, 0], [0, 1, 0], [1, 1, 0]], 1, 2, false], ['f', [[2, 1, 0], [0, 1, 1], [1, 0, 1]], 0, 3, true]];
 casi.forEach(function (c) {
  var M = c[1], r = rango(M), k = M[0].length - r, inv = M.length === M[0].length && r === M.length;
  var testo = giusta('b6-S10.4' + c[0]);
  t('S10.4' + c[0] + ': Ker ' + c[2] + ', Im ' + c[3] + (c[4] ? ', invertibile' : ', non invertibile'), k === c[2] && r === c[3] && inv === c[4] && testo.indexOf('Ker ' + k + ', Im ' + r) === 0 && (/; invertibile/.test(testo) === inv));
 });
})();
(function () {
 function KI(M) { return { k: nucleoE(M), r: rango(M) }; }
 function contenuto(X, Y) { return rango(Y.concat(X)) === rango(Y); } // ⟨X⟩ ⊆ ⟨Y⟩
 var A5 = [[0, 0, 0], [0, 0, 0], [1, 0, 0]], kA = nucleoE(A5), imA = colonne(A5, [0, 1, 2]);
 t('S10.5a: A(x,y,z) = (0,0,x): Ker di dim 2 contiene Im di dim 1', A('b6-S10.5a') === 0 && kA.length === 2 && rango(imA) === 1 && contenuto(imA, kA) && !contenuto(kA, imA));
 var B5 = [[0, 1, 0], [0, 0, 1], [0, 0, 0]], kB = nucleoE(B5), imB = colonne(B5, [0, 1, 2]);
 t('S10.5b: B(x,y,z) = (y,z,0): Ker = asse x di dim 1 dentro Im di dim 2', A('b6-S10.5b') === 1 && kB.length === 1 && rango(imB) === 2 && contenuto(kB, imB) && !contenuto(imB, kB));
 // c: dim Ker = dim Im con somma 3 è impossibile; e l'esempio dell'opzione d non funziona
 var D5 = [[0, 0, 0], [1, 0, 0], [0, 1, 0]], kD = nucleoE(D5), imD = colonne(D5, [0, 1, 2]);
 t('S10.5c: impossibile (3 dispari); C(x,y,z) = (0,x,y) ha Ker ≠ Im', A('b6-S10.5c') === 1 && 3 % 2 === 1 && !(contenuto(kD, imD) && contenuto(imD, kD)));
 var P = [[1, 0, 0], [0, 1, 0], [0, 0, 0]];
 t('S10.5d: per la proiezione Ker + Im = R³', A('b6-S10.5d') === 1 && rango(nucleoE(P).concat(colonne(P, [0, 1, 2]))) === 3);
})();
(function () { // S10.6: D sui polinomi di grado ≤ n, matrice (n+1)×(n+1)
 var okd = true; for (var n = 1; n <= 6; n++) { var M = []; for (var i = 0; i <= n; i++) { var r = []; for (var j = 0; j <= n; j++) r.push(j === i + 1 ? j : 0); M.push(r); }
  var k = nucleoE(M); if (k.length !== 1 || !veqQ(k[0], [1].concat(new Array(n).fill(0))) || rango(M) !== n) okd = false; }
 t('S10.6: Ker = costanti (dim 1), Im di dim n (n = 1…6)', A('b6-S10.6') === 1 && okd);
})();
t('S10.7: A(x,y,z) = ((x−y)/2, (x+y)/2) soddisfa le due condizioni', A('b6-S10.7') === 1 && veqQ(mv(C.M([['1/2', '-1/2', 0], ['1/2', '1/2', 0]]), V([1, -1, 1])), [1, 0]) && veqQ(mv(C.M([['1/2', '-1/2', 0], ['1/2', '1/2', 0]]), V([1, 1, 1])), [0, 1]) && rango([[1, -1, 1], [1, 1, 1]]) === 2);
t('S10.8: (−3, 2) = −(1, −1) − (2, −1), quindi A(−3, 2) sarebbe (−1, −1)', A('b6-S10.8') === 1 && veqQ(coordinate([[1, -1], [2, -1]], [-3, 2]), [-1, -1]));
(function () {
 var M = [[2, 5, -7, 0], [1, -1, 0, 0], [0, 2, -2, 0]];
 var kerOK = baseNucleo(M, [[1, 1, 1, 0], [0, 0, 0, 1]]), imOK = stessoSpan(colonne(M, [0, 1, 2, 3]).filter(function (c) { return c.some(function (x) { return x; }); }), [[2, 1, 0], [5, -1, 2]]);
 var Mc = [[2, 5, 0, 0], [1, -1, 0, 0], [0, 2, 0, 0]], Md = [[2, 5, -7, 1], [1, -1, 0, 0], [0, 2, -2, 0]];
 t('S10.9: A(x,y,z,t) = (2x + 5y − 7z, x − y, 2y − 2z) ha il nucleo e l\'immagine richiesti; c) e d) no', A('b6-S10.9') === 1 && kerOK && imOK && !baseNucleo(Mc, [[1, 1, 1, 0], [0, 0, 0, 1]]) && !baseNucleo(Md, [[1, 1, 1, 0], [0, 0, 0, 1]]));
})();
(function () { // S10.10 con radicali: controllo numerico in doppia precisione
 var s2 = Math.SQRT2, s3 = Math.sqrt(3), s6 = Math.sqrt(6);
 var f1 = [2, 0, -5], f2 = [s3, -s2, 5], f3 = [0, 0, 7];
 function Af(x) { return [0, 1, 2].map(function (i) { return x[0] * f1[i] + x[1] * f2[i] + x[2] * f3[i]; }); }
 var det = f1[0] * (f2[1] * f3[2] - f3[1] * f2[2]) - f2[0] * (f1[1] * f3[2] - f3[1] * f1[2]) + f3[0] * (f1[1] * f2[2] - f2[1] * f1[2]);
 function cl(a, bb) { return a.every(function (x, i) { return Math.abs(x - bb[i]) < 1e-9; }); }
 t('S10.10a: det(f₁ f₂ f₃) = −14√2 ≠ 0 e A(x,y,z) = (2x + √3y, −√2y, −5x + 5y + 7z)', A('b6-S10.10a') === 1 && Math.abs(det + 14 * s2) < 1e-9 && cl(Af([1.5, -2, 0.25]), [3 - 2 * s3, 2 * s2, -7.5 - 10 + 1.75]));
 var c = [(s6 - 3) / 2, -s2, (5 * s6 + 10 * s2 - 7) / 14];
 var cw = [(s6 - 3) / 2, s2, (5 * s6 - 10 * s2 - 7) / 14];
 t('S10.10b: c₁f₁ + c₂f₂ + c₃f₃ = (−3, 2, 4) con i coefficienti dell\'opzione b (non con quelli della c)', A('b6-S10.10b') === 1 && cl(Af(c), [-3, 2, 4]) && !cl(Af(cw), [-3, 2, 4]));
 t('S10.10c: A(−3, 2, 4) = (2√3 − 6, −2√2, 53); nella base f le coordinate sono (−3, 2, 4) per definizione', A('b6-S10.10c') === 0 && cl(Af([-3, 2, 4]), [2 * s3 - 6, -2 * s2, 53]));
})();
(function () {
 var a = [[1, 0, 1, 1], [2, -1, 3, 0], [3, 1, 2, 0]];
 t('S10.11a: Ker = ⟨(−1, 1, 1, 0)⟩, Im = R³ con le colonne 1, 2, 4', A('b6-S10.11a') === 0 && baseNucleo(a, [[-1, 1, 1, 0]]) && baseImmagine(a, colonne(a, [0, 1, 3])) && C.rref(C.M(a)).pivots.join() === '0,1,3');
 t('S10.11a: l\'opzione b ha un vettore fuori dal nucleo', !baseNucleo(a, [[1, 1, -1, 0]]));
 var bm = [[1, 5, 7], [3, -1, 2], [-5, 7, 3], [4, 4, 9]];
 t('S10.11b: Ker = ⟨(−17, −19, 16)⟩, Im = ⟨colonne 1 e 2⟩', A('b6-S10.11b') === 1 && baseNucleo(bm, [[-17, -19, 16]]) && baseImmagine(bm, colonne(bm, [0, 1])) && !baseNucleo(bm, [[17, 19, 16]]) && !baseImmagine(bm, [[1, 0, 0, 0], [0, 1, 0, 0]]));
})();
(function () {
 function A12(x) { return [x[0] - x[1] + 2 * x[2], 3 * x[0] + 2 * x[1] - x[2], 4 * x[0] + x[1] + x[2], 7 * x[0] + 3 * x[1]]; }
 var can = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(A12); // colonne
 t('S10.12a: colonne A(e₁), A(e₂), A(e₃) = righe (1,−1,2), (3,2,−1), (4,1,1), (7,3,0)', A('b6-S10.12a') === 1 && JSON.stringify(trasp(can)) === JSON.stringify([[1, -1, 2], [3, 2, -1], [4, 1, 1], [7, 3, 0]]));
 var E = [[1, 1, 0], [2, -3, 0], [1, 2, 3]], F = [[0, 1, 1, 2], [1, 0, 1, 1], [0, 0, 1, 1], [0, 0, 0, 1]];
 var cols = E.map(function (e) { return coordinate(F, A12(e)); });
 t('S10.12b: m_F,E(A) ha righe (5, 0, 4), (0, 5, 5), (0, 0, 0), (0, 0, 0)', A('b6-S10.12b') === 1 && veqQ(cols[0], [5, 0, 0, 0]) && veqQ(cols[1], [0, 5, 0, 0]) && veqQ(cols[2], [4, 5, 0, 0]) && rango(F) === 4 && rango(E) === 3);
})();

/* ---------- esercizi degli appunti e delle note ---------- */
t('C1: {(1,2)} indipendente ma rango 1 < 2; {(1,2),(2,4)} rango 1', A('b6-C1') === 0 && rango([[1, 2]]) === 1 && rango([[1, 2], [2, 4]]) === 1);
t('C2: {(−1,1,0), (−1,0,1)} è base di x + y + z = 0; {(1,−1,0), (−1,1,0)} no', A('b6-C2') === 1 && baseNucleo([[1, 1, 1]], [[-1, 1, 0], [-1, 0, 1]]) && !baseNucleo([[1, 1, 1]], [[1, -1, 0], [-1, 1, 0]]));
t('C3: {(1,1,0), (0,1,1), (0,0,1)} base; la a) è dipendente', A('b6-C3') === 1 && rango([[1, 1, 0], [0, 1, 1], [0, 0, 1]]) === 3 && rango([[1, 1, 0], [2, 2, 0], [0, 0, 1]]) === 2);
t('C4: controesempi in R⁴: e₁, e₂, e₃, e₁ + e₂ non base; ⟨e₁, e₂, e₃⟩ ≠ R⁴', A('b6-C4') === 0 && rango([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [1, 1, 0, 0]]) === 3 && rango([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]]) === 3);
(function () { var S = [[1, 1, -1, 2], [2, 2, 1, 1], [3, 3, 0, 3]];
 t('C5: dim 2 e base {(−1,1,0,0), (−1,0,1,1)}; la c) non risolve', A('b6-C5') === 0 && baseNucleo(S, [[-1, 1, 0, 0], [-1, 0, 1, 1]]) && !baseNucleo(S, [[1, 1, 0, 0], [1, 0, 1, 1]])); })();
(function () { var okc = true; for (var k = 0; k < 40; k++) { var x = Math.floor(Math.random() * 21) - 10, y = Math.floor(Math.random() * 21) - 10; if (!veqQ(coordinate([[-1, 1], [2, 1]], [x, y]), [C.q(-x + 2 * y, 3), C.q(x + y, 3)])) okc = false; } t('C6: t = (−x + 2y)/3, u = (x + y)/3', A('b6-C6') === 1 && okc); })();
t('C7: A(1,0) = (1,3) = −2f₁ + 3f₂, A(1,1) = (3,2) = f₁ + 2f₂', A('b6-C7') === 1 && veqQ(coordinate([[1, 0], [1, 1]], [1, 3]), [-2, 3]) && veqQ(coordinate([[1, 0], [1, 1]], [3, 2]), [1, 2]));
t('C8: (0,1) = −(2,1) + 2(1,1), (−1,0) = −(2,1) + (1,1) → [[−1, −1], [2, 1]]', A('b6-C8') === 1 && veqQ(coordinate([[2, 1], [1, 1]], [0, 1]), [-1, 2]) && veqQ(coordinate([[2, 1], [1, 1]], [-1, 0]), [-1, 1]));

/* ---------- Maffei ---------- */
t('M6.1: u rango 3 con 4 vettori, u₁ = u₂ + u₃ + u₄; v rango 2; w rango 3', A('b6-M6.1') === 0 && rango([[1, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]]) === 3 && rango([[1, 1, 1], [1, 1, 0]]) === 2 && rango([[1, 1, 1], [1, 1, 0], [1, -1, 0]]) === 3);
(function () { // polinomi di grado ≤ 2 come (c0, c1, c2)
 var f1 = [1, '-3/2', '1/2'], f2 = [0, '-1/2', '1/2'], f3 = [0, 2, -1];
 var okg = true; for (var k = 0; k < 30; k++) { var p = [0, 1, 2].map(function () { return Math.floor(Math.random() * 11) - 5; }); function ev(x) { return p[0] + p[1] * x + p[2] * x * x; } if (!veqQ(coordinate([f1, f2, f3], p), [ev(0), ev(2), ev(1)])) okg = false; }
 t('M6.3: t² ha coordinate (0, 4, 1) e in generale (f(0), f(2), f(1))', A('b6-M6.3') === 0 && veqQ(coordinate([f1, f2, f3], [0, 0, 1]), [0, 4, 1]) && okg);
})();
(function () { var B = [[1, 1, 1, 1], [3, 1, 0, 0], [1, -1, 0, 0], [0, 0, 0, 1]];
 var att = [[[1, 0, 0, 0], [0, '1/4', '1/4', 0]], [[0, 1, 0, 0], [0, '1/4', '-3/4', 0]], [[0, 0, 1, 0], [1, '-1/2', '1/2', -1]], [[0, 0, 0, 1], [0, 0, 0, 1]], [[1, -1, 1, 1], [1, '-1/2', '3/2', 0]]];
 t('M6.11: base di R⁴ e coordinate', A('b6-M6.11') === 0 && rango(B) === 4 && att.every(function (z) { return veqQ(coordinate(B, z[0]), z[1]); })); })();
t('M7.2: (1,2,3) ∈ W, (0,1,0) ∈ W, (0,0,1) ∉ W e insieme base di R³; la d) ha v₂ ∉ W', A('b6-M7.2') === 1 && 3 * 1 - 3 === 0 && 3 * 0 - 0 === 0 && 3 * 0 - 1 !== 0 && rango([[1, 2, 3], [0, 1, 0], [0, 0, 1]]) === 3 && rango([[1, 2, 3], [0, 1, 0]]) === 2);
(function () { // simmetriche 2×2 come (a11, a12, a21, a22): condizione a12 = a21
 t('M7.4: simmetriche = nucleo di a12 − a21, dimensione 3, base data', A('b6-M7.4') === 0 && baseNucleo([[0, 1, -1, 0]], [[1, 0, 0, 0], [0, 1, 1, 0], [0, 0, 0, 1]]));
})();
t('M7.5: base di Mat₂ₓ₂ e coordinate (−3, −3, 1, 4)', A('b6-M7.5') === 0 && veqQ(coordinate([[0, 1, 0, 0], [1, 0, 0, 1], [1, 2, 0, 4], [1, 1, 1, 1]], [2, 3, 4, 5]), [-3, -3, 1, 4]));
t('M10.17: (x₁…x₅) ↦ (x₁, x₂) è suriettiva; ogni R⁵ → R² ha Ker ≥ 3', A('b6-M10.17') === 0 && rango([[1, 0, 0, 0, 0], [0, 1, 0, 0, 0]]) === 2 && 5 - 2 === 3);
(function () { var okm = true; for (var k = 0; k < 200; k++) { var f = [r5(3), r5(3)], g2 = [r5(2), r5(2), r5(2)]; var gf = C.matmul(C.M(g2), C.M(f)); if (C.rank(gf) === 3) okm = false; } function r5(n) { var o = []; for (var i = 0; i < n; i++) o.push(Math.floor(Math.random() * 9) - 4); return o; }
 t('M10.18: g ∘ f: R³ → R³ passando per R² ha sempre rango ≤ 2 (prove a campione)', A('b6-M10.18') === 1 && okm); })();
(function () { // M13.5 in R⁸: esempi che smentiscono a), b), c); d) è vera per Grassmann
 function e(i) { var v = [0, 0, 0, 0, 0, 0, 0, 0]; v[i] = 1; return v; }
 function rg(idx) { return idx.map(e); }
 function sum(U, W) { return rango(U.concat(W)); } function inter(U, W) { return rango(U) + rango(W) - sum(U, W); }
 var U1 = rg([0, 1, 2]), W1 = rg([0, 1, 2, 3, 4]); // U ⊂ W: somma 5, intersezione 3
 var U2 = rg([0, 5, 6]), W2 = rg([0, 1, 2, 3, 4]); // intersezione 1, somma 7
 t('M13.5: a), b), c) smentite da esempi; d) è la giusta', A('b6-M13.5') === 3 && sum(U1, W1) !== 8 && inter(U1, W1) !== 2 && inter(U2, W2) !== 0 && sum(U2, W2) !== 8);
})();
(function () { // M13.6: rango 3, W dim 4 in R⁵ → 2 o 3, con esempi
 function e(i) { var v = [0, 0, 0, 0, 0]; v[i] = 1; return v; }
 function inter(U, W) { return rango(U) + rango(W) - rango(U.concat(W)); }
 var Im = [e(0), e(1), e(2)];
 t('M13.6: esempi con dim(W ∩ Im T) = 2 e 3, e il minimo 4 + 3 − 5 = 2', A('b6-M13.6') === 1 && inter(Im, [e(0), e(1), e(3), e(4)]) === 2 && inter(Im, [e(0), e(1), e(2), e(3)]) === 3);
})();
(function () { function e(i) { var v = [0, 0, 0, 0]; v[i] = 1; return v; } function inter(U, W) { return rango(U) + rango(W) - rango(U.concat(W)); }
 t('M13.7: due sottospazi di dim 3 in R⁴: intersezione 2 o 3', A('b6-M13.7') === 0 && inter([e(0), e(1), e(2)], [e(1), e(2), e(3)]) === 2 && inter([e(0), e(1), e(2)], [e(0), e(1), e(2)]) === 3); })();
(function () {
 var U = [[1, 2, 3, 4], [4, 3, 2, 1]], Vs = [[1, 1, 1, 1], [0, 1, 4, -1], [3, 5, 11, 1]];
 var Vb = nucleoE(Vs).map(function (v) { return v.map(C.toNum); });
 var dU = rango(U), dV = dimKer(Vs), dS = rango(U.concat(Vb));
 // intersezione: combinazioni a·u₁ + b·u₂ che soddisfano le equazioni di V (sistema in a, b)
 var Ms = Vs.map(function (r) { return [U[0], U[1]].map(function (u) { return r.reduce(function (s, x, i) { return s + x * u[i]; }, 0); }); });
 var dI = 2 - rango(Ms);
 t('M13.12: 2, 2, 3, 1 (intersezione calcolata a parte, Grassmann torna)', A('b6-M13.12') === 1 && dU === 2 && dV === 2 && dS === 3 && dI === 1 && dS + dI === dU + dV);
})();

/* ---------- compitino e compito veri ---------- */
/* domanda 5: A: Rⁿ → Rᵐ non iniettiva, R^m = W + Im A, d = minima dim W. Formula: d = m − min(n − 1, m).
 * Controllo indipendente: (1) per ogni rango possibile r ≤ n − 1 c'è W di dim m − r (complemento); (2) dim W < m − (n − 1) è
 * impossibile perché dim(W + Im A) ≤ dim W + rango ≤ dim W + n − 1 < m; (3) esempio esatto con il rango massimo. */
function d5(n, mm) {
 var r = Math.min(n - 1, mm), M = [], i, j; for (i = 0; i < mm; i++) { var row = []; for (j = 0; j < n; j++) row.push(i === j && i < r ? 1 : 0); M.push(row); }
 var noninj = dimKer(M) > 0, cols = colonne(M, M[0].map(function (_, j2) { return j2; }));
 var W = []; for (i = r; i < mm; i++) { var e = new Array(mm).fill(0); e[i] = 1; W.push(e); }
 var somma = rango(cols.concat(W));
 return { d: mm - r, esempio: noninj && somma === mm && W.length === mm - r, impossibile: (mm - r - 1) + r < mm };
}
[['v1', 4, 7, 4], ['v2', 3, 8, 6], ['v3', 5, 7, 3]].forEach(function (z) {
 var r = d5(z[1], z[2]), ida = 'ex-P1-20260218' + z[0] + '-5';
 t('compitino 18/02 ' + z[0] + ' domanda 5: d = ' + z[3] + ' (soluzione del prof), esempio e minimalità', r.d === z[3] && r.esempio && r.impossibile && giusta(ida) === 'd = ' + z[3]);
});
(function () {
 // R≤2[x] con coordinate (c0, c1, c2) nella base B = {1, x, x²}; φ data sulle immagini di B
 var phiCols = [[0, 1, 0], [1, -1, 2], [2, 2, 0]]; // φ(1) = x, φ(x) = 1 − x + 2x², φ(x²) = 2 + 2x
 var mB = trasp(phiCols);
 t('compitino es. 1 (1): matrice in B = righe (0,1,2), (1,−1,2), (0,2,0) (soluzione del prof)', A('ex-P2-20260218-1a') === 0 && JSON.stringify(mB) === JSON.stringify([[0, 1, 2], [1, -1, 2], [0, 2, 0]]));
 var Bp = phiCols; // B′ = {x, 1 − x + 2x², 2 + 2x} = immagini
 t('compitino es. 1: B′ è una base', rango(Bp) === 3);
 var m2 = phiCols.map(function (c) { return coordinate(Bp, c); });
 t('compitino es. 1 (2): con B′ in arrivo è l\'identità (soluzione del prof)', A('ex-P2-20260218-1b') === 1 && veqQ(m2[0], [1, 0, 0]) && veqQ(m2[1], [0, 1, 0]) && veqQ(m2[2], [0, 0, 1]));
 var m3 = Bp.map(function (b2) { return mv(C.M(mB), V(b2)); });
 t('compitino es. 1 (3): B′ in partenza, B in arrivo = righe (1,3,2), (−1,6,0), (2,−2,4) (soluzione del prof)', A('ex-P2-20260218-1c') === 0 && JSON.stringify(trasp(m3.map(function (v) { return v.map(C.toNum); }))) === JSON.stringify([[1, 3, 2], [-1, 6, 0], [2, -2, 4]]));
})();
(function () {
 var u1 = [-3, 6, 5, 1, 0], u2 = [2, -3, -3, 0, 1], w1 = [-1, 3, 2, 1, 1], w2 = [0, 1, 1, 0, -1];
 var eqU = [[1, 0, 1, -2, 1], [0, 1, -1, -1, 0], [2, 1, 0, 0, -1]];
 t('compitino es. 2: {u₁, u₂} base di U (soluzioni del sistema)', baseNucleo(eqU, [u1, u2]));
 var Mc = trasp([u1, u2, w1, w2]);
 t('compitino es. 2 (1): pivot nelle colonne 1, 2, 4 → base {u₁, u₂, w₂}, dim 3 (soluzione del prof)', A('ex-P2-20260218-2B') === 0 && C.rref(C.M(Mc)).pivots.join() === '0,1,3' && rango([u1, u2, w2]) === 3 && rango([u1, u2, w1, w2]) === 3);
 t('compitino es. 2 (1): Grassmann dà dim(U ∩ W) = 2 + 2 − 3 = 1 come al punto (2) (U ∩ W = ⟨w₁⟩)', rango([u1, u2]) + rango([w1, w2]) - 3 === 1 && eqU.every(function (r) { return r.reduce(function (s, x, i) { return s + x * w1[i]; }, 0) === 0; }));
 // (3): costruzione del prof. A = (matrice con colonne A(u1), A(u2), A(e1), A(e2), A(e3)) · (base)⁻¹, con calcolo esatto
 var e1 = [1, 0, 0, 0, 0], e2 = [0, 1, 0, 0, 0], e3 = [0, 0, 1, 0, 0], Z = [0, 0, 0, 0, 0];
 var Bs = [u1, u2, e1, e2, e3], imm = [Z, Z, e1, e2, e3];
 t('compitino es. 2 (3): {u₁, u₂, e₁, e₂, e₃} e {w₁, w₂, e₁, e₂, e₃} sono basi di R⁵', rango(Bs) === 5 && rango([w1, w2, e1, e2, e3]) === 5);
 // matrice di A nella base canonica: colonna j = A(e_j) = Σ (coordinate di e_j nella base Bs)·imm
 var Acols = [0, 1, 2, 3, 4].map(function (j) { var ej = [0, 0, 0, 0, 0]; ej[j] = 1; var c = coordinate(Bs, ej); return comb(imm.map(V), c); });
 var Am = trasp(Acols);
 var imA = colonne(Am, [0, 1, 2, 3, 4]);
 t('compitino es. 2 (3): la A costruita ha Ker(A) = U e Im(A) ∩ W = {0} (soluzione del prof)', A('ex-P2-20260218-2A') === 1 && baseNucleo(Am, [u1, u2]) && rango(imA) + rango([w1, w2]) - rango(imA.concat([w1, w2])) === 0);
})();
(function () { // ϕ(a) = (a − aᵀ)/2 e ψ = Id − ϕ su M₃ₓ₃ ≅ R⁹ (aᵢⱼ in posizione 3i + j)
 function idx(i, j) { return 3 * i + j; }
 var Phi = [], Psi = [], i, j, k;
 for (k = 0; k < 9; k++) { Phi.push(new Array(9).fill(0)); Psi.push(new Array(9).fill(0)); }
 for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) { // colonna = immagine di E_ij
  var c = idx(i, j), ct = idx(j, i);
  Phi[c][c] += 1; Phi[ct][c] -= 1; Psi[c][c] += 1; Psi[ct][c] += 1; // matrici 2ϕ e 2ψ: stesso rango
 }
 var imPhi = colonne(Phi, [0, 1, 2, 3, 4, 5, 6, 7, 8]), imPsi = colonne(Psi, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
 t('compito 21/07 es. 1 (c): rango ϕ = 3, rango ψ = 6, Im ψ + Im ϕ = M₃ₓ₃ (dim 9) (soluzione del prof)', A('ex-C-20260721-1c') === 0 && rango(imPhi) === 3 && rango(imPsi) === 6 && rango(imPhi.concat(imPsi)) === 9);
})();

console.log('\n' + ok + ' superati, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
