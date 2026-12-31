/* Laboratori del blocco 9 di Fisica II: ogni domanda si rilegge dal testo e si ricalcola derivando i flussi con differenze finite, sommando anelli e integrando il circuito, senza usare le formule finali del laboratorio. */
'use strict';
var K = require('./conti_fisica_ii.js'), m = K.m, M = Math, PI = M.PI, U = 4e-7 * PI, E0 = 8.854e-12, L = 1 / M.sqrt(U * E0);
function n(s) { return parseFloat(s.replace('−', '-').replace(/[\s.]/g, '').replace(',', '.')); }
function v(a, b, t) { return M.abs(a - b) <= (t || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-14); }
function der(f, t, h) { return (f(t + h) - f(t - h)) / 2 / h; }
function rk(f, y, T, N) { var h = T / N, i; for (i = 0; i < N; i++) { var a = f(y), b = f(y + h / 2 * a), c = f(y + h / 2 * b), d = f(y + h * c); y += h / 6 * (a + 2 * b + 2 * c + d); } return y; }
/* corrente di spostamento dentro il raggio r (m), armature di raggio R: anelli di carica che cresce */
function Is(I, R, r) { return der(function (t) { return K.quad(function (s) { return I * t / (PI * R * R) * 2 * PI * s; }, 0, M.min(r, R), 100); }, 1, 0.1); }
/* flusso di un campo che cresce di d al secondo dentro R, preso fino a r */
function fl(d, R, r) { return der(function (t) { return K.quad(function (s) { return d * t * 2 * PI * s; }, 0, M.min(r, R), 100); }, 1, 0.1); }
var A = K.corri(9, {
 accumulo: function (x) { var r = m(x, /arrivano (\d+) mA e ne ripartono (\d+) mA/), q = function (t) { return (r[1] - r[2]) * 1e-3 * t; }, w = x.testo.match(/in (\d+) ms/); return w ? q(w[1] / 1000) * 1e6 : der(function (t) { return q(t) / E0; }, 0, 1) / 1e6; },
 quale: function (x) { var r = m(x, /corrente di (\d+) A\. La superficie (è un disco|è un sacco che passa fra|è un sacco che passa oltre).*corrente di (spostamento|cariche)/); return ((r[2].slice(-3) === 'fra') === (r[3] === 'spostamento') ? r[1] : 0) + ' A'; },
 armature: function (x) { var r = m(x, /raggio (\d+) cm e si carica con (\S+) A\. .*B a (\d+) cm/); return U * Is(n(r[2]), r[1] / 100, r[3] / 100) / (2 * PI * r[3] / 100) * 1e6; },
 parte: function (x) { var r = m(x, /raggio (\d+) cm si carica con ([\d. ]+) mA.*raggio (\d+) cm/); return Is(n(r[2]), r[1] / 100, r[3] / 100); },
 rapido: function (x) { var r = m(x, /area (\d+) cm².*cresce di (\S+) · 10¹²/); return 1e3 * E0 * der(function (t) { return r[1] * 1e-4 * n(r[2]) * 1e12 * t; }, 0, 1); },
 plastica: function (x) { var r = m(x, /area (\d+) cm².*ε_r = (\S+)\. .*cresce di (\d+) · 10¹¹.*(polarizzazione|fili)/), k = n(r[2]), E = function (t) { return r[3] * 1e11 * t; }; return 1e3 * r[1] * 1e-4 * der(function (t) { var P = (k - 1) * E0 * E(t); return r[4] === 'fili' ? E0 * E(t) + P : P; }, 0, 1); },
 bordo: function (x) { var r = m(x, /raggio (\d+) cm.*iniziale è (\d+) mA.*di tempo (\d+) ns.*dopo ([\d. ]+) ns/); return 2e-7 * rk(function (y) { return -y / r[3]; }, +r[2], n(r[4]), 4000) / (r[1] / 100) * 1e6; },
 giri: function (x) { var r = m(x, /campo (magnetico|elettrico) (uscente|entrante) dal? ?.*che (aumenta|diminuisce)|campo (magnetico|elettrico) (uscente|entrante) nel foglio che (aumenta|diminuisce)/), b = r[1] || r[4], u = r[2] || r[5], c = r[3] || r[6], d = der(function (t) { return (u === 'uscente' ? 1 : -1) * (c === 'aumenta' ? 5 + t : 5 - t); }, 0, 0.1), z = b === 'magnetico' ? -d : U * E0 * d; return z > 0 ? 'antiorario' : 'orario'; },
 bordi: function (x) { var r = m(x, /area di (\d+) cm².*uniforme, (a 60°|perpendicolare).*cresce di (\S+) T/); return 1e3 * der(function (t) { return r[1] * 1e-4 * M.cos(r[2] === 'a 60°' ? PI / 3 : 0) * n(r[3]) * t; }, 0, 1); },
 rapporto: function (x) { var r = x.testo.match(/B vale (\S+) μT/); return r ? n(r[1]) * 1e-6 * L : m(x, /E vale ([\d. ]+) V/)[1].replace(/[. ]/g, '') / L * 1e6; },
 periodo: function (x) { return 100 * L * (1 / (n(m(x, /lavora a ([\d. ]+) MHz/)[1]) * 1e6)); },
 rame: function (x) { var r = m(x, /resistività (\S+) · 10⁻([⁸⁵]) Ω·m, passa corrente alternata a ([\d. ]+) Hz/), f = n(r[3]), p = n(r[1]) * (r[2] === '⁸' ? 1e-8 : 1e-5); return E0 * der(function (t) { return p * M.sin(2 * PI * f * t); }, 0, 1e-5 / f) * 1e18; }
});
A = A._core;
[['1', 2, 6], ['2', 2, 6], ['3', 7, 3]].forEach(function (z) { var q = A.sup({ s: z[0], I: z[1], r: z[2] }); K.t('superfici ' + z.join(), v(q.c + q.d, z[1]) && v(q.d, z[0] === '2' ? Is(z[1], 0.05, 1) : 0) && v(q.B * 1e-6 * 2 * PI * z[2] / 100, U * z[1])); });
[[2, 5, 2], [2, 5, 10], [7, 3, 3]].forEach(function (z) { var q = A.dentro({ I: z[0], R: z[1], r: z[2] }), i = Is(z[0], z[1] / 100, z[2] / 100); K.t('dentro ' + z.join(), v(q.i, i) && v(q.B * 1e-6 * 2 * PI * z[2] / 100, U * i) && v(q.M, A.dentro({ I: z[0], R: z[1], r: z[1] }).B) && v(q.e * PI * z[1] * z[1] * 1e-4 * E0, z[0])); });
K.t('dentro, sull’asse', A.dentro({ I: 2, R: 5, r: 0 }).B === 0);
[[100, 1, 10, 1, 200], [500, 0.5, 20, 0.5, 900], [30, 4, 6, 3, 40]].forEach(function (z) { var p = { V: z[0], R: z[1], a: z[2], d: z[3], t: z[4] }, q = A.carica(p), S = PI * z[2] * z[2] * 1e-4, C = E0 * S / (z[3] / 1000), R = z[1] * 1000, Q = function (t) { return rk(function (y) { return (z[0] - y / C) / R; }, 0, t, 4000); }, t = z[4] * 1e-9, h = t * 1e-3, i = der(Q, t, h); K.t('carica ' + z.join(), v(q.C * 1e-12, C) && v(q.I / 1000, i, 1e-4) && v(q.s / 1000, E0 * S * der(function (s) { return Q(s) / S / E0; }, t, h), 1e-4) && v(q.E * 1000, Q(t) / S / E0) && v(q.B * 1e-9, U * i / (2 * PI * z[2] / 100), 1e-4) && v(q.T * 1e-9, R * C)); });
[['B', 3, 5, 7], ['B', -2, 4, 2], ['E', 3, 5, 7], ['E', -4, 6, 3]].forEach(function (z) { var q = A.gemello({ k: z[0], d: z[1], R: z[2], r: z[3] }), b = z[0] === 'B', c = b ? -fl(z[1], z[2] / 100, z[3] / 100) * 1e3 : U * E0 * fl(z[1] * 1e12, z[2] / 100, z[3] / 100) * 1e6; K.t('gemelli ' + z.join(), v(q.c, c) && v(q.x * 2 * PI * z[3] / 100, c)); });
/* onda: Faraday e Ampère–Maxwell punto per punto con differenze finite */
[[300, 100, 1.3, 0.2], [900, 250, 4.4, 1.35]].forEach(function (z) { var T = 1 / (z[1] * 1e6), f = function (k, x, t) { return A.onda({ E: z[0], f: z[1], x: x, t: t / T })[k]; }, x = z[2], t = z[3] * T, hx = 1e-4, ht = T * 1e-4, Ex = der(function (s) { return f('e', s, t); }, x, hx), Bt = der(function (s) { return f('b', x, s) * 1e-6; }, t, ht), Bx = der(function (s) { return f('b', s, t) * 1e-6; }, x, hx), Et = der(function (s) { return f('e', x, s); }, t, ht), q = A.onda({ E: z[0], f: z[1], x: x, t: z[3] }); K.t('onda ' + z.join(), v(Ex, -Bt, 1e-4) && v(-Bx, U * E0 * Et, 1e-4) && v(q.ue, q.ub) && v(q.ue * 1e-9, E0 * q.e * q.e / 2) && v(q.l, L * T)); });
K.fine();
