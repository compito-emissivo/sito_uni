/* Teoria della dispensa 10: i risultati scritti, ricalcolati da zero. */
'use strict';
var P = require('./teoria_comune.js').prova('chimica', 'b4'), s = P.scritto, R = 0.0821, r = Math.sqrt;
s('d10-2', '5,0 · 40,8 = 204', 90 / 18 * 40.8);
var U = P.B.teoria, h = Object.keys(U).filter(function (k) { return /^d10-/.test(k); }), tutto = h.map(function (k) { return g(k); }).join(' ');
function g(k) { return globalThis.TEORIA.parole(U[k].pezzi); }
var u = h.filter(function (k) { return g(k).indexOf('136 atm') >= 0; })[0];
s(u, '= −1,38 · 10⁷', 6010 / (273 * -1.6e-6)); s(u, '= 136', 6010 / (273 * 1.6e-6) / 101325);
P.t('quattro unità', h.length === 4, h.join(' '));
P.fine();
