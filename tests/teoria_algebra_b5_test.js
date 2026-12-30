/* Teoria del Blocco 5 di algebra: spazi, sottospazi, nuclei e combinazioni scritti nelle pagine, ricalcolati. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra', 'b5'), t = P.t, k3 = [-2, 0, 1, 5];
function ug(a, b) { return a.length === b.length && a.every(function (x, i) { return Math.abs(x - b[i]) < 1e-9; }); }
function co(c, V) { return V[0].map(function (_, i) { return c.reduce(function (z, k, j) { return z + k * V[j][i]; }, 0); }); }
function av(a, v) { return a.map(function (r) { return r.reduce(function (z, x, i) { return z + x * v[i]; }, 0); }); }
function T(a) { return a[0].map(function (_, j) { return a.map(function (r) { return r[j]; }); }); }
/* rango, scritto qui da capo e non preso dal sito */
function rg(m) { var a = m.map(function (r) { return r.slice(); }), r = 0, j, i; for (j = 0; j < a[0].length && r < a.length; j++) { for (i = r; i < a.length && Math.abs(a[i][j]) < 1e-9; i++); if (i === a.length) continue; var x = a[i]; a[i] = a[r]; a[r] = x; for (i = r + 1; i < a.length; i++) { var q = a[i][j] / a[r][j]; a[i] = a[i].map(function (y, k) { return y - q * a[r][k]; }); } r++; } return r; }

t('d7-1 prodotto difettoso', (function () { var pr = function (l, v) { return [v[0], l * v[1]]; }, so = function (a, b) { return [a[0] + b[0], a[1] + b[1]]; }, v = [1, 0], w = [3, -2];
 return ug(pr(1, w), w) && ug(pr(2, pr(5, w)), pr(10, w)) && ug(pr(4, so(v, w)), so(pr(4, v), pr(4, w))) && ug(pr(2, v), [1, 0]) && ug(so(pr(1, v), pr(1, v)), [2, 0]); })());
t('d7-2 stesso conto', ug(co([2, -1], [[1, 2, -1], [3, 0, -1]]), [-1, 4, -1]));
t('d7-2 retta non per l’origine', !k3.concat([2, 3]).some(function (l) { return ug([1 + l, l, l], [3, 1, 1]); }));
t('d7-3 semplificazioni', [[2, 7], [-1, 3]].every(function (q) { var v = q[0], w = q[1], u = 2 * v - w; return 3 * (v - 2 * w) - 2 * (v - 3 * w) === v && 2 * u + w === 4 * v - w; }));
t('d7-4 A(p)', (function () { var A = function (c) { return [c[0] + c[1] + c[2], c[1]]; }, p = function (c, x) { return c[0] + c[1] * x + c[2] * x * x; }, c = [2, -1, 3], h = 1e-6; return ug(A(c), [4, -1]) && Math.abs(p(c, 1) - 4) < 1e-12 && Math.abs((p(c, h) - p(c, -h)) / (2 * h) + 1) < 1e-6; })());
t('d7-4 dosi', ug(co([3, -1], [[1, 2], [0, -1]]), [3, 7]));
t('d7-5 parabola', 2 !== 0 * 0 && ug([1 - 1, 1 + 1], [0, 2]));
var a = [[1, 2, -1], [1, 3, 1]];
t('d8-1 nucleo', ug(av(a, [5, -2, 1]), [0, 0]) && rg(a) === 2 && 5 - 6 + 1 === 0);
t('d8-1 prova', av([[1, -3]], [3, 1])[0] === 0);
t('d8-2 piano e scomposizione', ug(co([2, 3], [[1, 1, 0], [0, 1, 1]]), [2, 5, 3]) && k3.every(function (x) { return k3.every(function (y) { var v = co([x, y], [[1, 1, 0], [0, 1, 1]]); return v[0] - v[1] + v[2] === 0; }); }) && rg([[1, 1, 0], [0, 1, 1]]) === 2);
t('d8-2 non diretta', ug(co([1, 1], [[1, 1, 0], [0, 0, 1]]), [1, 1, 1]) && ug(co([1, 1], [[1, 0, 0], [0, 1, 1]]), [1, 1, 1]));
t('d8-3 prima intersezione', ug(av([[1, 1, -1], [1, -2, 0]], [2, 1, 3]), [0, 0]) && rg([[1, 1, -1], [1, -2, 0]]) === 2 && ug(co([2, 1], [[1, 0, 1], [0, 1, 1]]), [2, 1, 3]));
t('d8-3 seconda intersezione', ug(co([1, 1], [[1, 0, 1], [0, 1, 1]]), [1, 1, 2]) && ug(co([1, 2], [[1, 1, 0], [0, 0, 1]]), [1, 1, 2]) && rg([[1, 0, 1], [0, 1, 1], [1, 1, 0], [0, 0, 1]]) === 3);
var X = [[1, 2, 0], [0, 1, -1]];
t('d8-4 dentro e fuori', ug(co([2, 3], X), [2, 7, -3]) && rg(X.concat([[2, 7, -3]])) === 2 && rg(X.concat([[1, 1, 0]])) === 3 && X.every(function (v) { return 2 * v[0] - v[1] - v[2] === 0; }));
var G = [[1, 1, 0], [0, 1, 1], [1, 0, 1]];
t('d8-5 genera R³', rg(G) === 3 && ug(co([1, -1, 1], G), [2, 0, 0]));
t('d8-5 superfluo', ug(co([3, 2, -1], [[1, 2], [2, 4], [0, 1]]), [7, 13]) && ug(co([7, -1], [[1, 2], [0, 1]]), [7, 13]) && rg([[1, 2], [2, 4]]) === 1);
var D = [[1, 2, -1], [2, 1, 1], [1, -4, 5]];
t('d8-6 relazione', ug(co([3, -2, 1], D), [0, 0, 0]) && ug(co([-3, 2], D), D[2]) && rg(T(D)) === 2 && rg([D[0], D[1]]) === 2 && rg([D[0], D[2]]) === 2 && rg([D[1], D[2]]) === 2);
t('d8-6 polinomi', rg([[1, 1, 0], [1, -1, 0], [0, 0, 1]]) === 3);
/* ogni matrice scritta nelle pagine ha righe della stessa lunghezza */
t('matrici rettangolari', (function () { var fs = require('fs'), n = 0, ok = true; ['teoria', 'teoria_d8'].forEach(function (f) { (fs.readFileSync(__dirname + '/../materie/algebra/b5/' + f + '.js', 'utf8').match(/\[\[[−\d][^\]']*;[^\]']*\]\]/g) || []).forEach(function (m) { n++; var r = m.slice(2, -2).split(';').map(function (q) { return q.trim().split(/\s+/).length; }); if (r.some(function (x) { return x !== r[0]; })) { ok = false; console.log(m); } }); }); return ok && n >= 9; })());
t('ogni passo degli esempi è un testo', Object.keys(P.B.teoria).every(function (u) { return (P.B.teoria[u].pezzi || []).every(function (x) { return x[0] !== 'es' || x[3].every(function (y) { return typeof y === 'string'; }); }); }));
P.fine();
