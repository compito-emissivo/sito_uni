/* Test dei laboratori rifatti del Blocco 4 di Fisica (lab_piano, lab_curva, lab_slitte, lab_anello, lab_eulero).
 * Controlli comuni in lab_fisica_prova.js; qui la fisica mostrata è rifatta per un'altra strada: integrazione a passi delle forze, moti in 3D nel
 * riferimento fermo derivati due volte, bilanci di energia, e i numeri scritti nelle spiegazioni ricalcolati. */
var P = require('./lab_fisica_prova.js'), ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180, q = Math.sqrt, sin = Math.sin, cos = Math.cos, tan = Math.tan;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-4) * Math.max(1, Math.abs(b)); }
function istanti(T, n) { var a = []; for (var i = 1; i < n; i++) a.push(T * i / n); return a; }
function der(f, x, h) { return (f(x + h) - f(x - h)) / (2 * h); }
function der2(f, x, h) { return (f(x + h) - 2 * f(x) + f(x - h)) / h / h; }
var I = P.controlli(t, 4, 'piano'), C = P.controlli(t, 4, 'curva'), S = P.controlli(t, 4, 'slitte'), A = P.controlli(t, 4, 'anello'), E = P.controlli(t, 4, 'eulero');

/* ---------- piano inclinato: forze sommate a passi, con l'attrito statico che decide se riparte ---------- */
[{ th: 35, ms: 0.3, md: 0.25, m: 2, F: 0, v0: 0 }, { th: 15, ms: 0.16, md: 0.16, m: 1, F: 0, v0: 4 }, { th: 20, ms: 0.6, md: 0.4, m: 3, F: 0, v0: 3 }, { th: 40, ms: 0.5, md: 0.3, m: 1.5, F: 25, v0: 0 }, { th: 30, ms: 0.4, md: 0.2, m: 2, F: 20, v0: -4 }, { th: 0, ms: 0.5, md: 0.3, m: 2, F: 0, v0: 5 }, { th: 30, ms: 0.577, md: 0.577, m: 2, F: 0, v0: -1.5 }].forEach(function (p) {
 var c = I.core, M = c.modello(p), nome = 'piano ' + p.th + '° F = ' + p.F + ' v₀ = ' + p.v0, th = p.th * RAD, N = p.m * G * cos(th), n = 40000, dt = M.T / n, x = M.x0, v = p.v0, err = 0, s, i, fermo = false, W = 0, Q = 0, eE = 0;
 for (i = 0; i <= n; i++) {
  if (i % 2000 === 0) { var z = c.stato(p, M, i * dt); err = Math.max(err, Math.abs(z.x - x), 0.2 * Math.abs(z.v - (fermo ? 0 : v))); eE = Math.max(eE, Math.abs(z.Q - Q) + Math.abs(z.W - W)); }
  var R = p.F - p.m * G * sin(th); s = v > 0 ? 1 : v < 0 ? -1 : Math.abs(R) <= p.ms * N * (1 + 1e-9) ? 0 : R > 0 ? 1 : -1; if (!s) { fermo = true; v = 0; continue; }
  var a = (R - s * p.md * N) / p.m, vn = v + a * dt, dx = (v + vn) / 2 * dt; if (v * vn < 0) { dx = v * (-v / a) / 2; vn = 0; } x += dx; W += p.F * dx; Q += p.md * N * Math.abs(dx); v = vn;
 }
 t(nome + ': il moto è quello delle forze (scarto ' + (err * 1000).toFixed(2) + ' mm)', M.T > 0 && err < 4e-3 && eE < 0.02 * p.m * G);
 t(nome + ': K + U + calore = energia iniziale + lavoro di F', istanti(M.T, 40).every(function (u) { var z = c.stato(p, M, u), o = c.stato(p, M, 0); return vic(z.K + z.U + z.Q, o.K + o.U + z.W, 1e-9) && z.U >= -1e-9; }));
 t(nome + ': attrito mostrato = m·a − le altre forze, contro il moto', istanti(M.T, 40).every(function (u) { var z = c.stato(p, M, u); return vic(z.att, p.m * z.a - p.F + p.m * G * sin(th), 1e-9) && (Math.abs(z.v) < 1e-9 || z.att * z.v <= 1e-9); }));
});
t('piano: numeri di compiti e spiegazioni', vic(Math.atan(0.5) / RAD, 26.565) && vic(2 * G * (sin(40 * RAD) - 0.3 * cos(40 * RAD)), 8.10, 2e-3) && vic(0.6 * tan(15 * RAD), 0.1608, 1e-3) && vic(4 * G * 0.5, 19.62) && vic(tan(30 * RAD), 0.577, 1e-3));
(function () { var p = { th: 15, ms: 0.16077, md: 0.16077, m: 1, F: 0, v0: 4 }, M = I.core.modello(p); t('piano, scheda 5 es. 6: con μ = 0,6 tan 15° scende nel doppio del tempo', vic(M.fasi[1].dt / M.t1, 2, 1e-3), M.fasi[1].dt / M.t1); })();

/* ---------- curva: posizione in 3D, derivata due volte ---------- */
[{ tipo: 'strada', th: 20, ms: 0.4, R: 100, v: 15 }, { tipo: 'strada', th: 20, ms: 0.4, R: 100, v: 36 }, { tipo: 'strada', th: 50, ms: 0.3, R: 60, v: 12 }, { tipo: 'imbuto', th: 30, ms: 0.5, R: 0.0981, v: 0.2 }, { tipo: 'imbuto', th: 30, ms: 0.5, R: 0.0981, v: 1.6 }].forEach(function (p) {
 var c = C.core, M = c.modello(p), th = p.th * RAD, nome = 'curva ' + p.tipo + ' ' + p.th + '° v = ' + p.v, r = function (u) { return p.R + c.stato(p, M, u).s * cos(th); }, z = function (u) { return c.stato(p, M, u).s * sin(th); }, h = M.T / 300;
 var vmin2 = G * p.R * (sin(th) - p.ms * cos(th)) / (cos(th) + p.ms * sin(th)), vmax2 = G * p.R * (sin(th) + p.ms * cos(th)) / (cos(th) - p.ms * sin(th)), tiene = p.v * p.v >= vmin2 - 1e-9 && (cos(th) - p.ms * sin(th) <= 0 || p.v * p.v <= vmax2 + 1e-9);
 t(nome + ': tiene se e solo se v sta tra la minima e la massima', M.tiene === tiene && (tiene || M.d === (p.v * p.v > vmax2 ? 1 : -1)));
 t(nome + ': N e attrito danno proprio l’accelerazione vera', istanti(M.T, 25).every(function (u) { if (u < 2 * h || u > M.T - 2 * h) return true; var k = c.stato(p, M, u), ar = der2(r, u, h) - p.v * p.v / r(u), az = der2(z, u, h); return Math.abs(ar + k.N * sin(th) + k.f * cos(th)) < 0.02 * G && Math.abs(az - k.N * cos(th) + k.f * sin(th) + G) < 0.02 * G; }));
 t(nome + ': attrito mai oltre μN, e se striscia vale proprio μN contro il moto', istanti(M.T, 25).every(function (u) { var k = c.stato(p, M, u); return Math.abs(k.f) <= p.ms * k.N * (1 + 1e-9) && (M.tiene || vic(Math.abs(k.f), p.ms * k.N, 1e-9) && k.f * k.u >= -1e-9); }));
 t(nome + ': gira con v costante lungo la curva', istanti(M.T, 12).every(function (u) { return u < h || u > M.T - h || vic(der(function (w) { return c.stato(p, M, w).phi; }, u, h) * r(u), p.v, 2e-3); }));
});
t('curva: numeri di compiti e spiegazioni', vic(q(G * 100 * tan(20 * RAD)), 18.9, 1e-3) && vic(Math.atan(30.6 * 30.6 / G / 250) / RAD, 20.9, 2e-3) && vic(625 / 0.7 / G, 91.0, 1e-3) && vic(Math.atan(1 / 0.6) / RAD, 59.04, 1e-3) && vic(q(G * 0.0981 * (0.5 - 0.5 * cos(PI / 6)) / (cos(PI / 6) + 0.25)) / 0.0981, 2.45, 2e-3) && vic(q(G * 0.0981 * (0.5 + 0.5 * cos(PI / 6)) / (cos(PI / 6) - 0.25)) / 0.0981, 12.3, 2e-3));

/* ---------- corpi sovrapposti: ogni corpo con le sue forze ---------- */
[{ m: 2, M: 4, mu: 0.3, dove: 'sopra', F: 6 }, { m: 2, M: 4, mu: 0.3, dove: 'sopra', F: 20 }, { m: 1, M: 3, mu: 0.4, dove: 'sotto', F: 10 }, { m: 1.5, M: 8.5, mu: 0.6, dove: 'sotto', F: 112 }, { m: 3, M: 1, mu: 0, dove: 'sotto', F: 4 }].forEach(function (p) {
 var c = S.core, M = c.modello(p), nome = 'slitte F = ' + p.F + ' su quello di ' + p.dove, x1 = 0, x2 = 0, v1 = 0, v2 = 0, n = 20000, dt = M.T / n, i, err = 0, k = 1e5, w = 2e2; // tra i due una "colla" molto rigida che cede a μmg: niente ipotesi su chi striscia
 var molla = 0; for (i = 1; i <= n; i++) { molla += (v2 - v1) * dt; var f = k * molla + w * (v2 - v1), mx = p.mu * p.m * G; if (Math.abs(f) > mx) { f = f > 0 ? mx : -mx; molla = (f - w * (v2 - v1)) / k; } v1 += (f + (p.dove === 'sopra' ? p.F : 0)) / p.m * dt; v2 += (-f + (p.dove === 'sotto' ? p.F : 0)) / p.M * dt; x1 += v1 * dt; x2 += v2 * dt; }
 var z = c.stato(p, M, M.T); t(nome + ': stesse posizioni di una simulazione che non sa chi striscia', vic(z.x1, x1, 5e-3) && vic(z.x2, x2, 5e-3), z.x1 + ' ' + x1 + ' · ' + z.x2 + ' ' + x2);
 t(nome + ': lavoro di F = energie cinetiche + calore', istanti(M.T, 20).every(function (u) { var y = c.stato(p, M, u); return vic(y.K1 + y.K2 + y.Q, y.W, 1e-9); }));
 t(nome + ': finisce al bordo o in fondo alla pista', M.bordo ? vic(Math.abs(z.x1 - z.x2), c.BORDO, 1e-6) && z.x2 <= c.PISTA + 1e-9 : vic(z.x2, c.PISTA, 1e-6));
});
t('slitte: numeri di compiti e spiegazioni', vic(0.3 * G * 2 * 6 / 4, 8.829) && vic(0.3 * G * 2 * 10 / 4, 14.715) && vic(0.4 * G * 8, 31.39, 1e-3) && vic(2 * (2 * 1.7 / (0.8 / (0.15 * G)) + 0.15 * G) + 0.15 * G, 16.92, 2e-3) && vic(5 / G, 0.51, 1e-3) && vic(q(0.8 / (0.15 * G)), 0.737, 1e-3));

/* ---------- perlina: moto in 3D nel riferimento fermo; la forza della guida non ha componente lungo la guida ---------- */
[{ R: 0.4, w: 7, th0: 20, smorza: false }, { R: 0.4, w: 3, th0: 70, smorza: false }, { R: 1.2, w: 2, th0: 150, smorza: false }, { R: 0.6, w: 9, th0: -100, smorza: false }].forEach(function (p) {
 var c = A.core, M = c.modello(p), nome = 'anello ω = ' + p.w + ' θ₀ = ' + p.th0 + '°', th = function (u) { return c.stato(p, M, u).th; }, X = [function (u) { return p.R * sin(th(u)) * cos(p.w * u); }, function (u) { return p.R * sin(th(u)) * sin(p.w * u); }, function (u) { return -p.R * cos(th(u)); }], h = M.T / 1000;
 t(nome + ': K + U efficace costante', istanti(M.T, 40).every(function (u) { var z = c.stato(p, M, u); return vic(z.K + z.U, c.energia(p, p.th0 * RAD), 2e-3); }));
 t(nome + ': la guida spinge solo di traverso, e verso il centro dà proprio N', istanti(M.T, 30).every(function (u) { var a = X.map(function (f) { return der2(f, u, h); }), R = [a[0], a[1], a[2] + G], z = th(u), f = p.w * u, tg = [cos(z) * cos(f), cos(z) * sin(f), sin(z)], cen = [-sin(z) * cos(f), -sin(z) * sin(f), cos(z)], pr = function (v) { return R[0] * v[0] + R[1] * v[1] + R[2] * v[2]; }, s = 0.02 * (G + p.w * p.w * p.R); return Math.abs(pr(tg)) < s && Math.abs(pr(cen) - c.stato(p, M, u).N) < s; }));
});
(function () { var male = []; for (var i = 0; i < 60; i++) { var p = { R: 0.2 + P.caso(), w: 1 + 12 * P.caso(), th0: 0, smorza: true }, M, f; p.th0 = 10 + 150 * P.caso(); M = A.core.modello(p); f = Math.abs(A.core.stato(p, M, M.T).th); var a = G / (p.w * p.w * p.R), eq = a < 1 ? Math.acos(a) : 0; if (Math.abs(a - 1) > 0.25 && Math.abs(f - eq) > 0.06) male.push(JSON.stringify(p) + ' ' + f + ' ' + eq); } t('anello: con un po’ d’attrito la perlina si ferma nell’equilibrio stabile', male.length <= 1, male.join(' | ')); })();
t('anello: numeri di compiti e spiegazioni', vic(Math.acos(G / 49 / 0.4) / RAD, 60.0, 2e-3) && vic(q(G / 0.4), 4.95, 1e-3) && vic(q(G / 0.25), 6.26, 1e-3) && vic(Math.acos(G / 21.6) / RAD, 63.0, 1e-3) && vic(q(G / 0.8), 3.50, 1e-3) && vic(G / 25 / cos(PI / 4), 0.555, 1e-3));
t('anello: piccole oscillazioni attorno al lato con ω sin θ', (function () { var p = { R: 0.4, w: 7, th0: 0, smorza: false }, eq = Math.acos(G / 49 / 0.4); p.th0 = eq / RAD + 1; var M = A.core.modello(p), z = 0, u, prec = null; for (var i = 1; i <= 4000; i++) { u = M.T * i / 4000; var d = A.core.stato(p, M, u).th - eq; if (prec !== null && prec > 0 && d <= 0) { z = u; break; } prec = d; } return vic(PI / 2 / z, 7 * sin(eq), 0.02); })());

/* ---------- Eulero ---------- */
[{ legge: 'lineare', c: 1, dt: 0.5 }, { legge: 'quadratica', c: 0.05, dt: 0.7 }, { legge: 'lineare', c: 2, dt: 1.1 }].forEach(function (p) {
 var c = E.core, M = c.modello(p), nome = 'eulero ' + p.legge + ' Δt = ' + p.dt, v = 0, buono = true, i, ve = 0, n = 200000, h = M.T / n, eE = 0;
 for (i = 0; i < M.n; i++) { if (!vic(M.v[i], v, 1e-9)) buono = false; v += (p.legge === 'lineare' ? G - p.c * v : G - p.c * v * v) * p.dt; } t(nome + ': la spezzata è v + a·Δt passo dopo passo', buono);
 for (i = 0; i < n; i++) { if (i % 10000 === 0) eE = Math.max(eE, Math.abs(c.stato(p, M, i * h).ve - ve)); var a = p.legge === 'lineare' ? G - p.c * ve : G - p.c * ve * ve, m = ve + a * h / 2; ve += (p.legge === 'lineare' ? G - p.c * m : G - p.c * m * m) * h; } t(nome + ': la curva esatta è la soluzione vera', eE < 1e-6, eE);
 t(nome + ': tra due nodi la spezzata segue la tangente', istanti(M.T, 30).every(function (u) { var z = c.stato(p, M, u), j = Math.floor(u / p.dt + 1e-9), k = u / p.dt - j; return vic(z.vE, M.v[j] + k * (M.v[j + 1] - M.v[j]), 1e-6); }));
});
t('eulero: numeri delle spiegazioni', vic(E.core.erroreMax({ legge: 'quadratica', c: 0.05 }, 0.4), 0.8035, 1e-3) && vic(E.core.erroreMax({ legge: 'lineare', c: 1 }, 0.01) / G / 0.01, 0.184, 0.01) && vic(E.core.erroreMax({ legge: 'lineare', c: 1 }, 0.105) / G, 0.0202, 5e-3));
console.log('\n' + ok + ' ok, ' + ko + ' ko'); process.exit(ko ? 1 : 0);
