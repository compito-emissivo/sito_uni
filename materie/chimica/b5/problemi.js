/* Problemi del Blocco 5 con soluzione CALCOLATA dai dati del testo (appunti p. 212–219, più il compito del 30/01/2026 n. 4).
 * Costanti come negli appunti: R = 8,314 J/(mol·K) = 0,08206 L·atm/(mol·K); 1 cal = 4,184 J; Kcr = 1,86 e Keb = 0,512 K·kg/mol.
 * Masse atomiche IUPAC (H 1,008; C 12,011; O 15,999; Na 22,990; Mg 24,305; Cl 35,45; Ca 40,078; Fe 55,845).
 * Usa il motore CompitoChimica (materie/chimica/b4/compito.js). Valori verificati in modo indipendente in tests/dati_b5_test.js. */
(function (g) {
'use strict';
var R = 0.08206, RJ = 8.314, K0 = 273.15;
var MA = { H: 1.008, C: 12.011, O: 15.999, Na: 22.990, Mg: 24.305, Cl: 35.45, Ca: 40.078, Fe: 55.845 };
var MH2O = 2 * MA.H + MA.O;
var f = function (x, n) { return g.CompitoChimica._core.fmt(x, n); };
var P = [];

function mgFe(mOx, mMg) {
 // 3 Mg + Fe2O3 -> 3 MgO + 2 Fe ; ΔH = 3(−601,2) − (−824)
 var MOx = 2 * MA.Fe + 3 * MA.O, nOx = mOx / MOx, nMg = mMg / MA.Mg, ext = Math.min(nOx, nMg / 3), lim = nOx < nMg / 3 ? 'Fe₂O₃' : 'Mg';
 var dH = 3 * -601.2 - (-824), q = ext * dH;
 return { MOx: MOx, nOx: nOx, nMg: nMg, ext: ext, lim: lim, mFe: 2 * ext * MA.Fe, dH: dH, q: q };
}
function passiMgFe(x, mOx, mMg) {
 return ['Bilanciata: 3 Mg + Fe₂O₃ → 3 MgO + 2 Fe.',
  'n(Fe₂O₃) = ' + mOx + '/' + f(x.MOx, 5) + ' = ' + f(x.nOx) + ' mol; n(Mg) = ' + mMg + '/24,305 = ' + f(x.nMg) + ' mol. Per consumare tutto l\'ossido servono 3·' + f(x.nOx) + ' = ' + f(3 * x.nOx) + ' mol di Mg: <b>limitante ' + x.lim + '</b>.',
  'Moli di reazione (come scritta) = ' + f(x.ext) + '; Fe = 2·' + f(x.ext) + ' = ' + f(2 * x.ext) + ' mol → <b>' + f(x.mFe) + ' g</b>.',
  'ΔH°(reazione) = 3·(−601,2) − (−824) = ' + f(x.dH) + ' kJ per mole di reazione (gli elementi valgono 0).',
  'Calore = ' + f(x.ext) + '·(' + f(x.dH) + ') = <b>' + f(x.q) + ' kJ</b>: segno meno, calore sviluppato (circa ' + f(-x.q, 3) + ' kJ).'];
}
P.push({ id: 'P5.1', lab: ['entalpie', 'P5.1'], tool: 'p51', voce: 'b5-P5.1', u: 'd15-7', titolo: 'Mg e ossido di ferro', fonte: 'appello 07/06/2024, problema 2', calc: function () {
 var x = mgFe(1600, 750);
 return { r: [{ k: '1', lab: 'Reagente limitante', scelte: ['Mg', 'Fe₂O₃'], v: x.lim === 'Mg' ? 0 : 1 }, { k: '2', lab: 'Ferro ottenibile', u: 'g', v: x.mFe, tol: 0.01 }, { k: '3', lab: 'Calore (con segno, convenzione del sistema)', u: 'kJ', v: x.q, tol: 0.01 }], passi: passiMgFe(x, 1600, 750) };
} });
P.push({ id: 'P5.2', lab: ['entalpie', 'P5.2'], tool: 'p52', voce: 'b5-P5.2', u: 'd15-7', titolo: 'Stessa reazione, altri dati', fonte: 'appello 12/01/2024, problema 2', calc: function () {
 var x = mgFe(1800, 700);
 return { r: [{ k: '1', lab: 'Reagente limitante', scelte: ['Mg', 'Fe₂O₃'], v: x.lim === 'Mg' ? 0 : 1 }, { k: '2', lab: 'Ferro ottenibile', u: 'g', v: x.mFe, tol: 0.01 }, { k: '3', lab: 'Calore (con segno)', u: 'kJ', v: x.q, tol: 0.01 }],
  passi: passiMgFe(x, 1800, 700).concat(['Differenza con P5.1: lì il limitante era Fe₂O₃, qui è Mg (servirebbero ' + f(3 * x.nOx) + ' mol di Mg, ce ne sono ' + f(x.nMg) + '). Il calore va calcolato con le moli di reazione fissate dal limitante.']) };
} });
P.push({ id: 'P5.3', lab: ['entalpie', 'P5.3'], tool: 'p53', voce: 'b5-P5.3', u: 'd15-8', titolo: 'Entalpia da entalpie di combustione', fonte: 'appello 13/09/2024, problema 4', calc: function () {
 var kcal = -326.7 - (-278.9), kJ = kcal * 4.184;
 return { r: [{ k: '1', lab: 'ΔH° della reazione in kcal/mol', u: 'kcal/mol', v: kcal, tol: 0.005 }, { k: '2', lab: 'ΔH° in kJ/mol', u: 'kJ/mol', v: kJ, tol: 0.005 }],
  passi: ['Bilanciata: C₂H₅OH + ½ O₂ → CH₃CHO + H₂O.',
   'Hess: combustione dell\'etanolo (C₂H₅OH + 3 O₂ → 2 CO₂ + 3 H₂O) più la combustione dell\'acetaldeide INVERTITA (2 CO₂ + 2 H₂O → CH₃CHO + 5/2 O₂). Sommando restano C₂H₅OH + ½ O₂ → CH₃CHO + H₂O.',
   'ΔH° = ΔHc(etanolo) − ΔHc(acetaldeide) = −326,7 − (−278,9) = <b>' + f(kcal, 3) + ' kcal/mol</b> = ' + f(kcal, 3) + '·4,184 = <b>' + f(kJ, 4) + ' kJ/mol</b>.'] };
} });
P.push({ id: 'P5.4', lab: ['entalpie', 'P5.4'], tool: 'p54', voce: 'b5-P5.4', u: 'd15-8', titolo: 'Formazione del glicerolo', fonte: 'appello 28/06/2024, problema 3', calc: function () {
 var hf = 3 * -394 + 4 * -286 - (-1655);
 return { r: [{ k: '1', lab: 'ΔHf° del glicerolo liquido', u: 'kJ/mol', v: hf, tol: 0.005 }],
  passi: ['Combustione: C₃H₈O₃ + 7/2 O₂ → 3 CO₂ + 4 H₂O.', 'ΔHc = 3·ΔHf(CO₂) + 4·ΔHf(H₂O) − ΔHf(glicerolo) → ΔHf(glicerolo) = 3·(−394) + 4·(−286) − (−1655).', '= −1182 − 1144 + 1655 = <b>' + f(hf, 3) + ' kJ/mol</b>.'] };
} });
P.push({ id: 'P5.5', lab: ['entalpie', 'P5.5'], tool: 'p55', voce: 'b5-P5.5', u: 'd15-8', titolo: 'Formazione del fruttosio', fonte: 'appello 31/01/2024, problema 4', calc: function () {
 var hf = 6 * -393.5 + 6 * -285.8 - (-2826.7);
 return { r: [{ k: '1', lab: 'ΔHf° del fruttosio', u: 'kJ/mol', v: hf, tol: 0.005 }],
  passi: ['ΔH°c = 6·ΔHf(CO₂) + 6·ΔHf(H₂O) − ΔHf(fruttosio) − 6·0.', 'ΔHf(fruttosio) = 6·(−393,5) + 6·(−285,8) + 2826,7 = −2361 − 1714,8 + 2826,7 = <b>' + f(hf, 5) + ' kJ/mol</b>.'] };
} });
P.push({ id: 'P5.6', lab: ['entalpie', 'P5.6'], tool: 'p56', voce: 'b5-P5.6', u: 'd15-7', titolo: 'Combustione di propano e metano', fonte: 'appello 16/02/2024, problema 4', calc: function () {
 var hp = 3 * -394 + 4 * -242 - (-103.85), hm = -394 + 2 * -242 - (-74.9), V = 12.5 * hp / hm;
 return { r: [{ k: '1', lab: 'ΔHc del propano', u: 'kJ/mol', v: hp, tol: 0.005 }, { k: '2', lab: 'ΔHc del metano', u: 'kJ/mol', v: hm, tol: 0.005 }, { k: '3', lab: 'Volume di CH₄ a c.n.', u: 'L', v: V, tol: 0.01 }],
  passi: ['C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O(g): ΔH = 3(−394) + 4(−242) − (−103,85) = <b>' + f(hp, 6) + ' kJ/mol</b> (H₂O è data come −242: acqua gassosa).',
   'CH₄ + 2 O₂ → CO₂ + 2 H₂O(g): ΔH = −394 + 2(−242) − (−74,9) = <b>' + f(hm, 4) + ' kJ/mol</b>.',
   'Nelle stesse condizioni le moli sono proporzionali ai volumi: V(CH₄)·' + f(-hm, 4) + ' = 12,5·' + f(-hp, 6) + ' → V(CH₄) = <b>' + f(V) + ' L</b> (non serve nemmeno 22,4 L/mol).'] };
} });
P.push({ id: 'P5.7', lab: ['raoult', 'P5.7'], tool: 'p57', voce: 'b5-P5.7', u: 'd14-2', titolo: 'Raoult e massa molare', fonte: 'appello 19/07/2024, problema 2', calc: function () {
 var xL = (3.95 - 3.15) / (7.95 - 3.15), nw = 80 / MH2O, nL = xL / (1 - xL) * nw, M = 24.5 / nL;
 return { r: [{ k: '1', lab: 'Frazione molare del liquido ignoto', u: '', v: xL, tol: 0.01 }, { k: '2', lab: 'Massa molare del liquido ignoto', u: 'g/mol', v: M, tol: 0.01 }],
  passi: ['Entrambi volatili: P = x_w·P°_w + x_L·P°_L con x_w = 1 − x_L.', '3,95 = 3,15 + x_L(7,95 − 3,15) → x_L = 0,80/4,80 = <b>' + f(xL) + '</b>.',
   'n(acqua) = 80/' + f(MH2O, 5) + ' = ' + f(nw) + ' mol; x_L = n_L/(n_L + n_w) → n_L = x_L·n_w/(1 − x_L) = ' + f(nL) + ' mol.', 'M = 24,5/' + f(nL) + ' = <b>' + f(M) + ' g/mol</b>.'] };
} });
P.push({ id: 'P5.8', lab: ['entalpie', 'P5.8'], tool: 'p58', voce: 'b5-P5.8a', u: 'd15-7', titolo: 'Combustione di 1 m³ di metano', fonte: 'Esercitazione 4, esercizio 1 (risultato della docente: −3,642·10⁴ kJ con R = 0,082)', calc: function () {
 var h = -394 + 2 * -286 - (-74.9), n = 1 * 1000 / (R * 298.15), q = h * n, dng = 1 - 3, dU = h - dng * RJ * 298.15 / 1000;
 return { r: [{ k: 'a', lab: 'ΔHc per mole di CH₄', u: 'kJ/mol', v: h, tol: 0.003 }, { k: 'b1', lab: 'Moli in 1,00 m³', u: 'mol', v: n, tol: 0.01 }, { k: 'b2', lab: 'Calore (con segno)', u: 'kJ', v: q, tol: 0.01 }, { k: 'c', lab: 'ΔU per mole', u: 'kJ/mol', v: dU, tol: 0.002 }],
  passi: ['CH₄ + 2 O₂ → CO₂ + 2 H₂O(l): ΔH = −394 + 2(−286) − (−74,9) = <b>' + f(h, 4) + ' kJ/mol</b>.',
   'n = PV/RT = 1·1000 L/(0,08206·298,15) = <b>' + f(n) + ' mol</b> (1 m³ = 1000 L).', 'Q = n·ΔH = <b>' + f(q) + ' kJ</b> ≈ −3,64·10⁴ kJ (calore ceduto).',
   'Δn_gas = 1 − (1 + 2) = −2 (l\'acqua è liquida). ΔU = ΔH − RTΔn = ' + f(h, 4) + ' − (−2)(8,314·298,15/1000) = <b>' + f(dU, 5) + ' kJ/mol</b> (attento a J e kJ).'] };
} });
P.push({ id: 'P5.9', lab: ['colligative', 'P5.9'], tool: 'p59', voce: 'b5-P5.9a', u: 'd14-5', titolo: 'Antigelo', fonte: 'costruito (appunti p. 216)', calc: function () {
 var m = 25 / 62.07 / 0.075, dTc = 1.86 * m, dTe = 0.512 * m;
 return { r: [{ k: 'a', lab: 'Molalità', u: 'mol/kg', v: m, tol: 0.01 }, { k: 'b1', lab: 'Temperatura di congelamento', u: '°C', v: -dTc, tol: 0.01 }, { k: 'b2', lab: 'Temperatura di ebollizione', u: '°C', v: 100 + dTe, tol: 0.001 }],
  passi: ['Su 100 g: 25 g di glicole (25/62,07 = ' + f(25 / 62.07) + ' mol) in 75 g = 0,075 kg di acqua.', 'm = ' + f(25 / 62.07) + '/0,075 = <b>' + f(m) + ' mol/kg</b> (non elettrolita: i = 1).',
   'ΔTcr = 1,86·' + f(m) + ' = ' + f(dTc) + ' K → congela a <b>' + f(-dTc) + ' °C</b>; ΔTeb = 0,512·' + f(m) + ' = ' + f(dTe) + ' K → bolle a <b>' + f(100 + dTe, 5) + ' °C</b>.',
   'c) Il soluto abbassa la frazione molare del solvente e quindi la sua tendenza a evaporare o a solidificare: conta quante particelle ci sono, non quali. (A questa concentrazione la formula diluita è solo una stima.)'] };
} });
P.push({ id: 'P5.10', lab: ['colligative', 'P5.10 a'], tool: 'p510', voce: 'b5-P5.10a', u: 'd14-7', titolo: 'Pressione osmotica', fonte: 'costruito (appunti p. 216)', calc: function () {
 var pi = 2.50 / 760, c = pi / (R * 298.15), n = c * 0.100, M = 1.00 / n, cNa = 0.30 / 2;
 return { r: [{ k: 'a', lab: 'Massa molare del polimero', u: 'g/mol', v: M, tol: 0.01 }, { k: 'b', lab: 'Molarità di NaCl isotonica', u: 'mol/L', v: cNa, tol: 0.01 }],
  passi: ['π = 2,50/760 = ' + f(pi) + ' atm; π = cRT → c = π/RT = ' + f(c) + ' mol/L (i = 1).', 'In 0,100 L: n = ' + f(n) + ' mol → M = 1,00/' + f(n) + ' = <b>' + f(M, 3) + ' g/mol</b>.',
   'b) Isotonica = stessa π: i·c(NaCl) = 1·0,30 con i = 2 → c(NaCl) = <b>' + f(cNa, 2) + ' M</b>.', 'c) Anche pochissime moli danno una π ben misurabile (qui 2,5 mmHg), mentre ΔTcr sarebbe di circa 10⁻⁴ K: non misurabile.'] };
} });
P.push({ id: 'P5.11', lab: ['raoult', 'P5.11'], tool: 'p511', voce: 'b5-P5.11a', u: 'd14-2', titolo: 'Benzene e toluene (Raoult)', fonte: 'costruito (appunti p. 217)', calc: function () {
 var nb = 39.0 / 78.11, nt = 46.0 / 92.14, xb = nb / (nb + nt), pb = xb * 95.1, pt = (1 - xb) * 28.4, P = pb + pt, yb = pb / P;
 return { r: [{ k: 'a1', lab: 'x(benzene) nel liquido', u: '', v: xb, tol: 0.01 }, { k: 'a2', lab: 'Pressione totale di vapore', u: 'torr', v: P, tol: 0.01 }, { k: 'b', lab: 'y(benzene) nel vapore', u: '', v: yb, tol: 0.01 },
  { k: 'c', lab: 'Più concentrato nel vapore rispetto al liquido', scelte: ['benzene', 'toluene'], v: yb > xb ? 0 : 1 }],
  passi: ['n(benzene) = 39,0/78,11 = ' + f(nb) + ' mol; n(toluene) = 46,0/92,14 = ' + f(nt) + ' mol → x_B = <b>' + f(xb) + '</b>, x_T = ' + f(1 - xb) + '.',
   'P_B = ' + f(xb) + '·95,1 = ' + f(pb) + ' torr; P_T = ' + f(1 - xb) + '·28,4 = ' + f(pt) + ' torr; P = <b>' + f(P) + ' torr</b>.',
   'Vapore (Dalton): y_B = P_B/P = <b>' + f(yb) + '</b>, y_T = ' + f(1 - yb) + '.', 'c) Il benzene, più volatile (P° maggiore), si arricchisce nel vapore: è la base della distillazione.'] };
} });
P.push({ id: 'P5.12', lab: ['entalpie', 'P5.12 a'], tool: 'p512', voce: 'b5-P5.12a', u: 'd15-8', titolo: 'Hess a gradini (ossidi di azoto)', fonte: 'costruito (appunti p. 217)', calc: function () {
 var a = 180.5 + -114.1, fNO2 = a / 2, fN2O4 = a + -57.2;
 return { r: [{ k: 'a', lab: 'ΔH per N₂ + 2 O₂ → 2 NO₂', u: 'kJ', v: a, tol: 0.005 }, { k: 'b1', lab: 'ΔHf°(NO₂)', u: 'kJ/mol', v: fNO2, tol: 0.005 }, { k: 'b2', lab: 'ΔHf°(N₂O₄)', u: 'kJ/mol', v: fN2O4, tol: 0.01 },
  { k: 'c', lab: 'Reazioni esotermiche', scelte: ['solo la 1', 'la 2 e la 3', 'tutte e tre', 'nessuna'], v: 1 }],
  passi: ['a) Reazione 1 + reazione 2: ΔH = 180,5 + (−114,1) = <b>' + f(a, 3) + ' kJ</b>.', 'b) Per 1 mol di NO₂ divido per 2: ΔHf°(NO₂) = <b>' + f(fNO2, 3) + ' kJ/mol</b>. Aggiungo la 3: N₂ + 2 O₂ → N₂O₄, ΔHf°(N₂O₄) = ' + f(a, 3) + ' − 57,2 = <b>' + f(fN2O4, 2) + ' kJ/mol</b>.',
   'c) Esotermiche (ΔH < 0): la 2 e la 3, cedono calore all\'ambiente, che si scalda. La 1 è endotermica.'] };
} });
P.push({ id: 'P5.13', lab: ['calore', 'P5.13'], tool: 'p513', voce: 'b5-P5.13a', u: 'd15-6', titolo: 'Benzene nella bomba calorimetrica', fonte: 'costruito (appunti p. 218)', calc: function () {
 var dng = 6 - 7.5, dU = -3267 - dng * RJ * 298.15 / 1000, n = 2.00 / 78.11, qv = n * dU, dT = -qv / 10.0;
 return { r: [{ k: 'a', lab: 'ΔU per mole', u: 'kJ/mol', v: dU, tol: 0.0005 }, { k: 'b', lab: 'Calore a volume costante (con segno)', u: 'kJ', v: qv, tol: 0.01 }, { k: 'c', lab: 'Aumento di temperatura del calorimetro', u: 'K', v: dT, tol: 0.01 }],
  passi: ['Δn_gas = 6 − 15/2 = ' + f(dng, 2) + ' (acqua e benzene liquidi).', 'ΔU = ΔH − RTΔn = −3267 − (' + f(dng, 2) + ')(8,314·298,15/1000) = <b>' + f(dU, 6) + ' kJ/mol</b>.',
   'q_V = ΔU: n = 2,00/78,11 = ' + f(n) + ' mol → q_V = <b>' + f(qv) + ' kJ</b>.', 'Il calorimetro assorbe +' + f(-qv) + ' kJ: ΔT = ' + f(-qv) + '/10,0 = <b>' + f(dT) + ' K</b>.'] };
} });
P.push({ id: 'P5.14', lab: ['colligative', 'P5.14'], tool: 'p514', voce: 'b5-P5.14a', u: 'd14-6', titolo: 'CaCl₂: proprietà colligative con un elettrolita', fonte: 'costruito (appunti p. 218)', calc: function () {
 var n = 1.00 / 110.98, m = n / 0.200, mp = 3 * m, dT = 1.86 * mp, nw = 200 / MH2O, x = 3 * n / (3 * n + nw), dP = x * 23.8;
 return { r: [{ k: 'a1', lab: 'Molalità delle particelle', u: 'mol/kg', v: mp, tol: 0.01 }, { k: 'a2', lab: 'Temperatura di congelamento', u: '°C', v: -dT, tol: 0.01 }, { k: 'b', lab: 'Abbassamento della tensione di vapore', u: 'mmHg', v: dP, tol: 0.01 }],
  passi: ['n(CaCl₂) = 1,00/110,98 = ' + f(n) + ' mol; m = ' + f(m) + ' mol/kg; CaCl₂ → Ca²⁺ + 2 Cl⁻, i = 3 → particelle <b>' + f(mp) + ' mol/kg</b>.', 'ΔTcr = 1,86·' + f(mp) + ' = ' + f(dT) + ' K → <b>' + f(-dT) + ' °C</b>.',
   'x(particelle) = ' + f(3 * n) + '/(' + f(3 * n) + ' + ' + f(nw) + ') = ' + f(x) + '; ΔP = x·P° = <b>' + f(dP) + ' mmHg</b>.', 'c) Negli elettroliti reali gli ioni di segno opposto restano in parte associati: le particelle effettive sono meno di 3 per unità (i reale < 3).'] };
} });
P.push({ id: 'P5.15', lab: ['gibbs', 'P5.15'], tool: 'p515', voce: 'b5-P5.15a', u: 'd16-5', titolo: 'CaCO₃: temperatura di inversione', fonte: 'costruito (appunti p. 219)', calc: function () {
 var dH = 178.3, dS = 160.5 / 1000, g298 = dH - 298 * dS, Ti = dH / dS, g1300 = dH - 1300 * dS;
 return { r: [{ k: 'a1', lab: 'ΔG° a 298 K', u: 'kJ/mol', v: g298, tol: 0.005 }, { k: 'a2', lab: 'A 298 K la reazione è', scelte: ['spontanea', 'non spontanea'], v: g298 < 0 ? 0 : 1 }, { k: 'b', lab: 'Temperatura di inversione', u: 'K', v: Ti, tol: 0.005 }, { k: 'c', lab: 'ΔG° a 1300 K', u: 'kJ/mol', v: g1300, tol: 0.01 }],
  passi: ['ΔS° = 160,5 J/(mol·K) = 0,1605 kJ/(mol·K) (converti prima di sottrarre).', 'a) ΔG° = 178,3 − 298·0,1605 = <b>' + f(g298) + ' kJ/mol</b> > 0: non spontanea.', 'b) ΔG° = 0 per T = ΔH/ΔS = <b>' + f(Ti) + ' K</b>; sopra diventa spontanea (ΔH > 0, ΔS > 0).',
   'c) ΔG°(1300 K) = 178,3 − 1300·0,1605 = <b>' + f(g1300) + ' kJ/mol</b>.', 'd) Da un solido si ottengono un solido e un gas: Δn_gas = +1, il disordine aumenta, ΔS° > 0.'] };
} });
P.push({ id: 'P5.16', lab: ['gibbs', 'P5.16'], tool: 'p516', voce: 'b5-P5.16a', u: 'd16-4', titolo: 'Sintesi dell\'ammoniaca', fonte: 'costruito (appunti p. 219)', calc: function () {
 var dS = 2 * 192.5 - 191.6 - 3 * 130.7, dH = 2 * -46.1, g = dH - 298 * dS / 1000, T = dH / (dS / 1000);
 return { r: [{ k: 'a1', lab: 'ΔS° della reazione', u: 'J/K', v: dS, tol: 0.005 }, { k: 'a2', lab: 'ΔH° della reazione', u: 'kJ', v: dH, tol: 0.005 }, { k: 'b', lab: 'ΔG° a 298 K', u: 'kJ', v: g, tol: 0.01 }, { k: 'c1', lab: 'T a cui ΔG° = 0', u: 'K', v: T, tol: 0.01 },
  { k: 'c2', lab: 'La reazione è spontanea', scelte: ['sotto quella T', 'sopra quella T', 'sempre', 'mai'], v: 0 }],
  passi: ['ΔS° = 2·192,5 − 191,6 − 3·130,7 = <b>' + f(dS, 4) + ' J/K</b> (le S° degli elementi NON sono zero).', 'ΔH° = 2·(−46,1) = <b>' + f(dH, 3) + ' kJ</b> (ΔHf° di N₂ e H₂ = 0).',
   'ΔG°(298) = −92,2 − 298·(−0,1987) = <b>' + f(g) + ' kJ</b>.', 'T = ΔH/ΔS = −92,2/(−0,1987) = <b>' + f(T) + ' K</b>. ΔH < 0 e ΔS < 0: spontanea solo SOTTO questa temperatura (vince l\'entalpia), non spontanea sopra.'] };
} });
P.push({ id: 'C 30/01/2026', lab: ['colligative', 'C 30/01/2026'], tool: 'pc2026', voce: 'ex-C-30012026-4', u: 'd14-4', titolo: 'NaCl e CaCl₂: tensione di vapore (compito vero)', fonte: 'appello 30/01/2026, problema 4 (5 punti)', calc: function () {
 var x = (4.620 - 4.548) / 4.620, nw = 200 / MH2O, np = x / (1 - x) * nw, MNa = MA.Na + MA.Cl, mNa = np / 2 * MNa, MCa = MA.Ca + 2 * MA.Cl, npCa = 3 * mNa / MCa;
 return { r: [{ k: '1', lab: 'Massa di NaCl', u: 'g', v: mNa, tol: 0.025 }, { k: '2', lab: 'Con la stessa massa di CaCl₂ la pressione di vapore è', scelte: ['più ridotta', 'meno ridotta', 'uguale'], v: npCa < np ? 1 : npCa > np ? 0 : 2 }],
  passi: ['Raoult con soluto non volatile: x(acqua) = P/P° = 4,548/4,620 → x(particelle) = ΔP/P° = 0,072/4,620 = ' + f(x) + '.',
   'n(acqua) = 200/' + f(MH2O, 5) + ' = ' + f(nw) + ' mol; x = n_p/(n_p + n_w) → n_p = x·n_w/(1 − x) = ' + f(np) + ' mol di particelle (con l\'approssimazione diluita n_p ≈ x·n_w = ' + f(x * nw) + ': la tolleranza accetta entrambe).',
   'NaCl → Na⁺ + Cl⁻ (2 particelle): n(NaCl) = ' + f(np / 2) + ' mol → <b>' + f(mNa, 3) + ' g</b>.',
   'Stessa massa di CaCl₂ (M = ' + f(MCa, 5) + '): ' + f(mNa / MCa) + ' mol, 3 particelle ciascuna → ' + f(npCa) + ' mol di particelle < ' + f(np) + ': la pressione di vapore è <b>meno ridotta</b>. Ogni CaCl₂ dà più ioni, ma a pari massa ci sono molte meno unità (M quasi doppia).'] };
} });
g.ProblemiB5 = P;
})(typeof window !== 'undefined' ? window : globalThis);
