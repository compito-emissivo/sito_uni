/* Teoria del Blocco 17 (funzioni integrali): segni, derivate, limiti e sviluppi ricalcolati integrando numericamente. */
'use strict';
var P = require('./teoria_comune.js').prova('analisi2', 'b17'), t = P.t, M = Math, S = M.sin, K = M.cos, E = M.exp, L = M.log, q = M.sqrt, at = M.atan, w = M.pow;
function v(a, b, e) { return M.abs(a - b) <= (e || 1e-6) * M.max(1, M.abs(b)); }
function I(f, a, b, n) { if (a === b) return 0; n = n || 2000; var h = (b - a) / n, s = f(a) + f(b), i; for (i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; }
function J(f, a, b) { return I(function (u) { u = M.max(u, 1e-9); return f(u * u) * 2 * u; }, q(a), q(b)); }
function d(F, x) { return (F(x + 1e-3) - F(x - 1e-3)) / 2e-3; }
function gau(z) { return E(z * z); } function gm(z) { return E(-z * z); } function er(z) { return E(z) / q(z); } function lg(z) { return 1 / L(z) / L(z); }
t('l17a-1', v(I(gau, 0, -1), -I(gau, 0, 1)) && I(gau, 0, 2) > 2 && J(er, 1, 0.5) < 0 && J(er, 1, 2) > 0 && [0.2, 0.5, 2].every(function (x) { return v(d(er, x), E(x) * (x - 0.5) / w(x, 1.5), 1e-4); }) && v(I(function (z) { return z * z * z * gau(z); }, 0, -1), I(function (z) { return z * z * z * gau(z); }, 0, 1)));
P.scritto('l17a-2', 'circa 1,5', (M.E - 2) / L(2) / L(2), 0.05); t('l17a-2', I(lg, 1.001, 2, 200000) > 900 && I(lg, 2, M.E) <= (M.E - 2) / L(2) / L(2) && (M.E - 2) / L(2) / L(2) < M.E && [1.2, 2, 2.7, 4, 20, 100].every(function (x) { return I(lg, 2, x, 20000) < x; }) && lg(2.5) > 1 && lg(3) < 1 && 1e6 * lg(1e6) > 1000);
function F1(x) { return I(gau, 2 * x, 3 * x); } function F2(x) { return I(at, x * x, w(x, 4)); } function F3(x) { return I(function (z) { return S(z * z); }, S(x), K(x)); }
t('l17a-3', [0.2, 0.6].every(function (x) { return v(d(F1, x), 3 * E(9 * x * x) - 2 * E(4 * x * x), 1e-4) && v(d(F2, x), 4 * x * x * x * at(w(x, 4)) - 2 * x * at(x * x), 1e-4) && v(d(F3, x), -S(x) * S(K(x) * K(x)) - K(x) * S(S(x) * S(x)), 1e-4); }) && v(d(function (x) { return I(gm, x, x + 1); }, 0.4), gm(1.4) - gm(0.4), 1e-5));
t('l17b-1 il segno del riquadro', v((I(gau, 0, 0.02) - 0.02) / (at(0.02) - 0.02), -1, 2e-3));
t('l17b-1 sviluppi', v((I(gm, 0, 0.3) - (0.3 - w(0.3, 3) / 3 + w(0.3, 5) / 10)) / w(0.3, 7), -1 / 42, 1e-3) && v((I(function (z) { return S(w(z, 4)); }, 0, 0.8) - w(0.8, 5) / 5 + w(0.8, 13) / 78) / w(0.8, 21), 1 / 21 / 120, 1e-4) && 6 * 13 === 78 && v(I(function (z) { return K(z * z); }, 0, 1e-3) / 1e-3, 1) && v(I(function (z) { return S(z * z); }, 0, 0.01) / 1e-6, 1 / 3, 1e-4));
t('l17b-1 derivare un o-piccolo', (function () { var x = w(1 / (2e4 * M.PI), 0.1), f = function (z) { return w(z, 10) + w(z, 15) * S(w(z, -10)); }, h = 1e-9; return v((f(x + h) - f(x - h)) / 2 / h, -10 * w(x, 4), 1e-2) && w(x, 4) / w(x, 8) > 10; })());
function f3(x) { return J(function (z) { return E(-z) / q(z); }, x, x * x); }
t('l17b-2', I(gm, 4, 16) < 1e-7 && M.abs(J(function (z) { return 1 / (q(z) + S(z)); }, 1e-12, 1e-24)) < 1e-5 && v(I(function (z) { return z; }, 3, 9), 81 / 2 - 9 / 2) && v(I(function (z) { return 1 / z; }, 7, 14), L(2)) && f3(1e-8) > -1e-3 && f3(30) < 1e-6 && f3(0.3) < -0.1 && f3(3) > 0.02 && v(I(function (z) { return 1 / z; }, 5, 25), L(5)));
function giri(f, x, n) { while (n--) x = f(x); return x; } function a3(x) { return I(at, x, 3 * x, 200); }
t('l17b-3', [0.1, 1, 4].every(function (x) { return I(gm, 0, x) < x && J(er, 0, x) >= 2 * x && a3(x) <= 4 * x * x; }) && [1, 10, 1000].every(function (x) { return a3(x) >= M.PI / 2 * x; }) && giri(a3, 1e-3, 5) < 1e-9 && giri(a3, 1000, 30) > 1e8 && giri(function (x) { return x + x * x * x / 3; }, 1, 8) > 1e6 && giri(function (x) { return x / 2 + S(2 * x) / 4; }, 1, 1e5) < 0.01);
P.fine();
