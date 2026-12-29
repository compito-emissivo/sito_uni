/* Teoria della dispensa 11: i risultati scritti, ricalcolati da zero. */
'use strict';
var P = require('./teoria_comune.js').prova('chimica', 'b4'), s = P.scritto, R = 0.0821, r = Math.sqrt;
var D = globalThis.TEORIA, U = P.B.teoria, K = Object.keys(U).filter(function (k) { return /^d11-/.test(k); });
function v(testo, x, t) { var u = K.filter(function (k) { return D.parole(U[k].pezzi).indexOf(testo) >= 0; })[0]; if (u) s(u, testo, x, t); else P.t('«' + testo + '» è scritto', false); }
v('= 0,0152', 0.75 * 0.5 / (0.082 * 300.15)); v('= 0,49', 0.75 * 0.5 / (0.082 * 300.15) * 32); v('= 2,44', 10 / 100.1 * 0.082 * 298.15);
v('= 2,7', 2 * 400.15 / 300.15); v('= 22,4', R * 273.15); v('= 24,5', R * 298.15); v('= 28,0', 1.25 * R * 273.15);
v('= 1,80', 44 / (R * 298.15)); v('= 1,18', 29 / (R * 298.15)); v('= 0,612', 0.25 * R * 298.15 / 10); v('0,20 · 0,612 = 0,122', 0.05 * R * 298.15 / 10); v('0,80 · 0,612 = 0,490', 0.2 * R * 298.15 / 10);
P.t('unità della dispensa', K.length >= 4, K.join(' '));
P.fine();
