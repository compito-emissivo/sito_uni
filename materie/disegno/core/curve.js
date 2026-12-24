/* Disegno tecnico · curve disegnate per punti (DisCurve): la linea liscia che passa per i punti segnati e il confronto con la curva esatta.
 *  liscia(P, chiusa) → spezzata fitta. Spline cubica con parametro = radice della corda (non fa pance dove i punti si infittiscono) ed estremi
 *    "not-a-knot": con punti giusti ogni 4–6 mm resta entro pochi centesimi dalle curve vere, quindi lo scarto misurato è quello dei punti segnati.
 *  confronta(attese, mie, opz) → { giuste, mancanti, sbagliate, troppo, scarto }: attese [{ p: spezzata, tipo, fatta }], mie [{ p, t }].
 *    Si confrontano punti ogni mezzo millimetro: distanza fino a TOL (1 mm) e stessa direzione. fatta = già disegnata con riga o compasso:
 *    una curva ci può passare sopra ma non serve. scarto = { max, medio, dove } tra le curve segnate e quelle vere, anche oltre la tolleranza.
 * Funzioni pure, provate in tests/curve_disegno_test.js. */
(function (g) {
'use strict';
var TOL = 1, PASSO = 0.5, LONTANO = 8, CORTO = 1.6, CELLA = 4;
function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

/* ---------- linea liscia per i punti ---------- */
/* derivate seconde della spline per i valori v ai parametri t; sistema quasi a tre diagonali, risolto con il perno */
function seconde(t, v) {
 var n = t.length, A = [], b = [], i, j, k, d = []; for (i = 0; i < n - 1; i++) d.push(t[i + 1] - t[i]);
 for (i = 0; i < n; i++) { A.push(new Float64Array(n)); b.push(0); }
 for (i = 1; i < n - 1; i++) { A[i][i - 1] = d[i - 1]; A[i][i] = 2 * (d[i - 1] + d[i]); A[i][i + 1] = d[i]; b[i] = 6 * ((v[i + 1] - v[i]) / d[i] - (v[i] - v[i - 1]) / d[i - 1]); }
 if (n > 3) { A[0][0] = d[1]; A[0][1] = -(d[0] + d[1]); A[0][2] = d[0]; A[n - 1][n - 3] = d[n - 2]; A[n - 1][n - 2] = -(d[n - 3] + d[n - 2]); A[n - 1][n - 1] = d[n - 3]; } // stessa cubica nei primi due tratti e negli ultimi due
 else { A[0][0] = 1; A[0][1] = -1; A[n - 1][n - 1] = 1; A[n - 1][n - 2] = -1; } // tre punti: una parabola sola
 for (k = 0; k < n; k++) {
  var p = k; for (i = k + 1; i < Math.min(n, k + 4); i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
  var r = A[k]; A[k] = A[p]; A[p] = r; var w = b[k]; b[k] = b[p]; b[p] = w;
  for (i = k + 1; i < n; i++) { var f = A[i][k] / A[k][k]; if (!f) continue; for (j = k; j < n; j++) A[i][j] -= f * A[k][j]; b[i] -= f * b[k]; }
 }
 var M = new Float64Array(n); for (i = n - 1; i >= 0; i--) { var s = b[i]; for (j = i + 1; j < n; j++) s -= A[i][j] * M[j]; M[i] = s / A[i][i]; } return M;
}
/* punti senza doppioni vicini */
function puliti(P) { return P.filter(function (p, i) { return !i || dist(p, P[i - 1]) > 1e-6; }); }
function liscia(P, chiusa) {
 P = puliti(P); if (chiusa && P.length > 2 && dist(P[0], P[P.length - 1]) < 1e-6) P = P.slice(0, -1);
 var n = P.length; if (n < 3) return P.slice();
 var Q = P, da = 0, a = n - 1; if (chiusa) { var k = Math.min(n, 6), i0; Q = []; for (i0 = -k; i0 <= n + k; i0++) Q.push(P[((i0 % n) + n) % n]); da = k; a = k + n; } // si ripetono i punti ai due capi e si tiene il giro di mezzo
 var t = [0], i, j; for (i = 1; i < Q.length; i++) t.push(t[i - 1] + Math.sqrt(dist(Q[i], Q[i - 1])));
 var X = seconde(t, Q.map(function (p) { return p[0]; })), Y = seconde(t, Q.map(function (p) { return p[1]; })), o = [];
 for (i = da; i < a; i++) {
  var d = t[i + 1] - t[i], m = Math.max(6, Math.min(60, Math.ceil(dist(Q[i], Q[i + 1]) / 0.4)));
  for (j = 0; j < m; j++) { var v = j / m, u = 1 - v, e = d * d / 6, eu = e * (u * u * u - u), ev = e * (v * v * v - v); o.push([u * Q[i][0] + v * Q[i + 1][0] + eu * X[i] + ev * X[i + 1], u * Q[i][1] + v * Q[i + 1][1] + eu * Y[i] + ev * Y[i + 1]]); }
 }
 o.push(Q[a].slice()); return o;
}

/* ---------- misure su una spezzata ---------- */
function lunga(p) { var s = 0; for (var i = 1; i < p.length; i++) s += dist(p[i], p[i - 1]); return s; }
/* punti ogni PASSO con la direzione: [x, y, dx, dy, progressiva] */
function campioni(p) {
 var o = [], s = 0, prox = 0, i, l, L = lunga(p), n = Math.max(1, Math.round(L / PASSO)), h = L / n;
 for (i = 1; i < p.length; i++) { l = dist(p[i], p[i - 1]); if (l < 1e-9) continue; var dx = (p[i][0] - p[i - 1][0]) / l, dy = (p[i][1] - p[i - 1][1]) / l; while (prox <= s + l + 1e-9 && o.length <= n) { var u = prox - s; o.push([p[i - 1][0] + u * dx, p[i - 1][1] + u * dy, dx, dy, prox]); prox += h; } s += l; }
 return o;
}
/* ricerca per vicinanza: caselle da CELLA mm con dentro i campioni di tutte le linee */
function cerca(linee) {
 var G = {}; linee.forEach(function (l, i) { l.c.forEach(function (q, j) { var k = Math.floor(q[0] / CELLA) + ',' + Math.floor(q[1] / CELLA); (G[k] = G[k] || []).push([i, j]); }); });
 /* per ogni linea vicina a (x, y) con direzione simile: distanza (dal tratto, non dal campione) */
 return function (x, y, dx, dy, fino) {
  var R = {}, n = Math.ceil(fino / CELLA), a = Math.floor(x / CELLA), b = Math.floor(y / CELLA), i, j;
  for (i = a - n; i <= a + n; i++) for (j = b - n; j <= b + n; j++) (G[i + ',' + j] || []).forEach(function (r) {
   var l = linee[r[0]], q = l.c[r[1]], wx = x - q[0], wy = y - q[1], s = Math.max(-PASSO, Math.min(PASSO, wx * q[2] + wy * q[3])); if ((!r[1] && s < 0) || (r[1] === l.c.length - 1 && s > 0)) s = 0;
   var d = Math.hypot(wx - s * q[2], wy - s * q[3]); if (d > fino || (d > 0.3 && Math.abs(q[2] * dx + q[3] * dy) < 0.8)) return; if (R[r[0]] === undefined || d < R[r[0]]) R[r[0]] = d;
  }); return R;
 };
}
/* tratti consecutivi con lo stesso stato; i pezzetti più corti di CORTO prendono lo stato del vicino più lungo */
function tratti(l, stato) {
 var T = [], i; for (i = 0; i < stato.length; i++) { if (T.length && T[T.length - 1].s === stato[i]) T[T.length - 1].b = i; else T.push({ s: stato[i], a: i, b: i }); }
 function lu(x) { return l.c[x.b][4] - l.c[x.a][4]; }
 for (;;) { if (T.length < 2) break; var k = -1; T.forEach(function (x, i) { if (lu(x) < CORTO && (k < 0 || lu(x) < lu(T[k]))) k = i; }); if (k < 0) break; var s = T[k - 1], d = T[k + 1], v = !s ? d : !d ? s : lu(s) >= lu(d) ? s : d; if (v === s) s.b = T[k].b; else d.a = T[k].a; T.splice(k, 1); for (i = 1; i < T.length; i++) if (T[i].s === T[i - 1].s) { T[i - 1].b = T[i].b; T.splice(i--, 1); } }
 return T.map(function (x) { return { s: x.s, p: l.c.slice(x.a, x.b + 1).map(function (q) { return [q[0], q[1]]; }), lu: lu(x) }; });
}
function confronta(attese, mie, opz) {
 var tol = opz && opz.tol || TOL, A = attese.map(function (l) { return { c: campioni(l.p), tipo: l.tipo, fatta: !!l.fatta, da: l.da }; }), M = mie.map(function (l) { return { c: campioni(l.p), t: l.t }; }), qa = cerca(A), qm = cerca(M);
 var o = { giuste: [], mancanti: [], sbagliate: [], troppo: [], scarto: { max: 0, medio: 0, dove: null } }, som = 0, n = 0;
 M.forEach(function (l, im) {
  // stato di ogni punto segnato: 1 = su una curva vera dello stesso tipo, 2 = tipo diverso, 0 = lontano
  var st = l.c.map(function (q, i) {
   var R = qa(q[0], q[1], q[2], q[3], LONTANO), bene = Infinity, altro = Infinity; Object.keys(R).forEach(function (k) { if (A[k].tipo === l.t || (l.t === 'n' && A[k].fatta)) bene = Math.min(bene, R[k]); else altro = Math.min(altro, R[k]); });
   var d = Math.min(bene, altro); if (d < Infinity) { som += d; n++; if (d > o.scarto.max) { o.scarto.max = d; o.scarto.dove = [q[0], q[1]]; o.scarto.linea = im; } } return bene <= tol ? 1 : altro <= tol ? 2 : 0;
  });
  tratti(l, st).forEach(function (x) { if (!x.s) o.troppo.push({ k: 's', t: l.t, tipo: l.t, p: x.p, lu: x.lu }); });
 });
 o.scarto.medio = n ? som / n : 0;
 A.forEach(function (l) {
  if (l.fatta) return;
  var st = l.c.map(function (q) { var R = qm(q[0], q[1], q[2], q[3], tol), s = 0; Object.keys(R).forEach(function (k) { if (M[k].t === l.tipo) s = 1; else if (!s) s = 2; }); return s; });
  tratti(l, st).forEach(function (x) { var e = { k: 's', t: l.tipo, tipo: l.tipo, p: x.p, lu: x.lu, da: l.da }; if (x.s === 1) o.giuste.push(e); else if (x.s === 2) { e.usata = l.tipo === 'v' ? 'n' : 'v'; o.sbagliate.push(e); } else if (x.lu >= CORTO || l.c[l.c.length - 1][4] < CORTO) o.mancanti.push(e); });
 });
 return o;
}
/* distanza di un punto da una spezzata */
function lontano(q, p) { var m = Infinity; for (var i = 1; i < p.length; i++) { var a = p[i - 1], dx = p[i][0] - a[0], dy = p[i][1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l)) : 0, d = Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); if (d < m) m = d; } return m; }

g.DisCurve = { liscia: liscia, confronta: confronta, lontano: lontano, lunga: lunga, TOL: TOL };
if (typeof module !== 'undefined') module.exports = g.DisCurve;
})(typeof window !== 'undefined' ? window : globalThis);
