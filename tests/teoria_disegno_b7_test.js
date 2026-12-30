/* Teoria del Blocco 7 di Disegno: scorci, archi, passi, pendenze e scarti rifatti. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b7'), t = P.t, R = Math.PI / 180;
P.scritto('d6-1', '26 + 2 = 28', 28);
P.scritto('d6-2', '75 · cos 40° = 57,5', 75 * Math.cos(40 * R)); P.scritto('d6-2', '75/cos 40° = 97,9', 75 / Math.cos(40 * R));
P.scritto('d6-3', '45 · 50 · π/180 = 39,3', 45 * 50 * R); P.scritto('d6-3', '2 · 45 · sen 25° = 38', 90 * Math.sin(25 * R)); P.scritto('d6-3', '2 · tan 30° = 1,15', 2 * Math.tan(30 * R));
(function () { var x = [], i; for (i = 0; i < 8; i++) x.push(12.5 + 15 * i); t('d6-4: otto fori centrati su 130', x[7] - x[0] === 105 && 130 - x[7] === 12.5); })();
P.scritto('d6-4', '7 · 15 = 105', 105); P.scritto('d6-4', '360/9 = 40', 40); P.scritto('d6-4', '10 · 28 = 280', 280);
P.scritto('d6-5', '2 · arctan(1/16) = 7,15', 2 * Math.atan(1 / 16) / R); P.scritto('d6-5', '48 − 8 = 40', 48 - 64 / 8); P.scritto('d6-5', 'arctan(0,05) = 2,86', Math.atan(0.05) / R);
(function () {
 /* tutti gli estremi: ogni quota vale -1 o +1 scarto */
 var e = 0.15, S = 0, T1 = 0, M = 0, a, b, c;
 [-e, e].forEach(function (a) { [-e, e].forEach(function (b) { [-e, e].forEach(function (c) { S = Math.max(S, Math.abs(a + b + c)); T1 = Math.max(T1, Math.abs(c)); M = Math.max(M, Math.abs(b - a)); }); }); });
 P.scritto('d6-6', '3 · 0,15 = 0,45', S); P.scritto('d6-6', '1 · 0,15 = 0,15', T1); P.scritto('d6-6', '2 · 0,15 = 0,3', M);
})();
P.fine();
