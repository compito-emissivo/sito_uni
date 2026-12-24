/* Laboratorio dei due liquidi (Blocco 5): legge di Raoult, composizione del vapore, deviazioni e distillazione.
 *  - "miscela": recipiente chiuso, chi sta nel liquido e chi nel vapore, forze A–B regolabili;
 *  - "distilla": colonna a piatti, ogni piatto è un ciclo "evapora e ricondensa" a temperatura costante, come nelle slide 11–12.
 * Formule degli appunti p. 178–179: P_A = x_A P°_A, P = P_A + P_B, x′_A = P_A/P, dopo n cicli x′/(1 − x′) = (P°_A/P°_B)ⁿ·x_A/x_B.
 * Fuori dall'idealità si usa un modello a un parametro (Margules): P_A = x_A P°_A e^(D x_B²), P_B = x_B P°_B e^(D x_A²); serve per il verso della deviazione, non per i valori veri.
 * B5LAB.raoult = {mount(el, esito(ok, sotto), dati), _core}: parte senza DOM provata in tests/lab_raoult_b5_test.js. */
(function (g) {
'use strict';
var L = g.Lab || (typeof require !== 'undefined' ? require('../../../js/lab/lab.js') : {}), num = L.num, dec = L.dec;

/* A è sempre il più volatile. PA, PB = tensioni di vapore dei liquidi puri nell'unità u; D = parametro del modello (0 = ideale) */
var COPPIE = [
 { id: 'bt', A: 'benzene', B: 'toluene', MA: 78.11, MB: 92.14, PA: 95.1, PB: 28.4, u: 'torr', T: 25 },
 { id: 'pe', A: 'pentano', B: 'esano', MA: 72.15, MB: 86.18, PA: 512, PB: 151, u: 'torr', T: 25 },
 { id: '2a', A: 'A', B: 'B', MA: 50, MB: 50, PA: 200, PB: 100, u: 'torr' },
 { id: 'ha', A: 'liquido ignoto', B: 'acqua', MA: 40, MB: 18.015, PA: 7.95, PB: 3.15, u: 'kPa', T: 25, ignoto: true },
 { id: 'be', A: 'benzene', B: 'etanolo', MA: 78.11, MB: 46.07, PA: 95.1, PB: 59, u: 'torr', T: 25, D: 1.8, nota: 'Tra le molecole di etanolo ci sono legami a idrogeno che il benzene non sa fare: le forze A–B sono più deboli.' },
 { id: 'ac', A: 'acetone', B: 'cloroformio', MA: 58.08, MB: 119.38, PA: 344.5, PB: 293.1, u: 'torr', T: 35, D: -0.9, nota: 'Il cloroformio fa un legame a idrogeno con l’ossigeno dell’acetone: le forze A–B sono più forti di quelle nei liquidi puri.' }
];
function coppia(id) { return COPPIE.filter(function (c) { return c.id === id; })[0]; }
var COMPITI = [
 { id: 'P5.11', nome: 'P5.11 · benzene 39,0 g e toluene 46,0 g', e: 'miscela', c: 'bt', gA: 39, gB: 46, prova: 'Prima le moli (0,499 e 0,499): il liquido è quasi metà e metà. Il vapore no.' },
 { id: 'P5.7', nome: 'P5.7 · massa molare di un liquido ignoto', e: 'miscela', c: 'ha', gA: 24.5, gB: 80, MA: 40, prova: 'La pressione misurata è 3,95 kPa. Cambia la massa molare finché il manometro la segna, poi fai il conto: da P trovi x, da x le moli.' },
 { id: 'slide 10', nome: 'Slide 10 · metà e metà, P°A = 2 P°B', e: 'miscela', c: '2a', x: 0.5, prova: 'Nel vapore 2/3 di A e 1/3 di B: A evapora il doppio.' },
 { id: 'slide 12', nome: 'Slide 11–12 · cinque cicli di distillazione', e: 'distilla', c: '2a', x: 0.5, n: 5, prova: 'Ogni ciclo raddoppia il rapporto x_A/x_B: dopo 5 cicli 32 a 1, cioè 0,97.' },
 { id: 'slide 16', nome: 'Slide 16 · deviazione positiva (etanolo e benzene)', e: 'miscela', c: 'be', x: 0.5, D: 1.8, prova: 'P sta sopra la retta di Raoult: la miscela evapora più facilmente e bolle a temperatura più bassa.' },
 { id: 'slide 17', nome: 'Slide 17 · deviazione negativa', e: 'miscela', c: 'ac', x: 0.5, D: -0.9, prova: 'P sta sotto la retta di Raoult. La slide porta come esempio acetone–acqua per i legami a idrogeno; nei dati sperimentali quella miscela devia in realtà in positivo, e l’esempio classico è questo, acetone–cloroformio. La regola da sapere resta quella delle forze A–B.' }
];

/* ---------- parte pura ---------- */
function stato(PA, PB, x, D) { D = D || 0; var pA = x * PA * Math.exp(D * (1 - x) * (1 - x)), pB = (1 - x) * PB * Math.exp(D * x * x), P = pA + pB; return { pA: pA, pB: pB, P: P, y: P > 0 ? pA / P : 0, ideale: x * PA + (1 - x) * PB }; }
function daMasse(c, gA, gB) { var a = gA / c.MA, b = gB / c.MB; return { nA: a, nB: b, x: a + b > 0 ? a / (a + b) : 0 }; }
function cicli(PA, PB, x, n) { var X = [x], k; for (k = 0; k < n; k++) X.push(stato(PA, PB, X[k], 0).y); return X; }
/* cicli che servono per portare A almeno a "meta" */
function quanti(PA, PB, x, meta) { var n = 0; while (x < meta - 1e-12 && n < 200) { x = stato(PA, PB, x, 0).y; n++; } return n; }
function metodo(c, gA, gB, D, cela) {
 var m = daMasse(c, gA, gB), s = stato(c.PA, c.PB, m.x, D), A = c.A === 'A' ? 'A' : c.A, B = c.B === 'B' ? 'B' : c.B, P = [];
 P.push('Moli: n(' + A + ') = ' + num(gA) + '/' + dec(c.MA, 2) + ' = ' + num(m.nA) + ' mol, n(' + B + ') = ' + num(gB) + '/' + dec(c.MB, 2) + ' = ' + num(m.nB) + ' mol.');
 P.push('Nel liquido: x_A = ' + num(m.nA) + '/(' + num(m.nA) + ' + ' + num(m.nB) + ') = ' + num(m.x) + ', x_B = 1 − x_A = ' + num(1 - m.x) + '.');
 if (D) { P.push('Con Raoult P = ' + num(s.ideale) + ' ' + c.u + '. Le forze A–B sono più ' + (D > 0 ? 'deboli' : 'forti') + ', quindi quella vera è più ' + (D > 0 ? 'alta' : 'bassa') + ': deviazione ' + (D > 0 ? 'positiva' : 'negativa') + ', ebollizione a temperatura più ' + (D > 0 ? 'bassa' : 'alta') + '.'); return P; }
 P.push('Raoult: P_A = ' + num(m.x) + '·' + num(c.PA) + ' = ' + num(s.pA) + ' ' + c.u + ', P_B = ' + num(1 - m.x) + '·' + num(c.PB) + ' = ' + num(s.pB) + ' ' + c.u + ', P = ' + num(s.P) + ' ' + c.u + '.');
 P.push('Vapore (Dalton): x′_A = P_A/P = ' + num(s.pA) + '/' + num(s.P) + ' = ' + num(s.y) + ', x′_B = ' + num(1 - s.y) + '. È più ricco di A, il più volatile.');
 P.push('All’inverso, da P alla composizione: x_A = (P − P°_B)/(P°_A − P°_B)' + (cela ? '.' : ' = (' + num(s.P) + ' − ' + num(c.PB) + ')/(' + num(c.PA) + ' − ' + num(c.PB) + ') = ' + num((s.P - c.PB) / (c.PA - c.PB)) + '.') + (c.ignoto ? ' Poi n_A = n_B·x_A/x_B e M = massa/n_A.' : ''));
 return P;
}
function metodoCicli(c, x, n) {
 var a = c.PA / c.PB, r = x / (1 - x), X = cicli(c.PA, c.PB, x, n);
 return ['Un ciclo: x′_A = x_A·P°_A/(x_A·P°_A + x_B·P°_B) = ' + num(X[1] === undefined ? stato(c.PA, c.PB, x, 0).y : X[1]) + ' partendo da ' + num(x) + '.', 'Conviene il rapporto x_A/x_B: ogni ciclo lo moltiplica per P°_A/P°_B = ' + num(c.PA) + '/' + num(c.PB) + ' = ' + num(a) + '.',
  'All’inizio x_A/x_B = ' + num(r) + '; dopo ' + n + (n === 1 ? ' ciclo' : ' cicli') + ' diventa ' + num(r) + '·' + num(a) + '^(' + n + ') = ' + num(r * Math.pow(a, n)) + '.', 'x_A = rapporto/(1 + rapporto) = ' + num(X[n]) + '. Nel pallone resta il liquido sempre più ricco di ' + (c.B === 'B' ? 'B' : c.B) + '.'];
}

/* domande "Prevedi" */
function domanda(rnd) {
 function p(l) { return l[Math.floor(rnd() * l.length)]; }
 var t = p(['P', 'parziale', 'y', 'y', 'x', 'masse', 'ignoto', 'chi', 'cicli', 'quanti', 'resta', 'segno', 'Teb', 'misurata']), PA = p([60, 80, 95.1, 120, 150, 200]), PB = p([20, 25, 28.4, 30, 40, 50]), x = p([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8]), s = stato(PA, PB, x, 0), n, o, c, m;
 var dati = 'Soluzione ideale di A (P° = ' + num(PA) + ' torr) e B (P° = ' + num(PB) + ' torr)', q0 = { e: 'miscela', PA: PA, PB: PB, x: x, sotto: 'raoultq', tipo: t };
 function q(z) { for (var k in q0) if (z[k] === undefined) z[k] = q0[k]; return z; }
 var pp = 'P_A = ' + num(x, 2) + '·' + num(PA) + ' = ' + num(s.pA) + ' torr, P_B = ' + num(1 - x, 2) + '·' + num(PB) + ' = ' + num(s.pB) + ' torr';
 if (t === 'P') return q({ testo: dati + '. Nel liquido x_A = ' + num(x, 2) + '. Quanto vale la pressione totale del vapore?', numero: s.P, toll: 0.02, unita: 'torr', etichetta: 'P =', spiega: 'Raoult: ' + pp + '. P = ' + num(s.P) + ' torr, sempre compresa tra P°_B e P°_A.' });
 if (t === 'parziale') return q({ testo: dati + '. Nel liquido x_B = ' + num(1 - x, 2) + '. Quanto vale la pressione parziale di A nel vapore?', numero: s.pA, toll: 0.02, unita: 'torr', etichetta: 'P_A =', spiega: 'x_A = 1 − ' + num(1 - x, 2) + ' = ' + num(x, 2) + ', P_A = x_A·P°_A = ' + num(x, 2) + '·' + num(PA) + ' = ' + num(s.pA) + ' torr.' });
 if (t === 'y') return q({ testo: dati + '. Nel liquido x_A = ' + num(x, 2) + '. Quanto vale la frazione molare di A nel vapore?', numero: s.y, toll: 0.02, etichetta: 'x′_A =', spiega: pp + '. x′_A = P_A/P = ' + num(s.pA) + '/' + num(s.P) + ' = ' + num(s.y) + ': più di ' + num(x, 2) + ', perché A è il più volatile.' });
 if (t === 'x') { var Pm = parseFloat(s.P.toPrecision(3)), xx = (Pm - PB) / (PA - PB); return q({ testo: dati + '. La pressione misurata sopra il liquido è ' + num(Pm) + ' torr. Quanto vale x_A nel liquido?', numero: xx, toll: 0.03, tollAss: 0.004, etichetta: 'x_A =', spiega: 'P = x_A(P°_A − P°_B) + P°_B, quindi x_A = (' + num(Pm) + ' − ' + num(PB) + ')/(' + num(PA) + ' − ' + num(PB) + ') = ' + num(xx) + '.' }); }
 if (t === 'masse') { c = p([coppia('bt'), coppia('pe')]); var gA = p([20, 30, 39, 50, 78]), gB = p([20, 35, 46, 60, 92]), dm = daMasse(c, gA, gB), v = p(['P', 'y']); s = stato(c.PA, c.PB, dm.x, 0); return q({ c: c.id, x: dm.x, PA: c.PA, PB: c.PB, testo: 'Si mescolano ' + gA + ' g di ' + c.A + ' (M = ' + dec(c.MA, 2) + ' g/mol, P° = ' + num(c.PA) + ' torr) e ' + gB + ' g di ' + c.B + ' (M = ' + dec(c.MB, 2) + ', P° = ' + num(c.PB) + ' torr). ' + (v === 'P' ? 'Quanto vale la pressione totale di vapore?' : 'Quanto vale la frazione molare di ' + c.A + ' nel vapore?'), numero: v === 'P' ? s.P : s.y, toll: 0.02, unita: v === 'P' ? 'torr' : '', etichetta: v === 'P' ? 'P =' : 'x′ =', spiega: metodo(c, gA, gB, 0).slice(0, v === 'P' ? 3 : 4).join(' ') }); }
 if (t === 'ignoto') {
  var M = p([32.04, 46.07, 58.08, 60.1, 74.12, 88.11]), P1 = p([7.95, 12.6, 16.9, 30.6]), g1 = p([20, 25, 30, 40]), g2 = p([60, 80, 100, 150]), n2 = g2 / 18.015, xo = (g1 / M) / (g1 / M + n2), Pt = parseFloat((xo * P1 + (1 - xo) * 3.15).toPrecision(3)); xo = (Pt - 3.15) / (P1 - 3.15); m = g1 / (n2 * xo / (1 - xo));
  return q({ c: 'ha', x: xo, PA: P1, PB: 3.15, gA: g1, gB: g2, MA: m, testo: g1 + ' g di un liquido ignoto (P° = ' + num(P1) + ' kPa a 25 °C) si mescolano con ' + g2 + ' g d’acqua (P° = 3,15 kPa). La miscela, ideale, ha P = ' + num(Pt) + ' kPa. Qual è la massa molare del liquido?', numero: m, toll: 0.05, unita: 'g/mol', etichetta: 'M =', spiega: 'x(ignoto) = (' + num(Pt) + ' − 3,15)/(' + num(P1) + ' − 3,15) = ' + num(xo) + '. n(acqua) = ' + g2 + '/18,015 = ' + num(n2) + ' mol, n(ignoto) = ' + num(n2) + '·' + num(xo) + '/' + num(1 - xo) + ' = ' + num(n2 * xo / (1 - xo)) + ' mol. M = ' + g1 + '/' + num(n2 * xo / (1 - xo)) + ' = ' + num(m) + ' g/mol.' });
 }
 if (t === 'chi') { var B1 = p([0, 1, 2]), a1 = B1 === 0 ? PA : B1 === 1 ? PB : 80, b1 = B1 === 0 ? PB : B1 === 1 ? PA : 80; return q({ PA: a1, PB: b1, testo: 'Soluzione ideale di A (P° = ' + num(a1) + ' torr) e B (P° = ' + num(b1) + ' torr), con x_A = ' + num(x, 2) + ' nel liquido. Rispetto al liquido il vapore…', opzioni: [['A', 'è più ricco di A'], ['B', 'è più ricco di B'], ['=', 'ha la stessa composizione']], giusta: a1 > b1 ? 'A' : a1 < b1 ? 'B' : '=', spiega: a1 === b1 ? 'Stessa volatilità: x′_A = x_A. È l’unico caso in cui liquido e vapore coincidono, e in cui distillare non serve a nulla.' : 'Il vapore si arricchisce sempre del più volatile, quello con P° più alta, anche se nel liquido è poco: qui x′ di A passa da ' + num(x, 2) + ' a ' + num(stato(a1, b1, x, 0).y) + '.' }); }
 if (t === 'cicli') { o = p([[200, 100], [150, 50], [100, 40], [95.1, 28.4]]); n = p([2, 3, 4, 5]); x = p([0.1, 0.2, 0.3, 0.5]); var X = cicli(o[0], o[1], x, n); if (X[n] > 0.995) return domanda(rnd); return q({ e: 'distilla', PA: o[0], PB: o[1], x: x, n: n, testo: 'Liquido con x_A = ' + num(x, 2) + ', P°_A = ' + num(o[0]) + ' torr e P°_B = ' + num(o[1]) + ' torr. Dopo ' + n + ' cicli di evaporazione e condensazione quanto vale x_A nel condensato?', numero: X[n], toll: 0.02, etichetta: 'x_A =', spiega: metodoCicli({ PA: o[0], PB: o[1], A: 'A', B: 'B' }, x, n).slice(1).join(' ') }); }
 if (t === 'quanti') { o = p([[200, 100], [150, 50], [100, 40]]); x = p([0.1, 0.2, 0.5]); m = p([0.9, 0.95, 0.99]); n = quanti(o[0], o[1], x, m); if (n > 8) return domanda(rnd); return q({ e: 'distilla', PA: o[0], PB: o[1], x: x, n: n, testo: 'P°_A = ' + num(o[0]) + ' torr, P°_B = ' + num(o[1]) + ' torr, liquido di partenza con x_A = ' + num(x, 2) + '. Quanti cicli di evaporazione e condensazione servono, come minimo, per arrivare almeno a x_A = ' + num(m, 2) + '?', numero: n, tollAss: 0.01, etichetta: 'n =', spiega: 'Rapporto x_A/x_B: si parte da ' + num(x / (1 - x)) + ' e serve ' + num(m / (1 - m)) + '. Ogni ciclo moltiplica per ' + num(o[0] / o[1]) + ': dopo ' + (n - 1) + ' è ' + num(x / (1 - x) * Math.pow(o[0] / o[1], n - 1)) + ', dopo ' + n + ' è ' + num(x / (1 - x) * Math.pow(o[0] / o[1], n)) + '.' }); }
 if (t === 'resta') { var w = p([0, 1]); return q({ e: 'distilla', PA: PA, PB: PB, x: 0.5, n: 4, testo: 'Si distilla una miscela ideale di ' + (w ? 'A e B, con P°_A > P°_B' : 'benzene (P° = 95,1 torr) e toluene (P° = 28,4 torr)') + '. Che cosa succede al liquido che resta nel pallone?', c: w ? undefined : 'bt', opzioni: [['p', 'si arricchisce di ' + (w ? 'B' : 'toluene')], ['v', 'si arricchisce di ' + (w ? 'A' : 'benzene')], ['u', 'mantiene la composizione di partenza']], giusta: 'p', spiega: 'In cima si raccoglie il più volatile, quindi nel pallone resta soprattutto l’altro. La sua composizione cambia man mano, e per questo sale anche la temperatura a cui bolle.' }); }
 if (t === 'segno') { var z = p([0, 1, 2]); return q({ sotto: 'raoultdev', x: 0.5, D: [1.5, -1.5, 0][z], testo: 'Due liquidi si mescolano e le forze A–B sono ' + ['più deboli di quelle A–A e B–B', 'più forti di quelle A–A e B–B', 'simili a quelle A–A e B–B'][z] + '. La pressione di vapore della miscela è…', opzioni: [['0', 'più alta di quella prevista da Raoult'], ['1', 'più bassa di quella prevista da Raoult'], ['2', 'quella prevista da Raoult']], giusta: String(z), spiega: ['Le molecole sono trattenute meno che nei liquidi puri e scappano più facilmente: deviazione positiva.', 'Le molecole sono trattenute di più e scappano meno: deviazione negativa.', 'Ogni molecola si trova nello stesso ambiente che avrebbe nel liquido puro: è proprio la condizione di soluzione ideale.'][z] }); }
 if (t === 'Teb') { var z1 = p([0, 1]); return q({ sotto: 'raoultdev', x: 0.5, D: z1 ? -1.5 : 1.5, testo: 'Una miscela ha deviazione ' + (z1 ? 'negativa' : 'positiva') + ' dalla legge di Raoult. Rispetto a una miscela ideale degli stessi liquidi bolle a temperatura…', opzioni: [['b', 'più bassa'], ['a', 'più alta'], ['u', 'uguale']], giusta: z1 ? 'a' : 'b', spiega: 'Un liquido bolle quando la sua pressione di vapore arriva a quella esterna. Qui la pressione di vapore è più ' + (z1 ? 'bassa' : 'alta') + ' del previsto, quindi ci arriva a temperatura più ' + (z1 ? 'alta' : 'bassa') + '.' }); }
 var f = p([0.86, 0.9, 1.12, 1.2]), Pv = parseFloat((s.P * f).toPrecision(3)); return q({ tipo: 'misurata', sotto: 'raoultdev', D: Math.log(f) * 4, testo: 'A (P° = ' + num(PA) + ' torr) e B (P° = ' + num(PB) + ' torr), x_A = ' + num(x, 2) + ' nel liquido: si misura P = ' + num(Pv) + ' torr. Come sono le forze A–B rispetto a quelle nei liquidi puri?', opzioni: [['d', 'più deboli'], ['f', 'più forti'], ['u', 'uguali']], giusta: f > 1 ? 'd' : 'f', spiega: 'Raoult prevede ' + num(x, 2) + '·' + num(PA) + ' + ' + num(1 - x, 2) + '·' + num(PB) + ' = ' + num(s.P) + ' torr. Se ne misurano ' + (f > 1 ? 'di più' : 'di meno') + ': deviazione ' + (f > 1 ? 'positiva, forze A–B più deboli.' : 'negativa, forze A–B più forti.') });
}

/* ---------- interfaccia ---------- */
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, C = L.COL, CA = L.SERIE[1], CB = L.SERIE[0], S, G, W = null, geo = {}, o = {}, salti = [], st = { e: 'miscela', c: null, gA: 1, gB: 1, D: 0, n: 5, cop: false, f: {} };
 var B = L.banco(el, { intro: 'Due liquidi mescolati, un coperchio e il loro vapore. <b>Trascina la composizione</b> e guarda chi evapora di più, poi manda tutto in una <b>colonna di distillazione</b>.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });
 function nomi() { var c = st.c; return { A: c.A === 'A' ? 'A' : 'A = ' + c.A, B: c.B === 'B' ? 'B' : 'B = ' + c.B }; }
 function calcola() {
  var c = st.c, m = daMasse(c, st.gA, st.gB); o = stato(c.PA, c.PB, m.x, st.D); o.x = m.x; o.nA = m.nA; o.nB = m.nB; o.max = 0; for (var k = 0; k <= 20; k++) o.max = Math.max(o.max, stato(c.PA, c.PB, k / 20, st.D).P); o.X = cicli(c.PA, c.PB, m.x, 8); folla(); letture();
 }
 function folla() { if (!geo.gas) return; if (!W) W = L.sciame({ specie: { A: { m: 40, r: 8 }, B: { m: 40, r: 8 } }, scala: 75 }); var N = Math.max(o.P > 0 ? 3 : 0, Math.round(46 * o.P / o.max)), a = Math.round(N * o.y); if (st.cop) { N = 0; a = 0; } W.imposta({ A: a, B: N - a }, geo.gas); }
 function palla(sp, X, Y, r, let0) { O.sfera(S.x, X, Y, r, sp === 'A' ? CA : CB); if (let0 !== false && r * S.k > 6.2) S.scrivi(sp, X, Y + 0.5, { a: 'center', b: 'middle', d: r * 1.35, p: 700, c: '#0a1024' }); }
 /* quale dei posti del liquido è di A: ordine fisso e sparso, così spostando x cambiano pochi posti */
 function chi(k, n, x) { return ((k * 0.6180339887 + 0.37) % 1) < x ? 'A' : 'B'; }
 function disegna(S) { S.fondo(); if (st.e === 'miscela') figMiscela(S); else figColonna(S); }
 function figMiscela(S) {
  var l = !S.stretta, x = S.x, b = l ? { x: 34, y: 62, w: 300, h: 318 } : { x: 10, y: 48, w: 186, h: 232 }, yl = b.y + b.h * 0.56, r = l ? 10.5 : 8, c = st.c, n = nomi(), cop = st.cop;
  // legenda
  palla('A', b.x + 10, 24, l ? 9 : 8); S.scrivi(n.A, b.x + 24, 28.5, { d: 13.5, p: 600 }); var wa = S.largo(n.A, { d: 13.5, p: 600 }); palla('B', b.x + 52 + wa, 24, l ? 9 : 8); S.scrivi(n.B, b.x + 66 + wa, 28.5, { d: 13.5, p: 600 });
  // recipiente chiuso
  x.save(); S.tondo(b.x, b.y, b.w, b.h, 16); x.fillStyle = 'rgba(130,165,255,.08)'; x.fill(); x.save(); x.clip(); x.fillStyle = 'rgba(96,160,240,.18)'; x.fillRect(b.x, yl, b.w, b.h);
  var dx = r * 2.06, dy = r * 1.82, nx = Math.floor((b.w - 8) / dx), ny = Math.floor((b.y + b.h - yl - 4) / dy), k = 0, i, j; var bordo = (b.w - nx * dx) / 2; for (j = 0; j < ny; j++) for (i = 0; i < nx - j % 2; i++, k++) palla(chi(k, nx * ny, o.x), b.x + bordo + dx / 2 + (i + (j % 2 ? 0.5 : 0)) * dx + Math.sin(S.t * 2.2 + k * 1.7) * 1.3, yl + r + 3 + j * dy + Math.cos(S.t * 2.6 + k * 2.3) * 1.2, r, l);
  x.restore(); S.tondo(b.x, b.y, b.w, b.h, 16); x.strokeStyle = 'rgba(190,210,255,.8)'; x.lineWidth = 3.5; x.stroke(); S.tondo(b.x + b.w * 0.28, b.y - 12, b.w * 0.44, 13, 5); x.fillStyle = '#8c9ac6'; x.fill(); x.restore();
  var q = { x0: b.x + 4, x1: b.x + b.w - 4, y0: b.y + 5, y1: yl - 2 }, nuovo = !geo.gas; if (!nuovo && Math.abs(geo.gas.x1 - q.x1) > 1 && W) W.riporta(geo.gas, q); geo.gas = q; if (nuovo) folla();
  if (W) W.p.forEach(function (p) { palla(p.sp, p.x, p.y, S.viva ? r * Math.min(1, 0.35 + p.eta * 3) : r, l); }); salti.forEach(function (s) { x.globalAlpha = 1 - s.t / 0.4; palla(s.sp, s.x, s.y + 18 * s.t / 0.4, r, false); x.globalAlpha = 1; });
  if (cop) S.scrivi('vapore: ?', b.x + b.w / 2, (b.y + yl) / 2, { a: 'center', d: 18, p: 700, c: C.mu });
  S.scrivi(l ? 'evaporano e tornano nel liquido alla stessa velocità' : 'evaporano quante ne tornano', b.x + b.w / 2, b.y + b.h + (l ? 24 : 22), { a: 'center', d: l ? 12.5 : 12, c: C.mu });
  // manometro
  var mm = l ? [430, 122, 54] : [312, 76, 32]; O.manometro(S, mm[0], mm[1], mm[2], cop ? 0 : o.P / L.passoComodo(o.max, 1), cop ? '?' : num(o.P) + ' ' + c.u, l ? 'pressione del vapore' : 'pressione');
  // forze tra le molecole
  var fx = l ? 384 : 0, fy = 252; if (l) { S.scrivi('forze tra le molecole', 430, fy, { a: 'center', d: 12.5, c: C.mu }); [['A', 'A', 0], ['B', 'B', 0], ['A', 'B', -st.D]].forEach(function (z, k) { var y = fy + 26 + k * 32, sp = cop && k === 2 && st.f.celaD ? 0 : L.limita(4 + z[2] * 2.2, 0.8, 9); S.riga(fx + 20, y, fx + 70, y, k < 2 || sp === 4 ? '#c8d4ff' : st.D > 0 ? '#ff9d9d' : '#a9f0c9', sp, st.D > 0 && k === 2 && !(cop && st.f.celaD) ? [6, 4] : null); palla(z[0], fx + 14, y, 11); palla(z[1], fx + 76, y, 11); }); if (cop && st.f.celaD) S.scrivi('?', fx + 45, fy + 26 + 64 - 8, { a: 'center', d: 15, p: 700, c: C.mu }); }
  // composizioni a confronto
  var X1 = l ? 548 : 234, X2 = l ? 686 : 332, bw = l ? 74 : 56, by = l ? 92 : 178, bh = l ? 250 : 112; geo.bar = { x: X1, y: by, w: bw, h: bh }; [[X1, o.x, l ? 'nel liquido' : 'liquido', 0], [X2, o.y, l ? 'nel vapore' : 'vapore', cop]].forEach(function (z) {
   S.scrivi(z[2], z[0] + bw / 2, by - 12, { a: 'center', d: 13.5, p: 700 }); x.save(); S.tondo(z[0], by, bw, bh, 8); x.clip(); if (z[3]) { x.fillStyle = 'rgba(159,180,255,.14)'; x.fillRect(z[0], by, bw, bh); } else { x.fillStyle = CB; x.fillRect(z[0], by, bw, bh); x.fillStyle = CA; x.fillRect(z[0], by + bh * (1 - z[1]), bw, bh * z[1]); x.fillStyle = '#0b1020'; x.fillRect(z[0], by + bh * (1 - z[1]) - 1, bw, 2); } x.restore(); S.x.strokeStyle = 'rgba(200,215,255,.5)'; S.x.lineWidth = 1.2; S.tondo(z[0], by, bw, bh, 8); S.x.stroke();
   if (z[3]) S.scrivi('?', z[0] + bw / 2, by + bh / 2, { a: 'center', b: 'middle', d: 30, p: 700, c: C.mu }); else { if (z[1] > 0.1) S.scrivi('A ' + dec(z[1] * 100, 0) + '%', z[0] + bw / 2, by + bh - bh * z[1] / 2, { a: 'center', b: 'middle', d: 14, p: 700, c: '#0a1024' }); if (z[1] < 0.9) S.scrivi('B ' + dec(100 - z[1] * 100, 0) + '%', z[0] + bw / 2, by + bh * (1 - z[1]) / 2, { a: 'center', b: 'middle', d: 14, p: 700, c: '#0a1024' }); }
   S.scrivi((z[0] === X1 ? 'x_{A} = ' : 'x′_{A} = ') + (z[3] ? '?' : num(z[1])), z[0] + bw / 2, by + bh + (l ? 24 : 20), { a: 'center', d: 13.5, p: 600 });
  }); if (!cop) S.riga(X1 + bw, by + bh * (1 - o.x), X2, by + bh * (1 - o.y), '#ffd24a', 1.6, [5, 4]);
 }
 function figColonna(S) {
  var l = !S.stretta, x = S.x, n = st.n, cx = l ? 214 : 108, w = l ? 184 : 124, yt = l ? 44 : 34, yb = l ? 330 : 236, cop = st.cop, X = o.X, nn = nomi(), th = Math.min(l ? 58 : 44, (yb - yt - 14) / Math.max(n, 1)), y0 = yb - th * n - 12;
  // pallone e fornello
  O.fornello(S, cx, l ? 390 : 290, l ? 120 : 90, 0.7, S.t); var R = l ? 42 : 31, fy = l ? 366 : 266; x.save(); x.beginPath(); x.arc(cx, fy, R, 0, 7); x.fillStyle = 'rgba(96,160,240,.16)'; x.fill(); x.strokeStyle = 'rgba(190,210,255,.8)'; x.lineWidth = 3; x.stroke(); x.restore();
  // colonna
  x.save(); x.fillStyle = 'rgba(130,165,255,.08)'; x.strokeStyle = 'rgba(190,210,255,.8)'; x.lineWidth = 3; S.tondo(cx - w / 2, y0, w, yb - y0, 10); x.fill(); x.stroke(); x.restore();
  function fila(X0, X1, y, r, xa, seme) { var m = Math.floor((X1 - X0) / (2 * r + 1)), k; for (k = 0; k < m; k++) palla(chi(k + seme * 13, m, xa), X0 + r + k * (X1 - X0 - 2 * r) / Math.max(1, m - 1), y + Math.sin(S.t * 3 + k * 1.9 + seme) * 1, r, false); }
  var rr = l ? 7 : 5.6; [-1, 0, 1].forEach(function (k) { var a = Math.sqrt(Math.max(0, R * R - Math.pow(k * rr * 2 + 8, 2))) - 6; fila(cx - a, cx + a, fy + 8 + k * rr * 2, rr, o.x, k + 1); });
  for (var k = 1; k <= n; k++) {
   var y = yb - th * k + th * 0.62; if (!cop) { x.save(); x.fillStyle = 'rgba(96,160,240,.22)'; x.fillRect(cx - w / 2 + 3, y - rr - 2, w - 6, 2 * rr + 5); x.restore(); fila(cx - w / 2 + 6, cx + w / 2 - 6, y, rr, X[k], k); } S.riga(cx - w / 2 + 2, y + rr + 4, cx + w / 2 - 2, y + rr + 4, 'rgba(200,215,255,.75)', 2.5, [9, 5]);
   S.scrivi((l ? 'piatto ' + k + ':  ' : '') + 'x_{A} = ' + (cop ? '?' : num(X[k])), cx + w / 2 + 12, y + 5, { d: 13.5, p: 600 });
  }
  S.scrivi((l ? 'pallone:  ' : '') + 'x_{A} = ' + num(o.x), cx + w / 2 + 12, fy + 6, { d: 13.5, p: 600 });
  // vapore che sale tra i piatti: più ricco di A del liquido da cui viene
  if (!cop) for (k = 0; k < (l ? 14 : 9); k++) { var z = (S.t * 0.16 + k / (l ? 14 : 9)) % 1, Y = yb - z * (yb - y0), ii = L.limita(Math.floor((yb - Y) / th) + 1, 1, 8), Xx = cx - w * 0.4 + ((k * 0.7548776662) % 1) * w * 0.8; x.globalAlpha = 0.75; palla(chi(k * 5, 14, X[Math.min(ii, n)] || o.y), Xx + Math.sin(S.t * 2 + k) * 4, Y, rr * 0.8, false); x.globalAlpha = 1; }
  // condensatore e raccolta
  var bx = l ? 520 : 302, byy = l ? 236 : 140, yp = Math.max(y0 - 12, 18); x.save(); x.strokeStyle = 'rgba(190,210,255,.8)'; x.lineWidth = l ? 12 : 9; x.beginPath(); x.moveTo(cx, y0 + 2); x.lineTo(cx, yp); x.lineTo(bx + 30, yp); x.lineTo(bx + 30, byy - 26); x.stroke(); x.strokeStyle = '#101a38'; x.lineWidth = l ? 7 : 5; x.stroke(); x.restore();
  var bw = l ? 104 : 74, bh = l ? 112 : 78, z1 = O.becher(S, { x: bx + 30 - bw / 2, y: byy, w: bw, h: bh, f: 0.72, col: [96, 160, 240], alfa: 0.25, t: S.t, agita: 0.05 }); if (!cop) for (k = 0; k < 4; k++) fila(z1.x0 + 5, z1.x1 - 5, z1.y1 - rr - 3 - k * rr * 2.1, rr, X[n], k + 3); if (S.viva && !cop) { var g0 = (S.t * 0.9) % 1; palla(chi(Math.floor(S.t * 0.9) * 7, 14, X[n]), bx + 30, byy - 24 + g0 * 50, rr * 0.8, false); }
  S.scrivi('si raccoglie', bx + 30, byy + bh + 22, { a: 'center', d: 13, c: C.mu }); S.scrivi('x_{A} = ' + (cop ? '?' : num(X[n])), bx + 30, byy + bh + 42, { a: 'center', d: 15, p: 700, c: C.s });
  if (l) { palla('A', 624, 72, 9); S.scrivi(nn.A, 640, 76.5, { d: 13.5, p: 600 }); palla('B', 624, 98, 9); S.scrivi(nn.B, 640, 102.5, { d: 13.5, p: 600 }); if (!cop) { S.scrivi('P°_{A}/P°_{B} = ' + num(st.c.PA / st.c.PB), 640, 130, { d: 13.5, p: 600 }); S.scrivi('ogni piatto moltiplica', 624, 160, { d: 12.5, c: C.mu }); S.scrivi('x_{A}/x_{B} per questo', 624, 178, { d: 12.5, c: C.mu }); } } else { palla('A', 248, 296, 7); S.scrivi(st.c.A, 260, 300, { d: 12.5, p: 600 }); palla('B', 248, 318, 7); S.scrivi(st.c.B, 260, 322, { d: 12.5, p: 600 }); }
 }

 S = L.scena({ nome: 'Miscela di due liquidi e il suo vapore', file: 'raoult', larga: [820, 440], stretta: [420, 344], animata: true, riserva: 78, disegna: disegna,
  descrivi: function () { if (st.cop) return 'Risultato coperto: rispondi alla domanda.'; return st.e === 'miscela' ? 'Nel liquido ' + dec(o.x * 100, 0) + ' per cento di ' + st.c.A + ', nel vapore ' + dec(o.y * 100, 0) + ' per cento. Pressione ' + num(o.P) + ' ' + st.c.u + '.' : 'Colonna con ' + st.n + ' piatti: da ' + dec(o.x * 100, 0) + ' per cento di ' + st.c.A + ' nel pallone a ' + dec(o.X[st.n] * 100, 1) + ' per cento in cima.'; },
  maniglie: function () { if (st.e !== 'miscela' || !geo.bar || st.f.x || st.cop) return []; var b = geo.bar; return [{ id: 'x', nome: 'Composizione del liquido', x: b.x, y: b.y + b.h * (1 - o.x), r: 24, segno: 10, verso: 'y', cursore: 'ns-resize', dentro: function (X, Y) { return X > b.x - 14 && X < b.x + b.w + 6 && Y > b.y - 10 && Y < b.y + b.h + 10; }, muovi: function (X, Y) { metteX(1 - (Y - b.y) / b.h); }, passo: function (dx, dy, big) { metteX(o.x + (dx - dy) * (big ? 0.1 : 0.01)); }, valore: function () { return 'x di A ' + dec(o.x, 2); } }]; },
  daCapo: function () { if (B.modoOra !== 'esplora') { B.modo(B.modoOra); return; } st.D = st.c.D || 0; metteX(0.5); comandi(); },
  passo: function (dt) {
   salti = salti.filter(function (s) { s.t += dt; return s.t < 0.4; }); if (st.e !== 'miscela' || !W) return; W.passo(dt, geo.gas, 'gas');
   W.p.forEach(function (p) { if (p.y > geo.gas.y1 - p.r - 0.6 && p.uy < 0 && Math.random() < 0.7) { salti.push({ sp: p.sp, x: p.x, y: p.y, t: 0 }); p.x = geo.gas.x0 + 12 + Math.random() * (geo.gas.x1 - geo.gas.x0 - 24); p.eta = 0; } });
  } });
 B.sx.appendChild(S.el);
 var R1 = L.letture([{ id: 'a', nome: 'x_A' }, { id: 'b', nome: 'x_B' }, { id: 'c', nome: 'P_A' }, { id: 'd', nome: 'P_B' }, { id: 'e', nome: 'P' }, { id: 'f', nome: 'x′_A' }]); B.sx.appendChild(R1.el);
 function letture() {
  var c = st.cop, u = st.c.u, V = st.e === 'miscela' ? [['x_A (liquido)', st.f.celaX && c ? null : num(o.x)], ['x_B (liquido)', st.f.celaX && c ? null : num(1 - o.x)], ['P_A', c ? null : num(o.pA), u], ['P_B', c ? null : num(o.pB), u], ['P totale', c ? null : num(o.P), u], ['x′_A (vapore)', c ? null : num(o.y)]] : [['x_A nel pallone', num(o.x)], ['P°_A/P°_B', c ? null : num(st.c.PA / st.c.PB)], ['Piatti', st.f.celaN && c ? null : String(st.n)], ['x_A/x_B in cima', c ? null : num(o.X[st.n] / (1 - o.X[st.n]))], ['x_A in cima', c ? null : num(o.X[st.n])], ['x_B in cima', c ? null : num(1 - o.X[st.n])]];
  'abcdef'.split('').forEach(function (k, i) { R1.nome(k, V[i][0]); R1.metti(k, V[i][1], '', V[i][2] || ''); });
 }

 /* ----- grafico ----- */
 G = L.grafico({ nome: 'pressione di vapore e composizione', alto: 216, x: { nome: 'x', min: 0, max: 1 }, y: { nome: 'P' }, serie: [], onx: function (v) { if (!st.cop && !st.f.x) metteX(v); } });
 var pannG = L.gruppo(null, [G.el]), metodoEl = h('div');
 function grafico() {
  var c = st.c, cop = st.cop, i, V = [], T = [], K = [], gr = '#8d99c4';
  if (st.e === 'miscela') {
   for (i = 0; i <= 60; i++) { var s = stato(c.PA, c.PB, i / 60, st.D); T.push([i / 60, s.P]); V.push([s.y, s.P]); K.push([[i / 60, s.pA], [i / 60, s.pB]]); }
   var Se = [{ id: 'A', nome: 'P_A', breve: 'P_A', colore: CA, punti: K.map(function (q) { return q[0]; }) }, { id: 'B', nome: 'P_B', breve: '', colore: CB, punti: K.map(function (q) { return q[1]; }) }, { id: 'T', nome: 'P totale (x = liquido)', breve: '', colore: L.SERIE[2], tratto: [], punti: T }, { id: 'V', nome: 'P totale (x = vapore)', breve: '', colore: L.SERIE[3], tratto: [7, 4], punti: V }];
   if (st.D && !cop) Se.push({ id: 'R', nome: 'P secondo Raoult', breve: '', colore: gr, tratto: [2, 3], punti: [[0, c.PB], [1, c.PA]] });
   G.metti({ x: { nome: 'frazione molare di ' + (c.A === 'A' ? 'A' : 'A (' + c.A + ')'), min: 0, max: 1 }, y: { nome: 'P', unita: c.u }, serie: cop ? [] : Se, segni: [], punti: cop ? [] : [{ x: o.x, y: o.P, nome: 'liquido' }, { x: o.y, y: o.P, nome: 'vapore', vuoto: true }] });
  } else {
   for (i = 0; i <= 60; i++) V.push([i / 60, stato(c.PA, c.PB, i / 60, 0).y]); T = [[o.x, 0], [o.x, o.X[1]]]; for (i = 1; i <= st.n; i++) { T.push([o.X[i - 1], o.X[i]]); T.push([o.X[i], o.X[i]]); if (i < st.n) T.push([o.X[i], o.X[i + 1]]); } if (!st.n) T = [];
   G.metti({ x: { nome: 'x_A nel liquido', min: 0, max: 1 }, y: { nome: 'x′_A nel vapore', min: 0, max: 1 }, serie: cop ? [] : [{ id: 'e', nome: 'vapore in equilibrio', breve: '', colore: L.SERIE[2], tratto: [], punti: V }, { id: 'd', nome: 'vapore = liquido', breve: '', colore: gr, tratto: [2, 3], punti: [[0, 0], [1, 1]] }, { id: 's', nome: 'i piatti, uno scalino per ciclo', breve: '', colore: L.SERIE[3], tratto: [], punti: T }], segni: [], punti: cop ? [] : [{ x: o.X[st.n], y: o.X[st.n], nome: 'in cima' }] });
  }
  if (B.modoOra === 'esplora') L.passi(metodoEl, st.e === 'miscela' ? metodo(c, st.gA, st.gB, st.D) : metodoCicli(c, o.x, st.n));
 }
 function aggiorna() { calcola(); grafico(); S.ridisegna(); }
 function metteX(v) { v = L.limita(v, 0.01, 0.99); var c = st.c, n = st.gA / c.MA + st.gB / c.MB; st.gA = n * v * c.MA; st.gB = n * (1 - v) * c.MB; if (cX) cX.metti(parseFloat(v.toFixed(3))); if (cA) { cA.metti(parseFloat(st.gA.toPrecision(3))); cB.metti(parseFloat(st.gB.toPrecision(3))); } aggiorna(); S.tocca(); }
 function metteD(f) { st.D = -1.8 * f; if (cD) cD.metti(f); aggiorna(); S.tocca(); }
 function metteM(m) { st.c.MA = m; if (cM) cM.metti(parseFloat(m.toPrecision(4))); aggiorna(); S.tocca(); }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), cX, cA, cB, cD, cM, pE = L.scelta({ nome: 'Esperimento', riga: true, opzioni: [['miscela', 'Liquido e vapore'], ['distilla', 'Distillazione']], val: 'miscela', onch: function (e) { st.compito = null; vai(e, { c: st.c.id, x: o.x, D: e === 'distilla' ? 0 : st.D, n: st.n }); } });
 function vai(e, q) {
  var c0 = coppia(q.c) || coppia('2a'), c = {}; for (var k in c0) c[k] = c0[k]; if (q.PA) { c.PA = q.PA; c.PB = q.PB; } if (q.MA) c.MA = q.MA; st.e = e; pE.metti(e); st.c = c; st.D = e === 'distilla' ? 0 : q.D === undefined ? c.D || 0 : q.D; if (q.n !== undefined) st.n = q.n; geo.gas = null; W = null; salti = [];
  if (q.gA) { st.gA = q.gA; st.gB = q.gB; } else { var x = q.x === undefined ? 0.5 : q.x; st.gA = x * c.MA; st.gB = (1 - x) * c.MB; } comandi(); aggiorna();
 }
 function apri(v) { if (v.slice(0, 2) === 'c:') { var c = COMPITI.filter(function (q) { return q.id === v.slice(2); })[0]; st.compito = c; vai(c.e, c); } else { st.compito = null; vai(st.e, { c: v, x: o.x, n: st.n }); } S.tocca(); }
 function lf(v) { return Math.abs(v) < 0.03 ? 'uguali: soluzione ideale' : (Math.abs(v) > 0.6 ? 'molto ' : '') + (v < 0 ? 'più deboli' : 'più forti'); }
 function comandi() {
  boxC.innerHTML = ''; cX = cA = cB = cD = cM = null; var f = st.f, A = [], c = st.c, m = daMasse(c, st.gA, st.gB), di = st.e === 'distilla';
  if (!f.exp) A.push(pE.el); if (!f.coppia) A.push(L.menu({ nome: 'Miscela', opzioni: [{ gruppo: 'Libera', opzioni: COPPIE.map(function (q) { return [q.id, q.A === 'A' ? 'A e B, con P°A = 2 P°B' : q.A + ' e ' + q.B]; }) }, { gruppo: 'Dati di un compito', opzioni: COMPITI.map(function (q) { return ['c:' + q.id, q.nome]; }) }], val: st.compito ? 'c:' + st.compito.id : c.id, onch: apri }).el);
  if (st.compito || (c.nota && !f.exp)) A.push(h('p', { class: 'lb-nt', text: st.compito ? st.compito.prova : c.nota }));
  if (!f.x) { cX = L.cursore({ nome: 'x_A nel ' + (di ? 'pallone' : 'liquido'), min: 0.01, max: 0.99, passo: 0.01, val: parseFloat(m.x.toFixed(3)), dec: 2, numero: true, onch: metteX }); A.push(cX.el); }
  if (di && !f.n) A.push(L.cursore({ nome: 'Piatti (cicli)', min: 0, max: 8, passo: 1, val: st.n, dec: 0, onch: function (v) { st.n = Math.round(v); aggiorna(); S.tocca(); } }).el);
  if (!di && !f.D) { cD = L.cursore({ nome: 'Forze A–B', min: -1, max: 1, passo: 0.05, val: -st.D / 1.8, testo: lf, onch: function (v) { metteD(Math.abs(v) < 0.03 ? 0 : v); } }); A.push(cD.el); }
  if (c.ignoto && !f.M) { cM = L.cursore({ nome: 'Massa molare del liquido ignoto', min: 15, max: 120, val: c.MA, unita: 'g/mol', numero: true, due: true, onch: metteM }); A.push(cM.el); }
  boxC.appendChild(L.gruppo(null, A));
  if (!di && !f.masse) { cA = L.cursore({ nome: c.A === 'A' ? 'A' : c.A.charAt(0).toUpperCase() + c.A.slice(1), min: 0.5, max: Math.max(150, st.gA * 1.5), val: parseFloat(st.gA.toPrecision(3)), unita: 'g', numero: true, onch: function (v) { st.gA = v; dopoMassa(); } }); cB = L.cursore({ nome: c.B === 'B' ? 'B' : c.B.charAt(0).toUpperCase() + c.B.slice(1), min: 0.5, max: Math.max(150, st.gB * 1.5), val: parseFloat(st.gB.toPrecision(3)), unita: 'g', numero: true, onch: function (v) { st.gB = v; dopoMassa(); } }); boxC.appendChild(L.gruppo('Parti dalle masse', [cA.el, cB.el], { chiuso: !(st.compito && st.compito.gA) })); }
  boxC.appendChild(pannG); if (f.metodo) return; boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl], { chiuso: false }));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: di ? 'Ogni piatto raccoglie il vapore del piatto sotto e lo fa rievaporare: è un <b>ciclo</b>. Nel grafico è uno scalino, dalla curva del vapore alla diagonale e di nuovo su. Più le due tensioni di vapore sono vicine, più gli scalini sono piccoli e più piatti servono. Come nelle slide, i cicli sono a temperatura costante; in una colonna vera la temperatura scende salendo.' : 'Le palline del vapore sono in proporzione alle pressioni parziali. Nel grafico, alla stessa altezza (stessa pressione), il punto pieno è la composizione del liquido e quello vuoto quella del vapore: la distanza tra i due è quanto si guadagna evaporando una volta.' }), h('p', { class: 'lb-nt', text: di ? '' : 'Le forze A–B seguono un modello semplice a un parametro: giusto per il verso della deviazione, non per i valori veri di una miscela.' })], { chiuso: true }));
 }
 function dopoMassa() { var m = daMasse(st.c, st.gA, st.gB); if (cX) cX.metti(parseFloat(m.x.toFixed(3))); aggiorna(); S.tocca(); }

 /* ----- modi ----- */
 function prepara(e, q, f) { return function () { st.f = f; f.exp = f.metodo = f.coppia = 1; st.compito = null; vai(e, q); S.fermata = false; }; }
 var SFIDE = [
  { nome: 'Vapore metà e metà', testo: 'Benzene (P° = 95,1 torr) e toluene (P° = 28,4 torr). Scegli il <b>liquido</b> che dà un <b>vapore metà e metà</b> (margine 0,01).', prepara: prepara('miscela', { c: 'bt', x: 0.5 }, { D: 1, masse: 1 }), verifica: function () { return { ok: Math.abs(o.y - 0.5) <= 0.01, testo: 'Con x_A = ' + num(o.x) + ' nel vapore c’è ' + num(o.y) + ' di benzene.' }; }, aiuto: 'Serve P_A = P_B, cioè x_A·95,1 = (1 − x_A)·28,4.', mostra: function () { metteX(28.4 / 123.5); }, spiega: 'x_A = 28,4/(95,1 + 28,4) = 0,230: il liquido deve avere molto più toluene, che evapora meno.' },
  { nome: 'Liquido ignoto', testo: 'Problema 5.7: 24,5 g di un liquido ignoto e 80 g d’acqua hanno <b>P = 3,95 kPa</b>. Trova la <b>massa molare</b> (margine 3%).', prepara: prepara('miscela', { c: 'ha', gA: 24.5, gB: 80, MA: 60 }, { D: 1, masse: 1, x: 1 }), verifica: function () { return { ok: Math.abs(st.c.MA / 27.59 - 1) <= 0.03, testo: 'Con M = ' + num(st.c.MA) + ' g/mol la pressione sarebbe ' + num(o.P) + ' kPa.' }; }, aiuto: 'x(ignoto) = (3,95 − 3,15)/(7,95 − 3,15). Poi le moli d’acqua: 80/18,015.', mostra: function () { metteM(27.59); }, spiega: 'x = 0,80/4,80 = 0,1667, n = 4,441·0,1667/0,8333 = 0,888 mol, M = 24,5/0,888 = 27,6 g/mol.' },
  { nome: 'Pressione su misura', testo: 'Benzene e toluene: porta la <b>pressione totale a 50,0 torr</b> (margine 0,5).', prepara: prepara('miscela', { c: 'bt', x: 0.7 }, { D: 1, masse: 1 }), verifica: function () { return { ok: Math.abs(o.P - 50) <= 0.5, testo: 'Adesso P = ' + num(o.P) + ' torr.' }; }, aiuto: 'P = x_A(95,1 − 28,4) + 28,4.', mostra: function () { metteX(21.6 / 66.7); }, spiega: 'x_A = (50,0 − 28,4)/(95,1 − 28,4) = 0,324.' },
  { nome: 'Purezza 99%', testo: 'Liquido metà e metà, con P°A = 2 P°B. Usa il <b>minimo numero di piatti</b> per avere in cima <b>almeno 0,99</b> di A.', prepara: prepara('distilla', { c: '2a', x: 0.5, n: 1 }, { x: 1 }), verifica: function () { var ok = o.X[st.n] >= 0.99; return { ok: st.n === 7, testo: 'Con ' + st.n + (st.n === 1 ? ' piatto' : ' piatti') + ' in cima c’è ' + num(o.X[st.n], 4) + (ok && st.n > 7 ? ': basta anche con uno di meno.' : '.') }; }, aiuto: 'Il rapporto x_A/x_B parte da 1 e raddoppia a ogni piatto: deve arrivare a 99.', mostra: function () { st.n = 7; comandi(); aggiorna(); S.tocca(); }, spiega: '2⁶ = 64 dà 0,985, 2⁷ = 128 dà 0,992: servono 7 piatti.' },
  { nome: 'Da dove si parte', testo: 'P°A = 2 P°B e <b>3 piatti</b>. Quale liquido nel pallone dà in cima <b>x_A = 0,90</b>? (margine 0,005)', prepara: prepara('distilla', { c: '2a', x: 0.2, n: 3 }, { n: 1 }), verifica: function () { return { ok: Math.abs(o.X[3] - 0.9) <= 0.005, testo: 'Partendo da ' + num(o.x) + ' in cima c’è ' + num(o.X[3]) + '.' }; }, aiuto: 'Tre piatti moltiplicano x_A/x_B per 8, e in cima il rapporto deve essere 9.', mostra: function () { metteX(9 / 17); }, spiega: 'All’inizio x_A/x_B = 9/8, quindi x_A = 9/17 = 0,529.' },
  { nome: 'Fuori dalla legge', testo: 'Acetone e cloroformio, metà e metà: si misura una pressione <b>più bassa del 20%</b> di quella di Raoult. Regola le <b>forze A–B</b> (margine 1 punto).', prepara: prepara('miscela', { c: 'ac', x: 0.5, D: 0 }, { x: 1, masse: 1 }), verifica: function () { var d = (o.P / o.ideale - 1) * 100; return { ok: Math.abs(d + 20) <= 1, testo: 'Adesso P è ' + (Math.abs(d) < 0.05 ? 'proprio quella di Raoult.' : dec(Math.abs(d), 1) + '% più ' + (d > 0 ? 'alta' : 'bassa') + ' di quella di Raoult.') }; }, aiuto: 'Pressione più bassa vuol dire molecole trattenute di più.', mostra: function () { metteD(0.5); }, spiega: 'Forze A–B più forti: le molecole scappano meno, la pressione scende sotto la retta (deviazione negativa) e la miscela bolle a temperatura più alta.' }
 ];
 var modi = L.guida(B, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.f = {}; st.compito = null; }, esplora: function () { vai('miscela', { c: 'bt', x: 0.5 }); },
  copri: function (q) { st.cop = true; st.f = { exp: 1, coppia: 1, metodo: 1, x: 1, D: 1, masse: 1, n: 1, M: 1, celaX: /^(x|masse|ignoto)$/.test(q.tipo), celaN: q.tipo === 'quanti', celaD: /^(Teb|misurata)$/.test(q.tipo) }; vai(q.e, { c: q.c, PA: q.PA, PB: q.PB, x: q.x, D: q.D || 0, n: q.tipo === 'quanti' ? 0 : q.n, gA: q.gA, gB: q.gB, MA: q.MA }); if (/^(x|masse|ignoto)$/.test(q.tipo)) geo.nasc = 1; boxC.innerHTML = ''; },
  scopri: function (q) { st.cop = false; if (q.n !== undefined) st.n = Math.min(8, q.n); boxC.appendChild(pannG); aggiorna(); S.fermata = false; S.tocca(); } });
 B.dx.appendChild(boxC); var c0 = dati && COMPITI.filter(function (c) { return c.id === dati; })[0]; if (c0) { st.compito = c0; vai(c0.e, c0); } else vai('miscela', { c: 'bt', x: 0.5 });
 return { S: S, st: st, B: B };
}

g.B5LAB = g.B5LAB || {};
g.B5LAB.raoult = { mount: mount, _core: { COPPIE: COPPIE, coppia: coppia, COMPITI: COMPITI, stato: stato, daMasse: daMasse, cicli: cicli, quanti: quanti, metodo: metodo, metodoCicli: metodoCicli, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B5LAB.raoult;
})(typeof window !== 'undefined' ? window : globalThis);
