/* Blocco 5 di Materiali strutturali. Il profilo si ricava risolvendo la seconda legge di Fick alle differenze finite, erf con la serie di potenze: nessuna funzione del sito. */
var M = require('./materiali_comune.js')(5, { unita: 5 }), v = M.voce, R = 8.314;
function erf(x) { var s = 0, t = x, n; for (n = 0; n < 200; n++) { s += t / (2 * n + 1); t *= -x * x / (n + 1); } return 2 / Math.sqrt(Math.PI) * s; }
function inv(y) { var a = 0, b = 4, i; for (i = 0; i < 70; i++) { var m = (a + b) / 2; erf(m) < y ? a = m : b = m; } return a; }
function D(d0, Q, T) { return d0 * Math.exp(-Q / (R * (T + 273))); }
var G = [0.23e-4, 137850], F = [0.011e-4, 87570];
/* differenze finite su 10 mm */
function fick(cs, c0, d, sec, xmm) { var h = 5e-5, N = 200, C = [], dt = 0.4 * h * h / d, n = Math.ceil(sec / dt), i, k; dt = sec / n; for (i = 0; i <= N; i++) C.push(i ? c0 : cs); for (k = 0; k < n; k++) { var E = C.slice(); for (i = 1; i < N; i++) E[i] = C[i] + d * dt / h / h * (C[i + 1] - 2 * C[i] + C[i - 1]); C = E; } var p = xmm / 1000 / h, j = Math.floor(p + 1e-9); return C[j] + (C[j + 1] - C[j]) * (p - j); }
function tempo(cs, c0, c, x, d) { return Math.pow(x / 2000 / inv((cs - c) / (cs - c0)), 2) / d; }
v('P1', 0.25 * 1e3); v('P2', 4e-8 * 1.8 / 0.003); v('P3', R * Math.log(2.4e-14 / 9.4e-16) / (1 / 1273 - 1 / 1473) / 1000); v('P4', D(G[0], G[1], 950), 0.02);
v('P5', fick(0.1, 0, 2.5e-11, 36000, 1), 0.02); v('P6', tempo(0.8, 0.15, 0.4, 1.5, 1.67e-11) / 3600, 0.02); v('P7', 1 / (1 / 1173 - R * Math.log(2) / G[1]) - 273, 0.003); v('P8', D(F[0], F[1], 911) / D(G[0], G[1], 911), 0.01);
var t1 = tempo(0.75, 0.25, 0.35, 1.1, D(G[0], G[1], 910)); v('ex-25set-3a', t1 / 3600, 0.01); M.t('controllo alle differenze finite', Math.abs(fick(0.75, 0.25, D(G[0], G[1], 910), t1, 1.1) - 0.35) < 0.002);
v('ex-25set-3b', tempo(0.75, 0.25, 0.35, 1.1, D(F[0], F[1], 910)) / 60, 0.01); var tc = tempo(0.9, 0.11, 0.25, 1.5, D(G[0], G[1], 820)); v('ex-21cov-f', tc / 3600, 0.005); v('ex-21cov-g', 1 / (1 / 1093 - R * Math.log(2) / G[1]) - 273, 0.003); v('ex-21cov-l', fick(0.9, 0.11, D(G[0], G[1], 820), tc, 2.2), 0.01);
M.scritto('m6-3', 'a 1,9·10⁻¹¹', D(G[0], G[1], 911), 0.02); M.scritto('m6-3', 'circa 1,5·10⁻¹⁰', D(F[0], F[1], 911), 0.02); M.scritto('m6-3', 'ma 4,0·10⁻⁸', 2.8e-8 * Math.exp(48315 / R * (1 / 623 - 1 / 648)), 0.01);
M.scritto('m6-5', '8,314 · 1173)) = 1,67·10⁻¹¹', D(G[0], G[1], 900)); M.scritto('m6-5', 'Circa 25', tempo(0.8, 0.15, 0.4, 1.5, D(G[0], G[1], 900)) / 3600, 0.02); M.scritto('m6-5', 'a circa 13', tempo(0.8, 0.1, 0.4, 1, D(G[0], G[1], 900)) / 3600, 0.04);
[[0.3, '0,3286'], [0.4, '0,4284'], [0.55, '0,5633'], [0.6, '0,6039'], [0.65, '0,6420'], [0.7, '0,6778'], [0.8, '0,7421'], [0.9, '0,7969'], [1.2, '0,9103'], [1.4, '0,9523']].forEach(function (q) { M.t('tabella erf ' + q[0], Math.abs(erf(q[0]) - +q[1].replace(',', '.')) < 6e-5); });
M.t('risposta D1', Math.abs(D(F[0], F[1], 700) / 2.2e-11 - 1) < 0.02 && Math.abs(D(G[0], G[1], 920) / D(F[0], F[1], 700) - 1) < 0.05); M.t('risposta D2', Math.abs(D(G[0], G[1], 900 + 58.65) / D(G[0], G[1], 900) - 1.95) < 0.05);
M.lab({
 salti: function (t) { var e = { '⁴': 2, '⁶': 3, '⁸': 4, '¹⁰': 5 }[/10(\S+) salti/.exec(t)[1]]; return +/lunghi ([\d,]+)/.exec(t)[1].replace(',', '.') * Math.pow(10, e); }, tempo2: function (t, n) { return n[0] * n[0]; }, flusso: function (t, n) { return n[3] * (n[1] - n[2]) / (n[0] / 1000) * 1e5; }, meta: function (t, n) { return n[1] + (n[2] - n[1]) * n[3] / n[0]; },
 calcD: function (t, n) { return D(n[1], n[2], n[0]) * 1e12; }, calcQ: function (t, n) { return R * Math.log(n[2]) / (1 / (n[0] + 273) - 1 / (n[1] + 273)) / 1000; }, ferro: function (t, n) { return n[0] < 911 ? 'quelli del CCC' : 'quelli del CFC'; },
 concx: function (t, n) { return n[1] - (n[1] - n[0]) * erf(n[4] / 1000 / 2 / Math.sqrt(n[2] * n[3] * 3600)); }, zeta: function (t, n) { return n[2] / 1000 / Math.sqrt(4 * n[0] * n[1] * 3600); },
 tempoc: function (t, n) { return tempo(n[2], n[1], n[3], n[4], D(n[5], n[6], n[0])) / 3600; }, tempra: function (t, n) { return 1 / (1 / (n[0] + 273) - R * Math.log(n[1]) / n[2]) - 273; }, prof2: function (t, n) { return n[0] * Math.pow(n[2] / n[1], 2); }
});
M.fine();
