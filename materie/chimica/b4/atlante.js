/* Atlante visivo · Chimica, Blocco 4 (stati di aggregazione e gas). Codice originale, ispirato all'idea delle simulazioni PhET.
 * Strumenti:
 *  - (tutti) i grafici restano coperti finché non si risponde alla domanda "prevedi e verifica".
 *  - gas: "Laboratorio dei gas". Scatola con pistone e molecole in moto; si cambiano n, T, V (o si tiene costante T, P o V),
 *    due gas insieme per Dalton. Pressione ideale P = nRT/V e di van der Waals P = nRT/(V − nb) − an²/V² (costanti a, b
 *    della tabella della slide 10, dispensa 13). Il moto delle molecole è solo illustrativo (velocità ∝ √(T/M), urti elastici
 *    con le pareti, niente urti tra molecole): i NUMERI vengono dalle formule.
 *  - maxwell: distribuzione delle velocità f(v) = 4π (M/2πRT)^{3/2} v² e^{−Mv²/2RT}, con v più probabile, media e
 *    quadratica media (√(2RT/M), √(8RT/πM), √(3RT/M)).
 *  - fasi: diagramma P–T di H₂O e CO₂ in scala logaritmica. Curve COSTRUITE da punti noti (NIST): liquido–vapore con ln P
 *    quadratico in 1/T per punto triplo, un punto intermedio e punto critico; solido–vapore con Clausius–Clapeyron;
 *    solido–liquido: acqua con la pendenza di Clapeyron stimata negli appunti (−135 atm/K), CO₂ con la formula di
 *    Span e Wagner (1996). Le domande usano solo punti lontani dalle curve.
 *  - compito: problemi del compito con correzione numerica (motore in compito.js, problemi in problemi.js).
 * Contratto: window.AtlasB4 = {version, tools, mount(el, opts), _core}; opts.onResult('atlas-b4-<tool>-<k>', ok). */
(function (g) {
'use strict';
var R = 0.08206, RJ = 8.314, K0 = 273.15;
/* costanti di van der Waals (slide 10, dispensa 13): a in L²·atm/mol², b in L/mol; M in g/mol (IUPAC) */
var GAS = [
 ['He', 0.034, 0.0237, 4.0026], ['Ne', 0.211, 0.0171, 20.180], ['Ar', 1.35, 0.0322, 39.948], ['Kr', 2.32, 0.0398, 83.798], ['Xe', 4.19, 0.0511, 131.29],
 ['H₂', 0.244, 0.0266, 2.016], ['N₂', 1.39, 0.0391, 28.014], ['O₂', 1.36, 0.0318, 31.998], ['Cl₂', 6.49, 0.0562, 70.90], ['CO₂', 3.59, 0.0427, 44.009],
 ['CH₄', 2.25, 0.0428, 16.043], ['NH₃', 4.17, 0.0371, 17.031], ['H₂O', 5.46, 0.0305, 18.015]
].map(function (x) { return { nome: x[0], a: x[1], b: x[2], M: x[3] }; });
function gasBy(n) { return GAS.filter(function (x) { return x.nome === n; })[0]; }

/* ---------- gas: funzioni pure ---------- */
function pIdeale(n, V, T) { return n * R * T / V; }
function pVdw(n, V, T, a, b) { return n * R * T / (V - n * b) - a * n * n / (V * V); }
function vrms(T, M) { return Math.sqrt(3 * RJ * T / (M / 1000)); }
function vmedia(T, M) { return Math.sqrt(8 * RJ * T / (Math.PI * M / 1000)); }
function vprob(T, M) { return Math.sqrt(2 * RJ * T / (M / 1000)); }
function maxwell(v, T, M) { var m = M / 1000, c = m / (2 * Math.PI * RJ * T); return 4 * Math.PI * Math.pow(c, 1.5) * v * v * Math.exp(-m * v * v / (2 * RJ * T)); }
function tcVdw(a, b) { return 8 * a / (27 * R * b); }
/* stato di un gas (miscela A + B): pressioni ideali parziali; vdW solo per un gas puro */
function statoGas(s) {
 var A = gasBy(s.gA), B = s.nB > 0 ? gasBy(s.gB) : null, pA = pIdeale(s.nA, s.V, s.T), pB = B ? pIdeale(s.nB, s.V, s.T) : 0, nt = s.nA + (B ? s.nB : 0);
 var o = { pA: pA, pB: pB, pTot: pA + pB, xA: s.nA / nt, xB: B ? s.nB / nt : 0, vA: vrms(s.T, A.M), vB: B ? vrms(s.T, B.M) : 0, Ec: 1.5 * RJ * s.T / 6.02214076e23 };
 if (!B) { o.pv = pVdw(s.nA, s.V, s.T, A.a, A.b); o.z = o.pv * s.V / (s.nA * R * s.T); o.diff = (o.pv - pA) / pA * 100; o.Tc = tcVdw(A.a, A.b); }
 return o;
}

/* ---------- diagrammi di fase: funzioni pure ---------- */
var ATM = 101325;
function quad3(x, y) { // parabola per tre punti: coefficienti di y = c0 + c1 x + c2 x²
 var d = (x[0] - x[1]) * (x[0] - x[2]) * (x[1] - x[2]);
 var c2 = (x[2] * (y[1] - y[0]) + x[1] * (y[0] - y[2]) + x[0] * (y[2] - y[1])) / d;
 var c1 = (x[2] * x[2] * (y[0] - y[1]) + x[1] * x[1] * (y[2] - y[0]) + x[0] * x[0] * (y[1] - y[2])) / d;
 return [y[0] - c1 * x[0] - c2 * x[0] * x[0], c1, c2];
}
function sostanza(nome) {
 var S;
 if (nome === 'H₂O') S = { nome: 'H₂O', Tt: 273.16, Pt: 611.657 / ATM, Tc: 647.096, Pc: 22.064e6 / ATM, Tmid: 373.124, Pmid: 1, dHsub: 51060, fus: -135,
  fonte: 'NIST: punto triplo 273,16 K e 611,657 Pa; punto critico 647,096 K e 22,064 MPa; ebollizione normale 373,124 K. Sublimazione: ΔH_sub ≈ 51,06 kJ/mol. Solido–liquido: retta con la pendenza di Clapeyron stimata negli appunti (−135 atm/K), schematica.' };
 else S = { nome: 'CO₂', Tt: 216.58, Pt: 0.51795e6 / ATM, Tc: 304.13, Pc: 7.3773e6 / ATM, Tmid: 298.15, Pmid: 6.4342e6 / ATM, Tsub1: 194.69,
  fonte: 'NIST: punto triplo 216,58 K e 0,518 MPa (5,11 atm); punto critico 304,13 K e 7,377 MPa (72,8 atm); tensione di vapore a 25 °C 6,434 MPa; sublimazione a 1 atm 194,69 K (−78,5 °C). Solido–liquido: formula di Span e Wagner (1996).' };
 var iv = [1 / S.Tt, 1 / S.Tmid, 1 / S.Tc], lp = [Math.log(S.Pt), Math.log(S.Pmid), Math.log(S.Pc)];
 S.cv = quad3(iv, lp);
 S.kSub = S.dHsub ? S.dHsub / RJ : Math.log(S.Pt / 1) / (1 / S.Tsub1 - 1 / S.Tt); // ΔH_sub/R
 return S;
}
function pVap(S, T) { var x = 1 / T; return Math.exp(S.cv[0] + S.cv[1] * x + S.cv[2] * x * x); }
function pSub(S, T) { return S.Pt * Math.exp(-S.kSub * (1 / T - 1 / S.Tt)); }
function tSub(S, P) { return 1 / (1 / S.Tt - Math.log(P / S.Pt) / S.kSub); }
function pFus(S, T) { // pressione di fusione alla temperatura T (sopra il punto triplo)
 if (S.fus) return S.Pt + S.fus * (T - S.Tt);
 var t = T / S.Tt - 1; return S.Pt * (1 + 1955.5390 * t + 2055.4593 * t * t);
}
function tFus(S, P) { // temperatura di fusione alla pressione P ≥ Pt
 if (S.fus) return S.Tt + (P - S.Pt) / S.fus;
 var c = 1 - P / S.Pt, b = 1955.5390, a = 2055.4593, t = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a); return S.Tt * (1 + t);
}
function fase(S, T, P) {
 if (P < S.Pt) return T < tSub(S, P) ? 'solido' : 'gas';
 if (T < tFus(S, P)) return 'solido';
 if (T < S.Tc) return P > pVap(S, T) ? 'liquido' : 'gas';
 return P > S.Pc ? 'supercritico' : 'gas';
}
/* distanza (in ln P e in K) del punto dalle curve: serve a scegliere punti non ambigui */
function margine(S, T, P) {
 var m = Infinity, lP = Math.log(P);
 if (T < S.Tt) m = Math.min(m, Math.abs(lP - Math.log(pSub(S, T))));
 if (T >= S.Tt && T <= S.Tc) m = Math.min(m, Math.abs(lP - Math.log(pVap(S, T))));
 if (P >= S.Pt) m = Math.min(m, Math.abs(T - tFus(S, P)) / 10);
 if (P < S.Pt) m = Math.min(m, Math.abs(T - tSub(S, P)) / 10);
 m = Math.min(m, Math.hypot((T - S.Tc) / 10, lP - Math.log(S.Pc)), Math.hypot((T - S.Tt) / 10, lP - Math.log(S.Pt)));
 if (T > S.Tc) m = Math.min(m, Math.abs(lP - Math.log(S.Pc)));
 if (P > S.Pc) m = Math.min(m, Math.abs(T - S.Tc) / 10);
 return m;
}
/* passaggi lungo un cammino rettilineo (in T e ln P) */
function percorso(S, T1, P1, T2, P2) {
 var out = [], prev = fase(S, T1, P1), k, N = 2000;
 for (k = 1; k <= N; k++) {
  var T = T1 + (T2 - T1) * k / N, P = Math.exp(Math.log(P1) + (Math.log(P2) - Math.log(P1)) * k / N), f = fase(S, T, P);
  if (f !== prev) { out.push([prev, f]); prev = f; }
 }
 return out;
}
var NOMI_PASSAGGI = { 'solido>liquido': 'fusione', 'liquido>solido': 'solidificazione', 'liquido>gas': 'vaporizzazione', 'gas>liquido': 'condensazione', 'solido>gas': 'sublimazione', 'gas>solido': 'brinamento' };
function nomePassaggio(a, b) { return NOMI_PASSAGGI[a + '>' + b] || (a === 'supercritico' || b === 'supercritico' ? 'passaggio continuo (nessuna linea: ' + a + ' → ' + b + ')' : a + ' → ' + b); }
function descriviPercorso(S, T1, P1, T2, P2) {
 var p = percorso(S, T1, P1, T2, P2).filter(function (x) { return !(x[0] === 'supercritico' || x[1] === 'supercritico'); });
 return p.length ? p.map(function (x) { return nomePassaggio(x[0], x[1]); }).join(', poi ') : 'nessun passaggio di stato';
}

/* ---------- generatori di domande (risposte calcolate) ---------- */
function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function fN(x, n) { return g.CompitoChimica ? g.CompitoChimica._core.fmt(x, n || 3) : String(+x.toPrecision(n || 3)); }
function opzioniNum(v, distr, u) { // opzioni distinte (entro il 3 %) attorno al valore giusto
 var vals = [v]; distr.forEach(function (d) { if (isFinite(d) && d > 0 && vals.every(function (x) { return Math.abs(x - d) / x > 0.03; })) vals.push(d); });
 [2, 0.5, 1.5, 0.75].forEach(function (k) { if (vals.length < 4 && vals.every(function (x) { return Math.abs(x - v * k) / x > 0.03; })) vals.push(v * k); });
 vals = shuffle(vals.slice(0, 4)); var lab = vals.map(function (x) { return fN(x) + ' ' + u; });
 return { opz: lab, ok: lab[vals.indexOf(v)] };
}
var QTYPES = [
 { id: 'gasleggi', title: 'Leggi semplici dei gas', units: ['d11-2'] },
 { id: 'gaspv', title: 'PV = nRT con le unità', units: ['d11-1'] },
 { id: 'gasdalton', title: 'Pressioni parziali', units: ['d11-4'] },
 { id: 'gasreale', title: 'Gas reale e gas ideale', units: ['d13-2'] },
 { id: 'mxvel', title: 'Velocità molecolari', units: ['d12-3'] },
 { id: 'mxforma', title: 'Forma della distribuzione', units: ['d12-4'] },
 { id: 'fstato', title: 'Stato sul diagramma P–T', units: ['d10-3'] },
 { id: 'fpercorso', title: 'Passaggi lungo un cammino', units: ['d10-3'] },
 { id: 'fclap', title: 'Segno di dP/dT (Clapeyron)', units: ['d10-4'] },
 { id: 'gasmol', title: 'Massa molare, densità e volume molare', units: ['d11-3'] },
 { id: 'gasurti', title: 'La pressione come urti', units: ['d12-1'] },
 { id: 'gasacqua', title: 'Gas raccolto sull\'acqua', units: ['d11-4'] },
 { id: 'gasvol', title: 'Reazioni tra gas: contare i volumi', units: ['d11-3'] },
 { id: 'gasz', title: 'Fattore z', units: ['d13-1'] },
 { id: 'gascrit', title: 'Temperatura critica e liquefazione', units: ['d13-3'] },
 { id: 'mxec', title: 'Temperatura ed energia cinetica', units: ['d12-2'] },
 { id: 'fcalore', title: 'Passaggi di stato e calore', units: ['d10-2'] },
 { id: 'fener', title: 'Energia cinetica e attrazioni', units: ['d10-1'] },
 { id: 'vappress', title: 'Tensione di vapore ed ebollizione', units: ['d13-4'] },
 { id: 'vapcc', title: 'Clausius–Clapeyron per il vapore', units: ['d13-4'] }
];
function domandaGas(tipo) {
 var d = { tipo: tipo }, s, o, gname;
 if (tipo === 'gasleggi') {
  var modo = rnd(['T', 'P', 'V']), t1 = rnd([0, 15, 20, 25, 27, 50]), t2 = rnd([100, 127, 150, 200, 227, 327]), n = rnd([0.5, 1, 2]);
  if (modo === 'T') { // isoterma: cambio V
   var V1 = rnd([2, 4, 5, 10]), f = rnd([2, 4, 0.5]), V2 = V1 * f, T = t1 + K0, P1 = pIdeale(n, V1, T), P2 = P1 * V1 / V2;
   d.testo = 'Isoterma (T = ' + t1 + ' °C, n = ' + fN(n, 2) + ' mol): il volume passa da ' + V1 + ' L a ' + V2 + ' L. Quanto vale la nuova pressione?';
   o = opzioniNum(P2, [P1 * V2 / V1, P1], 'atm'); d.stato = { gA: 'N₂', nA: n, gB: 'He', nB: 0, T: T, V: V2, cost: 'T' };
   d.spieg = 'Boyle: P₁V₁ = P₂V₂ → P₂ = ' + fN(P1) + '·' + V1 + '/' + V2 + ' = ' + fN(P2) + ' atm.';
  } else if (modo === 'V') { // isocora: cambio T
   var Vv = rnd([2, 5, 10]), Ta = t1 + K0, Tb = t2 + K0, Pa = pIdeale(n, Vv, Ta), Pb = Pa * Tb / Ta;
   d.testo = 'Recipiente rigido (V = ' + Vv + ' L, n = ' + fN(n, 2) + ' mol) a ' + t1 + ' °C e ' + fN(Pa) + ' atm, scaldato a ' + t2 + ' °C. Nuova pressione?';
   o = opzioniNum(Pb, [t1 ? Pa * t2 / t1 : NaN, Pa], 'atm'); d.stato = { gA: 'N₂', nA: n, gB: 'He', nB: 0, T: Tb, V: Vv, cost: 'V' };
   d.spieg = 'Isocora: P/T costante con T in kelvin → P₂ = ' + fN(Pa) + '·' + fN(Tb, 5) + '/' + fN(Ta, 5) + ' = ' + fN(Pb) + ' atm. Con i °C (errore) verrebbe ' + (t1 ? fN(Pa * t2 / t1) : 'una divisione per zero') + '.';
  } else { // isobara: cambio T
   var Pp = rnd([2, 4]), Tc1 = t1 + K0, Tc2 = t2 + K0, Va = n * R * Tc1 / Pp, Vb = Va * Tc2 / Tc1;
   d.testo = 'Pistone libero a P = ' + Pp + ' atm (n = ' + fN(n, 2) + ' mol): a ' + t1 + ' °C il volume è ' + fN(Va) + ' L. Scaldando a ' + t2 + ' °C il volume diventa?';
   o = opzioniNum(Vb, [t1 ? Va * t2 / t1 : NaN, Va], 'L'); d.stato = { gA: 'N₂', nA: n, gB: 'He', nB: 0, T: Tc2, V: Vb, cost: 'P' };
   d.spieg = 'Charles: V/T costante (in K) → V₂ = ' + fN(Va) + '·' + fN(Tc2, 5) + '/' + fN(Tc1, 5) + ' = ' + fN(Vb) + ' L.';
  }
 } else if (tipo === 'gaspv') {
  var mL = rnd([250, 500, 750, 1000, 2000]), tc = rnd([0, 20, 25, 27, 37, 100]), nn = rnd([0.010, 0.020, 0.050, 0.10]), Tk = tc + K0, P = pIdeale(nn, mL / 1000, Tk);
  d.testo = fN(nn, 2) + ' mol di gas ideale in ' + mL + ' mL a ' + tc + ' °C: pressione in mmHg?';
  o = opzioniNum(P * 760, [P, tc ? pIdeale(nn, mL / 1000, tc) * 760 : NaN, pIdeale(nn, mL, Tk) * 760], 'mmHg');
  d.stato = { gA: 'N₂', nA: nn, gB: 'He', nB: 0, T: Tk, V: mL / 1000, cost: 'n' };
  d.spieg = 'V = ' + mL / 1000 + ' L, T = ' + fN(Tk, 5) + ' K; P = nRT/V = ' + fN(P) + ' atm = ' + fN(P * 760) + ' mmHg (×760).';
 } else if (tipo === 'gasdalton') {
  var nA = rnd([0.2, 0.4, 0.6, 0.8, 1]), nB = rnd([0.1, 0.2, 0.3, 0.5]), Pt = rnd([1, 2, 2.5, 3, 5]), pB = nB / (nA + nB) * Pt;
  d.testo = 'Miscela di ' + fN(nA, 2) + ' mol di N₂ e ' + fN(nB, 2) + ' mol di O₂, pressione totale ' + fN(Pt, 2) + ' atm. Pressione parziale di O₂?';
  o = opzioniNum(pB, [nB / nA * Pt, nB * Pt, Pt - pB], 'atm');
  var V0 = (nA + nB) * R * 298.15 / Pt; d.stato = { gA: 'N₂', nA: nA, gB: 'O₂', nB: nB, T: 298.15, V: V0, cost: 'n' };
  d.spieg = 'x(O₂) = ' + fN(nB, 2) + '/' + fN(nA + nB) + ' = ' + fN(nB / (nA + nB)) + '; P(O₂) = x·P_tot = ' + fN(pB) + ' atm (non dipende dalla massa molare).';
 } else { // gasreale
  gname = rnd(['CO₂', 'NH₃', 'Cl₂', 'H₂', 'He', 'CH₄', 'N₂', 'H₂O']); var G = gasBy(gname), nr = rnd([1, 2]), Vr = rnd([0.5, 1, 2, 5]), Tr = rnd([200, 300, 500, 800, 1000]);
  var pi = pIdeale(nr, Vr, Tr), pv = pVdw(nr, Vr, Tr, G.a, G.b);
  if (Math.abs(pv - pi) / pi < 0.002) return domandaGas(tipo);
  d.testo = nr + ' mol di ' + gname + ' in ' + fN(Vr, 2) + ' L a ' + Tr + ' K: la pressione di van der Waals è maggiore o minore di quella ideale?';
  d.opz = ['maggiore', 'minore']; d.ok = pv > pi ? 'maggiore' : 'minore';
  d.stato = { gA: gname, nA: nr, gB: 'He', nB: 0, T: Tr, V: Vr, cost: 'n' };
  d.spieg = 'P_id = ' + fN(pi) + ' atm, P_vdW = ' + fN(pv) + ' atm (' + fN((pv - pi) / pi * 100, 2) + ' %): ' + (pv > pi ? 'prevale il volume proprio (b), tipico di alte T o gas poco attrattivi.' : 'prevalgono le attrazioni (a), tipico di basse T e gas con a grande.');
  return d;
 }
 d.opz = o.opz; d.ok = o.ok; return d;
}
function domandaMx(tipo) {
 var d = { tipo: tipo };
 if (tipo === 'mxvel') {
  var gs = shuffle(['H₂', 'He', 'N₂', 'O₂', 'CO₂', 'Cl₂', 'Xe', 'CH₄']).slice(0, 3), T = rnd([200, 300, 500]);
  var v = gs.map(function (n) { return vrms(T, gasBy(n).M); }), best = gs[v.indexOf(Math.max.apply(null, v))];
  d.testo = 'A ' + T + ' K, quale gas ha la velocità quadratica media maggiore: ' + gs.join(', ') + '?';
  d.opz = gs; d.ok = best; d.stato = { gA: best, gB: gs[gs[0] === best ? 1 : 0], T: T };
  d.spieg = 'v = √(3RT/M): a pari T vince la massa molare più piccola. ' + gs.map(function (n, i) { return n + ' ' + fN(v[i]) + ' m/s'; }).join(' · ') + '. Ec media uguale per tutti.';
 } else {
  var k = rnd(['T', 'M']), G = rnd(['N₂', 'O₂', 'He', 'CO₂']);
  if (k === 'T') {
   d.testo = 'Per ' + G + ' la temperatura passa da 300 K a 900 K. Che cosa succede al picco della distribuzione di Maxwell?';
   d.opz = ['si sposta a destra e si abbassa', 'si sposta a destra e si alza', 'si sposta a sinistra e si abbassa', 'resta fermo, cambia solo l\'area'];
   var p1 = maxwell(vprob(300, gasBy(G).M), 300, gasBy(G).M), p2 = maxwell(vprob(900, gasBy(G).M), 900, gasBy(G).M);
   d.ok = d.opz[p2 < p1 ? 0 : 1]; d.stato = { gA: G, gB: G, T: 900, T2: 300 };
   d.spieg = 'v più probabile = √(2RT/M): da ' + fN(vprob(300, gasBy(G).M)) + ' a ' + fN(vprob(900, gasBy(G).M)) + ' m/s; altezza del picco da ' + fN(p1 * 1000) + ' a ' + fN(p2 * 1000) + ' (×10⁻³ s/m). L\'area resta 1.';
  } else {
   d.testo = 'Alla stessa T, quale ordine vale sempre per le tre velocità tipiche?';
   d.opz = ['v più probabile < v media < v quadratica media', 'v media < v più probabile < v quadratica media', 'v quadratica media < v media < v più probabile', 'sono tutte uguali'];
   var T2 = 300, M = gasBy(G).M; d.ok = (vprob(T2, M) < vmedia(T2, M) && vmedia(T2, M) < vrms(T2, M)) ? d.opz[0] : d.opz[3];
   d.stato = { gA: G, gB: G, T: T2 };
   d.spieg = 'Per ' + G + ' a 300 K: ' + fN(vprob(T2, M)) + ' < ' + fN(vmedia(T2, M)) + ' < ' + fN(vrms(T2, M)) + ' m/s (√2 < √(8/π) < √3).';
  }
 }
 return d;
}
function domandaFasi(tipo) {
 var d = { tipo: tipo }, S = sostanza(rnd(['H₂O', 'CO₂'])), T, P, tries = 0;
 function puntoCasuale() { do { T = 150 + Math.random() * 600; P = Math.exp(Math.log(1e-4) + Math.random() * Math.log(1e7)); tries++; } while ((margine(S, T, P) < 0.5 || P > 3000) && tries < 5000); }
 if (tipo === 'fstato') {
  puntoCasuale();
  d.testo = S.nome + ' a ' + fN(T - K0, 3) + ' °C e ' + fN(P, 2) + ' atm: in che stato si trova?';
  d.opz = ['solido', 'liquido', 'gas', 'supercritico']; d.ok = fase(S, T, P); d.stato = { sost: S.nome, T: T, P: P };
  d.spieg = 'Il punto cade nella regione "' + d.ok + '" del diagramma. Punto triplo ' + fN(S.Tt - K0, 3) + ' °C e ' + fN(S.Pt, 3) + ' atm; punto critico ' + fN(S.Tc - K0, 3) + ' °C e ' + fN(S.Pc, 3) + ' atm.';
 } else if (tipo === 'fpercorso') {
  var casi = S.nome === 'H₂O' ? [[253.15, 1, 393.15, 1], [253.15, 0.002, 293.15, 0.002], [293.15, 0.001, 293.15, 10], [673.15, 1, 673.15, 1000]] : [[173.15, 1, 298.15, 1], [233.15, 1, 233.15, 50], [298.15, 1, 298.15, 100], [313.15, 1, 313.15, 200]];
  var c = rnd(casi), giusta = descriviPercorso(S, c[0], c[1], c[2], c[3]);
  var tutte = ['nessun passaggio di stato', 'fusione, poi vaporizzazione', 'sublimazione', 'condensazione', 'brinamento', 'condensazione, poi solidificazione'];
  d.testo = S.nome + ': da ' + fN(c[0] - K0, 3) + ' °C e ' + fN(c[1], 2) + ' atm a ' + fN(c[2] - K0, 3) + ' °C e ' + fN(c[3], 3) + ' atm (' + (c[1] === c[3] ? 'isobara' : 'isoterma') + '). Quali passaggi incontri?';
  d.opz = shuffle([giusta].concat(shuffle(tutte.filter(function (x) { return x !== giusta; })).slice(0, 3))); d.ok = giusta;
  d.stato = { sost: S.nome, T: c[2], P: c[3], path: c };
  d.spieg = 'Segui il cammino sul diagramma e conta le linee attraversate: ' + giusta + '.' + (c[0] > S.Tc ? ' Sopra Tc non c\'è condensazione: si passa al supercritico con continuità.' : '');
 } else {
  var sgn = rnd([[1, 1], [1, -1]]), lin = rnd(['solido–liquido']);
  d.testo = 'Una sostanza ha ΔH_fus > 0 e ΔV_fus ' + (sgn[1] > 0 ? '> 0 (solido più denso del liquido)' : '< 0 (solido meno denso, come il ghiaccio)') + '. Come si comporta la T di fusione se aumenti P?';
  d.opz = ['sale', 'scende', 'non cambia']; d.ok = sgn[0] * sgn[1] > 0 ? 'sale' : 'scende';
  d.stato = { sost: sgn[1] > 0 ? 'CO₂' : 'H₂O', T: null, P: null };
  d.spieg = 'dP/dT = ΔH/(TΔV): segno ' + (sgn[1] > 0 ? '+/+ = +' : '+/− = −') + '. Pendenza ' + (sgn[1] > 0 ? 'positiva (come CO₂)' : 'negativa (come H₂O)') + ' della linea ' + lin + '.';
 }
 return d;
}

/* ---------- strumenti ----------
 * I laboratori stanno in lab_*.js (B4LAB); qui restano i dati, le funzioni pure e la mappa strumento → unità.
 * "sotto" = id dello strumento nascosto a cui va l'esito di una domanda: così torna "da rivedere" proprio l'argomento sbagliato. */
function lab(nome) { return function (el, rep, dati) { g.B4LAB[nome].mount(el, rep, dati); }; }
var TOOLS = [
 { id: 'gas', title: 'Il gas nel pistone: P, V, T, n', desc: 'Boyle, Charles e Gay-Lussac con un pistone da trascinare, la pressione misurata contando gli urti, un gas sconosciuto da pesare e le conversioni di unità.', units: ['d11-2', 'd11-1', 'd11-3', 'd12-1'], largo: true, m: lab('gas') },
 { id: 'miscela', title: 'Miscele: pressioni parziali e reazioni', desc: 'Ogni gas spinge per conto suo: manometri separati, il gas raccolto sull’acqua e le reazioni in cui si contano i litri invece delle moli.', units: ['d11-4', 'd11-3', 'd11-1'], largo: true, m: lab('miscela') },
 { id: 'maxwell', title: 'Quanto corrono le molecole', desc: 'Molecole che si urtano e si scambiano velocità fino alla curva di Maxwell, la gara di ammoniaca e acido cloridrico nel tubo, la fuga dal forellino.', units: ['d12-4', 'd12-2', 'd12-3'], largo: true, m: lab('maxwell') },
 { id: 'reale', title: 'Gas veri: van der Waals e liquefazione', desc: 'Il volume delle molecole e le loro attrazioni, il fattore z, e la CO₂ compressa fino a diventare liquida, sopra e sotto la temperatura critica.', units: ['d13-2', 'd13-1', 'd13-3'], largo: true, m: lab('reale') },
 { id: 'fasi', title: 'Solido, liquido, gas: il diagramma P–T', desc: 'Trascina il punto sul diagramma e guarda le molecole fondere, bollire, sublimare. Poi la curva di riscaldamento e la pendenza di Clapeyron.', units: ['d10-3', 'd10-4', 'd10-2', 'd10-1'], largo: true, m: lab('fasi') },
 { id: 'vapore', title: 'Tensione di vapore ed ebollizione', desc: 'Un liquido chiuso con il suo vapore, l’acqua che bolle in montagna e in pentola a pressione, la retta ln P contro 1/T.', units: ['d13-4', 'd10-2'], largo: true, m: lab('vapore') },
 { id: 'compito', title: 'Compito con correzione (problemi P4.x)', desc: 'I problemi del Blocco 4: scrivi i risultati e il sito li confronta con quelli calcolati.', units: ['d11-1', 'd11-3', 'd11-4', 'd12-2', 'd12-3', 'd13-2', 'd13-4', 'd10-3', 'd10-4'] }
];
var MAPPA = { gasleggi: 'gas', gaspv: 'gas', gasmol: 'gas', gasurti: 'gas', gasdalton: 'miscela', gasacqua: 'miscela', gasvol: 'miscela', gasreale: 'reale', gasz: 'reale', gascrit: 'reale', mxvel: 'maxwell', mxforma: 'maxwell', mxec: 'maxwell', fstato: 'fasi', fpercorso: 'fasi', fclap: 'fasi', fcalore: 'fasi', fener: 'fasi', vappress: 'vapore', vapcc: 'vapore' };
var CSS = '.b4t{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}';
/* Con opts.tool si apre solo quello strumento (una pagina per laboratorio); senza, c'è un menu. */
function mount(el, opts) {
 opts = opts || {}; el.innerHTML = '';
 var n = 0, P = g.ProblemiB4 || [], prob = P.filter(function (p) { return p.tool === opts.tool; })[0], D = g.document, id = prob ? 'compito' : MAPPA[opts.tool] || opts.tool;
 var uno = TOOLS.filter(function (t) { return t.id === id; })[0], nav = D.createElement('div'), area = D.createElement('div'), css = D.createElement('style'); css.textContent = CSS; nav.className = 'b4t'; el.appendChild(css); if (!uno) el.appendChild(nav); el.appendChild(area);
 function rep(t) { return function (ok, sotto) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b4-' + (sotto || t.id) + '-' + (++n), ok); }; }
 function apri(t) {
  if (!uno) { nav.innerHTML = ''; TOOLS.forEach(function (x) { var b = D.createElement('button'); b.type = 'button'; b.className = 'pill' + (x === t ? ' on' : ''); b.textContent = x.title; b.onclick = function () { apri(x); }; nav.appendChild(b); }); }
  area.innerHTML = ''; if (t.m) t.m(area, rep(t), t === uno ? opts.dati : undefined); else g.CompitoChimica.mount(area, P, { onResult: opts.onResult, problema: prob ? prob.tool : opts.dati }, 'atlas-b4', 'b4');
 }
 apri(uno || TOOLS[0]);
}

g.AtlasB4 = {
 version: '2.0',
 tools: TOOLS.map(function (t) { return { id: t.id, title: t.title, units: t.units, desc: t.desc, largo: t.largo }; }).concat(QTYPES.map(function (q) { return { id: q.id, title: q.title, units: q.units, nascosto: true }; }))
  .concat((g.ProblemiB4 || []).map(function (p) { return { id: p.tool, title: 'Problema ' + p.id, units: [p.u], nascosto: true }; })),
 mount: mount,
 _core: { GAS: GAS, gasBy: gasBy, pIdeale: pIdeale, pVdw: pVdw, vrms: vrms, vmedia: vmedia, vprob: vprob, maxwell: maxwell, tcVdw: tcVdw, statoGas: statoGas,
  sostanza: sostanza, pVap: pVap, pSub: pSub, tSub: tSub, pFus: pFus, tFus: tFus, fase: fase, margine: margine, percorso: percorso, descriviPercorso: descriviPercorso,
  domandaGas: domandaGas, domandaMx: domandaMx, domandaFasi: domandaFasi, QTYPES: QTYPES }
};
})(typeof window !== 'undefined' ? window : globalThis);
