/* Algebra lineare · Blocco 2 · Laboratori: divisione euclidea tra polinomi passo per passo; algoritmo di Euclide (interi e
 * polinomi) con l'identità di Bézout; radici e fattorizzazione (in C[x] e in R[x], radici coniugate); equazioni di secondo grado
 * in C (scheda della settimana 2).
 * Calcoli esatti: polinomi con coefficienti complessi a parti razionali (frazioni BigInt di AlgCore, complessi del Blocco 1);
 * interi con BigInt. Convenzioni delle note di D'Adderio (p. 11–15): resto intero 0 ≤ r < |b|; deg 0 = −∞; il MCD di due
 * polinomi è MONICO (si divide l'ultimo resto non nullo per il suo coefficiente direttore), quello di due interi è positivo.
 * La virgola mobile serve solo per disegnare (grafici, radici reali di g segnate sul grafico) e per le radici non esatte,
 * scritte con "≈".
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b2-<tool>-<n>', ok),
 * <tool> = uno dei tool nascosti. Test: tests/atlante_algebra_b2_test.js. */
(function (g) {
'use strict';
var C = g.AlgCore || (typeof require !== 'undefined' ? require('../core/esatto.js') : null);
var B1 = g.AtlasAlgB1 || (typeof require !== 'undefined' ? require('../b1/atlante.js') : null);
var K = B1._core;
var Z = K.Z, zadd = K.zadd, zsub = K.zsub, zmul = K.zmul, zdiv = K.zdiv, zconj = K.zconj, zabs2 = K.zabs2, zeq = K.zeq, zstr = K.zstr, znum = K.znum;
var PI = Math.PI, BI = BigInt;

function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function mescola(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function uniche(a) { var o = []; a.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
function opzioni(giusta, distr) { var d = uniche(distr.filter(function (x) { return x !== giusta; })).slice(0, 3); var o = mescola([giusta].concat(d)); return { opz: o, ok: o.indexOf(giusta) }; }
function fq(x) { return C.str(x).replace(/-/g, '−'); }
function zisZ(u) { return C.isZ(u[0]) && C.isZ(u[1]); }
function zreale(u) { return C.isZ(u[1]); }
function zc(x) { // numero, stringa razionale, [re, im] → complesso razionale
 if (Array.isArray(x)) return Z(x[0], x[1]);
 if (x && typeof x === 'object' && x.n !== undefined) return [x, C.ZERO];
 return Z(x, 0);
}

/* ================= polinomi: array di coefficienti complessi razionali, dal grado 0 in su ================= */
function pnorm(p) { var a = p.slice(); while (a.length && zisZ(a[a.length - 1])) a.pop(); return a; }
function poly(arr) { return pnorm(arr.map(zc)); }                         // dal basso: poly([−16, 0, 1]) = x² − 16
function polyAlto(arr) { return poly(arr.slice().reverse()); }             // dall'alto: polyAlto([1, 0, −16, 0]) = x³ − 16x
function pdeg(p) { return p.length ? p.length - 1 : -Infinity; }
function pzero(p) { return p.length === 0; }
function plc(p) { return p[p.length - 1]; }                                // coefficiente direttore
function padd(a, b) { var n = Math.max(a.length, b.length), o = []; for (var i = 0; i < n; i++) o.push(zadd(a[i] || Z(0), b[i] || Z(0))); return pnorm(o); }
function pneg(a) { return a.map(function (c) { return zsub(Z(0), c); }); }
function psub(a, b) { return padd(a, pneg(b)); }
function pscal(c, a) { c = zc(c); return pnorm(a.map(function (x) { return zmul(c, x); })); }
function pmon(c, k) { var o = []; for (var i = 0; i < k; i++) o.push(Z(0)); o.push(zc(c)); return pnorm(o); }
function pmul(a, b) {
 if (!a.length || !b.length) return [];
 var o = []; for (var i = 0; i < a.length + b.length - 1; i++) o.push(Z(0));
 a.forEach(function (x, i) { b.forEach(function (y, j) { o[i + j] = zadd(o[i + j], zmul(x, y)); }); });
 return pnorm(o);
}
function ppow(a, n) { var r = poly([1]); for (var i = 0; i < n; i++) r = pmul(r, a); return r; }
function peq(a, b) { a = pnorm(a); b = pnorm(b); return a.length === b.length && a.every(function (x, i) { return zeq(x, b[i]); }); }
function peval(p, z) { z = zc(z); var r = Z(0); for (var i = p.length - 1; i >= 0; i--) r = zadd(zmul(r, z), p[i]); return r; }
function pevalNum(p, x) { var r = 0; for (var i = p.length - 1; i >= 0; i--) r = r * x + C.toNum(p[i][0]); return r; } // solo coefficienti reali
function preale(p) { return p.every(zreale); }
function pconj(p) { return p.map(zconj); }
function pmonico(p) { if (!p.length) return []; var c = plc(p); return p.map(function (x) { return zdiv(x, c); }); }
function pcost(p) { return p.length <= 1; }

/* divisione euclidea f = q·g + r con deg r < deg g; passi = termini del quoziente, nell'ordine in cui si trovano */
function pdivmod(f, g0) {
 var gg = pnorm(g0); if (!gg.length) throw new Error('divisione per il polinomio nullo');
 var r = pnorm(f), q = [], passi = [], dg = pdeg(gg);
 while (r.length && pdeg(r) >= dg) {
  var k = pdeg(r) - dg, c = zdiv(plc(r), plc(gg)), t = pmon(c, k), sottratto = pmul(t, gg), nuovo = psub(r, sottratto);
  passi.push({ resto: r, termine: t, sottratto: sottratto, nuovo: nuovo });
  q = padd(q, t); r = nuovo;
 }
 return { q: q, r: r, passi: passi };
}
/* algoritmo di Euclide tra polinomi (g ≠ 0): righe r_{i−2} = q_i·r_{i−1} + r_i; Bézout in avanti: r_i = y_i·f + z_i·g */
function peuclide(f, g0) {
 f = pnorm(f); g0 = pnorm(g0); if (!g0.length) throw new Error('g = 0');
 var a = f, b = g0, ya = poly([1]), za = [], yb = [], zb = poly([1]), righe = [];
 while (b.length) {
  var d = pdivmod(a, b), yr = psub(ya, pmul(d.q, yb)), zr = psub(za, pmul(d.q, zb));
  righe.push({ a: a, b: b, q: d.q, r: d.r, y: yr, z: zr });
  a = b; b = d.r; ya = yb; za = zb; yb = yr; zb = zr;
 }
 // a = ultimo resto non nullo = ya·f + za·g; normalizzazione: si divide per il coefficiente direttore
 var c = plc(a), inv = zdiv(Z(1), c);
 return { righe: righe, ultimo: a, lc: c, mcd: pscal(inv, a), y: pscal(inv, ya), z: pscal(inv, za) };
}
function pmcd(f, g) { f = pnorm(f); g = pnorm(g); if (!g.length) { if (!f.length) return null; return pmonico(f); } return peuclide(f, g).mcd; }
function pdivide(d, f) { return !pnorm(d).length ? !pnorm(f).length : !pdivmod(f, d).r.length; } // d | f

/* ================= interi (BigInt): divisione con 0 ≤ r < |b| e Euclide come nelle note (p. 11) ================= */
function ib(x) { return typeof x === 'bigint' ? x : BI(x); }
function idivmod(a, b) { a = ib(a); b = ib(b); if (b === BI(0)) throw new Error('b = 0'); var r = a % b; if (r < BI(0)) r += (b < BI(0) ? -b : b); return { q: (a - r) / b, r: r }; }
function ieuclide(a, b) {
 a = ib(a); b = ib(b); if (b === BI(0)) throw new Error('b = 0');
 var x = a, y = b, yx = BI(1), zx = BI(0), yy = BI(0), zy = BI(1), righe = [];
 while (y !== BI(0)) {
  var d = idivmod(x, y), yr = yx - d.q * yy, zr = zx - d.q * zy;
  righe.push({ a: x, b: y, q: d.q, r: d.r, y: yr, z: zr });
  x = y; y = d.r; yx = yy; zx = zy; yy = yr; zy = zr;
 }
 var s = x < BI(0) ? BI(-1) : BI(1); // |r_k| = MCD
 return { righe: righe, mcd: x * s, y: yx * s, z: zx * s };
}
function istr(n) { return n.toString().replace('-', '−'); }

/* ================= scrittura e lettura dei polinomi ================= */
var APICI = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function sup(k) { return String(k).split('').map(function (d) { return APICI[+d]; }).join(''); }
function xpot(k, v) { v = v || 'x'; return k === 0 ? '' : k === 1 ? v : v + sup(k); }
/* coefficiente reale con segno per un termine: [segno, testo senza segno] */
function coefTesto(c, k) { // c complesso, k grado del monomio: restituisce {neg, t} con t il testo del valore assoluto (per i reali)
 var re = c[0], im = c[1];
 if (C.isZ(im)) { var neg = C.sgn(re) < 0, a = C.abs(re), s = fq(a); if (k > 0 && s === '1') s = ''; else if (k > 0 && /\//.test(s)) s = '(' + s + ')'; return { neg: neg, t: s }; }
 if (C.isZ(re)) { var n2 = C.sgn(im) < 0, b = C.abs(im), s2 = fq(b); s2 = s2 === '1' ? 'i' : /\//.test(s2) ? '(' + s2 + ')i' : s2 + 'i'; return { neg: n2, t: s2 }; }
 if (C.sgn(re) < 0) return { neg: true, t: '(' + zstr(zsub(Z(0), c)) + ')', comp: true };
 return { neg: false, t: '(' + zstr(c) + ')', comp: true };
}
function pstr(p, v) {
 p = pnorm(p); if (!p.length) return '0';
 var out = '';
 for (var k = p.length - 1; k >= 0; k--) {
  if (zisZ(p[k])) continue;
  var ct = coefTesto(p[k], k), corpo = ct.t + xpot(k, v);
  if (!out) out = (ct.neg ? '−' : '') + corpo;
  else out += (ct.neg ? ' − ' : ' + ') + corpo;
 }
 return out;
}
/* "x³ − 16x", "x^3-16x", "(x − 1)(x + 2)", "(1 + i)x^2 + 3", "x/2 + 1", "2(x+1)^2" → polinomio, oppure null */
var SUPMAP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
function parsePoly(txt, v) {
 v = v || 'x';
 var s = String(txt).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (x) { return '^' + x.split('').map(function (ch) { return SUPMAP[ch]; }).join(''); })
  .replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/,/g, '.').replace(/\s+/g, '').replace(/\*\*/g, '^');
 if (v !== 'x') s = s.split(v).join('x');
 if (!s || /[^0-9x+\-*/^().i]/.test(s)) return null;
 var p = 0;
 function expr() { var a = term(); while (s[p] === '+' || s[p] === '-') { var op = s[p++], b = term(); a = op === '+' ? padd(a, b) : psub(a, b); } return a; }
 function term() {
  var a = un();
  for (;;) {
   if (s[p] === '*') { p++; a = pmul(a, un()); }
   else if (s[p] === '/') { p++; var d = pot(); if (d.length !== 1) throw 0; a = pscal(zdiv(Z(1), d[0]), a); }
   else if (p < s.length && /[0-9.xi(]/.test(s[p])) a = pmul(a, pot());
   else break;
  }
  return a;
 }
 function un() { if (s[p] === '-') { p++; return pneg(un()); } if (s[p] === '+') { p++; return un(); } return pot(); }
 function pot() {
  var b = prim();
  if (s[p] !== '^') return b;
  p++; var m = /^\d+/.exec(s.slice(p)); if (!m) { if (s[p] === '(') { var mm = /^\((\d+)\)/.exec(s.slice(p)); if (!mm) throw 0; p += mm[0].length; return ppow(b, +mm[1]); } throw 0; }
  p += m[0].length; if (+m[0] > 60) throw 0; return ppow(b, +m[0]);
 }
 function prim() {
  if (s[p] === '(') { p++; var a = expr(); if (s[p] !== ')') throw 0; p++; return a; }
  if (s[p] === 'x') { p++; return poly([0, 1]); }
  if (s[p] === 'i') { p++; return poly([[0, 1]]); }
  var m = /^\d+(\.\d+)?/.exec(s.slice(p)); if (!m) throw 0; p += m[0].length;
  var q = C.parseQ(m[0]); if (!q) throw 0; return pnorm([[q, C.ZERO]]);
 }
 try { var r = expr(); if (p !== s.length) return null; return r; } catch (e) { return null; }
}
function parseIntero(txt) { var s = String(txt).replace(/[−–]/g, '-').replace(/\s+/g, ''); if (!/^[+-]?\d+$/.test(s)) return null; return BI(s); }

/* ================= radici quadrate esatte di un complesso razionale ================= */
/* δ con δ² = w: {esatto: [re, im]} se δ ha parti razionali; {reale: R} se w è reale (δ = ±√w oppure ±i√|w|); sempre {num} */
function radQ(x) { x = C.Q(x); if (C.sgn(x) < 0) return null; var s = C.sqrtQ(x); return s.k === BI(1) ? s.c : null; }
function sqrtZ(w) {
 var a = w[0], b = w[1], num = (function () { var n = znum(w), m = Math.hypot(n[0], n[1]), x = Math.sqrt((m + n[0]) / 2), y = Math.sqrt(Math.max(0, (m - n[0]) / 2)); return [x, n[1] < 0 ? -y : y]; })();
 var m = radQ(C.add(C.mul(a, a), C.mul(b, b)));
 if (m) {
  var x = radQ(C.div(C.add(m, a), C.q(2))), y = radQ(C.div(C.sub(m, a), C.q(2)));
  if (x && y) { if (C.sgn(b) < 0) y = C.neg(y); return { esatto: [x, y], num: num }; }
 }
 if (C.isZ(b)) { var s = C.sqrtQ(C.abs(a)); return { reale: { c: s.c, k: s.k }, immag: C.sgn(a) < 0, num: num }; }
 return { num: num };
}
function sqrtZstr(S) {
 if (S.esatto) return zstr(S.esatto);
 if (S.reale) { var t = K.rstr(S.reale); return S.immag ? (t === '1' ? 'i' : t + '·i') : t; }
 return '≈ ' + numStr(S.num);
}
function numStr(z) { function f(x) { return (Math.round(x * 10000) / 10000).toString().replace('-', '−').replace('.', ','); } return f(z[0]) + (z[1] < 0 ? ' − ' : ' + ') + f(Math.abs(z[1])) + 'i'; }

/* equazione a·z² + b·z + c = 0 (a ≠ 0) con coefficienti complessi razionali */
function secondoGrado(a, b, c) {
 a = zc(a); b = zc(b); c = zc(c); if (zisZ(a)) throw new Error('a = 0');
 var delta = zsub(zmul(b, b), zmul(Z(4), zmul(a, c))), S = sqrtZ(delta), due_a = zmul(Z(2), a), mb = zsub(Z(0), b), z1 = null, z2 = null, testo;
 if (S.esatto) { z1 = zdiv(zadd(mb, S.esatto), due_a); z2 = zdiv(zsub(mb, S.esatto), due_a); testo = [zstr(z1), zstr(z2)]; }
 else {
  var dn = S.num, an = znum(due_a), bn = znum(mb);
  var f = function (sg) { var nr = [bn[0] + sg * dn[0], bn[1] + sg * dn[1]], d = an[0] * an[0] + an[1] * an[1]; return [(nr[0] * an[0] + nr[1] * an[1]) / d, (nr[1] * an[0] - nr[0] * an[1]) / d]; };
  testo = ['≈ ' + numStr(f(1)), '≈ ' + numStr(f(-1))];
  if (S.reale) { // Δ reale non quadrato: forma esatta (−b ± √Δ)/(2a) se 2a è reale
   var ds = sqrtZstr(S), ms = zisZ(mb) ? '' : zstr(mb);
   if (zreale(due_a)) { var den = fq(due_a[0]); testo = [(ms ? '(' + ms + ' + ' + ds + ')' : ds) + (den === '1' ? '' : '/' + den), (ms ? '(' + ms + ' − ' + ds + ')' : '−' + ds) + (den === '1' ? '' : '/' + den)]; }
   else testo = ['(' + (ms || '0') + ' + ' + ds + ')/(' + zstr(due_a) + ')', '(' + (ms || '0') + ' − ' + ds + ')/(' + zstr(due_a) + ')'];
   testo.esattoSimbolico = true;
  }
 }
 var n1 = z1 ? znum(z1) : null, n2 = z2 ? znum(z2) : null;
 if (!z1) { var dn2 = S.num, an2 = znum(due_a), bn2 = znum(mb), d2 = an2[0] * an2[0] + an2[1] * an2[1]; n1 = [((bn2[0] + dn2[0]) * an2[0] + (bn2[1] + dn2[1]) * an2[1]) / d2, ((bn2[1] + dn2[1]) * an2[0] - (bn2[0] + dn2[0]) * an2[1]) / d2]; n2 = [((bn2[0] - dn2[0]) * an2[0] + (bn2[1] - dn2[1]) * an2[1]) / d2, ((bn2[1] - dn2[1]) * an2[0] - (bn2[0] - dn2[0]) * an2[1]) / d2]; }
 return { delta: delta, sqrt: S, z1: z1, z2: z2, testo: testo, num: [n1, n2], centro: zdiv(mb, due_a), somma: zdiv(mb, a), prodotto: zdiv(c, a) };
}

/* ================= polinomio da radici e fattorizzazioni ================= */
function daRadici(rad, c) { var p = poly([c === undefined ? 1 : c]); rad.forEach(function (z) { p = pmul(p, poly([zsub(Z(0), zc(z)), 1])); }); return p; }
function gruppi(rad) { var o = []; rad.forEach(function (z) { z = zc(z); var g0 = o.filter(function (x) { return zeq(x.z, z); })[0]; if (g0) g0.m++; else o.push({ z: z, m: 1 }); }); return o; }
function espStr(m) { return m > 1 ? sup(m) : ''; }
function fattoreLin(z) { return pstr(poly([zsub(Z(0), z), 1])); }
function fattC(rad, c) { // fattorizzazione in C[x]
 var G = gruppi(rad), cs = c === undefined ? '' : (zeq(zc(c), Z(1)) ? '' : zstr(zc(c)));
 return (cs ? (/[+−\s]/.test(cs.slice(1)) ? '(' + cs + ')' : cs) : '') + G.map(function (x) { return '(' + fattoreLin(x.z) + ')' + espStr(x.m); }).join('');
}
function fattR(rad, c) { // in R[x]: solo se le radici non reali vengono in coppie coniugate con la stessa molteplicità
 var G = gruppi(rad), reali = G.filter(function (x) { return zreale(x.z); }), alte = G.filter(function (x) { return C.sgn(x.z[1]) > 0; }), basse = G.filter(function (x) { return C.sgn(x.z[1]) < 0; });
 if (alte.length !== basse.length || !alte.every(function (x) { return basse.some(function (y) { return zeq(y.z, zconj(x.z)) && y.m === x.m; }); })) return null;
 var cs = c === undefined ? '' : fq(zc(c)[0]); if (cs === '1') cs = ''; else if (cs === '−1') cs = '−';
 var pezzi = reali.map(function (x) { return '(' + fattoreLin(x.z) + ')' + espStr(x.m); }).concat(alte.map(function (x) {
  var q = poly([zabs2(x.z), zsub(Z(0), zmul(Z(2), [x.z[0], C.ZERO])), 1]); return '(' + pstr(q) + ')' + espStr(x.m);
 }));
 return cs + pezzi.join('');
}
function radiciReali(p) { // radici reali (virgola mobile, solo per disegnare) di un polinomio a coefficienti reali
 if (!p.length || pdeg(p) < 1 || !preale(p)) return [];
 var o = [], N = 4000, a = -50, b = 50, prev = pevalNum(p, a);
 for (var i = 1; i <= N; i++) {
  var x = a + (b - a) * i / N, v = pevalNum(p, x);
  if (v === 0) o.push(x);
  else if (prev * v < 0) { var lo = x - (b - a) / N, hi = x; for (var k = 0; k < 80; k++) { var m = (lo + hi) / 2, vm = pevalNum(p, m); if (vm === 0) { lo = hi = m; break; } if (pevalNum(p, lo) * vm < 0) hi = m; else lo = m; } o.push((lo + hi) / 2); }
  prev = v;
 }
 return o;
}

/* ================= generatori delle domande (puri: testati in Node) ================= */
function intCasuale(a, b, no) { for (var i = 0; i < 100; i++) { var x = rnd(a, b); if (!no || no.indexOf(x) < 0) return x; } return a; }
function polyCasuale(gr, lc, lo, hi) { var c = []; for (var i = 0; i < gr; i++) c.push(rnd(lo, hi)); c.push(lc === undefined ? 1 : lc); return poly(c); }
function coppiaStr(q, r) { return 'q = ' + pstr(q) + ', r = ' + pstr(r); }
function genDivisione(tp) {
 if (tp === 'druf') {
  var f = polyCasuale(rnd(3, 4), pick([1, 1, 2, -1]), -4, 4), a = rnd(-3, 3), v = peval(f, a);
  return { tipo: tp, tool: 'druf', f: f, g: poly([-a, 1]), forma: 'intero', atteso: v[0],
   testo: 'Senza fare la divisione: qual è il resto della divisione di f(x) = ' + pstr(f) + ' per x ' + (a < 0 ? '+ ' + (-a) : '− ' + a) + '?',
   sol: 'Il resto della divisione per x − a è la costante f(a) (appunti p. 22): f(' + istr(BI(a)) + ') = ' + fq(v[0]) + '.' };
 }
 var gg = pick([1, 2, 2]) === 1 ? polyCasuale(1, pick([1, 2]), -3, 3) : polyCasuale(2, 1, -3, 3);
 var q = polyCasuale(rnd(1, 2), pick([1, 2, -1]), -3, 3), r = pdeg(gg) === 1 ? poly([intCasuale(-5, 5, [0])]) : poly([intCasuale(-4, 4), intCasuale(-4, 4, [0])]);
 var f2 = padd(pmul(q, gg), r), giusta = coppiaStr(q, r);
 var d = [coppiaStr(q, pneg(r)), coppiaStr(padd(q, poly([1])), psub(r, gg)), coppiaStr(psub(q, poly([1])), padd(r, gg)), coppiaStr(pneg(q), padd(r, pmul(poly([2]), pmul(q, gg))))];
 var o = opzioni(giusta, d);
 return { tipo: tp, tool: 'dquoz', f: f2, g: gg, opz: o.opz, ok: o.ok, q: q, r: r,
  testo: 'Dividi f(x) = ' + pstr(f2) + ' per g(x) = ' + pstr(gg) + '. Quoziente e resto?',
  sol: 'f = (' + pstr(q) + ')·(' + pstr(gg) + ') + (' + pstr(r) + ') con deg r = ' + gradoStr(pdeg(r)) + ' < ' + pdeg(gg) + ' = deg g. Le altre coppie soddisfano f = qg + r, ma con deg r ≥ deg g (o non lo soddisfano proprio): quoziente e resto sono unici solo con la condizione sul grado.' };
}
function piu(p) { var s = pstr(p); return s[0] === '−' ? ' − ' + s.slice(1) : ' + ' + s; }
function gradoStr(d) { return d === -Infinity ? '−∞' : String(d); }
function fattoreCasuale(no) { var a = intCasuale(-5, 5, no); return { a: a, p: poly([-a, 1]) }; }
function genEuclide(tp) {
 if (tp === 'ebez') {
  var a, b, e; do { a = rnd(11, 99); b = rnd(11, 99); } while (a === b);
  e = ieuclide(a, b);
  return { tipo: tp, tool: 'ebez', forma: 'coppia', a: BI(a), b: BI(b), mcd: e.mcd, atteso: [e.y, e.z],
   testo: 'Con l\'algoritmo di Euclide: GCD(' + a + ', ' + b + ') = ' + istr(e.mcd) + '. Trova due interi y, z con ' + a + '·y + ' + b + '·z = ' + istr(e.mcd) + ' (scrivi "y, z").',
   sol: 'Per esempio y = ' + istr(e.y) + ', z = ' + istr(e.z) + ': ' + a + '·(' + istr(e.y) + ') + ' + b + '·(' + istr(e.z) + ') = ' + istr(e.mcd) + '. Non sono unici: anche y + ' + istr(BI(b) / e.mcd) + 'k, z − ' + istr(BI(a) / e.mcd) + 'k vanno bene.' };
 }
 if (tp === 'einv') {
  var n, a2, c; do { n = rnd(20, 90); a2 = rnd(7, n - 1); } while (ieuclide(a2, n).mcd !== BI(1));
  c = rnd(1, n - 1); var e2 = ieuclide(a2, n), y0 = idivmod(e2.y * BI(c), BI(n)).r;
  return { tipo: tp, tool: 'einv', forma: 'intero', a: BI(a2), n: BI(n), c: BI(c), atteso: y0,
   testo: 'Trova un intero y tale che il resto della divisione (euclidea) di ' + a2 + 'y per ' + n + ' sia ' + c + ' (come la scheda, es. 2–4).',
   sol: 'Euclide: ' + a2 + '·(' + istr(e2.y) + ') + ' + n + '·(' + istr(e2.z) + ') = 1, quindi ' + a2 + '·(' + istr(e2.y) + ') ha resto 1 e basta moltiplicare per ' + c + ': y = ' + istr(e2.y * BI(c)) + ', o il più piccolo positivo y = ' + istr(y0) + ' (va bene ogni y che differisce di un multiplo di ' + n + ').' };
 }
 if (tp === 'epinv') {
  var r1 = rnd(-3, 3), r2 = intCasuale(-3, 3, [r1]), r3 = intCasuale(-3, 3, [r1, r2]), s = intCasuale(-3, 3, [r2, r3]), k = intCasuale(-3, 3, [0]);
  var nn = daRadici([r1, r2, r3]), aa = daRadici([r1, s]), cc = pscal(k, poly([-r1, 1]));
  var mm = daRadici([r2, r3]), u = poly([-s, 1]), eb = peuclide(u, mm), y1 = pdivmod(pscal(k, eb.y), mm).r;
  return { tipo: tp, tool: 'epinv', forma: 'poly', a: aa, n: nn, c: cc, atteso: y1,
   testo: 'Trova un polinomio y(x) tale che il resto della divisione di (' + pstr(aa) + ')·y(x) per ' + pstr(nn) + ' sia ' + pstr(cc) + ' (come la scheda, es. 5–6).',
   sol: 'GCD(' + pstr(aa) + ', ' + pstr(nn) + ') = ' + pstr(poly([-r1, 1])) + ' divide anche ' + pstr(cc) + ': dividendo tutto per questo fattore basta che (' + pstr(u) + ')·y abbia resto ' + fq(C.Q(k)) + ' nella divisione per ' + pstr(mm) + '. Con Bézout tra ' + pstr(u) + ' e ' + pstr(mm) + ' si trova per esempio y(x) = ' + pstr(y1) + ' (va bene ogni y che differisce da questo per un multiplo di ' + pstr(mm) + ').' };
 }
 // emcd: come la domanda 1 del compitino
 var nc = pick([0, 1, 1, 1, 2]), usati = [], comune = poly([1]), i;
 for (i = 0; i < nc; i++) { var fc = fattoreCasuale(usati); usati.push(fc.a); comune = pmul(comune, fc.p); }
 var fu = fattoreCasuale(usati); usati.push(fu.a); var fu2 = fattoreCasuale(usati); usati.push(fu2.a);
 var gv = fattoreCasuale(usati); usati.push(gv.a);
 var fx = pmul(comune, pick([pmul(fu.p, fu2.p), pmul(fu.p, poly([pick([1, 4, 9]), 0, 1]))])), gx = pmul(comune, gv.p);
 if (pdeg(fx) < pdeg(gx)) { var t = fx; fx = gx; gx = t; }
 var m = pmcd(fx, gx);
 return { tipo: 'emcd', tool: 'emcd', forma: 'poly', f: fx, g: gx, atteso: m, monico: true,
  testo: 'Calcolare il massimo comun divisore GCD(f(x), g(x)) in Q[x] di f(x) = ' + pstr(fx) + ' e g(x) = ' + pstr(gx) + '.',
  sol: 'GCD = ' + pstr(m) + (pcost(m) ? ' (f e g non hanno fattori comuni)' : '') + '. Con Euclide: ' + peuclide(fx, gx).righe.map(function (r) { return pstr(r.a) + ' = (' + pstr(r.q) + ')(' + pstr(r.b) + ')' + piu(r.r); }).join('; ') + '; poi si divide l\'ultimo resto non nullo per il suo coefficiente direttore.' };
}
function radStr(z) { return zstr(zc(z)); }
function insiemeStr(L) { return '{' + L.map(radStr).join(', ') + '}'; }
function genRadici(tp) {
 var p = intCasuale(-3, 3, tp === 'rfatt' ? [] : [0]), q = intCasuale(1, 3), r = intCasuale(-3, 3), z0 = Z(p, q);
 if (tp === 'rfatt') {
  var caso = rnd(0, 2), rad, i;
  if (caso === 0) rad = [r, Z(p, q), Z(p, -q)];
  else if (caso === 1) { var r2 = intCasuale(-3, 3, [r]); rad = [r, r2, Z(p, q), Z(p, -q)]; }
  else { var p2 = intCasuale(-2, 2, [p]), q2 = intCasuale(1, 2); rad = [Z(p, q), Z(p, -q), Z(p2, q2), Z(p2, -q2)]; }
  var f = daRadici(rad), giusta = fattR(rad);
  var sbagliataQ = rad.map(function (z) { z = zc(z); return zreale(z) ? z : Z(C.neg(z[0]), z[1]); }); // parte reale col segno sbagliato
  var d1 = fattR(sbagliataQ), d2 = fattC(rad), d3 = rad.map(function (z) { z = zc(z); return zreale(z) ? '(x ' + (C.sgn(z[0]) < 0 ? '− ' + fq(C.neg(z[0])) : '+ ' + fq(z[0])) + ')' : null; }).filter(Boolean).join('') +
   gruppi(rad).filter(function (x) { return C.sgn(x.z[1]) > 0; }).map(function (x) { return '(' + pstr(poly([C.sub(C.mul(x.z[0], x.z[0]), C.mul(x.z[1], x.z[1])), C.mul(C.q(-2), x.z[0]), 1])) + ')'; }).join('');
  var o = opzioni(giusta, [d1, d3].filter(function (d) { var pp = parsePoly(d); return !pp || !peq(pp, f); }).concat([d2])); // un distrattore che ridà f (coppie simmetriche) si scarta
  return { tipo: tp, tool: 'rfatt', f: f, rad: rad, opz: o.opz, ok: o.ok,
   testo: 'Fattorizza in R[x] (fattori a coefficienti reali che non si scompongono più): f(x) = ' + pstr(f) + '. Le radici complesse di f sono ' + insiemeStr(rad) + '.',
   sol: 'f = ' + giusta + '. Ogni coppia z, z̄ dà il fattore reale (x − z)(x − z̄) = x² − 2Re(z)·x + |z|² (appunti p. 23); in C[x] invece f = ' + d2 + ', che però non ha coefficienti reali.' };
 }
 var f2 = daRadici([r, z0, zconj(z0)]), giusta2 = insiemeStr([z0, zconj(z0), r]);
 var o2 = opzioni(giusta2, [insiemeStr([z0, zsub(Z(0), z0), r]), insiemeStr([z0, zconj(z0), -r === r ? r + 1 : -r]), insiemeStr([z0, zsub(Z(0), zconj(z0)), r])]);
 return { tipo: 'rconj', tool: 'rconj', f: f2, z0: z0, opz: o2.opz, ok: o2.ok, rad: [z0, zconj(z0), r],
  testo: 'f(x) = ' + pstr(f2) + ' ha coefficienti reali e la radice ' + zstr(z0) + '. Quali sono tutte le sue radici?',
  sol: 'f è reale, quindi anche ' + zstr(zconj(z0)) + ' è radice; (x − z₀)(x − z̄₀) = ' + pstr(daRadici([z0, zconj(z0)])) + ' divide f e il quoziente è ' + pstr(poly([-r, 1])) + ': la terza radice è ' + istr(BI(r)) + '.' };
}
var A_EQ = [[1, 0], [1, 0], [2, 0], [0, 1], [1, 1], [-1, 0], [1, -1]];
function genEquazioni(tp) {
 if (tp === 'qdelta') {
  var w = Z(intCasuale(-4, 4, [0]), intCasuale(-4, 4, [0])), D = zmul(w, w);
  return { tipo: tp, tool: 'qdelta', forma: 'complesso', delta: D, atteso: w,
   testo: 'Trova una radice quadrata δ di Δ = ' + zstr(D) + ' (cioè δ² = Δ), con δ = x + iy: x² − y² = ' + fq(D[0]) + ', 2xy = ' + fq(D[1]) + '.',
   sol: 'δ = ±(' + zstr(w) + '): (' + zstr(w) + ')² = ' + zstr(D) + '. Dal sistema: x² + y² = |Δ| = ' + C.strSqrt(zabs2(D)) + ', quindi x² = ' + fq(C.mul(w[0], w[0])) + ' e y² = ' + fq(C.mul(w[1], w[1])) + '; il segno di xy è quello di Im Δ.' };
 }
 var a = Z.apply(null, pick(A_EQ)), z1 = Z(intCasuale(-3, 3), intCasuale(-3, 3)), z2;
 do { z2 = Z(intCasuale(-3, 3), intCasuale(-3, 3)); } while (zeq(z1, z2) || (zreale(z1) && zreale(z2)) || zeq(z2, zconj(z1)) || zeq(z2, zsub(Z(0), z1)));
 var b = zsub(Z(0), zmul(a, zadd(z1, z2))), c = zmul(a, zmul(z1, z2)), pol = poly([c, b, a]);
 var giusta = insiemeStr([z1, z2]);
 var o = opzioni(giusta, [insiemeStr([zsub(Z(0), z1), zsub(Z(0), z2)]), insiemeStr([zconj(z1), zconj(z2)]), insiemeStr([zmul(Z(2), z1), zmul(Z(2), z2)]), insiemeStr([z1, zsub(Z(0), z2)])]);
 var R2 = secondoGrado(a, b, c);
 return { tipo: 'qsol', tool: 'qsol', a: a, b: b, c: c, opz: o.opz, ok: o.ok, z: [z1, z2],
  testo: 'Risolvi in C: ' + pstr(pol, 'z') + ' = 0.',
  sol: 'Δ = b² − 4ac = ' + zstr(R2.delta) + ' = (' + sqrtZstr(R2.sqrt) + ')², z = (−b ± δ)/(2a): ' + giusta + '. Controllo: somma = −b/a = ' + zstr(R2.somma) + ', prodotto = c/a = ' + zstr(R2.prodotto) + '.' };
}
function tenta(fn) { for (var i = 0; i < 200; i++) { var e = fn(); if (e && (!e.opz || (e.opz.length >= 3 && e.ok >= 0))) return e; } return fn(); }

/* ================= verifiche delle risposte scritte ================= */
function verificaPoly(e, txt) {
 var p = parsePoly(txt); if (!p) return { ok: false, msg: 'Scrivi un polinomio in x, per esempio x + 4, x^2 − 3x/2 + 1 o (x − 1)(x + 2).' };
 if (e.tipo === 'emcd') {
  if (peq(p, e.atteso)) return { ok: true };
  if (p.length && peq(pmonico(p), e.atteso)) return { ok: true, nota: 'Giusto a meno di una costante: per le note il MCD è monico, quindi si scrive ' + pstr(e.atteso) + '.' };
  return { ok: false };
 }
 if (e.tipo === 'epinv') return { ok: peq(pdivmod(pmul(e.a, p), e.n).r, e.c) };
 return { ok: peq(p, e.atteso) };
}
function verificaIntero(e, txt) {
 var y = parseIntero(txt); if (y === null) return { ok: false, msg: 'Scrivi un numero intero, per esempio −7.' };
 if (e.tipo === 'einv') return { ok: idivmod(e.a * y, e.n).r === e.c };
 if (e.tipo === 'druf') return { ok: C.eq(C.Q(y.toString()), e.atteso) };
 return { ok: false };
}
function verificaCoppia(e, txt) {
 var m = String(txt).replace(/[−–]/g, '-').replace(/[()\s]/g, '').replace(/[yz]=/g, '').split(/[,;]/);
 if (m.length !== 2 || !/^[+-]?\d+$/.test(m[0]) || !/^[+-]?\d+$/.test(m[1])) return { ok: false, msg: 'Scrivi due interi separati da una virgola: y, z (per esempio 3, −1).' };
 return { ok: e.a * BI(m[0]) + e.b * BI(m[1]) === e.mcd };
}
function verificaDelta(e, txt) {
 var v = K.valutaNum(txt); if (!v) return { ok: false, msg: 'Scrivi un numero complesso, per esempio 2 − 3i.' };
 var w = znum(e.atteso), d1 = Math.hypot(v[0] - w[0], v[1] - w[1]), d2 = Math.hypot(v[0] + w[0], v[1] + w[1]);
 return { ok: Math.min(d1, d2) < 1e-9 };
}
function verifica(e, txt) { return e.forma === 'poly' ? verificaPoly(e, txt) : e.forma === 'intero' ? verificaIntero(e, txt) : e.forma === 'coppia' ? verificaCoppia(e, txt) : verificaDelta(e, txt); }

/* ================= interfaccia ================= */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var CSS = '.av2{color:var(--tx)}.av2 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:14px}' +
 '.av2 .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px;min-width:0}.av2 h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}' +
 '.av2 canvas{background:#0b1020;border-radius:10px;width:100%;display:block;max-height:70vh}.av2 canvas.quad{aspect-ratio:1/1}.av2 canvas.basso{aspect-ratio:2/1}.av2 .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.av2 .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:6px 11px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.av2 .eb:hover{border-color:var(--hd,#9fb4ff)}' +
 '.av2 .eb.on{background:#33406e;border-color:var(--hd,#9fb4ff)}.av2 .eb.prim{background:var(--ac);border-color:var(--ac);color:#fff}.av2 .eb:disabled{opacity:.45;cursor:default}' +
 '.av2 .kv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:15px}.av2 .kv b{color:var(--mu);font-weight:600}.av2 .kv span{overflow-wrap:anywhere}' +
 '.av2 input[type=text]{font:inherit;font-size:15px;padding:6px 8px;width:200px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);min-width:0;flex:1}.av2 select{font:inherit;padding:6px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);max-width:100%}' +
 '.av2 .riga{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.av2 .riga label{font-size:14px;color:var(--mu)}.av2 .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}' +
 '.av2 .fbk{font-weight:700;margin:8px 0 4px}.av2 .fbk.si{color:var(--ok)}.av2 .fbk.no{color:var(--rv)}.av2 .veil{filter:blur(7px);pointer-events:none;user-select:none}.av2 .err{color:var(--rv);font-size:13px}' +
 '.av2 .leg{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px}' +
 '.av2 .passi{font-size:14px;line-height:1.5;max-height:340px;overflow:auto;margin-top:6px}.av2 .passi div{padding:4px 6px;border-left:3px solid var(--bd);margin:4px 0}.av2 .passi div.ult{border-left-color:var(--ok)}.av2 .passi div.fut{opacity:.35}' +
 '.av2 table{border-collapse:collapse;font-size:14px;width:100%}.av2 td,.av2 th{border-bottom:1px solid var(--bd);padding:4px 6px;text-align:left;vertical-align:top;overflow-wrap:anywhere}.av2 th{color:var(--mu);font-weight:600}.av2 tr.ult td{color:var(--ok)}' +
 '@media (min-width:1000px){.av2 .grid{grid-template-columns:minmax(0,3fr) minmax(320px,2fr)}}';
var COLF = '#ff9a3c', COLG = '#4dd4ff', COLR = '#ffd24a', COLV = '#c084fc', COLOK = '#51cf66';
function stile() { if (!document.getElementById('av2-css')) { var s = h('style', { id: 'av2-css' }); s.textContent = CSS; document.head.appendChild(s); } }
function selettore(opz, val, onch) { var s = h('select', {}); opz.forEach(function (o) { s.appendChild(h('option', { value: o[0], text: o[1] })); }); s.value = val; s.onchange = function () { onch(s.value); }; return s; }
function kvHtml(r) { return r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span>' + esc(z[1]) + '</span>'; }).join(''); }
var AIUTO = { poly: ['es. x + 4', 'Polinomio in x: x^2 o x², frazioni (3/2)x, prodotti (x − 1)(x + 2).'], intero: ['es. −7', 'Un numero intero.'], coppia: ['es. 3, −1', 'Due interi y, z separati da una virgola.'], complesso: ['es. 2 − 3i', 'Un numero complesso a + bi (frazioni e √ ammessi).'] };
function pannelloDomanda(qbox, st, e, onEsito, ridisegna) {
 qbox.innerHTML = '';
 if (!e) { qbox.appendChild(h('div', { class: 'nt', text: 'Scegli un tipo di domanda. Finché non rispondi, i dati restano coperti.' })); return; }
 qbox.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: e.testo }));
 function chiudi(ok, nota) { st.esito = { ok: ok, nota: nota }; onEsito(ok); ridisegna(); }
 if (e.opz) {
  var r = h('div', {});
  e.opz.forEach(function (o, i) {
   var b = h('button', { class: 'eb', text: o, style: 'display:block;text-align:left', onclick: function () { if (st.esito) return; st.scelta = i; chiudi(i === e.ok); } });
   if (st.esito) { if (i === e.ok) b.style.cssText = 'display:block;text-align:left;background:var(--ok);color:#06281a;border-color:var(--ok)'; else if (i === st.scelta) b.style.cssText = 'display:block;text-align:left;background:var(--rv);color:#2b1400;border-color:var(--rv)'; }
   r.appendChild(b);
  });
  qbox.appendChild(r);
 }
 if (e.forma && !st.esito) {
  var a = AIUTO[e.forma], in1 = h('input', { type: 'text', placeholder: a[0], style: 'min-width:180px' }), msg = h('div', { class: 'err' });
  var bv = h('button', { class: 'eb prim', text: 'Verifica', onclick: function () {
   if (st.esito) return; var v = verifica(e, in1.value);
   if (v.msg && !v.ok) { msg.textContent = v.msg; return; }
   st.ultimaRisposta = in1.value; chiudi(v.ok, v.nota);
  } });
  in1.onkeydown = function (ev) { if (ev.key === 'Enter') bv.onclick(); };
  qbox.appendChild(h('div', { class: 'riga' }, [in1, bv])); qbox.appendChild(msg);
  qbox.appendChild(h('div', { class: 'nt', text: a[1] }));
 } else if (e.forma && st.ultimaRisposta) qbox.appendChild(h('div', { class: 'nt', text: 'Tua risposta: ' + st.ultimaRisposta }));
 if (st.esito) {
  qbox.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto' }));
  if (st.esito.nota) qbox.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: st.esito.nota }));
  if (e.sol) qbox.appendChild(h('div', { class: 'nt', text: 'Soluzione: ' + e.sol }));
 } else qbox.appendChild(h('button', { class: 'eb', text: 'Mostra la soluzione', onclick: function () { if (!st.esito) { st.ultimaRisposta = ''; chiudi(false); } } }));
}
function piedeDomanda(qbox, st, nuova, esci) {
 if (!st.ex) return;
 qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: esci }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
}
function struttura(el, titolo, sinistra, tipi, nuova) {
 var root = h('div', { class: 'av2' }), kv = h('div', { class: 'kv' }), extra = h('div', {}), dati = h('div', {}, [kv, extra]), qbox = h('div', { class: 'qbox' });
 var left = h('div', { class: 'pan' }, [h('h3', { text: titolo })].concat(sinistra));
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { nuova(x[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 return { kv: kv, extra: extra, dati: dati, qbox: qbox };
}
function esitoFn(st, opts) { return function (ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b2-' + st.ex.tool + '-' + (++st.n), ok); }; }

/* grafico di funzioni polinomiali reali su [−X, X] (virgola mobile: solo disegno) */
function grafico(cv, curve, opz) {
 opz = opz || {}; var X = opz.X || 4, dpr = g.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 300;
 cv.width = W * dpr; cv.height = H * dpr; var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
 var ys = [], N = 400; curve.forEach(function (c) { for (var i = 0; i <= N; i++) { var x = -X + 2 * X * i / N, y = pevalNum(c.p, x); if (isFinite(y)) ys.push(y); } });
 ys.sort(function (a, b) { return a - b; });
 var lo = ys.length ? ys[Math.floor(ys.length * 0.1)] : -1, hi = ys.length ? ys[Math.ceil(ys.length * 0.9) - 1] : 1;
 lo = Math.min(lo, -1); hi = Math.max(hi, 1); var pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
 function px(x) { return (x + X) / (2 * X) * W; } function py(y) { return H - (y - lo) / (hi - lo) * H; }
 ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1;
 for (var k = -Math.floor(X); k <= X; k++) { ctx.beginPath(); ctx.moveTo(px(k), 0); ctx.lineTo(px(k), H); ctx.stroke(); }
 ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.moveTo(0, py(0)); ctx.lineTo(W, py(0)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px(0), 0); ctx.lineTo(px(0), H); ctx.stroke();
 ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '12px system-ui,sans-serif';
 for (k = -Math.floor(X); k <= X; k++) if (k) ctx.fillText(String(k).replace('-', '−'), px(k) + 2, py(0) + 13);
 (opz.verticali || []).forEach(function (x) { ctx.strokeStyle = 'rgba(77,212,255,0.6)'; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(px(x), 0); ctx.lineTo(px(x), H); ctx.stroke(); ctx.setLineDash([]); });
 curve.forEach(function (c) {
  ctx.strokeStyle = c.col; ctx.lineWidth = c.larg || 2.5; ctx.setLineDash(c.tratt ? [7, 6] : []); ctx.beginPath(); var su = false;
  for (var i = 0; i <= 2 * N; i++) { var x = -X + X * i / N, y = pevalNum(c.p, x), Y = py(y); if (Y < -2000 || Y > H + 2000) { su = false; continue; } if (su) ctx.lineTo(px(x), Y); else { ctx.moveTo(px(x), Y); su = true; } }
  ctx.stroke(); ctx.setLineDash([]);
 });
 (opz.punti || []).forEach(function (P) { ctx.fillStyle = P.col; ctx.beginPath(); ctx.arc(px(P.x), py(P.y), 5, 0, 2 * PI); ctx.fill(); });
 (opz.etichette || []).forEach(function (t, i) { ctx.fillStyle = t[1]; ctx.font = 'bold 13px system-ui,sans-serif'; ctx.fillText(t[0], 8, 18 + 17 * i); });
}

/* ---------- 1. divisione euclidea ---------- */
var PRESET_DIV = [
 ['Esempio 2.1 delle note', '2x^4 + 5x^3 + 10x^2 + 10x + 3', '2x^3 + x^2 + 4x + 2'],
 ['Compitino 18/02, v1: f per g', 'x^3 − 16x', 'x^2 + 5x + 4'],
 ['Resto = f(2): divisione per x − 2', 'x^3 − 3x^2 + x + 5', 'x − 2'],
 ['Divisione per x² + 1 (radici ±i)', 'x^5 + x + 1', 'x^2 + 1'],
 ['Divisione per x² − 1', 'x^4 + 2x^3 − x + 3', 'x^2 − 1'],
 ['Coefficienti complessi', 'x^3 + i x + 1', '(1 + i)x − 2'],
 ['deg f < deg g: q = 0', 'x + 1', 'x^2 + 1']
];
function toolDivisione(el, opts) {
 stile();
 var st = { f: parsePoly(PRESET_DIV[0][1]), g: parsePoly(PRESET_DIV[0][2]), passo: 99, ex: null, esito: null, punti: { ok: 0, tot: 0 }, n: 0 };
 var inF = h('input', { type: 'text' }), inG = h('input', { type: 'text' }), ierr = h('div', { class: 'err' }), lista = h('div', { class: 'passi' }), cv = h('canvas', { class: 'basso' }), notaGr = h('p', { class: 'nt' });
 var sel = selettore([['', 'Esempi…']].concat(PRESET_DIV.map(function (p, i) { return [String(i), p[0]]; })), '', function (v) { if (v === '') return; st.f = parsePoly(PRESET_DIV[+v][1]); st.g = parsePoly(PRESET_DIV[+v][2]); st.passo = 0; sel.value = ''; upd(); });
 function leggi() { var f = parsePoly(inF.value), gg = parsePoly(inG.value); if (!f || !gg) { ierr.textContent = 'Scrivi f e g come polinomi in x (es. 2x^3 − x + 1/2).'; return; } if (!gg.length) { ierr.textContent = 'g non può essere il polinomio nullo.'; return; } if (pdeg(f) > 14 || pdeg(gg) > 14) { ierr.textContent = 'Grado massimo 14.'; return; } ierr.textContent = ''; st.f = f; st.g = gg; st.passo = 0; upd(); }
 inF.onchange = leggi; inG.onchange = leggi;
 var bInd = h('button', { class: 'eb', text: '◀ passo', onclick: function () { st.passo = Math.max(0, st.passo - 1); upd(); } });
 var bAv = h('button', { class: 'eb prim', text: 'passo ▶', onclick: function () { st.passo++; upd(); } });
 var bTutti = h('button', { class: 'eb', text: 'tutti i passi', onclick: function () { st.passo = 99; upd(); } });
 var U = struttura(el, 'Divisione euclidea tra polinomi, passo per passo', [
  h('div', { class: 'riga' }, [sel]),
  h('div', { class: 'riga' }, [h('label', { html: '<span class="leg" style="background:' + COLF + '"></span>f =' }), inF]),
  h('div', { class: 'riga' }, [h('label', { html: '<span class="leg" style="background:' + COLG + '"></span>g =' }), inG]), ierr,
  h('div', { class: 'riga' }, [bInd, bAv, bTutti]), lista, cv, notaGr,
  h('p', { class: 'nt', text: 'A ogni passo si divide il termine direttore del resto corrente per quello di g: è il prossimo termine del quoziente; lo si moltiplica per g e lo si sottrae (appunti p. 20). Ci si ferma appena deg r < deg g. Sul grafico (solo coefficienti reali): f arancio, g azzurro, r giallo. Nelle radici reali di g (righe tratteggiate) f e r hanno lo stesso valore, perché f = q·g + r.' })],
  [['dquoz', 'Quoziente e resto'], ['druf', 'Resto della divisione per x − a']], nuova);
 function aperta() { return !!(st.ex && !st.esito); }
 function esci() { st.ex = null; st.esito = null; upd(); }
 var esito = esitoFn(st, opts);
 function upd() {
  var d = pdivmod(st.f, st.g), np = d.passi.length, cop = aperta(); st.passo = Math.min(st.passo, np);
  inF.value = pstr(st.f); inG.value = pstr(st.g); [inF, inG, sel, bInd, bAv, bTutti].forEach(function (x) { x.disabled = cop; });
  bInd.disabled = cop || st.passo === 0; bAv.disabled = cop || st.passo >= np;
  lista.innerHTML = '';
  if (!np) lista.appendChild(h('div', { class: 'ult', text: 'deg f = ' + gradoStr(pdeg(st.f)) + ' < deg g = ' + pdeg(st.g) + ': nessun passo, q = 0 e r = f.' }));
  d.passi.forEach(function (p, i) {
   var vis = i < st.passo && !cop;
   lista.appendChild(h('div', { class: vis ? (i === st.passo - 1 ? 'ult' : '') : 'fut', text: 'Passo ' + (i + 1) + ': ' + (vis ? '(' + pstr(pmon(plc(p.resto), pdeg(p.resto))) + ') : (' + pstr(pmon(plc(st.g), pdeg(st.g))) + ') = ' + pstr(p.termine) + ';  ' + pstr(p.resto) + ' − (' + pstr(p.termine) + ')·(' + pstr(st.g) + ') = ' + pstr(p.nuovo) : '…') }));
  });
  var qParz = [], rParz = st.f; d.passi.slice(0, st.passo).forEach(function (p) { qParz = padd(qParz, p.termine); rParz = p.nuovo; });
  var r = [['f', pstr(st.f) + '  (deg ' + gradoStr(pdeg(st.f)) + ')'], ['g', pstr(st.g) + '  (deg ' + pdeg(st.g) + ')']];
  if (st.passo < np) { r.push(['dopo ' + st.passo + ' passi', 'q finora = ' + pstr(qParz) + ', resto corrente = ' + pstr(rParz) + ' (deg ' + gradoStr(pdeg(rParz)) + ' ≥ ' + pdeg(st.g) + ': si continua)']); }
  else {
   r.push(['quoziente q', pstr(d.q)]); r.push(['resto r', pstr(d.r) + '  (deg ' + gradoStr(pdeg(d.r)) + ' < ' + pdeg(st.g) + ')']);
   r.push(['verifica', 'q·g + r = ' + pstr(padd(pmul(d.q, st.g), d.r)) + (peq(padd(pmul(d.q, st.g), d.r), st.f) ? ' = f ✓' : ' ≠ f')]);
   r.push(['g divide f?', d.r.length ? 'no (resto ≠ 0)' : 'sì: f = (' + pstr(d.q) + ')·(' + pstr(st.g) + ')']);
   if (pdeg(st.g) === 1) { var a0 = zdiv(zsub(Z(0), st.g[0]), st.g[1]); r.push(['radice di g', 'a = ' + zstr(a0) + ': f(a) = ' + zstr(peval(st.f, a0)) + ' = r (il resto della divisione per x − a è f(a))']); }
  }
  U.kv.innerHTML = kvHtml(r); U.dati.classList.toggle('veil', cop);
  if (preale(st.f) && preale(st.g) && !cop) {
   cv.style.display = ''; var rg = radiciReali(st.g);
   grafico(cv, [{ p: st.f, col: COLF }, { p: st.g, col: COLG, larg: 1.5 }, { p: d.r, col: COLR, tratt: true }], { X: 4, verticali: rg.filter(function (x) { return Math.abs(x) <= 4; }), punti: rg.filter(function (x) { return Math.abs(x) <= 4; }).map(function (x) { return { x: x, y: pevalNum(st.f, x), col: '#ffffff' }; }), etichette: [['f', COLF], ['g', COLG], ['r (resto)', COLR]] });
   notaGr.textContent = rg.length ? 'Punti bianchi: nelle radici reali di g il grafico di f passa per quello del resto.' : 'g non ha radici reali: niente righe tratteggiate.';
  } else { cv.style.display = cop ? '' : 'none'; if (cop) grafico(cv, [], {}); notaGr.textContent = cop ? '' : 'Coefficienti non reali: niente grafico.'; }
  pannelloDomanda(U.qbox, st, st.ex, esito, upd); piedeDomanda(U.qbox, st, nuova, esci);
 }
 function nuova(tp) { var e = tenta(function () { return genDivisione(tp); }); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; st.f = e.f; st.g = e.g; st.passo = 99; upd(); }
 upd();
 if (g.addEventListener) g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

/* ---------- 2. algoritmo di Euclide e Bézout ---------- */
var PRESET_EU = [
 ['Scheda Euclide es. 1 (a): 12, 34', 'int', '12', '34'], ['Scheda es. 1 (b): 13, 34', 'int', '13', '34'], ['Scheda es. 1 (c): 13, 31', 'int', '13', '31'],
 ['Esempio 1.1 delle note: 124, −17', 'int', '124', '-17'], ['Scheda es. 2: 50 e 71', 'int', '50', '71'], ['Scheda es. 4: 43 e 64', 'int', '43', '64'],
 ['Scheda es. 1 (d)', 'pol', 'x^3 + x^2 + x + 1', 'x^2 − 2x − 3'], ['Scheda es. 1 (e)', 'pol', 'x^3 + 1', 'x^2 − 1'], ['Scheda es. 1 (f)', 'pol', 'x^5 + 2x^3', 'x^4'],
 ['Esempio 2.2 delle note', 'pol', '2x^4 + 5x^3 + 10x^2 + 10x + 3', '2x^3 + x^2 + 4x + 2'],
 ['Compitino 18/02, v1', 'pol', 'x^3 − 16x', 'x^2 + 5x + 4'], ['Compitino 18/02, v2', 'pol', 'x^3 − 16x', 'x^2 − 5x + 4'], ['Compitino 18/02, v3', 'pol', 'x^3 + 16x', 'x^2 − 5x + 4'],
 ['Scheda es. 5: x² − 5x + 6 e x³ − 9x', 'pol', 'x^3 − 9x', 'x^2 − 5x + 6'], ['Scheda es. 6: x² + 2x + 1 e x³ + 4x² + 3x', 'pol', 'x^3 + 4x^2 + 3x', 'x^2 + 2x + 1']
];
function toolEuclide(el, opts) {
 stile();
 var st = { modo: 'pol', a: '', b: '', ex: null, esito: null, punti: { ok: 0, tot: 0 }, n: 0 };
 function carica(i) { var p = PRESET_EU[i]; st.modo = p[1]; st.a = p[1] === 'int' ? BI(p[2]) : parsePoly(p[2]); st.b = p[1] === 'int' ? BI(p[3]) : parsePoly(p[3]); }
 carica(10);
 var inA = h('input', { type: 'text' }), inB = h('input', { type: 'text' }), ierr = h('div', { class: 'err' }), tab = h('div', { style: 'overflow-x:auto' }), cv = h('canvas', { class: 'basso', style: 'aspect-ratio:3/1' });
 var sel = selettore([['', 'Esempi…']].concat(PRESET_EU.map(function (p, i) { return [String(i), p[0]]; })), '', function (v) { if (v === '') return; carica(+v); sel.value = ''; upd(); });
 var selM = selettore([['pol', 'Polinomi'], ['int', 'Numeri interi']], st.modo, function (v) { st.modo = v; st.a = v === 'int' ? BI(124) : parsePoly('x^3 − 16x'); st.b = v === 'int' ? BI(-17) : parsePoly('x^2 + 5x + 4'); upd(); });
 function leggi() {
  if (st.modo === 'int') { var a = parseIntero(inA.value), b = parseIntero(inB.value); if (a === null || b === null || b === BI(0)) { ierr.textContent = 'Scrivi due interi, il secondo diverso da 0.'; return; } st.a = a; st.b = b; }
  else { var f = parsePoly(inA.value), gg = parsePoly(inB.value); if (!f || !gg || !gg.length) { ierr.textContent = 'Scrivi due polinomi, il secondo non nullo.'; return; } if (pdeg(f) > 12 || pdeg(gg) > 12) { ierr.textContent = 'Grado massimo 12.'; return; } st.a = f; st.b = gg; }
  ierr.textContent = ''; upd();
 }
 inA.onchange = leggi; inB.onchange = leggi;
 var U = struttura(el, 'Algoritmo di Euclide e identità di Bézout', [
  h('div', { class: 'riga' }, [selM, sel]),
  h('div', { class: 'riga' }, [h('label', { text: 'f (o a) =' }), inA]), h('div', { class: 'riga' }, [h('label', { text: 'g (o b) =' }), inB]), ierr, tab, cv,
  h('p', { class: 'nt', text: 'Ogni riga è una divisione: il divisore diventa il dividendo e il resto diventa il divisore (r₋₁ = f, r₀ = g). L\'ultimo resto non nullo è il MCD a meno di una costante: per i polinomi si divide per il coefficiente direttore (MCD monico), per gli interi si prende il valore assoluto. Colonne y, z: ogni resto si scrive come rᵢ = yᵢ·f + zᵢ·g (è la "risalita" di Bézout fatta in avanti). Il grafico a barre mostra i gradi (o i valori |rᵢ|) che scendono: per questo l\'algoritmo finisce.' })],
  [['emcd', 'MCD di due polinomi (compitino)'], ['ebez', 'Bézout tra interi'], ['einv', 'Resto di a·y per n'], ['epinv', 'Resto di a(x)·y(x) per n(x)']], nuova);
 function aperta() { return !!(st.ex && !st.esito); }
 function esci() { st.ex = null; st.esito = null; upd(); }
 var esito = esitoFn(st, opts);
 function barre(vals, etich) {
  var dpr = g.devicePixelRatio || 1, W = cv.clientWidth || 600, H = cv.clientHeight || 200; cv.width = W * dpr; cv.height = H * dpr;
  var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  var mx = Math.max.apply(null, vals.map(function (v) { return v || 0; }).concat([1])), n = vals.length, bw = Math.min(70, (W - 20) / n - 8);
  vals.forEach(function (v, i) { // v = null: resto nullo (grado −∞, valore 0); in verde l'ultimo resto non nullo
   var x = 10 + i * (bw + 8), bh = (H - 40) * (v || 0) / mx; ctx.fillStyle = i === n - 2 ? COLOK : i < 2 ? COLF : COLR; ctx.fillRect(x, H - 22 - bh, bw, bh);
   ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '12px system-ui,sans-serif'; ctx.fillText(etich[i], x, H - 6); ctx.fillText(v === null ? (st.modo === 'int' ? '0' : '−∞') : String(v), x + 2, H - 26 - bh);
  });
 }
 function upd() {
  var cop = aperta(), r = [], righe, html;
  selM.value = st.modo; [inA, inB, sel, selM].forEach(function (x) { x.disabled = cop; });
  if (st.modo === 'int') {
   inA.value = istr(st.a); inB.value = istr(st.b);
   var e = ieuclide(st.a, st.b); righe = e.righe;
   html = '<table><tr><th>i</th><th>divisione</th><th>yᵢ</th><th>zᵢ</th></tr>' + righe.map(function (x, i) { return '<tr' + (i === righe.length - 2 || (righe.length === 1 && i === 0) ? ' class="ult"' : '') + '><td>' + (i + 1) + '</td><td>' + esc(istr(x.a) + ' = (' + istr(x.q) + ')·(' + istr(x.b) + ') + ' + istr(x.r)) + '</td><td>' + esc(x.r === BI(0) ? '' : istr(x.y)) + '</td><td>' + esc(x.r === BI(0) ? '' : istr(x.z)) + '</td></tr>'; }).join('') + '</table>';
   r.push(['MCD', 'GCD(' + istr(st.a) + ', ' + istr(st.b) + ') = ' + istr(e.mcd) + ' (|ultimo resto non nullo|)']);
   r.push(['Bézout', 'y = ' + istr(e.y) + ', z = ' + istr(e.z)]);
   r.push(['verifica', istr(st.a) + '·(' + istr(e.y) + ') + ' + istr(st.b) + '·(' + istr(e.z) + ') = ' + istr(st.a * e.y + st.b * e.z) + (st.a * e.y + st.b * e.z === e.mcd ? ' ✓' : ' ✗')]);
   if (e.mcd === BI(1)) { var nb = st.b < BI(0) ? -st.b : st.b; r.push(['inverso', istr(st.a) + '·(' + istr(e.y) + ') ha resto 1 nella divisione per ' + istr(nb) + ': y = ' + istr(idivmod(e.y, nb).r) + ' risolve "resto di ' + istr(st.a) + 'y per ' + istr(nb) + ' = 1"']); }
   barre([st.a, st.b].concat(righe.map(function (x) { return x.r; })).map(function (v) { return v === BI(0) ? null : Number(v < BI(0) ? -v : v); }), ['|f|', '|g|'].concat(righe.map(function (x, i) { return 'r' + (i + 1); })));
  } else {
   inA.value = pstr(st.a); inB.value = pstr(st.b);
   var e2 = peuclide(st.a, st.b); righe = e2.righe;
   html = '<table><tr><th>i</th><th>divisione</th><th>yᵢ</th><th>zᵢ</th></tr>' + righe.map(function (x, i) { return '<tr' + (i === righe.length - 2 || (righe.length === 1 && i === 0) ? ' class="ult"' : '') + '><td>' + (i + 1) + '</td><td>' + esc(pstr(x.a) + ' = (' + pstr(x.q) + ')·(' + pstr(x.b) + ')' + piu(x.r)) + '</td><td>' + esc(x.r.length ? pstr(x.y) : '') + '</td><td>' + esc(x.r.length ? pstr(x.z) : '') + '</td></tr>'; }).join('') + '</table>';
   r.push(['ultimo resto ≠ 0', pstr(e2.ultimo) + ' (coefficiente direttore ' + zstr(e2.lc) + ')']);
   r.push(['MCD (monico)', pstr(e2.mcd) + (pcost(e2.mcd) ? ': f e g sono coprimi' : '')]);
   r.push(['Bézout', 'y = ' + pstr(e2.y) + ', z = ' + pstr(e2.z)]);
   var ver = padd(pmul(e2.y, st.a), pmul(e2.z, st.b));
   r.push(['verifica', 'y·f + z·g = ' + pstr(ver) + (peq(ver, e2.mcd) ? ' ✓' : ' ✗')]);
   barre([st.a, st.b].concat(righe.map(function (x) { return x.r; })).map(function (p) { return p.length ? pdeg(p) : null; }), ['deg f', 'deg g'].concat(righe.map(function (x, i) { return x.r.length ? 'deg r' + (i + 1) : 'r' + (i + 1) + '=0'; })));
  }
  tab.innerHTML = cop ? '' : html; cv.style.visibility = cop ? 'hidden' : '';
  U.kv.innerHTML = kvHtml(r); U.dati.classList.toggle('veil', cop);
  pannelloDomanda(U.qbox, st, st.ex, esito, upd); piedeDomanda(U.qbox, st, nuova, esci);
 }
 function nuova(tp) {
  var e = tenta(function () { return genEuclide(tp); }); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = '';
  if (tp === 'emcd') { st.modo = 'pol'; st.a = e.f; st.b = e.g; } else if (tp === 'epinv') { st.modo = 'pol'; st.a = e.n; st.b = e.a; } else if (tp === 'ebez') { st.modo = 'int'; st.a = e.a; st.b = e.b; } else { st.modo = 'int'; st.a = e.a; st.b = e.n; }
  upd();
 }
 upd();
 if (g.addEventListener) g.addEventListener('resize', function () { if (el.isConnected) upd(); });
}

/* ---------- 3. radici e fattorizzazione ---------- */
var PRESET_RAD = [ // [etichetta, radici, reale]
 ['x⁴ − 1 (esempio 2.10)', [1, -1, [0, 1]], true], ['x² + 1 (esempio 2.9)', [[0, 1]], true], ['x² − 4x + 13 (radici 2 ± 3i)', [[2, 3]], true],
 ['(x − 2)³(x + 1): molteplicità', [2, 2, 2, -1], true], ['grado 3 con una coppia', [1, [-1, 2]], true], ['x³ − 1', [1, [-0.5, 0]], true],
 ['x − i (coefficienti non reali)', [[0, 1]], false], ['(x − i)(x − 2): non reale', [[0, 1], 2], false]
];
function toolRadici(el, opts) {
 stile();
 // st.lib: radici "libere"; con reale = true ogni radice non reale porta con sé la coniugata
 var st = { lib: [Z(1), Z(-1), Z(0, 1)], reale: true, ex: null, esito: null, punti: { ok: 0, tot: 0 }, n: 0, fisse: null };
 function radici() { if (st.fisse) return st.fisse; var o = []; st.lib.forEach(function (z) { o.push(z); if (st.reale && !zreale(z)) o.push(zconj(z)); }); return o; }
 var cv = h('canvas', { class: 'quad' }), cg = h('canvas', { class: 'basso' }), notaG = h('p', { class: 'nt' });
 var sel = selettore([['', 'Esempi…']].concat(PRESET_RAD.map(function (p, i) { return [String(i), p[0]]; })), '', function (v) {
  if (v === '') return; var p = PRESET_RAD[+v]; st.reale = p[2]; st.lib = p[1].map(function (x) { return zc(x); }); sel.value = '';
  if (+v === 5) st.lib = [Z(1), Z('-1/2', 0)]; // x³ − 1: radici 1, −1/2 ± (√3/2)i non sono sulla griglia: si mostra con 1 e la coppia più vicina
  upd();
 });
 var chk = h('input', { type: 'checkbox' }); chk.checked = st.reale; chk.onchange = function () { st.reale = chk.checked; if (st.reale) st.lib = st.lib.filter(function (z, i) { return zreale(z) || !st.lib.slice(0, i).some(function (w) { return zeq(w, zconj(z)); }); }); upd(); };
 var bPiu = h('button', { class: 'eb', text: '+ radice', onclick: function () { if (radici().length < 7) { st.lib.push(Z(rnd(-2, 2), 0)); upd(); } } });
 var bMeno = h('button', { class: 'eb', text: '− radice', onclick: function () { if (st.lib.length > 1) { st.lib.pop(); upd(); } } });
 var U = struttura(el, 'Radici e fattorizzazione: in C[x] e in R[x]', [cv, h('div', { class: 'riga' }, [sel, bPiu, bMeno, h('label', {}, [chk, ' coefficienti reali (radici coniugate)'])]),
  h('p', { class: 'nt', text: 'Trascina le radici (griglia di passo 1/2): il polinomio monico f = (x − z₁)…(x − zₙ) si aggiorna in modo esatto. Con "coefficienti reali" ogni radice non reale porta con sé la coniugata (viola): è proprio la condizione perché f sia reale (appunti p. 23). Due radici sovrapposte = molteplicità 2.' }),
  cg, notaG], [['rconj', 'Trova le altre radici'], ['rfatt', 'Fattorizza in R[x]']], nuova);
 var vw = g.AlgVista3D.crea(cv, { L: 4, dim: 2, rapporto: 1 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci() { st.ex = null; st.esito = null; st.fisse = null; upd(); }
 var esito = esitoFn(st, opts);
 function daFloat(P) { return Z(C.q(Math.round(P[0] * 2), 2), C.q(Math.round(P[1] * 2), 2)); }
 function maniglie() {
  vw.maniglie.length = 0;
  st.lib.forEach(function (z0, i) { vw.maniglie.push({ get: function () { var n = znum(st.lib[i] || Z(0)); return [n[0], n[1], 0]; }, set: function (P) { st.lib[i] = daFloat(P); upd(true); }, fine: function () { upd(); }, col: COLF, attiva: function () { return !aperta() && !st.fisse; } }); });
 }
 vw.disegna(function (D) {
  if (aperta() && st.ex.tipo === 'rconj') { var z = znum(st.ex.z0); D.punto([z[0], z[1], 0], COLF, 'z₀', 6); return; }
  if (aperta()) return;
  var R2 = radici(), G = gruppi(R2);
  G.forEach(function (x) { var n = znum(x.z), lib = st.fisse || st.lib.some(function (w) { return zeq(w, x.z); }); D.punto([n[0], n[1], 0], lib ? COLF : COLV, zstr(x.z) + (x.m > 1 ? ' (m = ' + x.m + ')' : ''), 5 + 2 * (x.m - 1)); });
  if (st.reale || st.fisse) G.forEach(function (x) { if (C.sgn(x.z[1]) > 0) { var n = znum(x.z); D.segmento([n[0], n[1], 0], [n[0], -n[1], 0], 'rgba(192,132,252,0.6)', 1.5, true); } });
 });
 function upd(soloDisegno) {
  if (!soloDisegno) {
   var cop = aperta(); maniglie(); chk.checked = st.reale; [sel, chk, bPiu, bMeno].forEach(function (x) { x.disabled = cop || !!st.fisse; });
   var R2 = radici(), f = daRadici(R2), G = gruppi(R2), r = [];
   r.push(['f(x)', pstr(f)]);
   r.push(['grado', pdeg(f) + ' = numero di radici contate con molteplicità (' + G.map(function (x) { return zstr(x.z) + (x.m > 1 ? ' ×' + x.m : ''); }).join(', ') + ')']);
   r.push(['coefficienti', preale(f) ? 'tutti reali: f ∈ R[x]' : 'non tutti reali: le radici non reali non vengono in coppie coniugate']);
   r.push(['in C[x]', fattC(R2)]);
   var fr = preale(f) ? fattR(R2) : null;
   r.push(['in R[x]', fr ? fr + (G.some(function (x) { return !zreale(x.z); }) ? '  (fattori di grado 2: x² − 2Re(z)x + |z|², senza radici reali)' : '  (tutti fattori di grado 1)') : 'f non è reale']);
   var nr = R2.filter(zreale).length;
   r.push(['radici reali', nr + (preale(f) && pdeg(f) % 2 === 1 ? ' (grado dispari ⇒ almeno una)' : '')]);
   U.kv.innerHTML = kvHtml(r); U.dati.classList.toggle('veil', cop);
   if (preale(f) && !cop) {
    cg.style.display = ''; var reali = gruppi(R2.filter(zreale));
    grafico(cg, [{ p: f, col: COLF }], { X: 4, punti: reali.map(function (x) { return { x: C.toNum(x.z[0]), y: 0, col: '#ffffff' }; }).filter(function (P) { return Math.abs(P.x) <= 4; }), etichette: [['y = f(x) per x reale', COLF]] });
    notaG.textContent = 'Il grafico reale tocca l\'asse x solo nelle radici reali (punti bianchi); le radici non reali non si vedono qui.' + (reali.some(function (x) { return x.m % 2 === 0; }) ? ' Con molteplicità pari il grafico tocca l\'asse senza attraversarlo.' : '');
   } else { cg.style.display = 'none'; notaG.textContent = cop ? '' : 'f non è reale: niente grafico su R.'; }
   pannelloDomanda(U.qbox, st, st.ex, esito, function () { if (st.esito && st.ex) st.fisse = st.ex.rad.map(zc); upd(); }); piedeDomanda(U.qbox, st, nuova, esci);
  }
  vw.ridisegna();
 }
 function nuova(tp) { var e = tenta(function () { return genRadici(tp); }); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; st.fisse = null; upd(); }
 upd();
}

/* ---------- 4. equazioni di secondo grado in C ---------- */
var PRESET_EQ = [ // [etichetta, a, b, c, biquadratica]
 ['Scheda es. 2 (a): 2z² − 2z + 1', '2', '-2', '1'], ['Scheda es. 2 (b): 2z² − 3iz − 4', '2', '-3i', '-4'], ['Scheda es. 2 (c): (i − 1)z² + z − 1', 'i-1', '1', '-1'],
 ['Scheda es. 2 (d): z² − (3 + 2i)z + 5 + i', '1', '-(3+2i)', '5+i'], ['Scheda es. 2 (e): z⁴ − 2iz² + 1', '1', '-2i', '1', true], ['Scheda es. 2 (f): iz² − (2 + 2i)z + 6 − 3i', 'i', '-(2+2i)', '6-3i'],
 ['Scheda es. 2 (g): z⁴ + (1 − 2i)z² − 2i', '1', '1-2i', '-2i', true], ['Maffei 3.10: z² + 5z + 10', '1', '5', '10'], ['Maffei 3.16: z² + (i − 1)z − i', '1', 'i-1', '-i']
];
function leggiC(t) { var p = parsePoly(t); if (!p || pdeg(p) > 0) return null; return p.length ? p[0] : Z(0); }
function toolEquazioni(el, opts) {
 stile();
 var st = { a: Z(1), b: zsub(Z(0), Z(3, 2)), c: Z(5, 1), biq: false, ex: null, esito: null, punti: { ok: 0, tot: 0 }, n: 0 };
 var cv = h('canvas', { class: 'quad' }), inA = h('input', { type: 'text', style: 'width:90px' }), inB = h('input', { type: 'text', style: 'width:90px' }), inC = h('input', { type: 'text', style: 'width:90px' }), ierr = h('div', { class: 'err' });
 var chk = h('input', { type: 'checkbox' }); chk.onchange = function () { st.biq = chk.checked; upd(); };
 var sel = selettore([['', 'Esempi…']].concat(PRESET_EQ.map(function (p, i) { return [String(i), p[0]]; })), '', function (v) { if (v === '') return; var p = PRESET_EQ[+v]; st.a = leggiC(p[1]); st.b = leggiC(p[2]); st.c = leggiC(p[3]); st.biq = !!p[4]; sel.value = ''; upd(); });
 function leggi() { var a = leggiC(inA.value), b = leggiC(inB.value), c = leggiC(inC.value); if (!a || !b || !c || zisZ(a)) { ierr.textContent = 'Scrivi a, b, c come numeri complessi (es. 2 − 3i, i/2), con a ≠ 0.'; return; } ierr.textContent = ''; st.a = a; st.b = b; st.c = c; upd(); }
 inA.onchange = inB.onchange = inC.onchange = leggi;
 var U = struttura(el, 'Equazioni di secondo grado in C', [cv, h('div', { class: 'riga' }, [sel]),
  h('div', { class: 'riga' }, [h('label', { text: 'a =' }), inA, h('label', { text: 'b =' }), inB, h('label', { text: 'c =' }), inC]),
  h('div', { class: 'riga' }, [h('label', {}, [chk, ' biquadratica: a·z⁴ + b·z² + c = 0 (si pone w = z²)'])]), ierr,
  h('p', { class: 'nt', text: 'Formula risolutiva anche in C: z = (−b ± δ)/(2a) con δ² = Δ = b² − 4ac. δ si trova risolvendo x² − y² = Re Δ e 2xy = Im Δ (con x² + y² = |Δ|). Nel disegno: le due soluzioni (gialle) sono simmetriche rispetto al punto −b/(2a) (bianco). Se Δ non è un quadrato di un complesso con parti razionali le soluzioni sono scritte con √ o con "≈".' })],
  [['qsol', 'Risolvi l\'equazione'], ['qdelta', 'Radice quadrata di Δ']], nuova);
 var vw = g.AlgVista3D.crea(cv, { L: 4, dim: 2, rapporto: 1 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci() { st.ex = null; st.esito = null; upd(); }
 var esito = esitoFn(st, opts);
 function calcola() {
  var R2 = secondoGrado(st.a, st.b, st.c), z = [];
  if (!st.biq) return { R: R2, pts: R2.num, nomi: R2.testo };
  var nomi = [], pts = [];
  [0, 1].forEach(function (k) {
   var w = k ? R2.z2 : R2.z1, wn = R2.num[k];
   if (w) { var S = sqrtZ(w), t = sqrtZstr(S); nomi.push(S.esatto || S.reale ? '±' + (/[+−]/.test(t.slice(1)) ? '(' + t + ')' : t) : '±(' + t + ')'); pts.push(S.num, [-S.num[0], -S.num[1]]); }
   else { var m = Math.hypot(wn[0], wn[1]), x = Math.sqrt((m + wn[0]) / 2), y = Math.sqrt(Math.max(0, (m - wn[0]) / 2)) * (wn[1] < 0 ? -1 : 1); nomi.push('±(≈ ' + numStr([x, y]) + ')'); pts.push([x, y], [-x, -y]); }
  });
  return { R: R2, pts: pts, nomi: nomi };
 }
 vw.disegna(function (D) {
  if (aperta()) return;
  var K2 = calcola(), cn = znum(K2.R.centro);
  if (!st.biq) { D.punto([cn[0], cn[1], 0], '#ffffff', '−b/2a', 4); K2.pts.forEach(function (p, i) { D.segmento([cn[0], cn[1], 0], [p[0], p[1], 0], 'rgba(255,210,74,0.6)', 1.5, true); D.punto([p[0], p[1], 0], COLR, 'z' + (i + 1), 6); }); }
  else K2.pts.forEach(function (p) { D.punto([p[0], p[1], 0], COLR, '', 6); });
 });
 function upd() {
  var cop = aperta(); chk.checked = st.biq; [inA, inB, inC, sel, chk].forEach(function (x) { x.disabled = cop; });
  inA.value = zstr(st.a); inB.value = zstr(st.b); inC.value = zstr(st.c);
  var K2 = calcola(), R2 = K2.R, v = st.biq ? 'w' : 'z', r = [];
  r.push(['equazione', st.biq ? pstr(poly([st.c, Z(0), st.b, Z(0), st.a]), 'z') + ' = 0, con w = z²: ' + pstr(poly([st.c, st.b, st.a]), 'w') + ' = 0' : pstr(poly([st.c, st.b, st.a]), 'z') + ' = 0']);
  r.push(['Δ = b² − 4ac', zstr(R2.delta)]);
  r.push(['δ (δ² = Δ)', sqrtZstr(R2.sqrt) + (R2.sqrt.esatto ? '  (x² − y² = ' + fq(R2.delta[0]) + ', 2xy = ' + fq(R2.delta[1]) + ')' : '')]);
  r.push([v + '₁, ' + v + '₂ = (−b ± δ)/(2a)', R2.testo.join(' ; ')]);
  if (R2.z1) r.push(['controllo', v + '₁ + ' + v + '₂ = ' + zstr(zadd(R2.z1, R2.z2)) + ' = −b/a, ' + v + '₁·' + v + '₂ = ' + zstr(zmul(R2.z1, R2.z2)) + ' = c/a']);
  if (st.biq) r.push(['z = ±√w', K2.nomi.join(' ; ') + ' (4 soluzioni)']);
  if (!st.biq && preale(poly([st.a, st.b, st.c])) && !R2.sqrt.esatto && R2.sqrt.immag) r.push(['nota', 'coefficienti reali e Δ < 0: le due soluzioni sono coniugate']);
  U.kv.innerHTML = kvHtml(r); U.dati.classList.toggle('veil', cop);
  pannelloDomanda(U.qbox, st, st.ex, esito, upd); piedeDomanda(U.qbox, st, nuova, esci);
  vw.ridisegna();
 }
 function nuova(tp) { var e = tenta(function () { return genEquazioni(tp); }); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; if (e.a) { st.a = e.a; st.b = e.b; st.c = e.c; st.biq = false; } upd(); }
 upd();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'divisione', title: 'Divisione euclidea tra polinomi, passo per passo', units: ['d2-3', 'd2-6'] },
 { id: 'euclide', title: 'Algoritmo di Euclide e Bézout (interi e polinomi)', units: ['d2-4', 'd2-2', 'd2-5'] },
 { id: 'radici', title: 'Radici e fattorizzazione in C[x] e in R[x]', units: ['d2-7', 'd2-6'] },
 { id: 'equazioni', title: 'Equazioni di secondo grado in C (scheda es. 2)', units: ['d2-1'] },
 // nascosti: servono a rimettere "da rivedere" l'argomento giusto quando una domanda è sbagliata
 { id: 'dquoz', title: 'Quoziente e resto', units: ['d2-3'], nascosto: true },
 { id: 'druf', title: 'Resto della divisione per x − a', units: ['d2-6'], nascosto: true },
 { id: 'emcd', title: 'MCD di due polinomi', units: ['d2-4'], nascosto: true },
 { id: 'ebez', title: 'Bézout tra interi', units: ['d2-2'], nascosto: true },
 { id: 'einv', title: 'Resto di a·y per n', units: ['d2-2'], nascosto: true },
 { id: 'epinv', title: 'Resto di a(x)·y(x) per n(x)', units: ['d2-5'], nascosto: true },
 { id: 'rconj', title: 'Radici coniugate', units: ['d2-7'], nascosto: true },
 { id: 'rfatt', title: 'Fattorizzazione in R[x]', units: ['d2-7'], nascosto: true },
 { id: 'qsol', title: 'Equazioni di secondo grado in C', units: ['d2-1'], nascosto: true },
 { id: 'qdelta', title: 'Radice quadrata di un complesso', units: ['d2-1'], nascosto: true }
];
var FN = { divisione: toolDivisione, euclide: toolEuclide, radici: toolRadici, equazioni: toolEquazioni };
g.AtlasAlgB2 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  ['divisione', 'euclide', 'radici', 'equazioni'].forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { Z: Z, zc: zc, poly: poly, polyAlto: polyAlto, pnorm: pnorm, pdeg: pdeg, padd: padd, psub: psub, pneg: pneg, pmul: pmul, pscal: pscal, pmon: pmon, ppow: ppow, peq: peq, peval: peval, pevalNum: pevalNum,
  preale: preale, pconj: pconj, pmonico: pmonico, pdivmod: pdivmod, peuclide: peuclide, pmcd: pmcd, pdivide: pdivide, idivmod: idivmod, ieuclide: ieuclide, pstr: pstr, parsePoly: parsePoly, parseIntero: parseIntero,
  sqrtZ: sqrtZ, sqrtZstr: sqrtZstr, secondoGrado: secondoGrado, daRadici: daRadici, gruppi: gruppi, fattC: fattC, fattR: fattR, radiciReali: radiciReali, insiemeStr: insiemeStr,
  genDivisione: genDivisione, genEuclide: genEuclide, genRadici: genRadici, genEquazioni: genEquazioni, tenta: tenta, verifica: verifica,
  PRESET_DIV: PRESET_DIV, PRESET_EU: PRESET_EU, PRESET_RAD: PRESET_RAD, PRESET_EQ: PRESET_EQ, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB2;
})(typeof window !== 'undefined' ? window : globalThis);
