/* Analisi · Blocco 1 · Laboratori su logica, induzione e numeri reali (lezioni 1, 2 e 4–9).
 * (1) domino: P(n) vera o falsa tessera per tessera, da dove funziona il passo induttivo, che cosa cade spingendo una tessera;
 * (2) frasi: tabella da cliccare e verità delle frasi con i quantificatori; negazioni, insiemi, binomiali;
 * (3) sup: insiemi sulla retta, sup e inf con la striscia ε, elementi separatori.
 * Verità di P(n), frasi e insiemi si calcolano per elenco dei casi; i test ricontrollano ogni domanda con un conto separato. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('../core/grafico.js') : null);
var COL = R.COL, h = U.h, INF = Infinity, f4 = function (x) { return N.fmt(Math.abs(x) < 1e-12 ? 0 : x, 4); };
function mcd(a, b) { return b ? mcd(b, a % b) : Math.abs(a); }
function fraz(p, q) { q = q || 1; if (q < 0) { p = -p; q = -q; } var m = mcd(p, q) || 1; p /= m; q /= m; return (p < 0 ? '−' : '') + Math.abs(p) + (q === 1 ? '' : '/' + q); }
function num(n) { return n === INF ? '+∞' : n === -INF ? '−∞' : String(n).replace('-', '−'); }
function fatt(n) { return n < 2 ? 1 : n * fatt(n - 1); }
function bin(n, k) { var c = 1; for (var i = 1; i <= k; i++) c = c * (n - k + i) / i; return Math.round(c); }
function primo(n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }

/* ================= domino ================= */
/* P(n): vera o falsa; S(n): la condizione che basta per passare da P(n) a P(n + 1), scritta in ps */
var DOM = [
 { id: 'd1', s: '2^n ≥ n²', P: function (n) { return Math.pow(2, n) >= n * n; }, S: function (n) { return 2 * n * n >= (n + 1) * (n + 1); }, ps: '2n² ≥ (n + 1)²' },
 { id: 'd2', s: '2^n ≤ n!', P: function (n) { return Math.pow(2, n) <= fatt(n); }, S: function (n) { return 2 <= n + 1; }, ps: '2 ≤ n + 1' },
 { id: 'd3', s: '3^n ≥ 2n', P: function (n) { return Math.pow(3, n) >= 2 * n; }, S: function (n) { return 6 * n >= 2 * n + 2; }, ps: '6n ≥ 2n + 2' },
 { id: 'd4', s: '3^n ≤ n!', P: function (n) { return Math.pow(3, n) <= fatt(n); }, S: function (n) { return 3 <= n + 1; }, ps: '3 ≤ n + 1' },
 { id: 'd5', s: '2^n ≥ 10n', P: function (n) { return Math.pow(2, n) >= 10 * n; }, S: function (n) { return 20 * n >= 10 * n + 10; }, ps: '20n ≥ 10(n + 1)' },
 { id: 'd6', s: '0 + 1 + … + n = n(n + 1)/2', P: function (n) { var s = 0; for (var i = 0; i <= n; i++) s += i; return s === n * (n + 1) / 2; }, S: function () { return true; }, ps: 'vero per ogni n' },
 { id: 'd7', s: 'n = n + 1', P: function (n) { return n === n + 1; }, S: function () { return true; }, ps: 'vero per ogni n: si somma 1 da tutte e due le parti', nota: 'Il passo funziona sempre, ma nessuna tessera è vera: non si può spingere niente.' },
 { id: 'd8', s: 'n² + n + 41 è primo', P: function (n) { return primo(n * n + n + 41); }, S: function () { return false; }, ps: 'non se ne conosce nessuno', nota: 'Tutte vere fino a 39, eppure per n = 40 viene 1681 = 41². Controllare tanti casi non è una dimostrazione.' }
];
/* tessere che cadono spingendo b: b, b + 1, … finché il passo funziona; [] se P(b) è falsa */
function cadute(D, b, n) { var L = []; if (!D.P(b)) return L; L.push(b); for (var i = b; i < n && D.S(i); i++) L.push(i + 1); return L; }
function primoSempre(P, n) { for (var i = n; i >= 0; i--) if (!P(i)) return i + 1; return 0; }

function genDa() {
 var t = U.rnd(0, 2), a = U.rnd(2, 4), c = U.pick([1, 2, 3, 5, 10]), s, P;
 if (t === 0) { c = U.pick([2, 3, 5, 6, 10, 12, 20]); s = a + '^n ≥ ' + c + 'n'; P = function (n) { return Math.pow(a, n) >= c * n; }; } else if (t === 1) { a = U.rnd(2, 3); s = a + '^n ≥ ' + (c === 1 ? '' : c) + 'n²'; P = function (n) { return Math.pow(a, n) >= c * n * n; }; } else { c = U.rnd(1, 3); s = 'n! ≥ ' + (c === 1 ? '' : c + '·') + a + '^n'; P = function (n) { return fatt(n) >= c * Math.pow(a, n); }; }
 var r = primoSempre(P, 60), o = U.opzioni(String(r), U.mescola([r - 1, r + 1, r + 2, r - 2, r + 3].filter(function (x) { return x >= 0; })).map(String));
 return { tipo: 'dda', tool: 'dda', s: s, P: P, r: r, opz: o.opz, ok: o.ok, testo: 'Qual è il più piccolo n₀ tale che ' + s + ' per ogni n ≥ n₀?', sol: [r - 2, r - 1, r, r + 1].filter(function (n) { return n >= 0; }).map(function (n) { return 'n = ' + n + ': ' + (P(n) ? 'vera' : 'falsa'); }).join(', ') + '. Da ' + r + ' in poi la crescita del primo membro è più forte.' };
}
var SUP2 = { 2: '²', 3: '³', 4: '⁴' };
function genPasso() {
 var k = U.rnd(2, 4), c = U.rnd(2, 5), S = function (n) { return c * Math.pow(n, k) >= Math.pow(n + 1, k); }, r = primoSempre(S, 200), o = U.opzioni('n ≥ ' + r, U.mescola([r - 1, r + 1, r + 2, r + 3, r - 2].filter(function (x) { return x >= 0; })).map(function (x) { return 'n ≥ ' + x; }));
 return { tipo: 'dpa', tool: 'dpa', k: k, c: c, r: r, opz: o.opz, ok: o.ok, testo: 'Per il passo induttivo di ' + c + '^n ≥ n' + SUP2[k] + ' si usa ' + c + 'n' + SUP2[k] + ' ≥ (n + 1)' + SUP2[k] + '. Da quale n in poi è vera?', sol: 'Per n = ' + (r - 1) + ': ' + c * Math.pow(r - 1, k) + ' < ' + Math.pow(r, k) + '. Per n = ' + r + ': ' + c * Math.pow(r, k) + ' ≥ ' + Math.pow(r + 1, k) + '. Dividendo per n' + SUP2[k] + ' resta ' + c + ' ≥ (1 + 1/n)' + SUP2[k] + ', e il secondo membro decresce: da lì in poi è sempre vera.' };
}
function genConcl() {
 var b = U.rnd(0, 6), m = U.rnd(0, 7); if (b === m) m = b + 2; var r = b >= m ? 'P(n) vera per ogni n ≥ ' + b : 'solo che P(' + b + ') è vera', o = U.opzioni(r, U.mescola(['P(n) vera per ogni n ≥ ' + b, 'P(n) vera per ogni n ≥ ' + m, 'solo che P(' + b + ') è vera', 'P(n) vera per ogni n ≥ 0', 'P(n) vera per ogni n ≥ ' + (Math.max(b, m) + 1)]));
 return { tipo: 'dco', tool: 'dco', b: b, m: m, opz: o.opz, ok: o.ok, testo: 'Si sa che P(' + b + ') è vera e che P(n) ⇒ P(n + 1) per ogni n ≥ ' + m + '. Che cosa si può concludere?', sol: b >= m ? 'Da P(' + b + ') il passo funziona e fa cadere tutte le tessere successive. Su quelle prima non si sa niente.' : 'Il passo comincia a funzionare solo da ' + m + ': da P(' + b + ') non si arriva a P(' + (b + 1) + '). Servirebbe anche P(' + m + ').' };
}
var SOM = [
 ['1 + 3 + 5 + … + (2n − 1)', function (k) { return 2 * k - 1; }, 'n²', ['n² + n − 1', '2n² − n', 'n(n + 1)/2']], ['2 + 4 + 6 + … + 2n', function (k) { return 2 * k; }, 'n(n + 1)', ['n² + 1', '2n²', 'n(n + 3)/2']],
 ['1² + 2² + … + n²', function (k) { return k * k; }, 'n(n + 1)(2n + 1)/6', ['n(n + 1)(n + 2)/6', 'n²(n + 1)/2', '(2n³ − 1)']], ['1³ + 2³ + … + n³', function (k) { return k * k * k; }, 'n²(n + 1)²/4', ['n²(n² + 1)/2', 'n(n + 1)(n + 2)/6', 'n³(n + 1)/2']],
 ['1 + 2 + 4 + … + 2^(n − 1)', function (k) { return Math.pow(2, k - 1); }, '2^n − 1', ['2^n + 1', '2^(n − 1)', '2^(n + 1) − 3']], ['1/2 + 1/4 + … + 1/2^n', function (k) { return Math.pow(2, -k); }, '1 − 1/2^n', ['1 − 1/2^(n − 1)', 'n/(n + 1)', '1/2^n']],
 ['1·1! + 2·2! + … + n·n!', function (k) { return k * fatt(k); }, '(n + 1)! − 1', ['n! + n − 1', '(n + 1)! − n', '(n + 1)!/2']], ['1/(1·3) + 1/(3·5) + … + 1/((2n − 1)(2n + 1))', function (k) { return 1 / (2 * k - 1) / (2 * k + 1); }, 'n/(2n + 1)', ['n/(n + 2)', '1/(2n + 1)', '(n + 1)/(4n + 2)']],
 ['3 + 7 + 11 + … + (4n − 1)', function (k) { return 4 * k - 1; }, 'n(2n + 1)', ['2n² + 1', 'n(n + 2)', '4n² − 1']]
];
function genSomma() { var Z = U.pick(SOM), o = U.opzioni(Z[2], U.mescola(Z[3].slice())), s = Z[1](1), v = s; for (var k = 2; k <= 3; k++) s += Z[1](k); return { tipo: 'dso', tool: 'dso', Z: Z, opz: o.opz, ok: o.ok, testo: 'Quale formula vale per ogni n ≥ 1? ' + Z[0] + ' = …', sol: 'Per n = 1 la somma è ' + f4(v) + ', per n = 2 è ' + f4(v + Z[1](2)) + ', per n = 3 è ' + f4(s) + '. Passa solo ' + Z[2] + '. Provare i primi casi serve a scartare; per dimostrarla si usa l\'induzione.' }; }

/* ================= frasi, insiemi, binomiali ================= */
/* T[a][b] = P(a, b) */
var FR = [
 ['∀a ∀b P(a, b)', 'a tutti piacciono tutti i colori', function (T) { return T.every(function (r) { return r.every(Boolean); }); }],
 ['∃a ∃b: P(a, b)', 'a qualcuno piace almeno un colore', function (T) { return T.some(function (r) { return r.some(Boolean); }); }],
 ['∀a ∃b: P(a, b)', 'a ognuno piace almeno un colore', function (T) { return T.every(function (r) { return r.some(Boolean); }); }],
 ['∃a: ∀b P(a, b)', 'a qualcuno piacciono tutti i colori', function (T) { return T.some(function (r) { return r.every(Boolean); }); }],
 ['∃b: ∀a P(a, b)', 'c\'è un colore che piace a tutti', function (T) { return T[0].some(function (x, b) { return T.every(function (r) { return r[b]; }); }); }],
 ['∀b ∃a: P(a, b)', 'ogni colore piace a qualcuno', function (T) { return T[0].every(function (x, b) { return T.some(function (r) { return r[b]; }); }); }]
];
var CHI = ['Anna', 'Bruno', 'Carla'], COLORI = ['rosso', 'verde', 'blu', 'giallo'];
function tabCaso(p) { return CHI.map(function () { return COLORI.map(function () { return Math.random() < p; }); }); }
function genTab() {
 for (var i = 0; i < 500; i++) { var T = tabCaso(U.pick([0.35, 0.5, 0.65])), V = [2, 3, 4, 5].filter(function (k) { return FR[k][2](T); }); if (V.length !== 1 && V.length !== 3) continue; var una = V.length === 1, k = una ? V[0] : [2, 3, 4, 5].filter(function (z) { return V.indexOf(z) < 0; })[0], o = U.opzioni(FR[k][1], [2, 3, 4, 5].map(function (z) { return FR[z][1]; }));
  return { tipo: 'fta', tool: 'fta', T: T, vera: una, k: k, opz: o.opz, ok: o.ok, testo: 'Guarda la tabella dei colori che piacciono. Quale frase è ' + (una ? 'vera?' : 'falsa?'), sol: 'In simboli: ' + [2, 3, 4, 5].map(function (z) { return FR[z][0] + ' è ' + (FR[z][2](T) ? 'vera' : 'falsa'); }).join('; ') + '.' }; }
}
var PRE = [['x + y > 1', 'x + y ≤ 1', function (x, y) { return x + y > 1; }], ['x·y = 1', 'x·y ≠ 1', function (x, y) { return x * y === 1; }], ['x² < y', 'x² ≥ y', function (x, y) { return x * x < y; }], ['x ≥ y', 'x < y', function (x, y) { return x >= y; }], ['x − y ≠ 2', 'x − y = 2', function (x, y) { return x - y !== 2; }]];
function frase(q, s) { return (q[0] ? '∀x' : '∃x' + (q[1] ? ':' : '')) + (q[1] ? ' ∀y ' : ' ∃y: ') + s; }
function genNega() {
 var p = U.pick(PRE), q = [U.rnd(0, 1), U.rnd(0, 1)], n = [1 - q[0], 1 - q[1]], o = U.opzioni(frase(n, p[1]), U.mescola([frase(q, p[1]), frase(n, p[0]), frase([n[0], q[1]], p[1]), frase([q[0], n[1]], p[1])]));
 return { tipo: 'fne', tool: 'fne', p: p, q: q, opz: o.opz, ok: o.ok, testo: 'Qual è la negazione di "' + frase(q, p[0]) + '"?', sol: 'Si scambiano ∀ e ∃ lasciandoli in ordine e si nega la proprietà: ' + p[0] + ' diventa ' + p[1] + '.' };
}
var OPI = [['A ∩ B', function (a, b) { return a && b; }], ['A ∪ B', function (a, b) { return a || b; }], ['A \\ B', function (a, b) { return a && !b; }], ['B \\ A', function (a, b) { return b && !a; }], ['A Δ B', function (a, b) { return a !== b; }]];
function ins(L) { return L.length ? '{' + L.join(', ') + '}' : '∅'; }
function genIns() {
 var A = [], B = [], i; for (i = 1; i <= 8; i++) { if (Math.random() < 0.55) A.push(i); if (Math.random() < 0.55) B.push(i); } var f = function (k) { var L = []; for (var i = 1; i <= 8; i++) if (OPI[k][1](A.indexOf(i) >= 0, B.indexOf(i) >= 0)) L.push(i); return ins(L); }, k = U.rnd(0, 4), o = U.opzioni(f(k), U.mescola([0, 1, 2, 3, 4].filter(function (z) { return z !== k; }).map(f)));
 return { tipo: 'fin', tool: 'fin', A: A, B: B, k: k, opz: o.opz, ok: o.ok, testo: 'A = ' + ins(A) + ' e B = ' + ins(B) + '. Quanto vale ' + OPI[k][0] + '?', sol: { 0: 'Elementi comuni.', 1: 'Elementi che stanno in almeno uno dei due.', 2: 'Elementi di A che non stanno in B.', 3: 'Elementi di B che non stanno in A.', 4: 'Elementi che stanno in uno solo dei due.' }[k] };
}
function genNewton() {
 var n = U.rnd(4, 9), k = U.rnd(2, n - 1), a = U.pick([1, 1, 2, 3, -1]), b = U.pick([1, -1, 2, -2]); if (a === 1 && b === 1) b = 2; if (Math.pow(Math.abs(b), n - k) * Math.pow(Math.abs(a), k) > 300) { a = 1; b = -1; }
 var C = bin(n, k), v = C * Math.pow(a, k) * Math.pow(b, n - k), t = (b < 0 ? '−' : '+') + ' ' + Math.abs(b), pr = (a === 1 ? 'x' : a === -1 ? '−x' : a + 'x'), o = U.opzioni(num(v), U.mescola([-v, C, C * a * b, C * Math.pow(b, k) * Math.pow(a, n - k), Math.pow(a, k) * Math.pow(b, n - k) * bin(n, k - 1), 2 * v].filter(function (x) { return x !== v; })).map(num));
 return { tipo: 'fbi', tool: 'fbi', n: n, k: k, a: a, b: b, v: v, opz: o.opz, ok: o.ok, testo: 'Qual è il coefficiente di x^' + k + ' in (' + pr + ' ' + t + ')^' + n + '?', sol: 'C(' + n + ', ' + k + ')·(' + num(a) + ')^' + k + '·(' + num(b) + ')^' + (n - k) + ' = ' + C + '·' + (Math.pow(a, k) < 0 ? '(' + num(Math.pow(a, k)) + ')' : Math.pow(a, k)) + '·' + (Math.pow(b, n - k) < 0 ? '(' + num(Math.pow(b, n - k)) + ')' : Math.pow(b, n - k)) + ' = ' + num(v) + '.' };
}

/* ================= sup e inf ================= */
/* succ: a(n) per n ≥ n0; L, l = sup e inf; max, min = raggiunti? */
var INS = [
 { id: 's1', s: '{n/(n + 1): n ∈ ℕ}', a: function (n) { return n / (n + 1); }, n0: 0, L: 1, l: 0, max: false, min: true, vista: [-0.2, 1.2] },
 { id: 's2', s: '{1/n: n ≥ 1}', a: function (n) { return 1 / n; }, n0: 1, L: 1, l: 0, max: true, min: false, vista: [-0.2, 1.2] },
 { id: 's3', s: '{(−1)^n + 1/n: n ≥ 1}', a: function (n) { return (n % 2 ? -1 : 1) + 1 / n; }, n0: 1, L: 1.5, l: -1, max: true, min: false, vista: [-1.4, 1.9] },
 { id: 's4', s: '{(−1)^n·n/(n + 1): n ∈ ℕ}', a: function (n) { return (n % 2 ? -1 : 1) * n / (n + 1); }, n0: 0, L: 1, l: -1, max: false, min: false, vista: [-1.4, 1.4] },
 { id: 's5', s: '{2n/(n² + 1): n ∈ ℕ}', a: function (n) { return 2 * n / (n * n + 1); }, n0: 0, L: 1, l: 0, max: true, min: true, vista: [-0.2, 1.2] },
 { id: 's6', s: '{√n: n ∈ ℕ}', a: Math.sqrt, n0: 0, L: INF, l: 0, max: false, min: true, vista: [-1, 9] },
 { id: 's7', s: '{x ∈ ℝ: x² < 2}', I: [-Math.SQRT2, Math.SQRT2, false, false], L: Math.SQRT2, l: -Math.SQRT2, max: false, min: false, Ls: '√2', ls: '−√2', vista: [-2, 2] },
 { id: 's8', s: '[0, 3[', I: [0, 3, true, false], L: 3, l: 0, max: false, min: true, vista: [-0.6, 3.6] }
];
/* primo n con a(n) ≥ L − ε (o a(n) ≥ R se L = +∞); per gli intervalli un elemento abbastanza vicino */
function vicino(S, eps) { if (S.I) return { x: S.max ? S.L : Math.max(S.L - eps / 2, (S.L + S.l) / 2) }; for (var n = S.n0; n < 2e6; n++) if (S.a(n) >= (S.L === INF ? 1 / eps : S.L - eps)) return { n: n, x: S.a(n) }; return null; }
function descr(m, min, M, max) { return (m === '−∞' ? 'inf = −∞' : min ? 'min = ' + m : 'inf = ' + m + ', non raggiunto') + ' · ' + (M === '+∞' ? 'sup = +∞' : max ? 'max = ' + M : 'sup = ' + M + ', non raggiunto'); }
function genSup() {
 var t = U.rnd(0, 5), s, m, M, mi, ma, D = [], a, b, d, k, c, e = {}, sol;
 if (t === 0) { a = U.rnd(-2, 4); d = U.rnd(1, 4); do { b = U.rnd(-4, 9); } while (b === a * d); s = '{(' + (a === 0 ? num(b) : (a === 1 ? '' : a === -1 ? '−' : num(a)) + 'n' + (b ? (b > 0 ? ' + ' : ' − ') + Math.abs(b) : '')) + ')/(n + ' + d + '): n ∈ ℕ}'; e = { a: function (n) { return (a * n + b) / (n + d); }, n0: 0 }; var p = fraz(b, d); if (a * d > b) { m = p; mi = true; M = num(a); ma = false; } else { m = num(a); mi = false; M = p; ma = true; } sol = 'Il termine è ' + num(a) + (a * d > b ? ' − ' : ' + ') + Math.abs(b - a * d) + '/(n + ' + d + '): ' + (a * d > b ? 'cresce' : 'decresce') + ' da ' + p + ' verso ' + num(a) + ', senza arrivarci.'; }
 else if (t === 1) { c = U.rnd(1, 4); k = U.rnd(1, 3); s = '{(−1)^n·(' + c + ' + ' + k + '/n): n ≥ 1}'; e = { a: function (n) { return (n % 2 ? -1 : 1) * (c + k / n); }, n0: 1 }; m = num(-c - k); mi = true; M = fraz(2 * c + k, 2); ma = true; sol = 'I dispari danno −' + c + ' − ' + k + '/n, il più piccolo è per n = 1. I pari danno ' + c + ' + ' + k + '/n, il più grande è per n = 2.'; D = [descr(m, true, num(c + k), true), descr(num(-c), false, num(c), false)]; }
 else if (t === 2) { c = U.rnd(1, 4); k = U.rnd(1, 3); s = '{' + (c === 1 ? '' : c + '·') + '(−1)^n + ' + k + '/n: n ≥ 1}'; e = { a: function (n) { return (n % 2 ? -c : c) + k / n; }, n0: 1 }; m = num(-c); mi = false; M = fraz(2 * c + k, 2); ma = true; sol = 'I pari danno ' + c + ' + ' + k + '/n, massimo per n = 2. I dispari danno −' + c + ' + ' + k + '/n, che si avvicina a −' + c + ' senza arrivarci.'; D = [descr(m, true, M, true), descr(m, false, num(c), false)]; }
 else if (t === 3) { k = U.rnd(1, 9); s = '{n² − ' + (k === 1 ? '' : k) + 'n: n ∈ ℕ}'; e = { a: function (n) { return n * n - k * n; }, n0: 0 }; var q = Math.floor(k / 2); m = num(q * q - k * q); mi = true; M = '+∞'; ma = false; sol = 'La parabola ha il vertice in ' + fraz(k, 2) + (k % 2 ? ', che non è naturale: si prendono i naturali accanto, ' + q + ' e ' + (q + 1) + ', che danno lo stesso valore ' + m : ': n = ' + q + ' dà ' + m) + '. Poi cresce senza limite.'; D = [descr('−∞', false, '+∞', false), descr(fraz(-k * k, 4), k % 2 === 0, '+∞', false), descr('0', true, '+∞', false), descr(num(1 - k), true, '+∞', false), descr(num(q * q - k * q - 1), true, '+∞', false)]; }
 else if (t === 4) { a = U.rnd(-5, 0); b = a + U.rnd(1, 4); c = b + U.rnd(1, 4); var sx = Math.random() < 0.5; s = (sx ? '[' : ']') + num(a) + ', ' + num(b) + '[ ∪ {' + num(c) + '}'; e = { pezzi: [[a, b, sx, false], [c, c, true, true]] }; m = num(a); mi = sx; M = num(c); ma = true; sol = num(c) + ' sta nell\'insieme ed è più grande di tutto il resto; ' + num(a) + (sx ? ' sta' : ' non sta') + ' nell\'insieme.'; D = [descr(m, sx, num(b), false)]; }
 else { a = U.rnd(2, 6); var Z = Math.random() < 0.5, st = Math.random() < 0.6; s = '{x ∈ ' + (Z ? 'ℤ' : 'ℝ') + ': x² ' + (st ? '<' : '≤') + ' ' + a * a + '}'; k = Z && st ? a - 1 : a; m = num(-k); M = num(k); mi = ma = Z || !st; e = { pezzi: Z ? null : [[-a, a, !st, !st]], interi: Z ? [-k, k] : null }; sol = 'x² ' + (st ? '<' : '≤') + ' ' + a * a + ' vuol dire −' + a + (st ? ' < ' : ' ≤ ') + 'x' + (st ? ' < ' : ' ≤ ') + a + (Z ? ', ma si prendono solo gli interi: da ' + m + ' a ' + M + '.' : '.'); D = [descr(num(-a), !(Z || !st), num(a), !(Z || !st)), descr('0', true, M, ma), descr(num(-a * a), mi, num(a * a), ma), descr(num(-a), false, num(a), true)]; }
 D = D.concat([descr(m, !mi, M, ma), descr(m, mi, M, !ma), descr(m, !mi, M, !ma)]); var r = descr(m, mi, M, ma), o = U.opzioni(r, D.filter(function (x) { return x !== r; }));
 e.tipo = 'sin'; e.tool = 'sin'; e.s = s; e.m = m; e.M = M; e.min = mi; e.max = ma; e.opz = o.opz; e.ok = o.ok; e.testo = 'A = ' + s + '. Che cosa si può dire di A?'; e.sol = sol; return e;
}
function genEps() {
 var c = U.rnd(1, 5), m = U.pick([10, 20, 50, 100, 200]), k = U.rnd(1, 3), a = function (n) { return k * n / (n + c); }, r = c * (k * m - 1), o = U.opzioni(String(r), U.mescola([r + 1, r - 1, k * m, c * k * m, r + c].map(String)));
 return { tipo: 'sep', tool: 'sep', a: a, L: k, m: m, r: r, opz: o.opz, ok: o.ok, testo: 'A = {' + (k === 1 ? '' : k) + 'n/(n + ' + c + '): n ∈ ℕ} ha sup A = ' + k + '. Qual è il più piccolo n il cui elemento è ≥ ' + k + ' − 1/' + m + '?', sol: 'L\'elemento è ' + k + ' − ' + k * c + '/(n + ' + c + '): serve n + ' + c + ' ≥ ' + k * c * m + ', cioè n ≥ ' + r + '.' };
}
function genSepar() {
 var a = U.rnd(-6, 2), b = a + U.rnd(1, 4), t = U.rnd(0, 3), c = t === 0 ? b : t === 3 ? b - 1 : b + U.rnd(1, 4), d = c + U.rnd(1, 5), ap = Math.random() < 0.5, bp = Math.random() < 0.5, dis = Math.random() < 0.4 && t !== 3, A, B, r;
 if (t === 0 && dis && !ap && !bp) ap = true; A = dis ? '{' + num(a) + ', ' + num(b) + '}' : '[' + num(a) + ', ' + num(b) + (ap ? '[' : ']'); B = (bp ? ']' : '[') + num(c) + ', ' + num(d) + ']'; if (b - a < 1) return genSepar();
 r = t === 3 ? 'nessuno: A non è a sinistra di B' : b === c ? 'solo ' + num(b) : 'tutti i numeri di [' + num(b) + ', ' + num(c) + ']';
 var o = U.opzioni(r, U.mescola(['nessuno: A non è a sinistra di B', 'tutti i numeri di [' + num(Math.min(b, c)) + ', ' + num(b === c ? c + 1 : Math.max(b, c)) + ']', 'tutti i numeri di ]' + num(Math.min(b, c)) + ', ' + num(b === c ? c + 1 : Math.max(b, c)) + '[', b === c ? 'nessuno: gli estremi si toccano' : 'solo ' + num(b), 'solo ' + num(c)]));
 return { tipo: 'sse', tool: 'sse', A: A, B: B, dati: { a: a, b: b, c: c, d: d, bIn: dis || !ap, cIn: !bp }, r: r, opz: o.opz, ok: o.ok, testo: 'Quali sono gli elementi separatori tra A = ' + A + ' e B = ' + B + '?', sol: t === 3 ? 'In A ci sono numeri più grandi di alcuni elementi di B: nessun c può stare in mezzo.' : 'c deve essere ≥ sup A = ' + num(b) + ' e ≤ inf B = ' + num(c) + (b === c ? ': resta solo ' + num(b) + '.' : ': estremi compresi, anche quando non stanno negli insiemi.') };
}
function buona(gen) { var e; for (var i = 0; i < 80; i++) { e = gen(); if (e && e.opz.length === 4) return e; } return e; }

/* ================= interfaccia ================= */
function azzera(st, e) { st.ex = e; st.esito = null; st.scelta = undefined; }
function tabella(t, R) { return '<table style="width:100%;font-size:14px;margin-top:8px"><tr>' + t.map(function (x) { return '<th style="text-align:left">' + U.esc(x) + '</th>'; }).join('') + '</tr>' + R.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + U.esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }

function toolDomino(el, opts) {
 var st = U.nuovoStato(), NT = 14; st.D = DOM[0]; st.b = null;
 var sel = U.selettore(DOM.map(function (D) { return [D.id, D.s]; }), 'd1', function (v) { st.D = DOM.filter(function (D) { return D.id === v; })[0]; st.b = null; st.ex = null; upd(); });
 var campo = h('div', { style: 'display:flex;flex-wrap:wrap;gap:10px 4px;padding:18px 6px 10px' });
 var UI = U.struttura(el, 'Domino dell\'induzione', [h('div', { class: 'riga' }, [h('label', { text: 'P(n)' }), sel]), campo, h('div', { class: 'nt', html: 'Ogni tessera è un numero n: bordo <span class="leg" style="background:' + COL.ok + '"></span>verde se P(n) è vera, <span class="leg" style="background:' + COL.no + '"></span>rosso se è falsa. La freccia dice che il passo da n a n + 1 funziona. Premi una tessera per spingerla: cadono tutte quelle a cui si arriva con le frecce.' })],
  [['dda', 'Da dove è vera?'], ['dpa', 'Da dove funziona il passo?'], ['dco', 'Che cosa si conclude?'], ['dso', 'Quale formula?']], nuova, 'Base e passo');
 var esito = U.esitoFn('b1', st, opts);
 function disegna(P, S, giu) {
  campo.innerHTML = ''; for (var n = 0; n <= NT; n++) (function (n) {
   var v = P(n), c = giu.indexOf(n) >= 0; campo.appendChild(h('div', { style: 'display:flex;align-items:center' }, [h('button', { class: 'eb', 'aria-label': n + ': P(' + n + ') ' + (v ? 'vera' : 'falsa') + (c ? ', caduta' : ''), text: String(n), style: 'min-width:34px;height:58px;padding:4px;border:2px solid ' + (v ? COL.ok : COL.no) + ';transition:transform .25s ' + (c ? (n - giu[0]) * 0.06 : 0) + 's;' + (c ? 'transform:rotate(24deg);background:' + COL.ok + ';color:#0b1020' : ''), onclick: function () { if (st.ex) return; st.b = n; upd(); } }), h('span', { text: n < NT && S && S(n) ? '→' : '·', style: 'width:16px;text-align:center;opacity:' + (S && S(n) ? 1 : 0.35) })]));
  })(n);
 }
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito), D = st.D;
  if (e) { if (cop || e.tipo === 'dso') campo.innerHTML = '<div class="nt">' + (cop ? 'Le tessere compaiono dopo la risposta.' : 'Per questa domanda le tessere non servono.') + '</div>'; else if (e.tipo === 'dda') disegna(e.P, null, []); else if (e.tipo === 'dpa') disegna(function (n) { return Math.pow(e.c, n) >= Math.pow(n, e.k); }, function (n) { return n >= e.r; }, []); else { var L = []; if (e.b >= e.m) for (var i = e.b; i <= NT; i++) L.push(i); else L.push(e.b); disegna(function (n) { return L.indexOf(n) >= 0; }, function (n) { return n >= e.m; }, L); }
   UI.kv.innerHTML = U.kvHtml(e.tipo === 'dso' ? [['formula', e.Z[2]]] : e.tipo === 'dco' ? [['base', 'P(' + e.b + ')'], ['passo', 'da n = ' + e.m], ['tessere', 'verdi quelle sicure; sulle altre non si sa niente']] : [['risposta', 'n ≥ ' + e.r]]); UI.extra.innerHTML = e.tipo === 'dso' ? tabella(['n', 'somma'], [1, 2, 3, 4, 5].map(function (n) { var s = 0; for (var k = 1; k <= n; k++) s += e.Z[1](k); return [String(n), f4(s)]; })) : ''; }
  else {
   var C = st.b === null ? [] : cadute(D, st.b, NT), p = primoSempre(D.S, 60), ps = p > 60 ? 'mai' : p === 0 ? 'per ogni n' : 'da n = ' + p; disegna(D.P, D.S, C);
   UI.kv.innerHTML = U.kvHtml([['per il passo basta', D.ps], ['il passo funziona', ps], ['spinta', st.b === null ? 'premi una tessera' : !D.P(st.b) ? 'P(' + st.b + ') è falsa: non si può usare come base' : C.length === 1 ? 'cade solo ' + st.b + ': da lì il passo non funziona' : 'da ' + st.b + ' cadono tutte: P(n) è dimostrata per ogni n ≥ ' + st.b]]); UI.extra.innerHTML = D.nota ? '<div class="nt">' + U.esc(D.nota) + '</div>' : '';
  }
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { azzera(st, buona({ dda: genDa, dpa: genPasso, dco: genConcl, dso: genSomma }[tp])); upd(); }
 upd();
}

function toolFrasi(el, opts) {
 var st = U.nuovoStato(); st.T = [[true, true, false, false], [false, true, true, false], [false, false, false, true]];
 var campo = h('div', { style: 'overflow-x:auto' }), rapidi = h('div', { class: 'riga' }, [['Tutte vere', 1], ['Tutte false', 0], ['A caso', 0.5]].map(function (z) { return h('button', { class: 'eb', text: z[0], onclick: function () { st.T = tabCaso(z[1]); upd(); } }); }));
 var UI = U.struttura(el, 'La tabella dei quantificatori', [rapidi, campo, h('div', { class: 'nt', text: 'P(a, b) = "alla persona a piace il colore b". Premi le caselle per cambiarle e guarda quali frasi restano vere. Prova a rendere vera "a ognuno piace almeno un colore" e falsa "c\'è un colore che piace a tutti".' })],
  [['fta', 'Quale frase è vera?'], ['fne', 'Nega la frase'], ['fin', 'Operazioni con gli insiemi'], ['fbi', 'Binomio di Newton']], nuova, 'Le frasi');
 var esito = U.esitoFn('b1', st, opts);
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito), T = e ? e.T : st.T; rapidi.style.display = e ? 'none' : ''; campo.innerHTML = '';
  if (T) { var t = h('table', { style: 'border-collapse:separate;border-spacing:6px' }); t.appendChild(h('tr', {}, [h('td', {})].concat(COLORI.map(function (c) { return h('th', { text: c, style: 'font-weight:600;font-size:14px' }); })))); T.forEach(function (r, a) { t.appendChild(h('tr', {}, [h('th', { text: CHI[a], style: 'text-align:left;font-size:14px' })].concat(r.map(function (v, b) { return h('td', {}, [h('button', { class: 'eb', 'aria-label': CHI[a] + ', ' + COLORI[b] + ': ' + (v ? 'piace' : 'non piace'), text: v ? '✓' : '✗', style: 'width:58px;height:44px;border:2px solid ' + (v ? COL.ok : COL.no) + ';color:' + (v ? COL.ok : COL.no), onclick: function () { if (st.ex) return; st.T[a][b] = !st.T[a][b]; upd(); } })]); })))); }); campo.appendChild(t); }
  else campo.innerHTML = '<div class="nt">Per questa domanda la tabella non serve.</div>';
  if (T) { UI.kv.innerHTML = ''; UI.extra.innerHTML = tabella(['in simboli', 'a parole', 'qui è'], FR.map(function (F) { return [F[0], F[1], F[2](T) ? 'vera' : 'falsa']; })) + '<div class="nt" style="margin-top:6px">∃a: ∀b fa sempre valere ∀b ∃a, e ∃b: ∀a fa sempre valere ∀a ∃b. Al contrario no.</div>'; }
  else { UI.extra.innerHTML = ''; UI.kv.innerHTML = U.kvHtml([['risposta', e.opz[e.ok]]]); }
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { azzera(st, buona({ fta: genTab, fne: genNega, fin: genIns, fbi: genNewton }[tp])); upd(); }
 upd();
}

function toolSup(el, opts) {
 var st = U.nuovoStato(); st.S = INS[0]; st.eps = 0.2;
 var sel = U.selettore(INS.map(function (S) { return [S.id, S.s]; }), 's1', function (v) { metti(INS.filter(function (S) { return S.id === v; })[0]); });
 var cur = U.cursore('ε', 0.005, 0.5, 0.005, 0.2, '', function (v) { st.eps = v; upd(); });
 function base(V) { G.setBase([V[0], V[1], -1, 1]); }
 function metti(S) { st.ex = null; st.S = S; sel.value = S.id; base(S.vista); upd(); }
 function pezzo(G, p, y) { G.segmento(p[0], y, p[1], y, { col: COL.f, larg: 5 }); [[p[0], p[2]], [p[1], p[3]]].forEach(function (z) { G.punto(z[0], y, { col: z[1] ? COL.f : COL.no }); }); }
 var G = R.crea({ vista: [-0.2, 1.2, -1, 1], titolo: 'insieme disegnato sulla retta dei numeri', disegna: function (G) {
  var e = st.ex, i; if (e && !st.esito) { var c = G.ctx; c.fillStyle = 'rgba(255,255,255,0.7)'; c.font = '15px system-ui,sans-serif'; c.fillText('Il disegno compare dopo la risposta', 14, G.H / 2 - 20); return; }
  if (e && e.tipo === 'sse') { var d = e.dati; pezzo(G, [d.a, d.b, true, d.bIn], 0.3); pezzo(G, [d.c, d.d, d.cIn, true], -0.3); if (d.b <= d.c) G.fasciaX(d.b, d.c === d.b ? d.b + 0.02 : d.c); return; }
  var S = e || st.S; if (S.pezzi) { S.pezzi.forEach(function (p) { pezzo(G, p, 0); }); return; } if (S.interi) { for (i = S.interi[0]; i <= S.interi[1]; i++) G.punto(i, 0, { col: COL.f }); return; }
  if (e && e.tipo === 'sep') { G.fasciaX(e.L - 1 / e.m, e.L); G.vert(e.L, { col: COL.ok, et: 'sup' }); } if (!e) { if (isFinite(S.L)) { G.fasciaX(S.L - st.eps, S.L); G.vert(S.L, { col: COL.ok, et: 'sup' }); } else G.vert(1 / st.eps, { col: COL.g, et: 'R = 1/ε' }); if (isFinite(S.l)) G.vert(S.l, { col: COL.no, et: 'inf' }); }
  if (S.I) pezzo(G, S.I, 0); else for (i = S.n0 || 0; i < 400; i++) { var x = S.a(i); if (x > G.V[0] && x < G.V[1]) G.punto(x, 0, { col: COL.f }); }
  if (!e) { var v = vicino(S, st.eps); if (v) G.punto(v.x, 0, { col: COL.g, et: v.n !== undefined ? 'n = ' + v.n : 'a' }); }
 } });
 var UI = U.struttura(el, 'Sup e inf sulla retta', [h('div', { class: 'riga' }, [h('label', { text: 'insieme A' }), sel]), cur, G.nodo, h('div', { class: 'nt', html: 'L = sup A se nessun elemento supera L e, per ogni ε > 0, nella striscia tra L − ε e L c\'è almeno un elemento: <span class="leg" style="background:' + COL.g + '"></span>il primo che si trova. Stringi ε: se il sup non è raggiunto servono n sempre più grandi. Quando sup A = +∞ la striscia diventa la soglia R = 1/ε.' })],
  [['sin', 'Sup, inf, max, min'], ['sep', 'Quale n basta?'], ['sse', 'Elementi separatori']], nuova, 'Che cosa si sa di A');
 var esito = U.esitoFn('b1', st, opts);
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito), S = st.S; G.aggiorna(); cur.style.display = e ? 'none' : '';
  if (e) UI.kv.innerHTML = U.kvHtml([['risposta', e.opz[e.ok]]]);
  else { var v = vicino(S, st.eps); UI.kv.innerHTML = U.kvHtml([['sup A', S.Ls || (S.L === INF ? '+∞' : f4(S.L))], ['massimo', S.max ? 'sì, il sup sta in A' : 'no'], ['inf A', S.ls || f4(S.l)], ['minimo', S.min ? 'sì, l\'inf sta in A' : 'no'], [S.L === INF ? 'elemento ≥ ' + f4(1 / st.eps) : 'elemento ≥ sup A − ε', v ? (v.n !== undefined ? 'n = ' + v.n + ', cioè ' + f4(v.x) : 'per esempio ' + f4(v.x)) : '—']]); }
  UI.extra.innerHTML = e && e.a && e.tipo === 'sin' ? tabella(['n', 'elemento'], [0, 1, 2, 3, 4, 9, 10, 99, 100].filter(function (n) { return n >= e.n0; }).map(function (n) { return [String(n), f4(e.a(n))]; })) : '';
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { metti(st.S); });
 }
 function nuova(tp) {
  var e = buona({ sin: genSup, sep: genEps, sse: genSepar }[tp]), lo, hi; azzera(st, e);
  if (e.tipo === 'sse') { lo = e.dati.a; hi = e.dati.d; } else if (e.pezzi) { lo = e.pezzi[0][0]; hi = e.pezzi[e.pezzi.length - 1][1]; } else if (e.interi) { lo = e.interi[0]; hi = e.interi[1]; } else if (e.tipo === 'sep') { lo = 0; hi = e.L; } else { var L = []; for (var n = e.n0; n < 12; n++) L.push(e.a(n)); lo = Math.min.apply(null, L); hi = Math.max.apply(null, L); if (e.M !== '+∞' && !e.max) hi = Math.max(hi, e.a(1e6)); if (!e.min) lo = Math.min(lo, e.a(1e6), e.a(1e6 + 1)); }
  var w = (hi - lo) * 0.12 + 0.05; base([lo - w, hi + w]); upd();
 }
 metti(INS[0]);
}

var TOOLS = [
 { id: 'domino', title: 'Domino dell\'induzione', units: ['l4-1', 'l4-2', 'l5-1', 'l5-2', 'l6-1', 'l6-2'] },
 { id: 'frasi', title: 'La tabella dei quantificatori', units: ['l2-1', 'l2-2', 'l1-1', 'l1-2', 'l7-1'] },
 { id: 'sup', title: 'Sup e inf sulla retta', units: ['l9-2', 'l9-1', 'l8-2'] },
 { id: 'dda', title: 'Da dove è vera P(n)', units: ['l5-2'], nascosto: true }, { id: 'dpa', title: 'Da dove funziona il passo', units: ['l5-2'], nascosto: true }, { id: 'dco', title: 'Base e passo', units: ['l4-1'], nascosto: true }, { id: 'dso', title: 'Formule per le somme', units: ['l4-1'], nascosto: true },
 { id: 'fta', title: 'Verità delle frasi', units: ['l2-1'], nascosto: true }, { id: 'fne', title: 'Negare una frase', units: ['l2-1'], nascosto: true }, { id: 'fin', title: 'Operazioni con gli insiemi', units: ['l1-2'], nascosto: true }, { id: 'fbi', title: 'Coefficienti di Newton', units: ['l7-1'], nascosto: true },
 { id: 'sin', title: 'Sup, inf, max, min', units: ['l9-2'], nascosto: true }, { id: 'sep', title: 'La condizione con ε', units: ['l9-2'], nascosto: true }, { id: 'sse', title: 'Elementi separatori', units: ['l8-2'], nascosto: true }
];
var FN = { domino: toolDomino, frasi: toolFrasi, sup: toolSup };
g.AtlasAnB1 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var fn = FN[opts.tool]; if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; } Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); }); },
 _core: { DOM: DOM, FR: FR, INS: INS, SOM: SOM, OPI: OPI, cadute: cadute, primoSempre: primoSempre, vicino: vicino, frase: frase, descr: descr, bin: bin, genDa: genDa, genPasso: genPasso, genConcl: genConcl, genSomma: genSomma, genTab: genTab, genNega: genNega, genIns: genIns, genNewton: genNewton, genSup: genSup, genEps: genEps, genSepar: genSepar, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAnB1;
})(typeof window !== 'undefined' ? window : globalThis);
