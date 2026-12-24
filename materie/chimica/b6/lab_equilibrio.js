/* Laboratorio dell'equilibrio (Blocco 6): recipiente con pistone, molecole, Q contro K, grafici nel tempo e al variare del volume.
 *  - la posizione di equilibrio viene da B6CORE, il percorso nel tempo da B6MOD.traiettoria;
 *  - si possono caricare i dati dei compiti veri (COMPITI);
 *  - "Prevedi": un disturbo a caso, con risposta calcolata (domanda(rnd), provata in tests/lab_equilibrio_b6_test.js);
 *  - "Sfida": obiettivi controllati dal codice.
 * Contratto interno: B6LAB.equilibrio = {mount(el, esito(ok), dati), _core}. */
(function (g) {
'use strict';
var C = g.B6CORE, M = g.B6MOD;
if (!M && typeof require !== 'undefined') { require('./modelli.js'); C = g.B6CORE; M = g.B6MOD; require('./atlante.js'); require('../../../js/lab/lab.js'); }
var MM = C.massaMolare, L = g.Lab || {}, num = L.num; // alcuni test caricano solo i contenuti, senza js/lab
function A() { return g.AtlasB6._core; }

/* ---------- dati ---------- */
/* gas colorati: tinta e pressione (atm) alla quale il colore è già ben visibile */
var TINTE = { 'NO₂': [196, 92, 28, 0.45], 'I₂': [150, 70, 220, 3], 'Cl₂': [176, 214, 60, 1.2] };
var SOLIDI = { 'C': '#4d5570', 'CaCO₃': '#e9e4d4', 'CaO': '#c9d2e8', 'NH₄HS': '#efe3f7', 'NH₄NO₃': '#f4f2e6', 'KClO₃': '#f3f5ff', 'KCl': '#cfe0ff', 'NH₄Cl': '#f5f5f5' };
/* reazioni dei compiti che non sono già tra quelle dell'atlante */
var ALTRE = [
 { id: 'nh4no3', nome: 'NH₄NO₃(s) ⇌ N₂O + 2 H₂O', sp: [['NH₄NO₃', -1, 's'], ['N₂O', 1, 'g'], ['H₂O', 2, 'g']], K: (1.48 / 3) * Math.pow(2 * 1.48 / 3, 2), T: 523.15, n0: [18 / MM('NH4NO3'), 0, 0], V: 10, fonte: 'pressione di equilibrio 1,48 atm a 250 °C (appello 12/01/2024)', dH: null },
 { id: 'kclo3', nome: '2 KClO₃(s) ⇌ 2 KCl(s) + 3 O₂', sp: [['KClO₃', -2, 's'], ['KCl', 2, 's'], ['O₂', 3, 'g']], K: 3.52 * 3.52, T: 373.15, n0: [12.8 / MM('KClO3'), 6.45 / MM('KCl'), 0], V: 2, fonte: 'K = 3,52 a 100 °C per KClO₃ ⇌ KCl + 3/2 O₂ (appello 13/09/2024); con i coefficienti raddoppiati K = 3,52² = 12,4', dH: null },
 { id: 'nh4cl', nome: 'NH₄Cl(s) ⇌ NH₃ + HCl', sp: [['NH₄Cl', -1, 's'], ['NH₃', 1, 'g'], ['HCl', 1, 'g']], K: 1.04e-2, T: 548.15, n0: [0.98 / MM('NH4Cl'), 0, 0], V: 1, fonte: 'K = 1,04·10⁻² a 275 °C (Esercitazione 4, es. 4)', dH: null },
 { id: 'cco2', nome: 'C(s) + CO₂ ⇌ 2 CO', sp: [['C', -1, 's'], ['CO₂', -1, 'g'], ['CO', 2, 'g']], K: 1.90, T: 1100, n0: [Infinity, 0.2, 0], V: 10, fonte: 'Kp = 1,90 a 1100 K (appunti, problema 6.12); carbonio in eccesso', dH: null },
 { id: 'cl2o', nome: '2 Cl₂O ⇌ 2 Cl₂ + O₂', sp: [['Cl₂O', -2, 'g'], ['Cl₂', 2, 'g'], ['O₂', 1, 'g']], K: Math.pow(770 / 300, 2) * 240 / 760, T: 650, n0: [780 / 760 * 10 / (C.R_ATM * 650), 290 / 760 * 10 / (C.R_ATM * 650), 0], V: 10, fonte: 'dalle pressioni misurate a 650 K (appello 31/01/2024): 300, 770 e 240 torr all’equilibrio', dH: null }
];
function tutte() { return A().REAZIONI.concat(ALTRE); }
function reazione(id) { return tutte().filter(function (r) { return r.id === id; })[0]; }
/* volume massimo del cilindro per ogni reazione (litri), se diverso da 3 volte quello iniziale */
var VMAX = { n2o4: 10, caco3: 30, cw: 40, nh3: 3, cocl2: 20, pcl5: 45, hi: 15, nh4hs: 12, nh4no3: 40, kclo3: 6, nh4cl: 4, cco2: 30, cl2o: 30 };
/* dati dei compiti: aprono il laboratorio con le quantità del testo. vista: grafico da mostrare per primo ('t' o 'V') */
var COMPITI = [
 { id: 'P6.1', r: 'cw', nome: 'P6.1 · carbonio e vapore, P(V) (07/06/2024)', n0: [12 / MM('C'), 25 / MM('H2O'), 0, 0], V: 10, Vmax: 60, vista: 'V', prova: 'Trascina il pistone da 5 a 60 L e guarda il grafico di P: finché c’è carbonio la pressione segue l’equilibrio, oltre V* il carbonio è finito e P va come 1/V.' },
 { id: 'P6.2', r: 'nh4no3', nome: 'P6.2 · nitrato di ammonio (12/01/2024)', V: 10, Vmax: 40, vista: 'V', prova: 'Parti da 10 L: P si ferma a 1,48 atm. Poi porta V a 35 L: il solido sparisce e la pressione resta sotto 1,48 atm.' },
 { id: 'P6.3', r: 'kclo3', nome: 'P6.3 · clorato di potassio (13/09/2024)', V: 1.2, Vmax: 6, vista: 'V', prova: 'La pressione di equilibrio resta ferma finché c’è KClO₃; cresce invece il grado di dissociazione. Trova il volume dove il solido finisce.' },
 { id: 'P6.4', r: 'cocl2', nome: 'P6.4 · fosgene (16/11/2024)', V: 5, Vmax: 20, vista: 't', prova: 'Premi Avvia e leggi composizione e pressione; poi porta V a 15 L.' },
 { id: 'P6.5', r: 'pcl5', nome: 'P6.5 · pentacloruro di fosforo (16/02/2024)', V: 15, Vmax: 200, vista: 'V', prova: 'Prima guarda da che parte va (Q contro K). Poi allarga finché le moli totali di gas diventano 0,650.' },
 { id: 'P6.6', r: 'cocl2', nome: 'P6.6 · grado di dissociazione e volume (19/07/2024)', K: 4.5e-2, T: 673.15, n0: [0.5, 0, 0], V: 15, Vmax: 18, vista: 'V', prova: 'Leggi il grado di dissociazione a 15 L, poi scrivi 0,75 L nel volume e leggilo di nuovo.' },
 { id: 'P6.7', r: 'n2o4', nome: 'P6.7 · tetrossido di diazoto (28/06/2024)', K: 5.7e-3 * C.R_ATM * 298.15, n0: [0.85, 0.025], V: 0.4, Vmax: 1.2, vista: 'V', prova: 'Kc = 5,7·10⁻³ (qui K = Kc·RT). Leggi α a 0,4 L, poi comprimi finché α si dimezza; oppure riparti con più NO₂.' },
 { id: 'P6.8', r: 'nh4hs', nome: 'P6.8 · idrogenosolfuro di ammonio (28/06/2024)', V: 4, Vmax: 12, vista: 't', prova: 'Il solido che si consuma è la quantità minima q. Riparti con q/2 di solido e stringi il volume finché l’equilibrio si riesce a fare.' },
 { id: 'P6.9', r: 'cl2o', nome: 'P6.9 · ossido di dicloro (31/01/2024)', V: 10, Vmax: 30, vista: 't', prova: 'Si parte da 780 torr di Cl₂O e 290 torr di Cl₂ (in tutto 1,41 atm) e la pressione sale fino a 1310 torr = 1,72 atm.' },
 { id: 'P6.10a', r: 'pcl5', nome: 'P6.10 · PCl₅ (Esercitazione 4, es. 2)', T: 298.15, V: 10, Vmax: 30, vista: 't', prova: 'Prevedi il verso, poi comprimi a 5,0 L e confronta le composizioni.' },
 { id: 'P6.10b', r: 'nh4cl', nome: 'P6.10 · cloruro di ammonio (Esercitazione 4, es. 4)', V: 1, Vmax: 4, vista: 't', prova: 'Le due pressioni parziali sono uguali: ognuna vale √K = 0,102 atm.' },
 { id: 'P6.11', r: 'hi', nome: 'P6.11 · H₂ + I₂ con aggiunta di H₂', V: 5, Vmax: 15, vista: 't', passoN: 0.5, prova: 'Aspetta l’equilibrio, poi aggiungi 0,50 mol di H₂. Prova anche a cambiare V: la composizione non si muove.' },
 { id: 'P6.12', r: 'cco2', nome: 'P6.12 · carbonio e CO₂', V: 10, Vmax: 30, vista: 't', prova: 'All’equilibrio comprimi a 5,00 L: Q raddoppia (Δn = +1) e il sistema torna verso CO₂.' },
 { id: 'P6.13', r: 'n2o4', nome: 'P6.13 · N₂O₄ a pressione costante', V: 2.7, Vmax: 40, P: 1, vista: 't', prova: 'Pistone libero: leggi il grado di dissociazione a 1,00 atm, poi scrivi 0,10 atm nella pressione.' }
];

/* ---------- parte pura: disturbi e domande ---------- */
/* stato = {n, V, T, K, ar}; d = {tipo, i, q}. Restituisce il nuovo stato e la frase che descrive il disturbo */
function applica(R, s, d) {
 var z = { n: s.n.slice(), V: s.V, T: s.T, K: s.K, ar: s.ar || 0 }, f = '';
 if (d.tipo === 'aggiungi') { z.n[d.i] += d.q; f = 'Si aggiungono ' + num(d.q, 2) + ' mol di ' + R.sp[d.i][0] + (R.sp[d.i][2] === 's' ? ' solido' : '') + ', a volume e temperatura costanti.'; }
 else if (d.tipo === 'togli') { z.n[d.i] *= 0.5; f = 'Si toglie metà di ' + R.sp[d.i][0] + ', a volume e temperatura costanti.'; }
 else if (d.tipo === 'comprimi') { z.V = s.V / 2; f = 'Si dimezza il volume, a temperatura costante.'; }
 else if (d.tipo === 'espandi') { z.V = s.V * 2; f = 'Si raddoppia il volume, a temperatura costante.'; }
 else if (d.tipo === 'scalda' || d.tipo === 'raffredda') { z.T = s.T + (d.tipo === 'scalda' ? d.q : -d.q); z.K = C.vantHoff(s.K, R.dH, s.T, z.T); f = (d.tipo === 'scalda' ? 'Si scalda' : 'Si raffredda') + ' di ' + d.q + ' K, a volume costante (ΔH° = ' + (R.dH > 0 ? '+' : '−') + num(Math.abs(R.dH) / 1000, 3) + ' kJ).'; }
 else if (d.tipo === 'catalizzatore') f = 'Si aggiunge un catalizzatore.';
 else if (d.tipo === 'inerteV') { z.ar += d.q; f = 'Si aggiungono ' + num(d.q, 2) + ' mol di argon (gas inerte), a volume costante.'; }
 else if (d.tipo === 'inerteP') { var ng = ngas(R, s.n) + (s.ar || 0); z.ar += d.q; z.V = s.V * (ng + d.q) / ng; f = 'Si aggiungono ' + num(d.q, 2) + ' mol di argon (gas inerte) lasciando salire il pistone, a pressione totale costante.'; }
 z.frase = f; return z;
}
function ngas(R, n) { return n.reduce(function (t, x, i) { return t + (R.sp[i][2] === 'g' ? x : 0); }, 0); }
function rxDi(R, K) { return A().rxDi(R, K); }
function Qdi(R, s) { return C.Q(rxDi(R, s.K), s.n, { V: s.V, T: s.T }); }
/* equilibrio di partenza della reazione con i suoi dati */
function equilibrioDi(R, n0, V, T, K) { var e = C.equilibrio(rxDi(R, K), n0, { V: V, T: T }); return { n: e.n, V: V, T: T, K: K, ar: 0, raggiunto: e.raggiunto }; }
var FRASI = { destra: 'verso destra (prodotti)', sinistra: 'verso sinistra (reagenti)', nessuno: 'nessuno spostamento' };
/* costruisce una domanda: rnd() in [0, 1). Tutte le risposte escono dal calcolo */
function domanda(rnd) {
 function p(a) { return a[Math.floor(rnd() * a.length)]; }
 var R = p(A().REAZIONI), a = equilibrioDi(R, R.n0, R.V, R.T, R.K), gas = [], sol = [], i, D = [], rx = rxDi(R), dn = C.dn(rx);
 R.sp.forEach(function (s, j) { (s[2] === 'g' ? gas : sol).push(j); });
 var q = parseFloat((ngas(R, a.n) * 0.3).toPrecision(1));
 D.push({ tipo: 'aggiungi', i: p(gas), q: q }, { tipo: 'togli', i: p(gas) }, { tipo: 'comprimi' }, { tipo: 'espandi' }, { tipo: p(['catalizzatore', 'inerteV', 'inerteP']), q: q });
 if (sol.length) D.push({ tipo: 'aggiungi', i: p(sol), q: q }); if (R.dH) D.push({ tipo: p(['scalda', 'raffredda']), q: 40 }, { tipo: p(['scalda', 'raffredda']), q: 40 });
 var d = p(D), z = applica(R, a, d), v = A().versoDopo(R, z), Q1 = Qdi(R, z), tipi = ['verso', 'verso', 'Q', 'K'], t, b = z.n.map(function (x, j) { return v.eq.n[j]; });
 if (d.tipo === 'aggiungi' && R.sp[d.i][2] === 'g' && gas.length > 1) tipi.push('altro', 'altro'); if (d.tipo === 'comprimi' && dn !== 0) tipi.push('press', 'press');
 t = p(tipi); var o = { R: R, prima: a, d: d, dopo: z, verso: v.verso, eq: v.eq, Q: Q1, tipo: t };
 var conf = Q1 < z.K * (1 - 1e-9) ? '<' : Q1 > z.K * (1 + 1e-9) ? '>' : '=', cau = causa(R, a, d, z, Q1, dn), fin = v.verso === 'nessuno' ? 'Q = K: il sistema è ancora all’equilibrio, non si sposta niente.' : 'Q ' + conf + ' K: la reazione va ' + FRASI[v.verso] + ' finché Q torna uguale a K.';
 if (v.verso === 'nessuno' && conf !== '=') fin = 'Q ' + conf + ' K, ma il solido che servirebbe è finito: non può spostarsi niente.';
 if (t === 'verso') { o.testo = z.frase + ' Verso dove evolve il sistema?'; o.opzioni = [['destra', '→ verso i prodotti'], ['sinistra', '← verso i reagenti'], ['nessuno', 'non si sposta']]; o.giusta = v.verso; o.spiega = cau + ' ' + fin; }
 else if (t === 'Q') { o.testo = z.frase + ' Subito dopo, prima che la reazione si muova, che cosa fa Q?'; o.opzioni = [['su', 'aumenta'], ['giu', 'diminuisce'], ['ug', 'resta uguale']]; o.giusta = confronta(Q1, Qdi(R, a)); o.spiega = cau + ' ' + fin; }
 else if (t === 'K') { o.testo = z.frase + ' Che cosa fa K?'; o.opzioni = [['su', 'aumenta'], ['giu', 'diminuisce'], ['ug', 'resta uguale']]; o.giusta = confronta(z.K, a.K); o.spiega = (z.K === a.K ? 'K dipende solo dalla temperatura, che qui non cambia. ' : 'La temperatura è l’unica cosa che cambia K: van ’t Hoff con ΔH° = ' + num(R.dH / 1000, 3) + ' kJ dà K = ' + num(z.K) + ' invece di ' + num(a.K) + '. ') + (z.K === a.K && conf !== '=' ? 'Quello che cambia è Q. ' : '') + fin; }
 else if (t === 'altro') {
  var lato = R.sp[d.i][1], x = gas.filter(function (j) { return j !== d.i && R.sp[j][1] * lato > 0; })[0]; if (x === undefined) x = gas.filter(function (j) { return j !== d.i; })[0];
  o.specie = x; o.testo = z.frase + ' Al nuovo equilibrio le moli di ' + R.sp[x][0] + ', rispetto a prima, sono…'; o.opzioni = [['su', 'di più'], ['giu', 'di meno'], ['ug', 'uguali']]; o.giusta = confronta(b[x], a.n[x]); o.spiega = cau + ' ' + fin + ' ' + R.sp[x][0] + ' passa da ' + num(a.n[x]) + ' a ' + num(b[x]) + ' mol.';
 } else { // 'press': la compressione non viene annullata del tutto
  var P0 = (ngas(R, a.n)) * C.R_ATM * a.T / a.V, P1 = ngas(R, z.n) * C.R_ATM * z.T / z.V, P2 = ngas(R, b) * C.R_ATM * z.T / z.V; o.P = [P0, P1, P2];
  o.testo = z.frase + ' La pressione totale al nuovo equilibrio, rispetto a prima della compressione, è…'; o.opzioni = [['su', 'più alta, ma meno del doppio'], ['giu', 'più bassa'], ['ug', 'uguale a prima'], ['dop', 'il doppio esatto']]; o.giusta = P2 > P0 * (1 + 1e-6) ? (P2 < 2 * P0 * (1 - 1e-6) ? 'su' : 'dop') : P2 < P0 * (1 - 1e-6) ? 'giu' : 'ug';
  o.spiega = 'Subito P raddoppia, da ' + num(P0) + ' a ' + num(P1) + ' atm; poi il sistema va verso il lato con meno moli di gas e scende a ' + num(P2) + ' atm. ' + (o.giusta === 'ug' ? 'Con un solo gas in equilibrio con solidi la pressione torna quella di prima, perché K = p.' : o.giusta === 'dop' ? 'Qui il solido è finito e non può riformarsi abbastanza.' : 'Il disturbo si attenua, non si annulla.');
 }
 return o;
}
function confronta(a, b) { return Math.abs(a - b) <= 1e-7 * Math.max(Math.abs(a), Math.abs(b)) ? 'ug' : a > b ? 'su' : 'giu'; }
function causa(R, a, d, z, Q1, dn) {
 var K = num(a.K), q = num(Q1), nu = d.i === undefined ? 0 : R.sp[d.i][1], solido = d.i !== undefined && R.sp[d.i][2] === 's', X = d.i === undefined ? '' : R.sp[d.i][0], sta = nu < 0 ? 'denominatore' : 'numeratore';
 if (d.tipo === 'aggiungi' && solido) return X + ' è un solido puro: ha attività 1 e non compare in Q, che resta ' + q + '.';
 if (d.tipo === 'aggiungi') return 'Cresce p(' + X + '), che in Q sta al ' + sta + ': Q passa da ' + K + ' a ' + q + '.';
 if (d.tipo === 'togli') return 'Cala p(' + X + '), che in Q sta al ' + sta + ': Q passa da ' + K + ' a ' + q + '.';
 if (d.tipo === 'comprimi' || d.tipo === 'espandi') return (d.tipo === 'comprimi' ? 'Tutte le pressioni parziali raddoppiano' : 'Tutte le pressioni parziali si dimezzano') + ': Q si moltiplica per ' + (d.tipo === 'comprimi' ? '2' : '(1/2)') + '^{Δn} con Δn(gas) = ' + (dn > 0 ? '+' : '') + String(dn).replace('-', '−') + (dn === 0 ? ', cioè non cambia.' : ', cioè diventa ' + q + ' (K = ' + K + ').');
 if (d.tipo === 'scalda' || d.tipo === 'raffredda') return 'Qui cambia K: la reazione è ' + (R.dH > 0 ? 'endotermica' : 'esotermica') + ', quindi ' + (d.tipo === 'scalda' ? 'scaldando' : 'raffreddando') + ' K passa da ' + K + ' a ' + num(z.K) + '. Anche Q ' + (dn === 0 ? 'non cambia' : 'cambia un poco (' + q + ') perché a volume costante le pressioni seguono T') + '.';
 if (d.tipo === 'catalizzatore') return 'Il catalizzatore rende più veloci allo stesso modo la reazione diretta e quella inversa: né Q né K cambiano.';
 if (d.tipo === 'inerteV') return 'A volume costante le pressioni parziali dei gas che reagiscono restano le stesse (sale solo la pressione totale): Q non cambia.';
 return 'A pressione totale costante il volume cresce e tutte le pressioni parziali calano, come in un’espansione: ' + (dn === 0 ? 'ma Δn(gas) = 0 e Q non cambia.' : 'Q diventa ' + q + ' (K = ' + K + ').');
}

/* ---------- interfaccia ---------- */
function mount(el, esito, dati) {
 var Mol = g.ChiMol, O = L.ogg, h = L.h;
 var st = { x: {} }, W, S, G1, G2, prossimo = 0, cont = {};
 var B = L.banco(el, { intro: 'Trascina il <b>pistone</b>, scalda, aggiungi un gas: il sistema torna da solo dove <b>Q = K</b>. Puoi caricare i dati di un compito vero.', modi: ['esplora', 'prevedi', 'sfida'], onModo: cambiaModo });

 /* ----- stato ----- */
 function amb() { return st.P ? { T: st.T, P: st.P } : { T: st.T, V: st.V }; }
 function rxO() { return M.conInerte(rxDi(st.R, st.K), st.ar); }
 function ora() { var f = M.foto(st.rx, M.conN(st.n0, st.ar), st.tr.xiA(st.tau), st.amb); f.n = f.n.slice(0, st.R.sp.length); return f; }
 function nuovoTratto() { st.rx = rxO(); st.amb = amb(); try { st.tr = M.traiettoria(st.rx, M.conN(st.n0, st.ar), st.amb, st.cat ? 1.5 : 6); st.errore = null; } catch (e) { st.errore = 'Con queste quantità non c’è niente che possa reagire: serve almeno una specie gassosa da un lato.'; st.tr = { X: 0, fine: 0, xiA: function () { return 0; }, eq: { raggiunto: false, n: st.n0 } }; } st.tau = 0; st.vRif = velMax(); st.curva = null; }
 function velMax() { var N = M.conN(st.n0, st.ar), a = M.velocita(st.rx, N, st.amb), b = M.velocita(st.rx, C.moliA(st.rx, N, st.tr.X), st.amb), m = Math.max(a.d, a.i, b.d, b.i); return isFinite(m) && m > 0 ? m : 1; }
 function carica(o) { // o = {r, K, T, n0, V, Vmax, P, vista, compito}
  var R = reazione(o.r); st.R = R; st.K0 = o.K || R.K; st.T0 = o.T || R.T; st.K = st.K0; st.T = st.T0; st.V = o.V || R.V; st.Vmax = o.Vmax || VMAX[R.id] || 3 * R.V; st.Vmin = st.Vmax / 60; st.P = null; st.ar = 0; st.cat = false; st.compito = o.compito || null; st.passoN = o.passoN || null;
  st.dT = R.dH ? (R.id === 'n2o4' ? [285, 350] : [523, 823]) : null; st.avvio = { n0: (o.n0 || R.n0).slice(), V: st.V, P: o.P || null }; riparti(); comandi(); if (o.vista) vista(o.vista);
 }
 function riparti(n0, dove) { // rimette le quantità iniziali
  if (n0) st.avvio.n0 = n0.slice(); st.n0 = st.avvio.n0.slice(); st.nTot = st.n0.slice(); if (dove !== 'qui') { st.V = st.avvio.V; st.T = st.T0; st.K = st.K0; st.P = st.avvio.P; st.ar = 0; st.cat = false; } st.xiT = 0; st.prima = null; st.gelo = false; st.tempo = 0; st.storia = []; st.segni = [];
  st.scala = M.scalaPalline(rxDi(st.R), st.n0, 48); st.molt = M.moltiplicatore(rxDi(st.R)); nuovoTratto(); popola(); campiona(true); letture(); disegnaTutto();
 }
 /* cambia qualcosa partendo dalla composizione di adesso */
 function disturba(nome, f, continuo) {
  campiona(true); var a = ora(); st.xiT += st.tr.xiA(st.tau); if (!continuo || !st.prima) st.prima = a.n; st.n0 = a.n; if (st.P) st.V = a.V; f(a); nuovoTratto(); if (nome) st.segni.push({ x: st.tempo, nome: nome }); st.vai = true; campiona(true); letture(); disegnaTutto();
 }
 function aggiungi(i, q) { if (!isFinite(st.n0[i])) return; disturba('+ ' + st.R.sp[i][0], function () { st.n0[i] += q; st.nTot[i] += q; if (st.R.sp[i][2] === 'g') W.aggiungi(st.R.sp[i][0], Math.max(1, Math.round(q / st.scala)), riquadro(), [riquadro().x0 + 24, riquadro().y1 - 30, 40]); }); S.tocca(); }
 function metteV(V, daPistone) { V = L.limita(V, st.Vmin, st.Vmax); if (V === st.V || st.P) return; disturba(daPistone ? null : 'V', function () { st.V = V; }, daPistone); cV.metti(V); S.tocca(); }
 function metteT(T) { if (!st.R.dH || T === st.T) return; disturba(null, function () { st.T = T; st.K = C.vantHoff(st.K0, st.R.dH, st.T0, T); }, true); S.tocca(); }

 /* ----- molecole mostrate ----- */
 var geo = { x0: 66, x1: 362, y0: 200, y1: 378, px: 214, py: 100 };
 function riquadro() { return { x0: geo.x0, x1: geo.x1, y0: geo.y0 + 1, y1: geo.y1 - (haSolidi() ? 7 : 1) }; }
 function haSolidi() { return st.R.sp.some(function (s) { return s[2] === 's'; }); }
 function popola() {
  calcolaGeo(); var c = {}, area = 0, sp = { Ar: { m: 39.95, r: 7 } }; st.R.sp.forEach(function (s, i) { if (s[2] === 'g') { c[s[0]] = Math.round(st.n0[i] / st.scala); area += c[s[0]] * 3.14 * Math.pow(Mol.info(s[0]).r, 2); } });
  // raggio degli atomi: più piccolo se il recipiente è affollato
  var bx = riquadro(), r = st.rm = L.limita(Math.sqrt(0.55 * (bx.x1 - bx.x0) * (bx.y1 - bx.y0) / Math.max(1, area)), 4.2, 6.6); st.R.sp.forEach(function (s) { if (s[2] === 'g') { var q = Mol.info(s[0]); sp[s[0]] = { m: q.m, r: q.r * r * 0.8 }; } });
  W = L.sciame({ specie: sp, scala: 88 }); st.box = bx; W.imposta(c, bx); st.E = 0; st.scambi = 0;
 }
 function reagisci(verso) { // un evento: "molt" volte la reazione come scritta
  var da = {}, a = {}, dove = null; st.R.sp.forEach(function (s) { var n = Math.round(Math.abs(s[1]) * st.molt); if (s[2] !== 'g') { dove = dove || [geo.px + (Math.random() - 0.5) * 90, geo.y1 - 14]; return; } if (s[1] * verso < 0) da[s[0]] = n; else a[s[0]] = n; });
  return W.converti(da, a, riquadro(), dove);
 }
 function seguiChimica(dt) {
  var xi = st.xiT + st.tr.xiA(st.tau), q = Math.round(xi / (st.scala * st.molt)), giri = 0; while (st.E !== q && giri++ < 6) { var v = q > st.E ? 1 : -1; if (!reagisci(v)) { st.E = q; break; } st.E += v; }
  var f = M.velocita(st.rx, M.conN(ora().n, st.ar), st.amb); st.scambi += dt * (st.cat ? 6 : 2) * Math.min(f.d, f.i) / st.vRif; if (st.scambi > 1) { st.scambi = 0; if (reagisci(1)) reagisci(-1); }
 }

 /* ----- figura ----- */
 function calcolaGeo() { var l = !S || !S.stretta; geo.cil = l ? { x: 66, y: 84, w: 300, h: 290 } : { x: 42, y: 52, w: 204, h: 228 }; var V = st.P ? ora().V : st.V, f = L.limita(V / st.Vmax, 0.045, 1.02); geo.f = f; geo.x0 = geo.cil.x + 2; geo.x1 = geo.cil.x + geo.cil.w - 2; geo.y1 = geo.cil.y + geo.cil.h; geo.y0 = geo.y1 - geo.cil.h * f; geo.px = geo.cil.x + geo.cil.w / 2; }
 function tacche() { var p = L.passoComodo(st.Vmax, 5), T = []; for (var v = p; v <= st.Vmax * 1.001; v += p) { T.push([v / st.Vmax, num(v, 2).replace(/,0$/, '') + ' L', true]); } return T; }
 function disegna(S) {
  calcolaGeo(); var bx = riquadro(); if (st.box && !S.viva && (Math.abs(bx.y0 - st.box.y0) > 0.5 || bx.x1 !== st.box.x1 || bx.y1 !== st.box.y1)) W.riporta(st.box, bx); st.box = bx; S.fondo(); var c = geo.cil, l = !S.stretta, f = ora(), tin = [], O2 = O;
  st.R.sp.forEach(function (s, i) { var t = TINTE[s[0]]; if (t && f.p[i] > 0) tin.push([t[0], t[1], t[2], 0.5 * (1 - Math.exp(-f.p[i] / t[3]))]); });
  if (st.R.dH) O.fornello(S, geo.px, geo.y1 + 4, c.w * 0.62, (st.T - st.T0) / Math.max(st.dT[1] - st.T0, st.T0 - st.dT[0]), S.t);
  var z = O.cilindro(S, { x: c.x, y: c.y, w: c.w, h: c.h, f: geo.f, tinte: tin, tacche: tacche(), asta: l ? 52 : 36, tetto: 16, bloccato: false }); geo.py = z.py;
  if (st.P) pesi(S, z);
  // solidi in fondo
  var sol = []; st.R.sp.forEach(function (s, i) { if (s[2] === 's') sol.push([s[0], st.gelo && st.x.n ? st.x.n[i] : f.n[i]]); });
  sol.forEach(function (s, j) { var n = isFinite(s[1]) ? Math.min(70, Math.ceil(s[1] / st.scala - 1e-9)) : 40, w = sol.length > 1 ? c.w * 0.4 : c.w * 0.62, X = sol.length > 1 ? c.x + c.w * (j ? 0.74 : 0.26) : geo.px, r = l ? 6 : 5.2; Mol.granelli(S, n, SOLIDI[s[0]] || '#e6e6e6', X, geo.y1 - 1, w, r); S.scrivi(s[0] + '(s) ' + (isFinite(s[1]) ? (s[1] < 1e-9 ? 'finito' : '') : 'in eccesso'), X, geo.y1 + (st.R.dH ? 60 : 19), { a: 'center', d: 13, p: 600, c: s[1] < 1e-9 ? L.COL.rv : L.COL.tx }); });
  // molecole
  var x = S.x; x.save(); x.beginPath(); x.rect(geo.x0, geo.y0, geo.x1 - geo.x0, geo.y1 - geo.y0); x.clip(); W.p.forEach(function (p) { Mol.disegna(S, p.sp, p.x, p.y, p.a, st.rm); }); W.lampi.forEach(function (q) { var k = q.t / 0.55; x.strokeStyle = 'rgba(255,230,140,' + (0.95 * (1 - k)) + ')'; x.lineWidth = 2.4; x.beginPath(); x.arc(q.x, q.y, 6 + 20 * k, 0, 7); x.stroke(); }); x.restore();
  S.scrivi('1 pallina = ' + num(st.scala, 2).replace(/,0+$/, '') + ' mol', l ? c.x : S.W - 8, l ? S.H - 12 : 306, { d: 12.5, c: L.COL.mu, a: l ? 'left' : 'right' });
  // strumenti
  var q = st.gelo, dn, pm = manoMax(f.P), nomeP = 'P totale';
  if (l) {
   O.manometro(S, 480, 66, 46, f.P / pm, num(f.P) + ' atm', nomeP); frecce(S, 572, 34, 226, f); O.bussola(S, 440, 190, 352, Math.log10(f.Q), Math.log10(st.K), { coperto: q, verso: !q });
   dn = st.R.sp.length; barre(S, 432, 286, 366, f, dn > 3 ? 36 : 44);
  } else { O.manometro(S, 356, 50, 38, f.P / pm, num(f.P) + ' atm', nomeP); frecce(S, 308, 164, 104, f); O.bussola(S, 14, 356, 392, Math.log10(f.Q), Math.log10(st.K), { coperto: q, verso: !q }); }
  if (st.R.dH) S.scrivi('T = ' + num(st.T, 3) + ' K', c.x - (l ? 52 : 34), geo.y1 + 42, { d: 13, p: 700 });
 }
 function pesi(S, z) { var x = S.x, n = Math.round(L.limita(Math.log10(st.P * 100) * 2, 1, 6)); for (var i = 0; i < n; i++) { x.fillStyle = O.lin(x, z.px - 40, 0, z.px + 40, 0, [[0, '#6b5a34'], [0.5, '#e2c27a'], [1, '#6b5a34']]); S.tondo(z.px - 42 + i * 2, z.y0 - 15 - (i + 1) * 10, 84 - i * 4, 9, 3); x.fill(); } }
 function manoMax(P) { if (!st.pm || P > st.pm * 0.98 || P < st.pm * 0.12) { var e = Math.pow(10, Math.floor(Math.log10(P * 1.6))), f = P * 1.6 / e; st.pm = (f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; } return st.pm; }
 /* lunghezza ∝ radice della velocità: così all'equilibrio le due frecce, uguali, si vedono ancora */
 function frecce(S, a, b, w, f) {
  var k = st.cat ? 1 : 0.6, d = Math.sqrt(f.v.d / st.vRif) * k, i = Math.sqrt(f.v.i / st.vRif) * k, l = !S.stretta, dy = l ? 44 : 50; S.scrivi('velocità diretta', a, b, { d: 13, c: L.COL.mu }); S.scrivi('velocità inversa', a, b + dy, { d: 13, c: L.COL.mu });
  S.riga(a, b + 16, a + w, b + 16, 'rgba(159,180,255,.16)', 12); S.riga(a, b + 16 + dy, a + w, b + 16 + dy, 'rgba(159,180,255,.16)', 12);
  if (st.gelo) { S.scrivi('?', a + w / 2, b + 21, { a: 'center', p: 700 }); S.scrivi('?', a + w / 2, b + 21 + dy, { a: 'center', p: 700 }); return; }
  S.freccia(a, b + 16, a + Math.max(3, w * Math.min(1, d)), b + 16, L.SERIE[0], 7, { punta: 17 }); S.freccia(a + w, b + 16 + dy, a + w - Math.max(3, w * Math.min(1, i)), b + 16 + dy, L.SERIE[1], 7, { punta: 17 });
 }
 function barre(S, a, b, w, f, passo) {
  var F = f.n, P = st.prima, max = 0; F.forEach(function (n, i) { if (isFinite(n)) max = Math.max(max, n, P && isFinite(P[i]) ? P[i] : 0); });
  O.barre(S, a + 30, b, w - 30, st.R.sp.map(function (s, i) { var n = F[i]; return { nome: s[0], v: isFinite(n) ? n : max, prima: P && isFinite(P[i]) ? P[i] : null, colore: L.SERIE[i], testo: isFinite(n) ? num(n) + ' mol' : 'eccesso' }; }), { passo: passo, max: max || 1 });
  st.R.sp.forEach(function (s, i) { var y = b + i * passo + 9; if (s[2] === 'g') Mol.disegna(S, s[0], a + 12, y, 0, 5.4); else Mol.granelli(S, 1, SOLIDI[s[0]] || '#ddd', a + 12, y + 7, 20, 7); });
  S.scrivi(P ? 'moli · tratteggio: prima del disturbo' : 'moli', a + 30, b - 10, { d: 12.5, c: L.COL.mu });
 }
 function descrivi() { var f = ora(); return st.R.nome + '. Volume ' + num(f.V) + ' litri, ' + num(st.T, 3) + ' kelvin, pressione ' + num(f.P) + ' atmosfere. ' + (st.gelo ? 'Q nascosto.' : 'Q ' + num(f.Q) + ', K ' + num(st.K) + '. ') + st.R.sp.map(function (s, i) { return s[0] + ' ' + (isFinite(f.n[i]) ? num(f.n[i]) + ' mol' : 'in eccesso'); }).join(', '); }

 S = L.scena({ nome: 'Recipiente con pistone e molecole', file: 'equilibrio', larga: [820, 470], stretta: [420, 440], animata: true, riserva: 78, disegna: disegna, descrivi: descrivi,
  daCapo: function () { if (B.modoOra === 'esplora') riparti(); else B.modo(B.modoOra); },
  maniglie: function () {
   if (st.gelo) return []; var H = []; if (!st.P) H.push({ id: 'pist', nome: 'Pistone, volume', x: geo.px, y: geo.py, r: 26, segno: 12, verso: 'y', cursore: 'ns-resize', dentro: function (a, b) { return Math.abs(a - geo.px) < geo.cil.w / 2 && b > geo.y0 - 20 && b < geo.y0 + 3; }, muovi: function (a, b, dx, dy) { metteV(st.V - dy / geo.cil.h * st.Vmax, true); }, passo: function (dx, dy, big) { metteV(st.V * Math.pow(big ? 1.25 : 1.04, dx ? dx : -dy), true); }, valore: function () { return num(st.V) + ' L'; }, fine: function () { st.prima = null; } });
   if (st.R.dH) { var w = geo.cil.w * 0.62, u = (st.T - st.dT[0]) / (st.dT[1] - st.dT[0]); H.push({ id: 'temp', nome: 'Temperatura', x: geo.px - w / 2 + 14 + u * (w - 28), y: geo.y1 + 36, r: 18, segno: 9, verso: 'x', cursore: 'ew-resize', muovi: function (a) { var v = L.limita((a - (geo.px - w / 2 + 14)) / (w - 28), 0, 1); var T = Math.round(st.dT[0] + v * (st.dT[1] - st.dT[0])); metteT(T); if (cT) cT.metti(T); }, passo: function (dx, dy, big) { var T = L.limita(st.T + (dx - dy) * (big ? 20 : 2), st.dT[0], st.dT[1]); metteT(T); if (cT) cT.metti(T); }, valore: function () { return num(st.T, 3) + ' K'; } }); }
   return H;
  },
  passo: function (dt) { st.t2 = (st.t2 || 0) + dt; if (!st.gelo) { st.tau += dt; st.tempo += dt; seguiChimica(dt); if (st.t2 > 0.08) campiona(); } if (st.anim) animaPistone(dt); calcolaGeo(); W.passo(dt, riquadro(), 'gas'); if (st.t2 > 0.08) { st.t2 = 0; letture(); } if (st.dopoPasso) st.dopoPasso(dt); } });
 B.sx.appendChild(S.el);
 var R1 = L.letture([{ id: 'K', nome: 'K' }, { id: 'Q', nome: 'Q' }, { id: 'P', nome: 'P totale', unita: 'atm' }, { id: 'V', nome: 'Volume', unita: 'L' }, { id: 'T', nome: 'Temperatura', unita: 'K' }, { id: 'n', nome: 'Moli di gas', unita: 'mol' }, { id: 'a', nome: 'Reagito' }]);
 B.sx.appendChild(R1.el);
 function letture() {
  var f = ora(), eq = Math.abs(f.Q / st.K - 1) < 0.005, i0 = -1; st.R.sp.some(function (s, i) { if (s[1] < 0 && isFinite(st.nTot[i]) && st.nTot[i] > 0) { i0 = i; return true; } return false; });
  R1.metti('K', num(st.K)); R1.metti('Q', st.gelo ? null : num(f.Q), !st.gelo && eq ? 'ok' : ''); R1.metti('P', num(f.P)); R1.metti('V', num(f.V)); R1.metti('T', num(st.T, 4)); R1.metti('n', num(f.ng)); var al = i0 < 0 ? NaN : 1 - f.n[i0] / st.nTot[i0]; R1.nome('a', i0 < 0 ? 'Reagito' : 'α di ' + st.R.sp[i0][0]); R1.metti('a', st.gelo ? null : al >= -1e-9 ? num(Math.max(0, al)) : '–');
  R1.mostra('a', B.modoOra !== 'prevedi'); if (tabX.open) tabella();
 }

 /* ----- grafici ----- */
 function campiona(forza) { var f = ora(); st.storia.push([st.tempo, f.n, f.p]); if (st.storia.length > 2600) st.storia.splice(0, 600); if (forza || !st.gx || st.tempo > st.gx + 0.12) { st.gx = st.tempo; grafTempo(); if (st.vista === 'V' && !forza) grafVolume(); } }
 function grafTempo() {
  if (!G1 || st.vista !== 't') return; var t1 = Math.max(24, st.tempo), t0 = t1 - 24, D = st.storia.filter(function (r) { return r[0] >= t0 - 0.4; }), moli = st.unita !== 'p';
  G1.metti({ x: { nome: 'tempo', unita: 's del modello', min: t0, max: t1 }, y: { nome: moli ? 'moli' : 'pressione parziale', unita: moli ? 'mol' : 'atm', min: 0 }, serie: st.R.sp.map(function (s, i) { return { id: s[0], nome: s[0], breve: s[0], colore: L.SERIE[i], tratto: L.TRATTI[i], nascosta: !moli && s[2] === 's' || !isFinite(st.n0[i]), punti: D.map(function (r) { return [r[0], moli ? r[1][i] : r[2][i]]; }) }; }), segni: st.segni.filter(function (s) { return s.x > t0; }).map(function (s, i) { return { x: s.x, nome: s.nome, basso: i % 2 === 1 }; }) });
 }
 function grafVolume() {
  if (!G2 || st.vista !== 'V') return; var f = ora(), n = f.n; if (!st.curva) { try { st.curva = M.curvaV(rxDi(st.R, st.K), n, st.T, st.Vmax / 40, st.Vmax, 70); st.Vs = M.volumeSoglia(rxDi(st.R, st.K), n, st.T); } catch (e) { st.curva = []; } }
  var P = st.cosaV !== 'n', c = st.curva, y = P ? f.P : f.n[0], pMax = c.length ? 1.15 * (c.filter(function (q) { return q.V >= st.Vmax / 12; })[0] || c[0]).P : 1;
  G2.metti({ x: { nome: 'V', unita: 'L', min: 0, max: st.Vmax }, y: P ? { nome: 'P totale all’equilibrio', unita: 'atm', min: 0, max: pMax } : { nome: 'moli all’equilibrio', unita: 'mol', min: 0 }, serie: P ? [{ id: 'P', nome: 'P totale all’equilibrio', colore: L.SERIE[0], tratto: [], punti: c.map(function (r) { return [r.V, r.P]; }) }] : st.R.sp.map(function (s, i) { return { id: s[0], nome: s[0], breve: s[0], colore: L.SERIE[i], tratto: L.TRATTI[i], nascosta: !isFinite(n[i]), punti: c.map(function (r) { return [r.V, r.n[i]]; }) }; }), segni: st.Vs && st.Vs < st.Vmax ? [{ x: st.Vs, nome: st.modoVs === 'nascosto' ? '' : 'solido finito oltre ' + num(st.Vs) + ' L', colore: st.modoVs === 'nascosto' ? 'rgba(0,0,0,0)' : L.COL.rv }] : [], punti: P ? [{ x: f.V, y: f.P, nome: 'adesso' }] : st.R.sp.map(function (s, i) { return { x: f.V, y: isFinite(f.n[i]) ? f.n[i] : NaN, colore: L.SERIE[i] }; }) });
 }
 G1 = L.grafico({ nome: 'composizione nel tempo', alto: 190, x: { nome: 'tempo', min: 0, max: 24 }, y: { nome: 'moli' }, serie: [] });
 G2 = L.grafico({ nome: 'equilibrio al variare del volume', alto: 190, x: { nome: 'V', unita: 'L', min: 0, max: 10 }, y: { nome: 'P' }, serie: [], onx: function (v) { if (!st.P && !st.gelo && B.modoOra === 'esplora') metteV(v); } });
 var pV = L.scelta({ nome: 'Grafico', riga: true, opzioni: [['t', 'Nel tempo'], ['V', 'Al variare di V']], val: 't', onch: vista }), pU = L.scelta({ nome: 'Asse verticale', riga: true, opzioni: [['n', 'moli'], ['p', 'pressioni']], val: 'n', onch: function (v) { st.unita = v; st.cosaV = v === 'n' ? 'n' : 'P'; grafTempo(); grafVolume(); } }), gBox = h('div');
 function vista(v) { st.vista = v; pV.metti(v); if (v === 'V' && !st.cosaV) { st.cosaV = 'P'; pU.metti('p'); st.unita = 'p'; } gBox.innerHTML = ''; gBox.appendChild((v === 't' ? G1 : G2).el); st.gx = 0; grafTempo(); grafVolume(); }
 function disegnaTutto() { if (S) S.ridisegna(); st.gx = 0; grafTempo(); grafVolume(); }
 var pannG = L.gruppo(null, [h('div', { class: 'lb-riga', style: 'margin:0 0 6px;justify-content:space-between' }, [pV.el, pU.el]), gBox]);
 var tabX = h('details', { class: 'lb-p' }, [h('summary', { text: 'Tabella con x (metodo del compito)' })]), corpoX = h('div'); tabX.appendChild(corpoX); tabX.addEventListener('toggle', function () { if (tabX.open) tabella(); });
 function tabella() {
  var R = st.R, e = st.tr, N0 = st.n0, x = Math.abs(e.X), segno = e.X >= 0 ? 1 : -1, chiave = [R.id, x, st.V, st.T, st.P, st.gelo, N0.join()].join(); if (tabella.k === chiave) return; tabella.k = chiave;
  if (st.gelo) { corpoX.innerHTML = '<p class="lb-nt">Coperta finché non rispondi.</p>'; return; }
  var c = function (v) { return isFinite(v) ? num(v) : 'eccesso'; }; var fin = M.foto(st.rx, M.conN(N0, st.ar), e.X, st.amb);
  corpoX.innerHTML = '<table class="lb-t"><thead><tr><th>moli</th>' + R.sp.map(function (s) { return '<th>' + s[0] + '</th>'; }).join('') + '</tr></thead><tbody><tr><th scope="row">inizio</th>' + N0.map(function (n) { return '<td>' + c(n) + '</td>'; }).join('') + '</tr><tr><th scope="row">variazione</th>' + R.sp.map(function (s) { var k = s[1] * segno; return '<td>' + (k > 0 ? '+' : '−') + (Math.abs(k) === 1 ? '' : String(Math.abs(k)).replace('.', ',')) + 'x</td>'; }).join('') + '</tr><tr><th scope="row">equilibrio</th>' + fin.n.slice(0, R.sp.length).map(function (n) { return '<td><b>' + c(n) + '</b></td>'; }).join('') + '</tr><tr><th scope="row">p (atm)</th>' + R.sp.map(function (s, i) { return '<td>' + (s[2] === 's' ? '–' : num(fin.p[i])) + '</td>'; }).join('') + '</tr></tbody></table><p class="lb-nt">K = ' + L.esc(A().espressioneK(R)) + ' = ' + num(st.K) + '. ' + (st.errore || (x < 1e-12 ? 'Sei già all’equilibrio: x = 0.' : 'La reazione va ' + (segno > 0 ? 'verso destra' : 'verso sinistra') + ' con <b>x = ' + num(x, 4) + ' mol</b>' + (e.eq.raggiunto ? ', trovato imponendo Q = K.' : ': qui il solido ' + R.sp[e.eq.esaurito][0] + ' finisce prima, quindi Q resta diverso da K (' + num(fin.Q) + ').'))) + '</p>';
 }

 /* ----- comandi ----- */
 var boxM = B.sotto, boxC = h('div', { style: 'display:contents' }), cV, cT = null, cP, sel;
 function elenco() { return [{ gruppo: 'Reazioni', opzioni: A().REAZIONI.map(function (r) { return ['r:' + r.id, r.nome]; }) }, { gruppo: 'Dati di un compito', opzioni: COMPITI.map(function (c) { return ['c:' + c.id, c.nome]; }) }]; }
 function apri(v) { var id = v.slice(2); if (v[0] === 'r') carica({ r: id, vista: st.vista || 't' }); else { var c = COMPITI.filter(function (q) { return q.id === id; })[0]; carica({ r: c.r, K: c.K, T: c.T, n0: c.n0, V: c.V, Vmax: c.Vmax, P: c.P, vista: c.vista, compito: c, passoN: c.passoN }); } }
 function comandi() {
  boxC.innerHTML = ''; cT = null; if (B.modoOra === 'prevedi') { boxC.appendChild(pannG); boxC.appendChild(tabX); return; }
  var R = st.R, sfida = B.modoOra === 'sfida', q = st.passoN || parseFloat((Math.max.apply(null, st.avvio.n0.filter(isFinite)) * 0.2).toPrecision(1)), kids = [];
  if (!sfida) {
   var campi = h('div', { class: 'lb-riga' }), nn = st.avvio.n0.slice(); R.sp.forEach(function (s, i) { var id = L.nuovoId(), c = h('input', { type: 'text', inputmode: 'decimal', id: id, class: 'lb-num', style: 'width:84px', value: isFinite(nn[i]) ? num(nn[i], 4) : 'eccesso', disabled: !isFinite(nn[i]) }); c.onchange = function () { var v = L.leggiNumero(c.value); if (isFinite(v) && v >= 0) nn[i] = v; c.value = num(nn[i], 4); }; campi.appendChild(h('span', { class: 'lb-riga', style: 'margin:0;gap:5px' }, [h('label', { for: id, text: s[0] }), c])); });
   campi.appendChild(L.pulsante('Riparti da qui', function () { riparti(nn, 'qui'); }));
   boxC.appendChild(L.gruppo(null, [sel.el, st.compito ? h('p', { class: 'lb-nt', text: st.compito.prova }) : null, h('details', {}, [h('summary', { text: 'Moli iniziali e fonte dei dati' }), campi, h('p', { class: 'lb-nt', text: 'K scritta con le pressioni in atm, come nel corso. Fonte: ' + R.fonte + '.' })])]));
  }
  cV = L.cursore({ nome: 'Volume', min: st.Vmin, max: st.Vmax, val: st.V, unita: 'L', log: true, numero: true, onch: function (v) { metteV(v, true); } }); kids.push(cV.el);
  if (R.dH) { cT = L.cursore({ nome: 'Temperatura', min: st.dT[0], max: st.dT[1], passo: 1, val: st.T, unita: 'K', numero: true, cifre: 4, onch: metteT }); kids.push(cT.el); } else kids.push(h('p', { class: 'lb-nt', text: 'T resta ' + num(st.T, 4) + ' K: qui ΔH° non è dato, quindi K a un’altra T non si può calcolare. Con N₂O₄ e con l’ammoniaca sì.' }));
  var ag = h('div', { class: 'lb-riga' }, [h('span', { style: 'font-size:.95rem', text: 'Aggiungi ' + num(q, 2).replace(/,0+$/, '') + ' mol' })]); R.sp.forEach(function (s, i) { if (isFinite(st.n0[i])) ag.appendChild(L.pulsante('+ ' + s[0], function () { aggiungi(i, q); }, { aria: 'Aggiungi ' + num(q, 2) + ' mol di ' + s[0] })); }); ag.appendChild(L.pulsante('+ Ar', function () { disturba('+ Ar', function () { st.ar += q; W.aggiungi('Ar', Math.max(1, Math.round(q / st.scala)), riquadro(), [riquadro().x0 + 24, riquadro().y1 - 30, 40]); }); S.tocca(); }, { aria: '+ Ar, aggiungi argon (gas inerte)', titolo: 'gas inerte' })); kids.push(ag);
  var iC = L.interruttore({ nome: 'Catalizzatore', val: st.cat, onch: function (v) { disturba(v ? 'catalizzatore' : null, function () { st.cat = v; }); S.tocca(); } });
  cP = L.cursore({ nome: 'P costante', min: 0.05, max: 20, val: st.P || 1, unita: 'atm', log: true, numero: true, onch: function (v) { disturba(null, function () { st.P = v; }, true); S.tocca(); } }); cP.el.style.display = st.P ? '' : 'none';
  var iP = L.interruttore({ nome: 'Pistone libero (P costante)', val: !!st.P, onch: function (v) { var f = ora(); disturba(v ? 'P costante' : 'V fisso', function () { if (v) { st.P = f.P; cP.metti(parseFloat(f.P.toPrecision(3))); } else { st.P = null; st.V = L.limita(f.V, st.Vmin, st.Vmax); cV.metti(st.V); } }); cP.el.style.display = v ? '' : 'none'; cV.attivo(!v); S.tocca(); } }); kids.push(h('div', { class: 'lb-coppia' }, [iC.el, iP.el]), cP.el); cV.attivo(!st.P);
  var pD = L.gruppo('Disturba il sistema', kids), V1 = !sfida && st.compito && st.compito.vista === 'V'; boxC.appendChild(V1 ? pannG : pD); boxC.appendChild(V1 ? pD : pannG); boxC.appendChild(tabX);
  boxC.appendChild(L.gruppo('Come funziona il modello', [h('p', { class: 'lb-nt', html: 'Il punto di arrivo è quello esatto, calcolato imponendo Q = K. Il <b>tempo</b> invece è in unità comode: la velocità segue l’azione di massa (diretta proporzionale alle pressioni dei reagenti, inversa a quelle dei prodotti), un modello semplice per far vedere che all’equilibrio le due reazioni <b>continuano</b> alla stessa velocità. Le molecole sono in proporzione alle moli e si muovono con velocità proporzionale a √(T/M).' })], { chiuso: true }));
 }

 /* ----- prevedi ----- */
 function animaPistone(dt) { var a = st.anim; a.f = Math.min(1, a.f + dt / 0.7); var e = a.f * a.f * (3 - 2 * a.f); st.V = L.mescola(a.da, a.a, e); if (a.f >= 1) { st.anim = null; } }
 function nuovaPrevisione() {
  var q = domanda(Math.random); st.compito = null; carica({ r: q.R.id, vista: 't' }); st.n0 = q.prima.n.slice(); st.nTot = st.n0.slice(); st.scala = M.scalaPalline(rxDi(st.R), st.n0, 48); nuovoTratto(); popola(); st.storia = []; st.tempo = 0; for (var t = 0; t < 40; t++) { st.tempo = t * 0.15; campiona(); } campiona(true); letture();
  // disturbo: si vede subito nel recipiente, ma la reazione resta ferma finché non si risponde
  st.prima = q.prima.n.slice(); st.n0 = q.dopo.n.slice(); st.K = q.dopo.K; st.T = q.dopo.T; st.ar = q.dopo.ar; if (q.d.tipo === 'catalizzatore') st.cat = true;
  var V1 = q.dopo.V, V0 = st.V; if (V1 > st.Vmax) st.Vmax = V1 * 1.1; st.V = V1; nuovoTratto(); st.gelo = true; st.x = {};
  var c = {}; st.R.sp.forEach(function (s, i) { if (s[2] === 'g') c[s[0]] = Math.round(st.n0[i] / st.scala); }); if (st.ar) c.Ar = Math.max(1, Math.round(st.ar / st.scala)); W.imposta(c, riquadro()); st.xiT = 0; st.E = 0;
  if (V1 !== V0) { if (L.quieto() || !S.viva) st.V = V1; else { st.V = V0; st.anim = { da: V0, a: V1, f: 0 }; } }
  boxM.innerHTML = ''; boxM.appendChild(L.gruppo(null, [h('p', { class: 'lb-nt', style: 'margin:0', html: 'Sistema all’equilibrio: <b>' + L.esc(q.R.nome) + '</b>, K = ' + num(q.prima.K) + ' a ' + num(q.prima.T, 4) + ' K. Le barre tratteggiate sono le moli di prima del disturbo.' })]));
  boxM.appendChild(L.domanda({ testo: q.testo, opzioni: q.opzioni, giusta: q.giusta, spiega: L.esc(q.spiega).replace(/\^\{Δn\}/g, '<sup>Δn</sup>'), onEsito: esito, altra: nuovaPrevisione, dopo: function () { st.gelo = false; st.anim = null; st.V = V1; nuovoTratto(); st.segni.push({ x: st.tempo, nome: 'disturbo' }); campiona(true); letture(); disegnaTutto(); if (L.quieto()) { st.tau = st.tr.fine; campiona(true); letture(); } else S.avvia(); } }));
  st.gx = 0; grafTempo(); letture(); if (tabX.open) tabella(); S.ridisegna();
 }

 /* ----- sfide ----- */
 function pronto(id, o) { return function () { carica({ r: id, V: o && o.V, Vmax: o && o.Vmax, vista: (o && o.vista) || 't' }); st.n0 = equilibrioDi(st.R, st.n0, st.V, st.T, st.K).n; st.nTot = st.avvio.n0.slice(); nuovoTratto(); popola(); st.prima = null; st.agg = {}; st.modoVs = o && o.cela ? 'nascosto' : ''; campiona(true); letture(); disegnaTutto(); }; }
 function calmo() { var f = ora(); return Math.abs(f.Q / st.K - 1) < 0.02 || !st.tr.eq.raggiunto; }
 function aspetta(f) { return function () { if (!calmo()) return { ok: false, testo: 'Il sistema non è ancora all’equilibrio: lascia andare l’animazione (▶) e poi controlla.' }; return f(ora()); }; }
 var SFIDE = [
  { nome: 'Più HI', testo: 'Porta HI ad almeno 1,80 mol all’equilibrio <b>senza aggiungere HI</b>. Il pistone serve?', prepara: pronto('hi'), verifica: aspetta(function (f) { var ag = Math.abs(st.nTot[2] - st.avvio.n0[2]) > 1e-9; return { ok: f.n[2] >= 1.8 && !ag, testo: 'HI = ' + num(f.n[2]) + ' mol' + (ag ? ', ma hai aggiunto HI: ricomincia.' : '.') }; }), aiuto: 'Cerca una mossa che faccia scendere Q. Δn(gas) = 2 − 2 = 0: che cosa succede a Q se cambi il volume?', mostra: function () { aggiungi(0, 0.8); }, spiega: 'Aggiungere H₂ (o I₂) abbassa Q e la reazione va verso HI. Il volume non serve: con Δn = 0 non cambia Q.' },
  { nome: 'Dissocia N₂O₄', testo: 'Usando <b>solo il pistone</b>, fai dissociare almeno il 30% di N₂O₄ (α ≥ 0,30).', prepara: pronto('n2o4'), verifica: aspetta(function (f) { var al = 1 - f.n[0] / 0.1, altro = st.T !== st.T0 || st.nTot[0] !== 0.1 || st.nTot[1] !== 0 || st.ar; return { ok: al >= 0.3 && !altro, testo: 'α = ' + num(al) + (altro ? ', ma hai usato anche altri comandi: ricomincia.' : '.') }; }), aiuto: 'Δn(gas) = +1: verso i prodotti ci sono più moli di gas. Conviene comprimere o espandere?', mostra: function () { metteV(9); }, spiega: 'Espandendo, le pressioni calano e Q ∝ (fattore)^{+1} scende sotto K: il sistema va verso il lato con più moli di gas.' },
  { nome: 'Quando sparisce il calcare?', testo: 'Trova il volume oltre il quale CaCO₃ si consuma tutto e l’equilibrio non si fa più. Fermati lì con un errore sotto il 4% e premi Controlla.', prepara: pronto('caco3', { cela: true }), verifica: function () { var V = M.volumeSoglia(rxDi(st.R, st.K), st.n0, st.T), e = st.V / V - 1; return { ok: Math.abs(e) <= 0.04, testo: Math.abs(e) <= 0.04 ? 'V* = n·RT/K = ' + num(V) + ' L.' : e > 0 ? 'A questo volume il solido è già finito da un pezzo: stringi.' : 'A questo volume il solido c’è ancora: allarga.' }; }, aiuto: 'Finché c’è solido, p(CO₂) = K = 0,25 atm. Quante moli di CO₂ può dare al massimo 0,050 mol di CaCO₃?', mostra: function () { metteV(M.volumeSoglia(rxDi(st.R, st.K), st.n0, st.T)); }, spiega: 'Al limite tutte le 0,050 mol sono diventate CO₂ alla pressione di equilibrio: V* = nRT/K.' },
  { nome: 'Ammoniaca con il termostato', testo: 'Solo con la <b>temperatura</b>, porta K dell’ammoniaca ad almeno 1,0·10⁻³. Da che parte vai?', prepara: pronto('nh3'), verifica: function () { return { ok: st.K >= 1e-3, testo: 'K = ' + num(st.K) + ' a ' + num(st.T, 3) + ' K.' }; }, aiuto: 'La sintesi è esotermica (ΔH° = −92,2 kJ): il calore si comporta come un prodotto.', mostra: function () { metteT(600); cT.metti(600); }, spiega: 'Reazione esotermica: raffreddando K cresce (van ’t Hoff). In fabbrica però si lavora a 450 °C, altrimenti la reazione sarebbe troppo lenta.' },
  { nome: 'Ammoniaca con il pistone', testo: 'Stessa miscela, stessa temperatura: usando solo il <b>pistone</b>, almeno raddoppia l’ammoniaca presente all’equilibrio.', prepara: function () { pronto('nh3')(); st.rif = ora().n[2]; }, verifica: aspetta(function (f) { var altro = st.T !== st.T0 || st.ar || st.nTot.some(function (n, i) { return Math.abs(n - st.avvio.n0[i]) > 1e-9; }); return { ok: f.n[2] >= 2 * st.rif && !altro, testo: 'NH₃ = ' + num(f.n[2]) + ' mol contro ' + num(st.rif) + ' dell’inizio' + (altro ? ', ma hai usato anche altri comandi: ricomincia.' : '.') }; }), aiuto: 'Da 4 moli di gas a 2: Δn = −2.', mostra: function () { metteV(0.3); }, spiega: 'Comprimendo, Q ∝ (fattore)^{−2} crolla sotto K e il sistema va verso il lato con meno moli di gas. Ecco perché in fabbrica si usano 200–400 atm.' },
  { nome: 'Compito del 16/02/2024', testo: 'PCl₅ in 15,0 L: trova il volume per cui <b>all’equilibrio</b> ci sono in tutto 0,650 mol di gas (errore massimo 0,002 mol).', prepara: pronto('pcl5', { V: 15, Vmax: 200, vista: 'V' }), verifica: aspetta(function (f) { return { ok: Math.abs(f.ng - 0.65) <= 0.002, testo: 'Adesso sono ' + num(f.ng, 4) + ' mol a ' + num(f.V) + ' L.' }; }), aiuto: 'Le moli totali sono 0,500 + x, quindi x = 0,150: scrivi K con quelle quantità e ricava V. Puoi scrivere il volume nel campo.', mostra: function () { metteV(140.3); }, spiega: 'Con x = 0,150: K = 0,250·0,350/0,050 · RT/V, quindi V = 1,75·RT/K = 140 L.' }
 ];
 var sf = null;
 function cambiaModo(m) {
  boxM.innerHTML = ''; st.modoVs = ''; st.gelo = false; st.anim = null; if (m === 'prevedi') { comandi(); nuovaPrevisione(); return; }
  if (m === 'sfida') { sf = L.sfide({ elenco: SFIDE, onEsito: function (i, ok) { if (!ok) return; esito(true); } }); boxM.appendChild(sf.el); sf.apri(0); return; }
  apri(sel.val());
 }
 sel = L.menu({ nome: 'Reazione', opzioni: elenco(), val: 'r:hi', onch: apri });
 B.dx.appendChild(boxC);
 var inizio = dati && COMPITI.filter(function (c) { return c.id === dati; })[0]; st.vista = 't'; if (inizio) sel.metti('c:' + inizio.id); apri(sel.val());
 return { S: S, st: st, B: B, SFIDE: SFIDE, apri: apri };
}

g.B6LAB = g.B6LAB || {};
g.B6LAB.equilibrio = { mount: mount, COMPITI: COMPITI, _core: { COMPITI: COMPITI, ALTRE: ALTRE, tutte: tutte, reazione: reazione, applica: applica, domanda: domanda, equilibrioDi: equilibrioDi, Qdi: Qdi, ngas: ngas, VMAX: VMAX } };
if (typeof module !== 'undefined') module.exports = g.B6LAB.equilibrio;
})(typeof window !== 'undefined' ? window : globalThis);
