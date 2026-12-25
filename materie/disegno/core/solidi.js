/* Disegno tecnico · motore dei pezzi (DisSolidi): solidi 3D, viste, sezioni e tratteggi calcolati (nessuna libreria).
 * Un pezzo è una combinazione (unione, differenza, intersezione) di prismi, cilindri, coni, sfere e semispazi.
 * Assi del pezzo: X verso destra, Y verso il fondo (si allontana da chi guarda di fronte), Z verso l'alto; misure in mm.
 * Le viste seguono UNI EN ISO 5456-2: A di fronte, B dall'alto, C da sinistra, D da destra, E dal basso, F da dietro.
 *
 * Come nascono le linee di una vista:
 *  1. curve candidate: intersezioni di tutte le coppie di superfici + contorni apparenti (generatrici limite, cerchio della sfera);
 *  2. un tratto di curva è uno spigolo solo se attorno a quel punto il materiale cambia in un modo che dipende da ENTRAMBE le
 *     superfici (si provano i quattro settori): così le facce complanari di due parti unite e i raccordi tangenti non danno righe;
 *  3. è in vista se da un settore vuoto si esce verso chi guarda senza incontrare materiale, altrimenti è nascosto;
 *  4. i tratti che si proiettano uno sull'altro si fondono: quello in vista copre quello nascosto.
 * API: vista(pezzi, nomeVista | direzione, opzioni) → { linee, archi, curve, tratteggi, zone, assi, box }. */
(function (g) {
'use strict';
var EPS = 1e-3, PI = Math.PI;
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function mul(k, a) { return [k * a[0], k * a[1], k * a[2]]; }
function mad(a, k, b) { return [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function len(a) { return Math.sqrt(dot(a, a)); }
function unit(a) { var l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; }
function base(n) { var u = Math.abs(n[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0], e1 = unit(cross(n, u)); return [e1, cross(n, e1)]; }

/* ================= superfici: piano n·X = d, cilindro (c, a, r), cono (vertice c, asse a, k = tan), sfera (c, r) ================= */
function piano(n, d) { return { t: 'P', n: n, d: d }; }
function normale(S, X) {
 if (S.t === 'P') return S.n;
 var w = sub(X, S.c); if (S.t === 'S') return unit(w);
 var h = dot(w, S.a), rad = mad(w, -h, S.a), l = len(rad); if (l < 1e-9) return null; rad = mul(1 / l, rad);
 if (S.t === 'C') return rad;
 return unit(mad(rad, -S.k * (h >= 0 ? 1 : -1), S.a));
}
/* zeri di S lungo O + tD (aggiunti a out) */
function radici(S, O, D, out) {
 var A, B, C;
 if (S.t === 'P') { var v = dot(S.n, D); if (Math.abs(v) > 1e-12) out.push((S.d - dot(S.n, O)) / v); return; }
 var wx = O[0] - S.c[0], wy = O[1] - S.c[1], wz = O[2] - S.c[2], ww = wx * wx + wy * wy + wz * wz, wd = wx * D[0] + wy * D[1] + wz * D[2], dd = dot(D, D);
 if (S.t === 'S') { A = dd; B = wd; C = ww - S.r * S.r; }
 else {
  var a = S.a, wa = wx * a[0] + wy * a[1] + wz * a[2], da = dot(D, a);
  if (S.t === 'C') { A = dd - da * da; B = wd - wa * da; C = ww - wa * wa - S.r * S.r; }
  else { var q = 1 + S.k * S.k; A = dd - q * da * da; B = wd - q * wa * da; C = ww - q * wa * wa; }
 }
 if (Math.abs(A) < 1e-12) { if (Math.abs(B) > 1e-12) out.push(-C / (2 * B)); return; }
 var disc = B * B - A * C; if (disc < 0) { if (disc > -1e-9 * Math.max(1, B * B)) disc = 0; else return; }
 var s = Math.sqrt(disc); out.push((-B - s) / A, (-B + s) / A);
}

/* ================= primitive: { sup: [superfici], dentro(X), box: [min, max] } ================= */
function boxDi(pts) { var a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity]; pts.forEach(function (p) { for (var i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); } }); return [a, b]; }
var ASSI = { x: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], y: [[1, 0, 0], [0, 0, 1], [0, 1, 0]], z: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] };
/* prisma: poligono semplice [[a, b], ...] nel piano perpendicolare ad asse ('x' → (y, z), 'y' → (x, z), 'z' → (x, y)), da h0 a h1.
 * asse può anche essere una terna { o, e1, e2, e3 } per prismi obliqui. */
function prisma(poli, asse, h0, h1, opz) {
 var F = typeof asse === 'string' ? { o: [0, 0, 0], e1: ASSI[asse][0], e2: ASSI[asse][1], e3: ASSI[asse][2] } : asse;
 function P(p, h) { return add(F.o, add(mul(p[0], F.e1), add(mul(p[1], F.e2), mul(h, F.e3)))); }
 var sup = [], n = poli.length, area = 0, i;
 for (i = 0; i < n; i++) { var p0 = poli[i], q0 = poli[(i + 1) % n]; area += p0[0] * q0[1] - q0[0] * p0[1]; }
 poli.forEach(function (p, i) { var q = poli[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), s = area > 0 ? 1 : -1, N = add(mul(s * dy / l, F.e1), mul(-s * dx / l, F.e2)); sup.push(piano(N, dot(N, P(p, 0)))); });
 sup.push(piano(F.e3, dot(F.e3, P([0, 0], h1)))); sup.push(piano(mul(-1, F.e3), -dot(F.e3, P([0, 0], h0))));
 var pts = []; poli.forEach(function (p) { pts.push(P(p, h0), P(p, h1)); });
 return Object.assign({ tipo: 'prim', sup: sup, vert: pts, box: boxDi(pts), dentro: function (X) {
  var w = sub(X, F.o), h = dot(w, F.e3); if (h <= h0 || h >= h1) return false;
  var a = dot(w, F.e1), b = dot(w, F.e2), c = false;
  for (var i = 0, j = n - 1; i < n; j = i++) { var p = poli[i], q = poli[j]; if ((p[1] > b) !== (q[1] > b) && a < (q[0] - p[0]) * (b - p[1]) / (q[1] - p[1]) + p[0]) c = !c; }
  return c;
 } }, opz || {});
}
function scatola(x, y, z, dx, dy, dz, opz) { return prisma([[x, y], [x + dx, y], [x + dx, y + dy], [x, y + dy]], 'z', z, z + dz, opz); }
/* tronco di cono (o cilindro se r1 = r2) dal centro C lungo la direzione a, raggi r1 → r2, altezza h */
function cono(C, a, r1, r2, h, opz) {
 a = unit(a); var T = mad(C, h, a), S, dentro, R = Math.max(r1, r2);
 function altezza(X) { return dot(sub(X, C), a); }
 function raggio(X, t) { return len(sub(X, mad(C, t, a))); }
 if (Math.abs(r1 - r2) < 1e-12) S = { t: 'C', c: C, a: a, r: r1 };
 else S = { t: 'K', c: mad(C, r1 * h / (r1 - r2), a), a: a, k: Math.abs(r1 - r2) / h };
 dentro = function (X) { var t = altezza(X); return t > 0 && t < h && raggio(X, t) < r1 + (r2 - r1) * t / h; };
 var e = [0, 1, 2].map(function (i) { return R * Math.sqrt(Math.max(0, 1 - a[i] * a[i])); });
 return Object.assign({ tipo: 'prim', sup: [S, piano(a, dot(a, T)), piano(mul(-1, a), -dot(a, C))], box: boxDi([sub(C, e), add(C, e), sub(T, e), add(T, e)]), dentro: dentro, asse: { c: C, a: a, h: h, r: R } }, opz || {});
}
function cilindro(C, a, r, h, opz) { return cono(C, a, r, r, h, opz); }
function sfera(C, r, opz) { return Object.assign({ tipo: 'prim', sup: [{ t: 'S', c: C, r: r }], box: [sub(C, [r, r, r]), add(C, [r, r, r])], dentro: function (X) { return len(sub(X, C)) < r; } }, opz || {}); }
/* semispazio n·X > d (si usa per togliere materiale) */
function semispazio(n, d) { var l = len(n); n = mul(1 / l, n); d /= l; return { tipo: 'prim', sup: [piano(n, d)], box: [[-Infinity, -Infinity, -Infinity], [Infinity, Infinity, Infinity]], dentro: function (X) { return dot(n, X) > d; } }; }

function foglie(figli) { return figli.reduce(function (s, f) { return s.concat(f.prim || [f]); }, []); }
function comp(tipo, figli, dentro, box) { return { tipo: tipo, figli: figli, prim: foglie(figli), dentro: dentro, box: box }; }
function unione() { var f = [].slice.call(arguments); return comp('u', f, function (X) { for (var i = 0; i < f.length; i++) if (f[i].dentro(X)) return true; return false; }, boxDi([].concat.apply([], f.map(function (x) { return x.box; })))); }
function meno() { var f = [].slice.call(arguments); return comp('m', f, function (X) { if (!f[0].dentro(X)) return false; for (var i = 1; i < f.length; i++) if (f[i].dentro(X)) return false; return true; }, f[0].box); }
function inter() {
 var f = [].slice.call(arguments), a = [-Infinity, -Infinity, -Infinity], b = [Infinity, Infinity, Infinity];
 f.forEach(function (x) { for (var i = 0; i < 3; i++) { a[i] = Math.max(a[i], x.box[0][i]); b[i] = Math.min(b[i], x.box[1][i]); } });
 return comp('i', f, function (X) { for (var i = 0; i < f.length; i++) if (!f[i].dentro(X)) return false; return true; }, [a, b]);
}
function primDi(s) { return s.prim || [s]; }
/* superfici del solido, senza doppioni (piani coincidenti, cilindri uguali, ...) */
function stessa(S, T) {
 if (S.t !== T.t) return false; var e = 1e-7;
 if (S.t === 'P') { var c = dot(S.n, T.n); return Math.abs(Math.abs(c) - 1) < 1e-12 && Math.abs(S.d - (c > 0 ? 1 : -1) * T.d) < e; }
 if (S.t === 'S') return len(sub(S.c, T.c)) < e && Math.abs(S.r - T.r) < e;
 if (Math.abs(Math.abs(dot(S.a, T.a)) - 1) > 1e-12) return false; var w = sub(T.c, S.c);
 if (S.t === 'K') return len(w) < e && Math.abs(S.k - T.k) < 1e-9;
 return len(mad(w, -dot(w, S.a), S.a)) < e && Math.abs(S.r - T.r) < e;
}
function superfici(s) { var out = []; primDi(s).forEach(function (p) { p.sup.forEach(function (S) { var T = null; for (var i = 0; i < out.length; i++) if (stessa(out[i], S)) { T = out[i]; break; } if (!T) out.push(S); else if (T.muta && !S.muta) out[out.indexOf(T)] = S; }); }); return out; }

/* ================= raggi ================= */
/* intervalli di materiale lungo O + tD per t in (t0, t1) */
function intervalli(s, sup, O, D, t0, t1) {
 var ts = [t0, t1], i, out = []; for (i = 0; i < sup.length; i++) radici(sup[i], O, D, ts);
 ts = ts.filter(function (t) { return t >= t0 && t <= t1; }).sort(function (a, b) { return a - b; });
 for (i = 0; i + 1 < ts.length; i++) { if (ts[i + 1] - ts[i] < 1e-7) continue; var m = (ts[i] + ts[i + 1]) / 2; if (s.dentro(mad(O, m, D))) { if (out.length && ts[i] - out[out.length - 1][1] < 1e-6) out[out.length - 1][1] = ts[i + 1]; else out.push([ts[i], ts[i + 1]]); } }
 return out;
}
/* il raggio da O verso D (t > 0) incontra materiale? */
function coperto(corpi, O, D) {
 for (var k = 0; k < corpi.length; k++) {
  var c = corpi[k]; if (!toccaBox(c.box, O, D)) continue;
  var ts = [0], i; for (i = 0; i < c.sup.length; i++) radici(c.sup[i], O, D, ts);
  ts = ts.filter(function (t) { return t >= 0; }).sort(function (a, b) { return a - b; });
  for (i = 0; i + 1 < ts.length; i++) if (ts[i + 1] - ts[i] > 1e-6 && c.solido.dentro(mad(O, (ts[i] + ts[i + 1]) / 2, D))) return true;
 }
 return false;
}
function toccaBox(b, O, D) { var t0 = 0, t1 = Infinity; for (var i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-12) { if (O[i] < b[0][i] - 1e-6 || O[i] > b[1][i] + 1e-6) return false; continue; } var p = (b[0][i] - 1e-6 - O[i]) / D[i], q = (b[1][i] + 1e-6 - O[i]) / D[i]; if (p > q) { var z = p; p = q; q = z; } t0 = Math.max(t0, p); t1 = Math.min(t1, q); } return t0 <= t1; }

/* ================= curve candidate ================= */
/* curva: { retta: [P, D, t0, t1] } oppure { f(t), t0, t1, n, cerchio? } */
function nelBox(P, D, box) { var t0 = -Infinity, t1 = Infinity; for (var i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-12) { if (P[i] < box[0][i] - 1e-6 || P[i] > box[1][i] + 1e-6) return null; continue; } var p = (box[0][i] - 0.5 - P[i]) / D[i], q = (box[1][i] + 0.5 - P[i]) / D[i]; if (p > q) { var z = p; p = q; q = z; } t0 = Math.max(t0, p); t1 = Math.min(t1, q); } return t0 < t1 ? [t0, t1] : null; }
function retta(P, D, box) { D = unit(D); var r = nelBox(P, D, box); return r ? [{ retta: [P, D, r[0], r[1]] }] : []; }
function cerchio(C, n, r) { var e = base(n); return [{ cerchio: { c: C, n: n, r: r }, t0: 0, t1: 2 * PI, n: 144, f: function (t) { return add(C, add(mul(r * Math.cos(t), e[0]), mul(r * Math.sin(t), e[1]))); } }]; }
/* punto e direzione della generatrice di cilindro/cono all'angolo th */
function generatrice(S, th) { if (!S.e) S.e = base(S.a); var u = add(mul(Math.cos(th), S.e[0]), mul(Math.sin(th), S.e[1])); return S.t === 'C' ? [mad(S.c, S.r, u), S.a] : [S.c, unit(mad(S.a, S.k, u))]; }
function incroci(S, T, box) { // curve S ∩ T
 if (S.t === 'P' && T.t === 'P') {
  var D = cross(S.n, T.n), l2 = dot(D, D); if (l2 < 1e-12) return [];
  return retta(mul(1 / l2, add(mul(S.d, cross(T.n, D)), mul(T.d, cross(D, S.n)))), D, box);
 }
 if (T.t === 'P') return incroci(T, S, box);
 if (S.t === 'P') {
  if (T.t === 'S') { var h = S.d - dot(S.n, T.c), r2 = T.r * T.r - h * h; return r2 > 1e-9 ? cerchio(mad(T.c, h, S.n), S.n, Math.sqrt(r2)) : []; }
  var ca = dot(S.n, T.a), h0 = S.d - dot(S.n, T.c);
  if (Math.abs(Math.abs(ca) - 1) < 1e-12) { var t = h0 / ca, rr = T.t === 'C' ? T.r : Math.abs(t) * T.k; return rr > 1e-9 ? cerchio(mad(T.c, t, T.a), S.n, rr) : []; }
  if (T.t === 'C' && Math.abs(ca) < 1e-12) { var q = T.r * T.r - h0 * h0; if (q <= 1e-12) return []; var e = cross(T.a, S.n), s = Math.sqrt(q); return retta(add(T.c, add(mul(h0, S.n), mul(s, e))), T.a, box).concat(retta(add(T.c, add(mul(h0, S.n), mul(-s, e))), T.a, box)); }
  if (T.t === 'K' && Math.abs(h0) < 1e-9) return lineeCono(T, S.n, box);
  return perGeneratrici(T, S, box);
 }
 if (S.t === 'S' && T.t === 'S') { var w = sub(T.c, S.c), d = len(w); if (d < 1e-9) return []; var x = (d * d + S.r * S.r - T.r * T.r) / (2 * d), y2 = S.r * S.r - x * x; w = mul(1 / d, w); return y2 > 1e-9 ? cerchio(mad(S.c, x, w), w, Math.sqrt(y2)) : []; }
 if (S.t === 'S') return incroci(T, S, box);
 // S cilindro o cono: casi con cerchi (assi coincidenti) e rette (cilindri paralleli)
 var wc = sub(T.c, S.c), fuori = len(mad(wc, -dot(wc, S.a), S.a)), par = T.t === 'S' || Math.abs(Math.abs(dot(S.a, T.a)) - 1) < 1e-12;
 if (par && fuori < 1e-9) return coassiali(S, T);
 if (S.t === 'C' && T.t === 'C' && par) {
  var ww = mad(wc, -dot(wc, S.a), S.a), dd = fuori, xx = (dd * dd + S.r * S.r - T.r * T.r) / (2 * dd), yy = S.r * S.r - xx * xx; if (yy <= 1e-9) return [];
  var u = mul(1 / dd, ww), v = cross(S.a, u), sy = Math.sqrt(yy);
  return retta(add(S.c, add(mul(xx, u), mul(sy, v))), S.a, box).concat(retta(add(S.c, add(mul(xx, u), mul(-sy, v))), S.a, box));
 }
 return perGeneratrici(S, T, box);
}
function coassiali(S, T) { // cerchi comuni a due superfici di rotazione con lo stesso asse: si trovano sulla generatrice
 var G = generatrice(S, 0), ts = [], out = []; radici(T, G[0], G[1], ts);
 ts.forEach(function (t) { var X = mad(G[0], t, G[1]), h = dot(sub(X, S.c), S.a), C = mad(S.c, h, S.a), r = len(sub(X, C)); if (r > 1e-6 && isFinite(r)) { out = out.concat(cerchio(C, S.a, r)); if (S.t === 'K' || T.t === 'S') { /* l'altra falda o l'altro emisfero è già nell'altra radice */ } } });
 return out;
}
function lineeCono(K, n, box) { // generatrici del cono contenute nel piano per il vertice di normale n
 var out = []; angoli(K, n).forEach(function (th) { var G = generatrice(K, th); out = out.concat(retta(G[0], G[1], box)); }); return out;
}
/* angoli th delle generatrici g(th) del cono con g·n = 0 */
function angoli(K, n) { if (!K.e) K.e = base(K.a); var A = K.k * dot(n, K.e[0]), B = K.k * dot(n, K.e[1]), C = -dot(n, K.a), R = Math.hypot(A, B); if (R < 1e-12 || Math.abs(C) > R - 1e-12) return []; var f = Math.atan2(B, A), d = Math.acos(C / R); return [f + d, f - d]; }
/* curva d'intersezione seguita sulle generatrici di S (cilindro o cono): per ogni angolo le radici con T */
function perGeneratrici(S, T, box) {
 var N = 720, th, out = [];
 function rad(th) { var G = generatrice(S, th), ts = []; radici(T, G[0], G[1], ts); return ts.map(function (t) { return mad(G[0], t, G[1]); }); }
 if (T.t === 'P') { // una sola radice per generatrice, con eventuali fughe all'infinito (parabola, iperbole)
  return tratti(function (th) { return rad(th).length && vicinoBox(rad(th)[0], box); }, N).map(function (I) { return { t0: I[0], t1: I[1], n: Math.max(24, Math.ceil((I[1] - I[0]) / (2 * PI) * 180)), f: function (t) { return rad(t)[0]; } }; });
 }
 function disc(th) { return rad(th).length > 1; }
 var I = tratti(disc, N);
 I.forEach(function (q) {
  var intero = q[1] - q[0] > 2 * PI - 1e-6, m = (q[0] + q[1]) / 2, r = (q[1] - q[0]) / 2;
  [0, 1].forEach(function (k) { out.push({ t0: intero ? q[0] : -PI / 2, t1: intero ? q[1] : PI / 2, n: Math.max(32, Math.ceil(r / PI * 240)), f: intero ? function (t) { return rad(t)[k]; } : function (t) { var R = rad(m + r * Math.sin(t) * (1 - 1e-12)); return R[k] || R[0] || rad(m + r * Math.sin(t) * (1 - 1e-7))[k]; } }); });
 });
 return out;
}
function vicinoBox(X, box) { for (var i = 0; i < 3; i++) if (!(X[i] > box[0][i] - 1 && X[i] < box[1][i] + 1)) return false; return true; }
/* intervalli di [0, 2π) (anche a cavallo dello zero) in cui la condizione è vera, con gli estremi trovati per bisezione */
function tratti(cond, N) {
 var v = [], i, k0 = -1, off = 0.0123; function th(i) { return off + i * 2 * PI / N; }
 for (i = 0; i < N; i++) v.push(!!cond(th(i)));
 for (i = 0; i < N; i++) if (!v[i]) { k0 = i; break; }
 if (k0 < 0) return [[off, off + 2 * PI]];
 function bis(a, b) { var ca = !!cond(a); for (var j = 0; j < 50; j++) { var m = (a + b) / 2; if (!!cond(m) === ca) a = m; else b = m; } return ca ? a : b; }
 var out = [], ini = null;
 for (i = k0; i < k0 + N; i++) { var a = v[i % N], b = v[(i + 1) % N]; if (!a && b) ini = bis(th(i), th(i + 1)); if (a && !b) out.push([ini, bis(th(i), th(i + 1))]); }
 return out;
}
/* contorni apparenti di S guardando nella direzione l */
function contorni(S, l, box) {
 if (S.t === 'P') return [];
 if (S.t === 'S') return cerchio(S.c, l, S.r);
 if (S.t === 'C') { var e = cross(S.a, l), m = len(e); if (m < 1e-9) return []; e = mul(S.r / m, e); return retta(add(S.c, e), S.a, box).concat(retta(sub(S.c, e), S.a, box)); }
 // cono: generatrici con normale perpendicolare a l: rad(th)·l = k (a·l)
 if (!S.e) S.e = base(S.a); var A = dot(l, S.e[0]), B = dot(l, S.e[1]), C = S.k * dot(S.a, l), R = Math.hypot(A, B); if (R < 1e-9 || Math.abs(C) >= R - 1e-9) return [];
 var f = Math.atan2(B, A), d = Math.acos(C / R), out = []; [f + d, f - d].forEach(function (th) { var G = generatrice(S, th); out = out.concat(retta(G[0], G[1], box)); }); return out;
}

/* ================= viste ================= */
var VISTE = { // l = direzione dello sguardo, r = verso destra sul foglio, u = verso l'alto sul foglio
 A: { l: [0, 1, 0], r: [1, 0, 0], u: [0, 0, 1], nome: 'vista di fronte' }, B: { l: [0, 0, -1], r: [1, 0, 0], u: [0, 1, 0], nome: 'vista dall\'alto' },
 C: { l: [1, 0, 0], r: [0, -1, 0], u: [0, 0, 1], nome: 'vista da sinistra' }, D: { l: [-1, 0, 0], r: [0, 1, 0], u: [0, 0, 1], nome: 'vista da destra' },
 E: { l: [0, 0, 1], r: [1, 0, 0], u: [0, -1, 0], nome: 'vista dal basso' }, F: { l: [0, -1, 0], r: [-1, 0, 0], u: [0, 0, 1], nome: 'vista da dietro' }
};
/* assonometria isometrica dagli angoli in alto: k = 0 vede fronte e fianco sinistro, 1 fronte e fianco destro, 2 dietro e destro, 3 dietro e sinistro */
function isometrica(k) { var s = [[1, 1], [-1, 1], [-1, -1], [1, -1]][k || 0], l = unit([s[0], s[1], -1]), r = unit(cross(l, [0, 0, 1])); return { l: l, r: r, u: cross(r, l), iso: true, scala: Math.sqrt(1.5), nome: 'assonometria isometrica' }; }
function occhio(v) { return typeof v === 'string' ? VISTE[v] : v; }

/* sezione: { tratti: [[a, b, d], ...] }: per a ≤ r·X ≤ b si toglie tutto ciò che sta davanti alla profondità l·X = d.
 * Un tratto solo = un piano unico; più tratti = piani paralleli (le facce del gradino non danno righe). */
function attrezzo(V, sez) {
 var F = { o: [0, 0, 0], e1: V.r, e2: V.l, e3: V.u }, G = 1e4;
 var T = sez.tratti.map(function (t) {
  var a = t[0] === null || t[0] === undefined ? -G : t[0], b = t[1] === null || t[1] === undefined ? G : t[1], p = prisma([[a, -G], [b, -G], [b, t[2]], [a, t[2]]], F, -G, G);
  p.sup.forEach(function (S) { if (Math.abs(dot(S.n, V.l)) < 0.5) S.muta = true; else S.taglio = true; }); p.sup = p.sup.filter(function (S) { return Math.abs(S.d) < G - 1; }); return p;
 });
 return T;
}

/* pezzo tagliato davvero (per il 3D): le facce tagliate hanno superfici con taglio: true */
function taglia(s, v, sez) { return meno.apply(null, [s].concat(attrezzo(occhio(v), sez))); }

function vista(pezzi, v, opz) {
 opz = opz || {}; var V = occhio(v), l = V.l, verso = mul(-1, l), k = V.scala || 1;
 if (!Array.isArray(pezzi)) pezzi = [pezzi];
 pezzi = pezzi.map(function (p) { return p.solido ? p : { solido: p }; });
 var corpi = pezzi.map(function (p) {
  var s = p.solido, tagliato = opz.sezione && !p.intero; if (tagliato) s = meno.apply(null, [s].concat(attrezzo(V, opz.sezione)));
  return { solido: s, sup: superfici(s), box: s.box, pezzo: p, tagliato: tagliato };
 });
 var L = [], C = [], K = [];
 function pr(X) { return [k * dot(X, V.r), k * dot(X, V.u)]; }
 function occupato(X) { for (var i = 0; i < corpi.length; i++) if (corpi[i].solido.dentro(X)) return true; return false; }
 function libero(Q) { return !occupato(Q) && !coperto(corpi, Q, verso); }

 corpi.forEach(function (c) {
  var sup = c.sup, i, j;
  /* tipo del punto X tra S e T: 0 non è uno spigolo, 1 nascosto, 2 in vista */
  function settori(X, S, T) {
   var a = normale(S, X), b = T && normale(T, X); if (!a || (T && !b)) return null;
   if (!T) { var p = mad(X, EPS, a), m = mad(X, -EPS, a), dp = c.solido.dentro(p), dm = c.solido.dentro(m); return dp === dm ? null : [dp ? m : p]; }
   var ab = dot(a, b), s2 = 1 - ab * ab; if (s2 < 4e-6) return null;
   var a1 = mul(1 / s2, mad(a, -ab, b)), b1 = mul(1 / s2, mad(b, -ab, a)), vuoti = [], f = [];
   [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (s) { var d = unit(add(mul(s[0], a1), mul(s[1], b1))), Q = mad(X, EPS, d), q = c.solido.dentro(Q); f.push(q); if (!q) vuoti.push(Q); });
   if ((f[0] === f[1] && f[2] === f[3]) || (f[0] === f[2] && f[1] === f[3])) return null;
   return vuoti;
  }
  function stato(X, S, T) { var z = settori(X, S, T); if (!z) return 0; for (var i = 0; i < z.length; i++) if (libero(z[i])) return 2; return 1; }
  function tratta(cv, S, T) {
   var f, ini, fin, pts = [], i;
   if (cv.retta) {
    var P = cv.retta[0], D = cv.retta[1], ts = [cv.retta[2], cv.retta[3]]; f = function (t) { return mad(P, t, D); };
    sup.forEach(function (U) { if (U !== S && U !== T) radici(U, P, D, ts); });
    ts = ts.filter(function (t) { return t >= cv.retta[2] && t <= cv.retta[3]; }).sort(function (a, b) { return a - b; });
    for (i = 0; i + 1 < ts.length; i++) {
     var a = ts[i], b = ts[i + 1]; if (b - a < 1e-6) continue; if (!settori(f((a + b) / 2), S, T)) continue;
     var n = Math.max(3, Math.min(120, Math.ceil(b - a))); passi(f, a, b, n, S, T, cv);
    }
   } else passi(cv.f, cv.t0, cv.t1, cv.n, S, T, cv);
  }
  function passi(f, a, b, n, S, T, cv) {
   var h = (b - a) / n, st = [], ts = [], i, E = [a], tipi = [];
   for (i = 0; i < n; i++) ts.push(a + (i + 0.4937) * h);
   if (!cv.retta && !cv.cerchio) { ts.unshift(a + 1e-7 * h); ts.push(b - 1e-7 * h); } // una curva può uscire dal pezzo a meno di mezzo passo dagli estremi (parabole e iperboli vicino alla base)
   n = ts.length; for (i = 0; i < n; i++) { var X = f(ts[i]); st.push(X ? stato(X, S, T) : 0); }
   for (i = 0; i + 1 < n; i++) if (st[i] !== st[i + 1]) { var p = ts[i], q = ts[i + 1], sp = st[i]; for (var j = 0; j < 36; j++) { var m = (p + q) / 2; if (stato(f(m), S, T) === sp) p = m; else q = m; } E.push((p + q) / 2); tipi.push(sp); }
   E.push(b); tipi.push(st[n - 1]);
   tipi.forEach(function (tp, i) { if (tp && !(tp === 1 && opz.soloVisibili)) proietta(f, E[i], E[i + 1], h, tp === 2 ? 'v' : 'n', cv); });
  }
  function proietta(f, a, b, h, tipo, cv) {
   if (cv.retta) { L.push({ a: pr(f(a)), b: pr(f(b)), tipo: tipo }); return; }
   var n = Math.max(2, Math.ceil((b - a) / h)), P = [], i; for (i = 0; i <= n; i++) { var X = f(a + (b - a) * i / n); if (X) P.push(pr(X)); }
   var A = P[0], far = A, dm = 0; P.forEach(function (p) { var d = Math.hypot(p[0] - A[0], p[1] - A[1]); if (d > dm) { dm = d; far = p; } }); if (dm < 1e-6) return;
   var ux = (far[0] - A[0]) / dm, uy = (far[1] - A[1]) / dm, dritta = P.every(function (p) { return Math.abs((p[0] - A[0]) * uy - (p[1] - A[1]) * ux) < 1e-6; });
   if (dritta) { var lo = 0, hi = 0; P.forEach(function (p) { var s = (p[0] - A[0]) * ux + (p[1] - A[1]) * uy; lo = Math.min(lo, s); hi = Math.max(hi, s); }); L.push({ a: [A[0] + lo * ux, A[1] + lo * uy], b: [A[0] + hi * ux, A[1] + hi * uy], tipo: tipo }); return; }
   if (cv.cerchio && Math.abs(Math.abs(dot(cv.cerchio.n, l)) - 1) < 1e-9) {
    var c0 = pr(cv.cerchio.c), a0 = Math.atan2(A[1] - c0[1], A[0] - c0[0]), a1 = Math.atan2(P[1][1] - c0[1], P[1][0] - c0[0]), s = Math.sin(a1 - a0) > 0 ? 1 : -1, da = b - a, g0 = s > 0 ? a0 : a0 - da;
    C.push({ c: c0, r: k * cv.cerchio.r, a0: g0, a1: g0 + da, tipo: tipo }); return;
   }
   K.push({ p: P, tipo: tipo });
  }
  var corr = opz.sezione && !c.tagliato;
  for (i = 0; i < sup.length; i++) {
   if (sup[i].muta) continue;
   contorni(sup[i], l, c.box).forEach(function (cv) { tratta(cv, sup[i], null); });
   for (j = i + 1; j < sup.length; j++) if (!sup[j].muta) incroci(sup[i], sup[j], c.box).forEach(function (cv) { tratta(cv, sup[i], sup[j]); });
  }
 });
 /* nervature: nella sezione non si tratteggiano, ma la riga che le separa dal resto si vede */
 var tr = opz.sezione ? tagli(corpi, V, opz) : { tratteggi: [], zone: [], bordi: [] };
 tr.bordi.forEach(function (b) { L.push(b); });
 var R = { linee: fondiLinee(L), archi: fondiArchi(C), curve: fondiCurve(K), tratteggi: tr.tratteggi, zone: tr.zone, vista: V };
 // curva simmetrica guardata di taglio: va e torna sulla stessa linea, se ne tiene metà
 R.curve.forEach(function (c) { var n = c.p.length; if (n > 4 && c.p.every(function (q, i) { var z = c.p[n - 1 - i]; return Math.hypot(q[0] - z[0], q[1] - z[1]) < 0.02; })) c.p = c.p.slice(0, (n >> 1) + 1); });
 // una curva dello spazio può proiettarsi esattamente sopra un cerchio o una riga già disegnati: è la stessa linea, non se ne aggiunge un'altra
 R.curve = R.curve.filter(function (c) { return !c.p.every(function (p) { return R.archi.some(function (a) { return (a.tipo === 'v' || a.tipo === c.tipo) && sullArco(p, a); }) || R.linee.some(function (l) { return (l.tipo === 'v' || l.tipo === c.tipo) && distSeg(p, l.a, l.b) < 0.01; }); }); });
 R.assi = opz.senzaAssi ? [] : assi(pezzi, V); R.box = ingombro(R); return R;
}

/* ---- fusione dei tratti sovrapposti (in vista copre nascosto) ---- */
function unisci(I) { I = I.slice().sort(function (a, b) { return a[0] - b[0]; }); var o = []; I.forEach(function (x) { var u = o[o.length - 1]; if (u && x[0] <= u[1] + 1e-4) u[1] = Math.max(u[1], x[1]); else o.push([x[0], x[1]]); }); return o; }
function togli(A, B) { var o = A.map(function (x) { return x.slice(); }); B.forEach(function (b) { var n = []; o.forEach(function (a) { if (b[1] <= a[0] || b[0] >= a[1]) { n.push(a); return; } if (b[0] > a[0]) n.push([a[0], b[0]]); if (b[1] < a[1]) n.push([b[1], a[1]]); }); o = n; }); return o; }
function fondiLinee(L) {
 var G = [];
 L.forEach(function (s) {
  var dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], m = Math.hypot(dx, dy); if (m < 1e-3) return; dx /= m; dy /= m; if (dx < -1e-9 || (Math.abs(dx) <= 1e-9 && dy < 0)) { dx = -dx; dy = -dy; }
  var off = s.a[0] * dy - s.a[1] * dx, q = null; for (var i = 0; i < G.length; i++) if (Math.abs(G[i].dx * dy - G[i].dy * dx) < 1e-5 && Math.abs(s.a[0] * G[i].dy - s.a[1] * G[i].dx - G[i].off) < 2e-3 && Math.abs(s.b[0] * G[i].dy - s.b[1] * G[i].dx - G[i].off) < 2e-3) { q = G[i]; break; }
  if (!q) { q = { dx: dx, dy: dy, off: off, v: [], n: [] }; G.push(q); }
  var a = s.a[0] * q.dx + s.a[1] * q.dy, b = s.b[0] * q.dx + s.b[1] * q.dy; q[s.tipo].push([Math.min(a, b), Math.max(a, b)]);
 });
 var out = [];
 G.forEach(function (q) { var v = unisci(q.v), n = togli(unisci(q.n), v); [[v, 'v'], [n, 'n']].forEach(function (z) { z[0].forEach(function (I) { if (I[1] - I[0] < 5e-3) return; function P(t) { return [pul(t * q.dx + q.off * q.dy), pul(t * q.dy - q.off * q.dx)]; } out.push({ a: P(I[0]), b: P(I[1]), tipo: z[1] }); }); }); });
 return out;
}
function pul(x) { var y = Math.round(x * 1e4) / 1e4; return y === 0 ? 0 : y; }
function fondiArchi(C) {
 var G = [], out = [], T = 2 * PI;
 C.forEach(function (c) { var q = null; for (var i = 0; i < G.length; i++) if (Math.hypot(G[i].c[0] - c.c[0], G[i].c[1] - c.c[1]) < 1e-3 && Math.abs(G[i].r - c.r) < 1e-3) { q = G[i]; break; } if (!q) { q = { c: c.c, r: c.r, v: [], n: [] }; G.push(q); }
  var a = ((c.a0 % T) + T) % T, b = a + Math.min(T, c.a1 - c.a0); if (b > T) { q[c.tipo].push([a, T], [0, b - T]); } else q[c.tipo].push([a, b]); });
 G.forEach(function (q) { var v = unisci(q.v), n = togli(unisci(q.n), v); [[v, 'v'], [n, 'n']].forEach(function (z) {
  var I = z[0].filter(function (x) { return x[1] - x[0] > 1e-3; }), u = I[I.length - 1]; if (I.length > 1 && I[0][0] < 1e-4 && u[1] > T - 1e-4) { u[1] = T + I[0][1]; I.shift(); }
  I.forEach(function (x) { out.push({ c: [pul(q.c[0]), pul(q.c[1])], r: pul(q.r), a0: x[0], a1: x[1], intero: x[1] - x[0] > T - 1e-3, tipo: z[1] }); }); }); });
 return out;
}
function sullArco(p, a) { if (Math.abs(Math.hypot(p[0] - a.c[0], p[1] - a.c[1]) - a.r) > 0.01) return false; var t = Math.atan2(p[1] - a.c[1], p[0] - a.c[0]), e = 0.01 / a.r; while (t < a.a0 - e) t += 2 * PI; while (t > a.a0 + 2 * PI - e) t -= 2 * PI; return t <= a.a1 + e; }
function distSeg(p, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], m = dx * dx + dy * dy, t = m ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / m)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
function fondiCurve(K) {
 var out = [];
 function coperta(p) { for (var i = 0; i < out.length; i++) { var c = out[i], b = c.bb; if (p[0] < b[0] - 0.05 || p[0] > b[2] + 0.05 || p[1] < b[1] - 0.05 || p[1] > b[3] + 0.05) continue; for (var j = 0; j + 1 < c.p.length; j++) if (distSeg(p, c.p[j], c.p[j + 1]) < 0.03) return true; } return false; }
 ['v', 'n'].forEach(function (tp) {
  K.filter(function (c) { return c.tipo === tp; }).forEach(function (c) {
   var run = [], nuovi = [];
   function chiudi() { if (run.length > 1) { var L = 0; for (var i = 1; i < run.length; i++) L += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]); if (L > 0.05) nuovi.push(run); } run = []; }
   for (var i = 0; i + 1 < c.p.length; i++) { var a = c.p[i], b = c.p[i + 1]; if (coperta([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])) chiudi(); else { if (!run.length) run.push(a); run.push(b); } } chiudi();
   nuovi.forEach(function (p) { var bb = [Infinity, Infinity, -Infinity, -Infinity]; p.forEach(function (q) { bb[0] = Math.min(bb[0], q[0]); bb[1] = Math.min(bb[1], q[1]); bb[2] = Math.max(bb[2], q[0]); bb[3] = Math.max(bb[3], q[1]); }); out.push({ p: p, tipo: tp, bb: bb }); });
  });
 });
 // pezzetti isolati sotto 0,5 mm: nascono dove due superfici si toccano appena (tangenza), non sono spigoli da disegnare
 function lung(c) { var L = 0; for (var i = 1; i < c.p.length; i++) L += Math.hypot(c.p[i][0] - c.p[i - 1][0], c.p[i][1] - c.p[i - 1][1]); return L; }
 return out.filter(function (c) { if (lung(c) > 0.5) return true; var e = [c.p[0], c.p[c.p.length - 1]]; return out.some(function (d) { return d !== c && lung(d) > 0.5 && [d.p[0], d.p[d.p.length - 1]].some(function (q) { return e.some(function (x) { return Math.hypot(q[0] - x[0], q[1] - x[1]) < 0.1; }); }); }); });
}

/* ---- zone tagliate e tratteggio: righe parallele nel piano di taglio, intersecate col materiale ---- */
function tagli(corpi, V, opz) {
 var tratteggi = [], zone = [], bordi = [], n = 0;
 corpi.forEach(function (c) {
  if (!c.tagliato) return; var p = c.pezzo, s0 = p.solido, nerv = p.nervature ? p.senzaNervature : null, s = nerv || s0, sup = superfici(s);
  var ang = p.tratteggio ? p.tratteggio.ang : (n % 2 ? 135 : 45), passo = p.tratteggio ? p.tratteggio.passo : 3; n++;
  opz.sezione.tratti.forEach(function (t) {
   var a = t[0] === null || t[0] === undefined ? -1e4 : t[0], b = t[1] === null || t[1] === undefined ? 1e4 : t[1], prof = t[2] + 1e-4;
   function righe(dir, ps) { // segmenti di materiale (coordinate del foglio) sulle rette di direzione dir
    var d = [Math.cos(dir), Math.sin(dir)], nn = [-d[1], d[0]], R = raggio2(s.box, V), out = [];
    for (var o = -Math.ceil(R / ps) * ps + ps * 0.37; o <= R; o += ps) {
     var O2 = [nn[0] * o, nn[1] * o], O = add(mul(prof, V.l), add(mul(O2[0], V.r), mul(O2[1], V.u))), D = add(mul(d[0], V.r), mul(d[1], V.u)), t0 = -R, t1 = R;
     if (Math.abs(d[0]) > 1e-9) { var p0 = (a - O2[0]) / d[0], p1 = (b - O2[0]) / d[0]; t0 = Math.max(t0, Math.min(p0, p1)); t1 = Math.min(t1, Math.max(p0, p1)); } else if (O2[0] < a || O2[0] > b) continue;
     if (t1 <= t0) continue;
     intervalli(s, sup, O, D, t0, t1).forEach(function (I) { out.push({ o: o, i: I, a: [O2[0] + I[0] * d[0], O2[1] + I[0] * d[1]], b: [O2[0] + I[1] * d[0], O2[1] + I[1] * d[1]] }); });
    }
    return out;
   }
   righe(ang * PI / 180, passo).forEach(function (x) { tratteggi.push({ a: x.a, b: x.b, pezzo: p.nome }); });
   zoneDa(righe(0, 0.5), 0.5).forEach(function (z) { z.pezzo = p.nome; zone.push(z); });
  });
  if (nerv) { // contorno del taglio senza le nervature, dove la nervatura c'è
   var q = vista([{ solido: s }], V, { sezione: opz.sezione, senzaAssi: true, soloVisibili: true }), pieno = superfici(s0);
   q.linee.forEach(function (L) { var m = Math.max(1, Math.ceil(Math.hypot(L.b[0] - L.a[0], L.b[1] - L.a[1]))); for (var i = 0; i < m; i++) { var A = lerp(L.a, L.b, i / m), B = lerp(L.a, L.b, (i + 1) / m), M = lerp(A, B, 0.5); opz.sezione.tratti.forEach(function (t) { if ((t[0] === null || t[0] === undefined || M[0] > t[0]) && (t[1] === null || t[1] === undefined || M[0] < t[1])) { var X = add(mul(t[2] + 1e-4, V.l), add(mul(M[0], V.r), mul(M[1], V.u))), h = unit([L.a[1] - L.b[1], L.b[0] - L.a[0], 0]), d = add(mul(EPS * h[0], V.r), mul(EPS * h[1], V.u)), X1 = add(X, d), X2 = sub(X, d); if (s.dentro(X1) !== s.dentro(X2) && s0.dentro(X1) && s0.dentro(X2)) bordi.push({ a: A, b: B, tipo: 'v' }); } }); } });
  }
 });
 return { tratteggi: tratteggi, zone: fondiZone(zone), bordi: bordi };
}
function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
function raggio2(box, V) { var m = 0; for (var i = 0; i < 8; i++) { var X = [box[i & 1][0], box[i >> 1 & 1][1], box[i >> 2 & 1][2]]; m = Math.max(m, Math.hypot(dot(X, V.r), dot(X, V.u))); } return m + 1; }
/* zone connesse: unisce le righe orizzontali vicine che si sovrappongono */
function zoneDa(R, ps) {
 var par = R.map(function (_, i) { return i; }); function f(i) { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }
 for (var i = 0; i < R.length; i++) for (var j = i + 1; j < R.length; j++) { var dy = R[j].a[1] - R[i].a[1]; if (dy > ps * 1.5) break; if (dy < ps * 0.5) continue; if (R[i].a[0] < R[j].b[0] - 1e-3 && R[j].a[0] < R[i].b[0] - 1e-3) par[f(i)] = f(j); }
 var Z = {}; R.forEach(function (r, i) { var k = f(i); (Z[k] = Z[k] || { righe: [], area: 0, ps: ps }).righe.push([r.a[1], r.a[0], r.b[0]]); Z[k].area += (r.b[0] - r.a[0]) * ps; });
 return Object.keys(Z).map(function (k) { return Z[k]; }).filter(function (z) { return z.area > 0.5; });
}
/* zone dello stesso pezzo che si toccano lungo il gradino di una sezione a piani paralleli: sono una zona sola */
function fondiZone(Z) {
 var cambiato = true;
 function tocca(a, b) { return a.pezzo === b.pezzo && a.righe.some(function (r) { return b.righe.some(function (s) { return Math.abs(r[0] - s[0]) < 1e-6 && (Math.abs(r[2] - s[1]) < 1e-3 || Math.abs(s[2] - r[1]) < 1e-3); }); }); }
 while (cambiato) { cambiato = false; for (var i = 0; i < Z.length && !cambiato; i++) for (var j = i + 1; j < Z.length; j++) if (tocca(Z[i], Z[j])) { Z[i].righe = Z[i].righe.concat(Z[j].righe); Z[i].area += Z[j].area; Z.splice(j, 1); cambiato = true; break; } }
 return Z;
}
function inZona(z, p) { return z.righe.some(function (r) { return Math.abs(r[0] - p[1]) <= z.ps * 0.5 + 1e-9 && p[0] >= r[1] && p[0] <= r[2]; }); }

/* ---- assi di cilindri e coni ---- */
function assi(pezzi, V) {
 var L = [], k = V.scala || 1, e = 3;
 pezzi.forEach(function (p) { primDi(p.solido).forEach(function (q) {
  if (!q.asse || q.asse.no || q.senzaAsse) return; var A = q.asse, a = pro(A.c), b = pro(mad(A.c, A.h, A.a)), m = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (m < 1e-6) { var R = k * A.r + e; L.push({ a: [a[0] - R, a[1]], b: [a[0] + R, a[1]] }, { a: [a[0], a[1] - R], b: [a[0], a[1] + R] }); return; }
  var u = [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; L.push({ a: [a[0] - e * u[0], a[1] - e * u[1]], b: [b[0] + e * u[0], b[1] + e * u[1]] });
 }); });
 function pro(X) { return [k * dot(X, V.r), k * dot(X, V.u)]; }
 return fondiLinee(L.map(function (s) { s.tipo = 'v'; return s; })).map(function (s) { s.tipo = 'a'; return s; });
}
function ingombro(R) { var b = [Infinity, Infinity, -Infinity, -Infinity]; function p(x) { b[0] = Math.min(b[0], x[0]); b[1] = Math.min(b[1], x[1]); b[2] = Math.max(b[2], x[0]); b[3] = Math.max(b[3], x[1]); }
 R.linee.forEach(function (s) { p(s.a); p(s.b); }); R.archi.forEach(function (c) { for (var i = 0; i <= 24; i++) { var t = c.a0 + (c.a1 - c.a0) * i / 24; p([c.c[0] + c.r * Math.cos(t), c.c[1] + c.r * Math.sin(t)]); } }); R.curve.forEach(function (c) { c.p.forEach(p); }); return b; }

g.DisSolidi = { scatola: scatola, prisma: prisma, cilindro: cilindro, cono: cono, sfera: sfera, semispazio: semispazio, unione: unione, meno: meno, inter: inter, vista: vista, taglia: taglia, VISTE: VISTE, isometrica: isometrica, inZona: inZona, intervalli: intervalli, superfici: superfici,
 _radici: radici, _vec: { dot: dot, sub: sub, add: add, mul: mul, mad: mad, cross: cross, len: len, unit: unit, base: base }, _geo: { unisci: unisci, togli: togli, distSeg: distSeg, incroci: incroci, contorni: contorni, normale: normale, fondiLinee: fondiLinee, fondiArchi: fondiArchi, stessa: stessa } };
if (typeof module !== 'undefined') module.exports = g.DisSolidi;
})(typeof window !== 'undefined' ? window : globalThis);
