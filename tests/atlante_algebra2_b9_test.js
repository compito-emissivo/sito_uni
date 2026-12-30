/* Test dei laboratori del Blocco 9 (determinanti): le mosse si rifanno davvero su matrici, le aree con la formula dei vertici. */
var K = require('./conti_algebra2.js'), m = K.m, n = K.num, D = K.det, SUB = { '₁': 0, '₂': 1, '₃': 2, '₄': 3 };
function conk(s, k) { return K.matr(s.replace(/k/g, String(k).replace('-', '−')))[0]; }
K.corri(9, {
 areatri: function (e) { var v = K.vett(e.testo), s = 0; v.forEach(function (p, i) { var q = v[(i + 1) % 3]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; },
 verso: function (e) { var v = K.vett(e.testo), a = Math.atan2(v[1][1], v[1][0]) - Math.atan2(v[0][1], v[0][0]), s = Math.sin(a); return Math.abs(s) < 1e-9 ? 'non si può dire: sono allineati' : s > 0 ? 'in senso antiorario' : 'in senso orario'; },
 allinea: function (e) { var r = m(e, /u = (\(.*?\)) e v = \((.*?), k\)/), u = K.vett(r[1])[0]; return n(r[2]) * u[1] / u[0]; },
 dopomosse: function (e) { var r = m(e, /determinante (\S+)\. Nell'ordine: (.*)\. Quanto/), M = [[n(r[1]), 0, 0], [1, 1, 0], [2, -1, 1]];
  r[2].split(', poi ').forEach(function (z) { var q; if ((q = z.match(/moltiplichi ([RC])(.) per (\S+)/))) { if (q[1] === 'C') M = K.tr(M); M[SUB[q[2]]] = M[SUB[q[2]]].map(function (x) { return x * n(q[3]); }); if (q[1] === 'C') M = K.tr(M); } else if ((q = z.match(/scambi ([RC])(.) con [RC](.)/))) { if (q[1] === 'C') M = K.tr(M); var a = M[SUB[q[2]]]; M[SUB[q[2]]] = M[SUB[q[3]]]; M[SUB[q[3]]] = a; if (q[1] === 'C') M = K.tr(M); } else if ((q = z.match(/sostituisci ([RC])(.) con [RC]. ([+−]) (\d*)[RC](.)/))) { if (q[1] === 'C') M = K.tr(M); M[SUB[q[2]]] = K.piu(M[SUB[q[2]]], M[SUB[q[5]]], (q[3] === '−' ? -1 : 1) * (q[4] ? +q[4] : 1)); if (q[1] === 'C') M = K.tr(M); } else throw new Error('mossa: ' + z); }); return D(M); },
 multilin: function (e) { var r = m(e, /det\(u, v, w\) = (\S+)\. Quanto vale det\((.*)\)\?/), B = { u: [n(r[1]), 0, 0], v: [2, 1, 0], w: [-1, 3, 1] }; return D(r[2].split(', ').map(function (s) { var c = K.coef(s, ['u', 'v', 'w']); return [0, 1, 2].map(function (i) { return c[0] * B.u[i] + c[1] * B.v[i] + c[2] * B.w[i]; }); })); },
 scalare: function (e) { var r = m(e, /matrice (\d) × \d con det\(a\) = (\S+)\. Quanto vale det\((.*)a\)/), M = K.id(+r[1]), k = r[3] === '−' ? -1 : r[3] ? n(r[3]) : 1; M[0][0] = n(r[2]); return D(M.map(function (z) { return z.map(function (x) { return k * x; }); })); },
 det3: function (e) { return D(K.matr(e.testo)[0]); }, det4: function (e) { return D(K.matr(e.testo)[0]); },
 cofattore: function (e) { var r = m(e, /posto (\d),(\d)/), M = K.matr(e.testo)[0]; M[r[1] - 1] = M[0].map(function (_, j) { return j === r[2] - 1 ? 1 : 0; }); return D(M); },
 kinv: function (e) { return K.zeroAff(function (k) { return D(conk(e.testo, k)); }); },
 binet: function (e) { var r = m(e, /det\(a\) = (\S+) e det\(b\) = (\S+)\. Quanto vale det\((.*)\)\?/), v = { a: n(r[1]), b: n(r[2]) }, p = 1; r[3].split('·').forEach(function (z) { var q = z.match(/^([ab])(ᵀ|⁻¹|²|³)?$/); p *= Math.pow(v[q[1]], { 'ᵀ': 1, '⁻¹': -1, '²': 2, '³': 3 }[q[2]] || 1); }); return p; },
 areaimm: function (e) { var M = K.matr(e.testo)[0], P = [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (v) { return K.mv(M, v); }), s = 0; P.forEach(function (p, i) { var q = P[(i + 1) % 4]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2 * n(m(e, /area (\S+) in/)[1]); },
 conserva: function (e) { var d = D(K.matr(e.testo)[0]); return d === 1 ? 'conserva le aree e l\'orientazione' : d === -1 ? 'conserva le aree e rovescia l\'orientazione' : d ? 'cambia le aree' : 'schiaccia tutto su una retta o su un punto'; },
 qualecampo: function (e) { var no = /NON/.test(e.testo); return function (o) { var c = /^numeri (razionali|reali|complessi)|a \+ b√\d+ con a, b razionali|a \+ bi con a, b razionali/.test(o); return no ? !c : c; }; },
 dimcampo: function (e) { var R = /vettoriale su R/.test(e.testo) ? 2 : 1, r; if ((r = e.testo.match(/C\^\{?(\d+)|C([⁰¹²³⁴⁵⁶⁷⁸⁹])/))) return R * (r[1] ? +r[1] : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(r[2])); if ((r = e.testo.match(/matrici complesse (\d) × (\d)/))) return R * r[1] * r[2]; return R * (+m(e, /grado al massimo (\d+)/)[1] + 1); }
});
K.fine();
