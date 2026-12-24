/* Atlante visivo · Chimica, Blocco 5 (soluzioni, termodinamica, energia libera). Codice originale, ispirato alle simulazioni PhET.
 * Strumenti (i valori restano coperti finché non si risponde alla domanda "prevedi e verifica"):
 *  - colligative: soluto in acqua → molalità, fattore di van 't Hoff i = 1 + α(ν − 1), ΔTcr = Kcr·i·m, ΔTeb = Keb·i·m,
 *    ΔP = x_particelle·P° (Raoult, P°(H₂O, 25 °C) = 23,8 mmHg come negli appunti), π = i·c·R·T. Acqua: Kcr 1,86, Keb 0,512 K·kg/mol.
 *  - raoult: soluzione ideale di due liquidi volatili. P_A = x_A P°_A, P_B = x_B P°_B, vapore y_A = P_A/P (Dalton),
 *    curva del vapore P = P°_A P°_B / (P°_A − y_A (P°_A − P°_B)); distillazione a cicli successivi.
 *  - gibbs: ΔG = ΔH − TΔS in funzione di T (ΔH e ΔS costanti, ipotesi del blocco), i quattro casi e la T di inversione.
 *  - primo: segni di q e w (w = −P_est ΔV), ΔU = q + w, ΔH = ΔU + RTΔn_gas, legge di Hess.
 *  - compito: problemi P5.x con correzione numerica (motore in materie/chimica/b4/compito.js).
 * Contratto: window.AtlasB5 = {version, tools, mount(el, opts), _core}; opts.onResult('atlas-b5-<tool>-<k>', ok). */
(function (g) {
'use strict';
var R = 0.08206, RJ = 8.314, K0 = 273.15, KCR = 1.86, KEB = 0.512, P0W = 23.8, MW = 18.015;
var SOLUTI = [
 { nome: 'glucosio', M: 180.16, nu: 1 }, { nome: 'saccarosio', M: 342.30, nu: 1 }, { nome: 'urea', M: 60.06, nu: 1 },
 { nome: 'NaCl', M: 58.44, nu: 2 }, { nome: 'KCl', M: 74.55, nu: 2 }, { nome: 'CaCl₂', M: 110.98, nu: 3 }, { nome: 'MgCl₂', M: 95.21, nu: 3 }, { nome: 'Na₂SO₄', M: 142.04, nu: 3 },
 { nome: 'acido debole HA (M come l\'acido acetico)', M: 60.05, nu: 2, debole: true }
];
function solBy(n) { return SOLUTI.filter(function (s) { return s.nome === n; })[0]; }

/* ---------- funzioni pure ---------- */
function vantHoff(alfa, nu) { return 1 + alfa * (nu - 1); }
/* s = {sol, g (massa soluto, g), acqua (g), alfa, tC (°C per π), Vml (volume della soluzione, mL)} */
function colligative(s) {
 var S = solBy(s.sol), n = s.g / S.M, m = n / (s.acqua / 1000), i = S.debole ? vantHoff(s.alfa, S.nu) : S.nu, mp = i * m, nw = s.acqua / MW, np = i * n;
 var x = np / (np + nw), c = n / (s.Vml / 1000), T = s.tC + K0;
 return { n: n, m: m, i: i, mp: mp, dTcr: KCR * mp, dTeb: KEB * mp, xp: x, dP: x * P0W, P: (1 - x) * P0W, c: c, pi: i * c * R * T };
}
function raoult(pA0, pB0, xA) { var pA = xA * pA0, pB = (1 - xA) * pB0, P = pA + pB; return { pA: pA, pB: pB, P: P, yA: pA / P }; }
function rugiada(pA0, pB0, yA) { return pA0 * pB0 / (pA0 - yA * (pA0 - pB0)); }
function distilla(pA0, pB0, xA, cicli) { var out = [xA], x = xA; for (var k = 0; k < cicli; k++) { x = raoult(pA0, pB0, x).yA; out.push(x); } return out; }
function dG(dH, dS, T) { return dH - T * dS / 1000; } // dH in kJ, dS in J/K
function tInversione(dH, dS) { return dS === 0 ? null : dH / (dS / 1000); }
function caso(dH, dS) {
 if (dH < 0 && dS > 0) return 'sempre';
 if (dH > 0 && dS < 0) return 'mai';
 if (dH > 0 && dS > 0) return 'alta';
 return 'bassa';
}
/* intervallo di T (0 < T ≤ Tmax) in cui ΔG < 0, ricavato numericamente: serve a verificare 'caso' */
function spontaneaA(dH, dS, T) { return dG(dH, dS, T) < 0; }
function dU(q, w) { return q + w; }
function dHdaDU(dUkJ, dng, T) { return dUkJ + dng * RJ * T / 1000; }
var REAZIONI = [
 { nome: 'CaCO₃(s) → CaO(s) + CO₂(g)', dH: 178.3, dS: 160.5, dng: 1, fonte: 'P5.15 degli appunti' },
 { nome: 'N₂(g) + 3 H₂(g) → 2 NH₃(g)', dH: -92.2, dS: -198.7, dng: -2, fonte: 'P5.16 (dati del testo)' },
 { nome: 'NH₄NO₃(s) → NH₄NO₃(aq)', dH: 28.05, dS: 108.72, dng: 0, fonte: 'dal libro (appunti p. 199)' },
 { nome: 'H₂O(l) → H₂O(s)', dH: -6.007, dS: -21.99, dng: 0, fonte: 'slide 15 della dispensa 16' },
 { nome: 'CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(l)', dH: -891.1, dS: null, dng: -2, fonte: 'Esercitazione 4, es. 1 (ΔS non dato)' },
 { nome: 'C₆H₆(l) + 15/2 O₂(g) → 6 CO₂(g) + 3 H₂O(l)', dH: -3267, dS: null, dng: -1.5, fonte: 'P5.13' }
];

/* ---------- generatori di domande ---------- */
function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function fN(x, n) { return g.CompitoChimica ? g.CompitoChimica._core.fmt(x, n || 3) : String(+x.toPrecision(n || 3)); }
function opzioniNum(v, distr, u) {
 var vals = [v]; distr.forEach(function (d) { if (isFinite(d) && vals.every(function (x) { return Math.abs(x - d) > 0.03 * Math.abs(x); })) vals.push(d); });
 [2, 0.5, 1.5, -1].forEach(function (k) { if (vals.length < 4 && vals.every(function (x) { return Math.abs(x - v * k) > 0.03 * Math.abs(x); })) vals.push(v * k); });
 vals = shuffle(vals.slice(0, 4)); var lab = vals.map(function (x) { return fN(x) + ' ' + u; });
 return { opz: lab, ok: lab[vals.indexOf(v)] };
}
var QTYPES = [
 { id: 'colcong', title: 'Crioscopia ed ebullioscopia', units: ['d14-5'] },
 { id: 'colvh', title: 'Fattore di van \'t Hoff', units: ['d14-6'] },
 { id: 'colosm', title: 'Pressione osmotica', units: ['d14-7'] },
 { id: 'colvap', title: 'Soluto non volatile e tensione di vapore', units: ['d14-4'] },
 { id: 'raoultq', title: 'Raoult e composizione del vapore', units: ['d14-2'] },
 { id: 'raoultdev', title: 'Deviazioni dalla legge di Raoult', units: ['d14-3'] },
 { id: 'gcasi', title: 'I quattro casi di ΔG', units: ['d16-5'] },
 { id: 'gcalc', title: 'ΔG a una temperatura', units: ['d16-7'] },
 { id: 'transiz', title: 'Passaggi di stato: ΔG = 0', units: ['d16-6'] },
 { id: 'univ', title: 'ΔS totale: sistema e ambiente', units: ['d16-2'] },
 { id: 'entr', title: 'Entropie standard S°', units: ['d16-4'] },
 { id: 'segni', title: 'Segni di q, w e ΔU', units: ['d15-2'] },
 { id: 'cpcv', title: 'Cv e Cp', units: ['d15-5'] },
 { id: 'espans', title: 'Espansione reversibile e irreversibile', units: ['d16-3'] },
 { id: 'dhdu', title: 'ΔH e ΔU', units: ['d15-6'] },
 { id: 'formaz', title: 'Entalpie di formazione', units: ['d15-7'] },
 { id: 'kirch', title: 'ΔH a un’altra temperatura', units: ['d15-9'] },
 { id: 'caldo', title: 'Calore, capacità termica, calorimetri', units: ['d15-3'] },
 { id: 'bomb', title: 'Bomba calorimetrica: q_V = ΔU', units: ['d15-6'] },
 { id: 'entcal', title: 'Entropia di un corpo che scambia calore', units: ['d16-1'] },
 { id: 'hess', title: 'Legge di Hess', units: ['d15-8'] }
];
function domanda(tipo) {
 var d = { tipo: tipo }, o;
 if (tipo === 'colcong') {
  var scelte = shuffle(SOLUTI.filter(function (s) { return !s.debole; })).slice(0, 3), mol = shuffle([0.05, 0.10, 0.15, 0.20, 0.30]).slice(0, 3);
  var dT = scelte.map(function (s, k) { return KCR * s.nu * mol[k]; }), max = Math.max.apply(null, dT);
  if (dT.filter(function (x) { return Math.abs(x - max) < 1e-9; }).length > 1) return domanda(tipo);
  d.opz = scelte.map(function (s, k) { return s.nome + ' ' + fN(mol[k], 2) + ' m'; }); d.ok = d.opz[dT.indexOf(max)];
  d.testo = 'Quale soluzione acquosa congela alla temperatura più bassa (dissociazione completa)?';
  var k0 = Math.floor(Math.random() * 3); d.stato = { sol: scelte[k0].nome, g: mol[k0] * scelte[k0].M, acqua: 1000, alfa: 0, tC: 25, Vml: 1000 };
  d.spieg = scelte.map(function (s, k) { return s.nome + ': i·m = ' + s.nu + '·' + fN(mol[k], 2) + ' = ' + fN(s.nu * mol[k], 2) + ' → ΔT = ' + fN(dT[k]) + ' K'; }).join(' · ') + '. Conta la molalità delle PARTICELLE.';
 } else if (tipo === 'colvh') {
  if (Math.random() < 0.5) {
   var S = rnd(SOLUTI.filter(function (s) { return !s.debole; }));
   d.testo = 'Fattore di van \'t Hoff di ' + S.nome + ' in acqua, dissociazione completa?'; d.opz = ['1', '2', '3', '4']; d.ok = String(S.nu);
   d.stato = { sol: S.nome, g: 5, acqua: 500, alfa: 0, tC: 25, Vml: 500 }; d.spieg = S.nu === 1 ? 'Non elettrolita: le molecole restano intere, i = 1.' : 'Elettrolita forte: i = ν = numero di ioni per unità formula = ' + S.nu + '.';
  } else {
   var a = rnd([0.05, 0.10, 0.20, 0.25, 0.40, 0.50]), i = vantHoff(a, 2);
   d.testo = 'Un acido debole HA → H⁺ + A⁻ è dissociato con α = ' + fN(a, 2) + '. Quanto vale i?';
   o = opzioniNum(i, [2 * a, 1 + 2 * a, 2], ''); d.opz = o.opz; d.ok = o.ok; d.stato = { sol: SOLUTI[8].nome, g: 6.005, acqua: 1000, alfa: a, tC: 25, Vml: 1000 };
   d.spieg = 'i = 1 + α(ν − 1) con ν = 2: i = 1 + ' + fN(a, 2) + ' = ' + fN(i) + '. Tra 1 (non elettrolita) e 2 (forte).';
  }
 } else if (tipo === 'colosm') {
  var S2 = rnd(SOLUTI.filter(function (s) { return !s.debole; })), c = rnd([0.01, 0.02, 0.05, 0.10]), tC = rnd([20, 25, 37]), pi = S2.nu * c * R * (tC + K0);
  d.testo = 'Soluzione ' + fN(c, 2) + ' M di ' + S2.nome + ' a ' + tC + ' °C: pressione osmotica?';
  o = opzioniNum(pi, [c * R * (tC + K0), S2.nu * c * R * tC, S2.nu * c * 8.314 * (tC + K0)], 'atm'); d.opz = o.opz; d.ok = o.ok;
  d.stato = { sol: S2.nome, g: c * S2.M, acqua: 1000, alfa: 0, tC: tC, Vml: 1000 };
  d.spieg = 'π = i·c·R·T = ' + S2.nu + '·' + fN(c, 2) + '·0,08206·' + fN(tC + K0, 5) + ' = ' + fN(pi) + ' atm (T in K, R in L·atm).';
 } else if (tipo === 'raoultq') {
  var pA = rnd([60, 80, 95.1, 100, 120]), pB = rnd([20, 28.4, 30, 40]), x = rnd([0.2, 0.25, 0.4, 0.5, 0.6, 0.75]), r = raoult(pA, pB, x);
  d.testo = 'Soluzione ideale: P°A = ' + fN(pA) + ' torr, P°B = ' + fN(pB) + ' torr, x_A = ' + fN(x, 2) + '. Frazione molare di A nel VAPORE?';
  o = opzioniNum(r.yA, [x, r.pA / (pA + pB), 1 - r.yA], ''); d.opz = o.opz; d.ok = o.ok; d.stato = { pA0: pA, pB0: pB, xA: x };
  d.spieg = 'P_A = ' + fN(r.pA) + ', P_B = ' + fN(r.pB) + ', P = ' + fN(r.P) + ' torr; y_A = P_A/P = ' + fN(r.yA) + ' > x_A: il vapore si arricchisce del più volatile.';
 } else if (tipo === 'gcasi') {
  var sH = rnd([-1, 1]), sS = rnd([-1, 1]);
  d.testo = 'Una reazione ha ΔH ' + (sH < 0 ? '< 0' : '> 0') + ' e ΔS ' + (sS < 0 ? '< 0' : '> 0') + ' (costanti con T). Quando è spontanea?';
  d.opz = ['a ogni temperatura', 'a nessuna temperatura', 'solo ad alta temperatura', 'solo a bassa temperatura'];
  var dh = 50 * sH, ds = 100 * sS, bassa = spontaneaA(dh, ds, 1), alta = spontaneaA(dh, ds, 1e5); // verifica numerica del caso
  d.ok = bassa && alta ? d.opz[0] : !bassa && !alta ? d.opz[1] : alta ? d.opz[2] : d.opz[3];
  d.stato = { dH: dh, dS: ds, T: 298 };
  d.spieg = 'ΔG = ΔH − TΔS: il termine −TΔS cresce con T. ' + (dh * ds > 0 ? 'Segni concordi: esiste T di inversione = ΔH/ΔS.' : 'Segni discordi: ΔG non cambia mai segno.');
 } else if (tipo === 'gcalc') {
  var re = rnd(REAZIONI.filter(function (x) { return x.dS !== null; })), T = rnd([298, 400, 500, 800, 1000, 1300]), G = dG(re.dH, re.dS, T);
  d.testo = re.nome + ' (ΔH = ' + fN(re.dH, 4) + ' kJ, ΔS = ' + fN(re.dS, 4) + ' J/K): ΔG a ' + T + ' K?';
  o = opzioniNum(G, [re.dH - T * re.dS, re.dH + T * re.dS / 1000, -G], 'kJ'); d.opz = o.opz; d.ok = o.ok; d.stato = { dH: re.dH, dS: re.dS, T: T, re: re.nome };
  d.spieg = 'ΔG = ΔH − TΔS = ' + fN(re.dH, 4) + ' − ' + T + '·(' + fN(re.dS / 1000, 4) + ' kJ/K) = ' + fN(G) + ' kJ: ' + (G < 0 ? 'spontanea' : 'non spontanea') + '. (ΔS va convertito in kJ/K!)';
 } else if (tipo === 'segni') {
  var casi = [
   ['Un gas si espande contro una pressione esterna costante.', 'w < 0', 'Espansione: ΔV > 0, w = −P_est·ΔV < 0 (il sistema cede energia come lavoro).'],
   ['Un gas viene compresso da un pistone.', 'w > 0', 'Compressione: ΔV < 0, w = −P_est·ΔV > 0 (l\'ambiente dà energia al sistema).'],
   ['Una reazione in un recipiente rigido scalda l\'acqua attorno.', 'q < 0', 'Il sistema cede calore all\'ambiente: q < 0 (e w = 0 a volume costante).'],
   ['Il ghiaccio fonde assorbendo calore dall\'ambiente.', 'q > 0', 'Il calore entra nel sistema: q > 0.']];
  var cc = rnd(casi); d.testo = cc[0] + ' Quale segno è corretto (convenzione: positivo se entra nel sistema)?';
  d.opz = ['w < 0', 'w > 0', 'q < 0', 'q > 0']; d.ok = cc[1]; d.stato = null; d.spieg = cc[2];
 } else if (tipo === 'dhdu') {
  var re2 = rnd(REAZIONI), Tq = 298.15, du = re2.dH - re2.dng * RJ * Tq / 1000;
  d.testo = re2.nome + ': ΔH = ' + fN(re2.dH, 4) + ' kJ. Come è ΔU rispetto a ΔH (a 25 °C)?';
  d.opz = ['ΔU < ΔH', 'ΔU = ΔH', 'ΔU > ΔH']; d.ok = re2.dng > 0 ? d.opz[0] : re2.dng < 0 ? d.opz[2] : d.opz[1];
  d.stato = { re: re2.nome };
  d.spieg = 'Δn_gas = ' + fN(re2.dng, 2) + '; ΔU = ΔH − RTΔn = ' + fN(du, 5) + ' kJ. ' + (re2.dng === 0 ? 'Senza variazione di moli di gas coincidono.' : '');
 } else { // hess
  var h1 = rnd([-120, -80, -50, 30, 60, 90]), h2 = rnd([-70, -40, 20, 45, 110]), k1 = rnd([1, 2]), inv = rnd([true, false]);
  var tot = (inv ? -h1 : h1) * k1 + h2;
  d.testo = 'Dati: (1) A → B, ΔH₁ = ' + fN(h1) + ' kJ; (2) ' + (inv ? 'A' : 'B') + ' → C, ΔH₂ = ' + fN(h2) + ' kJ. ΔH di ' + (inv ? k1 + ' B → ' + k1 + ' A' : k1 + ' A → ' + k1 + ' B') + ' seguita da (2)' + (k1 > 1 ? ' (ricorda: la (2) non è moltiplicata)' : '') + '?';
  o = opzioniNum(tot, [h1 * k1 + h2, (inv ? -h1 : h1) + h2, -(tot)], 'kJ'); d.opz = o.opz; d.ok = o.ok; d.stato = null;
  d.spieg = (inv ? 'Invertire cambia segno (' + fN(-h1) + ' kJ)' : 'Stesso verso (' + fN(h1) + ' kJ)') + (k1 > 1 ? ', moltiplicare per ' + k1 + ' moltiplica ΔH' : '') + ', poi si somma ΔH₂: ' + fN(tot) + ' kJ.';
 }
 return d;
}

/* ---------- strumenti ----------
 * I laboratori stanno in lab_*.js (B5LAB); qui restano i dati, le funzioni pure e la mappa strumento → unità.
 * "sotto" = id dello strumento nascosto a cui va l'esito di una domanda: così torna "da rivedere" proprio l'argomento sbagliato. */
function lab(nome) { return function (el, rep, dati) { g.B5LAB[nome].mount(el, rep, dati); }; }
var TOOLS = [
 { id: 'colligative', title: 'Soluzioni: ghiaccio, vapore, osmosi', desc: 'Raffredda, scalda e metti sotto pressione una soluzione accanto all’acqua pura: le quattro proprietà colligative, con i dati dei compiti.', units: ['d14-5', 'd14-6', 'd14-7', 'd14-4', 'd14-1'], largo: true, m: lab('colligative') },
 { id: 'raoult', title: 'Raoult e distillazione', desc: 'Due liquidi in un recipiente chiuso: chi finisce nel vapore, che cosa cambia se le molecole si attirano di più, e una colonna di distillazione da montare piatto per piatto.', units: ['d14-2', 'd14-3'], largo: true, m: lab('raoult') },
 { id: 'primo', title: 'Gas nel cilindro: calore, lavoro, energia interna', desc: 'Il primo principio con le mani: q e w da trascinare, cv contro cp, un’espansione fatta togliendo i pesi uno alla volta, una reazione con il pistone libero o bloccato.', units: ['d15-4', 'd15-2', 'd15-6', 'd15-5', 'd16-3'], largo: true, m: lab('primo') },
 { id: 'calore', title: 'Calorimetri: dove va il calore', desc: 'Fornelli, tazza d’acqua, ghiaccio, bomba calorimetrica e sali: l’energia si vede passare da una parte all’altra, e con lei l’entropia.', units: ['d15-3', 'd15-6', 'd16-1', 'd15-5'], largo: true, m: lab('calore') },
 { id: 'entalpie', title: 'Legge di Hess ed entalpie di formazione', desc: 'Le reazioni date sono carte da invertire, moltiplicare e sommare; il percorso compare sui livelli di entalpia. Poi le entalpie di formazione e ΔH a un’altra temperatura.', units: ['d15-8', 'd15-7', 'd15-9'], largo: true, m: lab('entalpie') },
 { id: 'gibbs', title: 'Avviene da sola? ΔG = ΔH − TΔS', desc: 'Un recipiente che va da una parte o dall’altra secondo la temperatura, con ΔH, −TΔS e ΔG accanto. La mappa dei quattro casi e le entropie S° una sopra l’altra.', units: ['d16-5', 'd16-7', 'd16-6', 'd16-2', 'd16-4'], largo: true, m: lab('gibbs') },
 { id: 'compito', title: 'Compito con correzione (problemi P5.x)', desc: 'I problemi del Blocco 5: scrivi i risultati e il sito li confronta con quelli calcolati.', units: ['d15-7', 'd15-8', 'd14-2', 'd15-6', 'd14-5', 'd14-7', 'd14-6', 'd16-5', 'd16-4', 'd14-4'] }
];
var CSS = '.b5t{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}';
/* Con opts.tool si apre solo quello strumento (una pagina per laboratorio); senza, c'è un menu. */
function mount(el, opts) {
 opts = opts || {}; el.innerHTML = '';
 var n = 0, P = g.ProblemiB5 || [], prob = P.filter(function (p) { return p.tool === opts.tool; })[0], D = g.document;
 var mappa = { colcong: 'colligative', colvh: 'colligative', colosm: 'colligative', colvap: 'colligative', raoultq: 'raoult', raoultdev: 'raoult', gcasi: 'gibbs', gcalc: 'gibbs', transiz: 'gibbs', univ: 'gibbs', entr: 'gibbs', segni: 'primo', dhdu: 'primo', cpcv: 'primo', espans: 'primo', hess: 'entalpie', formaz: 'entalpie', kirch: 'entalpie', caldo: 'calore', bomb: 'calore', entcal: 'calore' }, id = prob ? 'compito' : mappa[opts.tool] || opts.tool;
 var uno = TOOLS.filter(function (t) { return t.id === id; })[0], nav = D.createElement('div'), area = D.createElement('div'), css = D.createElement('style'); css.textContent = CSS; nav.className = 'b5t'; el.appendChild(css); if (!uno) el.appendChild(nav); el.appendChild(area);
 function rep(t) { return function (ok, sotto) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b5-' + (sotto || t.id) + '-' + (++n), ok); }; }
 function apri(t) {
  if (!uno) { nav.innerHTML = ''; TOOLS.forEach(function (x) { var b = D.createElement('button'); b.type = 'button'; b.className = 'pill' + (x === t ? ' on' : ''); b.textContent = x.title; b.onclick = function () { apri(x); }; nav.appendChild(b); }); }
  area.innerHTML = ''; if (t.m) t.m(area, rep(t), t === uno ? opts.dati : undefined); else g.CompitoChimica.mount(area, P, { onResult: opts.onResult, problema: prob ? prob.tool : opts.dati }, 'atlas-b5', 'b5');
 }
 apri(uno || TOOLS[0]);
}
g.AtlasB5 = {
 version: '2.0',
 tools: TOOLS.map(function (t) { return { id: t.id, title: t.title, units: t.units, desc: t.desc, largo: t.largo }; }).concat(QTYPES.map(function (q) { return { id: q.id, title: q.title, units: q.units, nascosto: true }; }))
  .concat((g.ProblemiB5 || []).map(function (p) { return { id: p.tool, title: 'Problema ' + p.id, units: [p.u], nascosto: true }; })),
 mount: mount,
 _core: { SOLUTI: SOLUTI, solBy: solBy, vantHoff: vantHoff, colligative: colligative, raoult: raoult, rugiada: rugiada, distilla: distilla, dG: dG, tInversione: tInversione, caso: caso,
  spontaneaA: spontaneaA, dU: dU, dHdaDU: dHdaDU, REAZIONI: REAZIONI, domanda: domanda, QTYPES: QTYPES }
};
})(typeof window !== 'undefined' ? window : globalThis);
