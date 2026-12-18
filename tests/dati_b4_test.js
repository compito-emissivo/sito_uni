/* Blocco 4: coerenza dei dati, risposte dei quesiti (ricalcolate qui in modo indipendente), problemi del compito
 * (valori attesi calcolati a parte in Python, /tmp/w/verifica.py nella sessione di lavoro) e modelli degli strumenti. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/chimica/materia.js'); require('../materie/chimica/b4/dati.js');
require('../materie/chimica/b4/compito.js'); require('../materie/chimica/b4/problemi.js'); require('../materie/chimica/b4/atlante.js');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vicino(x, y, tol) { return Math.abs(x - y) <= (tol || 1e-3) * Math.abs(y); }
var B = SITO.byMateria.chimica.blocchi.filter(function (b) { return b.id === 'b4'; })[0], Q = B.quesiti;
var L = function (id) { return Q[id].a === null ? null : 'abcde'[Q[id].a]; };

// 1) struttura
t('controlli di coerenza del registro: nessun errore', SITO.controlla().length === 0, SITO.controlla().join('; '));
var cont = { ra: 0, q: 0, p: 0, d: 0, ex: 0 }; B.voci.forEach(function (v) { cont[v.typ]++; });
t('14 RA, 22 Q, 10 problemi in 27 sottopunti, 5 D, 3 esami extra', cont.ra === 14 && cont.q === 22 && cont.p === 27 && cont.d === 5 && cont.ex === 3, JSON.stringify(cont));
t('ogni voce non-quesito ha un testo', B.voci.every(function (v) { return Q[v.id] || B.testi[v.id]; }));
t('opzioni con prefisso a) b) ...', Object.keys(Q).every(function (k) { return Q[k].o.every(function (o, i) { return o.indexOf('abcde'[i] + ') ') === 0; }); }));

// 2) quesiti a calcolo: ricalcolo indipendente
var R = 0.08206, K = 273.15;
function piu_vicina(id, v) { var best = -1, e = Infinity; Q[id].o.forEach(function (o, i) { var x = parseFloat(o.slice(3).replace(',', '.')); if (Math.abs(x - v) < e) { e = Math.abs(x - v); best = i; } }); return 'abcde'[best]; }
t('Q4.7 5,6 L a c.n. = 0,25 mol', L('b4-Q4.7') === piu_vicina('b4-Q4.7', 5.6 / (R * K)));
t('Q4.8 volume molare a 25 °C = 24,47 L', L('b4-Q4.8') === piu_vicina('b4-Q4.8', R * 298.15));
t('Q4.9 570 mmHg = 0,750 atm', L('b4-Q4.9') === piu_vicina('b4-Q4.9', 570 / 760));
t('Q4.10 isocora 15→75 °C: 2,42 atm', L('b4-Q4.10') === piu_vicina('b4-Q4.10', 2 * 348.15 / 288.15));
t('Q4.11 isobara 27→327 °C: V raddoppia (600,15/300,15 = 2,00)', L('b4-Q4.11') === 'c' && Math.abs(600.15 / 300.15 - 2) < 0.001);
t('Q4.12 P = 1,23 atm', L('b4-Q4.12') === piu_vicina('b4-Q4.12', 0.1 * R * 300.15 / 2));
t('Q4.13 P(O₂) = 0,5 atm', L('b4-Q4.13') === piu_vicina('b4-Q4.13', 0.1 / 0.5 * 2.5));
t('Q4.14 densità ∝ M: CO₂ (44) massima', L('b4-Q4.14') === 'e');
t('Q4.16 √(32/2) = 4', L('b4-Q4.16') === piu_vicina('b4-Q4.16', Math.sqrt(32 / 2)));
var C = AtlasB4._core;
var amax = ['He', 'H₂', 'N₂', 'CH₄', 'NH₃'].map(function (n) { return C.gasBy(n).a; }); t('Q4.18 a massima tra i cinque = NH₃ (tabella)', L('b4-Q4.18') === 'abcde'[amax.indexOf(Math.max.apply(null, amax))]);
// risposte concettuali (scelte motivate, vedi f nei dati)
var attese = { 'b4-Q4.1': 'b', 'b4-Q4.2': 'a', 'b4-Q4.3': 'c', 'b4-Q4.4': 'c', 'b4-Q4.5': 'd', 'b4-Q4.6': 'e', 'b4-Q4.15': 'a', 'b4-Q4.17': 'b', 'b4-Q4.19': 'b', 'b4-Q4.20': 'd', 'b4-Q4.21': 'b', 'b4-Q4.22': 'b',
 'ex-T-16022024-9': 'c', 'ex-T-secondoappello-5': 'b', 'ex-T-31012024-7': null };
Object.keys(attese).forEach(function (k) { t(k + ' = ' + attese[k], L(k) === attese[k], L(k)); });
// Q4.5: con van der Waals il segno di P_vdW − P_id cambia con T (stesso n, V): la risposta d) è sostenuta dal modello
var co2 = C.gasBy('CO₂'); t('Q4.5 modello: CO₂ 1 mol in 1 L, minore a 300 K e maggiore a 2000 K', C.pVdw(1, 1, 300, co2.a, co2.b) < C.pIdeale(1, 1, 300) && C.pVdw(1, 1, 2000, co2.a, co2.b) > C.pIdeale(1, 1, 2000));
// Q4.19 e Clapeyron: segno di ΔH/ΔV
t('Q4.19 ΔH>0, ΔV>0 → dP/dT > 0', (6000 / (273 * 1e-6)) > 0);
// ex secondo appello: P(CO₂) = 0,05 P_T = P_T − (P_He + P_CO)
t('secondo appello n.5: P_T − (P_He + P_CO) = 0,05·P_T', Math.abs((1 - (8 + 1.5) / 10) - 0.5 / 10) < 1e-12 && Math.abs(0.5 / 8.5 - 0.05) > 0.005);

// 3) problemi del compito: valori indipendenti (Python)
var P = {}; ProblemiB4.forEach(function (p) { P[p.id] = p.calc(); });
function r(id, k) { return P[id].r.filter(function (x) { return x.k === k; })[0]; }
var exp = [['P4.1', 'a', 121.03], ['P4.2', '1', 0.017844], ['P4.2', '2', 47.92], ['P4.3', 'a', 60.48], ['P4.3', 'b1', 2.448], ['P4.3', 'b2', 2.698], ['P4.4', 'a2', 0.0100], ['P4.4', 'b', 0.24959], ['P4.4', 'c1', 721.2], ['P4.4', 'c2', 0.25782],
 ['P4.5', 'b1', 16.0], ['P4.5', 'b2', 0.375], ['P4.5', 'b3', 0.625], ['P4.6', 'a1', 2.4435], ['P4.6', 'a2', 4.9229], ['P4.6', 'a3', 7.3663], ['P4.6', 'b1', 1927.0], ['P4.6', 'b2', 1367.6],
 ['P4.7', 'a1', 9.8472], ['P4.7', 'a2', 9.4439], ['P4.7', 'b', -4.0955], ['P4.8', 'a', 267.71], ['P4.8', 'b', 53.024], ['P4.9', 'a', 16.087], ['P4.9', 'b', 760.62], ['Es. docente', 'a', -0.164249], ['Es. docente', 'b', -0.305708]];
exp.forEach(function (e) { var x = r(e[0], e[1]); t(e[0] + ' ' + e[1] + ' = ' + e[2], x && vicino(x.v, e[2], 2e-4), x && x.v); });
var scelte = [['P4.1', 'b', 'CCl₂F₂'], ['P4.3', 'c', 'più denso'], ['P4.4', 'a1', 'HCl'], ['P4.5', 'a', 'C₃H₈'], ['P4.6', 'c', 'uguale'], ['P4.7', 'c', 'diminuisce'],
 ['P4.10', 'a1', 'gassosa'], ['P4.10', 'a2', 'solida'], ['P4.10', 'a3', 'sublima'], ['P4.10', 'b', 'gas → liquido'], ['P4.10', 'd', 'positiva: T di fusione sale con P']];
scelte.forEach(function (e) { var x = r(e[0], e[1]); t(e[0] + ' ' + e[1] + ' → ' + e[2], x && x.scelte[x.v] === e[2], x && x.scelte[x.v]); });
t('docente: −0,16 % e −0,3 % come nella slide', Math.round(r('Es. docente', 'a').v * 100) / 100 === -0.16 && Math.round(r('Es. docente', 'b').v * 10) / 10 === -0.3);
t('ogni problema ha la sua voce o un testo proprio', ProblemiB4.every(function (p) { return p.testo || B.testi[p.voce]; }));
t('ogni problema ha un tool nascosto con unità esistente', ProblemiB4.every(function (p) { return AtlasB4.tools.some(function (x) { return x.id === p.tool && x.nascosto && x.units[0] === p.u; }); }));

// 4) diagramma di fase: punti noti e coerenza con P4.10
var W = C.sostanza('H₂O'), D = C.sostanza('CO₂');
t('H₂O: curva vapore passa per triplo, 1 atm a 373,124 K e critico', vicino(C.pVap(W, 273.16), W.Pt, 1e-9) && vicino(C.pVap(W, 373.124), 1, 1e-9) && vicino(C.pVap(W, 647.096), W.Pc, 1e-9));
t('H₂O: tensione di vapore a 25 °C entro il 5 % del dato (0,0313 atm)', vicino(C.pVap(W, 298.15), 3169.9 / 101325, 0.05), C.pVap(W, 298.15));
t('H₂O: tensione a 50 °C entro il 5 % (12,352 kPa)', vicino(C.pVap(W, 323.15), 12352 / 101325, 0.05), C.pVap(W, 323.15) * 101325);
t('H₂O: ghiaccio a −20 °C, tensione entro il 5 % (103,3 Pa)', vicino(C.pSub(W, 253.15), 103.26 / 101325, 0.05), C.pSub(W, 253.15) * 101325);
t('CO₂: sublimazione a 1 atm a 194,69 K', vicino(C.tSub(D, 1), 194.69, 1e-9));
t('CO₂: tensione di vapore a 0 °C entro il 5 % (3,4851 MPa)', vicino(C.pVap(D, 273.15), 3.4851e6 / 101325, 0.05), C.pVap(D, 273.15) * 101325 / 1e6);
t('CO₂: punto triplo 5,11 atm, critico 72,8 atm', Math.abs(D.Pt - 5.11) < 0.01 && Math.abs(D.Pc - 72.8) < 0.1);
t('tFus inversa di pFus (CO₂ e H₂O)', [300, 1000, 3000].every(function (p) { return vicino(C.pFus(D, C.tFus(D, p)), p, 1e-9) && vicino(C.pFus(W, C.tFus(W, p)), p, 1e-9); }));
t('H₂O: T di fusione scende con P; CO₂: sale', C.tFus(W, 100) < C.tFus(W, 1) && C.tFus(D, 100) > C.tFus(D, 10));
var casi = [[W, 298.15, 1, 'liquido'], [W, 383.15, 1, 'gas'], [W, 263.15, 1, 'solido'], [W, 700, 300, 'supercritico'], [W, 700, 100, 'gas'], [W, 263.15, 0.001, 'gas'],
 [D, 298.15, 1, 'gas'], [D, 193.15, 1, 'solido'], [D, 298.15, 100, 'liquido'], [D, 313.15, 200, 'supercritico'], [D, 233.15, 50, 'liquido']];
casi.forEach(function (c) { t(c[0].nome + ' a ' + c[1] + ' K e ' + c[2] + ' atm: ' + c[3], C.fase(c[0], c[1], c[2]) === c[3], C.fase(c[0], c[1], c[2])); });
t('P4.10 b): CO₂ a 25 °C da 1 a 100 atm = condensazione', C.descriviPercorso(D, 298.15, 1, 298.15, 100) === 'condensazione');
t('P4.10 c): CO₂ a 40 °C fino a 200 atm = nessun passaggio', C.descriviPercorso(D, 313.15, 1, 313.15, 200) === 'nessun passaggio di stato');
t('P4.10 a): CO₂ a 1 atm da −80 a 25 °C = sublimazione', C.descriviPercorso(D, 193.15, 1, 298.15, 1) === 'sublimazione');
t('H₂O a 1 atm da −20 a 120 °C = fusione, poi vaporizzazione', C.descriviPercorso(W, 253.15, 1, 393.15, 1) === 'fusione, poi vaporizzazione');

// 5) gas e Maxwell
t('vrms N₂ a 300,15 K = 517 m/s (appunti)', Math.abs(C.vrms(300.15, 28.0) - 517) < 1);
t('v_p < v_media < v_qm', C.vprob(300, 28) < C.vmedia(300, 28) && C.vmedia(300, 28) < C.vrms(300, 28));
(function () { var s = 0, M = 28.014, T = 300, dv = 0.5; for (var v = 0; v < 5000; v += dv) s += C.maxwell(v + dv / 2, T, M) * dv; t('Maxwell normalizzata (area = 1)', Math.abs(s - 1) < 1e-6, s); })();
(function () { var s = 0, M = 28.014, T = 300, dv = 0.5; for (var v = 0; v < 5000; v += dv) s += (v + dv / 2) * (v + dv / 2) * C.maxwell(v + dv / 2, T, M) * dv; t('√⟨v²⟩ dalla distribuzione = √(3RT/M)', vicino(Math.sqrt(s), C.vrms(T, M), 1e-6)); })();
var so = C.statoGas({ gA: 'O₂', nA: 1, gB: 'He', nB: 0, T: 293.15, V: 15 });
t('laboratorio: O₂ 1 mol 15 L 20 °C, P_id = 1,6037 atm', vicino(so.pTot, 1.6037, 1e-4));
var sm = C.statoGas({ gA: 'N₂', nA: 0.2, gB: 'O₂', nB: 0.05, T: 298.15, V: 10 });
t('laboratorio: esempio Dalton degli appunti (0,611 e 0,122 atm)', Math.abs(sm.pTot - 0.611) < 0.001 && Math.abs(sm.pB - 0.122) < 0.001);
t('Tc di van der Waals CO₂ (8a/27Rb) tra 280 e 320 K', C.tcVdw(3.59, 0.0427) > 280 && C.tcVdw(3.59, 0.0427) < 320, C.tcVdw(3.59, 0.0427));

// 6) generatori: la risposta data è ricalcolata e compare tra le opzioni
var nG = 0, bad = 0;
for (var i = 0; i < 400; i++) ['gasleggi', 'gaspv', 'gasdalton', 'gasreale'].forEach(function (k) {
 var d = C.domandaGas(k); nG++;
 if (d.opz.indexOf(d.ok) < 0 || new Set(d.opz).size !== d.opz.length) bad++;
 if (k === 'gasreale') { var G = C.gasBy(d.stato.gA), s = d.stato; if ((C.pVdw(s.nA, s.V, s.T, G.a, G.b) > C.pIdeale(s.nA, s.V, s.T) ? 'maggiore' : 'minore') !== d.ok) bad++; }
 if (k === 'gasdalton') { var s2 = d.stato, pB = s2.nB / (s2.nA + s2.nB) * C.statoGas(s2).pTot; if (Math.abs(parseFloat(d.ok.replace(',', '.')) - pB) / pB > 0.01) bad++; }
});
t('1600 domande sui gas coerenti (opzioni distinte, risposta ricalcolata)', bad === 0, bad + '/' + nG);
bad = 0;
for (i = 0; i < 300; i++) {
 var df = C.domandaFasi('fstato'), S = C.sostanza(df.stato.sost);
 if (C.fase(S, df.stato.T, df.stato.P) !== df.ok || C.margine(S, df.stato.T, df.stato.P) < 0.5 || df.opz.indexOf(df.ok) < 0) bad++;
 var dp = C.domandaFasi('fpercorso'); if (dp.opz.indexOf(dp.ok) < 0 || new Set(dp.opz).size !== dp.opz.length) bad++;
 var dm = C.domandaMx('mxvel'); if (dm.opz.indexOf(dm.ok) < 0) bad++;
}
t('900 domande su fasi e velocità coerenti', bad === 0, bad);
// 7) motore del compito
var CC = CompitoChimica._core;
t('parseNum: 1,23 · 1.23 · −4,1 · 3,6e4 · 3,6·10^4 · 3,6x10^-2 · 1.234,5', CC.parseNum('1,23') === 1.23 && CC.parseNum('1.23') === 1.23 && CC.parseNum('−4,1') === -4.1 && CC.parseNum('3,6e4') === 36000 && CC.parseNum('3,6·10^4') === 36000 && Math.abs(CC.parseNum('3,6x10^-2') - 0.036) < 1e-12 && CC.parseNum('1.234,5') === 1234.5);
t('parseNum rifiuta testo', isNaN(CC.parseNum('abc')) && isNaN(CC.parseNum('')) && isNaN(CC.parseNum('1,2,3')));
t('verifica: tolleranza relativa e segno', CC.verifica(60.9, 60.48, 0.01) && !CC.verifica(61.2, 60.48, 0.01) && !CC.verifica(4.1, -4.0955, 0.03));
t('fmt italiano', CC.fmt(0.0154, 3) === '0,0154' && CC.fmt(-36421.7, 4) === '−36422' && CC.fmt(6.216e-21, 3) === '6,22·10⁻²¹');
console.log(ok + ' ok, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
