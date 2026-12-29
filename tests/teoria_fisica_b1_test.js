/* Teoria del Blocco 1 di fisica: i risultati scritti, ricalcolati da zero (anche integrando il moto per via numerica). */
'use strict';
var P = require('./teoria_comune.js').prova('fisica', 'b1'), s = P.scritto, R = Math.PI / 180, G = 9.81;
/* moto rettilineo per passi piccoli (punto medio): a(t, x, v), fino a T → { x, v, s } */
function moto(a, x, v, T) { var n = 40000, h = T / n, i, t = 0, S = 0, vm; for (i = 0; i < n; i++) { vm = v + a(t, x, v) * h / 2; var xm = x + v * h / 2; v += a(t + h / 2, xm, vm) * h; x += vm * h; S += Math.abs(vm) * h; t += h; } return { x: x, v: v, s: S }; }
function eulero(h) { var v = 12, x = 0, n = Math.round(4 / h); while (n--) { x += v * h; v += -0.5 * v * h; } return { v: v, x: x }; }
s('c1-2', '7,8 · 10⁻³ · 10⁶ = 7800', 7.8e-3 / 1e-6);
s('c1-2', '12,5 · 8,3 = 103,75', 12.5 * 8.3);
s('c1-2', '70 · 60 · 24 · 365 · 80 = 2,9 · 10⁹', 70 * 60 * 24 * 365 * 80);
s('c1-2', '6,0 · 10⁻³/60 = 1,0 · 10⁻⁴', 6e-3 / 60);
var q = [3 + 4 * Math.cos(120 * R), 4 * Math.sin(120 * R)];
s('c1-3', '√(1,0² + 3,46²) = 3,6', Math.hypot(q[0], q[1])); s('c1-3', 'circa 74', Math.atan2(q[1], q[0]) / R);
s('c1-3', 'opposta: 217', Math.atan2(-3, -4) / R + 360); s('c1-3', 'lo stesso di −143', Math.atan2(-3, -4) / R);
s('c1-3', 'cos θ = 11/(3 · 5) = 0,733', 11 / 15); s('c1-3', 'θ = 42,8', Math.acos(11 / 15) / R); s('c1-3', '√(100 + 100) = 14,1', Math.hypot(-10, 10));
s('c1-4', '= 4,598', 3 * Math.cos(30 * R) + 4 * Math.sin(30 * R)); s('c1-4', '= 1,964', -3 * Math.sin(30 * R) + 4 * Math.cos(30 * R));
s('c1-4', '16/5 = 3,2', (Math.hypot(4 * 1.0001, 3) - Math.hypot(4 * 0.9999, 3)) / 0.0002);
s('c2-1', '200/3 = 66,7', 200 / 3); s('c2-1', '9 + 4 = 13', moto(function () { return -2; }, 0, 6, 5).s, 0.01); s('c2-1', '13/5 = 2,6', moto(function () { return -2; }, 0, 6, 5).s / 5, 0.01);
[[3, '25 m/s'], [2.1, '20,5'], [2.01, '20,05']].forEach(function (x) { s('c2-1', x[1].replace(' m/s', ''), (5 * x[0] * x[0] - 20) / (x[0] - 2)); });
var f = moto(function (t, x, v) { return -0.5 * v; }, 0, 12, 2); s('c2-2', '12 · 0,3679 = 4,41', f.v); s('c2-2', '(1 − 0,3679) = 15,2', f.x); s('c2-2', 'finita: 24', moto(function (t, x, v) { return -0.5 * v; }, 0, 12, 40).x, 0.01);
s('c2-2', '9,81/0,5 = 19,6', moto(function (t, x, v) { return G - 0.5 * v; }, 0, 0, 40).v); s('c2-2', 'sei già al 63', moto(function (t, x, v) { return G - 0.5 * v; }, 0, 0, 2).v / (G / 0.5) * 100);
s('c2-2', 'a 2 s è a 8', moto(function (t) { return 6 * t; }, 0, 0, 2).x, 0.01);
var l = moto(function () { return -G; }, 10, 15, 3.6211); P.t('balcone: a terra a 3,62 s', Math.abs(l.x) < 0.01, l.x); s('c2-3', '15 − 9,81 · 3,62 = −20,5', l.v); s('c2-3', '(2 · 9,81) = 21,5', moto(function () { return -G; }, 10, 15, 15 / G).x);
s('c2-3', '3,62 s e −0,56', (15 - Math.sqrt(225 + 20 * G)) / G); s('c2-3', '1600/20 = 80', 40 * 40 / 20);
var a4 = function (t) { return t < 2 ? 3 : t < 5 ? 0 : -3; }, w = moto(a4, 0, 0, 8); s('c2-4', '30 − 1,5 = 28,5', w.x, 0.01); s('c2-4', '30 + 1,5 = 31,5', w.s, 0.01);
s('c2-5', '60 + 360 + 48 = 468', moto(function (t) { return t < 10 ? 1.2 : t < 40 ? 0 : -1.5; }, 0, 0, 48).x, 0.05);
var m = 1e9, t; for (t = 0; t < 7.5; t += 0.0005) m = Math.min(m, 20 * t - (30 * t - 2 * t * t)); s('c2-5', '10²/(2 · 4) = 12,5', -m); s('c2-5', 'ne servono 20,5', -m + 0.8 * 10); s('c2-5', '7,5 s e 112,5', 30 * 7.5 - 2 * 7.5 * 7.5);
s('c2-6', 'x = 22,5', eulero(1).x); s('c2-6', '12 · 0,1353 = 1,62', 12 * Math.exp(-2)); s('c2-6', '1,62 m/s e 20,8', 24 * (1 - Math.exp(-2)));
var vero = 12 * Math.exp(-2); [[1, '0,750', '0,874'], [0.5, '1,201', '0,423'], [0.25, '1,417', '0,207'], [0.125, '1,521', '0,103']].forEach(function (r) { s('c2-6', r[1], eulero(r[0]).v); s('c2-6', r[1] + ' ' + r[2], vero - eulero(r[0]).v); });
P.t('passo di 2 s: fermo al primo passo; di 3 s: all’indietro', 12 - 0.5 * 12 * 2 === 0 && 12 - 0.5 * 12 * 3 < 0);
P.fine();
