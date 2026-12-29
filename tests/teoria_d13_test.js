/* Teoria della dispensa 13: i risultati scritti, ricalcolati da zero. */
'use strict';
var P = require('./teoria_comune.js').prova('chimica', 'b4'), s = P.scritto, R = 0.0821, r = Math.sqrt;
var G = 8.31, e = Math.exp, vdw = function (T, V, a, b) { return R * T / (V - b) - a / V / V; };
s('d13-1', '= 0,246', R * 300 / 100); s('d13-1', '= 0,197', 0.8 * R * 3);
var i = R * 293.15 / 15, p = vdw(293.15, 15, 1.36, 0.03183), q = vdw(213.15, 15, 1.36, 0.03183), j = R * 213.15 / 15;
s('d13-2', '= 1,6045', i); s('d13-2', '= 1,6079', R * 293.15 / (15 - 0.03183)); s('d13-2', '= 1,6019', p, 0.0001); s('d13-2', 'cioè −0,16', (p / i - 1) * 100); s('d13-2', '°C viene −0,3', (q / j - 1) * 100);
var c = vdw(300, 0.5, 3.59, 0.0427); s('d13-2', '= 49,3', R * 600); s('d13-2', '= 39,5', c); P.t('il 20% in meno', Math.abs(c / (R * 600) - 0.8) < 0.005);
/* tratto piatto della figura: stesse aree sopra e sotto a T/Tc = 0,9 */
var f = function (v) { return 7.2 / (3 * v - 1) - 3 / v / v; }, S = 0, z, d = (2.349 - 0.603) / 20000; for (z = 0; z < 20000; z++) S += d * (f(0.603 + (z + 0.5) * d) - 0.647);
P.t('regola delle aree uguali', Math.abs(S) < 0.002 && Math.abs(f(0.603) - 0.647) < 0.01 && Math.abs(f(2.349) - 0.647) < 0.002, S);
s('d13-3', 'a 20 °C è 139', 20 + 119);
var L = 40800 / G * (1 / 373.15 - 1 / 363.15); s('d13-4', '= −7,38 · 10⁻⁵', 1 / 373.15 - 1 / 363.15); s('d13-4', '= −0,362', L); s('d13-4', '= 0,70', e(L));
var t = 1 / (1 / 373.15 - G * Math.log(2) / 40800); s('d13-4', '= 2,539 · 10⁻³', 1 / t); s('d13-4', '= 394', t); s('d13-4', 'Circa 121', t - 273.15);
s('d13-4', 'circa 0,03', e(40800 / G * (1 / 373.15 - 1 / 298.15)), 0.01);
P.fine();
