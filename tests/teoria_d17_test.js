/* Teoria della dispensa 17: i risultati scritti, ricalcolati da zero. */
'use strict';
var P = require('./teoria_comune.js').prova('chimica', 'b6'), s = P.scritto, R = 8.314, T = 298.15, ln = Math.log, e = Math.exp, r = Math.sqrt;
s('d17-1', 'viene circa 63', 100 * r(3) / (1 + r(3)));
s('d17-1', 'K_c = 2,7', 0.0144 / (0.2 * 0.027));
s('d17-2', '= 72', 1.44 / 0.02);
s('d17-2', '= 0,667', 2 / 3);
var x = (-0.2 + r(0.04 + 6.4)) / 8;
s('d17-2', '= 0,292', x); s('d17-2', '= 0,584', 2 * x); s('d17-2', 'salita a 2,29', 2 + x);
P.t('compressione, slide 25', 8 * 8 / 8 === 8 && 16 * 16 / 16 === 16 && 12 * 12 / 18 === 8);
s('d17-4', 'ln K = ((32800)/(8,314 · 298,15)) = 13,23'.replace(/^.*= /, '= '), 32800 / (R * T));
s('d17-4', 'K = 5,6 · 10⁵', e(32800 / (R * T)));
s('d17-4', 'bastano 5,7', R * T * ln(10) / 1000);
var a = 92200 / R * (1 / 723.15 - 1 / T);
s('d17-4', '= −21,9', a); s('d17-4', '= 3,1 · 10⁻¹⁰', e(-21.9)); s('d17-4', '= 1,7 · 10⁻⁴', 5.6e5 * 3.1e-10);
s('d17-4', 'Circa 2 · 10⁻⁴', e(a + 32800 / (R * T)));
s('d17-4', '= −11415', -R * T * ln(100), 1);
s('d17-4', 'e K = 1,01', e(0.01323));
P.fine();
