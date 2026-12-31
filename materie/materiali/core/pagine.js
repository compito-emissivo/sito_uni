/* Materiali strutturali · attrezzi delle pagine di teoria (PAGMAT), in aggiunta a quelli di js/core/teoria.js.
 *  F('σ = §f{F}{A_0}')  formula in evidenza scritta come nel formulario; m(…) la stessa dentro una riga di testo
 *  atomi(x, y, colonne, righe, passo, r, colore, q) griglia di atomi; cubo(x, y, lato) → { p(a, b, c) → [x, y], spigoli } cella in assonometria
 *  casella(x, y, w, h, righe, colore) riquadro con testo centrato; tr(x) spezzata per punti; pagine(…) scorciatoia per SITO.teoria */
(function (g) {
'use strict';
var T = g.TEORIA; if (!T) return;
var P = {}, C = T.C, s = T.scritta;
P.F = function (x) { return x.split(/ {3,}/).map(g.FORMULARI.analisi._M).join('&emsp;&emsp; '); }; /* tre spazi = due formule separate */
P.m = function (x) { return '<span class="fx-in">' + P.F(x) + '</span>'; };
P.atomi = function (x, y, nc, nr, d, r, c, q) { q = q || {}; var h = '', i, j; for (j = 0; j < nr; j++) for (i = 0; i < nc; i++) { if (q.salta && q.salta(i, j)) continue; var z = q.sposta ? q.sposta(i, j) : [0, 0]; h += T.palla(x + i * d + z[0], y + j * d + z[1], r, q.col ? q.col(i, j) || c : c); } return h; };
/* assonometria: x verso chi guarda (in basso a sinistra), y a destra, z in alto */
P.cubo = function (x, y, L) { var p = function (a, b, c) { return [x + L * (b - 0.42 * a), y - L * (c - 0.36 * a)]; }, l = function (a, b, t) { a = p.apply(0, a); b = p.apply(0, b); return T.linea(a[0], a[1], b[0], b[1], C.mu, t, 1.5); }; return { p: p, l: l, spigoli: l([0, 0, 0], [1, 0, 0], 1) + l([0, 0, 0], [0, 1, 0], 1) + l([0, 0, 0], [0, 0, 1], 1) + l([1, 0, 0], [1, 1, 0]) + l([1, 0, 0], [1, 0, 1]) + l([0, 1, 0], [1, 1, 0]) + l([0, 1, 0], [0, 1, 1]) + l([0, 0, 1], [1, 0, 1]) + l([0, 0, 1], [0, 1, 1]) + l([1, 1, 0], [1, 1, 1]) + l([1, 0, 1], [1, 1, 1]) + l([0, 1, 1], [1, 1, 1]) }; };
P.pol = function (Q, c, op) { return '<polygon points="' + Q.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="' + c + '" fill-opacity="' + (op || 0.25) + '" stroke="' + c + '" stroke-width="2"/>'; };
P.rotta = function (Q, c, tr, w) { return '<polyline points="' + Q.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="none" stroke="' + (c || C.p) + '" stroke-width="' + (w || 2.5) + '" stroke-linejoin="round"' + (tr ? ' stroke-dasharray="6 4"' : '') + '/>'; };
P.casella = function (x, y, w, h, R, c, o) { R = [].concat(R); return T.riq(x, y, w, h, Object.assign({ c: c || C.p, f: c || C.p, op: 0.12, r: 8 }, o)) + T.righe(x + w / 2, y + h / 2 + 5 - (R.length - 1) * 8.5, R, {}); };
/* funzione da punti [x, y], con raccordo monotòno (Fritsch–Carlson): per curve lette da un grafico */
P.tr = function (Q) {
 var n = Q.length, d = [], m = [], i; for (i = 0; i < n - 1; i++) d.push((Q[i + 1][1] - Q[i][1]) / (Q[i + 1][0] - Q[i][0]));
 m[0] = d[0]; m[n - 1] = d[n - 2]; for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
 return function (x) { if (x <= Q[0][0]) return Q[0][1]; if (x >= Q[n - 1][0]) return Q[n - 1][1]; var i = 0; while (x > Q[i + 1][0]) i++; var h = Q[i + 1][0] - Q[i][0], t = (x - Q[i][0]) / h, a = t * t * (3 - 2 * t), b = t * (1 - t) * (1 - t), c = t * t * (t - 1); return Q[i][1] * (1 - a) + Q[i + 1][1] * a + h * (b * m[i] + c * m[i + 1]); };
};
P.asse = s;
g.PAGMAT = P;
})(typeof window !== 'undefined' ? window : globalThis);
