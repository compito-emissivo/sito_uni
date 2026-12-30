/* Teoria del Blocco 13 (simmetriche, forme quadratiche, segnatura): i conti delle pagine, rifatti con aiuti indipendenti. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra2', 'b13'), t = P.t, K = require('./conti_matrici.js'), dot = K.dot, pr = K.pr, tr = K.tr, det = K.det, I = K.I;
function vic(a, b) { return a.every(function (r, i) { return r.every(function (x, j) { return Math.abs(x - b[i][j]) < 1e-9; }); }); }
function ap(a, v) { return a.map(function (r) { return dot(r, v); }); }
function av(a, l, v) { return ap(a, v).every(function (x, i) { return Math.abs(x - l * v[i]) < 1e-9; }); }
function q(a, v) { return dot(v, ap(a, v)); }
function su(a, E) { return pr(pr(tr(E), a), E); }
var S = [[2, 2], [2, 5]], N = [[2, 1, 1], [1, 2, 1], [1, 1, 2]];
t('d17-1 salto della matrice e autovettori', dot(ap(S, [1, 0]), [1, 3]) === 8 && dot([1, 0], ap(S, [1, 3])) === 8 && ap(S, [1, 3]).join() === '8,17' && av(S, 1, [2, -1]) && av(S, 6, [1, 2]) && av([[2, 1], [1, 2]], 3, [1, 1]) && av([[2, 1], [1, 2]], 1, [1, -1]));
t('d17-1 simmetrica complessa: (1 − λ)² = −1 per λ = 1 ± i', [1, -1].every(function (k) { return -k * -k * -1 === -1; }));
t('d17-2 esempio delle note', av(N, 4, [1, 1, 1]) && av(N, 1, [1, -1, 0]) && av(N, 1, [1, 1, -2]) && dot([1, -1, 0], [1, 1, -2]) === 0 && dot([1, -1, 0], [1, 0, -1]) === 1 && dot([1, 1, -2], [1, 1, -2]) === 6);
t('d17-2 ricostruzione', av([[1, 2], [2, 1]], 3, [1, 1]) && av([[1, 2], [2, 1]], -1, [1, -1]));
t('d17-3 forma e polarizzazione', (function () { var a = [[1, -2, 0], [-2, 0, 3], [0, 3, 5]], v = [1, 1, 0], w = [0, 1, 1], z = function (x) { return x[0] * x[0] - 4 * x[0] * x[1] + 6 * x[1] * x[2] + 5 * x[2] * x[2]; }; return dot(v, ap(a, w)) === 1 && ap(a, w).join() === '-2,3,8' && z(v) === -3 && z(w) === 11 && z([1, 2, 1]) === 10 && [[1, 2, 3], [-1, 4, 2]].every(function (x) { return z(x) === q(a, x); }); })());
t('d18-1 cambio di base', vic(su([[1, 2], [2, 1]], [[1, 1], [1, -1]]), [[6, 0], [0, -2]]) && q([[1, 3], [3, 1]], [1, -1]) === -4);
t('d18-1 segni alternanti', (function () { var a = [[3, 1, 0], [1, 2, 1], [0, 1, 3]]; return det(a) === 12 && [1, 3, 4].every(function (l) { return Math.abs(det(a.map(function (r, i) { return r.map(function (x, j) { return x - (i === j ? l : 0); }); }))) < 1e-9 && -l * l * l + 8 * l * l - 19 * l + 12 === 0; }); })());
t('d18-2 algoritmo', (function () { var a = [[1, 2, 1], [2, 1, 0], [1, 0, 3]], E = [[1, -2, 0], [0, 1, 0], [0, 0, 1]], F = [[1, 0, -1], [0, 1, 0], [0, 0, 1]], H = [[1, 0, 0], [0, 1, -2 / 3], [0, 0, 1]], b = su(su(a, E), F); return vic(b, [[1, 0, 0], [0, -3, -2], [0, -2, 2]]) && vic(su(b, H), [[1, 0, 0], [0, -3, 0], [0, 0, 10 / 3]]) && Math.abs(det(a) + 10) < 1e-9; })());
t('d18-2 pivot zero', vic(su(su([[0, 1], [1, 0]], [[1, 0], [1, 1]]), [[1, -0.5], [0, 1]]), [[2, 0], [0, -0.5]]) && vic(su([[1, 0, 0], [0, -3, 0], [0, 0, 10 / 3]], [[2, 0, 0], [0, 2, 0], [0, 0, 3]]), [[4, 0, 0], [0, -12, 0], [0, 0, 30]]));
t('d18-2 p. 116: la matrice stampata è della forma con i coefficienti scambiati', (function () { var a = [[0, 1, 0.5], [1, 0, 1], [0.5, 1, 0]], b = [[0, 1, 1], [1, 0, 0.5], [1, 0.5, 0]], s = [[0, 1, 0], [1, 0, 0], [0, 0, 1]]; return [[1, 2, 3], [2, -1, 5]].every(function (x) { return q(b, x) === 2 * x[0] * x[1] + 2 * x[0] * x[2] + x[1] * x[2] && q(a, x) === 2 * x[0] * x[1] + x[0] * x[2] + 2 * x[1] * x[2]; }) && vic(su(a, s), b) && det(a) > 0 && a[0][0] + a[1][1] + a[2][2] === 0; })());
P.fine();
