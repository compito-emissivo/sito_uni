/* Esercizi d'esame con DATI SEMPRE NUOVI · Chimica, Blocco 7.
 * Ogni famiglia riprende un problema dei compiti reali della prof (stesso testo, stesse domande) e cambia solo le quantità
 * che si scelgono in laboratorio (masse, volumi, concentrazioni, corrente). Le costanti fisiche restano quelle del corso
 * o del compito originale (E°, Ka/Kb, K a quella T, Kps, ΔH°f): così i dati sono sempre realistici e coerenti.
 * Le soluzioni sono CALCOLATE qui con formule chiuse; tests/generatori_b7_test.js le confronta con il risolutore generale
 * del Blocco 6 (B6CORE), con gli esercizi svolti dei Blocchi 5–6 sui dati originali e con conti scritti a mano.
 * Costanti: R = 0,08206 L·atm/(mol·K); F = 96485 C/mol; Nernst a 25 °C con 0,0592/n; T(K) = t(°C) + 273,15; Kw = 1,0·10⁻¹⁴;
 * potenziali standard come negli appunti p. 255 (Zn −0,76; Co −0,28; Ni −0,25; Cu +0,34 V); masse atomiche IUPAC.
 * Contratto: window.GenB7 = {FAM:[famiglie], rng(seed), genera(famId, seed|rnd, params?)}; ogni problema generato è
 * {fam, titolo, modello, testo, punti:5, r:[risposte], passi:[righe], dati:{parametri}}. Risposte numeriche {k, lab, v, u, tol}
 * (tol relativa) oppure {abs} (tolleranza assoluta, per pH e fem); {segnoLibero:true} accetta anche il segno opposto
 * ("calore sviluppato"); {alt:[valori]} altri risultati accettati (approssimazione lecita); a scelta {k, lab, scelte:[...], v:indice}. */
(function (g) {
'use strict';
var R = 0.08206, F = 96485, NE = 0.0592, T0 = 273.15;
var AW = { H: 1.008, C: 12.011, O: 15.999, F: 18.998, Na: 22.990, Mg: 24.305, P: 30.974, Cl: 35.45, Ca: 40.078, Fe: 55.845 };
var M = {
 H2O: 2 * AW.H + AW.O, NaCl: AW.Na + AW.Cl, CaCl2: AW.Ca + 2 * AW.Cl, MgF2: AW.Mg + 2 * AW.F, CaF2: AW.Ca + 2 * AW.F,
 Fe2O3: 2 * AW.Fe + 3 * AW.O, C3H8O3: 3 * AW.C + 8 * AW.H + 3 * AW.O
};

/* ---------- numeri: dalla stringa del testo (una sola fonte) al valore, e formattazione all'italiana ---------- */
var SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function val(s) {
 var m = /^(.*)·10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(s), e = 0;
 if (m) { s = m[1]; e = parseInt(m[2].split('').map(function (c) { return c === '⁻' ? '-' : c === '⁺' ? '' : SUPD.indexOf(c); }).join(''), 10); }
 return parseFloat(s.replace(',', '.')) * Math.pow(10, e);
}
function sup(e) { return String(e).split('').map(function (c) { return c === '-' ? '⁻' : SUPD.charAt(+c); }).join(''); }
/* n cifre significative (default 3); notazione scientifica fuori da [1e-3, 1e5) */
function nf(x, n) {
 n = n || 3; if (!isFinite(x)) return String(x); if (x === 0) return '0';
 var a = Math.abs(x), s;
 if (a >= 1e5 || a < 1e-3) {
  var e = Math.floor(Math.log10(a)), mm = x / Math.pow(10, e); s = mm.toFixed(n - 1);
  if (Math.abs(parseFloat(s)) >= 10) { e++; s = (x / Math.pow(10, e)).toFixed(n - 1); }
  return s.replace('.', ',').replace('-', '−') + '·10' + sup(e);
 }
 return x.toFixed(Math.max(0, n - 1 - Math.floor(Math.log10(a)))).replace('.', ',').replace('-', '−');
}
function lg(x) { return Math.log10(x); }
function q2(a, b, c) { return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a); }   // radice positiva

/* ---------- generatore pseudo-casuale con seme (stesso seme = stesso compito) ---------- */
function rng(seed) {
 var a = (seed >>> 0) || 1;
 return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function pick(rnd, arr) { return arr[Math.floor(rnd() * arr.length)]; }

var FAM = [];

/* =========================================================================================
 * 1) PILA CON DUE METALLI (appelli 07/06/2024 n.1, 12/01/2024 n.1, 30/01/2026 n.1)
 * ========================================================================================= */
var MET = { Zn: -0.76, Co: -0.28, Ni: -0.25, Cu: 0.34 };
var ION = { Zn: 'Zn²⁺', Co: 'Co²⁺', Ni: 'Ni²⁺', Cu: 'Cu²⁺' };
var CONC = ['0,010', '0,020', '0,050', '0,10', '0,15', '0,20', '0,25', '0,40', '0,50'];
var VOL = ['0,1', '0,2', '0,25', '0,5', '1'];
var CORR = ['200', '250', '400', '500'];
/* equilibrio a pila scarica fra la semicella che si ossida (A, metallo → A²⁺) e quella che si riduce (C²⁺ → C):
 * [A²⁺]/[C²⁺] = K; z = moli di C²⁺ che passano; [C²⁺] finale = [A²⁺] finale / K (numericamente stabile anche con K enorme) */
function scaricaDue(nA, VA, nC, VC, K) {
 var z = (K * nC / VC - nA / VA) / (1 / VA + K / VC);
 var cA = (nA + z) / VA;
 return { z: z, cA: cA, cC: cA / K };
}
FAM.push({ id: 'pila', unit: 'gen-1', titolo: 'Pila con due metalli', modello: 'come i compiti del 07/06/2024, 12/01/2024 e 30/01/2026 (pila Co/Ni)',
 scegli: function (rnd) {
  var p;
  do {
   var m = Object.keys(MET), a = pick(rnd, m), b;
   do { b = pick(rnd, m); } while (b === a);
   p = { sx: a, csx: pick(rnd, CONC), Vsx: pick(rnd, VOL), dx: b, cdx: pick(rnd, CONC), Vdx: pick(rnd, VOL), modo: rnd() < 0.5 ? 'carica' : 'tempo', I: pick(rnd, CORR) };
  } while (risPila(p).fem < 0.005);
  return p;
 },
 risolvi: function (p) {
  var s = risPila(p), I = val(p.I) / 1000;
  var testo = 'Calcolare la f.e.m. a 25 °C della seguente pila e la polarità: ' + p.sx + ' | ' + ION[p.sx] + ' ' + p.csx + ' M, V₁ = ' + p.Vsx + ' L || ' + ION[p.dx] + ' ' + p.cdx + ' M, V₂ = ' + p.Vdx + ' L | ' + p.dx +
   '. Determinare, inoltre, le concentrazioni nelle due semicelle a pila scarica e ' + (p.modo === 'carica' ? 'la carica erogata.' : 'per quanto tempo può funzionare erogando una corrente costante di ' + p.I + ' mA.') +
   ' (E°: ' + ION[p.sx] + '/' + p.sx + ' = ' + nf(MET[p.sx], 2) + ' V; ' + ION[p.dx] + '/' + p.dx + ' = ' + nf(MET[p.dx], 2) + ' V; usare 0,0592/n.)';
  var t = s.q / I;
  var r = [
   { k: 'a', lab: 'f.e.m. iniziale', v: s.fem, u: 'V', abs: 0.002 },
   { k: 'b', lab: 'Polo positivo (catodo)', scelte: [p.sx + ' (sinistra)', p.dx + ' (destra)'], v: s.catodo === p.sx ? 0 : 1 },
   { k: 'c', lab: '[' + ION[s.anodo] + '] a pila scarica', v: s.fin.cA, u: 'M', tol: 0.02 },
   { k: 'd', lab: '[' + ION[s.catodo] + '] a pila scarica', v: s.fin.cC, u: 'M', tol: 0.03 },
   p.modo === 'carica' ? { k: 'e', lab: 'Carica erogata', v: s.q, u: 'C', tol: 0.02 } : { k: 'e', lab: 'Tempo di funzionamento', v: t, u: 's', tol: 0.02 }
  ];
  var passi = [
   'Nernst per ciascuna semicella (M²⁺ + 2e⁻ → M): E = E° + (0,0592/2)·log[M²⁺].',
   'E(' + p.sx + ') = ' + nf(MET[p.sx], 2) + ' + 0,0296·log ' + p.csx + ' = ' + nf(s.Esx, 4) + ' V; E(' + p.dx + ') = ' + nf(MET[p.dx], 2) + ' + 0,0296·log ' + p.cdx + ' = ' + nf(s.Edx, 4) + ' V.',
   'Catodo (polo +) = semicella a potenziale più alto: <b>' + s.catodo + '</b>; anodo (polo −) = ' + s.anodo + '. f.e.m. = ' + nf(Math.max(s.Esx, s.Edx), 4) + ' − (' + nf(Math.min(s.Esx, s.Edx), 4) + ') = <b>' + nf(s.fem, 3) + ' V</b>.',
   'Reazione: ' + s.anodo + ' + ' + ION[s.catodo] + ' → ' + ION[s.anodo] + ' + ' + s.catodo + ' (n = 2); ΔE° = ' + nf(s.dE0, 2) + ' V ⇒ K = 10^(2·ΔE°/0,0592) = ' + nf(s.K, 3) + '.',
   'A pila scarica la f.e.m. è zero, cioè [' + ION[s.anodo] + ']/[' + ION[s.catodo] + '] = K. Moli iniziali: n(' + ION[s.anodo] + ') = ' + nf(s.nA, 3) + ' in ' + s.VA + ' L, n(' + ION[s.catodo] + ') = ' + nf(s.nC, 3) + ' in ' + s.VC + ' L.',
   'Se passano z mol: (' + nf(s.nA, 3) + ' + z)/' + s.VA + ' = K·(' + nf(s.nC, 3) + ' − z)/' + s.VC + ' ⇒ z = ' + nf(s.fin.z, 4) + ' mol' + (s.K > 1e6 ? ' (K enorme: in pratica tutto il ' + ION[s.catodo] + ' si riduce)' : ' (K non è grande: la reazione NON va a completamento)') + '.',
   'Concentrazioni finali: <b>[' + ION[s.anodo] + '] = ' + nf(s.fin.cA, 3) + ' M</b>, <b>[' + ION[s.catodo] + '] = [' + ION[s.anodo] + ']/K = ' + nf(s.fin.cC, 3) + ' M</b>.',
   'Elettroni scambiati: 2z = ' + nf(2 * s.fin.z, 4) + ' mol ⇒ Q = 2z·F = <b>' + nf(s.q, 4) + ' C</b>' + (p.modo === 'tempo' ? '; t = Q/I = ' + nf(s.q, 4) + '/' + nf(I, 3) + ' A = <b>' + nf(t, 4) + ' s</b> (≈ ' + nf(t / 3600, 3) + ' h).' : '.')
  ];
  return { testo: testo, r: r, passi: passi };
 } });
function risPila(p) {
 var cs = val(p.csx), cd = val(p.cdx), Vs = val(p.Vsx), Vd = val(p.Vdx);
 var Esx = MET[p.sx] + NE / 2 * lg(cs), Edx = MET[p.dx] + NE / 2 * lg(cd);
 var catDx = Edx > Esx, an = catDx ? p.sx : p.dx, cat = catDx ? p.dx : p.sx;
 var nA = catDx ? cs * Vs : cd * Vd, VA = catDx ? Vs : Vd, nC = catDx ? cd * Vd : cs * Vs, VC = catDx ? Vd : Vs;
 var dE0 = MET[cat] - MET[an], K = Math.pow(10, 2 * dE0 / NE), fin = scaricaDue(nA, VA, nC, VC, K);
 return { Esx: Esx, Edx: Edx, fem: Math.abs(Edx - Esx), catodo: cat, anodo: an, nA: nA, nC: nC, VA: catDx ? p.Vsx : p.Vdx, VC: catDx ? p.Vdx : p.Vsx, dE0: dE0, K: K, fin: fin, q: 2 * fin.z * F };
}

/* =========================================================================================
 * 2) PILA A CONCENTRAZIONE (appello 28/06/2024 n.1)
 * ========================================================================================= */
var SALE = { Cu: 'CuSO₄', Ni: 'NiSO₄', Zn: 'ZnSO₄' };
var CONC2 = ['0,010', '0,012', '0,020', '0,050', '0,10', '0,20', '0,25', '0,40', '0,50', '1,0'];
var VOL2 = ['0,10', '0,20', '0,25', '0,50', '1,0'];
FAM.push({ id: 'pconc', unit: 'gen-2', titolo: 'Pila a concentrazione', modello: 'come il compito del 28/06/2024 (Cu | CuSO₄ || CuSO₄ | Cu)',
 scegli: function (rnd) {
  var p;
  do { p = { m: pick(rnd, Object.keys(SALE)), c1: pick(rnd, CONC2), V1: pick(rnd, VOL2), c2: pick(rnd, CONC2), V2: pick(rnd, VOL2) }; } while (Math.abs(lg(val(p.c2) / val(p.c1))) < 0.5);
  return p;
 },
 risolvi: function (p) {
  var c1 = val(p.c1), c2 = val(p.c2), V1 = val(p.V1), V2 = val(p.V2), m = p.m, io = ION[m];
  var fem = NE / 2 * Math.abs(lg(c2 / c1)), dx = c2 > c1, cf = (c1 * V1 + c2 * V2) / (V1 + V2);
  var nCat = dx ? c2 * V2 : c1 * V1, Vcat = dx ? V2 : V1, z = nCat - cf * Vcat, q = 2 * z * F;
  return {
   testo: 'Calcolare la f.e.m. a 25 °C della seguente pila: ' + m + ' | ' + SALE[m] + ' ' + p.c1 + ' M, V = ' + p.V1 + ' L || ' + SALE[m] + ' ' + p.c2 + ' M, V = ' + p.V2 + ' L | ' + m + ', indicarne la polarità e calcolare le concentrazioni degli ioni ' + io + ' a pila scarica e la carica erogata. (Usare 0,0592/n.)',
   r: [
    { k: 'a', lab: 'f.e.m. iniziale', v: fem, u: 'V', abs: 0.002 },
    { k: 'b', lab: 'Polo positivo (catodo)', scelte: ['semicella di sinistra', 'semicella di destra'], v: dx ? 1 : 0 },
    { k: 'c', lab: '[' + io + '] a pila scarica (uguale nelle due semicelle)', v: cf, u: 'M', tol: 0.01 },
    { k: 'd', lab: 'Carica erogata', v: q, u: 'C', tol: 0.02 }
   ],
   passi: [
    'Stesso elettrodo nelle due semicelle: E° si semplifica e f.e.m. = (0,0592/2)·log(c_maggiore/c_minore) = 0,0296·log(' + (dx ? p.c2 + '/' + p.c1 : p.c1 + '/' + p.c2) + ') = <b>' + nf(fem, 3) + ' V</b>.',
    'Catodo (polo +) = semicella più concentrata (<b>' + (dx ? 'destra' : 'sinistra') + '</b>): lì ' + io + ' si riduce e la concentrazione cala; nell\'altra il metallo si ossida e la concentrazione sale.',
    'La pila è scarica quando le concentrazioni sono uguali. Le moli totali di ' + io + ' si conservano: ' + nf(c1 * V1, 3) + ' + ' + nf(c2 * V2, 3) + ' = ' + nf(c1 * V1 + c2 * V2, 3) + ' mol in ' + nf(V1 + V2, 3) + ' L ⇒ <b>[' + io + '] = ' + nf(cf, 3) + ' M</b> in entrambe.',
    'Nel catodo passano da ' + nf(nCat, 3) + ' a ' + nf(cf, 3) + '·' + (dx ? p.V2 : p.V1) + ' = ' + nf(cf * Vcat, 3) + ' mol: si riducono z = ' + nf(z, 3) + ' mol di ' + io + ' ⇒ Q = 2z·F = <b>' + nf(q, 4) + ' C</b>.'
   ] };
 } });

/* =========================================================================================
 * 3) pH DI BASE FORTE + BASE DEBOLE (appelli 07/06/2024 n.4 e 13/09/2024 n.1)
 * ========================================================================================= */
var BASI = [{ nome: 'ammoniaca', f: 'NH₃', Kb: '1,80·10⁻⁵', ione: 'NH₄⁺' }, { nome: 'una base debole, BOH,', f: 'BOH', Kb: '7·10⁻⁴', ione: 'B⁺' }];
var CS = ['1,0·10⁻⁵', '2,20·10⁻⁵', '5,0·10⁻⁵', '1,5·10⁻⁴', '5,0·10⁻⁴', '1,0·10⁻³'];
var CW = ['2,2·10⁻³', '5,0·10⁻³', '0,010', '0,025', '0,050', '0,10'];
var VML = ['20', '40', '50', '60', '90', '100', '110', '150'];
FAM.push({ id: 'ph', unit: 'gen-3', titolo: 'pH di una base forte con una base debole', modello: 'come i compiti del 07/06/2024 (NaOH + BOH) e del 13/09/2024 (NH₃ + NaOH)',
 scegli: function (rnd) { return { b: rnd() < 0.5 ? 0 : 1, cs: pick(rnd, CS), Vs: pick(rnd, VML), cw: pick(rnd, CW), Vw: pick(rnd, VML) }; },
 risolvi: function (p) {
  var B = BASI[p.b], Kb = val(B.Kb), Vs = val(p.Vs), Vw = val(p.Vw), Vt = Vs + Vw, Cs = val(p.cs) * Vs / Vt, Cw = val(p.cw) * Vw / Vt;
  var x = q2(1, Cs + Kb, -Kb * Cw), oh = Cs + x, pH = 14 + lg(oh), xs = Math.sqrt(Kb * Cw);
  var appr = 50 * xs <= Cw;
  return {
   testo: (p.b === 0 ? 'A ' + p.Vw + ' ml di una soluzione ' + p.cw + ' M di ammoniaca (Kb = ' + B.Kb + ') vengono aggiunti ' + p.Vs + ' ml di una soluzione ' + p.cs + ' M di NaOH.' :
    'Si mescolano ' + p.Vs + ' ml di una soluzione ' + p.cs + ' M di NaOH (base forte) con ' + p.Vw + ' ml di una soluzione ' + p.cw + ' M di una base debole, BOH, con Kb = ' + B.Kb + '.') +
    ' Calcolare il pH della soluzione ed il grado di dissociazione della base debole dopo il mescolamento. (Kw = 1,0·10⁻¹⁴; un\'approssimazione X ≪ A è accettabile se X ≤ A/50.)',
   r: [{ k: 'a', lab: 'pH dopo il mescolamento', v: pH, u: '', abs: 0.02 }, { k: 'b', lab: 'Grado di dissociazione α di ' + B.f, v: x / Cw, u: '', tol: 0.02 }],
   passi: [
    'Volume finale ' + nf(Vt, 3) + ' ml. Diluizione: [NaOH] = ' + p.cs + '·' + p.Vs + '/' + nf(Vt, 3) + ' = ' + nf(Cs, 3) + ' M; [' + B.f + '] = ' + p.cw + '·' + p.Vw + '/' + nf(Vt, 3) + ' = ' + nf(Cw, 3) + ' M.',
    B.f + ' + H₂O ⇌ ' + B.ione + ' + OH⁻: con x mol/L dissociate, [OH⁻] = ' + nf(Cs, 3) + ' + x (ione comune) e Kb = x·(' + nf(Cs, 3) + ' + x)/(' + nf(Cw, 3) + ' − x).',
    'Prova senza base forte: x ≈ √(Kb·C) = ' + nf(xs, 3) + ' M; ' + (appr ? '50x ≤ C, quindi C − x ≈ C va bene, ' : '50x > C, quindi x NON è trascurabile rispetto a C, ') + 'e ' + nf(Cs, 3) + ' M di OH⁻ dalla NaOH ' + (Cs <= xs / 50 ? 'è trascurabile' : 'NON è trascurabile') + ' rispetto a x.',
    'Equazione completa: x² + (Cs + Kb)·x − Kb·C = 0 ⇒ x = ' + nf(x, 4) + ' M.',
    '[OH⁻] = ' + nf(Cs, 3) + ' + ' + nf(x, 3) + ' = ' + nf(oh, 4) + ' M ⇒ pOH = ' + (-lg(oh)).toFixed(2).replace('.', ',') + ', <b>pH = ' + pH.toFixed(2).replace('.', ',') + '</b>.',
    '<b>α = x/C = ' + nf(x / Cw, 3) + '</b> (senza NaOH sarebbe ' + nf(q2(1, Kb, -Kb * Cw) / Cw, 3) + ': la base forte fa retrocedere la dissociazione).'
   ] };
 } });

/* =========================================================================================
 * 4) EQUILIBRIO GASSOSO AB ⇌ A + B (appelli 19/07/2024 n.1, 16/11/2024 n.1, 16/02/2024 n.1)
 * "K" in fase gas = costante con le pressioni in atm (convenzione verificata sulle soluzioni della prof, Esercitazione 4).
 * ========================================================================================= */
var RXG = [
 { ab: 'COCl₂', a: 'CO', b: 'Cl₂', K: '4,50·10⁻²', t: '400 °C', T: 400 + T0 },
 { ab: 'COCl₂', a: 'CO', b: 'Cl₂', K: '4,6·10⁻²', t: '395 °C', T: 395 + T0 },
 { ab: 'PCl₅', a: 'PCl₃', b: 'Cl₂', K: '0,307', t: '300 K', T: 300 }
];
var N0 = ['0,10', '0,20', '0,25', '0,40', '0,50', '0,80', '1,00'];
var VG = ['0,75', '1,0', '2,0', '5,0', '10', '15', '20', '30'];
function alfaGas(rx, n0, V) { var a = n0 * R * rx.T / V, K = val(rx.K); return q2(a, K, -K); }
FAM.push({ id: 'gas', unit: 'gen-4', titolo: 'Equilibrio gassoso e grado di dissociazione', modello: 'come i compiti del 19/07/2024 e del 16/11/2024 (fosgene) e del 16/02/2024 (PCl₅)',
 scegli: function (rnd) {
  var p = { rx: Math.floor(rnd() * RXG.length), n0: pick(rnd, N0), V1: pick(rnd, VG) };
  do { p.V2 = pick(rnd, VG); } while (p.V2 === p.V1);
  return p;
 },
 risolvi: function (p) {
  var rx = RXG[p.rx], K = val(rx.K), n0 = val(p.n0), V1 = val(p.V1), V2 = val(p.V2), T = rx.T;
  var a1 = alfaGas(rx, n0, V1), a2 = alfaGas(rx, n0, V2), P1 = n0 * (1 + a1) * R * T / V1, xab = (1 - a1) / (1 + a1);
  return {
   testo: 'La K della reazione: ' + rx.ab + '(g) ⇄ ' + rx.a + '(g) + ' + rx.b + '(g) vale ' + rx.K + ' alla temperatura di ' + rx.t + ' (pressioni in atm). In un recipiente inizialmente vuoto del volume di ' + p.V1 + ' litri vengono introdotte ' + p.n0 + ' moli di ' + rx.ab +
    '. Calcolare il grado di dissociazione di ' + rx.ab + ', la pressione totale e la frazione molare di ' + rx.ab + ' all\'equilibrio. Calcolare il grado di dissociazione se il volume viene portato a ' + p.V2 + ' litri alla stessa temperatura.',
   r: [
    { k: 'a', lab: 'Grado di dissociazione α a ' + p.V1 + ' L', v: a1, u: '', tol: 0.01 },
    { k: 'b', lab: 'Pressione totale a ' + p.V1 + ' L', v: P1, u: 'atm', tol: 0.01 },
    { k: 'c', lab: 'Frazione molare di ' + rx.ab, v: xab, u: '', tol: 0.02 },
    { k: 'd', lab: 'Grado di dissociazione α a ' + p.V2 + ' L', v: a2, u: '', tol: 0.01 }
   ],
   passi: [
    'T = ' + nf(T, 5) + ' K, RT = ' + nf(R * T, 4) + ' L·atm/mol. All\'equilibrio: n(' + rx.ab + ') = n₀(1 − α), n(' + rx.a + ') = n(' + rx.b + ') = n₀α, n totale = n₀(1 + α).',
    'Pressioni parziali p = n·RT/V ⇒ K = p(' + rx.a + ')·p(' + rx.b + ')/p(' + rx.ab + ') = (n₀RT/V)·α²/(1 − α).',
    'A ' + p.V1 + ' L: n₀RT/V = ' + nf(n0 * R * T / V1, 4) + ' atm ⇒ ' + nf(n0 * R * T / V1, 4) + '·α² + K·α − K = 0 ⇒ <b>α = ' + nf(a1, 3) + '</b>.',
    'P totale = n₀(1 + α)·RT/V = <b>' + nf(P1, 3) + ' atm</b>; x(' + rx.ab + ') = (1 − α)/(1 + α) = <b>' + nf(xab, 3) + '</b>.',
    'A ' + p.V2 + ' L: n₀RT/V = ' + nf(n0 * R * T / V2, 4) + ' atm ⇒ <b>α = ' + nf(a2, 3) + '</b> (' + (V2 > V1 ? 'volume maggiore, pressione minore: l\'equilibrio si sposta verso il lato con più moli di gas, α aumenta' : 'volume minore, pressione maggiore: l\'equilibrio si sposta verso il lato con meno moli di gas, α diminuisce') + ', Le Châtelier).'
   ] };
 } });

/* =========================================================================================
 * 5) SOLUBILITÀ CON IONE COMUNE (appelli 16/11/2024 n.4 e 16/02/2024 n.2)
 * ========================================================================================= */
var SALI = [{ f: 'MgF₂', M: M.MgF2, catione: 'Mg²⁺', dato: 's', s: '1,17·10⁻³' }, { f: 'CaF₂', M: M.CaF2, catione: 'Ca²⁺', dato: 'Kps', Kps: '4,00·10⁻¹¹' }];
var CNAF = ['0,020', '0,050', '0,10', '0,15', '0,20', '0,25'];
var VKPS = ['100', '250', '500', '750', '1000'];
/* s' esatta: s'(c + 2s')² = Kps (funzione crescente: bisezione) */
function sIoneComune(Kps, c) { var lo = 0, hi = Math.cbrt(Kps / 4) + 1e-12; for (var i = 0; i < 200; i++) { var m = (lo + hi) / 2; if (m * Math.pow(c + 2 * m, 2) < Kps) lo = m; else hi = m; } return (lo + hi) / 2; }
FAM.push({ id: 'kps', unit: 'gen-5', titolo: 'Solubilità con ione comune', modello: 'come il compito del 16/11/2024 (MgF₂ in NaF); Kps di CaF₂ dal compito del 16/02/2024',
 scegli: function (rnd) { return { s: rnd() < 0.6 ? 0 : 1, c: pick(rnd, CNAF), V: pick(rnd, VKPS) }; },
 risolvi: function (p) {
  var S = SALI[p.s], c = val(p.c), V = val(p.V) / 1000, Kps = S.dato === 's' ? 4 * Math.pow(val(S.s), 3) : val(S.Kps), s0 = Math.cbrt(Kps / 4);
  var s1 = sIoneComune(Kps, c), mass = s1 * V * S.M;
  var r0 = S.dato === 's' ? { k: 'a', lab: 'Prodotto di solubilità Kps', v: Kps, u: '', tol: 0.01 } : { k: 'a', lab: 'Solubilità di ' + S.f + ' in acqua pura', v: s0, u: 'mol/L', tol: 0.01 };
  return {
   testo: S.f + ' è un elettrolita forte poco solubile che in acqua si scioglie secondo la reazione: ' + S.f + '(s) ⇄ ' + S.catione + '(aq) + 2 F⁻(aq). ' +
    (S.dato === 's' ? 'La solubilità in acqua è di ' + S.s + ' moli/litro. Calcolare il prodotto di solubilità e ' : 'Il prodotto di solubilità vale ' + S.Kps + '. Calcolare la solubilità in acqua pura e ') +
    'quanti grammi di ' + S.f + ' si possono al massimo sciogliere in ' + p.V + ' ml di una soluzione ' + p.c + ' M di NaF (elettrolita forte totalmente solubile).',
   r: [r0, { k: 'b', lab: 'Massa massima che si scioglie in ' + p.V + ' ml di NaF ' + p.c + ' M', v: mass, u: 'g', tol: 0.02 }],
   passi: [
    'In acqua pura [' + S.catione + '] = s, [F⁻] = 2s ⇒ Kps = s·(2s)² = 4s³' + (S.dato === 's' ? ' = 4·(' + S.s + ')³ = <b>' + nf(Kps, 3) + '</b>.' : ' ⇒ <b>s = ∛(Kps/4) = ' + nf(s0, 3) + ' mol/L</b>.'),
    'In NaF ' + p.c + ' M: [F⁻] = ' + p.c + ' + 2s′. Poiché s′ ≪ ' + p.c + ': s′ ≈ Kps/' + p.c + '² = ' + nf(Kps / (c * c), 3) + ' M (verifica: 2s′ = ' + nf(2 * Kps / (c * c), 2) + ' ≤ ' + p.c + '/50 ✓; valore esatto ' + nf(s1, 4) + ' M).',
    'M(' + S.f + ') = ' + nf(S.M, 4) + ' g/mol. In ' + p.V + ' ml: ' + nf(s1 * V, 3) + ' mol ⇒ <b>' + nf(mass, 3) + ' g</b> (in acqua pura sarebbero ' + nf(s0 * V * S.M, 3) + ' g: l\'ione comune riduce molto la solubilità).'
   ] };
 } });

/* =========================================================================================
 * 6) STECHIOMETRIA CON LIMITANTE E CALORE: Mg + Fe₂O₃ (appelli 07/06/2024 n.2 e 12/01/2024 n.2)
 * ========================================================================================= */
var MOX = ['800', '1000', '1200', '1500', '1600', '1800', '2000'];
var MMG = ['300', '400', '500', '600', '700', '750', '800', '900', '1000'];
var DHR = 3 * -601.2 - -824;   // kJ per 3 Mg + Fe2O3 → 3 MgO + 2 Fe
FAM.push({ id: 'stech', unit: 'gen-6', titolo: 'Reagente limitante e calore di reazione', modello: 'come i compiti del 07/06/2024 e del 12/01/2024 (Mg + Fe₂O₃)',
 scegli: function (rnd) {
  var p;
  do { p = { mOx: pick(rnd, MOX), mMg: pick(rnd, MMG) }; } while (Math.abs(val(p.mMg) / AW.Mg / 3 - val(p.mOx) / M.Fe2O3) / (val(p.mOx) / M.Fe2O3) < 0.05);
  return p;
 },
 risolvi: function (p) {
  var nOx = val(p.mOx) / M.Fe2O3, nMg = val(p.mMg) / AW.Mg, xi = Math.min(nOx, nMg / 3), limMg = nMg / 3 < nOx, mFe = 2 * xi * AW.Fe, q = -DHR * xi;
  return {
   testo: 'Data la seguente reazione (da bilanciare): Mg(s) + Fe₂O₃(s) → MgO(s) + Fe(s), calcolare la quantità in grammi di Ferro ottenibile facendo reagire ' + p.mOx + ' g di Fe₂O₃ con ' + p.mMg + ' g di Mg. Calcolare inoltre il calore sviluppato da tale reazione sapendo che: ΔH°f(Fe₂O₃) = −824 KJ/mole, ΔH°f(MgO) = −601,2 KJ/mole.',
   r: [
    { k: 'a', lab: 'Reagente limitante', scelte: ['Mg', 'Fe₂O₃'], v: limMg ? 0 : 1 },
    { k: 'b', lab: 'Ferro ottenibile', v: mFe, u: 'g', tol: 0.01 },
    { k: 'c', lab: 'Calore sviluppato', v: q, u: 'kJ', tol: 0.01, segnoLibero: true }
   ],
   passi: [
    'Bilanciata: 3 Mg + Fe₂O₃ → 3 MgO + 2 Fe.',
    'n(Fe₂O₃) = ' + p.mOx + '/' + nf(M.Fe2O3, 5) + ' = ' + nf(nOx, 4) + ' mol; n(Mg) = ' + p.mMg + '/' + nf(AW.Mg, 5) + ' = ' + nf(nMg, 4) + ' mol.',
    'Per consumare tutto l\'ossido servono 3·' + nf(nOx, 4) + ' = ' + nf(3 * nOx, 4) + ' mol di Mg: ' + (limMg ? 'ce ne sono meno, <b>limitante Mg</b>' : 'ce ne sono di più, <b>limitante Fe₂O₃</b>') + '. Moli di reazione ξ = ' + nf(xi, 4) + '.',
    'Ferro: 2ξ = ' + nf(2 * xi, 4) + ' mol × ' + nf(AW.Fe, 5) + ' g/mol = <b>' + nf(mFe, 4) + ' g</b>.',
    'ΔH°r = 3·(−601,2) − (−824) = ' + nf(DHR, 4) + ' kJ (per 3 mol di Mg). Calore sviluppato = ξ·' + nf(-DHR, 4) + ' = <b>' + nf(q, 4) + ' kJ</b> (cioè ΔH = ' + nf(-q, 4) + ' kJ, reazione esotermica).'
   ] };
 } });

/* =========================================================================================
 * 7) LEGGE DI HESS (appelli 16/02/2024 n.4 e 28/06/2024 n.3)
 * ========================================================================================= */
var VPROP = ['5,0', '7,5', '10,0', '12,5', '15,0', '20,0', '25,0'];
var MGLI = ['10', '25', '46', '50', '100', '150'];
FAM.push({ id: 'hess', unit: 'gen-7', titolo: 'Legge di Hess ed entalpie di combustione', modello: 'come i compiti del 16/02/2024 (propano/metano) e del 28/06/2024 (glicerolo)',
 scegli: function (rnd) { return rnd() < 0.5 ? { tipo: 'prop', V: pick(rnd, VPROP) } : { tipo: 'glic', m: pick(rnd, MGLI) }; },
 risolvi: function (p) {
  if (p.tipo === 'prop') {
   var hp = 3 * -394 + 4 * -242 - -103.85, hm = -394 + 2 * -242 - -74.9, V = val(p.V), Vm = V * hp / hm;
   return {
    testo: 'Sapendo i seguenti valori di entalpia: ΔHf°(CO₂) = −394 KJ/mole; ΔHf°(H₂O) = −242 KJ/mole; ΔHf°(C₃H₈) = −103,85 KJ/mole; ΔHf°(CH₄) = −74,9 KJ/mole, calcolare il volume a c.n. di CH₄ la cui combustione produce lo stesso calore sviluppato dalla combustione di ' + p.V + ' litri (a c.n.) di C₃H₈.',
    r: [{ k: 'a', lab: 'ΔH di combustione di C₃H₈ (con segno)', v: hp, u: 'kJ/mol', tol: 0.01 }, { k: 'b', lab: 'ΔH di combustione di CH₄ (con segno)', v: hm, u: 'kJ/mol', tol: 0.01 }, { k: 'c', lab: 'Volume di CH₄ a c.n.', v: Vm, u: 'L', tol: 0.01 }],
    passi: [
     'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O: ΔHc = 3·(−394) + 4·(−242) − (−103,85) = <b>' + nf(hp, 5) + ' kJ/mol</b> (ΔH°f di O₂ = 0).',
     'CH₄ + 2 O₂ → CO₂ + 2 H₂O: ΔHc = −394 + 2·(−242) − (−74,9) = <b>' + nf(hm, 4) + ' kJ/mol</b>.',
     'A c.n. volumi uguali contengono le stesse moli, quindi i calori stanno come V·|ΔHc|: V(CH₄) = ' + p.V + '·' + nf(-hp, 5) + '/' + nf(-hm, 4) + ' = <b>' + nf(Vm, 4) + ' L</b> (le moli: ' + nf(V / 22.414, 3) + ' mol di C₃H₈ con 22,414 L/mol, ma il volume molare si semplifica).'
    ] };
  }
  var hf = 3 * -394 + 4 * -286 - -1655, m = val(p.m), n = m / M.C3H8O3, q = 1655 * n;
  return {
   testo: 'Calcolare l\'entalpia standard di formazione a 25 °C del glicerolo (C₃H₈O₃) liquido, sapendo che: l\'entalpia standard di combustione di C₃H₈O₃(l) è ΔHc° = −1655 KJ/mole; l\'entalpia standard di formazione di CO₂(g) è ΔHf° = −394 KJ/mole; l\'entalpia standard di formazione di H₂O(l) è ΔHf° = −286 KJ/mole. Calcolare inoltre il calore sviluppato dalla combustione completa di ' + p.m + ' g di glicerolo.',
   r: [{ k: 'a', lab: 'ΔH°f del glicerolo (con segno)', v: hf, u: 'kJ/mol', tol: 0.01 }, { k: 'b', lab: 'Calore sviluppato da ' + p.m + ' g', v: q, u: 'kJ', tol: 0.01, segnoLibero: true }],
   passi: [
    'Combustione: C₃H₈O₃(l) + 7/2 O₂ → 3 CO₂(g) + 4 H₂O(l), ΔHc = 3·ΔHf(CO₂) + 4·ΔHf(H₂O) − ΔHf(glicerolo).',
    'ΔHf(glicerolo) = 3·(−394) + 4·(−286) − (−1655) = <b>' + nf(hf, 4) + ' kJ/mol</b>.',
    'M(C₃H₈O₃) = ' + nf(M.C3H8O3, 5) + ' g/mol ⇒ n = ' + p.m + '/' + nf(M.C3H8O3, 5) + ' = ' + nf(n, 4) + ' mol ⇒ calore sviluppato = ' + nf(n, 4) + '·1655 = <b>' + nf(q, 4) + ' kJ</b>.'
   ] };
 } });

/* =========================================================================================
 * 8) ABBASSAMENTO DELLA TENSIONE DI VAPORE (appello 30/01/2026 n.4)
 * ========================================================================================= */
var MW = ['100', '150', '200', '250', '500'];
var MNACL = ['2,0', '3,0', '4,0', '5,0', '6,0', '8,0', '10,0', '12,0'];
var P0 = 4.620;
FAM.push({ id: 'raoult', unit: 'gen-8', titolo: 'Tensione di vapore di una soluzione (Raoult)', modello: 'come il compito del 30/01/2026 (NaCl in acqua, P° = 4,620 torr)',
 scegli: function (rnd) {
  var p;
  do { var mw = pick(rnd, MW), ms = pick(rnd, MNACL), nw = val(mw) / M.H2O, np = 2 * val(ms) / M.NaCl; p = { mw: mw, P: (P0 * nw / (nw + np)).toFixed(3).replace('.', ',') }; } while (P0 - val(p.P) < 0.03);
  return p;
 },
 risolvi: function (p) {
  var mw = val(p.mw), P = val(p.P), nw = mw / M.H2O, npart = nw * (P0 - P) / P, nNa = npart / 2, g1 = nNa * M.NaCl;
  var gApp = nw * (P0 - P) / P0 / 2 * M.NaCl;   // approssimazione diluita, accettata anch'essa
  var perG = { NaCl: 2 / M.NaCl, CaCl2: 3 / M.CaCl2 }, scelta = perG.CaCl2 > perG.NaCl ? 0 : perG.CaCl2 < perG.NaCl ? 1 : 2;
  return {
   testo: 'Una soluzione acquosa viene preparata sciogliendo una certa quantità di NaCl, soluto non volatile, in ' + p.mw + ' g di acqua. Alla temperatura considerata, la pressione di vapore della soluzione risulta pari a ' + p.P + ' torr, mentre la pressione di vapore dell\'acqua pura alla stessa temperatura è 4,620 torr. Assumendo che il NaCl sia completamente dissociato, determinare la massa (in grammi) di NaCl presente nella soluzione. Successivamente, si consideri l\'aggiunta alla stessa quantità di acqua pura di una massa, uguale a quella trovata, di CaCl₂, anch\'esso completamente dissociato. In questo caso, la pressione di vapore dell\'acqua risulterebbe più o meno ridotta rispetto al caso del NaCl?',
   r: [{ k: 'a', lab: 'Massa di NaCl', v: g1, u: 'g', tol: 0.02, alt: [gApp] }, { k: 'b', lab: 'Con la stessa massa di CaCl₂ la pressione di vapore è', scelte: ['più ridotta', 'meno ridotta', 'ridotta allo stesso modo'], v: scelta }],
   passi: [
    'Raoult: P = x(H₂O)·P° ⇒ x(H₂O) = ' + p.P + '/4,620 = ' + nf(P / P0, 5) + '.',
    'n(H₂O) = ' + p.mw + '/' + nf(M.H2O, 5) + ' = ' + nf(nw, 4) + ' mol. Particelle di soluto: n_p = n(H₂O)·(P° − P)/P = ' + nf(nw, 4) + '·' + nf(P0 - P, 3) + '/' + p.P + ' = ' + nf(npart, 4) + ' mol.',
    'NaCl → Na⁺ + Cl⁻ (i = 2): n(NaCl) = ' + nf(nNa, 4) + ' mol ⇒ <b>m = ' + nf(nNa, 4) + '·' + nf(M.NaCl, 4) + ' = ' + nf(g1, 3) + ' g</b> (con l\'approssimazione diluita (P° − P)/P° = x_soluto si ottiene ' + nf(gApp, 3) + ' g: il sito accetta entrambi).',
    'Stessa massa di CaCl₂ (i = 3, M = ' + nf(M.CaCl2, 5) + '): particelle per grammo ' + nf(perG.CaCl2, 3) + ' contro ' + nf(perG.NaCl, 3) + ' di NaCl. Meno particelle ⇒ abbassamento minore: la pressione di vapore risulta <b>' + ['più ridotta', 'meno ridotta', 'ridotta allo stesso modo'][scelta] + '</b>.'
   ] };
 } });

/* ---------- interfaccia comune ---------- */
var BYID = {}; FAM.forEach(function (f) { BYID[f.id] = f; });
/* genera(famId, seme o funzione rnd, parametri facoltativi) */
function genera(famId, seme, params) {
 var f = BYID[famId]; if (!f) throw new Error('famiglia sconosciuta: ' + famId);
 var rnd = typeof seme === 'function' ? seme : rng(seme);
 var p = params || f.scegli(rnd), s = f.risolvi(p);
 return { fam: f.id, unit: f.unit, titolo: f.titolo, modello: f.modello, testo: s.testo, punti: 5, r: s.r, passi: s.passi, dati: p };
}
g.GenB7 = { version: '1.0', FAM: FAM, BYID: BYID, genera: genera, rng: rng, pick: pick, nf: nf, val: val,
 _int: { risPila: risPila, scaricaDue: scaricaDue, alfaGas: alfaGas, sIoneComune: sIoneComune, MET: MET, RXG: RXG, BASI: BASI, SALI: SALI, M: M, AW: AW, DHR: DHR, P0: P0 } };
})(typeof window !== 'undefined' ? window : globalThis);
