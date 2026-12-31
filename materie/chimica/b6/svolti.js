/* Esercizi d'esame svolti · Chimica, Blocco 6.
 * Ogni problema (P6.x degli appunti p. 262–278 e compiti d'esame non presenti negli appunti) è risolto DAL CODICE con B6CORE:
 * i passaggi mostrano il metodo d'esame, i numeri sono calcolati, i risultati principali si possono provare ("prova tu").
 * Verifica indipendente in tests/svolti_b6_test.js (formule chiuse scritte a parte e soluzioni note dell'Esercitazione 4).
 * Convenzioni dichiarate (appunti p. 255): "K" in fase gas = costante con le pressioni in atm; potenziali standard:
 * Ag⁺/Ag +0,80; Cu²⁺/Cu +0,34; Cu²⁺/Cu⁺ +0,153; Fe³⁺/Fe²⁺ +0,77; Ni²⁺/Ni −0,25; Co²⁺/Co −0,28; Zn²⁺/Zn −0,76; IO₃⁻/I⁻ +1,085 V.
 * Contratto: window.SvoltiB6 = {version, tools, mount(el, opts), _core}; opts.onResult('atlas-b6-<tool>-<n>', ok). */
(function (g) {
'use strict';
var C = g.B6CORE;
if (!C && typeof require !== 'undefined') { require('./core.js'); C = g.B6CORE; }
var n = C.num, MM = C.massaMolare, R = C.R_ATM, F = C.F;
function pc(x) { return n(x * 100, 3) + '%'; }
function ph2(x) { return (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace('.', ','); }
function gas(sp) { return { sp: sp.map(function (s) { return { f: s[0], nu: s[1], ph: s[2] || 'g' }; }) }; }
function rxK(sp, K) { var r = gas(sp); r.K = K; return r; }
/* equilibrio in fase gas con K in atm: restituisce moli, pressioni, totale */
function eqGas(sp, K, n0, V, T) {
 var rx = rxK(sp, K), e = C.equilibrio(rx, n0, { V: V, T: T }), ng = 0;
 e.n.forEach(function (x, i) { if (rx.sp[i].ph === 'g') ng += x; });
 e.ngas = ng; e.P = ng * R * T / V; e.rx = rx;
 return e;
}
function sc(E0, nn, V, sp) { return { E0: E0, n: nn, V: V, sp: sp }; }
function met(nome, E0, c, V) { return sc(E0, 2, V, [{ nome: nome, nu: -1, c: c }, { nome: 'M', nu: 1, ph: 's' }]); }
function fmtS(s) { return s >= 3600 ? n(s, 4) + ' s ≈ ' + n(s / 3600, 3) + ' h' : n(s, 4) + ' s ≈ ' + n(s / 60, 3) + ' min'; }

var PROB = [];
function add(p) { PROB.push(p); return p; }

/* ======================= EQUILIBRIO ======================= */
(function () {
 // P6.1 – C(s) + H2O(g) ⇌ H2 + CO, K = 10,5 a 700 °C; 12 g C, 25 g H2O; P(V)
 var T = C.TK(700), K = 10.5, nC = 12 / MM('C'), nW = 25 / MM('H2O'), RT = R * T;
 var Vs = nC * nC * RT / (K * (nW - nC));
 var P = function (V) { var a = RT / V, x = V < Vs ? (-K + Math.sqrt(K * K + 4 * a * K * nW)) / (2 * a) : nC; return { x: x, P: (nW + x) * RT / V }; };
 var tab = [1, 5, 10, Vs, 30, 60].map(function (V) { var r = P(V); return 'V = ' + n(V, 3) + ' L: x = ' + n(r.x, 3) + ' mol, P = ' + n(r.P, 3) + ' atm'; });
 add({ id: 'P6.1', tool: 'sveq', voci: ['b6-P6.1'], titolo: 'Equilibrio eterogeneo e grafico di P(V)', fonte: 'appello 07/06/2024, problema 3',
  passi: ['Moli iniziali: n(C) = 12/' + n(MM('C'), 4) + ' = ' + n(nC, 4) + ' mol; n(H₂O) = 25/' + n(MM('H2O'), 4) + ' = ' + n(nW, 4) + ' mol. T = 973,15 K, RT = ' + n(RT, 4) + ' L·atm/mol.',
   'K = p(H₂)·p(CO)/p(H₂O) (il carbonio solido non compare). Se reagiscono x mol: p(H₂) = p(CO) = x·RT/V, p(H₂O) = (n(H₂O) − x)·RT/V ⇒ K = x²·RT / [V·(n(H₂O) − x)].',
   'Per V piccolo x è piccolo e P ≈ n(H₂O)·RT/V (grande). Allargando V la reazione avanza (Δn gas = +1, Le Châtelier).',
   'Il carbonio finisce quando x = n(C): V* = n(C)²·RT / [K·(n(H₂O) − n(C))] = ' + n(Vs, 4) + ' L, con P(V*) = ' + n(P(Vs).P, 3) + ' atm.',
   'Per V ≤ V*: x dalla quadratica (RT/V)·x² + K·x − K·n(H₂O) = 0 e P = (n(H₂O) + x)·RT/V. Per V ≥ V*: niente più C, x = n(C) fisso, P = (n(H₂O) + n(C))·RT/V: un’iperbole, e Q < K (equilibrio non più possibile).',
   'Valori: ' + tab.join(' · ') + '.'],
  ris: [{ nome: 'V* (volume al quale si esaurisce il carbonio)', v: Vs, u: 'L' }, { nome: 'P a V*', v: P(Vs).P, u: 'atm' }],
  grafico: { f: function (V) { return P(V).P; }, Vmin: 4, Vmax: 60, Vs: Vs, ylab: 'P (atm)' } });

 // P6.2 – NH4NO3(s) ⇌ N2O + 2 H2O; 18 g, 10 L, 250 °C, P = 1,48 atm
 T = C.TK(250); var Pt = 1.48, pN = Pt / 3, pW = 2 * Pt / 3, Kp = pN * pW * pW, nS = 18 / MM('NH4NO3');
 var nGas10 = Pt * 10 / (R * T), serve35 = Pt * 35 / (R * T) / 3, P35 = 3 * nS * R * T / 35;
 add({ id: 'P6.2', tool: 'sveq', voci: ['b6-P6.2a', 'b6-P6.2b'], titolo: 'Nitrato di ammonio', fonte: 'appello 12/01/2024, problema 3',
  passi: ['Dalla stechiometria p(H₂O) = 2·p(N₂O), quindi P = 3·p(N₂O): p(N₂O) = 1,48/3 = ' + n(pN, 4) + ' atm, p(H₂O) = ' + n(pW, 4) + ' atm.',
   'a) Kp = p(N₂O)·p(H₂O)² = ' + n(pN, 4) + '·' + n(pW, 4) + '² = ' + n(Kp, 3) + ' (il solido non compare).',
   'Controllo: moli di gas a 10 L = PV/RT = ' + n(nGas10, 3) + ' mol, cioè ' + n(nGas10 / 3, 3) + ' mol di NH₄NO₃ decomposte su ' + n(nS, 3) + ' disponibili (M = ' + n(MM('NH4NO3'), 4) + ' g/mol): il solido c’è ancora, l’equilibrio vale.',
   'b) A 35 L, per restare all’equilibrio (P = 1,48 atm) dovrebbero decomporsi ' + n(serve35, 3) + ' mol di solido: ne abbiamo solo ' + n(nS, 3) + '. Il solido si decompone tutto e l’equilibrio NON si raggiunge.',
   'Moli di gas = 3·' + n(nS, 3) + ' = ' + n(3 * nS, 3) + ' mol ⇒ P = nRT/V = ' + n(P35, 3) + ' atm (< 1,48: Q < K).'],
  ris: [{ nome: 'a) Kp', v: Kp, u: '' }, { nome: 'b) P totale a 35 L', v: P35, u: 'atm' }] });

 // P6.3 – KClO3(s) ⇌ KCl(s) + 3/2 O2; K = 3,52 a 100 °C; 12,8 g KClO3 + 6,45 g KCl
 T = C.TK(100); var pO2 = Math.pow(3.52, 2 / 3), n0 = 12.8 / MM('KClO3'), nO2max = 1.5 * n0, Vst = nO2max * R * T / pO2;
 add({ id: 'P6.3', tool: 'sveq', voci: ['b6-P6.3'], titolo: 'Clorato di potassio', fonte: 'appello 13/09/2024, problema 2',
  passi: ['K = p(O₂)^(3/2) (solidi esclusi) ⇒ all’equilibrio p(O₂) = K^(2/3) = 3,52^(2/3) = ' + n(pO2, 4) + ' atm, indipendente dal volume.',
   'n(KClO₃) = 12,8/' + n(MM('KClO3'), 4) + ' = ' + n(n0, 4) + ' mol ⇒ O₂ massimo = 1,5·n = ' + n(nO2max, 4) + ' mol. KCl è presente dall’inizio: l’equilibrio si può stabilire anche a volumi piccolissimi.',
   'Volume limite: V* = n(O₂)max·RT/p = ' + n(Vst, 4) + ' L.',
   'Per V ≤ V*: p = ' + n(pO2, 3) + ' atm costante e il grado di dissociazione cresce linearmente, α = (2/3)·pV/(RT·n) = V/V*.',
   'Per V ≥ V*: KClO₃ è tutto decomposto, α = 1 e p = n(O₂)max·RT/V scende come un’iperbole (Q < K).'],
  ris: [{ nome: 'p(O₂) di equilibrio', v: pO2, u: 'atm' }, { nome: 'V* (α = 1)', v: Vst, u: 'L' }],
  grafico: { f: function (V) { return V < Vst ? pO2 : nO2max * R * T / V; }, Vmin: 0.2, Vmax: 6, Vs: Vst, ylab: 'p(O₂) (atm)' } });

 // P6.4 – COCl2 ⇌ CO + Cl2, K = 4,6·10⁻² a 395 °C; 0,10 CO + 0,10 Cl2 in 5 L; poi 15 L
 T = C.TK(395); var sp = [['COCl2', -1], ['CO', 1], ['Cl2', 1]], e5 = eqGas(sp, 0.046, [0, 0.1, 0.1], 5, T), e15 = eqGas(sp, 0.046, [0, 0.1, 0.1], 15, T);
 var y = -e5.xi, fr = e5.n.map(function (x) { return x / e5.ngas; });
 add({ id: 'P6.4', tool: 'sveq', voci: ['b6-P6.4'], titolo: 'Fosgene in fase gassosa', fonte: 'appello 16/11/2024, problema 1',
  passi: ['Non c’è COCl₂: Q = ∞ > K, la reazione va a sinistra. Si formano y mol di COCl₂: CO = Cl₂ = 0,10 − y, COCl₂ = y.',
   'K = p(CO)·p(Cl₂)/p(COCl₂) = (0,10 − y)²·RT / (y·V), con RT/V = ' + n(R * T / 5, 4) + ' atm/mol a 5 L.',
   'Risolvendo: y = ' + n(y, 4) + ' mol. Moli totali ' + n(e5.ngas, 4) + '.',
   'Frazioni molari: x(COCl₂) = ' + n(fr[0], 3) + ', x(CO) = x(Cl₂) = ' + n(fr[1], 3) + '. Pressione P = n·RT/V = ' + n(e5.P, 3) + ' atm.',
   'A 15 L (Δn gas = +1 verso destra) l’espansione sposta verso la dissociazione: y = ' + n(-e15.xi, 3) + ' mol, n tot = ' + n(e15.ngas, 4) + ', P = ' + n(e15.P, 3) + ' atm.'],
  ris: [{ nome: 'x(COCl₂) a 5 L', v: fr[0], u: '' }, { nome: 'P a 5 L', v: e5.P, u: 'atm' }, { nome: 'P a 15 L', v: e15.P, u: 'atm' }] });

 // P6.5 – PCl5 ⇌ PCl3 + Cl2, K = 0,307 a 300 K; 15 L; 0,200 / 0,100 / 0,200 mol
 T = 300; var Q0 = (0.1 * 0.2 / 0.2) * R * T / 15, V650 = (0.25 * 0.35 / 0.05) * R * T / 0.307, Vkc = (0.25 * 0.35 / 0.05) / 0.307;
 add({ id: 'P6.5', tool: 'sveq', voci: ['b6-P6.5a', 'b6-P6.5b'], titolo: 'Pentacloruro di fosforo', fonte: 'appello 16/02/2024, problema 1',
  passi: ['a) Q = p(PCl₃)·p(Cl₂)/p(PCl₅) = [n(PCl₃)·n(Cl₂)/n(PCl₅)]·RT/V = (0,100·0,200/0,200)·' + n(R * T / 15, 4) + ' = ' + n(Q0, 3) + ' < K = 0,307: la reazione va a destra, si CONSUMA PCl₅.',
   'b) Moli totali = 0,500 + x = 0,650 ⇒ x = 0,150 mol: PCl₅ = 0,050, PCl₃ = 0,250, Cl₂ = 0,350 mol.',
   'K = (0,250·0,350/0,050)·RT/V ⇒ V = 1,75·RT/K = 1,75·' + n(R * T, 4) + '/0,307 = ' + n(V650, 4) + ' L.',
   'Nota: se la K del testo fosse una Kc (concentrazioni), verrebbe V = 1,75/0,307 = ' + n(Vkc, 3) + ' L. Qui si usa la convenzione del corso: K con le pressioni in atm (come nella soluzione dell’Esercitazione 4).'],
  ris: [{ nome: 'a) Q iniziale', v: Q0, u: '' }, { nome: 'b) V', v: V650, u: 'L' }] });

 // P6.6 – COCl2 0,50 mol, K = 4,50·10⁻² a 400 °C, 15 L e 0,75 L
 T = C.TK(400); var a15 = eqGas(sp, 0.045, [0.5, 0, 0], 15, T).xi / 0.5, a075 = eqGas(sp, 0.045, [0.5, 0, 0], 0.75, T).xi / 0.5;
 add({ id: 'P6.6', tool: 'sveq', voci: ['b6-P6.6'], titolo: 'Grado di dissociazione e volume', fonte: 'appello 19/07/2024, problema 1',
  passi: ['Con α grado di dissociazione: COCl₂ = n(1 − α), CO = Cl₂ = nα. K = (nα·RT/V)² / [n(1 − α)·RT/V] = α²·nRT / [(1 − α)·V].',
   'A 15 L: nRT/V = ' + n(0.5 * R * T / 15, 4) + ' atm ⇒ α²/(1 − α) = ' + n(0.045 / (0.5 * R * T / 15), 4) + ' ⇒ α = ' + n(a15, 3) + '.',
   'A 0,75 L: nRT/V = ' + n(0.5 * R * T / 0.75, 4) + ' atm ⇒ α = ' + n(a075, 3) + ' (compressione: verso meno moli di gas, α diminuisce).'],
  ris: [{ nome: 'α a 15 L', v: a15, u: '' }, { nome: 'α a 0,75 L', v: a075, u: '' }] });

 // P6.7 – N2O4 ⇌ 2 NO2, Kc = 5,7·10⁻³; 0,4 L, 0,85 mol N2O4, 0,025 mol NO2
 var rxc = { sp: [{ f: 'N2O4', nu: -1, ph: 'aq' }, { f: 'NO2', nu: 2, ph: 'aq' }], K: 5.7e-3 };   // 'aq' = attività in mol/L: qui serve proprio Kc
 var alfa = function (V, nNO2) { return C.equilibrio(rxc, [0.85, nNO2], { V: V, T: 298 }).xi / 0.85; };
 var a0 = alfa(0.4, 0.025), Qc0 = Math.pow(0.025 / 0.4, 2) / (0.85 / 0.4);
 var Vh = C.bisect(function (lv) { return alfa(Math.pow(10, lv), 0.025) - a0 / 2; }, -4, Math.log10(0.4), true);
 Vh = Math.pow(10, Vh);
 var nh = C.bisect(function (x) { return alfa(0.4, x) - a0 / 2; }, 0.025, 5, false);
 add({ id: 'P6.7', tool: 'sveq', voci: ['b6-P6.7a', 'b6-P6.7b'], titolo: 'Tetrossido di diazoto', fonte: 'appello 28/06/2024, problema 2',
  passi: ['Qc = [NO₂]²/[N₂O₄] = (0,025/0,4)²/(0,85/0,4) = ' + n(Qc0, 3) + ' < Kc = 5,7·10⁻³: N₂O₄ si dissocia.',
   'Dissociano x mol: [N₂O₄] = (0,85 − x)/0,4, [NO₂] = (0,025 + 2x)/0,4 ⇒ (0,025 + 2x)² = 5,7·10⁻³·0,4·(0,85 − x).',
   'x = ' + n(a0 * 0.85, 4) + ' mol ⇒ α = x/0,85 = ' + n(a0, 3) + ' (α definito come frazione di N₂O₄ iniziale che si dissocia).',
   'a) Per dimezzare α si comprime (Δn = +1: la compressione sfavorisce la dissociazione). Con NO₂ iniziale 0,025 mol: α = ' + n(a0 / 2, 3) + ' per V = ' + n(Vh, 3) + ' L.',
   'b) A V = 0,4 L si aumenta NO₂ iniziale (ione comune / prodotto aggiunto): α = ' + n(a0 / 2, 3) + ' con n(NO₂) iniziale = ' + n(nh, 3) + ' mol.'],
  ris: [{ nome: 'α', v: a0, u: '' }, { nome: 'a) V per α/2', v: Vh, u: 'L' }, { nome: 'b) n(NO₂) iniziale per α/2', v: nh, u: 'mol' }] });

 // P6.8 – NH4HS(s) ⇌ NH3 + H2S, K = 5·10⁻² a 25 °C, 4,0 L, 0,02 NH3 + 0,04 H2S
 T = 298.15; var a = R * T / 4, Qi = 0.02 * 0.04 * a * a, x8 = (-0.06 + Math.sqrt(0.0036 + 4 * (0.05 / (a * a) - 0.0008))) / 2;
 var p1 = (0.02 + x8) * a, p2 = (0.04 + x8) * a, q = x8, mq = q * MM('NH4HS'), Vmax = R * T * Math.sqrt((0.02 + q / 2) * (0.04 + q / 2) / 0.05);
 add({ id: 'P6.8', tool: 'sveq', voci: ['b6-P6.8a', 'b6-P6.8b', 'b6-P6.8c'], titolo: 'Idrogenosolfuro di ammonio', fonte: 'appello 28/06/2024, problema 4',
  passi: ['RT/V = ' + n(a, 4) + ' atm/mol. Q iniziale = p(NH₃)·p(H₂S) = ' + n(Qi, 3) + ' < K = 0,05: il solido si decompone.',
   'a) Si decompongono x mol: (0,02 + x)(0,04 + x)·(RT/V)² = 0,05 ⇒ x² + 0,06x + 0,0008 − 0,05/(RT/V)² = 0 ⇒ x = ' + n(x8, 4) + ' mol.',
   'p(NH₃) = ' + n(p1, 3) + ' atm, p(H₂S) = ' + n(p2, 3) + ' atm, P = ' + n(p1 + p2, 3) + ' atm; frazioni molari ' + n(p1 / (p1 + p2), 3) + ' e ' + n(p2 / (p1 + p2), 3) + '.',
   'b) Serve almeno il solido che si decompone: q = x = ' + n(q, 3) + ' mol = ' + n(mq, 3) + ' g (M = ' + n(MM('NH4HS'), 4) + ' g/mol).',
   'c) Con q/2 = ' + n(q / 2, 3) + ' mol il volume massimo è quello in cui il solido finisce proprio all’equilibrio: (0,02 + q/2)(0,04 + q/2)·(RT/V)² = K ⇒ V = RT·√[(0,02 + q/2)(0,04 + q/2)/K] = ' + n(Vmax, 3) + ' L (minore di 4 L: a 4 L il solido finirebbe prima).'],
  ris: [{ nome: 'a) p(NH₃)', v: p1, u: 'atm' }, { nome: 'a) p(H₂S)', v: p2, u: 'atm' }, { nome: 'b) q', v: mq, u: 'g' }, { nome: 'c) V massimo', v: Vmax, u: 'L' }] });

 // P6.9 – 2 Cl2O ⇌ 2 Cl2 + O2; 780 e 290 torr, Peq 1310 torr; 650 K
 var yy = 1310 - 780 - 290, pA = (780 - 2 * yy) / 760, pB = (290 + 2 * yy) / 760, pC = yy / 760, K9 = pB * pB * pC / (pA * pA), al9 = 2 * yy / 780;
 add({ id: 'P6.9', tool: 'sveq', voci: ['b6-P6.9'], titolo: 'Ossido di dicloro', fonte: 'appello 31/01/2024, problema 1',
  passi: ['A V e T costanti le pressioni sono proporzionali alle moli. Se si decompongono 2y torr di Cl₂O: Cl₂O = 780 − 2y, Cl₂ = 290 + 2y, O₂ = y.',
   'Totale 1070 + y = 1310 ⇒ y = ' + yy + ' torr: Cl₂O = ' + (780 - 2 * yy) + ', Cl₂ = ' + (290 + 2 * yy) + ', O₂ = ' + yy + ' torr.',
   'In atm (÷760): ' + n(pA, 4) + ', ' + n(pB, 4) + ', ' + n(pC, 4) + '. K = p(Cl₂)²·p(O₂)/p(Cl₂O)² = ' + n(K9, 3) + ' (con le pressioni in torr verrebbe ' + n(K9 * 760, 4) + ': conta l’unità).',
   'Grado di dissociazione α = 2y/780 = ' + n(al9, 3) + '.'],
  ris: [{ nome: 'K (atm)', v: K9, u: '' }, { nome: 'α', v: al9, u: '' }] });

 // P6.10 – Esercitazione 4, es. 2 e 4
 T = 298.15; var spP = [['PCl5', -1], ['PCl3', 1], ['Cl2', 1]], e10 = eqGas(spP, 0.307, [0.2, 0.1, 0.2], 10, T), e5b = eqGas(spP, 0.307, [0.2, 0.1, 0.2], 5, T);
 var Qa = 0.1 * 0.2 / 0.2 * R * T / 10, T4 = C.TK(275), rN = gas([['NH4Cl', -1, 's'], ['NH3', 1], ['HCl', 1]]); rN.K = 1.04e-2;
 var mN = 0.98 / MM('NH4Cl'), eN = C.equilibrio(rN, [mN, 0, 0], { V: 1, T: T4 }), mRes = (mN - eN.xi) * MM('NH4Cl');
 var pp = function (e, V) { return e.n.map(function (x) { return n(x * R * T / V, 3); }).join(' / '); };
 add({ id: 'P6.10', tool: 'sveq', voci: ['b6-P6.10a', 'b6-P6.10b', 'b6-P6.10c', 'b6-P6.10d', 'b6-P6.10e', 'b6-P6.10f'], titolo: 'Direzione e composizione (Esercitazione 4)', fonte: 'Esercitazione 4, esercizi 2 e 4',
  passi: ['(2a) Q = (0,10·0,20/0,20)·RT/V = ' + n(Qa, 3) + ' < 0,307 (RT/V = ' + n(R * T / 10, 4) + ' atm/mol): verso destra.',
   '(2b) (0,10 + x)(0,20 + x)/(0,20 − x)·RT/V = 0,307 ⇒ x = ' + n(e10.xi, 3) + ' mol: moli PCl₅/PCl₃/Cl₂ = ' + e10.n.map(function (x) { return n(x, 3); }).join(' / ') + '; pressioni ' + pp(e10, 10) + ' atm.',
   '(2c) A 5,0 L: Q = ' + n(Qa * 2, 3) + ' > K, va a sinistra: x = ' + n(e5b.xi, 3) + ' mol; moli ' + e5b.n.map(function (x) { return n(x, 3); }).join(' / ') + '; pressioni ' + pp(e5b, 5) + ' atm.',
   '(4a) All’inizio non ci sono gas: Q = 0 < K, procede verso destra.',
   '(4b) K = p(NH₃)·p(HCl) = p² ⇒ p = √(1,04·10⁻²) = ' + n(eN.a[1], 3) + ' atm per ciascun gas (soluzione della docente: 0,102 atm).',
   '(4c) Moli decomposte = pV/RT = ' + n(eN.xi, 3) + ' mol = ' + n(eN.xi * MM('NH4Cl'), 3) + ' g; restano ' + n(mRes, 3) + ' g di NH₄Cl (soluzione della docente: 0,859 g).'],
  ris: [{ nome: '(2b) n(PCl₅) all’equilibrio', v: e10.n[0], u: 'mol' }, { nome: '(2c) n(PCl₅) a 5 L', v: e5b.n[0], u: 'mol' }, { nome: '(4b) p(NH₃)', v: eN.a[1], u: 'atm' }, { nome: '(4c) massa di NH₄Cl', v: mRes, u: 'g' }] });

 // P6.11 – H2 + I2 ⇌ 2 HI, Kc = 50,0 a 730 K, 5,00 L, 1,00 mol ciascuno; + 0,50 mol H2
 var spH = [['H2', -1], ['I2', -1], ['HI', 2]], h1 = eqGas(spH, 50, [1, 1, 0], 5, 730), h2 = eqGas(spH, 50, [h1.n[0] + 0.5, h1.n[1], h1.n[2]], 5, 730);
 add({ id: 'P6.11', tool: 'sveq', voci: ['b6-P6.11a', 'b6-P6.11b', 'b6-P6.11c'], titolo: 'Equilibrio omogeneo con aggiunta di un reagente', fonte: 'costruito (appunti)',
  passi: ['a) Δn = 0: il volume si semplifica. (2x)²/(1 − x)² = 50 ⇒ 2x/(1 − x) = √50 = 7,07 ⇒ x = ' + n(h1.xi, 3) + ' mol.',
   'Moli: H₂ = I₂ = ' + n(h1.n[0], 3) + ', HI = ' + n(h1.n[2], 3) + ' mol.',
   'b) Aggiungo 0,50 mol di H₂: Q = ' + n(h1.n[2] * h1.n[2] / ((h1.n[0] + 0.5) * h1.n[1]), 3) + ' < 50, va a destra. (' + n(h1.n[2], 3) + ' + 2y)²/[(' + n(h1.n[0] + 0.5, 3) + ' − y)(' + n(h1.n[1], 3) + ' − y)] = 50 ⇒ y = ' + n(h2.xi, 3) + ' mol.',
   'Nuove moli: H₂ = ' + n(h2.n[0], 3) + ', I₂ = ' + n(h2.n[1], 4) + ', HI = ' + n(h2.n[2], 3) + ' mol.',
   'c) Δn(gas) = 0: Kc = Kp e nell’espressione il volume compare con esponente 0, quindi non cambia la composizione.'],
  ris: [{ nome: 'a) n(HI)', v: h1.n[2], u: 'mol' }, { nome: 'b) n(HI)', v: h2.n[2], u: 'mol' }, { nome: 'b) n(I₂)', v: h2.n[1], u: 'mol' }] });

 // P6.12 – C(s) + CO2 ⇌ 2 CO, Kp = 1,90 a 1100 K, 10,0 L, 0,200 mol CO2, C in eccesso
 var r12 = gas([['C', -1, 's'], ['CO2', -1], ['CO', 2]]); r12.K = 1.9;
 var e12 = C.equilibrio(r12, [Infinity, 0.2, 0], { V: 10, T: 1100 }), pCO2 = e12.a[1], pCO = e12.a[2];
 var Qc12 = (2 * pCO) * (2 * pCO) / (2 * pCO2), e12b = C.equilibrio(r12, [Infinity, e12.n[1], e12.n[2]], { V: 5, T: 1100 });
 add({ id: 'P6.12', tool: 'sveq', voci: ['b6-P6.12a', 'b6-P6.12b', 'b6-P6.12c'], titolo: 'Equilibrio eterogeneo con Kp', fonte: 'costruito (appunti)',
  passi: ['a) p₀(CO₂) = nRT/V = ' + n(0.2 * R * 1100 / 10, 4) + ' atm. Reagiscono y atm: (2y)²/(p₀ − y) = 1,90 ⇒ 4y² + 1,90y − 1,90p₀ = 0 ⇒ y = ' + n((pCO / 2), 4) + ' atm.',
   'p(CO₂) = ' + n(pCO2, 3) + ' atm, p(CO) = ' + n(pCO, 3) + ' atm, P = ' + n(pCO + pCO2, 3) + ' atm.',
   'b) A 5,00 L tutte le pressioni raddoppiano: Q = (2·p(CO))²/(2·p(CO₂)) = 2·Kp = ' + n(Qc12, 3) + ' > Kp: va verso sinistra (meno moli di gas).',
   'Nuovo equilibrio: p(CO₂) = ' + n(e12b.a[1], 3) + ' atm, p(CO) = ' + n(e12b.a[2], 3) + ' atm, P = ' + n(e12b.a[1] + e12b.a[2], 3) + ' atm.',
   'c) Il carbonio è un solido puro: attività 1, non compare in Kp (conta solo che sia presente).'],
  ris: [{ nome: 'a) P totale', v: pCO + pCO2, u: 'atm' }, { nome: 'b) Q dopo la compressione', v: Qc12, u: '' }, { nome: 'b) P totale a 5 L', v: e12b.a[1] + e12b.a[2], u: 'atm' }] });

 // P6.13 – N2O4 ⇌ 2 NO2, Kp = 0,150; α a 1,00 e 0,10 atm; P per α = 0,50
 var rN2 = rxK([['N2O4', -1], ['NO2', 2]], 0.15), al = function (P) { return C.equilibrio(rN2, [1, 0], { P: P, T: 298.15 }).xi; };
 var a1 = al(1), a01 = al(0.1), P05 = 0.15 * (1 - 0.25) / (4 * 0.25);
 add({ id: 'P6.13', tool: 'sveq', voci: ['b6-P6.13a', 'b6-P6.13b', 'b6-P6.13c'], titolo: 'Grado di dissociazione e pressione', fonte: 'costruito (appunti)',
  passi: ['Da 1 mol di N₂O₄: N₂O₄ = 1 − α, NO₂ = 2α, totale 1 + α. Frazioni molari (1 − α)/(1 + α) e 2α/(1 + α).',
   'Kp = [2α/(1 + α)·P]² / [(1 − α)/(1 + α)·P] = 4α²P/(1 − α²) ⇒ α = √[Kp/(Kp + 4P)].',
   'a) P = 1,00 atm: α = ' + n(a1, 3) + '; P = 0,10 atm: α = ' + n(a01, 3) + '.',
   'b) α = 0,50: P = Kp(1 − α²)/(4α²) = ' + n(P05, 3) + ' atm.',
   'c) Abbassando P il sistema va verso più moli di gas (2 NO₂): α cresce, come prevede Le Châtelier.'],
  ris: [{ nome: 'a) α a 1,00 atm', v: a1, u: '' }, { nome: 'a) α a 0,10 atm', v: a01, u: '' }, { nome: 'b) P per α = 0,50', v: P05, u: 'atm' }] });

 // compito 30/01/2026 n. 3 – C(s) + H2O ⇌ H2 + CO, K = 10,5 a 700 °C, 10 L: C 1,5; H2O 1,2; H2 1; CO 1,2
 T = C.TK(700); var rc = gas([['C', -1, 's'], ['H2O', -1], ['H2', 1], ['CO', 1]]); rc.K = 10.5;
 var ec = C.equilibrio(rc, [1.5, 1.2, 1, 1.2], { V: 10, T: T }), ngc = ec.n[1] + ec.n[2] + ec.n[3], Pc = ngc * R * T / 10, Qcc = C.Q(rc, [1.5, 1.2, 1, 1.2], { V: 10, T: T });
 add({ id: 'C30012026-3', tool: 'sveq', voci: ['ex-C-30012026-3'], titolo: 'C + H₂O a 10 L (compito 30/01/2026)', fonte: 'appello 30/01/2026, problema 3',
  passi: ['RT/V = ' + n(R * T / 10, 4) + ' atm/mol. Q = p(H₂)·p(CO)/p(H₂O) = (1·1,2/1,2)·RT/V = ' + n(Qcc, 4) + ' < K = 10,5: la reazione va a destra consumando C.',
   '(1 + x)(1,2 + x)/(1,2 − x)·RT/V = 10,5 ⇒ x = ' + n(ec.xi, 3) + ' mol (C consumato ' + n(ec.xi, 3) + ' < 1,5 mol: l’equilibrio si raggiunge).',
   'Moli di gas: H₂O ' + n(ec.n[1], 3) + ', H₂ ' + n(ec.n[2], 3) + ', CO ' + n(ec.n[3], 3) + ' (totale ' + n(ngc, 4) + '). P = ' + n(Pc, 3) + ' atm.',
   '% in volume (= % in moli): H₂O ' + pc(ec.n[1] / ngc) + ', H₂ ' + pc(ec.n[2] / ngc) + ', CO ' + pc(ec.n[3] / ngc) + '.',
   'Aumentando V a T costante le pressioni scendono, Q diventa minore di K (Δn gas = +1) e la reazione va ancora a destra, finché c’è carbonio.'],
  ris: [{ nome: 'P totale', v: Pc, u: 'atm' }, { nome: '% H₂O', v: ec.n[1] / ngc * 100, u: '%' }] });

 // compito 08/02/2023 n. 4 – CH4 + H2O ⇌ 3 H2 + CO, Kp = 3,1·10³ a 750 °C; 1 + 1 mol, 10 L e 25 L
 T = C.TK(750); var spm = [['CH4', -1], ['H2O', -1], ['H2', 3], ['CO', 1]], m10 = eqGas(spm, 3.1e3, [1, 1, 0, 0], 10, T), m25 = eqGas(spm, 3.1e3, [1, 1, 0, 0], 25, T);
 var fx = function (e) { return e.n.map(function (x) { return pc(x / e.ngas); }).join(' / '); };
 add({ id: 'C08022023-4', tool: 'sveq', voci: ['ex-C-08022023-4'], titolo: 'Reforming del metano (compito 08/02/2023)', fonte: 'appello 08/02/2023, problema 4',
  passi: ['Reagiscono x mol: CH₄ = H₂O = 1 − x, H₂ = 3x, CO = x. Kp = (3x)³·x·(RT/V)² / (1 − x)² = 27x⁴(RT/V)²/(1 − x)².',
   'A 10 L: RT/V = ' + n(R * T / 10, 4) + ' ⇒ x²/(1 − x) = √[Kp/(27·(RT/V)²)] ⇒ x = ' + n(m10.xi, 3) + ' mol; n tot = 2 + 2x = ' + n(m10.ngas, 4) + ', P = ' + n(m10.P, 3) + ' atm.',
   'Composizione (CH₄/H₂O/H₂/CO): ' + fx(m10) + '.',
   'A 25 L (espansione, Δn = +2): x = ' + n(m25.xi, 3) + ' mol, P = ' + n(m25.P, 3) + ' atm; composizione ' + fx(m25) + '.'],
  ris: [{ nome: 'x a 10 L', v: m10.xi, u: 'mol' }, { nome: 'P a 10 L', v: m10.P, u: 'atm' }, { nome: 'P a 25 L', v: m25.P, u: 'atm' }] });
})();

/* ======================= EQUILIBRI IONICI E SOLUBILITÀ ======================= */
(function () {
 // P6.14 – 60 mL NaOH 1,5·10⁻⁴ M + 90 mL BOH 2,2·10⁻³ M, Kb = 7·10⁻⁴
 var Vt = 150, cs = 1.5e-4 * 60 / Vt, cw = 2.2e-3 * 90 / Vt, Kb = 7e-4;
 var x = (-(cs + Kb) + Math.sqrt((cs + Kb) * (cs + Kb) + 4 * Kb * cw)) / 2, oh = cs + x, hx = C.hEsatto({ cb: cs, basi: [[cw, Kb]] });
 var xs = Math.sqrt(Kb * cw);
 add({ id: 'P6.14', tool: 'svion', voci: ['b6-P6.14'], titolo: 'Base forte e base debole', fonte: 'appello 07/06/2024, problema 4',
  passi: ['Dopo il mescolamento (150 mL): [NaOH] = ' + n(cs) + ' M, [BOH] = ' + n(cw) + ' M.',
   'BOH ⇌ B⁺ + OH⁻ con [OH⁻] = ' + n(cs) + ' + x: Kb = x(' + n(cs) + ' + x)/(' + n(cw) + ' − x).',
   'Prova x ≪ C: x ≈ √(Kb·C) = ' + n(xs) + ', ma 50x = ' + n(50 * xs) + ' > C: non si può trascurare. Anche ' + n(cs) + ' non è trascurabile rispetto a x: si risolve la quadratica completa.',
   'x² + (Cs + Kb)x − Kb·Cw = 0 ⇒ x = ' + n(x) + ' M ⇒ [OH⁻] = ' + n(oh) + ' M.',
   'pOH = ' + ph2(-Math.log10(oh)) + ', pH = ' + ph2(14 + Math.log10(oh)) + ' (calcolo esatto con il bilancio di carica: ' + ph2(C.pH(hx)) + ').'],
  ris: [{ nome: 'pH', v: 14 + Math.log10(oh), u: '', abs: 0.02 }] });

 // P6.15 – 110 mL NH3 0,025 M + 40 mL NaOH 2,20·10⁻⁵ M, Kb = 1,80·10⁻⁵
 Vt = 150; cs = 2.2e-5 * 40 / Vt; cw = 0.025 * 110 / Vt; Kb = 1.8e-5;
 x = (-(cs + Kb) + Math.sqrt((cs + Kb) * (cs + Kb) + 4 * Kb * cw)) / 2; oh = cs + x;
 var x0 = Math.sqrt(Kb * cw);
 add({ id: 'P6.15', tool: 'svion', voci: ['b6-P6.15'], titolo: 'Ammoniaca e idrossido di sodio', fonte: 'appello 13/09/2024, problema 1',
  passi: ['Volume 150 mL: [NH₃] = ' + n(cw, 4) + ' M, [OH⁻] da NaOH = ' + n(cs) + ' M.',
   'Senza NaOH: x ≈ √(Kb·C) = ' + n(x0) + ' M: l’OH⁻ della base forte (' + n(cs) + ') NON è trascurabile rispetto a x (' + n(cs) + ' > x/50).',
   'Kb = x(Cs + x)/(C − x) con x ≪ C (verifica sotto) ⇒ x² + Cs·x − Kb·C = 0 ⇒ x = ' + n(x) + ' M (verifica: 50x = ' + n(50 * x) + ' ≤ C ✓).',
   '[OH⁻] = ' + n(oh) + ' M, pOH = ' + ph2(-Math.log10(oh)) + ', pH = ' + ph2(14 + Math.log10(oh)) + '.',
   'Grado di dissociazione α = x/C = ' + n(x / cw) + ' (senza NaOH sarebbe ' + n(x0 / cw) + ': ione comune).'],
  ris: [{ nome: 'pH', v: 14 + Math.log10(oh), u: '', abs: 0.02 }, { nome: 'α', v: x / cw, u: '' }] });

 // P6.16 – MgF2, s = 1,17·10⁻³ M; quanti g in 250 mL di NaF 0,10 M
 var Kps = 4 * Math.pow(1.17e-3, 3), s2 = Kps / 0.01, g16 = s2 * 0.25 * MM('MgF2');
 add({ id: 'P6.16', tool: 'svkps', voci: ['b6-P6.16'], titolo: 'MgF₂ con ione comune', fonte: 'appello 16/11/2024, problema 4',
  passi: ['In acqua [Mg²⁺] = s, [F⁻] = 2s ⇒ Kps = 4s³ = 4·(1,17·10⁻³)³ = ' + n(Kps) + '.',
   'In NaF 0,10 M: [F⁻] = 0,10 + 2s′ ≈ 0,10 ⇒ s′ = Kps/0,10² = ' + n(s2) + ' M. Verifica: 2s′ = ' + n(2 * s2) + ' ≤ 0,10/50 ✓.',
   'In 250 mL: ' + n(s2 * 0.25) + ' mol × ' + n(MM('MgF2'), 4) + ' g/mol = ' + n(g16) + ' g.'],
  ris: [{ nome: 'Kps', v: Kps, u: '' }, { nome: 'massa sciolta', v: g16, u: 'g' }] });

 // P6.17 – 100 mL CaCl2 2,40·10⁻³ + 50 mL NaF 3,00·10⁻² ; Kps(CaF2) = 4,00·10⁻¹¹
 var cCa = 2.4e-3 * 100 / 150, cF = 3e-2 * 50 / 150, d = C.dopoPrecipitazione(4e-11, 1, 2, cCa, cF), Fl = cF - 2 * cCa, Caa = 4e-11 / (Fl * Fl);
 add({ id: 'P6.17', tool: 'svkps', voci: ['b6-P6.17'], titolo: 'Precipitazione di CaF₂', fonte: 'appello 16/02/2024, problema 2',
  passi: ['Dopo il mescolamento (150 mL): [Ca²⁺] = ' + n(cCa) + ' M, [F⁻] = ' + n(cF) + ' M, [Na⁺] = ' + n(cF) + ' M, [Cl⁻] = ' + n(2 * cCa) + ' M.',
   'Q = [Ca²⁺][F⁻]² = ' + n(cCa * cF * cF) + ' > Kps: precipita CaF₂.',
   'Il calcio è il limitante (F⁻ in eccesso): precipita quasi tutto, restano [F⁻] ≈ ' + n(cF) + ' − 2·' + n(cCa) + ' = ' + n(Fl) + ' M.',
   'Ca²⁺ rimasto: Kps/[F⁻]² = ' + n(Caa) + ' M (≪ ' + n(cCa) + ': approssimazione valida). Calcolo esatto: ' + n(d.A) + ' M.',
   'Ioni spettatori invariati: Na⁺ ' + n(cF) + ' M, Cl⁻ ' + n(2 * cCa) + ' M.'],
  ris: [{ nome: '[Ca²⁺] finale', v: d.A, u: 'M' }, { nome: '[F⁻] finale', v: d.B, u: 'M' }] });

 // P6.18 – CaCl2 2,20·10⁻⁴ M, FeCl2 5,80·10⁻³ M + Na2CO3; Kps 5,0·10⁻⁹ e 3,1·10⁻¹¹
 var sCa = C.sogliaPrecipitante(5e-9, 1, 1, 2.2e-4), sFe = C.sogliaPrecipitante(3.1e-11, 1, 1, 5.8e-3), Fe2 = 3.1e-11 / sCa, rat = Fe2 / 2.2e-4;
 add({ id: 'P6.18', tool: 'svkps', voci: ['b6-P6.18a', 'b6-P6.18b'], titolo: 'Precipitazione selettiva', fonte: 'appello 19/07/2024, problema 4',
  passi: ['a) CO₃²⁻ necessario: CaCO₃ inizia a [CO₃²⁻] = 5,0·10⁻⁹/2,20·10⁻⁴ = ' + n(sCa) + ' M; FeCO₃ a 3,1·10⁻¹¹/5,80·10⁻³ = ' + n(sFe) + ' M.',
   'Serve meno carbonato per FeCO₃: precipita per primo FeCO₃.',
   'b) Quando inizia CaCO₃, [CO₃²⁻] = ' + n(sCa) + ' M e [Fe²⁺] = Kps(FeCO₃)/[CO₃²⁻] = ' + n(Fe2) + ' M; [Ca²⁺] è ancora 2,20·10⁻⁴ M.',
   '[Fe²⁺]/[Ca²⁺] = ' + n(rat) + ' (= rapporto dei Kps, perché i sali sono entrambi 1:1).'],
  ris: [{ nome: 'b) [Fe²⁺]/[Ca²⁺]', v: rat, u: '' }] });

 // P6.19 – acido acetico 0,100 M e 1,00·10⁻³ M, Ka = 1,80·10⁻⁵
 var A = C.metodoDebole(0.1, 1.8e-5), B = C.metodoDebole(1e-3, 1.8e-5);
 add({ id: 'P6.19', tool: 'svion', voci: ['b6-P6.19a', 'b6-P6.19b', 'b6-P6.19c'], titolo: 'Acido debole e diluizione', fonte: 'costruito (appunti)',
  passi: ['a) C = 0,100 M: ' + A.passi.join('; ') + '. pH = ' + ph2(C.pH(A.x)) + ', α = ' + n(A.x / 0.1) + '.',
   'b) C = 1,00·10⁻³ M: ' + B.passi.join('; ') + '. pH = ' + ph2(C.pH(B.x)) + ', α = ' + n(B.x / 1e-3) + '.',
   'c) Ka = α²C/(1 − α): se C diminuisce, per mantenere Ka costante α deve crescere (diluendo, verso più particelle in soluzione).'],
  ris: [{ nome: 'a) pH', v: C.pH(A.x), u: '', abs: 0.02 }, { nome: 'b) pH', v: C.pH(B.x), u: '', abs: 0.02 }, { nome: 'b) α', v: B.x / 1e-3, u: '' }] });

 // P6.20 – CH3COONa 0,200 M; 80 mL HCl 0,050 + 40 mL NaOH 0,080
 var Ki = 1e-14 / 1.8e-5, m20 = C.metodoDebole(0.2, Ki), pH20 = 14 + Math.log10(m20.x), eccH = (0.08 * 0.05 - 0.04 * 0.08) / 0.12;
 add({ id: 'P6.20', tool: 'svion', voci: ['b6-P6.20a', 'b6-P6.20b', 'b6-P6.20c'], titolo: 'Idrolisi di un sale e neutralizzazione', fonte: 'costruito (appunti)',
  passi: ['a) CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻, Ki = Kw/Ka = ' + n(Ki) + '. ' + m20.passi.join('; ') + ' (x = [OH⁻]). pOH = ' + ph2(-Math.log10(m20.x)) + ', pH = ' + ph2(pH20) + '.',
   'b) H⁺: 0,080 L·0,050 = 4,0·10⁻³ mol; OH⁻: 0,040 L·0,080 = 3,2·10⁻³ mol. Restano 8,0·10⁻⁴ mol di H⁺ in 0,120 L: [H₃O⁺] = ' + n(eccH) + ' M, pH = ' + ph2(C.pH(eccH)) + '.',
   'c) Cl⁻ è la base coniugata di un acido fortissimo e Na⁺ l’acido coniugato di una base fortissima: nessuna idrolisi. CH₃COO⁻ invece è la base coniugata di un acido debole e libera OH⁻.'],
  ris: [{ nome: 'a) pH', v: pH20, u: '', abs: 0.02 }, { nome: 'b) pH', v: C.pH(eccH), u: '', abs: 0.02 }] });

 // P6.21 – Mg(OH)2 Kps 5,6·10⁻¹²; NaOH 0,10 M; PbCl2
 var s21 = C.sDaKpsPura(5.6e-12, 1, 2), pH21 = 14 + Math.log10(2 * s21), s21b = 5.6e-12 / 0.01, Q21 = 1e-3 * 2e-3 * 2e-3;
 add({ id: 'P6.21', tool: 'svkps', voci: ['b6-P6.21a', 'b6-P6.21b', 'b6-P6.21c'], titolo: 'Solubilità e precipitazione', fonte: 'costruito (appunti)',
  passi: ['a) Kps = s(2s)² = 4s³ ⇒ s = ∛(5,6·10⁻¹²/4) = ' + n(s21) + ' M; [OH⁻] = 2s = ' + n(2 * s21) + ' M ⇒ pOH = ' + ph2(-Math.log10(2 * s21)) + ', pH = ' + ph2(pH21) + '.',
   'b) In NaOH 0,10 M: s = Kps/(0,10)² = ' + n(s21b) + ' M (≪ 0,10 ✓).',
   'c) Dopo il mescolamento (100 mL): [Pb²⁺] = 1,0·10⁻³ M, [Cl⁻] = 2,0·10⁻³ M; Q = [Pb²⁺][Cl⁻]² = ' + n(Q21) + ' < 1,7·10⁻⁵: NON precipita.'],
  ris: [{ nome: 'a) s', v: s21, u: 'M' }, { nome: 'a) pH', v: pH21, u: '', abs: 0.02 }, { nome: 'b) s', v: s21b, u: 'M' }] });

 // P6.22 – Cl⁻ e CrO4²⁻ 0,010 M + Ag⁺
 var agCl = C.sogliaPrecipitante(1.8e-10, 1, 1, 0.01), agCr = Math.sqrt(1.1e-12 / 0.01), clr = 1.8e-10 / agCr;
 add({ id: 'P6.22', tool: 'svkps', voci: ['b6-P6.22a', 'b6-P6.22b', 'b6-P6.22c'], titolo: 'Precipitazione frazionata di due ioni', fonte: 'costruito (appunti)',
  passi: ['a) AgCl inizia a [Ag⁺] = 1,8·10⁻¹⁰/0,010 = ' + n(agCl) + ' M; Ag₂CrO₄ a [Ag⁺] = √(1,1·10⁻¹²/0,010) = ' + n(agCr) + ' M. Precipita prima AgCl (anche se il suo Kps è più grande: stechiometrie diverse).',
   'b) Quando inizia Ag₂CrO₄: [Cl⁻] = 1,8·10⁻¹⁰/' + n(agCr) + ' = ' + n(clr) + ' M.',
   'c) Resta in soluzione il ' + pc(clr / 0.01) + ' del cloruro: separazione efficace (oltre il 99,8% di Cl⁻ già precipitato).'],
  ris: [{ nome: 'a) [Ag⁺] di inizio', v: agCl, u: 'M' }, { nome: 'b) [Cl⁻] rimasta', v: clr, u: 'M' }] });
})();

/* ======================= PILE ======================= */
(function () {
 function descr(sx, dx, nomi) {
  var p = C.pila(sx, dx), s = C.scarica(sx, dx);
  return { p: p, s: s, cat: p.catodo === 'sinistra' ? nomi[0] : nomi[1], an: p.catodo === 'sinistra' ? nomi[1] : nomi[0] };
 }
 function conc(o) { return Object.keys(o).map(function (k) { return '[' + k + '] = ' + n(o[k]) + ' M'; }).join(', '); }

 // P6.23 – Co | Co2+ 0,20 M (0,5 L) || Ni2+ 0,40 M (0,1 L) | Ni
 function coni(cCo, VCo, cNi, VNi) { return descr(met('Co²⁺', -0.28, cCo, VCo), met('Ni²⁺', -0.25, cNi, VNi), ['Co', 'Ni']); }
 var d1 = coni(0.2, 0.5, 0.4, 0.1);
 function passiCoNi(d, cCo, VCo, cNi, VNi) {
  return ['E(Co) = −0,28 + 0,0296·log ' + n(cCo, 2) + ' = ' + n(d.p.Esx, 4) + ' V; E(Ni) = −0,25 + 0,0296·log ' + n(cNi, 2) + ' = ' + n(d.p.Edx, 4) + ' V.',
   'Catodo (+) = ' + d.cat + ' (potenziale più alto), anodo (−) = ' + d.an + '. fem = ' + n(d.p.Edx, 4) + ' − (' + n(d.p.Esx, 4) + ') = ' + n(d.p.fem, 3) + ' V.',
   'Reazione: Co + Ni²⁺ → Co²⁺ + Ni, n = 2, E° = 0,03 V ⇒ K = 10^(2·0,03/0,0592) = ' + n(d.p.K, 3) + '.',
   'A pila scarica [Co²⁺]/[Ni²⁺] = K. Se passano z mol di Ni²⁺: [Co²⁺] = (' + n(cCo * VCo, 2) + ' + z)/' + n(VCo, 2) + ', [Ni²⁺] = (' + n(cNi * VNi, 2) + ' − z)/' + n(VNi, 2) + ' ⇒ z = ' + n(d.s.q / 2, 4) + ' mol.',
   'Concentrazioni finali: ' + conc(d.s.an) + ', ' + conc(d.s.cat) + ' (K non è grande: la reazione NON va a completamento).'];
 }
 add({ id: 'P6.23', tool: 'svpile', voci: ['b6-P6.23'], titolo: 'Pila Co/Ni', fonte: 'appello 07/06/2024, problema 1',
  passi: passiCoNi(d1, 0.2, 0.5, 0.4, 0.1), ris: [{ nome: 'fem', v: d1.p.fem, u: 'V' }, { nome: '[Co²⁺] finale', v: d1.s.an['Co²⁺'], u: 'M' }, { nome: '[Ni²⁺] finale', v: d1.s.cat['Ni²⁺'], u: 'M' }] });
 add({ id: 'C30012026-1', tool: 'svpile', voci: ['ex-C-30012026-1'], titolo: 'Pila Co/Ni con polarità e carica (compito 30/01/2026)', fonte: 'appello 30/01/2026, problema 1',
  passi: passiCoNi(d1, 0.2, 0.5, 0.4, 0.1).concat(['Polarità: Ni polo positivo (catodo), Co polo negativo (anodo).', 'Carica erogata fino a pila scarica: Q = n(e⁻)·F = ' + n(d1.s.q, 4) + '·96485 = ' + n(d1.s.carica, 4) + ' C.']),
  ris: [{ nome: 'fem', v: d1.p.fem, u: 'V' }, { nome: 'carica erogata', v: d1.s.carica, u: 'C' }] });

 // P6.24 – Co 0,10 M (1 L) || Ni 0,20 M (0,2 L), I = 400 mA
 var d2 = coni(0.1, 1, 0.2, 0.2), t2 = C.tempoFaraday(d2.s.q, 0.4);
 add({ id: 'P6.24', tool: 'svpile', voci: ['b6-P6.24'], titolo: 'Pila Co/Ni e tempo', fonte: 'appello 12/01/2024, problema 1 (con Faraday)',
  passi: passiCoNi(d2, 0.1, 1, 0.2, 0.2).concat(['Elettroni passati: 2z = ' + n(d2.s.q, 4) + ' mol ⇒ carica ' + n(d2.s.carica, 4) + ' C ⇒ t = Q/I = ' + fmtS(t2) + ' a 0,400 A.']),
  ris: [{ nome: 'fem', v: d2.p.fem, u: 'V' }, { nome: 'tempo', v: t2, u: 's' }] });

 // P6.25 – Pt | IO3⁻ 4·10⁻³, I⁻ 0,40, pH 1 (1 L) || Ag⁺ 0,25 (1 L) | Ag
 var IO = sc(1.085, 6, 1, [{ nome: 'IO₃⁻', nu: -1, c: 4e-3 }, { nome: 'H⁺', nu: -6, c: 0.1 }, { nome: 'I⁻', nu: 1, c: 0.4 }]);
 var Ag = sc(0.80, 1, 1, [{ nome: 'Ag⁺', nu: -1, c: 0.25 }, { nome: 'Ag', nu: 1, ph: 's' }]), d3 = descr(IO, Ag, ['Pt (IO₃⁻/I⁻)', 'Ag']);
 add({ id: 'P6.25', tool: 'svpile', voci: ['b6-P6.25'], titolo: 'Pila IO₃⁻/I⁻ e argento', fonte: 'appello 13/09/2024, problema 3 (schema verificato sul PDF originale)',
  passi: ['Semireazione: IO₃⁻ + 6 H⁺ + 6 e⁻ → I⁻ + 3 H₂O (E° = 1,085 V). E = 1,085 − (0,0592/6)·log([I⁻]/([IO₃⁻][H⁺]⁶)) = ' + n(d3.p.Esx, 4) + ' V.',
   'E(Ag) = 0,80 + 0,0592·log 0,25 = ' + n(d3.p.Edx, 4) + ' V.',
   'Catodo = semicella di sinistra (IO₃⁻ si riduce), anodo = Ag. fem = ' + n(d3.p.fem, 3) + ' V.',
   'Reazione: IO₃⁻ + 6 H⁺ + 6 Ag → I⁻ + 6 Ag⁺ + 3 H₂O; E° = 0,285 V, n = 6 ⇒ log K = ' + n(d3.p.logK, 3) + ': praticamente completa. Il limitante è IO₃⁻ (4·10⁻³ mol; H⁺ ne servirebbe 0,024 su 0,1).',
   'A pila scarica: ' + conc(d3.s.cat) + ' (pH = ' + ph2(-Math.log10(d3.s.cat['H⁺'])) + '); ' + conc(d3.s.an) + '.'],
  ris: [{ nome: 'fem', v: d3.p.fem, u: 'V' }, { nome: '[Ag⁺] finale', v: d3.s.an['Ag⁺'], u: 'M' }, { nome: '[H⁺] finale', v: d3.s.cat['H⁺'], u: 'M' }] });

 // P6.26 – Pt | Cu2+ 0,1, Cu+ 0,2 || Cu2+ 0,1, Cu+ 0,4 | Pt; I = 500 mA
 var cu = function (c2, c1) { return sc(0.153, 1, 1, [{ nome: 'Cu²⁺', nu: -1, c: c2 }, { nome: 'Cu⁺', nu: 1, c: c1 }]); };
 var d4 = descr(cu(0.1, 0.2), cu(0.1, 0.4), ['sinistra', 'destra']), t4 = C.tempoFaraday(d4.s.q, 0.5);
 add({ id: 'P6.26', tool: 'svpile', voci: ['b6-P6.26'], titolo: 'Pila a concentrazione di rame (Cu²⁺/Cu⁺)', fonte: 'appello 16/11/2024, problema 3 (con Faraday)',
  passi: ['Stessa coppia Cu²⁺ + e⁻ → Cu⁺ (E° = 0,153 V) nelle due semicelle: E° della pila = 0.',
   'E(sx) = 0,153 − 0,0592·log(0,2/0,1) = ' + n(d4.p.Esx, 4) + ' V; E(dx) = 0,153 − 0,0592·log(0,4/0,1) = ' + n(d4.p.Edx, 4) + ' V.',
   'Catodo = sinistra (rapporto [Cu⁺]/[Cu²⁺] più piccolo), fem = ' + n(d4.p.fem, 3) + ' V.',
   'Scarica quando i rapporti si uguagliano: (0,2 + q)/(0,1 − q) = (0,4 − q)/(0,1 + q) ⇒ 0,8q = 0,02 ⇒ q = ' + n(d4.s.q, 3) + ' mol di e⁻.',
   't = q·F/I = ' + n(d4.s.q, 3) + '·96485/0,500 = ' + fmtS(t4) + '.'],
  ris: [{ nome: 'fem', v: d4.p.fem, u: 'V' }, { nome: 'tempo', v: t4, u: 's' }] });

 // P6.27 e compito 08/02/2023 n. 3 – elettrodo a idrogeno in un acido debole
 function idro(C0, Ka, V) { return sc(0, 2, V, [{ nome: 'H⁺', nu: -2, c: 0, acido: { C: C0, Ka: Ka } }, { nome: 'H₂', nu: 1, ph: 'g', p: 1 }]); }
 var H1 = idro(2.2e-3, 1.6e-5, 1), Cu1 = met('Cu²⁺', 0.34, 0.15, 1), d5 = descr(H1, Cu1, ['H₂/H⁺', 'Cu']), h0 = C.metodoDebole(2.2e-3, 1.6e-5);
 add({ id: 'P6.27', tool: 'svpile', voci: ['b6-P6.27'], titolo: 'Idrogeno e acido debole contro rame', fonte: 'appello 16/02/2024, problema 3',
  passi: ['[H⁺] nella semicella di sinistra (acido debole): ' + h0.passi.join('; ') + '.',
   'E(H⁺/H₂) = 0 − (0,0592/2)·log(p(H₂)/[H⁺]²) = 0,0592·log[H⁺] = ' + n(d5.p.Esx, 4) + ' V; E(Cu) = 0,34 + 0,0296·log 0,15 = ' + n(d5.p.Edx, 4) + ' V.',
   'Catodo = Cu, anodo = elettrodo a idrogeno. fem = ' + n(d5.p.fem, 3) + ' V.',
   'Reazione H₂ + Cu²⁺ → 2 H⁺ + Cu, K enorme (log K = ' + n(d5.p.logK, 3) + '): Cu²⁺ si consuma quasi tutto (resta ' + n(d5.s.cat['Cu²⁺']) + ' M) e a sinistra si formano 2·0,15 = 0,30 mol di H⁺ in 1 L.',
   'pH a pila scarica: H⁺ forte 0,30 M (l’acido debole ora è praticamente indissociato) ⇒ [H⁺] = ' + n(d5.s.an['H⁺'], 4) + ' M, pH = ' + ph2(C.pH(d5.s.an['H⁺'])) + '.'],
  ris: [{ nome: 'fem', v: d5.p.fem, u: 'V' }, { nome: 'pH finale a sinistra', v: C.pH(d5.s.an['H⁺']), u: '', abs: 0.02 }] });

 var H2 = idro(0.2, 1.6e-4, 0.1), Fe = sc(0.77, 1, 1, [{ nome: 'Fe³⁺', nu: -1, c: 0.1 }, { nome: 'Fe²⁺', nu: 1, c: 0.2 }]), d6 = descr(H2, Fe, ['H₂/H⁺', 'Pt (Fe³⁺/Fe²⁺)']), h6 = C.metodoDebole(0.2, 1.6e-4);
 add({ id: 'C08022023-3', tool: 'svpile', voci: ['ex-C-08022023-3'], titolo: 'Elettrodo a idrogeno contro Fe³⁺/Fe²⁺ (compito 08/02/2023)', fonte: 'appello 08/02/2023, problema 3',
  passi: ['[H⁺] iniziale (HA 0,2 M, Ka = 1,6·10⁻⁴): ' + h6.passi.join('; ') + '.',
   'E(H⁺/H₂) = 0,0592·log[H⁺] = ' + n(d6.p.Esx, 4) + ' V; E(Fe³⁺/Fe²⁺) = 0,77 − 0,0592·log(0,2/0,1) = ' + n(d6.p.Edx, 4) + ' V.',
   'Catodo = Pt in Fe³⁺/Fe²⁺, anodo = elettrodo a idrogeno. fem = ' + n(d6.p.fem, 3) + ' V.',
   'H₂ + 2 Fe³⁺ → 2 H⁺ + 2 Fe²⁺, K enorme: Fe³⁺ si consuma tutto (0,1 mol) e si formano 0,1 mol di H⁺ in 0,1 L ⇒ H⁺ forte 1,0 M.',
   'A pila scarica [H⁺] = ' + n(d6.s.an['H⁺'], 4) + ' M ⇒ pH = ' + ph2(C.pH(d6.s.an['H⁺'])) + ' (in pratica pH ≈ 0). Fe²⁺ = ' + n(d6.s.cat['Fe²⁺'], 3) + ' M.'],
  ris: [{ nome: 'fem', v: d6.p.fem, u: 'V' }, { nome: 'pH finale a sinistra', v: C.pH(d6.s.an['H⁺']), u: '', abs: 0.02 }] });

 // P6.28 – Ag | Ag+ 0,25 (1 L) || Ni2+ 0,15 (1 L) | Ni; 2 h 10 min; catodo +12,5 g
 var Ag2 = sc(0.80, 1, 1, [{ nome: 'Ag⁺', nu: -1, c: 0.25 }, { nome: 'Ag', nu: 1, ph: 's' }]), Ni2 = met('Ni²⁺', -0.25, 0.15, 1), d7 = descr(Ag2, Ni2, ['Ag', 'Ni']);
 var ne = 12.5 / C.AW.Ag, tt = (2 * 60 + 10) * 60, I7 = ne * F / tt, st7 = C.statoPila(Ag2, Ni2, ne), dNi = ne / 2 * C.AW.Ni;
 add({ id: 'P6.28', tool: 'svpile', voci: ['b6-P6.28a', 'b6-P6.28b', 'b6-P6.28c'], titolo: 'Pila Ag/Ni', fonte: 'appello 19/07/2024, problema 3 (con Faraday)',
  passi: ['E(Ag) = 0,80 + 0,0592·log 0,25 = ' + n(d7.p.Esx, 4) + ' V; E(Ni) = −0,25 + 0,0296·log 0,15 = ' + n(d7.p.Edx, 4) + ' V: il catodo è l’ARGENTO (anche se scritto a sinistra), su cui si deposita Ag.',
   'a) Ag depositato: 12,5/107,87 = ' + n(ne, 4) + ' mol = mol di e⁻. Tempo 2 h 10 min = 7800 s ⇒ I = n·F/t = ' + n(I7, 3) + ' A.',
   'b) Dopo: [Ag⁺] = 0,25 − ' + n(ne, 4) + ' = ' + n(st7.cat['Ag⁺'], 4) + ' M; [Ni²⁺] = 0,15 + ' + n(ne / 2, 4) + ' = ' + n(st7.an['Ni²⁺'], 4) + ' M.',
   'fem iniziale ' + n(d7.p.fem, 4) + ' V, finale ' + n(st7.E, 4) + ' V: diminuzione = ' + n(d7.p.fem - st7.E, 3) + ' V.',
   'c) All’anodo si ossidano ' + n(ne / 2, 4) + ' mol di Ni: la massa diminuisce di ' + n(dNi, 3) + ' g.'],
  ris: [{ nome: 'a) I', v: I7, u: 'A' }, { nome: 'b) diminuzione della fem', v: d7.p.fem - st7.E, u: 'V' }, { nome: 'c) massa di Ni persa', v: dNi, u: 'g' }] });

 // P6.29 – Cu | CuSO4 0,012 M (1,0 L) || CuSO4 0,50 M (0,20 L) | Cu
 var d8 = descr(met('Cu²⁺', 0.34, 0.012, 1), met('Cu²⁺', 0.34, 0.5, 0.2), ['sinistra', 'destra']), cf = (0.012 + 0.1) / 1.2;
 add({ id: 'P6.29', tool: 'svpile', voci: ['b6-P6.29'], titolo: 'Pila a concentrazione di solfato di rame', fonte: 'appello 28/06/2024, problema 1',
  passi: ['Pila a concentrazione: E° = 0. fem = (0,0592/2)·log(0,50/0,012) = ' + n(d8.p.fem, 3) + ' V; catodo = semicella più concentrata (destra).',
   'Si scarica quando le concentrazioni si uguagliano: Cu²⁺ totale = 0,012 + 0,50·0,20 = 0,112 mol su 1,20 L ⇒ ' + n(cf, 4) + ' M in entrambe.',
   'Calcolo del codice: sinistra ' + conc(d8.s.an) + ', destra ' + conc(d8.s.cat) + '.'],
  ris: [{ nome: 'fem', v: d8.p.fem, u: 'V' }, { nome: '[Cu²⁺] finale', v: cf, u: 'M' }] });

 // P6.30 – Pt | Fe2+ 0,25, Fe3+ 0,75 (1 L) || Ag+ 0,085 (0,25 L) | Ag
 var Fe3 = sc(0.77, 1, 1, [{ nome: 'Fe³⁺', nu: -1, c: 0.75 }, { nome: 'Fe²⁺', nu: 1, c: 0.25 }]), Ag3 = sc(0.80, 1, 0.25, [{ nome: 'Ag⁺', nu: -1, c: 0.085 }, { nome: 'Ag', nu: 1, ph: 's' }]), d9 = descr(Fe3, Ag3, ['Pt (Fe³⁺/Fe²⁺)', 'Ag']);
 add({ id: 'P6.30', tool: 'svpile', voci: ['b6-P6.30'], titolo: 'Pila Fe³⁺/Fe²⁺ e Ag', fonte: 'appello 31/01/2024, problema 2',
  passi: ['E(Fe³⁺/Fe²⁺) = 0,77 − 0,0592·log(0,25/0,75) = ' + n(d9.p.Esx, 4) + ' V; E(Ag) = 0,80 + 0,0592·log 0,085 = ' + n(d9.p.Edx, 4) + ' V.',
   'Catodo = semicella di sinistra (Fe³⁺ si riduce), anodo = Ag che si ossida: fem = ' + n(d9.p.fem, 3) + ' V, anche se E° = 0,77 − 0,80 = −0,03 V (le concentrazioni invertono il verso).',
   'Reazione Fe³⁺ + Ag → Fe²⁺ + Ag⁺, n = 1, K = 10^(−0,03/0,0592) = ' + n(d9.p.K, 3) + ' (piccola: si ferma presto).',
   'A pila scarica: [Fe²⁺][Ag⁺]/[Fe³⁺] = K con Fe³⁺ = 0,75 − q, Fe²⁺ = 0,25 + q (1 L), Ag⁺ = (0,02125 + q)/0,25 ⇒ q = ' + n(d9.s.q, 3) + ' mol.',
   'Finali: ' + conc(d9.s.cat) + ', ' + conc(d9.s.an) + '.'],
  ris: [{ nome: 'fem', v: d9.p.fem, u: 'V' }, { nome: '[Ag⁺] finale', v: d9.s.an['Ag⁺'], u: 'M' }] });

 // P6.31 – Zn 0,010 M (1 L) || Cu 0,50 M (0,5 L); 250 mA
 var d10 = descr(met('Zn²⁺', -0.76, 0.01, 1), met('Cu²⁺', 0.34, 0.5, 0.5), ['Zn', 'Cu']), t10 = C.tempoFaraday(d10.s.q, 0.25);
 add({ id: 'P6.31', tool: 'svpile', voci: ['b6-P6.31a', 'b6-P6.31b', 'b6-P6.31c'], titolo: 'Pila Zn/Cu non standard', fonte: 'costruito (appunti)',
  passi: ['a) Anodo Zn → Zn²⁺ + 2e⁻, catodo Cu²⁺ + 2e⁻ → Cu; Zn + Cu²⁺ → Zn²⁺ + Cu. E = 1,10 − 0,0296·log(0,010/0,50) = ' + n(d10.p.fem, 3) + ' V.',
   'b) K = 10^(2·1,10/0,0592) = ' + n(d10.p.K, 3) + ': a pila scarica Cu²⁺ è praticamente zero (' + n(d10.s.cat['Cu²⁺']) + ' M) e [Zn²⁺] = (0,010 + 0,25)/1 = ' + n(d10.s.an['Zn²⁺'], 3) + ' M.',
   'c) Cu²⁺ = 0,25 mol ⇒ 0,50 mol di e⁻ ⇒ t = 0,50·96485/0,250 = ' + fmtS(t10) + '.'],
  ris: [{ nome: 'a) fem', v: d10.p.fem, u: 'V' }, { nome: 'c) tempo', v: t10, u: 's' }] });

 // P6.32 – Ag 0,0010 || 0,10, 1 L ciascuna
 var d11 = descr(sc(0.8, 1, 1, [{ nome: 'Ag⁺', nu: -1, c: 0.001 }, { nome: 'Ag', nu: 1, ph: 's' }]), sc(0.8, 1, 1, [{ nome: 'Ag⁺', nu: -1, c: 0.1 }, { nome: 'Ag', nu: 1, ph: 's' }]), ['sinistra', 'destra']);
 add({ id: 'P6.32', tool: 'svpile', voci: ['b6-P6.32a', 'b6-P6.32b', 'b6-P6.32c'], titolo: 'Pila a concentrazione di argento', fonte: 'costruito (appunti)',
  passi: ['a) E° = 0 (stessa coppia). E = 0,0592·log(0,10/0,0010) = ' + n(d11.p.fem, 3) + ' V. Anodo = semicella diluita (Ag si ossida e aumenta Ag⁺), catodo = concentrata.',
   'b) Le concentrazioni tendono allo stesso valore: (0,0010 + 0,10)/2 = ' + n(d11.s.an['Ag⁺'], 3) + ' M.',
   'c) Lavora la differenza di concentrazione: Q ≠ 1 = K, quindi E = −(0,0592/n)·log Q ≠ 0 anche con E° = 0.'],
  ris: [{ nome: 'a) E', v: d11.p.fem, u: 'V' }, { nome: 'b) [Ag⁺] finale', v: d11.s.an['Ag⁺'], u: 'M' }] });

 // P6.33 – Pt | Fe2+ 0,10, Fe3+ 0,50 || Cu2+ 0,20 | Cu; 30 min a 0,500 A
 var Fe4 = sc(0.77, 1, 1, [{ nome: 'Fe³⁺', nu: -1, c: 0.5 }, { nome: 'Fe²⁺', nu: 1, c: 0.1 }]), Cu4 = met('Cu²⁺', 0.34, 0.2, 1), d12 = descr(Fe4, Cu4, ['Pt (Fe³⁺/Fe²⁺)', 'Cu']);
 var q12 = C.moliElettroni(0.5, 1800), st12 = C.statoPila(Fe4, Cu4, q12), mCu = q12 / 2 * C.AW.Cu;
 add({ id: 'P6.33', tool: 'svpile', voci: ['b6-P6.33a', 'b6-P6.33b', 'b6-P6.33c'], titolo: 'Pila redox con Pt', fonte: 'costruito (appunti)',
  passi: ['a) E(Fe³⁺/Fe²⁺) = 0,77 − 0,0592·log(0,10/0,50) = ' + n(d12.p.Esx, 4) + ' V; E(Cu) = 0,34 + 0,0296·log 0,20 = ' + n(d12.p.Edx, 4) + ' V. Catodo Pt (Fe³⁺), anodo Cu; fem = ' + n(d12.p.fem, 3) + ' V.',
   'b) 2 Fe³⁺ + Cu → 2 Fe²⁺ + Cu²⁺. Carica = 0,500·1800 = 900 C = ' + n(q12, 4) + ' mol di e⁻ ⇒ Cu sciolto ' + n(q12 / 2, 4) + ' mol = ' + n(mCu, 3) + ' g.',
   'Nuove concentrazioni: ' + conc(st12.cat) + ', ' + conc(st12.an) + '.',
   'c) Q è aumentato (più Fe²⁺ e Cu²⁺, meno Fe³⁺): la fem diminuisce (ora ' + n(st12.E, 4) + ' V).'],
  ris: [{ nome: 'a) fem', v: d12.p.fem, u: 'V' }, { nome: 'b) massa di Cu sciolta', v: mCu, u: 'g' }] });
})();

/* ---------- verifica di una risposta "prova tu" ---------- */
function verifica(r, x) {
 if (!isFinite(x)) return false;
 if (r.abs !== undefined) return Math.abs(x - r.v) <= r.abs;
 return Math.abs(x - r.v) <= 0.02 * Math.abs(r.v);   // tolleranza 2%: arrotondamenti intermedi
}
function leggi(s) { s = String(s).trim().replace(/\s/g, '').replace(',', '.').replace(/[·x×]10\^?/i, 'e').replace('−', '-'); return parseFloat(s); }

/* ---------- interfaccia ---------- */
var TOOLS = [
 { id: 'sveq', title: 'Esercizi svolti: equilibrio chimico', units: ['d17-2', 'd17-1', 'd17-3'] },
 { id: 'svion', title: 'Esercizi svolti: pH', units: ['d18-3', 'd18-2', 'd18-4'] },
 { id: 'svkps', title: 'Esercizi svolti: solubilità', units: ['d19-2', 'd19-1', 'd19-3', 'd19-4'] },
 { id: 'svpile', title: 'Esercizi svolti: pile', units: ['d20-4', 'd20-2', 'd20-5'] }
];
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
/* stretto = telefono: foglio più piccolo, così le scritte non si rimpiccioliscono */
function grafico(gr, stretto) {
 var W = stretto ? 300 : 480, H = 220, N = 120, pts = [], ymax = 0, i, V, y;
 for (i = 0; i <= N; i++) { V = gr.Vmin + (gr.Vmax - gr.Vmin) * i / N; y = gr.f(V); pts.push([V, y]); ymax = Math.max(ymax, y); }
 ymax = Math.min(ymax, gr.f(gr.Vs) * 4);
 var car = stretto ? ' style="font-size:13.5px"' : '';
 var X = function (v) { return 50 + (v - gr.Vmin) / (gr.Vmax - gr.Vmin) * (W - 70); }, Y = function (p) { return H - 30 - Math.min(p, ymax) / ymax * (H - 62); };
 var d = pts.map(function (p, k) { return (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(' ');
 return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:' + (stretto ? 400 : 520) + 'px"><line x1="50" y1="' + (H - 30) + '" x2="' + (W - 15) + '" y2="' + (H - 30) + '" stroke="#aab4d8"/><line x1="50" y1="24" x2="50" y2="' + (H - 30) + '" stroke="#aab4d8"/>' +
  '<path d="' + d + '" fill="none" stroke="#ffd24a" stroke-width="2.5"/><line x1="' + X(gr.Vs) + '" y1="24" x2="' + X(gr.Vs) + '" y2="' + (H - 30) + '" stroke="#ff9a3c" stroke-dasharray="4 3"/>' +
  '<text' + car + ' x="' + (X(gr.Vs) + 4) + '" y="19">V* = ' + n(gr.Vs, 3) + ' L</text><text' + car + ' x="' + (W - 60) + '" y="' + (H - 10) + '">V (L)</text><text' + car + ' x="6" y="14">' + gr.ylab + '</text>' +
  '<text' + car + ' x="44" y="' + (H - 26) + '" text-anchor="end">0</text><text' + car + ' x="44" y="' + (Y(ymax) + 4) + '" text-anchor="end">' + n(ymax, 2) + '</text></svg>';
}
function mount(el, opts) {
 opts = opts || {};
 if (g.AtlasB6) g.AtlasB6.stile();   // stile condiviso
 el.innerHTML = ''; el.classList.add('b6');
 var cnt = 0, cur = opts.tool && TOOLS.some(function (t) { return t.id === opts.tool; }) ? opts.tool : TOOLS[0].id, nav = h('div', { class: 'sub' }), body = h('div');
 el.appendChild(h('h2', { text: 'Esercizi d’esame svolti (Blocco 6)' }));
 el.appendChild(h('div', { class: 'nt', html: 'Prima prova da solo con il testo (voce del problema nella vista "Per tipo"), poi apri lo svolgimento. Numeri calcolati dal codice; convenzioni: K con le pressioni in atm, potenziali standard degli appunti p. 255, approssimazione X ≤ A/50.' }));
 el.appendChild(nav); el.appendChild(body);
 function apri(id) {
  cur = id; nav.innerHTML = ''; body.innerHTML = '';
  TOOLS.forEach(function (t) { nav.appendChild(h('button', { class: 'pill' + (t.id === id ? ' on' : ''), text: t.title.replace('Esercizi svolti: ', ''), onclick: function () { apri(t.id); } })); });
  PROB.filter(function (p) { return p.tool === id; }).forEach(function (p) {
   var det = h('details', { class: 'pn' }), sum = h('summary', { html: '<b>' + esc(p.id.charAt(0) === 'P' ? 'Problema ' + p.id.slice(1) : 'Compito ' + p.id.slice(1, 3) + '/' + p.id.slice(3, 5) + '/' + p.id.slice(5, 9) + ' n. ' + p.id.split('-')[1]) + '</b> · ' + esc(p.titolo) + ' <span class="nt">(' + esc(p.fonte) + ')</span>' });
   det.appendChild(sum);
   var prova = h('div', { class: 'q' }, [h('div', { text: 'Prova tu: scrivi i tuoi risultati (virgola o punto; es. 1,5e-3 o 1,5·10^-3), poi verifica.' })]);
   p.ris.forEach(function (r) {
    var inp = h('input', { type: 'text', placeholder: r.u || '' }), es = h('span', { class: 'nt' });
    var b = h('button', { class: 'b', text: 'Verifica', onclick: function () {
     var ok = verifica(r, leggi(inp.value));
     es.innerHTML = ok ? '<span class="ok">✅ giusto</span>' : '<span class="no">❌ no</span> (atteso ' + n(r.v, 3) + (r.u ? ' ' + r.u : '') + ')';
     if (typeof opts.onResult === 'function') opts.onResult('atlas-b6-' + id + '-' + (++cnt), ok);
    } });
    prova.appendChild(h('div', { class: 'ctr' }, [h('label', { text: r.nome }), inp, h('span', { class: 'nt', text: r.u }), b, es]));
   });
   det.appendChild(prova);
   var sv = h('details', {}, [h('summary', { class: 'mu', text: 'Mostra lo svolgimento' }), h('ol', { class: 'pass', html: p.passi.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') })]);
   if (p.grafico) { var gf = h('div'), traccia = function () { gf.innerHTML = grafico(p.grafico, g.innerWidth < 560); }; traccia(); sv.appendChild(gf); sv.addEventListener('toggle', function () { if (sv.open) traccia(); }); }
   det.appendChild(sv);
   body.appendChild(det);
  });
 }
 apri(cur);
}

g.SvoltiB6 = { version: '1.0', tools: TOOLS, mount: mount, _core: { PROB: PROB, verifica: verifica, leggi: leggi } };
})(typeof window !== 'undefined' ? window : globalThis);
