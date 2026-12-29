/* Teoria del Blocco 2 di fisica: i risultati scritti, ricalcolati da zero (moti integrati per via numerica, minimi e massimi cercati a tappeto). */
'use strict';
var P = require('./teoria_comune.js').prova('fisica', 'b2'), s = P.scritto, R = Math.PI / 180, G = 9.81, i, t;
function integra(f, a, b) { var n = 20000, h = (b - a) / n, S = 0, k; for (k = 0; k < n; k++) S += f(a + (k + 0.5) * h) * h; return S; }
/* proiettile per passi piccoli dalla quota h a quota 0 → { x, t, vy, v, cima } */
function lancio(v, q, h) { var d = 1e-4, x = 0, y = h, a = v * Math.cos(q * R), b = v * Math.sin(q * R), T = 0, c = h; do { x += a * d; y += b * d - G * d * d / 2; b -= G * d; T += d; c = Math.max(c, y); } while (y > 0 || b > 0); return { x: x, t: T, vy: b, v: Math.hypot(a, b), cima: c }; }
s('c3-1', '−8/5 = −1,6', (Math.hypot(3, 4 - 2e-6) - 5) / 1e-6); s('c3-1', 'Viene 14,9', integra(function (q) { return Math.hypot(3, 4 - 2 * q); }, 0, 4));
P.t('c3-1: rapidità minima a 2 s', Math.hypot(3, 4 - 2 * 1.99) > 3 && Math.hypot(3, 4 - 2 * 2.01) > 3); P.t('c3-1: traiettoria', Math.abs(4 * 4.5 / 3 - 4.5 * 4.5 / 9 - (4 * 1.5 - 1.5 * 1.5)) < 1e-9);
var b = lancio(20, 30, 15); s('c3-2', '(2 · 9,81) = 20,1', b.cima); s('c3-2', '9,81 = 3,04', b.t); s('c3-2', '17,32 · 3,0435 = 52,7', b.x); s('c3-2', '= −19,9', b.vy); s('c3-2', '(300 + 394,3) = 26,3', b.v, 0.06);
s('c3-2', 'stesso punto (35,3', lancio(20, 30, 0).x, 0.05); s('c3-2', 'darebbe 35,3', lancio(20, 60, 0).x, 0.05);
var m = [0, 0]; for (i = 300; i <= 450; i++) { t = lancio(20, i / 10, 15).x; if (t > m[1]) m = [i / 10, t]; } s('c3-2', '37,2', m[0], 0.11); s('c3-2', '37,2° (il migliore) 53,7', m[1]); s('c3-2', '45° 52,4', lancio(20, 45, 15).x);
s('c3-2', '(4/9,81) = 0,64', lancio(300, 0, 2).t); P.t('c3-2: più di 190 m', lancio(300, 0, 2).x > 190);
/* cerchio: derivate numeriche della posizione */
function cerchio(r, th, t0) { var e = 1e-4, p = function (q) { return [r * Math.cos(th(q)), r * Math.sin(th(q))]; }, a = p(t0 - e), c = p(t0), d = p(t0 + e); return { v: Math.hypot(d[0] - a[0], d[1] - a[1]) / 2 / e, a: Math.hypot(d[0] - 2 * c[0] + a[0], d[1] - 2 * c[1] + a[1]) / e / e }; }
var z = cerchio(0.3, function (q) { return 40 * Math.PI * q; }, 0.3); s('c3-3', '2π · 20 = 125,7', 40 * Math.PI); s('c3-3', '0,30 · 125,7 = 37,7', z.v); s('c3-3', '125,66² = 4737', z.a, 2); s('c3-3', 'circa 483', z.a / G, 1);
s('c3-3', '125,66/20 = 6,283', 2 * Math.PI); s('c3-3', '20² = 1257', integra(function (q) { return 2 * Math.PI * q; }, 0, 20)); s('c3-3', 'Diviso 2π: 200', integra(function (q) { return q; }, 0, 20));
s('c3-3', '2π/60 = 0,105', 2 * Math.PI / 60); s('c3-3', '0,1047² = 0,0011', cerchio(0.1, function (q) { return Math.PI * q / 30; }, 1).a, 0.0001);
/* frenata in curva: accelerazione per differenze finite */
z = cerchio(50, function (q) { return (15 * q - 1.5 * q * q) / 50; }, 0); s('c3-4', '15²/50 = 4,5', 225 / 50); s('c3-4', '(3² + 4,5²) = 5,41', z.a); s('c3-4', '−3/5,41 = −0,555', -3 / z.a); s('c3-4', 'quindi β = 124', Math.acos(-3 / z.a) / R);
[1, 40].forEach(function (r) { var at = 2, T = Math.sqrt(Math.PI * r / at), k = cerchio(r, function (q) { return at * q * q / 2 / r; }, T); s('c3-4', 'cioè β = 72,3', Math.acos(at / k.a) / R); });
/* raggio di curvatura = raggio del cerchio per tre punti vicini */
function rho(f, x) { var h = 0.05, A = [x - h, f(x - h)], B = [x, f(x)], D = [x + h, f(x + h)], l = function (p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]); }, S = Math.abs((B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1])) / 2; return l(A, B) * l(B, D) * l(A, D) / 4 / S; }
var pa = function (x) { return x * Math.tan(30 * R) - G * x * x / 600; }; s('c3-4', '300/9,81 = 30,6', rho(pa, 300 * Math.tan(30 * R) / G)); s('c3-4', '400/8,496 = 47,1', rho(pa, 0)); s('c3-4', 'g cos 30° = 8,50', G * Math.cos(30 * R));
s('c3-5', '(8² + 6²) = 10', Math.hypot(8, 6)); s('c3-5', 'cioè 53,1', Math.atan2(8, 6) / R);
s('c3-5', '120/2,5 = 48', 48); s('c3-5', '1,5 · 48 = 72', 72); s('c3-5', '(120² + 72²) = 140', Math.hypot(120, 72)); s('c3-5', 'cioè 36,9', Math.asin(0.6) / R); s('c3-5', '120/2 = 60', 120 / (2.5 * Math.cos(Math.asin(0.6))));
var best = [0, 1e9]; for (i = 0; i < 900; i++) { t = (2 - Math.sin(i / 10 * R)) / Math.cos(i / 10 * R); if (t < best[1]) best = [i / 10, t]; } s('c3-5', 'puntando a 30', best[0], 0.11);
best = [0, 1e9]; for (t = 0; t < 40; t += 0.001) { var d = Math.hypot(60 - 4 * t, -60 + 3 * t); if (d < best[1]) best = [t, d]; } s('c3-6', '420/25 = 16,8', best[0], 0.002); s('c3-6', '(7,2² + 9,6²) = 12', best[1]);
var A = [], y30 = -1, q; for (i = 1; i < 8900; i++) { q = i / 100 * R; var y = 30 * Math.tan(q) - G * 900 / (800 * Math.pow(Math.cos(q), 2)); if (A.y !== undefined && (A.y - 5) * (y - 5) < 0) A.push(i / 100); A.y = y; y30 = Math.max(y30, y); }
s('c3-6', '11,04 = 9,35', y30); s('c3-6', 'Angoli: 36,2', A[0]); s('c3-6', '(teso) e 63,3', A[1]); s('c3-6', 'u = 0,731', Math.tan(A[0] * R), 0.002); s('c3-6', 'e u = 1,99', Math.tan(A[1] * R));
m = 1e9; for (i = 100; i < 8900; i++) { q = i / 100 * R; t = 30 * Math.tan(q) - 5; if (t > 0) m = Math.min(m, Math.sqrt(G * 900 / (2 * t)) / Math.cos(q)); } s('c3-6', '(900 + 25))) = 18,6', m);
/* scimmia: con qualunque v₀ abbastanza grande il dardo mirato dritto la prende */
[14, 20, 60].forEach(function (v) { var a = Math.atan2(12, 20), T = 20 / (v * Math.cos(a)); P.t('scimmia, v₀ = ' + v, Math.abs(v * Math.sin(a) * T - G * T * T / 2 - (12 - G * T * T / 2)) < 1e-9); });
P.fine();
