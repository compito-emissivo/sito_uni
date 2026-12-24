/* AlgMappe: le matrici 2 × 2 e 3 × 3 come trasformazioni v ↦ av. I numeri sono esatti, a + b√r con un solo tipo di radice per volta:
 * così anche le rotazioni di 30°, 45° e 60° hanno nucleo, punti fissi e immagini calcolati senza approssimare.
 *   leggi('√2/2') → numero;  matrice([['0', '−1'], ['1', '0']]) → {M} o {err};  scrivi, scriviH (HTML, frazioni in colonna), vett, vettH, formula(M)
 *   nucleo(M), fissi(M), rango(M), risolvi(M, b)              basi di vettori e soluzioni di av = b
 *   immagineRetta(M, P, v), immagineTonda(M) (cerchio o sfera di raggio 1), immaginePiano(M) (piano z = 0)
 *   riconosci(M) → {tipo, nome, perche}                        rotazioni, riflessioni, proiezioni, omotetie, dilatazioni...
 *   percorso(F) → funzione(f): la matrice a metà strada fra l'identità (f = 0) e a (f = 1). Le rotazioni girano, negli altri casi ogni punto va in linea retta
 *   piano2(F, che, o), spazio3(F, che, o)                      figure trasformate, pronte per AlgPiano e AlgSpazio
 * Provato in tests/mappe_algebra_test.js. */
(function (g) {
'use strict';
var C = g.AlgCore || (typeof require !== 'undefined' ? require('./esatto.js') : null), PI = Math.PI;
function meno(s) { return String(s).replace(/-/g, '−'); }
function fq(x) { return meno(C.str(x)); }

/* ---------------------------------------------------------------- numeri a + b√r */
function N(a, b, r) { a = C.Q(a); if (b === undefined || !r || C.isZ(b = C.Q(b))) return { a: a, b: C.ZERO, r: 1 }; return r === 1 ? { a: C.add(a, b), b: C.ZERO, r: 1 } : { a: a, b: b, r: r }; }
var N0 = N(0), N1 = N(1);
function comune(x, y) { if (x.r === 1) return y.r; if (y.r === 1 || y.r === x.r) return x.r; throw new Error('radici diverse'); }
function piu(x, y) { return N(C.add(x.a, y.a), C.add(x.b, y.b), comune(x, y)); }
function opp(x) { return N(C.neg(x.a), C.neg(x.b), x.r); }
function men(x, y) { return piu(x, opp(y)); }
function per(x, y) { var r = comune(x, y); return N(C.add(C.mul(x.a, y.a), C.mul(C.mul(x.b, y.b), C.Q(r))), C.add(C.mul(x.a, y.b), C.mul(x.b, y.a)), r); }
function inv(x) { var d = C.sub(C.mul(x.a, x.a), C.mul(C.mul(x.b, x.b), C.Q(x.r))); return N(C.div(x.a, d), C.neg(C.div(x.b, d)), x.r); }
function zero(x) { return C.isZ(x.a) && C.isZ(x.b); }
function ug(x, y) { return C.eq(x.a, y.a) && C.eq(x.b, y.b) && (x.r === y.r || C.isZ(x.b)); }
function raz(x) { return x.r === 1; }
function num(x) { return C.toNum(x.a) + (x.r === 1 ? 0 : C.toNum(x.b) * Math.sqrt(x.r)); }
function segno(x) { return zero(x) ? 0 : num(x) > 0 ? 1 : -1; }
function ass(x) { return segno(x) < 0 ? opp(x) : x; }
/* radice quadrata di un numero razionale ≥ 0 → numero (null se il quadrato contiene già una radice) */
function radice(x) { if (!raz(x) || C.sgn(x.a) < 0) return null; var s = C.sqrtQ(x.a); return N(0, s.c, Number(s.k)); }
/* come radice, ma solo se il risultato si può sommare e moltiplicare con numeri che hanno già la radice di r */
function radiceIn(x, r) { var y = radice(x); return y && (y.r === 1 || r === 1 || y.r === r) ? y : null; }

/* ---------------------------------------------------------------- scritte */
function conRad(b, r) { var n = b.n < BigInt(0) ? -b.n : b.n; return (b.n < BigInt(0) ? '−' : '') + (n === BigInt(1) ? '' : n) + '√' + r + (b.d === BigInt(1) ? '' : '/' + b.d); }
function scrivi(x) { if (raz(x)) return fq(x.a); if (C.isZ(x.a)) return conRad(x.b, x.r); return fq(x.a) + (C.sgn(x.b) < 0 ? ' − ' : ' + ') + conRad(C.abs(x.b), x.r); }
/* frazione in colonna; il segno meno sta davanti ma dentro la scritta letta */
function fraz(a, b, neg) { var f = '><span>' + a + '</span><span>' + b + '</span></span>', l = a + '/' + b; return neg ? '<span class="alg-fn" role="img" aria-label="−' + l + '">−<span class="alg-fr"' + f + '</span>' : '<span class="alg-fr" role="img" aria-label="' + l + '"' + f; }
function qH(x) { return x.d === BigInt(1) ? fq(x) : fraz(C.abs(x).n, x.d, C.sgn(x) < 0); }
function radH(b, r) { var neg = b.n < BigInt(0), n = neg ? -b.n : b.n, s = (n === BigInt(1) ? '' : n) + '√' + r; return b.d === BigInt(1) ? (neg ? '−' : '') + s : fraz(s, b.d, neg); }
function scriviH(x) { if (raz(x)) return qH(x.a); if (C.isZ(x.a)) return radH(x.b, x.r); return qH(x.a) + (C.sgn(x.b) < 0 ? ' − ' : ' + ') + radH(C.abs(x.b), x.r); }
function vett(v) { return '(' + v.map(scrivi).join(', ') + ')'; }
function vettH(v) { return '(' + v.map(scriviH).join(', ') + ')'; }
function fattore(x) { x = scrivi(x); return /[−+]/.test(x) ? '(' + x + ')' : x; } // dentro un prodotto
/* somma di termini k·nome: "x + 2y", "(1/2)x − √3·z"; vuota → "0". Se tutti i coefficienti sono ±c con una radice: "√2/2·(x − y)" */
function lin(K, nomi, c, H) {
 var W = H ? scriviH : scrivi, V = K.map(function (k, i) { return [k, nomi[i]]; }).filter(function (t) { return !zero(t[0]); }), s = '', u = V.length && ass(V[0][0]);
 if (V.length > 1 && !raz(u) && (!c || zero(c)) && V.every(function (t) { return ug(ass(t[0]), u); })) { V.forEach(function (t, i) { var n = segno(t[0]) < 0; s += (n ? (i ? ' − ' : '−') : i ? ' + ' : '') + t[1]; }); return (C.isZ(u.a) ? W(u) : '(' + W(u) + ')') + '·(' + s + ')'; }
 var K0 = !c || zero(c) ? [] : raz(c) || C.isZ(c.a) ? [[c, '']] : [[N(c.a), ''], [N(0, c.b, c.r), '']]; // 1 − √3 da solo in fondo: due termini, ognuno con il suo segno
 V.concat(K0).forEach(function (t) {
  var n = segno(t[0]) < 0, a = ass(t[0]), due = !C.isZ(a.a) && !raz(a), q; if (due && n) { n = false; a = t[0]; } q = !t[1] ? W(a) : ug(a, N1) ? t[1] : raz(a) && (a.a.d === BigInt(1)) ? W(a) + t[1] : raz(a) ? (H ? W(a) + t[1] : '(' + W(a) + ')' + t[1]) : (due ? '(' + W(a) + ')' : W(a)) + '·' + t[1];
  s += (n ? (s ? ' − ' : '−') : s ? ' + ' : '') + q;
 }); return s || '0';
}
var XYZ = ['x', 'y', 'z'];
function formula(M, H) { return '(' + M.map(function (r) { return lin(r, XYZ, null, H); }).join(', ') + ')'; }

/* ---------------------------------------------------------------- lettura: espressioni di primo grado con coefficienti a + b√r */
/* t = "√2/2·(x − y) + 1", nomi = ['x', 'y'] → {k: [numeri], c: numero}, oppure null se non si capisce (o se ci sono due radici diverse) */
function leggiLin(t, nomi) {
 nomi = nomi || []; var i = 0, s = String(t).toLowerCase().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/sqrt|radq/g, '√').replace(/(\d),(\d)/g, '$1.$2');
 function cost(c) { return { k: nomi.map(function () { return N0; }), c: c }; } function ferma(v) { return v.k.every(zero); }
 function mol(v, c) { return { k: v.k.map(function (x) { return per(x, c); }), c: per(v.c, c) }; } function agg(v, w) { return { k: v.k.map(function (x, j) { return piu(x, w.k[j]); }), c: piu(v.c, w.c) }; }
 function somma() { var h = 1, v; if (s[i] === '+' || s[i] === '-') h = s[i++] === '-' ? -1 : 1; v = mol(prodotto(), N(h)); while (s[i] === '+' || s[i] === '-') { h = s[i++] === '-' ? -1 : 1; v = agg(v, mol(prodotto(), N(h))); } return v; }
 function prodotto() {
  var v = pezzo(), w, d; while (i < s.length && /[*\/(√\da-zλµ]/.test(s[i])) { d = s[i] === '/'; if (d || s[i] === '*') i++; w = pezzo(); if (d) { if (!ferma(w) || zero(w.c)) throw 0; v = mol(v, inv(w.c)); } else if (ferma(w)) v = mol(v, w.c); else if (ferma(v)) v = mol(w, v.c); else throw 0; } return v;
 }
 function pezzo() {
  var m, v; if (s[i] === '-') { i++; return mol(pezzo(), N(-1)); } if (s[i] === '(') { i++; v = somma(); if (s[i++] !== ')') throw 0; return v; }
  if (s[i] === '√') { i++; if (s[i] === '(') { i++; v = somma(); if (s[i++] !== ')' || !ferma(v)) throw 0; v = v.c; } else { m = /^\d+/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; v = N(C.parseQ(m[0])); } v = radice(v); if (!v) throw 0; return cost(v); }
  m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; return cost(N(C.parseQ(m[0]))); }
  var j = nomi.indexOf(s[i]); if (j < 0) throw 0; i++; v = cost(N0); v.k[j] = N1; return v;
 }
 if (!s) return null; try { var r = somma(); return i === s.length ? r : null; } catch (e) { return null; }
}
function leggi(t) { var v = leggiLin(t, []); return v ? v.c : null; }
/* "2x + y = 3" → {n: [2, 1], d: 3} (n·x = d) */
function leggiEq(t, nomi) { var p = String(t).split('='); if (p.length !== 2) return null; var a = leggiLin(p[0], nomi), b = leggiLin(p[1], nomi); try { return a && b ? { n: a.k.map(function (x, i) { return men(x, b.k[i]); }), d: men(b.c, a.c) } : null; } catch (e) { return null; } }
/* "(√2/2, −1)" → vettore; fra le coordinate va bene anche il punto e virgola */
function leggiVett(t, n) { var v = leggiFila(t, n, []); return v ? v.map(function (x) { return x.c; }) : null; }
/* "(x + 2y, y)" → espressioni di leggiLin, una per coordinata; prima della parentesi si può scrivere "A(x, y) =" */
function leggiFila(t, n, nomi) {
 var s = String(t).trim(), i, k = 0, P = [], b = ''; if (s.indexOf('=') >= 0) s = s.slice(s.lastIndexOf('=') + 1).trim(); if (s.charAt(0) === '(') { for (i = 0; i < s.length; i++) { k += s[i] === '(' ? 1 : s[i] === ')' ? -1 : 0; if (!k) break; } if (i === s.length - 1) s = s.slice(1, -1); }
 function pezzi(sep) { P = []; b = ''; k = 0; for (i = 0; i < s.length; i++) { k += s[i] === '(' ? 1 : s[i] === ')' ? -1 : 0; if (!k && s[i] === sep.charAt(0) && (sep.length < 2 || /\s/.test(s.charAt(i + 1)))) { P.push(b); b = ''; } else b += s[i]; } P.push(b); return P.length === n; }
 if (!pezzi(';') && !pezzi(', ') && !pezzi(',')) return null; var v = P.map(function (x) { return leggiLin(x, nomi); }); return v.some(function (x) { return !x; }) ? null : v;
}
function matrice(T) {
 var M = [], r = 1, i, j, x; for (i = 0; i < T.length; i++) { M.push([]); for (j = 0; j < T[i].length; j++) { x = typeof T[i][j] === 'object' ? T[i][j] : leggi(T[i][j]); if (!x) return { err: 'Riga ' + (i + 1) + ', colonna ' + (j + 1) + ': scrivi un numero, una frazione o una radice come √2/2.' }; if (x.r !== 1) { if (r !== 1 && x.r !== r) return { err: 'Usa un solo tipo di radice per volta: √' + r + ' oppure √' + x.r + '.' }; r = x.r; } M[i].push(x); } } return { M: M };
}
function M(T) { var q = matrice(T); if (q.err) throw new Error(q.err); return q.M; }
function V(v) { return v.map(function (x) { return x && x.r !== undefined ? x : x && x.n !== undefined ? N(x) : typeof x === 'string' ? leggi(x) : N(x); }); }

/* ---------------------------------------------------------------- vettori e matrici */
function sommaV(a, b) { return a.map(function (x, i) { return piu(x, b[i]); }); }
function perK(k, a) { return a.map(function (x) { return per(k, x); }); }
function dot(a, b) { return a.reduce(function (s, x, i) { return piu(s, per(x, b[i])); }, N0); }
function mv(A, v) { return A.map(function (r) { return dot(r, v); }); }
function tras(A) { return A[0].map(function (x, j) { return A.map(function (r) { return r[j]; }); }); }
function mm(A, B) { var T = tras(B); return A.map(function (r) { return T.map(function (c) { return dot(r, c); }); }); }
function col(A, j) { return A.map(function (r) { return r[j]; }); }
function unita(n) { var I = [], i, j; for (i = 0; i < n; i++) { I.push([]); for (j = 0; j < n; j++) I[i].push(i === j ? N1 : N0); } return I; }
function uguali(A, B) { return A.every(function (r, i) { return r.every(function (x, j) { return ug(x, B[i][j]); }); }); }
function nullo(v) { return v.every(zero); }
function numM(A) { return A.map(function (r) { return r.map(num); }); }
function ridotta(A, lim) {
 A = A.map(function (r) { return r.slice(); }); var m = A.length, n = A[0].length, piv = [], r = 0, c, i, p; lim = lim === undefined ? n : lim;
 for (c = 0; c < lim && r < m; c++) {
  for (i = r; i < m && zero(A[i][c]); i++); if (i === m) continue; p = A[i]; A[i] = A[r]; A[r] = p; p = inv(A[r][c]); A[r] = perK(p, A[r]);
  for (i = 0; i < m; i++) if (i !== r && !zero(A[i][c])) A[i] = sommaV(A[i], perK(opp(A[i][c]), A[r])); piv.push(c); r++;
 } return { R: A, piv: piv };
}
function rango(A) { return ridotta(A).piv.length; }
/* base del nucleo: una variabile libera alla volta vale 1 */
function nucleo(A) {
 var n = A[0].length, q = ridotta(A), B = [], j; for (j = 0; j < n; j++) if (q.piv.indexOf(j) < 0) B.push(j);
 return B.map(function (l) { var v = [], k; for (k = 0; k < n; k++) v.push(k === l ? N1 : N0); q.piv.forEach(function (p, i) { v[p] = opp(q.R[i][l]); }); return interi(v); });
}
function menoI(A) { return A.map(function (r, i) { return r.map(function (x, j) { return i === j ? men(x, N1) : x; }); }); }
function fissi(A) { return nucleo(menoI(A)); }
/* av = b → {tipo: 'nessuna' | 'unica' | 'infinite', p, base} */
function risolvi(A, b) {
 var n = A[0].length, q = ridotta(A.map(function (r, i) { return r.concat([b[i]]); }), n), p = [], i; if (q.R.some(function (r, i) { return i >= q.piv.length && !zero(r[n]); })) return { tipo: 'nessuna', p: null, base: [] };
 for (i = 0; i < n; i++) p.push(N0); q.piv.forEach(function (c, i) { p[c] = q.R[i][n]; }); var B = nucleo(A); return { tipo: B.length ? 'infinite' : 'unica', p: p, base: B };
}
/* stessa direzione e stesso verso con numeri interi, quando i rapporti sono razionali */
function interi(v) {
 var i = v.map(zero).indexOf(false), k; if (i < 0) return v.slice(); k = inv(ass(v[i])); var w = perK(k, v); if (!w.every(raz)) return v.slice();
 var q = C.primitivo(w.map(function (x) { return x.a; })).map(function (x) { return N(x); }); return segno(q[i]) === segno(v[i]) ? q : q.map(opp);
}
/* direzione nella forma più semplice: interi, prima coordinata non nulla positiva */
function pulita(v) { var i = v.map(zero).indexOf(false); if (i < 0) return v.slice(); var w = perK(inv(v[i]), v); return w.every(raz) ? C.primitivo(w.map(function (x) { return x.a; })).map(function (x) { return N(x); }) : w; }
function multipli(a, b) { var i, j; for (i = 0; i < a.length; i++) for (j = i + 1; j < a.length; j++) if (!ug(per(a[i], b[j]), per(a[j], b[i]))) return false; return true; }
function vet(a, b) { return [men(per(a[1], b[2]), per(a[2], b[1])), men(per(a[2], b[0]), per(a[0], b[2])), men(per(a[0], b[1]), per(a[1], b[0]))]; }

/* ---------------------------------------------------------------- nomi di rette e piani, con le preposizioni */
/* retta del piano n·x = k: "y = x + √2", "x = 1" */
function eqRetta(n, k) { if (zero(n[1])) return 'x = ' + scrivi(per(k, inv(n[0]))); var i = inv(n[1]); return 'y = ' + lin([opp(per(n[0], i))], ['x'], per(k, i)); }
function normale2(d) { return [opp(d[1]), d[0]]; }
/* retta per l'origine con direzione d */
function nomeRetta(d) {
 var q = pulita(d), n = q.length, i, s = q.map(function (x) { return zero(x) ? 0 : 1; }); if (s.reduce(function (a, b) { return a + b; }, 0) === 1) return 'asse ' + XYZ[s.indexOf(1)];
 if (n === 2) { i = eqRetta(normale2(q), N0); return (i === 'y = x' ? 'bisettrice ' : 'retta ') + i; } return 'retta generata da ' + vett(q);
}
/* piano per l'origine con normale m */
function eqPiano(m, k) { return lin(m, XYZ) + ' = ' + scrivi(k || N0); }
function nomePiano(m) {
 var q = pulita(m), z = q.map(zero), t; if (z[1] && z[2]) return 'piano yz'; if (z[0] && z[2]) return 'piano xz'; if (z[0] && z[1]) return 'piano xy';
 t = q.map(scrivi).join(); if (t === '1,−1,0') return 'piano x = y'; if (t === '1,0,−1') return 'piano x = z'; if (t === '0,1,−1') return 'piano y = z'; return 'piano ' + eqPiano(q);
}
var PREP = { il: ['l’', 'il ', 'la '], a: ['all’', 'al ', 'alla '], di: ['dell’', 'del ', 'della '], su: ['sull’', 'sul ', 'sulla '] };
/* con('su', 'asse x') → "sull’asse x"; con('a', 'piano xy') → "al piano xy"; con('di', 'retta y = 2x') → "della retta y = 2x" */
function con(p, nome) { return PREP[p][/^(asse|origine)/.test(nome) ? 0 : /^piano/.test(nome) ? 1 : 2] + nome; }
/* sottospazio generato da una base: "solo l’origine", "asse x", "piano xy", "tutto lo spazio" */
function sotto(B, n) { return !B.length ? 'solo l’origine' : B.length === n ? (n === 2 ? 'tutto il piano' : 'tutto lo spazio') : B.length === 1 ? con('il', nomeRetta(B[0])) : con('il', nomePiano(vet(B[0], B[1]))); }
/* scritto come insieme: {(0, 0)}, {t(1, 2)}, {t(…) + s(…)} */
function insieme(B, n) { if (!B.length) return '{' + vett(V([0, 0, 0].slice(0, n))) + '}'; return B.length === n ? 'R' + (n === 2 ? '²' : '³') : '{' + B.map(function (v, i) { return 'ts'.charAt(i) + vett(v); }).join(' + ') + '}'; }
/* base dell'immagine: le colonne con il pivot */
function immagine(A) { return ridotta(A).piv.map(function (j) { return col(A, j); }); }

/* ---------------------------------------------------------------- angoli */
/* da coseno e seno moltiplicati per ρ (q = ρ²): {g: gradi in ]−180, 180], esatto, s: "45°" o "≈ 36,9°"} */
function angolo(c, s, q) {
 var c2 = per(per(c, c), inv(q)), gr = Math.atan2(num(s), num(c)) * 180 / PI, es = raz(c2) && [0, 1, 2, 3, 4].some(function (k) { return C.eq(c2.a, C.q(k, 4)); }), a = es ? Math.round(gr) : gr; if (a === -180) a = 180;
 return { g: a, esatto: es, s: es ? Math.abs(a) + '°' : '≈ ' + dec(Math.abs(a), 1) + '°' };
}
function dec(x, k) { var s = x.toFixed(k); if (s.indexOf('.') > 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); return meno(s === '-0' ? '0' : s).replace('.', ','); }
function verso(a) { return Math.abs(a.g) === 180 ? '' : a.g > 0 ? ' in senso antiorario' : ' in senso orario'; }

/* ---------------------------------------------------------------- che trasformazione è */
function scalare(A) { return A.every(function (r, i) { return r.every(function (x, j) { return i === j ? ug(x, A[0][0]) : zero(x); }); }); }
function diagonale(A) { return A.every(function (r, i) { return r.every(function (x, j) { return i === j || zero(x); }); }); }
function simmetrica(A) { return uguali(A, tras(A)); }
function det3(F) { return F[0][0] * (F[1][1] * F[2][2] - F[1][2] * F[2][1]) - F[0][1] * (F[1][0] * F[2][2] - F[1][2] * F[2][0]) + F[0][2] * (F[1][0] * F[2][1] - F[1][1] * F[2][0]); }
function detF(F) { return F.length === 2 ? F[0][0] * F[1][1] - F[0][1] * F[1][0] : det3(F); }
function volte(k) { return ug(k, N1) ? '' : segno(k) > 0 ? ' seguita da una dilatazione di fattore ' + scrivi(k) : ', poi tutto moltiplicato per ' + scrivi(k); }
function riconosci(A) {
 var n = A.length, rg = rango(A), spazio = n === 2 ? 'il piano' : 'lo spazio', fx = fissi(A), k = A[0][0], D = ['x', 'y', 'z'];
 function R(tipo, nome, perche, altro) { var o = altro || {}; o.tipo = tipo; o.nome = nome; o.perche = perche; return o; }
 if (!rg) return R('nulla', 'trasformazione nulla', 'ogni punto va nell’origine');
 if (uguali(A, unita(n))) return R('identita', 'identità', 'ogni punto resta dov’è');
 if (scalare(A)) return ug(k, N(-1)) ? R('simmetria', 'simmetria rispetto all’origine', 'v va in −v' + (n === 2 ? ': è anche la rotazione di 180°' : '')) : segno(k) > 0 ? R('omotetia', 'omotetia di fattore ' + scrivi(k), 'ogni v diventa ' + fattore(k) + 'v: la direzione resta, la distanza dall’origine si moltiplica per ' + scrivi(k)) : R('omotetia', 'simmetria rispetto all’origine e omotetia di fattore ' + scrivi(opp(k)), 'ogni v diventa ' + scrivi(k) + 'v');
 if (n === 2) {
  var a = A[0][0], b = A[0][1], c = A[1][0], d = A[1][1], q = piu(per(a, a), per(c, c)), ro = radiceIn(q, comuneM(A)), T, u, w;
  if (ug(a, d) && ug(b, opp(c))) { T = angolo(a, c, q); return R('rotazione', 'rotazione di ' + T.s + verso(T) + (ug(q, N1) ? '' : ' e omotetia di fattore ' + (ro ? scrivi(ro) : '≈ ' + dec(Math.sqrt(num(q)), 2))), 'e₁ ed e₂ girano tutti e due di ' + T.s + verso(T) + (ug(q, N1) ? ' e restano lunghi 1' : ''), { angolo: T, ro: ro }); }
  if (ug(a, opp(d)) && ug(b, c) && ro) { u = nucleo([[men(a, ro), b], [c, men(d, ro)]])[0]; return R('riflessione', 'riflessione rispetto ' + con('a', nomeRetta(u)) + (ug(q, N1) ? '' : ' e omotetia di fattore ' + scrivi(ro)), (ug(q, N1) ? 'i punti ' + con('di', nomeRetta(u)) + ' restano fermi, ' : 'sulla stessa retta i punti si moltiplicano per ' + scrivi(ro) + ', ') + 'nella direzione perpendicolare si cambia segno', { asse: u }); }
  if (rg === 1) {
   u = zero(a) && zero(c) ? col(A, 1) : col(A, 0); w = zero(a) && zero(b) ? A[1] : A[0]; var ker = nucleo(A)[0], F = piu(q, piu(per(b, b), per(d, d))), g = mv(A, w); T = angolo(dot(w, g), men(per(w[0], g[1]), per(w[1], g[0])), per(dot(g, g), dot(w, w))); // la rotazione porta w (sull'asse della proiezione) in aw
   if (simmetrica(A)) return R('proiezione', 'proiezione ortogonale ' + con('su', nomeRetta(u)) + volte(piu(a, d)), 'ogni punto va ' + con('su', nomeRetta(u)) + ' lungo la perpendicolare', { asse: u });
   if (ug(F, N1) && T.esatto) return R('proiezione', 'proiezione ortogonale ' + con('su', nomeRetta(w)) + ' seguita dalla rotazione di ' + Math.abs(T.g) + '°' + verso(T), 'prima i punti vanno ' + con('su', nomeRetta(w)) + ', poi questa retta gira ' + con('su', nomeRetta(u)), { asse: u, prima: w, angolo: T });
   return R('schiaccia', 'schiaccia il piano ' + con('su', nomeRetta(u)), 'le colonne stanno tutte e due ' + con('su', nomeRetta(u)) + ': i punti di ogni retta parallela ' + con('a', nomeRetta(ker)) + ' finiscono insieme', { asse: u });
  }
  if (diagonale(A)) {
   if (ug(d, N1) && segno(a) > 0) return R('dilatazione', 'dilatazione orizzontale di fattore ' + scrivi(a), 'cambia solo la x: diventa ' + lin([a], ['x'])); if (ug(a, N1) && segno(d) > 0) return R('dilatazione', 'dilatazione verticale di fattore ' + scrivi(d), 'cambia solo la y: diventa ' + lin([d], ['y']));
   return R('dilatazione', 'moltiplica x per ' + scrivi(a) + ' e y per ' + scrivi(d), 'gli assi restano al loro posto, ognuno con il suo fattore');
  }
  if (fx.length === 1 && ug(piu(a, d), N(2))) return R('scorrimento', 'scorrimento lungo ' + con('il', nomeRetta(fx[0])), 'i punti ' + con('di', nomeRetta(fx[0])) + ' restano fermi, gli altri scorrono parallelamente');
  return R('altra', 'nessun nome particolare', 'le due colonne non sono sulla stessa retta: il piano si deforma ma non si schiaccia');
 }
 var S = mm(tras(A), A), tr = piu(piu(A[0][0], A[1][1]), A[2][2]), im = immagine(A), nomeIm = rg === 1 ? nomeRetta(im[0]) : rg === 2 ? nomePiano(vet(im[0], im[1])) : '', perm = A.every(function (r) { return r.filter(zero).length === 2 && r.some(function (x) { return ug(x, N1); }); }) && rg === 3 ? 'le coordinate si scambiano di posto: (x, y, z) ↦ ' + formula(A) : '';
 if (uguali(S, unita(3))) {
  if (fx.length === 2) return R('riflessione', 'riflessione rispetto ' + con('a', nomePiano(vet(fx[0], fx[1]))), 'i punti del piano restano fermi, nella direzione perpendicolare si cambia segno', { piano: fx });
  var dir = fx.length === 1, as = dir ? pulita(fx[0]) : pulita(nucleo(A.map(function (r, i) { return r.map(function (x, j) { return i === j ? piu(x, N1) : x; }); }))[0]), cs = per(dir ? men(tr, N1) : piu(tr, N1), N(C.q(1, 2))), gr = giroIn(A, as, cs, dir);
  var intorno = 'rotazione di ' + gr.s + ' intorno ' + con('a', nomeRetta(as)), da = nomeRetta(as).indexOf('asse') === 0 && Math.abs(gr.g) !== 180 ? versoAssi(as, gr.g) : '';
  if (dir) return R('rotazione', intorno, (da ? 'si gira ' + da + '; ' : '') + (perm || con('il', nomeRetta(as)) + ' resta ferm' + (/^asse/.test(nomeRetta(as)) ? 'o' : 'a') + ', le distanze non cambiano'), { asse: as, angolo: gr });
  return R('rotoriflessione', intorno + ' e riflessione rispetto al piano perpendicolare', (da ? 'si gira ' + da + '; ' : '') + 'le distanze non cambiano, resta ferma solo l’origine', { asse: as, angolo: gr });
 }
 if (rg < 3 && simmetrica(A)) { k = per(tr, N(C.q(1, rg))); if (uguali(mm(A, A), A.map(function (r) { return perK(k, r); }))) return R('proiezione', 'proiezione ortogonale ' + con('su', nomeIm) + volte(k), 'ogni punto va ' + con('su', nomeIm) + ' lungo la perpendicolare'); }
 if (rg < 3) return R('schiaccia', 'schiaccia lo spazio ' + con('su', nomeIm), 'le colonne stanno tutte ' + con('su', nomeIm));
 if (diagonale(A)) return R('dilatazione', 'moltiplica ' + D.map(function (x, i) { return x + ' per ' + scrivi(A[i][i]); }).join(', '), 'gli assi restano al loro posto, ognuno con il suo fattore');
 return R('altra', 'nessun nome particolare', 'le tre colonne non stanno su un piano: ' + spazio + ' si deforma ma non si schiaccia');
}
function comuneM(A) { return A.reduce(function (r, x) { return x.reduce(function (s, y) { return y.r === 1 ? s : y.r; }, r); }, 1); }
/* angolo di una matrice che conserva le distanze attorno all'asse d: positivo se, visto dalla punta di d, gira in senso antiorario */
function giroIn(A, d, cs, dir) {
 var F = numM(A), D = d.map(num), l = Math.hypot(D[0], D[1], D[2]), e = Math.abs(D[2]) < 0.9 * l ? [-D[1], D[0], 0] : [D[2], 0, -D[0]], m = F.map(function (r) { return r[0] * e[0] + r[1] * e[1] + r[2] * e[2]; }), w = [e[1] * m[2] - e[2] * m[1], e[2] * m[0] - e[0] * m[2], e[0] * m[1] - e[1] * m[0]], s = (w[0] * D[0] + w[1] * D[1] + w[2] * D[2]) >= 0 ? 1 : -1;
 var c2 = per(cs, cs), es = raz(c2) && [0, 1, 2, 3, 4].some(function (k) { return C.eq(c2.a, C.q(k, 4)); }), gr = Math.acos(Math.max(-1, Math.min(1, num(cs)))) * 180 / PI, a = (es ? Math.round(gr) : gr) * s; if (a === -180) a = 180; return { g: a, esatto: es, s: es ? Math.abs(a) + '°' : '≈ ' + dec(Math.abs(a), 1) + '°' };
}
function versoAssi(as, gr) { var i = as.map(zero).indexOf(false), p = XYZ[(i + 1) % 3], q = XYZ[(i + 2) % 3]; return gr > 0 ? 'da ' + p + ' verso ' + q : 'da ' + q + ' verso ' + p; }

/* ---------------------------------------------------------------- immagini di figure */
/* retta P + tv → {tipo: 'punto' | 'retta', P, v, s: "retta y = x + √2" (nel piano) o "retta (…) + t(…)"} */
function immagineRetta(A, P, v) {
 var p = mv(A, P), d = mv(A, v); if (nullo(d)) return { tipo: 'punto', P: p, v: d, s: 'punto ' + vett(p) };
 if (p.length === 2) { var m = pulita(normale2(d)), k = dot(m, p), nm = zero(k) ? nomeRetta(d) : ''; return { tipo: 'retta', P: p, v: d, n: m, k: k, eq: eqRetta(m, k), s: /^asse/.test(nm) ? nm : 'retta ' + eqRetta(m, k) }; }
 return { tipo: 'retta', P: p, v: d, s: nullo(p) ? nomeRetta(d) : 'retta ' + vett(p) + ' + t' + vett(interi(d)) };
}
/* piano z = 0, cioè le combinazioni delle prime due colonne */
function immaginePiano(A) { var B = immagine(tras([col(A, 0), col(A, 1)])); return { base: B, tipo: ['punto', 'retta', 'piano'][B.length], s: !B.length ? 'solo l’origine' : B.length === 1 ? con('il', nomeRetta(B[0])) : con('il', nomePiano(vet(B[0], B[1]))) + (/^piano x[yz]$|^piano yz$/.test(nomePiano(vet(B[0], B[1]))) ? ' (' + eqPiano(pulita(vet(B[0], B[1]))) + ')' : '') }; }
/* valori singolari (radici degli autovalori di AᵀA), dal più grande: solo per scrivere i semiassi approssimati */
function semiassi(F) {
 var n = F.length, S = [], i, j, k, it, p, q; for (i = 0; i < n; i++) { S.push([]); for (j = 0; j < n; j++) { var s = 0; for (k = 0; k < n; k++) s += F[k][i] * F[k][j]; S[i].push(s); } }
 for (it = 0; it < 60; it++) for (p = 0; p < n; p++) for (q = p + 1; q < n; q++) { if (Math.abs(S[p][q]) < 1e-15) continue; var t = 0.5 * Math.atan2(2 * S[p][q], S[q][q] - S[p][p]), c = Math.cos(t), e = Math.sin(t); for (k = 0; k < n; k++) { var x = S[k][p], y = S[k][q]; S[k][p] = c * x - e * y; S[k][q] = e * x + c * y; } for (k = 0; k < n; k++) { x = S[p][k]; y = S[q][k]; S[p][k] = c * x - e * y; S[q][k] = e * x + c * y; } }
 return S.map(function (r, i) { return Math.sqrt(Math.max(0, r[i])); }).sort(function (a, b) { return b - a; });
}
/* cerchio x² + y² = 1 (n = 2) o sfera x² + y² + z² = 1 (n = 3) */
function immagineTonda(A) {
 var n = A.length, rg = rango(A), S = mm(A, tras(A)), F = numM(A), s = semiassi(F), q, ro, im = immagine(A), que = n === 2 ? 'x² + y² = ' : 'x² + y² + z² = ';
 if (!rg) return { tipo: 'punto', s: 'punto ' + vett(V([0, 0, 0].slice(0, n))) };
 if (rg === 1) {
  var d = im[0], tot = A.reduce(function (t, r) { return piu(t, dot(r, r)); }, N0); ro = radiceIn(per(tot, inv(dot(d, d))), comuneM(A)); if (ro) { var e = perK(ro, d); if (segno(e[e.map(zero).indexOf(false)]) < 0) e = e.map(opp); return { tipo: 'segmento', estremi: [e.map(opp), e], s: 'segmento da ' + vett(e.map(opp)) + ' a ' + vett(e) }; }
  var z = d.map(num), l = s[0] / Math.sqrt(z.reduce(function (t, x) { return t + x * x; }, 0)); return { tipo: 'segmento', estremi: null, s: 'segmento ' + con('su', nomeRetta(d)) + ' lungo ≈ ' + dec(2 * s[0], 2) + ', con l’origine al centro', punta: z.map(function (x) { return x * l; }) };
 }
 if (rg === n && scalare(S)) { q = S[0][0]; ro = radiceIn(q, 1); return { tipo: n === 2 ? 'cerchio' : 'sfera', ro2: q, ro: ro, s: ug(q, N1) ? (n === 2 ? 'il cerchio stesso: ' : 'la sfera stessa: ') + que + '1' : (n === 2 ? 'cerchio ' : 'sfera ') + que + scrivi(q) + (ro ? ', raggio ' + scrivi(ro) : '') }; }
 if (rg === n) { var es = diagonale(A) ? A.map(function (r, i) { return ass(r[i]); }) : null, te = es ? es.map(scrivi) : s.map(bello); return { tipo: n === 2 ? 'ellisse' : 'ellissoide', s: (n === 2 ? 'ellisse' : 'ellissoide') + ' con semiassi ' + te.slice(0, -1).join(', ') + ' e ' + te[te.length - 1] + (es ? (n === 2 ? ' lungo x e y' : ' lungo x, y e z') : ''), semiassi: s }; }
 var np = nomePiano(vet(im[0], im[1])), tondo = Math.abs(s[0] - s[1]) < 1e-9; return { tipo: tondo ? 'disco' : 'ellisse piena', s: (tondo ? 'disco di raggio ' + bello(s[0]) : 'ellisse piena con semiassi ' + bello(s[0]) + ' e ' + bello(s[1])) + ' nel ' + np, semiassi: s };
}
/* un numero che è quasi certamente p, p√2 o p√3 scritto bene, se no con due decimali (di più se è così piccolo che sembrerebbe 0) */
function bello(x) { var r = [1, 2, 3, 5, 6], i, d, y; for (i = 0; i < r.length; i++) for (d = 1; d <= 4; d++) { y = x * d / Math.sqrt(r[i]); if (Math.abs(y - Math.round(y)) < 1e-9 && Math.round(y) > 0) return scrivi(N(0, C.q(Math.round(y), d), r[i])); } for (i = 2; i < 6 && !+x.toFixed(i); i++); return '≈ ' + dec(x, i); }

/* ---------------------------------------------------------------- il percorso dall'identità ad a (numeri in virgola: serve solo al disegno) */
function idF(n) { return n === 2 ? [[1, 0], [0, 1]] : [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; }
function mvF(F, v) { return F.map(function (r) { return r.reduce(function (s, x, j) { return s + x * v[j]; }, 0); }); }
function mmF(A, B) { return A.map(function (r) { return B[0].map(function (x, j) { return r.reduce(function (s, y, k) { return s + y * B[k][j]; }, 0); }); }); }
function trF(A) { return A[0].map(function (x, j) { return A.map(function (r) { return r[j]; }); }); }
function mista(A, B, f) { return A.map(function (r, i) { return r.map(function (x, j) { return x + (B[i][j] - x) * f; }); }); }
function invF(F) {
 var d = detF(F); if (F.length === 2) return [[F[1][1] / d, -F[0][1] / d], [-F[1][0] / d, F[0][0] / d]];
 return trF(F.map(function (r, i) { return r.map(function (x, j) { var a = (i + 1) % 3, b = (i + 2) % 3, c = (j + 1) % 3, e = (j + 2) % 3; return (F[a][c] * F[b][e] - F[a][e] * F[b][c]) / d; }); }));
}
/* rotazione di angolo a (nello spazio: attorno all'asse u) */
function giro(n, a, u) {
 var c = Math.cos(a), s = Math.sin(a); if (n === 2) return [[c, -s], [s, c]]; var x = u[0], y = u[1], z = u[2], k = 1 - c;
 return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
}
/* angolo e asse di una rotazione */
function assiGiro(R) {
 if (R.length === 2) return { a: Math.atan2(R[1][0], R[0][0]), u: null }; var a = Math.acos(Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2))), u = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]], l = Math.hypot(u[0], u[1], u[2]);
 if (l < 1e-6) { if (a < 1) return { a: 0, u: [0, 0, 1] }; var B = [0, 1, 2].map(function (j) { return [0, 1, 2].map(function (i) { return R[i][j] + (i === j ? 1 : 0); }); }).sort(function (p, q) { return Math.hypot(q[0], q[1], q[2]) - Math.hypot(p[0], p[1], p[2]); }); u = B[0]; l = Math.hypot(u[0], u[1], u[2]); }
 return { a: a, u: u.map(function (x) { return x / l; }) };
}
/* F = R·P con R rotazione e P simmetrica positiva (solo se det > 0): media fra una matrice e l'inversa trasposta, finché non cambia più */
function polare(F) { var R = F, k, S; for (k = 0; k < 80; k++) { S = mista(R, trF(invF(R)), 0.5); var d = 0; S.forEach(function (r, i) { r.forEach(function (x, j) { d = Math.max(d, Math.abs(x - R[i][j])); }); }); R = S; if (d < 1e-14) break; } return { R: R, P: mmF(trF(R), F) }; }
/* gira = la matrice è (un multiplo di) una rotazione, oppure non ha punti fermi oltre all'origine e conserva il verso */
function percorso(F) {
 var n = F.length, I = idF(n), d = detF(F), S = mmF(trF(F), F), q = S[0][0], conf = d > 1e-9 && S.every(function (r, i) { return r.every(function (x, j) { return Math.abs(x - (i === j ? q : 0)) < 1e-9 * (1 + q); }); }), gira = conf || d > 1e-9 && Math.abs(detF(F.map(function (r, i) { return r.map(function (x, j) { return x - (i === j ? 1 : 0); }); }))) > 1e-9, f1;
 if (gira) { var W = polare(F), G = assiGiro(W.R); if (Math.abs(G.a) < 1e-9) gira = false; f1 = function (f) { return f >= 1 ? F : f <= 0 ? I : mmF(giro(n, G.a * f, G.u), mista(I, W.P, f)); }; }
 if (!gira) f1 = function (f) { return f >= 1 ? F : f <= 0 ? I : mista(I, F, f); };
 f1.gira = gira; return f1;
}
/* prima una trasformazione, poi l'altra: metà del tempo ciascuna (per far vedere una composizione) */
function inDueTempi(F1, F2) { var a = percorso(F1), b = percorso(F2), T = mmF(F2, F1), f1 = function (f) { return f >= 1 ? T : f <= 0.5 ? a(2 * f) : mmF(b(2 * f - 1), F1); }; f1.gira = a.gira || b.gira; return f1; }

/* ---------------------------------------------------------------- figure da trasformare */
var COLONNE = ['#ff9a3c', '#4ad2ff', '#c79bff'];
/* lettera F nel primo quadrante: si vede subito se è girata, specchiata o schiacciata */
var EFFE = [[0.25, 0.25], [0.65, 0.25], [0.65, 1.05], [1.25, 1.05], [1.25, 1.42], [0.65, 1.42], [0.65, 1.87], [1.5, 1.87], [1.5, 2.25], [0.25, 2.25]];
function tondo(n) { var P = [], i; for (i = 0; i < n; i++) P.push([Math.cos(2 * PI * i / n), Math.sin(2 * PI * i / n)]); return P; }
function colF(F, j) { return F.map(function (r) { return r[j]; }); }
/* oggetti per AlgPiano della figura "che" trasformata con F: griglia, quadrato, effe, cerchio, retta (y = 1) */
function piano2(F, che, o) {
 o = o || {}; var c = o.c || '#ffd24a', tr = o.tr, a = colF(F, 0), b = colF(F, 1), l = Math.hypot(a[0], a[1]);
 function T(P) { return P.map(function (p) { return mvF(F, p); }); }
 if (che === 'griglia') return [{ t: 'griglia', u: a.map(function (x) { return x * (o.q || 1); }), w: b.map(function (x) { return x * (o.q || 1); }), c: o.c || '#7fb2ff', alfa: o.alfa || 0.42, sp: o.sp || 1.3, lim: o.lim || 10 }];
 if (che === 'quadrato') return [{ t: 'poligono', v: T([[0, 0], [1, 0], [1, 1], [0, 1]]), c: c, alfa: tr ? 0 : o.alfa === undefined ? 0.28 : o.alfa, tr: tr, s: o.s }];
 if (che === 'effe') return [{ t: 'linea', v: T(EFFE), chiusa: true, c: c, riempi: tr ? undefined : 0.34, tr: tr, sp: tr ? 1.8 : 2.4, s: o.s }];
 if (che === 'cerchio') return [{ t: 'linea', v: T(tondo(96)), chiusa: true, c: c, riempi: tr ? undefined : 0.16, tr: tr, sp: tr ? 1.8 : 3, s: o.s }];
 if (che === 'retta') return l < 1e-9 ? [{ t: 'punto', p: b, c: c, r: 7.5, s: o.s, forte: true }] : [{ t: 'retta', p: b, v: a, c: c, tr: tr, sp: tr ? 1.8 : 3.4, s: o.s }].concat(tr ? [] : [-3, -2, -1, 0, 1, 2, 3].map(function (t) { return { t: 'punto', p: mvF(F, [t, 1]), c: c, r: 4.5 }; }));
 return [];
}
/* oggetti per AlgSpazio: cubo, sfera, piano (z = 0, il quadrato [−3, 3]²) */
function spazio3(F, che, o) {
 o = o || {}; var c = o.c || '#ffd24a', tr = o.tr, E = [colF(F, 0), colF(F, 1), colF(F, 2)];
 function T(p) { return mvF(F, p); }
 if (che === 'cubo') {
  var S = [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return T([k & 1, k >> 1 & 1, k >> 2 & 1]); }), L = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  return (tr ? [] : [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]].map(function (f) { return { t: 'poligono', v: f.map(function (k) { return S[k]; }), c: c, alfa: 0.17, bordo: false }; })).concat(L.map(function (e) { return { t: 'segmento', a: S[e[0]], b: S[e[1]], c: c, sp: tr ? 1.4 : 2, sottile: true, tr: tr ? 8 : false, alfa: tr ? 0.7 : 0.95 }; }));
 }
 if (che === 'sfera') return tr ? [[0, 1], [0, 2], [1, 2]].map(function (k) { return { t: 'linea', v: tondo(48).map(function (p) { return T([0, 1, 2].map(function (i) { return i === k[0] ? p[0] : i === k[1] ? p[1] : 0; })); }), chiusa: true, c: c, sottile: true, sp: 1.2, alfa: 0.6 }; }) : [{ t: 'ellissoide', m: F, c: c, s: o.s }];
 if (che === 'piano') return [{ t: 'telo', u: E[0], w: E[1], lim: o.lim || 3, c: c, alfa: o.alfa || (tr ? 0.1 : 0.32), tr: tr, s: o.s }];
 return [];
}

g.AlgMappe = {
 N: N, V: V, M: M, leggi: leggi, leggiLin: leggiLin, leggiEq: leggiEq, leggiVett: leggiVett, leggiFila: leggiFila, matrice: matrice, scrivi: scrivi, scriviH: scriviH, vett: vett, vettH: vettH, fattore: fattore, lin: lin, formula: formula, dec: dec,
 piu: piu, men: men, per: per, inv: inv, opp: opp, zero: zero, ug: ug, raz: raz, num: num, segno: segno, ass: ass, radice: radice, sommaV: sommaV, perK: perK, dot: dot, mv: mv, mm: mm, tras: tras, col: col, unita: unita, uguali: uguali, nullo: nullo, numM: numM, multipli: multipli, vet: vet, interi: interi, pulita: pulita,
 ridotta: ridotta, rango: rango, nucleo: nucleo, fissi: fissi, menoI: menoI, risolvi: risolvi, immagine: immagine, sotto: sotto, insieme: insieme, nomeRetta: nomeRetta, nomePiano: nomePiano, eqRetta: eqRetta, eqPiano: eqPiano, normale2: normale2, con: con,
 riconosci: riconosci, immagineRetta: immagineRetta, immagineTonda: immagineTonda, immaginePiano: immaginePiano, semiassi: semiassi, percorso: percorso, inDueTempi: inDueTempi, giro: giro, polare: polare, idF: idF, mvF: mvF, mmF: mmF, detF: detF, colF: colF,
 piano2: piano2, spazio3: spazio3, EFFE: EFFE, COLONNE: COLONNE, tondo: tondo };
if (typeof module !== 'undefined') module.exports = g.AlgMappe;
})(typeof window !== 'undefined' ? window : globalThis);
