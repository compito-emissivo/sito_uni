/* Test dei laboratori del Blocco 5 di Analisi: derivate simboliche contro differenze finite, tangenti e derivabilità valutando la funzione,
 * regole sugli o piccolo con funzioni di prova, limiti di De L'Hôpital numericamente. */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js'); global.AnCalc = require('../materie/analisi/core/calc.js'); global.AnGraf = require('../materie/analisi/core/grafico.js');
var A = require('../materie/analisi/b5/atlante.js'), K = A._core, C = AnCalc, ok = 0, ko = 0, i, e, bene = true, info = '', abs = Math.abs, pow = Math.pow, max = Math.max;
function t(n, c, x) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && x !== '' ? '  [' + x + ']' : '')); }
function no(s) { if (bene) { bene = false; info = s; } }
function chiudi(n) { t(n, bene, info); bene = true; info = ''; }
function F(s) { var q = C.formula(s); if (q.errore) throw new Error(s + ': ' + q.errore); return q.f; }
function d1(f, x) { var h = 1e-3; return (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h); }
/* true se g è la derivata di f in tutti i punti in cui f è regolare; null se non ci sono punti */
function der(f, g, xs) { var n = 0; for (var i = 0; i < xs.length; i++) { var x = xs[i], v = d1(f, x), w = g(x); if (!isFinite(v) || abs(v) > 1e4) continue; n++; if (!(abs(v - w) < 2e-5 * max(1, abs(v)))) return false; } return n ? true : null; }
var XS = [0.37, 0.61, 0.83, 1.21, 1.9];

/* ---------- derivate simboliche ---------- */
['x³ − 2x + 1', '1/x²', 'sen(x)^2', 'tg(x/3)', 'x/(1 + x)', '∛(x² + 1)', 'arcsen(x/3)', 'arccos(x/3)', 'log|x|', '2^(3x)', '(1 + 1/x)^x', '√(1 + x²)', 'x·e^x/3', 'e^(−x²)', 'x^(1/x)', 'cosh(2x)', 'senh x·tgh x', '(x² + 1)^(3/2)', 'π·x²', 'e·x', 'x^x', 'log(x^10)', '(x − 1)/(x² + 4)·sen x', '−(x + 1)^3', '|sen x|', '3/(2x)', '(2x)^3/x', 'sen x/(3·cos x)', '√x·√x', '5'].forEach(function (s) { var q = C.formula(s), D = K.scriviA(K.deriva(q.albero)); if (!der(q.f, F(D), XS)) no(s + ' → ' + D); });
chiudi('derivate di 30 funzioni e testo riletto');
var B = ['x', 'x²', '3x', 'sen x', 'cos x', 'e^x', 'log x', 'arctg x', '√x', '1/x', '(2x + 1)', '−x³'], OP = ['+', '−', '·', '/'], nn = 0;
B.forEach(function (a) { B.forEach(function (b) { OP.forEach(function (o) { var s = '(' + a + ')' + o + '(' + b + ')', q = C.formula(s), T = K.sem(q.albero), D = K.deriva(q.albero); if (!XS.every(function (x) { var u = q.f(x), v = F(K.scriviA(T))(x); return abs(u - v) < 1e-9 * max(1, abs(u)); })) no('semplificazione ' + s + ' → ' + K.scriviA(T)); if (!der(q.f, F(K.scriviA(D)), XS)) no(s + ' → ' + K.scriviA(D)); nn++; }); }); });
chiudi('semplificazioni e derivate di ' + nn + ' combinazioni');
t('controllo della derivata dello studente', K.controlla('x²·e^x', 'x(x + 2)e^x').ok && !K.controlla('x²·e^x', '2x·e^x').ok && K.controlla('log(x^10)', '10/x').ok && !K.controlla('log(x^10)', '10/|x|').ok && K.controlla('tg x', '1/cos(x)^2').ok && K.controlla('log x', '1/x').ok && !!K.controlla('sen(', 'x').errore && !!K.controlla('log(−1 − x²)', 'x').errore);

/* ---------- secante e tangente ---------- */
K.FUNZ.forEach(function (Z) {
 [-1.3, -0.4, 0.3, 0.9, 2.1].forEach(function (x) { var d = Z.d(x); if (d === null || !isFinite(Z.f(x))) return; var h = 1e-5, v = (Z.f(x + h) - Z.f(x - h)) / 2 / h; if (abs(v - d) > 1e-4 * max(1, abs(d))) no(Z.s + ' in ' + x + ': ' + v + ' ' + d); });
 if (Z.lat) { var r = [-1e-8, 1e-8].map(function (h) { return K.rapporto(Z.f, 0, h); }); Z.lat.forEach(function (L, i) { if (L === 'no') { var S = [2 * Math.PI * 1e3 + Math.PI / 2, 2 * Math.PI * 1e3 - Math.PI / 2].map(function (u) { return K.rapporto(Z.f, 0, (i ? 1 : -1) / u); }); if (abs(S[0] - S[1]) < 1) no(Z.s + ' non oscilla'); } else if (isFinite(L) ? abs(r[i] - L) > 1e-6 : !(r[i] * Math.sign(L) > 1e3)) no(Z.s + ' laterale'); }); if (Z.d(0) !== null) no(Z.s); }
 else if (isFinite(Z.f(0)) && !(abs(K.rapporto(Z.f, 0, 1e-6) - Z.d(0)) < 1e-4)) no(Z.s + ' in 0');
});
chiudi('derivate delle funzioni del laboratorio, anche laterali');
for (i = 0; i < 500; i++) { e = K.genTan(); if (e.opz.length < 4) continue; var f = F(e.s), b = e.opz.filter(function (o) { var r = F(o.replace('y = ', '')); return abs(r(e.x0) - f(e.x0)) < 1e-9 && abs(r(e.x0 + 1) - r(e.x0) - d1(f, e.x0)) < 1e-6; }); if (b.length !== 1 || b[0] !== e.opz[e.ok]) no(e.s + ' ' + e.x0 + ' ' + e.opz.join('|')); }
chiudi('equazione della tangente');
for (i = 0; i < 300; i++) { e = K.genPend(); var Z = K.FUNZ.filter(function (z) { return z.id === e.F; })[0], v = d1(Z.f, e.x0); b = e.opz.filter(function (o) { return abs(FisNum.numero(o) - v) < 0.01; }); if (e.opz.length !== 4 || b.length !== 1 || b[0] !== e.opz[e.ok]) no(e.F + ' ' + e.x0 + ' ' + e.opz.join('|')); }
chiudi('pendenza letta dal grafico');
/* classe della derivabilità in 0 dal rapporto incrementale, campionato fitto */
function classe(f) { function lato(s) { var a = -Infinity, c = Infinity; for (var i = 0; i < 4000; i++) { var u = 1e6 + i * 0.01, r = f(s / u) / (s / u) - f(0) / (s / u); a = max(a, r); c = Math.min(c, r); } return [c, a]; } var d = lato(1), s = lato(-1); if (abs(d[0]) > 300) return 2; if (d[1] - d[0] > 0.5) return 3; return abs(d[0] - s[0]) < 1e-2 ? 0 : 1; }
for (i = 0; i < 150; i++) { e = K.genDerivabile(); if (e.opz.length !== 4 || e.opz[e.ok] !== K.RISP[e.cl] || classe(e.f) !== e.cl) no(e.s + ' ' + e.cl + ' ' + classe(e.f)); }
chiudi('derivabile in 0?');

/* ---------- o piccolo ---------- */
/* rappresentante quasi peggiore di o(x^a): x^(a ± 0,01), in scala logaritmica */
function espo(s, inf) { var d = inf ? -0.01 : 0.01, S = { '²': 2, '³': 3, '⁴': 4, '⁵': 5 }, u = function (c) { return c === undefined || c === '' ? 1 : S[c]; }, m; if ((m = /^o\(x(.?)\)·o\(x(.?)\)$/.exec(s))) return u(m[1]) + u(m[2]) + 2 * d; if ((m = /^\(o\(x(.?)\)\)(.)$/.exec(s))) return (u(m[1]) + d) * S[m[2]]; if ((m = /^x(.?)·o\(x(.?)\)$/.exec(s))) return u(m[1]) + u(m[2]) + d; if ((m = /^(?:\d·)?o\(x(.?)\)$/.exec(s))) return u(m[1]) + d; throw new Error(s); }
function leggiO(o) { var m = /^o\(x(.*)\)$/.exec(o)[1]; return m === '' ? 1 : +m.split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); }).join(''); }
[false, true].forEach(function (inf) {
 for (i = 0; i < 500; i++) { e = K.genSommaO(inf); if (e.opz.length < 4) continue; var ex = e.T.map(function (z) { return espo(z.t, inf); }), dom = inf ? Math.max.apply(null, ex) : Math.min.apply(null, ex); var vere = e.opz.map(leggiO).filter(function (n) { return inf ? dom < n : dom > n; }), top = inf ? Math.min.apply(null, vere) : Math.max.apply(null, vere); if (leggiO(e.opz[e.ok]) !== top || (inf ? dom < top - 1 : dom > top + 1)) no(e.testo + ' ' + e.opz.join('|')); }
 chiudi('somme e prodotti di o piccolo, x → ' + (inf ? '+∞' : '0'));
});
for (i = 0; i < 500; i++) { e = K.genChi(); if (e.opz.length < 4) continue; b = e.opz.filter(function (o) { var f = F(o), r = (e.inf ? [1e3, 1e6] : [1e-1, 3e-3]).map(function (x) { return abs(f(x)) / pow(x, e.k); }); return r[1] < 0.2 * r[0]; }); if (b.length !== 1 || b[0] !== e.opz[e.ok]) no(e.testo + ' ' + e.opz.join('|') + ' → ' + b); }
chiudi('chi è o piccolo');
K.POT.forEach(function (P) { [[P.e0, 1e-2, 1e-3], [P.einf, 1e4, 1e6]].forEach(function (z, j) { if (z[0] === undefined) return; var p = Math.log(abs(P.f(z[2]) / P.f(z[1]))) / Math.log(z[2] / z[1]); if (abs(p - z[0]) > 0.03) no(P.s + ' ' + (j ? '∞' : '0') + ' ' + p); }); });
chiudi('esponenti delle parti principali');

/* ---------- palestra ---------- */
['genReg', 'genComp', 'genFg'].forEach(function (g) {
 var n = 0; for (i = 0; i < 500; i++) { e = K[g](); if (e.opz.length < 4) continue; n++; var f = F(e.s), b = e.opz.filter(function (o) { return der(f, F(o), [0.37, 0.61, 0.83, 1.21]); }); if (b.length !== 1 || b[0] !== e.opz[e.ok]) no(e.s + ': ' + e.opz.join(' | ') + ' → ' + b); } if (n < 300) no('poche domande: ' + n);
 chiudi('palestra ' + g + ': ' + n + ' derivate ricontrollate');
});
var PX = { '0': [0.02, -0.02], '0+': [1e-4], '1': [1.0001, 0.9999], '+inf': [1e7] };
for (i = 0; i < 600; i++) {
 e = K.genHop(); var f = F(e.s), y = PX[e.p].map(f), v = e.p === '+inf' && /arctg/.test(e.s) ? f(1e4) : y.reduce(function (a, b) { return a + b; }) / y.length, g = e.opz[e.ok], w = g === 'non esiste' ? null : C.numero(g);
 if (e.opz.length !== 4) no('opzioni ' + e.opz); if (g === 'non esiste') { if (!(y[0] * y[1] < 0 && abs(y[0]) > 20)) no(e.s); } else if (w === Infinity) { if (!(v > 1e3)) no(e.s); } else if (/log x\)²/.test(e.s)) { if (!(f(1e200) < 0.05)) no(e.s + ' ' + f(1e200)); } else if (abs(v - w) > 0.02 * max(1, abs(w))) no(e.s + ' ' + v + ' ' + g);
 if (e.opz.some(function (o, k) { return k !== e.ok && C.numero(o) !== null && w !== null && C.numero(o) === w; })) no('doppia ' + e.opz);
}
chiudi('limiti con De L\'Hôpital');
t('ogni strumento ha un\'unità del blocco', (function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi/materia.js'); require('../materie/analisi/b5/dati.js'); var U = {}; SITO.byMateria.analisi.blocchi[0].dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); }); return K.TOOLS.every(function (T) { return T.units.every(function (u) { return U[u]; }); }) && !SITO.controlla().length; })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
