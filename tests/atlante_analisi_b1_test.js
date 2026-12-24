/* Test dei laboratori del Blocco 1 di Analisi: domino, quantificatori, insiemi, binomiali, sup e inf ricontrollati per elenco dei casi. */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js'); global.AnCalc = require('../materie/analisi/core/calc.js'); global.AnGraf = require('../materie/analisi/core/grafico.js');
var A = require('../materie/analisi/b1/atlante.js'), K = A._core, C = AnCalc, ok = 0, ko = 0, bene = true, info = '', abs = Math.abs, pow = Math.pow, INF = Infinity;
function t(n, c, x) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && x !== '' ? '  [' + x + ']' : '')); }
function no(s) { if (bene) { bene = false; info = s; } }
function chiudi(n) { t(n, bene, info); bene = true; info = ''; }
function nat(n, da) { var L = []; for (var i = da || 0; i <= n; i++) L.push(i); return L; }
function domande(gen, n, cb) { var k = 0; for (var i = 0; i < n; i++) { var e = K[gen](); if (e.opz.length < 4) continue; k++; if (e.opz.some(function (o, j) { return e.opz.indexOf(o) !== j; })) no('opzioni ripetute'); cb(e, e.opz[e.ok]); } if (k < n / 2) no('poche domande: ' + k); chiudi(gen + ': ' + k + ' domande'); }
function num(s) { return s === '+∞' ? INF : s === '−∞' ? -INF : C.numero(s); }

/* ---------- domino ---------- */
K.DOM.forEach(function (D) { nat(25).forEach(function (n) { if (D.S(n) && D.P(n) && !D.P(n + 1)) no(D.s + ': il passo sbaglia in ' + n); }); nat(14).forEach(function (b) { var L = K.cadute(D, b, 14); if (!D.P(b) !== !L.length) no(D.s); if (!L.every(D.P)) no(D.s + ': cade una tessera falsa'); }); });
chiudi('quando il passo funziona P(n) implica P(n + 1), e cadono solo tessere vere');
t('n² + n + 41: primo fino a 39, non per 40', nat(39).every(K.DOM[7].P) && !K.DOM[7].P(40));
/* confronto con interi esatti */
function big(s, n) { s = s.replace(/−/g, '-'); var m; n = BigInt(n); function fa(k) { return k < 2n ? 1n : k * fa(k - 1n); } if ((m = /^(\d+)\^n ≥ (\d*)n(²?)$/.exec(s))) return BigInt(m[1]) ** n >= BigInt(m[2] || 1) * n * (m[3] ? n : 1n); m = /^n! ≥ (?:(\d+)·)?(\d+)\^n$/.exec(s); return fa(n) >= BigInt(m[1] || 1) * BigInt(m[2]) ** n; }
domande('genDa', 400, function (e, g) { var u = -1; nat(45).forEach(function (n) { if (!big(e.s, n)) u = n; }); if (+g !== u + 1) no(e.testo + ' ' + g); });
domande('genPasso', 200, function (e, g) { var u = -1; nat(300).forEach(function (n) { if (BigInt(e.c) * BigInt(n) ** BigInt(e.k) < BigInt(n + 1) ** BigInt(e.k)) u = n; }); if (g !== 'n ≥ ' + (u + 1)) no(e.testo + ' ' + g); });
/* conclusioni: vera se vale in tutti i mondi possibili (P qualunque compatibile con le ipotesi, n ≤ 11) */
domande('genConcl', 60, function (e, g) { var W = [], n = 12; for (var m = 0; m < 4096; m++) { var P = function (i) { return m >> i & 1; }, v = P(e.b); for (var i = e.m; i < n - 1 && v; i++) if (P(i) && !P(i + 1)) v = 0; if (v) W.push(m); } var sic = nat(n - 1).filter(function (i) { return W.every(function (m) { return m >> i & 1; }); }), r = sic.length === 1 ? 'solo che P(' + e.b + ') è vera' : 'P(n) vera per ogni n ≥ ' + sic[0]; if (g !== r || sic[0] !== e.b) no(e.testo + ' ' + g + ' ' + r); });
function form(s) { return function (n) { var q = s.replace(/\(n \+ 1\)!/g, 'F(n+1)').replace(/n!/g, 'F(n)').replace(/−/g, '-').replace(/²/g, '**2').replace(/³/g, '**3').replace(/\^/g, '**').replace(/(\d)([n(])/g, '$1*$2').replace(/(n|\))\(/g, '$1*(').replace(/F\*/g, 'F').replace(/\)(\*\*\d)?\(/g, ')$1*('); return Function('n', 'F', 'return ' + q)(n, function f(k) { return k < 2 ? 1 : k * f(k - 1); }); }; }
K.SOM.forEach(function (Z) { var s = 0, L = nat(8, 1).map(function (k) { s += Z[1](k); return s; }), v = [Z[2]].concat(Z[3]).map(function (o) { var f = form(o); return L.every(function (x, i) { return abs(f(i + 1) - x) < 1e-9 * Math.max(1, abs(x)); }); }); if (v.join() !== 'true,false,false,false') no(Z[0] + ' ' + v); });
chiudi('somme: vale solo la formula giusta'); domande('genSomma', 100, function (e, g) { if (g !== e.Z[2]) no(g); });

/* ---------- frasi, insiemi, binomiali ---------- */
var PAR = { 'a ognuno piace almeno un colore': function (T) { return !T.some(function (r) { return r.indexOf(true) < 0; }); }, 'a qualcuno piacciono tutti i colori': function (T) { return T.some(function (r) { return r.indexOf(false) < 0; }); }, 'c\'è un colore che piace a tutti': function (T) { return nat(3).some(function (b) { return T[0][b] && T[1][b] && T[2][b]; }); }, 'ogni colore piace a qualcuno': function (T) { return nat(3).every(function (b) { return T[0][b] || T[1][b] || T[2][b]; }); } };
domande('genTab', 300, function (e, g) { var v = e.opz.filter(function (o) { return PAR[o](e.T) === e.vera; }); if (v.length !== 1 || v[0] !== g || /falsa\?$/.test(e.testo) === e.vera) no(e.testo + ' ' + v); });
/* negazioni valutate su domini finiti: la giusta è sempre l'opposta, le altre almeno una volta no.
   I domini a caso da soli non bastano: per distinguere "∃x ∃y: x·y ≠ 1" servono coppie rare come X = {1, 2}, Y = {1}. Perciò ci sono anche tutti gli insiemi di uno o due numeri tra −3 e 3. */
var PR = { 'x + y > 1': function (x, y) { return x + y > 1; }, 'x + y ≤ 1': function (x, y) { return x + y <= 1; }, 'x·y = 1': function (x, y) { return x * y === 1; }, 'x·y ≠ 1': function (x, y) { return x * y !== 1; }, 'x² < y': function (x, y) { return x * x < y; }, 'x² ≥ y': function (x, y) { return x * x >= y; }, 'x ≥ y': function (x, y) { return x >= y; }, 'x < y': function (x, y) { return x < y; }, 'x − y ≠ 2': function (x, y) { return x - y !== 2; }, 'x − y = 2': function (x, y) { return x - y === 2; } };
var DOMI = nat(149).map(function () { var f = function () { return nat(Math.floor(Math.random() * 3) + (Math.random() < 0.3 ? 0 : 1)).map(function () { return Math.floor(Math.random() * 7) - 3; }).concat(Math.random() < 0.3 ? [1] : []); }; return [f(), f()]; });
var PICC = []; nat(6).forEach(function (a) { for (var b = a; b <= 6; b++) PICC.push(a === b ? [a - 3] : [a - 3, b - 3]); }); PICC.forEach(function (X) { PICC.forEach(function (Y) { DOMI.push([X, Y]); }); });
function val(s, X, Y) { var m = /^(.)x:? (.)y:? (.*)$/.exec(s); return X[m[1] === '∀' ? 'every' : 'some'](function (x) { return Y[m[2] === '∀' ? 'every' : 'some'](function (y) { return PR[m[3]](x, y); }); }); }
domande('genNega', 200, function (e, g) { var s = /"(.*)"/.exec(e.testo)[1], v = e.opz.map(function (o) { return DOMI.every(function (D) { return val(o, D[0], D[1]) === !val(s, D[0], D[1]); }); }); if (v.filter(Boolean).length !== 1 || !v[e.ok]) no(s + ' ' + v + e.opz); });
domande('genIns', 400, function (e, g) { var A = new Set(e.A), B = new Set(e.B), op = K.OPI[e.k][0], L = nat(8, 1).filter(function (x) { var a = A.has(x), b = B.has(x); return op === 'A ∩ B' ? a && b : op === 'A ∪ B' ? a || b : op === 'A \\ B' ? a && !b : op === 'B \\ A' ? b && !a : a !== b; }); if (g !== (L.length ? '{' + L.join(', ') + '}' : '∅')) no(e.testo + g); });
domande('genNewton', 400, function (e, g) { var p = [1]; for (var i = 0; i < e.n; i++) { var q = p.map(function (x) { return x * e.b; }).concat([0]); p.forEach(function (x, j) { q[j + 1] += x * e.a; }); p = q; } if (num(g) !== p[e.k]) no(e.testo + ' ' + g + ' ' + p[e.k]); });

/* ---------- sup e inf ---------- */
K.INS.forEach(function (S) {
 var L = S.a ? nat(20000, S.n0).map(S.a) : null, hi, lo; if (!L) { if (abs(S.I[1] - S.L) + abs(S.I[0] - S.l) > 1e-12 || S.I[3] !== S.max || S.I[2] !== S.min) no(S.s); return; }
 hi = L.reduce(function (a, b) { return Math.max(a, b); }); lo = L.reduce(function (a, b) { return Math.min(a, b); }); if (hi > S.L + 1e-12 || (S.L === INF ? hi < 100 : S.L - hi > 1e-3) || (hi === S.L) !== S.max || lo < S.l - 1e-12 || lo - S.l > 1e-3 || (lo === S.l) !== S.min) no(S.s + ' ' + hi + ' ' + lo);
 [0.5, 0.1, 0.005].forEach(function (eps) { var v = K.vicino(S, eps), R = S.L === INF ? 1 / eps : S.L - eps; if (!v || v.x < R || nat(v.n - 1, S.n0).some(function (n) { return S.a(n) >= R; })) no(S.s + ' ε ' + eps); });
});
chiudi('insiemi del laboratorio: sup, inf e primo elemento nella striscia');
domande('genSup', 800, function (e, g) {
 var hi, lo, ma, mi, L, f; if (e.a) { f = e.s.slice(1).split(': n')[0].replace(/\(−1\)\^n·?/, 'S*').replace(/·/g, '*').replace(/−/g, '-').replace(/n²/, 'n*n').replace(/(\d)n/g, '$1*n').replace(/(\d)\*?S\*/, '$1*S').replace(/S\*( |$)/, 'S$1'); f = Function('n', 'S', 'return ' + f); L = nat(3000, e.n0).map(function (n) { return f(n, n % 2 ? -1 : 1); }); hi = Math.max.apply(null, L); lo = Math.min.apply(null, L); var u = [f(1e9, 1), f(1e9 + 1, -1)]; ma = !(Math.max(u[0], u[1]) > hi); mi = !(Math.min(u[0], u[1]) < lo); hi = ma ? hi : Math.max(u[0], u[1]) > 1e6 ? INF : Math.max(u[0], u[1]); lo = mi ? lo : Math.min(u[0], u[1]); }
 else if (/∪/.test(e.s)) { var m = /^([\[\]])(\S+), (\S+)\[ ∪ \{(\S+)\}$/.exec(e.s); lo = num(m[2]); mi = m[1] === '['; hi = num(m[4]); ma = true; if (hi < num(m[3])) no('punto a sinistra'); }
 else { var q = /∈ (.): x² (.) (\d+)/.exec(e.s), r = Math.sqrt(+q[3]); ma = q[1] === 'ℤ' || q[2] === '≤'; mi = ma; hi = q[1] === 'ℤ' && q[2] === '<' ? r - 1 : r; lo = -hi; }
 var vere = e.opz.filter(function (o) { var p = o.split(' · ').map(function (z) { var m = /^(min|max|inf|sup) = (\S+?)(, non raggiunto)?$/.exec(z); return [m[1], num(m[2])]; }); return abs(p[0][1] - lo) < 1e-6 && (p[0][0] === 'min') === mi && (hi === INF ? p[1][1] === INF : abs(p[1][1] - hi) < 1e-6) && (p[1][0] === 'max') === ma; }); if (vere.length !== 1 || vere[0] !== g) no(e.s + ' ' + [lo, mi, hi, ma] + ' → ' + g);
});
domande('genEps', 600, function (e, g) { var m = /A = \{(\d?)n\/\(n \+ (\d)\).*≥ (\d) − 1\/(\d+)\?/.exec(e.testo), k = +(m[1] || 1), c = +m[2], ok = function (n) { return k * n * +m[4] >= (k * +m[4] - 1) * (n + c); }; if (+m[3] !== k || !ok(+g) || ok(+g - 1)) no(e.testo + ' ' + g); });
domande('genSepar', 500, function (e, g) {
 /* campioni di A e B a passi fini; un numero separa se sta in mezzo a tutti */
 function camp(s) { if (s[0] === '{') return s.slice(1, -1).split(', ').map(num); var m = /^([\[\]])(\S+), (\S+)([\[\]])$/.exec(s), a = num(m[2]), b = num(m[3]), L = [a + 1e-6, (a + b) / 2, b - 1e-6]; if (m[1] === '[') L.push(a); if (m[4] === ']') L.push(b); return L; }
 var X = Math.max.apply(null, camp(e.A)), Y = Math.min.apply(null, camp(e.B)), sep = nat(200).map(function (i) { return i / 10 - 10; }).filter(function (c) { return c >= X - 2e-6 && c <= Y + 2e-6; }), r = !sep.length ? 'nessuno: A non è a sinistra di B' : sep.length === 1 ? 'solo ' + String(sep[0]).replace('-', '−') : 'tutti i numeri di [' + (sep[0] + ', ' + sep[sep.length - 1]).replace(/-/g, '−') + ']'; if (g !== r) no(e.testo + ' ' + g + ' / ' + r);
});
t('ogni strumento ha un\'unità del blocco', (function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi/materia.js'); require('../materie/analisi/b1/dati.js'); var U = {}; SITO.byMateria.analisi.blocchi[0].dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); }); return K.TOOLS.every(function (T) { return T.units.every(function (u) { return U[u]; }); }) && !SITO.controlla().length; })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
