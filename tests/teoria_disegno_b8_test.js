/* Teoria del Blocco 8 di Disegno: giochi, truciolo, allungamenti, cave e rugosità rifatti. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b8'), t = P.t, R = Math.PI / 180, e = 0.1;
(function () { /* tutti gli estremi: cava diretta e cava per differenza contro il cursore */
 var D = [], I = [];
 [-e, e].forEach(function (a) { [-e, e].forEach(function (b) { [-e, e].forEach(function (c) { D.push(36 + a - 35.8 - c); I.push(58 + a - 22 - b - 35.8 - c); }); }); });
 t('d8-1: gioco diretto da 0 a 0,4', Math.abs(Math.min.apply(0, D)) < 1e-9 && Math.abs(Math.max.apply(0, D) - 0.4) < 1e-9);
 P.scritto('d8-1', '35,8 − 35,9 = −0,1', -0.1); t('d8-1: per differenza il minimo è negativo', Math.abs(Math.min.apply(0, I) + 0.1) < 1e-9, Math.min.apply(0, I).toFixed(2));
})();
P.scritto('d8-2', '7/tan 60° = 4,04', 7 / Math.tan(60 * R));
t('d8-3: scanalatura centrata fra i fori', 43 - 17 === 93 - 67 && 17 * 2 + 76 === 110);
P.scritto('d9-1', 'π/4 · 6² · 12 = 339,3', Math.PI * 9 * 12); P.scritto('d9-1', 'π/4 · 6² · 3 = 84,8', Math.PI * 27); P.scritto('d9-1', 'π/4 · 2,4² · 9 = 40,7', Math.PI * 1.44 * 9);
P.scritto('d9-1', '213,8 · 7,85 = 1678', (Math.PI * 9 * 9 - Math.PI * 1.44 * 9) * 7.85, 1); t('d9-1: 63% di truciolo', Math.round(100 * (81 - 1.44 * 9) / 108) === 63);
P.scritto('d9-2', '40 · tan 3° = 2,1', 40 * Math.tan(3 * R));
P.scritto('d9-3', '√(6400 + 16000) = 149,7', Math.sqrt(6400 + 16000));
P.scritto('d9-5', '√(40² − 32²) = 24', Math.sqrt(1600 - 1024)); P.scritto('d9-5', 'passa da 24 a 24,3', Math.sqrt(1600 - 31.8 * 31.8));
(function () { var V = [1.2, -0.8, 1.5, -0.9, 1.1, -1.4, 0.9, -1.6]; P.scritto('d9-6', '(4,4 + 5)/8 = 1,175', V.reduce(function (a, b) { return a + Math.abs(b); }, 0) / 8); t('d9-6: somma con segno nulla', Math.abs(V.reduce(function (a, b) { return a + b; }, 0)) < 1e-9); t('d9-6: fattore 64', 1.6 / 0.025 === 64); })();
P.fine();
