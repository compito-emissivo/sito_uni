/* Teoria del Blocco 6 di algebra: basi, dimensioni, ranghi e matrici in due basi scritti nelle pagine, ricalcolati. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra', 'b6'), t = P.t;
function ug(a, b) { return a.length === b.length && a.every(function (x, i) { return Math.abs(x - b[i]) < 1e-9; }); }
function co(c, V) { return V[0].map(function (_, i) { return c.reduce(function (z, k, j) { return z + k * V[j][i]; }, 0); }); }
function av(a, v) { return a.map(function (r) { return r.reduce(function (z, x, i) { return z + x * v[i]; }, 0); }); }
function T(a) { return a[0].map(function (_, j) { return a.map(function (r) { return r[j]; }); }); }
/* rango, scritto qui da capo e non preso dal sito */
function rg(m) { var a = m.map(function (r) { return r.slice(); }), r = 0, j, i; for (j = 0; j < a[0].length && r < a.length; j++) { for (i = r; i < a.length && Math.abs(a[i][j]) < 1e-9; i++); if (i === a.length) continue; var x = a[i]; a[i] = a[r]; a[r] = x; for (i = r + 1; i < a.length; i++) { var q = a[i][j] / a[r][j]; a[i] = a[i].map(function (y, k) { return y - q * a[r][k]; }); } r++; } return r; }
/* settimana 9 */
t('d9 basi di R³', rg([[1, 1, 1], [1, 2, 4], [0, 1, 1]]) === 3 && rg([[1, 2, 0], [0, 1, 3], [2, 0, 1]]) === 3);
t('d9 piano x − 2y + 3z = 0', [[2, 1, 0], [-3, 0, 1]].every(function (v) { return v[0] - 2 * v[1] + 3 * v[2] === 0; }) && rg([[2, 1, 0], [-3, 0, 1]]) === 2);
t('d9 estrazione e completamento', (function () { var V = [[1, 2, 1], [2, 4, 2], [0, 1, 1], [1, 3, 2]]; return rg(V) === 2 && rg([V[0], V[1]]) === 1 && rg([V[0], V[2]]) === 2 && rg([V[0], V[2], [1, 0, 0]]) === 3; })());
t('d9 coordinate', ug(co([3, 2], [[2, 1], [-1, 1]]), [4, 5]));
t('d9 polinomi', ug(co([1, 2, 1], [[1, 0, 0], [-1, 1, 0], [1, -2, 1]]), [0, 0, 1]) && rg([[1, 1, 0], [0, 1, 1], [1, 0, 1]]) === 3);
/* settimana 10 */
t('d10-1 Grassmann in R⁴', (function () { var a = [[1, 0, 1, 0], [0, 1, 0, 1]], b = [[1, 1, 1, 1], [1, 0, 0, 0]]; return rg(a) === 2 && rg(b) === 2 && rg(a.concat(b)) === 3 && ug(co([1, 1], a), b[0]) && rg(a.concat([b[1]])) === 3; })());
t('d10-1 limiti in R⁶', (function () { var d = []; for (var s = 5; s <= 6; s++) d.push(4 + 5 - s); return ug(d, [4, 3]); })());
var M = [[1, -1, 2, 0], [2, -2, 5, 1], [-1, 1, 0, 2]];
t('d10-2 nucleo', [[1, 1, 0, 0], [2, 0, -1, 1]].every(function (v) { return ug(av(M, v), [0, 0, 0]); }) && rg(M) === 2);
t('d10-2 immagine', rg([[1, 2, -1], [2, 5, 0]]) === 2 && ug(co([-2, 1], [[1, 2, -1], [2, 5, 0]]), [0, 1, 2]) && rg(T(M).concat([[1, 0, 0]])) === 3);
t('d10-3 rango con k', [-2, 0, 0.5, 1, 3].every(function (k) { return rg([[1, 2, 1], [0, 1, k], [1, 1, 0]]) === (k === 1 ? 2 : 3); }) && ug(av([[1, 2, 1], [0, 1, 1], [1, 1, 0]], [1, -1, 1]), [0, 0, 0]));
t('d10-3 valori in 0, 1, 2', rg([[1, 0, 0], [1, 1, 1], [1, 2, 4]]) === 3);
t('d10-4 formula', (function () { var A = [[1, 1], [-1, 1], [1, 0]]; return ug(av(A, [1, 1]), [2, 0, 1]) && ug(av(A, [1, 2]), [3, 1, 1]) && ug(av(A, [2, 3]), [5, 1, 2]) && rg(A) === 2; })());
t('d10-4 su misura', (function () { var A = [[1, 0, -1], [0, 1, -1]]; return ug(av(A, [1, 1, 1]), [0, 0]) && rg(A) === 2 && ug(av(A, [0, 0, 1]), [-1, -1]); })());
/* A(e_j) = combinazione dei vettori di F con la colonna j */
function inBasi(A, E, F, m) { return E.every(function (e, j) { return ug(av(A, e), co(m.map(function (r) { return r[j]; }), F)); }); }
t('d10-5 matrici in due basi', inBasi([[2, 1], [1, -1]], [[1, 0], [1, 1]], [[1, 1], [1, 0]], [[1, 0], [1, 3]]) && inBasi([[0, 1], [1, 0]], [[1, 1], [1, -1]], [[1, 1], [1, -1]], [[1, 0], [0, -1]]));
t('matrici rettangolari', (function () { var fs = require('fs'), n = 0, ok = true; ['teoria', 'teoria_d10'].forEach(function (f) { (fs.readFileSync(__dirname + '/../materie/algebra/b6/' + f + '.js', 'utf8').match(/\[\[[−\d][^\]']*;[^\]']*\]\]/g) || []).forEach(function (m) { n++; var r = m.slice(2, -2).split(';').map(function (q) { return q.trim().split(/\s+/).length; }); if (r.some(function (x) { return x !== r[0]; })) { ok = false; console.log(m); } }); }); return ok && n >= 6; })());
t('ogni passo degli esempi è un testo', Object.keys(P.B.teoria).every(function (u) { return (P.B.teoria[u].pezzi || []).every(function (x) { return x[0] !== 'es' || x[3].every(function (y) { return typeof y === 'string'; }); }); }));
P.fine();
