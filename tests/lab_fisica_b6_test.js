/* Test dei laboratori rifatti del Blocco 6 di Fisica (lab_urto1, lab_urto2, lab_razzo, lab_corda).
 * Controlli comuni in lab_fisica_prova.js; qui la fisica mostrata è rifatta per un'altra strada: urti simulati con una molla durissima, razzo a
 * pacchetti di gas seguiti uno per uno, corda dal teorema della quantità di moto, e i numeri scritti nelle spiegazioni ricalcolati. */
var P = require('./lab_fisica_prova.js'), ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180, q = Math.sqrt, sin = Math.sin, cos = Math.cos;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-4) * Math.max(1, Math.abs(b)); }
function istanti(T, n) { var a = []; for (var i = 1; i < n; i++) a.push(T * i / n); return a; }
var U1 = P.controlli(t, 6, 'urto1'), U2 = P.controlli(t, 6, 'urto2'), R = P.controlli(t, 6, 'razzo'), C = P.controlli(t, 6, 'corda');

/* ---------- urto in 1D: due masse con una molla di contatto che restituisce solo e² dell'energia ---------- */
[{ m1: 2, m2: 1, v1: 6, v2: 0, e: 1 }, { m1: 1, m2: 5, v1: 4, v2: -7, e: 0.6 }, { m1: 7, m2: 0.5, v1: 9, v2: 3, e: 0.3 }, { m1: 3, m2: 3, v1: 5, v2: -5, e: 0 }].forEach(function (p) {
 var c = U1.core, M = c.modello(p), nome = 'urto1 m = ' + p.m1 + ', ' + p.m2 + ' v = ' + p.v1 + ', ' + p.v2 + ' e = ' + p.e, mu = p.m1 * p.m2 / (p.m1 + p.m2), k = 4e5 * mu, x1 = c.DA1, x2 = c.DA2, v1 = p.v1, v2 = p.v2, n = 400000, dt = M.T / n, i, esce = false, err = 0;
 for (i = 0; i <= n; i++) { // molla k in entrata, k·e² in uscita: ridà proprio la frazione e² dell'energia relativa
  if (i % 8000 === 0) { var z = c.stato(p, M, i * dt); if (Math.abs(i * dt - M.tc) > 0.02 * M.T) err = Math.max(err, Math.abs(z.x1 - x1) + Math.abs(z.x2 - x2)); }
  var d = x1 - x2, f = 0; if (d > 0) { if (v1 < v2) esce = true; if (!esce) f = k * d; else f = k * p.e * p.e * d; } if (p.e === 0 && esce) { var vm = (p.m1 * v1 + p.m2 * v2) / (p.m1 + p.m2); v1 = v2 = vm; f = 0; } v1 -= f / p.m1 * dt; v2 += f / p.m2 * dt; x1 += v1 * dt; x2 += v2 * dt;
 }
 t(nome + ': stesse posizioni della simulazione con la molla', err < 0.06, err.toFixed(4));
 t(nome + ': P e velocità del CM non cambiano, energia = K₁ + K₂ + persa = CM + relativa + persa', istanti(M.T, 40).every(function (u) { var z = c.stato(p, M, u); return vic(z.p1 + z.p2, p.m1 * p.v1 + p.m2 * p.v2, 1e-9) && vic(z.K1 + z.K2 + z.persa, M.R.Ki, 1e-9) && vic(z.Kcm + z.Krel + z.persa, M.R.Ki, 1e-9); }));
 t(nome + ': non si compenetrano e finiscono sulla rotaia', istanti(M.T, 60).concat(M.T).every(function (u) { var z = c.stato(p, M, u); return z.x1 <= z.x2 + 1e-9 && Math.abs(z.x1) <= c.BORDO + 1e-6 && Math.abs(z.x2) <= c.BORDO + 1e-6; }) && vic(c.stato(p, M, M.tc).x1, c.stato(p, M, M.tc).x2, 1e-9));
});
(function () { var mx = 0, mm = 0, m; for (m = 0.01; m < 6; m += 0.0005) { var v = 3 * (m - 3 * 2) / (m + 2), K = v < 0 ? 0.5 * m * v * v : 0; if (K > mx) { mx = K; mm = m; } } t('urto1: numeri di compiti e spiegazioni', vic(mm, 0.928, 1e-3) && vic((2 * q(3) - 3) * 2, 0.928, 1e-3) && vic(q(0.98), 0.98995, 1e-5) && vic(10 * (1 - 0.98995) / 2, 0.05, 1e-3) && vic(q(G * 1 / 2), 2.2147, 1e-4) && vic((1 - 0.7071 * 0.7071) / 2, 0.25, 1e-4), mm); })();

/* ---------- urto in 2D: dischi con repulsione durissima, lanciati con la mira della figura ---------- */
[{ m1: 2, m2: 1, v: 4, chi: 90 }, { m1: 1, m2: 1, v: 5, chi: 120 }, { m1: 1, m2: 6, v: 10, chi: 150 }, { m1: 8, m2: 3, v: 2, chi: 40 }].forEach(function (p) {
 var c = U2.core, M = c.modello(p), nome = 'urto2 ' + p.m1 + ' contro ' + p.m2 + ' χ = ' + p.chi, z0 = c.stato(p, M, 0), a = z0.a.slice(), b = [0, 0], va = [p.v, 0], vb = [0, 0], rr = c.raggio(p.m1) + c.raggio(p.m2), k = 1e8 * p.m1, n = 300000, dt = M.T / n, i;
 for (i = 0; i < n; i++) { var dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy), f = d < rr ? k * (rr - d) : 0; va[0] += f * dx / d / p.m1 * dt; va[1] += f * dy / d / p.m1 * dt; vb[0] -= f * dx / d / p.m2 * dt; vb[1] -= f * dy / d / p.m2 * dt; a[0] += va[0] * dt; a[1] += va[1] * dt; b[0] += vb[0] * dt; b[1] += vb[1] * dt; }
 var z = c.stato(p, M, M.T); t(nome + ': stesso arrivo dei dischi simulati', Math.hypot(z.a[0] - a[0], z.a[1] - a[1]) < 0.02 && Math.hypot(z.b[0] - b[0], z.b[1] - b[1]) < 0.02 && vic(z.v1[0], va[0], 6e-3) && vic(z.v1[1], va[1], 6e-3), [z.a, a].join(' | '));
 t(nome + ': quantità di moto ed energia conservate, CM in moto rettilineo', istanti(M.T, 30).every(function (u) { var w = c.stato(p, M, u); return vic(p.m1 * w.v1[0] + p.m2 * w.v2[0], p.m1 * p.v, 1e-9) && vic(p.m1 * w.v1[1] + p.m2 * w.v2[1], 0, 1e-9) && vic(w.K1 + w.K2, M.K0, 1e-9) && vic(w.cm[1], z0.cm[1], 1e-9) && vic(w.cm[0], z0.cm[0] + p.m1 * p.v / (p.m1 + p.m2) * u, 1e-9); }));
 t(nome + ': la distanza della mira è (r₁ + r₂)cos(χ/2) e l’energia ceduta segue 1 − b²/(r₁ + r₂)²', vic(z0.a[1], M.b, 1e-9) && vic(z.K2 / M.K0, 4 * p.m1 * p.m2 / Math.pow(p.m1 + p.m2, 2) * (1 - M.b * M.b / rr / rr), 1e-9));
});
/* deviazione più grande del disco in arrivo: provando tutti gli urti (θ₁ calcolato qui dalle due velocità), a masse uguali non si arriva mai a 90° */
[[3, 1, false], [5, 2, false], [2, 2, true], [1, 1, true], [1, 2, true], [0.5, 8, true]].forEach(function (m) {
 var mx = 0, chi, V = m[0] / (m[0] + m[1]), u = m[1] / (m[0] + m[1]), mio = U2.core.modello({ m1: m[0], m2: m[1], v: 1, chi: 60 }).R.thMax / RAD; for (chi = 0.001; chi < 180; chi += 0.001) mx = Math.max(mx, Math.atan2(u * sin(chi * RAD), V + u * cos(chi * RAD)) / RAD);
 t('urto2 ' + m[0] + ' contro ' + m[1] + ': la deviazione più grande è quella scritta' + (m[2] ? ' (limite)' : ''), Math.abs(mx - mio) < 0.02 && vic(mio, m[0] > m[1] ? Math.asin(m[1] / m[0]) / RAD : m[0] === m[1] ? 90 : 180, 1e-9), mx.toFixed(3) + ' e ' + mio.toFixed(3));
});
t('urto2: numeri di compiti e spiegazioni', vic(Math.asin(0.5) / RAD, 30) && vic(180 - Math.acos(0.5) / RAD, 120) && vic(75 - 0.5 * 30, 60) && vic(2 * Math.asin(q(9 / 16)) / RAD, 97.2, 1e-3));

/* ---------- razzo: pacchetti di gas seguiti uno per uno ---------- */
[{ M0: 20000, fr: 0.25, u: 2500, q: 200, vert: false, n: 4 }, { M0: 100, fr: 0.8, u: 500, q: 2, vert: false, n: 20 }, { M0: 20000, fr: 0.25, u: 2500, q: 200, vert: true, n: 4 }, { M0: 20000, fr: 0.4, u: 2500, q: 60, vert: true, n: 4 }].forEach(function (p) {
 var c = R.core, M = c.modello(p), nome = 'razzo ' + (p.vert ? 'dalla rampa' : 'nello spazio') + ' q = ' + p.q, n = 40000, tb = p.M0 * (1 - p.fr) / p.q, dt = tb / n, m = p.M0, v = 0, y = 0, dm = p.q * dt, i, err = 0, ey = 0, gg = p.vert ? G : 0, sommaP = 0, G0 = [];
 for (i = 0; i < n; i++) { var v1 = v + dm / (m - dm / 2) * p.u - gg * dt; if (p.vert && y <= 0 && v1 < 0) v1 = 0; if (!p.vert) { G0.push([dm, y, (v + v1) / 2 - p.u, (i + 0.5) * dt]); sommaP += dm * ((v + v1) / 2 - p.u); } y += (v + v1) / 2 * dt; v = v1; m -= dm; if (i % 1000 === 999) { var z = c.stato(p, M, (i + 1) * dt); err = Math.max(err, Math.abs(z.v - v)); ey = Math.max(ey, Math.abs(z.y - y)); } }
 t(nome + ': velocità e strada dei pacchetti di gas', err < 3e-4 * p.u && ey < 1e-3 * Math.max(1, Math.abs(y)), err.toFixed(3) + ' m/s, ' + ey.toFixed(2) + ' m su ' + y.toFixed(0));
 t(nome + ': a fine gas quello che dà modello', vic(M.fine.v, v, 1e-3) && vic(M.fine.m, p.M0 * p.fr, 1e-9));
 if (!p.vert) {
  t(nome + ': quantità di moto di razzo e gas uguali e opposte', vic(-sommaP / (M.fine.m * M.fine.v), 1, 1e-3));
  t(nome + ': il centro di massa di razzo e gas resta dov’è', [0.3, 0.7, 1, 1.15].every(function (f) { var tt = f * tb, s = 0, z = c.stato(p, M, tt); G0.forEach(function (g) { if (g[3] < tt) { var w = c.gas(p, M, g[3], tt); s += g[0] * w.x; } }); return Math.abs(s + z.m * z.y) < 2e-3 * z.m * Math.max(z.y, 1); }));
 } else t(nome + ': resta sulla rampa finché la spinta non supera il peso', vic(M.t0, Math.max(0, (p.M0 - p.u * p.q / G) / p.q), 1e-9) && c.stato(p, M, M.t0 * 0.99).y === 0);
 var V = 0, mm = p.M0, mu = p.M0 * (1 - p.fr) / p.n; for (i = 0; i < p.n; i++) { V = (mm * V - mu * (V - p.u)) / (mm - mu); mm -= mu; }
 var W = 0; for (i = 0, mm = p.M0; i < p.n; i++) { W += p.u * mu / mm; mm -= mu; } t(nome + ': n colpi con u rispetto al razzo prima dello sparo', vic(c.colpi(p, p.n, p.n), W, 1e-9) && c.colpi(p, p.n, p.n) <= p.u * Math.log(1 / p.fr) && W <= V);
});
t('razzo: tanti colpi piccoli fanno il logaritmo', vic(R.core.colpi({ M0: 1, fr: 0.25, u: 1 }, 20000, 20000), Math.log(4), 1e-4));
t('razzo: numeri di compiti e spiegazioni', vic(R.core.colpi({ M0: 100, fr: 0.8, u: 500 }, 20, 20), 111, 3e-3) && vic(500 * Math.log(1.25), 111.6, 1e-3) && vic(1 / Math.E, 0.368, 1e-3) && vic(20000 * G / 2500, 78.5, 1e-3) && vic(2500 * Math.log(4), 3466, 1e-3) && vic(15000 / ((3466 - 3000) / G), 316, 2e-3) && vic(21 * G * 5000 / 2500, 412, 1e-3));

/* ---------- corda: N dal teorema della quantità di moto, anello per anello ---------- */
[{ m: 2, L: 1.5 }, { m: 0.4, L: 2.8 }].forEach(function (p) {
 var c = C.core, M = c.modello(p), tf = q(2 * p.L / G), h = tf * 1e-5, qm = function (u) { return p.m / p.L * Math.max(p.L - G * u * u / 2, 0) * G * u; }; // verso il basso
 t('corda L = ' + p.L + ': mg − N = variazione della quantità di moto', istanti(tf, 40).every(function (u) { return vic(c.stato(p, M, u).N, p.m * G - (qm(u + h) - qm(u - h)) / 2 / h, 1e-5); }));
 var n = 4000, dl = p.L / n, dm = p.m / n, I = 0, i; for (i = 0; i < n; i++) { var ta = q(2 * (i + 0.5) * dl / G); if (ta < tf * 0.8) I += dm * G * ta + dm * G * (tf * 0.8 - ta); } var J = 0; for (i = 0; i < 2000; i++) J += c.stato(p, M, (i + 0.5) / 2000 * tf * 0.8).N * tf * 0.8 / 2000; // impulso: fermare ogni anello e poi reggerlo
 t('corda L = ' + p.L + ': l’impulso della bilancia ferma e regge ogni anello', vic(J, I, 2e-3), J + ' ' + I);
 t('corda L = ' + p.L + ': peso + urto = lettura; alla fine mg', istanti(M.T, 30).every(function (u) { var z = c.stato(p, M, u); return vic(z.pesa + z.urto, z.N, 1e-9); }) && vic(c.stato(p, M, M.T).N, p.m * G, 1e-9) && vic(c.stato(p, M, tf * 0.999999).N, 3 * p.m * G, 1e-4));
});
t('corda: numeri delle spiegazioni', vic(q(2 * 1.5 / 3 / G), 0.319, 2e-3) && vic(1 / q(3), 0.577, 1e-3) && vic(G * 0.18, 1.766, 1e-3) && vic(90 / 3 / G, 3.058, 1e-3) && vic(100 / 3 / G, 3.398, 1e-3));
console.log('\n' + ok + ' ok, ' + ko + ' ko'); process.exit(ko ? 1 : 0);
