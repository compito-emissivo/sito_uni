/* Laboratori di Analisi II, blocco 1: ogni domanda si ricalcola rileggendo il testo. */
'use strict';
var K = require('./conti_analisi_ii.js'), m = K.m, M = Math, PI = M.PI, S = M.sin, C = M.cos;
function leggi(s) { var c = s.split(', ').map(function (z) { return K.fz(z, ['t']); }); return function (t) { return c.map(function (f) { return f(t); }); }; }
function campo(s) { var c = s.split(', ').map(function (z) { return K.fz(z, ['x', 'y']); }); return function (x, y) { return c.map(function (f) { return f(x, y); }); }; }
function seg(a, b) { a = K.punto(a); b = K.punto(b); return function (t) { return a.map(function (x, i) { return x + t * (b[i] - x); }); }; }
function segno(x, a) { return x > 1e-9 ? a[0] : x < -1e-9 ? a[1] : a[2]; }
var A = K.corri(1, {
 modulo: function (e) { var r = m(e, /P\(t\) = \((.*)\)\. .*t = (.*)\? /); return K.nor(K.vel(leggi(r[1]), K.num(r[2]))); },
 tang: function (e) { var r = m(e, /P\(t\) = \((.*)\) nel punto con t = (\d)/), p = leggi(r[1]), t = +r[2], a = p(t), v = K.vel(p, t); return function (o) { var q = o.split(' = '), f = K.fz(q[0], ['x', 'y']), c = K.num(q[1]); return M.abs(f(a[0], a[1]) - c) < 1e-6 && M.abs(f(a[0] + v[0], a[1] + v[1]) - c) < 1e-5; }; },
 curv: function (e) { var r = m(e, /ellisse \((\d) cos t, (\d?) ?sen t\) nel punto \((\d), (\d)\)/), a = +r[1], b = +(r[2] || 1), t = +r[4] ? PI / 2 : 0, p = function (u) { return [a * C(u), b * S(u)]; }, v = K.vel(p, t), w = K.vel(function (u) { return K.vel(p, u); }, t); return M.abs(v[0] * w[1] - v[1] * w[0]) / M.pow(K.nor(v), 3); },
 atan: function (e) { var r = m(e, /v = \((.*?)\) e a = \((.*?)\)/), v = K.punto(r[1]), a = K.punto(r[2]), n = K.nor(v), T = K.dot(a, v) / n; return /normale/.test(e.testo) ? M.sqrt(M.max(0, K.dot(a, a) - T * T)) : T; },
 orto: function (e) { var r = m(e, /v = \((.*?)\) e a = \((.*?)\)/); return segno(K.dot(K.punto(r[1]), K.punto(r[2])), ['sta crescendo', 'sta diminuendo', 'ha derivata nulla']); },
 elica: function (e) { var r = m(e, /\((\d) cos t, \d sen t, (\d+)t\) per (\d)/); return K.lin(function (t) { return [r[1] * C(t), r[1] * S(t), r[2] * t]; }, function () { return 1; }, 0, 2 * PI * r[3]) / PI; },
 segm: function (e) { var r = m(e, /da \((.*?)\) a \((.*?)\)\. .*f\(x, y\) = (.*)\?/); return K.lin(seg(r[1], r[2]), K.fz(r[3], ['x', 'y']), 0, 1); },
 elle: function (e) { var r = m(e, /a \((\d), 0\) e da \(0, 0\) a \(0, (\d)\)\. .*coordinata (.)/), p = seg('0, 0', r[1] + ', 0'), q = seg('0, 0', '0, ' + r[2]), f = function (x, y) { return r[3] === 'x' ? x : y; }; return (K.lin(p, f, 0, 1) + K.lin(q, f, 0, 1)) / (+r[1] + +r[2]); },
 media: function (e) { var r = m(e, /lunga (\d) si ha ∫ f dλ = (.*?)\. /); return K.num(r[2]) / r[1]; },
 circ: function (e) { var r = m(e, /raggio (\d) .*f\(x, y\) = (.*) vale/); return K.lin(function (t) { return [r[1] * C(t), r[1] * S(t)]; }, K.fz(r[2], ['x', 'y']), 0, 2 * PI) / PI; },
 lsegm: function (e) { var r = m(e, /F\(x, y\) = \((.*?)\) lungo il segmento da \((.*?)\) a \((.*?)\)/); return K.lav(seg(r[2], r[3]), campo(r[1]), 0, 1); },
 lgiro: function (e) { var r = m(e, /F\(x, y\) = \((.*?)\)\. .*raggio (\d) .* senso (\w+)/), s = r[3] === 'orario' ? -1 : 1; return K.lav(function (t) { return [r[2] * C(s * t), r[2] * S(s * t)]; }, campo(r[1]), 0, 2 * PI) / PI; },
 lsegno: function (e) { var r = m(e, /F = \((.*?)\) .* a \((.*?)\) il/); return segno(K.dot(K.punto(r[1]), K.punto(r[2])), ['positivo', 'negativo', 'nullo']); },
 lverso: function (e) { var r = m(e, /C₁ vale (.*?), .*C₂ vale (.*?)\./); return K.num(r[1]) - K.num(r[2]); }
}), c = A._core;
/* valori mostrati nelle figure */
Object.keys(c.CU).forEach(function (k) { var u = c.CU[k]; K.t('derivate di ' + k, [13, 41, 77].every(function (q) { var t = u.a + (u.b - u.a) * q / 100, v = K.vel(u.p, t), a = K.vel(u.d, t); return K.vic(v[0], u.d(t)[0]) && K.vic(v[1], u.d(t)[1]) && K.vic(a[0], u.e(t)[0]) && K.vic(a[1], u.e(t)[1]); })); });
K.t('baricentro della semicirconferenza di raggio 2', K.vic(c.filo({ f: 'arco', a: 180, d: 'una' }).G[1], 4 / PI) && K.vic(c.filo({ f: 'para', b: 2, d: 'una' }).L, K.lin(function (t) { return [t, t * t / 2]; }, function () { return 1; }, -2, 2)) && K.vic(c.filo({ f: 'elle', b: 2, h: 1, d: 'x' }).m, 1 + 2 + 8 / 3));
K.t('lavori: gira', K.vic(c.lavoro('gira', 'arco', 1), 2 * PI, 1e-6) && K.vic(c.lavoro('gira', 'segm', 1), 4, 1e-6) && M.abs(c.lavoro('gira', 'angolo', 1)) < 1e-6 && K.vic(c.lavoro('gira', 'fuori', 1), 8, 1e-6)); K.t('lavori: gli altri campi', ['fuori', 'cost', 'scambio'].every(function (k) { return ['arco', 'segm', 'angolo', 'fuori'].every(function (w) { return K.vic(c.lavoro(k, w, 1), { fuori: 0, cost: 2, scambio: 0 }[k], 1e-6); }); }));
K.fine();
