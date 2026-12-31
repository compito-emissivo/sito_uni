/* Laboratori del blocco 2 di Fisica II: ogni domanda si rilegge dal testo e si ricalcola qui; flussi, profili e guscio si controllano sommando cariche puntiformi. */
'use strict';
var K = require('./conti_fisica_ii.js'), m = K.m, M = Math, c = K.cost, k = c.k, PI = M.PI, e0 = 1 / (4 * PI * k);
function n(s) { return parseFloat(s.replace('−', '-').replace('+', '').replace(',', '.')); }
/* flusso di una carica in (x, y, z) attraverso il rettangolo [a,b]×[c,d] nel piano z = 0, a pezzetti; in unità q/ε₀ */
function ret(x, y, z, a, b, u, v) { return M.abs(K.quad(function (s) { return K.quad(function (t) { return z / M.pow((s - x) * (s - x) + (t - y) * (t - y) + z * z, 1.5) / 4 / PI; }, u, v, 120); }, a, b, 120)); }
function guscioCar(q, R, r) { return K.quad(function (t) { var d = r - R * M.cos(t); return q / 2 * M.sin(t) * d / M.pow(R * R + r * r - 2 * R * r * M.cos(t), 1.5); }, 0, PI, 600); }
var U = K.corri(2, {
 piana: function (e) { var r = m(e, /lato (\d+) cm .* di (\d+) N\/C.* di (\d+)° con la (normale|superficie)/), t = (r[4] === 'normale' ? +r[3] : 90 - r[3]) * PI / 180; return r[2] * M.pow(r[1] / 100, 2) * M.cos(t); },
 somma: function (e) { var r = m(e, /cariche: (\S+), (\S+), (\S+) nC/); return (n(r[1]) + n(r[2]) + n(r[3])) * 1e-9 / e0; },
 cubo: function (e) { var q = m(e, /carica di (\d+) nC/)[1] * 1e-9 / e0; if (/centro di un cubo/.test(e.testo)) return q * ret(0, 0, 1, -1, 1, -1, 1); if (/vertice/.test(e.testo)) return q * ret(0, 0, 1, 0, 1, 0, 1); return q * (ret(0, 0, 2, -1, 1, -1, 1) + 4 * ret(0, 0, 1, -1, 1, 0, 2)); },
 sfera: function (e) { var r = m(e, /raggio (\d+) cm ha carica (\d+) nC.* a (\S+) cm/), R = r[1] / 100, x = n(r[3]) / 100, w = K.quad(function (s) { return s < x ? 3 * s * s / R / R / R : 0; }, 0, M.min(x, R)); return k * r[2] * 1e-9 * w / x / x; },
 cilindro: function (e) { var r = m(e, /raggio (\d+) cm, .* (\d+) μC\/m³.* a (\d+) cm/), a = r[1] / 100, x = r[3] / 100, l = K.quad(function (s) { return r[2] * 1e-6 * 2 * PI * s; }, 0, M.min(a, x)); return 2 * k * l / x; },
 lastra: function (e) { var r = m(e, /spessa (\d+) cm .* (\d+) μC\/m³.* a (\d+) cm/), s = r[1] / 200, x = r[3] / 100, d = r[2] * 1e-6 / 2 / e0; return d * (M.min(x, s) + s) - d * M.max(0, s - x); },
 potenza: function (e) { var w = /cilindro/.test(e.testo) ? 1 : 2, r = m(e, /α·(1\/r|r³|r²|r), con/)[1], q = { '1/r': -1, r: 1, 'r²': 2, 'r³': 3 }[r]; return K.quad(function (s) { return M.pow(s, q + w); }, 0, 1, 400); },
 densita: function (e) { var r = m(e, /E = (\d+)·[xr](²|³|) /), q = { '': 1, '²': 2, '³': 3 }[r[2]], w = /sferica/.test(e.testo) ? 2 : /cilindrica/.test(e.testo) ? 1 : 0, f = function (x) { return r[1] * M.pow(x, q + w); }; return (f(1.0001) - f(0.9999)) / 2e-4; },
 facce: function (e) { var q = n(m(e, /carica di (\S+) nC è nella/)[1]); if (/interna/.test(e.testo)) return -q; if (/a terra/.test(e.testo)) return 0; return n(m(e, /totale (\S+) nC/)[1]) + q; },
 sigma: function (e) { var s = m(e, /densità (\d+) nC/)[1] * 1e-9; return /conduttore/.test(e.testo) ? 4 * PI * k * s : 2 * PI * k * s; }
}), A = U._core;
/* flusso sommato pezzo per pezzo = carica interna/ε₀, per sfera e cubo */
var peggio = 0, conta = 0; ['sfe', 'cub'].forEach(function (f) { for (var x = -4; x <= 4; x += 0.5) for (var r = 0.5; r <= 4; r += 0.5) { var p = { f: f, a: 3, b: -1, c: x, r: r }, z = A.parGauss(p), Q = [[3, -1.25], [-1, 1.25]].reduce(function (s, q) { return s + (M.abs(q[1] - x) < r ? q[0] : 0); }, 0) * 1e-9 / e0; conta++; peggio = M.max(peggio, M.abs(z.su + z.giu - Q), M.abs(z.F - Q)); } });
K.t('gauss: ' + conta + ' superfici, flusso = Q interna/ε₀', peggio < 2, peggio);
/* profili: sfera come somma di gusci, guscio come somma di anelli */
[1, 2.5, 7].forEach(function (r) { var q = 4e-6 * 4 / 3 * PI * M.pow(0.04, 3); if (r !== 4) K.t('guscio a ' + r, M.abs(A.profilo({ f: 'gus', d: 4, R: 4, r: r }).E - k * guscioCar(q, 0.04, r / 100)) < 1, A.profilo({ f: 'gus', d: 4, R: 4, r: r }).E); });
[1, 3, 4, 9].forEach(function (r) { var p = { d: 5, R: 4, r: r }, x = r / 100, e = 1e-6; function E(f, y) { return A.profilo({ f: f, d: 5, R: 4 }, y * 100).E; } [['sfe', 2], ['cil', 1], ['las', 0]].forEach(function (q) { if (r === 4) { K.t(q[0] + ' continuo in R', K.vic(E(q[0], 0.04 - 1e-9), E(q[0], 0.04 + 1e-9), 1)); return; } var h = function (y) { return M.pow(y, q[1]) * E(q[0], y); }, d = (h(x + e) - h(x - e)) / 2 / e / M.pow(x, q[1]); K.t(q[0] + ' a ' + r + ': divergenza = ρ/ε₀', M.abs(d - (r < 4 ? 5e-6 / e0 : 0)) < 60, d); }); });
/* sfera e guscio: campo come somma delle tre superfici cariche, zero nei metalli */
[[2, 0, 'iso'], [3, -5, 'iso'], [-2, 4, 'iso'], [3, 2, 'terra']].forEach(function (z) { var ok = true; [1, 3, 4.75, 7, 10].forEach(function (r) { var p = { q: z[0], g: z[1], t: z[2], r: r }, o = A.guscio(p), s = [[z[0], 2], [o.int, 4], [o.est, 5.5]].reduce(function (s, a) { return s + k * guscioCar(a[0] * 1e-9, a[1] / 100, r / 100); }, 0); if (M.abs(s - o.E) > 20) ok = false; if (z[2] === 'iso' && o.int + o.est !== z[1]) ok = false; if (z[2] === 'terra' && r > 5.5 && o.E !== 0) ok = false; }); K.t('guscio ' + z.join(), ok); });
K.fine();
