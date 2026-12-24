/* Analisi · Blocco 5 · Laboratori su o piccolo e derivate (lezioni 28–34).
 * (1) tangente: dalla secante alla tangente. Rapporto incrementale con h sempre più piccolo, da destra e da sinistra, anche dove la derivata non c'è;
 * (2) opiccolo: algebra degli o piccolo. Il rapporto f/x^k al variare di k, per x → 0 e per x → +∞, e somme e prodotti di o piccolo;
 * (3) palestra: derivate con numeri sempre nuovi, derivata in un punto, De L'Hôpital con le ipotesi da controllare, e il controllo della
 *     derivata scritta dallo studente. deriva(albero) deriva con le regole e scriviA(albero) scrive il risultato.
 * I test ricontrollano ogni derivata con le differenze finite e ogni regola sugli o piccolo con funzioni di prova. */
(function (g) {
'use strict';
var N = g.FisNum || (typeof require !== 'undefined' ? require('../../fisica/core/num.js') : null);
var U = g.FisUI || (typeof require !== 'undefined' ? require('../../fisica/core/ui.js') : null);
var C = g.AnCalc || (typeof require !== 'undefined' ? require('../core/calc.js') : null);
var R = g.AnGraf || (typeof require !== 'undefined' ? require('../core/grafico.js') : null);
var COL = R.COL, h = U.h, f3 = function (x) { return N.fmt(x, 3); }, f4 = function (x) { return N.fmt(x, 4); };

/* ================= derivate simboliche ================= */
/* gli alberi sono quelli di AnCalc.formula: ['num', v, testo], ['x'], ['cost', nome], ['neg', a], ['fun', nome, a], [op, a, b] */
function K(q) { q = typeof q === 'object' ? q : C.F(q); if (C.segno(q) < 0) return ['neg', K(C.neg(q))]; var n = ['num', Number(q.n), String(q.n)]; return q.d === 1n ? n : ['/', n, ['num', Number(q.d), String(q.d)]]; }
var X = ['x'];
function haX(A) { return A[0] === 'x' || A.slice(1).some(function (z) { return Array.isArray(z) && haX(z); }); }
function raz(A) { return haX(A) ? null : C.razionale(A); }
function uno(A) { var q = raz(A); return !!q && C.uguali(q, 1); }
function zero(A) { var q = raz(A); return !!q && C.nullo(q); }
/* prodotto e quoziente come costante per potenze di fattori diversi: basi uguali si sommano gli esponenti (x·x³ → x⁴, x⁹/x¹⁰ → 1/x) */
function fattori(A, e, o) {
 var q = raz(A), i; if (q) { if (e.d !== 1n) { metti(A, e, o); return o; } if (C.nullo(q)) { o.c = C.segno(e) > 0 ? q : null; return o; } var n = e.n < 0n ? -e.n : e.n; q = C.F(q.n ** n, q.d ** n); if (o.c) o.c = e.n < 0n ? C.diviso(o.c, q) : C.per(o.c, q); return o; }
 if (A[0] === '*' && e.d === 1n) { fattori(A[1], e, o); return fattori(A[2], e, o); } if (A[0] === '/' && e.d === 1n) { fattori(A[1], e, o); return fattori(A[2], C.neg(e), o); } if (A[0] === 'neg' && e.d === 1n) { if (o.c && e.n % 2n !== 0n) o.c = C.neg(o.c); return fattori(A[1], e, o); }
 if (A[0] === '^' && (q = raz(A[2])) && (q.d === 1n || C.uguali(e, 1))) return fattori(A[1], C.per(q, e), o); metti(A, e, o); return o;
}
function metti(A, e, o) { var t = JSON.stringify(A), z = o.f.filter(function (z) { return z.t === t; })[0]; if (z) z.e = C.piu(z.e, e); else o.f.push({ t: t, b: A, e: e }); }
function monta(o) {
 if (!o.c) return ['/', K(1), K(0)]; if (C.nullo(o.c)) return K(0); var neg = C.segno(o.c) < 0, c = neg ? C.neg(o.c) : o.c, F = o.f.filter(function (z) { return !C.nullo(z.e); }); F.sort(function (a, b) { return (b.b[0] === 'x') - (a.b[0] === 'x'); });
 function lato(s, k) { var P = F.filter(function (z) { return C.segno(z.e) === s; }).map(function (z) { var e = s < 0 ? C.neg(z.e) : z.e; return C.uguali(e, 1) ? z.b : ['^', z.b, K(e)]; }), t = P.length ? P.reduce(function (a, b) { return ['*', a, b]; }) : null; return t === null ? K(k) : k === 1n ? t : ['*', K(k), t]; }
 var n = lato(1, c.n), d = lato(-1, c.d), r = raz(d) && C.uguali(raz(d), 1) ? n : ['/', n, d]; return neg ? ['neg', r] : r;
}
/* semplificazioni che non cambiano il dominio in modo visibile: 0 e 1, costanti raccolte davanti, segni e frazioni portati fuori */
function sem(A) {
 if (A[0] === 'x' || A[0] === 'num' || A[0] === 'cost') return A; if (A[0] === 'fun') return ['fun', A[1], sem(A[2])];
 var q = raz(A); if (q) return K(q); var a = sem(A[1]), b = A[2] && sem(A[2]), p, r;
 switch (A[0]) {
  case 'neg': return a[0] === 'neg' ? a[1] : zero(a) ? K(0) : ['neg', a];
  case '+': if (zero(a)) return b; if (zero(b)) return a; if (b[0] === 'neg') return sem(['-', a, b[1]]); if (a[0] === 'neg') return ['-', b, a[1]]; return ['+', a, b];
  case '-': if (zero(b)) return a; if (zero(a)) return sem(['neg', b]); if (b[0] === 'neg') return sem(['+', a, b[1]]); return ['-', a, b];
  case '*': case '/': return monta(fattori([A[0], a, b], C.F(1), { c: C.F(1), f: [] }));
  case '^': if (zero(b)) return K(1); if (uno(b)) return a; return raz(b) ? monta(fattori(['^', a, b], C.F(1), { c: C.F(1), f: [] })) : ['^', a, b];
 }
}
var DF = { // derivata di F(u) rispetto a u
 sin: function (u) { return ['fun', 'cos', u]; }, cos: function (u) { return ['neg', ['fun', 'sin', u]]; }, tan: function (u) { return ['+', K(1), ['^', ['fun', 'tan', u], K(2)]]; }, exp: function (u) { return ['fun', 'exp', u]; }, log: function (u) { return ['/', K(1), u]; },
 atan: function (u) { return ['/', K(1), ['+', K(1), sem(['^', u, K(2)])]]; }, asin: function (u) { return ['/', K(1), ['fun', 'sqrt', ['-', K(1), ['^', u, K(2)]]]]; }, acos: function (u) { return ['neg', DF.asin(u)]; }, sqrt: function (u) { return ['/', K(1), ['*', K(2), ['fun', 'sqrt', u]]]; },
 cbrt: function (u) { return ['/', K(1), ['*', K(3), ['^', ['fun', 'cbrt', u], K(2)]]]; }, sinh: function (u) { return ['fun', 'cosh', u]; }, cosh: function (u) { return ['fun', 'sinh', u]; }, tanh: function (u) { return ['-', K(1), ['^', ['fun', 'tanh', u], K(2)]]; }, abs: function (u) { return ['/', u, ['fun', 'abs', u]]; }
};
function pot2(u) { return sem(['^', u, K(2)]); }
function der(A) {
 if (!haX(A)) return K(0); var a = A[1], b = A[2];
 switch (A[0]) {
  case 'x': return K(1); case 'neg': return ['neg', der(a)]; case '+': return ['+', der(a), der(b)]; case '-': return ['-', der(a), der(b)];
  case '*': return !haX(a) ? ['*', a, der(b)] : !haX(b) ? ['*', b, der(a)] : ['+', ['*', der(a), b], ['*', a, der(b)]];
  case '/': return !haX(b) ? ['/', der(a), b] : !haX(a) ? ['neg', ['/', ['*', a, der(b)], ['^', b, K(2)]]] : ['/', ['-', ['*', der(a), b], ['*', a, der(b)]], ['^', b, K(2)]];
  case 'fun': return ['*', der(b), DF[A[1]](b)];
  case '^':
   if (!haX(b)) { var q = raz(b); return ['*', ['*', b, q ? ['^', a, K(C.meno(q, 1))] : ['^', a, ['-', b, K(1)]]], der(a)]; }
   if (a[0] === 'cost' && a[1] === 'e') return ['*', der(b), A]; if (!haX(a)) return ['*', ['*', der(b), ['fun', 'log', a]], A];
   return ['*', A, ['+', ['*', der(b), ['fun', 'log', a]], ['/', ['*', b, der(a)], a]]];
 }
}
function deriva(A) { return sem(der(A)); }
var NOMI = { sin: 'sen', cos: 'cos', tan: 'tg', atan: 'arctg', asin: 'arcsen', acos: 'arccos', log: 'log', exp: 'exp', sinh: 'senh', cosh: 'cosh', tanh: 'tgh' };
/* testo di un albero; si rilegge con AnCalc.formula e dà la stessa funzione */
function scriviA(A) {
 function livello(A) { return A[0] === '+' || A[0] === '-' || A[0] === 'neg' ? 1 : A[0] === '*' ? 2 : A[0] === '/' ? 2 : 4; }
 function par(A, l) { var t = w(A); return livello(A) < l ? '(' + t + ')' : t; }
 function w(A) {
  var a = A[1], b = A[2], q;
  switch (A[0]) {
   case 'num': return A[2]; case 'x': return 'x'; case 'cost': return a === 'e' ? 'e' : 'π'; case 'neg': return '−' + par(a, 2);
   case '+': return (a[0] === 'neg' ? w(a) : par(a, 1)) + ' + ' + par(b, 2); case '-': return (a[0] === 'neg' ? w(a) : par(a, 1)) + ' − ' + par(b, 2);
   case '*': if (a[0] === 'num' && (b[0] === 'x' || b[0] === '^' && b[1][0] === 'x' && b[2][0] === 'num')) return w(a) + w(b); if (a[0] === 'num' && b[0] === '*') { var t = w(b); return t[0] === 'x' ? w(a) + t : w(a) + '·' + t; } return (a[0] === '/' ? '(' + w(a) + ')' : par(a, 2)) + '·' + (b[0] === '/' ? '(' + w(b) + ')' : par(b, 2));
   case '/': return par(a, 2) + '/' + (livello(b) < 4 ? '(' + w(b) + ')' : w(b));
   case 'fun': if (a === 'sqrt') return '√' + (b[0] === 'x' ? 'x' : '(' + w(b) + ')'); if (a === 'cbrt') return '∛' + (b[0] === 'x' ? 'x' : '(' + w(b) + ')'); if (a === 'abs') return '|' + w(b) + '|'; if (a === 'exp') return 'e^(' + w(b) + ')'; return NOMI[a] + (b[0] === 'x' ? ' x' : '(' + w(b) + ')');
   case '^': q = raz(b); var base = a[0] === 'x' || a[0] === 'num' || a[0] === 'cost' ? w(a) : '(' + w(a) + ')'; if (q && q.d === 1n && q.n >= 0n) return base + C.apice(Number(q.n)); if (b[0] === 'x') return base + '^x'; return base + '^(' + w(b) + ')';
  }
 }
 return w(A);
}
function alb(s) { var q = C.formula(s); if (q.errore) throw new Error(s + ': ' + q.errore); return q.albero; }
function fun(A) { return C.formula(scriviA(A)).f; }

/* ================= 1 · dalla secante alla tangente ================= */
/* d: derivata esatta (null dove non esiste); punti con nome: che cosa succede lì */
var FUNZ = [
 { id: 'quad', s: 'x²/2', d: function (x) { return x; }, vista: [-3, 4, -2, 5], x0: 1, nota: 'Il rapporto incrementale è x₀ + h/2: tende a x₀ da tutti e due i lati.' },
 { id: 'cub', s: 'x³ − 3x', d: function (x) { return 3 * x * x - 3; }, vista: [-3, 3, -5, 5], x0: 0.5, nota: 'In x₀ = 1 e in x₀ = −1 la tangente è orizzontale. In 0 la tangente attraversa il grafico.' },
 { id: 'sen', s: 'sen x', d: Math.cos, vista: [-4, 4, -2, 2], x0: 0, nota: 'In 0 la tangente è y = x: è lo sviluppo sen x = x + o(x).' },
 { id: 'exp', s: 'e^x', d: Math.exp, vista: [-3, 3, -1, 6], x0: 0, nota: 'La pendenza è uguale all\'altezza: f′ = f.' },
 { id: 'log', s: 'log x', d: function (x) { return x > 0 ? 1 / x : null; }, vista: [-1, 6, -3, 3], x0: 1, nota: 'Definita solo per x > 0.' },
 { id: 'abs', s: '|x|', d: function (x) { return x ? (x > 0 ? 1 : -1) : null; }, vista: [-3, 3, -1, 4], x0: 0, lat: [-1, 1], nota: 'In 0 le secanti da destra hanno pendenza 1 e quelle da sinistra −1: derivate laterali diverse, punto angoloso.' },
 { id: 'cbrt', s: '∛x', d: function (x) { return x ? 1 / (3 * Math.pow(Math.cbrt(x), 2)) : null; }, vista: [-3, 3, -2, 2], x0: 0, lat: [Infinity, Infinity], nota: 'In 0 la pendenza cresce senza limite: tangente verticale, f non è derivabile.' },
 { id: 'rad', s: '√|x|', d: function (x) { return x ? (x > 0 ? 1 : -1) / (2 * Math.sqrt(Math.abs(x))) : null; }, vista: [-3, 3, -1, 2.5], x0: 0, lat: [-Infinity, Infinity], nota: 'In 0 le pendenze vanno a −∞ da sinistra e a +∞ da destra: cuspide.' },
 { id: 'xabs', s: 'x·|x|', d: function (x) { return 2 * Math.abs(x); }, vista: [-3, 3, -4, 4], x0: 0, nota: 'Il valore assoluto non basta a rovinare la derivata: in 0 il rapporto è |h| → 0.' },
 { id: 'xsen', s: 'x·sen(1/x)', in0: 0, d: function (x) { return x ? Math.sin(1 / x) - Math.cos(1 / x) / x : null; }, vista: [-0.5, 0.5, -0.5, 0.5], x0: 0, lat: ['no', 'no'], nota: 'Con f(0) = 0 è continua, ma il rapporto incrementale in 0 è sen(1/h), che oscilla: niente derivata, neanche laterale.' },
 { id: 'x2sen', s: 'x²·sen(1/x)', in0: 0, d: function (x) { return x ? 2 * x * Math.sin(1 / x) - Math.cos(1 / x) : 0; }, vista: [-0.5, 0.5, -0.15, 0.15], x0: 0, nota: 'Con f(0) = 0 il rapporto in 0 è h·sen(1/h) → 0: derivabile, con tangente orizzontale.' }
];
FUNZ.forEach(function (F) { var q = C.formula(F.s).f; F.f = F.in0 === undefined ? q : function (x) { return x === 0 ? F.in0 : q(x); }; });
function trovaF(id) { return FUNZ.filter(function (F) { return F.id === id; })[0]; }
function rapporto(f, x0, k) { return (f(x0 + k) - f(x0)) / k; }
function dirP(v) { return v === 'no' ? 'non esiste' : v === Infinity ? '+∞' : v === -Infinity ? '−∞' : f4(v); }
function retta(m, q) { // y = mx + q con m, q frazioni
 var t = 'y = ', a = C.nullo(m); if (!a) t += (C.uguali(m, 1) ? '' : C.uguali(m, -1) ? '−' : C.testo(m)) + 'x'; if (a) return t + C.testo(q); if (C.nullo(q)) return t; return t + (C.segno(q) > 0 ? ' + ' : ' − ') + C.testo(C.segno(q) > 0 ? q : C.neg(q));
}
function genTan() {
 var a = U.pick([1, 1, 2, -1]), b = U.rnd(-3, 3), c = U.rnd(-3, 3), x0 = U.pick([-2, -1, 1, 2]), cubo = U.rnd(0, 1), F = C.F, y = F(cubo ? a * x0 * x0 * x0 + b * x0 + c : a * x0 * x0 + b * x0 + c), m = F(cubo ? 3 * a * x0 * x0 + b : 2 * a * x0 + b);
 var s = scriviA(sem(['+', ['+', ['*', K(a), ['^', X, K(cubo ? 3 : 2)]], ['*', K(b), X]], K(c)])), q = C.meno(y, C.per(m, x0)), o = U.opzioni(retta(m, q), U.mescola([retta(m, y), retta(m, C.piu(y, C.per(m, x0))), retta(C.neg(m), C.piu(y, C.per(m, x0))), retta(C.piu(m, 1), C.meno(q, x0)), retta(C.meno(m, b || 1), C.meno(y, C.per(C.meno(m, b || 1), x0)))]));
 return { tipo: 'stan', tool: 'stan', s: s, x0: x0, m: C.num(m), y: C.num(y), opz: o.opz, ok: o.ok, testo: 'Retta tangente al grafico di f(x) = ' + s + ' nel punto con x₀ = ' + (x0 < 0 ? '−' + -x0 : x0) + ':', sol: 'f(x₀) = ' + C.testo(y) + ', f′(x₀) = ' + C.testo(m) + ': y = f(x₀) + f′(x₀)(x − x₀), cioè ' + retta(m, q) + '.' };
}
function genPend() {
 var F = U.pick(FUNZ.filter(function (z) { return ['quad', 'cub', 'sen', 'exp', 'abs', 'xabs'].indexOf(z.id) >= 0; })), x0 = U.pick({ quad: [-2, -1, 0, 1, 2, 3], cub: [-1.5, -1, 0, 1, 1.5], sen: [0, Math.PI, Math.PI / 2, -Math.PI / 2], exp: [0, 1], abs: [-2, 1], xabs: [-1, 0, 1] }[F.id]), tondo = function (z) { return Math.abs(z) < 1e-9 ? 0 : z; }, v = tondo(F.d(x0)), o = U.opzioni(f3(v), U.mescola([v + 1, v - 1, -v, v * 2, v / 2, F.f(x0), 0, v + 2]).map(function (z) { return f3(tondo(z)); }));
 return { tipo: 'spen', tool: 'spen', F: F.id, x0: x0, giusto: v, opz: o.opz, ok: o.ok, testo: 'Guarda il grafico: quanto vale (circa) f′ nel punto segnato?', sol: 'f(x) = ' + F.s + ', x₀ = ' + f3(x0) + ': f′(x₀) = ' + f3(v) + ', la pendenza della tangente.' };
}
/* famiglie "è derivabile in 0?" con parametri; tipo di risposta e funzione per il controllo */
var RISP = ['derivabile', 'non derivabile: derivate laterali finite ma diverse', 'non derivabile: rapporto incrementale infinito', 'non derivabile: il rapporto incrementale oscilla'];
function genDerivabile() {
 var a = U.rnd(1, 4), k = U.rnd(0, 9), c = a === 1 ? '' : a + '·', z = [
  [c + '|x|', function (x) { return a * Math.abs(x); }, 1, 'il rapporto è ' + a + ' da destra e −' + a + ' da sinistra.'], [c + 'x·|x|', function (x) { return a * x * Math.abs(x); }, 0, 'il rapporto è ' + c + '|h| → 0.'], [c + '∛x', function (x) { return a * Math.cbrt(x); }, 2, 'il rapporto ' + c + '∛h/h tende a +∞.'],
  [c + 'x·sen(1/x), f(0) = 0', function (x) { return x ? a * x * Math.sin(1 / x) : 0; }, 3, 'il rapporto è ' + c + 'sen(1/h).'], [c + 'x²·cos(1/x), f(0) = 0', function (x) { return x ? a * x * x * Math.cos(1 / x) : 0; }, 0, 'il rapporto è ' + c + 'h·cos(1/h) → 0.'], ['|sen(' + (a === 1 ? '' : a) + 'x)|', function (x) { return Math.abs(Math.sin(a * x)); }, 1, 'vicino a 0 si comporta come ' + c + '|x|.'],
  ['sen(' + (a === 1 ? '' : a) + 'x)·|x|', function (x) { return Math.sin(a * x) * Math.abs(x); }, 0, 'il rapporto è sen(' + (a === 1 ? '' : a) + 'h)·|h|/h → 0.'], [c + '√|x|', function (x) { return a * Math.sqrt(Math.abs(x)); }, 2, 'il rapporto va a +∞ da destra e a −∞ da sinistra.'], [c + 'x·cos(1/x), f(0) = 0', function (x) { return x ? a * x * Math.cos(1 / x) : 0; }, 3, 'il rapporto è ' + c + 'cos(1/h).'], ['e^(' + (a === 1 ? '' : a) + '|x|)', function (x) { return Math.exp(a * Math.abs(x)); }, 1, 'e^y = 1 + y + o(y) con y = ' + c + '|h|: rapporto → ' + a + ' da destra e −' + a + ' da sinistra.']][k], o = U.opzioni(RISP[z[2]], RISP);
 return { tipo: 'sesi', tool: 'sesi', f: z[1], s: z[0], cl: z[2], opz: o.opz, ok: o.ok, testo: 'f(x) = ' + z[0] + '. In x₀ = 0 la funzione è:', sol: 'Rapporto incrementale (f(h) − f(0))/h: ' + z[3] };
}

/* ================= 2 · o piccolo ================= */
var POT = [ // e0, einf: esponente k della parte principale c·x^k in 0 e a +∞ (null = nessuna potenza)
 { s: 'x³ + 2x²', e0: 2, einf: 3 }, { s: 'x² + x⁷', e0: 2, einf: 7 }, { s: 'x − 5x⁴', e0: 1, einf: 4 }, { s: 'sen x', e0: 1 }, { s: '1 − cos x', e0: 2 }, { s: 'x − sen x', e0: 3, einf: 1 }, { s: 'x·(1 − cos x)', e0: 3 }, { s: '√x', e0: 0.5, einf: 0.5, solo: true }, { s: '1/x', e0: -1, einf: -1 }, { s: 'x/(1 + x²)', e0: 1, einf: -1 }, { s: 'x²·sen(1/x)', einf: 1, nota0: '|x²·sen(1/x)| ≤ x²: è o(x^k) per ogni k < 2, ma per k = 2 il rapporto sen(1/x) oscilla.' }, { s: 'log(1 + x)', e0: 1, notai: 'Il logaritmo cresce meno di ogni potenza: è o(x^k) per ogni k > 0, ma non o(1).', solo: true }
];
POT.forEach(function (P) { P.f = C.formula(P.s).f; });
function xk(k) { return k === 0 ? '1' : k === 1 ? 'x' : 'x' + (Math.floor(k) === k && k > 0 ? C.apice(k) : '^(' + String(k).replace('.', ',').replace('-', '−') + ')'); }
function oo(k) { return 'o(' + xk(k) + ')'; }
/* termini di una somma: esponente del miglior o(x^e) garantito; {t, e} */
function termineO() {
 var a = U.rnd(1, 4), b = U.rnd(1, 4), k = U.rnd(0, 4); if (k === 0) return { t: oo(a), e: a, d: [['f', a]] }; if (k === 1) return { t: xk(b) + '·' + oo(a), e: a + b }; if (k === 2) { b = U.rnd(2, 3); a = U.rnd(1, 2); return { t: '(' + oo(a) + ')' + C.apice(b), e: a * b }; } if (k === 3) return { t: oo(a) + '·' + oo(b), e: a + b }; b = U.rnd(2, 5); return { t: b + '·' + oo(a), e: a };
}
function genSommaO(inf) {
 var n = U.rnd(2, 3), T = [], i, t; for (i = 0; i < n; i++) { do { t = termineO(); } while (T.some(function (z) { return z.t === t.t; })); T.push(t); }
 var e = T.map(function (z) { return z.e; }), m = inf ? Math.max.apply(null, e) : Math.min.apply(null, e), al = inf ? Math.min.apply(null, e) : Math.max.apply(null, e), s = T.map(function (z, i) { return i ? (U.rnd(0, 1) ? ' + ' : ' − ') + z.t : z.t; }).join(''), o = U.opzioni(oo(m), U.mescola([al, m + (inf ? -1 : 1), m + (inf ? -2 : 2), e.reduce(function (a, b) { return a + b; }), m + (inf ? 1 : -1)].filter(function (z) { return z > 0; }).map(oo)));
 return { tipo: inf ? 'oinf' : 'osom', tool: inf ? 'oinf' : 'osom', T: T, giusto: m, inf: !!inf, opz: o.opz, ok: o.ok, testo: 'Per x → ' + (inf ? '+∞' : '0') + ', qual è l\'informazione più precisa sempre vera su ' + s + '?', sol: T.map(function (z) { return z.t + ' = ' + oo(z.e); }).join('; ') + '. ' + (inf ? 'Per x → +∞ comanda l\'esponente più grande' : 'Per x → 0 comanda l\'esponente più piccolo') + ': ' + oo(m) + '. Un resto ancora più preciso in generale è falso, uno meno preciso butta via informazione.' };
}
function genChi() {
 var inf = U.rnd(0, 2) === 0, k = U.rnd(1, 4), buone = [], altre = [], F = [];
 for (var a = 1; a <= 6; a++) for (var b = a + 1; b <= 7; b++) F.push([(U.rnd(0, 1) ? xk(b) + ' + ' + xk(a) : xk(a) + ' − ' + xk(b)), a, b]);
 F = F.concat(inf ? [['√x', 0.5, 0.5], ['x·log x', 1.01, 1.01]] : [['x·sen x', 2, 2], ['1 − cos x', 2, 2], ['x − sen x', 3, 3], ['x²·log(1 + x)', 3, 3], ['tg x', 1, 1], ['x·(1 − cos x)', 3, 3]]);
 F.forEach(function (z) { ((inf ? z[2] < k : z[1] > k) ? buone : altre).push(z[0]); }); if (!buone.length) return { opz: [] }; var g0 = U.pick(buone), o = U.opzioni(g0, U.mescola(altre));
 return { tipo: 'ochi', tool: 'ochi', k: k, inf: inf, opz: o.opz, ok: o.ok, testo: 'Per x → ' + (inf ? '+∞' : '0') + ', quale di queste funzioni è ' + oo(k) + '?', sol: 'Si divide per ' + xk(k) + ' e si guarda se il rapporto tende a 0. Per x → ' + (inf ? '+∞ conta il termine di grado più alto, che deve essere minore di ' : '0 conta il termine di grado più basso, che deve essere maggiore di ') + k + '.' };
}

/* ================= 3 · palestra delle derivate ================= */
function pol(a, n, b) { return ['+', ['*', K(a), n === 1 ? X : ['^', X, K(n)]], K(b)]; }
function base() { return U.pick([['^', X, K(U.rnd(2, 4))], ['fun', 'sin', X], ['fun', 'cos', X], ['^', ['cost', 'e'], X], ['fun', 'log', X], ['fun', 'atan', X], ['fun', 'sqrt', X]]); }
function dentro_() { return U.pick([sem(['*', K(U.rnd(2, 5)), X]), sem(pol(1, 2, U.rnd(1, 4))), sem(['+', ['^', X, K(U.rnd(2, 3))], X]), ['fun', 'sin', X], ['fun', 'cos', X]]); }
function numerico(A, x) { return fun(A)(x); }
var PROVE = [0.31, 0.47, 0.72, 0.9];
function uguali_(a, b) { var n = 0; for (var i = 0; i < PROVE.length; i++) { var u = numerico(a, PROVE[i]), v = numerico(b, PROVE[i]); if (u !== u || v !== v) continue; n++; if (Math.abs(u - v) > 1e-9 * Math.max(1, Math.abs(u))) return false; } return n > 0; }
function scelteD(A, G, sbagli, tipo, sol) {
 var buoni = []; sbagli.forEach(function (S) { S = sem(S); if (!uguali_(S, G) && !buoni.some(function (z) { return uguali_(z, S); }) && PROVE.some(function (x) { return isFinite(numerico(S, x)); })) buoni.push(S); });
 var o = U.opzioni(scriviA(G), buoni.map(scriviA)); return { tipo: tipo, tool: tipo, s: scriviA(A), opz: o.opz, ok: o.ok, testo: 'Derivata di f(x) = ' + scriviA(A) + ':', sol: sol + ' f′(x) = ' + scriviA(G) + '.' };
}
function genReg() { // prodotto e quoziente
 var a, b; do { a = base(); b = base(); } while (scriviA(a) === scriviA(b) || a[0] === b[0] && a[0] === '^' && a[1][0] === 'x' && b[1][0] === 'x'); var da = der(a), db = der(b), A;
 if (U.rnd(0, 1)) { A = ['*', a, b]; return scelteD(A, deriva(A), [['*', da, b], ['*', da, db], ['-', ['*', da, b], ['*', a, db]], ['+', da, db]], 'greg', '(f·g)′ = f′·g + f·g′.'); }
 A = ['/', a, b]; return scelteD(A, deriva(A), [['/', da, db], ['/', ['-', ['*', a, db], ['*', da, b]], pot2(b)], ['/', ['+', ['*', da, b], ['*', a, db]], pot2(b)], ['/', ['-', ['*', da, b], ['*', a, db]], b]], 'greg', '(f/g)′ = (f′·g − f·g′)/g².');
}
function genComp() {
 var u = dentro_(), F = U.pick(['sin', 'cos', 'exp', 'log', 'atan', 'sqrt', 'pot']); if ((F === 'log' || F === 'sqrt') && u[0] === 'fun') return { opz: [] }; var n = U.rnd(3, 6), A = F === 'pot' ? ['^', u, K(n)] : F === 'exp' ? ['^', ['cost', 'e'], u] : ['fun', F, u], fuori = function (z) { return F === 'pot' ? ['*', K(n), sem(['^', z, K(n - 1)])] : F === 'exp' ? ['^', ['cost', 'e'], z] : DF[F](z); }, du = der(u);
 return scelteD(A, deriva(A), [fuori(u), fuori(sem(du)), ['neg', ['*', du, fuori(u)]], ['*', u, fuori(u)], ['*', du, fuori(X)]], 'gcom', 'Derivata della funzione esterna calcolata nell\'interna u = ' + scriviA(u) + ', per u′ = ' + scriviA(sem(du)) + '.');
}
function genFg() {
 var f = U.pick([X, X, ['+', K(1), ['fun', 'sin', X]], ['+', K(1), ['^', X, K(2)]], ['fun', 'cos', X], sem(['*', K(U.rnd(2, 4)), X])]), e = U.pick([X, ['fun', 'sin', X], ['^', X, K(2)], ['/', K(1), X], ['fun', 'cos', X], ['fun', 'sqrt', X], sem(['*', K(U.rnd(2, 3)), X])]), A = ['^', f, e], L = ['fun', 'log', f], de = der(e), df = der(f);
 return scelteD(A, deriva(A), [['*', ['*', e, ['^', f, ['-', e, K(1)]]], df], ['*', A, ['*', de, L]], ['*', A, ['+', ['*', de, L], ['*', e, df]]], ['*', A, ['+', L, ['/', df, f]]], ['*', A, ['/', ['*', de, df], f]]], 'gfg', 'f^g = e^(g·log f): si moltiplica per la derivata di ' + scriviA(e) + '·' + scriviA(L) + '.');
}
/* limiti con De L'Hôpital: [testo, funzione, punto, valore scritto, distrattori, spiegazione] */
function genHop() {
 var a = U.rnd(2, 5), b = U.rnd(2, 6), c = U.rnd(1, 4), q = function (n, d) { return C.testo(C.F(n, d)); }, ax = function (k) { return (k === 1 ? '' : k) + 'x'; };
 var z = [
  ['(' + a + ' + sen(' + ax(b) + '))/x', '0+', '+∞', [String(b), '0', q(b, a)], 'Il numeratore tende a ' + a + ', non a 0: niente forma indeterminata, De L\'Hôpital (che darebbe ' + b + ') non si può usare.'],
  ['(cos(' + ax(a) + '))/x', '0', 'non esiste', ['0', '+∞', String(-a).replace('-', '−')], 'Il numeratore tende a 1: +∞ da destra, −∞ da sinistra. De L\'Hôpital non si può usare.'],
  ['(' + ax(a) + ' + sen x)/(' + ax(b) + ' − cos x)', '+inf', q(a, b), ['non esiste', '1', '+∞', '0'], 'Si raccoglie x: sen x/x e cos x/x vanno a 0. Il rapporto delle derivate non ha limite, ma questo non dice niente sul limite di partenza.'],
  ['(e^(' + ax(a) + ') − 1 − ' + ax(a) + ')/x²', '0', q(a * a, 2), [String(a), '0', String(a * a), q(a, 2)], 'Forma 0/0: due volte De L\'Hôpital, ' + a * a + '·e^(' + ax(a) + ')/2 → ' + q(a * a, 2) + '.'],
  ['(log x)/(x^' + a + ' − 1)', '1', q(1, a), ['1', '0', String(a)], 'Forma 0/0: (1/x)/(' + a + (a === 2 ? 'x' : 'x' + C.apice(a - 1)) + ') → 1/' + a + '.'],
  ['x·(π/2 − arctg(x/' + a + '))', '+inf', String(a), ['0', '1', q(1, a), '+∞'], 'Si scrive (π/2 − arctg(x/' + a + '))/(1/x), forma 0/0: le derivate danno ' + a + 'x²/(' + a * a + ' + x²) → ' + a + '.'],
  ['(x − sen x)/(' + (c === 1 ? '' : c) + 'x³)', '0', q(1, 6 * c), ['0', q(1, 3 * c), q(1, 2 * c), q(1, c)], 'Forma 0/0 da iterare: (1 − cos x)/(' + 3 * c + 'x²), sen x/(' + 6 * c + 'x) → 1/' + 6 * c + '.'],
  ['(log x)²/x^(1/' + a + ')', '+inf', '0', ['+∞', '1', String(2 * a)], 'Forma ∞/∞: ogni De L\'Hôpital abbassa la potenza del logaritmo. Le potenze battono i logaritmi.'],
  ['(arctg(' + ax(a) + ') − ' + ax(a) + ')/x³', '0', q(-a * a * a, 3), ['0', q(-a, 3), q(a * a * a, 3), String(-a).replace('-', '−')], 'Forma 0/0: la derivata sopra è ' + a + '/(1 + ' + a * a + 'x²) − ' + a + ' = −' + a * a * a + 'x²/(1 + ' + a * a + 'x²), sotto 3x².']][U.rnd(0, 8)], o = U.opzioni(z[2], z[3]);
 return { tipo: 'ghop', tool: 'ghop', s: z[0], p: z[1], opz: o.opz, ok: o.ok, testo: 'Calcola il limite per ' + { '0': 'x → 0', '0+': 'x → 0⁺', '1': 'x → 1', '+inf': 'x → +∞' }[z[1]] + ' di ' + z[0] + '. Prima controlla le ipotesi di De L\'Hôpital.', sol: z[4] };
}
/* confronto tra la derivata scritta dallo studente e quella calcolata */
function controlla(sf, sd) {
 var q = C.formula(sf), p = C.formula(sd); if (q.errore) return { errore: 'f(x): ' + q.errore }; if (p.errore) return { errore: 'f′(x): ' + p.errore }; var D = deriva(q.albero), d = fun(D), n = 0, ko = null;
 for (var x = -4.03; x < 5; x += 0.217) { var a = d(x), b = p.f(x); if (!isFinite(q.f(x)) || !isFinite(a)) continue; n++; if (!(Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a)))) { ko = x; break; } }
 if (!n) return { errore: 'f non è definita (o non è derivabile) nei punti provati, tra −4 e 5.' }; return { ok: ko === null, x: ko, vero: ko === null ? null : d(ko), tuo: ko === null ? null : p.f(ko), D: scriviA(D), f: q.f, d: d };
}

/* ================= interfaccia ================= */
function azzera(st, e) { st.ex = e; st.esito = null; st.scelta = undefined; st.ultimaRisposta = ''; }
function buona(gen) { for (var i = 0; i < 80; i++) { var e = gen(); if (e.opz.length === 4) return e; } return e; }
function tabella(testa, righe) { return '<table style="width:100%;font-size:14px;border-collapse:collapse;margin-top:8px"><tr style="color:var(--mu);text-align:left">' + testa.map(function (t) { return '<th>' + U.esc(t) + '</th>'; }).join('') + '</tr>' + righe.map(function (r) { return '<tr>' + r.map(function (t) { return '<td>' + U.esc(t) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
function cursLog(et, min, max, val, onch) { var lo = Math.log10(min), hi = Math.log10(max), out = h('output', {}), r = h('input', { type: 'range', min: lo, max: hi, step: 'any', value: Math.log10(val), 'aria-label': et }); function m() { out.textContent = f3(Math.pow(10, +r.value)); } r.oninput = function () { m(); onch(Math.pow(10, +r.value)); }; m(); var n = h('div', { class: 'riga' }, [h('label', { text: et }), r, out]); n.set = function (v) { r.value = Math.log10(v); m(); }; return n; }
function nota(G, t) { G.ctx.fillStyle = 'rgba(255,255,255,0.7)'; G.ctx.font = '14px system-ui,sans-serif'; G.ctx.fillText(t, 16, 26); }

function toolTangente(el, opts) {
 var st = U.nuovoStato(); st.F = FUNZ[0]; st.x0 = 1; st.h = 1.5; st.s = 1;
 var sel = U.selettore(FUNZ.map(function (F) { return [F.id, F.s + (F.in0 !== undefined ? ', f(0) = 0' : '')]; }), 'quad', function (v) { st.ex = null; metti(trovaF(v)); });
 var cx = U.cursore('punto x₀', -3, 3, 0.05, 1, '', function (v) { st.x0 = v; upd(); }), ch = cursLog('distanza |h|', 0.001, 3, 1.5, function (v) { st.h = v; upd(); }), lato = U.selettore([['1', 'da destra (h > 0)'], ['-1', 'da sinistra (h < 0)']], '1', function (v) { st.s = +v; upd(); }); lato.setAttribute('aria-label', 'da che parte si avvicina Q');
 var bz = h('button', { class: 'eb', text: 'Ingrandisci sul punto', onclick: function () { var r = Math.max(st.h * 2, 0.004); G.setBase([st.x0 - r, st.x0 + r, st.F.f(st.x0) - r * 0.7, st.F.f(st.x0) + r * 0.7]); G.aggiorna(); } });
 function metti(F) { st.F = F; st.x0 = F.x0; cx.set(F.x0); sel.value = F.id; st.h = (F.vista[1] - F.vista[0]) / 5; ch.set(st.h); G.setBase(F.vista); upd(); }
 var G = R.crea({ vista: FUNZ[0].vista, titolo: 'grafico della funzione con secante e tangente', disegna: function (G) {
  var e = st.ex, cop = !!(e && !st.esito), F = st.F; if (e && e.tipo !== 'spen') { if (cop) { nota(G, 'Il grafico compare dopo la risposta'); return; } var f = e.f || C.formula(e.s).f; G.funzione(f, { col: COL.f }); if (e.tipo === 'stan') { G.funzione(function (x) { return e.y + e.m * (x - e.x0); }, { col: COL.ok }); G.punto(e.x0, e.y, { col: COL.x0 }); } return; }
  var y0 = F.f(st.x0), d = F.d(st.x0); G.funzione(F.f, { col: COL.f, et: 'f' }); if (!isFinite(y0)) return; if (cop) { G.punto(st.x0, y0, { col: COL.x0, et: 'x₀' }); return; }
  if (d !== null) G.funzione(function (x) { return y0 + d * (x - st.x0); }, { col: COL.ok, larg: 2, et: 'tangente' }); else if (F.lat && Math.abs(F.lat[1]) === Infinity) G.vert(st.x0, { col: COL.ok, tratt: false });
  if (!e) { var x1 = st.x0 + st.s * st.h, y1 = F.f(x1); if (isFinite(y1)) { var m = (y1 - y0) / (x1 - st.x0); G.funzione(function (x) { return y0 + m * (x - st.x0); }, { col: COL.g, larg: 1.8, et: 'secante' }); G.segmento(st.x0, y0, x1, y0, { col: COL.g, larg: 1, tratt: true }); G.segmento(x1, y0, x1, y1, { col: COL.g, larg: 1, tratt: true }); G.punto(x1, y1, { col: COL.g, et: 'Q' }); } } G.punto(st.x0, y0, { col: COL.x0, et: 'P' });
 } });
 var UI = U.struttura(el, 'Dalla secante alla tangente', [h('div', { class: 'riga' }, [h('label', { text: 'funzione' }), sel]), cx, ch, h('div', { class: 'riga' }, [lato, bz]), G.nodo, h('div', { class: 'nt', html: 'Rimpicciolisci h: Q si avvicina a P e la secante gira. <span class="leg" style="background:' + COL.g + '"></span>secante PQ · <span class="leg" style="background:' + COL.ok + '"></span>tangente. Ingrandendo su un punto in cui f è derivabile, il grafico diventa una retta.' })],
  [['spen', 'Quanto vale f′ qui?'], ['stan', 'Equazione della tangente'], ['sesi', 'È derivabile in 0?']], nuova, 'Il rapporto incrementale');
 var esito = U.esitoFn('b5', st, opts);
 function upd() {
  var F = st.F, e = st.ex, cop = !!(e && !st.esito), y0 = F.f(st.x0), d = F.d(st.x0), k = st.s * st.h; G.aggiorna(); cx.style.display = ch.style.display = e ? 'none' : ''; lato.parentNode.style.display = e ? 'none' : '';
  if (e && e.tipo !== 'spen') { UI.kv.innerHTML = U.kvHtml([['f(x)', e.s]]); UI.extra.innerHTML = tabella(['h', 'rapporto con +h', 'rapporto con −h'], [0.1, 0.01, 0.001].map(function (t) { var f = e.f || C.formula(e.s).f, x0 = e.x0 || 0; return [f3(t), f4(rapporto(f, x0, t)), f4(rapporto(f, x0, -t))]; })); }
  else if (!isFinite(y0)) { UI.kv.innerHTML = U.kvHtml([['f(x)', F.s], ['in x₀ = ' + f3(st.x0), 'f non è definita']]); UI.extra.innerHTML = ''; }
  else {
   var righe = [['f(x)', F.s], ['P', '(' + f3(st.x0) + '; ' + f3(y0) + ')']]; if (!e) righe.push(['pendenza della secante', 'con h = ' + f3(k) + ': ' + f4(rapporto(F.f, st.x0, k))]); righe.push(['f′(x₀)', d === null ? (F.lat ? 'non esiste: da sinistra ' + dirP(F.lat[0]) + ', da destra ' + dirP(F.lat[1]) : 'non esiste') : f4(d)]); if (d !== null && !e) righe.push(['errore della tangente', 'f(x₀ + h) − [f(x₀) + f′(x₀)h] = ' + f3(F.f(st.x0 + k) - y0 - d * k) + ', diviso h: ' + f3((F.f(st.x0 + k) - y0 - d * k) / k)]);
   UI.kv.innerHTML = U.kvHtml(righe); UI.extra.innerHTML = tabella(['h', 'rapporto con +h', 'rapporto con −h'], [1, 0.1, 0.01, 0.001, 1e-4].map(function (t) { var a = rapporto(F.f, st.x0, t), b = rapporto(F.f, st.x0, -t); return [f3(t), isFinite(a) ? f4(a) : '—', isFinite(b) ? f4(b) : '—']; })) + '<div class="nt">' + U.esc(F.nota) + (d !== null ? ' L\'errore diviso h va a 0: è la differenziabilità, f(x₀ + h) = f(x₀) + f′(x₀)h + o(h).' : '') + '</div>';
  }
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; metti(st.F); });
 }
 function nuova(tp) {
  var e = buona(tp === 'spen' ? genPend : tp === 'stan' ? genTan : genDerivabile); azzera(st, e); if (tp === 'spen') { metti(trovaF(e.F)); st.x0 = e.x0; } else G.setBase(tp === 'stan' ? [e.x0 - 3, e.x0 + 3, e.y - 6, e.y + 6] : [-1, 1, e.f(0) - 1.2, e.f(0) + 1.2]); upd();
 }
 metti(FUNZ[0]);
}

function toolO(el, opts) {
 var st = U.nuovoStato(); st.P = POT[0]; st.k = 1; st.inf = false;
 var sel = U.selettore(POT.map(function (P, i) { return [i, P.s]; }), 0, function (v) { st.ex = null; st.P = POT[+v]; vista(); upd(); }), sp = U.selettore([['0', 'x → 0'], ['inf', 'x → +∞']], '0', function (v) { st.ex = null; st.inf = v === 'inf'; vista(); upd(); }), ck = U.cursore('k', -2, 8, 0.5, 1, '', function (v) { st.k = v; upd(); });
 function rap(x) { if (st.k !== Math.floor(st.k) && x < 0) return NaN; return x === 0 ? NaN : st.P.f(x) / Math.pow(x, st.k); }
 function vista() { G.setBase(st.inf ? [0, 40, -2, 3] : [-1, 1, -2, 3]); }
 var G = R.crea({ vista: [-1, 1, -2, 3], classe: 'medio', titolo: 'grafico del rapporto tra f e x alla k', disegna: function (G) { if (st.ex && !st.esito) { nota(G, 'Rispondi, poi riprova con il cursore k'); return; } G.funzione(rap, { col: COL.f }); G.oriz(0, { col: COL.ok, et: '0' }); } });
 /* true/false: f = o(x^k)? */
 function vero() { var P = st.P, e = st.inf ? P.einf : P.e0; if (P.s === 'x²·sen(1/x)' && !st.inf) return st.k < 2; if (P.s === 'log(1 + x)' && st.inf) return st.k > 0; if (e === undefined) return st.k > ({ 'x·(1 − cos x)': 1 }[P.s] || 0); return st.inf ? st.k > e : st.k < e; }
 var UI = U.struttura(el, 'Algebra degli o piccolo', [h('div', { class: 'riga' }, [h('label', { text: 'f(x) =' }), sel, sp]), ck, G.nodo, h('div', { class: 'nt', text: 'Il grafico è il rapporto f(x)/x^k. f = o(x^k) vuol dire che questa curva va a 0. Cambia k e poi cambia il punto: quello che è vero in 0 si rovescia all\'infinito.' })],
  [['osom', 'Somme e prodotti, x → 0'], ['oinf', 'Le stesse per x → +∞'], ['ochi', 'Chi è o piccolo?']], nuova, 'Che cosa succede');
 var esito = U.esitoFn('b5', st, opts);
 function upd() {
  var P = st.P, cop = !!(st.ex && !st.esito), v = vero(), e = st.inf ? P.einf : P.e0, xs = st.inf ? [10, 100, 1000, 1e4] : [0.1, 0.01, 0.001, 1e-4]; G.aggiorna();
  UI.kv.innerHTML = U.kvHtml([['f(x)', P.s], ['confronto', xk(st.k) + ' per x → ' + (st.inf ? '+∞' : '0')], ['f = ' + oo(st.k) + '?', v ? 'sì, il rapporto tende a 0' : 'no'], ['regola', e !== undefined ? 'f si comporta come una costante per ' + xk(e) + ': è o(x^k) per ogni k ' + (st.inf ? '> ' : '< ') + String(e).replace('.', ',').replace('-', '−') : (st.inf ? P.notai || 'f è limitata oppure oscilla: qui conta solo che il rapporto vada a 0.' : P.nota0 || '')]]);
  UI.extra.innerHTML = '<div class="fbk ' + (v ? 'si' : 'no') + '">' + (v ? '✅ ' : '❌ ') + U.esc(P.s + (v ? ' = ' : ' non è ') + oo(st.k)) + '</div>' + tabella(['x', 'f(x)', 'f(x)/x^k'], xs.map(function (x) { return [f3(x), f3(P.f(x)), f3(P.f(x) / Math.pow(x, st.k))]; }));
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, st.ex, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { st.ex = null; upd(); });
 }
 function nuova(tp) { azzera(st, buona(tp === 'osom' ? function () { return genSommaO(false); } : tp === 'oinf' ? function () { return genSommaO(true); } : genChi)); upd(); }
 upd();
}

function toolPalestra(el, opts) {
 var st = U.nuovoStato(); st.r = null;
 var fi = h('input', { type: 'text', value: 'x²·e^x', style: 'width:100%;max-width:280px', 'aria-label': 'funzione' }), di = h('input', { type: 'text', value: '2x·e^x', style: 'width:100%;max-width:280px', 'aria-label': 'la tua derivata' }), er = h('div', { class: 'err' });
 function prova() { var r = controlla(fi.value, di.value); if (r.errore) { er.textContent = r.errore; return; } er.textContent = ''; st.ex = null; r.s = fi.value; r.mia = di.value; st.r = r; G.setBase([-3, 3, -5, 5]); upd(); }
 fi.onkeydown = di.onkeydown = function (ev) { if (ev.key === 'Enter') prova(); };
 var G = R.crea({ vista: [-3, 3, -5, 5], classe: 'medio', titolo: 'grafico della funzione e della derivata', disegna: function (G) { var e = st.ex; if (e && !st.esito) { nota(G, 'Il grafico compare dopo la risposta'); return; } if (e && e.tipo === 'ghop') { G.funzione(C.formula(e.s).f, { col: COL.f }); return; } var f = e ? C.formula(e.s).f : st.r && st.r.f, d = e ? C.formula(e.opz[e.ok]).f : st.r && st.r.d; if (!f) return; G.funzione(f, { col: COL.f, et: 'f' }); G.funzione(d, { col: COL.g, et: 'f′' }); } });
 var UI = U.struttura(el, 'Palestra delle derivate', [h('div', { class: 'nt', style: 'margin-bottom:6px', text: 'Controlla una tua derivata: scrivi f e la f′ che hai trovato, in qualunque forma.' }), h('div', { 'data-grezzo': '' }, [h('div', { class: 'riga' }, [h('label', { text: 'f(x) =' }), fi]), h('div', { class: 'riga' }, [h('label', { text: 'la tua f′(x) =' }), di]), h('button', { class: 'eb prim', text: 'Controlla', onclick: prova }), er]), G.nodo, h('div', { class: 'nt', html: '<span class="leg" style="background:' + COL.f + '"></span>f · <span class="leg" style="background:' + COL.g + '"></span>f′. Dove f cresce, f′ è positiva; dove f ha tangente orizzontale, f′ si annulla.' })],
  [['greg', 'Prodotto e quoziente'], ['gcom', 'Funzioni composte'], ['gfg', 'Forme f^g'], ['ghop', 'De L\'Hôpital']], nuova, 'Controllo');
 var esito = U.esitoFn('b5', st, opts);
 function upd() {
  var e = st.ex, r = st.r, cop = !!(e && !st.esito); G.aggiorna(); UI.extra.innerHTML = '';
  if (e) UI.kv.innerHTML = U.kvHtml(e.tipo === 'ghop' ? [['f(x)', e.s], ['limite', e.opz[e.ok]]] : [['f(x)', e.s], ['f′(x)', e.opz[e.ok]]]);
  else if (r) { UI.kv.innerHTML = U.kvHtml([['f(x)', r.s], ['la tua f′', r.mia], ['f′ calcolata', r.D]]); UI.extra.appendChild(h('div', { class: 'fbk ' + (r.ok ? 'si' : 'no'), text: r.ok ? '✅ La tua derivata è giusta' : '❌ Non coincide: per x = ' + f3(r.x) + ' la tua vale ' + (isFinite(r.tuo) ? f4(r.tuo) : 'un valore non definito') + ', la derivata vale ' + f4(r.vero) })); UI.extra.appendChild(h('div', { class: 'nt', text: 'Il confronto è numerico, in molti punti tra −4 e 5: due scritture diverse della stessa derivata vanno bene tutte e due.' })); }
  UI.dati.classList.toggle('veil', cop); U.pannelloDomanda(UI.qbox, st, e, esito, upd); U.piedeDomanda(UI.qbox, st, nuova, function () { prova(); });
 }
 function nuova(tp) { var e = buona({ greg: genReg, gcom: genComp, gfg: genFg, ghop: genHop }[tp]); azzera(st, e); G.setBase(e.p === '+inf' ? [0, 60, -2, 8] : tp === 'gfg' || / log x|√x|^log/.test(e.s) ? [-0.5, 4, -4, 6] : [-3, 3, -5, 5]); upd(); }
 prova();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'tangente', title: 'Dalla secante alla tangente', units: ['l31-1', 'l31-2', 'l31-3'] },
 { id: 'opiccolo', title: 'Algebra degli o piccolo', units: ['l28-1', 'l28-2', 'l29-1', 'l29-2'] },
 { id: 'palestra', title: 'Palestra delle derivate', units: ['l32-1', 'l32-2', 'l32-3', 'l33-1', 'l34-2', 'l34-3'] },
 { id: 'spen', title: 'Leggere la derivata dal grafico', units: ['l31-1'], nascosto: true }, { id: 'stan', title: 'Equazione della tangente', units: ['l31-2'], nascosto: true }, { id: 'sesi', title: 'Derivabile in un punto?', units: ['l31-1'], nascosto: true },
 { id: 'osom', title: 'Somme e prodotti di o piccolo', units: ['l28-2'], nascosto: true }, { id: 'oinf', title: 'O piccolo all\'infinito', units: ['l28-2'], nascosto: true }, { id: 'ochi', title: 'Riconoscere un o piccolo', units: ['l28-1'], nascosto: true },
 { id: 'greg', title: 'Derivate di prodotti e quozienti', units: ['l32-1'], nascosto: true }, { id: 'gcom', title: 'Derivate di funzioni composte', units: ['l32-2'], nascosto: true }, { id: 'gfg', title: 'Derivate di f^g', units: ['l33-1'], nascosto: true }, { id: 'ghop', title: 'De L\'Hôpital', units: ['l34-2'], nascosto: true }
];
var FN = { tangente: toolTangente, opiccolo: toolO, palestra: toolPalestra };
g.AtlasAnB5 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var fn = FN[opts.tool]; if (fn) { var a = h('div', {}); el.appendChild(a); fn(a, opts); return; } Object.keys(FN).forEach(function (k, i) { var d = h('div', { style: i ? 'margin-top:16px' : '' }); el.appendChild(d); FN[k](d, opts); }); },
 _core: { deriva: deriva, scriviA: scriviA, sem: sem, FUNZ: FUNZ, POT: POT, RISP: RISP, rapporto: rapporto, genTan: genTan, genPend: genPend, genDerivabile: genDerivabile, genSommaO: genSommaO, genChi: genChi, genReg: genReg, genComp: genComp, genFg: genFg, genHop: genHop, controlla: controlla, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasAnB5;
})(typeof window !== 'undefined' ? window : globalThis);
