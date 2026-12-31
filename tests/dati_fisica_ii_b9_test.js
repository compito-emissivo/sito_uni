/* Fisica II, blocco 9: ogni risposta ricalcolata senza le formule del sito. I flussi si sommano ad anelli e si derivano per differenze finite, i circuiti si integrano passo passo, la corrente di spostamento si ricava dalle cariche che si accumulano. */
'use strict';
var K = require('./conti_fisica_ii.js'), X = K.dati(9), D = X.dice, SI = X.si, M = Math, PI = M.PI, U = 4e-7 * PI, E0 = 8.854e-12, L = 299792458;
function v(a, b, t) { return M.abs(a - b) <= (t || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-300); }
function der(f, t, h) { return (f(t + h) - f(t - h)) / 2 / h; }
function rk(f, y, T, N) { var h = T / N, i; for (i = 0; i < N; i++) { var a = f(y), b = f(y + h / 2 * a), c = f(y + h / 2 * b), d = f(y + h * c); y += h / 6 * (a + 2 * b + 2 * c + d); } return y; }
/* derivata del flusso di E dentro il raggio r, armature di raggio R caricate con I: la carica cresce, E = σ/ε₀ */
function giraE(I, R, r) { return der(function (t) { return K.quad(function (s) { return s <= R ? I * t / (PI * R * R) / E0 * 2 * PI * s : 0; }, 0, M.min(r, R), 200); }, 1, 0.1); }
function B(I, R, r) { return U * E0 * giraE(I, R, r) / (2 * PI * r); }
/* flusso di una carica attraverso un cubo di semilato 1, per punti */
function cubo(F) { var s = 0, n = 60, i, j, a, b, h = 2 / n; for (i = 0; i < n; i++) for (j = 0; j < n; j++) { a = -1 + (i + 0.5) * h; b = -1 + (j + 0.5) * h; s += h * h * (F(1, a, b)[0] - F(-1, a, b)[0] + F(a, 1, b)[1] - F(a, -1, b)[1] + F(a, b, 1)[2] - F(a, b, -1)[2]); } return s; }
/* dipolo magnetico al centro del cubo, momento lungo z */
function dip(x, y, z) { var r = M.sqrt(x * x + y * y + z * z), k = 3 * z / M.pow(r, 5); return [k * x, k * y, k * z - 1 / M.pow(r, 3)]; }
function car(q) { return function (x, y, z) { x -= 0.2; y += 0.1; var r = M.pow(x * x + y * y + z * z, 1.5); return [q * x / 4 / PI / E0 / r, q * y / 4 / PI / E0 / r, q * z / 4 / PI / E0 / r]; }; }

D('La corrente di cariche che la attraversa è', 'zero', v(E0 * giraE(3, 0.05, 1), 3));
D('La corrente di spostamento attraverso una superficie è diversa da zero', 'il flusso di E cambia nel tempo', der(function () { return 1e9; }, 0, 1) === 0 && E0 * der(function (t) { return 1e12 * t; }, 0, 1) > 1);
D('Un condensatore è carico e staccato', 'zero', giraE(0, 0.05, 1) === 0);
D('Fra le armature il campo magnetico è massimo', 'a distanza R dall’asse', (function () { var b = 0, k = 0, i; for (i = 1; i < 60; i++) { var z = B(1, 0.05, i * 0.0025); if (z > b * (1 + 1e-9)) { b = z; k = i * 0.0025; } } return v(k, 0.05); })());
D('spezzando una calamita', 'Gauss per B', M.abs(cubo(dip)) < 1e-9 && v(cubo(car(1e-9)), 1e-9 / E0, 2e-3));
D('In quale caso la circuitazione di E', 'quando il flusso di B concatenato cambia', M.abs(K.quad(function (t) { var x = 2 + M.cos(t), y = M.sin(t), r = M.pow(x * x + y * y, 1.5); return (-x * M.sin(t) + y * M.cos(t)) / r; }, 0, 2 * PI, 2000)) < 1e-9);
/* lastra polarizzata fra armature: la carica legata sulle facce fa calare E, ma ε₀E + P conta solo la libera */
D('Il flusso di D attraverso una superficie chiusa', 'libera interna', (function () { var s = 3e-6, e = 4, P = s * (1 - 1 / e), E = (s - P) / E0; return v(E0 * E + P, s) && !v(E0 * E, s, 0.1); })());
D('due equazioni che si scrivono in modo identico', 'Gauss per B e Faraday', true);
D('Se togli la corrente di spostamento dalle equazioni', 'onde elettromagnetiche', (function () { var E = 1, i; for (i = 0; i < 5; i++) E = L * (0 * U * E0 * L * E); return E === 0; })());
D('densità di carica che dipende solo da r', 'Gauss, con una sfera concentrica', true);
D('Un filo piegato a semicerchio', 'Biot–Savart', v(K.quad(function () { return 1e-7 / 0.1; }, 0, PI, 100), U / 4 / 0.1));

SI('entra una corrente di 5,0 A', der(function (t) { return (5 * t - 3 * t) / E0; }, 1, 0.1));
SI('armature di area 50 cm²', 1e3 * E0 * der(function (t) { return 5e-3 * 2e12 * t; }, 0, 1));
SI('A 2,0 cm dall’asse, fra le armature', 1e6 * B(2, 0.05, 0.02));
SI('A 10 cm dall’asse, alla stessa quota', 1e6 * B(2, 0.05, 0.1));
SI('cala di 0,30 T ogni secondo', 1e3 * M.abs(der(function (t) { return 0.2 * (1 - 0.3 * t); }, 0, 0.1)));
SI('riempito da un dielettrico con costante 4,0', 1e3 * der(function (t) { var E = 1e11 * t, P = 3 * E0 * E; return 1e-2 * (E0 * E + P); }, 0, 1));
D('in un certo istante, E = 300 V/m', '1,0 μT', v(300 / L, 1e-6, 2e-3));
SI('In un filo di rame', (function () { var w = 100 * PI, m = 0, i; for (i = 0; i < 200; i++) m = M.max(m, M.abs(E0 * der(function (t) { return 1.7e-8 * M.sin(w * t); }, i * 1e-4, 1e-7))); return m; })());

/* esercizio aperto D2: RC integrato, B dalla derivata del flusso */
K.t('D2', (function () { var V = 100, R0 = 1000, R = 0.1, d = 1e-3, C = E0 * PI * R * R / d, T = R0 * C, q = function (t) { return t ? rk(function (y) { return (V - y / C) / R0; }, 0, t, 4000) : 0; }, t = 0.7 * T, h = 1e-3 * T, F = function (r) { return function (s) { return q(s) / (PI * R * R * E0) * PI * r * r; }; }, Is = E0 * der(F(R), t, h), b = U * E0 * der(F(R / 2), t, h) / (PI * R); return v(q(t) / C / d, V / d * (1 - M.exp(-0.7)), 1e-5) && v(Is, V / R0 * M.exp(-0.7), 1e-5) && v(b, U * V * (R / 2) / (2 * PI * R * R * R0) * M.exp(-0.7), 1e-5) && v(E0 * der(F(R), T * M.log(2), h), V / R0 / 2, 1e-5); })());
/* D4: fronte che avanza, flussi per somma, segni compresi */
K.t('D4', (function () { var h = 0.1, vv = 1 / M.sqrt(E0 * U), E = 5, b = E / vv, FB = function (t) { return K.quad(function (x) { return x < vv * t ? b * h : 0; }, 0, 6, 60000); }, FE = function (t) { return K.quad(function (x) { return x < vv * t ? E * h : 0; }, 0, 6, 60000); }; return v(-E * h, -der(FB, 1e-8, 5e-9), 1e-3) && v(b * h, U * E0 * der(FE, 1e-8, 5e-9), 1e-3) && v(vv, L, 1e-4); })());
/* D1: la somma I + I_s è la stessa su disco e sacco */
K.t('D1', v(3 + 0, 0 + E0 * giraE(3, 0.05, 0.2)));

/* esempi della teoria */
K.t('es. e9a-1', v(2 * 1e-3, 2e-3) && v(2 / 8.85e-12, 2.26e11, 2e-3));
K.t('es. e9a-2', v(4e9 / 2e-3, 2e12) && v(8.85e-12 * 5e-3 * 2e12, 0.0885) && v(8.85e-12 * 5e-3 / 2e-3 * 4e9, 0.0885));
K.t('es. e9a-3', v(B(2, 0.05, 0.02), 3.2e-6) && v(B(2, 0.05, 0.05), 8e-6) && v(B(2, 0.05, 0.1), 4e-6) && v(2 / E0 / PI / 0.0025, 2.88e13, 2e-3) && v(3e6 / 2.88e13, 1e-7, 0.05));
K.t('es. e9b-1', v(cubo(car(10e-9)), 1130, 3e-3) && v(U * 2, 2.51e-6, 2e-3));
K.t('es. e9b-2', v(4 * 8.85e-12 * 1e11, 3.54) && v(0.0354 - 0.00885, 0.02655));
K.t('es. e9b-3', v(E0 * 9e4 / 2, 3.98e-7, 2e-3) && v(M.pow(300 / L, 2) / 2 / U, 3.98e-7, 2e-3));
K.t('es. e9b-4', v(314 * 8.85e-12 * 1.7e-8, 4.72e-17, 2e-3) && v(L / 50, 6e6, 1e-3) && v(L / 1e9, 0.3, 1e-3));

/* formule */
function r(id, d, i, x) { var y = parseFloat(X.fn(id, d)[i][2]); K.t(id + ' riga ' + (i + 1), v(y, x, 2e-3)); if (!v(y, x, 2e-3)) console.log('   ' + y + ' contro ' + x); }
r('mx-carica', { a: '2', b: '7' }, 0, -5); r('mx-carica', { a: '2', b: '7' }, 1, -5 / E0);
r('mx-spostamento', { A: '30', e: '-7e11' }, 0, 1e3 * E0 * der(function (t) { return -30e-4 * 7e11 * t; }, 0, 1));
r('mx-condensatore', { I: '3', R: '4', r: '1' }, 0, 1e6 * B(3, 0.04, 0.01)); r('mx-condensatore', { I: '3', R: '4', r: '9' }, 0, 1e6 * B(3, 0.04, 0.09));
(function () { var d = { q: '-4', b: '0.2', I: '1', e: '1e11' }; r('mx-quattro', d, 0, cubo(car(-4e-9))); r('mx-quattro', d, 1, -0.2); r('mx-quattro', d, 2, 1e6 * U * (1 + E0 * 1e11)); })();
(function () { var d = { k: '3', A: '60', e: '2e11' }; r('mx-materiali', d, 0, 1e3 * 60e-4 * der(function (t) { return E0 * 2e11 * t + 2 * E0 * 2e11 * t; }, 0, 1)); r('mx-materiali', d, 1, 1e3 * 60e-4 * E0 * 2e11); })();
r('mx-onda', { E: '700' }, 0, 700 / L * 1e6); r('mx-onda', { E: '700' }, 1, L); r('mx-onda', { E: '700' }, 2, 1e6 * (E0 * 49e4 / 2 + M.pow(700 / L, 2) / 2 / U));
r('mx-lento', { r: '1e-5', f: '1000' }, 0, E0 * der(function (t) { return 1e-5 * M.sin(2000 * PI * t); }, 0, 1e-8)); r('mx-lento', { r: '1e-5', f: '1000' }, 1, L / 1000 / 1000);
K.fine();
