/* Blocco 2 di Algebra, laboratorio "radici": ogni esempio del menu si deve poter aprire (l'esempio su x³ − 1 dava errore) e stare sulla griglia di passo 1/2 */
'use strict';
var A = require('../materie/algebra/b2/atlante.js'), K = A._core || A, ok = 0, ko = 0;
function t(n, v) { if (v) ok++; else { ko++; console.log('KO ' + n); } }
function num(q) { return Number(q.n) / Number(q.d); }
function per(a, b) { var o = []; a.forEach(function (x, i) { b.forEach(function (y, j) { var c = o[i + j] || [0, 0]; o[i + j] = [c[0] + x[0] * y[0] - x[1] * y[1], c[1] + x[0] * y[1] + x[1] * y[0]]; }); }); return o; }
K.PRESET_RAD.forEach(function (p) {
 var z = null; try { z = p[1].map(function (x) { return K.zc(x).map(num); }); } catch (e) { z = null; }
 t(p[0] + ': si apre', !!z); if (!z) return;
 t(p[0] + ': sulla griglia', z.every(function (w) { return w.every(function (c) { return Number.isInteger(2 * c) && Math.abs(c) <= 4; }); }));
 var f = [[1, 0]]; z.forEach(function (w) { f = per(f, [[-w[0], -w[1]], [1, 0]]); if (p[2] && w[1]) f = per(f, [[-w[0], w[1]], [1, 0]]); });
 if (p[2]) t(p[0] + ': coefficienti reali', f.every(function (c) { return Math.abs(c[1]) < 1e-12; }));
 var atteso = { 'x⁴ − 1 (esempio 2.10)': [-1, 0, 0, 0, 1], 'x² + 1 (esempio 2.9)': [1, 0, 1], 'x² − 4x + 13 (radici 2 ± 3i)': [13, -4, 1], 'quasi x³ − 1: radici 1 e −1/2 ± i': [-1.25, 0.25, 0, 1] }[p[0]];
 if (atteso) t(p[0] + ': il polinomio è quello del nome', f.length === atteso.length && f.every(function (c, i) { return Math.abs(c[0] - atteso[i]) < 1e-12; }));
});
console.log('esempi_radici_algebra: ' + ok + ' ok, ' + ko + ' falliti'); process.exit(ko ? 1 : 0);
