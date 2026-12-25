/* Laboratorio "Nucleo, immagine e preimmagini" (Blocco 5): una trasformazione lineare A(v) = av vista dalle due parti, il dominio a sinistra e il codominio a destra.
 *  Esplora: si muove v e si guarda dove va A(v). Nucleo: v corre dentro Ker(A) e A(v) resta 0, poi lungo v + Ker(A) e A(v) non cambia. Immagine: i punti del dominio
 *   riempiono Im(A), generata dalle colonne (che si possono trascinare). A(Z): dove finiscono i punti di Z. A⁻¹(Y): quali v arrivano in Y, che è un sottospazio o un punto solo.
 *  Guidato: gli esempi degli appunti e la scheda 7, con la matrice che si riduce davvero. Prevedi: domande a caso. Sfida: vettori, colonne e sottospazi da trovare.
 * Conti esatti (core/sottospazi.js), impalcatura in core/laboratorio.js (due figure: q.n = 32 vuol dire da R³ a R²). Modulo AtlasAlgB5N, uno strumento solo.
 * ALGLAB.nucleo = {mount(el, esito(tool, ok), dati), _core}; parte senza DOM provata in tests/lab_nucleo_b5_test.js. */
(function (g) {
'use strict';
if (!g.AlgLab && typeof require !== 'undefined') { require('../../../js/lab/lab.js'); require('../core/esatto.js'); require('../core/spazio.js'); require('../core/piano.js'); require('../core/righe.js'); require('../core/banco.js'); require('../core/mappe.js'); require('../core/sottospazi.js'); require('../core/laboratorio.js'); }
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, T = g.AlgSotto, m = g.AlgMappe, L = g.Lab || {}, V = C.V, fq = B.fq, fv = B.fv, fvh = B.fvh, seq = T.seq, num = T.num, stato = T.stato, mosse = T.scriviMosse, unisci = g.AlgLab.unisci, lato = g.AlgLab.lato;
var ORO = '#ffd24a', VERDE = '#5fdca0', CZ = '#ff9a3c', CY = '#4ad2ff', VIOLA = '#c79bff', BIANCO = '#ffffff', GRIGIO = '#8a93b3', COL = m.COLONNE;
function zero(n) { return seq(n).map(function () { return 0; }); }
function lung(v) { return Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); }
function av(M, v) { return M.map(function (r) { return C.dot(r, v); }); }
function avN(F, v) { return F.map(function (r) { return r.reduce(function (s, x, j) { return s + x * v[j]; }, 0); }); }
function righe(M) { return M.map(V); }
function formula(M) { return '(' + M.map(function (r) { return m.lin(m.V(r), T.lettere(r.length)); }).join(', ') + ')'; }
function formulaH(M) { return '(' + M.map(function (r) { return T.linH(r); }).join(', ') + ')'; }
function xyz(n) { return '(' + T.lettere(n).join(', ') + ')'; }
function menoI(M) { return M.map(function (r, i) { return r.map(function (x, j) { return i === j ? C.sub(x, C.ONE) : x; }); }); }
function ker(M) { return T.base(C.nucleo(M)); }
function nc(k) { return seq(k).map(function (j) { return 'c' + T.ped(j + 1); }); }
/* A(1, 1, 2), senza doppia parentesi */
function di(v) { return 'A' + fv(v); }

/* ---------------------------------------------------------------- dati */
/* Y: un sottospazio scritto come negli altri laboratori, oppure un punto solo: (1, 1, 0) */
function leggiY(x, n) {
 var s = String(x).trim(), p = /^\{?\s*(\([^()]*\))\s*\}?$/.exec(s) && C.parseVettore(s.replace(/[{}]/g, ''), n); if (p) return { n: n, t: s, punto: p, base: null }; return T.sotto(x, n);
}
function dati(e) { var t = lato(e, 0), s = lato(e, 1); return unisci(e, { M: righe(e.M), Z: e.Z ? T.sotto(e.Z, t) : null, Y: e.Y ? leggiY(e.Y, s) : null, v: V(e.v || (t === 2 ? [2, 1] : [1, 1, 2])) }); }
var PXY = [[1, 0, 0], [0, 1, 0], [0, 0, 0]];
var ESEMPI = [
 ['P', 33, 'proiezione su z = 0', PXY, '⟨(1, 2, 1)⟩', '⟨(1, −1, 0)⟩', [1, 1, 2]], ['obl', 33, 'proiezione lungo (1, 1, 1)', [[1, 0, -1], [0, 1, -1], [0, 0, 0]], 'x = 0', '⟨(1, 2, 0)⟩', [2, 1, 2]],
 ['tre', 33, 'terza colonna = prima + seconda', [[1, 0, 1], [0, 1, 1], [2, 1, 3]], 'z = 0', 'x = 0', [1, 1, 0]], ['r1', 33, 'tutto su una retta', [[1, 2, 1], [2, 4, 2], [0, 0, 0]], 'asse x', '⟨(1, 2, 0)⟩', [1, 0, 0]],
 ['cic', 33, 'scambia le coordinate', [[0, 0, 1], [1, 0, 0], [0, 1, 0]], 'asse x', 'z = 0', [2, 1, 0]], ['nulla', 33, 'trasformazione nulla', [[0, 0, 0], [0, 0, 0], [0, 0, 0]], 'z = 0', '{0}', [1, 1, 2]],
 ['ass', 22, 'proiezione sull’asse x', [[1, 0], [0, 0]], 'y = x', 'y = x', [2, 1]], ['s711', 22, 'scheda 7, es. 11', [[2, 1], [1, 3]], 'y = x', '(3, 2)', [1, 0]], ['r12', 22, 'tutto sulla retta y = 2x', [[1, 2], [2, 4]], 'asse x', 'y = 2x', [2, 0]], ['nil', 22, 'nucleo e immagine sullo stesso asse', [[0, 1], [0, 0]], 'y = x', 'asse x', [1, 2]],
 ['xy', 32, 'dimentica la z', [[1, 0, 0], [0, 1, 0]], '⟨(1, 1, 2)⟩', 'y = x', [2, 1, 2]], ['due', 32, 'toglie la z alle altre due', [[1, 0, -1], [0, 1, -1]], 'z = 0', 'asse x', [2, 1, 1]], ['s1', 32, 'il nucleo è un piano', [[1, 1, 1], [2, 2, 2]], 'asse z', '(1, 2)', [1, 0, 1]],
 ['c15', 23, 'colonne (1, 0, 2) e (0, 1, 1)', [[1, 0], [0, 1], [2, 1]], 'y = x', '(1, 1, 3)', [1, 1]], ['ret', 23, 'tutto su una retta di R³', [[1, 1], [2, 2], [0, 0]], 'asse x', 'z = 0', [2, 1]]
].map(function (e) { return dati({ id: e[0], n: e[1], nome: e[2], M: e[3], Z: e[4], Y: e[5], v: e[6] }); });
var G1 = 'Appunti p. 65–68', G2 = 'Scheda 7 · es. 11 e 12';
var ESERCIZI = [
 { id: 'Q8', gr: G1, nome: 'proiezione su z = 0: nucleo e immagine', n: 33, M: PXY, che: 'kerim', testo: 'P: R³ → R³, P(x, y, z) = (x, y, 0). Trova Ker(P) e Im(P). Qui P si chiama A.' },
 { id: 'C4', gr: G1, nome: 'P(Z) e P⁻¹(Y)', n: 33, M: PXY, Z: '⟨(1, 2, 1)⟩', Y: '⟨(1, −1, 0)⟩', che: 'azpre', testo: 'P(x, y, z) = (x, y, 0), Z = {(t, 2t, t)} e Y = {(s, −s, 0)}. Determina P(Z) e P⁻¹(Y). Qui P si chiama A.' },
 { id: 'Q9', gr: G1, nome: 'A(L) e A⁻¹(L)', n: 22, M: [[1, 0], [0, 0]], Z: '⟨(1, 1)⟩', Y: 'y = x', che: 'azpre', testo: 'A(x, y) = (x, 0) su R² e L = {(t, t)}. Trova A(L) e A⁻¹(L). Qui L si chiama Z nel dominio e Y nel codominio.' },
 { id: 'D4', gr: G1, nome: 'la preimmagine di un punto', n: 33, M: PXY, Y: '(1, 1, 0)', che: 'pre', testo: 'P(x, y, z) = (x, y, 0). Trova P⁻¹({(1, 1, 0)}). È un sottospazio? Qui P si chiama A e il punto si chiama b.' },
 { id: 'Q15', gr: G1, nome: 'immagine di una matrice 3 × 2', n: 23, M: [[1, 0], [0, 1], [2, 1]], che: 'im', testo: 'a è la matrice con colonne (1, 0, 2) e (0, 1, 1). Che cos’è l’immagine di A: R² → R³, A(v) = av?' },
 { id: 'S7.11b', gr: G2, nome: '11: A⁻¹((3, 2))', n: 22, M: [[2, 1], [1, 3]], Y: '(3, 2)', che: 'pre', testo: 'A: R² → R² è lineare, A(0, 1) = (1, 3) e A(1, 0) = (2, 1), quindi A(x, y) = (2x + y, x + 3y). Trova A⁻¹((3, 2)).' },
 { id: 'S7.11c', gr: G2, nome: '11: i punti fissi', n: 22, M: [[2, 1], [1, 3]], che: 'fissi', testo: 'Con A(x, y) = (2x + y, x + 3y), quali punti di R² sono fissati da A?' },
 { id: 'S7.12', gr: G2, nome: '12: i vettori fissati', n: 33, M: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], che: 'fissi', testo: 'L’insieme {v : A(v) = v} dei vettori fissati è un sottospazio? Trovalo per la A scelta qui, A(x, y, z) = (z, x, y).' }
].map(dati);
function esercizio(id) { return ESERCIZI.filter(function (e) { return e.id === id || 'b5-' + e.id === id; })[0]; }
function esempio(id) { return ESEMPI.filter(function (e) { return e.id === id; })[0]; }

/* ---------------------------------------------------------------- lo stato delle due figure */
/* q = {n, M, tema: 'ker' | 'im' | 'az' | 'pre' | 'fis', Z, Y, cop: {R: risultato nascosto, p: punto nascosto, dice}, v = punto del dominio in numeri, K = lo stesso esatto (null mentre si muove),
 *  ab = numeri di z sui vettori Z.B, f = quanti punti del dominio sono già passati (0–1; 1 = si vede il risultato), fase: come si sta muovendo v, scia: punti già percorsi, mano: che cosa si trascina {v, c: [j], b, y},
 *  v0 = altro vettore da confrontare, meta = b da raggiungere, ob = {l, X}: retta o piano da ottenere;   Ker, Im, AZ, Pre = {p, X} o {vuota}, Fix: basi calcolate} */
function esatti(l) { return l.map(function (x) { return C.q(Math.round(x * 2), 2); }); }
function punto(X, l, n) { return seq(n).map(function (i) { return X.reduce(function (s, b, j) { return s + l[j] * C.toNum(b[i]); }, 0); }); }
/* A⁻¹(Y): tutti i v con A(v) in Y */
function preimmagine(M, Y) {
 var X = C.trasposta(M), t = X.length, r; if (Y.punto) { r = C.risolvi(M, Y.punto); return r.tipo === 'nessuna' ? { vuota: true } : { p: r.x0, X: ker(M) }; }
 return { p: V(zero(t)), X: T.daEquazioni(T.equazioni(Y.base, M.length).map(function (a) { return X.map(function (c) { return C.dot(a, c); }); }), t) };
}
function aggiorna(q) {
 var k; q.F = q.M.map(num); q.X = C.trasposta(q.M); q.Ker = ker(q.M); q.Im = T.base(q.X); q.Fix = lato(q, 0) === lato(q, 1) ? ker(menoI(q.M)) : [];
 if (q.Z) { q.AZ = T.base(q.Z.B.map(function (z) { return av(q.M, z); })); k = q.Z.B.length; q.ab = seq(k).map(function (j) { return q.ab && q.ab[j] !== undefined ? q.ab[j] : 1; }); if (q.tema === 'az') { q.v = punto(q.Z.B, q.ab, lato(q, 0)); q.K = k ? T.comb(q.Z.B, esatti(q.ab)) : V(zero(lato(q, 0))); } }
 if (q.Y) q.Pre = preimmagine(q.M, q.Y); return q;
}
function quadro(e, w, coperto) {
 var q = { n: e.n, M: w.M ? righe(w.M) : e.M, Z: e.Z, Y: e.Y, tema: w.tema, cop: unisci({}, w.cop), f: 1, fase: '', mano: w.mano, ab: w.ab, v0: w.v0 ? V(w.v0) : null, conKer: w.conKer, meta: w.meta ? V(w.meta) : null, ob: w.ob ? { l: w.ob.l, X: T.base(w.ob.X.map(V)) } : null }; if (coperto) q.cop = { R: 1, p: 1 }; q.K = V(w.v || e.v); q.v = num(q.K); return aggiorna(q);
}
/* p + ⟨X⟩: è tutta l'intersezione fra rette e piani che non passano per l'origine */
function nomeAff(p, X, n) {
 var a; if (T.dentro(X, p)) return T.nome(X, n); if (!X.length) return 'il punto ' + fv(p); if (X.length === n - 1) { a = T.equazioni(X, n)[0]; return (n === 2 ? 'la retta ' : 'il piano ') + B.equazione(a, C.dot(a, p)); } return 'la retta ' + fv(p) + ' + t' + fv(X[0]);
}
function nomePre(q) { var P = q.Pre, n = lato(q, 0); return P.vuota ? '∅' : nomeAff(P.p, P.X, n); }
/* A(v) sta in Y? Se no, la prima equazione che non torna */
function fuoriY(q, w) { if (q.Y.punto) return C.veq(w, q.Y.punto) ? null : { punto: true }; var a = T.equazioni(q.Y.base, w.length).filter(function (x) { return !C.isZ(C.dot(x, w)); })[0]; return a ? { a: a } : null; }
function tipo(X, n) { return X.length === 1 ? 'retta' : X.length ? 'piano' : 'punto'; }
/* punti interi del dominio, in ordine: 'cresce' = dal centro in fuori, se no una fila dopo l'altra */
function nuvola(t, cresce) {
 var R = t === 2 ? 4 : 2, P = [], i, j, k; function a(p) { return Math.max.apply(null, p.map(Math.abs)); } for (i = -R; i <= R; i++) for (j = -R; j <= R; j++) if (t === 2) P.push([i, j]); else for (k = -R; k <= R; k++) P.push([i, j, k]);
 return cresce ? P.map(function (p, i) { return [a(p), i, p]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; }) : P;
}

/* ---------------------------------------------------------------- figure: l = 0 dominio, l = 1 codominio */
function aff(p, X, n, E, c, s, a) {
 var P = num(p), k = X.length, d; a = a || {}; if (!k) return [{ t: 'punto', p: P, c: c, s: s, r: 7, forte: true }]; if (k === 1) return [{ t: 'retta', p: P, v: num(X[0]), c: c, s: s, sp: a.sp || 3.4, tr: a.tr }]; if (k === n) return T.disegna(X, n, { E: E, c: c, alfa: 0.13 });
 d = S3.vet(num(X[0]), num(X[1])); return [{ t: 'piano', n: d, d: S3.sca(d, P), centro: P, r: E * T.LATO, c: c, s: s, alfa: a.alfa || 0.24 }];
}
function figura(q, l) {
 var O = [], n = lato(q, l), t = q.tema, c = q.cop, E = q.E, z = zero(n), p = l ? avN(q.F, q.v) : q.v, zp = lung(p) < 1e-9, corre = q.f > 0 && q.f < 1;
 function met(e) { O.push(e); } function tutti(a) { a.forEach(met); } function sub(X, col, s, a) { tutti(T.disegna(X, n, unisci({ E: E, R: q.R, c: col, s: s, alfa: 0.24, alfaR: 1, sp: 3.4, r: 6, forte: false }, a))); }
 function fr(v, col, s, sp) { if (lung(v) > 1e-9) met({ t: 'vettore', v: v, c: col, s: s, sp: sp || 4 }); else met({ t: 'punto', p: z, c: col, s: s + ' = 0', r: 6 }); }
 if (l && (t === 'im' || q.mano && q.mano.c)) q.X.forEach(function (x, j) { fr(num(x), COL[j], 'c_' + (j + 1), 3.2); });
 if (q.ob && q.ob.l === l) sub(q.ob.X, BIANCO, 'obiettivo', { alfa: 0.12, tr: true, sp: 2.4 });
 if (q.v0) fr(l ? avN(q.F, num(q.v0)) : num(q.v0), VIOLA, l ? 'A(v_0)' : 'v_0', 3.4);
 if (l && q.meta) fr(num(q.meta), VIOLA, 'b', 3.4);
 if (q.scia && q.scia.length > 1) met({ t: 'linea', v: q.scia.map(function (x) { return l ? avN(q.F, x) : x; }), c: t === 'az' ? CZ : ORO, sp: 2, sottile: true, alfa: 0.8 });
 if (t === 'ker') {
  if (!c.R && !l) sub(q.Ker, ORO, 'Ker(A)'); if (!c.R && l && !(zp && !c.p)) met({ t: 'punto', p: z, c: ORO, s: '0', r: 6 }); if (c.p) return O;
  if (!l && !c.R && q.Ker.length && q.Ker.length < n && !T.dentro(q.Ker, q.K || esatti(q.v))) tutti(aff(q.K || esatti(q.v), q.Ker, n, E, ORO, 'v + Ker(A)', { tr: true, sp: 2, alfa: 0.1 }));
  fr(p, l && zp ? ORO : BIANCO, l ? 'A(v)' : 'v'); return O;
 }
 if (t === 'im') {
  if (!l) { if (q.conKer) sub(q.Ker, ORO, 'Ker(A)'); T.percorso(T.unita(n), q.v).forEach(function (s, j) { if (lung(s.v) > 1e-9 && !c.p) met({ t: 'segmento', a: s.a, b: s.b, c: COL[j], sp: 3 }); }); if (corre) punti(); if (!c.p) fr(p, BIANCO, 'v'); return O; }
  if (!c.R && !corre) sub(q.Im, VERDE, 'Im(A)', { alfa: n === 2 ? 0.13 : 0.22, r: 7 }); if (corre) punti(); if (!c.p) { T.percorso(q.X, q.v).forEach(function (s, j) { if (lung(s.v) > 1e-9) met({ t: 'segmento', a: s.a, b: s.b, c: COL[j], sp: 2.4, tr: n === 3 ? 8 : [6, 5] }); }); fr(p, BIANCO, 'A(v)'); } return O;
 }
 if (t === 'az') { if (!l) sub(q.Z.base, CZ, 'Z'); else if (!c.R) sub(q.AZ, CZ, 'A(Z)'); if (!c.p) fr(p, BIANCO, l ? 'A(z)' : 'z'); return O; }
 if (t === 'fis') { if (!c.R) sub(q.Fix, ORO, 'punti fissi'); if (!c.p) fr(p, BIANCO, l ? 'A(v)' : 'v'); return O; }
 var dentro = !fuoriY(q, av(q.M, q.K || esatti(q.v))) && !!q.K; if (l) { if (q.Y.punto && !c.R && q.Im.length < n) sub(q.Im, VERDE, 'Im(A)', { alfa: 0.12, tr: true, sp: 2 }); if (q.Y.punto) met({ t: 'punto', p: num(q.Y.punto), c: CY, s: 'b', r: 7, forte: true }); else sub(q.Y.base, CY, 'Y'); }
 else if (!c.R && !corre && !q.Pre.vuota) tutti(aff(q.Pre.p, q.Pre.X, n, E, CY, 'A⁻¹(' + (q.Y.punto ? 'b' : 'Y') + ')')); if (corre) punti(); if (!c.p) fr(p, dentro ? CY : BIANCO, l ? 'A(v)' : 'v'); return O;
 /* i punti del dominio già passati e le loro immagini, senza ripetere quelle che cadono nello stesso posto */
 function punti() {
  var P = nuvola(lato(q, 0), t === 'im'), k = Math.ceil(q.f * P.length), visti = {}; P.slice(0, k).forEach(function (x, i) {
   var w = avN(q.F, x), y = l ? w : x, chiave = y.map(function (a) { return Math.round(a * 1e6); }).join(), si = t === 'pre' && !fuoriY(q, av(q.M, V(x))); if (y.some(function (a) { return Math.abs(a) > E * 1.001; })) return; if (visti[chiave] && !si) return; visti[chiave] = 1;
   met({ t: 'punto', p: y, c: t === 'im' ? VERDE : si ? CY : GRIGIO, r: t === 'im' ? 3 : si ? 4.4 : 2.4 });
  });
 }
}
function legenda(q, l) {
 var R = [], c = q.cop, t = q.tema, n = lato(q, l), sf = q.mano; if (q.ob && q.ob.l === l) R.push([BIANCO, tipo(q.ob.X, n), 'obiettivo: ' + T.nome(q.ob.X, n)]);
 if (t === 'ker') { if (!l) { if (!c.R) R.push([ORO, tipo(q.Ker, n), 'Ker(A)']); if (!c.p && !c.R && q.Ker.length && q.Ker.length < n && q.K && !T.dentro(q.Ker, q.K)) R.push([ORO, 'tratteggio', 'v + Ker(A)']); } else if (!c.R) R.push([ORO, 'punto', '0, dove finisce tutto Ker(A)']); }
 if (t === 'im') { if (l) { if (!c.R) R.push([VERDE, tipo(q.Im, n), 'Im(A)']); } else { if (q.conKer) R.push([ORO, tipo(q.Ker, n), 'Ker(A)']); if (!c.p) R.push([BIANCO, 'retta', 'v']); } }
 if (t === 'az') { if (!l) R.push([CZ, tipo(q.Z.base, n), 'Z: ' + q.Z.t]); else if (!c.R) R.push([CZ, tipo(q.AZ, n), 'A(Z)']); }
 if (t === 'pre') { if (l) { R.push(q.Y.punto ? [CY, 'punto', 'b = ' + fv(q.Y.punto)] : [CY, tipo(q.Y.base, n), 'Y: ' + q.Y.t]); if (q.Y.punto && !c.R && q.Im.length < n) R.push([VERDE, q.Im.length > 1 ? 'piano' : 'tratteggio', 'Im(A)']); } else if (!c.R && !q.Pre.vuota) R.push([CY, tipo(q.Pre.X, n), 'A⁻¹(' + (q.Y.punto ? 'b' : 'Y') + ')']); }
 if (t === 'fis' && !c.R) R.push([ORO, tipo(q.Fix, n), 'punti fissi']); if (q.v0) R.push([VIOLA, 'retta', l ? 'A(v₀) = ' + fv(av(q.M, q.v0)) : 'v₀ = ' + fv(q.v0)]); if (l && q.meta) R.push([VIOLA, 'retta', 'b = ' + fv(q.meta)]);
 return R;
}
/* la riga sopra le figure */
function titolo(q) {
 var t = q.tema, c = q.cop, n = lato(q, 0), s = lato(q, 1), w = q.K && av(q.M, q.K), R1 = '', R2 = '', E = [], x, corre = q.f > 0 && q.f < 1; function pari() { return di(q.K) + ' = ' + (C.isNull(w) ? '0' : fv(w)); }
 if (t === 'ker') {
  R1 = c.R ? 'Ker(A) = ?' : 'Ker(A) = <b>' + T.nome(q.Ker, n) + '</b>'; if (!c.p) { R2 = q.fase === 'dentro' ? 'v si muove dentro Ker(A): A(v) resta fermo in 0.' : q.fase === 'accanto' ? 'v si muove lungo v + Ker(A): A(v) non cambia.' : !w ? 'v si muove nel dominio.' : pari() + (C.isNull(w) ? ': v sta in Ker(A).' : ': v non sta in Ker(A).');
   if (w && !q.fase && !c.R && !C.isNull(w) && q.Ker.length && q.Ker.length < n) R2 += ' Tutti i punti di v + Ker(A) finiscono lì.'; if (q.v0 && w && !C.isNull(w)) R2 = pari() + ', ' + 'A(v₀) = ' + fv(av(q.M, q.v0)) + '.'; }
 }
 if (t === 'im') { R1 = c.R ? 'Im(A) = ?' : 'Im(A) = <b>' + T.nome(q.Im, s) + '</b>'; if (corre) R2 = 'Ogni v del dominio va in A(v): tutte le immagini insieme sono Im(A).'; else if (q.conKer) R2 = 'Ker(A) = ' + T.nome(q.Ker, n) + '.'; else if (!c.p) R2 = w ? 'A(v) = ' + T.scriviComb(q.K, nc(n)) + ' = ' + fv(w) + (q.meta ? (C.veq(w, q.meta) ? ' = b.' : ', non ancora b.') : ': i numeri di v sono i coefficienti delle colonne.') : 'v si muove nel dominio.'; }
 if (t === 'az') { R1 = c.R ? 'A(Z) = ?' : 'A(Z) = <b>' + T.nome(q.AZ, s) + '</b>'; if (!c.p) R2 = q.fase || !w ? 'z percorre Z e A(z) percorre A(Z).' : 'z = ' + fv(q.K) + ' sta in Z, quindi ' + pari() + ' sta in A(Z).'; if (!c.R) E = q.AZ.length < q.Z.base.length ? [['no', 'Z contiene vettori di Ker(A), che finiscono in 0']] : []; }
 if (t === 'pre') {
  x = q.Y.punto ? 'b' : 'Y'; R1 = c.R || corre ? 'A⁻¹(' + x + ') = ?' : 'A⁻¹(' + x + ') = <b>' + nomePre(q) + '</b>'; if (corre) R2 = 'Per ogni v si guarda se A(v) ' + (q.Y.punto ? 'è b' : 'sta in Y') + ': quelli azzurri ci finiscono.'; else if (!c.p && w) { var a = fuoriY(q, w); R2 = pari() + (a ? (a.punto ? ', non b: v non sta in A⁻¹(b).' : ' non sta in Y: lì ' + T.eq(a.a).replace(' = 0', '') + ' vale ' + fq(C.dot(a.a, w)) + ', non 0.') : q.Y.punto ? ', cioè b: v sta in A⁻¹(b).' : ' sta in Y: v sta in A⁻¹(Y).'); }
  if (!c.R && !corre) E = q.Pre.vuota ? [['no', 'b non sta in Im(A)']] : C.isNull(q.Pre.p) && T.dentro(q.Pre.X, q.Pre.p) && !(q.Y.punto && !C.isNull(q.Y.punto)) ? [['si', 'è un sottospazio'], ['si', 'contiene Ker(A)']] : [['no', 'non contiene 0: non è un sottospazio']];
 }
 if (t === 'fis') { R1 = c.R ? 'Punti fissi: ?' : 'Punti fissi: <b>' + T.nome(q.Fix, n) + '</b>'; if (!c.p) R2 = q.fase || !w ? 'v si muove fra i punti fissi: A(v) è sempre uguale a v.' : pari() + (C.veq(w, q.K) ? ': v resta fermo.' : ': v si sposta.'); }
 return [R1, R2, c.dice ? [] : E];
}
function descrivi(q, l) {
 var n = lato(q, l), r = titolo(q), w = q.K && (l ? av(q.M, q.K) : q.K), P = [l ? 'Codominio ' + T.rn(n) : 'Dominio ' + T.rn(n)], t = q.tema, c = q.cop; if (!c.p && w) P.push((l ? (t === 'az' ? 'A(z)' : 'A(v)') : t === 'az' ? 'z' : 'v') + ' = ' + fv(w));
 if (t === 'az') { if (!l) P.push('Z è ' + T.nome(q.Z.base, n)); } if (t === 'pre' && l) P.push(q.Y.punto ? 'b = ' + fv(q.Y.punto) : 'Y è ' + T.nome(q.Y.base, n)); if (l && (t === 'im' || q.mano && q.mano.c)) P.push('Colonne: ' + q.X.map(fv).join(', ')); if (q.ob && q.ob.l === l) P.push('Obiettivo: ' + T.nome(q.ob.X, n)); if (l === ({ ker: 0, im: 1, az: 1, pre: 0, fis: 0 })[t]) P.push(r[0]); return P.join('. ') + '.';
}
function grandezza(q, l) {
 var n = lato(q, l), P = [], M = 0, c = q.cop, t = q.tema; function p(v) { P.push(v); } if (!c.p) p(l ? avN(q.F, q.v) : q.v); if (q.v0) p(l ? avN(q.F, num(q.v0)) : num(q.v0)); if (l && (t === 'im' || q.mano && q.mano.c)) q.X.forEach(function (x) { p(num(x)); }); if (l && q.meta) p(num(q.meta));
 if (t === 'az') q.Z.B.forEach(function (x) { p(l ? avN(q.F, num(x)) : num(x)); }); if (t === 'pre') { if (l) (q.Y.punto ? [q.Y.punto] : q.Y.B).forEach(function (x) { p(num(x)); }); else if (!q.Pre.vuota) p(num(q.Pre.p)); }
 P.forEach(function (v) { v.forEach(function (x) { M = Math.max(M, Math.abs(x)); }); }); return S3.semilato(Math.max(M * 1.06, n === 2 ? 4 : 3));
}
/* direzioni e piani da leggere bene nella vista 3D */
function guarda(q, l) {
 var D = [], N = [], P = []; function s(X) { X = X.map(num); if (X.length === 1) D.push(X[0]); if (X.length === 2) N.push(S3.vet(X[0], X[1])); } if (lato(q, l) !== 3) return { dir: D, nor: N, punti: P };
 if (q.tema === 'ker' && !l) s(q.Ker); if (q.tema === 'im' && l) s(q.Im); if (q.tema === 'az') s(l ? q.AZ : q.Z.base); if (q.tema === 'pre') { if (!l && !q.Pre.vuota) s(q.Pre.X); if (l && !q.Y.punto) s(q.Y.base); } if (q.tema === 'fis') s(q.Fix); if (q.ob && q.ob.l === l) s(q.ob.X); if (!q.cop.p && q.tema !== 'az') D.push(l ? avN(q.F, q.v) : q.v); D = D.filter(function (d) { return lung(d) > 1e-9; }); return { dir: D, nor: N, punti: P };
}

/* ---------------------------------------------------------------- "come si fa" */
/* dopo i generatori G trovati a mano: come si chiama il sottospazio di base X */
function cioe(X, G, n) { var s = T.nome(X, n); return s.indexOf('generata') < 0 ? ', cioè ' + s : C.veq(X[0], G[0]) ? ', una retta' : ', una retta: va bene anche ogni multiplo, come ' + fvh(X[0]); }
function condiz(E) { return T.condiz(E.filter(function (a) { return !C.isNull(a); })) || '0 = 0'; }
/* soluzioni di Mv = 0: chi = "Ker(A)", inizio = frase del primo passo */
function omogeneo(M, chi, inizio, f, fine) {
 var n = M[0].length, t = T.sistema(M, n), F = T.liberi(t, n), G = T.soluzioni(t, n), Ln = T.lettere(n), A = [unisci({ tav: stato(t, t.da), vedi: f }, inizio)]; if (t.giu.length + t.su.length) A = A.concat(T.riduci(t, f));
 if (!F.length) return A.concat([{ t: 'Ci sono variabili libere?', r: 'No, un pivot per ogni colonna: l’unica soluzione è 0. ' + chi + ' = <b>{0}</b>.', vedi: fine }]);
 A.push({ t: 'Quali variabili sono libere? Trova i generatori di ' + chi, chiedi: G.length === 1 ? { forma: 'direzione', att: G[0], coord: Ln, etichetta: 'generatore' } : { forma: 'base', att: G, etichetta: 'generatori, uno per riga' }, r: (F.length === 1 ? 'È libera ' : 'Sono libere ') + T.elenco(F.map(function (j) { return Ln[j]; })) + (F.length === 1 ? ': mettila a 1. ' : ': una alla volta a 1, le altre a 0. ') + chi + ' = <b>⟨' + G.map(fvh).join(', ') + '⟩</b>' + cioe(T.base(G), G, n) + '.', vedi: fine }); return A;
}
var CHE = {
 ker: function (e) { return omogeneo(e.M, 'Ker(A)', { t: 'v sta in Ker(A) quando A(v) = 0: scrivi il sistema av = 0', r: 'Una riga per ogni coordinata di A(v): ' + condiz(e.M) + '.' }, { tema: 'ker', cop: { R: 1, p: 1 } }, { tema: 'ker', corre: true }); },
 im: function (e) {
  var X = C.trasposta(e.M), k = X.length, s = e.M.length, nm = nc(k), t = T.tabella(X, s, 'xyz', null, nm), I = T.base(X), senza = seq(k).filter(function (j) { return t.piv.indexOf(j) < 0; }), f = { tema: 'im', cop: { R: 1, p: 1 } };
  return [{ t: 'Ogni A(v) è una combinazione delle colonne di a: Im(A) = ⟨' + nm.join(', ') + '⟩. Per le equazioni scrivi ' + xyz(s) + ' a destra', r: xyz(s) + ' è un punto del codominio: sta in Im(A) se il sistema ha soluzione.', tav: stato(t, t.da), vedi: f }, { t: 'Riduci a scalini', r: mosse(t.giu), tav: stato(t, t.scalini, t.giu), vedi: f },
   { t: 'Quali colonne hanno il pivot?', r: T.quanti(t.piv.length, k) + ': ' + (senza.length ? T.elenco(senza.map(function (j) { return nm[j]; })) + (senza.length > 1 ? ' sono di troppo' : ' è di troppo') + '. ' : 'nessuna è di troppo. ') + 'Im(A) = <b>' + (t.piv.length ? '⟨' + t.piv.map(function (j) { return nm[j]; }).join(', ') + '⟩' : '{0}') + '</b>.', vedi: f },
   { t: 'Che cos’è Im(A)?', chiedi: T.chiedi(I, s, 'Im(A)'), r: t.eq.length ? 'Le righe senza pivot chiedono ' + T.condiz(t.eq) + ': Im(A) è <b>' + T.nome(I, s) + '</b>.' : 'C’è un pivot in ogni riga: ogni ' + xyz(s) + ' va bene. Im(A) = <b>tutto ' + T.rn(s) + '</b>.', vedi: { tema: 'im', corre: true } }];
 },
 kerim: function (e) { return CHE.ker(e).concat(CHE.im(e)); },
 az: function (e) {
  var Z = e.Z, s = e.M.length, f = { tema: 'az', cop: { R: 1, p: 1 } }, G = T.genDi(Z), W = G.map(function (z) { return av(e.M, z); }), AZ = T.base(W), nm = G.map(function (z, j) { return 'z' + T.ped(j + 1); }), A = T.passiGen(Z, 'Z', f); if (!G.length) return A.concat([{ t: 'Dove finisce Z?', r: 'Z = {0} e A(0) = 0: A(Z) = <b>{0}</b>.', vedi: { tema: 'az' } }]);
  A.push({ t: 'Applica A ' + (G.length > 1 ? 'ai generatori' : 'al generatore') + ' di Z', chiedi: G.length === 1 ? { forma: 'vettore', att: W[0], etichetta: 'A(' + nm[0] + ')' } : { forma: 'matrice', att: W, etichetta: T.elenco(nm.map(function (x) { return 'A(' + x + ')'; })) + ', uno per riga' }, r: G.map(function (z, j) { return 'A(' + nm[j] + ') = A' + fvh(z) + ' = <b>' + fvh(W[j]) + '</b>'; }).join(', ') + '. ' + (G.length > 1 ? 'Ogni z è una combinazione di ' + T.elenco(nm) + ', quindi A(z) è la stessa combinazione delle immagini.' : 'Ogni z è un multiplo t' + nm[0] + ', quindi A(z) = tA(' + nm[0] + ').'), vedi: { tema: 'az', cop: { R: 1 } } });
  A.push({ t: 'Che cos’è A(Z)?', chiedi: T.chiedi(AZ, s, 'A(Z)'), r: 'A(Z) = ⟨' + W.map(fvh).join(', ') + '⟩: <b>' + T.nome(AZ, s) + '</b>.' + (AZ.length < Z.base.length ? ' Z contiene vettori di Ker(A), che finiscono in 0: per questo si perde una direzione.' : ''), vedi: { tema: 'az', corre: true } }); return A;
 },
 pre: function (e) {
  if (e.Y.punto) return CHE.fibra(e); var Y = e.Y, X = C.trasposta(e.M), n = X.length, s = e.M.length, f = { tema: 'pre', cop: { R: 1, p: 1 } }, fine = { tema: 'pre', corre: true }, E = T.eqDi(Y).map(C.primitivo), R = E.map(function (a) { return X.map(function (c) { return C.dot(a, c); }); }), vere = R.filter(function (a) { return !C.isNull(a); }), P = preimmagine(e.M, Y).X, K = ker(e.M), A = T.passiEq(Y, 'Y', f), t;
  if (!E.length) return A.concat([{ t: 'Quali v finiscono in Y?', r: 'Tutti: Y è tutto ' + T.rn(s) + '. A⁻¹(Y) = <b>tutto ' + T.rn(n) + '</b>.', vedi: fine }]);
  A.push({ t: 'v sta in A⁻¹(Y) quando A(v) sta in Y: metti le coordinate di A(v) nelle equazioni di Y', r: 'A' + xyz(n) + ' = ' + formulaH(e.M) + '. ' + E.map(function (a, i) { return 'L’equazione ' + T.eq(a) + ' diventa <b>' + T.eq(R[i]) + '</b>' + (C.isNull(R[i]) ? ', sempre vera' : ''); }).join('. ') + '.', vedi: f });
  if (vere.length > 1) { t = T.sistema(vere, n); A.push({ t: 'Metti le equazioni in un sistema', r: 'Una riga per equazione, una colonna per incognita.', tav: stato(t, t.da), vedi: f }); if (t.giu.length + t.su.length) A = A.concat(T.riduci(t, f)); }
  A.push({ t: 'Che cos’è A⁻¹(Y)?', chiedi: T.chiedi(P, n, 'A⁻¹(Y)'), r: 'A⁻¹(Y) è <b>' + T.nome(P, n) + '</b>.', vedi: fine }, { t: 'Controllo: Ker(A) sta dentro A⁻¹(Y)?', r: 'Sì, sempre: se A(v) = 0, allora A(v) sta in Y. Qui Ker(A) è ' + T.nome(K, n) + '.', vedi: { tema: 'ker' } }); return A;
 },
 fibra: function (e) {
  var b = e.Y.punto, X = C.trasposta(e.M), n = X.length, t = T.tabella(X, e.M.length, 'w', b, T.lettere(n)), s = C.risolvi(e.M, b), K = ker(e.M), f = { tema: 'pre', cop: { R: 1, p: 1 } }, fine = { tema: 'pre', corre: true }, A = [{ t: 'v sta in A⁻¹(b) quando A(v) = b: scrivi il sistema av = b', r: 'b = ' + fvh(b) + ' va nella colonna dei termini noti.', tav: stato(t, t.da), vedi: f }], G = T.soluzioni(T.sistema(e.M, n), n); if (t.giu.length + t.su.length) A = A.concat(T.riduci(t, f));
  if (s.tipo === 'nessuna') return A.concat([{ t: 'Quante soluzioni ci sono?', r: 'Nessuna: c’è una riga che dice 0 uguale a un numero diverso da 0. A⁻¹(b) = <b>∅</b>, cioè b non sta in Im(A).', vedi: fine }, { t: 'È un sottospazio?', r: '<b>No</b>: è vuoto, non contiene 0.' }]);
  A.push(s.tipo === 'unica' ? { t: 'Trova v', chiedi: { forma: 'vettore', att: s.x0, etichetta: 'v' }, r: 'Un pivot per ogni colonna: la soluzione è una sola, v = <b>' + fvh(s.x0) + '</b>.', vedi: fine } : { t: 'Trova una soluzione p, poi tutte le altre', chiedi: { forma: 'soluzione', att: e.M.map(function (r, i) { return r.concat([b[i]]); }), sol: fvh(s.x0), etichetta: 'p' }, r: 'Con le variabili libere a 0 viene p = <b>' + fvh(s.x0) + '</b>. Le altre si ottengono sommando i vettori di Ker(A) = ⟨' + G.map(fvh).join(', ') + '⟩: A⁻¹(b) = p + Ker(A), cioè ' + nomeAff(s.x0, K, n) + '.', vedi: fine });
  if (s.tipo !== 'unica') A.push({ t: 'È un sottospazio?', r: C.isNull(b) ? '<b>Sì</b>: b = 0, quindi è proprio Ker(A).' : '<b>No</b>: 0 non ci sta, perché A(0) = 0 e non b. La proposizione vale quando Y è un sottospazio, e un punto diverso da 0 non lo è.' }); return A;
 },
 fissi: function (e) {
  var N = menoI(e.M), X = ker(N), n = N.length, A = omogeneo(N, 'F', { t: 'A(v) = v vuol dire A(v) − v = 0: scrivi la matrice di A − id, cioè togli 1 a ogni numero della diagonale', chiedi: { forma: 'matrice', att: N, etichetta: 'matrice di A − id' }, r: 'L’insieme F dei punti fissi è il nucleo di A − id: ' + condiz(N) + '.' }, { tema: 'fis', cop: { R: 1, p: 1 } }, { tema: 'fis', corre: true });
  return A.concat([{ t: 'È un sottospazio?', r: '<b>Sì</b>, sempre: F è il nucleo di una trasformazione lineare, A − id. Qui è ' + T.nome(X, n) + '.' }]);
 },
 azpre: function (e) { return CHE.az(e).concat(CHE.pre(e)); }
};
function ricetta(e) { return CHE[e.che](e); }
var CALC = [['ker', 'Ker(A)'], ['im', 'Im(A)'], ['az', 'A(Z)'], ['pre', 'A⁻¹(Y)']];

/* ---------------------------------------------------------------- domande a caso */
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function uno(a) { return a[Math.floor(Math.random() * a.length)]; }
function rV(n, k) { var v; do { v = seq(n).map(function () { return rnd(-k, k); }); } while (!v.some(Boolean)); return V(v); }
function piccoli(v, k) { return v.every(function (x) { return x.d === BigInt(1) && Math.abs(C.toNum(x)) <= k; }); }
/* matrice s × t di rango r con numeri piccoli: r righe indipendenti, le altre combinazioni */
function rMat(t, s, r) {
 var M, R, i; for (;;) { do { R = seq(r).map(function () { return rV(t, 2); }); } while (r && C.rank(R) < r); M = R.slice(); while (M.length < s) { i = r ? T.comb(R, R.map(function () { return C.Q(rnd(-2, 2)); })) : V(zero(t)); M.push(i); } if (Math.random() < 0.5) M.reverse(); if (M.every(function (x) { return piccoli(x, 4); }) && (r < 2 || M.some(function (x) { return x.filter(function (y) { return !C.isZ(y); }).length > 1; }))) return M; }
}
function rForma(r) { var F = uno([[2, 2], [3, 2], [3, 2], [2, 3], [3, 3], [3, 3]]); return Math.min(F[0], F[1]) < r ? rForma(r) : F; }
function mappa(M) { return 'A: ' + T.rn(M[0].length) + ' → ' + T.rn(M.length) + ', A' + xyz(M[0].length) + ' = ' + formula(M) + '.'; }
var TIPI = [['ker', 'che cos’è Ker(A)'], ['gker', 'un vettore di Ker(A)'], ['im', 'che cos’è Im(A)'], ['sol', 'quanti v finiscono in b'], ['fib', 'un v con A(v) = b'], ['az', 'dove finisce Z'], ['pre', 'l’equazione di A⁻¹(Y)']];
function domanda(tipo) {
 var d = { tipo: tipo }, e, F, M, t, s, r, x, b, K, I, X; function fai(a) { e = dati(unisci({ n: F[0] * 10 + F[1], M: M.map(num) }, a)); t = F[0]; s = F[1]; K = ker(e.M); I = T.base(C.trasposta(e.M)); } function chiudi(o) { d.e = e; return unisci(d, o); }
 if (tipo === 'ker') {
  r = uno([1, 1, 2, 2, 3]); do { F = rForma(r); } while (F[0] === 2 && Math.random() < 0.5); M = rMat(F[0], F[1], r); fai({}); return chiudi({ tool: 'sker', testo: mappa(e.M) + ' Che cos’è Ker(A)?', opz: T.TIPI[t].slice(0, t), ok: K.length, spiega: 'Il sistema ' + condiz(e.M) + ' ha ' + T.quanti(r, t) + '. Ker(A) è ' + T.nome(K, t) + ', nel dominio ' + T.rn(t) + '.', vedi: { tema: 'ker', cop: { R: 1, p: 1 } }, dopo: { tema: 'ker', corre: true }, parte: 'ker' });
 }
 if (tipo === 'gker') {
  do { r = uno([1, 2, 2]); F = r === 1 ? [2, uno([2, 3])] : [3, uno([2, 2, 3])]; M = rMat(F[0], F[1], r); fai({}); } while (!piccoli(K[0], 6)); x = K[0].slice(); x.nullo = 'lo 0 sta sempre in Ker(A): serve un vettore diverso da 0';
  return chiudi({ tool: 'sker', testo: mappa(e.M) + ' Trova un vettore non nullo di Ker(A).', forma: 'direzione', att: x, etichetta: 'v', spiega: 'Risolvi ' + condiz(e.M) + '. Le soluzioni sono i multipli di ' + fv(K[0]) + '.', vedi: { tema: 'ker', cop: { R: 1, p: 1 } }, dopo: { tema: 'ker', corre: true }, parte: 'ker' });
 }
 if (tipo === 'im') { r = uno([1, 1, 2, 2, 2, 3]); F = rForma(r); M = rMat(F[0], F[1], r); fai({}); return chiudi({ tool: 'sim', testo: mappa(e.M) + ' Che cos’è Im(A)?', opz: T.TIPI[s], ok: I.length, spiega: 'Le colonne ' + C.trasposta(e.M).map(fv).join(', ') + ' generano Im(A): Gauss dà ' + T.quanti(r, t) + '. Im(A) è ' + T.nome(I, s) + ', nel codominio ' + T.rn(s) + '.', vedi: { tema: 'im', cop: { R: 1, p: 1 } }, dopo: { tema: 'im', corre: true }, parte: 'im' }); }
 if (tipo === 'sol' || tipo === 'fib') {
  var ok = tipo === 'sol' ? rnd(0, 2) : rnd(1, 2), sol; do { r = uno([1, 2, 2, 3]); F = rForma(r); M = rMat(F[0], F[1], r); x = rV(F[0], 2); b = ok ? av(M, x) : rV(F[1], 4); sol = C.risolvi(M, b); } while (sol.tipo !== ['nessuna', 'unica', 'infinite'][ok] || C.isNull(b) || !piccoli(b, 6)); fai({ Y: fv(b), v: x }); b = e.Y.punto;
  var spi = ok ? 'Una soluzione è ' + fv(sol.x0) + '. ' + (K.length ? 'Sommando i vettori di Ker(A), che è ' + T.nome(K, t) + ', se ne trovano infinite.' : 'Ker(A) = {0}: non ce ne sono altre.') : 'b non sta in Im(A), che è ' + T.nome(I, s) + ': il sistema av = b è impossibile.', w = { vedi: { tema: 'pre', cop: { R: 1, p: 1 } }, dopo: { tema: 'pre', corre: true }, parte: 'pre' };
  if (tipo === 'sol') return chiudi(unisci({ tool: 'sim', testo: mappa(e.M) + ' Quanti v soddisfano A(v) = ' + fv(b) + '?', opz: ['nessuno', 'uno solo', 'infiniti'], ok: ok, spiega: spi }, w));
  return chiudi(unisci({ tool: 'sker', testo: mappa(e.M) + ' Trova un v con A(v) = ' + fv(b) + '.', forma: 'soluzione', att: e.M.map(function (q, i) { return q.concat([b[i]]); }), sol: fvh(sol.x0), etichetta: 'v', spiega: spi }, w));
 }
 if (tipo === 'az') {
  do { r = uno([1, 2, 2, 3]); do { F = rForma(r); } while (F[0] === 2 && Math.random() < 0.6); M = rMat(F[0], F[1], r); K = ker(M); if (F[0] === 3 && Math.random() < 0.6) X = { eq: [K.length && Math.random() < 0.5 ? T.equazioni([K[0]], 3)[rnd(0, 1)] : C.primitivo(rV(3, 2))] }; else X = { gen: [K.length && Math.random() < 0.35 ? K[0] : rV(F[0], 2)] }; if (!piccoli((X.eq || X.gen)[0], 5)) X = null; } while (!X); fai({ Z: X }); var AZ = T.base(T.genDi(e.Z).map(function (z) { return av(e.M, z); })), G = T.genDi(e.Z);
  return chiudi({ tool: 'sim', testo: mappa(e.M) + ' Z ' + (e.Z.eq ? 'è il piano ' + e.Z.t : '= ' + e.Z.t) + '. Che cos’è A(Z)?', opz: T.TIPI[s], ok: AZ.length, spiega: (e.Z.eq ? 'Z = ' + T.scriviGen(G) + '. ' : '') + G.map(function (z) { return di(z) + ' = ' + fv(av(e.M, z)); }).join(', ') + ': A(Z) è ' + T.nome(AZ, s) + '.', vedi: { tema: 'az', cop: { R: 1, p: 1 } }, dopo: { tema: 'az', corre: true }, parte: 'az' });
 }
 /* pre: Y dato da un'equazione, che diventa un'equazione vera sulle incognite del dominio */
 var P, a; do { r = uno([1, 2, 2, 3]); F = rForma(r); M = rMat(F[0], F[1], r); a = C.primitivo(rV(F[1], 2)); x = C.trasposta(M).map(function (c) { return C.dot(a, c); }); } while (C.isNull(x) || !piccoli(x, 9) || a.filter(function (y) { return !C.isZ(y); }).length < 2); fai({ Y: { eq: [a] } }); P = preimmagine(e.M, e.Y).X;
 return chiudi({ tool: 'sker', testo: mappa(e.M) + ' Y è ' + (s === 2 ? 'la retta ' : 'il piano ') + e.Y.t + '. Scrivi l’equazione di A⁻¹(Y).', forma: 'testo', uguale: false, etichetta: 'A⁻¹(Y):', esempio: t === 2 ? 'x − 2y = 0' : 'x + 2y − z = 0', att: function (q) { return T.leggi(q, P, t); }, sol: T.nome(P, t), spiega: 'Al posto delle coordinate di Y metti quelle di A' + xyz(t) + ' = ' + formula(e.M) + ': ' + T.eq(a) + ' diventa ' + T.eq(x) + '.', vedi: { tema: 'pre', cop: { R: 1, p: 1 } }, dopo: { tema: 'pre', corre: true }, parte: 'pre' });
}

/* ---------------------------------------------------------------- sfide */
/* prova(q) → [riuscita, che cosa manca]; va(q, Z): dove porta "Mostra";  k(q) = v esatto anche dopo un'animazione */
function kv(q) { return q.K || esatti(q.v); }
function vaiV(q, Z, x) { var a = q.v.slice(); x = V(x); q.K = null; Z.corri([{ dur: 1.2, fa: function (f) { q.v = a.map(function (y, i) { return y + (C.toNum(x[i]) - y) * f; }); } }], function () { q.K = x; q.v = num(x); }); }
function vaiM(q, X) { q.M = C.trasposta(X.map(V)); aggiorna(q); }
var D1 = [[1, 0, -1], [0, 1, -1]], C15 = [[1, 0], [0, 1], [2, 1]];
var SFIDE = [
 { nome: '1 · Chi finisce in 0?', tool: 'sker', e: dati({ n: 32, M: D1, v: [2, 1, 0] }), vedi: { tema: 'ker', cop: { R: 1, dice: 1 }, mano: { v: 1 } }, testo: 'A(x, y, z) = (x − z, y − z). Porta v, diverso da 0, in un punto che finisce in 0.', aiuto: 'Servono x − z = 0 e y − z = 0: le tre coordinate devono essere uguali.', spiega: 'Vanno bene tutti i multipli di (1, 1, 1): formano la retta Ker(A), nel dominio.',
  prova: function (q) { var v = kv(q), w = av(q.M, v); return C.isNull(v) ? [false, 'v = 0 finisce sempre in 0: cerca un altro punto.'] : C.isNull(w) ? [true] : [false, 'Adesso ' + di(v) + ' = ' + fv(w) + ', non 0.']; }, va: function (q, Z) { vaiV(q, Z, [1, 1, 1]); } },
 { nome: '2 · Due vettori, la stessa immagine', tool: 'sker', e: dati({ n: 32, M: D1, v: [0, 1, 1] }), vedi: { tema: 'ker', cop: { R: 1, dice: 1 }, mano: { v: 1 }, v0: [2, 1, 0] }, testo: 'A(x, y, z) = (x − z, y − z) e v₀ = (2, 1, 0). Trova un altro v, diverso da v₀, con A(v) = A(v₀).', aiuto: 'Se A(v) = A(v₀), allora A(v − v₀) = 0: a v₀ si può sommare un vettore di Ker(A).', spiega: 'v = v₀ + t(1, 1, 1), per esempio (3, 2, 1). Aggiungere un vettore del nucleo non cambia l’immagine.',
  prova: function (q) { var v = kv(q), w = av(q.M, v), w0 = av(q.M, q.v0); return C.veq(v, q.v0) ? [false, 'v è uguale a v₀: spostalo.'] : C.veq(w, w0) ? [true] : [false, 'Adesso A(v) = ' + fv(w) + ', invece A(v₀) = ' + fv(w0) + '.']; }, va: function (q, Z) { vaiV(q, Z, [3, 2, 1]); } },
 { nome: '3 · Arriva in b', tool: 'sim', e: dati({ n: 23, M: C15, v: [1, 0] }), vedi: { tema: 'im', cop: { dice: 1 }, mano: { v: 1 }, meta: [2, -1, 3] }, testo: 'Le colonne di a sono c₁ = (1, 0, 2) e c₂ = (0, 1, 1). Muovi v nel dominio finché A(v) arriva in b = (2, −1, 3).', aiuto: 'v = (x, y) dà xc₁ + yc₂: guarda la prima e la seconda coordinata di b.', spiega: 'v = (2, −1): 2c₁ − c₂ = (2, −1, 3). La terza coordinata torna perché b sta nel piano Im(A).',
  prova: function (q) { var w = av(q.M, kv(q)); return C.veq(w, q.meta) ? [true] : [false, 'Adesso A(v) = ' + fv(w) + '.']; }, va: function (q, Z) { vaiV(q, Z, [2, -1]); } },
 { nome: '4 · Un b che si può raggiungere', tool: 'sim', e: dati({ n: 23, M: C15, Y: '(1, 1, 0)', v: [1, 0] }), vedi: { tema: 'pre', cop: { R: 1, p: 1, dice: 1 }, mano: { b: 1 } }, fine: dati({ n: 23, M: C15, Y: '(1, 1, 3)', v: [1, 0] }), testo: 'A: R² → R³ ha colonne (1, 0, 2) e (0, 1, 1). Per b = (1, 1, 0) nessun v va bene. Sposta b in un punto raggiungibile che non sia un multiplo di una colonna.', aiuto: 'b deve stare in Im(A), cioè essere una combinazione xc₁ + yc₂ con x e y diversi da 0.', spiega: 'Per esempio b = c₁ + c₂ = (1, 1, 3). I b raggiungibili sono quelli del piano 2x + y − z = 0, cioè Im(A).',
  prova: function (q) { var b = q.Y.punto; return q.Pre.vuota ? [false, 'b = ' + fv(b) + ' non sta in Im(A): il sistema av = b è impossibile.'] : q.X.some(function (c) { return T.dentro([c], b); }) ? [false, C.isNull(b) ? 'b = 0 non vale: è un multiplo di tutte e due le colonne.' : 'b è un multiplo di una colonna: cercane un altro.'] : [true]; }, va: function (q) { q.Y = leggiY('(1, 1, 3)', 3); aggiorna(q); } },
 { nome: '5 · Il nucleo che vuoi tu', tool: 'sker', e: dati({ n: 22, M: [[2, 0], [1, 1]], v: [1, 1] }), vedi: { tema: 'ker', cop: { p: 1, dice: 1 }, mano: { c: [1] }, ob: { l: 0, X: [[1, 1]] } }, fine: dati({ n: 22, M: [[2, -2], [1, -1]], v: [1, 1] }), testo: 'c₁ = (2, 1) è fissa. Sposta la seconda colonna c₂, a destra, in modo che Ker(A) sia la retta y = x, bianca a sinistra.', aiuto: '(1, 1) deve finire in 0, e A(1, 1) = c₁ + c₂.', spiega: 'c₂ = −c₁ = (−2, −1): così A(t, t) = tc₁ + tc₂ = 0. Una relazione fra le colonne è un vettore del nucleo.',
  prova: function (q) { return T.uguali(q.Ker, q.ob.X) ? [true] : [false, 'Ker(A) adesso è ' + T.nome(q.Ker, 2) + ', e A(1, 1) = ' + fv(av(q.M, V([1, 1]))) + '.']; }, va: function (q) { vaiM(q, [[2, 1], [-2, -1]]); } },
 { nome: '6 · Schiaccia tutto su una retta', tool: 'sim', e: dati({ n: 32, M: [[1, 0, 2], [2, 1, 4]], v: [1, 1, 1] }), vedi: { tema: 'im', cop: { p: 1, dice: 1 }, mano: { c: [1] }, conKer: 1 }, fine: dati({ n: 32, M: [[1, -1, 2], [2, -2, 4]], v: [1, 1, 1] }), testo: 'A: R³ → R². c₁ = (1, 2) e c₃ = (2, 4) sono fisse. Sposta c₂, senza metterla in 0, in modo che Im(A) sia solo una retta.', aiuto: 'Im(A) è generata dalle tre colonne: devono stare tutte sulla stessa retta.', spiega: 'c₂ deve essere un multiplo di (1, 2), per esempio (−1, −2). Allora Im(A) è la retta y = 2x e Ker(A) diventa un piano.',
  prova: function (q) { return C.isNull(q.X[1]) ? [false, 'c₂ = 0 non vale: scegline una diversa da 0.'] : q.Im.length === 1 ? [true] : [false, 'c₂ non sta sulla retta delle altre due: Im(A) è ancora tutto R².']; }, va: function (q) { vaiM(q, [[1, 2], [-1, -2], [2, 4]]); } },
 { nome: '7 · La preimmagine che vuoi tu', tool: 'sker', e: dati({ n: 33, M: PXY, Y: { gen: [[1, 0, 1]] }, v: [1, 1, 1] }), vedi: { tema: 'pre', cop: { p: 1, dice: 1 }, mano: { y: 1 }, ob: { l: 0, X: [[1, -1, 0], [0, 0, 1]] } }, fine: dati({ n: 33, M: PXY, Y: { gen: [[1, -1, 0]] }, v: [1, 1, 1] }), testo: 'A(x, y, z) = (x, y, 0) e Y = ⟨y₁⟩. Sposta y₁, a destra, in modo che A⁻¹(Y) sia il piano x + y = 0, bianco a sinistra.', aiuto: 'I punti del piano x + y = 0 finiscono in (x, −x, 0): Y deve contenerli.', spiega: 'y₁ = (1, −1, 0) o un suo multiplo. Se y₁ esce dal piano z = 0, in Y ci arriva solo lo 0 e A⁻¹(Y) si riduce a Ker(A), l’asse z.',
  prova: function (q) { return T.uguali(q.Pre.X, q.ob.X) ? [true] : [false, 'A⁻¹(Y) adesso è ' + T.nome(q.Pre.X, 3) + '.']; }, va: function (q) { q.Y = T.sotto({ gen: [[1, -1, 0]] }, 3); aggiorna(q); } }
];
var TEMI = [['ker', 'Nucleo'], ['im', 'Immagine'], ['az', 'A(Z)'], ['pre', 'A⁻¹(Y)']];
var DICE = {
 ker: 'Ker(A) è fatto dei v che finiscono in 0. Sta nel dominio, a sinistra.', im: 'Im(A) è fatta dei punti in cui arriva almeno un v. Sta nel codominio, a destra, ed è generata dalle colonne di a.',
 az: 'A(Z) è fatto delle immagini dei punti di Z: dove finiscono?', pre: 'A⁻¹(Y) è fatto dei v che finiscono in Y: chi ci arriva? Ha senso anche se A non è invertibile.'
};
/* tappe di v (nucleo, punti fissi) o di z in Z: {dur, v(f), fase, scia}. X = base del sottospazio in cui muoversi, poi, se v parte da fuori, si torna indietro e si va lungo v + ⟨X⟩ */
function tappe(v0, X, E, fase, accanto) {
 var F = X.slice(0, 2).map(num), n = v0.length, d = F[0], R = [], M, A, su; if (!d) return R; M = Math.max.apply(null, F.map(function (x) { return Math.max.apply(null, x.map(Math.abs)); })); A = Math.max(1, 0.8 * E / M);
 function mette(a, b, f) { return a.map(function (x, i) { return x + (b[i] - x) * f; }); } su = Math.abs(lung(v0) - lung(d)) < 1e-9 && lung(v0.map(function (x, i) { return x - d[i]; })) < 1e-9;
 if (!su) R.push({ dur: 1.2, fase: '', v: function (f) { return mette(v0, d, f); } });
 R.push(F[1] ? { dur: 3.4, fase: fase, scia: true, v: function (f) { var c = Math.cos(2 * Math.PI * f), s = Math.sin(2 * Math.PI * f), r = 1 + (Math.min(A, 1.8) - 1) * Math.sin(Math.PI * f); return seq(n).map(function (i) { return r * (c * d[i] + s * F[1][i]); }); } } : { dur: 3, fase: fase, v: function (f) { var a = onda(f, A); return d.map(function (x) { return a * x; }); } });
 if (accanto) { R.push({ dur: 1.2, fase: '', v: function (f) { return mette(d, v0, f); } }, { dur: 3, fase: 'accanto', v: function (f) { var a = Math.min(A, 2) * Math.sin(2 * Math.PI * f); return v0.map(function (x, i) { return x + a * d[i]; }); } }); } return R;
}
/* 1 → A → −A → 1 a velocità costante */
function onda(f, A) { var l = [1, A, -A, 1], h = [0, (A - 1) / (4 * A), (3 * A - 1) / (4 * A), 1], i = f < h[1] ? 0 : f < h[2] ? 1 : 2, d = h[i + 1] - h[i]; return d < 1e-9 ? l[i + 1] : l[i] + (l[i + 1] - l[i]) * (f - h[i]) / d; }
function tappeDi(q, E) { var t = q.tema, X = t === 'ker' ? q.Ker : t === 'fis' ? q.Fix : t === 'az' ? q.Z.B : []; return tappe(q.v, X, E, 'dentro', t === 'ker' && X.length < q.v.length && !T.dentro(X, kv(q))); }

/* ================================================================ interfaccia */
function mount(el, esito, dt) {
 var F = {}; // campi dei pannelli, da tenere uguali alle figure quando si trascina
 function arr(x) { return x.map(function (y) { return Math.round(y * 2) / 2; }); }
 function metti(Z, a) { var n = Z.st.q.n; Z.st.d[n] = unisci(unisci({}, Z.st.d[n]), a); }
 function mettiV(p, Z) { var q = Z.st.q; q.v = p; q.K = esatti(p); q.fase = ''; q.scia = null; if (Z.st.modo === 'esplora') metti(Z, { v: q.K }); if (F.v) F.v.metti(q.K); Z.agg(); }
 function cambiaM(M, Z) { var q = Z.st.q; q.M = M; aggiorna(q); if (Z.st.modo === 'esplora') { metti(Z, { M: M }); Z.mia(); if (F.a) F.a.metti(M); } if (F.c) F.c.forEach(function (x) { x.f.metti(q.X[x.j]); }); Z.agg(); }
 function mettiC(j, x, Z) { var X = Z.st.q.X.slice(); X[j] = x; cambiaM(C.trasposta(X), Z); }
 function mettiY(Y, Z) { var q = Z.st.q; q.Y = Y; aggiorna(q); if (Z.st.modo === 'esplora') { metti(Z, { Y: Y }); Z.mia(); if (F.Y) F.Y.metti(Y.t); } if (F.b) F.b.metti(Y.punto || Y.gen[0]); Z.agg(); }
 function puntoY(p) { var b = V(p); return { n: b.length, t: fv(b), punto: b, base: null }; }
 function gli(q) { return seq(q.X.length); }
 function campoA(Z) { var n = Z.st.n; F.a = B.matrice({ nome: 'matrice a', aria: 'matrice a di A', val: Z.st.d[n].M, testa: T.lettere(lato({ n: n }, 0)), onch: function (M) { if (Z.st.modo === 'Guidato') { metti0(Z, { M: M }); Z.passi(); } else cambiaM(M, Z); Z.allarga(); } }); return F.a.el; }
 function metti0(Z, a) { var n = Z.st.n; Z.st.d[n] = unisci(unisci({}, Z.st.d[n]), a); Z.mia(); }
 function campoS(l, Z) {
  var n = Z.st.n, s = lato({ n: n }, l === 'Y' ? 1 : 0); F[l] = B.riga({ nome: l, colore: l === 'Z' ? CZ : CY, aria: (l === 'Z' ? 'sottospazio Z del dominio' : 'Y nel codominio, un sottospazio o un punto'), testo: Z.st.d[n][l].t, segnaposto: l === 'Y' ? (s === 2 ? 'y = 2x oppure (3, 2)' : 'x + y = 0 oppure (1, 1, 0)') : T.ESEMPIO[s].split(', ')[0],
   leggi: function (t) { var S = l === 'Y' ? leggiY(t, s) : T.sotto(t, s); return !S || S.msg ? { err: S && S.msg ? S.msg : 'Scrivi un’equazione, un nome o dei generatori: ' + T.ESEMPIO[s] + (l === 'Y' ? '. Oppure un punto: ' + (s === 2 ? '(3, 2)' : '(1, 1, 0)') : '') + '.' } : { val: S }; }, onch: function (S) { var a = {}; a[l] = S; metti0(Z, a); if (Z.st.modo === 'Guidato') Z.passi(); else Z.libera(); } }); return F[l].el;
 }
 function campoV(Z) { F.v = B.vettore({ nome: 'v', colore: '#eef1fb', val: Z.st.modo === 'esplora' ? Z.st.d[Z.st.n].v : kv(Z.st.q), onch: function (x) { mettiV(num(x), Z); Z.st.q.K = x; Z.agg(); Z.allarga(); } }); return F.v.el; }
 function cursoriZ(q) { return q.Z.B.length > 2 ? [] : q.Z.B.map(function (v, j) { return { nome: 'z lungo ' + fv(v), colore: CZ, min: -3, max: 3, passo: 0.5, val: function (x) { return x.ab[j]; }, metti: function (x, y) { x.ab[j] = y; x.fase = ''; x.scia = null; aggiorna(x); } }; }); }
 function va(q, Z) {
  if (q.tema === 'im' || q.tema === 'pre') { var a = q.f >= 1 ? 0 : q.f; Z.corri([{ dur: Math.max(0.5, 4 * (1 - a)), fa: function (f, x) { x.f = a + (1 - a) * f; } }], function (x) { x.f = 1; }); return; }
  var v0 = q.v.slice(), ab0 = q.ab && q.ab.slice(), P = tappeDi(q, Z.ora(0).E); if (!P.length) { Z.agg(); return; }
  Z.corri(P.map(function (p) { return { dur: p.dur, prima: function (x) { x.fase = p.fase; x.K = null; x.scia = p.scia ? [] : null; }, fa: function (f, x) { x.v = p.v(f); if (x.scia) x.scia = seq(Math.ceil(72 * f) + 1).map(function (i) { return p.v(Math.min(f, i / 72)); }); } }; }), function (x) { x.fase = ''; x.v = v0; x.ab = ab0; x.K = esatti(v0); if (x.tema === 'az') aggiorna(x); });
 }
 return g.AlgLab.monta(el, esito, dt, {
  blocco: 'b5', intro: 'A porta ogni v del dominio, a sinistra, in un punto A(v) del codominio, a destra. Chi finisce in 0? Dove si arriva? E chi arriva in un certo Y?', file: 'nucleo', nome: [{ 2: 'Il dominio, un piano', 3: 'Il dominio, lo spazio' }, { 2: 'Il codominio, un piano', 3: 'Il codominio, lo spazio' }], stato: { sposta: false },
  due: function (q, l) { return (l ? 'codominio ' : 'dominio ') + T.rn(lato(q, l)); },
  esempi: ESEMPI, prendi: function (e) { return { n: e.n, M: e.M, Z: e.Z, Y: e.Y, v: e.v }; }, nomeMia: 'la mia A', nomeEsercizioMio: 'con la mia A', temi: TEMI, dice: DICE, calc: CALC, esercizi: ESERCIZI, tipi: TIPI, domanda: domanda, ricetta: ricetta,
  colore: function (x) { var j = /^c(.)$/.exec(x); return j ? COL['₁₂₃'.indexOf(j[1])] : x.charAt(0) === 'y' && x.length > 1 ? CY : ''; }, casella: function (x) { return T.casella(x); }, quadro: quadro, figura: figura, titolo: titolo, legenda: legenda, descrivi: descrivi, grandezza: grandezza, guarda: guarda,
  libera: function (st) { var t = lato(st, 0); return { tema: st.tema, v: st.d[st.n].v, mano: { v: 1, b: 1, c: st.sposta ? seq(t) : null } }; },
  maniglie: function (q, Z, l) {
   var M0 = Z.st.modo, n = lato(q, l), a = q.mano || {}, M = [], lim = Math.max(3, Math.floor(Z.ora(l).E)); if (M0 === 'Guidato' || M0 === 'prevedi') return M;
   if (!l && !q.cop.p) { if (q.tema === 'az') dentroZ(); else if (a.v) M.push({ id: 'v', nome: 'v', p: q.v.slice(), passo: n === 2 ? 0.5 : 1, lim: lim, metti: function (p) { mettiV(p, Z); } }); }
   if (l && a.c) a.c.forEach(function (j) { M.push({ id: 'c' + j, nome: 'colonna c' + T.ped(j + 1), p: num(q.X[j]), passo: 1, lim: lim, metti: function (p) { mettiC(j, V(p), Z); } }); });
   if (l && q.tema === 'pre' && a.b && q.Y.punto) M.push({ id: 'b', nome: 'b', p: num(q.Y.punto), passo: 1, lim: lim, metti: function (p) { mettiY(puntoY(p), Z); } }); if (l && a.y) M.push({ id: 'y', nome: 'y₁', p: num(q.Y.gen[0]), passo: 1, lim: lim, metti: function (p) { mettiY(T.sotto({ gen: [p] }, n), Z); } }); return M;
   function dentroZ() {
    var X = q.Z.B.map(num), k = X.length, l2 = Math.max(1, Math.floor(2 * lim / Math.max(1, Math.max.apply(null, [].concat.apply([], X).map(Math.abs)))) / 2); function fatto(x) { q.ab = x; q.fase = ''; q.scia = null; aggiorna(q); Z.agg(); }
    if (k === 1) M.push({ id: 'z', nome: 'z', su: { p: zero(n), v: X[0] }, t: q.ab[0], passo: 0.5, da: -l2, a: l2, metti: function (x) { fatto([x]); } }); if (k === 2 && n >= 2) M.push({ id: 'z', nome: 'z', sul: { u: X[0], w: X[1] }, ab: q.ab, passo: 0.5, lim: l2, metti: fatto }); if (k === 3) M.push({ id: 'z', nome: 'z', p: q.v.slice(), passo: 1, lim: lim, metti: function (p) { fatto(num(T.inSpan(q.Z.B, V(p)).k)); } });
   }
  },
  clic: function (q, p, Z, l) {
   var a = q.mano || {}, E = Math.floor(Z.ora(l).E), k = l ? 1 : 2, x = p.map(function (y) { return Math.max(-E, Math.min(E, Math.round(y * k) / k)); }); if (Z.st.modo !== 'esplora' && Z.st.modo !== 'sfida' || Z.st.vinta) return;
   if (!l && a.v && !q.cop.p && q.tema !== 'az') mettiV(x, Z); if (l && a.b && q.tema === 'pre' && q.Y.punto) mettiY(puntoY(x), Z);
  },
  comandi: function (q, Z) {
   var t = q.tema; if (t === 'im' && q.meta || (t === 'im' || t === 'pre') && Z.st.modo === 'sfida' && !Z.st.vinta) return null; if (t === 'im' || t === 'pre') return q.cop.R ? null : { fila: true, svela: true, play: function () { return t === 'im' ? '▶ Riempi Im(A)' : '▶ Cerca chi ci arriva'; }, vai: va, cursori: [{ nome: 'v già provati', min: 0, max: 1, passo: 0.02, val: function (x) { return x.f; }, testo: function (x) { return x <= 0 ? 'nessuno' : x >= 1 ? 'tutti' : Math.round(100 * x) + '%'; }, metti: function (x, y) { x.f = y; } }] };
   return q.cop.p || q.cop.R && Z.st.modo !== 'sfida' ? null : { svela: true, fila: t === 'az', play: function (x) { return tappeDi(x, 3).length ? (t === 'ker' ? '▶ Muovi v lungo Ker(A)' : t === 'az' ? '▶ Percorri Z' : '▶ Muovi v fra i punti fissi') : ''; }, vai: va, cursori: t === 'az' ? cursoriZ(q) : [] };
  },
  parti: function (q, w, Z) { va(q, Z); },
  ferma: function (q) { q.fase = ''; q.scia = null; if (q.tema === 'az') { q.ab = q.Z.B.length ? arr(num(T.inSpan(q.Z.B, T.vicino(q.Z.B, esatti(q.v)).p).k)) : []; aggiorna(q); } else if (!q.K) { q.v = arr(q.v); q.K = esatti(q.v); } },
  pannelli: function (Z) {
   var st = Z.st, P = []; F = {}; if (st.tema === 'az') P.push(campoS('Z', Z)); if (st.tema === 'pre') P.push(campoS('Y', Z)); if (st.tema !== 'az') P.push(campoV(Z));
   return [L.gruppo('', [Z.dove(), Z.menuEsempi(), campoA(Z), L.interruttore({ nome: 'Trascina le colonne di a', val: st.sposta, onch: function (x) { st.sposta = x; Z.libera(); } }).el]), Z.sezioneTema(P)];
  },
  campi: function (Z) { F = {}; var P = [Z.dove(), Z.menuEsempi(), campoA(Z)]; if (Z.st.parte === 'az') P.push(campoS('Z', Z)); if (Z.st.parte === 'pre') P.push(campoS('Y', Z)); return P; },
  scritte: function (q) {
   var n = lato(q, 0), s = lato(q, 1), t = q.tema, R = [['A' + xyz(n), formulaH(q.M)], ['Ker(A)', T.nome(q.Ker, n)], ['Im(A)', T.nome(q.Im, s)]]; if (t === 'az') R.push(['A(Z)', T.nome(q.AZ, s)]); if (t === 'pre') { R.push(['A⁻¹(' + (q.Y.punto ? 'b' : 'Y') + ')', nomePre(q)]); if (q.Y.punto && !q.Pre.vuota && q.Ker.length && !C.isNull(q.Y.punto)) R.push(['p + Ker(A)', fvh(q.Pre.p) + ' + ' + q.Ker.map(function (d, i) { return 'ts'.charAt(i) + fvh(d); }).join(' + ')]); } return B.dati(R);
  },
  sfide: SFIDE.map(function (s) {
   return unisci(unisci({}, s), { mostra: function (q, Z) { s.va(q, Z); if (F.c) F.c.forEach(function (x) { x.f.metti(q.X[x.j]); }); if (F.b) F.b.metti(q.Y.punto || q.Y.gen[0]); if (F.v) F.v.metti(q.K || V({ '1': [1, 1, 1], '2': [3, 2, 1], '3': [2, -1] }[s.nome.charAt(0)])); Z.agg(); Z.allarga(); }, campi: function (Z) {
    var a = s.vedi.mano, q = Z.st.q; F = {}; if (a.v) return [L.gruppo('Con i numeri', [campoV(Z)])];
    if (a.c) { F.c = a.c.map(function (j) { return { j: j, f: B.vettore({ nome: 'c' + T.ped(j + 1), colore: COL[j], val: q.X[j], onch: function (x) { mettiC(j, x, Z); Z.allarga(); } }) }; }); return [L.gruppo('Con i numeri', F.c.map(function (x) { return x.f.el; }))]; }
    F.b = B.vettore({ nome: a.b ? 'b' : 'y₁', colore: CY, val: q.Y.punto || q.Y.gen[0], onch: function (x) { mettiY(a.b ? { n: x.length, t: fv(x), punto: x, base: null } : T.sotto({ gen: [x] }, x.length), Z); Z.allarga(); } }); return [L.gruppo('Con i numeri', [F.b.el])];
   } });
  }),
  vinta: function (q) { q.cop = q.cop.p ? { p: 1 } : {}; q.f = 1; }
 });
}

g.ALGLAB = g.ALGLAB || {};
g.ALGLAB.nucleo = { mount: mount, _core: { leggiY: leggiY, dati: dati, ESEMPI: ESEMPI, ESERCIZI: ESERCIZI, esercizio: esercizio, esempio: esempio, quadro: quadro, aggiorna: aggiorna, preimmagine: preimmagine, nomeAff: nomeAff, nuvola: nuvola, figura: figura, legenda: legenda, titolo: titolo, descrivi: descrivi, grandezza: grandezza, guarda: guarda, tappe: tappe, tappeDi: tappeDi, onda: onda, ricetta: ricetta, CALC: CALC, TIPI: TIPI, domanda: domanda, rMat: rMat, SFIDE: SFIDE, TEMI: TEMI } };
g.AtlasAlgB5N = { version: '1.0', tools: [{ id: 'nucleo', title: 'Nucleo, immagine e preimmagini', desc: 'Dominio e codominio uno accanto all’altro: muovi v e guarda dove va A(v). Si vede chi finisce in 0, dove si arriva, l’immagine di un sottospazio e chi finisce dentro Y. Appunti e scheda 7 passo per passo.', largo: true, units: ['d8-1'] }],
 mount: function (el, opts) { opts = opts || {}; var k = 0; return mount(el, function (t, ok) { if (opts.onResult) opts.onResult('atlas-b5-' + t + '-' + (++k), ok); }, opts.dati); }, _core: g.ALGLAB.nucleo._core };
g.AlgLab.compiti('AtlasAlgB5N', 'nucleo', 'b5', ESERCIZI);
if (typeof module !== 'undefined') module.exports = g.ALGLAB.nucleo;
})(typeof window !== 'undefined' ? window : globalThis);
