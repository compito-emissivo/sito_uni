/* Analisi · Blocco 9 · Laboratori sullo studio di funzione (lezioni 58–65).
 * (1) studio: studio guidato. Un catalogo di funzioni con tutti i dati esatti; si risponde a un passo alla volta e ogni risposta aggiunge
 *     al disegno quello che si è scoperto (dominio, limiti, segno, monotonia, asintoti, convessità); il grafico vero compare alla fine;
 * (2) quante: quante soluzioni ha f(x) = λ? La retta orizzontale si muove, la tabella dei casi è ricavata da tratti monotoni e limiti;
 * (3) corde: due punti sul grafico, la corda e la sua pendenza: convessità (la corda sta sopra) e Lipschitz (pendenze limitate).
 * Dati di una funzione F: nodi = punti notevoli {v: valore, t: scrittura}; buchi = nodi fuori dal dominio; segno/mono/conv = [nodi, segni]
 * con un segno per ogni intervallo; lim = limiti agli estremi del dominio nell'ordine sulla retta; val = valori nei nodi di monotonia.
 * Le descrizioni a parole e le opzioni sbagliate sono costruite dai dati; i test ricontrollano i dati campionando la funzione riletta dal testo. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var C = g.AnCalc || (typeof require !== 'undefined' ? require('../core/calc.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('../core/grafico.js') : null);
var E = Math.E, PI = Math.PI, INF = Infinity, sq = Math.sqrt, exp = Math.exp, ln = Math.log, COL = R.COL, f3 = function (x) { return N.fmt(x, 3); }, f4 = function (x) { return N.fmt(x, 4); };
function p(v, t) { return { v: v, t: t === undefined ? String(v).replace('-', '−') : t }; }
var ME = p(-INF, '−∞'), PI_ = p(INF, '+∞'), O = p(0), U1 = p(1), M1 = p(-1), S3 = p(sq(3), '√3'), MS3 = p(-sq(3), '−√3');

/* ================= catalogo ================= */
/* lim: per ogni estremo del dominio {x: punto, lato: −1 da sinistra | 1 da destra (assente a ±∞), L: valore}
 * asi: {v} verticale, {m, q, lato: '+' | '-' | '±', t} obliquo o orizzontale (m = 0) */
var CAT = [
 { id: 'classica', testo: 'x³/(x² − 1)', f: function (x) { return x * x * x / (x * x - 1); }, sim: 'dispari', dom: 'x ≠ −1 e x ≠ 1', domNo: ['x ≠ 1', 'x ≠ 0', 'tutto ℝ'], buchi: [-1, 1],
  segno: [[M1, O, U1], '-+-+'], mono: [[MS3, M1, U1, S3], '+---+'], conv: [[M1, O, U1], '-+-+'],
  val: { '−√3': p(-1.5 * sq(3), '−3√3/2'), '√3': p(1.5 * sq(3), '3√3/2') }, lim: [{ x: ME, L: ME }, { x: M1, lato: -1, L: ME }, { x: M1, lato: 1, L: PI_ }, { x: U1, lato: -1, L: ME }, { x: U1, lato: 1, L: PI_ }, { x: PI_, L: PI_ }],
  asi: [{ v: M1 }, { v: U1 }, { m: 1, q: 0, lato: '±', t: 'y = x' }], asiNo: ['x = −1, x = 1', 'x = −1, x = 1, y = x + 1 (a ±∞)', 'x = −1, x = 1, y = 0 (a ±∞)'], d1: 'x²(x² − 3)/(x² − 1)²', d2: '2x(x² + 3)/(x² − 1)³', nota: 'f(x) − x = x/(x² − 1) → 0. In 0 f′ si annulla senza cambiare segno: è un flesso, non un massimo.', vista: [-5, 5, -9, 9] },
 { id: 'xemx', testo: 'x·e^(−x)', f: function (x) { return x * exp(-x); }, sim: 'nessuna', dom: 'tutto ℝ', domNo: ['x ≠ 0', 'x > 0', 'x ≥ 0'], buchi: [],
  segno: [[O], '-+'], mono: [[U1], '+-'], conv: [[p(2)], '-+'], val: { 1: p(1 / E, '1/e') }, lim: [{ x: ME, L: ME }, { x: PI_, L: O }],
  asi: [{ m: 0, q: 0, lato: '+', t: 'y = 0' }], asiNo: ['nessuno', 'y = 0 (a ±∞)', 'x = 0, y = 0 (a +∞)'], d1: '(1 − x)e^(−x)', d2: '(x − 2)e^(−x)', nota: 'A +∞ l\'esponenziale batte la potenza; a −∞ crescono in valore assoluto tutti e due i fattori.', vista: [-1.8, 6, -2.2, 1] },
 { id: 'rap1', testo: 'x²/(x² + 1)', f: function (x) { return x * x / (x * x + 1); }, sim: 'pari', dom: 'tutto ℝ', domNo: ['x ≠ −1', 'x ≠ −1 e x ≠ 1', 'x ≠ 0'], buchi: [],
  segno: [[O], '++'], mono: [[O], '-+'], conv: [[p(-1 / sq(3), '−1/√3'), p(1 / sq(3), '1/√3')], '-+-'], val: { 0: O }, lim: [{ x: ME, L: U1 }, { x: PI_, L: U1 }],
  asi: [{ m: 0, q: 1, lato: '±', t: 'y = 1' }], asiNo: ['nessuno', 'x = −1, y = 1 (a ±∞)', 'y = x (a ±∞)'], d1: '2x/(x² + 1)²', d2: '(2 − 6x²)/(x² + 1)³', nota: 'f(x) < 1 sempre: si avvicina all\'asintoto da sotto. Il sup è 1 ma il massimo non esiste.', vista: [-5, 5, -0.5, 1.5] },
 { id: 'expx', testo: 'e^x/x', f: function (x) { return x === 0 ? NaN : exp(x) / x; }, sim: 'nessuna', dom: 'x ≠ 0', domNo: ['tutto ℝ', 'x > 0', 'x ≥ 0'], buchi: [0],
  segno: [[O], '-+'], mono: [[O, U1], '--+'], conv: [[O], '-+'], val: { 1: p(E, 'e') }, lim: [{ x: ME, L: O }, { x: O, lato: -1, L: ME }, { x: O, lato: 1, L: PI_ }, { x: PI_, L: PI_ }],
  asi: [{ v: O }, { m: 0, q: 0, lato: '-', t: 'y = 0' }], asiNo: ['x = 0', 'x = 0, y = 0 (a ±∞)', 'y = 0 (a −∞)'], d1: 'e^x(x − 1)/x²', d2: 'e^x(x² − 2x + 2)/x³', nota: 'È la funzione che si ottiene isolando λ in e^x = λx. La concavità cambia in 0, che però non è nel dominio: nessun flesso.', vista: [-4, 4, -6, 10] },
 { id: 'exp1x', testo: 'e^(1/x)', f: function (x) { return x === 0 ? NaN : exp(1 / x); }, sim: 'nessuna', dom: 'x ≠ 0', domNo: ['tutto ℝ', 'x > 0', 'x ≥ 0'], buchi: [0],
  segno: [[O], '++'], mono: [[O], '--'], conv: [[p(-0.5, '−1/2'), O], '-++'], val: {}, lim: [{ x: ME, L: U1 }, { x: O, lato: -1, L: O }, { x: O, lato: 1, L: PI_ }, { x: PI_, L: U1 }],
  asi: [{ v: O }, { m: 0, q: 1, lato: '±', t: 'y = 1' }], asiNo: ['y = 1 (a ±∞)', 'x = 0', 'x = 0, y = 0 (a ±∞)'], d1: '−e^(1/x)/x²', d2: 'e^(1/x)(2x + 1)/x⁴', nota: 'x = 0 è asintoto solo da destra: da sinistra f → 0⁺. Decresce nei due pezzi, ma non nel dominio intero: f(−1) < f(1).', vista: [-5, 5, -1, 8] },
 { id: 'x2log', testo: 'x²·log x', f: function (x) { return x > 0 ? x * x * ln(x) : NaN; }, sim: 'nessuna', dom: 'x > 0', domNo: ['tutto ℝ', 'x ≥ 0', 'x > 1'], da: O, buchi: [],
  segno: [[U1], '-+'], mono: [[p(exp(-0.5), '1/√e')], '-+'], conv: [[p(exp(-1.5), 'e^(−3/2)')], '-+'], val: { '1/√e': p(-1 / (2 * E), '−1/(2e)') }, lim: [{ x: O, lato: 1, L: O }, { x: PI_, L: PI_ }],
  asi: [], asiNo: ['x = 0', 'y = x (a +∞)', 'x = 0, y = 0 (a +∞)'], d1: 'x(2·log x + 1)', d2: '2·log x + 3', nota: 'Per x → 0⁺ la potenza batte il logaritmo: f → 0⁻, quindi x = 0 non è un asintoto.', vista: [-0.3, 2, -0.5, 1.6] },
 { id: 'logx', testo: '(log x)/x', f: function (x) { return x > 0 ? ln(x) / x : NaN; }, sim: 'nessuna', dom: 'x > 0', domNo: ['x ≠ 0', 'x ≥ 0', 'x > 1'], da: O, buchi: [],
  segno: [[U1], '-+'], mono: [[p(E, 'e')], '+-'], conv: [[p(exp(1.5), 'e^(3/2)')], '-+'], val: { e: p(1 / E, '1/e') }, lim: [{ x: O, lato: 1, L: ME }, { x: PI_, L: O }],
  asi: [{ v: O }, { m: 0, q: 0, lato: '+', t: 'y = 0' }], asiNo: ['x = 0', 'y = 0 (a +∞)', 'nessuno'], d1: '(1 − log x)/x²', d2: '(2·log x − 3)/x³', nota: 'Serve per contare le soluzioni di log x = λx. Per x → 0⁺ non è 0/0: è −∞ diviso 0⁺.', vista: [-0.6, 10, -2, 0.8] },
 { id: 'xatan', testo: 'x − arctg x', f: function (x) { return x - Math.atan(x); }, sim: 'dispari', dom: 'tutto ℝ', domNo: ['x ≠ 0', 'x > 0', '−π/2 < x < π/2'], buchi: [],
  segno: [[O], '-+'], mono: [[], '+'], conv: [[O], '-+'], val: {}, lim: [{ x: ME, L: ME }, { x: PI_, L: PI_ }], staz: [O],
  asi: [{ m: 1, q: -PI / 2, lato: '+', t: 'y = x − π/2' }, { m: 1, q: PI / 2, lato: '-', t: 'y = x + π/2' }], asiNo: ['y = x (a ±∞)', 'nessuno', 'y = x − π/2 (a ±∞)'], d1: 'x²/(1 + x²)', d2: '2x/(1 + x²)²', nota: 'f′ si annulla solo in 0, punto isolato: monotonia 3 dice strettamente crescente. Due asintoti obliqui diversi, uno per lato.', vista: [-6, 6, -5, 5] },
 { id: 'cubica', testo: 'x³ − 3x', f: function (x) { return x * x * x - 3 * x; }, sim: 'dispari', dom: 'tutto ℝ', domNo: ['x ≠ 0', 'x ≠ −√3 e x ≠ √3', 'x ≥ 0'], buchi: [],
  segno: [[MS3, O, S3], '-+-+'], mono: [[M1, U1], '+-+'], conv: [[O], '-+'], val: { '−1': p(2), 1: p(-2) }, lim: [{ x: ME, L: ME }, { x: PI_, L: PI_ }],
  asi: [], asiNo: ['y = x (a ±∞)', 'y = −3x (a ±∞)', 'x = −√3, x = √3'], d1: '3(x² − 1)', d2: '6x', nota: 'f(x)/x → +∞: niente asintoto obliquo. Massimo e minimo sono solo locali perché i limiti sono −∞ e +∞.', vista: [-3, 3, -5, 5] },
 { id: 'radice', testo: '√(x² + 1)', f: function (x) { return sq(x * x + 1); }, sim: 'pari', dom: 'tutto ℝ', domNo: ['x ≥ 0', 'x ≤ −1 oppure x ≥ 1', '−1 ≤ x ≤ 1'], buchi: [],
  segno: [[], '+'], mono: [[O], '-+'], conv: [[], '+'], val: { 0: U1 }, lim: [{ x: ME, L: PI_ }, { x: PI_, L: PI_ }],
  asi: [{ m: 1, q: 0, lato: '+', t: 'y = x' }, { m: -1, q: 0, lato: '-', t: 'y = −x' }], asiNo: ['y = x (a ±∞)', 'nessuno', 'y = 1 (a ±∞)'], d1: 'x/√(x² + 1)', d2: '1/(x² + 1)^{3/2}', nota: 'Per x < 0 √(x²) = −x: a −∞ l\'asintoto è y = −x. Il grafico è un ramo di iperbole.', vista: [-5, 5, -1, 6] },
 { id: 'xpiu', testo: 'x + 1/x', f: function (x) { return x === 0 ? NaN : x + 1 / x; }, sim: 'dispari', dom: 'x ≠ 0', domNo: ['tutto ℝ', 'x > 0', 'x ≠ −1 e x ≠ 1'], buchi: [0],
  segno: [[O], '-+'], mono: [[M1, O, U1], '+--+'], conv: [[O], '-+'], val: { '−1': p(-2), 1: p(2) }, lim: [{ x: ME, L: ME }, { x: O, lato: -1, L: ME }, { x: O, lato: 1, L: PI_ }, { x: PI_, L: PI_ }],
  asi: [{ v: O }, { m: 1, q: 0, lato: '±', t: 'y = x' }], asiNo: ['x = 0', 'x = 0, y = 0 (a ±∞)', 'y = x (a ±∞)'], d1: '(x² − 1)/x²', d2: '2/x³', nota: 'Il massimo locale (−2) è più basso del minimo locale (2): succede quando il dominio è spezzato.', vista: [-5, 5, -8, 8] },
 { id: 'rap2', testo: 'x²/(x − 1)', f: function (x) { return x === 1 ? NaN : x * x / (x - 1); }, sim: 'nessuna', dom: 'x ≠ 1', domNo: ['x ≠ −1 e x ≠ 1', 'tutto ℝ', 'x > 1'], buchi: [1],
  segno: [[O, U1], '--+'], mono: [[O, U1, p(2)], '+--+'], conv: [[U1], '-+'], val: { 0: O, 2: p(4) }, lim: [{ x: ME, L: ME }, { x: U1, lato: -1, L: ME }, { x: U1, lato: 1, L: PI_ }, { x: PI_, L: PI_ }],
  asi: [{ v: U1 }, { m: 1, q: 1, lato: '±', t: 'y = x + 1' }], asiNo: ['x = 1, y = x (a ±∞)', 'x = 1', 'x = 1, y = x − 1 (a ±∞)'], d1: 'x(x − 2)/(x − 1)²', d2: '2/(x − 1)³', nota: 'f(x) − x = x/(x − 1) → 1: l\'asintoto è y = x + 1, non y = x.', vista: [-5, 7, -8, 12] },
 { id: 'xgauss', testo: 'x·e^(−x²)', f: function (x) { return x * exp(-x * x); }, sim: 'dispari', dom: 'tutto ℝ', domNo: ['x ≠ 0', 'x > 0', 'x ≥ 0'], buchi: [],
  segno: [[O], '-+'], mono: [[p(-sq(0.5), '−1/√2'), p(sq(0.5), '1/√2')], '-+-'], conv: [[p(-sq(1.5), '−√(3/2)'), O, p(sq(1.5), '√(3/2)')], '-+-+'], val: { '−1/√2': p(-1 / sq(2 * E), '−1/√(2e)'), '1/√2': p(1 / sq(2 * E), '1/√(2e)') }, lim: [{ x: ME, L: O }, { x: PI_, L: O }],
  asi: [{ m: 0, q: 0, lato: '±', t: 'y = 0' }], asiNo: ['nessuno', 'x = 0, y = 0 (a ±∞)', 'y = 0 (a +∞)'], d1: '(1 − 2x²)e^(−x²)', d2: '2x(2x² − 3)e^(−x²)', nota: 'Attraversa l\'asintoto y = 0 nell\'origine: un asintoto parla solo di che cosa succede lontano.', vista: [-3.2, 3.2, -0.7, 0.7] },
 { id: 'log1x2', testo: 'log(1 + x²)', f: function (x) { return Math.log1p(x * x); }, sim: 'pari', dom: 'tutto ℝ', domNo: ['x > −1', 'x > 0', 'x ≠ −1 e x ≠ 1'], buchi: [],
  segno: [[O], '++'], mono: [[O], '-+'], conv: [[M1, U1], '-+-'], val: { 0: O }, lim: [{ x: ME, L: PI_ }, { x: PI_, L: PI_ }],
  asi: [], asiNo: ['y = 0 (a ±∞)', 'y = x (a +∞), y = −x (a −∞)', 'x = −1'], d1: '2x/(1 + x²)', d2: '2(1 − x²)/(1 + x²)²', nota: 'f′ → 0 e f → +∞: né asintoto orizzontale né obliquo.', vista: [-6, 6, -1, 5] },
 { id: 'quartica', testo: 'x⁴ − 2x²', f: function (x) { return x * x * x * x - 2 * x * x; }, sim: 'pari', dom: 'tutto ℝ', domNo: ['x ≠ 0', 'x ≥ 0', 'x ≠ −√2 e x ≠ √2'], buchi: [],
  segno: [[p(-sq(2), '−√2'), O, p(sq(2), '√2')], '+--+'], mono: [[M1, O, U1], '-+-+'], conv: [[p(-1 / sq(3), '−1/√3'), p(1 / sq(3), '1/√3')], '+-+'], val: { '−1': M1, 0: O, 1: M1 }, lim: [{ x: ME, L: PI_ }, { x: PI_, L: PI_ }],
  asi: [], asiNo: ['y = −1 (a ±∞)', 'y = x (a ±∞)', 'x = −√2, x = √2'], d1: '4x(x² − 1)', d2: '4(3x² − 1)', nota: 'Il minimo assoluto −1 è raggiunto in due punti; in 0 c\'è un massimo solo locale.', vista: [-2.2, 2.2, -1.8, 3] },
 { id: 'xlog', testo: 'x + log x', f: function (x) { return x > 0 ? x + ln(x) : NaN; }, sim: 'nessuna', dom: 'x > 0', domNo: ['tutto ℝ', 'x ≠ 0', 'x ≥ 0'], da: O, buchi: [],
  segno: null, mono: [[], '+'], conv: [[], '-'], val: {}, lim: [{ x: O, lato: 1, L: ME }, { x: PI_, L: PI_ }],
  asi: [{ v: O }], asiNo: ['x = 0, y = x (a +∞)', 'y = x (a +∞)', 'nessuno'], d1: '1 + 1/x', d2: '−1/x²', nota: 'f(x)/x → 1 ma f(x) − x = log x → +∞: il candidato y = x non è un asintoto. C\'è un solo zero, in ]0, 1[ (non si scrive con le funzioni elementari).', vista: [-0.6, 7, -4, 9] }
];
function cat(id) { return CAT.filter(function (F) { return F.id === id; })[0]; }

/* ================= descrizioni a parole ================= */
function buco(F, x) { return F.buchi.indexOf(x) >= 0; }
/* intervalli [a, b, segno] di una tabella [nodi, segni] nel dominio */
function pezzi(F, T, segni) { var n = [F.da || ME].concat(T[0]).concat([PI_]), s = segni || T[1], o = []; for (var i = 0; i < s.length; i++) o.push([n[i], n[i + 1], s[i]]); return o; }
function interv(a, b) { return ']' + a.t + ', ' + b.t + '['; }
function elenco(L) { return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1]; }
/* unisci = true: attacca i pezzi con lo stesso segno anche attraverso un buco (l'errore da evitare) */
function parole(P, su, giu, unisci) {
 if (unisci) { var q = []; P.forEach(function (z) { var u = q[q.length - 1]; if (u && u[2] === z[2]) u[1] = z[1]; else q.push(z.slice()); }); P = q; }
 function d(s, nome) { var L = P.filter(function (z) { return z[2] === s; }).map(function (z) { return 'in ' + interv(z[0], z[1]); }); return L.length ? nome + ' ' + elenco(L) : ''; }
 return [d('+', su), d('-', giu)].filter(Boolean).join('; ');
}
function schemi(n) { var o = ['']; for (var i = 0; i < n; i++) o = [].concat.apply([], o.map(function (s) { return [s + '+', s + '-']; })); return o; }
/* descrizione giusta e tre sbagliate: l'unione attraverso un buco, i segni scambiati, altri schemi di segni sugli stessi nodi */
function descrizioni(F, T, su, giu, extra) {
 var P = pezzi(F, T), giusta = parole(P, su, giu), d = [], unita = parole(P, su, giu, true), nod = T[0].length ? T : [[extra || (F.da ? U1 : O)], '++'];
 if (unita !== giusta) d.push(unita);
 var inv = T[1].replace(/[+-]/g, function (c) { return c === '+' ? '-' : '+'; }); d.push(parole(pezzi(F, T, inv), su, giu));
 U.mescola(schemi(nod[1].length).filter(function (s) { return s !== T[1] && s !== inv && !(T[0].length === 0 && /^(\+*|-*)$/.test(s)); })).forEach(function (s) { d.push(parole(pezzi(F, nod, s), su, giu)); });
 return { giusta: giusta, sbagliate: U.uniche(d).filter(function (x) { return x !== giusta; }) };
}
function limL(F) { return F.lim.map(function (l) { return l.L.v; }); }
/* massimi e minimi ricavati dalla monotonia: {x, y, tipo, ass} */
function estremi(F) {
 var T = F.mono, o = []; T[0].forEach(function (n, i) { if (buco(F, n.v) || T[1][i] === T[1][i + 1]) return; o.push({ x: n, y: F.val[n.t], tipo: T[1][i] === '+' ? 'massimo' : 'minimo' }); });
 o.forEach(function (e) { var s = e.tipo === 'massimo' ? 1 : -1; e.ass = o.every(function (z) { return s * z.y.v <= s * e.y.v + 1e-12; }) && limL(F).every(function (L) { return s * L <= s * e.y.v + 1e-12; }); });
 return o;
}
function dirE(L) { return L.length ? L.map(function (e) { return e.tipo + (e.ass ? ' assoluto' : ' solo locale') + ' in x = ' + e.x.t; }).join('; ') : 'nessun massimo e nessun minimo'; }
function flessi(F) { var T = F.conv; return T[0].filter(function (n, i) { return !buco(F, n.v) && T[1][i] !== T[1][i + 1]; }); }
function dirA(F) { return F.asi.length ? F.asi.map(function (a) { return a.v ? 'x = ' + a.v.t : a.t + ' (a ' + (a.lato === '±' ? '±∞' : a.lato === '+' ? '+∞' : '−∞') + ')'; }).join(', ') : 'nessuno'; }
function dirL(l) { return 'x → ' + l.x.t + (l.lato ? (l.lato > 0 ? '⁺' : '⁻') : ''); }

/* ================= 1 · studio guidato: le domande di ogni passo ================= */
var PASSI = [['sim', 'Simmetrie'], ['dom', 'Dominio'], ['lim', 'Limiti'], ['seg', 'Segno'], ['mon', 'Monotonia'], ['est', 'Massimi e minimi'], ['asi', 'Asintoti'], ['con', 'Convessità e flessi']];
function passiDi(F) { return PASSI.map(function (x) { return x[0]; }).filter(function (k) { return k !== 'seg' || F.segno; }); }
function dom(F, passo) {
 var e = { tipo: passo, tool: 's' + passo, fun: F.id }, f = 'f(x) = ' + F.testo + '. ', d, o, L;
 if (passo === 'sim') { o = { opz: ['pari', 'dispari', 'né pari né dispari', 'periodica'] }; o.ok = F.sim === 'pari' ? 0 : F.sim === 'dispari' ? 1 : 2; e.testo = f + 'La funzione è…'; e.sol = F.sim === 'pari' ? 'f(−x) = f(x): grafico simmetrico rispetto all\'asse y. Basta studiare x ≥ 0.' : F.sim === 'dispari' ? 'f(−x) = −f(x): grafico simmetrico rispetto all\'origine. Basta studiare x ≥ 0.' : 'f(−x) non è né f(x) né −f(x)' + (F.da ? ': il dominio stesso non è simmetrico.' : ': si studia tutto il dominio.'); }
 if (passo === 'dom') { o = U.opzioni(F.dom, F.domNo); e.testo = f + 'Qual è il dominio?'; e.sol = 'Dominio: ' + F.dom + '. Lì f è composta da funzioni elementari, quindi è continua e derivabile quante volte si vuole.'; }
 if (passo === 'lim') { L = F.lim.map(function (l) { return dirL(l) + ': ' + l.L.t; }); var giusta = L.join(' · '), v = ['+∞', '−∞', '0', '1'], alt = []; F.lim.forEach(function (l, i) { v.forEach(function (w) { if (w === l.L.t) return; var M = L.slice(); M[i] = dirL(l) + ': ' + w; alt.push(M.join(' · ')); }); }); o = U.opzioni(giusta, U.mescola(alt)); e.testo = f + 'Quanto valgono i limiti agli estremi del dominio?'; e.sol = giusta + '. Gli estremi del dominio sono tutti da controllare: ±∞ (se ci si arriva) e, nei punti esclusi, destra e sinistra separatamente.'; }
 if (passo === 'seg') { d = descrizioni(F, F.segno, 'positiva', 'negativa'); o = U.opzioni(d.giusta, d.sbagliate); e.testo = f + 'Qual è il segno di f?'; e.sol = 'f è ' + d.giusta + (F.segno[0].some(function (n) { return !buco(F, n.v); }) ? '. Si annulla in x = ' + elenco(F.segno[0].filter(function (n) { return !buco(F, n.v); }).map(function (n) { return n.t; })) + '.' : '. Non si annulla mai.'); }
 if (passo === 'mon') { d = descrizioni(F, F.mono, 'cresce', 'decresce'); o = U.opzioni(d.giusta, d.sbagliate); e.testo = f + 'La derivata è f′(x) = ' + F.d1 + '. Dove f cresce e dove decresce?'; e.sol = 'Dal segno di f′ = ' + F.d1 + ': ' + d.giusta + '.' + (F.buchi.length ? ' I teoremi di monotonia valgono su un intervallo: non si attacca niente attraverso un punto escluso dal dominio.' : F.staz ? ' f′ si annulla solo in un punto isolato: monotonia 3.' : ''); }
 if (passo === 'est') {
  L = estremi(F); d = []; var giu = dirE(L), cop = function () { return L.map(function (z) { return { x: z.x, y: z.y, tipo: z.tipo, ass: z.ass }; }); }, M;
  if (L.length) { L.forEach(function (_, i) { M = cop(); M[i].ass = !M[i].ass; d.push(dirE(M)); }); M = cop(); M.forEach(function (z) { z.tipo = z.tipo === 'massimo' ? 'minimo' : 'massimo'; }); d.push(dirE(M)); M = cop(); M.forEach(function (z) { z.ass = !z.ass; z.tipo = z.tipo === 'massimo' ? 'minimo' : 'massimo'; }); d.push(dirE(M)); d.push('nessun massimo e nessun minimo'); }
  else { var q = F.staz ? F.staz[0] : F.da ? U1 : F.conv[0][0]; ['massimo', 'minimo'].forEach(function (t) { [true, false].forEach(function (a) { d.push(dirE([{ x: q, tipo: t, ass: a }])); }); }); }
  o = U.opzioni(giu, U.mescola(d)); e.testo = f + 'Quali sono i massimi e i minimi?'; e.sol = giu + '. ' + (L.length ? 'Valori: ' + L.map(function (z) { return 'f(' + z.x.t + ') = ' + z.y.t; }).join(', ') + '. Per sapere se sono assoluti si confrontano tra loro e con i limiti agli estremi del dominio.' : 'La derivata non cambia mai segno dentro un pezzo del dominio.');
 }
 if (passo === 'asi') { o = U.opzioni(dirA(F), F.asiNo); e.testo = f + 'Quali asintoti ha?'; e.sol = 'Asintoti: ' + dirA(F) + '. ' + F.nota; }
 if (passo === 'con') {
  var fl = flessi(F), sc = function (t, q) { return t + (q.length ? ' — flessi: x = ' + elenco(q.map(function (n) { return n.t; })) : ' — nessun flesso'); }, buchi = F.conv[0].filter(function (n) { return buco(F, n.v); }); d = descrizioni(F, F.conv, 'convessa', 'concava');
  L = []; if (buchi.length) L.push(sc(d.giusta, F.conv[0])); if (fl.length) L.push(sc(d.giusta, buchi)); d.sbagliate.forEach(function (s) { L.push(sc(s, fl)); });
  if (L.length < 3) L.push(sc(d.giusta, [F.da ? U1 : O]));
  o = U.opzioni(sc(d.giusta, fl), L); e.testo = f + 'La derivata seconda è f″(x) = ' + F.d2 + '. Dove è convessa e dove è concava? Quali flessi ha?'; e.sol = 'Dal segno di f″ = ' + F.d2 + ': ' + d.giusta + '. ' + (fl.length ? 'Flessi in x = ' + elenco(fl.map(function (n) { return n.t; })) + '.' : 'Nessun flesso' + (buchi.length ? ': dove la concavità cambia f non è definita.' : ': la concavità non cambia mai.'));
 }
 e.opz = o.opz; e.ok = o.ok; return e;
}
function genPasso(tipo, id) { var L = CAT.filter(function (F) { return tipo !== 'seg' || F.segno; }), F = id ? cat(id) : U.pick(L); return dom(F, tipo); }

/* ================= 2 · quante soluzioni ================= */
/* tratti monotoni di F: [{a, b, va, vb}] con i valori agli estremi (limite o valore); aperti nei limiti, i nodi interni contati a parte */
function tratti(F) {
 return pezzi(F, F.mono).map(function (z) {
  function est(n, lato) { if (F.val[n.t] && !buco(F, n.v) && isFinite(n.v) && n !== F.da) return F.val[n.t]; return F.lim.filter(function (l) { return l.x.v === n.v && (!isFinite(n.v) || l.lato === lato); })[0].L; }
  return { a: z[0], b: z[1], va: est(z[0], 1), vb: est(z[1], -1) };
 });
}
function quante(F, lam) { // lam: numero oppure uno dei valori critici (confronto entro 1e-12)
 if (F.casi) return F.casi(lam);
 var n = 0; tratti(F).forEach(function (t) { var lo = Math.min(t.va.v, t.vb.v), hi = Math.max(t.va.v, t.vb.v); if (lam > lo + 1e-12 && lam < hi - 1e-12) n++; });
 F.mono[0].forEach(function (z) { if (!buco(F, z.v) && Math.abs(F.val[z.t].v - lam) <= 1e-12) n++; }); return n;
}
function critici(F) { if (F.crit) return F.crit; var o = []; tratti(F).forEach(function (t) { [t.va, t.vb].forEach(function (v) { if (isFinite(v.v) && !o.some(function (w) { return Math.abs(w.v - v.v) < 1e-12; })) o.push(v); }); }); return o.sort(function (a, b) { return a.v - b.v; }); }
/* tabella dei casi: [{t: 'λ < 2', n, camp: un λ del caso, da, a, punto}] */
function casi(F) {
 var c = critici(F), o = []; if (!c.length) return [{ t: 'ogni λ', n: quante(F, 0.37), camp: 0.37, da: ME, a: PI_ }];
 o.push({ t: 'λ < ' + c[0].t, da: ME, a: c[0], camp: c[0].v - Math.max(0.5, Math.abs(c[0].v) * 0.5) });
 c.forEach(function (z, i) { o.push({ t: 'λ = ' + z.t, punto: z, camp: z.v }); if (i < c.length - 1) o.push({ t: z.t + ' < λ < ' + c[i + 1].t, da: z, a: c[i + 1], camp: (z.v + c[i + 1].v) / 2 }); });
 var u = c[c.length - 1]; o.push({ t: 'λ > ' + u.t, da: u, a: PI_, camp: u.v + Math.max(0.5, Math.abs(u.v) * 0.5) }); o.forEach(function (r) { r.n = quante(F, r.camp); }); return o;
}
/* insieme dei λ scritto unendo i casi vicini: [i, i, …] indici di casi */
function insieme(K, ind) {
 var o = [], i = 0; while (i < K.length) {
  if (ind.indexOf(i) < 0) { i++; continue; } var j = i; while (j + 1 < K.length && ind.indexOf(j + 1) >= 0) j++;
  var a = K[i], b = K[j], sx = a.punto ? a.punto.t + ' ≤ ' : a.da.v === -INF ? '' : a.da.t + ' < ', dx = b.punto ? ' ≤ ' + b.punto.t : b.a.v === INF ? '' : ' < ' + b.a.t;
  if (i === j && a.punto) o.push('λ = ' + a.punto.t); else if (!sx && !dx) o.push('ogni λ'); else if (!sx) o.push('λ' + dx); else if (!dx) o.push('λ' + (a.punto ? ' ≥ ' + a.punto.t : ' > ' + a.da.t)); else o.push(sx + 'λ' + dx);
  i = j + 1;
 }
 return o.length ? o.join(' oppure ') : 'nessun λ';
}
/* equazioni: orig = come si presenta; g = lato sinistro, retta = lato destro al variare di λ (se diverso dalla retta orizzontale); passo = come si isola λ */
var EQ = [
 { id: 'e1', orig: 'x³ = λ(x² − 1)', F: 'classica', passo: 'x = ±1 non sono soluzioni (1 = 0 e −1 = 0 sono false): si divide per x² − 1', lam: [-6, 6] },
 { id: 'e2', orig: 'x³ − 3x = λ', F: 'cubica', passo: 'λ è già isolato', lam: [-4, 4] },
 { id: 'e3', orig: 'e^x = λx', F: 'expx', g: exp, retta: function (l) { return function (x) { return l * x; }; }, passo: 'x = 0 non è soluzione (1 = 0): si divide per x', lam: [-4, 8], vg: [-4, 4, -4, 14] },
 { id: 'e4', orig: 'log x = λx', F: 'logx', g: function (x) { return x > 0 ? ln(x) : NaN; }, retta: function (l) { return function (x) { return l * x; }; }, passo: 'il dominio è x > 0, quindi si può dividere per x', lam: [-1.5, 0.7], vg: [-0.6, 10, -4, 4] },
 { id: 'e5', orig: 'x = λe^x', F: 'xemx', passo: 'e^x non si annulla mai: si divide per e^x', lam: [-1.5, 0.8], g: function (x) { return x; }, retta: function (l) { return function (x) { return l * exp(x); }; }, vg: [-3, 5, -4, 5] },
 { id: 'e6', orig: 'x²·log x = λ', F: 'x2log', passo: 'λ è già isolato', lam: [-0.45, 1.2] },
 { id: 'e7', orig: 'x² = λ(x − 1)', F: 'rap2', g: function (x) { return x * x; }, retta: function (l) { return function (x) { return l * (x - 1); }; }, passo: 'x = 1 non è soluzione (1 = 0): si divide per x − 1', lam: [-4, 8], vg: [-5, 7, -8, 16] },
 { id: 'e8', orig: 'x² + 1 = λx', F: 'xpiu', g: function (x) { return x * x + 1; }, retta: function (l) { return function (x) { return l * x; }; }, passo: 'x = 0 non è soluzione (1 = 0): si divide per x', lam: [-5, 5], vg: [-5, 5, -4, 14] },
 { id: 'e9', orig: 'x⁴ − 2x² = λ', F: 'quartica', passo: 'λ è già isolato', lam: [-1.6, 2] },
 { id: 'e10', orig: 'x² = λ(x² + 1)', F: 'rap1', passo: 'x² + 1 non si annulla mai: si divide per x² + 1', lam: [-0.4, 1.4] },
 { id: 'e11', orig: 'x − arctg x = λ', F: 'xatan', passo: 'λ è già isolato', lam: [-4, 4] },
 { id: 'e12', orig: 'e^(1/x) = λ', F: 'exp1x', passo: 'λ è già isolato', lam: [-0.8, 6] },
 { id: 'e13', orig: 'x = λe^(x²)', F: 'xgauss', passo: 'e^{x²} non si annulla mai: si divide per e^{x²}', lam: [-0.6, 0.6] },
 { id: 'e14', orig: 'log(1 + x²) = λ', F: 'log1x2', passo: 'λ è già isolato', lam: [-0.8, 4] },
 { id: 'e15', orig: 'log(1 + x) = λx, con x ≥ 0', fissato: true, lam: [-0.6, 1.6], passo: 'dividendo per x la derivata viene brutta: si fissa λ e si studia g(x) = log(1 + x) − λx', G: function (l) { return function (x) { return x >= 0 ? Math.log1p(x) - l * x : NaN; }; }, crit: [O, U1], casi: function (l) { return l > 1e-12 && l < 1 - 1e-12 ? 2 : 1; }, g: function (x) { return x >= 0 ? Math.log1p(x) : NaN; }, retta: function (l) { return function (x) { return l * x; }; }, vista: [-0.8, 9, -2.5, 2.5], vg: [-0.8, 9, -1.5, 3.5], perche: 'x = 0 è sempre soluzione. g′ = (1 − λ − λx)/(1 + x). Se 0 < λ < 1, g cresce fino a (1 − λ)/λ e poi scende a −∞: un secondo zero. Se λ ≥ 1, g decresce da 0. Se λ ≤ 0, g > 0 per x > 0.' }
];
function eq(id) { return EQ.filter(function (e) { return e.id === id; })[0]; }
function fEq(q) { return q.F ? cat(q.F) : q; }
/* soluzioni di F(x) = λ trovate per bisezione su ogni tratto monotono (solo per disegnarle) */
function soluzioni(q, lam) {
 var F = fEq(q), o = [], f, T; if (q.fissato) { f = q.G(lam); o.push(0); if (quante(q, lam) === 2) { var hi = 1; while (f(hi) > 0) hi *= 2; o.push(N.zero(f, (1 - lam) / lam, hi)); } return o; }
 T = tratti(F); f = function (x) { return F.f(x) - lam; };
 F.mono[0].forEach(function (z) { if (!buco(F, z.v) && Math.abs(F.val[z.t].v - lam) <= 1e-12) o.push(z.v); });
 T.forEach(function (t) {
  if (!(lam > Math.min(t.va.v, t.vb.v) + 1e-12 && lam < Math.max(t.va.v, t.vb.v) - 1e-12)) return; var a = t.a.v, b = t.b.v, m = isFinite(a) && isFinite(b) ? (a + b) / 2 : isFinite(a) ? a + 1 : isFinite(b) ? b - 1 : 0, cr = t.vb.v > t.va.v, k, A = m, B = m;
  for (k = 0; k < 200 && (cr ? f(A) > 0 : f(A) < 0); k++) A = isFinite(a) ? a + (A - a) / 2 : m - Math.pow(1.3, k); for (k = 0; k < 200 && (cr ? f(B) < 0 : f(B) > 0); k++) B = isFinite(b) ? b - (b - B) / 2 : m + Math.pow(1.3, k);
  for (k = 0; k < 200; k++) { var c = (A + B) / 2, y = f(c); if ((y > 0) === cr) B = c; else A = c; } o.push((A + B) / 2);
 });
 return o.sort(function (x, y) { return x - y; });
}
function nSol(n) { return n === 0 ? 'nessuna' : n === 1 ? 'una' : n === 2 ? 'due' : n === 3 ? 'tre' : n === 4 ? 'quattro' : String(n); }
function spiega(q) { return 'Tabella dei casi: ' + casi(fEq(q)).map(function (r) { return r.t + ' → ' + nSol(r.n); }).join('; ') + '.' + (q.perche ? ' ' + q.perche : ''); }
function genN(id) {
 var q = id ? eq(id) : U.pick(EQ), K = casi(fEq(q)), r = U.pick(U.rnd(0, 2) ? K : K.filter(function (z) { return z.punto; }).concat(K.length > 1 ? [] : K));
 return { tipo: 'qn', tool: 'qn', eq: q.id, lam: r.camp, opz: ['nessuna', 'una', 'due', 'tre', 'quattro'], ok: r.n, testo: 'Quante soluzioni ha ' + q.orig + ' ' + (r.t === 'ogni λ' ? 'per un λ qualunque?' : 'se ' + r.t + '?'), sol: spiega(q) };
}
function genLam() {
 for (;;) {
  var q = U.pick(EQ), K = casi(fEq(q)); if (K.length < 3) continue; var n = U.pick(U.uniche(K.map(function (r) { return r.n; }))), ind = []; K.forEach(function (r, i) { if (r.n === n) ind.push(i); });
  var giusta = insieme(K, ind), d = []; // errori tipici: estremi compresi o esclusi per sbaglio, casi vicini, insieme di un altro numero
  K.forEach(function (r, i) { if (!r.punto) return; var z = ind.indexOf(i) >= 0 ? ind.filter(function (x) { return x !== i; }) : ind.concat([i]); if (z.length) d.push(insieme(K, z)); });
  U.mescola(U.uniche(K.map(function (r) { return r.n; })).filter(function (m) { return m !== n; })).forEach(function (m) { d.push(insieme(K, K.map(function (r, i) { return r.n === m ? i : -1; }).filter(function (i) { return i >= 0; }))); });
  K.forEach(function (r, i) { d.push(insieme(K, [i])); }); d.push('nessun λ');
  var o = U.opzioni(giusta, d); if (o.opz.length < 4) continue;
  return { tipo: 'qlam', tool: 'qlam', eq: q.id, num: n, opz: o.opz, ok: o.ok, testo: 'Per quali λ l\'equazione ' + q.orig + (n === 0 ? ' non ha soluzioni?' : ' ha esattamente ' + (n === 1 ? 'una soluzione?' : nSol(n) + ' soluzioni?')), sol: spiega(q) };
 }
}
function genIsola() {
 var L = EQ.filter(function (q) { return q.F && !/già/.test(q.passo); }), q = U.pick(L), F = cat(q.F), altri = U.mescola(CAT.filter(function (z) { return z.id !== q.F; })).map(function (z) { return z.testo; });
 var PIU = { classica: ['(x² − 1)/x³', 'x³ − x² + 1'], expx: ['x/e^x', 'e^x − x'], logx: ['x/(log x)', 'log x − x'], xemx: ['e^x/x', 'x·e^x'], rap2: ['(x − 1)/x²', 'x² − x + 1'], xpiu: ['x/(x² + 1)', 'x² + 1 − x'], rap1: ['(x² + 1)/x²', 'x² + 1'], xgauss: ['e^(x²)/x', 'x·e^(x²)'] };
 var o = U.opzioni(F.testo, PIU[q.F].concat(altri));
 return { tipo: 'qiso', tool: 'qiso', eq: q.id, opz: o.opz, ok: o.ok, testo: 'Per contare le soluzioni di ' + q.orig + ' si isola λ. Quale funzione f va studiata, per avere f(x) = λ?', sol: q.passo + '. Resta ' + F.testo + ' = λ. Se si dividesse per qualcosa che può annullarsi, quel caso andrebbe controllato a parte.' };
}

/* ================= 3 · corde ================= */
/* I = [a, b] (±∞ ammessi), ap/bp = estremi compresi; L = sup |f′| (Infinity: non lipschitziana); conv: '+' strettamente convessa, '-' concava, '0' retta, 'n' né l'una né l'altra, 'd' solo debolmente convessa */
var CORDE = [
 { id: 'q1', testo: 'x²', f: function (x) { return x * x; }, a: p(-1), b: p(3), L: p(6), conv: '+', d1: '2x', per: 'sup |2x| = 6, raggiunto in 3' },
 { id: 'q2', testo: 'x²', f: function (x) { return x * x; }, a: p(0), b: PI_, L: PI_, conv: '+', d1: '2x', per: '2x non è limitata: tra k e k + 1 la corda ha pendenza 2k + 1' },
 { id: 'r1', testo: '√x', f: function (x) { return x >= 0 ? sq(x) : NaN; }, a: p(0), b: p(4), L: PI_, conv: '-', d1: '1/(2√x)', per: 'la corda da 0 a x ha pendenza 1/√x, che va a +∞ vicino a 0' },
 { id: 'r2', testo: '√x', f: function (x) { return x >= 0 ? sq(x) : NaN; }, a: p(1), b: PI_, L: p(0.5, '1/2'), conv: '-', d1: '1/(2√x)', per: '1/(2√x) ≤ 1/2 per x ≥ 1' },
 { id: 's1', testo: 'sen(2x)', f: function (x) { return Math.sin(2 * x); }, a: ME, b: PI_, L: p(2), conv: 'n', d1: '2·cos(2x)', per: '|2·cos(2x)| ≤ 2 e il valore 2 è raggiunto' },
 { id: 't1', testo: 'x³', f: function (x) { return x * x * x; }, a: p(-2), b: p(1), L: p(12), conv: 'n', d1: '3x²', per: 'sup 3x² = 12, raggiunto in −2' },
 { id: 'l1', testo: 'log x', f: function (x) { return x > 0 ? ln(x) : NaN; }, a: O, b: p(2), apA: true, L: PI_, conv: '-', d1: '1/x', per: '1/x → +∞ per x → 0⁺' },
 { id: 'l2', testo: 'log x', f: function (x) { return x > 0 ? ln(x) : NaN; }, a: p(0.25, '1/4'), b: PI_, L: p(4), conv: '-', d1: '1/x', per: '0 < 1/x ≤ 4 per x ≥ 1/4' },
 { id: 'a1', testo: 'arctg x', f: Math.atan, a: ME, b: PI_, L: U1, conv: 'n', d1: '1/(1 + x²)', per: '1/(1 + x²) ≤ 1, con uguaglianza in 0' },
 { id: 'a2', testo: 'arctg x', f: Math.atan, a: p(2), b: PI_, L: p(0.2, '1/5'), conv: '-', d1: '1/(1 + x²)', per: 'decresce per x > 0: il massimo è in 2 e vale 1/5' },
 { id: 'e1', testo: 'e^x', f: exp, a: ME, b: p(1), L: p(E, 'e'), conv: '+', d1: 'e^x', per: 'e^x ≤ e per x ≤ 1' },
 { id: 'e2', testo: 'e^x', f: exp, a: O, b: PI_, L: PI_, conv: '+', d1: 'e^x', per: 'e^x → +∞' },
 { id: 'm1', testo: '|x|', f: Math.abs, a: ME, b: PI_, L: U1, conv: 'd', d1: '±1 (in 0 non esiste)', per: '| |x| − |y| | ≤ |x − y|. È lipschitziana anche se non è derivabile in 0' },
 { id: 'h1', testo: '√(x² + 1)', f: function (x) { return sq(x * x + 1); }, a: ME, b: PI_, L: U1, conv: '+', d1: 'x/√(x² + 1)', per: '|x|/√(x² + 1) < 1 e tende a 1: il sup è 1 anche se non è raggiunto' },
 { id: 'i1', testo: '1/x', f: function (x) { return x === 0 ? NaN : 1 / x; }, a: p(0.5, '1/2'), b: PI_, L: p(4), conv: '+', d1: '−1/x²', per: '1/x² ≤ 4 per x ≥ 1/2' },
 { id: 'c1', testo: 'sen(x²)', f: function (x) { return Math.sin(x * x); }, a: ME, b: PI_, L: PI_, conv: 'n', d1: '2x·cos(x²)', per: 'in x = √(2πn) la derivata vale 2√(2πn) → +∞, anche se la funzione è limitata' },
 { id: 'd1', testo: '2x − 1', f: function (x) { return 2 * x - 1; }, a: ME, b: PI_, L: p(2), conv: '0', d1: '2', per: 'tutte le corde hanno la stessa pendenza 2' }
];
function corda(id) { return CORDE.filter(function (c) { return c.id === id; })[0]; }
function insI(c) { return (isFinite(c.a.v) && !c.apA ? '[' : ']') + c.a.t + ', ' + c.b.t + (isFinite(c.b.v) ? ']' : '['); }
function pend(c, x, y) { return (c.f(y) - c.f(x)) / (y - x); }
var CV = { '+': 'strettamente convessa', '-': 'strettamente concava', '0': 'sia debolmente convessa sia debolmente concava', d: 'debolmente convessa ma non strettamente', n: 'né convessa né concava' };
function genLip() { var c = U.pick(CORDE), g_ = isFinite(c.L.v) ? 'sì, con costante ' + c.L.t : 'no', d = isFinite(c.L.v) ? ['no'] : []; [c.L.v * 2, c.L.v / 2, 1, 2, 4].forEach(function (v) { if (isFinite(v) && v !== c.L.v) d.push('sì, con costante ' + ({ 0.5: '1/2', 0.25: '1/4', 0.1: '1/10', 0.4: '2/5' }[v] || (Math.abs(v - 2 * E) < 1e-9 ? '2e' : Math.abs(v - E / 2) < 1e-9 ? 'e/2' : String(v)))); }); var o = U.opzioni(g_, d); return { tipo: 'clip', tool: 'clip', corda: c.id, opz: o.opz, ok: o.ok, testo: 'f(x) = ' + c.testo + ' in ' + insI(c) + ': è lipschitziana? Con quale costante (la più piccola)?', sol: 'f′(x) = ' + c.d1 + '. ' + c.per.charAt(0).toUpperCase() + c.per.slice(1) + '.' }; }
function genConv() { var c = U.pick(CORDE), o = U.opzioni(CV[c.conv], U.mescola(['+', '-', '0', 'd', 'n'].filter(function (k) { return k !== c.conv; })).map(function (k) { return CV[k]; })); return { tipo: 'cconv', tool: 'cconv', corda: c.id, opz: o.opz, ok: o.ok, testo: 'f(x) = ' + c.testo + ' in ' + insI(c) + ' è…', sol: c.conv === '+' ? 'Ogni corda sta sopra il grafico (f″ > 0 all\'interno).' : c.conv === '-' ? 'Ogni corda sta sotto il grafico (f″ < 0 all\'interno).' : c.conv === '0' ? 'È una retta: ogni corda coincide con il grafico, quindi valgono ≤ e ≥ ma non < e >.' : c.conv === 'd' ? 'La corda non sta mai sotto il grafico, ma tra due punti dello stesso lato coincide con il grafico: niente disuguaglianza stretta.' : 'Alcune corde stanno sopra il grafico e altre sotto: f″ cambia segno nell\'intervallo.' }; }
function genPend() { var c = U.pick(CORDE.filter(function (z) { return ['q1', 'q2', 't1', 'i1', 'm1', 'r1', 'd1'].indexOf(z.id) >= 0; })), P = { q1: [[-1, 3], [0, 3], [-1, 2], [1, 2]], q2: [[1, 4], [2, 3], [0, 5]], t1: [[-2, 1], [-2, 0], [-1, 1], [-2, -1]], i1: [[0.5, 2], [1, 4], [0.5, 1]], m1: [[-1, 3], [-3, 1], [-2, 2], [1, 4]], r1: [[1, 4], [0, 4], [0, 1]], d1: [[-1, 3], [0, 2]] }[c.id], q = U.pick(P), v = pend(c, q[0], q[1]); return { tipo: 'cpen', tool: 'cpen', corda: c.id, xy: q, forma: 'num', atteso: v, tol: 0.01, testo: 'f(x) = ' + c.testo + '. Quanto vale il coefficiente angolare della corda tra x = ' + f3(q[0]) + ' e y = ' + f3(q[1]) + '?', sol: '(f(y) − f(x))/(y − x) = (' + f4(c.f(q[1])) + ' − (' + f4(c.f(q[0])) + '))/(' + f3(q[1] - q[0]) + ') = ' + f4(v) + '.' }; }

/* ================= studio numerico di una funzione scritta dallo studente ================= */
/* nella finestra [a, b]: zeri, punti in cui f′ e f″ cambiano segno, trovati per campionamento (indicativo, non è una dimostrazione) */
function esplora(f, a, b) {
 var n = 1600, h = (b - a) / n, X = [], i, o = { zeri: [], max: [], min: [], flessi: [], buchi: 0 };
 function d1(x) { var e = 1e-5 * Math.max(1, Math.abs(x)); return (f(x + e) - f(x - e)) / (2 * e); } function d2(x) { var e = 1e-3 * Math.max(0.2, Math.min(1, (b - a) / 10)); return (f(x + e) - 2 * f(x) + f(x - e)) / (e * e); }
 for (i = 0; i <= n; i++) X.push(a + (i + 0.37) * h);
 function cerca(u, tipo) { // cambi di segno con u limitata e f continua nel mezzo
  for (var i = 0; i < n; i++) { var p0 = X[i], p1 = X[i + 1], y0 = u(p0), y1 = u(p1); if (!isFinite(y0) || !isFinite(y1) || y0 * y1 >= 0) continue; var A = p0, B = p1, s = y0, sc = Math.max(Math.abs(y0), Math.abs(y1)); for (var k = 0; k < 50; k++) { var m = (A + B) / 2, ym = u(m); if (!isFinite(ym)) break; if (ym * s > 0) A = m; else B = m; } var z = (A + B) / 2, w = Math.abs(u(z)); if (!isFinite(w) || w > sc * 1.01 || Math.abs(f(z + 1e-7) - f(z - 1e-7)) > 1e-2 * (1 + Math.abs(f(z)))) continue; tipo(z, y0); }
 }
 cerca(f, function (z) { o.zeri.push(z); }); cerca(d1, function (z, s) { (s > 0 ? o.max : o.min).push(z); }); cerca(d2, function (z) { o.flessi.push(z); }); return o;
}

/* ================= interfaccia ================= */
var h = U.h;
function azzera(st, e) { st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; }

function toolStudio(el, opts) {
 var st = U.nuovoStato(); st.id = 'classica'; st.fatti = {}; st.guida = false; st.mia = null;
 function F() { return cat(st.id); }
 var sel = U.selettore(CAT.map(function (z) { return [z.id, z.testo]; }).concat([['mia', 'scrivo io la funzione…']]), st.id, function (v) { if (v === 'mia') { box.style.display = ''; return; } apri(v); });
 var fi = h('input', { type: 'text', value: '(x² − 3)/(x − 2)', style: 'width:200px', 'aria-label': 'funzione' }), er = h('div', { class: 'err' });
 var box = h('div', { style: 'display:none', 'data-grezzo': '' }, [h('div', { class: 'riga' }, [h('label', { text: 'f(x) =' }), fi, h('button', { class: 'eb prim', text: 'Usa', onclick: function () { var q = C.formula(fi.value); if (q.errore) { er.textContent = q.errore; return; } er.textContent = ''; st.mia = { f: q.f, testo: fi.value }; st.ex = null; st.guida = false; G.setBase([-6, 6, -8, 8]); upd(); } })]), er]);
 var strati = h('div', { class: 'riga' }), vede = { f: true, d1: false, d2: false };
 [['f', 'f', COL.f], ['d1', 'f′', COL.g], ['d2', 'f″', COL.extra]].forEach(function (q) { var c = h('input', { type: 'checkbox', onchange: function () { vede[q[0]] = c.checked; upd(); } }); c.checked = vede[q[0]]; strati.appendChild(h('label', { style: 'min-width:0;margin-right:10px;cursor:pointer;color:' + q[2] }, [c, h('span', { text: ' ' + q[1] })])); });
 function der(f, k) { return function (x) { var e = 1e-4 * Math.max(1, Math.abs(x)); return k === 1 ? (f(x + e) - f(x - e)) / (2 * e) : (f(x + 10 * e) - 2 * f(x) + f(x - 10 * e)) / (100 * e * e); }; }
 function sa(k) { return st.mia || !st.guida && !(st.ex && !st.esito) || !!st.fatti[k]; }
 function tutto() { return st.mia || !st.guida && !(st.ex && !st.esito) || passiDi(F()).every(function (k) { return st.fatti[k]; }); }
 function freccia(G, l) { // comportamento vicino a un estremo del dominio
  var V = G.V, c = G.ctx, H = 34, X, Y, dx = 0, dy = 0, L = l.L.v; ctxStile(c);
  if (!isFinite(l.x.v)) { X = l.x.v > 0 ? G.W - 44 : 44; if (isFinite(L)) { Y = G.py(L); dx = l.x.v > 0 ? H : -H; } else { Y = L > 0 ? 44 : G.H - 44; dx = (l.x.v > 0 ? 1 : -1) * H * 0.6; dy = L > 0 ? -H * 0.8 : H * 0.8; } }
  else { X = G.px(l.x.v) + l.lato * 14; if (isFinite(L)) { G.punto(l.x.v, L, { col: COL.ok, vuoto: true }); return; } Y = L > 0 ? 44 : G.H - 44; dy = L > 0 ? -H : H; dx = -l.lato * 5; }
  U.freccia(c, X, Y, X + dx, Y + dy, COL.ok, 3);
 }
 function ctxStile(c) { c.setLineDash([]); c.globalAlpha = 1; }
 var G = R.crea({ vista: cat('classica').vista, titolo: 'grafico della funzione, costruito un passo alla volta', sfondo: function (G) {
  if (st.mia) return; var z = F(), V = G.V;
  if (sa('dom') && z.da) G.fasciaX(V[0], z.da.v, 'rgba(255,255,255,0.10)');
  if (sa('seg') && z.segno && !tutto()) pezzi(z, z.segno).forEach(function (q) { var a = Math.max(V[0], q[0].v), b = Math.min(V[1], q[1].v), su = q[2] === '+'; if (b <= a) return; var A = G.px(a), B = G.px(b), y0 = Math.max(6, Math.min(G.H - 6, G.py(0))); G.ctx.fillStyle = 'rgba(255,138,92,0.13)'; if (su) G.ctx.fillRect(A, y0, B - A, G.H - 6 - y0); else G.ctx.fillRect(A, 6, B - A, y0 - 6); });
 }, disegna: function (G) {
  var z = F(), V = G.V, cop = !tutto();
  if (st.mia) { if (vede.f) G.funzione(st.mia.f, { col: COL.f, et: 'f' }); if (vede.d1) G.funzione(der(st.mia.f, 1), { col: COL.g, larg: 1.6, et: 'f′' }); if (vede.d2) G.funzione(der(st.mia.f, 2), { col: COL.extra, larg: 1.6, et: 'f″' }); var r = st.ris = esplora(st.mia.f, V[0], V[1]); r.max.forEach(function (x) { G.punto(x, st.mia.f(x), { col: COL.g }); }); r.min.forEach(function (x) { G.punto(x, st.mia.f(x), { col: COL.g }); }); r.flessi.forEach(function (x) { G.punto(x, st.mia.f(x), { col: COL.extra, r: 4 }); }); datiMia(); return; }
  if (sa('dom')) z.buchi.concat(z.da ? [z.da.v] : []).forEach(function (x) { G.vert(x, { col: 'rgba(255,255,255,0.35)' }); });
  if (sa('asi')) z.asi.forEach(function (a) { if (a.v) G.vert(a.v.v, { col: COL.x0, larg: 2 }); else { var x1 = a.lato === '+' ? 0 : V[0], x2 = a.lato === '-' ? 0 : V[1]; G.funzione(function (x) { return a.m * x + a.q; }, { col: COL.x0, tratt: true, larg: 1.8, da: x1, a: x2 }); } });
  if (!cop) {
   if (vede.f) { if (sa('con')) pezzi(z, z.conv).forEach(function (q) { G.funzione(z.f, { col: q[2] === '+' ? COL.f : '#ff9d5c', larg: 2.6, da: q[0].v, a: q[1].v }); }); else G.funzione(z.f, { col: COL.f, et: 'f' }); }
   if (vede.d1) G.funzione(function (x) { return z.da && x <= 1e-3 ? NaN : der(z.f, 1)(x); }, { col: COL.g, larg: 1.6, alfa: 0.8, et: 'f′' }); if (vede.d2) G.funzione(function (x) { return z.da && x <= 2e-3 ? NaN : der(z.f, 2)(x); }, { col: COL.extra, larg: 1.6, alfa: 0.8, et: 'f″' });
  }
  if (cop && sa('lim')) z.lim.forEach(function (l) { freccia(G, l); });
  if (sa('seg') && z.segno) z.segno[0].forEach(function (n) { if (!buco(z, n.v)) G.punto(n.v, 0, { col: '#fff', r: 4 }); });
  if (cop && sa('mon')) pezzi(z, z.mono).forEach(function (q) { // striscia in basso: sale o scende
   var a = Math.max(V[0], q[0].v), b = Math.min(V[1], q[1].v); if (b <= a) return; var A = G.px(a) + 4, B = G.px(b) - 4, y = G.H - 22, d = Math.min(9, (B - A) / 3); if (B - A < 6) return; U.freccia(G.ctx, A, q[2] === '+' ? y + d : y - d, B, q[2] === '+' ? y - d : y + d, COL.g, 2.4); });
  if (sa('est')) estremi(z).forEach(function (e) { G.punto(e.x.v, e.y.v, { col: COL.g, et: e.tipo === 'massimo' ? 'max' : 'min' }); });
  if (sa('con') && vede.f) flessi(z).forEach(function (n) { G.punto(n.v, z.f(n.v), { col: COL.extra, r: 4.5, et: 'fl.' }); });
 } });
 var tab = h('div', {}), passi = h('div', { class: 'riga' });
 var UI = U.struttura(el, 'Studio di funzione guidato', [h('div', { class: 'riga' }, [h('label', { text: 'funzione' }), sel]), box, h('div', { class: 'riga' }, [h('button', { class: 'eb prim', text: '▶ Studiala passo per passo', onclick: guida }), h('button', { class: 'eb', text: 'Mostra tutto', onclick: function () { st.guida = false; st.ex = null; upd(); } })]), passi, G.nodo, strati,
  h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.f + '"></span>convessa · <span class="leg" style="background:#ff9d5c"></span>concava · <span class="leg" style="background:' + COL.x0 + '"></span>asintoti · <span class="leg" style="background:' + COL.g + '"></span>massimi e minimi · <span class="leg" style="background:' + COL.extra + '"></span>flessi. Durante lo studio: frecce verdi = limiti, zone rosse = dove il grafico non può stare, frecce gialle = sale o scende.' })],
  PASSI, function (tp) { st.guida = false; st.mia = null; box.style.display = 'none'; var e = genPasso(tp); caso(e); }, 'Tabella dello studio'); UI.extra.appendChild(tab);
 var esito0 = U.esitoFn('b9', st, opts), esito = function (ok) { if (st.guida) { st.fatti[st.ex.tipo] = 1; if (ok) st.giusti++; } esito0(ok); };
 function apri(id) { st.id = id; sel.value = id; st.mia = null; st.ex = null; st.guida = false; st.fatti = {}; box.style.display = 'none'; G.setBase(F().vista); upd(); }
 function caso(e) { st.id = e.fun; sel.value = e.fun; azzera(st, e); G.setBase(F().vista); upd(); }
 function guida() { if (st.mia) apri(st.id); st.guida = true; st.fatti = {}; st.giusti = 0; G.setBase(F().vista); azzera(st, dom(F(), passiDi(F())[0])); upd(); }
 function avanti() { var L = passiDi(F()), k = L.filter(function (x) { return !st.fatti[x]; })[0]; if (k) azzera(st, dom(F(), k)); else st.ex = null; upd(); }
 function datiMia() { var r = st.ris, m = st.mia, sc = function (L) { return L.length ? L.slice(0, 8).map(f4).join('; ') + (L.length > 8 ? '; …' : '') : 'nessuno'; }, pt = function (L) { return L.length ? L.slice(0, 6).map(function (x) { return '(' + f4(x) + '; ' + f4(m.f(x)) + ')'; }).join(' ') : 'nessuno'; };
  UI.kv.innerHTML = U.kvHtml([['f(x)', m.testo], ['zeri', sc(r.zeri)], ['massimi locali', pt(r.max)], ['minimi locali', pt(r.min)], ['flessi', sc(r.flessi)]]); tab.innerHTML = '<div class="nt">Valori numerici trovati nella finestra che vedi: servono a controllare i tuoi conti, non sono una dimostrazione. Sposta o allarga il grafico per cercare altrove.</div>'; }
 function upd() {
  G.aggiorna(); var z = F(), cop = !!(st.ex && !st.esito) || st.guida; UI.dati.classList.toggle('veil', !!(st.ex && !st.esito) && !st.guida);
  passi.innerHTML = ''; if (st.guida) passiDi(z).forEach(function (k) { var nome = PASSI.filter(function (q) { return q[0] === k; })[0][1], ora = st.ex && st.ex.tipo === k; passi.appendChild(h('span', { style: 'font-size:12px;padding:2px 8px;border-radius:99px;border:1px solid ' + (ora ? 'var(--hd)' : 'var(--bd)') + ';color:' + (st.fatti[k] ? 'var(--ok)' : ora ? 'var(--tx)' : 'var(--mu)'), text: (st.fatti[k] ? '✓ ' : '') + nome })); });
  if (!st.mia) {
   var riga = function (k, a, b) { return sa(k) ? [a, b] : [a, '…']; };
   var KV = [['f(x)', z.testo], riga('sim', 'simmetria', z.sim === 'nessuna' ? 'né pari né dispari' : z.sim), riga('dom', 'dominio', z.dom), riga('lim', 'limiti', z.lim.map(function (l) { return dirL(l) + ': ' + l.L.t; }).join(' · '))]; if (z.segno) KV.push(riga('seg', 'segno', parole(pezzi(z, z.segno), 'positiva', 'negativa')));
   KV.push(riga('mon', 'f′', z.d1), riga('mon', 'monotonia', parole(pezzi(z, z.mono), 'cresce', 'decresce')), riga('est', 'max e min', dirE(estremi(z)) + (estremi(z).length ? ' (' + estremi(z).map(function (e) { return 'f(' + e.x.t + ') = ' + e.y.t; }).join(', ') + ')' : '')), riga('asi', 'asintoti', dirA(z)), riga('con', 'f″', z.d2), riga('con', 'convessità', parole(pezzi(z, z.conv), 'convessa', 'concava')), riga('con', 'flessi', flessi(z).length ? 'x = ' + elenco(flessi(z).map(function (n) { return n.t; })) : 'nessuno'));
   UI.kv.innerHTML = U.kvHtml(KV); tab.innerHTML = ''; if (!cop || tutto()) tab.appendChild(h('div', { class: 'nt', text: z.nota }));
  }
  U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd);
  if (st.guida) { if (st.ex) { if (st.esito) UI.qbox.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb prim', text: passiDi(z).every(function (k) { return st.fatti[k]; }) ? 'Guarda il risultato' : 'Passo successivo', onclick: avanti }), h('span', { class: 'nt', style: 'margin-left:8px', text: 'Passo ' + (passiDi(z).indexOf(st.ex.tipo) + 1) + ' di ' + passiDi(z).length })])); }
   else { UI.qbox.innerHTML = ''; UI.qbox.appendChild(h('div', { class: 'fbk si', text: 'Studio finito: passi giusti ' + st.giusti + ' su ' + passiDi(z).length })); UI.qbox.appendChild(h('div', { class: 'nt', text: 'Confronta il grafico con quello che avresti disegnato tu. Prova a rifarlo su un foglio senza guardare.' })); UI.qbox.appendChild(h('button', { class: 'eb prim', text: 'Un\'altra funzione', onclick: function () { apri(U.pick(CAT.filter(function (q) { return q.id !== st.id; })).id); guida(); } })); } }
  else U.piedeDomanda(UI.qbox, st, function (t) { caso(genPasso(t)); }, function () { st.ex = null; upd(); });
 }
 upd();
}

function toolQuante(el, opts) {
 var st = U.nuovoStato(), raf = null; st.id = 'e2'; st.lam = 1; st.modo = 'iso';
 function Q() { return eq(st.id); }
 var sel = U.selettore(EQ.map(function (q) { return [q.id, q.orig]; }), st.id, function (v) { st.ex = null; apri(v); upd(); });
 var cur = h('div', {}), cl, crit = h('div', { class: 'riga' }), ba = h('button', { class: 'eb', text: '▶ Fai scorrere λ', onclick: function () { if (raf) ferma(); else parti(); } }), modo = h('div', { class: 'riga' });
 function ferma() { if (raf) g.cancelAnimationFrame(raf); raf = null; ba.textContent = '▶ Fai scorrere λ'; }
 function parti() { var L = Q().lam, t0 = null, da = st.lam >= L[1] - 1e-9 ? L[0] : st.lam; ba.textContent = '⏸ Ferma'; raf = g.requestAnimationFrame(function passo(ms) { if (!ba.isConnected || !raf) { raf = null; return; } if (t0 === null) t0 = ms; var l = da + (L[1] - L[0]) * (ms - t0) / 9000; if (l >= L[1]) { st.lam = L[1]; ferma(); } else { st.lam = l; raf = g.requestAnimationFrame(passo); } cl.set(st.lam); disegnaTutto(true); }); }
 function apri(id) { ferma(); st.id = id; sel.value = id; var q = Q(), L = q.lam; st.lam = L[0] + 0.7 * (L[1] - L[0]); st.modo = 'iso'; cur.innerHTML = ''; cl = U.cursore('λ', L[0], L[1], (L[1] - L[0]) / 400, st.lam, '', function (v) { ferma(); st.lam = v; disegnaTutto(); }, 4); cur.appendChild(cl); vista(); }
 function vista() { var q = Q(); G.setBase(st.modo === 'gra' ? q.vg : q.fissato ? q.vista : allarga(cat(q.F).vista, q.lam)); }
 function allarga(V, L) { return [V[0], V[1], Math.min(V[2], L[0] - 0.05 * (V[3] - V[2])), Math.max(V[3], L[1] + 0.05 * (V[3] - V[2]))]; }
 function coperto() { return !!(st.ex && !st.esito); }
 var G = R.crea({ vista: cat('cubica').vista, titolo: 'grafico di f con la retta orizzontale y = λ', disegna: function (G) {
  var q = Q(), cop = coperto(), z = fEq(q); if (cop) { G.ctx.fillStyle = 'rgba(255,255,255,0.7)'; G.ctx.font = '14px system-ui,sans-serif'; G.ctx.fillText('Il grafico compare dopo la risposta', 16, 26); return; }
  var S = soluzioni(q, st.lam);
  if (st.modo === 'gra') { G.funzione(q.g, { col: COL.f }); G.funzione(q.retta(st.lam), { col: COL.g }); S.forEach(function (x) { G.punto(x, q.g(x), { col: COL.no, r: 6 }); }); return; }
  if (q.fissato) { G.funzione(q.G(st.lam), { col: COL.f }); S.forEach(function (x) { G.punto(x, 0, { col: COL.no, r: 6 }); }); return; }
  z.buchi.concat(z.da ? [z.da.v] : []).forEach(function (x) { G.vert(x, { col: 'rgba(255,255,255,0.35)' }); });
  critici(z).forEach(function (c) { G.oriz(c.v, { col: 'rgba(192,132,252,0.55)', larg: 1 }); }); G.funzione(z.f, { col: COL.f }); G.oriz(st.lam, { col: COL.g, tratt: false, larg: 2.2, et: 'y = λ' }); S.forEach(function (x) { G.punto(x, st.lam, { col: COL.no, r: 6 }); G.segmento(x, st.lam, x, 0, { col: COL.no, larg: 1, tratt: true }); });
 } });
 var tab = h('div', {}), UI = U.struttura(el, 'Quante soluzioni?', [h('div', { class: 'riga' }, [h('label', { text: 'equazione' }), sel]), modo, G.nodo, cur, crit, h('div', { class: 'riga' }, [ba]), h('div', { class: 'nt', text: 'I punti arancioni sono le soluzioni. Le linee viola sono i valori di λ in cui il numero di soluzioni può cambiare: valori nei massimi e minimi locali e limiti finiti.' })],
  [['qn', 'Quante soluzioni?'], ['qlam', 'Per quali λ?'], ['qiso', 'Quale funzione studio?']], nuova, 'I casi'); UI.extra.appendChild(tab);
 var esito = U.esitoFn('b9', st, opts);
 function disegnaTutto() {
  var q = Q(), z = fEq(q), K = casi(z), S = soluzioni(q, st.lam), n = quante(z, st.lam), cop = coperto(); G.aggiorna();
  UI.kv.innerHTML = U.kvHtml([['equazione', q.orig], ['come si imposta', q.passo], [q.fissato ? 'si studia' : 'f(x) = λ con', q.fissato ? 'log(1 + x) − λx' : 'f(x) = ' + z.testo], ['λ', f4(st.lam)], ['soluzioni', n === 0 ? 'nessuna' : n + ' → x ≈ ' + S.map(f3).join('; ')]]);
  tab.innerHTML = '<table style="width:100%;font-size:15px;border-collapse:collapse;margin-top:8px"><tr style="color:var(--mu);text-align:left"><th>λ</th><th>soluzioni</th></tr>' + K.map(function (r) { var qui = r.punto ? Math.abs(st.lam - r.punto.v) < 1e-9 : st.lam > r.da.v + 1e-9 && st.lam < r.a.v - 1e-9; return '<tr style="' + (qui ? 'background:rgba(255,210,74,0.18);font-weight:700' : '') + '"><td style="padding:3px 6px">' + U.esc(r.t) + '</td><td>' + r.n + '</td></tr>'; }).join('') + '</table>' + (q.perche ? '<div class="nt">' + U.esc(q.perche) + '</div>' : '') + (st.modo === 'gra' ? '<div class="nt" style="color:var(--tx)">Così si vede quante volte si incontrano, ma il disegno da solo non dimostra niente: vicino al caso limite non si distingue tra 0, 1 e 2 incontri. La giustificazione è lo studio di f.</div>' : '');
  UI.dati.classList.toggle('veil', cop); cur.style.display = cop ? 'none' : ''; crit.style.display = cop ? 'none' : ''; ba.parentNode.style.display = cop ? 'none' : ''; modo.style.display = cop ? 'none' : '';
 }
 function upd() {
  var q = Q(); if (coperto()) ferma(); crit.innerHTML = ''; crit.appendChild(h('span', { class: 'nt', style: 'margin:0', text: critici(fEq(q)).length ? 'vai a λ =' : 'nessun valore speciale di λ' })); critici(fEq(q)).forEach(function (c) { crit.appendChild(h('button', { class: 'eb', text: c.t, onclick: function () { ferma(); st.lam = c.v; cl.set(c.v); disegnaTutto(); } })); });
  modo.innerHTML = ''; if (q.g) [['iso', q.fissato ? 'g(x) = 0 con λ fissato' : 'f(x) = λ (λ isolato)'], ['gra', 'due grafici sovrapposti']].forEach(function (m) { modo.appendChild(h('button', { class: 'eb' + (st.modo === m[0] ? ' on' : ''), text: m[1], onclick: function () { st.modo = m[0]; vista(); upd(); } })); });
  disegnaTutto(); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { var e = tp === 'qn' ? genN() : tp === 'qlam' ? genLam() : genIsola(); apri(e.eq); azzera(st, e); if (e.lam !== undefined) { st.lam = e.lam; cl.set(e.lam); var L = Q().lam; if (e.lam < L[0] || e.lam > L[1]) G.setBase(allarga(Q().vista || cat(Q().F).vista, [Math.min(L[0], e.lam), Math.max(L[1], e.lam)])); } upd(); }
 apri('e2'); upd();
}

function toolCorde(el, opts) {
 var st = U.nuovoStato(); st.id = 'q1'; st.x = 0; st.y = 2; st.t = 0.5; st.cono = false;
 function K() { return corda(st.id); }
 function est(c) { var a = isFinite(c.a.v) ? c.a.v : -6, b = isFinite(c.b.v) ? c.b.v : Math.max(6, a + 6); if (c.apA) a += 0.001; return [a, b]; }
 var sel = U.selettore(CORDE.map(function (c) { return [c.id, c.testo + ' in ' + insI(c)]; }), st.id, function (v) { st.ex = null; apri(v); upd(); }), cur = h('div', {}), cx, cy, ct;
 function apri(id, xy) { st.id = id; sel.value = id; var c = K(), I = est(c), w = I[1] - I[0]; st.x = xy ? xy[0] : I[0] + 0.2 * w; st.y = xy ? xy[1] : I[0] + 0.7 * w; cur.innerHTML = ''; cx = U.cursore('primo punto x', I[0], I[1], 'any', st.x, '', function (v) { st.x = v; disegna(); }); cy = U.cursore('secondo punto y', I[0], I[1], 'any', st.y, '', function (v) { st.y = v; disegna(); }); ct = U.cursore('λ (posizione sulla corda)', 0, 1, 0.01, st.t, '', function (v) { st.t = v; disegna(); }); [cx, cy, ct].forEach(function (z) { cur.appendChild(z); });
  var ys = [], i; for (i = 0; i <= 80; i++) { var y = c.f(I[0] + w * i / 80); if (isFinite(y)) ys.push(y); } var lo = Math.max(-12, Math.min.apply(null, ys)), hi = Math.min(18, Math.max.apply(null, ys)), m = Math.max(0.6, (hi - lo) * 0.2); G.setBase([I[0] - 0.08 * w, I[1] + 0.08 * w, lo - m, hi + m]); }
 var G = R.crea({ vista: [-2, 4, -2, 10], titolo: 'grafico con la corda tra due punti', sfondo: function (G) {
  var c = K(), I = [c.a.v, c.b.v]; if (isFinite(I[0])) G.fasciaX(G.V[0], I[0], 'rgba(255,255,255,0.10)'); if (isFinite(I[1])) G.fasciaX(I[1], G.V[1], 'rgba(255,255,255,0.10)'); if (!st.cono || !isFinite(c.L.v) || st.ex && !st.esito) return;
  var x = G.ctx, V = G.V, y0 = c.f(st.x), W = V[1] - V[0]; x.fillStyle = 'rgba(81,207,102,0.16)'; [-1, 1].forEach(function (s) { x.beginPath(); x.moveTo(G.px(st.x), G.py(y0)); x.lineTo(G.px(st.x + s * W), G.py(y0 + c.L.v * W)); x.lineTo(G.px(st.x + s * W), G.py(y0 - c.L.v * W)); x.closePath(); x.fill(); });
 }, disegna: function (G) {
  var c = K(), a = c.f(st.x), b = c.f(st.y), cop = !!(st.ex && !st.esito); G.funzione(c.f, { col: COL.f, da: c.a.v, a: c.b.v }); if (cop && st.ex.tipo !== 'cpen') return;
  var s = pend(c, st.x, st.y), X = [G.V[0], G.V[1]]; // retta della corda prolungata (tratteggiata): si vede la pendenza anche quando i punti sono vicinissimi
  if (s !== null && isFinite(s)) { if (Math.abs(s) > 1e-9) { var u = st.x + (G.V[2] - a) / s, w = st.x + (G.V[3] - a) / s; X = [Math.max(X[0], Math.min(u, w)), Math.min(X[1], Math.max(u, w))]; } if (X[1] > X[0]) G.segmento(X[0], a + s * (X[0] - st.x), X[1], a + s * (X[1] - st.x), { col: 'rgba(255,212,59,0.55)', larg: 1.4, tratt: true }); }
  var vicini = Math.abs(G.px(st.x) - G.px(st.y)) < 16, primo = st.x <= st.y; G.segmento(st.x, a, st.y, b, { col: COL.g, larg: 2.6 }); G.punto(st.x, a, { col: COL.g }); G.punto(st.y, b, { col: COL.g });
  G.testo('x', st.x, a, COL.g, vicini && primo ? -16 : 7); G.testo('y', st.y, b, COL.g, vicini && !primo ? -16 : 7);
  if (cop) return; var m = st.t * st.x + (1 - st.t) * st.y, ym = st.t * a + (1 - st.t) * b; G.segmento(m, c.f(m), m, ym, { col: COL.extra, larg: 1.6, tratt: true }); G.punto(m, ym, { col: COL.extra, r: 4.5 }); G.punto(m, c.f(m), { col: COL.f, r: 4.5 });
 } });
 var bc = h('button', { class: 'eb', text: 'Mostra il cono di pendenze ±L', onclick: function () { st.cono = !st.cono; bc.className = 'eb' + (st.cono ? ' on' : ''); disegna(); } }), be = h('button', { class: 'eb', text: 'Cerca la corda più ripida', onclick: function () { var c = K(), I = est(c), best = 0, q = null, i, x, y; if (!isFinite(c.b.v)) I[1] = Math.min(I[1], G.V[1]); for (i = 0; i <= 1200; i++) { x = I[0] + (I[1] - I[0]) * 0.997 * i / 1200; y = x + (I[1] - I[0]) * 0.002; var fx = c.f(x), v = Math.abs(pend(c, x, y)); if (v > best && fx > G.V[2] && c.f(y) < G.V[3]) { best = v; q = [x, y]; } } if (q) { st.x = q[0]; st.y = q[1]; cx.set(st.x); cy.set(st.y); disegna(); } } });
 var UI = U.struttura(el, 'Corde: convessità e Lipschitz', [h('div', { class: 'riga' }, [h('label', { text: 'funzione' }), sel]), G.nodo, cur, h('div', { class: 'riga' }, [bc, be]), h('div', { class: 'nt', text: 'La corda (gialla) unisce due punti del grafico; il tratteggio è la retta su cui sta. Convessa: la corda sta sopra il grafico, comunque scegli x e y. Lipschitziana: la pendenza della corda resta tra −L e L, comunque scegli x e y.' })],
  [['cconv', 'Convessa o concava?'], ['clip', 'È lipschitziana?'], ['cpen', 'Pendenza della corda']], nuova, 'La corda'), esito = U.esitoFn('b9', st, opts);
 function disegna() {
  var c = K(), cop = !!(st.ex && !st.esito), m = st.t * st.x + (1 - st.t) * st.y, fm = c.f(m), cm = st.t * c.f(st.x) + (1 - st.t) * c.f(st.y), s = Math.abs(st.x - st.y) < 1e-9 ? null : pend(c, st.x, st.y); G.aggiorna();
  UI.kv.innerHTML = U.kvHtml([['funzione', c.testo + ' in ' + insI(c)], ['pendenza della corda', s === null ? 'i due punti coincidono' : f4(s)], ['f(λx + (1 − λ)y)', f4(fm)], ['λf(x) + (1 − λ)f(y)', f4(cm) + (Math.abs(cm - fm) < 1e-9 * (1 + Math.abs(cm)) ? ': uguali' : cm > fm ? ': la corda è sopra' : ': la corda è sotto')], ['f′(x)', c.d1], ['lipschitziana', isFinite(c.L.v) ? 'sì, costante ' + c.L.t : 'no'], ['perché', c.per], ['convessità', CV[c.conv]]]);
  bc.disabled = !isFinite(c.L.v); UI.dati.classList.toggle('veil', cop); cur.style.display = cop ? 'none' : ''; bc.parentNode.style.display = cop ? 'none' : '';
 }
 function upd() { disegna(); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); }); }
 function nuova(tp) { var e = tp === 'clip' ? genLip() : tp === 'cconv' ? genConv() : genPend(); apri(e.corda, e.xy); azzera(st, e); upd(); }
 apri('q1'); upd();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'studio', title: 'Studio di funzione guidato', units: ['l58-2', 'l58-1', 'l58-3', 'l59-1', 'l59-2', 'l59-3', 'l60-2', 'l60-3'] },
 { id: 'quante', title: 'Quante soluzioni?', units: ['l61-2', 'l61-1', 'l61-3', 'l62-1', 'l62-2', 'l64-2'] },
 { id: 'corde', title: 'Corde: convessità e Lipschitz', units: ['l63-3', 'l60-1', 'l63-1', 'l63-2'] },
 { id: 'ssim', title: 'Simmetrie', units: ['l58-1'], nascosto: true }, { id: 'sdom', title: 'Dominio', units: ['l58-1'], nascosto: true }, { id: 'slim', title: 'Limiti agli estremi', units: ['l58-2'], nascosto: true }, { id: 'sseg', title: 'Segno', units: ['l58-2'], nascosto: true },
 { id: 'smon', title: 'Monotonia', units: ['l58-2'], nascosto: true }, { id: 'sest', title: 'Massimi e minimi', units: ['l58-2'], nascosto: true }, { id: 'sasi', title: 'Asintoti', units: ['l59-2'], nascosto: true }, { id: 'scon', title: 'Convessità e flessi', units: ['l60-2'], nascosto: true },
 { id: 'qn', title: 'Contare le soluzioni', units: ['l61-2'], nascosto: true }, { id: 'qlam', title: 'Per quali λ', units: ['l61-2'], nascosto: true }, { id: 'qiso', title: 'Isolare λ', units: ['l61-3'], nascosto: true },
 { id: 'clip', title: 'Costante di Lipschitz', units: ['l63-2'], nascosto: true }, { id: 'cconv', title: 'Convessa o concava', units: ['l60-1'], nascosto: true }, { id: 'cpen', title: 'Pendenza di una corda', units: ['l63-3'], nascosto: true }
];
var FN = { studio: toolStudio, quante: toolQuante, corde: toolCorde };
g.AtlasAnB9 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var fn = FN[opts.tool]; if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; } Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); }); },
 _core: { CAT: CAT, cat: cat, PASSI: PASSI, passiDi: passiDi, pezzi: pezzi, parole: parole, estremi: estremi, flessi: flessi, dirA: dirA, dirE: dirE, dirL: dirL, dom: dom, genPasso: genPasso, tratti: tratti, quante: quante, critici: critici, casi: casi, insieme: insieme, EQ: EQ, eq: eq, fEq: fEq, soluzioni: soluzioni, genN: genN, genLam: genLam, genIsola: genIsola, CORDE: CORDE, corda: corda, pend: pend, genLip: genLip, genConv: genConv, genPend: genPend, esplora: esplora, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAnB9;
})(typeof window !== 'undefined' ? window : globalThis);
