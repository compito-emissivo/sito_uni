/* Teoria del Blocco 12 (isometrie): i conti delle pagine, rifatti con aiuti indipendenti. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra2', 'b12'), t = P.t, K = require('./conti_matrici.js'), dot = K.dot, pr = K.pr, tr = K.tr, det = K.det, I = K.I;
function vic(a, b) { return a.every(function (r, i) { return r.every(function (x, j) { return Math.abs(x - b[i][j]) < 1e-9; }); }); }
function orto(a) { return vic(pr(tr(a), a), I(a.length)); }
function ap(a, v) { return a.map(function (r) { return dot(r, v); }); }
function per(k, a) { return a.map(function (r) { return r.map(function (x) { return k * x; }); }); }
function eq(a, b) { return a.every(function (x, i) { return Math.abs(x - b[i]) < 1e-9; }); }
function rifl(n) { return I(n.length).map(function (r, i) { return r.map(function (x, j) { return x - 2 * n[i] * n[j] / dot(n, n); }); }); }
var A = per(1 / 3, [[1, -2, 2], [2, -1, -2], [2, 2, 1]]), B = per(1 / 9, [[1, -4, -8], [-4, 7, -4], [-8, -4, 1]]), c = 5 / 13, q = 12 / 13;
t('d16-1 esempio', orto([[c, -q], [q, c]]) && eq(ap([[c, -q], [q, c]], [2, 1]), [-2 / 13, 29 / 13]) && Math.abs(845 / 169 - 5) < 1e-12);
t('d16-1 lunghezze della base non bastano', !orto([[1, 0.6], [0, 0.8]]) && Math.abs(0.36 + 0.64 - 1) < 1e-12);
t('d16-2 sistema con la trasposta', orto(A) && eq(ap(tr(A), [3, 6, 0]), [5, -4, -2]) && eq(ap(A, [5, -4, -2]), [3, 6, 0]) && det([[1, 5], [0, 1]]) === 1 && !orto([[1, 5], [0, 1]]));
t('d16-3 riflessione e rotazione', orto([[c, q], [q, -c]]) && eq(ap([[c, q], [q, -c]], [3, 2]), [3, 2]) && eq(ap([[c, q], [q, -c]], [-2, 3]), [2, -3]) && Math.round(Math.acos(c) * 180 / Math.PI) === 67);
t('d16-3 ordine delle riflessioni', vic(pr([[0, 1], [1, 0]], [[1, 0], [0, -1]]), [[0, -1], [1, 0]]) && vic(pr([[1, 0], [0, -1]], [[0, 1], [1, 0]]), [[0, 1], [-1, 0]]));
t('d16-3 formula 2(γ − β)', [[10, 40], [70, 15]].every(function (z) { var S = function (a) { a *= Math.PI / 90; return [[Math.cos(a), Math.sin(a)], [Math.sin(a), -Math.cos(a)]]; }, f = 2 * (z[1] - z[0]) * Math.PI / 180; return vic(pr(S(z[1]), S(z[0])), [[Math.cos(f), -Math.sin(f)], [Math.sin(f), Math.cos(f)]]); }));
t('d16-4 asse, angolo, verso', Math.abs(det(A) - 1) < 1e-9 && eq(ap(A, [1, 0, 1]), [1, 0, 1]) && Math.round(Math.acos(-1 / 3) * 180 / Math.PI) === 109 && eq(K.croce([0, 1, 0], ap(A, [0, 1, 0])), [2 / 3, 0, 2 / 3]));
t('d16-4 riflessione', vic(B, rifl([2, 1, 2])) && orto(B) && Math.abs(det(B) + 1) < 1e-9);
t('d16-4 spezzare la rotazione', (function () { var R1 = rifl([0, 1, 0]), R2 = pr(R1, A), n = [0, 1, 2].map(function (i) { return (i === 0 ? 1 : 0) - R2[i][0]; }); return dot([0, 1, 0], [1, 0, 1]) === 0 && vic(R2, rifl(n)) && Math.abs(dot(n, [1, 0, 1])) < 1e-9 && vic(pr(R1, R2), A); })());
t('d16-5 riflessione affine', (function () { var f = function (v) { return ap(B, v).map(function (x, i) { return x + [4, 2, 4][i]; }); }; return eq(ap(B, [4, 1, 0]), [0, -1, -4]) && [[4, 1, 0], [2, 1, 2], [0, 9, 0]].every(function (p) { return 2 * p[0] + p[1] + 2 * p[2] === 9 && eq(f(p), p); }) && eq(f(f([1, 5, -2])), [1, 5, -2]); })());
t('d16-5 piano in piano', (function () { var M = per(1 / 3, [[2, 2, 1], [1, -2, 2], [-2, 1, 2]]); return orto(M) && [[0, 0, 0], [1, 0, 0], [3, -5, 0]].every(function (v) { var w = ap(M, v); return Math.abs(w[0] + 1 + 2 * (w[1] + 1) + 2 * w[2] - 3) < 1e-9; }); })());
P.fine();
