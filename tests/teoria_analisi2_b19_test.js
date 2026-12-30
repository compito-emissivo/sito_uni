/* Teoria del Blocco 19 (complementi e test): costanti, somme, limiti e ricorrenze ricalcolati al computer. */
'use strict';
var P = require('./teoria_comune.js').prova('analisi2', 'b19'), t = P.t, M = Math, S = M.sin, E = M.exp, L = M.log, at = M.atan, q = M.sqrt, w = M.pow;
function v(a, b, e) { return M.abs(a - b) <= (e || 1e-6) * M.max(1, M.abs(b)); }
function I(f, a, b, n) { n = n || 20000; var h = (b - a) / n, s = f(a) + f(b), i; for (i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; }
function Z(f) { var s = 0, i; for (i = 1; i <= 300; i++) s += f(i); return s; }
function giri(f, x, n) { while (n--) x = f(x); return x; }
function F(k, x) { return I(function (z) { return E(w(z, k) - w(x, k)); }, x - 1, x, 40000); }
t('l19a-1', v(F(2, 60) * 2 * 60, 1, 1e-3) && v(F(3, 15) * 3 * 225, 1, 1e-2) && v(F(1, 60) + E(-1), 1) && v((1 - E(-80)) / 2, 0.5));
t('l19a-2', v(-20 / 10, -2) && giri(function (x) { return 10 / x / x; }, 4, 6) > 1e3 && giri(function (x) { return 10 / x / x; }, 4, 7) < 1e-3 && giri(S, 0.1, 1e5) < 0.01 && giri(function (x) { return x * x; }, 1.1, 14) > 1e3 && v(giri(M.cos, 1, 200), 0.739085, 1e-5) && v(giri(function (x) { return x / 2 + 1 / x; }, 1, 6), q(2), 1e-12));
function Gam(a) { return I(function (y) { return 2 * w(y, 2 * a - 1) * E(-y * y); }, 0, 9); }
function lf(n) { var s = 0, i; for (i = 2; i <= n; i++) s += L(i); return s; } function st(n) { return n * L(n) - n + L(2 * M.PI * n) / 2; }
t('l19a-3 Gamma', v(Gam(4), 6) && v(Gam(5), 24) && v(Gam(0.5), q(M.PI)) && v(Gam(2.5), 3 * q(M.PI) / 4));
t('l19a-3 Stirling', v(lf(1e5) - st(1e5), 0, 1e-6) && [1, 5, 50].every(function (n) { return lf(n) > st(n); }));
/* Fresnel: ∫ fino a B, più la coda per parti fino al secondo ordine */
var B = 40; t('l19a-3 Fresnel', v(I(function (x) { return M.cos(x * x); }, 0, B, 400000) - S(B * B) / 2 / B + M.cos(B * B) / 4 / B / B / B, q(M.PI / 8), 1e-6) && v(I(function (x) { return S(x * x); }, 0, B, 400000) + M.cos(B * B) / 2 / B + S(B * B) / 4 / B / B / B, q(M.PI / 8), 1e-6));
function In(n) { return I(function (x) { return w(S(x), n); }, 0, M.PI); }
P.scritto('l19a-3', 'circa 2,507', q(2 * M.PI), 5e-4); P.scritto('l19a-3', '√(100)·I_{100} vale circa 2,50', 10 * In(100), 5e-3);
t('l19a-3 I_{2n}', v(In(6), M.PI * 720 / 64 / 36) && v(In(7), 6 / 7 * In(5)) && v(q(4e4) * In(4e4), q(2 * M.PI), 1e-4));
t('l19b-1', v(w(3, 7) / w(2, 8), w(1.5, 6) * 3 / 4) && v(w(2, 6) / w(3, 7), w(2 / 3, 6) / 3));
t('l19b-2', v(Z(function (n) { return n * n * w(2, -n); }), 6) && v(Z(function (n) { return n * w(2, -n); }), 2) && [-0.6, 0.3].every(function (x) { return v(Z(function (n) { return n * n * w(x, n); }), x * (1 + x) / w(1 - x, 3)) && v(Z(function (n) { return n * w(x, n - 1); }), 1 / (1 - x) / (1 - x)) && v(Z(function (n) { return w(x, n) / n; }), -L(1 - x)) && v(x + Z(function (n) { return w(-1, n) * w(x, 2 * n + 1) / (2 * n + 1); }), at(x)) && v(x + Z(function (n) { return w(-1, n) * w(x, n + 1) / (n + 1); }), L(1 + x)); }));
function A(y) { return y * at(y) - L(1 + y * y) / 2; } function ric(a, N) { for (var n = 1; n < N; n++) a = A(n * a) / n; return a; }
t('l19b-3', v(A(4), I(at, 0, 4)) && A(4) / 4 < 1 && A(5) / 5 > 1 && v(A(1e8) / 1e8, M.PI / 2) && [2, 5, 20].every(function (n) { return ric(0.01, n) <= 0.01 / n / n; }) && ric(4, 60) > 1e5 && 4 > 2 && 4 <= 200 && v(I(function (z) { return S(z) * S(z); }, 0, 1e3, 1e5) / 1e3, 0.5, 1e-3));
t('l19b-4', v((2 - 8) / 5, -1.2) && v(4 * 0.75 - 2, 1) && 12 * 2 - 2 * 2 === 20 && v((1e-14 - 3e-7) / (2e-14 + 1e-7), -3) && v((1e14 - 3e7) / (2e14 + 1e7), 0.5));
P.fine();
