/* Analisi · Blocco 6 · Laboratori sugli sviluppi di Taylor (lezioni 35–40).
 * (1) taylor: Taylor passo per passo. Il grafico di f e del polinomio P_n con centro x₀ a scelta, il resto f − P_n e il suo rapporto con (x − x₀)^n;
 * (2) ordine: fino a che ordine? Si sceglie l'ordine degli sviluppi al numeratore e al denominatore di un limite e si vede con quale o piccolo
 *     escono i conti: conO(albero, p) fa l'algebra degli o piccolo (somme, prodotti, composizioni) con coefficienti esatti;
 * (3) palestra: sviluppi, limiti, parti principali e centri x₀ con numeri sempre nuovi, e lo sviluppo di una funzione scritta dallo studente.
 * jet(albero, x₀, N) calcola i coefficienti in virgola mobile con centro qualunque; i coefficienti esatti in 0 vengono da AnCalc.sviluppo.
 * I test ricontrollano tutto valutando le funzioni: (f − P_n)/h^n deve andare a 0. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var C = g.AnCalc || (typeof require !== 'undefined' ? require('../core/calc.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('../core/grafico.js') : null);
var COL = R.COL, h = U.h, f3 = function (x) { return N.fmt(x, 3); }, f4 = function (x) { return N.fmt(x, 4); };

/* ================= coefficienti di Taylor con centro qualunque (virgola mobile) ================= */
function mul(a, b) { return a.map(function (_, k) { var s = 0; for (var j = 0; j <= k; j++) s += a[j] * b[k - j]; return s; }); }
function div(a, b) { if (b[0] === 0) throw 0; var o = []; a.forEach(function (x, k) { for (var j = 1; j <= k; j++) x -= b[j] * o[k - j]; o.push(x / b[0]); }); return o; }
function jexp(a) { var o = [Math.exp(a[0])]; for (var k = 1; k < a.length; k++) { var s = 0; for (var j = 1; j <= k; j++) s += j * a[j] * o[k - j]; o.push(s / k); } return o; }
function jlog(a) { if (!(a[0] > 0)) throw 0; var o = [Math.log(a[0])]; for (var k = 1; k < a.length; k++) { var s = 0; for (var j = 1; j < k; j++) s += j * o[j] * a[k - j]; o.push((a[k] - s / k) / a[0]); } return o; }
function jpot(a, r) { // a^r, a(0) ≠ 0
 if (a[0] === 0) throw 0; var o = [Math.pow(a[0], r)]; for (var k = 1; k < a.length; k++) { var s = 0; for (var j = 1; j <= k; j++) s += (r * j - (k - j)) * a[j] * o[k - j]; o.push(s / (k * a[0])); } return o;
}
function jsc(a, iper) { // seno e coseno (o iperbolici) insieme
 var s = [iper ? Math.sinh(a[0]) : Math.sin(a[0])], c = [iper ? Math.cosh(a[0]) : Math.cos(a[0])]; for (var k = 1; k < a.length; k++) { var x = 0, y = 0; for (var j = 1; j <= k; j++) { x += j * a[j] * c[k - j]; y += j * a[j] * s[k - j]; } s.push(x / k); c.push((iper ? y : -y) / k); } return [s, c];
}
function integra(d, a, v0) { return d.map(function (_, k) { return k ? d[k - 1] / k : v0; }); }
function deriva(a) { return a.map(function (_, k) { return k + 1 < a.length ? (k + 1) * a[k + 1] : 0; }); }
function jet(A, x0, n) {
 function costante(v) { var o = [v]; while (o.length <= n) o.push(0); return o; }
 function v(A) {
  var a, b, z;
  switch (A[0]) {
   case 'num': return costante(A[1]); case 'cost': return costante(A[1] === 'e' ? Math.E : Math.PI); case 'x': z = costante(x0); if (n) z[1] = 1; return z; case 'neg': return v(A[1]).map(function (t) { return -t; });
   case 'fun': a = v(A[2]);
    switch (A[1]) {
     case 'exp': return jexp(a); case 'log': return jlog(a); case 'sin': return jsc(a)[0]; case 'cos': return jsc(a)[1]; case 'sinh': return jsc(a, true)[0]; case 'cosh': return jsc(a, true)[1];
     case 'tan': z = jsc(a); return div(z[0], z[1]); case 'tanh': z = jsc(a, true); return div(z[0], z[1]); case 'sqrt': if (!(a[0] > 0)) throw 0; return jpot(a, 0.5);
     case 'cbrt': if (a[0] < 0) return jpot(a.map(function (t) { return -t; }), 1 / 3).map(function (t) { return -t; }); return jpot(a, 1 / 3); case 'abs': if (a[0] === 0) throw 0; return a[0] < 0 ? a.map(function (t) { return -t; }) : a;
    }
    z = mul(a, a); if (A[1] === 'atan') { z[0] += 1; return integra(div(deriva(a), z), a, Math.atan(a[0])); }
    z = z.map(function (t, k) { return (k ? 0 : 1) - t; }); if (!(z[0] > 0)) throw 0; z = integra(div(deriva(a), jpot(z, 0.5)), a, Math.asin(a[0])); if (A[1] === 'acos') { z = z.map(function (t) { return -t; }); z[0] = Math.acos(a[0]); } return z;
   case '^':
    if (A[1][0] === 'cost' && A[1][1] === 'e') return jexp(v(A[2])); a = v(A[1]); b = v(A[2]);
    if (b.slice(1).every(function (t) { return t === 0; })) { if (Math.floor(b[0]) === b[0] && Math.abs(b[0]) <= 60) { z = costante(1); for (var i = 0; i < Math.abs(b[0]); i++) z = mul(z, a); return b[0] < 0 ? div(costante(1), z) : z; } if (!(a[0] > 0)) throw 0; return jpot(a, b[0]); }
    return jexp(mul(b, jlog(a)));
  }
  a = v(A[1]); b = v(A[2]); if (A[0] === '*') return mul(a, b); if (A[0] === '/') return div(a, b); return a.map(function (t, k) { return A[0] === '+' ? t + b[k] : t - b[k]; });
 }
 try { var o = v(A); return o.every(isFinite) ? o : null; } catch (e) { return null; }
}
function valP(c, t, n) { var s = 0; for (var k = Math.min(n, c.length - 1); k >= 0; k--) s = s * t + c[k]; return s; }
/* polinomio scritto con i coefficienti decimali e la variabile h o x */
function testoDec(c, n, v) { var t = ''; for (var k = 0; k <= n; k++) { var a = c[k]; if (Math.abs(a) < 1e-12) continue; var p = k === 0 ? '' : k === 1 ? v : v + C.apice(k), m = Math.abs(a), u = Math.abs(m - 1) < 1e-12 && k; t += (t ? (a < 0 ? ' − ' : ' + ') : a < 0 ? '−' : '') + (u ? '' : f4(m) + (k ? '·' : '')) + p; } return t || '0'; }
function resto(n, v) { return 'o(' + (n === 0 ? '1' : n === 1 ? v : v + C.apice(n)) + ')'; }
function ser(s, n) { return C.sviluppo(C.formula(s).albero, n); }

/* ================= 1 · Taylor passo per passo ================= */
var FUNZ = [
 { s: 'sen x', vista: [-8, 8, -3, 3], nota: 'Più termini prendi, più il polinomio segue il seno lontano da 0: qui funziona per ogni x. I polinomi di ordine 3 e 4 sono uguali, perché il termine x⁴ manca.' },
 { s: 'cos x', vista: [-8, 8, -3, 3], nota: 'Solo potenze pari: passando da n pari a n + 1 non cambia niente.' },
 { s: 'e^x', vista: [-4, 4, -2, 12], nota: 'Tutti i coefficienti 1/k! sono positivi. A sinistra il polinomio prima o poi se ne va a ±∞, mentre e^x tende a 0.' },
 { s: 'log(1 + x)', vista: [-1.5, 4, -3, 3], nota: 'Oltre x = 1 aumentare l\'ordine peggiora le cose: Taylor è un\'informazione vicino al centro, non dappertutto.' },
 { s: 'arctg x', vista: [-4, 4, -2.5, 2.5], nota: 'La funzione è definita e regolare su tutto ℝ, eppure i polinomi la seguono solo tra −1 e 1.' },
 { s: '1/(1 − x)', vista: [-3, 3, -4, 8], nota: '1 + x + x² + …: funziona solo tra −1 e 1.' },
 { s: '√(1 + x)', vista: [-1.5, 5, -1, 3], nota: 'È (1 + x)^(1/2): coefficienti binomiali con α = 1/2.' },
 { s: 'tg x', vista: [-3, 3, -4, 4], nota: 'Dispari come il seno, ma con il segno + davanti a x³/3.' },
 { s: 'sen(x²)', vista: [-3.5, 3.5, -2.5, 2.5], nota: 'x² − x⁶/6 + …: tra un termine e l\'altro mancano molti gradi, quindi x² è già esatto fino all\'ordine 5.' },
 { s: 'cosh x', vista: [-4, 4, -2, 12], nota: 'Gli stessi termini del coseno, ma tutti con il segno +.' },
 { s: 'sen(cos x)', vista: [-5, 5, -2, 2], nota: 'In 0 vale sen 1 e non 0: i coefficienti contengono sen 1 e cos 1. Con x − x³/6 al posto del seno si sbaglierebbe già il primo termine.' }
];
FUNZ.forEach(function (F) { var q = C.formula(F.s); F.f = q.f; F.albero = q.albero; });
/* intervallo attorno a x₀ in cui |f − P_n| ≤ tol */
function vicino(f, c, x0, n, tol) { function lato(s) { for (var i = 1; i <= 2000; i++) { var t = s * i * 0.01, y = f(x0 + t); if (!(Math.abs(y - valP(c, t, n)) <= tol)) return s * (i - 1) * 0.01; } return s * Infinity; } return [x0 + lato(-1), x0 + lato(1)]; }
var BASE0 = ['sen x', 'cos x', 'e^x', 'log(1 + x)', 'arctg x', '1/(1 − x)', '√(1 + x)', 'tg x', 'cosh x', 'senh x', 'sen(x²)', '1/(1 + x²)', 'e^(−x)', 'cos(2x)'];
function trovaF(s) { return FUNZ.filter(function (F) { return F.s === s; })[0]; }
function taglia(S, n) { return S.map(function (c, k) { return k <= n ? c : C.F(0); }); }
function cambia(S, k, c) { var o = S.slice(); o[k] = c; return o; }
function primoDopo(S, n) { for (var k = n + 1; k < S.length; k++) if (!C.nullo(S[k])) return k; return Infinity; }
/* polinomi sbagliati ma verosimili: segno, fattore o coefficiente sbagliati in un termine non costante */
function sbagliati(S, n) {
 var o = [], F = C.F; for (var k = 1; k <= n; k++) { var c = S[k]; if (C.nullo(c)) { o.push(cambia(S, k, F(1, k + 1))); continue; } if (k > 1) { o.push(cambia(S, k, C.per(c, -1))); o.push(cambia(S, k, C.per(c, 2))); o.push(cambia(S, k, C.per(c, F(1, k)))); o.push(cambia(S, k, C.per(c, k))); o.push(cambia(S, k, F(0))); } else if (n < 3) o.push(cambia(S, k, C.per(c, -1))); }
 return U.mescola(o);
}
function opzS(S, n, conResto, v) { var t = function (z) { return C.testoSerie(taglia(z, n), n, conResto, v); }; return U.opzioni(t(S), sbagliati(S, n).map(t)); }
function genGraf() {
 var s = U.pick(BASE0), F = trovaF(s), q = C.formula(s), n = U.rnd(1, 5), S = C.sviluppo(q.albero, 8); while (n < 5 && C.nullo(S[n])) n++;
 if (C.nullo(S[n])) return { opz: [] }; var P = taglia(S, n), t = function (z) { return C.testoSerie(z, 8); }, d = [];
 d.push(t(cambia(P, n, C.per(S[n], -1)))); var m = primoDopo(S, n); if (m < 8) d.push(t(taglia(S, m))); for (var k = n - 1; k >= 0; k--) if (!C.nullo(S[k])) { d.push(t(taglia(S, k))); d.push(t(cambia(P, k, C.per(S[k], -1)))); break; } d.push(t(cambia(P, n, C.per(S[n], 3))));
 var o = U.opzioni(t(P), U.mescola(d)); return { tipo: 'tgraf', tool: 'tgraf', s: s, n: n, coef: P, opz: o.opz, ok: o.ok, testo: 'La curva gialla è un polinomio di Taylor in 0 di f(x) = ' + s + '. Quale?', sol: s + ' = ' + C.testoSerie(S, n, true) + '. Guarda il comportamento lontano da 0 (grado e segno del termine più alto) e quanto la curva resta attaccata a f.', vista: F ? F.vista : [-4, 4, -4, 4] };
}
function genEsatto() {
 var s = U.pick(['sen x', 'cos x', 'arctg x', 'tg x', 'cosh x', 'senh x', 'sen(x²)', 'cos(x²)', 'e^(x²)', '1/(1 + x²)', 'x·sen x', 'log(1 + x³)', 'log(1 + x)', 'e^x']), S = ser(s, 14), n = U.rnd(1, 4), k = 0; while (C.nullo(S[n])) n++; k = primoDopo(S, n); var gi = k - 1;
 var o = U.opzioni('n = ' + gi, U.mescola([gi + 1, n === gi ? gi + 2 : n, gi - 1 > 0 && gi - 1 !== n ? gi - 1 : gi + 3, gi + 2, gi + 4]).map(function (z) { return 'n = ' + z; })); return { tipo: 'tesatto', tool: 'tesatto', s: s, S: S, n: n, giusto: gi, opz: o.opz, ok: o.ok, testo: s + ' = ' + C.testoSerie(S, n) + ' + o(x^n) per x → 0. Qual è il più grande n per cui è vero?', sol: 'Il primo termine lasciato fuori è ' + C.testoSerie(cambia(taglia(S, 0).map(function () { return C.F(0); }), k, S[k])) + ', che è ' + resto(gi, 'x') + ' ma non ' + resto(k, 'x') + '.' };
}
function fatt(n) { return n < 2 ? 1 : n * fatt(n - 1); }
function genDer() {
 var a = U.rnd(1, 3), b = U.pick([1, 1, 2, -1, 3]), w = U.pick(['sen', 'cos', 'e^', 'log', 'arctg', 'sen2']), arg = ax(b), s = { sen: 'sen(' + arg + ')', cos: 'cos(' + arg + ')', 'e^': 'e^(' + arg + ')', log: 'log(1 ' + (b < 0 ? '− ' + ax(-b) : '+ ' + arg) + ')', arctg: 'arctg(' + arg + ')', sen2: 'sen(x²)' }[w], T = (a === 1 ? 'x' : 'x' + C.apice(a)) + '·' + s, S = ser(T, 8), k = U.rnd(a + 1, 6);
 var v = C.per(S[k], fatt(k)), c = S[k], o = U.opzioni(C.testo(v), U.mescola([C.testo(c), C.testo(C.per(c, fatt(k - 1))), C.testo(C.per(v, -1)), C.testo(C.per(c, fatt(k - a))), '0', '1', C.testo(k), C.testo(fatt(k)), '−1']));
 return { tipo: 'tder', tool: 'tder', s: T, k: k, giusto: C.num(v), opz: o.opz, ok: o.ok, testo: 'Senza derivare: quanto vale f^{(' + k + ')}(0) (derivata di ordine ' + k + ') per f(x) = ' + T + '?', sol: 'f(x) = ' + C.testoSerie(S, k, true) + '. Il coefficiente di x' + C.apice(k) + ' è ' + C.testo(c) + ' = f^{(' + k + ')}(0)/' + k + '!, quindi f^{(' + k + ')}(0) = ' + fatt(k) + '·' + (c.n < 0n || c.d !== 1n ? '(' + C.testo(c) + ')' : C.testo(c)) + ' = ' + C.testo(v) + '.' };
}

/* ================= 2 · l'algebra degli o piccolo ================= */
/* {S, r}: polinomio S (coefficienti esatti) più un resto o(x^r); r = Infinity se non c'è resto. I termini di grado > r sono assorbiti dal resto. */
var LUN = 40, ZERO = C.F(0);
function vuota() { var o = []; while (o.length <= LUN) o.push(ZERO); return o; }
function pulisci(S, r) { return { S: S.map(function (c, k) { return k > r ? ZERO : c; }), r: r }; }
function ordO(P) { return Math.min(C.ordine(P.S), P.r); }
function oPiu(P, Q, s) { return pulisci(P.S.map(function (c, k) { return s < 0 ? C.meno(c, Q.S[k]) : C.piu(c, Q.S[k]); }), Math.min(P.r, Q.r)); }
function oPer(P, Q) { return pulisci(C.sPer(P.S, Q.S), Math.min(P.r + ordO(Q), Q.r + ordO(P))); }
function oCost(c) { var S = vuota(); S[0] = typeof c === 'object' ? c : C.F(c); return { S: S, r: Infinity }; }
var COEF = { sin: 1, cos: 1, exp: 1, sinh: 1, cosh: 1, atan: 1, asin: 1, tan: 1, tanh: 1, log1p: 1 }, MEMO = {};
function coef(nome) { if (!MEMO[nome]) { var t = ['fun', nome === 'log1p' ? 'log' : nome, nome === 'log1p' ? ['+', ['num', 1, '1'], ['x']] : ['x']]; MEMO[nome] = C.sviluppo(t, 20); } return function (k) { return MEMO[nome][k]; }; }
/* c(0) + c(1) y + … + c(p) y^p + o(y^p) con y = P → 0 */
function oComp(c, P, p) { if (!C.nullo(P.S[0])) throw new Error('la parte interna non tende a 0: lo sviluppo in 0 non si può usare.'); var o = oCost(c(0)), y = oCost(1); for (var k = 1; k <= p; k++) { y = oPer(y, P); if (!C.nullo(c(k))) o = oPiu(o, { S: y.S.map(function (z) { return C.per(z, c(k)); }), r: y.r }, 1); } return pulisci(o.S, Math.min(o.r, p * ordO(P))); }
/* p = ordine a cui si ferma ogni sviluppo elementare; usate = elenco degli sviluppi adoperati */
function conO(A, p, usate) {
 function nota(nome, c, arg) { if (!usate) return; var y = arg[0] === 'x' ? 'x' : 'y', S = vuota(); for (var k = 0; k <= p; k++) S[k] = c(k); var t = nome.replace('y', y) + ' = ' + C.testoSerie(S, p, true, y); if (usate.indexOf(t) < 0) usate.push(t); }
 var NM = { sin: 'sen y', cos: 'cos y', exp: 'e^y', sinh: 'senh y', cosh: 'cosh y', atan: 'arctg y', asin: 'arcsen y', tan: 'tg y', tanh: 'tgh y' };
 function base1(P) { return oPiu(P, oCost(1), -1); }
 function interno(B) { // argomento di log e radici scritto come 1 + y: se è già "1 + x" la variabile è x
  return B[0] === '+' && B[1][0] === 'num' && B[1][1] === 1 && B[2][0] === 'x' ? ['x'] : ['y']; }
 function v(A) {
  var q = C.razionale(A), a, r, c, z; if (q) return oCost(q);
  switch (A[0]) {
   case 'x': a = vuota(); a[1] = C.F(1); return { S: a, r: Infinity }; case 'neg': return oPiu(oCost(0), v(A[1]), -1); case 'num': case 'cost': throw new Error('qui servono coefficienti razionali.');
   case '+': return oPiu(v(A[1]), v(A[2]), 1); case '-': return oPiu(v(A[1]), v(A[2]), -1); case '*': return oPer(v(A[1]), v(A[2]));
   case '/': r = C.razionale(A[2]); if (!r) throw new Error('scrivi numeratore e denominatore nelle due caselle, senza altre frazioni dentro.'); return oPer(v(A[1]), oCost(C.diviso(1, r)));
   case 'fun':
    if (A[1] === 'log') { z = base1(v(A[2])); nota('log(1 + y)', coef('log1p'), interno(A[2])); return oComp(coef('log1p'), z, p); }
    if (A[1] === 'sqrt' || A[1] === 'cbrt') { c = C.binom(C.F(1, A[1] === 'sqrt' ? 2 : 3)); nota((A[1] === 'sqrt' ? '√' : '∛') + '(1 + y)', c, interno(A[2])); return oComp(c, base1(v(A[2])), p); }
    if (!COEF[A[1]]) throw new Error('funzione non prevista qui.'); nota(NM[A[1]], coef(A[1]), A[2]); return oComp(coef(A[1]), v(A[2]), p);
   case '^':
    if (A[1][0] === 'cost' && A[1][1] === 'e') { nota('e^y', coef('exp'), A[2]); return oComp(coef('exp'), v(A[2]), p); }
    r = C.razionale(A[2]); if (!r) throw new Error('l\'esponente deve essere un numero.');
    if (r.d === 1n && r.n >= 0n) { if (r.n > 20n) throw new Error('esponente troppo grande.'); a = v(A[1]); z = oCost(1); for (var i = 0n; i < r.n; i++) z = oPer(z, a); return z; }
    c = C.binom(r); nota('(1 + y)^{' + C.testo(r) + '}', c, interno(A[1])); return oComp(c, base1(v(A[1])), p);
  }
 }
 return v(A);
}
function apiceR(r) { return resto(r, 'x'); }
function testoO(P) { if (P.r === Infinity) { var i = LUN; while (i > 0 && C.nullo(P.S[i])) i--; return C.testoSerie(P.S, i); } if (C.ordine(P.S) === Infinity) return apiceR(P.r); return C.testoSerie(P.S, Math.min(P.r, LUN)) + ' + ' + apiceR(P.r); }
/* che cosa si può concludere dal quoziente di due sviluppi con resto, per x → 0 */
function verdetto(P, Q) {
 var a = C.ordine(P.S), b = C.ordine(Q.S); if (b === Infinity) return { ind: 'den' };
 if (a === Infinity) return P.r === Infinity || P.r >= b ? { lim: ZERO } : { ind: 'num', r: P.r, b: b };
 if (a > b) return { lim: ZERO }; var c = C.diviso(P.S[a], Q.S[b]); if (a === b) return { lim: c }; return (b - a) % 2 ? { no: true } : { inf: C.num(c) > 0 ? 1 : -1 };
}
function deciso(v) { return !v.ind; }
function dirVer(v) { return v.lim ? C.testo(v.lim) : v.no ? 'non esiste (+∞ da un lato, −∞ dall\'altro)' : v.inf > 0 ? '+∞' : '−∞'; }
/* il più piccolo ordine che basta al numeratore (denominatore sviluppato quanto serve) */
function minimo(nu, de) { for (var p = 1; p <= 10; p++) if (deciso(verdetto(conO(nu, p), conO(de, 12)))) return p; return null; }
var LIMITI = [['x·(e^x − cos x − x) + x³', 'x³'], ['sen(x)^2 − log(1 + x)^2', 'sen x − arctg x'], ['sen x − x', 'x³'], ['tg x − sen x', 'x³'], ['cos x − e^(−x²/2)', 'x⁴'], ['e^x + cos(x)^2 − 2 − x', 'x² + sen(x)^10'], ['sen(x)^3 − x³', 'x⁵'], ['e^(sen x) − e^x', 'x³'], ['x·cos x − sen x', 'x − arctg x'], ['senh x − sen x', 'x²·tgh x'], ['log(cos x)', 'x²'], ['√(1 + x) − 1 − x/2', 'x·log(1 + x)'], ['x − sen x', 'x⁴'], ['log(1 + x) − x + x²/2', 'x²·sen x'], ['1 − cos x − x²/2', 'x²·(e^x − 1 − x)'], ['arctg(x) − sen x', 'x³'], ['x·sen x − log(1 + x²)', 'x⁴']];
function genMin() {
 var L = U.pick(LIMITI.filter(function (z) { return z[0].indexOf('^3 − x³') < 0; })), nu = C.formula(L[0]).albero, de = C.formula(L[1]).albero, m = minimo(nu, de), D = conO(de, 12), b = C.ordine(D.S), v = verdetto(conO(nu, m), D), prima = m > 1 ? conO(nu, m - 1) : null;
 var o = U.opzioni('n = ' + m, U.mescola([m - 1, m + 1, m - 2, m + 2, m + 3].filter(function (z) { return z > 0; })).map(function (z) { return 'n = ' + z; }));
 return { tipo: 'omin', tool: 'omin', nu: L[0], de: L[1], giusto: m, opz: o.opz, ok: o.ok, testo: 'lim_{x→0} (' + L[0] + ')/(' + L[1] + '). Sviluppi tutte le funzioni del numeratore con resto o(x^n): qual è il più piccolo n che basta per concludere?', sol: 'Il denominatore si comporta come ' + C.testoSerie(D.S, b) + '. ' + (prima ? 'Con n = ' + (m - 1) + ' il numeratore viene ' + testoO(prima) + ': diviso per il denominatore non si può concludere. ' : '') + 'Con n = ' + m + ' viene ' + testoO(conO(nu, m)) + ' e il limite ' + (v.lim ? 'è ' : '') + dirVer(v) + '.' };
}
var MATT = { 'sen(x)': [1, 'sen x'], 'log(1 + x)': [1, 'log(1 + x)'], '(1 − cos x)': [2, 'cos x'], '(e^x − 1)': [1, 'e^x'], 'arctg(x)': [1, 'arctg x'], '(cosh(x) − 1)': [2, 'cosh x'] };
function genResto() {
 var w = U.pick(Object.keys(MATT)), m = MATT[w][0], a = U.rnd(0, 2), b = U.rnd(a ? 1 : 2, 3), p = U.rnd(m, m + 2), s = (a ? (a === 1 ? 'x' : 'x²') + '·' : '') + w + (b > 1 ? '^' + b : ''), P = conO(C.formula(s).albero, p), r = P.r, S = ser(MATT[w][1], 8);
 var mostra = (a ? (a === 1 ? 'x' : 'x²') + '·' : '') + (b === 1 ? w : w[0] === '(' ? w + C.apice(b) : '(' + w + ')' + C.apice(b)), o = U.opzioni(resto(r, 'x'), U.mescola([p, p * b, a + p, r + 1, r - 1, r + 2, p * b + a].filter(function (z) { return z > 0; })).map(function (z) { return resto(z, 'x'); }));
 return { tipo: 'oresto', tool: 'oresto', s: s, a: a, b: b, m: m, p: p, giusto: r, opz: o.opz, ok: o.ok, testo: 'Usi ' + MATT[w][1] + ' = ' + C.testoSerie(S, p, true) + ' per calcolare ' + mostra + '. Con quale resto puoi scrivere il risultato?', sol: 'Il fattore vale circa ' + (m === 1 ? 'x' : 'x²/2') + '. Nel prodotto il resto più grande è ' + resto(p, 'x') + ' moltiplicato per la parte principale di tutti gli altri fattori' + (a + (b - 1) * m ? ' (di ordine ' + (a + (b - 1) * m) + ')' : '') + ': esce ' + resto(r, 'x') + ', cioè ' + mostra + ' = ' + testoO(P) + '.' };
}
var PRIMI = { 'sen': function (b) { return 'sen(' + ax(b) + ')'; }, 'tg': function (b) { return 'tg(' + ax(b) + ')'; }, 'arctg': function (b) { return 'arctg(' + ax(b) + ')'; }, 'log': function (b) { return 'log(1 ' + (b < 0 ? '− ' + ax(-b) : '+ ' + ax(b)) + ')'; }, 'exp': function (b) { return 'e^(' + ax(b) + ') − 1'; }, 'senh': function (b) { return 'senh(' + ax(b) + ')'; }, 'arcsen': function (b) { return 'arcsen(' + ax(b) + ')'; } };
function ax(a) { return a === 1 ? 'x' : a === -1 ? '−x' : C.testo(a) + 'x'; }
function genPar() {
 var K = Object.keys(PRIMI), b = U.rnd(1, 4), c = U.pick([1, 1, 2]), f1 = U.pick(['exp', 'log']), f2 = U.pick(K.filter(function (z) { return z !== f1; })), s1 = PRIMI[f1](b), s2 = PRIMI[f2](c), a = C.F(b, c), S = C.sMeno(ser(s1, 4), ser(s2, 4).map(function (z) { return C.per(z, a); }));
 var d = U.pick(['x²', 'x·sen x', 'x·log(1 + x)']), L = S[2]; if (C.nullo(L)) return { opz: [] }; var t = function (a, L) { return 'a = ' + C.testo(a) + ', limite ' + C.testo(L); };
 var o = U.opzioni(t(a, L), U.mescola([t(a, C.per(L, 2)), t(a, C.per(L, -1)), t(a, 0), t(C.F(c, b), L), t(C.per(a, -1), L), t(a, C.F(b * b, 2))])), f2p = f2 === 'exp' ? '(' + s2 + ')' : s2;
 return { tipo: 'opar', tool: 'opar', s1: s1, s2: s2, den: d, a: C.num(a), L: C.num(L), opz: o.opz, ok: o.ok, testo: 'Per quale a il limite per x → 0 di (' + s1 + ' − a·' + f2p + ')/(' + d + ') è finito, e quanto vale?', sol: s1 + ' = ' + C.testoSerie(ser(s1, 2), 2, true) + '; ' + s2 + ' = ' + C.testoSerie(ser(s2, 2), 2, true) + '. Il termine in x si cancella solo se a = ' + C.testo(a) + ' (altrimenti il limite non esiste), e resta ' + C.testoSerie([ZERO, ZERO, L], 2, true) + '. Il denominatore è x² + o(x²).' };
}

/* ================= 3 · palestra ================= */
function genSvil() {
 var a = U.pick([1, 1, 2, 3, -1, -2]), b = U.pick([1, 2, 3]), k = U.rnd(0, 13), p = function (b, z) { return (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + z; }, s, n = 3;
 s = ['e^(' + ax(a) + ')·cos(' + ax(b) + ')', 'e^(' + ax(a) + ')·sen(' + ax(b) + ')', 'log(1' + p(a, 'x') + ')·cos x', 'sen(x' + p(a, 'x²') + ')', '√(1' + p(a, 'x') + ')', '1/(1' + p(a, 'x') + ')', 'e^(sen(' + ax(b) + '))', 'log(1 + sen(' + ax(b) + '))', 'sen(' + ax(b) + ')/(1' + p(a, 'x') + ')', '(1' + p(a, 'x') + ')^(1/3)', 'cos(sen(' + ax(b) + '))', 'tg(' + ax(b) + ')' + p(a, 'x²'), '1/cos(' + ax(b) + ')', 'e^(x' + p(a, 'x²') + ')'][k]; if (k === 10 || k === 12) n = 4;
 var S = ser(s, n), o = opzS(S, n, true); return { tipo: 'psvil', tool: 'psvil', s: s, n: n, opz: o.opz, ok: o.ok, testo: 'Sviluppo in 0 all\'ordine ' + n + ' di f(x) = ' + s + ':', sol: ['Si moltiplicano i due sviluppi tenendo solo i termini di grado ≤ ' + n + '.', 'Si moltiplicano i due sviluppi tenendo solo i termini di grado ≤ ' + n + '.', 'Si moltiplicano i due sviluppi tenendo solo i termini di grado ≤ ' + n + '.', 'y = x' + p(a, 'x²') + ' tende a 0: sen y = y − y³/6 + o(y³).', '(1 + y)^{1/2} = 1 + y/2 − y²/8 + y³/16 + o(y³) con y = ' + ax(a) + ': le potenze di y contengono anche il coefficiente.', '1/(1 + y) = 1 − y + y² − y³ + o(y³) con y = ' + ax(a) + '.', 'e^y = 1 + y + y²/2 + y³/6 con y = sen(' + ax(b) + ') all\'ordine 3.', 'log(1 + y) = y − y²/2 + y³/3 con y = sen(' + ax(b) + ') all\'ordine 3.', 'Si moltiplica lo sviluppo del seno per 1 − y + y² − … con y = ' + ax(a) + '.', '(1 + y)^{1/3} = 1 + y/3 − y²/9 + 5y³/81 + o(y³) con y = ' + ax(a) + '.', 'cos y = 1 − y²/2 + y⁴/24 con y = sen(' + ax(b) + ') → 0; y² va calcolato fino al grado 4.', 'tg y = y + y³/3 + o(y³) con y = ' + ax(b) + '.', '1/(1 + y) = 1 − y + y² con y = cos(' + ax(b) + ') − 1, fino al grado 4.', 'e^y = 1 + y + y²/2 + y³/6 con y = x' + p(a, 'x²') + ': y² e y³ danno contributi al grado 3.'][k] + ' Risultato: ' + C.testoSerie(S, n, true) + '.' };
}
function genLim() {
 for (var giri = 0; giri < 200; giri++) {
  var K = Object.keys(PRIMI), w = U.rnd(0, 3), b = U.rnd(1, 3), s, d, z;
  if (w === 0) { var f1 = U.pick(K), f2 = U.pick(K); if (f1 === f2) continue; s = PRIMI[f1](b) + ' − ' + (f2 === 'exp' ? '(' + PRIMI[f2](b) + ')' : PRIMI[f2](b)); }
  if (w === 1) { f1 = U.pick(['sen', 'tg', 'arctg', 'senh', 'arcsen']); s = PRIMI[f1](b) + ' − ' + ax(b); } if (w === 2) { f1 = U.pick(['sen', 'log', 'arctg']); s = 'x·' + (f1 === 'exp' ? '(' + PRIMI[f1](b) + ')' : PRIMI[f1](b)) + ' − ' + U.pick(['log(1 + ' + (b === 1 ? '' : b) + 'x²)', 'sen(' + (b === 1 ? '' : b) + 'x²)', (b === 1 ? '' : b) + 'x²']); }
  if (w === 3) s = 'cos(' + ax(b) + ') − ' + U.pick(['1 + ' + C.testoSerie([ZERO, ZERO, C.F(b * b, 2)]), 'e^(−' + (b === 2 ? '2x²' : b === 1 ? 'x²/2' : '9x²/2') + ')', 'cosh(' + ax(b) + ')']);
  var S = ser(s, 8), k = C.ordine(S); if (k > 4 || k < 2) continue; d = U.pick({ 2: ['x²', 'x·sen x', 'x·(e^x − 1)', '1 − cos x', 'x·log(1 + 2x)'], 3: ['x³', 'x²·sen x', 'x − sen x', 'x − arctg x', 'x·(1 − cos x)', 'tg x − sen x'], 4: ['x⁴', 'x·(x − sen x)', 'x²·(1 − cos x)', '(1 − cos x)^2', 'x³·log(1 + x)'] }[k]); z = ser(d, 8); var L = C.diviso(S[k], z[k]); if (L.d > 60n) continue;
  return { tipo: 'plim', tool: 'plim', num: s, den: d, forma: 'num', atteso: C.num(L), tol: 0.005, esatto: C.testo(L), testo: 'Calcola il limite per x → 0 di (' + s + ')/(' + d + '). Puoi rispondere con una frazione, come −1/6.', sol: 'Numeratore: ' + C.testoSerie(S, k, true) + '. Denominatore: ' + C.testoSerie(z, k, true) + '. Limite ' + C.testo(L) + '.' };
 }
}
function mono(c, k) { return C.testoSerie(cambia(vuota(), k, c), k); }
function genParte() {
 var e; do { e = genLim(); } while (false); var S = ser(e.num, 8), k = C.ordine(S), c = S[k], o = U.opzioni(mono(c, k), U.mescola([mono(C.per(c, -1), k), mono(c, k + 1), mono(c, k - 1), mono(C.per(c, 2), k), mono(C.per(c, C.F(1, 2)), k), mono(C.F(1), 1)]));
 return { tipo: 'pparte', tool: 'pparte', s: e.num, k: k, c: C.num(c), opz: o.opz, ok: o.ok, testo: 'Parte principale per x → 0 di f(x) = ' + e.num + ':', sol: 'f(x) = ' + C.testoSerie(S, k, true) + ': i termini di grado più basso si cancellano, l\'ordine di infinitesimo è ' + k + '.' };
}
function genCentro() {
 var w = U.rnd(0, 3), c = U.rnd(1, 4), s, s0, sol, n = U.rnd(2, 3);
 if (w === 0) { s0 = '1/x'; c++; s = '1/(' + c + ' + x)'; sol = '1/(' + c + ' + h) = (1/' + c + ')·1/(1 + h/' + c + ')'; }
 if (w === 1) { s0 = '√x'; s = c + '·√(1 + x/' + c * c + ')'; sol = '√(' + c * c + ' + h) = ' + (c === 1 ? '' : c + '·') + '√(1 + ' + (c === 1 ? 'h' : 'h/' + c * c) + ')'; }
 if (w === 2) { var p = U.rnd(-3, 3), q = U.rnd(1, 4); s0 = 'x³' + (p ? (p > 0 ? ' + ' : ' − ') + (Math.abs(p) === 1 ? '' : Math.abs(p)) + 'x' : '') + ' + ' + q; s = '(' + c + ' + x)^3 + (' + p + ')·(' + c + ' + x) + ' + q; n = 3; sol = 'Si sostituisce x = ' + c + ' + h e si sviluppa'; }
 if (w === 3) { s0 = '1/(' + c + ' + x)'; var x0 = U.rnd(1, 3); s = '1/(' + (c + x0) + ' + x)'; sol = 'Con x = ' + x0 + ' + h: 1/(' + (c + x0) + ' + h) = (1/' + (c + x0) + ')·1/(1 + h/' + (c + x0) + ')'; } else x0 = w === 1 ? c * c : c;
 var S = ser(s, n), o = opzS(S, n, w !== 2, 'h'); return { tipo: 'pcentro', tool: 'pcentro', s: s0, x0: x0, n: n, opz: o.opz, ok: o.ok, testo: 'Sviluppo di f(x) = ' + s0 + ' con centro x₀ = ' + x0 + ' all\'ordine ' + n + ', con h = x − ' + x0 + ':', sol: sol + '. Risultato: ' + C.testoSerie(S, n, w !== 2, 'h') + '.' };
}

/* ================= interfaccia ================= */
function azzera(st, e) { st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; }
function buona(gen) { for (var i = 0; i < 80; i++) { var e = gen(); if (e.forma === 'num' || e.opz.length === 4) return e; } return e; }
function tabella(testa, righe) { return '<table style="width:100%;font-size:14px;border-collapse:collapse;margin-top:8px"><tr style="color:var(--mu);text-align:left">' + testa.map(function (t) { return '<th>' + U.esc(t) + '</th>'; }).join('') + '</tr>' + righe.map(function (r) { return '<tr>' + r.map(function (t) { return '<td>' + U.esc(t) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }

function toolTaylor(el, opts) {
 var st = U.nuovoStato(); st.F = FUNZ[0]; st.n = 0; st.x0 = 0; st.nn = 3; st.c = null;
 var sel = U.selettore(FUNZ.map(function (F, i) { return [i, F.s]; }).concat([['mia', 'scrivo io la funzione…']]), 0, function (v) { if (v === 'mia') { mia.style.display = ''; return; } mia.style.display = 'none'; st.ex = null; metti(FUNZ[+v]); });
 var fi = h('input', { type: 'text', placeholder: 'es. x·e^(−x)', style: 'width:200px', 'aria-label': 'funzione' }), er = h('div', { class: 'err' }), mia = h('div', { style: 'display:none', 'data-grezzo': '' }, [h('div', { class: 'riga' }, [h('label', { text: 'f(x) =' }), fi, h('button', { class: 'eb prim', text: 'Usa', onclick: usa })]), er]);
 fi.onkeydown = function (ev) { if (ev.key === 'Enter') usa(); };
 function usa() { var q = C.formula(fi.value); if (q.errore) { er.textContent = q.errore; return; } er.textContent = ''; st.ex = null; var y = q.f(st.x0); if (!isFinite(y)) y = 0; metti({ s: fi.value, f: q.f, albero: q.albero, vista: [st.x0 - 4, st.x0 + 4, y - 4, y + 4], nota: 'Funzione scritta da te.' }, true); }
 var cn = U.cursore('ordine n', 0, 12, 1, st.nn, '', function (v) { st.nn = v; upd(); }), cx = U.cursore('centro x₀', -3, 3, 0.1, 0, '', function (v) { st.x0 = v; calc(); upd(); });
 function calc() { st.c = jet(st.F.albero, st.x0, 13); }
 function metti(F, tieni) { st.F = F; if (!tieni) { st.x0 = 0; cx.set(0); } calc(); G.setBase(F.vista); upd(); }
 var G = R.crea({ vista: FUNZ[0].vista, titolo: 'grafico della funzione e del polinomio di Taylor', sfondo: function (G) { if (st.c && !st.ex && isFinite(st.F.f(st.x0))) { var I = vicino(st.F.f, st.c, st.x0, st.nn, 0.1); G.fasciaX(Math.max(I[0], G.V[0]), Math.min(I[1], G.V[1]), COL.banda); } }, disegna: function (G) {
  if (st.ex && st.ex.tipo !== 'tgraf' && !st.esito) { G.ctx.fillStyle = 'rgba(255,255,255,0.7)'; G.ctx.font = '14px system-ui,sans-serif'; G.ctx.fillText('Il grafico compare dopo la risposta', 16, 26); return; }
  G.funzione(st.F.f, { col: COL.f, et: 'f' }); if (!st.c) return; function P(n) { return function (x) { return valP(st.c, x - st.x0, n); }; }
  if (!st.ex) for (var k = Math.max(0, st.nn - 3); k < st.nn; k++) G.funzione(P(k), { col: COL.g, larg: 1.2, alfa: 0.18 + 0.12 * (k - st.nn + 3), tratt: true }); G.funzione(P(st.nn), { col: COL.g, larg: 2.4, et: st.ex && !st.esito ? 'P' : 'P_' + st.nn }); if (st.x0) G.vert(st.x0, { col: COL.x0, et: 'x₀' }); G.punto(st.x0, st.c[0], { col: COL.x0 });
 } });
 var tab = h('div', {}), UI = U.struttura(el, 'Taylor passo per passo', [h('div', { class: 'riga' }, [h('label', { text: 'funzione' }), sel]), mia, cn, cx, G.nodo, h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.f + '"></span>f · <span class="leg" style="background:' + COL.g + '"></span>P_n (tratteggiati gli ordini precedenti) · fascia verde: dove P_n dista da f al massimo 0,1. Muovi n un passo alla volta.' })],
  [['tgraf', 'Quale polinomio è disegnato?'], ['tesatto', 'Fino a che ordine è esatto?'], ['tder', 'Derivate in 0 dallo sviluppo']], nuova, 'Il polinomio e il resto'); UI.extra.appendChild(tab);
 var esito = U.esitoFn('b6', st, opts);
 function upd() {
  var F = st.F, n = st.nn, cop = !!(st.ex && !st.esito), v = st.x0 ? '(x − x₀)' : 'x'; G.aggiorna(); cn.style.display = cx.style.display = st.ex ? 'none' : '';
  if (!st.c) { UI.kv.innerHTML = U.kvHtml([['f(x)', F.s], ['in x₀ = ' + f3(st.x0), 'f non è definita oppure non è derivabile: niente polinomio di Taylor con questo centro']]); tab.innerHTML = ''; }
  else {
   var S = null; if (!st.x0) try { S = C.sviluppo(F.albero, 12); } catch (e) { S = null; }
   var I = vicino(F.f, st.c, st.x0, n, 0.1), pt = S ? C.testoSerie(taglia(S, n), n) : testoDec(st.c, n, 'h') + (st.x0 ? '   con h = x − ' + (st.x0 < 0 ? '(' + f3(st.x0) + ')' : f3(st.x0)) : '   con h = x');
   UI.kv.innerHTML = U.kvHtml([['f(x)', F.s], ['P_' + n, pt], ['termine aggiunto per ultimo', n ? (Math.abs(st.c[n]) < 1e-12 ? 'nullo: P_' + n + ' = P_' + (n - 1) : 'f^{(' + n + ')}(x₀)/' + n + '! = ' + (S ? C.testo(S[n]) : f4(st.c[n]))) : 'f(x₀)'], ['P_n dista da f meno di 0,1', I[0] === -Infinity && I[1] === Infinity ? 'per ogni x provato' : 'per x tra ' + (I[0] === -Infinity ? '−∞' : f3(I[0])) + ' e ' + (I[1] === Infinity ? '+∞' : f3(I[1]))]]);
   tab.innerHTML = tabella(['h = x − x₀', 'f − P_' + n, '(f − P_' + n + ')/h^' + n, '(f − P_' + n + ')/h^' + (n + 1)], [1, 0.5, 0.2, 0.1, 0.05].map(function (t) { var y = F.f(st.x0 + t), d = y - valP(st.c, t, n); if (!isFinite(d)) return [f3(t), 'f non definita', '', '']; if (Math.abs(d) < 1e-13 * Math.max(1, Math.abs(y))) return [f3(t), 'sotto la precisione del computer', '', '']; return [f3(t), f3(d), f3(d / Math.pow(t, n)), f3(d / Math.pow(t, n + 1))]; })) + '<div class="nt">La terza colonna va a 0: è la frase f = P_n + o(h^n). La quarta tende al coefficiente successivo, ' + f3(st.c[n + 1]) + '. ' + U.esc(F.nota) + '</div>';
  }
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) {
  var e = buona(tp === 'tgraf' ? genGraf : tp === 'tesatto' ? genEsatto : genDer); azzera(st, e); var q = C.formula(e.s), F = trovaF(e.s) || { s: e.s, f: q.f, albero: q.albero, vista: e.vista || [-3, 3, -4, 4], nota: '' }; st.nn = e.n === undefined ? e.k : e.n; cn.set(Math.min(12, st.nn)); var i = FUNZ.indexOf(F); if (i >= 0) sel.value = i; mia.style.display = 'none'; metti(F);
 }
 calc(); upd();
}

function toolOrdine(el, opts) {
 var st = U.nuovoStato(); st.nu = LIMITI[0][0]; st.de = LIMITI[0][1]; st.p = 1; st.q = 1; st.err = '';
 var sel = U.selettore(LIMITI.map(function (L, i) { return [i, '(' + L[0] + ') / (' + L[1] + ')']; }), 0, function (v) { st.ex = null; carica(LIMITI[+v][0], LIMITI[+v][1]); }); sel.style.maxWidth = '100%'; sel.setAttribute('aria-label', 'limite');
 var a = h('input', { type: 'text', value: st.nu, style: 'width:100%;max-width:320px', 'aria-label': 'numeratore' }), b = h('input', { type: 'text', value: st.de, style: 'width:100%;max-width:320px', 'aria-label': 'denominatore' }), er = h('div', { class: 'err' });
 function prova() { var A = C.formula(a.value), B = C.formula(b.value); if (A.errore || B.errore) { er.textContent = A.errore || B.errore; return; } try { conO(A.albero, 2); conO(B.albero, 2); } catch (e) { er.textContent = 'Non riesco: ' + e.message; return; } er.textContent = ''; st.ex = null; st.nu = a.value; st.de = b.value; st.p = st.q = 1; cp.set(1); cq.set(1); upd(); }
 a.onkeydown = b.onkeydown = function (ev) { if (ev.key === 'Enter') prova(); };
 var cp = U.cursore('ordine al numeratore', 1, 8, 1, 1, '', function (v) { st.p = v; upd(); }), cq = U.cursore('ordine al denominatore', 1, 8, 1, 1, '', function (v) { st.q = v; upd(); }), passi = h('div', { style: 'margin-top:8px;line-height:1.6' });
 var UI = U.struttura(el, 'Fino a che ordine?', [h('div', { class: 'nt', text: 'Limite per x → 0 di un quoziente. Scegli a che ordine fermare gli sviluppi: troppo poco e resta solo un o piccolo, troppo e fai conti inutili.' }), h('div', { class: 'riga' }, [sel]), h('div', { 'data-grezzo': '' }, [h('div', { class: 'nt', text: 'oppure scrivi tu numeratore e denominatore:' }), a, b, h('div', { class: 'riga' }, [h('button', { class: 'eb', text: 'Usa questo limite', onclick: prova })]), er]), cq, cp, passi],
  [['omin', 'Quale ordine basta?'], ['oresto', 'Con che resto esce il prodotto?'], ['opar', 'Limite con parametro']], nuova, 'Che cosa si può concludere');
 var esito = U.esitoFn('b6', st, opts);
 function carica(nu, de) { st.nu = nu; st.de = de; a.value = nu; b.value = de; st.p = st.q = 1; cp.set(1); cq.set(1); er.textContent = ''; upd(); }
 function blocco(titolo, usate, P) { return h('div', { style: 'margin-bottom:8px' }, [h('div', { class: 'nt', text: titolo })].concat(usate.map(function (u) { return h('div', { style: 'color:var(--mu)', text: u }); })).concat([h('div', { style: 'font-weight:600', text: '= ' + testoO(P) })])); }
 function upd() {
  var cop = !!(st.ex && !st.esito), u1 = [], u2 = [], P = conO(C.formula(st.nu).albero, st.p, u1), Q = conO(C.formula(st.de).albero, st.q, u2), v = verdetto(P, Q), b0 = C.ordine(Q.S); passi.innerHTML = '';
  cp.style.display = cq.style.display = passi.style.display = cop ? 'none' : '';
  passi.appendChild(blocco('Denominatore: ' + st.de, u2, Q)); passi.appendChild(blocco('Numeratore: ' + st.nu, u1, P));
  var t = v.ind === 'den' ? 'Al denominatore resta solo ' + apiceR(Q.r) + ': non si sa né quanto è piccolo né che segno ha. Aumenta l\'ordine del denominatore.' : v.ind === 'num' ? 'Il denominatore va come x' + (v.b === 1 ? '' : C.apice(v.b)) + ', ma del numeratore si sa solo che è ' + apiceR(v.r) + ': ' + apiceR(v.r) + '/x' + (v.b === 1 ? '' : C.apice(v.b)) + ' può fare qualunque cosa. Aumenta l\'ordine del numeratore.' : 'Si può concludere. Limite: ' + dirVer(v);
  UI.kv.innerHTML = U.kvHtml([['limite', '(' + st.nu + ')/(' + st.de + ')'], ['numeratore', testoO(P)], ['denominatore', testoO(Q)]]);
  UI.extra.innerHTML = ''; UI.extra.appendChild(h('div', { class: 'fbk ' + (v.ind ? 'no' : 'si'), text: (v.ind ? '❌ ' : '✅ ') + t }));
  if (!v.ind) { var m = minimo(C.formula(st.nu).albero, C.formula(st.de).albero); UI.extra.appendChild(h('div', { class: 'nt', text: (st.p > m ? 'Al numeratore bastava l\'ordine ' + m + ': i termini in più spariscono nel limite. ' : 'Al numeratore l\'ordine ' + st.p + ' è il più piccolo che basta. ') + 'Il primo termine del denominatore ha grado ' + b0 + ': è lui che decide fin dove serve sviluppare sopra.' })); }
  UI.extra.appendChild(h('div', { class: 'nt', text: 'Regole usate: o(x^a) + o(x^b) = o(x^{min(a, b)}); x^m·o(x^a) = o(x^{a + m}); i termini di grado maggiore del resto si buttano.' }));
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) {
  var e = buona(tp === 'omin' ? genMin : tp === 'oresto' ? genResto : genPar); azzera(st, e); var nu, de;
  if (tp === 'omin') { nu = e.nu; de = e.de; } else if (tp === 'oresto') { nu = e.s; de = 'x^' + e.giusto; } else { nu = '(' + e.s1 + ') − (' + C.testo(leggiA(e)) + ')·(' + e.s2 + ')'; de = e.den; }
  carica(nu, de); st.p = tp === 'omin' ? e.giusto : tp === 'oresto' ? e.p : 2; st.q = Math.min(8, tp === 'opar' ? 2 : 4); cp.set(st.p); cq.set(st.q); upd();
 }
 function leggiA(e) { return C.leggiFr(e.opz[e.ok].replace('a = ', '').split(',')[0]); }
 upd();
}

function toolPalestra(el, opts) {
 var st = U.nuovoStato(); st.mio = null;
 var fi = h('input', { type: 'text', value: 'e^x·cos x', style: 'width:100%;max-width:300px', 'aria-label': 'funzione' }), xi = h('input', { type: 'text', value: '0', style: 'width:80px', 'aria-label': 'centro x₀' }), er = h('div', { class: 'err' }), ni = U.selettore([1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return [n, 'ordine ' + n]; }), 4, function () { calcola(); }); ni.setAttribute('aria-label', 'ordine del polinomio');
 function calcola() {
  var q = C.formula(fi.value), x0 = C.numero(xi.value), n = +ni.value; if (q.errore) { er.textContent = q.errore; return; } if (x0 === null || !isFinite(x0)) { er.textContent = 'Il centro deve essere un numero (anche π/4 o 1/2).'; return; }
  var c = jet(q.albero, x0, n + 1), S = null; if (x0 === 0) try { S = C.sviluppo(q.albero, n + 1); } catch (e) { S = null; }
  if (S) c = S.map(C.num); if (!c) { er.textContent = 'In quel punto la funzione non è definita o non è derivabile abbastanza volte.'; return; }
  er.textContent = ''; st.ex = null; st.mio = { s: fi.value, f: q.f, x0: x0, n: n, c: c, S: S }; vista(); upd();
 }
 fi.onkeydown = xi.onkeydown = function (ev) { if (ev.key === 'Enter') calcola(); };
 function mostra() { var e = st.ex; if (!e) return st.mio; if (e.tipo === 'plim') { var a = C.formula(e.num), b = C.formula(e.den); return { s: '(' + e.num + ')/(' + e.den + ')', f: function (x) { return Math.abs(x) < 0.012 ? NaN : a.f(x) / b.f(x); }, x0: 0, lim: e.atteso, esatto: e.esatto }; } var q = C.formula(e.s), x0 = e.x0 || 0, n = e.n || e.k; return { s: e.s, f: q.f, x0: x0, n: n, c: x0 ? jet(q.albero, x0, n + 1) : C.sviluppo(q.albero, n + 1).map(C.num), S: x0 ? null : C.sviluppo(q.albero, n + 1) }; }
 function vista() { var m = mostra(), y = m.c ? m.c[0] : m.lim, r = m.c ? 2.5 : Math.max(1, Math.abs(y)); if (!isFinite(y)) y = 0; G.setBase([m.x0 - 2.5, m.x0 + 2.5, y - r, y + r]); }
 var G = R.crea({ vista: [-2, 2, -2, 2], classe: 'medio', titolo: 'grafico della funzione e del suo sviluppo', disegna: function (G) { if (st.ex && !st.esito) { G.ctx.fillStyle = 'rgba(255,255,255,0.7)'; G.ctx.font = '14px system-ui,sans-serif'; G.ctx.fillText('Il grafico compare dopo la risposta', 16, 26); return; } var m = mostra(); if (!m) return; G.funzione(m.f, { col: COL.f, et: 'f' }); if (m.c) G.funzione(function (x) { return valP(m.c, x - m.x0, m.n); }, { col: COL.g, et: 'P_' + m.n }); else G.oriz(m.lim, { col: COL.ok, et: 'limite' }); if (m.x0) G.vert(m.x0, { col: COL.x0, et: 'x₀' }); } });
 var UI = U.struttura(el, 'Palestra di Taylor', [h('div', { class: 'nt', style: 'margin-bottom:6px', text: 'Controlla un tuo sviluppo: scrivi la funzione, il centro e l\'ordine.' }), h('div', { 'data-grezzo': '' }, [h('div', { class: 'riga' }, [fi]), h('div', { class: 'riga' }, [h('label', { text: 'centro x₀ =' }), xi, ni, h('button', { class: 'eb prim', text: 'Sviluppa', onclick: calcola })]), er]), G.nodo],
  [['psvil', 'Sviluppi'], ['plim', 'Limiti'], ['pparte', 'Parte principale'], ['pcentro', 'Centro x₀']], nuova, 'Risultato');
 var esito = U.esitoFn('b6', st, opts);
 function upd() {
  var m = mostra(), cop = !!(st.ex && !st.esito); G.aggiorna();
  if (m && m.c) { var dopo = m.c[m.n + 1], v = m.x0 ? 'h' : 'x'; UI.kv.innerHTML = U.kvHtml([['f(x)', m.s], ['sviluppo', (m.S ? C.testoSerie(m.S, m.n) : testoDec(m.c, m.n, v)) + ' + ' + resto(m.n, v)], ['centro', m.x0 ? 'x₀ = ' + f4(m.x0) + ', h = x − x₀' : 'x₀ = 0'], ['coefficienti', m.S ? 'esatti' : 'decimali arrotondati (il valore esatto non è razionale o il centro non è 0)'], ['termine successivo', Math.abs(dopo) < 1e-12 ? 'nullo: lo sviluppo è esatto anche all\'ordine ' + (m.n + 1) : f4(dopo) + '·' + v + '^' + (m.n + 1)]]); }
  else if (m) UI.kv.innerHTML = U.kvHtml([['f(x)', m.s], ['limite in 0', m.esatto]]);
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); calcola(); });
 }
 function nuova(tp) { azzera(st, buona({ psvil: genSvil, plim: genLim, pparte: genParte, pcentro: genCentro }[tp])); vista(); upd(); }
 calcola();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'taylor', title: 'Taylor passo per passo', units: ['l35-1', 'l35-2', 'l35-3', 'l38-1', 'l39-2'] },
 { id: 'ordine', title: 'Fino a che ordine?', units: ['l36-1', 'l36-2', 'l35-3', 'l37-1', 'l37-2'] },
 { id: 'palestra', title: 'Palestra di Taylor', units: ['l37-1', 'l37-3', 'l36-1', 'l38-2', 'l38-3', 'l40-1'] },
 { id: 'tgraf', title: 'Riconoscere il polinomio di Taylor', units: ['l35-2'], nascosto: true }, { id: 'tesatto', title: 'Ordine esatto di uno sviluppo', units: ['l35-3'], nascosto: true }, { id: 'tder', title: 'Derivate in 0 dallo sviluppo', units: ['l35-1'], nascosto: true },
 { id: 'omin', title: 'Ordine che serve in un limite', units: ['l36-1'], nascosto: true }, { id: 'oresto', title: 'Resto di un prodotto', units: ['l35-3'], nascosto: true }, { id: 'opar', title: 'Limiti con parametro', units: ['l36-2'], nascosto: true },
 { id: 'psvil', title: 'Calcolare uno sviluppo', units: ['l37-1'], nascosto: true }, { id: 'plim', title: 'Limiti con Taylor', units: ['l36-1'], nascosto: true }, { id: 'pparte', title: 'Parte principale', units: ['l40-1'], nascosto: true }, { id: 'pcentro', title: 'Sviluppi con centro x₀', units: ['l38-2'], nascosto: true }
];
var FN = { taylor: toolTaylor, ordine: toolOrdine, palestra: toolPalestra };
g.AtlasAnB6 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var fn = FN[opts.tool]; if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; } Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); }); },
 _core: { jet: jet, valP: valP, testoDec: testoDec, FUNZ: FUNZ, vicino: vicino, conO: conO, testoO: testoO, verdetto: verdetto, minimo: minimo, LIMITI: LIMITI, genGraf: genGraf, genEsatto: genEsatto, genDer: genDer, genMin: genMin, genResto: genResto, genPar: genPar, genSvil: genSvil, genLim: genLim, genParte: genParte, genCentro: genCentro, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAnB6;
})(typeof window !== 'undefined' ? window : globalThis);
