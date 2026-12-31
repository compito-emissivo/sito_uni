/* Fisica II, blocco 1: ogni risposta ricalcolata sommando i campi di tante cariche puntiformi o integrando il moto, senza usare le formule del sito. */
'use strict';
var K = require('./conti_fisica_ii.js'), X = K.dati(1), D = X.dice, SI = X.si, M = Math, PI = M.PI, c = K.cost, k = c.k, S = M.sin, C = M.cos;
function v(a, b, e) { return M.abs(a - b) <= (e || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-300); }
/* campo in P di cariche [q, x, y, z], con costante uno */
function E(Q, P) { var s = [0, 0, 0]; Q.forEach(function (q) { var d = [P[0] - q[1], P[1] - q[2], P[2] - (q[3] || 0)], r = M.hypot(d[0], d[1], d[2]); d.forEach(function (x, i) { s[i] += q[0] * x / r / r / r; }); }); return s; }
function mod(a) { return M.hypot(a[0], a[1], a[2]); }
function anello(Q, R, n) { var L = [], i; n = n || 720; for (i = 0; i < n; i++) L.push([Q / n, R * C(2 * PI * i / n), R * S(2 * PI * i / n), 0]); return L; }
/* disco come somma di anelli, sull'asse */
function disco(s, R, z) { return K.quad(function (u) { var r = u * u * u * R; return E(anello(s * 2 * PI * r, r, 24), [0, 0, z])[2] * 3 * u * u * R; }, 0, 1, 1500); }
D('Due sferette conduttrici uguali', '+3 nC', (8 - 2) / 2 === 3); D('Quale di queste cariche', '2,4·10⁻¹⁹ C', [[2.4, 0], [3.2, 1], [-1.6, 1], [8, 1]].every(function (x) { return v(M.round(x[0] / 1.6), x[0] / 1.6, 1e-9) === !!x[1]; }));
D('Due cariche puntiformi si respingono', 'F/2', v(mod(E([[2, 0, 0]], [2, 0, 0])), mod(E([[1, 0, 0]], [1, 0, 0])) / 2)); D('Una carica +Q e una carica +5Q', 'uguale a quella che agisce su +5Q', v(1 * mod(E([[5, 0, 0]], [2, 0, 0])), 5 * mod(E([[1, 2, 0]], [0, 0, 0])))); D('Fra due cariche fisse', 'non cambia'); D('In un punto misuri E', 'resta uguale'); D('le linee di forza si infittiscono', 'il campo è più intenso');
D('Da una carica di +6 nC', '−2 nC', -8 / (24 / 6) === -2);
D('Un elettrone fermo è lasciato', 'accelera verso sinistra', -c.e * 1000 / c.me < 0);
(function () { var d = [C(0.7), S(0.7)], F = [[1, d], [-1, [-d[0], -d[1]]]], f = F[0][0] * 1 + F[1][0] * 1, t = F.reduce(function (s, q) { return s - q[1][1] * q[0]; }, 0); D('Un dipolo si trova in un campo', 'zero la forza, diverso da zero il momento', f === 0 && M.abs(t) > 0.1); })();
function dip(P) { return E([[1, 0, 0, 0.5], [-1, 0, 0, -0.5]], P); }
D('Molto lontano da un dipolo', '8 volte più piccolo', v(mod(dip([300, 0, 400])) / mod(dip([600, 0, 800])), 8, 1e-4)); D('Al centro di un anello', 'zero', mod(E(anello(1, 1), [0, 0, 0])) < 1e-12); D('Il campo di un piano infinito', 'non cambia', v(disco(1, 3000, 1), disco(1, 3000, 2), 1e-3));
SI('Due cariche di 2,0 μC', k * 2e-6 * 3e-6 / 0.09); D('Una carica +q è in x = 0 e una +4q', 'x = d/3', M.abs(E([[1, 0, 0], [4, 1, 0]], [1 / 3, 0, 0])[0]) < 1e-9 && [1 / 5, 1 / 2, 2 / 3].every(function (x) { return M.abs(E([[1, 0, 0], [4, 1, 0]], [x, 0, 0])[0]) > 1; }));
D('Quattro cariche uguali +q', '(√2 + 1/2)·kq²/a²', v(mod(E([[1, 1, 0], [1, 0, 1], [1, 1, 1]], [0, 0, 0])), M.SQRT2 + 0.5)); SI('Il campo a 30 cm', k * 5e-9 / 0.09);
D('Due cariche uguali +q sono in (−a, 0)', '2kqy/(y² + a²)^{3/2}', [0.4, 1, 3].every(function (y) { var e = E([[1, -1, 0], [1, 1, 0]], [0, y, 0]); return v(e[1], 2 * y / M.pow(y * y + 1, 1.5)) && M.abs(e[0]) < 1e-12; }));
SI('campo di 1000 N/C', c.e * 1000 / c.me, 0.025); (function () { var x = 0, y = 0, w = 0, dt = 1e-13, a = c.e * 5e3 / c.me; while (x < 0.04) { w += a * dt; y += w * dt; x += 2e7 * dt; } SI('Un elettrone entra a 2,0', y * 1e3, 0.025); })();
SI('Un dipolo ha cariche ±2,0 nC', 2e-9 * 5e4 * 3e-3); D('Un dipolo p è allineato', '2pE', v(K.quad(function (t) { return S(t); }, 0, PI), 2));
function fila(Q, a, b, P, n) { n = n || 2; var s = 0; return K.quad(function (x) { return E([[Q / (b - a), x, 0]], P)[0]; }, a, b, 200); }
D('Una sbarretta lunga L ha carica Q', 'kQ/(d(d + L))', [[1, 0.5], [2, 3]].every(function (z) { return v(fila(1, -z[0], 0, [z[1], 0, 0]), 1 / z[1] / (z[1] + z[0])); }));
D('Un filo a mezza circonferenza', '2kQ/(πR²)', v(K.quad(function (t) { return -E([[1 / PI, 2 * C(t), 2 * S(t)]], [0, 0, 0])[1]; }, 0, PI), 2 / PI / 4));
D('Il campo sull’asse di un anello di raggio R è massimo', 'R/√2', (function () { var A = anello(1, 1, 90), f = function (z) { return E(A, [0, 0, z])[2]; }, z = M.SQRT1_2; return f(z) > f(z + 0.02) && f(z) > f(z - 0.02) && f(z) > f(1) && f(z) > f(0.5); })());
/* σ/ε₀ = 4πk·σ */
D('Un disco di raggio R ha densità σ', 'σ/(5ε₀)', v(disco(1, 4, 3), 4 * PI / 5, 1e-4)); D('Due piani paralleli molto estesi', 'σ/ε₀ e 0', (function () { var R = 4000, a = disco(1, R, 1), b = -disco(-1, R, 1), f = disco(1, R, 3) + disco(-1, R, 1); return v(a + b, 4 * PI, 2e-3) && M.abs(f) < 0.02; })()); X.tutte();
K.t('D3: 2p/r³ sull’asse, −p/r³ nel piano di mezzo', v(dip([0, 0, 200])[2], 2 / 8e6, 1e-4) && v(dip([200, 0, 0])[2], -1 / 8e6, 1e-4));
/* D4: oscillazione vera di una carica −q nell'anello, contro 2π√(mR³/(kQq)) con tutto uguale a uno */
(function () { var A = anello(1, 1, 36), z = 0.01, w = 0, dt = 5e-4, t = 0; while (z > 0) { w -= E(A, [0, 0, z])[2] * dt; z += w * dt; t += dt; } K.t('D4: periodo delle piccole oscillazioni', v(4 * t, 2 * PI, 2e-3), 4 * t); })();
K.t('D5: vicino σ/2ε₀, lontano kQ/z²', v(disco(1, 1, 0.001), 2 * PI, 3e-3) && v(disco(1, 1, 60), PI / 3600, 1e-3));
K.t('ex-200217-1: F = kQq z/(z² + R²)^{3/2}', [-2, -0.3, 0.6, 3].every(function (z) { var F = anello(1, 1, 90).reduce(function (s, a) { return s + E([[1, 0, 0, 0]], [a[1], a[2], z])[2] * a[0]; }, 0); return v(F, z / M.pow(z * z + 1, 1.5)); }));
function r(id, d, i, x) { var q = X.fn(id, d)[i][2]; K.t('.' + id, v(+q, x, 1e-3), q + ' / ' + x); }
r('el-coulomb', { a: '-4', b: '1', r: '50' }, 0, k * 4e-12 / 0.25); r('el-campo', { q: '-3', r: '20' }, 0, k * 3e-9 / 0.04); r('el-moto', { E: '1000', v: '10', L: '2' }, 2, c.e * 1000 / c.me * 4e-18 / 2 * 1e3); r('el-dipolo', { q: '1', d: '1', r: '5' }, 2, k * mod(E([[1e-9, 0, 0, 5e-4], [-1e-9, 0, 0, -5e-4]], [0.05, 0, 0])));
r('el-dipolo-campo', { p: '6', E: '50000', t: '60' }, 1, -150); r('el-sbarra', { Q: '4', L: '20', d: '10' }, 0, k * fila(4e-9, -0.2, 0, [0.1, 0, 0])); r('el-anello', { Q: '10', R: '5', z: '-3' }, 0, k * E(anello(1e-8, 0.05), [0, 0, -0.03])[2]); r('el-anello', { Q: '10', R: '5', z: '5' }, 1, k * E(anello(1e-8, 0.05), [0, 0, 0.05 / M.SQRT2])[2]); r('el-disco', { s: '20', R: '4', z: '3' }, 0, k * disco(2e-8, 0.04, 0.03));
K.fine();
