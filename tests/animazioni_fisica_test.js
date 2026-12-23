/* Test dei moti animati nei laboratori di Fisica (▶ Avvia). Le leggi orarie usate dalle animazioni sono confrontate con
 * calcoli che non passano dalle stesse equazioni: conservazione dell'energia e della quantità di moto, tempi di caduta come
 * integrali ∫dθ/ω, derivate numeriche delle posizioni, geometria del contatto, moto da proiettile dopo il distacco. */
global.FisNum = require('../materie/fisica/core/num.js');
global.FisUI = require('../materie/fisica/core/ui.js');
var U = global.FisUI, B = {}; [5, 6, 7, 8].forEach(function (n) { B[n] = require('../materie/fisica/b' + n + '/atlante.js')._core; });
var V3 = (function () { global.window = global.window || {}; var m = require('../materie/algebra/core/vista3d.js'); return (m && m._geo) || (global.AlgVista3D || global.window.AlgVista3D)._geo; })();
var ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180, sin = Math.sin, cos = Math.cos, S = Math.sqrt;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(x, y, r) { return Math.abs(x - y) <= (r || 1e-4) * Math.max(1, Math.abs(y)); }
function der(f, x, h) { return (f(x + h) - f(x - h)) / (2 * h); }
function istanti(T, n) { var a = []; for (var i = 1; i < n; i++) a.push(T * i / n); return a; }
/* ∫ da a a b con la sostituzione x = a + (b − a)s² (toglie la singolarità 1/√ della partenza da fermo), punto medio */
function tempo(w, a, b) { var n = 20000, s = 0; for (var i = 0; i < n; i++) { var u = (i + 0.5) / n; s += 2 * u / w(a + (b - a) * u * u); } return Math.abs(b - a) * s / n; }

/* ---- b5: buca di potenziale ---- */
[{ pot: 'doppia', U0: 4, a: 1, m: 1, E: -2 }, { pot: 'doppia', U0: 3, a: 0.8, m: 2, E: -1.2 }].forEach(function (p) {
 var M = B[5].motoBuca(p), Uu = function (x) { x /= p.a; return p.U0 * (x * x * x * x - 2 * x * x); };
 t('b5 doppia buca: K + U = E in ogni istante', istanti(M.T, 40).every(function (s) { var y = M.f(s); return vic(0.5 * p.m * y[1] * y[1] + Uu(y[0]), p.E, 2e-4); }));
 t('b5 doppia buca: la velocità mostrata è la derivata della posizione', istanti(M.T, 23).every(function (s) { return Math.abs(der(function (z) { return M.f(z)[0]; }, s, M.T / 2000) - M.f(s)[1]) < 0.01; }));
 t('b5 doppia buca: resta nella buca di destra', istanti(M.T, 60).every(function (s) { return M.f(s)[0] > 0; }));
});

/* ---- b5: pendolo ---- */
[{ modo: 'lasciato', L: 1, m: 1, th0: 60, v0: 0 }, { modo: 'lanciato', L: 1, m: 1, th0: 0, v0: 8 }, { modo: 'lanciato', L: 1, m: 1, th0: 0, v0: 5.5 }, { modo: 'lanciato', L: 0.7, m: 2, th0: 0, v0: 5 }].forEach(function (p) {
 var M = B[5].motoPendolo(p), E0 = p.modo === 'lasciato' ? -G * p.L * cos(p.th0 * RAD) : p.v0 * p.v0 / 2 - G * p.L, h = M.T / 4000, nome = 'b5 pendolo ' + p.modo + ' v₀ = ' + p.v0 + ' L = ' + p.L;
 var X = function (s) { return M.f(s)[0]; }, Y = function (s) { return M.f(s)[1]; };
 t(nome + ': energia (velocità dalla derivata delle posizioni)', istanti(M.T, 31).every(function (s) { if (M.tStacco && Math.abs(s - M.tStacco) < 3 * h) return true; var vx = der(X, s, h), vy = der(Y, s, h); return Math.abs((vx * vx + vy * vy) / 2 + G * Y(s) - E0) < 0.02 * Math.abs(G * p.L); }));
 t(nome + ': la corda è lunga L finché è tesa, mai più lunga', istanti(M.T, 50).every(function (s) { var r = Math.hypot(X(s), Y(s)); return M.f(s)[2] > 0.999 ? vic(r, p.L, 1e-3) : r <= p.L * 1.001; }));
 if (p.modo === 'lanciato' && p.v0 * p.v0 > 2 * G * p.L && p.v0 * p.v0 < 5 * G * p.L) {
  var c = (2 - p.v0 * p.v0 / (G * p.L)) / 3; // T = 0: cos θ = (2 − v₀²/gL)/3
  t(nome + ': la corda si allenta dove T = 0', M.tStacco > 0 && vic(-Y(M.tStacco) / p.L, c, 2e-3), M.tStacco);
  t(nome + ': alla fine la corda torna tesa', vic(Math.hypot(X(M.T), Y(M.T)), p.L, 5e-3));
 } else t(nome + ': nessun distacco', !M.tStacco);
});

/* ---- b6: urti ---- */
[{ m1: 2, m2: 1, v1: 6, v2: 0, e: 1 }, { m1: 1, m2: 3, v1: 5, v2: -2, e: 0.4 }, { m1: 2, m2: 2, v1: 3, v2: 1, e: 0 }].forEach(function (p) {
 var f = function (s) { return B[6].posUrto1(p, s); }, v = function (s, i) { return der(function (z) { return f(z)[i]; }, s, 1e-4); };
 t('b6 urto 1D: si toccano a t = 1 s e non si attraversano', vic(f(1)[0], f(1)[1]) && f(0.5)[0] < f(0.5)[1] && f(1.7)[0] <= f(1.7)[1] + 1e-9);
 t('b6 urto 1D: quantità di moto uguale prima e dopo', vic(p.m1 * v(0.5, 0) + p.m2 * v(0.5, 1), p.m1 * v(1.5, 0) + p.m2 * v(1.5, 1)));
 t('b6 urto 1D: velocità relativa ridotta di e', vic(v(1.5, 1) - v(1.5, 0), p.e * (v(0.5, 0) - v(0.5, 1))));
});
[{ m1: 3, m2: 1, v: 4, chi: 90 }, { m1: 1, m2: 1, v: 3, chi: 60 }, { m1: 1, m2: 4, v: 5, chi: 150 }].forEach(function (p) {
 var r1 = 0.4, r2 = 0.3, f = function (s) { return B[6].posUrto2(p, r1, r2, s); }, v = function (s, i, j) { return der(function (z) { return f(z)[i][j]; }, s, 1e-4); }, dist = function (s) { var q = f(s); return Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); };
 t('b6 urto 2D: dischi a contatto a t = 1 s, mai compenetrati', vic(dist(1), r1 + r2) && istanti(2, 40).every(function (s) { return dist(s) >= r1 + r2 - 1e-6; }));
 t('b6 urto 2D: quantità di moto conservata sui due assi', [0, 1].every(function (j) { return vic(p.m1 * v(0.5, 0, j) + p.m2 * v(0.5, 1, j), p.m1 * v(1.5, 0, j) + p.m2 * v(1.5, 1, j)); }));
 var K = function (s) { return p.m1 * (Math.pow(v(s, 0, 0), 2) + Math.pow(v(s, 0, 1), 2)) + p.m2 * (Math.pow(v(s, 1, 0), 2) + Math.pow(v(s, 1, 1), 2)); };
 t('b6 urto 2D: energia cinetica conservata', vic(K(0.5), K(1.5)));
 var a = f(1), n = [a[1][0] - a[0][0], a[1][1] - a[0][1]]; // dischi lisci: il bersaglio parte lungo la congiungente dei centri
 t('b6 urto 2D: il bersaglio parte lungo la congiungente', Math.abs(n[0] * v(1.5, 1, 1) - n[1] * v(1.5, 1, 0)) < 1e-6);
});

/* ---- b7: asta e scala ---- */
[{ L: 1, m: 2, th0: 0 }, { L: 2, m: 1, th0: -40 }].forEach(function (p) {
 var M = B[7].motoAsta(p), w = function (th) { return S(3 * G / p.L * (sin(th) - sin(p.th0 * RAD))); };
 t('b7 asta: tempo di caduta = ∫dθ/ω', vic(M.T, tempo(w, p.th0 * RAD, PI / 2), 1e-3), M.T);
 t('b7 asta: ω dall\'energia', istanti(M.T, 20).every(function (s) { var y = M.f(s); return vic(y[1], w(y[0]), 1e-3); }));
});
[{ L: 3, m: 10, a0: 70 }, { L: 2, m: 5, a0: 50 }].forEach(function (p) {
 var M = B[7].motoScala(p), s0 = sin(p.a0 * RAD), w = function (a) { return S(3 * G / p.L * (s0 - sin(a))); }, aS = Math.asin(2 / 3 * s0);
 t('b7 scala: istante del distacco = ∫dα/ω fino a sin α = ⅔ sin α₀', vic(M.tStacco, tempo(w, p.a0 * RAD, aS), 1e-3) && vic(M.f(M.tStacco)[0], aS, 1e-3), M.tStacco);
 var x = function (s) { return M.f(s)[2]; }, y = function (s) { return p.L / 2 * sin(M.f(s)[0]); }, h = M.T / 5000;
 t('b7 scala: energia conservata in tutta la caduta (anche dopo il distacco)', istanti(M.T, 37).every(function (s) { if (Math.abs(s - M.tStacco) < 3 * h) return true; var vx = der(x, s, h), vy = der(y, s, h), om = der(function (z) { return M.f(z)[0]; }, s, h); return vic((vx * vx + vy * vy) / 2 + p.L * p.L / 24 * om * om + G * y(s), G * p.L / 2 * s0, 2e-3); }));
 t('b7 scala: dopo il distacco il CM avanza a velocità costante e finisce a terra', vic(der(x, (M.tStacco + M.T) / 2, h), der(x, M.tStacco - 3 * h, h), 5e-3) && Math.abs(M.f(M.T)[0]) < 2e-3);
});

/* ---- b8: cupola ---- */
[{ corpo: 'sfera', k: 0.4 }, { corpo: 'cilindro', k: 0.5 }, { corpo: 'anello', k: 1 }].forEach(function (q) {
 var p = { Rc: 1, r: 0.1, m: 1, corpo: q.corpo }, M;
 try { M = B[8].motoCupola(p); } catch (e) { t('b8 cupola k = ' + q.k, false, e.message); return; }
 var D = p.Rc + p.r, X = function (s) { return M.f(s)[0]; }, Y = function (s) { return M.f(s)[1]; }, h = M.T / 4000, E = function (s) { var vx = der(X, s, h), vy = der(Y, s, h), w = der(function (z) { return M.f(z)[2]; }, s, h); return (vx * vx + vy * vy + q.k * p.r * p.r * w * w) / 2 + G * Y(s); };
 t('b8 cupola k = ' + q.k + ': energia conservata prima e dopo il distacco', istanti(M.T, 41).every(function (s) { return Math.abs(s - M.tStacco) < 3 * h || Math.abs(E(s) - G * D) < 0.02; }), M.T);
 t('b8 cupola k = ' + q.k + ': distacco a cos θ = 2/(3 + k)', vic(Y(M.tStacco) / D, 2 / (3 + q.k), 2e-3));
 t('b8 cupola k = ' + q.k + ': dopo il distacco non rientra nella cupola e arriva a terra', istanti(M.T, 80).every(function (s) { return Math.hypot(X(s), Y(s)) >= D - 1e-3; }) && vic(Y(M.T), p.r, 1e-3));
});

/* ---- velocità di riproduzione ---- */
if (U.velocitaAuto) t('animazione: la durata sullo schermo resta comoda (1,6–20 s) tra 0,05 e 60 s di moto', [0.05, 0.1, 0.4, 1, 2, 5, 12, 25, 60].every(function (T) { var d = T / U.velocitaAuto(T); return d >= 1.6 && d <= 20.001; }));

/* ---- scritte dei disegni 3D: non si coprono ---- */
(function () {
 var occ = [], tutte = true; for (var i = 0; i < 5; i++) { var P = V3.postoLibero([200, 200], 30, occ, 400, 400, 0); occ.forEach(function (o) { if (P.r[0] < o[2] && o[0] < P.r[2] && P.r[1] < o[3] && o[1] < P.r[3]) tutte = false; }); occ.push(P.r); }
 t('vista 3D: cinque scritte sullo stesso punto finiscono in posti diversi', tutte);
 var b = V3.postoLibero([395, 5], 40, [], 400, 400, 0).r; t('vista 3D: vicino al bordo la scritta resta nel disegno', b[0] >= 0 && b[1] >= 0 && b[2] <= 400 && b[3] <= 400);
})();
console.log('\n' + ok + ' ok, ' + ko + ' ko'); process.exit(ko ? 1 : 0);
