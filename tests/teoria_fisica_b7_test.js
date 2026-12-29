/* Teoria del Blocco 7 di fisica: i risultati scritti, ricalcolati da zero (integrali a pezzetti, moti integrati passo per passo, vincoli risolti come sistema). */
'use strict';
var P = require('./teoria_comune.js').prova('fisica', 'b7'), s = P.scritto, t = P.t, G = 9.81, R = Math.PI / 180, K = 2 * Math.PI;
function vicino(a, b, e) { return Math.abs(a - b) < (e || 1e-3); }
function integ(f, a, b) { var n = 20000, h = (b - a) / n, S = 0; for (var i = 0; i < n; i++) S += f(a + (i + 0.5) * h) * h; return S; }
/* moto angolare: α(θ, ω), da (q, w), fino a quando stop(θ, ω, t) */
function gira(al, q, w, stop, h) { var u = 0, a, m; h = h || 1e-5; while (!stop(q, w, u) && u < 1e3) { a = al(q, w); m = w + a * h / 2; q += m * h; w = m + al(q, m) * h / 2; u += h; } return { q: q, w: w, t: u }; }
/* c9-1 */
s('c9-1', '4,5²) = 6,02', Math.hypot(4, 4.5)); s('c9-1', '6,2832/60 = 125,7', 1200 * K / 60, 0.05); s('c9-1', '62,83 · 20 = 1257', 1200 * K / 60 / 2 * 20, 1); s('c9-1', '1257/6,2832 = 200', 200);
s('c9-1', '(0,01 · 40) = 2,5', gira(function (q, w) { return -0.01 * w * w; }, 0, 40, function (q, w) { return w <= 20; }).t);
t('altri 5 s per dimezzare', vicino(gira(function (q, w) { return -0.01 * w * w; }, 0, 20, function (q, w) { return w <= 10; }).t, 5));
s('c9-1', 'A 2', gira(function (q) { return -9 * q; }, 0, 6, function (q, w) { return w <= 0; }).q, 1e-3); s('c9-1', '6,2832/60 = 0,105', K / 60);
/* c9-2 */
t('asta 1/12 e 1/3', vicino(integ(function (x) { return x * x; }, -0.5, 0.5), 1 / 12, 1e-6) && vicino(integ(function (x) { return x * x; }, 0, 1), 1 / 3, 1e-6));
t('cilindro ½ e cavo ½(Re² + Ri²)', [0, 0.6, 0.9].every(function (a) { return vicino(integ(function (r) { return r * r * r; }, a, 1) / integ(function (r) { return r; }, a, 1), 0.5 * (1 + a * a), 1e-6); }));
t('sfera ⅖ e guscio ⅔', vicino(integ(function (z) { return 0.5 * Math.pow(1 - z * z, 2); }, -1, 1) / integ(function (z) { return 1 - z * z; }, -1, 1), 0.4, 1e-6) && vicino(integ(function (q) { return Math.pow(Math.sin(q), 3); }, 0, Math.PI) / 2, 2 / 3, 1e-6));
s('c9-2', 'Totale: 0,508', 0.4 * 2 * 0.01 + 0.5); s('c9-2', 'sbagliavi dell’1,6', 0.8 / 0.508, 0.05); s('c9-2', '0,6²/3 = 0,06', 0.5 * integ(function (x) { return x * x / 0.6; }, 0, 0.6)); s('c9-2', '2 · 0,6² = 0,72', 0.72); s('c9-2', '0,78', 0.78);
t('tredici volte meno', vicino(0.78 / 0.06, 13));
/* c9-3 */
s('c9-3', '0,9²/3 = 5,4', 20 * 0.81 / 3); s('c9-3', '27/5,4 = 5', 5); s('c9-3', '9/5,4 = 1,67', 9 / 5.4);
(function () { /* incognite a, T: T·R + (½MR)a = τ ; T − m a = mg */ var A = 0.2, B = 0.5 * 10 * 0.2, D = -5, det = A * D - B * 1, T = (15 * D - B * 49.05) / det, a = (A * 49.05 - 15) / det; s('c9-3', '(5 + 5) = 2,595', a); s('c9-3', '2,595) = 62,0', T, 0.05); })();
s('c9-3', '6,2832/60 = 314,2', 3000 * K / 60, 0.05); s('c9-3', '100 · 314,2 = 31420', 100 * 3000 * K / 60, 5);
var lam = Math.sqrt(1.5 * G / 1.2); s('c9-3', '9,81/1,2) = 3,50', lam); s('c9-3', 'circa 0,86', gira(function (q) { return lam * lam * q; }, 1, 0, function (q) { return q >= 10; }).t, 0.006);
t('scopa vera, con il seno', vicino(gira(function (q) { return lam * lam * Math.sin(q); }, R, 0, function (q) { return q >= 10 * R; }).t, 0.86, 0.01)); s('c9-3', 'e^{5,65', 0.3 * 3 * K); s('c9-3', 'circa 286', Math.exp(0.3 * 3 * K), 0.6);
/* c9-4 */
s('c9-4', 'x = 0,667', 40 / 60); s('c9-4', '0,5: φ = 26,6', Math.atan(0.5) / R, 0.05); s('c9-4', '0,4, φ = 21,8', Math.atan(0.4) / R, 0.05);
s('c9-4', '98,1/3,464 = 28,3', 98.1 * 0.5 * Math.cos(60 * R) / Math.sin(60 * R), 0.05); s('c9-4', '28,3/98,1 = 0,289', 0.5 / Math.tan(60 * R));
t('centrifuga a ⅔ L', vicino(integ(function (x) { return x * x; }, 0, 1) / integ(function (x) { return x; }, 0, 1), 2 / 3, 1e-6));
/* c9-5 */
s('c9-5', '9,81 · 20) = 24,3', 20 * gira(function (q) { return 1.5 * G / 20 * Math.sin(q); }, 1e-4, 0, function (q) { return q >= Math.PI / 2; }, 1e-4).w, 0.05); s('c9-5', 'arriva a 19,8', Math.sqrt(2 * G * 20), 0.05);
s('c9-5', '0,3² = 0,36', 0.36); s('c9-5', '50² = 450', 450); s('c9-5', '40 · 6,2832 = 251,3', 40 * K, 0.05); s('c9-5', '450/251,3 = 1,79', 450 / 40 / K);
t('perno: mg/4 e 5mg/2', (function () { var w = gira(function (q) { return 1.5 * G * Math.cos(q); }, 0, 0, function (q) { return q >= Math.PI / 2; }).w; return vicino(G - 1.5 * G / 2, G / 4) && vicino(G + w * w / 2, 2.5 * G, 0.01); })());
(function () { var f = function (k) { return gira(function (q) { return G * Math.sin(q) / (1 + k); }, 1e-4, 0, function (q, w) { return G * Math.cos(q) - w * w <= 0; }).q / R; }; s('c9-5', '54,0', f(0.4), 0.06); s('c9-5', 'si stacca a 48,2', f(0), 0.06); })();
/* c9-6 */
(function () { /* asta di pezzetti rigidi: F su un estremo */ var a = 1, al = 0.5 / integ(function (x) { return x * x; }, -0.5, 0.5); t('asta sul ghiaccio: 4, −2, L/6', vicino(a + al / 2, 4) && vicino(a - al / 2, -2) && vicino(a / al, 1 / 6)); })();
(function () { var z = Math.sin(30 * R), N = 0, i; /* θ̈ dal vincolo: due equazioni, per bisezione su N */ var lo = 0, hi = G; for (i = 0; i < 60; i++) { N = (lo + hi) / 2; if (G - N - 0.5 * z * (12 * N * 0.5 * z) > 0) lo = N; else hi = N; } s('c9-6', '0,571', N / G); })();
t('scala: θ̈ = 3g/2L sin θ dalle forze', [20, 45, 70].every(function (d) { var q = d * R, z = Math.sin(q), c = Math.cos(q), w = 0.7, A = 1.5 * G * z, x2 = 0.5 * (c * A - z * w * w), y2 = -0.5 * (z * A + c * w * w), N = G + y2, Rm = x2; return vicino(N * 0.5 * z - Rm * 0.5 * c, A / 12, 1e-9); }));
t('filo tagliato: mg/4', vicino(1 / (1 + 3), 0.25));
P.fine();
