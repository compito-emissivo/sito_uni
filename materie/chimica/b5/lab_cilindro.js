/* Laboratorio del gas nel cilindro (Blocco 5): primo principio, capacità termiche, espansioni, ΔH e ΔU.
 *  - "bilancio": ΔU = q + w con i segni degli appunti (positivo ciò che entra nel sistema);
 *  - "scalda": lo stesso calore a volume costante e a pressione costante, Cp = Cv + R;
 *  - "espandi": espansione isoterma togliendo un peso alla volta, da un colpo solo al limite reversibile, con le entropie;
 *  - "reagisci": una reazione con il pistone libero (q = ΔH) o bloccato (q = ΔU), ΔH = ΔU + RTΔn(gas).
 * Formule degli appunti p. 185–189, 194–197. R = 8,314 J/(mol·K) = 0,08206 L·atm/(mol·K), 1 L·atm = 101,3 J.
 * B5LAB.primo = {mount(el, esito(ok, sotto), dati), _core}: parte senza DOM provata in tests/lab_cilindro_b5_test.js. */
(function (g) {
'use strict';
var L = g.Lab || (typeof require !== 'undefined' ? require('../../../js/lab/lab.js') : {}), num = L.num, dec = L.dec;
var R = 8.314, RL = 0.08206, T0 = 298, INF = Infinity;
/* capacità termiche molari a volume costante vicino a 25 °C, J/(mol·K) */
var GAS = [{ id: 'He', nome: 'elio', cv: 12.47 }, { id: 'N2', nome: 'azoto', cv: 20.8 }, { id: 'CO2', nome: 'anidride carbonica', cv: 28.8 }];
function gas(id) { return GAS.filter(function (x) { return x.id === id; })[0]; }
/* da, a = molecole di gas in un evento; mol = moli di reazione scritta per evento·N_A; eventi = quanti se ne disegnano; fondo = [prima, dopo] solidi o liquidi: [formula, stato, coefficiente] */
var REAZIONI = [
 { id: 'nh3', t: 'N₂ + 3 H₂ → 2 NH₃', dH: -92.22, da: { N2: 1, H2: 3 }, a: { NH3: 2 }, mol: 1, eventi: 8 },
 { id: 'co', t: 'CO + ½ O₂ → CO₂', dH: -283.0, da: { CO: 2, O2: 1 }, a: { CO2: 2 }, mol: 2, eventi: 8 },
 { id: 'c', t: 'C(grafite) + O₂ → CO₂', dH: -393.5, da: { O2: 1 }, a: { CO2: 1 }, mol: 1, eventi: 20, fondo: [[['C', 's', 1]], []] },
 { id: 'hcl', t: 'H₂ + Cl₂ → 2 HCl', dH: -184.6, da: { H2: 1, Cl2: 1 }, a: { HCl: 2 }, mol: 1, eventi: 12 },
 { id: 'ch4', t: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O(l)', dH: -891.1, da: { CH4: 1, O2: 2 }, a: { CO2: 1 }, mol: 1, eventi: 9, fondo: [[], [['H₂O', 'l', 2]]] },
 { id: 'bz', t: 'C₆H₆(l) + 15/2 O₂ → 6 CO₂ + 3 H₂O(l)', dH: -3267, da: { O2: 15 }, a: { CO2: 12 }, mol: 2, eventi: 2, fondo: [[['C₆H₆', 'l', 1]], [['H₂O', 'l', 3]]] },
 { id: 'n2o', t: '2 N₂O → 2 N₂ + O₂', dH: -163.1, da: { N2O: 2 }, a: { N2: 2, O2: 1 }, mol: 1, eventi: 9 },
 { id: 'n2o4', t: 'N₂O₄ → 2 NO₂', dH: 57.2, da: { N2O4: 1 }, a: { NO2: 2 }, mol: 1, eventi: 14 },
 { id: 'caco3', t: 'CaCO₃(s) → CaO(s) + CO₂', dH: 178.3, da: {}, a: { CO2: 1 }, mol: 1, eventi: 20, fondo: [[['CaCO₃', 's', 1]], [['CaO', 's', 1]]] }
];
function rx(id) { return REAZIONI.filter(function (x) { return x.id === id; })[0]; }
function conta(c) { var n = 0, k; for (k in c) n += c[k]; return n; }
var COMPITI = [
 { id: 'slide 27', nome: 'Slide 27 · 5 mol da 10 a 1 atm', e: 'espandi', n: 5, T: 298, Pi: 10, Pf: 1, N: 1, prova: 'Con un solo passo w = −11,1 kJ. Aumenta i passi: il lavoro si avvicina a −28,5 kJ e il ΔS totale va a zero. (La slide scrive −37,2 e +58,5 J/K perché arrotonda w a 11,1 kJ.)' },
 { id: 'libro NH₃', nome: 'Dal libro · sintesi dell’ammoniaca', e: 'reagisci', r: 'nh3', libero: true, prova: 'Quattro moli di gas diventano due: il pistone scende e l’ambiente fa lavoro sul sistema, w = +4,95 kJ.' },
 { id: 'slide 20', nome: 'Slide 20 · CO + ½ O₂ → CO₂', e: 'reagisci', r: 'co', libero: true, prova: 'ΔH = −283 kJ. Quanto vale Δn dei gas? E quindi ΔU?' },
 { id: 'P5.8 c', nome: 'P5.8 c · combustione del metano', e: 'reagisci', r: 'ch4', libero: true, prova: 'L’acqua è liquida: i gas passano da 3 a 1 mole, Δn = −2.' },
 { id: 'P5.13 a', nome: 'P5.13 a · benzene nella bomba', e: 'reagisci', r: 'bz', libero: false, prova: 'A volume costante si misura ΔU. Δn = 6 − 7,5 = −1,5.' }
];

/* ---------- parte pura ---------- */
function scalda(n, cv, q) { var a = q / (n * cv), b = q / (n * (cv + R)); return { dTv: a, dTp: b, wp: -n * R * b, dUv: q, dUp: q - n * R * b, dHp: q, dHv: q + n * R * a }; }
/* pressioni esterne dopo ogni peso tolto (o messo): N pesi uguali */
function pressioni(Pi, Pf, N) { var P = [Pi]; for (var k = 1; k <= N; k++) P.push(Pi + (Pf - Pi) * k / N); return P; }
/* lavoro in J dopo k passi su N (N infinito: percorso reversibile, k da 0 a 1) */
function lavoro(n, T, Pi, Pf, N, k) {
 if (N === INF) return -n * R * T * Math.log(Pi / (Pi + (Pf - Pi) * (k === undefined ? 1 : k)));
 var P = pressioni(Pi, Pf, N), w = 0, j; for (j = 1; j <= (k === undefined ? N : k); j++) w -= n * R * T * (1 - P[j] / P[j - 1]); return w;
}
function entropie(n, T, Pi, Pf, N, k) {
 var P = k === undefined ? Pf : N === INF ? Pi + (Pf - Pi) * k : pressioni(Pi, Pf, N)[k], w = lavoro(n, T, Pi, Pf, N, k), s = n * R * Math.log(Pi / P); return { P: P, V: n * RL * T / P, w: w, q: -w, sis: s, amb: w / T, tot: s + w / T };
}
function minimoPassi(quota, Pi, Pf) { var N = 1; while (lavoro(1, 300, Pi, Pf, N) / lavoro(1, 300, Pi, Pf, INF) < quota && N < 500) N++; return N; }
function deltaN(r) { return (conta(r.a) - conta(r.da)) / r.mol; }
function reazione(r, T) { var d = deltaN(r), c = R * T * d / 1000; return { dn: d, RTdn: c, dH: r.dH, dU: r.dH - c, w: -c, n0: conta(r.da) / r.mol, n1: conta(r.a) / r.mol }; }
function segno(v, c) { return (v > 0 ? '+' : '') + num(v, c || 3); }
function metodoBilancio(q, w) {
 return ['Mettiti dal punto di vista del gas: ciò che entra è positivo, ciò che esce è negativo.', 'Calore: ' + (q > 0 ? 'il gas lo assorbe, q = +' + num(q) + ' J.' : q < 0 ? 'il gas lo cede, q = ' + num(q) + ' J.' : 'nessuno scambio, q = 0 (adiabatico).'), 'Lavoro: ' + (w > 0 ? 'il gas viene compresso, riceve lavoro, w = +' + num(w) + ' J.' : w < 0 ? 'il gas si espande e spende energia sull’ambiente, w = ' + num(w) + ' J.' : 'volume costante, w = 0.'), 'ΔU = q + w = ' + num(q) + (w < 0 ? ' − ' + num(-w) : ' + ' + num(w)) + ' = ' + segno(q + w) + ' J: l’energia interna ' + (q + w > 0 ? 'cresce.' : q + w < 0 ? 'cala.' : 'non cambia.')];
}
function metodoScalda(G, n, q) { var s = scalda(n, G.cv, q); return ['Volume costante: w = 0, tutto il calore resta nel gas. ΔT = q/(n·cv) = ' + num(q) + '/(' + num(n) + '·' + num(G.cv) + ') = ' + segno(s.dTv) + ' K, ΔU = q = ' + segno(q) + ' J.', 'Pressione costante: cp = cv + R = ' + num(G.cv) + ' + 8,31 = ' + num(G.cv + R) + ' J/(mol·K). ΔT = ' + num(q) + '/(' + num(n) + '·' + num(G.cv + R) + ') = ' + segno(s.dTp) + ' K.', 'Il gas ' + (q >= 0 ? 'si espande e spende' : 'si contrae e riceve') + ' lavoro: w = −P·ΔV = −n·R·ΔT = ' + segno(s.wp) + ' J.', 'ΔU = q + w = ' + segno(s.dUp) + ' J, mentre ΔH = q a pressione costante = ' + segno(q) + ' J.']; }
function metodoEspandi(n, T, Pi, Pf) {
 var Vi = n * RL * T / Pi, Vf = n * RL * T / Pf, e = entropie(n, T, Pi, Pf, INF), i = entropie(n, T, Pi, Pf, 1);
 return ['Volumi: Vi = nRT/Pi = ' + num(n) + '·0,08206·' + num(T) + '/' + num(Pi) + ' = ' + num(Vi) + ' L, Vf = ' + num(Vf) + ' L. A T costante un gas ideale ha ΔU = 0, quindi q = −w.', 'Reversibile: w = −nRT·ln(Vf/Vi) = −' + num(n) + '·8,314·' + num(T) + '·ln(' + num(Vf / Vi) + ') = ' + segno(e.w / 1000) + ' kJ, q = ' + segno(e.q / 1000) + ' kJ.', 'In un colpo solo contro Pf: w = −P·ΔV = −' + num(Pf) + '·(' + num(Vf) + ' − ' + num(Vi) + ')·101,3 J = ' + segno(i.w / 1000) + ' kJ.',
  'Entropia del sistema, uguale nei due casi: ΔS = q(rev)/T = nR·ln(Vf/Vi) = ' + segno(e.sis) + ' J/K.', 'Ambiente: ΔS = −q/T, cioè ' + segno(e.amb) + ' J/K nel caso reversibile e ' + segno(i.amb) + ' J/K in un colpo solo. Totale: 0 oppure ' + segno(i.tot) + ' J/K.'];
}
function metodoReagisci(r) { var z = reazione(r, T0); return ['Conta solo i gas: Δn = ' + num(z.n1, 2) + ' − ' + num(z.n0, 2) + ' = ' + (z.dn === 0 ? '0' : segno(z.dn, 2)) + ' mol. Solidi e liquidi non contano.', 'RTΔn = 8,314·298·(' + num(z.dn, 2) + ') = ' + segno(z.RTdn * 1000) + ' J = ' + segno(z.RTdn) + ' kJ. Attento a passare da J a kJ.', 'ΔU = ΔH − RTΔn = ' + num(r.dH, 4) + (z.RTdn > 0 ? ' − ' + num(z.RTdn) : ' + ' + num(-z.RTdn)) + ' = ' + dec(z.dU, 1) + ' kJ.', 'Pistone libero (P costante): q = ΔH. Pistone bloccato o bomba calorimetrica (V costante): w = 0 e q = ΔU.']; }

/* domande "Prevedi" */
function domanda(rnd) {
 function p(l) { return l[Math.floor(rnd() * l.length)]; }
 var t = p(['dU', 'dU', 'segno', 'wPV', 'dT', 'qserve', 'chi', 'wrev', 'wirr', 'dSsis', 'confronto', 'dStot', 'dn', 'dUr', 'dUr', 'qV', 'piu']), G = p(GAS), n, q, w, v, T, Pi, Pf, r, z, e;
 if (t === 'dU') { q = p([80, 120, 200, 250, 300, 450]) * p([1, -1]); w = p([50, 90, 150, 180, 320]) * p([1, -1]); return { tipo: t, sotto: 'segni', e: 'bilancio', q: q, w: w, testo: 'Un gas ' + (q > 0 ? 'assorbe ' : 'cede ') + Math.abs(q) + ' J di calore ' + (w < 0 ? 'e si espande compiendo ' + -w + ' J di lavoro sull’ambiente' : 'e viene compresso con ' + w + ' J di lavoro') + '. Quanto vale ΔU?', numero: q + w, tollAss: 0.6, unita: 'J', etichetta: 'ΔU =', spiega: 'q = ' + segno(q) + ' J, w = ' + segno(w) + ' J: ΔU = q + w = ' + (q + w === 0 ? '0' : segno(q + w)) + ' J. Positivo ciò che entra nel gas, negativo ciò che esce.' }; }
 if (t === 'segno') { v = p([['Un gas si espande e solleva il pistone. Il lavoro w è…', '-', 0, -200, 'Il gas spende energia sull’ambiente: w = −P·ΔV con ΔV > 0, quindi negativo.'], ['Un gas viene compresso dal pistone. Il lavoro w è…', '+', 0, 200, 'L’ambiente dà energia al gas: w = −P·ΔV con ΔV < 0, quindi positivo.'], ['Il gas cede calore a un bagno freddo. Il calore q è…', '-', -200, 0, 'Il calore esce dal sistema: q è negativo.'], ['Il gas assorbe calore dal fornello. Il calore q è…', '+', 200, 0, 'Il calore entra nel sistema: q è positivo.'], ['Il gas si scalda in un recipiente rigido. Il lavoro w è…', '0', 200, 0, 'Se il volume non cambia, ΔV = 0 e w = 0: tutto il calore va in energia interna.']]); return { tipo: t, sotto: 'segni', e: 'bilancio', q: v[2], w: v[3], testo: v[0], opzioni: [['+', 'positivo'], ['-', 'negativo'], ['0', 'zero']], giusta: v[1], spiega: v[4] }; }
 if (t === 'wPV') { var P = p([1, 1.5, 2, 3]), V1 = p([2, 4, 5, 10]), V2 = p([1, 6, 8, 12, 15]); if (V1 === V2) return domanda(rnd); w = -P * (V2 - V1) * 101.325; return { tipo: t, sotto: 'segni', e: 'bilancio', q: 0, w: L.limita(w, -500, 500), testo: 'Un gas passa da ' + V1 + ' L a ' + V2 + ' L contro una pressione esterna costante di ' + num(P, 2) + ' atm. Quanto vale w in joule? (1 L·atm = 101,3 J)', numero: w, toll: 0.01, unita: 'J', etichetta: 'w =', spiega: 'w = −P·ΔV = −' + num(P, 2) + '·(' + V2 + ' − ' + V1 + ') = ' + num(-P * (V2 - V1)) + ' L·atm = ' + num(w) + ' J. ' + (w < 0 ? 'Si espande: il lavoro esce.' : 'Si contrae: il lavoro entra.') }; }
 if (t === 'dT') { n = p([1, 2, 3, 4]); q = p([500, 800, 1000, 1500, 2000]); v = p([0, 1]); z = q / (n * (G.cv + (v ? R : 0))); return { tipo: t, sotto: 'cpcv', e: 'scalda', g: G.id, n: n, q: q, testo: n + ' mol di ' + G.nome + ' (cv = ' + num(G.cv) + ' J/(mol·K)) ricevono ' + q + ' J a ' + (v ? 'pressione' : 'volume') + ' costante. Di quanto sale la temperatura?', numero: z, toll: 0.02, unita: 'K', etichetta: 'ΔT =', spiega: v ? 'A pressione costante serve cp = cv + R = ' + num(G.cv + R) + ' J/(mol·K): ΔT = ' + q + '/(' + n + '·' + num(G.cv + R) + ') = ' + num(z) + ' K. Una parte del calore va in lavoro di espansione.' : 'A volume costante ΔT = q/(n·cv) = ' + q + '/(' + n + '·' + num(G.cv) + ') = ' + num(z) + ' K.' }; }
 if (t === 'qserve') { n = p([1, 2, 3, 5]); T = p([10, 20, 25, 40, 50]); v = p([0, 1]); q = n * (G.cv + (v ? R : 0)) * T; return { tipo: t, sotto: 'cpcv', e: 'scalda', g: G.id, n: n, q: q, testo: 'Quanto calore serve per scaldare di ' + T + ' K ' + n + ' mol di ' + G.nome + ' (cv = ' + num(G.cv) + ' J/(mol·K)) a ' + (v ? 'pressione' : 'volume') + ' costante?', numero: q, toll: 0.02, unita: 'J', etichetta: 'q =', spiega: 'q = n·' + (v ? 'cp·ΔT con cp = ' + num(G.cv) + ' + 8,31 = ' + num(G.cv + R) : 'cv·ΔT') + ': ' + n + '·' + num(G.cv + (v ? R : 0)) + '·' + T + ' = ' + num(q) + ' J.' }; }
 if (t === 'chi') { v = p([0, 1, 2]); return { tipo: t, sotto: 'cpcv', e: 'scalda', g: G.id, n: 1, q: 1500, testo: ['Due cilindri uguali con lo stesso gas ricevono lo stesso calore: uno ha il pistone bloccato, l’altro libero. Quale si scalda di più?', 'Per scaldare di 10 K la stessa quantità di gas, dove serve più calore?', 'Stesso gas, stesso calore ricevuto. In quale cilindro l’energia interna cresce di più?'][v], opzioni: [['V', 'quello con il pistone bloccato'], ['P', 'quello con il pistone libero'], ['=', 'è uguale']], giusta: v === 1 ? 'P' : 'V', spiega: 'Con il pistone libero il gas si espande e una parte del calore esce come lavoro. ' + ['Resta meno energia per scaldarsi: ΔT è più piccolo.', 'Quindi serve più calore per lo stesso ΔT: cp = cv + R.', 'Quindi ΔU = q + w è minore di q; con il pistone bloccato ΔU = q.'][v] }; }
 if (/^(wrev|wirr|dSsis|confronto|dStot)$/.test(t)) {
  n = p([1, 2, 3, 5]); T = p([298, 300, 350, 400]); Pi = p([4, 5, 8, 10]); Pf = p([1, 2]); if (rnd() < 0.2) { v = Pi; Pi = Pf; Pf = v; } e = entropie(n, T, Pi, Pf, INF); z = entropie(n, T, Pi, Pf, 1); var base = { tipo: t, sotto: 'espans', e: 'espandi', n: n, T: T, Pi: Pi, Pf: Pf, N: 1 }, te = n + ' mol di gas ideale a ' + T + ' K costanti passano da ' + Pi + ' a ' + Pf + ' atm', rapporto = Pi / Pf, k, o = {};
  if (t === 'wrev') { o = { N: INF, testo: te + ' in modo reversibile. Quanto vale il lavoro w?', numero: e.w / 1000, toll: 0.02, unita: 'kJ', etichetta: 'w =', spiega: 'w = −nRT·ln(Vf/Vi) = −nRT·ln(Pi/Pf) = −' + n + '·8,314·' + T + '·ln(' + num(rapporto) + ') = ' + num(e.w) + ' J = ' + num(e.w / 1000) + ' kJ. ΔU = 0, quindi q = ' + num(e.q / 1000) + ' kJ.' }; }
  if (t === 'wirr') { o = { testo: te + ' in un colpo solo, contro la pressione esterna finale. Quanto vale il lavoro w?', numero: z.w / 1000, toll: 0.02, unita: 'kJ', etichetta: 'w =', spiega: 'w = −Pf·(Vf − Vi) = −nRT·(1 − Pf/Pi) = −' + n + '·8,314·' + T + '·(' + num(1 - Pf / Pi) + ') = ' + num(z.w / 1000) + ' kJ. In modo reversibile sarebbe ' + num(e.w / 1000) + ' kJ.' }; }
  if (t === 'dSsis') { k = p([0, 1]); o = { N: k ? INF : 1, testo: te + (k ? ' in modo reversibile' : ' in un colpo solo (irreversibile)') + '. Quanto vale il ΔS del gas?', numero: e.sis, toll: 0.02, unita: 'J/K', etichetta: 'ΔS =', spiega: 'S è funzione di stato: si usa sempre il percorso reversibile, ΔS = nR·ln(Vf/Vi) = ' + n + '·8,314·ln(' + num(rapporto) + ') = ' + segno(e.sis) + ' J/K.' + (k ? '' : ' Con il calore vero (irreversibile) diviso T verrebbe un numero sbagliato.') }; }
  if (t === 'dStot') { if (Pf > Pi) return domanda(rnd); o = { testo: te + ' in un colpo solo contro ' + Pf + ' atm. Quanto vale il ΔS totale (sistema + ambiente)?', numero: z.tot, toll: 0.03, unita: 'J/K', etichetta: 'ΔS tot =', spiega: 'Sistema: nR·ln(' + num(rapporto) + ') = ' + segno(e.sis) + ' J/K. Ambiente: −q/T con q = ' + num(z.q / 1000) + ' kJ, cioè ' + num(z.amb) + ' J/K. Totale ' + segno(z.tot) + ' J/K, positivo: irreversibile.' }; }
  if (t === 'confronto') { if (Pf > Pi) return domanda(rnd); k = p([0, 1, 2]); o = { testo: 'La stessa espansione isoterma si fa in modo reversibile oppure in un colpo solo. ' + ['Il ΔS del gas è…', 'Il lavoro fatto dal gas (in valore assoluto) è…', 'Il ΔS totale, sistema più ambiente, è…'][k], opzioni: [['r', 'maggiore nel caso reversibile'], ['i', 'maggiore in un colpo solo'], ['=', 'uguale nei due casi']], giusta: ['=', 'r', 'i'][k], spiega: ['S è funzione di stato: dipende solo da inizio e fine.', 'Nel caso reversibile il gas spinge sempre contro la pressione più alta possibile: è l’area sotto tutta l’isoterma.', 'Vale 0 nel caso reversibile e più di 0 in un colpo solo: l’ambiente cede meno calore, quindi perde meno entropia.'][k] }; }
  for (k in o) base[k] = o[k]; return base;
 }
 r = p(REAZIONI); z = reazione(r, T0);
 if (t === 'dn') return { tipo: t, sotto: 'dhdu', e: 'reagisci', r: r.id, libero: true, testo: r.t + '. Quanto vale Δn dei gas, per la reazione come è scritta?', numero: z.dn, tollAss: 0.01, unita: 'mol', etichetta: 'Δn =', spiega: 'Moli di gas alla fine ' + num(z.n1, 2) + ', all’inizio ' + num(z.n0, 2) + ': Δn = ' + (z.dn === 0 ? '0' : segno(z.dn, 2)) + '. Solidi e liquidi non si contano.' };
 if (t === 'dUr') return { tipo: t, sotto: 'dhdu', e: 'reagisci', r: r.id, libero: false, testo: r.t + ' ha ΔH° = ' + num(r.dH, 4) + ' kJ a 298 K. Quanto vale ΔU°?', numero: z.dU, tollAss: Math.max(0.3, Math.abs(z.dU) * 0.0008), unita: 'kJ', etichetta: 'ΔU =', spiega: 'Δn(gas) = ' + (z.dn === 0 ? '0' : segno(z.dn, 2)) + ', RTΔn = ' + (z.dn === 0 ? '0' : segno(z.RTdn)) + ' kJ. ΔU = ΔH − RTΔn = ' + dec(z.dU, 1) + ' kJ.' };
 if (t === 'qV') { v = p([0, 1]); return { tipo: t, sotto: 'dhdu', e: 'reagisci', r: r.id, libero: !v, testo: v ? 'In una bomba calorimetrica (volume costante) il calore scambiato è uguale a…' : 'In un recipiente aperto, a pressione costante, il calore scambiato è uguale a…', opzioni: [['H', 'ΔH'], ['U', 'ΔU'], ['w', 'w'], ['S', 'TΔS totale']], giusta: v ? 'U' : 'H', spiega: v ? 'A volume costante w = 0, quindi q = ΔU.' : 'Proprio per questo si definisce H = U + PV: a P costante q = ΔU + PΔV = ΔH.' }; }
 if (r.dH > 0) return domanda(rnd);
 return { tipo: 'piu', sotto: 'dhdu', e: 'reagisci', r: r.id, libero: true, testo: r.t + ' è esotermica. Il calore ceduto a volume costante, rispetto a quello ceduto a pressione costante, è…', opzioni: [['m', 'minore'], ['p', 'maggiore'], ['=', 'uguale']], giusta: z.dn < 0 ? 'm' : z.dn > 0 ? 'p' : '=', spiega: 'Δn(gas) = ' + (z.dn === 0 ? '0' : segno(z.dn, 2)) + '. ' + (z.dn < 0 ? 'A pressione costante il gas si contrae e riceve lavoro, che si aggiunge al calore ceduto: a volume costante manca.' : z.dn > 0 ? 'A pressione costante il gas si espande e parte dell’energia esce come lavoro invece che come calore.' : 'Nessuna variazione di volume, nessun lavoro: ΔH = ΔU.') + ' ΔH = ' + num(r.dH, 4) + ' kJ, ΔU = ' + dec(z.dU, 1) + ' kJ.' };
}

/* ---------- interfaccia ---------- */
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, C = L.COL, CQ = '#e76624', CW = '#338ced', CU = '#00a888', S, G, W = null, W2 = null, geo = {}, o = {}, NMAX = 41;
 var st = { e: 'bilancio', q: 300, w: -120, g: gas('N2'), n: 1, qs: 1500, T: 298, Pi: 10, Pf: 1, N: 4, k: 0, v: 0, r: rx('nh3'), libero: true, xi: 0, meta: 0, ev: 0, cop: false, f: {} };
 var B = L.banco(el, { intro: 'Un gas, un pistone, un po’ di calore. <b>Trascina q e w</b>, scalda due cilindri diversi, <b>togli i pesi</b> uno alla volta, fai avvenire una reazione.', modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { modi(m); } });

 /* ----- stato ----- */
 function kFrazione() { return st.N === INF ? st.k / 60 : st.k; }
 function kMax() { return st.N === INF ? 60 : st.N; }
 function calcola() {
  if (st.e === 'bilancio') o = { dU: st.q + st.w, T: T0 + (st.q + st.w) / 20.8 };
  else if (st.e === 'scalda') { o = scalda(st.n, st.g.cv, st.qs); o.Tv = T0 + o.dTv; o.Tp = T0 + o.dTp; o.Vp = o.Tp / T0; }
  else if (st.e === 'espandi') { o = entropie(st.n, st.T, st.Pi, st.Pf, st.N, kFrazione()); o.fine = entropie(st.n, st.T, st.Pi, st.Pf, st.N); o.rev = entropie(st.n, st.T, st.Pi, st.Pf, INF); o.Vi = st.n * RL * st.T / st.Pi; o.Vf = st.n * RL * st.T / st.Pf; }
  else { o = reazione(st.r, T0); o.q = st.libero ? o.dH : o.dU; o.lav = st.libero ? o.w : 0; }
  letture();
 }
 function forma() { // frazione di corsa del pistone
  if (st.e === 'bilancio') return L.limita(0.52 - st.w / 1100, 0.18, 0.9);
  if (st.e === 'espandi') return (st.v || o.V) / Math.max(o.Vi, o.Vf) * 0.96;
  return !st.libero ? 0.85 : L.limita((o.n0 + (o.n1 - o.n0) * st.xi) / Math.max(o.n0, o.n1) * 0.85, 0.055, 0.9);
 }
 function sciame() { var sp = {}; ['He', 'N2', 'CO2', 'H2', 'NH3', 'CO', 'O2', 'Cl2', 'HCl', 'CH4', 'N2O', 'N2O4', 'NO2'].forEach(function (m) { var q = Mol.info(m); sp[m] = { m: q.m, r: q.r * 5 }; }); return L.sciame({ specie: sp, scala: 95 }); }
 function popola() {
  if (!geo.b1) return; if (!W) { W = sciame(); W2 = sciame(); var c = {}; if (st.e === 'reagisci') { c = {}; for (var m in st.r.da) c[m] = st.r.da[m] * st.r.eventi; } else c[st.e === 'bilancio' ? 'N2' : st.e === 'scalda' ? st.g.id : 'N2'] = st.e === 'scalda' ? Math.round(16 + 6 * Math.min(4, st.n)) : 30; W.imposta(c, geo.b1); if (st.e === 'scalda' && geo.b2) W2.imposta(c, geo.b2); st.ev = 0; }
  W.T = st.e === 'bilancio' ? o.T : st.e === 'scalda' ? o.Tv : st.e === 'espandi' ? st.T : T0; W2.T = o.Tp || T0;
 }
 function casella(nome, z, w) { var b = { x0: z.x0 + 2, x1: z.x1 - 2, y0: z.y0 + 2, y1: z.y1 - (nome === 'b1' && st.e === 'reagisci' && st.r.fondo ? 12 : 2) }, p = geo[nome]; if (p && w && (Math.abs(p.y0 - b.y0) + Math.abs(p.x0 - b.x0) + Math.abs(p.x1 - b.x1) + Math.abs(p.y1 - b.y1) > 0.5)) w.riporta(p, b); geo[nome] = b; if (!W) popola(); if (nome === 'b2' && W2 && !W2.p.length) { var c = {}; c[st.g.id] = W.p.length; W2.imposta(c, b); } return b; }
 function molecole(w, z, r) { var x = S.x; x.save(); x.beginPath(); x.rect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0); x.clip(); if (w) w.p.forEach(function (p) { Mol.disegna(S, p.sp, p.x, p.y, p.a, r); }); x.restore(); if (w) O.lampi(S, w.lampi); }
 /* freccia di calore o lavoro: v > 0 entra */
 function freccia(x0, y0, x1, y1, v, max, col, testo, tx, ty, al) { var sp = 3 + 6 * Math.min(1, Math.abs(v) / max); if (Math.abs(v) > max * 1e-6) S.freccia(v > 0 ? x0 : x1, v > 0 ? y0 : y1, v > 0 ? x1 : x0, v > 0 ? y1 : y0, col, sp); testo.forEach(function (t, i) { S.scrivi(t, tx, ty + i * 18, { a: al || 'center', d: i ? 12.5 : 14, p: i ? 400 : 700, c: i ? C.mu : C.tx }); }); }

 /* ----- figure ----- */
 function disegna(S) { S.fondo(); ({ bilancio: figBilancio, scalda: figScalda, espandi: figEspandi, reagisci: figReagisci })[st.e](S); }
 function kJ(v) { return Math.abs(v) >= 1000 ? segno(v / 1000) + ' kJ' : segno(Math.round(v)) + ' J'; }
 function figBilancio(S) {
  var l = !S.stretta, c = l ? { x: 214, y: 84, w: 168, h: 226 } : { x: 100, y: 74, w: 104, h: 164 }, cx = c.x + c.w / 2, cop = st.cop, cq = cop && st.f.celaQ, cw = cop && st.f.celaW, x = S.x;
  O.fornello(S, cx, c.y + c.h + 3, c.w * 0.7, st.q / 500, S.t); var z = O.cilindro(S, { x: c.x, y: c.y, w: c.w, h: c.h, f: forma(), asta: l ? 38 : 28, tetto: l ? 26 : 34 }); casella('b1', z, W); popola(); molecole(W, z, l ? 6 : 5);
  var ym = (z.y0 + z.y1) / 2; freccia(c.x - (l ? 92 : 60), ym, c.x - 8, ym, st.q, 500, CQ, [cq ? 'q = ?' : 'q = ' + segno(st.q) + ' J', cq ? '' : st.q > 0 ? 'entra' : st.q < 0 ? 'esce' : ''], c.x - (l ? 98 : 50), ym - (l ? 30 : 36), 'center');
  var ya = z.y0 - 24, xa = cx + (l ? 58 : 40); freccia(xa, ya - (l ? 66 : 48), xa, ya, st.w, 500, CW, [cw ? 'w = ?' : 'w = ' + segno(st.w) + ' J', cw ? '' : st.w > 0 ? 'entra: il gas è compresso' : st.w < 0 ? 'esce: il gas spinge' : 'il volume non cambia'], l ? c.x + c.w + 16 : c.x + c.w + 8, ya - (l ? 48 : 34), 'left');
  x.save(); x.setLineDash([6, 5]); x.strokeStyle = 'rgba(255,210,74,.6)'; x.lineWidth = 1.5; S.tondo(c.x - 14, z.y0 - 20, c.w + 28, z.y1 - z.y0 + 30, 12); x.stroke(); x.restore(); if (l) S.scrivi('sistema: il gas', c.x - 14, z.y1 + 26, { d: 12, c: C.s, a: 'right' });
  var bx = l ? { a: 520, b: 62, w: 280, h: 296 } : { a: 236, b: 96, w: 178, h: 190 }; geo.y = O.barreSegno(S, bx.a, bx.b, bx.w, bx.h, [{ nome: 'q', v: st.q, testo: segno(st.q) + (l ? ' J' : ''), colore: CQ, coperto: cq }, { nome: 'w', v: st.w, testo: segno(st.w) + (l ? ' J' : ''), colore: CW, coperto: cw }, { nome: 'ΔU', v: o.dU, testo: (o.dU === 0 ? '0' : segno(o.dU)) + (l ? ' J' : ''), colore: CU, coperto: cop }], { max: 1000, titolo: l ? 'ΔU = q + w' : '', larga: 56, scarto: cop ? 0 : 12, giu: 26 }); geo.bar = bx;
 }
 function figScalda(S) {
  var l = !S.stretta, A = l ? { x: 44, y: 84, w: 140, h: 224 } : { x: 14, y: 70, w: 84, h: 156 }, D = l ? { x: 254, y: 84, w: 140, h: 224 } : { x: 122, y: 70, w: 84, h: 156 }, cop = st.cop, u = 0.36, m = Math.max(Math.abs(st.qs), 1), fq = st.qs / (4000 * st.n);
  [[A, u, true, 'b1', 'V costante', o.Tv], [D, Math.min(0.96, u * (cop ? 1 : o.Vp)), false, 'b2', 'P costante', o.Tp]].forEach(function (q) {
   var c = q[0], cx = c.x + c.w / 2; O.fornello(S, cx, c.y + c.h + 3, c.w * 0.75, fq > 0 ? 0.25 + 0.75 * fq : fq < 0 ? -0.8 : 0, S.t); var z = O.cilindro(S, { x: c.x, y: c.y, w: c.w, h: c.h, f: q[1], asta: l ? 34 : 24, tetto: 40, bloccato: q[2] }); casella(q[3], z, q[2] ? W : W2); popola(); molecole(q[2] ? W : W2, z, l ? 5.6 : 4.4);
   S.scrivi(q[4], cx, l ? 30 : 24, { a: 'center', d: 14, p: 700 }); S.scrivi(q[2] ? 'pistone bloccato' : 'pistone libero', cx, l ? 48 : 41, { a: 'center', d: 12, c: C.mu });
   S.scrivi(cop ? 'T = ?' : 'T = ' + dec(q[5], 0) + ' K', cx, c.y + c.h + (l ? 68 : 62), { a: 'center', d: 14.5, p: 700 }); S.scrivi(cop ? '' : q[2] ? 'P = ' + num(o.Tv / T0) + ' atm' : 'V = ' + num(st.n * RL * o.Tp) + ' L', cx, c.y + c.h + (l ? 88 : 80), { a: 'center', d: 12.5, c: C.mu });
  });
  function g3(a, b, w, hh, t, v) { O.barreSegno(S, a, b, w, hh, [{ nome: 'q', v: v[0], testo: kJ(v[0]), colore: CQ }, { nome: 'w', v: v[1], testo: v[1] ? kJ(v[1]) : '0', colore: CW, coperto: cop }, { nome: 'ΔU', v: v[2], testo: kJ(v[2]), colore: CU, coperto: cop }], { max: m * 1.02, titolo: t, zero: st.qs >= 0 ? 0.62 : 0.38, giu: l ? 26 : 17, larga: 44 }); }
  if (l) { g3(424, 92, 186, 216, 'V costante', [st.qs, 0, o.dUv]); g3(622, 92, 186, 216, 'P costante', [st.qs, o.wp, o.dUp]); } else { g3(222, 56, 190, 92, 'V costante', [st.qs, 0, o.dUv]); g3(222, 214, 190, 92, 'P costante', [st.qs, o.wp, o.dUp]); }
 }
 function figEspandi(S) {
  var l = !S.stretta, c = l ? { x: 70, y: 104, w: 176, h: 246 } : { x: 28, y: 84, w: 126, h: 186 }, cx = c.x + c.w / 2, cop = st.cop, x = S.x, giu = c.y + c.h;
  // bagno termostatico
  x.save(); x.fillStyle = 'rgba(80,150,235,.16)'; S.tondo(c.x - 26, giu - (l ? 120 : 88), c.w + 52, l ? 146 : 108, 12); x.fill(); x.strokeStyle = 'rgba(150,190,255,.45)'; x.lineWidth = 1.5; x.stroke(); x.restore(); S.scrivi('bagno a ' + num(st.T) + ' K', cx, giu + (l ? 19 : 15), { a: 'center', d: 12.5, c: '#bfe0ff' });
  var z = O.cilindro(S, { x: c.x, y: c.y, w: c.w, h: c.h, f: forma(), asta: l ? 26 : 18, tetto: 4 }); casella('b1', z, W); popola(); molecole(W, z, l ? 5.6 : 4.6);
  // pesi sul piattello: quelli che mancano da togliere (o già messi) più quello che resta
  var np = st.N <= 12 ? st.N : 12, fatti = kFrazione() / (st.N === INF ? 1 : st.N), via = st.Pf < st.Pi ? Math.ceil(np * (1 - fatti) - 1e-9) : Math.floor(np * fatti + 1e-9), hp = Math.min(l ? 11 : 8, (l ? 96 : 66) / np), i; for (i = 0; i <= via; i++) { x.fillStyle = O.lin(x, cx - 40, 0, cx + 40, 0, i ? [[0, '#6b5a34'], [0.5, '#e2c27a'], [1, '#6b5a34']] : [[0, '#3c4568'], [0.5, '#a3afd6'], [1, '#3c4568']]); S.tondo(cx - (i ? 34 : 40), z.py - 7 - (i ? 9 + i * hp : 9), i ? 68 : 80, i ? hp - 1.2 : 9, 2.5); x.fill(); }
  S.scrivi('P = ' + num(o.P) + ' atm', cx + (l ? 48 : 46), Math.max(16, z.py - 14 - via * hp * 0.5), { d: 14, p: 700 });
  // calore che entra dal bagno mentre il gas spinge
  var att = !cop && Math.abs((st.v || o.V) / o.V - 1) > 0.004; if (att || (!S.viva && !cop && st.k > 0)) [0.3, 0.7].forEach(function (f) { var Y = giu - (l ? 88 : 62) * f - 8, s = o.w < 0 ? 1 : -1; S.freccia(s > 0 ? c.x - 24 : c.x + 6, Y, s > 0 ? c.x + 6 : c.x - 24, Y, CQ, 4); S.freccia(s > 0 ? c.x + c.w + 24 : c.x + c.w - 6, Y, s > 0 ? c.x + c.w - 6 : c.x + c.w + 24, Y, CQ, 4); });
  // lavoro fatto e massimo possibile
  var lw = l ? { a: 304, b: 118, w: 224 } : null, tot = Math.abs(o.rev.w), max = Math.max(tot, Math.abs(o.fine.w)); if (l) {
   S.scrivi(o.rev.w < 0 ? 'lavoro fatto dal gas' : 'lavoro speso sul gas', lw.a, 92, { d: 13, p: 700 }); x.save(); x.fillStyle = 'rgba(159,180,255,.12)'; S.tondo(lw.a, lw.b, lw.w, 22, 6); x.fill(); if (!cop) { x.fillStyle = CW; S.tondo(lw.a, lw.b, Math.max(2, lw.w * Math.abs(o.w) / max), 22, 6); x.fill(); } var X = lw.a + lw.w * tot / max; x.restore(); S.riga(X - 1, lw.b - 6, X - 1, lw.b + 28, '#fff', 2.5, [4, 3]);
   S.scrivi(cop ? '?' : num(Math.abs(o.w) / 1000) + ' kJ', lw.a, lw.b + 44, { d: 14, p: 700 }); if (!cop) S.scrivi('reversibile ' + num(tot / 1000) + ' kJ', lw.a + lw.w, lw.b + 44, { a: 'right', d: 12.5, c: C.mu });
   S.scrivi('ΔU = 0 perché T non cambia,', lw.a, 214, { d: 12.5, c: C.mu }); S.scrivi('quindi q = −w' + (cop ? '' : ' = ' + segno(o.q / 1000) + ' kJ'), lw.a, 232, { d: 12.5, c: C.mu }); S.scrivi('passo ' + (st.N === INF ? 'infinitesimo' : st.k + ' di ' + st.N), lw.a, 268, { d: 13.5, p: 600 }); S.scrivi('V = ' + num(o.V) + ' L', lw.a, 290, { d: 13.5, p: 600 });
  }
  var mS = Math.max(Math.abs(o.rev.sis), Math.abs(o.fine.amb), Math.abs(o.fine.tot)) * 1.12, bs = l ? { a: 566, b: 84, w: 240, h: 262 } : { a: 214, b: 56, w: 202, h: 224 }; O.barreSegno(S, bs.a, bs.b, bs.w, bs.h, [{ nome: 'sistema', v: o.sis, testo: Math.abs(o.sis) < 1e-9 ? '0' : segno(o.sis), colore: '#d28e05', coperto: cop }, { nome: 'ambiente', v: o.amb, testo: Math.abs(o.amb) < 1e-9 ? '0' : segno(o.amb), colore: '#9887ef', coperto: cop }, { nome: 'totale', v: o.tot, testo: Math.abs(o.tot) < 1e-9 * Math.abs(o.sis) + 1e-12 ? '0' : segno(o.tot), colore: '#e24d8b', coperto: cop }], { max: mS, titolo: 'ΔS (J/K)', larga: 48, giu: 30 });
 }
 function figReagisci(S) {
  var l = !S.stretta, c = l ? { x: 128, y: 78, w: 214, h: 270 } : { x: 62, y: 74, w: 132, h: 196 }, cx = c.x + c.w / 2, cop = st.cop, r = st.r, x = S.x, giu = c.y + c.h;
  S.scrivi(r.t, l ? 26 : S.W / 2, 26, { d: l ? 16 : 14, p: 700, a: l ? 'left' : 'center' }); S.scrivi(st.libero ? 'pistone libero: P costante' : 'pistone bloccato: V costante (bomba)', l ? 26 : S.W / 2, 45, { d: 12.5, c: C.mu, a: l ? 'left' : 'center' });
  var z = O.cilindro(S, { x: c.x, y: c.y, w: c.w, h: c.h, f: forma(), asta: l ? 20 : 14, tetto: 52, bloccato: !st.libero });
  // solidi e liquidi sul fondo
  (r.fondo || []).forEach(function (lista, dopo) { lista.forEach(function (s) { var q = dopo ? st.xi : 1 - st.xi; if (q < 0.02) return; if (s[1] === 'l') { x.save(); x.fillStyle = s[0] === 'H₂O' ? 'rgba(90,160,255,.55)' : 'rgba(255,205,110,.5)'; S.tondo(c.x + 3, giu - 12 * q - 1, c.w - 6, 12 * q, 5); x.fill(); x.restore(); } else Mol.granelli(S, Math.round(16 * q), { C: '#59607c', 'CaCO₃': '#e8ecf8', CaO: '#c9b98e' }[s[0]] || '#ddd', cx + (r.fondo[0].length && r.fondo[1].length ? (dopo ? 0.24 : -0.24) * c.w : 0), giu - 2, c.w * 0.4, 5.5); S.scrivi(s[0] + '(' + s[1] + ')', cx + (dopo ? 0.26 : -0.26) * c.w, giu + 20, { a: 'center', d: 12.5, c: C.mu }); }); });
  casella('b1', z, W); popola(); molecole(W, z, l ? 5.8 : 4.6); if (!S.viva && st.ev !== Math.round(st.xi * r.eventi)) seguiReazione(99);
  // calore attraverso la parete
  var vq = o.q * (cop ? 1 : 1), ym = (Math.max(z.y0, giu - 60) + giu) / 2; if (cop && st.f.celaSegno) S.scrivi('q = ?', c.x - 54, ym, { a: 'center', d: 14, p: 700 }); else freccia(c.x - (l ? 88 : 48), ym, c.x - 8, ym, vq, 900, CQ, [cop ? 'q = ?' : l ? 'q = ' + num(o.q, 4) : 'q', cop ? '' : l ? (o.q < 0 ? 'kJ, esce' : 'kJ, entra') : ''], c.x - (l ? 62 : 32), ym - (l ? 34 : 16));
  S.scrivi('gas: ' + num(o.n0, 2) + ' mol → ' + (cop && st.f.celaN ? '?' : num(o.n1, 2) + ' mol'), l ? cx : c.x + c.w / 2, giu + (r.fondo ? 42 : 24), { a: 'center', d: 13.5, p: 600 }); if (!st.libero && !cop) S.scrivi(o.n0 > 0 ? 'P: 1 → ' + num((o.n0 + (o.n1 - o.n0) * st.xi) / o.n0) + ' atm' : 'P sale con il gas prodotto', cx, giu + (r.fondo ? 60 : 42), { a: 'center', d: 12.5, c: C.mu });
  // conto dell'energia
  var bx = l ? { a: 440, b: 96, w: 360, h: 246 } : { a: 212, b: 92, w: 204, h: 178 }, m = Math.max(Math.abs(o.dH), Math.abs(o.dU)) * 1.12; O.barreSegno(S, bx.a, bx.b, bx.w, bx.h, [{ nome: st.libero ? 'q = ΔH' : 'q', v: o.q, testo: num(o.q, 4), colore: CQ, coperto: cop }, { nome: 'w', v: o.lav, testo: o.lav === 0 ? '0' : segno(o.lav), colore: CW, coperto: cop }, { nome: st.libero ? 'ΔU' : 'ΔU = q', v: o.dU, testo: num(o.dU, 4), colore: CU, coperto: cop }], { scala: bx.h * 0.88 / m, titolo: l ? 'per la reazione scritta (kJ)' : 'kJ', zero: o.dH < 0 ? 0.12 : 0.88, larga: 62, giu: 30 });
 }
 /* molecole che reagiscono: porta gli eventi disegnati a quelli dell'avanzamento */
 function seguiReazione(max) { var t = Math.round(st.xi * st.r.eventi), q = 0; while (W && st.ev !== t && q++ < max) { var s = t > st.ev ? 1 : -1, ok = W.converti(s > 0 ? st.r.da : st.r.a, s > 0 ? st.r.a : st.r.da, geo.b1, [(geo.b1.x0 + geo.b1.x1) / 2, geo.b1.y1 - 10]); if (!ok) { st.ev = t; break; } st.ev += s; } }

 S = L.scena({ nome: 'Gas in un cilindro con pistone', file: 'cilindro', larga: [820, 440], stretta: [420, 344], animata: true, riserva: 78, disegna: disegna,
  descrivi: function () {
   if (st.cop) return 'Risultato coperto: rispondi alla domanda.'; if (st.e === 'bilancio') return 'q ' + num(st.q) + ' joule, w ' + num(st.w) + ' joule, delta U ' + num(o.dU) + ' joule.'; if (st.e === 'scalda') return 'Con ' + num(st.qs) + ' joule a volume costante si arriva a ' + dec(o.Tv, 0) + ' kelvin, a pressione costante a ' + dec(o.Tp, 0) + '.';
   if (st.e === 'espandi') return 'Pressione ' + num(o.P) + ' atmosfere, volume ' + num(o.V) + ' litri, lavoro ' + num(o.w / 1000) + ' chilojoule, delta S totale ' + num(o.tot) + ' joule su kelvin.'; return st.r.t + ' con pistone ' + (st.libero ? 'libero' : 'bloccato') + ': q ' + num(o.q, 4) + ', w ' + num(o.lav) + ', delta U ' + num(o.dU, 4) + ' chilojoule.';
  },
  maniglie: function () {
   if (st.e !== 'bilancio' || !geo.y || st.cop) return []; var b = geo.bar, M = []; [['q', 0, 'Calore q'], ['w', 1, 'Lavoro w']].forEach(function (m) { if (st.f[m[0]]) return; M.push({ id: m[0], nome: m[2], x: b.a + b.w / 3 * (m[1] + 0.5), y: geo.y(st[m[0]]), r: 24, segno: 10, verso: 'y', cursore: 'ns-resize', dentro: function (X, Y) { return Math.abs(X - b.a - b.w / 3 * (m[1] + 0.5)) < 34 && Y > b.b - 6 && Y < b.b + b.h + 6; }, muovi: function (X, Y) { metteQW(m[0], (b.b + b.h / 2 - Y) / (b.h / 2) * 1000); }, passo: function (dx, dy, big) { metteQW(m[0], st[m[0]] + (dx - dy) * (big ? 100 : 10)); }, valore: function () { return segno(st[m[0]]) + ' J'; } }); }); return M;
  },
  daCapo: function () { if (B.modoOra !== 'esplora') { B.modo(B.modoOra); return; } if (st.e === 'espandi') azzera(); else if (st.e === 'reagisci') { st.xi = 0; st.meta = 0; W = null; aggiorna(); } else vai(st.e, {}); },
  passo: function (dt) {
   if (W && geo.b1) W.passo(dt, geo.b1, 'gas'); if (W2 && geo.b2 && st.e === 'scalda') W2.passo(dt, geo.b2, 'gas');
   if (st.e === 'espandi') { var V = o.V; st.v += (V - st.v) * Math.min(1, dt * (st.N === INF ? 30 : 5)); if (st.auto) { st.att = (st.att || 0) + dt; if (st.att > (st.N === INF ? 0.05 : st.N > 12 ? 0.12 : 0.8)) { st.att = 0; if (st.k < kMax()) togli(); else st.auto = false; } } }
   if (st.e === 'reagisci' && Math.abs(st.meta - st.xi) > 1e-4) { st.xi += L.limita(st.meta - st.xi, -dt * 0.32, dt * 0.32); if (cX) cX.metti(parseFloat(st.xi.toFixed(2))); } if (st.e === 'reagisci') seguiReazione(1);
  } });
 B.sx.appendChild(S.el);
 var R1 = L.letture('abcdef'.split('').map(function (k) { return { id: k, nome: k }; })); B.sx.appendChild(R1.el);
 function letture() {
  var c = st.cop, V;
  if (st.e === 'bilancio') V = [['q', c && st.f.celaQ ? null : segno(st.q), 'J'], ['w', c && st.f.celaW ? null : segno(st.w), 'J'], ['ΔU = q + w', c ? null : o.dU === 0 ? '0' : segno(o.dU), 'J'], ['Volume', c && st.f.celaW ? null : st.w > 0 ? 'cala' : st.w < 0 ? 'cresce' : 'uguale']];
  else if (st.e === 'scalda') V = [['cv (J/mol·K)', num(st.g.cv)], ['cp = cv + R', c ? null : num(st.g.cv + R)], ['ΔT a V costante', c ? null : segno(o.dTv), 'K'], ['ΔT a P costante', c ? null : segno(o.dTp), 'K'], ['w a P costante', c ? null : segno(o.wp), 'J'], ['ΔU a P costante', c ? null : segno(o.dUp), 'J']];
  else if (st.e === 'espandi') V = [['P sul pistone', num(o.P), 'atm'], ['V', num(o.V), 'L'], ['w finora', c ? null : num(o.w / 1000), 'kJ'], ['q finora', c ? null : num(o.q / 1000), 'kJ'], ['ΔS sistema', c ? null : num(o.sis), 'J/K'], ['ΔS totale', c ? null : Math.abs(o.tot) < 1e-9 * Math.abs(o.sis) + 1e-12 ? '0' : num(o.tot), 'J/K']];
  else V = [['Δn dei gas', c && st.f.celaN ? null : o.dn === 0 ? '0' : segno(o.dn, 2), 'mol'], ['RTΔn', c ? null : o.dn === 0 ? '0' : segno(o.RTdn), 'kJ'], ['ΔH', c && st.f.celaH ? null : num(o.dH, 4), 'kJ'], ['ΔU', c ? null : dec(o.dU, 1), 'kJ'], ['Calore scambiato', c ? null : dec(o.q, 1), 'kJ'], ['Lavoro', c ? null : o.lav === 0 ? '0' : segno(o.lav), 'kJ']];
  'abcdef'.split('').forEach(function (k, i) { if (!V[i]) { R1.mostra(k, false); return; } R1.mostra(k, true); R1.nome(k, V[i][0]); R1.metti(k, V[i][1], '', V[i][2] || ''); });
 }

 /* ----- grafico ----- */
 G = L.grafico({ nome: 'grafico del cilindro', alto: 214, x: { nome: 'x', min: 0, max: 1 }, y: { nome: 'y' }, serie: [], onx: function (v) { if (st.e === 'scalda' && !st.cop && !st.f.q) metteQ(v); } });
 var pannG = L.gruppo(null, [G.el]), metodoEl = h('div');
 function grafico() {
  var cop = st.cop; pannG.style.display = st.e === 'scalda' || st.e === 'espandi' ? '' : 'none';
  if (st.e === 'scalda') { var a = -1500 * st.n, b = 4000 * st.n; G.metti({ x: { nome: 'calore ricevuto', unita: 'J', min: a, max: b }, y: { nome: 'T', unita: 'K', daZero: false }, serie: cop ? [] : [{ id: 'v', nome: 'V costante, pendenza 1/(n·cv)', breve: 'V', colore: L.SERIE[0], punti: [[a, T0 + a / st.n / st.g.cv], [b, T0 + b / st.n / st.g.cv]] }, { id: 'p', nome: 'P costante, pendenza 1/(n·cp)', breve: 'P', colore: L.SERIE[1], punti: [[a, T0 + a / st.n / (st.g.cv + R)], [b, T0 + b / st.n / (st.g.cv + R)]] }], segni: [], punti: cop ? [] : [{ x: st.qs, y: o.Tv }, { x: st.qs, y: o.Tp, vuoto: true }] }); }
  if (st.e === 'espandi') {
   var c = st.n * RL * st.T, V0 = Math.min(o.Vi, o.Vf), V1 = Math.max(o.Vi, o.Vf), iso = [], k, P = [], K = kFrazione(); for (k = 0; k <= 60; k++) { var v = V0 * Math.pow(V1 / V0, k / 60); iso.push([v, c / v]); }
   if (st.N === INF) { for (k = 0; k <= 40; k++) { var pr = st.Pi + (st.Pf - st.Pi) * K * k / 40; P.push([c / pr, pr]); } } else { var pp = pressioni(st.Pi, st.Pf, st.N); for (k = 1; k <= st.k; k++) { P.push([c / pp[k - 1], pp[k]]); P.push([c / pp[k], pp[k]]); } }
   G.metti({ x: { nome: 'V', unita: 'L', min: 0, max: V1 * 1.04 }, y: { nome: 'P', unita: 'atm' }, serie: [{ id: 'i', nome: 'isoterma PV = nRT', breve: '', colore: L.SERIE[0], tratto: [], punti: iso }].concat(cop ? [] : [{ id: 'w', nome: 'pressione sul pistone: l’area è il lavoro', breve: '', colore: L.SERIE[1], tratto: [], area: 0.28, punti: P }]), segni: [], punti: [{ x: o.V, y: o.P }] });
  }
  if (B.modoOra === 'esplora') L.passi(metodoEl, st.e === 'bilancio' ? metodoBilancio(st.q, st.w) : st.e === 'scalda' ? metodoScalda(st.g, st.n, st.qs) : st.e === 'espandi' ? metodoEspandi(st.n, st.T, st.Pi, st.Pf) : metodoReagisci(st.r));
 }
 function aggiorna() { calcola(); popola(); if (st.e === 'espandi' && (!st.v || (!S.viva && L.quieto()))) st.v = o.V; grafico(); S.ridisegna(); }
 function metteQW(k, v) { st[k] = L.limita(Math.round(v / 10) * 10, -500, 500); if (k === 'q' && cQ) cQ.metti(st.q); if (k === 'w' && cW) cW.metti(st.w); aggiorna(); S.tocca(); }
 function metteQ(v) { st.qs = L.limita(v, -1500 * st.n, 4000 * st.n); if (cQ) cQ.metti(parseFloat(st.qs.toPrecision(3))); aggiorna(); S.tocca(); }
 function azzera() { st.k = 0; st.auto = false; aggiorna(); if (!S.viva) st.v = o.V; S.ridisegna(); }
 function togli() { if (st.k < kMax()) st.k++; aggiorna(); if (!S.viva) { S.tocca(); if (!S.viva) { st.v = o.V; S.ridisegna(); } } if (L.quieto()) st.v = o.V; }
 function metteXi(v) { st.meta = v; if (L.quieto()) { st.xi = v; if (cX) cX.metti(v); } S.tocca(); if (!S.viva) { st.xi = v; } aggiorna(); }

 /* ----- comandi ----- */
 var boxC = h('div', { style: 'display:contents' }), cQ, cW, cX, pE = L.scelta({ nome: 'Esperimento', riga: true, opzioni: [['bilancio', 'q e w'], ['scalda', 'Scalda'], ['espandi', 'Espandi'], ['reagisci', 'Reagisci']], val: 'bilancio', onch: function (e) { st.compito = null; vai(e, {}); } });
 function vai(e, q) {
  st.e = e; pE.metti(e); geo = {}; W = W2 = null; st.auto = false;
  if (e === 'bilancio') { st.q = q.q === undefined ? 300 : q.q; st.w = q.w === undefined ? -120 : q.w; }
  if (e === 'scalda') { st.g = gas(q.g || 'N2'); st.n = q.n || 1; st.qs = q.q === undefined ? 1500 : q.q; }
  if (e === 'espandi') { st.n = q.n || 5; st.T = q.T || 298; st.Pi = q.Pi || 10; st.Pf = q.Pf || 1; st.N = q.N || 4; st.k = q.k || 0; st.v = 0; }
  if (e === 'reagisci') { st.r = rx(q.r || 'nh3'); st.libero = q.libero !== false; st.xi = st.meta = q.xi || 0; }
  comandi(); aggiorna();
 }
 function apri(v) { var c = COMPITI.filter(function (q) { return q.id === v; })[0]; if (!c) return; st.compito = c; vai(c.e, c); S.tocca(); }
 function comandi() {
  boxC.innerHTML = ''; cQ = cW = cX = null; var f = st.f, A = []; if (!f.exp) A.push(pE.el);
  if (!f.exp && (st.e === 'espandi' || st.e === 'reagisci')) { var lista = COMPITI.filter(function (c) { return c.e === st.e; }); A.push(L.menu({ nome: 'Dati di un compito', opzioni: [['', 'nessuno']].concat(lista.map(function (c) { return [c.id, c.nome]; })), val: st.compito ? st.compito.id : '', onch: function (v) { if (v) apri(v); else { st.compito = null; comandi(); } } }).el); if (st.compito) A.push(h('p', { class: 'lb-nt', text: st.compito.prova })); }
  if (st.e === 'bilancio') { if (!f.q) { cQ = L.cursore({ nome: 'Calore q', min: -500, max: 500, passo: 10, val: st.q, unita: 'J', numero: true, onch: function (v) { metteQW('q', v); } }); A.push(cQ.el); } if (!f.w) { cW = L.cursore({ nome: 'Lavoro w', min: -500, max: 500, passo: 10, val: st.w, unita: 'J', numero: true, onch: function (v) { metteQW('w', v); } }); A.push(cW.el); } }
  if (st.e === 'scalda') {
   if (!f.g) A.push(L.menu({ nome: 'Gas', opzioni: GAS.map(function (x) { return [x.id, x.nome + ' (cv = ' + num(x.cv) + ')']; }), val: st.g.id, onch: function (v) { st.g = gas(v); W = W2 = null; aggiorna(); S.tocca(); } }).el); if (!f.n) A.push(L.cursore({ nome: 'Moli', min: 0.5, max: 4, passo: 0.5, val: st.n, unita: 'mol', dec: 1, onch: function (v) { st.n = v; W = W2 = null; cQ.limiti(-1500 * v, 4000 * v); metteQ(st.qs); } }).el);
   if (!f.q) { cQ = L.cursore({ nome: 'Calore dato a tutti e due', min: -1500 * st.n, max: 4000 * st.n, val: st.qs, unita: 'J', numero: true, due: true, onch: metteQ }); A.push(cQ.el); }
  }
  if (st.e === 'espandi') {
   if (!f.n) A.push(L.cursore({ nome: 'Moli', min: 1, max: 10, passo: 1, val: st.n, unita: 'mol', numero: true, minVero: 0.01, onch: function (v) { st.n = v; azzera(); } }).el); if (!f.T) A.push(L.cursore({ nome: 'Temperatura', min: 200, max: 600, passo: 1, val: st.T, unita: 'K', numero: true, onch: function (v) { st.T = v; azzera(); } }).el);
   if (!f.Pi) A.push(L.cursore({ nome: 'P iniziale', min: 1, max: 20, passo: 0.5, val: st.Pi, unita: 'atm', numero: true, minVero: 0.1, onch: function (v) { st.Pi = v; if (Math.abs(st.Pi - st.Pf) < 0.05) st.Pf = v / 2; azzera(); } }).el); if (!f.Pf) A.push(L.cursore({ nome: 'P finale', min: 1, max: 20, passo: 0.5, val: st.Pf, unita: 'atm', numero: true, minVero: 0.1, onch: function (v) { st.Pf = v; if (Math.abs(st.Pi - st.Pf) < 0.05) st.Pf = v * 0.9; azzera(); } }).el);
   if (!f.N) A.push(L.cursore({ nome: 'Pesi uguali da spostare', min: 1, max: f.nInf ? 40 : NMAX, passo: 1, val: st.N === INF ? NMAX : st.N, testo: function (v) { return v >= NMAX ? 'infiniti (reversibile)' : v === 1 ? '1: in un colpo solo' : String(v); }, onch: function (v) { st.N = v >= NMAX ? INF : Math.round(v); azzera(); if (f.tutto) { st.k = kMax(); aggiorna(); st.v = o.V; S.tocca(); } } }).el);
   if (!f.passi) A.push(h('div', { class: 'lb-riga' }, [L.pulsante(st.Pf < st.Pi ? 'Togli un peso' : 'Aggiungi un peso', function () { st.auto = false; togli(); }, { classe: 'pri' }), L.pulsante('Fino in fondo', function () { if (st.k >= kMax()) azzera(); if (L.quieto()) { st.k = kMax(); aggiorna(); st.v = o.V; S.ridisegna(); return; } st.auto = true; st.att = 9; S.tocca(); if (!S.viva) S.avvia(); }), L.pulsante('Rimetti com’era', azzera)]));
  }
  if (st.e === 'reagisci') {
   if (!f.r) A.push(L.menu({ nome: 'Reazione', opzioni: REAZIONI.map(function (r) { return [r.id, r.t]; }), val: st.r.id, onch: function (v) { st.compito = null; vai('reagisci', { r: v, libero: st.libero, xi: 0 }); metteXi(1); } }).el); if (!f.libero) A.push(L.scelta({ nome: 'Pistone', riga: true, opzioni: [['l', 'libero (P costante)'], ['b', 'bloccato (V costante)']], val: st.libero ? 'l' : 'b', onch: function (v) { st.libero = v === 'l'; aggiorna(); S.tocca(); } }).el);
   if (!f.xi) { cX = L.cursore({ nome: 'Quanto ha reagito', min: 0, max: 1, passo: 0.05, val: st.xi, testo: function (v) { return dec(v * 100, 0) + '%'; }, onch: metteXi }); A.push(cX.el); A.push(h('div', { class: 'lb-riga' }, [L.pulsante('Fai avvenire la reazione', function () { if (st.xi > 0.98) { st.xi = 0; W = null; } metteXi(1); }, { classe: 'pri' })])); }
  }
  boxC.appendChild(L.gruppo(null, A)); boxC.appendChild(pannG); if (f.metodo) return; boxC.appendChild(L.gruppo('Come si fa nel compito', [metodoEl], { chiuso: false }));
  boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: { bilancio: 'Il <b>sistema è il gas</b>, dentro il tratteggio. Si guarda sempre dal suo punto di vista: quello che entra è positivo. Attenzione, altri libri usano il lavoro fatto dal gas e scrivono ΔU = q − w: qui vale la convenzione delle slide. La posizione del pistone è indicativa.', scalda: 'Stesso gas, stesso calore. Dove il pistone è libero il gas si allarga e <b>una parte del calore esce come lavoro</b>, quindi si scalda di meno. È tutta qui la differenza tra cv e cp.', espandi: 'Il gas resta alla temperatura del bagno. Ogni peso tolto è un gradino: il gas spinge contro la pressione <b>dopo</b> averlo tolto, e perde l’area tra il gradino e la curva. Con pesi piccolissimi il gradino sparisce, il lavoro è massimo e il ΔS totale va a zero.', reagisci: 'Le molecole di gas sono in proporzione alle moli. A temperatura e pressione costanti il volume segue le <b>moli di gas</b>: se calano, il pistone scende e il sistema riceve lavoro. Il termine RTΔn è di pochi kJ, contro centinaia di ΔH: per questo spesso si scrive ΔH ≈ ΔU.' }[st.e] })], { chiuso: true }));
 }

 /* ----- modi ----- */
 function prepara(e, q, f, dopo) { return function () { st.f = f; f.exp = f.metodo = 1; st.compito = null; vai(e, q); if (dopo) dopo(); S.fermata = false; }; }
 function compiuta() { st.k = kMax(); aggiorna(); st.v = o.V; S.ridisegna(); }
 var N90 = minimoPassi(0.9, 10, 1), SFIDE = [
  { nome: 'Bilancio in rosso', testo: 'Il gas riceve <b>q = +350 J</b> di calore. Regola il lavoro in modo che la sua energia interna <b>cali di 100 J</b>.', prepara: prepara('bilancio', { q: 350, w: 0 }, { q: 1 }), verifica: function () { return { ok: o.dU === -100, testo: 'Adesso ΔU = ' + (o.dU === 0 ? '0' : segno(o.dU)) + ' J.' }; }, aiuto: 'ΔU = q + w deve fare −100.', mostra: function () { metteQW('w', -450); }, spiega: 'w = −100 − 350 = −450 J: il gas si espande e spende più energia di quanta ne riceve, quindi si raffredda anche se lo scaldi.' },
  { nome: 'Venti gradi in più', testo: 'Due moli di azoto (cv = 20,8). Dai il calore che porta <b>il cilindro a pressione costante</b> a <b>+20,0 K</b> (margine 0,3 K).', prepara: prepara('scalda', { g: 'N2', n: 2, q: 400 }, { g: 1, n: 1 }), verifica: function () { return { ok: Math.abs(o.dTp - 20) <= 0.3, testo: 'A pressione costante ΔT = ' + dec(o.dTp, 1) + ' K, a volume costante ' + dec(o.dTv, 1) + ' K.' }; }, aiuto: 'Serve cp, non cv: cp = cv + R.', mostra: function () { metteQ(2 * (20.8 + R) * 20); }, spiega: 'q = n·cp·ΔT = 2·29,1·20 = 1165 J. A volume costante sarebbero bastati 832 J.' },
  { nome: 'Quasi reversibile', testo: 'Cinque moli da 10 a 1 atm a 298 K. Con <b>quanti pesi uguali, come minimo</b>, il gas fa almeno il <b>90%</b> del lavoro reversibile?', prepara: prepara('espandi', { n: 5, T: 298, Pi: 10, Pf: 1, N: 2 }, { n: 1, T: 1, Pi: 1, Pf: 1, passi: 1, nInf: 1, tutto: 1 }, compiuta), verifica: function () { var q = o.fine.w / o.rev.w; return { ok: st.N === N90, testo: 'Con ' + st.N + (st.N === 1 ? ' peso' : ' pesi') + ' il lavoro è il ' + dec(q * 100, 1) + '% di quello reversibile' + (q >= 0.9 && st.N > N90 ? ': bastano meno pesi.' : '.') }; }, aiuto: 'Guarda la barra del lavoro e la linea tratteggiata: 0,90·28,5 = 25,7 kJ.', mostra: function () { st.N = N90; comandi(); compiuta(); S.tocca(); }, spiega: 'Con ' + N90 + ' pesi si arriva al ' + dec(lavoro(1, 300, 10, 1, N90) / lavoro(1, 300, 10, 1, INF) * 100, 1) + '%. Il 100% richiede infiniti pesi: è un limite, non un esperimento vero.' },
  { nome: 'Entropia su misura', testo: 'Due moli a 300 K partono da 8,0 atm. Scegli la <b>pressione finale</b> che dà al gas <b>ΔS = +23,1 J/K</b> (margine 0,3).', prepara: prepara('espandi', { n: 2, T: 300, Pi: 8, Pf: 5, N: INF }, { n: 1, T: 1, Pi: 1, N: 1, passi: 1, tutto: 1 }, compiuta), verifica: function () { return { ok: Math.abs(o.rev.sis - 23.05) <= 0.35, testo: 'Con Pf = ' + num(st.Pf) + ' atm ΔS = ' + segno(o.rev.sis) + ' J/K.' }; }, aiuto: 'ΔS = nR·ln(Pi/Pf): 23,1/(2·8,314) = 1,39.', mostra: function () { st.Pf = 2; comandi(); compiuta(); S.tocca(); }, spiega: 'ln(Pi/Pf) = 1,39 vuol dire Pi/Pf = 4, quindi Pf = 2,0 atm: il volume diventa quattro volte più grande.' },
  { nome: 'Pistone fermo da solo', testo: 'Con il pistone <b>libero</b>, trova una reazione in cui <b>il pistone non si muove</b>, cioè ΔH = ΔU.', prepara: prepara('reagisci', { r: 'nh3', libero: true }, { libero: 1 }), verifica: function () { return { ok: o.dn === 0, testo: st.r.t + ': Δn = ' + (o.dn === 0 ? '0' : segno(o.dn, 2)) + '.' }; }, aiuto: 'Serve lo stesso numero di moli di gas a sinistra e a destra. I solidi non contano.', mostra: function () { vai('reagisci', { r: 'c', libero: true }); metteXi(1); }, spiega: 'C + O₂ → CO₂ (una mole di gas prima e una dopo) e H₂ + Cl₂ → 2 HCl (due e due): Δn = 0, nessun lavoro.' },
  { nome: 'Più calore nella bomba', testo: 'Trova una reazione <b>esotermica</b> che cede <b>più calore a volume costante</b> che a pressione costante.', prepara: prepara('reagisci', { r: 'co', libero: false }, {}), verifica: function () { return { ok: o.dH < 0 && o.dn > 0, testo: st.r.t + ': a P costante ' + num(o.dH, 4) + ' kJ, a V costante ' + num(o.dU, 4) + ' kJ.' }; }, aiuto: 'A pressione costante parte dell’energia deve uscire come lavoro: il gas deve aumentare.', mostra: function () { vai('reagisci', { r: 'n2o', libero: false }); metteXi(1); }, spiega: '2 N₂O → 2 N₂ + O₂: da 2 a 3 moli di gas. ΔU = −163,1 − 2,5 = −165,6 kJ.' }
 ];
 var modi = L.guida(B, { esito: esito, domanda: domanda, sfide: SFIDE, prepara: function () { st.cop = false; st.f = {}; st.compito = null; }, esplora: function () { vai('bilancio', {}); },
  copri: function (q) { st.cop = true; st.f = { exp: 1, metodo: 1, q: 1, w: 1, g: 1, n: 1, T: 1, Pi: 1, Pf: 1, N: 1, passi: 1, r: 1, libero: 1, xi: 1, celaQ: q.tipo === 'segno' || q.tipo === 'wPV', celaW: q.tipo === 'segno' || q.tipo === 'wPV', celaN: /^(dn|piu|dUr)$/.test(q.tipo), celaH: q.tipo === 'piu', celaSegno: false }; vai(q.e, q); boxC.innerHTML = ''; },
  scopri: function (q) { st.cop = false; boxC.appendChild(pannG); if (st.e === 'espandi') { if (L.quieto()) compiuta(); else { st.auto = true; st.att = 9; } } aggiorna(); if (st.e === 'reagisci') metteXi(1); S.fermata = false; S.tocca(); } });
 B.dx.appendChild(boxC); var c0 = dati && COMPITI.filter(function (c) { return c.id === dati; })[0]; if (c0) { st.compito = c0; vai(c0.e, c0); } else vai('bilancio', {});
 return { S: S, st: st, B: B };
}

g.B5LAB = g.B5LAB || {};
g.B5LAB.primo = { mount: mount, _core: { R: R, GAS: GAS, REAZIONI: REAZIONI, rx: rx, COMPITI: COMPITI, scalda: scalda, pressioni: pressioni, lavoro: lavoro, entropie: entropie, minimoPassi: minimoPassi, deltaN: deltaN, reazione: reazione, metodoBilancio: metodoBilancio, metodoScalda: metodoScalda, metodoEspandi: metodoEspandi, metodoReagisci: metodoReagisci, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B5LAB.primo;
})(typeof window !== 'undefined' ? window : globalThis);
