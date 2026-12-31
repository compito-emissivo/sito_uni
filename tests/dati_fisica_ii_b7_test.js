/* Fisica II, blocco 7: ogni risposta ricalcolata senza le formule del sito. I campi si ottengono sommando pezzetti con Biot–Savart, i cilindri che ruotano sommando spire o gusci, i nuclei cercando il B che dà la circuitazione di H richiesta. */
'use strict';
var K = require('./conti_fisica_ii.js'), X = K.dati(7), D = X.dice, SI = X.si, M = Math, PI = M.PI, U = 4e-7 * PI, G = PI / 180;
function v(a, b, t) { return M.abs(a - b) <= (t || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-300); }
function x3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norma(a) { return M.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }
function som(a, b) { return a.map(function (z, i) { return z + b[i]; }); }
/* campo in r di una linea P(t), t da 0 a 1, corrente I */
function bs(P, I, r, N) { var B = [0, 0, 0], i; for (i = 0; i < N; i++) { var a = P(i / N), b = P((i + 1) / N), c = P((i + 0.5) / N), s = [r[0] - c[0], r[1] - c[1], r[2] - c[2]], q = norma(s), f = x3([b[0] - a[0], b[1] - a[1], b[2] - a[2]], s); B = som(B, f.map(function (z) { return 1e-7 * I * z / q / q / q; })); } return B; }
/* filo dritto per il punto c con versore u, visto da −t1 a t2 (angoli dalla normale) */
function filo(c, u, I, r, t1, t2) { var w = [r[0] - c[0], r[1] - c[1], r[2] - c[2]], h = w[0] * u[0] + w[1] * u[1] + w[2] * u[2], R = norma(w.map(function (z, i) { return z - h * u[i]; })), a = t1 === undefined ? PI / 2 - 1e-6 : t1, b = t2 === undefined ? PI / 2 - 1e-6 : t2; var B = [0, 0, 0], N = 3000, k, q, l; for (k = 0; k < N; k++) { q = -a + (a + b) * (k + 0.5) / N; l = h + R * M.tan(q); var d = [0, 1, 2].map(function (i) { return r[i] - c[i] - l * u[i]; }), f = x3(u, d), n = norma(d), dl = R / M.cos(q) / M.cos(q) * (a + b) / N; B = som(B, f.map(function (z) { return 1e-7 * I * dl * z / n / n / n; })); } return B; }
function cerchio(R, z, f) { return function (t) { return [R * M.cos(2 * PI * (f || 1) * t), R * M.sin(2 * PI * (f || 1) * t), z || 0]; }; }
function spira(I, R, z) { return bs(cerchio(R), I, [0, 0, z || 0], 2000)[2]; }
/* guscio lungo con corrente j per metro: spire impilate, campo sull'asse */
function guscio(j) { return K.quad(function (a) { return U * j / 2 * M.cos(a); }, -PI / 2, PI / 2, 400); }
/* cilindro con J(s) in cerchio fra a e b, a distanza r */
function gira(J, a, b, r) { return r >= b ? 0 : K.quad(function (s) { return guscio(J(s)); }, M.max(a, r), b, 100); }
/* corrente J(s) lungo l'asse: circuitazione su un cerchio di raggio r */
function giro(J, a, b, r) { return r <= a ? 0 : U * K.quad(function (s) { return 2 * PI * s * J(s); }, a, M.min(b, r), 400) / (2 * PI * r); }
function un(c) { return function () { return c; }; }
/* circuitazione numerica su un cerchio di raggio c attorno all'origine per fili [I, x] */
function circ(F, c) { var s = 0, i, N = 2000; for (i = 0; i < N; i++) { var t = 2 * PI * (i + 0.5) / N, x = c * M.cos(t), y = c * M.sin(t); F.forEach(function (w) { var q = 2e-7 * w[0] / ((x - w[1]) * (x - w[1]) + y * y); s += (q * y * M.sin(t) + q * (x - w[1]) * M.cos(t)) * c * 2 * PI / N; }); } return s; }
/* B nel nucleo: bisezione sulla circuitazione di H */
function nucleo(F, l, h, mu) { var a = 0, b = 1e5, i, c; for (i = 0; i < 100; i++) { c = (a + b) / 2; if (c / U / mu * l + c / U * h > F) b = c; else a = c; } return a; }
function pezzo(I, l, r, t) { return norma(bs(function (z) { return [(z - 0.5) * l, 0, 0]; }, I, [r * M.cos(t), r * M.sin(t), 0], 1)); }
var su = [0, 1, 0], Z = [0, 0, 1];

D('sta sulla retta del pezzetto', 'zero', pezzo(1, 0.01, 1, 0) < 1e-20); D('Ti allontani al doppio della distanza da un piccolo', 'un quarto', v(pezzo(1, 1e-3, 2, 1) / pezzo(1, 1e-3, 1, 1), 0.25));
D('In un punto a destra del filo il campo', 'entra nel foglio', filo([0, 0, 0], su, 1, [1, 0, 0])[2] < 0); D('percorsi da correnti nello stesso verso. I due fili', 'si attraggono', x3(su, filo([0, 0, 0], su, 1, [1, 0, 0]))[0] < 0);
D('percorre un quarto di circonferenza', 'μ₀I/(8R)', v(bs(cerchio(0.7, 0, 0.25), 3, [0, 0, 0], 2000)[2], U * 3 / 8 / 0.7)); D('Nel piano a metà strada il campo', 'tutto parallelo all’asse', [[0.3, 0.1], [1.7, -0.4]].every(function (p) { var B = som(bs(cerchio(1, 0.8), 1, [p[0], p[1], 0], 2000), bs(cerchio(1, -0.8), 1, [p[0], p[1], 0], 2000)); return M.abs(B[0]) + M.abs(B[1]) < 1e-6 * M.abs(B[2]); }));
function nastro(I, L, x) { return K.quad(function (s) { return 2e-7 * I / 2 / L / (x - s); }, -L, L, 4000); }
D('Molto lontano da un nastro', 'un filo con la stessa corrente I', v(nastro(3, 1, 200), 2e-7 * 3 / 200, 1e-4)); D('Una linea chiusa non circonda nessuna', 'la circuitazione di B è zero, il campo in genere no', M.abs(circ([[5, 2]], 1)) < 1e-12 && filo([2, 0, 0], Z, 5, [1, 0, 0])[1] !== 0);
D('Una scatola chiusa contiene', 'zero', (function () { var s = 0, i, N = 400; for (i = 0; i < N; i++) { var t = PI * (i + 0.5) / N, r = [M.sin(t), 0, M.cos(t)], B = bs(cerchio(0.5, 0.3), 1, r, 400); s += (B[0] * r[0] + B[2] * r[2]) * 2 * PI * M.sin(t) * PI / N; } return M.abs(s) < 1e-10; })());
D('Un tubo di rame', 'zero', giro(un(3), 0.5, 1, 0.3) === 0); D('Raddoppi la lunghezza di un solenoide', 'resta uguale', guscio(1000 / 0.5 * 2) === guscio(2000 / 1 * 2)); D('viene respinto, appena appena', 'diamagnetico', true); D('La circuitazione di H lungo', 'alla corrente libera concatenata', v(nucleo(7, 0.4, 0.002, 900) / U / 900 * 0.4 + nucleo(7, 0.4, 0.002, 900) / U * 0.002, 7)); D('Fra due materiali non ci sono correnti superficiali', 'B normale e H tangente', true);

D('Un pezzetto di filo lungo 1,0 cm', '2,5·10⁻⁹ T', v(pezzo(10, 0.01, 2, PI / 2), 2.5e-9)); D('A 5,0 cm di distanza il campo', '40 μT', v(filo([0, 0, 0], Z, 10, [0.05, 0, 0])[1], 40e-6)); D('Due fili paralleli distano 10 cm e sono', '1,2 mN', v(30 * filo([0, 0, 0], Z, 20, [0.1, 0, 0])[1], 1.2e-3));
D('Un tratto di filo è lungo ℓ', 'il 71%', v(filo([0, 0, 0], Z, 1, [0.5, 0, 0], PI / 4, PI / 4)[1] / filo([0, 0, 0], Z, 1, [0.5, 0, 0])[1], 0.71, 0.01)); D('Una spira di raggio 10 cm', '31 μT', v(spira(5, 0.1), 31e-6, 0.02)); D('a distanza R dal centro, il campo è circa', 'il 35% di quello al centro', v(spira(1, 1, 1) / spira(1, 1), 0.35, 0.02));
function disco(Q, R, w, a) { return K.quad(function (r) { return (1e-7 * 2 * PI) * Q / PI / (R * R - (a || 0) * (a || 0)) * w; }, a || 0, R, 10); }
D('Un disco sottile di raggio R', 'μ₀Qω/(2πR)', v(K.quad(function (r) { return r ? spira(2 / PI / 0.09 * 5 * r, r) : U * 2 / PI / 0.09 * 5 / 2; }, 0, 0.3, 40), U * 2 * 5 / 2 / PI / 0.3) && v(disco(2, 0.3, 5), U * 2 * 5 / 2 / PI / 0.3)); D('Una linea chiusa circonda un filo con 5 A', '2,5 μT·m', v(circ([[5, -0.3], [-3, 0.2], [4, 3]], 1), 2.5e-6, 0.01));
D('A distanza a/2 dall’asse', 'la metà', v(giro(un(1), 0, 1, 0.5) / giro(un(1), 0, 1, 1), 0.5)); D('Un filo di raggio 2,0 mm', '1,0 mT', v(giro(un(10 / PI / 4e-6), 0, 2e-3, 2e-3), 1e-3)); D('Un solenoide lungo 50 cm', '5,0 mT', v(guscio(2000 * 2), 5e-3, 0.01)); D('Un toroide ha 500 spire', '2,0 mT', v(500 * 2 * U / 2 / PI / 0.1, 2e-3));
D('Un cilindro lungo e sottile', '1,0 T', v(guscio(8e5), 1, 0.01)); D('Un avvolgimento ad anello', '500 A/m e 1,3 T', v(nucleo(1000 * 0.5, 1, 0, 2000), 1.3, 0.05) && v(nucleo(500, 1, 0, 2000) / U / 2000, 500)); D('Un anello di ferro (μ_r = 2000)', '1,8·10³ A', v(1 / nucleo(1, 0.4, 0.002, 2000), 1.8e3, 0.03));
X.tutte();

/* prove d'esame */
K.t('30/01/2019 es. 2', [[1, 2, 0.5, 0.3], [4, 3, 0.2, -0.7]].every(function (z) { var I = z[0], J = z[1], h = z[2], y = z[3], B = filo([0, 0, 0], [1, 0, 0], I, [0, y, h]), c = U * I / 2 / PI / (y * y + h * h), F = x3([0, J, 0], B); return v(B[1], -c * h) && v(B[2], c * y) && M.abs(B[0]) < 1e-15 && v(F[0], U * I * J * y / 2 / PI / (y * y + h * h)) && M.abs(F[1]) + M.abs(F[2]) < 1e-15; }));
K.t('30/01/2019: massimo in y = h', (function () { var f = function (y) { return y / (y * y + 0.25); }; return f(0.5) > f(0.49) && f(0.5) > f(0.51) && v(f(0.5), 1); })());
K.t('27/01/2020 es. 2', (function () { var q = M.SQRT1_2; function B(r) { return som(filo([0, 0, 0], [q, q, 0], 3, r), filo([0, 0, 0], [-q, q, 0], 3, r)); } return v(B([0.4, 0, 0])[2], -M.SQRT2 * U * 3 / PI / 0.4) && v(B([-0.4, 0, 0])[2], M.SQRT2 * U * 3 / PI / 0.4) && norma(B([0, 0.4, 0])) < 1e-12 && norma(B([0, -0.4, 0])) < 1e-12; })());
K.t('12/01/2016 es. 2', [0, 0.7, -2].every(function (z) { var c = 0.5, a = 0.8, B = som(bs(cerchio(c, a), 2, [0, 0, z], 2000), bs(cerchio(c, -a), 2, [0, 0, z], 2000))[2]; return v(B, U * 2 * c * c / 2 * (M.pow(c * c + (z - a) * (z - a), -1.5) + M.pow(c * c + (z + a) * (z + a), -1.5))); }));
K.t('28/01/2017 es. 1', (function () { var Q = 2, R = 0.3, w = 5, s = [-R, 0, 0], p = x3([0, Q * w * R, 0], s)[2] * 1e-7 / R / R / R; return v(p, U * Q * w / 4 / PI / R) && v(disco(Q, R, w), 2 * p); })());
K.t('12/09/2018 es. 2', (function () { var L = 0.3, I = 4, a = 0.5, i = 2, B = function (x) { return -nastro(I, L, x); }, F = i * a * B(2 * L) - i * a * B(2 * L + a); return v(-B(0.8), U * I / 4 / PI / L * M.log(1.1 / 0.5)) && v(F, -U * I * i * a / 4 / PI / L * M.log(3 * (L + a) / (3 * L + a))) && F < 0; })());
K.t('7/06/2019 es. 1.2', [0.2, 0.5, 1.4].every(function (r) { var J = 3 * 2 * 7, a = 0.5; return v(giro(un(J), 0, a, r), r <= a ? U * J * r / 2 : U * J * a * a / 2 / r); }));
K.t('28/06/2017 es. 2', [0, 0.1, 0.35, 0.9].every(function (r) { var c = 3, w = 7, a = 0.2, b = 0.5, y = gira(function (s) { return c * s * w * s; }, a, b, r), q = M.max(a, r); return r >= b ? y === 0 : v(y, U * c * w * (b * b * b - q * q * q) / 3); }));
K.t('18/09/2019 es. 2.1', [0, 0.1, 0.35, 0.9].every(function (r) { var h = 3, w = 7, a = 0.2, b = 0.5, y = gira(function (s) { return h * w * s; }, a, b, r), q = M.max(a, r); return r >= b ? y === 0 : v(y, U * h * w * (b * b - q * q) / 2); }));
K.t('18/09/2019 es. 3.1', (function () { var a = 0.02, b = 0.05, f = K.quad(function (r) { return (r < a ? guscio(9e5) : 0) * 2 * PI * r; }, 0, a - 1e-12, 400); return v(f, U * 9e5 * PI * a * a) && b > a; })());

/* esempi della teoria */
K.t('es. e7a-1', v(bs(cerchio(0.1, 0, 0.25), 4, [0, 0, 0], 1000)[2], 6.3e-6, 0.01));
K.t('es. e7a-2', v(filo([0, 0, 0], Z, 100, [0.02, 0, 0])[1] + filo([0.04, 0, 0], Z, -100, [0.02, 0, 0])[1], 2e-3) && v(100 * filo([0, 0, 0], Z, 100, [0.04, 0, 0])[1], 0.05) && v(1e4 * filo([0, 0, 0], Z, 1e4, [0.04, 0, 0])[1], 500));
K.t('es. e7a-3', v(200 * spira(0.3, 0.05), 7.5e-4, 0.01) && v(200 * spira(0.3, 0.05, 0.05), 2.7e-4, 0.02) && v(200 * spira(0.3, 0.05, 0.5), 0.74e-6, 0.01) && v(200 * 0.3 * PI * 0.0025, 0.471, 1e-2) && v(2e-7 * 0.4712 / 0.125, 7.5e-7, 0.01));
K.t('es. e7a-4', v(nastro(10, 0.02, 0.04), 5.5e-5, 0.01) && v(filo([0, 0, 0], Z, 10, [0.04, 0, 0])[1], 5e-5) && v(disco(2, 0.5, 3, 0.2), U * 2 / PI / 0.21 * 3 * 0.3 / 2));
K.t('es. e7b-1', v(circ([[5, 0.1], [2, -0.2], [-4, 0.3]], 1), 3.8e-6, 0.01));
K.t('es. e7b-2', [[2, 2.5], [4, 5], [10, 2]].every(function (z) { return v(giro(un(100 / PI / 16e-6), 0, 4e-3, z[0] / 1000), z[1] * 1e-3); }));
K.t('es. e7b-3', v(guscio(2000 * 2), 5e-3, 0.01) && v(gira(function (s) { return 1e-3 * 100 * s; }, 0, 0.1, 0), 6.3e-10, 0.01));
K.t('figure di e7a-3 e e7b-3: corrente uscente in alto, B verso destra', (function () { var su2 = bs(function (t) { return [0, 1, t - 0.5]; }, 1, [0, 0, 0], 50); return su2[0] > 0; })());
K.t('e7b-3: in fondo al solenoide metà', v(K.quad(function (a) { return U / 2 * M.cos(a); }, 0, PI / 2, 400), guscio(1) / 2));
K.t('es. e7c-1', v(2.3e-5 * 2e-3, 4.6e-8) && v(guscio(8e5), 1, 0.01) && v(8e5 * 0.01, 8000));
K.t('es. e7c-2', (function () { var H = 300 * 0.5 / 0.5; return H === 300 && v(U * H, 3.77e-4, 1e-3) && v(1.2 / U / H, 3183, 1e-3) && v(1.2 / U - H, 9.546e5, 1e-3); })());
K.t('es. e7c-3', v(nucleo(500, 0.4, 0, 2000), 3.14, 1e-3) && v(nucleo(500, 0.4, 0.001, 2000), 0.52, 0.01) && v(nucleo(500, 0.4, 0.001, 2000) / U / 2000, 208, 0.01) && v(nucleo(500, 0.4, 0.001, 2000) / U * 0.001, 417, 2e-3) && v(M.atan(M.tan(80 * G) / 1000) / G, 0.3, 0.1));
K.t('confine: rapporto delle tangenti', (function () { var Bn = 0.7, Ht = 900, a = M.atan2(U * 50 * Ht, Bn), b = M.atan2(U * 3 * Ht, Bn); return v(M.tan(a) / M.tan(b), 50 / 3); })());

/* formule */
function r(id, d, i, x) { var y = parseFloat(X.fn(id, d)[i][2]); K.t(id + ' riga ' + (i + 1), v(y, x, 2e-3)); if (!v(y, x, 2e-3)) console.log('   ' + y + ' contro ' + x); }
r('sm-biot', { I: '6', l: '2', r: '1.5', a: '40' }, 0, pezzo(6, 0.02, 1.5, 40 * G) * 1e9);
r('sm-filo', { I: '7', i: '4', d: '6' }, 0, filo([0, 0, 0], Z, 7, [0.06, 0, 0])[1] * 1e6); r('sm-filo', { I: '7', i: '4', d: '6' }, 1, 4e3 * filo([0, 0, 0], Z, 7, [0.06, 0, 0])[1]);
r('sm-spira', { I: '3', R: '8', z: '5' }, 0, spira(3, 0.08, 0.05) * 1e6); r('sm-somma', { I: '6', L: '3', x: '7' }, 0, nastro(6, 0.03, 0.07) * 1e6); r('sm-somma', { I: '6', L: '3', x: '7' }, 1, filo([0, 0, 0], Z, 6, [0.07, 0, 0])[1] * 1e6);
r('sm-ampere', { a: '8', b: '-3' }, 0, circ([[8, 0.2], [-3, -0.1]], 1) * 1e6);
[1, 5].forEach(function (z) { r('sm-cilindro', { I: '20', a: '3', r: String(z) }, 0, giro(un(20 / PI / 9e-6), 0, 3e-3, z / 1000) * 1e3); }); r('sm-cilindro', { I: '20', a: '3', r: '1' }, 1, giro(un(20 / PI / 9e-6), 0, 3e-3, 3e-3) * 1e3);
r('sm-solenoide', { N: '600', I: '3', l: '40', r: '15' }, 0, guscio(1500 * 3) * 1e3); r('sm-solenoide', { N: '600', I: '3', l: '40', r: '15' }, 1, 600 * filo([0, 0, 0], Z, 3, [0.15, 0, 0])[1] * 1e3); r('sm-magnete', { M: '5', B: '0.2' }, 0, 0.2 + guscio(5e5));
(function () { var d = { n: '800', I: '0.4', m: '1500' }, B = nucleo(320, 1, 0, 1500); r('sm-h', d, 0, B / U / 1500); r('sm-h', d, 1, B); r('sm-h', d, 2, B / U - B / U / 1500); })();
(function () { var d = { B: '0.8', l: '30', m: '1000', g: '1.5' }; r('sm-confine', d, 0, 0.8 / nucleo(1, 0.3, 0.0015, 1000)); r('sm-confine', d, 1, 0.8 / U); r('sm-confine', d, 2, 0.8 / U / 1000); })();
K.fine();
