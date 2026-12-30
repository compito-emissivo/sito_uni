/* Teoria del Blocco 9 di Disegno: misure di M24, gas, attrito sui fianchi e fori ciechi rifatti e confrontati con il modulo filetti. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b9'), t = P.t, R = Math.PI / 180, r3 = Math.sqrt(3);
var p = 3, H = p * r3 / 2, d2 = 24 - 0.75 * H, D1 = 24 - 1.25 * H, d3 = 24 - 17 / 12 * H;
P.scritto('d7-1', 'π · 22,05 = 69,3', Math.PI * d2); P.scritto('d7-1', 'arctan(3/69,3) = 2,48', Math.atan(3 / (Math.PI * d2)) / R); P.scritto('d7-1', '1885/3 = 628', 2 * Math.PI * 100, 0.5);
P.scritto('d7-2', '30 − 2 · 7,36 = 15,28', 30 - 2 * 17 / 24 * 12 * r3 / 2, 0.01); P.scritto('d7-2', '30 − 2 · 0,613 · 3 = 26,32', 30 - 2 * 17 / 24 * H);
P.scritto('d7-3', '24 − 0,64952 · 3 = 22,051', d2); P.scritto('d7-3', '24 − 1,08253 · 3 = 20,752', D1); P.scritto('d7-3', '24 − 1,22687 · 3 = 20,319', d3);
P.scritto('d7-3', 'π/4 · 21,185² = 352,5', Math.PI / 4 * Math.pow((d2 + d3) / 2, 2)); t('d7-3: 78% del cerchio nominale', Math.round(100 * Math.pow((d2 + d3) / 48, 2)) === 78);
P.scritto('d7-4', '33,249 − 2 · 1,479 = 30,291', 33.249 - 2 * 0.640327 * 25.4 / 11, 0.002); P.scritto('d7-4', 'arctan(1/32) = 1,79', Math.atan(1 / 32) / R);
P.scritto('d7-5', '1/cos 30° = 1,155', 1 / Math.cos(30 * R)); P.scritto('d7-5', '1/cos 15° = 1,035', 1 / Math.cos(15 * R)); P.scritto('d7-5', '1/(tan 3° + tan 30°) = 1,588', 1 / (Math.tan(3 * R) + Math.tan(30 * R))); P.scritto('d7-5', '1/cos 3° = 1,001', 1 / Math.cos(3 * R));
P.scritto('d7-6', '(24 − 20,319)/2 = 1,84', (24 - d3) / 2); P.scritto('d7-7', '(20,319 − 19,6)/2 = 0,36', (d3 - 19.6) / 2); t('d7-7: gola sotto il nocciolo', 24 - 4.4 < d3);
P.scritto('d7-8', '10,5/tan 60° = 6,06', 10.5 / r3); P.scritto('d7-8', '52 + 6,06 = 58,06', 30 + 9 + 13 + 10.5 / r3);
P.fine();
