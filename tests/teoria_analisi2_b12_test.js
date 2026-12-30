/* Teoria del Blocco 12 (integrali): gli esempi svolti ricalcolati con integrali e derivate numeriche. */
'use strict';
var P = require('./teoria_comune.js').prova('analisi2', 'b12'), t = P.t, M = Math, S = M.sin, K = M.cos, E = M.exp, L = M.log, q = M.sqrt, at = M.atan, PI = M.PI;
function I(f, a, b) { var n = 4000, h = (b - a) / n, s = f(a) + f(b), i; for (i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; }
function v(a, b, e) { return M.abs(a - b) <= (e || 1e-6) * M.max(1, M.abs(b)); }
function pr(F, f, A) { return (A || [0.2, 0.5, 0.8]).every(function (x) { return v((F(x + 1e-5) - F(x - 1e-5)) / 2e-5, f(x), 1e-6); }); }
/* l12a */
t('l12a-1 a scalino', 2 * 2 - 2 + 2 === 4 && 3 * 2 - 5 + 4 === 5);
P.scritto('l12a-2', '14/64 ≈ 0,219', 14 / 64); P.scritto('l12a-2', '30/64 ≈ 0,469', 30 / 64);
t('l12a-3 pezzi per √x', (function () { function er(n) { var s = 0, i; for (i = 0; i < n; i++) s += (q(4 * (i + 1) / n) - q(4 * i / n)) * 4 / n; return s; } return v(er(800), 0.01) && er(799) > 0.01; })());
P.scritto('l12a-4', '2/17 ≈ 0,118', 2 / 17); t('l12a-4 stima e prodotto', (function (x) { return x > 2 / 17 && x < 2; })(I(function (x) { return 1 / (1 + M.pow(x, 4)); }, 0, 2)) && v(I(function (x) { return x * x; }, 0, 1), 1 / 3) && 3 - 7 === -4 && 3 * 4 - 2 === 10);
/* l12b */
t('l12b-1 primitive', pr(function (x) { return -1 / x + 1; }, function (x) { return 1 / x / x; }) && pr(function (x) { return -1 / x - 4; }, function (x) { return 1 / x / x; }, [-1, -2]) && 1 - 2 + 6 === 5 && pr(function (x) { return x * x * x - 2 * x + 6; }, function (x) { return 3 * x * x - 2; }));
P.scritto('l12b-2', 'c = 2√3 ≈ 3,46', 2 * q(3)); t('l12b-2 media', v(I(function (x) { return x * x; }, 0, 6) / 6, 12) && v(I(S, 0, 2 * PI), 0));
t('l12b-3 conti', v(I(function (x) { return 3 * x * x; }, 1, 2), 7) && v(I(S, 0, PI), 2) && (function () { function F(x) { return I(function (u) { return (u - 3) * E(u * u); }, 0, x); } return F(3) < F(2.9) && F(3) < F(3.05) && F(1) < 0; })());
/* l12c */
t('l12c-1 tabella', pr(M.asin, function (x) { return 1 / q(1 - x * x); }) && pr(at, function (x) { return 1 / (1 + x * x); }) && pr(function (x) { return M.pow(3, x) / L(3); }, function (x) { return M.pow(3, x); }) && pr(function (x) { return 2 / 3 * M.pow(x, 1.5); }, q) && pr(M.cosh, M.sinh) && v(I(function (x) { return 6 * x * x - 2 * x; }, -1, 2), 15) && v(I(function (x) { return 1 / x; }, -M.E, -1), -1));
P.scritto('l12c-2', '√3 − 1 − π/12 ≈ 0,470', q(3) - 1 - PI / 12); t('l12c-2 moduli', v(I(function (x) { return 0.5 - S(x); }, 0, PI / 6) + I(function (x) { return S(x) - 0.5; }, PI / 6, PI / 2), q(3) - 1 - PI / 12) && v(I(function (x) { return 1 - x * x; }, 0, 1), 2 / 3) && v(I(function (x) { return x * x - 1; }, 1, 2), 4 / 3) && v(I(function (x) { return x * x - 1; }, 0, 2), 2 / 3) && v(I(function (x) { return x * x + x; }, -1, 1), 2 / 3));
/* l12d */
P.scritto('l12d-1', '(2e³ + 1)/9 ≈ 4,575', I(function (x) { return x * E(3 * x); }, 0, 1)); t('l12d-1 primitive', pr(function (x) { return -x * x * K(x) + 2 * x * S(x) + 2 * K(x); }, function (x) { return x * x * S(x); }) && pr(function (x) { return x * S(x) + K(x); }, function (x) { return x * K(x); }) && pr(function (x) { return (x - 1) * E(x); }, function (x) { return x * E(x); }));
t('l12d-2 ritorni', pr(function (x) { return (x + S(x) * K(x)) / 2; }, function (x) { return K(x) * K(x); }) && pr(function (x) { return x / 2 - S(2 * x) / 4; }, function (x) { return S(x) * S(x); }) && pr(function (x) { return E(2 * x) * (2 * K(x) + S(x)) / 5; }, function (x) { return E(2 * x) * K(x); }) && v(I(function (x) { return S(x) * S(x); }, 0, PI / 2), PI / 4) && pr(function (x) { return E(x) * (S(x) - K(x)) / 2; }, function (x) { return E(x) * S(x); }));
P.scritto('l12d-3', '≈ 0,128', I(M.asin, 0, 0.5)); t('l12d-3 primitive', v(I(M.asin, 0, 0.5), PI / 12 + q(3) / 2 - 1) && pr(function (x) { return (x + 1) * L(1 + x) - x; }, function (x) { return L(1 + x); }) && pr(function (x) { return x * at(x) - L(1 + x * x) / 2; }, at) && v(I(L, 1, 2), 2 * L(2) - 1) && v(I(L, 1, M.E), 1));
/* l12e */
P.scritto('l12e-1', '(e⁴ − 1)/2 ≈ 26,80', I(function (x) { return x * E(x * x); }, 0, 2)); t('l12e-1', v(I(function (x) { return 2 * x * E(-x * x); }, 0, 1.5), I(function (y) { return E(-y); }, 0, 2.25)) && pr(function (x) { return (x * x - 1) * E(x * x) / 2; }, function (x) { return x * x * x * E(x * x); }) && v(I(function (x) { return 2 * x / (1 + x * x); }, 0, 1), L(2)));
P.scritto('l12e-2', '(e² + 1)/4 ≈ 2,097', I(function (x) { return x * L(x); }, 1, M.E)); P.scritto('l12e-2', '(e^π + 1)/2 ≈ 12,07', I(function (x) { return S(L(x)); }, 1, E(PI)));
t('l12e-2 potenze', v(I(function (x) { return M.pow(S(x), 3); }, 0, PI / 2), 2 / 3) && v(I(function (x) { return M.pow(L(x), 3) / x; }, 1, E(2)), 4) && pr(function (x) { return L(L(x)); }, function (x) { return 1 / x / L(x); }, [2, 3]));
P.scritto('l12e-3', '(log 2)/4, circa 0,173', I(function (x) { return x * x * x / (1 + M.pow(x, 4)); }, 0, 1)); P.scritto('l12e-3', 'π/8 ≈ 0,393', I(function (x) { return x / (1 + M.pow(x, 4)); }, 0, 1));
t('l12e-3 riconoscere', v(I(function (x) { return x / q(1 + 2 * x * x); }, 0, 2), 1) && v(I(function (x) { return E(x) / (1 + E(2 * x)); }, 0, L(3) / 2), PI / 12) && pr(function (x) { return -L(K(x)); }, M.tan) && pr(function (x) { return E(x * x * x) / 3; }, function (x) { return x * x * E(x * x * x); }));
P.fine();
