/* Laboratori del blocco 4 di Fisica II: ogni domanda si rilegge dal testo e si ricalcola qui; i condensatori si controllano sommando il campo strato per strato e contando le cariche di polarizzazione. */
'use strict';
var K = require('./conti_fisica_ii.js'), m = K.m, M = Math, c = K.cost, k = c.k, e0 = c.e0, PI = M.PI;
function n(s) { return parseFloat(s.replace('−', '-').replace('+', '').replace(',', '.')); }
function fr(s) { var p = s.split('/'); return n(p[0]) / (p[1] ? +p[1] : 1); }
function rete(a, b, V) { /* due in serie: la tensione di mezzo per bisezione */ var x = 0, y = V, h, i; for (i = 0; i < 80; i++) { h = (x + y) / 2; if (a * h < b * (V - h)) x = h; else y = h; } return x; }
var U = K.corri(4, {
 piano: function (e) { var r = m(e, /armature di (\d+) cm² a distanza (\S+) mm/), E = 1 / e0 / (r[1] * 1e-4), C = 1 / (E * fr(r[2]) * 1e-3), u = e.testo.match(/collegato a (\d+) V/); return u ? C * u[1] * 1e9 : C * 1e12; },
 rete: function (e) { var r = m(e, /da (\d+) μF e (\d+) μF/), a = +r[1], b = +r[2]; if (/parallelo/.test(e.testo)) return a + b; var x = rete(a, b, 12); return /Quanti volt/.test(e.testo) ? x : a * x / 12; },
 energia: function (e) { var r = m(e, /energia (\d+) μJ.*distanza (\d+) volte più (grande|piccola)/), d = r[3] === 'grande' ? +r[2] : 1 / r[2]; return /collegata/.test(e.testo) ? r[1] - r[1] * K.quad(function (x) { return 1 / x / x; }, 1, d, 4000) : +r[1] + r[1] * K.quad(function () { return 1; }, 1, d, 10); },
 strato: function (e) { var r = m(e, /capacità (\d+) pF.*ε_r = (\d+)/), C = +r[1], q = +r[2]; if (/metà dell’area/.test(e.testo)) return C / 2 + q * C / 2; var x = rete(2 * C, 2 * q * C, 1); return 2 * C * x; },
 faccia: function (e) { var r = m(e, /densità \+(\d+) .*ε_r = (\S+)\. .*armatura (positiva|negativa)/), P = 0, i, q = n(r[2]); for (i = 0; i < 400; i++) P += ((q - 1) * (r[1] - P) - P) / (q + 1); return r[3] === 'positiva' ? -P : P; },
 terra: function (e) { var r = m(e, /raggio (\d+) cm ha carica (\d+) nC.*raggio (\d+) cm, (collegato|neutro)/), q = +r[2], g = r[4] === 'collegato' ? -q : 0; return k * 1e-7 * (q / r[1] + g / r[3]); },
 curvi: function (e) { var r = m(e, /raggi (\d+) (cm|mm) e (\d+)/), s = r[2] === 'cm'; if (s) return 1 / (k * K.quad(function (x) { return 1 / x / x; }, r[1] / 100, r[3] / 100, 4000)) * 1e12; return m(e, /lungo (\d+) m/)[1] / (2 * k * K.quad(function (x) { return 1 / x; }, +r[1], +r[3], 4000)) * 1e12; },
 gaussD: function (e) { var r = m(e, /carica \+(\d+) nC .*ε_r = (\S+)\. /), q = n(r[2]), p = 0, i; for (i = 0; i < 400; i++) p += (-(q - 1) * (+r[1] + p) - p) / (q + 1); if (/polarizzazione/.test(e.testo)) return p; var d = m(e, /a (\d+) cm dal centro/)[1] / 100; return k * (+r[1] + p) * 1e-9 / d / d; },
 angolo: function (e) { var r = m(e, /ε_r = (\d+) a uno con ε_r = (\d+)\. Nel primo forma (\d+)°/), t = r[3] * PI / 180, a = 0, b = PI / 2, i, h; for (i = 0; i < 80; i++) { h = (a + b) / 2; if (r[1] * M.cos(t) / M.sin(t) < r[2] * M.cos(h) / M.sin(h)) a = h; else b = h; } return a * 180 / PI; },
 modulo: function (e) { var r = m(e, /ε_r = (\d+) .*E = \((\d+), 0, (\d+)\)/); return /componente Eₓ/.test(e.testo) ? +r[2] : r[3] / r[1]; }
}), A = U._core;
function v(a, b, t) { return M.abs(a - b) <= (t || 1e-5) * M.max(M.abs(a), M.abs(b), 1e-12); }
/* piano: le cariche di polarizzazione spiegano il campo; energia come integrale; bilancio con la batteria */
[['si', 2, 50, 3], ['no', 3.5, 20, 6], ['si', 1, 100, 10], ['no', 4, 0, 2], ['no', 1.5, 70, 1]].forEach(function (z) { var p = { b: z[0], d: z[1], h: z[2], e: z[3] }, q = A.piano(p), nome = z.join(), u;
 K.t(nome + ': E nel dielettrico dalle cariche', v(q.Ed, (q.s - q.sp) / e0) && v(q.Ev, q.s / e0)); K.t(nome + ': tensione = area sotto E', v(q.V, (q.Ed * q.h + q.Ev * (p.d - q.h)) / 1000) && v(A.vz(p, p.d), q.V)); u = A.AREA * e0 / 2 * (p.e * q.Ed * q.Ed * q.h + q.Ev * q.Ev * (p.d - q.h)) / 1000; K.t(nome + ': energia nel campo', v(u, q.U)); K.t(nome + ': ciò che è fisso', p.b === 'si' ? v(q.V, 100) && v(q.L, 2 * (q.U - q.U0)) : v(q.Q, A.C0 * 100) && q.L === 0); });
/* strati: il campo viene da tutte le cariche, libere e di polarizzazione; il potenziale è l'area sotto E */
[['sf', 2, 3, 1, 4], ['ci', 4, 1.5, 5, 5.5], ['sf', 5, 2, 6, 3], ['ci', 1, 4, 4, 7]].forEach(function (z) { var p = { c: z[0], Q: z[1], e: z[2], f: z[3], m: z[4] }, s = p.c === 'sf', nome = z.join(), g = A.sup(p), G = function (r) { return s ? 4 * PI * r * r * 1e-4 : 2 * PI * r * 1e-2; }, q = [g.a * G(2), g.m * G(p.m), g.b * G(8)], F = function (r) { return A.strati(p, r).E; }, N = 2000;
 K.t(nome + ': polarizzazione a somma zero', M.abs(q[0] + q[1] + q[2]) < 1e-6 * p.Q); [2.5, 3.6, 6, 7.5].forEach(function (r) { var t = (p.Q + q[0] + (r > p.m ? q[1] : 0)) * 1e-9 / e0 / G(r); K.t(nome + ': E a ' + r, v(F(r), t, 1e-4)); });
 K.t(nome + ': V', v(A.tens(p, 2), (K.quad(F, 2 + 1e-7, p.m - 1e-7, N) + K.quad(F, p.m + 1e-7, 8 - 1e-7, N)) / 100, 2e-3)); K.t(nome + ': fuori', F(9) === 0 && F(1) === 0 && M.abs(A.tens(p, 9)) < 1e-9); });
/* confine */
[[30, 1, 3], [70, 4, 1.5], [0, 2, 5], [45, 3, 3]].forEach(function (z) { var p = { t: z[0], a: z[1], b: z[2] }, q = A.conf(p), t = z[0] * PI / 180; K.t('confine ' + z.join(), v(M.hypot(q.t, q.n1), 100) && v(q.E2 * M.sin(q.th * PI / 180), 100 * M.sin(t)) && v(p.b * q.E2 * M.cos(q.th * PI / 180), p.a * 100 * M.cos(t))); });
K.fine();
