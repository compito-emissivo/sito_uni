/* Teoria del Blocco 1 di Disegno: conti delle pagine e geometria delle figure (il motore core/pagine.js) contro DisMonge, che è scritto a parte. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b1'), t = P.t, D = globalThis.PAGDIS, H = Math.hypot;
function z(a, b) { return Math.abs(a - b) < 1e-9; }
P.scritto('d1-2', '√(45² + 25²) = 51,5', H(45, 25));
P.scritto('d1-3', '√(60² + 60²) = 84,9', H(60, 60));
P.scritto('d1-3', '√(65² + 60²) = 88,5', H(60, 25, 60));
t('d1-3: la vera lunghezza supera le tre proiezioni', H(60, 25, 60) > Math.max(H(60, 25), H(60, 60), H(25, 60)) && H(60, 25) === 65);
t('d1-4: P sta sul piano', z(10 / 50 + 30 / 60 + 9 / 30, 1) && z(25 / 50 + 30 / 60, 1));
P.scritto('d1-5', '20 · 0,766 = 15,3', 20 * Math.cos(40 * Math.PI / 180));
P.scritto('d1-5', '20 · 0,643 = 12,9', 20 * Math.sin(40 * Math.PI / 180));
P.scritto('d1-5', '14,1 · 0,766 = 10,8', 20 * Math.SQRT1_2 * Math.cos(40 * Math.PI / 180));
(function () { var s = [15, 45, 30], y = [10, 20, 45], x = s.map(function (a) { return 60 - a * 3 / 5; }), q = s.map(function (a) { return a * 4 / 5; }), d3 = function (i, j) { return H(x[i] - x[j], y[i] - y[j], q[i] - q[j]); }, d2 = function (i, j) { return H(s[i] - s[j], y[i] - y[j]); }, ar = function (a) { return Math.abs((a[1] - a[0]) * (y[2] - y[0]) - (a[2] - a[0]) * (y[1] - y[0])) / 2; };
 t('d1-6: i lati ribaltati sono quelli nello spazio', x.map(Math.round).join() === '51,33,42' && [[0, 1], [1, 2], [2, 0]].every(function (e) { return z(d3(e[0], e[1]), d2(e[0], e[1])); }));
 t('d1-6: aree', z(ar(s), 450) && z(ar(x), 270));
 P.scritto('d1-6', '√(15² + 25²) = 29,2', d3(1, 2)); P.scritto('d1-6', '√(15² + 35²) = 38,1', d3(2, 0)); P.scritto('d1-6', '√(30² + 10²) = 31,6', d3(0, 1));
})();
var M = globalThis.DisMonge;
t('proiezioni sul foglio uguali a quelle del laboratorio', M && [[45, 25, 30], [5, 40, 70]].every(function (p) { return [1, 2, 3].every(function (i) { return D.pr(p, i).join() === M.pr(p, i).join(); }); }));
P.fine();
