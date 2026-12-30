/* Teoria del Blocco 1 di algebra: risultati scritti, ricalcolati con una piccola aritmetica complessa e per campionamento. */
'use strict';
var P = require('./teoria_comune.js').prova('algebra', 'b1'), t = P.t, s = P.scritto, PI = Math.PI;
function vic(a, b, e) { return Math.abs(a - b) < (e || 1e-9); }
function m(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; } function pot(z, n) { var r = [1, 0]; while (n--) r = m(r, z); return r; }
function pol(r, q) { return [r * Math.cos(q), r * Math.sin(q)]; } function ug(a, b, e) { return vic(a[0], b[0], e) && vic(a[1], b[1], e); }
function arg(z) { var q = Math.atan2(z[1], z[0]); return q < 0 ? q + 2 * PI : q; }
var testo = function (u, x) { t(u + ' scrive «' + x + '»', globalThis.TEORIA.parole(P.B.teoria[u].pezzi).indexOf(x) >= 0); };
/* d1-1 */
(function () { var a = 1e9, b = -1e9, i, y; for (i = 0; i <= 3000; i++) { y = i * i / 1e6 - 4 * i / 1000; a = Math.min(a, y); b = Math.max(b, y); } t('f([0,3]) = [−4, 0]', vic(a, -4) && vic(b, 0)); testo('d1-1', 'f([0, 3]) = [−4, 0]'); t('f⁻¹({−3}) = {1, 3}', [1, 3].every(function (x) { return x * x - 4 * x === -3; })); })();
/* d1-2 */
t('inversa della frazione', [-3, 0, 1.5, 7].every(function (x) { return vic(2 + 1 / (1 / (x - 2) + 3 - 3), x); })); s('d1-2', '25 + 2 = 27', Math.pow(3 * 2 - 1, 2) + 2); s('d1-2', '18 − 1 = 17', 3 * (4 + 2) - 1);
/* d1-3 */
t('parte intera: due inverse a destra', [-4, 0, 3].every(function (n) { return Math.floor(n) === n && Math.floor(n + 0.5) === n; })); s('d1-3', '3 · 4 = 12', 12);
/* d1-4 */
t('210°', vic(Math.cos(7 * PI / 6), -Math.sqrt(3) / 2) && vic(Math.sin(7 * PI / 6), -0.5)); t('arcsin(sin 5π/6) = π/6', vic(Math.asin(Math.sin(5 * PI / 6)), PI / 6));
t('sin 2x = −√2/2: tutte e sole', (function () { var S = [], i, x, k; for (k = -4; k < 5; k++) S.push(-PI / 8 + k * PI, 5 * PI / 8 + k * PI); if (!S.every(function (x) { return vic(Math.sin(2 * x), -Math.SQRT1_2); })) return false; var n = 0, f = function (x) { return Math.sin(2 * x) + Math.SQRT1_2; }; for (i = 0; i < 20000; i++) if (f(i * 2 * PI / 20000) * f((i + 1) * 2 * PI / 20000) < 0) n++; return n === 4 && S.filter(function (x) { return x >= 0 && x < 2 * PI; }).length === 4; })());
t('simmetrie', [0.3, 1.1].every(function (q) { return vic(Math.cos(PI - q), -Math.cos(q)) && vic(Math.sin(PI - q), Math.sin(q)) && vic(Math.cos(PI + q), -Math.cos(q)) && vic(Math.sin(PI / 2 - q), Math.cos(q)); }));
/* d1-5 */
t('(5 + i)/(2 − 3i)', ug(m([7 / 13, 17 / 13], [2, -3]), [5, 1])); testo('d1-5', '= 7 + 17i'); t('z + 2z̄', ug([3 + 6, 4 - 8], [9, -4])); t('5/13', vic(Math.hypot(3, 4) / Math.hypot(5, 12), 5 / 13));
/* d1-6 */
t('−2 + 2i e −3 − i√3', vic(arg([-2, 2]), 3 * PI / 4) && vic(arg([-3, -Math.sqrt(3)]), 7 * PI / 6) && vic(Math.hypot(3, Math.sqrt(3)), 2 * Math.sqrt(3)));
t('(1 + i)^50 = 2^25 i', ug(pot([1, 1], 50), [0, 33554432])); s('d1-6', '2²⁵ = 33554432', Math.pow(2, 25));
t('figura del prodotto', ug(m(pol(3, PI / 6), pol(1.8, PI / 4)), pol(5.4, 75 * PI / 180)));
/* d1-7 */
t('radici quarte di −16', [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(function (e) { return ug(pot([e[0] * Math.SQRT2, e[1] * Math.SQRT2], 4), [-16, 0], 1e-8); }));
t('radice di 5 + 12i', ug(pot([3, 2], 2), [5, 12])); t('girare 1 + 2i', [[-2, 1], [-1, -2], [2, -1]].every(function (z) { return ug(pot(z, 4), pot([1, 2], 4)); }));
t('somma delle radici dell’unità', [2, 3, 5, 8].every(function (n) { var a = [0, 0], k; for (k = 0; k < n; k++) { var z = pol(1, 2 * PI * k / n); a = [a[0] + z[0], a[1] + z[1]]; } return ug(a, [0, 0]); }));
P.fine();
