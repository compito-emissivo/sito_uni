/* Test del formulario interattivo di chimica (materie/chimica/formulario.js + js/formulario.js).
 * Controlla: integrità dei dati (id, unità, voci collegate), gli esempi degli appunti, l'inversione di
 * ogni formula, le conversioni di unità, la lettura dei numeri all'italiana e il confronto con i motori
 * indipendenti dei blocchi (b2/strumenti.js, b4/atlante.js, b5/atlante.js, b6/core.js, problemi svolti B4/B5). */
global.window = global;
var R = '../materie/chimica/';
require('../js/core/registro.js');
require(R + 'materia.js');
['b1', 'b2', 'b3', 'b4', 'b5', 'b6'].forEach(function (b) { require(R + b + '/dati.js'); });
require(R + 'formulario.js');
require('../js/formulario.js');
require(R + 'b2/strumenti.js');
require(R + 'b4/compito.js');
require(R + 'b4/atlante.js');
require(R + 'b4/problemi.js');
require(R + 'b5/atlante.js');
require(R + 'b5/problemi.js');
require(R + 'b6/core.js');

var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function rel(a, b) { return b === 0 ? Math.abs(a) : Math.abs(a - b) / Math.abs(b); }
function near(n, a, b, tol) { t(n, isFinite(a) && rel(a, b) <= (tol || 1e-6), a + ' vs ' + b); }

var D = FORMULARI.chimica, C = Formulario._core, U = C.UNITA;
function F(id) { return D.formule.filter(function (x) { return x.id === id; })[0]; }
function calc(id, val, inc) { return C.risolvi(F(id), val, inc); }
function fnOut(id, val) { return F(id).fn(val).filter(function (u) { return typeof u !== 'string'; }); }

/* ---------- 1) integrità dei dati ---------- */
var ids = {}, dup = [];
D.formule.forEach(function (f) { if (ids[f.id]) dup.push(f.id); ids[f.id] = 1; });
t('id delle formule unici', dup.length === 0, dup.join(','));
t('almeno 80 formule', D.formule.length >= 80, D.formule.length);

var voci = {}, unita = {};
SITO.byMateria.chimica.blocchi.forEach(function (b) {
 SITO.vociBlocco(b).forEach(function (v) { voci[v.id] = 1; });
 (b.dispense || []).forEach(function (d) { (d.unita || d.u || []).forEach(function (u) { unita[u.id] = b.n; }); });
});
var vm = [], vd = [], um = [], dm = [], em = [], km = [], bm = [];
D.formule.forEach(function (f) {
 var vs = {};
 (f.voci || []).forEach(function (id) { if (!voci[id]) vm.push(f.id + ':' + id); if (vs[id]) vd.push(f.id + ':' + id); vs[id] = 1; });
 if (!f.u || unita[f.u] !== f.b) um.push(f.id + ':' + f.u);
 if (!D.blocchi[f.b]) bm.push(f.id);
 var keys = {};
 (f.v || []).forEach(function (v) {
  keys[v[0]] = 1;
  if (v[3] && !U[v[3]]) dm.push(f.id + ':' + v[3]);
  else if (v[3] && !(v[4] in U[v[3]])) dm.push(f.id + ':' + v[0] + ' base ' + v[4]);
 });
 Object.keys(f.ui || {}).forEach(function (k) {
  var v = f.v.filter(function (x) { return x[0] === k; })[0];
  if (!v || !(f.ui[k] in U[v[3]])) em.push(f.id + ':' + k);
 });
 Object.keys(f.eq || {}).forEach(function (k) { if (!keys[k]) km.push(f.id + ':' + k); });
});
t('tutte le voci collegate esistono nel sito', vm.length === 0, vm.join(' '));
t('nessuna voce collegata due volte alla stessa formula', vd.length === 0, vd.join(' '));
t('unità della dispensa esistente e nel blocco della formula', um.length === 0, um.join(' '));
t('blocco di ogni formula esistente (1–6)', bm.length === 0, bm.join(' '));
t('dimensioni e unità base esistenti nella tabella', dm.length === 0, dm.join(' '));
t('unità di visualizzazione compatibili', em.length === 0, em.join(' '));
t('le incognite risolvibili sono variabili della formula', km.length === 0, km.join(' '));
t('ogni formula ha condizioni di validità e fonte', D.formule.every(function (f) { return f.cond && f.fonte; }),
 D.formule.filter(function (f) { return !f.cond || !f.fonte; }).map(function (f) { return f.id; }).join(','));
t('ogni formula ha una calcolatrice o è solo teorica (zeff)', D.formule.every(function (f) { return f.eq || f.fn || f.reaz || f.id === 'zeff'; }));

/* ---------- 2) esempi degli appunti ---------- */
D.formule.forEach(function (f) {
 var es = f.es; if (!es) return;
 var tol = es.tol || 1e-3;
 try {
  if (f.eq) near('esempio ' + f.id + ' (' + es.x + ')', C.risolvi(f, es.d, es.x), es.r, tol);
  else if (f.fn) {
   var out = f.fn(es.d).filter(function (u) { return typeof u !== 'string'; }).map(function (u) { return u[2]; });
   es.r.forEach(function (r, i) { near('esempio ' + f.id + ' uscita ' + i, out[i], r, tol); });
  } else if (f.reaz) near('esempio ' + f.id, C.reazione(f, es.righe), es.r, tol);
 } catch (e) { t('esempio ' + f.id, false, e.message); }
});

/* ---------- 3) inversione: ricavare ogni variabile dalle altre ridà il valore di partenza ---------- */
D.formule.forEach(function (f) {
 if (!f.eq || !f.es || !f.es.x) return;
 var full = {}; for (var k in f.es.d) full[k] = f.es.d[k];
 full[f.es.x] = C.risolvi(f, f.es.d, f.es.x);
 Object.keys(f.eq).forEach(function (k) {
  if (k === f.es.x || !(k in full)) return;
  var v = {}; for (var j in full) if (j !== k) v[j] = full[j];
  var x = f.eq[k](v);
  near('inversione ' + f.id + ' → ' + k, x, full[k], 1e-7);
 });
});

/* ---------- 4) unità e numeri ---------- */
near('760 mmHg = 1 atm', C.conv(760, 'P', 'mmHg', 'atm'), 1, 1e-12);
near('1 atm = 101325 Pa', C.conv(1, 'P', 'atm', 'Pa'), 101325, 1e-12);
near('1 bar = 0,98692 atm', C.conv(1, 'P', 'bar', 'atm'), 1e5 / 101325, 1e-12);
near('25 °C = 298,15 K', C.conv(25, 'T', '°C', 'K'), 298.15, 1e-12);
near('500 mL = 0,5 L', C.conv(500, 'V', 'mL', 'L'), 0.5, 1e-12);
near('1 L·atm = 101,325 J', C.conv(1, 'E', 'L·atm', 'J'), 101.325, 1e-9);
near('1 kJ = 1000 J', C.conv(1, 'E', 'kJ', 'J'), 1000, 1e-12);
t('ogni unità ha un fattore positivo', Object.keys(U).every(function (d) { return Object.keys(U[d]).every(function (u) { return U[d][u] > 0; }); }));
t('leggi "0,25" = 0.25', C.leggi('0,25') === 0.25);
t('leggi "1,5·10⁻³" = 1.5e-3', rel(C.leggi('1,5·10⁻³'), 1.5e-3) < 1e-12, C.leggi('1,5·10⁻³'));
t('leggi "6.022e23"', C.leggi('6.022e23') === 6.022e23);
t('leggi "2,5x10^4" = 25000', C.leggi('2,5x10^4') === 25000, C.leggi('2,5x10^4'));
t('leggi "−3,2" = −3.2', C.leggi('−3,2') === -3.2);
t('leggi "1.234,5" = 1234.5', C.leggi('1.234,5') === 1234.5);
t('leggi testo non numerico = NaN', isNaN(C.leggi('abc')) && isNaN(C.leggi('')));
t('num 0,015234 → "0,01523"', C.num(0.015234) === '0,01523', C.num(0.015234));
t('num 1,75e-5 → "1,75·10⁻⁵"', C.num(1.75e-5) === '1,75·10⁻⁵', C.num(1.75e-5));
t('num −2,5 → "−2,5"', C.num(-2.5) === '−2,5', C.num(-2.5));
t('num 9,9996e-4 arrotonda a 1·10⁻³', C.num(9.9996e-4) === '1·10⁻³', C.num(9.9996e-4));
t('numInput 1,5e-6 rileggibile', rel(C.leggi(C.numInput(1.5e-6)), 1.5e-6) < 1e-9, C.numInput(1.5e-6));

/* ---------- 5) confronto con i motori dei blocchi ---------- */
var A4 = AtlasB4._core, A5 = AtlasB5._core, B6 = B6CORE;
// gas ideali e van der Waals (b4/atlante.js)
near('gas ideali = AtlasB4.pIdeale', calc('gas-ideali', { n: 2, V: 5, T: 350 }, 'P'), A4.pIdeale(2, 5, 350), 2e-3);
near('van der Waals = AtlasB4.pVdw', calc('van-der-waals', { n: 2, V: 5, T: 350, a: 3.59, b: 0.0427 }, 'P'), A4.pVdw(2, 5, 350, 3.59, 0.0427), 2e-3);
near('v_rms = AtlasB4.vrms', calc('vrms', { T: 373.15, M: 0.016 }, 'v'), A4.vrms(373.15, 16), 1e-3);
// problemi svolti B4: P4.6 v_rms di H2 e He a 27 °C (soluzioni del problema: 1927,0 e 1367,6 m/s)
near('P4.6 v_rms H₂ (M 2,016)', calc('vrms', { T: 300.15, M: 0.002016 }, 'v'), 1927.0, 2e-3);
near('P4.6 v_rms He (M 4,0026)', calc('vrms', { T: 300.15, M: 0.0040026 }, 'v'), 1367.6, 2e-3);
// colligative e Gibbs (b5/atlante.js)
var ra = A5.raoult(400, 100, 0.3);
near('Raoult P totale = AtlasB5.raoult', calc('raoult', { X: 0.3, PA: 400, PB: 100 }, 'P'), ra.P, 1e-9);
near('i di van \'t Hoff = AtlasB5.vantHoff', calc('van-t-hoff-i', { a: 0.35, nu: 3 }, 'i'), A5.vantHoff(0.35, 3), 1e-12);
near('ΔG = ΔH − TΔS = AtlasB5.dG', calc('gibbs', { dH: 178.3, T: 1300, dS: 160.5 }, 'dG'), A5.dG(178.3, 160.5, 1300), 1e-9);
near('T di inversione = AtlasB5.tInversione', calc('gibbs', { dG: 0, dH: 178.3, dS: 160.5 }, 'T'), A5.tInversione(178.3, 160.5), 1e-9);
// P5.15: ΔG298 = 130,471 kJ, Tinv 1110,90 K → ricavati dai dati con la formula di Gibbs
t('P5.15: a T di inversione ΔG = 0', Math.abs(calc('gibbs', { dH: 178.3, T: A5.tInversione(178.3, 160.5), dS: 160.5 }, 'dG')) < 1e-9);
// equilibri (b6/core.js)
near('Kp da Kc = B6CORE.kpDaKc', calc('kp-kc', { Kc: 0.5, T: 500, dn: -2 }, 'Kp'), B6.kpDaKc(0.5, -2, 500), 1e-3);
near('K da ΔG° = B6CORE.kDaDG', calc('dg-k', { G: -12000, T: 298.15 }, 'K'), B6.kDaDG(-12000, 298.15), 1e-6);
near('van \'t Hoff = B6CORE.vantHoff', calc('van-t-hoff', { K1: 4.5e-2, H: 57200, T1: 298, T2: 350 }, 'K2'), B6.vantHoff(4.5e-2, 57200, 298, 350), 1e-6);
near('solubilità pura = B6CORE.sDaKpsPura (1:2)', calc('kps', { Kps: 1.8e-11, x: 1, y: 2 }, 's'), B6.sDaKpsPura(1.8e-11, 1, 2), 1e-9);
near('solubilità pura = B6CORE.sDaKpsPura (3:2)', calc('kps', { Kps: 2.0e-29, x: 3, y: 2 }, 's'), B6.sDaKpsPura(2.0e-29, 3, 2), 1e-9);
[[0.1, 1.75e-5], [0.001, 1.75e-5], [0.05, 6.8e-4]].forEach(function (c) {
 var o = fnOut('acido-debole', { C: c[0], K: c[1], tipo: 1 });
 near('acido debole C=' + c[0] + ' = B6CORE.metodoDebole', o[0][2], B6.metodoDebole(c[0], c[1]).x, 1e-9);
});
near('tempo di elettrolisi = B6CORE.tempoFaraday', calc('faraday', { m: 1.0787, M: 107.87, I: 2, z: 1 }, 't'), B6.tempoFaraday(0.01, 2), 1e-3);
near('Nernst con 0,0592/n', calc('nernst', { E0: 1.10, n: 2, Q: 0.01 }, 'E'), 1.10 - 0.0592 / 2 * Math.log10(0.01), 1e-6);
// tipo di legame (b2/strumenti.js): stesse soglie
[['Na', 'Cl'], ['H', 'Cl'], ['C', 'H'], ['H', 'F'], ['Si', 'O'], ['Al', 'F']].forEach(function (p) {
 var tl = AtlasB2x._core.tipoLegame(p[0], p[1]), en = AtlasB2x._core.en;
 var o = F('delta-en').fn({ a: en(p[0]), b: en(p[1]) });
 var testo = o.filter(function (u) { return typeof u === 'string'; }).join(' ').toLowerCase();
 var atteso = /puro/.test(tl.tipo) ? 'puro' : /polare/.test(tl.tipo) ? 'polare' : /confine/.test(tl.tipo) ? 'confine' : 'ionico';
 t('ΔEN ' + p.join('–') + ' stessa classe di AtlasB2x (' + tl.tipo + ')', testo.indexOf(atteso) >= 0, testo);
});

/* ---------- 6) vista: ogni formula si disegna senza errori ---------- */
var ctx = { row: function () { return '<div class="voce"></div>'; }, esc: function (s) { return String(s); }, voce: function () { return null; } };
var errHTML = [];
D.formule.forEach(function (f) {
 try {
  var h = C.corpoHTML(f, ctx) + C.risultatoHTML(f);
  if (/fx-err/.test(h)) errHTML.push(f.id);
 } catch (e) { errHTML.push(f.id + ':' + e.message); }
});
t('corpo e calcolatrice di ogni formula senza errori', errHTML.length === 0, errHTML.join(' '));
var pag = C.html(['formule'], ctx);
t('pagina #formule generata', typeof pag === 'string' && pag.length > 1000 && /Ripasso/.test(pag));
t('pagina #formule/nernst apre la formula', /nernst/.test(C.html(['formule', 'nernst'], ctx)));

console.log('\n' + ok + ' OK, ' + ko + ' falliti');
if (ko) process.exit(1);
