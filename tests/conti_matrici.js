/* Conti sulle matrici per i test di teoria di Algebra 2 (non è un test): scritti da zero, non presi dal sito. */
'use strict';
var K = module.exports = {};
K.det = function (m) { var n = m.length, s = 0; (function giro(i, usate, segno, p) { if (i === n) { s += segno * p; return; } for (var j = 0, prima = 0; j < n; j++) { if (usate[j]) continue; if (m[i][j]) { usate[j] = 1; giro(i + 1, usate, prima % 2 ? -segno : segno, p * m[i][j]); usate[j] = 0; } prima++; } })(0, [], 1, 1); return s + 0; };
K.I = function (n) { return Array.from({ length: n }, function (_, i) { return Array.from({ length: n }, function (_, j) { return i === j ? 1 : 0; }); }); };
K.pr = function (a, b) { return a.map(function (r) { return b[0].map(function (_, j) { return r.reduce(function (z, x, k) { return z + x * b[k][j]; }, 0); }); }); };
K.tr = function (a) { return a[0].map(function (_, j) { return a.map(function (r) { return r[j]; }); }); };
K.av = function (a, v) { return a.map(function (r) { return K.dot(r, v); }); };
K.dot = function (v, w) { return v.reduce(function (s, x, i) { return s + x * w[i]; }, 0); };
K.croce = function (v, w) { return [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]]; };
K.ug = function (a, b) { return a.length === b.length && a.every(function (x, i) { return Math.abs(x - b[i]) < 1e-9; }); };
K.um = function (a, b) { return a.length === b.length && a.every(function (r, i) { return K.ug(r, b[i]); }); };
K.auto = function (a, l, v) { return v.some(function (x) { return x; }) && K.ug(K.av(a, v), v.map(function (x) { return l * x; })); };
K.co = function (c, V) { return V[0].map(function (_, i) { return c.reduce(function (z, k, j) { return z + k * V[j][i]; }, 0); }); };
