/* Test dei laboratori del Blocco 6 di Analisi (Taylor). I polinomi proposti si ricontrollano valutando la funzione: (f − P)/h^n → 0 solo per
 * l'opzione giusta. L'algebra degli o piccolo si ricontrolla sul resto vero e, per i prodotti, con la formula a mano; i limiti numericamente. */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js'); global.AnCalc = require('../materie/analisi/core/calc.js'); global.AnGraf = require('../materie/analisi/core/grafico.js');
var A = require('../materie/analisi/b6/atlante.js'), K = A._core, C = AnCalc, ok = 0, ko = 0, i, e, bene = true, info = '', abs = Math.abs, pow = Math.pow, max = Math.max;
function t(n, c, x) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && x !== '' ? '  [' + x + ']' : '')); }
function no(s) { if (bene) { bene = false; info = s; } }
function chiudi(n) { t(n, bene, info); bene = true; info = ''; }
function F(s) { var q = C.formula(s); if (q.errore) throw new Error(s + ': ' + q.errore); return q.f; }
/* polinomio di un'opzione, anche nella variabile h; senza il resto */
function P(s) { return F(s.replace(/ \+ o\(.*$/, '').replace(/h/g, 'x')); }
/* |f − P|/h^n su due passi: deve scendere almeno come h (o essere già trascurabile) */
function buono(f, x0, p, n) { function r(h) { return max(abs(f(x0 + h) - p(h)), abs(f(x0 - h) - p(-h))) / pow(h, n); } var q = max(1, abs(x0)), a = r(0.06 * q), b = r(0.0075 * q); return b < 0.25 * a && b < 5 || b < 1e-5; } // il passo cresce con x₀: per √x in 16 i coefficienti sono piccolissimi
function una(e, f, x0, n) { var b = e.opz.filter(function (o) { return buono(f, x0, P(o), n); }); return b.length === 1 && b[0] === e.opz[e.ok]; }

/* ---------- coefficienti con centro qualunque ---------- */
K.FUNZ.forEach(function (Z) {
 [0, 0.5, -0.4, 1.2].forEach(function (x0) { if (!isFinite(Z.f(x0)) || Z.s === '1/(1 − x)' && x0 > 1) return; var c = K.jet(Z.albero, x0, 6); if (!c || ![1, 2, 3].every(function (n) { return buono(Z.f, x0, function (h) { return K.valP(c, h, n); }, n); })) no(Z.s + ' in ' + x0); });
 var S; try { S = C.sviluppo(Z.albero, 12); } catch (x) { return; } var c = K.jet(Z.albero, 0, 12); if (!S.every(function (q, k) { return abs(C.num(q) - c[k]) < 1e-10; })) no(Z.s + ': diverso dal valore esatto');
});
chiudi('coefficienti di Taylor: centri diversi e confronto con quelli esatti');
['arcsen(x)', 'arccos(x)', 'tgh x', 'senh x', '∛(1 + x)', '(2 + x)^x', 'x^3 − 2x', '1/x^2', '|x − 3|', 'e^(x²)·log(2 + x)', '√(x² + 1)'].forEach(function (s) { var q = C.formula(s), c = K.jet(q.albero, 0.6, 5); if (!c || ![1, 2, 3].every(function (n) { return buono(q.f, 0.6, function (h) { return K.valP(c, h, n); }, n); })) no(s); });
chiudi('coefficienti di funzioni scritte dallo studente');
t('punti in cui il polinomio non esiste', ['1/x', 'log x', '√x', '|x|', '∛x', 'arcsen(1 + x)'].every(function (s) { return K.jet(C.formula(s).albero, 0, 4) === null; }));
(function () { var I = K.vicino(Math.sin, [0, 1], 0, 1, 0.1); t('zona in cui P_1 dista meno di 0,1 dal seno', abs(I[1] - 0.85) < 0.02 && abs(I[0] + 0.85) < 0.02, I); })();

/* ---------- domande su polinomi, ordini, derivate ---------- */
for (i = 0; i < 500; i++) { e = K.genGraf(); if (e.opz.length < 4) continue; var f = F(e.s), n = e.n; if (e.opz[e.ok] !== C.testoSerie(e.coef, 8) || !buono(f, 0, P(e.opz[e.ok]), n)) no(e.s + ' ' + e.opz[e.ok]); if (e.opz.some(function (o, k) { return k !== e.ok && [-2, -0.7, 0.9, 1.7].every(function (x) { return abs(P(o)(x) - P(e.opz[e.ok])(x)) < 1e-9; }); })) no('doppia ' + e.opz.join('|')); }
chiudi('quale polinomio è disegnato');
for (i = 0; i < 400; i++) { e = K.genEsatto(); f = F(e.s); var S = e.S, p = function (x) { return C.valuta(S, x, e.n); }, r = function (k, x) { return abs(f(x) - p(x)) / pow(x, k); }; if (e.opz.length !== 4 || e.opz[e.ok] !== 'n = ' + e.giusto || !(r(e.giusto, 0.1) < 0.7 * r(e.giusto, 0.2)) || !(r(e.giusto + 1, 0.1) > 0.7 * r(e.giusto + 1, 0.2))) no(e.testo + ' ' + e.giusto + ' ' + r(e.giusto, 0.1)); }
chiudi('fino a che ordine è esatto');
/* derivate in 0 con la formula di Cauchy: media di f(ρe^{iθ})e^{−ikθ}/ρ^k, con le funzioni complesse scritte qui */
var Z = { m: function (a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }, exp: function (a) { var r = Math.exp(a[0]); return [r * Math.cos(a[1]), r * Math.sin(a[1])]; }, log: function (a) { return [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])]; }, sin: function (a) { return [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])]; }, cos: function (a) { return [Math.cos(a[0]) * Math.cosh(a[1]), -Math.sin(a[0]) * Math.sinh(a[1])]; }, atan: function (a) { var u = Z.log([1 - a[1], a[0]]), v = Z.log([1 + a[1], -a[0]]); return [(u[1] - v[1]) / 2, -(u[0] - v[0]) / 2]; } };
function cval(T, z) {
 switch (T[0]) { case 'num': return [T[1], 0]; case 'cost': return [Math.E, 0]; case 'x': return z; case 'neg': var a = cval(T[1], z); return [-a[0], -a[1]]; case 'fun': return Z[T[1]](cval(T[2], z)); case '^': if (T[1][0] === 'cost') return Z.exp(cval(T[2], z)); var b = cval(T[1], z), o = [1, 0], k = C.num(C.razionale(T[2])); while (k-- > 0) o = Z.m(o, b); return o; }
 var p = cval(T[1], z), q = cval(T[2], z); return T[0] === '+' ? [p[0] + q[0], p[1] + q[1]] : T[0] === '-' ? [p[0] - q[0], p[1] - q[1]] : Z.m(p, q);
}
for (i = 0; i < 400; i++) {
 e = K.genDer(); var T = C.formula(e.s).albero, s = 0, M = 64, ro = 0.25, fa = 1, j; for (j = 2; j <= e.k; j++) fa *= j; for (j = 0; j < M; j++) { var th = 2 * Math.PI * j / M, w = cval(T, [ro * Math.cos(th), ro * Math.sin(th)]); s += w[0] * Math.cos(e.k * th) + w[1] * Math.sin(e.k * th); } var v = s / M / pow(ro, e.k) * fa;
 var b = e.opz.filter(function (o) { return abs(C.numero(o) - v) < 1e-5 * max(1, abs(v)); }); if (e.opz.length !== 4 || b.length !== 1 || b[0] !== e.opz[e.ok]) no(e.s + ' k = ' + e.k + ': ' + v + ' ' + e.opz.join('|'));
}
chiudi('derivate in 0 dallo sviluppo (formula di Cauchy)');

/* ---------- algebra degli o piccolo ---------- */
var XG = 0.02;
K.LIMITI.forEach(function (L) {
 var a = C.formula(L[0]), b = C.formula(L[1]), m = K.minimo(a.albero, b.albero), es = C.limiteEsatto(C.formula('(' + L[0] + ')/(' + L[1] + ')').albero, '0'), D = K.conO(b.albero, 8), dec = false;
 for (var p = 1; p <= 8; p++) { // il resto promesso è vero: i coefficienti di grado ≤ r coincidono con quelli dello sviluppo esatto
  [[a, L[0]], [b, L[1]]].forEach(function (q) { var P = K.conO(q[0].albero, p), S = C.sviluppo(q[0].albero, 12); for (var k = 0; k <= Math.min(12, P.r); k++) if (!C.uguali(P.S[k], S[k])) no(q[1] + ' ordine ' + p + ' grado ' + k); });
  var v = K.verdetto(K.conO(a.albero, p), D); if (dec && v.ind) no('non monotono ' + L[0]); if (!v.ind) dec = true; if ((p >= m) !== !v.ind) no('minimo ' + L[0]);
  if (!v.ind && (v.lim ? !es.lim || !C.uguali(v.lim, es.lim) : v.no ? !es.no : es.inf !== v.inf)) no('limite ' + L[0]);
 }
});
chiudi('resti e limiti a ogni ordine, per tutti i limiti proposti');
t('sen³x: o(x⁵) con o(x³), o(x⁶) con o(x⁴)', K.conO(C.formula('sen(x)^3').albero, 3).r === 5 && K.conO(C.formula('sen(x)^3').albero, 4).r === 6 && K.testoO(K.conO(C.formula('sen(x)^3').albero, 4)) === 'x³ − x⁵/2 + o(x⁶)');
t('sen(cos x) rifiutato', (function () { try { K.conO(C.formula('sen(cos x)').albero, 3); return false; } catch (x) { return /non tende a 0/.test(x.message); } })());
t('denominatore ridotto a un o piccolo', K.verdetto(K.conO(C.formula('x').albero, 3), K.conO(C.formula('x − sen x').albero, 2)).ind === 'den');
for (i = 0; i < 300; i++) { e = K.genMin(); if (e.opz.length !== 4 || e.opz[e.ok] !== 'n = ' + e.giusto || e.giusto !== K.minimo(C.formula(e.nu).albero, C.formula(e.de).albero)) no(e.testo); }
chiudi('quale ordine basta');
for (i = 0; i < 400; i++) { e = K.genResto(); var g0 = e.a + e.p + (e.b - 1) * e.m, ap = ['', '', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'], tx = g0 > 9 ? 'x' + C.apice(g0) : 'x' + ap[g0]; if (e.opz.length !== 4 || e.giusto !== g0 || e.opz[e.ok] !== 'o(' + tx + ')') no(e.testo + ' ' + e.giusto + ' ≠ ' + g0); }
chiudi('resto di un prodotto: a + p + (b − 1)·m');
for (i = 0; i < 400; i++) {
 e = K.genPar(); if (e.opz.length < 4) continue; var f1 = F(e.s1), f2 = F(e.s2), d = F(e.den); b = e.opz.filter(function (o) { var m = /^a = (.+), limite (.+)$/.exec(o), a = C.numero(m[1]), l = C.numero(m[2]); return [1e-3, -1e-3].every(function (x) { return abs((f1(x) - a * f2(x)) / d(x) - l) < 0.05 * max(1, abs(l)); }); });
 if (b.length !== 1 || b[0] !== e.opz[e.ok]) no(e.testo + ' ' + e.opz.join('|') + ' → ' + b);
}
chiudi('limiti con parametro');

/* ---------- palestra ---------- */
for (i = 0; i < 1200; i++) { e = K.genSvil(); if (e.opz.length < 4) continue; if (!una(e, F(e.s), 0, e.n)) no(e.s + ': ' + e.opz.join(' | ') + ' → ' + e.opz[e.ok]); }
chiudi('sviluppi della palestra');
for (i = 0; i < 1200; i++) { e = K.genLim(); var nu = F(e.num), de = F(e.den), y = [0.03, 0.015].map(function (x) { return (nu(x) / de(x) + nu(-x) / de(-x)) / 2; }), z = (4 * y[1] - y[0]) / 3; if (abs(z - e.atteso) > 0.01 * max(0.3, abs(e.atteso)) || abs(C.numero(e.esatto) - e.atteso) > 1e-12) no(e.testo + ' ' + e.esatto + ' ' + z); }
chiudi('limiti della palestra');
for (i = 0; i < 800; i++) { e = K.genParte(); f = F(e.s); b = e.opz.filter(function (o) { var p = P(o); return [0.004, -0.004].every(function (x) { return abs(f(x) / p(x) - 1) < 0.1; }); }); if (e.opz.length !== 4 || b.length !== 1 || b[0] !== e.opz[e.ok]) no(e.s + ' ' + e.opz.join('|') + ' → ' + b); }
chiudi('parti principali');
for (i = 0; i < 800; i++) { e = K.genCentro(); if (e.opz.length < 4) continue; if (!una(e, F(e.s), e.x0, e.n)) no(e.s + ' in ' + e.x0 + ': ' + e.opz.join(' | ')); }
chiudi('sviluppi con centro x₀');
var tot = {}; ['genGraf', 'genEsatto', 'genDer', 'genMin', 'genResto', 'genPar', 'genSvil', 'genParte', 'genCentro'].forEach(function (g) { var c = 0; for (i = 0; i < 300; i++) if (K[g]().opz.length === 4) c++; tot[g] = c; });
t('quattro opzioni quasi sempre (altrimenti si rigenera)', Object.keys(tot).every(function (g) { return tot[g] > 200; }), JSON.stringify(tot));
t('ogni strumento ha un\'unità del blocco', (function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi/materia.js'); require('../materie/analisi/b6/dati.js'); var U = {}; SITO.byMateria.analisi.blocchi[0].dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); }); return K.TOOLS.every(function (T) { return T.units.every(function (u) { return U[u]; }); }) && !SITO.controlla().length; })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
