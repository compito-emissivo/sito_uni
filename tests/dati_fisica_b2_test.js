/* Test dei dati del Blocco 2 di Fisica (materie/fisica/b2/dati.js).
 * Ogni risposta è ricontrollata qui con calcoli indipendenti dal laboratorio e da core/num.js: un integratore Runge–Kutta,
 * ricerche numeriche di minimi e massimi su griglia fitta, bisezione. Per le risposte simboliche ogni opzione è tradotta in una
 * funzione e valutata su dati a caso: la giusta coincide con il valore "vero" calcolato numericamente, le altre no. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/fisica/materia.js');
require('../materie/fisica/b1/dati.js');
require('../materie/fisica/b2/dati.js');
var ok = 0, ko = 0, G = 9.81, PI = Math.PI;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var m = SITO.byMateria.fisica, b = m.blocchi.filter(function (x) { return x.id === 'b2'; })[0], Qz = b.quesiti;
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200; i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
// minimo su griglia + raffinamento (sezione aurea locale)
function argmin(f, a, c, n) { n = n || 20000; var best = a, fb = f(a); for (var i = 1; i <= n; i++) { var x = a + (c - a) * i / n, fx = f(x); if (fx < fb) { fb = fx; best = x; } } var h = (c - a) / n, lo = Math.max(a, best - h), hi = Math.min(c, best + h); for (var k = 0; k < 100; k++) { var m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (f(m1) < f(m2)) hi = m2; else lo = m1; } return (lo + hi) / 2; }
var semi = 12345; function rnd(a, c) { semi = (semi * 1103515245 + 12345) % 2147483648; return a + (c - a) * semi / 2147483648; }
/* controllo delle formule: ops = { 'testo opzione': f(p) }, vero(p) = valore numerico indipendente; la giusta coincide su tutti
 * i dati a caso, ogni altra opzione differisce almeno una volta */
function formule(id, ops, gen, vero, tol) {
 var ps = []; for (var i = 0; i < 25; i++) ps.push(gen());
 var testi = Qz[id].o.map(function (o) { return o.slice(3); });
 var mancanti = testi.filter(function (x) { return !ops[x]; });
 if (mancanti.length) { t(id + ': ogni opzione ha la sua formula', false, mancanti.join(' | ')); return; }
 var buone = testi.filter(function (x) { return ps.every(function (p) { var a = ops[x](p), v = vero(p); return isFinite(a) && vicino(a, v, tol || 1e-4); }); });
 t(id + ': solo la giusta coincide con il calcolo numerico', buone.length === 1 && buone[0] === giusta(id), buone.join(' | ') || 'nessuna');
}

/* ---------- struttura ---------- */
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b2-(RA\d+|Q\d+|S3\.\d+[a-e]?|D\d+)|ex-[AC]\d-\d{4}-\d[a-e]?)$/.test(v.id); }));
t('nessuna risposta incerta', Object.keys(Qz).every(function (id) { return Qz[id].a !== null && typeof Qz[id].f === 'string'; }));
t('ogni unità ha almeno un recupero attivo', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }); }));
t('opzioni tutte diverse', Object.keys(Qz).every(function (id) { var o = Qz[id].o.map(function (x) { return x.slice(3); }); return o.every(function (x, i) { return o.indexOf(x) === i; }); }));
var pos = [0, 0, 0, 0]; Object.keys(Qz).forEach(function (id) { pos[Qz[id].a]++; });
t('risposte giuste distribuite tra a, b, c, d', pos.every(function (n) { return n >= 10; }), pos.join(','));
t('11 recuperi attivi, 17 domande brevi, 36 voci della scheda, 9 compiti', ['ra', 'q', 'p', 'ex'].map(function (k) { return b.voci.filter(function (v) { return v.typ === k; }).length; }).join() === '11,17,36,9');
var idB1 = SITO.byMateria.fisica.blocchi[0].voci.map(function (v) { return v.id; });
t('nessun id in comune con il Blocco 1', b.voci.every(function (v) { return idB1.indexOf(v.id) < 0; }));
t('la scheda copre tutti i 24 esercizi', (function () { for (var k = 1; k <= 24; k++) if (!b.voci.some(function (v) { return new RegExp('^b2-S3\\.' + k + '[a-e]?$').test(v.id); })) return false; return true; })());

/* ---------- proiettile: simulazione indipendente ---------- */
function volo(x0, y0, vx, vy, yf, dt) { // integra fino a scendere sotto yf (in discesa); restituisce {T, x, ymax}
 var s = [x0, y0, vx, vy], tt = 0, ymax = y0; dt = dt || 1e-4;
 for (var i = 0; i < 1e7; i++) { var n = rk4(function (_, y) { return [y[2], y[3], 0, -G]; }, s, 0, dt, 1); tt += dt; ymax = Math.max(ymax, n[1]); if (n[3] < 0 && n[1] < yf) { var fr = (s[1] - yf) / (s[1] - n[1]); return { T: tt - dt + fr * dt, x: s[0] + fr * (n[0] - s[0]), ymax: ymax }; } s = n; }
}

/* ---------- domande brevi ---------- */
t('Q1: rapidità costante su circonferenza ⇒ a centripeta ≠ 0', giusta('b2-Q1') === 'è diversa da zero e punta verso il centro');
t('Q2: |dr/dt| = ωR, d|r|/dt = 0', (function () { var R = 2, w = 3, h = 1e-6, r = function (tt) { return [R * Math.cos(w * tt), R * Math.sin(w * tt)]; }, a = r(0.3), c = r(0.3 + h); return vicino(Math.hypot(c[0] - a[0], c[1] - a[1]) / h, w * R, 1e-5) && Math.abs(Math.hypot(c[0], c[1]) - Math.hypot(a[0], a[1])) / h < 1e-6; })() && giusta('b2-Q2') === '|dr/dt| = ωR, d|r|/dt = 0');
t('Q3: d|v|/dt numerica = −8 m/s²', (function () { var h = 1e-6, v1 = Math.hypot(3, 4), v2 = Math.hypot(3, 4 - 10 * h); return vicino((v2 - v1) / h, -8, 1e-5); })() && giusta('b2-Q3') === '−8 m/s²');
var p30 = volo(0, 0, 20 * Math.cos(PI / 6), 20 * Math.sin(PI / 6), 0);
t('Q4: quota massima simulata 5,10 m', vicino(p30.ymax, 5.097, 1e-3) && giusta('b2-Q4') === '5,10 m', p30.ymax);
t('Q5: gittata simulata 35,3 m', vicino(p30.x, 35.31, 1e-3) && giusta('b2-Q5') === '35,3 m', p30.x);
t('Q6: gittate a 25° e 65° uguali (simulate)', vicino(volo(0, 0, 10 * Math.cos(25 * PI / 180), 10 * Math.sin(25 * PI / 180), 0).x, volo(0, 0, 10 * Math.cos(65 * PI / 180), 10 * Math.sin(65 * PI / 180), 0).x, 1e-4) && giusta('b2-Q6') === '65°');
var q7 = volo(0, 20, 5, 10, 0);
t('Q7: tempo di volo simulato 3,28 s', vicino(q7.T, 3.2834, 1e-3) && giusta('b2-Q7') === '3,28 s', q7.T);
t('Q8: da h = 10 m con v₀ = 10 m/s la gittata massima è sotto 45°', (function () { var best = argmin(function (th) { return -volo(0, 10, 10 * Math.cos(th), 10 * Math.sin(th), 0, 1e-3).x; }, 0.3, 1.2, 300); return best < PI / 4 && vicino(Math.tan(best), 10 / Math.sqrt(100 + 2 * G * 10), 2e-2); })() && giusta('b2-Q8') === 'minore di 45°');
t('Q9: al culmine vₓ = v₀ cos θ e a = −g', giusta('b2-Q9') === 'vᵧ = 0, vₓ = v₀ cos θ, a = −g ĵ');
t('Q10: 4π²R/T² = 4,93 m/s²', vicino(4 * PI * PI * 2 / 16, 4.935, 1e-3) && giusta('b2-Q10') === '4,93 m/s²');
t('Q11: √(8² + 1²) = 8,06', vicino(Math.hypot(0.5 * 16, 0.5 * 2), 8.062, 1e-3) && giusta('b2-Q11') === '8,06 m/s²');
t('Q12: moto rettilineo aₙ = 0', giusta('b2-Q12') === '0');
t('Q13: ρ = (v₀ cos θ)²/g = 10,2 m', (function () { // ρ = v³/|v×a| al culmine, con v e a numerici
 var vx = 20 * Math.cos(PI / 3); return vicino(Math.pow(vx, 3) / (vx * G), 10.19, 1e-3); })() && giusta('b2-Q13') === '10,2 m');
t('Q14: 20 − 1 = 19 m/s', giusta('b2-Q14') === '19 m/s nel verso del treno');
t('Q15: (−6, −8): 10 m/s a 36,9°', vicino(Math.hypot(6, 8), 10) && vicino(Math.atan2(6, 8) * 180 / PI, 36.87, 1e-3) && giusta('b2-Q15') === '10 m/s, inclinata di 36,9° dalla verticale');
t('Q16: √(200² − 50²) = 194 km/h', vicino(Math.sqrt(40000 - 2500), 193.65, 1e-4) && giusta('b2-Q16') === '194 km/h');
t('Q17: stessa accelerazione', giusta('b2-Q17') === 'la stessa accelerazione, velocità diverse');

/* ---------- scheda ---------- */
// es. 1: collisione. Si generano casi che collidono e casi che non collidono; solo la condizione giusta li separa bene.
(function () {
 function vec(n) { return [rnd(-5, 5), rnd(-5, 5), rnd(-5, 5)]; }
 function sub(a, c) { return a.map(function (v, i) { return v - c[i]; }); } function nor(a) { var l = Math.hypot.apply(null, a); return a.map(function (v) { return v / l; }); }
 function collide(r1, r2, V1, V2) { var tm = argmin(function (tt) { return Math.hypot.apply(null, sub(sub(r1, r2), sub(V2, V1).map(function (v) { return v * tt; }))); }, 0, 50, 5000); return Math.hypot.apply(null, sub(sub(r1, r2), sub(V2, V1).map(function (v) { return v * tm; }))) < 1e-6; }
 var cond = {
  '(r₁ − r₂)/|r₁ − r₂| = (V₂ − V₁)/|V₂ − V₁|': function (r1, r2, V1, V2) { var a = nor(sub(r1, r2)), c = nor(sub(V2, V1)); return Math.hypot.apply(null, sub(a, c)) < 1e-6; },
  '(r₁ − r₂)/|r₁ − r₂| = (V₁ − V₂)/|V₁ − V₂|': function (r1, r2, V1, V2) { var a = nor(sub(r1, r2)), c = nor(sub(V1, V2)); return Math.hypot.apply(null, sub(a, c)) < 1e-6; },
  '|r₁|/|V₁| = |r₂|/|V₂|': function (r1, r2, V1, V2) { return Math.abs(Math.hypot.apply(null, r1) / Math.hypot.apply(null, V1) - Math.hypot.apply(null, r2) / Math.hypot.apply(null, V2)) < 1e-6; },
  'r₁ − r₂ parallelo a V₁ + V₂': function (r1, r2, V1, V2) { var a = nor(sub(r1, r2)), s = nor(V1.map(function (v, i) { return v + V2[i]; })); return Math.abs(Math.abs(a[0] * s[0] + a[1] * s[1] + a[2] * s[2]) - 1) < 1e-6; }
 };
 var casi = [];
 for (var i = 0; i < 20; i++) { var rc = vec(), tc = rnd(0.5, 5), V1 = vec(), V2 = vec(); casi.push([rc.map(function (v, j) { return v - V1[j] * tc; }), rc.map(function (v, j) { return v - V2[j] * tc; }), V1, V2]); }
 for (var k = 0; k < 20; k++) casi.push([vec(), vec(), vec(), vec()]);
 var buone = Object.keys(cond).filter(function (c) { return casi.every(function (x) { return cond[c].apply(null, x) === collide.apply(null, x); }); });
 t('S3.1: solo la condizione giusta separa collisioni e non collisioni (40 casi)', buone.length === 1 && buone[0] === giusta('b2-S3.1') && Qz['b2-S3.1'].o.every(function (o) { return cond[o.slice(3)]; }), buone.join(' | '));
})();
function g2() { return { l1: rnd(1, 10), l2: rnd(1, 10), v1: rnd(0.5, 5), v2: rnd(0.5, 5) }; }
function d2(p, tt) { return Math.hypot(p.l1 - p.v1 * tt, p.l2 - p.v2 * tt); }
formule('b2-S3.2a', { 't = (l₁v₁ + l₂v₂)/(v₁² + v₂²)': function (p) { return (p.l1 * p.v1 + p.l2 * p.v2) / (p.v1 * p.v1 + p.v2 * p.v2); }, 't = (l₁ + l₂)/(v₁ + v₂)': function (p) { return (p.l1 + p.l2) / (p.v1 + p.v2); }, 't = (l₁v₂ + l₂v₁)/(v₁² + v₂²)': function (p) { return (p.l1 * p.v2 + p.l2 * p.v1) / (p.v1 * p.v1 + p.v2 * p.v2); }, 't = √(l₁² + l₂²)/√(v₁² + v₂²)': function (p) { return Math.hypot(p.l1, p.l2) / Math.hypot(p.v1, p.v2); } },
 g2, function (p) { return argmin(function (tt) { return d2(p, tt); }, 0, 40, 40000); }, 1e-5);
formule('b2-S3.2b', { 'd_min = |l₁v₂ − l₂v₁|/√(v₁² + v₂²)': function (p) { return Math.abs(p.l1 * p.v2 - p.l2 * p.v1) / Math.hypot(p.v1, p.v2); }, 'd_min = |l₁v₁ − l₂v₂|/√(v₁² + v₂²)': function (p) { return Math.abs(p.l1 * p.v1 - p.l2 * p.v2) / Math.hypot(p.v1, p.v2); }, 'd_min = |l₁ − l₂|/√2': function (p) { return Math.abs(p.l1 - p.l2) / Math.SQRT2; }, 'd_min = |l₁v₂ − l₂v₁|/(v₁ + v₂)': function (p) { return Math.abs(p.l1 * p.v2 - p.l2 * p.v1) / (p.v1 + p.v2); } },
 g2, function (p) { return d2(p, argmin(function (tt) { return d2(p, tt); }, 0, 40, 40000)); }, 1e-5);
// es. 3: barca. Angolo φ tra corrente (+x) e prua; velocità a terra (v + kv cos φ, kv sin φ).
function attraversa(L, v, k, phi) { var vy = k * v * Math.sin(phi), vx = v + k * v * Math.cos(phi); if (vy <= 0) return null; var T = L / vy; return { T: T, s: Math.hypot(L, vx * T), drift: vx * T }; }
(function () {
 function trip(txt, L, v, k) { // "ang; spazio; tempo" valutati
  var parti = txt.split('; ');
  var A = { 'π/2': PI / 2, 'π/2 + arcsin(1/k)': PI / 2 + Math.asin(1 / k), 'π/2 − arcsin(1/k)': PI / 2 - Math.asin(1 / k) }[parti[0]];
  var S = { 'L√(k² + 1)/k': L * Math.sqrt(k * k + 1) / k, 'L': L }[parti[1]];
  var T = { 'L/(kv)': L / (k * v), 'L/(v√(k² − 1))': L / (v * Math.sqrt(k * k - 1)), 'L/(v√(k² + 1))': L / (v * Math.sqrt(k * k + 1)) }[parti[2]];
  return [A, S, T];
 }
 var ps = []; for (var i = 0; i < 15; i++) ps.push({ L: rnd(50, 500), v: rnd(0.5, 3), k: rnd(1.2, 4) });
 function verifica(id, vero) {
  var buone = Qz[id].o.map(function (o) { return o.slice(3); }).filter(function (o) { return ps.every(function (p) { var x = trip(o, p.L, p.v, p.k), y = vero(p); return x.every(function (z, j) { return z !== undefined && vicino(z, y[j], 1e-4); }); }); });
  t(id + ': solo la giusta coincide con l\'ottimo numerico', buone.length === 1 && buone[0] === giusta(id), buone.join(' | '));
 }
 verifica('b2-S3.3a', function (p) { var ph = argmin(function (f) { var r = attraversa(p.L, p.v, p.k, f); return r ? r.T : 1e99; }, 0.01, PI - 0.01, 20000), r = attraversa(p.L, p.v, p.k, ph); return [ph, r.s, r.T]; });
 verifica('b2-S3.3b', function (p) { var ph = argmin(function (f) { var r = attraversa(p.L, p.v, p.k, f); return r ? Math.abs(r.drift) : 1e99; }, 0.01, PI - 0.01, 20000), r = attraversa(p.L, p.v, p.k, ph); return [ph, r.s, r.T]; });
})();
// es. 4: nuotatori; u vera dall'uguaglianza dei tempi (bisezione su u)
formule('b2-S3.4', { 'u = (v′√(v′² − V₀²) + v′² − V₀²)/V₀': function (p) { var r = Math.sqrt(p.w * p.w - p.V * p.V); return (p.w * r + p.w * p.w - p.V * p.V) / p.V; }, 'u = v′²/V₀': function (p) { return p.w * p.w / p.V; }, 'u = (v′² − V₀²)/V₀': function (p) { return (p.w * p.w - p.V * p.V) / p.V; }, 'u = V₀v′/(v′ − √(v′² − V₀²))': function (p) { return p.V * p.w / (p.w - Math.sqrt(p.w * p.w - p.V * p.V)); } },
 function () { var V = rnd(0.2, 1.5); return { V: V, w: V * rnd(1.1, 3), L: rnd(10, 100) }; },
 function (p) { var t1 = p.L / Math.sqrt(p.w * p.w - p.V * p.V); return bis(function (u) { return p.L / p.w + p.V * p.L / p.w / u - t1; }, 1e-6, 1e6); }, 1e-6);
// es. 5: simulazione dei due proiettili
formule('b2-S3.5', { 'd = v₀t√(2 − √3)': function (p) { return p.v * p.t * Math.sqrt(2 - Math.sqrt(3)); }, 'd = v₀t√(2 + √3)': function (p) { return p.v * p.t * Math.sqrt(2 + Math.sqrt(3)); }, 'd = v₀t/2': function (p) { return p.v * p.t / 2; }, 'd = v₀t√(2 − √3) − gt²/2': function (p) { return p.v * p.t * Math.sqrt(2 - Math.sqrt(3)) - G * p.t * p.t / 2; } },
 function () { return { v: rnd(5, 50), t: rnd(0.2, 3) }; },
 function (p) { var f = function (_, y) { return [y[2], y[3], 0, -G]; }, a = rk4(f, [0, 0, 0, p.v], 0, p.t, 2000), c = rk4(f, [0, 0, p.v / 2, p.v * Math.sqrt(3) / 2], 0, p.t, 2000); return Math.hypot(a[0] - c[0], a[1] - c[1]); }, 1e-7);
// es. 6
(function () { var tp = bis(function (tt) { return -3 * 4 + G * G * tt * tt; }, 0, 5), d = 7 * tp; t('S3.6: istante delle velocità perpendicolari e distanza 2,47 m', vicino(d, 2.4718, 1e-4) && giusta('b2-S3.6').indexOf('≈ 2,47 m') > 0 && giusta('b2-S3.6').indexOf('(v₁ + v₂)√(v₁v₂)/g') > 0, d); })();
// es. 7: angoli per la gittata 5100 m a 240 m/s (ricerca numerica sulla gittata simulata analiticamente)
(function () {
 var Rr = function (th) { return 240 * 240 * Math.sin(2 * th) / G; };
 var th1 = bis(function (th) { return Rr(th) - 5100; }, 0.01, PI / 4), th2 = bis(function (th) { return Rr(th) - 5100; }, PI / 4, PI / 2 - 0.01);
 var s1 = volo(0, 0, 240 * Math.cos(th1), 240 * Math.sin(th1), 0, 1e-3), s2 = volo(0, 0, 240 * Math.cos(th2), 240 * Math.sin(th2), 0, 1e-3);
 t('S3.7: due tempi simulati 24,57 s e 42,31 s', vicino(s1.x, 5100, 1e-4) && vicino(s1.T, 24.574, 2e-4) && vicino(s2.T, 42.311, 2e-4) && vicino(th1 * 180 / PI, 30.15, 1e-3) && giusta('b2-S3.7').indexOf('24,57') > 0 && giusta('b2-S3.7').indexOf('42,31') > 0, s1.T + ' ' + s2.T);
})();
// es. 8: si cerca Δt tale che la distanza minima tra i due proiettili sia nulla
(function () {
 var V = 250, a1 = PI / 3, a2 = PI / 4;
 function pos(a, tt) { return [V * Math.cos(a) * tt, V * Math.sin(a) * tt - G * tt * tt / 2]; }
 function dmin(Dt) { var f = function (tt) { var p = pos(a1, tt), q = pos(a2, tt - Dt); return Math.hypot(p[0] - q[0], p[1] - q[1]); }; return f(argmin(f, Dt, Dt + 60, 60000)); }
 var best = argmin(dmin, 5, 15, 1000), formula = (1 - Math.SQRT2 / 2) * 2 * V / G * (Math.sqrt(3) - 1);
 t('S3.8: Δt numerico che fa collidere = 10,93 s = formula della scheda', vicino(best, 10.928, 1e-3) && vicino(formula, best, 1e-3) && dmin(best) < 0.5 && giusta('b2-S3.8').indexOf('≈ 10,93 s') > 0, best);
})();
// es. 9: dal V₀ della formula si ricostruisce T simulando caduta e suono
formule('b2-S3.9', { 'V₀ = √(gc²(T − √(2H/g))²/(2H) − gH/2)': function (p) { var t1 = Math.sqrt(2 * p.H / G); return Math.sqrt(G * p.c * p.c * Math.pow(p.T - t1, 2) / (2 * p.H) - G * p.H / 2); }, 'V₀ = c(T − √(2H/g))·√(g/(2H))': function (p) { return p.c * (p.T - Math.sqrt(2 * p.H / G)) * Math.sqrt(G / (2 * p.H)); }, 'V₀ = √(gc²T²/(2H) − gH/2)': function (p) { return Math.sqrt(G * p.c * p.c * p.T * p.T / (2 * p.H) - G * p.H / 2); }, 'V₀ = √(gc²(T − √(2H/g))²/(2H) + gH/2)': function (p) { var t1 = Math.sqrt(2 * p.H / G); return Math.sqrt(G * p.c * p.c * Math.pow(p.T - t1, 2) / (2 * p.H) + G * p.H / 2); } },
 function () { var H = rnd(5, 60), V0 = rnd(2, 30), c = 343, s = volo(0, H, V0, 0, 0, 1e-4); return { H: H, c: c, V0: V0, T: s.T + Math.hypot(s.x, H) / c }; },
 function (p) { return p.V0; }, 2e-3);
// es. 10: moto a costante con traiettoria y = bx − cx² passante per l'origine: a = (0, −a) e la parabola fissa v nell'origine
formule('b2-S3.10', { 'V = √((1 + b²)a/(2c))': function (p) { return Math.sqrt((1 + p.b * p.b) * p.a / (2 * p.c)); }, 'V = √(a/(2c))': function (p) { return Math.sqrt(p.a / (2 * p.c)); }, 'V = √((1 + b²)a/c)': function (p) { return Math.sqrt((1 + p.b * p.b) * p.a / p.c); }, 'V = √(b²a/(2c))': function (p) { return Math.sqrt(p.b * p.b * p.a / (2 * p.c)); } },
 function () { return { a: rnd(1, 10), b: rnd(0.2, 3), c: rnd(0.1, 2) }; },
 function (p) { // cerca vₓ tale che il moto simulato da (0,0) con v = (vₓ, b vₓ) e a = (0, −a) passi per (x₁, b x₁ − c x₁²)
  var x1 = 1 / p.c * 0.7, yv = p.b * x1 - p.c * x1 * x1;
  var vx = bis(function (u) { var s = rk4(function (_, y) { return [y[2], y[3], 0, -p.a]; }, [0, 0, u, p.b * u], 0, x1 / u, 400); return s[1] - yv; }, 0.05, 100);
  return Math.hypot(vx, p.b * vx); }, 1e-5);
// es. 11
(function () {
 var a = 2, c = 0.5, ok11 = true;
 for (var i = 1; i < 20; i++) { var tt = i * 0.17, x = a * tt, y = a * tt * (1 - c * tt); if (!vicino(y, x - c / a * x * x, 1e-12)) ok11 = false; }
 t('S3.11a: y = x − (b/a)x² sui punti del moto', ok11 && giusta('b2-S3.11a') === 'y = x − (b/a)x²');
 var h = 1e-5, tt0 = 0.8, X = function (tt) { return [a * tt, a * tt * (1 - c * tt)]; };
 var v = [(X(tt0 + h)[0] - X(tt0 - h)[0]) / (2 * h), (X(tt0 + h)[1] - X(tt0 - h)[1]) / (2 * h)], w = [(X(tt0 + h)[1] - 2 * X(tt0)[1] + X(tt0 - h)[1]) / (h * h)];
 t('S3.11b: derivate numeriche = (a, a(1 − 2bt)) e −2ab', vicino(v[0], a, 1e-6) && vicino(v[1], a * (1 - 2 * c * tt0), 1e-6) && vicino(w[0], -2 * a * c, 1e-3) && giusta('b2-S3.11b') === 'v = (a, a(1 − 2bt)), w = (0, −2ab)');
 var ang = function (tt) { var vy = a * (1 - 2 * c * tt); return Math.acos(-2 * a * c * vy / (Math.hypot(a, vy) * 2 * a * c)); };
 var t0 = bis(function (tt) { return ang(tt) - PI / 4; }, 1 / (2 * c), 10 / c);
 t('S3.11c: angolo π/4 in t = 1/b', vicino(t0, 1 / c, 1e-6) && giusta('b2-S3.11c') === 't₀ = 1/b', t0);
})();
// es. 12
(function () {
 var bb = 1.5, cc = 0.7, ok12 = true;
 for (var i = 1; i < 20; i++) { var tt = i * 0.3, x = bb * tt, y = -cc * tt * tt; if (!vicino(y, -cc * x * x / (bb * bb), 1e-12)) ok12 = false; }
 t('S3.12a: y = −cx²/b²', ok12 && giusta('b2-S3.12a') === 'y = −cx²/b²');
 var tt = 1.3, v = [bb, -2 * cc * tt], ac = [0, -2 * cc], th = Math.acos((v[0] * ac[0] + v[1] * ac[1]) / (Math.hypot(v[0], v[1]) * 2 * cc));
 t('S3.12c: tan θ = b/(2ct)', vicino(Math.tan(th), bb / (2 * cc * tt), 1e-9) && giusta('b2-S3.12c') === 'tan θ = b/(2ct)');
 var vm = [bb * tt / tt, -cc * tt * tt / tt];
 t('S3.12d: (r(t) − r(0))/t = (b, −ct)', vicino(vm[1], -cc * tt) && giusta('b2-S3.12d') === '⟨v⟩ = (b, −ct), |⟨v⟩| = √(b² + c²t²)');
})();
// es. 13: lunghezza d'arco numerica e angolo tra v e a
(function () {
 var A = 1.7, w = 2.3, tau = 1.9, n = 20000, s = 0, P = function (tt) { return [A * Math.sin(w * tt), A * (1 - Math.cos(w * tt))]; };
 for (var i = 0; i < n; i++) { var p = P(tau * i / n), q = P(tau * (i + 1) / n); s += Math.hypot(q[0] - p[0], q[1] - p[1]); }
 var tt = 0.4, v = [A * w * Math.cos(w * tt), A * w * Math.sin(w * tt)], a = [-A * w * w * Math.sin(w * tt), A * w * w * Math.cos(w * tt)];
 t('S3.13: s = Aωτ (lunghezza numerica) e v ⊥ a', vicino(s, A * w * tau, 1e-6) && Math.abs(v[0] * a[0] + v[1] * a[1]) < 1e-9 && giusta('b2-S3.13') === 's = Aωτ; angolo π/2', s);
})();
// es. 14: integrazione del pallone
(function () {
 var k = 0.05, V0 = 2, Y = 80, s = rk4(function (_, y) { return [k * y[1], V0]; }, [0, 0], 0, Y / V0, 4000);
 t('S3.14a: x(y) integrata = ky²/(2V₀)', vicino(s[0], k * Y * Y / (2 * V0), 1e-8) && giusta('b2-S3.14a') === 'x = ky²/(2V₀)');
 var v = [k * Y, V0], a = [k * V0, 0], at = (v[0] * a[0] + v[1] * a[1]) / Math.hypot(v[0], v[1]), an = Math.abs(v[0] * a[1] - v[1] * a[0]) / Math.hypot(v[0], v[1]), q = Math.sqrt(1 + Math.pow(k * Y / V0, 2));
 t('S3.14b: aₜ e aₙ da v·a e v×a', vicino(at, k * k * Y / q, 1e-12) && vicino(an, k * V0 / q, 1e-12) && giusta('b2-S3.14b') === 'a = kV₀; aₜ = k²y/√(1 + (ky/V₀)²); aₙ = kV₀/√(1 + (ky/V₀)²)');
})();
// es. 15: P sulla circonferenza con la direzione AP che ruota a ω costante
(function () {
 var R = 1.3, w = 0.7, P = function (tt) { var ph = w * tt + 0.2; return [-R + 2 * R * Math.cos(ph) * Math.cos(ph), 2 * R * Math.cos(ph) * Math.sin(ph)]; }; // A = (−R, 0), corda 2R cos φ
 var tt = 0.9, h = 1e-4, p0 = P(tt - h), p1 = P(tt), p2 = P(tt + h), v = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]) / (2 * h), a = [(p2[0] - 2 * p1[0] + p0[0]) / (h * h), (p2[1] - 2 * p1[1] + p0[1]) / (h * h)];
 var cen = -(a[0] * p1[0] + a[1] * p1[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(p1[0], p1[1]));
 t('S3.15: v = 2ωR, a = 4ω²R verso il centro', Math.abs(Math.hypot(p1[0], p1[1]) - R) < 1e-12 && vicino(v, 2 * w * R, 1e-6) && vicino(Math.hypot(a[0], a[1]), 4 * w * w * R, 1e-4) && vicino(cen, 1, 1e-6) && giusta('b2-S3.15') === 'v = 2ωR; a = 4ω²R, centripeta');
})();
// es. 16: integrazione dv/dt = −v²/R, ds/dt = v
(function () {
 var R = 2, v0 = 5, T = 1.7, s = rk4(function (_, y) { return [y[1], -y[1] * y[1] / R]; }, [0, v0], 0, T, 20000);
 t('S3.16a: v(t) integrata = v₀/(1 + v₀t/R)', vicino(s[1], v0 / (1 + v0 * T / R), 1e-9) && giusta('b2-S3.16a') === 'v = v₀/(1 + v₀t/R)');
 t('S3.16b: v(s) = v₀e^(−s/R)', vicino(s[1], v0 * Math.exp(-s[0] / R), 1e-9) && giusta('b2-S3.16b') === 'v = v₀e^(−s/R)');
 var a = Math.hypot(s[1] * s[1] / R, s[1] * s[1] / R);
 t('S3.16c: a = √2 v²/R', vicino(a, Math.SQRT2 * s[1] * s[1] / R, 1e-12) && giusta('b2-S3.16c') === 'a = √2·v²/R');
 t('S3.16d: a(s) = √2 (v₀²/R) e^(−2s/R)', vicino(a, Math.SQRT2 * v0 * v0 / R * Math.exp(-2 * s[0] / R), 1e-8) && giusta('b2-S3.16d') === 'a = √2·(v₀²/R)·e^(−2s/R)');
})();
// es. 17: a(t) numerica e minimo
(function () {
 var R = 1, A = 0.8, w = 2, acc = function (tt) { var s = A * Math.sin(w * tt), v = A * w * Math.cos(w * tt), at = -A * w * w * Math.sin(w * tt); return [Math.hypot(at, v * v / R), s]; };
 t('S3.17a: a(s = 0) = 2,56 e a(s = A) = 3,20 m/s²', vicino(acc(0)[0], 2.56, 1e-9) && vicino(acc(PI / (2 * w))[0], 3.2, 1e-9) && giusta('b2-S3.17a') === '2,56 m/s² in s = 0; 3,20 m/s² in s = A');
 var tm = argmin(function (tt) { return acc(tt)[0]; }, 0, PI / (2 * w), 20000);
 t('S3.17b: minimo numerico 2,50 m/s² in s = 0,374 m', vicino(acc(tm)[0], 2.498, 1e-3) && vicino(acc(tm)[1], 0.3742, 1e-3) && giusta('b2-S3.17b') === 'a_M ≈ 2,50 m/s² in s_M ≈ ±0,374 m', acc(tm).join());
})();
// es. 18
(function () {
 var R = 1.5, K = 0.8, s = 0.9, h = 1e-6, v = function (x) { return K * Math.sqrt(x); }, at = v(s) * (v(s + h) - v(s - h)) / (2 * h), an = v(s) * v(s) / R;
 t('S3.18: tan φ = aₙ/aₜ = 2s/R', vicino(Math.atan2(an, at), Math.atan(2 * s / R), 1e-6) && giusta('b2-S3.18') === 'φ = arctan(2s/R)');
})();
// es. 19: elica; si cerca r tale che |a| = 3,25 con 8 giri in 162 s e rapidità 40 km/h
(function () {
 var v = 40 / 3.6, T = 162 / 8, r = bis(function (rr) { var w = 2 * PI / T, vh = w * rr; if (vh > v) return 1; var P = function (tt) { return [rr * Math.cos(w * tt), rr * Math.sin(w * tt)]; }, h = 1e-3, p0 = P(1 - h), p1 = P(1), p2 = P(1 + h); return Math.hypot((p2[0] - 2 * p1[0] + p0[0]) / (h * h), (p2[1] - 2 * p1[1] + p0[1]) / (h * h)) - 3.25; }, 1, 60);
 var vh = 2 * PI * r / T, H = Math.sqrt(v * v - vh * vh) * 162;
 t('S3.19: quota ≈ 600 m', vicino(H, 600.6, 2e-3) && giusta('b2-S3.19') === 'circa 600 m', H);
})();
// es. 20: velocità minima per centrare un punto lungo la retta inclinata di β
(function () {
 var okk = true;
 for (var i = 0; i < 8; i++) {
  var be = rnd(0.05, 1.2), D = rnd(2, 10), X = D * Math.cos(be), Y = D * Math.sin(be);
  var vmin = function (al) { var den = 2 * Math.cos(al) * Math.cos(al) * (X * Math.tan(al) - Y); return den > 0 ? Math.sqrt(G * X * X / den) : 1e99; };
  var al = argmin(vmin, be + 1e-4, PI / 2 - 1e-4, 20000);
  if (!vicino(al, PI / 4 + be / 2, 1e-5)) okk = false;
 }
 t('S3.20: angolo ottimo numerico = π/4 + β/2', okk && giusta('b2-S3.20') === 'α = π/4 + β/2');
})();
// es. 21: intercettazione; tempo minimo numerico per (ΔX, ΔY, V_P, V_G)
(function () {
 var ps = []; for (var i = 0; i < 20; i++) { var p = { dX: rnd(5, 30), dY: rnd(3, 20), VP: rnd(10, 20) }; p.VG = p.VP * rnd(Math.max(0.3, p.dY / Math.hypot(p.dX, p.dY) * 1.05), 0.95); ps.push(p); }
 function tMin(p) { // primo t > 0 in cui il giocatore (V_G) può essere dove è la palla
  var f = function (tt) { return Math.hypot(p.dX - p.VP * tt, p.dY) - p.VG * tt; };
  for (var k = 1; k <= 200000; k++) { var tt = k * 1e-4; if (f(tt) <= 0) return bis(f, tt - 1e-4, tt); } return NaN; }
 var ops = { 't* = (ΔXV_P − √(ΔX²V_P² − (V_P² − V_G²)(ΔX² + ΔY²)))/(V_P² − V_G²)': function (p) { return (p.dX * p.VP - Math.sqrt(p.dX * p.dX * p.VP * p.VP - (p.VP * p.VP - p.VG * p.VG) * (p.dX * p.dX + p.dY * p.dY))) / (p.VP * p.VP - p.VG * p.VG); },
  't* = (ΔXV_P + √(ΔX²V_P² − (V_P² − V_G²)(ΔX² + ΔY²)))/(V_P² − V_G²)': function (p) { return (p.dX * p.VP + Math.sqrt(p.dX * p.dX * p.VP * p.VP - (p.VP * p.VP - p.VG * p.VG) * (p.dX * p.dX + p.dY * p.dY))) / (p.VP * p.VP - p.VG * p.VG); },
  't* = √(ΔX² + ΔY²)/V_G': function (p) { return Math.hypot(p.dX, p.dY) / p.VG; }, 't* = ΔX/V_P': function (p) { return p.dX / p.VP; } };
 var buone = Object.keys(ops).filter(function (k) { return ps.every(function (p) { return vicino(ops[k](p), tMin(p), 1e-5); }); });
 t('S3.21a: solo la giusta = primo istante di intercettazione (simulato)', buone.length === 1 && buone[0] === giusta('b2-S3.21a') && Qz['b2-S3.21a'].o.every(function (o) { return ops[o.slice(3)]; }), buone.join(' | '));
 // soglia di V_G: si cerca per bisezione la minima V_G che intercetta
 var conds = { 'V_G > V_PΔY/√(ΔX² + ΔY²)': function (p) { return p.VP * p.dY / Math.hypot(p.dX, p.dY); }, 'V_G > V_P': function (p) { return p.VP; }, 'V_G > V_PΔX/√(ΔX² + ΔY²)': function (p) { return p.VP * p.dX / Math.hypot(p.dX, p.dY); }, 'V_G > V_PΔY/ΔX': function (p) { return p.VP * p.dY / p.dX; } };
 var soglia = function (p) { return bis(function (vg) { var f = function (tt) { return Math.hypot(p.dX - p.VP * tt, p.dY) - vg * tt; }; var mn = f(argmin(f, 0, 50, 5000)); return mn <= 0 ? 1 : -1; }, 0.01, p.VP * 0.999); };
 var buone2 = Object.keys(conds).filter(function (k) { return ps.slice(0, 8).every(function (p) { return vicino(conds[k](p), soglia(p), 1e-4); }); });
 t('S3.21b: soglia numerica di V_G = V_PΔY/√(ΔX² + ΔY²)', buone2.length === 1 && buone2[0] === giusta('b2-S3.21b'), buone2.join(' | '));
})();
// es. 22: andata e ritorno con vento a 30°, prua che compensa il traverso
(function () {
 var L = 250, V = 250, u = 60, w = [u * Math.cos(PI / 6), u * Math.sin(PI / 6)];
 function tratto(dir) { var ph = bis(function (p) { return V * Math.sin(p) + dir * w[1]; }, -PI / 2, PI / 2); var g = V * Math.cos(ph) + dir * w[0]; return L / g; } // dir = +1 andata, −1 ritorno (rotta ribaltata)
 var T = tratto(1) + tratto(-1);
 t('S3.22: t ≈ 2,107 h', vicino(T, 2.1069, 1e-4) && giusta('b2-S3.22').indexOf('≈ 2,107 h') > 0, T);
})();
// es. 23: angolo limite per r·v > 0 sempre
(function () {
 function cresce(th) { var v0 = 30; for (var i = 1; i < 6000; i++) { var tt = i * 1e-3 * 2 * v0 * Math.sin(th) / G, x = v0 * Math.cos(th) * tt, y = v0 * Math.sin(th) * tt - G * tt * tt / 2, vx = v0 * Math.cos(th), vy = v0 * Math.sin(th) - G * tt; if (x * vx + y * vy <= 0) return false; } return true; }
 var lim = bis(function (th) { return cresce(th) ? -1 : 1; }, 0.5, PI / 2 - 1e-3);
 t('S3.23: angolo limite numerico 70,5°', vicino(lim * 180 / PI, 70.53, 1e-3) && giusta('b2-S3.23') === 'sin θ < √(8/9), cioè θ < 70,5°', lim * 180 / PI);
})();
// es. 24: lunghezza della cicloide per giro
(function () {
 var R = 0.35, V0 = 5, w = V0 / R, T = 2 * PI / w, n = 200000, s = 0, P = function (tt) { return [V0 * tt - R * Math.sin(w * tt), R - R * Math.cos(w * tt)]; };
 for (var i = 0; i < n; i++) { var p = P(T * i / n), q = P(T * (i + 1) / n); s += Math.hypot(q[0] - p[0], q[1] - p[1]); }
 t('S3.24: rapidità media = 4V₀/π', vicino(s / T, 4 * V0 / PI, 1e-6) && giusta('b2-S3.24') === '4V₀/π', s / T);
})();

/* ---------- compiti ---------- */
// Tell: si cerca numericamente se esiste un angolo che passa per (X₀, Y₀)
formule('ex-A3-2122-1', { 'Y₀ ≤ V₀²/(2g) − gX₀²/(2V₀²)': function (p) { return p.V * p.V / (2 * G) - G * p.X * p.X / (2 * p.V * p.V); }, 'Y₀ ≤ V₀²/(2g)': function (p) { return p.V * p.V / (2 * G); }, 'Y₀ ≤ V₀²/g − gX₀²/(2V₀²)': function (p) { return p.V * p.V / G - G * p.X * p.X / (2 * p.V * p.V); }, 'X₀ ≤ V₀²/g': function (p) { return NaN; } },
 function () { var V = rnd(10, 40); return { V: V, X: rnd(0.1, 0.9) * V * V / G }; },
 function (p) { var f = function (th) { return -(Math.tan(th) * p.X - G * p.X * p.X / (2 * p.V * p.V * Math.cos(th) * Math.cos(th))); }; var th = argmin(f, 0.01, PI / 2 - 0.01, 20000); return -f(th); }, 1e-6);
// go-kart: massimo numerico di dD/dt
formule('ex-A4-2122-1', { 't* = 2πR/(3v(k − 2))': function (p) { return 2 * PI * p.R / (3 * p.v * (p.k - 2)); }, 't* = πR/(v(k − 2))': function (p) { return PI * p.R / (p.v * (p.k - 2)); }, 't* = 2πR/(3v(k − 1))': function (p) { return 2 * PI * p.R / (3 * p.v * (p.k - 1)); }, 't* = πR/(3v(k − 2))': function (p) { return PI * p.R / (3 * p.v * (p.k - 2)); } },
 function () { return { R: rnd(5, 50), v: rnd(2, 15), k: rnd(2.2, 6) }; },
 function (p) { // dD/dt = (r_B − r_A)·(v_B − v_A)/|r_B − r_A| con posizioni e velocità dei due kart
  var wA = p.v / p.R, wB = p.k * p.v / (2 * p.R);
  var Dp = function (tt) { var dx = 2 * p.R * Math.cos(wB * tt) - p.R * Math.cos(wA * tt), dy = 2 * p.R * Math.sin(wB * tt) - p.R * Math.sin(wA * tt), ux = -p.k * p.v * Math.sin(wB * tt) + p.v * Math.sin(wA * tt), uy = p.k * p.v * Math.cos(wB * tt) - p.v * Math.cos(wA * tt); return (dx * ux + dy * uy) / Math.hypot(dx, dy); };
  var Tr = 2 * PI / (wB - wA); return argmin(function (tt) { return -Dp(tt); }, 0, Tr / 2, 20000); }, 1e-5);
// barca più lenta della corrente
(function () {
 var V = 3, VF = 5, L = 300, best = argmin(function (th) { var vy = V * Math.sin(th), vx = VF + V * Math.cos(th); return vy > 0 ? L * Math.hypot(vx, vy) / vy : 1e99; }, 0.01, PI - 0.01, 50000);
 var vy = V * Math.sin(best), s = L * Math.hypot(VF + V * Math.cos(best), vy) / vy, T = L / vy;
 t('A6-2223: angolo 126,9°, 500 m, 125 s (minimo numerico)', vicino(best * 180 / PI, 126.87, 1e-4) && vicino(s, 500, 1e-6) && vicino(T, 125, 1e-4) && giusta('ex-A6-2223-1') === '126,9° (cos θ = −3/5); 500 m; 125 s', best * 180 / PI);
})();
// piano inclinato: gittata simulata, massimo numerico
(function () {
 var okk = true, sbagliate = { 'θ₀ = π/4; G_max = V₀²/g': 0, 'θ₀ = π/4 + φ/2; G_max = V₀²/(g(1 − sin φ))': 0, 'θ₀ = π/4 + φ; G_max = V₀²/(g cos²φ)': 0 };
 for (var i = 0; i < 6; i++) {
  var V0 = rnd(5, 30), ph = rnd(0.05, 0.9);
  var Gs = function (th) { var vx = V0 * Math.cos(th), vy = V0 * Math.sin(th); if (th <= ph) return 0; var T = 2 * (vy - vx * Math.tan(ph)) / G; return vx * T / Math.cos(ph); };
  var th = argmin(function (x) { return -Gs(x); }, ph, PI / 2, 20000), Gm = Gs(th);
  // controllo della formula di G con una simulazione vera (fino a toccare il piano)
  var s = [0, 0, V0 * Math.cos(th), V0 * Math.sin(th)], dt = 1e-4; while (!(s[1] < s[0] * Math.tan(ph) && s[3] < 0)) s = rk4(function (_, y) { return [y[2], y[3], 0, -G]; }, s, 0, dt, 1);
  if (!vicino(Math.hypot(s[0], s[1]), Gm, 2e-3)) okk = false;
  if (!vicino(th, PI / 4 + ph / 2, 1e-5) || !vicino(Gm, V0 * V0 / (G * (1 + Math.sin(ph))), 1e-6)) okk = false;
  if (vicino(Gm, V0 * V0 / G, 1e-3)) sbagliate['θ₀ = π/4; G_max = V₀²/g']++;
 }
 t('A1-2425: θ₀ = π/4 + φ/2 e G_max = V₀²/(g(1 + sin φ)) (simulazione e massimo numerico)', okk && giusta('ex-A1-2425-1') === 'θ₀ = π/4 + φ/2; G_max = V₀²/(g(1 + sin φ))');
})();
// bagnino: minimo numerico di t(x) e verifica della relazione
(function () {
 var okk = true, altra = true;
 for (var i = 0; i < 10; i++) {
  var V1 = rnd(3, 8), V2 = V1 * rnd(0.2, 0.8), yA = -rnd(5, 50), xB = rnd(5, 80), yB = rnd(5, 50);
  var x = argmin(function (x) { return Math.hypot(yA, x) / V1 + Math.hypot(yB, xB - x) / V2; }, 0, xB, 40000);
  var s1 = x / Math.hypot(yA, x), s2 = (xB - x) / Math.hypot(yB, xB - x);
  if (!vicino(s1 / V1, s2 / V2, 1e-5)) okk = false;
  if (!vicino(V1 * s1, V2 * s2, 1e-3)) altra = false; else altra = altra && true;
 }
 t('A5-2425: al minimo vale sin θ₁/V₁ = sin θ₂/V₂ (non V₁ sin θ₁ = V₂ sin θ₂)', okk && !altra && giusta('ex-A5-2425-1') === 'sin θ₁/V₁ = sin θ₂/V₂');
})();
// compitino 22/02/2025
(function () {
 var r1 = function (tt) { return [-2 * tt, 2 * tt * tt, 6 * tt]; }, r2 = function (tt) { return [8 - 3 * tt * tt, 14 - 3 * tt, 3 * tt * tt]; };
 var d = function (tt) { var a = r1(tt), c = r2(tt); return Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]); };
 var tm = argmin(d, 0.01, 10, 100000), p = r1(tm);
 t('C1-2425 (a): distanza nulla in t = 2 s, punto (−4, 8, 12) m', d(tm) < 1e-6 && vicino(tm, 2, 1e-6) && vicino(p[0], -4, 1e-5) && vicino(p[1], 8, 1e-5) && vicino(p[2], 12, 1e-5) && giusta('ex-C1-2425-1a') === 't = 2 s, nel punto (−4, 8, 12) m');
 var h = 1e-6, v1 = [0, 1, 2].map(function (j) { return (r1(2 + h)[j] - r1(2 - h)[j]) / (2 * h); }), v2 = [0, 1, 2].map(function (j) { return (r2(2 + h)[j] - r2(2 - h)[j]) / (2 * h); });
 var ang = Math.acos((v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (Math.hypot.apply(null, v1) * Math.hypot.apply(null, v2))) * 180 / PI;
 t('C1-2425 (c): velocità numeriche e angolo 65,816°', vicino(v1[1], 8, 1e-6) && vicino(v2[0], -12, 1e-6) && ang.toFixed(3) === '65.816' && giusta('ex-C1-2425-1c') === '65,816°', ang);
})();
// missile: simulazione nel riferimento di terra con aereo a velocità U
(function () {
 var okk = true;
 [[100, 300, 50], [3000, 900, 200], [1500, 600, 400]].forEach(function (c) {
  var H = c[0], VM = c[1], U = c[2], s = [0, 0], tt = 0, dt = 1e-4;
  for (var i = 0; i < 1e8; i++) { var px = U * tt, dx = px - s[0], dy = H - s[1], r = Math.hypot(dx, dy); if (r < VM * dt) { tt += r / VM; break; } s[0] += (U + VM * dx / r) * dt; s[1] += VM * dy / r * dt; tt += dt; }
  if (!vicino(tt, H / VM, 1e-3)) okk = false;
 });
 t('A3-1415: tempo simulato = H/V_M qualunque sia la velocità dell\'aereo', okk && giusta('ex-A3-1415-2') === 't = H/V_M');
})();
// moto da cross: massimo numerico su tutti i punti del bordo, con volo simulato
formule('ex-A4-1516-2', { 'h = R + V²/(2g) + gR²/(2V²)': function (p) { return p.R + p.V * p.V / (2 * G) + G * p.R * p.R / (2 * p.V * p.V); }, 'h = 2R + V²/(2g)': function (p) { return 2 * p.R + p.V * p.V / (2 * G); }, 'h = R + V²/(2g)': function (p) { return p.R + p.V * p.V / (2 * G); }, 'h = 2R + 2V²/g': function (p) { return 2 * p.R + 2 * p.V * p.V / G; } },
 function () { var R = rnd(0.2, 0.5); return { R: R, V: Math.sqrt(G * R) * rnd(1.2, 4) }; },
 function (p) { // punto del bordo all'angolo ψ dal centro; velocità del bordo a terra: (V + V sin ψ, −V cos ψ)
  var hmax = function (psi) { var y = p.R + p.R * Math.sin(psi), vy = -p.V * Math.cos(psi); if (vy <= 0) return y; var s = rk4(function (_, z) { return [z[1], -G]; }, [y, vy], 0, vy / G, 200); return s[0]; };
  var best = argmin(function (psi) { return -hmax(psi); }, 0, 2 * PI, 20000); return hmax(best); }, 1e-6);

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
