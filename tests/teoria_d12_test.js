/* Teoria della dispensa 12: i risultati scritti, ricalcolati da zero; la coda di Maxwell è integrata. */
'use strict';
var P = require('./teoria_comune.js').prova('chimica', 'b4'), s = P.scritto, R = 0.0821, r = Math.sqrt;
var G = 8.31, k = 1.38e-23, v = r(3 * G * 300.15 / 0.028);
s('d12-1', '= 1,01 · 10⁵', 0.028 * v * v / (3 * 0.0246)); P.t('24,6 L a 27 °C e 1 atm', Math.abs(R * 300.15 - 24.6) < 0.05);
s('d12-2', '= 3716', 1.5 * G * 298.15, 1); s('d12-2', '= 6,17 · 10⁻²¹', 1.5 * k * 298.15); s('d12-2', '+7', (313.15 / 293.15 - 1) * 100);
s('d12-3', '= 517', v); s('d12-3', 'circa 1860', v * 3.6, 6); s('d12-3', '= 0,683', r(17.031 / 36.461));
var x = 22.5 / (1 + r(17.031 / 36.461)); s('d12-3', '= 13,4', x); P.t('HCl fa 9,1 cm', Math.abs(22.5 - x - 9.1) < 0.05);
s('d12-3', 'circa 32', r(1000), 0.5); s('d12-3', 'troppo piccola: 16', r(3 * G * 300.15 / 28));
function coda(T, da) { var a = 0.028 / (2 * G * T), f = function (z) { return 4 / r(Math.PI) * Math.pow(a, 1.5) * z * z * Math.exp(-a * z * z); }, S = 0, z, d = 0.5; for (z = da; z < 6000; z += d) S += d * f(z + d / 2); return S; }
P.t('area totale 1', Math.abs(coda(300, 0) - 1) < 1e-6);
var a = coda(273.15, 1000), b = coda(473.15, 1000); s('d12-4', 'A 0 °C: 0,63', a * 100); s('d12-4', 'A 200 °C: 6,8', b * 100); s('d12-4', '6,8/0,63 = 11', b / a); s('d12-4', 'cresciuti di 1,7', 473.15 / 273.15);
s('d12-4', 'a 27 °C: 422', r(2 * G * 300.15 / 0.028)); s('d12-4', '422, 476', r(8 * G * 300.15 / Math.PI / 0.028)); s('d12-4', '476 e 517', v);
P.fine();
