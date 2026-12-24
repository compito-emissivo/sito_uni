/* Algebra lineare · nucleo di calcolo ESATTO, comune a tutti i blocchi della materia.
 * Numeri razionali con BigInt (niente virgola mobile: un rango o uno zero non possono uscire sbagliati per arrotondamento).
 * Contenuto: razionali (Q), radicali sqrt(q) semplificati, vettori, matrici (forma a scalini ridotta, rango, sistemi, nucleo),
 * geometria di R³ (rette, piani, posizioni reciproche, distanze, angoli, proiezioni), lettura delle risposte scritte dall'utente.
 * Convenzioni degli appunti (sett. 3–4): retta D = w + λv (v direttore ≠ 0), piano π: ax + by + cz = d con normale (a,b,c),
 * angolo tra rette/piani con valore assoluto (in [0, π/2]), retta–piano con arcsin.
 * API: window.AlgCore (e module.exports in Node). Test: tests/core_algebra_test.js. */
(function (g) {
'use strict';
var Z = BigInt(0), U = BigInt(1);

/* ---------- razionali ---------- */
function bgcd(a, b) { if (a < Z) a = -a; if (b < Z) b = -b; while (b) { var t = a % b; a = b; b = t; } return a; }
function q(n, d) {
 n = BigInt(n); d = d === undefined ? U : BigInt(d);
 if (d === Z) throw new Error('divisione per zero');
 if (d < Z) { n = -n; d = -d; }
 var k = bgcd(n, d); if (k > U) { n /= k; d /= k; }
 return { n: n, d: d };
}
function Q(x) { // accetta Q, intero, BigInt o stringa
 if (x && typeof x === 'object' && 'n' in x) return x;
 if (typeof x === 'string') { var r = parseQ(x); if (!r) throw new Error('numero non valido: ' + x); return r; }
 if (typeof x === 'number') { if (!Number.isInteger(x)) throw new Error('usare frazioni, non decimali: ' + x); return q(x); }
 return q(x);
}
var ZERO = q(0), ONE = q(1);
function add(a, b) { a = Q(a); b = Q(b); return q(a.n * b.d + b.n * a.d, a.d * b.d); }
function sub(a, b) { a = Q(a); b = Q(b); return q(a.n * b.d - b.n * a.d, a.d * b.d); }
function mul(a, b) { a = Q(a); b = Q(b); return q(a.n * b.n, a.d * b.d); }
function div(a, b) { a = Q(a); b = Q(b); if (b.n === Z) throw new Error('divisione per zero'); return q(a.n * b.d, a.d * b.n); }
function neg(a) { a = Q(a); return { n: -a.n, d: a.d }; }
function isZ(a) { return Q(a).n === Z; }
function eq(a, b) { a = Q(a); b = Q(b); return a.n === b.n && a.d === b.d; }
function cmp(a, b) { var s = sub(a, b).n; return s > Z ? 1 : s < Z ? -1 : 0; }
function sgn(a) { a = Q(a); return a.n > Z ? 1 : a.n < Z ? -1 : 0; }
function abs(a) { a = Q(a); return a.n < Z ? neg(a) : a; }
function toNum(a) { a = Q(a); return Number(a.n) / Number(a.d); }
function str(a) { a = Q(a); return a.d === U ? a.n.toString() : a.n.toString() + '/' + a.d.toString(); }
/* "3", "-3/4", "1.25", "−2" (meno tipografico), "+5" → Q; altrimenti null */
function parseQ(s) {
 s = String(s).replace(/\s+/g, '').replace(/[−–]/g, '-').replace(',', '.');
 var m = /^([+-]?)(\d+)(?:\.(\d+))?(?:\/([+-]?)(\d+)(?:\.(\d+))?)?$/.exec(s);
 if (!m) return null;
 function dec(intp, frac) { frac = frac || ''; return q(BigInt(intp + frac), BigInt('1' + '0'.repeat(frac.length))); }
 var num = dec(m[2], m[3]); if (m[1] === '-') num = neg(num);
 if (m[5] === undefined) return num;
 var den = dec(m[5], m[6]); if (m[4] === '-') den = neg(den);
 if (isZ(den)) return null;
 return div(num, den);
}

/* ---------- radicali: sqrt(r) = c·√k con k intero senza quadrati ---------- */
function isqrt(n) { if (n < Z) throw new Error('radice di negativo'); if (n < BigInt(2)) return n; var x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + U) * (x + U) <= n) x++; return x; }
function radiceIntera(n) { // parte intera di √n (Newton)
 if (n < BigInt(2)) return n; var x = BigInt(1) << BigInt((n.toString(2).length + 1) >> 1), y; for (;;) { y = (x + n / x) >> U; if (y >= x) return x; x = y; }
}
/* n = s² · k con k senza quadrati; restituisce [s, k]. Si provano i fattori fino a 20011: oltre 8·10¹² può restare in k il quadrato di un primo più
 * grande (la forma è giusta, solo meno ridotta), ma i quadrati perfetti si riconoscono sempre e numeri enormi non bloccano la pagina */
function quadratoLibero(n) {
 var s = U, k = U, p = BigInt(2), m = n, MAX = BigInt(20011);
 while (p * p <= m && p <= MAX) { var e = 0; while (m % p === Z) { m /= p; e++; } if (e) { s *= p ** BigInt(e >> 1); if (e & 1) k *= p; } p += p === BigInt(2) ? U : BigInt(2); }
 var r = radiceIntera(m); if (m > U && r * r === m) return [s * r, k];
 return [s, k * m];
}
function sqrtQ(r) { // r ≥ 0 razionale → {c: Q, k: BigInt} con sqrt(r) = c·√k
 r = Q(r); if (r.n < Z) throw new Error('radice di negativo'); if (r.n === Z) return { c: ZERO, k: U };
 // sqrt(n/d) = sqrt(n·d)/d
 var sk = quadratoLibero(r.n * r.d);
 return { c: q(sk[0], r.d), k: sk[1] };
}
function strSqrt(r) { // forma leggibile: "3", "√2", "2√3/3", "√46"
 var s = sqrtQ(r); if (isZ(s.c)) return '0'; if (s.k === U) return str(s.c);
 var c = s.c, num = c.n === U ? '' : c.n.toString();
 return num + '√' + s.k.toString() + (c.d === U ? '' : '/' + c.d.toString());
}

/* ---------- vettori ---------- */
function V(arr) { return arr.map(Q); }
function vadd(a, b) { return a.map(function (x, i) { return add(x, b[i]); }); }
function vsub(a, b) { return a.map(function (x, i) { return sub(x, b[i]); }); }
function vscale(k, a) { return a.map(function (x) { return mul(k, x); }); }
function dot(a, b) { var s = ZERO; for (var i = 0; i < a.length; i++) s = add(s, mul(a[i], b[i])); return s; }
function norm2(a) { return dot(a, a); }
function cross(a, b) { return [sub(mul(a[1], b[2]), mul(a[2], b[1])), sub(mul(a[2], b[0]), mul(a[0], b[2])), sub(mul(a[0], b[1]), mul(a[1], b[0]))]; }
function isNull(a) { return a.every(isZ); }
function veq(a, b) { return a.length === b.length && a.every(function (x, i) { return eq(x, b[i]); }); }
function proporzionali(a, b) { // a = λb oppure b = λa (il nullo è proporzionale a tutto)
 if (isNull(a) || isNull(b)) return true;
 for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) if (!eq(mul(a[i], b[j]), mul(a[j], b[i]))) return false;
 return true;
}
function vstr(a) { return '(' + a.map(str).join(', ') + ')'; }
/* direzione "pulita": multiplo intero primitivo con primo elemento non nullo positivo (solo per mostrare) */
function primitivo(a) {
 if (isNull(a)) return a.slice();
 var L = a.reduce(function (l, x) { var d = Q(x).d; return l / bgcd(l, d) * d; }, U);
 var ints = a.map(function (x) { return x.n * (L / x.d); }), G = ints.reduce(function (g0, x) { return bgcd(g0, x); }, Z);
 var first = ints.filter(function (x) { return x !== Z; })[0], s = first < Z ? -U : U;
 return ints.map(function (x) { return q(x * s / G); });
}
function proj(v, w) { // proiezione di v sulla retta generata da w ≠ 0
 if (isNull(w)) throw new Error('proiezione su vettore nullo');
 return vscale(div(dot(v, w), norm2(w)), w);
}

/* ---------- matrici ---------- */
function M(rows) { return rows.map(V); }
function clone(A) { return A.map(function (r) { return r.slice(); }); }
/* forma a scalini ridotta (Gauss–Jordan). Restituisce {R, pivots (indici di colonna), rank, passi} */
function rref(A0, nColsPivot) {
 var A = clone(A0), m = A.length, n = m ? A[0].length : 0, piv = [], r = 0, passi = [];
 var lim = nColsPivot === undefined ? n : nColsPivot;
 for (var c = 0; c < lim && r < m; c++) {
  var p = -1; for (var i = r; i < m; i++) if (!isZ(A[i][c])) { p = i; break; }
  if (p < 0) continue;
  if (p !== r) { var t = A[p]; A[p] = A[r]; A[r] = t; passi.push({ op: 'scambia', i: r, j: p }); }
  var pv = A[r][c];
  if (!eq(pv, ONE)) { A[r] = A[r].map(function (x) { return div(x, pv); }); passi.push({ op: 'scala', i: r, k: div(ONE, pv) }); }
  for (i = 0; i < m; i++) if (i !== r && !isZ(A[i][c])) {
   var f = A[i][c]; A[i] = A[i].map(function (x, j) { return sub(x, mul(f, A[r][j])); }); passi.push({ op: 'somma', i: i, j: r, k: neg(f) });
  }
  piv.push(c); r++;
 }
 return { R: A, pivots: piv, rank: piv.length, passi: passi };
}
function rank(A) { return rref(A).rank; }
function matvec(A, x) { return A.map(function (r) { return dot(r, x); }); }
function matmul(A, B) { return A.map(function (r) { return B[0].map(function (_, j) { return dot(r, B.map(function (b) { return b[j]; })); }); }); }
function trasposta(A) { return A[0].map(function (_, j) { return A.map(function (r) { return r[j]; }); }); }
/* base del nucleo di A (soluzioni di Ax = 0): un vettore per ogni variabile libera */
function nucleo(A) {
 var n = A[0].length, R = rref(A), libere = [];
 for (var j = 0; j < n; j++) if (R.pivots.indexOf(j) < 0) libere.push(j);
 return libere.map(function (fj) {
  var x = []; for (var j = 0; j < n; j++) x.push(ZERO);
  x[fj] = ONE;
  R.pivots.forEach(function (pc, i) { x[pc] = neg(R.R[i][fj]); });
  return x;
 });
}
/* Ax = b: {tipo: 'nessuna'|'unica'|'infinite', x0 (particolare), base (del nucleo), rankA, rankAb} */
function risolvi(A, b) {
 var n = A[0].length, Ab = A.map(function (r, i) { return r.concat([Q(b[i])]); });
 var R = rref(Ab, n), RAb = rref(Ab), rA = R.rank, rAb = RAb.rank;
 if (rAb > rA) return { tipo: 'nessuna', rankA: rA, rankAb: rAb };
 var x0 = []; for (var j = 0; j < n; j++) x0.push(ZERO);
 R.pivots.forEach(function (pc, i) { x0[pc] = R.R[i][n]; });
 var base = nucleo(A);
 return { tipo: base.length ? 'infinite' : 'unica', x0: x0, base: base, rankA: rA, rankAb: rAb };
}
/* stesso sottospazio generato? (insiemi di vettori di uguale lunghezza) */
function stessoSpan(A, B) {
 if (!A.length || !B.length) return rank(A.length ? A : [[ZERO]]) === 0 && rank(B.length ? B : [[ZERO]]) === 0;
 var ra = rank(A), rb = rank(B); return ra === rb && rank(A.concat(B)) === ra;
}

/* ---------- geometria di R³ ----------
 * retta: {P: punto, v: direttore ≠ 0}   piano: {n: normale ≠ 0, d}  (n·X = d) */
function retta(P, v) { P = V(P); v = V(v); if (isNull(v)) throw new Error('direttore nullo'); return { P: P, v: v }; }
function piano(n, d) { n = V(n); if (isNull(n)) throw new Error('normale nulla'); return { n: n, d: Q(d) }; }
function rettaPerPunti(P, R) { P = V(P); R = V(R); return retta(P, vsub(R, P)); }
function pianoPerPuntoNormale(P, n) { P = V(P); n = V(n); return piano(n, dot(n, P)); }
function pianoParam(P, u, w) { // P + λu + μw, u e w non proporzionali
 u = V(u); w = V(w); if (proporzionali(u, w)) throw new Error('direzioni proporzionali: non è un piano');
 return pianoPerPuntoNormale(P, cross(u, w));
}
function pianoPerTrePunti(A, B, C) { A = V(A); return pianoParam(A, vsub(V(B), A), vsub(V(C), A)); }
function suRetta(X, r) { return proporzionali(vsub(V(X), r.P), r.v); }
function suPiano(X, p) { return eq(dot(p.n, V(X)), p.d); }
/* retta come intersezione di due piani (equazioni cartesiane) → parametrica; null se i piani non si tagliano in una retta */
function rettaDaPiani(p1, p2) {
 var v = cross(p1.n, p2.n); if (isNull(v)) return null;
 var s = risolvi([p1.n, p2.n], [p1.d, p2.d]); // ha soluzione: normali indipendenti
 return { P: s.x0, v: primitivo(v) };
}
/* equazioni cartesiane di una retta: due piani indipendenti che la contengono (normali = base dell'ortogonale di v) */
function cartesianeRetta(r) {
 var N = nucleo([r.v]); // due vettori ortogonali a v
 return N.map(function (n) { n = primitivo(n); return piano(n, dot(n, r.P)); });
}
/* piano: forma cartesiana "pulita" (coefficienti interi primitivi, primo non nullo positivo) */
function normalizzaPiano(p) {
 var L = p.n.concat([p.d]).reduce(function (l, x) { return l / bgcd(l, x.d) * x.d; }, U);
 var ints = p.n.concat([p.d]).map(function (x) { return x.n * (L / x.d); }), G = ints.reduce(function (g0, x) { return bgcd(g0, x); }, Z);
 var first = ints.slice(0, 3).filter(function (x) { return x !== Z; })[0], s = first < Z ? -U : U;
 var c = ints.map(function (x) { return q(x * s / G); });
 return { n: c.slice(0, 3), d: c[3] };
}
function stessoPiano(p1, p2) { var a = normalizzaPiano(p1), b = normalizzaPiano(p2); return veq(a.n, b.n) && eq(a.d, b.d); }
function stessaRetta(r1, r2) { return proporzionali(r1.v, r2.v) && suRetta(r2.P, r1); }

/* posizione di due rette: coincidenti | parallele | incidenti (con punto) | sghembe */
function posizioneRette(r1, r2) {
 if (proporzionali(r1.v, r2.v)) return { tipo: suRetta(r2.P, r1) ? 'coincidenti' : 'parallele' };
 // P1 + λv1 = P2 + μv2
 var A = [0, 1, 2].map(function (i) { return [r1.v[i], neg(r2.v[i])]; }), b = vsub(r2.P, r1.P);
 var s = risolvi(A, b);
 if (s.tipo === 'nessuna') return { tipo: 'sghembe' };
 return { tipo: 'incidenti', punto: vadd(r1.P, vscale(s.x0[0], r1.v)), lambda: s.x0[0], mu: s.x0[1] };
}
/* retta e piano: contenuta | parallela | incidente (con punto) */
function posizioneRettaPiano(r, p) {
 var nv = dot(p.n, r.v);
 if (isZ(nv)) return { tipo: suPiano(r.P, p) ? 'contenuta' : 'parallela' };
 var lam = div(sub(p.d, dot(p.n, r.P)), nv);
 return { tipo: 'incidente', punto: vadd(r.P, vscale(lam, r.v)), lambda: lam };
}
/* due piani: coincidenti | paralleli | incidenti (con retta) */
function posizionePiani(p1, p2) {
 if (proporzionali(p1.n, p2.n)) return { tipo: stessoPiano(p1, p2) ? 'coincidenti' : 'paralleli' };
 return { tipo: 'incidenti', retta: rettaDaPiani(p1, p2) };
}
/* proiezioni ortogonali di un punto */
function proiettaSuRetta(X, r) { X = V(X); return vadd(r.P, proj(vsub(X, r.P), r.v)); }
function proiettaSuPiano(X, p) { X = V(X); var t = div(sub(p.d, dot(p.n, X)), norm2(p.n)); return vadd(X, vscale(t, p.n)); }
/* distanze al quadrato (esatte); per mostrarle: strSqrt(...) */
function dist2(A, B) { return norm2(vsub(V(A), V(B))); }
function dist2PuntoRetta(X, r) { return dist2(X, proiettaSuRetta(X, r)); }
function dist2PuntoPiano(X, p) { var s = sub(dot(p.n, V(X)), p.d); return div(mul(s, s), norm2(p.n)); }
function dist2Rette(r1, r2) {
 var pos = posizioneRette(r1, r2);
 if (pos.tipo === 'coincidenti' || pos.tipo === 'incidenti') return ZERO;
 if (pos.tipo === 'parallele') return dist2PuntoRetta(r2.P, r1);
 var n = cross(r1.v, r2.v), s = dot(vsub(r2.P, r1.P), n);
 return div(mul(s, s), norm2(n));
}
/* punti di minima distanza tra due rette non parallele (per le sghembe: estremi della perpendicolare comune) */
function perpendicolareComune(r1, r2) {
 // (P1 + λv1 − P2 − μv2)·v1 = 0, ·v2 = 0
 var a = norm2(r1.v), b = dot(r1.v, r2.v), c = norm2(r2.v), w = vsub(r1.P, r2.P);
 var s = risolvi([[a, neg(b)], [b, neg(c)]], [neg(dot(w, r1.v)), neg(dot(w, r2.v))]);
 if (s.tipo !== 'unica') return null;
 return [vadd(r1.P, vscale(s.x0[0], r1.v)), vadd(r2.P, vscale(s.x0[1], r2.v))];
}
/* angoli: coseno² esatto (o seno² per retta–piano) e gradi numerici */
function cos2(a, b) { var p = dot(a, b); return div(mul(p, p), mul(norm2(a), norm2(b))); }
function gradi(rad) { return rad * 180 / Math.PI; }
function angoloVettori(a, b) { // con segno: in [0°, 180°]
 if (isNull(a) || isNull(b)) throw new Error('angolo con vettore nullo');
 var c = toNum(dot(a, b)) / Math.sqrt(toNum(norm2(a)) * toNum(norm2(b)));
 return { cos2: cos2(a, b), segno: sgn(dot(a, b)), gradi: gradi(Math.acos(Math.max(-1, Math.min(1, c)))) };
}
function angoloRette(v1, v2) { var c2 = cos2(v1, v2); return { cos2: c2, gradi: gradi(Math.acos(Math.min(1, Math.sqrt(toNum(c2))))) }; }
function angoloPiani(n1, n2) { return angoloRette(n1, n2); }
function angoloRettaPiano(v, n) { var s2 = cos2(v, n); return { sin2: s2, gradi: gradi(Math.asin(Math.min(1, Math.sqrt(toNum(s2))))) }; }
/* coseno esatto in forma leggibile, con segno: "1/2", "−√2/2", "√6/3" */
function strCos(a, b) { var s = sgn(dot(a, b)); return (s < 0 ? '−' : '') + strSqrt(cos2(a, b)); }
/* angoli "notevoli": 0, 30, 45, 60, 90, 120, 135, 150, 180 riconosciuti in modo esatto dal coseno² e dal segno */
function angoloNotevole(c2, segno) {
 var T = [['1/4', 60], ['1/2', 45], ['3/4', 30], ['1', 0]], i;
 if (isZ(c2)) return 90;
 for (i = 0; i < T.length; i++) if (eq(c2, T[i][0])) return segno < 0 ? 180 - T[i][1] : T[i][1];
 return null;
}

/* ---------- lettura delle risposte scritte ----------
 * vettore: "(1, -2, 3/4)" o "1 -2 3/4" (spazi come separatore, anche misti alle virgole) o "5/9(2,2,1)" (multiplo scalare davanti alla parentesi) */
function parseVettore(s, n) {
 s = String(s).trim().replace(/[−–]/g, '-');
 var k = ONE, m = /^([+-]?[\d./]+)\s*\*?\s*\((.*)\)$/.exec(s);
 if (m) { k = parseQ(m[1]); if (!k) return null; s = m[2]; }
 s = s.replace(/^[([{]|[)\]}]$/g, '');
 // separatori: virgola, punto e virgola o spazi, anche misti; un segno staccato dal numero ("1 - 2 3") si attacca al numero dopo
 s = s.replace(/\s*\/\s*/g, '/').replace(/(^|[\s,;])([+-])\s+(?=[\d.])/g, '$1$2');
 var parts = s.split(/[\s,;]+/).filter(Boolean);
 var out = parts.map(parseQ);
 if (out.some(function (x) { return !x; })) return null;
 if (n && out.length !== n) return null;
 return out.map(function (x) { return mul(k, x); });
}
/* piano scritto come "2x - y + 3z = 4" (anche "= 0" o termine noto a sinistra) → piano o null */
function parsePiano(s) {
 s = String(s).replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/·|\*/g, '');
 // coefficienti tra parentesi, come li scrive il sito: (3/2)x, −(5/4)z, +(−1/2)y
 s = s.replace(/([+-]?)\((-?)([\d.,]+(?:\/\d+)?)\)/g, function (t, a, m, x, i) { var primo = !i || s.charAt(i - 1) === '='; if (!a && !primo) return '?'; return ((a === '-') !== (m === '-') ? '-' : primo ? '' : '+') + x; });
 var lati = s.split('='); if (lati.length !== 2) return null;
 function lato(t) {
  if (!t || /[+-]([+-]|$)/.test(t)) return null; var c = { x: ZERO, y: ZERO, z: ZERO, k: ZERO };
  var toks = t.replace(/-/g, '+-').split('+').filter(function (x) { return x !== ''; });
  for (var i = 0; i < toks.length; i++) {
   var m = /^(-?)([\d.,/]*)([xyz]?)(?:\/(\d+))?$/.exec(toks[i]); if (!m || (!m[2] && !m[3]) || m[4] && !m[3]) return null; // anche 3x/2
   var val = m[2] ? parseQ(m[2]) : ONE; if (!val || m[4] && !+m[4]) return null; if (m[4]) val = div(val, Q(m[4])); if (m[1]) val = neg(val);
   c[m[3] || 'k'] = add(c[m[3] || 'k'], val);
  }
  return c;
 }
 var L = lato(lati[0]), R = lato(lati[1]); if (!L || !R) return null;
 var n = [sub(L.x, R.x), sub(L.y, R.y), sub(L.z, R.z)]; if (isNull(n)) return null;
 return piano(n, sub(R.k, L.k));
}
/* numero con radicali scritto dall'utente: "3", "3/2", "√2", "2√3", "2√3/3", "√(2/9)", "sqrt(8)", "20/√29", "-√2"
 * → {s: segno (−1, 0, 1), sq: quadrato del valore (razionale)} oppure null. Due risposte sono uguali se hanno stesso segno e quadrato. */
function parseRadicale(s) {
 s = String(s).replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/sqrt/gi, '√').replace(/,/g, '.');
 var sg = 1; if (s[0] === '-') { sg = -1; s = s.slice(1); } else if (s[0] === '+') s = s.slice(1);
 function termine(t) { // a, √r, a√r, √(r), a·√r → quadrato
  var m = /^(\d+(?:\.\d+)?)?(?:\*|·)?(?:√(\d+(?:\.\d+)?|\(\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?\)))?$/.exec(t);
  if (!m || (!m[1] && !m[2])) return null;
  var a = m[1] ? parseQ(m[1]) : ONE, r = m[2] ? parseQ(m[2].replace(/[()]/g, '')) : ONE; if (!a || !r) return null;
  return mul(mul(a, a), r);
 }
 // separa numeratore e denominatore sulla prima barra fuori dalle parentesi (il radicando senza parentesi è un intero)
 var lv = 0, cut = -1, i;
 for (i = 0; i < s.length; i++) { if (s[i] === '(') lv++; else if (s[i] === ')') lv--; else if (s[i] === '/' && lv === 0) { cut = i; break; } }
 var num = termine(cut >= 0 ? s.slice(0, cut) : s), den = cut >= 0 ? termine(s.slice(cut + 1)) : ONE;
 if (!num || !den || isZ(den)) return null;
 var sq = div(num, den);
 return { s: isZ(sq) ? 0 : sg, sq: sq };
}
function strPiano(p) {
 p = normalizzaPiano(p); var s = '', nomi = ['x', 'y', 'z'];
 p.n.forEach(function (c, i) {
  if (isZ(c)) return; var a = abs(c), seg = sgn(c) < 0 ? (s ? ' − ' : '−') : (s ? ' + ' : '');
  s += seg + (eq(a, ONE) ? '' : str(a)) + nomi[i];
 });
 return s + ' = ' + str(p.d).replace('-', '−');
}

var C = {
 q: q, Q: Q, ZERO: ZERO, ONE: ONE, add: add, sub: sub, mul: mul, div: div, neg: neg, isZ: isZ, eq: eq, cmp: cmp, sgn: sgn, abs: abs, toNum: toNum, str: str, parseQ: parseQ,
 isqrt: isqrt, sqrtQ: sqrtQ, strSqrt: strSqrt,
 V: V, vadd: vadd, vsub: vsub, vscale: vscale, dot: dot, norm2: norm2, cross: cross, isNull: isNull, veq: veq, proporzionali: proporzionali, vstr: vstr, primitivo: primitivo, proj: proj,
 M: M, rref: rref, rank: rank, matvec: matvec, matmul: matmul, trasposta: trasposta, nucleo: nucleo, risolvi: risolvi, stessoSpan: stessoSpan,
 retta: retta, piano: piano, rettaPerPunti: rettaPerPunti, pianoPerPuntoNormale: pianoPerPuntoNormale, pianoParam: pianoParam, pianoPerTrePunti: pianoPerTrePunti,
 suRetta: suRetta, suPiano: suPiano, rettaDaPiani: rettaDaPiani, cartesianeRetta: cartesianeRetta, normalizzaPiano: normalizzaPiano, stessoPiano: stessoPiano, stessaRetta: stessaRetta,
 posizioneRette: posizioneRette, posizioneRettaPiano: posizioneRettaPiano, posizionePiani: posizionePiani,
 proiettaSuRetta: proiettaSuRetta, proiettaSuPiano: proiettaSuPiano, dist2: dist2, dist2PuntoRetta: dist2PuntoRetta, dist2PuntoPiano: dist2PuntoPiano, dist2Rette: dist2Rette, perpendicolareComune: perpendicolareComune,
 cos2: cos2, angoloVettori: angoloVettori, angoloRette: angoloRette, angoloPiani: angoloPiani, angoloRettaPiano: angoloRettaPiano, strCos: strCos, angoloNotevole: angoloNotevole,
 parseVettore: parseVettore, parsePiano: parsePiano, parseRadicale: parseRadicale, strPiano: strPiano
};
g.AlgCore = C;
if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
