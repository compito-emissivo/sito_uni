/* Test dei laboratori del Blocco 5 di Fisica (materie/fisica/b5/atlante.js).
 * Energia potenziale: equilibri e punti d'inversione trovati su griglia e per bisezione da U(x), pulsazione delle piccole
 * oscillazioni dal periodo di una simulazione. Pendolo: velocità, tensione, giro completo e punto in cui il filo si allenta
 * ricavati simulando il moto. Molla con attrito: inversioni simulate fase per fase. Potenza costante: moto simulato con
 * m dv/dt = P/v. Ogni domanda generata deve avere la risposta giusta tra le opzioni e uguale al calcolo indipendente. */
global.FisNum = require('../materie/fisica/core/num.js');
global.FisUI = require('../materie/fisica/core/ui.js');
var A = require('../materie/fisica/b5/atlante.js'), C = A._core, N = global.FisNum;
var ok = 0, ko = 0, G = 9.81, RAD = Math.PI / 180, PI = Math.PI;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function rk4Fino(f, y, h, stop, tmax) { var tt = 0; while (tt < (tmax || 1e4)) { var y2 = rk4(f, y, tt, tt + h, 1); if (stop(y2, tt + h)) { var a = 0, c = h; for (var k = 0; k < 60; k++) { var m = (a + c) / 2; if (stop(rk4(f, y, tt, tt + m, 1), tt + m)) c = m; else a = m; } return { y: rk4(f, y, tt, tt + c, 1), t: tt + c }; } y = y2; tt += h; } return null; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200; i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
var semi = 77; function rnd(a, c) { semi = (semi * 1103515245 + 12345) % 2147483648; return a + (c - a) * semi / 2147483648; }
function controllaDomande(nome, tipi, gen, vero, n, numerica) {
 var buone = true, info = '';
 tipi.forEach(function (tp) { for (var i = 0; i < (n || 200); i++) { var e = gen(tp), v = vero(e);
  var giusta = numerica === false ? true : (N.fmt(e.atteso, 3) + ' ' + e.opz[e.ok].split(' ').slice(1).join(' ')).trim() === e.opz[e.ok];
  if (!(e.opz.length === 4 && giusta && vicino(e.atteso, v, 1e-4) && e.opz.every(function (o, j) { return e.opz.indexOf(o) === j; }) && e.tool === tp)) { buone = false; info = tp + ': ' + e.testo + ' | ' + e.opz.join(' / ') + ' | atteso ' + e.atteso + ' vero ' + v; } } });
 t(nome, buone, info || undefined);
}

/* ---------- energia potenziale ---------- */
function Uqui(p) { return p.pot === 'doppia' ? function (x) { return p.U0 * (Math.pow(x / p.a, 4) - 2 * Math.pow(x / p.a, 2)); } : function (x) { var e = Math.exp(-(x - 1) / p.a); return p.U0 * (1 - 2 * e + e * e - 1); }; }
(function () {
 var bene = true, info = '';
 [{ pot: 'doppia', U0: 4, a: 1 }, { pot: 'doppia', U0: 1.5, a: 0.4 }, { pot: 'morse', U0: 3, a: 0.5 }, { pot: 'morse', U0: 7, a: 1.2 }].forEach(function (p) {
  var P = C.potenziale(p), U = Uqui(p), eq = [], h = (P.a - P.da) / 200000;
  for (var x = P.da + h; x < P.a - h; x += h) { var d1 = U(x) - U(x - h), d2 = U(x + h) - U(x); if (d1 * d2 < 0 || d1 === 0) eq.push({ x: x, stabile: d1 < 0 }); }
  var c1 = eq.length === P.eq.length && eq.every(function (q, i) { return Math.abs(q.x - P.eq[i].x) < 1e-4 && q.stabile === P.eq[i].stabile; }) && [P.da + 0.1, (P.da + P.a) / 2, P.a - 0.1].every(function (x) { return vicino(P.F(x), -(U(x + 1e-6) - U(x - 1e-6)) / 2e-6, 1e-5) && vicino(P.U(x), U(x), 1e-12); });
  var k = (U(P.xmin + 1e-4) - 2 * U(P.xmin) + U(P.xmin - 1e-4)) / 1e-8; c1 = c1 && vicino(P.k, k, 1e-4);
  [-0.8, -0.3, 0.5, 2].forEach(function (f) { var q = Object.assign({ E: f * p.U0 }, p), I = C.inversioni(q), dx = P.xmin;
   var sx = bis(function (x) { return U(x) - q.E; }, f < 0 && p.pot === 'doppia' ? 1e-9 : (p.pot === 'doppia' ? -10 * p.a : 1 - 3 * p.a), dx);
   var dxr = isFinite(I[1]) ? bis(function (x) { return U(x) - q.E; }, dx, p.pot === 'doppia' ? 10 * p.a : 1 + 60 * p.a) : Infinity;
   if (!(vicino(I[0], sx, 1e-6) && (isFinite(dxr) ? vicino(I[1], dxr, 1e-6) : !isFinite(I[1])))) { c1 = false; info = JSON.stringify(q) + ' ' + I + ' vs ' + sx + ',' + dxr; } });
  if (!c1) { bene = false; info = info || JSON.stringify(p); }
 });
 t('energia: equilibri, stabilità, forza, U″ e punti d\'inversione = calcolo su griglia e per bisezione', bene, info || undefined);
})();
controllaDomande('domande sull\'energia: risposta = calcolo indipendente', ['einv', 'eomega', 'evel'], C.genEnergia, function (e) {
 var p = e.par, U = Uqui(p), P = C.potenziale(p);
 if (e.tipo === 'einv') return bis(function (x) { return U(x) - p.E; }, p.a, 10 * p.a);
 if (e.tipo === 'eomega') { // periodo = 2·(tempo del secondo passaggio per il minimo − tempo del primo)
  var A0 = 1e-5 * p.a, f = function (_, y) { return [y[1], -(U(y[0] + 1e-7) - U(y[0] - 1e-7)) / 2e-7 / p.m]; }, h = 1e-4 * Math.sqrt(p.m * p.a * p.a / p.U0);
  var t1 = rk4Fino(f, [P.xmin + A0, 0], h, function (y) { return y[0] <= P.xmin; }).t, t2 = rk4Fino(f, [P.xmin + A0, 0], h, function (y, s) { return s > t1 * 1.5 && y[0] >= P.xmin; }).t; return 2 * PI / (2 * (t2 - t1)); }
 return Math.sqrt(2 * (p.E - U(P.xmin)) / p.m);
}, 40);

/* ---------- pendolo ---------- */
(function () {
 var bene = true, info = '';
 [{ modo: 'lasciato', L: 1, m: 1, th0: 60 }, { modo: 'lasciato', L: 2.3, m: 0.4, th0: 85 }, { modo: 'lanciato', L: 1, m: 1, v0: 4 }, { modo: 'lanciato', L: 0.8, m: 2, v0: 5 }, { modo: 'lanciato', L: 1.5, m: 0.7, v0: 9 }].forEach(function (p) {
  var R = C.pendolo(p), th0 = p.modo === 'lasciato' ? p.th0 * RAD : 0, w0 = p.modo === 'lasciato' ? 0 : p.v0 / p.L;
  var f = function (_, y) { return [y[1], -G / p.L * Math.sin(y[0])]; }, Tq = function (y) { return p.m * (p.L * y[1] * y[1] + G * Math.cos(y[0])); };
  var basso = p.modo === 'lasciato' ? rk4Fino(f, [th0, 0], 1e-5, function (y) { return y[0] <= 0; }) : { y: [0, w0] };
  var c1 = vicino(R.vBasso, Math.abs(basso.y[1]) * p.L, 1e-4) && vicino(R.TBasso, Tq(basso.y), 1e-4);
  var r = rk4Fino(f, [0, Math.abs(basso.y[1])], 1e-5, function (y) { return y[1] <= 0 || Tq(y) <= 0 || y[0] >= PI; });
  var esito = r.y[0] >= PI - 1e-6 ? 'giro' : Tq(r.y) <= 1e-6 * p.m * G && r.y[1] > 1e-9 ? 'allenta' : 'oscilla';
  c1 = c1 && esito === R.esito && (esito === 'giro' || vicino(R.thMax, r.y[0], 1e-4)) && vicino(R.vGiro, Math.sqrt(5 * G * p.L), 1e-12);
  if (!c1) { bene = false; info = JSON.stringify(p) + ' ' + esito + ' ' + r.y[0] + ' ' + JSON.stringify({ e: R.esito, th: R.thMax }); }
 });
 t('pendolo: velocità e tensione in basso, esito e angolo massimo = simulazione', bene, info || undefined);
})();
controllaDomande('domande sul pendolo: risposta = calcolo indipendente', ['pvel', 'pten', 'pgiro', 'pstacco'], C.genPendolo, function (e) {
 var p = e.par, f = function (_, y) { return [y[1], -G / p.L * Math.sin(y[0])]; }, Tq = function (y) { return p.m * (p.L * y[1] * y[1] + G * Math.cos(y[0])); };
 if (e.tipo === 'pvel' || e.tipo === 'pten') { var r = rk4Fino(f, [p.th0 * RAD, 0], 1e-4, function (y) { return y[0] <= 0; }); return e.tipo === 'pvel' ? Math.abs(r.y[1]) * p.L : Tq(r.y); }
 if (e.tipo === 'pgiro') return bis(function (v) { var r2 = rk4Fino(f, [0, v / p.L], 1e-4, function (y) { return y[1] <= 0 || Tq(y) < 0 || y[0] >= PI; }); return r2.y[0] >= PI - 1e-6 ? 1 : -1; }, 0.1, 30);
 return rk4Fino(f, [0, p.v0 / p.L], 1e-4, function (y) { return Tq(y) <= 0; }).y[0] / RAD;
}, 40);

/* ---------- molla con attrito ---------- */
function mollaQui(p) { // fasi simulate: si muove solo se la molla vince l'attrito statico
 var x = p.x0, inv = [x], d = p.mu * p.m * G;
 for (var g = 0; g < 500; g++) { if (Math.abs(p.k * x) <= d) break; var dir = -Math.sign(x), r = rk4Fino(function (_, y) { return [y[1], (-p.k * y[0] - dir * d) / p.m]; }, [x, 0], 2e-4 * Math.sqrt(p.m / p.k), function (y, s) { return s > 1e-6 && y[1] * dir <= 0; }); x = r.y[0]; inv.push(x); }
 return inv;
}
(function () {
 var bene = true, info = '';
 for (var i = 0; i < 40; i++) { var p = { k: rnd(20, 400), m: rnd(0.5, 5), mu: rnd(0.05, 0.6), x0: rnd(-0.5, 0.5) }, M = C.molla(p), Q = mollaQui(p);
  if (!(Q.length === M.punti.length && Q.every(function (x, j) { return Math.abs(x - M.punti[j]) < 1e-5; }))) { bene = false; info = JSON.stringify(p) + ' ' + M.punti + ' vs ' + Q; }
  var L = C.leggeMolla(p), mezzo = PI * Math.sqrt(p.m / p.k); if (M.mezze > 0 && !vicino(L.x(mezzo / 2 + 0), rk4(function (_, y) { return [y[1], (-p.k * y[0] + Math.sign(p.x0) * p.mu * p.m * G) / p.m]; }, [p.x0, 0], 0, mezzo / 2, 2000)[0], 1e-6)) { bene = false; info = 'x(t) ' + JSON.stringify(p); } }
 var s = { k: 1, m: 1, mu: 1 / G, x0: -12 }, Ms = C.molla(s);
 t('molla: inversioni = simulazione fase per fase (40 casi); scheda es. 6: −12, 10, −8, 6, −4, 2, 0', bene && Ms.punti.map(function (x) { return Math.round(x * 1e9) / 1e9; }).join() === '-12,10,-8,6,-4,2,0', info || undefined);
})();
controllaDomande('domande sulla molla con attrito: risposta = simulazione', ['mstop', 'mnum'], C.genMolla, function (e) { var Q = mollaQui(e.par); return e.tipo === 'mstop' ? Q[Q.length - 1] * 100 : Q.length - 1; }, 60);

/* ---------- potenza costante ---------- */
(function () {
 var p = { P: 1.5e6, m: 2.06e6, v0: 10 }, W = C.potenza(p), y = rk4(function (_, s) { return [p.P / (p.m * s[0]), s[0]]; }, [p.v0, 0], 0, 360, 4000);
 t('potenza: v e x dopo 6 min = simulazione di m dv/dt = P/v', vicino(W.v(360), y[0], 1e-6) && vicino(W.x(360), y[1], 1e-6) && vicino(W.tempo(y[0]), 360, 1e-5) && vicino(W.strada(y[0]), y[1], 1e-5));
})();
controllaDomande('domande sulla potenza costante: risposta = simulazione', ['ptempo', 'pforza', 'pstrada'], C.genPotenza, function (e) {
 var p = e.par, v = +e.testo.match(/(\d+) m\/s\?$/)[1];
 if (e.tipo === 'pforza') return p.P / v;
 var r = rk4Fino(function (_, s) { return [p.P / (p.m * Math.max(s[0], 1e-6)), s[0]]; }, [Math.max(p.v0, 0), 0], 1e-3 * p.m / p.P * 100, function (s) { return s[0] >= v; }, 1e7);
 if (p.v0 === 0) { // da fermo l'equazione è singolare in v = 0: si usa dt = m v dv/P integrato a parte
  var n = 4000, tt = 0, xx = 0; for (var i = 0; i < n; i++) { var a = v * i / n, c = v * (i + 1) / n, mm = (a + c) / 2; tt += p.m * mm / p.P * (c - a); xx += p.m * mm * mm / p.P * (c - a); }
  return e.tipo === 'ptempo' ? tt : xx; }
 return e.tipo === 'ptempo' ? r.t : r.y[1];
}, 40);

/* ---------- registrazione ---------- */
t('strumenti: 4 visibili e 12 nascosti, unità del blocco', A.tools.filter(function (x) { return !x.nascosto; }).length === 4 && A.tools.filter(function (x) { return x.nascosto; }).length === 12 && A.tools.every(function (x) { return x.units.every(function (u) { return /^c[67]-[1-4]$/.test(u); }); }));
t('ogni tipo di domanda ha uno strumento nascosto con lo stesso id', ['einv', 'eomega', 'evel', 'pvel', 'pten', 'pgiro', 'pstacco', 'mstop', 'mnum', 'ptempo', 'pforza', 'pstrada'].every(function (id) { return A.tools.some(function (x) { return x.id === id && x.nascosto; }); }));

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
