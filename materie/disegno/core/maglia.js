/* Disegno tecnico · pezzi in 3D fluidi (DisMaglia): dal solido esatto di DisSolidi a facce fatte di poligoni, una volta sola per pezzo; poi ogni
 * figura si dipinge in pochi millisecondi con una memoria delle profondità (z-buffer), senza WebGL e senza librerie.
 *
 * Come nascono le facce:
 *  1. ogni superficie si divide in celle nei suoi parametri (u, v): piano → due coordinate; cilindro e cono → angolo e altezza; sfera → longitudine
 *     e latitudine;
 *  2. un'altra superficie può attraversare una cella solo se passa dal centro a meno del raggio della cella (le distanze hanno pendenza 1): così non
 *     si salta niente, neanche un dettaglio piccolo; se la attraversa, la cella si taglia lungo quella superficie. Il taglio è esatto dove la curva è
 *     una retta nei parametri, altrimenti prima si suddivide finché la corda sbaglia meno di un centesimo e mezzo di millimetro;
 *  3. ogni pezzetto si prova appena sopra e appena sotto la superficie: è una faccia se da una parte c'è materiale e dall'altra no.
 * Gli spigoli sono le curve esatte di DisSolidi (intersezioni delle superfici), con la stessa prova dei quattro settori usata per le viste; i contorni
 * apparenti si calcolano a ogni figura. Uno spigolo si vede se nel suo punto non è dipinto niente che gli stia davanti.
 * API: maglia(solido) → { s, P, N, T, facce, spigoli, tondi, box, sup }; corpi(pezzi); sagoma(solido); quadro(w, h); dipingi(Q, corpi, occhio); colora(Q, dati, opz); linee(Q, opz);
 *      veli(Q, dati, elenco) = piani (o sfere) trasparenti che entrano nel pezzo; vetro(Q, dati, Q2, a) = quello che sta davanti in Q2 si vede in trasparenza; mappa(Q) → quale corpo si vede in ogni punto; risalta(Q, dati, mappa, accesi, opz) mette in risalto alcuni corpi.
 * Prove: tests/maglia_disegno_test.js (confronto con il raggio esatto, punto per punto). */
(function (g) {
'use strict';
var S = g.DisSolidi || (typeof require !== 'undefined' ? require('./solidi.js') : null), V = S._vec, G = S._geo, dot = V.dot, PI = Math.PI;
var EPS = 1e-3, CORDA = 0.015, LMIN = 0.2;

/* distanza con segno dalla superficie (pendenza al massimo 1) */
function dist(T, X) {
 if (T.t === 'P') return T.n[0] * X[0] + T.n[1] * X[1] + T.n[2] * X[2] - T.d;
 var x = X[0] - T.c[0], y = X[1] - T.c[1], z = X[2] - T.c[2], w = x * x + y * y + z * z; if (T.t === 'S') return Math.sqrt(w) - T.r;
 var h = x * T.a[0] + y * T.a[1] + z * T.a[2], ro = Math.sqrt(Math.max(0, w - h * h)); return T.t === 'C' ? ro - T.r : (ro - T.k * Math.abs(h)) / Math.sqrt(1 + T.k * T.k);
}
function sullAsse(T, c, a) { var w = V.sub(c, T.c), h = dot(w, a); return V.len(V.mad(w, -h, a)) < 1e-9; }
function parall(a, b) { return Math.abs(Math.abs(dot(a, b)) - 1) < 1e-12; }
/* la curva F ∩ T è una retta nei parametri (u, v) di F? */
function dritta(F, T, a) {
 if (F.t === 'P') return T.t === 'P';
 if (T.t === 'P') { var ca = Math.abs(dot(T.n, a)); if (Math.abs(ca - 1) < 1e-12) return true; return F.t === 'C' ? ca < 1e-12 : F.t === 'K' && Math.abs(dot(T.n, F.c) - T.d) < 1e-9; }
 if (T.t === 'S') return sullAsse(F, T.c, a);
 return parall(T.a, a) && (F.t === 'C' && T.t === 'C' || sullAsse(T, F.c, a));
}
/* parametri di una superficie: { p(u, v) → punto, dom: [[u0, u1, v0, v1], ...] celle di partenza, a: asse dei parametri } */
function carta(F, sup, box) {
 var A = [], i, e, O, lo = [Infinity, Infinity], hi = [-Infinity, -Infinity], a, dom = [];
 for (i = 0; i < 8; i++) A.push([box[i & 1][0], box[i >> 1 & 1][1], box[i >> 2 & 1][2]]);
 if (F.t === 'P') {
  e = V.base(F.n); O = V.mul(F.d, F.n); A.forEach(function (X) { [0, 1].forEach(function (j) { var t = dot(X, e[j]); lo[j] = Math.min(lo[j], t); hi[j] = Math.max(hi[j], t); }); });
  return { p: function (u, v) { return [O[0] + u * e[0][0] + v * e[1][0], O[1] + u * e[0][1] + v * e[1][1], O[2] + u * e[0][2] + v * e[1][2]]; }, dom: [[lo[0], hi[0], lo[1], hi[1]]], a: F.n };
 }
 var r, n, vv;
 if (F.t === 'S') { // asse dei parametri: quello che rende dritti più tagli
  a = [0, 0, 1]; var best = -1; sup.map(function (T) { return T === F ? null : T.t === 'P' ? T.n : T.t !== 'S' && sullAsse(T, F.c, T.a) ? T.a : null; }).concat([a]).forEach(function (q) { if (!q) return; var m = 0; sup.forEach(function (T) { if (T !== F && dritta(F, T, q)) m++; }); if (m > best) { best = m; a = q; } });
  r = F.r; vv = [-PI / 2, PI / 2];
 } else {
  a = F.a; var h0 = Infinity, h1 = -Infinity; A.forEach(function (X) { var h = dot(V.sub(X, F.c), a); h0 = Math.min(h0, h); h1 = Math.max(h1, h); });
  if (F.t === 'C') { r = F.r; vv = [h0, h1]; } else { r = F.k * Math.max(Math.abs(h0), Math.abs(h1)); vv = h0 < -1e-9 && h1 > 1e-9 ? [h0, 0, h1] : [h0, h1]; }
 }
 e = V.base(a); n = Math.max(48, Math.min(144, Math.ceil(2 * PI / (2 * Math.sqrt(2 * CORDA / r)))));
 var nv = F.t === 'S' ? Math.ceil(n / 2) : 1;
 for (i = 0; i < n; i++) for (var j = 0; j + 1 < vv.length; j++) for (var m = 0; m < nv; m++) dom.push([2 * PI * i / n, 2 * PI * (i + 1) / n, vv[j] + (vv[j + 1] - vv[j]) * m / nv, vv[j] + (vv[j + 1] - vv[j]) * (m + 1) / nv]);
 return { a: a, dom: dom, p: function (u, v) {
  var c = Math.cos(u), s = Math.sin(u), q = F.t === 'C' ? F.r : F.t === 'K' ? Math.abs(v) * F.k : F.r * Math.cos(v), h = F.t === 'S' ? F.r * Math.sin(v) : v;
  return [F.c[0] + h * a[0] + q * (c * e[0][0] + s * e[1][0]), F.c[1] + h * a[1] + q * (c * e[0][1] + s * e[1][1]), F.c[2] + h * a[2] + q * (c * e[0][2] + s * e[1][2])];
 } };
}
/* lato pieno in X: 1 = materiale sotto (normale uscente = quella della superficie), −1 = materiale sopra, 0 = non è una faccia */
function lato(s, F, X) { var n = G.normale(F, X); if (!n) return 0; var p = s.dentro(V.mad(X, EPS, n)), m = s.dentro(V.mad(X, -EPS, n)); return p === m ? 0 : m ? 1 : -1; }

var memo = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
/* maglia di un solido, calcolata una volta; un pezzo spostato (solido.orig = { s, d }) riusa quella del pezzo di partenza */
function maglia(s) {
 var M = memo && memo.get(s); if (M) return M;
 M = costruisci(s); if (memo) memo.set(s, M); return M;
}
function costruisci(s) {
 var sup = S.superfici(s), box = s.box, P = [], N = [], T = [], FT = [], facce = [], chiave = {};
 function faccia(i, b) { var k = i + '/' + b; if (chiave[k] === undefined) { chiave[k] = facce.length; facce.push({ S: sup[i], verso: b, i: i }); } return chiave[k]; }
 var suoi = sup.map(function () { return []; }); (s.prim || [s]).forEach(function (p) { p.sup.forEach(function (q) { var i = sup.findIndex(function (T) { return G.stessa(T, q); }); if (i >= 0 && suoi[i].indexOf(p.box) < 0) suoi[i].push(p.box); }); });
 sup.forEach(function (F, iF) {
  /* una faccia sta solo dove c'è il pezzo semplice a cui appartiene la superficie: fuori dal suo ingombro non si cerca */
  var qui = [0, 1].map(function (k) { return [0, 1, 2].map(function (i) { var v = suoi[iF].map(function (B) { return B[k][i]; }), m = k ? Math.max.apply(null, v) : Math.min.apply(null, v); return k ? Math.min(box[1][i], m) : Math.max(box[0][i], m); }); });
  if ([0, 1, 2].some(function (i) { return qui[0][i] > qui[1][i] + 1e-9; })) return;
  var C = carta(F, sup, qui), altre = []; sup.forEach(function (q) { if (q !== F) altre.push({ T: q, dr: dritta(F, q, C.a), ro: Math.min(F.t === 'P' ? 1e9 : F.r || 1e9, q.t === 'P' ? 1e9 : q.r || 1e9) }); });
  function metti(Q, X, b) { // poligono convesso nei parametri → triangoli a ventaglio, in senso antiorario visti da fuori
   var f = faccia(iF, b), i0 = P.length / 3, m = Q.length, i, nc = null;
   for (i = 0; i < m; i++) { var Y = C.p(Q[i][0], Q[i][1]), n = G.normale(F, Y) || nc || (nc = G.normale(F, X)); P.push(Y[0], Y[1], Y[2]); N.push(b * n[0], b * n[1], b * n[2]); }
   for (i = 1; i + 1 < m; i++) { if (b > 0) T.push(i0, i0 + i, i0 + i + 1); else T.push(i0, i0 + i + 1, i0 + i); FT.push(f); }
  }
  function zero(q, A, B, fa, fb) { // punto del lato AB sulla superficie q (falsa posizione, variante dell'Illinois)
   var a = 0, b = 1, t = 0.5, k = 0, X; for (var i = 0; i < 40; i++) { t = (a * fb - b * fa) / (fb - fa); X = [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]; var f = dist(q, C.p(X[0], X[1])); if (Math.abs(f) < 1e-9 || b - a < 1e-12) break; if (f * fb > 0) { b = t; fb = f; if (k === 1) fa /= 2; k = 1; } else { a = t; fa = f; if (k === -1) fb /= 2; k = -1; } } return X;
  }
  /* taglia il poligono Q lungo q: [Q] se non lo attraversa, due pezzi se lo attraversa una volta, null se il caso è ambiguo */
  function spezza(Q, q) {
   var f = Q.map(function (p) { var d = dist(q, C.p(p[0], p[1])); return Math.abs(d) < 1e-7 ? 0 : d; }), piu = false, men = false, n = Q.length, i, cambi = 0, A = [], B = [];
   f.forEach(function (d) { if (d > 0) piu = true; if (d < 0) men = true; }); if (!piu || !men) return [Q];
   for (i = 0; i < n; i++) {
    var j = (i + 1) % n; if (f[i] >= 0) A.push(Q[i]); if (f[i] <= 0) B.push(Q[i]); if (f[i] === 0) cambi++;
    if (f[i] * f[j] < 0) { var z = zero(q, Q[i], Q[j], f[i], f[j]); A.push(z); B.push(z); cambi++; }
   }
   return cambi > 2 ? null : [A, B].filter(function (x) { return x.length > 2; });
  }
  function area(Q) { var a = 0; for (var i = 0, j = Q.length - 1; i < Q.length; j = i++) a += Q[j][0] * Q[i][1] - Q[i][0] * Q[j][1]; return a / 2; }
  function cella(c, cand, liv) {
   var um = (c[0] + c[1]) / 2, vm = (c[2] + c[3]) / 2, X = C.p(um, vm), Q = [[c[0], c[2]], [c[1], c[2]], [c[1], c[3]], [c[0], c[3]]], A = Q.map(function (p) { return C.p(p[0], p[1]); }), R = 0, K = [], lim = Infinity, i, b;
   A.forEach(function (Y) { R = Math.max(R, V.len(V.sub(Y, X))); }); R = R * 1.02 + 1e-6;
   for (i = 0; i < cand.length; i++) if (Math.abs(dist(cand[i].T, X)) <= R) { K.push(cand[i]); if (!cand[i].dr) { var ro = cand[i].ro; if (F.t === 'K') ro = Math.min(ro, F.k * Math.abs(vm)); if (cand[i].T.t === 'K') { var w = V.sub(X, cand[i].T.c); ro = Math.min(ro, cand[i].T.k * Math.abs(dot(w, cand[i].T.a))); } lim = Math.min(lim, Math.max(0.35, Math.min(4, Math.sqrt(8 * ro * CORDA)))); } }
   if (!K.length) { b = lato(s, F, X); if (b) metti(Q, X, b); return; }
   var du = Math.max(V.len(V.sub(A[1], A[0])), V.len(V.sub(A[2], A[3]))), dv = V.len(V.sub(A[3], A[0]));
   function dividi() { if (du >= dv) { cella([c[0], um, c[2], c[3]], K, liv + 1); cella([um, c[1], c[2], c[3]], K, liv + 1); } else { cella([c[0], c[1], c[2], vm], K, liv + 1); cella([c[0], c[1], vm, c[3]], K, liv + 1); } }
   if (Math.max(du, dv) > lim && liv < 24) { dividi(); return; }
   var L = [Q]; for (i = 0; i < K.length; i++) { var L2 = [], amb = false; L.forEach(function (q) { var z = spezza(q, K[i].T); if (z) L2.push.apply(L2, z); else { amb = true; L2.push(q); } }); if (amb && Math.max(du, dv) > LMIN) { dividi(); return; } L = L2; }
   L.forEach(function (q) { if (Math.abs(area(q)) < 1e-9) return; var mu = 0, mv = 0; q.forEach(function (p) { mu += p[0] / q.length; mv += p[1] / q.length; }); var Y = C.p(mu, mv), z = lato(s, F, Y); if (z) metti(q, Y, z); });
  }
  C.dom.forEach(function (c) { cella(c, altre, 0); });
 });
 function diSup(i) { var o = []; [1, -1].forEach(function (b) { var k = chiave[i + '/' + b]; if (k !== undefined) o.push(k); }); return o; }
 // triangoli raccolti faccia per faccia: facce[f].da … a
 var ord = facce.map(function () { return []; }), T2 = [], P2 = [], N2 = [], nuovo = new Int32Array(P.length / 3).fill(-1); FT.forEach(function (f, t) { ord[f].push(t); });
 ord.forEach(function (L, f) { var q = facce[f]; q.piana = q.S.t === 'P'; q.da = T2.length / 3; q.v0 = P2.length / 3; L.forEach(function (t) { for (var i = 0; i < 3; i++) { var v = T[3 * t + i]; if (nuovo[v] < 0) { nuovo[v] = P2.length / 3; P2.push(P[3 * v], P[3 * v + 1], P[3 * v + 2]); N2.push(N[3 * v], N[3 * v + 1], N[3 * v + 2]); } T2.push(nuovo[v]); } }); q.a = T2.length / 3; q.v1 = P2.length / 3; });
 return { s: s, P: new Float64Array(P2), N: new Float32Array(N2), T: new Int32Array(T2), facce: facce, box: box, sup: sup,
  spigoli: spigoli(s, sup).map(function (q) { return { p: q.p, f: diSup(q.i).concat(diSup(q.j)), S: sup[q.i], T: sup[q.j] }; }), tondi: facce.map(function (f, i) { return i; }).filter(function (i) { return facce[i].S.t !== 'P' && facce[i].verso > 0; }) };
}
/* punti estremi del solido (del pezzo intero, se è tagliato): servono per scegliere l'ingrandimento e non lo fanno saltare quando il taglio si sposta */
function sagoma(s) {
 if (s.orig) return sagoma(s.orig.s).map(function (X) { return V.add(X, s.orig.d); });
 if (s.tipo === 'm' && s.figli) return sagoma(s.figli[0]);
 if (s.tipo === 'u' && s.figli) return [].concat.apply([], s.figli.map(sagoma));
 var o = [], i; if (s.tipo === 'prim' && s.asse) { var e = V.base(s.asse.a); [0, s.asse.h].forEach(function (h) { var c = V.mad(s.asse.c, h, s.asse.a); for (i = 0; i < 24; i++) o.push(V.add(c, V.add(V.mul(s.asse.r * Math.cos(i * PI / 12), e[0]), V.mul(s.asse.r * Math.sin(i * PI / 12), e[1])))); }); return o; }
 if (s.tipo === 'prim' && s.vert) return s.vert;
 for (i = 0; i < 8; i++) o.push([s.box[i & 1][0], s.box[i >> 1 & 1][1], s.box[i >> 2 & 1][2]]); return o;
}
/* pezzi da dipingere: un solido, oppure [{ solido, col, ang, passo }] */
function corpi(q) { return (Array.isArray(q) ? q : [{ solido: q }]).map(function (p) { var o = p.solido.orig; return { m: maglia(o ? o.s : p.solido), d: o ? o.d : null, col: p.col, ang: p.ang, passo: p.passo }; }); }
/* spigoli veri del solido, indipendenti da chi guarda: [{ p: [punti], i, j: superfici }] */
function spigoli(s, sup) {
 var out = [], D = s.dentro;
 function vivo(X, A, B) { // il materiale attorno a X cambia in un modo che dipende da tutte e due le superfici?
  var a = G.normale(A, X), b = G.normale(B, X); if (!a || !b) return false; var ab = dot(a, b), s2 = 1 - ab * ab; if (s2 < 4e-6) return false;
  var a1 = V.mul(1 / s2, V.mad(a, -ab, b)), b1 = V.mul(1 / s2, V.mad(b, -ab, a)), f = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(function (q) { return D(V.mad(X, EPS, V.unit(V.add(V.mul(q[0], a1), V.mul(q[1], b1))))); });
  return !((f[0] === f[1] && f[2] === f[3]) || (f[0] === f[2] && f[1] === f[3]));
 }
 sup.forEach(function (A, i) { sup.forEach(function (B, j) { if (j <= i) return;
  G.incroci(A, B, s.box).forEach(function (cv) {
   var k, X;
   if (cv.retta) {
    var P = cv.retta[0], d = cv.retta[1], ts = [cv.retta[2], cv.retta[3]], ini = null, fin = 0; sup.forEach(function (U) { if (U !== A && U !== B) S._radici(U, P, d, ts); });
    ts = ts.filter(function (t) { return t >= cv.retta[2] && t <= cv.retta[3]; }).sort(function (a, b) { return a - b; });
    for (k = 0; k + 1 < ts.length; k++) { if (ts[k + 1] - ts[k] < 1e-6) continue; if (vivo(V.mad(P, (ts[k] + ts[k + 1]) / 2, d), A, B)) { if (ini === null) ini = ts[k]; fin = ts[k + 1]; } else if (ini !== null) { out.push({ p: [V.mad(P, ini, d), V.mad(P, fin, d)], i: i, j: j }); ini = null; } }
    if (ini !== null) out.push({ p: [V.mad(P, ini, d), V.mad(P, fin, d)], i: i, j: j }); return;
   }
   var n = cv.n, h = (cv.t1 - cv.t0) / n, st = [], tt = []; if (!cv.cerchio) tt.push(cv.t0 + 1e-7 * h); for (k = 0; k < n; k++) tt.push(cv.t0 + (k + 0.4937) * h); if (!cv.cerchio) tt.push(cv.t1 - 1e-7 * h);
   function prova(t) { X = cv.f(t); return !!X && vivo(X, A, B); }
   tt.forEach(function (t) { st.push(prova(t)); }); var da = st[0] ? cv.t0 : null;
   function chiudi(a, b) { var m = Math.max(2, Math.ceil((b - a) / h)), L = [], q; for (q = 0; q <= m; q++) { var Y = cv.f(a + (b - a) * q / m); if (Y) L.push(Y); } if (L.length > 1) out.push({ p: L, i: i, j: j }); }
   for (k = 0; k + 1 < tt.length; k++) if (st[k] !== st[k + 1]) { var a = tt[k], b = tt[k + 1]; for (var q = 0; q < 30; q++) { var m = (a + b) / 2; if (prova(m) === st[k]) a = m; else b = m; } if (st[k]) { chiudi(da, (a + b) / 2); da = null; } else da = (a + b) / 2; }
   if (da !== null) chiudi(da, cv.t1);
  });
 }); });
 return out;
}

/* ================= figura ================= */
/* quadro w × h punti: profondità, faccia dipinta (−1 = niente), luce */
function quadro(w, h, vecchio) { if (vecchio && vecchio.w * vecchio.h >= w * h && vecchio.z.length < 4 * w * h) { vecchio.w = w; vecchio.h = h; return vecchio; } return { w: w, h: h, z: new Float32Array(w * h), id: new Int32Array(w * h), lu: new Float32Array(w * h), corpi: null }; }
/* occhio: { l, r, u, k: punti per mm, c: punto dello spazio al centro del quadro, luce, controluce: direzioni verso le luci }
 * corpi: [{ m: maglia, d: [dx, dy, dz] | null }] */
var XS = new Float64Array(0), YS, ZS, LS;
function dipingi(Q, corpi, o) {
 var n = Q.w * Q.h, base = 0; Q.z.fill(1e9, 0, n); Q.id.fill(-1, 0, n); Q.corpi = corpi; Q.o = o; Q.base = []; Q.piani = [];
 var r = o.r, u = o.u, l = o.l, k = o.k, cx = Q.w / 2 - k * dot(o.c, r), cy = Q.h / 2 + k * dot(o.c, u);
 function luce(a, b, c) { var q1 = a * o.luce[0] + b * o.luce[1] + c * o.luce[2], q2 = a * o.controluce[0] + b * o.controluce[1] + c * o.controluce[2]; return 0.34 + (q1 > 0 ? 0.56 * q1 : 0) + (q2 > 0 ? 0.2 * q2 : 0); }
 corpi.forEach(function (B) {
  var M = B.m, P = M.P, N = M.N, T = M.T, nv = P.length / 3, d = B.d || [0, 0, 0], ox = cx + k * dot(d, r), oy = cy - k * dot(d, u), oz = dot(d, l);
  if (XS.length < nv) { XS = new Float64Array(nv + 1000); YS = new Float64Array(nv + 1000); ZS = new Float64Array(nv + 1000); LS = new Float64Array(nv + 1000); }
  M.facce.forEach(function (f, i) {
   var piana = f.piana, m = f.S.n, z0 = 1e9, z1 = -1e9, j, C = null;
   if (piana) { var nl = f.verso * dot(m, l); if (nl > -1e-6) return; } // tutta di spalle o di taglio
   for (j = f.v0; j < f.v1; j++) {
    var a = P[3 * j], b = P[3 * j + 1], c = P[3 * j + 2], z = oz + a * l[0] + b * l[1] + c * l[2]; XS[j] = ox + k * (a * r[0] + b * r[1] + c * r[2]); YS[j] = oy - k * (a * u[0] + b * u[1] + c * u[2]); ZS[j] = z; if (z < z0) z0 = z; if (z > z1) z1 = z;
    if (!piana) LS[j] = luce(N[3 * j], N[3 * j + 1], N[3 * j + 2]);
   }
   if (piana) { // profondità z = C0 + C1 x + C2 y nei punti del quadro, dall'equazione del piano
    var q = dot(m, l), d0 = f.S.d + dot(m, d) - dot(m, V.sub(o.c, V.mul(dot(o.c, l), l))), kr = dot(m, r) / k, ku = dot(m, u) / k; C = [(d0 + kr * Q.w / 2 - ku * Q.h / 2) / q, -kr / q, ku / q, z0, z1, luce(f.verso * m[0], f.verso * m[1], f.verso * m[2])];
   }
   Q.piani[base + i] = C;
   for (j = f.da; j < f.a; j++) triangolo(Q, T[3 * j], T[3 * j + 1], T[3 * j + 2], base + i, C);
  });
  Q.base.push(base); base += M.facce.length;
 });
 Q.n = base; return Q;
}
/* un triangolo allargato di mezzo punto per parte: così tra celle vicine non restano fessure. C = profondità e luce di una faccia piana; nelle
 * facce tonde si interpolano tra i vertici, senza uscire dai loro valori */
function triangolo(Q, a, b, c, id, C) {
 var x0 = XS[a], y0 = YS[a], x2 = XS[b], y2 = YS[b], x1 = XS[c], y1 = YS[c], A = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (!(A > 1e-7)) return; // di spalle o di taglio
 var w = Q.w, h = Q.h, xa = Math.min(x0, x1, x2), xb = Math.max(x0, x1, x2), ya = Math.min(y0, y1, y2), yb = Math.max(y0, y1, y2); if (xb < 0 || yb < 0 || xa > w || ya > h) return;
 var zc, zx, zy, zi, za, sc = 0, sx = 0, sy = 0, si = 0, sa = 0, E = 0.5;
 if (C) { zc = C[0]; zx = C[1]; zy = C[2]; zi = C[3]; za = C[4]; si = sa = C[5]; }
 else {
  var z0 = ZS[a], z2 = ZS[b], z1 = ZS[c], s0 = LS[a], s2 = LS[b], s1 = LS[c];
  zx = ((z1 - z0) * (y2 - y0) - (z2 - z0) * (y1 - y0)) / A; zy = ((z2 - z0) * (x1 - x0) - (z1 - z0) * (x2 - x0)) / A; zc = z0 - zx * x0 - zy * y0; zi = Math.min(z0, z1, z2); za = Math.max(z0, z1, z2);
  sx = ((s1 - s0) * (y2 - y0) - (s2 - s0) * (y1 - y0)) / A; sy = ((s2 - s0) * (x1 - x0) - (s1 - s0) * (x2 - x0)) / A; sc = s0 - sx * x0 - sy * y0; si = Math.min(s0, s1, s2); sa = Math.max(s0, s1, s2);
 }
 var d0x = x1 - x0, d0y = y1 - y0, d1x = x2 - x1, d1y = y2 - y1, d2x = x0 - x2, d2y = y0 - y2, f0 = E * Math.sqrt(d0x * d0x + d0y * d0y), f1 = E * Math.sqrt(d1x * d1x + d1y * d1y), f2 = E * Math.sqrt(d2x * d2x + d2y * d2y);
 var ja = Math.max(0, Math.ceil(ya - 0.5 - E)), jb = Math.min(h - 1, Math.floor(yb - 0.5 + E)), ia = Math.max(0, Math.ceil(xa - 0.5 - E)), ib = Math.min(w - 1, Math.floor(xb - 0.5 + E)), Z = Q.z, I = Q.id, U = Q.lu;
 for (var j = ja; j <= jb; j++) {
  var y = j + 0.5, lo = ia + 0.5, hi = ib + 0.5, t;
  t = d0x * (y - y0) + f0; if (d0y > 1e-12) { t = x0 + t / d0y; if (t < hi) hi = t; } else if (d0y < -1e-12) { t = x0 + t / d0y; if (t > lo) lo = t; } else if (t < 0) continue;
  t = d1x * (y - y1) + f1; if (d1y > 1e-12) { t = x1 + t / d1y; if (t < hi) hi = t; } else if (d1y < -1e-12) { t = x1 + t / d1y; if (t > lo) lo = t; } else if (t < 0) continue;
  t = d2x * (y - y2) + f2; if (d2y > 1e-12) { t = x2 + t / d2y; if (t < hi) hi = t; } else if (d2y < -1e-12) { t = x2 + t / d2y; if (t > lo) lo = t; } else if (t < 0) continue;
  var i0 = Math.ceil(lo - 0.5), i1 = Math.floor(hi - 0.5); if (i0 > i1) continue;
  var z = zc + zx * (i0 + 0.5) + zy * y, s = sc + sx * (i0 + 0.5) + sy * y, p = j * w + i0;
  for (var i = i0; i <= i1; i++, p++, z += zx, s += sx) { var q = z < zi ? zi : z > za ? za : z; if (q < Z[p]) { Z[p] = q; I[p] = id; U[p] = s < si ? si : s > sa ? sa : s; } }
 }
}
/* faccia e punto dello spazio dipinti nel punto (x, y) del quadro: { corpo, faccia, S, X } o null */
function quale(Q, x, y) {
 var i = Math.floor(x), j = Math.floor(y); if (i < 0 || j < 0 || i >= Q.w || j >= Q.h) return null; var id = Q.id[j * Q.w + i]; if (id < 0) return null;
 var c = Q.base.length - 1; while (Q.base[c] > id) c--; var o = Q.o, f = Q.corpi[c].m.facce[id - Q.base[c]], z = Q.z[j * Q.w + i], X = V.mad(V.mad(o.c, (i + 0.5 - Q.w / 2) / o.k, o.r), (Q.h / 2 - j - 0.5) / o.k, o.u); X = V.mad(X, z - dot(X, o.l), o.l); return { corpo: c, faccia: id - Q.base[c], S: f.S, verso: f.verso, X: X, id: id };
}
/* colori: dati = array RGBA del quadro; opz.col(corpo, faccia) → [r, g, b]; le facce di taglio hanno il tratteggio a 45° */
function colora(Q, dati, opz) {
 var tab = [], tr = [], o = Q.o, n = Q.w * Q.h, i; opz = opz || {};
 Q.corpi.forEach(function (B, c) { B.m.facce.forEach(function (f, j) {
  var q = f.S.taglio ? [255, 150, 90] : B.col || [126, 160, 235]; if (opz.col) q = opz.col(c, j, f) || q; tab.push(q[0], q[1], q[2]);
  if (!f.S.taglio) { tr.push(null); return; }
  // righe parallele ogni 3 mm nel piano della faccia, inclinate come sul foglio (45° o 135°, guardando la faccia dritta); la coordinata t è lineare nei punti del quadro
  var v = V.mul(-f.verso, f.S.n), su = Math.abs(v[2]) > 0.9 ? [0, -v[2], 0] : [0, 0, 1], D = V.mul(Math.SQRT1_2, V.mad(su, B.ang === 135 ? 1 : -1, V.cross(v, su))), nl = dot(f.S.n, o.l), d = B.d || [0, 0, 0]; if (Math.abs(nl) < 0.05) { tr.push(null); return; }
  function t(x, y) { var X = V.mad(V.mad(o.c, (x - Q.w / 2) / o.k, o.r), (Q.h / 2 - y) / o.k, o.u); X = V.sub(X, d); X = V.mad(X, (f.S.d - dot(f.S.n, X)) / nl, o.l); return dot(X, D) / (B.passo || 3); }
  var t0 = t(0, 0), tx = t(1, 0) - t0, ty = t(0, 1) - t0; tr.push([t0, tx, ty, Math.hypot(tx, ty)]);
 }); });
 for (i = 0; i < n; i++) {
  var id = Q.id[i], z = 4 * i; if (id < 0) { dati[z + 3] = 0; continue; } var m = Q.lu[i], b = 3 * id, h = tr[id];
  if (h) { var x = i % Q.w, y = (i - x) / Q.w, v = h[0] + h[1] * (x + 0.5) + h[2] * (y + 0.5); v = Math.abs(v - Math.round(v)) / Math.max(h[3], 1e-6); if (v < 1.1 && h[3] < 0.4) m *= v < 0.5 ? 0.52 : 0.52 + 0.8 * (v - 0.5); }
  dati[z] = Math.min(223, tab[b] * m); dati[z + 1] = Math.min(223, tab[b + 1] * m); dati[z + 2] = Math.min(255, tab[b + 2] * m); dati[z + 3] = 255;
 }
 return dati;
}
/* veli trasparenti sulla figura già colorata, davanti o dietro al pezzo punto per punto: L = [{ p: punti di un poligono piano e convesso, col: [r, g, b], a: 0–1 }].
 * Una faccia del pezzo che sta nel piano del velo resta scoperta */
function veli(Q, dati, L) {
 var o = Q.o, k = o.k, cx = Q.w / 2 - k * dot(o.c, o.r), cy = Q.h / 2 + k * dot(o.c, o.u);
 L.forEach(function (v) {
  if (v.sfera) return bolla(Q, dati, v, k, cx, cy);
  var A = v.p.map(function (X) { return [cx + k * dot(X, o.r), cy - k * dot(X, o.u)]; }), m = V.unit(V.cross(V.sub(v.p[1], v.p[0]), V.sub(v.p[2], v.p[0]))), ml = dot(m, o.l), d = dot(m, v.p[0]), mr = dot(m, o.r), mu = dot(m, o.u), Y = A.map(function (q) { return q[1]; }); if (Math.abs(ml) < 0.02) return;
  for (var y = Math.max(0, Math.ceil(Math.min.apply(null, Y) - 0.5)), y1 = Math.min(Q.h - 1, Math.floor(Math.max.apply(null, Y) - 0.5)); y <= y1; y++) {
   var a = 1e9, b = -1e9, c = y + 0.5; A.forEach(function (p, i) { var q = A[(i + 1) % A.length], x; if ((p[1] <= c) === (q[1] <= c)) return; x = p[0] + (q[0] - p[0]) * (c - p[1]) / (q[1] - p[1]); a = Math.min(a, x); b = Math.max(b, x); });
   var x0 = Math.max(0, Math.ceil(a - 0.5)), x1 = Math.min(Q.w - 1, Math.floor(b - 0.5)), i = y * Q.w + x0, z = (d - mr * (x0 + 0.5 - cx) / k - mu * (cy - c) / k) / ml + 0.15, dz = -mr / k / ml;
   for (; x0 <= x1; x0++, i++, z += dz) { if (z > Q.z[i]) continue; var j = 4 * i, f = dati[j + 3] / 255 * (1 - v.a), t = v.a + f; dati[j] = (v.col[0] * v.a + dati[j] * f) / t; dati[j + 1] = (v.col[1] * v.a + dati[j + 1] * f) / t; dati[j + 2] = (v.col[2] * v.a + dati[j + 2] * f) / t; dati[j + 3] = 255 * t; }
  }
 });
}
/* la parte davanti di una sfera trasparente v.sfera = [centro, raggio]: più coprente verso il bordo, così si capisce che è tonda */
function bolla(Q, dati, v, k, cx, cy) {
 var o = Q.o, c = v.sfera[0], r = v.sfera[1], px = cx + k * dot(c, o.r), py = cy - k * dot(c, o.u), zc = dot(c, o.l), R = k * r, y0 = Math.max(0, Math.ceil(py - R - 0.5)), y1 = Math.min(Q.h - 1, Math.floor(py + R - 0.5));
 for (var y = y0; y <= y1; y++) {
  var b = y + 0.5 - py, w = Math.sqrt(Math.max(0, R * R - b * b)), x = Math.max(0, Math.ceil(px - w - 0.5)), x1 = Math.min(Q.w - 1, Math.floor(px + w - 0.5));
  for (; x <= x1; x++) { var a = x + 0.5 - px, s = Math.sqrt(Math.max(0, R * R - a * a - b * b)) / R, i = y * Q.w + x; if (zc - s * r > Q.z[i]) continue; var q = Math.min(0.85, v.a * (0.55 + 2.2 * (1 - s) * (1 - s))), j = 4 * i, f = dati[j + 3] / 255 * (1 - q), t = q + f; for (var n = 0; n < 3; n++) dati[j + n] = (v.col[n] * q + dati[j + n] * f) / t; dati[j + 3] = 255 * t; }
 }
}
/* quello che è dipinto in Q2 e sta davanti a Q diventa vetro sopra la figura già colorata (a = quanto copre) */
function vetro(Q, dati, Q2, a) {
 for (var i = 0, n = Q.w * Q.h; i < n; i++) { if (Q2.id[i] < 0 || Q2.z[i] > Q.z[i] - 0.15) continue; var j = 4 * i, m = 0.45 + 0.55 * Q2.lu[i], f = dati[j + 3] / 255 * (1 - a), t = a + f; dati[j] = (205 * m * a + dati[j] * f) / t; dati[j + 1] = (220 * m * a + dati[j + 1] * f) / t; dati[j + 2] = (255 * m * a + dati[j + 2] * f) / t; dati[j + 3] = 255 * t; }
}
/* quale corpo si vede in ogni punto del quadro: m = 0 niente, c + 1 = corpo c; vecchia = mappa da riusare */
function mappa(Q, vecchia) {
 var n = Q.w * Q.h, m = vecchia && vecchia.m.length >= n && vecchia.m.length < 4 * n ? vecchia.m : new Uint8Array(n), di = new Uint8Array(Q.n + 1), i;
 Q.base.forEach(function (b, c) { for (i = b; i < (c + 1 < Q.base.length ? Q.base[c + 1] : Q.n); i++) di[i] = c + 1; });
 for (i = 0; i < n; i++) m[i] = Q.id[i] < 0 ? 0 : di[Q.id[i]]; return { m: m, w: Q.w, h: Q.h };
}
/* corpi in risalto sulla figura già colorata: accesi[c + 1] = 1; attorno un contorno largo opz.largo punti, gli altri corpi più scuri (opz.smorza) */
function risalta(Q, dati, M, accesi, opz) {
 var w = Q.w, h = Q.h, m = M.m, s = opz.largo || 2, c = opz.col || [255, 210, 74], k = opz.smorza === undefined ? 1 : opz.smorza, i, j, d, p = 0, z, v;
 for (j = 0; j < h; j++) for (i = 0; i < w; i++, p++) {
  if (accesi[m[p]]) continue; v = false;
  for (d = 1; d <= s && !v; d++) v = (i >= d && accesi[m[p - d]]) || (i + d < w && accesi[m[p + d]]) || (j >= d && accesi[m[p - d * w]]) || (j + d < h && accesi[m[p + d * w]]);
  z = 4 * p; if (v) { dati[z] = c[0]; dati[z + 1] = c[1]; dati[z + 2] = c[2]; dati[z + 3] = 255; } else if (k < 1 && m[p]) { dati[z] *= k; dati[z + 1] *= k; dati[z + 2] *= k; }
 }
}
/* spigoli e contorni in punti del quadro: { v: [polilinee in vista], n: [polilinee nascoste] } (le nascoste solo se opz.nascosti;
 * opz.esatto = nei punti dubbi decide il solido esatto, per le figure ferme).
 * Un punto X dello spigolo si vede se nel suo punto del quadro non c'è niente, o c'è una delle facce che lo spigolo separa (rivolta verso chi
 * guarda), o c'è una faccia che in quel punto esatto sta più lontano di X. */
function linee(Q, opz) {
 var o = Q.o, l = o.l, W = Q.w, H = Q.h, I = Q.id, v = [], n = [], vuoi = !!(opz && opz.nascosti), fino = !!(opz && opz.esatto), PASSO = 1.6, piedi = V.mad(o.c, -dot(o.c, l), l), verso = V.mul(-1, l);
 /* prova esatta sul solido, come nelle viste: da un settore vuoto accanto a X si arriva a chi guarda senza incontrare materiale? (X nello spazio) */
 function libero(Y) {
  for (var c = 0; c < Q.corpi.length; c++) {
   var B = Q.corpi[c], M = B.m, P = B.d ? V.sub(Y, B.d) : Y, b = M.box, t0 = 0, t1 = 1e9, i, ts; if (M.s.dentro(P)) return false;
   for (i = 0; i < 3 && t0 <= t1; i++) { if (Math.abs(verso[i]) < 1e-12) { if (P[i] < b[0][i] || P[i] > b[1][i]) t1 = -1; continue; } var p = (b[0][i] - P[i]) / verso[i], q = (b[1][i] - P[i]) / verso[i]; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } if (t0 > t1) continue;
   ts = [0]; for (i = 0; i < M.sup.length; i++) S._radici(M.sup[i], P, verso, ts); ts = ts.filter(function (t) { return t >= 0; }).sort(function (a, b) { return a - b; });
   for (i = 0; i + 1 < ts.length; i++) if (ts[i + 1] - ts[i] > 1e-6 && M.s.dentro(V.mad(P, (ts[i] + ts[i + 1]) / 2, verso))) return false;
  }
  return true;
 }
 /* il campione sta sulla corda della curva: prima lo si riporta sulla curva vera (un passo di Newton basta) */
 function esatto(X, A, B, d, D) {
  var a = G.normale(A, X), b, Z; if (!a) return true; if (!B) { X = V.mad(X, -dist(A, X), a); return libero(V.add(V.mad(X, EPS, G.normale(A, X)), d)); }
  function duali() { var ab = dot(a, b), s2 = 1 - ab * ab; return [V.mul(1 / s2, V.mad(a, -ab, b)), V.mul(1 / s2, V.mad(b, -ab, a))]; }
  b = G.normale(B, X); if (!b) return true; Z = duali(); X = V.mad(V.mad(X, -dist(A, X), Z[0]), -dist(B, X), Z[1]); a = G.normale(A, X); b = G.normale(B, X); if (!a || !b) return true; Z = duali();
  return [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(function (q) { var Y = V.mad(X, EPS, V.unit(V.add(V.mul(q[0], Z[0]), V.mul(q[1], Z[1])))); return !D(Y) && libero(V.add(Y, d)); });
 }
 /* profondità della faccia id nel punto (x, y), non nel centro del quadretto */
 function prof(id, x, y, z) {
  var C = Q.piani[id]; if (C) return Math.max(C[3], Math.min(C[4], C[0] + C[1] * x + C[2] * y)); var c = Q.base.length - 1; while (Q.base[c] > id) c--; var B = Q.corpi[c], ts = [], m = z, e = 1e9;
  var O = V.mad(V.mad(piedi, (x - W / 2) / o.k, o.r), (H / 2 - y) / o.k, o.u); if (B.d) O = V.sub(O, B.d); S._radici(B.m.facce[id - Q.base[c]].S, O, l, ts); ts.forEach(function (t) { if (Math.abs(t - z) < e) { e = Math.abs(t - z); m = t; } }); return m;
 }
 Q.corpi.forEach(function (B, c) {
  var M = B.m, d = B.d || [0, 0, 0], b0 = Q.base[c], cx = W / 2 + o.k * (dot(d, o.r) - dot(o.c, o.r)), cy = H / 2 - o.k * (dot(d, o.u) - dot(o.c, o.u)), dz = dot(d, l);
  /* X = punto del pezzo (non spostato), F = facce accanto: 0 fuori dal quadro, 1 nascosto, 2 in vista */
  function stato(X, F, soglia, A, B2) {
   var x = cx + o.k * dot(X, o.r), y = cy - o.k * dot(X, o.u), a = Math.floor(x), b = Math.floor(y), T = [], i, j, k; if (a < 0 || b < 0 || a >= W || b >= H) return 0;
   for (i = 0; i < F.length; i++) { var f = M.facce[F[i]], m = G.normale(f.S, X); if (!m || f.verso * dot(m, l) < soglia) T.push(b0 + F[i]); }
   var z = dot(X, l) + dz;
   function qui(id, p) { return id < 0 || T.indexOf(id) >= 0 || prof(id, x, y, Q.z[p]) >= z - 0.03; }
   var r = qui(I[b * W + a], b * W + a); if (!fino) return r ? 2 : 1;
   /* figura ferma: se i quadretti attorno non sono tutti d'accordo decide il raggio esatto */
   for (j = Math.max(0, b - 1); j <= Math.min(H - 1, b + 1); j++) for (i = Math.max(0, a - 1); i <= Math.min(W - 1, a + 1); i++) { k = j * W + i; if ((i !== a || j !== b) && qui(I[k], k) !== r) return esatto(X, A, B2, d, M.s.dentro) ? 2 : 1; }
   return r ? 2 : 1;
  }
  function segui(L, F, soglia, A2, B2) {
   var run = null, tipo = -1, pA = null;
   function pr(X) { return [cx + o.k * dot(X, o.r), cy - o.k * dot(X, o.u)]; }
   function chiudi() { if (run && run.length > 1) { if (tipo === 2) v.push(run); else if (tipo === 1 && vuoi) n.push(run); } run = null; }
   for (var i = 0; i + 1 < L.length; i++) {
    var A = L[i], Z = L[i + 1], a = pr(A), z = pr(Z), m = Math.max(1, Math.ceil(Math.hypot(z[0] - a[0], z[1] - a[1]) / PASSO)), t0 = 0;
    if (Math.max(a[0], z[0]) < 0 || Math.min(a[0], z[0]) > W || Math.max(a[1], z[1]) < 0 || Math.min(a[1], z[1]) > H) { chiudi(); tipo = -1; continue; }
    for (var j = 0; j < m; j++) {
     var t = (j + 0.5) / m, s = stato(V.mad(A, t, V.sub(Z, A)), F, soglia, A2, B2);
     if (s !== tipo) { // cambio: si cerca il punto giusto tra il campione di prima e questo
      var g0 = t0, g1 = t; if (tipo >= 0 && (j || i)) { for (var q = 0; q < 4 && j; q++) { var h = (g0 + g1) / 2; if (stato(V.mad(A, h, V.sub(Z, A)), F, soglia, A2, B2) === tipo) g0 = h; else g1 = h; } } else g1 = 0;
      if (!j) g1 = 0; var P = [a[0] + g1 * (z[0] - a[0]), a[1] + g1 * (z[1] - a[1])]; if (run) { run.push(P); chiudi(); } tipo = s; if (s === 2 || (s === 1 && vuoi)) run = [P];
     }
     t0 = t;
    }
    if (run) run.push(z);
   }
   chiudi();
  }
  M.spigoli.forEach(function (e) { if (!e.S.liscia || e.S.liscia !== e.T.liscia) segui(e.p, e.f, 0.02, e.S, e.T); }); // superfici tangenti: lo spigolo non c'è
  /* contorni apparenti: solo dove la superficie è davvero la buccia del pezzo */
  M.tondi.forEach(function (i) {
   var F = M.facce[i].S; G.contorni(F, l, M.box).forEach(function (cv) {
    function su(X) { return lato(M.s, F, X) === 1; }
    if (cv.retta) {
     var P = cv.retta[0], D = cv.retta[1], ts = [cv.retta[2], cv.retta[3]], ini = null, k; M.sup.forEach(function (U) { if (U !== F) S._radici(U, P, D, ts); }); ts = ts.filter(function (t) { return t >= cv.retta[2] && t <= cv.retta[3]; }).sort(function (a, b) { return a - b; });
     for (k = 0; k + 1 < ts.length; k++) { if (ts[k + 1] - ts[k] < 1e-6) continue; if (su(V.mad(P, (ts[k] + ts[k + 1]) / 2, D))) { if (ini === null) ini = ts[k]; } else if (ini !== null) { segui([V.mad(P, ini, D), V.mad(P, ts[k], D)], [i], 0.3, F, null); ini = null; } }
     if (ini !== null) segui([V.mad(P, ini, D), V.mad(P, ts[ts.length - 1], D)], [i], 0.3, F, null); return;
    }
    var L = [], X; for (k = 0; k <= cv.n; k++) { X = cv.f(cv.t0 + (cv.t1 - cv.t0) * k / cv.n); if (su(X)) L.push(X); else { if (L.length > 1) segui(L, [i], 0.3, F, null); L = []; } } if (L.length > 1) segui(L, [i], 0.3, F, null);
   });
  });
 });
 return { v: v, n: n };
}

g.DisMaglia = { maglia: maglia, corpi: corpi, sagoma: sagoma, spigoli: spigoli, quadro: quadro, dipingi: dipingi, colora: colora, mappa: mappa, risalta: risalta, veli: veli, vetro: vetro, linee: linee, quale: quale, _dist: dist, _costruisci: costruisci };
if (typeof module !== 'undefined') module.exports = g.DisMaglia;
})(typeof window !== 'undefined' ? window : globalThis);
