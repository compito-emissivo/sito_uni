/* Laboratori di Analisi II, blocco 6: ogni domanda si ricalcola rileggendo il testo, con lavori numerici. */
'use strict';
var K = require('./conti_analisi_ii.js'), m = K.m, M = Math, S = M.sin, C = M.cos, PI = M.PI, vic = K.vic, XY = ['x', 'y'], XYZ = ['x', 'y', 'z'];
function pt(s) { return s.split(', ').map(function (z) { return K.num(z); }); }
function campo(s, v) { var L = s.split(', ').map(function (z) { return K.fz(z, v || XY); }); return function () { var a = arguments; return L.map(function (f) { return f.apply(null, a); }); }; }
/* cammino storto fra due punti: se il campo ha un potenziale non conta */
function storto(P, Q, k) { return function (t) { return P.map(function (p, i) { return p + (Q[i] - p) * t + (k || 0.7) * (i + 1) * S(PI * t) * (i % 2 ? 1 : -1); }); }; }
function seg(P, Q) { return function (t) { return P.map(function (p, i) { return p + (Q[i] - p) * t; }); }; }
function lv(P, F) { return K.lav(P, F, 0, 1, 60); }
function rot(F, p) { return K.der(function (x, y) { return F(x, y)[1]; }, 0, p) - K.der(function (x, y) { return F(x, y)[0]; }, 1, p); }
function gr(f) { return function (x, y) { return [K.der(f, 0, [x, y]), K.der(f, 1, [x, y])]; }; }
var QQ = [[0.4, 0.7], [-1.1, 0.3], [0.9, -1.4]];
function ug(F, G) { return QQ.every(function (p) { var a = F(p[0], p[1]), b = G(p[0], p[1]); return M.abs(a[0] - b[0]) + M.abs(a[1] - b[1]) < 1e-5; }); }
function ell(a, b, n, h) { return function (t) { return [(h || 0) + a * C(2 * PI * n * t), b * S(2 * PI * n * t)]; }; }
function vort(x, y) { var q = x * x + y * y; return [-y / q, x / q]; }
var A = K.corri(6, {
 potenziale: function (e) { var r = m(e, /V = (.*)\. Quanto vale il lavoro di F da \((.*?)\) a \((.*?)\)\?/); return lv(storto(pt(r[2]), pt(r[3])), gr(K.fz(r[1], XY))); },
 campo: function (e) { var f = gr(K.fz(m(e, /potenziale V = (.*)\?/)[1], XY)); return function (o) { return ug(campo(o.slice(1, -1)), f); }; },
 somma: function (e) { var r = m(e, /da A a B è (.*?), da C a B è (.*?)\. Quanto/), V = { A: 0 }; V.B = K.num(r[1]); V.C = V.B - K.num(r[2]); return V.C; },
 duestrade: function (e) { var r = m(e, /F = \((.*?)\)\. Vai da \(0, 0\) a \((\d), (\d)\)/), F = campo(r[1]), O = [0, 0], P = [+r[2], +r[3]], a = [P[0], 0], b = [0, P[1]]; return lv(seg(O, a), F) + lv(seg(a, P), F) - lv(seg(O, b), F) - lv(seg(b, P), F); },
 parametro: function (e) { var r = m(e, /F = \((.*), (kx².*)\) ha/), f = function (k) { return rot(campo(r[1] + ', ' + r[2].replace('kx²', '0x² + (' + k + ')x²')), [1.3, 0.6]); }, a = f(0), b = f(1); return -a / (b - a); },
 quale: function () { return function (o) { var F = campo(o.slice(1, -1)); return QQ.every(function (p) { return M.abs(rot(F, p)) < 1e-5; }); }; },
 trova: function (e) { var F = campo(m(e, /di F = \((.*)\)\?/)[1]); return function (o) { return ug(gr(K.fz(o, XY)), F); }; },
 valore: function (e) { var r = m(e, /di F = \((.*)\) con V\(0, 0\) = 0\. Quanto vale V\((.*?)\)\?/); return lv(storto([0, 0], pt(r[2])), campo(r[1])); },
 tre: function (e) { var r = m(e, /di F = \((.*)\) dall’origine a \((.*?)\)\?/); return lv(storto([0, 0, 0], pt(r[2])), campo(r[1], XYZ)); },
 giri: function (e) { var r = m(e, /k = (\S+)\. .*\(x − (\d)\)² \+ y² = (\d+), percorsa (\d) volt\S+ in senso (\S+), è/), k = K.num(r[1]), R = M.sqrt(+r[3]), P = ell(R, R, +r[4] * (r[5] === 'orario' ? -1 : 1), +r[2]); return K.lav(P, function (x, y) { return vort(x, y).map(function (z) { return k * z; }); }, 0, 1, 600) / PI; },
 dominio: function (e) { var D = m(e, /D = (.*)\. Puoi/)[1]; return /corona|piano senza un punto|senza l’asse/.test(D) ? 'No, il teorema non lo garantisce' : 'Sì, il potenziale esiste sempre'; },
 arco: function (e) { var r = m(e, /Vai da \((.*?)\) a \((.*?)\) girando intorno all’origine in senso (orario|antiorario)(.*?)\. Il/), P = pt(r[1]), Q = pt(r[2]), s = r[3] === 'orario' ? -1 : 1, a = M.atan2(P[1], P[0]), b = M.atan2(Q[1], Q[0]), p = K.nor(P), q = K.nor(Q); while (s * (b - a) < 1e-9) b += s * 2 * PI; while (s * (b - a) > 2 * PI) b -= s * 2 * PI; if (/in più/.test(r[4])) b += s * 2 * PI; return K.lav(function (t) { var u = a + (b - a) * t, z = p + (q - p) * t; return [z * C(u), z * S(u)]; }, vort, 0, 1, 200) / PI; },
 separa: function (e) { var r = m(e, /F = \((.*)\) lungo x² \+ y² = (\d+)/), R = M.sqrt(+r[2]); return K.lav(ell(R, R, 1), campo(r[1]), 0, 1, 200) / PI; },
 cambia: function (e) { var r = m(e, /dà lavoro (\S+)\. .*x²\/(\d+) \+ y²\/(\d+) = 1, percorsa (\d) volt\S+ in senso (\S+)\?/), w = K.num(r[1]); return K.lav(ell(M.sqrt(+r[2]), M.sqrt(+r[3]), +r[4] * (r[5] === 'orario' ? -1 : 1)), function (x, y) { return vort(x, y).map(function (z) { return w * z / 2 / PI; }); }, 0, 1, 400); }
}, 25);
var c = A._core, G = Object.keys;
K.t('potenziali e campi dichiarati si corrispondono', G(c.PO).every(function (k) { return ug(gr(c.PO[k].V), c.PO[k].F) && ug(campo(c.PO[k].s.slice(1, -1).replace(/2 cos x cos y/, '2·cos(x)·cos(y)').replace(/2 sen x sen y/, '2·sen(x)·sen(y)')), c.PO[k].F); }));
K.t('strade: stessi estremi, giro chiuso', G(c.ST).every(function (k) { var a = c.ST[k].P(0), b = c.ST[k].P(1), q = k === 'giro' ? [-2, -1] : [2, 1]; return vic(a[0], -2) && vic(a[1], -1) && vic(b[0], q[0]) && vic(b[1], q[1]); }));
K.t('lavoro = differenza di V, su ogni strada e in ogni punto', G(c.PO).every(function (v) { return G(c.ST).every(function (s) { return [0.23, 0.6, 1].every(function (u) { var z = c.mappa({ v: v, c: s }, u); return M.abs(z.L - z.dV) < 1e-6 && M.abs(z.L - K.lav(c.ST[s].P, c.PO[v].F, 0, u, 80)) < 1e-6; }); }); }));
K.t('le strade restano nella figura', G(c.ST).every(function (s) { for (var i = 0; i <= 50; i++) { var p = c.ST[s].P(i / 50); if (M.abs(p[0]) > 3 || M.abs(p[1]) > 2.6) return false; } return true; }));
K.t('due spezzate: differenza = integrale del rotore, V dove esiste', G(c.CO).every(function (k) { var o = c.CO[k]; return [[1.5, 1.2], [-1.3, 0.8], [-2, -1.6], [0.7, -1]].every(function (p) { var d = c.due({ f: k, x: p[0], y: p[1] }); return M.abs(d.d - d.R) < 1e-8 && vic(o.r(p[0], p[1]), rot(o.F, p), 1e-5) && vic(d.L1, lv(seg([0, 0], [p[0], 0]), o.F) + lv(seg([p[0], 0], p), o.F)) && (!o.V || vic(d.L1, o.V(p[0], p[1])) && ug(gr(o.V), o.F) && vic(K.fz(o.s, XY)(p[0], p[1]), o.V(p[0], p[1]))); }); }) && M.abs(c.due({ f: 'mis', x: 2, y: 1.3 }).d) < 1e-9);
K.t('campi con il buco: rotore zero', G(c.BU).every(function (k) { return QQ.every(function (p) { return M.abs(rot(c.BU[k].F, p)) < 1e-6; }); }));
K.t('circuiti: valore esatto = integrale numerico', G(c.BU).every(function (k) { return [[0, 1, 1, '1'], [0.5, 1.3, 2, '2'], [2, 0.7, 1, '1'], [1.4, 1.9, 3, '1'], [2, 1.7, 2, '2']].every(function (q) { var p = { f: k, x: q[0], r: q[1], n: q[2], v: q[3] }, P = c.cerchio(p); return [0.37, 1].every(function (u) { return M.abs(c.buco(p, u).L - K.lav(P, c.BU[k].F, 0, u, 900)) < 1e-4; }) && M.abs(c.buco(p, 1).L - (q[1] > q[0] ? 2 * PI * q[2] * (q[3] === '2' ? -1 : 1) * c.BU[k].g : 0)) < 1e-9; }); }));
K.fine();
