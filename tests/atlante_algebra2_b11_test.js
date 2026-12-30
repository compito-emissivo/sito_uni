/* Test dei laboratori del Blocco 11 (proiezioni): la proiezione è il punto più vicino, i minimi quadrati si cercano a tentativi attorno alla risposta. */
var K = require('./conti_algebra2.js'), m = K.m, n = K.num;
function norma(v) { return Math.sqrt(K.dot(v, v)); }
function piano(s) { return K.coef(s, ['x', 'y', 'z']); }
/* minimo di una parabola data da tre valori */
function vertice(f) { var a = (f(1) + f(-1)) / 2 - f(0), b = (f(1) - f(-1)) / 2; return -b / 2 / a; }
K.corri(11, {
 coefpr: function (e) { var v = K.vett(e.testo); return vertice(function (c) { var d = K.piu(v[0], v[1], -c); return K.dot(d, d); }); },
 prodotto: function () { return function (o) { var c = K.coef(o, ['x₁y₁', 'x₁y₂', 'x₂y₁', 'x₂y₂']); if (c[1] !== c[2]) return false; for (var g = 0; g < 360; g++) { var x = Math.cos(g * Math.PI / 360), y = Math.sin(g * Math.PI / 360); if (c[0] * x * x + 2 * c[1] * x * y + c[3] * y * y < 1e-9) return false; } return true; }; },
 hermit: function (e) { var r = m(e, /vale \((.*?), (\d)\) · \((.*?), 1\)\?/), a = K.comp(r[1]), b = K.comp(r[3]), z = K.cmul(a, [b[0], -b[1]]); return function (o) { return K.ug(K.comp(o), [z[0] + +r[2], z[1]]); }; },
 normaq: function (e) { var r = m(e, /‖x‖ = (\S+), ‖y‖ = (\S+) e x · y = (\S+)\. Quanto vale ‖(.*?)‖²/), a = n(r[1]), b = n(r[2]), s = n(r[3]), x = [a, 0], y = [s / a, Math.sqrt(b * b - s * s / a / a)], c = K.coef(r[4], ['x', 'y']); if (!(y[1] >= 0)) throw new Error('dati impossibili'); return Math.pow(norma([c[0] * x[0] + c[1] * y[0], c[1] * y[1]]), 2); },
 angolo: function (e) { var v = K.vett(e.testo); return Math.round(Math.acos(K.dot(v[0], v[1]) / norma(v[0]) / norma(v[1])) / Math.PI * 180 * 1e6) / 1e6 + '°'; },
 coordort: function (e) { var v = K.vett(e.testo); return K.risolvi(K.tr([v[0], v[1]]), v[2])[/seconda/.test(e.testo) ? 1 : 0]; },
 secondo: function (e) { var v = K.vett(e.testo); return function (o) { var w = K.vett(o)[0]; return Math.abs(K.dot(w, v[0])) < 1e-9 && K.rango([v[0], K.piu(v[1], w, -1)]) === 1 && norma(w) > 0; }; },
 rendiort: function (e) { var r = m(e, /vettori (\(.*?\)) e (\(.*?\)) sono/), u = K.vett(r[1])[0]; return K.zeroAff(function (k) { return K.dot(u, K.vett(r[2].replace('k', k))[0]); }); },
 projpiano: function (e) { var v = K.vett(e.testo)[0], p = piano(m(e, /piano (.*) = 0/)[1]); return function (o) { var w = K.vett(o)[0], d = K.piu(v, w, -1); return Math.abs(K.dot(w, p)) < 1e-9 && K.rango([d, p]) === 1; }; },
 distpiano: function (e) { var v = K.vett(e.testo)[0], p = piano(m(e, /piano (.*) = 0/)[1]), k = K.zeroAff(function (t) { return K.dot(K.piu(v, p, t), p); }); return Math.abs(k) * norma(p); },
 dimort: function (e) { var r, N = '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(m(e, /R([⁰¹²³⁴⁵⁶⁷⁸⁹])/)[1]); if ((r = e.testo.match(/di dimensione (\d)/))) return N - r[1]; return +m(e, /di (\d) equazion/)[1]; },
 generaort: function (e) { var v = K.vett(e.testo); return function (o) { var w = K.vett(o)[0]; return norma(w) > 0 && Math.abs(K.dot(w, v[0])) + Math.abs(K.dot(w, v[1])) < 1e-9; }; },
 media: function (e) { var L = m(e, /misure (.*) della/)[1].split(', ').map(n); return vertice(function (c) { return L.reduce(function (s, x) { return s + (x - c) * (x - c); }, 0); }); },
 pendenza: function (e) { var P = K.vett(e.testo), w = [0, 0], i; function S(a, b) { return P.reduce(function (s, p) { var d = p[1] - a * p[0] - b; return s + d * d; }, 0); } for (i = 0; i < 400; i++) { w[0] += vertice(function (h) { return S(w[0] + h, w[1]); }); w[1] += vertice(function (h) { return S(w[0], w[1] + h); }); } return /noto/.test(e.testo) ? w[1] : w[0]; },
 scarti: function () { return 'la loro somma è 0'; }
});
/* il passo di Gram-Schmidt del disegno dà davvero vettori ortogonali */
var A = require('../materie/algebra2/b11/atlante.js')._core.LAB.filter(function (l) { return l.id === 'gram'; })[0];
A.par[0].opz.forEach(function (o) { K.t('Gram-Schmidt ' + o[0], A.valori({ k: o[0], n: 3 }).filter(function (r) { return / · /.test(r[0]); }).every(function (r) { return r[1] === '0'; })); });
K.fine();
