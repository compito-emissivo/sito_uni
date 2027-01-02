/* Blocco 1 di Materiali strutturali: domande, conti della teoria e laboratori rifatti da capo. */
var M = require('./materiali_comune.js')(1, { unita: 7 }), PI = Math.PI, ln = Math.log, p = Math.pow, v = M.voce;
var hb = function (F, D, d) { var h = (D - Math.sqrt(D * D - d * d)) / 2; return F / (PI * D * h); }, holl = function (a, b, c, d) { var n = ln(c / a) / ln(d / b); return [n, a / p(b, n)]; };
v('Q2', 60); v('P1', 15000 / (PI * 16), 0.002); v('P2', 31280 / (4.8 * 15.9)); v('P3', 100 * (1 - 3.1 * 9.8 / (4.8 * 15.9))); v('P4', 480 * 1.12);
v('P5', holl(350, 0.05, 500, 0.2)[0]); v('P6', 600 * p(ln(4), 0.22) * PI * 2.25); v('P7', 500 * (1 + 0.018 - 1200 / 207000), 0.0005); v('P8', hb(3000, 10, 4)); v('P9', 23.7 * 9.81 * (1.274 - 0.8)); v('P10', 0.3 * 280 / 210000 * 20); v('P11', 70 / 2 / 1.33);
v('ex-26feb-1a', 50000 / (PI * 20.25) / (0.083 / 22) / 1000); v('ex-26feb-1b', 0.25 - 68 / 50 * 0.083, 0.05); v('ex-22giu-3', 550 * p(ln(9), 0.21));
var A = PI * 36, h = holl(24000 / A * 1.1, ln(1.1), 34000 / A * 1.22, ln(1.22)); v('ex-21cov-h', h[1] * p(ln(1.25), h[0]) * A / 1.25 / 1000);
[['P2', 100 * (88.725 - 75) / 75, 1], ['P1', 0.058 / 40, 1], ['P4', ln(1.12), 1], ['P8', 3.45 * hb(3000, 10, 4), 1], ['ex-22giu-3', 550 * p(ln(9), 0.21) * PI * 4 / 1000, 1, 1], ['ex-26feb-1a', 69000 / (PI * 20.25), 1, 1]].forEach(function (x) { var y = M.numeri(M.giusta(x[3] ? x[0] : 'b1-' + x[0]))[x[2]]; M.t(x[0] + ': secondo numero', Math.abs(y - x[1]) < 0.006 * x[1], y + ' ' + x[1]); });
/* teoria */
M.scritto('m2-1', '20000/78,54 = 254,6', 20000 / (PI * 25)); M.scritto('m2-2', '30,38)/76,32 = 60,2', 60.2); M.scritto('m2-2', 'E = 62,1/0,000333 = 186486', 4740 / 76.32 / (0.025 / 75)); M.scritto('m2-3', 'viene 756', holl(350, 0.05, 500, 0.2)[1]); M.scritto('m2-3', '≈ 645', 600 * p(ln(4), 0.22)); M.scritto('m2-4', '= 0,604', 250000 / 414000); M.scritto('m2-5', 'fa 228,8', hb(3000, 10, 4)); M.scritto('m2-6', '0,474 = 110,2', 23.7 * 9.81 * 0.474); M.scritto('m2-6', '1,274 = 296,2', 23.7 * 9.81 * 1.274);
/* le due aree scritte nella figura delle energie */
var P = PAGMAT, ar = function (Q, a) { var f = P.tr(Q), s = 0, i; for (i = 0; i < 4000; i++) s += f((i + 0.5) * a / 4000); return s * a / 4000 / 100; }, S = SITO.byMateria.materiali.blocchi[0].teoria['m2-4'].pezzi.filter(function (x) { return x[0] === 'fig'; })[0][1];
M.t('aree disegnate', Math.abs(ar([[0, 0], [0.8, 1100], [1.6, 1250], [3.4, 1350], [5, 1250]], 5) - +/altoresistenziale: (\d+)/.exec(S)[1]) < 1 && Math.abs(ar([[0, 0], [0.12, 220], [1, 300], [6, 400], [12, 440], [18, 420], [23, 330]], 23) - +/>dolce: (\d+)/.exec(S)[1]) < 1, ar([[0, 0], [0.8, 1100], [1.6, 1250], [3.4, 1350], [5, 1250]], 5) + ' ' + ar([[0, 0], [0.12, 220], [1, 300], [6, 400], [12, 440], [18, 420], [23, 330]], 23));
/* laboratori */
M.lab({
 sforzo: function (t, n) { return n[1] * 4000 / PI / n[0] / n[0]; }, modulo: function (t, n) { return n[0] / (n[2] / n[1]) / 1000; }, allung: function (t, n) { return /sezione/.test(t) ? 100 - 100 * n[1] / n[0] : 100 * (n[1] / n[0] - 1); }, scarico: function (t, n) { return n[2] - 100 * n[1] / (n[0] * 1000); },
 chivale: function (t) { return /piegata/.test(t) ? 'Rp0,2' : /fletta/.test(t) ? 'E' : /forza massima/.test(t) ? 'Rm' : 'A%'; }, reale: function (t, n) { return n[0] * (1 + n[1]); }, enne: function (t, n) { return holl(n[0], n[1], n[2], n[3])[0]; }, forzatrafila: function (t, n) { return n[2] * p(ln(n[0] * n[0] / n[1] / n[1]), n[3]) * PI * n[1] * n[1] / 4000; }, cosadice: function (t, n) { return n[1] > n[0] ? 'la seconda' : 'la prima'; },
 brinell: function (t, n) { return hb(n[1], n[0], n[2]); }, vickers: function (t, n) { return 1.854 * n[0] / n[1] / n[1]; }, stimarm: function (t, n) { return 3.45 * n[0]; }, qualeprova: function (t) { return /ghisa/.test(t) ? 'Brinell' : /microscopio/.test(t) ? 'Vickers con carico di pochi grammi' : 'Rockwell C'; },
 pendolo: function (t, n) { return n[0] * 9.81 * (n[1] - n[2]); }, mediadbtt: function (t, n) { return (n[0] + n[1]) / 2; }, rottura: function (t, n) { return n[1] > n[0] ? 'duttile, fibrosa' : 'fragile, lucente'; },
 gitaglio: function (t, n) { return n[0] / (2 + 2 * n[1]); }, diametro: function (t, n) { return n[2] * n[3] / (n[1] * 1000) * n[0] * 1000; }, volume: function (t, n) { return n[0] === 0.5 ? 'resta costante' : 'aumenta un poco'; }
});
M.fine();
