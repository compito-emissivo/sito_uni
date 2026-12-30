/* Teoria del Blocco 7 di algebra: prodotti, inverse e cambiamenti di base scritti nelle pagine, ricalcolati. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra', 'b7'), t = P.t;
function ug(a, b) { return a.length === b.length && a.every(function (x, i) { return Math.abs(x - b[i]) < 1e-9; }); }
function co(c, V) { return V[0].map(function (_, i) { return c.reduce(function (z, k, j) { return z + k * V[j][i]; }, 0); }); }
function av(a, v) { return a.map(function (r) { return r.reduce(function (z, x, i) { return z + x * v[i]; }, 0); }); }
function T(a) { return a[0].map(function (_, j) { return a.map(function (r) { return r[j]; }); }); }
/* rango, scritto qui da capo e non preso dal sito */
function rg(m) { var a = m.map(function (r) { return r.slice(); }), r = 0, j, i; for (j = 0; j < a[0].length && r < a.length; j++) { for (i = r; i < a.length && Math.abs(a[i][j]) < 1e-9; i++); if (i === a.length) continue; var x = a[i]; a[i] = a[r]; a[r] = x; for (i = r + 1; i < a.length; i++) { var q = a[i][j] / a[r][j]; a[i] = a[i].map(function (y, k) { return y - q * a[r][k]; }); } r++; } return r; }
/* prodotto riga per colonna */
function pr(a, b) { return a.map(function (r) { return b[0].map(function (_, j) { return r.reduce(function (z, x, k) { return z + x * b[k][j]; }, 0); }); }); }
function um(a, b) { return a.length === b.length && a.every(function (r, i) { return ug(r, b[i]); }); }
function I(n) { return Array.from({ length: n }, function (_, i) { return Array.from({ length: n }, function (_, j) { return i === j ? 1 : 0; }); }); }
var c2 = [[1, 0], [0, 1]];
function inBasi(A, E, F, m) { return E.every(function (e, j) { return ug(av(A, e), co(m.map(function (r) { return r[j]; }), F)); }); }
t('d11-1 due strade', (function () { var A = [[2, 1], [1, -1]], E = [[1, 0], [1, 1]], F = [[1, 1], [1, 0]], m = [[1, 0], [1, 3]]; return inBasi(A, E, F, m) && ug(co([3, 2], E), [5, 2]) && ug(av(m, [3, 2]), [3, 9]) && ug(co([3, 9], F), av(A, [5, 2])) && ug(av(A, [5, 2]), [12, 3]) && ug(av(m, [5, 2]), [5, 11]); })());
t('d11-1 derivata', ug(av([[0, 1, 0], [0, 0, 2]], [4, -3, 5]), [-3, 10]));
t('d11-2 combinazione', (function () { var a = [[1, 2], [0, 1]], b = [[1, -1], [3, 0]], m = a.map(function (r, i) { return r.map(function (x, j) { return x + 3 * b[i][j]; }); }); return um(m, [[4, -1], [9, 1]]) && ug(av(m, [1, 1]), [3, 10]) && ug(av(a, [1, 1]), [3, 1]) && ug(av(b, [1, 1]), [0, 3]); })());
t('d11-2 operatori che annullano (1, 1)', ug(av([[1, -1], [0, 0]], [1, 1]), [0, 0]) && ug(av([[0, 0], [1, -1]], [1, 1]), [0, 0]));
t('d11-3 ab e ba', (function () { var a = [[1, 2], [0, 1], [3, -1]], b = [[2, 0, 1], [1, -1, 4]]; return um(pr(a, b), [[4, -2, 9], [1, -1, 4], [5, 1, -1]]) && um(pr(b, a), [[5, 3], [13, -3]]); })());
t('d11-3 proiezione e rotazione', (function () { var p = [[1, 0], [0, 0]], r = [[0, -1], [1, 0]]; return um(pr(r, p), [[0, 0], [1, 0]]) && um(pr(p, r), [[0, -1], [0, 0]]) && ug(av(pr(r, p), [2, 1]), [0, 2]) && ug(av(pr(p, r), [2, 1]), [-1, 0]) && ug(av(r, [2, 1]), [-1, 2]); })());
t('d11-4 non invertibile', ug(av([[3, -1], [-6, 2]], [1, 3]), [0, 0]));
t('d11-4 polinomio', um(pr([[1, 0], [1, 1]], [[1, 0], [-1, 1]]), c2) && ug(av([[1, 0], [-1, 1]], [3, 8]), [3, 5]) && 3 + 5 === 8);
t('d11-4 rettangolari', um(pr([[1, 0, 0], [0, 1, 0]], [[1, 0], [0, 1], [0, 0]]), c2) && um(pr([[1, 0], [0, 1], [0, 0]], [[1, 0, 0], [0, 1, 0]]), [[1, 0, 0], [0, 1, 0], [0, 0, 0]]));
t('d11-4 prova', um(pr([[1, 3], [0, 1]], [[1, -3], [0, 1]]), c2));
t('d11-5 inversa 3 × 3', (function () { var a = [[1, 1, 0], [0, 1, 1], [1, 1, 1]], c = [[0, -1, 1], [1, 1, -1], [-1, 0, 1]]; return um(pr(a, c), I(3)) && um(pr(c, a), I(3)); })());
t('d11-5 ogni riga scritta vale: destra · a = sinistra', (function () { var a = [[1, 1, 0], [0, 1, 1], [1, 1, 1]]; return [[[[1, 1, 0], [0, 1, 1], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [-1, 0, 1]]], [[[1, 1, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [1, 1, -1], [-1, 0, 1]]]].every(function (q) { return um(pr(q[1], a), q[0]); }); })());
t('d11-5 matrici elementari', um(pr([[1, 0], [2, 1]], [[1, 3], [4, 5]]), [[1, 3], [6, 11]]) && um(pr([[1, -2], [0, 1]], [[0, 1], [1, 0]]), [[-2, 1], [1, 0]]) && um(pr([[-2, 1], [1, 0]], [[0, 1], [1, 2]]), c2) && um(pr([[1, 0], [-3, 1]], [[1, 1], [3, 3]]), [[1, 1], [0, 0]]));
t('d11-5 regola 2 × 2', [[2, 5, 1, 4], [-3, 1, 2, 7]].every(function (q) { var d = q[0] * q[3] - q[1] * q[2]; return um(pr([[q[0], q[1]], [q[2], q[3]]], [[q[3] / d, -q[1] / d], [-q[2] / d, q[0] / d]]), c2); }));
t('d11-6 cambiamento di base', (function () { var b = [[1, 2], [1, 3]], c = [[3, -2], [-1, 1]], a = [[8, -6], [9, -7]]; return um(pr(b, c), c2) && ug(av(c, [4, 5]), [2, 1]) && um(pr(a, b), [[2, -2], [2, -3]]) && um(pr(c, pr(a, b)), [[2, 0], [0, -1]]); })());
t('matrici rettangolari', (function () { var fs = require('fs'), n = 0, ok = true; ['teoria'].forEach(function (f) { (fs.readFileSync(__dirname + '/../materie/algebra/b7/' + f + '.js', 'utf8').match(/\[\[[−\d][^\]']*;[^\]']*\]\]/g) || []).forEach(function (m) { n++; var r = m.slice(2, -2).split(';').map(function (q) { return q.trim().split(/\s+/).length; }); if (r.some(function (x) { return x !== r[0]; })) { ok = false; console.log(m); } }); }); return ok && n >= 6; })());
t('ogni passo degli esempi è un testo', Object.keys(P.B.teoria).every(function (u) { return (P.B.teoria[u].pezzi || []).every(function (x) { return x[0] !== 'es' || x[3].every(function (y) { return typeof y === 'string'; }); }); }));
P.fine();
