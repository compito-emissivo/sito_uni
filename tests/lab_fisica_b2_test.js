/* Test dei laboratori rifatti del Blocco 2 di Fisica (lab_proiettile, lab_curvo, lab_fiume).
 * Controlli comuni in lab_fisica_prova.js; qui la fisica mostrata è rifatta per un'altra strada: volo integrato passo per passo, bersaglio che cade
 * integrato insieme alla palla, raggio di curvatura dalla circonferenza per tre punti vicini, traversata integrata e minimi cercati a tappeto. */
var P = require('./lab_fisica_prova.js'), ok = 0, ko = 0, G = 9.81, RAD = Math.PI / 180, q = Math.sqrt, sin = Math.sin, cos = Math.cos;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-4) * Math.max(1, Math.abs(b)); }
function rk(f, y, dt) { function s(a, b, c) { return a.map(function (v, i) { return v + b[i] * c; }); } var k1 = f(y), k2 = f(s(y, k1, dt / 2)), k3 = f(s(y, k2, dt / 2)), k4 = f(s(y, k3, dt)); return y.map(function (v, i) { return v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]); }); }
var L = P.controlli(t, 2, 'proiettile'), C = P.controlli(t, 2, 'curvo'), B = P.controlli(t, 2, 'fiume');
function metti(X, p) { X.st.cop = false; X.st.ex = null; X.st.modo = 'esplora'; (X.c.vedi || []).forEach(function (v) { X.st.vedi[v[0]] = v[2] !== false; }); X.st.p = Object.assign({}, X.c.par, p); X.modello(); return X.st.p; }
function figura(X, tel) { var S = X.S(tel); X.c.disegna(S, X.st, X.A); return S; }

/* ---------- proiettili ---------- */
[{ v0: 20, th: 45, h0: 0 }, { v0: 12.5, th: 70, h0: 17 }, { v0: 33, th: 8, h0: 40 }, { v0: 28, th: 89, h0: 3 }, { v0: 15, th: 0, h0: 22 }].forEach(function (p0) {
 var p = metti(L, p0), M = L.st.M, n = 'proiettile v₀ ' + p.v0 + ', ' + p.th + '°, torre ' + p.h0, dt = 1e-4, y = [0, p.h0, p.v0 * cos(p.th * RAD), p.v0 * sin(p.th * RAD)], u = 0, top = p.h0, bad = 0, prima, i = 0, a;
 while (y[1] >= 0 && u < 20) { prima = y; y = rk(function (z) { return [z[2], z[3], 0, -G]; }, y, dt); u += dt; top = Math.max(top, y[1]); if (++i % 1500 === 0 && y[1] >= 0) { a = L.core.stato(p, M, u); if (!vic(a.x, y[0], 1e-7) || !vic(a.y, y[1], 1e-7) || !vic(a.vx, y[2], 1e-9) || !vic(a.vy, y[3], 1e-7) || !vic(a.v, q(y[2] * y[2] + y[3] * y[3]), 1e-7)) bad++; } }
 var f = prima[1] / (prima[1] - y[1]), T = u - dt + f * dt, R = prima[0] + f * (y[0] - prima[0]);
 t(n + ': posizione e velocità come nel volo integrato', bad === 0 && i > 1500, bad); t(n + ': tempo di volo, gittata e quota massima', vic(M.T, T, 1e-4) && vic(M.L.R, R, 1e-4) && vic(M.L.hmax, top, 1e-5), [T, R, top].map(function (z) { return z.toFixed(3); }).join(' '));
 t(n + ': tutta la traiettoria sta nel foglio, con la stessa scala in orizzontale e in verticale', [false, true].every(function (tel) { var S = figura(L, tel), z = S.car0; return z.X(M.L.R) <= S.x1 + 1e-6 && z.Y(M.L.hmax) >= 0 && vic(z.X(1) - z.X(0), z.Y(0) - z.Y(1), 1e-9) && z.X(0) >= 0; }));
});
[{ v0: 20, th: 34, X: 30, Y: 20 }, { v0: 26, th: 34, X: 30, Y: 20 }, { v0: 20, th: 50, X: 30, Y: 20 }, { v0: 12, th: 60, X: 25, Y: 9 }, { v0: 35, th: 12, X: 48, Y: 11 }, { v0: 9, th: 40, X: 40, Y: 30 }].forEach(function (p0) { ['fermo', 'cade'].forEach(function (b) {
 var p = metti(L, Object.assign({ bers: b, h0: 0 }, p0)), M = L.st.M, dt = 2e-4, y = [0, 0, p.v0 * cos(p.th * RAD), p.v0 * sin(p.th * RAD), p.Y, 0], d = 1e9, k = 0; do { d = Math.min(d, Math.hypot(y[0] - p.X, y[1] - y[4])); y = rk(function (z) { return [z[2], z[3], 0, -G, z[5], b === 'cade' ? -G : 0]; }, y, dt); if (y[4] < 0) { y[4] = 0; y[5] = 0; } k++; } while (y[1] >= 0 && k < 1e5);
 t('bersaglio ' + b + ' a ' + p.X + ' m, tiro ' + p.v0 + ' m/s e ' + p.th + '°: distanza minima della palla e verdetto', vic(M.dmin, d, 3e-3) && (Math.abs(d - M.tol) < 0.01 || M.colpito === d <= M.tol) && (M.colpito ? M.T <= M.L.T : M.T === M.L.T), d.toFixed(3) + ' ' + M.colpito);
}); });
t('bersaglio che cade: mirando dritto si colpisce con qualunque v₀ che ci arrivi', [18, 21, 25, 30, 35].every(function (v) { return L.core.modello({ v0: v, th: Math.atan2(20, 30) / RAD, h0: 0, bers: 'cade', X: 30, Y: 20 }).dmin < 1e-6; }) && !L.core.modello({ v0: 20, th: Math.atan2(20, 30) / RAD, h0: 0, bers: 'fermo', X: 30, Y: 20 }).colpito);
t('distanza dal cannone sempre crescente solo sotto arcsin √(8/9), con qualunque v₀', [8, 20, 35].every(function (v) { return [5, 40, 69, 70.4, 70.7, 72, 80, 89].every(function (a) { return L.core.siAllontana(require('../materie/fisica/b2/atlante.js')._core.lancio(v, a, 0)) === (a < Math.asin(q(8 / 9)) / RAD); }); }));
t('la larghezza del campo cresce a scatti e basta sempre', [0.7, 1, 9.99, 37, 64, 101, 5200].every(function (w) { var c = L.core.campo(w); return c >= w * (1 - 1e-9) && c <= 1.3 * w; }));
(function () { // numeri scritti in note, aiuti e spiegazioni
 function R(v, a, h) { var y = v * sin(a * RAD); return v * cos(a * RAD) * (y + q(y * y + 2 * G * h)) / G; } var b = Math.atan(1.05 / 4.6);
 t('proiettile: numeri delle note', vic(Math.pow(20 * sin(30 * RAD), 2) / (2 * G), 5.10, 1e-3) && vic(400 * sin(60 * RAD) / G, 35.3, 1e-3) && vic((10 + q(100 + 2 * G * 20)) / G, 3.28, 1e-3) && vic(q(125), 11.2, 2e-3) && vic(Math.atan(2) / RAD, 63.4, 1e-3) && vic(Math.asin(5100 * G / 57600) / 2 / RAD, 30.1, 2e-3) && vic(2 * 240 * sin(30.15 * RAD) / G, 24.6, 2e-3) && vic(2 * 240 * sin(59.85 * RAD) / G, 42.3, 1e-3) && vic(b / RAD, 12.9, 4e-3) && vic(45 + b / RAD / 2, 51.4, 1e-3) && vic(q(G * (1.05 + Math.hypot(1.05, 4.6))), 7.52, 1e-3) && vic(Math.asin(q(8 / 9)) / RAD, 70.5, 1e-3));
 var a1 = Math.asin(30 * G / 400) / 2 / RAD, best = 0, ang = 0, i; for (i = 0; i <= 9000; i++) if (R(15, i / 100, 20) > best) { best = R(15, i / 100, 20); ang = i / 100; }
 t('proiettile: numeri delle sfide', vic(30 * G / 400, 0.736, 1e-3) && vic(a1, 23.7, 2e-3) && vic(90 - a1, 66.3, 1e-3) && Math.pow(20 * sin(a1 * RAD), 2) / (2 * G) < 10 && Math.pow(20 * cos(a1 * RAD), 2) / (2 * G) > 10 && vic(Math.atan2(20, 30) / RAD, 33.7, 1e-3) && vic(ang, 31.1, 2e-3) && vic(best, 38.0, 1e-3) && vic(R(15, 45, 20), 35.8, 2e-3) && vic(q(225 + 40 * G), 24.8, 2e-3));
 var vmin = 1e9; for (i = 200; i < 890; i++) { var a = i / 10 * RAD, d = 4.6 * Math.tan(a) - 1.05; if (d > 0) vmin = Math.min(vmin, q(G * 4.6 * 4.6 / (2 * cos(a) * cos(a) * d))); } t('canestro: 7,52 m/s è davvero la velocità minima', vic(vmin, 7.52, 1e-3), vmin.toFixed(4));
})();

/* ---------- aₜ, aₙ e raggio di curvatura ---------- */
var K2 = require('../materie/fisica/b2/atlante.js')._core;
[{ at: 0, an: 4 }, { at: -2, an: 2.85, u: 12, dur: 4 }, { at: 3, an: -4 }, { at: 1.5, an: 0 }, { at: -5, an: 8 }, { at: 0, an: 0 }, { at: 0.05, an: -7.5, u: 3 }].forEach(function (p0) {
 var p = metti(C, Object.assign({ id: 'strada' }, p0)), M = C.st.M, n = 'strada aₜ ' + p.at + ', aₙ ' + p.an, N = 12000, dt = M.T / N, y = [0, 0, p.u, 0], bad = 0, i; // x, y, rapidità, direzione
 for (i = 1; i <= N; i++) { y = rk(function (z) { return [z[2] * cos(z[3]), z[2] * sin(z[3]), p.at, p.an / z[2]]; }, y, dt); if (i % 1000 === 0) { var s = C.core.stato(p, M, i * dt); if (!vic(s.r[0], y[0], 1e-5) || !vic(s.r[1], y[1], 1e-5) || !vic(s.v[0], y[2] * cos(y[3]), 1e-5) || !vic(s.v[1], y[2] * sin(y[3]), 1e-5) || !vic(M.th(i * dt), y[3], 1e-5) || !vic(s.I.at, p.at, 1e-6) || !vic(s.I.an, Math.abs(p.an), 1e-6)) bad++; } }
 t(n + ': posizione, velocità e direzione come nel moto integrato; aₜ e aₙ restano quelle scelte', bad === 0 && M.T > 0.5, bad); t(n + ': l’auto non si ferma prima della fine e non va indietro', p.u + p.at * M.T > 0);
 if (p.an) t(n + ': la curva è dalla parte giusta', C.core.stato(p, M, M.T / 2).sin === p.an > 0);
});
[{ id: 'strada', at: 1, an: 3 }, { id: 'circ', R: 2, w0: 1, al: 0.5 }, { id: 'circ', R: 0.5, w0: -3, al: 1 }, { id: 'proiettile', v0: 20, th: 60 }, { id: 'ellisse', A: 3, B: 1.5 }, { id: 'cicloide', r: 0.35, V: 5 }, { id: 'arco', Ra: 1, As: 0.8, wa: 2 }, { id: 'arco', Ra: 0.7, As: 1.6, wa: 1.3 }].forEach(function (p0) {
 var p = metti(C, p0), M = C.st.M, n = 'moto ' + p.id + ' ' + JSON.stringify(p0).replace(/["{}]/g, ''), bad = [], h = M.T * 2e-4, i; for (i = 1; i < 14; i++) {
  var u = M.T * (i / 14 + 0.013), s = C.core.stato(p, M, u), a = M.r(u - h), b = M.r(u), c = M.r(u + h), v = [(c[0] - a[0]) / (2 * h), (c[1] - a[1]) / (2 * h)], w = [(c[0] - 2 * b[0] + a[0]) / (h * h), (c[1] - 2 * b[1] + a[1]) / (h * h)];
  if (!vic(s.v[0], v[0], 1e-4) || !vic(s.v[1], v[1], 1e-4) || !vic(s.a[0], w[0], 2e-4) || !vic(s.a[1], w[1], 2e-4)) bad.push('derivate ' + u.toFixed(3)); if (s.I.v < 0.05 * M.vmax) continue;
  // circonferenza per tre punti vicini: raggio = prodotto dei lati / (4 area), centro dalla parte dove piega
  var la = Math.hypot(c[0] - b[0], c[1] - b[1]), lb = Math.hypot(c[0] - a[0], c[1] - a[1]), lc = Math.hypot(b[0] - a[0], b[1] - a[1]), ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), rho = la * lb * lc / (2 * Math.abs(ar));
  if (Math.abs(rho / s.I.rho - 1) > 3e-3) bad.push('raggio ' + rho + ' ' + s.I.rho); if (s.sin !== ar > 0) bad.push('lato'); if (!vic(s.I.at, (Math.hypot.apply(null, M.v(u + h)) - Math.hypot.apply(null, M.v(u - h))) / (2 * h), 1e-3)) bad.push('aₜ non è dv/dt'); if (!vic(s.I.an, s.I.v * s.I.v / rho, 3e-3)) bad.push('aₙ');
 }
 t(n + ': v e a sono le derivate, ρ è il raggio del cerchio per tre punti vicini, aₜ = dv/dt, aₙ = v²/ρ', !bad.length, bad.slice(0, 3).join(' | '));
 // nella figura il cerchio osculatore passa per il corpo e ha il centro dalla parte di aₙ
 [false, true].forEach(function (tel) { C.st.t = M.T * 0.31; var S = C.S(tel), archi = [], og = S.x; S.x = new Proxy(og, { get: function (o, k) { return k === 'arc' ? function (a, b, r) { archi.push([a, b, r]); } : o[k]; }, set: function (o, k, v) { o[k] = v; return true; } }); C.c.disegna(S, C.st, C.A);
  var z = S.car0, s = C.core.stato(p, M, C.st.t), rp = s.I.rho * z.k, px = z.X(s.r[0]), py = z.Y(s.r[1]), giusto = archi.some(function (a) { return Math.abs(a[2] - rp) < 1e-6 * rp && Math.abs(Math.hypot(a[0] - px, a[1] - py) - rp) < 1e-6 * rp && ((a[0] - px) * s.a[0] - (a[1] - py) * s.a[1]) > 0; }); t(n + (tel ? ' (telefono)' : '') + ': cerchio osculatore disegnato al posto giusto', giusto || rp >= 6000, rp.toFixed(0)); });
});
(function () {
 var p = metti(C, { id: 'arco', Ra: 1, As: 0.8, wa: 2 }), M = C.st.M, m = 1e9, sm = 0, i; for (i = 0; i <= 40000; i++) { var s = -0.8 + 1.6 * i / 40000, a = Math.hypot(4 * s, 4 * (0.64 - s * s)); if (a < m) { m = a; sm = Math.abs(s); } } // a in funzione di s, senza passare dal tempo
 var u = C.core.minimo(M, function (z) { return K2.intrinseche(M, z).a; });
 t('arco della scheda: minimo di a cercato sulla posizione', vic(m, 2.50, 1e-3) && vic(sm, 0.374, 1e-3) && vic(K2.intrinseche(M, u).a, m, 1e-6) && vic(Math.abs(0.8 * sin(2 * u)), sm, 1e-3) && vic(sm * sm, 0.64 - 0.5, 1e-3) && vic(4 * 0.64, 2.56, 1e-9) && vic(4 * 0.8, 3.2, 1e-9), m.toFixed(4) + ' ' + sm.toFixed(4));
 var c = metti(C, { id: 'cicloide', r: 0.35, V: 5 }), Mc = C.st.M, N = 20000, sp = 0; for (i = 0; i < N; i++) sp += Math.hypot.apply(null, Mc.v(Mc.T * (i + 0.5) / N)) * Mc.T / N;
 t('cicloide: accelerazione V²/R verso il mozzo, rapidità media 4V/π', vic(sp / Mc.T, 4 * 5 / Math.PI, 1e-6) && vic(4 * 5 / Math.PI, 6.37, 1e-3) && [0.1, 0.33, 0.8].every(function (f) { var u2 = Mc.T * f, a = Mc.a(u2), r = Mc.r(u2); return vic(a[0], (5 * u2 - r[0]) * 25 / (0.35 * 0.35), 1e-9) && vic(a[1], (0.35 - r[1]) * 25 / (0.35 * 0.35), 1e-9); }));
 var vm = 25 * cos(50 * RAD); t('curvo: numeri di note e sfide', 0.5 * 16 === 8 && vic(Math.hypot(8, 1), 8.06, 1e-3) && vic(100 / G, 10.2, 1e-3) && 100 / 20 === 5 && (4 - 12) / 4 === -2 && vic(-2 * (Math.PI / 2) / Math.log(4 / 12), 2.86, 1e-3) && vic(vm * vm / G, 26.3, 1e-3));
 metti(C, { id: 'strada', u: 12, at: -2, an: -2 * (Math.PI / 2) / Math.log(1 / 3), dur: 4 }); t('strada: frenata e svolta di 90° della sfida', vic(C.st.M.th(4) / RAD, 90, 1e-9) && vic(Math.hypot.apply(null, C.st.M.v(4)), 4, 1e-9));
})();

/* ---------- fiume ---------- */
[{ L: 100, vc: 2, vb: 3, phi: 90 }, { L: 300, vc: 5, vb: 3, phi: 126.87 }, { L: 60, vc: 1, vb: 4, phi: 35 }, { L: 220, vc: 3.3, vb: 0.8, phi: 100, X: 300 }, { L: 80, vc: 0, vb: 1.5, phi: 140 }, { L: 100, vc: 2, vb: 2, phi: 150 }].forEach(function (p0) {
 var p = metti(B, p0), M = B.st.M, n = 'fiume ' + p.L + ' m, corrente ' + p.vc + ', barca ' + p.vb + ' a ' + p.phi + '°', dt = M.T / 5000, y = [0, 0], i, bad = 0;
 for (i = 1; i <= 5000; i++) { y = [y[0] + (p.vc + p.vb * cos(p.phi * RAD)) * dt, y[1] + p.vb * sin(p.phi * RAD) * dt]; if (i % 500 === 0) { var s = B.core.stato(p, M, i * dt); if (!vic(s.x, y[0], 1e-6) || !vic(s.y, y[1], 1e-6) || !vic(s.acqua, p.vc * i * dt, 1e-9)) bad++; } }
 t(n + ': traversata integrata un passo alla volta, si ferma sull’altra riva', bad === 0 && vic(y[1], p.L, 1e-6) && vic(M.err, y[0] - p.X, 1e-6) && vic(M.A.s, Math.hypot(y[0], p.L), 1e-6));
 var tm = 1e18, sm = 1e18, fs = 0, a; for (i = 1; i < 17990; i++) { a = i / 100 * RAD; var T = p.L / (p.vb * sin(a)), d = (p.vc + p.vb * cos(a)) * T, z = Math.hypot(d, p.L); tm = Math.min(tm, T); if (z < sm) { sm = z; fs = i / 100; } }
 t(n + ': minimo tempo e minimo tragitto cercati su tutte le prue', vic(M.Tmin, tm, 1e-6) && (M.corto === null ? p.vb === p.vc && sm > M.smin && sm < 1.001 * M.smin : vic(M.smin, sm, 1e-4) && (p.vc === 0 || Math.abs(M.corto - fs) < 0.4)), tm.toFixed(2) + ' s, ' + sm.toFixed(2) + ' m a ' + fs + '°');
 [0, 40, -25, 300].forEach(function (X) { var o = Object.assign({}, p, { X: X }), V = B.core.pruePer(o), raggiunto = [], j, prec = null; for (j = 50; j <= 17950; j++) { var g = j / 100 * RAD, e = (p.vc + p.vb * cos(g)) / sin(g) * p.L / p.vb - X; if (prec !== null && prec * e <= 0) raggiunto.push(j / 100); prec = e; } // prue a cui la deriva passa per X
  if (V.length !== raggiunto.length || !V.every(function (v, k) { return Math.abs(v - raggiunto[k]) < 0.02; })) bad++; }); t(n + ': le prue per arrivare in un approdo sono quelle a cui la deriva passa per quel punto', bad === 0, bad);
 // vista dalla zattera: la zattera sta ferma e la barca va dritta lungo la prua
 ['riva', 'acqua'].forEach(function (rif) { p.rif = rif; B.modello(); var F0 = [], j; for (j = 1; j <= 3; j++) { B.st.t = B.st.T * j / 4; var S = figura(B, j === 2), z = S.car0, s = B.core.stato(p, B.st.M, B.st.t), zx = z.X(s.acqua) - z.ox, bx = z.X(s.x) - z.X(s.acqua), by = z.y0 - z.Y(s.y); if (rif === 'acqua' ? Math.abs(zx) > 1e-6 : !vic(zx, p.vc * B.st.t * z.k, 1e-9)) F0.push('zattera ' + zx); if (Math.abs(Math.atan2(by, bx) / RAD - p.phi) > 1e-6) F0.push('direzione'); }
  t(n + ', visto da ' + (rif === 'riva' ? 'riva' : 'zattera') + ': rispetto alla zattera la barca si allontana lungo la prua', !F0.length, F0.join(' ')); });
});
t('fiume: numeri di note e sfide', vic(100 * q(1.5 * 1.5 + 1) / 1.5, 120, 2e-3) && vic(100 / 3, 33.3, 2e-3) && vic(90 + Math.asin(2 / 3) / RAD, 131.8, 1e-3) && vic(100 / q(5), 44.7, 1e-3) && vic(q(5), 2.24, 2e-3) && vic(100 / 1.5, 66.7, 1e-3) && vic(100 / q(1.25), 89.4, 1e-3) && vic(100 / q(1.25) - 100 / 1.5, 22.8, 2e-3) && vic((1.5 * q(1.25) + 1.25) / 1, 2.93, 2e-3) && vic(100 / 1.5 / (100 / q(1.25) - 100 / 1.5), 2.93, 2e-3) && vic(Math.acos(-0.6) / RAD, 126.9, 1e-3) && vic(300 * 5 / 3, 500, 1e-9) && 500 / 4 === 125 && 300 / 3 === 100);
(function () { var V = B.core.pruePer({ L: 100, vc: 2, vb: 1.8, X: 100 }), T = V.map(function (a) { return 100 / (1.8 * sin(a * RAD)); }); t('fiume: i due angoli del molo e i loro tempi', V.length === 2 && vic(V[0], 96.8, 1e-3) && vic(V[1], 173, 2e-3) && T[1] / T[0] > 8 && T[1] / T[0] < 8.6 && V.every(function (a) { return vic(2 + 1.8 * cos(a * RAD), 1.8 * sin(a * RAD), 1e-9); }), T.map(function (z) { return z.toFixed(1); }).join(' ')); })();
console.log('\n' + ok + ' ok, ' + ko + ' falliti'); if (ko) process.exit(1);
