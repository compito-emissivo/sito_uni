/* Laboratori di Analisi II, blocco 7: ogni domanda si ricalcola rileggendo il testo, con integrali di superficie e lavori numerici. */
'use strict';
var K = require('./conti_analisi_ii.js'), m = K.m, M = Math, S = M.sin, C = M.cos, PI = M.PI, G = 2 * PI, n = K.num, XYZ = ['x', 'y', 'z'];
function c(a, b, e) { return M.abs(a - b) < (e || 1e-6); }
function cr(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function N(Q, a, b) { return cr(K.vel(function (s) { return Q(s, b); }, a), K.vel(function (s) { return Q(a, s); }, b)); }
function sup(f, Q, a, b, g, h, k) { return K.quad2(function (p, q) { return f.apply(null, Q(p, q)) * K.nor(N(Q, p, q)); }, a, b, g, h, k || 8); }
function flu(F, Q, a, b, g, h, k) { return K.quad2(function (p, q) { return K.dot(F.apply(null, Q(p, q)), N(Q, p, q)); }, a, b, g, h, k || 8); }
function rot(F) { return function (x, y, z) { var p = [x, y, z]; function d(i, j) { return K.der(function () { return F.apply(null, arguments)[i]; }, j, p); } return [d(2, 1) - d(1, 2), d(0, 2) - d(2, 0), d(1, 0) - d(0, 1)]; }; }
function vt(s) { return s.split(', ').map(n); }
function cam(s, v) { var L = s.split(', ').map(function (z) { return K.fz(z, v || XYZ); }); return function () { var a = arguments; return L.map(function (f) { return f.apply(null, a); }); }; }
function sf(r, k) { return function (a, b) { return [r * S(a) * C(b), r * S(a) * S(b), (k || 0) + r * C(a)]; }; }
function ci(r) { return function (u, z) { return [r * C(u), r * S(u), z]; }; }
function gf(g) { return function (x, y) { return [x, y, g(x, y)]; }; }
function uno() { return 1; }
function lati(V, F) { return V.reduce(function (s, p, i) { var q = V[(i + 1) % V.length]; return s + K.lav(function (u) { return p.map(function (a, k) { return a + (q[k] - a) * u; }); }, F, 0, 1, 4); }, 0); }
function sor(k, P) { return function (x, y, z) { var d = [x - P[0], y - P[1], z - P[2]], r = K.nor(d); return d.map(function (s) { return k * s / r / r / r; }); }; }
var A = K.corri(7, {
 normale: function (e) { var r = m(e, /Φ\(t, u\) = \(t, u, (.*)\)\. Quanto vale v_t × v_u nel punto con t = (.*), u = (.*)\?/), h = K.fz(r[1], ['t', 'u']), w = N(gf(h), n(r[2]), n(r[3])); return function (o) { return vt(o.slice(1, -1)).every(function (z, i) { return c(z, w[i], 1e-5); }); }; },
 implicita: function (e) { var r = m(e, /La superficie (.*) = (\d+) passa per \((.*?)\)\. .*scritto (.*) \+ kz/), f = K.fz(r[1], XYZ), P = vt(r[3]), g = [0, 1, 2].map(function (i) { return K.der(f, i, P); }), l = K.fz(r[4], ['x', 'y']), q = g[0] / l(1, 0); if (!c(f.apply(null, P), +r[2]) || !c(g[1] / q, l(0, 1), 1e-5) || !c(K.dot(g, P) / q, +r[2], 1e-4)) throw new Error('piano'); return g[2] / q; },
 areapiano: function (e) { var r = m(e, /z = (.*) sopra il rettangolo 0 ≤ x ≤ (\d), 0 ≤ y ≤ (\d)/); return sup(uno, gf(K.fz(r[1], ['x', 'y'])), 0, +r[2], 0, +r[3], 2); },
 conorot: function (e) { var r = m(e, /y = \((\d+)\/(\d+)\)x, 0 ≤ x ≤ (\d+)/), k = r[1] / r[2]; return sup(uno, function (x, a) { return [x, k * x * C(a), k * x * S(a)]; }, 0, +r[3], 0, G) / PI; },
 zona: function (e) { var r = m(e, /raggio (\d) .*con (.*) ≤ z ≤ (.*)\. La sua/), R = +r[1]; return sup(uno, sf(R), M.acos(n(r[3]) / R), M.acos(n(r[2]) / R), 0, G) / PI; },
 media: function (e) { var r = m(e, /L’integrale di (.*) sulla sfera .* = (\d+) è/); return sup(K.fz(r[1], XYZ), sf(M.sqrt(+r[2])), 0, PI, 0, G) / PI; },
 densita: function (e) { var r = m(e, /x² \+ y² = (\d+), 0 ≤ z ≤ (\d+) .*densità è (.*?) kg/), f = K.fz(r[3], ['z']); return sup(function (x, y, z) { return f(z); }, ci(M.sqrt(+r[1])), 0, G, 0, +r[2]) / PI; },
 costante: function (e) { var r = m(e, /F = \((.*?)\) è .*u = \((.*?)\) e w = \((.*?)\), orientato/), a = vt(r[2]), b = vt(r[3]); return flu(cam(r[1]), function (s, t) { return a.map(function (z, i) { return z * s + b[i] * t; }); }, 0, 1, 0, 1, 1); },
 grafico: function (e) { var r = m(e, /F = \((.*?)\) attraverso il grafico di z = (.*) sopra 0 ≤ x ≤ (\d), 0 ≤ y ≤ (\d), con/); return flu(cam(r[1]), gf(K.fz(r[2], ['x', 'y'])), 0, +r[3], 0, +r[4], 2); },
 tubo: function (e) { var r = m(e, /F = \((.*?)\) attraverso la parete x² \+ y² = (\d+), 0 ≤ z ≤ (\d)/); return flu(cam(r[1]), ci(M.sqrt(+r[2])), 0, G, 0, +r[3]) / PI; },
 verso: function (e) { var r = m(e, /F = \((.*?)\) attraversa la (semisfera|sfera|parete)(.*), con normale verso l’(esterno|interno)/), F = cam(r[1]), v = r[2] === 'parete' ? flu(F, ci(1), 0, G, 0, 1) : flu(F, sf(1), /≤ 0/.test(r[3]) ? PI / 2 : 0, /≥ 0/.test(r[3]) ? PI / 2 : PI, 0, G); if (r[4] === 'interno') v = -v; return c(v, 0) ? 'zero' : v > 0 ? 'positivo' : 'negativo'; },
 tappo: function (e) { var r = m(e, /F = \((.*?)\) attraverso la semisfera .* = (\d+), z/); return flu(cam(r[1]), sf(M.sqrt(+r[2])), 0, PI / 2, 0, G) / PI; },
 scatola: function (e) { var r = m(e, /F = \((.*?)\) uscente dalla scatola 0 ≤ x ≤ (\d), 0 ≤ y ≤ (\d), 0 ≤ z ≤ (\d)/), F = cam(r[1]), d = [+r[2], +r[3], +r[4]]; return [0, 1, 2].reduce(function (s, i) { var j = (i + 1) % 3, k = (i + 2) % 3; return s + K.quad2(function (a, b) { var p = [0, 0, 0], q; p[j] = a; p[k] = b; q = p.slice(); q[i] = d[i]; return F.apply(null, q)[i] - F.apply(null, p)[i]; }, 0, d[j], 0, d[k], 3); }, 0); },
 palla: function (e) { var r = m(e, /F = \((.*?)\) uscente dalla sfera .* = (\d+) è/); return flu(cam(r[1]), sf(M.sqrt(+r[2])), 0, PI, 0, G) / PI; },
 piana: function (e) { var r = m(e, /F = \((.*?)\) uscente dal disco .* ≤ (\d+) è/), F = cam(r[1], ['x', 'y']), R = M.sqrt(+r[2]); return K.quad(function (a) { return K.dot(F(R * C(a), R * S(a)), [C(a), S(a)]) * R; }, 0, G, 40) / PI; },
 sorgente: function (e) { var r = m(e, /F = (.*)P\/\|P\|³\. .*centro \(0, 0, (.*?)\) e raggio (\d) è/), k = r[1] === '' ? 1 : r[1] === '−' ? -1 : n(r[1]); return flu(sor(k, [0, 0, 0]), sf(+r[3], n(r[2])), 0, PI, 0, G, 14) / PI; },
 masse: function (e) { var r = m(e, /Tre masse: (.*)\. Il flusso .*raggio (\d) centrata/), s = 0; r[1].replace(/(\d?)m in \((.*?)\)/g, function (_, k, P) { P = vt(P); s += K.nor(P) < +r[2] ? -4 * (k === '' ? 1 : +k) : 0; }); return s; },
 disco: function (e) { var r = m(e, /F = \((.*?)\)\. La circonferenza x² \+ y² = (\d+) nel piano z = (\d) .*verso (il basso|l’alto)/), R = M.sqrt(+r[2]); return (r[4] === 'il basso' ? -1 : 1) * K.lav(function (a) { return [R * C(a), R * S(a), +r[3]]; }, cam(r[1]), 0, G, 30) / PI; },
 cupolona: function (e) { var r = m(e, /z = (\d?)\((\d+) − x² − y²\) .*rotore di F = \((.*?)\) è/), k = r[1] ? +r[1] : 1, q = +r[2]; return flu(rot(cam(r[3])), function (s, a) { return [s * C(a), s * S(a), k * (q - s * s)]; }, 0, M.sqrt(q), 0, G) / PI; },
 triangolo: function (e) { var r = m(e, /F = \((.*?)\) lungo il triangolo \((\d), 0, 0\) → \(0, (\d), 0\) → \(0, 0, (\d)\)/); return lati([[+r[2], 0, 0], [0, +r[3], 0], [0, 0, +r[4]]], cam(r[1])); },
 bordo: function (e) { var r = m(e, /z (≤|≥) 0, con normale verso l’(interno|esterno)/), F = function (x, y) { return [-y, x, 0]; }, v = flu(rot(F), sf(1), r[1] === '≤' ? PI / 2 : 0, r[1] === '≤' ? PI : PI / 2, 0, G); if (r[2] === 'interno') v = -v; return v > 0 ? 'in senso antiorario' : 'in senso orario'; },
 due: function (e) { var r = m(e, /è (.*)\. Quanto vale .*verso l’(esterno|interno) del solido\?/), F = function (x, y) { return [-y, x, 0]; }, a = flu(rot(F), sf(1), 0, PI / 2, 0, G), b = flu(rot(F), function (s, t) { return [s * S(t), s * C(t), 0]; }, 0, 1, 0, G); return n(r[1]) * b / a * (r[2] === 'esterno' ? 1 : -1); }
}, 25);
var X = A._core, O = Object.keys;
var aree = { sfe: 9 * PI, cil: 4.8 * PI, con: M.SQRT2 * PI * 2.56, tor: 4 * PI * PI * 1.4 * 0.55, par: PI / 6 * (M.pow(1 + 4 * 1.96, 1.5) - 1) };
K.t('aree esatte', O(aree).every(function (k) { return c(X.pezzetto({ f: k, t: 30, u: 20 }).area, aree[k], 1e-4); }), O(aree).map(function (k) { return X.pezzetto({ f: k, t: 30, u: 20 }).area - aree[k]; }).join());
K.t('Φ scritta = Φ disegnata', O(X.SU).every(function (k) { var s = X.SU[k], P = s.s.slice(1, -1).split(/, (?=\(?[\dtu]|cos|sen)/).map(function (z) { return z.replace(/(sen|cos) ([tu])/g, '$1($2)').replace(/ (sen|cos)/g, '·$1').replace(/([+−])·/g, '$1 '); }), q = s.P(0.7, 0.4); return P.length === 3 && P.every(function (z, i) { return c(K.fz(z, ['t', 'u'])(0.7, 0.4), q[i]); }); }));
K.t('vettori tangenti e normale', O(X.SU).every(function (k) { return [[35, 14], [70, 60], [10, 90]].every(function (q) { var z = X.pezzetto({ f: k, t: q[0], u: q[1] }), w = N(z.s.P, z.t, z.u); return w.every(function (v, i) { return c(v, z.N[i], 1e-5); }) && c(K.dot(z.N, z.a), 0) && c(K.dot(z.N, z.b), 0); }); }) && X.pezzetto({ f: 'con', t: 20, u: 0 }).l === 0 && X.pezzetto({ f: 'sfe', t: 0, u: 20 }).l === 0);
K.t('normali come dichiarate', (function () { var a = X.pezzetto({ f: 'tor', t: 0, u: 0 }), b = X.pezzetto({ f: 'sel', t: 80, u: 30 }), s = X.pezzetto({ f: 'sfe', t: 30, u: 30 }); return a.N[0] < 0 && b.N[2] > 0 && K.dot(s.N, s.P) > 0; })());
var sg = { sem: 1, sfe: 1, cil: -1, dis: 1, cop: 1 };
K.t('flussi: integrale ricalcolato, somma vicina, versi', O(X.FS).every(function (f) { return O(X.FC).every(function (k) { var s = X.FS[f], v = sg[f] * flu(X.FC[k].F, s.P, s.D[0], s.D[1], s.D[2], s.D[3]), z = X.flusso({ f: f, c: k, o: 'd', n: 12 }), y = X.flusso({ f: f, c: k, o: 'c', n: 4 }); return c(z.tot, v, 1e-5) && c(y.tot, -v, 1e-5) && c(z.somma, v, 0.15) && c(z.piu + z.meno, z.somma); }); }));
K.t('orientazioni dette nei nomi', sg.cil * N(X.FS.cil.P, 1, 0)[0] > 0 && N(X.FS.sem.P, 1, 0)[0] > 0 && N(X.FS.dis.P, 1, 1)[2] > 0 && N(X.FS.cop.P, 1, 1)[2] > 0);
K.t('sfera: divergenza per volume', O(X.FC).every(function (k) { return c(X.flusso({ f: 'sfe', c: k, o: 'd', n: 3 }).tot, X.FC[k].d * 4.5 * PI, 1e-5); }));
K.t('sorgente dentro e fuori', O(X.GR).every(function (k) { return [[1.5, 0], [1.5, 1.4], [1, 1.1], [0.6, 2.5], [2, 1.9], [0.9, 0.4]].every(function (q) { var z = X.gauss({ k: k, r: q[0], d: q[1] }); return c(z.tot, q[1] < q[0] ? 4 * PI * X.GR[k].k : 0, 1e-4) && c(z.esce + z.entra, z.tot) && (q[1] > q[0]) === (z.esce > 1e-6 && z.entra < -1e-6); }); }) && X.gauss({ k: 'sor', r: 1.5, d: 1.5 }) === null);
K.t('Stokes: rotori, lavoro = flusso, indipendenza dalla gobba', O(X.ST).every(function (k) { var o = X.ST[k], q = rot(o.F)(0.4, -0.7, 1.1), d = cam(o.s.slice(1, -1))(0.4, -0.7, 1.1), r = o.r(0.4, -0.7, 1.1), z0 = X.stokes({ c: k, o: 'a', h: 0 }, X.RS).f; return q.every(function (v, i) { return c(v, r[i]) && c(v, d[i]); }) && [-1.5, 0.3, 1.2].every(function (h) { return ['a', 'b'].every(function (v) { return [0.4, 1.1, 1.5].every(function (R) { var z = X.stokes({ c: k, o: v, h: h }, R); return c(z.L, z.f, 1e-5); }) && c(X.stokes({ c: k, o: v, h: h }, X.RS).f, v === 'a' ? z0 : -z0, 1e-5); }); }); }));
K.t('terna: ν × τ = n', ['a', 'b'].every(function (o) { return [-1.2, 0, 0.9].every(function (h) { var T = X.terna({ o: o, h: h }, 1.1, 0.55); return cr(T.nu, T.tau).every(function (v, i) { return c(v, T.n[i], 1e-5); }) && (o === 'a') === T.n[2] > 0; }); }));
K.fine();
