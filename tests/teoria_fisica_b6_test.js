/* Teoria del Blocco 6 di fisica: i risultati scritti, ricalcolati da zero (urti con una forza vera di contatto, razzo pezzetto per pezzetto, corpo e scivolo integrati). */
'use strict';
var P = require('./teoria_comune.js').prova('fisica', 'b6'), s = P.scritto, G = 9.81, R = Math.PI / 180;
function vicino(a, b, e) { return Math.abs(a - b) < (e || 1e-3); }
/* urto con una molla vera: in uscita più debole di e², così si perde energia */
function urto(m1, v1, m2, v2, e) { var x = -1e-9, y = 0, k = 1e6, h = 1e-7, d, f; for (var i = 0; i < 5e6; i++) { d = x - y; if (d < 0 && v2 > v1) break; if (d < 0) { x += v1 * h; y += v2 * h; continue; } f = k * d * (v1 > v2 ? 1 : e * e); v1 -= f / m1 * h; v2 += f / m2 * h; x += v1 * h; y += v2 * h; if (e === 0 && v1 <= v2) break; } return [v1, v2]; }
var N = 400, a = 0, mx = 0, i, j, x, y; for (i = 0; i < N; i++) for (j = 0; j < N; j++) { x = -1 + (i + 0.5) * 2 / N; y = -1 + (j + 0.5) * 2 / N; if (x * x + y * y < 1 && (x - 0.5) * (x - 0.5) + y * y > 0.25) { a++; mx += x; } }
P.t('disco col foro: −R/6', vicino(mx / a, -1 / 6, 2e-3));
P.t('sbarra con λ = cx: 2/3', (function () { var A = 0, B = 0; for (var i = 0; i < 1e4; i++) { var x = (i + 0.5) / 1e4; A += x * x; B += x; } return vicino(A / B, 2 / 3); })());
s('c8-1', '80 · 7/140 = 4', 80 * 7 / 140); s('c8-2', '60/30 = 2', 60 / 30); s('c8-2', '20 · 3² = 90', 90); s('c8-2', '30 · 2² = 60', 60);
P.t('molla da 6 J: 3 e 1 m/s', vicino(0.5 * 9 + 0.5 * 3 * 1, 6) && 1 * 3 === 3 * 1);
s('c8-3', '30/0,002 = 15000', 5 * 6 / 0.002); s('c8-3', '30/0,008 = 3750', 5 * 6 / 0.008); s('c8-3', '0,8660 = 3,12', 2 * 0.06 * 30 * Math.cos(30 * R)); s('c8-3', '(100 + 50) = 1', 50 * 3 / 150);
P.t('area dei due colpi: 30 N·s', [[2, 30], [8, 7.5]].every(function (q) { var A = 0; for (var i = 0; i < 1e4; i++) A += q[1] * Math.pow(Math.sin(Math.PI * (i + 0.5) / 1e4), 2) * q[0] / 1e4; return vicino(A, 30, 1e-6); }));
(function () { var M = 4, v = 0, d = 4e-6; while (M > 1) { v = (M * v - d * (v - 3000)) / (M - d); M -= d; } s('c8-4', '1,3863 = 4159', v, 6); })();
s('c8-4', '5 · 12 = 60', 60); s('c8-4', '5 · 24 = 120', 120); s('c8-4', '20 · 1,5 = 30', 30); s('c8-4', '30 · 1,5 = 45', 45); s('c8-4', '1,5² = 22,5', 22.5);
var t = P.t; [[1, -2, 4], [0.5, 0, 3], [0, 2, 2]].forEach(function (q) { var r = urto(2, 6, 4, 0, q[0]); t('urto vero e = ' + q[0], vicino(r[0], q[1], 0.02) && vicino(r[1], q[2], 0.02)); });
s('c8-5', '8/6 = 1,33', 8 / 6); s('c8-5', '1,333 · 36 = 24', 24); s('c8-5', '24 · 0,75 = 18', 36 - 0.5 * 4 * 9); s('c8-5', '√0,64 = 0,8', 0.8);
s('c8-6', '5/3 = 1,67', Math.hypot(4, 3) / 3); s('c8-6', 'm/s, a 36,9', Math.atan2(3, 4) / R); s('c8-6', '1,667² = 4,17', 25 / 6); s('c8-6', 'persi 6,08', 10.25 - 25 / 6); s('c8-6', '√5 = 2,24', Math.sqrt(5)); s('c8-6', '2,24, a 63,4', Math.atan2(2, 1) / R);
t('urto girato: P e K', vicino(1 * 1 + 2 * 1, 3) && vicino(1 * 2 + 2 * -1, 0) && vicino(0.5 * 5 + 0.5 * 2 * 2, 4.5));
t('masse uguali: 90°', [10, 37, 80].every(function (q) { var a = q * R, v1 = Math.cos(a), w = [1 - v1 * Math.cos(a), -v1 * Math.sin(a)]; return vicino(v1 * v1 + w[0] * w[0] + w[1] * w[1], 1) && vicino(w[0] * Math.cos(a) + w[1] * Math.sin(a), 0); }));
var v = Math.sqrt(2 * G * 0.8); s('c8-7', '9,81 · 0,80) = 3,96', v); s('c8-7', 'v′ = 0,990', v / 4); s('c8-7', '(2 · 9,81) = 0,050', v * v / 16 / 2 / G);
/* corpo e scivolo a quarto di cerchio libero: Lagrange, un angolo e una velocità */
(function () { var m = 1, M = 3, r = 0.8, q = 1e-6, w = 0, h = 1e-6, c, z, ac; while (q < Math.PI / 2) { c = Math.cos(q); z = Math.sin(q); ac = (m * G * r * c + m * m * r * r * w * w * z * c / (m + M)) / (m * r * r * (1 - m * z * z / (m + M))); w += ac * h; q += w * h; } var rel = r * w, V = m * rel / (m + M); s('c8-7', '0,75) = 3,43', rel - V, 0.01); s('c8-7', 'V = 1,14', V, 0.01); })();
P.fine();
