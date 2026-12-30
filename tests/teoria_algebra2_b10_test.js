/* Teoria del Blocco 10 (autovalori e diagonalizzazione): i conti delle pagine, rifatti con aiuti indipendenti. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra2', 'b10'), t = P.t, K = require('./conti_matrici.js'), det = K.det, um = K.um, ug = K.ug, pr = K.pr, auto = K.auto, av = K.av;
var A = [[4, 1], [2, 3]], M = [[3, 1, 1], [1, 3, 1], [1, 1, 3]];
function meno(a, l) { return a.map(function (r, i) { return r.map(function (x, j) { return i === j ? x - l : x; }); }); }
function car(a, L) { return [-3, -1, 0, 0.5, 1, 2, 7].every(function (x) { return Math.abs(det(meno(a, x)) - L.reduce(function (p, r) { return p * (r - x); }, 1)) < 1e-8; }); }
function rango1(a) { var z = a.some(function (r) { return r.some(function (x) { return x; }); }); return z && a.every(function (r, i) { return a.every(function (q, h) { return r.every(function (x, j) { return r.every(function (_, k) { return Math.abs(r[j] * q[k] - r[k] * q[j]) < 1e-9; }); }); }); }); }
t('d13-1', car(A, [5, 2]) && auto(A, 5, [1, 1]) && auto(A, 2, [1, -2]) && ug(av(A, [1, 0]), [4, 2]) && ug(av(A, [2, -1]), [7, 1]) && auto([[1, 1], [0, 3]], 3, [1, 2]));
t('d13-2 esempio 3 × 3', (function () { var a = [[3, 1, 0], [1, 3, 0], [2, 1, 5]]; return car(a, [5, 2, 4]) && auto(a, 5, [0, 0, 1]) && auto(a, 2, [3, -3, -1]) && auto(a, 4, [1, 1, -3]); })());
t('d13-2 fattore comune, un valore alla volta', car(M, [2, 2, 5]) && [-1, 0, 3, 4].every(function (l) { var e = 3 - l; return det([[e, 1, 1], [l - 2, 2 - l, 0], [1, 1, e]]) === (2 - l) * ((4 - l) * e - 2) && (2 - l) * det([[e, 1, 1], [-1, 1, 0], [1, 1, e]]) === (2 - l) * ((4 - l) * e - 2); }));
t('d13-2 Gauss non conserva gli autovalori', car([[1, 1], [1, 1]], [0, 2]) && car([[1, 1], [0, 0]], [0, 1]) && 4 * -3 === -12 && 1 + 6 - 2 === 5);
t('d13-3 base e decomposizione', auto(M, 2, [1, -1, 0]) && auto(M, 2, [1, 0, -1]) && auto(M, 5, [1, 1, 1]) && ug(K.co([1, 1, 1], [[1, 1, 1], [1, -1, 0], [1, 0, -1]]), [3, 0, 0]) && ug(K.co([5, 2, 2], [[1, 1, 1], [1, -1, 0], [1, 0, -1]]), [9, 3, 3]) && ug(av(M, [3, 0, 0]), [9, 3, 3]));
t('d13-4 ab = bd e potenze', (function () { var b = [[1, 1], [1, -2]], q = K.I(2), k, ok = um(pr(A, b), [[5, 2], [5, -4]]) && um(pr(b, [[5, 0], [0, 2]]), [[5, 2], [5, -4]]) && det(b) === -3 && um(pr(b, [[2 / 3, 1 / 3], [1 / 3, -1 / 3]]), K.I(2)); for (k = 1; k < 7; k++) { q = pr(q, A); var c = Math.pow(5, k), d = Math.pow(2, k); ok = ok && um(q, [[(2 * c + d) / 3, (c - d) / 3], [(2 * c - 2 * d) / 3, (c + 2 * d) / 3]]); if (k === 3) ok = ok && um(q, [[86, 39], [78, 47]]); } return ok; })());
t('d14-1', car([[3, 1], [-1, 1]], [2, 2]) && rango1(meno([[3, 1], [-1, 1]], 2)) && auto([[3, 1], [-1, 1]], 2, [1, -1]) && det([[1, -2], [1, 3]]) === 5 && (function () { // λ = 2 + i, v = (−2, 1 + i): parte reale e immaginaria di av − λv
 var re = av([[1, -2], [1, 3]], [-2, 1]), im = av([[1, -2], [1, 3]], [0, 1]); return ug(re, [2 * -2 - 0, 2 * 1 - 1]) && ug(im, [2 * 0 - 2, 2 * 1 + 1]); })());
t('d14-2 stesso polinomio, ranghi 1 e 2', car([[2, 0, 0], [0, 2, 1], [0, 0, 3]], [2, 2, 3]) && car([[2, 1, 0], [0, 2, 1], [0, 0, 3]], [2, 2, 3]) && rango1(meno([[2, 0, 0], [0, 2, 1], [0, 0, 3]], 2)) && !rango1(meno([[2, 1, 0], [0, 2, 1], [0, 0, 3]], 2)));
t('d14-2 operatore m + trasposta', (function () { var S = [[2, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 2]]; return car(S, [2, 2, 2, 0]) && auto(S, 2, [1, 0, 0, 0]) && auto(S, 2, [0, 1, 1, 0]) && auto(S, 2, [0, 0, 0, 1]) && auto(S, 0, [0, 1, -1, 0]); })());
t('d14-3 parametro', [-1, 0, 1, 2, 5].every(function (k) { return car([[1, k, 0], [0, 2, 0], [0, 1, k]], [1, 2, k]); }) && rango1([[0, 1, 0], [0, 1, 0], [0, 1, 0]]) && !rango1(meno([[1, 2, 0], [0, 2, 0], [0, 1, 2]], 2)));
t('d14-3 radici con k, rango 1', [1, 4, 9].every(function (k) { var r = Math.sqrt(k); return car([[1, k], [1, 1]], [1 + r, 1 - r]); }) && car([[1, 2], [3, 6]], [0, 7]) && car([[2, -4], [1, -2]], [0, 0]));
P.fine();
