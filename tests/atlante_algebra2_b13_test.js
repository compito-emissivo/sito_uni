/* Test dei laboratori del Blocco 13 (forme quadratiche): i segni si leggono provando molte direzioni, la segnatura con i minori e il polinomio. */
var K = require('./conti_algebra2.js'), m = K.m, n = K.num, V2 = ['x₁²', 'x₂²', 'x₁x₂'];
function segno(c) { var p = 0, q = 0, z = 0; for (var g = 0; g < 180; g += 0.05) { var a = g * Math.PI / 180, v = c[0] * Math.pow(Math.cos(a), 2) + c[1] * Math.pow(Math.sin(a), 2) + c[2] * Math.sin(a) * Math.cos(a); if (v > 2e-4) p = 1; else if (v < -2e-4) q = 1; else z = 1; } return p && q ? 'indefinita' : (z ? 'semidefinita ' : 'definita ') + (p ? 'positiva' : 'negativa') + (z ? ', non definita' : ''); }
/* segni degli autovalori dai coefficienti di det(M − λ): regola di Cartesio, esatta perché le radici sono reali */
function segnatura(M) { var N = M.length, c = [], i, k, z = 0; function minori(k) { var s = 0; (function giro(da, I) { if (I.length === k) { s += K.det(I.map(function (i) { return I.map(function (j) { return M[i][j]; }); })); return; } for (var i = da; i < N; i++) giro(i + 1, I.concat([i])); })(0, []); return s; } for (k = 0; k <= N; k++) c.push(k ? minori(k) * (k % 2 ? -1 : 1) : 1); while (Math.abs(c[N - z]) < 1e-9) z++; function camb(v) { var s = 0, u = 0; v.forEach(function (x) { if (Math.abs(x) < 1e-9) return; if (u && u * x < 0) s++; u = x; }); return s; } var p = camb(c); return [z, p, N - z - p]; }
function forma(s) { return K.coef(s, V2); }
K.corri(13, {
 hermitiana: function () { return function (o) { var M = K.matC(o); return [0, 1].every(function (i) { return [0, 1].every(function (j) { return M[i][j][0] === M[j][i][0] && M[i][j][1] === -M[j][i][1]; }); }); }; },
 ortoaut: function (e) { var v = K.vett(e.testo)[0]; return function (o) { return K.dot(v, K.vett(o)[0]) === 0; }; },
 spettro3: function (e) { var r = m(e, /traccia (\S+) e l'autospazio di (\S+) è il piano (.*) = 0\. Qual è l'autovalore di (.*)\?/), p = K.coef(r[3], ['x', 'y', 'z']), v = K.vett(r[4])[0], l = n(r[2]), q = K.dot(p, p); if (K.rango([p, v]) !== 1) throw new Error('vettore sbagliato'); return K.zeroAff(function (x) { return [0, 1, 2].reduce(function (s, i) { return s + l + (x - l) * p[i] * p[i] / q; }, 0) - n(r[1]); }); },
 autosimm: function (e) { var M = K.matr(e.testo)[0], b = -Infinity; if (M[0][1] !== M[1][0]) throw new Error('non simmetrica'); for (var g = 0; g < 3141593; g += 50) { var a = g / 1e6, v = [Math.cos(a), Math.sin(a)]; b = Math.max(b, K.dot(v, K.mv(M, v))); } return b; },
 matq: function (e) { var c = forma(m(e, /q\(x\) = (.*) nella/)[1]); return function (o) { var M = K.matr(o)[0]; return M[0][1] === M[1][0] && M[0][0] === c[0] && M[1][1] === c[1] && M[0][1] + M[1][0] === c[2]; }; },
 valf: function (e) { var M = K.matr(e.testo)[0], v = K.vett(e.testo), s = 0; [0, 1].forEach(function (i) { [0, 1].forEach(function (j) { s += M[i][j] * v[0][i] * v[1][j]; }); }); return s; },
 polar: function (e) { var r = m(e, /q\(v\) = (\S+), q\(w\) = (\S+) e q\(v ([+−]) w\) = (\S+), quanto/); return (n(r[4]) - n(r[1]) - n(r[2])) / 2 * (r[3] === '+' ? 1 : -1); },
 tipoq: function (e) { return segno(forma(m(e, /q\(x\) = (.*)\?/)[1])); },
 kdef: function (e) { var r = m(e, /q\(x\) = (.*?) \+ 2kx₁x₂ \+ (.*?) è/), a = forma(r[1])[0], b = forma(r[2])[1], M = e.atteso; return segno([a, b, 2 * (M - 0.1)]) === 'definita positiva' && segno([a, b, 2 * (0.1 - M)]) === 'definita positiva' && segno([a, b, 2 * M + 0.2]) === 'indefinita' ? M : NaN; },
 cambio: function (e) { var g = K.matr(e.testo)[0], v = K.vett(e.testo), r = m(e, /riga (\d), colonna (\d)/), a = v[r[1] - 1], b = v[r[2] - 1]; function q(x) { return K.dot(x, K.mv(g, x)); } return (q(K.piu(a, b)) - q(K.piu(a, b, -1))) / 4; },
 segnd: function (e) { var r = m(e, /q\(x\) = (.*) su R([⁰¹²³⁴⁵⁶⁷⁸⁹])/), N = '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(r[2]), c = K.coef(r[1], ['x₁²', 'x₂²', 'x₃²', 'x₄²', 'x₅²'].slice(0, N)), s = [0, 0, 0]; c.forEach(function (x) { s[x ? (x > 0 ? 1 : 2) : 0]++; }); return '(' + s.join(', ') + ')'; },
 segn3: function (e) { var M = K.matr(e.testo)[0], s = segnatura(M); if (!K.ug(M, K.tr(M))) throw new Error('non simmetrica'); return s[/n₊/.test(e.testo) ? 1 : 2]; },
 dettr: function (e) { var p = /determinante positivo/.test(e.testo); return function (o) { var s = K.vett(o)[0], d = s[0] ? 0 : s[2] % 2 ? -1 : 1; return d === (p ? 1 : -1) && (p ? s[2] > 0 : s[1] > 0); }; }
});
K.fine();
