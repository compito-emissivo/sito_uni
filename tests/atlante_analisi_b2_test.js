/* Test dei laboratori del Blocco 2 di Analisi: catalogo e domande ricontrollati valutando le funzioni su molti punti, senza usare le risposte del laboratorio. */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js'); global.AnCalc = require('../materie/analisi/core/calc.js'); global.AnGraf = require('../materie/analisi/core/grafico.js');
var A = require('../materie/analisi/b2/atlante.js'), K = A._core, ok = 0, ko = 0, bene = true, info = '', M = Math, PI = M.PI, abs = M.abs, INF = Infinity;
function t(n, c, x) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && x !== '' ? '  [' + x + ']' : '')); }
function no(s) { if (bene) { bene = false; info = s; } }
function chiudi(n) { t(n, bene, info); bene = true; info = ''; }
function nat(n) { var L = []; for (var i = 0; i <= n; i++) L.push(i); return L; }
function lin(a, b, n) { return nat(n).map(function (i) { return a + (b - a) * i / n; }); }
function domande(gen, n, cb) { var k = 0; for (var i = 0; i < n; i++) { var e = K[gen](); if (e.opz.length < 4) continue; k++; if (e.opz.some(function (o, j) { return e.opz.indexOf(o) !== j; })) no('opzioni ripetute'); cb(e, e.opz[e.ok]); } if (k < n / 2) no('poche domande: ' + k); chiudi(gen + ': ' + k + ' domande, giusta solo una'); }
/* numeri scritti: −3/4, 2π/3, +∞ */
function V(s) { s = s.replace(/−/g, '-'); if (s === '+∞') return INF; if (s === '-∞') return -INF; s = s.replace(/(\d)π/, '$1*π').replace('π', M.PI); return Function('return ' + s)(); }
function legge(s) { if (s === 'ℝ') return [[-INF, INF, false, false]]; return s.split(' ∪ ').map(function (z) { var m = /^([\[\]])(.+), (.+)([\[\]])$/.exec(z); return [V(m[2]), V(m[3]), m[1] === '[', m[4] === ']']; }); }
function sta(x, L) { return L.some(function (I) { return (I[2] ? x >= I[0] - 1e-9 : x > I[0] + 1e-9) && (I[3] ? x <= I[1] + 1e-9 : x < I[1] - 1e-9); }); }
/* zeri di f in [a, b]: griglia, cambi di segno, minimi del modulo */
function zeri(f, a, b) {
 var n = 5040, X = lin(a, b, n), Y = X.map(f), L = []; function met(z) { if (!L.some(function (w) { return abs(w - z) < 1e-5; })) L.push(z); }
 X.forEach(function (x, i) { if (abs(Y[i]) < 1e-11) met(x); if (!i) return; if (Y[i - 1] * Y[i] < 0) { var p = X[i - 1], q = x, s = Y[i - 1]; for (var k = 0; k < 60; k++) { var m = (p + q) / 2; if (f(m) * s > 0) p = m; else q = m; } met(p); } if (i < n && abs(Y[i]) < abs(Y[i - 1]) && abs(Y[i]) < abs(Y[i + 1])) { var u = X[i - 1], v = X[i + 1]; for (k = 0; k < 200; k++) { var c = u + (v - u) * 0.382, d = u + (v - u) * 0.618; if (abs(f(c)) < abs(f(d))) v = d; else u = c; } if (abs(f((u + v) / 2)) < 1e-9) met((u + v) / 2); } }); return L;
}

/* ---------- catalogo ---------- */
/* campione del dominio: gli estremi infiniti diventano ±12 */
function camp(I, n) { var a = isFinite(I[0]) ? I[0] + (I[2] ? 0 : 1e-7) : -12, b = isFinite(I[1]) ? I[1] - (I[3] ? 0 : 1e-7) : 12; return lin(a, b, n); }
K.FUN.forEach(function (F) { F.D.forEach(function (z) {
 var X = camp(z[0], 4800), Y = X.map(F.f), lo = M.min.apply(null, Y), hi = M.max.apply(null, Y), I = z[1], nome = F.s + ' su ' + K.interv(z[0]);
 if (!Y.every(function (y) { return sta(y, [I]); })) no(nome + ': valori fuori dall\'immagine'); [[I[0], lo, I[2]], [I[1], hi, I[3]]].forEach(function (q) { if (isFinite(q[0]) ? abs(q[0] - q[1]) > (q[2] ? 1e-5 : 0.1) : abs(q[1]) < 11) no(nome + ': estremo ' + q[0] + ' contro ' + q[1]); });
 /* monotona stretta ⇔ iniettiva: le funzioni del catalogo sono continue su un intervallo */
 var s = Y.map(function (y, i) { return i ? y - Y[i - 1] : 0; }).slice(1), mono = s.every(function (d) { return d > 0; }) || s.every(function (d) { return d < 0; }); if (mono !== z[2]) no(nome + ': iniettiva'); }); });
chiudi('catalogo: immagini e iniettività');
K.FUN.forEach(function (F) { F.D.forEach(function (z) { var a = isFinite(z[0][0]) ? z[0][0] : -40, b = isFinite(z[0][1]) ? z[0][1] : 40; nat(24).forEach(function (i) { var l = -3 + i * 0.25; if (F.id === 'exp' && l === 0 /* e^(−40) è 0 per la griglia */) return; var n = K.quante(F, z[0], l), v = zeri(function (x) { return F.f(x) - l; }, a, b).length; if (F.id === 'atg' && abs(l) > 1.54 && abs(l) < PI / 2) return; if (n === INF ? v < 10 : n !== v) no(F.s + ' = ' + l + ' su ' + K.interv(z[0]) + ': ' + n + ' contro ' + v); F.sol(l).forEach(function (x) { if (abs(F.f(x) - l) > 1e-6) no(F.s + ' soluzione'); }); }); }); });
chiudi('numero di soluzioni di f(x) = λ: 25 valori per ogni dominio');

/* ---------- domande: retta orizzontale ---------- */
domande('genIn', 200, function (e, g) { var X = camp(e.A, 3000), Y = X.map(e.F.f), s = Y.slice(1).map(function (y, i) { return y - Y[i]; }), inj = s.every(function (d) { return d > 0; }) || s.every(function (d) { return d < 0; }), im = e.F.D.filter(function (z) { return z[0] === e.A; })[0][1], sur = e.B === K.interv(im); if (g !== ['iniettiva e surgettiva', 'iniettiva, non surgettiva', 'surgettiva, non iniettiva', 'né iniettiva né surgettiva'][inj ? (sur ? 0 : 1) : sur ? 2 : 3]) no(e.testo + ' ' + g); });
/* la funzione si rilegge dal testo */
function expr(s) { return Function('x', 'return ' + s.replace(/−/g, '-').replace(/\|([^|]*)\|/g, 'Math.abs($1)').replace(/sen x/g, 'Math.sin(x)').replace(/(\d)x/g, '$1*x').replace(/²/g, '**2')); }
domande('genNum', 250, function (e, g) { var m = /ha (.*) = (\S+?)(?: in \[(.*), (.*)\])?\?$/.exec(e.testo), f = expr(m[1]), k = V(m[2]), a = m[3] ? V(m[3]) : -30, b = m[4] ? V(m[4]) : 30, n = zeri(function (x) { return f(x) - k; }, a, b).length; if (String(n > 50 ? 'infinite' : n) !== g) no(e.testo + ' ' + g + ' contro ' + n); });
domande('genIm', 400, function (e, g) { var m = /di (\S+ \S+) con f\(x\) = (.*)\?$/.exec(e.testo), I = legge(m[1])[0], f = expr(m[2]), X = lin(I[0] + (I[2] ? 0 : 1e-7), I[1] - (I[3] ? 0 : 1e-7), 600).concat(nat(20).map(function (i) { return i - 10; }).filter(function (x) { return sta(x, [I]); })), Y = X.map(f), lo = M.min.apply(null, Y), hi = M.max.apply(null, Y);
 var v = e.opz.filter(function (o) { var J = legge(o)[0]; return abs(J[0] - lo) < 1e-4 && abs(J[1] - hi) < 1e-4 && J[2] === Y.some(function (y) { return y === J[0]; }) && J[3] === Y.some(function (y) { return y === J[1]; }); }); if (v.length !== 1 || v[0] !== g) no(e.testo + ' ' + g + ' ' + v); });
domande('genCo', 400, function (e, g) { var m = /di (\S+ \S+) con f\(x\) = (.*)\?$/.exec(e.testo), E = legge(m[1]), f = expr(m[2]), X = nat(480).map(function (i) { return (i - 240) / 8; }), v = e.opz.filter(function (o) { var S = legge(o); return X.every(function (x) { return sta(x, S) === sta(f(x), E); }); }); if (v.length !== 1 || v[0] !== g) no(e.testo + ' ' + g + ' ' + v); });
domande('genEq', 400, function (e, g) { var q = function (x) { return [M.pow(x + e.a, e.n), M.pow(e.b * x + e.c, e.n)]; }, z = [], d = 1; e.opz.concat(['solo x = 0']).forEach(function (o) { o.match(/−?\d+(\/\d+)?$|−?\d+(\/\d+)?(?= e)/g).forEach(function (s) { var x = V(s), y = q(x); if (abs(y[0] - y[1]) < 1e-7 * M.max(1, abs(y[0])) && !z.some(function (w) { return abs(w - x) < 1e-9; })) z.push(x); }); });
 /* le soluzioni reali sono 1 (dispari) o 2 (pari): dal segno di |x + a| − |bx + c| */
 var h = function (x) { var r = x + e.a, s = e.b * x + e.c; return e.n % 2 ? r - s : abs(r) - abs(s); }, n = zeri(h, -40, 40).length, v = e.opz.filter(function (o) { var L = o.match(/−?\d+(\/\d+)?$|−?\d+(\/\d+)?(?= e)/g).map(V); return L.length === n && L.every(function (x) { return abs(h(x)) < 1e-9; }); }); if (v.length !== 1 || v[0] !== g || !z.length) no(e.testo + ' ' + g + ' ' + v); });

/* ---------- domande: grafici ---------- */
function trasf(s, f) { var m = /^f\(x\) ([+−]) (\S+)$/.exec(s), n = /^f\(x ([+−]) (\S+)\)$/.exec(s); return m ? function (x) { return f(x) + V(m[2]) * (m[1] === '+' ? 1 : -1); } : n ? function (x) { return f(x + V(n[2]) * (n[1] === '+' ? 1 : -1)); } : { '−f(x)': function (x) { return -f(x); }, 'f(−x)': function (x) { return f(-x); }, '|f(x)|': function (x) { return abs(f(x)); }, 'f(|x|)': function (x) { return f(abs(x)); } }[s]; }
domande('genGr', 400, function (e, g) { var X = lin(-4, 4, 160), v = e.opz.filter(function (o) { var k = trasf(o, e.B.f); return X.every(function (x) { return abs(k(x) - e.g(x)) < 1e-9; }); }); if (v.length !== 1 || v[0] !== g) no(e.testo + ' ' + g + ' ' + v); });
K.SF.forEach(function (z) { var X = /\[−1, 1\]/.test(z[0]) ? lin(0, 1, 50) : lin(0, 3, 50), p = X.every(function (x) { return abs(z[2](x) - z[2](-x)) < 1e-9; }), d = X.every(function (x) { return abs(z[2](x) + z[2](-x)) < 1e-9; }); if ((p ? 0 : d ? 1 : 2) !== z[1]) no(z[0]); }); chiudi('pari e dispari: catalogo');
domande('genSim', 60, function (e, g) { if (g !== K.SIM[e.cl]) no(g); });
function periodo(f, T) { return lin(-3.13, 4.07, 61).every(function (x) { var a = f(x), b = f(x + T); return abs(a - b) < 1e-6 * M.max(1, a * a); }); }
domande('genPer', 300, function (e, g) { var T = V(g); if (!periodo(e.g, T)) no(e.testo + ' ' + g); /* un periodo più piccolo sarebbe T/k */ for (var k = 2; k <= 12; k++) if (periodo(e.g, T / k)) no(e.testo + ' anche ' + g + ' / ' + k); if (e.opz.some(function (o) { return V(o) < T - 1e-9 && periodo(e.g, V(o)); })) no(e.testo); });

/* ---------- domande: cerchio ---------- */
var FM = { sen: M.sin, cos: M.cos, tg: M.tan, arcsen: M.asin, arccos: M.acos, arctg: M.atan };
function doppia(e, g) { var m = /vale (\w+)\((\w+)\((\S+)\)\)\?$/.exec(e.testo), v = FM[m[1]](FM[m[2]](V(m[3]))), L = e.opz.filter(function (o) { return abs(V(o) - v) < 1e-9; }); if (L.length !== 1 || L[0] !== g) no(e.testo + ' ' + g + ' ' + v); }
domande('genArc', 600, doppia); domande('genMisto', 600, doppia); domande('genVal', 600, doppia);
nat(96).forEach(function (i) { var p = i - 36, a = p * PI / 12; [['sen', M.asin(M.sin(a))], ['cos', M.acos(M.cos(a))], ['tg', M.atan(M.tan(a))]].forEach(function (z) { var r = K.rip(p, 12, z[0]); if (r === null ? z[0] !== 'tg' || abs(M.cos(a)) > 1e-9 : abs(r * PI / 12 - z[1]) > 1e-7) no(p + ' ' + z[0]); }); }); chiudi('cursore del cerchio: 97 angoli');
t('ogni strumento ha un\'unità del blocco', (function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi/materia.js'); require('../materie/analisi/b2/dati.js'); var U = {}; SITO.byMateria.analisi.blocchi[0].dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); }); return A.tools.every(function (z) { return z.units.every(function (u) { return U[u]; }); }); })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
