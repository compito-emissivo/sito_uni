/* Risposte svolte di algebra (materie/algebra/b<N>/risposte.js): copertura completa e conti rifatti qui, con piccole funzioni scritte a parte. */
global.window = global;
var fs = require('fs'), path = require('path'), vm = require('vm'), R0 = path.join(__dirname, '..');
fs.readFileSync(path.join(R0, 'index.html'), 'utf8').replace(/src="([^"]+)"/g, function (m, s) { if (/^materie\/algebra|registro/.test(s)) vm.runInThisContext(fs.readFileSync(path.join(R0, s), 'utf8'), s); });
var ok = 0, ko = 0;
function t(n, c, x) { if (c) ok++; else { ko++; console.log('FAIL ' + n + (x !== undefined ? ' → ' + x : '')); } }
var RI = {};
SITO.byMateria.algebra.blocchi.forEach(function (b) {
 var a = Object.keys(b.testi).filter(function (i) { return !b.risposte[i]; }), q = Object.keys(b.quesiti).filter(function (i) { return !b.quesiti[i].f && !b.risposte[i]; });
 t(b.id + ': ogni domanda aperta ha la risposta svolta', !a.length, a.join(' ')); t(b.id + ': ogni quiz ha la spiegazione', !q.length, q.join(' '));
 for (var k in b.risposte) { RI[k] = b.risposte[k]; if (/<[a-z\/]|undefined|NaN|\d-\d|…{2}/.test(RI[k])) t(k + ': testo pulito', false, RI[k].slice(0, 80)); }
});
/* d(id, frase scritta nella risposta, il conto torna?) */
function d(id, s, c) { t(id + ': «' + s + '» è nel testo', RI[id] && RI[id].indexOf(s) >= 0); t(id + ': ' + s, c); }
function vic(a, b) { return Math.abs(a - b) < 1e-9; }
function ug(a, b) { return a.length === b.length && a.every(function (x, i) { return Array.isArray(x) ? ug(x, b[i]) : vic(x, b[i]); }); }
/* complessi [a, b], polinomi [c0, c1, …], matrici per righe */
function cp(z, w) { return [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]]; }
function cn(z, n) { for (var r = [1, 0]; n--;) r = cp(r, z); return r; }
function eu(r, a) { return [r * Math.cos(a), r * Math.sin(a)]; }
function pp(f, g) { var r = []; f.forEach(function (a, i) { g.forEach(function (b, j) { r[i + j] = (r[i + j] || 0) + a * b; }); }); return r; }
function ps(f, g) { for (var r = [], i = 0; i < Math.max(f.length, g.length); i++) r.push((f[i] || 0) + (g[i] || 0)); while (r.length && vic(r[r.length - 1], 0)) r.pop(); return r; }
function mm(a, b) { return a.map(function (r) { return b[0].map(function (_, j) { return r.reduce(function (s, x, k) { return s + x * b[k][j]; }, 0); }); }); }
function tr(a) { return a[0].map(function (_, j) { return a.map(function (r) { return r[j]; }); }); }
function rk(a) { a = a.map(function (r) { return r.slice(); }); var r = 0; for (var c = 0; c < a[0].length && r < a.length; c++) { var p = -1; for (var i = r; i < a.length; i++) if (Math.abs(a[i][c]) > 1e-9) { p = i; break; } if (p < 0) continue; var s = a[p]; a[p] = a[r]; a[r] = s; for (i = r + 1; i < a.length; i++) { var k = a[i][c] / a[r][c]; a[i] = a[i].map(function (x, j) { return x - k * a[r][j]; }); } r++; } return r; }
function in2(b) { var D = b[0][0] * b[1][1] - b[0][1] * b[1][0]; return [[b[1][1] / D, -b[0][1] / D], [-b[1][0] / D, b[0][0] / D]]; }
function dot(v, w) { return v.reduce(function (s, x, i) { return s + x * w[i]; }, 0); }
function cr(v, w) { return [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]]; }

/* blocco 1 */
var min = 9, max = -9; for (var x = -2; x <= 1.0001; x += 0.001) { min = Math.min(min, x * x); max = Math.max(max, x * x); }
d('b1-RA1', 'f([−2, 1]) = [0, 4]', min < 1e-5 && vic(max, 4));
d('b1-RA2', 'f⁻¹([1, 4]) = [−2, −1] ∪ [1, 2]', [-2, -1.5, -1, 1, 1.5, 2].every(function (x) { return x * x >= 1 && x * x <= 4; }) && [-2.1, -0.9, 0, 0.9, 2.1].every(function (x) { return x * x < 1 || x * x > 4; }));
d('b1-RA3', 'in x = 1: 4 e 2', (1 + 1) * (1 + 1) === 4 && 1 * 1 + 1 === 2);
d('b1-RA4', 'f⁻¹(1) = 1', vic((1 + 2) / 3, 1)); d('b1-RA4', 'f⁻¹(2) = 4/3', vic(3 * (4 / 3) - 2, 2)); d('b1-RA4', '1/f(2) = 1/4', 3 * 2 - 2 === 4);
d('b1-RA7', 'arccos(1/2) = π/3', vic(Math.acos(Math.cos(7 * Math.PI / 3)), Math.PI / 3));
d('b1-RA9', '(1 + i)⁻¹ = (1 − i)/2', ug(cp([1, 1], [0.5, -0.5]), [1, 0]));
d('b1-RA10', '√2·e^{3πi/4}', ug(eu(Math.SQRT2, 3 * Math.PI / 4), [-1, 1]));
d('b1-RA11', '16·e^{2πi} = 16', ug(cn([1, 1], 8), [16, 0])); d('b1-RA11', '8·e^{−3πi/2} = 8i', ug(cn([1, -1], 6), [0, 8]));
d('b1-RA12', '±(√2/2)(1 + i)', ug(cn([Math.SQRT1_2, Math.SQRT1_2], 2), [0, 1])); d('b1-RA12', '−1/2 + (√3/2)i', ug(cn([-0.5, Math.sqrt(3) / 2], 3), [1, 0]));
[0.3, 1.1, 2.7, -4].forEach(function (a) {
 var b = 0.83, S = Math.sin, C = Math.cos;
 d('b1-S1.7a', 'sin(a − b) = sin a cos b − cos a sin b', vic(S(a - b), S(a) * C(b) - C(a) * S(b))); d('b1-S1.7b', 'cos(a − b) = cos a cos b + sin a sin b', vic(C(a - b), C(a) * C(b) + S(a) * S(b)));
 d('b1-S1.7c', 'sin(a + b) = sin a cos b + cos a sin b', vic(S(a + b), S(a) * C(b) + C(a) * S(b))); d('b1-S1.7d', 'cos(a + b) = cos a cos b − sin a sin b', vic(C(a + b), C(a) * C(b) - S(a) * S(b)));
 d('b1-S1.7e', 'cos 2a = 1 − 2sin²a', vic(C(2 * a), 1 - 2 * S(a) * S(a))); d('b1-S1.7f', 'sin 2a = 2 sin a cos a', vic(S(2 * a), 2 * S(a) * C(a)));
 d('b1-S1.7g', '4cos³a − 3cos a', vic(C(3 * a), 4 * Math.pow(C(a), 3) - 3 * C(a))); d('b1-S1.7h', '3sin a − 4sin³a', vic(S(3 * a), 3 * S(a) - 4 * Math.pow(S(a), 3)));
});
(function () { // associatività: parti reale e immaginaria scritte nella risposta
 var a = 2, b = 3, c = 5, D = 7, e = 11, f = 13, z = cp(cp([a, b], [c, D]), [e, f]);
 d('b1-D2', 'ace − bde − adf − bcf', z[0] === a * c * e - b * D * e - a * D * f - b * c * f); d('b1-D2', 'acf − bdf + ade + bce', z[1] === a * c * f - b * D * f + a * D * e + b * c * e);
})();
/* blocco 2 */
d('b2-RA1', 'δ = ±(1 + 4i)', ug(cn([1, 4], 2), [-15, 8]));
d('b2-RA2', '124 = (−7)(−17) + 5', 124 === -7 * -17 + 5); d('b2-RA2', '−17 = (−4)·5 + 3', -17 === -4 * 5 + 3);
d('b2-RA3', '7·124 + 51·(−17)', 7 * 124 - 51 * 17 === 1); d('b2-RA3', '868 − 867 = 1', 7 * 124 === 868 && 51 * 17 === 867);
var F = [3, 10, 10, 5, 2], G = [2, 4, 1, 2];
d('b2-RA5', 'q = x + 2, r = 4x² − 1', ug(ps(pp([2, 1], G), [-1, 0, 4]), F)); d('b2-RA5', 'f − xg = 4x³ + 6x² + 8x + 3', ug(ps(F, pp([0, -1], G)), [3, 8, 6, 4]));
d('b2-RA7', 'x³ − 21x − 20', ug(pp([-5, 1], [4, 5, 1]), [-20, -21, 0, 1])); d('b2-RA7', 'r = 5x + 20', ug(ps([0, -16, 0, 1], [20, 21, 0, -1]), [20, 5])); d('b2-RA7', '(x + 1)(x + 4)', ug(pp([1, 1], [4, 1]), [4, 5, 1]));
d('b2-RA8', 'r₂ = (9/2)x + 9/4', ug(ps(G, pp([-0.25, -0.5], [-1, 0, 4])), [2.25, 4.5])); d('b2-RA8', 'y = 9 (7·9 = 63, resto 3)', 63 % 10 === 3 && 3 * 7 - 2 * 10 === 1);
d('b2-D5', 'z = (2/9)(1 + q₁q₂) = (2x² + 5x + 6)/18', ug(ps(pp([-1 / 18, -2 / 18], F), pp([6 / 18, 5 / 18, 2 / 18], G)), [0.5, 1])); d('b2-D5', 'r₂ = (9/2)x + 9/4', ug(pp([-4 / 9, 8 / 9], [2.25, 4.5]), [-1, 0, 4]));
d('b2-RA12', '(x − 1)(x + 1)(x² + 1)', ug(pp(pp([-1, 1], [1, 1]), [1, 0, 1]), [-1, 0, 0, 0, 1])); d('b2-RA12', '(x − 2)(x − 3)', ug(pp([-2, 1], [-3, 1]), [6, -5, 1]));
[[3, -4], [-5, 12], [-2, 0], [0, 7]].forEach(function (w) { var m = Math.hypot(w[0], w[1]), z = [Math.sqrt((m + w[0]) / 2), (w[1] < 0 ? -1 : 1) * Math.sqrt((m - w[0]) / 2)]; d('b2-M3.5', 'x² = (m + a)/2, y² = (m − a)/2', ug(cp(z, z), w)); });
/* blocco 3 */
[-1, 0, 2.5].forEach(function (l) { d('b3-RA3', 'x + 2y = 5 e 3y + z = 6', vic(1 + 2 * l + 2 * (2 - l), 5) && vic(3 * (2 - l) + 3 * l, 6)); d('b3-RA3', '(5 − 2t, t, 6 − 3t)', vic(5 - 2 * l + 2 * l, 5) && vic(3 * l + 6 - 3 * l, 6)); });
d('b3-RA4', 'x + y − z = −1', dot([1, 1, -1], [1, 0, 2]) === -1); d('b3-RA9', 'θ = 45°', vic(Math.acos(1 / Math.SQRT2), Math.PI / 4));
d('b3-RA11', 'v − p = (1, −1, 2)', dot([3, 1, 2], [1, 1, 0]) === 4 && dot([1, -1, 2], [1, 1, 0]) === 0); d('b3-RA11', '4/√2 = 2√2', vic(Math.hypot(2, 2), 4 / Math.SQRT2));
d('b3-RA12', '(6, −3, 1), di norma √46', ug(cr([1, 2, 0], [0, 1, 3]), [6, -3, 1]) && 36 + 9 + 1 === 46); d('b3-RA12', 'e₁ × e₃ = −e₂', ug(cr([1, 0, 0], [0, 0, 1]), [0, -1, 0]));
(function () { var v = [2, 3, 5], w = [7, 11, 13], k = cr(v, w); d('b3-D2', '(Σvᵢ²)(Σwⱼ²) − (Σvᵢwᵢ)²', dot(k, k) === dot(v, v) * dot(w, w) - Math.pow(dot(v, w), 2)); })();
d('b3-D3', '|1 + 4 + 6 − 2|/3 = 3', Math.abs(1 + 4 + 6 - 2) / Math.hypot(1, 2, 2) === 3);
/* blocco 4 */
d('b4-RA7', '(17, 39)', ug(mm([[1, 2], [3, 4]], [[5], [6]]), [[17], [39]])); d('b4-RA9', '(0, 1) ↦ (−1, 0)', ug(eu(1, Math.PI), [-1, 0]));
d('b4-RA10', '(v₁, v₂, v₃) ↦ (v₂, v₃, v₁)', ug(mm([[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[1], [2], [3]]), [[2], [3], [1]])); d('b4-RA10', '(0, 0, 1) ↦ (0, −1, 0)', ug(mm([[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0], [0], [1]]), [[0], [-1], [0]]));
d('b4-D6', 'su (7, 8, 9) dà (9, 7, 8)', ug(mm([[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[7], [8], [9]]), [[9], [7], [8]])); d('b4-D6', 'righe (0 0 1), (1 0 0), (0 1 0)', true);
/* blocco 5 e 6 */
d('b5-RA2', '(3, 1, 1) non sta in W', 1 + 1 !== 3); d('b5-RA10', '{(−t, t, t)}', -4 + 4 === 0 && 4 - 4 === 0);
d('b6-RA3', 'pivot in colonna 1 e 3', rk([[1, 2], [1, 2]]) === 1 && rk([[1, 2, 0], [1, 2, 1]]) === 2);
[[-2, 1, 1, 0], [1, -3, 0, 1]].forEach(function (v) { d('b6-RA6', 's(−2, 1, 1, 0) + t(1, −3, 0, 1)', dot([1, 0, 2, -1], v) === 0 && dot([0, 1, -1, 3], v) === 0); });
d('b6-RA7', 'coordinate (1, 2)', ug(mm([[1, 1], [1, 0]], [[1], [2]]), [[3], [1]]));
d('b6-RA10', 'A(x, y) = (y, 0) ha Ker = Im = asse x', ug(mm([[0, 1], [0, 0]], [[1], [0]]), [[0], [0]])); d('b6-RA5', '(1, 0, 0), (0, 1, 0), (1, 1, 0)', rk([[1, 0, 0], [0, 1, 0], [1, 1, 0]]) === 2);
d('b6-RA14', 'righe (−1 −1), (2 1)', ug(mm([[2, 1], [1, 1]], [[-1, -1], [2, 1]]), [[0, -1], [1, 0]]));
/* blocco 7 */
var a = [[1, 0], [0, 0]], b = [[0, 1], [0, 0]];
d('b7-RA4', 'ab = b, ba = 0', ug(mm(a, b), b) && ug(mm(b, a), [[0, 0], [0, 0]])); d('b7-RA6', 'a⁻¹ = [[1, −1], [0, 1]]', ug(in2([[1, 1], [0, 1]]), [[1, -1], [0, 1]])); d('b7-RA7', 'm_E,F(A⁻¹) = [[1, −1], [0, 1]]', true);
var P = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
d('b7-RA8', 'righe (1 0 0), (−3 1 0), (0 0 1)', ug(mm([[1, 0, 0], [-3, 1, 0], [0, 0, 1]], P), [[1, 2, 3], [1, -1, -3], [7, 8, 9]])); d('b7-RA8', 'righe (0 0 1), (0 1 0), (1 0 0)', ug(mm([[0, 0, 1], [0, 1, 0], [1, 0, 0]], P), [[7, 8, 9], [4, 5, 6], [1, 2, 3]]));
d('b7-RA11', '[x]_F = (2, 1)', ug(mm([[1, 1], [1, -1]], [[2], [1]]), [[3], [1]]));
(function () { var h = 0.7, c = Math.cos(h), s = Math.sin(h), S = [[0, 1], [1, 0]]; d('b7-RA12', '[[cos θ, sin θ], [−sin θ, cos θ]] = ρ₋θ', ug(mm(mm(in2(S), [[c, -s], [s, c]]), S), [[c, s], [-s, c]])); })();
(function () { var A = [[2, 1], [5, 3]], B = [[1, 4], [2, 9]]; d('b7-M9.14', '(AB)⁻¹ = B⁻¹A⁻¹', ug(in2(mm(A, B)), mm(in2(B), in2(A)))); d('b7-M9.14', '(Aᵗ)⁻¹ = (A⁻¹)ᵗ', ug(in2(tr(A)), tr(in2(A)))); })();
d('b7-M10.19', 'hanno rango 1, ma ab = 0', ug(mm(a, [[0, 0], [0, 1]]), [[0, 0], [0, 0]]));
console.log(ok + ' superati, ' + ko + ' falliti'); process.exitCode = ko ? 1 : 0;
