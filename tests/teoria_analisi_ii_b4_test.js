/* Teoria di Analisi II, blocco 4: matrici, divergenze, rotori, laplaciani e cambi di coordinate ricalcolati con derivate numeriche. */
'use strict';
var K = require('./conti_analisi_ii.js'), P = K.teoria(4), t = P.t, M = Math, S = M.sin, C = M.cos, PI = M.PI, R2 = M.SQRT2, R3 = M.sqrt(3);
function c(a, b, e) { return M.abs(a - b) < (e || 1e-4); }
function cc(a, b, e) { return a.length === b.length && a.every(function (v, i) { return c(v, b[i], e); }); }
function jac(F, p) { return F(p).map(function (_, i) { return p.map(function (_, j) { return K.der(function () { return F([].slice.call(arguments))[i]; }, j, p); }); }); }
function pia(m) { return [].concat.apply([], m); }
function det(m) { return m[0][0] * m[1][1] - m[0][1] * m[1][0]; }
function div(F, p) { return jac(F, p).reduce(function (s, r, i) { return s + r[i]; }, 0); }
function rot(F, p) { var j = jac(F, p); return p.length === 2 ? j[1][0] - j[0][1] : [j[2][1] - j[1][2], j[0][2] - j[2][0], j[1][0] - j[0][1]]; }
function gra(f) { return function (p) { return p.map(function (_, i) { return K.der(function () { return f([].slice.call(arguments)); }, i, p); }); }; }
function lap(f, p) { return div(gra(f), p); }
function sf(r, f, u) { return [r * S(f) * C(u), r * S(f) * S(u), r * C(f)]; }
var A = [0.7, -1.2], B = [0.7, -1.2, 0.9], q = function (p) { return [p[0] * p[0] - p[1] * p[1], 2 * p[0] * p[1]]; };
t('v4a-1: matrice e stima', cc(pia(jac(q, [1, 0.5])), [2, -1, 1, 2]) && c(det(jac(q, [1, 0.5])), 5) && cc(q([1.1, 0.6]), [0.85, 1.32]) && cc(q([1, 0.5]), [0.75, 1]));
t('v4a-1: superficie e prove', cc(pia(jac(function (p) { return [p[0], p[1], p[0] * p[1]]; }, [2, 3])), [1, 0, 0, 1, 3, 2]) && cc(pia(jac(function (p) { return [3 * p[0] + p[1], p[0] - 2 * p[1]]; }, A)), [3, 1, 1, -2]));
t('v4a-2: composta', cc(gra(function (p) { return M.pow(p[0] * p[1], 2) + 3 * (p[0] + p[1]); })([2, 1]), [7, 11]));
(function () { var F = function (p) { return [p[0] + M.pow(p[1], 3), M.pow(p[0], 3) - p[1]]; }, j = jac(F, [1, 1]), G = [[0.1, 0.3], [0.3, -0.1]]; t('v4a-2: inversa', cc(F([1, 1]), [2, 0]) && [0, 1].every(function (i) { return [0, 1].every(function (k) { return c(G[i][0] * j[0][k] + G[i][1] * j[1][k], i === k ? 1 : 0); }); })); })();
t('v4a-2: funzione di x² + y²', cc(gra(function (p) { return S(p[0] * p[0] + p[1] * p[1]); })(A), [2 * A[0] * C(1.93), 2 * A[1] * C(1.93)]));
t('v4b-1: tre campi', c(div(function (p) { return p; }, A), 2) && c(div(function (p) { return [-p[1], p[0]]; }, A), 0) && c(div(function (p) { return [p[0] * p[0], -2 * p[0] * p[1]]; }, A), 0) && c(div(function (p) { return [p[0] * p[1], p[1] * p[2], p[2] * p[0]]; }, B), B[0] + B[1] + B[2]));
var inv = function (p) { var r = M.pow(K.nor(p), 3); return p.map(function (x) { return x / r; }); };
t('v4b-1: P/|P|³ ha divergenza nulla', c(div(inv, B), 0));
/* sfera piena di raggio 1, densità costante 1, G = 1: dentro F = −(4/3)πP, fuori −MP/|P|³ */
(function () { var m = 4 * PI / 3, F = function (p) { return K.nor(p) < 1 ? p.map(function (x) { return -m * x; }) : inv(p).map(function (x) { return -m * x; }); }, Vp = function (p) { var r = K.nor(p); return r < 1 ? m * r * r / 2 - 1.5 * m : -m / r; }; t('v4b-1: div F = −4πGρ e ΔV = 4πGρ con F = −∇V', c(div(F, [0.2, 0.3, -0.1]), -4 * PI) && c(lap(Vp, [0.2, 0.3, -0.1]), 4 * PI, 1e-3) && c(div(F, [1.2, 0.3, -1]), 0) && cc(gra(Vp)([0.2, 0.3, -0.1]), F([0.2, 0.3, -0.1]).map(function (x) { return -x; })) && c(F([0.9999999, 0, 0])[0], F([1.0000001, 0, 0])[0]) && c(Vp([0.9999999, 0, 0]), Vp([1.0000001, 0, 0]))); })();
(function () { var F = function (p) { return [p[0] * p[1], S(p[0]) + p[1]]; }, a = 0.7, R = function (p) { return [C(a) * p[0] - S(a) * p[1], S(a) * p[0] + C(a) * p[1]]; }, Q = function (p) { return [C(a) * p[0] + S(a) * p[1], -S(a) * p[0] + C(a) * p[1]]; }; t('v4b-1: assi ruotati, stessa divergenza', c(div(function (z) { return Q(F(R(z))); }, Q(A)), div(F, A))); })();
t('v4b-2: rotori nel piano', c(rot(function (p) { return [p[1], 0]; }, A), -1) && c(rot(function (p) { return [-p[1], p[0]]; }, A), 2) && c(rot(function (p) { return [-3 * p[1], 3 * p[0]]; }, A), 6) && c(rot(function (p) { var r = p[0] * p[0] + p[1] * p[1]; return [-p[1] / r, p[0] / r]; }, A), 0));
t('v4b-2: rotore nello spazio', cc(rot(function (p) { return [p[0] * p[2], p[0] * p[0] * p[1], p[1] * p[2] * p[2]]; }, [1, 2, 3]), [9, 1, 4]) && c(div(function (p) { return p; }, B), 3) && K.nor(rot(function (p) { return p; }, B)) < 1e-6);
t('v4b-2: gradienti', cc(gra(function (p) { return p[0] * p[0] * p[1] + p[1] * p[1] / 2; })(A), [2 * A[0] * A[1], A[0] * A[0] + A[1]]) && c(rot(function (p) { return [p[0] * p[1], p[0] * p[0]]; }, A), A[0]));
function media(f, r, p) { var s = 0, i; for (i = 0; i < 720; i++) s += f([p[0] + r * C(i * PI / 360), p[1] + r * S(i * PI / 360)]); return s / 720; }
t('v4b-3: laplaciani', c(lap(function (p) { return p[0] * p[0] + p[1] * p[1]; }, A), 4) && c(lap(function (p) { return p[0] * p[0] - p[1] * p[1]; }, A), 0) && c(lap(function (p) { return M.exp(p[0]) * S(p[1]); }, A), 0) && c(lap(function (p) { return p[0] * p[0] * p[1]; }, A), 2 * A[1]) && c(lap(function (p) { return M.pow(p[0], 3) - 3 * p[0] * p[1] * p[1]; }, A), 0) && c(lap(function (p) { return p[0] * p[1]; }, A), 0));
(function () { var f = function (p) { return M.exp(p[0]) * p[1] * p[1]; }, r = 0.02; t('v4b-3: media sul cerchio', c((media(f, r, A) - f(A)) / r / r, lap(f, A) / 4, 1e-3) && c(media(function (p) { return p[0] * p[0] + 3 * p[1] * p[1]; }, 0.7, [0, 0]), 2 * 0.49)); })();
(function () { var f = function (p) { return p[0] * p[0] + 3 * p[1] * p[1] - 2 * p[2] * p[2] * p[2]; }, r = 0.05, s = K.quad2(function (a, b) { var z = sf(r, a, b); return f([B[0] + z[0], B[1] + z[1], B[2] + z[2]]) * S(a); }, 0, PI, 0, 2 * PI, 12) / 4 / PI; t('v4b-3: media sulla sfera, fattore 1/6', c((s - f(B)) / r / r, lap(f, B) / 6, 1e-3)); })();
var po = function (p) { return [p[0] * C(p[1]), p[0] * S(p[1])]; };
t('v4c-1: matrice e determinante', cc(pia(jac(po, [1.3, 0.7])), [C(0.7), -1.3 * S(0.7), S(0.7), 1.3 * C(0.7)]) && c(det(jac(po, [1.3, 0.7])), 1.3));
(function () { var f = function (p) { return p[0] * p[1] + M.pow(p[0], 3); }, h = function (p) { return f(po(p)); }, r = 1.3, a = 0.7, g = gra(f)(po([r, a])), d = gra(h)([r, a]); t('v4c-1: gradiente', c(g[0] * C(a) + g[1] * S(a), d[0]) && c(-g[0] * S(a) + g[1] * C(a), d[1] / r) && c(K.nor(gra(function (p) { return p[0] * p[1]; })(po([r, a]))), r)); })();
(function () { var a = function (r, u) { return r * r * C(u); }, b = function (r, u) { return r * S(2 * u); }, F = function (p) { var r = K.nor(p), u = M.atan2(p[1], p[0]); return [a(r, u) * C(u) - b(r, u) * S(u), a(r, u) * S(u) + b(r, u) * C(u)]; }, r = 1.3, u = 0.7; t('v4c-1: divergenza', c(div(F, po([r, u])), K.der(function (z) { return z * a(z, u); }, 0, [r]) / r + K.der(function (z) { return b(r, z); }, 0, [u]) / r)); })();
t('v4c-1: log ρ armonica, x² − y²', c(lap(function (p) { return M.log(K.nor(p)); }, A), 0) && c(1.3 * 1.3 * C(1.4), po([1.3, 0.7])[0] * po([1.3, 0.7])[0] - po([1.3, 0.7])[1] * po([1.3, 0.7])[1]));
t('v4c-2: andata e ritorno', cc(sf(2 * R2, 3 * PI / 4, PI / 3), [1, R3, -2]) && cc(sf(3, PI / 4, 1).slice(2), [M.hypot(sf(3, PI / 4, 1)[0], sf(3, PI / 4, 1)[1])]));
(function () { var p = [1.4, 0.8, 0.5], j = jac(function (z) { return sf(z[0], z[1], z[2]); }, p), k = [0, 1, 2].map(function (i) { return j.map(function (r) { return r[i]; }); }), L = [1, p[0], p[0] * S(p[1])], f = function (z) { return z[0] * z[0] * z[1] + S(z[2]) * z[1]; }, h = function (z) { return f(sf(z[0], z[1], z[2])); }, g = gra(f)(sf(p[0], p[1], p[2])), d = gra(h)(p);
 t('v4c-2: strade, ortogonalità e gradiente', cc(k.map(K.nor), L) && c(K.dot(k[0], k[1]), 0) && c(K.dot(k[0], k[2]), 0) && c(K.dot(k[1], k[2]), 0) && k.every(function (v, i) { return c(K.dot(g, v) / L[i], d[i] / L[i]); }));
 var hh = function (i, u) { return function (z) { return K.der(function () { return h([].slice.call(arguments)); }, i, z) * u(z); }; }, un = function () { return 1; }, D = function (F, i) { return K.der(function () { return F([].slice.call(arguments)); }, i, p); }, r = p[0], s = S(p[1]);
 t('v4c-2: laplaciano completo', c(D(hh(0, function (z) { return z[0] * z[0]; }), 0) / r / r + D(hh(1, function (z) { return S(z[1]); }), 1) / r / r / s + D(hh(2, un), 2) / r / r / s / s, lap(f, sf(p[0], p[1], p[2])), 1e-3)); })();
t('v4c-2: 1/ρ, ρ² e z', c(lap(function (p) { return 1 / K.nor(p); }, B), 0) && c(lap(function (p) { return 1 / K.nor(p); }, A), 1 / M.pow(K.nor(A), 3)) && c(lap(function (p) { return K.dot(p, p); }, B), 6) && c(lap(function (p) { return p[2]; }, B), 0));
P.fine();
