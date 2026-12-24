/* Laboratorio "Span e indipendenza" (Blocco 5): che cosa si raggiunge con le combinazioni λ₁v₁ + … + λ_kv_k, nel piano e nello spazio.
 *  Esplora: si trascinano i vettori; lo span si riempie un vettore alla volta, i cursori λ costruiscono una combinazione, w sta dentro o resta fuori,
 *   una relazione è un giro che torna in 0, togliendo un vettore lo span resta uguale oppure si restringe.
 *  Guidato: gli esercizi delle schede 7 e 8 e degli appunti, con la matrice che si riduce davvero e la figura che la segue; in R⁴ e R⁶ solo la matrice.
 *  Prevedi: domande a caso con lo span coperto. Sfida: vettori e coefficienti da trovare.
 * Conti esatti (core/sottospazi.js). ALGLAB.span = {mount(el, esito(tool, ok), dati), _core}; parte senza DOM provata in tests/lab_span_b5_test.js. */
(function (g) {
'use strict';
if (!g.AlgSotto && typeof require !== 'undefined') { require('../../../js/lab/lab.js'); require('../core/esatto.js'); require('../core/spazio.js'); require('../core/piano.js'); require('../core/righe.js'); require('../core/banco.js'); require('../core/mappe.js'); require('../core/sottospazi.js'); }
if (!g.AtlasAlgB5 && typeof require !== 'undefined') require('./atlante.js');
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, P2 = g.AlgPiano, Q = g.AlgRighe, T = g.AlgSotto, K = g.AtlasAlgB5._core, L = g.Lab || {}, V = C.V, fq = B.fq, fv = B.fv, fvh = B.fvh, seq = T.seq, num = T.num;
var CC = ['#ff9a3c', '#4ad2ff', '#c79bff', '#ff8fa8'], BIANCO = '#ffffff', ORO = '#ffd24a', VERDE = '#5fdca0', ROSA = '#ff8fa8', ABC = ['a', 'b', 'c'];
function unisci(a, b) { for (var k in b || {}) a[k] = b[k]; return a; }
function maiu(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function vn(j) { return 'v' + T.ped(j + 1); }
function la(j) { return 'λ' + T.ped(j + 1); }
function spanDi(I) { return '⟨' + (I.length ? I.map(vn).join(', ') : '∅') + '⟩'; }
function zeri(k) { return seq(k).map(function () { return C.ZERO; }); }
function matrici(X) { return X.map(V); }
/* "v₁ = (1, 0, 1), v₂ = (0, 1, 1) e v₃ = (1, 1, 2)" */
function detti(X) { return T.elenco(X.map(function (v, j) { return vn(j) + ' = ' + fv(v); })); }
function pivotDi(r, k) { for (var c = 0; c < k; c++) if (r[c] && r[c].n !== undefined && !C.isZ(r[c])) return c; return -1; }
function aScalini(R, k) { var p = -1; return R.every(function (r) { var q = pivotDi(r, k); if (q < 0) { p = k; return true; } var ok = q > p; p = q; return ok; }); }

/* ---------------------------------------------------------------- vettori pronti ed esercizi */
var ESEMPI = [
 ['due', 3, 'due vettori: un piano', [[1, 0, 1], [0, 1, 1]], [1, -1, 2]], ['tre', 3, 'tre vettori: ancora un piano', [[1, 0, 1], [0, 1, 1], [1, 1, 2]], [2, -1, 1]], ['can', 3, 'e₁, e₂, e₃: tutto R³', [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [2, -1, 1]], ['mul', 3, 'due multipli: una retta', [[1, 2, 3], [2, 4, 6]], [1, 1, 0]],
 ['s86', 3, 'quattro vettori: scheda 8, es. 6', [[1, 1, 1], [0, 0, 1], [0, 1, -1], [1, 1, 0]], [1, 2, 0]], ['s83', 3, 'due vettori e w: scheda 8, es. 3', [[1, 3, -1], [2, 5, 0]], [0, 1, 5]], ['s84', 3, 'W₂ della scheda 8, es. 4', [[0, 1, 1], [2, 0, 1]], [2, -1, 0]],
 ['d2', 2, 'due vettori: tutto R²', [[2, 1], [-1, 1]], [1, 2]], ['m2', 2, 'due multipli: una retta', [[1, 2], [-1, -2]], [2, 1]], ['t2', 2, 'tre vettori nel piano', [[1, 1], [1, -1], [2, 1]], [0, 2]], ['u2', 2, 'un vettore solo', [[1, 2]], [2, 1]]
].map(function (e) { return { id: e[0], n: e[1], nome: e[2], X: e[3], w: e[4] }; });
var G1 = 'Scheda 8 · es. 1 e 2, span', G2 = 'Scheda 8 · es. 3, 5 e 6', G3 = 'Scheda 8 · es. 8, indipendenza in R⁴', G4 = 'Appunti e domande brevi';
var X6 = [[1, 1, 1], [0, 0, 1], [0, 1, -1], [1, 1, 0]];
var ESERCIZI = [
 { id: 'S8.1a', gr: G1, nome: '1a: ⟨∅⟩ in R²', n: 2, X: [], che: 'vuoto', testo: 'Che sottospazio di R² genera l’insieme vuoto?' },
 { id: 'S8.1b', gr: G1, nome: '1b: ⟨(1, 2)⟩', n: 2, X: [[1, 2]], che: 'cosa', testo: 'Descrivi il sottospazio di R² generato da (1, 2).' },
 { id: 'S8.1c', gr: G1, nome: '1c: ⟨(1, 2), (0, 1)⟩', n: 2, X: [[1, 2], [0, 1]], che: 'cosa', testo: 'Descrivi il sottospazio di R² generato da (1, 2) e (0, 1).' },
 { id: 'S8.1d', gr: G1, nome: '1d: un segmento dell’asse x', n: 2, ins: 'segmento', X: [[1, 0]], che: 'infinito', testo: 'X è il segmento dei punti (x, 0) con −1 ≤ x ≤ 17. Che cosa genera?' },
 { id: 'S8.2a', gr: G1, nome: '2a: ⟨(1, 2, 3)⟩', n: 3, X: [[1, 2, 3]], che: 'cosa', testo: 'Descrivi il sottospazio di R³ generato da (1, 2, 3).' },
 { id: 'S8.2b', gr: G1, nome: '2b: ⟨(1, 2, 3), (2, 4, 6)⟩', n: 3, X: [[1, 2, 3], [2, 4, 6]], che: 'cosa', testo: 'Descrivi il sottospazio di R³ generato da (1, 2, 3) e (2, 4, 6).' },
 { id: 'S8.2c', gr: G1, nome: '2c: il piano z = 1', n: 3, ins: 'piano1', X: [[0, 0, 1], [1, 0, 1], [0, 1, 1]], che: 'infinito', testo: 'X è il piano z = 1. Che sottospazio di R³ genera?' },
 { id: 'S8.2d', gr: G1, nome: '2d: la sfera di raggio 1', n: 3, ins: 'sfera', X: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], che: 'infinito', testo: 'X è la sfera x² + y² + z² = 1. Che sottospazio di R³ genera?' },
 { id: 'S8.3', gr: G2, nome: '3: (0, 1, 5) sta in ⟨X⟩?', n: 3, X: [[1, 3, -1], [2, 5, 0]], w: [0, 1, 5], che: 'w', testo: 'w = (0, 1, 5) appartiene al sottospazio generato da (1, 3, −1) e (2, 5, 0)?' },
 { id: 'S8.5', gr: G2, nome: '5: i polinomi 1, 1 + x, x + x²', n: 3, X: [[1, 0, 0], [1, 1, 0], [0, 1, 1]], che: 'genera', pol: true, testo: '1, 1 + x e x + x² generano tutti i polinomi di grado al più 2? Ogni polinomio a + bx + cx² si scrive come il vettore (a, b, c) dei suoi coefficienti.' },
 { id: 'S8.6a', gr: G2, nome: '6: X genera R³?', n: 3, X: X6, che: 'genera', testo: 'X = {(1, 1, 1), (0, 0, 1), (0, 1, −1), (1, 1, 0)} genera R³?' },
 { id: 'S8.6b', gr: G2, nome: '6: quali si possono togliere', n: 3, X: X6, che: 'togli', testo: 'X = {(1, 1, 1), (0, 0, 1), (0, 1, −1), (1, 1, 0)}: quale vettore si può togliere, avendo ancora generatori di R³?' },
 { id: 'S8.8a', gr: G3, nome: '8a: il vettore nullo', n: 4, X: [[0, 0, 0, 0]], che: 'indip', testo: '{(0, 0, 0, 0)} è linearmente indipendente?' },
 { id: 'S8.8b', gr: G3, nome: '8b: (1, 1, 1, 1)', n: 4, X: [[1, 1, 1, 1]], che: 'indip', testo: '{(1, 1, 1, 1)} è linearmente indipendente?' },
 { id: 'S8.8c', gr: G3, nome: '8c: tre vettori, somma nascosta', n: 4, X: [[1, 0, 1, 0], [0, 1, 0, 1], [1, 1, 1, 1]], che: 'indip', testo: '(1, 0, 1, 0), (0, 1, 0, 1) e (1, 1, 1, 1) sono linearmente indipendenti?' },
 { id: 'S8.8d', gr: G3, nome: '8d: quattro vettori a scalini', n: 4, X: [[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]], che: 'indip', testo: '(1, 0, 0, 0), (1, 1, 0, 0), (1, 1, 1, 0) e (1, 1, 1, 1) sono linearmente indipendenti?' },
 { id: 'S8.8e', gr: G3, nome: '8e: terza coordinata sempre 0', n: 4, X: [[2, 5, 0, 3], [1, 2, 0, 1], [0, 4, 0, 1]], che: 'indip', testo: '(2, 5, 0, 3), (1, 2, 0, 1) e (0, 4, 0, 1) sono linearmente indipendenti?' },
 { id: 'S8.8f', gr: G3, nome: '8f: cinque vettori con α', n: 4, X: null, che: 'alfa', testo: '(1, α, α², α³), (α, α², α³, 1), (α², α³, 1, α), (α³, 1, α, α²) e (1, 1, 1, 1): per quali α sono linearmente indipendenti?' },
 { id: 'Q12', gr: G4, nome: 'tre punti sull’asse x', n: 2, ins: 'punti', X: [[1, 0]], che: 'infinito', testo: 'X = {(1, 0), (2, 0), (π, 0)}. Che cosa genera in R²?' },
 { id: 'Q13', gr: G4, nome: 'il cerchio x² + y² = 1', n: 2, ins: 'cerchio', X: [[1, 0], [0, 1]], che: 'infinito', testo: 'X è il cerchio x² + y² = 1. Che cosa genera in R²?' },
 { id: 'linea1', gr: G4, nome: 'la retta dei punti (λ, 1)', n: 2, ins: 'linea1', X: [[0, 1], [1, 1]], che: 'infinito', testo: 'X è la retta y = 1, fatta dai punti (λ, 1). Che cosa genera in R²?' },
 { id: 'C6', gr: G4, nome: '(1, 1) e (1, −1) generano R²?', n: 2, X: [[1, 1], [1, -1]], che: 'genera', testo: '(1, 1) e (1, −1) generano R²? Con quali coefficienti si ottiene (x, y)?' },
 { id: 'Q14', gr: G4, nome: 'e₁ ed e₂ generano R³?', n: 3, X: [[1, 0, 0], [0, 1, 0]], che: 'genera', testo: '(1, 0, 0) e (0, 1, 0) generano R³?' },
 { id: 'Q15', gr: G4, nome: 'immagine = span delle colonne', n: 3, X: [[1, 0, 2], [0, 1, 1]], che: 'colonne', testo: 'a è la matrice 3 × 2 con colonne (1, 0, 2) e (0, 1, 1). Trova l’immagine di x ↦ ax.' },
 { id: 'Q16', gr: G4, nome: '(1, 0, 1), (0, 1, 1), (1, 1, 2)', n: 3, X: [[1, 0, 1], [0, 1, 1], [1, 1, 2]], che: 'indip', testo: '(1, 0, 1), (0, 1, 1) e (1, 1, 2) sono linearmente indipendenti? Che cosa generano?' },
 { id: 'C5', gr: G4, nome: 'sistema omogeneo in 6 incognite', n: 6, X: [[1, 0, 0, 0, 0, 0], [0, -2, 2, 1, 0, 0], [0, -3, -3, 0, -3, 1]], che: 'sistema', testo: 'La forma ridotta di ax = 0 ha righe (0, 1, 0, 2, 0, 3), (0, 0, 1, −2, 0, 3), (0, 0, 0, 0, 1, 3) e una riga nulla. Trova dei generatori delle soluzioni e controlla che siano indipendenti.' }
];
function esercizio(id) { return ESERCIZI.filter(function (e) { return e.id === id || 'b5-' + e.id === id; })[0]; }
function esempio(id) { return ESEMPI.filter(function (e) { return e.id === id; })[0]; }

/* ---------------------------------------------------------------- un vettore alla volta */
/* per ogni vettore: {j, nuovo, U: base dello span fin qui, su: indici dei precedenti che servono, k: i suoi coefficienti su quelli} */
function unoAllaVolta(X) {
 var piv = [], U = []; return X.map(function (v, j) {
  var r = { j: j, su: piv.slice() }; r.nuovo = !T.dentro(U, v); if (r.nuovo) { piv.push(j); U = T.base(U.concat([v])); } else r.k = piv.length ? T.inSpan(r.su.map(function (i) { return X[i]; }), v).k : []; r.U = U; return r;
 });
}
function racconto(X, n) {
 return unoAllaVolta(X).map(function (r) {
  var v = vn(r.j); if (C.isNull(X[r.j])) return v + ' = 0 non aggiunge niente'; if (!r.nuovo) return v + ' = ' + T.scriviComb(r.k, r.su.map(vn)) + ' è già dentro';
  return r.U.length === 1 ? v + ' dà la retta dei suoi multipli' : r.U.length === n ? v + ' è fuori: si riempie tutto ' + T.rn(n) : v + ' è fuori dalla retta: si passa a un piano';
 });
}
function relazione(X) { var r = T.relazioni(X); return r.length ? T.scriviComb(r[0]) + ' = 0' : ''; }

/* ---------------------------------------------------------------- figura */
var INS = {
 segmento: function () { return [{ t: 'segmento', a: [-1, 0], b: [17, 0], c: ROSA, sp: 8, s: 'X' }]; }, punti: function () { return [[1, '(1, 0)'], [2, '(2, 0)'], [Math.PI, '(π, 0)']].map(function (p) { return { t: 'punto', p: [p[0], 0], c: ROSA, r: 7, s: p[1] }; }); },
 cerchio: function () { return [{ t: 'linea', v: P2.cerchio([0, 0], 1), chiusa: true, c: ROSA, sp: 4, s: 'X' }]; }, linea1: function () { return [{ t: 'retta', p: [0, 1], v: [1, 0], c: ROSA, sp: 4, s: 'X' }]; },
 piano1: function (E) { return [{ t: 'piano', n: [0, 0, 1], d: 1, centro: [0, 0, 1], r: E * 0.7, c: ROSA, alfa: 0.3, s: 'X' }]; }, sfera: function () { return [{ t: 'ellissoide', m: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], c: ROSA, s: 'X' }]; }
};
var NOMI_INS = { segmento: 'X: il segmento', punti: 'X: i tre punti', cerchio: 'X: il cerchio', linea1: 'X: la retta y = 1', piano1: 'X: il piano z = 1', sfera: 'X: la sfera' };
/* ordine in cui si aggiungono i vettori: quello che si vuole togliere va per ultimo */
function ordine(q) { var I = seq(q.X.length); return q.tema === 'togli' && q.via >= 0 ? I.filter(function (j) { return j !== q.via; }).concat([q.via]) : I; }
function conta(q) { var k = q.X.length, f = Math.max(0, Math.min(k, q.f)), i = Math.min(k, Math.floor(f + 1e-9)); return { i: i, r: f - i < 1e-9 ? 0 : f - i }; }
/* q = {n, X, tema: 'cosa' | 'togli' | 'comb' | 'w' | 'indip', f: quanti vettori sono già entrati, via, lam: numeri, K: esatti (null mentre si muovono), w, ins, meta, punti, cop, E, R} */
function figura(q) {
 var O = [], n = q.n, X = q.X, k = X.length, F = X.map(num), t = q.tema, cop = q.cop || {}, z = seq(n).map(function () { return 0; }), o = { E: q.E, R: q.R, c: VERDE };
 function met(e) { O.push(e); } function tutti(l) { l.forEach(met); } function freccia(v, c, s, a) { met(unisci({ t: 'vettore', v: v, c: c, s: s }, a)); }
 function lung(v) { return Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); }
 if (q.ins) tutti(INS[q.ins](q.E)); if (q.meta) tutti(T.disegna(q.meta, n, { E: q.E, c: BIANCO, alfa: 0.12, s: 'obiettivo', tr: true }));
 if (t === 'cosa' || t === 'togli') {
  var I = ordine(q), a = conta(q), U = T.base(I.slice(0, a.i).map(function (j) { return X[j]; })), nome = U.length ? '⟨' + I.slice(0, a.i).sort().map(function (j) { return 'v_' + (j + 1); }).join(', ') + '⟩' : '{0}';
  if (!cop.span) { tutti(a.r ? T.cresce(U, X[I[a.i]], Math.max(0, (a.r - 0.3) / 0.7), n, o) : T.disegna(U, n, unisci({ s: nome }, o))); if (q.punti && !a.r && U.length && U.length < 3) T.reticolo(I.slice(0, a.i).map(function (j) { return X[j]; }), q.E).forEach(function (p) { met({ t: 'punto', p: p, c: VERDE, r: 3 }); }); }
  if (!cop.v) I.forEach(function (j, h) {
   var s = 'v_' + (j + 1), x = Math.min(1, a.r / 0.3); if (h < a.i) freccia(F[j], CC[j], s, { sp: 4.4 }); else if (h === a.i && a.r) freccia(F[j].map(function (y) { return y * x; }), CC[j], x === 1 ? s : '', { sp: 4.4, id: s }); else freccia(F[j], CC[j], s, { sp: 2.4, tr: true, alfa: 0.6 });
  }); return O;
 }
 var P = T.percorso(X, q.lam), p = P[k - 1].b, vivi = P.filter(function (s) { return lung(s.v) > 1e-6; }), fermo = !!q.K; if (!cop.span) tutti(T.disegna(T.base(X), n, unisci({ alfa: t === 'indip' ? 0.1 : 0.17, sp: 2.2, r: 5, forte: false }, o)));
 F.forEach(function (v, j) { var copre = lung(P[j].a) < 1e-6 && fermo && C.eq(q.K[j], 1); if (!copre) freccia(v, CC[j], 'v_' + (j + 1), { sp: 2.8, alfa: 0.75 }); });
 P.forEach(function (s, j) { if (lung(s.v) > 1e-6) freccia(s.v, CC[j], fermo ? B.comb([[q.K[j], 'v_' + (j + 1)]]) : '', { a: s.a, sp: 5, meta: true, id: 'c' + j }); });
 if (t === 'comb') { if (vivi.length > 1) freccia(p, ORO, 'p', { sp: 4 }); else met({ t: 'punto', p: p, c: ORO, s: 'p' }); }
 if (t === 'w') {
  var w = num(q.w), manca = w.map(function (x, i) { return x - p[i]; }), via = lung(manca) > 1e-6; freccia(w, BIANCO, 'w', { sp: 4, piede: n === 3 }); met({ t: 'punto', p: p, c: ORO, s: via ? 'p' : '', forte: !via }); if (via && vivi.length) met({ t: 'segmento', a: p, b: w, c: BIANCO, sottile: true, tr: n === 3 ? 8 : [6, 5], sp: 1.8 });
  if (via && fermo && q.fuori && lung(p) > 1e-6) met({ t: 'retto', o: p, u: p.map(function (x) { return -x; }), w: manca, c: BIANCO });
 }
 if (t === 'indip') {
  var chiuso = lung(p) < 1e-6 && vivi.length > 0; if (chiuso && vivi.length > 2) { var G = vivi.map(function (s) { return s.a; }); if (n === 2 || piatto(G)) met({ t: 'poligono', v: G, c: ORO, alfa: 0.2, bordo: false }); }
  met({ t: 'punto', p: z, c: chiuso ? ORO : BIANCO, s: chiuso ? 'si torna in 0' : '0', r: 6, forte: true, id: 'zero' }); if (!chiuso && vivi.length) { met({ t: 'punto', p: p, c: ORO, s: 'arrivo' }); met({ t: 'segmento', a: p, b: z, c: ORO, sottile: true, tr: n === 3 ? 8 : [6, 5], sp: 1.8 }); }
 }
 return O;
}
/* i punti di un giro stanno su un piano? */
function piatto(G) { if (G.length < 4) return true; var u = S3.dif(G[1], G[0]), w = S3.vet(u, S3.dif(G[2], G[0])); return G.every(function (p) { return Math.abs(S3.sca(w, S3.dif(p, G[0]))) < 1e-6; }); }
/* mezzo lato della figura */
function grandezza(q) {
 var P = [], M = 0, n = q.n; if (q.ins === 'segmento') return 20; if (q.ins) return n === 2 ? (q.ins === 'punti' ? 4 : 3) : 2; q.X.forEach(function (v) { P.push(num(v)); }); if (q.tema === 'w' && q.w) P.push(num(q.w));
 if (['comb', 'w', 'indip'].indexOf(q.tema) >= 0) [q.lam, q.arrivo].forEach(function (l) { if (l) T.percorso(q.X, l).forEach(function (s) { P.push(s.b); }); }); (q.meta || []).forEach(function (v) { P.push(num(v)); });
 P.forEach(function (p) { p.forEach(function (x) { M = Math.max(M, Math.abs(x)); }); }); return S3.semilato(Math.max(M * 1.06, n === 2 ? 4 : 3));
}

/* ---------------------------------------------------------------- "come si fa" */
/* matrice con i vettori in colonna: che = 'xyz' (lettere a destra), 'w' (w a destra), '0' (sistema omogeneo) → {da, k, nomi, barra, giu, su: passi di Gauss, scalini, ridotta} */
function tabella(X, n, che, w) {
 var k = X.length, M = che === 'xyz' ? T.conXYZ(X, n) : seq(n).map(function (i) { return X.map(function (v) { return v[i]; }).concat(che === 'w' ? [w[i]] : []); }), Z = T.gauss(M, k, { ridotta: true }), P = che === 'xyz' ? T.passiXYZ(Z.passi, k) : Z.passi, t = { da: che === 'xyz' ? T.insieme(M, k) : M, k: k, nomi: seq(k).map(vn), barra: che === '0' ? undefined : k, piv: Z.piv, giu: P.slice(0, Z.giu), su: P.slice(Z.giu) };
 t.scalini = t.giu.length ? t.giu[t.giu.length - 1].M : t.da; t.ridotta = P.length ? P[P.length - 1].M : t.da; t.eq = che === 'xyz' ? T.condizioni(Z.giu ? Z.passi[Z.giu - 1].M : M, k) : null; return t;
}
function stato(t, R, passi) { return { R: R, k: t.k, nomi: t.nomi, barra: t.barra, passi: passi || [], da: passi && passi.length ? (passi === t.su ? t.scalini : t.da) : R }; }
function mosse(P) { return P.length ? P.map(function (p) { return Q.scriviMossa(p.mv); }).join(', ') : 'È già a scalini: nessuna mossa.'; }
function chiediSpan(U, n, S) { return { forma: 'testo', uguale: false, etichetta: S + ':', esempio: n === 2 ? 'y = 2x, oppure R²' : 'x + 2y − z = 0', aiuto: 'ricontrolla la riga senza pivot, oppure premi Avanti.', att: function (t) { return T.leggi(t, U, n); } }; }
function quanti(p, k) { return (p === 1 ? '1 pivot' : p + ' pivot') + ' su ' + (k === 1 ? '1 colonna' : k + ' colonne'); }
function condiz(E, L0) { return T.elenco(E.map(function (a) { return T.eq(a, L0); })); }
var CHE = {
 cosa: function (e) { return cosa(e); }, genera: function (e) { return cosa(e, true); },
 colonne: function (e) { return [{ t: 'Scrivi ax usando le colonne', r: 'ax = x₁·' + fvh(V(e.X[0])) + ' + x₂·' + fvh(V(e.X[1])) + ': al variare di x sono tutte le combinazioni delle colonne. L’immagine è <b>⟨c₁, c₂⟩</b>; qui le colonne si chiamano v₁ e v₂.', tav: null, vedi: { tema: 'cosa', cop: { span: 1 } } }].concat(cosa(e)); },
 w: function (e) {
  var X = matrici(e.X), n = e.n, w = V(e.w), k = X.length, t = tabella(X, n, 'w', w), s = T.inSpan(X, w), S = spanDi(seq(k)), U = T.base(X), A = [
   { t: 'w sta in ' + S + ' se ' + somma(k) + ' = w ha soluzione: scrivi la matrice completa', r: 'I vettori in colonna, w a destra.', tav: stato(t, t.da), vedi: { tema: 'w', w: w } }, { t: 'Riducila a scalini', r: mosse(t.giu), tav: stato(t, t.scalini, t.giu), vedi: { tema: 'w', w: w } }];
  if (!s.dentro) {
   var i = t.piv.length, E = T.equazioni(U, n).filter(function (a) { return !C.isZ(C.dot(a, w)); })[0], v = T.vicino(X, w);
   return A.concat([{ t: 'Leggi la riga senza pivot', r: 'R_' + (i + 1) + ' dice 0 = ' + B.fraz(t.scalini[i][k]) + ': il sistema è impossibile, quindi w <b>non sta</b> in ' + S + '.', vedi: { tema: 'w', w: w, K: v.k, corre: true, fuori: true } },
    { t: 'Controllo con l’equazione dello span', r: S + ' è ' + T.nome(U, n) + (T.nome(U, n).indexOf('=') < 0 ? ', dove vale ' + T.eq(E) : '') + '. In w il primo membro vale ' + B.fraz(C.dot(E, w)) + ', non 0.', vedi: { tema: 'w', w: w, K: v.k, fuori: true } }]);
  }
  return A.concat([{ t: 'Nessuna riga 0 = c: w <b>sta</b> nello span. Per i coefficienti continua fino alla ridotta', chiedi: { forma: 'soluzione', att: seq(n).map(function (i) { return X.map(function (v) { return v[i]; }).concat([w[i]]); }), coord: seq(k).map(la), etichetta: '(' + seq(k).map(la).join(', ') + ')' }, r: (t.su.length ? mosse(t.su) + '.<br>' : '') + 'w = <b>' + T.scriviComb(s.k) + '</b>' + (s.unico ? '.' : ', e altre scritture: c’è una colonna senza pivot, quindi quel coefficiente si sceglie a piacere (qui 0).'), tav: stato(t, t.ridotta, t.su), vedi: { tema: 'w', w: w, K: s.k, corre: true } }]);
 },
 indip: function (e) {
  var X = matrici(e.X), n = e.n, k = X.length, t = tabella(X, n, '0'), R = T.relazioni(X), p = t.piv.length, z = zeri(k), fig = function (o) { return n <= 3 ? unisci({ tema: 'indip', K: z }, o) : null; }, senza = seq(k).filter(function (j) { return t.piv.indexOf(j) < 0; }), U = T.base(X), A = [
   { t: 'Cerca tutti i λ con ' + somma(k) + ' = 0: è un sistema omogeneo con i vettori in colonna', r: 'La colonna dei termini noti è tutta di zeri e resta così: si può non scrivere.', tav: stato(t, t.da), vedi: fig() }, { t: 'Riduci a scalini', r: mosse(t.giu), tav: stato(t, t.scalini, t.giu), vedi: fig() },
   { t: 'C’è un pivot in ogni colonna?', r: R.length ? 'No, ' + quanti(p, k) + ': ' + (senza.length === 1 ? 'il λ della colonna ' + vn(senza[0]) + ' è libero' : 'i λ delle colonne ' + T.elenco(senza.map(vn)) + ' sono liberi') + '. C’è una soluzione non nulla: sono <b>dipendenti</b>.' : 'Sì, ' + quanti(p, k) + ': l’unica soluzione è ' + (k === 1 ? 'λ₁ = 0' : seq(k).map(la).join(' = ') + ' = 0') + '. Sono <b>indipendenti</b>.' + (p < n ? ' Però non generano ' + T.rn(n) + ': c’è una riga senza pivot.' : ''), vedi: n <= 3 && !R.length ? { tema: 'cosa', corre: true } : fig() }];
  if (R.length) A.push({ t: 'Scrivi una relazione', chiedi: R.length === 1 && k > 1 ? { forma: 'direzione', att: R[0], coord: seq(k).map(la), etichetta: '(' + seq(k).map(la).join(', ') + ')' } : null, r: k === 1 ? '1·v₁ = 0: un coefficiente non nullo basta.' : (t.su.length ? mosse(t.su) + '.<br>' : '') + R.map(function (r) { return '<b>' + T.scriviComb(r) + ' = 0</b>'; }).join(' e ') + isola(R[0]) + '.', tav: stato(t, t.ridotta, t.su), vedi: fig({ K: R[0], corre: true }) });
  if (n <= 3) A.push({ t: 'Che cosa generano?', chiedi: chiediSpan(U, n, spanDi(seq(k))), r: maiu(racconto(X, n).join('; ')) + '. ' + spanDi(seq(k)) + ' = <b>' + T.nome(U, n) + '</b>.', vedi: { tema: 'cosa', corre: true } }); return A;
 },
 togli: function (e) {
  var X = matrici(e.X), n = e.n, k = X.length, t = tabella(X, n, '0'), R = T.relazioni(X), Y = T.superflui(X), U = T.base(X), si = seq(k).filter(function (j) { return Y[j]; }), no = seq(k).filter(function (j) { return !Y[j]; }), z = zeri(k), fig = { tema: 'indip', K: z }, tutto = t.giu.concat(t.su), A = [
   { t: 'Un vettore si può togliere se è combinazione degli altri. Cerca le relazioni: vettori in colonna', r: 'È il sistema omogeneo ' + somma(k) + ' = 0.', tav: stato(t, t.da), vedi: fig }, { t: 'Riduci con Gauss', r: mosse(tutto), tav: { R: t.ridotta, k: k, nomi: t.nomi, passi: tutto, da: t.da }, vedi: fig },
   { t: 'Scrivi le relazioni', chiedi: R.length === 1 ? { forma: 'direzione', att: R[0], coord: seq(k).map(la), etichetta: '(' + seq(k).map(la).join(', ') + ')' } : null, r: R.length ? R.map(function (r) { return '<b>' + T.scriviComb(r) + ' = 0</b>'; }).join(' e ') + '.' : 'Un pivot in ogni colonna: solo λ = 0, i vettori sono indipendenti.', vedi: R.length ? { tema: 'indip', K: R[0], corre: true } : fig },
   { t: 'Chi compare con coefficiente diverso da 0?', r: si.length ? T.elenco(si.map(vn)) + ': ognuno si ricava dagli altri, quindi se ne può togliere <b>' + (si.length === 1 ? 'questo' : 'uno qualsiasi di questi') + '</b> e lo span resta ' + T.nome(U, n) + '.' : 'Nessuno: ogni vettore è indispensabile.', vedi: si.length ? { tema: 'togli', via: si[0], corre: true } : { tema: 'cosa' } }];
  no.forEach(function (j) { var W = T.base(X.filter(function (v, i) { return i !== j; })); A.push({ t: 'E ' + vn(j) + '?', r: 'Non sta in nessuna relazione: senza ' + vn(j) + ' lo span si riduce ' + (W.length ? 'a questo: ' + T.nome(W, n) : 'a {0}') + '. <b>Non si può togliere.</b>', vedi: { tema: 'togli', via: j, corre: true } }); }); return A;
 },
 vuoto: function () { return [{ t: 'Quali combinazioni si fanno con nessun vettore?', r: 'Solo quella senza addendi, che per convenzione vale 0.', vedi: { tema: 'cosa', cop: { span: 1 } } }, { t: 'Allora che cos’è ⟨∅⟩?', chiedi: chiediSpan([], 2, '⟨∅⟩'), r: '⟨∅⟩ = <b>{0}</b>: solo l’origine. Non è l’insieme vuoto, perché ogni sottospazio contiene 0.', vedi: { tema: 'cosa' } }]; },
 infinito: function (e) {
  var D = { segmento: ['Il segmento contiene (1, 0): prendi v₁ = (1, 0).', 'Niente di nuovo: ogni punto (x, 0) del segmento è x·v₁.', 'Il segmento finisce in 17, i multipli no: λ può essere qualsiasi numero reale.'], punti: ['Basta v₁ = (1, 0).', 'Niente di nuovo: (2, 0) = 2v₁ e (π, 0) = πv₁.', 'Tutti i multipli di v₁, non solo i tre punti.'],
   cerchio: ['Sul cerchio ci sono v₁ = (1, 0) e v₂ = (0, 1).'], linea1: ['Sulla retta y = 1 ci sono v₁ = (0, 1) e v₂ = (1, 1).'], piano1: ['Sul piano z = 1 ci sono v₁ = (0, 0, 1), v₂ = (1, 0, 1) e v₃ = (0, 1, 1).'], sfera: ['Sulla sfera ci sono v₁ = (1, 0, 0), v₂ = (0, 1, 0) e v₃ = (0, 0, 1).'] }[e.ins], X = matrici(e.X), U = T.base(X), n = e.n, A = [{ t: 'X è infinito o quasi: cerca in X pochi vettori che bastano', r: D[0], vedi: { tema: 'cosa', ins: e.ins, cop: { span: 1, v: 0 } } }];
  if (e.ins === 'punti') A[0].t = 'Serve ogni vettore di X? Cercane pochi che bastano';
  if (D[1]) return A.concat([{ t: 'Gli altri vettori di X aggiungono qualcosa?', r: D[1], vedi: { tema: 'cosa', ins: e.ins, cop: { span: 1 } } }, { t: 'Quali combinazioni si ottengono?', chiedi: chiediSpan(U, n, '⟨X⟩'), r: D[2] + ' ⟨X⟩ = <b>' + T.nome(U, n) + '</b>.', vedi: { tema: 'cosa', ins: e.ins, corre: true } }]);
  var Z = cosa({ X: e.X, n: n }, true).slice(0, 3); Z.forEach(function (p) { p.vedi.ins = e.ins; });
  return A.concat(Z, [{ t: 'Che cos’è ⟨X⟩?', chiedi: chiediSpan(U, n, '⟨X⟩'), r: 'Un pivot in ogni riga: ' + spanDi(seq(X.length)) + ' = ' + T.rn(n) + '. ⟨X⟩ lo contiene, quindi ⟨X⟩ = <b>tutto ' + T.rn(n) + '</b>, molto più grande di X.', vedi: { tema: 'cosa', ins: e.ins, corre: true } }]);
 },
 alfa: function () {
  var a = ['1', 'α', 'α²', 'α³'], R = seq(4).map(function (i) { return seq(4).map(function (j) { return a[(i + j) % 4]; }).concat(['1']); }), t = { R: R, da: R, k: 5, nomi: seq(5).map(vn), passi: [] };
  return [{ t: 'Scrivi ' + somma(5) + ' = 0 con i vettori in colonna', r: '4 equazioni (una per coordinata) in 5 incognite.', tav: t }, { t: 'Quanti pivot possono esserci al massimo?', chiedi: { forma: 'numero', att: C.Q(4), etichetta: 'pivot, al massimo' }, r: 'Al più uno per riga: <b>4</b>, qualunque sia α.' },
   { t: 'E le colonne sono 5…', r: 'Almeno una colonna resta senza pivot: c’è un λ libero e quindi una soluzione non nulla. Sono dipendenti per ogni α: indipendenti <b>per nessun α</b>.' }, { t: 'Vale sempre?', r: 'Sì: più di n vettori di Rⁿ sono sempre dipendenti. Qui i numeri dentro i vettori non contano.' }];
 },
 sistema: function (e) {
  var R = [[0, 1, 0, 2, 0, 3], [0, 0, 1, -2, 0, 3], [0, 0, 0, 0, 1, 3], [0, 0, 0, 0, 0, 0]].map(V), X = matrici(e.X), nomi = T.lettere(6), t = { R: R, da: R, k: 6, nomi: nomi, passi: [] }, lib = [0, 3, 5], c = { R: seq(6).map(function (i) { return X.map(function (v) { return v[i]; }); }), k: 0, nomi: seq(3).map(vn), passi: [], forti: lib }; c.da = c.R;
  return [{ t: 'Quali incognite sono libere?', r: 'I pivot stanno in x₂, x₃ e x₅: sono libere <b>x₁, x₄ e x₆</b>.', tav: t }].concat(lib.map(function (l, j) {
   return { t: 'Un vettore per ' + nomi[l] + ': metti ' + nomi[l] + ' = 1 e le altre libere a 0', chiedi: { forma: 'vettore', att: X[j], coord: nomi, etichetta: vn(j) }, r: (j ? 'Le righe danno ' + R.slice(0, 3).map(function (r, i) { return nomi[[1, 2, 4][i]] + ' = ' + fq(C.neg(r[l])); }).join(', ') + ': ' : 'La colonna di x₁ è tutta di zeri, le altre incognite restano 0: ') + vn(j) + ' = <b>' + fv(X[j]) + '</b>.', tav: t };
  })).concat([{ t: 'Perché sono indipendenti?', r: 'Guarda le righe 1, 4 e 6 (le incognite libere): in λ₁v₁ + λ₂v₂ + λ₃v₃ ci sono proprio λ₁, λ₂ e λ₃. Se la somma è 0 sono tutti 0.', tav: c }]);
 }
};
function somma(k) { return seq(k).map(function (j) { return la(j) + vn(j); }).join(' + '); }
/* ", cioè v₃ = v₁ + v₂" */
function isola(r) { var j = r.length - 1; while (j >= 0 && C.isZ(r[j])) j--; var a = r.map(function (x, i) { return i === j ? C.ZERO : C.neg(C.div(x, r[j])); }); return ', cioè ' + vn(j) + ' = ' + T.scriviComb(a); }
function cosa(e, genera) {
 var X = matrici(e.X), n = e.n, k = X.length, I = seq(k), S = spanDi(I), U = T.base(X), r = U.length, t = tabella(X, n, 'xyz'), Lt = e.pol ? ABC : null, P0 = e.pol ? '(a, b, c)' : '(' + ['x', 'y', 'z'].slice(0, n).join(', ') + ')', senza = I.filter(function (j) { return t.piv.indexOf(j) < 0; }), c1 = { tema: 'cosa', cop: { span: 1 } }, A = [
  { t: P0 + ' sta in ' + S + ' se ' + somma(k) + ' = ' + P0 + ' ha soluzione: metti i vettori in colonna', r: 'A destra ci sono le lettere: valgono per tutti i punti insieme.', tav: stato(t, t.da), vedi: c1 }, { t: 'Riduci a scalini: le lettere seguono le righe', r: mosse(t.giu), tav: stato(t, t.scalini, t.giu), vedi: c1 },
  { t: 'Conta i pivot', r: quanti(r, k) + ': ' + (senza.length ? T.elenco(senza.map(vn)) + (senza.length > 1 ? ' non aggiungono' : ' non aggiunge') + ' niente, ' + (r === 1 ? 'c’è una sola direzione.' : 'le direzioni sono ' + r + '.') : k === 1 ? 'una sola direzione.' : 'ogni vettore aggiunge una direzione.'), vedi: { tema: 'cosa', cop: { span: 1 } } }];
 if (genera) A.push({ t: 'C’è un pivot in ogni riga?', r: r === n ? 'Sì: il sistema ha soluzione per ogni ' + P0 + '. <b>Generano ' + (e.pol ? 'tutti i polinomi di grado al più 2' : T.rn(n)) + '</b>.' : 'No: ' + (n - r === 1 ? 'la riga senza pivot chiede' : 'le righe senza pivot chiedono') + ' <b>' + condiz(t.eq, Lt) + '</b>. Non generano ' + T.rn(n) + ', ma solo ' + T.nome(U, n) + '.', vedi: { tema: 'cosa', corre: true } });
 else A.push({ t: 'Che cosa dicono le righe senza pivot?', chiedi: chiediSpan(U, n, S), r: r === n ? 'Non ce ne sono: ogni ' + P0 + ' va bene. ' + S + ' = <b>tutto ' + T.rn(n) + '</b>.' : 'Il sistema ha soluzione solo se <b>' + condiz(t.eq) + '</b>. ' + S + ' è <b>' + T.nome(U, n) + '</b>.', vedi: { tema: 'cosa', corre: true } });
 if (genera && r === n && k === n) { var lam = t.ridotta.map(function (x) { return x[k]; }); A.push({ t: 'Con quali coefficienti? Continua fino alla ridotta', r: mosse(t.su) + (t.su.length ? '.<br>' : '<br>') + lam.map(function (x, j) { return la(j) + ' = ' + T.linH(x.lin, true, Lt); }).join(', ') + '.', tav: stato(t, t.ridotta, t.su), vedi: { tema: 'cosa' } }); }
 return A;
}
function ricetta(e) { return CHE[e.che](e); }
var CALC = [['cosa', 'che cosa generano'], ['indip', 'se sono indipendenti'], ['togli', 'quali si possono togliere'], ['w', 'se w sta nello span']];
