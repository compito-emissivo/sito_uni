/* Blocco 8 di Materiali strutturali. Leva rifatta con i bilanci di massa del carbonio, Avrami integrando la legge di velocità, grafite contando atomi e volumi: nessuna funzione del sito. */
var M = require('./materiali_comune.js')(8, { unita: 10 }), v = M.voce;
/* quota della fase con composizione a in una lega c: bilancio x·a + (1 − x)·b = c, per bisezione */
function due(a, b, c) { var p = 0, q = 1, i, x; for (i = 0; i < 60; i++) { x = (p + q) / 2; if ((x * a + (1 - x) * b - c) * (a - b) < 0) p = x; else q = x; } return x; }
/* tempo per arrivare a y (%) da t1 e t99, cercando n per tentativi e poi integrando dy/dt */
function avrami(t1, t99, y) { var n, k, a = 0.2, b = 20, i; for (i = 0; i < 80; i++) { n = (a + b) / 2; k = -Math.log(0.99) / Math.pow(t1, n); if (1 - Math.exp(-k * Math.pow(t99, n)) < 0.99) a = n; else b = n; } var t = t1, Y = 0.01, dt = t1 / 4000; while (Y < y / 100) { var m = t + dt / 2; Y += dt * k * n * Math.pow(m, n - 1) * (1 - Y - dt / 2 * k * n * Math.pow(m, n - 1) * (1 - Y)); t += dt; } return t; }
v('P1', 100 * due(0.1, 0.51, 0.16)); v('P2', 100 * due(6.67, 0, 1), 0.01); v('P3', 1000 * due(0.022, 6.67, 0.78)); v('P4', 100 * due(0.78, 0.022, 0.4), 0.01); v('P5', 100 * due(6.67, 0.78, 1.2), 0.01);
v('P6', avrami(5, 32, 50), 0.01); v('P7', 605 / 180, 0.02); v('P8', 420 / 8.3, 0.01); v('P12', 0.16 + 1.4 / 6 + 0.12 / 5 + 0.3 / 15, 0.01); v('P13', 100 * due(4.3, 2.14, 3), 0.01);
/* grafite: moli di C e di Fe, volumi per atomo dalle densità */
function graf(p) { var nC = p / 12.011, nF = (100 - p) / 55.845, vC = nC * 12.011 / 2.25, vF = nF * 55.845 / 7.87; return 100 * vC / (vC + vF); }
v('P14', graf(3.5), 0.04);
v('ex-25lug-1b', 100 * due(0.022, 0.78, 0.25), 0.01); v('ex-25set-1b', 100 * due(6.67, 0.95, 1.25), 0.01); v('ex-25set-1c', 100 * due(0.78, 6.67, 1.25), 0.01);
M.t('P9: +50 e +70', M.giusta('b8-P9') === '850 °C e 870 °C'); M.t('P10: 29 HRC', M.giusta('b8-P10') === '29 HRC'); M.t('P11: 400 °C', M.giusta('b8-P11') === '400 °C');
/* 0,78% dalla stechiometria: Fe₃C contiene il 6,67–6,69% di C */
M.t('Fe₃C: 6,7% di C', Math.abs(100 * 12.011 / (12.011 + 3 * 55.845) - 6.67) < 0.03);
M.t('rapporto delle lamelle circa 8', Math.abs(due(0.022, 6.67, 0.78) / due(6.67, 0.022, 0.78) * 7.69 / 7.87 - 8) < 0.5);
M.scritto('m9-1', 'v_δ = (0,51 − 0,16)/(0,51 − 0,10) = 0,854', due(0.1, 0.51, 0.16)); M.scritto('m9-1', '(0,78 − 0,022) = 0,182', due(0.78, 0.022, 0.16)); M.scritto('m9-2', '(6,67 − 0,022) = 0,886', due(0.022, 6.67, 0.78)); M.scritto('m9-2', '(0,78 − 0,022) = 0,499', due(0.78, 0.022, 0.4)); M.scritto('m9-2', '(6,67 − 0,95) = 0,0524', due(6.67, 0.95, 1.25)); M.scritto('m9-2', '(6,67 − 0,78) = 0,920', due(0.78, 6.67, 1.25));
M.scritto('m9-3', '(0,78 − 0,022) = 0,435', due(0.022, 0.78, 0.45)); M.scritto('m9-5', '(700 − 280)/8,3 = 50,6', 420 / 8.3); M.scritto('m9-9', '0,16 + 0,233 + 0,024 + 0,020 = 0,437', 0.16 + 1.4 / 6 + 0.024 + 0.02); M.scritto('m9-10', '(4,30 − 2,14) = 0,398', due(4.3, 2.14, 3)); M.scritto('m9-10', '(1,556 + 12,26) = 0,113', graf(3.5) / 100);
M.t('formula Avrami', /\b18/.test(M.formula('ac-avrami')), M.formula('ac-avrami')); M.t('formula martensite: 0,66 mm su 50', /0,658|0,659/.test(M.formula('ac-martensite')), M.formula('ac-martensite')); M.t('formula ipereutettoidico', /92,0/.test(M.formula('ac-iper', { o: 1.25 })), M.formula('ac-iper', { o: 1.25 }));
var FER = ['ferrite e perlite', 'solo perlite', 'perlite con rete di cementite', 'solo austenite'];
M.lab({
 fecp: function (t, n) { return 100 * (n[0] < 0.78 ? due(0.78, 0.022, n[0]) : due(0.78, 6.67, n[0])); }, fecc: function (t, n) { return 0.78 * n[0] / 100 + 0.022 * (1 - n[0] / 100); }, fecr: function (t, n) { return n[2] > 950 ? FER[3] : n[0] < 0.77 ? FER[0] : n[0] < 0.8 ? FER[1] : FER[2]; },
 tttr: function (t, n) { return n[3] <= n[1] ? 'martensite' : n[3] < n[2] ? 'perlite e martensite' : n[0] > 540 ? 'perlite' : 'bainite'; }, tttv: function (t, n) { return avrami(n[1], n[3], n[4]); }, tttm: function (t) { return /aspetti/.test(t) ? 'non aumenta quasi' : 'aumenta'; },
 cctv: function (t, n) { return (n[1] - n[2]) / n[0]; }, cctr: function (t, n) { var x = n[n.length - 1]; return x > 8.3 ? 'solo martensite' : x > 0.3 ? 'martensite e bainite' : x > 0.02 ? 'martensite, ferrite e bainite' : x > 0.006 ? 'martensite, ferrite, perlite e bainite' : 'ferrite e perlite'; }, cctl: function (t) { return /cobalto/.test(t) ? 'a sinistra' : 'a destra'; },
 jomq: function (t) { return /sopra/.test(t) ? 'più temprabilità, stesso carbonio' : /sotto/.test(t) ? 'meno temprabilità, stesso carbonio' : 'più carbonio, temprabilità simile'; }, jomi: function (t, n) { return (n[0] * (n[3] - n[4]) + n[2] * (n[4] - n[1])) / (n[3] - n[1]); }, jomm: function (t, n) { return n[3] < 2 ? 'aria' : n[3] < 20 ? 'olio' : 'acqua'; },
 rint: function (t, n) { return n[1] + (n[3] - n[1]) * (n[0] - n[4]) / (n[0] - n[2]); }, rinq: function (t) { return 'rinvenimento a ' + (/albero/.test(t) ? 600 : /cuscinetto/.test(t) ? 170 : 450) + ' °C'; },
 inoc: function (t, n) { return (30 * n[0] + 5 * n[1] + 6 * n[2] + 2 * n[3]) / 30; }, inot: function (t, n) { return n[0] < 12 ? 'non è inox' : n[1] >= 8 ? 'austenitico' : n[2] > 0.1 ? 'martensitico' : 'ferritico'; }, inoe: function (t) { return /nichel|carbonio|manganese/.test(t) ? 'allarga il campo dell’austenite' : 'allarga il campo della ferrite'; },
 ghit: function (t) { return /molte ore/.test(t) ? 'malleabile' : /poco silicio/.test(t) ? 'bianca' : /magnesio/.test(t) ? 'sferoidale' : 'grigia'; }, ghig: function (t, n) { return graf(n[0]); }, ghil: function (t, n) { return 100 * due(4.3, 2.14, n[0]); }
});
M.fine();
