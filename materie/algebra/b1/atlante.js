/* Algebra lineare · Blocco 1 · Laboratori: piano di Argand (somma, prodotto, coniugato, inverso, quoziente); forma polare e
 * potenze sulla circonferenza unitaria; radici n-esime (il poligono regolare); insiemi del piano complesso e loro preimmagini
 * (z², z³, 1/z, z̄, iz); funzioni a tratti (immagine e preimmagine di intervalli, retta orizzontale).
 * Calcoli esatti: complessi con parti razionali (AlgCore, frazioni BigInt); numeri della forma c·√k per le forme polari con
 * angoli notevoli (multipli di π/6 e di π/4); angoli come multipli razionali di π; preimmagini delle funzioni con estremi della
 * forma p ± √D. Dove il valore non è esprimibile così (argomento non notevole, radice non intera del modulo) è scritto "≈".
 * Convenzione delle note di D'Adderio (p. 8–9): arg z ∈ [0, 2π[, in senso antiorario dal semiasse reale positivo.
 * Il disegno usa la virgola mobile solo per disegnare; il laboratorio "Insiemi" colora ogni pixel controllando la definizione
 * dell'insieme (T(z) ∈ B), in modo indipendente dalla descrizione scritta, che viene dalla formula.
 * Domande "prevedi e verifica": i dati restano coperti finché non rispondi; esiti con opts.onResult('atlas-b1-<tool>-<n>', ok),
 * <tool> = uno dei tool nascosti. Test: tests/atlante_algebra_b1_test.js. */
(function (g) {
'use strict';
var C = g.AlgCore || (typeof require !== 'undefined' ? require('../core/esatto.js') : null);
var PI = Math.PI;

function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function mescola(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function fq(x) { return C.str(x).replace(/-/g, '−'); }
function uniche(a) { var o = []; a.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
/* opzioni: la giusta + 3 distrattori diversi, mescolate */
function opzioni(giusta, distr) { var d = uniche(distr.filter(function (x) { return x !== giusta; })).slice(0, 3); var o = mescola([giusta].concat(d)); return { opz: o, ok: o.indexOf(giusta) }; }

/* ================= complessi con parti razionali ================= */
function Z(a, b) { return [C.Q(a), C.Q(b === undefined ? 0 : b)]; }
function zadd(u, v) { return [C.add(u[0], v[0]), C.add(u[1], v[1])]; }
function zsub(u, v) { return [C.sub(u[0], v[0]), C.sub(u[1], v[1])]; }
function zmul(u, v) { return [C.sub(C.mul(u[0], v[0]), C.mul(u[1], v[1])), C.add(C.mul(u[0], v[1]), C.mul(u[1], v[0]))]; }
function zconj(u) { return [u[0], C.neg(u[1])]; }
function zabs2(u) { return C.add(C.mul(u[0], u[0]), C.mul(u[1], u[1])); }
function zinv(u) { var d = zabs2(u); if (C.isZ(d)) return null; return [C.div(u[0], d), C.neg(C.div(u[1], d))]; }
function zdiv(u, v) { var w = zinv(v); return w ? zmul(u, w) : null; }
function zeq(u, v) { return C.eq(u[0], v[0]) && C.eq(u[1], v[1]); }
function zisZ(u) { return C.isZ(u[0]) && C.isZ(u[1]); }
function znum(u) { return [C.toNum(u[0]), C.toNum(u[1])]; }
/* "a + bi" con le convenzioni dei dati: (2/15)i tra parentesi se il coefficiente è una frazione */
function coefI(s) { if (s === '1') return 'i'; if (/\//.test(s)) return '(' + s + ')i'; if (/√/.test(s)) return s + '·i'; return s + 'i'; }
function cartStr(re, im) { // re, im: stringhe con "−" per il meno; "0" se nulle
 if (im === '0') return re;
 var neg = im[0] === '−', mod = neg ? im.slice(1) : im, ti = coefI(mod);
 if (re === '0') return (neg ? '−' : '') + ti;
 return re + (neg ? ' − ' : ' + ') + ti;
}
function zstr(u) { return cartStr(fq(u[0]), fq(u[1])); }

/* ================= numeri c·√k (k intero senza quadrati) ================= */
function R(c, k) { return { c: C.Q(c), k: BigInt(k === undefined ? 1 : k) }; }
function rsqrt(r) { var s = C.sqrtQ(r); return { c: s.c, k: s.k }; } // √r con r razionale ≥ 0
function rmul(a, b) { if (C.isZ(a.c) || C.isZ(b.c)) return R(0); var s = C.sqrtQ(C.q(a.k * b.k)); return { c: C.mul(C.mul(a.c, b.c), s.c), k: s.k }; }
function rneg(a) { return { c: C.neg(a.c), k: a.k }; }
function rinv(a) { return { c: C.div(C.ONE, C.mul(a.c, C.q(a.k))), k: a.k }; } // 1/(c√k) = √k/(c·k)
function rpow(a, n) { var r = R(1); for (var i = 0; i < n; i++) r = rmul(r, a); return r; }
function rnum(a) { return C.toNum(a.c) * Math.sqrt(Number(a.k)); }
function rquad(a) { return C.mul(C.mul(a.c, a.c), C.q(a.k)); } // (c√k)² razionale
function reqR(a, b) { return C.eq(a.c, b.c) && (C.isZ(a.c) || a.k === b.k); }
function rstr(a) {
 if (C.isZ(a.c)) return '0'; if (a.k === BigInt(1)) return fq(a.c);
 var c = a.c, s = C.sgn(c) < 0 ? '−' : '', n = (c.n < 0 ? -c.n : c.n), d = c.d;
 return s + (n === BigInt(1) ? '' : n.toString()) + '√' + a.k.toString() + (d === BigInt(1) ? '' : '/' + d.toString());
}

/* ================= angoli: multipli razionali di π, ridotti in [0, 2) ================= */
function rid(a) { a = C.Q(a); var n = a.n % (BigInt(2) * a.d); if (n < BigInt(0)) n += BigInt(2) * a.d; return C.q(n, a.d); }
function angStr(a) { // a in unità di π: "0", "π", "3π/4", "π/6", "−π/3"
 a = C.Q(a); if (C.isZ(a)) return '0';
 var s = a.n < 0 ? '−' : '', n = a.n < 0 ? -a.n : a.n;
 return s + (n === BigInt(1) ? '' : n.toString()) + 'π' + (a.d === BigInt(1) ? '' : '/' + a.d.toString());
}
/* cos e sin esatti degli angoli notevoli (multipli di π/6 o di π/4): null se l'angolo non è notevole */
function k12(a) { var x = C.mul(rid(a), C.q(12)); if (x.d !== BigInt(1)) return null; var k = Number(x.n); return (k % 2 === 0 || k % 3 === 0) ? k : null; }
function cos12(k) { // k in 0..23, notevole
 k = ((k % 24) + 24) % 24; if (k > 12) return cos12(24 - k); if (k > 6) return rneg(cos12(12 - k));
 return [R(1), null, R('1/2', 3), R('1/2', 2), R('1/2'), null, R(0)][k];
}
function cosN(a) { var k = k12(a); return k === null ? null : cos12(k); }
function sinN(a) { var k = k12(a); return k === null ? null : cos12(6 - k); }
function notevole(a) { return k12(a) !== null; }
var NOTEVOLI = [0, 2, 3, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22].map(function (k) { return C.q(k, 12); }); // 16 angoli in [0, 2π[

/* numero in forma polare: rho = c√k > 0, ang in unità di π */
function P(rho, ang) { return { rho: rho, ang: rid(ang) }; }
function pcart(p) { var c = cosN(p.ang), s = sinN(p.ang); if (!c) return null; return [rmul(p.rho, c), rmul(p.rho, s)]; }
function pcartStr(p) { var x = pcart(p); return x ? cartStr(rstr(x[0]), rstr(x[1])) : null; }
function pnum(p) { var r = rnum(p.rho), t = C.toNum(p.ang) * PI; return [r * Math.cos(t), r * Math.sin(t)]; }
function ppow(p, n) { return P(rpow(p.rho, n), C.mul(p.ang, C.q(n))); }
function pmul(p, q) { return P(rmul(p.rho, q.rho), C.add(p.ang, q.ang)); }
function pinv(p) { return P(rinv(p.rho), C.neg(p.ang)); }
function rhoStr(r) { return rstr(r) === '1' ? '' : (/[\/]/.test(rstr(r)) ? '(' + rstr(r) + ')' : rstr(r)); }
function polStr(p) { if (C.isZ(p.rho.c)) return '0'; return rhoStr(p.rho) + (rhoStr(p.rho) ? '·' : '') + 'e^{i' + (C.isZ(p.ang) ? '0' : angStr(p.ang)) + '}'; }
/* argomento esatto di un complesso con parti razionali: solo i multipli di π/4 possono esserlo (tan razionale ∈ {0, ±1, ∞}) */
function argEsatto(u) {
 var a = u[0], b = u[1]; if (zisZ(u)) return null;
 if (C.isZ(b)) return C.sgn(a) > 0 ? C.q(0) : C.q(1);
 if (C.isZ(a)) return C.sgn(b) > 0 ? C.q(1, 2) : C.q(3, 2);
 if (C.eq(C.abs(a), C.abs(b))) return C.sgn(a) > 0 ? (C.sgn(b) > 0 ? C.q(1, 4) : C.q(7, 4)) : (C.sgn(b) > 0 ? C.q(3, 4) : C.q(5, 4));
 return null;
}
function argNum(x, y) { var t = Math.atan2(y, x); if (t < 0) t += 2 * PI; return t; } // in [0, 2π[ come nelle note
function gradi(t) { return (Math.round(t * 180 / PI * 100) / 100).toString().replace('.', ',') + '°'; }
function argTesto(u) { var e = argEsatto(u); if (e) return '= ' + angStr(e); var n = znum(u), t = argNum(n[0], n[1]); return '≈ ' + gradi(t) + ' (≈ ' + (Math.round(t * 1000) / 1000).toString().replace('.', ',') + ' rad)'; }
function modTesto(u) { return C.strSqrt(zabs2(u)); }

/* ================= lettura delle risposte ================= */
/* complesso con parti razionali: "3 − 2i", "−i", "1/2 + 3/4i", "(1/2)i", "(a, b)" */
function parseComplesso(txt) {
 var s = String(txt).replace(/[−–]/g, '-').replace(/[·*]/g, '').replace(/\s+/g, '');
 if (!s) return null;
 var mp = /^\(([^,]+),([^,]+)\)$/.exec(s); if (mp) { var a = C.parseQ(mp[1]), b = C.parseQ(mp[2]); return a && b ? [a, b] : null; }
 s = s.replace(/\(([^()]+)\)i/g, '$1i');
 if (/[()]/.test(s)) return null;
 var termini = s.match(/[+-]?[^+-]+/g); if (!termini || termini.join('') !== s) return null;
 var re = C.ZERO, im = C.ZERO;
 for (var k = 0; k < termini.length; k++) {
  var x = termini[k];
  if (/i$/.test(x)) { var co = x.slice(0, -1); co = co === '' || co === '+' ? '1' : co === '-' ? '-1' : co; var q = C.parseQ(co); if (!q) return null; im = C.add(im, q); }
  else if (/^[+-]?i\/\d+$/.test(x)) { var q2 = C.parseQ((x[0] === '-' ? '-1' : '1') + x.slice(x.indexOf('/'))); if (!q2) return null; im = C.add(im, q2); }
  else { var q3 = C.parseQ(x); if (!q3) return null; re = C.add(re, q3); }
 }
 return [re, im];
}
/* espressione numerica qualunque (√, π, e^{…}, potenze) → [re, im] in virgola mobile, oppure null */
var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
function valutaNum(txt) {
 var s = String(txt).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function (x) { return '^(' + x.split('').map(function (ch) { return SUP[ch]; }).join('') + ')'; })
  .replace(/sqrt/g, '√').replace(/pi/g, 'π').replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/,/g, '.').replace(/\s+/g, ''), p = 0;
 function m(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
 function dv(a, b) { var d = b[0] * b[0] + b[1] * b[1]; if (!d) throw 0; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
 function expr() { var v = term(); while (s[p] === '+' || s[p] === '-') { var op = s[p++], w = term(); v = op === '+' ? [v[0] + w[0], v[1] + w[1]] : [v[0] - w[0], v[1] - w[1]]; } return v; }
 function term() { var v = un(); for (;;) { if (s[p] === '*') { p++; v = m(v, un()); } else if (s[p] === '/') { p++; v = dv(v, un()); } else if (p < s.length && /[0-9.√iπe(]/.test(s[p])) v = m(v, pot()); else break; } return v; }
 function un() { if (s[p] === '-') { p++; var v = un(); return [-v[0], -v[1]]; } if (s[p] === '+') { p++; return un(); } return pot(); }
 function pot() {
  var e0 = s[p] === 'e' && s[p + 1] === '^', b = prim();
  if (s[p] !== '^') return b;
  p++; var e;
  if (s[p] === '{' || s[p] === '(') { var ch = s[p] === '{' ? '}' : ')'; p++; e = expr(); if (s[p] !== ch) throw 0; p++; } else e = num();
  if (e0) { var r = Math.exp(e[0]); return [r * Math.cos(e[1]), r * Math.sin(e[1])]; }
  if (Math.abs(e[1]) > 1e-12 || Math.abs(e[0] - Math.round(e[0])) > 1e-12 || Math.abs(e[0]) > 400) throw 0;
  var n = Math.round(e[0]), r2 = [1, 0]; for (var k = 0; k < Math.abs(n); k++) r2 = m(r2, b); return n < 0 ? dv([1, 0], r2) : r2;
 }
 function num() { var mm = /^[0-9]+(\.[0-9]+)?/.exec(s.slice(p)); if (!mm) throw 0; p += mm[0].length; return [parseFloat(mm[0]), 0]; }
 function prim() {
  if (s[p] === '(') { p++; var v = expr(); if (s[p] !== ')') throw 0; p++; return v; }
  if (s[p] === '√') { p++; var r = s[p] === '(' ? prim() : num(); if (r[1] || r[0] < 0) throw 0; return [Math.sqrt(r[0]), 0]; }
  if (s[p] === 'i') { p++; return [0, 1]; }
  if (s[p] === 'π') { p++; return [PI, 0]; }
  if (s[p] === 'e') { p++; return [Math.E, 0]; }
  return num();
 }
 try {
  var mp = /^\(([^,]*);?([^,]*)\)$/.exec(s); // "(a, b)": le virgole sono già diventate punti, si accetta "(a; b)"
  var v = expr(); if (p !== s.length) return null; if (!isFinite(v[0]) || !isFinite(v[1])) return null; return v;
 } catch (e) { return null; }
}
function leggiCoppia(txt) { // "(a, b)" con radici: a + ib
 var mm = /^\s*\(([^,]+),([^,]+)\)\s*$/.exec(String(txt)); if (!mm) return null;
 var a = valutaNum(mm[1]), b = valutaNum(mm[2]); if (!a || !b || a[1] || b[1]) return null; return [a[0], b[0]];
}
function verificaComplesso(txt, atteso) { // atteso: [re, im] (numeri) oppure complesso razionale
 if (atteso[0] && typeof atteso[0] === 'object') atteso = znum(atteso);
 var v = leggiCoppia(txt) || valutaNum(txt);
 if (!v) return { ok: false, msg: 'Scrivi un numero complesso, per esempio −1/2 + (√3/2)i, 3 − 2i oppure (a, b).' };
 var d = Math.hypot(v[0] - atteso[0], v[1] - atteso[1]), sc = 1 + Math.hypot(atteso[0], atteso[1]);
 if (d < 1e-9 * sc) return { ok: true };
 if (d < 2e-3 * sc && /\d[.,]\d/.test(String(txt))) return { ok: false, msg: 'Quasi: scrivi il valore esatto, con frazioni e √, non con i decimali.' };
 return { ok: false };
}

/* ================= radici n-esime ================= */
/* w in forma polare esatta: rho2 = |w|² razionale, ang multiplo razionale di π (o null se non esatto: allora angNum) */
function radiceModulo(rho2, n) { // |w|^(1/n) = (|w|²)^(1/(2n)): {esatto: c√k, testo} oppure solo testo e valore
 rho2 = C.Q(rho2); var v = Math.pow(C.toNum(rho2), 1 / (2 * n));
 function radQ(x, m) { // radice m-esima razionale esatta di x, o null
  var a = Math.round(Math.pow(Number(x.n), 1 / m)), b = Math.round(Math.pow(Number(x.d), 1 / m));
  for (var da = -1; da <= 1; da++) for (var db = -1; db <= 1; db++) { var A = BigInt(a + da), B = BigInt(b + db); if (B > 0 && A >= 0 && A ** BigInt(m) === x.n && B ** BigInt(m) === x.d) return C.q(A, B); }
  return null;
 }
 var r1 = radQ(rho2, 2 * n); if (r1) return { esatto: R(r1), testo: fq(r1), num: v };
 var r2 = radQ(rho2, n); if (r2) { var s = rsqrt(r2); return { esatto: s, testo: rstr(s), num: v }; }
 var rho = rsqrt(rho2), idx = n === 2 ? '' : String(n).split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]; }).join('');
 var base = rho.k === BigInt(1) ? fq(rho.c) : rstr(rho);
 return { esatto: null, testo: idx + '√(' + base + ') ≈ ' + (Math.round(v * 10000) / 10000).toString().replace('.', ','), num: v };
}
function prefMod(M, n) { // "2·", "(1/2)·", "√2·", "|w|^(1/n)·", "" se 1
 if (M.testo === '1') return '';
 if (!M.esatto) return '|w|^(1/' + n + ')·';
 return (/\//.test(M.testo) ? '(' + M.testo + ')' : M.testo) + '·';
}
function radici(w, n) { // w = {rho2, ang} con ang esatto (Q) → elenco delle n radici
 var M = radiceModulo(w.rho2, n), o = [];
 for (var k = 0; k < n; k++) {
  var a = C.div(C.add(w.ang, C.q(2 * k)), C.q(n)), ar = rid(a), x = null;
  if (M.esatto && notevole(ar)) { var pc = pcart(P(M.esatto, ar)); x = cartStr(rstr(pc[0]), rstr(pc[1])); }
  var t = C.toNum(ar) * PI;
  o.push({ k: k, ang: ar, angTesto: angStr(ar), num: [M.num * Math.cos(t), M.num * Math.sin(t)], cart: x, polare: prefMod(M, n) + 'e^{i' + (C.isZ(ar) ? '0' : angStr(ar)) + '}' });
 }
 return { modulo: M, radici: o };
}
var W_PRESET = [ // [etichetta, rho2, ang (in π)]
 ['1', 1, 0], ['−1', 1, 1], ['i', 1, '1/2'], ['−i', 1, '3/2'], ['−16 (Maffei 3.11)', 256, 1], ['8i', 64, '1/2'], ['−8 (domanda 18)', 64, 1], ['32i (domanda 19)', 1024, '1/2'],
 ['64', 4096, 0], ['−4', 16, 1], ['1 + i', 2, '1/4'], ['−1 + √3·i = 2e^{i2π/3}', 4, '2/3'], ['−1/2 + (√3/2)i = e^{i2π/3}', 1, '2/3'], ['−3/4 + i (Maffei 3.9)', '25/16', null], ['9i (Maffei 3.9)', 81, '1/2'], ['−169 (Maffei 3.9)', 28561, 1]
];

/* ================= insiemi: settori di corona e loro preimmagini ================= */
/* B = {r1 ≤ |z| ≤ r2, a1 ≤ arg z ≤ a2} con a in unità di π, 0 ≤ a1 ≤ a2 ≤ 2 (a2 = 2 vuol dire fino a 2π compreso, cioè tutto il giro se a1 = 0) */
function inSettore(x, y, S) {
 var r = Math.hypot(x, y), e = 1e-9; if (r < e) return false;
 if (r < S.r1 - e || r > S.r2 + e) return false;
 var a = argNum(x, y) / PI;
 return S.arcs.some(function (ar) { var lo = ar[0], hi = ar[1]; if (hi - lo >= 2 - e) return true; lo = ((lo % 2) + 2) % 2; hi = lo + (ar[1] - ar[0]); return (a >= lo - e && a <= hi + e) || (a + 2 >= lo - e && a + 2 <= hi + e); });
}
var MAPPE = {
 z2: { nome: 'z²', f: function (x, y) { return [x * x - y * y, 2 * x * y]; } },
 z3: { nome: 'z³', f: function (x, y) { return [x * x * x - 3 * x * y * y, 3 * x * x * y - y * y * y]; } },
 inv: { nome: '1/z', f: function (x, y) { var d = x * x + y * y; return [x / d, -y / d]; } },
 conj: { nome: 'z̄', f: function (x, y) { return [x, -y]; } },
 iz: { nome: 'i·z', f: function (x, y) { return [-y, x]; } },
 meno: { nome: '−z', f: function (x, y) { return [-x, -y]; } }
};
/* descrizione esatta di {z : T(z) ∈ B}: raggi come stringhe e numeri, archi di argomento in unità di π (razionali) */
function preimmagine(B, mappa) {
 var r1 = C.Q(B.r1), r2 = C.Q(B.r2), a1 = C.Q(B.a1), a2 = C.Q(B.a2), arcs = [], raggi;
 function rad(x, n) { var M = radiceModulo(C.mul(x, x), n); return { t: M.testo, v: M.num }; }
 function rq(x) { return { t: fq(x), v: C.toNum(x) }; }
 if (mappa === 'z2' || mappa === 'z3') {
  var n = mappa === 'z2' ? 2 : 3; raggi = [rad(r1, n), rad(r2, n)];
  for (var k = 0; k < n; k++) arcs.push([C.div(C.add(a1, C.q(2 * k)), C.q(n)), C.div(C.add(a2, C.q(2 * k)), C.q(n))]);
 } else if (mappa === 'inv') { raggi = [rq(C.div(C.ONE, r2)), rq(C.div(C.ONE, r1))]; arcs.push([C.sub(C.q(2), a2), C.sub(C.q(2), a1)]); }
 else if (mappa === 'conj') { raggi = [rq(r1), rq(r2)]; arcs.push([C.sub(C.q(2), a2), C.sub(C.q(2), a1)]); }
 else if (mappa === 'iz') { raggi = [rq(r1), rq(r2)]; arcs.push([C.sub(a1, C.q(1, 2)), C.sub(a2, C.q(1, 2))]); }
 else { raggi = [rq(r1), rq(r2)]; arcs.push([C.add(a1, C.ONE), C.add(a2, C.ONE)]); }
 // archi ridotti: inizio in [0, 2)
 arcs = arcs.map(function (a) { var lo = rid(a[0]), d = C.sub(a[1], a[0]); return [lo, C.add(lo, d)]; });
 var testoArchi = arcs.map(function (a) {
  if (C.cmp(C.sub(a[1], a[0]), C.q(2)) >= 0) return 'ogni argomento';
  if (C.cmp(a[1], C.q(2)) > 0) return 'arg z ∈ [' + angStr(a[0]) + ', 2π[ ∪ [0, ' + angStr(C.sub(a[1], C.q(2))) + ']';
  if (C.eq(a[1], C.q(2))) return 'arg z ∈ [' + angStr(a[0]) + ', 2π[ oppure arg z = 0';
  return 'arg z ∈ [' + angStr(a[0]) + ', ' + angStr(a[1]) + ']';
 });
 return {
  r1: raggi[0].v, r2: raggi[1].v, arcs: arcs.map(function (a) { return [C.toNum(a[0]), C.toNum(a[1])]; }), arcsQ: arcs,
  testo: raggi[0].t + ' ≤ |z| ≤ ' + raggi[1].t + ' e ' + testoArchi.join(' oppure ')
 };
}
function settoreB(B) { return { r1: C.toNum(C.Q(B.r1)), r2: C.toNum(C.Q(B.r2)), arcs: [[C.toNum(C.Q(B.a1)), C.toNum(C.Q(B.a2))]] }; }
function testoB(B) {
 var a1 = C.Q(B.a1), a2 = C.Q(B.a2), r = fq(C.Q(B.r1)) + ' ≤ |z| ≤ ' + fq(C.Q(B.r2)) + ' e ';
 if (C.isZ(a1) && C.eq(a2, C.q(2))) return r + 'ogni argomento';
 if (C.eq(a2, C.q(2))) return r + '(' + angStr(a1) + ' ≤ arg z < 2π oppure arg z = 0)'; // arg ∈ [0, 2π[: "fino a 2π" comprende il semiasse reale positivo
 return r + angStr(a1) + ' ≤ arg z ≤ ' + angStr(a2);
}
var B_PRESET = [
 ['Scheda es. 10 (b)–(c): z² ∈ B', { r1: 1, r2: 4, a1: '1/2', a2: 1 }, 'z2'],
 ['Scheda es. 10 (b)–(d): 1/z ∈ B', { r1: 1, r2: 4, a1: '1/2', a2: 1 }, 'inv'],
 ['Corona del primo quadrante e z³', { r1: 1, r2: 8, a1: 0, a2: '1/2' }, 'z3'],
 ['Settore e coniugato', { r1: '1/2', r2: 2, a1: '1/4', a2: '3/4' }, 'conj'],
 ['Settore e i·z (rotazione)', { r1: 1, r2: 3, a1: 0, a2: '1/3' }, 'iz']
];

/* ================= funzioni a tratti con estremi esatti ================= */
/* tratti monotoni: {lo, loC, hi, hiC (estremi razionali o ±Infinity, chiusi?), tipo: 'lin' (m, q) | 'quad' (y = s·(x − v)² + k, monotono) | 'inv' (1/x)} */
var INF = Infinity;
function T(lo, loC, hi, hiC, tipo, par) { return { lo: lo === -INF ? -INF : C.Q(lo), loC: loC, hi: hi === INF ? INF : C.Q(hi), hiC: hiC, tipo: tipo, p: par }; }
var FUNZIONI = [
 { id: 'x2', nome: 'x² da R a R', formula: 'f(x) = x²', cod: [-INF, INF], tratti: [T(-INF, false, 0, true, 'quad', { s: 1, v: 0, k: 0 }), T(0, false, INF, false, 'quad', { s: 1, v: 0, k: 0 })] },
 { id: 'x2p', nome: 'x² da [0, +∞[ a [0, +∞[', formula: 'f(x) = x² (x ≥ 0)', cod: [0, INF], tratti: [T(0, true, INF, false, 'quad', { s: 1, v: 0, k: 0 })] },
 { id: 's2', nome: 'Scheda es. 2: x² + 3x + 2', formula: 'f(x) = x² + 3x + 2 = (x + 3/2)² − 1/4', cod: [-INF, INF], tratti: [T(-INF, false, '-3/2', true, 'quad', { s: 1, v: '-3/2', k: '-1/4' }), T('-3/2', false, INF, false, 'quad', { s: 1, v: '-3/2', k: '-1/4' })] },
 { id: 's4', nome: 'Scheda es. 4: 1/x, x², x + 2', formula: 'f(x) = 1/x (x < 0), x² (0 ≤ x ≤ 2), x + 2 (x > 2)', cod: [-INF, INF], tratti: [T(-INF, false, 0, false, 'inv', {}), T(0, true, 2, true, 'quad', { s: 1, v: 0, k: 0 }), T(2, false, INF, false, 'lin', { m: 1, q: 2 })] },
 { id: 'h', nome: 'Appunti: h(x) = x² − 1', formula: 'h(x) = x² − 1', cod: [-INF, INF], tratti: [T(-INF, false, 0, true, 'quad', { s: 1, v: 0, k: -1 }), T(0, false, INF, false, 'quad', { s: 1, v: 0, k: -1 })] },
 { id: 'lin', nome: 'Appunti: 3x − 2', formula: 'f(x) = 3x − 2', cod: [-INF, INF], tratti: [T(-INF, false, INF, false, 'lin', { m: 3, q: -2 })] },
 { id: 'm7', nome: 'Maffei 2.7: x² − 2x − 3', formula: 'f(x) = x² − 2x − 3 = (x − 1)² − 4', cod: [-INF, INF], tratti: [T(-INF, false, 1, true, 'quad', { s: 1, v: 1, k: -4 }), T(1, false, INF, false, 'quad', { s: 1, v: 1, k: -4 })] },
 { id: 'm8', nome: 'Maffei 2.8: x² + 2x su R₊', formula: 'f(x) = x² + 2x (x ≥ 0), in R₊', cod: [0, INF], tratti: [T(0, true, INF, false, 'quad', { s: 1, v: -1, k: -1 })] }
];
function valT(tr, x) { // x razionale nel tratto
 var p = tr.p;
 if (tr.tipo === 'lin') return C.add(C.mul(C.Q(p.m), x), C.Q(p.q));
 if (tr.tipo === 'inv') return C.div(C.ONE, x);
 var d = C.sub(x, C.Q(p.v)); return C.add(C.mul(C.Q(p.s), C.mul(d, d)), C.Q(p.k));
}
function valF(F, x) { x = C.Q(x); for (var i = 0; i < F.tratti.length; i++) if (dentro(F.tratti[i], x)) return valT(F.tratti[i], x); return null; }
function cmpX(a, b) { if (a === b) return 0; if (a === -INF || b === INF) return -1; if (a === INF || b === -INF) return 1; return C.cmp(a, b); }
function dentro(tr, x) { var c1 = cmpX(tr.lo, x), c2 = cmpX(x, tr.hi); return (c1 < 0 || (c1 === 0 && tr.loC)) && (c2 < 0 || (c2 === 0 && tr.hiC)); }
/* valore (anche limite) di un tratto in un estremo: ±Infinity agli infiniti, e per 1/x in 0⁻ */
function limT(tr, x, daSinistra) {
 var p = tr.p;
 if (x === INF || x === -INF) { if (tr.tipo === 'lin') return (C.sgn(C.Q(p.m)) > 0) === (x === INF) ? INF : -INF; if (tr.tipo === 'inv') return C.ZERO; return C.sgn(C.Q(p.s)) > 0 ? INF : -INF; }
 if (tr.tipo === 'inv' && C.isZ(x)) return daSinistra ? -INF : INF;
 return valT(tr, x);
}
/* intervalli: {lo, loC, hi, hiC} con estremi razionali, ±Infinity o radicali {p, s, D} (p + s√D) */
function E(p, s, D) { // estremo p + s√D, semplificato se √D è razionale
 p = C.Q(p); if (!s || C.isZ(C.Q(D))) return p;
 var sq = C.sqrtQ(C.Q(D)); if (sq.k === BigInt(1)) return C.add(p, C.mul(C.q(s), sq.c));
 return { p: p, s: s, D: C.Q(D) };
}
function eNum(e) { return e === INF || e === -INF ? e : ('D' in e) ? C.toNum(e.p) + e.s * Math.sqrt(C.toNum(e.D)) : C.toNum(e); }
function eEq(a, b) { if (a === INF || a === -INF || b === INF || b === -INF) return a === b; var ra = 'D' in a, rb = 'D' in b; if (ra !== rb) return false; if (!ra) return C.eq(a, b); return C.eq(a.p, b.p) && a.s === b.s && C.eq(a.D, b.D); }
function eCmp(a, b) { if (eEq(a, b)) return 0; return eNum(a) < eNum(b) ? -1 : 1; } // valori diversi di forma p ± √D: distanza ≫ errore di arrotondamento
function eStr(e) {
 if (e === INF) return '+∞'; if (e === -INF) return '−∞'; if (!('D' in e)) return fq(e);
 var r = rsqrt(e.D), rs = rstr(r);
 return (C.isZ(e.p) ? (e.s < 0 ? '−' : '') : fq(e.p) + (e.s < 0 ? ' − ' : ' + ')) + rs;
}
function intStr(I) {
 if (I.lo === I.hi || (I.lo !== INF && I.lo !== -INF && I.hi !== INF && I.hi !== -INF && eEq(I.lo, I.hi))) return '{' + eStr(I.lo) + '}';
 return (I.loC ? '[' : ']') + eStr(I.lo) + ', ' + eStr(I.hi) + (I.hiC ? ']' : '[');
}
function unioneStr(L) { if (!L.length) return '∅'; if (L.length === 1 && L[0].lo === -INF && L[0].hi === INF) return 'R'; return L.map(intStr).join(' ∪ '); }
function unisci(L) { // ordina e fonde intervalli che si toccano
 L = L.filter(function (I) { var c = eCmp(I.lo, I.hi); return c < 0 || (c === 0 && I.loC && I.hiC); }).sort(function (a, b) { return eCmp(a.lo, b.lo) || (a.loC ? -1 : 1); });
 var o = [];
 L.forEach(function (I) {
  var u = o[o.length - 1];
  if (u) { var c = eCmp(I.lo, u.hi); if (c < 0 || (c === 0 && (u.hiC || I.loC))) { var c2 = eCmp(I.hi, u.hi); if (c2 > 0 || (c2 === 0 && I.hiC)) { u.hi = I.hi; u.hiC = I.hiC || (c2 === 0 && u.hiC); } return; } }
  o.push({ lo: I.lo, loC: I.loC, hi: I.hi, hiC: I.hiC });
 });
 return o;
}
/* f(A), A = intervallo con estremi razionali (o infiniti) */
function immagineF(F, A) {
 var out = [];
 F.tratti.forEach(function (tr) {
  // A ∩ tratto
  var lo, loC, hi, hiC, c = cmpX(A.lo, tr.lo);
  if (c > 0) { lo = A.lo; loC = A.loC; } else if (c < 0) { lo = tr.lo; loC = tr.loC; } else { lo = A.lo; loC = A.loC && tr.loC; }
  c = cmpX(A.hi, tr.hi);
  if (c < 0) { hi = A.hi; hiC = A.hiC; } else if (c > 0) { hi = tr.hi; hiC = tr.hiC; } else { hi = A.hi; hiC = A.hiC && tr.hiC; }
  var cc = cmpX(lo, hi); if (cc > 0 || (cc === 0 && !(loC && hiC))) return;
  var y1 = limT(tr, lo, false), y2 = limT(tr, hi, true), c1 = loC && lo !== -INF, c2 = hiC && hi !== INF;
  if (cmpX(y1, y2) <= 0) out.push({ lo: y1, loC: c1 && y1 !== -INF, hi: y2, hiC: c2 && y2 !== INF }); else out.push({ lo: y2, loC: c2 && y2 !== -INF, hi: y1, hiC: c1 && y1 !== INF });
 });
 return unisci(out);
}
/* soluzioni di f(x) = y su un tratto (al più una: il tratto è monotono) */
function invT(tr, y) {
 var p = tr.p, x;
 if (tr.tipo === 'lin') x = C.div(C.sub(y, C.Q(p.q)), C.Q(p.m));
 else if (tr.tipo === 'inv') { if (C.isZ(y)) return null; x = C.div(C.ONE, y); }
 else {
  var D = C.div(C.sub(y, C.Q(p.k)), C.Q(p.s)); if (C.sgn(D) < 0) return null;
  // ramo: il tratto sta a sinistra o a destra del vertice
  var sin = tr.hi !== INF && cmpX(tr.hi, C.Q(p.v)) <= 0; x = E(p.v, sin ? -1 : 1, D);
 }
 return dentroE(tr, x) ? x : null;
}
function dentroE(tr, x) { var c1 = tr.lo === -INF ? -1 : eCmp(tr.lo, x), c2 = tr.hi === INF ? -1 : eCmp(x, tr.hi); return (c1 < 0 || (c1 === 0 && tr.loC)) && (c2 < 0 || (c2 === 0 && tr.hiC)); }
function soluzioni(F, y) { y = C.Q(y); var o = []; F.tratti.forEach(function (tr) { var x = invT(tr, y); if (x !== null && !o.some(function (z) { return eEq(z, x); })) o.push(x); }); return o.sort(eCmp); }
/* f⁻¹(B), B = intervallo con estremi razionali (o infiniti): su ogni tratto monotono è un intervallo */
function preimmagineF(F, B) {
 var out = [];
 F.tratti.forEach(function (tr) {
  // immagine del tratto e verso
  var ya = limT(tr, tr.lo, false), yb = limT(tr, tr.hi, true), cresce = cmpX(ya, yb) < 0;
  function inB(y, chiuso) { var c1 = cmpX(B.lo, y), c2 = cmpX(y, B.hi); return (c1 < 0 || (c1 === 0 && B.loC)) && (c2 < 0 || (c2 === 0 && B.hiC)); }
  // estremo inferiore in x: se il valore di f nell'estremo del tratto sta in B, si parte dall'estremo; altrimenti dalla soluzione di f(x) = estremo di B
  function estremo(lato) { // lato: 'lo' o 'hi' del tratto
   var x = tr[lato], y = lato === 'lo' ? ya : yb, chiuso = tr[lato + 'C'];
   var yIn = (y === INF || y === -INF) ? false : inB(y);
   if (yIn) return { x: x, C: chiuso };
   // y fuori da B: cerco il bordo di B attraversato
   var bordo = ((lato === 'lo') === cresce) ? { v: B.lo, C: B.loC } : { v: B.hi, C: B.hiC };
   if (bordo.v === INF || bordo.v === -INF) return (y === INF || y === -INF) && (y === bordo.v) ? { x: x, C: false } : null;
   var s = invT(tr, bordo.v); if (s === null) return null;
   return { x: s, C: bordo.C };
  }
  var a = estremo('lo'), b = estremo('hi');
  // controllo che il tratto incontri B: un punto interno
  if (!a || !b) {
   // il tratto può stare tutto fuori da B: verifico un estremo dell'immagine del tratto ∩ B
   var Im = immagineF({ tratti: [tr] }, { lo: tr.lo, loC: tr.loC, hi: tr.hi, hiC: tr.hiC })[0];
   if (!Im) return;
   var inter = cmpX(Im.hi, B.lo) > 0 || (cmpX(Im.hi, B.lo) === 0 && Im.hiC && B.loC);
   var inter2 = cmpX(B.hi, Im.lo) > 0 || (cmpX(B.hi, Im.lo) === 0 && Im.loC && B.hiC);
   if (!(inter && inter2)) return;
   if (!a) { var bl = cresce ? { v: B.lo, C: B.loC } : { v: B.hi, C: B.hiC }; var s1 = invT(tr, bl.v); a = s1 === null ? { x: tr.lo, C: tr.loC } : { x: s1, C: bl.C }; }
   if (!b) { var bh = cresce ? { v: B.hi, C: B.hiC } : { v: B.lo, C: B.loC }; var s2 = invT(tr, bh.v); b = s2 === null ? { x: tr.hi, C: tr.hiC } : { x: s2, C: bh.C }; }
  }
  var c = (a.x === -INF || b.x === INF) ? -1 : eCmp(a.x, b.x);
  if (c > 0 || (c === 0 && !(a.C && b.C))) return;
  out.push({ lo: a.x, loC: a.C && a.x !== -INF, hi: b.x, hiC: b.C && b.x !== INF });
 });
 return unisci(out);
}
function immagineTot(F) { return immagineF(F, { lo: -INF, loC: false, hi: INF, hiC: false }); }
function iniettiva(F) { // tratti monotoni con immagini disgiunte
 var Im = F.tratti.map(function (tr) { return immagineF({ tratti: [tr] }, { lo: tr.lo, loC: tr.loC, hi: tr.hi, hiC: tr.hiC })[0]; });
 for (var i = 0; i < Im.length; i++) for (var j = i + 1; j < Im.length; j++) { var a = Im[i], b = Im[j]; var x1 = cmpX(a.hi, b.lo), x2 = cmpX(b.hi, a.lo); var sep = x1 < 0 || (x1 === 0 && !(a.hiC && b.loC)) || x2 < 0 || (x2 === 0 && !(b.hiC && a.loC)); if (!sep) return false; }
 return true;
}
function suriettiva(F) { var I = immagineTot(F), c = F.cod; if (I.length !== 1) return false; var u = I[0]; return u.lo === (c[0] === -INF ? -INF : C.Q(c[0])) || (c[0] !== -INF && u.lo !== -INF && eEq(u.lo, C.Q(c[0])) && u.loC) ? (u.hi === INF) : false; }

/* ================= generatori di domande ================= */
function intRnd(a, b) { return C.Q(rnd(a, b)); }
function genArgand(tipo) {
 var e = { tool: tipo, tipo: tipo };
 function z() { var u; do { u = Z(rnd(-3, 3), rnd(-3, 3)); } while (zisZ(u)); return u; }
 if (tipo === 'aprod') {
  e.z = z(); e.w = z(); e.op = 'prodotto'; e.atteso = zmul(e.z, e.w); e.forma = 'complesso';
  e.testo = 'z = ' + zstr(e.z) + ', w = ' + zstr(e.w) + '. Quanto vale z·w? (scrivi a + bi oppure (a, b))';
  e.sol = 'z·w = ' + zstr(e.atteso) + ' = (ac − bd) + i(ad + bc); |z·w| = |z|·|w| = ' + C.strSqrt(zabs2(e.atteso)) + ' e gli argomenti si sommano.';
 } else if (tipo === 'aquoz') {
  e.z = z(); do { e.w = Z(rnd(-3, 3), rnd(-3, 3)); } while (zisZ(e.w) || C.isZ(e.w[1])); e.inverso = Math.random() < 0.35;
  if (e.inverso) { e.op = 'inverso'; e.atteso = zinv(e.w); e.z = e.w; e.testo = 'z = ' + zstr(e.z) + '. Quanto vale z⁻¹ = 1/z?'; e.sol = '1/z = z̄/|z|² = (' + zstr(zconj(e.z)) + ')/' + fq(zabs2(e.z)) + ' = ' + zstr(e.atteso) + '.'; }
  else { e.op = 'quoziente'; e.atteso = zdiv(e.z, e.w); e.testo = 'z = ' + zstr(e.z) + ', w = ' + zstr(e.w) + '. Quanto vale z/w?'; e.sol = 'z/w = z·w̄/|w|² = (' + zstr(zmul(e.z, zconj(e.w))) + ')/' + fq(zabs2(e.w)) + ' = ' + zstr(e.atteso) + '.'; }
  e.forma = 'complesso';
 } else { // amod: modulo e argomento di un punto su una direzione notevole
  var k = pick([1, 3, 5, 7, 2, 6, 4, 0]), s = rnd(1, 3), dir = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]][k];
  e.z = Z(s * dir[0], s * dir[1]); e.op = 'nessuna';
  var ang = argEsatto(e.z), giusta = C.strSqrt(zabs2(e.z)) + ', arg = ' + angStr(ang);
  var trap = dir[0] && dir[1] ? angStr(rid(C.q(dir[0] * dir[1] > 0 ? 1 : -1, 4))) : angStr(rid(C.add(ang, C.ONE)));
  var trapNeg = angStr(C.sub(ang, C.q(2)));
  var d = [C.strSqrt(zabs2(e.z)) + ', arg = ' + trap, C.strSqrt(zabs2(e.z)) + ', arg = ' + angStr(rid(C.add(ang, C.ONE))), fq(C.add(C.abs(e.z[0]), C.abs(e.z[1]))) + ', arg = ' + angStr(ang), C.strSqrt(zabs2(e.z)) + ', arg = ' + trapNeg, fq(zabs2(e.z)) + ', arg = ' + angStr(ang)];
  var O = opzioni('|z| = ' + giusta, d.map(function (x) { return '|z| = ' + x; })); e.opz = O.opz; e.ok = O.ok;
  e.testo = 'z = ' + zstr(e.z) + '. Modulo e argomento (in [0, 2π[, come nelle note)?';
  e.sol = 'z = ' + zstr(e.z) + ' = ' + C.strSqrt(zabs2(e.z)) + '·e^{i' + angStr(ang) + '}: si guardano insieme i segni di parte reale e immaginaria (il quadrante), non solo arctan(b/a).';
 }
 return e;
}
var RHO_P = [['1', R(1)], ['√2', R(1, 2)], ['2', R(2)], ['1/2', R('1/2')], ['√3', R(1, 3)]];
function genPolare(tipo) {
 var e = { tool: tipo, tipo: tipo };
 if (tipo === 'ppot') {
  var casi = [[R(1, 2), C.q(1, 4)], [R(1, 2), C.q(7, 4)], [R(1, 2), C.q(3, 4)], [R(2), C.q(1, 6)], [R(2), C.q(1, 3)], [R(2), C.q(5, 3)], [R(1), C.q(2, 3)], [R(1), C.q(5, 3)], [R(2), C.q(5, 6)], [R(1), C.q(1, 6)], [R(2), C.q(2, 3)]];
  var c = pick(casi), n = rnd(3, 10), z = P(c[0], c[1]), zn = ppow(z, n);
  e.rho = c[0]; e.ang = c[1]; e.n = n; e.forma = 'complesso'; e.atteso = pnum(zn);
  e.testo = 'Quanto vale (' + pcartStr(z) + ')' + String(n).split('').map(function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join('') + '? (scrivi il risultato in coordinate cartesiane, esatto)';
  e.sol = pcartStr(z) + ' = ' + polStr(z) + '; alla ' + n + ': ' + (rstr(zn.rho) === '1' ? '' : rstr(zn.rho) + '·') + 'e^{i' + angStr(C.mul(z.ang, C.q(n))) + '} = ' + polStr(zn) + ' = ' + pcartStr(zn) + '.';
  e.esatto = pcartStr(zn);
 } else if (tipo === 'ppol') {
  var rr = pick(RHO_P), ang = pick(NOTEVOLI.filter(function (a) { return !C.isZ(a); })), z2 = P(rr[1], ang);
  var giusta = polStr(z2), d = [polStr(P(rr[1], C.sub(C.ONE, ang))), polStr(P(rr[1], C.neg(ang))), polStr(P(rr[1], C.add(ang, C.ONE))), polStr(P(rr[1], C.sub(C.q(1, 2), ang)))];
  if (C.cmp(ang, C.q(1, 2)) > 0 && C.cmp(ang, C.q(3, 2)) < 0) { var x = pcart(z2); if (!C.isZ(x[0].c)) d.unshift(polStr(P(rr[1], rid(C.add(ang, C.ONE))))); } // trappola arctan
  var O = opzioni(giusta, d); e.opz = O.opz; e.ok = O.ok; e.rho = rr[1]; e.ang = ang;
  e.testo = 'Come si scrive ' + pcartStr(z2) + ' in forma polare (arg in [0, 2π[)?';
  e.sol = pcartStr(z2) + ' = ' + giusta + ': modulo ' + rstr(rr[1]) + ', cos θ = ' + rstr(cosN(ang)) + ' e sin θ = ' + rstr(sinN(ang)) + ', quindi θ = ' + angStr(ang) + '.';
 } else { // ptrig: cos θ = v oppure sin θ = v su [0, 2π[
  var usaCos = Math.random() < 0.5, ang2 = pick(NOTEVOLI), val = usaCos ? cosN(ang2) : sinN(ang2);
  var sol = NOTEVOLI.filter(function (a) { return reqR(usaCos ? cosN(a) : sinN(a), val); }).map(angStr);
  var giusta2 = '{' + sol.join(', ') + '}';
  var altri = NOTEVOLI.filter(function (a) { return reqR(usaCos ? sinN(a) : cosN(a), val); }).map(angStr), opp = NOTEVOLI.filter(function (a) { return reqR(usaCos ? cosN(a) : sinN(a), rneg(val)); }).map(angStr);
  var d2 = ['{' + altri.join(', ') + '}', '{' + opp.join(', ') + '}', '{' + sol[0] + '}', '{' + sol.concat(opp).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ') + '}'];
  var O2 = opzioni(giusta2, d2.filter(function (x) { return x !== '{}'; })); e.opz = O2.opz; e.ok = O2.ok; e.ang = ang2; e.usaCos = usaCos;
  e.testo = 'Quali θ ∈ [0, 2π[ hanno ' + (usaCos ? 'cos θ' : 'sin θ') + ' = ' + rstr(val) + '?';
  e.sol = giusta2 + ': sulla circonferenza unitaria ' + (usaCos ? 'la retta verticale x = ' : 'la retta orizzontale y = ') + rstr(val) + ' taglia la circonferenza in ' + (sol.length === 1 ? 'un solo punto' : 'due punti') + '.';
 }
 return e;
}
function genRadici(tipo) {
 var e = { tool: tipo, tipo: tipo };
 var casi = [[1, 0, 3], [1, 0, 4], [1, 0, 6], [1, 1, 2], [1, 1, 3], [1, 1, 4], [1, '1/2', 2], [1, '1/2', 3], [256, 1, 4], [64, 1, 3], [64, '1/2', 3], [16, 0, 4], [81, '1/2', 2], [4, '2/3', 2], [16, 1, 2], [64, 0, 6], [1, '3/2', 2], [16, '1/2', 4]];
 var c = pick(casi), w = { rho2: C.Q(c[0]), ang: C.Q(c[1]) }, n = c[2], Rr = radici(w, n);
 var wStr = pcartStr(P(rsqrt(w.rho2), w.ang));
 e.w = w; e.n = n;
 if (tipo === 'rarg') {
  var k = rnd(0, n - 1), giusta = Rr.radici[k].angTesto;
  var d = [angStr(rid(C.div(C.add(w.ang, C.q(k)), C.q(n)))), angStr(rid(C.add(w.ang, C.q(2 * k)))), angStr(rid(C.div(w.ang, C.q(n)))), angStr(rid(C.div(C.add(w.ang, C.q(2 * k)), C.q(2 * n)))), angStr(rid(C.div(C.add(w.ang, C.q(2 * (k + 1))), C.q(n)))), angStr(rid(C.div(C.add(w.ang, C.q(2 * (k + 2))), C.q(n)))), angStr(rid(C.add(C.div(w.ang, C.q(n)), C.q(2 * k + 1, n)))), angStr(rid(C.add(C.div(w.ang, C.q(n)), C.q(1, 2))))];
  var O = opzioni(giusta, d); e.opz = O.opz; e.ok = O.ok; e.k = k;
  e.testo = 'Le radici ' + ['', '', 'quadrate', 'cubiche', 'quarte', 'quinte', 'seste'][n] + ' di ' + wStr + ' sono ⁿ√ρ·e^{i(θ + 2kπ)/n}. Qual è l\'argomento di quella con k = ' + k + '?';
  e.sol = 'θ = ' + angStr(w.ang) + ', n = ' + n + ': (θ + 2·' + k + 'π)/' + n + ' = ' + giusta + '.';
 } else {
  if (Rr.radici.some(function (r) { return !r.cart; })) return null; // servono angoli notevoli
  var giusta2 = '{' + Rr.radici.map(function (r) { return r.cart; }).join(', ') + '}';
  var conj = '{' + Rr.radici.map(function (r) { var pc = pcart(P(Rr.modulo.esatto, C.neg(r.ang))); return cartStr(rstr(pc[0]), rstr(pc[1])); }).join(', ') + '}';
  var sbagliaMod = Rr.modulo.esatto && !reqR(Rr.modulo.esatto, rsqrt(w.rho2)) ? '{' + Rr.radici.map(function (r) { var pc = pcart(P(rsqrt(w.rho2), r.ang)); return cartStr(rstr(pc[0]), rstr(pc[1])); }).join(', ') + '}' : null;
  var soloPrima = '{' + Rr.radici[0].cart + '}';
  var ruotate = '{' + Rr.radici.map(function (r) { var pc = pcart(P(Rr.modulo.esatto, C.add(r.ang, C.div(C.ONE, C.q(n))))); return pc ? cartStr(rstr(pc[0]), rstr(pc[1])) : '?'; }).join(', ') + '}';
  var chiave = function (x) { return x.replace(/[{}]/g, '').split(', ').sort().join('|'); };
  var O2 = opzioni(giusta2, [conj, sbagliaMod, ruotate, soloPrima].filter(function (x) { return x && x.indexOf('?') < 0 && chiave(x) !== chiave(giusta2); })); e.opz = O2.opz; e.ok = O2.ok;
  if (e.opz.length < 3) return null;
  e.testo = 'Quali sono le soluzioni di z' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[n] + ' = ' + wStr + '?';
  e.sol = wStr + ' = ' + polStr(P(rsqrt(w.rho2), w.ang)) + '; le radici sono ' + Rr.radici.map(function (r) { return r.polare; }).join(', ') + ' = ' + giusta2 + '.';
 }
 return e;
}
function genInsiemi() {
 var e = { tool: 'ipre', tipo: 'ipre' };
 var raggi = [['1', '2'], ['1', '4'], ['1/2', '2'], ['1', '9'], ['1', '8'], ['1/4', '1']], rr = pick(raggi), a1 = pick([0, '1/4', '1/2', 1]), lung = pick(['1/4', '1/2', '1']);
 var B = { r1: rr[0], r2: rr[1], a1: a1, a2: C.str(C.add(C.Q(a1), C.Q(lung))) }, mappa = pick(['z2', 'z2', 'inv', 'conj', 'iz', 'z3', 'meno']);
 var giusta = preimmagine(B, mappa).testo, d = [];
 ['z2', 'inv', 'conj', 'iz', 'meno', 'z3'].forEach(function (m) { if (m !== mappa) d.push(preimmagine(B, m).testo); });
 d.unshift(testoB(B)); if (mappa === 'z2') { var mezzo = preimmagine(B, 'z2'); d.unshift(mezzo.testo.split(' oppure ')[0]); }
 var O = opzioni(giusta, d); e.opz = O.opz; e.ok = O.ok; e.B = B; e.mappa = mappa;
 e.testo = 'B = {z : ' + testoB(B) + '}. Com\'è fatto {z ∈ C : ' + MAPPE[mappa].nome + ' ∈ B}?';
 e.sol = giusta + '. ' + ({ z2: 'z² eleva al quadrato il modulo e raddoppia l\'argomento: si prende la radice del modulo e si dimezza l\'argomento, aggiungendo π (z e −z hanno lo stesso quadrato).', z3: 'z³: radice cubica del modulo, argomento diviso per 3, più 2π/3 e 4π/3.', inv: '1/z = (1/ρ)e^{−iθ}: il modulo si inverte e l\'argomento cambia segno.', conj: 'z̄ è il simmetrico rispetto all\'asse reale: argomento cambiato di segno.', iz: 'i·z ruota di π/2: per avere i·z ∈ B, z deve stare in B ruotato di −π/2.', meno: '−z ruota di π.' })[mappa];
 return e;
}
function genFunzioni(tipo) {
 var e = { tool: tipo, tipo: tipo }, F = pick(FUNZIONI.filter(function (f) { return tipo !== 'finj' || true; }));
 e.fid = F.id;
 if (tipo === 'finj') {
  var inj = iniettiva(F), sur = suriettiva(F), nomi = ['iniettiva e suriettiva (bigettiva)', 'iniettiva, non suriettiva', 'suriettiva, non iniettiva', 'né iniettiva né suriettiva'], g0 = inj && sur ? 0 : inj ? 1 : sur ? 2 : 3;
  e.opz = nomi.slice(); e.ok = g0;
  e.testo = F.nome + ' (' + F.formula + '): è iniettiva? suriettiva?';
  e.sol = nomi[g0] + '. Immagine: ' + unioneStr(immagineTot(F)) + '; codominio: ' + (F.cod[0] === -INF ? 'R' : '[' + F.cod[0] + ', +∞[') + '. Le rette orizzontali incontrano il grafico ' + (inj ? 'al più una volta' : 'anche due volte') + '.';
  return e;
 }
 var a, b, A, tent = 0;
 do { a = rnd(-4, 3); b = rnd(a + 1, 5); A = { lo: C.Q(a), loC: Math.random() < 0.7, hi: C.Q(b), hiC: Math.random() < 0.7 }; tent++; }
 while (tent < 50 && (tipo === 'fimm' ? !immagineF(F, A).length : !preimmagineF(F, A).length));
 if (tipo === 'fimm') {
  var giusta = unioneStr(immagineF(F, A)), fa = valF(F, A.lo), fb = valF(F, A.hi), d = [];
  if (fa && fb) { var lo = C.cmp(fa, fb) <= 0 ? fa : fb, hi = C.cmp(fa, fb) <= 0 ? fb : fa; d.push('[' + fq(lo) + ', ' + fq(hi) + ']'); }
  var Ib = immagineF(F, { lo: A.lo, loC: !A.loC, hi: A.hi, hiC: !A.hiC }); d.push(unioneStr(Ib));
  var Iw = immagineF(F, { lo: C.sub(A.lo, C.ONE), loC: true, hi: A.hi, hiC: true }); d.push(unioneStr(Iw));
  d.push(unioneStr(preimmagineF(F, A))); d.push(unioneStr(immagineF(F, { lo: A.lo, loC: A.loC, hi: C.add(A.hi, C.ONE), hiC: A.hiC })));
  var O = opzioni(giusta, d.filter(function (x) { return x !== '∅'; })); e.opz = O.opz; e.ok = O.ok; e.A = A; if (e.opz.length < 3) return null;
  e.testo = F.nome + ' (' + F.formula + '). Quanto vale f(' + intStr(A) + ')?';
  e.sol = 'f(' + intStr(A) + ') = ' + giusta + ': su ogni tratto monotono si guardano i valori agli estremi (non basta calcolare f agli estremi dell\'intervallo se dentro c\'è un minimo o un salto).';
 } else {
  var giusta2 = unioneStr(preimmagineF(F, A)), d2 = [unioneStr(immagineF(F, A)), unioneStr(preimmagineF(F, { lo: A.lo, loC: !A.loC, hi: A.hi, hiC: !A.hiC })), unioneStr(preimmagineF(F, { lo: A.lo, loC: true, hi: C.add(A.hi, C.ONE), hiC: true })), unioneStr(preimmagineF(F, { lo: C.sub(A.lo, C.ONE), loC: true, hi: A.hi, hiC: true }))];
  var pos = preimmagineF(F, A).filter(function (I) { return I.lo === -INF || eNum(I.lo) >= 0; }); if (pos.length && pos.length < preimmagineF(F, A).length) d2.unshift(unioneStr(pos));
  var O2 = opzioni(giusta2, d2); e.opz = O2.opz; e.ok = O2.ok; e.A = A; if (e.opz.length < 3) return null;
  e.testo = F.nome + ' (' + F.formula + '). Quanto vale la preimmagine f⁻¹(' + intStr(A) + ')?';
  e.sol = 'f⁻¹(' + intStr(A) + ') = ' + giusta2 + ': gli x per cui f(x) cade nell\'intervallo (si risolve f(x) = estremo su ogni tratto).';
 }
 return e;
}

/* ================= interfaccia ================= */
function h(tag, attrs, kids) {
 var e = document.createElement(tag), k;
 for (k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
 (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
 return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var CSS = '.av1{color:var(--tx)}.av1 .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:14px}' +
 '.av1 .pan{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:14px;min-width:0}.av1 h3{color:var(--hd,#9fb4ff);font-size:15px;margin:0 0 8px}' +
 '.av1 canvas{background:#0b1020;border-radius:10px;width:100%;aspect-ratio:1/1;display:block;max-height:70vh}.av1 .nt{font-size:13px;color:var(--mu);line-height:1.45;margin:6px 0 0}' +
 '.av1 .eb{background:#222b4d;color:var(--tx);border:1px solid var(--bd);border-radius:8px;padding:6px 11px;margin:2px;cursor:pointer;font:inherit;font-size:14px}.av1 .eb:hover{border-color:var(--hd,#9fb4ff)}' +
 '.av1 .eb.on{background:#33406e;border-color:var(--hd,#9fb4ff)}.av1 .eb.prim{background:var(--ac);border-color:var(--ac);color:#fff}.av1 .eb:disabled{opacity:.45;cursor:default}' +
 '.av1 .kv{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:15px}.av1 .kv b{color:var(--mu);font-weight:600}' +
 '.av1 input[type=text]{font:inherit;font-size:15px;padding:6px 8px;width:120px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);min-width:0}.av1 select{font:inherit;padding:6px;border-radius:8px;background:#0f1730;color:var(--tx);border:1px solid var(--bd);max-width:100%}' +
 '.av1 .riga{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.av1 .riga label{font-size:14px;color:var(--mu)}.av1 .qbox{background:#0f1730;border:1px solid var(--bd);border-radius:12px;padding:12px;margin-top:8px}' +
 '.av1 .fbk{font-weight:700;margin:8px 0 4px}.av1 .fbk.si{color:var(--ok)}.av1 .fbk.no{color:var(--rv)}.av1 .veil{filter:blur(7px);pointer-events:none;user-select:none}.av1 .err{color:var(--rv);font-size:13px}' +
 '.av1 .leg{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px}.av1 .lista{font-size:14px;max-height:230px;overflow:auto}.av1 .lista div{padding:2px 0}' +
 '@media (min-width:1000px){.av1 .grid{grid-template-columns:minmax(0,3fr) minmax(320px,2fr)}}';
var COLZ = '#ff9a3c', COLW = '#4dd4ff', COLR = '#ffd24a', COLV = '#c084fc', COLOK = '#51cf66';
function stile(el) { if (!document.getElementById('av1-css')) { var s = h('style', { id: 'av1-css' }); s.textContent = CSS; document.head.appendChild(s); } }

function pannelloDomanda(qbox, st, e, onEsito, ridisegna, verifica) {
 qbox.innerHTML = '';
 if (!e) { qbox.appendChild(h('div', { class: 'nt', text: 'Scegli un tipo di domanda. Finché non rispondi, i dati restano coperti.' })); return; }
 qbox.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px', text: e.testo }));
 function chiudi(ok) { st.esito = { ok: ok }; onEsito(ok); ridisegna(); }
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
  var in1 = h('input', { type: 'text', placeholder: 'es. −1/2 + (√3/2)i', style: 'flex:1;min-width:180px' }), msg = h('div', { class: 'err' });
  var bv = h('button', { class: 'eb prim', text: 'Verifica', onclick: function () {
   if (st.esito) return; var v = verifica(e, in1.value);
   if (v.msg && !v.ok) { msg.textContent = v.msg; return; }
   st.ultimaRisposta = in1.value; chiudi(v.ok);
  } });
  in1.onkeydown = function (ev) { if (ev.key === 'Enter') bv.onclick(); };
  qbox.appendChild(h('div', { class: 'riga' }, [in1, bv])); qbox.appendChild(msg);
  qbox.appendChild(h('div', { class: 'nt', text: 'Puoi scrivere √3 (oppure sqrt(3)), frazioni, i, e^{iπ/3}, oppure la coppia (a, b).' }));
 } else if (e.forma && st.ultimaRisposta) qbox.appendChild(h('div', { class: 'nt', text: 'Tua risposta: ' + st.ultimaRisposta }));
 if (st.esito) {
  qbox.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto' }));
  if (e.sol) qbox.appendChild(h('div', { class: 'nt', text: 'Soluzione: ' + e.sol }));
 } else qbox.appendChild(h('button', { class: 'eb', text: 'Mostra la soluzione', onclick: function () { if (!st.esito) { st.ultimaRisposta = ''; chiudi(false); } } }));
}
function piedeDomanda(qbox, st, nuova, esci) {
 if (!st.ex) return;
 qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: 'Altra domanda', onclick: function () { nuova(st.ex.tipo); } }), h('button', { class: 'eb', text: 'Esci dalle domande', onclick: esci }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Sessione: ' + st.punti.ok + '/' + st.punti.tot : '' })]));
}
function verificaDomanda(e, txt) { return verificaComplesso(txt, e.atteso); }
function kvHtml(r) { return r.map(function (z) { return '<b>' + esc(z[0]) + '</b><span>' + esc(z[1]) + '</span>'; }).join(''); }
function cerchio(D, cx, cy, r, col, larg, tratt, da, a) { // arco da 'da' ad 'a' (radianti), di default tutto
 da = da || 0; a = a === undefined ? 2 * PI : a; var N = Math.max(8, Math.ceil(Math.abs(a - da) * 40)), prev = null;
 for (var i = 0; i <= N; i++) { var t = da + (a - da) * i / N, P2 = [cx + r * Math.cos(t), cy + r * Math.sin(t), 0]; if (prev) D.segmento(prev, P2, col, larg || 1.5, tratt); prev = P2; }
}
function selettore(opz, val, onch) { var s = h('select', {}); opz.forEach(function (o) { s.appendChild(h('option', { value: o[0], text: o[1] })); }); s.value = val; s.onchange = function () { onch(s.value); }; return s; }
function struttura(el, titolo, sinistra, tipi, nuova) {
 var root = h('div', { class: 'av1' }), kv = h('div', { class: 'kv' }), extra = h('div', {}), dati = h('div', {}, [kv, extra]), qbox = h('div', { class: 'qbox' });
 var left = h('div', { class: 'pan' }, [h('h3', { text: titolo })].concat(sinistra));
 var right = h('div', { class: 'pan' }, [h('h3', { text: 'Dati (esatti)' }), dati, h('h3', { text: '★ Prevedi e verifica', style: 'margin-top:14px' }),
  h('div', {}, tipi.map(function (x) { return h('button', { class: 'eb', text: x[1], onclick: function () { nuova(x[0]); } }); })), qbox]);
 root.appendChild(h('div', { class: 'grid' }, [left, right])); el.appendChild(root);
 return { kv: kv, extra: extra, dati: dati, qbox: qbox };
}
function tenta(fn) { for (var i = 0; i < 200; i++) { var e = fn(); if (e && (!e.opz || (e.opz.length >= 3 && e.ok >= 0))) return e; } return fn(); }

/* ---------- 1. piano di Argand ---------- */
function toolArgand(el, opts) {
 stile(el);
 var st = { z: Z(2, 1), w: Z(1, 2), op: 'prodotto', ex: null, esito: null, punti: { ok: 0, tot: 0 }, n: 0 };
 var cv = h('canvas', {}), selOp = selettore([['somma', 'z + w (parallelogramma)'], ['differenza', 'z − w'], ['prodotto', 'z · w (moduli × , argomenti +)'], ['quoziente', 'z / w'], ['coniugato', 'z̄ (simmetrico)'], ['inverso', '1/z = z̄/|z|²']], st.op, function (v) { st.op = v; upd(); });
 var inZ = h('input', { type: 'text' }), inW = h('input', { type: 'text' }), ierr = h('div', { class: 'err' });
 function leggiIn(inp, campo) { inp.onchange = function () { var v = parseComplesso(inp.value); if (!v) { ierr.textContent = 'Scrivi z e w come a + bi con a, b razionali (es. 3/2 − 2i).'; return; } ierr.textContent = ''; st[campo] = v; upd(); }; }
 leggiIn(inZ, 'z'); leggiIn(inW, 'w');
 var U = struttura(el, 'Piano di Argand: somma, prodotto, coniugato, inverso', [cv, h('div', { class: 'riga' }, [h('label', { text: 'Operazione' }), selOp]),
  h('div', { class: 'riga' }, [h('label', { html: '<span class="leg" style="background:' + COLZ + '"></span>z =' }), inZ, h('label', { html: '<span class="leg" style="background:' + COLW + '"></span>w =' }), inW]), ierr,
  h('p', { class: 'nt', text: 'Trascina z (arancio) e w (azzurro) sulla griglia (passo 1/2). Giallo: il risultato. Nel prodotto gli archi mostrano gli argomenti: quello di z·w è la somma; i moduli si moltiplicano. Nell\'inverso il cerchio tratteggiato è |z| = 1: 1/z sta sulla stessa semiretta di z̄, a distanza 1/|z|.' })],
  [['aprod', 'Calcola z·w'], ['aquoz', 'Calcola z/w o 1/z'], ['amod', 'Modulo e argomento']], nuova);
 var vw = g.AlgVista3D.crea(cv, { L: 5, dim: 2, rapporto: 1 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci(sil) { st.ex = null; st.esito = null; if (sil !== true) upd(); }
 function daFloat(Pt) { return Z(C.q(Math.round(Pt[0] * 2), 2), C.q(Math.round(Pt[1] * 2), 2)); }
 ['z', 'w'].forEach(function (k) { vw.maniglie.push({ get: function () { var n = znum(st[k]); return [n[0], n[1], 0]; }, set: function (Pt) { var v = daFloat(Pt); if (!zisZ(v)) st[k] = v; upd(true); }, fine: function () { upd(); }, col: k === 'z' ? COLZ : COLW, attiva: function () { return !aperta(); } }); });
 function risultato() {
  var z = st.z, w = st.w;
  switch (st.op) { case 'somma': return zadd(z, w); case 'differenza': return zsub(z, w); case 'prodotto': return zmul(z, w); case 'quoziente': return zdiv(z, w); case 'coniugato': return zconj(z); default: return zinv(z); }
 }
 vw.disegna(function (D) {
  var z = znum(st.z), w = znum(st.w), r = risultato(), rn = r ? znum(r) : null, cop = aperta(), usaW = ['somma', 'differenza', 'prodotto', 'quoziente'].indexOf(st.op) >= 0;
  D.vettore([0, 0, 0], [z[0], z[1], 0], COLZ, 'z', 3);
  if (usaW) D.vettore([0, 0, 0], [w[0], w[1], 0], COLW, 'w', 3);
  if (!rn || cop) return;
  if (st.op === 'somma') { D.segmento([z[0], z[1], 0], [rn[0], rn[1], 0], COLW, 1.5, true); D.segmento([w[0], w[1], 0], [rn[0], rn[1], 0], COLZ, 1.5, true); }
  if (st.op === 'differenza') D.segmento([w[0], w[1], 0], [z[0], z[1], 0], COLR, 1.5, true);
  if (st.op === 'prodotto' || st.op === 'quoziente') {
   var tz = argNum(z[0], z[1]), tw = argNum(w[0], w[1]), tr = argNum(rn[0], rn[1]);
   cerchio(D, 0, 0, 0.6, COLZ, 2, false, 0, tz); cerchio(D, 0, 0, 0.8, COLW, 2, false, 0, tw);
   var tot = st.op === 'prodotto' ? tz + tw : tz - tw; cerchio(D, 0, 0, 1.0, COLR, 2, false, 0, tot);
  }
  if (st.op === 'coniugato') D.segmento([z[0], z[1], 0], [rn[0], rn[1], 0], COLR, 1.5, true);
  if (st.op === 'inverso') { cerchio(D, 0, 0, 1, 'rgba(255,255,255,0.5)', 1.2, true); var cz = znum(zconj(st.z)); D.vettore([0, 0, 0], [cz[0], cz[1], 0], COLV, 'z̄', 2); }
  D.vettore([0, 0, 0], [rn[0], rn[1], 0], COLR, { somma: 'z + w', differenza: 'z − w', prodotto: 'z·w', quoziente: 'z/w', coniugato: 'z̄', inverso: '1/z' }[st.op], 3);
 });
 function upd(soloDisegno) {
  if (!soloDisegno) {
   inZ.value = zstr(st.z).replace(/\(|\)/g, ''); inW.value = zstr(st.w).replace(/\(|\)/g, ''); inZ.disabled = inW.disabled = selOp.disabled = aperta(); selOp.value = st.op;
   var r = [], z = st.z, w = st.w, res = risultato();
   r.push(['z', zstr(z) + ' · |z| = ' + modTesto(z) + ' · arg z ' + argTesto(z)]);
   if (['somma', 'differenza', 'prodotto', 'quoziente'].indexOf(st.op) >= 0) r.push(['w', zstr(w) + ' · |w| = ' + modTesto(w) + ' · arg w ' + argTesto(w)]);
   if (!res) r.push(['attenzione', 'divisione per 0: w = 0 non ha inverso']);
   else {
    var nome = { somma: 'z + w', differenza: 'z − w', prodotto: 'z·w', quoziente: 'z/w', coniugato: 'z̄', inverso: '1/z' }[st.op];
    r.push([nome, zstr(res)]);
    if (st.op === 'prodotto') { r.push(['calcolo', '(ac − bd) + i(ad + bc) = (' + fq(z[0]) + '·' + fq(w[0]) + ' − ' + fq(z[1]) + '·' + fq(w[1]) + ') + i(' + fq(z[0]) + '·' + fq(w[1]) + ' + ' + fq(z[1]) + '·' + fq(w[0]) + ')']); r.push(['moduli', '|z·w| = ' + modTesto(res) + ' = |z|·|w| = ' + modTesto(z) + '·' + modTesto(w)]); r.push(['argomenti', 'arg(z·w) ' + argTesto(res) + ' (= arg z + arg w, a meno di 2π)']); }
    if (st.op === 'quoziente') { r.push(['calcolo', 'z·w̄/|w|² = (' + zstr(zmul(z, zconj(w))) + ')/' + fq(zabs2(w))]); r.push(['moduli', '|z/w| = ' + modTesto(res) + ' = |z|/|w|']); r.push(['argomenti', 'arg(z/w) ' + argTesto(res) + ' (= arg z − arg w, a meno di 2π)']); }
    if (st.op === 'inverso') { r.push(['calcolo', 'z̄/|z|² = (' + zstr(zconj(z)) + ')/' + fq(zabs2(z))]); r.push(['controllo', 'z·(1/z) = ' + zstr(zmul(z, res))]); r.push(['polare', '|1/z| = 1/|z| = ' + modTesto(res) + ', arg(1/z) ' + argTesto(res)]); }
    if (st.op === 'coniugato') r.push(['z·z̄', fq(zabs2(z)) + ' = |z|² (reale)']);
    if (st.op === 'somma' || st.op === 'differenza') r.push(['|risultato|', modTesto(res) + ' ≤ |z| + |w| (disuguaglianza triangolare)']);
   }
   U.kv.innerHTML = kvHtml(r);
   U.dati.classList.toggle('veil', aperta());
   pannelloDomanda(U.qbox, st, st.ex, esito, function () { upd(); }, verificaDomanda);
   piedeDomanda(U.qbox, st, nuova, esci);
  }
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b1-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(tp) { var e = tenta(function () { return genArgand(tp); }); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; st.z = e.z; if (e.w) st.w = e.w; st.op = e.op === 'nessuna' ? 'coniugato' : e.op; upd(); }
 upd();
}

/* ---------- 2. forma polare e potenze ---------- */
function toolPolare(el, opts) {
 stile(el);
 var st = { rho: 0, ang: 2, n: 6, ex: null, esito: null, punti: { ok: 0, tot: 0 }, n2: 0 }; // rho: indice in RHO_P, ang: indice in NOTEVOLI
 var cv = h('canvas', {});
 var selR = selettore(RHO_P.map(function (r, i) { return [i, 'ρ = ' + r[0]]; }), st.rho, function (v) { st.rho = +v; upd(); });
 var selA = selettore(NOTEVOLI.map(function (a, i) { return [i, 'θ = ' + angStr(a)]; }), st.ang, function (v) { st.ang = +v; upd(); });
 var selN = selettore([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map(function (k) { return [k, 'n = ' + k]; }), st.n, function (v) { st.n = +v; upd(); });
 var lista = h('div', { class: 'lista' });
 var U = struttura(el, 'Forma polare e potenze (circonferenza unitaria)', [cv, h('div', { class: 'riga' }, [selR, selA, selN]),
  h('p', { class: 'nt', text: 'Bianco tratteggiato: la circonferenza unitaria; rosa: cos θ (sull\'asse reale) e sin θ (sull\'asse immaginario). Arancio: z = ρe^{iθ}; giallo: le potenze z, z², …, zⁿ (gli argomenti si sommano: ogni potenza ruota ancora di θ e il modulo si moltiplica per ρ). Trascina il punto bianco sulla circonferenza: si aggancia agli angoli notevoli.' })],
  [['ppot', 'Calcola una potenza'], ['ppol', 'Dalla cartesiana alla polare'], ['ptrig', 'cos θ = … su [0, 2π[']], nuova);
 U.extra.appendChild(lista);
 var vw = g.AlgVista3D.crea(cv, { L: 3, dim: 2, rapporto: 1, zmin: 0.02 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci(sil) { st.ex = null; st.esito = null; if (sil !== true) upd(); }
 function zc() { return P(RHO_P[st.rho][1], NOTEVOLI[st.ang]); }
 vw.maniglie.push({ get: function () { var t = C.toNum(NOTEVOLI[st.ang]) * PI; return [Math.cos(t), Math.sin(t), 0]; }, set: function (Pt) { var t = argNum(Pt[0], Pt[1]), best = 0, bd = 9; NOTEVOLI.forEach(function (a, i) { var d = Math.abs(C.toNum(a) * PI - t); d = Math.min(d, 2 * PI - d); if (d < bd) { bd = d; best = i; } }); st.ang = best; upd(); }, col: '#ffffff', scatto: 0.01, attiva: function () { return !aperta(); } });
 vw.disegna(function (D) {
  var z = zc(), t = C.toNum(z.ang) * PI, cop = aperta();
  cerchio(D, 0, 0, 1, 'rgba(255,255,255,0.55)', 1.3, true);
  var u = [Math.cos(t), Math.sin(t), 0];
  if (!cop || (st.ex && st.ex.tipo === 'ppot')) {
   D.segmento([0, 0, 0], [u[0], 0, 0], '#ff6b9d', 3); D.segmento([u[0], 0, 0], u, '#ff6b9d', 1, true); D.segmento([0, 0, 0], [0, u[1], 0], '#ff6b9d', 3); D.segmento([0, u[1], 0], u, '#ff6b9d', 1, true);
   cerchio(D, 0, 0, 0.35, COLV, 2, false, 0, t);
  }
  if (cop) return;
  var pz = pnum(z); D.vettore([0, 0, 0], [pz[0], pz[1], 0], COLZ, 'z', 3);
  var prev = pz;
  for (var k = 2; k <= st.n; k++) { var p = pnum(ppow(z, k)); D.segmento([prev[0], prev[1], 0], [p[0], p[1], 0], 'rgba(255,210,74,0.55)', 1.5, true); D.punto([p[0], p[1], 0], COLR, k === st.n ? 'z' + String(k).split('').map(function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join('') : '', 4); prev = p; }
  if (st.n > 1) { var pn = pnum(ppow(z, st.n)); D.vettore([0, 0, 0], [pn[0], pn[1], 0], COLR, '', 2); }
 });
 function upd(soloDisegno) {
  if (!soloDisegno) {
   [selR, selA, selN].forEach(function (s) { s.disabled = aperta(); }); selR.value = st.rho; selA.value = st.ang; selN.value = st.n;
   var z = zc(), r = [], zn = ppow(z, st.n), nt = C.mul(z.ang, C.q(st.n));
   var maxMod = Math.max(1, rnum(z.rho), rnum(zn.rho)); vw.W.zoom = Math.max(0.02, Math.min(1, 2.7 / maxMod)); // le potenze restano nel disegno
   r.push(['θ', angStr(z.ang) + ' · cos θ = ' + rstr(cosN(z.ang)) + ' · sin θ = ' + rstr(sinN(z.ang))]);
   r.push(['z', polStr(z) + ' = ' + pcartStr(z)]);
   r.push(['zⁿ', '(' + polStr(z) + ')^' + st.n + ' = ' + (rstr(zn.rho) === '1' ? '' : rstr(zn.rho) + '·') + 'e^{i' + angStr(nt) + '}' + (C.eq(nt, zn.ang) ? '' : ' = ' + polStr(zn) + ' (si toglie 2π quante volte serve)')]);
   r.push(['in cartesiane', pcartStr(zn)]);
   r.push(['modulo', '|zⁿ| = ρⁿ = ' + rstr(zn.rho)]);
   U.kv.innerHTML = kvHtml(r);
   lista.innerHTML = ''; for (var k = 1; k <= st.n; k++) { var p = ppow(z, k); lista.appendChild(h('div', { text: 'z' + (k > 1 ? String(k).split('').map(function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join('') : '') + ' = ' + polStr(p) + ' = ' + pcartStr(p) })); }
   U.dati.classList.toggle('veil', aperta());
   pannelloDomanda(U.qbox, st, st.ex, esito, function () { upd(); }, verificaDomanda);
   piedeDomanda(U.qbox, st, nuova, esci);
  }
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b1-' + st.ex.tool + '-' + (++st.n2), ok); }
 function nuova(tp) {
  var e = tenta(function () { return genPolare(tp); }); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = '';
  if (e.rho) RHO_P.forEach(function (r, i) { if (reqR(r[1], e.rho)) st.rho = i; });
  if (e.ang) NOTEVOLI.forEach(function (a, i) { if (C.eq(a, rid(e.ang))) st.ang = i; });
  if (e.n) st.n = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].indexOf(e.n) >= 0 ? e.n : st.n;
  upd();
 }
 upd();
}

/* ---------- 3. radici n-esime ---------- */
function toolRadici(el, opts) {
 stile(el);
 var st = { w: 4, n: 4, libero: null, ex: null, esito: null, punti: { ok: 0, tot: 0 }, n2: 0 };
 var cv = h('canvas', {});
 var selW = selettore(W_PRESET.map(function (p, i) { return [i, 'w = ' + p[0]]; }).concat([['lib', 'w trascinabile (griglia 1/2)']]), st.w, function (v) { if (v === 'lib') { st.libero = st.libero || Z(1, 1); st.w = 'lib'; } else { st.w = +v; } upd(); });
 var selN = selettore([2, 3, 4, 5, 6, 7, 8].map(function (k) { return [k, 'n = ' + k]; }), st.n, function (v) { st.n = +v; upd(); });
 var lista = h('div', { class: 'lista' });
 var U = struttura(el, 'Radici n-esime: i vertici di un poligono regolare', [cv, h('div', { class: 'riga' }, [selW, selN]),
  h('p', { class: 'nt', text: 'Azzurro: w. Arancio: le n radici, vertici di un n-agono regolare sulla circonferenza di raggio ⁿ√|w| (tratteggiata). La prima (k = 0) ha argomento θ/n; le altre si ottengono ruotando ogni volta di 2π/n.' })],
  [['rarg', 'Argomento della radice k'], ['rcart', 'Tutte le radici']], nuova);
 U.extra.appendChild(lista);
 var vw = g.AlgVista3D.crea(cv, { L: 4, dim: 2, rapporto: 1 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci(sil) { st.ex = null; st.esito = null; if (sil !== true) upd(); }
 function wCorr() { // {rho2, ang (Q o null), angNum, nome}
  if (st.ex) return { rho2: st.ex.w.rho2, ang: st.ex.w.ang, angNum: C.toNum(st.ex.w.ang) * PI, nome: pcartStr(P(rsqrt(st.ex.w.rho2), st.ex.w.ang)) };
  if (st.w === 'lib') { var u = st.libero, a = argEsatto(u), n = znum(u); return { rho2: zabs2(u), ang: a, angNum: argNum(n[0], n[1]), nome: zstr(u) }; }
  var p = W_PRESET[st.w], rho2 = C.Q(p[1]);
  if (p[2] === null) { var v = parseComplesso(p[0].split(' (')[0]), nn = znum(v); return { rho2: zabs2(v), ang: null, angNum: argNum(nn[0], nn[1]), nome: zstr(v) }; }
  return { rho2: rho2, ang: C.Q(p[2]), angNum: C.toNum(C.Q(p[2])) * PI, nome: p[0].split(' (')[0] };
 }
 function nCorr() { return st.ex ? st.ex.n : st.n; }
 vw.maniglie.push({ get: function () { var u = znum(st.libero || Z(1, 1)); return [u[0], u[1], 0]; }, set: function (Pt) { var v = Z(C.q(Math.round(Pt[0] * 2), 2), C.q(Math.round(Pt[1] * 2), 2)); if (!zisZ(v)) st.libero = v; upd(true); }, fine: function () { upd(); }, col: COLW, attiva: function () { return st.w === 'lib' && !aperta(); } });
 function calcola() {
  var w = wCorr(), n = nCorr();
  if (w.ang) return radici({ rho2: w.rho2, ang: w.ang }, n);
  var M = radiceModulo(w.rho2, n), o = [];
  for (var k = 0; k < n; k++) { var t = (w.angNum + 2 * k * PI) / n; o.push({ k: k, angTesto: '(' + gradi(w.angNum) + ' + ' + k + '·360°)/' + n + ' ≈ ' + gradi(t), num: [M.num * Math.cos(t), M.num * Math.sin(t)], cart: null, polare: '' }); }
  return { modulo: M, radici: o };
 }
 vw.disegna(function (D) {
  var w = wCorr(), n = nCorr(), Rr = calcola(), cop = aperta(), wm = Math.sqrt(C.toNum(w.rho2)), sc = Math.max(1, Math.max(wm, Rr.modulo.num) / 3.6);
  // scala: se |w| è grande lo si disegna ridotto sulla sua semiretta (si dice nel testo)
  var wd = Math.min(wm, 3.8);
  D.vettore([0, 0, 0], [wd * Math.cos(w.angNum), wd * Math.sin(w.angNum), 0], COLW, wm > 3.8 ? 'w (|w| = ' + (Math.round(wm * 100) / 100) + ', fuori scala)' : 'w', 3);
  if (cop) return;
  var rr = Rr.modulo.num, s = rr > 3.8 ? 3.8 / rr : 1;
  cerchio(D, 0, 0, rr * s, 'rgba(255,255,255,0.45)', 1.2, true);
  var pts = Rr.radici.map(function (r) { return [r.num[0] * s, r.num[1] * s, 0]; });
  pts.forEach(function (p2, i) { D.segmento(p2, pts[(i + 1) % n], 'rgba(255,154,60,0.7)', 1.6); D.segmento([0, 0, 0], p2, 'rgba(255,154,60,0.25)', 1, true); D.punto(p2, COLZ, 'k=' + i, 5); });
  cerchio(D, 0, 0, Math.min(0.6, rr * s * 0.5), COLV, 2, false, 0, w.angNum / n);
 });
 function upd(soloDisegno) {
  if (!soloDisegno) {
   selW.disabled = selN.disabled = aperta(); selW.value = st.w; selN.value = st.n;
   var w = wCorr(), n = nCorr(), Rr = calcola(), r = [];
   r.push(['w', w.nome + ' · |w| = ' + C.strSqrt(w.rho2) + ' · arg w = ' + (w.ang ? angStr(w.ang) : '≈ ' + gradi(w.angNum))]);
   r.push(['raggio', 'ⁿ√|w| = ' + Rr.modulo.testo]);
   r.push(['formula', 'ⁿ√ρ·e^{i(θ + 2kπ)/n}, k = 0, …, ' + (n - 1) + ': ' + n + ' radici distinte, ruotate di 2π/' + n + ' l\'una dall\'altra']);
   r.push(['somma', 'la somma delle radici è 0 (baricentro del poligono)']);
   U.kv.innerHTML = kvHtml(r);
   lista.innerHTML = ''; Rr.radici.forEach(function (x) { lista.appendChild(h('div', { text: 'k = ' + x.k + ': arg = ' + x.angTesto + (x.polare ? ' · ' + x.polare : '') + (x.cart ? ' = ' + x.cart : ' ≈ ' + (Math.round(x.num[0] * 1000) / 1000) + (x.num[1] < 0 ? ' − ' : ' + ') + Math.abs(Math.round(x.num[1] * 1000) / 1000) + 'i') })); });
   U.dati.classList.toggle('veil', aperta());
   pannelloDomanda(U.qbox, st, st.ex, esito, function () { upd(); }, verificaDomanda);
   piedeDomanda(U.qbox, st, nuova, esci);
  }
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b1-' + st.ex.tool + '-' + (++st.n2), ok); }
 function nuova(tp) { var e = tenta(function () { return genRadici(tp); }); st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; upd(); }
 // all'uscita dalla domanda si torna alla w scelta nel menu
 upd();
}

/* ---------- 4. insiemi del piano complesso ---------- */
function toolInsiemi(el, opts) {
 stile(el);
 var st = { B: { r1: '1', r2: '4', a1: '1/2', a2: '1' }, mappa: 'z2', ex: null, esito: null, punti: { ok: 0, tot: 0 }, n: 0 };
 var cv = h('canvas', {});
 var RAGGI = ['1/4', '1/2', '1', '2', '3', '4', '8', '9'], ANG = ['0', '1/4', '1/2', '3/4', '1', '5/4', '3/2', '7/4', '2'];
 var sel = {};
 function mk(campo, lista, fmt) { sel[campo] = selettore(lista.map(function (x) { return [x, fmt(x)]; }), st.B[campo], function (v) { st.B[campo] = v; if (C.cmp(C.Q(st.B.r1), C.Q(st.B.r2)) > 0) { var t = st.B.r1; st.B.r1 = st.B.r2; st.B.r2 = t; } if (C.cmp(C.Q(st.B.a1), C.Q(st.B.a2)) > 0) { var t2 = st.B.a1; st.B.a1 = st.B.a2; st.B.a2 = t2; } upd(); }); return sel[campo]; }
 var selM = selettore(Object.keys(MAPPE).map(function (k) { return [k, 'T(z) = ' + MAPPE[k].nome]; }), st.mappa, function (v) { st.mappa = v; upd(); });
 var selP = selettore([['', 'Esempi (scheda es. 10)…']].concat(B_PRESET.map(function (p, i) { return [i, p[0]]; })), '', function (v) { if (v === '') return; var p = B_PRESET[+v]; st.B = { r1: String(p[1].r1), r2: String(p[1].r2), a1: String(p[1].a1), a2: String(p[1].a2) }; st.mappa = p[2]; upd(); });
 var U = struttura(el, 'Insiemi nel piano complesso: B e {z : T(z) ∈ B}', [cv,
  h('div', { class: 'riga' }, [h('label', { text: 'B:' }), mk('r1', RAGGI, function (x) { return x; }), h('label', { text: '≤ |z| ≤' }), mk('r2', RAGGI, function (x) { return x; })]),
  h('div', { class: 'riga' }, [mk('a1', ANG, function (x) { return angStr(C.Q(x)); }), h('label', { text: '≤ arg z ≤' }), mk('a2', ANG, function (x) { return angStr(C.Q(x)); }), selM]), h('div', { class: 'riga' }, [selP]),
  h('p', { class: 'nt', text: 'Azzurro: B. Arancio: {z : T(z) ∈ B}, colorato pixel per pixel controllando la definizione (si calcola T(z) e si guarda se cade in B). La descrizione nei dati viene invece dalla formula: devono coincidere. Il cerchio tratteggiato è |z| = 1.' })],
  [['ipre', 'Com\'è fatta la preimmagine?']], nuova);
 var ctx = cv.getContext('2d');
 function aperta() { return !!(st.ex && !st.esito); }
 function esci(sil) { st.ex = null; st.esito = null; if (sil !== true) upd(); }
 function corr() { return st.ex ? { B: st.ex.B, mappa: st.ex.mappa } : { B: st.B, mappa: st.mappa }; }
 function disegna() {
  var dpr = g.devicePixelRatio || 1, w = cv.clientWidth || 400, hh = cv.clientHeight || w; cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr);
  var c = corr(), SB = settoreB(c.B), PR = preimmagine(c.B, c.mappa), f = MAPPE[c.mappa].f, cop = aperta();
  var L = Math.max(SB.r2, PR.r2) * 1.15, W = cv.width, H = cv.height, sc = Math.min(W, H) / (2 * L);
  var img = ctx.createImageData(W, H), d = img.data, passo = Math.max(1, Math.round(dpr));
  for (var py = 0; py < H; py += passo) for (var px = 0; px < W; px += passo) {
   var x = (px - W / 2) / sc, y = (H / 2 - py) / sc, inb = inSettore(x, y, SB), q = f(x, y), inp = !cop && isFinite(q[0]) && inSettore(q[0], q[1], SB);
   var col = inb && inp ? [200, 160, 120] : inb ? [77, 160, 220] : inp ? [255, 154, 60] : [11, 16, 32];
   for (var yy = 0; yy < passo && py + yy < H; yy++) for (var xx = 0; xx < passo && px + xx < W; xx++) { var o = ((py + yy) * W + px + xx) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = inb || inp ? 200 : 255; }
  }
  ctx.putImageData(img, 0, 0);
  ctx.strokeStyle = 'rgba(220,228,255,0.5)'; ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
  ctx.setLineDash([5 * dpr, 4 * dpr]); ctx.beginPath(); ctx.arc(W / 2, H / 2, sc, 0, 2 * PI); ctx.stroke(); ctx.setLineDash([]);
  function scrivi(t, x, y) { ctx.fillStyle = 'rgba(11,16,32,0.8)'; ctx.fillRect(x - 2 * dpr, y - 11 * dpr, ctx.measureText(t).width + 4 * dpr, 14 * dpr); ctx.fillStyle = '#dfe6ff'; ctx.fillText(t, x, y); }
  ctx.fillStyle = '#dfe6ff'; ctx.font = (13 * dpr) + 'px system-ui,sans-serif';
  var tick = L > 6 ? 2 : 1; for (var k = -Math.floor(L); k <= Math.floor(L); k += tick) if (k) { scrivi(String(k).replace('-', '−'), W / 2 + k * sc - 4 * dpr, H / 2 + 14 * dpr); scrivi((Math.abs(k) === 1 ? (k < 0 ? '−' : '') : String(k).replace('-', '−')) + 'i', W / 2 + 4 * dpr, H / 2 - k * sc + 4 * dpr); }
  scrivi('Re', W - 20 * dpr, H / 2 - 6 * dpr); scrivi('Im', W / 2 + 6 * dpr, 14 * dpr);
 }
 function upd() {
  for (var k in sel) { sel[k].value = (st.ex ? st.ex.B : st.B)[k]; sel[k].disabled = aperta(); } selM.value = corr().mappa; selM.disabled = selP.disabled = aperta();
  var c = corr(), r = [];
  r.push(['B', testoB(c.B)]);
  r.push(['T', 'T(z) = ' + MAPPE[c.mappa].nome]);
  r.push(['{z : T(z) ∈ B}', preimmagine(c.B, c.mappa).testo]);
  U.kv.innerHTML = kvHtml(r);
  U.dati.classList.toggle('veil', aperta());
  pannelloDomanda(U.qbox, st, st.ex, esito, function () { upd(); }, verificaDomanda);
  piedeDomanda(U.qbox, st, nuova, esci);
  (g.requestAnimationFrame || setTimeout)(disegna);
 }
 if (g.addEventListener) g.addEventListener('resize', function () { (g.requestAnimationFrame || setTimeout)(disegna); });
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b1-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova() { var e = tenta(genInsiemi); st.ex = e; st.esito = null; st.scelta = undefined; upd(); }
 upd();
}

/* ---------- 5. funzioni: immagine, preimmagine, retta orizzontale ---------- */
function toolFunzioni(el, opts) {
 stile(el);
 var st = { f: 3, c: C.q(2), A: { lo: C.Q(-1), loC: true, hi: C.Q(2), hiC: true }, B: { lo: C.Q(-1), loC: true, hi: C.Q(2), hiC: true }, ex: null, esito: null, punti: { ok: 0, tot: 0 }, n: 0 };
 var cv = h('canvas', {});
 var selF = selettore(FUNZIONI.map(function (f, i) { return [i, f.nome]; }), st.f, function (v) { st.f = +v; upd(); });
 var inA = h('input', { type: 'text', style: 'width:110px' }), inB = h('input', { type: 'text', style: 'width:110px' }), ierr = h('div', { class: 'err' });
 function leggiInt(txt) { var m = /^\s*([\[\]])\s*([^,]+),\s*([^\[\]]+?)\s*([\[\]])\s*$/.exec(String(txt).replace(/[−–]/g, '-')); if (!m) return null; var lo = /inf|∞/.test(m[2]) ? -INF : C.parseQ(m[2]), hi = /inf|∞/.test(m[3]) ? INF : C.parseQ(m[3]); if (lo === null || hi === null) return null; if (lo !== -INF && hi !== INF && C.cmp(lo, hi) > 0) return null; return { lo: lo, loC: m[1] === '[' && lo !== -INF, hi: hi, hiC: m[4] === ']' && hi !== INF }; }
 inA.onchange = function () { var I = leggiInt(inA.value); if (!I) { ierr.textContent = 'Scrivi un intervallo come [−1, 2] oppure ]0, 3[ (anche −∞, +∞).'; return; } ierr.textContent = ''; st.A = I; upd(); };
 inB.onchange = function () { var I = leggiInt(inB.value); if (!I) { ierr.textContent = 'Scrivi un intervallo come [−1, 2] oppure ]0, 3[ (anche −∞, +∞).'; return; } ierr.textContent = ''; st.B = I; upd(); };
 var U = struttura(el, 'Funzioni: immagine, preimmagine e retta orizzontale', [cv, h('div', { class: 'riga' }, [selF]),
  h('div', { class: 'riga' }, [h('label', { html: '<span class="leg" style="background:' + COLZ + '"></span>A ⊆ dominio' }), inA, h('label', { html: '<span class="leg" style="background:' + COLW + '"></span>B ⊆ codominio' }), inB]), ierr,
  h('p', { class: 'nt', text: 'Arancio: A sull\'asse x e la sua immagine f(A) sull\'asse y. Azzurro: B sull\'asse y e la preimmagine f⁻¹(B) sull\'asse x. Giallo: la retta orizzontale y = c (trascinala): il numero di intersezioni con il grafico dice se c è raggiunto e quante volte (al più una per ogni c ⇒ iniettiva; almeno una per ogni c del codominio ⇒ suriettiva).' })],
  [['fimm', 'Immagine di un intervallo'], ['fpre', 'Preimmagine di un intervallo'], ['finj', 'Iniettiva? Suriettiva?']], nuova);
 var vw = g.AlgVista3D.crea(cv, { L: 6, dim: 2, rapporto: 1 });
 function aperta() { return !!(st.ex && !st.esito); }
 function esci(sil) { st.ex = null; st.esito = null; if (sil !== true) upd(); }
 function Fc() { if (st.ex) { for (var i = 0; i < FUNZIONI.length; i++) if (FUNZIONI[i].id === st.ex.fid) return FUNZIONI[i]; } return FUNZIONI[st.f]; }
 vw.maniglie.push({ get: function () { return [-5.2, C.toNum(st.c), 0]; }, set: function (Pt) { st.c = C.q(Math.round(Pt[1] * 4), 4); upd(true); }, fine: function () { upd(); }, col: COLR, scatto: 0.25, attiva: function () { return !aperta(); } });
 function clampI(I, E2) { return [I.lo === -INF ? -E2 : Math.max(-E2, eNum(I.lo)), I.hi === INF ? E2 : Math.min(E2, eNum(I.hi))]; }
 vw.disegna(function (D, V) {
  var F = Fc(), E2 = 6 / Math.min(1, V.W.zoom) + 1, cop = aperta();
  F.tratti.forEach(function (tr) {
   var a = tr.lo === -INF ? -E2 : C.toNum(tr.lo), b = tr.hi === INF ? E2 : C.toNum(tr.hi), N = 160, prev = null;
   if (tr.tipo === 'inv') b = Math.min(b, -1e-3);
   for (var i = 0; i <= N; i++) { var x = a + (b - a) * i / N, y = tr.tipo === 'lin' ? C.toNum(C.Q(tr.p.m)) * x + C.toNum(C.Q(tr.p.q)) : tr.tipo === 'inv' ? 1 / x : C.toNum(C.Q(tr.p.s)) * Math.pow(x - C.toNum(C.Q(tr.p.v)), 2) + C.toNum(C.Q(tr.p.k)); if (Math.abs(y) > 3 * E2) { prev = null; continue; } var P2 = [x, y, 0]; if (prev) D.segmento(prev, P2, '#e8ecff', 2.6); prev = P2; }
   [[tr.lo, tr.loC, false], [tr.hi, tr.hiC, true]].forEach(function (z) { if (z[0] === INF || z[0] === -INF) return; var y = limT(tr, z[0], z[2]); if (y === INF || y === -INF) return; D.punto([C.toNum(z[0]), C.toNum(y), 0], z[1] ? '#e8ecff' : '#0b1020', '', 4); if (!z[1]) cerchio(D, C.toNum(z[0]), C.toNum(y), 0.09, '#e8ecff', 1.5); });
  });
  if (cop) return;
  var ia = clampI(st.A, E2); D.segmento([ia[0], 0, 0], [ia[1], 0, 0], COLZ, 6);
  immagineF(F, st.A).forEach(function (I) { var r = clampI(I, E2); D.segmento([0.12, r[0], 0], [0.12, r[1], 0], COLZ, 6); });
  var ib = clampI(st.B, E2); D.segmento([-0.12, ib[0], 0], [-0.12, ib[1], 0], COLW, 6);
  preimmagineF(F, st.B).forEach(function (I) { var r = clampI(I, E2); D.segmento([r[0], -0.12, 0], [r[1], -0.12, 0], COLW, 6); });
  var cy = C.toNum(st.c); D.segmento([-E2, cy, 0], [E2, cy, 0], COLR, 1.5, true);
  soluzioni(F, st.c).forEach(function (x) { D.punto([eNum(x), cy, 0], COLR, '', 5); });
 });
 function upd(soloDisegno) {
  if (!soloDisegno) {
   selF.value = st.f; selF.disabled = inA.disabled = inB.disabled = aperta(); inA.value = intStr(st.A); inB.value = intStr(st.B);
   var F = Fc(), r = [], sol = soluzioni(F, st.c);
   r.push(['f', F.formula]);
   r.push(['immagine', 'f(dominio) = ' + unioneStr(immagineTot(F))]);
   r.push(['f(A)', 'f(' + intStr(st.A) + ') = ' + unioneStr(immagineF(F, st.A))]);
   r.push(['f⁻¹(B)', 'f⁻¹(' + intStr(st.B) + ') = ' + unioneStr(preimmagineF(F, st.B))]);
   r.push(['y = ' + fq(st.c), sol.length ? sol.length + (sol.length === 1 ? ' soluzione: x = ' : ' soluzioni: x = ') + sol.map(eStr).join(', ') : 'nessuna soluzione: ' + fq(st.c) + ' non è nell\'immagine']);
   r.push(['verdetto', (iniettiva(F) ? 'iniettiva' : 'non iniettiva') + ', ' + (suriettiva(F) ? 'suriettiva' : 'non suriettiva') + (iniettiva(F) && suriettiva(F) ? ': bigettiva, esiste l\'inversa' : '')]);
   U.kv.innerHTML = kvHtml(r);
   U.dati.classList.toggle('veil', aperta());
   pannelloDomanda(U.qbox, st, st.ex, esito, function () { upd(); }, verificaDomanda);
   piedeDomanda(U.qbox, st, nuova, esci);
  }
  vw.ridisegna();
 }
 function esito(ok) { st.punti.tot++; if (ok) st.punti.ok++; if (typeof opts.onResult === 'function') opts.onResult('atlas-b1-' + st.ex.tool + '-' + (++st.n), ok); }
 function nuova(tp) { var e = tenta(function () { return genFunzioni(tp); }); st.ex = e; st.esito = null; st.scelta = undefined; if (e.A) { if (tp === 'fimm') st.A = e.A; else st.B = e.A; } FUNZIONI.forEach(function (f, i) { if (f.id === e.fid) st.f = i; }); upd(); }
 upd();
}

var TOOLS = [
 { id: 'argand', title: 'Piano di Argand: somma, prodotto, coniugato, inverso', units: ['d1-5', 'd1-6'] },
 { id: 'polare', title: 'Forma polare e potenze (circonferenza unitaria)', units: ['d1-6', 'd1-4'] },
 { id: 'radici', title: 'Radici n-esime: il poligono regolare', units: ['d1-7'] },
 { id: 'insiemi', title: 'Insiemi nel piano complesso e preimmagini (scheda es. 10)', units: ['d1-6', 'd1-5'] },
 { id: 'funzioni', title: 'Funzioni: immagine, preimmagine, retta orizzontale', units: ['d1-1', 'd1-2'] },
 // nascosti: servono a rimettere "da rivedere" l'argomento giusto quando una domanda è sbagliata
 { id: 'aprod', title: 'Prodotto di complessi', units: ['d1-5'], nascosto: true },
 { id: 'aquoz', title: 'Quoziente e inverso', units: ['d1-5'], nascosto: true },
 { id: 'amod', title: 'Modulo e argomento', units: ['d1-6'], nascosto: true },
 { id: 'ppot', title: 'Potenze in forma polare', units: ['d1-6'], nascosto: true },
 { id: 'ppol', title: 'Dalla forma cartesiana alla polare', units: ['d1-6'], nascosto: true },
 { id: 'ptrig', title: 'Equazioni con seno e coseno', units: ['d1-4'], nascosto: true },
 { id: 'rarg', title: 'Argomento di una radice n-esima', units: ['d1-7'], nascosto: true },
 { id: 'rcart', title: 'Tutte le radici n-esime', units: ['d1-7'], nascosto: true },
 { id: 'ipre', title: 'Preimmagine di un insieme del piano', units: ['d1-6'], nascosto: true },
 { id: 'fimm', title: 'Immagine di un intervallo', units: ['d1-1'], nascosto: true },
 { id: 'fpre', title: 'Preimmagine di un intervallo', units: ['d1-1'], nascosto: true },
 { id: 'finj', title: 'Iniettiva e suriettiva', units: ['d1-2'], nascosto: true }
];
var FN = { argand: toolArgand, polare: toolPolare, radici: toolRadici, insiemi: toolInsiemi, funzioni: toolFunzioni };
g.AtlasAlgB1 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) {
  opts = opts || {}; el.innerHTML = '';
  var fn = FN[opts.tool];
  if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; }
  ['argand', 'polare', 'radici', 'insiemi', 'funzioni'].forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); });
 },
 _core: { Z: Z, zadd: zadd, zsub: zsub, zmul: zmul, zdiv: zdiv, zinv: zinv, zconj: zconj, zabs2: zabs2, zeq: zeq, zstr: zstr, znum: znum, cartStr: cartStr,
  R: R, rmul: rmul, rinv: rinv, rpow: rpow, rnum: rnum, rstr: rstr, rsqrt: rsqrt, reqR: reqR, rid: rid, angStr: angStr, cosN: cosN, sinN: sinN, notevole: notevole, NOTEVOLI: NOTEVOLI,
  P: P, pcart: pcart, pcartStr: pcartStr, pnum: pnum, ppow: ppow, pmul: pmul, pinv: pinv, polStr: polStr, argEsatto: argEsatto, argNum: argNum, argTesto: argTesto,
  parseComplesso: parseComplesso, valutaNum: valutaNum, verificaComplesso: verificaComplesso, radiceModulo: radiceModulo, radici: radici, W_PRESET: W_PRESET,
  inSettore: inSettore, MAPPE: MAPPE, preimmagine: preimmagine, settoreB: settoreB, testoB: testoB, B_PRESET: B_PRESET,
  FUNZIONI: FUNZIONI, valF: valF, immagineF: immagineF, preimmagineF: preimmagineF, soluzioni: soluzioni, immagineTot: immagineTot, iniettiva: iniettiva, suriettiva: suriettiva, intStr: intStr, unioneStr: unioneStr, eNum: eNum, eStr: eStr,
  tenta: tenta, genArgand: genArgand, genPolare: genPolare, genRadici: genRadici, genInsiemi: genInsiemi, genFunzioni: genFunzioni, TOOLS: TOOLS, INF: INF }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAlgB1;
})(typeof window !== 'undefined' ? window : globalThis);
