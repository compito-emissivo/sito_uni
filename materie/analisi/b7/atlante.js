/* Analisi · Blocco 7 · Laboratori sulle serie (lezioni 41–49).
 * (1) somme: le somme parziali S_n disegnate come una scala di gradini a_n, con la tabella fino a n = 100000;
 * (2) criterio: il quoziente a_n/b_n contro una serie di confronto scelta dallo studente e la conclusione (o nessuna conclusione) che se ne ricava;
 * (3) raggio: somme parziali di una serie di potenze come polinomi, intervallo di convergenza, estremi e punto x da spostare.
 * Ogni serie a termini positivi porta con sé l'ordine esatto m = {g, p, q, s}: a_n ~ c·g^n·n^(−p)·(log n)^(−q)·e^(−s√n) (g = 0 o ∞ per i fattoriali).
 * I comportamenti si ricavano da m; i test ricontrollano m misurando a_n numericamente e ricontrollano ogni domanda generata. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var C = g.AnCalc || (typeof require !== 'undefined' ? require('../core/calc.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('../core/grafico.js') : null);
var PI = Math.PI, E = Math.E, ln = Math.log, l1 = Math.log1p, COL = R.COL, INF = Infinity, h = U.h;
function f3(x) { return N.fmt(x, 3); }
function f5(x) { return x === INF ? '+∞' : x === -INF ? '−∞' : N.fmt(x, 6); }
function fz(p, q) { return C.testo(C.F(p, q)); }
/* esponente multiplo di 1/2 o 1/3 come frazione */
function esp(p) { for (var d = 1; d <= 6; d++) if (Math.abs(p * d - Math.round(p * d)) < 1e-9) return fz(Math.round(p * d), d); return f3(p); }
function pot(p) { return p === 1 ? 'n' : p === 0.5 ? '√n' : p === Math.round(p) ? 'n' + C.apice(p) : 'n^{' + esp(p) + '}'; }
function lnFatt(n) { if (n < 20) { var s = 0; for (var i = 2; i <= n; i++) s += ln(i); return s; } return n * ln(n) - n + 0.5 * ln(2 * PI * n) + 1 / (12 * n) - 1 / (360 * n * n * n); }

/* ================= ordine e conclusioni ================= */
function M(gg, p, q, s) { return { g: gg, p: p || 0, q: q || 0, s: s || 0 }; }
function converge(m) { return m.g !== 1 ? m.g < 1 : m.s ? m.s > 0 : m.p !== 1 ? m.p > 1 : m.q > 1; }
function vaAZero(m) { return m.g !== 1 ? m.g < 1 : m.s ? m.s > 0 : m.p !== 0 ? m.p > 0 : m.q > 0; }
/* limite di a_n/b_n: 0, 'L' (finito e positivo) oppure Infinity */
function quoziente(a, b) { if (a.g !== b.g) return a.g < b.g ? 0 : INF; var d = (a.s - b.s) || (a.p - b.p) || (a.q - b.q); return d > 0 ? 0 : d < 0 ? INF : 'L'; }
/* che cosa si conclude su Σa_n dal confronto con b_n: 'converge', 'diverge' oppure null */
function conclude(a, b) { var k = quoziente(a, b), c = converge(b); if (k === 'L') return c ? 'converge' : 'diverge'; if (k === 0) return c ? 'converge' : null; return c ? null : 'diverge'; }

/* ================= 1 · somme parziali ================= */
/* car: 'c' converge, '+' , '−' diverge, 'i' indeterminata; somma: numero o null (converge, valore non elementare) */
var ETICAR = { c: 'converge', '+': 'diverge a +∞', '−': 'diverge a −∞', i: 'è indeterminata' };
function geo(a, m) { m = m || 0; var sc = typeof a === 'number' ? f3(a) : C.testo(a); return { testo: 'Σ_{n≥' + m + '} ' + (/^\d$/.test(sc) ? sc : '(' + sc + ')') + '^n', n0: m, a: function (n) { return Math.pow(typeof a === 'number' ? a : C.num(a), n); }, car: num1(a) >= 1 ? '+' : num1(a) <= -1 ? 'i' : 'c', somma: Math.abs(num1(a)) < 1 ? Math.pow(num1(a), m) / (1 - num1(a)) : null, nota: 'Serie geometrica: converge solo se la ragione è in modulo minore di 1, e la somma è (primo termine)/(1 − ragione).' }; }
// sotto 1e-308 il computer scrive 0, ma il termine non è zero
function piccolo(x) { return x === 0 ? 'quasi 0' : f5(x); }
function num1(a) { return typeof a === 'number' ? a : C.num(a); }
function arm(p) { return { testo: 'Σ_{n≥1} 1/' + (p === 1 ? 'n' : 'n^{' + f3(p) + '}'), n0: 1, a: function (n) { return Math.pow(n, -p); }, car: p > 1 ? 'c' : '+', somma: null, nota: p > 1 ? 'Esponente maggiore di 1: converge. Il valore della somma in generale non si sa scrivere.' : 'Esponente ≤ 1: diverge, anche se i termini tendono a 0 e la crescita è lentissima.' }; }
function segno(n) { return n % 2 ? -1 : 1; }
var SERIE = [
 { id: 'geo', nome: 'geometrica di ragione a', par: ['ragione a', -1.4, 1.4, 0.05, 0.5], fa: function (a) { return geo(Math.round(a * 100) / 100); } },
 { id: 'arm', nome: 'armonica generalizzata 1/n^a', par: ['esponente a', 0.25, 3, 0.05, 1], fa: function (a) { return arm(Math.round(a * 100) / 100); } },
 { id: 'tel', nome: 'telescopica 1/(n(n + 1))', testo: 'Σ_{n≥1} 1/(n(n + 1))', n0: 1, a: function (n) { return 1 / (n * (n + 1)); }, car: 'c', somma: 1, nota: '1/n − 1/(n + 1): S_n = 1 − 1/(n + 1).' },
 { id: 'logtel', nome: 'telescopica log(1 + 1/n)', testo: 'Σ_{n≥1} log(1 + 1/n)', n0: 1, a: function (n) { return l1(1 / n); }, car: '+', somma: null, nota: 'S_n = log(n + 1) → +∞, ma a_n → 0: la condizione necessaria non basta.' },
 { id: 'alt', nome: 'segni alterni (−1)ⁿ/n', testo: 'Σ_{n≥1} (−1)^n/n', n0: 1, a: function (n) { return segno(n) / n; }, car: 'c', somma: -Math.LN2, nota: 'Leibniz: le somme di posto pari scendono, quelle di posto dispari salgono, e si stringono sulla somma −log 2. Non converge assolutamente.' },
 { id: 'pm', nome: 'segni alterni (−1)ⁿ', testo: 'Σ_{n≥0} (−1)^n', n0: 0, a: segno, car: 'i', somma: null, nota: 'S_n vale 1, 0, 1, 0, …: nessun limite.' },
 { id: 'fatt', nome: '1/n!', testo: 'Σ_{n≥0} 1/n!', n0: 0, a: function (n) { return Math.exp(-lnFatt(n)); }, car: 'c', somma: E, nota: 'È la serie di e^x in x = 1: bastano dieci termini per sei cifre esatte.' },
 { id: 'log2', nome: '1/(n·log² n)', testo: 'Σ_{n≥2} 1/(n·(log n)²)', n0: 2, a: function (n) { return 1 / (n * ln(n) * ln(n)); }, car: 'c', somma: null, nota: 'Converge (potenza del logaritmo > 1), ma così lentamente che dalla tabella non si direbbe: i numeri suggeriscono, non dimostrano.' },
 { id: 'log1', nome: '1/(n·log n)', testo: 'Σ_{n≥2} 1/(n·log n)', n0: 2, a: function (n) { return 1 / (n * ln(n)); }, car: '+', somma: null, nota: 'Diverge, ma S_n cresce come log(log n): in tabella sembra ferma. Il computer da solo non può decidere.' },
 { id: 'cn', nome: 'n/(2n + 1)', testo: 'Σ_{n≥1} n/(2n + 1)', n0: 1, a: function (n) { return n / (2 * n + 1); }, car: '+', somma: null, nota: 'a_n → 1/2 ≠ 0: i gradini non si accorciano, la condizione necessaria non è verificata.' },
 { id: 'quasi', nome: '(−1)ⁿ/(√n + (−1)ⁿ)', testo: 'Σ_{n≥2} (−1)^n/(√n + (−1)^n)', n0: 2, a: function (n) { return segno(n) / (Math.sqrt(n) + segno(n)); }, car: '−', somma: null, nota: 'Segni alterni e a_n → 0, ma senza monotonia: dentro è nascosta −Σ 1/(n − 1), che la fa divergere a −∞.' },
 { id: 'neg', nome: '(1 − n)/n²', testo: 'Σ_{n≥1} (1 − n)/n²', n0: 1, a: function (n) { return (1 - n) / (n * n); }, car: '−', somma: null, nota: 'Termini negativi, come −1/n: diverge a −∞.' }
];
function serie(id) { return SERIE.filter(function (s) { return s.id === id; })[0]; }
function parziali(S, fino) { var o = [], s = 0; for (var n = S.n0; n <= fino; n++) { s += S.a(n); o.push(s); } return o; }
function parziale(S, n) { var s = 0, c = 0; for (var k = S.n0; k <= n; k++) { var y = S.a(k) - c, t = s + y; if (!isFinite(t)) return t; c = (t - s) - y; s = t; } return s; }
function genCar() {
 var S, r = U.rnd(0, 5);
 if (r <= 1) { var q = U.rnd(2, 5), p; do { p = U.rnd(-7, 7); } while (!p); S = geo(C.F(p, q), U.rnd(0, 2)); }
 else if (r === 2) S = arm(U.pick([0.5, 0.9, 1, 1.1, 1.5, 2]));
 else S = U.pick(SERIE.filter(function (s) { return s.a; }));
 var o = U.opzioni(ETICAR[S.car], ['converge', 'diverge a +∞', 'diverge a −∞', 'è indeterminata']);
 return { tipo: 'pcar', tool: 'pcar', S: S, opz: o.opz, ok: o.ok, testo: 'Come si comporta ' + S.testo + '?', sol: S.nota };
}
function genSomma() {
 var S, giusta, d, q, p;
 if (U.rnd(0, 2)) {
  q = U.rnd(2, 7); do { p = U.rnd(-q + 1, q - 1); } while (!p); var a = C.F(p, q), m = U.rnd(0, 3), po = function (k) { var x = C.F(1); for (var i = 0; i < k; i++) x = C.per(x, a); return x; }, s = function (k) { return C.diviso(po(k), C.meno(1, a)); };
  S = geo(a, m); giusta = C.testo(s(m)); d = [s(m ? 0 : 1), s(m + 1), C.diviso(po(m), C.piu(1, a)), C.diviso(1, a), po(m)].map(C.testo);
  return impacca('Primo termine ' + C.testo(po(m)) + ' diviso 1 − ragione = ' + C.testo(C.meno(1, a)) + '.');
 }
 var k = U.rnd(0, 4), c = U.pick([1, 2, 3]); // Σ_{n≥1} c/((n + k)(n + k + 1)) = c/(k + 1)
 S = { testo: 'Σ_{n≥1} ' + c + '/(' + (k ? '(n + ' + k + ')' : 'n') + '(n + ' + (k + 1) + '))', n0: 1, a: function (n) { return c / ((n + k) * (n + k + 1)); }, car: 'c', somma: c / (k + 1), nota: 'Telescopica.' };
 giusta = fz(c, k + 1); d = [fz(c, k + 2), fz(c, (k + 1) * (k + 2)), fz(2 * c, k + 1), fz(c + 1, k + 1), '0'];
 return impacca((c > 1 ? c + '·' : '') + '(1/' + (k ? '(n + ' + k + ')' : 'n') + ' − 1/(n + ' + (k + 1) + ')): resta solo il primo termine, ' + fz(c, k + 1) + '.');
 function impacca(sol) { var o = U.opzioni(giusta, d); return { tipo: 'psom', tool: 'psom', S: S, opz: o.opz, ok: o.ok, esatto: giusta, testo: 'Quanto vale ' + S.testo + '?', sol: sol }; }
}
function genSn() {
 var a = U.rnd(1, 7), c = U.rnd(1, 5), d = U.rnd(1, 6), b; do { b = U.rnd(0, 6); } while (a * d === b * c); var L = fz(a, c), S = { testo: 'serie con S_n = (' + (a === 1 ? '' : a) + 'n + ' + b + ')/(' + (c === 1 ? '' : c) + 'n + ' + d + ')', n0: 1, sn: function (n) { return (a * n + b) / (c * n + d); }, a: function (n) { return n === 1 ? S.sn(1) : S.sn(n) - S.sn(n - 1); }, car: 'c', somma: a / c, nota: 'La somma è il limite di S_n; a_n = S_n − S_{n−1} → 0.' };
 if (!b) S.testo = S.testo.replace(/\((\d?n) \+ 0\)/, '$1');
 var o = U.opzioni('la serie converge a ' + L + ' e a_n → 0', ['la serie converge a ' + L + ' e a_n → ' + L, 'la serie converge a 0 e a_n → ' + L, 'la serie diverge, perché S_n non tende a 0']);
 return { tipo: 'psn', tool: 'psn', S: S, opz: o.opz, ok: o.ok, testo: 'Le somme parziali di una serie (n ≥ 1) sono ' + S.testo.replace('serie con ', '') + '. Allora:', sol: S.nota };
}

/* ================= 2 · quale criterio ================= */
function trig(y) { return y < 0.02 ? y * y * y / 6 - Math.pow(y, 5) / 120 : y - Math.sin(y); } // y − sen y
function esp2(y) { return y < 0.02 ? y * y / 2 + y * y * y / 6 + Math.pow(y, 4) / 24 : Math.expm1(y) - y; } // e^y − 1 − y
function log2(y) { return y < 0.02 ? y * y / 2 - y * y * y / 3 + Math.pow(y, 4) / 4 - Math.pow(y, 5) / 5 : y - l1(y); } // y − log(1 + y)
/* t: testo di a_n; ln(n) = log a_n; m: ordine; c: limite di a_n/(modello) quando serve al grafico; via: come si vede */
var FAMIGLIE = {
 raz: function () { var a = U.rnd(0, 3), b = a + U.rnd(0, 3), c = U.rnd(1, 9), d = U.rnd(1, 9), k = U.rnd(1, 4); if (!a && !b) b = 2; return { t: (a ? '(' + (k > 1 ? k : '') + pot(a) + ' + ' + c + ')' : c + k) + '/(' + pot(b) + ' + ' + d + ')', ln: function (n) { return ln((a ? k * Math.pow(n, a) + c : c + k) / (Math.pow(n, b) + d)); }, m: M(1, b - a), c: a ? k : c + k, via: 'Si raccolgono le potenze più alte: grado sotto meno grado sopra = ' + (b - a) + '.' }; },
 rad: function () { var a = U.rnd(1, 5), b = U.rnd(1, 4), c = U.rnd(1, 9), d = U.rnd(1, 9); return { t: '√(' + pot(a) + ' + ' + c + ')/(' + pot(b) + ' + ' + d + ')', ln: function (n) { return 0.5 * ln(Math.pow(n, a) + c) - ln(Math.pow(n, b) + d); }, m: M(1, b - a / 2), c: 1, via: 'La radice dimezza il grado: ' + b + ' − ' + esp(a / 2) + ' = ' + esp(b - a / 2) + '.' }; },
 expo: function () { var k = U.rnd(1, 9), r = U.rnd(2, 5), su = U.rnd(0, 1); return su ? { t: r + '^n/' + pot(k), ln: function (n) { return n * ln(r) - k * ln(n); }, m: M(r, k), via: 'Radice n-esima e rapporto tendono a ' + r + '.' } : { t: pot(k) + '/' + r + '^n', ln: function (n) { return k * ln(n) - n * ln(r); }, m: M(1 / r, -k), via: 'Radice n-esima e rapporto tendono a 1/' + r + ': la potenza ' + pot(k) + ' non conta.' }; },
 fatt: function () { var r = U.rnd(2, 9), su = U.rnd(0, 2); return su ? { t: r + '^n/n!', ln: function (n) { return n * ln(r) - lnFatt(n); }, m: M(0), via: 'Rapporto ' + r + '/(n + 1) → 0.' } : { t: 'n!/' + r + '^n', ln: function (n) { return lnFatt(n) - n * ln(r); }, m: M(INF), via: 'Rapporto (n + 1)/' + r + ' → +∞.' }; },
 nn: function () { var r = U.rnd(2, 4); return { t: r + '^n·n!/n^n', ln: function (n) { return n * ln(r) + lnFatt(n) - n * ln(n); }, m: M(r / E, -0.5), via: 'Rapporto ' + r + '·(n/(n + 1))^n → ' + r + '/e, che è ' + (r < E ? 'minore' : 'maggiore') + ' di 1.' }; },
 logsu: function () { var k = U.rnd(1, 3), p = U.pick([0.5, 1, 1.5, 2, 3]); return { t: (k === 1 ? '(log n)' : '(log n)' + C.apice(k)) + '/' + pot(p), n0: 2, ln: function (n) { return k * ln(ln(n)) - p * ln(n); }, m: M(1, p, -k), via: p > 1 ? 'Il logaritmo è più lento di ogni potenza: si confronta con un esponente un po\' più piccolo di ' + esp(p) + ', ma sempre > 1.' : 'Sta sopra 1/' + pot(p) + ', che diverge.' }; },
 loggiu: function () { var k = U.rnd(1, 3), p = U.pick([0.5, 1, 1, 1.5, 2]); return { t: '1/(' + pot(p) + '·' + (k === 1 ? 'log n' : '(log n)' + C.apice(k)) + ')', n0: 2, ln: function (n) { return -k * ln(ln(n)) - p * ln(n); }, m: M(1, p, k), via: p === 1 ? 'È una serie notevole: 1/(n·(log n)^a) converge solo per a > 1, qui a = ' + k + '.' : p > 1 ? 'È più piccola di 1/' + pot(p) + ', che converge.' : 'a_n·n → +∞, perché ' + pot(1 - p) + ' batte il logaritmo.' }; },
 taylor: function () {
  var c = U.rnd(1, 4), a = U.pick([0.5, 1, 1.5, 2]), y = c + '/' + pot(a), r = U.rnd(0, 6), Y = function (n) { return c * Math.pow(n, -a); }, u = c + '/n', V = function (n) { return c / n; };
  if (r === 0) return { t: 'sen(' + y + ')', n0: 20, ln: function (n) { return ln(Math.sin(Y(n))); }, m: M(1, a), c: c, via: 'sen y ~ y.' };
  if (r === 1) return { t: '1 − cos(' + y + ')', ln: function (n) { return ln(2 * Math.pow(Math.sin(Y(n) / 2), 2)); }, m: M(1, 2 * a), c: c * c / 2, via: '1 − cos y ~ y²/2.' };
  if (r === 2) return { t: 'log(1 + ' + y + ')', ln: function (n) { return ln(l1(Y(n))); }, m: M(1, a), c: c, via: 'log(1 + y) ~ y.' };
  if (r === 3) return { t: u + ' − sen(' + u + ')', ln: function (n) { return ln(trig(V(n))); }, m: M(1, 3), c: c * c * c / 6, via: 'y − sen y ~ y³/6: i termini in 1/n si cancellano.' };
  if (r === 4) return { t: 'e^{' + u + '} − 1 − ' + u, ln: function (n) { return ln(esp2(V(n))); }, m: M(1, 2), c: c * c / 2, via: 'e^y − 1 − y ~ y²/2.' };
  if (r === 5) return { t: u + ' − log(1 + ' + u + ')', ln: function (n) { return ln(log2(V(n))); }, m: M(1, 2), c: c * c / 2, via: 'y − log(1 + y) ~ y²/2.' };
  return { t: '√(n² + ' + c + ') − n', ln: function (n) { return ln(c / (Math.sqrt(n * n + c) + n)); }, m: M(1, 1), c: c / 2, via: 'Razionalizzando: ' + c + '/(√(n² + ' + c + ') + n) ~ ' + fz(c, 2) + '·1/n.' };
 },
 cn: function () { var c = U.rnd(1, 5), a = U.rnd(1, 6), d = U.rnd(1, 6); return U.rnd(0, 1) ? { t: '(1 + ' + c + '/n)^n', ln: function (n) { return n * l1(c / n); }, m: M(1, 0), c: Math.exp(c), via: 'a_n → e' + (c > 1 ? C.apice(c) : '') + ', non a 0.' } : { t: '(' + (a > 1 ? a : '') + 'n + ' + c + ')/(' + (d > 1 ? d : '') + 'n + 1)', ln: function (n) { return ln((a * n + c) / (d * n + 1)); }, m: M(1, 0), c: a / d, via: 'a_n → ' + fz(a, d) + ', non a 0.' }; },
 due: function () { var a = U.rnd(2, 6), b, k = U.rnd(1, 5); do { b = U.rnd(2, 7); } while (b === a); return { t: '(' + a + '^n + ' + pot(k) + ')/(' + b + '^n + n)', ln: function (n) { return n * ln(a / b) + l1(Math.exp(k * ln(n) - n * ln(a))) - l1(Math.exp(ln(n) - n * ln(b))); }, m: M(a / b), via: 'Restano gli esponenziali: è come (' + a + '/' + b + ')^n.' }; },
 lenta: function () { var r = U.rnd(2, 5), k = U.rnd(0, 3); return { t: (k ? pot(k) + '·' : '') + r + '^(−√n)', ln: function (n) { return k * ln(n) - Math.sqrt(n) * ln(r); }, m: M(1, -k, 0, ln(r)), via: 'La radice n-esima tende a 1 e nessuna geometrica va bene, ma ' + r + '^(−√n) batte ogni potenza: a_n·n² → 0.' }; }
};
/* somma o differenza dentro il simbolo Σ: servono le parentesi */
function sg(t) { var k = 0; for (var i = 0; i < t.length; i++) { if (t[i] === '(' || t[i] === '{') k++; else if (t[i] === ')' || t[i] === '}') k--; else if (!k && t[i] === ' ' && /[−+]/.test(t[i + 1])) return 'Σ (' + t + ')'; } return 'Σ ' + t; }
function nuovaFam(q) { var k = q || U.pick(Object.keys(FAMIGLIE)), S = FAMIGLIE[k](); S.fam = k; return S; }
/* serie del menu: esempi fissi */
var MENU = [
 { t: '(n² + 3)/(n⁴ + 5)', ln: function (n) { return ln((n * n + 3) / (Math.pow(n, 4) + 5)); }, m: M(1, 2), c: 1, via: 'Grado 4 − 2 = 2.' },
 { t: '(log n)/n²', n0: 2, ln: function (n) { return ln(ln(n)) - 2 * ln(n); }, m: M(1, 2, -1), via: 'Con 1/n² il quoziente va a +∞ e non dice niente: prova un esponente tra 1 e 2.' },
 { t: '1/(√n·log n)', n0: 2, ln: function (n) { return -ln(ln(n)) - 0.5 * ln(n); }, m: M(1, 0.5, 1), via: 'Con 1/√n il quoziente va a 0 e non dice niente: prova 1/n.' },
 { t: '1/(n·log n)', n0: 2, ln: function (n) { return -ln(ln(n)) - ln(n); }, m: M(1, 1, 1), via: 'Nessuna potenza decide: è la serie notevole con a = 1, che diverge.' },
 { t: '1/(n·log² n)', n0: 2, ln: function (n) { return -2 * ln(ln(n)) - ln(n); }, m: M(1, 1, 2), via: 'Nessuna potenza decide: è la serie notevole con a = 2, che converge.' },
 { t: '1 − cos(1/n)', ln: function (n) { return ln(2 * Math.pow(Math.sin(0.5 / n), 2)); }, m: M(1, 2), c: 0.5, via: '1 − cos y ~ y²/2.' },
 { t: '1/n − sen(1/n)', ln: function (n) { return ln(trig(1 / n)); }, m: M(1, 3), c: 1 / 6, via: 'y − sen y ~ y³/6.' },
 { t: '√(n² + 1) − n', ln: function (n) { return ln(1 / (Math.sqrt(n * n + 1) + n)); }, m: M(1, 1), c: 0.5, via: 'Razionalizzando è come 1/(2n).' },
 { t: '(1/2)^{√n}', nome: '(1/2)^√n', ln: function (n) { return -Math.sqrt(n) * Math.LN2; }, m: M(1, 0, 0, Math.LN2), via: 'Nessuna geometrica va bene, ogni potenza 1/n^p con p > 1 sì.' },
 { t: 'n¹⁰/2ⁿ', ln: function (n) { return 10 * ln(n) - n * Math.LN2; }, m: M(0.5, -10), via: 'Il massimo è vicino a n = 14, poi l\'esponenziale vince.' },
 { t: '2ⁿ/n!', ln: function (n) { return n * Math.LN2 - lnFatt(n); }, m: M(0), via: 'Più piccola di ogni geometrica.' },
 { t: 'n!/nⁿ', ln: function (n) { return lnFatt(n) - n * ln(n); }, m: M(1 / E, -0.5), via: 'Rapporto → 1/e.' },
 { t: '1/n^(1 + 1/n)', ln: function (n) { return -(1 + 1 / n) * ln(n); }, m: M(1, 1), c: 1, via: 'n^(1/n) → 1: è come 1/n, anche se l\'esponente è sempre > 1.' },
 { t: '(1 + 1/n)ⁿ', ln: function (n) { return n * l1(1 / n); }, m: M(1, 0), c: E, via: 'Tende a e: la condizione necessaria non è verificata.' }
];
/* ragionamenti proposti: testo e condizione esatta perché siano corretti */
function rag(k, P) {
 var c = P > 1 ? 'converge' : 'diverge';
 return { cn: { t: 'a_n non tende a 0, quindi diverge', v: function (m) { return !vaAZero(m); } }, cz: { t: 'a_n → 0, quindi converge', v: function () { return false; } },
  rl: { t: 'il rapporto tende a un limite < 1, quindi converge', v: function (m) { return m.g < 1; } }, rg: { t: 'il rapporto tende a un limite > 1, quindi diverge', v: function (m) { return m.g > 1; } }, r1: { t: 'il rapporto tende a 1, quindi diverge', v: function () { return false; } },
  ca: { t: 'è come 1/' + pot(P || 1) + ' (quoziente → L > 0), quindi ' + c, v: function (m) { return quoziente(m, M(1, P)) === 'L'; } },
  c0: { t: 'il quoziente con 1/' + pot(P || 1) + ' → 0, quindi converge', v: function (m) { return P > 1 && quoziente(m, M(1, P)) === 0; } },
  ci: { t: 'il quoziente con 1/' + pot(P || 1) + ' → +∞, quindi diverge', v: function (m) { return P <= 1 && quoziente(m, M(1, P)) === INF; } },
  nl: { t: 'è la serie notevole 1/(n·(log n)^a) con a > 1, quindi converge', v: function (m) { return m.g === 1 && !m.s && m.p === 1 && m.q > 1; } }, nd: { t: 'è la serie notevole 1/(n·(log n)^a) con a ≤ 1, quindi diverge', v: function (m) { return m.g === 1 && !m.s && m.p === 1 && m.q > 0 && m.q <= 1; } } }[k];
}
function migliore(m) {
 if (m.g !== 1) return m.g < 1 ? rag('rl') : rag('rg'); if (m.s) return rag('c0', 2); if (!vaAZero(m)) return rag('cn'); if (!m.q) return rag('ca', m.p);
 if (m.p === 1 && m.q > 0) return m.q > 1 ? rag('nl') : rag('nd'); if (m.p <= 1) return rag('ci', 1); return rag('c0', m.q > 0 ? m.p : (1 + m.p) / 2);
}
function confrontoUtile(m) { return m.s ? 2 : m.g !== 1 ? 2 : m.q ? (m.p > 1 ? (m.q > 0 ? m.p : (1 + m.p) / 2) : 1) : Math.max(0.25, m.p); }
function genCrit() {
 var S = nuovaFam(), m = S.m, best = migliore(m), P = m.g === 1 && !m.s && m.p > 0 ? m.p : 2, pool = [rag('cn'), rag('cz'), rag('rl'), rag('rg'), rag('r1'), rag('ca', P), rag('ca', P + 1), rag('ca', P > 1 ? P - 0.5 : P + 0.5), rag('c0', P), rag('ci', 1), rag('c0', 2)].filter(function (r) { return !r.v(m); }), o = U.opzioni(best.t, U.mescola(pool).map(function (r) { return r.t; }));
 return { tipo: 'qcrit', tool: 'qcrit', S: S, opz: o.opz, ok: o.ok, testo: 'a_n = ' + S.t + '. Quale ragionamento su Σ a_n è corretto?', sol: S.via + ' La serie ' + (converge(m) ? 'converge' : 'diverge') + '.' };
}
function genTra() {
 var c = !!U.rnd(0, 1), una = null, altre = [], S, k = 0;
 while ((!una || altre.length < 3) && k++ < 2000) { S = nuovaFam(); if (altre.concat(una || []).some(function (x) { return x.t === S.t || x.fam === S.fam; })) continue; if (converge(S.m) === c) { if (!una) una = S; } else if (altre.length < 3) altre.push(S); }
 var o = U.opzioni(sg(una.t), altre.map(function (s) { return sg(s.t); }));
 return { tipo: 'qtra', tool: 'qtra', S: una, tutte: [una].concat(altre), conv: c, opz: o.opz, ok: o.ok, testo: 'Una sola di queste serie ' + (c ? 'converge' : 'diverge') + '. Quale?', sol: una.t + ': ' + una.via + ' Le altre: ' + altre.map(function (s) { return s.t + ' (' + s.via.replace(/\.$/, '') + ')'; }).join('; ') + '.' };
}
function genAlt() {
 var S; do { S = nuovaFam(U.pick(['raz', 'rad', 'logsu', 'loggiu', 'taylor', 'taylor', 'cn'])); } while (S.m.p < 0);
 var A = ['converge assolutamente', 'converge, ma non assolutamente', 'non converge: il termine non tende a 0', 'non converge, anche se il termine tende a 0'], giusta = !vaAZero(S.m) ? A[2] : converge(S.m) ? A[0] : A[1], o = U.opzioni(giusta, A);
 return { tipo: 'qalt', tool: 'qalt', S: S, opz: o.opz, ok: o.ok, giusta: giusta, testo: 'Come si comporta Σ (−1)^n·b_n con b_n = ' + S.t + '?', sol: S.via + (giusta === A[0] ? ' La serie dei moduli converge.' : giusta === A[1] ? ' La serie dei moduli diverge; b_n tende a 0 ed è decrescente da un certo n in poi: Leibniz.' : ' La condizione necessaria non è verificata.') };
}
/* parametro a > 0: ms(a) = ordine di |a_n|; cerca: 'c' convergenza, 'a' assoluta; alt: segni alterni */
function genPar() {
 var r = U.rnd(0, 7), b = U.rnd(3, 8), c = U.rnd(1, 9), k = U.rnd(1, 3), F, i;
 if (r === 0) F = { t: 'Σ (n^a + ' + c + ')/(' + pot(b) + ' + 1)', ms: function (a) { return M(1, b - a); }, s: b - 1, dir: '<', via: 'È come 1/n^{' + b + '−a}: serve ' + b + ' − a > 1.' };
 if (r === 1) F = { t: 'Σ (−1)^n·n^a/(' + pot(b) + ' + ' + c + ')', ms: function (a) { return M(1, b - a); }, alt: true, s: b, dir: '<', via: 'Il termine tende a 0 solo se a < ' + b + '; in quel caso converge (Leibniz, togliendo la serie modello).' };
 if (r === 2) F = { t: 'Σ (−1)^n·n^a/(' + pot(b) + ' + ' + c + ')', ms: function (a) { return M(1, b - a); }, ass: true, s: b - 1, dir: '<', via: 'I moduli sono come 1/n^{' + b + '−a}: serve ' + b + ' − a > 1.' };
 if (r === 3) F = { t: 'Σ ' + pot(k) + '·sen(1/n^a)', ms: function (a) { return M(1, a - k); }, s: k + 1, dir: '>', via: 'sen y ~ y: è come 1/n^{a−' + k + '}, serve a − ' + k + ' > 1.' };
 if (r === 4) F = { t: 'Σ a^n/' + pot(k), ms: function (a) { return M(a, k); }, s: 1, dir: '<', chiuso: k > 1, via: 'La radice n-esima tende ad a. Per a = 1 resta Σ 1/' + pot(k) + ', che ' + (k > 1 ? 'converge' : 'diverge') + '.' };
 if (r === 5) F = { t: 'Σ (log n)' + C.apice(k + 1) + '/n^a', ms: function (a) { return M(1, a, -k - 1); }, s: 1, dir: '>', via: 'Il logaritmo non sposta la soglia, ma per a = 1 la serie sta sopra 1/n e diverge.' };
 if (r === 6) { i = U.rnd(2, 4); F = { t: 'Σ (1 − cos(1/n^a))' + (i > 1 ? C.apice(i) : ''), ms: function (a) { return M(1, 2 * a * i); }, s: 1 / (2 * i), dir: '>', via: '1 − cos y ~ y²/2: è come 1/n^{' + 2 * i + 'a}, serve ' + 2 * i + 'a > 1.' }; }
 if (r === 7) F = { t: 'Σ_{n≥2} 1/(n·(log n)^a)', ms: function (a) { return M(1, 1, a); }, s: 1, dir: '>', via: 'Serie notevole: converge solo per a > 1.' };
 F.chiuso = !!F.chiuso; function ins(dir, s, ch) { return 'a ' + (dir === '<' ? (ch ? '≤ ' : '< ') : (ch ? '≥ ' : '> ')) + esp(s); }
 var altra = F.dir === '<' ? '>' : '<', giusta = ins(F.dir, F.s, F.chiuso), d = [ins(F.dir, F.s, !F.chiuso)].concat(U.mescola([ins(F.dir, F.s + 1, F.chiuso), F.s > 1 ? ins(F.dir, F.s - 1, F.chiuso) : ins(F.dir, F.s * 2, false), ins(altra, F.s, false)])), o = U.opzioni(giusta, d);
 return { tipo: 'qpar', tool: 'qpar', F: F, opz: o.opz, ok: o.ok, testo: 'Per quali a > 0 converge' + (F.ass ? ' assolutamente' : '') + ' ' + F.t + '?', sol: F.via };
}

/* ================= 3 · serie di potenze ================= */
var FA = [1]; for (var iF = 1; iF <= 170; iF++) FA.push(FA[iF - 1] * iF);
/* c(n): coefficiente; e(n): esponente di (x − x0), di norma n; R raggio; sx, dx: converge nell'estremo sinistro, destro; f: somma dentro l'intervallo */
var POT = [
 { id: 'geo', nome: 'Σ xⁿ', t: 'Σ_{n≥0} x^n', n0: 0, c: function () { return 1; }, R: 1, sx: false, dx: false, f: function (x) { return x === 1 ? NaN : 1 / (1 - x); }, ft: '1/(1 − x)', vista: [-2.2, 2.2, -4, 8], nota: 'La funzione 1/(1 − x) esiste anche fuori da ]−1, 1[, ma lì la serie non c\'entra più niente con lei.' },
 { id: 'nx', nome: 'Σ n·xⁿ', t: 'Σ_{n≥1} n·x^n', n0: 1, c: function (n) { return n; }, R: 1, sx: false, dx: false, f: function (x) { return x === 1 ? NaN : x / ((1 - x) * (1 - x)); }, ft: 'x/(1 − x)²', vista: [-2.2, 2.2, -3, 8], nota: 'Si ottiene derivando la geometrica e moltiplicando per x: stesso raggio.' },
 { id: 'xn', nome: 'Σ xⁿ/n', t: 'Σ_{n≥1} x^n/n', n0: 1, c: function (n) { return 1 / n; }, R: 1, sx: true, dx: false, f: function (x) { return x < 1 ? -l1(-x) : NaN; }, ft: '−log(1 − x)', vista: [-2.2, 2.2, -3, 5], nota: 'In 1 è l\'armonica (diverge), in −1 è a segni alterni (Leibniz).' },
 { id: 'xn2', nome: 'Σ xⁿ/n²', t: 'Σ_{n≥1} x^n/n²', n0: 1, c: function (n) { return 1 / (n * n); }, R: 1, sx: true, dx: true, vista: [-2.2, 2.2, -2, 4], nota: 'Converge in tutti e due gli estremi, anche assolutamente.' },
 { id: 'log', nome: 'log(1 + x)', t: 'Σ_{n≥1} (−1)^{n+1} x^n/n', n0: 1, c: function (n) { return -segno(n) / n; }, R: 1, sx: false, dx: true, f: function (x) { return x > -1 ? l1(x) : NaN; }, ft: 'log(1 + x)', vista: [-2.2, 3.2, -4, 3], nota: 'Per x > 1 il logaritmo c\'è ma la serie no. In x = 1 la somma è log 2.' },
 { id: 'atan', nome: 'arctg x', t: 'Σ_{n≥0} (−1)^n x^{2n+1}/(2n + 1)', n0: 0, c: function (n) { return segno(n) / (2 * n + 1); }, e: function (n) { return 2 * n + 1; }, R: 1, sx: true, dx: true, f: Math.atan, ft: 'arctg x', vista: [-2.6, 2.6, -2.2, 2.2], nota: 'arctg x è definita e liscia su tutto ℝ, ma la serie ha raggio 1: lo spiega 1/(1 + x²), che sui complessi ha un problema in x² = −1.' },
 { id: 'exp', nome: 'eˣ', t: 'Σ_{n≥0} x^n/n!', n0: 0, c: function (n) { return n > 170 ? 0 : 1 / FA[n]; }, R: INF, f: Math.exp, ft: 'e^x', vista: [-6, 4, -3, 14], nota: 'Raggio infinito: basta prendere abbastanza termini.' },
 { id: 'sen', nome: 'sen x', t: 'Σ_{n≥0} (−1)^n x^{2n+1}/(2n + 1)!', n0: 0, c: function (n) { return 2 * n + 1 > 170 ? 0 : segno(n) / FA[2 * n + 1]; }, e: function (n) { return 2 * n + 1; }, R: INF, f: Math.sin, ft: 'sen x', vista: [-12, 12, -3, 3], nota: 'Più termini si prendono, più a lungo il polinomio segue il seno.' },
 { id: 'cx', nome: 'Σ (x − 2)ⁿ/(n·3ⁿ)', t: 'Σ_{n≥1} (x − 2)^n/(n·3^n)', n0: 1, x0: 2, c: function (n) { return Math.pow(3, -n) / n; }, R: 3, sx: true, dx: false, f: function (x) { return x < 5 ? -l1(-(x - 2) / 3) : NaN; }, ft: '−log(1 − (x − 2)/3)', vista: [-4, 8, -3, 5], nota: 'Centro 2 e raggio 3: l\'intervallo è simmetrico attorno a 2, non attorno a 0.' },
 { id: 'zero', nome: 'Σ n!·xⁿ', t: 'Σ_{n≥0} n!·x^n', n0: 0, c: function (n) { return n > 170 ? INF : FA[n]; }, R: 0, vista: [-1, 1, -4, 6], nota: 'Raggio 0: per ogni x ≠ 0, anche piccolissimo, prima o poi i termini esplodono. Con x = 0,05 i termini scendono fino a n = 20 e poi crescono.' }
];
function potenza(id) { return POT.filter(function (p) { return p.id === id; })[0]; }
function polin(S, x, n) { var t = x - (S.x0 || 0), s = 0, k; for (k = S.n0; k <= n; k++) { var e = S.e ? S.e(k) : k, y = e ? Math.pow(t, e) : 1; if (y) s += S.c(k) * y; } return s; }
function convergeIn(S, x) { var d = x - (S.x0 || 0), a = Math.abs(d); if (a < 1e-12) return true; if (S.R === INF) return true; if (Math.abs(a - S.R) < 1e-9) return d > 0 ? S.dx : S.sx; return a < S.R; }
function insieme(S) { var c = S.x0 || 0; return S.R === INF ? 'tutto ℝ' : S.R === 0 ? 'solo x = ' + f3(c) : (S.sx ? '[' : ']') + f3(c - S.R) + ', ' + f3(c + S.R) + (S.dx ? ']' : '['); }
/* serie casuale: coefficienti ±n^(−k)·r^(±n), centro x0; pari = potenze x^(2n) */
function genPot() {
 var pari = U.rnd(0, 4) === 0, r = pari ? U.pick([1, 4, 9, 16]) : U.pick([1, 2, 3, 4, 5]), inv = r > 1 && !!U.rnd(0, 1), k = U.pick([-1, 0, 0.5, 1, 1, 2]), alt = !!U.rnd(0, 1), x0 = pari ? 0 : U.pick([0, 0, 1, 2, 3, -1, -2, -3]);
 var X = pari ? 'x^{2n}' : x0 ? '(x ' + (x0 > 0 ? '− ' : '+ ') + Math.abs(x0) + ')^n' : 'x^n', num = [], den = []; if (alt) num.push('(−1)^n'); if (k < 0) num.push('n'); if (inv) num.push(r + '^n'); num.push(X); if (k > 0) den.push(pot(k)); if (r > 1 && !inv) den.push(r + '^n');
 var rad = pari ? Math.sqrt(r) : r, Rr = inv ? C.F(1, rad) : C.F(rad), t = 'Σ_{n≥1} ' + num.join('·') + (den.length ? '/' + (den.length > 1 ? '(' + den.join('·') + ')' : den[0]) : '');
 var se = function (alterni) { return alterni ? k > 0 : k > 1; };
 return { t: t, k: k, alt: alt, pari: pari, n0: 1, x0: x0, c: function (n) { return (alt ? segno(n) : 1) * Math.pow(n, -k) * Math.pow(r, inv ? n : -n); }, e: pari ? function (n) { return 2 * n; } : undefined, Rf: Rr, R: C.num(Rr), dx: se(alt), sx: se(pari ? alt : !alt), a: C.meno(x0, Rr), b: C.piu(x0, Rr) };
}
var SPECIALI = [ // raggio non razionale o estremo
 ['Σ x^n·n!', '0', 0, function (n) { return lnFatt(n); }], ['Σ x^n/n!', '+∞', INF, function (n) { return -lnFatt(n); }], ['Σ n^n·x^n', '0', 0, function (n) { return n * ln(n); }], ['Σ x^n/n^n', '+∞', INF, function (n) { return -n * ln(n); }], ['Σ n!·x^n/n^n', 'e', E, function (n) { return lnFatt(n) - n * ln(n); }], ['Σ (1 + 1/n)^{n²}·x^n', '1/e', 1 / E, function (n) { return n * n * l1(1 / n); }],
 ['Σ (1 − 1/n)^{n²}·x^n', 'e', E, function (n) { return n * n * l1(-1 / n); }], ['Σ (2^n + 5^n)·x^n', '1/5', 0.2, function (n) { return n * ln(5) + l1(Math.pow(0.4, n)); }], ['Σ x^n/(2^n + 5^n)', '5', 5, function (n) { return -n * ln(5) - l1(Math.pow(0.4, n)); }], ['Σ x^n/(log n)', '1', 1, function (n) { return -ln(ln(n)); }], ['Σ n^{√n}·x^n', '1', 1, function (n) { return Math.sqrt(n) * ln(n); }]
];
function genRaggio() {
 var o, S, giusta; if (U.rnd(0, 2) === 0) { var s = U.pick(SPECIALI); o = U.opzioni(s[1], U.mescola(['0', '+∞', '1', 'e', '1/e'])); return { tipo: 'rrag', tool: 'rrag', spec: s, opz: o.opz, ok: o.ok, testo: 'Qual è il raggio di convergenza di ' + s[0] + '?', sol: 'La radice n-esima del coefficiente tende a ' + (s[2] === 0 ? '+∞' : s[2] === INF ? '0' : s[1] === 'e' ? '1/e' : s[1] === '1/e' ? 'e' : C.testo(C.diviso(1, C.leggiFr(s[1])))) + '; il raggio è il reciproco.' }; }
 S = genPot(); giusta = C.testo(S.Rf); var q = C.per(S.Rf, S.Rf); o = U.opzioni(giusta, [C.testo(C.diviso(1, S.Rf)), C.testo(q), '1', '+∞', '0', '2']); return { tipo: 'rrag', tool: 'rrag', S: S, opz: o.opz, ok: o.ok, testo: 'Qual è il raggio di convergenza di ' + S.t + '?', sol: S.pari ? 'Con y = x² la serie in y ha raggio ' + C.testo(q) + ': converge per x² < ' + C.testo(q) + ', cioè |x| < ' + giusta + '.' : 'La radice n-esima del coefficiente (in modulo) tende a ' + C.testo(C.diviso(1, S.Rf)) + ', perché quella di ogni potenza di n tende a 1. R = ' + giusta + '.' };
}
function genInsieme() {
 var S = genPot(), a = C.testo(S.a), b = C.testo(S.b), T = [[1, 1], [1, 0], [0, 1], [0, 0]].map(function (z) { return (z[0] ? '[' : ']') + a + ', ' + b + (z[1] ? ']' : '['); }), giusta = (S.sx ? '[' : ']') + a + ', ' + b + (S.dx ? ']' : '['), o = U.opzioni(giusta, T);
 function dice(alterni) { var u = S.k === 0 ? '1' : S.k < 0 ? 'n' : '1/' + pot(S.k); return (alterni ? 'Σ (−1)^n' + (u === '1' ? '' : '·' + u) : 'Σ ' + u) + (S.k <= 0 ? ' (il termine non tende a 0)' : S.k > 1 ? ' (converge)' : alterni ? ' (Leibniz: converge)' : ' (diverge)'); }
 return { tipo: 'rins', tool: 'rins', S: S, opz: o.opz, ok: o.ok, testo: 'Per quali x converge ' + S.t + '?', sol: 'Centro ' + C.testo(S.x0) + ', raggio ' + C.testo(S.Rf) + '. In x = ' + b + ' resta ' + dice(S.alt) + '; in x = ' + a + ' resta ' + dice(S.pari ? S.alt : !S.alt) + '.' };
}
function genSommaPot() {
 var q = U.rnd(2, 6), p = U.rnd(1, q - 1), x = C.F(p, q), X = C.testo(x), v = C.num(x), r = U.rnd(0, 6), T, giusta, d, c, n0 = 1, via, u = C.meno(1, x), w = C.piu(1, x), base = '(' + X + ')^n';
 var fr = function (z) { return { t: C.testo(z), v: C.num(z) }; }, lg = function (z, s) { return { t: (s < 0 ? '−' : '') + 'log(' + C.testo(z) + ')', v: (s || 1) * ln(C.num(z)) }; };
 if (r === 0) { T = 'Σ_{n≥1} n·' + base; giusta = fr(C.diviso(x, C.per(u, u))); d = [fr(C.diviso(1, C.per(u, u))), fr(C.diviso(x, u)), fr(C.diviso(1, u)), fr(C.per(x, x))]; c = function (n) { return n * Math.pow(v, n); }; via = 'x/(1 − x)² in x = ' + X + '.'; }
 if (r === 1) { T = 'Σ_{n≥0} (n + 1)·' + base; n0 = 0; giusta = fr(C.diviso(1, C.per(u, u))); d = [fr(C.diviso(x, C.per(u, u))), fr(C.diviso(1, u)), fr(C.diviso(2, u)), fr(C.diviso(w, C.per(u, u)))]; c = function (n) { return (n + 1) * Math.pow(v, n); }; via = '1/(1 − x)², la derivata di 1/(1 − x), in x = ' + X + '.'; }
 if (r === 2) { T = 'Σ_{n≥1} ' + base + '/n'; giusta = lg(C.diviso(1, u)); d = [lg(w), lg(u), fr(C.diviso(x, u)), lg(C.diviso(1, w))]; c = function (n) { return Math.pow(v, n) / n; }; via = '−log(1 − x) in x = ' + X + '.'; }
 if (r === 3) { T = 'Σ_{n≥1} (−1)^{n+1}·' + base + '/n'; giusta = lg(w); d = [lg(C.diviso(1, u)), lg(C.diviso(1, w)), lg(u), fr(C.diviso(x, w))]; c = function (n) { return -segno(n) * Math.pow(v, n) / n; }; via = 'log(1 + x) in x = ' + X + '.'; }
 if (r === 4 || r === 5) { var z = r - 4, ee = 'e^{' + X + '}'; n0 = z; T = 'Σ_{n≥' + z + '} ' + base + '/n!'; giusta = z ? { t: ee + ' − 1', v: Math.expm1(v) } : { t: ee, v: Math.exp(v) }; d = [z ? { t: ee, v: Math.exp(v) } : { t: ee + ' − 1', v: Math.expm1(v) }, { t: 'e^{−' + X + '}', v: Math.exp(-v) }, fr(C.diviso(1, u)), { t: ee + ' + 1', v: Math.exp(v) + 1 }]; c = function (n) { return Math.pow(v, n) / FA[Math.min(n, 170)]; }; via = 'e^x in x = ' + X + (z ? ', tolto il termine n = 0, che vale 1.' : '.'); }
 if (r === 6) { T = 'Σ_{n≥0} (−1)^n·(' + X + ')^{2n}'; n0 = 0; var y = C.per(x, x); giusta = fr(C.diviso(1, C.piu(1, y))); d = [fr(C.diviso(1, C.meno(1, y))), fr(C.diviso(1, w)), fr(C.diviso(1, u)), fr(C.diviso(y, C.piu(1, y)))]; c = function (n) { return segno(n) * Math.pow(v, 2 * n); }; via = 'Geometrica di ragione −(' + X + ')²: 1/(1 + x²).'; }
 d = d.filter(function (z) { return Math.abs(z.v - giusta.v) > 1e-9; }); var o = U.opzioni(giusta.t, d.map(function (z) { return z.t; }));
 return { tipo: 'rsom', tool: 'rsom', opz: o.opz, ok: o.ok, c: c, n0: n0, val: giusta.v, testo: 'Quanto vale ' + T + '?', sol: via + ' Risultato ' + giusta.t + ' ≈ ' + N.fmt(giusta.v, 5) + '.' };
}

/* ================= interfaccia ================= */
function azzera(st, e) { st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; }
function buona(gen) { for (var i = 0; i < 80; i++) { var e = gen(); if (e.opz.length === 4) return e; } return e; }
function tabella(teste, righe) { return '<table style="width:100%;font-size:14px;border-collapse:collapse;margin-top:8px"><tr style="color:var(--mu);text-align:left">' + teste.map(function (t) { return '<th style="padding-right:10px">' + t + '</th>'; }).join('') + '</tr>' + righe.map(function (r) { return '<tr>' + r.map(function (c) { return '<td style="padding-right:10px">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
function coperto(G, s) { G.ctx.fillStyle = 'rgba(255,255,255,0.75)'; G.ctx.font = '14px system-ui,sans-serif'; G.ctx.fillText(s, 16, 26); }
/* formula dello studente in n: la n isolata diventa la variabile x di AnCalc */
function leggiN(t) { return C.formula(String(t).replace(/(^|[^A-Za-z])n(?![A-Za-z])/g, '$1x').replace(/(^|[^A-Za-z])n(?![A-Za-z])/g, '$1x')); }

function toolSomme(el, opts) {
 var st = U.nuovoStato(), timer = null; st.id = 'arm'; st.par = 1; st.n = 30; st.k = 0; st.mia = null; st.nt = 30;
 function S() { return st.ex ? st.ex.S : st.mia || (serie(st.id).fa ? serie(st.id).fa(st.par) : serie(st.id)); }
 var sel = U.selettore(SERIE.map(function (s) { return [s.id, s.nome]; }).concat([['mia', 'scrivo io a_n…']]), st.id, function (v) { ferma(); st.ex = null; if (v === 'mia') { mia.style.display = ''; usa(); return; } mia.style.display = 'none'; st.mia = null; st.id = v; param(); vista(); upd(); });
 var pbox = h('div', {}), fi = h('input', { type: 'text', value: '(-1)^n/√n', style: 'width:200px;max-width:100%', 'aria-label': 'termine generale a_n' }), da = h('input', { type: 'text', value: '1', style: 'width:52px', 'aria-label': 'primo n' }), er = h('div', { class: 'err' });
 function usa() {
  var q = leggiN(fi.value), n0 = parseInt(da.value, 10); if (q.errore) { er.textContent = q.errore.replace('usa x', 'usa n'); return; } if (!(n0 >= 0 && n0 <= 1000)) { er.textContent = 'Il primo n è un intero da 0 a 1000.'; return; }
  for (var n = n0; n < n0 + 300; n++) if (!isFinite(q.f(n))) { er.textContent = 'a_n non è un numero per n = ' + n + (n === n0 ? ': parti da un n più grande.' : '.'); return; } er.textContent = ''; st.ex = null; st.mia = { testo: 'Σ_{n≥' + n0 + '} ' + fi.value, n0: n0, a: q.f, car: null, somma: null, nota: 'Per una serie scritta da te il programma somma e basta: la tabella suggerisce, il criterio lo devi trovare tu.' }; vista(); upd();
 }
 fi.onkeydown = da.onkeydown = function (e) { if (e.key === 'Enter') usa(); };
 var mia = h('div', { style: 'display:none', 'data-grezzo': '' }, [h('div', { class: 'riga' }, [h('span', { text: 'a_n =' }), fi, h('span', { text: 'da n =' }), da, h('button', { class: 'eb prim', text: 'Somma', onclick: usa })]), er]);
 var ct = U.cursore('termini disegnati', 5, 200, 1, st.nt, '', function (v) { ferma(); st.nt = v; vista(); upd(); }), bp = h('button', { class: 'eb prim', text: '▶ Somma un termine alla volta', onclick: function () { if (timer) { ferma(); upd(); return; } st.k = 0; bp.textContent = '⏸ Fermo'; timer = setInterval(function () { if (!bp.isConnected) { clearInterval(timer); timer = null; return; } st.k++; if (st.k >= st.nt) ferma(); G.aggiorna(); }, Math.max(25, 4000 / st.nt)); } });
 function ferma() { if (timer) clearInterval(timer); timer = null; st.k = 0; bp.textContent = '▶ Somma un termine alla volta'; }
 function param() { pbox.innerHTML = ''; var p = serie(st.id).par; if (p) { st.par = p[4]; pbox.appendChild(U.cursore(p[0], p[1], p[2], p[3], p[4], '', function (v) { ferma(); st.ex = null; st.par = v; vista(); upd(); })); } }
 function vista() { var s = S(), P = parziali(s, s.n0 + st.nt - 1), lo = Math.min.apply(null, P.concat([0])), hi = Math.max.apply(null, P.concat([0])); if (s.somma !== null) { lo = Math.min(lo, s.somma); hi = Math.max(hi, s.somma); } var r = Math.max(hi - lo, 0.2); G.setBase([s.n0 - st.nt * 0.06 - 0.5, s.n0 + st.nt * 1.04, lo - r * 0.14, hi + r * 0.14]); }
 var G = R.crea({ vista: [0, 31, -1, 5], titolo: 'somme parziali della serie', disegna: function (G) {
  if (st.ex && !st.esito) { coperto(G, 'Il grafico compare dopo la risposta'); return; } var s = S(), P = parziali(s, s.n0 + st.nt - 1), fino = timer ? st.k : st.nt, r = st.nt > 80 ? 2.2 : 3.8;
  if (s.somma !== null && !timer) G.oriz(s.somma, { col: COL.ok, et: 'somma' });
  for (var i = 0; i < fino && i < P.length; i++) { var x = s.n0 + i, a = i ? P[i - 1] : 0; G.segmento(x, a, x, P[i], { col: P[i] >= a ? COL.ok : COL.no, larg: 2 }); if (i) G.segmento(x - 1, a, x, a, { col: 'rgba(255,255,255,0.35)', larg: 1 }); }
  for (i = 0; i < fino && i < P.length; i++) G.punto(s.n0 + i, P[i], { col: COL.f, r: r });
 } });
 var tab = h('div', {}), UI = U.struttura(el, 'Somme parziali', [h('div', { class: 'riga' }, [h('label', { text: 'serie' }), sel]), mia, pbox, G.nodo, ct, h('div', { class: 'riga' }, [bp]), h('div', { class: 'nt', html: 'Ogni punto azzurro è una somma parziale S_n. Il gradino verticale che ci arriva è il termine a_n: <span class="leg" style="background:' + COL.ok + '"></span>sale se è positivo, <span class="leg" style="background:' + COL.no + '"></span>scende se è negativo. La serie converge se i punti si assestano su una quota.' })],
  [['pcar', 'Come si comporta?'], ['psom', 'Quanto fa la somma?'], ['psn', 'Da S_n ad a_n']], nuova, 'Numeri'); UI.extra.appendChild(tab);
 var esito = U.esitoFn('b7', st, opts);
 function upd() {
  var s = S(), cop = !!(st.ex && !st.esito); G.aggiorna();
  UI.kv.innerHTML = U.kvHtml([['serie', s.testo], ['comportamento', s.car ? ETICAR[s.car] : 'da decidere con un criterio'], ['somma', s.somma !== null ? f5(s.somma) : s.car === 'c' ? 'esiste, ma non si scrive con le formule delle lezioni' : s.car ? 'nessuna somma finita' : '?']]);
  tab.innerHTML = tabella(['n', 'a_n', 'S_n'], [5, 10, 100, 1000, 10000, 100000].map(function (n) { var a = s.a(n), S = parziale(s, n); return [n, isFinite(a) ? piccolo(a) : 'enorme', isFinite(S) ? f5(S) : 'enorme (in modulo)']; })) ; tab.appendChild(h('div', { class: 'nt', text: s.nota }));
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; vista(); upd(); });
 }
 function nuova(tp) { ferma(); azzera(st, buona(tp === 'pcar' ? genCar : tp === 'psom' ? genSomma : genSn)); vista(); upd(); }
 param(); vista(); upd();
}

function toolCriterio(el, opts) {
 var st = U.nuovoStato(); st.S = MENU[1]; st.tipo = 'p'; st.p = 2; st.q = 0.5;
 var sel = U.selettore(MENU.map(function (s, i) { return [i, s.nome ? 'Σ ' + s.nome : sg(s.t)]; }), 1, function (v) { st.ex = null; st.S = MENU[+v]; vista(); upd(); });
 var st2 = U.selettore([['p', 'potenza: b_n = 1/n^p'.replace('b_n', 'bₙ').replace('n^p', 'nᵖ')], ['q', 'geometrica: bₙ = qⁿ']], 'p', function (v) { st.tipo = v; mostra(); vista(); upd(); }), cp = U.cursore('esponente p', 0.25, 4, 0.25, st.p, '', function (v) { st.p = v; vista(); upd(); }), cq = U.cursore('ragione q', 0.05, 1.5, 0.05, st.q, '', function (v) { st.q = Math.round(v * 100) / 100; vista(); upd(); });
 function mostra() { cp.style.display = st.tipo === 'p' ? '' : 'none'; cq.style.display = st.tipo === 'q' ? '' : 'none'; } mostra();
 function b() { return st.tipo === 'p' ? M(1, st.p) : M(st.q); } function lnb(n) { return st.tipo === 'p' ? -st.p * ln(n) : n * ln(st.q); }
 function quo(n) { var z = st.S.ln(n) - lnb(n); return z > 600 ? 1e200 : Math.exp(z); }
 function limQ() { var k = quoziente(st.S.m, b()); return k === 'L' ? (st.S.c !== undefined ? st.S.c : null) : k; }
 function vista() { var L = limQ(), top = typeof L === 'number' && L > 0 && isFinite(L) ? L * 2 : 3; G.setBase([-0.3, 6.2, -top * 0.12, top]); }
 var G = R.crea({ vista: [-0.3, 6.2, -0.4, 3], titolo: 'quoziente a_n/b_n al crescere di n', disegna: function (G) {
  if (st.ex && !st.esito && st.ex.S) { coperto(G, 'Il grafico compare dopo la risposta'); return; } var n0 = st.S.n0 || 1; G.funzione(function (x) { var n = Math.pow(10, x); return n < n0 ? NaN : quo(n); }, { col: COL.f, da: 0 });
  for (var k = 0; k <= 12; k++) { var n = Math.round(Math.pow(10, k / 2)); if (n >= n0) G.punto(ln(n) / Math.LN10, quo(n), { col: COL.g, r: 4 }); } var L = limQ(); if (typeof L === 'number' && isFinite(L)) G.oriz(L, { col: COL.ok, et: L ? 'L' : undefined });
 } });
 var tab = h('div', {}), UI = U.struttura(el, 'Quale criterio?', [h('div', { class: 'riga' }, [h('label', { text: 'serie da studiare' }), sel]), h('div', { class: 'riga' }, [h('label', { text: 'confronto con' }), st2]), cp, cq, G.nodo, h('div', { class: 'nt', text: 'In verticale il quoziente a_n/b_n, in orizzontale l\'esponente di 10: 3 vuol dire n = 1000, 6 vuol dire n = un milione. Cambia p finché il quoziente si assesta su un numero positivo (caso standard), oppure finché il caso limite conclude.' })],
  [['qcrit', 'Quale ragionamento?'], ['qtra', 'Una sola converge'], ['qalt', 'Segni alterni'], ['qpar', 'Con un parametro']], nuova, 'Che cosa si conclude'); UI.extra.appendChild(tab);
 var esito = U.esitoFn('b7', st, opts);
 function upd() {
  var S = st.S, cop = !!(st.ex && !st.esito), k = quoziente(S.m, b()), c = conclude(S.m, b()), cb = converge(b()), bn = st.tipo === 'p' ? (Math.abs(st.p - 1) < 1e-9 ? '1/n' : '1/n^{' + esp(st.p) + '}') : '(' + f3(st.q) + ')^n'; G.aggiorna();
  UI.kv.innerHTML = U.kvHtml([['a_n', S.t], ['b_n', bn + (cb ? ' (serie convergente)' : ' (serie divergente)')], ['a_n/b_n →', k === 'L' ? 'numero positivo' + (S.c !== undefined ? ' (' + f3(S.c) + ')' : '') : k === 0 ? '0' : '+∞'], ['rapporto a_{n+1}/a_n →', S.m.g === INF ? '+∞' : f3(S.m.g) + (S.m.g === 1 ? ': radice e rapporto non decidono' : S.m.g < 1 ? ': converge' : ': diverge')]]);
  tab.innerHTML = ''; tab.appendChild(h('div', { class: 'fbk ' + (c ? 'si' : 'no'), text: c ? '✅ Questo confronto conclude: Σ a_n ' + c : '❌ Questo confronto non dice niente: il quoziente va a ' + (k === 0 ? '0 ma Σ b_n diverge' : '+∞ ma Σ b_n converge') })); tab.appendChild(h('div', { class: 'nt', text: S.via }));
  tab.appendChild(h('div', { html: tabella(['n', 'a_n', 'a_n/b_n'], [10, 100, 1000, 100000].map(function (n) { var q = quo(n), a = Math.exp(S.ln(n)); return [n, a === INF ? 'enorme' : piccolo(a), q >= 1e200 ? 'enorme' : piccolo(q)]; })) }));
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; st.S = MENU[+sel.value]; vista(); upd(); });
 }
 function nuova(tp) { var e = buona(tp === 'qcrit' ? genCrit : tp === 'qtra' ? genTra : tp === 'qalt' ? genAlt : genPar); azzera(st, e); if (e.S) { st.S = e.S; st.tipo = 'p'; st2.value = 'p'; st.p = Math.min(4, confrontoUtile(e.S.m)); cp.set(st.p); mostra(); vista(); } upd(); }
 vista(); upd();
}

function toolRaggio(el, opts) {
 var st = U.nuovoStato(); st.id = 'log'; st.n = 6; st.x = 0.5;
 function S() { return st.ex && st.ex.S ? st.ex.S : potenza(st.id); }
 var sel = U.selettore(POT.map(function (p) { return [p.id, p.nome]; }), st.id, function (v) { st.id = v; st.ex = null; sistema(); upd(); });
 var cn = U.cursore('ultimo n', 1, 60, 1, st.n, '', function (v) { st.n = v; upd(); }), xb = h('div', {}), es = h('div', { class: 'riga' });
 function vistaDi(s) { var w = 2 * s.R; return s.vista || [s.x0 - w, s.x0 + w, -4, 5]; }
 function sistema() {
  var s = S(), V = vistaDi(s), c = s.x0 || 0, passo = (V[1] - V[0]) / 400; G.setBase(V); st.x = s.R === INF ? 1 : c + (s.R ? s.R / 2 : 0.1); xb.innerHTML = ''; es.innerHTML = '';
  var cx = U.cursore('punto x', V[0], V[1], passo, st.x, '', function (v) { st.x = v; upd(); }); xb.appendChild(cx);
  function vai(v) { return function () { st.x = v; cx.set(v); upd(); }; } if (s.R > 0 && s.R < INF) { es.appendChild(h('button', { class: 'eb', text: 'x = ' + f3(c - s.R) + ' (estremo)', onclick: vai(c - s.R) })); es.appendChild(h('button', { class: 'eb', text: 'x = ' + f3(c + s.R) + ' (estremo)', onclick: vai(c + s.R) })); } es.appendChild(h('button', { class: 'eb', text: 'x = ' + f3(c) + ' (centro)', onclick: vai(c) }));
 }
 var G = R.crea({ vista: [-2, 2, -3, 3], titolo: 'somma parziale come polinomio e intervallo di convergenza', sfondo: function (G) { if (st.ex && !st.esito) return; var s = S(), c = s.x0 || 0; if (s.R > 0) G.fasciaX(s.R === INF ? G.V[0] : c - s.R, s.R === INF ? G.V[1] : c + s.R, COL.banda); }, disegna: function (G) {
  if (st.ex && !st.esito) { coperto(G, 'Il grafico compare dopo la risposta'); return; } var s = S(), c = s.x0 || 0; if (s.f) G.funzione(s.f, { col: COL.f, tratt: true, larg: 2, et: 'f' }); G.funzione(function (x) { return polin(s, x, st.n); }, { col: COL.g, larg: 2.4, et: 'S_' + st.n });
  if (s.R > 0 && s.R < INF) { G.vert(c - s.R, { col: COL.ok }); G.vert(c + s.R, { col: COL.ok }); G.punto(c - s.R, 0, { col: s.sx ? COL.ok : COL.no, vuoto: !s.sx, r: 6 }); G.punto(c + s.R, 0, { col: s.dx ? COL.ok : COL.no, vuoto: !s.dx, r: 6 }); }
  G.vert(st.x, { col: COL.x0, et: 'x' }); G.punto(st.x, polin(s, st.x, st.n), { col: COL.x0, r: 5 });
 } });
 var tab = h('div', {}), UI = U.struttura(el, 'Raggio di convergenza', [h('div', { class: 'riga' }, [h('label', { text: 'serie' }), sel]), G.nodo, cn, xb, es, h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.g + '"></span>somma fino all\'ultimo n (è un polinomio) · <span class="leg" style="background:' + COL.f + '"></span>funzione, tratteggiata · fascia verde: dove la serie converge. Agli estremi: pallino pieno se converge, vuoto se no.' })],
  [['rrag', 'Trova il raggio'], ['rins', 'Insieme di convergenza'], ['rsom', 'Calcola la somma']], nuova, 'La serie nel punto x'); UI.extra.appendChild(tab);
 var esito = U.esitoFn('b7', st, opts);
 function upd() {
  var s = S(), cop = !!(st.ex && !st.esito), c = s.x0 || 0, si = convergeIn(s, st.x), d = Math.abs(st.x - c), estremo = s.R > 0 && s.R < INF && Math.abs(d - s.R) < 1e-9; G.aggiorna();
  UI.kv.innerHTML = U.kvHtml([['serie', s.t], ['raggio', s.R === INF ? '+∞' : s.Rf ? C.testo(s.Rf) : f3(s.R)], ['converge per', s.a ? (s.sx ? '[' : ']') + C.testo(s.a) + ', ' + C.testo(s.b) + (s.dx ? ']' : '[') : insieme(s)], ['somma', s.ft ? s.ft : 'non richiesta'], ['x = ' + f3(st.x), (estremo ? 'estremo: ' : d < 1e-12 ? 'centro: ' : si ? 'dentro: ' : 'fuori: ') + (si ? 'la serie converge' + (s.f ? ' a ' + f5(s.f(st.x)) : '') : 'la serie non converge')]]);
  tab.innerHTML = tabella(['ultimo n', 'termine', 'somma in x'], [5, 10, 20, 50, 150].map(function (n) { var e = s.e ? s.e(n) : n, t = s.c(n) * Math.pow(st.x - c, e), y = polin(s, st.x, n); if (t !== t) t = 0; return [n, st.x === c || s.c(n) === 0 ? f5(t) : piccolo(t), y === y ? f5(y) : 'non calcolabile']; })); if (s.nota) tab.appendChild(h('div', { class: 'nt', text: s.nota }));
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; sistema(); upd(); });
 }
 function nuova(tp) { azzera(st, buona(tp === 'rrag' ? genRaggio : tp === 'rins' ? genInsieme : genSommaPot)); sistema(); upd(); }
 sistema(); upd();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'somme', title: 'Somme parziali', units: ['l41-1', 'l41-2', 'l41-3', 'l41-4', 'l42-1'] },
 { id: 'criterio', title: 'Quale criterio?', units: ['l43-3', 'l42-2', 'l42-3', 'l43-1', 'l43-2', 'l44-1', 'l44-2', 'l44-3', 'l45-1', 'l45-2', 'l45-3', 'l46-3'] },
 { id: 'raggio', title: 'Raggio di convergenza', units: ['l47-1', 'l47-2', 'l47-3', 'l48-1', 'l48-2', 'l48-3', 'l49-3'] },
 { id: 'pcar', title: 'Comportamento di una serie', units: ['l41-1'], nascosto: true }, { id: 'psom', title: 'Somme geometriche e telescopiche', units: ['l41-3'], nascosto: true }, { id: 'psn', title: 'Da S_n ad a_n', units: ['l42-1'], nascosto: true },
 { id: 'qcrit', title: 'Scelta del criterio', units: ['l43-3'], nascosto: true }, { id: 'qtra', title: 'Quale converge', units: ['l43-2'], nascosto: true }, { id: 'qalt', title: 'Segni alterni', units: ['l45-2'], nascosto: true }, { id: 'qpar', title: 'Serie con parametro', units: ['l46-3'], nascosto: true },
 { id: 'rrag', title: 'Raggio', units: ['l47-1'], nascosto: true }, { id: 'rins', title: 'Insieme di convergenza', units: ['l47-2'], nascosto: true }, { id: 'rsom', title: 'Somma di una serie di potenze', units: ['l48-3'], nascosto: true }
];
var FN = { somme: toolSomme, criterio: toolCriterio, raggio: toolRaggio };
g.AtlasAnB7 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var fn = FN[opts.tool]; if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; } Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); }); },
 _core: { M: M, converge: converge, vaAZero: vaAZero, quoziente: quoziente, conclude: conclude, SERIE: SERIE, serie: serie, geo: geo, arm: arm, parziali: parziali, parziale: parziale, FAMIGLIE: FAMIGLIE, nuovaFam: nuovaFam, MENU: MENU, POT: POT, potenza: potenza, polin: polin, convergeIn: convergeIn, insieme: insieme, genPot: genPot, SPECIALI: SPECIALI, leggiN: leggiN, sg: sg,
  genCar: genCar, genSomma: genSomma, genSn: genSn, genCrit: genCrit, genTra: genTra, genAlt: genAlt, genPar: genPar, genRaggio: genRaggio, genInsieme: genInsieme, genSommaPot: genSommaPot, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAnB7;
})(typeof window !== 'undefined' ? window : globalThis);
