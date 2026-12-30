/* Test dei laboratori del Blocco 12 (isometrie): si applicano davvero le mosse ai vettori e si guarda che cosa resta fermo. */
var K = require('./conti_algebra2.js'), m = K.m, n = K.num, G = Math.PI / 180, J = [[1, 0], [0, 1]];
function orto(M) { return K.ug(K.mul(K.tr(M), M), K.id(M.length), 1e-9); }
function specchio(g) { var u = [Math.cos(g * G), Math.sin(g * G)]; return function (v) { return K.piu(u.map(function (x) { return 2 * x * K.dot(u, v); }), v, -1); }; }
function rotaDi(M, u) { return Math.acos(Math.max(-1, Math.min(1, K.dot(K.mv(M, u), u) / K.dot(u, u)))); }
/* asse: somma delle potenze, che proietta sui vettori fissi */
function asse(M) { var S = K.id(3).map(function (r) { return r.map(function () { return 0; }); }), P = K.id(3), N = 20000, i; for (i = 0; i < N; i++) { S = K.piu(S, P, 1 / N); P = K.mul(P, M); } var c = K.tr(S); return c.sort(function (a, b) { return K.dot(b, b) - K.dot(a, a); })[0]; }
function perp(u) { var w = Math.abs(u[0]) > 0.1 ? [u[1], -u[0], 0] : [0, u[2], -u[1]]; return w; }
function affine(s) { var r = s.match(/T\(x, y\) = \((.*?), (.*?)\)/), c = [K.coef(r[1], ['x', 'y', '']), K.coef(r[2], ['x', 'y', ''])]; return { a: c.map(function (z) { return z.slice(0, 2); }), b: c.map(function (z) { return z[2]; }) }; }
K.corri(12, {
 conserva: function (e) { var r = m(e, /‖x‖ = (\d+) e ‖y‖ = (\d+)/), f = specchio(17); var a = f([+r[1], 0]), b = f([0, +r[2]]), d = K.piu(a, b, /−/.test(m(e, /‖α.*/)[0]) ? -1 : 1); return Math.hypot(d[0], d[1]); },
 tipo2: function (e) { var M = K.matr(e.testo)[0]; if (!orto(M)) throw new Error('non è un\'isometria'); return function (o) { if (/riflessione/.test(o)) { var v = K.vett(o)[0]; return K.det(M) < 0 && K.ug(K.mv(M, v), v, 1e-9); } return K.det(M) > 0 && Math.abs(n(o.split(' = ')[1]) - M[0][0]) < 1e-9; }; },
 duerif: function (e) { var r = m(e, /inclinata di (\d+)°.*inclinata di (\d+)°/), v = specchio(+r[2])(specchio(+r[1])([1, 0])), a = Math.atan2(v[1], v[0]) / G; return a < 0 ? a + 360 : a; },
 asse2: function (e) { var c = +m(e, /cos (\d+)°/)[1] * G, M = [[Math.cos(c), Math.sin(c)], [Math.sin(c), -Math.cos(c)]]; for (var g = 0; g < 180; g++) { var u = [Math.cos(g * G), Math.sin(g * G)]; if (K.ug(K.mv(M, u), u, 1e-9)) return g; } },
 quale: function () { return function (o) { return orto(K.matr(o)[0]); }; },
 kort: function (e) { return orto(K.matr(e.testo.replace(/k(?=[,\]])/, String(e.atteso).replace('-', '−')))[0]) ? e.atteso : NaN; },
 invort: function (e) { var M = K.matr(e.testo)[0], r = m(e, /riga (\d), colonna (\d)/); return K.risolvi(M, K.id(3)[r[2] - 1])[r[1] - 1]; },
 unitaria: function () { return function (o) { var M = K.matC(o); return [0, 1].every(function (i) { return [0, 1].every(function (j) { var s = [0, 0]; [0, 1].forEach(function (k) { s = K.piu(s, K.cmul(M[k][i], [M[k][j][0], -M[k][j][1]])); }); return K.ug(s, [i === j ? 1 : 0, 0], 1e-9); }); }); }; },
 angtr: function (e) { var t = n(m(e, /traccia (\S+)\. /)[1]), d = /determinante −1/.test(e.testo) ? -1 : 1; for (var g = 0; g <= 180; g++) if (Math.abs(d + 2 * Math.cos(g * G) - t) < 1e-9) return g; },
 asse3: function (e) { var M = K.matr(e.testo)[0]; if (!orto(M) || K.det(M) < 0) throw new Error('non è una rotazione'); return function (o) { var v = K.vett(o)[0]; return K.ug(K.mv(M, v), v, 1e-9); }; },
 cosrot: function (e) { var M = K.matr(e.testo)[0]; if (!orto(M) || K.det(M) < 0) throw new Error('non è una rotazione'); return Math.cos(rotaDi(M, perp(asse(M)))); },
 tipo3: function (e) { var M = K.matr(e.testo)[0]; return function (o) { var r = o.match(/([xyz])(?: = 0)?$/), i = r ? 'xyz'.indexOf(r[1]) : 0, u = K.id(3)[i], w = K.id(3)[(i + 1) % 3], a = K.mv(M, u), b = K.mv(M, w); if (/origine/.test(o)) return K.ug(M, K.id(3).map(function (z) { return z.map(function (x) { return -x; }); })); if (/riflessione/.test(o)) return K.dot(a, u) === -1 && K.ug(b, w); return K.ug(a, u) && Math.round(Math.acos(K.dot(b, w)) / G) === (/180/.test(o) ? 180 : 90); }; },
 rifl3: function (e) { var v = K.vett(e.testo)[0], p = K.coef(m(e, /piano (.*) = 0/)[1], ['x', 'y', 'z']), k = K.zeroAff(function (t) { return K.dot(K.piu(v, p, t), p); }); return K.piu(v, p, 2 * k)[['prima', 'seconda', 'terza'].indexOf(m(e, /la (\S+) coordinata/)[1])]; },
 centro: function (e) { var T = affine(e.testo); return K.risolvi(K.piu(J, T.a, -1), T.b)[/seconda/.test(e.testo) ? 1 : 0]; },
 tipoaff: function (e) { var T = affine(e.testo), M = K.piu(J, T.a, -1), r = K.rango(M), fissi = r === K.rango(M.map(function (z, i) { return z.concat(T.b[i]); })); if (!orto(T.a)) throw new Error('non è un\'isometria'); return !r ? 'traslazione' : K.det(T.a) < 0 ? (fissi ? 'riflessione rispetto a una retta' : 'riflessione con scivolamento, senza punti fissi') : 'rotazione attorno a un punto'; },
 bspecchio: function (e) { var r = m(e, /piano (.*) = (\S+)\. .*la (\S+) coordinata/), p = K.coef(r[1], ['x', 'y', 'z']), k = K.zeroAff(function (t) { return t * K.dot(p, p) - n(r[2]); }); return 2 * k * p[['prima', 'seconda', 'terza'].indexOf(r[3])]; }
});
K.fine();
