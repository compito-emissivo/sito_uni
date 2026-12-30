/* Teoria del Blocco 13 di Disegno: scostamenti, condizioni, unità di tolleranza e calibri ricalcolati con iso.js. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b13'), t = P.t, Z = globalThis.DisTol;
function sc(D, c, a, b) { var q = Z.classe(D, c); t(D + ' ' + c + ' = ' + a + '/' + b, q.sup === a && q.inf === b, q.sup + '/' + q.inf); }
[[65, 'f7', -30, -60], [65, 'P7', -21, -51], [65, 'N7', -9, -39], [65, 'n6', 39, 20], [65, 's6', 72, 53], [65, 'H7', 30, 0], [65, 'h6', 0, -19], [65, 'JS8', 23, -23], [65, 'h8', 0, -46], [70, 'f7', -30, -60], [70, 'k6', 21, 2], [70, 's6', 78, 59], [70, 'S7', -48, -78], [70, 'p6', 51, 32], [70, 'n6', 39, 20], [70, 'g6', -10, -29], [8, 'H8', 22, 0], [8, 'f7', -13, -28]].forEach(function (r) { sc.apply(0, r); });
var a = Z.accoppia(70, 'H7', 's6'), b = Z.accoppia(70, 'S7', 'h6'), c = Z.accoppia(8, 'H8', 'f7'), k = Z.accoppia(70, 'H7', 'k6'), f = Z.accoppia(70, 'H7', 'f7'), e = Z.accoppia(70, 'H8', 'e8');
t('H7/s6 e S7/h6 equivalenti', a.Imin === b.Imin && a.Imax === b.Imax && a.Imin === 29 && a.Imax === 78);
t('65 H7/p6 e P7/h6 equivalenti: 2 e 51', Z.accoppia(65, 'H7', 'p6').Imin === 2 && Z.accoppia(65, 'P7', 'h6').Imin === 2 && Z.accoppia(65, 'P7', 'h6').Imax === 51);
t('70 k6: 28 e 21; f7: 30 e 90; H8/e8 da 60', k.Gmax === 28 && k.Imax === 21 && f.Gmin === 30 && f.Gmax === 90 && e.Gmin === 60);
t('8 H8/f7: 13 e 50', c.Gmin === 13 && c.Gmax === 50);
t('F7/m6 fuori dai due sistemi', Z.sistema('F7', 'm6') === 'nessuno' && Z.sistema('H7', 'h6') === 'entrambi');
P.scritto('d10-3', '√(50 · 80) = 63,25', Z.media(65)); P.scritto('d10-3', '0,45 · 3,984 + 0,001 · 63,25 = 1,856', Z.unita(65)); P.scritto('d10-3', '16 · 1,856 = 29,7', 16 * Z.unita(65));
P.scritto('d10-3', '0,45 · 1,979 + 0,001 · 7,746 = 0,898', Z.unita(8)); P.scritto('d10-3', '16 · 0,898 = 14,4', 16 * Z.unita(8));
P.scritto('d10-9', '98/0,84 = 116,7', (a.Imax + 20) / (12e-3 * 70)); P.scritto('d10-9', '10 − 34 = −24', 10 - 34);
P.scritto('d10-11', '70 − 0,029 = 69,971', Z.classe(70, 'g6').min); P.scritto('d10-11', '37/2,6 = 14,2', 37 / 2.6);
t('a 65 mm IT12 = 300 e 600 sta fra IT13 e IT14', Z.it(65, 12) === 300 && Z.it(65, 13) < 600 && Z.it(65, 14) > 600);
P.fine();
