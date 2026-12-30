/* Dati del Blocco 17 (funzioni integrali): derivate, limiti e zeri ricalcolati integrando numericamente. */
'use strict';
var X = require('./dati_comune_analisi2.js').prova('b17', ['l17a', 'l17b'], 6), V = X.vale, D = X.dice, M = Math, S = M.sin, K = M.cos, E = M.exp, L = M.log, q = M.sqrt, at = M.atan;
/* integrale con gli estremi in qualunque ordine; J: cambio t = u², per 1/√t in 0 */
function I(f, a, b, n) { return a === b ? 0 : X.I(f, a, b, n || 2000); }
function J(f, a, b) { return I(function (u) { u = M.max(u, 1e-9); return f(u * u) * 2 * u; }, q(a), q(b)); }
function gau(t) { return E(t * t); } function gm(t) { return E(-t * t); } function er(t) { return E(t) / q(t); } function lg(t) { return 1 / L(t) / L(t); }
function der(F, x) { return X.d(F, x, 1e-3); }
function minimo(F, a, b) { var m = 1e9, k = 0, x; for (x = a; x <= b; x += (b - a) / 400) if (F(x) < m) { m = F(x); k = x; } return k; }
function cambi(F, a, b, n) { var c = 0, i, u = F(a), v; for (i = 1; i <= n; i++) { v = F(a + (b - a) * i / n); if (u * v < 0) c++; if (v) u = v; } return c; }
D('e^{t²} dt è', 'dispari e strettamente crescente', X.vic(I(gau, 0, -1.2), -I(gau, 0, 1.2)) && I(gau, 0, 1) > 0); V('(t² − 4)', minimo(function (x) { return I(function (t) { return t * t - 4; }, 1, x, 20); }, 0, 4), 1e-6); V('F(3) + F′(0)', der(function (x) { return I(function (t) { return K(t * t); }, 3, x, 6000); }, 0), 1e-5);
V('Il flesso è', minimo(function (x) { return er(x); }, 0.1, 2.1), 1e-2);
D('Il dominio più grande', ']1, +∞[', I(lg, 1.001, 2, 200000) > 900); var a1 = J(er, 1, 0); D('per x → 0⁺:', 'tende a un numero negativo', a1 < -1 && a1 > -4);
function g2(x) { return I(lg, 2, x, 1000) - x; } V('F(x) − x ha massimo', minimo(function (x) { return -g2(x); }, 1.5, 4), 5e-3); V('Quante soluzioni ha ∫_{2}', cambi(g2, 1.05, 60, 300)); V('dt = x/2', cambi(function (x) { return I(gm, 0, x, 300) - x / 2; }, -5.03, 5, 401));
D('∫_{x}^{0} g', '−g(x)', X.vic(der(function (x) { return I(gau, x, 0); }, 0.7), -gau(0.7), 1e-5)); V('∫_{2x}^{3x}', der(function (x) { return I(gau, 2 * x, 3 * x); }, 0), 1e-4); V('∫_{x²}^{x⁴}', der(function (x) { return I(at, x * x, M.pow(x, 4)); }, 1), 1e-4); D('∫_{0}^{x³}', '3x²·cos(x⁶)', X.vic(der(function (x) { return I(function (t) { return K(t * t); }, 0, x * x * x); }, 0.8), 3 * 0.64 * K(M.pow(0.8, 6)), 1e-4));
D('f(x) = o(x⁹)', 'di f′ non si può dire niente', (function () { var x = M.pow(1 / (2e4 * M.PI), 0.1); return M.abs(x * x * x * x * 10) / M.pow(x, 8) > 100; })());
V('(arctg x − x)', (I(gau, 0, 0.02) - 0.02) / (at(0.02) - 0.02), 2e-3);
/* coefficiente di x^k: resto diviso per x^k */
V('coefficiente di x⁵', (I(gm, 0, 0.05) - 0.05 + M.pow(0.05, 3) / 3) / M.pow(0.05, 5), 3e-3); V('coefficiente di x^{13}', I(function (t) { var y = M.pow(t, 4); return S(y) - y; }, 0, 0.4) / M.pow(0.4, 13), 1e-3); V('e^{−x}·', I(function (t) { return E(t - 4e4) / q(t); }, 4e4 - 40, 4e4) - 1 / q(4e4), 1e-5);
D('∫_{1}^{+∞} h converge', 'tende a 0', I(function (t) { return 1 / t / t; }, 100, 1e4, 200000) < 0.011); V('∫_{x}^{3x} 1/t', I(function (t) { return 1 / t; }, 5, 15)); V('(√t + sen t)', J(function (t) { return 1 / (q(t) + S(t)); }, 1e-14, 1e-28), 1e-5); V('t/(t + 1)', I(function (t) { return t / (t + 1); }, 1e7, 1e7 + 1), 1e-6); function f3(x) { return J(function (t) { return E(-t) / q(t); }, x, x * x); } D('Dove è negativa', 'per 0 < x < 1', [0.1, 0.5, 0.9].every(function (x) { return f3(x) < 0; }) && [1.1, 2, 5].every(function (x) { return f3(x) > 0; }));
function giri(f, x, n) { while (n--) x = f(x); return x; } function f1(x) { return I(gm, 0, x, 60); } function f2(x) { return I(at, x, 3 * x, 200); }
D('Se 0 < g(t) < 1', 'decresce', f1(1) < 1 && f1(0.2) < 0.2); X.t('ricorrenza con e^(−t²): scende sempre', giri(f1, 4, 20000) < 0.01 && giri(f1, 4, 200) > giri(f1, 4, 2000)); V('x₀ = 4. Il', M.round(giri(f1, 4, 20000) * 10) / 10); V('x₀ = 1/1000', giri(f2, 1e-3, 5)); D('ma x₀ = 1000', '+∞', giri(f2, 1000, 30) > 1e9); V('x₀ = 1/2. Quanto', giri(function (x) { return I(function (t) { return 2 * t; }, 0, x, 10); }, 0.5, 3));
X.fine();
