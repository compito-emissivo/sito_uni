/* Fisica II, blocco 6: ogni risposta ricalcolata senza le formule del sito. Le traiettorie si ottengono integrando m·a = q(E + v × B) passo per passo, le forze sui circuiti sommando I·dl × B su pezzetti, i corpi che ruotano sommando anellini. */
'use strict';
var K = require('./conti_fisica_ii.js'), X = K.dati(6), D = X.dice, SI = X.si, M = Math, PI = M.PI, e = 1.602e-19, u = 1.6605e-27, mp = 1.673e-27, me = 9.109e-31;
function v(a, b, t) { return M.abs(a - b) <= (t || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-300); }
function x3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norma(a) { return M.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }
/* un passo RK4 di durata h su s = [r, v]; Ef e Bf campi in funzione della posizione */
function passo(s, qm, Ef, Bf, h) { function f(z) { var E = Ef(z), L = x3(z.slice(3), Bf(z)); return [z[3], z[4], z[5], qm * (E[0] + L[0]), qm * (E[1] + L[1]), qm * (E[2] + L[2])]; } function p(a, k, c) { return a.map(function (t, i) { return t + c * k[i]; }); } var a = f(s), b = f(p(s, a, h / 2)), c = f(p(s, b, h / 2)), d = f(p(s, c, h)); return s.map(function (t, i) { return t + h * (a[i] + 2 * b[i] + 2 * c[i] + d[i]) / 6; }); }
function un(a) { return function () { return a; }; }
/* giro completo in B lungo z: diametro percorso, durata, avanzamento */
function giro(q, m, vp, vz, B) { var h = 2e-3 * m / M.abs(q) / B, s = [0, 0, 0, vp, 0, vz], t = 0, prima, min = 0, max = 0, n = 0; do { prima = s; s = passo(s, q / m, un([0, 0, 0]), un([0, 0, B]), h); t += h; min = M.min(min, s[1]); max = M.max(max, s[1]); n++; } while (n < 100 || !(prima[4] * s[4] <= 0 && s[3] > 0)); var f = prima[4] / (prima[4] - s[4]); return { r: (max - min) / 2, T: t - h * (1 - f), z: prima[2] + f * (s[2] - prima[2]), v: norma(s.slice(3)) }; }
/* semispazio (o striscia larga d) x > 0 con B lungo z: dove e come esce */
function attraversa(q, m, v0, B, d) { var h = 1e-3 * m / M.abs(q * B), s = [0, 0, 0, v0, 0, 0], n = 0, p; do { p = s; s = passo(s, q / m, un([0, 0, 0]), un([0, 0, B]), h); n++; } while (s[0] > 0 && s[0] < d && n < 1e5); var f = s[0] <= 0 ? p[0] / (p[0] - s[0]) : (d - p[0]) / (s[0] - p[0]); return { passa: s[0] >= d, y: p[1] + f * (s[1] - p[1]), v: s.slice(3), a: M.abs(M.atan2(s[4], s[3])) * 180 / PI }; }
/* forza e momento su un circuito: punti P(t), t da 0 a 1, corrente I, campo B(r) */
function circuito(P, I, B, N) { var F = [0, 0, 0], T = [0, 0, 0], i, n = N || 4000; for (i = 0; i < n; i++) { var a = P(i / n), b = P((i + 1) / n), c = P((i + 0.5) / n), f = x3([b[0] - a[0], b[1] - a[1], b[2] - a[2]], B(c)).map(function (z) { return z * I; }), t = x3(c, f); F = F.map(function (z, k) { return z + f[k]; }); T = T.map(function (z, k) { return z + t[k]; }); } return { F: F, T: T }; }
function cerchio(R, x0) { return function (t) { return [(x0 || 0) + R * M.cos(2 * PI * t), R * M.sin(2 * PI * t), 0]; }; }
function quadro(a, x0) { return function (t) { t = 4 * t; var k = M.min(3, M.floor(t)), f = t - k, P = [[0, 0], [a, 0], [a, a], [0, a], [0, 0]]; return [x0 + P[k][0] + f * (P[k + 1][0] - P[k][0]), P[k][1] + f * (P[k + 1][1] - P[k][1]), 0]; }; }
/* spira rettangolare con normale a θ da x, asse z */
function gira(P, th) { return function (t) { var p = P(t); return [-M.sin(th) * p[1], M.cos(th) * p[1], -p[0]]; }; }
var esce = un([0, 0, 1]);

D('Metti una carica ferma', 'resta ferma', norma(x3([0, 0, 0], [0, 0, 1])) === 0); D('Un elettrone va verso destra', 'verso l’alto', -x3([1, 0, 0], [0, 0, 1])[1] > 0); D('Il lavoro della forza magnetica', 'sempre nullo', v(giro(e, mp, 1e6, 0, 0.5).v, 1e6, 1e-9));
D('Se raddoppi la velocità, il tempo', 'resta uguale', v(giro(e, mp, 1e6, 0, 0.5).T, giro(e, mp, 2e6, 0, 0.5).T)); D('con velocità parallela a B', 'una retta', norma(x3([0, 0, 1], [0, 0, 1])) === 0);
D('Un protone attraversa un selettore', 'passa dritto', (function () { var s = [0, 0, 0, 2e5, 0, 0], i; for (i = 0; i < 2000; i++) s = passo(s, 2 * e / 6.645e-27, un([0, 3e4, 0]), un([0, 0, 0.15]), 1e-10); return M.abs(s[1]) < 1e-9 && v(s[0], 0.04); })());
D('uno ione più veloce di E/B', 'dalla parte della forza magnetica', 3e4 - 3e5 * 0.15 < 0 && x3([3e5, 0, 0], [0, 0, 0.15])[1] < 0); D('in una regione molto estesa', 'esce dopo mezzo giro, con velocità opposta', (function () { var a = attraversa(e, 20 * u, 1e5, 0.2, 1e9); return v(a.v[0], -1e5, 1e-3) && !a.passa; })());
D('Una spira di forma qualunque', 'zero', norma(circuito(function (t) { var a = 2 * PI * t; return [M.cos(a) + 0.3 * M.cos(3 * a), 2 * M.sin(a), 0.4 * M.sin(2 * a)]; }, 2, un([0.3, -0.7, 1.1])).F) < 1e-9);
function coppia(th) { return circuito(gira(cerchio(0.1), th), 1, un([1, 0, 0])).T[2]; }
D('può girare liberamente', 'parallelo a B', M.abs(coppia(0)) < 1e-12 && coppia(0.1) < 0 && coppia(-0.1) > 0 && coppia(PI - 0.1) < 0); D('è massimo quando il campo è', 'nel piano della spira', M.abs(coppia(PI / 2)) > M.abs(coppia(PI / 4)) && M.abs(coppia(0)) < 1e-12);
D('un campo che cresce verso destra', 'verso destra', circuito(cerchio(0.1), 1, function (p) { return [0, 0, 1 + p[0]]; }).F[0] > 0); D('Un anello con carica negativa', 'verso il basso', -1 * x3([1, 0, 0], [0, 1, 0])[2] < 0); D('segno della tensione di Hall', 'se i portatori sono positivi o negativi', x3([1, 0, 0], [0, 0, 1])[1] === -1 * x3([-1, 0, 0], [0, 0, 1])[1]);

SI('Un protone va a 2,0·10⁶', e * norma(x3([2e6, 0, 0], [0, 0, 0.3])), 0.03); SI('Un elettrone va a 1,0·10⁷', e * norma(x3([1e7, 0, 0], [0.02 * M.cos(PI / 6), 0.02 / 2, 0])), 0.03);
D('Un protone entra a 1,0·10⁶', '2,1 cm', v(giro(e, mp, 1e6, 0, 0.5).r, 0.021, 0.03)); D('Per fare un giro impiega circa', '36 ns', v(giro(-e, me, 1e6, 0, 1e-3).T, 36e-9, 0.03)); D('A ogni giro avanza di circa', '13 cm', v(giro(e, mp, 1e5, 2e5, 0.1).z, 0.13, 0.03));
D('Passano dritti gli ioni', '2,0·10⁵ m/s', v(2e5 * 0.15, 3e4)); D('Ioni Ne⁺ di massa 20 e 22', '4,9%', v(attraversa(e, 22 * u, M.sqrt(2 * e * 5e3 / 22 / u), 0.2, 9).y / attraversa(e, 20 * u, M.sqrt(2 * e * 5e3 / 20 / u), 0.2, 9).y, 1.049, 1e-3));
D('in una striscia larga 10 cm con B = 0,20 T', '1,9·10⁶ m/s', attraversa(e, mp, 1.93e6, 0.2, 0.1).passa && !attraversa(e, mp, 1.9e6, 0.2, 0.1).passa);
SI('Un filo lungo 50 cm', norma(circuito(function (t) { return [t / 2, 0, 0]; }, 4, un([0, 0, 0.3]), 10).F)); D('Un filo a forma di semicirconferenza', '2RIB', v(norma(circuito(function (t) { return cerchio(0.7)(t / 2); }, 3, un([0, 0, 2])).F), 2 * 0.7 * 3 * 2));
SI('Una bobina ha 100 spire', 100 * M.abs(circuito(gira(cerchio(M.sqrt(2e-3 / PI)), PI / 2), 2, un([0.5, 0, 0])).T[2])); D('Per capovolgerla serve un lavoro', '0,40 J', v(K.quad(function (t) { return 0.4 * 0.5 * M.sin(t); }, 0, PI, 2000), 0.4)); D('Una spira quadrata di lato a', 'Ia²B₀/L', v(circuito(quadro(0.3, 1.1), 2, function (p) { return [0, 0, 5 * p[0] / 4]; }).F[0], 2 * 0.09 * 5 / 4));
/* anello: metà della somma di r × v dq */
function mag(dq) { return dq / 2; } D('Un anello sottile di raggio a', 'Qωa²/2', v(mag(3) * norma(x3([0.4, 0, 0], x3([0, 0, 7], [0.4, 0, 0]))), 3 * 7 * 0.16 / 2)); D('Una striscia di rame', '7,3 μV', (function () { var w = 0.013, t = 1e-4, vd = 10 / (8.5e28 * 1.6e-19 * w * t); return v(vd * 1 * w, 7.3e-6, 0.01); })());
X.tutte();

/* prove d'esame */
K.t('24/02/2014 es. 2', [[1, 2, 3, 0.7], [5, 6, 0.4, 2]].every(function (z) { var V = z[2], B = z[3], q = 1.3, d = attraversa(q, z[0], M.sqrt(2 * q * V / z[0]), -B, 1e9).y, D2 = attraversa(q, z[1], M.sqrt(2 * q * V / z[1]), -B, 1e9).y; return v(d, 2 / B * M.sqrt(2 * z[0] * V / q), 1e-4) && v(D2 - d, 2 / B * M.sqrt(2 * V / q) * (M.sqrt(z[1]) - M.sqrt(z[0])), 1e-3); }));
K.t('24/02/2014: con B uscente si piega verso y negativi', attraversa(1, 1, 1, 1, 1e9).y < 0);
K.t('11/09/2017 es. 2', [[1, 1, 1, 1, 2], [3, 2, 0.5, 2, 4]].every(function (z) { var q = z[0], m = z[1], d = z[2], B = z[3], v0 = z[4], Em = m * v0 * v0 / 2 / q / d - q * B * B * d / 2 / m; function esito(E) { var s = [-d, 0, 0, v0, 0, 0], i; for (i = 0; i < 2e5 && s[0] >= -d - 1e-9 && s[0] < d; i++) s = passo(s, q / m, function (p) { return [p[0] < 0 ? -E : 0, 0, 0]; }, function (p) { return [0, 0, p[0] > 0 ? B : 0]; }, 2e-4 * d / v0); return s[0] >= d; } return Em > 0 && esito(Em * 0.98) && !esito(Em * 1.02); }));
K.t('7/01/2020 es. 2', (function () { var a = 0.6, B0 = 1.7, I = 2.3 * 5 * a, F = circuito(cerchio(a), I, function (p) { return [0, 0, B0 * (1 + p[0] / 2 / a)]; }).F; return v(F[0], PI / 2 * 2.3 * 5 * a * a * B0) && M.abs(F[1]) < 1e-9; })());

/* esempi della teoria */
function L2(s) { return norma(s); }
K.t('es. e6a-3', (function () { var a = attraversa(1.6e-19, 3.32e-26, 2e5, 0.25, 9).y, b = attraversa(1.6e-19, 3.652e-26, 2e5, 0.25, 9).y; return v(M.abs(a), 0.332, 2e-3) && v(M.abs(b), 0.365, 2e-3) && v(M.abs(b - a), 0.033, 0.01) && v(1 - (M.sqrt(1.1) - 1) / 0.1, 0.5, 0.03); })());
K.t('es. e6a-4', (function () { var a = attraversa(1.6e-19, 3.32e-26, 1.5e5, 0.2, 0.1); return a.passa && v(a.a, 40, 0.01) && v(3.32e-26 * (2.25e10 - 9.64e4 * 9.64e4) / 3.2e-20, 1.37e4, 5e-3) && v(3.32e-26 * 2.25e10 / 3.2e-20, 2.3e4, 0.02); })());
K.t('es. e6b-1', v(norma(circuito(function (t) { return [0.2 * t, 0, 0]; }, 1.962, un([0, 0.25, 0]), 5).F), 0.0981) && v(norma(circuito(function (t) { return [0.2 * t, 0, 0]; }, 3.924, un([0.25 * M.cos(PI / 6), 0.125, 0]), 5).F), 0.0981) && v(M.SQRT2, norma(circuito(function (t) { return cerchio(1)(t / 4); }, 1, esce).F)));
K.t('verso, corrente in alto e campo entrante', x3([0, 1, 0], [0, 0, -1])[0] === -1);
K.t('es. e6b-2', (function () { function C(t) { return 50 * M.abs(circuito(gira(function (s) { var p = quadro(1, 0)(s); return [0.04 * p[0], 0.06 * p[1], 0]; }, t), 0.5, un([0.3, 0, 0])).T[2]); } return v(C(PI / 6), 9e-3) && v(K.quad(C, 0, PI / 6, 40), 2.4e-3, 0.01) && C(PI / 3) > C(PI / 6); })());
K.t('es. e6b-3', v(circuito(quadro(0.1, 0.05), 2, function (p) { return [0, 0, 4 * p[0]]; }).F[0], 0.08) && v(circuito(quadro(0.1, 1), 2, function (p) { return [0, 0, 4 * p[0]]; }).F[0], 0.08) && v(circuito(quadro(0.2, 0), 2, function (p) { return [0, 0, 4 * p[0]]; }).F[0], 0.32));
K.t('es. e6c-1', (function () { var s = 1e-6 / PI / 0.01, I = K.quad(function (r) { return s * 100 * r; }, 0, 0.1, 2000), m = K.quad(function (r) { return PI * r * r * s * 100 * r; }, 0, 0.1, 2000); return v(I, 1.6e-5, 0.01) && v(m, 2.5e-7) && v(m * 0.5, 1.25e-7) && v(I * PI * 0.01, 5e-7); })());
K.t('es. e6c-2', (function () { var n = 2e21, vd = 0.02 / (n * 1.6e-19 * 0.01 * 5e-4); return v(vd, 12.5) && v(vd * 0.4 * 0.01, 0.05) && v(8.5e28 / n, 4e7, 0.07); })());
K.t('D4: disco, μ/L = q/2m', v(K.quad(function (r) { return PI * r * r * (3 / PI) * 7 * r; }, 0, 1, 2000) / K.quad(function (r) { return 5 / PI * 2 * PI * r * r * r * 7; }, 0, 1, 2000), 3 / 10));

/* formulario con altri numeri */
function r(id, d, i, x) { var q = X.fn(id, d)[i][2]; K.t(id + '.' + i, v(+q, x, 2e-3), q + ' / ' + x); }
r('fm-lorentz', { q: '-2', v: '3', B: '0.7', a: '50' }, 0, 2 * e * norma(x3([3e6, 0, 0], [0.7 * M.cos(50 * PI / 180), 0.7 * M.sin(50 * PI / 180), 0])) * 1e14);
(function () { var g = giro(2 * e, 6.645e-27, 3e6, 0, 0.8), d = { m: '6.645', q: '2', v: '3', B: '0.8' }; r('fm-cerchio', d, 0, g.r * 100); r('fm-cerchio', d, 1, g.T * 1e9); })();
(function () { var w = M.sqrt(2 * e * 3000 / 7 / u), d = { m: '7', V: '3', B: '0.4' }; r('fm-selettore', d, 0, M.abs(attraversa(e, 7 * u, w, 0.4, 9).y) * 50); r('fm-selettore', d, 1, w / 1000); })();
(function () { var q = +X.fn('fm-striscia', { m: '30', B: '0.3', d: '8' })[0][2] * 1000; K.t('fm-striscia', attraversa(e, 30 * u, q * 1.005, 0.3, 0.08).passa && !attraversa(e, 30 * u, q * 0.995, 0.3, 0.08).passa); })();
r('fm-filo', { I: '3', L: '2', B: '0.4', a: '35' }, 0, norma(circuito(function (t) { return [2 * t, 0, 0]; }, 3, un([0.4 * M.cos(35 * PI / 180), 0.4 * M.sin(35 * PI / 180), 0]), 5).F));
(function () { var d = { N: '20', I: '3', A: '50', B: '0.2', a: '40' }, R = M.sqrt(5e-3 / PI), T = function (t) { return 20 * M.abs(circuito(gira(cerchio(R), t), 3, un([0.2, 0, 0])).T[2]); }; r('fm-spira', d, 0, T(PI / 2) / 0.2); r('fm-spira', d, 1, T(40 * PI / 180)); r('fm-spira', d, 2, -K.quad(T, 40 * PI / 180, PI / 2, 40)); })();
r('fm-gradiente', { m: '0.05', g: '3' }, 0, circuito(cerchio(M.sqrt(0.05 / PI)), 1, function (p) { return [0, 0, 1 + 3 * p[0]]; }).F[0]);
(function () { var d = { Q: '4', w: '30', R: '25' }; r('fm-rotante', d, 0, 4 * 30 / 2 / PI); r('fm-rotante', d, 1, 4 * 30 / 2 / PI * PI * 0.0625); r('fm-rotante', d, 2, K.quad(function (x) { return PI * x * x * 4 / PI / 0.0625 * 30 * x; }, 0, 0.25, 2000)); })();
r('fm-hall', { I: '7', B: '0.3', n: '5', t: '0.2' }, 0, (function () { var w = 0.02, vd = 7e-3 / (5e21 * e * w * 2e-4); return vd * 0.3 * w * 1000; })());
K.fine();
