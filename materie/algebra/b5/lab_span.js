/* Laboratorio "Span e indipendenza" (Blocco 5): che cosa si raggiunge con le combinazioni λ₁v₁ + … + λ_kv_k, nel piano e nello spazio.
 *  Esplora: si trascinano i vettori; lo span si riempie un vettore alla volta, i cursori λ costruiscono una combinazione, w sta dentro o resta fuori,
 *   una relazione è un giro che torna in 0, togliendo un vettore lo span resta uguale oppure si restringe.
 *  Guidato: gli esercizi delle schede 7 e 8 e degli appunti, con la matrice che si riduce davvero e la figura che la segue; in R⁴ e R⁶ solo la matrice.
 *  Prevedi: domande a caso con lo span coperto. Sfida: vettori e coefficienti da trovare.
 * Conti esatti (core/sottospazi.js). ALGLAB.span = {mount(el, esito(tool, ok), dati), _core}; parte senza DOM provata in tests/lab_span_b5_test.js. */
(function (g) {
'use strict';
if (!g.AlgSotto && typeof require !== 'undefined') { require('../../../js/lab/lab.js'); require('../core/esatto.js'); require('../core/spazio.js'); require('../core/piano.js'); require('../core/righe.js'); require('../core/banco.js'); require('../core/mappe.js'); require('../core/sottospazi.js'); }
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, P2 = g.AlgPiano, Q = g.AlgRighe, T = g.AlgSotto, L = g.Lab || {}, V = C.V, fq = B.fq, fv = B.fv, fvh = B.fvh, seq = T.seq, num = T.num;
var CC = ['#ff9a3c', '#4ad2ff', '#c79bff', '#ff8fa8'], BIANCO = '#ffffff', ORO = '#ffd24a', VERDE = '#5fdca0', ROSA = '#ff8fa8', ABC = ['a', 'b', 'c'];
function unisci(a, b) { for (var k in b || {}) a[k] = b[k]; return a; }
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
/* che cosa porta ogni vettore, nell'ordine: il testo senza e con il suo nome */
function fatti(X, n) {
 return unoAllaVolta(X).map(function (r) {
  if (C.isNull(X[r.j])) return '= 0 non aggiunge niente'; if (!r.nuovo) return '= ' + T.scriviComb(r.k, r.su.map(vn)) + ' è già dentro';
  return r.U.length === 1 ? 'dà la retta dei suoi multipli' : r.U.length === n ? 'è fuori: si riempie tutto ' + T.rn(n) : 'è fuori dalla retta: si passa a un piano';
 });
}
function racconto(X, n) { return fatti(X, n).map(function (t, j) { return vn(j) + ' ' + t; }); }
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
/* q = {n, X, tema: 'cosa' | 'togli' | 'w' | 'indip', f: quanti vettori sono già entrati, via, lam: numeri, K: esatti (null mentre si muovono), w, ins, meta, punti, cop: {span, v, p}, E, R} */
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
 if (cop.p) { if (!cop.span) tutti(T.disegna(T.base(X), n, unisci({ alfa: 0.17, sp: 2.2, r: 5, forte: false }, o))); F.forEach(function (v, j) { freccia(v, CC[j], 'v_' + (j + 1), { sp: 4.4 }); }); if (t === 'w') { freccia(num(q.w), BIANCO, 'w', { sp: 4, piede: n === 3 && !!cop.span }); if (!cop.span) altezza(); } return O; }
 /* se w è fuori: il segmento che lo separa dallo span, perpendicolare allo span */
 function altezza() {
  if (T.dentro(T.base(X), q.w)) return false; var o = num(T.vicino(X, q.w).p), w = num(q.w), su = w.map(function (x, i) { return x - o[i]; }), lato = lung(o) > 1e-6 ? o.map(function (x) { return -x; }) : num(T.base(X)[0] || q.w);
  met({ t: 'segmento', a: o, b: w, c: BIANCO, tr: n === 3 ? 8 : [6, 5], sp: 2.2 }); met({ t: 'punto', p: o, c: BIANCO, r: 4 }); if (T.base(X).length) met({ t: 'retto', o: o, u: lato, w: su, c: BIANCO }); return true;
 }
 var P = T.percorso(X, q.lam), p = P[k - 1].b, vivi = P.filter(function (s) { return lung(s.v) > 1e-6; }), fermo = !!q.K; if (!cop.span) tutti(T.disegna(T.base(X), n, unisci({ alfa: t === 'indip' ? 0.1 : 0.17, sp: 2.2, r: 5, forte: false }, o)));
 F.forEach(function (v, j) { var copre = lung(P[j].a) < 1e-6 && fermo && C.eq(q.K[j], 1); if (!copre) freccia(v, CC[j], 'v_' + (j + 1), { sp: 2.8, alfa: 0.75 }); });
 P.forEach(function (s, j) { if (lung(s.v) > 1e-6) freccia(s.v, CC[j], fermo ? B.comb([[q.K[j], 'v_' + (j + 1)]]) : '', { a: s.a, sp: 5, meta: true, id: 'c' + j }); });
 if (t === 'w') {
  var w = num(q.w), manca = lung(w.map(function (x, i) { return x - p[i]; })) > 1e-6; freccia(w, BIANCO, 'w', { sp: 4 }); met({ t: 'punto', p: p, c: ORO, s: manca ? 'p' : '', forte: !manca }); if (!altezza() && manca && vivi.length) met({ t: 'segmento', a: p, b: w, c: ORO, sottile: true, tr: n === 3 ? 8 : [6, 5], sp: 1.8 });
 }
 if (t === 'indip') {
  var chiuso = lung(p) < 1e-6 && vivi.length > 0; if (chiuso && vivi.length > 2) { var G = vivi.map(function (s) { return s.a; }); if (n === 2 || piatto(G)) met({ t: 'poligono', v: G, c: ORO, alfa: 0.2, bordo: false }); }
  met({ t: 'punto', p: z, c: chiuso ? ORO : BIANCO, s: chiuso ? 'si torna in 0' : '0', r: 6, forte: true, id: 'zero' }); if (!chiuso && vivi.length) { met({ t: 'punto', p: p, c: ORO, s: 'arrivo' }); met({ t: 'segmento', a: p, b: z, c: ORO, sottile: true, tr: n === 3 ? 8 : [6, 5], sp: 1.8 }); }
 }
 return O;
}
/* i punti di un giro stanno su un piano? */
function piatto(G) { if (G.length < 4) return true; var u = S3.dif(G[1], G[0]), w = S3.vet(u, S3.dif(G[2], G[0])); return G.every(function (p) { return Math.abs(S3.sca(w, S3.dif(p, G[0]))) < 1e-6; }); }
/* la riga sopra la figura: [che cosa si vede, che cosa vuol dire, etichette]; cop.dice e cop.tag tolgono quello che svelerebbe la risposta */
function titolo(q) {
 var X = q.X, n = q.n, k = X.length, t = q.tema, c = q.cop || {}, a, j, I, U, R1 = '', R2 = '', E = [], K = q.K, S = spanDi(seq(k)), tutti = T.base(X), dip = tutti.length < k, p;
 if (t === 'cosa') {
  a = conta(q); I = seq(a.i); if (c.span) return [S + ' = ?', '', []]; j = a.r ? a.i : a.i - 1; R1 = spanDi(I) + ' = <b>' + T.nome(T.base(X.slice(0, a.i)), n) + '</b>'; R2 = j < 0 ? 'Con nessun vettore si ottiene solo 0.' : racconto(X, n)[j] + '.';
  if (a.i === k && k) { E.push(dip ? ['no', 'dipendenti'] : ['si', 'indipendenti']); E.push(tutti.length === n ? ['si', 'generano ' + T.rn(n)] : ['no', 'non generano ' + T.rn(n)]); }
 }
 if (t === 'togli') {
  if (q.via < 0) return [S + ' = <b>' + T.nome(tutti, n) + '</b>', 'Scegli quale vettore togliere.', []]; I = seq(k).filter(function (i) { return i !== q.via; }); U = T.base(I.map(function (i) { return X[i]; })); var fuori = q.f <= k - 1 + 1e-9, v = vn(q.via);
  if (c.span) return ['Senza ' + v + ': ' + spanDi(I) + ' = ?', '', []]; R1 = fuori ? 'Senza ' + v + ': ' + spanDi(I) + ' = <b>' + T.nome(U, n) + '</b>' : 'Con ' + v + ': ' + S + ' = <b>' + T.nome(tutti, n) + '</b>';
  R2 = U.length === tutti.length ? (C.isNull(X[q.via]) ? v + ' = 0' : v + ' = ' + T.scriviComb(T.inSpan(I.map(function (i) { return X[i]; }), X[q.via]).k, I.map(vn))) + ': toglierlo non cambia lo span.' : v + ' non è combinazione degli altri: senza ' + v + ' lo span è più piccolo.';
 }
 if (t === 'w' || t === 'indip') {
  if (c.p) return [t === 'w' ? 'w = ' + somma(k) + ' ?' : somma(k) + ' = 0 ?', c.span || t !== 'w' ? '' : T.dentro(tutti, q.w) ? 'w sta in ' + S + '.' : 'w è fuori da ' + S + ': il tratteggio dice quanto manca.', []]; p = K && T.comb(X, K); R1 = (t === 'w' ? 'p = ' : '') + (K ? B.comb(K.map(function (x, i) { return [x, vn(i)]; }), K.every(C.isZ)) + ' = <b>' + fv(p) + '</b>' : B.comb(q.lam.map(function (x, i) { return [C.q(Math.round(x * 10), 10), vn(i)]; })).replace(/\((\d+)\/(\d+)\)/g, function (s, x, y) { return String(+x / +y).replace('.', ','); }));
 }
 if (t === 'w') { var dentro = T.dentro(tutti, q.w); R2 = !K ? '' : C.veq(p, q.w) ? 'p è arrivato in w: w sta nello span.' : dentro ? 'w sta in ' + S + ': c’è una scelta dei λ che porta p in w.' : 'w è fuori da ' + S + ': p non ci arriva con nessun λ.'; if (!K) R2 = 'p si sposta: prima ' + la(0) + vn(0) + (k > 1 ? ', poi gli altri pezzi' : '') + '.'; }
 if (t === 'indip') R2 = !K ? 'Il percorso si muove: tornerà in 0?' : K.every(C.isZ) ? 'Tutti i λ sono 0: si resta fermi. Succede con qualunque vettore, non dice niente.' : C.isNull(p) ? 'Si torna in 0 con λ non tutti nulli: sono <b>dipendenti</b>.' : dip ? 'Qui non si torna in 0, ma con altri λ sì: sono dipendenti.' : 'Non si torna in 0. Con questi vettori succede solo con tutti i λ a 0: sono <b>indipendenti</b>.';
 if (c.dice) R2 = ''; return [R1, R2, c.tag ? [] : E];
}
/* mezzo lato della figura */
function grandezza(q) {
 var P = [], M = 0, n = q.n; if (q.ins === 'segmento') return 10; if (q.ins) return n === 2 ? (q.ins === 'punti' ? 4 : 3) : 2; q.X.forEach(function (v) { P.push(num(v)); }); if (q.tema === 'w' && q.w) P.push(num(q.w));
 if ((q.tema === 'w' || q.tema === 'indip') && !(q.cop && q.cop.p)) [q.lam, q.arrivo].forEach(function (l) { if (l) T.percorso(q.X, l).forEach(function (s) { P.push(s.b); }); }); (q.meta || []).forEach(function (v) { P.push(num(v)); });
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
   var i = t.piv.length, E = T.equazioni(U, n).filter(function (a) { return !C.isZ(C.dot(a, w)); })[0], fuori = { tema: 'w', w: w, cop: { p: 1 } };
   return A.concat([{ t: 'Leggi la riga senza pivot', r: 'R_' + (i + 1) + ' dice 0 = ' + B.fraz(t.scalini[i][k]) + ': il sistema è impossibile, quindi w <b>non sta</b> in ' + S + '.', vedi: fuori },
    { t: 'Controllo con l’equazione dello span', r: S + ' è ' + T.nome(U, n) + (T.nome(U, n).indexOf('=') < 0 ? ', dove vale ' + T.eq(E) : '') + '. In w il primo membro vale ' + B.fraz(C.dot(E, w)) + ', non 0.', vedi: fuori }]);
  }
  return A.concat([{ t: 'Nessuna riga 0 = c: w <b>sta</b> nello span. Per i coefficienti continua fino alla ridotta', chiedi: { forma: 'soluzione', att: seq(n).map(function (i) { return X.map(function (v) { return v[i]; }).concat([w[i]]); }), coord: seq(k).map(la), etichetta: '(' + seq(k).map(la).join(', ') + ')' }, r: (t.su.length ? mosse(t.su) + '.<br>' : '') + 'w = <b>' + T.scriviComb(s.k) + '</b>' + (s.unico ? '.' : ', e altre scritture: c’è una colonna senza pivot, quindi quel coefficiente si sceglie a piacere (qui 0).'), tav: stato(t, t.ridotta, t.su), vedi: { tema: 'w', w: w, K: s.k, corre: true } }]);
 },
 indip: function (e) {
  var X = matrici(e.X), n = e.n, k = X.length, t = tabella(X, n, '0'), R = T.relazioni(X), p = t.piv.length, fig = function (o) { return n <= 3 ? unisci({ tema: 'indip' }, o) : null; }, senza = seq(k).filter(function (j) { return t.piv.indexOf(j) < 0; }), U = T.base(X), A = [
   { t: 'Cerca tutti i λ con ' + somma(k) + ' = 0: è un sistema omogeneo con i vettori in colonna', r: 'La colonna dei termini noti è tutta di zeri e resta così: si può non scrivere.', tav: stato(t, t.da), vedi: fig() }, { t: 'Riduci a scalini', r: mosse(t.giu), tav: stato(t, t.scalini, t.giu), vedi: fig() },
   { t: 'C’è un pivot in ogni colonna?', r: R.length ? 'No, ' + quanti(p, k) + ': ' + (senza.length === 1 ? 'il λ della colonna ' + vn(senza[0]) + ' è libero' : 'i λ delle colonne ' + T.elenco(senza.map(vn)) + ' sono liberi') + '. C’è una soluzione non nulla: ' + (k === 1 ? 'è <b>dipendente</b>.' : 'sono <b>dipendenti</b>.') : 'Sì, ' + quanti(p, k) + ': l’unica soluzione è ' + (k === 1 ? 'λ₁ = 0. È <b>indipendente</b>.' : seq(k).map(la).join(' = ') + ' = 0. Sono <b>indipendenti</b>.') + (p < n ? ' Però non genera' + (k === 1 ? '' : 'no') + ' ' + T.rn(n) + ': ' + (n - p === 1 ? 'c’è una riga senza pivot.' : 'ci sono ' + (n - p) + ' righe senza pivot.') : ''), vedi: n <= 3 && !R.length ? { tema: 'cosa', corre: true } : fig() }];
  if (R.length) A.push({ t: 'Scrivi una relazione', chiedi: R.length === 1 && k > 1 ? { forma: 'direzione', att: R[0], coord: seq(k).map(la), etichetta: '(' + seq(k).map(la).join(', ') + ')' } : null, r: k === 1 ? '1·v₁ = 0: un coefficiente non nullo basta.' : (t.su.length ? mosse(t.su) + '.<br>' : '') + R.map(function (r) { return '<b>' + T.scriviComb(r) + ' = 0</b>'; }).join(' e ') + isola(R[0]) + '.', tav: stato(t, t.ridotta, t.su), vedi: fig({ K: R[0], corre: true }) });
  if (n <= 3) A.push({ t: 'Che cosa generano?', chiedi: chiediSpan(U, n, spanDi(seq(k))), r: racconto(X, n).join('; ') + '. ' + spanDi(seq(k)) + ' = <b>' + T.nome(U, n) + '</b>.', vedi: { tema: 'cosa', corre: true } }); return A;
 },
 togli: function (e) {
  var X = matrici(e.X), n = e.n, k = X.length, t = tabella(X, n, '0'), R = T.relazioni(X), Y = T.superflui(X), U = T.base(X), si = seq(k).filter(function (j) { return Y[j]; }), no = seq(k).filter(function (j) { return !Y[j]; }), fig = { tema: 'indip' }, tutto = t.giu.concat(t.su), A = [
   { t: 'Un vettore si può togliere se è combinazione degli altri. Cerca le relazioni: vettori in colonna', r: 'È il sistema omogeneo ' + somma(k) + ' = 0.', tav: stato(t, t.da), vedi: fig }, { t: 'Riduci con Gauss', r: mosse(tutto), tav: { R: t.ridotta, k: k, nomi: t.nomi, passi: tutto, da: t.da }, vedi: fig },
   { t: 'Scrivi le relazioni', chiedi: R.length === 1 ? { forma: 'direzione', att: R[0], coord: seq(k).map(la), etichetta: '(' + seq(k).map(la).join(', ') + ')' } : null, r: R.length ? R.map(function (r) { return '<b>' + T.scriviComb(r) + ' = 0</b>'; }).join(' e ') + '.' : 'Un pivot in ogni colonna: solo λ = 0, i vettori sono indipendenti.', vedi: R.length ? { tema: 'indip', K: R[0], corre: true } : fig },
   { t: 'Chi compare con coefficiente diverso da 0?', r: si.length ? T.elenco(si.map(vn)) + ': ognuno si ricava dagli altri, quindi se ne può togliere <b>' + (si.length === 1 ? 'questo' : 'uno qualsiasi di questi') + '</b> e lo span resta ' + T.nome(U, n) + '.' : 'Nessuno: ogni vettore è indispensabile.', vedi: si.length ? { tema: 'togli', via: si[0], corre: true } : { tema: 'cosa' } }];
  no.forEach(function (j) { var W = T.base(X.filter(function (v, i) { return i !== j; })); A.push({ t: 'E ' + vn(j) + '?', r: 'Non sta in nessuna relazione: senza ' + vn(j) + ' lo span si riduce ' + T.con('a', T.nome(W, n)) + '. <b>Non si può togliere.</b>', vedi: { tema: 'togli', via: j, corre: true } }); }); return A;
 },
 vuoto: function () { return [{ t: 'Quali combinazioni si fanno con nessun vettore?', r: 'Solo quella senza addendi, che per convenzione vale 0.', vedi: { tema: 'cosa', cop: { span: 1 } } }, { t: 'Allora che cos’è ⟨∅⟩?', chiedi: chiediSpan([], 2, '⟨∅⟩'), r: '⟨∅⟩ = <b>{0}</b>: solo l’origine. Non è l’insieme vuoto, perché ogni sottospazio contiene 0.', vedi: { tema: 'cosa' } }]; },
 infinito: function (e) {
  var D = { segmento: ['Il segmento contiene (1, 0): prendi v₁ = (1, 0).', 'Niente di nuovo: ogni punto (x, 0) del segmento è x·v₁.', 'Il segmento finisce in 17, i multipli no: λ può essere qualsiasi numero reale.'], punti: ['Basta v₁ = (1, 0).', 'Niente di nuovo: (2, 0) = 2v₁ e (π, 0) = πv₁.', 'Tutti i multipli di v₁, non solo i tre punti.'],
   cerchio: ['Sul cerchio ci sono v₁ = (1, 0) e v₂ = (0, 1).'], linea1: ['Sulla retta y = 1 ci sono v₁ = (0, 1) e v₂ = (1, 1).'], piano1: ['Sul piano z = 1 ci sono v₁ = (0, 0, 1), v₂ = (1, 0, 1) e v₃ = (0, 1, 1).'], sfera: ['Sulla sfera ci sono v₁ = (1, 0, 0), v₂ = (0, 1, 0) e v₃ = (0, 0, 1).'] }[e.ins], X = matrici(e.X), U = T.base(X), n = e.n, A = [{ t: 'X è infinito: cerca in X pochi vettori che bastano', r: D[0], vedi: { tema: 'cosa', ins: e.ins, cop: { span: 1, v: 0 } } }];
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

/* ---------------------------------------------------------------- domande a caso */
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function uno(a) { return a[Math.floor(Math.random() * a.length)]; }
function mescola(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function rV(n, m) { var v; do { v = seq(n).map(function () { return rnd(-m, m); }); } while (!v.some(Boolean)); return v; }
function piccolo(v, m) { return num(v).every(function (x) { return Math.abs(x) <= m; }); }
function multipli(a, b) { return T.base([a, b]).length < 2; }
/* due vettori non multipli, che nel piano non stanno sugli assi tutti e due */
function coppia(n) { var a, b; do { a = V(rV(n, 3)); b = V(rV(n, 3)); } while (multipli(a, b) || [a, b].every(function (v) { return v.filter(C.isZ).length === n - 1; })); return [a, b]; }
function combina(X, k) { return T.comb(X, k.map(C.Q)); }
/* un vettore λa + μb con λ e μ diversi da 0 e numeri piccoli: {v, k} */
function dentroA(X, m) { var k, v, giri = 0; do { k = [uno([-3, -2, -1, 1, 2, 3]), uno([-3, -2, -1, 1, 2, 3])]; if (giri++ > 200) return null; v = combina(X, k); } while (!piccolo(v, m) || C.isNull(v)); return { v: v, k: k }; }
/* k vettori di Rⁿ diversi, non nulli, di rango r e con numeri piccoli */
function famiglia(n, k, r) {
 var X, B0, i, giri; for (;;) {
  B0 = []; while (B0.length < r) { var v = V(rV(n, r === 1 ? 2 : 3)); if (!T.dentro(T.base(B0), v)) B0.push(v); } X = B0.slice(); giri = 0;
  while (X.length < k && giri++ < 200) { v = combina(B0, B0.map(function () { return rnd(-2, 2); })); if (!C.isNull(v) && piccolo(v, 4) && !X.some(function (w) { return C.veq(v, w); })) X.push(v); } if (X.length === k) return mescola(X);
 }
}
var TIPI = [['cosa', 'che cosa generano'], ['eq', 'l’equazione dello span'], ['w', 'w sta nello span?'], ['coef', 'i coefficienti di w'], ['indip', 'dipendenti o no'], ['relaz', 'trovare una relazione'], ['togli', 'chi è indispensabile']];
function prova0(E, X) { return X.map(function (v, j) { return 'per ' + vn(j) + ' viene ' + B.esteso(E, v) + ' = 0'; }).join(', '); }
function domanda(tipo) {
 var d = { tipo: tipo, n: 3, vedi: { tema: 'cosa', cop: { span: 1 } }, dopo: { tema: 'cosa', corre: true } }, X, U, S, n, c, k, w, R, x; function chiudi(o) { d.X = X; return unisci(d, o); }
 if (tipo === 'cosa') {
  n = d.n = Math.random() < 0.3 ? 2 : 3; var r = n === 2 ? uno([1, 2]) : uno([1, 2, 2, 3]); X = famiglia(n, r === 1 ? 2 : n === 3 && r === 3 ? 3 : uno([r, r + 1]), r); U = T.base(X); S = spanDi(seq(X.length));
  return chiudi({ tool: 'sspan', testo: detti(X) + '. Che cos’è ' + S + '?', opz: T.TIPI[n], ok: r, spiega: racconto(X, n).join('; ') + '. ' + S + ' = ' + T.nome(U, n) + '.' });
 }
 if (tipo === 'eq') {
  n = d.n = Math.random() < 0.25 ? 2 : 3; X = n === 2 ? [V([uno([-3, -2, -1, 1, 2, 3]), uno([-3, -2, -1, 1, 2, 3])])] : coppia(3); U = T.base(X); S = spanDi(seq(X.length)); var E = T.equazioni(U, n)[0], t = tabella(X, n, 'xyz'); if (!piccolo(E, 5)) return domanda(tipo);
  return chiudi({ tool: 'sspan', testo: detti(X) + '. Scrivi l’equazione di ' + S + '.', forma: 'testo', uguale: false, etichetta: S + ':', esempio: n === 2 ? 'y = 2x' : 'x + 2y − z = 0', att: function (s) { return T.leggi(s, U, n); }, sol: T.nome(U, n), spiega: 'Gauss con le lettere a destra (' + mosse(t.giu) + ') lascia una riga senza pivot: ' + T.eq(E) + '. Prova: ' + prova0(E, X) + '.' });
 }
 if (tipo === 'w') {
  var si = Math.random() < 0.5; do { X = coppia(3); c = dentroA(X, 6); } while (!c); w = c.v; if (!si) do { x = rnd(0, 2); w = c.v.map(function (y, i) { return i === x ? C.add(y, C.Q(uno([-2, -1, 1, 2]))) : y; }); } while (T.dentro(T.base(X), w)); U = T.base(X); E = T.equazioni(U, 3)[0];
  return chiudi({ tool: 'sappart', w: w, K: si ? c.k.map(C.Q) : null, vedi: { tema: 'w', cop: { p: 1, span: 1 } }, dopo: si ? { tema: 'w', corre: true } : { tema: 'w', cop: { p: 1 } }, testo: detti(X) + '. w = ' + fv(w) + ' sta in ⟨v₁, v₂⟩?', opz: ['sì', 'no'], ok: si ? 0 : 1, spiega: si ? 'w = ' + T.scriviComb(c.k.map(C.Q)) + '. Si trova risolvendo λ₁v₁ + λ₂v₂ = w.' : 'Il sistema λ₁v₁ + λ₂v₂ = w è impossibile. Lo span è il piano ' + T.eq(E) + ', mentre in w il primo membro vale ' + fq(C.dot(E, w)) + '.' });
 }
 if (tipo === 'coef') {
  n = d.n = Math.random() < 0.5 ? 2 : 3; do { X = coppia(n); c = dentroA(X, n === 2 ? 7 : 6); } while (!c || c.k[0] === 1 && c.k[1] === 1); w = c.v; k = c.k.map(C.Q);
  return chiudi({ tool: 'sappart', w: w, K: k, vedi: { tema: 'w', cop: { p: 1 } }, dopo: { tema: 'w', corre: true }, testo: detti(X) + '. w = ' + fv(w) + ' sta in ⟨v₁, v₂⟩: con quali coefficienti w = λ₁v₁ + λ₂v₂?', forma: 'vettore', att: k, coord: ['λ₁', 'λ₂'], etichetta: '(λ₁, λ₂)', spiega: 'Le equazioni sono ' + T.elenco(seq(n).map(function (i) { return B.comb([[X[0][i], 'λ₁'], [X[1][i], 'λ₂']]) + ' = ' + fq(w[i]); })) + '. Quindi w = ' + T.scriviComb(k) + '.' });
 }
 if (tipo === 'indip') {
  n = d.n = Math.random() < 0.2 ? 2 : 3; x = n === 2 ? 2 : uno([0, 0, 1, 2]); // 0 indipendenti, 1 due multipli, 2 dipendenti senza multipli
  do { X = x === 0 ? famiglia(3, 3, 3) : x === 1 ? conMultipli() : famiglia(n, 3, 2); } while (x === 2 && coppie(X).length); R = T.relazioni(X)[0]; var cp = coppie(X)[0];
  return chiudi({ tool: 'sindip', K: x ? R : null, dopo: x ? { tema: 'indip', corre: true } : { tema: 'cosa', corre: true }, testo: 'In ' + T.rn(n) + ': ' + detti(X) + '. Come sono?', opz: ['indipendenti', 'dipendenti: due sono multipli', 'dipendenti, ma due qualsiasi non sono multipli'], ok: x, spiega: x === 0 ? 'Con i vettori in colonna Gauss dà 3 pivot su 3 colonne: l’unica soluzione è λ₁ = λ₂ = λ₃ = 0.' : (x === 1 ? vn(cp[1]) + ' = ' + T.scriviComb([rapporto(X[cp[0]], X[cp[1]])], [vn(cp[0])]) + ', quindi ' : n === 2 ? 'Tre vettori di R² sono sempre dipendenti: 2 righe, al più 2 pivot. Qui ' : 'Gauss dà 2 pivot su 3 colonne. ') + T.scriviComb(R) + ' = 0.' });
 }
 if (tipo === 'relaz') {
  n = d.n = Math.random() < 0.3 ? 2 : 3; do { X = famiglia(n, 3, 2); } while (coppie(X).length || !piccolo(T.relazioni(X)[0], 4)); R = T.relazioni(X)[0]; k = R.slice(); k.nullo = 'con tutti 0 non è una relazione che dice qualcosa';
  return chiudi({ tool: 'srel', K: R, vedi: { tema: 'indip', cop: { p: 1 } }, dopo: { tema: 'indip', corre: true }, testo: detti(X) + ' sono dipendenti. Trova λ₁, λ₂, λ₃ non tutti nulli con λ₁v₁ + λ₂v₂ + λ₃v₃ = 0.', forma: 'direzione', att: k, coord: ['λ₁', 'λ₂', 'λ₃'], etichetta: '(λ₁, λ₂, λ₃)', spiega: 'Con i vettori in colonna Gauss lascia una variabile libera: ' + T.scriviComb(R) + ' = 0. Va bene anche ogni multiplo non nullo.' });
 }
 /* togli: chi non si può togliere? */
 x = uno([0, 1, 1, 1, 2]); X = x === 0 ? famiglia(3, 3, 3) : x === 1 ? conMultipli() : null; if (!X) do { X = famiglia(3, 3, 2); } while (coppie(X).length); var Y = T.superflui(X), fissi = seq(3).filter(function (j) { return !Y[j]; }), via = x === 2 ? rnd(0, 2) : fissi[0]; U = T.base(X); R = T.relazioni(X)[0];
 return chiudi({ tool: 'stogli', via: via, vedi: { tema: 'cosa', cop: { span: 1 } }, dopo: { tema: 'togli', corre: true }, testo: detti(X) + '. Quali vettori sono indispensabili, cioè senza di loro lo span diventa più piccolo?', opz: ['solo v₁', 'solo v₂', 'solo v₃', 'tutti e tre', 'nessuno: se ne può togliere uno qualsiasi'], ok: x === 0 ? 3 : x === 2 ? 4 : fissi[0],
  spiega: x === 0 ? 'Sono indipendenti: nessuno è combinazione degli altri. Per esempio senza ' + vn(via) + ' resta ' + T.nome(T.base(X.filter(function (v, j) { return j !== via; })), 3) + '.' : 'C’è la relazione ' + T.scriviComb(R) + ' = 0: ogni vettore che ci compare si ricava dagli altri. ' + (x === 2 ? 'Ci compaiono tutti, quindi se ne toglie uno qualsiasi e resta ' + T.nome(U, 3) + '.' : 'Invece ' + vn(fissi[0]) + ' non ci compare: senza ' + vn(fissi[0]) + ' lo span si riduce ' + T.con('a', T.nome(T.base(X.filter(function (v, j) { return j !== fissi[0]; })), 3)) + '.') });
}
/* coppie di vettori multipli tra loro; rapporto: b = k·a */
function coppie(X) { var P = []; X.forEach(function (a, i) { X.slice(i + 1).forEach(function (b, j) { if (multipli(a, b)) P.push([i, i + 1 + j]); }); }); return P; }
function rapporto(a, b) { var i = a.findIndex(function (x) { return !C.isZ(x); }); return C.div(b[i], a[i]); }
/* due multipli e un terzo fuori dalla loro retta */
function conMultipli() { var a, b, k; do { a = V(rV(3, 2)); b = V(rV(3, 3)); } while (multipli(a, b)); do { k = uno([-3, -2, -1, 2, 3]); } while (!piccolo(C.vscale(C.Q(k), a), 6)); return mescola([a, C.vscale(C.Q(k), a), b]); }

/* ---------------------------------------------------------------- sfide */
/* mano: vettori che si possono spostare; prova(q) → [riuscita, che cosa manca]; vai: dove porta "Mostra" */
var SFIDE = [
 { nome: '1 · Arriva in w', tool: 'sappart', n: 2, tema: 'w', X: [[2, 1], [-1, 1]], w: [4, -1], testo: 'I due vettori sono fissi. Scegli λ₁ e λ₂ in modo che p arrivi proprio in w = (4, −1).', aiuto: 'Seconda coordinata: λ₁ + λ₂ = −1. Prima coordinata: 2λ₁ − λ₂ = 4. Somma le due equazioni.', spiega: 'w = v₁ − 2v₂. I due vettori non sono multipli, quindi i coefficienti sono solo questi.', vai: { lam: [1, -2] }, prova: function (q) { var p = T.comb(matrici(q.X), q.K); return C.veq(p, V([4, -1])) ? [true] : [false, 'Per ora p = ' + fv(p) + '.']; } },
 { nome: '2 · Scegli il piano', tool: 'sspan', n: 3, tema: 'cosa', X: [[1, 0, 1], [0, 1, -1]], mano: [1], meta: [[1, 0, 1], [0, 1, 1]], testo: 'v₁ è fisso. Sposta v₂ finché lo span è il piano bianco, x + y − z = 0.', aiuto: 'v₂ deve stare nel piano (la terza coordinata è la somma delle prime due) e non essere multiplo di v₁.', spiega: 'Basta un qualsiasi vettore del piano non multiplo di v₁, per esempio (0, 1, 1): due vettori indipendenti di un piano lo generano.', vai: { X: [[1, 0, 1], [0, 1, 1]] }, prova: function (q) { var U = T.base(matrici(q.X)); return U.length < 2 ? [false, 'Lo span adesso è solo una retta: v₂ è nullo o multiplo di v₁.'] : T.uguali(U, T.base([[1, 0, 1], [0, 1, 1]].map(V))) ? [true] : [false, 'Lo span adesso è ' + T.nome(U, 3) + '.']; } },
 { nome: '3 · Rendili dipendenti', tool: 'sindip', n: 3, tema: 'cosa', X: [[1, 0, 1], [0, 1, 1], [1, 1, -1]], mano: [2], f: 2, testo: 'Sposta v₃ in modo che v₁, v₂, v₃ siano dipendenti. Ma v₃ non deve essere 0, né multiplo di v₁ o di v₂.', aiuto: 'v₃ deve stare nel piano di v₁ e v₂, per esempio la loro somma.', spiega: 'Una scelta è v₃ = v₁ + v₂ = (1, 1, 2). Tre vettori possono essere dipendenti anche se due qualsiasi non sono multipli.', vai: { X: [[1, 0, 1], [0, 1, 1], [1, 1, 2]] }, prova: function (q) { var X = matrici(q.X), v = X[2]; return C.isNull(v) ? [false, 'v₃ = 0 non vale.'] : multipli(X[0], v) ? [false, 'v₃ è un multiplo di v₁.'] : multipli(X[1], v) ? [false, 'v₃ è un multiplo di v₂.'] : T.dentro(T.base(X.slice(0, 2)), v) ? [true] : [false, 'v₃ è fuori dal piano di v₁ e v₂: sono ancora indipendenti.']; } },
 { nome: '4 · Chiudi il giro', tool: 'srel', n: 3, tema: 'indip', X: [[1, 1, 0], [0, 1, 1], [1, -1, -2]], testo: 'I tre vettori sono dipendenti. Trova λ non tutti nulli che riportano il percorso in 0.', aiuto: 'Prima coordinata: λ₁ + λ₃ = 0. Terza: λ₂ − 2λ₃ = 0. Scegli λ₃ e ricava gli altri.', spiega: 'v₁ − 2v₂ − v₃ = 0, oppure un suo multiplo: è la relazione che li lega.', vai: { lam: [1, -2, -1] }, prova: function (q) { var p = T.comb(matrici(q.X), q.K); return q.K.every(C.isZ) ? [false, 'Con tutti i λ a 0 non ti sei mosso: serve almeno un λ diverso da 0.'] : C.isNull(p) ? [true] : [false, 'Il percorso arriva in ' + fv(p) + ', non in 0.']; } },
 { nome: '5 · Riempi lo spazio', tool: 'sspan', n: 3, tema: 'cosa', X: [[1, 1, 1], [0, 0, 1], [1, 1, 0]], mano: [2], testo: 'I tre vettori stanno nel piano x = y. Sposta v₃, tenendolo nel piano z = 0, in modo che generino tutto R³.', aiuto: 'v₃ deve uscire dal piano x = y: la prima e la seconda coordinata devono essere diverse.', spiega: 'Per esempio (0, 1, 0): sta in z = 0 ma non in x = y, quindi aggiunge la direzione che mancava.', vai: { X: [[1, 1, 1], [0, 0, 1], [0, 1, 0]] }, prova: function (q) { var X = matrici(q.X); return !C.isZ(X[2][2]) ? [false, 'v₃ non sta nel piano z = 0: la terza coordinata deve essere 0.'] : T.base(X).length === 3 ? [true] : [false, 'Generano ancora solo ' + T.nome(T.base(X), 3) + '.']; } },
 { nome: '6 · Togli quello sbagliato', tool: 'stogli', n: 3, tema: 'togli', X: [[1, 0, 1], [1, 0, 0], [0, 1, 1], [1, 1, 2]], scegli: true, testo: 'Questi quattro vettori generano R³. Togline uno in modo che gli altri tre non lo generino più.', aiuto: 'Cerca la relazione: v₄ = v₁ + v₃. Quale vettore non compare?', spiega: 'v₁, v₃ e v₄ stanno tutti nel piano x + y − z = 0. Solo v₂ ne esce, quindi è indispensabile.', vai: { via: 1 }, prova: function (q) { var X = matrici(q.X); if (q.via < 0) return [false, 'Scegli prima un vettore da togliere.']; return T.superflui(X)[q.via] ? [false, 'Senza ' + vn(q.via) + ' gli altri tre generano ancora R³.'] : [true]; } },
 { nome: '7 · Un piano su misura', tool: 'sspan', n: 3, tema: 'cosa', X: [[1, 0, 0], [0, 1, 0]], mano: [0, 1], meta: [[1, 0, 1], [0, 1, 1]], testo: 'Trova due vettori che generano il piano x + y − z = 0, senza nessuna coordinata uguale a 0.', aiuto: 'Scegli x e y come vuoi (diversi da 0 e con somma diversa da 0) e metti z = x + y.', spiega: 'Per esempio (1, 1, 2) e (2, −1, 1). Lo stesso piano ha infinite coppie di generatori.', vai: { X: [[1, 1, 2], [2, -1, 1]] }, prova: function (q) { var X = matrici(q.X), U = T.base(X); return X.some(function (v) { return v.some(C.isZ); }) ? [false, 'C’è ancora una coordinata uguale a 0.'] : U.length < 2 ? [false, 'I due vettori sono multipli: generano solo una retta.'] : T.uguali(U, T.base([[1, 0, 1], [0, 1, 1]].map(V))) ? [true] : [false, 'Lo span adesso è ' + T.nome(U, 3) + '.']; } }
];
var TEMI = [['cosa', 'Che cosa generano'], ['w', 'w sta nello span?'], ['indip', 'Sono indipendenti?'], ['togli', 'Chi si può togliere?']];
var DICE = {
 cosa: 'Lo span contiene tutte le combinazioni λ₁v₁ + λ₂v₂ + …: cresce solo quando arriva un vettore che non c’era già.', w: 'Scegli i coefficienti: il percorso λ₁v₁, poi λ₂v₂… arriva in p. w sta nello span se p riesce a raggiungerlo.',
 indip: 'Sono dipendenti se si parte da 0 e ci si torna con λ non tutti nulli. Se si torna in 0 solo restando fermi, sono indipendenti.', togli: 'Un vettore si può togliere se è combinazione degli altri: lo span resta uguale.'
};

/* ================================================================ interfaccia */
/* a + bx + cx²: come si chiama un vettore quando le coordinate sono i coefficienti di un polinomio */
function polinomio(v) { return B.comb([[v[0], ''], [v[1], 'x'], [v[2], 'x²']]); }
var CSS = '.alg-tr.alg-ts{min-height:58px}.alg-tr.alg-ts .alg-esi{flex:1 1 auto;max-width:none;flex-flow:row wrap;align-items:center;justify-content:center;gap:0 12px;text-align:center}.alg-tr.alg-ts .alg-tag{margin:0;min-height:0;order:1}.alg-ts .r1{font-size:1.08rem}.alg-ts .r2{color:var(--mu);flex:1 1 100%;order:2;min-height:1.45em}.alg-tr.alg-tm{min-height:0;align-items:center}.alg-tr.alg-tm .alg-esi{flex:0 1 230px;text-align:left}.alg-tm .r1{min-height:2.9em;display:flex;align-items:center}' +
 '.alg-lam{display:grid;grid-template-columns:repeat(auto-fit,minmax(168px,1fr));gap:0 20px;margin:6px 0 0}.alg-lam .lb-cur{grid-template-columns:auto minmax(70px,1fr) auto;margin:0}.alg-lam .lb-cur label{min-width:0;font-weight:700}.alg-lam .lb-cur .v{min-width:44px}.alg-vet .alg-ca{margin:4px 0}.alg-vet .r>.nm{min-width:32px}.alg-vet .r>.lb-b{margin-left:auto;padding:4px 11px}' +
 '@media(max-width:700px){.alg-tr.alg-ts .alg-esi{min-height:104px;align-content:center}.alg-tr.alg-ts .alg-tag{order:3}.alg-ts .r1{flex:1 1 100%}.alg-ts .r2{min-height:0}.alg-tr.alg-tm .alg-esi{min-height:0;flex:1 1 100%;text-align:center;align-items:center}.alg-tm .r1{min-height:1.6em}.alg-lam{grid-template-columns:1fr 1fr;gap:0 14px}.alg-lam .lb-cur input[type=range]{grid-column:auto;grid-row:auto;height:44px}.alg-lam .lb-cur .v{min-width:36px}.alg-vet .alg-ca input{width:50px}}';
function stile() { var D = g.document; if (D && !D.getElementById('algspancss')) { var s = D.createElement('style'); s.id = 'algspancss'; s.textContent = CSS; D.head.appendChild(s); } }

function mount(el, esito, dati) {
 B.stile(); stile(); var h = L.h;
 var st = { modo: 'esplora', n: 3, X: { 2: matrici(esempio('d2').X), 3: matrici(esempio('due').X) }, w: { 2: V(esempio('d2').w), 3: V(esempio('due').w) }, es: { 2: 'd2', 3: 'due' }, tema: 'cosa', via: 1, punti: false, eg: 'S8.2a', parte: 'cosa', q: null, corre: false, sf: null, vinta: false, E0: 0 }, ric = [], quiz, sfide, C1 = {}, LC = [], play, cur, tav, spec = null, cat = null, coperta = false, altezza = 0;
 var b = B.banco(el, { intro: 'Uno span è tutto quello che si raggiunge sommando multipli dei vettori dati. Trascina i vettori e guarda quando diventa una retta, un piano o tutto lo spazio.', modi: ['esplora', 'Guidato', 'prevedi', 'sfida'], modo: 'esplora', onModo: modo });
 var palco = h('div', { class: 'alg-pal' }), dice = h('div', { class: 'alg-esi' }), alto = h('div', { class: 'alg-alto alg-tr alg-ts' }, [palco, dice]), fig = h('div', { class: 'alg-figk' }), sotto = h('div', { class: 'alg-cmk' }), rivedi = L.pulsante('▶ Rivedi le mosse', function () { tavolo(PS ? PS.ora() : 0, true); }), PS = null; b.sx.appendChild(alto); b.sx.appendChild(fig);
 var posto = h('div', { style: 'display:contents' }), info = h('div'), boxP = h('div'); b.sotto.appendChild(posto);

 /* ----- figura ----- */
 function riserva() { return B.riserva(b, alto.parentNode === b.sx ? alto : { offsetHeight: 0 }, sotto); }
 function scena(nome, file, n) { function se(f, no) { return function () { return st.q && st.q.n === n ? f() : no; }; } return { nome: nome, file: file, E: n === 2 ? 4 : 3, oggetti: se(oggetti, []), maniglie: se(maniglie, []), descrivi: se(descrivi, ''), legenda: se(legenda, []), riserva: riserva, quota: 0.36, tocco: function () { alto.style.minHeight = alto.offsetHeight + 'px'; }, fine: allarga, clic: n === 2 ? clic : null }; }
 var S = { 3: S3.vista(scena('Lo span nello spazio', 'span_3d', 3)), 2: P2.vista(scena('Lo span nel piano', 'span_2d', 2)) };
 [S[3].el, S[2].el, sotto, S[3].leg, S[2].leg].forEach(function (e) { fig.appendChild(e); });
 function ora() { return S[st.q ? st.q.n : 2]; }
 function oggetti() { var q = st.q; q.E = ora().E; q.R = ora().R; return figura(q); }
 function maniglie() {
  var q = st.q, lim = Math.max(3, Math.floor(ora().E)); if (st.corre) return []; var M = (q.mano || []).map(function (j) { return { id: 'v' + j, nome: 'punta di ' + vn(j), p: num(q.X[j]), passo: 1, lim: lim, metti: function (p) { muovi(j, V(p)); } }; });
  if (q.manoW) M.push({ id: 'w', nome: 'w', p: num(q.w), passo: 1, lim: lim, metti: function (p) { muovi('w', V(p)); } }); return M;
 }
 function clic(p) { if (!st.q.manoW) return; var E = ora().E; muovi('w', V(p.map(function (x) { return Math.max(-Math.floor(E), Math.min(Math.floor(E), Math.round(x))); }))); allarga(); }
 function allarga() { alto.style.minHeight = ''; if (!st.q) return; var E = grandezza(st.q); if (E > ora().E) ora().spazio(E); misura(); }
 function inquadra(subito) {
  var q = st.q; if (!q) return; var V0 = ora(), D = [], M = [], P = q.X.map(num), U = T.base(q.X).map(num); V0.spazio(st.E0 || grandezza(q), null, subito); if (q.n === 2) return; q.X.forEach(function (v) { if (!C.isNull(v)) D.push(num(v)); }); if (U.length === 2) M.push(S3.vet(U[0], U[1]));
  if (q.tema === 'togli' && q.via >= 0) { var W = T.base(q.X.filter(function (v, j) { return j !== q.via; })).map(num); if (W.length === 2 && U.length === 3) M.push(S3.vet(W[0], W[1])); } if (q.meta && q.meta.length === 2) M.push(S3.vet(num(q.meta[0]), num(q.meta[1]))); if (q.tema === 'w') P.push(num(q.w)); if (lambda(q) && !q.cop.p) T.percorso(q.X, q.arrivo || q.lam).forEach(function (s) { P.push(s.b); }); V0.inquadra(D, M, P, subito);
 }
 function misura() { var r = riserva(); if (r !== altezza) { altezza = r; ora().misura(); } ora().ridisegna(); }

 /* ----- ▶ e cursori sotto la figura ----- */
 function lambda(q) { return q.tema === 'w' || q.tema === 'indip'; }
 /* dove porta ▶: i coefficienti di w (null se è fuori), una relazione, oppure tutti 0 */
 function meta(q) { if (q.tema === 'indip') return T.relazioni(q.X)[0] || zeri(q.X.length); var s = T.inSpan(q.X, q.w); return s.dentro ? s.k : null; }
 function comandi() {
  sotto.innerHTML = ''; LC = []; cur = null; play = null; var q = st.q, M = st.modo; if (!q || M === 'prevedi' && !(st.d && st.d.chiusa) || q.tema === 'togli' && q.via < 0) return; var k = q.X.length, t = q.tema;
  if (!(M === 'sfida' && !st.vinta && lambda(q))) play = L.pulsante('', function () { if (st.corre) ferma(); else if (lambda(q)) versoK(meta(q)); else corri(); }, { classe: 'pri' });
  if (lambda(q)) {
   var box = h('div', { class: 'alg-lam' }); if (M !== 'Guidato') q.X.forEach(function (v, j) { var c = L.cursore({ nome: la(j), min: -3, max: 3, passo: 0.5, val: q.lam[j], testo: function (x) { return st.q.K ? fq(st.q.K[j]) : String(Math.round(x * 10) / 10).replace('.', ',').replace('-', '−'); }, onch: function (x) { ferma(); var K = q.K.slice(); K[j] = C.q(Math.round(x * 2), 2); coeff(K); allarga(); } }); c.el.querySelector('label').style.color = CC[j]; LC.push(c); box.appendChild(c.el); });
   if (LC.length) { limiti(); sotto.appendChild(box); } if (play) sotto.appendChild(h('div', { class: 'lb-riga', style: 'justify-content:center;margin:4px 0 0' }, [play]));
  } else { cur = L.cursore({ nome: t === 'togli' ? 'Con o senza ' + vn(q.via) : 'Vettori già usati', min: t === 'togli' ? k - 1 : 0, max: k, passo: 0.02, val: q.f, testo: function (x) { return quale(x); }, onch: function (x) { ferma(); q.f = x; testata(); bottone(); ora().ridisegna(); } }); sotto.appendChild(h('div', { class: 'alg-via' }, [play, cur.el])); }
  bottone();
 }
 function quale(x) { var q = st.q, a = conta({ X: q.X, f: x }), v = vn(q.via); return q.tema === 'togli' ? (a.r ? 'si toglie ' + v : a.i === q.X.length ? 'con ' + v : 'senza ' + v) : a.r ? 'entra ' + vn(a.i) : a.i ? a.i + ' su ' + q.X.length : 'nessuno'; }
 function limiti() { var q = st.q, m = Math.max(3, Math.ceil(Math.max.apply(null, q.lam.concat(q.arrivo || []).map(Math.abs)) - 1e-9)); LC.forEach(function (c) { c.limiti(-m, m); }); }
 function bottone() {
  if (!play) return; var q = st.q, t = q.tema; play.style.visibility = t === 'w' && !T.dentro(T.base(q.X), q.w) ? 'hidden' : ''; play.classList.toggle('pri', !st.corre); play.textContent = st.corre ? '⏸ Ferma' : t === 'cosa' ? (q.f > 0 && q.f < q.X.length ? '▶ Continua' : '▶ Uno alla volta') : t === 'togli' ? (q.f < q.X.length && q.f > q.X.length - 1 ? '▶ Continua' : '▶ Togli ' + vn(q.via)) : t === 'w' ? '▶ Porta p in w' : T.relazioni(q.X).length ? '▶ Chiudi il giro' : '▶ Torna in 0';
 }
 function ferma() { if (!st.corre) return; st.corre = false; [2, 3].forEach(function (k) { S[k].togli('via'); }); var q = st.q; if (q && !q.K) coeff(q.lam.map(function (x) { return C.q(Math.round(x * 10), 10); })); bottone(); }
 function finisci() { for (var i = 0; st.corre && i < 9; i++) ora().finisci(); }
 function coeff(K) { var q = st.q; q.K = K; q.lam = num(K); limiti(); LC.forEach(function (c, j) { c.metti(q.lam[j]); }); testata(); scritte(); ora().ridisegna(); }
 /* un coefficiente dopo l'altro, fino a K */
 function versoK(K, daZero) {
  ferma(); var q = st.q, uguali = q.K && q.K.every(function (x, i) { return C.eq(x, K[i]); }), z = num(K), a = daZero || uguali ? zeriN(q.X.length) : q.lam.slice(), chi = seq(z.length).filter(function (i) { return Math.abs(z[i] - a[i]) > 1e-9; }); q.arrivo = z; q.K = null; q.lam = a; limiti(); var E = grandezza(q); if (E > ora().E) ora().spazio(E); st.corre = true;
  ora().anima(0.5 + 1.1 * chi.length, function (e) { q.lam = z.map(function (x, i) { var p = chi.indexOf(i); return p < 0 ? x : a[i] + (x - a[i]) * Math.max(0, Math.min(1, e * chi.length - p)); }); LC.forEach(function (c, j) { c.metti(q.lam[j]); }); testata(); }, function () { st.corre = false; coeff(K); bottone(); L.annuncia(nudo(titolo(q).slice(0, 2).join('. '))); }, 'via'); testata(); scritte(); bottone();
 }
 function zeriN(k) { return seq(k).map(function () { return 0; }); }
 function mettiF(f) { var q = st.q, p = conta(q); q.f = f; var a = conta(q); if (cur) cur.metti(f); if (a.i !== p.i || !a.r !== !p.r) testata(); }
 function corri(da) {
  ferma(); var q = st.q, k = q.X.length, giu = q.tema === 'togli'; if (da !== undefined) q.f = da; else if (giu ? q.f <= k - 1 : q.f >= k) q.f = giu ? k : 0; st.corre = true; testata(); bottone();
  function fine() { st.corre = false; bottone(); testata(); L.annuncia(nudo(titolo(st.q).slice(0, 2).join('. '))); }
  if (giu) { var a = q.f; ora().anima(Math.max(0.3, 1.9 * (a - k + 1)), function (e) { mettiF(a + (k - 1 - a) * e); }, fine, 'via'); return; }
  (function uno1() { var a = q.f, i = Math.floor(a + 1e-9); ora().anima(Math.max(0.3, 1.8 * (i + 1 - a)), function (e) { mettiF(a + (i + 1 - a) * e); }, function () { mettiF(i + 1); if (i + 1 < k) uno1(); else fine(); }, 'via'); })();
 }

 /* ----- che cosa si vede ----- */
 function carica(q) { ferma(); [2, 3].forEach(function (k) { S[k].togli('sfida'); }); if (q) { var k = q.X.length; q.cop = q.cop || {}; if (q.f === undefined) q.f = k; if (q.via === undefined) q.via = -1; if (!q.K && !q.lam) { q.K = seq(k).map(function () { return C.ONE; }); } if (q.K) q.lam = num(q.K); S[3].nomi = q.pol ? ['1', 'x', 'x²'] : null; } st.q = q; comandi(); }
 function libera() { var n = st.n, X = st.X[n], t = st.tema; st.E0 = 0; st.via = Math.min(st.via, X.length - 1); carica({ n: n, X: X, tema: t, w: st.w[n], via: t === 'togli' ? st.via : -1, f: t === 'togli' ? X.length - 1 : X.length, mano: seq(X.length), manoW: t === 'w', punti: st.punti }); }
 function muovi(j, v) {
  var q = st.q, E = st.modo === 'esplora'; q.arrivo = null; if (j === 'w') { q.w = v; if (E) st.w[q.n] = v; if (C1.w) C1.w.metti(v); } else { q.X = q.X.map(function (x, i) { return i === j ? v : x; }); if (E) { st.X[q.n] = q.X; if (st.es[q.n] !== 'mia') { st.es[q.n] = 'mia'; if (C1.menu) C1.menu.metti('mia'); } } if (C1.v && C1.v[j]) C1.v[j].metti(v); }
  bottone(); testata(); scritte(); ora().ridisegna();
 }
 function tutto() { var q = st.q; [2, 3].forEach(function (k) { S[k].el.style.display = S[k].leg.style.display = q && k === q.n ? '' : 'none'; }); sotto.style.display = q ? '' : 'none'; testata(); scritte(); misura(); }
 function testata() {
  var G = st.modo === 'Guidato'; alto.classList.toggle('alg-ts', !G); alto.classList.toggle('alg-tm', G); if (G) return; palco.style.display = 'none'; if (!st.q) return; var r = titolo(st.q);
  dice.innerHTML = '<div class="r1">' + r[0] + '</div><div class="r2">' + r[1] + '</div>' + (r[2].length ? '<ul class="alg-tag" aria-label="Proprietà">' + r[2].map(function (t) { return '<li class="' + t[0] + '">' + t[1] + '</li>'; }).join('') + '</ul>' : '');
 }
 function legenda() {
  var q = st.q, c = q.cop, R = [], n = q.n, t = q.tema, tipi = ['punto', 'retta', n === 2 ? 'piano' : 'piano', 'piano'], U = T.base(t === 'cosa' ? q.X.slice(0, conta(q).i) : t === 'togli' && q.via >= 0 && q.f <= q.X.length - 1 ? q.X.filter(function (v, j) { return j !== q.via; }) : q.X); if (q.ins) R.push([ROSA, q.ins === 'punti' ? 'punto' : q.ins === 'piano1' || q.ins === 'sfera' ? 'piano' : 'retta', NOMI_INS[q.ins]]);
  if (!c.v) q.X.forEach(function (v, j) { R.push([CC[j], 'retta', vn(j) + ' = ' + (q.pol ? polinomio(v) : fvh(v))]); }); if (!c.span) R.push([VERDE, tipi[U.length], 'span']); if (t === 'w') { R.push([BIANCO, 'retta', 'w = ' + fvh(q.w)]); if (!c.p) R.push([ORO, 'punto', 'p']); } if (q.punti && t === 'cosa' && U.length && U.length < 3) R.push([VERDE, 'punto', 'combinazioni con λ interi']); if (q.meta) R.push([BIANCO, 'piano', 'obiettivo']); return R;
 }
 function descrivi() { var q = st.q, r = titolo(q); return (q.ins ? NOMI_INS[q.ins] + '. ' : '') + (q.cop.v ? '' : detti(q.X) + '. ') + (q.tema === 'w' ? 'w = ' + fv(q.w) + '. ' : '') + nudo(r.slice(0, 2).filter(Boolean).join('. ')) + (/[.?]$/.test(nudo(r[1] || r[0])) ? '' : '.'); }
 /* i conti accanto alla figura, in Esplora */
 function scritte() {
  if (st.modo !== 'esplora' || !st.q) return; var q = st.q, X = q.X, n = q.n, t = q.tema, R = [], nota = '', U = T.base(X), k = X.length;
  if (t === 'cosa') { R = fatti(X, n).map(function (s, j) { return [vn(j), s]; }); nota = quanti(U.length, k) + ' quando si riduce la matrice con i vettori in colonna.'; }
  if (t === 'w') { var p = q.K && T.comb(X, q.K); R = [['p', p ? fvh(p) : '…'], ['w − p', p ? fvh(q.w.map(function (x, i) { return C.sub(x, p[i]); })) : '…'], ['w sta nello span?', T.dentro(U, q.w) ? 'sì, w = ' + T.scriviComb(meta(q)) : 'no']]; }
  if (t === 'indip') { R = [['relazione', T.relazioni(X).length ? relazione(X) : 'nessuna, oltre a quella con tutti i λ = 0'], ['Gauss', quanti(U.length, k)]]; if (k > n) nota = k + ' vettori di ' + T.rn(n) + ': più di ' + n + ', quindi sempre dipendenti.'; }
  if (t === 'togli') R = X.map(function (v, j) { var W = T.base(X.filter(function (x, i) { return i !== j; })); return ['senza ' + vn(j), (W.length === U.length ? 'uguale: ' : 'più piccolo: ') + T.nome(W, n)]; });
  info.innerHTML = B.dati(R) + (nota ? '<p class="lb-nt">' + nota + '</p>' : '');
 }

 /* ----- pannelli ----- */
 function dove() { return L.scelta({ nome: 'Dimensione', riga: true, opzioni: [[2, 'piano R²'], [3, 'spazio R³']], val: st.n, onch: function (n) { st.n = +n; pannello(); if (st.modo === 'Guidato') return; libera(); tutto(); inquadra(); } }).el; }
 function menuEsempi() {
  var n = st.n; C1.menu = L.menu({ nome: 'Esempio', opzioni: ESEMPI.filter(function (e) { return e.n === n; }).map(function (e) { return [e.id, e.nome]; }).concat([['mia', 'i miei vettori']]), val: st.es[n], onch: function (id) { st.es[n] = id; if (id === 'mia') return; var e = esempio(id); st.X[n] = matrici(e.X); st.w[n] = V(e.w); pannello(); if (st.modo === 'Guidato') return; libera(); tutto(); inquadra(); if (st.tema === 'cosa') corri(0); } }); return C1.menu.el;
 }
 function cambiati(X) { var n = st.n; st.X[n] = X; st.es[n] = 'mia'; pannello(); if (st.modo === 'Guidato') return; libera(); tutto(); allarga(); inquadra(); }
 function numeri(chi) {
  var n = st.n, G = st.modo === 'Guidato', X = st.modo === 'sfida' ? st.q.X : st.X[n], libero = st.modo !== 'sfida', box = h('div', { class: 'alg-vet' }); C1.v = [];
  X.forEach(function (v, j) { if (chi && chi.indexOf(j) < 0) return; C1.v[j] = B.vettore({ nome: vn(j), colore: CC[j], val: v, onch: function (x) { if (G) { st.X[n] = X = X.map(function (y, i) { return i === j ? x : y; }); st.es[n] = 'mia'; if (C1.menu) C1.menu.metti('mia'); passi(); return; } muovi(j, x); allarga(); }, dopo: libero && X.length > 1 ? L.pulsante('✕', function () { cambiati((G ? st.X[n] : st.q.X).filter(function (y, i) { return i !== j; })); }, { aria: 'Elimina ' + vn(j), titolo: 'Elimina ' + vn(j) }) : null }); box.appendChild(C1.v[j].el); });
  if (libero && X.length < 4) box.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('+ aggiungi un vettore', function () { var Y = G ? st.X[n] : st.q.X; cambiati(Y.concat([altro(Y, n)])); })])); return box;
 }
 function campoW() { C1.w = B.vettore({ nome: 'w', colore: '#eef1fb', val: st.w[st.n], onch: function (x) { if (st.modo === 'Guidato') { st.w[st.n] = x; passi(); return; } muovi('w', x); allarga(); } }); return C1.w.el; }
 function menuEsercizi() {
  var A = []; ESERCIZI.forEach(function (e) { var a = A.filter(function (y) { return y.gruppo === e.gr; })[0]; if (!a) A.push(a = { gruppo: e.gr, opzioni: [] }); a.opzioni.push([e.id, e.nome]); });
  return L.menu({ nome: 'Esercizio', opzioni: A.concat([['mia', 'con i miei vettori']]), val: st.eg, onch: function (v) { st.eg = v; pannello(); } }).el;
 }
 function guarda() {
  var t = st.tema, n = st.n, P = [L.scelta({ nome: 'Che cosa guardare', opzioni: TEMI, val: t, onch: function (v) { st.tema = v; pannello(); libera(); tutto(); inquadra(); if (v !== 'w') { if (lambda(st.q)) versoK(meta(st.q), true); else corri(v === 'togli' ? st.q.X.length : 0); } } }).el, h('p', { class: 'lb-nt', style: 'margin:0 0 6px', text: DICE[t] })];
  if (t === 'cosa') P.push(L.interruttore({ nome: 'Segna i punti con λ interi', val: st.punti, onch: function (x) { st.punti = st.q.punti = x; ora().ridisegna(); } }).el); if (t === 'w') P.push(campoW());
  if (t === 'togli') P.push(L.scelta({ nome: 'Vettore da togliere', opzioni: st.X[n].map(function (v, j) { return [j, vn(j)]; }), val: Math.min(st.via, st.X[n].length - 1), onch: function (j) { st.via = +j; libera(); tutto(); inquadra(); corri(st.q.X.length); } }).el);
  P.push(info); P.push(h('div', { class: 'lb-riga' }, [L.pulsante('Come si calcola, passo per passo', function () { st.eg = 'mia'; st.parte = t; b.modo('Guidato'); })])); return h('section', { class: 'lb-p alg-tema' }, P);
 }
 function pannello() {
  posto.innerHTML = ''; C1 = {}; var M = st.modo, mia = st.eg === 'mia', d = st.d, s = st.sf;
  if (M === 'esplora') { posto.appendChild(L.gruppo('', [dove(), menuEsempi(), numeri()])); posto.appendChild(guarda()); }
  if (M === 'Guidato') { posto.appendChild(L.gruppo('', [menuEsercizi()].concat(mia ? [L.menu({ nome: 'Trova', opzioni: CALC, val: st.parte, onch: function (v) { st.parte = v; pannello(); } }).el, dove(), menuEsempi(), numeri(), st.parte === 'w' ? campoW() : null] : [h('p', { class: 'lb-nt', style: 'color:var(--tx)', text: esercizio(st.eg).testo })]))); posto.appendChild(L.gruppo('Come si fa', [boxP])); passi(); }
  if (M === 'prevedi') { posto.appendChild(quiz.el); if (d && d.chiusa) posto.appendChild(h('div', { class: 'lb-riga' }, [L.pulsante('Vedi tutti i passaggi', function () { st.n = d.n; st.X[d.n] = d.X; st.es[d.n] = 'mia'; if (d.w) st.w[d.n] = d.w; st.eg = 'mia'; st.parte = { eq: 'cosa', coef: 'w', relaz: 'indip' }[d.tipo] || d.tipo; b.modo('Guidato'); })])); }
  if (M === 'sfida') { posto.appendChild(sfide.el); if (s && s.mano) posto.appendChild(L.gruppo('Con i numeri', [numeri(s.mano)])); if (s && s.scegli) posto.appendChild(L.gruppo('', [L.scelta({ nome: 'Vettore da togliere', opzioni: s.X.map(function (v, j) { return [j, vn(j)]; }), val: st.q.via, onch: function (j) { togli(+j); } }).el])); }
 }
 function togli(j) { var q = st.q; ferma(); q.via = j; q.f = q.X.length - 1; comandi(); testata(); ora().ridisegna(); }

 /* ----- Guidato: la matrice si riduce davvero, la figura segue ----- */
 function colonna(x, j) { return '<span style="color:' + (CC[j] || 'inherit') + '">' + x + '</span>'; }
 /* sul telefono la figura resta in alto: la matrice va dentro il passo che la cambia, accanto ai pulsanti */
 function colloca(i) {
  var stretto = g.innerWidth < 860 && st.modo === 'Guidato', li = stretto && i >= 0 && PS.el.querySelectorAll('.alg-ps>li')[i]; if (li) li.appendChild(alto); else if (alto.parentNode !== b.sx) b.sx.insertBefore(alto, b.sx.firstChild); alto.style.display = stretto && !li ? 'none' : '';
 }
 /* la matrice dopo k passi; vai = rifai le mosse dell'ultimo passo */
 function tavolo(k, vai) {
  var s = null, nuova = false, i, qui = -1, e = st.e; for (i = 0; i < k; i++) if (ric[i].tav) { s = ric[i].tav; qui = i; nuova = i === k - 1; } coperta = !s; colloca(qui); for (i = 0; i < ric.length && !s; i++) s = ric[i].tav; if (cat) { cat.ferma(); cat = null; } spec = s; palco.style.display = s ? '' : 'none'; dice.innerHTML = ''; if (!s) return;
  var o = { nomi: s.nomi.map(function (x, j) { return s.nomi[0].charAt(0) === 'v' ? colonna(x, j) : x; }), barra: s.barra, scrivi: function (x) { return coperta ? '<span aria-label="da scrivere">?</span>' : T.casella(x, e.pol ? ABC : null); }, classe: classe, aria: 'Matrice con ' + (s.nomi[0].charAt(0) === 'v' ? 'i vettori in colonna' : 'le equazioni in riga') }, r1 = h('div', { class: 'r1' }), ci = !coperta && nuova && s.passi.length > 0;
  if (!tav) { o.M = s.da; tav = Q.tavola(o); palco.appendChild(tav.el); } var via = ci && vai; tav.segna({}); tav.metti(via ? s.da : s.R, o); if (coperta) return; dice.appendChild(r1); if (ci) dice.appendChild(h('div', {}, [rivedi]));
  function detto() { tav.segna({}); r1.innerHTML = s.nota ? '<span>' + s.nota + '</span>' : aScalini(s.R, s.k) && s.k ? '<span>' + (s.passi === undefined || !s.passi.length ? 'A scalini: i' : 'Fatto: i') + ' pivot sono in giallo.</span>' : ''; }
  if (via) cat = Q.catena(tav, s.passi, { su: function (j) { r1.innerHTML = '<b>' + Q.scriviMossa(s.passi[j].mv) + '</b>'; }, fine: function () { detto(); } }); else detto();
 }
 function classe(i, j) {
  if (!tav && !spec || coperta) return ''; var R = tav ? tav.matrice() : spec.da, r = R[i]; if (spec.forti) return spec.forti.indexOf(i) >= 0 ? 'piv' : 'spento'; if (!r || !aScalini(R, spec.k)) return ''; var p = pivotDi(r, spec.k);
  if (p < 0) return j === spec.barra && !(r[j].n !== undefined && C.isZ(r[j])) ? 'male' : 'spento'; return j === p ? 'piv' : j < p ? 'zi' : '';
 }
 function aperto() { var n = st.n; return st.eg === 'mia' ? { id: 'mia', n: n, X: st.X[n], w: st.w[n], che: st.parte } : esercizio(st.eg); }
 function passi() { st.e = aperto(); ric = ricetta(st.e); st.E0 = 0; boxP.innerHTML = ''; PS = B.passi({ elenco: ric, onPasso: passo }); boxP.appendChild(PS.el); passo(0, false); }
 function passo(k, av) {
  var e = st.e, p = ric[k - 1], w = (p || ric[0]).vedi, q = null, stessa = st.q && st.q.n === e.n, i; if (!w && e.n <= 3) for (i = k - 1; i >= 0 && !w; i--) w = ric[i].vedi; tavolo(k, av);
  if (w && e.n <= 3 && e.X) { q = { n: e.n, X: matrici(e.X), tema: w.tema, w: w.w, via: w.via, K: w.K, ins: w.ins, pol: e.pol, cop: unisci({}, w.cop) }; if (!p) q.cop.span = 1; if (lambda(q) && (!w.K || !p) && !q.cop.p) q.cop.p = q.cop.span = 1; if (w.tema === 'togli') q.f = q.X.length - 1; if (w.K) q.arrivo = num(w.K); }
  carica(q); if (q) sotto.style.visibility = p && !q.cop.span ? '' : 'hidden'; tutto(); inquadra(!stessa); if (q && p && w.corre && av) { if (lambda(q)) versoK(w.K, true); else corri(w.tema === 'togli' ? q.X.length : 0); }
 }

 /* ----- Prevedi e Sfida ----- */
 function mostra(d) { st.d = d; st.E0 = 0; var w = d.chiusa ? d.dopo : d.vedi; carica({ n: d.n, X: d.X, tema: w.tema, w: d.w, via: d.via, K: d.K && d.chiusa ? d.K : null, f: w.tema === 'togli' ? d.X.length - 1 : undefined, cop: unisci({}, w.cop) }); }
 quiz = B.quiz({ tipi: TIPI, genera: domanda, onEsito: function (d, ok) { esito(d.tool, ok); }, mostra: function (d) { mostra(d); if (st.modo === 'prevedi') pannello(); tutto(); inquadra(true); },
  svela: function (d) { mostra(d); pannello(); tutto(); inquadra(); if (!d.dopo.corre) L.annuncia(descrivi()); else if (lambda(st.q)) versoK(d.K, true); else corri(d.dopo.tema === 'togli' ? d.X.length : 0); } });
 function vinta() { st.vinta = true; st.q.cop = {}; st.q.f = st.sf.scegli ? st.q.X.length - 1 : st.q.X.length; comandi(); tutto(); }
 sfide = L.sfide({ onEsito: function (i, ok) { esito(SFIDE[i].tool, ok); }, elenco: SFIDE.map(function (s) {
  return { nome: s.nome.replace(/^\d+ · /, ''), testo: s.testo, aiuto: s.aiuto, spiega: s.spiega,
   prepara: function () { st.sf = s; st.vinta = false; var q = { n: s.n, tema: s.tema, X: matrici(s.X), w: s.w ? V(s.w) : null, mano: s.mano, meta: s.meta && T.base(s.meta.map(V)), f: s.f, cop: { dice: 1, tag: 1, span: s.scegli ? 1 : 0 } }, z = unisci({}, q); if (s.vai.X) z.X = matrici(s.vai.X); if (s.vai.lam) q.arrivo = z.arrivo = s.vai.lam; q.lam = z.lam = seq(s.X.length).map(function () { return 1; }); st.E0 = Math.max(grandezza(q), grandezza(z)); q.arrivo = null; q.K = q.lam.map(C.Q); carica(q); if (st.modo === 'sfida') pannello(); tutto(); inquadra(); },
   verifica: function () { ora().finisci(); finisci(); var r = s.prova(st.q); if (r[0] && !st.vinta) vinta(); return { ok: r[0], testo: r[0] ? '' : r[1] }; },
   mostra: function () {
    var q = st.q, V0 = ora(), v = s.vai; ferma(); if (v.lam) { versoK(v.lam.map(C.Q)); return; } if (v.via !== undefined) { togli(v.via); pannello(); return; } var a = q.X.map(num);
    V0.anima(1.7, function (e) { (s.mano || []).forEach(function (j) { muovi(j, a[j].map(function (x, i) { return C.q(Math.round((x + (v.X[j][i] - x) * e) * 20), 20); })); }); }, function () { s.mano.forEach(function (j) { muovi(j, V(v.X[j])); }); }, 'sfida');
   } };
 }) });
 function modo(M) {
  ferma(); if (cat) { cat.ferma(); cat = null; } st.modo = M; st.sf = null; st.vinta = false; sotto.style.visibility = ''; if (M !== 'Guidato') { palco.style.display = 'none'; dice.innerHTML = ''; colloca(-1); }
  if (M === 'prevedi') { if (!quiz.ora() || quiz.ora().chiusa) quiz.nuova(); else { mostra(quiz.ora()); pannello(); tutto(); inquadra(true); } return; } if (M === 'sfida') { sfide.apri(sfide.ora()); return; } if (M === 'Guidato') { pannello(); return; }
  pannello(); libera(); tutto(); inquadra();
 }
 var e0 = dati && esercizio(dati), x0 = dati && !e0 && esempio(dati); if (x0) { st.n = x0.n; st.X[x0.n] = matrici(x0.X); st.w[x0.n] = V(x0.w); st.es[x0.n] = x0.id; } if (e0) { st.eg = e0.id; b.modo('Guidato', true); } modo(e0 ? 'Guidato' : 'esplora'); inquadra(true);
 return { st: st, S: S };
}
function nudo(s) { return String(s).replace(/<[^>]*>/g, ''); }
/* un vettore in più: il primo della base canonica che manca, altrimenti una somma di quelli che ci sono */
function altro(X, n) {
 var U = T.base(X), e = T.unita(n).filter(function (v) { return !T.dentro(U, v); })[0], j; if (e) return e;
 for (j = 1; j < X.length; j++) { var v = C.vadd(X[0], X[j]); if (!C.isNull(v) && !X.some(function (w) { return C.veq(v, w); })) return v; } return T.unita(n)[0];
}

g.ALGLAB = g.ALGLAB || {};
g.ALGLAB.span = { mount: mount, _core: { ESEMPI: ESEMPI, ESERCIZI: ESERCIZI, esercizio: esercizio, esempio: esempio, matrici: matrici, unoAllaVolta: unoAllaVolta, racconto: racconto, relazione: relazione, figura: figura, titolo: titolo, grandezza: grandezza, conta: conta, ordine: ordine, INS: INS, tabella: tabella, aScalini: aScalini, ricetta: ricetta, CALC: CALC, TIPI: TIPI, domanda: domanda, SFIDE: SFIDE, TEMI: TEMI, altro: altro } };
if (typeof module !== 'undefined') module.exports = g.ALGLAB.span;
})(typeof window !== 'undefined' ? window : globalThis);
