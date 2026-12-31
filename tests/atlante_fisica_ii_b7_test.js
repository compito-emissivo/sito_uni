/* Laboratori del blocco 7 di Fisica II: ogni domanda si rilegge dal testo e si ricalcola qui sommando pezzetti di corrente con Biot–Savart, anellini e gusci, senza usare le formule finali del laboratorio. */
'use strict';
var K = require('./conti_fisica_ii.js'), m = K.m, M = Math, PI = M.PI, U = 4e-7 * PI;
function n(s) { return parseFloat(s.replace('−', '-').replace(/\s/g, '').replace(',', '.')); }
function v(a, b, t) { return M.abs(a - b) <= (t || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-14); }
/* Biot–Savart su una linea P(t), t da 0 a 1, nel punto r */
function bs(P, I, r, N) { var B = [0, 0, 0], i, k; for (i = 0; i < N; i++) { var a = P(i / N), b = P((i + 1) / N), c = P((i + 0.5) / N), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], s = [r[0] - c[0], r[1] - c[1], r[2] - c[2]], q = s[0] * s[0] + s[1] * s[1] + s[2] * s[2]; k = 1e-7 * I / q / M.sqrt(q); B[0] += k * (d[1] * s[2] - d[2] * s[1]); B[1] += k * (d[2] * s[0] - d[0] * s[2]); B[2] += k * (d[0] * s[1] - d[1] * s[0]); } return B; }
/* filo infinito lungo z in (c, 0): pezzetti a passo angolare costante */
function dritto(I, c, x, y) { var a = x - c, R = M.sqrt(a * a + y * y), s = 0, N = 4000, i, t, l, q, d; for (i = 0; i < N; i++) { t = -PI / 2 + PI * (i + 0.5) / N; l = R * M.tan(t); d = R / M.cos(t) / M.cos(t) * PI / N; q = M.sqrt(R * R + l * l); s += 1e-7 * I * d / q / q / q; } return [-s * y, s * a]; }
function arco(R, f, z) { return function (t) { return [R * M.cos(2 * PI * f * t), R * M.sin(2 * PI * f * t), z || 0]; }; }
function spira(I, R, z) { return bs(arco(R, 1), I, [0, 0, z], 3000)[2]; }
/* guscio di raggio s con corrente j per metro, lungo: spire una sull'altra, campo nel piano di mezzo sull'asse */
function guscio(j, s) { return K.quad(function (a) { var z = s * M.tan(a); return U * j * s * s / 2 / M.pow(s * s + z * z, 1.5) * s / M.cos(a) / M.cos(a); }, -PI / 2 + 1e-6, PI / 2 - 1e-6, 400); }
/* corrente J(s) lungo l'asse entro r, poi giro di raggio r */
function giro(J, a, b, r) { return U * K.quad(function (s) { return 2 * PI * s * J(s); }, a, M.max(a, M.min(b, r)), 400) / (2 * PI * r); }
/* nucleo: cerco B perché la circuitazione di H valga NI */
function trovaB(F, l, h, mu) { var a = 0, b = 1e4, i, c; for (i = 0; i < 90; i++) { c = (a + b) / 2; if (c / U / mu * l + c / U * h > F) b = c; else a = c; } return a; }
var G = PI / 180;
var A = K.corri(7, {
 pezzetto: function (x) { var r = m(x, /lungo (\d+) mm è percorso da (\d+) A.*a (\d+) cm, .*forma (\d+)°/), d = r[3] / 100; return M.abs(bs(function (t) { return [(t - 0.5) * r[1] / 1000, 0, 0]; }, +r[2], [d * M.cos(r[4] * G), d * M.sin(r[4] * G), 0], 1)[2]) * 1e9; },
 vicino: function (x) { var r = x.testo.match(/A (\d+) cm da un filo.*campo di (\S+) μT/), q; if (r) return n(r[2]) * 1e-6 / dritto(1, 0, r[1] / 100, 0)[1]; q = m(x, /porta (\d+) A.*a (\d+) cm/); return dritto(+q[1], 0, q[2] / 100, 0)[1] * 1e6; },
 coppia: function (x) { var r = m(x, /distano (\d+) cm e portano (\d+) A e (\d+) A (nello|in versi)/), d = r[1] / 200; return M.abs(dritto(+r[2], -d, 0, 0)[1] + (r[4] === 'nello' ? 1 : -1) * dritto(+r[3], d, 0, 0)[1]) * 1e6; },
 spinta: function (x) { var r = m(x, /distano (\d+) cm e portano (\d+) A e (\d+) A.*lungo (\d+) m/); return r[3] * r[4] * dritto(+r[2], 0, r[1] / 100, 0)[1] * 1000; },
 giro: function (x) { var r = m(x, /senso (orario|antiorario).*con (\d+) A uscenti.*con (\d+) A entranti.*filo con (\d+) A/), s = 0, i, t, a, b, d, N = 600; for (i = 0; i < N; i++) { t = 2 * PI * (i + 0.5) / N; a = 0.3 * M.cos(t); b = 0.3 * M.sin(t); d = [[+r[2], -0.1], [-r[3], 0.1], [+r[4], 0.7]].reduce(function (z, w) { var q = 2e-7 * w[0] / ((a - w[1]) * (a - w[1]) + b * b); return [z[0] - q * b, z[1] + q * (a - w[1])]; }, [0, 0]); s += (-d[0] * M.sin(t) + d[1] * M.cos(t)) * 0.3 * 2 * PI / N; } return (r[1] === 'orario' ? -1 : 1) * s * 1e6; },
 centro: function (x) { var r = x.testo.match(/di (\d+) spir[ae], raggio (\d+) cm, porta (\d+) A/), q; if (r) return r[1] * spira(+r[3], r[2] / 100, 0) * 1e6; q = m(x, /porta (\d+) A.*percorre (mezza|un quarto).*raggio (\d+) cm/); return bs(arco(q[3] / 100, q[2] === 'mezza' ? 0.5 : 0.25), +q[1], [0, 0, 0], 2000)[2] * 1e6; },
 asse: function (x) { var r = m(x, /raggio (\d+) cm porta (\d+) A.*a (\d+) cm dal centro/); return spira(+r[2], r[1] / 100, r[3] / 100) * 1e6; },
 nastro: function (x) { var r = m(x, /largo (\d+) cm, porta (\d+) A.*a (\d+) cm dalla/), l = r[1] / 200; return K.quad(function (s) { return 2e-7 * r[2] / 2 / l / (r[3] / 100 - s); }, -l, l, 2000) * 1e6; },
 disco: function (x) { var r = m(x, /Un (disco|anello).*raggio (\d+) cm ha carica (\d+) μC.*a (\d+) rad/), R = r[2] / 100, Q = r[3] * 1e-6, w = +r[4], k = spira(1, 1, 0); return (r[1] === 'anello' ? k / R * Q * w / 2 / PI : K.quad(function (s) { return s ? k / s * Q / PI / R / R * 2 * PI * s * w / 2 / PI : k * Q / PI / R / R * w; }, 0, R, 400)) * 1e12; },
 grosso: function (x) { var r = m(x, /raggio (\d+) mm porta (\d+) A.*a (\S+) mm/), a = r[1] / 1000; return giro(function () { return r[2] / PI / a / a; }, 0, a, n(r[3]) / 1000) * 1000; },
 bobina: function (x) { var r = x.testo.match(/toroide ha (\d+) spire e corrente (\S+) A.*a (\d+) cm/), q; if (r) return U * r[1] * n(r[2]) / (2 * PI * r[3] / 100) * 1000; q = m(x, /lungo (\d+) cm ha (\d+) spire e corrente (\S+) A/); return guscio(q[2] / (q[1] / 100) * n(q[3]), 0.01) * 1000; },
 ruota: function (x) { var r = m(x, /raggi (\d+) cm e (\d+) cm, densità di carica uniforme (\d+) mC\/m³ e ruota attorno al suo asse a (\d+) rad/), d = x.testo.match(/B a (\S+) cm/), a = M.max(r[1] / 100, d ? n(d[1]) / 100 : 0), b = r[2] / 100; return K.quad(function (s) { return guscio(r[3] * 1e-3 * r[4] * s, s); }, a, b, 40) * 1e9; },
 magnete: function (x) { var a = +m(x, /uniforme di (\d+)·10⁵/)[1] * 1e5, q = x.testo.match(/lungo (\d+) cm, in/); return q ? a * q[1] / 1e5 : guscio(a, 0.01); },
 nucleo: function (x) { var r = m(x, /media (\d+) cm e (\d+) spire con (\S+) A.*μ_r = ([\d.  ]+?)\. Quanto/), b = trovaB(r[2] * n(r[3]), r[1] / 100, 0, n(r[4].replace('.', ''))); return /H nel ferro/.test(x.testo) ? b / U / n(r[4].replace('.', '')) : b; },
 taglio: function (x) { var r = m(x, /μ_r = (\d+) ha un percorso di (\d+) cm nel ferro e un taglio di (\d+) mm.*B = (\S+) T/), B = n(r[4]); return B / trovaB(1, r[2] / 100, r[3] / 1000, +r[1]); },
 angolo: function (x) { var r = m(x, /μ_r = (\d+) all’aria.*angolo di (\d+)°/), Bn = M.cos(r[2] * G), Ht = M.sin(r[2] * G) / U / r[1]; return M.atan2(U * Ht, Bn) / G; }
})._core;
/* laboratori */
[[10, 10, 8, 3, 2], [15, -5, 12, 0, 3.5], [0, 20, 5, 1, -6]].forEach(function (z) { var p = { I: z[0], J: z[1], d: z[2], y: z[3], x: z[4] }, q = A.fili(p), a = dritto(p.I, -p.d / 200, p.x / 100, p.y / 100), b = dritto(p.J, p.d / 200, p.x / 100, p.y / 100); K.t('fili ' + z.join(), v(q.t[0] + 1, (a[0] + b[0]) * 1e6 + 1) && v(q.t[1], (a[1] + b[1]) * 1e6) && v(q.F / 1e6 + 1, M.abs(p.J * dritto(p.I, 0, p.d / 100, 0)[1]) + 1, 1e-8)); });
K.t('fili: nullo a metà', A.fili({ I: 10, J: 10, d: 8, y: 0, x: 0 }).B < 1e-9); K.t('fili: continuo sulla superficie', v(A.uno(5, 0, 0.3 - 1e-9, 0)[1], A.uno(5, 0, 0.3 + 1e-9, 0)[1], 1e-6) && A.uno(5, 0, 0, 0)[1] === 0);
[['c', 10, 5, 5, 0], ['o', 3, 7, 12, 4.5], ['n', 5, 10, 0, -8]].forEach(function (z) { var p = { k: z[0], I: z[1], R: z[2], s: z[3], z: z[4] }, a = spira(p.I, p.R / 100, (p.z + p.s / 2) / 100), b = p.k === 'n' ? 0 : (p.k === 'o' ? -1 : 1) * spira(p.I, p.R / 100, (p.z - p.s / 2) / 100); K.t('spire ' + z.join(), v(A.spire(p).t, (a + b) * 1e6, 1e-4)); });
K.t('Helmholtz: piatta al centro', (function () { function f(z) { return A.spire({ k: 'c', I: 10, R: 5, s: 5, z: z }).t; } return M.abs(f(0.5) / f(0) - 1) < 2e-4 && f(3) < f(0); })());
[[10, 4, 5, 3], [30, 1, 30, 0.5]].forEach(function (z) { var p = { I: z[0], L: z[1], n: z[2], g: z[3] }, q = A.nastro(p), x = (p.L + p.g) / 100, s = 0, i; for (i = 0; i < p.n; i++) s += 2e-7 * p.I / p.n / (x + p.L / 100 - 2 * p.L / 100 * (i + 0.5) / p.n); K.t('nastro ' + z.join(), v(q.n, s * 1e6) && v(q.v, K.quad(function (t) { return 2e-7 * p.I / (2 * p.L / 100) / (x - t); }, -p.L / 100, p.L / 100, 4000) * 1e6, 1e-4) && v(A.nastro({ I: p.I, L: p.L, n: 3000, g: p.g }).n, q.v, 1e-4)); });
[['f', 5, 2, 1], ['f', 5, 2, 3], ['f', 7, 0, 9], ['g', 5, 2, 1], ['g', 5, 2, 3], ['g', 3, 0, 6]].forEach(function (z) { var p = { t: z[0], J: z[1], a: z[2], r: z[3] }, J = p.J * 1e4, b = 0.04, r = p.r / 100, a = p.a / 100, y = p.t === 'f' ? giro(function () { return J; }, a, b, r) : r >= b ? 0 : K.quad(function (s) { return guscio(J * s / b, s); }, M.max(a, r) || 1e-9, b, 60); K.t('cilindri ' + z.join(), v(A.cil(p).B + 1, y * 1000 + 1)); });
[[500, '2000', 1], [300, '500', 0], [2000, '5000', 5]].forEach(function (z) { var q = A.nucleo({ F: z[0], m: z[1], h: z[2] }); K.t('nucleo ' + z.join(), v(q.B, trovaB(z[0], 0.4, z[2] / 1000, +z[1])) && v(q.Hf * 0.4 + q.Ha * z[2] / 1000, z[0]) && v(q.qa * z[0], q.Ha * z[2] / 1000)); });
[['5', 60], ['2000', 80], ['1', 33], ['50', 0]].forEach(function (z) { var q = A.piega({ m: z[0], t: z[1] }); K.t('confine ' + z.join(), v(q.Bt2 * z[0], q.Bt1) && v(M.tan(q.t2 * G) + 1, M.tan(z[1] * G) / z[0] + 1) && v(q.B2 * q.B2, q.Bn * q.Bn + q.Bt2 * q.Bt2)); });
K.fine();
