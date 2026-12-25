/* Fisica · Blocco 9: SIMULATORE DEL 1° COMPITINO (window.AtlasFisB9).
 * Formato dei compitini veri (27/01/2023, 22/02/2025, 13/02/2026): 3 esercizi aperti in 3 ore, 30 punti.
 * Due modi:
 *  - compitino nuovo: un esercizio per ciascuno dei tre gruppi (come nei compitini veri: cinematica/dinamica del punto,
 *    energia e quantità di moto, corpo rigido), da nove famiglie modellate sugli esercizi veri, con numeri casuali
 *    (codice = seme, lo stesso codice rifà lo stesso compitino). Le risposte sono numeri controllati all'1%;
 *  - compitino vero: i tre compitini veri con le loro domande a scelta, prese dai blocchi 1–8 (risposte già verificate là).
 * Punti: ogni esercizio vale i punti indicati (8/10/12 come nel 2024/25), divisi in parti uguali tra le sue domande.
 * Le risposte sono calcolate in forma chiusa; tests/simulatore_fisica_b9_test.js le ricontrolla con simulazioni numeriche
 * scritte a parte (equazioni del moto integrate, urti risolti con le leggi di conservazione, ricerca di minimi e massimi).
 * Stato della simulazione in localStorage ('sito_uni_fis_b9_sim'), storico in 'sito_uni_fis_b9_storico'. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../core/num.js') : null);
var GR = 9.81, PI = Math.PI, RAD = PI / 180, f3 = function (x) { return N.fmt(x, 3); };

function rng(seed) { var a = (Number(seed) >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function ri(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
function nz(r, a) { var x = 0; while (!x) x = ri(r, -a, a); return x; }
function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
function sig2(x) { return Number(x.toPrecision(2)); }
function mn(x) { return String(x).replace('-', '−').replace('.', ','); }
/* termine "c·t^k" con il segno, per le leggi orarie */
function termine(c, k, primo) { if (!c) return ''; var s = c < 0 ? (primo ? '−' : ' − ') : (primo ? '' : ' + '), a = Math.abs(c); return s + (k === 0 ? a : (a === 1 ? '' : a) + (k === 1 ? 't' : 't²')); }
function comp(lista) { var s = '', p = true; lista.forEach(function (x) { var t = termine(x[0], x[1], p); if (t) { s += t; p = false; } }); return s || '0'; }

/* ================= famiglie ================= */
var FAM = [
 { id: 'urto3d', slot: 0, unit: 'sim-1', titolo: 'Due corpi che si scontrano (leggi orarie)' },
 { id: 'frenata', slot: 0, unit: 'sim-2', titolo: 'Frenata con forza costante e forza ∝ v' },
 { id: 'guida', slot: 0, unit: 'sim-3', titolo: 'Guida semicircolare con attrito' },
 { id: 'carrelli', slot: 1, unit: 'sim-4', titolo: 'Carrelli e palla' },
 { id: 'giro', slot: 1, unit: 'sim-5', titolo: 'Massa su un cerchio verticale e attrito sul supporto' },
 { id: 'nube', slot: 1, unit: 'sim-6', titolo: 'Astronave nella polvere (massa variabile)' },
 { id: 'carrucola', slot: 2, unit: 'sim-7', titolo: 'Carrucola con massa e resistenza −kv' },
 { id: 'cuneo', slot: 2, unit: 'sim-8', titolo: 'Sfera che rotola su un cuneo libero' },
 { id: 'biliardo', slot: 2, unit: 'sim-9', titolo: 'Palla da biliardo che striscia e poi rotola' }
];
var BYID = {}; FAM.forEach(function (f) { BYID[f.id] = f; });
var PUNTI = [8, 10, 12];
function parte(k, lab, val, unita) { return { k: k, lab: lab, val: val, unita: unita, atteso: f3(val) + (unita ? ' ' + unita : '') }; }

function urto3dDa(P) { // r₁ = (p1 t, q1 t², s1 t), r₂ = (X0 + p2 t², Y0 + q2 t, s2 t²), urto a t = T
 var T = P.T, X0 = P.p1 * T - P.p2 * T * T, Y0 = P.q1 * T * T - P.q2 * T, pos = [P.p1 * T, P.q1 * T * T, P.s1 * T];
 var v1 = [P.p1, 2 * P.q1 * T, P.s1], v2 = [2 * P.p2 * T, P.q2, 2 * P.s2 * T], n1 = Math.hypot.apply(null, v1), n2 = Math.hypot.apply(null, v2);
 var ang = Math.acos((v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (n1 * n2)) / RAD;
 return { X0: X0, Y0: Y0, pos: pos, v1: v1, v2: v2, n1: n1, ang: ang, dist: Math.hypot.apply(null, pos) };
}
function genUrto3d(r) {
 var P, R;
 for (var i = 0; i < 200; i++) { P = { T: ri(r, 1, 4), p1: nz(r, 4), q1: nz(r, 3), s2: nz(r, 3), p2: nz(r, 4), q2: nz(r, 4) }; P.s1 = P.s2 * P.T; R = urto3dDa(P); if ((R.X0 || R.Y0) && R.ang > 10 && R.ang < 170) break; }
 var r1 = '(' + comp([[P.p1, 1]]) + ') i + (' + comp([[P.q1, 2]]) + ') j + (' + comp([[P.s1, 1]]) + ') k', r2 = '(' + comp([[R.X0, 0], [P.p2, 2]]) + ') i + (' + comp([[R.Y0, 0], [P.q2, 1]]) + ') j + (' + comp([[P.s2, 2]]) + ') k';
 return { fam: 'urto3d', par: P, testo: 'Due oggetti si muovono nello spazio con le leggi orarie (posizioni in metri, t in secondi; i coefficienti hanno le unità giuste):\nr₁(t) = ' + r1 + '\nr₂(t) = ' + r2 + '\nVerificare che si scontrano e calcolare:',
  parti: [parte('a', 'l\'istante dell\'urto', P.T, 's'), parte('b', 'la distanza dall\'origine del punto d\'urto', R.dist, 'm'), parte('c', 'il modulo della velocità del primo oggetto all\'urto', R.n1, 'm/s'), parte('d', 'l\'angolo tra le due velocità all\'urto', R.ang, '°')],
  passi: ['Si scontrano se esiste t > 0 con r₁(t) = r₂(t) in tutte e tre le componenti. La componente z dà ' + mn(P.s1) + 't = ' + mn(P.s2) + 't², cioè t = 0 (dove x e y non coincidono) oppure t = ' + P.T + ' s; lì anche x e y coincidono.',
   'Punto d\'urto: (' + R.pos.map(mn).join(', ') + ') m, a distanza √(x² + y² + z²) = ' + f3(R.dist) + ' m dall\'origine.',
   'Velocità (derivate): v₁ = (' + R.v1.map(mn).join(', ') + ') m/s, |v₁| = ' + f3(R.n1) + ' m/s; v₂ = (' + R.v2.map(mn).join(', ') + ') m/s.',
   'Angolo: cos φ = v₁·v₂/(|v₁||v₂|) ⇒ φ = ' + f3(R.ang) + '°.'] };
}
function frenataDa(P) { var L = P.V0 * (1 - Math.LN2) / P.D; return { lam: L, t: Math.LN2 / L, a0: 2 * L * P.V0 }; }
function genFrenata(r) {
 var P = { V0: ri(r, 50, 90), D: ri(r, 8, 25) * 100 }, R = frenataDa(P);
 return { fam: 'frenata', par: P, testo: 'Un aereo tocca terra con velocità ' + P.V0 + ' m/s e da quell\'istante frena in linea retta con due forze: una proporzionale alla velocità (aerodinamica) e una costante (freni e inversori di spinta). All\'istante iniziale le due forze sono uguali. L\'aereo si ferma dopo ' + P.D + ' m. Calcolare:',
  parti: [parte('a', 'il tempo impiegato a fermarsi', R.t, 's'), parte('b', 'la decelerazione iniziale (modulo)', R.a0, 'm/s²')],
  passi: ['m dv/dt = −F − kv con F = kV₀. Posto λ = k/m: v(t) = (V₀ + F/k)e^(−λt) − F/k = V₀(2e^(−λt) − 1).', 'Si ferma quando e^(−λt*) = 1/2: t* = ln2/λ.',
   'Spazio: D = ∫₀^t* v dt = V₀(1 − ln2)/λ ⇒ λ = V₀(1 − ln2)/D = ' + f3(R.lam) + ' s⁻¹.', 't* = (D/V₀)·ln2/(1 − ln2) = ' + f3(R.t) + ' s.', 'All\'inizio la forza totale è 2F = 2kV₀: decelerazione 2λV₀ = ' + f3(R.a0) + ' m/s².'] };
}
function guidaDa(P) { var e = Math.exp(P.mu * PI); return { V1: P.V0 / e, T: P.R * (e - 1) / (P.mu * P.V0) }; }
function genGuida(r) {
 var P = { V0: ri(r, 2, 10), R: ri(r, 2, 20) / 10, mu: ri(r, 5, 40) / 100 }, R = guidaDa(P);
 return { fam: 'guida', par: P, testo: 'Una pallina forata scorre lungo una guida a filo, in assenza di gravità: due tratti rettilinei senza attrito raccordati da una semicirconferenza di raggio ' + mn(P.R) + ' m, dove c\'è attrito dinamico μ = ' + mn(P.mu) + '. La pallina entra nella curva con velocità ' + P.V0 + ' m/s. Calcolare:',
  parti: [parte('a', 'la velocità sul tratto rettilineo opposto', R.V1, 'm/s'), parte('b', 'il tempo per percorrere la semicirconferenza', R.T, 's')],
  passi: ['Senza gravità la normale fornisce solo la forza centripeta: N = mv²/R; l\'attrito vale μmv²/R e frena: m dv/dt = −μmv²/R.', 'Con ds = v dt: dv/ds = −μv/R ⇒ v(s) = V₀e^(−μs/R); dopo s = πR: V₁ = V₀e^(−μπ) = ' + f3(R.V1) + ' m/s.',
   'Tempo: dt = ds/v = e^(μs/R) ds/V₀ ⇒ T = R(e^(μπ) − 1)/(μV₀) = ' + f3(R.T) + ' s.'] };
}
function carrelliDa(P) { var S = P.M + P.m, V1a = P.V0 - P.m * P.VP / S, V1f = P.V0 - 2 * P.m * P.M * P.M * P.VP / Math.pow(S, 3), V2f = P.V0 + 2 * P.m * P.M * P.VP / (S * S);
 return { V1a: V1a, u: V1a + P.VP, u2: P.V0 + (P.m - P.M) * P.M * P.VP / (S * S), V1f: V1f, V2f: V2f }; }
function genCarrelli(r) {
 var P = { M: ri(r, 8, 24) * 5, m: ri(r, 2, 10), V0: ri(r, 2, 8), VP: ri(r, 5, 20) }, R = carrelliDa(P);
 return { fam: 'carrelli', par: P, testo: 'Due carrelli viaggiano senza attrito sulla stessa rotaia, entrambi a ' + P.V0 + ' m/s; ognuno ha massa ' + P.M + ' kg, passeggero compreso. Il passeggero del carrello 1 (quello dietro) ha anche una palla di ' + P.m + ' kg e la lancia in avanti verso il carrello 2, in orizzontale, con velocità ' + P.VP + ' m/s rispetto al carrello 1. La palla rimbalza elasticamente sul carrello 2, torna indietro e il passeggero del carrello 1 la riafferra. Calcolare:',
  parti: [parte('a', 'la velocità del carrello 1 subito dopo il lancio', R.V1a, 'm/s'), parte('b', 'la velocità finale del carrello 2', R.V2f, 'm/s'), parte('c', 'la velocità finale del carrello 1 (con la palla)', R.V1f, 'm/s')],
  passi: ['Lancio (quantità di moto di carrello 1 + palla): (M + m)V₀ = MV₁ + m(V₁ + V_P) ⇒ V₁ = V₀ − mV_P/(M + m) = ' + f3(R.V1a) + ' m/s; la palla va a u = V₁ + V_P = ' + f3(R.u) + ' m/s.',
   'Urto elastico con il carrello 2 (a V₀): la velocità relativa si inverte e la quantità di moto si conserva ⇒ u\' = ((m − M)u + 2MV₀)/(M + m) = ' + f3(R.u2) + ' m/s, carrello 2: V₂ = V₀ + 2mMV_P/(M + m)² = ' + f3(R.V2f) + ' m/s.',
   'La palla torna indietro più piano del carrello 1 (u\' < V₁), che la raggiunge. Presa (urto anelastico): V = (MV₁ + mu\')/(M + m) = V₀ − 2mM²V_P/(M + m)³ = ' + f3(R.V1f) + ' m/s.'] };
}
function giroDa(P) { return { F: 9 * Math.sqrt(3) / 4 * P.m * GR, th: 120, Tb: 6 * P.m * GR }; }
function genGiro(r) {
 var P = { m: ri(r, 2, 30) / 10, L: ri(r, 5, 15) / 10 }, R = giroDa(P);
 return { fam: 'giro', par: P, testo: 'Un supporto rigido e pesante poggia su un piano orizzontale ruvido. Al suo perno O è legata una corda lunga ' + mn(P.L) + ' m con una massa puntiforme di ' + mn(P.m) + ' kg, che gira in cerchi verticali senza attriti; nel punto più alto la tensione della corda è nulla. Calcolare:',
  parti: [parte('a', 'il valore massimo della forza d\'attrito statico sul supporto durante un giro', R.F, 'N'), parte('b', 'l\'angolo dalla verticale verso l\'alto (tra 0° e 180°) dove si ha il primo massimo', R.th, '°'), parte('c', 'la tensione della corda nel punto più basso', R.Tb, 'N')],
  passi: ['In cima T = 0 ⇒ v₀² = gL. All\'angolo θ dalla verticale in alto: v² = gL + 2gL(1 − cos θ) = gL(3 − 2cos θ).', 'Radiale: T + mg cos θ = mv²/L ⇒ T = 3mg(1 − cos θ).',
   'Il supporto è fermo: l\'attrito equilibra la componente orizzontale della forza della corda, T sin θ = 3mg(1 − cos θ)sin θ.', 'Massimo: d/dθ[(1 − cos θ)sin θ] = 0 ⇒ 2cos²θ − cos θ − 1 = 0 ⇒ cos θ = −1/2, θ = 120°.',
   'F_max = 3mg·(3/2)(√3/2) = (9√3/4)mg = ' + f3(R.F) + ' N (la lunghezza della corda non conta). In basso (θ = 180°) T = 6mg = ' + f3(R.Tb) + ' N.'] };
}
function nubeDa(P) { var u = 1 + 2 * P.rho * P.A * P.V0 * P.t / P.M, s = Math.sqrt(u); return { v: P.V0 / s, x: P.M * (s - 1) / (P.rho * P.A) }; }
function genNube(r) {
 var P = { M: ri(r, 5, 50) * 1000, A: ri(r, 5, 30), V0: ri(r, 1, 10) * 1000, rho: ri(r, 1, 9) * 1e-3 };
 P.t = sig2(P.M / (2 * P.rho * P.A * P.V0) * (0.5 + 4.5 * r())); var R = nubeDa(P);
 return { fam: 'nube', par: P, testo: 'Un\'astronave cilindrica (massa ' + P.M + ' kg, area di base ' + P.A + ' m²) viaggia a motori spenti a ' + P.V0 + ' m/s, parallela al suo asse. A t = 0 entra in una nube di polvere appiccicosa di densità ' + N.fmt(P.rho, 1) + ' kg/m³ (polvere ferma), che le resta attaccata. Calcolare, dopo ' + mn(P.t) + ' s:',
  parti: [parte('a', 'la velocità dell\'astronave', R.v, 'm/s'), parte('b', 'lo spazio percorso nella nube', R.x, 'm')],
  passi: ['La polvere raccolta fino a x ha massa ρAx; nessuna forza esterna sul sistema astronave + polvere raccolta: (M + ρAx)v = MV₀.', 'Con v = dx/dt: (M + ρAx)dx = MV₀dt ⇒ Mx + ρAx²/2 = MV₀t.',
   'x(t) = (M/(ρA))(√(1 + 2ρAV₀t/M) − 1) = ' + f3(R.x) + ' m.', 'v(t) = V₀/√(1 + 2ρAV₀t/M) = ' + f3(R.v) + ' m/s.'] };
}
function carrucolaDa(P) { var me = P.m + P.M / 2, a0 = P.m * GR / me, vt = P.m * GR / P.k, tau = me / P.k, e = Math.exp(-P.t / tau); return { a0: a0, vt: vt, tau: tau, v: vt * (1 - e), y: vt * (P.t - tau * (1 - e)) }; }
function genCarrucola(r) {
 var P = { m: ri(r, 2, 20) / 2, M: ri(r, 2, 20) / 2, k: ri(r, 1, 10) / 2 }, tau = (P.m + P.M / 2) / P.k; P.t = sig2(tau * (0.5 + 2.5 * r())); var R = carrucolaDa(P);
 return { fam: 'carrucola', par: P, testo: 'Una carrucola a disco omogeneo di massa ' + mn(P.M) + ' kg ruota senza attrito attorno al suo asse, fisso al soffitto. Sul bordo è avvolto un filo leggero e inestensibile a cui è appesa una massa di ' + mn(P.m) + ' kg, lasciata da ferma a t = 0. Nell\'aria la massa risente di una forza −kv, con k = ' + mn(P.k) + ' kg/s. Calcolare:',
  parti: [parte('a', 'l\'accelerazione iniziale della massa', R.a0, 'm/s²'), parte('b', 'la velocità limite', R.vt, 'm/s'), parte('c', 'la velocità dopo ' + mn(P.t) + ' s', R.v, 'm/s'), parte('d', 'lo spazio percorso dopo ' + mn(P.t) + ' s', R.y, 'm')],
  passi: ['Massa: ma = mg − T − kv. Carrucola: TR = Iα = (MR²/2)(a/R) ⇒ T = Ma/2. Sommando: (m + M/2)a = mg − kv.', 'a₀ = mg/(m + M/2) = ' + f3(R.a0) + ' m/s²; velocità limite (a = 0): v_T = mg/k = ' + f3(R.vt) + ' m/s.',
   'Con τ = (m + M/2)/k = ' + f3(R.tau) + ' s: v(t) = v_T(1 − e^(−t/τ)) = ' + f3(R.v) + ' m/s.', 'Integrando: y(t) = v_T[t − τ(1 − e^(−t/τ))] = ' + f3(R.y) + ' m.'] };
}
function cuneoDa(P) { var s = Math.sin(P.al * RAD), c = Math.cos(P.al * RAD), A = 5 * P.m * GR * s * c / (7 * P.M + 2 * P.m + 5 * P.m * s * s), srel = (GR * s + A * c) * 5 / 7; return { A: A, srel: srel, f: 0.4 * P.m * srel }; }
function genCuneo(r) {
 var P = { m: ri(r, 2, 10) / 2, M: ri(r, 2, 20) / 2, al: ri(r, 3, 12) * 5 }, R = cuneoDa(P);
 return { fam: 'cuneo', par: P, testo: 'Una sfera omogenea di ' + mn(P.m) + ' kg rotola senza strisciare sulla faccia inclinata di ' + P.al + '° di un cuneo di ' + mn(P.M) + ' kg, che a sua volta può scivolare senza attrito su un piano orizzontale. Tutto parte da fermo. Calcolare:',
  parti: [parte('a', 'l\'accelerazione del cuneo (modulo)', R.A, 'm/s²'), parte('b', 'l\'accelerazione del centro della sfera rispetto al cuneo, lungo la faccia', R.srel, 'm/s²'), parte('c', 'la forza d\'attrito statico tra sfera e cuneo', R.f, 'N')],
  passi: ['Quantità di moto orizzontale conservata: MA = m(s̈ cos α − A) (s̈ accelerazione relativa lungo la faccia, il cuneo arretra con A).', 'Nel riferimento del cuneo (forza apparente mA): lungo la faccia ms̈ = mg sin α + mA cos α − f; rotazione: fR = (2/5)mR²(s̈/R) ⇒ f = (2/5)ms̈ ⇒ s̈ = (5/7)(g sin α + A cos α).',
   'Risolvendo: A = 5mg sin α cos α/(7M + 2m + 5m sin²α) = ' + f3(R.A) + ' m/s².', 's̈ = ' + f3(R.srel) + ' m/s², f = (2/5)ms̈ = ' + f3(R.f) + ' N.'] };
}
var QUOTE = [[0.5, 'R/2'], [0.75, '3R/4'], [1, 'R (all\'altezza del centro)'], [1.25, '5R/4'], [1.75, '7R/4'], [1.8, '9R/5']];
function biliardoDa(P) { var I = 0.4 * P.m * P.R * P.R, v0 = P.J / P.m, w0 = P.J * (P.hq - 1) * P.R / I, u0 = v0 - w0 * P.R, sg = u0 > 0 ? 1 : -1, ts = Math.abs(u0) / (3.5 * P.mu * GR), a = -sg * P.mu * GR;
 return { v0: v0, w0: w0, u0: u0, t: ts, vf: v0 + a * ts, x: v0 * ts + 0.5 * a * ts * ts }; }
function genBiliardo(r) {
 var q = pick(r, QUOTE), P = { m: ri(r, 15, 20) / 100, R: ri(r, 26, 30) / 1000, J: ri(r, 2, 10) / 10, mu: ri(r, 10, 30) / 100, hq: q[0] }, R = biliardoDa(P);
 return { fam: 'biliardo', par: P, testo: 'Una palla da biliardo (sfera omogenea di ' + mn(P.m) + ' kg e raggio ' + mn(P.R * 1000) + ' mm), ferma sul tavolo, riceve un colpo di stecca orizzontale con impulso ' + mn(P.J) + ' N·s, a un\'altezza ' + q[1] + ' dal tavolo. Il coefficiente d\'attrito dinamico con il panno è ' + mn(P.mu) + '. Calcolare:',
  parti: [parte('a', 'dopo quanto tempo la palla smette di strisciare', R.t, 's'), parte('b', 'la velocità con cui poi rotola', R.vf, 'm/s'), parte('c', 'lo spazio percorso strisciando', R.x, 'm')],
  passi: ['Colpo: J = mv₀ ⇒ v₀ = ' + f3(R.v0) + ' m/s; momento dell\'impulso rispetto al centro J(h − R) = Iω₀ ⇒ ω₀ = ' + f3(R.w0) + ' rad/s (positiva = in avanti).', 'Il punto di contatto striscia a v₀ − ω₀R = ' + f3(R.u0) + ' m/s: l\'attrito μmg ha verso opposto, cambia v di μg e ωR di (5/2)μg al secondo, in versi opposti.',
   't* = |v₀ − ω₀R|/((7/2)μg) = ' + f3(R.t) + ' s; v = (5v₀ + 2ω₀R)/7 = ' + f3(R.vf) + ' m/s (anche dal momento angolare rispetto a un punto del tavolo).', 'Spazio: x = v₀t* + ½at*² con a = ∓μg = ' + f3(R.x) + ' m.'] };
}
var GEN = { urto3d: genUrto3d, frenata: genFrenata, guida: genGuida, carrelli: genCarrelli, giro: genGiro, nube: genNube, carrucola: genCarrucola, cuneo: genCuneo, biliardo: genBiliardo };
function genera(fam, seed) { return GEN[fam](typeof seed === 'function' ? seed : rng(seed)); }

/* ================= compitini veri (domande a scelta dei blocchi 1–8) ================= */
var VERI = {
 V2223: { nome: 'compitino del 27/01/2023', punti: [10, 10, 10], nota: 'Il testo non indica i punti: qui 10 per esercizio.', es: [['ex-C1-2223-1'], ['ex-C1-2223-2'], ['ex-C1-2223-3']] },
 V2425: { nome: 'compitino del 22/02/2025', punti: [8, 10, 12], nota: 'Es. 1 (b), le velocità all\'urto, è nel testo della domanda (c).', es: [['ex-C1-2425-1a', 'ex-C1-2425-1c'], ['ex-C1-2425-2'], ['ex-C1-2425-3a', 'ex-C1-2425-3c', 'ex-C1-2425-3d']] },
 V2526: { nome: 'compitino del 13/02/2026', punti: [8, 12, 10], nota: '', es: [['ex-C1-2526-1a', 'ex-C1-2526-1b'], ['ex-C1-2526-2'], ['ex-C1-2526-3']] }
};
function quesito(id) { var S = g.SITO, bl = S && S.byMateria && S.byMateria.fisica ? S.byMateria.fisica.blocchi : [], q = null; bl.forEach(function (b) { if (b.quesiti && b.quesiti[id]) q = b.quesiti[id]; }); return q; }

/* compitino da un codice: numero = seme (un esercizio per gruppo), V2223/V2425/V2526 = compitino vero */
function componi(code) {
 code = String(code);
 if (VERI[code]) { var V = VERI[code]; return { code: code, vero: true, nome: V.nome, nota: V.nota, punti: V.punti, esercizi: V.es.map(function (ids) { return { ids: ids, qs: ids.map(quesito) }; }) }; }
 var r = rng(parseInt(code, 10) || 1), es = [0, 1, 2].map(function (sl) { var fs = FAM.filter(function (f) { return f.slot === sl; }); return genera(pick(r, fs).id, ri(r, 1, 2e9)); });
 return { code: code, vero: false, nome: 'compitino n. ' + code, punti: PUNTI, esercizi: es };
}
/* correzione: per ogni esercizio l'elenco degli esiti delle sue domande e i punti */
function verifica(pt, txt) { if (txt === undefined || txt === null || String(txt).trim() === '') return { ok: false, vuota: true }; var x = N.numero(txt); if (x === null) return { ok: false, formato: true }; return { ok: N.vicino(x, pt.val, 0.01) || (pt.val === 0 && Math.abs(x) < 1e-9) }; }
function correggi(CP, risp) {
 return CP.esercizi.map(function (e, i) {
  var es = CP.vero ? e.qs.map(function (q, j) { var x = risp[i + '-' + j]; return x === undefined ? { ok: false, vuota: true } : { ok: q && q.a !== null && x === q.a }; })
   : e.parti.map(function (pt) { return verifica(pt, risp[i + '-' + pt.k]); });
  var n = es.length, giuste = es.filter(function (x) { return x.ok; }).length;
  return { esiti: es, punti: Math.round(CP.punti[i] * giuste / n * 10) / 10 };
 });
}
function totale(cor) { return Math.round(cor.reduce(function (a, c) { return a + c.punti; }, 0) * 10) / 10; }

/* ================= interfaccia ================= */
function h(tag, a, kids) {
 var e = document.createElement(tag); a = a || {};
 Object.keys(a).forEach(function (k) { if (k === 'text') e.textContent = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]); });
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return e;
}
var CSS = '.f9{color:var(--tx)}.f9 .pan{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;margin-bottom:12px}' +
 '.f9 h3{color:var(--hd);margin:0 0 6px;font-size:16px}.f9 .nt{color:var(--mu);font-size:13px;line-height:1.45}.f9 .eb{border:1px solid var(--bd);background:#222b4d;color:var(--tx);border-radius:8px;padding:6px 10px;cursor:pointer;margin:3px 4px 3px 0;font:inherit;font-size:14px}' +
 '.f9 .eb.on{background:var(--ac);border-color:var(--ac);color:#fff}.f9 .eb.pr{border-color:var(--hd);font-weight:600}' +
 '.f9 .tx{background:#0f1730;border:1px solid var(--bd);border-radius:8px;padding:8px 10px;margin:6px 0;font-size:15px;line-height:1.5;white-space:pre-line}' +
 '.f9 .rq{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:6px 0}.f9 .rq .l{color:var(--tx)}' +
 '.f9 input[type=text]{font:inherit;font-size:15px;padding:6px 8px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);width:150px}' +
 '.f9 .ok{color:var(--ok);font-weight:600}.f9 .no{color:var(--rv);font-weight:600}.f9 .av{color:#ffd24a}.f9 ol{margin:6px 0;padding-left:22px}.f9 li{margin:4px 0;line-height:1.45}' +
 '.f9 .clock{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;background:var(--card);border:1px solid var(--hd);border-radius:10px;padding:8px 12px;margin-bottom:10px}' +
 '.f9 .clock b{font-size:22px;font-variant-numeric:tabular-nums}.f9 .clock.poco b{color:var(--rv)}.f9 table{border-collapse:collapse;width:100%}.f9 td,.f9 th{border-bottom:1px solid var(--bd);padding:4px 6px;text-align:left;font-size:14px}' +
 '.f9 .tp{margin-top:8px}.f9 .esito{font-size:30px;font-weight:700;color:var(--hd)}.f9 .riq{border:1px solid var(--bd);border-radius:8px;padding:8px;margin-top:6px}.f9 .op{display:block;text-align:left;width:100%}';
function store() { try { return g.localStorage; } catch (e) { return null; } }
function leggi(k, d) { var s = store(); if (!s) return d; try { var v = JSON.parse(s.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
function scrivi(k, v) { var s = store(); if (s) try { s.setItem(k, JSON.stringify(v)); } catch (e) { /* spazio pieno */ } }
var KSIM = 'sito_uni_fis_b9_sim', KSTO = 'sito_uni_fis_b9_storico', DUR = 180;
function mmss(ms) { var s = Math.max(0, Math.round(ms / 1000)), hh = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (hh ? hh + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(ss).padStart(2, '0'); }
function oggi() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function listaPassi(passi) { var ol = h('ol'); passi.forEach(function (s) { ol.appendChild(h('li', { text: s })); }); return ol; }
function esitoTxt(e) { return e.vuota ? 'in bianco' : e.formato ? 'non è un numero' : e.ok ? '✓ giusta' : '✗ sbagliata'; }

function mount(el, opts) {
 opts = opts || {}; el.innerHTML = '';
 var root = h('div', { class: 'f9' }); root.appendChild(h('style', { text: CSS })); el.appendChild(root);
 var corpo = h('div'), n = 0, timer = null; root.appendChild(corpo);
 function report(fam, ok) { if (typeof opts.onResult === 'function') opts.onResult('atlas-b9-' + fam + '-' + (++n), ok); }
 function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
 function vai(t) { stopTimer(); if (t === 'sim') simulazione(); else allena(t); }
 /* i nove tipi, divisi come nel compitino; ognuno ha la sua pagina. Compare solo prima di cominciare: durante la prova spingerebbe l'orologio fuori dallo schermo */
 function tipi() {
  var p = h('div', { class: 'pan' }, [h('h3', { text: 'Oppure un tipo di esercizio alla volta' }), h('div', { class: 'nt', text: 'Senza orologio, con numeri sempre nuovi e la soluzione passo passo.' })]);
  ['Esercizio 1: moto e forze', 'Esercizio 2: energia e quantità di moto', 'Esercizio 3: corpo rigido'].forEach(function (t, i) {
   p.appendChild(h('div', { class: 'tp' }, [h('div', { class: 'nt', text: t })].concat(FAM.filter(function (f) { return f.slot === i; }).map(function (f) { return h('button', { class: 'eb', text: f.titolo, onclick: function () { if (g.App && g.App.openAtlas) g.App.openAtlas('fisica', 'b9', f.id); else vai(f.id); } }); })))); });
  return p;
 }
 function campo(iniziale, cb) { var inp = h('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: 'es. 3,25 o 1,2e3' }); inp.value = iniziale || ''; inp.addEventListener('input', function () { cb(inp.value); }); return inp; }

 /* ---------- allenamento ---------- */
 function allena(fam) {
  corpo.innerHTML = '';
  var q = genera(fam, 1 + Math.floor(Math.random() * 2e9)), box = h('div', { class: 'pan' });
  box.appendChild(h('h3', { text: BYID[fam].titolo }));
  box.appendChild(h('div', { class: 'tx', text: q.testo }));
  q.parti.forEach(function (pt) {
   var v = '', es = h('span'), fatto = false;
   box.appendChild(h('div', { class: 'rq' }, [h('span', { class: 'l', text: '(' + pt.k + ') ' + pt.lab + ' [' + pt.unita + ']' }), campo('', function (x) { v = x; }),
    h('button', { class: 'eb pr', text: 'Verifica', onclick: function () { var e = verifica(pt, v); es.className = e.ok ? 'ok' : e.formato || e.vuota ? 'av' : 'no';
     es.textContent = e.ok ? '✓ Giusto (' + pt.atteso + ')' : e.formato ? 'Scrivi un numero (virgola o punto, anche 1,2e3).' : e.vuota ? 'Scrivi la risposta.' : '✗ No, riprova o guarda la soluzione.';
     if (!e.formato && !e.vuota && !fatto) { fatto = true; report(fam, e.ok); } } }), es]));
  });
  var sol = h('div', { style: 'display:none' }, [h('div', { class: 'nt', text: 'Soluzione passo passo' }), listaPassi(q.passi)]);
  box.appendChild(h('button', { class: 'eb', text: 'Mostra / nascondi soluzione', onclick: function () { sol.style.display = sol.style.display === 'none' ? '' : 'none'; } }));
  box.appendChild(h('button', { class: 'eb pr', text: '🎲 Nuovi numeri', onclick: function () { allena(fam); } }));
  box.appendChild(sol); corpo.appendChild(box);
 }

 /* ---------- simulazione ---------- */
 var st = leggi(KSIM, null), CP = null;
 function salva() { scrivi(KSIM, st); }
 function orologio(label, fine, scaduto) {
  var c = h('div', { class: 'clock' }), b = h('b'); c.appendChild(h('span', { text: label })); c.appendChild(b);
  function tick() { if (!document.body.contains(c)) { stopTimer(); return; } var r = fine - Date.now(); b.textContent = mmss(r); c.classList.toggle('poco', r < 10 * 60000); if (r <= 0) { stopTimer(); scaduto(); } }
  stopTimer(); timer = setInterval(tick, 1000); b.textContent = mmss(fine - Date.now()); return c;
 }
 function nuova(code) { st = { code: code, fase: 'prova', fine: Date.now() + DUR * 60000, r: {} }; salva(); CP = componi(code); prova(); }
 function simulazione() {
  if (st && st.code) { try { CP = componi(st.code); } catch (e) { st = null; }
   if (st && st.fase === 'prova') { if (Date.now() >= st.fine) consegna(); else prova(); return; }
   if (st && st.fase === 'fine') { fine(); return; } }
  inizio();
 }
 function inizio() {
  stopTimer(); corpo.innerHTML = '';
  var p = h('div', { class: 'pan' }); p.appendChild(h('h3', { text: '⏱ Simulazione del 1° compitino' }));
  var ol = h('ol');
  ['3 esercizi in 3 ore, come al compitino vero (12/02/2027): il primo vale 8 punti, il secondo 10, il terzo 12. Ammessi libro e formulario, non raccolte di esercizi svolti.',
   'Lavora su carta. Qui scrivi solo i risultati numerici (tolleranza 1%); i punti di un esercizio si dividono in parti uguali tra le sue domande. All\'esame contano formula e svolgimento: alla consegna confrontali con la soluzione passo passo.',
   'Tutto resta salvato anche se ricarichi la pagina; allo scadere delle 3 ore il compito si consegna da solo.'].forEach(function (s) { ol.appendChild(h('li', { text: s })); });
  p.appendChild(ol);
  var cod = h('input', { type: 'text', placeholder: 'casuale', style: 'width:110px' });
  p.appendChild(h('div', { class: 'rq' }, [h('span', { class: 'nt', text: 'Codice (vuoto = numeri nuovi; un codice già usato rifà lo stesso compitino):' }), cod]));
  p.appendChild(h('button', { class: 'eb pr', text: '▶ Inizia (compitino nuovo)', onclick: function () { var c = parseInt(String(cod.value).replace(/\D/g, ''), 10) || (1 + Math.floor(Math.random() * 99999)); nuova(String(c)); } }));
  Object.keys(VERI).forEach(function (k) { p.appendChild(h('button', { class: 'eb', text: 'Compitino vero: ' + VERI[k].nome.replace('compitino del ', ''), onclick: function () { nuova(k); } })); });
  p.appendChild(h('div', { class: 'nt', text: 'I compitini veri sono proposti con le domande a scelta dei blocchi 1–8 (le stesse che trovi nella scheda Esercizi): svolgili su carta, poi scegli il risultato.' }));
  corpo.appendChild(p); corpo.appendChild(tipi());
  var sto = leggi(KSTO, []);
  if (sto.length) {
   var tb = h('table'); tb.appendChild(h('tr', {}, ['Data', 'Compitino', 'Punti'].map(function (x) { return h('th', { text: x }); })));
   sto.slice().reverse().forEach(function (x) { tb.appendChild(h('tr', {}, [x.d.split('-').reverse().join('/'), x.nome, N.fmt(x.p, 3) + '/30'].map(function (y) { return h('td', { text: String(y) }); }))); });
   corpo.appendChild(h('div', { class: 'pan' }, [h('h3', { text: 'Le tue simulazioni' }), tb]));
  }
 }
 function domandaVera(q, key, sceltaAtt, onSel) {
  var d = h('div', { class: 'riq' }); d.appendChild(h('div', { class: 'tx', text: q ? q.t : 'domanda non trovata' }));
  if (q) { var bs = q.o.map(function (o, j) { var b = h('button', { class: 'eb op' + (sceltaAtt === j ? ' on' : ''), text: o, onclick: function () { bs.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); onSel(j); } }); d.appendChild(b); return b; }); }
  return d;
 }
 function prova() {
  corpo.innerHTML = '';
  corpo.appendChild(orologio(CP.nome, st.fine, consegna));
  if (CP.nota) corpo.appendChild(h('div', { class: 'pan nt', text: CP.nota }));
  CP.esercizi.forEach(function (e, i) {
   var p = h('div', { class: 'pan' }); p.appendChild(h('h3', { text: 'Esercizio ' + (i + 1) + ' (' + CP.punti[i] + ' punti)' }));
   if (CP.vero) e.qs.forEach(function (q, j) { var key = i + '-' + j; p.appendChild(domandaVera(q, key, st.r[key], function (x) { st.r[key] = x; salva(); })); });
   else { p.appendChild(h('div', { class: 'tx', text: e.testo }));
    e.parti.forEach(function (pt) { var key = i + '-' + pt.k; p.appendChild(h('div', { class: 'rq' }, [h('span', { class: 'l', text: '(' + pt.k + ') ' + pt.lab + ' [' + pt.unita + ']' }), campo(st.r[key], function (x) { st.r[key] = x; salva(); })])); }); }
   corpo.appendChild(p);
  });
  corpo.appendChild(h('div', { class: 'pan' }, [h('button', { class: 'eb pr', text: 'Consegna', onclick: function () { if (!g.confirm || g.confirm('Consegnare il compito?')) consegna(); } })]));
  g.scrollTo && g.scrollTo(0, 0);
 }
 function consegna() {
  stopTimer(); if (!st || st.fase !== 'prova') return;
  var cor = correggi(CP, st.r);
  if (!CP.vero) cor.forEach(function (c, i) { report(CP.esercizi[i].fam, c.esiti.every(function (x) { return x.ok; })); });
  var sto = leggi(KSTO, []); sto.push({ d: oggi(), nome: CP.vero ? CP.nome : 'n. ' + CP.code, p: totale(cor) }); scrivi(KSTO, sto.slice(-50));
  st.fase = 'fine'; salva(); fine();
 }
 function fine() {
  stopTimer(); corpo.innerHTML = '';
  var cor = correggi(CP, st.r), tot = totale(cor), top = h('div', { class: 'pan' });
  top.appendChild(h('h3', { text: 'Risultato · ' + CP.nome }));
  top.appendChild(h('div', { class: 'esito', text: N.fmt(tot, 3) + '/30' }));
  top.appendChild(h('div', { class: tot >= 18 ? 'ok' : tot >= 10 ? 'av' : 'no', text: tot >= 18 ? 'Sufficiente (almeno 18).' : tot >= 10 ? 'Sotto il 18, ma almeno 10: col 10 si accede al 2° compitino.' : 'Sotto 10: al 2° compitino non si accederebbe.' }));
  top.appendChild(h('div', { class: 'nt', text: 'Il voto vero dipende anche dallo svolgimento: confrontalo con le soluzioni qui sotto. ' + (CP.vero ? '' : 'Gli esercizi sbagliati hanno rimesso "da rivedere" il loro tipo (scheda Argomenti).') }));
  top.appendChild(h('button', { class: 'eb pr', text: 'Nuova simulazione', onclick: function () { st = null; scrivi(KSIM, null); inizio(); } }));
  var c = st.code; top.appendChild(h('button', { class: 'eb', text: 'Rifai lo stesso', onclick: function () { nuova(c); } }));
  corpo.appendChild(top);
  CP.esercizi.forEach(function (e, i) {
   var box = h('div', { class: 'pan' }); box.appendChild(h('h3', { text: 'Esercizio ' + (i + 1) + ' · ' + N.fmt(cor[i].punti, 3) + '/' + CP.punti[i] + ' punti' }));
   if (CP.vero) e.qs.forEach(function (q, j) { var x = st.r[i + '-' + j], es = cor[i].esiti[j];
    box.appendChild(h('div', { class: 'riq' }, [h('div', { class: 'tx', text: q ? q.t : '' }), h('div', { text: 'Tua: ' + (x === undefined ? '—' : q.o[x]) + ' → ' + esitoTxt(es) }), h('div', { text: 'Risposta: ' + (q && q.a !== null ? q.o[q.a] : '—') }), h('div', { class: 'nt', text: q ? q.f : '' })])); });
   else { box.appendChild(h('div', { class: 'tx', text: e.testo }));
    e.parti.forEach(function (pt, j) { var x = st.r[i + '-' + pt.k]; box.appendChild(h('div', { class: 'rq' }, [h('span', { text: '(' + pt.k + ') ' + pt.lab + ': tua ' + (x || '—') + ' → ' + esitoTxt(cor[i].esiti[j]) + '; risposta ' + pt.atteso })])); });
    box.appendChild(h('div', { class: 'nt', text: 'Soluzione passo passo:' })); box.appendChild(listaPassi(e.passi)); }
   corpo.appendChild(box);
  });
  g.scrollTo && g.scrollTo(0, 0);
 }
 var t0 = opts.tool && (opts.tool === 'sim' || BYID[opts.tool]) ? opts.tool : 'sim';
 vai(t0);
}

var TOOLS = [{ id: 'sim', title: 'Simulazione completa del 1° compitino', units: [] }] // gli esiti della simulazione vanno alle famiglie
.concat(FAM.map(function (f) { return { id: f.id, title: 'Allenamento: ' + f.titolo, units: [f.unit] }; }));
g.AtlasFisB9 = { version: '1.0', tools: TOOLS, mount: mount,
 _core: { rng: rng, FAM: FAM, GEN: GEN, genera: genera, componi: componi, correggi: correggi, totale: totale, verifica: verifica, VERI: VERI, PUNTI: PUNTI, QUOTE: QUOTE,
  urto3dDa: urto3dDa, frenataDa: frenataDa, guidaDa: guidaDa, carrelliDa: carrelliDa, giroDa: giroDa, nubeDa: nubeDa, carrucolaDa: carrucolaDa, cuneoDa: cuneoDa, biliardoDa: biliardoDa, TOOLS: TOOLS } };
if (typeof module !== 'undefined') module.exports = g.AtlasFisB9;
})(typeof window !== 'undefined' ? window : globalThis);
