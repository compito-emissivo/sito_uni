/* Teoria del Blocco 2 di Disegno: i conti delle pagine rifatti dalla geometria. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b2'), t = P.t, D = globalThis.PAGDIS, H = Math.hypot, G = Math.PI / 180;
function z(a, b, e) { return Math.abs(a - b) < (e || 1e-9); }
P.scritto('d1b-1', '√(15² + 36²) = 39', H(15, 36));
P.scritto('d1b-1', '√(15² + 15² + 36²) = 41,8', H(15, 15, 36));
(function () { var a = 25 * G, V = [[0, 0], [20, 0], [20, 40], [0, 40]].map(function (p) { return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; }), d = function (i) { var v = V.map(function (p) { return p[i]; }); return Math.max.apply(0, v) - Math.min.apply(0, v); };
 P.scritto('d1b-2', '8,5 + 36,2 = 44,7', d(1)); P.scritto('d1b-2', '18,1 + 16,9 = 35', d(0)); })();
(function () { var S = [[45, 13, 15], [45, 43, 15], [20, 38, 30], [20, 18, 30]];
 t('d2-1: i punti stanno sugli spigoli', S.every(function (p) { return z(Math.abs(p[0] - 30), 20 * (1 - p[2] / 60)) && z(Math.abs(p[1] - 28), 20 * (1 - p[2] / 60)); }));
 P.scritto('d2-1', '√(25² + 15²) = 29,2', H(25, 15)); P.scritto('d2-1', '(30 + 20)/2 · 29,2 = 730', 25 * 29.2);
 t('d2-1: area in pianta = area vera per il coseno', z(625, 25 * H(25, 15) * 25 / H(25, 15))); })();
P.scritto('d2-2', '2 · √(20² − 12²) = 32', 2 * Math.sqrt(400 - 144));
P.scritto('d2-2', '40/0,819 = 48,8', 40 / Math.cos(35 * G));
P.scritto('d2-2', '40 · 0,7 = 28', 40 * Math.tan(35 * G));
P.scritto('d2-3', 'γ = 21,8°', Math.atan(0.4) / G);
P.scritto('d2-4', '√(16² − 8²) = 13,9', Math.sqrt(192));
t('d2-4: i due metodi danno lo stesso punto', z(Math.sqrt(24 * 24 - 144) * 40 / 60, Math.sqrt(192)));
t('d2-4: il punto sta sulla traccia della figura e gli estremi sul contorno', z(26.4 - 0.8 * 8, 20) && [13.44 / 0.68, -13.44 / 1.32].every(function (u) { return z(Math.abs(u), 24 * (1 - (26.4 - 0.8 * u) / 60)); }));
P.scritto('d2-5', '√(25² − 7²) = 24', Math.sqrt(576));
P.scritto('d2-5', '24 · 0,866 = 20,8', 24 * Math.cos(30 * G));
P.scritto('d2-6', '52/0,707 = 73,6', 52 / 0.707);
P.scritto('d2-6', '√(26² − 10²) = 24', Math.sqrt(576));
t('d2-6: T sta sull’ellisse', z(Math.pow(10 / Math.SQRT1_2 / (26 / Math.SQRT1_2), 2) + Math.pow(24 / 26, 2), 1));
(function () { var V = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].map(function (p) { var c = Math.cos(0.4), s = Math.sin(0.4), a = [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c]; return [a[0] * c - a[1] * s, a[0] * s + a[1] * c, a[2]]; }), F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], r = D.solido(function (p, i) { return D.pr(p, i); }, 2, V, F, '#fff');
 t('cubo obliquo: 12 spigoli, 3 nascosti', r.split('<line').length - 1 === 12 && r.split('dasharray').length - 1 === 3); })();
P.fine();
