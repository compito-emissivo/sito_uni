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
 { id: 'fclap', title: 'Segno di dP/dT (Clapeyron)', units: ['d10-4'] }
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

/* ---------- interfaccia ---------- */
function h(tag, a, kids) {
 var e = document.createElement(tag); a = a || {};
 Object.keys(a).forEach(function (k) { if (k === 'text') e.textContent = a[k]; else if (k === 'html') e.innerHTML = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); });
 (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e;
}
/* canvas nitido: risoluzione doppia, coordinate logiche w × h */
function tela(w, hh) { var e = h('canvas', { width: w * 2, height: hh * 2 }); e._w = w; e._h = hh; return e; }
function ctx(cv) { var c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); return c; }
var CSS = '.b4{color:var(--tx)}.b4 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:14px}' +
 '.b4 .pan{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px;margin-bottom:12px}.b4 h3{color:var(--hd);margin:0 0 8px;font-size:15px}' +
 '.b4 .nt{color:var(--mu);font-size:13px}.b4 .eb{border:1px solid var(--bd);background:#222b4d;color:var(--tx);border-radius:8px;padding:6px 10px;cursor:pointer;margin:3px 4px 3px 0;font:inherit;font-size:14px}' +
 '.b4 .eb.on{background:var(--ac);border-color:var(--ac);color:#fff}.b4 .eb.pr{border-color:var(--hd)}.b4 canvas{width:100%;height:auto;background:#0b1020;border:1px solid var(--bd);display:block;max-width:760px}' +
 '.b4 .kv{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;font-size:14px;margin:8px 0}.b4 .kv b{color:var(--tx)}.b4 .kv span{color:var(--mu)}' +
 '.b4 .ctl{display:grid;grid-template-columns:110px 1fr 90px;gap:4px 8px;align-items:center;font-size:14px}.b4 input[type=range]{width:100%}' +
 '.b4 .veil{filter:blur(6px);pointer-events:none;user-select:none}.b4 .tabs{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px}' +
 '.b4 .qok{color:var(--ok);font-weight:600}.b4 .qno{color:var(--rv);font-weight:600}';

/* pannello "prevedi e verifica" riusato dai tre strumenti */
function pannelloDomande(cfg) {
 var st = { d: null, risp: null, punti: { ok: 0, tot: 0 } }, box = h('div'), pan = h('div', { class: 'pan' }, [h('h3', { text: '★ Prevedi e verifica' }),
  h('div', { class: 'nt', text: 'Rispondi prima di guardare: i valori del modello restano coperti finché non scegli. Se sbagli, l\'argomento torna "da rivedere".' }), box]);
 function nuova() { st.d = cfg.genera(); st.risp = null; cfg.applica(st.d); disegna(); cfg.vela(true); }
 function disegna() {
  var d = st.d; box.innerHTML = '';
  box.appendChild(h('div', { style: 'font-size:16px;margin:8px 0', text: d.testo }));
  d.opz.forEach(function (o) {
   var b = h('button', { class: 'eb', text: o, onclick: function () {
    if (st.risp !== null) return; st.risp = o; var ok = o === d.ok; st.punti.tot++; if (ok) st.punti.ok++;
    cfg.risultato(d.tipo, ok); cfg.vela(false); disegna();
   } });
   if (st.risp !== null) { if (o === d.ok) b.style.cssText = 'background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (o === st.risp) b.style.cssText = 'background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
   box.appendChild(b);
  });
  if (st.risp !== null) box.appendChild(h('div', { class: st.risp === d.ok ? 'qok' : 'qno', style: 'margin-top:6px', text: (st.risp === d.ok ? '✓ Giusto. ' : '✗ No. ') + d.spieg }));
  box.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb pr', text: 'Altra domanda', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
 }
 return { el: pan, nuova: nuova };
}
function slider(lab, min, max, step, val, fmt, on) {
 var out = h('b'), r = h('input', { type: 'range', min: min, max: max, step: step, value: val });
 r.addEventListener('input', function () { on(+r.value); });
 return { row: [h('span', { text: lab }), r, out], set: function (v) { r.value = v; out.textContent = fmt(v); }, el: r };
}

function toolGas(el, opts, risultato) {
 var st = { gA: 'N₂', nA: 1, gB: 'He', nB: 0, T: 300, V: 10, cost: 'n', vel: false }, raf;
 var root = h('div', { class: 'b4' }); root.appendChild(h('style', { text: CSS }));
 var cv = tela(560, 300), gr = tela(560, 260);
 var kv = h('div', { class: 'kv' }), selA = h('select'), selB = h('select');
 GAS.forEach(function (x) { selA.appendChild(h('option', { value: x.nome, text: x.nome })); selB.appendChild(h('option', { value: x.nome, text: x.nome })); });
 selA.value = st.gA; selB.value = st.gB;
 var cost = h('div');
 var sN = slider('n gas A (mol)', 0.01, 5, 0.01, 1, function (v) { return fN(v, 3); }, function (v) { cambia('nA', v); });
 var sNB = slider('n gas B (mol)', 0, 5, 0.01, 0, function (v) { return v ? fN(v, 3) : '0'; }, function (v) { cambia('nB', v); });
 var sT = slider('T (K)', 100, 1000, 5, 300, function (v) { return v.toFixed(0) + ' K = ' + (v - K0).toFixed(0).replace('-', '−') + ' °C'; }, function (v) { cambia('T', v); });
 var sV = slider('V (L)', 0.5, 50, 0.5, 10, function (v) { return fN(v, 3) + ' L'; }, function (v) { cambia('V', v); });
 var ctl = h('div', { class: 'ctl' }, [].concat(sN.row, sNB.row, sT.row, sV.row));
 var left = h('div', { class: 'pan' }, [h('h3', { text: '1 · Laboratorio dei gas' }), cv,
  h('div', { class: 'nt', text: 'Molecole in moto (illustrative: velocità ∝ √(T/M), urti elastici con le pareti). Il pistone a destra segna il volume. I numeri vengono dalle formule, non dall\'animazione.' }),
  h('div', { style: 'margin:8px 0' }, [h('span', { text: 'Gas A ' }), selA, h('span', { text: '  Gas B ' }), selB]), ctl,
  h('div', { style: 'margin-top:8px' }, [h('span', { class: 'nt', text: 'Tieni costante: ' }), cost])]);
 var right = h('div', { class: 'pan' }, [h('h3', { text: '2 · Misure' }), kv, gr, h('div', { class: 'nt', html: 'Grafico P–V a T costante: <span style="color:#4ad2ff">isoterma ideale</span>, <span style="color:#ffd24a">van der Waals (solo con un gas)</span>; il punto è lo stato attuale. Sotto Tc la curva di van der Waals ha un\'oscillazione non fisica: lì il gas reale condensa.' })]);
 var domande = pannelloDomande({ genera: function () { return domandaGas(rnd(['gasleggi', 'gasleggi', 'gaspv', 'gasdalton', 'gasreale'])); }, applica: function (d) { imposta(d.stato); }, vela: function (v) { st.vel = v; upd(); }, risultato: risultato });
 root.appendChild(domande.el); root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 [['n', 'nessuna (muovi tutto)'], ['T', 'T (isoterma)'], ['P', 'P (isobara)'], ['V', 'V (isocora)']].forEach(function (c) {
  cost.appendChild(h('button', { class: 'eb', 'data-c': c[0], text: c[1], onclick: function () { st.cost = c[0]; upd(); } }));
 });
 selA.addEventListener('change', function () { st.gA = selA.value; parts = null; upd(); });
 selB.addEventListener('change', function () { st.gB = selB.value; parts = null; upd(); });
 function cambia(k, v) {
  var o = statoGas(st);
  if (st.cost === 'P' && (k === 'T' || k === 'nA' || k === 'nB')) { st[k] = v; st.V = Math.min(50, Math.max(0.5, (st.nA + st.nB) * R * st.T / o.pTot)); }
  else if (st.cost === 'T' && k === 'T') { /* isoterma: T bloccata */ }
  else if (st.cost === 'V' && k === 'V') { /* isocora: V bloccato */ }
  else if (st.cost === 'P' && k === 'V') { st.V = v; st.T = Math.min(1000, Math.max(100, o.pTot * v / ((st.nA + st.nB) * R))); }
  else st[k] = v;
  if (k === 'nA' || k === 'nB') parts = null;
  upd();
 }
 function imposta(s) { for (var k in s) st[k] = s[k]; selA.value = st.gA; selB.value = st.gB; parts = null; upd(); }
 function upd() {
  sN.set(st.nA); sNB.set(st.nB); sT.set(st.T); sV.set(st.V);
  Array.prototype.forEach.call(cost.children, function (b) { b.classList.toggle('on', b.getAttribute('data-c') === st.cost); });
  var o = statoGas(st), A = gasBy(st.gA), r = [];
  r.push(['P ideale (totale)', fN(o.pTot, 4) + ' atm = ' + fN(o.pTot * 760, 4) + ' mmHg']);
  if (st.nB > 0) r.push(['Pressioni parziali', st.gA + ' ' + fN(o.pA) + ' atm (x = ' + fN(o.xA) + ') · ' + st.gB + ' ' + fN(o.pB) + ' atm (x = ' + fN(o.xB) + ')']);
  else r.push(['P van der Waals', fN(o.pv, 4) + ' atm (' + (o.diff >= 0 ? '+' : '') + fN(o.diff, 2) + ' %) · z = ' + fN(o.z, 4)]);
  r.push(['a, b (' + st.gA + ')', A.a + ' L²·atm/mol², ' + A.b + ' L/mol' + (st.nB > 0 ? '' : ' · Tc (vdW) ≈ ' + fN(o.Tc, 3) + ' K')]);
  r.push(['v quadratica media', st.gA + ' ' + fN(o.vA) + ' m/s' + (st.nB > 0 ? ' · ' + st.gB + ' ' + fN(o.vB) + ' m/s' : '')]);
  r.push(['Ec media per molecola', fN(o.Ec) + ' J (= 3/2 kT, uguale per ogni gas)']);
  r.push(['Volume molare', fN(st.V / (st.nA + st.nB)) + ' L/mol']);
  kv.innerHTML = r.map(function (x) { return '<span>' + x[0] + '</span><b>' + x[1] + '</b>'; }).join('');
  kv.classList.toggle('veil', st.vel); gr.classList.toggle('veil', st.vel);
  grafico(o);
 }
 function grafico(o) {
  var c = ctx(gr), W = gr._w, H = gr._h, x0 = 50, y0 = H - 30, nt = st.nA + st.nB, Vmax = 50, Pmax = Math.max(2, o.pTot * 2.2);
  c.clearRect(0, 0, W, H); c.strokeStyle = '#2a3358'; c.beginPath(); c.moveTo(x0, 10); c.lineTo(x0, y0); c.lineTo(W - 10, y0); c.stroke();
  c.fillStyle = '#aab4d8'; c.font = '12px sans-serif'; c.fillText('P (atm)', 4, 14); c.fillText('V (L)', W - 40, H - 8); c.fillText(fN(Pmax, 2), 6, 24); c.fillText('50', W - 24, y0 + 14);
  function X(v) { return x0 + v / Vmax * (W - x0 - 10); } function Y(p) { return y0 - p / Pmax * (y0 - 10); }
  function curva(f, col, dash) { c.strokeStyle = col; c.setLineDash(dash || []); c.beginPath(); var first = true; for (var v = 0.3; v <= Vmax; v += 0.1) { var p = f(v); if (!isFinite(p) || p < 0 || p > Pmax) { first = true; continue; } if (first) c.moveTo(X(v), Y(p)); else c.lineTo(X(v), Y(p)); first = false; } c.stroke(); c.setLineDash([]); }
  curva(function (v) { return nt * R * st.T / v; }, '#4ad2ff');
  if (st.nB === 0) { var A = gasBy(st.gA); curva(function (v) { return v > st.nA * A.b ? pVdw(st.nA, v, st.T, A.a, A.b) : NaN; }, '#ffd24a', [5, 4]); }
  c.fillStyle = '#ff8fa8'; c.beginPath(); c.arc(X(st.V), Y(o.pTot), 5, 0, 7); c.fill();
 }
 /* animazione */
 var parts = null;
 function crea() {
  parts = []; var spec = [[st.gA, st.nA, '#4ad2ff'], [st.gB, st.nB, '#ff8fa8']];
  spec.forEach(function (s) { var N = s[1] > 0 ? Math.round(Math.max(10, Math.min(120, s[1] * 30))) : 0; for (var i = 0; i < N; i++) parts.push({ g: s[0], c: s[2], x: Math.random(), y: Math.random(), a: Math.random() * 6.283, z: 0.6 + Math.random() * 0.8 }); });
 }
 function frame() {
  if (!document.body.contains(root)) return;
  if (!parts) crea();
  var c = ctx(cv), W = cv._w, H = cv._h, bx = 20, by = 20, bh = H - 40, bw = 40 + (W - 80) * st.V / 50;
  c.clearRect(0, 0, W, H); c.strokeStyle = '#9fb4ff'; c.lineWidth = 2; c.strokeRect(bx, by, bw, bh);
  c.fillStyle = '#3a5cff'; c.fillRect(bx + bw, by - 6, 10, bh + 12); c.fillRect(bx + bw + 10, by + bh / 2 - 4, W - bx - bw - 20, 8);
  parts.forEach(function (p) {
   var sp = 0.35 * Math.sqrt(st.T / gasBy(p.g).M) * p.z; // pixel per fotogramma: più urti sulle pareti se la scatola è piccola
   p.x += Math.cos(p.a) * sp / (bw - 8); p.y += Math.sin(p.a) * sp / (bh - 8);
   if (p.x < 0) { p.x = -p.x; p.a = Math.PI - p.a; } if (p.x > 1) { p.x = 2 - p.x; p.a = Math.PI - p.a; }
   if (p.y < 0) { p.y = -p.y; p.a = -p.a; } if (p.y > 1) { p.y = 2 - p.y; p.a = -p.a; }
   c.fillStyle = p.c; c.beginPath(); c.arc(bx + 4 + p.x * (bw - 8), by + 4 + p.y * (bh - 8), 3, 0, 7); c.fill();
  });
  var o = statoGas(st); c.fillStyle = '#e8ecf8'; c.font = '13px sans-serif';
  c.fillText(st.vel ? 'P = ?' : 'P = ' + fN(o.pTot, 3) + ' atm', bx + 8, by + 16);
  raf = requestAnimationFrame(frame);
 }
 upd(); frame(); domande.nuova();
}

function toolMaxwell(el, opts, risultato) {
 var st = { gA: 'N₂', gB: 'He', T: 300, T2: null, vel: false };
 var root = h('div', { class: 'b4' }); root.appendChild(h('style', { text: CSS }));
 var cv = tela(620, 320), kv = h('div', { class: 'kv' }), selA = h('select'), selB = h('select');
 GAS.forEach(function (x) { selA.appendChild(h('option', { value: x.nome, text: x.nome })); selB.appendChild(h('option', { value: x.nome, text: x.nome })); });
 var sT = slider('T (K)', 50, 2000, 10, 300, function (v) { return v + ' K'; }, function (v) { st.T = v; st.T2 = null; upd(); });
 var pan = h('div', { class: 'pan' }, [h('h3', { text: '3 · Distribuzione delle velocità di Maxwell' }), h('div', {}, [h('span', { text: 'Gas 1 ' }), selA, h('span', { text: '  Gas 2 ' }), selB]),
  h('div', { class: 'ctl', style: 'margin-top:6px' }, sT.row), cv, kv,
  h('div', { class: 'nt', text: 'f(v) = 4π·(M/2πRT)^(3/2)·v²·exp(−Mv²/2RT): frazione di molecole per intervallo di velocità; l\'area sotto ogni curva vale 1. Tratteggi: v più probabile, v media, v quadratica media.' })]);
 var domande = pannelloDomande({ genera: function () { return domandaMx(rnd(['mxvel', 'mxforma'])); }, applica: function (d) { st.gA = d.stato.gA; st.gB = d.stato.gB; st.T = d.stato.T; st.T2 = d.stato.T2 || null; selA.value = st.gA; selB.value = st.gB; upd(); }, vela: function (v) { st.vel = v; upd(); }, risultato: risultato });
 root.appendChild(domande.el); root.appendChild(pan); el.appendChild(root);
 selA.value = st.gA; selB.value = st.gB;
 selA.addEventListener('change', function () { st.gA = selA.value; upd(); }); selB.addEventListener('change', function () { st.gB = selB.value; upd(); });
 function upd() {
  sT.set(st.T); var c = ctx(cv), W = cv._w, H = cv._h, x0 = 40, y0 = H - 30;
  var cur = [[st.gA, st.T, '#4ad2ff'], [st.gB, st.T2 || st.T, '#ff8fa8']], vmax = 0, fmax = 0;
  if (st.T2) cur[1] = [st.gA, st.T2, '#ff8fa8'];
  cur.forEach(function (q) { var M = gasBy(q[0]).M; vmax = Math.max(vmax, 3.2 * vprob(q[1], M)); fmax = Math.max(fmax, maxwell(vprob(q[1], M), q[1], M)); });
  c.clearRect(0, 0, W, H); c.strokeStyle = '#2a3358'; c.beginPath(); c.moveTo(x0, 10); c.lineTo(x0, y0); c.lineTo(W - 10, y0); c.stroke();
  c.fillStyle = '#aab4d8'; c.font = '12px sans-serif'; c.fillText('f(v)', 6, 16); c.fillText('v (m/s) → ' + Math.round(vmax), W - 130, H - 8);
  cur.forEach(function (q) {
   var M = gasBy(q[0]).M; c.strokeStyle = q[2]; c.lineWidth = 2; c.beginPath();
   for (var i = 0; i <= 300; i++) { var v = vmax * i / 300, y = y0 - maxwell(v, q[1], M) / fmax * (y0 - 20); if (i) c.lineTo(x0 + i / 300 * (W - x0 - 10), y); else c.moveTo(x0, y); }
   c.stroke(); c.lineWidth = 1;
   if (!st.vel) [vprob(q[1], M), vmedia(q[1], M), vrms(q[1], M)].forEach(function (v, k) { var X = x0 + v / vmax * (W - x0 - 10); c.setLineDash([2 + 2 * k, 4]); c.beginPath(); c.moveTo(X, y0); c.lineTo(X, 20); c.stroke(); }); c.setLineDash([]);
  });
  cv.classList.toggle('veil', st.vel);
  kv.innerHTML = cur.map(function (q) { var M = gasBy(q[0]).M; return '<span style="color:' + q[2] + '">' + q[0] + ' a ' + q[1] + ' K</span><b>' + (st.vel ? '?' : 'v_p ' + fN(vprob(q[1], M)) + ' · v_media ' + fN(vmedia(q[1], M)) + ' · v_qm ' + fN(vrms(q[1], M)) + ' m/s') + '</b>'; }).join('') +
   (st.T2 || st.vel ? '' : '<span>Graham v₁/v₂</span><b>√(M₂/M₁) = ' + fN(Math.sqrt(gasBy(st.gB).M / gasBy(st.gA).M), 4) + '</b>');
 }
 upd(); domande.nuova();
}

function toolFasi(el, opts, risultato) {
 var st = { sost: 'H₂O', T: 298.15, P: 1, path: null, vel: false };
 var root = h('div', { class: 'b4' }); root.appendChild(h('style', { text: CSS }));
 var cv = tela(620, 420), kv = h('div', { class: 'kv' }), sel = h('div'), fonte = h('div', { class: 'nt' });
 var pan = h('div', { class: 'pan' }, [h('h3', { text: '4 · Diagramma di stato P–T' }), sel, cv, kv, fonte,
  h('div', { class: 'nt', text: 'Tocca il diagramma per scegliere un punto (T, P). Pressione in scala logaritmica. Le curve sono costruite da punti noti: il disegno è fedele vicino ai punti dati, qualitativo altrove.' })]);
 ['H₂O', 'CO₂'].forEach(function (n) { sel.appendChild(h('button', { class: 'eb', 'data-s': n, text: n, onclick: function () { st.sost = n; st.path = null; upd(); } })); });
 var domande = pannelloDomande({ genera: function () { return domandaFasi(rnd(['fstato', 'fstato', 'fpercorso', 'fclap'])); }, applica: function (d) { st.sost = d.stato.sost; if (d.stato.T) { st.T = d.stato.T; st.P = d.stato.P; } st.path = d.stato.path || null; upd(); }, vela: function (v) { st.vel = v; upd(); }, risultato: risultato });
 root.appendChild(domande.el); root.appendChild(pan); el.appendChild(root);
 var Tmin = 150, Tmax = 750, lPmin = Math.log(1e-4), lPmax = Math.log(1e4), x0 = 56, y0 = 390, x1 = 610, y1 = 10;
 function X(T) { return x0 + (T - Tmin) / (Tmax - Tmin) * (x1 - x0); } function Y(P) { return y0 - (Math.log(P) - lPmin) / (lPmax - lPmin) * (y0 - y1); }
 cv.addEventListener('click', function (e) {
  var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * cv._w / r.width, y = (e.clientY - r.top) * cv._h / r.height;
  st.T = Tmin + (x - x0) / (x1 - x0) * (Tmax - Tmin); st.P = Math.exp(lPmin + (y0 - y) / (y0 - y1) * (lPmax - lPmin)); st.path = null; upd();
 });
 function upd() {
  Array.prototype.forEach.call(sel.children, function (b) { b.classList.toggle('on', b.getAttribute('data-s') === st.sost); });
  var S = sostanza(st.sost), c = ctx(cv), W = cv._w, H = cv._h, T, first;
  fonte.textContent = 'Fonti: ' + S.fonte;
  c.clearRect(0, 0, W, H); c.fillStyle = '#aab4d8'; c.font = '12px sans-serif';
  c.strokeStyle = '#2a3358'; c.beginPath(); c.moveTo(x0, y1); c.lineTo(x0, y0); c.lineTo(x1, y0); c.stroke();
  [1e-4, 1e-2, 1, 1e2, 1e4].forEach(function (p) { c.fillText({ 0.0001: '0,0001', 0.01: '0,01', 10000: '10 000' }[p] || String(p), 4, Y(p) + 4); c.strokeStyle = '#1a2240'; c.beginPath(); c.moveTo(x0, Y(p)); c.lineTo(x1, Y(p)); c.stroke(); });
  [200, 300, 400, 500, 600, 700].forEach(function (t) { c.fillText(t + ' K', X(t) - 14, y0 + 16); });
  c.fillText('P (atm, log)', x1 - 84, y1 + 16);
  // regioni colorate (campionamento a griglia)
  var col = { solido: 'rgba(74,210,255,.10)', liquido: 'rgba(60,207,142,.12)', gas: 'rgba(255,210,74,.08)', supercritico: 'rgba(255,143,168,.10)' };
  for (var i = x0; i < x1; i += 6) for (var j = y1; j < y0; j += 6) { var tt = Tmin + (i + 3 - x0) / (x1 - x0) * (Tmax - Tmin), pp = Math.exp(lPmin + (y0 - j - 3) / (y0 - y1) * (lPmax - lPmin)); c.fillStyle = col[fase(S, tt, pp)]; c.fillRect(i, j, 6, 6); }
  c.lineWidth = 2;
  c.strokeStyle = '#ffd24a'; c.beginPath(); for (T = S.Tt, first = true; T <= S.Tc; T += 1) { if (first) c.moveTo(X(T), Y(pVap(S, T))); else c.lineTo(X(T), Y(pVap(S, T))); first = false; } c.lineTo(X(S.Tc), Y(S.Pc)); c.stroke();
  c.strokeStyle = '#4ad2ff'; c.beginPath(); for (T = Tmin, first = true; T <= S.Tt; T += 1) { var ps = pSub(S, T); if (ps < 1e-4) continue; if (first) c.moveTo(X(T), Y(ps)); else c.lineTo(X(T), Y(ps)); first = false; } c.lineTo(X(S.Tt), Y(S.Pt)); c.stroke();
  c.strokeStyle = '#3ccf8e'; c.beginPath(); c.moveTo(X(S.Tt), Y(S.Pt)); for (var lp = Math.log(S.Pt); lp <= lPmax; lp += 0.02) { var P = Math.exp(lp); c.lineTo(X(tFus(S, P)), Y(P)); } c.stroke(); c.lineWidth = 1;
  c.fillStyle = '#e8ecf8'; [[S.Tt, S.Pt, 'punto triplo', 10, 14], [S.Tc, S.Pc, 'punto critico', 8, 14]].forEach(function (q) { c.beginPath(); c.arc(X(q[0]), Y(q[1]), 4, 0, 7); c.fill(); c.fillText(q[2], X(q[0]) + q[3], Y(q[1]) + q[4]); });
  if (!st.vel) { c.font = 'bold 13px sans-serif'; c.fillStyle = 'rgba(232,236,248,.55)'; [['solido', S.Tt - 40, S.Pt * 50], ['liquido', (S.Tt + S.Tc) / 2, S.Pc * 2], ['gas', S.Tc + 60, S.Pt / 50], ['fluido supercritico', S.Tc + 40, S.Pc * 8]].forEach(function (q) { if (q[1] > Tmin && q[1] < Tmax) c.fillText(q[0], X(q[1]) - 18, Y(q[2])); }); }
  c.fillStyle = '#aab4d8'; c.font = '13px sans-serif';
  if (st.path) { var p = st.path; c.strokeStyle = '#ff8fa8'; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(X(p[0]), Y(p[1])); c.lineTo(X(p[2]), Y(p[3])); c.stroke(); c.setLineDash([]); }
  var dentro = st.T >= Tmin && st.T <= Tmax;
  if (st.T && dentro) { c.fillStyle = '#ff8fa8'; c.beginPath(); c.arc(X(st.T), Y(st.P), 6, 0, 7); c.fill(); }
  var f = st.T ? fase(S, st.T, st.P) : '–', r = [];
  r.push(['Punto scelto', st.T ? fN(st.T - K0, 3) + ' °C · ' + fN(st.P, 3) + ' atm' : '–']);
  r.push(['Stato', st.vel ? '?' : '<b>' + f + '</b>']);
  r.push(['Punto triplo', fN(S.Tt - K0, 3) + ' °C · ' + fN(S.Pt, 3) + ' atm']);
  r.push(['Punto critico', fN(S.Tc - K0, 4) + ' °C · ' + fN(S.Pc, 3) + ' atm']);
  r.push(['Solido–liquido (Clapeyron)', st.vel ? '?' : (st.sost === 'H₂O' ? 'ΔH > 0, ΔV < 0 → pendenza negativa: P più alta, T di fusione più bassa' : 'ΔH > 0, ΔV > 0 → pendenza positiva: P più alta, T di fusione più alta')]);
  if (st.path) r.push(['Lungo il cammino', st.vel ? '?' : descriviPercorso(S, st.path[0], st.path[1], st.path[2], st.path[3])]);
  kv.innerHTML = r.map(function (x) { return '<span>' + x[0] + '</span><b>' + x[1] + '</b>'; }).join('');
 }
 upd(); domande.nuova();
}

var TOOLS = [
 { id: 'gas', title: 'Laboratorio dei gas (PV = nRT, Dalton, van der Waals)', units: ['d11-2', 'd11-1', 'd11-4', 'd13-1', 'd13-2', 'd12-1'] },
 { id: 'maxwell', title: 'Velocità delle molecole (Maxwell, Graham)', units: ['d12-4', 'd12-2', 'd12-3'] },
 { id: 'fasi', title: 'Diagramma di stato P–T (H₂O, CO₂)', units: ['d10-3', 'd10-4', 'd13-3', 'd10-2'] },
 { id: 'compito', title: 'Compito con correzione (problemi P4.x)', units: ['d11-1', 'd11-3', 'd11-4', 'd12-2', 'd12-3', 'd13-2', 'd13-4', 'd10-3', 'd10-4'] }
];
function mount(el, opts) {
 opts = opts || {}; el.innerHTML = '';
 var n = 0, tool = opts.tool, prob = null;
 var P = g.ProblemiB4 || [];
 P.forEach(function (p) { if (p.tool === tool) { prob = p.tool; tool = 'compito'; } });
 if (!TOOLS.some(function (t) { return t.id === tool; })) tool = QTYPES.some(function (q) { return q.id === tool; }) ? (tool.charAt(0) === 'm' ? 'maxwell' : tool.charAt(0) === 'f' ? 'fasi' : 'gas') : 'gas';
 var tabs = h('div', { class: 'tabs' }), area = h('div');
 var wrap = h('div', { class: 'b4' }, [h('style', { text: CSS }), tabs, area]); el.appendChild(wrap);
 function risultato(tipo, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b4-' + tipo + '-' + (++n), ok); }
 function apri(id) {
  tool = id; area.innerHTML = '';
  Array.prototype.forEach.call(tabs.children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === id); });
  if (id === 'gas') toolGas(area, opts, risultato); else if (id === 'maxwell') toolMaxwell(area, opts, risultato); else if (id === 'fasi') toolFasi(area, opts, risultato);
  else if (g.CompitoChimica) g.CompitoChimica.mount(area, P, { onResult: opts.onResult, problema: prob }, 'atlas-b4', 'b4');
 }
 TOOLS.forEach(function (t) { tabs.appendChild(h('button', { class: 'eb', 'data-t': t.id, text: t.title, onclick: function () { apri(t.id); } })); });
 apri(tool);
}

g.AtlasB4 = {
 version: '1.0',
 tools: TOOLS.concat(QTYPES.map(function (q) { return { id: q.id, title: q.title, units: q.units, nascosto: true }; }))
  .concat((g.ProblemiB4 || []).map(function (p) { return { id: p.tool, title: 'Problema ' + p.id, units: [p.u], nascosto: true }; })),
 mount: mount,
 _core: { GAS: GAS, gasBy: gasBy, pIdeale: pIdeale, pVdw: pVdw, vrms: vrms, vmedia: vmedia, vprob: vprob, maxwell: maxwell, tcVdw: tcVdw, statoGas: statoGas,
  sostanza: sostanza, pVap: pVap, pSub: pSub, tSub: tSub, pFus: pFus, tFus: tFus, fase: fase, margine: margine, percorso: percorso, descriviPercorso: descriviPercorso,
  domandaGas: domandaGas, domandaMx: domandaMx, domandaFasi: domandaFasi, QTYPES: QTYPES }
};
})(typeof window !== 'undefined' ? window : globalThis);
