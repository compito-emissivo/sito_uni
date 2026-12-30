/* Teoria del Blocco 10 di Disegno: lunghezze delle viti, pressioni, allungamento del gambo e classi rifatti. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b10'), t = P.t, R = Math.PI / 180, A = 245, E = 206000;
var H = 2.5 * Math.sqrt(3) / 2, As = Math.PI / 4 * Math.pow((20 - 0.75 * H + 20 - 17 / 12 * H) / 2, 2);
t('sezione resistente di M20 = 245', Math.round(As) === 245, As.toFixed(1));
P.scritto('d8-1', '13/cos 30° = 15,01', 13 / Math.cos(30 * R));
P.scritto('d8-2', 'π/4 · (30² − 22²) = 326,7', Math.PI * (225 - 121)); P.scritto('d8-2', 'π/4 · (37² − 21²) = 728,8', Math.PI / 4 * (37 * 37 - 441)); P.scritto('d8-2', '728,8/326,7 = 2,23', (37 * 37 - 441) / (900 - 484));
(function () { /* mordente: tutte le lunghezze unificate ammesse; bullone e prigioniero: la prima che basta */
 var U = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100];
 t('d8-3: ammesse 45, 50, 55', U.filter(function (l) { return l - 25 >= 20 && l - 25 <= 30; }).join() === '45,50,55'); t('d8-3: con piastra da 32 ammesse 55 e 60', U.filter(function (l) { return l - 32 >= 20 && l - 32 <= 30; }).join() === '55,60');
 t('d8-4: bullone da 70', U.filter(function (l) { return l >= 20 + 25 + 3 + 16 + 5; })[0] === 70); t('d8-5: prigioniero da 50', U.filter(function (l) { return l >= 25 + 3 + 16 + 5; })[0] === 50);
})();
P.scritto('d8-3', '8,75/tan 60° = 5,05', 8.75 / Math.tan(60 * R));
P.scritto('d8-6', '0,0892/2,5 · 360 = 12,8', 1e5 * 45 / (E * A) / 2.5 * 360); P.scritto('d8-6', '60/360 · 2,5 = 0,417', 2.5 / 6);
P.scritto('d8-7', '1080 · 245 = 264600', 1080 * A); P.scritto('d8-7', '240 · 245 = 58800', 240 * A); t('d8-7: 4,5 volte', 1080 / 240 === 4.5); t('d8-7: cerchio nominale quasi 30% in più', Math.round(100 * (Math.PI * 100 / A - 1)) === 28);
P.scritto('d8-8', '0,02/0,0892 = 0,224', 0.02 / (1e5 * 45 / (E * A))); P.scritto('d8-8', '0,02/0,2675 = 0,075', 0.02 / (1e5 * 135 / (E * A))); P.scritto('d8-8', '8,75/tan 30° = 15,16', 8.75 / Math.tan(30 * R));
P.fine();
