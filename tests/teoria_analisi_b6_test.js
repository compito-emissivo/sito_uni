/* Teoria del Blocco 6 di analisi: sviluppi di Taylor, limiti e funzioni iperboliche scritti nelle pagine, ricalcolati.
 * Gli sviluppi si controllano con serie di potenze troncate, calcolate da capo con i coefficienti. */
'use strict';
var P = require('./teoria_comune.js').prova('analisi', 'b6'), t = P.t, M = Math, PI = M.PI, ln = M.log, ex = M.exp, E = M.E, S = M.sin, K = M.cos, N = 12;
function v(a, b, e) { return M.abs(a - b) < (e || 1e-9); }
function lim(f, a, b, L, e) { var p = f(a), q = f(b); return isFinite(L) ? v(q, L, e || 2e-3) && M.abs(q - L) <= M.abs(p - L) + 1e-7 : (L > 0 ? q > p && q > 20 : q < p && q < -20); }
/* serie: vettori di N + 1 coefficienti */
function se(f) { var o = [], k; for (k = 0; k <= N; k++) o.push(f(k)); return o; }
function fa(k) { return k < 2 ? 1 : k * fa(k - 1); }
function mu(a, b) { return se(function (k) { var s = 0, i; for (i = 0; i <= k; i++) s += a[i] * b[k - i]; return s; }); }
function so(a, b, c) { return se(function (k) { return a[k] + (c === undefined ? 1 : c) * b[k]; }); }
function pe(a, c) { return a.map(function (x) { return x * c; }); }
function po(o) { return se(function (k) { return o[k] || 0; }); }
function co(a, b) { var r = po([a[N]]), k; if (M.abs(b[0]) > 1e-12) throw Error('b(0) ≠ 0'); for (k = N - 1; k >= 0; k--) { r = mu(r, b); r[0] += a[k]; } return r; }
function pa(a, n, atteso) { return se(function (k) { return k; }).every(function (k) { return k > n || v(a[k], atteso[k] || 0, 1e-9); }); }
var EX = se(function (k) { return 1 / fa(k); }), SI = se(function (k) { return k % 2 ? (k % 4 === 1 ? 1 : -1) / fa(k) : 0; }), CO = se(function (k) { return k % 2 ? 0 : (k % 4 ? -1 : 1) / fa(k); }), LO = se(function (k) { return k ? (k % 2 ? 1 : -1) / k : 0; }), AT = se(function (k) { return k % 2 ? (k % 4 === 1 ? 1 : -1) / k : 0; }), SH = SI.map(M.abs), CH = CO.map(M.abs), X = po([0, 1]);
function PO(a) { return se(function (k) { var r = 1, i; for (i = 0; i < k; i++) r *= (a - i) / (i + 1); return r; }); }
function inv(a) { var b = pe(a, 1 / a[0]); b[0] = 0; return pe(co(PO(-1), b), 1 / a[0]); }
t('serie di partenza uguali alle funzioni', [[EX, ex], [SI, S], [CO, K], [LO, function (x) { return ln(1 + x); }], [AT, M.atan], [PO(1 / 3), function (x) { return M.cbrt(1 + x); }], [SH, M.sinh], [CH, M.cosh]].every(function (c) { return v(c[0].reduce(function (s, a, k) { return s + a * M.pow(0.1, k); }, 0), c[1](0.1), 1e-12); }));
/* l35 */
t('l35-1 derivate dallo sviluppo', mu(SI, SI)[2] * 2 === 2 && v(mu(po([0, 0, 0, 1]), EX)[5] * 120, 60));
t('l35-2 tabella e potenze', pa(PO(1 / 3), 2, [1, 1 / 3, -1 / 9]) && v(1 + 0.1 / 3 - 0.01 / 9, 1.03222, 5e-6) && v(M.cbrt(1.1), 1.03228, 5e-6) && pa(PO(0.5), 3, [1, 1 / 2, -1 / 8, 1 / 16]) && v(PO(-2)[2], 3));
t('l35-3 sen³x + 2log(1 + x)', pa(so(mu(SI, mu(SI, SI)), LO, 2), 6, [0, 2, -1, 5 / 3, -1 / 2, -1 / 10, -1 / 3]) && v(mu(po([0, 0, 1]), CO)[6], 1 / 24) && mu(po([0, 0, 1]), CO)[5] === 0);
/* l36 */
t('l36-1 limiti', (function () { var a = so(mu(SI, SI), mu(LO, LO), -1), b = so(SI, AT, -1); return pa(a, 3, [0, 0, 0, 1]) && pa(b, 3, [0, 0, 0, 1 / 6]) && v(mu(LO, LO)[4], 11 / 12); })() && lim(function (x) { return (ex(x * x) - 1 - x * x) / x / (S(x) - x); }, 0.3, 0.02, -3) && lim(function (x) { return (S(x) * S(x) - M.pow(ln(1 + x), 2)) / (S(x) - M.atan(x)); }, 0.1, 1e-3, 6, 0.02));
t('l36-2 parametro', pa(so(EX, mu(CO, CO)), 2, [2, 1, -1 / 2]) && [[0.5, 1, 1], [0.5, -1, -1], [1.5, 1, -1], [1.5, -1, 1]].every(function (c) { var x = 1e-3 * c[1]; return (ex(x) + K(x) * K(x) - 2 - c[0] * x) / (x * x) * c[2] > 100; }) && lim(function (x) { return (K(x) - 1 + x * x / 2) / M.pow(x, 4); }, 0.5, 0.05, 1 / 24));
t('l36-3 parità', [1, 3, 5, 7].every(function (k) { return v(mu(CO, co(EX, po([0, 0, 1])))[k], 0); }) && [0, 2, 4].every(function (k) { return mu(X, CO)[k] === 0; }) && v(mu(CO, CO)[2] * 2, -2));
/* l37 */
t('l37-1 composte', pa(co(SI, po([0, 0, 1])), 9, [0, 0, 1, 0, 0, 0, -1 / 6]) && v(co(SI, po([0, 0, 1]))[10], 1 / 120) && pa(co(SI, po([0, 1, 0, 1])), 4, [0, 1, 0, 5 / 6]) && pa(co(LO, SI), 3, [0, 1, -1 / 2, 1 / 6]) && pa(co(EX, so(po([1]), CO, -1)), 4, [1, 0, 1 / 2, 0, 1 / 12]) && pa(co(CO, po([0, 2])), 4, [1, 0, -2, 0, 2 / 3]) && pa(co(LO, po([0, 0, 0, 1])), 6, [0, 0, 0, 1, 0, 0, -1 / 2]));
t('l37-2 centro giusto', v(S(1), 0.84, 0.005) && pa(pe(co(EX, so(CO, po([1]), -1)), E), 2, [E, 0, -E / 2]) && lim(function (x) { return (ln(3 + ex(x)) - ln(4)) / x; }, 0.1, 1e-3, 0.25) && lim(function (x) { return (M.sqrt(9 + x) - 3) / x; }, 0.1, 1e-3, 1 / 6));
t('l37-3 quozienti', pa(mu(SI, inv(CO)), 4, [0, 1, 0, 1 / 3]) && pa(inv(CO), 2, [1, 0, 1 / 2]) && pa(inv(LO.slice(1).concat([0])), 1, [1, 1 / 2]) && pa(inv(po([2, 1])), 1, [1 / 2, -1 / 4]));
/* l38 */
function d2(f, a) { var h = 1e-3; return [f(a), (f(a + h) - f(a - h)) / 2 / h, (f(a + h) - 2 * f(a) + f(a - h)) / h / h / 2]; }
function tre(f, a, w) { return d2(f, a).every(function (c, i) { return v(c, w[i], 1e-5); }); }
t('l38-1 centri', tre(M.atan, 1, [PI / 4, 1 / 2, -1 / 4]) && tre(M.sqrt, 9, [3, 1 / 6, -1 / 216]) && v(3 + 0.05 - 0.09 / 216, 3.049583, 5e-7) && v(M.sqrt(9.3), 3.04959, 5e-7) && [0.3, 5].every(function (x) { return v(1 + x + x * x, 3 + 3 * (x - 1) + (x - 1) * (x - 1)); }));
t('l38-2 centri senza derivare', tre(ln, 2, [ln(2), 1 / 2, -1 / 8]) && tre(K, PI, [-1, 0, 1 / 2]) && tre(function (x) { return 1 / x; }, 3, [1 / 3, -1 / 9, 1 / 27]) && tre(function (x) { return ln(x + 3); }, 0, [ln(3), 1 / 3, -1 / 18]) && pa(inv(po([4, 1])), 3, [1 / 4, -1 / 16, 1 / 64, -1 / 256]) && pa(inv(po([6, 1])), 3, [1 / 6, -1 / 36, 1 / 216, -1 / 1296]) && pa(inv(po([2, -1])), 2, [1 / 2, 1 / 4, 1 / 8]) && tre(S, 1, [S(1), K(1), -S(1) / 2]));
t('l38-3 sen(cos x) e coefficienti incogniti', tre(function (x) { return S(K(x)); }, 0, [S(1), 0, -K(1) / 2]) && v(S(1), 0.841, 6e-4) && v(K(1) / 2, 0.27, 5e-4) && tre(function (x) { return K(K(x)); }, 0, [K(1), 0, S(1) / 2]) && tre(function (x) { return ln(1 + K(x)); }, 0, [ln(2), 0, -1 / 4]) && pa(co(so(X, po([0, 0, 0, 1 / 6])), SI), 3, [0, 1]) && pa(co(so(X, po([0, 0, 0, 1 / 3])), AT), 3, [0, 1]) && v(0.3 + 0.027 / 6, 0.3045) && v(M.asin(0.3), 0.3047, 5e-5));
/* l39 */
t('l39-1 identità e valori', [-2, 0.3, 1].every(function (x) { var c = M.cosh(x), s = M.sinh(x); return v(c * c - s * s, 1) && v(c * c + s * s, M.cosh(2 * x)) && v(2 * s * c, M.sinh(2 * x)) && v(c + s, ex(x)); }) && v(M.sinh(ln(2)), 0.75) && v(M.cosh(ln(2)), 1.25) && v(M.tanh(ln(2)), 0.6) && v(M.cosh(ln(3)), 5 / 3) && v(M.cosh(2), 3.76, 0.005));
t('l39-1 il settore ha area t/2', [0.5, 0.95, 2].every(function (u) { var a = M.cosh(u), b = M.sinh(u), A = a * b / 2, i, n = 20000, s = 0, x; for (i = 0; i < n; i++) { x = 1 + (a - 1) * (i + 0.5) / n; s += M.sqrt(x * x - 1) * (a - 1) / n; } return v(A - s, u / 2, 1e-4); }));
t('l39-2 derivate e sviluppi', [-1, 0.4, 2].every(function (x) { return v(d2(M.cosh, x)[1], M.sinh(x), 1e-5) && v(d2(M.sinh, x)[1], M.cosh(x), 1e-5) && v(d2(M.tanh, x)[1], 1 - M.pow(M.tanh(x), 2), 1e-5); }) && pa(mu(SH, inv(CH)), 4, [0, 1, 0, -1 / 3]) && pa(so(mu(X, CH), SH, -1), 3, [0, 0, 0, 1 / 3]));
t('l39-3 inversa', [1, 1.25, 4].every(function (y) { var x = ln(y + M.sqrt(y * y - 1)); return v(M.cosh(x), y) && v(ln(y - M.sqrt(y * y - 1)), -x); }) && v(ln(5 / 4 + 3 / 4), ln(2)) && v(M.sinh(ln(-2 + M.sqrt(5))), -2));
/* l40 */
t('l40-1 parti principali', pa(so(co(SI, po([0, 0, 1, 1])), mu(po([0, 0, 1]), EX), -1), 4, [0, 0, 0, 0, -1 / 2]) && pa(so(so(EX, po([1]), -1), LO, -1), 2, [0, 0, 1]));
t('l40-2 radici', pa(so(co(PO(1 / 11), po([0, 1, 1])), co(PO(1 / 11), po([0, 1, -1])), -1), 2, [0, 0, 2 / 11]) && v(PO(1 / 11)[2], -5 / 121) && lim(function (x) { return M.pow(x, 9 / 11) * (M.pow(1 + x * x + x, 1 / 11) - M.pow(1 + x * x - x, 1 / 11)); }, 10, 1e4, 2 / 11) && lim(function (x) { return M.sqrt(x * x + 4 * x) - M.cbrt(x * x * x + 3 * x * x); }, 10, 1e4, 1) && lim(function (x) { return M.sqrt(x) * (M.sqrt(x + 1) - M.sqrt(x)); }, 10, 1e5, 0.5));
t('l40-3 successioni', (function () { function f(a) { return function (n) { return n * n * (M.pow(K(1 / n), n) - 1 - a / n); }; } function g(a) { return function (n) { return n * n * (n * ln(1 + 1 / n) - 1 - a / n); }; } return lim(f(-0.5), 10, 3000, 1 / 8) && lim(f(-0.6), 10, 3000, Infinity) && lim(f(-0.4), 10, 3000, -Infinity) && lim(g(-0.5), 10, 3000, 1 / 3) && lim(g(-0.6), 10, 3000, Infinity) && lim(g(-0.4), 10, 3000, -Infinity) && lim(function (n) { return M.pow(K(1 / n), n * n); }, 10, 1000, ex(-0.5)); })());
P.fine();
