/* Test della base comune dei laboratori (js/lab): numeri, tacche dei grafici, interpolazione, particelle che si conservano. */
require('../js/lab/lab.js'); require('../js/lab/grafico.js'); require('../js/lab/oggetti.js'); require('../js/lab/particelle.js');
var ok = 0, ko = 0, L = Lab, K = Lab._core;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
/* numeri scritti */
[[0, '0'], [5, '5,00'], [0.123456, '0,123'], [99.99, '100'], [99999, '1,00·10⁵'], [12345, '12300'], [-2.5, '−2,50'], [1.234e-5, '1,23·10⁻⁵'], [0.001, '0,00100'], [0.0009996, '0,00100'], [0.000999, '9,99·10⁻⁴'], [6.02214e23, '6,02·10²³'], [NaN, '–'], [Infinity, '∞']].forEach(function (c) { t('num(' + c[0] + ') = ' + c[1], L.num(c[0]) === c[1], L.num(c[0])); });
t('num: niente «,» in fondo e 4 cifre', L.num(730, 4) === '730,0' && L.num(1e4, 1) === '10000', L.num(730, 4) + ' ' + L.num(1e4, 1));
t('dec: zero senza segno meno', L.dec(-0.001, 2) === '0,00' && L.dec(-1.5, 1) === '−1,5');
[['1,2·10⁻⁵', 1.2e-5], ['1.2e-5', 1.2e-5], ['2,5·10^-3', 2.5e-3], ['2,5*10^-3', 2.5e-3], ['2.5x10^(-3)', 2.5e-3], ['10^-3', 1e-3], ['-0,5', -0.5], ['−0,5', -0.5], ['3/4', 0.75], ['1.234,5', 1234.5], ['1,0E3', 1000], [' 12 ', 12], ['6,022·10²³', 6.022e23]].forEach(function (c) { t('leggiNumero «' + c[0] + '»', Math.abs(L.leggiNumero(c[0]) - c[1]) <= 1e-12 * Math.abs(c[1]), L.leggiNumero(c[0])); });
['abc', '', '1,2,3', '1/', '--2', '5 mol'].forEach(function (c) { t('leggiNumero rifiuta «' + c + '»', isNaN(L.leggiNumero(c))); });
/* andata e ritorno: quello che si scrive si rilegge uguale (a parità di cifre) */
(function () { var male = 0, s = 7; for (var i = 0; i < 600; i++) { s = (s * 16807) % 2147483647; var u = s / 2147483647; s = (s * 16807) % 2147483647; var x = (0.1 + 0.9 * u) * Math.pow(10, Math.round((s / 2147483647) * 40 - 20)) * (i % 2 ? -1 : 1), y = L.leggiNumero(L.num(x, 6)); if (!(Math.abs(y - x) <= 6e-6 * Math.abs(x))) male++; } t('num → leggiNumero su 600 numeri', male === 0, male); })();
/* pedici ed esponenti per il canvas */
t('pezzi: x_1^{2} m_A', JSON.stringify(K.pezzi('x_1^{2} m_A')) === JSON.stringify([{ t: 'x', l: 0 }, { t: '1', l: -1 }, { t: '2', l: 1 }, { t: ' m', l: 0 }, { t: 'A', l: -1 }]), JSON.stringify(K.pezzi('x_1^{2} m_A')));
/* tacche degli assi: passo 1, 2 o 5 × 10^k, dentro l'intervallo, equidistanti */
[[0, 1, 5], [0, 60, 6], [0.2, 0.9, 5], [-3, 7, 6], [0, 1e-4, 4], [0, 3.7e6, 5], [273, 373, 5]].forEach(function (c) {
 var q = K.tacche(c[0], c[1], c[2]), p = q.v[1] - q.v[0], m = p / Math.pow(10, Math.floor(Math.log10(p) + 1e-9));
 t('tacche ' + c.join(', '), q.v.length >= 2 && q.v.length <= 2.6 * c[2] && [1, 2, 5, 10].some(function (k) { return Math.abs(m - k) < 1e-6; }) && q.v.every(function (v, i) { return v >= c[0] - p * 1e-6 && v <= c[1] + p * 1e-6 && (!i || Math.abs(v - q.v[i - 1] - p) < p * 1e-6); }) && q.t.every(function (s, i) { return Math.abs(L.leggiNumero(s) * Math.pow(10, q.fattore) - q.v[i]) < p * 0.02; }), q.t.join(' ') + (q.fattore ? ' ×10^' + q.fattore : ''));
});
var lg = K.tacche(1e-8, 1, 5, true); t('tacche logaritmiche', lg.v.every(function (v) { return Math.abs(Math.log10(v) - Math.round(Math.log10(v))) < 1e-9; }) && lg.v.length <= 6, lg.t.join(' '));
/* valori letti sul grafico */
var P = { punti: [[0, 0], [1, 2], [3, 6], [4, 0]] }; t('valore: interpolazione', K.valore(P, 0.5) === 1 && K.valore(P, 2) === 4 && K.valore(P, 3.5) === 3 && isNaN(K.valore(P, 5)) && K.valore(P, 4) === 0);
t('valore: salto verticale', K.valore({ punti: [[0, 1], [2, 1], [2, 5], [3, 5]] }, 2.5) === 5 && K.valore({ punti: [[0, 1], [2, 1], [2, 5], [3, 5]] }, 1.9) === 1);
var e = K.estremi([{ punti: [[0, 2], [1, 8], [9, 100]] }], 0, 5, false, {}); t('estremi: solo i punti visibili, da zero', e[0] === 0 && e[1] > 8 && e[1] < 9.5, e.join(' '));
e = K.estremi([{ punti: [[0, 3e-4], [1, 0.02]] }], 0, 5, false, { log: true }); t('estremi: decadi intere sull’asse logaritmico', Math.abs(e[0] - 1e-4) < 1e-12 && Math.abs(e[1] - 0.1) < 1e-9, e.join(' '));
t('colori delle serie tutti diversi, tratteggi pure', L.SERIE.filter(function (c, i) { return L.SERIE.indexOf(c) === i; }).length === 8 && L.TRATTI.map(String).filter(function (c, i, a) { return a.indexOf(c) === i; }).length === 8);
/* particelle */
var seme = 12345; function rnd() { seme = (seme * 16807) % 2147483647; return seme / 2147483647; }
var W = L.sciame({ specie: { A: { m: 2, r: 4 }, B: { m: 32, r: 6 }, C: { m: 34, r: 7 } }, rnd: rnd }), B = { x0: 0, x1: 200, y0: 0, y1: 100 };
W.imposta({ A: 40, B: 30 }, B); t('imposta mette i conti giusti', W.conta('A') === 40 && W.conta('B') === 30 && W.p.length === 70);
for (var i = 0; i < 12; i++) W.converti({ A: 2, B: 1 }, { C: 1 }, B); var c = W.conti(); t('converti conserva il conto: 12 volte 2A + B → C', c.A === 16 && c.B === 18 && c.C === 12, JSON.stringify(c));
W.imposta({ A: 1, B: 5, C: 12 }, B); t('converti non fa nulla se manca una particella', W.converti({ A: 2, B: 1 }, { C: 1 }, B) === false && W.p.length === 18);
for (i = 0; i < 2000; i++) W.passo(0.02, B, i < 1000 ? 'gas' : 'liquido'); t('nessuna particella esce dal recipiente', W.p.every(function (p) { return p.x >= B.x0 && p.x <= B.x1 && p.y >= B.y0 && p.y <= B.y1 && isFinite(p.vx); }));
var B2 = { x0: 10, x1: 60, y0: 50, y1: 70 }; W.riporta(B, B2); t('riporta: tutte nel nuovo riquadro', W.p.every(function (p) { return p.x >= 10 && p.x <= 60 && p.y >= 50 && p.y <= 70; }));
W.T = 600; var v1 = W.vel('B'); W.T = 300; t('velocità ∝ √(T/M)', Math.abs(v1 / W.vel('B') - Math.SQRT2) < 1e-12 && Math.abs(W.vel('A') / W.vel('B') - 4) < 1e-12);
console.log('\n' + ok + ' superati, ' + ko + ' falliti'); process.exitCode = ko ? 1 : 0;
