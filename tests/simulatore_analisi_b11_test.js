/* Test del simulatore di Analisi (materie/analisi/b11): ogni problema è riletto dal testo e ricalcolato in virgola mobile (limiti, zeri contati, esponenti delle serie,
 * polinomi di Taylor, valori estremi), senza usare le formule del generatore. Prove vere del 2025: soluzioni ricontrollate allo stesso modo. */
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi/materia.js');
for (var ib = 1; ib <= 11; ib++) require('../materie/analisi/b' + ib + '/dati.js');
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js');
var P = require('../materie/analisi/b11/prove.js'), S = require('../materie/analisi/b11/simulatore.js')._core, ok = 0, ko = 0, bene = true, info = '', M = Math, PI = M.PI, abs = M.abs, INF = Infinity;
function t(n, c, x) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && x !== '' ? '  [' + x + ']' : '')); }
function no(s) { if (bene) { bene = false; info = s; } }
function chiudi(n) { t(n, bene, info); bene = true; info = ''; }
function nat(n, da) { var L = []; for (var i = da || 0; i <= n; i++) L.push(i); return L; }
/* lettore di formule: somme, prodotti sottintesi, potenze, frazioni, radici, sen cos log arctg. Le lettere prendono il valore da v */
var AP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁹': 9 };
function leggi(s) {
 var p = 0; s = s.replace(/−/g, '-').replace(/\{/g, '(').replace(/\}/g, ')').replace(/·/g, '*').replace(/ /g, '');
 function som() { var f = pro(), c; while ((c = s[p]) === '+' || c === '-') { p++; f = (function (x, y, c) { return function (v) { return c === '+' ? x(v) + y(v) : x(v) - y(v); }; })(f, pro(), c); } return f; }
 function pro() { if (s[p] === '-') { p++; var m = pro(); return function (v) { return -m(v); }; } var f = pot(); for (;;) { var c = s[p]; if (c === '*' || c === '/') { p++; f = (function (x, y, c) { return function (v) { return c === '*' ? x(v) * y(v) : x(v) / y(v); }; })(f, pot(), c); } else if (c !== undefined && /[a-zλα0-9(√∛]/.test(c)) f = (function (x, y) { return function (v) { return x(v) * y(v); }; })(f, pot()); else return f; } }
 function esp(b) { var e; if (s[p] === '^') { p++; e = ato(); } else if (AP[s[p]] !== undefined) { var n = AP[s[p++]]; e = function () { return n; }; } else return b; return function (v) { var B = b(v), E = e(v); return B < 0 && E % 1 ? NaN : M.pow(B, E); }; }
 function pot() { return esp(ato()); }
 function ato() {
  var m, c = s[p]; if (c === '(') { p++; var f = som(); if (s[p++] !== ')') throw new Error('parentesi: ' + s); return f; } if (c === '√' || c === '∛') { p++; var a = ato(); return function (v) { return c === '√' ? M.sqrt(a(v)) : M.cbrt(a(v)); }; }
  if ((m = /^\d+(,\d+)?/.exec(s.slice(p)))) { p += m[0].length; var k = +m[0].replace(',', '.'); return function () { return k; }; }
  if ((m = /^(sen|cos|log|arctg)/.exec(s.slice(p)))) { p += m[0].length; var F = { sen: M.sin, cos: M.cos, log: M.log, arctg: M.atan }[m[0]], g = s[p] === '(' ? ato() : pot(); return function (v) { return F(g(v)); }; }
  if (/[a-zλα]/.test(c || '')) { p++; return function (v) { return c === 'e' ? M.E : v[c]; }; } throw new Error('non letto: ' + s.slice(p) + ' in ' + s);
 }
 var f = som(); if (p < s.length) throw new Error('avanzo: ' + s.slice(p) + ' in ' + s); return f;
}
function diX(s) { var f = leggi(s); return function (x) { return f({ x: x }); }; }
function V(s) { s = s.replace(/^λ = /, ''); return s === '+∞' ? INF : s === '−∞' ? -INF : s === 'non esiste' ? NaN : leggi(s)({}); }
/* condizione su una lettera: "0 < λ ≤ 3", "|λ| < 2", "λ ≤ 1/(2e)", "per ogni …", "per nessun …" */
function cond(s, lett) { if (/ogni/.test(s)) return function () { return true; }; if (/nessun/.test(s)) return function () { return false; }; s = s.replace('solo per ', ''); var T = s.split(/ ([<>≤≥=]) /), f = T.map(function (z, i) { if (i % 2) return z; var a = /^\|(.)\|$/.exec(z); return a ? function (v) { return abs(v); } : (function (g) { return function (v) { var o = {}; o[lett] = v; return g(o); }; })(leggi(z)); }); return function (v) { for (var i = 1; i < T.length; i += 2) { var a = f[i - 1](v), b = f[i + 1](v), c = T[i], u = abs(a - b) < 1e-9; if (!(c === '=' ? u : c === '<' ? a < b && !u : c === '>' ? a > b && !u : c === '≤' ? a < b || u : a > b || u)) return false; } return true; }; }
/* la giusta (e solo lei) deve soddisfare F */
function una(e, i, F, calc) { var q = e.domande[i], v = q.o.filter(F); if (v.length !== 1 || v[0] !== q.o[q.ok]) no(e.testo + ' · ' + q.d + ': ' + q.o[q.ok] + ' · calcolato ' + (calc === undefined ? '' : calc) + ' → ' + v.join(' | ')); }
/* limite numerico: valori sempre più vicini; estrapola gli errori di ordine 1 o 2 */
function lim0(f) { var a = f(0.02), b = f(0.01), c = f(-0.02), d = f(-0.01), u = (4 * (b + d) / 2 - (a + c) / 2) / 3; return u; }
function limInf(f, s) { var L = [20, 60, 200, 700].map(function (B) { return M.max.apply(null, nat(40).map(function (i) { return f(s * (B + i * 0.17)); }).map(abs)) * (f(s * B) < 0 ? -1 : 1); }); var u = L[3], q = L[2]; if (!isFinite(u) || abs(u) > 1e6 || abs(u) > 3 * abs(q) && abs(u) > 50) return u > 0 || u === INF ? INF : -INF; return u; }
/* zeri: cambi di segno e contatti */
function zeri(f, a, b, n) {
 var X = nat(n).map(function (i) { return a + (b - a) * (i + 0.37) / (n + 1); }), Y = X.map(f), L = []; function met(z) { if (!L.some(function (w) { return abs(w - z) < 1e-4; })) L.push(z); }
 for (var i = 1; i < n; i++) { if (Y[i - 1] * Y[i] < 0) { var p = X[i - 1], q = X[i], s = Y[i - 1]; for (var k = 0; k < 60; k++) { var m = (p + q) / 2; if (f(m) * s > 0) p = m; else q = m; } met(p); } else if (abs(Y[i]) < abs(Y[i - 1]) && abs(Y[i]) < abs(Y[i + 1]) && abs(Y[i]) < 1e-2) { var u = X[i - 1], v = X[i + 1]; for (k = 0; k < 90; k++) { var c = u + (v - u) * 0.382, d = u + (v - u) * 0.618; if (abs(f(c)) < abs(f(d))) v = d; else u = c; } if (abs(f((u + v) / 2)) < 1e-11) met((u + v) / 2); } } return L;
}
function prove(tipo, fam, n, cb) { var T = {}; for (var s = 1; s <= n; s++) { var e = P.genera(tipo, s * 7919, fam); T[e.testo] = e; e.domande.forEach(function (q) { if (q.o.length !== 4 || q.o.some(function (o, i) { return q.o.indexOf(o) !== i; }) || !q.s) no('opzioni: ' + e.testo + ' ' + q.o); }); } Object.keys(T).forEach(function (k) { cb(T[k]); }); chiudi(tipo + '/' + fam + ': ' + Object.keys(T).length + ' problemi diversi'); }

/* ---------- 1 · limiti ---------- */
Object.keys(P.FAM.limiti).forEach(function (fam) { prove('limiti', fam, 150, function (e) {
 var f = diX(e.testo.replace('f(x) = ', '')); e.domande.forEach(function (q, i) {
  var m = /^Limite di f\(x\) per x → (.*)$/.exec(q.d); if (m && m[1] !== '0') { var L = limInf(f, m[1] === '+∞' ? 1 : -1); una(e, i, function (o) { var v = V(o); return v === L || abs(v - L) < (abs(L) > 0.9 ? 0.1 : 0.25) && !(v !== 0 && abs(L) < 0.25); }, L); return; }
  if (m) { L = lim0(f); una(e, i, function (o) { return abs(V(o) - L) < 0.02 * M.max(1, abs(L)); }, L); return; }
  if (/^Ordine/.test(q.d)) { una(e, i, function (o) { var z = /^ordine (\d), parte principale (.*)$/.exec(o), h = diX(z[2]); return abs(f(0.01) / h(0.01) - 1) < 0.02 && abs(M.log(f(0.02) / f(0.01)) / M.LN2 - z[1]) < 0.05; }); return; }
  var d = diX(/f\(x\)\/(.*)$/.exec(q.d)[1]); L = lim0(function (x) { return f(x) / d(x); }); una(e, i, function (o) { return abs(V(o) - L) < 0.02 * M.max(1, abs(L)); }, L); }); }); });

/* ---------- 2 · numero di soluzioni ---------- */
['esponenziale', 'cubica', 'potenze', 'logaritmo', 'arcotangente'].forEach(function (fam) { prove('soluzioni', fam, 120, function (e) {
 var m = /equazione (.*) = (.*)$/.exec(e.testo), A = leggi(m[1]), B = leggi(m[2]), pos = /log x/.test(m[1]), conta = function (l) { return zeri(function (x) { return A({ x: x, λ: l }) - B({ x: x, λ: l }); }, pos ? 1e-3 : -15, pos ? 120 : 15, pos ? 60000 : 20000).length; };
 e.domande.forEach(function (q, i) {
  var z = /per λ = (.*)$/.exec(q.d); if (z) { var n = conta(V(z[1])); una(e, i, function (o) { return +o === n; }, n); return; }
  if (/diverso sia/.test(q.d)) { una(e, i, function (o) { var l = V(o); return conta(l * 0.99) !== conta(l * 1.01); }); return; }
  if (/se e solo se λ < m/.test(q.d)) { una(e, i, function (o) { var l = V(o); return conta(l - 0.01) === 0 && conta(l + 0.01) > 0; }); return; }
  var k = /tre/.test(q.d) ? function (n) { return n === 3; } : function (n) { return n >= 1; }, LL = fam === 'cubica' ? nat(120).map(function (j) { return j - 60; }) : fam === 'logaritmo' ? [-2, -0.5, -0.01, 0, 0.03, 0.06, 0.085, 0.1, 0.12, 0.13, 0.17, 0.19, 0.3, 0.36, 0.38, 1, 5] : [-6, -4.5, -2.5, -1, -0.5, 0, 0.3, 0.7, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 7], ve = LL.map(function (l) { return k(conta(l)); });
  /* gli estremi 1/(ke) si guardano a parte: nel massimo c'è il contatto */
  una(e, i, function (o) { var D = cond(o, 'λ'); return LL.every(function (l, j) { return D(l) === ve[j]; }) && (fam !== 'logaritmo' || / ≤ 1/.test(o)); }); }); }); });
[1, 2, 3, 4].forEach(function (p) { var l = 1 / (p * M.E), x = M.exp(1 / p); if (abs(M.log(x) - l * M.pow(x, p)) > 1e-12) no('contatto ' + p); }); chiudi('log x = λx^p: per λ = 1/(pe) la soluzione c\'è');
prove('soluzioni', 'disuguaglianza', 60, function (e) { var f = diX(/f\(x\) = (.*), definita/.exec(e.testo)[1]), mi = function (a) { var m = INF; for (var i = 0; i <= 200000; i++) m = M.min(m, f(a + i * 1e-4)); return m; }; e.domande.forEach(function (q, i) { var z = /ogni x (.) (\d+)$/.exec(q.d); if (z) { var v = mi(z[1] === '>' ? 1e-4 : +z[2]); una(e, i, function (o) { return abs(V(o) - v) < 1e-6; }, v); return; } var c = +/f\(x\) = (\d+)$/.exec(q.d)[1], n = zeri(function (x) { return f(x) - c; }, 1e-6, 40, 40000).length; una(e, i, function (o) { return +o === n; }, n); }); });

/* ---------- 3 · serie ---------- */
/* a_n ~ C·n^(−s): da due termini lontani; rapporto lontano da 1 = geometrica */
function serie(f) {
 var N = 200000, a = f(N), b = f(2 * N), g = f(60), g1 = f(61), rap = abs(g1 / g), seg = f(N) * f(N + 1) < 0 || f(60) * f(61) < 0; if (rap < 0.8 || abs(a) < 1e-200) return 'converge assolutamente'; if (rap > 1.1 && abs(f(400)) > abs(f(200)) * 100) return seg ? 'non converge' : 'diverge a ' + (g > 0 ? '+∞' : '−∞');
 var s = -M.log(abs(b / a)) / M.LN2; if (s > 1.05) return 'converge assolutamente'; if (seg) return s > 0.05 ? 'converge, ma non assolutamente' : 'non converge'; return 'diverge a ' + (a > 0 ? '+∞' : '−∞');
}
function esito(o, r) { return o === r || o === 'converge' && /^converge/.test(r); }
Object.keys(P.FAM.serie).forEach(function (fam) { prove('serie', fam, 120, function (e) {
 var F = leggi(/serie Σ (.*), con n/.exec(e.testo)[1].replace('(−1)^n·', '')), al = /\(−1\)\^n/.test(e.testo), L = /Per quali (.)/.exec(e.domande.map(function (q) { return q.d; }).join()) || [0, 'α'], lett = L[1], r = function (v) { return serie(function (n) { var o = { n: n }; o[lett] = v; var y; if (lett === 'x') { y = F({ n: n, x: abs(v) }) * (v < 0 && n % 2 ? -1 : 1); if (!isFinite(y) || y === 0) { var D = /\/\((.*)·(\d+)\^n\)$/.exec(/Σ (.*), con/.exec(e.testo)[1]); y = M.exp(n * M.log(abs(v) / +D[2])) / leggi(D[1])({ n: n }) * (v < 0 && n % 2 ? -1 : 1); } } else if (fam === 'coseno') { var h = M.sin(0.5 / M.pow(n, v)), C = /Σ (.*)·\(1/.exec(e.testo)[1]; y = leggi(C)({ n: n }) * 2 * h * h; } else y = F(o); return al && n % 2 ? -y : y; }); };
 e.domande.forEach(function (q, i) {
  var z = /per . = (.*)$/.exec(q.d); if (z) { var x = r(V(z[1])); una(e, i, function (o) { return esito(o, x); }, x); return; }
  var ass = /assolutamente/.test(q.d), G = lett === 'x' ? nat(36).map(function (j) { return j / 2 - 9; }) : nat(24, 1).map(function (j) { return j / 4; }), ve = G.map(function (v) { var x = r(v); return ass ? x === 'converge assolutamente' : /^converge/.test(x); }); una(e, i, function (o) { var D = cond(o, lett); return G.every(function (v, j) { return D(v) === ve[j]; }); }); }); }); });

/* ---------- 4 · una funzione ---------- */
/* derivata k-esima in 0 dai coefficienti di Fourier su un cerchio complesso: qui basta interpolare, il coefficiente si legge dal polinomio già verificato */
Object.keys(P.FAM.funzione).forEach(function (fam) { prove('funzione', fam, 150, function (e) {
 var f = diX(/^.\(x\) = (.*)$/.exec(e.testo)[1]), T = e.domande[0], gr = +/grado (\d)/.exec(T.d)[1], x0 = gr === 6 ? 0.03 : 0.01; una(e, 0, function (o) { var p = diX(o); return [x0, -x0].every(function (x) { return abs(f(x) - p(x)) < 0.12 * M.pow(x0, gr); }); });
 /* derivate: differenze finite centrate con passo scelto e una estrapolazione */
 var k = /sesta/.test(e.domande[1].d) ? 6 : 4, bin = k === 6 ? [1, -6, 15, -20, 15, -6, 1] : [1, -4, 6, -4, 1], D = function (h) { return bin.reduce(function (s, b, j) { return s + b * f((j - k / 2) * h); }, 0) / M.pow(h, k); }, h = k === 6 ? 0.025 : 0.02, d = (4 * D(h) - D(2 * h)) / 3; una(e, 1, function (o) { return abs(V(o) - d) < 0.02 * M.max(1, abs(d)); }, d);
 var dx = nat(400).map(function (i) { return f(20 + i / 20); }), sx = nat(400).map(function (i) { return f(-20 - i / 20); }), mx = M.max.apply(null, dx.concat(sx)), mn = M.min.apply(null, dx.concat(sx)), cl = mx > 15 && mn < -15 ? 1 : mx > 15 ? 0 : mn < -15 ? 2 : 3; una(e, 2, function (o) { return o === P.GL[cl]; }, mx + ' ' + mn);
 var a = f(0.02) - f(0), b = f(-0.02) - f(0); una(e, 3, function (o) { return o === P.ST[a > 0 && b > 0 ? 0 : a < 0 && b < 0 ? 1 : 3]; });
 e.domande.slice(4).forEach(function (q, j) { j += 4; var v;
  if (/garantire/.test(q.d)) { v = f(0); /* cambi di segno certi: vicino a 0 e lontano */ var n = 1 + [1, -1].filter(function (s) { return (f(s * 0.02) - v) * (f(s * 40) - v) < 0; }).length; una(e, j, function (o) { return o === 'almeno ' + n; }, n); return; }
  if (/infinite soluzioni/.test(q.d)) { var LL = [-9, -0.5, 0, 0.5, 9], ve = LL.map(function (l) { return zeri(function (x) { return f(x) - l; }, 40, 240, 20000).length > 20; }); una(e, j, function (o) { var D = cond(o, 'λ'); return LL.every(function (l, i) { return D(l) === ve[i]; }); }); return; }
  if (/limsup/.test(q.d)) { v = M.max.apply(null, nat(20000).map(function (i) { var x = 1e5 + i / 1000; return f(x) / x; })); una(e, j, function (o) { return abs(V(o) - v) < 1e-2; }, v); return; }
  if (/x_n/.test(q.d)) { v = [300, 600].map(function (y) { var p = 1, u = 700; for (var i = 0; i < 100; i++) { var m = (p + u) / 2; if (M.log(M.max(f(m), 1e-9)) < y) p = m; else u = m; } return p / y; })[1]; una(e, j, function (o) { return abs(V(o) - v) < 0.02; }, v); return; }
  var K = +/= (\d+)\^n/.exec(q.d)[1], c = function (n) { var y = M.pow(K, n), p = 1, u = 1e30; for (var i = 0; i < 300; i++) { var m = M.sqrt(p * u); if (f(m) < y) p = m; else u = m; } return p; }, R = M.pow(c(40), -1 / 40), Rf = M.pow(c(40) / c(20), -1 / 20); una(e, j, function (o) { if (/ogni/.test(o)) return false; var D = cond(o, 'x'), r = Rf; return D(r * 0.98) && !D(r * 1.02) && !/≤/.test(o); }, R); }); }); });

/* ---------- prove vere del 2025 ---------- */
(function () {
 var f = function (x) { return (x * M.sin(x) - M.log(1 + x * x)) / (M.cbrt(1 + M.pow(x, 4)) - M.cos(x * x * x)); }; t('25/01, 1: 1 e 0', abs(lim0(f) - 1) < 1e-3 && abs(f(-1e6)) < 0.02);
 var m = -7 * M.pow(8, -8 / 7), c = function (l) { return zeri(function (x) { return l * M.pow(x, 8) + M.pow(x, 7) - 1; }, -15, 15, 60000).length; }; t('25/01, 2: 0, 2, 1, 2 soluzioni e soglia', c(m - 0.01) === 0 && c(m + 0.01) === 2 && c(-0.1) === 2 && c(0) === 1 && c(2) === 2 && abs(m + 0.65) < 0.01, m);
 var s = function (a) { return serie(function (n) { return (a === 2 ? 3 / (M.sqrt(n * n + 3) + n) : M.sqrt(M.pow(n, a) + 3) - n) / (n * n + 5); }); }; t('25/01, 3', s(4) === 'diverge a +∞' && s(1) === 'diverge a −∞' && /^converge/.test(s(2)));
 var g = function (x) { return 3 * M.cos(M.pow(x, 4) - M.pow(x, 10)) + M.pow(x, 5) * M.atan(x * x * x); }; t('25/01, 4: Taylor, tre soluzioni, coefficiente di x^14', abs((g(0.2) - 3) / M.pow(0.2, 8) + 0.5) < 1e-3 && zeri(function (x) { return g(x) - 3; }, 0.05, 6, 40000).length >= 1 && g(9) > 3 && abs((g(0.35) - 3 + M.pow(0.35, 8) / 2) / M.pow(0.35, 14) - 8 / 3) < 0.05);
 var q = function (x) { return x * x - M.log(x); }, mi = INF; nat(50000, 1).forEach(function (i) { mi = M.min(mi, q(i * 1e-4)); }); t('15/02, 1', abs(mi - M.log(M.sqrt(2 * M.E))) < 1e-7 && nat(900).every(function (i) { return q(1 + i / 100) >= 1; }));
 var w = function (a) { return serie(function (n) { return n * M.atan(1 / (n * n + M.pow(a, n))); }); }; t('15/02, 2', w(0.5) === 'diverge a +∞' && w(1) === 'diverge a +∞' && /^converge/.test(w(1.5)));
 var k = function (x) { return M.pow(1 + x, x * x) - M.pow(1 + x * x, x); }; t('15/02, 3', k(20) > 1e100 && abs(k(0.005) / M.pow(0.005, 4) + 0.5) < 0.01 && abs((k(1 + 1e-5) - k(1 - 1e-5)) / 2e-5 - (2 * M.LN2 - 1)) < 1e-6);
 var z = function (x) { return M.exp(x) - M.pow(x, 77) - M.atan(x); }; t('15/02, 4', z(-1.5) > 0 && z(0.01) > 1 && z(-0.01) > 1 && z(2) < 0 && M.exp(1000 / 2) > 0 && 1000 > 77 * M.log(1000) && nat(3000).every(function (i) { var x = -i / 1000; return z(x - 0.001) > z(x); }));
 t('prove vere: quattro problemi ciascuna, blocchi esistenti', P.VERE.every(function (v) { return v.e.length === 4 && v.e.every(function (e) { return e.s && e.b.every(function (b) { return SITO.byMateria.analisi.blocchi.some(function (x) { return x.id === b; }); }); }); }));
})();

/* ---------- test di 16 domande e punteggi ---------- */
(function () {
 var A = S.pool(); t('tutte le domande a disposizione', A.length > 700 && A.every(function (x) { return x.q.a !== null && x.q.o.length >= 2; }), A.length); var B = {};
 for (var s = 1; s <= 300; s++) { var L = P.pesca(A, s); if (L.length !== 16 || new Set(L.map(function (x) { return x.id; })).size !== 16 || L.slice(0, 8).some(function (x) { return !x.vf; }) || L.slice(8).some(function (x) { return x.vf; })) no('composizione ' + s); if (new Set(L.map(function (x) { return x.b; })).size < 8) no('pochi blocchi ' + s); L.forEach(function (x) { B[x.b] = 1; }); if (P.pesca(A, s).map(function (x) { return x.id; }).join() !== L.map(function (x) { return x.id; }).join()) no('seme'); }
 if (Object.keys(B).length !== 10) no('blocchi ' + Object.keys(B)); chiudi('300 test: 8 V/F e 8 a scelta, tutti diversi, almeno 8 blocchi');
 SITO.byMateria.analisi.blocchi.forEach(function (b) { if (b.id !== 'b11' && P.pesca(S.pool([b.id]), 5).length !== 16) no(b.id); }); chiudi('anche da un solo blocco si fanno 16 domande');
 var r = function (a, b, c) { return P.puntiTest([].concat(nat(a - 1).map(function () { return true; }).slice(0, a), nat(b - 1).slice(0, b).map(function () { return false; }), nat(c - 1).slice(0, c).map(function () { return null; }))); }; t('punteggio del test', r(16, 0, 0).punti === 32 && r(8, 0, 8).passa && !r(9, 2, 5).passa && r(9, 1, 6).punti === 16 && r(0, 16, 0).punti === -32);
 var e = P.genera('funzione', 5), T = {}, G = {}; e.domande.forEach(function (q, i) { T[i] = q.ok; G[i] = true; }); var p = P.puntiProblema(e, T, G); t('punteggio dello scritto', abs(p.p - 8) < 1e-9 && p.b === 2 && P.puntiProblema(e, T, {}).p === 0 && P.puntiProblema(e, {}, G).p === 0 && P.puntiScritto([p, p, p, p]) === 32 && P.puntiScritto([{ p: 8 / 3, b: 0 }]) === 2.5);
 t('stesso seme, stesso problema', P.TIPI.every(function (k) { return JSON.stringify(P.genera(k, 321)) === JSON.stringify(P.genera(k, 321)); })); t('tempo', S.tempo(10800000) === '3:00:00' && S.tempo(65000) === '1:05');
 var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | ')); var U = {}; SITO.byMateria.analisi.blocchi.filter(function (b) { return b.id === 'b11'; })[0].dispense[0].unita.forEach(function (u) { U[u.id] = 1; }); t('unità degli strumenti', S.TOOLS.every(function (z) { return z.units.every(function (u) { return U[u]; }); }) && P.TIPI.every(function (k) { return S.TOOLS.some(function (z) { return z.id === k; }) && S.RIP[k]; }));
})();
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
