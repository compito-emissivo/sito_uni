/* Test dei laboratori rifatti del Blocco 5 di Fisica (lab_energia, lab_pendolo, lab_molla, lab_potenza).
 * Controlli comuni in lab_fisica_prova.js; qui la fisica mostrata è rifatta per un'altra strada: Newton integrato a parte, derivate numeriche
 * di quello che si vede, bilanci di energia, e i numeri scritti nelle spiegazioni ricalcolati. */
var P = require('./lab_fisica_prova.js'), ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180, q = Math.sqrt;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-4) * Math.max(1, Math.abs(b)); }
function istanti(T, n) { var a = []; for (var i = 1; i < n; i++) a.push(T * i / n); return a; }
function der(f, x, h) { return (f(x + h) - f(x - h)) / (2 * h); }
var E = P.controlli(t, 5, 'energia', { altri: { pozzo: [1, -1] } }), D = P.controlli(t, 5, 'pendolo'), M = P.controlli(t, 5, 'molla'), W = P.controlli(t, 5, 'potenza');

/* ---------- energia ---------- */
function Uv(p, x) { if (p.pot === 'doppia') { x /= p.a; return p.U0 * (x * x * x * x - 2 * x * x); } var e = 1 - Math.exp(-(x - 1) / p.a); return p.U0 * (e * e - 1); }
[{ pot: 'doppia', U0: 4, a: 1, m: 1, E: -2, lato: 'sx', pozzo: 1 }, { pot: 'doppia', U0: 4, a: 1, m: 1, E: -2, lato: 'dx', pozzo: -1 }, { pot: 'doppia', U0: 3, a: 0.7, m: 0.4, E: 1.5, lato: 'dx', pozzo: 1 }, { pot: 'morse', U0: 5, a: 0.5, m: 2, E: -1.5, lato: 'dx', pozzo: 1 }, { pot: 'morse', U0: 2, a: 0.3, m: 1, E: 0.8, lato: 'sx', pozzo: 1 }].forEach(function (p) {
 var C = E.core, m = C.modello(p), nome = 'energia ' + p.pot + ' E = ' + p.E + ' ' + p.lato + (p.pozzo < 0 ? ' buca sinistra' : ''), X = function (s) { return C.stato(p, m, s).x; };
 t(nome + ': parte fermo da un punto d’inversione', vic(Uv(p, X(0)), p.E, 1e-6) && C.stato(p, m, 0).v === 0);
 t(nome + ': K + U = E, forza = −dU/dx, velocità = dx/dt', istanti(m.T, 40).every(function (s) { var z = C.stato(p, m, s); return vic(z.K + Uv(p, z.x), p.E, 1e-3) && vic(z.F, -der(function (x) { return Uv(p, x); }, z.x, 1e-5), 1e-4) && Math.abs(der(X, s, m.T / 5000) - z.v) < 0.01 * Math.max(1, Math.abs(z.v)); }));
 if (m.periodo) { var a = m.I[0], b = m.I[1], n = 4000, s = 0; for (var i = 0; i < n; i++) { var u = PI * (i + 0.5) / n, x = (a + b) / 2 - (b - a) / 2 * Math.cos(u); s += (b - a) / 2 * Math.sin(u) / q(2 * (p.E - Uv(p, x)) / p.m) * PI / n; } t(nome + ': periodo = 2∫dx/v', vic(m.periodo, 2 * s, 2e-3), m.periodo + ' ' + 2 * s); }
 else t(nome + ': senza secondo punto d’inversione il corpo se ne va', m.I[1] === Infinity && X(m.T) > X(0));
});
(function () { // lasciato fermo in un punto qualunque: l'energia è U lì e da lì parte
 var male = [], C = E.core; for (var i = 0; i < 300; i++) { var p = { pot: i % 2 ? 'doppia' : 'morse', U0: 0.5 + 6 * P.caso(), a: 0.3 + P.caso(), m: 1, E: 0, lato: 'sx', pozzo: 1 }, x = p.pot === 'doppia' ? p.a * (3 * P.caso() - 1.5) : 1 + p.a * (4 * P.caso() - 1), f = C.fermoIn(p, x); for (var k in f) p[k] = f[k]; var m = C.modello(p), y = m.x0; if (Math.abs(x) > 1e-3 && !vic(y, x, 1e-3)) male.push(JSON.stringify(p) + ' x = ' + x + ' → ' + y); }
 t('energia: il corpo lasciato in un punto parte proprio da lì', !male.length, male[0]);
})();
t('energia: numeri delle spiegazioni', vic(4 * (Math.pow(1.3, 4) - 2 * 1.69), -2.0956, 1e-3) && vic(2 * 5 / 0.25, 40) && vic(2 * PI / q(40), 0.993, 1e-3) && vic(Math.pow(2 * PI, 2), 39.48, 1e-3));

/* ---------- pendolo ---------- */
[{ modo: 'lasciato', L: 1, m: 1, th0: 60, v0: 6 }, { modo: 'lasciato', L: 2.4, m: 0.3, th0: 90, v0: 6 }, { modo: 'lanciato', L: 1, m: 1, th0: 60, v0: 8 }, { modo: 'lanciato', L: 1, m: 0.5, th0: 60, v0: 5.85 }, { modo: 'lanciato', L: 0.6, m: 2, th0: 60, v0: 2 }].forEach(function (p) {
 var C = D.core, m = C.modello(p), nome = 'pendolo ' + p.modo + ' ' + (p.modo === 'lasciato' ? p.th0 + '°' : p.v0 + ' m/s'), E0 = p.modo === 'lasciato' ? p.m * G * p.L * (1 - Math.cos(p.th0 * RAD)) : p.m * p.v0 * p.v0 / 2, T = m.moto.T, h = T / 3000, S = function (s) { return C.stato(p, m, s); }, X = function (s) { return S(s).x; }, Y = function (s) { return S(s).y; };
 var buoni = istanti(T, 37).filter(function (s) { return !m.moto.tStacco || Math.abs(s - m.moto.tStacco) > 4 * h; });
 t(nome + ': K + U sempre uguale', istanti(T, 37).every(function (s) { return vic(S(s).K + S(s).U, E0, 1e-6); }));
 t(nome + ': la freccia v è la derivata della posizione', buoni.every(function (s) { var z = S(s); return Math.abs(der(X, s, h) - z.vx) < 0.03 * m.R.vBasso + 1e-3 && Math.abs(der(Y, s, h) - z.vy) < 0.03 * m.R.vBasso + 1e-3; }));
 // derivata seconda con passo T/800: il moto è interpolato tra punti fitti, un passo più corto vedrebbe solo il rumore
 var H = T / 800, tol = 0.03 * p.m * G * (1 + m.R.TBasso / (p.m * G)); t(nome + ': con il filo teso peso e tensione danno l’accelerazione vera', istanti(T, 37).every(function (s) { var z = S(s); if (!z.teso) return z.T === 0; if (m.moto.tStacco && Math.abs(s - m.moto.tStacco) < 2 * H) return true; var ax = (X(s + H) - 2 * X(s) + X(s - H)) / H / H, ay = (Y(s + H) - 2 * Y(s) + Y(s - H)) / H / H; return Math.abs(p.m * ax + z.T * z.x / p.L) < tol && Math.abs(p.m * ay + z.T * z.y / p.L + p.m * G) < tol; }));
 var tb = C.primo(m, 'basso'); if (p.modo === 'lasciato') t(nome + ': la domanda si ferma nel punto più basso', tb > 0 && Math.abs(X(tb)) < 0.01 * p.L && vic(S(tb).v, m.R.vBasso, 1e-3), X(tb));
});
t('pendolo: numeri di compiti e spiegazioni', vic(Math.acos(0.6) / RAD, 53.13) && vic(Math.sin(53.13 * RAD), 2 * (1 - Math.cos(53.13 * RAD))) && vic(Math.acos(2 / 3) / RAD, 48.19, 1e-3) && vic(q(5 * G * 1), 7.0036) && vic(q(5 * G * 0.8), 6.264, 1e-3) && vic(Math.acos((3 - 20 / G) / 2) / RAD, 61.3, 5e-3) && vic(q(3.5 * G), 5.86, 1e-3) && vic(16 / 2 / G, 0.815, 1e-3) && vic(Math.acos(1 - 16 / 4 / G) / RAD, 53.7, 5e-3));
(function () { var best = 0, bv = 0; for (var a = 0; a <= 90; a += 0.01) { var v = q(2 * G * Math.cos(a * RAD)) * Math.sin(a * RAD); if (v > bv) { bv = v; best = a; } } t('pendolo dall’orizzontale: velocità verticale massima a 54,7°, dove T = √3 mg', vic(best, 54.74, 1e-3) && vic(3 * Math.cos(best * RAD), q(3), 1e-3), best); })();

/* ---------- molla con attrito: Newton integrato a passi, con l'attrito che non cambia verso finché il blocco non si ferma ---------- */
[{ k: 100, m: 1, mu: 0.2, x0: -0.23544 }, { k: 60, m: 2, mu: 0.1, x0: 0.31 }, { k: 200, m: 0.5, mu: 0.45, x0: -0.2 }, { k: 40, m: 3, mu: 0, x0: 0.1 }].forEach(function (p) {
 var C = M.core, m = C.modello(p), T = C.durata(p, m), nome = 'molla k = ' + p.k + ' μ = ' + p.mu + ' x₀ = ' + p.x0, x = p.x0, v = 0, dt = T / 60000, s = 0, q2 = 0, err = 0, errQ = 0, verso = -Math.sign(p.x0), Fd = p.mu * p.m * G, ferma = false;
 for (var i = 1; i <= 60000; i++) { if (!ferma) { var a = (-p.k * x - verso * Fd) / p.m, vm = v + a * dt / 2, xm = x + vm * dt, a2 = (-p.k * xm - verso * Fd) / p.m, vn = vm + a2 * dt / 2; if (vn * verso <= 0) { s += Math.abs(xm - x); x = xm; v = 0; verso = -Math.sign(x); if (Math.abs(p.k * x) <= Fd * (1 + 1e-3)) ferma = true; } else { s += Math.abs(xm - x); x = xm; v = vn; } } if (i % 3000 === 0) { var z = C.stato(p, m, i * dt); err = Math.max(err, Math.abs(z.x - x)); errQ = Math.max(errQ, Math.abs(z.Q - Fd * s)); } }
 t(nome + ': x(t) come Newton integrato a parte (scarto massimo ' + (err * 1000).toFixed(3) + ' mm)', err < 1e-3 * Math.max(0.1, Math.abs(p.x0)) * 5 && errQ < 5e-3 * p.k * p.x0 * p.x0);
 t(nome + ': K + U + calore = ½kx₀²', istanti(T, 50).every(function (u) { var z = C.stato(p, m, u); return vic(z.K + z.Ue + z.Q, p.k * p.x0 * p.x0 / 2, 1e-9); }));
 t(nome + ': attrito contro la velocità, mai più di μmg', istanti(T, 50).every(function (u) { var z = C.stato(p, m, u); return Math.abs(z.A) <= Fd + 1e-12 && (Math.abs(z.v) < 1e-9 || z.A * z.v <= 0); }));
 if (p.mu) { var f = C.stato(p, m, T); t(nome + ': alla fine sta fermo perché la molla tira meno dell’attrito massimo', f.ferma && Math.abs(p.k * f.x) <= Fd + 1e-9 && vic(f.A, -f.Fel, 1e-9)); }
});
t('molla: numeri di compiti e spiegazioni', vic(12 * 0.2 * G / 100, 0.23544) && vic(2 * 0.2 * G, 3.924, 1e-3) && vic(3 * 0.03924, 0.1177, 1e-3) && vic(0.3 * 2 * G / 60, 0.0981) && vic(7 * 1.962, 13.7, 5e-3) && vic(9 * 1.962, 17.7, 5e-3) && vic(0.1 * 40 / G, 0.408, 2e-3) && vic(0.5 * 40 * (0.09 - 0.01), 0.408 * G * 0.4, 2e-3));
(function () { // il caso della scheda: ampiezze 12, 10, 8, 6, 4, 2, 0 volte μmg/k
 var m = M.core.modello({ k: 100, m: 1, mu: 0.2, x0: -0.23544 }); t('molla, scheda 6 es. 6: 6 mezze oscillazioni e molla a riposo', m.M.mezze === 6 && Math.abs(m.M.fine) < 1e-9 && m.M.punti.every(function (x, i) { return vic(Math.abs(x) / m.d, 12 - 2 * i, 1e-6); }), m.M.punti.join(' '));
})();

/* ---------- potenza costante ---------- */
[{ P: 1.5e6, m: 2.0571e6, v0: 10 }, { P: 6e4, m: 5000, v0: 0 }, { P: 2e5, m: 1200, v0: 3 }].forEach(function (p) {
 var C = W.core, m = C.modello(p), T = m.T, nome = 'potenza ' + p.P / 1000 + ' kW', S = function (s) { return C.stato(p, m, s); };
 t(nome + ': m dv/dt = P/v, dx/dt = v', istanti(T, 40).every(function (s) { var z = S(s), h = T * 1e-5; return vic(p.m * der(function (u) { return S(u).v; }, s, h), p.P / z.v, 1e-3) && vic(der(function (u) { return S(u).x; }, s, h), z.v, 1e-3) && vic(z.F * z.v, p.P, 1e-9); }));
 t(nome + ': il lavoro del motore è tutto energia cinetica', istanti(T, 20).every(function (s) { return vic(S(s).K - S(s).K0, S(s).W, 1e-9); }));
});
t('potenza: numeri di compiti e spiegazioni', vic(0.5 * 1200 * 27.78 * 27.78 / 10 / 1000, 46.3, 2e-3) && vic(2 * 1.5e6 * 360 / 525, 2.057e6, 1e-3) && vic(2.0571e6 * 14625 / 4.5e6, 6690, 2e-3) && W.core.modello({ P: 1.5e6, m: 2.0571e6, v0: 10 }).W.tempo(25) > 359.9 && W.core.modello({ P: 1.5e6, m: 2.0571e6, v0: 10 }).W.tempo(25) < 360.1);
console.log('\n' + ok + ' ok, ' + ko + ' ko'); process.exit(ko ? 1 : 0);
