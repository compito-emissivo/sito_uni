/* Laboratori di Analisi II, blocco 2: ogni domanda si ricalcola rileggendo il testo. */
'use strict';
var K = require('./conti_analisi_ii.js'), m = K.m, M = Math, vic = K.vic, XY = ['x', 'y'];
function f2(s) { return K.fz(s, XY); }
function gr(f, p) { return [K.der(f, 0, p), K.der(f, 1, p)]; }
function sec(f, i, j, p) { return K.der(function (x, y) { return K.der(f, i, [x, y]); }, j, p); }
function segno(x, a) { return x > 1e-9 ? a[0] : x < -1e-9 ? a[1] : a[2]; }
function uguaglianza(o) { var q = o.split(' = '), f = f2(q[0]), c = K.num(q[1]); return function (p) { return f(p[0], p[1]) - c; }; }
/* f in polari su cerchi piccoli: massimo in modulo */
function giro(f, r) { var a = 0, i; for (i = 0; i < 60; i++) a = M.max(a, M.abs(f(r * M.cos(i / 60 * 2 * M.PI + 0.01), r * M.sin(i / 60 * 2 * M.PI + 0.01)))); return a; }
var A = K.corri(2, {
 liv: function (e) { var r = m(e, /f\(x, y\) = (.*) che passa per \((.*)\)\?/), f = f2(r[1]), p = K.punto(r[2]), c = f(p[0], p[1]); return function (o) { var u = uguaglianza(o), v = [[0.3, 0.7], [1.1, -0.4], [2, 1]]; return M.abs(u(p)) < 1e-9 && v.every(function (z) { return vic(u(z), f(z[0], z[1]) - c); }); }; },
 parz: function (e) { var r = m(e, /f\(x, y\) = (.*)\. Quanto .* rispetto a (.) nel punto \((.*)\)\?/); return K.der(f2(r[1]), r[2] === 'x' ? 0 : 1, K.punto(r[3])); },
 piano: function (e) { var r = m(e, /f\(x, y\) = (.*) nel punto con x = (.*) e y = (.*)\?/), f = f2(r[1]), p = [K.num(r[2]), K.num(r[3])], G = gr(f, p); return function (o) { var h = f2(o.slice(4)); return vic(h(p[0], p[1]), f(p[0], p[1])) && vic(K.der(h, 0, p), G[0], 1e-5) && vic(K.der(h, 1, p), G[1], 1e-5); }; },
 stima: function (e) { var r = m(e, /f\(1, 2\) = (\d+) e ∇f\(1, 2\) = \((.*?)\)\. Quanto vale f\((.*?)\) /), g = K.punto(r[2]), q = K.punto(r[3]); return +r[1] + g[0] * (q[0] - 1) + g[1] * (q[1] - 2); },
 dir: function (e) { var r = m(e, /f\(x, y\) = (.*)\. Quanto .* in \((.*?)\) .*vettore \((.*?)\)\?/), v = K.punto(r[3]); return K.dot(gr(f2(r[1]), K.punto(r[2])), v) / K.nor(v); },
 max: function (e) { return K.nor(K.punto(m(e, /∇f = \((.*?)\)/)[1])); },
 segno: function (e) { var r = m(e, /gradiente è \((.*?)\)\. .*direzione \((.*?)\)/); return segno(K.dot(K.punto(r[1]), K.punto(r[2])), ['cresce', 'diminuisce', 'non cambia']); },
 tang: function (e) { var r = m(e, /curva (.*) = (\S+) nel punto \((.*?)\)/), f = f2(r[1]), p = K.punto(r[3]), G = gr(f, p); if (!vic(f(p[0], p[1]), K.num(r[2]))) return false; return function (o) { var u = uguaglianza(o); return M.abs(u(p)) < 1e-9 && M.abs(u([p[0] - G[1], p[1] + G[0]])) < 1e-4; }; },
 lungo: function (e) { var r = m(e, /f\(x, y\) = (.*) se ti .* lungo y = (.*)\? /), y = K.fz(r[2], ['x'])(1e-3); return f2(r[1])(1e-3, y); },
 esiste: function (e) { var f = f2(m(e, /il limite di (.*)$/)[1]), a = giro(f, 1e-2), b = giro(f, 1e-4); return b < 0.02 * a ? 'esiste e vale 0' : 'non esiste'; },
 infinito: function (e) { var f = f2(m(e, /la funzione (.*)$/)[1]), i, lo = Infinity; for (i = 0; i < 720; i++) lo = M.min(lo, f(M.cos(i / 360 * M.PI), M.sin(i / 360 * M.PI))); return lo > 1e-3 ? 'tende a +∞' : lo < -1e-3 ? 'non ha limite' : 'dubbio'; },
 hess: function (e) { var r = m(e, /f\(x, y\) = (.*)\. Quanto vale ∂²f\/(\S+) nel punto \((.*?)\)/), i = r[2] === '∂x²' ? [0, 0] : r[2] === '∂y²' ? [1, 1] : [0, 1]; return sec(f2(r[1]), i[0], i[1], K.punto(r[3])); },
 curva: function (e) { var r = m(e, /\[\[(.*?)\], \[(.*?)\]\]\. .*v = \((.*?)\)\?/), P = K.punto(r[1]), Q = K.punto(r[2]), v = K.punto(r[3]); return K.dot([K.dot(P, v), K.dot(Q, v)], v); },
 svil: function (e) { var r = m(e, /∇f = \((.*?)\) e la Hessiana è \[\[(.*?)\], \[(.*?)\]\]/), g = K.punto(r[1]), P = K.punto(r[2]), Q = K.punto(r[3]); return function (o) { var f = K.fz(o, ['h', 'k']); return [[1, 2], [-1, 1], [0.5, 3], [2, -1]].every(function (z) { return vic(f(z[0], z[1]), K.dot(g, z) + K.dot([K.dot(P, z), K.dot(Q, z)], z) / 2); }); }; },
 comp: function (e) { var r = m(e, /f\(x, y\) = (.*) con u = (.*)\. Qual è il coefficiente di (\S+) /), u = f2(r[2]), q = K.fz(r[1], ['u']), f = function (x, y) { return q(u(x, y)); }, i = r[3] === 'x²' ? [0, 0] : r[3] === 'y²' ? [1, 1] : [0, 1]; return sec(f, i[0], i[1], [0, 0]) / (i[0] === i[1] ? 2 : 1); }
}, 120);
var c = A._core;
K.t('derivate scritte delle superfici', Object.keys(c.F).every(function (k) { var u = c.F[k]; return [[0.7, -0.4], [-1.3, 0.9], [1.6, 1.1]].every(function (p) { var G = gr(u.f, p), g = u.g(p[0], p[1]), h = u.h(p[0], p[1]); return vic(g[0], G[0], 1e-5) && vic(g[1], G[1], 1e-5) && vic(h[0], sec(u.f, 0, 0, p), 1e-4) && vic(h[1], sec(u.f, 0, 1, p), 1e-4) && vic(h[2], sec(u.f, 1, 1, p), 1e-4); }); }));
K.t('strade: chi ha limite e chi no', vic(c.ST.rette.f(1e-3, 2e-6), 0.4) && vic(c.ST.angolo.f(1e-3, 2e-3), 0.4) && giro(c.ST.buona.f, 1e-4) <= 1e-4 && giro(c.ST.cubo.f, 1e-4) <= 2e-4);
K.fine();
