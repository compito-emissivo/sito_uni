/* Test dei dati del Blocco 3 di Fisica (materie/fisica/b3/dati.js).
 * Ogni risposta è ricontrollata qui con calcoli indipendenti: i sistemi di carrucole e il doppio piano inclinato sono scritti
 * come sistemi lineari (equazioni di Newton per ogni corpo + vincoli delle funi) e risolti con l'eliminazione di Gauss scritta
 * qui; i moti con forze frenanti o variabili sono integrati con Runge–Kutta; i minimi cercati su griglia fitta. Per le risposte
 * simboliche ogni opzione è tradotta in una funzione e valutata su dati a caso: solo la giusta coincide con il calcolo. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/fisica/materia.js');
require('../materie/fisica/b1/dati.js');
require('../materie/fisica/b2/dati.js');
require('../materie/fisica/b3/dati.js');
var ok = 0, ko = 0, G = 9.81, PI = Math.PI;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b3'; })[0], Qz = b.quesiti;
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200; i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
function argmin(f, a, c, n) { n = n || 20000; var best = a, fb = f(a); for (var i = 1; i <= n; i++) { var x = a + (c - a) * i / n, fx = f(x); if (fx < fb) { fb = fx; best = x; } } var h = (c - a) / n, lo = Math.max(a, best - h), hi = Math.min(c, best + h); for (var k = 0; k < 100; k++) { var m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (f(m1) < f(m2)) hi = m2; else lo = m1; } return (lo + hi) / 2; }
// eliminazione di Gauss con pivot parziale: risolve A x = c
function gauss(A, c) { var n = c.length, M = A.map(function (r, i) { return r.concat([c[i]]); }); for (var k = 0; k < n; k++) { var p = k; for (var i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i; var tmp = M[k]; M[k] = M[p]; M[p] = tmp; for (var i2 = k + 1; i2 < n; i2++) { var f = M[i2][k] / M[k][k]; for (var j = k; j <= n; j++) M[i2][j] -= f * M[k][j]; } } var x = new Array(n); for (var r = n - 1; r >= 0; r--) { var s = M[r][n]; for (var j2 = r + 1; j2 < n; j2++) s -= M[r][j2] * x[j2]; x[r] = s / M[r][r]; } return x; }
var semi = 777; function rnd(a, c) { semi = (semi * 1103515245 + 12345) % 2147483648; return a + (c - a) * semi / 2147483648; }
function formule(id, ops, gen, vero, tol) {
 var ps = []; for (var i = 0; i < 20; i++) ps.push(gen());
 var testi = Qz[id].o.map(function (o) { return o.slice(3); });
 var mancanti = testi.filter(function (x) { return !ops[x]; });
 if (mancanti.length) { t(id + ': ogni opzione ha la sua formula', false, mancanti.join(' | ')); return; }
 var buone = testi.filter(function (x) { return ps.every(function (p) { var a = ops[x](p), v = vero(p); return isFinite(a) && vicino(a, v, tol || 1e-4); }); });
 t(id + ': solo la giusta coincide con il calcolo indipendente', buone.length === 1 && buone[0] === giusta(id), buone.join(' | ') || 'nessuna');
}

/* ---------- struttura ---------- */
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b3-(RA\d+|Q\d+|S4\.\d+[a-e]?|D\d+)|ex-[AC]\d-\d{4}-\d[a-e]?)$/.test(v.id); }));
t('nessuna risposta incerta, ogni quesito con spiegazione', Object.keys(Qz).every(function (id) { return Qz[id].a !== null && typeof Qz[id].f === 'string' && Qz[id].f.length > 20; }));
t('ogni unità ha almeno un recupero attivo', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }); }));
t('opzioni tutte diverse', Object.keys(Qz).every(function (id) { var o = Qz[id].o.map(function (x) { return x.slice(3); }); return o.every(function (x, i) { return o.indexOf(x) === i; }); }));
var pos = [0, 0, 0, 0]; Object.keys(Qz).forEach(function (id) { pos[Qz[id].a]++; });
t('risposte giuste distribuite tra a, b, c, d', pos.every(function (n) { return n >= 8; }), pos.join(','));
t('11 recuperi attivi, 17 domande brevi, 25 voci della scheda, 1 compito', ['ra', 'q', 'p', 'ex'].map(function (k) { return b.voci.filter(function (v) { return v.typ === k; }).length; }).join() === '11,17,25,1');
var altri = []; SITO.byMateria.fisica.blocchi.forEach(function (x) { if (x.id !== 'b3') x.voci.forEach(function (v) { altri.push(v.id); }); });
t('nessun id in comune con gli altri blocchi', b.voci.every(function (v) { return altri.indexOf(v.id) < 0; }));
t('la scheda copre tutti i 17 esercizi', (function () { for (var k = 1; k <= 17; k++) if (!b.voci.some(function (v) { return new RegExp('^b3-S4\\.' + k + '[a-e]?$').test(v.id); })) return false; return true; })());

/* ---------- domande brevi ---------- */
t('Q1: v costante ⇒ forza risultante nulla', giusta('b3-Q1') === 'zero');
t('Q2: riferimento non inerziale', giusta('b3-Q2') === 'il riferimento del treno non è inerziale mentre frena');
(function () { // Atwood come sistema lineare: incognite a, T
 var m1 = 3, m2 = 1, x = gauss([[m1, 1], [m2, -1]], [m1 * G, -m2 * G]);
 t('Q3: Atwood risolto come sistema: 4,91 m/s² e 14,7 N', vicino(x[0], 4.905, 1e-6) && vicino(x[1], 14.715, 1e-6) && giusta('b3-Q3') === 'a = 4,91 m/s², T = 14,7 N');
})();
t('Q4: N = m(g + a) = 827 N', vicino(70 * (G + 2), 826.7, 1e-4) && giusta('b3-Q4') === '827 N');
t('Q5: caduta libera ⇒ N = 0', giusta('b3-Q5') === 'zero');
t('Q6: contatto = m₂a = 8 N (sistema lineare)', (function () { var x = gauss([[2, 1], [4, -1]], [12, 0]); return vicino(x[1], 8, 1e-12); })() && giusta('b3-Q6') === '8 N');
t('Q7: g sin 30° = 4,91 m/s²', vicino(G * Math.sin(PI / 6), 4.905, 1e-6) && giusta('b3-Q7') === '4,91 m/s²');
t('Q8: mg cos 30° = 42,5 N', vicino(5 * G * Math.cos(PI / 6), 42.48, 1e-3) && giusta('b3-Q8') === '42,5 N');
t('Q9: reazione al peso = attrazione del libro sulla Terra', giusta('b3-Q9') === 'la forza gravitazionale con cui il libro attira la Terra');
t('Q10: Δp = FΔt ⇒ 5 m/s (integrazione)', vicino(rk4(function () { return [50 / 2]; }, [0], 0, 0.2, 100)[0], 5, 1e-12) && giusta('b3-Q10') === '5 m/s');
t('Q11: −kx = −10 N', giusta('b3-Q11') === '10 N verso la posizione di riposo');
t('Q12: velocità alla posizione di riposo (integrazione dell\'oscillatore) = 2 m/s', (function () { var y = [0.1, 0], h = 1e-5, tt = 0; for (;;) { var n = rk4(function (_, z) { return [z[1], -200 / 0.5 * z[0]]; }, y, 0, h, 1); if (n[0] <= 0) return vicino(Math.abs(n[1]), 2, 1e-4); y = n; tt += h; } })() && giusta('b3-Q12') === '2 m/s');
t('Q13: N = mg − F sin 30° = 78,1 N', vicino(10 * G - 40 * 0.5, 78.1, 1e-6) && giusta('b3-Q13') === '78,1 N');
t('Q14: velocità limite simulata 9,90 m/s', (function () { var v = rk4(function (_, z) { return [G - 0.01 / 0.1 * z[0] * z[0]]; }, [0], 0, 30, 30000)[0]; return vicino(v, 9.9045, 1e-4); })() && giusta('b3-Q14') === '9,90 m/s');
t('Q15: distanza simulata 50 m', (function () { var y = rk4(function (_, z) { return [z[1], -100 / 500 * z[1]]; }, [0, 10], 0, 200, 40000); return vicino(y[0], 50, 1e-6); })() && giusta('b3-Q15') === '50 m');
t('Q16: 2T = mg', giusta('b3-Q16') === 'mg/2');
t('Q17: massa variabile ⇒ F = dp/dt', giusta('b3-Q17') === 'perché la massa cambia: vale F = dp/dt');

/* ---------- scheda ---------- */
// es. 1: tempo lungo la corda simulato per vari B
(function () {
 var R = 1.7, tempi = [];
 [10, 40, 80, 120, 170, 200, 260, 330].forEach(function (deg) { // B sulla circonferenza (centro in (0, 0), A = (0, R))
  var B = [R * Math.sin(deg * PI / 180), R * Math.cos(deg * PI / 180)], d = [B[0], B[1] - R], L = Math.hypot(d[0], d[1]), acc = G * (-d[1]) / L;
  var s = [0, 0], tt = 0, h = 1e-5; while (s[0] < L) { s = rk4(function () { return [s[1], acc]; }, s, 0, h, 1); tt += h; }
  tempi.push(tt);
 });
 t('S4.1: tempo simulato uguale per ogni B e = 2√(R/g)', tempi.every(function (x) { return vicino(x, 2 * Math.sqrt(R / G), 1e-3); }) && giusta('b3-S4.1') === 't = 2√(R/g), qualunque sia B', tempi.map(function (x) { return x.toFixed(4); }).join(' '));
})();
// es. 2: tempo totale, minimo numerico
(function () {
 var okk = true;
 [[1, 5], [2, 4], [3, 20]].forEach(function (c) { var h = c[0], OB = c[1];
  var T = function (x) { var L = Math.hypot(h, x), a = G * h / L, t1 = Math.sqrt(2 * L / a), v = a * t1; return t1 + (OB - x) / v; };
  var xm = argmin(T, 0.01, OB, 20000); if (!vicino(xm, h * Math.sqrt(3) / 3, 1e-5)) okk = false; });
 t('S4.2: minimo numerico in x = h√3/3', okk && giusta('b3-S4.2') === 'x = h√3/3');
})();
// es. 3: forze sui giunti con due masse diverse delle locomotive
(function () {
 var risultati = [8e4, 2e5].map(function (ML) {
  var masse = [ML].concat(Array(10).fill(46000)).concat([ML]), a = 0.5, F = masse.reduce(function (s, x) { return s + x; }, 0) * a / 2, T = [];
  for (var k = 1; k <= 11; k++) { var dietro = masse.slice(k).reduce(function (s, x) { return s + x; }, 0); T.push(dietro * a - F); } // > 0 trazione
  return T; });
 var attesi = [115, 92, 69, 46, 23, 0, -23, -46, -69, -92, -115];
 t('S4.3: giunti = ±115, ±92 … 0 kN, indipendenti dalla massa delle locomotive', risultati.every(function (T) { return T.every(function (x, i) { return Math.abs(x / 1000 - attesi[i]) < 1e-9; }); }) && giusta('b3-S4.3').indexOf('1°: 115 kN in trazione') === 0);
})();
// es. 4: motoscafo
(function () {
 var m = 400, r = 80, v0 = 12, f = function (_, z) { return [z[1], -r / m * z[1]]; };
 var y = rk4(f, [0, v0], 0, 3, 3000);
 t('S4.4a: v(t) = v₀e^(−rt/m), mai nulla', vicino(y[1], v0 * Math.exp(-r * 3 / m), 1e-9) && giusta('b3-S4.4a').indexOf('sempre') === 0);
 formule('b3-S4.4b', { 'v = v₀ − rs/m': function (p) { return p.v0 - p.r * p.s / p.m; }, 'v = v₀e^(−rs/m)': function (p) { return p.v0 * Math.exp(-p.r * p.s / p.m); }, 'v = v₀√(1 − 2rs/(mv₀))': function (p) { return p.v0 * Math.sqrt(1 - 2 * p.r * p.s / (p.m * p.v0)); }, 'v = v₀/(1 + rs/m)': function (p) { return p.v0 / (1 + p.r * p.s / p.m); } },
  function () { var p = { m: rnd(100, 900), r: rnd(20, 200), v0: rnd(2, 20) }; p.T = rnd(0.2, 3) * p.m / p.r; var z = rk4(function (_, w) { return [w[1], -p.r / p.m * w[1]]; }, [0, p.v0], 0, p.T, 4000); p.s = z[0]; p.v = z[1]; return p; },
  function (p) { return p.v; }, 1e-6);
 formule('b3-S4.4c', { 's_max = mv₀/r': function (p) { return p.m * p.v0 / p.r; }, 'infinita': function () { return Infinity; }, 's_max = mv₀/(2r)': function (p) { return p.m * p.v0 / (2 * p.r); }, 's_max = mv₀²/r': function (p) { return p.m * p.v0 * p.v0 / p.r; } },
  function () { return { m: rnd(100, 900), r: rnd(20, 200), v0: rnd(2, 20) }; },
  function (p) { return rk4(function (_, w) { return [w[1], -p.r / p.m * w[1]]; }, [0, p.v0], 0, 40 * p.m / p.r, 40000)[0]; }, 1e-6);
 formule('b3-S4.4d', { '⟨v⟩ = v₀(n − 1)/(n ln n)': function (p) { return p.v0 * (p.n - 1) / (p.n * Math.log(p.n)); }, '⟨v⟩ = v₀(n + 1)/(2n)': function (p) { return p.v0 * (p.n + 1) / (2 * p.n); }, '⟨v⟩ = v₀/ln n': function (p) { return p.v0 / Math.log(p.n); }, '⟨v⟩ = v₀(n − 1)/n': function (p) { return p.v0 * (p.n - 1) / p.n; } },
  function () { return { m: rnd(100, 900), r: rnd(20, 200), v0: rnd(2, 20), n: rnd(1.5, 10) }; },
  function (p) { var f2 = function (_, w) { return [w[1], -p.r / p.m * w[1]]; }, tn = bis(function (tt) { return rk4(f2, [0, p.v0], 0, tt, 400)[1] - p.v0 / p.n; }, 1e-6, 50 * p.m / p.r); return rk4(f2, [0, p.v0], 0, tn, 4000)[0] / tn; }, 1e-5);
})();
// es. 5: motore F e resistenza bv² con b = F/U²
(function () {
 function corsa(p) { var b2 = p.F / (p.U * p.U), f = function (_, w) { return [w[1], (p.F - b2 * w[1] * w[1]) / p.M]; }; var tt = bis(function (x) { return rk4(f, [0, 0], 0, x, 400)[1] - p.U / 2; }, 1e-6, 10 * p.M * p.U / p.F); return { t: tt, s: rk4(f, [0, 0], 0, tt, 4000)[0] }; }
 var gen = function () { return { M: rnd(500, 2000), F: rnd(1000, 8000), U: rnd(10, 60) }; };
 formule('b3-S4.5a', { 't = (ln 3/2)·MU/F': function (p) { return Math.log(3) / 2 * p.M * p.U / p.F; }, 't = MU/(2F)': function (p) { return p.M * p.U / (2 * p.F); }, 't = ln 2·MU/F': function (p) { return Math.log(2) * p.M * p.U / p.F; }, 't = (ln 3/2)·MU²/F': function (p) { return Math.log(3) / 2 * p.M * p.U * p.U / p.F; } }, gen, function (p) { return corsa(p).t; }, 1e-5);
 formule('b3-S4.5b', { 's = (ln(4/3)/2)·MU²/F': function (p) { return Math.log(4 / 3) / 2 * p.M * p.U * p.U / p.F; }, 's = (ln 3/2)·MU²/F': function (p) { return Math.log(3) / 2 * p.M * p.U * p.U / p.F; }, 's = MU²/(8F)': function (p) { return p.M * p.U * p.U / (8 * p.F); }, 's = ln 2·MU²/F': function (p) { return Math.log(2) * p.M * p.U * p.U / p.F; } }, gen, function (p) { return corsa(p).s; }, 1e-5);
})();
// es. 6 e 7: forza kV²
formule('b3-S4.6', { 't = m/(kV₀)': function (p) { return p.m / (p.k * p.V); }, 't = m ln 2/(kV₀)': function (p) { return p.m * Math.log(2) / (p.k * p.V); }, 't = 2m/(kV₀)': function (p) { return 2 * p.m / (p.k * p.V); }, 't = m/(2kV₀)': function (p) { return p.m / (2 * p.k * p.V); } },
 function () { return { m: rnd(0.005, 0.05), k: rnd(1e-4, 1e-2), V: rnd(100, 600) }; },
 function (p) { var f = function (_, w) { return [-p.k / p.m * w[0] * w[0]]; }; return bis(function (tt) { return rk4(f, [p.V], 0, tt, 400)[0] - p.V / 2; }, 1e-9, 100 * p.m / (p.k * p.V)); }, 1e-5);
formule('b3-S4.7', { 't = H(V₀ − V₁)/(V₀V₁ ln(V₀/V₁))': function (p) { return p.H * (p.V0 - p.V1) / (p.V0 * p.V1 * Math.log(p.V0 / p.V1)); }, 't = 2H/(V₀ + V₁)': function (p) { return 2 * p.H / (p.V0 + p.V1); }, 't = H/√(V₀V₁)': function (p) { return p.H / Math.sqrt(p.V0 * p.V1); }, 't = H ln(V₀/V₁)/(V₀ − V₁)': function (p) { return p.H * Math.log(p.V0 / p.V1) / (p.V0 - p.V1); } },
 function () { var p = { V0: rnd(200, 800), km: rnd(5, 50), H: 0 }; p.T = rnd(0.2, 2) / (p.km * p.V0); var z = rk4(function (_, w) { return [w[1], -p.km * w[1] * w[1]]; }, [0, p.V0], 0, p.T, 4000); p.H = z[0]; p.V1 = z[1]; return p; },
 function (p) { return p.T; }, 1e-6);
// es. 8: lancio verticale con kv², simulato salita e discesa
formule('b3-S4.8', { 'V₁ = V₀/√(1 + kV₀²/(mg))': function (p) { return p.V0 / Math.sqrt(1 + p.k * p.V0 * p.V0 / (p.m * G)); }, 'V₁ = V₀': function (p) { return p.V0; }, 'V₁ = V₀/(1 + kV₀²/(mg))': function (p) { return p.V0 / (1 + p.k * p.V0 * p.V0 / (p.m * G)); }, 'V₁ = V₀√(1 − kV₀²/(mg))': function (p) { return p.V0 * Math.sqrt(1 - p.k * p.V0 * p.V0 / (p.m * G)); } },
 function () { return { m: rnd(0.05, 1), k: rnd(1e-4, 5e-3), V0: rnd(5, 30) }; },
 function (p) { var y = [0, p.V0], h = 1e-4, n; for (;;) { n = rk4(function (_, w) { return [w[1], -G - Math.sign(w[1]) * p.k / p.m * w[1] * w[1]]; }, y, 0, h, 1); if (n[0] < 0 && n[1] < 0) { var fr = y[0] / (y[0] - n[0]); return Math.abs(y[1] + fr * (n[1] - y[1])); } y = n; } }, 2e-4);
// es. 9: sistema lineare. Incognite: a₁, a₂, a₃, T, T₃
formule('b3-S4.9', { 'a₁ = g(4m₁m₂ + m₃(m₁ − m₂))/(4m₁m₂ + m₃(m₁ + m₂))': function (p) { return G * (4 * p.m1 * p.m2 + p.m3 * (p.m1 - p.m2)) / (4 * p.m1 * p.m2 + p.m3 * (p.m1 + p.m2)); }, 'a₁ = g(m₁ − m₂)/(m₁ + m₂)': function (p) { return G * (p.m1 - p.m2) / (p.m1 + p.m2); }, 'a₁ = g(m₁ + m₂)/(m₁ + m₂ + m₃)': function (p) { return G * (p.m1 + p.m2) / (p.m1 + p.m2 + p.m3); }, 'a₁ = g(4m₁m₂ − m₃(m₁ − m₂))/(4m₁m₂ + m₃(m₁ + m₂))': function (p) { return G * (4 * p.m1 * p.m2 - p.m3 * (p.m1 - p.m2)) / (4 * p.m1 * p.m2 + p.m3 * (p.m1 + p.m2)); } },
 function () { return { m1: rnd(0.5, 5), m2: rnd(0.5, 5), m3: rnd(0.5, 5) }; },
 function (p) { //  m₁a₁ + T = m₁g; m₂a₂ + T = m₂g; m₃a₃ − T₃ = 0; T₃ − 2T = 0; a₁ + a₂ − 2a₃ = 0
  return gauss([[p.m1, 0, 0, 1, 0], [0, p.m2, 0, 1, 0], [0, 0, p.m3, 0, -1], [0, 0, 0, -2, 1], [1, 1, -2, 0, 0]], [p.m1 * G, p.m2 * G, 0, 0, 0])[0]; }, 1e-9);
// es. 10
(function () {
 var m = 2, F0 = 3, w = 1.3, f = function (tt, z) { return [z[1], F0 * Math.cos(w * tt) / m]; };
 var tf = bis(function (tt) { return rk4(f, [0, 0], 0, tt, 2000)[1]; }, 0.5 * PI / w, 1.5 * PI / w), z = rk4(f, [0, 0], 0, tf, 20000);
 var vmax = 0; for (var i = 1; i < 400; i++) vmax = Math.max(vmax, rk4(f, [0, 0], 0, tf * i / 400, 400)[1]);
 t('S4.10: si ferma in π/ω dopo 2F₀/(mω²); v_max = F₀/(mω) (simulazione)', vicino(tf, PI / w, 1e-6) && vicino(z[0], 2 * F0 / (m * w * w), 1e-6) && vicino(vmax, F0 / (m * w), 1e-4) && giusta('b3-S4.10') === 't = π/ω; s = 2F₀/(mω²); v_max = F₀/(mω)');
})();
// es. 11: data F, si simula e si trova il tempo in cui lo spostamento relativo vale L
formule('b3-S4.11', { 'F = 2LmM/((M − m)t²)': function (p) { return 2 * p.L * p.m * p.M / ((p.M - p.m) * p.t * p.t); }, 'F = 2LmM/((M + m)t²)': function (p) { return 2 * p.L * p.m * p.M / ((p.M + p.m) * p.t * p.t); }, 'F = 2L(M − m)/t²': function (p) { return 2 * p.L * (p.M - p.m) / (p.t * p.t); }, 'F = Lm M/((M − m)t²)': function (p) { return p.L * p.m * p.M / ((p.M - p.m) * p.t * p.t); } },
 function () { var p = { M: rnd(1, 5), L: rnd(0.3, 2) }; p.m = p.M * rnd(0.1, 0.8); p.F = p.m * G * rnd(0.1, 0.9); var f = function (_, z) { return [z[2], z[3], G - p.F / p.M, G - p.F / p.m]; }; p.t = bis(function (tt) { var z = rk4(f, [0, 0, 0, 0], 0, tt, 200); return z[0] - z[1] - p.L; }, 1e-6, 100); return p; },
 function (p) { return p.F; }, 1e-6);
// es. 12: sistema lineare con y₂ = −2y₁. Incognite ÿ₁, ÿ₂, T₁, T₂
formule('b3-S4.12', { 't = √(2L(4 + η)/(3g(2 − η))) ≈ 1,4 s': function (p) { return Math.sqrt(2 * p.L * (4 + p.eta) / (3 * G * (2 - p.eta))); }, 't = √(2L/g) ≈ 0,45 s': function (p) { return Math.sqrt(2 * p.L / G); }, 't = √(2L(4 + η)/(g(2 − η))) ≈ 2,4 s': function (p) { return Math.sqrt(2 * p.L * (4 + p.eta) / (G * (2 - p.eta))); }, 't = √(2L(2 + η)/(3g(2 − η))) ≈ 1,1 s': function (p) { return Math.sqrt(2 * p.L * (2 + p.eta) / (3 * G * (2 - p.eta))); } },
 function () { return { eta: rnd(0.2, 1.9), L: rnd(0.2, 2) }; },
 function (p) { // ηm ÿ₁ − T₁ = −ηmg ; m ÿ₂ − T₂ = −mg ; T₁ − 2T₂ = 0 ; 2ÿ₁ + ÿ₂ = 0   (m = 1)
  var x = gauss([[p.eta, 0, -1, 0], [0, 1, 0, -1], [0, 0, 1, -2], [2, 1, 0, 0]], [-p.eta * G, -G, 0, 0]), ar = x[0] - x[1];
  return Math.sqrt(2 * p.L / ar); }, 1e-9);
(function () { var x = Math.sqrt(2 * 1 * (4 + 1.8) / (3 * G * 0.2)); t('S4.12: con η = 1,8 e L = 1 m viene 1,40 s', vicino(x, 1.404, 1e-3)); })();
// es. 13: integrazione in s
(function () {
 var a = 0.7, s1 = 1.9, z = rk4(function (s, w) { return [2 * G / 3 * Math.cos(a * s)]; }, [0], 0, s1, 4000); // d(v²)/ds = 2(g/3)cos(as)
 t('S4.13: v² integrata = (2g/3a) sin α', vicino(Math.sqrt(z[0]), Math.sqrt(2 * G * Math.sin(a * s1) / (3 * a)), 1e-8) && giusta('b3-S4.13') === 'v = √(2g sin α/(3a))');
})();
// es. 14
(function () {
 var gen = function () { var p = { m: rnd(0.5, 5), k: rnd(1, 20), al: rnd(0.2, 1.3) }; p.t0 = bis(function (tt) { return p.k * tt * Math.sin(p.al) - p.m * G; }, 0, 1e4); var z = rk4(function (tt, w) { return [w[1], p.k * tt * Math.cos(p.al) / p.m]; }, [0, 0], 0, p.t0, 4000); p.s = z[0]; p.v = z[1]; return p; };
 var S = Math.sin, C = Math.cos;
 formule('b3-S4.14a', { 'v = mg² cos α/(2k sin²α)': function (p) { return p.m * G * G * C(p.al) / (2 * p.k * S(p.al) * S(p.al)); }, 'v = mg² cos α/(k sin²α)': function (p) { return p.m * G * G * C(p.al) / (p.k * S(p.al) * S(p.al)); }, 'v = mg cos α/(2k sin α)': function (p) { return p.m * G * C(p.al) / (2 * p.k * S(p.al)); }, 'v = mg²/(2k sin α)': function (p) { return p.m * G * G / (2 * p.k * S(p.al)); } }, gen, function (p) { return p.v; }, 1e-6);
 formule('b3-S4.14b', { 's = m²g³ cos α/(6k² sin³α)': function (p) { return p.m * p.m * Math.pow(G, 3) * C(p.al) / (6 * p.k * p.k * Math.pow(S(p.al), 3)); }, 's = m²g³ cos α/(2k² sin³α)': function (p) { return p.m * p.m * Math.pow(G, 3) * C(p.al) / (2 * p.k * p.k * Math.pow(S(p.al), 3)); }, 's = m²g² cos α/(6k sin²α)': function (p) { return p.m * p.m * G * G * C(p.al) / (6 * p.k * S(p.al) * S(p.al)); }, 's = m²g³/(6k² sin²α)': function (p) { return p.m * p.m * Math.pow(G, 3) / (6 * p.k * p.k * S(p.al) * S(p.al)); } }, gen, function (p) { return p.s; }, 1e-6);
})();
// es. 15: forza rotante, integrata nel piano
(function () {
 var gen = function () { return { m: rnd(0.5, 3), F: rnd(1, 10), w: rnd(0.5, 3), tt: rnd(0.1, 6) }; };
 var mf = function (p, T, n) { return rk4(function (tt, z) { return [z[2], z[3], p.F * Math.cos(p.w * tt) / p.m, p.F * Math.sin(p.w * tt) / p.m, Math.hypot(z[2], z[3])]; }, [0, 0, 0, 0, 0], 0, T, n || 4000); };
 formule('b3-S4.15a', { '|v| = 2F|sin(ωt/2)|/(mω)': function (p) { return 2 * p.F * Math.abs(Math.sin(p.w * p.tt / 2)) / (p.m * p.w); }, '|v| = F|sin ωt|/(mω)': function (p) { return p.F * Math.abs(Math.sin(p.w * p.tt)) / (p.m * p.w); }, '|v| = Ft/m': function (p) { return p.F * p.tt / p.m; }, '|v| = F(1 − cos ωt)/(mω)': function (p) { return p.F * (1 - Math.cos(p.w * p.tt)) / (p.m * p.w); } },
  gen, function (p) { var z = mf(p, p.tt); return Math.hypot(z[2], z[3]); }, 1e-6);
 formule('b3-S4.15b', { 's = 8F/(mω²)': function (p) { return 8 * p.F / (p.m * p.w * p.w); }, 's = 4F/(mω²)': function (p) { return 4 * p.F / (p.m * p.w * p.w); }, 's = 2πF/(mω²)': function (p) { return 2 * PI * p.F / (p.m * p.w * p.w); }, 's = 0': function () { return 0; } },
  gen, function (p) { return mf(p, 2 * PI / p.w, 20000)[4]; }, 1e-6);
 formule('b3-S4.15c', { '4F/(πmω)': function (p) { return 4 * p.F / (PI * p.m * p.w); }, '2F/(mω)': function (p) { return 2 * p.F / (p.m * p.w); }, '0': function () { return 0; }, 'F/(mω)': function (p) { return p.F / (p.m * p.w); } },
  gen, function (p) { return mf(p, 2 * PI / p.w, 20000)[4] / (2 * PI / p.w); }, 1e-6);
})();
// es. 16: incognite a₁..a₄, p̈, q̈, Tₐ, T_b, T_u
formule('b3-S4.16', { 'a₁ = g − 4g m₂m₃m₄/S': function (p) { return G - 4 * G * p.m2 * p.m3 * p.m4 / p.S; }, 'a₁ = g − 4g m₁m₂m₃/S': function (p) { return G - 4 * G * p.m1 * p.m2 * p.m3 / p.S; }, 'a₁ = g − 2g m₂m₃m₄/S': function (p) { return G - 2 * G * p.m2 * p.m3 * p.m4 / p.S; }, 'a₁ = g(m₁ − m₂)/(m₁ + m₂)': function (p) { return G * (p.m1 - p.m2) / (p.m1 + p.m2); } },
 function () { var p = { m1: rnd(0.5, 5), m2: rnd(0.5, 5), m3: rnd(0.5, 5), m4: rnd(0.5, 5) }; p.S = p.m1 * p.m2 * p.m3 + p.m2 * p.m3 * p.m4 + p.m3 * p.m4 * p.m1 + p.m4 * p.m1 * p.m2; return p; },
 function (p) { //        a1 a2 a3 a4  p  q  Ta Tb Tu
  var A = [[p.m1, 0, 0, 0, 0, 0, 1, 0, 0], [0, p.m2, 0, 0, 0, 0, 1, 0, 0], [0, 0, p.m3, 0, 0, 0, 0, 1, 0], [0, 0, 0, p.m4, 0, 0, 0, 1, 0],
   [1, 1, 0, 0, -2, 0, 0, 0, 0], [0, 0, 1, 1, 0, -2, 0, 0, 0], [0, 0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 2, 0, -1], [0, 0, 0, 0, 0, 0, 0, 2, -1]];
  return gauss(A, [p.m1 * G, p.m2 * G, p.m3 * G, p.m4 * G, 0, 0, 0, 0, 0])[0]; }, 1e-9);
// es. 17: doppio piano inclinato mobile. Incognite A, s̈ (m₁ scende lungo il lato sinistro), T, N₁, N₂
function cuneo(p) {
 var S = Math.sin(p.al), C = Math.cos(p.al);
 // m₁: accelerazione (A − s̈C, −s̈S); forze: T(C, S) + N₁(−S, C) + (0, −m₁g)
 // m₂: accelerazione (A − s̈C, +s̈S); forze: T(−C, S) + N₂(S, C) + (0, −m₂g)
 // cuneo: M A = N₁S − N₂S  (le forze della fune sulla carrucola hanno componenti x opposte)
 //        A        s̈          T    N1   N2
 var M = [[p.m1, -p.m1 * C, -C, S, 0], [0, -p.m1 * S, -S, -C, 0], [p.m2, -p.m2 * C, C, 0, -S], [0, p.m2 * S, -S, 0, -C], [p.M, 0, 0, -S, S]];
 var x = gauss(M, [0, -p.m1 * G, 0, -p.m2 * G, 0]); return { A: x[0], s: x[1], T: x[2], N1: x[3], N2: x[4] };
}
var genC = function () { return { m1: rnd(0.5, 5), m2: rnd(0.5, 5), M: rnd(1, 10), al: rnd(0.2, 1.3) }; };
formule('b3-S4.17a', { 'Aₓ = g sin α cos α (m₁ − m₂)/(M + (m₁ + m₂)sin²α)': function (p) { var S = Math.sin(p.al); return G * S * Math.cos(p.al) * (p.m1 - p.m2) / (p.M + (p.m1 + p.m2) * S * S); }, 'Aₓ = g sin α cos α (m₁ − m₂)/(M + m₁ + m₂)': function (p) { return G * Math.sin(p.al) * Math.cos(p.al) * (p.m1 - p.m2) / (p.M + p.m1 + p.m2); }, 'Aₓ = 0: le due masse si compensano': function () { return 0; }, 'Aₓ = −g sin α cos α (m₁ − m₂)/(M + (m₁ + m₂)sin²α)': function (p) { var S = Math.sin(p.al); return -G * S * Math.cos(p.al) * (p.m1 - p.m2) / (p.M + (p.m1 + p.m2) * S * S); } },
 genC, function (p) { return cuneo(p).A; }, 1e-9);
formule('b3-S4.17b', { 'T = 2m₁m₂g sin α/(m₁ + m₂)': function (p) { return 2 * p.m1 * p.m2 * G * Math.sin(p.al) / (p.m1 + p.m2); }, 'T = 2m₁m₂g/(m₁ + m₂)': function (p) { return 2 * p.m1 * p.m2 * G / (p.m1 + p.m2); }, 'T = 2m₁m₂g sin α/(m₁ + m₂ + M)': function (p) { return 2 * p.m1 * p.m2 * G * Math.sin(p.al) / (p.m1 + p.m2 + p.M); }, 'T = m₁g sin α': function (p) { return p.m1 * G * Math.sin(p.al); } },
 genC, function (p) { return cuneo(p).T; }, 1e-9);
t('S4.17: quantità di moto orizzontale conservata e normali positive', [1, 2, 3, 4, 5].every(function () { var p = genC(), r = cuneo(p), ax = r.A - r.s * Math.cos(p.al); return Math.abs(p.M * r.A + (p.m1 + p.m2) * ax) < 1e-9 && r.N1 > 0 && r.N2 > 0; }));

/* ---------- compito ---------- */
(function () {
 var m = 1.3, L = 1, s30 = 0.5, c30 = Math.sqrt(3) / 2;
 // B = (L/2, −L c30), C = (3L/2, −L c30), A = (0, 0), D = (2L, 0): AB = CD = L, BC = L orizzontale
 var A = [0, 0], B = [L * s30, -L * c30], C = [L + L * s30, -L * c30], D = [2 * L, 0];
 function u(p, q) { var d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; }
 // equilibrio in B: T_AB u(B→A) + T_BC u(B→C) + (0, −mg) = 0
 var uBA = u(B, A), uBC = u(B, C), x = gauss([[uBA[0], uBC[0]], [uBA[1], uBC[1]]], [0, m * G]), TBC = x[1];
 // in C: T_BC u(C→B) + T_CD u(C→D) + F = 0 con T_CD ≥ 0: F = −T_BC u(C→B) − T_CD u(C→D); |F| minimo su T_CD ≥ 0
 var uCB = u(C, B), uCD = u(C, D), Fm = function (Tcd) { return Math.hypot(-TBC * uCB[0] - Tcd * uCD[0], -TBC * uCB[1] - Tcd * uCD[1]); };
 var Tb = argmin(Fm, 0, 10 * m * G, 100000), F = [-TBC * uCB[0] - Tb * uCD[0], -TBC * uCB[1] - Tb * uCD[1]];
 var perp = Math.abs(F[0] * uCD[0] + F[1] * uCD[1]) / Fm(Tb), ang = Math.atan2(F[1], F[0]) * 180 / PI;
 t('A2-1718: |F| minimo = mg/2, perpendicolare a CD, 30° sotto l\'orizzontale verso D', vicino(Fm(Tb), m * G / 2, 1e-6) && perp < 1e-5 && vicino(ang, -30, 1e-4) && vicino(TBC, m * G / Math.sqrt(3), 1e-9) && giusta('ex-A2-1718-1') === '|F| = mg/2, perpendicolare a CD (30° sotto l\'orizzontale, verso D)', Fm(Tb) / (m * G) + ' ' + ang);
 })();

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
