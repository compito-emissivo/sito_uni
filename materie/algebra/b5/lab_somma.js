/* Laboratorio "Somma e intersezione di sottospazi" (Blocco 5): U ∩ W, U + W e quando la somma è diretta, nel piano e nello spazio.
 *  Esplora: si scrivono U e W (equazione, nome o generatori) o si trascinano i generatori. Intersezione: p si muove dentro U e si guarda quando tocca W.
 *   Somma: le copie di U spostate lungo W riempiono U + W. Somma diretta: v = u + w, in un modo solo o in infiniti.
 *  Guidato: scheda 8 es. 4, la tabella degli appunti e l'esercizio 2 del compitino in R⁵, con la matrice che si riduce davvero.
 *  Prevedi: domande a caso con il risultato coperto. Sfida: sottospazi, punti e scritture da trovare.
 * Conti esatti (core/sottospazi.js), impalcatura in core/laboratorio.js. ALGLAB.somma = {mount(el, esito(tool, ok), dati), _core}; parte senza DOM provata in tests/lab_somma_b5_test.js. */
(function (g) {
'use strict';
if (!g.AlgLab && typeof require !== 'undefined') { require('../../../js/lab/lab.js'); require('../core/esatto.js'); require('../core/spazio.js'); require('../core/piano.js'); require('../core/righe.js'); require('../core/banco.js'); require('../core/mappe.js'); require('../core/sottospazi.js'); require('../core/laboratorio.js'); }
var C = g.AlgCore, B = g.AlgBanco, S3 = g.AlgSpazio, T = g.AlgSotto, L = g.Lab || {}, V = C.V, fq = B.fq, fv = B.fv, fvh = B.fvh, seq = T.seq, num = T.num, stato = T.stato, mosse = T.scriviMosse, unisci = g.AlgLab.unisci;
var CU = '#ff9a3c', CW = '#4ad2ff', VERDE = '#5fdca0', ORO = '#ffd24a', BIANCO = '#ffffff', PXYZ = { 2: '(x, y)', 3: '(x, y, z)' };
var UU = B.nome('U', CU), WW = B.nome('W', CW), uu = B.nome('u', CU), ww = B.nome('w', CW);
function nn(l, j) { return l.toLowerCase() + T.ped(j + 1); }
function gen(X) { return '⟨' + X.map(fv).join(', ') + '⟩'; }
function zero(n) { return seq(n).map(function () { return 0; }); }
function lung(v) { return Math.sqrt(v.reduce(function (s, x) { return s + x * x; }, 0)); }

/* ---------------------------------------------------------------- sottospazi, com'è stato scritto ognuno */
/* x = testo, {eq: righe} o {gen: vettori} → {t: testo, n, base, eq | gen: come sono stati dati (un nome li ha tutti e due), B: vettori indipendenti che lo descrivono, per cursori e punti} */
function sotto(x, n) {
 var r = typeof x === 'string' ? T.leggiSotto(x, n) : x.eq ? { eq: x.eq.map(V) } : { gen: x.gen.map(V) }; if (!r || r.msg) return r; var s = { n: n, eq: r.eq, gen: r.gen };
 s.base = r.base || (r.eq ? T.daEquazioni(r.eq, n) : T.base(r.gen)); if (!s.eq && !s.gen) { s.eq = T.equazioni(s.base, n); s.gen = s.base; } s.B = s.gen && s.gen.length === s.base.length ? s.gen : s.base;
 s.t = typeof x === 'string' ? x : x.eq ? s.eq.map(function (a) { return T.eq(a); }).join(', ') : gen(s.gen); return s;
}
function coppia(e) { return unisci(e, { U: sotto(e.U, e.n), W: sotto(e.W, e.n), v: e.v ? V(e.v) : null }); }
var ESEMPI = [
 ['s84', 3, 'due piani: scheda 8, es. 4', 'z = 0', '⟨(0, 1, 1), (2, 0, 1)⟩', [3, 1, 2]], ['q10', 3, 'due piani: z = 0 e x = 0', 'z = 0', 'x = 0', [2, 2, 2]], ['q11', 3, 'una retta fuori dal piano', '⟨(1, 1, 1)⟩', 'z = 0', [3, 1, 2]], ['q18', 3, 'una retta dentro il piano', 'asse x', 'z = 0', [2, 2, 0]],
 ['rr', 3, 'due rette', 'asse x', '⟨(1, 1, 1)⟩', [3, 1, 1]], ['ug', 3, 'lo stesso piano, scritto in due modi', 'x + y − z = 0', '⟨(1, 0, 1), (0, 1, 1)⟩', [1, 1, 2]],
 ['r2', 2, 'due rette', 'y = x', 'y = −2x', [3, 0]], ['assi', 2, 'i due assi', 'asse x', 'asse y', [3, 2]], ['r2u', 2, 'la stessa retta, scritta in due modi', 'y = 2x', '⟨(−1, −2)⟩', [1, 2]]
].map(function (e) { return coppia({ id: e[0], n: e[1], nome: e[2], U: e[3], W: e[4], v: e[5] }); });
var G1 = 'Scheda 8 · es. 4', G2 = 'Appunti p. 67 · rette e piani di R³', G3 = 'Compitino 18/02/2026 · es. 2, in R⁵';
var U5 = { eq: [[1, 0, 1, -2, 1], [0, 1, -1, -1, 0], [2, 1, 0, 0, -1]] }, W5 = { gen: [[-1, 3, 2, 1, 1], [0, 1, 1, 0, -1]] };
var ESERCIZI = [
 { id: 'S8.4a', gr: G1, nome: '4: W₁ + W₂', n: 3, U: 'z = 0', W: '⟨(0, 1, 1), (2, 0, 1)⟩', che: 'somma', testo: 'W₁ = {(x, y, 0)}, cioè il piano z = 0, e W₂ = ⟨(0, 1, 1), (2, 0, 1)⟩ in R³. Descrivi W₁ + W₂. Qui W₁ si chiama U e W₂ si chiama W.' },
 { id: 'S8.4b', gr: G1, nome: '4: W₁ ∩ W₂', n: 3, U: 'z = 0', W: '⟨(0, 1, 1), (2, 0, 1)⟩', che: 'inter', testo: 'W₁ = {(x, y, 0)}, cioè il piano z = 0, e W₂ = ⟨(0, 1, 1), (2, 0, 1)⟩ in R³. Descrivi W₁ ∩ W₂. Qui W₁ si chiama U e W₂ si chiama W.' },
 { id: 'tab1', gr: G2, nome: 'due rette distinte', n: 3, U: 'asse x', W: '⟨(1, 1, 1)⟩', che: 'diretta', testo: 'U è l’asse x, W = ⟨(1, 1, 1)⟩: due rette distinte. La somma è diretta?' },
 { id: 'Q11', gr: G2, nome: 'una retta e un piano che non la contiene', n: 3, U: '⟨(1, 1, 1)⟩', W: 'z = 0', che: 'diretta', testo: 'U è una retta e W un piano che non la contiene. Che cosa sono U + W e U ∩ W? Numeri scelti qui: U = ⟨(1, 1, 1)⟩, W: z = 0.' },
 { id: 'Q10', gr: G2, nome: 'due piani distinti', n: 3, U: 'z = 0', W: 'x = 0', che: 'diretta', testo: 'U e W sono due piani distinti per l’origine. Che cosa sono U + W e U ∩ W? Numeri scelti qui: U: z = 0, W: x = 0.' },
 { id: 'Q18', gr: G2, nome: 'asse x e piano z = 0', n: 3, U: 'asse x', W: 'z = 0', che: 'diretta', testo: 'U è l’asse x e W il piano z = 0. La somma U + W è diretta?' },
 { id: 'Q7', gr: G2, nome: 'l’unione di due rette', n: 3, U: 'asse x', W: '⟨(1, 1, 1)⟩', che: 'unione', testo: 'L’unione di due rette distinte per l’origine è un sottospazio? Quale condizione fallisce? Rette scelte qui: U è l’asse x, W = ⟨(1, 1, 1)⟩.' },
 { id: 'ex-P2-20260218-2S', gr: G3, nome: 'U + W', n: 5, U: U5, W: W5, che: 'somma', testo: 'U = soluzioni di x₁ + x₃ − 2x₄ + x₅ = 0, x₂ − x₃ − x₄ = 0, 2x₁ + x₂ − x₅ = 0. W = ⟨w₁, w₂⟩ con w₁ = (−1, 3, 2, 1, 1) e w₂ = (0, 1, 1, 0, −1). Trova dei generatori di U + W, senza vettori di troppo.' },
 { id: 'ex-P2-20260218-2I', gr: G3, nome: 'U ∩ W', n: 5, U: U5, W: W5, che: 'inter', testo: 'U = soluzioni di x₁ + x₃ − 2x₄ + x₅ = 0, x₂ − x₃ − x₄ = 0, 2x₁ + x₂ − x₅ = 0. W = ⟨w₁, w₂⟩ con w₁ = (−1, 3, 2, 1, 1) e w₂ = (0, 1, 1, 0, −1). Trova delle equazioni per U ∩ W e dei generatori.' }
].map(coppia);
function esercizio(id) { return ESERCIZI.filter(function (e) { return e.id === id || 'b5-' + e.id === id; })[0]; }
function esempio(id) { return ESEMPI.filter(function (e) { return e.id === id; })[0]; }

/* ---------------------------------------------------------------- lo stato della figura */
/* q = {n, U, W, tema: 'inter' | 'somma' | 'diretta', cop: {U, W: sottospazi nascosti, i: intersezione, s: somma, p: punti, dice},
 *  inter: ab = numeri di p sui vettori U.B, K = gli stessi esatti (null mentre p si muove), giro: p sta percorrendo U ∩ W
 *  somma: a, b = numeri di u e w, f = quanto si è spostato U lungo W (da 0 a 1), meta: v da raggiungere
 *  diretta: v, r = numero della scrittura (u + r·d), g = costruzione da 0 a 1;   I, S: basi di U ∩ W e U + W;  mano: generatori che si trascinano [['U', 0], ...]} */
function esatti(l) { return l.map(function (x) { return C.q(Math.round(x * 2), 2); }); }
function uni(k) { return seq(k).map(function () { return 1; }); }
function punto(X, l, n) { return seq(n).map(function (i) { return X.reduce(function (s, b, j) { return s + l[j] * C.toNum(b[i]); }, 0); }); }
function comb(X, K, n) { return X.length ? T.comb(X, K) : V(zero(n)); }
function lunghi(l, k) { return seq(k).map(function (j) { return l && l[j] !== undefined ? l[j] : 1; }); }
/* rifà i conti dopo che U, W o v sono cambiati */
function aggiorna(q) {
 var n = q.n, U = q.U, W = q.W, k = U.B.length, X = U.B.concat(W.B), G = W.base.length > U.base.length ? W : U, P = G === U ? W : U, s; q.I = T.interseca(U.base, W.base, n); q.S = T.somma(U.base, W.base); q.eqW = T.equazioni(W.base, n);
 q.grande = G === U ? 'U' : 'W'; q.piu = P.B.filter(function (v) { return !T.dentro(G.base, v); })[0] || null; q.ab = lunghi(q.ab, k); q.a = lunghi(q.a, k); q.b = lunghi(q.b, W.B.length); if (q.K) q.K = esatti(q.ab);
 if (!q.v) q.v = comb(X, X.map(function () { return C.ONE; }), n); s = T.inSpan(X, q.v); q.u0 = s.dentro ? comb(U.B, s.k.slice(0, k), n) : null; return q;
}
/* dove mettere p all'inizio: in U ma, se si può, fuori da W */
function primo(U, W) { var k = U.B.length, P = k < 1 ? [[]] : k === 1 ? [[1]] : k === 2 ? [[1, 1], [1, 2], [2, 1], [1, 0], [0, 1]] : [[1, 1, 1], [1, 0, 1], [1, 1, 0], [0, 0, 1], [1, 0, 0]]; return P.filter(function (a) { return !T.dentro(W.base, comb(U.B, a.map(C.Q), U.n)); })[0] || P[0]; }
function quadro(e, w, coperto) {
 if (e.n > 3) return null; var q = { n: e.n, U: e.U, W: e.W, v: w.v || e.v, tema: w.tema, cop: unisci({}, w.cop), mano: w.mano, meta: w.meta ? V(w.meta) : null, f: w.f === undefined ? 1 : w.f, g: 1, r: w.r || 0, ab: w.ab || primo(e.U, e.W), a: w.a, b: w.b }; if (coperto) q.cop = { i: 1, s: 1, p: 1 }; q.K = esatti(q.ab); return aggiorna(q);
}
/* le due parti di v: u = u0 + r·d, w = v − u */
function parti(q) {
 if (!q.u0) return null; var d = q.I[0] ? num(q.I[0]) : zero(q.n), u = num(q.u0).map(function (x, i) { return x + q.r * d[i]; }), R = C.q(Math.round(q.r * 2), 2), fermo = Math.abs(q.r * 2 - Math.round(q.r * 2)) < 1e-9, o = { u: u, w: num(q.v).map(function (x, i) { return x - u[i]; }) };
 if (fermo) { o.uE = q.I[0] ? C.vadd(q.u0, C.vscale(R, q.I[0])) : q.u0; o.wE = q.v.map(function (x, i) { return C.sub(x, o.uE[i]); }); } return o;
}
/* prima equazione di W che p non soddisfa */
function fuori(q, p) { return q.eqW.filter(function (a) { return !C.isZ(C.dot(a, p)); })[0]; }
function tipo(S) { return ['punto', 'retta', 'piano', 'piano'][S.length]; }
/* "= U", "= W" quando il risultato è uno dei due */
function uguale(R, q) { return T.uguali(R, q.U.base) ? (T.uguali(R, q.W.base) ? 'U = W' : 'U') : T.uguali(R, q.W.base) ? 'W' : ''; }

/* ---------------------------------------------------------------- figura */
function figura(q) {
 var O = [], n = q.n, t = q.tema, c = q.cop, z = zero(n), E = q.E, o = { E: E, R: q.R }, stessi = T.uguali(q.U.base, q.W.base), P, d;
 function met(e) { O.push(e); } function tutti(l) { l.forEach(met); } function freccia(v, col, s, a) { if (lung(v) > 1e-9) met(unisci({ t: 'vettore', v: v, c: col, s: s, sp: 4 }, a)); } function tratto(a, b, col) { if (lung(a.map(function (x, i) { return x - b[i]; })) > 1e-6) met({ t: 'segmento', a: a, b: b, c: col, tr: n === 3 ? 8 : [6, 5], sp: 2, sottile: true }); }
 function uno(S, col, s, a) { tutti(T.disegna(S.base, n, unisci({ E: E, R: q.R, c: col, s: s, alfa: 0.24, alfaR: 1, sp: 3.4, r: 6, forte: false }, a))); }
 if (!c.U) uno(q.U, CU, stessi && !c.W ? 'U = W' : 'U'); if (!c.W) uno(q.W, CW, stessi && !c.U ? '' : 'W', stessi ? { E: E * 0.8, tr: q.W.base.length === 1, sp: 6 } : null);
 (q.mano || []).forEach(function (m) { var v = q[m[0]]; v = (v.gen || v.B)[m[1]]; if (v) freccia(num(v), m[0] === 'U' ? CU : CW, m[0].toLowerCase() + '_' + (m[1] + 1), { sp: 3.4 }); });
 if (q.obiettivo) tutti(T.disegna(q.obiettivo, n, { E: E, R: q.R, c: BIANCO, alfa: 0.12, s: 'obiettivo', tr: true, sp: 2.4 }));
 if (t === 'inter') {
  if (!c.i) tutti(q.I.length === n ? [] : T.disegna(q.I, n, { E: E * (q.I.length === 2 ? 0.62 : 1), R: q.R, c: ORO, s: 'U ∩ W', sp: 5.2, alfa: 0.2, r: 7 }));
  if (!c.p) {
   var p = punto(q.U.B, q.ab, n), pE = q.K && comb(q.U.B, q.K, n), dentro = q.giro || pE && T.dentro(q.W.base, pE); if (!dentro && pE) { P = num(T.vicino(q.W.B, pE).p); tratto(P, p, BIANCO); met({ t: 'punto', p: P, c: CW, r: 4 }); if (lung(P) > 1e-6) met({ t: 'retto', o: P, u: P.map(function (x) { return -x; }), w: p.map(function (x, i) { return x - P[i]; }), c: BIANCO }); }
   met({ t: 'punto', p: p, c: dentro ? ORO : BIANCO, s: 'p', r: 7, forte: !!dentro, id: 'p' });
  } return O;
 }
 if (t === 'somma') {
  var corre = q.f > 0 && q.f < 1 && q.piu; if (corre) { var S = T.cresce(q[q.grande].base, q.piu, q.f, n, { E: E, R: q.R, c: VERDE, base: false }); tutti(S); if (S.s) freccia(num(q.piu).map(function (x) { return x * S.s; }), q.grande === 'U' ? CW : CU, '', { sp: 3 }); return O; }
  if (!c.s && q.f >= 1) { if (uguale(q.S, q) && q.S.length < n) { if (q.S.length === 2) met({ t: 'poligono', v: T._core.lastra(S3.vet(num(q.S[0]), num(q.S[1])), E * T.LATO * 1.04), c: VERDE, alfa: 0.05 }); } else tutti(T.disegna(q.S, n, { E: E, R: q.R, c: VERDE, alfa: n === 2 ? 0.13 : 0.2, s: q.S.length < 3 && n === 3 ? 'U + W' : '', forte: false, r: 5 })); }
  if (!c.p) { var u = punto(q.U.B, q.a, n), w = punto(q.W.B, q.b, n), s = u.map(function (x, i) { return x + w[i]; }); somma(u, w, s, VERDE, q.meta ? 'u + w' : 'u + w'); } if (q.meta) freccia(num(q.meta), BIANCO, 'v', { sp: 3.4 }); return O;
 }
 function somma(u, w, s, col, nome, sp) { if (lung(u) > 1e-6 && lung(w) > 1e-6) { met({ t: 'poligono', v: [z, u, s, w], c: col, alfa: 0.12, bordo: false }); tratto(u, s, CW); tratto(w, s, CU); } freccia(u, CU, 'u'); freccia(w, CW, 'w'); if (lung(s) > 1e-6) freccia(s, col, nome, { sp: sp || 4.6 }); else met({ t: 'punto', p: z, c: col, s: nome + ' = 0', r: 6 }); }
 /* diretta: la copia di W che passa per v taglia U in tutti gli u possibili */
 var v = num(q.v), A = parti(q), W = q.W.base, g0 = q.g >= 0.55 ? 1 : q.g / 0.55, g1 = q.g >= 1 ? 1 : Math.max(0, (q.g - 0.55) / 0.45); if (c.p) { freccia(v, BIANCO, 'v', { sp: 4.4 }); return O; } var qui = A ? num(q.u0) : v, o1 = qui.map(function (x) { return x * g0; });
 if (W.length === 1) met({ t: 'retta', p: o1, v: num(W[0]), c: CW, sp: 2.4, tr: true, s: g0 === 1 ? 'copia di W' : '' }); if (W.length === 2 && n === 3) { d = S3.vet(num(W[0]), num(W[1])); met({ t: 'piano', n: d, d: S3.sca(d, o1), centro: o1, r: E * 0.72, c: CW, alfa: 0.13, s: g0 === 1 ? 'copia di W' : '' }); }
 if (!A || g1 <= 0) { freccia(v, BIANCO, 'v', { sp: 4.4 }); return O; }
 if (q.I.length === 1) met({ t: 'retta', p: qui, v: num(q.I[0]), c: ORO, sp: 3, tr: true, s: g1 === 1 ? 'dove può stare u' : '' }); if (g1 < 1) { freccia(A.u.map(function (x) { return x * g1; }), CU, ''); freccia(A.w.map(function (x) { return x * g1; }), CW, ''); freccia(v, BIANCO, 'v', { sp: 4.4 }); return O; }
 somma(A.u, A.w, v, BIANCO, 'v', 4.4); return O;
}
function legenda(q) {
 var R = [], c = q.cop, t = q.tema, n = q.n; function s(S, l) { return l + ': ' + S.t; } if (!c.U) R.push([CU, tipo(q.U.base), s(q.U, 'U')]); if (!c.W) R.push([CW, tipo(q.W.base), s(q.W, 'W')]); if (q.obiettivo) R.push([BIANCO, tipo(q.obiettivo), 'obiettivo']);
 if (t === 'inter') { if (!c.i) R.push([ORO, tipo(q.I), 'U ∩ W']); if (!c.p) R.push([BIANCO, 'punto', 'p, che si muove dentro U']); }
 if (t === 'somma') { if (!c.s) R.push([VERDE, tipo(q.S), 'U + W']); if (q.meta) R.push([BIANCO, 'retta', 'v = ' + fv(q.meta)]); }
 if (t === 'diretta') { R.push([BIANCO, 'retta', 'v = ' + fv(q.v)]); if (!c.p && q.I.length === 1 && q.u0) R.push([ORO, 'retta', 'tutti gli u possibili']); } return R;
}
/* la riga sopra la figura */
function titolo(q) {
 var n = q.n, t = q.tema, c = q.cop, R1 = '', R2 = '', E = [], p, a, A, w, ug;
 if (t === 'inter') {
  ug = uguale(q.I, q); R1 = c.i ? 'U ∩ W = ?' : 'U ∩ W = ' + (ug && q.I.length ? ug + ', ' : '') + '<b>' + T.nome(q.I, n) + '</b>'; if (c.p) return [R1, '', []];
  if (q.giro) R2 = 'p percorre U ∩ W: sta sempre in tutti e due.'; else if (!q.K) R2 = 'p si muove dentro U.'; else { p = comb(q.U.B, q.K, n); a = fuori(q, p); R2 = 'p = ' + fv(p) + (C.isNull(p) ? ': lo 0 sta in ogni sottospazio.' : a ? ' sta in U ma non in W: lì ' + T.eq(a).replace(' = 0', '') + ' vale ' + fq(C.dot(a, p)) + ', non 0.' : q.eqW.length ? ' sta in U e anche in W: soddisfa ' + T.elenco(q.eqW.map(function (x) { return T.eq(x); })) + '.' : ' sta anche in W, che è tutto ' + T.rn(n) + '.'); }
 }
 if (t === 'somma') {
  var u = comb(q.U.B, esatti(q.a), n), w1 = comb(q.W.B, esatti(q.b), n), s = C.vadd(u, w1), iU = T.dentro(q.U.base, s), iW = T.dentro(q.W.base, s); ug = uguale(q.S, q); R1 = c.s ? 'U + W = ?' : 'U + W = ' + (ug && q.S.length < n ? ug + ', ' : '') + '<b>' + T.nome(q.S, n) + '</b>';
  if (q.f > 0 && q.f < 1 && q.piu) return ['Copie di ' + (q.grande === 'U' ? UU + ' spostate lungo ' + WW : WW + ' spostate lungo ' + UU), 'Ogni copia è fatta di somme u + w. Tutte insieme riempiono U + W.', []]; if (c.p) return [R1, '', []];
  R2 = uu + ' + ' + ww + ' = ' + fv(u) + ' + ' + fv(w1) + ' = ' + fv(s) + (q.meta ? (C.veq(s, q.meta) ? ' = v.' : ', non ancora v.') : iU && iW ? ': sta in tutti e due.' : iU ? ': sta ancora in U.' : iW ? ': sta ancora in W.' : ': non sta né in U né in W, ma in U + W sì.');
  if (!c.s && !q.piu && q.S.length) R2 += ' ' + (q.grande === 'U' ? 'W è già dentro U' : 'U è già dentro W') + ': sommando non si aggiunge niente.';
 }
 if (t === 'diretta') {
  A = parti(q); if (c.p) return ['v = ' + uu + ' + ' + ww + ' ?', '', []]; if (!A) return ['v = ' + fv(q.v) + ' non sta in U + W', 'La copia di W che passa per v non tocca U: non c’è nessun u con cui scrivere v = u + w.', etichette(q)];
  R1 = 'v = ' + uu + ' + ' + ww + (A.uE ? ' = ' + fv(A.uE) + ' + ' + fv(A.wE) : ''); if (q.g < 1) R2 = 'La copia di W che passa per v taglia U: lì sta u.';
  else R2 = q.I.length ? 'La copia di W che passa per v taglia U in ' + (q.I.length === 1 ? 'tutta una retta' : 'tutto un piano') + ': u si può scegliere in infiniti modi.' : 'La copia di W che passa per v taglia U in un punto solo: u e w sono obbligati.'; E = etichette(q);
 }
 if (c.dice) return [R1, t === 'inter' || q.meta ? R2 : '', []]; return [R1, R2, E];
}
function etichette(q) { return [q.I.length ? ['no', 'U ∩ W non è solo {0}'] : ['si', 'U ∩ W = {0}'], q.I.length ? ['no', 'somma non diretta'] : ['si', 'somma diretta']]; }
function descrivi(q) { var r = titolo(q), c = q.cop; return [c.U ? '' : 'U è ' + T.nome(q.U.base, q.n), c.W ? '' : 'W è ' + T.nome(q.W.base, q.n), q.tema === 'diretta' ? 'v = ' + fv(q.v) : '', r[0], r[1].replace(/\.$/, '')].filter(Boolean).join('. ') + '.'; }
function grandezza(q) {
 var n = q.n, P = [], M = 0, t = q.tema, c = q.cop; function m(v) { P.push(v); } [q.U, q.W].forEach(function (S) { S.B.forEach(function (v) { m(num(v)); }); if (q.mano && S.gen) S.gen.forEach(function (v) { m(num(v)); }); }); if (t === 'inter' && !c.p) m(punto(q.U.B, q.ab, n)); if (q.meta) m(num(q.meta));
 if (t === 'somma' && !c.p) { var u = punto(q.U.B, q.a, n), w = punto(q.W.B, q.b, n); m(u); m(w); m(u.map(function (x, i) { return x + w[i]; })); } if (t === 'diretta') { m(num(q.v)); var A = !c.p && parti(q); if (A) { m(A.u); m(A.w); } }
 P.forEach(function (p) { p.forEach(function (x) { M = Math.max(M, Math.abs(x)); }); }); return S3.semilato(Math.max(M * 1.06, n === 2 ? 4 : 3));
}
function guarda(q) { var D = [], N = [], P = []; if (q.n !== 3) return { dir: D, nor: N, punti: P }; [q.U, q.W].forEach(function (S) { var X = S.base.map(num); if (X.length === 1) D.push(X[0]); if (X.length === 2) N.push(S3.vet(X[0], X[1])); }); if (q.tema !== 'inter' && q.S.length === 2) N.push(S3.vet(num(q.S[0]), num(q.S[1]))); if (q.tema === 'diretta') P.push(num(q.v)); return { dir: D, nor: N, punti: P }; }

/* ---------------------------------------------------------------- "come si fa" */
function condiz(E) { return T.elenco(E.map(function (a) { return T.eq(a); })); }
/* vettori senza frazioni, con il segno che viene dal sistema */
function interi(v) { var p = C.primitivo(v), i = v.findIndex(function (x) { return !C.isZ(x); }); return i >= 0 && C.sgn(v[i]) < 0 ? p.map(C.neg) : p; }
function liberi(t, n) { return seq(n).filter(function (j) { return t.piv.indexOf(j) < 0; }); }
/* generatori e equazioni di S come escono dai passaggi */
function generatori(S) { return S.gen || (S.eq.length ? C.nucleo(S.eq).map(interi) : S.base); }
function equazioni(S) { return S.eq || T.tabella(S.gen, S.n, 'xyz').eq; }
function ridotta(t) { var P = t.giu.concat(t.su); return { mosse: P, tav: { R: t.ridotta, k: t.k, nomi: t.nomi, barra: t.barra, passi: P, da: t.da } }; }
/* fino alla ridotta in un passo solo o, se le mosse sono tante, prima gli scalini e poi il resto */
function riduci(t, r, f) {
 if (r.mosse.length <= 8 || !t.su.length) return [{ t: 'Riduci fino alla forma ridotta', r: r.mosse.length ? mosse(r.mosse) : 'È già ridotta: nessuna mossa.', tav: r.tav, vedi: f }];
 return [{ t: 'Riduci a scalini', r: mosse(t.giu), tav: stato(t, t.scalini, t.giu), vedi: f }, { t: 'Continua fino alla forma ridotta, dal basso verso l’alto', r: mosse(t.su), tav: stato(t, t.ridotta, t.su), vedi: f }];
}
function perGen(S, l, f) {
 if (S.gen) return []; var n = S.n, t = T.sistema(S.eq, n), G = generatori(S), Ln = T.lettere(n), F = liberi(t, n), r = ridotta(t), A = [];
 if (r.mosse.length) A.push({ t: l + ' è dato da equazioni: per i generatori serve risolvere il sistema', r: 'Una riga per equazione, una colonna per incognita.', tav: stato(t, t.da), vedi: f }, { t: 'Riduci fino alla forma ridotta', r: mosse(r.mosse), tav: r.tav, vedi: f });
 A.push({ t: 'Trova dei generatori di ' + l + (r.mosse.length ? '' : ' (' + condiz(S.eq) + ')'), chiedi: G.length ? { forma: 'base', att: G, etichetta: 'generatori di ' + l + ', uno per riga' } : null, r: F.length ? (F.length === 1 ? 'È libera ' : 'Sono libere ') + T.elenco(F.map(function (j) { return Ln[j]; })) + '. ' + (F.length === 1 ? 'Con ' + Ln[F[0]] + ' = 1 viene ' : 'Mettine una alla volta a 1 e le altre a 0: ') + l + ' = <b>⟨' + G.map(fvh).join(', ') + '⟩</b>.' : 'Nessuna variabile libera: ' + l + ' = <b>{0}</b>.', tav: r.mosse.length ? null : stato(t, t.da), vedi: f }); return A;
}
function perEq(S, l, f) {
 if (S.eq) return []; var n = S.n, X = S.gen, t = T.tabella(X, n, 'xyz', null, X.map(function (v, j) { return nn(l, j); })), P0 = PXYZ[n] || '(x₁, …, x' + T.ped(n) + ')';
 return [{ t: l + ' è dato da generatori: per le equazioni mettili in colonna, con ' + P0 + ' a destra', r: P0 + ' sta in ' + l + ' se il sistema ha soluzione.', tav: stato(t, t.da), vedi: f }, { t: 'Riduci a scalini: le lettere seguono le righe', r: mosse(t.giu), tav: stato(t, t.scalini, t.giu), vedi: f },
  { t: 'Che cosa dicono le righe senza pivot?', chiedi: n <= 3 ? T.chiedi(S.base, n, l) : null, r: t.eq.length ? 'A sinistra hanno solo zeri, quindi a destra ci vuole 0. ' + l + ': <b>' + condiz(t.eq) + '</b>.' : 'Non ce ne sono: ' + l + ' è <b>tutto ' + T.rn(n) + '</b>, nessuna equazione.', vedi: f }];
}
var CHE = {
 inter: function (e) {
  var n = e.n, U = e.U, W = e.W, f = { tema: 'inter', cop: { i: 1, p: 1 } }, A = perEq(U, 'U', f).concat(perEq(W, 'W', f)), eU = equazioni(U), eW = equazioni(W), Ln = T.lettere(n), I = T.interseca(U.base, W.base, n), fine = { tema: 'inter', corre: true }, t, r, F, G;
  if (!eU.length || !eW.length) return A.concat([{ t: 'Un punto sta in U ∩ W se soddisfa le equazioni di U e quelle di W', r: (eU.length ? 'W' : 'U') + ' è tutto ' + T.rn(n) + ' e non chiede niente: U ∩ W = <b>' + (eU.length ? 'U' : 'W') + '</b>, ' + T.nome(I, n) + '.', vedi: fine }]);
  t = T.sistema(eU.concat(eW), n); r = ridotta(t); F = liberi(t, n); G = F.length ? C.nucleo(t.da).map(interi) : [];
  A.push({ t: 'Un punto sta in U ∩ W se soddisfa le equazioni di U e quelle di W: mettile tutte insieme', r: (eU.length === 1 ? 'La prima riga viene' : 'Le prime ' + eU.length + ' righe vengono') + ' da U, ' + (eW.length === 1 ? 'l’ultima' : 'le altre') + ' da W.', tav: stato(t, t.da), vedi: f }); A = A.concat(riduci(t, r, f));
  if (!F.length) return A.concat([{ t: 'Ci sono variabili libere?', r: 'No, un pivot per ogni colonna: l’unica soluzione è 0. U ∩ W = <b>{0}</b>.', vedi: fine }]);
  A.push({ t: 'Quali variabili sono libere? Trova i generatori', chiedi: G.length === 1 ? { forma: 'direzione', att: G[0], coord: Ln, etichetta: n > 3 ? 'un generatore' : 'generatore' } : { forma: 'base', att: G, etichetta: 'generatori, uno per riga' }, r: (F.length === 1 ? 'È libera ' : 'Sono libere ') + T.elenco(F.map(function (j) { return Ln[j]; })) + (n > 3 ? ': ' + t.piv.map(function (c, i) { return Ln[c] + ' = ' + T.linH(t.ridotta[i].map(function (x, j) { return j === c ? C.ZERO : C.neg(x); }), true); }).join(', ') : '') + '. U ∩ W = <b>⟨' + G.map(fvh).join(', ') + '⟩</b>' + (n > 3 ? '' : T.nome(I, n).indexOf('generata') < 0 ? ', cioè ' + T.nome(I, n) : C.veq(I[0], G[0]) ? ', una retta' : ', una retta: va bene anche ogni multiplo, come ' + fvh(I[0])) + '.', vedi: fine });
  if (n > 3 && W.gen) { var ok = W.gen.map(function (v) { return T.dentro(U.base, v); }); A.push({ t: 'Controllo: quali generatori di W stanno anche in U?', r: W.gen.map(function (v, j) { return 'In ' + nn('w', j) + ' le equazioni di U valgono ' + T.elenco(eU.map(function (a) { return fq(C.dot(a, v)); })) + (ok[j] ? ': ' + nn('w', j) + ' sta in U.' : ': ' + nn('w', j) + ' non sta in U.'); }).join(' ') }); }
  return A;
 },
 somma: function (e) {
  var n = e.n, U = e.U, W = e.W, f = { tema: 'somma', cop: { s: 1, p: 1 } }, A = perGen(U, 'U', f).concat(perGen(W, 'W', f)), gU = generatori(U), gW = generatori(W), X = gU.concat(gW), nm = gU.map(function (v, j) { return nn('u', j); }).concat(gW.map(function (v, j) { return nn('w', j); })), k = X.length, S = T.somma(U.base, W.base), t = T.tabella(X, n, n <= 3 ? 'xyz' : '0', null, nm), senza = seq(k).filter(function (j) { return t.piv.indexOf(j) < 0; }), fine = { tema: 'somma', corre: true };
  if (!k) return [{ t: 'Che cosa si ottiene sommando {0} e {0}?', r: 'U + W = <b>{0}</b>.', vedi: fine }];
  A.push({ t: 'Ogni u + w è una combinazione di ' + T.elenco(nm) + ': metti tutti i generatori in colonna' + (n <= 3 ? ', con ' + PXYZ[n] + ' a destra' : ''), r: 'U + W = ⟨' + nm.join(', ') + '⟩.', tav: stato(t, t.da), vedi: f }, { t: 'Riduci a scalini', r: mosse(t.giu), tav: stato(t, t.scalini, t.giu), vedi: f });
  A.push({ t: 'Quali colonne hanno il pivot?', r: T.quanti(t.piv.length, k) + ': ' + (senza.length ? T.elenco(senza.map(function (j) { return nm[j]; })) + (senza.length > 1 ? ' sono di troppo, perché si ricavano' : ' è di troppo, perché si ricava') + ' da quelli prima. ' : 'nessuno è di troppo. ') + 'U + W = <b>⟨' + t.piv.map(function (j) { return nm[j]; }).join(', ') + '⟩</b>.', vedi: f });
  if (n <= 3) A.push({ t: 'Che cos’è U + W?', chiedi: T.chiedi(S, n, 'U + W'), r: t.eq.length ? 'Le righe senza pivot chiedono ' + condiz(t.eq) + ': U + W è <b>' + T.nome(S, n) + '</b>.' : 'C’è un pivot in ogni riga: ogni ' + PXYZ[n] + ' va bene. U + W = <b>tutto ' + T.rn(n) + '</b>.', vedi: fine });
  else senza.forEach(function (j) { var s = T.inSpan(X.slice(0, j), X[j]).k; A.push({ t: 'Come si ricava ' + nm[j] + '?', chiedi: { forma: 'vettore', att: s, coord: nm.slice(0, j), etichetta: 'numeri davanti a ' + nm.slice(0, j).join(', ') }, r: nm[j] + ' = <b>' + T.scriviComb(s, nm) + '</b>' + (T.dentro(U.base, X[j]) && j >= gU.length ? ': ' + nm[j] + ' sta già in U.' : '.') }); });
  return A;
 },
 diretta: function (e) {
  var n = e.n, I = T.interseca(e.U.base, e.W.base, n), S = T.somma(e.U.base, e.W.base), A = CHE.inter(e);
  return A.concat([{ t: 'U ∩ W è solo {0}?', r: I.length ? 'No: ci sono anche vettori diversi da 0. La somma <b>non è diretta</b>, e un vettore di U + W si scrive come u + w in infiniti modi.' : 'Sì: la somma <b>è diretta</b> e si scrive U ⊕ W. Ogni vettore di U + W si scrive come u + w in un modo solo.', vedi: { tema: 'diretta', corre: true } },
   { t: 'E quanto è grande U + W?', chiedi: T.chiedi(S, n, 'U + W'), r: 'Con i generatori in colonna i pivot sono ' + S.length + ': U + W = <b>' + T.nome(S, n) + '</b>. ' + (I.length ? (S.length === n ? 'Riempire tutto lo spazio non basta per essere diretta.' : 'Conta l’intersezione, non quanto è grande la somma.') : S.length < n ? '«Diretta» non vuol dire che la somma è tutto lo spazio.' : ''), vedi: { tema: 'somma', corre: true } }]);
 },
 unione: function (e) {
  var u = e.U.B[0], w = e.W.B[0], s = C.vadd(u, w), S = T.somma(e.U.base, e.W.base), f = { tema: 'somma', cop: { s: 1, p: 1 } };
  return [{ t: 'Lo 0 sta in U ∪ W?', r: 'Sì: sta in tutte e due le rette.', vedi: f }, { t: 'I multipli restano dentro?', r: 'Sì: λu sta ancora in U e λw sta ancora in W.', vedi: f },
   { t: 'E le somme? Prova con u = ' + fv(u) + ' e w = ' + fv(w), chiedi: { forma: 'vettore', att: s, etichetta: 'u + w' }, r: 'u + w = <b>' + fv(s) + '</b> non è un multiplo di u né di w: è fuori da U ∪ W. <b>Fallisce la chiusura per somma</b>, quindi U ∪ W non è un sottospazio.', vedi: { tema: 'somma', cop: { s: 1 } } },
   { t: 'Qual è il più piccolo sottospazio che le contiene tutte e due?', chiedi: T.chiedi(S, e.n, 'U + W'), r: 'Quello con tutte le somme: U + W = <b>' + T.nome(S, e.n) + '</b>.', vedi: { tema: 'somma', corre: true } }];
 }
};
function ricetta(e) { return CHE[e.che](e); }
var CALC = [['inter', 'U ∩ W'], ['somma', 'U + W'], ['diretta', 'se la somma è diretta']];

/* ---------------------------------------------------------------- domande a caso */
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function uno(a) { return a[Math.floor(Math.random() * a.length)]; }
function rV(n, m) { var v; do { v = seq(n).map(function () { return rnd(-m, m); }); } while (!v.some(Boolean)); return C.primitivo(V(v)); }
function piccoli(v, m) { return v.every(function (x) { return x.d === BigInt(1) && Math.abs(C.toNum(x)) <= m; }); }
function segno(v) { return uno([C.ONE, C.Q(-1)]).n < 0 ? v.map(C.neg) : v; }
/* due generatori indipendenti con numeri piccoli dentro il sottospazio di base X */
function dueDi(X, m) { var a, b, giri = 0; do { a = comb(X, [rnd(-2, 2), rnd(-2, 2)].map(C.Q), 3); b = comb(X, [rnd(-2, 2), rnd(-2, 2)].map(C.Q), 3); if (giri++ > 300) return null; } while (T.base([a, b]).length < 2 || !piccoli(a, m) || !piccoli(b, m)); return [a, b]; }
/* un piano o una retta a caso di Rⁿ, scritto con l'equazione o con i generatori */
function rPiano(come) { var a, S, G; for (;;) { a = rV(3, 2); S = sotto({ eq: [a] }, 3); if (come === 'eq') return S; G = dueDi(S.base, 3); if (G) return sotto({ gen: G }, 3); } }
function rRetta(n, come) { var v; for (;;) { v = rV(n, 3); if (n === 2 && come === 'eq') return sotto({ eq: T.equazioni([v], 2) }, 2); return sotto({ gen: [segno(v)] }, n); } }
function scritto(S, l) { return S.eq ? l + ' è ' + (S.base.length === 2 || S.n === 2 ? (S.n === 2 ? 'la retta ' : 'il piano ') : 'dato da ') + S.t : l + ' = ' + S.t; }
function detti(e) { return scritto(e.U, 'U') + ', ' + scritto(e.W, 'W') + '.'; }
/* coppie: 'pp' piani distinti, 'p=' lo stesso piano, 'rp' retta fuori dal piano, 'r<' retta dentro il piano, 'rr' rette distinte, 'r=' la stessa retta */
function coppiaDi(t, n) {
 var U, W, x, giri = 0; do {
  if (t === 'pp') { U = rPiano('eq'); W = rPiano(uno(['eq', 'gen'])); } if (t === 'p=') { U = rPiano('eq'); x = dueDi(U.base, 4); W = x && sotto({ gen: x }, 3); } if (t === 'rp') { U = rRetta(3); W = rPiano(uno(['eq', 'gen'])); }
  if (t === 'r<') { W = rPiano(uno(['eq', 'gen'])); x = comb(W.base, [rnd(-2, 2), rnd(-2, 2)].map(C.Q), 3); U = C.isNull(x) || !piccoli(x, 4) ? null : sotto({ gen: [x] }, 3); } if (t === 'rr') { U = rRetta(n, uno(['eq', 'gen'])); W = rRetta(n, uno(['eq', 'gen'])); }
  if (t === 'r=') { U = rRetta(n, 'eq'); x = U.base[0].map(function (y) { return C.mul(y, C.Q(uno([-2, 2, 3]))); }); W = sotto({ gen: [x] }, n); }
 } while (giri++ < 400 && (!U || !W || T.interseca(U.base, W.base, n).length !== { pp: 1, 'p=': 2, rp: 0, 'r<': 1, rr: 0, 'r=': 1 }[t] || !piccoli([].concat.apply([], U.B.concat(W.B)), 6)));
 if (n === 3 && t !== 'pp' && t !== 'p=' && t !== 'rr' && t !== 'r=' && Math.random() < 0.5) { x = U; U = W; W = x; } return { n: n, U: U, W: W };
}
var TIPI = [['somma', 'che cos’è U + W'], ['eq', 'l’equazione di U + W'], ['inter', 'che cos’è U ∩ W'], ['gen', 'un generatore di U ∩ W'], ['dove', 'v sta in U, in W o in tutti e due?'], ['diretta', 'la somma è diretta?'], ['scomp', 'scomporre v = u + w']];
var SOLO = { U: 1, W: 1, i: 1, s: 1, p: 1 };
function conta(e) { var X = generatori(e.U).concat(generatori(e.W)); return 'Tutti i generatori in colonna, ' + X.map(fv).join(', ') + ': Gauss dà ' + T.quanti(T.base(X).length, X.length); }
function insieme(e) { return condiz(equazioni(e.U).concat(equazioni(e.W))); }
function domanda(tipo) {
 var d = { tipo: tipo }, e, n, I, S, x, v; function chiudi(o) { d.e = e; if (!e.v) e.v = null; return unisci(d, o); }
 if (tipo === 'somma' || tipo === 'inter' || tipo === 'diretta') {
  n = Math.random() < 0.2 ? 2 : 3; x = n === 2 ? uno(['rr', 'r=']) : uno(['pp', 'pp', 'rp', 'rp', 'r<', 'r<', 'rr', 'rr', 'p=', 'r=']); e = coppiaDi(x, n); I = T.interseca(e.U.base, e.W.base, n); S = T.somma(e.U.base, e.W.base);
  if (tipo === 'somma') return chiudi({ tool: 'ssomma', testo: 'In ' + T.rn(n) + ': ' + detti(e) + ' Che cos’è U + W?', opz: T.TIPI[n], ok: S.length, spiega: conta(e) + '. U + W = ' + T.nome(S, n) + '.', vedi: { tema: 'somma', cop: { W: 1, s: 1, p: 1 } }, dopo: { tema: 'somma', corre: true }, parte: 'somma' });
  if (tipo === 'inter') return chiudi({ tool: 'sinter', testo: 'In ' + T.rn(n) + ': ' + detti(e) + ' Che cos’è U ∩ W?', opz: T.TIPI[n].slice(0, n), ok: I.length, spiega: 'Tutte le equazioni insieme: ' + insieme(e) + '. ' + (I.length ? 'Le soluzioni sono ' + T.nome(I, n) + '.' : 'L’unica soluzione è 0.'), vedi: { tema: 'inter', cop: { W: 1, i: 1, p: 1 } }, dopo: { tema: 'inter', corre: true }, parte: 'inter' });
  return chiudi({ tool: 'sdiretta', testo: 'In ' + T.rn(n) + ': ' + detti(e) + ' La somma U + W è diretta? È tutto ' + T.rn(n) + '?', opz: ['diretta, e U + W = ' + T.rn(n), 'diretta, ma U + W non è ' + T.rn(n), 'non diretta, e U + W = ' + T.rn(n), 'non diretta, e U + W non è ' + T.rn(n)], ok: (I.length ? 2 : 0) + (S.length === n ? 0 : 1),
   spiega: (I.length ? 'U ∩ W è ' + T.nome(I, n) + ', non solo {0}: non è diretta. ' : 'U ∩ W = {0}: è diretta. ') + 'U + W = ' + T.nome(S, n) + '.', vedi: { tema: 'somma', cop: { W: 1, s: 1, p: 1 } }, dopo: { tema: 'diretta', corre: true }, parte: 'diretta' });
 }
 if (tipo === 'eq') {
  do { e = coppiaDi(uno(['rr', 'rr', 'rr', 'r<']), 3); S = T.somma(e.U.base, e.W.base); x = T.equazioni(S, 3)[0]; } while (!piccoli(x, 5) || e.U.eq || e.W.eq);
  return chiudi({ tool: 'ssomma', testo: detti(e) + ' U + W è un piano: scrivi la sua equazione.', forma: 'testo', uguale: false, etichetta: 'U + W:', esempio: 'x + 2y − z = 0', att: function (s) { return T.leggi(s, S, 3); }, sol: T.nome(S, 3), spiega: 'I generatori in colonna con (x, y, z) a destra: Gauss lascia una riga senza pivot, ' + T.eq(x) + '. Prova: ' + e.U.B.concat(e.W.B).map(function (w) { return 'per ' + fv(w) + ' viene ' + B.esteso(x, w) + ' = 0'; }).join(', ') + '.', vedi: { tema: 'somma', cop: { s: 1, p: 1 } }, dopo: { tema: 'somma', corre: true }, parte: 'somma' });
 }
 if (tipo === 'gen') {
  do { e = coppiaDi('pp', 3); I = T.interseca(e.U.base, e.W.base, 3); } while (!piccoli(I[0], 6)); x = I[0].slice(); x.nullo = 'lo 0 sta in ogni sottospazio: serve un vettore diverso da 0';
  return chiudi({ tool: 'sinter', testo: detti(e) + ' Trova un vettore non nullo che sta in tutti e due.', forma: 'direzione', att: x, etichetta: 'v', spiega: 'Deve soddisfare tutte le equazioni insieme: ' + insieme(e) + '. Le soluzioni sono i multipli di ' + fv(I[0]) + '.', vedi: { tema: 'inter', cop: { W: 1, i: 1, p: 1 } }, dopo: { tema: 'inter', corre: true }, parte: 'inter' });
 }
 if (tipo === 'dove') {
  x = rnd(0, 3); do { e = coppiaDi('pp', 3); I = T.interseca(e.U.base, e.W.base, 3); v = x === 2 ? I[0].map(function (y) { return C.mul(y, C.Q(uno([-2, -1, 1, 2]))); }) : x === 3 ? rV(3, 3) : comb(e[x ? 'W' : 'U'].base, [rnd(-2, 2), rnd(-2, 2)].map(C.Q), 3); } while (C.isNull(v) || !piccoli(v, 6) || T.dentro(e.U.base, v) !== (x === 0 || x === 2) || T.dentro(e.W.base, v) !== (x === 1 || x === 2)); e.v = v;
  var aU = equazioni(e.U)[0], aW = equazioni(e.W)[0]; return chiudi({ tool: 'sinter', testo: detti(e) + ' Dove sta v = ' + fv(v) + '?', opz: ['solo in U', 'solo in W', 'in U ∩ W', 'in nessuno dei due'], ok: x, spiega: 'Equazione di U: ' + T.eq(aU) + '. In v vale ' + fq(C.dot(aU, v)) + '. Equazione di W: ' + T.eq(aW) + '. In v vale ' + fq(C.dot(aW, v)) + '.', vedi: { tema: 'inter', cop: SOLO, dove: 1 }, dopo: { tema: 'inter', cop: { p: 1 }, dove: 1 }, parte: 'inter' });
 }
 /* scomp: v = u + w con somma diretta */
 var u, w; do { n = Math.random() < 0.4 ? 2 : 3; e = coppiaDi(n === 2 ? 'rr' : 'rp', n); u = comb(e.U.B, e.U.B.map(function () { return C.Q(rnd(-2, 2)); }), n); w = comb(e.W.B, e.W.B.map(function () { return C.Q(rnd(-2, 2)); }), n); v = C.vadd(u, w); } while (C.isNull(u) || C.isNull(w) || C.isNull(v) || !piccoli(v, 5) || !piccoli(u, 5) || !piccoli(w, 5)); e.v = v;
 return chiudi({ tool: 'sdiretta', testo: detti(e) + ' La somma è diretta. Scrivi v = ' + fv(v) + ' come u + w, con u in U e w in W: quanto vale u?', forma: 'vettore', att: u, etichetta: 'u', spiega: 'v = ' + fv(u) + ' + ' + fv(w) + '. ' + spiegaScomp(e, u, w, v), vedi: { tema: 'diretta', cop: { p: 1 } }, dopo: { tema: 'diretta', corre: true }, parte: 'diretta' });
}
/* come si trovano u e w: la parte che sta sulla retta è un multiplo t del suo generatore, l'altra soddisfa l'equazione del suo sottospazio */
function spiegaScomp(e, u, w, v) {
 var rU = e.U.base.length === 1, r = rU ? e.U : e.W, g0 = generatori(r)[0], a = equazioni(rU ? e.W : e.U)[0], x = rU ? u : w, i = g0.findIndex(function (y) { return !C.isZ(y); }), t = C.div(x[i], g0[i]);
 return (rU ? 'u' : 'w') + ' = t·' + fv(g0) + ' e ' + (rU ? 'w' : 'u') + ' = v − t·' + fv(g0) + ' deve soddisfare ' + T.eq(a) + ': ' + B.comb([[C.dot(a, v), ''], [C.neg(C.dot(a, g0)), 't']], true) + ' = 0, cioè t = ' + fq(t) + '.';
}

/* ---------------------------------------------------------------- sfide */
/* prova(q) → [riuscita, che cosa manca]; va(q, Z): dove porta "Mostra" */
function sposta(q, l, X) { q[l] = sotto({ gen: X }, q.n); aggiorna(q); }
var SFIDE = [
 { nome: '1 · Un punto in comune', tool: 'sinter', e: coppia({ n: 3, U: 'z = 0', W: 'x + 2y − 2z = 0' }), vedi: { tema: 'inter', ab: [1, 1], cop: { i: 1, dice: 1 } }, testo: 'p si muove nel piano U, z = 0. Portalo in un punto che sta anche in W, x + 2y − 2z = 0, ma non nell’origine.', aiuto: 'Con z = 0 l’equazione di W diventa x + 2y = 0: scegli y e ricava x.', spiega: 'Vanno bene tutti i multipli di (2, −1, 0): formano la retta U ∩ W.',
  prova: function (q) { var p = comb(q.U.B, esatti(q.ab), 3), a = fuori(q, p); return C.isNull(p) ? [false, 'Lo 0 sta in ogni sottospazio: cerca un altro punto.'] : a ? [false, 'In p = ' + fv(p) + ' il primo membro di W vale ' + fq(C.dot(a, p)) + ', non 0.'] : [true]; }, va: function (q, Z) { vaiIn(q, Z, V([2, -1, 0])); } },
 { nome: '2 · Una retta che non aggiunge niente', tool: 'ssomma', e: coppia({ n: 3, U: 'x + y − z = 0', W: '⟨(1, 1, −1)⟩' }), vedi: { tema: 'somma', cop: { p: 1, dice: 1 }, mano: [['W', 0]] }, fine: coppia({ n: 3, U: 'x + y − z = 0', W: '⟨(1, 1, 2)⟩' }), testo: 'U è il piano x + y − z = 0 e W = ⟨w₁⟩. Sposta w₁, senza metterlo in 0, in modo che U + W sia ancora U.', aiuto: 'Sommando W non deve uscire niente da U: allora W deve stare già dentro U.', spiega: 'Per esempio w₁ = (1, 1, 2), che soddisfa x + y − z = 0. Quando W ⊆ U la somma è U e l’intersezione è W.',
  prova: function (q) { return !q.W.base.length ? [false, 'w₁ = 0 non vale: W deve essere una retta.'] : T.uguali(q.S, q.U.base) ? [true] : [false, 'U + W adesso è ' + T.nome(q.S, 3) + '.']; }, va: function (q) { sposta(q, 'W', [[1, 1, 2]]); } },
 { nome: '3 · Un altro piano che va bene', tool: 'sdiretta', e: coppia({ n: 3, U: 'asse z', W: '⟨(1, 0, 0), (0, 1, 0)⟩' }), vedi: { tema: 'somma', cop: { p: 1, s: 1, dice: 1 }, mano: [['W', 0], ['W', 1]] }, fine: coppia({ n: 3, U: 'asse z', W: '⟨(1, 0, 1), (0, 1, 0)⟩' }), testo: 'R³ è somma diretta dell’asse z e del piano z = 0. Sposta w₁ e w₂ e trova un altro piano W per cui U ⊕ W = R³.', aiuto: 'Serve un piano che non contiene l’asse z, ma diverso da z = 0: alza un poco w₁.', spiega: 'Per esempio w₁ = (1, 0, 1) e w₂ = (0, 1, 0), il piano x − z = 0. Va bene ogni piano che non contiene l’asse z: ce ne sono infiniti.',
  prova: function (q) { return q.W.base.length < 2 ? [false, 'w₁ e w₂ sono multipli: W è solo una retta.'] : T.uguali(q.W.base, T.base([V([1, 0, 0]), V([0, 1, 0])])) ? [false, 'W è ancora il piano z = 0: cercane un altro.'] : q.I.length ? [false, 'Questo piano contiene l’asse z: la somma non è diretta e resta un piano.'] : [true]; }, va: function (q) { sposta(q, 'W', [[1, 0, 1], [0, 1, 0]]); } },
 { nome: '4 · Intersezione su misura', tool: 'sinter', e: coppia({ n: 3, U: 'z = 0', W: '⟨(0, 1, 1), (1, 0, 1)⟩' }), vedi: { tema: 'inter', cop: { p: 1, dice: 1 }, mano: [['W', 1]], obiettivo: [[1, 1, 0]] }, fine: coppia({ n: 3, U: 'z = 0', W: '⟨(0, 1, 1), (1, 2, 1)⟩' }), testo: 'U è il piano z = 0 e W = ⟨w₁, w₂⟩ con w₁ = (0, 1, 1) fisso. Sposta w₂ in modo che U ∩ W sia la retta bianca, generata da (1, 1, 0).', aiuto: 'W deve contenere (1, 1, 0): w₂ può essere proprio quello, oppure (1, 1, 0) più un multiplo di w₁.', spiega: 'Per esempio w₂ = (1, 2, 1) = (1, 1, 0) + w₁. Il piano ⟨w₁, w₂⟩ contiene (1, 1, 0), che ha z = 0, quindi sta in U ∩ W.',
  prova: function (q) { return q.W.base.length < 2 ? [false, 'w₂ è nullo o multiplo di w₁: W è solo una retta.'] : T.uguali(q.I, T.base([V([1, 1, 0])])) ? [true] : [false, 'U ∩ W adesso è ' + T.nome(q.I, 3) + '.']; }, va: function (q) { sposta(q, 'W', [[0, 1, 1], [1, 2, 1]]); } },
 { nome: '5 · Lo stesso v, scritto in un altro modo', tool: 'sdiretta', e: coppia({ n: 3, U: 'z = 0', W: 'x = 0', v: [2, 3, 1] }), vedi: { tema: 'diretta', r: 2, cop: { dice: 1 } }, testo: 'U è il piano z = 0, W il piano x = 0 e v = (2, 3, 1). Cambia la scrittura v = u + w finché u sta sull’asse x.', aiuto: 'u ha terza coordinata 0. Per stare sull’asse x anche la seconda deve essere 0.', spiega: 'v = (2, 0, 0) + (0, 3, 1). U ∩ W è l’asse y: aggiungendo a u un suo vettore e togliendolo a w, la somma resta v.',
  prova: function (q) { var A = parti(q); return A && A.uE && C.isZ(A.uE[1]) && C.isZ(A.uE[2]) ? [true] : [false, 'Adesso u = ' + (A && A.uE ? fv(A.uE) : '…') + ': la seconda coordinata non è 0.']; }, va: function (q, Z) { var r0 = q.r, r1 = -C.toNum(q.u0[1]) / C.toNum(q.I[0][1]); Z.corri([{ dur: 1.2, fa: function (f) { q.r = r0 + (r1 - r0) * f; } }]); } },
 { nome: '6 · Diretta, ma non tutto lo spazio', tool: 'sdiretta', e: coppia({ n: 3, U: '⟨(1, 1, 0)⟩', W: '⟨(0, 1, 1), (1, 0, 1)⟩' }), vedi: { tema: 'somma', cop: { p: 1, dice: 1 }, mano: [['W', 1]] }, fine: coppia({ n: 3, U: '⟨(1, 1, 0)⟩', W: '⟨(0, 1, 1), (0, 2, 2)⟩' }), testo: 'Adesso U ⊕ W = R³. Sposta w₂ in modo che la somma resti diretta ma non sia più tutto R³.', aiuto: 'Se W è un piano senza la retta U, la somma è sempre R³. W deve diventare più piccolo.', spiega: 'Basta che w₂ sia un multiplo di w₁, per esempio (0, 2, 2): W è una retta, U ∩ W = {0} e U + W è un piano. «Diretta» non vuol dire «uguale a tutto lo spazio».',
  prova: function (q) { return q.I.length ? [false, 'U sta dentro W: la somma non è diretta.'] : q.S.length === 3 ? [false, 'U + W è ancora tutto R³.'] : [true]; }, va: function (q) { sposta(q, 'W', [[0, 1, 1], [0, 2, 2]]); } },
 { nome: '7 · Scomponi v', tool: 'sdiretta', e: coppia({ n: 3, U: '⟨(1, 0, 1), (0, 1, 1)⟩', W: '⟨(1, 1, 0)⟩' }), vedi: { tema: 'somma', a: [1, 1], b: [-1], cop: { s: 1, dice: 1 }, meta: [3, 2, 1] }, testo: 'U = ⟨u₁, u₂⟩ con u₁ = (1, 0, 1) e u₂ = (0, 1, 1), W = ⟨w₁⟩ con w₁ = (1, 1, 0). Scegli u e w in modo che u + w = v = (3, 2, 1).', aiuto: 'u = au₁ + bu₂ e w = cw₁: le tre coordinate danno a + c = 3, b + c = 2, a + b = 1.', spiega: 'a = 1, b = 0, c = 2: v = (1, 0, 1) + (2, 2, 0). La somma è diretta, quindi non ce ne sono altre.',
  prova: function (q) { var s = C.vadd(comb(q.U.B, esatti(q.a), 3), comb(q.W.B, esatti(q.b), 3)); return C.veq(s, q.meta) ? [true] : [false, 'Per ora u + w = ' + fv(s) + '.']; }, va: function (q, Z) { var a0 = q.a.slice(), b0 = q.b.slice(); Z.corri([{ dur: 1.4, fa: function (f) { q.a = [a0[0] + (1 - a0[0]) * f, a0[1] * (1 - f)]; q.b = [b0[0] + (2 - b0[0]) * f]; } }]); } }
];
/* p va in un punto esatto di U */
function vaiIn(q, Z, x) { var a0 = q.ab.slice(), K = T.inSpan(q.U.B, x).k, a1 = num(K); q.K = null; Z.corri([{ dur: 1.2, fa: function (f) { q.ab = a0.map(function (y, i) { return y + (a1[i] - y) * f; }); } }], function () { q.ab = a1; q.K = K; }); }
var TEMI = [['inter', 'Intersezione'], ['somma', 'Somma'], ['diretta', 'Somma diretta']];
var DICE = {
 inter: 'Un punto sta in U ∩ W se sta in tutti e due. p si muove solo dentro U: guarda quando tocca anche W.', somma: 'U + W contiene tutte le somme u + w, non solo i punti di U e di W: è quello che si riempie spostando U lungo W.',
 diretta: 'È diretta se U e W hanno in comune solo lo 0. Allora ogni v di U + W si scrive come u + w in un modo solo.'
};
/* tappe di p: prima arriva in U ∩ W, poi la percorre. Ogni tappa: {dur, ab(f) → numeri di p, giro} */
function tappe(q, E) {
 var k = q.U.B.length, a0 = q.ab.slice(), I = q.I, z = uni(k).map(function () { return 0; }), D, m, A, R = []; if (!k) return R;
 function va(b) { return function (f) { return a0.map(function (x, i) { return x + (b[i] - x) * f; }); }; } if (!I.length) return a0.every(function (x) { return !x; }) ? R : [{ dur: 1.4, ab: va(z) }];
 D = I.slice(0, 2).map(function (d) { return num(T.inSpan(q.U.B, d).k); }); m = Math.max.apply(null, I.slice(0, 2).map(function (d) { return Math.max.apply(null, num(d).map(Math.abs)); })); A = Math.max(1, 0.8 * E / m); if (a0.some(function (x, i) { return Math.abs(x - D[0][i]) > 1e-9; })) R.push({ dur: 1.3, ab: va(D[0]) });
 R.push({ dur: D.length > 1 ? 3.4 : 3, giro: true, ab: D.length > 1 ? function (f) { var c = Math.cos(2 * Math.PI * f), s = Math.sin(2 * Math.PI * f), r = 1 + (Math.min(A, 1.6) - 1) * Math.sin(Math.PI * f); return z.map(function (x, i) { return r * (c * D[0][i] + s * D[1][i]); }); } : function (f) { var t = onda(f, A); return z.map(function (x, i) { return t * D[0][i]; }); } }); return R;
}
/* 1 → A → −A → 1 */
function onda(f, A) { var l = [1, A, -A, 1], h = [0, (A - 1) / (4 * A), (3 * A - 1) / (4 * A), 1], i = f < h[1] ? 0 : f < h[2] ? 1 : 2, d = h[i + 1] - h[i]; return d < 1e-9 ? l[i + 1] : l[i] + (l[i + 1] - l[i]) * (f - h[i]) / d; }

/* ================================================================ interfaccia */
function mount(el, esito, dati) {
 var F = {}; // campi del pannello, da tenere uguali alla figura quando si trascina
 function mezzi(x) { return String(x).replace('.', ',').replace('-', '−'); }
 function dentroN(x, m) { return Math.max(-m, Math.min(m, x)); }
 /* i generatori scritti o trascinati: aggiorna la figura e i dati di Esplora */
 function cambia(l, X, Z) { var q = Z.st.q, S = sotto({ gen: X }, q.n), e = Z.st.d[q.n]; q[l] = S; aggiorna(q); if (Z.st.modo === 'esplora') { e = Z.st.d[q.n] = unisci({}, e); e[l] = S; Z.mia(); if (F[l]) F[l].metti(S.t); } if (Z.st.modo === 'sfida' && F.v) F.v.forEach(function (c) { if (c.l === l) c.f.metti(S.gen[c.j]); }); Z.agg(); }
 function campo(l, Z) {
  var n = Z.st.n; F[l] = B.riga({ nome: l, colore: l === 'U' ? CU : CW, aria: 'sottospazio ' + l, testo: Z.st.d[n][l].t, segnaposto: T.ESEMPIO[n].split(', ')[0], leggi: function (t) { var S = sotto(t, n); return !S || S.msg ? { err: S ? S.msg : 'Scrivi un’equazione, un nome o dei generatori: ' + T.ESEMPIO[n] + '.' } : { val: S }; }, onch: function (S) { var e = Z.st.d[n] = unisci({}, Z.st.d[n]); e[l] = S; Z.mia(); if (Z.st.modo === 'Guidato') Z.passi(); else Z.libera(); } }); return F[l].el;
 }
 function campoV(Z) { var n = Z.st.n; F.vv = B.vettore({ nome: 'v', colore: '#eef1fb', val: Z.st.d[n].v || Z.st.q && Z.st.q.v || V([1, 1, 1].slice(0, n)), onch: function (x) { if (Z.st.modo === 'Guidato') { Z.st.d[n] = unisci(unisci({}, Z.st.d[n]), { v: x }); Z.passi(); } else spostaV(x, Z); } }); return F.vv.el; }
 function spostaV(x, Z) { var q = Z.st.q; q.v = x; q.r = 0; aggiorna(q); Z.st.d[q.n] = unisci(unisci({}, Z.st.d[q.n]), { v: x }); if (F.vv) F.vv.metti(x); Z.agg(); Z.allarga(); }
 var tutti = [['U', 0], ['U', 1], ['W', 0], ['W', 1]];
 function esistono(q) { return tutti.filter(function (m) { var S = q[m[0]]; return (S.gen || S.B).length > m[1]; }); }
 function cursoriUW(q) { var R = []; [['U', 'a', CU], ['W', 'b', CW]].forEach(function (g0) { q[g0[0]].B.forEach(function (v, j) { R.push({ nome: g0[0].toLowerCase() + ' lungo ' + fv(v), colore: g0[2], min: -3, max: 3, passo: 0.5, val: function (x) { return x[g0[1]][j]; }, metti: function (x, y) { x[g0[1]][j] = y; } }); }); }); return R; }
 return g.AlgLab.monta(el, esito, dati, {
  blocco: 'b5', intro: 'U e W sono due sottospazi. Guarda che cosa hanno in comune (U ∩ W) e che cosa si raggiunge sommandoli (U + W).', file: 'somma', nome: { 2: 'U e W nel piano', 3: 'U e W nello spazio' }, stato: { sposta: false },
  esempi: ESEMPI, prendi: function (e) { return { n: e.n, U: e.U, W: e.W, v: e.v }; }, nomeMia: 'i miei U e W', nomeEsercizioMio: 'con i miei U e W', temi: TEMI, dice: DICE, calc: CALC, esercizi: ESERCIZI, tipi: TIPI, domanda: domanda, ricetta: ricetta,
  colore: function (x) { return x.charAt(0) === 'u' ? CU : x.charAt(0) === 'w' ? CW : ''; }, casella: function (x) { return T.casella(x); }, quadro: function (e, w, c) { var q = quadro(e, w, c); if (q && w.obiettivo) q.obiettivo = T.base(w.obiettivo.map(V)); if (q && w.dove) q.dove = true; return q; },
  libera: function (st) { return { tema: st.tema, mano: st.sposta ? tutti : null }; }, figura: function (q) { var O = figura(q); if (q.dove) O.push({ t: 'vettore', v: num(q.v), c: BIANCO, s: 'v', sp: 4.4 }); return O; },
  titolo: function (q) { return q.dove ? ['v = ' + fv(q.v), q.cop.i ? '' : titolo(q)[0], []] : titolo(q); }, legenda: legenda, descrivi: descrivi, grandezza: function (q) { var E = grandezza(q); return q.dove ? Math.max(E, S3.semilato(1.06 * Math.max.apply(null, num(q.v).map(Math.abs)))) : E; }, guarda: guarda,
  maniglie: function (q, Z) {
   var n = q.n, t = q.tema, lim = Math.max(3, Math.floor(Z.ora().E)), M = [], M0 = Z.st.modo, c = q.cop; if (M0 === 'Guidato' || M0 === 'prevedi') return M;
   if (q.mano) return esistono(q).filter(function (m) { return q.mano.some(function (x) { return x[0] === m[0] && x[1] === m[1]; }); }).map(function (m) { var S = q[m[0]], X = S.gen || S.B; return { id: m[0] + m[1], nome: 'punta di ' + nn(m[0], m[1]), p: num(X[m[1]]), passo: 1, lim: lim, metti: function (p) { var S1 = q[m[0]], Y = (S1.gen || S1.B).slice(); Y[m[1]] = V(p); cambia(m[0], Y, Z); } }; });
   /* un punto che resta dentro S: retta, piano o tutto */
   function dentro(id, nome, S, ab, metti) {
    var X = S.B.map(num), k = X.length, l2 = Math.max(1, Math.floor(2 * lim / Math.max(1, Math.max.apply(null, [].concat.apply([], X).map(Math.abs)))) / 2); if (!k) return; if (k === 1) M.push({ id: id, nome: nome, su: { p: zero(n), v: X[0] }, t: ab[0], passo: 0.5, da: -l2, a: l2, metti: function (x) { metti([x]); } }); else if (k === 2) M.push({ id: id, nome: nome, sul: { u: X[0], w: X[1] }, ab: ab, passo: 0.5, lim: l2, metti: metti });
    else M.push({ id: id, nome: nome, p: punto(S.B, ab, n), passo: 1, lim: lim, metti: function (p) { metti(num(T.inSpan(S.B, V(p)).k)); } });
   }
   if (t === 'inter' && !c.p) dentro('p', 'p', q.U, q.ab, function (x) { q.ab = x; q.K = esatti(x); q.giro = false; Z.agg(); });
   if (t === 'somma' && !c.p && q.f >= 1) { dentro('u', 'u', q.U, q.a, function (x) { q.a = x; Z.agg(); }); dentro('w', 'w', q.W, q.b, function (x) { q.b = x; Z.agg(); }); }
   if (t === 'diretta') { if (M0 === 'esplora') M.push({ id: 'v', nome: 'v', p: num(q.v), passo: 1, lim: lim, metti: function (p) { spostaV(V(p), Z); } }); if (q.u0 && q.I.length === 1 && q.g >= 1) M.push({ id: 'u', nome: 'u', su: { p: num(q.u0), v: num(q.I[0]) }, t: q.r, passo: 0.5, da: -4, a: 4, metti: function (x) { q.r = x; Z.agg(); } }); } return M;
  },
  clic: function (q, p, Z) { if (q.tema === 'diretta' && Z.st.modo === 'esplora' && !q.mano) { var E = Math.floor(Z.ora().E); spostaV(V(p.map(function (x) { return dentroN(Math.round(x), E); })), Z); } },
  comandi: function (q, Z) {
   var t = q.tema, c = q.cop, S = Z.st.modo === 'sfida' && !Z.st.vinta; if (q.dove) return null;
   if (t === 'inter') return c.p ? null : { svela: true, play: function (x) { return tappe(x, 3).length ? '▶ Cerca i punti comuni' : ''; }, vai: percorri, cursori: q.U.B.length > 2 ? [] : q.U.B.map(function (v, j) { return { nome: 'p lungo ' + fv(v), colore: CU, min: -3, max: 3, passo: 0.5, val: function (x) { return x.ab[j]; }, metti: function (x, y) { x.ab[j] = y; x.K = esatti(x.ab); x.giro = false; } }; }) };
   if (t === 'somma') return q.meta ? { svela: true, play: function () { return ''; }, cursori: cursoriUW(q) } : c.s ? null : { fila: true, play: function (x) { return x.piu ? '▶ Riempi U + W' : ''; }, vai: riempi, cursori: q.piu ? [{ nome: 'Copie di ' + q.grande, min: 0, max: 1, passo: 0.02, val: function (x) { return x.f; }, testo: function (x) { return x <= 0 ? 'nessuna' : x >= 1 ? 'tutte' : Math.round(100 * x) + '%'; }, metti: function (x, y) { x.f = y; } }] : [] };
   return c.p ? null : { svela: false, play: function (x) { return x.u0 ? (S && x.I.length ? '' : '▶ Scomponi v') : ''; }, vai: scomponi, cursori: q.I.length && q.u0 ? [{ nome: 'u lungo U ∩ W', colore: ORO, min: -4, max: 4, passo: 0.5, val: function (x) { return x.r; }, metti: function (x, y) { x.r = y; x.g = 1; } }] : [] };
  },
  parti: function (q, w, Z) { if (q.tema === 'inter') percorri(q, Z); else if (q.tema === 'somma') riempi(q, Z); else scomponi(q, Z); },
  ferma: function (q) { q.giro = false; q.ab = q.ab.map(function (x) { return Math.round(x * 2) / 2; }); q.K = esatti(q.ab); q.a = q.a.map(function (x) { return Math.round(x * 2) / 2; }); q.b = q.b.map(function (x) { return Math.round(x * 2) / 2; }); q.r = Math.round(q.r * 2) / 2; q.g = 1; },
  pannelli: function (Z) {
   var st = Z.st, P = [], R = [L.gruppo('', [Z.dove(), Z.menuEsempi(), campo('U', Z), campo('W', Z), L.interruttore({ nome: 'Trascina i generatori di U e W', val: st.sposta, onch: function (x) { st.sposta = x; Z.libera(); } }).el])]; F.vv = null;
   if (st.tema === 'diretta') P.push(campoV(Z)); if (st.tema === 'somma') P.push(L.gruppo('Scegli u e w', cursoriUW(quadro(st.d[st.n], { tema: 'somma' })).map(function (k) { var u = L.cursore({ nome: k.nome, min: k.min, max: k.max, passo: k.passo, val: 1, testo: mezzi, onch: function (x) { var q = st.q; Z.ferma(); if (q.f < 1) q.f = 1; k.metti(q, x); Z.agg(); } }); u.el.querySelector('label').style.color = k.colore; return u.el; }))); R.push(Z.sezioneTema(P)); return R;
  },
  campi: function (Z) { F.vv = null; return [Z.dove(), Z.menuEsempi(), campo('U', Z), campo('W', Z)]; },
  scritte: function (q) {
   var n = q.n, A, R = [[UU, T.nome(q.U.base, n)], [WW, T.nome(q.W.base, n)]]; if (q.tema === 'inter') R.push(['U ∩ W', T.nome(q.I, n)]); if (q.tema === 'inter' && q.I.length === 1 && T.nome(q.I, n).indexOf('generata') < 0) R.push(['generatore di U ∩ W', fvh(q.I[0])]); if (q.tema === 'somma') R.push(['U + W', T.nome(q.S, n)], ['pivot', T.quanti(q.S.length, q.U.B.length + q.W.B.length)]);
   if (q.tema === 'diretta') { A = parti(q); R.push(['U ∩ W', T.nome(q.I, n)], ['somma diretta?', q.I.length ? 'no' : 'sì'], ['u', A ? (A.uE ? fvh(A.uE) : '…') : 'non c’è'], ['w = v − u', A ? (A.wE ? fvh(A.wE) : '…') : 'non c’è']); } return B.dati(R);
  },
  sfide: SFIDE.map(function (s) { return unisci(unisci({}, s), { mostra: function (q, Z) { s.va(q, Z); if (q.mano) { q.mano.forEach(function (m) { cambia(m[0], q[m[0]].gen, Z); }); Z.agg(); } }, campi: function (Z) { var m = s.vedi.mano; F.v = null; if (!m) return []; F.v = m.map(function (x) { return { l: x[0], j: x[1], f: B.vettore({ nome: nn(x[0], x[1]), colore: x[0] === 'U' ? CU : CW, val: Z.st.q[x[0]].gen[x[1]], onch: function (y) { var Y = Z.st.q[x[0]].gen.slice(); Y[x[1]] = y; cambia(x[0], Y, Z); Z.allarga(); } }) }; }); return [L.gruppo('Con i numeri', F.v.map(function (x) { return x.f.el; }))]; } }); }),
  vinta: function (q) { q.cop = q.tema === 'somma' && !q.meta ? { p: 1 } : {}; q.f = 1; }
 });
 function percorri(q, Z) { var P = tappe(q, Z.ora().E), D = q.I[0] && T.inSpan(q.U.B, q.I[0]).k; q.K = null; Z.corri(P.map(function (p) { return { dur: p.dur, prima: function (x) { x.giro = !!p.giro; x.K = null; }, fa: function (f, x) { x.ab = p.ab(f); } }; }), function (x) { x.giro = false; x.K = D || esatti(x.ab.map(function () { return 0; })); x.ab = num(x.K); }); }
 function riempi(q, Z) { if (!q.piu) { q.f = 1; Z.agg(); return; } var a = q.f >= 1 ? 0 : q.f; Z.corri([{ dur: Math.max(0.4, 3 * (1 - a)), fa: function (f, x) { x.f = a + (1 - a) * f; } }], function (x) { x.f = 1; }); }
 function scomponi(q, Z) { if (!q.u0) { q.g = 1; Z.agg(); return; } var P = [{ dur: 2.2, prima: function (x) { x.r = 0; x.g = 0; }, fa: function (f, x) { x.g = f; } }]; if (q.I.length) P.push({ dur: 3.4, fa: function (f, x) { x.r = 2 * Math.sin(2 * Math.PI * f); } }); Z.corri(P, function (x) { x.g = 1; x.r = 0; }); }
}

g.ALGLAB = g.ALGLAB || {};
g.ALGLAB.somma = { mount: mount, _core: { sotto: sotto, ESEMPI: ESEMPI, ESERCIZI: ESERCIZI, esercizio: esercizio, esempio: esempio, quadro: quadro, aggiorna: aggiorna, parti: parti, primo: primo, figura: figura, legenda: legenda, titolo: titolo, descrivi: descrivi, grandezza: grandezza, guarda: guarda, tappe: tappe, onda: onda, ricetta: ricetta, CALC: CALC, TIPI: TIPI, domanda: domanda, coppiaDi: coppiaDi, SFIDE: SFIDE, TEMI: TEMI } };
if (typeof module !== 'undefined') module.exports = g.ALGLAB.somma;
})(typeof window !== 'undefined' ? window : globalThis);
