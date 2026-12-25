/* Motore delle molecole (js/lab/dinamica.js): niente numeri impazziti, nessuna fuori dal recipiente, conti rispettati, temperatura tenuta, solido al suo posto, ghiaccio che galleggia. */
'use strict';
var L = require('../js/lab/lab.js'); require('../js/lab/dinamica.js'); var ok = 0, ko = 0, K = ['S', 'L', 'G', 'C'];
function t(n, c) { if (c) ok++; else { ko++; if (ko < 40) console.log('FALLITO: ' + n); } }
function caso(seme) { return function () { seme = (seme + 0x6D2B79F5) | 0; var z = Math.imul(seme ^ (seme >>> 15), 1 | seme); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; }; }
function sano(n, D) { for (var i = 0, q = true, d = true; i < D.n; i++) { if (![D.x[i], D.y[i], D.vx[i], D.vy[i], D.a[i]].every(isFinite)) q = false; if (D.x[i] < 0.499 || D.x[i] > D.lx - 0.499 || D.y[i] < 0.499 || D.y[i] > D.ly - 0.499) d = false; } t(n + ': numeri veri', q); t(n + ': dentro il recipiente', d); }
function avanti(D, s) { for (var k = 0; k < s * 60; k++) D.passo(1 / 60); }
function media(D, f, a) { var s = 0, n = 0, i; for (i = 0; i < D.n; i++) if (D.f[i] === f) { s += D[a][i]; n++; } return n ? s / n : NaN; }
function minD(D) { var m = 9, i, j; for (i = 0; i < D.n; i++) for (j = 0; j < i; j++) m = Math.min(m, Math.hypot(D.x[i] - D.x[j], D.y[i] - D.y[j])); return m; }

['favo', 'triangolo'].forEach(function (ret, s) {
 var D = L.dinamica({ max: 90, reticolo: ret, rnd: caso(5 + s) }), N, i, c; D.lati(14, 20); N = D.pieni(64); t(ret + ': strati interi vicino a 64', Math.abs(N - 64) <= 6); D.ritmo = 40;
 /* strati interi: il più alto dei primi N posti è completo */
 var P = D.posti(N + 1); t(ret + ': il posto dopo è in un altro strato', P[N][2] !== P[N - 1][2]);
 D.metti({ S: N }); avanti(D, 2); sano(ret + ' solido', D); t(ret + ': solido fermo ai suoi posti', D.alto(N) > 4 && P.slice(0, N).every(function (p, k) { return Math.hypot(D.x[k] - p[0], D.y[k] - p[1]) < 0.6; }));
 /* passaggi in tutti i sensi: i conti arrivano dove voluto */
 [{ L: N }, { G: N }, { L: N }, { S: N }, { G: N }, { S: N }, { S: 30, L: N - 30 }, { S: 20, L: 20, G: N - 40 }, { L: N }, { C: N }, { G: N }, { C: N }, { L: N }].forEach(function (q, k) { D.fasi(q); avanti(D, 4); c = D.conti(); t(ret + ' passaggio ' + k + ' arrivato', D.arrivato() && K.every(function (f) { return c[f] === (q[f] || 0); }) && c.S + c.L + c.G + c.C === N); sano(ret + ' passaggio ' + k, D); });
 /* temperatura: energia cinetica media per molecola (due direzioni) vicina a quella chiesta */
 [['L', 0.44], ['G', 1.1]].forEach(function (q) { var o = {}, e = 0, m = 0, k; o[q[0]] = N; D.metti(o); D.T[q[0]] = q[1]; avanti(D, 2); for (k = 0; k < 300; k++) { D.passo(1 / 60); for (i = 0; i < D.n; i++) { e += (D.vx[i] * D.vx[i] + D.vy[i] * D.vy[i]) / 2; m++; } } t(ret + ': temperatura ' + q[0] + ' ' + (e / m).toFixed(2), Math.abs(e / m / q[1] - 1) < 0.12); });
 /* solido e liquido insieme: chi galleggia */
 D.metti({ S: Math.round(N / 2), L: N - Math.round(N / 2) }); avanti(D, 4); t(ret + ': ' + (ret === 'favo' ? 'il ghiaccio galleggia' : 'il solido affonda'), ret === 'favo' ? media(D, 0, 'y') > media(D, 1, 'y') + 2 : media(D, 0, 'y') < media(D, 1, 'y') - 1.5); if (ret === 'favo') t('l’acqua finisce sotto il ghiaccio', D.acqua(7) < D.pelo(7) - 1.5 && D.acqua(7) > 1.5);
 D.metti({ L: N }); D.fasi({ S: 14, L: N - 14 }); avanti(D, 4); t(ret + ': comincia a gelare ' + (ret === 'favo' ? 'in alto' : 'in basso'), ret === 'favo' ? media(D, 0, 'y') > media(D, 1, 'y') + 1.5 : media(D, 0, 'y') < media(D, 1, 'y') - 1);
 /* il liquido sta in basso, il vapore riempie */
 D.metti({ L: 40, G: N - 40 }); avanti(D, 3); t(ret + ': il vapore sta sopra', media(D, 2, 'y') > media(D, 1, 'y') + 3); D.metti({ G: N }); avanti(D, 3); t(ret + ': il gas riempie', media(D, 2, 'y') > 7.5 && media(D, 2, 'y') < 12.5);
 /* scambi all'equilibrio: tante evaporano quante condensano, i conti non cambiano */
 D.metti({ L: 45, G: N - 45 }); D.scambi = 4; D.conta.ev = D.conta.co = 0; avanti(D, 6); c = D.conti(); t(ret + ': equilibrio dinamico', c.L === 45 && D.conta.ev === D.conta.co && D.conta.ev > 15); D.scambi = 0;
 /* pistone che scende e sale */
 D.metti({ G: N }); for (i = 0; i < 200; i++) { D.lati(14, 20 - 10 * Math.sin(i / 200 * Math.PI)); D.passo(1 / 60); } sano(ret + ' pistone', D);
 D.svuota(); t('svuota', D.n === 0); D.passo(0.1);
});
/* il ghiaccio occupa più posto della sua acqua, un solido compatto meno */
[['favo', 1], ['triangolo', -1]].forEach(function (q) { var D = L.dinamica({ max: 90, reticolo: q[0], rnd: caso(3) }), N; D.lati(14, 20); N = D.pieni(64); D.metti({ L: N }); avanti(D, 3); t(q[0] + ': volumi', q[1] * (D.alto(N) - D.pelo()) > 0.2); });
/* le molecole del gas si respingono: non si attraversano */
(function () { var D = L.dinamica({ max: 60, rnd: caso(9) }), k, m = 9; D.lati(16, 16); D.metti({ G: 50 }); avanti(D, 1); for (k = 0; k < 240; k++) { D.passo(1 / 60); m = Math.min(m, minD(D)); } t('distanza minima nel gas ' + m.toFixed(2), m > 0.68); })();
console.log(ko ? ko + ' FALLITI su ' + (ok + ko) : ok + ' test OK'); process.exit(ko ? 1 : 0);
