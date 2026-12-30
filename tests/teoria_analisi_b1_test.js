/* Teoria del Blocco 1 di analisi: conteggi, somme, disuguaglianze ed estremi scritti nelle pagine, ricalcolati per elenco. */
'use strict';
var P = require('./teoria_comune.js').prova('analisi', 'b1'), t = P.t, s = P.scritto;
function fino(n, da) { var o = [], i; for (i = da || 0; i <= n; i++) o.push(i); return o; }
function som(n, f, da) { return fino(n, da).reduce(function (r, k) { return r + f(k); }, 0); } function fat(n) { return n > 1 ? n * fat(n - 1) : 1; } function vic(a, b, e) { return Math.abs(a - b) < (e || 1e-9); }
function vere(f, N) { return fino(N).filter(f); } function sub(n) { return fino(Math.pow(2, n) - 1).map(function (m) { return fino(n - 1).filter(function (i) { return m >> i & 1; }); }); } function C(n, k) { return sub(n).filter(function (q) { return q.length === k; }).length; }
var da = function (n0, N) { return fino(N, n0).join(); };
t('l1-1 dispari', fino(9).filter(function (n) { return n % 2; }).length === 5 && fino(8).filter(function (n) { return n % 2; }).length === 4); t('l1-1 parti', sub(3).length === 8 && sub(0).length === 1 && sub(4).length - 2 === 14);
t('l1-2 contare', 12 + 9 - 16 === 5 && 7 + 4 === 16 - 5); (function () { var a = 0, b = 0, i, j; for (i = 1; i < 5; i++) for (j = 1; j < 5; j++) { if (i !== j) a++; if (i < j) b++; } t('l1-2 coppie', a === 12 && b === 6); })(); t('l1-2 parti del prodotto', sub(6).length === 64);
t('l2-1 epsilon', 1 / 101 < 0.01); t('l2-2 quadrati', fino(60).every(function (n) { return n * n % 2 || n % 2 === 0; }));
t('l4-1 somme', fino(30).every(function (n) { return som(n, Number) === n * (n + 1) / 2 && [2, 3, -2, 0.5].every(function (a) { return vic(som(n, function (k) { return Math.pow(a, k); }) / ((Math.pow(a, n + 1) - 1) / (a - 1)), 1, 1e-9) || n === 0 || Math.abs(som(n, function (k) { return Math.pow(a, k); })) < 1e-9; }); }) && fino(30, 1).every(function (n) { return vic(som(n, function (k) { return 1 / k / (k + 1); }, 1), n / (n + 1)) && som(n, function (k) { return 2 * k - 1; }, 1) === n * n; }));
t('l4-1 potenze di 2', som(9, function (k) { return Math.pow(2, k); }) === 1023);
t('l4-2', vere(function (n) { return Math.pow(3, n) >= 2 * n; }, 20).length === 21 && vere(function (n) { return 6 * n >= 2 * (n + 1); }, 20).join() === da(1, 20) && vere(function (n) { return Math.pow(4, n) >= 3 * n + 1; }, 20).length === 21 && vere(function (n) { return 20 * n >= 4 * (n + 1); }, 20).join() === da(1, 20));
t('l5-1 Bernoulli', [-1, -0.9, -0.3, 0, 0.2, 1, 5].every(function (x) { return fino(25, 1).every(function (n) { return Math.pow(1 + x, n) >= 1 + n * x - 1e-9; }); }) && Math.pow(-3, 3) < -11); s('l5-1', 'circa 1,64', Math.pow(1.01, 50)); s('l5-1', 'circa 0,59', Math.pow(0.9, 5));
t('l5-1 cubo: vera solo da −3', [-3, -2, -1.5, 0, 2].every(function (x) { return Math.pow(1 + x, 3) >= 1 + 3 * x; }) && [-3.1, -5].every(function (x) { return Math.pow(1 + x, 3) < 1 + 3 * x; }));
s('l5-1', 'il primo che funziona è 26', fino(99).filter(function (n) { return Math.pow(1.2, n) >= 100; })[0]); t('l5-1 495', vic(99 / 0.2, 495));
t('l5-2', vere(function (n) { return Math.pow(2, n) >= n * n; }, 40).join() === '0,1,2,' + da(4, 40) && vere(function (n) { return 2 * n * n >= (n + 1) * (n + 1); }, 40).join() === da(3, 40)); s('l5-2', '1 + √2 è circa 2,41', 1 + Math.SQRT2);
t('l5-2 cubi', vere(function (n) { return Math.pow(3, n) >= n * n * n; }, 30).length === 31 && vere(function (n) { return 3 * n * n * n >= Math.pow(n + 1, 3); }, 30).join() === da(3, 30));
t('l6-1', vere(function (n) { return Math.pow(2, n) <= fat(n); }, 20).join() === '0,' + da(4, 20) && vere(function (n) { return Math.pow(3, n) <= fat(n); }, 20).join() === '0,' + da(7, 20) && vere(function (n) { return 3 <= n + 1; }, 20).join() === da(2, 20));
t('l6-2', fino(200, 1).every(function (n) { return som(n, function (k) { return 1 / k / k; }, 1) <= 2 - 1 / n + 1e-12; }) && vic(1 / 6 + 1 / 12 + 1 / 20, 0.3)); s('l6-2', 'la somma è circa 1,55', som(10, function (k) { return 1 / k / k; }, 1)); s('l6-2', 'circa 1,645', Math.PI * Math.PI / 6);
t('l7-1 contare', C(10, 3) === 120 && C(8, 2) === 28 && Math.pow(2, 6) - 7 === 57 && fino(8).every(function (n) { return som(n, function (k) { return C(n, k) * Math.pow(2, k); }) === Math.pow(3, n); }));
t('l7-1 coefficiente', (function () { var p = [1], i; for (i = 0; i < 5; i++) { var q = p.concat(0).map(function (c) { return -c; }); p.forEach(function (c, k) { q[k + 1] += 2 * c; }); p = q; } return p[3] === 80; })());
t('l7-2', C(5, 2) === C(4, 1) + C(4, 2) && C(12, 5) + C(12, 6) === C(13, 6) && C(10, 3) === C(10, 7) && C(9, 2) === 36 && fino(6).map(function (k) { return C(6, k); }).join() === '1,6,15,20,15,6,1');
t('l8-2 separatore', fino(500, 1).every(function (n) { return 1 - 1 / n < 1 && 1 + 1 / n > 1; }) && 1.4 * 1.4 < 2 && 1.5 * 1.5 > 2 && 1.415 > 1.41);
t('l9-2 frazione', fino(500).every(function (n) { return vic(2 * n / (n + 1), 2 - 2 / (n + 1)) && 2 * n / (n + 1) < 2; }) && [0.5, 0.01, 0.003].every(function (e) { var n = Math.ceil(2 / e); return 2 * n / (n + 1) >= 2 - e; }));
t('l9-2 segni alterni', (function () { var v = fino(4000, 1).map(function (n) { return (n % 2 ? -1 : 1) + 1 / n; }); return Math.max.apply(0, v) === 1.5 && v[1] === 1.5 && Math.min.apply(0, v) > -1 && Math.min.apply(0, v) < -0.999; })());
P.fine();
