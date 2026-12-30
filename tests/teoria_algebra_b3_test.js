/* Teoria del Blocco 3 di algebra: vettori, rette, piani, angoli e distanze scritti nelle pagine, ricalcolati. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra', 'b3'), t = P.t, s = P.scritto;
function pr(a, b) { return a.reduce(function (r, x, i) { return r + x * b[i]; }, 0); } function nor(a) { return Math.sqrt(pr(a, a)); }
function pi(a, b, k) { return a.map(function (x, i) { return x + (k === undefined ? 1 : k) * b[i]; }); } function me(a, b) { return pi(a, b, -1); }
function ug(a, b) { return a.length === b.length && a.every(function (x, i) { return Math.abs(x - b[i]) < 1e-9; }); } function vic(a, b, e) { return Math.abs(a - b) < (e || 1e-9); }
function X(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function gr(a, b) { return Math.acos(pr(a, b) / nor(a) / nor(b)) * 180 / Math.PI; }
var k3 = [-2, 0, 1, 5];
t('d3-1 conti', ug(me([2, -4, 6], [4, 0, -1]), [-2, -4, 7]) && ug(me([4, 0, 1], [1, 2, 0]), [3, -2, 1]) && ug(me([7, 3, -1], [1, 0, 2]), [6, 3, -3]));
t('d3-2 retta', k3.every(function (l) { var p = [1 + 2 * l, 2 - l, l]; return p[0] - 2 * p[2] === 1 && p[1] + p[2] === 2; })); t('d3-2 piano per tre punti', [[1, 0, 0], [0, 2, 0], [0, 0, 3]].every(function (p) { return pr(p, [6, 3, 2]) === 6; }));
t('d3-2 due piani', k3.every(function (l) { var p = [2 - 3 * l, 1 + l, 2 * l]; return pr(p, [1, 1, 1]) === 3 && pr(p, [1, -1, 2]) === 1; }));
t('d3-3', pr([2, -1, 1], [3, 1, -2]) === 3 && pr([1, 2, -2], [4, -1, 1]) === 0 && pr([1, 1, 3], [2, 1, -1]) === 0);
t('d3-4 sghembe', Math.abs(pr([-1, 1, -2], X([1, 1, 0], [0, 1, 1]))) > 0); t('d3-4 retta e piano', pr([2, -1, 1], [1, 1, -1]) === 0 && pr([1, 1, 1], [1, 1, -1]) === 1);
t('d3-5', vic(nor([3, -2, 1]), Math.sqrt(14)) && nor([1, 2, 2]) === 3 && pr([1, 2, 2], [2, -1, 2]) === 4 && pr([3, 1, 4], [3, 1, 4]) === 26); s('d3-5', 'circa 3,74', Math.sqrt(14)); s('d3-5', 'circa 5,10', Math.sqrt(26));
t('d3-5 massimo sulla sfera', (function () { var m = 0, i, j; for (i = 0; i <= 200; i++) for (j = 0; j < 400; j++) { var a = Math.PI * i / 200, b = Math.PI * j / 200; m = Math.max(m, pr([Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)], [1, 2, 2])); } return m <= 3 + 1e-9 && m > 2.999; })());
t('d4-1 angoli', vic(gr([1, 0, 1], [0, 1, 1]), 60) && vic(gr([-1, 0, -1], [-1, 1, 0]), 60) && vic(gr([1, 0, 1], [-1, 1, 0]), 120)); t('d4-1 prova', vic(4 + 9 + 2 * 2 * 3 * Math.cos(Math.PI / 3), 19));
t('d4-2', vic(gr([1, 1, 0], [0, 1, 1]), 60) && vic(90 - gr([1, 0, 1], [1, 1, 0]), 30));
t('d4-3 proiezione', ug(me([3, 1, 2], [2, 2, 0]), [1, -1, 2]) && pr([1, -1, 2], [1, 1, 0]) === 0); t('d4-3 punto e retta', pr(me([1, 3, 3], [3, 2, 2]), [1, 1, 1]) === 0 && vic(nor(me([1, 3, 3], [3, 2, 2])), Math.sqrt(6)));
t('d4-3 punto e piano', pr([1, 0, 1], [2, -1, 2]) === 4 && nor(me([3, -1, 3], [1, 0, 1])) === 3 && ug(X(me([3, -1, 3], [1, 0, 1]), [2, -1, 2]), [0, 0, 0]));
t('d4-4', ug(X([1, 2, 0], [0, 1, 3]), [6, -3, 1]) && [[1, 0, 0], [2, 2, 0], [1, 1, 3]].every(function (p) { return pr(p, [6, -3, 1]) === 6; }) && ug(X([1, 1, 1], [1, -1, 2]), [3, -1, -2])); s('d4-4', 'circa 3,39', Math.sqrt(46) / 2);
t('d4-4 non associativo', ug(X([1, 0, 0], X([1, 0, 0], [0, 1, 0])), [0, -1, 0])); t('d4-5', pr([3, 2, 0], [1, 1, 1]) === 5 && ug(pi([1, 0, 2], [1, 1, -1], 2), [3, 2, 0]) && pr([3, 2, 1], [1, 1, 1]) === 6 && pr([3, 2, 1], [1, -1, 1]) === 2);
t('d4-5 parabola', [[0, 1], [1, 0], [2, 3]].every(function (p) { return 2 * p[0] * p[0] - 3 * p[0] + 1 === p[1]; }));
P.fine();
