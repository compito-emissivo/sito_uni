/* Test dei laboratori del Blocco 8 di Analisi: punti c, candidati, verdetti e domande ricontrollati valutando le funzioni su reti fitte. */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js'); global.AnCalc = require('../materie/analisi/core/calc.js'); global.AnGraf = require('../materie/analisi/core/grafico.js');
var A = require('../materie/analisi/b8/atlante.js'), K = A._core, C = AnCalc, ok = 0, ko = 0, i, e, bene = true, info = '', abs = Math.abs, pow = Math.pow, INF = Infinity;
function t(n, c, x) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && x !== '' ? '  [' + x + ']' : '')); }
function no(s) { if (bene) { bene = false; info = s; } }
function chiudi(n) { t(n, bene, info); bene = true; info = ''; }
function F(s) { var q = C.formula(s); if (q.errore) throw new Error(s + ': ' + q.errore); return q.f; }
function d1(f, x, h) { h = h || 1e-5; return (f(x + h) - f(x - h)) / 2 / h; }
function rete(a, b, n) { var L = []; for (var i = 0; i <= n; i++) L.push(a + (b - a) * i / n); return L; }
function est(f, a, b, n) { var Y = rete(a, b, n || 20000).map(f); return [Y.reduce(function (p, q) { return Math.max(p, q); }), Y.reduce(function (p, q) { return Math.min(p, q); })]; }
function N(s) { return C.numero(s); }
function domande(gen, n, cb) { var k = 0; for (var i = 0; i < n; i++) { var e = K[gen](); if (e.opz.length < 4) continue; k++; if (e.opz.some(function (o, j) { return e.opz.indexOf(o) !== j; })) no('opzioni ripetute'); cb(e, e.opz[e.ok]); } if (k < n / 2) no('poche domande: ' + k); chiudi(gen + ': ' + k + ' domande'); }

/* ---------- catalogo ---------- */
K.FUN.forEach(function (Z) {
 rete(Z.vista[0], Z.vista[1], 137).forEach(function (x) { var d = Z.d(x), y = Z.f(x); if (!isFinite(d) || !isFinite(y) || (Z.sing || []).some(function (s) { return abs(s - x) < 1e-3; })) return; if (abs(d1(Z.f, x) - d) > 1e-4 * Math.max(1, abs(d))) no(Z.s + ' in ' + x); });
 (Z.sing || []).forEach(function (s) { var h = 1e-7, p = (Z.f(s + h) - Z.f(s)) / h, m = (Z.f(s) - Z.f(s - h)) / h; if (abs(p - m) < 0.5) no(Z.s + ' derivabile in ' + s); });
});
chiudi('derivate e punti non derivabili delle funzioni');
K.FUN.forEach(function (Z) {
 var lo = Math.max(Z.vista[0], Z.dom ? Z.dom[0] : -INF), hi = Z.vista[1];
 for (i = 0; i < 25; i++) {
  var a = i ? Math.round(10 * (lo + Math.random() * (hi - lo - 0.5))) / 10 : Z.a, b = i ? Math.round(10 * (a + 0.2 + Math.random() * (hi - a - 0.2))) / 10 : Z.b; if (a < lo || b > hi || b - a < 0.15) continue;
  var m = (Z.f(b) - Z.f(a)) / (b - a), P = K.puntiC(Z, a, b); P.forEach(function (c) { if (!(c > a && c < b) || abs(d1(Z.f, c, 1e-6) - m) > 1e-3 * Math.max(1, abs(m))) no(Z.s + ' c=' + c + ' su ' + a + ',' + b); });
  var reg = !(Z.sing || []).some(function (x) { return x > a && x <= b; }); if (reg && !P.length) no(Z.s + ': nessun c su ' + a + ',' + b);
  /* cambi di segno di f′ − m contati a parte su una rete sfalsata */
  if (reg) { var k = 0, L = rete(a + 1e-6 * (b - a), b - 1e-6 * (b - a), 3777).map(function (x) { return Z.d(x) - m; }); L.forEach(function (v, j) { if (j && v * L[j - 1] < 0) k++; }); if (P.length < k) no(Z.s + ': ' + P.length + ' punti invece di ' + k); }
  if (!Z.disc) { var Q = K.candidati(Z, a, b), E = est(Z.f, a, b); if (abs(Q.M - E[0]) > 1e-3 * Math.max(1, abs(E[0])) || abs(Q.m - E[1]) > 2e-2 && Z.id === 'cb2' || Z.id !== 'cb2' && abs(Q.m - E[1]) > 1e-3 * Math.max(1, abs(E[1]))) no(Z.s + ' max/min ' + Q.M + ' ' + E + ' su ' + a + ',' + b); }
 }
});
chiudi('punti c, massimi e minimi su intervalli a caso');
t('|x| tra −1 e 2: nessun punto c', K.puntiC(K.FUN.filter(function (z) { return z.id === 'abs'; })[0], -1, 2).length === 0);
K.ZER.forEach(function (Z) { var P = K.bisez(Z.f, Z.a, Z.b, 20), I = P[P.length - 1]; if (P.esatto !== undefined) return; if (Z.buco ? !(I[0] < 1 && I[1] > 1) : !(Z.f(I[0]) * Z.f(I[1]) < 0) || abs(I[1] - I[0] - (Z.b - Z.a) / pow(2, 20)) > 1e-12) no(Z.s); });
chiudi('bisezione: i segni restano opposti');

/* ---------- Rolle e Lagrange ---------- */
domande('genC', 600, function (e, g) { var m = (e.f(e.b) - e.f(e.a)) / (e.b - e.a), v = e.opz.map(function (o) { var x = N(o); if (x === null) throw new Error(o); return x > e.a && x < e.b && abs(d1(e.f, x) - m) < 1e-5 * Math.max(1, abs(m)); }), f = F(e.s); if (v.filter(Boolean).length !== 1 || !v[e.ok]) no(e.testo + e.opz.join('|')); if (abs(f(e.c) - e.f(e.c)) > 1e-9) no('testo e funzione ' + e.s); });
/* ipotesi di Rolle controllate con salti e rapporti incrementali su punti interi e mezzi */
domande('genIp', 400, function (e, g) {
 var cont = true, der = true, h = 1e-7; rete(e.a, e.b, (e.b - e.a) * 4).forEach(function (x) { var y = e.f(x), l = x > e.a ? e.f(x - h) : y, r = x < e.b ? e.f(x + h) : y; if (!isFinite(y) || abs(l - y) > 0.01 || abs(r - y) > 0.01) cont = false; if (x > e.a && x < e.b && !(abs((r - y) / h - (y - l) / h) < 0.01)) der = false; });
 var v = !cont ? 1 : !der ? 2 : abs(e.f(e.a) - e.f(e.b)) > 1e-9 ? 3 : 0; if (v !== e.cl || g !== K.RIP[v]) no(e.s + ' ' + v + ' ' + g);
});
domande('genQuanti', 400, function (e, g) { var n = 0, L = rete(e.a + 1e-7, e.b - 1e-7, 4999).map(function (x) { return d1(e.f, x, 1e-6); }); L.forEach(function (v, j) { if (j && v * L[j - 1] < 0) n++; }); if (n !== e.n || g !== String(n) || abs(e.f(e.a) - e.f(e.b)) > 1e-9) no(e.testo + ' ' + n + ' ' + g); });
domande('genResto', 400, function (e, g) { var x = 1 / e.m, f = [Math.sin, Math.cos, Math.exp][e.t], fa = function (n) { return n < 2 ? 1 : n * fa(n - 1); }, s = 0, k; for (k = 0; k <= e.g; k++) s += [[0, 1, 0, -1], [1, 0, -1, 0], [1, 1, 1, 1]][e.t][k % 4] * pow(x, k) / fa(k); var v = K.valF(g), err = abs(f(x) - s); if (!(err <= v) || err < v / 4 || abs(v - (e.t === 2 ? 3 : 1) * pow(x, e.k) / fa(e.k)) > 1e-12 * v || (e.t < 2 ? e.k !== e.g + 2 : e.k !== e.g + 1)) no(e.testo + ' ' + err + ' ' + g); e.opz.forEach(function (o, j) { if (j !== e.ok && abs(K.valF(o) - v) < 1e-9 * v) no('doppia'); }); });

/* ---------- massimi e minimi ---------- */
domande('genMax', 500, function (e, g) { var f = F(e.s), E = est(f, e.a, e.b, 4200 * (e.b - e.a)).map(function (x) { return Math.round(x * 1e6) / 1e6 + 0; }), z = function (n) { return String(n).replace('-', '−'); }; if (g !== 'massimo ' + z(E[0]) + ', minimo ' + z(E[1])) no(e.testo + ' ' + g + ' ' + E); });
domande('genCla', 800, function (e, g) { var f = e.s ? F(e.s) : e.f, h = 0.03, s = [-h, -h / 2, h / 2, h].map(function (d) { return Math.sign(f(e.x0 + d) - f(e.x0)); }).join(), v = { '1,1,1,1': 0, '-1,-1,-1,-1': 1, '-1,-1,1,1': 2, '1,1,-1,-1': 3 }[s]; if (g !== K.TIPI[v]) no(e.testo + ' ' + s + ' ' + g); if (e.s && abs(f(0.3) - e.f(0.3)) > 1e-12) no('testo ' + e.s); });
/* (WG): cerco funzioni di prova con i dati richiesti in cui massimo o minimo mancano; se "garantito" deve esserci sempre */
function haMax(e, w, s) { /* prolungamento monotono tra i valori dati, che si avvicina ai limiti senza raggiungerli */ var L = s > 0 ? Math.max(e.lm, e.lp) : -Math.min(e.lm, e.lp), V = e.V.map(function (v) { return s * v; }); return Math.max.apply(null, V) >= L; }
domande('genWG', 500, function (e, g) {
 var M = haMax(e, 0, 1), m = haMax(e, 0, -1), v = M ? (m ? 2 : 0) : m ? 1 : 3; if (g !== K.RWG[v]) no(e.testo + ' ' + g);
 var f = K.modello(e), P = e.V.length > 1 ? [-2, 2] : [0]; e.V.forEach(function (y, i) { if (abs(f(P[i]) - y) > 1e-9) no('modello: valore ' + y); });
 [[-60, e.lm], [60, e.lp]].forEach(function (z) { if (isFinite(z[1]) ? abs(f(z[0]) - z[1]) > 1e-3 : !(f(z[0]) * Math.sign(z[1]) > 20)) no('modello: limite ' + z[1] + ' ' + f(z[0])); });
});

/* ---------- bisezione ---------- */
domande('genBis', 400, function (e, g) { var f = F(e.s), v = e.opz.map(function (o) { var I = o.slice(1, -1).split(', ').map(N); return f(I[0]) * f(I[1]) < 0; }); if (v.filter(Boolean).length !== 1 || !v[e.ok] || !(f(e.a) < 0 && f(e.b) > 0)) no(e.testo + ' ' + e.opz.join('|')); });
domande('genSegni', 400, function (e, g) { var V = e.V.slice(), n = 0; if (e.L !== null) V.push(e.L); for (var i = 1; i < V.length; i++) if (V[i] > 0 !== V[i - 1] > 0) n++; if (g !== String(n)) no(e.testo + ' ' + g); });
domande('genPassi', 300, function (e, g) { var l = e.l, n = 0; while (l > 1 / e.e) { l /= 2; n++; } if (g !== String(n)) no(e.testo + ' ' + g + ' ' + n); });
t('ogni strumento ha un\'unità del blocco', (function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi/materia.js'); require('../materie/analisi/b8/dati.js'); var U = {}; SITO.byMateria.analisi.blocchi[0].dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); }); return K.TOOLS.every(function (T) { return T.units.every(function (u) { return U[u]; }); }) && !SITO.controlla().length; })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
