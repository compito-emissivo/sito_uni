/* Teoria della dispensa 19: i risultati scritti, ricalcolati da zero. */
'use strict';
var P = require('./teoria_comune.js').prova('chimica', 'b6'), s = P.scritto, r = Math.sqrt, c3 = Math.cbrt, A = 1.8e-10, F = 4e-11;
s('d19-1', 's = 1,34 · 10⁻⁵', r(A)); s('d19-1', '= 6,5 · 10⁻⁵', c3(1.1e-12 / 4)); s('d19-1', '= 1,9 · 10⁻³', r(A) * 143.3);
s('d19-1', '= 2,2 · 10⁻⁴', c3(F / 4)); s('d19-1', 'doppio: 4,3 · 10⁻⁴', 2 * c3(F / 4));
P.t('rapporti fra i due sali', Math.round(c3(1.1e-12 / 4) / r(A)) === 5 && Math.abs(A / 1.1e-12 - 160) < 5);
s('d19-2', '= 1,20 · 10⁻⁵', A / 1.5e-5); s('d19-2', '= 7,0 · 10⁻⁵', 1.2e-6 * 58.44);
s('d19-3', '= 1,8 · 10⁻⁸', A / 0.01); s('d19-3', '= 4,0 · 10⁻⁷', F / 1e-4); s('d19-3', 'dà 1,77 · 10⁻⁶', (-1e-4 + r(1e-8 + 4 * A)) / 2);
P.t('quante volte meno', Math.abs(r(A) / (A / 0.01) - 745) < 1 && r(A) / 1.77e-6 > 7 && Math.abs(c3(F / 4) / 4e-7 - 539) < 1);
var a = 1.52e-8 / 1e-4, b = r(4.8e-20 / 1e-4), q = 4.8e-20 / a / a, e = 0.003 / 0.07;
s('d19-4', '= 1,52 · 10⁻⁴', a); s('d19-4', '= 2,19 · 10⁻⁸', b); s('d19-4', '= 2,08 · 10⁻¹²', q); s('d19-4', 'parte su 48', 1e-4 / q / 1e6);
s('d19-4', '= 4,29 · 10⁻²', e); s('d19-4', '= 1,89 · 10⁻⁷', 8.1e-9 / e); s('d19-4', '= 0,39 g', 0.002 * 197.3);
P.t('caduto più del 99,999%', 1 - 8.1e-9 / e * 0.07 / 0.002 > 0.99999);
P.fine();
