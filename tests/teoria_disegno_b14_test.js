/* Teoria del Blocco 14 di Disegno: tabella e lunghezze confrontate con caletta.js, conti rifatti. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b14'), t = P.t, Z = globalThis.DisCaletta;
[[30, 8, 7, 4, 3.3], [38, 10, 8, 5, 3.3], [44, 12, 8, 5, 3.3], [50, 14, 9, 5.5, 3.8], [58, 16, 10, 6, 4.3]].forEach(function (r) { var q = Z.linguetta(r[0]); t('riga fino a ' + r[0], q.b === r[1] && q.h === r[2] && q.t1 === r[3] && q.t2 === r[4]); });
t('⌀40, mozzo 60: 56', Z.lunghezza(Z.linguetta(40), 60, 2) === 56); t('⌀52, mozzo 75: 70', Z.lunghezza(Z.linguetta(52), 75, 2) === 70);
t('disco 6 × 10 in tabella', Z.disco(26).b === 6 && Z.disco(26).h === 10);
P.scritto('d14-1', '15000/528 = 28,4', 2 * 300000 / 40 / (12 * 44)); P.scritto('d14-1', '15000/132 = 113,6', 15000 / (3 * 44)); P.scritto('d14-2', '√(40² − 35²) = 19,4', Math.sqrt(1600 - 1225));
P.scritto('d14-3', '40 + 3,3 = 43,3', 40 + Z.linguetta(40).t2); P.scritto('d14-4', '√(20² − 6²) = 19,08', Math.sqrt(400 - 36)); P.scritto('d14-5', '13043/6 = 2174', 300000 / 23 / 6);
P.fine();
