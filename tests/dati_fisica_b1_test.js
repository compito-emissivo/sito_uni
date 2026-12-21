/* Test dei dati del Blocco 1 di Fisica (materie/fisica/b1/dati.js).
 * Ogni risposta è ricontrollata qui con calcoli indipendenti dal laboratorio e da core/num.js: un integratore Runge–Kutta, una
 * bisezione e la regola di Simpson scritti qui; i moti delle schede sono simulati passo per passo e confrontati con le formule
 * delle opzioni (la giusta coincide, le altre no) e con i numeri scritti nell'opzione giusta. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/fisica/materia.js');
require('../materie/fisica/b1/dati.js');
var ok = 0, ko = 0, G = 9.81;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var m = SITO.byMateria.fisica, b = m.blocchi.filter(function (x) { return x.id === 'b1'; })[0], Qz = b.quesiti;
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }
function indice(id, testo) { return Qz[id].o.map(function (o) { return o.slice(3); }).indexOf(testo); }
function eGiusta(id, testo) { t(id + ': giusta = "' + testo + '"', giusta(id) === testo, giusta(id)); }
function num(s) { return parseFloat(String(s).replace(/−/g, '-').replace(',', '.')); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
/* strumenti numerici scritti qui */
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200; i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
function simpson(f, a, c, n) { n = n || 4000; var h = (c - a) / n, s = f(a) + f(c); for (var i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; }

/* ---------- struttura ---------- */
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b1-(RA\d+|Q\d+|S2\.\d+[a-e]?|D\d+)|ex-[AC]\d-\d{4}-\d)$/.test(v.id); }));
t('nessuna risposta incerta', Object.keys(Qz).every(function (id) { return Qz[id].a !== null; }));
t('ogni unità ha almeno un recupero attivo', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }); }));
t('opzioni tutte diverse', Object.keys(Qz).every(function (id) { var o = Qz[id].o.map(function (x) { return x.slice(3); }); return o.every(function (x, i) { return o.indexOf(x) === i; }); }));
var pos = [0, 0, 0, 0]; Object.keys(Qz).forEach(function (id) { pos[Qz[id].a]++; });
t('risposte giuste distribuite tra a, b, c, d', pos.every(function (n) { return n >= 5; }), pos.join(','));
t('19 recuperi attivi, 20 domande brevi, 16 voci della scheda, 3 compiti', ['ra', 'q', 'p', 'ex'].map(function (k) { return b.voci.filter(function (v) { return v.typ === k; }).length; }).join() === '19,20,16,3');

/* ---------- domande brevi ---------- */
// Q1: dimensioni [L, T] di ogni termine; solo l'opzione giusta ha tutti i termini = L
var D = { v0: [1, -1], a: [1, -2], t: [0, 1] };
function dim(term) { return term.reduce(function (s, f) { var d = D[f[0]]; return [s[0] + d[0] * f[1], s[1] + d[1] * f[1]]; }, [0, 0]); }
var Q1 = { 'x = v₀t + at²/2': [[['v0', 1], ['t', 1]], [['a', 1], ['t', 2]]], 'x = v₀t + at': [[['v0', 1], ['t', 1]], [['a', 1], ['t', 1]]], 'x = v₀ + at²/2': [[['v0', 1]], [['a', 1], ['t', 2]]], 'x = v₀t² + at': [[['v0', 1], ['t', 2]], [['a', 1], ['t', 1]]] };
var coerenti = Object.keys(Q1).filter(function (k) { return Q1[k].every(function (tm) { var d = dim(tm); return d[0] === 1 && d[1] === 0; }); });
t('Q1: una sola formula coerente ed è la giusta', coerenti.length === 1 && giusta('b1-Q1') === coerenti[0], coerenti.join());
t('Q2: [k] = [a]/[v] = T⁻¹', (function () { var d = [D.a[0] - D.v0[0], D.a[1] - D.v0[1]]; return d[0] === 0 && d[1] === -1; })() && giusta('b1-Q2') === 'T⁻¹');
t('Q3: 90 km/h = 25 m/s', vicino(90 * 1000 / 3600, 25) && giusta('b1-Q3') === '25 m/s');
t('Q4: (10⁻²)³ = 10⁻⁶', vicino(Math.pow(1e-2, 3), 1e-6) && giusta('b1-Q4') === '10⁻⁶ m³');
function cifre(s) { var d = s.replace(',', '').replace(/^0+/, ''); return d.length; }
t('Q5: 0,00340 ha 3 cifre significative', cifre('0,00340') === 3 && giusta('b1-Q5') === '3');
function arrSig(x, n) { var e = Math.floor(Math.log10(Math.abs(x))); return Math.round(x / Math.pow(10, e - n + 1)) * Math.pow(10, e - n + 1); }
t('Q6: 3,2 × 1,456 = 4,6592 → 4,7 (2 cifre)', vicino(arrSig(3.2 * 1.456, 2), 4.7) && giusta('b1-Q6') === '4,7');
t('Q7: 12,1 + 0,354 = 12,454 → 12,5 (decimi)', vicino(Math.round((12.1 + 0.354) * 10) / 10, 12.5) && giusta('b1-Q7') === '12,5');
var ang = Math.atan2(-3, -3) * 180 / Math.PI + 360;
t('Q8: atan2(−3, −3) = 225°', vicino(ang, 225) && giusta('b1-Q8') === '225°');
t('Q9: |A + B| tra 2 e 8 (campionando gli angoli)', (function () { var mn = 1e9, mx = 0; for (var i = 0; i <= 3600; i++) { var th = i / 3600 * 2 * Math.PI, s = Math.hypot(3 + 5 * Math.cos(th), 5 * Math.sin(th)); mn = Math.min(mn, s); mx = Math.max(mx, s); } return vicino(mn, 2, 1e-4) && vicino(mx, 8, 1e-6); })() && giusta('b1-Q9') === 'qualunque valore tra 2 e 8');
t('Q10: rotazione di 90° di (1, 0) → (0, −1)', (function () { var p = Math.PI / 2, ax = 1 * Math.cos(p) + 0 * Math.sin(p), ay = -1 * Math.sin(p) + 0; return Math.abs(ax) < 1e-12 && vicino(ay, -1); })() && giusta('b1-Q10') === '(0, −1)');
t('Q11: Δx = 4 m, s = 16 m in 4 s', giusta('b1-Q11') === 'velocità media 1 m/s, rapidità media 4 m/s' && (4 / 4 === 1) && ((10 + 6) / 4 === 4));
t('Q12: culmine v = 0, a = −g', giusta('b1-Q12') === 'v = 0 e a = −g');
t('Q13: t = v₀/g = 2,00 s', vicino(19.62 / G, 2) && giusta('b1-Q13') === '2,00 s');
var frenata = rk4(function (tt, y) { return [y[1] > 0 ? y[1] : 0, y[1] > 0 ? -5 : 0]; }, [0, 30], 0, 7, 70000)[0];
t('Q14: frenata simulata = 90 m', vicino(frenata, 90, 1e-3) && giusta('b1-Q14') === '90 m', frenata);
t('Q15: area sotto v = Δx', giusta('b1-Q15') === 'lo spostamento Δx = x(t₂) − x(t₁)');
t('Q16: v = −3, a = +2: |v| diminuisce', (Math.abs(-3 + 2 * 0.01) < 3) && giusta('b1-Q16') === 'diminuisce');
var dist17 = rk4(function (tt, y) { return [y[1], -0.7 * y[1]]; }, [0, 5], 0, 40, 40000)[0];
t('Q17: a = −kv, distanza totale = v₀/k (simulata)', vicino(dist17, 5 / 0.7, 1e-6) && giusta('b1-Q17') === 'v₀/k', dist17);
var x18 = rk4(function (tt, y) { return [y[1], 1.3 * tt]; }, [0, 0], 0, 2, 2000)[0];
t('Q18: a = kt ⇒ x = kt³/6 (simulato)', vicino(x18, 1.3 * 8 / 6, 1e-9) && giusta('b1-Q18') === 'kt³/6');
function eulErr(dt) { var x = 0, v = 10, n = Math.round(2 / dt); for (var i = 0; i < n; i++) { var a = -v; x += v * dt; v += a * dt; } return Math.abs(x - 10 * (1 - Math.exp(-2))); }
var rapp = eulErr(0.01) / eulErr(0.005);
t('Q19: Eulero, errore/errore(Δt/2) ≈ 2', rapp > 1.9 && rapp < 2.1 && giusta('b1-Q19') === 'si riduce circa della metà', rapp);
t('Q20: accelerazione relativa g + a verso il basso', giusta('b1-Q20') === 'g + a verso il basso');

/* ---------- scheda cap. 2 ---------- */
// es. 1: viaggio simulato a tratti
(function () {
 var V0 = 17, V1 = 23, V2 = 9, Dl = 1000, t1 = Dl / 2 / V0, T2 = (Dl / 2) / ((V1 + V2) / 2), vm = Dl / (t1 + T2);
 var f = { '2V₀(V₁ + V₂)/(2V₀ + V₁ + V₂)': 2 * V0 * (V1 + V2) / (2 * V0 + V1 + V2), '(V₀ + V₁ + V₂)/3': (V0 + V1 + V2) / 3, '(2V₀ + V₁ + V₂)/4': (2 * V0 + V1 + V2) / 4, 'V₀(V₁ + V₂)/(V₀ + V₁ + V₂)': V0 * (V1 + V2) / (V0 + V1 + V2) };
 var giuste = Object.keys(f).filter(function (k) { return vicino(f[k], vm, 1e-9); });
 t('S2.1: velocità media dalla definizione', giuste.length === 1 && giuste[0] === giusta('b1-S2.1'), giuste.join());
})();
(function () { // es. 2: minimo numerico del tempo
 var L = 3, mu = 2.5, AD = 20, tempo = function (x) { return (AD - x) + mu * Math.hypot(x, L); };
 var a = 0, c = AD; for (var i = 0; i < 300; i++) { var p1 = a + (c - a) / 3, p2 = c - (c - a) / 3; if (tempo(p1) < tempo(p2)) c = p2; else a = p1; }
 var xm = (a + c) / 2, f = { 'CD = L/√(µ² − 1)': L / Math.sqrt(mu * mu - 1), 'CD = L√(µ² − 1)': L * Math.sqrt(mu * mu - 1), 'CD = L/µ': L / mu, 'CD = L/(µ − 1)': L / (mu - 1) };
 var giuste = Object.keys(f).filter(function (k) { return vicino(f[k], xm, 1e-6); });
 t('S2.2: minimo del tempo trovato numericamente', giuste.length === 1 && giuste[0] === giusta('b1-S2.2'), xm);
})();
(function () { // es. 3: il cane
 var Lq = 50, vc = 1, u = bis(function (u) { return Lq / (u - vc) + Lq / (u + vc) - Lq / vc; }, 1.0001, 100), perc = u * Lq / vc;
 t('S2.3: percorso del cane = 50(1 + √2) ≈ 121 m', vicino(perc, 50 * (1 + Math.SQRT2), 1e-9) && Math.round(perc) === 121 && giusta('b1-S2.3') === '50(1 + √2) m ≈ 121 m', perc);
})();
(function () { // es. 4: tempo di accelerazione dalla condizione sulla media
 var a = 10, tau = 25, vm = 144 / 3.6, t1 = bis(function (x) { return a * x * (tau - x) - vm * tau; }, 0, tau / 2), tu = tau - 2 * t1;
 // simulazione del moto a tratti con il t1 trovato
 var X = rk4(function (tt, y) { return [y[1], tt < t1 ? a : tt < t1 + tu ? 0 : -a]; }, [0, 0], 0, tau, 250000)[0];
 t('S2.4: moto uniforme per 15 s e media 40 m/s', vicino(tu, 15, 1e-9) && vicino(X / tau, 40, 1e-3) && giusta('b1-S2.4') === '15 s', tu + ' ' + X / tau);
})();
(function () { // es. 5: eventi nel riferimento di terra
 var L = 200, a = 0.8, t0 = 7, tau = 3, xf = a * t0 * t0 / 2, xc = a * (t0 + tau) * (t0 + tau) / 2 - L, Dx = xf - xc, V = -Dx / tau;
 var fa = { 'L − aτ(t + τ/2)': L - a * tau * (t0 + tau / 2), 'L + aτ(t + τ/2)': L + a * tau * (t0 + tau / 2), 'L − aτ²/2': L - a * tau * tau / 2, 'L − atτ': L - a * t0 * tau };
 var ga = Object.keys(fa).filter(function (k) { return vicino(fa[k], Dx, 1e-9); });
 t('S2.5a: distanza tra le accensioni a terra', ga.length === 1 && ga[0] === giusta('b1-S2.5a'), Dx);
 // nel riferimento con velocità V i due eventi hanno la stessa posizione: xf − V·t0 = xc − V(t0 + τ)
 t('S2.5b: nel riferimento con V le posizioni coincidono', vicino(xf - V * t0, xc - V * (t0 + tau), 1e-9));
 var fb = { 'V = −L/τ + a(t + τ/2)': -L / tau + a * (t0 + tau / 2), 'V = L/τ + a(t + τ/2)': L / tau + a * (t0 + tau / 2), 'V = a(t + τ/2)': a * (t0 + tau / 2), 'V = −L/τ': -L / tau };
 var gb = Object.keys(fb).filter(function (k) { return vicino(fb[k], V, 1e-9); });
 t('S2.5b: formula della velocità', gb.length === 1 && gb[0] === giusta('b1-S2.5b'), V);
})();
(function () { // es. 6: bullone, simulazione a terra
 var hC = 2.7, ac = 1.2, v0 = ac * 2.0, dt = 1e-6, tt = 0, yb = hC, vb = v0, yf = 0, vf = v0, perc = 0;
 while (yb > yf) { var nb = yb + vb * dt - G * dt * dt / 2; perc += Math.abs(nb - yb); yb = nb; vb -= G * dt; yf += vf * dt + ac * dt * dt / 2; vf += ac * dt; tt += dt; }
 var spost = yb - hC;
 t('S2.6a: tempo di caduta 0,70 s', vicino(tt, 0.7003, 1e-3) && giusta('b1-S2.6a') === '0,70 s', tt);
 t('S2.6b: spostamento −0,725 m e percorso 1,31 m', Math.abs(spost + 0.725) < 0.001 && Math.abs(perc - 1.312) < 0.002 && giusta('b1-S2.6b') === 'spostamento −0,725 m; percorso 1,31 m', spost + ' ' + perc);
 t('S2.6c: medie −1,04 e 1,87 m/s', Math.abs(spost / tt + 1.035) < 0.005 && Math.abs(perc / tt - 1.873) < 0.005 && giusta('b1-S2.6c') === '⟨Vy⟩ = −1,04 m/s; scalare 1,87 m/s', spost / tt + ' ' + perc / tt);
 t('S2.6: l\'avviso cita i numeri della scheda (−0,73 e 1,33)', /0,73/.test(Qz['b1-S2.6b'].f) && /1,33/.test(Qz['b1-S2.6b'].f));
})();
(function () { // es. 7: canoista e papera con una corrente qualsiasi
 var V = 3, c = 11, tA = 0.5, xc = (c + V) * tA, xp = V * tA, tm = (xc - xp) / ((c - V) + V), dist = xp + V * tm; // dopo l'inversione si avvicinano a c
 t('S2.7: la papera percorre 3 km in 1 h ⇒ V = 3 km/h', vicino(tA + tm, 1, 1e-12) && vicino(dist, 3, 1e-12) && giusta('b1-S2.7') === '3 km/h');
})();
(function () { // es. 8: v = kx integrato numericamente
 var k = 0.4, x0 = 2, T = 3, y = rk4(function (tt, y) { return [k * y[0]]; }, [x0], 0, T, 30000)[0];
 t('S2.8a: x(t) = x₀e^(kt) ⇒ v e a dell\'opzione', vicino(y, x0 * Math.exp(k * T), 1e-9) && giusta('b1-S2.8a') === 'v = kx₀e^(kt), a = k²x₀e^(kt)');
 var x1 = 7, t1 = bis(function (tt) { return rk4(function (s, y) { return [k * y[0]]; }, [x0], 0, tt, 4000)[0] - x1; }, 0, 10), vm = (x1 - x0) / t1;
 var f = { 'k(x₁ − x₀)/ln(x₁/x₀)': k * (x1 - x0) / Math.log(x1 / x0), 'k(x₁ + x₀)/2': k * (x1 + x0) / 2, 'k(x₁ − x₀)': k * (x1 - x0), '(x₁ − x₀)/ln(x₁/x₀)': (x1 - x0) / Math.log(x1 / x0) };
 var gg = Object.keys(f).filter(function (kk) { return vicino(f[kk], vm, 1e-7); });
 t('S2.8b: velocità media fino a x₁', gg.length === 1 && gg[0] === giusta('b1-S2.8b'), vm);
})();
(function () { // es. 9
 var V0 = 10, tau = 5, x = function (tt) { return simpson(function (s) { return V0 * (1 - s / tau); }, 0, tt); };
 t('S2.9a: x(6) = 24, x(10) = 0, x(20) = −200 cm', vicino(x(6), 24, 1e-9) && Math.abs(x(10)) < 1e-9 && vicino(x(20), -200, 1e-9) && giusta('b1-S2.9a') === '+24 cm, 0 cm, −200 cm');
 var z = [bis(function (tt) { return x(tt) - 10; }, 0, 5), bis(function (tt) { return x(tt) - 10; }, 5, 10), bis(function (tt) { return x(tt) + 10; }, 10, 20)];
 var testo = z.map(function (v) { return (Math.round(v * 100) / 100).toFixed(2); });
 t('S2.9b: istanti a 10 cm: 1,13 s; 8,87 s; 10,9 s', testo.join() === '1.13,8.87,10.92' && giusta('b1-S2.9b') === '1,13 s; 8,87 s; 10,9 s', testo.join());
 var s = function (tt) { return simpson(function (u) { return Math.abs(V0 * (1 - u / tau)); }, 0, tt, 20000); };
 t('S2.9c: distanza 24 cm e 34 cm', vicino(s(4), 24, 1e-6) && vicino(s(8), 34, 1e-4) && giusta('b1-S2.9c') === '24 cm e 34 cm', s(4) + ' ' + s(8));
})();
(function () { // es. 10: integrale del tempo lungo il pendio
 var H = 3000, Gr = 0.01, T0 = 293.15, vs = 343, Lp = Math.SQRT2 * H;
 var tempo = simpson(function (u) { var y = H - u / Math.SQRT2, T = T0 - Gr * y; return 1 / (vs * Math.sqrt(T / T0)); }, 0, Lp, 20000);
 t('S2.10: 12,70 s (integrale numerico)', Math.abs(tempo - 12.70) < 0.005 && giusta('b1-S2.10') === '12,70 s', tempo);
 t('S2.10: 12,37 s è la velocità costante (distrattore)', Math.abs(Lp / vs - 12.37) < 0.005);
})();

/* ---------- compiti veri ---------- */
(function () { // fotocellule: simulazione del lancio
 var g = 9.7, v0 = 15, hA = 2, H = 4.5, hB = hA + H;
 function attraversa(h) { var ts = []; var y = 0, v = v0, dt = 1e-5, tt = 0, sopra = false; while (tt < 4) { y += v * dt - g * dt * dt / 2; v -= g * dt; tt += dt; var s = y > h; if (s !== sopra) { ts.push(tt); sopra = s; } } return ts[1] - ts[0]; }
 var dA = attraversa(hA), dB = attraversa(hB);
 var f = { 'g = 8H/(ΔT_A² − ΔT_B²)': 8 * H / (dA * dA - dB * dB), 'g = 8H/(ΔT_A − ΔT_B)²': 8 * H / Math.pow(dA - dB, 2), 'g = 2H/(ΔT_A² − ΔT_B²)': 2 * H / (dA * dA - dB * dB), 'g = 4H/(ΔT_A² − ΔT_B²)': 4 * H / (dA * dA - dB * dB) };
 var gg = Object.keys(f).filter(function (k) { return vicino(f[k], g, 1e-3); });
 t('ex A7-2223-1: g ricavata dalle fotocellule simulate', gg.length === 1 && gg[0] === giusta('ex-A7-2223-1'), f[giusta('ex-A7-2223-1')]);
})();
(function () { // aereo: dv/dt = −K v − K V0
 var V0 = 70, K = 0.13, ts = Math.log(2) / K, D = rk4(function (tt, y) { return [y[1], -K * y[1] - K * V0]; }, [0, V0], 0, ts, 20000);
 t('ex C1-2223-1: si ferma in t* = ln2/K', Math.abs(D[1]) < 1e-9);
 var Dd = D[0], f = { '(D/V₀)·ln2/(1 − ln2)': Dd / V0 * Math.log(2) / (1 - Math.log(2)), '2D/V₀': 2 * Dd / V0, 'D/(V₀ ln2)': Dd / (V0 * Math.log(2)), '(D/V₀)·ln2': Dd / V0 * Math.log(2) };
 var gg = Object.keys(f).filter(function (k) { return vicino(f[k], ts, 1e-7); });
 t('ex C1-2223-1: formula del tempo di arresto', gg.length === 1 && 't* = ' + gg[0] === giusta('ex-C1-2223-1'), ts);
})();
(function () { // automobilina: B dalla condizione s2 = s1/2 con l'integrale di v
 var tau = 5, B = bis(function (B) { var s1 = simpson(function (s) { return 1 / (s + B); }, 0, tau), s2 = simpson(function (s) { return 1 / (s + B); }, tau, 2 * tau); return s2 - s1 / 2; }, 0.01, 100);
 t('ex A6-2425-1: B ≈ 3,09 s = 5(√5 − 1)/2', vicino(B, 5 * (Math.sqrt(5) - 1) / 2, 1e-6) && giusta('ex-A6-2425-1') === 'B = 5(√5 − 1)/2 s ≈ 3,09 s', B);
})();

console.log(ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
