/* AlgSotto: i sottospazi di Rⁿ generati da vettori o dati da equazioni, con numeri esatti (AlgCore) e i disegni per AlgPiano e AlgSpazio.
 *   base(vs) → vettori indipendenti "puliti";  equazioni(B, n) → coefficienti delle equazioni … = 0;  daEquazioni(E, n) → base
 *   nome(B, n) → "la retta y = 2x", "il piano x + y − z = 0", "tutto R³", "solo l’origine";  scriviEq(B, n) → ["x + y − z = 0"]
 *   con('a', nome) → "alla retta y = 2x", "a tutto R³"
 *   leggi(testo, B, n) → {ok} o {msg}: capisce equazioni, nomi (asse z, piano xy, R³, {0}) e generatori ⟨(1, 2, 3)⟩
 *   comb(vs, k), relazioni(vs), inSpan(vs, w), superflui(vs), scriviComb(k, nomi)
 *   gauss(M, k, {ridotta}) → {passi: [{mv, M, multiplo}], M, piv}   le prime k colonne hanno i pivot, le altre seguono
 *   conXYZ(vs, n), unisci(M, k)   matrice [v₁ … v_k | x, y, z] con l'ultima colonna in lettere, per trovare le equazioni di uno span
 *   tabella(vs, n, che, w), sistema(E, n), stato(t, R, mosse)   matrici degli esercizi guidati, con le mosse già divise fra scalini e ridotta
 *   disegna(B, n, o), cresce(B, v, t, n, o)   origine, retta, piano o tutto lo spazio; lo span che si allarga quando si aggiunge v (t da 0 a 1)
 * Provato in tests/sottospazi_algebra_test.js. */
(function (g) {
'use strict';
var nodo = typeof require !== 'undefined', C = g.AlgCore || (nodo ? require('./esatto.js') : null), S3 = g.AlgSpazio || (nodo ? require('./spazio.js') : null), B = g.AlgBanco || (nodo ? require('./banco.js') : null), m = g.AlgMappe || (nodo ? require('./mappe.js') : null), Q = g.AlgRighe || (nodo ? require('./righe.js') : null);
var XYZ = ['x', 'y', 'z'], PED = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', ORO = '#ffd24a', VERDE = '#5fdca0';
function seq(n) { var a = [], i; for (i = 0; i < n; i++) a.push(i); return a; }
function num(v) { return v.map(C.toNum); }
function ped(i) { return String(i).split('').map(function (c) { return PED[+c]; }).join(''); }
function rn(n) { return 'R' + SUP[n]; }
function nomi(k, l) { return seq(k).map(function (i) { return (l || 'v') + ped(i + 1); }); }
function unita(n) { return seq(n).map(function (i) { return C.V(seq(n).map(function (j) { return i === j ? 1 : 0; })); }); }
function elenco(a, e) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + (e || 'e') + ' ' + a[a.length - 1]; }

/* ---------------------------------------------------------------- sottospazi */
function base(vs) { var N = vs.filter(function (v) { return !C.isNull(v); }), R; if (!N.length) return []; R = C.rref(N); return R.R.slice(0, R.rank).map(C.primitivo); }
function equazioni(U, n) { return U.length ? C.nucleo(U).map(C.primitivo) : unita(n); }
function daEquazioni(E, n) { return E.length ? base(C.nucleo(E)) : unita(n); }
function dentro(U, w) { return C.isNull(w) || U.length > 0 && C.rank(U.concat([w])) === U.length; }
function uguali(U, W) { return U.length === W.length && W.every(function (w) { return dentro(U, w); }); }
function somma(U, W) { return base(U.concat(W)); }
function interseca(U, W, n) { return daEquazioni(equazioni(U, n).concat(equazioni(W, n)), n); }
/* equazione con i nomi giusti: x, y, z oppure x₁, x₂… */
function lettere(n) { return n <= 3 ? XYZ.slice(0, n) : nomi(n, 'x'); }
function eq(a, L) { return B.comb(a.map(function (x, i) { return [x, (L || lettere(a.length))[i]]; })) + ' = 0'; }
function scriviEq(U, n) { return equazioni(U, n).map(function (a) { return eq(a); }); }
function nome(U, n) {
 if (!U.length) return 'solo l’origine'; if (U.length === n) return 'tutto ' + rn(n); if (n <= 3) return m.sotto(U.map(m.V), n);
 return U.length === 1 ? 'la retta generata da ' + B.fv(U[0]) : 'il sottospazio generato da ' + elenco(U.map(B.fv));
}
/* il nome dopo una preposizione: con('a', 'la retta y = 2x') → "alla retta y = 2x", con('a', 'tutto R³') → "a tutto R³" */
var PREP = { a: ['alla ', 'al ', 'all’'], di: ['della ', 'del ', 'dell’'], su: ['sulla ', 'sul ', 'sull’'] };
function con(p, s) { var q = PREP[p]; return s === 'solo l’origine' ? q[0] + 'sola origine' : /^la /.test(s) ? q[0] + s.slice(3) : /^il /.test(s) ? q[1] + s.slice(3) : /^l’/.test(s) ? q[2] + s.slice(2) : p + ' ' + s; }
/* che cos'è, senza dire quale */
var TIPI = { 2: ['solo l’origine', 'una retta per l’origine', 'tutto R²'], 3: ['solo l’origine', 'una retta per l’origine', 'un piano per l’origine', 'tutto R³'] };
/* testo → {base, eq: le equazioni scritte | gen: i generatori scritti (un nome come "asse z" non ha né eq né gen)}, {msg} o null se non si capisce */
function leggiSotto(t, n) {
 var s = String(t).trim().toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, ' '), nudo = s.replace(/^(solo |tutto |tutta |la |il |lo |l['’]|una |un )+/g, '').trim(), V0, E = [], i;
 if (/^(origine|0|\{ ?0 ?\}|vettore nullo|zero)$/.test(nudo)) return { base: [] };
 if (new RegExp('^r ?\\^? ?(' + n + '|' + SUP[n] + ')$').test(nudo) || nudo === (n === 2 ? 'piano' : 'spazio')) return { base: unita(n) };
 if ((V0 = /^(?:retta )?asse (?:delle )?([xyz])$/.exec(nudo)) && XYZ.indexOf(V0[1]) < n) return { base: [unita(n)[XYZ.indexOf(V0[1])]] };
 if (n === 3 && (V0 = /^piano ([xyz])([xyz])$/.exec(nudo)) && V0[1] !== V0[2]) return { base: [unita(3)[XYZ.indexOf(V0[1])], unita(3)[XYZ.indexOf(V0[2])]] };
 if (s.indexOf('=') >= 0) {
  s = s.replace(/^(la |il )?(retta|bisettrice|piano)( di equazion[ei])?/, ''); var P = s.split(/[;\n{}]| e |,(?=[^=]*=)/).map(function (x) { return x.trim(); }).filter(Boolean);
  for (i = 0; i < P.length; i++) {
   var L = P[i].split('='), j; if (L.length < 2) return null;
   for (j = 1; j < L.length; j++) { var p = C.parsePiano(L[j - 1] + '=' + L[j]); if (!p || n === 2 && !C.isZ(p.n[2])) return null; if (!C.isZ(p.d)) return { msg: 'Un sottospazio passa per l’origine: nell’equazione il termine noto è 0.' }; E.push(p.n.slice(0, n)); }
  }
  return { base: daEquazioni(E, n), eq: E };
 }
 var G = s.match(/\([^()]*\)/g) || (n > 1 && /^[-\d\s,./]+$/.test(s) ? [s] : null); if (!G) return null; G = G.map(function (x) { return C.parseVettore(x, n); }); return G.some(function (x) { return !x; }) ? null : { base: base(G), gen: G };
}
var ESEMPIO = { 2: 'y = 2x, asse x, R², {0}', 3: 'x + 2y − z = 0, asse z, ⟨(1, 2, 0)⟩, R³, {0}' };
/* corregge un sottospazio scritto dallo studente */
function leggi(t, U, n) { var q = leggiSotto(t, n); return !q ? { msg: 'Scrivilo con un’equazione, un nome o un generatore: ' + ESEMPIO[n] + '.' } : q.msg ? q : { ok: uguali(q.base, U), letto: q.base }; }

/* ---------------------------------------------------------------- combinazioni */
function comb(vs, k) { var s = vs[0].map(function () { return C.ZERO; }); vs.forEach(function (v, i) { s = C.vadd(s, C.vscale(k[i], v)); }); return s; }
/* coefficienti delle relazioni λ₁v₁ + … = 0: una per ogni colonna senza pivot */
function relazioni(vs) { return vs.length ? C.nucleo(C.trasposta(vs)).map(C.primitivo) : []; }
function scriviComb(k, n) { n = n || nomi(k.length); return B.comb(k.map(function (x, i) { return [x, n[i]]; })); }
/* w ∈ ⟨vs⟩? {dentro, k: coefficienti (una scelta), unico} */
function inSpan(vs, w) { if (!vs.length) return { dentro: C.isNull(w), k: [], unico: true }; var s = C.risolvi(C.trasposta(vs), w); return s.tipo === 'nessuna' ? { dentro: false } : { dentro: true, k: s.x0, unico: s.tipo === 'unica' }; }
/* superflui[i]: vᵢ è combinazione degli altri, quindi si può togliere senza cambiare lo span */
function superflui(vs) { var r = base(vs).length; return vs.map(function (v, i) { return base(vs.filter(function (w, j) { return j !== i; })).length === r; }); }
/* punto di ⟨vs⟩ più vicino a w (proiezione ortogonale) e i suoi coefficienti */
function vicino(vs, w) {
 var U = seq(vs.length).filter(function (i) { return base(vs.slice(0, i + 1)).length > base(vs.slice(0, i)).length; }), k = vs.map(function () { return C.ZERO; }); if (!U.length) return { k: k, p: w.map(function () { return C.ZERO; }) };
 var G = U.map(function (i) { return U.map(function (j) { return C.dot(vs[i], vs[j]); }); }), s = C.risolvi(G, U.map(function (i) { return C.dot(vs[i], w); })); U.forEach(function (i, a) { k[i] = s.x0[a]; }); return { k: k, p: comb(vs, k) };
}

/* ---------------------------------------------------------------- Gauss */
function applica(M, mv) {
 return M.map(function (r, i) {
  if (mv.op === 'scambia') return i === mv.i ? M[mv.j] : i === mv.j ? M[mv.i] : r; if (i !== mv.i) return r;
  return r.map(function (x, c) { return mv.op === 'scala' ? C.mul(mv.k, x) : C.add(x, C.mul(mv.k, M[mv.j][c])); });
 });
}
/* ordine degli appunti: scalini dall'alto in basso e, con ridotta, pivot a 1 e zeri sopra, dal basso in alto. Se il primo numero utile non è ±1 e più sotto ce n'è uno, si scambia: niente frazioni inutili */
function gauss(M, k, o) {
 var P = [], passi = [], r = 0, c, i, n = M.length; o = o || {};
 function fai(mv) { passi.push({ mv: mv, multiplo: mv.op === 'somma' ? M[mv.j].map(function (x) { return C.mul(mv.k, x); }) : null, M: M = applica(M, mv) }); }
 for (c = 0; c < k && r < n; c++) {
  var p = -1, q = -1; for (i = r; i < n; i++) if (!C.isZ(M[i][c])) { if (p < 0) p = i; if (q < 0 && C.eq(C.abs(M[i][c]), 1)) q = i; } if (p < 0) continue; if (q >= 0) p = q;
  if (p !== r) fai({ op: 'scambia', i: r, j: p }); for (i = r + 1; i < n; i++) if (!C.isZ(M[i][c])) fai({ op: 'somma', i: i, j: r, k: C.neg(C.div(M[i][c], M[r][c])) }); P.push(c); r++;
 }
 var giu = passi.length;
 if (o.ridotta) for (r = P.length - 1; r >= 0; r--) { c = P[r]; if (!C.eq(M[r][c], 1)) fai({ op: 'scala', i: r, k: C.div(1, M[r][c]) }); for (i = r - 1; i >= 0; i--) if (!C.isZ(M[i][c])) fai({ op: 'somma', i: i, j: r, k: C.neg(M[i][c]) }); }
 return { passi: passi, M: M, piv: P, giu: giu };
}
/* righe [v₁ᵢ … v_kᵢ | i-esima coordinata in lettere] */
function conXYZ(vs, n) { var I = unita(n); return seq(n).map(function (i) { return vs.map(function (v) { return v[i]; }).concat(I[i]); }); }
/* le colonne da k in poi diventano una sola casella in lettere */
function insieme(M, k) { return M.map(function (r) { return r.slice(0, k).concat([{ lin: r.slice(k) }]); }); }
/* i passi di gauss con la colonna in lettere, pronti per AlgRighe */
function passiXYZ(P, k) { return P.map(function (p) { return { mv: p.mv, M: insieme(p.M, k), multiplo: p.multiplo ? insieme([p.multiplo], k)[0] : null }; }); }
/* forma lineare in lettere, con le frazioni in colonna; L = altri nomi al posto di x, y, z */
function linH(a, H, L) { return m.lin(m.V(a), L || lettere(a.length), null, H !== false); }
/* casella di una matrice: un numero, una forma lineare {lin} o una scritta già pronta */
function casella(x, L) { return typeof x === 'string' ? x : x.lin ? linH(x.lin, true, L) : B.fraz(x); }
/* equazioni lette dalle righe senza pivot, con coefficienti interi */
function condizioni(M, k) { return M.filter(function (r) { return r.slice(0, k).every(C.isZ); }).map(function (r) { return C.primitivo(r.slice(k)); }); }

/* ---------------------------------------------------------------- passaggi scritti, per le ricette dei laboratori */
/* matrice e sue mosse pronte per AlgRighe.guida: {da, k, nomi, barra, piv, giu: mosse fino a scalini, su: mosse fino alla ridotta, scalini, ridotta, eq: condizioni sulle lettere} */
function tabella0(M, k, xyz, a) {
 var Z = gauss(M, k, { ridotta: true }), P = xyz ? passiXYZ(Z.passi, k) : Z.passi, t = { da: xyz ? insieme(M, k) : M, k: k, nomi: a.nomi, barra: a.barra, piv: Z.piv, giu: P.slice(0, Z.giu), su: P.slice(Z.giu) };
 t.scalini = t.giu.length ? t.giu[t.giu.length - 1].M : t.da; t.ridotta = P.length ? P[P.length - 1].M : t.da; t.eq = xyz ? condizioni(Z.giu ? Z.passi[Z.giu - 1].M : M, k) : null; return t;
}
/* i vettori X in colonna: che = 'xyz' (lettere a destra, per le equazioni dello span), 'w' (w a destra), '0' (sistema omogeneo); nm = nomi delle colonne */
function tabella(X, n, che, w, nm) { var k = X.length; return tabella0(che === 'xyz' ? conXYZ(X, n) : seq(n).map(function (i) { return X.map(function (v) { return v[i]; }).concat(che === 'w' ? [w[i]] : []); }), k, che === 'xyz', { nomi: nm || nomi(k), barra: che === '0' ? undefined : k }); }
/* equazioni omogenee in riga, una colonna per incognita */
function sistema(E, n) { return tabella0(E, n, false, { nomi: lettere(n) }); }
/* quello che si vede alla fine di un passo: righe R, dopo le mosse date */
function stato(t, R, mosse) { return { R: R, k: t.k, nomi: t.nomi, barra: t.barra, passi: mosse || [], da: mosse && mosse.length ? (mosse === t.su ? t.scalini : t.da) : R }; }
function scriviMosse(P) { return P.length ? P.map(function (p) { return Q.scriviMossa(p.mv); }).join(', ') : 'È già a scalini: nessuna mossa.'; }
/* risposta da scrivere in un passo: che sottospazio è? */
function chiedi(U, n, etichetta) { return { forma: 'testo', uguale: false, etichetta: etichetta + ':', esempio: n === 2 ? 'y = 2x, oppure R²' : 'x + 2y − z = 0', aiuto: 'ricontrolla la riga senza pivot, oppure premi Avanti.', att: function (t) { return leggi(t, U, n); } }; }
function quanti(p, k) { return (p === 1 ? '1 pivot' : p + ' pivot') + ' su ' + (k === 1 ? '1 colonna' : k + ' colonne'); }

/* ---------------------------------------------------------------- disegni */
var K = S3, som = K.som, per = K.per, sca = K.sca, vet = K.vet, lun = K.lun, ver = K.ver;
function dot(a, b) { return a.reduce(function (s, x, i) { return s + x * b[i]; }, 0); }
/* poligono convesso dalla parte n·p ≤ d, in 2 o 3 coordinate */
function ritaglia(v, n, d) {
 var o = [], i; for (i = 0; i < v.length; i++) { var a = v[i], b = v[(i + 1) % v.length], x = dot(n, a) - d, y = dot(n, b) - d; if (x <= 1e-9) o.push(a); if (x < -1e-9 && y > 1e-9 || x > 1e-9 && y < -1e-9) o.push(a.map(function (z, j) { return z + (b[j] - z) * x / (x - y); })); }
 return o.length > 2 ? o : [];
}
/* facce del cubo [−E, E]³ */
function cubo(E) { var F = []; [0, 1, 2].forEach(function (i) { [-E, E].forEach(function (x) { F.push([[-E, -E], [E, -E], [E, E], [-E, E]].map(function (q) { var p = [0, 0, 0]; p[i] = x; p[(i + 1) % 3] = q[0]; p[(i + 2) % 3] = q[1]; return p; })); }); }); return F; }
/* parte del piano n·p = d dentro il cubo */
function sezione(n, d, E) {
 var T = S3._core.telaio(n, d, [0, 0, 0]), r = 3 * E, v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (s) { return som(T.c, som(per(T.h, s[0] * r), per(T.g, s[1] * r))); });
 [0, 1, 2].forEach(function (i) { [1, -1].forEach(function (s) { var a = [0, 0, 0]; a[i] = s; if (v.length) v = ritaglia(v, a, E); }); }); return v;
}
/* la lastra quadrata con cui AlgSpazio disegna un piano per l'origine */
function lastra(n, r) { var T = S3._core.telaio(n, 0, [0, 0, 0]); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (s) { return som(per(T.h, s[0] * r), per(T.g, s[1] * r)); }); }
var LATO = 0.88; // mezzo lato della lastra, in parti di E
/* o = {E, R: rettangolo visibile del piano, c, s: nome, alfa, sp, tr, r, forte} */
function disegna(U, n, o) {
 var c = o.c || VERDE, F = U.map(num), z = seq(n).map(function () { return 0; });
 if (!U.length) return [{ t: 'punto', p: z, c: c, s: o.s, r: o.r || 7, forte: o.forte !== false }];
 if (U.length === 1) return [{ t: 'retta', p: z, v: F[0], c: c, s: o.s, sp: o.sp || 3.4, tr: o.tr, alfa: n === 2 ? o.alfaR : undefined }];
 if (n === 2) return [{ t: 'tutto', c: c, alfa: o.alfa || 0.15 }];
 if (U.length === 2) return [{ t: 'piano', n: vet(F[0], F[1]), d: 0, centro: z, r: o.E * LATO, c: c, s: o.s, alfa: o.alfa || 0.26 }];
 return pieno(o.E, c);
}
function pieno(E, c) { return cubo(E * LATO).map(function (v) { return { t: 'poligono', v: v, c: c, alfa: 0.07 }; }); }
/* ⟨U⟩ che diventa ⟨U, v⟩: prima solo i multipli piccoli di v, poi tutti. U = base di prima; se v è già dentro non cambia niente. L'elenco ha s = fin dove si è arrivati (±s·v); o.base: false = non ridisegna ⟨U⟩ */
function cresce(U, v, t, n, o) {
 var r = U.length, c = o.c || VERDE, E = o.E, F = num(v), O, s, w, P, d, k; if (dentro(U, v) || t <= 0) return disegna(U, n, o); if (t >= 1) return disegna(base(U.concat([v])), n, o);
 if (!r) { s = t * 1.7 * E / lun3(F); return [{ t: 'segmento', a: F.map(function (x) { return -x * s; }), b: F.map(function (x) { return x * s; }), c: c, sp: o.sp || 3.4 }]; }
 if (r === 1) {
  d = num(U[0]); if (n === 2) { w = [-d[1], d[0]]; var R = o.R || [-2 * E, -E, 2 * E, E]; P = [[R[0], R[1]], [R[2], R[1]], [R[2], R[3]], [R[0], R[3]]]; } else { w = vet(vet(d, F), d); P = lastra(vet(d, F), E * LATO); }
  k = dot(w, F); s = t * Math.max.apply(null, P.map(function (p) { return Math.abs(dot(w, p) / k); })); P = ritaglia(ritaglia(P, w, Math.abs(s * k)), w.map(function (x) { return -x; }), Math.abs(s * k));
  O = o.base === false ? [] : disegna(U, n, { E: E, c: c, sp: 2.6 }); O.s = s; if (P.length) O.push({ t: 'poligono', v: P, c: c, alfa: n === 2 ? 0.15 : 0.26, bordo: n === 3 });
  [s, -s].forEach(function (x) { var L = P.filter(function (p) { return Math.abs(dot(w, p) - x * k) < 1e-6 * (1 + Math.abs(x * k)); }); if (L.length > 1) O.push({ t: 'segmento', a: L[0], b: L[L.length - 1], c: ORO, sp: 2.6 }); }); return O;
 }
 w = vet(num(U[0]), num(U[1])); k = dot(w, F); var Q = cubo(E * LATO); s = t * Math.max.apply(null, [].concat.apply([], Q).map(function (p) { return Math.abs(dot(w, p) / k); })); O = o.base === false ? [] : disegna(U, n, { E: E, c: c, alfa: 0.2 }); O.s = s;
 [s, -s].forEach(function (x) { var f = sezione(w, x * k, E * LATO); if (f.length) O.push({ t: 'poligono', v: f, c: ORO, alfa: 0.13 }); });
 Q.forEach(function (f) { f = ritaglia(f, w, Math.abs(s * k)); if (f.length) f = ritaglia(f, per(w, -1), Math.abs(s * k)); if (f.length) O.push({ t: 'poligono', v: f, c: c, alfa: 0.07 }); }); return O;
}
function lun3(a) { return Math.sqrt(dot(a, a)); }
/* combinazioni a coefficienti interi che cadono nella figura (al massimo due direzioni) */
function reticolo(vs, E) {
 var I = seq(vs.length).filter(function (i) { return base(vs.slice(0, i + 1)).length > base(vs.slice(0, i)).length; }).slice(0, 2).map(function (i) { return num(vs[i]); }), P = [], N0, i, j; if (!I.length) return P;
 N0 = Math.min(12, Math.ceil(4 * E / Math.min.apply(null, I.map(lun3)))); for (i = -N0; i <= N0; i++) for (j = I[1] ? -N0 : 0; j <= (I[1] ? N0 : 0); j++) { var p = I[0].map(function (x, h) { return i * x + (I[1] ? j * I[1][h] : 0); }); if (p.every(function (x) { return Math.abs(x) <= E * 0.95; })) P.push(p); } return P;
}
/* λ₁v₁ + λ₂v₂ + …, un pezzo dopo l'altro: [{a: partenza, v, b: arrivo}] (coefficienti in numeri) */
function percorso(vs, k) { var a = vs[0].map(function () { return 0; }); return vs.map(function (v, i) { var p = num(v).map(function (x) { return x * k[i]; }), t = { a: a, v: p }; a = a.map(function (x, j) { return x + p[j]; }); t.b = a; return t; }); }

g.AlgSotto = { seq: seq, num: num, ped: ped, rn: rn, nomi: nomi, unita: unita, elenco: elenco, lettere: lettere, base: base, equazioni: equazioni, daEquazioni: daEquazioni, dentro: dentro, uguali: uguali, somma: somma, interseca: interseca, eq: eq, scriviEq: scriviEq, nome: nome, con: con, TIPI: TIPI, leggi: leggi, leggiSotto: leggiSotto, ESEMPIO: ESEMPIO,
 comb: comb, relazioni: relazioni, scriviComb: scriviComb, inSpan: inSpan, superflui: superflui, vicino: vicino, applica: applica, gauss: gauss, conXYZ: conXYZ, insieme: insieme, passiXYZ: passiXYZ, linH: linH, casella: casella, condizioni: condizioni,
 tabella: tabella, sistema: sistema, stato: stato, scriviMosse: scriviMosse, chiedi: chiedi, quanti: quanti,
 disegna: disegna, cresce: cresce, reticolo: reticolo, percorso: percorso, LATO: LATO, _core: { ritaglia: ritaglia, cubo: cubo, sezione: sezione, lastra: lastra } };
if (typeof module !== 'undefined') module.exports = g.AlgSotto;
})(typeof window !== 'undefined' ? window : globalThis);
