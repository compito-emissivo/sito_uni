/* Materiali strutturali · attrezzi dei laboratori (MatLab): costanti, erf, numeri scritti all'italiana, piccoli disegni sul piano di AnGraf.
 * L'impaginazione è quella di materie/analisi/core/banco.js (AnBanco).
 *  w(x, cifre) numero scritto; caso(a, b, passo) numero a caso su una griglia; num / sce = domanda numerica / a scelta
 *  curva(G, punti, q) spezzata; freccia(G, x1, y1, x2, y2, colore o q); cerchio(G, x, y, r in unità del grafico, q); scatola(G, x1, y1, x2, y2, q); barra */
(function (g) {
'use strict';
var nodo = typeof require !== 'undefined' && typeof module !== 'undefined';
var B = g.AnBanco || (nodo ? require('../../analisi/core/banco.js') : null), N = g.FisNum || (nodo ? require('../../fisica/core/num.js') : null), U = g.FisUI || (nodo ? require('../../fisica/core/ui.js') : null), COL = (g.AnGraf || (nodo ? require('../../analisi/core/grafico.js') : null) || {}).COL || {};
var L = { COL: COL, R: 8.314, kB: 1.381e-23, NA: 6.022e23, e: 1.602e-19, F: 96485, K: 273 };
L.w = function (x, c) { return N.fmt(x, c || 4); };
L.pick = U.pick; L.rnd = U.rnd;
L.caso = function (a, b, p) { p = p || 1; var n = Math.round((b - a) / p); return +(a + p * U.rnd(0, n)).toPrecision(10); };
L.num = B.numero; L.sce = B.scelta; L.zero = B.zero; L.integra = B.integra;
L.erf = function (z) { var s = 0, t = z, n; if (z < 0) return -L.erf(-z); if (z > 5) return 1; for (n = 0; n < 200; n++) { s += t / (2 * n + 1); t *= -z * z / (n + 1); if (Math.abs(t) < 1e-17) break; } return 2 / Math.sqrt(Math.PI) * s; };
L.erfinv = function (y) { return B.zero(function (z) { return L.erf(z) - y; }, -5, 5); };
L.curva = function (G, P, q) { q = q || {}; B.spezzata(G, P, q); if (q.et && P.length) { var p = P[q.dove === undefined ? P.length - 1 : q.dove]; G.testo(q.et, p[0], p[1], q.col, q.dx, q.dy); } };
L.freccia = function (G, x1, y1, x2, y2, q) { q = typeof q === 'string' ? { col: q } : q || {}; var c = G.ctx, X = G.px(x2), Y = G.py(y2), a = Math.atan2(Y - G.py(y1), X - G.px(x1)); G.segmento(x1, y1, x2, y2, { col: q.col, larg: q.larg || 2, tratt: q.tratt }); c.fillStyle = q.col || '#fff'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - 11 * Math.cos(a - 0.4), Y - 11 * Math.sin(a - 0.4)); c.lineTo(X - 11 * Math.cos(a + 0.4), Y - 11 * Math.sin(a + 0.4)); c.closePath(); c.fill(); if (q.et) G.testo(q.et, x2, y2, q.col, q.dx, q.dy); };
L.cerchio = function (G, x, y, r, q) { q = q || {}; var c = G.ctx; c.save(); c.beginPath(); c.arc(G.px(x), G.py(y), Math.max(0.5, Math.abs(G.px(x + r) - G.px(x))), 0, 2 * Math.PI); if (q.fill) { c.globalAlpha = q.alfa || 1; c.fillStyle = q.fill; c.fill(); c.globalAlpha = 1; } if (q.col) { c.strokeStyle = q.col; c.lineWidth = q.larg || 1.5; c.stroke(); } c.restore(); };
L.scatola = function (G, x1, y1, x2, y2, q) { q = q || {}; L.poli(G, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], q); };
L.poli = function (G, P, q) { var c = G.ctx; c.save(); c.beginPath(); P.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](G.px(p[0]), G.py(p[1])); }); c.closePath(); if (q.fill) { c.globalAlpha = q.alfa || 0.3; c.fillStyle = q.fill; c.fill(); c.globalAlpha = 1; } if (q.col) { c.strokeStyle = q.col; c.lineWidth = q.larg || 1.5; c.stroke(); } c.restore(); };
/* area sotto una spezzata, fino a y = 0 */
L.sotto = function (G, P, col, alfa) { if (P.length < 2) return; L.poli(G, [[P[0][0], 0]].concat(P, [[P[P.length - 1][0], 0]]), { fill: col, alfa: alfa || 0.25 }); };
L.campiona = function (f, a, b, n) { var P = [], i, x; n = n || 160; for (i = 0; i <= n; i++) { x = a + (b - a) * i / n; P.push([x, f(x)]); } return P; };
/* atlante del blocco n con il nome atteso da dati.js */
L.atlante = function (n, lab, extra) { return B.atlante(n, lab, extra, 'AtlasMatB' + n); };
/* tabella semplice per `tabella` */
L.tab = function (testa, R) { return '<table class="lb-tab" style="border-collapse:collapse;font-size:14px;margin:8px 0">' + [testa].concat(R).map(function (r, i) { return '<tr>' + r.map(function (x) { return '<' + (i ? 'td' : 'th') + ' style="text-align:left;padding:3px 12px 3px 0;border-bottom:1px solid rgba(255,255,255,.16)">' + x + '</' + (i ? 'td' : 'th') + '>'; }).join('') + '</tr>'; }).join('') + '</table>'; };
g.MatLab = L;
if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
