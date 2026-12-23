/* Analisi · calcolo comune a tutti i blocchi (AnCalc).
 * - Fr: frazioni esatte (BigInt): F(3, 4), piu, meno, per, diviso, segno, num, testo ("−3/4"), leggi("3/4", "−2", "0,5");
 * - Serie: sviluppi di Taylor in 0 troncati all'ordine N con coefficienti esatti: S = [c₀, c₁, ..., c_N]; prodotto, quoziente,
 *   composizione, e^S, log S, sen, cos, tg, arctg, arcsen, senh, cosh, (1 + S)^a. Dove il valore in 0 non è razionale danno errore;
 * - formula(testo): legge una formula scritta a mano ("sen(x)/x", "x^2 e^(-x)", "log(1+x)") e restituisce {f, x: testo pulito, albero}
 *   oppure {errore}; log è il logaritmo naturale; sviluppo(albero, N) = sviluppo di Taylor esatto in 0;
 * - limiteSerie(num, den): limite per x → 0 di un quoziente di sviluppi, oppure null se l'ordine non basta;
 * - numero(testo): risposta dello studente (frazione, decimale, oppure formula senza x: "log 3", "e^2", "√2/2").
 * Le verifiche in tests/core_analisi_test.js usano calcoli scritti a parte. */
(function (g) {
'use strict';
/* ================= frazioni ================= */
function mcd(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { var t = a % b; a = b; b = t; } return a; }
function F(n, d) {
 n = BigInt(n); d = d === undefined ? 1n : BigInt(d); if (d === 0n) throw new Error('denominatore nullo');
 if (d < 0n) { n = -n; d = -d; } var m = mcd(n, d) || 1n; return { n: n / m, d: d / m };
}
var ZERO = F(0), UNO = F(1);
function fr(x) { return typeof x === 'object' ? x : F(x); }
function piu(a, b) { a = fr(a); b = fr(b); return F(a.n * b.d + b.n * a.d, a.d * b.d); }
function neg(a) { a = fr(a); return { n: -a.n, d: a.d }; }
function meno(a, b) { return piu(a, neg(b)); }
function per(a, b) { a = fr(a); b = fr(b); return F(a.n * b.n, a.d * b.d); }
function diviso(a, b) { a = fr(a); b = fr(b); return F(a.n * b.d, a.d * b.n); }
function segno(a) { return a.n > 0n ? 1 : a.n < 0n ? -1 : 0; }
function nullo(a) { return a.n === 0n; }
function uguali(a, b) { a = fr(a); b = fr(b); return a.n === b.n && a.d === b.d; }
function num(a) { return Number(a.n) / Number(a.d); }
function testoFr(a) { a = fr(a); return (a.n < 0n ? '−' + (-a.n) : '' + a.n) + (a.d === 1n ? '' : '/' + a.d); }
function leggiFr(s) {
 s = String(s).trim().replace(/[−–]/g, '-').replace(/\s/g, ''); var m = /^([+-]?\d+)(?:\/(\d+))?$/.exec(s);
 if (m) return m[2] && /^0+$/.test(m[2]) ? null : F(m[1].replace('+', ''), m[2] || 1);
 m = /^([+-]?)(\d*)[.,](\d+)$/.exec(s); if (m) return F(m[1].replace('+', '') + (m[2] || '0') + m[3], '1' + m[3].replace(/./g, '0'));
 return null;
}
function fatt(n) { var p = 1n; for (var i = 2; i <= n; i++) p *= BigInt(i); return p; }

/* ================= sviluppi troncati ================= */
function nulla(N) { var o = []; for (var i = 0; i <= N; i++) o.push(ZERO); return o; }
function cost(c, N) { var o = nulla(N); o[0] = fr(c); return o; }
function id(N) { var o = nulla(N); if (N > 0) o[1] = UNO; return o; }
function sPiu(A, B) { return A.map(function (a, i) { return piu(a, B[i]); }); }
function sMeno(A, B) { return A.map(function (a, i) { return meno(a, B[i]); }); }
function sPer(A, B) { var N = A.length - 1, o = nulla(N); for (var i = 0; i <= N; i++) if (!nullo(A[i])) for (var j = 0; i + j <= N; j++) if (!nullo(B[j])) o[i + j] = piu(o[i + j], per(A[i], B[j])); return o; }
function scala(A, c) { return A.map(function (a) { return per(a, c); }); }
function ordine(A) { for (var i = 0; i < A.length; i++) if (!nullo(A[i])) return i; return Infinity; }
/* A/B: se B si annulla in 0 si semplificano le potenze di x (l'ordine garantito scende di altrettanto) */
function sDiv(A, B) {
 var k = ordine(B); if (k === Infinity || ordine(A) < k) throw new Error('quoziente non sviluppabile in 0');
 var N = A.length - 1 - k, o = [];
 for (var i = 0; i <= N; i++) { var s = A[i + k]; for (var j = 1; j <= i; j++) s = meno(s, per(B[j + k], o[i - j])); o.push(diviso(s, B[k])); }
 return o;
}
/* coefficienti c(k) di una serie di potenze, composti con S (S(0) = 0) */
function comp(c, S) { if (!nullo(S[0])) throw new Error('la parte interna deve tendere a 0'); var N = S.length - 1, o = cost(c(N), N); for (var k = N - 1; k >= 0; k--) o = sPiu(sPer(o, S), cost(c(k), N)); return o; }
var CO = {
 exp: function (k) { return F(1, fatt(k)); },
 sin: function (k) { return k % 2 ? F(k % 4 === 1 ? 1 : -1, fatt(k)) : ZERO; },
 cos: function (k) { return k % 2 ? ZERO : F(k % 4 === 0 ? 1 : -1, fatt(k)); },
 sinh: function (k) { return k % 2 ? F(1, fatt(k)) : ZERO; },
 cosh: function (k) { return k % 2 ? ZERO : F(1, fatt(k)); },
 log1p: function (k) { return k ? F(k % 2 ? 1 : -1, k) : ZERO; },
 atan: function (k) { return k % 2 ? F(k % 4 === 1 ? 1 : -1, k) : ZERO; },
 asin: function (k) { if (k % 2 === 0) return ZERO; var m = (k - 1) / 2; return F(fatt(2 * m), 4n ** BigInt(m) * fatt(m) * fatt(m) * BigInt(k)); }
};
function binom(a) { a = fr(a); return function (k) { var p = UNO; for (var i = 0; i < k; i++) p = per(p, diviso(meno(a, i), i + 1)); return p; }; }
function sFun(nome, S) {
 var N = S.length - 1;
 if (nome === 'tan') return sDiv(comp(CO.sin, S), comp(CO.cos, S));
 if (nome === 'tanh') return sDiv(comp(CO.sinh, S), comp(CO.cosh, S));
 if (nome === 'log') { if (!uguali(S[0], 1)) throw new Error('log: l\'argomento deve tendere a 1'); return comp(CO.log1p, sMeno(S, cost(1, N))); }
 if (!CO[nome]) throw new Error('sviluppo non previsto: ' + nome);
 return comp(CO[nome], S);
}
function sPot(S, a) { // S^a, a razionale
 a = fr(a); var N = S.length - 1;
 if (a.d === 1n && a.n >= 0n) { var o = cost(1, N); for (var i = 0n; i < a.n; i++) o = sPer(o, S); return o; }
 if (a.d === 1n) return sDiv(cost(1, N), sPot(S, neg(a)));
 if (!uguali(S[0], 1)) throw new Error('potenza: la base deve tendere a 1');
 return comp(binom(a), sMeno(S, cost(1, N)));
}
/* limite in 0 di A/B: {lim: frazione} | {inf: true, pari, s} (infinito; pari = stesso segno dai due lati) | null se non decidibile */
function limiteSerie(A, B) {
 var a = ordine(A), b = ordine(B); if (b === Infinity || (a === Infinity)) return a === Infinity && b !== Infinity ? { lim: ZERO } : null;
 if (a > b) return { lim: ZERO }; var c = diviso(A[a], B[b]); if (a === b) return { lim: c };
 return { inf: true, pari: (b - a) % 2 === 0, s: segno(c) };
}
var ESP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function apice(n) { return String(n).split('').map(function (c) { return ESP[c]; }).join(''); }
/* "1 − x²/2 + x⁴/24 + o(x⁴)"; o(...) facoltativo */
function testoSerie(S, fino, o, v) {
 v = v || 'x'; var t = ''; fino = fino === undefined ? S.length - 1 : fino;
 for (var i = 0; i <= fino && i < S.length; i++) {
  var c = S[i]; if (nullo(c)) continue; var m = c.n < 0n, n = m ? -c.n : c.n, p = i === 0 ? '' : i === 1 ? v : (v.length > 1 ? v + '^' + i : v + apice(i));
  var corpo = i === 0 ? n + (c.d === 1n ? '' : '/' + c.d) : (n === 1n ? '' : n) + p + (c.d === 1n ? '' : '/' + c.d);
  t += t ? (m ? ' − ' : ' + ') + corpo : (m ? '−' : '') + corpo;
 }
 if (!t) t = '0'; if (o) t += ' + o(' + (fino === 0 ? '1' : fino === 1 ? v : v + apice(fino)) + ')'; return t;
}
function valuta(S, x, fino) { var s = 0; for (var i = Math.min(fino === undefined ? S.length - 1 : fino, S.length - 1); i >= 0; i--) s = s * x + num(S[i]); return s; }

/* ================= lettura di una formula ================= */
var NOMI = { sen: 'sin', sin: 'sin', cos: 'cos', tg: 'tan', tan: 'tan', arctg: 'atan', atg: 'atan', arctan: 'atan', atan: 'atan', arcsen: 'asin', arcsin: 'asin', asin: 'asin', arccos: 'acos', acos: 'acos',
 log: 'log', ln: 'log', exp: 'exp', sqrt: 'sqrt', radq: 'sqrt', cbrt: 'cbrt', rad3: 'cbrt', abs: 'abs', senh: 'sinh', sinh: 'sinh', cosh: 'cosh', tgh: 'tanh', tanh: 'tanh' };
var CHIAVI = Object.keys(NOMI).sort(function (a, b) { return b.length - a.length; });
var APICI = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
function simboli(s) {
 s = String(s).replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/:/g, '/').replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (m) { return '^(' + m.split('').map(function (c) { return APICI[c]; }).join('') + ')'; }).replace(/∛/g, 'cbrt').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/\*\*/g, '^').replace(/[\[{]/g, '(').replace(/[\]}]/g, ')');
 var o = [], i = 0;
 while (i < s.length) {
  var c = s[i], m; if (/\s/.test(c)) { i++; continue; }
  if ((m = /^\d+(?:[.,]\d+)?|^[.,]\d+/.exec(s.slice(i)))) { o.push({ t: 'num', v: parseFloat(m[0].replace(',', '.')), s: m[0] }); i += m[0].length; continue; }
  if (/[A-Za-z]/.test(c)) {
   var resto = s.slice(i).toLowerCase(), k = CHIAVI.filter(function (w) { return resto.indexOf(w) === 0; })[0];
   if (k) { o.push({ t: 'fun', v: NOMI[k], s: k }); i += k.length; continue; }
   if (resto.indexOf('pi') === 0) { o.push({ t: 'cost', v: 'pi' }); i += 2; continue; }
   if (c === 'x' || c === 'X') { o.push({ t: 'x' }); i++; continue; } if (c === 'e') { o.push({ t: 'cost', v: 'e' }); i++; continue; }
   throw new Error('Non capisco "' + /^[A-Za-z]+/.exec(s.slice(i))[0] + '": usa x, numeri, e, pi e le funzioni sen, cos, tg, arctg, log, √, |…| con abs( ).');
  }
  if ('+-*/^()|'.indexOf(c) >= 0) { o.push({ t: c }); i++; continue; }
  throw new Error('Carattere non previsto: "' + c + '"');
 }
 return o;
}
/* grammatica: somma → prodotto → (prodotto sottinteso) → segno → potenza (associa a destra) → atomo.
 * "sen x^2" = sen(x²); "sen x cos x" = sen(x)·cos(x); "sen 2x" = sen(2x). */
function analizza(testo) {
 var T = simboli(testo), k = 0, bar = 0; if (!T.length) throw new Error('Scrivi una formula in x.');
 function ora() { return T[k] || { t: 'fine' }; }
 function somma() { var a = prod(); while (ora().t === '+' || ora().t === '-') { var op = T[k++].t; a = [op, a, prod()]; } return a; }
 function inizio() { var t = ora().t; return t === 'num' || t === 'x' || t === 'cost' || t === 'fun' || t === '(' || (t === '|' && !bar); }
 function prod() { var a = segnoP(); for (;;) { var t = ora().t; if (t === '*' || t === '/') { k++; a = [t, a, segnoP()]; } else if (inizio()) a = ['*', a, pot()]; else return a; } }
 function segnoP() { if (ora().t === '-') { k++; return ['neg', segnoP()]; } if (ora().t === '+') { k++; return segnoP(); } return pot(); }
 function pot() { var a = atomo(); if (ora().t === '^') { k++; return ['^', a, espo()]; } return a; }
 function espo() { if (ora().t === '-') { k++; return ['neg', espo()]; } return pot(); }
 function argomento() { // argomento senza parentesi: numeri, x, π e potenze attaccati ("2x", "x^2"); si ferma prima di un'altra funzione
  if (ora().t === '(') return atomo(); var a = segnoArg(); while (ora().t === 'num' || ora().t === 'x' || ora().t === 'cost') a = ['*', a, pot()]; return a;
 }
 function segnoArg() { if (ora().t === '-') { k++; return ['neg', segnoArg()]; } return pot(); }
 function atomo() {
  var t = T[k++]; if (!t) throw new Error('La formula è incompleta.');
  if (t.t === 'num') return ['num', t.v, t.s]; if (t.t === 'x') return ['x']; if (t.t === 'cost') return ['cost', t.v];
  if (t.t === '(') { var b0 = bar; bar = 0; var a = somma(); bar = b0; if (ora().t !== ')') throw new Error('Manca una parentesi chiusa.'); k++; return a; }
  if (t.t === '|') { bar++; var m = somma(); bar--; if (ora().t !== '|') throw new Error('Manca la seconda barra del valore assoluto.'); k++; return ['fun', 'abs', m]; }
  if (t.t === 'fun') { var e = null; if (ora().t === '^') { k++; e = atomo(); } var r = ['fun', t.v, argomento()]; return e ? ['^', r, e] : r; } // sen^2 x
  throw new Error('Non mi aspettavo "' + t.t + '" in questa posizione.');
 }
 var A = somma(); if (k < T.length) throw new Error('Non capisco la formula da "' + (T[k].s || T[k].t) + '" in poi.'); return A;
}
/* esponente razionale con denominatore dispari e base negativa: x^(1/3) ha senso anche per x < 0 solo come radice cubica; qui si segue la prof:
 * la potenza con esponente reale vuole la base positiva, la radice di indice dispari si scrive cbrt(x) o ∛x. */
var FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, atan: Math.atan, asin: Math.asin, acos: Math.acos, log: Math.log, exp: Math.exp, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh };
function compila(A) {
 var a, b, f;
 switch (A[0]) {
  case 'num': return function () { return A[1]; }; case 'x': return function (x) { return x; }; case 'cost': f = A[1] === 'e' ? Math.E : Math.PI; return function () { return f; };
  case 'neg': a = compila(A[1]); return function (x) { return -a(x); };
  case 'fun': a = compila(A[2]); f = FN[A[1]]; return function (x) { return f(a(x)); };
 }
 a = compila(A[1]); b = compila(A[2]);
 switch (A[0]) {
  case '+': return function (x) { return a(x) + b(x); }; case '-': return function (x) { return a(x) - b(x); }; case '*': return function (x) { return a(x) * b(x); };
  case '/': return function (x) { var d = b(x); return d === 0 ? NaN : a(x) / d; };
  case '^': return function (x) { var p = a(x), q = b(x); if (p === 0 && q <= 0) return NaN; return Math.pow(p, q); };
 }
}
function conX(A) { return A[0] === 'x' || A.slice(1).some(function (z) { return Array.isArray(z) && conX(z); }); }
function formula(testo) { try { var A = analizza(testo); return { f: compila(A), albero: A, x: conX(A) }; } catch (e) { return { errore: e.message }; } }
/* frazione esatta di un albero senza x e senza irrazionali, altrimenti null */
function razionale(A) {
 if (A[0] === 'num') return leggiFr(A[2]); if (A[0] === 'neg') { var z = razionale(A[1]); return z && neg(z); }
 if ('+-*/^'.indexOf(A[0]) < 0) return null; var a = razionale(A[1]), b = razionale(A[2]); if (!a || !b) return null;
 if (A[0] === '+') return piu(a, b); if (A[0] === '-') return meno(a, b); if (A[0] === '*') return per(a, b); if (A[0] === '/') return nullo(b) ? null : diviso(a, b);
 if (b.d !== 1n || (nullo(a) && segno(b) <= 0)) return null; var n = b.n < 0n ? -b.n : b.n, p = F(a.n ** n, a.d ** n); return b.n < 0n ? diviso(1, p) : p;
}
/* sviluppo di Taylor in 0 fino all'ordine N di un albero; perdita di ordine nei quozienti compensata lavorando a N + 12 */
function sviluppo(A, N) {
 var L = N + 12, S = sv(A, L); if (S.length <= N) throw new Error('ordine non raggiunto'); return S.slice(0, N + 1);
 function pari(P, Q) { var n = Math.min(P.length, Q.length); return [P.slice(0, n), Q.slice(0, n)]; }
 function sv(A, L) {
  var q = conX(A) ? null : razionale(A); if (q) return cost(q, L);
  switch (A[0]) {
   case 'x': return id(L); case 'neg': return scala(sv(A[1], L), -1);
   case 'fun': var a = sv(A[2], L); if (A[1] === 'sqrt') return sPot(a, F(1, 2)); if (A[1] === 'cbrt') return sPot(a, F(1, 3)); return sFun(A[1], a);
   case 'cost': case 'num': throw new Error('costante non razionale');
   case '^':
    if (A[1][0] === 'cost' && A[1][1] === 'e') return sFun('exp', sv(A[2], L));
    var r = conX(A[2]) ? null : razionale(A[2]); if (r) return sPot(sv(A[1], L), r);
    if (A[2][0] === '/') { var d3 = sv(A[2][2], L), n3 = pari(sv(A[2][1], L), sFun('log', sv(A[1], L))), e3 = pari(sPer(n3[0], n3[1]), d3); return sFun('exp', sDiv(e3[0], e3[1])); } // esponente p/q: (p·log f)/q
    var es = pari(sv(A[2], L), sFun('log', sv(A[1], L))); return sFun('exp', sPer(es[0], es[1])); // f^g = e^(g log f)
  }
  var p = pari(sv(A[1], L), sv(A[2], L));
  return A[0] === '+' ? sPiu(p[0], p[1]) : A[0] === '-' ? sMeno(p[0], p[1]) : A[0] === '*' ? sPer(p[0], p[1]) : sDiv(p[0], p[1]);
 }
}
/* Limite esatto con gli sviluppi: si pone x = x₀ + t (oppure x = 1/t, x = −1/t con t → 0⁺) e si scrive tutto come t^k·S(t), S(0) ≠ 0.
 * punto: '0', '0+', '0-', '+inf', '-inf' oppure una frazione; restituisce {lim: frazione}, {inf: segno}, {no: true} (infiniti di segno opposto dai due lati)
 * oppure null quando il metodo non si applica (costanti non razionali, oscillazioni, logaritmi che vanno a infinito). */
function limiteEsatto(A, punto) {
 var L = 22, lato = punto === '0' || typeof punto === 'object' ? 0 : 1, X;
 if (punto === '+inf') X = { k: -1, S: cost(1, L) }; else if (punto === '-inf') X = { k: -1, S: cost(-1, L) }; else if (punto === '0-') X = { k: 1, S: cost(-1, L) };
 else if (punto === '0' || punto === '0+') X = { k: 1, S: cost(1, L) }; else X = norm(0, sPiu(cost(punto, L), id(L)));
 function norm(k, S) { var o = ordine(S); return o === Infinity ? { k: 0, S: S } : { k: k + o, S: S.slice(o) }; }
 function zeroL(P) { return ordine(P.S) === Infinity; }
 function serie(P) { if (zeroL(P)) return P.S; if (P.k < 0) throw 0; return nulla(P.k - 1).slice(0, P.k).concat(P.S); }
 function so(P, Q, s) { if (zeroL(Q)) return P; if (zeroL(P)) return { k: Q.k, S: scala(Q.S, s) }; var k = Math.min(P.k, Q.k), a = pad(P, k), b = pad(Q, k), n = Math.min(a.length, b.length); return norm(k, a.slice(0, n).map(function (x, i) { return piu(x, per(b[i], s)); })); }
 function pad(P, k) { var o = []; for (var i = k; i < P.k; i++) o.push(ZERO); return o.concat(P.S); }
 function mo(P, Q) { var n = Math.min(P.S.length, Q.S.length); return norm(P.k + Q.k, sPer(P.S.slice(0, n), Q.S.slice(0, n))); }
 function di(P, Q) { if (zeroL(Q)) throw 0; var n = Math.min(P.S.length, Q.S.length); return norm(P.k - Q.k, sDiv(P.S.slice(0, n), Q.S.slice(0, n))); }
 function radice(q, d) { var r = function (z) { var x = BigInt(Math.round(Math.pow(Number(z), 1 / d))); return x ** BigInt(d) === z ? x : null; }, m = q.n < 0n, a = r(m ? -q.n : q.n), b = r(q.d); if (a === null || b === null || (m && d % 2 === 0)) throw 0; return F(m ? -a : a, b); }
 function pot(P, a) { // (t^k S)^a con a razionale: servono k·a intero e S(0)^a razionale; per esponenti pari a t > 0 va scelto un lato
  if (zeroL(P)) { if (segno(a) > 0) return P; throw 0; } var d = Number(a.d), k = P.k * Number(a.n); if (k % d) throw 0; if (d % 2 === 0 && P.k % 2 !== 0 && !lato) throw 0; if (d % 2 === 0 && !lato && (P.k / 2) % 2 !== 0) throw 0;
  var c = P.S[0], b = d === 1 ? c : radice(c, d), cn = a.n < 0n ? diviso(1, F(b.n ** -a.n, b.d ** -a.n)) : F(b.n ** a.n, b.d ** a.n); return { k: k / d, S: scala(sPot(scala(P.S, diviso(1, c)), a), cn) };
 }
 function v(A) {
  var q = conX(A) ? null : razionale(A); if (q) return norm(0, cost(q, L));
  if (A[0] === 'x') return X; if (A[0] === 'neg') { var z = v(A[1]); return { k: z.k, S: scala(z.S, -1) }; }
  if (A[0] === 'fun') {
   var a = v(A[2]); if (A[1] === 'sqrt') return pot(a, F(1, 2)); if (A[1] === 'cbrt') return pot(a, F(1, 3));
   if (A[1] === 'abs') { if (!lato && a.k % 2 !== 0) throw 0; return segno(a.S[0]) < 0 ? { k: a.k, S: scala(a.S, -1) } : a; }
   return norm(0, sFun(A[1], serie(a)));
  }
  if (A[0] === '^') {
   if (A[1][0] === 'cost' && A[1][1] === 'e') return norm(0, sFun('exp', serie(v(A[2])))); var r = conX(A[2]) ? null : razionale(A[2]); if (r) return pot(v(A[1]), r);
   return norm(0, sFun('exp', serie(mo(v(A[2]), norm(0, sFun('log', serie(v(A[1]))))))));
  }
  if (A[0] === 'cost' || A[0] === 'num') throw 0; var P = v(A[1]), Q = v(A[2]); return A[0] === '+' ? so(P, Q, 1) : A[0] === '-' ? so(P, Q, -1) : A[0] === '*' ? mo(P, Q) : di(P, Q);
 }
 try {
  var R = v(A); if (zeroL(R)) return { lim: ZERO, forse: true }; if (R.k > 0) return { lim: ZERO }; if (R.k === 0) return { lim: R.S[0] };
  if (!lato && R.k % 2 !== 0) return { no: true }; return { inf: segno(R.S[0]) };
 } catch (e) { return null; }
}
function numero(testo) {
 var s = String(testo === undefined ? '' : testo).trim(); if (!s) return null; if (/^[+]?(∞|inf(inito)?)$/i.test(s)) return Infinity; if (/^[−–-](∞|inf(inito)?)$/i.test(s)) return -Infinity;
 var q = formula(s); if (q.errore || q.x) return null; var v = q.f(0); return isFinite(v) ? v : null;
}
var AnCalc = { F: F, piu: piu, meno: meno, neg: neg, per: per, diviso: diviso, segno: segno, nullo: nullo, uguali: uguali, num: num, testo: testoFr, leggiFr: leggiFr, fatt: fatt,
 cost: cost, id: id, sPiu: sPiu, sMeno: sMeno, sPer: sPer, sDiv: sDiv, scala: scala, ordine: ordine, comp: comp, CO: CO, binom: binom, sFun: sFun, sPot: sPot, limiteSerie: limiteSerie, testoSerie: testoSerie, valuta: valuta, apice: apice,
 formula: formula, sviluppo: sviluppo, razionale: razionale, numero: numero, limiteEsatto: limiteEsatto };
g.AnCalc = AnCalc;
if (typeof module !== 'undefined') module.exports = AnCalc;
})(typeof window !== 'undefined' ? window : globalThis);
