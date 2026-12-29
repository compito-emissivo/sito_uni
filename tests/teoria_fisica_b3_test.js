/* Teoria del Blocco 3 di fisica: i risultati scritti, ricalcolati da zero (moti integrati per via numerica, sistemi risolti per eliminazione). */
'use strict';
var P = require('./teoria_comune.js').prova('fisica', 'b3'), s = P.scritto, R = Math.PI / 180, G = 9.81;
function sis(A) { var n = A.length, i, j, k, m; A = A.map(function (r) { return r.slice(); }); for (i = 0; i < n; i++) { m = i; for (k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k; j = A[i]; A[i] = A[m]; A[m] = j; for (k = 0; k < n; k++) if (k !== i) { m = A[k][i] / A[i][i]; for (j = i; j <= n; j++) A[k][j] -= m * A[i][j]; } } return A.map(function (r, i) { return r[n] / r[i]; }); }
/* m dv/dt = F(t, x, v), punto medio → { v, x } */
function moto(F, m, x, v, T) { var n = 100000, h = T / n, i, t = 0, vm; for (i = 0; i < n; i++) { vm = v + F(t, x, v) / m * h / 2; var xm = x + v * h / 2; v += F(t + h / 2, xm, vm) / m * h; x += vm * h; t += h; } return { v: v, x: x }; }
var T = sis([[Math.cos(30 * R), -Math.cos(60 * R), 0], [Math.sin(30 * R), Math.sin(60 * R), 98.1]]);
s('c4-1', '98,1/2 = 49', T[0]); s('c4-1', '1,732 · 49,05 = 85', T[1]); s('c4-1', 'dei moduli è 134', T[0] + T[1]); s('c4-1', '(2 · 0,08716) = 563', sis([[2 * Math.sin(5 * R), 98.1]])[0], 0.5);
var c = moto(function (t) { return t < 0.005 ? 4e5 * t : 4e5 * (0.01 - t); }, 0.4, 0, 0, 0.01); s('c4-2', '10/0,40 = 25', c.v, 0.01); s('c4-2', 'v = 6,32', moto(function (t, x) { return x < 0.1 ? 200 * (0.1 - x) : 0; }, 0.05, 0, 0, 0.05).v); s('c4-2', 'quindi 2,5', Math.hypot(3, 4) / 2); s('c4-2', 'risultante: 53', Math.atan2(4, 3) / R);
s('c4-3', '(9,81 + 2) = 827', 70 * (G + 2)); s('c4-3', '(9,81 − 2) = 547', 70 * (G - 2)); s('c4-3', '70 · 9,81 = 687', 70 * G);
s('c4-3', '98,1 + 25 = 123', 98.1 + 50 * Math.sin(30 * R)); s('c4-3', '98,1 − 25 = 73,1', 98.1 - 50 * Math.sin(30 * R)); s('c4-3', '43,3/10 = 4,33', 5 * Math.cos(30 * R)); s('c4-3', '19,62/200 = 0,098', 2 * G / 200);
s('c4-4', '150/75 = 2', 2); s('c4-4', '150/50 = 3', 3); P.t('la Terra: ordine di grandezza', Math.round(Math.log10(70 * G / 6e24)) === -22);
var k = sis([[2, 1, 20], [3, -1, 0]]); s('c4-4', '20/(2 + 3) = 4', k[0]); s('c4-4', '3 · 4 = 12', k[1]); s('c4-4', '2 kg: 2 · 4 = 8', sis([[3, 1, 20], [2, -1, 0]])[1]);
k = sis([[3, 1, 3 * G], [2, -1, -2 * G]]); s('c4-5', '(3 + 2) · 9,81 = 1,96', k[0]); s('c4-5', '2/5 · 9,81 = 23,5', k[1]); s('c4-5', 'pesi sono 29,4', 3 * G); s('c4-5', '29,4 N e 19,6', 2 * G);
/* carrucola mobile: incognite a1, a2, T */
k = sis([[2, 1, 0, 0], [6, 0, 2, 6 * G], [0, 4, 1, 4 * G]]); s('c4-5', '(6 + 16) · 9,81 = −0,892', k[0]); s('c4-5', '−2a₁ = 1,78', k[1]); s('c4-5', '(9,81 − 1,784) = 32,1', k[2]);
P.t('formula a₁ della carrucola mobile', Math.abs(k[0] - (6 - 8) / (6 + 16) * G) < 1e-9); P.t('mano o secchio', (3 * G - 2 * G) / 3 > G / 5);
var a = moto(function (t, x, v) { return v > 0 ? -1000 : 0; }, 500, 0, 10, 5), b = moto(function (t, x, v) { return -100 * v; }, 500, 0, 10, 5), q = function (t) { return moto(function (t, x, v) { return -10 * v * v; }, 500, 0, 10, t); };
s('c4-6', '(2 · 2) = 25', a.x, 0.01); s('c4-6', '10 · 0,3679 = 3,68', b.v); s('c4-6', '50 · 0,6321 = 31,6', b.x); s('c4-6', '500 · 10/100 = 50', moto(function (t, x, v) { return -100 * v; }, 500, 0, 10, 100).x, 0.01);
s('c4-6', 'quindi v = 5', q(5).v, 0.001); s('c4-6', '50 · ln 2 = 34,7', q(5).x); s('c4-6', 'v = 0,909', q(50).v); s('c4-6', '50 · ln 11 = 120', q(50).x);
/* lancio in alto con −kv²: la discesa dura di più */
(function () { var v = 20, y = 0, h = 1e-4, t = 0, su = 0; while (y >= 0) { if (v > 0) su = t; v += (-G - 0.05 * v * Math.abs(v)) * h; y += v * h; t += h; } P.t('più tempo a scendere che a salire', t - su > su, [su, t - su]); })();
P.fine();
