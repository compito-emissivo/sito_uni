/* Dati del Blocco 19 (complementi e test): limiti, somme e integrali ricalcolati al computer. */
'use strict';
var X = require('./dati_comune_analisi2.js').prova('b19', ['l19a', 'l19b'], 7), V = X.vale, D = X.dice, M = Math, S = M.sin, K = M.cos, E = M.exp, L = M.log, at = M.atan, q = M.sqrt, pw = M.pow;
function I(f, a, b, n) { return X.I(f, a, b, n || 4000); }
/* somma da n = 1; Γ con t = y² */
function Z(f, n) { var s = 0, i; for (i = 1; i <= (n || 200); i++) s += f(i); return s; }
function Gam(a) { return I(function (y) { return 2 * pw(y, 2 * a - 1) * E(-y * y); }, 0, 9, 20000); }
/* ∫ da 0 a x di e^{t² − x²} */
function dw(x) { return I(function (t) { return E(t * t - x * x); }, x > 20 ? x - 1 : 0, x, 40000); }
D('f(x) = e^{x²}, F(x)', 'tende a 0', dw(50) < 0.011 && dw(5) > dw(50)); V('f(x) = e^{3x}', I(function (t) { return E(3 * (t - 20)); }, 0, 20, 40000)); V('f(x) = x⁴', I(function (t) { return pw(t, 4); }, 0, 3) / pw(3, 5)); V('Quanto vale k?', 1 / (50 * dw(50)), 1e-3);
function giri(f, x, n) { while (n--) x = f(x); return x; } function z(x) { return 10 / x / x; }
D('x_{n+1} = 10/x_n²', 'non ha limite', giri(z, 4, 6) > 1e3 && giri(z, 4, 7) < 1e-3 && giri(z, 4, 8) > 1e6); D('|f′(l)| = 1. Allora', 'può attrarre oppure no', giri(S, 1, 1e5) < 0.01 && giri(function (x) { return 1 / x; }, 1.1, 101) < 0.92); V('x₇', giri(function (x) { return 1 / x; }, 10, 7)); V('x_{n+1} = x_n²', giri(function (x) { return x * x; }, 0.5, 30)); V('f′(3)', X.d(function (x) { return q(x + 6); }, 3), 1e-6);
D('Γ(n) vale', '(n − 1)!', X.vic(Gam(4), 6) && X.vic(Gam(3), 2) && X.vic(Gam(1), 1)); V('Γ(5)', Gam(5)); V('t³·e^{−t}', Gam(4)); V('Γ(1/2)?', Gam(0.5)); V('Γ(3/2)', Gam(1.5)); V('senⁿx', q(4e4) * I(function (x) { return pw(S(x), 4e4); }, 1.4, 1.75, 20000), 1e-4);
function an(n) { return n % 2 ? pw(3, -n) : pw(2, -n); } function rap(n) { return an(n + 1) / an(n); }
D('il criterio del rapporto', 'non decide', rap(41) > 1e3 && rap(40) < 1e-3); V('per n dispari. Il limsup', M.max(pw(an(100), 0.01), pw(an(101), 1 / 101))); V('((2 + (−1)^{n})/4)', M.max(3 / 4, 1 / 4)); V('(3 + (−1)^{n})', 1 / M.max(4, 2));
D('il raggio:', 'resta lo stesso', X.vic(pw(1e6, 1e-6), 1, 1e-4)); V('n·(1/3)', Z(function (n) { return n * pw(1 / 3, n - 1); })); V('n²/2^{n}', Z(function (n) { return n * n * pw(2, -n); })); V('coefficiente di x⁵', (at(0.05) - 0.05 + pw(0.05, 3) / 3) / pw(0.05, 5), 3e-3); V('1/(n·2^{n})', Z(function (n) { return pw(2, -n) / n; }));
function A(y) { return y * at(y) - L(1 + y * y) / 2; } function ric(a, N) { for (var n = 1; n < N; n++) a = A(n * a) / n; return a; }
X.t('primitiva di arctg', X.vic(A(3), I(at, 0, 3))); D('I limiti possibili', '0 e +∞', ric(0.01, 30) < 1e-6 && ric(5, 80) > 1e6); V('(1/y)·', A(1e8) / 1e8, 1e-6); D('Da arctg t ≤ t', 'n·x²/2', [1, 4].every(function (n) { return X.vic(I(function (t) { return t; }, 0, n * 0.7, 10) / n, n * 0.49 / 2) && A(n * 0.7) / n <= n * 0.49 / 2; }));
function e2(x) { return E(-x * x); } D('f(x) = e^{−x²}', 'ha un solo punto stazionario', X.vic(X.d(e2, 0), 0) && X.d(e2, 1) < 0 && X.d(e2, -1) > 0 && e2(0) > e2(0.1)); D('f(x) = x³ + x', 'iniettiva e surgettiva', X.d(function (x) { return x * x * x + x; }, 0) > 0.99); D('a_n → 0 con', 'ha limite ≥ 0', [1, 9].every(function (n) { return -1 / n * -n > 0 && -1 / n / n * -n > 0; }));
D('La serie Σ (n⁵', 'α > 6', (function () { function p(a) { function s(n) { return (pw(n, 5) + 1) / (n * n + pw(n, a) + 1); } return L(s(1e8) / s(1e9)) / L(10); } return X.vic(p(6), 1, 1e-4) && p(6.1) > 1.09 && p(5.9) < 0.91; })());
V('|x² − 7|', (function () { var m = 99, x; for (x = -5000; x <= 5000; x++) m = M.min(m, M.abs(pw(x / 100, 2) - 7) + 2, M.abs(pw(q(7), 2) - 7) + 2); return m; })()); V('|x| dx', I(M.abs, -3, 1)); V('|x − 12|', (function () { for (var x = -40; x < 40; x++) if (M.abs(x - 12) <= 5) return x; })()); V('f″(3)', (pw(2, 3.001) - 16 + pw(2, 2.999)) / 1e-6, 1e-5); V('sen(3x)/(x² − x)', S(-3e7) / (1e14 + 1e7)); V('f′(π)', X.d(function (x) { return K(x) / x; }, M.PI)); V('x → 0⁺ di', (1e-16 - 4e-8) / (3e-16 + 1e-8)); V('Rispondendo a caso', (2 - 2 * 4) / 5);
X.fine();
