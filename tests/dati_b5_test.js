/* Blocco 5: coerenza dei dati, risposte dei quesiti ricalcolate qui, problemi del compito (valori attesi calcolati a parte
 * in Python nella sessione di lavoro) e modelli degli strumenti. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/chimica/materia.js'); require('../materie/chimica/b5/dati.js');
require('../materie/chimica/b4/compito.js'); require('../materie/chimica/b5/problemi.js'); require('../materie/chimica/b5/atlante.js');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vicino(x, y, tol) { return Math.abs(x - y) <= (tol || 1e-3) * Math.abs(y); }
var B = SITO.byMateria.chimica.blocchi.filter(function (b) { return b.id === 'b5'; })[0], Q = B.quesiti;
var L = function (id) { return Q[id].a === null ? null : 'abcde'[Q[id].a]; };
function piu_vicina(id, v) { var best = -1, e = Infinity; Q[id].o.forEach(function (o, i) { var x = parseFloat(o.slice(3).replace('−', '-').replace(',', '.')); if (Math.abs(x - v) < e) { e = Math.abs(x - v); best = i; } }); return 'abcde'[best]; }

// 1) struttura
t('controlli di coerenza del registro: nessun errore', SITO.controlla().length === 0, SITO.controlla().join('; '));
var cont = { ra: 0, q: 0, p: 0, d: 0, ex: 0 }; B.voci.forEach(function (v) { cont[v.typ]++; });
t('13 RA, 17 Q, 16 problemi in 35 sottopunti, 5 D, 5 esami extra', cont.ra === 13 && cont.q === 17 && cont.p === 35 && cont.d === 5 && cont.ex === 5, JSON.stringify(cont));
t('ogni voce ha quesito o testo', B.voci.every(function (v) { return Q[v.id] || B.testi[v.id]; }));
t('opzioni con prefisso a) b) ...', Object.keys(Q).every(function (k) { return Q[k].o.every(function (o, i) { return o.indexOf('abcde'[i] + ') ') === 0; }); }));

// 2) quesiti a calcolo, ricalcolati
t('Q5.5 18/180 mol in 0,500 kg = 0,20 m', L('b5-Q5.5') === piu_vicina('b5-Q5.5', 18 / 180 / 0.5));
t('Q5.6 x = 1/4', L('b5-Q5.6') === piu_vicina('b5-Q5.6', 1 / 4));
t('Q5.10 −1,86·0,50 = −0,93 °C', L('b5-Q5.10') === piu_vicina('b5-Q5.10', -1.86 * 0.5));
t('Q5.13 −50 + 20 = −30 kJ', L('b5-Q5.13') === piu_vicina('b5-Q5.13', -50 + 20));
var nu = { 'a': 1, 'b': 1, 'c': 2, 'd': 3, 'e': 1 }; // glucosio, etanolo, NaCl, CaCl2, saccarosio
t('Q5.8 i massimo = CaCl₂', L('b5-Q5.8') === Object.keys(nu).sort(function (x, y) { return nu[y] - nu[x]; })[0]);
var C = AtlasB5._core;
// casi di ΔG verificati numericamente con il modello
function casoNum(sH, sS) { var b = C.spontaneaA(50 * sH, 100 * sS, 1), a = C.spontaneaA(50 * sH, 100 * sS, 1e5); return b && a ? 'sempre' : !b && !a ? 'mai' : a ? 'alta' : 'bassa'; }
t('Q5.1 ΔH<0, ΔS<0 → solo a bassa T (d)', casoNum(-1, -1) === 'bassa' && L('b5-Q5.1') === 'd');
t('Q5.15 ΔH>0, ΔS>0 → solo T > ΔH/ΔS (c)', casoNum(1, 1) === 'alta' && L('b5-Q5.15') === 'c');
t('caso() coincide con la verifica numerica nei 4 casi', [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(function (s) { return C.caso(50 * s[0], 100 * s[1]) === casoNum(s[0], s[1]); }));
t('Q5.12 Δn>0 → ΔH > ΔU', C.dHdaDU(-100, 1, 298.15) > -100 && L('b5-Q5.12') === 'c');
var attese = { 'b5-Q5.2': 'a', 'b5-Q5.3': 'e', 'b5-Q5.4': 'd', 'b5-Q5.7': 'c', 'b5-Q5.9': 'b', 'b5-Q5.11': 'c', 'b5-Q5.14': 'd', 'b5-Q5.16': 'c', 'b5-Q5.17': 'a',
 'ex-T-12012024B-7': 'c', 'ex-T-12012024C-5': 'c', 'ex-T-12012024D-10': 'c', 'ex-T-secondoappello-10': 'a' };
Object.keys(attese).forEach(function (k) { t(k + ' = ' + attese[k], L(k) === attese[k], L(k)); });
// secondo appello n.10 ricalcolato: CaCl2 0,10 m → particelle 0,30 m
(function () { var i = C.solBy('CaCl₂').nu, iNa = C.solBy('NaCl').nu; t('secondo appello n.10: i = 3; a) vera, b) c) d) false', i * 0.10 === 0.30000000000000004 || Math.abs(i * 0.10 - 0.30) < 1e-12 && i !== 2 && (i * 0.1) / (iNa * 0.1) !== 3 && i * 0.1 > 1 * 0.1); })();

// 3) problemi: valori indipendenti (Python)
var P = {}; ProblemiB5.forEach(function (p) { P[p.id] = p.calc(); });
function r(id, k) { return P[id].r.filter(function (x) { return x.k === k; })[0]; }
var exp = [['P5.1', '2', 1119.09], ['P5.1', '3', -9815.20], ['P5.2', '2', 1072.25], ['P5.2', '3', -9404.37], ['P5.3', '1', -47.8], ['P5.3', '2', -199.995], ['P5.4', '1', -671], ['P5.5', '1', -1249.1],
 ['P5.6', '1', -2046.15], ['P5.6', '2', -803.1], ['P5.6', '3', 31.8477], ['P5.7', '1', 0.166667], ['P5.7', '2', 27.5855], ['P5.8', 'a', -891.1], ['P5.8', 'b1', 40.8727], ['P5.8', 'b2', -36421.7], ['P5.8', 'c', -886.142],
 ['P5.9', 'a', 5.37028], ['P5.9', 'b1', -9.98872], ['P5.9', 'b2', 102.7496], ['P5.10', 'a', 74377.2], ['P5.10', 'b', 0.15], ['P5.11', 'a1', 0.500028], ['P5.11', 'a2', 61.7519], ['P5.11', 'b', 0.770060],
 ['P5.12', 'a', 66.4], ['P5.12', 'b1', 33.2], ['P5.12', 'b2', 9.2], ['P5.13', 'a', -3263.28], ['P5.13', 'b', -83.5561], ['P5.13', 'c', 8.35561], ['P5.14', 'a1', 0.135159], ['P5.14', 'a2', -0.251397], ['P5.14', 'b', 0.0578098],
 ['P5.15', 'a1', 130.471], ['P5.15', 'b', 1110.90], ['P5.15', 'c', -30.35], ['P5.16', 'a1', -198.7], ['P5.16', 'a2', -92.2], ['P5.16', 'b', -32.9874], ['P5.16', 'c1', 464.016], ['C 30/01/2026', '1', 5.13556]];
exp.forEach(function (e) { var x = r(e[0], e[1]); t(e[0] + ' ' + e[1] + ' = ' + e[2], x && vicino(x.v, e[2], 2e-5), x && x.v); });
var scelte = [['P5.1', '1', 'Fe₂O₃'], ['P5.2', '1', 'Mg'], ['P5.11', 'c', 'benzene'], ['P5.12', 'c', 'la 2 e la 3'], ['P5.15', 'a2', 'non spontanea'], ['P5.16', 'c2', 'sotto quella T'], ['C 30/01/2026', '2', 'meno ridotta']];
scelte.forEach(function (e) { var x = r(e[0], e[1]); t(e[0] + ' ' + e[1] + ' → ' + e[2], x && x.scelte[x.v] === e[2], x && x.scelte[x.v]); });
t('P5.8: risultato della docente −3,642·10⁴ kJ entro la tolleranza', CompitoChimica._core.verifica(-3.642e4, r('P5.8', 'b2').v, r('P5.8', 'b2').tol));
t('compito 2026: anche la soluzione con approssimazione diluita (5,06 g) è accettata', CompitoChimica._core.verifica(5.0555, r('C 30/01/2026', '1').v, r('C 30/01/2026', '1').tol));
t('ogni problema ha testo e tool nascosto con unità', ProblemiB5.every(function (p) { return (p.testo || B.testi[p.voce]) && AtlasB5.tools.some(function (x) { return x.id === p.tool && x.nascosto && x.units[0] === p.u; }); }));

// 4) modelli
var o = C.colligative({ sol: 'glucosio', g: 100, acqua: 1000, alfa: 0, tC: 28, Vml: 1000 });
t('esempio slide 14 CORRETTO: 1000/18,016 = 55,5 mol (non 5,55) → x = 0,990, P = 28,07 torr', Math.abs((1 - o.xp) - 0.99010) < 0.00005 && Math.abs((1 - o.xp) * 28.35 - 28.07) < 0.005, (1 - o.xp) * 28.35);
var o2 = C.colligative({ sol: 'NaCl', g: 0.269 / 2 * 58.45, acqua: 1000, alfa: 0, tC: 25, Vml: 1000 });
t('esempio slide 28: 7,86 g NaCl in 1 kg → ΔTcr ≈ 0,50 K', Math.abs(o2.dTcr - 0.5) < 0.005, o2.dTcr);
var o3 = C.colligative({ sol: C.SOLUTI[8].nome, g: 0.20 * 60.05, acqua: 1000, alfa: 0.10, tC: 25, Vml: 1000 });
t('esempio appunti: acido debole 0,20 m, α = 0,10 → i = 1,10, ΔTcr ≈ 0,41 K', Math.abs(o3.i - 1.1) < 1e-12 && Math.abs(o3.dTcr - 0.409) < 0.001);
var o4 = C.colligative({ sol: 'glucosio', g: 5.0, acqua: 250, alfa: 0, tC: 25, Vml: 250 });
t('esempio appunti: 5,0 g glucosio in 250 mL a 25 °C → π ≈ 2,7 atm', Math.abs(o4.pi - 2.72) < 0.02, o4.pi);
t('Raoult slide 10: x = 0,5, P°A = 2P°B → y_A = 2/3', Math.abs(C.raoult(2, 1, 0.5).yA - 2 / 3) < 1e-12);
t('distillazione slide 11–12: x = 0,5 dopo 5 cicli → 0,97 (formula 2ⁿx/(2ⁿx + x_B))', Math.abs(C.distilla(2, 1, 0.5, 5)[5] - 32 / 33) < 1e-12 && Math.abs(C.distilla(2, 1, 0.5, 5)[5] - 0.97) < 0.005);
t('linea del vapore: P(y) dalla rugiada = P(x) per lo stesso equilibrio', [0.1, 0.3, 0.6, 0.9].every(function (x) { var r1 = C.raoult(95.1, 28.4, x); return Math.abs(C.rugiada(95.1, 28.4, r1.yA) - r1.P) < 1e-9; }));
t('fusione/solidificazione slide 15: ΔG(273,15 K) ≈ 0, ΔG(263,15) ≈ −220 J/mol', Math.abs(C.dG(-6.007, -21.99, 273.15)) < 0.001 && Math.abs(C.dG(-6.007, -21.99, 263.15) * 1000 + 220) < 1);
t('NH₄NO₃ dal libro: ΔG(298) ≈ −4,35 kJ', Math.abs(C.dG(28.05, 108.72, 298) + 4.35) < 0.01);
t('CaCO₃ degli appunti: T inv ≈ 1111 K', Math.abs(C.tInversione(178.3, 160.5) - 1110.9) < 0.1);
t('ΔU = q + w', C.dU(5, -2) === 3 && C.dU(-3, 4) === 1);
t('appunti: N₂ + 3 H₂, ΔH −92,22 → ΔU −87,27 kJ', Math.abs((-92.22 - (-2) * 8.314 * 298.15 / 1000) - (-87.26)) < 0.02);

// 5) generatori
var bad = 0, nG = 0;
for (var i = 0; i < 300; i++) C.QTYPES.forEach(function (q) {
 var d = C.domanda(q.id); nG++;
 if (d.opz.indexOf(d.ok) < 0 || new Set(d.opz).size !== d.opz.length) bad++;
 if (q.id === 'gcalc') { var G = C.dG(d.stato.dH, d.stato.dS, d.stato.T); if (Math.abs(parseFloat(d.ok.replace('−', '-').replace(',', '.')) - G) > 0.01 * Math.abs(G) + 0.01) bad++; }
 if (q.id === 'gcasi') { var cs = C.caso(d.stato.dH, d.stato.dS), m = { sempre: 'a ogni temperatura', mai: 'a nessuna temperatura', alta: 'solo ad alta temperatura', bassa: 'solo a bassa temperatura' }; if (m[cs] !== d.ok) bad++; }
 if (q.id === 'colcong') { // ricalcolo: l'opzione giusta ha il massimo i·m
  var val = d.opz.map(function (o) { var k = o.lastIndexOf(' ', o.length - 3), nome = o.slice(0, k), m = parseFloat(o.slice(k + 1).replace(',', '.')); return C.solBy(nome).nu * m; });
  if (d.opz[val.indexOf(Math.max.apply(null, val))] !== d.ok) bad++; }
});
t(nG + ' domande generate coerenti', bad === 0, bad);
console.log(ok + ' ok, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
