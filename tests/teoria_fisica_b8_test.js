/* Teoria del Blocco 8 di fisica: i risultati scritti, ricalcolati per altra via (sistemi lineari risolti, moti integrati passo per passo, soglie cercate). */
'use strict';
var P = require('./teoria_comune.js').prova('fisica', 'b8'), s = P.scritto, t = P.t, G = 9.81, R = Math.PI / 180;
function vicino(a, b, e) { return Math.abs(a - b) < (e || 1e-6); }
/* sistema lineare con Gauss: righe [coefficienti..., termine noto] */
function sis(A) { var n = A.length, i, j, k, m; for (i = 0; i < n; i++) { m = i; for (j = i; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; k = A[i]; A[i] = A[m]; A[m] = k; for (j = 0; j < n; j++) if (j !== i) { var q = A[j][i] / A[i][i]; for (k = i; k <= n; k++) A[j][k] -= q * A[i][k]; } } return A.map(function (r, u) { return r[n] / r[u]; }); }
function zero(f, a, b) { for (var i = 0; i < 80; i++) { var m = (a + b) / 2; if ((f(a) > 0) === (f(m) > 0)) a = m; else b = m; } return a; }
/* c9-7: incognite a, f, αR con m = 1 */
[[0.4, 5 / 7, 2 / 7], [0.5, 2 / 3, 1 / 3], [2 / 3, 3 / 5, 2 / 5], [1, 1 / 2, 1 / 2]].forEach(function (c) { var x = sis([[1, 1, 0, 1], [0, 1, -c[0], 0], [1, 0, -1, 0]]); t('piano inclinato, k = ' + c[0], vicino(x[0], c[1]) && vicino(x[1], c[2])); });
var pp = sis([[1, 1, 0, G * Math.sin(20 * R)], [0, 1, -2 / 3, 0], [1, 0, -1, 0]]);
s('c9-7', '0,342 = 2,013', pp[0]); s('c9-7', '2,013 · 2) = 2,84', Math.sqrt(4 * pp[0])); s('c9-7', '0,364 = 0,146', pp[1] / (G * Math.cos(20 * R)));
var asse = sis([[1, 1, 1], [0.5, -1, 0]]), cima = sis([[1, 1, 1], [0.5, -1, 1]]); /* a, f all'indietro; F = m = 1 */
t('tirato dall’asse e dalla cima', vicino(asse[0], 2 / 3) && vicino(asse[1], 1 / 3) && vicino(cima[0], 4 / 3) && vicino(cima[1], -1 / 3));
/* c9-8 */
var pa = sis([[1, -1, 0, 0], [0, 1, 0.4, 0], [1, 0, -1, 2.1]]); s('c9-8', '2,1/7 = 0,6', pa[0]); s('c9-8', '0,6 − 2,1 = −1,5', pa[0] - 2.1); s('c9-8', '3/1,5) = 2', Math.sqrt(6 / 1.5)); s('c9-8', '2² = 1,2', 0.5 * pa[0] * 4);
var sl = sis([[7, 0, -1, 0, 0], [0, 3, 1, 0, 10], [0, 0, 1, 2.8, 0], [1, -1, 0, -1, 0]]); s('c9-8', '10/5 = 2', sl[1]); s('c9-8', '2/7 = 0,571', sl[0]);
var vr = zero(function (v) { return G * 0.5 - (v * v / 2 + 1.5 * v * v / 9 + 0.2 * Math.pow(v + v / 3, 2)); }, 0, 10); s('c9-8', 'v = 2,19', vr); s('c9-8', '2,19/3 = 0,73', vr / 3); s('c9-8', '4,905 = 1,022', G / 2 / vr / vr);
/* c9-9: strisciamento integrato */
function striscia(k, v, w, mu) { var h = 1e-5, u = 0, x = 0, s0 = v > w; while ((v > w) === s0 && u < 60) { var d = s0 ? 1 : -1; x += v * h; v -= d * mu * G * h; w += d * mu * G / k * h; u += h; } return { v: v, t: u, x: x }; }
var bo = striscia(0.4, 7, 0, 0.1); s('c9-9', '7/7 = 5', bo.v, 1e-3); s('c9-9', '0,981 = 2,04', bo.t); s('c9-9', '2,04 = 12,2', bo.x, 0.05); s('c9-9', '5² = 17,5', 0.7 * bo.v * bo.v, 0.01);
t('μ non cambia la velocità finale', vicino(striscia(0.4, 7, 0, 0.3).v, 5, 1e-3)); t('tubo posato: metà', vicino(striscia(1, 0, 8, 0.2).v, 4, 1e-3)); t('formula generale con ω₀', vicino(striscia(0.4, 3, -5, 0.2).v, (3 - 0.4 * 5) / 1.4, 1e-3));
t('la sfera torna indietro oltre 2,5', striscia(0.4, 1, -2.6, 0.2).v < 0 && striscia(0.4, 1, -2.4, 0.2).v > 0); t('cilindro: perde 1/3', vicino(1 - 0.75 * Math.pow(striscia(0.5, 1, 0, 0.1).v, 2) / 0.5, 1 / 3, 1e-3));
var di = sis([[0.01 / 0.1, 0.08 / 0.2, 0.01 * 60 / 0.1], [0.1, -0.2, 0]]); s('c9-9', '6/0,3 = 20', di[0]); s('c9-9', 'ω₂ = 10', di[1]); s('c9-9', '0,2 − 0,8 = −0,6', 0.01 * di[0] - 0.08 * di[1]);
/* c9-10 */
var vb = Math.sqrt(G * 0.7 / 0.7), vg = Math.sqrt(2 * G * 0.7), tv = Math.sqrt(1.6 / G); s('c9-10', 'v = 3,13', vb); s('c9-10', '0,7) = 3,71', vg); s('c9-10', '9,81) = 0,404', tv); s('c9-10', '0,4039 = 1,26', vb * tv); s('c9-10', '0,4039 = 1,50', vg * tv);
[[0, 2.5], [0.4, 2.7], [0.5, 2.75], [1, 3]].forEach(function (c) { t('giro, k = ' + c[0], vicino(zero(function (h) { return 2 * (h - 2) / (1 + c[0]) - 1; }, 2, 5), c[1])); });
s('c9-10', '0,40 = 1,10', 1.1); s('c9-10', '3,67 = 4,67', 1 + 2 * 1.1 / 1.5 / 0.4);
function stacco(k) { return zero(function (q) { return Math.cos(q) - 2 * (1 - Math.cos(q)) / (1 + k); }, 0.1, 1.5) / R; } s('c9-10', 'cioè 48,2', stacco(0), 0.05); s('c9-10', 'cioè 54,0', stacco(0.4), 0.05); t('anello a 60°', vicino(stacco(1), 60));
t('con μ = 0,5 striscia a circa 42°', vicino(zero(function (q) { return 0.5 * (17 * Math.cos(q) - 10) / 7 - 2 / 7 * Math.sin(q); }, 0.1, 0.94) / R, 41.8, 0.1));
s('c9-10', '12/9,81 = 1,22', 0.75 * 16 / G); s('c9-10', 'v²/2g = 0,82', 16 / 2 / G);
/* c9-11: rocchetto con le due equazioni sul centro di massa (a, f all'indietro) */
function roc(q) { return sis([[0.4, 1, 1.2 * Math.cos(q)], [0.5 * 0.4, -1, -1.2 * 0.5]]); } s('c9-11', '1,5) = 1', roc(0)[0]); s('c9-11', '0,4 · 1 = 0,8', roc(0)[1]); s('c9-11', '0,8/3,924 = 0,204', roc(0)[1] / (0.4 * G)); t('limite a 60° e oltre scappa', vicino(zero(function (q) { return roc(q)[0]; }, 0, 1.5) / R, 60) && roc(70 * R)[0] < 0);
s('c9-11', 'cioè 14,5', Math.asin(0.25) / R, 0.05); s('c9-11', 'tan θ = 0,258', Math.tan(Math.asin(0.25)));
/* auto con m = 1: a, N dietro, N davanti; momenti sul centro di massa */
function auto(d) { return sis([[1, d ? -0.8 : 0, d ? 0 : -0.8, 0], [0, 1, 1, G], [-0.5, 1.25, -1.25, 0]])[0]; } s('c9-11', '0,4) = 4,67', auto(1)); s('c9-11', '0,4) = 3,38', auto(0)); s('c9-11', '9,81 = 7,85', 0.8 * G); s('c9-11', '1,5 = 1090', 1000 + 4 * (15 + 7.5));
P.fine();
