/* Teoria della dispensa 18: i risultati scritti, ricalcolati da zero. */
'use strict';
var P = require('./teoria_comune.js').prova('chimica', 'b6'), s = P.scritto, r = Math.sqrt, lg = Math.log10, K = 1.75e-5, W = 1e-14;
P.t('una molecola su 550 milioni', Math.abs(997 / 18.015 / 1e-7 / 5.5e8 - 1) < 0.02);
s('d18-1', '= 6,3 · 10⁻⁴', Math.pow(10, -3.2)); s('d18-1', '= 1,6 · 10⁻¹¹', Math.pow(10, -10.8));
s('d18-1', '≈ 1,2 · 10⁶', 6.8e-4 * K / W);
function f(c) { return (c + r(c * c + 4 * W)) / 2; }
s('d18-2', 'pH = −log 0,020 = 1,70', -lg(0.02)); s('d18-2', '= 1,05 · 10⁻⁷', f(1e-8)); s('d18-2', '= 6,98', -lg(f(1e-8)));
s('d18-2', 'verrebbe 1,62 · 10⁻⁷', f(1e-7)); s('d18-2', 'e pH 6,79', -lg(f(1e-7))); s('d18-2', '= 1,60', -lg(0.025));
var a = r(K * 1e-3), b = (-K + r(K * K + 4 * K * 1e-3)) / 2, c = r(K * 0.1), x = (-1e-3 + r(8e-6)) / 2;
s('d18-3', '= 1,32 · 10⁻⁴', a); s('d18-3', '= 1,24 · 10⁻⁴', b); s('d18-3', 'pH = 3,91', -lg(b)); s('d18-3', '= 0,124', b / 1e-3);
s('d18-3', '= 1,32 · 10⁻³', c); s('d18-3', 'pH = 2,88', -lg(c)); s('d18-3', 'α = 0,0132', c / 0.1); s('d18-3', '= 11,12', 14 + lg(c));
s('d18-3', '= 9,14 · 10⁻⁴', x); s('d18-3', 'pH = 2,72', -lg(1e-3 + x)); s('d18-3', '0,0132 a 0,0091', x / 0.1);
P.t('criteri del 50', 50 * a > 1e-3 && 50 * c < 0.1);
var i = r(W / K * 0.1);
s('d18-4', '= 5,71 · 10⁻¹⁰', W / K); s('d18-4', '= 7,56 · 10⁻⁶', i); s('d18-4', 'pOH = 5,12', -lg(i)); s('d18-4', '= 8,88', 14 + lg(i)); s('d18-4', 'F⁻ (1,5 · 10⁻¹¹', W / 6.8e-4);
P.fine();
