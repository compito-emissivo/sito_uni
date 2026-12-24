/* Laboratorio di solubilità e precipitazione (Blocco 6): tre esperimenti nello stesso becher.
 *  - "sciogli": un sale poco solubile in acqua, con ione comune, aggiungendo acqua o altro solido;
 *  - "mescola": due soluzioni, Q contro Kps mentre si versa, che cosa precipita e che cosa resta;
 *  - "separa": due ioni e un precipitante aggiunto poco per volta (precipitazione selettiva).
 * Le concentrazioni sono sempre quelle esatte (B6CORE: sConIoni, dopoPrecipitazione); il tempo di scioglimento è solo un modello.
 * B6LAB.kps = {mount(el, esito(ok), dati), _core}: parte senza DOM provata in tests/lab_kps_b6_test.js. */
(function (g) {
'use strict';
var C = g.B6CORE, M = g.B6MOD;
if (!M && typeof require !== 'undefined') { require('./modelli.js'); C = g.B6CORE; M = g.B6MOD; require('./atlante.js'); require('../../../js/lab/lab.js'); }
var L = g.Lab || {}, num = L.num, MM = C.massaMolare;

/* ---------- sali ---------- {n, x, y, K, f (per la massa molare), A catione, B anione, col del solido, fonte} */
var COLORI = { AgBr: '#f4ecc2', AgI: '#f1dc6a', Ag2CrO4: '#b8432f', 'Cu(OH)2': '#58a6e8', AgOH: '#9b7a5c', FeCO3: '#d8d9c0' };
/* ioni che colorano la soluzione: tinta e concentrazione alla quale si vede bene */
var TINTE = { 'CrO₄²⁻': [240, 214, 40, 0.004], 'Cu²⁺': [50, 130, 255, 0.05], 'Fe²⁺': [150, 214, 160, 0.05] };
/* da quale sale solubile arriva ogni ione nei compiti */
var DA = { 'Cl⁻': 'NaCl', 'Br⁻': 'NaBr', 'I⁻': 'NaI', 'F⁻': 'NaF', 'OH⁻': 'NaOH', 'SO₄²⁻': 'Na₂SO₄', 'CO₃²⁻': 'Na₂CO₃', 'CrO₄²⁻': 'Na₂CrO₄', 'Ag⁺': 'AgNO₃', 'Ba²⁺': 'Ba(NO₃)₂', 'Ca²⁺': 'CaCl₂', 'Fe²⁺': 'FeCl₂', 'Pb²⁺': 'Pb(NO₃)₂', 'Mg²⁺': 'MgCl₂', 'Cu²⁺': 'Cu(NO₃)₂' };
var SALI = g.AtlasB6._core.SALI.map(function (s) { return { n: s[0], x: s[1], y: s[2], K: s[3], f: s[4], A: s[5], B: s[6], fonte: s[7] }; }).concat([
 { n: 'AgOH', x: 1, y: 1, K: 1.52e-8, f: 'AgOH', A: 'Ag⁺', B: 'OH⁻', fonte: 'slide 19 p. 15' }, { n: 'Cu(OH)₂', x: 1, y: 2, K: 4.8e-20, f: 'Cu(OH)2', A: 'Cu²⁺', B: 'OH⁻', fonte: 'slide 19 p. 15' }]);
function sale(n) { return SALI.filter(function (s) { return s.n === n; })[0]; }
/* coppie per la precipitazione selettiva: P = ione aggiunto, i due sali e le concentrazioni iniziali dell'altro ione */
var COPPIE = [
 { id: 'ca-fe', nome: 'Ca²⁺ e Fe²⁺ con CO₃²⁻', P: 'CO₃²⁻', s: ['CaCO₃', 'FeCO₃'], c: [2.2e-4, 5.8e-3], da: 1e-10, a: 1e-2 },
 { id: 'cl-cro4', nome: 'Cl⁻ e CrO₄²⁻ con Ag⁺', P: 'Ag⁺', s: ['AgCl', 'Ag₂CrO₄'], c: [0.01, 0.01], da: 1e-10, a: 1e-2 },
 { id: 'ag-cu', nome: 'Ag⁺ e Cu²⁺ con OH⁻', P: 'OH⁻', s: ['AgOH', 'Cu(OH)₂'], c: [1e-4, 1e-4], da: 1e-10, a: 1e-2 },
 { id: 'br-cl', nome: 'Br⁻ e Cl⁻ con Ag⁺', P: 'Ag⁺', s: ['AgBr', 'AgCl'], c: [0.01, 0.01], da: 1e-13, a: 1e-4 }
];
var COMPITI = [
 { id: 'P6.16', nome: 'P6.16 · MgF₂ in NaF 0,10 M (16/11/2024)', e: 'sciogli', s: 'MgF₂', V: 250, Vm: 1000, mg: 40, com: 0.1, prova: 'Si sciolgono solo 0,010 mg nei 250 mL: porta a zero lo ione comune e guarda quanto se ne scioglierebbe in acqua pura.' },
 { id: 'P6.17', nome: 'P6.17 · precipita CaF₂? (16/02/2024)', e: 'mescola', s: 'CaF₂', a: { C: 2.4e-3, V: 100 }, b: { C: 3e-2 }, VB: 50, Vm: 100, prova: 'Prima la diluizione (volume 150 mL), poi Q. Il fluoruro è in eccesso: il calcio precipita quasi tutto.' },
 { id: 'P6.18', nome: 'P6.18 · Ca²⁺ e Fe²⁺ con Na₂CO₃ (19/07/2024)', e: 'separa', k: 'ca-fe', prova: 'Aumenta il carbonato a poco a poco: quale solido compare per primo? Fermati quando inizia il secondo e leggi [Fe²⁺]/[Ca²⁺].' },
 { id: 'P6.21a', nome: 'P6.21 a, b · Mg(OH)₂ e pH', e: 'sciogli', s: 'Mg(OH)₂', V: 200, Vm: 1000, mg: 20, com: 0, prova: 'Leggi [OH⁻] e il pH della soluzione satura. Poi scrivi 0,10 M di OH⁻ (NaOH): la solubilità crolla.' },
 { id: 'P6.21c', nome: 'P6.21 c · PbCl₂ precipita?', e: 'mescola', s: 'PbCl₂', K: 1.7e-5, a: { C: 2e-3, V: 50 }, b: { C: 4e-3 }, VB: 50, Vm: 100, prova: 'Nel testo Kps = 1,7·10⁻⁵. Attenzione al quadrato su [Cl⁻].' },
 { id: 'P6.22', nome: 'P6.22 · Cl⁻ e CrO₄²⁻ con Ag⁺', e: 'separa', k: 'cl-cro4', prova: 'Kps di Ag₂CrO₄ è più piccolo, ma per iniziare a precipitare gli serve più Ag⁺: contano le concentrazioni, non i soli Kps.' },
 { id: 'es. 15', nome: 'Esempio 15 · AgNO₃ + NaCl', e: 'mescola', s: 'AgCl', a: { C: 2e-3, V: 50 }, b: { C: 2e-3 }, VB: 50, Vm: 100, prova: 'Q = 1,0·10⁻⁶ è enorme rispetto a Kps: AgCl precipita già alle prime gocce.' },
 { id: 'es. 16', nome: 'Esempio 16 · CaCl₂ + NaF', e: 'mescola', s: 'CaF₂', a: { C: 2e-3, V: 25 }, b: { C: 2e-4 }, VB: 25, Vm: 75, prova: 'Dopo la diluizione Q = 1,0·10⁻¹¹ < Kps: non precipita.' },
 { id: 'es. 18', nome: 'Esempio 18 · AgCl in NaCl', e: 'sciogli', s: 'AgCl', V: 200, Vm: 1000, mg: 1, com: 0.01, prova: 'La solubilità scende da 1,3·10⁻⁵ a 1,8·10⁻⁸ M: stesso Kps, meno sale sciolto.' },
 { id: 'es. 21', nome: 'Esempio 21 · Ba(NO₃)₂ + Na₂CO₃', e: 'mescola', s: 'BaCO₃', a: { C: 0.1, V: 20 }, b: { C: 0.1 }, VB: 50, Vm: 80, prova: 'Il carbonato è in eccesso: prima si fa il conto del reagente limitante, poi la piccola quantità di Ba²⁺ rimasta.' }
];

/* ---------- parte pura ---------- */
function cari(n) { var m = /([²³]?)([⁺⁻])$/.exec(n); return (m[2] === '⁺' ? 1 : -1) * (m[1] === '²' ? 2 : m[1] === '³' ? 3 : 1); }
function solPura(s, K) { return C.sDaKpsPura(K || s.K, s.x, s.y); }
/* esperimento 1: tot = moli di sale messe nel becher, V in mL, com = concentrazione di anione già presente (da un sale solubile) */
function sciogli(s, tot, V, com) {
 var l = V / 1000, lim = C.sConIoni(s.K, s.x, s.y, 0, com), sc = Math.min(tot / l, lim), A = s.x * sc, B = s.y * sc + com;
 return { limite: lim, sciolto: sc, moli: sc * l, resta: Math.max(0, tot - sc * l), A: A, B: B, Q: C.qIonico(A, B, s.x, s.y), satura: tot / l > lim * (1 - 1e-12) };
}
/* esperimento 2: soluzione di A (cA, VA) + VB mL di soluzione di B (cB) */
function mescola(s, K, a, cB, VB) { var V = a.V + VB, A0 = a.C * a.V / V, B0 = cB * VB / V, d = VB > 0 ? C.dopoPrecipitazione(K, s.x, s.y, A0, B0) : { p: 0, A: A0, B: 0, precipita: false }; return { V: V, A0: A0, B0: B0, Q0: C.qIonico(A0, B0, s.x, s.y), A: d.A, B: d.B, p: d.p, precipita: d.precipita, moli: d.p * V / 1000 }; }
/* volume di B al quale inizia la precipitazione (null se non precipita mai entro Vm) */
function inizio(s, K, a, cB, Vm) { function f(v) { return mescola(s, K, a, cB, v).Q0 > K; } var i, p = 0; for (i = 1; i <= 400; i++) { var v = Vm * i / 400; if (f(v)) { var lo = p, hi = v; for (var j = 0; j < 60; j++) { var m = (lo + hi) / 2; if (f(m)) hi = m; else lo = m; } return hi; } p = v; } return null; }
/* esperimento 3: k = coppia, lib = concentrazione libera di precipitante. Per ogni sale: soglia, ione rimasto, frazione rimasta, moli/L precipitate */
function altro(s, P) { return s.A === P ? { ione: s.B, nI: s.y, nP: s.x } : { ione: s.A, nI: s.x, nP: s.y }; }
function separa(k, c, lib) {
 var agg = lib, R = k.s.map(function (n, i) { var s = sale(n), z = altro(s, k.P), soglia = Math.pow(s.K / Math.pow(c[i], z.nI), 1 / z.nP), r = lib > soglia ? Math.pow(s.K / Math.pow(lib, z.nP), 1 / z.nI) : c[i], p = (c[i] - r) / z.nI; agg += z.nP * p; return { s: s, ione: z.ione, soglia: soglia, resta: r, f: r / c[i], p: p, precipita: lib > soglia }; });
 return { R: R, aggiunto: agg, primo: R[0].soglia <= R[1].soglia ? 0 : 1 };
}
/* frase e valori quando inizia il secondo sale */
function separazione(k, c) { var r = separa(k, c, 1e-30), i = r.primo, j = 1 - i, lib = r.R[j].soglia, q = separa(k, c, lib); return { primo: i, secondo: j, soglia1: r.R[i].soglia, soglia2: lib, resta: q.R[i].resta, frazione: q.R[i].f, rapporto: c[j] / q.R[i].resta }; }
function esprK(s) { var e = function (n) { return n === 2 ? '²' : n === 3 ? '³' : ''; }, k = Math.pow(s.x, s.x) * Math.pow(s.y, s.y); return { ioni: '[' + s.A + ']' + e(s.x) + '·[' + s.B + ']' + e(s.y), s: (k > 1 ? k : '') + 's' + ['', '', '²', '³', '⁴'][s.x + s.y], k: k, n: s.x + s.y }; }
function M_(v) { return num(v) + ' M'; }
function metodoSciogli(s, V, com) {
 var k = esprK(s), s0 = solPura(s), m = MM(s.f), P = [s.n + ' ⇌ ' + (s.x > 1 ? s.x + ' ' : '') + s.A + ' + ' + (s.y > 1 ? s.y + ' ' : '') + s.B + ', quindi Kps = ' + k.ioni + '.'];
 P.push('In acqua pura [' + s.A + '] = ' + (s.x > 1 ? s.x : '') + 's e [' + s.B + '] = ' + (s.y > 1 ? s.y : '') + 's: Kps = ' + k.s + ', s = ' + (k.k > 1 ? '(Kps/' + k.k + ')' : 'Kps') + '^(1/' + k.n + ') = ' + M_(s0) + ' = ' + num(s0 * m) + ' g/L (' + g.AtlasB6._core.classeSolubilita(s0 * m) + ').');
 if (com > 0) { var ap = Math.pow(s.K / Math.pow(com, s.y), 1 / s.x) / s.x, ex = C.sConIoni(s.K, s.x, s.y, 0, com), ok = s.y * ap <= com / 50; P.push('Con ' + M_(com) + ' di ' + s.B + ' già presente: Kps = ' + (s.x > 1 ? '(' + s.x + 's)' + (s.x === 2 ? '²' : '³') : 's') + '·(' + num(com) + ' + ' + (s.y > 1 ? s.y : '') + 's)' + (s.y === 2 ? '²' : '') + '. Se ' + (s.y > 1 ? s.y : '') + 's è trascurabile, s ≈ ' + M_(ap) + '.'); P.push('Verifica: ' + (s.y > 1 ? s.y : '') + 's = ' + num(s.y * ap) + (ok ? ' ≤ ' : ' > ') + num(com) + '/50 = ' + num(com / 50) + (ok ? ', si può trascurare.' : ': non si può trascurare, l’equazione completa dà s = ' + M_(ex) + '.')); s0 = ex; }
 P.push('In ' + num(V) + ' mL se ne sciolgono al massimo ' + num(s0) + '·' + num(V / 1000) + ' = ' + num(s0 * V / 1000) + ' mol, cioè ' + num(s0 * V / 1000 * m * 1000) + ' mg (massa molare ' + num(m, 5) + ' g/mol).'); return P;
}
function metodoMescola(s, K, a, cB, VB) {
 var r = mescola(s, K, a, cB, VB), k = esprK(s), P = ['Volume totale ' + num(a.V) + ' + ' + num(VB) + ' = ' + num(r.V) + ' mL. Dopo il mescolamento [' + s.A + '] = ' + M_(r.A0) + ' e [' + s.B + '] = ' + M_(r.B0) + '.'];
 P.push('Q = ' + k.ioni + ' = ' + num(r.Q0) + (r.precipita ? ' > ' : ' < ') + 'Kps = ' + num(K) + ': ' + (r.precipita ? 'precipita ' + s.n + '.' : 'non precipita niente.')); if (!r.precipita) return P;
 var lim = r.A0 / s.x < r.B0 / s.y ? 'A' : 'B', e = lim === 'A' ? r.B0 - s.y * r.A0 / s.x : r.A0 - s.x * r.B0 / s.y, L1 = lim === 'A' ? s.A : s.B, L2 = lim === 'A' ? s.B : s.A;
 if (Math.abs(e) > 1e-3 * Math.max(r.A0, r.B0)) { var z = lim === 'A' ? Math.pow(K / Math.pow(e, s.y), 1 / s.x) : Math.pow(K / Math.pow(e, s.x), 1 / s.y), vero = lim === 'A' ? r.A : r.B; P.push('Il reagente limitante è ' + L1 + '. Se precipitasse tutto, di ' + L2 + ' resterebbero ' + M_(e) + '.'); P.push('Ne resta però un poco, z: ' + (lim === 'A' ? (s.x > 1 ? 'z²' : 'z') + '·' + num(e) + (s.y > 1 ? '²' : '') : num(e) + (s.x > 1 ? '²' : '') + '·' + (s.y > 1 ? 'z²' : 'z')) + ' = Kps, quindi [' + L1 + '] ≈ ' + M_(z) + (Math.abs(z / vero - 1) > 0.02 ? ' (esatto ' + M_(vero) + ': qui z non è del tutto trascurabile)' : '') + '.'); }
 else P.push('I due ioni sono in quantità stechiometrica: alla fine è come una soluzione satura in acqua pura.');
 P.push('Alla fine [' + s.A + '] = ' + M_(r.A) + ' e [' + s.B + '] = ' + M_(r.B) + '; precipitano ' + num(r.moli * MM(s.f) * 1000) + ' mg di ' + s.n + '.'); return P;
}
function metodoSepara(k, c) {
 var z = separazione(k, c), r = separa(k, c, 1e-30).R, P = r.map(function (q, i) { return q.s.n + ': precipita quando [' + k.P + '] supera ' + (altro(q.s, k.P).nP > 1 ? '√' : '') + '(Kps/[' + q.ione + ']' + (altro(q.s, k.P).nI > 1 ? '²' : '') + ') = ' + M_(q.soglia) + '.'; });
 P.push('Compare per primo ' + r[z.primo].s.n + ', che ne richiede meno.'); P.push('Quando inizia ' + r[z.secondo].s.n + ', [' + k.P + '] = ' + M_(z.soglia2) + ' e di ' + r[z.primo].ione + ' restano ' + M_(z.resta) + ', cioè il ' + num(z.frazione * 100) + '% di quello iniziale. Rapporto [' + r[z.secondo].ione + ']/[' + r[z.primo].ione + '] = ' + num(z.rapporto) + '.');
 P.push(z.frazione <= 1e-3 ? 'La separazione è efficace: del primo ione resta meno di 1 parte su 1000.' : 'La separazione non è completa: del primo ione resta più di 1 parte su 1000.'); return P;
}
/* domande "Prevedi": rnd() in [0, 1) */
function domanda(rnd) {
 function p(l) { return l[Math.floor(rnd() * l.length)]; } function due(v) { return parseFloat(v.toPrecision(2)); }
 var N = SALI.filter(function (s) { return !/OH/.test(s.n); }), t = p(['precipita', 'precipita', 'confronta', 'comune', 'acqua', 'numero', 'numero', 'separa', 'inverso']), s, q, r, d;
 if (t === 'precipita') {
  s = p(N); var s0 = solPura(s), f = Math.pow(10, rnd() * 3 - 1.6); var a = { C: due(2 * s.x * s0 * f), V: p([25, 50, 100]) }, cB = due(2 * s.y * s0 * Math.pow(10, rnd() * 3 - 1.4)), VB = p([25, 50, 100]); r = mescola(s, s.K, a, cB, VB); if (r.Q0 / s.K > 0.4 && r.Q0 / s.K < 2.5) return domanda(rnd); if (a.C > 1 || cB > 1) return domanda(rnd);
  return { tipo: t, e: 'mescola', s: s.n, a: a, cB: cB, VB: VB, testo: 'Si mescolano ' + num(a.V) + ' mL di ' + DA[s.A] + ' ' + M_(a.C) + ' e ' + num(VB) + ' mL di ' + DA[s.B] + ' ' + M_(cB) + '. Kps(' + s.n + ') = ' + num(s.K) + '. Precipita?', opzioni: [['si', 'sì, Q > Kps'], ['no', 'no, Q < Kps']], giusta: r.precipita ? 'si' : 'no', spiega: metodoMescola(s, s.K, a, cB, VB).slice(0, 2).join(' ') };
 }
 if (t === 'confronta') {
  s = p(N); q = p(N); var a1 = solPura(s), b1 = solPura(q); if (s === q || Math.abs(Math.log10(a1 / b1)) < 0.2) return domanda(rnd); var tr = (s.K > q.K) !== (a1 > b1);
  return { tipo: t, e: 'sciogli', s: a1 > b1 ? s.n : q.n, altro: a1 > b1 ? q.n : s.n, A: s.n, B: q.n, testo: 'Kps(' + s.n + ') = ' + num(s.K) + ', Kps(' + q.n + ') = ' + num(q.K) + '. Quale si scioglie di più in acqua pura (mol/L)?', opzioni: [['a', s.n], ['b', q.n]], giusta: a1 > b1 ? 'a' : 'b', spiega: 's(' + s.n + ') da ' + esprK(s).s + ' = Kps: ' + M_(a1) + '; s(' + q.n + ') da ' + esprK(q).s + ' = Kps: ' + M_(b1) + '.' + (tr ? ' Qui il sale con Kps più piccolo è il più solubile: i Kps si confrontano direttamente solo se la formula è dello stesso tipo.' : '') };
 }
 if (t === 'comune') {
  s = p(N); var c1 = p([0.01, 0.05, 0.1]), v = p(['s', 'K']), x0 = solPura(s), x1 = C.sConIoni(s.K, s.x, s.y, 0, c1);
  return { tipo: t, e: 'sciogli', s: s.n, com: c1, cosa: v, testo: 'A una soluzione satura di ' + s.n + ' (con solido in fondo) si aggiunge ' + DA[s.B] + ' fino a ' + M_(c1) + '. ' + (v === 's' ? 'La quantità di ' + s.n + ' sciolta…' : 'Il Kps di ' + s.n + '…'), opzioni: [['su', 'aumenta'], ['giu', 'diminuisce'], ['ug', 'resta uguale']], giusta: v === 'K' ? 'ug' : 'giu', spiega: (v === 'K' ? 'Kps dipende solo dalla temperatura. Quella che cambia è la solubilità: ' : 'Lo ione comune ' + s.B + ' fa salire Q sopra Kps e l’equilibrio torna verso il solido: ') + 's passa da ' + M_(x0) + ' a ' + M_(x1) + '.' };
 }
 if (t === 'acqua') {
  s = p(N); var w = p(['conc', 'moli', 'solido']);
  return { tipo: t, e: 'sciogli', s: s.n, cosa: w, testo: 'Soluzione satura di ' + s.n + ' con parecchio solido in fondo. ' + (w === 'solido' ? 'Si aggiunge altro ' + s.n + ' solido' : 'Si raddoppia il volume con acqua, e di solido ne resta ancora') + '. A equilibrio raggiunto, ' + (w === 'moli' ? 'le moli di ' + s.A + ' in soluzione…' : 'la concentrazione di ' + s.A + '…'), opzioni: [['su', 'aumentano'], ['giu', 'diminuiscono'], ['ug', 'restano uguali']].map(function (o) { return w === 'moli' ? o : [o[0], { su: 'aumenta', giu: 'diminuisce', ug: 'resta uguale' }[o[0]]]; }), giusta: w === 'moli' ? 'su' : 'ug', spiega: w === 'solido' ? 'Il solido puro non compare nel Kps: aggiungerne non cambia niente, la soluzione era già satura.' : 'Finché c’è solido la soluzione torna satura: [' + s.A + '] resta ' + M_(s.x * solPura(s)) + '. Con il doppio del volume, però, si è sciolto il doppio del sale.' };
 }
 if (t === 'separa') {
  var k = p(COPPIE), z = separazione(k, k.c), R = separa(k, k.c, 1e-30).R; return { tipo: t, e: 'separa', k: k.id, testo: 'Una soluzione contiene ' + R[0].ione + ' ' + M_(k.c[0]) + ' e ' + R[1].ione + ' ' + M_(k.c[1]) + '. Si aggiunge ' + k.P + ' poco per volta. Kps(' + R[0].s.n + ') = ' + num(R[0].s.K) + ', Kps(' + R[1].s.n + ') = ' + num(R[1].s.K) + '. Che cosa precipita per primo?', opzioni: [['0', R[0].s.n], ['1', R[1].s.n]], giusta: String(z.primo), spiega: metodoSepara(k, k.c).slice(0, 3).join(' ') };
 }
 s = p(N); d = solPura(s);
 if (t === 'inverso') { var sd = due(d * (0.7 + rnd() * 0.6)), Kk = C.kpsDaS(sd, s.x, s.y); return { tipo: t, e: 'sciogli', s: s.n, testo: 'La solubilità di ' + s.n + ' in acqua fosse ' + M_(sd).replace(',00 ', ' ') + ', quanto varrebbe Kps?', numero: Kk, toll: 0.03, spiega: '[' + s.A + '] = ' + (s.x > 1 ? s.x : '') + 's, [' + s.B + '] = ' + (s.y > 1 ? s.y : '') + 's: Kps = ' + esprK(s).s + ' = ' + num(Kk) + '.' }; }
 var cc = rnd() < 0.5 ? 0 : p([0.01, 0.02, 0.05, 0.1]), val = cc ? C.sConIoni(s.K, s.x, s.y, 0, cc) : d, ms = metodoSciogli(s, 1000, cc); return { tipo: t, e: 'sciogli', s: s.n, com: cc, testo: 'Kps(' + s.n + ') = ' + num(s.K) + '. Calcola la solubilità molare ' + (cc ? 'in una soluzione ' + M_(cc) + ' di ' + DA[s.B] : 'in acqua pura') + '.' + (cc && s.B === 'SO₄²⁻' ? '' : ''), numero: val, toll: 0.03, unita: 'mol/L', spiega: ms.slice(0, cc ? 4 : 2).join(' ') };
}

/* ---------- interfaccia ---------- */
/* un colore per ione, lo stesso in tutti gli esperimenti (becher, barre e grafici) */
var COL = { 'Ag⁺': '#9887ef', 'Ba²⁺': '#e76624', 'Ca²⁺': '#e76624', 'Fe²⁺': '#0aac23', 'Pb²⁺': '#9887ef', 'Mg²⁺': '#e24d8b', 'Cu²⁺': '#00a888', 'Cl⁻': '#00a888', 'Br⁻': '#e76624', 'I⁻': '#e24d8b', 'F⁻': '#0aac23', 'OH⁻': '#338ced', 'SO₄²⁻': '#338ced', 'CO₃²⁻': '#9887ef', 'CrO₄²⁻': '#d28e05' }, GRI = '#8391b8';
/* pH di una soluzione con c mol/L di OH⁻ dal sale: conta anche l'acqua, così senza sale fa 7,00 */
function pHoh(c) { return 14 + Math.log10((c + Math.sqrt(c * c + 4e-14)) / 2); }
function mount(el, esito, dati) {
 var O = L.ogg, h = L.h, Mol = g.ChiMol, S, G, W = null, chiave = '', ora = {}, geo = { lente: [413, 190, 108] }, fiocchi = [];
 var st = { e: 'sciogli', s: sale('AgCl'), K: null, V: 200, Vm: 1000, tot: 1e-5, com: 0, sciolti: 0, a: { C: 2e-3, V: 50 }, cB: 2e-3, VB: 0, VBm: 100, k: COPPIE[1], c: COPPIE[1].c.slice(), lib: 1e-9, gelo: false, flusso: 0, cola: 0 };
 var B = L.banco(el, { intro: 'Tre esperimenti: <b>sciogli</b> un sale poco solubile, <b>mescola</b> due soluzioni e guarda se precipita, <b>separa</b> due ioni. L’indicatore confronta sempre <b>Q</b> con <b>Kps</b>.', modi: ['esplora', 'prevedi', 'sfida'], onModo: cambiaModo });
 function K() { return st.K || st.s.K; }
 function S_() { var s = st.s, q = {}; for (var k in s) q[k] = s[k]; q.K = K(); return q; }

 /* ----- stato: ora = quello che si vede adesso ----- */
 function calcola() {
  if (st.e === 'sciogli') {
   var s = S_(), r = sciogli(s, st.tot, st.V, st.com), l = st.V / 1000, n = Math.min(st.sciolti, st.tot); ora = { fine: r, A: s.x * n / l, B: s.y * n / l + st.com, solidi: [[s, st.tot - n]], V: st.V, cap: st.Vm, Q: C.qIonico(Math.max(1e-300, s.x * n / l), Math.max(1e-300, s.y * n / l + st.com), s.x, s.y), K: s.K };
   ora.sp = [{ nome: s.A, c: ora.A, colore: COL[s.A] }, { nome: s.B, c: ora.B, colore: COL[s.B] }]; if (st.com > 0) ora.sp.push({ nome: 'Na⁺', c: st.com * Math.abs(cari(s.B)), colore: GRI, nota: 'spettatore' });
  } else if (st.e === 'mescola') {
   var q = S_(), m = mescola(q, q.K, st.a, st.cB, st.VB); ora = { m: m, A: m.A, B: m.B, solidi: [[q, m.moli]], V: m.V, cap: st.a.V + st.VBm, Q: Math.max(1e-300, m.precipita ? q.K : m.Q0), Q0: m.Q0, K: q.K }; ora.sp = [{ nome: q.A, c: m.A, colore: COL[q.A] }, { nome: q.B, c: m.B, colore: COL[q.B] }];
   var zA = Math.abs(cari(q.A)), zB = Math.abs(cari(q.B)), naA = /Cl/.test(DA[q.A]) ? 'Cl⁻' : 'NO₃⁻'; ora.sp.push({ nome: naA, c: m.A0 * zA, colore: GRI, nota: 'spettatore' }); if (m.B0 > 0) ora.sp.push({ nome: 'Na⁺', c: m.B0 * zB, colore: GRI, nota: 'spettatore' });
  } else {
   var r3 = separa(st.k, st.c, st.lib); ora = { r: r3, V: 500, cap: 1000, solidi: r3.R.map(function (z) { return [z.s, z.p * 0.5]; }) }; ora.sp = r3.R.map(function (z, i) { return { nome: z.ione, c: z.resta, colore: COL[z.ione] }; }); ora.sp.push({ nome: st.k.P, c: st.lib, colore: COL[st.k.P], nota: 'libero' });
  }
  ora.tinta = [96, 150, 235, 0.32]; ora.sp.forEach(function (z) { var t = TINTE[z.nome]; if (t) { var f = 1 - Math.exp(-z.c / t[3]); ora.tinta = [0, 1, 2].map(function (i) { return ora.tinta[i] + (t[i] - ora.tinta[i]) * f; }).concat([0.32 + 0.22 * f]); } }); lente(); letture();
 }
 function granuli(n) { return n <= 1e-6 * st.grano ? 0 : Math.max(1, Math.round(n / st.grano)); }
 function scalaGrani() { var n = st.e === 'sciogli' ? Math.max(st.tot, 1e-30) / 26 : st.e === 'mescola' ? Math.max(mescola(S_(), K(), st.a, st.cB, st.VBm).moli, mescola(S_(), K(), st.a, st.cB, st.VBm / 2).moli, 1e-30) / 26 : Math.max.apply(null, st.c) * 0.5 / 24; st.grano = n; }
 function quadro() { var q = geo.lente; return { x0: q[0] - q[2], x1: q[0] + q[2], y0: q[1] - q[2], y1: q[1] + q[2] }; }
 function lente() {
  var tot = 0, N = 46, R = ora.sp.slice(), k = R.map(function (z) { return z.nome; }).join(); R.forEach(function (z) { tot += z.c; }); if (st.e === 'sciogli') tot = Math.max(tot, ora.fine.A + ora.fine.B + (R[2] ? R[2].c : 0)); if (!(tot > 0)) { if (W) W.svuota(); st.lato = null; return; } st.lato = M.cubetto(tot, N);
  if (!W || k !== chiave) { chiave = k; var sp = {}; R.forEach(function (z) { sp[z.nome] = { m: 30, r: 8 }; }); W = L.sciame({ specie: sp, scala: 120 }); }
  var c = {}; R.forEach(function (z) { c[z.nome] = Math.round(z.c / tot * N); }); W.imposta(c, quadro());
 }
 function ione(z, X, Y, R) { O.sfera(S.x, X, Y, R, z.colore); O.segno(S, X, Y, R, cari(z.nome)); }
 /* a destra delle barre: la reazione e il prodotto ionico con i numeri di adesso */
 function conto(S, a, b, w) {
  if (st.e === 'separa') return; var s = st.s, k = esprK(s), m = st.e === 'mescola', A = m ? ora.m.A0 : ora.A, Bq = m ? ora.m.B0 : ora.B, q = m ? ora.Q0 : ora.Q, e = function (n) { return n === 2 ? '²' : ''; }, y = b, dy = 21, su = q > ora.K * 1.004, eq = Math.abs(q / ora.K - 1) <= 0.004;
  S.scrivi(s.n + '(s) ⇌ ' + (s.x > 1 ? s.x + ' ' : '') + s.A + ' + ' + (s.y > 1 ? s.y + ' ' : '') + s.B, a, y, { d: 14, p: 700 }); y += dy + 2; if (st.gelo) { S.scrivi('Q nascosto', a, y, { d: 13, c: L.COL.mu }); return; }
  S.scrivi((m ? 'appena mescolati: ' : '') + 'Q = ' + k.ioni, a, y, { d: 13, c: L.COL.mu }); y += dy; if (!(A > 0) || !(Bq > 0)) { S.scrivi('= 0: ' + (m ? 'manca ancora ' + s.B : 'non si è ancora sciolto niente'), a, y, { d: 13 }); return; }
  S.scrivi('= ' + (s.x > 1 ? '(' + num(A) + ')' + e(s.x) : num(A)) + ' · ' + (s.y > 1 ? '(' + num(Bq) + ')' + e(s.y) : num(Bq)), a, y, { d: 13 }); y += dy; S.scrivi('= ' + num(q) + (eq ? ' = ' : su ? ' > ' : ' < ') + 'Kps', a, y, { d: 14, p: 700, c: su ? '#ffb38a' : eq ? '#a9f0c9' : '#a9cdff' });
 }

 /* ----- azioni ----- */
 function versa(v) { if (st.e === 'mescola') { v = L.limita(v, 0, st.VBm); if (v > st.VB) st.flusso = 0.3; var p0 = ora.solidi ? ora.solidi[0][1] : 0; st.VB = v; if (cVB) cVB.metti(parseFloat(v.toPrecision(3))); calcola(); if (ora.solidi[0][1] > p0) nevica(ora.solidi[0][0], granuli(ora.solidi[0][1]) - granuli(p0)); } else if (st.e === 'sciogli') { v = L.limita(v, 20, st.Vm); if (v > st.V) st.flusso = 0.3; st.V = v; if (cV) cV.metti(parseFloat(v.toPrecision(3))); calcola(); if (L.quieto()) pronto(); } grafico(); S.tocca(); }
 function pronto() { if (st.e === 'sciogli') { st.sciolti = sciogli(S_(), st.tot, st.V, st.com).moli; calcola(); grafico(); } }
 function nevica(s, n) { if (L.quieto()) return; var z = geo.bk; if (!z) return; for (var i = 0; i < Math.min(14, n + 2); i++) fiocchi.push({ x: z.x + 20 + Math.random() * (z.w - 40), y: (geo.pelo || z.y) + 10 + Math.random() * 40, v: 45 + Math.random() * 40, c: COLORI[s.f] || '#f2f4ff' }); if (fiocchi.length > 90) fiocchi.splice(0, fiocchi.length - 90); }
 function libera(v) { var p = ora.solidi.map(function (z) { return z[1]; }); st.lib = L.limita(v, st.k.da, st.k.a); if (cL) cL.metti(st.lib); st.flusso = 0.3; calcola(); ora.solidi.forEach(function (z, i) { if (z[1] > p[i]) nevica(z[0], Math.max(0, granuli(z[1]) - granuli(p[i]))); }); grafico(); S.tocca(); }
 function versaFino(v) { if (L.quieto()) { versa(v); return; } st.verso = v; S.fermata = false; S.avvia(); }

 /* ----- figura ----- */
 function disegna(S) {
  var l = !S.stretta, x = S.x, nl = l ? [413, 160, 104] : [312, 126, 78]; geo.bk = l ? { x: 36, y: 108, w: 214, h: 262 } : { x: 14, y: 84, w: 178, h: 196 }; if (nl[0] !== geo.lente[0]) { var q0 = quadro(); geo.lente = nl; if (W) W.riporta(q0, quadro()); } geo.lente = nl;
  S.fondo(); var b = geo.bk, t = [], ps = L.passoComodo(ora.cap, l ? 5 : 4); if (st.e !== 'separa') for (var v = ps; v <= ora.cap * 0.999; v += ps) t.push([v / ora.cap, num(v, 3).replace(/,0+$/, '') + (v + ps > ora.cap * 0.999 ? ' mL' : '')]);
  var tin = st.gelo ? [96, 150, 235, 0.32] : ora.tinta, z = O.becher(S, { x: b.x, y: b.y, w: b.w, h: b.h, f: L.limita(ora.V / ora.cap, 0.03, 1), col: tin.slice(0, 3).map(Math.round), alfa: tin[3], tacche: t, t: S.t, agita: st.flusso > 0 ? 1 : 0 }); geo.pelo = z.y0;
  // solidi in fondo e fiocchi che scendono
  if (!st.gelo) { var due = ora.solidi.length > 1; ora.solidi.forEach(function (q, i) { var n = Math.min(60, granuli(q[1])), X = b.x + b.w * (due ? (i ? 0.73 : 0.27) : 0.5), w = b.w * (due ? 0.4 : 0.72), r = l ? 6 : 5; if (n) Mol.granelli(S, n, COLORI[q[0].f] || '#f2f4ff', X, b.y + b.h - 5, w, r); S.scrivi(q[0].n + (n ? '(s)' : due ? '' : ': niente solido'), X, b.y + b.h + 20, { a: 'center', d: 13, p: 600, c: n ? L.COL.tx : L.COL.mu }); if (due && !n) S.scrivi('niente solido', X, b.y + b.h + 36, { a: 'center', d: 12, c: L.COL.mu }); }); fiocchi.forEach(function (f) { x.save(); x.fillStyle = f.c; x.translate(f.x, f.y); x.rotate(f.y * 0.05); x.fillRect(-3, -3, 6, 6); x.restore(); }); }
  // che cosa si versa
  var rx = b.x + 46, ry = l ? 56 : 44; if (st.e === 'sciogli') { O.rubinetto(S, rx, ry); S.scrivi('acqua', rx + 18, ry - 14, { d: 13, p: 600, b: 'middle' }); } else { var P = st.e === 'mescola' ? st.s.B : st.k.P, tp = TINTE[P] || [150, 180, 235]; O.imbuto(S, rx, ry, tp); S.scrivi(DA[P] + (st.e === 'mescola' ? ' ' + num(st.cB, 2) + ' M' : ''), rx + 40, ry - 14, { d: 13, p: 600, b: 'middle' }); }
  if (st.flusso > 0) O.getto(S, rx, ry + 12, geo.pelo, TINTE[st.e === 'mescola' ? st.s.B : st.e === 'separa' ? st.k.P : ''] || [130, 180, 255]);
  // lente
  var q = geo.lente, lx = b.x + b.w * 0.24, ly = Math.min(b.y + b.h - 30, geo.pelo + Math.max(12, (b.y + b.h - geo.pelo) * 0.35)), di = {}; ora.sp.forEach(function (s) { di[s.nome] = s; });
  O.lente(S, q, lx, ly, tin.slice(0, 3).map(Math.round), function () { if (W) { W.p.forEach(function (p) { if (di[p.sp]) ione(di[p.sp], p.x, p.y, l ? 9.5 : 8.5); }); O.lampi(S, W.lampi); } }, st.gelo);
  if (!st.gelo) S.scrivi(st.lato ? 'cubetto di ' + num(st.lato, 2).replace(/,0$/, '') + ' nm di lato' : 'nessuno ione in soluzione', q[0], q[1] + q[2] + 20, { a: 'center', d: 12.5, c: L.COL.mu });
  // indicatore Q contro Kps
  if (st.e !== 'separa') O.bussola(S, l ? 318 : 214, l ? 338 : 262, l ? 470 : 192, Math.log10(st.e === 'mescola' ? Math.max(ora.Q0, 1e-300) : ora.Q), Math.log10(ora.K), { nk: 'Kps', coperto: st.gelo, ampiezza: 4, des: st.e === 'sciogli' ? (ora.solidi[0][1] > 1e-6 * st.grano ? 'si scioglie ancora' : 'insatura, niente solido') : 'non precipita', sin: st.e === 'sciogli' ? 'ioni in eccesso: torna solido' : 'precipita fino a Q = Kps' });
  else if (!st.gelo) soglie(S, l ? 318 : 214, l ? 338 : 262, l ? 470 : 192);
  if (l) { O.barreLog(S, 556, 30, 250, ora.sp, { da: -14, passo: 40, coperto: st.gelo, icona: function (r, X, Y) { ione(r, X, Y, 7.5); } }); conto(S, 556, 30 + ora.sp.length * 40 + 26, 250); }
 }
 /* scala del precipitante con le due soglie */
 function soglie(S, a, b, w) {
  var x = S.x, d0 = Math.log10(st.k.da), d1 = Math.log10(st.k.a); function px(v) { return a + w * L.limita((Math.log10(v) - d0) / (d1 - d0), 0, 1); } x.save(); x.fillStyle = 'rgba(159,180,255,.14)'; S.tondo(a, b, w, 14, 7); x.fill(); x.fillStyle = COL[st.k.P]; S.tondo(a, b, Math.max(6, px(st.lib) - a), 14, 7); x.fill(); x.restore();
  ora.r.R.forEach(function (z, i) { var X = px(z.soglia); S.riga(X, b - 8, X, b + 22, z.precipita ? L.COL.ok : '#fff', 2.5); if (!st.cela) S.scrivi((z.precipita ? '✓ ' : '') + z.s.n, L.limita(X, a + 30, a + w - 34), i ? b + 40 : b - 14, { a: 'center', d: 13, p: 700 }); }); S.scrivi('[' + st.k.P + '] libero = ' + num(st.lib) + ' M', a, b + 62, { d: 13, p: 600 });
 }
 S = L.scena({ nome: 'Becher con il sale, il solido in fondo e gli ioni', file: 'solubilita', larga: [820, 440], stretta: [420, 344], animata: true, riserva: 78, disegna: disegna,
  descrivi: function () { return (st.e === 'sciogli' ? st.s.n + ' in ' + num(st.V) + ' millilitri. ' : st.e === 'mescola' ? num(st.a.V) + ' millilitri di ' + DA[st.s.A] + ' più ' + num(st.VB) + ' di ' + DA[st.s.B] + '. ' : st.k.nome + '. ') + (st.gelo ? 'Risultato coperto.' : ora.sp.map(function (z) { return z.nome + ' ' + num(z.c) + ' molare'; }).join(', ') + '. ' + ora.solidi.map(function (q) { return q[0].n + (q[1] > 1e-6 * st.grano ? ' solido presente' : ' solido assente'); }).join(', ') + '.'); },
  daCapo: function () { if (B.modoOra !== 'esplora') { B.modo(B.modoOra); return; } st.sciolti = 0; if (st.e === 'mescola') st.VB = 0; if (st.e === 'separa') st.lib = st.k.da; comandi(); calcola(); grafico(); },
  maniglie: function () { if (st.gelo || !geo.bk || st.e === 'separa') return []; var b = geo.bk; return [{ id: 'liv', nome: st.e === 'sciogli' ? 'Livello: acqua' : 'Livello: versa ' + DA[st.s.B], x: b.x + 2, y: geo.pelo, r: 22, segno: 11, verso: 'y', cursore: 'ns-resize', dentro: function (X, Y) { return X > b.x - 12 && X < b.x + b.w && Math.abs(Y - geo.pelo) < 8; }, muovi: function (X, Y, dx, dy) { var d = -dy / (b.h - 10) * ora.cap; versa((st.e === 'sciogli' ? st.V : st.VB) + d); }, passo: function (dx, dy, big) { versa((st.e === 'sciogli' ? st.V : st.VB) + (dx - dy) * ora.cap * (big ? 0.1 : 0.01)); }, valore: function () { return num(st.e === 'sciogli' ? st.V : st.VB) + ' mL'; } }]; },
  passo: function (dt) {
   if (st.flusso > 0) st.flusso -= dt; if (st.verso !== undefined && st.verso !== null) { var v0 = st.e === 'sciogli' ? st.V : st.VB, d = st.verso - v0, m = ora.cap * dt / 1.8; if (Math.abs(d) <= m) { var v = st.verso; st.verso = null; versa(v); } else versa(v0 + (d > 0 ? m : -m)); }
   if (st.e === 'sciogli' && !st.gelo) { var f = sciogli(S_(), st.tot, st.V, st.com).moli, e = f - st.sciolti; if (Math.abs(e) > 1e-9 * Math.max(f, 1e-30)) { var giu = e < 0; st.sciolti += e * Math.min(1, dt * (giu ? 2.4 : 0.9)); if (Math.abs(f - st.sciolti) < 2e-3 * f) st.sciolti = f; if (giu && Math.random() < dt * 10) nevica(st.s, 0); calcola(); st.gt = (st.gt || 0) + dt; if (st.gt > 0.15) { st.gt = 0; grafico(); } } else if (ora.solidi[0][1] > 0 && W && Math.random() < dt * 1.6 && W.p.length) { var p = W.p[Math.floor(Math.random() * W.p.length)]; W.lampi.push({ x: p.x, y: p.y, t: 0 }); } }
   fiocchi.forEach(function (q) { q.y += q.v * dt; q.x += Math.sin(q.y * 0.08) * 0.4; }); var b = geo.bk; if (b) fiocchi = fiocchi.filter(function (q) { return q.y < b.y + b.h - 8; }); if (W) W.passo(dt, quadro(), 'liquido');
  } });
 B.sx.appendChild(S.el);
 var R1 = L.letture([{ id: 'a', nome: 'A' }, { id: 'b', nome: 'B' }, { id: 'q', nome: 'Q' }, { id: 'k', nome: 'Kps' }, { id: 's', nome: 's' }, { id: 'm', nome: 'Solido' }, { id: 'v', nome: 'Volume', unita: 'mL' }]); B.sx.appendChild(R1.el);
 function letture() {
  var gl = st.gelo, s = st.s; if (st.e === 'separa') { var R = ora.r.R; R1.nome('a', '[' + R[0].ione + '] (M)'); R1.nome('b', '[' + R[1].ione + '] (M)'); R1.nome('q', 'Kps ' + R[0].s.n); R1.nome('k', 'Kps ' + R[1].s.n); R1.nome('s', 'Resta ' + R[0].ione); R1.nome('m', 'Resta ' + R[1].ione); R1.metti('a', gl ? null : num(R[0].resta)); R1.metti('b', gl ? null : num(R[1].resta)); R1.metti('q', num(R[0].s.K)); R1.metti('k', num(R[1].s.K)); R1.metti('s', gl ? null : num(R[0].f * 100), '', '%'); R1.metti('m', gl ? null : num(R[1].f * 100), '', '%'); R1.mostra('v', false); return; }
  R1.mostra('v', true); R1.nome('a', '[' + s.A + '] (M)'); R1.nome('b', '[' + s.B + '] (M)'); R1.nome('q', st.e === 'mescola' ? 'Q iniziale' : 'Q'); R1.nome('k', 'Kps'); R1.metti('a', gl ? null : num(ora.A)); R1.metti('b', gl ? null : num(ora.B)); var q = st.e === 'mescola' ? ora.Q0 : ora.Q; R1.metti('q', gl ? null : num(q), !gl && Math.abs(q / ora.K - 1) < 0.01 ? 'ok' : !gl && q > ora.K ? 'rv' : ''); R1.metti('k', num(ora.K)); R1.metti('v', num(ora.V));
  if (st.e === 'sciogli' && s.B === 'OH⁻') { R1.nome('s', 'pH'); R1.metti('s', gl ? null : L.dec(pHoh(ora.B), 2)); } else { R1.nome('s', st.e === 'sciogli' ? 's max (M)' : 'Solido (mol)'); R1.metti('s', gl ? null : st.e === 'sciogli' ? num(ora.fine.limite) : num(ora.m.moli)); }
  R1.nome('m', 'Solido'); R1.metti('m', gl ? null : num(Math.max(0, ora.solidi[0][1] < 1e-9 * st.grano ? 0 : ora.solidi[0][1]) * MM(s.f) * 1000), '', 'mg');
 }

 /* ----- grafico ----- */
 G = L.grafico({ nome: 'solubilità', alto: 200, x: { nome: 'c', unita: 'mol/L', min: 1e-7, max: 1, log: true }, y: { nome: 's', log: true }, serie: [], onx: function (v) { if (st.gelo || B.modoOra === 'prevedi') return; if (st.e === 'mescola') versa(v); else if (st.e === 'separa') libera(v); else if (!(st.fissi && st.fissi.com)) { st.com = parseFloat(v.toPrecision(3)); cCom.metti(st.com); calcola(); if (L.quieto()) pronto(); grafico(); S.tocca(); } } });
 var nota = h('p', { class: 'lb-nt' }), pannG = L.gruppo(null, [G.el, nota]);
 function grafico() {
  var i, s = S_(), gl = st.gelo; nota.textContent = '';
  if (st.e === 'sciogli') {
   var s0 = solPura(s, s.K), d = Math.floor(Math.log10(s0)), x0 = Math.pow(10, d - 2), P = [], Q = []; for (i = 0; i <= 90; i++) { var c = x0 * Math.pow(1 / x0, i / 90); P.push([c, C.sConIoni(s.K, s.x, s.y, 0, c)]); var a = Math.pow(s.K / Math.pow(c, s.y), 1 / s.x) / s.x; Q.push([c, a < s0 * 30 ? a : NaN]); }
   G.metti({ x: { nome: s.B + ' già presente', unita: 'mol/L', min: x0, max: 1, log: true }, y: { nome: 'solubilità s', unita: 'mol/L', log: true, max: Math.pow(10, d + 2) }, serie: gl ? [] : [{ id: 'e', nome: 's esatta', colore: L.SERIE[0], tratto: [], punti: P }, { id: 'a', nome: 'trascurando ' + (s.y > 1 ? s.y : '') + 's', colore: L.SERIE[3], tratto: [6, 4], punti: Q }], segni: gl ? [] : [{ y: s0, nome: 'in acqua pura', aSinistra: false }], punti: gl ? [] : [{ x: Math.max(x0, st.com), y: C.sConIoni(s.K, s.x, s.y, 0, st.com), nome: 'adesso' }] });
  } else if (st.e === 'mescola') {
   var A = [], Bb = [], v0 = inizio(s, s.K, st.a, st.cB, st.VBm), V = []; for (i = 1; i <= 120; i++) V.push(st.VBm * i / 120); if (v0) V.push(v0); V.sort(function (p, q) { return p - q; }); V.forEach(function (v) { var m = mescola(s, s.K, st.a, st.cB, v); A.push([v, m.A]); Bb.push([v, m.B]); });
   G.metti({ x: { nome: 'volume versato', unita: 'mL', min: 0, max: st.VBm }, y: { nome: 'ioni rimasti in soluzione', unita: 'mol/L', log: true }, serie: gl ? [] : [{ id: 'A', nome: s.A, breve: s.A, colore: COL[s.A], tratto: [], punti: A }, { id: 'B', nome: s.B, breve: s.B, colore: COL[s.B], tratto: [7, 4], punti: Bb }], segni: gl || !v0 ? [] : [{ x: v0, nome: 'inizia a precipitare' }], punti: gl || !(st.VB > 0) ? [] : [{ x: st.VB, y: ora.A, colore: COL[s.A] }, { x: st.VB, y: ora.B, colore: COL[s.B] }] }); if (!gl) nota.textContent = v0 ? '' : 'Entro ' + num(st.VBm) + ' mL Q resta sempre sotto Kps: non precipita.';
  } else {
   var R = [[], []], F = ora.r.R; for (i = 0; i <= 140; i++) { var lb = st.k.da * Math.pow(st.k.a / st.k.da, i / 140), q = separa(st.k, st.c, lb); R[0].push([lb, q.R[0].f * 100]); R[1].push([lb, q.R[1].f * 100]); }
   G.metti({ x: { nome: '[' + st.k.P + '] libero', unita: 'mol/L', min: st.k.da, max: st.k.a, log: true }, y: { nome: 'ione ancora in soluzione', unita: '%', min: 0, max: 106 }, serie: gl ? [] : F.map(function (z, j) { return { id: String(j), nome: z.ione, breve: '', colore: COL[z.ione], tratto: j ? [7, 4] : [], punti: R[j] }; }), segni: gl || st.cela ? [] : F.map(function (z, j) { return { x: z.soglia, nome: z.s.n, basso: j === 1 }; }), punti: gl ? [] : F.map(function (z, j) { return { x: st.lib, y: z.f * 100, colore: COL[z.ione] }; }) });
  }
  if (B.modoOra === 'esplora') { var m = st.e === 'sciogli' ? metodoSciogli(s, st.V, st.com) : st.e === 'mescola' ? (st.VB > 0 ? metodoMescola(s, s.K, st.a, st.cB, st.VB) : ['Versa la soluzione di ' + DA[s.B] + ': qui comparirà il calcolo per il volume versato.']) : metodoSepara(st.k, st.c); metodoEl.innerHTML = '<ol class="lb-passi">' + m.map(function (p) { return '<li>' + L.esc(p).replace(/\^\(1\/(\d)\)/, '<sup>1/$1</sup>') + '</li>'; }).join('') + '</ol>'; }
 }

 /* ----- comandi ----- */
 var boxM = B.sotto, boxC = h('div', { style: 'display:contents' }), cV, cVB, cCom, cL, metodoEl = h('div'), pannM = L.gruppo('Come si fa nel compito', [metodoEl], { chiuso: false });
 var pE = L.scelta({ nome: 'Esperimento', riga: true, opzioni: [['sciogli', 'Sciogli'], ['mescola', 'Mescola'], ['separa', 'Separa']], val: 'sciogli', onch: function (e) { st.compito = null; st.K = null; vai(e); } });
 function vai(e, o) { // apre un esperimento con dati di partenza sensati
  st.e = e; pE.metti(e); st.verso = null; fiocchi = []; o = o || {}; if (e !== 'separa') { st.s = o.s ? sale(o.s) : st.s; st.K = o.K || null; } var s0 = e !== 'separa' ? solPura(st.s, K()) : 0;
  if (e === 'sciogli') { st.Vm = o.Vm || 1000; st.V = o.V || 200; st.com = o.com || 0; st.tot = o.mg ? o.mg / 1000 / MM(st.s.f) : o.tot || s0 * 0.2 * 2.2; st.sciolti = o.giaSciolto ? sciogli(S_(), st.tot, st.V, st.com).moli : 0; }
  if (e === 'mescola') { var c0 = o.a ? null : parseFloat((s0 * 20).toPrecision(1)); if (c0 > 0.5) c0 = 0.5; st.a = o.a ? { C: o.a.C, V: o.a.V } : { C: c0, V: 50 }; st.cB = o.b ? o.b.C : c0; st.VBm = o.Vm || 100; st.VB = o.VB || 0; }
  if (e === 'separa') { st.k = COPPIE.filter(function (k) { return k.id === (o.k || st.k.id); })[0]; st.c = st.k.c.slice(); st.lib = o.lib || st.k.da; }
  scalaGrani(); comandi(); calcola(); if (L.quieto()) pronto(); grafico(); S.ridisegna();
 }
 function apri(v) { if (v[0] === 'c') { var c = COMPITI.filter(function (q) { return q.id === v.slice(2); })[0]; st.compito = c; vai(c.e, c); } else { st.compito = null; if (st.e === 'separa') vai('separa', { k: v.slice(2) }); else vai(st.e, { s: v.slice(2) }); } }
 function comandi() {
  boxC.innerHTML = ''; var f = st.fissi || {}, s = st.s, A = [], opz = st.e === 'separa' ? COPPIE.map(function (k) { return ['s:' + k.id, k.nome]; }) : SALI.map(function (q) { return ['s:' + q.n, q.n + ', Kps = ' + num(q.K)]; });
  if (f.testo) A.push(h('p', { class: 'lb-nt', html: f.testo })); if (!f.exp) A.push(pE.el); if (!f.sale) A.push(L.menu({ nome: st.e === 'separa' ? 'Ioni' : 'Sale', opzioni: [{ gruppo: 'Libero', opzioni: opz }, { gruppo: 'Dati di un compito', opzioni: COMPITI.map(function (c) { return ['c:' + c.id, c.nome]; }) }], val: st.compito ? 'c:' + st.compito.id : 's:' + (st.e === 'separa' ? st.k.id : s.n), onch: apri }).el); if (st.compito && !f.sale) A.push(h('p', { class: 'lb-nt', text: st.compito.prova }));
  cV = cVB = cCom = cL = null;
  if (st.e === 'sciogli') {
   if (!f.V) { cV = L.cursore({ nome: 'Volume d’acqua', min: 20, max: st.Vm, val: st.V, unita: 'mL', numero: true, onch: function (v) { st.verso = null; versa(v); } }); A.push(cV.el); }
   cCom = L.cursore({ nome: s.B + ' già presente (' + DA[s.B] + ')', min: 1e-7, max: 1, val: st.com || 1e-7, unita: 'M', log: true, numero: true, minVero: 0, testo: function (v) { return v <= 1.001e-7 ? '0' : num(v); }, onch: function (v) { st.com = v <= 1.001e-7 ? 0 : v; calcola(); if (L.quieto()) pronto(); grafico(); S.tocca(); } }); if (!f.com) A.push(cCom.el);
   if (!f.solido) A.push(h('div', { class: 'lb-riga' }, [L.pulsante('+ solido', function () { st.tot += solPura(s, K()) * 0.2; if (st.tot > 70 * st.grano) scalaGrani(); nevica(s, 8); calcola(); S.tocca(); }), L.pulsante('Togli il solido', function () { st.tot = st.sciolti; calcola(); S.tocca(); }), L.pulsante('Acqua pura', function () { st.com = 0; cCom.metti(1e-7); calcola(); if (L.quieto()) pronto(); grafico(); S.tocca(); })]));
  } else if (st.e === 'mescola') {
   var a1 = L.cursore({ nome: 'Nel becher: ' + DA[s.A], min: 1e-8, max: 1, val: st.a.C, unita: 'M', log: true, numero: true, onch: function (v) { st.a.C = v; scalaGrani(); calcola(); grafico(); S.tocca(); } }), a2 = L.cursore({ nome: 'Volume nel becher', min: 5, max: 200, passo: 1, val: st.a.V, unita: 'mL', numero: true, onch: function (v) { st.a.V = v; scalaGrani(); calcola(); grafico(); S.tocca(); } });
   var b1 = L.cursore({ nome: 'Si versa: ' + DA[s.B], min: 1e-8, max: 1, val: st.cB, unita: 'M', log: true, numero: true, onch: function (v) { st.cB = v; scalaGrani(); calcola(); grafico(); S.tocca(); } }); cVB = L.cursore({ nome: 'Volume versato', min: 0, max: st.VBm, val: st.VB, unita: 'mL', numero: true, onch: function (v) { st.verso = null; versa(v); } });
   if (!f.a) A.push(a1.el, a2.el); if (!f.b) A.push(b1.el); if (!f.VB) A.push(cVB.el);
  } else {
   if (!f.c) ora0().forEach(function (io, i) { A.push(L.cursore({ nome: '[' + io + '] iniziale', min: 1e-6, max: 1, val: st.c[i], unita: 'M', log: true, numero: true, onch: function (v) { st.c[i] = v; scalaGrani(); calcola(); grafico(); S.tocca(); } }).el); });
   cL = L.cursore({ nome: st.k.P + ' libero', min: st.k.da, max: st.k.a, val: st.lib, unita: 'M', log: true, numero: true, onch: libera }); A.push(cL.el); if (!f.c) A.push(h('p', { class: 'lb-nt', text: 'Il cursore è la concentrazione di ' + st.k.P + ' rimasta libera: è quella che entra nel Kps. Quello aggiunto è di più, perché una parte finisce nel solido.' }));
  }
  boxC.appendChild(L.gruppo(null, A)); boxC.appendChild(pannG); if (!f.metodo) boxC.appendChild(pannM);
  if (!f.metodo) boxC.appendChild(L.gruppo('Come leggere la figura', [h('p', { class: 'lb-nt', html: 'Nella <b>lente</b> gli ioni sono in proporzione vera; i lampi sono ioni che lasciano il solido mentre altri ci tornano: è un equilibrio dinamico. I <b>granelli</b> in fondo sono in proporzione alle moli di solido. La velocità con cui il sale si scioglie è solo un modello; le concentrazioni finali sono quelle esatte.' }), h('p', { class: 'lb-nt', text: 'Kps a 25 °C. ' + (st.e === 'separa' ? '' : s.n + ': ' + (st.K ? 'valore dato nel testo del problema.' : s.fonte + '.')) })], { chiuso: true }));
 }
 function ora0() { return st.k.s.map(function (n) { return altro(sale(n), st.k.P).ione; }); }

 /* ----- prevedi ----- */
 function nuovaDomanda() {
  var q = domanda(Math.random); boxM.innerHTML = ''; st.compito = null; st.K = null; st.gelo = false; st.fissi = {}; var acqua = q.tipo === 'acqua' || q.tipo === 'comune';
  if (q.e === 'mescola') vai('mescola', { s: q.s, a: q.a, b: { C: q.cB }, Vm: q.VB * 1.25 }); else if (q.e === 'separa') vai('separa', { k: q.k }); else vai('sciogli', { s: q.s, V: 200, Vm: 1000, com: 0, giaSciolto: acqua, tot: solPura(sale(q.s)) * 0.2 * (acqua ? 5 : 2) });
  st.gelo = !acqua; boxC.innerHTML = ''; calcola(); S.ridisegna();
  var o = { testo: q.testo, onEsito: esito, altra: nuovaDomanda, spiega: L.esc(q.spiega).replace(/\^\(1\/(\d)\)/, '<sup>1/$1</sup>'), dopo: function () {
   st.gelo = false; if (q.e === 'mescola') versaFino(q.VB); else if (q.e === 'separa') { var z = separazione(st.k, st.c); st.lib = z.soglia2 * 0.95; scalaGrani(); } else if (q.tipo === 'acqua') { if (q.cosa === 'solido') { st.tot *= 1.5; } else versaFino(400); } else if (q.com) st.com = q.com; calcola(); if (L.quieto()) pronto(); boxC.appendChild(pannG); grafico(); S.fermata = false; S.tocca(); } };
  if (q.numero !== undefined) { o.giusta = q.numero; o.toll = q.toll; o.unita = q.unita; o.etichetta = q.tipo === 'inverso' ? 'Kps =' : 's ='; boxM.appendChild(L.domandaNumero(o)); } else { o.opzioni = q.opzioni; o.giusta = q.giusta; boxM.appendChild(L.domanda(o)); }
 }
 /* ----- sfide ----- */
 function pronta(e, o, fissi) { return function () { st.fissi = fissi; fissi.metodo = 1; fissi.exp = 1; fissi.sale = 1; st.cela = !!fissi.cela; st.gelo = false; st.compito = null; st.K = null; vai(e, o); if (S) S.fermata = false; }; }
 var agcl = sale('AgCl'), pb = sale('PbCl₂'), Vpb = 1 / MM('PbCl2') / solPura(pb) * 1000, SFIDE = [
  { nome: 'Fai sparire il solido', testo: 'In 100 mL ci sono 1,00 g di <b>PbCl₂</b>. Versa acqua finché si scioglie tutto, senza esagerare: al massimo il 5% più del necessario.', prepara: pronta('sciogli', { s: 'PbCl₂', V: 100, Vm: 500, mg: 1000, giaSciolto: true }, { com: 1, solido: 1 }), verifica: function () { var r = st.V / Vpb; return { ok: r >= 0.9999 && r <= 1.05, testo: r < 0.9999 ? 'A ' + num(st.V) + ' mL si sciolgono al massimo ' + num(solPura(pb) * st.V / 1000 * MM('PbCl2')) + ' g: c’è ancora solido.' : 'Volume ' + num(st.V) + ' mL.' }; }, aiuto: 'Trova s da Kps = 4s³, passa ai g/L e chiediti quanti litri servono per 1,00 g.', mostra: function () { versaFino(Vpb * 1.01); }, spiega: 's = (1,2·10⁻⁵/4)<sup>1/3</sup> = 0,0144 M = 4,01 g/L: servono 1,00/4,01 = 0,249 L.' },
  { nome: 'Cento volte meno', testo: 'Con lo ione comune, rendi <b>AgCl</b> esattamente <b>100 volte meno solubile</b> che in acqua pura (errore massimo 5%).', prepara: pronta('sciogli', { s: 'AgCl', V: 200, mg: 2, giaSciolto: true }, { V: 1, solido: 1 }), verifica: function () { var r = solPura(agcl) / C.sConIoni(agcl.K, 1, 1, 0, st.com); return { ok: Math.abs(r / 100 - 1) <= 0.05, testo: 'Adesso è ' + num(r) + ' volte meno solubile, con [Cl⁻] = ' + num(st.com) + ' M.' }; }, aiuto: 's in acqua è √Kps = 1,34·10⁻⁵ M: vuoi s = 1,34·10⁻⁷ M. Quanto Cl⁻ serve perché s·[Cl⁻] = Kps?', mostra: function () { st.com = agcl.K / (solPura(agcl) / 100); cCom.metti(st.com); calcola(); if (L.quieto()) pronto(); grafico(); S.tocca(); }, spiega: '[Cl⁻] = 1,8·10⁻¹⁰/1,34·10⁻⁷ = 1,34·10⁻³ M: basta pochissimo sale da cucina, circa 78 mg al litro.' },
  { nome: 'A un passo dal precipitato', testo: 'Nel becher: 50 mL di AgNO₃ 2,0·10⁻³ M. Si versano 50 mL di NaCl. Scegli la concentrazione di <b>NaCl</b> più alta che <b>non</b> fa precipitare AgCl (errore massimo 5%).', prepara: pronta('mescola', { s: 'AgCl', a: { C: 2e-3, V: 50 }, b: { C: 1e-4 }, VB: 50, Vm: 60 }, { a: 1, VB: 1 }), verifica: function () { var r = ora.Q0 / agcl.K; return { ok: r <= 1.0001 && r >= 0.95, testo: 'Q = ' + num(ora.Q0) + (r > 1 ? ' > Kps: precipita.' : ' < Kps.') }; }, aiuto: 'Dopo il mescolamento [Ag⁺] = 1,0·10⁻³ M. Trova il massimo [Cl⁻] nel volume totale, poi torna indietro di un fattore 2.', mostra: function () { st.cB = 3.55e-7; comandi(); calcola(); grafico(); S.tocca(); }, spiega: '[Cl⁻] = Kps/1,0·10⁻³ = 1,8·10⁻⁷ M nella miscela, quindi 3,6·10⁻⁷ M nella soluzione che si versa.' },
  { nome: 'Separa cloruro e cromato', testo: 'Cl⁻ e CrO₄²⁻ sono 0,010 M ciascuno. Scegli [Ag⁺] in modo che precipiti <b>più cloruro possibile senza far precipitare Ag₂CrO₄</b> (margine 10%).', prepara: pronta('separa', { k: 'cl-cro4' }, { c: 1, cela: 1 }), verifica: function () { var z = separazione(st.k, st.c), r = st.lib / z.soglia2; return { ok: r <= 1.0001 && r >= 0.9, testo: r > 1.0001 ? 'Il cromato ha già iniziato a precipitare.' : 'Di Cl⁻ resta il ' + num(ora.r.R[0].f * 100) + '%.' }; }, aiuto: 'Per il cromato: [Ag⁺]²·0,010 = 1,1·10⁻¹².', mostra: function () { libera(separazione(st.k, st.c).soglia2 * 0.97); }, spiega: '[Ag⁺] = √(1,1·10⁻¹²/0,010) = 1,05·10⁻⁵ M; allora [Cl⁻] = 1,8·10⁻¹⁰/1,05·10⁻⁵ = 1,7·10⁻⁵ M, lo 0,17% di quello iniziale.' },
  { nome: 'Magnesio quasi a zero', testo: 'Una soluzione è satura di <b>Mg(OH)₂</b>. Aggiungi NaOH (OH⁻) quanto basta per portare [Mg²⁺] sotto 1,0·10⁻⁶ M, ma non più del doppio del necessario.', prepara: pronta('sciogli', { s: 'Mg(OH)₂', V: 200, mg: 20, giaSciolto: true }, { V: 1, solido: 1 }), verifica: function () { var A = C.sConIoni(5.6e-12, 1, 2, 0, st.com); return { ok: A <= 1e-6 && st.com <= 2 * 2.37e-3, testo: '[Mg²⁺] all’equilibrio = ' + num(A) + ' M con [OH⁻] aggiunto = ' + num(st.com) + ' M.' }; }, aiuto: '[Mg²⁺]·[OH⁻]² = 5,6·10⁻¹².', mostra: function () { st.com = 2.5e-3; cCom.metti(st.com); calcola(); if (L.quieto()) pronto(); grafico(); S.tocca(); }, spiega: '[OH⁻] = √(5,6·10⁻¹²/1,0·10⁻⁶) = 2,37·10⁻³ M, cioè pH 11,4.' }
 ];
 function cambiaModo(m) { boxM.innerHTML = ''; st.gelo = false; st.fissi = null; st.cela = false; st.verso = null; if (m === 'prevedi') { nuovaDomanda(); return; } if (m === 'sfida') { var sf = L.sfide({ elenco: SFIDE, onEsito: function (i, ok) { if (ok) esito(true); } }); boxM.appendChild(sf.el); sf.apri(0); return; } st.compito = null; st.K = null; vai('sciogli', { s: 'AgCl' }); }
 B.dx.appendChild(boxC); var c0 = dati && COMPITI.filter(function (c) { return c.id === dati; })[0]; if (c0) apri('c:' + c0.id); else vai('sciogli', { s: 'AgCl' });
 return { S: S, st: st, B: B };
}

g.B6LAB = g.B6LAB || {};
g.B6LAB.kps = { mount: mount, _core: { SALI: SALI, sale: sale, COPPIE: COPPIE, COMPITI: COMPITI, DA: DA, cari: cari, solPura: solPura, sciogli: sciogli, mescola: mescola, inizio: inizio, separa: separa, separazione: separazione, pHoh: pHoh, COL: COL, metodoSciogli: metodoSciogli, metodoMescola: metodoMescola, metodoSepara: metodoSepara, domanda: domanda } };
if (typeof module !== 'undefined') module.exports = g.B6LAB.kps;
})(typeof window !== 'undefined' ? window : globalThis);
