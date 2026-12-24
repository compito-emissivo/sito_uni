/* Laboratorio "La matrice come trasformazione" (Blocco 4): v ↦ av nel piano e nello spazio, con la figura che va davvero da v ad av.
 *  Esplora: si trascinano le colonne (sono le immagini di e₁, e₂, e₃), un punto v, un punto b; la griglia, la F, il cerchio, il cubo e la sfera si deformano con loro.
 *  Guidato: gli esercizi delle schede 5 e 6 e gli esempi degli appunti (formula, nome, immagini, nucleo, punti fissi, preimmagini), oppure la propria matrice.
 *  Prevedi: domande a caso, figura coperta e poi animata. Sfida: matrici da costruire.
 * I conti sono esatti anche con √2 e √3 (core/mappe.js). ALGLAB.trasforma = {mount(el, esito(tool, ok), dati), _core}; parte senza DOM provata in tests/lab_trasforma_b4_test.js. */
(function (g) {
'use strict';
if (!g.AlgMappe && typeof require !== 'undefined') { require('../../../js/lab/lab.js'); require('../core/esatto.js'); require('../core/spazio.js'); require('../core/piano.js'); require('../core/banco.js'); require('../core/mappe.js'); }
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, P2 = g.AlgPiano, m = g.AlgMappe, L = g.Lab || {}, N = m.N, V = m.V, num = m.num, H = m.scriviH, vH = m.vettH, XYZ = ['x', 'y', 'z'];
var CC = m.COLONNE, BIANCO = '#ffffff', ORO = '#ffd24a', ROSA = '#ff8fa8', VERDE = '#5fdca0', PED = ['₁', '₂', '₃'];
var R2 = '√2/2', M2 = '−√2/2', R3 = '√3/2', M3 = '−√3/2';
function seq(n) { var a = [], i; for (i = 0; i < n; i++) a.push(i); return a; }
function zeri(n) { return V(seq(n).map(function () { return 0; })); }
function fF(v) { return v.map(num); }
function base(n, j) { return V(seq(n).map(function (i) { return i === j ? 1 : 0; })); }
function xs(n) { return XYZ.slice(0, n).join(', '); }
function unisci(a, b) { for (var k in b || {}) a[k] = b[k]; return a; }
function maiu(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
/* matrice in HTML con le colonne dei colori delle frecce */
function matH(A, o) { o = o || {}; return B.mat(A, { barra: o.barra, cella: H, cl: function (i, j) { return (o.piv && o.piv[i] === j ? 'piv ' : '') + (o.neutra || o.barra === j ? '' : 'k' + (j + 1)); }, letto: 'matrice, ' + A.map(function (r, i) { return 'riga ' + (i + 1) + ': ' + r.map(m.scrivi).join(', '); }).join('; ') }); }
function leggi(T) { var q = m.matrice(T); if (q.err) throw new Error(q.err); return q.M; }

/* ---------------------------------------------------------------- matrici pronte */
var ESEMPI = [
 ['r90', 'Rotazioni', 'rotazione di 90°', [['0', '−1'], ['1', '0']]], ['r45', 'Rotazioni', 'rotazione di 45°', [[R2, M2], [R2, R2]]], ['r60', 'Rotazioni', 'rotazione di 60°', [['1/2', M3], [R3, '1/2']]], ['r180', 'Rotazioni', 'rotazione di 180° (−v)', [['−1', '0'], ['0', '−1']]],
 ['rx', 'Riflessioni', 'rispetto all’asse x', [['1', '0'], ['0', '−1']]], ['ry', 'Riflessioni', 'rispetto all’asse y', [['−1', '0'], ['0', '1']]], ['bis', 'Riflessioni', 'rispetto a y = x', [['0', '1'], ['1', '0']]], ['rob', 'Riflessioni', 'rispetto a y = (1/2)x', [['3/5', '4/5'], ['4/5', '−3/5']]],
 ['px', 'Proiezioni', 'sull’asse x', [['1', '0'], ['0', '0']]], ['pb', 'Proiezioni', 'su y = x', [['1/2', '1/2'], ['1/2', '1/2']]], ['sc', 'Proiezioni', 'su y = 2x, dilatata', [['1', '2'], ['2', '4']]],
 ['om', 'Altre', 'omotetia di fattore 2', [['2', '0'], ['0', '2']]], ['dil', 'Altre', 'dilatazione orizzontale', [['2', '0'], ['0', '1']]], ['sco', 'Altre', '(x, y) ↦ (x + 2y, y)', [['1', '2'], ['0', '1']]], ['gen', 'Altre', '(x, y) ↦ (2x + y, x + y)', [['2', '1'], ['1', '1']]], ['nul', 'Altre', 'matrice nulla', [['0', '0'], ['0', '0']]],
 ['z45', 'Rotazioni', '45° intorno all’asse z', [[R2, M2, '0'], [R2, R2, '0'], ['0', '0', '1']]], ['x90', 'Rotazioni', '90° intorno all’asse x', [['1', '0', '0'], ['0', '0', '−1'], ['0', '1', '0']]], ['z180', 'Rotazioni', '180° intorno all’asse z', [['−1', '0', '0'], ['0', '−1', '0'], ['0', '0', '1']]], ['cic', 'Rotazioni', '(x, y, z) ↦ (y, z, x)', [['0', '1', '0'], ['0', '0', '1'], ['1', '0', '0']]],
 ['sxy', 'Riflessioni', 'rispetto al piano xy', [['1', '0', '0'], ['0', '1', '0'], ['0', '0', '−1']]], ['sxx', 'Riflessioni', 'rispetto al piano x = y', [['0', '1', '0'], ['1', '0', '0'], ['0', '0', '1']]], ['so', 'Riflessioni', 'rispetto all’origine (−v)', [['−1', '0', '0'], ['0', '−1', '0'], ['0', '0', '−1']]],
 ['pxy', 'Proiezioni', 'sul piano xy', [['1', '0', '0'], ['0', '1', '0'], ['0', '0', '0']]], ['p1', 'Proiezioni', 'su x + y + z = 0', [['2/3', '−1/3', '−1/3'], ['−1/3', '2/3', '−1/3'], ['−1/3', '−1/3', '2/3']]], ['py2', 'Proiezioni', 'sull’asse y, dilatata', [['0', '0', '0'], ['0', '2', '0'], ['0', '0', '0']]],
 ['om3', 'Altre', 'omotetia di fattore 2', [['2', '0', '0'], ['0', '2', '0'], ['0', '0', '2']]], ['sk3', 'Altre', 'tre colonne su un piano', [['1', '0', '1'], ['0', '1', '1'], ['1', '0', '1']]], ['ge3', 'Altre', 'tre colonne qualsiasi', [['1', '1', '0'], ['0', '1', '1'], ['1', '0', '1']]]
].map(function (e) { return { id: e[0], gr: e[1], nome: e[2], T: e[3], n: e[3].length }; });
var S5 = [['a₁', [['0', '0'], ['0', '0']]], ['a₂', [['5', '0'], ['0', '5']]], ['a₃', [['1', '0'], ['0', '0']]], ['a₄', [['0', '0'], ['0', '1']]], ['a₅', [['−1', '0'], ['0', '−1']]], ['a₆', [['0', '1'], ['1', '0']]], ['a₇', [[R2, M2], [R2, R2]]], ['a₈', [['0', '0'], [R2, R2]]]];
var S6 = [['a₁', [['19', '0', '0'], ['0', '19', '0'], ['0', '0', '19']]], ['a₂', [['1', '0', '0'], ['0', '1', '0'], ['0', '0', '−1']]], ['a₃', [['1', '0', '0'], ['0', '−1', '0'], ['0', '0', '1']]], ['a₄', [['−1', '0', '0'], ['0', '−1', '0'], ['0', '0', '1']]], ['a₅', [[R2, M2, '0'], [R2, R2, '0'], ['0', '0', '1']]], ['a₆', [['0', '0', '0'], ['0', '2', '0'], ['0', '0', '0']]], ['a₇', [['0', '1', '0'], ['1', '0', '0'], ['0', '0', '1']]]];
var ESERCIZI = S5.map(function (x, i) { return { id: 'S5.2a' + (i + 1), gr: 'Scheda 5 · es. 2, trasformazioni del piano', nome: x[0] + ': ' + ['matrice nulla', 'diag(5, 5)', 'diag(1, 0)', 'diag(0, 1)', 'diag(−1, −1)', 'righe (0, 1), (1, 0)', 'righe (√2/2, −√2/2), (√2/2, √2/2)', 'righe (0, 0), (√2/2, √2/2)'][i], T: x[1], parti: ['nome', 'retta', 'cerchio'], testo: 'Descrivi la trasformazione associata ad ' + x[0] + ' e trova le immagini della retta y = 1 e del cerchio x² + y² = 1.' }; }).concat([
 { id: 'S5.3', gr: 'Scheda 5 · es. 3, punti fissi', nome: 'b: righe (2, 3), (3, 10)', T: [['2', '3'], ['3', '10']], parti: ['fissi'], testo: 'Trova i punti del piano che la trasformazione associata a b lascia fermi.' }]).concat(
 S6.map(function (x, i) { return { id: 'S6.1a' + (i + 1), gr: 'Scheda 6 · es. 1, trasformazioni dello spazio', nome: x[0] + ': ' + ['diag(19, 19, 19)', 'diag(1, 1, −1)', 'diag(1, −1, 1)', 'diag(−1, −1, 1)', 'rotazione con √2/2', 'diag(0, 2, 0)', 'scambia x e y'][i], T: x[1], parti: ['nome', 'piano', 'sfera', 'fissi'], testo: 'Descrivi la trasformazione associata ad ' + x[0] + ', trova le immagini del piano z = 0 e della sfera x² + y² + z² = 1 e i punti fissi.' }; })).concat([
 { id: 'S6.1b', gr: 'Scheda 6 · es. 1, tutte insieme', nome: 'quali sono biettive', elenco: S6, che: 'biettive', testo: 'Quali trasformazioni a₁, …, a₇ dello spazio sono biettive?' },
 { id: 'S6.2a', gr: 'Scheda 6 · es. 2, nuclei', nome: 'matrici 3 × 3 della scheda 6', elenco: S6, che: 'nuclei', testo: 'Trova Ker(A) per le sette matrici dell’esercizio 1.' },
 { id: 'S6.2b', gr: 'Scheda 6 · es. 2, nuclei', nome: 'matrici 2 × 2 della scheda 5', elenco: S5, che: 'nuclei', testo: 'Trova Ker(A) per le otto matrici dell’esercizio 2 della scheda 5.' },
 { id: 'C4', gr: 'Appunti', nome: 'esempio 5.7: immagine e preimmagine', T: [['1', '2'], ['0', '1']], v: [1, 3], b: [7, 3], parti: ['punto', 'pre'], testo: 'Con a = righe (1, 2), (0, 1) calcola A(1, 3) e trova i punti che hanno immagine (7, 3).' },
 { id: 'cic', gr: 'Appunti', nome: 'permutazione ciclica, p. 49', T: [['0', '1', '0'], ['0', '0', '1'], ['1', '0', '0']], parti: ['nome', 'fissi'], testo: 'Descrivi (x, y, z) ↦ (y, z, x) e trova i suoi punti fissi.' },
 { id: 'x90', gr: 'Appunti', nome: 'rotazione di 90° intorno all’asse x, p. 50', T: [['1', '0', '0'], ['0', '0', '−1'], ['0', '1', '0']], parti: ['nome', 'fissi'], testo: 'Descrivi la trasformazione e trova i suoi punti fissi.' }]);
function esercizio(id) { return ESERCIZI.filter(function (e) { return e.id === id || 'b4-' + e.id === id; })[0]; }
function esempio(id) { return ESEMPI.filter(function (e) { return e.id === id; })[0]; }

/* ---------------------------------------------------------------- figura */
var FIG = { 2: [['effe', 'lettera F'], ['quadrato', 'quadrato'], ['retta', 'retta y = 1'], ['cerchio', 'cerchio']], 3: [['cubo', 'cubo'], ['sfera', 'sfera'], ['piano', 'piano z = 0']] };
/* come si va da v ad av: di solito diritti o girando; proiezione e poi rotazione in due tempi */
function strada(A, r) {
 var F = m.numM(A); r = r || m.riconosci(A); if (!r.prima) return m.percorso(F); var w = fF(r.prima), q = w[0] * w[0] + w[1] * w[1]; return m.inDueTempi([[w[0] * w[0] / q, w[0] * w[1] / q], [w[0] * w[1] / q, w[1] * w[1] / q]], m.giro(2, r.angolo.g * Math.PI / 180));
}
/* mezzo lato della figura: ci devono stare la figura di partenza e quella di arrivo */
function grandezza(q) {
 var n = q.n, F = q.F, P = [], t = q.tema, j; function metti(p) { P.push(p); } function T(l) { l.forEach(function (p) { metti(m.mvF(F, p)); metti(p); }); }
 if (t === 'libero') q.frecce.forEach(function (f) { metti(f.v); }); else for (j = 0; j < n; j++) if (t !== 'pre' && t !== 'fis') metti(m.colF(F, j));
 if (t === 'fig') { if (q.fig === 'effe') T(m.EFFE); if (q.fig === 'cerchio' && n === 2) T(m.tondo(24)); if (q.fig === 'retta') T([[0, 1], [1, 1], [-1, 1]]); if (q.fig === 'piano') T([[2, 2, 0], [2, -2, 0]]); if (q.fig === 'sfera') { var s = m.semiassi(F)[0]; metti([s, 0, 0]); } }
 if (t === 'col' || q.fig === 'quadrato' || q.fig === 'cubo') T(n === 2 ? [[1, 1]] : [[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]]);
 if (t === 'pun') { metti(fF(q.v)); metti(m.mvF(F, fF(q.v))); var o = seq(n).map(function () { return 0; }); fF(q.v).forEach(function (x, j) { o = o.map(function (y, i) { return y + x * F[i][j]; }); metti(o.slice()); }); }
 if (t === 'pre') { metti(fF(q.b)); var z = m.risolvi(q.A, q.b); if (z.p) metti(fF(z.p)); z.base.forEach(function (b) { metti(fF(b).map(function (x) { return x * 1.3; })); }); }
 if (t === 'fis') m.fissi(q.A).forEach(function (b) { metti(fF(b).map(function (x) { return x * 1.3; })); });
 if (q.meta) m.EFFE.forEach(function (p) { metti(m.mvF(q.meta, p)); });
 var M = 0; P.forEach(function (p) { p.forEach(function (x) { M = Math.max(M, Math.abs(x)); }); }); return S3.semilato(Math.max(M * 1.1, n === 2 ? 4 : 2.4));
}
/* "2c_1", "−c_2", "√2/2·c_1" per le scritte del disegno */
function volte(x, s) { return m.lin([x], [s]); }
function coeff(q, i, s) { return volte(q.v[i], s); }
/* q = {n, A, F, G: matrice a metà strada, f, tema, fig, v, b, cop: {che cosa non si può ancora vedere}, meta, frecce, E} → oggetti per AlgPiano o AlgSpazio */
function figura(q) {
 var O = [], n = q.n, G = q.G, F = q.F, fin = q.f >= 1, ini = q.f <= 0, t = q.tema, cop = q.cop || {}, tre = n === 3, o0 = seq(n).map(function () { return 0; }), I = m.idF(n), disegna = tre ? m.spazio3 : m.piano2;
 function met(e) { O.push(e); } function tutti(l) { l.forEach(met); }
 function freccia(v, c, s, o) { met(unisci({ t: 'vettore', v: v, c: c, s: s }, o)); }
 function colonne(o) { if (cop.col) return; seq(n).forEach(function (j) { var v = m.colF(G, j); if (!fin && !ini || t === 'col') met({ t: 'segmento', a: o0, b: m.colF(I, j), c: CC[j], sottile: true, tr: tre ? 8 : [5, 5], sp: 1.6, alfa: 0.8 }); freccia(v, CC[j], fin ? 'c_' + (j + 1) : ini ? 'e_' + (j + 1) : '', o); }); }
 function griglia(a) { if (!tre && !cop.gri) tutti(m.piano2(G, 'griglia', { alfa: a, lim: Math.ceil(q.E * 2), q: q.E > 12 ? 5 : q.E > 8 ? 2 : 1 })); }
 if (t === 'libero') q.frecce.forEach(function (f) { freccia(f.v, f.c, f.s, { id: f.s }); });
 if (t === 'col') { griglia(0.5); tutti(disegna(I, tre ? 'cubo' : 'quadrato', { tr: true, c: BIANCO })); tutti(disegna(G, tre ? 'cubo' : 'quadrato', { c: ORO })); colonne({ sp: 4.6 }); }
 if (t === 'fig') {
  griglia(0.3); tutti(disegna(I, q.fig, { tr: true, c: BIANCO, s: q.fig === 'retta' && !tre ? 'y = 1' : '' })); if (q.meta) tutti(m.piano2(q.meta, 'effe', { tr: true, c: VERDE, s: 'obiettivo' }));
  if (!cop.fig) { var s = ''; if (fin && q.fig === 'retta') { var R = m.immagineRetta(q.A, V([0, 1]), V([1, 0])); s = R.tipo === 'punto' ? m.vett(R.P) : R.eq === 'y = 1' ? '' : R.eq; } tutti(disegna(G, q.fig, { c: ORO, s: s })); if (tre && q.fig === 'sfera' && fin && m.rango(q.A) === 1) { var T = m.immagineTonda(q.A), e = T.estremi ? fF(T.estremi[1]) : T.punta; met({ t: 'segmento', a: e.map(function (x) { return -x; }), b: e, c: ORO, sp: 5 }); } }
  colonne({ sp: 3.4 });
 }
 if (t === 'pun') {
  var v = fF(q.v), av = m.mvF(G, v); griglia(0.26); if (fin && !cop.av) {
   var da = o0; seq(n).forEach(function (j) { var x = v[j], p = m.colF(F, j).map(function (y) { return x * y; }); if (Math.abs(x) > 1e-12) freccia(p, CC[j], coeff(q, j, 'c_' + (j + 1)), { a: da, sp: 3.4, meta: true }); da = da.map(function (y, i) { return y + p[i]; }); });
   if (!q.gira) met({ t: 'segmento', a: v, b: av, c: BIANCO, sottile: true, tr: tre ? 8 : [4, 5], sp: 1.4, alfa: 0.7 });
  } else colonne({ sp: 3 });
  freccia(v, BIANCO, 'v', { sp: 4.2, piede: tre }); if (!cop.av && !ini) freccia(av, ORO, fin ? 'av' : '', { sp: 5, piede: tre });
 }
 if (t === 'pre') preimmagine(); if (t === 'fis') fermi(); return O;

 function insieme(p, D, o) { // punto, retta o piano p + ⟨D⟩ fermo
  if (!D.length) met(unisci({ t: 'punto', p: p, r: 7 }, o)); else if (D.length === 1) met(unisci({ t: 'retta', p: p, v: D[0], sp: 3.4 }, o)); else if (!tre) met(unisci({ t: 'tutto', alfa: 0.15 }, o)); else if (D.length === 2) { var w = S3.vet(D[0], D[1]); met(unisci({ t: 'piano', n: w, d: S3.sca(w, p), centro: p, r: q.E * 0.85, alfa: 0.26 }, o)); } else met({ t: 'telo', o: o0, u: [1, 0, 0], w: [0, 1, 0], lim: 0.01, c: o.c });
 }
 function preimmagine() {
  var z = m.risolvi(q.A, q.b), b = fF(q.b), im = m.immagine(q.A).map(fF), zero = m.nullo(q.b), D = z.base.map(fF), c = zero ? ROSA : VERDE, nome = zero ? 'Ker(A)' : D.length ? 'A⁻¹(b)' : 'v'; griglia(0.3);
  if (!cop.im && im.length < n) insieme(o0, im, { c: CC[1], s: 'valori raggiunti', tr: im.length === 1, alfa: im.length === 2 && tre ? 0.16 : undefined, cavo: !im.length, sp: 2.6, r: im.length === 2 ? q.E * 0.8 : 8 });
  if (!cop.w && z.tipo !== 'nessuna') {
   var p = fF(z.p); insieme(p, D, { c: c, s: nome }); if (!zero && D.length === 1 && !cop.ker) met({ t: 'retta', p: o0, v: D[0], c: ROSA, sp: 2, tr: tre ? true : [7, 6], s: 'Ker(A)' });
   if (!ini) { // i punti di W che corrono verso b
    var K = D.length === 0 ? [[]] : D.length === 1 ? [-3, -2, -1, 0, 1, 2, 3].map(function (x) { return [x]; }) : [].concat.apply([], [-2, -1, 0, 1, 2].map(function (x) { return [-2, -1, 0, 1, 2].map(function (y) { return [x, y]; }); }));
    if (!fin) K.forEach(function (k) { var u = p.slice(); k.forEach(function (x, i) { var l = Math.max.apply(null, D[i].map(Math.abs)), pa = q.E / 4 / l; u = u.map(function (y, h) { return y + x * pa * D[i][h]; }); }); met({ t: 'punto', p: m.mvF(G, u), c: ORO, r: 4.6 }); });
   }
  }
  if (!cop.b) met({ t: 'punto', p: b, c: ORO, s: zero ? '' : 'b', r: 7.5, forte: true, piede: tre && !zero });
 }
 function fermi() {
  var X = m.fissi(q.A).map(fF), pa = q.E <= 6 ? 1 : q.E <= 12 ? 2 : Math.ceil(q.E / 6), nx = Math.ceil(q.E * 1.62 / pa), ny = Math.ceil(q.E / pa), i, j; if (cop.fis) { griglia(0.3); return; }
  if (!tre) {
   for (i = -nx; i <= nx; i++) for (j = -ny; j <= ny; j++) { var p = [i * pa, j * pa], d = P2.dif(m.mvF(F, p), p), l = P2.lun(d); if (l > 1e-9) freccia(P2.per(d, Math.min(1, 0.78 * pa / l)), '#9fb4ff', '', { a: p, sp: 1.7, alfa: 0.75 }); if (!ini && !fin) met({ t: 'punto', p: m.mvF(G, p), c: ORO, r: 3 }); }
  } else {
   var Q = [], h = q.E * 0.6, k; [-h, 0, h].forEach(function (x) { [-h, 0, h].forEach(function (y) { [-h, 0, h].forEach(function (w) { if (x || y || w) Q.push([x, y, w]); }); }); });
   Q.forEach(function (p) { var r = [p], f1 = q.f; for (k = 1; k <= 14; k++) r.push(m.mvF(q.via(f1 * k / 14), p)); if (r.some(function (u) { return S3.lun(S3.dif(u, p)) > 1e-6; })) { met({ t: 'linea', v: r, c: '#9fb4ff', sottile: true, sp: 1.6, alfa: 0.8 }); met({ t: 'punto', p: p, c: '#9fb4ff', r: 3 }); met({ t: 'punto', p: r[14], c: ORO, r: 4.2 }); } });
  }
  insieme(o0, X, { c: VERDE, s: X.length ? 'av = v' : 'solo 0', sp: 4.4, forte: true });
 }
}

/* ---------------------------------------------------------------- "come si fa" */
/* formula scritta dallo studente: espressioni F[i] = {k, c} confrontate con le righe di A (e i termini fissi c) */
function chiediFormula(att, nomi, etichetta, esempio) {
 return { forma: 'testo', uguale: true, etichetta: etichetta, esempio: esempio, aiuto: 'ricontrolla riga per riga, oppure premi Avanti.', att: function (t) {
  var v = m.leggiFila(t, att.length, nomi); if (!v) return { msg: 'Scrivi ' + att.length + ' formule fra parentesi, separate da una virgola, come ' + esempio + '.' };
  return { ok: v.every(function (x, i) { return stessi(x.k.concat([x.c]), att[i]); }) };
 } };
}
function stessi(a, b) { return a.every(function (x, i) { return m.ug(x, b[i] || N(0)); }); }
/* "x + 3y = 0" o "asse x" o "(0, 1)": R = {tipo: 'punto', P} oppure {tipo: 'retta', n, k} */
function leggiLuogo(t, R) {
 var s = String(t).trim().toLowerCase(), e, p; if (/asse\s*x/.test(s)) s = 'y = 0'; else if (/asse\s*y/.test(s)) s = 'x = 0'; s = s.replace(/^(la\s+)?(retta|punto|il punto)\s*/, ''); e = m.leggiEq(s, ['x', 'y']); p = e ? null : m.leggiVett(s, 2);
 if (e && e.n.every(m.zero)) e = null; if (!e && !p) return { msg: 'Scrivi un’equazione come y = 2x + 1, oppure un punto come (1, 2).' }; if (p) return { ok: R.tipo === 'punto' && stessi(p, R.P) };
 return { ok: R.tipo === 'retta' && m.multipli(e.n.concat([e.d]), R.n.concat([R.k])) };
}
function mult(x, v, H1) { var s = m.scrivi(x); return (/[−+]/.test(s) ? '(' + (H1 ? H(x) : s) + ')' : H1 ? H(x) : s) + '·' + (H1 ? vH(v) : m.vett(v)); }
/* A = u·wᵀ quando le colonne stanno tutte su una retta: A(v) = ⟨w, v⟩u */
function fattori(A) { var u = m.pulita(m.immagine(A)[0]), i = u.map(m.zero).indexOf(false), k = m.inv(u[i]); return { u: u, w: A[i].map(function (x) { return m.per(x, k); }) }; }
function equazioni(R, nomi) { return R.filter(function (r) { return !m.nullo(r); }).map(function (r) { return m.lin(r, nomi, null, true) + ' = 0'; }); }
/* sottospazio delle soluzioni di un sistema omogeneo: "{t(−3, 1)}, la retta x + 3y = 0" */
function detto(D, R, n) {
 if (!D.length) return '<b>' + m.insieme(D, n) + '</b>, solo l’origine'; if (D.length === n) return '<b>' + m.sotto(D, n) + '</b>';
 var s = m.sotto(D, n), e = n === 2 && !/asse/.test(s) ? 'la retta ' + equazioni(R, XYZ)[0] : s; return '<b>' + m.insieme(D, n) + '</b>, ' + e;
}
var PARTI = {
 nome: function (A) {
  var n = A.length, r = m.riconosci(A), fig = n === 2 ? 'effe' : 'cubo', E = seq(n).map(function (j) { return 'e' + PED[j]; });
  return [
   { t: 'Scrivi A(' + xs(n) + '): ogni riga di a per (' + xs(n) + ')', chiedi: chiediFormula(A, XYZ.slice(0, n), 'A(' + xs(n) + ')', n === 2 ? '(2x − y, 3y)' : '(x + y, 2z, −x)'), r: 'A(' + xs(n) + ') = <b>' + m.formula(A, true) + '</b>', sa: 'formula', vedi: { tema: 'fig', fig: fig, f: 0 } },
   { t: 'Dove vanno ' + E.slice(0, -1).join(', ') + ' ed ' + E[n - 1] + '? Sono le colonne di a', r: seq(n).map(function (j) { return 'A(' + E[j] + ') = ' + vH(m.col(A, j)); }).join('; '), vedi: { tema: 'col', corre: true } },
   { t: 'Che trasformazione è?', r: r.tipo === 'altra' ? 'Non ha un nome particolare: ' + r.perche + '.' : '<b>' + maiu(r.nome) + '</b>: ' + r.perche + '.', sa: 'nome', vedi: { tema: 'fig', fig: fig, corre: true } }];
 },
 retta: function (A) {
  var R = m.immagineRetta(A, V([0, 1]), V([1, 0])), F = A.map(function (r) { return m.lin([r[0]], ['t'], r[1], true); }), fisse = A.map(function (r) { return m.zero(r[0]); }), d;
  if (R.tipo === 'punto') d = 't non compare più: tutta la retta finisce nel <b>punto ' + vH(R.P) + '</b>'; else { var i = fisse.indexOf(true); d = (i >= 0 ? XYZ[i] + ' è sempre ' + H(R.P[i]) + ' e ' + XYZ[1 - i] + ' prende tutti i valori' : 'in ' + m.lin(R.n, ['x', 'y'], null, true) + ' la t si semplifica e resta ' + H(R.k)) + ': <b>' + R.s + '</b>'; }
  return [
   { t: 'La retta y = 1 è fatta dai punti (t, 1): calcola A(t, 1)', chiedi: chiediFormula(A.map(function (r) { return [r[0], r[1]]; }), ['t'], 'A(t, 1)', '(2t − 1, 3)'), r: 'A(t, 1) = t·c₁ + c₂ = <b>(' + F.join(', ') + ')</b>', vedi: { tema: 'fig', fig: 'retta', f: 0 } },
   { t: 'Che insieme descrivono quando t cambia?', chiedi: { forma: 'testo', uguale: false, etichetta: 'Immagine:', esempio: 'y = 2x + 1', aiuto: 'cerca un legame fra x e y senza la t.', att: function (t) { return leggiLuogo(t, R); } }, r: maiu(d) + '.', vedi: { tema: 'fig', fig: 'retta', corre: true } }];
 },
 cerchio: function (A) { return tonda(A, 'cerchio', 'Il cerchio è fatto dai punti v = (cos θ, sin θ), lunghi 1: dove vanno?'); },
 sfera: function (A) { return tonda(A, 'sfera', 'La sfera è fatta dai vettori v lunghi 1: dove vanno?'); },
 piano: function (A) {
  var Q = m.immaginePiano(A), c = [m.col(A, 0), m.col(A, 1)], F = A.map(function (r) { return m.lin([r[0], r[1]], ['x', 'y'], null, true); }), d = Q.tipo === 'piano' ? 'c₁ e c₂ non sono multipli uno dell’altro: le loro combinazioni riempiono <b>' + Q.s + '</b>' : Q.tipo === 'retta' ? (c.some(m.nullo) ? 'Una delle due colonne è nulla' : 'c₁ e c₂ sono multipli') + ': restano solo i multipli di un vettore, <b>' + Q.s + '</b>' : 'c₁ = c₂ = 0: <b>solo l’origine</b>';
  return [
   { t: 'Il piano z = 0 è fatto dai punti (x, y, 0): calcola A(x, y, 0)', chiedi: chiediFormula(A.map(function (r) { return [r[0], r[1]]; }), ['x', 'y'], 'A(x, y, 0)', '(x + y, 2y, 0)'), r: 'A(x, y, 0) = x·c₁ + y·c₂ = <b>(' + F.join(', ') + ')</b>', vedi: { tema: 'fig', fig: 'piano', f: 0 } },
   { t: 'Che insieme descrivono quando x e y cambiano?', r: d + '.', vedi: { tema: 'fig', fig: 'piano', corre: true } }];
 },
 nucleo: function (A) {
  var n = A.length, R = m.ridotta(A), D = m.nucleo(A), uno = D.length === 1 && D[0].every(m.raz);
  return [
   { t: 'Ker(A) è fatto dai v con av = 0: riduci a con Gauss', r: matH(A, { neutra: true }) + ' ⇝ ' + matH(R.R, { neutra: true, piv: R.piv }), vedi: { tema: 'pre', b: zeri(n), f: 0, cop: { w: 1 } } },
   { t: 'Scrivi le soluzioni', chiedi: uno ? { forma: 'direzione', att: D[0].map(function (x) { return x.a; }), etichetta: 'un generatore' } : null, r: (D.length ? (R.piv.length ? 'Resta ' + equazioni(R.R, XYZ).join(' e ') + ': ' : 'Nessun pivot: ogni v va bene, ') : 'Un pivot in ogni colonna: ') + 'Ker(A) = ' + detto(D, R.R, n) + '.', sa: 'nucleo', vedi: { tema: 'pre', b: zeri(n), corre: true } }];
 },
 fissi: function (A) {
  var n = A.length, Q = m.menoI(A), R = m.ridotta(Q), D = m.fissi(A), uno = D.length === 1 && D[0].every(m.raz), tuttiQ = Q.every(function (r) { return r.every(m.raz); });
  return [
   { t: 'v è fisso se av = v, cioè (a − I)v = 0: togli 1 dalla diagonale di a', chiedi: tuttiQ ? { forma: 'matrice', att: Q.map(function (r) { return r.map(function (x) { return x.a; }); }), etichetta: 'a − I =' } : null, r: 'a − I = ' + matH(Q, { neutra: true }), vedi: { tema: 'fis', f: 0, cop: { fis: 1 } } },
   { t: 'Riduci a − I con Gauss', r: matH(Q, { neutra: true }) + ' ⇝ ' + matH(R.R, { neutra: true, piv: R.piv }), vedi: { tema: 'fis', f: 0, cop: { fis: 1 } } },
   { t: 'Scrivi i punti fissi', chiedi: uno ? { forma: 'direzione', att: D[0].map(function (x) { return x.a; }), etichetta: 'un generatore' } : null, r: (D.length ? (R.piv.length ? 'Resta ' + equazioni(R.R, XYZ).join(' e ') + ': ' : '') : 'Un pivot in ogni colonna: ') + detto(D, R.R, n) + '.' + (uno ? ' Controllo: A' + vH(D[0]) + ' = ' + vH(m.mv(A, D[0])) + '.' : ''), sa: 'fissi', vedi: { tema: 'fis', corre: true } }];
 },
 punto: function (A, e) {
  var v = V(e.v), w = m.mv(A, v), q = v.concat(w).every(m.raz), righe = A.map(function (r) { return r.map(function (x, j) { return par(x) + '·' + par(v[j]); }).join(' + '); }), T = seq(v.length).filter(function (j) { return !m.zero(v[j]); });
  return [
   { t: 'Per righe: ogni coordinata di av è una riga per v', chiedi: q ? { forma: 'vettore', att: w.map(function (x) { return x.a; }), etichetta: 'A' + m.vett(v) } : null, r: 'A' + vH(v) + ' = (' + righe.join(', ') + ') = <b>' + vH(w) + '</b>', vedi: { tema: 'pun', v: v, f: 1, cop: { av: 1 } } },
   { t: 'Per colonne: v dice quante volte prendere ogni colonna', r: 'A' + vH(v) + ' = ' + (T.map(function (j) { return mult(v[j], m.col(A, j), true); }).join(' + ') || vH(zeri(v.length))) + ' = <b>' + vH(w) + '</b>', vedi: { tema: 'pun', v: v, corre: true } }];
 },
 pre: function (A, e) {
  var n = A.length, b = V(e.b), z = m.risolvi(A, b), M = A.map(function (r, i) { return r.concat([b[i]]); }), R = m.ridotta(M, n), q = z.tipo === 'unica' && z.p.every(m.raz), male = z.tipo === 'nessuna' && R.R.filter(function (r, i) { return i >= R.piv.length && !m.zero(r[n]); })[0], K = z.base.map(function (v, i) { return 'ts'.charAt(i) + vH(v); }).join(' + ');
  return [
   { t: 'A(v) = ' + m.vett(b) + ' è il sistema av = b: scrivi la matrice completa', r: '[a | b] = ' + matH(M, { barra: n, neutra: true }), vedi: { tema: 'pre', b: b, f: 0, cop: { w: 1, im: 1 } } },
   { t: 'Riducila con Gauss', r: matH(M, { barra: n, neutra: true }) + ' ⇝ ' + matH(R.R, { barra: n, neutra: true, piv: R.piv }), vedi: { tema: 'pre', b: b, f: 0, cop: { w: 1, im: 1 } } },
   { t: 'Quali v arrivano in b?', chiedi: q ? { forma: 'vettore', att: z.p.map(function (x) { return x.a; }), etichetta: 'v' } : null, r: male ? 'L’ultima riga dice 0 = ' + H(male[n]) + ': <b>nessuno</b>, A⁻¹(b) è vuota.' : z.tipo === 'unica' ? 'Un pivot in ogni colonna: <b>uno solo</b>, v = ' + vH(z.p) + '.' : 'Una colonna senza pivot: <b>infiniti</b>, A⁻¹(b) = ' + (m.nullo(z.p) ? '' : vH(z.p) + ' + ') + K + '.', vedi: { tema: 'pre', b: b, corre: true } }];
 }
};
function par(x) { var s = m.scrivi(x); return /[−+\/]/.test(s) ? '(' + H(x) + ')' : s; }
function tonda(A, fig, t) {
 var T = m.immagineTonda(A), n = A.length, d;
 if (T.tipo === 'punto') d = 'Vanno tutti nell’origine: <b>' + T.s + '</b>'; else if (T.ro2) d = 'Le distanze dall’origine ' + (m.ug(T.ro2, N(1)) ? 'non cambiano' : 'si moltiplicano tutte per ' + (T.ro ? H(T.ro) : '√(' + H(T.ro2) + ')')) + ': <b>' + T.s + '</b>';
 else if (T.tipo === 'segmento') { var K = fattori(A), q = m.dot(K.w, K.w), l = m.radice(q); d = 'A(v) = ⟨w, v⟩·' + vH(K.u) + ' con w = ' + vH(K.w) + '. Per Cauchy–Schwarz ⟨w, v⟩ va da −‖w‖ a ‖w‖' + (l ? ' = ' + H(l) : '') + ': <b>' + T.s + '</b>'; }
 else d = (T.tipo === 'ellisse' || T.tipo === 'ellissoide' ? 'Le distanze cambiano in modo diverso nelle varie direzioni' : 'Lo spazio finisce tutto su un piano e la sfera si schiaccia') + ': <b>' + T.s + '</b>';
 return [{ t: t, r: d + '.', vedi: { tema: 'fig', fig: fig, corre: true } }];
}
/* più matrici, una per passo */
function elenco(e) {
 var P = e.elenco.map(function (x) {
  var A = leggi(x[1]), n = A.length, R = m.ridotta(A), D = m.nucleo(A), im = m.immagine(A), r;
  if (e.che === 'biettive') r = D.length ? 'Ker(A) è ' + m.sotto(D, n) + ' e i valori stanno solo ' + m.con('su', im.length === 1 ? m.nomeRetta(im[0]) : im.length ? m.nomePiano(m.vet(im[0], im[1])) : 'origine') + ': <b>né iniettiva né suriettiva</b>.' : 'Un pivot in ogni riga e in ogni colonna: ogni b viene da un solo v, <b>biettiva</b>.';
  else r = 'A(' + xs(n) + ') = ' + m.formula(A, true) + ' = 0 ' + (R.piv.length ? '⇔ ' + equazioni(R.R, XYZ).join(' e ') : 'sempre') + ': Ker(A) = <b>' + (D.length ? m.sotto(D, n) : '{0}') + '</b>.';
  return { t: x[0] + ': ' + m.riconosci(A).nome, r: r, vedi: { A: A, tema: 'pre', b: zeri(n), corre: true } };
 });
 return P;
}
/* e = {A, parti, v, b} oppure {elenco, che} */
function ricetta(e) { return e.elenco ? elenco(e) : [].concat.apply([], e.parti.map(function (p) { return PARTI[p](e.A, e); })); }
var CALC = { 2: [['nome', 'che trasformazione è'], ['retta', 'immagine della retta y = 1'], ['cerchio', 'immagine del cerchio'], ['nucleo', 'il nucleo'], ['fissi', 'i punti fissi'], ['punto', 'immagine di v'], ['pre', 'chi va in b']], 3: [['nome', 'che trasformazione è'], ['piano', 'immagine del piano z = 0'], ['sfera', 'immagine della sfera'], ['nucleo', 'il nucleo'], ['fissi', 'i punti fissi'], ['punto', 'immagine di v'], ['pre', 'chi va in b']] };

/* ---------------------------------------------------------------- domande a caso */
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function uno(a) { return a[rnd(0, a.length - 1)]; }
function rv(n, k) { return seq(n).map(function () { return rnd(-k, k); }); }
function rNZ(n, k) { var v; do { v = rv(n, k); } while (v.every(function (x) { return !x; })); return v; }
function rM(n, k) { return seq(n).map(function () { return rv(n, k); }); }
function mescola(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function interiQ(v) { return V(v).map(function (x) { return x.a; }); }
function righeTesto(A) { return 'righe ' + A.map(m.vett).slice(0, -1).join(', ') + ' e ' + m.vett(A[A.length - 1]); }
/* rango fissato: con rango basso le altre righe sono multipli o somme */
function conRango(n, r) { var A, t; do { if (r === n) A = rM(n, 3); else { var R = seq(r).map(function () { return rNZ(n, 3); }); A = seq(n).map(function () { return R.reduce(function (s, x) { var k = rnd(-2, 2); return s.map(function (y, i) { return y + k * x[i]; }); }, seq(n).map(function () { return 0; })); }); } t = m.rango(A.map(V)); } while (t !== r || A.some(function (x) { return x.some(function (y) { return Math.abs(y) > 9; }); })); return A.map(V); }
var NOTE2 = ESEMPI.filter(function (e) { return e.n === 2 && ['sc', 'gen', 'rob', 'sco'].indexOf(e.id) < 0; }).map(function (e) { return e.T; }).concat([[['0', '1'], ['−1', '0']], [['0', '−1'], ['−1', '0']], [['0', '0'], ['0', '1']], [['1', '0'], ['0', '2']], [['3', '0'], ['0', '3']], [[R2, R2], [M2, R2]], [['1', '0'], ['0', '1']]]);
var NOTE3 = ESEMPI.filter(function (e) { return e.n === 3 && ['p1', 'sk3', 'ge3', 'cic', 'py2'].indexOf(e.id) < 0; }).map(function (e) { return e.T; }).concat([[['1', '0', '0'], ['0', '−1', '0'], ['0', '0', '1']], [['−1', '0', '0'], ['0', '1', '0'], ['0', '0', '1']], [['0', '−1', '0'], ['1', '0', '0'], ['0', '0', '1']], [['0', '0', '0'], ['0', '0', '0'], ['0', '0', '1']]]);
var TIPI = [['punto', 'dove va un punto'], ['colonne', 'scrivere la matrice'], ['linea', 'la linearità'], ['nome', 'che trasformazione è'], ['vista', 'dalla figura alla matrice'], ['retta', 'dove va una retta'], ['nucleo', 'il nucleo'], ['pre', 'quanti v vanno in b'], ['fissi', 'i punti fissi']];
function domanda(tipo) {
 var d = { tipo: tipo, n: 2, vedi: { f: 0 }, cop: { nome: 1, formula: 1, tag: 1 } }, A, v, b, i, n; function chiudi(o) { return unisci(d, o); }
 if (tipo === 'punto') {
  n = Math.random() < 0.7 ? 2 : 3; do { A = rM(n, 3); } while (A.some(function (r) { return r.every(function (x) { return !x; }); })); A = A.map(V); v = V(rNZ(n, 3)); var w = m.mv(A, v); d.cop.av = 1;
  return chiudi({ tool: 'tpunto', n: n, A: A, v: v, vedi: { tema: 'pun', f: 1 }, testo: 'Dove va v = ' + m.vett(v) + '? Calcola av.', forma: 'vettore', att: w.map(function (x) { return x.a; }), etichetta: 'av', spiega: 'Per colonne: ' + seq(n).filter(function (j) { return !m.zero(v[j]); }).map(function (j) { return mult(v[j], m.col(A, j)); }).join(' + ') + ' = ' + m.vett(w) + '.' });
 }
 if (tipo === 'colonne') {
  A = conRango(2, 2); var c1 = m.col(A, 0), c2 = m.col(A, 1), facile = Math.random() < 0.4, k, f1, f2, s1, s2, sp; d.cop.matrice = 1;
  if (facile) { f1 = c1; f2 = c2; s1 = 'e₁'; s2 = 'e₂'; sp = 'Le immagini di e₁ ed e₂ sono le colonne di a: basta metterle una accanto all’altra.'; }
  else { k = uno([-2, -1, 1, 2]); f1 = m.sommaV(c1, m.perK(N(k), c2)); f2 = c2; s1 = '(1, ' + m.scrivi(N(k)) + ')'; s2 = 'e₂'; sp = 'e₁ = (1, ' + m.scrivi(N(k)) + ') ' + (k > 0 ? '− ' : '+ ') + (Math.abs(k) > 1 ? Math.abs(k) : '') + 'e₂, quindi per linearità A(e₁) = A(1, ' + m.scrivi(N(k)) + ') ' + (k > 0 ? '− ' : '+ ') + (Math.abs(k) > 1 ? Math.abs(k) : '') + 'A(e₂) = ' + m.vett(c1) + ': è la prima colonna; la seconda è A(e₂).'; }
  return chiudi({ tool: 'tpunto', A: A, vedi: { tema: 'libero', f: 1, frecce: [{ v: fF(f1), c: CC[0], s: facile ? 'A(e_1)' : 'A' + s1 }, { v: fF(f2), c: CC[1], s: 'A(e_2)' }] }, poi: { tema: 'col' }, testo: 'A: R² → R² è lineare, A' + (facile ? '(e₁)' : s1) + ' = ' + m.vett(f1) + ' e A(' + s2 + ') = ' + m.vett(f2) + '. Scrivi la matrice a.', forma: 'matrice', att: A.map(function (r) { return r.map(function (x) { return x.a; }); }), etichetta: 'a =', spiega: sp });
 }
 if (tipo === 'linea') {
  var p = V(rNZ(2, 3)), q, al, be; do { q = V(rNZ(2, 3)); } while (m.multipli(p, q)); do { al = uno([-3, -2, -1, 1, 2, 3]); be = uno([-3, -2, -1, 1, 2, 3]); } while (al === 1 && be === 1); w = m.sommaV(m.perK(N(al), p), m.perK(N(be), q)); d.cop.matrice = 1; var cb = m.lin([N(al), N(be)], ['v', 'w']);
  return chiudi({ tool: 'tpunto', A: null, vedi: { tema: 'libero', f: 1, frecce: [{ v: fF(p), c: CC[0], s: 'A(v)' }, { v: fF(q), c: CC[1], s: 'A(w)' }] }, poi: { tema: 'libero', frecce: [{ v: fF(p), c: CC[0], s: 'A(v)' }, { v: fF(q), c: CC[1], s: 'A(w)' }, { v: fF(w), c: ORO, s: 'A(' + cb + ')' }] }, testo: 'A è lineare, A(v) = ' + m.vett(p) + ' e A(w) = ' + m.vett(q) + '. Quanto vale A(' + cb + ')?', forma: 'vettore', att: w.map(function (x) { return x.a; }), etichetta: 'A(' + cb + ')', spiega: 'Le combinazioni passano fuori: A(' + cb + ') = ' + m.lin([N(al), N(be)], ['A(v)', 'A(w)']) + ' = ' + m.vett(w) + '. Non serve conoscere né a né v e w.' });
 }
 if (tipo === 'nome' || tipo === 'vista') {
  n = tipo === 'nome' && Math.random() < 0.35 ? 3 : 2; var J = mescola(n === 2 ? NOTE2 : NOTE3), O = [], usati = {}, nomeDi = function (T) { var A1 = leggi(T); return tipo === 'nome' ? m.riconosci(A1).nome : righeTesto(A1); }; if (tipo === 'vista') J = J.filter(function (T) { return m.rango(leggi(T)) === 2; });
  if (n === 2) { var R1 = m.riconosci(leggi(J[0])).tipo; J = [J[0]].concat(J.slice(1).sort(function (a, c) { return (m.riconosci(leggi(c)).tipo === R1 ? 1 : 0) - (m.riconosci(leggi(a)).tipo === R1 ? 1 : 0); })); J = [J[0], J[1], J[2]].concat(mescola(J.slice(3))); }
  for (i = 0; O.length < 4; i++) { var s = nomeDi(J[i]); if (!usati[s]) { usati[s] = 1; O.push(s); } } A = leggi(J[0]); var opz = mescola(O), rc = m.riconosci(A); if (tipo === 'vista') { d.cop.matrice = 1; d.cop.col = 1; }
  return chiudi({ tool: 'tnome', n: n, A: A, vedi: { tema: 'fig', fig: n === 2 ? 'effe' : 'cubo', f: tipo === 'vista' ? 1 : 0 }, opz: opz, ok: opz.indexOf(O[0]), testo: tipo === 'nome' ? 'Guarda solo la matrice: che trasformazione è?' : 'La F bianca tratteggiata diventa quella gialla. Quale matrice lo fa?', spiega: tipo === 'nome' ? maiu(rc.perche) + '.' : 'È ' + (rc.tipo === 'identita' ? 'l’' : 'una ') + rc.nome + ': A(e₁) = ' + m.vett(m.col(A, 0)) + ' e A(e₂) = ' + m.vett(m.col(A, 1)) + ' sono le colonne.' });
 }
 if (tipo === 'retta') {
  A = Math.random() < 0.25 ? [[0, rnd(-3, 3)], [0, rnd(-3, 3)]].map(V) : Math.random() < 0.3 ? conRango(2, 1) : conRango(2, 2); var R = m.immagineRetta(A, V([0, 1]), V([1, 0]));
  return chiudi({ tool: 'tpunto', A: A, vedi: { tema: 'fig', fig: 'retta', f: 0 }, testo: 'Qual è l’immagine della retta y = 1? Scrivi l’equazione, oppure il punto se si schiaccia in un punto.', forma: 'testo', uguale: false, etichetta: 'Immagine:', esempio: 'y = 2x + 1', att: function (t) { return leggiLuogo(t, R); }, vera: R, sol: R.s, spiega: 'A(t, 1) = t·' + m.vett(m.col(A, 0)) + ' + ' + m.vett(m.col(A, 1)) + ' = (' + A.map(function (r) { return m.lin([r[0]], ['t'], r[1]); }).join(', ') + ')' + (R.tipo === 'punto' ? ': la t non c’è, è sempre lo stesso punto.' : ': al variare di t è la retta per ' + m.vett(R.P) + ' con direzione ' + m.vett(m.col(A, 0)) + '.') });
 }
 if (tipo === 'nucleo') {
  n = Math.random() < 0.7 ? 2 : 3; var rg = uno(n === 2 ? [0, 1, 1, 1, 2, 2] : [1, 1, 2, 2, 3]); A = rg ? conRango(n, rg) : [V([0, 0]), V([0, 0])]; var nk = m.nucleo(A); d.cop.w = d.cop.im = 1;
  return chiudi({ tool: 'tnucleo', n: n, A: A, b: zeri(n), vedi: { tema: 'pre', f: 0 }, opz: n === 2 ? ['solo l’origine', 'una retta per l’origine', 'tutto il piano'] : ['solo l’origine', 'una retta per l’origine', 'un piano per l’origine', 'tutto lo spazio'], ok: nk.length, testo: 'Che cos’è Ker(A), l’insieme dei v che finiscono nell’origine?', spiega: rg === n ? 'Gauss dà un pivot in ogni colonna: av = 0 solo per v = 0.' : rg ? 'Gauss lascia ' + (rg === 1 ? 'un solo pivot' : rg + ' pivot') + ' su ' + n + ' colonne: ' + (nk.length === 1 ? 'una variabile libera' : nk.length + ' variabili libere') + ', Ker(A) = ' + m.insieme(nk, n) + '.' : 'La matrice è nulla: manda ogni v nell’origine.' });
 }
 if (tipo === 'pre') {
  n = 2; var che = uno(['nessuno', 'uno', 'infiniti']), z; do { A = conRango(2, che === 'uno' ? 2 : 1); b = V(che === 'infiniti' ? fF(m.mv(A, V(rv(2, 2)))) : rNZ(2, 5)); z = m.risolvi(A, b); } while (z.tipo !== { nessuno: 'nessuna', uno: 'unica', infiniti: 'infinite' }[che]); d.cop.w = d.cop.im = 1;
  return chiudi({ tool: 'tnucleo', A: A, b: b, vedi: { tema: 'pre', f: 0 }, opz: ['nessuno', 'uno solo', 'infiniti'], ok: ['nessuno', 'uno', 'infiniti'].indexOf(che), testo: 'Quanti v hanno A(v) = b, con b = ' + m.vett(b) + '?', spiega: che === 'uno' ? 'Le colonne non sono multiple: ogni b viene da un solo v, qui v = ' + m.vett(z.p) + '.' : 'Le colonne sono tutte e due ' + m.con('su', m.nomeRetta(m.immagine(A)[0])) + ', quindi si raggiungono solo quei punti. ' + (che === 'nessuno' ? 'b non è fra questi.' : 'b è fra questi: v = ' + (m.nullo(z.p) ? '' : m.vett(z.p) + ' + ') + 't' + m.vett(z.base[0]) + '.') });
 }
 /* fissi: una retta di punti fermi */
 do { A = rM(2, 3).map(V); } while (m.fissi(A).length !== 1); var X = m.fissi(A)[0], Z = m.ridotta(m.menoI(A)).R; d.cop.fis = 1;
 return chiudi({ tool: 'tfissi', A: A, vedi: { tema: 'fis', f: 0 }, testo: 'I punti fissi (av = v) formano una retta per l’origine. Scrivi un vettore non nullo di questa retta.', forma: 'direzione', att: X.map(function (x) { return x.a; }), etichetta: 'v', spiega: '(a − I)v = 0 si riduce a ' + m.lin(Z[0], XYZ) + ' = 0: va bene ogni multiplo di ' + m.vett(X) + '.' });
}

/* ---------------------------------------------------------------- sfide */
function ide(n) { return m.unita(n); }
var SFIDE = [
 { nome: '1 · Gira la F', tool: 'tnome', testo: 'La F deve finire su quella verde: è la rotazione di 90° in senso antiorario. Trascina le punte delle due colonne.', aiuto: 'e₁ = (1, 0) girato di 90° in senso antiorario diventa (0, 1): è la prima colonna. Ora tocca a e₂.', spiega: 'Le colonne sono le immagini di e₁ ed e₂: (0, 1) e (−1, 0). Quindi (x, y) ↦ (−y, x).', da: [['1', '0'], ['0', '1']], meta: [[0, -1], [1, 0]], vai: [['0', '−1'], ['1', '0']] },
 { nome: '2 · Allo specchio', tool: 'tnome', testo: 'La F verde è riflessa rispetto alla bisettrice y = x. Costruisci la matrice.', aiuto: 'La riflessione scambia i due assi: dove va e₁?', spiega: 'e₁ va in e₂ ed e₂ va in e₁: (x, y) ↦ (y, x). Una rotazione non basta: la F è rovesciata.', da: [['1', '0'], ['0', '1']], meta: [[0, 1], [1, 0]], vai: [['0', '1'], ['1', '0']] },
 { nome: '3 · Schiaccia il piano', tool: 'tnucleo', testo: 'Tutto il piano deve finire sulla retta y = 2x, ma non tutto nell’origine.', aiuto: 'Tutte le immagini sono combinazioni delle colonne: metti sulla retta y = 2x tutte e due le colonne.', spiega: 'Ogni av è x·c₁ + y·c₂: se c₁ e c₂ stanno su y = 2x, ci sta anche av. Il nucleo diventa una retta.', da: [['1', '0'], ['0', '1']], tema: 'col', vai: [['1', '2'], ['2', '4']], prova: function (A) { var I = m.immagine(A); return !I.length ? [false, 'Così tutto finisce nell’origine: serve almeno una colonna non nulla.'] : I.length === 2 ? [false, 'Le due colonne non sono sulla stessa retta: il piano non si schiaccia.'] : m.multipli(I[0], V([1, 2])) ? [true] : [false, 'Il piano si schiaccia ' + m.con('su', m.nomeRetta(I[0])) + ', non su y = 2x.']; } },
 { nome: '4 · Scegli il nucleo', tool: 'tnucleo', testo: 'Costruisci una matrice con Ker(A) uguale alla retta x + y = 0.', aiuto: '(1, −1) deve andare in 0, cioè 1·c₁ − 1·c₂ = 0.', spiega: 'A(1, −1) = c₁ − c₂ = 0 vuol dire c₁ = c₂, con colonne non nulle: se fossero nulle il nucleo sarebbe tutto il piano.', da: [['1', '0'], ['0', '1']], tema: 'col', vai: [['2', '2'], ['1', '1']], prova: function (A) { var D = m.nucleo(A); return D.length === 0 ? [false, 'Per ora Ker(A) = {0}: le colonne non sono multiple.'] : D.length === 2 ? [false, 'La matrice nulla manda tutto in 0: il nucleo è tutto il piano.'] : m.multipli(D[0], V([1, -1])) ? [true] : [false, 'Ora Ker(A) è ' + m.sotto(D, 2) + '.']; } },
 { nome: '5 · Punti fermi', tool: 'tfissi', testo: 'La trasformazione deve lasciare fermi tutti i punti della retta y = x, e solo quelli.', aiuto: 'Basta che stia fermo (1, 1): A(1, 1) = c₁ + c₂ = (1, 1). E a non deve essere l’identità.', spiega: 'c₁ + c₂ = (1, 1) lascia fermo (1, 1) e, per linearità, tutti i suoi multipli. Una scelta è la riflessione rispetto a y = x.', da: [['2', '0'], ['0', '1']], tema: 'fis', vai: [['0', '1'], ['1', '0']], prova: function (A) { var D = m.fissi(A); return D.length === 2 ? [false, 'L’identità lascia fermo tutto il piano, non solo la retta.'] : !D.length ? [false, 'Adesso resta ferma solo l’origine.'] : m.multipli(D[0], V([1, 1])) ? [true] : [false, 'Adesso resta ferma ' + m.sotto(D, 2) + '.']; } },
 { nome: '6 · Trova chi arriva in b', tool: 'tpunto', testo: 'La matrice è fissata. Sposta v finché av cade sul punto b = (1, −1).', aiuto: 'Risolvi av = b: 2x + y = 1 e x + y = −1. Sottrai la seconda equazione dalla prima.', spiega: 'v = (2, −3): 2·(2, 1) − 3·(1, 1) = (1, −1). Le colonne non sono multiple, quindi v è uno solo.', da: [['2', '1'], ['1', '1']], tema: 'pun', muovi: 'v', v: [1, 1], b: [1, -1], vaiV: [2, -3], prova: function (A, v) { var w = m.mv(A, v); return stessi(w, V([1, -1])) ? [true] : [false, 'Per ora av = ' + m.vett(w) + ', non (1, −1).']; } },
 { nome: '7 · Gira lo spazio', tool: 'tnome', n: 3, testo: 'Costruisci la rotazione di 90° intorno all’asse z che porta e₁ su e₂.', aiuto: 'e₃ sta sull’asse, quindi resta fermo: terza colonna (0, 0, 1). Nel piano xy è la rotazione di 90° del piano.', spiega: 'e₁ ↦ e₂, e₂ ↦ −e₁, e₃ ↦ e₃: (x, y, z) ↦ (−y, x, z).', da: [['1', '0', '0'], ['0', '1', '0'], ['0', '0', '1']], tema: 'col', vai: [['0', '−1', '0'], ['1', '0', '0'], ['0', '0', '1']] }
];
SFIDE.forEach(function (s) { if (!s.prova) s.prova = function (A) { return m.uguali(A, leggi(s.vai)) ? [true] : [false, 'Adesso è: ' + m.riconosci(A).nome + '.']; }; });
var TEMI = [['col', 'Le colonne'], ['pun', 'Un punto v'], ['fig', 'Una figura'], ['pre', 'Chi va in b?'], ['fis', 'Chi resta fermo?']];
var DICE = {
 col: 'Le colonne di a dicono dove vanno i vettori della base; tutto il resto segue: A(v) = x·c₁ + y·c₂.', pun: 'av si calcola per righe e si capisce per colonne: le coordinate di v dicono quante volte prendere ogni colonna.',
 fig: 'Le rette vanno in rette, o in un punto. La figura fa vedere se il piano è girato, specchiato, allungato o schiacciato.', pre: 'A⁻¹(b) è l’insieme dei v che arrivano in b: sono le soluzioni di av = b. Con b = 0 è il nucleo.',
 fis: 'I punti fissi sono le soluzioni di (a − I)v = 0. Ogni freccia parte da v e punta verso av.'
};

/* ================================================================ interfaccia */
