/* Analisi II · disegni delle pagine di teoria (DisII): stringhe SVG, solo funzioni pure. Usa TEORIA (js/core/teoria.js).
 * DisII.piano(o): assi, curve parametriche, zone, campi e curve di livello. o = { w, h (se manca: stessa scala sui due assi), alt, x: [da, a], y: [da, a],
 *   tx / ty: [[valore, scritta]], assi: false, zone: [{ P: punti | p: t → [x, y], a, b, c, op }], liv: [{ f, v: [valori], c, w }], campo: { f: (x, y) → [u, v], n, k, c },
 *   curve: [{ p: t → [x, y] oppure f: x → y, a, b, c, tr, w }], seg, fre: [[x1, y1, x2, y2, colore, tratteggio]], punti: [[x, y, colore, vuoto]], testi: [[x, y, scritta, opzioni]] }
 * DisII.spazio(o): figura nello spazio in proiezione parallela. o = { w, h, alt, g: [giro, altezza] in gradi, s: px per unità, o: [cx, cy], assi: lunghezza o [x, y, z],
 *   sup: [{ p: (u, v) → [x, y, z], u: [da, a, n], v: [da, a, m], c, op }], curve: [{ p, a, b, c, tr, w }], fre: [[A, B, colore, scritta]], seg: [[A, B, colore, tratteggio]], punti: [[P, colore, scritta]], testi: [[P, scritta, opzioni]] } */
(function (g) {
'use strict';
var T = g.TEORIA; if (!T) return;
var C = T.C, D = {}, n1 = function (x) { return +x.toFixed(1); };
function cer(x, y, c, vuoto) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="4.5" fill="' + (vuoto ? 'var(--bg)' : c) + '" stroke="' + c + '" stroke-width="2"/>'; }
function via(P, c, w, tr) { return '<polyline points="' + P.map(function (p) { return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2.5) + '" stroke-linejoin="round"' + (tr ? ' stroke-dasharray="6 4"' : '') + '/>'; }
function pieno(P, c, op, bordo) { return '<polygon points="' + P.map(function (p) { return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '" fill="' + c + '" fill-opacity="' + op + '"' + (bordo ? ' stroke="' + c + '" stroke-opacity=".55" stroke-width=".8"' : '') + '/>'; }
/* tratti di f = v dentro la finestra: quadretti con il segno negli angoli */
D.livello = function (f, v, x, y, n) {
 var L = [], m = n || 60, i, j, V = [], hx = (x[1] - x[0]) / m, hy = (y[1] - y[0]) / m;
 for (j = 0; j <= m; j++) { V.push([]); for (i = 0; i <= m; i++) V[j].push(f(x[0] + i * hx, y[0] + j * hy) - v || 1e-12); }
 for (j = 0; j < m; j++) for (i = 0; i < m; i++) { var X = x[0] + i * hx, Y = y[0] + j * hy, a = V[j][i], b = V[j][i + 1], c = V[j + 1][i + 1], d = V[j + 1][i], P = []; [[a, b, X, Y, hx, 0], [b, c, X + hx, Y, 0, hy], [d, c, X, Y + hy, hx, 0], [a, d, X, Y, 0, hy]].forEach(function (q) { if (isFinite(q[0]) && isFinite(q[1]) && (q[0] > 0) !== (q[1] > 0)) { var t = q[0] / (q[0] - q[1]); P.push([q[2] + t * q[4], q[3] + t * q[5]]); } }); for (var k = 0; k + 1 < P.length; k += 2) L.push([P[k], P[k + 1]]); }
 return L;
};
D.piano = function (o) {
 var W = o.w || 330, m = 12, H = o.h || Math.round(2 * m + (W - 2 * m) * (o.y[1] - o.y[0]) / (o.x[1] - o.x[0])), h = '';
 var X = function (v) { return m + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - 2 * m); }, Y = function (v) { return H - m - (v - o.y[0]) / (o.y[1] - o.y[0]) * (H - 2 * m); }, q = function (p) { return [X(p[0]), Y(p[1])]; };
 function punti(c) { var P = [], i, n = c.n || 90, t; for (i = 0; i <= n; i++) { t = c.a + (c.b - c.a) * i / n; P.push(q(c.f ? [t, c.f(t)] : c.p(t))); } return P; }
 (o.zone || []).forEach(function (z) { h += pieno(z.P ? z.P.map(q) : punti(z), z.c || C.ok, z.op || 0.22); });
 if (o.assi !== false) {
  var ax = Math.max(o.x[0], Math.min(o.x[1], 0)), ay = Math.max(o.y[0], Math.min(o.y[1], 0));
  h += T.freccia(4, Y(ay), W - 3, Y(ay), C.mu) + T.freccia(X(ax), H - 4, X(ax), 4, C.mu);
  (o.tx || []).forEach(function (t) { h += T.linea(X(t[0]), Y(ay) - 4, X(t[0]), Y(ay) + 4, C.mu) + T.scritta(X(t[0]), Y(ay) + (t[2] ? -8 : 18), t[1], { a: 'middle', g: 13 }); });
  (o.ty || []).forEach(function (t) { h += T.linea(X(ax) - 4, Y(t[0]), X(ax) + 4, Y(t[0]), C.mu) + T.scritta(X(ax) + (t[2] ? 8 : -7), Y(t[0]) + 5, t[1], { a: t[2] ? 'start' : 'end', g: 13 }); });
  if (o.nx !== '') h += T.scritta(W - 6, Y(ay) - 8, o.nx || 'x', { a: 'end', g: 13, c: C.mu }); if (o.ny !== '') h += T.scritta(X(ax) + 8, 16, o.ny || 'y', { g: 13, c: C.mu });
 }
 (o.liv || []).forEach(function (l) { l.v.forEach(function (v) { var d = D.livello(l.f, v, o.x, o.y, l.n).map(function (s) { var a = q(s[0]), b = q(s[1]); return 'M' + n1(a[0]) + ' ' + n1(a[1]) + 'L' + n1(b[0]) + ' ' + n1(b[1]); }).join(''); if (d) h += '<path d="' + d + '" fill="none" stroke="' + (l.c || C.p) + '" stroke-width="' + (l.w || 1.6) + '" stroke-linecap="round"/>'; }); });
 if (o.campo) { var n = o.campo.n || 7, i, j, k = o.campo.k || 0.3; for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var x = o.x[0] + (i + 0.5) * (o.x[1] - o.x[0]) / n, y = o.y[0] + (j + 0.5) * (o.y[1] - o.y[0]) / n, F = o.campo.f(x, y), l = Math.hypot(F[0], F[1]); if (!(l > 1e-6) || !isFinite(l) || o.campo.se && !o.campo.se(x, y)) continue; h += '<g opacity="' + (o.campo.op || 0.75) + '">' + T.freccia(X(x), Y(y), X(x + k * F[0]), Y(y + k * F[1]), o.campo.c || C.d) + '</g>'; } }
 (o.seg || []).forEach(function (s) { h += T.linea(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), s[4] || C.mu, s[5], s[6]); });
 (o.curve || []).forEach(function (c) { h += via(punti(c), c.c || C.p, c.w, c.tr); });
 (o.fre || []).forEach(function (s) { h += T.freccia(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), s[4] || C.s, s[5]); });
 (o.punti || []).forEach(function (p) { h += cer(X(p[0]), Y(p[1]), p[2] || C.s, p[3]); });
 (o.testi || []).forEach(function (t) { h += T.scritta(n1(X(t[0])), n1(Y(t[1])), t[2], Object.assign({ g: 13.5 }, t[3])); });
 return T.svg(W, H, o.alt, h);
};
D.spazio = function (o) {
 var W = o.w || 330, H = o.h || 220, G = o.g || [30, 22], a = G[0] * Math.PI / 180, e = G[1] * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e), O = o.o || [W / 2, H * 0.62], s = o.s || 50, h = '', Q = [];
 function pr(v) { var x = -sa * v[0] + ca * v[1], d = ca * v[0] + sa * v[1]; return [O[0] + s * x, O[1] - s * (v[2] * ce - d * se), d * ce + v[2] * se]; }
 if (o.assi !== 0) { var R = Array.isArray(o.assi) ? o.assi : [o.assi || 2, o.assi || 2, o.assi || 2], P0 = pr([0, 0, 0]); [[R[0], 0, 0], [0, R[1], 0], [0, 0, R[2]]].forEach(function (v, i) { var p = pr(v), l = Math.hypot(p[0] - P0[0], p[1] - P0[1]) || 1; h += T.freccia(P0[0], P0[1], p[0], p[1], C.mu) + T.scritta(n1(p[0] + 11 * (p[0] - P0[0]) / l), n1(p[1] + 11 * (p[1] - P0[1]) / l + 4), 'xyz'[i], { a: 'middle', g: 13, c: C.mu }); }); }
 (o.sup || []).forEach(function (f) { var n = f.u[2] || 12, m = f.v[2] || 12, i, j, U = function (i) { return f.u[0] + (f.u[1] - f.u[0]) * i / n; }, V = function (j) { return f.v[0] + (f.v[1] - f.v[0]) * j / m; }; for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var P = [f.p(U(i), V(j)), f.p(U(i + 1), V(j)), f.p(U(i + 1), V(j + 1)), f.p(U(i), V(j + 1))].map(pr); Q.push([P[0][2] + P[1][2] + P[2][2] + P[3][2], P, f.c || C.p, f.op || 0.2]); } });
 Q.sort(function (p, q) { return p[0] - q[0]; }).forEach(function (q) { h += pieno(q[1], q[2], q[3], 1); });
 (o.seg || []).forEach(function (l) { var p = pr(l[0]), q = pr(l[1]); h += T.linea(p[0], p[1], q[0], q[1], l[2] || C.mu, l[3]); });
 (o.curve || []).forEach(function (c) { var P = [], i, n = c.n || 80; for (i = 0; i <= n; i++) P.push(pr(c.p(c.a + (c.b - c.a) * i / n))); h += via(P, c.c || C.s, c.w, c.tr); });
 (o.fre || []).forEach(function (l) { var p = pr(l[0]), q = pr(l[1]), k = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; h += T.freccia(p[0], p[1], q[0], q[1], l[2] || C.s) + (l[3] ? T.scritta(n1(q[0] + 13 * (q[0] - p[0]) / k), n1(q[1] + 13 * (q[1] - p[1]) / k + 5), l[3], { a: 'middle', c: l[2] || C.s, b: 1 }) : ''); });
 (o.punti || []).forEach(function (p) { var q = pr(p[0]); h += cer(q[0], q[1], p[1] || C.s) + (p[2] ? T.scritta(n1(q[0] + 9), n1(q[1] - 7), p[2], { c: p[1] || C.s, b: 1 }) : ''); });
 (o.testi || []).forEach(function (t) { var q = pr(t[0]); h += T.scritta(n1(q[0]), n1(q[1]), t[1], Object.assign({ g: 13.5 }, t[2])); });
 return T.svg(W, H, o.alt, h);
};
g.DisII = D;
if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
