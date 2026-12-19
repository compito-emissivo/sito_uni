/* Test dei dati del Blocco 4 di Algebra (materie/algebra/b4/dati.js).
 * Ogni risposta è ricalcolata qui in due modi indipendenti dove possibile: con il nucleo esatto (Gauss in frazioni) e con
 * un controllo diretto (sostituzione nelle equazioni, conteggio delle soluzioni con un Gauss in virgola mobile scritto a
 * parte, campionamento di punti per le trasformazioni con √2). Per le opzioni che descrivono insiemi di soluzioni si
 * controlla anche che le opzioni sbagliate siano davvero sbagliate. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/algebra/materia.js');
require('../materie/algebra/b4/dati.js');
var C = require('../materie/algebra/core/esatto.js'), V = C.V, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var m = SITO.byMateria.algebra, b = m.blocchi.filter(function (x) { return x.id === 'b4'; })[0], Qz = b.quesiti;
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('tutte le voci ra/d hanno il testo, tutte le q/p/ex hanno il quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] : !!Qz[v.id]; }));
t('id unici e nel formato del blocco', b.voci.every(function (v) { return /^(b4-(RA\d+|Q\d+|S[456]\.\d+[a-l]?\d?|C\d|D\d)|ex-P1-20260218v[123]-4|ex-P2-20260218-2U)$/.test(v.id); }));
t('nessuna risposta incerta (a sempre definito)', Object.keys(Qz).every(function (id) { return Qz[id].a !== null; }));
t('ogni unità ha almeno una voce', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id; }); }); }));
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }
function opz(id) { return Qz[id].o.map(function (o) { return o.slice(3); }); }
function solo(id, pred, info) {
 var idx = []; opz(id).forEach(function (o, i) { if (pred(o, i)) idx.push(i); });
 t(id + ': unica opzione corretta = quella segnata' + (info ? ' (' + info + ')' : ''), idx.length === 1 && idx[0] === Qz[id].a, 'corrette: ' + idx.join(','));
}
function vettori(s) { return (s.match(/\(([^()|]*)\)/g) || []).map(function (x) { return C.parseVettore(x); }).filter(Boolean); }

/* ---------- Gauss indipendente in virgola mobile: rango di A e di [A|b] ---------- */
function rangoF(A) {
 A = A.map(function (r) { return r.slice(); }); var m = A.length, n = A[0].length, r = 0;
 for (var c = 0; c < n && r < m; c++) {
  var p = r; for (var i = r + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
  if (Math.abs(A[p][c]) < 1e-9) continue;
  var tmp = A[p]; A[p] = A[r]; A[r] = tmp;
  for (i = r + 1; i < m; i++) { var f = A[i][c] / A[r][c]; for (var j = c; j < n; j++) A[i][j] -= f * A[r][j]; }
  r++;
 }
 return r;
}
function tipoF(A, bb) { var rA = rangoF(A), rAb = rangoF(A.map(function (r, i) { return r.concat([bb[i]]); })); return rAb > rA ? 'nessuna' : rA === A[0].length ? 'unica' : 'infinite:' + (A[0].length - rA); }
function soddisfa(A, bb, x) { return A.every(function (r, i) { return C.eq(C.dot(V(r), V(x)), bb[i]); }); }
function soddisfaF(A, bb, x) { return A.every(function (r, i) { var s = 0; r.forEach(function (a, j) { s += a * x[j]; }); return Math.abs(s - bb[i]) < 1e-9; }); }
/* controlla che "x0 + span(base)" sia esattamente l'insieme delle soluzioni: x0 soluzione, base nel nucleo, dimensione giusta */
function insiemeGiusto(A, bb, x0, base) {
 A = C.M(A); var r = C.risolvi(A, bb); if (r.tipo === 'nessuna') return false;
 if (!soddisfa(A, bb, x0)) return false;
 if (!base.every(function (v) { return soddisfa(A, A.map(function () { return 0; }), v); })) return false;
 var k = base.length ? C.rank(base.map(V)) : 0;
 return k === base.length && k === r.base.length;
}

/* ---------- domande brevi ---------- */
(function () {
 // Q1: da p ≠ q infinite soluzioni: verifica sul sistema x + y = 3 con p = (3, 0), q = (0, 3)
 var A = C.M([[1, 1]]), ok1 = true; for (var s = -5; s <= 5; s++) { var x = C.vadd(C.vscale(1 - s, V([3, 0])), C.vscale(s, V([0, 3]))); ok1 = ok1 && soddisfa(A, [3], x); }
 t('Q1: (1 − t)p + tq resta soluzione (11 valori di t) e la risposta è "infinite"', ok1 && giusta('b4-Q1') === 'ha infinite soluzioni');
 t('Q2: omogeneo: solo nulla (D\'Adderio 7.1) oppure infinite (es. 6.5)', C.risolvi(C.M([[1, 2, -3], [2, 5, 2], [3, -1, -4]]), [0, 0, 0]).tipo === 'unica' && C.risolvi(C.M([[1, 2, -1], [2, 4, -2]]), [0, 0]).tipo === 'infinite' && Qz['b4-Q2'].a === 2);
 // Q3: moltiplicare per 0 perde l'equazione: x + y = 1, x − y = 1 ha soluzione unica, con R2 ← 0·R2 infinite
 t('Q3: R₂ ← 0·R₂ cambia le soluzioni (unica → infinite)', tipoF([[1, 1], [1, -1]], [1, 1]) === 'unica' && tipoF([[1, 1], [0, 0]], [1, 0]) === 'infinite:1' && giusta('b4-Q3') === 'R₂ ← 0·R₂');
 t('Q4: riga (0 0 0 | 5) → impossibile', tipoF([[1, 0, 0], [0, 0, 0]], [1, 5]) === 'nessuna' && giusta('b4-Q4').indexOf('impossibile') >= 0);
 t('Q5: 5 incognite, 3 pivot → 2 libere (esempio concreto)', C.risolvi(C.M([[1, 0, 0, 1, 1], [0, 1, 0, 2, 0], [0, 0, 1, 0, 3]]), [1, 2, 3]).base.length === 2 && giusta('b4-Q5') === '2');
 // Q6: controllo delle 4 condizioni della ridotta
 function ridotta(R) {
  var lastP = -1, zero = false;
  for (var i = 0; i < R.length; i++) {
   var p = R[i].findIndex(function (x) { return x !== 0; });
   if (p < 0) { zero = true; continue; }
   if (zero) return false; if (R[i][p] !== 1 || p <= lastP) return false;
   for (var k = 0; k < R.length; k++) if (k !== i && R[k][p] !== 0) return false;
   lastP = p;
  }
  return true;
 }
 function righe(o) { return (o.match(/\(([^()]*)\)/g) || []).map(function (r) { return r.replace(/[()|]/g, ' ').trim().split(/\s+/).map(function (x) { return +x.replace('−', '-'); }); }); }
 solo('b4-Q6', function (o) { return ridotta(righe(o)); }, 'condizioni (0)–(3) sulla matrice completa');
 solo('b4-Q7', function (o) { return C.veq(vettori(o)[0], C.matvec(C.M([[1, 2], [3, 4]]), V([1, -1]))); });
 t('Q8: 3 × 2 → A: R² → R³ (ingresso = colonne)', C.matvec(C.M([[1, 0], [0, 1], [0, 0]]), V([2, 3])).length === 3 && giusta('b4-Q8') === 'A: R² → R³');
 solo('b4-Q9', function (o) { return C.veq(vettori(o)[0], C.matvec(C.M([[0, -1], [1, 0]]), V([2, 1]))); }, 'r_{π/2} = righe (0, −1), (1, 0)');
 var F = function (x) { return 2 * x + 3; };
 t('Q10: F(0) = 3 ≠ 0 e F(1 + 1) ≠ F(1) + F(1)', F(0) === 3 && F(2) !== F(1) + F(1) && Qz['b4-Q10'].a === 1);
 var a = C.M([[1, 2, -5], [2, -3, 4], [4, 1, -6]]), p = V([2, 0, 0]), q = V([3, 2, 1]);
 t('Q11: con l\'esempio 6.7: a(q − p) = 0 e a(q + p) = 2b', soddisfa(a, [2, 4, 8], p) && soddisfa(a, [2, 4, 8], q) && soddisfa(a, [0, 0, 0], C.vsub(q, p)) && soddisfa(a, [4, 8, 16], C.vadd(q, p)) && Qz['b4-Q11'].a === 2);
 var okQ12 = true; [[2, -1], [C.q(1, 2), C.q(1, 2)], [3, -2]].forEach(function (ab) { okQ12 = okQ12 && soddisfa(a, [2, 4, 8], C.vadd(C.vscale(ab[0], p), C.vscale(ab[1], q))); });
 t('Q12: α + β = 1 → soluzione; α = β = 1 → no', okQ12 && !soddisfa(a, [2, 4, 8], C.vadd(p, q)) && giusta('b4-Q12') === 'quando α + β = 1');
 var r13 = C.risolvi(C.M([[1, 0], [0, 1], [2, 1]]), [3, -1, 5]);
 t('Q13: ax = (3, −1, 5) ha l\'unica soluzione (3, −1)', r13.tipo === 'unica' && C.vstr(r13.x0) === '(3, -1)' && Qz['b4-Q13'].a === 0);
 t('Q14: nucleo di diag(1, 0) = asse y', C.stessoSpan(C.nucleo(C.M([[1, 0], [0, 0]])), [V([0, 1])]) && giusta('b4-Q14') === 'l\'asse y');
})();

/* ---------- scheda 4, es. 6 ---------- */
(function () {
 t('6a: retta {(t, −2t)}', insiemeGiusto([[2, 1]], [0], [0, 0], [[1, -2]]) && !insiemeGiusto([[2, 1]], [0], [0, 0], [[1, 2]]) && Qz['b4-S4.6a'].a === 1);
 t('6b: piano {(s, −2s, t)} = span (1, −2, 0), (0, 0, 1)', insiemeGiusto([[2, 1, 0]], [0], [0, 0, 0], [[1, -2, 0], [0, 0, 1]]) && !insiemeGiusto([[2, 1, 0]], [0], [0, 0, 0], [[1, 2, 0], [0, 0, 1]]) && Qz['b4-S4.6b'].a === 2);
 var sp = Math.sqrt(Math.PI);
 t('6c: det = √π + 7/3 ≠ 0 → solo (0, 0) (virgola mobile)', Math.abs(sp * 1 - (-3) * (7 / 9)) > 1 && tipoF([[sp, -3], [7 / 9, 1]], [0, 0]) === 'unica' && giusta('b4-S4.6c') === 'solo (0, 0)');
 t('6d: retta generata da (2, −3, 3)', insiemeGiusto([[3, 1, -1], [0, 1, 1]], [0, 0], [0, 0, 0], [[2, -3, 3]]) && !insiemeGiusto([[3, 1, -1], [0, 1, 1]], [0, 0], [0, 0, 0], [[2, 3, -3]]) && Qz['b4-S4.6d'].a === 0);
 var P = Math.PI, w = [1 + 5 * P, 4 * P - 2, -14], w2 = [1 + 5 * P, 4 * P + 2, -14], A6e = [[4, -5, 1], [2, 1, P]];
 t('6e: rango 2 e (1 + 5π, 4π − 2, −14) nel nucleo; (1 + 5π, 4π + 2, −14) no', tipoF(A6e, [0, 0]) === 'infinite:1' && soddisfaF(A6e, [0, 0], w) && !soddisfaF(A6e, [0, 0], w2) && Qz['b4-S4.6e'].a === 3);
 t('6f: solo (0, 0, 0)', C.risolvi(C.M([[1, 1, -1], [1, -1, 1], [1, -1, -1]]), [0, 0, 0]).tipo === 'unica' && tipoF([[1, 1, -1], [1, -1, 1], [1, -1, -1]], [0, 0, 0]) === 'unica' && Qz['b4-S4.6f'].a === 0);
 var A6g = [[3, -2, 2], [2, 1, -3], [5, -3, -1], [8, -5, 1]];
 t('6g: solo (0, 0, 0) (esatto e in virgola mobile); (4, 13, 7) non è soluzione', C.risolvi(C.M(A6g), [0, 0, 0, 0]).tipo === 'unica' && tipoF(A6g, [0, 0, 0, 0]) === 'unica' && !soddisfa(C.M(A6g), [0, 0, 0, 0], V([4, 13, 7])) && Qz['b4-S4.6g'].a === 1);
 solo('b4-S4.6h', function (o) { var v = vettori(o)[0]; return v && v.length === 2 && soddisfa(C.M([[2, 5], [3, -2]]), [-8, 26], v); }, 'sostituzione');
 t('6i: in R³ la retta {(6, −4, t)}', insiemeGiusto([[2, 5, 0], [3, -2, 0]], [-8, 26], [6, -4, 0], [[0, 0, 1]]) && Qz['b4-S4.6i'].a === 1);
 var A6j = [[5, -3, 7], [15, -9, 8]];
 t('6j: retta (−2/5, 0, 2) + t(3, 5, 0); con (3, −5, 0) no', insiemeGiusto(A6j, [12, 10], V(['-2/5', 0, 2]), [[3, 5, 0]]) && !insiemeGiusto(A6j, [12, 10], V(['-2/5', 0, 2]), [[3, -5, 0]]) && tipoF(A6j, [12, 10]) === 'infinite:1' && Qz['b4-S4.6j'].a === 2);
 var A6k = [[1, 1, 1], [2, 1, -1], [-1, -2, -4], [2, 0, -4]], b6k = [0, -3, -3, -6];
 t('6k: retta (−3, 3, 0) + t(2, −3, 1); con (2, 3, 1) no', insiemeGiusto(A6k, b6k, [-3, 3, 0], [[2, -3, 1]]) && !insiemeGiusto(A6k, b6k, [-3, 3, 0], [[2, 3, 1]]) && tipoF(A6k, b6k) === 'infinite:1' && Qz['b4-S4.6k'].a === 2);
 var okL = true;
 for (var n = 1; n <= 9; n++) {
  var A = [], bb = [];
  for (var k = 1; k <= n; k++) { var r = []; for (var j = 1; j <= n; j++) r.push(Math.min(j, k)); A.push(r); bb.push(k); }
  var x = []; for (j = 0; j < n; j++) x.push(j === n - 1 ? 1 : 0);
  var R = C.risolvi(C.M(A), bb); okL = okL && R.tipo === 'unica' && C.veq(R.x0, V(x));
  // la riga k della scheda: coefficiente di x_j = min(j, k)
  if (n === 4) okL = okL && JSON.stringify(A) === JSON.stringify([[1, 1, 1, 1], [1, 2, 2, 2], [1, 2, 3, 3], [1, 2, 3, 4]]);
 }
 t('6l: per n = 1…9 l\'unica soluzione è (0, …, 0, 1)', okL && Qz['b4-S4.6l'].a === 2);
})();

/* ---------- scheda 5 ---------- */
(function () {
 function A5a(l) { return [[l, 1, 1], [1, l, 1], [1, 1, l]]; }
 var okA = true;
 for (var l = -6; l <= 6; l++) { var r = C.risolvi(C.M(A5a(l)), [0, 0, 0]); okA = okA && (l === 1 || l === -2 ? r.tipo === 'infinite' : r.tipo === 'unica'); }
 okA = okA && C.stessoSpan(C.nucleo(C.M(A5a(1))), [V([1, -1, 0]), V([1, 0, -1])]) && C.stessoSpan(C.nucleo(C.M(A5a(-2))), [V([1, 1, 1])]);
 okA = okA && C.risolvi(C.M(A5a(C.q(1, 2))), [0, 0, 0]).tipo === 'unica';
 t('5.1a: λ = 1 piano x₁ + x₂ + x₃ = 0, λ = −2 retta (1, 1, 1), altrimenti solo 0 (λ = −6…6 e 1/2)', okA && Qz['b4-S5.1a'].a === 1);
 function A5b(l) { return [[1, 1, 1, 1], [1, 2, 0, 0], [l, 0, -1, -1]]; }
 var okB = true;
 [-3, -1, 0, C.q(1, 2), 1, 2].forEach(function (l) { okB = okB && C.stessoSpan(C.nucleo(C.M(A5b(l))), [V([0, 0, 1, -1])]); });
 okB = okB && C.stessoSpan(C.nucleo(C.M(A5b(C.q(-1, 2)))), [V([-2, 1, 1, 0]), V([-2, 1, 0, 1])]);
 t('5.1b: λ ≠ −1/2 retta (0, 0, 1, −1); λ = −1/2 piano generato da (−2, 1, 1, 0), (−2, 1, 0, 1)', okB && Qz['b4-S5.1b'].a === 1);
 var okC = true;
 for (var l2 = -5; l2 <= 5; l2++) { var r2 = C.risolvi(C.M([[1, -2], [2, -1], [1, 1]]), [1, -1, l2]); okC = okC && (l2 === -2 ? r2.tipo === 'unica' && C.vstr(r2.x0) === '(-1, -1)' : r2.tipo === 'nessuna'); }
 t('5.1c: λ = −2 unica (−1, −1), altrimenti nessuna (λ = −5…5)', okC && Qz['b4-S5.1c'].a === 0);
 var okD = true;
 for (var la = -3; la <= 3; la++) for (var mu = -3; mu <= 3; mu++) {
  var r3 = C.risolvi(C.M([[3, -4, 0], [4, 1, 0], [la, mu, 0]]), [2, 9, 1]);
  okD = okD && (2 * la + mu === 1 ? r3.tipo === 'infinite' && C.stessoSpan(r3.base, [V([0, 0, 1])]) && C.eq(r3.x0[0], 2) && C.eq(r3.x0[1], 1) : r3.tipo === 'nessuna');
 }
 t('5.1d: 2λ + µ = 1 → retta (2, 1, t), altrimenti nessuna (49 coppie)', okD && Qz['b4-S5.1d'].a === 1);
})();

/* trasformazioni del piano: campionamento in virgola mobile */
var s2 = Math.SQRT2 / 2;
function Ap(a, v) { return [a[0][0] * v[0] + a[0][1] * v[1], a[1][0] * v[0] + a[1][1] * v[1]]; }
function immagini(a, curva) { var o = []; for (var i = 0; i <= 200; i++) o.push(Ap(a, curva(i / 200))); return o; }
var retta = function (u) { return [(u - 0.5) * 40, 1]; }, cerchio = function (u) { return [Math.cos(2 * Math.PI * u), Math.sin(2 * Math.PI * u)]; };
function tutti(pts, f) { return pts.every(function (p) { return f(p[0], p[1]); }); }
function vicino(a, b) { return Math.abs(a - b) < 1e-9; }
function range(pts, k) { var v = pts.map(function (p) { return p[k]; }); return [Math.min.apply(null, v), Math.max.apply(null, v)]; }
(function () {
 var M5 = { a1: [[0, 0], [0, 0]], a2: [[5, 0], [0, 5]], a3: [[1, 0], [0, 0]], a4: [[0, 0], [0, 1]], a5: [[-1, 0], [0, -1]], a6: [[0, 1], [1, 0]], a7: [[s2, -s2], [s2, s2]], a8: [[0, 0], [s2, s2]] };
 var R, Cc;
 R = immagini(M5.a1, retta); Cc = immagini(M5.a1, cerchio);
 t('5.2 a₁: tutto in (0, 0)', tutti(R.concat(Cc), function (x, y) { return x === 0 && y === 0; }) && Qz['b4-S5.2a1'].a === 1);
 R = immagini(M5.a2, retta); Cc = immagini(M5.a2, cerchio);
 t('5.2 a₂: retta → y = 5, cerchio → raggio 5', tutti(R, function (x, y) { return vicino(y, 5); }) && tutti(Cc, function (x, y) { return vicino(x * x + y * y, 25); }) && Qz['b4-S5.2a2'].a === 0);
 R = immagini(M5.a3, retta); Cc = immagini(M5.a3, cerchio);
 t('5.2 a₃: retta → asse x (x da −20 a 20), cerchio → segmento [−1, 1] sull\'asse x', tutti(R.concat(Cc), function (x, y) { return y === 0; }) && range(R, 0)[1] - range(R, 0)[0] > 39 && vicino(range(Cc, 0)[0], -1) && vicino(range(Cc, 0)[1], 1) && Qz['b4-S5.2a3'].a === 2);
 R = immagini(M5.a4, retta); Cc = immagini(M5.a4, cerchio);
 t('5.2 a₄: retta → solo (0, 1), cerchio → segmento da (0, −1) a (0, 1)', tutti(R, function (x, y) { return x === 0 && y === 1; }) && tutti(Cc, function (x) { return x === 0; }) && vicino(range(Cc, 1)[0], -1) && vicino(range(Cc, 1)[1], 1) && Qz['b4-S5.2a4'].a === 0);
 R = immagini(M5.a5, retta); Cc = immagini(M5.a5, cerchio);
 t('5.2 a₅: retta → y = −1, cerchio in sé, (x, y) ↦ (−x, −y)', tutti(R, function (x, y) { return y === -1; }) && tutti(Cc, function (x, y) { return vicino(x * x + y * y, 1); }) && Ap(M5.a5, [2, 3]).join() === '-2,-3' && Qz['b4-S5.2a5'].a === 1);
 R = immagini(M5.a6, retta);
 t('5.2 a₆: (x, y) ↦ (y, x), retta → x = 1, punti di y = x fissi', tutti(R, function (x) { return x === 1; }) && Ap(M5.a6, [3, 3]).join() === '3,3' && Ap(M5.a6, [1, 2]).join() === '2,1' && Qz['b4-S5.2a6'].a === 2);
 R = immagini(M5.a7, retta); Cc = immagini(M5.a7, cerchio);
 var rot45 = Ap(M5.a7, [1, 0]);
 t('5.2 a₇: (1, 0) ↦ (√2/2, √2/2) (antiorario), retta → y = x + √2, cerchio in sé', vicino(rot45[0], s2) && vicino(rot45[1], s2) && tutti(R, function (x, y) { return vicino(y, x + Math.SQRT2); }) && tutti(Cc, function (x, y) { return vicino(x * x + y * y, 1); }) && Qz['b4-S5.2a7'].a === 2);
 R = immagini(M5.a8, retta); Cc = immagini(M5.a8, cerchio);
 var oka8 = true; for (var i = 0; i < 50; i++) { var v = [Math.cos(i) * 3, Math.sin(i * 1.7) * 2], pr = [(v[0] + v[1]) / 2, (v[0] + v[1]) / 2], rot = Ap(M5.a7, pr), w = Ap(M5.a8, v); oka8 = oka8 && vicino(rot[0], w[0]) && vicino(rot[1], w[1]); }
 t('5.2 a₈ = rotazione di 45° ∘ proiezione sulla bisettrice; retta → tutto l\'asse y, cerchio → segmento [−1, 1]', oka8 && tutti(R.concat(Cc), function (x) { return x === 0; }) && range(R, 1)[1] - range(R, 1)[0] > 20 && vicino(range(Cc, 1)[0], -1) && vicino(range(Cc, 1)[1], 1) && Qz['b4-S5.2a8'].a === 0);
 var fix = C.nucleo(C.M([[2 - 1, 3], [3, 10 - 1]]));
 t('5.3: punti fissi di b = nucleo di b − I = retta (−3, 1), cioè x + 3y = 0', fix.length === 1 && C.proporzionali(fix[0], V([-3, 1])) && C.veq(C.matvec(C.M([[2, 3], [3, 10]]), V([-3, 1])), V([-3, 1])) && Qz['b4-S5.3'].a === 1);
 // nuclei della settimana 5 (es. 2 della scheda 6, seconda parte)
 var nuc = { a1: 2, a2: 0, a3: 'y', a4: 'x', a5: 0, a6: 0, a7: 0, a8: 'x+y' }, okN = true;
 Object.keys(M5).forEach(function (k) {
  var a = M5[k], det = a[0][0] * a[1][1] - a[0][1] * a[1][0], dim = a.every(function (r) { return r.every(function (x) { return x === 0; }); }) ? 2 : Math.abs(det) > 1e-12 ? 0 : 1;
  var att = nuc[k]; okN = okN && (att === 2 ? dim === 2 : att === 0 ? dim === 0 : dim === 1);
  if (att === 'y') okN = okN && Ap(a, [0, 1]).every(function (x) { return x === 0; });
  if (att === 'x') okN = okN && Ap(a, [1, 0]).every(function (x) { return x === 0; });
  if (att === 'x+y') okN = okN && Ap(a, [1, -1]).every(function (x) { return Math.abs(x) < 1e-12; });
 });
 t('6.2b: nuclei delle matrici della sett. 5 (dimensione dal determinante e vettore del nucleo)', okN && Qz['b4-S6.2b'].a === 0);
})();

/* ---------- scheda 6 ---------- */
(function () {
 function A3(a, v) { return a.map(function (r) { return r[0] * v[0] + r[1] * v[1] + r[2] * v[2]; }); }
 var M6 = { a1: [[19, 0, 0], [0, 19, 0], [0, 0, 19]], a2: [[1, 0, 0], [0, 1, 0], [0, 0, -1]], a3: [[1, 0, 0], [0, -1, 0], [0, 0, 1]], a4: [[-1, 0, 0], [0, -1, 0], [0, 0, 1]], a5: [[s2, -s2, 0], [s2, s2, 0], [0, 0, 1]], a6: [[0, 0, 0], [0, 2, 0], [0, 0, 0]], a7: [[0, 1, 0], [1, 0, 0], [0, 0, 1]] };
 var sfera = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [0, 0, -1]], piano = [];
 for (var i = 0; i < 300; i++) { var th = Math.acos(1 - 2 * ((i * 0.618) % 1)), ph = i * 2.4; sfera.push([Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)]); piano.push([Math.cos(i) * 7, Math.sin(i * 1.3) * 7, 0]); }
 function n2(v) { return v[0] * v[0] + v[1] * v[1] + v[2] * v[2]; }
 function img(a, P) { return P.map(function (v) { return A3(a, v); }); }
 // punti fissi = nucleo di a − I (esatto dove possibile), dimensione e vettori attesi
 function fissi(a) { var B = a.map(function (r, i) { return r.map(function (x, j) { return x - (i === j ? 1 : 0); }); }); return 3 - rangoF(B); }
 function fissoF(a, v) { var w = A3(a, v); return vicino(w[0], v[0]) && vicino(w[1], v[1]) && vicino(w[2], v[2]); }
 t('6.1 a₁: z = 0 in sé, sfera → raggio 19, fissi solo 0', tutti(img(M6.a1, piano).map(function (v) { return [v[2], 0]; }), function (z) { return z === 0; }) && img(M6.a1, sfera).every(function (v) { return vicino(n2(v), 361); }) && fissi(M6.a1) === 0 && Qz['b4-S6.1a1'].a === 1);
 t('6.1 a₂: z = 0 fisso punto per punto, sfera in sé, fissi = piano z = 0', piano.every(function (v) { return fissoF(M6.a2, v); }) && img(M6.a2, sfera).every(function (v) { return vicino(n2(v), 1); }) && fissi(M6.a2) === 2 && !fissoF(M6.a2, [0, 0, 1]) && Qz['b4-S6.1a2'].a === 0);
 t('6.1 a₃: z = 0 in sé ma non punto per punto, fissi = piano y = 0', img(M6.a3, piano).every(function (v) { return v[2] === 0; }) && !fissoF(M6.a3, [0, 1, 0]) && fissoF(M6.a3, [3, 0, -2]) && fissi(M6.a3) === 2 && Qz['b4-S6.1a3'].a === 1);
 t('6.1 a₄: rotazione di 180° intorno a z (fissi = asse z, (1, 0, 0) ↦ (−1, 0, 0))', fissi(M6.a4) === 1 && fissoF(M6.a4, [0, 0, 5]) && A3(M6.a4, [1, 0, 0]).join() === '-1,0,0' && img(M6.a4, sfera).every(function (v) { return vicino(n2(v), 1); }) && Qz['b4-S6.1a4'].a === 2);
 var e1 = A3(M6.a5, [1, 0, 0]);
 t('6.1 a₅: (1, 0, 0) ↦ (√2/2, √2/2, 0), fissi = asse z, sfera in sé', vicino(e1[0], s2) && vicino(e1[1], s2) && e1[2] === 0 && fissi(M6.a5) === 1 && fissoF(M6.a5, [0, 0, 2]) && img(M6.a5, sfera).every(function (v) { return vicino(n2(v), 1); }) && img(M6.a5, piano).every(function (v) { return v[2] === 0; }) && Qz['b4-S6.1a5'].a === 1);
 var im6 = img(M6.a6, sfera), y6 = im6.map(function (v) { return v[1]; });
 t('6.1 a₆: sfera → segmento y ∈ [−2, 2] sull\'asse y; fissi solo 0', im6.every(function (v) { return v[0] === 0 && v[2] === 0; }) && Math.min.apply(null, y6) < -1.99 && Math.max.apply(null, y6) > 1.99 && fissi(M6.a6) === 0 && Qz['b4-S6.1a6'].a === 0);
 t('6.1 a₇: (x, y, z) ↦ (y, x, z), fissi = piano x = y', A3(M6.a7, [1, 2, 3]).join() === '2,1,3' && fissi(M6.a7) === 2 && fissoF(M6.a7, [4, 4, -1]) && Qz['b4-S6.1a7'].a === 1);
 var biett = Object.keys(M6).filter(function (k) { return rangoF(M6[k]) === 3; });
 t('6.1: biettive = rango 3 = tutte tranne a₆', biett.join() === 'a1,a2,a3,a4,a5,a7' && Qz['b4-S6.1b'].a === 1);
 var ker = Object.keys(M6).map(function (k) { return k + ':' + (3 - rangoF(M6[k])); }).join();
 t('6.2a: nuclei nulli tranne a₆ (dimensione 2, contiene e₁ ed e₃)', ker === 'a1:0,a2:0,a3:0,a4:0,a5:0,a6:2,a7:0' && A3(M6.a6, [1, 0, 0]).every(function (x) { return x === 0; }) && A3(M6.a6, [0, 0, 1]).every(function (x) { return x === 0; }) && Qz['b4-S6.2a'].a === 1);
})();

/* ---------- esempi degli appunti ---------- */
(function () {
 var r1 = C.risolvi(C.M([[1, 1, 1], [2, 3, 1], [1, 2, 3]]), [6, 11, 14]);
 t('C1 (es. 4.9): (1, 2, 3), come negli appunti', r1.tipo === 'unica' && C.vstr(r1.x0) === '(1, 2, 3)' && giusta('b4-C1') === '(1, 2, 3)');
 t('C2 (es. 4.10): retta (1, 1, 0) + t(−1, 0, 1)', insiemeGiusto([[1, 1, 1], [2, 2, 2], [1, -1, 1]], [2, 4, 0], [1, 1, 0], [[-1, 0, 1]]) && !insiemeGiusto([[1, 1, 1], [2, 2, 2], [1, -1, 1]], [2, 4, 0], [1, 1, 0], [[1, 0, 1]]) && Qz['b4-C2'].a === 1);
 var Ab = C.M([[1, 2, -5, 2], [2, -3, 4, 4], [4, 1, -6, 8]]), R = C.rref(Ab).R;
 t('C3 (es. 5.2): ridotta (1 0 −1 | 2), (0 1 −2 | 0), (0 0 0 | 0) e soluzioni (2, 0, 0) + τ(1, 2, 1)', R.map(C.vstr).join(' ') === '(1, 0, -1, 2) (0, 1, -2, 0) (0, 0, 0, 0)' && insiemeGiusto([[1, 2, -5], [2, -3, 4], [4, 1, -6]], [2, 4, 8], [2, 0, 0], [[1, 2, 1]]) && !insiemeGiusto([[1, 2, -5], [2, -3, 4], [4, 1, -6]], [2, 4, 8], [2, 0, 0], [[-1, 2, 1]]) && Qz['b4-C3'].a === 0);
 var a = C.M([[1, 2], [0, 1]]), r4 = C.risolvi(a, [7, 3]);
 t('C4 (es. 5.7): A(1, 3) = (7, 3) e preimmagine = {(1, 3)}', C.vstr(C.matvec(a, V([1, 3]))) === '(7, 3)' && r4.tipo === 'unica' && C.vstr(r4.x0) === '(1, 3)' && Qz['b4-C4'].a === 0);
 t('C5 (es. 6.5): piano λ(−2, 1, 0) + µ(1, 0, 1)', insiemeGiusto([[1, 2, -1], [2, 4, -2]], [0, 0], [0, 0, 0], [[-2, 1, 0], [1, 0, 1]]) && !insiemeGiusto([[1, 2, -1], [2, 4, -2]], [0, 0], [0, 0, 0], [[2, 1, 0], [1, 0, 1]]) && Qz['b4-C5'].a === 1);
 t('C6 (D\'Adderio 7.1): solo (0, 0, 0); terza riga dopo l\'eliminazione 61x₃ = 0', C.risolvi(C.M([[1, 2, -3], [2, 5, 2], [3, -1, -4]]), [0, 0, 0]).tipo === 'unica' && (-4 - 3 * -3) + 7 * (2 - 2 * -3) === 61 && Qz['b4-C6'].a === 1);
})();

/* ---------- compitino 18/02/2026: soluzioni del prof ---------- */
(function () {
 var sis = {
  'ex-P1-20260218v1-4': { A: [[1, 1, -1, 0], [0, 1, 0, 1], [0, 0, 1, 1]], prof: [0, -1, -1, 1] },
  'ex-P1-20260218v2-4': { A: [[1, -1, -1, 0], [0, 1, 0, 1], [0, 0, 1, 1]], prof: [-2, -1, -1, 1] },
  'ex-P1-20260218v3-4': { A: [[1, 1, -1, 0], [0, 1, 0, -1], [0, 0, 1, 1]], prof: [-2, 1, -1, 1] }
 };
 Object.keys(sis).forEach(function (id) {
  var s = sis[id], N = C.nucleo(C.M(s.A));
  t(id + ': nucleo = retta generata dalla soluzione del prof ' + C.vstr(V(s.prof)), N.length === 1 && C.stessoSpan(N, [V(s.prof)]));
  solo(id, function (o) { var vs = vettori(o); return vs.length === N.length && C.stessoSpan(vs.map(V), N); }, 'stesso sottospazio e stessa dimensione');
 });
 var U = C.M([[1, 0, 1, -2, 1], [0, 1, -1, -1, 0], [2, 1, 0, 0, -1]]), NU = C.nucleo(U), prof = [V([-3, 6, 5, 1, 0]), V([2, -3, -3, 0, 1])];
 t('seconda parte es. 2: base del prof u₁, u₂ risolve il sistema e genera il nucleo', prof.every(function (u) { return soddisfa(U, [0, 0, 0], u); }) && C.stessoSpan(NU, prof));
 solo('ex-P2-20260218-2U', function (o) { var vs = vettori(o); if (!vs.length) return /\{0\}/.test(o) && NU.length === 0; return vs.length === NU.length && C.stessoSpan(vs, NU); }, 'stesso sottospazio');
})();

console.log(ok + ' ok, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
