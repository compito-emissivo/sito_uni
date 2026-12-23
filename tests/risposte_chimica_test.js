/* Risposte svolte di chimica (materie/chimica/b<N>/risposte.js): copertura completa e numeri ricalcolati qui, con formule scritte a parte.
 * Più un controllo su tutte le materie: nessuna spiegazione deve chiamare sbagliata la lettera giusta. */
global.window = global;
var fs = require('fs'), path = require('path'), vm = require('vm'), R0 = path.join(__dirname, '..');
fs.readFileSync(path.join(R0, 'index.html'), 'utf8').replace(/src="([^"]+)"/g, function (m, s) { if (/^materie|registro/.test(s)) vm.runInThisContext(fs.readFileSync(path.join(R0, s), 'utf8'), s); });
var ok = 0, ko = 0;
function t(n, c, x) { if (c) ok++; else { ko++; console.log('FAIL ' + n + (x !== undefined ? ' → ' + x : '')); } }
var RI = {}, B = SITO.byMateria.chimica.blocchi;
B.forEach(function (b) { for (var k in b.risposte) RI[k] = b.risposte[k]; });

B.forEach(function (b) {
 var a = Object.keys(b.testi).filter(function (i) { return !b.risposte[i]; }), q = Object.keys(b.quesiti).filter(function (i) { return !b.quesiti[i].f && !b.risposte[i]; });
 t(b.id + ': ogni domanda aperta ha la risposta svolta', !a.length, a.join(' '));
 t(b.id + ': ogni quiz ha la spiegazione', !q.length, q.join(' '));
 Object.keys(b.risposte).forEach(function (k) { if (/<[a-z\/]|undefined|NaN|\d-\d|e-\d/.test(b.risposte[k])) t(k + ': testo pulito', false, b.risposte[k].slice(0, 80)); });
});

/* c(id, 'numero scritto', valore calcolato): il numero compare nella risposta ed è il valore arrotondato a quelle cifre (o al più a una unità sull'ultima) */
var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function leggi(s) {
 var m = /^([−-]?[\d,]+)(?:·10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$/.exec(s), e = 0, d = (m[1].split(',')[1] || '').length;
 if (m[2]) e = +m[2].replace('⁻', '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (x) { return SUP.indexOf(x); });
 return { v: +m[1].replace('−', '-').replace(',', '.') * Math.pow(10, e), u: Math.pow(10, e - d) };
}
function c(id, s, v) { var n = leggi(s); t(id + ': ' + s, RI[id] && RI[id].indexOf(s) >= 0 && Math.abs(n.v - v) <= 0.55 * n.u, v); }

var H = 1.008, C = 12.011, N = 14.007, O = 15.999, Na = 22.990, Mg = 24.305, Al = 26.982, S = 32.06, Cl = 35.45, K = 39.098, Fe = 55.845, Cu = 63.546, NA = 6.02214e23;
var W = 2 * H + O, CO2 = C + 2 * O, M = Fe + 3 * Cl, n = 15 / M;
c('b1-P1.1a', '34,43', 100 * Fe / M); c('b1-P1.1a', '65,57', 300 * Cl / M); c('b1-P1.1a', '1,904', 3 * Cl / Fe);
c('b1-P1.1b', '0,0925', n); c('b1-P1.1b', '0,277', 3 * n); c('b1-P1.1c', '5,57·10²²', n * NA); c('b1-P1.1c', '1,67·10²³', 3 * n * NA);
M = 4 * K + Fe + 6 * (C + N);
c('b1-P1.2a', '368,35', M); c('b1-P1.2a', '42,46', 400 * K / M); c('b1-P1.2a', '15,16', 100 * Fe / M); c('b1-P1.2a', '19,56', 600 * C / M); c('b1-P1.2a', '22,82', 600 * N / M);
c('b1-P1.2b', '4,55', 30 * Fe / M); c('b1-P1.2c', '23,6', 10 * M / (4 * K));
c('b1-P1.3a', '2,172', 30.43 / N); c('b1-P1.3a', '4,348', 69.57 / O); c('b1-P1.3b', '46,0', N + 2 * O);
// ossidi di ferro: bisezione sulla massa di FeO, senza usare la formula risolutiva del testo
function bis(f, a, b) { for (var i = 0; i < 200; i++) { var m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return a; }
var x = bis(function (x) { return x / (Fe + O) * Fe + (2.31 - x) / (2 * Fe + 3 * O) * 2 * Fe - 1.67; }, 0, 2.31);
c('b1-P1.4a', '0,697', x); c('b1-P1.4a', '1,613', 2.31 - x); c('b1-P1.4a', '30,2', 100 * x / 2.31); c('b1-P1.4a', '69,8', 100 - 100 * x / 2.31);
c('b1-P1.4b', '0,72', W * (x / (Fe + O) + 3 * (2.31 - x) / (2 * Fe + 3 * O)));
x = bis(function (x) { return x * Cl / (Na + Cl) + (100 - x) * 2 * Cl / (Mg + 2 * Cl) - 63.20; }, 0, 100); c('b1-P1.5', '81,6', x); c('b1-P1.5', '18,4', 100 - x);
function comb(m, co2, h2o) { var a = co2 / CO2, h = 2 * h2o / W; return [a, h, (m - a * C - h * H) / O]; }
var z = comb(0.424, 0.621, 0.254); c('b1-P1.6', '0,01411', z[0]); c('b1-P1.6', '0,0282', z[1]); c('b1-P1.6', '0,01413', z[2]); t('P1.6: C₂H₄O₂', z.map(function (v) { return Math.round(60 * v / 0.424); }).join() === '2,4,2');
z = comb(0.5, 0.733, 0.3); c('b1-P1.9a', '0,01666', z[0]); c('b1-P1.9a', '0,0333', z[1]); c('b1-P1.9a', '0,01665', z[2]); t('P1.9: C₆H₁₂O₆', z.map(function (v) { return Math.round(180 * v / 0.5); }).join() === '6,12,6');
c('b1-P1.7a', '1,35', 2.5 * 4 * 0.05 * 2.70); c('b1-P1.7b', '0,0500', 1.35 / Al); c('b1-P1.7b', '3,01·10²²', 1.35 / Al * NA); c('b1-P1.7c', '4,48·10⁻²³', Al / NA);
c('b1-P1.8a', '0,0999', 1.8 / W); c('b1-P1.8a', '0,01999', 3.19 / (Cu + S + 4 * O)); c('b1-P1.8a', '5,00', 1.8 / W / (3.19 / (Cu + S + 4 * O))); c('b1-P1.8b', '36,1', 100 * 1.8 / 4.99);
x = bis(function (x) { return x * Cl / (Na + Cl) + (1 - x) * Cl / (K + Cl) - 0.528; }, 0, 1); c('b1-P1.10a', '40,0', 100 * x); c('b1-P1.10a', '60,0', 100 - 100 * x); c('b1-P1.10b', '15,7', 100 * x * Na / (Na + Cl));
c('b1-Q1.17', '17,1', 789 / 46.07); c('b1-Q1.16', '3,6·10²⁴', 6 * NA); c('b1-Q1.19', '35,45', 34.97 * 0.758 + 36.97 * 0.242); c('b1-Q1.27', '3,98·10⁻¹⁹', 6.63e-34 * 3e8 / 5e-7);
[['10,2', 1, 2], ['2,55', 2, 4], ['1,89', 2, 3], ['0,97', 3, 5], ['0,66', 3, 4]].forEach(function (a) { c('b1-Q1.26', a[0], 13.6 * (1 / a[1] / a[1] - 1 / a[2] / a[2])); });
c('b1-RA3', '1,02·10²⁵', 17 * NA); c('b1-Q1.14', '7,3·10⁻²³', 44 / NA); c('ex-T-12012024B-8', '54,4', 13.6 * 4);
/* blocco 2: geometrie e polarità dette nelle risposte contro il motore VSEPR del sito */
(function () {
 var A = AtlasB2._core;
 [['SO₂', 'b2-P2.1d', /SO₂: polare/, true], ['SF₄', 'b2-P2.1d', /SF₄: polare/, true], ['XeF₂', 'b2-P2.1d', /XeF₂: apolare/, false]].forEach(function (m) {
  var f = m[0].replace(/[₀-₉]/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'.indexOf(d); }), y = A.MOL.filter(function (q) { return JSON.stringify(q).indexOf('"' + f + '"') >= 0 || JSON.stringify(q).indexOf('"' + m[0] + '"') >= 0; })[0];
  t(m[0] + ' presente nel laboratorio', !!y); if (y) t(m[0] + ': polarità come nel laboratorio', m[2].test(RI[m[1]]) && !!A.polare(y) === m[3]);
 });
 t('ΔEN del problema 2.3', [['NaCl', 3.16 - 0.93, '2,23'], ['MgO', 3.44 - 1.31, '2,13'], ['HCl', 3.16 - 2.20, '0,96'], ['C–F', 3.98 - 2.55, '1,43']].every(function (a) { return a[1].toFixed(2).replace('.', ',') === a[2] && RI['b2-P2.3a'].indexOf(a[2]) > 0; }));
})();
/* blocco 3: le semireazioni del 3.8 contro ChimicaB3 */
['a', 'b', 'c'].forEach(function (l, i) { var r = ChimicaB3.risolvi('P3.8').passi[i].replace(/^.\) /, '').split(' · ')[0]; t('P3.8' + l + ': stessa reazione del laboratorio', RI['b3-P3.8' + l].indexOf(r) >= 0 || i === 2 && /3 Br₂ \+ 6 OH⁻ → 5 Br⁻ \+ BrO₃⁻ \+ 3 H₂O/.test(RI['b3-P3.8c']) && /^3 Br₂ \+ 6 OH⁻/.test(r), r); });
c('b3-RA11', '0,128', 10 / (40.078 + 2 * 18.998)); c('b3-D3.3', '0,63', 20 / 32);
/* blocco 4 */
var R = 0.08206;
c('b4-RA5', '22,41', R * 273.15); c('b4-RA5', '24,5', R * 298.15); c('b4-RA12', '1,068', 313.15 / 293.15); c('b4-RA12', '313', 2 * 293.15 - 273.15);
c('b4-Q4.10', '2,42', 2 * 348.15 / 288.15); c('b4-Q4.12', '1,23', 0.1 * R * 300.15 / 2); c('b4-Q4.9', '0,750', 570 / 760); c('b4-Q4.7', '0,25', 5.6 / 22.4); c('b4-Q4.15', '3,2', Math.sqrt(10));
/* blocco 5 */
c('b5-Q5.10', '−0,93', -1.86 * 0.5); c('b5-D5.4', '2,48', 8.314 * 298.15 / 1000); t('b5-D5.2: circa 840 °C', /840/.test(RI['b5-D5.2']) && Math.abs(178300 / 160.5 - 273.15 - 840) < 5);
/* blocco 6 */
function hF(Ca) { return bis(function (h) { return h - Ca - 1e-14 / h; }, 1e-9, 1); }
function lg(x) { return Math.log(x) / Math.LN10; }
c('b6-RA6', '1,05·10⁻⁷', hF(1e-8)); c('b6-RA6', '6,98', -lg(hF(1e-8))); c('b6-Q6.3', '1,62·10⁻⁷', hF(1e-7)); c('b6-Q6.3', '6,79', -lg(hF(1e-7)));
c('b6-RA8', '5,6·10⁻¹⁰', 1e-14 / 1.8e-5); c('b6-RA17', '1,3·10⁻⁵', Math.sqrt(1.8e-10)); c('b6-RA17', '6,5·10⁻⁵', bis(function (s) { return 4 * s * s * s - 1.1e-12; }, 0, 1));
c('b6-D6.3', '6,3·10⁻⁵', bis(function (s) { return 4 * s * s * s - 1e-12; }, 0, 1)); c('b6-D6.5', '37', 2 * 1.10 / 0.0592); c('b6-Q6.14', '12,60', 14 + lg(0.04));
c('b6-Q6.15', '1,34·10⁻³', Math.sqrt(1.8e-5 * 0.1)); c('b6-Q6.18', '1,8·10⁻⁹', 1.8e-10 / 0.1); c('b6-Q6.22', '0,118', 0.0592 * 2); c('b6-Q6.23', '0,0200', 1930 / 96485);

/* tutte le materie: la lettera giusta non può essere descritta come errore ("a) dimentica ...", "la b) è sbagliata") */
var MALE = '(?: è (?:sbagliat|fals|incomplet|il distrattore)| dimentica| trascura| scambia| confonde| ignora| usa (?:solo|il segno)| viene da| conta (?:due|solo)| tratta| raddoppia| dimezza| sbaglia| ha il segno| sarebbe)';
SITO.materie.forEach(function (m) {
 var cattive = [];
 m.blocchi.forEach(function (b) { Object.keys(b.quesiti).forEach(function (id) {
  var q = b.quesiti[id], f = [q.f, b.risposte[id]].filter(Boolean).join(' '); if (q.a === null || !f) return;
  if (new RegExp('(^|[\\s(.;:])(?:la |l\'opzione )?' + 'abcde'[q.a] + '\\)' + MALE).test(f)) cattive.push(id + ': ' + f.slice(0, 90));
 }); });
 t(m.id + ': nessuna spiegazione chiama sbagliata la risposta giusta', !cattive.length, cattive.join('\n   '));
});
console.log(ok + ' superati, ' + ko + ' falliti'); process.exitCode = ko ? 1 : 0;
