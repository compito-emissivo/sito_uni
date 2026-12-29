/* Teoria del Blocco 5 di fisica: i risultati scritti, ricalcolati da zero (integrali lungo la strada sommati a pezzetti, moti integrati per via numerica). */
'use strict';
var P = require('./teoria_comune.js').prova('fisica', 'b5'), s = P.scritto, R = Math.PI / 180, G = 9.81;
function lavoro(F, r) { var n = 20000, w = 0, i, a = r(0), b, f; for (i = 1; i <= n; i++) { b = r(i / n); f = F((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); w += f[0] * (b[0] - a[0]) + f[1] * (b[1] - a[1]); a = b; } return w; }
/* m dv/dt = F(x, v, t) fino a fine(...) */
function moto(F, m, x, v, fine, h) { var t = 0, a, vm, xm; h = h || 1e-5; for (var i = 0; i < 2e7 && !fine(x, v, t); i++) { a = F(x, v, t) / m; vm = v + a * h / 2; xm = x + v * h / 2; v += F(xm, vm, t + h / 2) / m * h; x += vm * h; t += h; } return { x: x, v: v, t: t }; }
function vicino(a, b, e) { return Math.abs(a - b) < (e || 1e-6); }
var giu = function (t) { return t < 0.5 ? [2 * t, 0] : [1, 2 * t - 1]; }, su = function (t) { return t < 0.5 ? [0, 2 * t] : [2 * t - 1, 1]; }, dia = function (t) { return [t, t]; }, f1 = function (x, y) { return [2 * y, 0]; }, f2 = function (x, y) { return [2 * x * y, x * x]; };
s('c6-1', '320 · 0,6428 = 206', 320 * Math.cos(50 * R)); P.t('tre strade: 0, 1, 2 J', vicino(lavoro(f1, giu), 0) && vicino(lavoro(f1, dia), 1) && vicino(lavoro(f1, su), 2, 1e-3)); P.t('(2xy, x²): sempre 1 J', [giu, su, dia].every(function (r) { return vicino(lavoro(f2, r), 1, 1e-3); }));
var mo = function (a, b) { return lavoro(function (x) { return [300 * x, 0]; }, function (t) { return [a + (b - a) * t, 0]; }); }; s('c6-1', '300 · 0,10² = 1,5', mo(0, 0.1)); s('c6-1', '300 · 0,20² = 6', mo(0, 0.2)); s('c6-1', 'la differenza è 4,5', mo(0.1, 0.2));
var fre = function (v) { return moto(function () { return -0.7 * G; }, 1, 0, v / 3.6, function (x, v) { return v <= 0; }).x; }; s('c6-2', '(2 · 0,7 · 9,81) = 14', fre(50)); s('c6-2', '27,78²/(2 · 0,7 · 9,81) = 56', fre(100)); s('c6-2', '50/3,6 = 13,9', 50 / 3.6); s('c6-2', '100/3,6 = 27,8', 100 / 3.6);
var sl = moto(function () { return G * (0.5 - 0.1 * Math.cos(30 * R)); }, 1, 0, 0, function (x) { return x >= 10; }).v; s('c6-2', '(2 · 40,55) = 9,01', sl); s('c6-2', '0,8660 · 10 = 40,6', sl * sl / 2); s('c6-2', 'attrito sarebbero 9,90', Math.sqrt(10 * G));
s('c6-3', '9,81 · 3 = 2060', 70 * G * 3); s('c6-3', '2060/4 = 515', 70 * G * 3 / 4); s('c6-3', '36,11² = 522', 0.4 * Math.pow(130 / 3.6, 2)); s('c6-3', '36,11 = 18800', 0.4 * Math.pow(130 / 3.6, 3), 60); s('c6-3', 'v = 53,1', Math.cbrt(150000)); s('c6-3', 'massima 191', Math.cbrt(150000) * 3.6);
var p = moto(function (x, v) { return 60000 / v; }, 1200, 0, 0.01, function (x, v) { return v >= 100 / 3.6; }, 1e-6 * 50); s('c6-3', '463000/60000 = 7,72', p.t, 0.01); s('c6-3', '27,78 · 7,716 = 143', p.x);
s('c6-4', '0,40 = 285', (1400 - 70 * G) * 0.4); s('c6-4', '(2 · 285,3/70) = 2,86', Math.sqrt(2 * (1400 - 70 * G) * 0.4 / 70)); s('c6-4', '285,3/686,7 = 0,42', (1400 - 70 * G) * 0.4 / 70 / G);
(function () { var m = [2, 4], v = [6, 0], vc = (m[0] * v[0] + m[1] * v[1]) / 6, K = 36, Kr = m.reduce(function (a, x, i) { return a + x * Math.pow(v[i] - vc, 2) / 2; }, 0); s('c6-4', '(2 + 4) = 2', vc); s('c6-4', '16 + 8 = 24', Kr); P.t('König', vicino(3 * vc * vc + Kr, K)); })();
s('c7-1', '2 − 6 = −4', -(6 * 1 - 2)); s('c7-1', '9,81 · 0,8 = −0,078', -0.01 * G * 0.8); s('c7-2', '9,81 · 3) = 7,67', Math.sqrt(6 * G));
var ml = moto(function (x) { return (x < 0.15 ? 400 * (0.15 - x) : 0) - 0.3 * 0.5 * G; }, 0.5, 0, 0, function (x, v, t) { return t > 0.01 && v <= 0; }); s('c7-2', '4,5/1,4715 = 3,06', ml.x); s('c7-2', 'v = 1,98', moto(function () { return G; }, 5, 0, 0, function (x) { return x >= 1; }).v);
var U1 = function (x) { return 4 * x * x * x - 4 * x; }, FU = function (x) { return -U1(x); }, inv = moto(FU, 0.5, 0.5411961, 0, function (x, v, t) { return t > 0.1 && v <= 0; }); s('c7-3', 'x = 1,31', inv.x); s('c7-3', 'cioè x = 0,54', Math.sqrt(1 - Math.SQRT1_2)); s('c7-3', '0,5/0,5) = 1,41', moto(FU, 0.5, 0.5411961, 0, function (x) { return x >= 1; }).v);
s('c7-3', '6,283/4 = 1,57', 2 * moto(FU, 0.5, 0.99, 0, function (x, v, t) { return t > 0.1 && v <= 0; }).t, 0.002);
/* cupola: moto vero lungo l'arco fino a N = 0 */
var cu = moto(function (q) { return G * Math.sin(q); }, 1, 1e-3, 0, function (q, w) { return G * Math.cos(q) - w * w <= 0; }); s('c7-4', '48,2', cu.x / R, 0.05);
(function () { var N = function (h) { var v2 = 2 * G * (h - 4); return v2 / 2 - G; }; P.t('giro della morte: 5 m sì, 4,9 no', N(5) >= -1e-9 && N(4.9) < 0); })();
var pe = moto(function (q) { return -G * Math.sin(q); }, 1, 60 * R, 0, function (q) { return q <= 0; }); s('c7-4', 'v = 3,13', -pe.v); P.t('tensione 2mg', vicino((G + pe.v * pe.v) / G, 2, 1e-3));
s('c7-4', '19,62/200 = 0,098', 2 * G / 200); s('c7-4', 'm contro 0,196', moto(function (x) { return 2 * G - 200 * x; }, 2, 0, 0, function (x, v, t) { return t > 0.01 && v <= 0; }).x); s('c7-4', '10⁶) = 11180', Math.sqrt(2 * G * 6.37e6), 5);
P.fine();
