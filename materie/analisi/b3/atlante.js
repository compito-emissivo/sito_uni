/* Analisi · Blocco 3 · Laboratori sui limiti di successioni (lezioni 16–21).
 * (1) striscia: la striscia [L − ε, L + ε] e il più piccolo n₀ da cui la successione non esce più; come una successione arriva al limite;
 * (2) gara: gara degli infiniti in scala logaritmica: chi vince, da quale n in poi;
 * (3) palestra: limiti con numeri sempre nuovi (raccogliere chi comanda, rapporto, radici n-esime) e tabella di una successione scritta dallo studente.
 * Ogni termine è scritto come c·e^(A·n² + B·n·log n + C·n + D·log n), ord = [A, B, C, D]: il primo numero diverso da 0 decide chi vince.
 * n! ha ord [0, 1, −1, 1/2] (Stirling). I test ricontrollano i risultati sommando i logaritmi veri, senza Stirling. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var C = g.AnCalc || (typeof require !== 'undefined' ? require('../core/calc.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('../core/grafico.js') : null);
var COL = R.COL, h = U.h, INF = Infinity, L10 = Math.LN10, f3 = function (x) { return N.fmt(x, 3); }, f4 = function (x) { return N.fmt(x, 4); }, f5 = function (x) { return N.fmt(x, 5); };
var AP = '⁰¹²³⁴⁵⁶⁷⁸⁹'; function ap(k) { return String(k).split('').map(function (c) { return AP[+c]; }).join(''); }
function pot(k) { return k === 1 ? 'n' : 'n' + ap(k); }
function seg(k) { return k % 2 ? -1 : 1; }
function mcd(a, b) { return b ? mcd(b, a % b) : Math.abs(a); }
function fraz(p, q) { if (q < 0) { p = -p; q = -q; } var m = mcd(p, q) || 1; p /= m; q /= m; return (p < 0 ? '−' : '') + Math.abs(p) + (q === 1 ? '' : '/' + q); }

/* ================= 1 · la striscia ================= */
/* L: limite (null = non esiste); come: '+' da sopra, '−' da sotto, 'x' da tutte e due le parti; mono: 1 / −1 / 0 definitivamente crescente, decrescente, no; lim: limitata */
var SUC = [
 { id: 'inv', s: '1/n', f: function (n) { return 1 / n; }, L: 0, come: '+', mono: -1, lim: true, vista: [0, 40, -0.5, 1.2] },
 { id: 'nn1', s: 'n/(n + 1)', f: function (n) { return n / (n + 1); }, L: 1, come: '−', mono: 1, lim: true, vista: [0, 40, 0.3, 1.5] },
 { id: 'alt', s: '(−1)^n·3/n', f: function (n) { return seg(n) * 3 / n; }, L: 0, come: 'x', mono: 0, lim: true, vista: [0, 60, -2, 2] },
 { id: 'pen', s: '(2 + (−1)^n)/n', f: function (n) { return (2 + seg(n)) / n; }, L: 0, come: '+', mono: 0, lim: true, vista: [0, 50, -0.5, 1.6] },
 { id: 'sen', s: '2 + (sen n)/n', f: function (n) { return 2 + Math.sin(n) / n; }, L: 2, come: 'x', mono: 0, lim: true, vista: [0, 60, 1.6, 2.6] },
 { id: 'rad', s: '1/√n', f: function (n) { return 1 / Math.sqrt(n); }, L: 0, come: '+', mono: -1, lim: true, vista: [0, 120, -0.3, 1.1] },
 { id: 'e', s: '(1 + 1/n)^n', f: function (n) { return Math.pow(1 + 1 / n, n); }, L: Math.E, Lt: 'e', come: '−', mono: 1, lim: true, vista: [0, 60, 1.9, 3.2] },
 { id: 'rnn', s: 'ⁿ√n', f: function (n) { return Math.pow(n, 1 / n); }, L: 1, come: '+', mono: -1, lim: true, vista: [0, 120, 0.7, 1.6] },
 { id: 'osc', s: '(−1)^n', f: seg, L: null, mono: 0, lim: true, vista: [0, 30, -2, 2] },
 { id: 'osn', s: '(−1)^n·n/(n + 1)', f: function (n) { return seg(n) * n / (n + 1); }, L: null, mono: 0, lim: true, vista: [0, 40, -1.8, 1.8] },
 { id: 'par', s: 'n²/10 − n', f: function (n) { return n * n / 10 - n; }, L: INF, mono: 1, lim: false, vista: [0, 40, -10, 90] },
 { id: 'tel', s: 'n + 4(−1)^n', f: function (n) { return n + 4 * seg(n); }, L: INF, mono: 0, lim: false, vista: [0, 40, -5, 45] },
 { id: 'sal', s: 'n se n è pari, 0 se n è dispari', f: function (n) { return n % 2 ? 0 : n; }, L: null, mono: 0, lim: false, vista: [0, 40, -4, 40] }
];
var NMAX = 40000;
/* ultimo n (≥ 1) che non rispetta la condizione, cercato fino a NMAX; il più piccolo n₀ è il successivo */
function ultimoFuori(f, L, e) { for (var n = NMAX; n >= 1; n--) { var y = f(n); if (L === INF ? y < e : Math.abs(y - L) > e * (1 + 1e-12)) return n; } return 0; }
function nZero(f, L, e) { return ultimoFuori(f, L, e) + 1; }
function genN0() {
 var k = U.rnd(1, 9), m = U.pick([10, 20, 25, 50, 100]), a = U.rnd(-4, 6), t = U.rnd(0, 4), L = 0, s, f, n0, D;
 if (t === 0) { s = a + ' + ' + k + '/n'; L = a; f = function (n) { return a + k / n; }; n0 = k * m; D = [m, k * m + k, k * m - k, 2 * k * m, m + k]; }
 else if (t === 1) { k = U.rnd(1, 3); var r = U.pick([5, 10, 20]); m = r * r; s = k * k + '/n²'; f = function (n) { return k * k / n / n; }; n0 = k * r; D = [m, k * k * m, k * k * r, r, k * r + 1]; }
 else if (t === 2) { k = U.rnd(1, 3); m = U.pick([5, 10, 20]); s = k + '/√n'; f = function (n) { return k / Math.sqrt(n); }; n0 = k * k * m * m; D = [k * m, m * m, k * m * m, 2 * k * m, k * k * m]; }
 else if (t === 3) { s = '(n + ' + k + ')/n'; L = 1; f = function (n) { return (n + k) / n; }; n0 = k * m; D = [m, k * m - k, k + m, k * m + 1, 2 * k * m]; }
 else { k = U.rnd(2, 9); s = 'n/(n + ' + k + ')'; L = 1; f = function (n) { return n / (n + k); }; n0 = k * m - k; D = [k * m, m, m - k, k * m - 1, k * m + k]; }
 var o = U.opzioni(String(n0), U.mescola(D.filter(function (x) { return x > 0; })).map(String));
 return { tipo: 'sn0', tool: 'sn0', s: s, f: f, L: L, eps: 1 / m, n0: n0, opz: o.opz, ok: o.ok, testo: 'a_n = ' + s.replace('-', '−') + ' → ' + String(L).replace('-', '−') + '. Con ε = 1/' + m + ', qual è il più piccolo n₀ tale che |a_n − L| ≤ ε per ogni n ≥ n₀?', sol: 'La distanza dal limite decresce: si risolve |a_n − L| ≤ 1/' + m + ' rispetto a n e viene n ≥ ' + n0 + '.' };
}
var COME = { '+': function (L) { return 'tende a ' + L + '⁺'; }, '−': function (L) { return 'tende a ' + L + '⁻'; }, 'x': function (L) { return 'tende a ' + L + ', ma né ' + L + '⁺ né ' + L + '⁻'; } };
function genCome() {
 var a = U.rnd(1, 5), k = U.rnd(1, 9), t = U.rnd(0, 7), c = 'no', L = a, s, f, sol;
 if (t === 0) { s = a + ' + ' + k + '/n²'; f = function (n) { return a + k / n / n; }; c = '+'; sol = 'Il termine aggiunto è positivo e va a 0.'; }
 else if (t === 1) { s = '(' + a + 'n − ' + k + ')/n'; f = function (n) { return a - k / n; }; c = '−'; sol = 'È ' + a + ' − ' + k + '/n: sempre sotto ' + a + '.'; }
 else if (t === 2) { s = a + ' + (−1)^n·' + k + '/n'; f = function (n) { return a + seg(n) * k / n; }; c = 'x'; sol = 'Sta sopra per n pari e sotto per n dispari, ma la distanza va a 0.'; }
 else if (t === 3) { s = '(−1)^n·(' + a + ' + ' + k + '/n)'; f = function (n) { return seg(n) * (a + k / n); }; sol = 'I pari vanno a ' + a + ', i dispari a −' + a + '.'; }
 else if (t === 4) { s = a + ' + (' + (k + 1) + ' + (−1)^n)/n'; f = function (n) { return a + (k + 1 + seg(n)) / n; }; c = '+'; sol = (k + 1) + ' + (−1)^n è sempre positivo: arriva da sopra, anche se non è decrescente.'; }
 else if (t === 5) { s = a + '·n/(n + ' + k + ')'; f = function (n) { return a * n / (n + k); }; c = '−'; sol = 'n/(n + ' + k + ') < 1 e tende a 1.'; }
 else if (t === 6) { s = a + ' + sen(nπ/2)'; f = function (n) { return a + [0, 1, 0, -1][n % 4]; }; sol = 'Il seno vale 0, 1, 0, −1, 0, … e non smette di oscillare.'; }
 else { s = a + ' + (cos(nπ))/√n'; f = function (n) { return a + seg(n) / Math.sqrt(n); }; c = 'x'; sol = 'cos(nπ) = (−1)^n: alterna sopra e sotto, con distanza 1/√n → 0.'; }
 var T = ['+', '−', 'x'].map(function (z) { return COME[z](L); }).concat(['non ha limite']), o = U.opzioni(c === 'no' ? 'non ha limite' : COME[c](L), T);
 return { tipo: 'scom', tool: 'scom', s: s, f: f, L: c === 'no' ? null : L, come: c, opz: o.opz, ok: o.ok, testo: 'a_n = ' + s + '. Allora a_n:', sol: sol };
}
var CLASSI = ['ha limite finito', 'tende a +∞', 'è limitata ma non ha limite', 'non è limitata e non ha limite'];
function genClasse() {
 var k = U.rnd(2, 9), t = U.rnd(0, 9), Z = [
  ['(−1)^n·' + k + 'n/(n + 1)', function (n) { return seg(n) * k * n / (n + 1); }, 2, 'I pari vanno a ' + k + ', i dispari a −' + k + '.'], ['(−1)^n·√n', function (n) { return seg(n) * Math.sqrt(n); }, 3, 'I pari vanno a +∞, i dispari a −∞.'],
  ['n(' + k + ' + (−1)^n)', function (n) { return n * (k + seg(n)); }, 1, 'È ≥ ' + (k - 1) + 'n → +∞: confronto a due.'], ['n(1 + (−1)^n)', function (n) { return n * (1 + seg(n)); }, 3, 'Vale 2n per i pari e 0 per i dispari.'],
  ['(' + k + 'n + (−1)^n)/n', function (n) { return k + seg(n) / n; }, 0, '= ' + k + ' + (−1)^n/n → ' + k + '.'], ['n^{(−1)^n}', function (n) { return Math.pow(n, seg(n)); }, 3, 'Vale n per i pari e 1/n per i dispari.'],
  [k + ' + cos(nπ)', function (n) { return k + seg(n); }, 2, 'Vale ' + (k + 1) + ' e ' + (k - 1) + ' alternati.'], ['n − ' + k + '·sen n', function (n) { return n - k * Math.sin(n); }, 1, 'È ≥ n − ' + k + ' → +∞.'],
  ['(' + k + '/10)^n', function (n) { return Math.pow(k / 10, n); }, 0, 'a^n con 0 < a < 1 tende a 0.'], ['(−1)^n·' + k + '/n²', function (n) { return seg(n) * k / n / n; }, 0, 'Carabinieri: sta tra −' + k + '/n² e ' + k + '/n².']][t], o = U.opzioni(CLASSI[Z[2]], CLASSI);
 return { tipo: 'scla', tool: 'scla', s: Z[0], f: Z[1], cl: Z[2], opz: o.opz, ok: o.ok, testo: 'Per n ≥ 1, la successione a_n = ' + Z[0] + ':', sol: Z[3] };
}

/* ================= 2 · la gara ================= */
/* log(n!) per n intero (somma esatta fino a 200000, tenuta in memoria) e per x reale (interpolazione tra gli interi) */
var LF = [0]; function lnf(n) { n = Math.round(n); for (var i = LF.length; i <= n; i++) LF.push(LF[i - 1] + Math.log(i)); return LF[n]; }
function lnfx(x) { var a = Math.floor(x), t = x - a; return lnf(a) * (1 - t) + lnf(a + 1) * t; }
function tPot(b) { return { s: pot(b), v: [0, 0, 0, b], ln: function (x) { return b * Math.log(x); } }; }
function tEsp(a, t) { return { s: (t || String(a)) + '^n', v: [0, 0, Math.log(a), 0], ln: function (x) { return x * Math.log(a); } }; }
var RADN = { s: '√n', v: [0, 0, 0, 0.5], ln: function (x) { return Math.log(x) / 2; } }, FATT = { s: 'n!', v: [0, 1, -1, 0.5], ln: lnfx }, NN = { s: 'n^n', v: [0, 1, 0, 0], ln: function (x) { return x * Math.log(x); } }, DQ = { s: '2^{n²}', v: [Math.LN2, 0, 0, 0], ln: function (x) { return x * x * Math.LN2; } }, F2 = { s: '(2n)!', v: [0, 2, 2 * Math.LN2 - 2, 0.5], ln: function (x) { return lnfx(2 * x); } };
var GARA = [RADN, tPot(1), tPot(2), tPot(5), tPot(10), tEsp(1.1, '(1,1)'), tEsp(2), tEsp(3), tEsp(10), FATT, NN, F2, DQ];
/* segno di "a contro b": 1 se a/b → +∞, −1 se a/b → 0, 0 se hanno lo stesso ordine */
function contro(v, w) { for (var i = 0; i < 4; i++) { var d = v[i] - w[i]; if (Math.abs(d) > 1e-9) return d > 0 ? 1 : -1; } return 0; }
/* il più piccolo n₀ ≥ 1 tale che a_n > b_n per ogni n ≥ n₀ (a vince) */
function sorpasso(a, b, M) { M = M || 5000; for (var n = M; n >= 1; n--) if (a.ln(n) <= b.ln(n) + 1e-9) return n + 1; return 1; }
function perche(a, b) {
 var p = [a.s, b.s], t = function (z) { return z === 'n!' ? 'f' : z === 'n^n' ? 'nn' : z === '2^{n²}' ? 'q' : z === '(2n)!' ? 'f2' : z.indexOf('^n') > 0 ? 'e' : 'p'; }, k = t(a.s) + t(b.s);
 if (k === 'pp') return 'Due potenze: conta l\'esponente più grande.'; if (k === 'ee') return 'Due esponenziali: ' + p[0] + '/' + p[1] + ' è una potenza n-esima con base maggiore di 1.'; if (k === 'ep') return 'Criterio della radice su ' + p[0] + '/' + p[1] + ': ⁿ√n → 1, resta la base, che è maggiore di 1.';
 return 'Criterio del rapporto su ' + p[0] + '/' + p[1] + ': il rapporto tra un termine e il precedente ' + (k === 'nnf' ? 'tende a e > 1.' : 'va a +∞.');
}
function due() { var a, b; do { a = U.pick(GARA); b = U.pick(GARA); } while (a === b); return contro(a.v, b.v) > 0 ? [a, b] : [b, a]; }
function genChi() {
 var d = due(), inv = Math.random() < 0.5, t = U.rnd(0, 2), c = U.rnd(2, 9), A = inv ? d[1] : d[0], B = inv ? d[0] : d[1], s, r;
 if (t === 0) { s = c + '·' + A.s + '/' + B.s; r = inv ? '0' : '+∞'; } else if (t === 1) { s = A.s + ' − ' + c + '·' + B.s; r = inv ? '−∞' : '+∞'; } else { s = '(' + A.s + ' + ' + c + '·' + B.s + ')/' + B.s; r = inv ? String(c) : '+∞'; }
 var o = U.opzioni(r, U.mescola(t === 2 ? ['0', '1', String(c), '+∞', String(c + 1)] : ['0', '+∞', '−∞', '1', String(c)]));
 return { tipo: 'gchi', tool: 'gchi', A: A, B: B, c: c, forma: t, r: r, opz: o.opz, ok: o.ok, testo: 'Quanto vale il limite di ' + s + ' ?', sol: 'Vince ' + d[0].s + '. ' + perche(d[0], d[1]) + (t === 1 ? ' Nella differenza si raccoglie chi comanda.' : '') };
}
function genOrd() {
 var S = U.mescola(GARA).slice(0, 4).sort(function (a, b) { return contro(a.v, b.v); }), nomi = S.map(function (z) { return z.s; }), sc = function (i, j) { var z = nomi.slice(), t = z[i]; z[i] = z[j]; z[j] = t; return z.join(', '); }, o = U.opzioni(nomi.join(', '), U.mescola([sc(0, 1), sc(1, 2), sc(2, 3), sc(0, 2), sc(1, 3)]));
 return { tipo: 'gord', tool: 'gord', S: S, opz: o.opz, ok: o.ok, testo: 'Metti in ordine dal più lento al più veloce:', sol: S.slice(1).map(function (z, i) { return z.s + ' batte ' + S[i].s; }).join('; ') + '.' };
}
function genSor() {
 var c = U.pick([[tEsp(2), tPot(U.rnd(2, 10))], [tEsp(3), tPot(U.rnd(3, 12))], [FATT, tEsp(U.rnd(2, 12))], [tEsp(1.1, '(1,1)'), tPot(U.rnd(1, 5))], [tEsp(1.5, '(1,5)'), tPot(U.rnd(2, 6))], [DQ, tEsp(U.pick([10, 100, 1000]))]]), n = sorpasso(c[0], c[1]), o = U.opzioni(String(n), U.mescola([Math.round(n / 2), n * 2, Math.round(n * 1.4) + 2, Math.max(1, Math.round(n * 0.7) - 1), n * 3]).map(String));
 return { tipo: 'gsor', tool: 'gsor', A: c[0], B: c[1], n0: n, opz: o.opz, ok: o.ok, testo: c[0].s + ' supera definitivamente ' + c[1].s + '. Da quale n in poi (il più piccolo)? Prova a stimarlo.', sol: 'Controllando i valori: per n = ' + (n - 1) + ' non è ancora più grande, da n = ' + n + ' in poi sì. Prima del sorpasso il più lento può essere molto avanti: nei limiti conta solo "definitivamente".' };
}

/* ================= 3 · palestra ================= */
function termine(c, T) { return (Math.abs(c) === 1 ? '' : Math.abs(c) + (/^[\d(]/.test(T.s) ? '·' : '')) + T.s; }
function somma(P) { return P.map(function (z, i) { return (i ? (z.c < 0 ? ' − ' : ' + ') : z.c < 0 ? '−' : '') + termine(z.c, z.T); }).join(''); }
/* valore di Σ c·T diviso il termine T0, per n intero */
function rel(P, T0, n) { return P.reduce(function (s, z) { return s + z.c * Math.exp(z.T.ln(n) - T0.ln(n)); }, 0); }
function capo(P) { return P.reduce(function (a, b) { return contro(b.T.v, a.T.v) > 0 ? b : a; }); }
function limQ(A, B) { var a = capo(A), b = capo(B), k = contro(a.T.v, b.T.v); return k < 0 ? '0' : k > 0 ? (a.c * b.c > 0 ? '+∞' : '−∞') : fraz(a.c, b.c); }
function genRacc() {
 var P = U.pick([[tPot(1), tPot(2), tPot(3), tPot(4), RADN], [tEsp(2), tEsp(3), tEsp(5), tPot(3), tPot(7)], [FATT, NN, tEsp(4), tEsp(7), tPot(9)]]), cc = function () { return U.pick([1, 2, 3, 4, 5, -1, -2, -3]); };
 function lato(t) { var a = t || U.pick(P), b; do { b = U.pick(P); } while (b === a || t && contro(b.v, t.v) > 0); var L = [{ c: cc(), T: a }, { c: cc(), T: b }]; return Math.random() < 0.5 ? L : L.reverse(); }
 var T = Math.random() < 0.6 ? P.slice().sort(function (a, b) { return contro(a.v, b.v); })[U.rnd(1, P.length - 1)] : null, A = lato(T), B = lato(T), r = limQ(A, B), a = capo(A), b = capo(B), altra = function (L, z) { return L[0] === z ? L[1] : L[0]; }, D = [fraz(a.c, b.c), fraz(altra(A, a).c, altra(B, b).c), fraz(A[0].c + A[1].c, (B[0].c + B[1].c) || 1), '0', '+∞', '−∞', '1'];
 var o = U.opzioni(r, U.mescola(D));
 return { tipo: 'prac', tool: 'prac', A: A, B: B, r: r, opz: o.opz, ok: o.ok, testo: 'Calcola lim (' + somma(A) + ')/(' + somma(B) + ').', sol: 'Sopra comanda ' + a.T.s + ', sotto ' + b.T.s + '. Raccolti, le parentesi tendono a ' + fraz(a.c, 1) + ' e ' + fraz(b.c, 1) + (contro(a.T.v, b.T.v) ? ', e resta ' + a.T.s + '/' + b.T.s + ' → ' + (contro(a.T.v, b.T.v) > 0 ? '+∞' : '0') + '.' : '.') };
}
/* successioni da rapporto: ln(n) = log a_n, rap = limite esatto di a_{n+1}/a_n scritto e numerico */
function genRapp() {
 var a = U.rnd(2, 9), b = U.rnd(2, 9), k = U.rnd(1, 6), t = U.rnd(0, 5), s, ln, q, qt, lim; if (a === b) b = a + 1;
 if (t === 0) { s = pot(k) + '·' + a + '^n/' + b + '^n'; ln = function (n) { return k * Math.log(n) + n * Math.log(a / b); }; q = a / b; qt = fraz(a, b); }
 else if (t === 1) { s = a + '^n·n!/n^n'; ln = function (n) { return n * Math.log(a) + lnf(n) - n * Math.log(n); }; q = a / Math.E; qt = a + '/e'; }
 else if (t === 2) { s = '(2n)!/((n!)²·' + a + '^n)'; ln = function (n) { return lnf(2 * n) - 2 * lnf(n) - n * Math.log(a); }; if (a === 4) return genRapp(); q = 4 / a; qt = fraz(4, a); }
 else if (t === 3) { s = a + '^n/n!'; ln = function (n) { return n * Math.log(a) - lnf(n); }; q = 0; qt = '0'; }
 else if (t === 4) { s = '(2n)!/(' + a + '^n·n!)'; ln = function (n) { return lnf(2 * n) - lnf(n) - n * Math.log(a); }; q = INF; qt = '+∞'; }
 else { s = '(3n)!/(n!·(2n)!·' + a + '^n)'; ln = function (n) { return lnf(3 * n) - lnf(n) - lnf(2 * n) - n * Math.log(a); }; q = 27 / 4 / a; qt = fraz(27, 4 * a); }
 lim = q < 1 ? '0' : '+∞'; var chiede = Math.random() < 0.5, D = t === 1 ? ['e/' + a, String(a), '1/e', '1', '0'] : [fraz(b, a), String(a), '1', fraz(1, a), fraz(2, a), '0', '+∞'], o = chiede ? U.opzioni(qt, U.mescola(D.filter(function (z) { return z !== qt; }))) : U.opzioni(lim, U.mescola([qt === '0' || qt === '+∞' ? '1' : qt, '1', '0', '+∞', 'e']));
 return { tipo: 'prap', tool: 'prap', s: s, ln: ln, q: q, lim: lim, chiede: chiede, opz: o.opz, ok: o.ok, testo: 'a_n = ' + s + '. ' + (chiede ? 'Quanto vale il limite di a_{n+1}/a_n?' : 'Quanto vale il limite di a_n?'), sol: 'Il rapporto a_{n+1}/a_n tende a ' + qt + ', ' + (q < 1 ? 'minore di 1: a_n → 0.' : 'maggiore di 1: a_n → +∞.') + (t === 1 ? ' (n!/n^n ha rapporto 1/(1 + 1/n)^n → 1/e.)' : t === 2 ? ' ((2n + 2)(2n + 1)/(n + 1)² → 4.)' : t === 5 ? ' ((3n + 3)(3n + 2)(3n + 1)/((n + 1)(2n + 2)(2n + 1)) → 27/4.)' : '') };
}
function genRad() {
 var a = U.rnd(2, 6), b = a + U.rnd(1, 3), k = U.rnd(2, 9), c = U.rnd(2, 9), t = U.rnd(0, 6), s, ln, r, sol, D = ['1', '+∞', '0', String(a), String(b), String(a + b), String(k)];
 if (t === 0) { s = 'ⁿ√(' + a + '^n + ' + b + '^n)'; ln = function (n) { return Math.log(b) + Math.log1p(Math.pow(a / b, n)) / n; }; r = String(b); sol = 'Si raccoglie ' + b + '^n: la radice di quello che resta va a 1.'; }
 else if (t === 1) { s = 'ⁿ√(' + b + '^n − ' + pot(k) + ')'; ln = function (n) { return Math.log(b) + Math.log1p(-Math.exp(k * Math.log(n) - n * Math.log(b))) / n; }; r = String(b); sol = pot(k) + '/' + b + '^n → 0: si raccoglie ' + b + '^n. La radice è definita definitivamente.'; }
 else if (t === 2) { s = 'ⁿ√(' + c + pot(k) + ' + 1)'; ln = function (n) { return Math.log(c * Math.pow(n, k) + 1) / n; }; r = '1'; sol = '(ⁿ√n)^' + k + ' → 1 e ⁿ√' + c + ' → 1: le potenze sotto radice n-esima spariscono.'; D.push(String(c)); }
 else if (t === 3) { s = 'ⁿ√(' + c + '·' + b + '^n + n!)'; ln = function (n) { return lnf(n) / n + Math.log1p(c * Math.exp(n * Math.log(b) - lnf(n))) / n; }; r = '+∞'; sol = 'Comanda n! e ⁿ√n! → +∞.'; }
 else if (t === 4) { s = 'ⁿ√(' + pot(k) + '·' + a + '^n/' + b + '^n)'; ln = function (n) { return k * Math.log(n) / n + Math.log(a / b); }; r = fraz(a, b); sol = 'La potenza dà 1, resta ' + a + '/' + b + '.'; D.push(fraz(b, a)); }
 else if (t === 5) { s = '(ⁿ√n!)/(' + c + 'n)'; ln = function (n) { return lnf(n) / n - Math.log(c * n); }; r = '1/(' + c + 'e)'; sol = '(ⁿ√n!)/n → 1/e, per rapporto-radice su n!/n^n.'; D = ['0', '1/' + c, '+∞', 'e/' + c, '1']; }
 else { s = 'ⁿ√(' + c + ' + (−1)^n)'; ln = function (n) { return Math.log(c + seg(n)) / n; }; r = '1'; sol = 'Il radicando sta tra ' + (c - 1) + ' e ' + (c + 1) + ': carabinieri, la radice va a 1 anche se il radicando non ha limite.'; D = ['0', String(c), 'non esiste', '+∞']; }
 var o = U.opzioni(r, U.mescola(D));
 return { tipo: 'prad', tool: 'prad', s: s, ln: ln, r: r, opz: o.opz, ok: o.ok, testo: 'Calcola lim ' + s + '.', sol: sol };
}
/* tabella di una successione scritta dallo studente: la lettera n diventa la x di AnCalc */
function leggi(t) {
 if (/!/.test(t)) return { errore: 'Il fattoriale qui non si può scrivere: usa la gara degli infiniti.' }; if (/x/.test(t)) return { errore: 'Usa la lettera n.' };
 var q = C.formula(t.replace(/(^|[^a-zA-Z])n(?![a-zA-Z])/g, '$1x').replace(/(^|[^a-zA-Z])n(?![a-zA-Z])/g, '$1x')); if (q.errore) return { errore: q.errore.replace(/\bx\b/g, 'n') };
 var R = [1, 2, 3, 10, 100, 1000, 1e4, 1e5, 1e6].map(function (n) { return [n, q.f(n)]; }); if (R.slice(4).every(function (z) { return isNaN(z[1]); })) return { errore: 'Per n grande la successione non è definita.' };
 return { f: q.f, R: R };
}
function buona(gen) { var e; for (var i = 0; i < 80; i++) { e = gen(); if (e.opz.length === 4) return e; } return e; }

/* ================= interfaccia ================= */
function azzera(st, e) { st.ex = e; st.esito = null; st.scelta = undefined; }
function nota(G, s) { var c = G.ctx; c.fillStyle = 'rgba(255,255,255,0.7)'; c.font = '15px system-ui,sans-serif'; c.fillText(s, 14, G.H / 2); }
function tabella(t, R) { return '<table style="width:100%;font-size:14px;margin-top:8px"><tr>' + t.map(function (x) { return '<th style="text-align:left">' + U.esc(x) + '</th>'; }).join('') + '</tr>' + R.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + U.esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
function cursLog(et, a, b, v, cb) { var o = h('output', {}), la = Math.log10(a), lb = Math.log10(b), r = h('input', { type: 'range', min: 0, max: 200, step: 1, 'aria-label': et }), val = v, riga = h('div', { class: 'riga cur' }, [h('label', { text: et }), r, o]); function m() { o.textContent = f3(val); } r.oninput = function () { val = Math.pow(10, la + (lb - la) * r.value / 200); m(); cb(val); }; riga.set = function (x) { val = x; r.value = Math.round(200 * (Math.log10(x) - la) / (lb - la)); m(); }; riga.set(v); return riga; }
/* punti (n, a_n) nella vista, al più ~600 */
function punti(G, f, col) { var a = Math.max(1, Math.ceil(G.V[0])), b = Math.floor(G.V[1]), p = Math.max(1, Math.ceil((b - a) / 600)); if (p > 1 && p % 2 === 0) p++; for (var n = a; n <= b; n += p) { var y = f(n); if (isFinite(y) && y >= G.V[2] && y <= G.V[3]) G.punto(n, y, { col: col(n, y), r: b - a > 150 ? 2.2 : 3.6 }); } }

function toolStriscia(el, opts) {
 var st = U.nuovoStato(); st.S = SUC[2]; st.e = 0.2; st.R = 20;
 var sel = U.selettore(SUC.map(function (S) { return [S.id, 'a_n = ' + S.s]; }), 'alt', function (v) { metti(SUC.filter(function (S) { return S.id === v; })[0]); });
 var ce = cursLog('ε', 0.01, 1, 0.2, function (v) { st.e = v; upd(); }), cr = U.cursore('R', 1, 80, 1, 20, '', function (v) { st.R = v; upd(); }), cl = U.cursore('L di prova', -1.5, 1.5, 0.1, 1, '', function (v) { st.Lp = v; upd(); }); st.Lp = 1;
 var bz = h('button', { class: 'eb', text: 'Porta n₀ al centro', onclick: function () { var S = st.S, n = S.L === null ? 20 : nZero(S.f, S.L, S.L === INF ? st.R : st.e), e = st.e; G.setBase(S.L === INF || S.L === null ? [0, 2 * n + 10, S.vista[2], Math.max(S.vista[3], st.R * 2)] : [Math.max(0, n * 0.4 - 5), n * 1.6 + 5, S.L - 3 * e, S.L + 3 * e]); G.aggiorna(); } });
 function dati(e) { return e ? { f: e.f, L: e.L === undefined ? null : e.L, e: e.eps || 0.2 } : { f: st.S.f, L: st.S.L, e: st.S.L === INF ? st.R : st.e }; }
 function metti(S) { st.ex = null; st.S = S; sel.value = S.id; G.setBase(S.vista); upd(); }
 var G = R.crea({ vista: SUC[2].vista, titolo: 'punti della successione e striscia attorno al limite', disegna: function (G) {
  var e = st.ex; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; } var d = dati(e), n0, L = d.L === null && !e ? st.Lp : d.L;
  if (L === INF) { G.fasciaY(d.e, G.V[3], COL.banda); G.oriz(d.e, { col: COL.ok, et: 'R' }); } else if (L !== null) { G.fasciaY(L - d.e, L + d.e, COL.banda); G.oriz(L, { col: COL.ok, et: 'L' }); }
  if (d.L !== null) { n0 = nZero(d.f, d.L, d.e); if (n0 <= NMAX) G.vert(n0, { col: COL.x0, et: 'n₀' }); }
  punti(G, d.f, function (n, y) { return L === null ? COL.f : (L === INF ? y >= d.e : Math.abs(y - L) <= d.e * (1 + 1e-12)) ? COL.f : COL.no; });
 } });
 var UI = U.struttura(el, 'La striscia ε', [h('div', { class: 'riga' }, [h('label', { text: 'successione' }), sel]), ce, cr, cl, h('div', { class: 'riga' }, [bz]), G.nodo, h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.f + '"></span>dentro la striscia · <span class="leg" style="background:' + COL.no + '"></span>fuori. Il limite è L se, per ogni ε, fuori restano solo un numero finito di punti: da n₀ in poi sono tutti dentro.' })],
  [['sn0', 'Trova n₀'], ['scom', 'Da sopra o da sotto?'], ['scla', 'Limitata? Ha limite?']], nuova, 'Che cosa succede');
 var esito = U.esitoFn('b3', st, opts);
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito), S = st.S, d = dati(e), L = d.L; G.aggiorna(); ce.style.display = !e && S.L !== INF ? '' : 'none'; cr.style.display = !e && S.L === INF ? '' : 'none'; cl.style.display = !e && S.L === null ? '' : 'none'; bz.style.display = e || S.L === null ? 'none' : '';
  var R0 = [['a_n', e ? e.s : S.s]], n0 = L === null ? null : nZero(d.f, L, d.e), n, fuori = 0;
  if (!e) {
   if (L === null) { for (n = 1; n <= 1000; n++) if (Math.abs(S.f(n) - st.Lp) > st.e) fuori++; R0.push(['limite', 'non esiste']); R0.push(['fuori con L = ' + f3(st.Lp), fuori + ' termini sui primi 1000: qualunque L provi, se ε è piccolo restano fuori infiniti termini']); }
   else if (L === INF) R0.push(['limite', '+∞'], ['n₀ per R = ' + f3(st.R), 'a_n ≥ R per ogni n ≥ ' + n0]); else { for (n = 1; n < n0; n++) if (Math.abs(S.f(n) - L) > d.e * (1 + 1e-12)) fuori++; R0.push(['limite', S.Lt || f3(L)], ['n₀ per ε = ' + f3(st.e), n0 <= NMAX ? String(n0) : 'oltre ' + NMAX], ['termini fuori', String(fuori)]); }
   R0.push(['come ci arriva', L === null ? '—' : L === INF ? (S.mono ? 'definitivamente crescente' : 'senza essere crescente') : { '+': 'da sopra (L⁺)', '−': 'da sotto (L⁻)', x: 'da tutte e due le parti' }[S.come] + (S.mono ? ', definitivamente ' + (S.mono > 0 ? 'crescente' : 'decrescente') : ', senza essere monotona')], ['limitata', S.lim ? 'sì' : 'no']);
  }
  UI.kv.innerHTML = U.kvHtml(R0); UI.extra.innerHTML = tabella(['n', 'a_n'].concat(L === null || L === INF ? [] : ['|a_n − L|']), [1, 2, 3, 10, 11, 100, 1000].map(function (n) { var y = d.f(n); return [String(n), f4(y)].concat(L === null || L === INF ? [] : [f3(Math.abs(y - L))]); }));
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { metti(st.S); });
 }
 function nuova(tp) {
  var e = buona(tp === 'sn0' ? genN0 : tp === 'scom' ? genCome : genClasse); azzera(st, e); var y = [1, 2, 3, 4, 20, 39, 40].map(e.f), a = Math.min.apply(null, y), b = Math.max.apply(null, y), m = (b - a) * 0.15 + 0.1;
  G.setBase(tp === 'sn0' ? [0, 1.7 * e.n0, e.L - 4 * e.eps, e.L + 4 * e.eps] : [0, 40, a - m, b + m]); upd();
 }
 metti(SUC[2]);
}

function toolGara(el, opts) {
 var st = U.nuovoStato(); st.a = 6; st.b = 4; st.M = 80;
 function vocis() { return GARA.map(function (T, i) { return [i, T.s]; }); }
 var sa = U.selettore(vocis(), 6, function (v) { st.ex = null; st.a = +v; vista(); }), sb = U.selettore(vocis(), 4, function (v) { st.ex = null; st.b = +v; vista(); }), cm = U.selettore([[20, 'fino a n = 20'], [80, 'fino a n = 80'], [300, 'fino a n = 300'], [1000, 'fino a n = 1000']], 80, function (v) { st.M = +v; vista(); });
 sa.setAttribute('aria-label', 'prima successione'); sb.setAttribute('aria-label', 'seconda successione'); cm.setAttribute('aria-label', 'fin dove arriva n');
 function coppia() { var e = st.ex; return e && e.A ? [e.A, e.B] : [GARA[st.a], GARA[st.b]]; }
 function vista() { var c = coppia(), M = st.M, y = Math.min(c[0].ln(M), c[1].ln(M)) / L10 * 1.8 + 3; G.setBase([0, M, -y * 0.08, y]); upd(); }
 var G = R.crea({ vista: [0, 80, -2, 40], titolo: 'numero di cifre delle due successioni al crescere di n', disegna: function (G) {
  var e = st.ex; if (e && !st.esito) { nota(G, 'La gara parte dopo la risposta'); return; } if (e && e.S) { e.S.forEach(function (T, i) { G.funzione(function (x) { return T.ln(x) / L10; }, { col: [COL.f, COL.g, COL.ok, COL.no][i], da: 1 }); }); return; }
  var c = coppia(); G.funzione(function (x) { return c[0].ln(x) / L10; }, { col: COL.f, da: 1, et: 'a_n' }); G.funzione(function (x) { return c[1].ln(x) / L10; }, { col: COL.g, da: 1, et: 'b_n' }); var k = contro(c[0].v, c[1].v); if (k) { var n = k > 0 ? sorpasso(c[0], c[1]) : sorpasso(c[1], c[0]); if (n > 1) G.vert(n, { col: COL.x0, et: 'n = ' + n }); }
 } });
 var UI = U.struttura(el, 'Gara degli infiniti', [h('div', { class: 'riga' }, [h('label', { text: 'a_n (azzurra)' }), sa]), h('div', { class: 'riga' }, [h('label', { text: 'b_n (gialla)' }), sb, cm]), G.nodo, h('div', { class: 'nt', text: 'In verticale c\'è l\'esponente di 10: altezza 6 vuol dire un milione, altezza 30 vuol dire 10³⁰. Così si vedono insieme numeri molto diversi. La linea viola segna il sorpasso definitivo.' })],
  [['gchi', 'Quanto vale il limite?'], ['gord', 'Metti in ordine'], ['gsor', 'Quando avviene il sorpasso?']], nuova, 'Chi vince');
 var esito = U.esitoFn('b3', st, opts);
 function dieci(l) { var p = l / L10; return Math.abs(p) < 4 ? f4(Math.exp(l)) : 'circa 10^' + Math.round(p); }
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito), c = coppia(), k = contro(c[0].v, c[1].v); G.aggiorna();
  if (e && e.S) { UI.kv.innerHTML = U.kvHtml([['ordine', e.S.map(function (T) { return T.s; }).join(' < ')]]); UI.extra.innerHTML = tabella(['n'].concat(e.S.map(function (T) { return T.s; })), [10, 100, 1000].map(function (n) { return [String(n)].concat(e.S.map(function (T) { return dieci(T.ln(n)); })); })) + '<div class="nt">Colori dal più lento: azzurro, giallo, verde, arancione.</div>'; }
  else {
   var v = k > 0 ? c[0] : c[1], p = k > 0 ? c[1] : c[0]; UI.kv.innerHTML = U.kvHtml(k ? [['vince', v.s], ['a_n/b_n →', k > 0 ? '+∞' : '0'], ['a_n − b_n →', k > 0 ? '+∞' : '−∞'], ['davanti da', 'n = ' + sorpasso(v, p) + ' in poi'], ['perché', perche(v, p)]] : [['pareggio', 'stessa successione']]);
   UI.extra.innerHTML = tabella(['n', c[0].s, c[1].s, 'a_n/b_n'], [2, 10, 50, 100, 1000].map(function (n) { return [String(n), dieci(c[0].ln(n)), dieci(c[1].ln(n)), dieci(c[0].ln(n) - c[1].ln(n))]; }));
  }
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; vista(); });
 }
 function nuova(tp) { var e = buona(tp === 'gchi' ? genChi : tp === 'gord' ? genOrd : genSor); azzera(st, e); if (e.A) { var n = contro(e.A.v, e.B.v) > 0 ? sorpasso(e.A, e.B) : sorpasso(e.B, e.A), M = Math.max(12, Math.min(3000, n * 1.6)), y = Math.max(e.A.ln(M), e.B.ln(M)) / L10; G.setBase([0, M, -y * 0.08, y * 1.1]); } else { var z = e.S[2].ln(40) / L10 * 1.2 + 1; G.setBase([0, 40, -z * 0.08, z]); } upd(); }
 vista();
}

function toolPalestra(el, opts) {
 var st = U.nuovoStato(); st.r = null;
 var fi = h('input', { type: 'text', value: '(2n² + n)/(n² − 5)', style: 'width:100%;max-width:300px', 'aria-label': 'successione in n' }), er = h('div', { class: 'err' });
 function prova() { var r = leggi(fi.value); if (r.errore) { er.textContent = r.errore; return; } er.textContent = ''; st.ex = null; st.r = r; r.s = fi.value; var y = []; for (var n = 3; n <= 60; n++) { var v = r.f(n); if (isFinite(v)) y.push(v); } var a = Math.min.apply(null, y), b = Math.max.apply(null, y), m = (b - a) * 0.15 + 0.2; G.setBase([0, 60, a - m, b + m]); upd(); }
 fi.onkeydown = function (ev) { if (ev.key === 'Enter') prova(); };
 var G = R.crea({ vista: [0, 60, -1, 5], classe: 'medio', titolo: 'punti della successione', disegna: function (G) { var e = st.ex; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; } var f = e ? st.fg : st.r && st.r.f; if (f) punti(G, f, function () { return COL.f; }); } });
 var UI = U.struttura(el, 'Palestra dei limiti', [h('div', { class: 'nt', style: 'margin-bottom:6px', text: 'Guarda i valori di una tua successione, per controllare un limite calcolato a mano. I numeri aiutano a indovinare, non dimostrano.' }), h('div', { 'data-grezzo': '' }, [h('div', { class: 'riga' }, [h('label', { text: 'a_n =' }), fi, h('button', { class: 'eb prim', text: 'Tabella', onclick: prova })]), er]), G.nodo],
  [['prac', 'Raccogli chi comanda'], ['prap', 'Rapporto'], ['prad', 'Radici n-esime']], nuova, 'Valori');
 var esito = U.esitoFn('b3', st, opts);
 function val(e, n) { return e.ln ? Math.exp(e.ln(n)) : (function () { var a = capo(e.A).T, b = capo(e.B).T; return rel(e.A, a, n) / rel(e.B, b, n) * Math.exp(a.ln(n) - b.ln(n)); })(); }
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito); G.aggiorna();
  if (e) { UI.kv.innerHTML = U.kvHtml([['limite', e.tipo === 'prap' ? e.lim : e.r]]); UI.extra.innerHTML = tabella(['n', 'a_n'].concat(e.tipo === 'prap' ? ['a_{n+1}/a_n'] : []), [10, 50, 100, 1000, 10000].map(function (n) { return [String(n), f4(val(e, n))].concat(e.tipo === 'prap' ? [f4(Math.exp(e.ln(n + 1) - e.ln(n)))] : []); })); }
  else if (st.r) { UI.kv.innerHTML = U.kvHtml([['a_n', st.r.s]]); UI.extra.innerHTML = tabella(['n', 'a_n'], st.r.R.map(function (z) { return [f3(z[0]), isFinite(z[1]) ? f5(z[1]) : isNaN(z[1]) ? 'non definita' : 'troppo grande']; })); }
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); prova(); });
 }
 function nuova(tp) { var e = buona(tp === 'prac' ? genRacc : tp === 'prap' ? genRapp : genRad); azzera(st, e); st.fg = function (n) { return val(e, n); }; var y = []; for (var n = 8; n <= 60; n++) { var v = st.fg(n); if (isFinite(v)) y.push(v); } y.sort(function (a, b) { return a - b; }); var a = y[0], b = y[Math.floor(y.length * 0.9)], m = (b - a) * 0.15 + 1e-3; G.setBase([0, 60, Math.min(0, a) - m, Math.max(0, b) + m]); upd(); }
 prova();
}

var TOOLS = [
 { id: 'striscia', title: 'La striscia ε', units: ['l16-3', 'l16-1', 'l16-2', 'l16-4', 'l17-1'] },
 { id: 'gara', title: 'Gara degli infiniti', units: ['l20-3', 'l17-2', 'l21-3', 'l20-2'] },
 { id: 'palestra', title: 'Palestra dei limiti di successioni', units: ['l18-2', 'l18-1', 'l21-2', 'l21-3', 'l17-3'] },
 { id: 'sn0', title: 'Trovare n₀', units: ['l17-1'], nascosto: true }, { id: 'scom', title: 'Limite da sopra o da sotto', units: ['l16-3'], nascosto: true }, { id: 'scla', title: 'Limitatezza e limite', units: ['l16-4'], nascosto: true },
 { id: 'gchi', title: 'Limiti tra infiniti', units: ['l20-3'], nascosto: true }, { id: 'gord', title: 'Ordine degli infiniti', units: ['l20-3'], nascosto: true }, { id: 'gsor', title: 'Sorpasso', units: ['l16-1'], nascosto: true },
 { id: 'prac', title: 'Raccogliere chi comanda', units: ['l18-2'], nascosto: true }, { id: 'prap', title: 'Criterio del rapporto', units: ['l21-2'], nascosto: true }, { id: 'prad', title: 'Radici n-esime', units: ['l21-3'], nascosto: true }
];
var FN = { striscia: toolStriscia, gara: toolGara, palestra: toolPalestra };
g.AtlasAnB3 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var fn = FN[opts.tool]; if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; } Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); }); },
 _core: { SUC: SUC, GARA: GARA, contro: contro, sorpasso: sorpasso, nZero: nZero, lnf: lnf, limQ: limQ, leggi: leggi, rel: rel, capo: capo, CLASSI: CLASSI, genN0: genN0, genCome: genCome, genClasse: genClasse, genChi: genChi, genOrd: genOrd, genSor: genSor, genRacc: genRacc, genRapp: genRapp, genRad: genRad, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAnB3;
})(typeof window !== 'undefined' ? window : globalThis);
