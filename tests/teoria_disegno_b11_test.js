/* Teoria del Blocco 11 di Disegno: catene di quote provate su tutti gli estremi, margini e linguetta. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b11'), t = P.t;
/* tutte le combinazioni degli estremi: Q = [[nominale, tolleranza, segno], ...] */
function estremi(Q) { var v = [0]; Q.forEach(function (q) { var w = []; v.forEach(function (a) { [-1, 1].forEach(function (k) { w.push(a + q[2] * (q[0] + k * q[1])); }); }); v = w; }); return [Math.min.apply(0, v), Math.max.apply(0, v)]; }
var a = estremi([[60, 0.1, 1], [52, 0.1, -1], [3.5, 0.05, -1], [3.5, 0.05, -1]]), b = estremi([[60, 0.2, 1], [52.6, 0.2, -1], [3.5, 0.1, -1], [3.5, 0.1, -1]]), c = estremi([[36, 0.2, 1], [35, 0.2, -1]]);
P.scritto('d11-7', '1 − 0,3 = 0,7', a[0]); P.scritto('d11-7', '1 + 0,3 = 1,3', a[1]); P.scritto('d11-7', '0,4 − 0,6 = −0,2', b[0]); P.scritto('d11-7', '0,4 + 0,6 = 1', b[1]); P.scritto('d11-7', '59,9 − 52,1 − 2 · 3,55 = 0,7', a[0]);
P.scritto('d11-4', '35,8 − 35,2 = 0,6', c[0]); P.scritto('d11-4', '36,2 − 34,8 = 1,4', c[1]); P.scritto('d11-4', '7,3 − 7 = 0,3', 24 + 3.3 - (24 - 4 + 7));
P.scritto('d11-5', '5000/60 = 83,3', 60000 / 12 / ((28 - 8) * 3)); P.scritto('d11-6', '24 + 3,3 = 27,3', 27.3);
t('d11-2: diametri crescenti verso lo spallamento', 16 < 24 && 24 < 36);
P.fine();
