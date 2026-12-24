/* Analisi · Blocco 8 · Laboratori sui teoremi delle funzioni continue e derivabili (lezioni 50–57 e 66).
 * (1) lagrange: la corda tra a e b e tutti i punti c con tangente parallela; quando manca un'ipotesi il punto può non esserci;
 * (2) massimi: candidati (stazionari, non derivabili, estremi) su [a, b] e confronto dei valori; classificazione; Weierstrass generalizzato;
 * (3) bisezione: il teorema degli zeri un passo alla volta, cambi di segno, quanti passi servono.
 * Punti stazionari e punti c si trovano cercando i cambi di segno di una derivata scritta a mano nel catalogo; i test la ricontrollano
 * con le differenze finite e ricalcolano ogni risposta valutando la funzione. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('../core/grafico.js') : null);
var COL = R.COL, h = U.h, INF = Infinity, f3 = function (x) { return N.fmt(Math.abs(x) < 1e-9 ? 0 : x, 3); }, f4 = function (x) { return N.fmt(Math.abs(x) < 1e-9 ? 0 : x, 4); };
function mcd(a, b) { return b ? mcd(b, a % b) : Math.abs(a); }
function fraz(p, q) { if (q < 0) { p = -p; q = -q; } var m = mcd(p, q) || 1; p /= m; q /= m; return (p < 0 ? '−' : '') + Math.abs(p) + (q === 1 ? '' : '/' + q); }
function num(n) { return String(n).replace('-', '−'); }
/* polinomio scritto: coefficienti dal grado più alto, [[c, k], ...] */
function poli(P) { var s = ''; P.forEach(function (z) { var c = z[0], k = z[1]; if (!c) return; var a = Math.abs(c), t = k === 0 ? String(a) : (a === 1 ? '' : a) + 'x' + (k === 1 ? '' : '⁰¹²³⁴⁵⁶'[k]); s += (s ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : '') + t; }); return s || '0'; }

/* ================= catalogo ================= */
/* f, d = derivata (NaN dove non esiste), sing = punti di non derivabilità, disc = punti di discontinuità, dom = dove è definita */
var FUN = [
 { id: 'cub', s: 'x³ − 3x', f: function (x) { return x * x * x - 3 * x; }, d: function (x) { return 3 * x * x - 3; }, vista: [-3, 3.2, -6, 10], a: -2, b: 2.5 },
 { id: 'par', s: 'x² − 2x', f: function (x) { return x * x - 2 * x; }, d: function (x) { return 2 * x - 2; }, vista: [-2, 4, -2, 7], a: 0, b: 3 },
 { id: 'qua', s: 'x⁴ − 4x³ + 3', f: function (x) { return Math.pow(x, 4) - 4 * x * x * x + 3; }, d: function (x) { return 4 * x * x * (x - 3); }, zd: [0, 3], vista: [-2, 5, -27, 18], a: -1, b: 4 },
 { id: 'abs', s: '|x|', f: Math.abs, d: function (x) { return x === 0 ? NaN : x > 0 ? 1 : -1; }, sing: [0], vista: [-3, 3, -1, 4], a: -1, b: 2 },
 { id: 'avq', s: '|x² − 2x|', f: function (x) { return Math.abs(x * x - 2 * x); }, d: function (x) { var v = x * x - 2 * x; return v === 0 ? NaN : (v > 0 ? 1 : -1) * (2 * x - 2); }, sing: [0, 2], vista: [-2, 4, -1, 6], a: -0.5, b: 3 },
 { id: 'rad', s: '√x', f: function (x) { return x < 0 ? NaN : Math.sqrt(x); }, d: function (x) { return x <= 0 ? NaN : 0.5 / Math.sqrt(x); }, dom: [0, INF], vista: [-0.5, 6, -0.5, 3], a: 0, b: 4 },
 { id: 'cb2', s: '∛(x²)', f: function (x) { return Math.cbrt(x * x); }, d: function (x) { return x === 0 ? NaN : 2 / 3 / Math.cbrt(x); }, sing: [0], vista: [-3, 3, -1, 3], a: -1, b: 1 },
 { id: 'sen', s: 'sen x', f: Math.sin, d: Math.cos, vista: [-1, 11, -2, 2], a: 0, b: 7 },
 { id: 'xse', s: 'x + sen(2x)', f: function (x) { return x + Math.sin(2 * x); }, d: function (x) { return 1 + 2 * Math.cos(2 * x); }, vista: [-1, 8, -1, 9], a: 0, b: 6 },
 { id: 'exp', s: 'x·e^(−x)', f: function (x) { return x * Math.exp(-x); }, d: function (x) { return (1 - x) * Math.exp(-x); }, vista: [-1, 6, -1, 0.8], a: 0, b: 4 },
 { id: 'int', s: 'x − [x] (parte frazionaria)', f: function (x) { return x - Math.floor(x); }, d: function (x) { return Number.isInteger(x) ? NaN : 1; }, sing: [-2, -1, 0, 1, 2, 3], disc: [-2, -1, 0, 1, 2, 3], vista: [-2, 3, -0.5, 1.6], a: 0, b: 1 }
];
/* zeri di g in ]a, b[ (cambi di segno, senza attraversare i punti in elenco sing) */
function zeriDi(g, a, b, sing, zd) {
 var P = [a].concat((sing || []).filter(function (x) { return x > a && x < b; }), [b]), Z = [], n = 1200;
 for (var j = 0; j + 1 < P.length; j++) { var l = P[j + 1] - P[j], e = l * 1e-7, x0 = P[j] + e, y0 = g(x0); for (var i = 1; i <= n; i++) { var x1 = P[j] + e + (l - 2 * e) * i / n, y1 = g(x1); if (y0 * y1 < 0) { var p = x0, q = x1, s = y0; for (var k = 0; k < 60; k++) { var m = (p + q) / 2, v = g(m); if (v === 0) { p = q = m; break; } if (v * s > 0) p = m; else q = m; } Z.push((p + q) / 2); } else if (y1 === 0 && i < n) Z.push(x1); if (y1 !== 0) { x0 = x1; y0 = y1; } else { x0 = x1; y0 = g(x1 + l * 1e-9) || y0; } } }
 (zd || []).forEach(function (z) { if (z > a && z < b && !Z.some(function (w) { return Math.abs(w - z) < 1e-4 * (b - a); })) Z.push(z); });
 return Z.sort(function (x, y) { return x - y; }).filter(function (z, i, A) { return !i || z - A[i - 1] > 1e-6 * (b - a); });
}
/* se il grafico tra a e b è un segmento ogni punto interno va bene: si restituisce quello di mezzo, con tutti = true */
function puntiC(F, a, b) { var m = (F.f(b) - F.f(a)) / (b - a), T; if ([0.13, 0.37, 0.52, 0.71, 0.94].every(function (k) { return Math.abs(F.d(a + k * (b - a)) - m) < 1e-9; })) { T = [(a + b) / 2]; T.tutti = true; return T; } return zeriDi(function (x) { return F.d(x) - m; }, a, b, F.sing, F.zd && m === 0 ? F.zd : null); }
function candidati(F, a, b) {
 var L = [{ x: a, t: 'estremo' }, { x: b, t: 'estremo' }]; (F.sing || []).forEach(function (x) { if (x > a && x < b) L.push({ x: x, t: F.disc ? 'discontinuità' : 'non derivabile' }); }); zeriDi(F.d, a, b, F.sing, F.zd).forEach(function (x) { L.push({ x: x, t: 'stazionario' }); });
 L.forEach(function (z) { z.y = F.f(z.x); }); L.sort(function (p, q) { return p.x - q.x; }); var M = Math.max.apply(null, L.map(function (z) { return z.y; })), m = Math.min.apply(null, L.map(function (z) { return z.y; })); L.forEach(function (z) { z.max = Math.abs(z.y - M) < 1e-9; z.min = Math.abs(z.y - m) < 1e-9; }); return { L: L, M: M, m: m };
}

/* ================= domande: Rolle e Lagrange ================= */
function genC() {
 var t = U.rnd(0, 5), a, b, s, f, c, r, D, sol;
 if (t === 0) { a = U.rnd(-3, 2); b = a + U.rnd(1, 6); var k = U.rnd(1, 4); s = poli([[1, 2], [k, 1]]); f = function (x) { return x * x + k * x; }; c = (a + b) / 2; r = fraz(a + b, 2); D = [fraz(a + b + 1, 2), fraz(b - a, 2), fraz(a + b - k, 2), fraz(a + b, 1), '0', fraz(a + b - 1, 2)]; sol = 'Per un polinomio di secondo grado c è sempre il punto medio.'; }
 else if (t === 1) { b = U.rnd(1, 5); a = 0; s = 'x³'; f = function (x) { return x * x * x; }; c = b / Math.sqrt(3); r = b === 3 ? '√3' : b + '/√3'; D = [fraz(b, 2), fraz(b, 3), b + '/√2', fraz(2 * b, 3)]; sol = b * b + ' = 3c², con c tra 0 e ' + b + '.'; }
 else if (t === 2) { var p = U.rnd(0, 3), q = p + U.rnd(1, 3); a = p * p; b = q * q; s = '√x'; f = Math.sqrt; c = (p + q) * (p + q) / 4; r = fraz((p + q) * (p + q), 4); D = [fraz(a + b, 2), fraz(p + q, 2), String(p * q || q), fraz(2 * a + b, 3), fraz(a + b + 1, 2)]; sol = 'La corda ha pendenza 1/' + (p + q) + ' = 1/(2√c), quindi √c = ' + fraz(p + q, 2) + '.'; }
 else if (t === 3) { var z = U.pick([[1, 4], [1, 9], [2, 8], [4, 9], [3, 12], [1, 16], [2, 18]]); a = z[0]; b = z[1]; s = '1/x'; f = function (x) { return 1 / x; }; c = Math.sqrt(a * b); r = String(c); D = [fraz(a + b, 2), fraz(a * b, a + b), fraz(b - a, 2), String(c + 1), fraz(2 * a * b, a + b)]; sol = 'La corda ha pendenza −1/(' + a + '·' + b + ') = −1/c², quindi c = √' + a * b + '.'; }
 else if (t === 4) { a = 1; b = U.rnd(2, 9); s = 'log x'; f = Math.log; c = (b - 1) / Math.log(b); r = b - 1 === 1 ? '1/log ' + b : (b - 1) + '/log ' + b; D = [fraz(b + 1, 2), '√' + b, 'log ' + b, 'log ' + b + '/' + (b - 1)].filter(function (o) { return o !== '√4' && o !== '√9'; }).concat([b === 4 ? '2' : b === 9 ? '3' : 'log(' + (b + 1) + '/2)']); sol = 'log ' + b + '/' + (b - 1) + ' = 1/c.'; }
 else { b = U.rnd(1, 3); a = 0; s = 'e^x'; f = Math.exp; c = Math.log((Math.exp(b) - 1) / b); r = b === 1 ? 'log(e − 1)' : 'log((e^' + b + ' − 1)/' + b + ')'; D = [fraz(b, 2), b === 1 ? 'e − 1' : '(e^' + b + ' − 1)/' + b, String(b), 'log ' + (b + 1), '0']; sol = 'e^c = (e^' + b + ' − 1)/' + b + ': si prende il logaritmo.'; }
 var o = U.opzioni(r, U.mescola(D)); return { tipo: 'lc', tool: 'lc', s: s, f: f, a: a, b: b, c: c, opz: o.opz, ok: o.ok, testo: 'Trova il punto c del teorema di Lagrange per f(x) = ' + s + ' su [' + num(a) + ', ' + b + '].', sol: 'Si risolve f′(c) = (f(b) − f(a))/(b − a). ' + sol };
}
var RIP = ['sì, tutte le ipotesi sono vere', 'no: f non è continua in tutto [a, b]', 'no: f non è derivabile in un punto interno', 'no: f(a) e f(b) sono diversi'];
function genIp() {
 var k = U.rnd(1, 4), t = U.rnd(0, 9), Z = [
  ['|x − ' + k + '|', 0, 2 * k, function (x) { return Math.abs(x - k); }, 2, 'In x = ' + k + ' c\'è una punta.'], ['∛(x²)', -k, k, function (x) { return Math.cbrt(x * x); }, 2, 'In 0 il rapporto incrementale è infinito.'],
  ['x² − ' + k + 'x', 0, k, function (x) { return x * x - k * x; }, 0, 'Polinomio, con f(0) = f(' + k + ') = 0: c = ' + fraz(k, 2) + '.'], ['1/x²', -k, k, function (x) { return 1 / x / x; }, 1, 'In 0 non è nemmeno definita.'],
  ['x³ + ' + k + 'x', -1, 1, function (x) { return x * x * x + k * x; }, 3, 'È strettamente crescente.'], ['x − [x]', k, k + 1, function (x) { return x - Math.floor(x); }, 1, 'Vale 0 agli estremi, ma per x → ' + (k + 1) + '⁻ tende a 1: salta in x = ' + (k + 1) + '.'],
  ['√(' + k * k + ' − x²)', -k, k, function (x) { return Math.sqrt(k * k - x * x); }, 0, 'È continua in tutto l\'intervallo e derivabile all\'interno; agli estremi non serve.'], ['cos(' + k + 'πx)', 0, 2, function (x) { return Math.cos(k * Math.PI * x); }, 0, 'È derivabile ovunque e vale 1 agli estremi.'],
  ['e^x − ' + k + 'x', 0, 1, function (x) { return Math.exp(x) - k * x; }, 3, 'f(0) = 1, f(1) = e − ' + k + '.'], ['|x³|', -k, k, function (x) { return Math.abs(x * x * x); }, 0, 'Nonostante il valore assoluto, in 0 è derivabile con derivata 0.']][t], o = U.opzioni(RIP[Z[4]], RIP);
 return { tipo: 'lip', tool: 'lip', s: Z[0], a: Z[1], b: Z[2], f: Z[3], cl: Z[4], opz: o.opz, ok: o.ok, testo: 'Si può applicare il teorema di Rolle a f(x) = ' + Z[0] + ' su [' + num(Z[1]) + ', ' + Z[2] + ']?', sol: Z[5] };
}
function genQuanti() {
 var k = U.rnd(1, 4), a = U.rnd(1, 3), t = U.rnd(0, 3), s, A, B, f, d, n, sol, bt;
 if (t === 0) { s = 'sen(' + (k === 1 ? '' : k) + 'x)'; A = 0; B = 2 * Math.PI; bt = '2π'; f = function (x) { return Math.sin(k * x); }; d = function (x) { return k * Math.cos(k * x); }; n = 2 * k; sol = 'cos(' + (k === 1 ? '' : k) + 'x) si annulla ' + n + ' volte in un giro.'; }
 else if (t === 1) { s = 'cos(' + (k === 1 ? '' : k) + 'x)'; A = 0; B = 2 * Math.PI; bt = '2π'; f = function (x) { return Math.cos(k * x); }; d = function (x) { return -k * Math.sin(k * x); }; n = 2 * k - 1; sol = 'Gli zeri di sen(' + (k === 1 ? '' : k) + 'x) sono ' + (2 * k + 1) + ', ma 0 e 2π sono gli estremi e non contano.'; }
 else if (t === 2) { s = 'x³ − ' + (a === 1 ? '' : a * a) + 'x'; A = -a; B = a; f = function (x) { return x * x * x - a * a * x; }; d = function (x) { return 3 * x * x - a * a; }; n = 2; sol = '3x² = ' + a * a + ' ha due soluzioni, tutte e due tra −' + a + ' e ' + a + '.'; }
 else { var L = U.rnd(1, 2) * a; s = '(x² − ' + a * a + ')²'; A = -L; B = L; f = function (x) { return Math.pow(x * x - a * a, 2); }; d = function (x) { return 4 * x * (x * x - a * a); }; n = L > a ? 3 : 1; sol = 'f′ = 4x(x² − ' + a * a + ') si annulla in 0 e ±' + a + (L > a ? ', tutti interni.' : ', ma ±' + a + ' sono gli estremi.'); }
 var o = U.opzioni(String(n), U.mescola([n + 1, n + 2, n - 1, 2 * n, 2 * n + 1].filter(function (x) { return x >= 0; })).map(String));
 return { tipo: 'lqu', tool: 'lqu', s: s, f: f, d: d, a: A, b: B, n: n, opz: o.opz, ok: o.ok, testo: 'Su [' + num(A) + ', ' + (bt || B) + '], quanti punti c con f′(c) = 0 (teorema di Rolle) ha f(x) = ' + s + '?', sol: sol };
}
/* resto di Lagrange in 0: |errore| ≤ M·x^(n+1)/(n+1)! */
function fatt(n) { return n < 2 ? 1 : n * fatt(n - 1); }
function genResto() {
 var m = U.pick([2, 3, 5, 10]), t = U.rnd(0, 2), n = U.rnd(1, 3), g, M, s, p, k;
 if (t === 0) { g = 2 * n - 1; k = 2 * n + 1; M = 1; s = 'sen(1/' + m + ')'; } else if (t === 1) { g = 2 * (n - 1) + 2; k = g + 2; M = 1; s = 'cos(1/' + m + ')'; } else { g = n; k = n + 1; M = 3; s = 'e^(1/' + m + ')'; }
 p = function (M, k, m) { return fraz(M, fatt(k) * Math.pow(m, k)); }; var r = p(M, k, m), o = U.opzioni(r, U.mescola([p(M, k - 1, m), p(M, k + 1, m), fraz(M, Math.pow(m, k)), fraz(M, fatt(k)), p(M === 1 ? 3 : 1, k, m)]));
 return { tipo: 'lre', tool: 'lre', t: t, m: m, g: g, k: k, M: M, r: r, opz: o.opz, ok: o.ok, testo: 'Si approssima ' + s + ' con il polinomio di Taylor di grado ' + g + ' (centro 0). ' + (t === 2 ? 'Usando e^c ≤ 3, l' : 'L') + '\'errore si stima con il primo termine che manca. Quanto viene la stima?', sol: 'Resto: |f^{(' + k + ')}(c)|·x^' + k + '/' + k + '! ≤ ' + (M === 1 ? '' : M + '·') + '(1/' + m + ')^' + k + '/' + fatt(k) + '.' + (t < 2 ? ' Il termine di grado ' + (g + 1) + ' è nullo, quindi si guarda direttamente il grado ' + k + '.' : '') };
}

/* ================= domande: massimi e minimi ================= */
function genMax() {
 var t = U.rnd(0, 2), p = U.rnd(1, 3), a, b, f, s, T, q = U.rnd(-3, 5);
 if (t === 0) { f = function (x) { return x * x * x - 3 * p * p * x + q; }; s = poli([[1, 3], [-3 * p * p, 1], [q, 0]]); T = [-p, p]; } else if (t === 1) { p = U.rnd(1, 2); f = function (x) { return x * x * x * x - 2 * p * p * x * x + q; }; s = poli([[1, 4], [-2 * p * p, 2], [q, 0]]); T = [-p, 0, p]; } else { q = p * p; f = function (x) { return Math.abs(x * x - q); }; s = '|x² − ' + q + '|'; T = [-p, 0, p]; }
 a = U.rnd(-p - 1, p); b = a + U.rnd(2, p + 3); var I = T.filter(function (x) { return x > a && x < b; }), V = [a, b].concat(I).map(f), M = Math.max.apply(null, V), m = Math.min.apply(null, V), W = T.map(f), sc = function (M, m) { return 'massimo ' + num(M) + ', minimo ' + num(m); }, E = [f(a), f(b)], D = [sc(Math.max(E[0], E[1]), Math.min(E[0], E[1])), sc(Math.max.apply(null, W), Math.min.apply(null, W)), sc(Math.max.apply(null, W.concat(E)), Math.min.apply(null, W.concat(E))), sc(M, m - 1), sc(M + 2, m), sc(M, m + 2), sc(M - 1, m)], o = U.opzioni(sc(M, m), D);
 return { tipo: 'cma', tool: 'cma', s: s, f: f, a: a, b: b, M: M, m: m, opz: o.opz, ok: o.ok, testo: 'Quali sono massimo e minimo di f(x) = ' + s + ' su [' + num(a) + ', ' + num(b) + ']?', sol: 'Candidati: gli estremi' + (I.length ? ' e ' + I.map(num).join(', ') : ', perché nessun altro punto speciale è interno') + '. Valori: ' + [a].concat(I, [b]).map(function (x) { return 'f(' + num(x) + ') = ' + num(f(x)); }).join(', ') + '.' };
}
var TIPI = ['punto di minimo locale', 'punto di massimo locale', 'flesso ascendente', 'flesso discendente'];
function tipo(k, c) { return k % 2 ? (c > 0 ? 2 : 3) : c > 0 ? 0 : 1; }
function genCla() {
 var a = U.rnd(1, 4), A = a === 1 ? '' : a, i, k, c, s, f, sv, inv = Math.random() < 0.5 ? -1 : 1, t = U.rnd(0, 7);
 if (t === 7) { var x0 = U.rnd(-2, 3), n = U.rnd(2, 5), v = U.rnd(1, 9) * inv, AP = ['', '′', '″', '‴'], z = []; for (i = 1; i < n; i++) z.push(i < 4 ? 'f' + AP[i] + '(' + num(x0) + ')' : 'f^{(' + i + ')}(' + num(x0) + ')'); var o7 = U.opzioni(TIPI[tipo(n, v)], TIPI); return { tipo: 'ccl', tool: 'ccl', k: n, segno: inv, f: function (x) { return v * Math.pow(x - x0, n) / fatt(n); }, x0: x0, opz: o7.opz, ok: o7.ok, testo: z.join(' = ') + ' = 0 e f' + (n < 4 ? AP[n] : '^{(' + n + ')}') + '(' + num(x0) + ') = ' + num(v) + '. Allora x₀ = ' + num(x0) + ' è:', sol: 'La prima derivata non nulla ha ordine ' + n + ', ' + (n % 2 ? 'dispari' : 'pari') + ', e segno ' + (v > 0 ? 'positivo' : 'negativo') + '.' }; }
 var Z = [
  ['sen(' + A + 'x)', A + 'x', function (x) { return Math.sin(a * x) - a * x; }, 3, -1, '−' + fraz(a * a * a, 6) + '·x³'], ['cos(' + A + 'x)', '1 + ' + (a * a % 2 ? (a === 1 ? 'x²/2' : a * a + 'x²/2') : a * a / 2 + 'x²'), function (x) { return Math.cos(a * x) - 1 + a * a * x * x / 2; }, 4, 1, fraz(Math.pow(a, 4), 24) + '·x⁴'],
  ['log(1 + ' + A + 'x²)', A + 'x²', function (x) { return Math.log1p(a * x * x) - a * x * x; }, 4, -1, '−' + fraz(a * a, 2) + '·x⁴'], ['e^(' + A + 'x)', '1 − ' + A + 'x', function (x) { return Math.expm1(a * x) - a * x; }, 2, 1, fraz(a * a, 2) + '·x²'],
  ['x·sen(' + A + 'x)', A + 'x²', function (x) { return x * Math.sin(a * x) - a * x * x; }, 4, -1, '−' + fraz(a * a * a, 6) + '·x⁴'], ['arctg(' + A + 'x)', A + 'x', function (x) { return Math.atan(a * x) - a * x; }, 3, -1, '−' + fraz(a * a * a, 3) + '·x³'],
  ['tg(' + A + 'x)', A + 'x', function (x) { return Math.tan(a * x) - a * x; }, 3, 1, fraz(a * a * a, 3) + '·x³']][t];
 /* s = primo − secondo; per cos si scrive cos(ax) − 1 + a²x²/2 e per e^x si scrive e^(ax) − 1 − ax */
 s = t === 1 ? Z[0] + ' − 1 + ' + Z[1].slice(4) : t === 3 ? Z[0] + ' − 1 − ' + A + 'x' : Z[0] + ' − ' + Z[1]; if (inv < 0) s = t === 1 || t === 3 ? '−(' + s + ')' : Z[1] + ' − ' + Z[0];
 k = Z[3]; c = Z[4] * inv; sv = Z[5]; if (inv < 0) sv = sv[0] === '−' ? sv.slice(1) : '−' + sv; f = Z[2]; var o = U.opzioni(TIPI[tipo(k, c)], TIPI);
 return { tipo: 'ccl', tool: 'cta', k: k, segno: c, s: s, x0: 0, f: function (x) { return inv * f(x); }, opz: o.opz, ok: o.ok, testo: 'f(x) = ' + s + '. Di che tipo è il punto x₀ = 0?', sol: 'Sviluppo: f(x) = ' + sv.replace(/^(−?)1·/, '$1') + ' + o(x' + '⁰¹²³⁴'[k] + '). Grado ' + (k % 2 ? 'dispari' : 'pari') + ', coefficiente ' + (c > 0 ? 'positivo' : 'negativo') + '.' };
}
var RWG = ['ha massimo, ma il minimo non è garantito', 'ha minimo, ma il massimo non è garantito', 'ha massimo e minimo', 'potrebbe non avere né massimo né minimo'];
/* lm, lp = limiti a −∞ e +∞, v = valori che assume di sicuro */
function garantiti(lm, lp, V) { var M = Math.max(lm, lp), m = Math.min(lm, lp); return { max: V.some(function (v) { return v >= M; }), min: V.some(function (v) { return v <= m; }) }; }
function genWG() {
 var t = U.rnd(0, 6), l = U.rnd(-3, 3), q = U.rnd(1, 4), lm, lp, V, r, G, tl = function (x) { return x === INF ? '+∞' : x === -INF ? '−∞' : num(x); };
 if (t === 0) { lm = lp = INF; V = [l]; } else if (t === 1) { lm = lp = -INF; V = [l]; } else if (t === 2) { lm = lp = l; V = [l + q]; } else if (t === 3) { lm = lp = l; V = [l - q]; } else if (t === 4) { lm = lp = l; V = [l - q, l + U.rnd(1, 4)]; } else if (t === 5) { lm = l; lp = l + q; V = [U.pick([l + q + 1, l - 1, l + q / 2])]; if (Math.random() < 0.5) { lm = l + q; lp = l; } } else { lm = -INF; lp = l; V = [U.pick([l - q, l + q])]; if (Math.random() < 0.5) { lm = l; lp = -INF; } }
 G = garantiti(lm, lp, V); r = G.max ? (G.min ? 2 : 0) : G.min ? 1 : 3; var o = U.opzioni(RWG[r], RWG);
 return { tipo: 'cwg', tool: 'cwg', lm: lm, lp: lp, V: V, r: r, opz: o.opz, ok: o.ok, testo: 'f è continua su ℝ, tende a ' + tl(lm) + ' per x → −∞ e a ' + tl(lp) + ' per x → +∞, e assume ' + (V.length > 1 ? 'i valori ' : 'il valore ') + V.map(function (v) { return N.fmt(v, 3); }).join(' e ') + '. Allora f:', sol: 'Il massimo è garantito se f assume un valore maggiore o uguale a tutti e due i limiti; il minimo se ne assume uno minore o uguale a tutti e due. Qui: massimo ' + (G.max ? 'sì' : 'no') + ', minimo ' + (G.min ? 'sì' : 'no') + '.' };
}

/* ================= domande: bisezione ================= */
var ZER = [
 { id: 'c1', s: 'x³ + x − 5', f: function (x) { return x * x * x + x - 5; }, a: 1, b: 2, vista: [-1, 3, -8, 10] },
 { id: 'c2', s: 'cos x − x', f: function (x) { return Math.cos(x) - x; }, a: 0, b: 1, vista: [-1, 2, -2, 2] },
 { id: 'c3', s: 'e^x + x − 2', f: function (x) { return Math.exp(x) + x - 2; }, a: 0, b: 1, vista: [-1, 2, -3, 5] },
 { id: 'c4', s: 'x³ − 3x + 1 (tre zeri)', f: function (x) { return x * x * x - 3 * x + 1; }, a: -2, b: 2, vista: [-2.5, 2.5, -4, 5] },
 { id: 'c5', s: '1/(x − 1) (dominio con un buco)', f: function (x) { return x === 1 ? NaN : 1 / (x - 1); }, a: 0, b: 1.7, vista: [-1, 3, -8, 8], buco: 1 },
 { id: 'c6', s: 'x² − 2', f: function (x) { return x * x - 2; }, a: 0, b: 2, vista: [-1, 3, -3, 5] }
];
function bisez(f, a, b, n) { var P = [[a, b]]; for (var i = 0; i < n; i++) { var m = (a + b) / 2, y = f(m); if (y === 0 || !isFinite(y)) { P.esatto = m; break; } if (f(a) * y < 0) b = m; else a = m; P.push([a, b]); } return P; }
function genBis() {
 var p = U.rnd(1, 5), n = U.rnd(0, 2), q, f; do { q = U.rnd(1, 40); f = function (x) { return x * x * x + p * x - q; }; } while (!(f(n) < 0 && f(n + 1) > 0) && q > 0 && (n = Math.floor(Math.cbrt(q)), n >= 0) && !(f(n) < 0 && f(n + 1) > 0));
 var P = bisez(f, n, n + 1, 2), Q = P[2] || null; if (!Q) return genBis(); var iv = function (k) { return '[' + fraz(4 * n + k, 4) + ', ' + fraz(4 * n + k + 1, 4) + ']'; }, g = Math.round((Q[0] - n) * 4), o = U.opzioni(iv(g), [0, 1, 2, 3].map(iv));
 return { tipo: 'bin', tool: 'bin', s: poli([[1, 3], [p, 1], [-q, 0]]), f: f, a: n, b: n + 1, opz: o.opz, ok: o.ok, testo: 'f(x) = ' + poli([[1, 3], [p, 1], [-q, 0]]) + ' ha uno zero in [' + n + ', ' + (n + 1) + ']. Dopo due dimezzamenti, in quale intervallo sta?', sol: 'f(' + fraz(2 * n + 1, 2) + ') = ' + f3(f(n + 0.5)) + ', poi f(' + fraz(4 * n + (g < 2 ? 1 : 3), 4) + ') = ' + f3(f(n + (g < 2 ? 0.25 : 0.75))) + ': si tiene ogni volta la metà con i segni opposti.' };
}
function genSegni() {
 var n = U.rnd(4, 6), V = [], i, c = 0, L = U.pick([null, INF, -INF]); for (i = 0; i < n; i++) V.push(U.rnd(1, 9) * (Math.random() < 0.5 ? -1 : 1)); for (i = 1; i < n; i++) if (V[i] * V[i - 1] < 0) c++; if (L !== null && L * V[n - 1] < 0) c++;
 var o = U.opzioni(String(c), U.mescola([c + 1, c - 1, c + 2, n, n - 1].filter(function (x) { return x >= 0; })).map(String));
 return { tipo: 'bse', tool: 'bse', V: V, L: L, n: c, opz: o.opz, ok: o.ok, testo: 'f è continua su ℝ e ' + V.map(function (v, i) { return 'f(' + i + ') = ' + num(v); }).join(', ') + (L === null ? '' : ', e f(x) → ' + (L > 0 ? '+∞' : '−∞') + ' per x → +∞') + '. Quante soluzioni di f(x) = 0 sono garantite?', sol: 'Una per ogni cambio di segno tra due valori consecutivi' + (L === null ? '' : ', contando anche il limite') + ': ' + c + '. Possono essercene di più.' };
}
function genPassi() {
 var l = U.rnd(1, 8), e = U.pick([10, 100, 1000, 10000]), n = Math.ceil(Math.log2(l * e) - 1e-12), o = U.opzioni(String(n), U.mescola([n + 1, n - 1, n + 3, n - 2, Math.round(l * e / 2)].filter(function (x) { return x > 0; })).map(String));
 return { tipo: 'bpa', tool: 'bpa', l: l, e: e, n: n, opz: o.opz, ok: o.ok, testo: 'Si parte da un intervallo lungo ' + l + '. Quanti dimezzamenti servono perché l\'intervallo sia lungo al più 1/' + e + '?', sol: 'Dopo n passi la lunghezza è ' + l + '/2^n: serve 2^n ≥ ' + l * e + ', e 2^' + (n - 1) + ' = ' + Math.pow(2, n - 1) + ', 2^' + n + ' = ' + Math.pow(2, n) + '.' };
}
function buona(gen) { var e; for (var i = 0; i < 80; i++) { e = gen(); if (e.opz.length === 4) return e; } return e; }

/* ================= interfaccia ================= */
function azzera(st, e) { st.ex = e; st.esito = null; st.scelta = undefined; }
function nota(G, s) { var c = G.ctx; c.fillStyle = 'rgba(255,255,255,0.7)'; c.font = '15px system-ui,sans-serif'; c.fillText(s, 14, G.H / 2); }
function tabella(t, R) { return '<table style="width:100%;font-size:14px;margin-top:8px"><tr>' + t.map(function (x) { return '<th style="text-align:left">' + U.esc(x) + '</th>'; }).join('') + '</tr>' + R.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + U.esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
/* vista che contiene f su [a, b] */
function inquadra(f, a, b) { var lo = INF, hi = -INF; for (var i = 0; i <= 200; i++) { var y = f(a + (b - a) * i / 200); if (isFinite(y) && Math.abs(y) < 1e6) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } var m = (hi - lo) * 0.2 + 0.05, k = (b - a) * 0.15; return [a - k, b + k, lo - m, hi + m]; }
function cursoriAB(st, upd) {
 var ca = U.cursore('a', -3, 7, 0.1, 0, '', function (v) { st.a = v; if (st.b < v + 0.2) { st.b = v + 0.2; cb.set(st.b); } upd(); }), cb = U.cursore('b', -3, 8, 0.1, 1, '', function (v) { st.b = v; if (st.a > v - 0.2) { st.a = v - 0.2; ca.set(st.a); } upd(); });
 return { ca: ca, cb: cb, metti: function (F) { var V = F.vista, d = F.dom || [-INF, INF]; [ca, cb].forEach(function (c) { c.input.min = Math.max(d[0], V[0]); c.input.max = V[1]; }); st.a = F.a; st.b = F.b; ca.set(st.a); cb.set(st.b); } };
}

function toolLagrange(el, opts) {
 var st = U.nuovoStato(); st.F = FUN[0]; var AB = cursoriAB(st, function () { upd(); });
 var sel = U.selettore(FUN.map(function (F) { return [F.id, F.s]; }), 'cub', function (v) { metti(FUN.filter(function (F) { return F.id === v; })[0]); });
 function metti(F) { st.ex = null; st.F = F; sel.value = F.id; AB.metti(F); G.setBase(F.vista); upd(); }
 var G = R.crea({ vista: FUN[0].vista, titolo: 'grafico con la corda e le tangenti parallele', disegna: function (G) {
  var e = st.ex; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; } if (e && e.tipo === 'lre') { nota(G, 'Domanda sul resto: il grafico non serve'); return; }
  var F = e ? { f: e.f, d: e.d || function (x) { return (e.f(x + 1e-6) - e.f(x - 1e-6)) / 2e-6; } } : st.F, a = e ? e.a : st.a, b = e ? e.b : st.b, ya = F.f(a), yb = F.f(b), C = e ? (e.tipo === 'lc' ? [e.c] : e.tipo === 'lqu' ? zeriDi(e.d, a, b) : []) : puntiC(F, a, b), m = (yb - ya) / (b - a), w = (b - a) * 0.22;
  G.fasciaX(a, b); G.funzione(F.f, { col: COL.f }); if (isFinite(ya) && isFinite(yb)) { G.segmento(a, ya, b, yb, { col: COL.g }); G.punto(a, ya, { col: COL.g, et: 'A' }); G.punto(b, yb, { col: COL.g, et: 'B' }); }
  C.forEach(function (c) { var y = F.f(c); G.segmento(c - w, y - m * w, c + w, y + m * w, { col: COL.ok }); G.punto(c, y, { col: COL.x0, et: C.length < 5 ? 'c' : '' }); });
 } });
 var UI = U.struttura(el, 'Rolle e Lagrange', [h('div', { class: 'riga' }, [h('label', { text: 'funzione' }), sel]), AB.ca, AB.cb, G.nodo, h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.g + '"></span>corda AB · <span class="leg" style="background:' + COL.ok + '"></span>tangenti parallele alla corda. Prova |x| e ∛(x²) con a e b da parti opposte di 0: il punto c può sparire.' })],
  [['lc', 'Trova c'], ['lip', 'Rolle si può usare?'], ['lqu', 'Quanti punti c?'], ['lre', 'Stima del resto']], nuova, 'Che cosa dice il teorema');
 var esito = U.esitoFn('b8', st, opts);
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito), F = st.F, a = st.a, b = st.b; G.aggiorna(); AB.ca.style.display = AB.cb.style.display = e ? 'none' : '';
  if (e) UI.kv.innerHTML = U.kvHtml(e.tipo === 'lre' ? [['errore vero', erroreVero(e)], ['stima', e.r + ' ≈ ' + N.fmt(valF(e.r), 4)]] : e.tipo === 'lc' ? [['pendenza della corda', f4((e.f(e.b) - e.f(e.a)) / (e.b - e.a))], ['c', f4(e.c)]] : e.tipo === 'lqu' ? [['punti c', zeriDi(e.d, e.a, e.b).map(f3).join('; ')]] : [['f(a)', isFinite(e.f(e.a)) ? f3(e.f(e.a)) : '—'], ['f(b)', isFinite(e.f(e.b)) ? f3(e.f(e.b)) : '—']]);
  else {
   var C = puntiC(F, a, b), der = !(F.sing || []).some(function (x) { return x > a && x < b; }), cont = !(F.disc || []).some(function (x) { return x > a && x <= b; }), ug = Math.abs(F.f(a) - F.f(b)) < 1e-9;
   UI.kv.innerHTML = U.kvHtml([['continua in [a, b]', cont ? 'sì' : 'no'], ['derivabile in ]a, b[', der ? 'sì' : 'no, manca in ' + F.sing.filter(function (x) { return x > a && x < b; }).map(num).join(', ')], ['f(a), f(b)', f3(F.f(a)) + ' e ' + f3(F.f(b)) + (ug ? ': uguali' : '')], ['pendenza della corda', f4((F.f(b) - F.f(a)) / (b - a))], ['punti c', C.tutti ? 'tutti i punti interni: il grafico è un segmento' : C.length ? C.map(f3).join('; ') : 'nessuno'], ['teorema', cont && der ? (ug ? 'Rolle' : 'Lagrange') + ': almeno un c esiste' : 'ipotesi non vere: il teorema non dice niente' + (C.length ? ', anche se qui un c c\'è' : '')]]);
  }
  UI.extra.innerHTML = ''; UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { metti(st.F); });
 }
 function nuova(tp) { var e = buona({ lc: genC, lip: genIp, lqu: genQuanti, lre: genResto }[tp]); azzera(st, e); if (e.f) { var V = inquadra(e.f, e.a, e.b); if (e.s === '1/x²') V[3] = 8; G.setBase(V); } upd(); }
 metti(FUN[0]);
}
function valF(s) { var p = s.split('/'); return +p[0] / (p[1] ? +p[1] : 1); }
function taylor(t, x, g) { var s = 0; for (var k = 0; k <= g; k++) s += (t === 0 ? [0, 1, 0, -1][k % 4] : t === 1 ? [1, 0, -1, 0][k % 4] : 1) * Math.pow(x, k) / fatt(k); return s; }
function erroreVero(e) { var x = 1 / e.m; return 'circa ' + N.fmt(Math.abs([Math.sin, Math.cos, Math.exp][e.t](x) - taylor(e.t, x, e.g)), 4); }

function toolMassimi(el, opts) {
 var st = U.nuovoStato(), CAT = FUN.filter(function (F) { return !F.disc; }); st.F = CAT[0]; var AB = cursoriAB(st, function () { upd(); });
 var sel = U.selettore(CAT.map(function (F) { return [F.id, F.s]; }), 'cub', function (v) { metti(CAT.filter(function (F) { return F.id === v; })[0]); });
 function metti(F) { st.ex = null; st.F = F; sel.value = F.id; AB.metti(F); G.setBase(F.vista); upd(); }
 var G = R.crea({ vista: FUN[0].vista, titolo: 'grafico con i candidati a massimo e minimo', disegna: function (G) {
  var e = st.ex; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; } if (e && e.tipo === 'cwg') { schizzo(G, e); return; } if (e && e.tipo === 'ccl') { G.funzione(e.f, { col: COL.f }); G.punto(e.x0, e.f(e.x0), { col: COL.x0, et: 'x₀' }); return; }
  var F = e || st.F, a = e ? e.a : st.a, b = e ? e.b : st.b, Q = e ? null : candidati(F, a, b); G.fasciaX(a, b); G.funzione(F.f, { col: COL.gr, larg: 1.4 }); G.funzione(F.f, { col: COL.f, da: a, a: b }); G.oriz(Q ? Q.M : e.M, { col: COL.ok, et: 'max' }); G.oriz(Q ? Q.m : e.m, { col: COL.no, et: 'min' });
  if (Q) Q.L.forEach(function (z) { G.punto(z.x, z.y, { col: z.max ? COL.ok : z.min ? COL.no : COL.g }); });
 } });
 /* una funzione con i limiti dati e che passa per i valori dati */
 function schizzo(G, e) { G.funzione(modello(e), { col: COL.f }); if (isFinite(e.lm)) G.oriz(e.lm, { et: 'lim −∞' }); if (isFinite(e.lp) && e.lp !== e.lm) G.oriz(e.lp, { et: 'lim +∞' }); }
 var UI = U.struttura(el, 'Caccia ai massimi', [h('div', { class: 'riga' }, [h('label', { text: 'funzione' }), sel]), AB.ca, AB.cb, G.nodo, h('div', { class: 'nt', html: 'I candidati sono tre tipi di punti: stazionari interni, punti dove f non è derivabile, estremi. Poi si confrontano i valori: <span class="leg" style="background:' + COL.ok + '"></span>massimo, <span class="leg" style="background:' + COL.no + '"></span>minimo, <span class="leg" style="background:' + COL.g + '"></span>gli altri.' })],
  [['cma', 'Massimo e minimo su [a, b]'], ['ccl', 'Che tipo di punto è?'], ['cwg', 'Che cosa è garantito?']], nuova, 'Candidati');
 var esito = U.esitoFn('b8', st, opts);
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito); G.aggiorna(); AB.ca.style.display = AB.cb.style.display = e ? 'none' : '';
  if (e) { UI.kv.innerHTML = U.kvHtml(e.tipo === 'cma' ? [['massimo', f3(e.M)], ['minimo', f3(e.m)]] : e.tipo === 'ccl' ? [['tipo', TIPI[tipo(e.k, e.segno)]]] : [['esempio', 'nel grafico: una funzione con questi dati, tra le tante possibili']]); UI.extra.innerHTML = e.tipo === 'ccl' ? tabella(['x − x₀', 'f(x) − f(x₀)'], [-0.2, -0.1, 0.1, 0.2].map(function (t) { return [f3(t), f3(e.f(e.x0 + t) - e.f(e.x0))]; })) : ''; }
  else { var Q = candidati(st.F, st.a, st.b), n = Q.L.filter(function (z) { return z.max; }).length, k = Q.L.filter(function (z) { return z.min; }).length; UI.kv.innerHTML = U.kvHtml([['perché esistono', 'f è continua su [a, b] chiuso e limitato: Weierstrass'], ['massimo', f4(Q.M) + (n > 1 ? ', in ' + n + ' punti' : '')], ['minimo', f4(Q.m) + (k > 1 ? ', in ' + k + ' punti' : '')]]); UI.extra.innerHTML = tabella(['x', 'tipo', 'f(x)', 'esito'], Q.L.map(function (z) { return [f3(z.x), z.t, f4(z.y), z.max && z.min ? 'max e min' : z.max ? 'max' : z.min ? 'min' : '']; })); }
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { metti(st.F); });
 }
 function nuova(tp) { var e = buona({ cma: genMax, ccl: genCla, cwg: genWG }[tp]); azzera(st, e); if (tp === 'cma') G.setBase(inquadra(e.f, e.a, e.b)); else if (tp === 'ccl') { var V = inquadra(e.f, e.x0 - 0.6, e.x0 + 0.6), M = Math.max(Math.abs(V[2]), Math.abs(V[3])); G.setBase([V[0], V[1], -M, M]); } else { var L = [e.lm, e.lp].filter(isFinite).concat(e.V); G.setBase([-9, 9, Math.min.apply(null, L) - 3, Math.max.apply(null, L) + 3]); } upd(); }
 metti(CAT[0]);
}
/* esempio continuo con limiti lm e lp e i valori dati nei punti −2 e 2 (o solo in 0) */
function modello(e) {
 var P = e.V.length > 1 ? [-2, 2] : [0], s = function (x) { return 1 / (1 + Math.exp(-3 * x)); }, base = function (x) { var A = isFinite(e.lm) ? e.lm : (e.lm > 0 ? 1 : -1) * Math.max(0, -x - 1) + (isFinite(e.lp) ? e.lp : 0), B = isFinite(e.lp) ? e.lp : (e.lp > 0 ? 1 : -1) * Math.max(0, x - 1) + (isFinite(e.lm) ? e.lm : 0); return A * (1 - s(x)) + B * s(x); }, C = e.V.map(function (v, i) { return v - base(P[i]); });
 var bump = function (x, i) { var t = 1; P.forEach(function (p, j) { if (j !== i) t *= (x - p) / (P[i] - p); }); return Math.exp(-(x - P[i]) * (x - P[i])) * (P.length > 1 ? t : 1); };
 return function (x) { return base(x) + C.reduce(function (r, c, i) { return r + c * bump(x, i); }, 0); };
}

function toolBisezione(el, opts) {
 var st = U.nuovoStato(); st.Z = ZER[0]; st.n = 0;
 var sel = U.selettore(ZER.map(function (Z) { return [Z.id, Z.s]; }), 'c1', function (v) { metti(ZER.filter(function (Z) { return Z.id === v; })[0]); });
 function metti(Z) { st.ex = null; st.Z = Z; st.n = 0; sel.value = Z.id; G.setBase(Z.vista); upd(); }
 var bt = h('div', { class: 'riga' }, [h('button', { class: 'eb prim', text: 'Dimezza', onclick: function () { if (st.n < 30) st.n++; upd(); } }), h('button', { class: 'eb', text: 'Indietro', onclick: function () { if (st.n) st.n--; upd(); } }), h('button', { class: 'eb', text: 'Da capo', onclick: function () { st.n = 0; G.setBase(st.Z.vista); upd(); } }), h('button', { class: 'eb', text: 'Ingrandisci', onclick: function () { var P = passi(), I = P[P.length - 1], l = I[1] - I[0], y = Math.max(Math.abs(st.Z.f(I[0])), Math.abs(st.Z.f(I[1]))); G.setBase([I[0] - l, I[1] + l, -2 * y, 2 * y]); G.aggiorna(); } })]);
 function passi() { return st.ex ? bisez(st.ex.f, st.ex.a, st.ex.b, 2) : bisez(st.Z.f, st.Z.a, st.Z.b, st.n); }
 var G = R.crea({ vista: ZER[0].vista, titolo: 'grafico con l\'intervallo che contiene lo zero', disegna: function (G) { var e = st.ex; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; } if (e && !e.f) { if (!e.V) nota(G, 'Domanda sui passi: il grafico non serve'); else e.V.forEach(function (v, i) { G.punto(i, v, { col: v > 0 ? COL.ok : COL.no }); if (i) G.segmento(i - 1, e.V[i - 1], i, v, { col: COL.f, larg: 1.2, tratt: true }); }); return; } var P = passi(), I = P[P.length - 1], f = e ? e.f : st.Z.f; G.fasciaX(I[0], I[1]); G.funzione(f, { col: COL.f }); G.punto(I[0], f(I[0]), { col: f(I[0]) > 0 ? COL.ok : COL.no, et: 'a' }); G.punto(I[1], f(I[1]), { col: f(I[1]) > 0 ? COL.ok : COL.no, et: 'b' }); G.vert((I[0] + I[1]) / 2, { col: COL.g }); } });
 var UI = U.struttura(el, 'Dimezza e trova lo zero', [h('div', { class: 'riga' }, [h('label', { text: 'funzione' }), sel]), bt, G.nodo, h('div', { class: 'nt', text: 'Agli estremi f ha segni opposti. Si guarda il segno nel punto medio e si tiene la metà in cui i segni restano opposti. Prova 1/(x − 1): i segni sono opposti, ma l\'intervallo si stringe attorno al buco e lo zero non c\'è.' })],
  [['bin', 'Dove sta lo zero?'], ['bse', 'Conta i cambi di segno'], ['bpa', 'Quanti passi?']], nuova, 'Passo per passo');
 var esito = U.esitoFn('b8', st, opts);
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito); G.aggiorna(); bt.style.display = e ? 'none' : '';
  if (e && !e.f) { UI.kv.innerHTML = U.kvHtml([['risposta', String(e.n)]]); UI.extra.innerHTML = ''; }
  else { var P = passi(), I = P[P.length - 1], f = e ? e.f : st.Z.f, sg = function (y) { return y > 0 ? '+' : '−'; }; UI.kv.innerHTML = U.kvHtml([['f(x)', e ? e.s : st.Z.s], ['intervallo', '[' + N.fmt(I[0], 8) + '; ' + N.fmt(I[1], 8) + ']'], ['lunghezza', f3(I[1] - I[0])], ['stima', P.esatto !== undefined ? 'fermo in ' + f3(P.esatto) : f4((I[0] + I[1]) / 2) + ' ± ' + f3((I[1] - I[0]) / 2)]]); UI.extra.innerHTML = tabella(['passo', 'a', 'b', 'segni'], P.slice(-7).map(function (q, i) { return [String(Math.max(0, P.length - 7) + i), N.fmt(q[0], 6), N.fmt(q[1], 6), sg(f(q[0])) + ' ' + sg(f(q[1]))]; })) + (!e && st.Z.buco && st.n > 5 ? '<div class="nt">L\'intervallo si stringe attorno a 1, dove f non è definita: manca un\'ipotesi del teorema, il dominio non è un intervallo.</div>' : ''); }
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { metti(st.Z); });
 }
 function nuova(tp) { var e = buona({ bin: genBis, bse: genSegni, bpa: genPassi }[tp]); azzera(st, e); G.setBase(e.f ? inquadra(e.f, e.a, e.b) : [-1, 6, -10, 10]); upd(); }
 metti(ZER[0]);
}

var TOOLS = [
 { id: 'lagrange', title: 'Rolle e Lagrange', units: ['l56-2', 'l57-1', 'l57-2', 'l51-1'] },
 { id: 'massimi', title: 'Caccia ai massimi', units: ['l53-2', 'l54-1', 'l54-2', 'l52-1', 'l52-2', 'l53-1', 'l55-1'] },
 { id: 'bisezione', title: 'Dimezza e trova lo zero', units: ['l50-1', 'l50-2', 'l56-1'] },
 { id: 'lc', title: 'Punto di Lagrange', units: ['l56-2'], nascosto: true }, { id: 'lip', title: 'Ipotesi di Rolle', units: ['l56-2'], nascosto: true }, { id: 'lqu', title: 'Quanti punti c', units: ['l56-2'], nascosto: true }, { id: 'lre', title: 'Stima del resto', units: ['l57-1'], nascosto: true },
 { id: 'cma', title: 'Massimo e minimo su un intervallo', units: ['l54-1'], nascosto: true }, { id: 'ccl', title: 'Derivate successive', units: ['l52-2'], nascosto: true }, { id: 'cta', title: 'Classificare con Taylor', units: ['l53-1'], nascosto: true }, { id: 'cwg', title: 'Weierstrass generalizzato', units: ['l54-2'], nascosto: true },
 { id: 'bin', title: 'Bisezione', units: ['l50-1'], nascosto: true }, { id: 'bse', title: 'Cambi di segno', units: ['l50-1'], nascosto: true }, { id: 'bpa', title: 'Quanti dimezzamenti', units: ['l50-1'], nascosto: true }
];
var FN = { lagrange: toolLagrange, massimi: toolMassimi, bisezione: toolBisezione };
g.AtlasAnB8 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var fn = FN[opts.tool]; if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; } Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); }); },
 _core: { FUN: FUN, ZER: ZER, RIP: RIP, TIPI: TIPI, RWG: RWG, zeriDi: zeriDi, puntiC: puntiC, candidati: candidati, bisez: bisez, garantiti: garantiti, modello: modello, taylor: taylor, valF: valF, genC: genC, genIp: genIp, genQuanti: genQuanti, genResto: genResto, genMax: genMax, genCla: genCla, genWG: genWG, genBis: genBis, genSegni: genSegni, genPassi: genPassi, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAnB8;
})(typeof window !== 'undefined' ? window : globalThis);
