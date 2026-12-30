/* Test dei laboratori del Blocco 12 (integrali): somme rifatte cercando minimo e massimo in ogni pezzo, integrali con quadratura, primitive derivate. */
var K = require('./conti_analisi2.js'), m = K.m, n = K.num, N = '([−\\d,/]+)';
function R(s) { return new RegExp(s.replace(/#/g, N)); }
K.corri(12, {
 somcresc: function (e) { var r = m(e, R('su \\[#, #\\], f\\(.*?\\) = # e f\\(.*?\\) = #\\. Dividi in #')).map(n); return (r[4] - r[3]) * (r[2] - r[1]) / r[5]; },
 sominf: function (e) { var r = m(e, R('f\\(x\\) = (.*) su \\[#, #\\], divisa in # .*somma (inferiore|superiore)')), f = K.fz(r[1]), a = n(r[2]), h = (n(r[3]) - a) / n(r[4]), s = 0; for (var i = 0; i < n(r[4]); i++) { var v = []; for (var j = 0; j <= 200; j++) v.push(f(a + h * (i + j / 200))); s += h * Math[r[5] === 'inferiore' ? 'min' : 'max'].apply(null, v); } return s; },
 scalino: function (e) { var r = m(e, R('f vale # su \\[#, #\\[ e # su \\[#, #\\]')).map(n); return r[1] * (r[3] - r[2]) + r[4] * (r[6] - r[5]); },
 sotto: function () { // si aggiungono punti a caso a una suddivisione di sen(3x) su [0, 2]
  function S(P, g) { var s = 0; for (var i = 1; i < P.length; i++) { var v = []; for (var j = 0; j <= 400; j++) v.push(Math.sin(3 * (P[i - 1] + (P[i] - P[i - 1]) * j / 400))); s += (P[i] - P[i - 1]) * Math[g].apply(null, v); } return s; }
  var P = [0, 0.5, 1.1, 2], Q = P.concat([Math.random() * 2, Math.random() * 2]).sort(function (a, b) { return a - b; }); return S(Q, 'min') >= S(P, 'min') - 1e-3 && S(Q, 'max') <= S(P, 'max') + 1e-3 ? 'l\'inferiore sale o resta uguale, la superiore scende o resta uguale' : 'no'; },
 effeprimo: function (e) { var r = m(e, R('integrale di (.*) da # a x\\. Quanto vale F′\\(#\\)')), f = K.fz(r[1], 't'), a = n(r[2]); return K.d1(function (x) { return K.quad(f, a, x, 200); }, n(r[3])); },
 media: function (e) { var r = m(e, R('medio di (.*) su \\[#, #\\]')), a = n(r[2]), b = n(r[3]); return K.quad(K.fz(r[1]), a, b) / (b - a); },
 minimo: function (e) { var r = m(e, R('integrale di (.*) da # a x\\. .*(minimo|massimo)')), f = K.fz(r[1], 't'); function F(x) { return (r[3] === 'minimo' ? 1 : -1) * K.quad(f, 0, x, 50); } return function (o) { var x = n(o.replace('x = ', '')); return F(x) < F(x - 0.01) && F(x) < F(x + 0.01); }; },
 costante: function (e) { var r = m(e, R('F\\(1\\) = #, G\\(1\\) = #, F\\(4\\) = #')).map(n); return r[3] + r[2] - r[1]; },
 pari: function (e) { var r = m(e, R('integrale di (.*) da # a #\\?')); return K.quad(K.fz(r[1]), n(r[2]), n(r[3])); },
 ptab: K.primitiva, pparti: K.primitiva, pritorno: K.primitiva, psost: K.primitiva
});
/* somme e aree del disegno */
var A = require('../materie/analisi2/b12/atlante.js')._core;
K.t('funzioni del disegno: sono ' + Object.keys(A.FUN).length, Object.keys(A.FUN).length > 2);
K.fine();
