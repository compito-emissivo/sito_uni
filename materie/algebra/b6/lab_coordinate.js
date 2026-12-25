/* Laboratorio "Basi e coordinate" (Blocco 6): a sinistra lo spazio V con i vettori e₁, …, eₖ e il vettore v, a destra lo spazio Rᵏ delle coordinate.
 *  Esplora. Coordinate: v = x₁e₁ + … si legge sulla griglia della base; si muove v, si muovono le coordinate o si cambia la base (e v resta fermo). È una base?: quante scritture ha v,
 *   nessuna, una o infinite, con tutte le scritture disegnate a destra e il percorso che cambia ma finisce sempre in v. Somme: la griglia di Rᵏ si stira fino a quella della base.
 *  Guidato: appunti, scheda 9 e Maffei, anche con polinomi e matrici scritti come quadruple. Prevedi: domande a caso. Sfida: vettori, coordinate e basi da trovare.
 * Conti esatti (core/sottospazi.js), impalcatura in core/laboratorio.js (due figure: q.n = 32 vuol dire due vettori in R³). Anche i pezzi di piano hanno la loro base: 2 vettori in R³.
 * ALGLAB.coordinate = {mount(el, esito(tool, ok), dati), _core}; parte senza DOM provata in tests/lab_coordinate_b6_test.js. */
(function (g) {
'use strict';
if (!g.AlgLab && typeof require !== 'undefined') { require('../../../js/lab/lab.js'); require('../core/esatto.js'); require('../core/spazio.js'); require('../core/piano.js'); require('../core/righe.js'); require('../core/banco.js'); require('../core/mappe.js'); require('../core/sottospazi.js'); require('../core/laboratorio.js'); }
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, T = g.AlgSotto, m = g.AlgMappe, L = g.Lab || {}, V = C.V, fq = B.fq, fv = B.fv, fvh = B.fvh, seq = T.seq, num = T.num, stato = T.stato, mosse = T.scriviMosse, unisci = g.AlgLab.unisci, lato = g.AlgLab.lato;
var ORO = '#ffd24a', VERDE = '#5fdca0', VIOLA = '#c79bff', ROSA = '#ff8fa8', BIANCO = '#ffffff', RETE = '#9fb0ff', COL = m.COLONNE;
function zero(n) { return seq(n).map(function () { return 0; }); }
function lung(v) { return Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); }
function piu(a, b) { return a.map(function (x, i) { return x + b[i]; }); }
function combF(G, x) { return G.reduce(function (s, e, j) { return s.map(function (y, i) { return y + x[j] * e[i]; }); }, zero(G[0].length)); }
/* i primi k vettori della base canonica di Rⁿ */
function can(k, n) { return seq(k).map(function (j) { return seq(n).map(function (i) { return +(i === j); }); }); }
function esatti(l) { return l.map(function (x) { return C.q(Math.round(x * 2), 2); }); }
function xn(j) { return 'x' + T.ped(j + 1); }
function xs(k) { return seq(k).map(xn); }
function en(j, l) { return (l || 'e') + T.ped(j + 1); }
function nomiE(k, l) { return T.nomi(k, l || 'e'); }
/* "e₁, e₂ ed e₃" */
function lista(k, l) { return T.elenco(nomiE(k, l), l && l !== 'e' ? 'e' : 'ed'); }
function coppia(k) { return '(' + xs(k).join(', ') + ')'; }
/* "e₁ + e₂ = …" con le lettere al posto dei numeri: x₁e₁ + x₂e₂ */
function generica(k, l) { return seq(k).map(function (j) { return xn(j) + en(j, l); }).join(' + '); }
function relazione(X, l) { var r = T.relazioni(X)[0]; return r ? T.scriviComb(r, nomiE(X.length, l)) + ' = 0' : ''; }

/* ---------------------------------------------------------------- dati */
function dati(e) { return unisci(e, { X: e.X ? e.X.map(V) : null, v: e.v ? V(e.v) : null, w: e.w ? V(e.w) : e.X ? V(zero(e.X[0].length)) : null }); }
var ESEMPI = [
 ['n31', 22, '(1, 1) e (1, 0)', [[1, 1], [1, 0]], [3, 2], [-1, 1]], ['m', 22, '(−1, 1) e (2, 1)', [[-1, 1], [2, 1]], [1, 2], [2, 1]], ['lar', 22, '(2, 0) e (1, 1)', [[2, 0], [1, 1]], [3, -1], [-1, 1]], ['can', 22, 'base canonica', [[1, 0], [0, 1]], [3, 2], [-1, 1]], ['dip', 22, 'due multipli: (1, 2) e (2, 4)', [[1, 2], [2, 4]], [1, 2], [2, 4]],
 ['s92', 33, 'scheda 9, es. 2', [[1, 1, 0], [1, -1, 0], [0, 0, 1]], [3, 1, 2], [-1, 1, 1]], ['s91a', 33, 'scheda 9, es. 1a', [[1, 1, 1], [-1, 1, 0], [1, 0, -1]], [1, 2, 0], [0, 1, 2]], ['can3', 33, 'base canonica', [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [2, 1, 2], [-1, 1, 0]], ['s91d', 33, 'tre vettori in un piano', [[1, -2, -1], [1, -1, 0], [2, 0, 2]], [2, -3, -1], [1, 0, 1]],
 ['p0', 32, 'base del piano x + y + z = 0', [[-1, 1, 0], [-1, 0, 1]], [-3, 1, 2], [1, 1, -2]], ['pz', 32, 'base del piano z = 0', [[1, 1, 0], [-1, 1, 0]], [1, 3, 0], [2, 0, 0]], ['pd', 32, 'due multipli: (1, 1, 1) e (2, 2, 2)', [[1, 1, 1], [2, 2, 2]], [1, 1, 1], [2, 2, 2]],
 ['q1', 23, '(1, 0), (2, 0) e (1, 1)', [[1, 0], [2, 0], [1, 1]], [3, 1], [1, 1]], ['tre', 23, 'base canonica e (1, 1)', [[1, 0], [0, 1], [1, 1]], [2, 1], [-1, 1]], ['ret', 23, 'tre multipli di (1, 2)', [[1, 2], [2, 4], [-1, -2]], [1, 2], [0, 0]]
].map(function (e) { return dati({ id: e[0], n: e[1], nome: e[2], X: e[3], v: e[4], w: e[5] }); });
var G1 = 'Coordinate', G2 = 'Coordinate di polinomi e matrici', G3 = 'È una base?', ABCD = ['a', 'b', 'c', 'd'];
var ESERCIZI = [
 { id: 'RA7', gr: G1, nome: 'note, es. 3.1: v = (3, 1)', n: 22, X: [[1, 1], [1, 0]], v: [3, 1], che: 'coord', ordine: 1, testo: 'V = R², E = ((1, 1), (1, 0)) e v = (3, 1). Trova le coordinate di v nella base E, poi nella base con l’ordine opposto.' },
 { id: 'Q10', gr: G1, nome: 'v = (3, 1) in ((1, 0), (1, 1))', n: 22, X: [[1, 0], [1, 1]], v: [3, 1], che: 'coord', testo: 'Trova le coordinate di v = (3, 1) nella base ordinata E = ((1, 0), (1, 1)) di R².' },
 { id: 'C6', gr: G1, nome: 'es. 9.20: formula per (x, y)', n: 22, X: [[-1, 1], [2, 1]], v: [1, 5], che: 'formula', testo: 'Base ordinata ((−1, 1), (2, 1)) di R². Trova le coordinate di un vettore qualsiasi (x, y). Per la prova finale v = (1, 5) è scelto qui.' },
 { id: 'S9.2', gr: G1, nome: 'scheda 9, es. 2', n: 33, X: [[1, 1, 0], [1, -1, 0], [0, 0, 1]], v: [-1, 2, 3], che: 'formula', testo: 'e₁ = (1, 1, 0), e₂ = (1, −1, 0), e₃ = (0, 0, 1). Trova le coordinate di (x, y, z) nella base (e₁, e₂, e₃), poi quelle di (−1, 2, 3).' },
 { id: 'M6.11', gr: G1, nome: 'Maffei 6.11: una base di R⁴', X: [[1, 1, 1, 1], [3, 1, 0, 0], [1, -1, 0, 0], [0, 0, 0, 1]], v: [1, -1, 1, 1], che: 'formula', nm: 'v', lett: ABCD, testo: 'v₁ = (1, 1, 1, 1), v₂ = (3, 1, 0, 0), v₃ = (1, −1, 0, 0), v₄ = (0, 0, 0, 1) sono una base di R⁴. Trova le coordinate di un vettore qualsiasi: con quella formula hai subito quelle di e₁, …, e₄ e di (1, −1, 1, 1).' },
 { id: 'M6.3', gr: G2, nome: 'Maffei 6.3: grado ≤ 2', n: 33, X: [[1, '-3/2', '1/2'], [0, '-1/2', '1/2'], [0, 2, -1]], v: [0, 0, 1], che: 'poli', nm: 'f', vn: 't²', nomi: ['1', 't', 't²'], testo: 'f₁ = ½(t − 1)(t − 2), f₂ = ½t(t − 1), f₃ = −t(t − 2) sono una base dei polinomi di grado ≤ 2. Trova le coordinate di t².', trad: ['Scrivi i polinomi come vettori: i numeri davanti a 1, t, t²', 'f₁ = 1 − (3/2)t + (1/2)t² diventa (1, −3/2, 1/2), f₂ = −(1/2)t + (1/2)t² diventa (0, −1/2, 1/2), f₃ = 2t − t² diventa (0, 2, −1) e t² diventa (0, 0, 1).'] },
 { id: 'S9.3c', gr: G2, nome: 'scheda 9, es. 3: grado ≤ 3', v: [3, 5, -7, 2], che: 'poli', nm: 'f', vn: 'p', testo: 'Trova le coordinate di p = 2x³ − 7x² + 5x + 3 nelle basi (a) {1, x, x², x³}, (b) {1, 1 + x, 1 + x + x², 1 + x + x² + x³}, (d) {1, 1 − x, (1 − x)², (1 − x)³}.', trad: ['Base (a): sono i numeri davanti a 1, x, x², x³', 'Nell’ordine 1, x, x², x³: p ha coordinate <b>(3, 5, −7, 2)</b>. Con gli stessi numeri si scrivono anche i vettori delle altre due basi.'],
  parti: [{ X: [[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]], pre: 'Base (b). ' }, { X: [[1, 0, 0, 0], [1, -1, 0, 0], [1, -2, 1, 0], [1, -3, 3, -1]], pre: 'Base (d), con (1 − x)² = 1 − 2x + x² e (1 − x)³ = 1 − 3x + 3x² − x³. ' }] },
 { id: 'M7.5', gr: G2, nome: 'Maffei 7.5: matrici 2 × 2', X: [[0, 1, 0, 0], [1, 0, 0, 1], [1, 2, 0, 4], [1, 1, 1, 1]], v: [2, 3, 4, 5], che: 'poli', nm: 'm', testo: 'Le matrici m₁ = [[0, 1], [0, 0]], m₂ = [[1, 0], [0, 1]], m₃ = [[1, 2], [0, 4]], m₄ = [[1, 1], [1, 1]] sono una base di M₂ₓ₂(R). Trova le coordinate di [[2, 3], [4, 5]].', trad: ['Scrivi ogni matrice come vettore di R⁴, una riga dopo l’altra', 'm₁ diventa (0, 1, 0, 0), m₂ diventa (1, 0, 0, 1), m₃ diventa (1, 2, 0, 4), m₄ diventa (1, 1, 1, 1) e la matrice da scrivere diventa (2, 3, 4, 5).'] },
 { id: 'Q1', gr: G3, nome: 'quattro insiemi di R²', che: 'insiemi', dim: 2, testo: 'Quali di questi insiemi sono una base di R²? a) {(1, 2), (2, 4)}, b) {(1, 0), (2, 0), (1, 1)}, c) {(2, 0), (1, 1)}, d) {(1, 2)}.', gruppi: [['a) (1, 2) e (2, 4)', [[1, 2], [2, 4]], [1, 2]], ['b) (1, 0), (2, 0) e (1, 1)', [[1, 0], [2, 0], [1, 1]], [3, 1]], ['c) (2, 0) e (1, 1)', [[2, 0], [1, 1]], [3, 1]], ['d) (1, 2) da solo', [[1, 2]]]] },
 { id: 'C1', gr: G3, nome: 'es. 9.5: (1, 2), poi anche (2, 4)', che: 'insiemi', dim: 2, testo: 'In R² prendi X = {(1, 2)} e X̃ = {(1, 2), (2, 4)}. Sono indipendenti? Generano R²? Sono basi?', gruppi: [['X: (1, 2) da solo', [[1, 2]]], ['X̃: (1, 2) e (2, 4)', [[1, 2], [2, 4]], [1, 2]]] },
 { id: 'M6.1', gr: G3, nome: 'Maffei 6.1: tre insiemi di R³', che: 'insiemi', dim: 3, testo: 'Che cosa sono, in R³, u₁ = (1, 1, 1), u₂ = (1, 0, 0), u₃ = (0, 1, 0), u₄ = (0, 0, 1)? E v₁ = (1, 1, 1), v₂ = (1, 1, 0)? E w₁ = (1, 1, 1), w₂ = (1, 1, 0), w₃ = (1, −1, 0)?', gruppi: [['u₁, u₂, u₃, u₄', [[1, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]], null, 'u'], ['v₁ e v₂', [[1, 1, 1], [1, 1, 0]], [1, -1, 0], 'v'], ['w₁, w₂ e w₃', [[1, 1, 1], [1, 1, 0], [1, -1, 0]], [1, 2, 1], 'w']] },
 { id: 'Q2', gr: G3, nome: '(1, 0, 0), (0, 1, 0), (1, 1, 0)', n: 33, X: [[1, 0, 0], [0, 1, 0], [1, 1, 0]], v: [2, 1, 0], che: 'base', testo: 'In R³, X = {(1, 0, 0), (0, 1, 0), (1, 1, 0)}. È una base di R³? Che cosa genera?' },
 { id: 'S9.1a', gr: G3, nome: 'scheda 9, es. 1a', n: 33, X: [[1, 1, 1], [-1, 1, 0], [1, 0, -1]], v: [1, 2, 0], che: 'base', testo: 'e₁ = (1, 1, 1), e₂ = (−1, 1, 0), e₃ = (1, 0, −1) formano una base di R³?' },
 { id: 'S9.1b', gr: G3, nome: 'scheda 9, es. 1b', n: 33, X: [[0, 0, 0], [1, -2, 3], [-1, 0, 1]], v: [0, -2, 4], che: 'base', testo: 'e₁ = (0, 0, 0), e₂ = (1, −2, 3), e₃ = (−1, 0, 1) formano una base di R³?' },
 { id: 'S9.1c', gr: G3, nome: 'scheda 9, es. 1c', n: 33, X: [[1, -1, 0], [1, 0, 1], [0, 2, 1]], v: [2, 1, 2], che: 'base', testo: 'e₁ = (1, −1, 0), e₂ = (1, 0, 1), e₃ = (0, 2, 1) formano una base di R³?' },
 { id: 'S9.1d', gr: G3, nome: 'scheda 9, es. 1d', n: 33, X: [[1, -2, -1], [1, -1, 0], [2, 0, 2]], v: [2, -3, -1], che: 'base', testo: 'e₁ = (1, −2, −1), e₂ = (1, −1, 0), e₃ = (2, 0, 2) formano una base di R³?' },
 { id: 'S9.7a', gr: G3, nome: 'scheda 9, es. 7a', n: 33, X: [[1, 1, 0], [0, 1, 1], [1, 0, 1]], v: [2, 1, 1], che: 'base', nm: 'v', nomi: ['1ª', '2ª', '3ª'], da: ['e₁ + e₂', 'e₂ + e₃', 'e₃ + e₁'], testo: 'dim V = 3 e {e₁, e₂, e₃} è una base di V. {e₁ + e₂, e₂ + e₃, e₃ + e₁} è una base di V?' },
 { id: 'S9.7b', gr: G3, nome: 'scheda 9, es. 7b', n: 33, X: [[1, 1, 0], [1, -1, 0], [1, -1, 1]], v: [2, 1, 1], che: 'base', nm: 'v', nomi: ['1ª', '2ª', '3ª'], da: ['e₁ + e₂', 'e₁ − e₂', 'e₁ − e₂ + e₃'], testo: 'dim V = 3 e {e₁, e₂, e₃} è una base di V. {e₁ + e₂, e₁ − e₂, e₁ − e₂ + e₃} è una base di V?' },
 { id: 'S9.7c', gr: G3, nome: 'scheda 9, es. 7c', n: 33, X: [[1, 1, 0], [1, 1, 1], [1, 1, -1]], v: [2, 2, 1], che: 'base', nm: 'v', nomi: ['1ª', '2ª', '3ª'], da: ['e₁ + e₂', 'e₁ + e₂ + e₃', 'e₁ + e₂ − e₃'], testo: 'dim V = 3 e {e₁, e₂, e₃} è una base di V. {e₁ + e₂, e₁ + e₂ + e₃, e₁ + e₂ − e₃} è una base di V?' },
 { id: 'C2', gr: G3, nome: 'una base del piano x + y + z = 0', n: 32, X: [[-1, 1, 0], [-1, 0, 1]], v: [-3, 1, 2], che: 'piano', S: 'x + y + z = 0', testo: 'W = {(x, y, z) ∈ R³ : x + y + z = 0}. Trova una base di W. Poi trova le coordinate di (−3, 1, 2), un vettore di W scelto qui.' }
].map(dati);
function esercizio(id) { return ESERCIZI.filter(function (e) { return e.id === id || 'b6-' + e.id === id; })[0]; }
function esempio(id) { return ESEMPI.filter(function (e) { return e.id === id; })[0]; }

/* ---------------------------------------------------------------- lo stato delle due figure */
/* q = {n: 10·dim + k, X: i vettori e₁ … eₖ, v, w, K = una scrittura esatta di v (null se non ce ne sono), x = la stessa in numeri (si muove nelle animazioni), tema: 'coord' | 'base' | 'iso',
 *  cop: {x: coordinate nascoste, B: span e scritture nascosti, s: solo le scritture, v, gri: griglia, dice}, f = quanto percorso si vede, oppure quanto è stirata la griglia in 'iso' (0–1), nm = lettera dei vettori, meta = b da raggiungere,
 *  segno = coordinate da ottenere, ob = base di un sottospazio da ottenere, diversa = scrittura che non vale, libera = x si muove dappertutto e porta v con sé, mano: {v, x, e: [j]};   r, gen, ind, base, Ker, p, y, Sp: calcolati} */
function aggiorna(q) {
 var A = C.trasposta(q.X), k = q.X.length, s = C.risolvi(A, q.v), z; q.F = q.X.map(num); q.Sp = T.base(q.X); q.r = q.Sp.length; q.gen = q.r === lato(q, 0); q.ind = q.r === k; q.base = q.gen && q.ind; q.Ker = T.relazioni(q.X); q.p = s.tipo === 'nessuna' ? null : s.x0;
 if (!q.p) q.K = null; else if (!q.K || q.K.length !== k || !C.veq(T.comb(q.X, q.K), q.v)) q.K = q.p; q.x = q.K ? num(q.K) : null; z = C.risolvi(A, q.w); q.y = z.tipo === 'nessuna' ? null : z.x0; return q;
}
function quadro(e, w, coperto) {
 var X = w.X || e.X, n = w.n || e.n, q = { n: n, X: X.map(V), v: V(w.v || e.v || zero(Math.floor(n / 10))), w: V(w.w || e.w || zero(Math.floor(n / 10))), tema: w.tema, cop: unisci({}, w.cop), f: 1, nm: w.nm || e.nm || 'e', mano: w.mano, meta: w.meta ? V(w.meta) : null, segno: w.segno ? V(w.segno) : null, ob: w.ob ? T.base(w.ob.map(V)) : null, diversa: w.diversa ? V(w.diversa) : null, libera: w.libera };
 if (coperto) { q.cop.x = 1; q.cop.B = 1; } if (w.x) { q.K = V(w.x); q.v = T.comb(q.X, q.K); } q.nomi = [e.nomi || null, xs(3)]; return aggiorna(q);
}
/* se i vettori non sono una base (del loro span) le coordinate non ci sono: si vede il tema 'base' */
function tema(q) { return q.tema !== 'base' && (!q.ind || !q.p || q.tema === 'iso' && !q.y) ? 'base' : q.tema; }
/* v ha più di una scrittura: x si muove solo fra quelle, e v resta fermo */
function fisso(q) { return tema(q) === 'base' && !q.ind && !q.libera; }
/* "2e₁ − e₂" */
function scrivi(k, q) { return T.scriviComb(k, nomiE(k.length, q.nm)); }
function insiemeE(q) { return lista(q.X.length, q.nm); }
/* tutte le scritture di v: "(2, 0, 1) + t(1, 1, −1)" */
function tutte(p, K) { return fv(p) + K.map(function (d, i) { return ' + ' + 'ts'.charAt(i) + fv(d); }).join(''); }
/* V o il sottospazio che i vettori generano: "R²", "il piano x + y + z = 0" */
function casa(q) { var n = lato(q, 0); return q.gen ? T.rn(n) : T.nome(q.Sp, n); }
/* quanto ci si può spostare fra le scritture di v, da una parte e dall'altra, restando nelle due figure */
function ampiezza(q, d, E) {
 var a = 2, x = num(q.K); function fuori(s) { var p = zero(lato(q, 0)); return x.some(function (y, j) { var c = y + s * d[j]; p = piu(p, q.F[j].map(function (u) { return u * c; })); return Math.abs(c) > 0.95 * E[1] || p.some(function (u) { return Math.abs(u) > 0.95 * E[0]; }); }); }
 while (a > 0.5 && (fuori(a) || fuori(-a))) a -= 0.25; return a;
}
function misto(q) { var K = can(q.X.length, lato(q, 0)); return q.F.map(function (e, j) { return e.map(function (x, i) { return K[j][i] + (x - K[j][i]) * q.f; }); }); }

/* ---------------------------------------------------------------- figure: l = 0 lo spazio V, l = 1 le coordinate */
function figura(q, l) {
 var O = [], N = lato(q, 0), k = lato(q, 1), n = l ? k : N, c = q.cop, t = tema(q), E = q.E, z = zero(n), stira = t === 'iso' && !l && q.f < 1, G = l ? can(k, k) : stira ? misto(q) : q.F, x = c.x ? null : q.x, f = t === 'iso' ? 1 : q.f, y, s;
 function met(e) { O.push(e); } function fr(v, col, s, sp, a) { if (lung(v) > 1e-9) met(unisci({ t: 'vettore', v: v, c: col, s: s, sp: sp || 4 }, a)); else met({ t: 'punto', p: z, c: col, s: s + ' = 0', r: 6 }); }
 function seg(a, b, col, sp, tr) { if (lung(piu(a, b.map(function (u) { return -u; }))) > 1e-9) met({ t: 'segmento', a: a, b: b, c: col, sp: sp, tr: tr, sottile: !!tr }); }
 if (l && t === 'base' && c.B) return O;
 if (!l) {
  if (q.ob) T.disegna(q.ob, n, { E: E, R: q.R, c: BIANCO, s: 'W', alfa: 0.12, tr: true, sp: 2.4 }).forEach(met);
  if (t === 'base' && !c.B && !q.base) T.disegna(q.Sp, n, { E: E, R: q.R, c: VERDE, s: '⟨' + seq(k).map(function (j) { return q.nm + '_' + (j + 1); }).join(', ') + '⟩', alfa: 0.18, alfaR: 1, sp: 3, r: 6, forte: false }).forEach(met);
  if (q.ind && !c.gri && !(t === 'base' && c.B)) { if (N === 2) met({ t: 'griglia', o: z, u: G[0], w: G[1], c: RETE, alfa: 0.42 }); else if (k === 2 && t !== 'base') met({ t: 'telo', o: z, u: G[0], w: G[1], lim: Math.max(2, Math.min(6, Math.floor(E * 0.86 / Math.max(lung(G[0]), lung(G[1]), 0.5)))), c: RETE, alfa: 0.2 }); }
 } else if (t === 'base' && c.v) T.disegna(q.Ker, n, { E: E, R: q.R, c: ORO, s: q.Ker.length ? 'scritture di 0' : 'solo 0', alfa: 0.2, r: 7 }).forEach(met);
 else if (t === 'base' && q.p && q.Ker.length && !c.s) T.disegnaAff(q.p, q.Ker, n, { E: E, c: ORO, s: 'scritture di v', alfa: 0.2 }).forEach(met);
 /* la scatola delle coordinate nello spazio: dà la profondità */
 if (x && k === 3 && q.ind && !c.v) [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]].forEach(function (p) { var a = zero(3), b; a[p[0]] = x[p[0]]; b = a.slice(); b[p[1]] = x[p[1]]; seg(combF(G, a), combF(G, b), RETE, 1.2, 8); b[3 - p[0] - p[1]] = x[3 - p[0] - p[1]]; if (p[0] < p[1]) { a = b.slice(); a[3 - p[0] - p[1]] = x[3 - p[0] - p[1]]; var u = b.slice(); u[3 - p[0] - p[1]] = 0; seg(combF(G, u), combF(G, a), RETE, 1.2, 8); } });
 seq(k).forEach(function (j) { fr(G[j], COL[j], l && t === 'base' ? '' : q.nm + '_' + (j + 1), l ? 2.8 : 4.2, l && t === 'base' ? { alfa: 0.9 } : null); });
 if (t === 'iso' && x) {
  y = num(q.y); s = piu(x, y); [[x, s, ROSA], [y, s, BIANCO]].forEach(function (p) { seg(combF(G, p[0]), combF(G, p[1]), p[2], 1.8, n === 3 ? 8 : [6, 5]); });
  fr(combF(G, y), ROSA, l ? 'y' : 'w', 4); fr(combF(G, s), ORO, l ? 'x + y' : 'v + w', 4.4);
 } else if (t === 'iso') { if (!l) fr(num(q.w), ROSA, 'w', 4); } else if (x && !c.v) { var a = zero(n); seq(k).forEach(function (j) { var h = Math.max(0, Math.min(1, f * k - j)), b = piu(a, G[j].map(function (u) { return u * x[j] * h; })); seg(a, b, COL[j], 3.6); a = b; }); }
 if (l) { if (x) fr(x, BIANCO, 'x', 4); if (q.segno) met({ t: 'punto', p: num(q.segno), c: VERDE, s: fv(q.segno), cavo: true, forte: true, r: 8 }); return O; }
 if (!c.v) fr(stira ? combF(G, q.x) : x && q.meta ? combF(G, x) : num(q.v), BIANCO, 'v', 4.4); if (q.meta) met({ t: 'punto', p: num(q.meta), c: VERDE, s: 'b', cavo: true, forte: true, r: 8 }); return O;
}
function legenda(q, l) {
 var R = [], c = q.cop, t = tema(q), n = lato(q, l); if (q.ob && !l) R.push([BIANCO, 'piano', 'W: ' + T.scriviEq(q.ob, n).join(', ')]);
 if (!l) { seq(q.X.length).forEach(function (j) { R.push([COL[j], 'retta', en(j, q.nm) + ' = ' + fv(q.X[j])]); }); if (t === 'base' && !c.B && !q.gen) R.push([VERDE, q.r > 1 ? 'piano' : q.r ? 'retta' : 'punto', 'quello che generano']); if (q.meta) R.push([VERDE, 'punto', 'b = ' + fv(q.meta)]); if (t === 'iso') R.push([ROSA, 'retta', 'w']); if (t === 'iso' && !c.x) R.push([ORO, 'retta', 'v + w']); return R; }
 if (t === 'base' && c.B) return R; if (!c.x && q.x) R.push([BIANCO, 'retta', q.ind ? 'x: le coordinate di v' : 'x: una scrittura di v']); if (t === 'base' && c.v) R.push([ORO, q.Ker.length > 1 ? 'piano' : q.Ker.length ? 'retta' : 'punto', q.Ker.length ? 'le scritture del vettore 0' : '0 ha una scrittura sola']); else if (t === 'base' && q.p && q.Ker.length && !c.s) R.push([ORO, q.Ker.length > 1 ? 'piano' : 'retta', 'tutte le scritture di v']); if (t === 'iso' && !c.x) R.push([ROSA, 'retta', 'y: le coordinate di w'], [ORO, 'retta', 'x + y: quelle di v + w']); if (q.segno) R.push([VERDE, 'punto', 'coordinate da ottenere']); return R;
}
function titolo(q) {
 var t = tema(q), c = q.cop, n = lato(q, 0), k = q.X.length, l = insiemeE(q), R1 = '', R2 = '', E = [], K = q.K, corre = t !== 'iso' && q.f < 1, w;
 if (t === 'coord') { R1 = c.v ? 'v = ?' : c.x ? 'v = ' + seq(k).map(function (j) { return '?' + en(j, q.nm); }).join(' + ') : 'v = <b>' + scrivi(K, q) + '</b>'; R2 = c.v ? 'Coordinate di v: <b>' + fv(K) + '</b>.' : c.x ? 'Quante volte serve ogni vettore della base per arrivare in v?' : corre ? 'Un pezzo per ogni vettore della base, uno dopo l’altro.' : 'Coordinate di v = ' + fv(q.v) + ' nella base ' + (q.gen ? '' : 'di W ') + '(' + nomiE(k, q.nm).join(', ') + '): <b>' + fv(K) + '</b>.'; }
 if (t === 'iso' && c.x) { R1 = 'v e w, scritti nella stessa base'; R2 = 'Le loro coordinate: ' + fv(K) + ' e ' + fv(q.y) + '.'; } else if (t === 'iso') { w = C.vadd(q.v, q.w); R1 = 'v + w = <b>' + fv(w) + '</b>'; R2 = q.f < 1 ? 'La griglia di ' + T.rn(k) + ' si stira: ogni ' + coppia(k) + ' va in ' + generica(k, q.nm) + '.' : 'Coordinate: ' + fv(K) + ' + ' + fv(q.y) + ' = <b>' + fv(C.vadd(K, q.y)) + '</b>. Si sommano come i vettori.'; }
 if (t === 'base') {
  if (c.B) { R1 = c.v ? 'Che cosa sono ' + l + '?' : 'v = ' + generica(k, q.nm); R2 = c.v ? 'Generano ' + T.rn(n) + '? Sono indipendenti?' : 'Quante scritture ci sono?'; return [R1, R2, []]; }
  if (c.v) { R1 = 'Generano <b>' + casa(q) + '</b>'; R2 = q.ind ? 'Sono indipendenti: 0 si scrive solo con tutti i numeri uguali a 0.' : 'Sono dipendenti: ' + relazione(q.X, q.nm) + '.'; } else if (!q.p) { R1 = 'v = ' + fv(q.v) + ': <b>nessuna scrittura</b>'; R2 = 'v non è una combinazione di ' + l + ': sta fuori da quello che generano, ' + casa(q) + '.'; } else if (q.ind) { R1 = 'v = <b>' + scrivi(K, q) + '</b>'; R2 = corre ? 'Un pezzo per ogni vettore, uno dopo l’altro.' : 'È l’unica scrittura di v = ' + fv(q.v) + ': i vettori sono indipendenti.'; }
  else if (c.s) { R1 = generica(k, q.nm) + ' = ' + fv(q.v); R2 = 'con ' + coppia(k) + ' = ' + fv(K) + '.'; } else { R1 = q.muove ? 'v = ' + generica(k, q.nm) : 'v = <b>' + scrivi(K, q) + '</b>'; R2 = q.muove ? 'I numeri cambiano, il percorso cambia, ma si arriva sempre in v.' : 'Infinite scritture: ' + coppia(k) + ' = ' + tutte(q.p, q.Ker) + '.'; }
  if (q.ob) { w = T.uguali(q.Sp, q.ob); E = [[w ? 'si' : 'no', w ? 'generano W' : 'non generano W'], [q.ind ? 'si' : 'no', q.ind ? 'indipendenti' : 'dipendenti'], [w && q.ind ? 'si' : 'no', w && q.ind ? 'base di W' : 'non è una base di W']]; }
  else E = [[q.gen ? 'si' : 'no', (q.gen ? 'generano ' : 'non generano ') + T.rn(n)], [q.ind ? 'si' : 'no', q.ind ? 'indipendenti' : 'dipendenti'], [q.base ? 'si' : 'no', (q.base ? 'base di ' : 'non è una base di ') + T.rn(n)]];
 }
 return [R1, R2, c.dice ? [] : E];
}
function descrivi(q, l) {
 var P = [l ? 'Spazio delle coordinate, ' + T.rn(lato(q, 1)) : 'Spazio ' + T.rn(lato(q, 0))], c = q.cop, t = tema(q); if (!l) { P.push(q.X.map(function (x, j) { return en(j, q.nm) + ' = ' + fv(x); }).join(', ')); if (!c.v) P.push('v = ' + fv(q.v)); if (t === 'iso') P.push('w = ' + fv(q.w)); if (q.meta) P.push('Da raggiungere: b = ' + fv(q.meta)); if (q.ob) P.push('W è ' + T.nome(q.ob, lato(q, 0))); }
 else { if (!c.x && q.K) P.push('x = ' + fv(q.K)); if (t === 'iso' && !c.x) P.push('y = ' + fv(q.y) + ', le coordinate di w'); if (q.segno) P.push('Da ottenere: ' + fv(q.segno)); if (t === 'base' && !c.B) P.push(c.v ? 'Scritture del vettore 0: ' + (q.ind ? 'una sola' : 'infinite') : !q.p ? 'Nessuna scrittura' : q.ind ? 'Una scrittura sola' : c.s ? '' : 'Tutte le scritture: ' + tutte(q.p, q.Ker)); } P.push(titolo(q)[0]); return P.filter(Boolean).join('. ') + '.';
}
function grandezza(q, l) {
 var n = lato(q, l), P = [], M = 0, c = q.cop, t = tema(q), x = q.K && !c.x ? num(q.K) : null, k = q.X.length, a; if (l) { P = can(k, k); if (x) P.push(x); if (t === 'iso' && x) P.push(num(q.y), piu(x, num(q.y))); if (q.segno) P.push(num(q.segno)); }
 else { P = q.F.slice(); if (!c.v) P.push(num(q.v)); if (q.meta) P.push(num(q.meta)); if (t === 'iso') P.push(num(q.w), piu(num(q.v), num(q.w))); if (x && !c.v) { a = zero(n); seq(k).forEach(function (j) { a = piu(a, q.F[j].map(function (u) { return u * x[j]; })); P.push(a); }); } }
 P.forEach(function (v) { v.forEach(function (u) { M = Math.max(M, Math.abs(u)); }); }); return S3.semilato(Math.max(M * 1.06, n === 2 ? 4 : 3));
}
function guarda(q, l) {
 var D = [], N = [], F = q.F; if (lato(q, l) !== 3) return {}; if (l) { if (q.x && !q.cop.x) D.push(q.x); if (tema(q) === 'base' && q.Ker.length === 1 && !q.cop.B && !q.cop.s) D.push(num(q.Ker[0])); }
 else { D = F.slice(); if (!q.cop.v) D.push(num(q.v)); if (q.Sp.length === 2) N.push(S3.vet(num(q.Sp[0]), num(q.Sp[1]))); if (q.ob) N.push(S3.vet(num(q.ob[0]), num(q.ob[1]))); } return { dir: D.filter(function (d) { return lung(d) > 1e-9; }), nor: N };
}

/* ---------------------------------------------------------------- "come si fa" */
function per(k, s) { return B.par(k) + '·' + s; }
/* 2·(1, 1) + (−1)·(1, 0) */
function esteso(K, X) { var J = seq(K.length).filter(function (j) { return !C.isZ(K[j]); }); return J.length ? J.map(function (j) { return per(K[j], fvh(X[j])); }).join(' + ') : '0'; }
function valori(K) { return T.elenco(K.map(function (x, j) { return xn(j) + ' = ' + B.fraz(x); })); }
var CHE = {
 coord: function (e, o) {
  var X = e.X, k = X.length, n = X[0].length, l = e.nm || 'e', vn = e.vn || 'v', t = T.tabella(X, n, 'w', e.v, nomiE(k, l)), s = C.risolvi(C.trasposta(X), e.v), f = e.n ? { tema: 'coord', cop: { x: 1, B: 1 } } : null, fine = e.n ? { tema: 'coord', corre: true } : null, dopo = e.n ? { tema: 'coord' } : null, A; o = o || {};
  A = [{ t: (o.pre || '') + 'Cerca ' + T.elenco(xs(k)) + ' con ' + generica(k, l) + ' = ' + vn + ': scrivi il sistema', r: lista(k, l) + ' vanno in colonna nell’ordine della base, ' + vn + ' dopo la barra: una riga per ogni componente.', tav: stato(t, t.da), vedi: f }].concat(T.riduci(t, f));
  if (s.tipo === 'nessuna') return A.concat([{ t: 'Che cosa dice l’ultima riga?', r: '0 uguale a un numero diverso da 0: il sistema è impossibile. ' + vn + ' <b>non ha coordinate</b>, perché non è una combinazione di ' + lista(k, l) + '.', vedi: fine }]);
  if (s.tipo !== 'unica') return A.concat([{ t: 'C’è un pivot in ogni colonna?', r: 'No: il sistema ha infinite soluzioni, ' + coppia(k) + ' = ' + tutte(s.x0, T.relazioni(X)) + '. ' + lista(k, l) + ' sono dipendenti (' + relazione(X, l) + '): <b>non sono una base</b>.', vedi: fine }]);
  A.push({ t: 'Leggi le coordinate di ' + vn, chiedi: { forma: 'vettore', att: s.x0, coord: xs(k), etichetta: 'coordinate' }, r: valori(s.x0) + ': le coordinate di ' + vn + ' sono <b>' + fvh(s.x0) + '</b>.', vedi: fine }, { t: 'Controllo: rifai la somma', r: esteso(s.x0, X) + ' = ' + fvh(e.v) + '.', vedi: dopo });
  if (e.ordine) A.push({ t: 'E nella base con l’ordine opposto, (' + nomiE(k, l).reverse().join(', ') + ')?', chiedi: { forma: 'vettore', att: s.x0.slice().reverse(), coord: xs(k), etichetta: 'coordinate' }, r: 'Il vettore e la scrittura sono gli stessi, ma i numeri si elencano nell’ordine della base: <b>' + fvh(s.x0.slice().reverse()) + '</b>. Per questo le basi vanno ordinate.', vedi: dopo }); return A;
 },
 formula: function (e) {
  var X = e.X, k = X.length, n = X[0].length, l = e.nm || 'e', Ln = e.lett || T.lettere(n), P = '(' + Ln.join(', ') + ')', t = T.tabella(X, n, 'xyz', null, nomiE(k, l)), s = C.risolvi(C.trasposta(X), e.v), f = e.n ? { tema: 'coord', cop: { x: 1, B: 1, v: 1 } } : null, A; if (e.n) f = { tema: 'coord', cop: { x: 1, B: 1 } };
  A = [{ t: 'Cerca le coordinate di un vettore qualsiasi ' + P + ': mettilo dopo la barra', r: 'I conti si fanno una volta sola, con le lettere al posto dei numeri.', tav: stato(t, t.da), vedi: f }];
  if (T.base(X).length < k || k < n) return A.concat([{ t: 'Riduci a scalini', r: mosse(t.giu), tav: stato(t, t.scalini, t.giu), vedi: f }, { t: 'C’è un pivot in ogni riga e in ogni colonna?', r: 'No: ' + T.quanti(t.piv.length, k) + ' e ' + n + ' righe. ' + lista(k, l) + ' <b>non sono una base</b> di ' + T.rn(n) + ', quindi una formula per tutti i vettori non c’è.', vedi: e.n ? { tema: 'base', corre: true } : null }]);
  return A.concat(T.riduci(t, f)).concat([{ t: 'Leggi la formula: una coordinata per riga', r: t.ridotta.map(function (r, i) { return xn(i) + ' = <b>' + T.linH(r[k].lin, true, Ln) + '</b>'; }).join(', ') + '.', vedi: f },
   { t: 'Usa la formula per v = ' + fv(e.v), chiedi: { forma: 'vettore', att: s.x0, coord: xs(k), etichetta: 'coordinate' }, r: valori(s.x0) + ': le coordinate sono <b>' + fvh(s.x0) + '</b>. Controllo: ' + esteso(s.x0, X) + ' = ' + fvh(e.v) + '.', vedi: e.n ? { tema: 'coord', corre: true } : null }]);
 },
 base: function (e) {
  var X = e.X, k = X.length, n = X[0].length, l = e.nm || 'e', nm = nomiE(k, l), f = { tema: 'base', cop: { x: 1, B: 1, v: 1 } }, fine = { tema: 'base', corre: true }, A = [], Z = seq(k).filter(function (j) { return C.isNull(X[j]); }), t = T.tabella(X, n, '0', null, nm), r = t.piv.length, U = T.base(X);
  if (e.da) A.push({ t: 'Scrivi ogni vettore con le sue coordinate nella base {e₁, e₂, e₃}', r: e.da.map(function (s, j) { return nm[j] + ' = ' + s + ' diventa ' + fv(X[j]); }).join(', ') + '. V è isomorfo a R³ (Prop. 9.10): basta fare i conti con questi numeri.', vedi: f });
  A.push({ t: 'Quanti vettori sono, e quanti ne servono?', r: k + ' vettori, dim ' + T.rn(n) + ' = ' + n + '. ' + (k === n ? 'Il numero è giusto, quindi basta una verifica sola (Prop. 9.8): controlla se sono indipendenti.' : k > n ? 'Sono troppi: più di ' + n + ' vettori sono sempre dipendenti. <b>Non è una base</b> di ' + T.rn(n) + '. Resta da vedere che cosa generano.' : 'Sono pochi: con meno di ' + n + ' vettori non si genera ' + T.rn(n) + '. <b>Non è una base</b> di ' + T.rn(n) + '. Resta da vedere se sono indipendenti.'), vedi: f });
  if (Z.length) return A.concat([{ t: 'C’è il vettore nullo?', r: 'Sì: ' + nm[Z[0]] + ' = 0, e allora 1·' + nm[Z[0]] + ' = 0 è una relazione con un coefficiente diverso da 0. Sono dipendenti: <b>non è una base</b> di ' + T.rn(n) + '.', vedi: fine }]);
  A.push({ t: 'Mettili in colonna e riduci a scalini', r: mosse(t.giu), tav: stato(t, t.scalini, t.giu), vedi: f });
  A.push({ t: 'Quanti pivot ci sono?', chiedi: { forma: 'numero', att: C.Q(r), etichetta: 'pivot' }, r: T.quanti(r, k) + '. ' + (r === k ? 'Uno per ogni colonna: sono <b>indipendenti</b>. ' : 'Una colonna senza pivot è una combinazione delle altre: ' + relazione(X, l) + ', quindi sono <b>dipendenti</b>. ') + (r === k && k === n ? 'Con ' + n + ' vettori indipendenti in ' + T.rn(n) + ' hai <b>una base di ' + T.rn(n) + '</b>.' : (r === n ? 'Generano ' + T.rn(n) + ', ma ' : 'Generano solo ' + T.nome(U, n) + ': ') + '<b>non è una base</b> di ' + T.rn(n) + '.') + (e.da ? ' Lo stesso vale in V: {' + e.da.join(', ') + '} ' + (r === k ? '<b>è una base</b>' : '<b>non è una base</b>') + ' di V.' : ''), vedi: fine }); return A;
 },
 insiemi: function (e) {
  var n = e.dim, N = T.rn(n); return e.gruppi.map(function (G) {
   var X = G[1].map(V), k = X.length, l = G[3] || 'e', nm = nomiE(k, l), t = T.tabella(X, n, '0', null, nm), r = t.piv.length, w = k > 1 && k < 4 ? { n: 10 * n + k, X: G[1], v: G[2], nm: l, tema: 'base', corre: true } : null;
   return { t: G[0] + ': ' + (k === 1 ? 'genera ' + N + '? È indipendente?' : 'generano ' + N + '? Sono indipendenti?'), tav: stato(t, t.scalini, t.giu), vedi: w,
    r: (k === 1 ? T.quanti(1, 1) + ': un vettore solo, diverso da 0, è indipendente. Ma genera solo ' + T.nome(T.base(X), n) + '. ' : T.quanti(r, k) + ': ' + (r === k ? 'indipendenti' : 'dipendenti, ' + relazione(X, l)) + '. ' + (r === n ? 'Generano ' + N + '. ' : 'Generano solo ' + T.nome(T.base(X), n) + '. ')) + (r === k && r === n ? '<b>È una base</b> di ' + N + '.' : '<b>Non è una base</b> di ' + N + '.') };
  });
 },
 poli: function (e) { var f = e.n ? { tema: 'coord', cop: { x: 1, B: 1 } } : null, A = [{ t: e.trad[0], r: e.trad[1], vedi: f }]; (e.parti || [{}]).forEach(function (p) { A = A.concat(CHE.coord(dati(unisci(unisci({}, e), p)), p)); }); return A; },
 piano: function (e) {
  var S = T.sotto(e.S, 3), f = { tema: 'base', cop: { x: 1, B: 1, v: 1, e: 1 }, ob: S.base.map(num) }, A = T.passiGen(S, 'W', f), k = e.X.length, F = T.liberi(T.sistema(S.eq, 3), 3), Ln = T.lettere(3), K = C.risolvi(C.trasposta(e.X), e.v).x0;
  return A.concat([{ t: 'Questi generatori sono una base di W?', r: 'Sì. ' + T.elenco(e.X.map(function (x, j) { return en(j) + ' = ' + fvh(x); }), 'ed') + ' generano W e sono indipendenti: ' + T.elenco(F.map(function (j, i) { return 'la ' + Ln[j] + ' è 1 solo in ' + en(i); })) + '. dim W = <b>' + k + '</b>, anche se W sta in R³.', vedi: { tema: 'base', cop: { v: 1, x: 1 } } },
   { t: 'Quali sono le coordinate di ' + fv(e.v) + ' in questa base di W?', chiedi: { forma: 'vettore', att: K, coord: xs(k), etichetta: 'coordinate' }, r: 'Con questa base si leggono subito: sono i valori di ' + T.elenco(F.map(function (j) { return Ln[j]; })) + ', cioè <b>' + fvh(K) + '</b>. Controllo: ' + esteso(K, e.X) + ' = ' + fvh(e.v) + '.', vedi: { tema: 'coord', corre: true } }]);
 }
};
function ricetta(e) { return CHE[e.che](e); }
var CALC = [['coord', 'le coordinate di v'], ['formula', 'la formula delle coordinate'], ['base', 'se è una base']];

/* ---------------------------------------------------------------- domande a caso */
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function uno(a) { return a[Math.floor(Math.random() * a.length)]; }
function rV(n, k) { var v; do { v = seq(n).map(function () { return rnd(-k, k); }); } while (!v.some(Boolean)); return V(v); }
function piccoli(v, k) { return v.every(function (x) { return x.d === BigInt(1) && Math.abs(C.toNum(x)) <= k; }); }
/* k vettori di Rⁿ di rango r, tutti diversi da 0 e fra loro; per una base coordinate con denominatori piccoli */
function rX(n, k, r) {
 var X, R, D; for (;;) { do { R = seq(r).map(function () { return rV(n, 2); }); } while (C.rank(R) < r); X = R.slice(); while (X.length < k) X.push(T.comb(R, R.map(function () { return C.Q(uno([-2, -1, 1, 1, 2, 0])); }))); X = L.rimescola ? L.rimescola(X, Math.random) : X;
  if (X.some(function (x, i) { return C.isNull(x) || !piccoli(x, 4) || X.some(function (y, j) { return j < i && C.veq(x, y); }); })) continue; if (r === k && k === n) { D = T.unita(n).map(function (u) { return C.risolvi(C.trasposta(X), u).x0; }); if (D.some(function (x) { return x.some(function (y) { return y.d > BigInt(n === 2 ? 5 : 3); }); }) || D.every(function (x) { return x.filter(function (y) { return !C.isZ(y); }).length === 1; })) continue; } return X; }
}
function detti(X, l) { return T.elenco(X.map(function (x, j) { return en(j, l) + ' = ' + fv(x); }), 'ed'); }
function baseO(X) { return '(' + nomiE(X.length).join(', ') + ')'; }
var TIPI = [['base', 'sono una base?'], ['quante', 'quante scritture ha v'], ['coord', 'calcola le coordinate'], ['leggi', 'leggi le coordinate sulla griglia'], ['chi', 'dalle coordinate al vettore'], ['ordine', 'cambia l’ordine della base'], ['somma', 'coordinate di una combinazione']];
function domanda(tipo) {
 var d = { tipo: tipo }, X, v, K, n, k, r, N, e, w, y, o, z; function chiudi(a) { d.e = dati({ n: 10 * n + k, X: X.map(num), v: num(v), w: w ? num(w) : null }); return unisci(d, a); }
 if (tipo === 'base') {
  o = uno([0, 0, 1, 2, 3, 3]); z = [[[2, 2, 2], [3, 3, 3]], [[2, 3, 2]], [[3, 2, 2]], [[2, 2, 1], [3, 3, 2], [3, 3, 2], [2, 3, 1], [3, 2, 1]]][o]; z = uno(z); n = z[0]; k = z[1]; r = z[2]; X = rX(n, k, r); N = T.rn(n);
  do { v = o === 2 ? rV(n, 3) : T.comb(X, seq(k).map(function () { return C.Q(rnd(-1, 2)); })); } while (C.isNull(v) || !piccoli(v, 6) || o === 2 && T.dentro(T.base(X), v)); w = v;
  return chiudi({ tool: 'cbase', testo: 'In ' + N + ' prendi ' + detti(X) + '. Che cosa sono?', opz: ['una base di ' + N, 'generano ' + N + ', ma sono dipendenti', 'sono indipendenti, ma non generano ' + N, 'né indipendenti né generatori di ' + N], ok: o,
   spiega: 'In colonna danno ' + T.quanti(r, k) + ' (e ' + n + ' righe). ' + (r === k ? 'Un pivot per colonna: indipendenti. ' : 'Dipendenti: ' + relazione(X) + '. ') + (r === n ? 'Un pivot per riga: generano ' + N + '.' : 'Generano solo ' + T.nome(T.base(X), n) + '.'), vedi: { tema: 'base', cop: { x: 1, B: 1, v: 1 } }, dopo: { tema: 'base', corre: true }, parte: 'base' });
 }
 if (tipo === 'quante') {
  o = rnd(0, 2); z = uno([[[2, 2, 1], [3, 3, 2], [3, 2, 2], [3, 2, 2], [2, 3, 1]], [[2, 2, 2], [3, 3, 3], [3, 2, 2]], [[2, 2, 1], [3, 3, 2], [2, 3, 2], [2, 3, 2], [3, 2, 1]]][o]); n = z[0]; k = z[1]; r = z[2];
  do { X = rX(n, k, r); v = o ? T.comb(X, seq(k).map(function () { return C.Q(rnd(-2, 2)); })) : rV(n, 3); } while (C.isNull(v) || !piccoli(v, 6) || !o && T.dentro(T.base(X), v)); w = v; e = C.risolvi(C.trasposta(X), v);
  return chiudi({ tool: 'cbase', testo: detti(X) + ', v = ' + fv(v) + '. In quanti modi si può scrivere v = ' + generica(k) + '?', opz: ['nessuno', 'uno solo', 'infiniti'], ok: o, spiega: o ? (o === 1 ? 'Sono indipendenti e v sta nel loro span: v = ' + T.scriviComb(e.x0, nomiE(k)) + ' e basta.' : 'v = ' + T.scriviComb(e.x0, nomiE(k)) + ', ma i vettori sono dipendenti (' + relazione(X) + '): sommando la relazione si trovano altre scritture. Tutte: ' + tutte(e.x0, T.relazioni(X)) + '.') : 'Il sistema è impossibile: v non sta in quello che generano, ' + T.nome(T.base(X), n) + '.', vedi: { tema: 'base', cop: { x: 1, B: 1 } }, dopo: { tema: 'base', corre: true }, parte: 'base' });
 }
 if (tipo === 'leggi' || tipo === 'chi' && Math.random() < 0.5) { n = k = 2; } else if (tipo === 'somma' || tipo === 'ordine') { n = k = tipo === 'ordine' ? 3 : uno([2, 3]); } else { z = uno([[2, 2], [2, 2], [3, 3], [3, 2]]); n = z[0]; k = z[1]; }
 do { X = rX(n, k, k); K = V(seq(k).map(function () { return rnd(-3, 3); })); v = T.comb(X, K); y = V(seq(k).map(function () { return rnd(-2, 2); })); w = T.comb(X, y); } while (C.isNull(v) || C.isNull(w) || !piccoli(v, n === 2 ? 5 : 6) || !piccoli(w, 6) || K.filter(function (x) { return !C.isZ(x); }).length < (k > 2 && tipo !== 'ordine' ? 2 : k) || tipo === 'ordine' && (C.eq(K[0], K[1]) || C.eq(K[1], K[2]) || C.eq(K[0], K[2])));
 var W = k < n ? ' Sono una base di un piano W, e v sta in W.' : '', giu = { vedi: { tema: 'coord', cop: { x: 1 } }, dopo: { tema: 'coord', corre: true }, parte: 'coord' };
 if (tipo === 'coord') return chiudi(unisci({ tool: 'ccoord', testo: detti(X) + ', v = ' + fv(v) + '.' + W + ' Scrivi le coordinate di v nella base ' + baseO(X) + '.', forma: 'vettore', att: K, coord: xs(k), etichetta: 'coordinate di v', spiega: 'Risolvi ' + generica(k) + ' = v. Controllo: ' + esteso(K, X) + ' = ' + fvh(v) + '.' }, giu));
 if (tipo === 'leggi') return chiudi(unisci({ tool: 'ccoord', testo: 'La griglia a sinistra è fatta con e₁ ed e₂. Conta i passi: quali sono le coordinate di v nella base (e₁, e₂)?', forma: 'vettore', att: K, coord: xs(2), etichetta: 'coordinate di v', spiega: 'Dall’origine ' + (C.isZ(K[0]) ? '' : fq(C.abs(K[0])) + (C.eq(C.abs(K[0]), 1) ? ' passo' : ' passi') + (C.sgn(K[0]) < 0 ? ' contro e₁' : ' lungo e₁') + ', poi ') + fq(C.abs(K[1])) + (C.eq(C.abs(K[1]), 1) ? ' passo' : ' passi') + (C.sgn(K[1]) < 0 ? ' contro e₂' : ' lungo e₂') + ': v = ' + T.scriviComb(K, nomiE(2)) + '.' }, giu));
 if (tipo === 'chi') return chiudi({ tool: 'ccoord', testo: detti(X) + '. Nella base ' + baseO(X) + (k < n ? ' di un piano di R³' : '') + ' il vettore v ha coordinate ' + fv(K) + '. Chi è v?', forma: 'vettore', att: v, coord: T.lettere(n), etichetta: 'v', spiega: 'v = ' + T.scriviComb(K, nomiE(k)) + ' = ' + esteso(K, X) + ' = ' + fvh(v) + '.', vedi: { tema: 'coord', cop: { v: 1 } }, dopo: { tema: 'coord', corre: true }, parte: 'coord' });
 if (tipo === 'ordine') { o = uno([[1, 0, 2], [2, 1, 0], [0, 2, 1], [1, 2, 0], [2, 0, 1]]); return chiudi({ tool: 'ccoord', testo: 'Nella base (e₁, e₂, e₃) di R³ il vettore v ha coordinate ' + fv(K) + '. Quali coordinate ha nella base (' + o.map(function (j) { return en(j); }).join(', ') + ')?', forma: 'vettore', att: o.map(function (j) { return K[j]; }), coord: ['1ª', '2ª', '3ª'], etichetta: 'coordinate di v', spiega: 'La scrittura non cambia: v = ' + T.scriviComb(K, nomiE(3)) + '. I numeri si elencano nell’ordine della nuova base.', vedi: { tema: 'coord' }, dopo: { tema: 'coord', corre: true } }); }
 var a = uno([1, 2, 2, 3, -1]), b = uno(a === 1 ? [-1, 2, -2, 3] : [1, -1, 2, -2]), S = C.vadd(C.vscale(C.Q(a), K), C.vscale(C.Q(b), y)), c = B.comb([[a, 'v'], [b, 'w']]);
 return chiudi({ tool: 'ccoord', testo: 'In una base di ' + T.rn(n) + ' v ha coordinate ' + fv(K) + ' e w ha coordinate ' + fv(y) + '. Quali coordinate ha ' + c + '?', forma: 'vettore', att: S, coord: xs(k), etichetta: 'coordinate', spiega: 'Le coordinate si combinano come i vettori: ' + per(C.Q(a), fvh(K)) + ' + ' + per(C.Q(b), fvh(y)) + ' = ' + fvh(S) + '. Non serve sapere qual è la base.', vedi: { tema: 'iso', cop: { x: 1 } }, dopo: { tema: 'iso', corre: true } });
}

/* ---------------------------------------------------------------- sfide */
/* prova(q) → [riuscita, che cosa manca];  va: che cosa cambia con "Mostra" */
var M1 = [[2, 1], [-1, 1]], M2 = [[1, 1], [1, -1]], M5 = [[1, 0], [0, 1], [1, 1]];
var SFIDE = [
 { nome: '1 · Arriva in b', tool: 'ccoord', e: dati({ n: 22, X: M1, v: [2, 1] }), vedi: { tema: 'coord', cop: { dice: 1 }, mano: { x: 1 }, meta: [1, 5] }, fine: dati({ n: 22, X: M1, v: [1, 5] }), testo: 'La base è e₁ = (2, 1), e₂ = (−1, 1). Muovi le coordinate x, a destra, finché v arriva in b = (1, 5).', aiuto: 'Sulla griglia obliqua: quanti passi di e₁ e quanti di e₂ portano da 0 a b?', spiega: 'x = (2, 3): 2e₁ + 3e₂ = (4 − 3, 2 + 3) = (1, 5).',
  prova: function (q) { return C.veq(q.v, q.meta) ? [true] : [false, 'Adesso v = ' + fv(q.v) + '.']; }, va: { x: [2, 3] } },
 { nome: '2 · Le coordinate che vuoi', tool: 'ccoord', e: dati({ n: 22, X: M2, v: [2, 2] }), vedi: { tema: 'coord', cop: { dice: 1 }, mano: { v: 1 }, segno: [-1, 2] }, fine: dati({ n: 22, X: M2, v: [1, -3] }), testo: 'e₁ = (1, 1), e₂ = (1, −1). Sposta v, a sinistra, in modo che le sue coordinate diventino (−1, 2).', aiuto: 'Un passo contro e₁, poi due passi lungo e₂.', spiega: 'v = −e₁ + 2e₂ = (−1 + 2, −1 − 2) = (1, −3).',
  prova: function (q) { return q.K && C.veq(q.K, q.segno) ? [true] : [false, 'Adesso le coordinate sono ' + fv(q.K) + '.']; }, va: { v: [1, -3] } },
 { nome: '3 · Cambia la base, non il vettore', tool: 'ccoord', e: dati({ n: 22, X: [[1, 1], [0, 1]], v: [3, 1] }), vedi: { tema: 'coord', cop: { dice: 1 }, mano: { e: [1] }, segno: [1, 2] }, fine: dati({ n: 22, X: [[1, 1], [1, 0]], v: [3, 1] }), testo: 'v = (3, 1) ed e₁ = (1, 1) stanno fermi. Sposta e₂ in modo che le coordinate di v diventino (1, 2).', aiuto: 'Deve valere e₁ + 2e₂ = v, quindi 2e₂ = v − e₁.', spiega: 'e₂ = (v − e₁)/2 = (1, 0). Il vettore è lo stesso: sono cambiate le coordinate perché è cambiata la base.',
  prova: function (q) { return q.ind && C.veq(q.K, q.segno) ? [true] : [false, q.ind ? 'Adesso le coordinate di v sono ' + fv(q.K) + '.' : 'Adesso e₁ ed e₂ non sono una base.']; }, va: { e: [1, [1, 0]] } },
 { nome: '4 · Rendila una base', tool: 'cbase', e: dati({ n: 33, X: [[1, 0, 1], [0, 1, 1], [1, 1, 2]], v: [1, 1, 2] }), vedi: { tema: 'base', cop: { v: 1, x: 1, dice: 1 }, mano: { e: [2] } }, fine: dati({ n: 33, X: [[1, 0, 1], [0, 1, 1], [1, 1, 0]], v: [1, 1, 2] }), testo: 'e₁ = (1, 0, 1), e₂ = (0, 1, 1), e₃ = (1, 1, 2) stanno in un piano. Sposta solo e₃ e ottieni una base di R³.', aiuto: 'Il piano dei primi due è x + y − z = 0: e₃ deve uscirne.', spiega: 'Per esempio e₃ = (1, 1, 0). Se e₁ ed e₂ sono indipendenti e e₃ non sta in ⟨e₁, e₂⟩, tutti e tre sono indipendenti (Prop. 9.2), e tre bastano in R³.',
  prova: function (q) { return q.base ? [true] : [false, C.isNull(q.X[2]) ? 'e₃ = 0 non va: il vettore nullo rende dipendente qualsiasi insieme.' : 'e₃ sta ancora nel piano di e₁ ed e₂: ' + relazione(q.X) + '.']; }, va: { e: [2, [1, 1, 0]] } },
 { nome: '5 · Un’altra scrittura', tool: 'cbase', e: dati({ n: 23, X: M5, v: [2, 1] }), vedi: { tema: 'base', x: [2, 1, 0], cop: { dice: 1, s: 1 }, mano: { x: 1 }, meta: [2, 1], diversa: [2, 1, 0], libera: 1 }, testo: 'e₁ = (1, 0), e₂ = (0, 1), e₃ = (1, 1) e b = (2, 1) = 2e₁ + e₂. Trova un’altra terna x, diversa da (2, 1, 0), che porta in b.', aiuto: 'e₁ + e₂ − e₃ = 0: se ne aggiungi un multiplo il punto di arrivo non cambia.', spiega: 'Per esempio (1, 0, 1): e₁ + e₃ = (2, 1). Vanno bene tutte le terne (2, 1, 0) + t(1, 1, −1): tre vettori di R² sono sempre dipendenti.',
  prova: function (q) { return !C.veq(q.v, q.meta) ? [false, 'Adesso si arriva in ' + fv(q.v) + '.'] : C.veq(q.K, q.diversa) ? [false, 'È ancora la terna di partenza, (2, 1, 0).'] : [true]; }, va: { x: [1, 0, 1] } },
 { nome: '6 · Infinite scritture', tool: 'cbase', e: dati({ n: 33, X: [[1, 1, 0], [0, 1, 1], [1, 0, 0]], v: [1, 2, 1] }), vedi: { tema: 'base', cop: { x: 1, dice: 1 }, mano: { e: [2] } }, fine: dati({ n: 33, X: [[1, 1, 0], [0, 1, 1], [1, 0, -1]], v: [1, 2, 1] }), testo: 'e₁ = (1, 1, 0), e₂ = (0, 1, 1), e₃ = (1, 0, 0) sono una base e v = (1, 2, 1) ha una scrittura sola. Sposta e₃, senza metterlo in 0, in modo che v ne abbia infinite.', aiuto: 'v = e₁ + e₂. Le altre scritture ci sono solo se i tre vettori sono dipendenti.', spiega: 'Per esempio e₃ = e₁ − e₂ = (1, 0, −1), nel piano x − y + z = 0 dei primi due. Alla scrittura e₁ + e₂ si può aggiungere t(e₁ − e₂ − e₃) = 0.',
  prova: function (q) { return C.isNull(q.X[2]) ? [false, 'e₃ = 0 non vale: scegline uno diverso da 0.'] : q.ind ? [false, 'I tre vettori sono ancora una base: v ha una scrittura sola.'] : [true]; }, va: { e: [2, [1, 0, -1]] } },
 { nome: '7 · Una base del piano', tool: 'cbase', e: dati({ n: 32, X: [[1, -1, 0], [1, 1, 1]], v: [1, -1, 0] }), vedi: { tema: 'base', cop: { v: 1, x: 1, dice: 1 }, mano: { e: [1] }, ob: [[1, -1, 0], [0, 1, -1]] }, fine: dati({ n: 32, X: [[1, -1, 0], [0, 1, -1]], v: [1, -1, 0] }), testo: 'W è il piano x + y + z = 0, bianco. e₁ = (1, −1, 0) è già in W: sposta e₂ in modo che (e₁, e₂) sia una base di W.', aiuto: 'e₂ deve stare in W, cioè avere somma delle coordinate 0, e non essere un multiplo di e₁.', spiega: 'Per esempio e₂ = (0, 1, −1). dim W = 2: due vettori indipendenti di W sono già una base di W.',
  prova: function (q) { return T.uguali(q.Sp, q.ob) ? [true] : [false, T.dentro(q.ob, q.X[1]) ? 'e₂ è un multiplo di e₁: generano solo una retta.' : 'e₂ non sta in W: la somma delle sue coordinate è ' + fq(q.X[1].reduce(C.add, C.ZERO)) + '.']; }, va: { e: [1, [0, 1, -1]] } }
];
var TEMI = [['coord', 'Coordinate'], ['base', 'È una base?'], ['iso', 'Somme']];
var DICE = {
 coord: 'Le coordinate di v sono i numeri che servono per scriverlo con la base. Se cambi la base, v resta dov’è e le coordinate cambiano.',
 base: 'Una base genera (ogni v ha almeno una scrittura) ed è indipendente (ne ha al massimo una). A destra ci sono tutte le scritture di v.',
 iso: 'Le coordinate di v + w sono la somma delle coordinate. Per questo V si comporta come Rᵏ: la base decide solo come si passa dall’uno all’altro.'
};

/* ================================================================ interfaccia */
function mount(el, esito, dt) {
 var F = {}; // campi dei pannelli, da tenere uguali alle figure
 function metti(Z, a) { var n = Z.st.n; Z.st.d[n] = unisci(unisci({}, Z.st.d[n]), a); }
 function vivo(f) { return f && f.el.isConnected; } // i campi di un pannello chiuso non si aggiornano: possono avere un altro numero di caselle
 function campi(q) { if (vivo(F.v)) F.v.metti(q.v); if (vivo(F.w)) F.w.metti(q.w); if (vivo(F.x) && q.K) F.x.metti(q.K); if (F.e) F.e.forEach(function (x) { if (vivo(x.f)) x.f.metti(q.X[x.j]); }); }
 function fatto(Z) { campi(Z.st.q); Z.agg(); }
 function mettiV(v, Z) { var q = Z.st.q, prima = come(q); q.v = v; aggiorna(q); if (Z.st.modo === 'esplora') metti(Z, { v: v }); if (come(q) !== prima) Z.comandi(); fatto(Z); }
 function mettiW(w, Z) { var q = Z.st.q; q.w = w; aggiorna(q); metti(Z, { w: w }); fatto(Z); }
 /* con i vettori dipendenti v resta fermo e x si muove fra le sue scritture; se no x porta v con sé */
 function mettiX(K, Z) { var q = Z.st.q; q.K = K; q.x = num(K); if (!fisso(q)) { q.v = T.comb(q.X, K); aggiorna(q); if (Z.st.modo === 'esplora') metti(Z, { v: q.v }); } fatto(Z); }
 function mettiE(j, x, Z) { var q = Z.st.q, prima = come(q); q.X = q.X.slice(); q.X[j] = x; aggiorna(q); if (Z.st.modo === 'esplora') { metti(Z, { X: q.X }); Z.mia(); } if (come(q) !== prima) Z.comandi(); fatto(Z); }
 /* da questo dipende quali cursori ci sono: vanno rifatti prima di rileggere i loro valori */
 function come(q) { return [q.ind, q.Ker.length, !!q.K].join(); }
 function campoE(Z, J) { var guida = Z.st.modo === 'Guidato', X = guida ? Z.st.d[Z.st.n].X : Z.st.q && Z.st.modo !== 'esplora' ? Z.st.q.X : Z.st.d[Z.st.n].X; F.e = (J || seq(X.length)).map(function (j) { return { j: j, f: B.vettore({ nome: en(j), colore: COL[j], val: X[j], onch: function (x) { if (guida) { var Y = Z.st.d[Z.st.n].X.slice(); Y[j] = x; metti(Z, { X: Y }); Z.mia(); Z.passi(); } else { mettiE(j, x, Z); Z.allarga(); } } }) }; }); return F.e.map(function (x) { return x.f.el; }); }
 function campoV(Z, l) { var guida = Z.st.modo === 'Guidato', val = Z.st.modo === 'sfida' ? Z.st.q[l] : Z.st.d[Z.st.n][l]; F[l] = B.vettore({ nome: l, colore: l === 'v' ? '#eef1fb' : ROSA, val: val, onch: function (x) { if (guida) { metti(Z, { v: x }); Z.passi(); } else { (l === 'v' ? mettiV : mettiW)(x, Z); Z.allarga(); } } }); return F[l].el; }
 function campoX(Z) { F.x = B.vettore({ nome: 'x', colore: '#eef1fb', val: Z.st.q.K, coord: xs(3), onch: function (x) { mettiX(x, Z); Z.allarga(); } }); return F.x.el; }
 function parametri(q) { return T.inSpan(q.Ker, C.vadd(q.K, q.p.map(C.neg))).k; }
 function va(q, Z) {
  var t = tema(q), K = q.K, d = q.Ker[0] && num(q.Ker[0]), a; if (t === 'base' && K && d) { a = ampiezza(q, d, [Z.ora(0).E, Z.ora(1).E]); Z.corri([{ dur: 4, prima: function (x) { x.muove = true; }, fa: function (f, x) { x.t = a * Math.sin(2 * Math.PI * f); x.x = num(K).map(function (y, i) { return y + x.t * d[i]; }); } }], function (x) { x.muove = false; x.x = num(K); }); return; }
  if (t === 'base' && !K) { Z.agg(); return; } var da = q.f < 1 ? q.f : 0; Z.corri([{ dur: Math.max(0.5, (t === 'iso' ? 2.6 : 0.9 * q.X.length + 0.3) * (1 - da)), fa: function (f, x) { x.f = da + (1 - da) * f; } }], function (x) { x.f = 1; });
 }
 return g.AlgLab.monta(el, esito, dt, {
  blocco: 'b6', intro: 'A sinistra ci sono i vettori, a destra le loro coordinate. La base fa da traduttore: ogni v ha una scrittura e una sola. Che cosa succede se non è una base?', file: 'coordinate', nome: [{ 2: 'Il piano con la griglia della base', 3: 'Lo spazio con i vettori della base' }, { 2: 'Le coordinate, nel piano', 3: 'Le coordinate, nello spazio' }], vista: [null, { 2: { assi: xs(2) } }], stato: { sposta: true },
  dove: { nome: 'Quanti vettori, e dove', nomi: { 22: '2 in R²', 33: '3 in R³', 32: '2 in R³', 23: '3 in R²' } }, due: function (q, l) { return l ? 'coordinate ' + coppia(lato(q, 1)) : tema(q) === 'coord' && !q.gen && !q.cop.B ? T.nome(q.Sp, 3) + ' in R³' : T.rn(lato(q, 0)); },
  esempi: ESEMPI, prendi: function (e) { return { n: e.n, X: e.X, v: e.v, w: e.w }; }, nomeMia: 'i miei vettori', nomeEsercizioMio: 'con i miei vettori', temi: TEMI, dice: DICE, calc: CALC, parteDi: function (st) { return st.tema === 'base' ? 'base' : 'coord'; }, esercizi: ESERCIZI, tipi: TIPI, domanda: domanda, ricetta: ricetta,
  colore: function (x) { var j = /^[a-w](.)$/.exec(x); return j ? COL['₁₂₃'.indexOf(j[1])] || '' : ''; }, casella: function (x, e) { return T.casella(x, e && e.lett); }, quadro: quadro, figura: figura, titolo: titolo, legenda: legenda, descrivi: descrivi, grandezza: grandezza, guarda: guarda,
  libera: function (st) { return { tema: st.tema, mano: { v: 1, w: 1, x: 1, e: st.sposta ? seq(st.n % 10) : null } }; },
  maniglie: function (q, Z, l) {
   var a = q.mano || {}, M = [], n = lato(q, l), t = tema(q), lim = Math.max(3, Math.floor(Z.ora(l).E)), passo = n === 2 ? 0.5 : 1, U = q.F, p; if (Z.st.modo === 'Guidato' || Z.st.modo === 'prevedi') return M;
   if (!l) {
    if (a.e) a.e.forEach(function (j) { M.push({ id: 'e' + j, nome: en(j, q.nm), p: q.F[j].slice(), passo: 1, lim: lim, metti: function (x) { mettiE(j, V(x), Z); } }); });
    if (a.v && !q.cop.v) vett('v', q.v, function (x) { mettiV(x, Z); }); if (a.w && t === 'iso') vett('w', q.w, function (x) { mettiW(x, Z); }); return M;
   }
   if (!a.x || q.cop.x || !q.K) return M; if (fisso(q)) { if (q.Ker.length === 1) { p = num(q.Ker[0]); M.push({ id: 'x', nome: 'x', su: { p: num(q.p), v: p }, t: C.toNum(parametri(q)[0]), passo: 0.5, da: -4, a: 4, metti: function (s) { mettiX(C.vadd(q.p, C.vscale(C.q(Math.round(s * 2), 2), q.Ker[0])), Z); } }); } return M; }
   M.push({ id: 'x', nome: 'x', p: q.x.slice(), passo: q.meta || n === 3 ? 1 : 0.5, lim: lim, metti: function (x) { mettiX(esatti(x), Z); } }); return M;
   /* in un piano di R³ il vettore resta nel piano della base */
   function vett(id, v, fa) { if (n === 3 && t !== 'base' && !q.gen) { var ab = T.inSpan(q.X, v).k; M.push({ id: id, nome: id, sul: { u: U[0], w: U[1] }, ab: num(ab), passo: 0.5, lim: 4, metti: function (x) { fa(T.comb(q.X, esatti(x))); } }); } else M.push({ id: id, nome: id, p: num(v), passo: passo, lim: lim, metti: function (x) { fa(esatti(x)); } }); }
  },
  clic: function (q, p, Z, l) {
   var a = q.mano || {}, E = Math.floor(Z.ora(l).E), k = l && q.meta ? 1 : 2, x = esatti(p.map(function (y) { return Math.max(-E, Math.min(E, Math.round(y * k) / k)); })); if (Z.st.modo !== 'esplora' && Z.st.modo !== 'sfida' || Z.st.vinta) return; if (!l && a.v && !q.cop.v) mettiV(x, Z); if (l && a.x && !q.cop.x && !fisso(q)) mettiX(x, Z);
  },
  comandi: function (q, Z) {
   var M = Z.st.modo, t = tema(q), sf = M === 'sfida' && !Z.st.vinta, k = q.X.length, X = seq(k).map(function (j) { return { nome: xn(j), colore: COL[j], min: -4, max: 4, passo: q.meta ? 1 : 0.5, val: function (x) { return x.x ? x.x[j] : 0; }, limiti: function (x) { var y = x.x ? x.x[j] : 0; return [Math.min(-4, Math.floor(y)), Math.max(4, Math.ceil(y))]; }, metti: function (x, y) { var K = x.K.slice(); K[j] = C.q(Math.round(y * 2), 2); mettiX(K, Z); } }; });
   if (sf) return q.mano.x ? { cursori: X } : null; if (q.cop.x) return null; if (t === 'iso') return { fila: true, play: function () { return '▶ Stira la griglia'; }, vai: va, cursori: [{ nome: 'da ' + T.rn(k) + ' alla base', min: 0, max: 1, passo: 0.02, val: function (x) { return x.f; }, testo: function (x) { return Math.round(100 * x) + '%'; }, metti: function (x, y) { x.f = y; } }] };
   if (!q.K) return null; if (t === 'base' && !q.ind) return { fila: true, play: function () { return '▶ Cambia scrittura'; }, vai: va, cursori: q.Ker.length > 2 ? [] : q.Ker.map(function (d, i) { return { nome: 'ts'.charAt(i), colore: ORO, min: -4, max: 4, passo: 0.5, val: function (x) { return C.toNum(parametri(x)[i]) + (x.muove && !i ? x.t : 0); }, metti: function (x, y) { var s = parametri(x).slice(); s[i] = C.q(Math.round(y * 2), 2); mettiX(C.vadd(x.p, T.comb(x.Ker, s)), Z); } }; }) };
   return { fila: true, play: function () { return '▶ Costruisci v'; }, vai: va, cursori: M === 'esplora' ? X : [] };
  },
  parti: function (q, w, Z) { va(q, Z); }, ferma: function (q) { q.f = 1; q.muove = false; if (q.K) q.x = num(q.K); },
  pannelli: function (Z) { var st = Z.st; F = {}; return [L.gruppo('', [Z.dove(), Z.menuEsempi()].concat(campoE(Z), [L.interruttore({ nome: 'Trascina anche i vettori ' + lista(st.n % 10), val: st.sposta, onch: function (x) { st.sposta = x; Z.libera(); } }).el])), Z.sezioneTema([campoV(Z, 'v')].concat(st.tema === 'iso' ? [campoV(Z, 'w')] : []))]; },
  campi: function (Z) { F = {}; return [Z.dove(), Z.menuEsempi()].concat(campoE(Z), Z.st.parte === 'base' ? [] : [campoV(Z, 'v')]); },
  scritte: function (q) {
   var n = lato(q, 0), k = q.X.length, R = [], t = tema(q), f, l = insiemeE(q); if (q.base) { f = T.tabella(q.X, n, 'xyz', null, nomiE(k)); R.push(['coordinate di (' + T.lettere(n).join(', ') + ')', '(' + f.ridotta.map(function (r) { return T.linH(r[k].lin); }).join(', ') + ')']); } else R.push([l + ' generano', T.nome(q.Sp, n)]);
   R.push(['dim ' + T.rn(n) + ' = ' + n, k > n ? k + ' vettori: sono troppi' : k < n ? k + ' vettori: sono pochi' : k + ' vettori: il numero giusto']); if (!q.ind) R.push(['relazione', relazione(q.X)]); if (t === 'coord' && q.K) R.push(['nell’ordine opposto', fvh(q.K.slice().reverse())]); if (t === 'base' && q.p && !q.ind) R.push(['tutte le scritture', tutte(q.p, q.Ker)]); return B.dati(R);
  },
  sfide: SFIDE.map(function (s) {
   var a = s.vedi.mano; return unisci(unisci({}, s), { mostra: function (q, Z) { var w = s.va, da, a2; if (w.x || w.v) { da = q.K && num(q.K); a2 = num(w.x ? V(w.x) : C.risolvi(C.trasposta(q.X), V(w.v)).x0); Z.corri([{ dur: 1.4, fa: function (f, x) { x.x = da.map(function (y, i) { return y + (a2[i] - y) * f; }); x.v = esatti4(combF(x.F, x.x)); } }], function (x) { x.K = V(w.x || a2); x.v = T.comb(x.X, x.K); aggiorna(x); campi(x); }); } else mettiE(w.e[0], V(w.e[1]), Z); Z.allarga(); },
    campi: function (Z) { F = {}; return [L.gruppo('Con i numeri', a.x ? [campoX(Z)] : a.v ? [campoV(Z, 'v')] : campoE(Z, a.e))]; } });
  }),
  vinta: function (q) { q.libera = false; q.cop = q.tema === 'base' && q.cop.v ? { v: 1, x: 1 } : {}; }
 });
}
/* numeri qualsiasi, durante un'animazione: esatti fino alla quarta cifra */
function esatti4(l) { return l.map(function (x) { return C.q(Math.round(x * 1e4), 1e4); }); }

g.ALGLAB = g.ALGLAB || {};
g.ALGLAB.coordinate = { mount: mount, _core: { dati: dati, ESEMPI: ESEMPI, ESERCIZI: ESERCIZI, esercizio: esercizio, esempio: esempio, quadro: quadro, aggiorna: aggiorna, tema: tema, figura: figura, legenda: legenda, titolo: titolo, descrivi: descrivi, grandezza: grandezza, guarda: guarda, misto: misto, ricetta: ricetta, CALC: CALC, TIPI: TIPI, domanda: domanda, SFIDE: SFIDE, TEMI: TEMI } };
if (g.AlgLab) g.AlgLab.compiti('AtlasAlgB6', 'coordinate', 'b6', ESERCIZI);
if (typeof module !== 'undefined') module.exports = g.ALGLAB.coordinate;
})(typeof window !== 'undefined' ? window : globalThis);
