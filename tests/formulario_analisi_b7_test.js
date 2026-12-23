/* Formule del Blocco 7 di Analisi ricalcolate in virgola mobile, e calcolatrice della serie geometrica. */
global.window = global;
global.AnCalc = require('../materie/analisi/core/calc.js'); require('../materie/analisi/formulario.js'); require('../materie/analisi/b7/formule.js');
var ok = 0, ko = 0, D = FORMULARI.analisi, p = Math.pow, ln = Math.log;
function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); }
function v(a, b, e) { return Math.abs(a - b) < (e || 1e-6); } function S(a, n0, n) { var s = 0; for (var k = n; k >= n0; k--) s += a(k); return s; } function sg(n) { return n % 2 ? -1 : 1; }
var F = [1]; for (var i = 1; i < 100; i++) F.push(F[i - 1] * i);
var g = D.formule.filter(function (f) { return f.id === 'somma-geometrica'; })[0].fn;
t('calcolatrice geometrica', g({ a: '−1/4', m: '0' })[0][2] === '4/5' && g({ a: '2/5', m: '1' })[0][2] === '2/3' && g({ a: '0,5', m: '3' })[0][2] === '1/4' && /diverge/.test(g({ a: '1', m: '0' })[0][2]) && /indeterminata/.test(g({ a: '-1', m: '0' })[0][2]) && ['foo', ''].every(function (a) { try { g({ a: a, m: '0' }); return false; } catch (e) { return true; } }));
t('ordini di 1/n', (function () { var n = 1e3; return v(n * Math.sin(1 / n), 1, 1e-3) && v(2 * p(n * Math.sin(0.5 / n), 2), 0.5, 1e-3) && v(p(n, 3) * (1 / n - Math.sin(1 / n)), 1 / 6, 1e-3) && v(n * n * (1 / n - Math.log1p(1 / n)), 0.5, 1e-3) && v(n * (Math.sqrt(n * n + 1) - n), 0.5, 1e-3) && v(Math.expm1(ln(1e8) / 1e8) * 1e8 / ln(1e8), 1, 1e-3); })());
var x = -0.7; t('serie notevoli', v(S(function (n) { return p(x, n) / F[n]; }, 0, 60), Math.exp(x)) && v(S(function (n) { return sg(n) * p(x, 2 * n + 1) / F[2 * n + 1]; }, 0, 40), Math.sin(x)) && v(S(function (n) { return sg(n) * p(x, 2 * n) / F[2 * n]; }, 0, 40), Math.cos(x)) && v(S(function (n) { return -sg(n) * p(x, n) / n; }, 1, 400), Math.log1p(x)) && v(S(function (n) { return sg(n) * p(x, 2 * n + 1) / (2 * n + 1); }, 0, 400), Math.atan(x)));
t('somme derivate', v(S(function (n) { return n * p(x, n); }, 1, 400), x / p(1 - x, 2)) && v(S(function (n) { return n * n * p(x, n); }, 1, 400), x * (1 + x) / p(1 - x, 3)));
t('arccos vicino a 1', v(Math.acos(1 - 1e-6) / Math.sqrt(2e-6), 1, 1e-4)); t('limiti nella nota', v(p(1e7 / (1e7 + 1), 1e7), 1 / Math.E));
t('18 formule nel blocco 7', D.formule.filter(function (f) { return f.b === 7; }).length === 18, D.formule.filter(function (f) { return f.b === 7; }).length);
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
