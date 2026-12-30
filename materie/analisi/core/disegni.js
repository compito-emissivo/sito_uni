/* Analisi · disegni delle pagine di teoria (AnDis): stringhe SVG, solo funzioni pure. Usa TEORIA (js/core/teoria.js).
 * piano(o) = assi cartesiani che passano per lo zero. o = { w, h, alt, x: [da, a], y: [da, a], tx / ty: [[valore, scritta]],
 *   curve: [{ f, da, a, c, tr, w }], aree: [{ f, g, da, a, c }], seg: [[x1, y1, x2, y2, colore, tratteggio]], fre: [[x1, y1, x2, y2, colore]],
 *   punti: [[x, y, colore, vuoto]], testi: [[x, y, scritta, opzioni]], nx / ny: nomi degli assi, assi: false per non disegnarli }
 *   una curva che esce dalla finestra o non è definita si interrompe.
 * retta(o) = retta dei numeri. o = { w, h, alt, x: [da, a], y: altezza della retta, tacche: [[valore, scritta]],
 *   tratti: [[da, a, colore, scritta, estremo sinistro pieno, estremo destro pieno, quota]], punti: [[valore, colore, scritta, vuoto, quota]], testi } */
(function (g) {
'use strict';
var T = g.TEORIA; if (!T) return;
var C = T.C, D = {}, n1 = function (x) { return +x.toFixed(1); };
D.cerchio = function (x, y, c, vuoto, r) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + (r || 4.5) + '" fill="' + (vuoto ? 'var(--bg)' : c || C.p) + '" stroke="' + (c || C.p) + '" stroke-width="2"/>'; };
D.piano = function (o) {
 var W = o.w || 330, H = o.h || 220, m = 12, X = function (v) { return m + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - 2 * m); }, Y = function (v) { return H - m - (v - o.y[0]) / (o.y[1] - o.y[0]) * (H - 2 * m); }, h = '', NP = o.n || 240;
 var dentro = function (y) { return isFinite(y) && y >= o.y[0] && y <= o.y[1]; };
 (o.aree || []).forEach(function (a) { var P = [], Q = [], i, x, k = function (v) { return Math.max(o.y[0], Math.min(o.y[1], v)); }; for (i = 0; i <= 80; i++) { x = a.da + (a.a - a.da) * i / 80; P.push(n1(X(x)) + ',' + n1(Y(k(a.f(x))))); Q.unshift(n1(X(x)) + ',' + n1(Y(k(a.g ? a.g(x) : 0)))); } h += '<polygon points="' + P.concat(Q).join(' ') + '" fill="' + (a.c || C.ok) + '" fill-opacity=".25"/>'; });
 if (o.assi !== false) {
  var ax = Math.max(o.x[0], Math.min(o.x[1], 0)), ay = Math.max(o.y[0], Math.min(o.y[1], 0));
  h += T.freccia(4, Y(ay), W - 3, Y(ay), C.mu) + T.freccia(X(ax), H - 4, X(ax), 4, C.mu);
  (o.tx || []).forEach(function (t) { h += T.linea(X(t[0]), Y(ay) - 4, X(t[0]), Y(ay) + 4, C.mu) + T.scritta(X(t[0]), Y(ay) + (t[2] ? -8 : 18), t[1], { a: 'middle', g: 13 }); });
  (o.ty || []).forEach(function (t) { h += T.linea(X(ax) - 4, Y(t[0]), X(ax) + 4, Y(t[0]), C.mu) + T.scritta(X(ax) + (t[2] ? 8 : -7), Y(t[0]) + 5, t[1], { a: t[2] ? 'start' : 'end', g: 13 }); });
  if (o.nx !== '') h += T.scritta(W - 6, Y(ay) - 8, o.nx || 'x', { a: 'end', g: 13, c: C.mu }); if (o.ny !== '') h += T.scritta(X(ax) + 8, 16, o.ny || 'y', { g: 13, c: C.mu });
 }
 (o.seg || []).forEach(function (s) { h += T.linea(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), s[4] || C.mu, s[5], s[6]); });
 (o.fre || []).forEach(function (s) { h += T.freccia(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), s[4] || C.s, s[5]); });
 (o.curve || []).forEach(function (c) {
  var a = c.da === undefined ? o.x[0] : c.da, b = c.a === undefined ? o.x[1] : c.a, R = [], cor = [], px, py, i, x, y, bordo;
  var via = function () { if (cor.length > 1) R.push(cor); cor = []; }, taglio = function (x1, y1, x2, y2) { bordo = (y1 > o.y[1] || y2 > o.y[1]) ? o.y[1] : o.y[0]; return [x1 + (bordo - y1) / (y2 - y1) * (x2 - x1), bordo]; };
  for (i = 0; i <= NP; i++) {
   x = a + (b - a) * i / NP; y = c.f(x);
   if (!isFinite(y) || (i && isFinite(py) && Math.abs(y - py) > (o.y[1] - o.y[0]))) { via(); }
   else if (dentro(y)) { if (i && isFinite(py) && !dentro(py)) cor.push(taglio(px, py, x, y)); cor.push([x, y]); }
   else { if (i && dentro(py)) cor.push(taglio(px, py, x, y)); via(); }
   px = x; py = y;
  }
  via(); R.forEach(function (r) { h += '<polyline points="' + r.map(function (p) { return n1(X(p[0])) + ',' + n1(Y(p[1])); }).join(' ') + '" fill="none" stroke="' + (c.c || C.p) + '" stroke-width="' + (c.w || 2.5) + '" stroke-linejoin="round"' + (c.tr ? ' stroke-dasharray="6 4"' : '') + '/>'; });
 });
 (o.punti || []).forEach(function (p) { h += D.cerchio(X(p[0]), Y(p[1]), p[2] || C.s, p[3], p[4]); });
 (o.testi || []).forEach(function (t) { h += T.scritta(n1(X(t[0])), n1(Y(t[1])), t[2], Object.assign({ g: 13.5 }, t[3])); });
 return T.svg(W, H, o.alt, h);
};
D.retta = function (o) {
 var W = o.w || 330, H = o.h || 110, y = o.y || H - 34, X = function (v) { return 18 + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - 36); }, h = T.freccia(4, y, W - 3, y, C.mu);
 (o.tacche || []).forEach(function (t) { h += T.linea(X(t[0]), y - 5, X(t[0]), y + 5, C.mu) + T.scritta(X(t[0]), y + 21, t[1], { a: 'middle', g: 13, c: t[2] || C.tx }); });
 (o.tratti || []).forEach(function (t) { var q = y - (t[6] || 0); h += T.linea(X(t[0]), q, X(t[1]), q, t[2] || C.p, 0, 6) + (t[4] === undefined ? '' : D.cerchio(X(t[0]), q, t[2], !t[4], 5)) + (t[5] === undefined ? '' : D.cerchio(X(t[1]), q, t[2], !t[5], 5)) + (t[3] ? T.scritta(X((t[0] + t[1]) / 2), q - 13, t[3], { a: 'middle', c: t[2], b: 1 }) : ''); });
 (o.punti || []).forEach(function (p) { var q = y - (p[4] || 0); h += D.cerchio(X(p[0]), q, p[1] || C.s, p[3], 4.5) + (p[2] ? T.scritta(X(p[0]), q - 12, p[2], { a: 'middle', c: p[1], b: 1 }) : ''); });
 (o.testi || []).forEach(function (t) { h += T.scritta(n1(X(t[0])), t[1], t[2], Object.assign({ a: 'middle', g: 13.5 }, t[3])); });
 return T.svg(W, H, o.alt, h);
};
g.AnDis = D;
if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
