/* Test dei laboratori rifatti del Blocco 8 di Fisica (lab_piano, lab_biliardo, lab_cuneo, lab_cupola).
 * Controlli comuni in lab_fisica_prova.js; qui la fisica mostrata è rifatta per un'altra strada: moti integrati con le forze (peso, normale, attrito
 * che cambia verso), sistemi di equazioni risolti a parte, conservazioni, e i numeri delle spiegazioni ricalcolati. */
var P = require('./lab_fisica_prova.js'), ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180, q = Math.sqrt, sin = Math.sin, cos = Math.cos, tan = Math.tan;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-4) * Math.max(1, Math.abs(b)); }
function istanti(T, n) { var a = []; for (var i = 1; i < n; i++) a.push(T * i / n); return a; }
function zero(f, a, b) { var fa = f(a), m, i; for (i = 0; i < 200; i++) { m = (a + b) / 2; if ((f(m) > 0) === (fa > 0)) a = m; else b = m; } return m; }
function risolvi(A, b) { var n = b.length, i, j, k; for (i = 0; i < n; i++) { var m = i; for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; var x = A[i]; A[i] = A[m]; A[m] = x; x = b[i]; b[i] = b[m]; b[m] = x; for (j = i + 1; j < n; j++) { var f = A[j][i] / A[i][i]; for (k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } } var s = []; for (i = n - 1; i >= 0; i--) { var v = b[i]; for (j = i + 1; j < n; j++) v -= A[i][j] * s[j]; s[i] = v / A[i][i]; } return s; }
var KI = { sfera: 0.4, cilindro: 0.5, guscio: 2 / 3, anello: 1 }; // I = k·mR², riscritti qui
var A = P.controlli(t, 8, 'piano'), B = P.controlli(t, 8, 'biliardo', { extra: function (p, M) { return { h: p.hq * p.R, 'ω_0': M.B.w0 }; } }), C = P.controlli(t, 8, 'cuneo', { extra: function () { return { R: 0.1 }; } }), D = P.controlli(t, 8, 'cupola');

/* ---------- gara sul piano: a ogni passo l'attrito è quello che serve a rotolare, oppure μN se non basta ---------- */
[{ corpo: 'cilindro', th: 30, mu: 0.5, m: 2, R: 0.15, L: 2 }, { corpo: 'sfera', th: 55, mu: 0.42, m: 0.7, R: 0.08, L: 3.3 }, { corpo: 'anello', th: 60, mu: 0.3, m: 5, R: 0.3, L: 1.1 }].forEach(function (p) {
 var c = A.core, M = c.modello(p), nome = 'gara θ = ' + p.th + ' μ = ' + p.mu, arrivi = {};
 c.ORD.forEach(function (corpo) {
  var k = KI[corpo], th = p.th * RAD, N = p.m * G * cos(th), I = k * p.m * p.R * p.R, s = 0, v = 0, w = 0, fi = 0, Q = 0, dt = 2e-5, T = 0, err = 0, n = 0;
  while (s < p.L) { var f = Math.min(p.m * G * sin(th) / (1 + 1 / k), p.mu * N), a = G * sin(th) - f / p.m, al = f * p.R / I; Q += f * Math.max(0, v - w * p.R) * dt; s += v * dt + a * dt * dt / 2; fi += w * dt + al * dt * dt / 2; v += a * dt; w += al * dt; T += dt; if (++n % 2000 === 0) { var z = c.stato(p, M, corpo, T); err = Math.max(err, Math.abs(z.s - s), Math.abs(z.fi - fi) * p.R, Math.abs(z.v - v), Math.abs(z.Q - Q) / M.E); } }
  arrivi[corpo] = T; t(nome + ', ' + corpo + ': stesso moto, stesso calore, stesso arrivo', err < 1e-3 && vic(M.o[corpo].tempo, T, 1e-4), err.toExponential(1));
  t(nome + ', ' + corpo + ': energia e velocità del punto che tocca', istanti(M.o[corpo].tempo, 20).every(function (u) { var z = c.stato(p, M, corpo, u); return vic(z.Kt + z.Kr + z.Q + z.U, M.E, 1e-9) && (M.o[corpo].rotola ? Math.abs(z.striscia) < 1e-9 : z.striscia > 0); }));
 });
 t(nome + ': posti all’arrivo in ordine di tempo', c.ORD.every(function (x) { return c.posto(M, x) === 1 + c.ORD.filter(function (y) { return arrivi[y] < arrivi[x] - 1e-4; }).length; }));
});
t('gara: massa e raggio non cambiano i tempi', ['sfera', 'anello'].every(function (k) { var a = A.core.modello({ corpo: k, th: 25, mu: 0.6, m: 1, R: 0.1, L: 2 }), b = A.core.modello({ corpo: k, th: 25, mu: 0.6, m: 9, R: 0.35, L: 2 }); return vic(a.R.tempo, b.R.tempo, 1e-12); }));
t('gara: numeri di esercizi e spiegazioni', vic(5 / 7 * G * 0.5, 3.5, 1e-2) && vic(2 / 7 * tan(30 * RAD), 0.165, 1e-3) && vic(q(4 * G / 3), 3.62, 1e-3) && vic(tan(45 * RAD) / 3, 0.333, 1e-3) && vic(tan(40 * RAD) / 2, 0.4195, 1e-3) && vic(9 / G, 0.917, 1e-3) && vic(9 / G / sin(20 * RAD), 2.68, 1e-3) && vic(Math.asin(7 / G) / RAD, 45.5, 1e-3) && vic(7 / G, 0.714, 1e-3) && vic(2 / 7 * tan(45.5 * RAD), 0.29, 5e-3));

/* ---------- biliardo: attrito che cambia verso con la velocità del punto di contatto ---------- */
[{ m: 0.17, R: 0.028, J: 0.3, hq: 1, mu: 0.2 }, { m: 0.2, R: 0.031, J: 0.15, hq: 1.85, mu: 0.12 }, { m: 0.15, R: 0.026, J: 0.4, hq: 0.3, mu: 0.3 }, { m: 0.17, R: 0.028, J: 0.3, hq: 1.4, mu: 0.2 }].forEach(function (p) {
 var c = B.core, M = c.modello(p), nome = 'biliardo h = ' + p.hq + 'R', I = 0.4 * p.m * p.R * p.R, v = p.J / p.m, w = p.J * (p.hq * p.R - p.R) / I, x = 0, fi = 0, n = 200000, dt = M.T / n, i, err = 0, Q = 0, L0 = p.m * v * p.R + I * w, ferma = null, segno = v - w * p.R > 0 ? 1 : -1;
 if (Math.abs(v - w * p.R) < 1e-9) ferma = 0;
 for (i = 1; i <= n; i++) { var u = v - w * p.R; if (ferma === null && u * segno <= 0) { ferma = i * dt; w = v / p.R; } var f = ferma === null ? -segno * p.mu * p.m * G : 0; Q -= f * u * dt; x += v * dt; fi += w * dt; v += f / p.m * dt; w -= f * p.R / I * dt; if (i % 5000 === 0) { var z = c.stato(p, M, i * dt); err = Math.max(err, Math.abs(z.v - v), Math.abs(z.wR - w * p.R), Math.abs(z.x - x), Math.abs(z.fi - fi) * p.R, Math.abs(z.Q - Q) / M.K0); } }
 t(nome + ': stesso moto e stesso calore', err < 2e-3, err.toExponential(1)); t(nome + ': smette di strisciare quando dice', Math.abs(ferma - M.B.t) < 3e-4 * Math.max(M.T, 0.1), ferma + ' ' + M.B.t);
 t(nome + ': momento angolare rispetto al tavolo ed energia', istanti(M.T, 30).every(function (u) { var z = c.stato(p, M, u); return vic(p.m * z.v * p.R + I * z.wR / p.R, L0, 1e-9) && vic(z.Kt + z.Kr + z.Q, M.K0, 1e-9) && z.Q > -1e-12; }));
 t(nome + ': v finale = (5/7)(h/R)v₀', vic(M.B.vf, 5 / 7 * p.hq * p.J / p.m, 1e-9) && vic(M.xf, x, 2e-3));
});
(function () {
 function calore(h) { return 1 - 0.7 * Math.pow(5 / 7 * h, 2) / (0.5 + 0.2 * 6.25 * (h - 1) * (h - 1)); } var h5 = zero(function (h) { return calore(h) - 0.5; }, 0.3, 1.2), v = q(0.4 * 0.2 * G * 49 / 12);
 t('biliardo: numeri di esercizi e spiegazioni', vic(5 * 6 / 7, 4.29, 1e-3) && vic(2 * 6 / 7 / 0.2 / G, 0.874, 1e-3) && vic(1.2 * 7 / 5, 1.68, 1e-9) && vic(h5, 0.86, 5e-3) && vic(calore(1), 2 / 7, 1e-9) && vic(v, 1.79, 1e-3) && vic(v * 0.17, 0.304, 1e-3) && vic(5 / 7 * 9 / 5, 9 / 7, 1e-9), h5 + ' ' + v);
 var p = { m: 0.17, R: 0.028, J: 0.3, hq: 0.5, mu: 0.2 }, b = B.core.modello(p).B; t('biliardo: esercizio a quota R/2', vic(b.t, 9 * 0.3 / 14 / 0.2 / 0.17 / G, 1e-9) && vic(b.vf, 5 * 0.3 / 14 / 0.17, 1e-9) && vic(b.x, 171 * 0.09 / 392 / 0.2 / 0.17 / 0.17 / G, 1e-9));
})();

/* ---------- cuneo libero: cinque equazioni (corpo in x e y, momenti, cuneo, contatto) risolte insieme ---------- */
[{ corpo: 'cilindro', M: 3, m: 1, al: 35, h: 0.5 }, { corpo: 'sfera', M: 1.2, m: 4, al: 62, h: 1.1 }, { corpo: 'anello', M: 12, m: 2, al: 20, h: 0.3 }, { corpo: 'guscio', M: 2, m: 2, al: 45, h: 0.8 }].forEach(function (p) {
 var c = C.core, M = c.modello(p), k = KI[p.corpo], s = sin(p.al * RAD), o = cos(p.al * RAD), nome = 'cuneo ' + p.corpo + ' α = ' + p.al;
 // incognite: A (cuneo verso sinistra), s̈, N, f; x verso destra, y verso l'alto
 var z = risolvi([[-p.m, p.m * o, -s, o], [0, -p.m * s, -o, -s], [0, k * p.m, 0, -1], [p.M, 0, -s, o]], [0, -p.m * G, 0, 0]);
 t(nome + ': accelerazioni e forze dal sistema delle quattro equazioni', vic(M.R.A, z[0], 1e-9) && vic(M.R.srel, z[1], 1e-9) && vic(M.N, z[2], 1e-9) && vic(M.R.attrito, z[3], 1e-9), z.join(' '));
 var x0 = c.stato(p, M, 0).xcm; t(nome + ': energia, quantità di moto orizzontale e centro di massa', istanti(M.T, 30).every(function (u) { var w = c.stato(p, M, u); return vic(w.Kc + w.Kt + w.Kr + w.U, M.E, 1e-9) && vic(w.pc, w.px, 1e-9) && vic(w.xcm, x0, 1e-9); }));
 var h = 1e-5; t(nome + ': velocità = spostamento nel tempo, corpo sempre sulla faccia', istanti(M.T, 12).every(function (u) { var a = c.stato(p, M, u - h), b = c.stato(p, M, u), d = c.stato(p, M, u + h); return vic((d.x - a.x) / 2 / h, b.vx, 1e-5) && vic((d.y - a.y) / 2 / h, b.vy, 1e-5) && vic((d.X - a.X) / 2 / h, b.V, 1e-5) && vic((p.h - b.y) / (b.x + b.X), s / o, 1e-9); }));
 var e = c.stato(p, M, M.T); t(nome + ': alla fine è in fondo; strada vista da terra inclinata di β', Math.abs(e.y) < 1e-9 && vic(e.X, M.Xm, 1e-9) && vic(Math.atan((p.h - e.y) / e.x) / RAD, M.beta, 1e-9) && vic(Math.atan2(-e.vy, e.vx) / RAD, M.beta, 1e-9));
});
(function () {
 function acc(a, M, m, k) { var s = sin(a * RAD), c = cos(a * RAD); return m * G * s * c / ((1 + k) * (M + m) - m * c * c); } var mx = 0, am = 0, a; for (a = 5; a < 85; a += 0.01) if (acc(a, 3, 1, 0.5) > mx) { mx = acc(a, 3, 1, 0.5); am = a; }
 t('cuneo: numeri di esercizi e spiegazioni', vic(am, 42.39, 1e-3) && vic(Math.atan(q(5 / 6)) / RAD, 42.4, 1e-3) && vic(5 * G * sin(35 * RAD) * cos(35 * RAD) / (21 + 2 + 5 * Math.pow(sin(35 * RAD), 2)), 0.935, 1e-3) && vic((tan(60 * RAD) - 1) * 2, 1.46, 3e-3) && vic(zero(function (m) { return acc(45, 2, m, 0.5) - 1.5; }, 0.1, 5), 1.32, 2e-3) && vic(1.5 * 3 / (G / 2 - 1.5), 1.32, 2e-3) && vic(0.75 / 1.5 / (1 - 1 / 1.05), 10.5, 1e-9), am);
})();

/* ---------- cupola: angolo integrato dalla cima fino a N = 0, poi volo ---------- */
[{ corpo: 'cilindro', Rc: 1, r: 0.1, m: 1 }, { corpo: 'sfera', Rc: 2.2, r: 0.25, m: 3 }, { corpo: 'anello', Rc: 0.6, r: 0.05, m: 2 }].forEach(function (p) {
 var c = D.core, M = c.modello(p), k = KI[p.corpo], R = p.Rc + p.r, nome = 'cupola ' + p.corpo + ' R = ' + p.Rc, th = 3 * RAD, w = q(2 * G * (1 - cos(th)) / (1 + k) / R), dt = 1e-5, T = 0, err = 0, n = 0, eN = 0, x, y, vx, vy, fi = th * R / p.r;
 while (cos(th) - R * w * w / G > 0) { w += G * sin(th) / (1 + k) / R * dt / 2; th += w * dt; w += G * sin(th) / (1 + k) / R * dt / 2; T += dt; if (++n % 3000 === 0) { var z = c.stato(p, M, T); err = Math.max(err, Math.abs(z.x - R * sin(th)), Math.abs(z.y - R * cos(th)), Math.abs(z.v - R * w)); eN = Math.max(eN, Math.abs(z.N - p.m * (G * cos(th) - R * w * w)), Math.abs(z.f - k * p.m * G * sin(th) / (1 + k))); } }
 t(nome + ': stesso moto e stesse forze fino al distacco', err < 2e-3 && eN < 2e-2 * p.m, err.toExponential(1) + ' ' + eN.toExponential(1)); t(nome + ': stesso istante e stesso angolo di distacco', Math.abs(T - M.tS) < 2e-3 && vic(th / RAD, M.R.thd, 1e-3) && vic(cos(th), 2 / (3 + k), 1e-3), T + ' ' + M.tS);
 x = R * sin(th); y = R * cos(th); vx = R * w * cos(th); vy = -R * w * sin(th); while (y > p.r) { x += vx * dt; y += vy * dt - G * dt * dt / 2; vy -= G * dt; T += dt; } t(nome + ': tocca terra nello stesso punto e nello stesso istante', Math.abs(x - M.xt) < 3e-3 && Math.abs(T - M.T) < 3e-3, x + ' ' + M.xt);
 t(nome + ': energia costante anche in volo; rotolando la rotazione segue la strada', istanti(M.T, 60).every(function (u) { var z = c.stato(p, M, u); return vic(z.Kt + z.Kr + z.U, M.E, 2e-3) && (z.via || vic(z.fi, z.th * RAD * R / p.r, 1e-3)) && z.N >= 0; })); t(nome + ': non entra nella cupola mentre vola', istanti(M.T, 200).every(function (u) { var z = c.stato(p, M, u); return Math.hypot(z.x, z.y) > R - 1e-4; }));
 t(nome + ': quando(θ) riporta al posto giusto', [10, 25, 40].every(function (a) { return vic(c.stato(p, M, c.quando(p, M, a)).th, a, 1e-3); }));
});
(function () {
 var c = D.core; function xt(R) { return c.modello({ corpo: 'sfera', Rc: R, r: 0.1, m: 1 }).xt; }
 t('cupola: numeri di esercizi e spiegazioni', vic(Math.acos(10 / 17) / RAD, 54, 1e-3) && vic(q(10 * G * 1.1 / 17 / 0.01), 25.2, 1e-3) && vic(9 * 3.5 / 2 / G, 1.606, 1e-3) && vic((0.5 + 2 / 1.4) / (1 + 2 / 1.4), 0.794, 1e-3) && vic(Math.acos(0.7941) / RAD, 37.4, 1e-3) && vic(xt(1), 1.16, 5e-3) && vic(2 / 1.16, 1.72, 3e-3) && vic(xt(1.72), 1.95, 2e-3) && vic(zero(function (R) { return xt(R) - 2; }, 1, 3), c.SOL, 5e-3), xt(1) + ' ' + xt(1.76));
})();
console.log('\n' + ok + ' ok, ' + ko + ' ko'); process.exit(ko ? 1 : 0);
