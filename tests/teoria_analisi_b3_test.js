/* Teoria del Blocco 3 di analisi: soglie, limiti, stime e controesempi scritti nelle pagine, ricalcolati. */
'use strict';
var P = require('./teoria_comune.js').prova('analisi', 'b3'), t = P.t, s = P.scritto;
function v(a, b, e) { return Math.abs(a - b) < (e || 1e-9); }
function N(a, b) { var o = [], n; for (n = a; n <= b; n++) o.push(n); return o; }
function lf(n) { var l = 0, k; for (k = 2; k <= n; k++) l += Math.log(k); return l; }
function sg(n) { return n % 2 ? -1 : 1; }
function cresce(f, a, b) { return N(a, b - 1).every(function (n) { return f(n + 1) > f(n); }); }
var ln = Math.log, ex = Math.exp, E = Math.E;
/* l16 */
t('l16-1 n² ≥ 50 da 8', 49 < 50 && 64 >= 50); t('l16-1 n² − 10n', N(0, 300).every(function (n) { return (n * n - 10 * n >= 0) === (n === 0 || n >= 10); }));
(function () { var f = function (n) { return (2 * n + 1) / (n + 2); }; t('l16-2 (2n + 1)/(n + 2)', f(0) === 0.5 && cresce(f, 0, 500) && N(0, 500).every(function (n) { return f(n) < 2 && v(f(n), 2 - 3 / (n + 2)); })); })();
t('l16-2 n² − 6n', [0, 1, 2, 3, 4].map(function (n) { return n * n - 6 * n; }).join() === '0,-5,-8,-9,-8' && cresce(function (n) { return n * n - 6 * n; }, 3, 50)); t('l16-2 n!/2^n', v(ex(lf(1)) / 2, 0.5) && v(2 / 4, 0.5) && 6 / 8 > 0.5);
(function () { var a = [1], n; for (n = 1; n < 400; n++) a.push(a[n - 1] + (n % 2 ? 2 : -1)); t('l16-4 Penelope', a.slice(0, 7).join() === '1,3,2,4,3,5,4' && a[399] > 190 && a[2] < a[1] && a[398] < a[397]); })();
(function () { var f = function (n) { return (2 + sg(n)) / n; }; t('l16-4 0⁺ senza decrescere', v(f(9), 1 / 9) && v(f(10), 0.3) && N(1, 400).every(function (n) { return f(n) > 0 && f(n) <= 3 / n; })); })();
/* l17 */
t('l17-1 disegno e formula', 1 / 5 <= 0.2 && 1 / 4 > 0.2 && Math.floor(1 / 0.2) + 1 === 6);
(function () { var d = function (n) { return Math.abs((3 * n + 2) / (n + 4) - 3); }; t('l17-1 soglie 996 e 1001', d(995) > 0.01 && d(996) <= 0.01 + 1e-15 && Math.floor(10 * 100) + 1 === 1001 && N(1001, 3000).every(function (n) { return d(n) <= 0.01; }) && v(d(7), 10 / 11)); })();
t('l17-1 1/n²', 1 / (100 * 100) <= 1e-4 && 1 / (99 * 99) > 1e-4); t('l17-2 vale 2', [7, 100].every(function (n) { return v((n + 1) * (n + 1) / n - n, 2 + 1 / n); }));
t('l17-3 Bernoulli e coseno', [1.01, 2, 5].every(function (a) { return N(0, 60).every(function (n) { return Math.pow(a, n) >= 1 + n * (a - 1) - 1e-9; }); }) && v((2e7 + Math.cos(1e7)) / 1e7, 2, 1e-6) && N(0, 500).every(function (n) { return n + 3 * Math.sin(n) >= n - 3; }));
/* l18 */
t('l18-1 radice milionesima', v(Math.pow(1e6, 1e-6), 1.0000138, 5e-8)); t('l18-1 stima a^{1/n}', [1.5, 7, 100].every(function (a) { return N(1, 300).every(function (n) { var r = Math.pow(a, 1 / n); return r >= 1 && r <= 1 + (a - 1) / n + 1e-12; }); }));
t('l18-1 stima ⁿ√n', N(2, 3000).every(function (n) { var x = Math.sqrt(2 / (n - 1)), r = Math.pow(n, 1 / n); return v(n * (n - 1) * x * x / 2, n, 1e-6) && r >= 1 && r <= 1 + x; })); t('l18-1 ⁿ√(5n²)', v(ex((ln(5) + 2 * ln(1e8)) / 1e8), 1, 1e-6));
t('l18-2 percentuali', [1, 10, 100, 1000].map(function (n) { return Math.round(100 * n * n / (n * n + 10 * n)); }).join() === '9,50,91,99'); t('l18-2 n = 5', 25 - 50 === -25);
t('l18-2 limiti', v((Math.sqrt(4e16 + 1e8) + 1e8) / (3e8 - 1), 1, 1e-6) && v((2e16 + 1e8) / (5e16 - 3), 0.4, 1e-6) && v((Math.pow(3, 40) + 40) / (Math.pow(3, 41) + Math.pow(2, 40)), 1 / 3, 1e-6) && v((1e7 + Math.sin(1e7)) / 1e14, 0, 1e-6));
t('l18-2 raccolta degli esponenziali', [1, 3, 9].every(function (n) { return v((Math.pow(5, n) + Math.pow(4, n) + 3) / (Math.pow(6, n) + Math.pow(2, n) + 1), Math.pow(5 / 6, n) * (1 + Math.pow(0.8, n) + 3 / Math.pow(5, n)) / (1 + Math.pow(1 / 3, n) + 1 / Math.pow(6, n))); }));
/* l19 */
(function () { var f = function (n) { var o = 0, k; for (k = n + 1; k <= 2 * n; k++) o += 1 / k; return o; }; t('l19-1 somma fino a log 2', f(1) === 0.5 && cresce(f, 1, 200) && f(200) < 1 && v(f(20000), ln(2), 1e-4) && v(ln(2), 0.69, 0.005) && v(f(8) - f(7), 1 / 15 - 1 / 16)); })();
(function () { var f = function (n) { return Math.pow(1 + 1 / n, n); }; t('l19-2 fra 2 e 3, cresce, e', f(1) === 2 && f(2) === 2.25 && v(f(12), 2.61, 0.005) && cresce(f, 1, 300) && f(300) < 3 && v(f(1e7), E, 1e-5) && v(E, 2.718, 5e-4)); t('l19-2 varianti', v(Math.pow(1 + 1e-7, 4e7), Math.pow(E, 4), 1e-3) && v(Math.pow(1 + 1e-7, 1e7 + 4), E, 1e-4) && v(Math.pow(1e7 / (1e7 + 1), 1e7), 1 / E, 1e-6) && v(Math.pow(1 + 1e-12, 1e6), 1, 1e-5)); })();
t('l19-2 C(n, k)/n^k ≤ 1/2^{k−1}, prodotto', N(1, 25).every(function (n) { return N(1, n).every(function (k) { var c = ex(lf(n) - lf(k) - lf(n - k)) / Math.pow(n, k), p = 1 / ex(lf(k)), i; for (i = 1; i < k; i++) p *= 1 - i / n; return c <= Math.pow(2, 1 - k) * (1 + 1e-9) && v(c, p, 1e-9); }); }));
t('l19-2 geometrica', N(1, 30).every(function (n) { var o = 0, k; for (k = 0; k < n; k++) o += Math.pow(2, -k); return v(o, 2 * (1 - Math.pow(2, -n))) && 1 + o <= 3; }));
/* l20: L del criterio con n grande, calcolato con i logaritmi */
function rap(f, L, n) { n = n || 20000; return v(ex(f(n + 1) - f(n)), L, 2e-3); }
t('l20-2 n³/2^n e (2n/(3n + 1))^n', rap(function (n) { return 3 * ln(n) - n * ln(2); }, 0.5) && v(2e6 / (3e6 + 1), 2 / 3, 1e-6)); t('l20-2 n^{(−1)^n}', v(Math.pow(1e6, sg(1e6) / 1e6), 1, 1e-4) && v(Math.pow(1e6 + 1, -1 / 1e6), 1, 1e-4));
t('l20-3 100^n e n!', v(Math.pow(100, 10) / 1e20, 1) && Math.round(ex(lf(10))) === 3628800 && lf(400) > 400 * ln(100)); t('l20-3 cifre', [100, 1024, 3628800, 1e10].map(function (x) { return String(x).length; }).join() === '3,4,7,11' && Math.floor(100 * Math.log10(2)) + 1 === 31);
t('l20-3 n^{50}/1,2^n', Math.pow(1.2, 100) > 8e7 && Math.pow(1.2, 100) < 8.5e7 && 50 * ln(1000) > 1000 * ln(1.2) && 50 * ln(3000) < 3000 * ln(1.2)); t('l20-3 1,01^n batte n^{100}', 1e6 * ln(1.01) > 100 * ln(1e6));
/* l21 */
t('l21-1 segni', 1 / (1 / 50 - 2 / 2500) > 0 && Math.cos(1 / 50) - 1 < 0 && 51 / (Math.cos(1 / 50) - 1) < -1e4 && N(2, 300).every(function (n) { return 1 / n < 1 / Math.sqrt(n); }));
t('l21-2 2^{n²}/n!', N(1, 20).every(function (n) { return v(((n + 1) * (n + 1) - n * n), 2 * n + 1); }) && [3, 8].every(function (n) { return v(Math.pow(2, 2 * n + 1) / (n + 1), 2 * Math.pow(4, n) / (n + 1)); }));
t('l21-2 n!/n^n, 2^n e 4^n', rap(function (n) { return lf(n) - n * ln(n); }, 1 / E) && rap(function (n) { return n * ln(2) + lf(n) - n * ln(n); }, 2 / E) && rap(function (n) { return n * ln(4) + lf(n) - n * ln(n); }, 4 / E) && 2 / E < 1 && 4 / E > 1);
t('l21-2 binomiali', rap(function (n) { return lf(3 * n) - lf(n) - lf(2 * n) - n * ln(4); }, 27 / 16) && rap(function (n) { return lf(2 * n) - 2 * lf(n) - n * ln(5); }, 0.8) && rap(function (n) { return 2 * lf(n) - lf(2 * n); }, 0.25)); t('l21-2 disegno', ex(lf(30) / 30) / 30 > 0.4 && v(1 / E, 0.37, 0.005) && v(ex(lf(20000) / 20000) / 20000, 1 / E, 1e-3));
t('l21-3 radici di somme', v(Math.pow(Math.pow(2, 60) + Math.pow(5, 60), 1 / 60), 5, 1e-6) && v(Math.pow(Math.pow(6, 200) - Math.pow(4, 200) + 8e6, 1 / 200), 6, 1e-6) && v(Math.pow(Math.pow(7, 200) + 4e4, 1 / 200), 7, 1e-6) && v(Math.pow(Math.pow(3, 400) + 400 - Math.pow(400, 10), 1 / 400), 3, 1e-6) && 9 + 2 - 1024 < 0);
t('l21-3 la gara', lf(60) < 3600 * ln(2) && 60 * ln(60) < 3600 * ln(2) && v((Math.pow(60, 60) + Math.pow(5, 60)) / (ex(lf(60)) + Math.pow(60, 60)), 1, 1e-6));
P.fine();
