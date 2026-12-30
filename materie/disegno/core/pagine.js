/* Attrezzi per le pagine di teoria di Disegno. Coordinate come nelle slide: x da π₃ (verso sinistra), y da π₂ (verso chi guarda), z da π₁ (verso l'alto).
   foglio(...) = i tre piani aperti (metodo di Monge); diedro(...) = gli stessi piani nello spazio, in assonometria. I punti si danno sempre in 3D: le proiezioni le calcola lui. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, N = '₀₁₂₃', D = {}, COL = [0, C.p, C.s, C.d];
D.COL = COL;
D.pr = function (P, i) { return i === 1 ? [-P[0], -P[1]] : i === 2 ? [-P[0], P[2]] : [P[1], P[2]]; };
D.li = function (a, b, c, tr, w) { return L(+a[0].toFixed(1), +a[1].toFixed(1), +b[0].toFixed(1), +b[1].toFixed(1), c, tr, w); };
D.tx = function (p, dx, dy, t, o) { return s(+(p[0] + dx).toFixed(1), +(p[1] + dy).toFixed(1), t, o || {}); };
D.po = function (p, c, r) { return T.palla(+p[0].toFixed(1), +p[1].toFixed(1), r || 3.6, c); };
D.area = function (Q, c, op, tr) { return '<polygon points="' + Q.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="' + c + '" fill-opacity="' + (op === undefined ? 0.16 : op) + '" stroke="' + c + '" stroke-width="2"' + (tr ? ' stroke-dasharray="5 4"' : '') + '/>'; };
/* o: {w, h, ox, oy, u, alt, senza: 1 = niente nomi dei piani, giu = spazio sotto per una scritta}; d(q, k): q(P, i) = proiezione i del punto P sullo schermo, k(a, b) = punto qualsiasi del foglio */
D.foglio = function (o, d) {
 var k = function (a, b) { return [o.ox + a * o.u, o.oy - b * o.u]; }, q = function (P, i) { var v = D.pr(P, i); return k(v[0], v[1]); };
 return T.svg(o.w, o.h, o.alt, L(6, o.oy, o.w - 6, o.oy, C.mu, 0, 1.6) + L(o.ox, 6, o.ox, o.h - (o.giu || 6), C.mu, 0, 1.6) + (o.senza ? '' : s(8, 18, 'π₂', { c: C.mu }) + s(8, o.h - 8, 'π₁', { c: C.mu }) + s(o.w - 8, 18, 'π₃', { a: 'end', c: C.mu })) + s(o.ox + 5, o.oy + 14, 'O', { c: C.mu, g: 13 }) + d(q, k));
};
/* linee di richiamo di P: P₁–P₂ in verticale, P₂–P₃ in orizzontale, P₁–P₃ con l'arco di centro O */
D.richiami = function (o, P) {
 var k = function (a, b) { return [o.ox + a * o.u, o.oy - b * o.u]; }, x = P[0], y = P[1], z = P[2], f = function (a, b) { return D.li(a, b, C.mu, 1, 1); };
 return f(k(-x, -y), k(-x, z)) + f(k(-x, z), k(y, z)) + f(k(-x, -y), k(0, -y)) + f(k(y, 0), k(y, z)) + (y > 0 ? T.via(function (t) { return k(y * Math.sin(t), -y * Math.cos(t)); }, 0, Math.PI / 2, C.mu, 0, 1) : '');
};
/* o: {w, h, ox, oy, u, l: [x, y, z] lunghezze degli assi, alt}; d(p): p(x, y, z) = punto sullo schermo */
D.diedro = function (o, d) {
 var p = function (x, y, z) { return [o.ox + o.u * (-x + 0.62 * y), o.oy + o.u * (0.5 * y - z)]; }, l = o.l, a = p(0, 0, 0), X = p(l[0], 0, 0), Y = p(0, l[1], 0), Z = p(0, 0, l[2]), f = function (Q) { return '<polygon points="' + Q.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="' + C.mu + '" fill-opacity="0.07" stroke="' + C.mu + '" stroke-width="1"/>'; };
 return T.svg(o.w, o.h, o.alt, f([a, X, p(l[0], 0, l[2]), Z]) + f([a, X, p(l[0], l[1], 0), Y]) + f([a, Y, p(0, l[1], l[2]), Z]) + D.tx(p(l[0], 0, l[2]), 5, 16, 'π₂', { c: C.mu }) + D.tx(p(l[0], l[1], 0), 20, -6, 'π₁', { c: C.mu }) + D.tx(p(0, l[1], l[2]), -7, 24, 'π₃', { a: 'end', c: C.mu }) + D.tx(X, -3, -5, 'x', { a: 'end', c: C.mu }) + D.tx(Y, 6, 8, 'y', { c: C.mu }) + D.tx(Z, 0, -6, 'z', { a: 'middle', c: C.mu }) + d(p));
};
/* solido convesso V = vertici, F = facce (indici in giro), nella proiezione i: spigoli visti pieni, nascosti a tratti (un lato è visto se lo è almeno una delle sue due facce) */
D.solido = function (q, i, V, F, c, w) {
 var m = [0, 1, 2].map(function (j) { return V.reduce(function (a, v) { return a + v[j]; }, 0) / V.length; }), E = {}, asse = i === 1 ? 2 : i === 2 ? 1 : 0, su = '', giu = '';
 F.forEach(function (f) {
  var a = V[f[0]], b = V[f[1]], d = V[f[2]], u = [0, 1, 2].map(function (j) { return b[j] - a[j]; }), v = [0, 1, 2].map(function (j) { return d[j] - a[j]; }), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]), fuori = n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) + n[2] * (a[2] - m[2]) > 0 ? 1 : -1, vista = fuori * n[asse] / l > 1e-6;
  f.forEach(function (x, j) { var y = f[(j + 1) % f.length], k = Math.min(x, y) + '-' + Math.max(x, y); E[k] = E[k] || vista; });
 });
 Object.keys(E).forEach(function (k) { var e = k.split('-'), r = D.li(q(V[e[0]], i), q(V[e[1]], i), c, E[k] ? 0 : 1, E[k] ? w || 2.2 : 1.2); if (E[k]) su += r; else giu += r; });
 return giu + su;
};
/* negli esempi un passo può essere una coppia [conto, perché] */
D.V = function (o) {
 var r = {}; Object.keys(o).forEach(function (u) { r[u] = o[u]; if (o[u].pezzi) o[u].pezzi.forEach(function (x) { if (x[0] === 'es') x[3] = x[3].map(function (y) { return Array.isArray(y) ? y[0] + '<br><span class="si-te-pq">' + y[1] + '</span>' : y; }); }); }); return r;
};
g.PAGDIS = D;
})(typeof window !== 'undefined' ? window : globalThis);
