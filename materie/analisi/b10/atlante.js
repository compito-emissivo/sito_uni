/* Analisi · Blocco 10 · Laboratori su limsup e liminf (lezioni 67–69).
 * (1) code: i punti di una successione, la coda da n in poi, S_n e I_n che scendono e salgono verso limsup e liminf, striscia ε;
 * (2) parametro: n·p_n − αn con α da muovere;
 * (3) rapporti: rapporti che si alternano, rapporto e radice n-esima nello stesso grafico, raggio di convergenza;
 * (4) funzioni: S(x) e I(x) di una funzione, valori presi infinite volte.
 * Limsup e liminf del catalogo sono scritti a mano e ricontrollati nei test calcolando i termini; il resto è calcolato. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('../core/grafico.js') : null);
var COL = R.COL, h = U.h, INF = Infinity, PI = Math.PI, f3 = function (x) { return x === INF ? '+∞' : x === -INF ? '−∞' : N.fmt(Math.abs(x) < 1e-9 ? 0 : x, 3); };
function mcd(a, b) { return b ? mcd(b, a % b) : Math.abs(a); }
function fraz(p, q) { q = q || 1; if (q < 0) { p = -p; q = -q; } var m = mcd(p, q) || 1; p /= m; q /= m; return (p < 0 ? '−' : '') + Math.abs(p) + (q === 1 ? '' : '/' + q); }
/* numero intero, ±∞ */
function num(n) { return n === INF ? '+∞' : n === -INF ? '−∞' : String(n).replace('-', '−'); }
function piu(n) { return (n < 0 ? ' − ' : ' + ') + Math.abs(n); }
function co(n, s) { return n === 1 ? s : n === -1 ? '−' + s : num(n) + s; }
function meno(n) { return n % 2 ? -1 : 1; }
/* coppia "limsup = …, liminf = …" */
function cop(L, l) { return 'limsup = ' + num(L) + ', liminf = ' + num(l); }

/* ================= catalogo di successioni ================= */
var SUC = [
 { id: 'segno', s: '(−1)^n·(1 + 1/n)', f: function (n) { return meno(n) * (1 + 1 / n); }, L: 1, l: -1, y: [-2.4, 2] },
 { id: 'alt', s: '(−1)^n/n', f: function (n) { return meno(n) / n; }, L: 0, l: 0, y: [-1.2, 0.8] },
 { id: 'cos', s: 'cos(nπ/3) + 2/n', f: function (n) { return Math.cos(n * PI / 3) + 2 / n; }, L: 1, l: -1, y: [-1.6, 2.8] },
 { id: 'cresce', s: '1 − 1/n', f: function (n) { return 1 - 1 / n; }, L: 1, l: 1, y: [-0.3, 1.4] },
 { id: 'meta', s: 'n·(1 + (−1)^n)/10', f: function (n) { return n * (1 + meno(n)) / 10; }, L: INF, l: 0, y: [-1, 9] },
 { id: 'seni', s: 'sen n', f: Math.sin, L: 1, l: -1, y: [-1.5, 1.5], nota: 'I valori di sen n si avvicinano quanto si vuole a 1 e a −1 senza raggiungerli.' },
 { id: 'smorza', s: 'sen(n)·(1 + 8/n)', f: function (n) { return Math.sin(n) * (1 + 8 / n); }, L: 1, l: -1, y: [-3.5, 8] },
 { id: 'scende', s: '(−1)^n·3 − n/5', f: function (n) { return meno(n) * 3 - n / 5; }, L: -INF, l: -INF, y: [-12, 4] }
];
/* sup e inf della coda da n in poi: il massimo di molti termini, oppure il valore limite se è più grande */
function coda(S, n) { var hi = -INF, lo = INF; for (var k = n; k < n + 2000; k++) { var y = S.f(k); if (y > hi) hi = y; if (y < lo) lo = y; } return { S: Math.max(hi, S.L), I: Math.min(lo, S.l) }; }

/* ================= domande: code ================= */
/* primo k ≥ n con la parità giusta (0 pari, 1 dispari) */
function primo(n, p) { return n % 2 === p ? n : n + 1; }
function genCoda() {
 var t = U.rnd(0, 4), n = U.rnd(3, 12), c = U.rnd(1, 3), d = U.rnd(1, 3), sup = Math.random() < 0.5, k, r, s, sol, D, L = function (a, b) { return [a, b]; };
 if (t === 0 || t === 1) { if (t === 0) c = 0; k = primo(n, sup ? 0 : 1); var z = function (m, sg) { return L(sg * (c * m + d), m); }; r = z(k, sup ? 1 : -1); s = c ? '(−1)^n·(' + c + ' + ' + d + '/n)' : d === 1 ? '(−1)^n/n' : d + '(−1)^n/n'; D = [z(k === n ? n + 1 : n, sup ? 1 : -1), z(k === n ? n + 1 : n, sup ? -1 : 1), L(sup ? c : -c, 1), z(k, sup ? -1 : 1), z(k + 2, sup ? 1 : -1)]; sol = 'I termini ' + (sup ? 'positivi sono quelli con n pari' : 'negativi sono quelli con n dispari') + '. Il primo nella coda è n = ' + k + ', e i successivi sono più vicini a ' + num(sup ? c : -c) + '.'; }
 else if (t === 2) { c = U.rnd(1, 4); s = c + ' − ' + d + '/n'; r = sup ? L(c, 1) : L(c * n - d, n); D = [sup ? L(c * n - d, n) : L(c, 1), L(c * n + d, n), L(c * (n + 1) - d, n + 1), L(c - d, 1), L(0, 1)]; sol = 'La successione cresce verso ' + c + ' senza raggiungerlo: ' + (sup ? 'il sup di ogni coda è ' + c + '.' : 'l\'inf della coda è il suo primo termine.'); }
 else if (t === 3) { var b = 2 * U.rnd(3, 7), v = b / 2; s = 'n² − ' + b + 'n'; sup = false; k = Math.max(n, v); r = L(k * k - b * k, 1); D = [L(-v * v, 1), L(n * n - b * n, 1), L(0, 1), L((k + 1) * (k + 1) - b * (k + 1), 1), L(-v * v - v, 1), L((k + 2) * (k + 2) - b * (k + 2), 1)]; sol = n <= v ? 'Il minimo di n² − ' + b + 'n è in n = ' + v + ', che sta nella coda.' : 'Il minimo sarebbe in n = ' + v + ', che è fuori dalla coda: da n = ' + n + ' in poi la successione cresce.'; }
 else { s = (d === 1 ? '' : d) + 'cos(nπ/2)/n'; k = n; while (k % 4 !== (sup ? 0 : 2)) k++; r = L(sup ? d : -d, k); D = [L(sup ? d : -d, n), L(0, 1), L(sup ? d : -d, k + 2), L(sup ? -d : d, k + 2), L(sup ? d : -d, k + 4), L(sup ? 1 : -1, 1)]; sol = 'cos(nπ/2) vale ' + (sup ? '1 per n multiplo di 4' : '−1 per n = 2, 6, 10, …') + '; il primo della coda è n = ' + k + '.'; }
 var o = U.opzioni(fraz(r[0], r[1]), D.map(function (x) { return fraz(x[0], x[1]); }));
 return { tipo: 'csn', tool: 'csn', s: s, n: n, sup: sup, opz: o.opz, ok: o.ok, testo: 'x_n = ' + s + ', n ≥ 1. Quanto vale ' + (sup ? 'S' : 'I') + '_{' + n + '} = ' + (sup ? 'sup' : 'inf') + '{x_k : k ≥ ' + n + '}?', sol: sol };
}
function genLs() {
 var t = U.rnd(0, 6), a = U.rnd(1, 5), b = U.rnd(1, 6), c = U.rnd(1, 4), s, L, l, D = [], sol;
 if (t === 0) { var d = U.pick([-1, 1]) * U.rnd(1, 4), m = Math.abs(d); a = U.rnd(-3, 4); s = (a ? num(a) + (d < 0 ? ' − ' : ' + ') : d < 0 ? '−' : '') + (m === 1 ? '' : m) + '(−1)^n + ' + b + '/n'; L = a + m; l = a - m; D = [[a + m + b, a - m], [m, -m], [a + m, a], [a - m, a - m]]; sol = b + '/n → 0. Sui pari il limite è ' + num(a + d) + ', sui dispari ' + num(a - d) + '.'; }
 else if (t === 1) { s = '(' + (a === 1 ? '' : a) + '(−1)^n·n + ' + b + ')/(' + (c === 1 ? '' : c) + 'n + ' + U.rnd(1, 5) + ')'; if (a % c) return genLs(); L = a / c; l = -L; D = [[L, 0], [INF, -INF], [a + b, b - a], [L, L], [2 * L, -2 * L]]; sol = 'Sui pari il limite è ' + num(L) + ', sui dispari ' + num(l) + ', e ogni termine sta tra le due frazioni.'; }
 else if (t === 2) { b = U.pick([a, a, a + U.rnd(1, 3), Math.max(1, a - 1)]); var sg = U.pick([-1, 1]); s = 'n·(' + num(sg * b) + ' + ' + (a === 1 ? '' : a) + '(−1)^n)'; var u = sg * b + a, v = sg * b - a, q = function (x) { return x > 0 ? INF : x < 0 ? -INF : 0; }; L = q(u); l = q(v); D = [[INF, -INF], [INF, 0], [0, -INF], [u, v], [INF, INF], [-INF, -INF]]; sol = 'Sui pari vale ' + (u ? co(u, 'n') : '0') + ', sui dispari ' + (v ? co(v, 'n') : '0') + '.'; }
 else if (t === 3) { a = U.rnd(2, 5); s = a + '^{n(−1)^n}'; L = INF; l = 0; D = [[INF, -INF], [a, 1], [INF, 1], [INF, INF], [1, 0]]; sol = 'Sui pari è ' + a + '^n → +∞, sui dispari 1/' + a + '^n → 0. I termini sono tutti positivi.'; }
 else if (t === 4) { a = U.rnd(1, 5); var z = U.pick(['cos(nπ/3)', 'sen(nπ/2)', 'cos(nπ/2)', 'cos(2nπ/3)']); s = (a === 1 ? '' : 2 * a) + z + ' + ' + b + '/n'; if (a === 1 && z === 'cos(2nπ/3)') return genLs(); a = a === 1 ? 1 : 2 * a; L = a; l = z === 'cos(2nπ/3)' ? -a / 2 : -a; D = [[a, z === 'cos(2nπ/3)' ? -a : 0], [a + b, l], [a / 2 === Math.floor(a / 2) ? a / 2 : 0, l], [INF, -INF], [0, 0]]; sol = b + '/n → 0 non conta. ' + z + ' prende infinite volte il valore 1 e infinite volte il valore ' + (z === 'cos(2nπ/3)' ? '−1/2, che è il suo minimo.' : '−1.'); }
 else if (t === 5) { sg = U.pick([-1, 1]); s = (sg < 0 ? '−' : '') + 'n² + ' + (a === 1 ? '' : a) + 'n(−1)^n'; L = l = sg * INF; D = [[INF, -INF], [0, -INF], [INF, 0], [a, -a], [-L, -L]]; sol = 'n² cresce più in fretta di ' + (a === 1 ? '' : a) + 'n: il limite esiste.'; }
 else { s = '(−1)^n·' + (a === 1 ? '' : a) + 'n/(n² + ' + b + ')'; L = l = 0; D = [[a, -a], [INF, -INF], [1, -1], [a, 0], [0, -a]]; sol = 'Il modulo tende a 0, quindi il limite è 0.'; }
 var o = U.opzioni(cop(L, l), U.mescola(D.map(function (x) { return cop(x[0], x[1]); }))); return { tipo: 'cls', tool: 'cls', s: s, L: L, l: l, opz: o.opz, ok: o.ok, testo: 'x_n = ' + s + ', n ≥ 1. Quanto valgono limsup e liminf?', sol: sol };
}
var CL = { D: 'è vera definitivamente', F: 'è vera frequentemente ma non definitivamente', N: 'è vera al più per un numero finito di n' };
/* E + e/n confrontato con y: vero definitivamente? */
function defin(E, e, op, y) { var d = E - y; if (Math.abs(d) < 1e-9) d = e; return op === '≤' ? d < 0 : d > 0; }
function genDf() {
 var c = U.rnd(-2, 3), d = U.rnd(1, 3), e = U.pick([-1, 1]) * U.rnd(1, 3), L = c + d, l = c - d, s = (c ? num(c) + ' + ' : '') + (d === 1 ? '' : d) + '(−1)^n' + piu(e) + '/n', P = [];
 [L, l, c].forEach(function (y) { [-0.1, 0, 0.1].forEach(function (z) { ['≤', '≥'].forEach(function (op) { var v = Math.round((y + z) * 10) / 10, a = defin(L, e, op, v), b = defin(l, e, op, v); P.push({ op: op, y: v, s: 'x_n ' + op + ' ' + String(v).replace('-', '−').replace('.', ','), cl: a && b ? 'D' : a || b ? 'F' : 'N' }); }); }); });
 var cl = U.pick(['D', 'F', 'F', 'N']), q = U.mescola(P), G = q.filter(function (x) { return x.cl === cl; })[0], D = q.filter(function (x) { return x.cl !== cl; }), alt = []; D.forEach(function (x) { if (alt.length < 3 && !alt.some(function (z) { return z.s === x.s; })) alt.push(x); }); if (!G || alt.length < 3) return genDf();
 var o = U.opzioni(G.s, alt.map(function (x) { return x.s; })); return { tipo: 'cdf', tool: 'cdf', s: s, c: c, d: d, e: e, L: L, l: l, G: G, opz: o.opz, ok: o.ok, testo: 'x_n = ' + s + ', n ≥ 1. Quale disuguaglianza ' + CL[cl] + '?', sol: 'limsup = ' + num(L) + ' (n pari) e liminf = ' + num(l) + ' (n dispari), avvicinati ' + (e > 0 ? 'da sopra' : 'da sotto') + '. ' + G.s + ' vale ' + (cl === 'D' ? 'da un certo n in poi, sui pari e sui dispari.' : cl === 'F' ? 'su infiniti n, ma solo per una delle due parità.' : 'su nessuna delle due parità, da un certo n in poi.') };
}

/* ================= parametro ================= */
var PAT = [
 { id: 's4', s: 'sen(nπ/4)', f: function (n) { return Math.sin(n * PI / 4); }, m: -1, M: 1, per: 8, nM: 'n = 2 + 8k', nm: 'n = 6 + 8k' },
 { id: 'c3', s: 'cos(nπ/3)', f: function (n) { return Math.cos(n * PI / 3); }, m: -1, M: 1, per: 6, nM: 'n = 6k', nm: 'n = 3 + 6k' },
 { id: 's2', s: 'sen(nπ/2)', f: function (n) { return Math.sin(n * PI / 2); }, m: -1, M: 1, per: 4, nM: 'n = 1 + 4k', nm: 'n = 3 + 4k' },
 { id: 'mu', s: '(−1)^n', f: meno, m: -1, M: 1, per: 2, nM: 'n pari', nm: 'n dispari' },
 { id: 'q4', s: 'sen²(nπ/4)', f: function (n) { return Math.pow(Math.sin(n * PI / 4), 2); }, m: 0, M: 1, per: 4, nM: 'n = 2 + 4k', nm: 'n = 4k' },
 { id: 'c23', s: 'cos(2nπ/3)', f: function (n) { return Math.cos(2 * n * PI / 3); }, m: -0.5, M: 1, per: 3, nM: 'n = 3k', nm: 'n non multiplo di 3' }
];
function lsPar(K, P, a) { var q = function (x) { return Math.abs(x) < 1e-9 ? 0 : x > 0 ? INF : -INF; }; return { L: q(K * P.M - a), l: q(K * P.m - a) }; }
function dec(x) { return String(Math.round(x * 100) / 100).replace('-', '−').replace('.', ','); }
function xpar(K, P, a) { return (K === 1 ? '' : K) + 'n·' + P.s + (a === null ? ' − αn' : a === 0 ? '' : (a < 0 ? ' + ' : ' − ') + (Math.abs(a) === 1 ? '' : dec(Math.abs(a))) + 'n'); }
function genPl() {
 var P = U.pick(PAT), K = 2 * U.rnd(1, 2), a = U.pick([K * P.M, K * P.M, K * P.m, K * P.m, K * P.M + U.rnd(1, 2), K * P.m - U.rnd(1, 2), K * P.m + 1, 1]), r = lsPar(K, P, a), s = xpar(K, P, a), D = [[INF, -INF], [INF, 0], [0, -INF], [INF, INF], [-INF, -INF], [K * P.M - a, K * P.m - a]].map(function (z) { return cop(z[0], z[1]); }), o = U.opzioni(cop(r.L, r.l), U.mescola(D));
 return { tipo: 'pls', tool: 'pls', P: P, K: K, a: a, s: s, opz: o.opz, ok: o.ok, testo: 'x_n = ' + s + '. Quanto valgono limsup e liminf?', sol: 'Per ' + P.nM + ' vale ' + (K * P.M - a ? co(K * P.M - a, 'n') : '0') + ', per ' + P.nm + ' vale ' + (K * P.m - a ? co(K * P.m - a, 'n') : '0') + ': sono il valore più grande e quello più piccolo.' };
}
function genPi() {
 var P = U.pick(PAT), K = 2 * U.rnd(1, 3), M = K * P.M, m = K * P.m, t = U.rnd(0, 4), d = dec, r, D, ch = ['il limite esiste (finito o infinito)', 'limsup x_n = +∞', 'liminf x_n = −∞', 'limsup x_n = 0', 'liminf x_n = 0'][t], due = 'α < ' + d(m) + ' oppure α > ' + d(M);
 if (t === 0) { r = due; D = ['α ≤ ' + d(m) + ' oppure α ≥ ' + d(M), d(m) + ' < α < ' + d(M), 'per nessun α', 'α > ' + d(M)]; } else if (t === 1) { r = 'α < ' + d(M); D = ['α ≤ ' + d(M), 'α < ' + d(m), 'α > ' + d(M), due]; } else if (t === 2) { r = 'α > ' + d(m); D = ['α ≥ ' + d(m), 'α > ' + d(M), 'α < ' + d(m), due]; } else if (t === 3) { r = 'α = ' + d(M); D = ['α = ' + d(m), 'α ≥ ' + d(M), 'per nessun α', d(m) + ' < α < ' + d(M)]; } else { r = 'α = ' + d(m); D = ['α = ' + d(M), 'α ≤ ' + d(m), 'per nessun α', d(m) + ' < α < ' + d(M)]; }
 var o = U.opzioni(r, D); return { tipo: 'pli', tool: 'pli', P: P, K: K, t: t, opz: o.opz, ok: o.ok, testo: 'x_n = ' + xpar(K, P, null) + '. Per quali α reali ' + ch + '?', sol: 'Il massimo di ' + K + P.s + ' è ' + d(M) + ', il minimo ' + d(m) + '. Il segno di ' + d(M) + ' − α decide il limsup, quello di ' + d(m) + ' − α il liminf.' };
}

/* ================= rapporti e raggio ================= */
var COP = [[2, 1, 8, 1, 4, 1], [1, 2, 8, 1, 2, 1], [1, 4, 1, 1, 1, 2], [2, 1, 18, 1, 6, 1], [3, 1, 12, 1, 6, 1], [1, 2, 9, 2, 3, 2], [1, 9, 1, 1, 1, 3], [4, 1, 9, 1, 6, 1], [1, 1, 4, 1, 2, 1], [1, 3, 3, 4, 1, 2], [2, 9, 2, 1, 2, 3], [1, 8, 1, 2, 1, 4], [3, 1, 27, 1, 9, 1]];
/* a_n con a_1 = 1 e rapporti p, q, p, q, …: logaritmo (per non uscire dai numeri rappresentabili) */
function logA(p, q, n) { var k = n - 1; return Math.ceil(k / 2) * Math.log(p) + Math.floor(k / 2) * Math.log(q); }
function genRa() {
 var z = U.pick(COP), p = [z[0], z[1]], q = [z[2], z[3]], r = [z[4], z[5]], sc = Math.random() < 0.5, t = sc ? q : p, w = sc ? p : q, me = [p[0] * q[1] + q[0] * p[1], 2 * p[1] * q[1]], pr = [p[0] * q[0], p[1] * q[1]], o = U.opzioni(fraz(r[0], r[1]), U.mescola([p, q, me, pr].map(function (x) { return fraz(x[0], x[1]); })));
 return { tipo: 'rra', tool: 'rra', p: t[0] / t[1], q: w[0] / w[1], opz: o.opz, ok: o.ok, testo: 'a₁ = 1 e i rapporti a_{n+1}/a_n sono ' + [t, w, t, w].map(function (x) { return fraz(x[0], x[1]); }).join(', ') + ', … A che cosa tende ⁿ√a_n?', sol: 'Ogni due passi si moltiplica per ' + fraz(pr[0], pr[1]) + ': a_n cresce come la potenza n-esima di √' + (pr[0] % pr[1] ? '(' + fraz(pr[0], pr[1]) + ')' : fraz(pr[0], pr[1])) + ' = ' + fraz(r[0], r[1]) + '. Sta tra liminf e limsup dei rapporti.' };
}
var FATE = ['tende a 0', 'tende a +∞', 'è limitata e non ha limite', 'è illimitata e non tende a +∞'];
function genFa() {
 var F = [[1, 2], [1, 3], [2, 3], [3, 2], [2, 1], [3, 1], [3, 4], [4, 3], [5, 2], [2, 5], [1, 4], [4, 1]], p = U.pick(F), q = U.pick(F); if (p === q) return genFa(); if (Math.random() < 0.35) q = [p[1], p[0]]; var a = p[0] * q[0], b = p[1] * q[1], k = a < b ? 0 : a > b ? 1 : 2, o = U.opzioni(FATE[k], FATE);
 return { tipo: 'rfa', tool: 'rfa', p: p[0] / p[1], q: q[0] / q[1], opz: o.opz, ok: o.ok, testo: 'a₁ = 1 e i rapporti a_{n+1}/a_n sono ' + [p, q, p, q].map(function (x) { return fraz(x[0], x[1]); }).join(', ') + ', … Allora a_n:', sol: 'Ogni due passi si moltiplica per ' + fraz(p[0], p[1]) + ' · ' + fraz(q[0], q[1]) + ' = ' + fraz(a, b) + (k === 2 ? ': la successione prende sempre gli stessi due valori.' : k ? ' > 1.' : ' < 1.') };
}
function genRg() {
 var t = U.rnd(0, 4), a = U.rnd(2, 6), b = U.rnd(2, 6), r, s, D, sol, c; if (a === b) return genRg(); var mx = Math.max(a, b), mi = Math.min(a, b);
 if (t === 0) { s = 'Σ a_k x^k con a_k = ' + a + '^k per k pari e a_k = ' + b + '^k per k dispari'; r = [1, mx]; D = [[1, mi], [mx, 1], [1, a * b], [1, a + b], [2, a + b]]; c = function (k) { return k % 2 ? k * Math.log(b) : k * Math.log(a); }; sol = 'ᵏ√a_k vale ' + a + ' oppure ' + b + ': il limsup è ' + mx + '.'; }
 else if (t === 1) { s = 'Σ ' + a * a + '^n·x^{2n}'; r = [1, a]; D = [[1, a * a], [a, 1], [1, 2 * a], [a * a, 1], [1, 1]]; c = function (k) { return k % 2 ? -INF : k / 2 * Math.log(a * a); }; sol = 'Per k = 2n il coefficiente è ' + a * a + '^{k/2} = ' + a + '^k, per k dispari è 0.'; }
 else if (t === 2) { a = U.rnd(2, 3); s = 'Σ ' + a * a * a + '^n·x^{3n}'; r = [1, a]; D = [[1, a * a * a], [a, 1], [1, 3 * a], [1, 1], [1, a * a]]; c = function (k) { return k % 3 ? -INF : k / 3 * Math.log(a * a * a); }; sol = 'Per k = 3n il coefficiente è ' + a * a * a + '^{k/3} = ' + a + '^k, gli altri sono 0.'; }
 else if (t === 3) { s = 'Σ (' + mx + ' + ' + (mi === 1 ? '' : mi) + '(−1)^k)^k·x^k'; r = [1, mx + mi]; D = [[1, mx - mi], [1, mx], [mx + mi, 1], [1, mi], [1, 1]]; c = function (k) { return k * Math.log(k % 2 ? mx - mi : mx + mi); }; sol = 'ᵏ√a_k vale ' + (mx + mi) + ' per k pari e ' + (mx - mi) + ' per k dispari: il limsup è ' + (mx + mi) + '.'; }
 else { s = 'Σ ' + a + '^n·x^{n²}'; r = [1, 1]; D = [[1, a], [a, 1], [1, a * a], [0, 1]]; c = function (k) { var m = Math.round(Math.sqrt(k)); return m * m === k ? m * Math.log(a) : -INF; }; sol = 'Per k = n² il coefficiente è ' + a + '^n, e la radice k-esima è ' + a + '^{1/n} → 1. Gli altri sono 0.'; }
 var o = U.opzioni(fraz(r[0], r[1]), U.mescola(D.map(function (x) { return fraz(x[0], x[1]); }))); return { tipo: 'rrg', tool: 'rrg', s: s, logc: c, R: r[0] / r[1], opz: o.opz, ok: o.ok, testo: 'Qual è il raggio di convergenza di ' + s + '?', sol: sol + ' R = 1/limsup = ' + fraz(r[0], r[1]) + '.' };
}

/* ================= funzioni ================= */
/* p: 'inf' (x → +∞) o 'zero' (x → 0⁺) */
var FUN = [
 { id: 'g1', s: '2x/(x + 3) + sen x', p: 'inf', f: function (x) { return 2 * x / (x + 3) + Math.sin(x); }, L: 3, l: 1, vista: [0, 60, -1, 4] },
 { id: 'g2', s: 'x·sen x', p: 'inf', f: function (x) { return x * Math.sin(x); }, L: INF, l: -INF, vista: [0, 60, -60, 60] },
 { id: 'g3', s: '(1 + 6/x)·cos x', p: 'inf', f: function (x) { return (1 + 6 / x) * Math.cos(x); }, L: 1, l: -1, vista: [1, 61, -4, 4] },
 { id: 'g4', s: 'x + x·cos x', p: 'inf', f: function (x) { return x + x * Math.cos(x); }, L: INF, l: 0, vista: [0, 60, -15, 120] },
 { id: 'g5', s: 'e^(−x/10)·sen x', p: 'inf', f: function (x) { return Math.exp(-x / 10) * Math.sin(x); }, L: 0, l: 0, vista: [0, 60, -1, 1] },
 { id: 'z1', s: 'sen(1/x)', p: 'zero', f: function (x) { return Math.sin(1 / x); }, L: 1, l: -1, vista: [0, 0.6, -1.6, 1.6] },
 { id: 'z2', s: '(1 + x)·cos(1/x) + 4x', p: 'zero', f: function (x) { return (1 + x) * Math.cos(1 / x) + 4 * x; }, L: 1, l: -1, vista: [0, 0.6, -2, 4] },
 { id: 'z3', s: 'sen(1/x)/x', p: 'zero', f: function (x) { return Math.sin(1 / x) / x; }, L: INF, l: -INF, vista: [0, 0.6, -40, 40] }
];
/* S(x), I(x): campioni della coda, con il valore limite se è più estremo */
function codaF(F, x) { var hi = F.L, lo = F.l, k, y; if (F.p === 'inf') for (k = 0; k <= 4000; k++) { y = F.f(x + k * 0.02); hi = Math.max(hi, y); lo = Math.min(lo, y); } else for (k = 0; k <= 4000; k++) { y = F.f(1 / (1 / x + k * 0.02)); hi = Math.max(hi, y); lo = Math.min(lo, y); } return { S: hi, I: lo }; }
function genFu() {
 var t = U.rnd(0, 5), a = U.rnd(1, 4), b = U.rnd(1, 4), c = U.rnd(1, 5), z = U.pick(['sen', 'cos']), A = a === 1 ? '' : a, s, d = 'x → +∞', L, l, D, sol, f;
 if (t === 0) { var sg = U.pick(['+', '−']); s = '(' + (b === 1 ? '' : b) + 'x + ' + c + ')/(x + ' + (c + 1) + ') ' + sg + ' ' + A + z + ' x'; L = b + a; l = b - a; D = [[a, -a], [b, b], [b - a, b + a], [b + a, b], [INF, -INF]]; sol = 'La frazione ha limite ' + b + ': si somma a ' + a + ' e a −' + a + '.'; }
 else if (t === 1) { s = A + z + '(1/x) + ' + c + 'x'; d = 'x → 0⁺'; L = a; l = -a; D = [[a + c, c - a], [0, 0], [a, 0], [INF, -INF]]; sol = c + 'x → 0, e ' + z + '(1/x) prende infinite volte i valori 1 e −1 vicino a 0.'; }
 else if (t === 2) { b = U.pick([1, 1, 2, 3]); s = 'x·(' + b + ' + ' + z + ' x)'; L = INF; l = b === 1 ? 0 : INF; D = [[INF, -INF], [INF, 0], [INF, INF], [b + 1, b - 1], [INF, 1]]; sol = b === 1 ? 'Dove ' + z + ' x = −1 vale 0, dove ' + z + ' x = 1 vale 2x; per x > 0 non è mai negativa.' : b + ' + ' + z + ' x ≥ ' + (b - 1) + ': il limite è +∞.'; }
 else if (t === 3) { s = A + z + ' x/(x + ' + c + ')'; L = l = 0; D = [[a, -a], [1, -1], [INF, -INF], [a, 0]]; sol = 'Il numeratore è limitato e il denominatore tende a +∞.'; }
 else if (t === 4) { d = 'x → −∞'; s = '(' + (b === 1 ? '' : b) + 'x + ' + c + ')·' + (z === 'sen' ? 'sen x' : 'cos x') + '/(x − ' + c + ')'; L = b; l = -b; D = [[INF, -INF], [0, 0], [b, 0], [1, b === 1 ? 0 : -1], [b + c, -b - c]]; sol = 'La frazione tende a ' + b + ' e ' + z + ' x oscilla tra −1 e 1.'; }
 else { s = 'x²·' + z + ' x − ' + A + 'x'; L = INF; l = -INF; D = [[0, -INF], [-INF, -INF], [1 - a, -1 - a], [INF, 0], [INF, INF]]; sol = 'Dove ' + z + ' x = 1 vale x² − ' + A + 'x → +∞, dove vale −1 è −x² − ' + A + 'x → −∞.'; }
 var o = U.opzioni(cop(L, l), U.mescola(D.map(function (x) { return cop(x[0], x[1]); }))); return { tipo: 'flm', tool: 'flm', s: s, d: d, L: L, l: l, opz: o.opz, ok: o.ok, testo: 'f(x) = ' + s + '. Quanto valgono limsup e liminf per ' + d + '?', sol: sol };
}
function genZe() {
 var a = U.rnd(1, 5), b = U.rnd(-3, 4), c = U.rnd(1, 4), L = b + a, l = b - a, t = U.rnd(0, 2), w = function (x, y, e) { return num(x) + (e ? ' ≤ l ≤ ' : ' < l < ') + num(y); }, s, r, D, sol;
 if (t === 0) { s = (a === 1 ? '' : a) + 'cos x' + (b ? piu(b) : '') + ' + ' + c + '/x'; r = w(l, L); D = [w(l, L, 1), w(-a, a), w(l, L + c), 'per ogni l reale', 'solo l = ' + num(b)]; sol = 'limsup = ' + num(L) + ' e liminf = ' + num(l) + ': il teorema dà i valori strettamente compresi.'; }
 else if (t === 1) { s = 'x·sen x' + (b ? piu(b) : ' + 1') + 'x/(x + 1)'; r = 'per ogni l reale'; D = ['−1 < l < 1', 'solo l = 0', 'l ≥ 0', w(l, L)]; sol = 'x·sen x non è limitata né sopra né sotto: limsup = +∞, liminf = −∞.'; }
 else { s = 'x·(1 + sen x) + ' + (a === 1 ? '' : a) + 'x/(x + ' + c + ')'; r = 'l > ' + a; D = ['l > 0', 'per ogni l reale', 'l ≥ ' + a, 'l > ' + (a + 1), 'l < ' + a]; sol = 'liminf = 0 + ' + a + ' (dove sen x = −1) e limsup = +∞.'; }
 var o = U.opzioni(r, D); return { tipo: 'fze', tool: 'fze', s: s, t: t, opz: o.opz, ok: o.ok, testo: 'f(x) = ' + s + ', x > 0. Per quali l il teorema degli zeri generalizzato garantisce z_n → +∞ con f(z_n) = l?', sol: sol };
}
function buona(gen) { var e; for (var i = 0; i < 80; i++) { e = gen(); if (e && e.opz.length === 4) return e; } return e; }

/* ================= interfaccia ================= */
function azzera(st, e) { st.ex = e; st.esito = null; st.scelta = undefined; }
function nota(G, s) { var c = G.ctx; c.fillStyle = 'rgba(255,255,255,0.7)'; c.font = '15px system-ui,sans-serif'; c.fillText(s, 14, G.H / 2 - 14); }
var GIALLO = '#ffd24a', LEG = function (c) { return '<span class="leg" style="background:' + c + '"></span>'; };
/* scrittura di una successione → funzione di n (per il disegno delle domande) */
function leggi(s) { return Function('n', 'var P=Math.PI;return ' + s.replace(/−/g, '-').replace(/\(-1\)\^n/g, '(n%2?-1:1)').replace(/(sen|cos)\(([^)]*)\)/g, function (m, a, b) { return 'Math.' + (a === 'sen' ? 'sin' : 'cos') + '(' + b.replace('π', '*P').replace(/^(\d)n/, '$1*n') + ')'; }).replace(/\{/g, '(').replace(/\}/g, ')').replace(/·/g, '*').replace(/n²/g, '(n*n)').replace(/\^/g, '**').replace(/(\d|\))(n|\(|Math)/g, '$1*$2').replace(/n\(/g, 'n*(')); }

function toolCode(el, opts) {
 var st = U.nuovoStato(); st.S = SUC[0]; st.n = 6; st.eps = 0.3; st.str = false;
 var sel = U.selettore(SUC.map(function (S) { return [S.id, S.s]; }), 'segno', function (v) { metti(SUC.filter(function (S) { return S.id === v; })[0]); });
 var cur = U.cursore('n', 1, 40, 1, 6, '', function (v) { st.n = v; upd(); }), ceps = U.cursore('ε', 0.05, 1, 0.05, 0.3, '', function (v) { st.eps = v; upd(); });
 var chk = h('input', { type: 'checkbox' }); chk.onchange = function () { st.str = chk.checked; upd(); }; var lab = h('label', { class: 'riga', style: 'cursor:pointer' }, [chk, h('span', { text: 'mostra la striscia L − ε, L + ε attorno al limsup' })]);
 var G = R.crea({ vista: [0, 42, -2.4, 2], titolo: 'successione con sup e inf delle code', disegna: function (G) {
  var e = st.ex, i, f; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; }
  if (e) { f = leggi(e.s); var M = Math.ceil(Math.min(400, G.V[1])); if (e.tipo === 'csn') G.fasciaX(e.n - 0.5, 1e5); else { if (isFinite(e.L)) G.oriz(e.L, { col: COL.no, et: 'limsup', tratt: true }); if (isFinite(e.l) && e.l !== e.L) G.oriz(e.l, { col: COL.ok, et: 'liminf', tratt: true }); } if (e.G) G.oriz(e.G.y, { col: GIALLO }); for (i = 1; i <= M; i++) G.punto(i, f(i), { col: COL.f, r: 4 }); return; }
  var S = st.S; G.fasciaX(st.n - 0.5, 1e5); if (st.str && isFinite(S.L)) G.fasciaY(S.L - st.eps, S.L + st.eps); if (isFinite(S.L)) G.oriz(S.L, { col: COL.no, tratt: true }); if (isFinite(S.l) && S.l !== S.L) G.oriz(S.l, { col: COL.ok, tratt: true });
  var Mx = Math.ceil(Math.min(300, Math.max(5, G.V[1]))); for (i = 1; i <= Mx; i++) { var c = i === st.n || Mx < 60 ? coda(S, i) : null; if (c) { if (isFinite(c.S)) G.segmento(i, c.S, i + 1, c.S, { col: COL.no, larg: i === st.n ? 5 : 2 }); if (isFinite(c.I)) G.segmento(i, c.I, i + 1, c.I, { col: COL.ok, larg: i === st.n ? 5 : 2 }); } } for (i = 1; i <= Mx; i++) G.punto(i, S.f(i), { col: i >= st.n ? COL.f : COL.gr, r: 4 });
 } });
 var UI = U.struttura(el, 'Le code della successione', [h('div', { class: 'riga' }, [h('label', { text: 'x_n' }), sel]), cur, G.nodo, lab, ceps, h('div', { class: 'nt', html: 'Azzurri: i termini della coda da n in poi. ' + LEG(COL.no) + ' S_n, il sup della coda: può solo scendere. ' + LEG(COL.ok) + ' I_n, l\'inf della coda: può solo salire. Muovi n e guarda dove si fermano: lì ci sono limsup e liminf.' })],
  [['csn', 'Sup e inf di una coda'], ['cls', 'Calcola limsup e liminf'], ['cdf', 'Definitivamente o frequentemente?']], nuova, 'Che cosa si legge');
 var esito = U.esitoFn('b10', st, opts);
 function upd() {
  var e = st.ex, cop1 = !!(e && !st.esito), S = st.S, c, k; G.aggiorna(); [cur, lab].forEach(function (x) { x.style.display = e ? 'none' : ''; }); ceps.style.display = !e && st.str ? '' : 'none';
  if (e) UI.kv.innerHTML = U.kvHtml([['risposta', e.opz[e.ok]]].concat(e.tipo === 'csn' ? [['nel grafico', 'la fascia è la coda da n = ' + e.n]] : e.G ? [['retta gialla', e.G.s]] : []));
  else { c = coda(S, st.n); var r = [['x_' + st.n, f3(S.f(st.n))], ['S_' + st.n + ', sup della coda', c.S === INF ? '+∞: non è limitata sopra' : f3(c.S)], ['I_' + st.n + ', inf della coda', c.I === -INF ? '−∞: non è limitata sotto' : f3(c.I)], ['limsup', f3(S.L)], ['liminf', f3(S.l)], ['limite', S.L === S.l ? 'esiste: ' + f3(S.L) : 'non esiste']]; if (st.str && isFinite(S.L)) { var ul = 0, q = 0; for (k = 1; k <= 1000; k++) { if (S.f(k) > S.L + st.eps) ul = k; if (S.f(k) >= S.L - st.eps) q++; } r.push(['x_n ≤ L + ε', ul ? 'vero per ogni n > ' + ul : 'vero per ogni n'], ['x_n ≥ L − ε', 'vero per ' + q + ' dei primi 1000 n']); } if (S.nota) r.push(['nota', S.nota]); UI.kv.innerHTML = U.kvHtml(r); }
  UI.extra.innerHTML = ''; UI.dati.classList.toggle('veil', cop1); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { metti(st.S); });
 }
 function metti(S) { st.ex = null; st.S = S; G.setBase([0, 42, S.y[0], S.y[1]]); upd(); }
 function nuova(tp) { var e = buona({ csn: genCoda, cls: genLs, cdf: genDf }[tp]), f, a = INF, b = -INF, i; azzera(st, e); f = leggi(e.s); for (i = e.tipo === 'csn' ? Math.max(1, e.n - 3) : 1; i <= (e.tipo === 'csn' ? e.n + 8 : 24); i++) { var y = f(i); if (Math.abs(y) < 60) { a = Math.min(a, y); b = Math.max(b, y); } } if (!(b > a)) { a = -1; b = 1; } var m = (b - a) * 0.15; G.setBase([0, e.tipo === 'csn' ? e.n + 9 : 25, a - m, b + m]); upd(); }
 metti(SUC[0]);
}

function toolParametro(el, opts) {
 var st = U.nuovoStato(); st.P = PAT[0]; st.a = 0.5;
 var sel = U.selettore(PAT.map(function (P) { return [P.id, 'n·' + P.s + ' − αn']; }), 's4', function (v) { st.P = PAT.filter(function (P) { return P.id === v; })[0]; st.ex = null; G.setBase([0, 42, -45, 45]); upd(); }), cur = U.cursore('α', -2, 2, 0.05, 0.5, '', function (v) { st.a = Math.round(v * 100) / 100; upd(); });
 var G = R.crea({ vista: [0, 42, -45, 45], titolo: 'successione con parametro', disegna: function (G) {
  var e = st.ex, P = st.P, K = 1, a = st.a; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; } if (e) { P = e.P; K = e.K; a = e.tipo === 'pls' ? e.a : e.t === 0 ? K * P.M + 1 : e.t === 1 ? K * P.M - 1 : e.t === 2 ? K * P.m + 1 : e.t === 3 ? K * P.M : K * P.m; }
  G.segmento(0, 0, 400, 400 * (K * P.M - a), { col: COL.no, tratt: true }); G.segmento(0, 0, 400, 400 * (K * P.m - a), { col: COL.ok, tratt: true }); for (var n = 1; n <= Math.min(300, G.V[1]); n++) { var p = P.f(n); G.punto(n, n * (K * p - a), { col: Math.abs(p - P.M) < 1e-9 ? COL.no : Math.abs(p - P.m) < 1e-9 ? COL.ok : COL.f, r: 4 }); }
 } });
 var UI = U.struttura(el, 'Muovi il parametro α', [h('div', { class: 'riga' }, [h('label', { text: 'x_n' }), sel]), cur, G.nodo, h('div', { class: 'nt', html: LEG(COL.no) + ' i termini in cui l\'oscillazione è massima, ' + LEG(COL.ok) + ' quelli in cui è minima: stanno su due rette. Il limsup dipende dalla prima, il liminf dalla seconda. Cerca i valori di α in cui una retta diventa orizzontale.' })], [['pls', 'Calcola limsup e liminf'], ['pli', 'Per quali α?']], nuova, 'Che cosa succede');
 var esito = U.esitoFn('b10', st, opts);
 function upd() {
  var e = st.ex, P = st.P, r = lsPar(1, P, st.a); G.aggiorna(); cur.style.display = e ? 'none' : '';
  UI.kv.innerHTML = U.kvHtml(e ? [['risposta', e.opz[e.ok]]].concat(e.tipo === 'pli' ? [['nel grafico', 'un valore di α che va bene']] : []) : [['per ' + P.nM, r.L === 0 ? 'x_n = 0' : 'x_n = ' + (Math.abs(P.M - st.a) === 1 ? co(P.M - st.a, 'n') : dec(P.M - st.a) + '·n')], ['per ' + P.nm, r.l === 0 ? 'x_n = 0' : 'x_n = ' + (Math.abs(P.m - st.a) === 1 ? co(P.m - st.a, 'n') : dec(P.m - st.a) + '·n')], ['limsup', f3(r.L)], ['liminf', f3(r.l)], ['limite', r.L === r.l ? 'esiste: ' + f3(r.L) : 'non esiste']]);
  UI.extra.innerHTML = ''; UI.dati.classList.toggle('veil', !!(e && !st.esito)); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; G.setBase([0, 42, -45, 45]); upd(); });
 }
 function nuova(tp) { azzera(st, buona({ pls: genPl, pli: genPi }[tp])); G.setBase([0, 30, -70, 70]); upd(); }
 upd();
}

function toolRapporti(el, opts) {
 var st = U.nuovoStato(); st.p = 0.5; st.q = 1.5;
 var cp = U.cursore('p', 0.1, 3, 0.05, 0.5, '', function (v) { st.p = v; upd(); }), cq = U.cursore('q', 0.1, 3, 0.05, 1.5, '', function (v) { st.q = v; upd(); });
 var G = R.crea({ vista: [0, 42, -0.3, 3.2], titolo: 'rapporto e radice n-esima', disegna: function (G) {
  var e = st.ex, n, M = Math.min(400, G.V[1]), p = st.p, q = st.q; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; }
  if (e && e.tipo === 'rrg') { G.oriz(1 / e.R, { col: COL.no, et: 'limsup', tratt: true }); for (n = 1; n <= M; n++) { var c = e.logc(n); G.punto(n, c === -INF ? 0 : Math.exp(c / n), { col: GIALLO, r: 4 }); } return; } if (e) { p = e.p; q = e.q; }
  G.oriz(1, { col: COL.gr, tratt: true }); G.oriz(Math.sqrt(p * q), { col: GIALLO, tratt: true }); for (n = 1; n <= M; n++) { G.punto(n, n % 2 ? p : q, { col: COL.f, r: 4 }); G.punto(n, Math.exp(logA(p, q, n) / n), { col: GIALLO, r: 4 }); }
 } });
 var UI = U.struttura(el, 'Rapporto e radice n-esima', [h('div', { class: 'nt', text: 'a₁ = 1, poi si moltiplica per p, q, p, q, …' }), cp, cq, G.nodo, h('div', { class: 'nt', html: LEG(COL.f) + ' i rapporti a_{n+1}/a_n, ' + LEG(GIALLO) + ' le radici ⁿ√a_n. I rapporti saltano tra due valori, le radici si fermano in mezzo. Prova p = 0,5 e q = 1,5: il rapporto non decide, la radice sì.' })], [['rfa', 'Che cosa fa a_n?'], ['rra', 'Limite della radice'], ['rrg', 'Raggio di convergenza']], nuova, 'Che cosa dicono i criteri');
 var esito = U.esitoFn('b10', st, opts);
 function upd() {
  var e = st.ex, p = st.p, q = st.q, a = Math.min(p, q), b = Math.max(p, q), r = Math.sqrt(p * q), u = Math.abs(p * q - 1) < 1e-9; G.aggiorna(); [cp, cq].forEach(function (x) { x.style.display = e ? 'none' : ''; });
  UI.kv.innerHTML = U.kvHtml(e ? [['risposta', e.opz[e.ok]]].concat(e.tipo === 'rrg' ? [['nel grafico', 'ᵏ√|a_k|: conta il limsup']] : []) : [['liminf dei rapporti', f3(a)], ['limite delle radici', f3(r)], ['limsup dei rapporti', f3(b)], ['criterio del rapporto', b < 1 ? 'limsup < 1: a_n → 0' : a > 1 ? 'liminf > 1: a_n → +∞' : 'non decide'], ['criterio della radice', u ? 'limite 1: non decide' : r < 1 ? 'a_n → 0' : 'a_n → +∞'], ['a_n', u ? (p === 1 ? 'è costante' : 'prende due valori, non ha limite') : r < 1 ? 'tende a 0' : 'tende a +∞']]);
  UI.extra.innerHTML = ''; UI.dati.classList.toggle('veil', !!(e && !st.esito)); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; G.setBase([0, 42, -0.3, 3.2]); upd(); });
 }
 function nuova(tp) { var e = buona({ rfa: genFa, rra: genRa, rrg: genRg }[tp]); azzera(st, e); var m = tp === 'rrg' ? (/n²/.test(e.s) ? 7 : 1 / e.R) : Math.max(e.p, e.q); G.setBase([0, 32, -0.1 * m, 1.2 * m]); upd(); }
 upd();
}

function toolFunzioni(el, opts) {
 var st = U.nuovoStato(); st.F = FUN[0]; st.u = 0.2; st.l = null;
 var sel = U.selettore(FUN.map(function (F) { return [F.id, F.s + (F.p === 'inf' ? ', x → +∞' : ', x → 0⁺')]; }), 'g1', function (v) { metti(FUN.filter(function (F) { return F.id === v; })[0]); });
 var cur = h('input', { type: 'range', min: 0, max: 1, step: 0.005, value: 0.2, style: 'width:100%', 'aria-label': 'posizione di x' }), et = h('div', { class: 'nt', text: 'sposta x verso il punto in cui si fa il limite' }); cur.oninput = function () { st.u = +cur.value; upd(); };
 function ascissa() { var F = st.F, V = F.vista; return F.p === 'inf' ? Math.max(V[0], 0.5) + st.u * (V[1] - V[0]) * 0.9 : V[1] * Math.pow(0.02, st.u); }
 var G = R.crea({ vista: FUN[0].vista, titolo: 'funzione con sup e inf delle code', disegna: function (G) {
  var e = st.ex; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; }
  if (e) { [[e.L, COL.no], [e.l, COL.ok]].forEach(function (z) { if (isFinite(z[0])) G.oriz(z[0], { col: z[1], tratt: true }); }); G.funzione(leggiX(e.s), { col: COL.f, da: e.d === 'x → −∞' ? -INF : 1e-3 }); return; }
  var F = st.F, x = ascissa(), c = codaF(F, x), V = G.V; if (F.p === 'inf') G.fasciaX(x, 1e5); else G.fasciaX(0, x); G.funzione(F.f, { col: COL.f, da: 1e-4, larg: 1.8 }); G.vert(x, { col: COL.x0, et: 'x' }); [[c.S, COL.no, 'S(x)', -8], [c.I, COL.ok, 'I(x)', 17]].forEach(function (z) { if (!isFinite(z[0])) return; G.segmento(F.p === 'inf' ? x : 0, z[0], F.p === 'inf' ? Math.max(x, V[1]) : x, z[0], { col: z[1], larg: 3 }); G.testo(z[2], F.p === 'inf' ? V[1] : x, z[0], z[1], -44, z[3]); });
 } });
 var UI = U.struttura(el, 'Limsup e liminf di una funzione', [h('div', { class: 'riga' }, [h('label', { text: 'f(x)' }), sel]), cur, et, G.nodo, h('div', { class: 'nt', html: 'La fascia è la coda. ' + LEG(COL.no) + ' S(x), il sup dei valori nella coda. ' + LEG(COL.ok) + ' I(x), l\'inf. Se f è continua, ogni valore tra liminf e limsup (estremi esclusi) viene preso infinite volte.' })], [['flm', 'Calcola limsup e liminf'], ['fze', 'Quali valori prende?']], nuova, 'Che cosa si legge');
 var esito = U.esitoFn('b10', st, opts);
 function upd() {
  var e = st.ex, F = st.F, x, c; G.aggiorna(); cur.style.display = et.style.display = e ? 'none' : '';
  if (e) UI.kv.innerHTML = U.kvHtml([['risposta', e.opz[e.ok]]]); else { x = ascissa(); c = codaF(F, x); UI.kv.innerHTML = U.kvHtml([['x', f3(x)], ['S(x)', f3(c.S)], ['I(x)', f3(c.I)], ['limsup', f3(F.L)], ['liminf', f3(F.l)], ['valori presi infinite volte', F.L === F.l ? 'il teorema non ne dà' : F.L === INF && F.l === -INF ? 'tutti i reali' : F.L === INF ? 'ogni l > ' + f3(F.l) : 'ogni l tra ' + f3(F.l) + ' e ' + f3(F.L)]]); }
  UI.extra.innerHTML = ''; UI.dati.classList.toggle('veil', !!(e && !st.esito)); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { metti(st.F); });
 }
 function metti(F) { st.ex = null; st.F = F; G.setBase(F.vista); upd(); }
 function nuova(tp) { var e = buona({ flm: genFu, fze: genZe }[tp]), f, a = INF, b = -INF, V, i; azzera(st, e); f = leggiX(e.s); V = e.d === 'x → 0⁺' ? [0, 0.5] : e.d === 'x → −∞' ? [-60, 0] : [0, 60]; for (i = 1; i < 200; i++) { var y = f(V[0] + (V[1] - V[0]) * i / 200); if (Math.abs(y) < 60) { a = Math.min(a, y); b = Math.max(b, y); } } var m = (b - a) * 0.12 + 0.1; G.setBase([V[0], V[1], a - m, b + m]); upd(); }
 metti(FUN[0]);
}
/* scrittura di una funzione di x → funzione */
function leggiX(s) { return Function('x', 'return ' + s.replace(/−/g, '-').replace(/(sen|cos)\(1\/x\)/g, function (m, a) { return a === 'sen' ? 'SIN(1/x)' : 'COS(1/x)'; }).replace(/sen x/g, 'SIN(x)').replace(/cos x/g, 'COS(x)').replace(/·/g, '*').replace(/x²/g, '(x*x)').replace(/(\d)(x|\(|SIN|COS)/g, '$1*$2').replace(/SIN/g, 'Math.sin').replace(/COS/g, 'Math.cos')); }

var TOOLS = [
 { id: 'code', title: 'Le code della successione', units: ['l67-1', 'l67-2', 'l68-1', 'l67-3'] },
 { id: 'parametro', title: 'Muovi il parametro α', units: ['l68-2'] },
 { id: 'rapporti', title: 'Rapporto e radice n-esima', units: ['l68-3'] },
 { id: 'funzioni', title: 'Limsup di una funzione', units: ['l69-1', 'l69-2', 'l69-3'] },
 { id: 'csn', title: 'Sup e inf di una coda', units: ['l67-1'], nascosto: true }, { id: 'cls', title: 'Calcolo di limsup e liminf', units: ['l68-1'], nascosto: true }, { id: 'cdf', title: 'Definitivamente e frequentemente', units: ['l67-2'], nascosto: true },
 { id: 'pls', title: 'Limsup con un termine lineare', units: ['l68-2'], nascosto: true }, { id: 'pli', title: 'Valori del parametro', units: ['l68-2'], nascosto: true },
 { id: 'rfa', title: 'Rapporti alternati', units: ['l68-3'], nascosto: true }, { id: 'rra', title: 'Radice n-esima', units: ['l68-3'], nascosto: true }, { id: 'rrg', title: 'Raggio con il limsup', units: ['l68-3'], nascosto: true },
 { id: 'flm', title: 'Limsup di funzioni', units: ['l69-2'], nascosto: true }, { id: 'fze', title: 'Zeri generalizzato', units: ['l69-3'], nascosto: true }
];
var FN = { code: toolCode, parametro: toolParametro, rapporti: toolRapporti, funzioni: toolFunzioni };
g.AtlasAnB10 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var fn = FN[opts.tool]; if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; } Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); }); },
 _core: { SUC: SUC, PAT: PAT, FUN: FUN, COP: COP, FATE: FATE, coda: coda, codaF: codaF, lsPar: lsPar, logA: logA, leggi: leggi, leggiX: leggiX, genCoda: genCoda, genLs: genLs, genDf: genDf, genPl: genPl, genPi: genPi, genRa: genRa, genFa: genFa, genRg: genRg, genFu: genFu, genZe: genZe, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAnB10;
})(typeof window !== 'undefined' ? window : globalThis);
