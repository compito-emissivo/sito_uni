/* Verifica indipendente degli esercizi con dati nuovi (materie/chimica/b7/generatori.js).
 * 1) Con i DATI ORIGINALI dei compiti il generatore deve ridare i risultati già verificati dei Blocchi 5 e 6
 *    (esercizi svolti P6.x calcolati con il risolutore generale B6CORE, problemi P5.x).
 * 2) Con dati casuali (molti semi per famiglia) ogni risultato è ricalcolato con un metodo diverso:
 *    risolutore generale del Blocco 6 (bisezione su Q = K, bilancio di carica, Nernst sulle semicelle) o conti scritti qui.
 * 3) Controlli di forma: testo senza NaN/undefined, valori finiti, scelte valide, stesso seme = stesso problema,
 *    il valore atteso scritto con 4 cifre viene accettato dal correttore. */
global.window = undefined;
require('../materie/chimica/b4/compito.js');
require('../materie/chimica/b6/core.js'); require('../materie/chimica/b6/svolti.js');
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/chimica/materia.js');
require('../materie/chimica/b5/dati.js'); require('../materie/chimica/b5/problemi.js');
require('../materie/chimica/b7/generatori.js'); require('../materie/chimica/b7/simulatore.js');
var G = GenB7, C = B6CORE, S = SimEsameB7._core, ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; if (!c || process.env.V) console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vicino(a, b, rel) { return Math.abs(a - b) <= (rel || 1e-6) * Math.abs(b); }
function rv(p, k) { return p.r.filter(function (r) { return r.k === k; })[0]; }
var SV = {}; SvoltiB6._core.PROB.forEach(function (p) { SV[p.id] = p; });
function sv(id, nome) { return SV[id].ris.filter(function (r) { return r.nome === nome; })[0].v; }
var P5 = {}; ProblemiB5.forEach(function (p) { P5[p.id] = p.calc(); });
function p5(id, k) { return P5[id].r.filter(function (r) { return r.k === k; })[0].v; }

/* ---------------- 1) dati originali ---------------- */
var p = G.genera('pila', 1, { sx: 'Co', csx: '0,20', Vsx: '0,5', dx: 'Ni', cdx: '0,40', Vdx: '0,1', modo: 'carica', I: '400' });
t('pila 07/06/2024 · fem = P6.23', vicino(rv(p, 'a').v, sv('P6.23', 'fem'), 1e-9), rv(p, 'a').v);
t('pila 07/06/2024 · [Co²⁺] finale = P6.23', vicino(rv(p, 'c').v, sv('P6.23', '[Co²⁺] finale'), 1e-6), rv(p, 'c').v);
t('pila 07/06/2024 · [Ni²⁺] finale = P6.23', vicino(rv(p, 'd').v, sv('P6.23', '[Ni²⁺] finale'), 1e-6), rv(p, 'd').v);
t('pila 30/01/2026 · carica = C30012026-1', vicino(rv(p, 'e').v, sv('C30012026-1', 'carica erogata'), 1e-6), rv(p, 'e').v);
t('pila 07/06/2024 · polo positivo Ni (destra)', rv(p, 'b').v === 1);
t('pila 07/06/2024 · a mano: fem = 0,03 + 0,0296·log 2', vicino(rv(p, 'a').v, 0.03 + 0.0296 * Math.log10(2), 1e-9));
p = G.genera('pila', 1, { sx: 'Co', csx: '0,10', Vsx: '1', dx: 'Ni', cdx: '0,20', Vdx: '0,2', modo: 'tempo', I: '400' });
t('pila 12/01/2024 · tempo = P6.24', vicino(rv(p, 'e').v, sv('P6.24', 'tempo'), 1e-6), rv(p, 'e').v);
p = G.genera('pconc', 1, { m: 'Cu', c1: '0,012', V1: '1,0', c2: '0,50', V2: '0,20' });
t('pila a concentrazione 28/06/2024 · fem = P6.29', vicino(rv(p, 'a').v, sv('P6.29', 'fem'), 1e-9), rv(p, 'a').v);
t('pila a concentrazione 28/06/2024 · [Cu²⁺] finale = 0,112/1,2', vicino(rv(p, 'c').v, 0.112 / 1.2, 1e-12));
t('pila a concentrazione · polo + destra', rv(p, 'b').v === 1);
p = G.genera('ph', 1, { b: 1, cs: '1,5·10⁻⁴', Vs: '60', cw: '2,2·10⁻³', Vw: '90' });
t('pH 07/06/2024 · = P6.14', Math.abs(rv(p, 'a').v - sv('P6.14', 'pH')) < 1e-9, rv(p, 'a').v);
p = G.genera('ph', 1, { b: 0, cs: '2,20·10⁻⁵', Vs: '40', cw: '0,025', Vw: '110' });
t('pH 13/09/2024 · = P6.15', Math.abs(rv(p, 'a').v - sv('P6.15', 'pH')) < 1e-9, rv(p, 'a').v);
t('α 13/09/2024 · = P6.15', vicino(rv(p, 'b').v, sv('P6.15', 'α'), 1e-9), rv(p, 'b').v);
p = G.genera('gas', 1, { rx: 0, n0: '0,50', V1: '15', V2: '0,75' });
t('fosgene 19/07/2024 · α a 15 L = P6.6', vicino(rv(p, 'a').v, SV['P6.6'].ris[0].v, 1e-6), rv(p, 'a').v);
t('fosgene 19/07/2024 · α a 0,75 L = P6.6', vicino(rv(p, 'd').v, SV['P6.6'].ris[1].v, 1e-6), rv(p, 'd').v);
p = G.genera('kps', 1, { s: 0, c: '0,10', V: '250' });
t('MgF₂ 16/11/2024 · Kps = P6.16', vicino(rv(p, 'a').v, sv('P6.16', 'Kps'), 1e-9));
t('MgF₂ 16/11/2024 · massa = P6.16 (approssimata, entro 0,1 %)', vicino(rv(p, 'b').v, sv('P6.16', 'massa sciolta'), 1e-3), rv(p, 'b').v);
p = G.genera('stech', 1, { mOx: '1600', mMg: '750' });
t('Mg + Fe₂O₃ 07/06/2024 · limitante = P5.1', (rv(p, 'a').v === 0 ? 'Mg' : 'Fe₂O₃') === (p5('P5.1', '1') === 0 ? 'Mg' : 'Fe₂O₃'));
t('Mg + Fe₂O₃ 07/06/2024 · ferro = P5.1', vicino(rv(p, 'b').v, p5('P5.1', '2'), 1e-9), rv(p, 'b').v);
t('Mg + Fe₂O₃ 07/06/2024 · calore = −(ΔH di P5.1)', vicino(rv(p, 'c').v, -p5('P5.1', '3'), 1e-9), rv(p, 'c').v);
p = G.genera('stech', 1, { mOx: '1800', mMg: '700' });
t('Mg + Fe₂O₃ 12/01/2024 · ferro = P5.2', vicino(rv(p, 'b').v, p5('P5.2', '2'), 1e-9) && (rv(p, 'a').v === 0) === (p5('P5.2', '1') === 0));
p = G.genera('hess', 1, { tipo: 'glic', m: '50' });
t('glicerolo 28/06/2024 · ΔHf = −671 kJ/mol (a mano) e = P5.4', vicino(rv(p, 'a').v, -671, 1e-12) && vicino(rv(p, 'a').v, P5['P5.4'].r[0].v, 1e-9), P5['P5.4'].r[0].v);
p = G.genera('hess', 1, { tipo: 'prop', V: '12,5' });
var p56 = P5['P5.6'].r.filter(function (r) { return /CH₄/.test(r.lab) && r.u === 'L'; })[0];
t('propano/metano 16/02/2024 · V(CH₄) = P5.6', p56 && vicino(rv(p, 'c').v, p56.v, 1e-6), p56 && p56.v);
t('propano/metano · a mano 12,5·2046,15/803,1', vicino(rv(p, 'c').v, 12.5 * 2046.15 / 803.1, 1e-9));
p = G.genera('raoult', 1, { mw: '200', P: '4,548' });
t('NaCl 30/01/2026 · massa = compito vero (b5)', vicino(rv(p, 'a').v, P5['C 30/01/2026'].r[0].v, 1e-9), rv(p, 'a').v);
t('NaCl 30/01/2026 · CaCl₂ meno ridotta', rv(p, 'b').scelte[rv(p, 'b').v] === 'meno ridotta');

/* ---------------- 2) dati casuali contro metodi indipendenti ---------------- */
var NS = 400;
function semi(f, cb) { for (var s = 1; s <= NS; s++) cb(G.genera(f, s * 7919 + 13), s); }
function met(c, V, E0) { return { E0: E0, n: 2, V: V, sp: [{ nome: 'M²⁺', nu: -1, c: c }, { nome: 'M', nu: 1, ph: 's' }] }; }
var MET = G._int.MET, err = { pila: 0, pconc: 0, ph: 0, gas: 0, kps: 0, stech: 0, hess: 0, raoult: 0 };
semi('pila', function (p) {
 var d = p.dati, sx = met(G.val(d.csx), G.val(d.Vsx), MET[d.sx]), dx = met(G.val(d.cdx), G.val(d.Vdx), MET[d.dx]);
 var pl = C.pila(sx, dx), sc = C.scarica(sx, dx), anSx = pl.catodo === 'destra';
 var cA = (anSx ? sc.an : sc.an)['M²⁺'], cC = sc.cat['M²⁺'];
 var e = rv(p, 'e'), Q = e.lab === 'Carica erogata' ? e.v : e.v * G.val(d.I) / 1000;
 var bad = !vicino(rv(p, 'a').v, pl.fem, 1e-9) || rv(p, 'b').v !== (pl.catodo === 'sinistra' ? 0 : 1) || !vicino(rv(p, 'c').v, cA, 1e-6) || !vicino(rv(p, 'd').v, cC, 1e-4) || !vicino(Q, sc.carica, 1e-6) || pl.fem < 0.005;
 if (bad) { err.pila++; if (err.pila < 3) console.log('pila', JSON.stringify(d), rv(p, 'a').v, pl.fem, rv(p, 'c').v, cA, rv(p, 'd').v, cC, Q, sc.carica); }
});
semi('pconc', function (p) {
 var d = p.dati, E0 = 0.34, sx = met(G.val(d.c1), G.val(d.V1), E0), dx = met(G.val(d.c2), G.val(d.V2), E0);
 var pl = C.pila(sx, dx), sc = C.scarica(sx, dx);
 var bad = !vicino(rv(p, 'a').v, pl.fem, 1e-9) || rv(p, 'b').v !== (pl.catodo === 'sinistra' ? 0 : 1) || !vicino(rv(p, 'c').v, sc.cat['M²⁺'], 1e-6) || !vicino(rv(p, 'c').v, sc.an['M²⁺'], 1e-6) || !vicino(rv(p, 'd').v, sc.carica, 1e-6);
 if (bad) { err.pconc++; if (err.pconc < 3) console.log('pconc', JSON.stringify(d), rv(p, 'c').v, sc.cat, sc.an, rv(p, 'd').v, sc.carica); }
});
semi('ph', function (p) {
 var d = p.dati, Kb = G.val(G._int.BASI[d.b].Kb), Vt = +d.Vs + +d.Vw, Cs = G.val(d.cs) * d.Vs / Vt, Cw = G.val(d.cw) * d.Vw / Vt;
 var hx = C.hEsatto({ cb: Cs, basi: [[Cw, Kb]] }), pHx = -Math.log10(hx), oh = 1e-14 / hx, x = oh - Cs;   // bilancio di carica, con l'acqua
 var bad = Math.abs(rv(p, 'a').v - pHx) > 0.005 || !vicino(rv(p, 'b').v, x / Cw, 0.005) || rv(p, 'a').v < 8;
 if (bad) { err.ph++; if (err.ph < 3) console.log('ph', JSON.stringify(d), rv(p, 'a').v, pHx, rv(p, 'b').v, x / Cw); }
});
semi('gas', function (p) {
 var d = p.dati, rx0 = G._int.RXG[d.rx], rx = { sp: [{ f: 'AB', nu: -1, ph: 'g' }, { f: 'A', nu: 1, ph: 'g' }, { f: 'B', nu: 1, ph: 'g' }], K: G.val(rx0.K) }, n0 = G.val(d.n0);
 var e1 = C.equilibrio(rx, [n0, 0, 0], { V: G.val(d.V1), T: rx0.T }), e2 = C.equilibrio(rx, [n0, 0, 0], { V: G.val(d.V2), T: rx0.T });
 var a1 = e1.xi / n0, a2 = e2.xi / n0, P1 = (n0 + e1.xi) * 0.08206 * rx0.T / G.val(d.V1);
 var bad = !vicino(rv(p, 'a').v, a1, 1e-6) || !vicino(rv(p, 'd').v, a2, 1e-6) || !vicino(rv(p, 'b').v, P1, 1e-6) || !vicino(rv(p, 'c').v, e1.n[0] / (n0 + e1.xi), 1e-5);
 if (bad) { err.gas++; if (err.gas < 3) console.log('gas', JSON.stringify(d), rv(p, 'a').v, a1); }
});
semi('kps', function (p) {
 var d = p.dati, sal = G._int.SALI[d.s], Kps = sal.dato === 's' ? C.kpsDaS(G.val(sal.s), 1, 2) : G.val(sal.Kps);
 var s1 = C.sConIoni(Kps, 1, 2, 0, G.val(d.c)), M = C.massaMolare(d.s === 0 ? 'MgF2' : 'CaF2');
 var a = sal.dato === 's' ? Kps : C.sDaKpsPura(Kps, 1, 2);
 var bad = !vicino(rv(p, 'a').v, a, 1e-6) || !vicino(rv(p, 'b').v, s1 * G.val(d.V) / 1000 * M, 1e-4) || !vicino(rv(p, 'b').v, Kps / Math.pow(G.val(d.c), 2) * G.val(d.V) / 1000 * M, 0.01);
 if (bad) { err.kps++; if (err.kps < 3) console.log('kps', JSON.stringify(d), rv(p, 'b').v, s1 * G.val(d.V) / 1000 * M); }
});
semi('stech', function (p) {
 var d = p.dati, nOx = G.val(d.mOx) / C.massaMolare('Fe2O3'), nMg = G.val(d.mMg) / C.massaMolare('Mg'), xi = Math.min(nOx, nMg / 3);
 var bad = rv(p, 'a').v !== (nMg / 3 < nOx ? 0 : 1) || !vicino(rv(p, 'b').v, 2 * xi * C.massaMolare('Fe'), 1e-9) || !vicino(rv(p, 'c').v, 979.6 * xi, 1e-9) || Math.abs(nMg / 3 - nOx) / nOx < 0.05;
 if (bad) err.stech++;
});
semi('hess', function (p) {
 var d = p.dati, bad;
 if (d.tipo === 'prop') bad = !vicino(rv(p, 'a').v, -2046.15, 1e-9) || !vicino(rv(p, 'b').v, -803.1, 1e-9) || !vicino(rv(p, 'c').v, G.val(d.V) * 2046.15 / 803.1, 1e-9);
 else bad = !vicino(rv(p, 'a').v, -671, 1e-9) || !vicino(rv(p, 'b').v, G.val(d.m) / (3 * 12.011 + 8 * 1.008 + 3 * 15.999) * 1655, 1e-9);
 if (bad) err.hess++;
});
semi('raoult', function (p) {
 var d = p.dati, P = G.val(d.P), g1 = rv(p, 'a').v, nw = G.val(d.mw) / (2 * 1.008 + 15.999), np = 2 * g1 / (22.990 + 35.45);
 var Pback = 4.620 * nw / (nw + np);   // rimettendo la massa trovata in Raoult si deve ritrovare la P del testo
 var bad = !vicino(Pback, P, 1e-9) || 4.620 - P < 0.03 || rv(p, 'b').v !== 1 || !(rv(p, 'a').alt[0] < g1);
 if (bad) { err.raoult++; if (err.raoult < 3) console.log('raoult', JSON.stringify(d), Pback, P); }
});
Object.keys(err).forEach(function (f) { t(f + ' · ' + NS + ' dati casuali ricalcolati con un metodo indipendente', err[f] === 0, err[f] + ' errori'); });

/* ---------------- 3) forma, determinismo, correttore ---------------- */
G.FAM.forEach(function (f) {
 var forma = 0, det = 0, corr = 0, vari = {};
 for (var s = 1; s <= 200; s++) {
  var a = G.genera(f.id, s), b = G.genera(f.id, s);
  if (JSON.stringify(a) !== JSON.stringify(b)) det++;
  vari[JSON.stringify(a.dati)] = 1;
  if (/NaN|undefined|Infinity|null/.test(a.testo + a.passi.join(' ')) || a.r.length < 2 || a.punti !== 5) forma++;
  a.r.forEach(function (r) {
   if (r.scelte) { if (!(Number.isInteger(r.v) && r.v >= 0 && r.v < r.scelte.length)) forma++; if (!S.giusta(r, r.v) || S.giusta(r, (r.v + 1) % r.scelte.length)) corr++; }
   else {
    if (!isFinite(r.v)) forma++;
    var scritto = G.nf(r.v, 4).replace(/·10([⁻⁰-⁹¹²³]+)/, function (m, e) { return 'e' + e.split('').map(function (c) { return c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); }).join(''); }).replace('−', '-');
    if (!S.giusta(r, scritto)) corr++;
    if (S.giusta(r, String(r.v * 1.2)) && r.abs === undefined) corr++;   // un valore sbagliato del 20 % non passa
    if (r.abs !== undefined && S.giusta(r, String(r.v + 0.1))) corr++;
   }
  });
 }
 t(f.id + ' · testi e risposte ben formati (200 semi)', forma === 0, forma);
 t(f.id + ' · stesso seme = stesso problema', det === 0, det);
 t(f.id + ' · il correttore accetta il valore giusto (4 cifre) e rifiuta quelli sbagliati', corr === 0, corr);
 t(f.id + ' · almeno 12 varianti diverse su 200 semi', Object.keys(vari).length >= 12, Object.keys(vari).length);
});
/* i numeri del testo sono quelli usati nei conti (una sola fonte: la stringa) */
t('val legge la notazione del testo', G.val('1,5·10⁻⁴') === 1.5e-4 && G.val('0,20') === 0.2 && G.val('2,20·10⁻⁵') === 2.2e-5 && G.val('4,00·10⁻¹¹') === 4e-11 && G.val('12,5') === 12.5);
t('nf scrive all\'italiana', G.nf(0.03889, 3) === '0,0389' && G.nf(28946.5, 4) === '28947' && G.nf(289465, 4) === '2,895·10⁵' && G.nf(-671, 4) === '−671,0' && G.nf(1.02e-21, 3) === '1,02·10⁻²¹');
var pp = G.genera('pila', 99); t('il testo della pila riporta le concentrazioni scelte', pp.testo.indexOf(pp.dati.csx + ' M') > 0 && pp.testo.indexOf(pp.dati.cdx + ' M') > 0);

console.log((ko ? 'KO ' : '') + ok + ' test superati' + (ko ? ', ' + ko + ' falliti' : ''));
process.exitCode = ko ? 1 : 0;
