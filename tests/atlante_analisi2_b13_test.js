/* Test dei laboratori del Blocco 13 (fratti semplici e sostituzione): coefficienti ritrovati come limiti, primitive derivate. */
var K = require('./conti_analisi2.js'), m = K.m, n = K.num;
/* coefficienti di A/(x − a) + ... letti dalla decomposizione scritta: limiti nei punti che annullano i denominatori */
function coeffi(e) { var r = m(e, /^In (.*?) = (.*), quanto vale/), f = K.fz(r[1]), h = 1e-6, o = {}, P = r[2].match(/[A-C]\/\(x [+−] \d+\)²?|[A-C]\/x²?/g).map(function (s) { var q = s.match(/([A-C])\/(?:x|\(x ([+−]) (\d+)\))(²?)/); return { L: q[1], a: q[2] ? (q[2] === '−' ? 1 : -1) * q[3] : 0, k: q[4] ? 2 : 1 }; });
 function lim(g) { return (g(h) + g(-h)) / 2; }
 P.filter(function (p) { return !P.some(function (q) { return q.a === p.a && q.k > p.k; }); }).forEach(function (p) { o[p.L] = lim(function (d) { return f(p.a + d) * Math.pow(d, p.k); }); });
 P.filter(function (p) { return o[p.L] === undefined; }).forEach(function (p) { var x = p.a + 7.3, s = f(x); P.forEach(function (q) { if (q !== p) s -= o[q.L] / Math.pow(x - q.a, q.k); }); o[p.L] = s * (x - p.a); }); return o; }
function chiede(e) { return coeffi(e)[m(e, /quanto vale ([A-C])\?/)[1]]; }
K.corri(13, {
 veloce: chiede, doppiafr: chiede,
 irrfr: function (e) { var r = m(e, /^In (.*?) = (.*), quanto vale/), f = K.fz(r[1]); return function (o) { var v = o.replace(/[()]/g, '').split('; ').map(n), g = K.fz(r[2].replace('Bx', 'B·x'), 'x', { A: v[0], B: v[1], C: v[2] }); return [0.7, 1.9, -2.6].every(function (x) { return K.vic(g(x), f(x)); }); }; },
 quanti: function (e) { var f = K.fz(m(e, /decomposizione di (.*)\?/)[1]); return Math.round(-Math.log(f(1e6) / f(1e5)) / Math.LN10); },
 divisione: function () { return function (o) { return Math.abs(K.fz(o)(1e7)) > 1e-3; }; },
 estremi: function (e) { var r = m(e, /sostituzione y = (.*)\. L'estremo x = (.*) diventa/); return K.fz(r[1])(K.fz(r[2])(0)); },
 quale: function (e) { var T = { 'e^{2x}/(1 + e^{x})': 'y = e^{x}', 'cos³x/(1 + sen² x)': 'y = sen x', '(√x + ∛x)/(1 + x)': 'x = y⁶', '√(9 − x²)': 'x = 3·sen y', '√(x² + 4)': 'x = 2·senh y', '1/(2 + cos x)': 'y = tg(x/2)' }; return T[m(e, /^Per integrare (.*?) quale/)[1]] || 'integrale non previsto'; }, // tabella scritta a mano: è una scelta di metodo
 mezzo: function (e) { var r = m(e, /tg\(x\/2\) = (.*), quanto vale (.*) x\?/), x = 2 * Math.atan(n(r[1])); return r[2] === 'sen' ? Math.sin(x) : Math.cos(x); },
 periodo: function (e) { var r = m(e, /periodo (\d+) e il suo integrale da 0 a \d+ vale (.*)\. Quanto vale quello da (.*) a (.*)\?/).map(n), f = function (x) { return r[2] / r[1] + 3 * Math.sin(2 * Math.PI * x / r[1]) + Math.cos(4 * Math.PI * x / r[1]); }; return K.quad(f, r[3], r[4]); },
 pfratti: K.primitiva, psecondo: K.primitiva, pesprad: K.primitiva, pradici: K.primitiva, ptrig: K.primitiva
});
K.fine();
