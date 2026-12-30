/* Teoria del Blocco 10 di analisi: limsup e liminf calcolati sulle code (tante, ma finite: si guarda da un certo indice in poi).
 * Con le successioni che vanno a infinito si controlla che crescano allungando la coda. */
'use strict';
var P = require('./teoria_comune.js').prova('analisi', 'b10'), t = P.t, M = Math, PI = M.PI, S = M.sin, K = M.cos, ex = M.exp, ln = M.log, q = M.sqrt, at = M.atan;
function v(a, b, e) { return M.abs(a - b) < (e || 1e-9); }
function lim(f, a, b, L, e) { var p = f(a), r = f(b); return isFinite(L) ? v(r, L, e || 2e-3) && M.abs(r - L) <= M.abs(p - L) + 1e-7 : (L > 0 ? r > p && r > 3 : r < p && r < -3); }
function scan(f, a, b, n) { var lo = Infinity, hi = -Infinity, xl, xh, i, x, y; n = n || 40000; for (i = 0; i <= n; i++) { x = a + (b - a) * i / n; y = f(x); if (y < lo) { lo = y; xl = x; } if (y > hi) { hi = y; xh = x; } } return { lo: lo, hi: hi, xl: xl, xh: xh }; }
function segni(f, a, b, n) { var c = 0, i, p = f(a), y; for (i = 1; i <= n; i++) { y = f(a + (b - a) * i / n); if (p * y < 0) c++; if (y) p = y; } return c; }
function d1(f, x, h) { h = h || 1e-5; return (f(x + h) - f(x - h)) / 2 / h; }
function tipo(f, x, h0) { var h = h0 || [0.03, 0.06, 0.1], a = h.map(function (e) { return M.sign(f(x - e) - f(x)); }), b = h.map(function (e) { return M.sign(f(x + e) - f(x)); }); function u(w) { return w.every(function (z) { return z === w[0]; }); } return !u(a) || !u(b) ? '?' : a[0] === b[0] ? (a[0] > 0 ? 'min' : 'max') : (b[0] > 0 ? 'su' : 'giu'); }
function coda(f, a, b) { var i, y, lo = Infinity, hi = -Infinity; for (i = a; i <= b; i++) { y = f(i); if (y < lo) lo = y; if (y > hi) hi = y; } return { lo: lo, hi: hi }; }
function ls(f, L, e) { return isFinite(L) ? v(coda(f, 20000, 40000).hi, L, e || 1e-3) : L > 0 ? coda(f, 20000, 40000).hi > 50 : coda(f, 20000, 40000).hi < -50; }
function li(f, L, e) { return ls(function (n) { return -f(n); }, -L, e); }
function sg(n) { return n % 2 ? -1 : 1; }
/* l67 */
t('l67-1 code', (function () { function x(n) { return S(n * PI / 3); } return [0, q(3) / 2, q(3) / 2, 0, -q(3) / 2, -q(3) / 2].every(function (y, n) { return v(x(n), y) && v(x(n + 6), y); }) && ls(x, q(3) / 2) && li(x, -q(3) / 2) && coda(function (n) { return 10 / n; }, 7, 9999).hi === 10 / 7 && ls(function (n) { return n * sg(n); }, Infinity) && li(function (n) { return n * sg(n); }, -Infinity) && ls(function (n) { return sg(n) / n; }, 0); })());
t('l67-2 indice da cui x_n ≤ 3,1', (function () { function x(n) { return sg(n) * (3 + 2 / n); } var n, N = 1; for (n = 1; n < 5000; n++) if (x(n) > 3.1 + 1e-12) N = n + 1; return N === 19 && v(x(18), 3.11, 2e-3) && ls(x, 3) && 1 / 100 >= 0.01 && 1 / 101 < 0.01; })());
t('l67-3 somme', (function () { function c(n) { return sg(n) + S(n * PI / 2); } return [1, 0, 1, -2].every(function (y, n) { return v(c(n), y); }) && ls(c, 1) && li(c, -2) && ls(function (n) { return 2 * sg(n) + 1 + 1 / n; }, 3); })());
/* l68 */
t('l68-1 famiglie', (function () { function a(n) { return (sg(n) * n + 2) / (n + 1); } function b(n) { return K(2 * n * PI / 3) * (2 * n + 1) / n; } return ls(a, 1) && li(a, -1) && a(10) > 1 && ls(b, 2) && li(b, -1) && ls(function (n) { return sg(n) * n / (2 * n + 1); }, 0.5); })());
t('l68-2 al variare di α', (function () { var I = Infinity; function x(al, p) { return function (n) { return n * S(PI * n / (p || 4)) - al * n; }; } return [[-2, I, I], [-1, 0, I], [0.5, -I, I], [1, -I, 0], [2, -I, -I]].every(function (r) { return li(x(r[0]), r[1], 1e-6) && ls(x(r[0]), r[2], 1e-6); }) && ls(x(0.85, 3), I) && ls(x(0.88, 3), -I) && ls(x(1, 2), 0, 1e-6) && [[-2, -I, -I], [-1, -I, 0], [0, -I, I], [1, 0, I], [2, I, I]].every(function (r) { function y(n) { return (sg(n) + r[0]) * n * n; } return li(y, r[1]) && ls(y, r[2]); }); })());
t('l68-3 rapporto e radice', (function () { function l(n) { return n % 2 ? -n * ln(3) : -n * ln(2); } var k = 501; return ex(l(k + 1) - l(k)) > 1e6 && ex(l(k + 2) - l(k + 1)) < 1e-6 && ls(function (n) { return ex(l(n) / n); }, 0.5) && li(function (n) { return ex(l(n) / n); }, 1 / 3) && ls(function (n) { return n % 2 ? M.pow(n, 1 / n) : 0; }, 1) && ls(function (n) { return n % 2 ? M.pow((n - 1) / 2, 1 / n) : 0; }, 1) && ls(function (n) { return n % 2 ? 0 : M.pow(4, n / 2 / n); }, 2) && ls(function (n) { return n % 2 ? 0 : M.pow(9, 1 / 2); }, 3); })());
/* l69: x = passo piccolo lontano da 0 */
function F(f) { return function (i) { return f(i / 50); }; }
t('l69-1 funzioni', ls(F(function (x) { return ex(-x) + S(x); }), 1, 5e-3) && li(F(function (x) { return ex(-x) + S(x); }), -1, 5e-3) && ls(F(function (x) { return x * S(x); }), Infinity) && v(at(-1e6), -PI / 2, 1e-5));
t('l69-2 funzioni', (function () { function f(x) { return (x + 3) / (x + 1) * K(x); } return ls(F(f), 1, 1e-2) && li(F(function (x) { return f(-x); }), -1, 1e-2) && ls(F(function (x) { return x / (x + 3) + S(x); }), 2, 1e-2) && ls(F(function (x) { return 3 + K(x) + 1 / x; }), 4, 1e-2) && v(S(2 * 50 * PI + PI / 2), 1) && v(K(1 / (1 / (101 * PI))), -1); })());
t('l69-3 infinite soluzioni', segni(function (x) { return x * S(x) - 100; }, 0, 1000, 99999) > 250 && (function () { function f(x) { return 2 * x / (x + 1) + K(x); } return ls(F(f), 3, 1e-2) && li(F(f), 1, 1e-2) && segni(function (x) { return f(x) - 1.3; }, 0, 1000, 99999) > 200 && segni(function (x) { return S(x) + 1 / x; }, 1, 1000, 99999) > 250 && segni(function (x) { return x + S(x) - 50; }, 0, 100, 9999) === 1; })() && scan(function (x) { return (1 - 1 / x) * S(x); }, 1, 300).hi < 1);
P.fine();
