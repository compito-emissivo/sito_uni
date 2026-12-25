/* Laboratorio "Soluzioni che si mescolano" del Blocco 3: ioni, equazioni nette e spettatori scritti qui a mano dalle slide 9 (p. 13 e 53–67),
 * soluzione versata goccia per goccia facendo reagire quello che si può, carica e massa controllate a ogni passo, domande rilette dal loro testo. */
global.window = undefined;
var C = require('../materie/chimica/b3/lab_ioniche.js')._core;
var ok = 0, no = 0; function t(c, m) { if (c) ok++; else { no++; if (no < 25) console.log('NO: ' + m); } } function eq(a, b, m) { t(a === b, m + ': ' + a + ' ≠ ' + b); }
function vic(a, b, m, r) { t(Math.abs(a - b) <= (r || 1e-9) * Math.max(Math.abs(b), 1e-12), m + ': ' + a + ' ≠ ' + b); }
var PULITO = /undefined|NaN(?!O)|null|Infinity/;

/* ---------- formule, masse e ioni, da capo ---------- */
var GIU = '₀₁₂₃₄₅₆₇₈₉', SU = '⁰¹²³⁴⁵⁶⁷⁸⁹', MASSE = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.990, Mg: 24.305, Al: 26.982, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078, Fe: 55.845, Cu: 63.546, Zn: 65.38, Ag: 107.87, I: 126.90, Ba: 137.33, Pb: 207.2 };
/* "SO₄²⁻" → "SO4^2-", "BaSO₄(s)" → "BaSO4" */
function piana(f) { return f.replace(/\((s|g|l)\)$/, '').replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])/, function (m, a, b) { return '^' + a.replace(/./g, function (c) { return SU.indexOf(c); }) + (b === '⁺' ? '+' : '-'); }).replace(/[₀-₉]/g, function (c) { return GIU.indexOf(c); }); }
function conta(f) { f = f.replace(/\^.*$/, '').replace(/\(([^()]+)\)(\d+)/g, function (x, d, n) { var s = ''; while (n--) s += d; return s; }); var o = {}, re = /([A-Z][a-z]?)(\d*)/g, k; while ((k = re.exec(f))) o[k[1]] = (o[k[1]] || 0) + (k[2] ? +k[2] : 1); return o; }
function M(f) { var c = conta(f), s = 0, e; for (e in c) s += c[e] * MASSE[e]; return s; }
var CAR = { 'Ba^2+': 2, 'Ca^2+': 2, 'Pb^2+': 2, 'Fe^2+': 2, 'Na^+': 1, 'K^+': 1, 'Ag^+': 1, 'H^+': 1, 'Cl^-': -1, 'I^-': -1, 'NO3^-': -1, 'OH^-': -1, 'SO4^2-': -2, 'CO3^2-': -2 };
var IONI = { BaCl2: { 'Ba^2+': 1, 'Cl^-': 2 }, Na2SO4: { 'Na^+': 2, 'SO4^2-': 1 }, NaCl: { 'Na^+': 1, 'Cl^-': 1 }, AgNO3: { 'Ag^+': 1, 'NO3^-': 1 }, NaNO3: { 'Na^+': 1, 'NO3^-': 1 }, 'Pb(NO3)2': { 'Pb^2+': 1, 'NO3^-': 2 }, KI: { 'K^+': 1, 'I^-': 1 }, KNO3: { 'K^+': 1, 'NO3^-': 1 }, KCl: { 'K^+': 1, 'Cl^-': 1 }, HNO3: { 'H^+': 1, 'NO3^-': 1 }, HCl: { 'H^+': 1, 'Cl^-': 1 }, H2SO4: { 'H^+': 2, 'SO4^2-': 1 }, NaOH: { 'Na^+': 1, 'OH^-': 1 }, 'Ca(OH)2': { 'Ca^2+': 1, 'OH^-': 2 }, Na2CO3: { 'Na^+': 2, 'CO3^2-': 1 }, CaCl2: { 'Ca^2+': 1, 'Cl^-': 2 }, FeCl2: { 'Fe^2+': 1, 'Cl^-': 2 } };
/* id → molecolare, netta, spettatori, che cosa succede: scritti a mano */
var VERE = {
 'P3.9': ['BaCl₂ + Na₂SO₄ → BaSO₄(s) + 2 NaCl', 'Ba²⁺ + SO₄²⁻ → BaSO₄(s)', 'Cl^- Na^+', 'solido'], 'r-ag': ['AgNO₃ + NaCl → AgCl(s) + NaNO₃', 'Ag⁺ + Cl⁻ → AgCl(s)', 'NO3^- Na^+', 'solido'],
 'r-pb': ['Pb(NO₃)₂ + 2 KI → PbI₂(s) + 2 KNO₃', 'Pb²⁺ + 2 I⁻ → PbI₂(s)', 'K^+ NO3^-', 'solido'], 'r-ba': ['BaCl₂ + H₂SO₄ → BaSO₄(s) + 2 HCl', 'Ba²⁺ + SO₄²⁻ → BaSO₄(s)', 'Cl^- H^+', 'solido'],
 'r-ca': ['Ca(OH)₂ + Na₂CO₃ → CaCO₃(s) + 2 NaOH', 'Ca²⁺ + CO₃²⁻ → CaCO₃(s)', 'Na^+ OH^-', 'solido'], 'r-hno': ['HNO₃ + NaOH → NaNO₃ + H₂O(l)', 'H⁺ + OH⁻ → H₂O(l)', 'NO3^- Na^+', 'acqua'],
 'r-hcl': ['Ca(OH)₂ + 2 HCl → CaCl₂ + 2 H₂O(l)', 'H⁺ + OH⁻ → H₂O(l)', 'Ca^2+ Cl^-', 'acqua'], 'r-co2': ['CaCO₃(s) + 2 HCl → CaCl₂ + CO₂(g) + H₂O(l)', 'CaCO₃(s) + 2 H⁺ → Ca²⁺ + CO₂(g) + H₂O(l)', 'Cl^-', 'gas'],
 'r-h2s': ['FeS(s) + 2 HCl → FeCl₂ + H₂S(g)', 'FeS(s) + 2 H⁺ → Fe²⁺ + H₂S(g)', 'Cl^-', 'gas'], 'r-no': ['NaCl + KNO₃ → NaNO₃ + KCl', '', 'Cl^- K^+ NO3^- Na^+', 'niente'] };
function n(s) { return +s.replace(',', '.'); }
/* "Pb²⁺ + 2 I⁻ → PbI₂(s)" → [{f: n}, {f: n}] */
function leggi(s) { return s.split(' → ').map(function (l) { var o = {}; l.split(' + ').forEach(function (w) { var m = /^(?:(\d+) )?(.+)$/.exec(w); o[piana(m[2])] = (o[piana(m[2])] || 0) + (m[1] ? +m[1] : 1); }); return o; }); }
function somma(l, f) { var o = {}; Object.keys(l).forEach(function (k) { var z = f(k); Object.keys(z).forEach(function (e) { o[e] = (o[e] || 0) + z[e] * l[k]; }); }); return o; }
function uguali(a, b) { return Object.keys(a).every(function (k) { return a[k] === (b[k] || 0); }) && Object.keys(b).every(function (k) { return b[k] === (a[k] || 0); }); }
function carica(l) { return Object.keys(l).reduce(function (s, k) { return s + (CAR[k] || 0) * l[k]; }, 0); }
function bilanciata(s, m) { var L = leggi(s); t(uguali(somma(L[0], conta), somma(L[1], conta)), m + ' atomi: ' + s); eq(carica(L[0]), carica(L[1]), m + ' carica: ' + s); return L; }

/* ---------- 1. ioni ed equazioni ---------- */
eq(Object.keys(C.SALI).sort().join(), Object.keys(IONI).sort().join(), 'stessi sali');
Object.keys(C.SALI).forEach(function (f) { var o = {}, a = {}; C.SALI[f].forEach(function (z) { o[z[0]] = z[1]; eq(C.carica(z[0]), CAR[z[0]], 'carica di ' + z[0]); }); t(uguali(o, IONI[f]), f + ' si separa bene'); eq(carica(o), 0, f + ' neutro'); a = somma(o, conta); t(uguali(a, conta(f)), f + ' stessi atomi'); });
eq(C.REA.length, 10, 'dieci miscele'); eq(C.REA.map(function (q) { return q.id; }).sort().join(), Object.keys(VERE).sort().join(), 'stesse miscele');
C.REA.forEach(function (q) {
 var V = VERE[q.id], L = bilanciata(V[0], q.id), tutto = {}; eq(C.molecolare(q), V[0], q.id + ' molecolare'); eq(C.scrivi(q.net), V[1], q.id + ' netta'); eq(q.spe.slice().sort().join(' '), V[2], q.id + ' spettatori'); eq(q.che, V[3], q.id + ' che cosa succede');
 /* ionica completa: ogni sale sciolto diviso in ioni con i coefficienti della molecolare */
 [0, 1].forEach(function (k) { tutto = {}; Object.keys(L[k]).forEach(function (f) { var z = IONI[f] || {}; if (!IONI[f]) z[f] = 1; Object.keys(z).forEach(function (i) { tutto[i] = (tutto[i] || 0) + z[i] * L[k][f]; }); }); var w = {}; q.ion[k ? 'p' : 'r'].forEach(function (x) { w[x[1]] = x[0]; }); t(uguali(tutto, w), q.id + ' ionica, lato ' + k + ': ' + JSON.stringify(w)); }); bilanciata(C.scrivi(q.ion), q.id + ' ionica'); if (V[1]) bilanciata(V[1], q.id + ' netta');
 /* cancellare a mano, uno alla volta e in qualunque ordine, porta alla stessa netta */
 var R = C.togli(q.ion, q.spe.slice().reverse()); if (V[1]) eq(C.scrivi({ r: R.r.map(function (x) { return [x[0] / R.div, x[1]]; }).sort(function (a, b) { return q.net.r.map(function (z) { return z[1]; }).indexOf(a[1]) - q.net.r.map(function (z) { return z[1]; }).indexOf(b[1]); }), p: R.p.map(function (x) { return [x[0] / R.div, x[1]]; }) }), V[1], q.id + ' cancellando'); else eq(R.r.length + R.p.length, 0, q.id + ' non resta niente'); eq(R.div, q.id === 'r-hcl' ? 2 : 1, q.id + ' da dividere');
 var mezzo = C.togli(q.ion, []); eq(C.scrivi(mezzo), C.scrivi(q.ion), q.id + ' senza cancellare niente');
});

/* ---------- 2. versare: goccia per goccia ---------- */
/* fa reagire una formula alla volta con la molecolare scritta a mano */
function goccia(q, nA, nB, V) {
 var L = leggi(VERE[q.id][0]), a = L[0][q.A], b = L[0][q.B], x = VERE[q.id][3] === 'niente' ? 0 : Math.min(nA / a, nB / b), S = {}, f; function metti(f, k) { S[f] = (S[f] || 0) + k; } metti(q.A, nA - a * x); metti(q.B, nB - b * x); for (f in L[1]) metti(f, L[1][f] * x); if (VERE[q.id][3] === 'niente') { metti(q.A, 0); }
 var I = {}; Object.keys(S).forEach(function (f) { if (IONI[f]) Object.keys(IONI[f]).forEach(function (i) { I[i] = (I[i] || 0) + IONI[f][i] * S[f]; }); else I[f] = (I[f] || 0) + S[f]; }); return I;
}
C.REA.forEach(function (q) {
 var nA0 = q.solA ? 1000 * q.mA / M(q.A) : q.VA * q.CA; vic(q.nA, nA0, q.id + ' mmol di A', 2e-4);
 for (var k = 0; k <= 60; k++) {
  var v = q.Vm * k / 60, S = C.stato(q, v), I = goccia(q, q.nA, q.CB * v), Q = 0, m = 0; vic(S.V, q.VA + v, q.id + ' volume');
  q.ioni.forEach(function (f) { t(Math.abs(S.n[f] - (I[f] || 0)) < 1e-7 * (1 + q.nA), q.id + ' ' + f + ' a ' + v + ' mL: ' + S.n[f] + ' ≠ ' + I[f]); vic(S.c[f] * S.V, S.n[f], 'concentrazione'); Q += CAR[f] * S.n[f]; m += S.n[f] * M(f); t(S.n[f] >= 0, 'mai negativo'); }); t(Math.abs(Q) < 1e-6, q.id + ' soluzione neutra a ' + v + ': ' + Q);
  if (q.esce) { vic(S.esce, I[q.esce] || 0, q.id + ' esce a ' + v, 1e-7); if (q.che !== 'acqua') vic(S.massa, (I[q.esce] || 0) * M(q.esce) / 1000, q.id + ' massa a ' + v, 3e-4); }
  /* la massa si conserva: ioni + solido + gas + acqua = quello che si è messo */
  m += (S.restaA || 0) * M(q.A) * (q.solA ? 1 : 0); ['BaSO4', 'AgCl', 'PbI2', 'CaCO3', 'H2O', 'CO2', 'H2S'].forEach(function (f) { if (I[f] && !(q.solA && f === q.A)) m += I[f] * M(f); }); t(Math.abs(m - q.nA * M(q.A) - q.CB * v * M(q.B)) < 1e-3 * (1 + q.nA * M(q.A)), q.id + ' massa a ' + v + ': ' + m + ' ≠ ' + (q.nA * M(q.A) + q.CB * v * M(q.B)));
  /* palline: con pezzi interi il disegno dice la stessa cosa */
  var u = 0.05, P = C.pezzi(q, u, q.nA, q.CB * v); q.ioni.forEach(function (f) { t(Math.abs(P.n[f] * u - S.n[f]) <= 3.01 * u, q.id + ' palline di ' + f + ' a ' + v + ': ' + P.n[f] * u + ' e ' + S.n[f]); t(P.n[f] >= 0 && P.n[f] % 1 === 0, 'palline intere'); }); eq(q.ioni.reduce(function (s, f) { return s + CAR[f] * P.n[f]; }, 0), 0, q.id + ' palline neutre a ' + v);
 }
 if (q.che !== 'niente') { var E = C.stato(q, C.stato(q, 1).veq); eq(E.finito, 'AB', q.id + ' finiscono insieme'); q.net.r.forEach(function (x) { if (CAR[x[1]]) t(E.n[x[1]] < 1e-6, q.id + ' ' + x[1] + ' finito'); }); eq(C.stato(q, C.stato(q, 1).veq * 0.9).finito, 'B', q.id + ' prima finisce quello che si versa'); eq(C.stato(q, C.stato(q, 1).veq * 1.1).finito, 'A', q.id + ' poi finisce quello nel becher'); }
});
/* problema 3.9: 50,0 mL di BaCl₂ 0,200 M e 30,0 mL di Na₂SO₄ 0,300 M */
var S9 = C.stato(C.rea('P3.9'), 30); vic(S9.massa, 2.10, 'P3.9 b', 0.002); vic(S9.c['Ba^2+'], 0.0125, 'P3.9 c, Ba²⁺'); vic(S9.c['Cl^-'], 0.25, 'P3.9 c, Cl⁻'); vic(S9.c['Na^+'], 0.225, 'P3.9 c, Na⁺'); eq(S9.n['SO4^2-'], 0, 'P3.9 c, SO₄²⁻'); eq(S9.finito, 'B', 'P3.9 limitante Na₂SO₄');
/* slide 9, p. 67: 15,5 g di Na₂CO₃ danno 14,6 g di CaCO₃ */
var q7 = C.rea('r-ca'), S7 = C.stato(q7, 15.5 / M('Na2CO3') * 1000 / q7.CB, { nA: 1e6 }); vic(S7.massa, 14.6, 'slide 9 p. 67', 0.004);

/* ---------- 3. passaggi ---------- */
C.REA.forEach(function (q) { [0, q.VB, q.Vm, C.stato(q, 1).veq].forEach(function (v) {
 var T = C.metodo(q, v).join(' ').replace(/<\/?b>/g, ''); t(!PULITO.test(T), T); if (q.che !== 'niente') t(T.indexOf(VERE[q.id][1]) > 0, q.id + ' netta nei passaggi'); else t(/non succede niente/.test(T), T);
 (T.match(/[\d,]+(?: g| mL| M| mmol)?(?: di [A-Z][^ ]*)?(?: ?[÷·\/+] ?[\d,]+(?: M)?)+ = [\d,]+/g) || []).forEach(function (w) { var z = w.replace(/ di \S+/, '').replace(/ (?:g|mL|M|mmol)\b/g, '').split(' = '), x = Function('return ' + z[0].replace(/,/g, '.').replace(/·/g, '*').replace(/÷/g, '/'))(), y = n(z[1]); if (/÷/.test(z[0]) && !/ L/.test(w)) x *= 1000; if (/ di [A-Z]/.test(w)) x /= 1000; t(Math.abs(x - y) <= 6e-3 * Math.max(y, 1e-9), q.id + ' conto "' + w + '" fa ' + x); });
}); });

/* ---------- 4. tipi di reazione ---------- */
eq(C.ESE.length, 10, 'dieci esempi');
function tipoVero(r, p) { function solo(f) { return Object.keys(conta(f)).length === 1; } if (r.length === 1) return 'decomposizione'; if (p.length === 1) return 'sintesi'; return r.some(solo) && p.some(solo) ? 'semplice' : 'doppio'; }
C.ESE.forEach(function (x) {
 var L = bilanciata(C.eqTipo(x), 'tipi ' + x.id), P = C.PZ[x.tipo], c = C.COSA[x.id]; eq(x.tipo, tipoVero(x.r, x.p), x.id + ' tipo'); eq(P.length, c.length, x.id + ' pezzi'); t(!!L, '');
 /* i pezzi messi insieme danno gli elementi di ogni sostanza, prima e dopo */
 [[2, x.r, 0], [3, x.p, 2]].forEach(function (k) { k[1].forEach(function (f, i) { var e = {}; P.forEach(function (p, j) { if (p[k[0]][0] === k[2] + i) Object.keys(conta(c[j])).forEach(function (w) { e[w] = 1; }); }); eq(Object.keys(e).sort().join(), Object.keys(conta(f)).sort().join(), x.id + ' ' + f + ' è fatto dei pezzi giusti'); }); });
});

/* ---------- 5. domande rilette dal testo ---------- */
var seme = 25122026; function rnd() { seme |= 0; seme = seme + 0x6D2B79F5 | 0; var x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }
function chi(A, Bb) { return Object.keys(VERE).filter(function (k) { var L = leggi(VERE[k][0]); return L[0][piana(A)] && L[0][piana(Bb)]; })[0]; }
var posti = {}, quanti = {};
for (var i = 0; i < 10500; i++) {
 var tipo = C.TIPI[i % C.TIPI.length], q = C.domanda(rnd, tipo), T = q.testo.replace(/<\/?b>/g, ''), sp = q.spiega.replace(/<\/?b>/g, ''), m, k, V, W, D, I, w; eq(q.tipo, tipo, 'tipo'); quanti[tipo] = (quanti[tipo] || 0) + 1; t(!PULITO.test(T + sp + JSON.stringify(q.opzioni || '')), tipo + ': ' + T + ' | ' + sp);
 if (q.opzioni) { V = q.opzioni.map(function (o) { return o[1]; }); eq(V.filter(function (v, j) { return V.indexOf(v) === j; }).length, V.length, tipo + ' opzioni ripetute: ' + V.join(' | ')); w = q.opzioni.map(function (o) { return o[0]; }).indexOf(q.giusta); t(w >= 0, tipo + ' la giusta c’è'); posti[tipo] = posti[tipo] || {}; posti[tipo][w] = (posti[tipo][w] || 0) + 1; }
 if (tipo === 'tipo') { m = /è (.*)\?$/.exec(T); W = m[1].split(' → ').map(function (l) { return l.split(' + ').map(function (x) { return piana(x.replace(/^\d+ /, '')); }); }); eq(q.giusta, tipoVero(W[0], W[1]), T); bilanciata(m[1], 'domanda'); continue; }
 m = /(?:soluzione|mL) di ([A-Z][^ ,]*)(?: [\d,]+ M)? e (?:una|[\d,]+ mL) di ([A-Z][^ ,.]*)/.exec(T) || /^Su (\S+) solido si versa una soluzione di ([^ ,.]+)/.exec(T); t(!!m, 'sostanze: ' + T); if (!m) continue; k = chi(m[1], m[2]); W = VERE[k]; t(!!k, 'conosco ' + m[1] + ' + ' + m[2]);
 if (tipo === 'netta') { t(W[3] !== 'niente', T); eq(q.giusta, W[1], T); V = q.opzioni.filter(function (o) { return o[1] === W[1]; }); eq(V.length, 1, 'una sola netta'); t(q.opzioni.length >= 4, 'almeno quattro: ' + T); m = /\((?:precipita|si libera) (\S+)\)/.exec(T); if (m) t(!!leggi(W[1])[1][piana(m[1])], T); else t(/si forma acqua/.test(T) && W[3] === 'acqua', T);
  /* le altre sono sbagliate davvero: o contengono spettatori o non sono bilanciate o non sono questa reazione */ q.opzioni.forEach(function (o) { if (o[1] === W[1]) return; var L = leggi(o[1]), lib = W[2].split(' '); t(lib.some(function (f) { return L[0][f] || L[1][f]; }) || !uguali(somma(L[0], conta), somma(L[1], conta)) || /^[A-Z][^⁺⁻]*$/.test(o[1].split(' → ')[0]), 'sbagliata davvero: ' + o[1]); }); }
 if (tipo === 'spettatori') { eq(q.giusta, W[2], T); q.opzioni.forEach(function (o) { if (o[0] === 'nessuno') return; eq(o[1].split(' e ').map(piana).sort().join(' '), o[0], 'etichetta ' + o[1]); }); }
 if (tipo === 'che') { eq(q.giusta, W[3], T); eq(q.opzioni.length, 4, 'quattro'); if (W[1]) t(sp.indexOf(W[1]) >= 0, sp); }
 if (tipo === 'massa' || tipo === 'conc' || tipo === 'finisce') {
  D = /mescolano ([\d,]+) mL di (\S+) ([\d,]+) M e ([\d,]+) mL di (\S+) ([\d,]+) M/.exec(T); t(!!D, 'dati: ' + T); var nA = n(D[1]) * n(D[3]), nB = n(D[4]) * n(D[6]), Vt = n(D[1]) + n(D[4]); I = goccia({ id: k, A: piana(D[2]), B: piana(D[5]) }, nA, nB);
  if (tipo === 'massa') { m = /grammi di (\S+) precipitano\? \(M = ([\d,]+) g/.exec(T); vic(n(m[2]), M(piana(m[1])), 'M in ' + T, 6e-4); vic(q.numero, I[piana(m[1])] * n(m[2]) / 1000, T, 2e-3); t(q.numero > 0.004, 'massa che si può pesare: ' + T); w = /= ([\d,]+) g\.$/.exec(sp); t(!!w && Math.abs(n(w[1]) - q.numero) <= 6e-3 * q.numero, 'fine della spiegazione: ' + sp); }
  if (tipo === 'conc') { m = /finale di (\S+)\?$/.exec(T); vic(q.numero, I[piana(m[1])] / Vt, T, 1e-6); eq(/è uno spettatore/.test(sp), W[2].split(' ').indexOf(piana(m[1])) >= 0, sp); w = /= ([\d,]+) mol\/L\.$/.exec(sp); t(!!w && Math.abs(n(w[1]) - q.numero) <= 6e-3 * q.numero, 'fine della spiegazione: ' + sp); eq(/non si scioglie/.test(T), W[3] === 'solido', T); }
  if (tipo === 'finisce') { V = q.opzioni.filter(function (o) { return !(I[o[0]] > 1e-9); }); eq(V.length, 1, 'uno solo finito: ' + T); if (V[0]) eq(V[0][0], q.giusta, T); }
 }
}
Object.keys(posti).forEach(function (k) { var p = Object.keys(posti[k]), f = k === 'che' || k === 'tipo'; if (f) t(p.length >= 4, k + ': escono tutte le risposte ' + JSON.stringify(posti[k])); else t(p.every(function (j) { return posti[k][j] < quanti[k] * 0.45; }), k + ': posizione della giusta ' + JSON.stringify(posti[k])); });

console.log('lab_ioniche_b3: ' + ok + ' OK, ' + no + ' errori'); if (no) process.exit(1);
