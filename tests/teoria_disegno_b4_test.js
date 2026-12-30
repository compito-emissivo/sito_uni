/* Teoria del Blocco 4 di Disegno: rapporti, angoli e ingombri rifatti da vere proiezioni nello spazio. */
'use strict';
var P = require('./teoria_comune.js').prova('disegno', 'b4'), t = P.t, q = Math.sqrt, R = Math.PI / 180;
function z(a, b, e) { return Math.abs(a - b) < (e || 1e-9); }
/* proiezione ortogonale con raggi di direzione n: coordinate sullo schermo (Z in verticale) dei tre assi */
function assi(p, o, r) { var n = [q(1 - p * p), q(1 - o * o), q(1 - r * r)], h = Math.hypot(n[0], n[1]), a = [-n[1] / h, n[0] / h, 0], b = [-n[2] * n[0] / h, -n[2] * n[1] / h, h]; return [0, 1, 2].map(function (i) { return [a[i], b[i]]; }); }
function ang(u, v) { return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(u[0], u[1]) / Math.hypot(v[0], v[1])) / R; }
(function () {
 var i = assi(q(2 / 3), q(2 / 3), q(2 / 3)), k = q(2 / 2.25), d = assi(k, k / 2, k), m = q(2 / 149), w = assi(7 * m, 6 * m, 8 * m);
 t('d4-3: isometrica, 120 gradi e X a 30', z(ang(i[0], i[1]), 120, 1e-6) && z(ang(i[0], i[2]), 120, 1e-6));
 t('d4-4: dimetrica, 97°10′ e 131°25′', z(ang(d[0], d[2]), 97 + 11 / 60, 0.02) && z(ang(d[1], d[2]), 131 + 25 / 60, 0.02) && z(ang(d[0], d[1]), 131 + 25 / 60, 0.02));
 t('d4-4: trimetrica 7 : 6 : 8, 114°46′, 106°59′, 138°15′', z(ang(w[1], w[2]), 114 + 46 / 60, 0.03) && z(ang(w[0], w[2]), 106 + 59 / 60, 0.03) && z(ang(w[0], w[1]), 138.25, 0.03));
 t('d4-2: la formula degli angoli delle slide', [d, w].every(function (A) { var c = A.map(function (u) { return 1 / Math.tan(Math.asin(Math.hypot(u[0], u[1]))); }); return z(Math.acos(-c[1] * c[2]) / R, ang(A[1], A[2]), 1e-6); }));
 P.scritto('d4-2', '√(2/2,25) = 0,943', k); P.scritto('d4-4', '√(2/149) = 0,1159', m); P.scritto('d4-4', '7 · 0,1159 = 0,811', 7 * m); P.scritto('d4-4', '6 · 0,1159 = 0,695', 6 * m); P.scritto('d4-4', '8 · 0,1159 = 0,927', 8 * m);
 t('d4-5: asse maggiore uguale al diametro vero', z(q(2 / 3) * q(3 / 2), 1));
})();
function iso(v) { return [(v[1] - v[0]) * q(3) / 2, v[2] - (v[0] + v[1]) / 2]; }
function ing(a, b, c, f) { var X = [], Y = []; [0, a].forEach(function (x) { [0, b].forEach(function (y) { [0, c].forEach(function (k) { var p = f([x, y, k]); X.push(p[0]); Y.push(p[1]); }); }); }); return [Math.max.apply(0, X) - Math.min.apply(0, X), Math.max.apply(0, Y) - Math.min.apply(0, Y)]; }
(function () {
 var a = ing(45, 35, 25, iso), l = ing(55, 35, 45, iso), A = iso([15, 35, 25]), B = iso([45, 35, 10]), S = iso([45, 35, 40]);
 P.scritto('d4-3', '(45 + 35) · 0,866 = 69,3', a[0]); P.scritto('d4-3', '(45 + 35)/2 + 25 = 65', a[1]);
 P.scritto('d4-3', '√(30² + 15² + 30 · 15) = 39,7', Math.hypot(A[0] - B[0], A[1] - B[1])); t('d4-3: in salita 26 mm', z(Math.hypot(A[0] - S[0], A[1] - S[1]), 26, 0.05));
 P.scritto('d4-8', '(55 + 35) · 0,866 = 77,9', l[0]); P.scritto('d4-8', '(55 + 35)/2 + 45 = 90', l[1]);
 var d = ing(70, 50, 40, function (v) { return [-v[0] * Math.cos(7 * R) + v[1] / 2 * Math.cos(42 * R), v[2] - v[0] * Math.sin(7 * R) - v[1] / 2 * Math.sin(42 * R)]; }); P.scritto('d4-4', '70 · cos 7° + 25 · cos 42° = 88,1', d[0]); P.scritto('d4-4', '70 · sen 7° + 25 · sen 42° + 40 = 65,3', d[1]);
 var c = ing(50, 60, 35, function (v) { return [v[0] + v[1] / 2 * q(0.5), v[2] + v[1] / 2 * q(0.5)]; }); P.scritto('d4-6', '50 + 21,2 = 71,2', c[0]); P.scritto('d4-6', '35 + 21,2 = 56,2', c[1]);
 var m = ing(30, 50, 36, function (v) { return [-v[0] * Math.cos(30 * R) + v[1] / 2, v[2] * 2 / 3 - v[0] / 2 - v[1] * Math.sin(60 * R)]; }); P.scritto('d4-7', '30 · 0,866 + 50 · 0,5 = 51', m[0]); P.scritto('d4-7', '30 · 0,5 + 50 · 0,866 + 24 = 82,3', m[1]);
})();
/* ellisse vera e ovale ⌀70 */
(function () {
 var M = 0, m = 99, k; for (k = 0; k < 36000; k++) { var a = k * Math.PI / 18000, p = iso([35 * Math.cos(a), 35 * Math.sin(a), 0]), h = 2 * Math.hypot(p[0], p[1]); M = Math.max(M, h); m = Math.min(m, h); }
 P.scritto('d4-5', '70 · √(3/2) = 85,7', M); P.scritto('d4-5', '70 · √(1/2) = 49,5', m);
 var A = [0, 35], S = [-35 * q(3), 0], B = [0, -35], u = [(S[0] + B[0]) / 2, (S[1] + B[1]) / 2], RG = Math.hypot(A[0] - u[0], A[1] - u[1]), s = A[1] / (A[1] - u[1]), C = u[0] * s, r = Math.hypot(C - u[0], u[1]);
 P.scritto('d4-5', '70 · 0,866 = 60,6', RG); P.scritto('d4-5', '60,6/3 = 20,2', r); P.scritto('d4-5', '2 · (20,2 + 20,2) = 80,8', 2 * (r - C));
 t('d4-5: la linea dal vertice al punto medio è perpendicolare al lato', z((A[0] - u[0]) * (S[0] - B[0]) + (A[1] - u[1]) * (S[1] - B[1]), 0));
})();
P.fine();
