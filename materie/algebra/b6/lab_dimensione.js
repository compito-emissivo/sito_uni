/* Laboratorio "Dimensione, nucleo e immagine" (Blocco 6): quanti vettori di una base del dominio finiscono in 0 e quanti fanno l'immagine. A sinistra il dominio Rᵗ, a destra il codominio Rˢ di A(v) = av.
 *  Esplora. Formula della dimensione: una base del dominio un vettore alla volta, gli u vanno in 0 e i v danno una base di Im(A). Basi con Gauss: le mosse di riga lasciano fermo Ker(A) e spostano Im(A),
 *   per questo si prendono le colonne di partenza. Iniettiva, suriettiva: due vettori con la stessa immagine, un punto che non si raggiunge. Ker e Im insieme, quando stanno nello stesso spazio.
 *  Guidato: scheda 10, sistemi omogenei e basi di Ker e Im. Prevedi: domande a caso. Sfida: colonne da spostare.
 * Conti esatti (core/sottospazi.js), impalcatura in core/laboratorio.js (due figure: q.n = 32 vuol dire da R³ a R²; con R⁴ si disegna solo l'altro lato).
 * ALGLAB.dimensione = {mount(el, esito(tool, ok), dati), _core}; parte senza DOM provata in tests/lab_dimensione_b6_test.js. */
(function (g) {
'use strict';
if (!g.AlgLab && typeof require !== 'undefined') { require('../../../js/lab/lab.js'); require('../core/esatto.js'); require('../core/spazio.js'); require('../core/piano.js'); require('../core/righe.js'); require('../core/banco.js'); require('../core/mappe.js'); require('../core/sottospazi.js'); require('../core/laboratorio.js'); }
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, T = g.AlgSotto, m = g.AlgMappe, L = g.Lab || {}, V = C.V, fq = B.fq, fv = B.fv, fvh = B.fvh, seq = T.seq, num = T.num, stato = T.stato, mosse = T.scriviMosse, unisci = g.AlgLab.unisci, lato = g.AlgLab.lato;
var ORO = '#ffd24a', VERDE = '#5fdca0', VIOLA = '#c79bff', ROSA = '#ff8fa8', BIANCO = '#ffffff', COL = m.COLONNE.concat(['#ffd6a0']);
function zero(n) { return seq(n).map(function () { return 0; }); }
function lung(v) { return Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); }
function volte(k, v) { return v.map(function (x) { return k * x; }); }
function piu(a, b) { return a.map(function (x, i) { return x + b[i]; }); }
function av(M, v) { return M.map(function (r) { return C.dot(r, v); }); }
function avN(F, v) { return F.map(function (r) { return r.reduce(function (s, x, j) { return s + x * v[j]; }, 0); }); }
function esatti(l) { return l.map(function (x) { return C.q(Math.round(x * 2), 2); }); }
function formula(M) { return '(' + M.map(function (r) { return m.lin(m.V(r), T.lettere(r.length)); }).join(', ') + ')'; }
function xyz(n) { return '(' + T.lettere(n).join(', ') + ')'; }
function nomi(k, l) { return T.nomi(k, l); }
function nc(k) { return nomi(k, 'c'); }
function insieme(X) { return X.length ? '{' + X.map(fv).join(', ') + '}' : '∅'; }
function insiemeH(X) { return X.length ? '{' + X.map(fvh).join(', ') + '}' : '∅, perché l’unico vettore è 0'; }
function uni(k, n) { return seq(n).map(function (i) { return C.Q(+(i === k)); }); }
/* "nella colonna 2", "nelle colonne 1 e 3" */
function dove(P) { return P.length === 1 ? 'nella colonna ' + (P[0] + 1) : 'nelle colonne ' + T.elenco(P.map(function (j) { return String(j + 1); })); }
function grande(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

/* ---------------------------------------------------------------- dati */
function dati(e) { return unisci(e, { M: e.M ? e.M.map(V) : null, v: V(e.v || (e.n && lato(e, 0) === 2 ? [2, 1] : lato(e, 0) === 4 ? [1, 0, 0, 0] : [1, 1, 2])) }); }
var PXY = [[1, 0, 0], [0, 1, 0], [0, 0, 0]], Q16 = [[1, 2, 1], [1, 2, 3], [2, 4, 4]], SU = [[0, 0, 0], [0, 0, 0], [1, 0, 0]], GIU = [[0, 1, 0], [0, 0, 1], [0, 0, 0]], S11A = [[1, 0, 1, 1], [2, -1, 3, 0], [3, 1, 2, 0]], S11B = [[1, 5, 7], [3, -1, 2], [-5, 7, 3], [4, 4, 9]];
var ESEMPI = [
 ['pxy', 33, 'proiezione sul piano xy', PXY], ['q16', 33, 'seconda colonna doppia della prima', Q16], ['e', 33, 'scheda 10, es. 4: E', [[2, 1, 0], [0, 1, 0], [1, 1, 0]]], ['f', 33, 'scheda 10, es. 4: F', [[2, 1, 0], [0, 1, 1], [1, 0, 1]]], ['su', 33, 'l’immagine sta nel nucleo', SU], ['giu', 33, 'il nucleo sta nell’immagine', GIU], ['r1', 33, 'tutto su una retta', [[1, 1, -1], [2, 2, -2], [0, 0, 0]]], ['nulla', 33, 'trasformazione nulla', [[0, 0, 0], [0, 0, 0], [0, 0, 0]]],
 ['a', 32, 'scheda 10, es. 4: A', [[2, 1, 1], [1, -1, 0]]], ['b', 32, 'scheda 10, es. 4: B', [[1, -2, 1], [0, 0, 0]]], ['tre', 32, 'terza colonna = prima + seconda', [[1, 0, 1], [0, 1, 1]]], ['c', 23, 'scheda 10, es. 4: C', [[2, 0], [1, 3], [1, 0]]], ['d', 23, 'scheda 10, es. 4: D', [[1, 1], [2, 2], [3, 3]]],
 ['rot', 22, 'rotazione di 90°', [[0, -1], [1, 0]]], ['r12', 22, 'tutto sulla retta y = 2x', [[1, 2], [2, 4]]], ['nil', 22, 'nucleo e immagine sullo stesso asse', [[0, 1], [0, 0]]], ['s11a', 43, 'scheda 10, es. 11a', S11A], ['r4', 43, 'rango 2 su 4 colonne', [[1, 2, 0, 1], [0, 0, 1, 1], [1, 2, 1, 2]]], ['s11b', 34, 'scheda 10, es. 11b', S11B]
].map(function (e) { return dati({ id: e[0], n: e[1], nome: e[2], M: e[3] }); });
var G1 = 'Dimensioni di Ker e Im', G2 = 'Basi di Ker e Im', G3 = 'Sistemi omogenei', G4 = 'Ker e Im nello stesso spazio';
function es4(l, n, M, f, X) { return { id: 'S10.4' + l.toLowerCase(), gr: G1, nome: 'scheda 10, es. 4: ' + l, n: n, M: M, che: 'dim', testo: l + ': ' + T.rn(lato({ n: n }, 0)) + ' → ' + T.rn(lato({ n: n }, 1)) + ', ' + X + ' ↦ ' + f + '. Trova dim Ker(' + l + ') e dim Im(' + l + '). È invertibile?' + (l === 'A' ? '' : ' Qui ' + l + ' si chiama A.') }; }
function esiste(l, nome, M, testo, P, n) { return { id: 'S10.5' + l, gr: G4, nome: nome, n: n || 33, M: M, che: 'esiste', testo: testo, P: P }; }
var ESERCIZI = [
 { id: 'RA10', gr: G1, nome: 'la proiezione sul piano xy', n: 33, M: PXY, che: 'dim', piu: 1, testo: 'La proiezione sul piano xy, P(x, y, z) = (x, y, 0). Verifica la formula della dimensione. Vuol dire che R³ = Ker(P) + Im(P)? Qui P si chiama A.' },
 es4('A', 32, [[2, 1, 1], [1, -1, 0]], '(2x + y + z, x − y)', '(x, y, z)'), es4('B', 32, [[1, -2, 1], [0, 0, 0]], '(x − 2y + z, 0)', '(x, y, z)'), es4('C', 23, [[2, 0], [1, 3], [1, 0]], '(2x, 3y + x, x)', '(x, y)'), es4('D', 23, [[1, 1], [2, 2], [3, 3]], '(x + y, 2(x + y), 3(x + y))', '(x, y)'), es4('E', 33, [[2, 1, 0], [0, 1, 0], [1, 1, 0]], '(2x + y, y, x + y)', '(x, y, z)'), es4('F', 33, [[2, 1, 0], [0, 1, 1], [1, 0, 1]], '(2x + y, y + z, x + z)', '(x, y, z)'),
 { id: 'Q16', gr: G2, nome: 'colonne dei pivot 1 e 3', n: 33, M: Q16, che: 'basi', testo: 'a ha righe (1, 2, 1), (1, 2, 3), (2, 4, 4). Trova una base di Im(A) e una di Ker(A), con A(v) = av.' },
 { id: 'S10.11a', gr: G2, nome: 'scheda 10, es. 11a: 3 × 4', n: 43, M: S11A, che: 'basi', testo: 'a ha righe (1, 0, 1, 1), (2, −1, 3, 0), (3, 1, 2, 0) e A(v) = av. Trova una base di Ker(A) e una di Im(A).' },
 { id: 'S10.11b', gr: G2, nome: 'scheda 10, es. 11b: 4 × 3', n: 34, M: S11B, che: 'basi', testo: 'b ha righe (1, 5, 7), (3, −1, 2), (−5, 7, 3), (4, 4, 9) e B(v) = bv. Trova una base di Ker(B) e una di Im(B). Qui B si chiama A e b si chiama a.' },
 { id: 'RA6', gr: G3, nome: 'note, es. 9.13', M: [[1, 0, 2, -1], [0, 1, -1, 3]], che: 'sistema', testo: 'x₁ + 2x₃ − x₄ = 0, x₂ − x₃ + 3x₄ = 0. Trova dimensione e base dello spazio W₀ delle soluzioni. Perché i vettori che dà Gauss sono indipendenti?' },
 { id: 'S9.6', gr: G3, nome: 'scheda 9, es. 6', M: [[1, 0, 1, 0], [0, 1, 0, -1]], che: 'sistema', testo: 'W = {(x₁, x₂, x₃, x₄) ∈ R⁴ : x₁ + x₃ = x₂ − x₄ = 0}. Trova dimensione e base.' },
 { id: 'C5', gr: G3, nome: 'tre equazioni, quattro incognite', M: [[1, 1, -1, 2], [2, 2, 1, 1], [3, 3, 0, 3]], che: 'sistema', testo: 'Trova base e dimensione delle soluzioni di x₁ + x₂ − x₃ + 2x₄ = 0, 2x₁ + 2x₂ + x₃ + x₄ = 0, 3x₁ + 3x₂ + 3x₄ = 0.' },
 esiste('a', 'l’immagine dentro il nucleo?', SU, 'Esiste A: R³ → R³ lineare con Ker(A) ⊋ Im(A)?', [['Che dimensioni devono avere?', 'La somma è 3 e il nucleo è il più grande: dim Ker(A) = 2 e dim Im(A) = 1, oppure 3 e 0.', 0], ['Scegli una retta dentro un piano', 'Per esempio Ker(A) = piano yz e Im(A) = asse z.', 0], ['Costruisci A dicendo dove va la base canonica', 'A(e₂) = A(e₃) = 0 mette il piano yz nel nucleo, A(e₁) = (0, 0, 1) mette l’asse z nell’immagine: A(x, y, z) = <b>(0, 0, x)</b>.', 1], ['Controllo', '<b>Sì, esiste</b>: (0, 0, x) = 0 quando x = 0, e tutte le immagini stanno sull’asse z, che è nel piano x = 0. Va bene anche la trasformazione nulla, con Ker(A) = R³ e Im(A) = {0}.', 1]]),
 esiste('b', 'il nucleo dentro l’immagine?', GIU, 'Esiste B: R³ → R³ lineare con Ker(B) ⊊ Im(B)? Qui B si chiama A.', [['Che dimensioni devono avere?', 'La somma è 3 e l’immagine è la più grande: dim Ker(A) = 1 e dim Im(A) = 2, oppure 0 e 3.', 0], ['Scegli una retta dentro un piano', 'Per esempio Ker(A) = asse x e Im(A) = piano xy.', 0], ['Costruisci A dicendo dove va la base canonica', 'A(e₁) = 0, A(e₂) = (1, 0, 0) e A(e₃) = (0, 1, 0): A(x, y, z) = <b>(y, z, 0)</b>.', 1], ['Controllo', '<b>Sì, esiste</b>: (y, z, 0) = 0 quando y = z = 0, cioè sull’asse x, che sta nel piano xy. Va bene anche ogni A invertibile, con Ker(A) = {0} e Im(A) = R³.', 1]]),
 esiste('c', 'nucleo e immagine uguali?', [[0, 1], [0, 0]], 'Esiste C: R³ → R³ lineare con Ker(C) = Im(C)? Qui C si chiama A.', [['Che dimensioni devono avere?', 'Se Ker(A) = Im(A), le due dimensioni sono uguali. Chiamale k: la formula dice k + k = 3.', 0], ['Si può?', '<b>No</b>: 3 è dispari, k non sarebbe un numero intero.', 0], ['E in uno spazio di dimensione pari?', 'In R² sì: con A(x, y) = (y, 0) sono tutti e due l’asse x, e 1 + 1 = 2.', 1]], 22),
 esiste('d', 'insieme fanno tutto R³?', PXY, 'Esiste D: R³ → R³ lineare con R³ = Ker(D) + Im(D)? Qui D si chiama A.', [['Che cosa dice Grassmann?', 'dim(Ker + Im) = dim Ker(A) + dim Im(A) − dim(Ker ∩ Im) = 3 − dim(Ker ∩ Im). Per avere tutto R³ devono incontrarsi solo in 0.', 0], ['Trova un esempio', 'L’identità: Ker(A) = {0} e Im(A) = R³. Oppure la proiezione sul piano xy, A(x, y, z) = <b>(x, y, 0)</b>: il nucleo è l’asse z, l’immagine il piano xy.', 1], ['Controllo', '<b>Sì, esiste</b>. Ma non succede sempre: con A(x, y, z) = (0, 0, x) l’immagine sta dentro il nucleo e insieme fanno solo un piano.', SU]])
].map(dati);
function esercizio(id) { return ESERCIZI.filter(function (e) { return e.id === id || 'b6-' + e.id === id; })[0]; }
function esempio(id) { return ESEMPI.filter(function (e) { return e.id === id; })[0]; }

/* ---------------------------------------------------------------- lo stato delle due figure */
/* q = {n: 10·t + s, M: righe, tema: 'dim' | 'gauss' | 'criteri' | 'insieme', cop: {K: nucleo nascosto, I: immagine nascosta, dice}, mano: {v, c: [j]}, ob = {l, X}: sottospazio da ottenere,
 *  f = quanti vettori della base sono già partiti (0–t) in 'dim', g = quante mosse di Gauss sono fatte (0–N) in 'gauss', s = quanto v′ è lontano da v lungo u₁ in 'criteri', v;
 *  X: colonne, tb: tabella di Gauss, piv: colonne dei pivot, r: rango, Ker = base u₁, u₂, … da Gauss, W = colonne dei pivot = base di Im(A), P: mosse, b: punto non raggiunto, som, inter} */
function aggiorna(q) {
 var t = lato(q, 0), s = lato(q, 1); q.F = q.M.map(num); q.X = C.trasposta(q.M); q.tb = T.tabella(q.X, s, '0', null, nc(t)); q.piv = q.tb.piv; q.r = q.piv.length; q.Ker = T.soluzioni(q.tb, t); q.W = q.piv.map(function (j) { return q.X[j]; }); q.P = q.tb.giu.concat(q.tb.su);
 q.iniettiva = q.r === t; q.suriettiva = q.r === s; q.b = q.suriettiva ? null : seq(s).map(function (i) { return uni(i, s).map(function (x) { return C.mul(x, 2); }); }).filter(function (b) { return !T.dentro(q.W, b); })[0]; if (t === s) { q.som = T.somma(T.base(q.Ker), T.base(q.W)); q.inter = T.interseca(q.Ker, q.W, t); } if (q.f > t) q.f = t; if (q.g > q.P.length) q.g = 0; return q;
}
function quadro(e, w, coperto) {
 var n = w.n || e.n, q = { n: n, M: (w.M || e.M).map(V), tema: w.tema, cop: unisci({}, w.cop), mano: w.mano, ob: w.ob ? { l: w.ob.l, X: T.base(w.ob.X.map(V)) } : null, s: 1 }; if (coperto) { q.cop.K = 1; q.cop.I = 1; } q.v = V(w.v || (w.n ? zero(lato(q, 0)) : e.v)); q.f = lato(q, 0); q.g = 0; aggiorna(q); if (w.g) q.g = q.P.length; return q;
}
function tema(q) { return q.tema === 'insieme' && lato(q, 0) !== lato(q, 1) ? 'gauss' : q.tema; }
/* la base del dominio: prima gli u (vanno in 0), poi i v = e_j delle colonne dei pivot */
function baseDom(q) { return q.Ker.map(function (u, i) { return { s: 'u' + T.ped(i + 1), v: u, w: null, c: ORO }; }).concat(q.piv.map(function (j, i) { return { s: 'v' + T.ped(i + 1), v: uni(j, lato(q, 0)), w: q.X[j], c: COL[j], d: 'w' + T.ped(i + 1) }; })); }
/* le righe dopo g mosse, anche a metà di una mossa */
function dopo(q, g) { var i = Math.min(Math.floor(g + 1e-9), q.P.length), h = Math.max(0, g - i), A = (i ? q.P[i - 1].M : q.M).map(num), Z; if (h < 1e-9 || i >= q.P.length) return A; Z = q.P[i].M.map(num); return A.map(function (r, a) { return r.map(function (x, j) { return x + (Z[a][j] - x) * h; }); }); }
/* spostamento da v a v′ lungo il nucleo, mai troppo lungo */
function passoU(q) { var u = num(q.Ker[0]), k = Math.max.apply(null, u.map(Math.abs)); return volte(k > 3 ? 3 / k : 1, u); }
/* v dopo f giri attorno all'asse z (nel piano: attorno all'origine) */
function ruotato(v, f) { var c = Math.cos(2 * Math.PI * f), s = Math.sin(2 * Math.PI * f); return [c * v[0] - s * v[1], s * v[0] + c * v[1]].concat(v.slice(2)); }
/* come stanno Ker e Im uno rispetto all'altro */
function confronto(q) { var k = q.Ker.length, i = q.inter.length; return k === q.r && i === k ? 'uguali' : i === k ? 'KinI' : i === q.r ? 'IinK' : ''; }

/* ---------------------------------------------------------------- figure: l = 0 dominio, l = 1 codominio */
function figura(q, l) {
 var O = [], n = lato(q, l), t = tema(q), c = q.cop, E = q.E, z = zero(n), D, a;
 function met(e) { O.push(e); } function fr(v, col, s, sp, x) { if (lung(v) > 1e-9) met(unisci({ t: 'vettore', v: v, c: col, s: s, sp: sp || 4 }, x)); else met({ t: 'punto', p: z, c: col, s: s && s + ' = 0', r: 6 }); }
 function sub(X, col, s, x) { T.disegna(X, n, unisci({ E: E, R: q.R, c: col, s: s, alfa: 0.2, alfaR: 1, sp: 3.4, r: 6, forte: false }, x)).forEach(met); }
 if (q.ob && q.ob.l === l) sub(q.ob.X, BIANCO, 'obiettivo', { alfa: 0.12, tr: true, sp: 2.4 });
 if (t === 'dim') {
  if (c.K || c.I) return O; D = baseDom(q); if (!l && q.f >= q.Ker.length) sub(q.Ker, ORO, 'Ker(A)'); if (l && q.f >= D.length) sub(q.W, VERDE, 'Im(A)', { alfa: n === 2 ? 0.13 : 0.2 });
  a = D.filter(function (x, i) { return !x.w && q.f - i >= 0.5; }); if (l && a.length) met({ t: 'punto', p: z, c: ORO, s: a.map(function (x) { return 'A(' + nm(x.s) + ')'; }).join(' = ') + ' = 0', r: 7, forte: true });
  D.forEach(function (x, i) { var h = Math.max(0, Math.min(1, q.f - i)); if (!l && h > 0) fr(volte(Math.min(1, 2 * h), num(x.v)), x.c, h >= 0.5 ? nm(x.s) : '', 4.2); if (l && x.w && h > 0.5) fr(volte(2 * h - 1, num(x.w)), x.c, h >= 0.98 ? nm(x.d) : '', 4.2); }); return O;
 }
 if (t === 'gauss') {
  if (!l) { if (c.K) q.X.forEach(function (x, j) { fr(num(uni(j, n)), COL[j], 'e_' + (j + 1), 3); }); else { sub(q.Ker, ORO, 'Ker(A)'); q.Ker.forEach(function (u, i) { fr(num(u), ORO, 'u_' + (i + 1), 3.4); }); } return O; }
  a = dopo(q, q.g); D = seq(q.X.length).map(function (j) { return a.map(function (r) { return r[j]; }); }); if (!c.I) { if (q.g > 0 && q.r < n) sub(q.W, BIANCO, 'Im(A)', { alfa: 0.1, tr: true, sp: 2.2 }); spanN(C.trasposta(esatta(a)), q.g > 0 ? 'dopo le mosse' : 'Im(A)'); } D.forEach(function (x, j) { fr(x, COL[j], q.g > 0 ? '' : 'c_' + (j + 1), 3.6); }); return O;
 }
 if (t === 'criteri') {
  var v = q.gv || num(q.v), w = avN(q.F, v); if (!l) { if (!c.K && q.Ker.length) { sub(q.Ker, ORO, 'Ker(A)', { alfa: 0.16 }); a = passoU(q); if (q.Ker.length < n) met({ t: 'retta', p: v, v: a, c: ORO, sp: 1.8, tr: true }); fr(piu(v, volte(q.s, a)), VIOLA, 'v′', 3.8); } fr(v, BIANCO, 'v'); return O; }
  if (!c.I && !q.suriettiva) { sub(q.W, VERDE, 'Im(A)', { alfa: 0.2 }); met({ t: 'punto', p: num(q.b), c: ROSA, s: 'b', r: 7, forte: true }); } fr(w, BIANCO, !c.K && q.Ker.length ? 'A(v) = A(v′)' : 'A(v)'); return O;
 }
 if (!l) { if (!c.I) sub(q.W, VERDE, 'Im(A)', { alfa: 0.2, sp: !c.K && confronto(q) === 'uguali' ? 9 : 3.4 }); if (!c.K) sub(q.Ker, ORO, 'Ker(A)'); if (q.mano && q.mano.c) q.X.forEach(function (x, j) { if (!C.isNull(x) || q.mano.c.indexOf(j) >= 0) fr(num(x), COL[j], 'c_' + (j + 1), 3.4); }); return O; }
 if (!c.K && !c.I) { sub(q.som, VIOLA, 'Ker + Im', { alfa: n === 2 ? 0.14 : 0.18 }); if (q.som.length > q.inter.length) sub(q.inter, BIANCO, 'Ker ∩ Im', { r: 7, forte: true }); } return O;
 function nm(s) { return s.charAt(0) + '_' + ('₁₂₃₄'.indexOf(s.charAt(1)) + 1); }
 /* la matrice esatta dopo q.g mosse; a metà di una mossa con quattro decimali */
 function esatta(a) { var i = Math.round(q.g); return Math.abs(q.g - i) < 1e-9 ? i ? q.P[i - 1].M : q.M : a.map(function (r) { return r.map(function (y) { return C.q(Math.round(y * 1e4), 1e4); }); }); }
 /* lo span delle colonne dei pivot; niente nell'attimo in cui sono allineate (uno scambio passa di lì) */
 function spanN(X, s) { X = q.piv.map(function (j) { return X[j]; }); if (X.length === 2 && n === 3 && lung(S3.vet(num(X[0]), num(X[1]))) < 1e-6 || X.length === 1 && C.isNull(X[0])) return; sub(X, VERDE, s, { alfa: n === 2 ? 0.13 : 0.2 }); }
}
/* in 'gauss', nell'angolo della figura: la matrice com'è adesso, una colonna per freccia; nel codominio, o nel dominio se il codominio è R⁴ */
function lavagna(q, l) {
 var i, N = q.P.length, t = lato(q, 0); if (tema(q) !== 'gauss' || q.tema !== 'gauss' || q.cop.I || l !== (lato(q, 1) > 3 ? 0 : 1)) return null; i = Math.min(N, Math.floor(q.g + 1e-9));
 return { nome: !i ? 'matrice a' : i === 1 ? 'dopo 1 mossa' : 'dopo ' + i + ' mosse', M: (i ? q.P[i - 1].M : q.M).map(function (r) { return r.map(fq); }), testa: nc(t), colori: COL.slice(0, t), riga: q.g > i + 1e-9 ? q.P[i].mv.i : undefined, piv: i === N ? q.piv.map(function (j, k) { return [k, j]; }) : [] };
}
function tipo(X, n) { return X.length === 1 ? 'retta' : X.length ? 'piano' : 'punto'; }
function legenda(q, l) {
 var R = [], t = tema(q), c = q.cop, n = lato(q, l); if (q.ob && q.ob.l === l) R.push([BIANCO, tipo(q.ob.X, n), 'obiettivo: ' + T.nome(q.ob.X, n)]);
 if (t === 'dim') { if (!c.K && !c.I) baseDom(q).forEach(function (x) { if (!l) R.push([x.c, 'retta', x.s + ' = ' + fv(x.v)]); else if (x.w) R.push([x.c, 'retta', x.d + ' = A(' + x.s + ') = ' + fv(x.w)]); }); return R; }
 if (t === 'gauss') { if (!l) { if (!c.K) R.push([ORO, tipo(q.Ker, n), 'Ker(A)']); return R; } if (!c.I && q.g > 0 && q.r < n) R.push([BIANCO, tipo(q.W, n), 'Im(A)']); if (!c.I) R.push([VERDE, tipo(q.W, n), q.g > 0 ? 'span delle colonne adesso' : 'Im(A)']); q.X.forEach(function (x, j) { R.push([COL[j], 'retta', q.g > 0 ? 'c' + T.ped(j + 1) + ' adesso' : 'c' + T.ped(j + 1) + ' = ' + fv(x), c.I ? '' : 'alg-tel']); }); return R; }
 if (t === 'criteri') { if (!l) { R.push([BIANCO, 'retta', q.gv ? 'v' : 'v = ' + fv(q.v)]); if (!c.K && q.Ker.length) R.push([ORO, tipo(q.Ker, n), 'Ker(A)'], [VIOLA, 'retta', 'v′, stessa immagine di v']); } else if (!c.I && !q.suriettiva) R.push([VERDE, tipo(q.W, n), 'Im(A)'], [ROSA, 'punto', 'b = ' + fv(q.b) + ', mai raggiunto']); return R; }
 if (!l) { if (!c.K) R.push([ORO, tipo(q.Ker, n), 'Ker(A)']); if (!c.I) R.push([VERDE, tipo(q.W, n), 'Im(A)']); if (q.mano && q.mano.c) q.mano.c.forEach(function (j) { R.push([COL[j], 'retta', 'c' + T.ped(j + 1) + ' = ' + fv(q.X[j])]); }); } else if (!c.K && !c.I) { R.push([VIOLA, tipo(q.som, n), 'Ker(A) + Im(A)']); if (q.som.length > q.inter.length) R.push([BIANCO, tipo(q.inter, n), 'Ker(A) ∩ Im(A)']); } return R;
}
/* sopra ogni figura: lo spazio e una casella per ogni vettore di una sua base */
function sopra(q, l) {
 var n = lato(q, l), t = tema(q), c = q.cop, D, P; if (t === 'insieme') return l ? 'somma e intersezione' : 'Ker(A) e Im(A) in ' + T.rn(n); if (c.K || c.I) return (l ? 'codominio ' : 'dominio ') + T.rn(n); D = baseDom(q);
 P = l ? D.filter(function (x) { return x.w; }).map(function (x) { return { s: t === 'dim' && q.f < q.Ker.length + ('₁₂₃₄'.indexOf(x.s.charAt(1))) + 0.9 ? '' : x.d, c: 'r' }; }).concat(seq(n - q.r).map(function () { return {}; })) : D.map(function (x, i) { return { s: t === 'dim' && q.f < i + 0.1 ? '' : x.s, c: x.w ? 'r' : 'k' }; });
 P.forEach(function (p) { if (!p.s) p.c = ''; }); return T.rn(n) + B.caselle(P, l ? 'dimensione ' + n + ': il rango è ' + q.r : 'dimensione ' + n + ': ' + q.Ker.length + ' nel nucleo, ' + q.r + ' per il rango');
}
/* la riga sopra le figure */
function titolo(q) {
 var t = tema(q), c = q.cop, n = lato(q, 0), s = lato(q, 1), k = q.Ker.length, R1 = '', R2 = '', E = [], i, x;
 if (q.tema === 'insieme' && t !== 'insieme') return ['Ker(A) sta in ' + T.rn(n) + ', Im(A) sta in ' + T.rn(s), 'Sono spazi diversi: non si può chiedere se uno sta dentro l’altro.', []];
 if (t === 'dim') {
  if (c.K || c.I) return ['dim Ker(A) + rango = ' + n, 'Come si dividono i ' + n + ' vettori di una base di ' + T.rn(n) + '?', []]; R1 = 'dim Ker(A) + rango = <b>' + k + ' + ' + q.r + ' = ' + n + '</b>'; i = Math.floor(q.f + 1e-9);
  if (q.f >= n) R2 = !k ? 'Nessun vettore finisce in 0: le immagini di una base sono ancora indipendenti.' : !q.r ? 'Tutti finiscono in 0: Im(A) = {0}.' : 'Gli u finiscono in 0, le immagini dei v sono una base di Im(A).'; else { x = baseDom(q)[i]; R2 = x.w ? x.d + ' = A(' + x.s + ') = ' + fv(x.w) + ': una direzione nuova in Im(A).' : 'A(' + x.s + ') = 0: questo vettore non dà niente all’immagine.'; } return [R1, R2, []];
 }
 if (t === 'gauss') {
  if (c.K && c.I) return ['A(e' + T.ped(1) + ') = c' + T.ped(1) + (n > 1 ? ', …, A(e' + T.ped(n) + ') = c' + T.ped(n) : ''), 'Le colonne di a generano Im(A).', []];
  if (q.g <= 0) { R1 = c.I ? 'Im(A) = ?' : 'Im(A) = <b>' + T.nome(T.base(q.W), s) + '</b>'; R2 = c.K ? 'Quanto vale dim Ker(A)?' : 'Ker(A) = ' + T.nome(T.base(q.Ker), n) + '.' + (q.P.length ? '' : ' La matrice è già ridotta.'); }
  else if (q.g < q.P.length) { i = Math.floor(q.g + 1e-9); R1 = 'Mossa ' + (i + 1) + ' di ' + q.P.length + ': <b>' + mosse([q.P[i]]) + '</b>'; R2 = 'Ker(A) resta fermo. Le colonne, e quello che generano, si spostano.'; }
  else { R1 = 'Base di Im(A): <b>' + insieme(q.W) + '</b>'; R2 = q.r ? 'Pivot ' + dove(q.piv) + ': prendi ' + T.elenco(q.piv.map(function (j) { return 'c' + T.ped(j + 1); })) + ' della matrice di partenza, non della ridotta.' : 'Nessun pivot: Im(A) = {0}.'; } return [R1, R2, c.dice || c.I || c.K ? [] : [['', 'rango ' + q.r], ['', 'dim Ker(A) = ' + k]]];
 }
 if (t === 'criteri') {
  if (c.K || c.I) return ['A è iniettiva? È suriettiva?', 'Un pivot per ogni colonna? Un pivot per ogni riga?', []]; R1 = q.iniettiva && q.suriettiva ? 'A è un <b>isomorfismo</b>' : 'A ' + (q.iniettiva ? 'è <b>iniettiva</b>, ma non suriettiva' : q.suriettiva ? 'è <b>suriettiva</b>, ma non iniettiva' : '<b>non</b> è né iniettiva né suriettiva');
  R2 = T.quanti(q.r, n) + ' e su ' + s + ' righe. ' + (k ? 'v e v′ hanno la stessa immagine' + (q.b ? '; b non è l’immagine di nessuno.' : '.') : q.b ? 'Vettori diversi hanno immagini diverse, ma b non è l’immagine di nessuno.' : 'Ogni punto del codominio arriva da un v solo.'); return [R1, R2, [[q.iniettiva ? 'si' : 'no', 'Ker(A) = ' + (k ? T.nome(T.base(q.Ker), n) : '{0}')], [q.suriettiva ? 'si' : 'no', 'Im(A) = ' + T.nome(T.base(q.W), s)]]];
 }
 if (c.K || c.I) return ['dim Ker(A) + dim Im(A) = ' + n, 'Nucleo e immagine stanno tutti e due in ' + T.rn(n) + '.', []]; x = confronto(q); i = q.inter.length;
 R1 = x === 'uguali' ? 'Ker(A) <b>=</b> Im(A)' : x === 'KinI' ? 'Ker(A) <b>⊂</b> Im(A)' : x === 'IinK' ? 'Im(A) <b>⊂</b> Ker(A)' : 'Nessuno dei due contiene l’altro'; R2 = 'dim(Ker + Im) = ' + n + ' − dim(Ker ∩ Im) = ' + n + ' − ' + i + ' = ' + q.som.length + (i ? '.' : ': insieme fanno ' + T.rn(n) + '.');
 return [R1, R2, c.dice ? [] : [['', 'Ker(A): ' + T.nome(T.base(q.Ker), n)], ['', 'Im(A): ' + T.nome(T.base(q.W), n)]]];
}
function descrivi(q, l) {
 var t = tema(q), c = q.cop, n = lato(q, l), P = [l ? 'Codominio ' + T.rn(n) : 'Dominio ' + T.rn(n)]; if (t === 'insieme') P = ['Spazio ' + T.rn(n)]; if (q.ob && q.ob.l === l) P.push('Obiettivo: ' + T.nome(q.ob.X, n));
 if (t !== 'insieme') { if (l && t !== 'criteri') P.push('Colonne: ' + q.X.map(fv).join(', ')); if (t === 'criteri') P.push(l ? 'A(v) = ' + fv(av(q.M, q.v)) : 'v = ' + fv(q.v)); if (!l && !c.K) P.push('Ker(A) = ' + T.nome(T.base(q.Ker), n)); if (l && !c.I) P.push('Im(A) = ' + T.nome(T.base(q.W), n)); } else if (!l && q.mano && q.mano.c) P.push('Colonne: ' + q.X.map(fv).join(', '));
 P.push(titolo(q)[0]); return P.join('. ') + '.';
}
function grandezza(q, l) {
 var n = lato(q, l), t = tema(q), P = [], M = 0, a; function p(v) { P.push(v); } if (t === 'dim') baseDom(q).forEach(function (x) { if (!l) p(num(x.v)); else if (x.w) p(num(x.w)); });
 if (t === 'gauss') { if (!l) (q.cop.K ? seq(n).map(function (j) { return uni(j, n); }) : q.Ker).forEach(function (u) { p(num(u)); }); else if (q.cop.I) q.X.forEach(function (x) { p(num(x)); }); else [q.M].concat(q.P.map(function (x) { return x.M; })).forEach(function (A) { C.trasposta(A).forEach(function (x) { p(num(x)); }); }); }
 if (t === 'criteri') { if (!l) { p(num(q.v)); if (q.Ker.length && !q.cop.K) { a = passoU(q); p(piu(num(q.v), volte(2, a))); p(piu(num(q.v), volte(-2, a))); } } else { (q.iniettiva && !q.cop.K ? seq(12).map(function (i) { return ruotato(num(q.v), i / 12); }) : [num(q.v)]).forEach(function (v) { p(avN(q.F, v)); }); if (q.b && !q.cop.I) p(num(q.b)); } } if (t === 'insieme' && !l && q.mano && q.mano.c) q.X.forEach(function (x) { p(num(x)); });
 P.forEach(function (v) { v.forEach(function (x) { M = Math.max(M, Math.abs(x)); }); }); return S3.semilato(Math.max(M * 1.06, n === 2 ? 4 : 3));
}
function guarda(q, l) {
 var D = [], N = [], t = tema(q), c = q.cop; function s(X) { X = X.map(num); if (X.length === 1) D.push(X[0]); if (X.length === 2) N.push(S3.vet(X[0], X[1])); } if (lato(q, l) !== 3) return {};
 if (t === 'insieme') { if (!l) { if (!c.K) s(q.Ker); if (!c.I) s(q.W); } } else if (!l) { if (!c.K) { s(q.Ker); if (t === 'dim') q.piv.forEach(function (j) { D.push(num(uni(j, 3))); }); } if (t === 'criteri') D.push(num(q.v)); } else { if (!c.I) s(q.W); q.X.forEach(function (x) { D.push(num(x)); }); } return { dir: D.filter(function (d) { return lung(d) > 1e-9; }), nor: N.filter(function (d) { return lung(d) > 1e-9; }) };
}

/* ---------------------------------------------------------------- "come si fa" */
var MAI = { tema: 'gauss', cop: { K: 1, I: 1 } };
/* "x₂ e x₄ sono libere" → una frase per ogni generatore */
function liberi(tb, t) { return T.liberi(tb, t); }
function generatori(tb, t) { var F = liberi(tb, t), G = T.soluzioni(tb, t), Ln = T.lettere(t); return F.length === 1 ? 'Con ' + Ln[F[0]] + ' = ' + fq(G[0][F[0]]) + ' viene ' + fvh(G[0]) : F.map(function (j, i) { return Ln[j] + ' = ' + fq(G[i][j]) + ' e ' + (F.length > 2 ? 'le altre' : Ln[F[1 - i]] + ' =') + (F.length > 2 ? ' libere a 0' : ' 0') + ': ' + fvh(G[i]); }).join('. '); }
var CHE = {
 dim: function (e) {
  var M = e.M, t = M[0].length, s = M.length, X = C.trasposta(M), tb = T.tabella(X, s, '0', null, nc(t)), r = tb.piv.length, k = t - r, A = [{ t: 'Scrivi la matrice a di A', r: 'Le colonne sono le immagini della base canonica: ' + X.map(function (x, j) { return 'A(e' + T.ped(j + 1) + ') = c' + T.ped(j + 1) + ' = ' + fvh(x); }).join(', ') + '.', tav: stato(tb, tb.da), vedi: MAI }, { t: 'Riduci a scalini', r: mosse(tb.giu), tav: stato(tb, tb.scalini, tb.giu), vedi: MAI }];
  A.push({ t: 'Quanto vale dim Im(A)?', chiedi: { forma: 'numero', att: C.Q(r), etichetta: 'dim Im(A)' }, r: T.quanti(r, t) + ': il rango è ' + r + ', e dim Im(A) = <b>' + r + '</b>. Im(A) è ' + T.nome(T.base(X), s) + '.', vedi: { tema: 'gauss', cop: { K: 1 } } });
  A.push({ t: 'Quanto vale dim Ker(A)?', chiedi: { forma: 'numero', att: C.Q(k), etichetta: 'dim Ker(A)' }, r: 'dim Ker(A) = dim ' + T.rn(t) + ' − rango = ' + t + ' − ' + r + ' = <b>' + k + '</b>' + (k ? ', una dimensione per ogni colonna senza pivot' : ': ogni colonna ha il suo pivot') + '. Ker(A) è ' + T.nome(T.base(C.nucleo(M)), t) + '.', vedi: { tema: 'dim', corre: true } });
  A.push({ t: 'A è invertibile?', r: t !== s ? '<b>No</b>: fra ' + T.rn(t) + ' e ' + T.rn(s) + ' non ci sono isomorfismi, perché hanno dimensioni diverse. ' + (r === t ? 'Però è iniettiva: Ker(A) = {0}.' : r === s ? 'Però è suriettiva: Im(A) = ' + T.rn(s) + '.' : 'E non è né iniettiva né suriettiva.') : r === t ? '<b>Sì</b>: ' + r + ' pivot in una matrice ' + s + ' × ' + t + '. Ker(A) = {0} e Im(A) = ' + T.rn(s) + '.' : '<b>No</b>: Ker(A) ≠ {0}, quindi vettori diversi hanno la stessa immagine.', vedi: { tema: 'criteri', corre: true } });
  if (e.piu) A.push({ t: 'La formula dice che R³ = Ker(A) + Im(A)?', r: '<b>No</b>, dice solo che ' + k + ' + ' + r + ' = 3. Con questa A la somma è davvero R³, perché Ker(A) e Im(A) si incontrano solo in 0.', vedi: { tema: 'insieme' } }, { t: 'Un esempio in cui non è R³', r: 'A(x, y, z) = (0, 0, x): il nucleo è il piano x = 0, l’immagine è l’asse z, che ci sta dentro. 2 + 1 = 3, ma insieme fanno solo il piano x = 0.', vedi: { tema: 'insieme', M: SU } }); return A;
 },
 basi: function (e) {
  var M = e.M, t = M[0].length, s = M.length, X = C.trasposta(M), tb = T.tabella(X, s, '0', null, nc(t)), r = tb.piv.length, W = tb.piv.map(function (j) { return X[j]; }), G = T.soluzioni(tb, t), Rr = C.trasposta(tb.ridotta), no = tb.piv.map(function (j) { return Rr[j]; }).filter(function (x) { return !T.dentro(T.base(W), x); })[0], nm = tb.piv.map(function (j) { return 'c' + T.ped(j + 1); }), A;
  A = [{ t: 'Che cosa genera Im(A)?', r: 'Le colonne ' + T.elenco(nc(t)) + ' di a: A(v) = av è la loro combinazione con i numeri di v. Bisogna togliere quelle di troppo.', tav: stato(tb, tb.da), vedi: MAI }].concat(T.riduci(tb, MAI));
  A.push({ t: 'In quali colonne ci sono i pivot?', chiedi: { forma: 'numero', att: C.Q(r), etichetta: 'quanti pivot' }, r: r ? (r === 1 ? 'Solo ' + dove(tb.piv) : grande(dove(tb.piv))) + ': il rango è <b>' + r + '</b>.' : 'In nessuna: a è la matrice nulla e il rango è <b>0</b>.', vedi: MAI });
  A.push({ t: 'Scrivi una base di Im(A)', chiedi: r ? { forma: 'base', att: W, etichetta: 'base di Im(A), un vettore per riga' } : null, r: r ? 'Le colonne dei pivot nella matrice <b>di partenza</b>: ' + T.elenco(nm) + ', cioè <b>' + insiemeH(W) + '</b>. ' + (no ? 'Non quelle della ridotta: ' + fvh(no) + ' non sta in Im(A).' : r === s ? 'Qui Im(A) = ' + T.rn(s) + ': va bene ogni base di ' + T.rn(s) + '.' : 'Quelle della ridotta in generale non vanno bene.') : 'Im(A) = {0}: la base è l’insieme vuoto.', vedi: { tema: 'gauss', cop: { K: 1 }, corre: !!r } });
  A.push({ t: 'Scrivi una base di Ker(A)', chiedi: G.length ? { forma: 'base', att: G, etichetta: 'base di Ker(A), un vettore per riga' } : null, r: G.length ? 'Una colonna senza pivot, una variabile libera. ' + generatori(tb, t) + '. Base: <b>' + insiemeH(G) + '</b>.' : 'Non ci sono colonne senza pivot: Ker(A) = {0} e la sua base è l’insieme vuoto.', vedi: { tema: 'gauss' } });
  A.push({ t: 'Controllo', r: 'dim Ker(A) + rango = ' + G.length + ' + ' + r + ' = ' + t + ' = dim ' + T.rn(t) + '.' + (G.length ? ' E a·' + fvh(G[0]) + ' = 0: ' + T.scriviComb(G[0], nc(t)) + ' = 0.' : ''), vedi: { tema: 'dim', corre: true } }); return A;
 },
 sistema: function (e) {
  var t = e.M[0].length, tb = T.sistema(e.M, t), F = liberi(tb, t), G = T.soluzioni(tb, t), Ln = T.lettere(t), r = tb.piv.length, u = nomi(G.length, 'u'), A = [{ t: 'Scrivi la matrice dei coefficienti', r: 'Una riga per equazione, una colonna per incognita. I termini noti sono tutti 0 e restano 0.', tav: stato(tb, tb.da), vedi: null }]; if (tb.giu.length + tb.su.length) A = A.concat(T.riduci(tb, null));
  A.push({ t: 'Quanto vale la dimensione dello spazio delle soluzioni?', chiedi: { forma: 'numero', att: C.Q(t - r), etichetta: 'dimensione' }, r: 'I pivot sono in ' + T.elenco(tb.piv.map(function (j) { return Ln[j]; })) + ', le variabili libere sono ' + T.elenco(F.map(function (j) { return Ln[j]; })) + ': dimensione = ' + t + ' − ' + r + ' = <b>' + (t - r) + '</b>.' + (r < e.M.length ? ' Le equazioni erano ' + e.M.length + ', ma una riga è diventata nulla: contano i pivot.' : ''), vedi: null });
  A.push({ t: 'Scrivi una base, un vettore per ogni variabile libera', chiedi: { forma: 'base', att: G, etichetta: 'base, un vettore per riga' }, r: generatori(tb, t) + '. Base: <b>' + insiemeH(G) + '</b>.', vedi: null });
  if (G.length > 1) A.push({ t: 'Perché sono indipendenti?', r: 'Guarda i posti delle variabili libere: ' + F.map(function (j, i) { return 'in ' + Ln[j] + ' solo ' + u[i] + ' ha un numero diverso da 0'; }).join(', ') + '. Se una loro combinazione dà 0, in quei posti si legge che ogni coefficiente è 0.', vedi: null }); return A;
 },
 criteri: function (e) {
  var M = e.M, t = M[0].length, s = M.length, X = C.trasposta(M), tb = T.tabella(X, s, '0', null, nc(t)), r = tb.piv.length, f = { tema: 'criteri', cop: { K: 1, I: 1 } };
  return [{ t: 'Scrivi la matrice a e riducila a scalini', r: mosse(tb.giu), tav: stato(tb, tb.scalini, tb.giu), vedi: f }, { t: 'C’è un pivot in ogni colonna?', r: T.quanti(r, t) + ': ' + (r === t ? 'sì. Ker(A) = {0}, quindi A è <b>iniettiva</b>.' : 'no. dim Ker(A) = ' + (t - r) + ', quindi A <b>non è iniettiva</b>.'), vedi: { tema: 'criteri', cop: { I: 1 } } },
   { t: 'C’è un pivot in ogni riga?', r: (r === 1 ? '1 pivot' : r + ' pivot') + ' su ' + s + ' righe: ' + (r === s ? 'sì. Im(A) = ' + T.rn(s) + ', quindi A è <b>suriettiva</b>.' : 'no. dim Im(A) = ' + r + ' è meno di ' + s + ', quindi A <b>non è suriettiva</b>.'), vedi: { tema: 'criteri', corre: true } },
   { t: 'È un isomorfismo?', r: r === t && r === s ? '<b>Sì</b>: è iniettiva e suriettiva.' : '<b>No</b>.' + (t !== s ? ' Fra spazi di dimensione diversa non può esserlo.' : ' Fra spazi della stessa dimensione iniettiva e suriettiva vanno insieme: qui mancano tutte e due.'), vedi: { tema: 'dim' } }];
 },
 esiste: function (e) { return e.P.map(function (p) { return { t: p[0], r: p[1], vedi: p[2] ? { tema: 'insieme', M: p[2] === 1 ? undefined : p[2] } : { tema: 'insieme', cop: { K: 1, I: 1 }, n: 33, M: PXY } }; }); }
};
function ricetta(e) { return CHE[e.che](e); }
var CALC = [['dim', 'dim Ker(A) e rango'], ['basi', 'basi di Ker(A) e Im(A)'], ['criteri', 'se è iniettiva o suriettiva']];

/* ---------------------------------------------------------------- domande a caso */
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function uno(a) { return a[Math.floor(Math.random() * a.length)]; }
function mischia(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = rnd(0, i), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
function rV(n, k) { var v; do { v = seq(n).map(function () { return rnd(-k, k); }); } while (!v.some(Boolean)); return V(v); }
function piccoli(v, k) { return v.every(function (x) { return x.d === BigInt(1) && Math.abs(C.toNum(x)) <= k; }); }
/* matrice s × t di rango r con numeri piccoli; colonne combinazioni di r colonne indipendenti */
function rMat(t, s, r) {
 var R, X; for (;;) { do { R = seq(r).map(function () { return rV(s, 2); }); } while (r && C.rank(R) < r); X = R.slice(); while (X.length < t) X.splice(rnd(1, X.length), 0, T.comb(R, R.map(function () { return C.Q(rnd(-2, 2)); }))); if (X.every(function (x) { return piccoli(x, 5); }) && X.filter(C.isNull).length < (r === 1 && t === 2 ? 1 : 2)) return C.trasposta(X); }
}
function mappa(M) { return 'A: ' + T.rn(M[0].length) + ' → ' + T.rn(M.length) + ', A' + xyz(M[0].length) + ' = ' + formula(M) + '.'; }
function righeT(M) { return M.map(fv).join(', '); }
var TIPI = [['rango', 'quanto vale il rango'], ['ker', 'quanto vale dim Ker(A)'], ['tipo', 'iniettiva o suriettiva?'], ['col', 'quale insieme è una base di Im(A)'], ['bker', 'scrivi una base di Ker(A)'], ['bim', 'scrivi una base di Im(A)'], ['insieme', 'nucleo e immagine a confronto']];
function domanda(tipo) {
 var d = { tipo: tipo }, F, M, X, tb, G, W, t, s, r, k, o, K, i, w, a, opz, x; function fai(f) { t = f[0]; s = f[1]; r = f[2]; M = rMat(t, s, r); legge(); } function legge() { t = M[0].length; s = M.length; X = C.trasposta(M); tb = T.tabella(X, s, '0', null, nc(t)); r = tb.piv.length; k = t - r; G = T.soluzioni(tb, t); W = tb.piv.map(function (j) { return X[j]; }); } function chiudi(z) { d.e = dati({ n: 10 * t + s, M: M.map(num) }); return unisci(d, z); }
 if (tipo === 'rango' || tipo === 'ker') {
  F = uno([[2, 2], [3, 2], [2, 3], [3, 3], [3, 3], [4, 3], [3, 4]]); fai([F[0], F[1], uno([1, 2, 2, 3].filter(function (x) { return x <= Math.min(F[0], F[1]); }))]); w = 'In colonna le immagini della base canonica: ' + X.map(fv).join(', ') + '. Gauss dà ' + T.quanti(r, t) + '. ';
  return tipo === 'rango' ? chiudi({ tool: 'drango', testo: mappa(M) + ' Quanto vale il rango di A?', opz: seq(Math.min(t, s) + 1).map(String), ok: r, spiega: w + 'Il rango è dim Im(A) = ' + r + '.', vedi: MAI, dopo: { tema: 'dim', corre: true }, parte: 'dim' }) : chiudi({ tool: 'dker', testo: mappa(M) + ' Quanto vale dim Ker(A)?', opz: seq(t + 1).map(String), ok: k, spiega: w + 'dim Ker(A) = ' + t + ' − ' + r + ' = ' + k + '.', vedi: MAI, dopo: { tema: 'dim', corre: true }, parte: 'dim' });
 }
 if (tipo === 'tipo') {
  o = rnd(0, 3); fai(uno([[[2, 2, 2], [3, 3, 3]], [[2, 3, 2], [3, 4, 3]], [[3, 2, 2], [4, 3, 3]], [[2, 2, 1], [3, 3, 2], [3, 2, 1], [2, 3, 1], [3, 3, 1]]][o]));
  return chiudi({ tool: 'diso', testo: mappa(M) + ' Che cosa si può dire di A?', opz: ['è un isomorfismo', 'è iniettiva, ma non suriettiva', 'è suriettiva, ma non iniettiva', 'non è né iniettiva né suriettiva'], ok: o, spiega: T.quanti(r, t) + ' e su ' + s + ' righe. ' + (r === t ? 'Un pivot per colonna: iniettiva. ' : 'Non c’è un pivot per colonna: dim Ker(A) = ' + k + ', non è iniettiva. ') + (r === s ? 'Un pivot per riga: suriettiva.' : 'Non c’è un pivot per riga: dim Im(A) = ' + r + ' è meno di ' + s + ', non è suriettiva.'), vedi: { tema: 'criteri', cop: { K: 1, I: 1 } }, dopo: { tema: 'criteri', corre: true }, parte: 'criteri' });
 }
 if (tipo === 'col') {
  do { fai(uno([[3, 3, 2], [3, 3, 2], [4, 3, 2], [4, 3, 2]])); if (Math.random() < 0.6) { a = uno([-1, 2, -2]); x = X.slice(); x[1] = C.vscale(C.Q(a), x[0]); M = C.trasposta(x); legge(); } K = [tb.piv.map(function (j) { return C.trasposta(tb.ridotta)[j]; }), X.slice(0, r), t === s ? tb.ridotta.slice(0, r) : X.slice(0, r + 1), W.concat([X[liberi(tb, t)[0]]]), W.slice(0, 1), t === s ? M.slice(0, r) : X.slice(1, r + 1)]; opz = [insieme(W)]; K.forEach(function (Y) { if (opz.length < 4 && !baseDi(Y, W) && !Y.some(C.isNull) && opz.indexOf(insieme(Y)) < 0) opz.push(insieme(Y)); }); } while (r !== 2 || opz.length < 4 || !X.every(function (x) { return piccoli(x, 6); }) || !tb.ridotta.every(function (x) { return piccoli(x, 6); })); x = opz[0]; opz = mischia(opz);
  return chiudi({ tool: 'dcol', testo: 'a ha righe ' + righeT(M) + '. La sua forma ridotta ha righe ' + righeT(tb.ridotta) + '. Quale di questi insiemi è una base di Im(A), con A(v) = av?', opz: opz, ok: opz.indexOf(x), spiega: 'I pivot della ridotta sono ' + dove(tb.piv) + '. Servono le stesse colonne, ma della matrice di partenza: ' + x + '. Gli altri insiemi escono da Im(A), sono dipendenti o hanno troppo pochi vettori.', vedi: MAI, dopo: { tema: 'gauss', corre: true }, parte: 'basi' });
 }
 if (tipo === 'bker' || tipo === 'bim') {
  do { fai(uno(tipo === 'bker' ? [[3, 2, 2], [3, 3, 2], [3, 3, 1], [4, 3, 2], [4, 3, 3], [2, 2, 1]] : [[3, 3, 2], [3, 3, 2], [4, 3, 2], [3, 4, 2], [2, 3, 2]])); } while (!G.every(function (u) { return piccoli(u, 7); }) || r > 1 && W.every(function (w) { return w.filter(function (y) { return !C.isZ(y); }).length === 1; }));
  return tipo === 'bker' ? chiudi({ tool: 'dker', testo: mappa(M) + ' Scrivi una base di Ker(A).', forma: 'base', att: G, righe: t, vuote: true, etichetta: 'base di Ker(A), un vettore per riga: lascia vuote le righe che non servono', spiega: T.quanti(r, t) + ': dim Ker(A) = ' + k + '. Una base è ' + insieme(G) + '.', vedi: MAI, dopo: { tema: 'gauss' }, parte: 'basi' }) : chiudi({ tool: 'dcol', testo: 'a ha righe ' + righeT(M) + ' e A(v) = av. Scrivi una base di Im(A).', forma: 'base', att: W, righe: Math.min(s, t), vuote: true, etichetta: 'base di Im(A), un vettore per riga: lascia vuote le righe che non servono', spiega: 'Pivot ' + dove(tb.piv) + ': le stesse colonne di a danno la base ' + insieme(W) + '.', vedi: MAI, dopo: { tema: 'gauss' }, parte: 'basi' });
 }
 /* insieme: una A per ognuno dei quattro casi */
 var OPZ = ['Ker(A) sta dentro Im(A), che è più grande', 'Im(A) sta dentro Ker(A), che è più grande', 'Ker(A) = Im(A)', 'nessuno dei due contiene l’altro']; o = rnd(0, 3); do { M = rCaso(o); legge(); a = quadro(dati({ n: 11 * t, M: M.map(num) }), { tema: 'insieme' }); } while (!M.every(function (x) { return piccoli(x, 5); }) || ['KinI', 'IinK', 'uguali', ''].indexOf(confronto(a)) !== o || !r || !k);
 return chiudi({ tool: 'dker', testo: mappa(M) + ' Come stanno fra loro Ker(A) e Im(A)?', opz: OPZ, ok: o, spiega: 'Ker(A) è ' + T.nome(T.base(G), t) + ', Im(A) è ' + T.nome(T.base(W), t) + '. ' + (o === 0 ? 'Il nucleo sta nell’immagine.' : o === 1 ? 'L’immagine sta nel nucleo.' : o === 2 ? 'Sono lo stesso sottospazio.' : 'Si incontrano solo in 0, quindi insieme fanno ' + T.rn(t) + '.'), vedi: { tema: 'insieme', cop: { K: 1, I: 1 } }, dopo: { tema: 'insieme' }, parte: 'dim' });
}
function baseDi(Y, W) { return Y.length === W.length && C.rank(Y) === Y.length && Y.every(function (y) { return T.dentro(T.base(W), y); }); }
/* 0: rango 2 in R³ con il nucleo nell'immagine; 1: rango 1 in R³ con immagine nel nucleo; 2: rango 1 in R² con nucleo = immagine; 3: nucleo e immagine che si incontrano solo in 0 */
function rCaso(o) {
 var w, a, u, c, X, i; if (o === 0) { do { u = rV(3, 2); c = u.findIndex(function (x) { return C.eq(C.abs(x), 1); }); } while (c < 0); a = rV(3, 2); X = [u, a]; X = seq(3).map(function (j) { return j === c ? null : X.shift(); }); i = seq(3).filter(function (j) { return j !== c; }); X[c] = C.vscale(C.neg(u[c]), C.vadd(C.vscale(u[i[0]], X[i[0]]), C.vscale(u[i[1]], X[i[1]]))); return C.trasposta(X); }
 if (o === 2) { w = rV(2, 2); i = C.Q(uno([1, -1])); a = [C.neg(w[1]), w[0]].map(function (x) { return C.mul(i, x); }); } else if (o === 1) { w = rV(3, 2); do { a = rV(3, 2); } while (!C.isZ(C.dot(a, w))); } else if (Math.random() < 0.5) { i = uno([2, 3]); w = rV(i, 2); do { a = rV(i, 2); } while (C.isZ(C.dot(a, w))); } else return rMat(3, 3, 2);
 return w.map(function (x) { return a.map(function (y) { return C.mul(x, y); }); });
}

/* ---------------------------------------------------------------- sfide */
/* prova(q) → [riuscita, che cosa manca];  va: le colonne dove porta "Mostra" */
function sf(n, X, w) { return dati({ n: n, M: seq(X[0].length).map(function (i) { return X.map(function (x) { return x[i]; }); }), v: w }); }
var SFIDE = [
 { nome: '1 · Un nucleo più grande', tool: 'dker', e: sf(32, [[1, 2], [-1, -2], [2, 1]]), vedi: { tema: 'gauss', cop: { dice: 1 }, mano: { c: [2] } }, fine: sf(32, [[1, 2], [-1, -2], [2, 4]]), va: [2, [2, 4]], testo: 'A: R³ → R² ha c₁ = (1, 2) e c₂ = (−1, −2). Sposta c₃, a destra, in modo che dim Ker(A) = 2.', aiuto: 'dim Ker(A) = 3 − rango: il rango deve scendere a 1.', spiega: 'c₃ deve stare sulla retta delle altre due, per esempio (2, 4). Allora il rango è 1 e dim Ker(A) = 3 − 1 = 2.',
  prova: function (q) { return q.Ker.length === 2 ? [true] : [false, 'Il rango è ancora ' + q.r + ': dim Ker(A) = 3 − ' + q.r + ' = ' + (3 - q.r) + '.']; } },
 { nome: '2 · Rendila suriettiva', tool: 'drango', e: sf(32, [[1, 2], [2, 4], [-1, -2]]), vedi: { tema: 'gauss', cop: { dice: 1 }, mano: { c: [2] } }, fine: sf(32, [[1, 2], [2, 4], [2, 0]]), va: [2, [2, 0]], testo: 'Le tre colonne di a stanno sulla retta y = 2x. Sposta solo c₃ in modo che A: R³ → R² diventi suriettiva.', aiuto: 'Im(A) deve avere dimensione 2: ci vogliono due colonne indipendenti.', spiega: 'Basta che c₃ esca dalla retta, per esempio (2, 0). Allora il rango è 2 = dim R² e Im(A) = R².',
  prova: function (q) { return q.suriettiva ? [true] : [false, 'c₃ sta ancora sulla retta y = 2x: Im(A) è solo una retta.']; } },
 { nome: '3 · Il nucleo che vuoi tu', tool: 'dker', e: sf(33, [[1, 0, 1], [0, 1, 1], [1, 1, 0]]), vedi: { tema: 'gauss', cop: { dice: 1 }, mano: { c: [2] }, ob: { l: 0, X: [[1, -2, 1]] } }, fine: sf(33, [[1, 0, 1], [0, 1, 1], [-1, 2, 1]]), va: [2, [-1, 2, 1]], testo: 'c₁ = (1, 0, 1) e c₂ = (0, 1, 1) sono fisse. Sposta c₃ in modo che Ker(A) sia la retta generata da (1, −2, 1), bianca a sinistra.', aiuto: 'A(1, −2, 1) = c₁ − 2c₂ + c₃ deve fare 0.', spiega: 'c₃ = 2c₂ − c₁ = (−1, 2, 1). Una relazione fra le colonne è un vettore del nucleo.',
  prova: function (q) { return T.uguali(T.base(q.Ker), q.ob.X) ? [true] : [false, 'Adesso c₁ − 2c₂ + c₃ = ' + fv(av(q.M, V([1, -2, 1]))) + ', non 0.']; } },
 { nome: '4 · L’immagine dentro il nucleo', tool: 'dker', e: sf(33, [[1, 0, 0], [0, 0, 0], [0, 0, 0]]), vedi: { tema: 'insieme', cop: { dice: 1 }, mano: { c: [0] } }, fine: sf(33, [[0, 1, 1], [0, 0, 0], [0, 0, 0]]), va: [0, [0, 1, 1]], testo: 'c₂ = c₃ = 0, quindi Ker(A) è il piano x = 0. Sposta c₁, senza metterla in 0, in modo che Im(A) stia dentro Ker(A).', aiuto: 'Im(A) è la retta generata da c₁: deve stare nel piano x = 0.', spiega: 'Va bene ogni c₁ = (0, b, c) diversa da 0, per esempio (0, 1, 1). Allora A(A(v)) = 0 per ogni v.',
  prova: function (q) { return C.isNull(q.X[0]) ? [false, 'c₁ = 0 non vale: A sarebbe la trasformazione nulla.'] : confronto(q) === 'IinK' ? [true] : [false, 'c₁ = ' + fv(q.X[0]) + ' non sta nel piano x = 0.']; } },
 { nome: '5 · Il nucleo dentro l’immagine', tool: 'dker', e: sf(33, [[0, 0, 0], [0, 1, 0], [0, 0, 1]]), vedi: { tema: 'insieme', cop: { dice: 1 }, mano: { c: [1] } }, fine: sf(33, [[0, 0, 0], [1, 0, 0], [0, 0, 1]]), va: [1, [1, 0, 0]], testo: 'c₁ = 0 e c₃ = (0, 0, 1): il nucleo è l’asse x. Sposta c₂ in modo che Ker(A) stia dentro Im(A).', aiuto: 'Im(A) è il piano generato da c₂ e c₃: deve contenere (1, 0, 0).', spiega: 'c₂ deve stare nel piano xz, fuori dall’asse z: per esempio (1, 0, 0). Allora Im(A) è il piano xz, che contiene l’asse x.',
  prova: function (q) { return confronto(q) === 'KinI' ? [true] : [false, q.r < 2 ? 'c₂ sta sull’asse z: Im(A) è solo una retta e Ker(A) è diventato un piano.' : 'Im(A) è ' + T.nome(T.base(q.W), 3) + ', che non contiene l’asse x.']; } },
 { nome: '6 · Insieme fanno tutto R³', tool: 'dker', e: sf(33, [[0, 0, 0], [1, 0, 0], [0, 0, 0]]), vedi: { tema: 'insieme', cop: { dice: 1 }, mano: { c: [1] } }, fine: sf(33, [[0, 0, 0], [1, 1, 0], [0, 0, 0]]), va: [1, [1, 1, 0]], testo: 'c₁ = c₃ = 0. Adesso Im(A) sta dentro Ker(A), il piano y = 0. Sposta c₂ in modo che Ker(A) + Im(A) = R³.', aiuto: 'dim(Ker + Im) = 3 − dim(Ker ∩ Im): la retta Im(A) deve uscire dal piano.', spiega: 'Basta che la y di c₂ sia diversa da 0, per esempio (1, 1, 0). Allora si incontrano solo in 0.',
  prova: function (q) { return q.som.length === 3 ? C.isNull(q.X[1]) ? [false, 'c₂ = 0 non vale: A sarebbe la trasformazione nulla.'] : [true] : [false, 'c₂ = ' + fv(q.X[1]) + ' sta nel piano y = 0: insieme fanno solo quel piano.']; } },
 { nome: '7 · Rendila iniettiva', tool: 'diso', e: sf(23, [[1, -1, 2], [-2, 2, -4]]), vedi: { tema: 'gauss', cop: { dice: 1 }, mano: { c: [1] } }, fine: sf(23, [[1, -1, 2], [1, 2, 0]]), va: [1, [1, 2, 0]], testo: 'A: R² → R³ ha c₁ = (1, −1, 2) e c₂ = −2c₁. Sposta c₂ in modo che A diventi iniettiva.', aiuto: 'Ker(A) = {0} vuol dire che nessuna combinazione delle colonne, a parte quella con tutti 0, dà 0.', spiega: 'Basta che c₂ non sia un multiplo di c₁, per esempio (1, 2, 0). Suriettiva invece non può diventare: con 2 colonne il rango è al massimo 2.',
  prova: function (q) { return q.iniettiva ? [true] : [false, C.isNull(q.X[1]) ? 'c₂ = 0 vuol dire A(0, 1) = 0: il nucleo non è {0}.' : 'c₂ è ancora un multiplo di c₁: le colonne sono dipendenti.']; } }
];
var TEMI = [['dim', 'dim Ker + rango'], ['gauss', 'Basi con Gauss'], ['criteri', 'Iniettiva? Suriettiva?'], ['insieme', 'Ker e Im insieme']];
var DICE = {
 dim: 'Prendi una base di Ker(A) e completala a una base del dominio. I vettori aggiunti finiscono in una base di Im(A).', gauss: 'Le mosse di riga non cambiano Ker(A), ma spostano Im(A). Per questo la base di Im(A) si prende dalle colonne di partenza.',
 criteri: 'Iniettiva: solo 0 finisce in 0, un pivot per colonna. Suriettiva: si arriva dappertutto, un pivot per riga.', insieme: 'Le dimensioni di Ker(A) e Im(A) sommate danno dim V, ma i due sottospazi possono stare uno dentro l’altro.'
};

/* ================================================================ interfaccia */
function mount(el, esito, dt) {
 var F = {}; // campi dei pannelli, da tenere uguali alle figure
 function metti(Z, a) { var n = Z.st.n; Z.st.d[n] = unisci(unisci({}, Z.st.d[n]), a); }
 function vivo(f) { return f && f.el.isConnected; } function come(q) { return [q.Ker.length > 0, q.P.length > 0].join(); }
 function cambiaM(M, Z) {
  var q = Z.st.q, prima = come(q); q.M = M; aggiorna(q); q.f = lato(q, 0); q.g = 0; if (Z.st.modo === 'esplora') { metti(Z, { M: M }); Z.mia(); if (vivo(F.a)) F.a.metti(M); } if (F.c) F.c.forEach(function (x) { if (vivo(x.f)) x.f.metti(q.X[x.j]); });
  if (Z.st.modo === 'esplora' && come(q) !== prima) Z.comandi(); Z.agg();
 }
 function mettiC(j, x, Z) { var X = Z.st.q.X.slice(); X[j] = x; cambiaM(C.trasposta(X), Z); }
 function mettiV(v, Z) { var q = Z.st.q; q.v = v; metti(Z, { v: v }); if (vivo(F.v)) F.v.metti(v); Z.agg(); }
 function campoA(Z) { var n = Z.st.n, t = lato({ n: n }, 0); F.a = B.matrice({ nome: 'matrice a', aria: 'matrice a di A', val: Z.st.d[n].M, testa: T.lettere(t), onch: function (M) { if (Z.st.modo === 'Guidato') { metti(Z, { M: M }); Z.mia(); Z.passi(); } else cambiaM(M, Z); Z.allarga(); } }); return F.a.el; }
 function campoV(Z) { F.v = B.vettore({ nome: 'v', colore: '#eef1fb', val: Z.st.d[Z.st.n].v, coord: T.lettere(lato(Z.st, 0)), onch: function (x) { mettiV(x, Z); Z.allarga(); } }); return F.v.el; }
 function va(q, Z) {
  var t = tema(q), a, b, k = q.Ker.length; if (q.tema === 'insieme') { Z.agg(); return; } if (t === 'dim') { b = lato(q, 0); a = q.f < b ? q.f : 0; Z.corri([{ dur: Math.max(0.5, 1.5 * (b - a)), fa: function (f, x) { x.f = a + (b - a) * f; } }], function (x) { x.f = b; }); return; }
  if (t === 'gauss') { b = q.P.length; if (!b) { Z.agg(); return; } a = q.g < b ? q.g : 0; Z.corri([{ dur: Math.max(0.6, 1.3 * (b - a)), fa: function (f, x) { x.g = a + (b - a) * f; } }], function (x) { x.g = b; }); return; }
  if (k) { Z.corri([{ dur: 4, fa: function (f, x) { x.s = Math.cos(2 * Math.PI * f) + 1 * Math.sin(2 * Math.PI * f); } }], function (x) { x.s = 1; }); return; }
  Z.corri([{ dur: 4, fa: function (f, x) { x.gv = ruotato(num(x.v), f); } }], function (x) { x.gv = null; });
 }
 return g.AlgLab.monta(el, esito, dt, {
  blocco: 'b6', intro: 'Una base del dominio entra in A. Quanti vettori finiscono in 0, e quanti restano indipendenti? La somma dei due numeri è sempre la dimensione del dominio.', file: 'dimensione', nome: [{ 2: 'Il dominio, un piano', 3: 'Il dominio, lo spazio' }, { 2: 'Il codominio, un piano', 3: 'Il codominio, lo spazio' }], stato: { sposta: true }, due: sopra,
  esempi: ESEMPI, prendi: function (e) { return { n: e.n, M: e.M, v: e.v }; }, nomeMia: 'la mia A', nomeEsercizioMio: 'con la mia A', temi: TEMI, dice: DICE, calc: CALC, parteDi: function (st) { return st.tema === 'gauss' ? 'basi' : st.tema === 'criteri' ? 'criteri' : 'dim'; }, esercizi: ESERCIZI, tipi: TIPI, domanda: domanda, ricetta: ricetta,
  colore: function (x) { var j = /^c(.)$/.exec(x); return j ? COL['₁₂₃₄'.indexOf(j[1])] : ''; }, casella: function (x) { return T.casella(x); }, quadro: quadro, figura: figura, lavagna: lavagna, titolo: titolo, legenda: legenda, descrivi: descrivi, grandezza: grandezza, guarda: guarda,
  libera: function (st) { return { tema: st.tema, v: st.d[st.n].v, mano: { v: 1, c: st.sposta ? seq(lato(st, 0)) : null } }; },
  maniglie: function (q, Z, l) {
   var a = q.mano || {}, M = [], n = lato(q, l), t = tema(q), lim = Math.max(3, Math.floor(Z.ora(l).E)); if (Z.st.modo === 'Guidato' || Z.st.modo === 'prevedi') return M;
   if (t === 'criteri' && !l && a.v) M.push({ id: 'v', nome: 'v', p: num(q.v), passo: n === 2 ? 0.5 : 1, lim: lim, metti: function (x) { mettiV(esatti(x), Z); } });
   if (a.c && (t === 'gauss' && l && q.g <= 0 || t === 'insieme' && !l)) a.c.forEach(function (j) { M.push({ id: 'c' + j, nome: 'colonna c' + T.ped(j + 1), p: num(q.X[j]), passo: 1, lim: lim, metti: function (x) { mettiC(j, V(x), Z); } }); }); return M;
  },
  clic: function (q, p, Z, l) { var E = Math.floor(Z.ora(l).E); if (Z.st.modo === 'esplora' && tema(q) === 'criteri' && !l) mettiV(esatti(p.map(function (y) { return Math.max(-E, Math.min(E, y)); })), Z); },
  comandi: function (q, Z) {
   var t = tema(q), c = q.cop, n = lato(q, 0); if (Z.st.modo === 'sfida' && !Z.st.vinta || q.tema === 'insieme') return null; if (t === 'dim') return c.K || c.I ? null : { fila: true, play: function () { return '▶ Uno alla volta'; }, vai: va, cursori: [{ nome: 'partiti', min: 0, max: n, passo: 0.05, val: function (x) { return x.f; }, testo: function (x) { return Math.floor(x + 1e-9) + ' di ' + n; }, metti: function (x, y) { x.f = y; } }] };
   if (t === 'gauss') return c.I || !q.P.length ? null : { fila: true, play: function () { return '▶ Fai le mosse'; }, vai: va, cursori: [{ nome: 'mosse', min: 0, max: q.P.length, passo: 0.05, val: function (x) { return x.g; }, testo: function (x, z) { return Math.floor(x + 1e-9) + ' di ' + z.P.length; }, metti: function (x, y) { x.g = y; }, limiti: function (x) { return [0, Math.max(1, x.P.length)]; } }] };
   return c.K ? null : q.Ker.length ? { fila: true, play: function () { return '▶ Muovi v′'; }, vai: va, cursori: [{ nome: 'v′ lungo Ker(A)', min: -2, max: 2, passo: 0.1, val: function (x) { return x.s; }, metti: function (x, y) { x.s = y; } }] } : { play: function () { return '▶ Fai girare v'; }, vai: va };
  },
  parti: function (q, w, Z) { va(q, Z); }, ferma: function (q) { if (tema(q) === 'criteri') { q.gv = null; q.s = 1; } },
  pannelli: function (Z) { var st = Z.st, tr = st.tema === 'gauss' || st.tema === 'insieme'; F = {}; return [L.gruppo('', [Z.dove(), Z.menuEsempi(), campoA(Z), tr ? L.interruttore({ nome: 'Trascina le colonne di a', val: st.sposta, onch: function (x) { st.sposta = x; Z.libera(); } }).el : null].filter(Boolean)), Z.sezioneTema(st.tema === 'criteri' ? [campoV(Z)] : [])]; },
  campi: function (Z) { F = {}; return [Z.dove(), Z.menuEsempi(), campoA(Z)]; },
  scritte: function (q) { var t = lato(q, 0), s = lato(q, 1), P = q.piv; return B.dati([['forma ridotta', B.mat(q.tb.ridotta, { letto: 'forma ridotta', cl: function (i, j) { return P[i] === j ? 'alg-pv' : ''; } })], ['base di Ker(A)', insiemeB(q.Ker)], ['base di Im(A)', insiemeB(q.W)], ['A: ' + T.rn(t) + ' → ' + T.rn(s), q.iniettiva && q.suriettiva ? 'isomorfismo' : q.iniettiva ? 'solo iniettiva' : q.suriettiva ? 'solo suriettiva' : 'né iniettiva né suriettiva']]); },
  sfide: SFIDE.map(function (s) { return unisci(unisci({}, s), { mostra: function (q, Z) { mettiC(s.va[0], V(s.va[1]), Z); Z.allarga(); }, campi: function (Z) { F = {}; F.c = s.vedi.mano.c.map(function (j) { return { j: j, f: B.vettore({ nome: 'c' + T.ped(j + 1), colore: COL[j], val: Z.st.q.X[j], onch: function (x) { mettiC(j, x, Z); Z.allarga(); } }) }; }); return [L.gruppo('Con i numeri', F.c.map(function (x) { return x.f.el; }))]; } }); }),
  vinta: function (q) { q.cop = {}; }
 });
}
function insiemeB(X) { return X.length ? '{' + X.map(fvh).join(', ') + '}' : '∅'; }

g.ALGLAB = g.ALGLAB || {};
g.ALGLAB.dimensione = { mount: mount, _core: { dati: dati, ESEMPI: ESEMPI, ESERCIZI: ESERCIZI, esercizio: esercizio, esempio: esempio, quadro: quadro, aggiorna: aggiorna, tema: tema, baseDom: baseDom, dopo: dopo, confronto: confronto, figura: figura, lavagna: lavagna, legenda: legenda, sopra: sopra, titolo: titolo, descrivi: descrivi, grandezza: grandezza, guarda: guarda, ricetta: ricetta, CALC: CALC, TIPI: TIPI, domanda: domanda, SFIDE: SFIDE, TEMI: TEMI } };
if (g.AlgLab) g.AlgLab.compiti('AtlasAlgB6', 'dimensione', 'b6', ESERCIZI);
if (typeof module !== 'undefined') module.exports = g.ALGLAB.dimensione;
})(typeof window !== 'undefined' ? window : globalThis);
