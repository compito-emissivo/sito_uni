/* Blocco 2 di Materiali strutturali: domande, conti della teoria e laboratori rifatti da capo. Il minimo di U(r) si cerca per tentativi, senza le formule del sito. */
var M = require('./materiali_comune.js')(2, { unita: 6 }), v = M.voce, NA = 6.022e23, p = Math.pow;
function minimo(A, m, B, n) { var U = function (r) { return -A / p(r, m) + B / p(r, n); }, a = 0.05, b = 1.5, i, x, y; for (i = 0; i < 200; i++) { x = a + (b - a) / 3; y = b - (b - a) / 3; if (U(x) < U(y)) b = y; else a = x; } var r = (a + b) / 2, h = 1e-4, F = function (q) { return (U(q + h) - U(q - h)) / 2 / h; }, best = 0, q; for (q = r; q < 3 * r; q += r / 5000) best = Math.max(best, F(q)); return { r: r, U: -U(r), k: (F(r + h) - F(r - h)) / 2 / h * 0.1602, F: best * 0.1602 }; }
v('P1', 8.96 * NA / 63.55); v('P2', p(5e22, -1 / 3) * 1e7); v('P3', 0.692 * 62.93 + 0.308 * 64.93, 0.001); v('Q3', 18); v('Q9', 3);
[['P4', 1.436, 7.32e-6, 9], ['ex-26feb-3a', 2.2, 17e-6, 10], ['ex-21cov-u', 2.4, 8.4e-6, 8]].forEach(function (x) { var q = minimo(x[1], 1, x[2], x[3]); v(x[0], q.r); var y = M.numeri(M.giusta(/^ex/.test(x[0]) ? x[0] : 'b2-' + x[0]))[1]; M.t(x[0] + ': energia', Math.abs(y - q.U) < 0.006 * q.U, q.U); });
v('P5', 4.45 * 1.602e-19 * NA / 1000); v('P6', 8.988e9 * p(1.602e-19, 2) * 4 / p(0.24e-9, 2) * 1e9); v('P7', 100 * (1 - Math.exp(-p(2.13, 2) / 4)));
v('P8', (function () { var A = 4 * 0.25 / (1 - 1 / 8), B = A * p(0.25, 7) / 8, q = minimo(A, 1, B, 8); return q.k / q.r; })());
var e = minimo(2.2, 1, 17e-6, 10); v('ex-26feb-3b', e.k / e.r); M.t('forza massima di febbraio 2026', Math.abs(e.F - 1.62) < 0.01, e.F);
var k = minimo(1.436, 1, 5.86e-6, 9); M.t('KCl: r0 0,279', Math.abs(k.r - 0.279) < 5e-4, k.r); M.scritto('m3-3', '5,147 − 0,572 = 4,575', k.U); M.scritto('m3-6', '529 · 0,1602 = 84,7', k.k); M.scritto('m3-6', '= 3,04·10¹¹', k.k / k.r * 1e9);
M.scritto('m3-1', '= 8,49·10²²', 7.87 * NA / 55.85); M.scritto('m3-1', 'L = 2,28·10⁻⁸', p(7.87 * NA / 55.85, -1 / 3)); M.scritto('m3-4', '1 − 0,553 = 0,447', 1 - Math.exp(-1.54 * 1.54 / 4)); M.scritto('m3-5', '10/2,44 = 4,1', 10 / 2.436, 0.02);
var conf = function (n) { return n === 1 ? [1] : [2, 8, 8].reduce(function (o, c) { var r = o.r - c; o.v = o.r > 0 ? Math.min(c, o.r) : o.v; o.r = r; return o; }, { r: n, v: 0 }).v; };
M.lab({
 contatomi: function (t, n) { return n[0] / n[1] * 60.22; }, distmedia: function (t, n) { return p(1e-22 / (n[0] / 1e22), 1 / 3) * 1e7 / p(1e-22, 1 / 3) * p(1e-22, 1 / 3); }, moli: function (t, n) { return n[0] * n[1] / n[2]; },
 capienza: function (t, n) { return 2 * n[0] * n[0]; }, valenza: function (t, n) { return conf(n[0]); }, legami: function (t, n) { return 8 - n[0]; }, ione: function (t, n) { var c = conf(n[0]); return c === 1 ? 'cede un elettrone e diventa catione' : c === 7 ? 'prende un elettrone e diventa anione' : 'resta com’è'; },
 erre0: function (t, n) { return minimo(Math.abs(n[0]), 1, n[1], n[2]).r; }, enleg: function (t, n) { var A = Math.abs(n[0]), B = A * p(n[2], n[1] - 1) / n[1]; return minimo(A, 1, B, n[1]).U; },
 molla: function (t, n) { var U = n[0], r = +/r₀ = ([\d,]+)/.exec(t)[1].replace(',', '.'), e = +/1 e (\d+)/.exec(t)[1], A = U * r / (1 - 1 / e), B = A * p(r, e - 1) / e, q = minimo(A, 1, B, e); return q.k / q.r; },
 segnoforza: function (t, n) { return n[1] < n[0] ? 'repulsiva' : n[1] > n[0] ? 'attrattiva' : 'nulla'; }, percion: function (t, n) { return 100 - 100 * Math.exp(-p(n[1] - n[0], 2) / 4); },
 tipoleg: function (t) { return /rame|ferro/.test(t) ? 'metallico' : /ruro/.test(t) ? 'ionico' : /diam|azoto/.test(t) ? 'covalente' : 'secondario'; }, confronto: function (t) { return /bassa|dilata/.test(t) ? 'il primo' : 'il secondo'; }, termica: function (t, n) { return n[0] * 1000 / (8.314 * n[1]); }
});
M.fine();
