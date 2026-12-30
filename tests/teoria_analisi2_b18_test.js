/* Teoria del Blocco 18 (studio qualitativo): ogni affermazione sulle soluzioni controllata risolvendo l'equazione con Runge-Kutta. */
'use strict';
var P = require('./teoria_comune.js').prova('analisi2', 'b18'), t = P.t, M = Math, S = M.sin, E = M.exp, L = M.log, at = M.atan, q = M.sqrt;
function v(a, b, e) { return M.abs(a - b) <= (e || 1e-6) * M.max(1, M.abs(b)); }
function R(f, u, t1, n) { var h, i, s = 0, a, b, c, d; n = n || 4000; h = t1 / n; for (i = 0; i < n; i++) { a = f(s, u); b = f(s + h / 2, u + h * a / 2); c = f(s + h / 2, u + h * b / 2); d = f(s + h, u + h * c); u += h * (a + 2 * b + 2 * c + d) / 6; s += h; if (!isFinite(u) || M.abs(u) > 1e12) return NaN; } return u; }
function a(g) { return function (s, u) { return g(u); }; }
t('l18a-1', v(R(a(S), 1.2, 40), M.PI) && M.abs(R(a(S), 1.2, -40)) < 1e-6 && v(R(a(function (u) { return u * u - 9; }), 0, 9), -3) && R(a(at), -1, 3) < 0);
t('l18a-2', [-50, -1, 0, 2, 50].every(function (u) { return q(1 + u * u) <= 1 + M.abs(u); }) && v(R(a(function (u) { return 2 - u; }), 7, 30), 2) && [3, 10, 1e4].every(function (u) { return 1 / u <= 1 / 3; }));
var g = a(at), k = a(function (u) { return u + at(u); }), T = 2e4;
t('l18a-3 velocità', v(R(g, 4, T, 40000) / T, M.PI / 2, 1e-3) && v((L(R(g, 4, -20)) - L(R(g, 4, -30))) / 10, 1, 1e-5) && v((L(-R(k, -1, 26)) - L(-R(k, -1, 22))) / 4, 1, 1e-5) && v((L(-R(k, -1, -8)) - L(-R(k, -1, -12))) / 4, 2, 1e-5) && R(g, -2, 9) < -9 && M.abs(R(g, -2, -30)) < 1e-6);
t('l18a-3 convessità', [-1, 0.5, 2].every(function (s) { var h = 1e-2, u = R(g, 4, s); return v((R(g, 4, s + h) - 2 * u + R(g, 4, s - h)) / h / h, at(u) / (1 + u * u), 1e-4); }));
var c4 = a(function (u) { return u * u - 4; }), vv = function (s) { return 1 / (0.1 - s / 2); };
t('l18b-1', [0.03, 0.08, 0.1].every(function (s) { return R(c4, 10, s, 20000) >= vv(s); }) && isNaN(R(c4, 10, 0.103, 20000)) && L(1.5) / 4 < 0.2 && v(L(5) / 4, 0.402, 1e-2) && L(5) / 4 < 2 / 3 && [0.5, 0.9].every(function (s) { var u = R(a(function (z) { return z * z + 1; }), 1, s); return isNaN(u) || u >= 1 / (1 - s); }));
t('l18b-2 tempi', v(R(a(function (u) { return 1 / u; }), 3, -4), 1) && v(R(a(E), 0, 0.9), -L(0.1)) && v(R(a(function (u) { return u * u * u; }), 1, 0.45), 1 / q(0.1)) && v(R(a(function (u) { return -1 / u; }), 2, 1.5), 1) && v(R(a(function (u) { return u * L(u); }), M.E, 1), E(E(1))));
var cu = a(function (u) { return (u * u * u - 1) / (u + 2); });
t('l18b-2 tre destini', isNaN(R(cu, 2, 0.79, 200000)) && R(cu, 2, 0.77, 20000) > 20 && v(R(cu, 2, -20), 1) && v(R(cu, 0.5, -20), 1) && R(cu, 0.5, 2.6, 20000) < -1.4 && R(cu, 0.5, 2.6, 20000) > -2);
function f1(s, u) { return s * s * u / (s + u); } function f2(s, u) { return u / (s + u); } function f3(s, u) { return 1 / (s * s + u * u); }
t('l18b-3 t²u/(t+u)', [1, 4].every(function (s) { return R(f1, 5, s) <= 5 + s * s * s / 3 && v(R(f1, -5, -s), -R(f1, 5, s)); }));
t('l18b-3 u/(t+u)', [-1.7, -1, 2, 50].every(function (s) { var u = R(f2, 5, s, 20000); return v(u * L(u / 5), s, 1e-5); }) && v(5 / M.E * L(1 / M.E), -5 / M.E));
t('l18b-3 1/(t²+u²)', R(f3, 5, 1e3, 1e5) < 5 + M.PI / 10 && R(f3, 5, -1e3, 1e5) > 5 - M.PI / 8 && [0.5, 3].every(function (s) { var h = 1e-2, u = R(f3, 5, s), d = f3(s, u), w = s * s + u * u; return v((R(f3, 5, s + h) - 2 * u + R(f3, 5, s - h)) / h / h, -(2 * s + 2 * u * d) / w / w, 1e-5); }));
P.fine();
