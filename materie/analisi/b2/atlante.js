/* Analisi · Blocco 2 · Laboratori sulle funzioni (lezioni 3 e 10–15).
 * (1) rette: la retta orizzontale y = λ, dominio e codominio da scegliere, numero di soluzioni, iniettiva e surgettiva, immagini e controimmagini;
 * (2) grafici: f(x) + a, f(x + a), −f(x), f(−x), |f(x)|, f(|x|), simmetrie e periodi;
 * (3) cerchio: arcsen(sen α), arccos(cos α), arctg(tg α) sul cerchio goniometrico.
 * Immagini e iniettività del catalogo sono scritte a mano e ricontrollate nei test; gli angoli sono frazioni esatte di π. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('../core/grafico.js') : null);
var COL = R.COL, h = U.h, INF = Infinity, PI = Math.PI, f3 = function (x) { return N.fmt(Math.abs(x) < 1e-9 ? 0 : x, 3); };
function mcd(a, b) { return b ? mcd(b, a % b) : Math.abs(a); }
function fraz(p, q) { q = q || 1; if (q < 0) { p = -p; q = -q; } var m = mcd(p, q) || 1; p /= m; q /= m; return (p < 0 ? '−' : '') + Math.abs(p) + (q === 1 ? '' : '/' + q); }
function num(n) { return n === INF ? '+∞' : n === -INF ? '−∞' : String(n).replace('-', '−'); }
/* n·π/m */
function pig(n, m) { if (!n) return '0'; var k = mcd(n, m); n /= k; m /= k; return (n < 0 ? '−' : '') + (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'π' + (m === 1 ? '' : '/' + m); }
/* intervallo [a, b, a compreso, b compreso] scritto; pi = true se gli estremi sono multipli di π/2 */
function est(x) { if (!isFinite(x)) return num(x); var k = x / (PI / 2); return Math.abs(k - Math.round(k)) < 1e-12 && k !== 0 ? pig(Math.round(k), 2) : num(x); }
function interv(I) { return I[0] === -INF && I[1] === INF ? 'ℝ' : (I[2] ? '[' : ']') + est(I[0]) + ', ' + est(I[1]) + (I[3] ? ']' : '['); }
function sta(x, I) { return (I[2] ? x >= I[0] - 1e-12 : x > I[0]) && (I[3] ? x <= I[1] + 1e-12 : x < I[1]); }

/* ================= catalogo per le rette orizzontali ================= */
/* sol(l) = tutte le soluzioni reali di f(x) = l (per le periodiche quelle in un tratto largo); D = [dominio, immagine, iniettiva] */
var RR = [-INF, INF, false, false], POS = [0, INF, true, false];
function cubica(l) { /* x³ − 3x = l */ var L = [], f = function (x) { return x * x * x - 3 * x - l; }; [[-1e3, -1], [-1, 1], [1, 1e3]].forEach(function (z) { var a = z[0], b = z[1], s = f(a); if (s === 0) { L.push(a); return; } if (f(b) === 0) { L.push(b); return; } if (s * f(b) > 0) return; for (var i = 0; i < 100; i++) { var m = (a + b) / 2; if (f(m) * s > 0) a = m; else b = m; } L.push((a + b) / 2); }); return unici(L); }
function unici(L) { return L.sort(function (a, b) { return a - b; }).filter(function (x, i, A) { return !i || x - A[i - 1] > 1e-9; }); }
function giri(L, T) { var M = []; L.forEach(function (x) { for (var k = -8; k <= 8; k++) M.push(x + k * T); }); return unici(M); }
var FUN = [
 { id: 'quad', s: 'x²', f: function (x) { return x * x; }, sol: function (l) { return l < 0 ? [] : unici([-Math.sqrt(l), Math.sqrt(l)]); }, vista: [-4, 4, -3, 7], D: [[RR, POS, false], [POS, POS, true], [[-1, 2, true, true], [0, 4, true, true], false]] },
 { id: 'cubo', s: 'x³', f: function (x) { return x * x * x; }, sol: function (l) { return [Math.cbrt(l)]; }, vista: [-3, 3, -6, 6], D: [[RR, RR, true], [POS, POS, true]] },
 { id: 'mod', s: '|x² − 4|', f: function (x) { return Math.abs(x * x - 4); }, sol: function (l) { if (l < 0) return []; var L = [-Math.sqrt(4 + l), Math.sqrt(4 + l)]; if (l <= 4) L.push(-Math.sqrt(4 - l), Math.sqrt(4 - l)); return unici(L); }, vista: [-4.5, 4.5, -3, 8], D: [[RR, POS, false], [POS, POS, false], [[2, INF, true, false], POS, true]] },
 { id: 'cub3', s: 'x³ − 3x', f: function (x) { return x * x * x - 3 * x; }, sol: cubica, vista: [-3.5, 3.5, -6, 6], D: [[RR, RR, false], [[1, INF, true, false], [-2, INF, true, false], true], [[-1, 1, true, true], [-2, 2, true, true], true]] },
 { id: 'exp', s: 'e^x', f: Math.exp, sol: function (l) { return l > 0 ? [Math.log(l)] : []; }, vista: [-4, 3, -2, 6], D: [[RR, [0, INF, false, false], true], [POS, [1, INF, true, false], true]] },
 { id: 'sen', s: 'sen x', f: Math.sin, per: true, sol: function (l) { return Math.abs(l) > 1 ? [] : giri([Math.asin(l), PI - Math.asin(l)], 2 * PI); }, vista: [-7, 7, -2, 2], D: [[RR, [-1, 1, true, true], false], [[-PI / 2, PI / 2, true, true], [-1, 1, true, true], true], [[0, PI, true, true], [0, 1, true, true], false]] },
 { id: 'cos', s: 'cos x', f: Math.cos, per: true, sol: function (l) { return Math.abs(l) > 1 ? [] : giri([Math.acos(l), -Math.acos(l)], 2 * PI); }, vista: [-7, 7, -2, 2], D: [[RR, [-1, 1, true, true], false], [[0, PI, true, true], [-1, 1, true, true], true], [[0, 2 * PI, true, true], [-1, 1, true, true], false]] },
 { id: 'atg', s: 'arctg x', f: Math.atan, sol: function (l) { return Math.abs(l) < PI / 2 ? [Math.tan(l)] : []; }, vista: [-7, 7, -2.5, 2.5], D: [[RR, [-PI / 2, PI / 2, false, false], true]] },
 { id: 'piatta', s: 'x − |x + 4|', f: function (x) { return x - Math.abs(x + 4); }, sol: function (l) { return l < -4 ? [(l - 4) / 2] : []; }, piatto: { l: -4, da: -4 }, vista: [-9, 5, -12, 3], D: [[RR, [-INF, -4, false, true], false]] }
];
/* numero di soluzioni in A (Infinity se sono infinite) */
function quante(F, A, l) { var im = F.D.filter(function (z) { return z[0] === A; })[0][1]; if (F.per && !isFinite(A[0])) return sta(l, im) ? INF : 0; if (F.piatto && Math.abs(l - F.piatto.l) < 1e-9) return INF; return F.sol(l).filter(function (x) { return sta(x, A); }).length; }
var RIS = ['iniettiva e surgettiva', 'iniettiva, non surgettiva', 'surgettiva, non iniettiva', 'né iniettiva né surgettiva'];
function verdetto(inj, sur) { return inj ? (sur ? 0 : 1) : sur ? 2 : 3; }

/* ================= domande: rette ================= */
function genIn() { var F = U.pick(FUN), z = U.pick(F.D), im = interv(z[1]), B = Math.random() < 0.5 || im === 'ℝ' ? 'ℝ' : im, v = verdetto(z[2], B === im), o = U.opzioni(RIS[v], RIS); return { tipo: 'rin', tool: 'rin', F: F, A: z[0], B: B, v: v, opz: o.opz, ok: o.ok, testo: 'f(x) = ' + F.s + ' come funzione da ' + interv(z[0]) + ' a ' + B + ' è:', sol: 'L\'immagine è ' + im + (B === im ? ', cioè tutto il codominio.' : ', più piccola del codominio.') + (z[2] ? ' Nel dominio scelto è strettamente monotona.' : ' Nel dominio scelto ci sono punti diversi con lo stesso valore.') }; }
function genNum() {
 var t = U.rnd(0, 3), a = U.rnd(1, 4), k, f, s, A, n, dove = '', sol, D = [0, 1, 2, 3, 4];
 if (t === 0) { k = U.pick([a * a, a * a, 0, U.rnd(1, a * a), a * a + U.rnd(1, 5), -U.rnd(1, 4)]); s = '|x² − ' + a * a + '| = ' + num(k); f = function (x) { return Math.abs(x * x - a * a) - k; }; A = [-12, 12]; n = k < 0 ? 0 : k === 0 ? 2 : k < a * a ? 4 : k === a * a ? 3 : 2; sol = 'La gobba centrale arriva a ' + a * a + ' in x = 0. ' + (k < 0 ? 'Un modulo non è mai negativo.' : k === 0 ? 'Il grafico tocca l\'asse solo in ±' + a + '.' : k < a * a ? 'La retta y = ' + k + ' taglia la gobba due volte e i rami esterni altre due.' : k === a * a ? 'La retta y = ' + k + ' tocca la cima della gobba e taglia i due rami.' : 'La retta passa sopra la gobba: restano i due rami.'); }
 else if (t === 1) { var m = U.rnd(2, 5), c = U.pick(['1/2', '1/3', '−1/2', '2/3', '1', '−1', '0', '2']), v = { '1/2': 0.5, '1/3': 1 / 3, '−1/2': -0.5, '2/3': 2 / 3, '1': 1, '−1': -1, '0': 0, '2': 2 }[c]; s = 'sen x = ' + c; dove = ' in [0, ' + pig(m, 1) + ']'; f = function (x) { return Math.sin(x) - v; }; A = [0, m * PI]; n = 0; for (k = 0; k < m; k++) n += v === 0 ? 1 : k % 2 === 0 ? (v > 0 && v < 1 ? 2 : v === 1 ? 1 : 0) : (v < 0 && v > -1 ? 2 : v === -1 ? 1 : 0); if (v === 0) n = m + 1; D = [n + 1, n - 1, n + 2, 2 * n, m]; sol = v === 0 ? 'Il seno si annulla nei multipli di π: da 0 a ' + pig(m, 1) + ' sono ' + n + ', estremi compresi.' : Math.abs(v) > 1 ? 'Il seno non supera mai 1.' : 'Il seno è ' + (v > 0 ? 'positivo in [0, π], [2π, 3π], …' : 'negativo in [π, 2π], [3π, 4π], …') + ': in ognuno di questi tratti ci sono ' + (Math.abs(v) === 1 ? '1 soluzione' : '2 soluzioni') + '.'; }
 else if (t === 2) { k = U.pick([-a, -a - U.rnd(1, 5), -a + U.rnd(1, 5)]); s = 'x − |x + ' + a + '| = ' + num(k); f = function (x) { return x - Math.abs(x + a) - k; }; A = [-20, 20]; n = k === -a ? INF : k < -a ? 1 : 0; sol = 'Per x ≥ −' + a + ' vale sempre −' + a + '; per x < −' + a + ' vale 2x + ' + a + ', che prende una volta ogni valore minore di −' + a + '.'; }
 else { var b = U.rnd(a, 2 * a + 2); k = U.pick([-a * a, -U.rnd(1, a * a), 0, b * b - 2 * a * b, U.rnd(1, 4)]); s = 'x² − ' + 2 * a + 'x = ' + num(k); dove = ' in [0, ' + b + ']'; f = function (x) { return x * x - 2 * a * x - k; }; A = [0, b]; var d = a * a + k, L = d < 0 ? [] : unici([a - Math.sqrt(d), a + Math.sqrt(d)]); n = L.filter(function (x) { return x >= -1e-9 && x <= b + 1e-9; }).length; D = [0, 1, 2, 3, 'infinite']; sol = d === 0 ? 'La retta tocca il vertice in x = ' + a + '.' : 'Su ℝ le soluzioni sono ' + a + ' ± √' + d + (Number.isInteger(Math.sqrt(d)) ? ', cioè ' + num(L[0]) + ' e ' + num(L[1]) : ', circa ' + f3(L[0]) + ' e ' + f3(L[1])) + '. Si tengono quelle in [0, ' + b + '].'; }
 var r = n === INF ? 'infinite' : String(n), o = U.opzioni(r, U.mescola(D.filter(function (x) { return x === 'infinite' || x >= 0; }).map(String).concat(['infinite'])));
 return { tipo: 'rnu', tool: 'rnu', s: s, f: f, A: A, n: n, opz: o.opz, ok: o.ok, testo: 'Quante soluzioni ha ' + s + dove + '?', sol: sol };
}
function genIm() {
 var p = U.rnd(-2, 3), a = U.rnd(-4, 4), b = a + U.rnd(2, 5), ai = Math.random() < 0.6, bi = Math.random() < 0.6, f = function (x) { return x * x - 2 * p * x; }, ya = f(a), yb = f(b), s = 'x²' + (p ? (p > 0 ? ' − ' : ' + ') + 2 * Math.abs(p) + 'x' : ''), I, den = p > a && p < b;
 var hi = ya > yb ? [ya, ai] : yb > ya ? [yb, bi] : [ya, ai || bi], lo = den ? [-p * p, true] : ya < yb ? [ya, ai] : [yb, bi]; I = [lo[0], hi[0], lo[1], hi[1]];
 var e1 = [Math.min(ya, yb), Math.max(ya, yb), ya < yb ? ai : bi, ya < yb ? bi : ai], D = [e1, [I[0], I[1], !I[2], I[3]], [I[0], I[1], I[2], !I[3]], [0, I[1], true, I[3]], [I[0], I[1] + 1, I[2], I[3]], [I[0] - 1, I[1], I[2], I[3]]].filter(function (J) { return J[0] < J[1]; }).map(interv), o = U.opzioni(interv(I), D);
 return { tipo: 'rim', tool: 'rim', s: s, f: f, A: [a, b, ai, bi], I: I, opz: o.opz, ok: o.ok, testo: 'Qual è l\'immagine di ' + interv([a, b, ai, bi]) + ' con f(x) = ' + s + '?', sol: 'Il vertice è in x = ' + num(p) + ', dove f vale ' + num(-p * p) + (den ? ': sta nell\'intervallo, quindi è il minimo. ' : ': è fuori, quindi f è monotona nell\'intervallo. ') + 'Agli estremi f(' + num(a) + ') = ' + num(ya) + ' e f(' + num(b) + ') = ' + num(yb) + '; un estremo escluso non viene raggiunto.' };
}
function genCo() {
 var p = U.rnd(-2, 3), m = U.rnd(0, 2), n = m + U.rnd(1, 3), t = U.rnd(0, 2), s = p ? '(x ' + (p > 0 ? '− ' : '+ ') + Math.abs(p) + ')²' : 'x²', f = function (x) { return (x - p) * (x - p); }, E, S, c = t !== 2;
 if (t === 0 && m === 0) m = 1, n = m + U.rnd(1, 3); E = t === 0 ? [m * m, n * n, true, true] : [-INF, n * n, false, t === 1]; S = t === 0 ? [[p - n, p - m, true, true], [p + m, p + n, true, true]] : [[p - n, p + n, c, c]];
 var w = function (L) { return L.map(interv).join(' ∪ '); }, r = w(S), D = [w([[p - n, p + n, true, true]]), w([[p - n, p + n, false, false]]), w([[p + (t ? 0 : m), p + n, true, c]]), t ? w([[-INF, p + n, false, c]]) : w([[-n, -m, true, true], [m, n, true, true]]), w([[p - n * n, p + n * n, c, c]]), w([[p - n - 1, p + n + 1, c, c]])], o = U.opzioni(r, D);
 return { tipo: 'rco', tool: 'rco', s: s, f: f, E: E, S: S, opz: o.opz, ok: o.ok, testo: 'Qual è la controimmagine di ' + interv(E) + ' con f(x) = ' + s + '?', sol: 'Si risolve ' + (t === 0 ? m * m + ' ≤ ' + s + ' ≤ ' + n * n + ', cioè ' + m + ' ≤ |x' + (p ? (p > 0 ? ' − ' : ' + ') + Math.abs(p) : '') + '| ≤ ' + n : s + (c ? ' ≤ ' : ' < ') + n * n + ', cioè |x' + (p ? (p > 0 ? ' − ' : ' + ') + Math.abs(p) : '') + '|' + (c ? ' ≤ ' : ' < ') + n) + '.' };
}
var ESP = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷' };
function genEq() {
 var n = U.rnd(2, 7), b = U.rnd(2, 3), a = U.rnd(-6, 6), c = U.rnd(-6, 6); if (a === c || a === -c || !a || !c) return genEq(); var L = function (k, q) { return '(' + (k === 1 ? '' : k) + 'x ' + (q < 0 ? '− ' : '+ ') + Math.abs(q) + ')' + ESP[n]; }, x1 = [a - c, b - 1], x2 = [-a - c, b + 1], A = fraz(x1[0], x1[1]), B = fraz(x2[0], x2[1]), v = x1[0] / x1[1] < x2[0] / x2[1] ? [A, B] : [B, A]; if (A === B) return genEq(); var due = 'x = ' + v[0] + ' e x = ' + v[1], O = ['solo x = ' + A, 'solo x = ' + B, due, 'solo x = ' + fraz(-x1[0], x1[1]), 'x = ' + (v[0] === A ? fraz(-x2[0], x2[1]) + ' e x = ' + fraz(-x1[0], x1[1]) : fraz(-x1[0], x1[1]) + ' e x = ' + fraz(-x2[0], x2[1]))], r = n % 2 ? O[0] : due, o = U.opzioni(r, O);
 return { tipo: 'req', tool: 'req', n: n, a: a, b: b, c: c, opz: o.opz, ok: o.ok, testo: 'Quali sono le soluzioni reali di ' + L(1, a) + ' = ' + L(b, c) + '?', sol: n % 2 ? 'L\'esponente è dispari: la potenza è iniettiva e si possono uguagliare le basi. x = ' + A + '.' : 'L\'esponente è pari: la potenza non è iniettiva. Le basi sono uguali (x = ' + A + ') oppure opposte (x = ' + B + ').' };
}

/* ================= grafici trasformati ================= */
var BASI = [
 { id: 'par', s: 'x² − 2x', f: function (x) { return x * x - 2 * x; }, vista: [-5, 5, -4, 6] },
 { id: 'ret', s: 'x − 2', f: function (x) { return x - 2; }, vista: [-6, 6, -5, 5] },
 { id: 'exp', s: 'e^x − 2', f: function (x) { return Math.exp(x) - 2; }, vista: [-5, 5, -5, 5] },
 { id: 'sen', s: 'sen x', f: Math.sin, vista: [-7, 7, -3, 3] },
 { id: 'cub', s: 'x³ − 3x + 1', f: function (x) { return x * x * x - 3 * x + 1; }, vista: [-4, 4, -5, 5] }
];
function sg(a) { return (a < 0 ? '− ' : '+ ') + f3(Math.abs(a)); }
var TRA = [
 { id: 'su', s: function (a) { return 'f(x) ' + sg(a); }, t: function (f, a) { return function (x) { return f(x) + a; }; }, d: function (a) { return 'tutto il grafico ' + (a >= 0 ? 'sale' : 'scende') + ' di ' + f3(Math.abs(a)); } },
 { id: 'lato', s: function (a) { return 'f(x ' + sg(a) + ')'; }, t: function (f, a) { return function (x) { return f(x + a); }; }, d: function (a) { return 'tutto il grafico va a ' + (a >= 0 ? 'sinistra' : 'destra') + ' di ' + f3(Math.abs(a)); } },
 { id: 'men', s: function () { return '−f(x)'; }, t: function (f) { return function (x) { return -f(x); }; }, d: function () { return 'simmetria rispetto all\'asse x'; } },
 { id: 'inv', s: function () { return 'f(−x)'; }, t: function (f) { return function (x) { return f(-x); }; }, d: function () { return 'simmetria rispetto all\'asse y'; } },
 { id: 'fuori', s: function () { return '|f(x)|'; }, t: function (f) { return function (x) { return Math.abs(f(x)); }; }, d: function () { return 'le parti sotto l\'asse x si ribaltano sopra'; } },
 { id: 'dentro', s: function () { return 'f(|x|)'; }, t: function (f) { return function (x) { return f(Math.abs(x)); }; }, d: function () { return 'la parte con x ≥ 0 si copia a sinistra: è sempre pari'; } }
];
function diverse(f, k, V) { var m = 0; for (var i = 0; i <= 60; i++) { var x = V[0] + (V[1] - V[0]) * i / 60, a = f(x), b = k(x); a = Math.max(V[2], Math.min(V[3], a)); b = Math.max(V[2], Math.min(V[3], b)); m = Math.max(m, Math.abs(a - b)); } return m > (V[3] - V[2]) * 0.08; }
function genGr() {
 for (var q = 0; q < 200; q++) { var B = U.pick(BASI), a = U.pick([-2, -1, 1, 2]), T = []; TRA.forEach(function (Z) { T.push([Z.s(a), Z.t(B.f, a), Z.d(a)]); if (Z.id === 'su' || Z.id === 'lato') T.push([Z.s(-a), Z.t(B.f, -a), Z.d(-a)]); }); T = U.mescola(T); var z = T[0], D = T.slice(1).filter(function (y) { return diverse(z[1], y[1], B.vista); }).slice(0, 3); if (D.length < 3 || !diverse(z[1], B.f, B.vista)) continue; var o = U.opzioni(z[0], D.map(function (y) { return y[0]; })); return { tipo: 'tgr', tool: 'tgr', B: B, a: a, g: z[1], r: z[0], alt: D, opz: o.opz, ok: o.ok, testo: 'Tratteggiata: f(x) = ' + B.s + '. Quale funzione è disegnata con la linea piena?', sol: z[0] + ': ' + z[2] + '.' }; }
}
var SIM = ['pari', 'dispari', 'né pari né dispari', 'sia pari sia dispari'], SF = [
 ['x·sen x', 0, function (x) { return x * Math.sin(x); }], ['x³ + sen x', 1, function (x) { return x * x * x + Math.sin(x); }], ['x + cos x', 2, function (x) { return x + Math.cos(x); }], ['e^x + e^(−x)', 0, function (x) { return Math.exp(x) + Math.exp(-x); }], ['e^x − e^(−x)', 1, function (x) { return Math.exp(x) - Math.exp(-x); }], ['e^(x³)', 2, function (x) { return Math.exp(x * x * x); }],
 ['|x|·x', 1, function (x) { return Math.abs(x) * x; }], ['|x − 1| + |x + 1|', 0, function (x) { return Math.abs(x - 1) + Math.abs(x + 1); }], ['|x + 1| − |x − 1|', 1, function (x) { return Math.abs(x + 1) - Math.abs(x - 1); }], ['x² − x', 2, function (x) { return x * x - x; }], ['sen(x²)', 0, function (x) { return Math.sin(x * x); }], ['cos x·sen x', 1, function (x) { return Math.cos(x) * Math.sin(x); }], ['arctg(x³)', 1, function (x) { return Math.atan(x * x * x); }], ['arctg x + 1', 2, function (x) { return Math.atan(x) + 1; }], ['log(1 + x²)', 0, function (x) { return Math.log(1 + x * x); }], ['x/(1 + x²)', 1, function (x) { return x / (1 + x * x); }], ['arccos x, su [−1, 1]', 2, Math.acos], ['sen|x|', 0, function (x) { return Math.sin(Math.abs(x)); }]
];
function genSim() { var z = U.pick(SF), o = U.opzioni(SIM[z[1]], SIM); return { tipo: 'tsi', tool: 'tsi', s: z[0], cl: z[1], g: z[2], opz: o.opz, ok: o.ok, testo: 'f(x) = ' + z[0] + ' è:', sol: z[1] === 2 ? 'In x = 1 vale ' + f3(z[2](1)) + ', in x = −1 vale ' + f3(z[2](-1)) + ': non sono né uguali né opposti.' : 'Sostituendo −x al posto di x si trova ' + (z[1] ? '−f(x).' : 'f(x).') }; }
function genPer() {
 var k = U.rnd(1, 5), t = U.rnd(0, 5), K = k === 1 ? '' : k, s, T, f, a, b, sol;
 if (t === 0) { s = U.pick(['sen', 'cos']) + '(' + K + 'x)'; f = s[0] === 's' ? function (x) { return Math.sin(k * x); } : function (x) { return Math.cos(k * x); }; T = [2, k]; sol = 'Il periodo 2π si divide per ' + k + '.'; } else if (t === 1) { s = '|sen(' + K + 'x)|'; f = function (x) { return Math.abs(Math.sin(k * x)); }; T = [1, k]; sol = 'Dopo mezzo periodo il seno cambia segno: con il modulo il periodo si dimezza.'; } else if (t === 2) { s = 'cos²(' + K + 'x)'; f = function (x) { return Math.pow(Math.cos(k * x), 2); }; T = [1, k]; sol = 'cos² α = (1 + cos 2α)/2: il periodo del coseno si dimezza.'; } else if (t === 3) { s = 'tg(' + K + 'x)'; f = function (x) { return Math.tan(k * x); }; T = [1, k]; sol = 'La tangente ha periodo π, che si divide per ' + k + '.'; } else if (t === 4) { a = U.rnd(2, 4); s = 'sen(x/' + a + ')'; f = function (x) { return Math.sin(x / a); }; T = [2 * a, 1]; sol = 'x/' + a + ' fa un giro quando x cresce di ' + 2 * a + 'π.'; } else { a = U.rnd(2, 3); b = a + U.rnd(1, 2); s = 'sen(' + a + 'x) + cos(' + b + 'x)'; f = function (x) { return Math.sin(a * x) + Math.cos(b * x); }; var m = mcd(a, b); T = [2, m]; sol = 'I periodi sono ' + pig(2, a) + ' e ' + pig(2, b) + ': il più piccolo multiplo comune è ' + pig(2, m) + '.'; }
 var o = U.opzioni(pig(T[0], T[1]), U.mescola([[T[0], 2 * T[1]], [2 * T[0], T[1]], [T[0] * T[1], 1], [4 * T[0], T[1]], [T[0] * 3, T[1]], [2, 1]].map(function (z) { return pig(z[0], z[1]); }))); return { tipo: 'tpe', tool: 'tpe', s: s, g: f, T: T, opz: o.opz, ok: o.ok, testo: 'Qual è il più piccolo periodo positivo di ' + s + '?', sol: sol };
}

/* ================= cerchio ================= */
/* α = pπ/q → numeratore dell'angolo giusto (sempre su q); null se la tangente non esiste */
function rip(p, q, t) { var r = ((p % (2 * q)) + 2 * q) % (2 * q); if (t === 'sen') return 2 * r <= q ? r : 2 * r <= 3 * q ? q - r : r - 2 * q; if (t === 'cos') return r <= q ? r : 2 * q - r; r = r % q; if (2 * r === q) return null; return 2 * r > q ? r - q : r; }
var NOMI = { sen: ['sen', 'arcsen', '[−π/2, π/2]'], cos: ['cos', 'arccos', '[0, π]'], tg: ['tg', 'arctg', ']−π/2, π/2['] };
function genArc() {
 var t = U.pick(['sen', 'sen', 'cos', 'tg']), q = U.pick([3, 4, 5, 6, 7, 8, 9]), p, r; do { p = U.rnd(-2 * q, 4 * q); r = rip(p, q, t); } while (mcd(p, q) !== 1 || r === null || r === p); var Z = NOMI[t], o = U.opzioni(pig(r, q), U.mescola([-r, p, q - r, r - q, 2 * r - q, r + q].map(function (n) { return pig(n, q); }))), giro = ((p % (2 * q)) + 2 * q) % (2 * q);
 return { tipo: 'cas', tool: 'cas', t: t, p: p, q: q, r: r, opz: o.opz, ok: o.ok, testo: 'Quanto vale ' + Z[1] + '(' + Z[0] + '(' + pig(p, q) + '))?', sol: 'Serve l\'angolo di ' + Z[2] + ' con ' + (t === 'tg' ? 'la stessa tangente' : 'lo stesso ' + (t === 'sen' ? 'seno' : 'coseno')) + '. ' + (giro !== p ? 'Nel primo giro ' + pig(p, q) + ' diventa ' + pig(giro, q) + '. ' : '') + 'L\'angolo è ' + pig(r, q) + '.' };
}
function genMisto() {
 var t = U.pick([0, 1]), q = U.pick([3, 5, 7, 9]), p, r; do { p = U.rnd(-q, 3 * q); } while (mcd(p, q) !== 1); /* cos α = sen(π/2 − α): numeratori su 2q */ r = rip(q - 2 * p, 2 * q, t ? 'cos' : 'sen'); var o = U.opzioni(pig(r, 2 * q), U.mescola([-r, 2 * p, q - 2 * p, 2 * q - r, r - q, r + q].map(function (n) { return pig(n, 2 * q); })));
 return { tipo: 'cmi', tool: 'cmi', t: t, p: p, q: q, r: r, opz: o.opz, ok: o.ok, testo: 'Quanto vale ' + (t ? 'arccos(sen(' : 'arcsen(cos(') + pig(p, q) + '))?', sol: (t ? 'sen' : 'cos') + ' α = ' + (t ? 'cos' : 'sen') + '(π/2 − α), e π/2 − α = ' + pig(q - 2 * p, 2 * q) + (r === q - 2 * p ? ', che è già in ' : '. Va riportato in ') + (t ? '[0, π]' : '[−π/2, π/2]') + (r === q - 2 * p ? '.' : ': ' + pig(r, 2 * q) + '.') };
}
var TER = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]];
function genVal() {
 var z = U.pick(TER), s = Math.random() < 0.4 ? -1 : 1, t = U.rnd(0, 3), a = z[0] * s, b = z[1], c = z[2], T = ['cos(arcsen(', 'sen(arccos(', 'tg(arcsen(', 'tg(arccos('][t], r = t < 2 ? [b, c] : t === 2 ? [a, b] : [s * b, z[0]], o = U.opzioni(fraz(r[0], r[1]), U.mescola([[-r[0], r[1]], [r[1], r[0]], [z[0], c], [z[0], b], [b, z[0]], [b, c]].map(function (y) { return fraz(y[0], y[1]); })));
 return { tipo: 'cva', tool: 'cva', t: t, a: a, c: c, opz: o.opz, ok: o.ok, testo: 'Quanto vale ' + T + fraz(a, c) + '))?', sol: '√(1 − (' + fraz(a, c) + ')²) = ' + fraz(b, c) + ', con il segno + perché ' + (t % 2 ? 'arccos sta in [0, π], dove il seno è ≥ 0' : 'arcsen sta in [−π/2, π/2], dove il coseno è ≥ 0') + '.' + (t > 1 ? ' La tangente è seno diviso coseno.' : '') };
}
function buona(gen) { var e; for (var i = 0; i < 80; i++) { e = gen(); if (e && e.opz.length === 4) return e; } return e; }

/* ================= interfaccia ================= */
function azzera(st, e) { st.ex = e; st.esito = null; st.scelta = undefined; }
function nota(G, s) { var c = G.ctx; c.fillStyle = 'rgba(255,255,255,0.7)'; c.font = '15px system-ui,sans-serif'; c.fillText(s, 14, G.H / 2 - 14); }

function toolRette(el, opts) {
 var st = U.nuovoStato(); st.F = FUN[0]; st.k = 0; st.im = false; st.l = 2;
 var sf = U.selettore(FUN.map(function (F) { return [F.id, F.s]; }), 'quad', function (v) { metti(FUN.filter(function (F) { return F.id === v; })[0]); }), boxA = h('span', {}), boxB = h('span', {});
 var cur = U.cursore('λ', -6, 6, 0.1, 2, '', function (v) { st.l = v; upd(); });
 function scelte() { boxA.innerHTML = ''; boxB.innerHTML = ''; boxA.appendChild(U.selettore(st.F.D.map(function (z, i) { return [String(i), interv(z[0])]; }), String(st.k), function (v) { st.k = +v; scelte(); upd(); })); var im = interv(st.F.D[st.k][1]); if (im === 'ℝ') st.im = false; boxB.appendChild(U.selettore([['r', 'ℝ']].concat(im === 'ℝ' ? [] : [['i', im]]), st.im ? 'i' : 'r', function (v) { st.im = v === 'i'; upd(); })); }
 function metti(F) { st.ex = null; st.F = F; st.k = 0; st.im = false; sf.value = F.id; cur.input.min = Math.floor(F.vista[2]); cur.input.max = Math.ceil(F.vista[3]); st.l = Math.max(F.vista[2], Math.min(F.vista[3], st.l)); cur.set(st.l); scelte(); G.setBase(F.vista); upd(); }
 var G = R.crea({ vista: FUN[0].vista, titolo: 'grafico con la retta orizzontale', disegna: function (G) {
  var e = st.ex, i; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; }
  if (e && e.tipo === 'req') { var p = function (k, q) { return function (x) { return e.n % 2 ? k * x + q : Math.abs(k * x + q); }; }, u = p(1, e.a), w = p(e.b, e.c); G.funzione(u, { col: COL.f }); G.funzione(w, { col: COL.g }); [(e.a - e.c) / (e.b - 1), (-e.a - e.c) / (e.b + 1)].forEach(function (x) { if (Math.abs(u(x) - w(x)) < 1e-9) G.punto(x, u(x), { col: COL.ok }); }); return; }
  if (e && e.tipo === 'rnu') { G.funzione(function (x) { return e.f(x); }, { col: COL.gr, larg: 1.4 }); G.funzione(e.f, { col: COL.f, da: e.A[0], a: e.A[1] }); return; }
  if (e && e.tipo === 'rim') { G.fasciaX(e.A[0], e.A[1]); G.fasciaY(e.I[0], e.I[1]); G.funzione(e.f, { col: COL.gr, larg: 1.4 }); G.funzione(e.f, { col: COL.f, da: e.A[0], a: e.A[1] }); return; }
  if (e && e.tipo === 'rco') { G.fasciaY(Math.max(-50, e.E[0]), e.E[1]); e.S.forEach(function (s) { G.fasciaX(s[0], s[1]); }); G.funzione(e.f, { col: COL.gr, larg: 1.4 }); e.S.forEach(function (s) { G.funzione(e.f, { col: COL.f, da: s[0], a: s[1] }); }); return; }
  var F = e ? e.F : st.F, A = e ? e.A : F.D[st.k][0]; G.funzione(F.f, { col: COL.gr, larg: 1.3, tratt: true }); G.funzione(F.f, { col: COL.f, da: A[0], a: A[1] }); [0, 1].forEach(function (j) { if (isFinite(A[j])) G.punto(A[j], F.f(A[j]), { col: COL.f, vuoto: !A[j + 2] }); });
  if (!e) { G.oriz(st.l, { col: COL.g, et: 'λ' }); F.sol(st.l).forEach(function (x) { G.punto(x, st.l, { col: sta(x, A) ? COL.ok : COL.gr, vuoto: !sta(x, A) }); }); if (F.piatto && Math.abs(st.l - F.piatto.l) < 1e-9) G.segmento(F.piatto.da, st.l, 60, st.l, { col: COL.ok, larg: 4 }); }
 } });
 var scA = h('div', { class: 'riga' }, [h('label', { text: 'dominio A' }), boxA]), scB = h('div', { class: 'riga' }, [h('label', { text: 'codominio B' }), boxB]);
 var UI = U.struttura(el, 'La retta orizzontale', [h('div', { class: 'riga' }, [h('label', { text: 'funzione' }), sf]), scA, scB, cur, G.nodo, h('div', { class: 'nt', html: 'Fai scorrere λ: i punti <span class="leg" style="background:' + COL.ok + '"></span>sono le soluzioni di f(x) = λ che stanno in A. Iniettiva: mai più di una. Surgettiva: almeno una per ogni λ di B. Cambia dominio e codominio e guarda che cosa succede.' })],
  [['rin', 'Iniettiva o surgettiva?'], ['rnu', 'Quante soluzioni?'], ['rim', 'Trova l\'immagine'], ['rco', 'Trova la controimmagine'], ['req', 'Equazioni con le potenze']], nuova, 'Che cosa si legge');
 var esito = U.esitoFn('b2', st, opts);
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito), F = st.F, z = F.D[st.k]; G.aggiorna(); [cur, scA, scB].forEach(function (x) { x.style.display = e ? 'none' : ''; });
  if (e) UI.kv.innerHTML = U.kvHtml([['risposta', e.opz[e.ok]]].concat(e.tipo === 'rnu' ? [['grafico', 'primo membro meno secondo: si contano gli zeri']] : e.tipo === 'req' ? [['grafico', e.n % 2 ? 'le due basi: si incrociano dove sono uguali' : 'i moduli delle due basi: si incrociano dove le basi sono uguali o opposte']] : []));
  else { var n = quante(F, z[0], st.l), im = interv(z[1]), B = st.im ? im : 'ℝ', L = F.sol(st.l).filter(function (x) { return sta(x, z[0]); }); UI.kv.innerHTML = U.kvHtml([['soluzioni di f(x) = ' + f3(st.l), n === INF ? 'infinite' : n + (n ? ': ' + L.map(f3).join('; ') : '')], ['immagine di A', im], ['iniettiva', z[2] ? 'sì: ogni retta incontra il grafico al più una volta' : 'no: c\'è una retta che lo incontra più volte'], ['surgettiva su ' + B, im === B ? 'sì' : 'no: ' + im + ' non è tutto ' + B], ['invertibile', z[2] && im === B ? 'sì' : 'no']]); }
  UI.extra.innerHTML = ''; UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { metti(st.F); });
 }
 function nuova(tp) {
  var e = buona({ rin: genIn, rnu: genNum, rim: genIm, rco: genCo, req: genEq }[tp]), V; azzera(st, e);
  if (tp === 'rin') V = e.F.vista; else if (tp === 'req') V = [-14, 14, -20, 24]; else { var a = tp === 'rco' ? e.S[0][0] : e.A[0], b = tp === 'rco' ? e.S[e.S.length - 1][1] : e.A[1], w = (b - a) * 0.2; if (e.tipo === 'rnu' && a < -10) { a = -7; b = 7; w = 0; } var lo = INF, hi = -INF; for (var i = 0; i <= 100; i++) { var y = e.f(a + (b - a) * i / 100); lo = Math.min(lo, y); hi = Math.max(hi, y); } if (e.tipo === 'rnu') { lo = Math.max(lo, -15); hi = Math.min(hi, 12); } var m = (hi - lo) * 0.2 + 0.3; V = [a - w, b + w, lo - m, hi + m]; }
  G.setBase(V); upd();
 }
 metti(FUN[0]);
}

function toolGrafici(el, opts) {
 var st = U.nuovoStato(); st.B = BASI[0]; st.T = TRA[0]; st.a = 1;
 var sb = U.selettore(BASI.map(function (B) { return [B.id, B.s]; }), 'par', function (v) { st.B = BASI.filter(function (B) { return B.id === v; })[0]; st.ex = null; G.setBase(st.B.vista); upd(); });
 var st2 = U.selettore([['su', 'f(x) + a'], ['lato', 'f(x + a)'], ['men', '−f(x)'], ['inv', 'f(−x)'], ['fuori', '|f(x)|'], ['dentro', 'f(|x|)']], 'su', function (v) { st.T = TRA.filter(function (T) { return T.id === v; })[0]; st.ex = null; upd(); });
 var cur = U.cursore('a', -3, 3, 0.1, 1, '', function (v) { st.a = v; upd(); });
 var G = R.crea({ vista: BASI[0].vista, titolo: 'grafico di f e della funzione trasformata', disegna: function (G) {
  var e = st.ex; if (e && e.tipo === 'tgr') { G.funzione(e.B.f, { col: COL.gr, larg: 1.6, tratt: true }); G.funzione(e.g, { col: COL.f }); return; } if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; }
  if (e) { if (e.T) { var T = e.T[0] * PI / e.T[1]; G.fasciaX(0, T); } G.funzione(e.g, { col: COL.f }); return; } G.funzione(st.B.f, { col: COL.gr, larg: 1.6, tratt: true }); G.funzione(st.T.t(st.B.f, st.a), { col: COL.f });
 } });
 var UI = U.struttura(el, 'Sposta e ribalta i grafici', [h('div', { class: 'riga' }, [h('label', { text: 'f(x)' }), sb]), h('div', { class: 'riga' }, [h('label', { text: 'disegna' }), st2]), cur, G.nodo, h('div', { class: 'nt', text: 'Tratteggiata: f. Piena: la funzione trasformata. Confronta |f(x)| e f(|x|): sono due cose diverse. Con f(x + a) e a > 0 il grafico va a sinistra.' })],
  [['tgr', 'Quale funzione è?'], ['tsi', 'Pari o dispari?'], ['tpe', 'Trova il periodo']], nuova, 'Che cosa è successo');
 var esito = U.esitoFn('b2', st, opts);
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito), T = st.T; G.aggiorna(); cur.style.display = !e && (T.id === 'su' || T.id === 'lato') ? '' : 'none';
  UI.kv.innerHTML = U.kvHtml(e ? [['risposta', e.opz[e.ok]]].concat(e.tipo === 'tpe' ? [['nel grafico', 'la fascia è lunga un periodo']] : []) : [['f(x)', st.B.s], ['disegnata', T.s(st.a)], ['effetto', T.d(st.a)], ['in x = 1', 'f vale ' + f3(st.B.f(1)) + ', la nuova ' + f3(T.t(st.B.f, st.a)(1))]]);
  UI.extra.innerHTML = ''; UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; G.setBase(st.B.vista); upd(); });
 }
 function nuova(tp) { var e = buona({ tgr: genGr, tsi: genSim, tpe: genPer }[tp]); azzera(st, e); G.setBase(tp === 'tgr' ? e.B.vista : tp === 'tsi' ? [-4, 4, -5, 5] : [-Math.max(1, e.T[0] / e.T[1] * PI * 0.3), e.T[0] / e.T[1] * PI * 2.6, -2.5, 2.5]); upd(); }
 upd();
}

/* disegno del cerchio: angolo α (viola) e angolo restituito β (verde) */
function cerchio(a, b, t) {
 var X = function (x) { return (170 + 118 * x).toFixed(1); }, Y = function (y) { return (150 - 118 * y).toFixed(1); }, s = '<svg viewBox="0 0 360 300" role="img" aria-label="cerchio goniometrico con i due angoli" style="width:100%;max-width:460px;display:block;margin:auto">', L = function (x1, y1, x2, y2, c, w, d) { return '<line x1="' + X(x1) + '" y1="' + Y(y1) + '" x2="' + X(x2) + '" y2="' + Y(y2) + '" stroke="' + c + '" stroke-width="' + (w || 2) + '"' + (d ? ' stroke-dasharray="5 4"' : '') + '/>'; };
 s += L(-1.35, 0, 1.45, 0, 'rgba(255,255,255,.35)', 1) + L(0, -1.22, 0, 1.22, 'rgba(255,255,255,.35)', 1) + '<circle cx="170" cy="150" r="118" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.5"/>';
 /* arco in cui stanno i risultati */
 var da = t === 'cos' ? 0 : -PI / 2, P = []; for (var i = 0; i <= 40; i++) { var u = da + PI * i / 40; P.push(X(Math.cos(u)) + ',' + Y(Math.sin(u))); } s += '<polyline points="' + P.join(' ') + '" fill="none" stroke="' + COL.ok + '" stroke-width="7" opacity=".35"/>';
 if (t === 'tg') s += L(1, -1.22, 1, 1.22, 'rgba(255,255,255,.35)', 1);
 if (b !== null) { if (t === 'sen') s += L(Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), COL.g, 2, true); else if (t === 'cos') s += L(Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), COL.g, 2, true); else { var k = Math.tan(b); s += L(-Math.cos(b) * 1.0, -Math.sin(b), Math.abs(k) < 1.2 ? 1 : Math.cos(b), Math.abs(k) < 1.2 ? k : Math.sin(b), COL.g, 2, true); } }
 s += L(0, 0, Math.cos(a), Math.sin(a), COL.x0, 3); if (b !== null) s += L(0, 0, Math.cos(b), Math.sin(b), COL.ok, 3); [[a, COL.x0, 'α', 1.13], [b, COL.ok, 'β', 1.13]].forEach(function (z) { if (z[0] === null) return; s += '<circle cx="' + X(Math.cos(z[0])) + '" cy="' + Y(Math.sin(z[0])) + '" r="6" fill="' + z[1] + '"/>'; if (z[2] === 'α' && b !== null && Math.abs(Math.cos(a) - Math.cos(b)) + Math.abs(Math.sin(a) - Math.sin(b)) < 1e-6) return; s += '<text x="' + X(Math.cos(z[0]) * z[3]) + '" y="' + (+Y(Math.sin(z[0]) * z[3]) + 5) + '" fill="' + z[1] + '" font-size="17" font-weight="700" text-anchor="middle">' + z[2] + '</text>'; });
 return s + '</svg>';
}
function toolCerchio(el, opts) {
 var st = U.nuovoStato(); st.t = 'sen'; st.n = 10;
 var sel = U.selettore([['sen', 'arcsen(sen α)'], ['cos', 'arccos(cos α)'], ['tg', 'arctg(tg α)']], 'sen', function (v) { st.t = v; st.ex = null; upd(); }), dis = h('div', {}), out = h('div', { class: 'nt', style: 'text-align:center;font-size:16px' });
 var cur = h('input', { type: 'range', min: -36, max: 60, step: 1, value: 10, 'aria-label': 'angolo α', style: 'width:100%' }); cur.oninput = function () { st.n = +cur.value; upd(); };
 var UI = U.struttura(el, 'Cerchio e funzioni inverse', [h('div', { class: 'riga' }, [h('label', { text: 'calcola' }), sel]), cur, out, dis, h('div', { class: 'nt', html: 'Sposta α <span class="leg" style="background:' + COL.x0 + '"></span>lungo il cerchio, anche oltre un giro. La funzione inversa restituisce sempre un angolo β <span class="leg" style="background:' + COL.ok + '"></span>dell\'arco verde: quello con lo stesso seno (stessa altezza), coseno (stessa verticale) o tangente (stessa retta per il centro).' })],
  [['cas', 'Inversa della funzione'], ['cmi', 'Seno e coseno mescolati'], ['cva', 'Senza angoli noti']], nuova, 'Che cosa viene');
 var esito = U.esitoFn('b2', st, opts);
 function upd() {
  var e = st.ex, cop = !!(e && !st.esito), Z, r, p, q; cur.style.display = e ? 'none' : '';
  if (cop) { dis.innerHTML = '<div class="nt">Il cerchio compare dopo la risposta.</div>'; out.textContent = ''; UI.kv.innerHTML = U.kvHtml([['risposta', e.opz[e.ok]]]); }
  else if (e && e.tipo === 'cva') { var b = e.t % 2 ? Math.acos(e.a / e.c) : Math.asin(e.a / e.c); dis.innerHTML = cerchio(b, b, e.t % 2 ? 'cos' : 'sen'); out.textContent = 'β = ' + (e.t % 2 ? 'arccos(' : 'arcsen(') + fraz(e.a, e.c) + ') ≈ ' + f3(b); UI.kv.innerHTML = U.kvHtml([['risposta', e.opz[e.ok]]]); }
  else {
   var t = st.t; p = st.n; q = 12; if (e && e.tipo === 'cas') { t = e.t; p = e.p; q = e.q; } if (e && e.tipo === 'cmi') { t = e.t ? 'cos' : 'sen'; p = e.q - 2 * e.p; q = 2 * e.q; } Z = NOMI[t]; r = rip(p, q, t); dis.innerHTML = cerchio(p * PI / q, r === null ? null : r * PI / q, t);
   out.textContent = (e && e.tipo === 'cmi' ? 'π/2 − α = ' : 'α = ') + pig(p, q) + (r === null ? '' : ',  β = ' + pig(r, q)); var v = r === null ? null : t === 'sen' ? Math.sin(p * PI / q) : t === 'cos' ? Math.cos(p * PI / q) : Math.tan(p * PI / q);
   UI.kv.innerHTML = U.kvHtml([[Z[0] + ' α', v === null ? 'non esiste' : f3(v)], [Z[1] + '(' + Z[0] + ' α)', r === null ? 'non esiste' : pig(r, q) + (r === p ? ' = α' : ', diverso da α')], ['i risultati stanno in', Z[2]]]);
  }
  UI.extra.innerHTML = ''; UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { azzera(st, buona({ cas: genArc, cmi: genMisto, cva: genVal }[tp])); upd(); }
 upd();
}

var TOOLS = [
 { id: 'rette', title: 'La retta orizzontale', units: ['l14-1', 'l14-2', 'l10-2', 'l3-1', 'l13-2'] },
 { id: 'grafici', title: 'Sposta e ribalta i grafici', units: ['l12-2', 'l13-1', 'l10-1'] },
 { id: 'cerchio', title: 'Cerchio e funzioni inverse', units: ['l15-1', 'l12-1', 'l15-2'] },
 { id: 'rin', title: 'Iniettiva o surgettiva', units: ['l14-1'], nascosto: true }, { id: 'rnu', title: 'Numero di soluzioni', units: ['l14-2'], nascosto: true }, { id: 'rim', title: 'Immagine di un intervallo', units: ['l13-2'], nascosto: true }, { id: 'rco', title: 'Controimmagine', units: ['l13-2'], nascosto: true }, { id: 'req', title: 'Equazioni con le potenze', units: ['l12-2'], nascosto: true },
 { id: 'tgr', title: 'Grafici trasformati', units: ['l12-2'], nascosto: true }, { id: 'tsi', title: 'Pari e dispari', units: ['l10-1'], nascosto: true }, { id: 'tpe', title: 'Periodo', units: ['l13-1'], nascosto: true },
 { id: 'cas', title: 'arcsen(sen α)', units: ['l15-1'], nascosto: true }, { id: 'cmi', title: 'arcsen(cos α)', units: ['l15-1'], nascosto: true }, { id: 'cva', title: 'cos(arcsen x)', units: ['l15-2'], nascosto: true }
];
var FN = { rette: toolRette, grafici: toolGrafici, cerchio: toolCerchio };
g.AtlasAnB2 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var fn = FN[opts.tool]; if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; } Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); }); },
 _core: { FUN: FUN, BASI: BASI, TRA: TRA, SF: SF, SIM: SIM, RIS: RIS, NOMI: NOMI, quante: quante, sta: sta, interv: interv, rip: rip, pig: pig, genIn: genIn, genNum: genNum, genIm: genIm, genCo: genCo, genEq: genEq, genGr: genGr, genSim: genSim, genPer: genPer, genArc: genArc, genMisto: genMisto, genVal: genVal, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAnB2;
})(typeof window !== 'undefined' ? window : globalThis);
