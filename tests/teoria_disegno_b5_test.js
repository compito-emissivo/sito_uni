/* Teoria del Blocco 5 di Disegno: formati, scale, ingombri e proiezioni rifatti. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b5'), t = P.t, q = Math.sqrt, R = Math.PI / 180;
function z(a, b, e) { return Math.abs(a - b) < (e || 1e-9); }
(function () {
 var a = 1000 / Math.pow(2, 0.25), F = [[841, 1189], [594, 841], [420, 594], [297, 420], [210, 297]], Z = [[821, 1159], [574, 811], [400, 564], [277, 390], [180, 277]];
 t('d5-2: A0 da 1 m² e rapporto √2', z(a, 841, 0.6) && z(a * q(2), 1189, 0.6));
 t('d5-2: ogni formato è metà del precedente', F.every(function (f, i) { return !i || f[1] === F[i - 1][0] && Math.abs(f[0] - F[i - 1][1] / 2) < 1; }));
 t('d5-2: zona di disegno con margini 20 e 10', Z.every(function (v, i) { return i < 4 ? v[1] === F[i][1] - 30 && v[0] === F[i][0] - 20 : v[0] === F[i][0] - 30 && v[1] === F[i][1] - 20; }));
})();
P.scritto('d5-2', '180 + 20 + 110 = 310', 310); P.scritto('d5-2', '70 + 20 + 110 = 200', 200);
P.scritto('d5-4', '210 − 20 − 10 = 180', 180);
P.scritto('d5-6', '60 · cos 35° = 49,1', 60 * Math.cos(35 * R)); P.scritto('d5-6', '20 · cos 35° = 16,4', 20 * Math.cos(35 * R));
P.scritto('d5-7', '40 · cos 72° = 12,4', 40 * Math.cos(72 * R)); P.scritto('d5-7', '40 · sen 72° = 38', 40 * Math.sin(72 * R)); P.scritto('d5-7', '40 · cos 144° = −32,4', 40 * Math.cos(144 * R));
P.scritto('d5-7', '√(20² − 16²) = 12', q(400 - 256)); P.scritto('d5-7', '40/√2 = 28,3', 40 / q(2));
P.scritto('d5-8', '800 − 90 − 120 = 590', 590); P.scritto('d5-8', '100 · 2 = 200', 200);
P.fine();
