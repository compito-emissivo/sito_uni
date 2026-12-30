/* Teoria del Blocco 14 (coniche e quadriche): i conti delle pagine, rifatti con aiuti indipendenti. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra2', 'b14'), t = P.t, K = require('./conti_matrici.js'), dot = K.dot, det = K.det, R = Math.sqrt;
function ap(a, v) { return a.map(function (r) { return dot(r, v); }); }
function z(x) { return Math.abs(x) < 1e-9; }
function av(a, l, v) { return ap(a, v).every(function (x, i) { return z(x - l * v[i]); }); }
function F(q, p, c) { return function (v) { return dot(v, ap(q, v)) + dot(p, v) + c; }; }
var N = [[7, 4], [4, 1]], f = F(N, [9, 0], -1), v = [0.5, -2];
t('d19-1 esempio delle note', av(N, 9, [2, 1]) && av(N, -1, [1, -2]) && det(N) === -9 && z(-9 / 5 + 81 / 20 - 1 - 5 / 4) && [[1, 0], [0.3, -2], [4, 1]].every(function (w) { var X = (2 * (w[0] - v[0]) + w[1] - v[1]) / R(5), Y = (w[0] - v[0] - 2 * (w[1] - v[1])) / R(5); return z(f(w) - (9 * X * X - Y * Y + 5 / 4)); }));
t('d19-1 dove finiscono i quadrati', z((2 * v[0] + v[1]) / R(5) + 1 / R(5)) && z((v[0] - 2 * v[1]) / R(5) - 9 / (2 * R(5))));
t('d19-2 fuochi', [0, 1, 2.2].every(function (a) { var x = 10 * Math.cos(a), y = 6 * Math.sin(a), X = 4 * Math.cosh(a), Y = 3 * Math.sinh(a); return z(Math.hypot(x - 8, y) + Math.hypot(x + 8, y) - 20) && z(Math.hypot(X + 5, Y) - Math.hypot(X - 5, Y) - 8); }) && [1, 3].every(function (x) { var a = 0.7, y = x * x / (4 * a); return z(Math.hypot(x, y - a) - (y + a)); }));
(function () { var q = [[1, 0.5], [0.5, 4]], h = F(q, [-4, -8], 0); t('d19-3 cinque punti', [[0, 0], [4, 0], [0, 2], [2, 2], [-1, 1]].every(function (w) { return h(w) === 0; }) && [[1, 3], [2, -1]].every(function (w) { var x = w[0], y = w[1]; return h(w) === 4 * y * (y - 2) + x * (x + y - 4); }) && det(q) === 3.75); t('d19-3 tangente in B', [1, -2, 5].every(function (k) { return z(h([4 + k, k]) - k * k * 6); })); })();
t('d19-3 tangenti da un punto', [1, -1].every(function (m) { return [0, 1, -5].every(function (x) { var y = m * x + 4; return z(x * x + 3 * y * y - 12 - 4 * Math.pow(x + 3 * m, 2)); }); }));
t('d19-3 parallela all’asintoto: una sola intersezione, semplice', (function () { var k = function (x) { return x * x - Math.pow(x + 1, 2) - 1; }; return z(k(1) + k(-1) - 2 * k(0)) && k(-1) === 0; })());
t('d20-1 completare i quadrati', [[1, 2, 3], [-1, 0, 2]].every(function (w) { var x = w[0], y = w[1], s = w[2]; return x * x + 2 * y * y - s * s + 4 * x - 4 * y === Math.pow(x + 2, 2) + 2 * Math.pow(y - 1, 2) - s * s - 6; }));
(function () { var q = [[1, -1, -1], [-1, 0, 0], [-1, 0, 0]], p = [2, -4, 0], h = F(q, p, 4); t('d20-1 esempio delle note', av(q, 2, [-2, 1, 1]) && av(q, -1, [1, 1, 1]) && av(q, 0, [0, 1, -1]) && z(dot(p, [-2, 1, 1]) / R(6) + 8 / R(6)) && z(dot(p, [1, 1, 1]) / R(3) + 2 / R(3)) && z(dot(p, [0, 1, -1]) / R(2) + 2 * R(2)) && [[1, 2, 3], [0, -1, 4]].every(function (w) { var X = dot(w, [-2, 1, 1]) / R(6) - 2 / R(6), Y = dot(w, [1, 1, 1]) / R(3) + 1 / R(3), Z = dot(w, [0, 1, -1]) / R(2) - 3 / (2 * R(2)); return z(h(w) - (2 * X * X - Y * Y - 2 * R(2) * Z)); })); })();
(function () { var q = [[1, 1], [1, 3]], p = [-2, 2], h = F(q, p, -1), c = [2, -1]; t('d20-2 centro e costante', ap(q, c).every(function (x, i) { return x + p[i] / 2 === 0; }) && h(c) === -4 && -1 + dot(p, c) / 2 === -4 && det(q) === 2 && [[1, 5], [-2, 3]].every(function (x) { return z(h([c[0] + x[0], c[1] + x[1]]) - h([c[0] - x[0], c[1] - x[1]])); })); })();
t('d20-2 assi dell’iperbole', ap(N, v).join() === '-4.5,0' && f(v) === 1.25 && [[[1, -2], 4.5], [[2, 1], -1]].every(function (a) { var n = a[0]; return z(dot(n, v) - a[1]) && [[1, 3], [-2, 0.5]].every(function (w) { var k = 2 * (dot(n, w) - a[1]) / dot(n, n); return z(f(w) - f([w[0] - k * n[0], w[1] - k * n[1]])); }); }));
P.fine();
