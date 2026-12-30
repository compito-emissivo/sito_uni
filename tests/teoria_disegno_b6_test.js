/* Teoria del Blocco 6 di Disegno: aree tagliate, zone piene, rotazioni, corde e tratteggio rifatti. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b6'), t = P.t, q = Math.sqrt, R = Math.PI / 180;
function integra(f, a, b, n) { var s = 0, h = (b - a) / n, i; for (i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; }
P.scritto('d5-9', '90 · 45 − 30 · 28 = 3210', integra(function (x) { return Math.abs(x) < 15 ? 17 : 45; }, -45, 45, 90));
P.scritto('d5-9', '2 · √(15² − 10²) = 22,4', 2 * q(125));
P.scritto('d5-10', '15 · 20 + 23 · 30 = 990', integra(function (z) { return z < 20 ? 15 : 23; }, 0, 50, 50));
P.scritto('d5-11', '80 − 30 − 20/2 − 12/2 = 34', 34); P.scritto('d5-11', '20 + 20 + 34 + 12 + 24 = 110', 110);
P.scritto('d5-11', '58 · cos 60° = 29', 58 * Math.cos(60 * R)); P.scritto('d5-11', '80 · cos 40° = 61,3', 80 * Math.cos(40 * R));
P.scritto('d5-12', '12 · 40 + 35 · 16 = 1040', integra(function (z) { return z < 40 ? 12 : 35; }, 0, 56, 56));
P.scritto('d5-13', '61 · 42 − 52 · 16 = 1730', 61 * 42 - 52 * 16);
P.scritto('d5-14', '√(19² − 5²) = 18,3', q(336)); P.scritto('d5-14', '2 · √(19² − 14²) = 25,7', 2 * q(165));
(function () {
 var V = integra(function (r) { return 2 * Math.PI * r * 68 * (72 - r) / 48; }, 24, 72, 20000);
 t('d5-15: volume di rotazione rifatto per gusci', Math.abs(V - 410166) < 1, V);
 P.scritto('d5-15', '410166/26112 = 15,7', V / (2 * integra(function (r) { return 8 * 68 * (72 - r) / 48; }, 24, 72, 1000)));
})();
P.scritto('d5-16', '36 · √2 = 50,9', 36 * q(2)); P.scritto('d5-16', '50,9/3 = 17', 36 * q(2) / 3); P.scritto('d5-16', '50,9/1,5 = 33,9', 36 * q(2) / 1.5); P.scritto('d5-16', '3 · √2 = 4,2', 3 * q(2)); P.scritto('d5-16', '3/√2 = 2,1', 3 / q(2));
P.fine();
