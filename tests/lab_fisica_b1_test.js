/* Test dei laboratori rifatti del Blocco 1 di Fisica (lab_moto, lab_vettori, lab_eulero).
 * Controlli comuni in lab_fisica_prova.js; qui i conti mostrati sono rifatti per un'altra strada: v e x sommati a piccoli passi dalla sola accelerazione,
 * aree con segno come somme di rettangoli, vettori con prodotto scalare e versori, passi di Eulero in un ciclo a parte e moto vero integrato (RK4). */
var P = require('./lab_fisica_prova.js'), ok = 0, ko = 0, G = 9.81, RAD = Math.PI / 180, q = Math.sqrt, sin = Math.sin, cos = Math.cos;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-4) * Math.max(1, Math.abs(b)); }
function caso(a, b) { caso.s = (caso.s * 48271) % 2147483647; return a + (b - a) * caso.s / 2147483647; } caso.s = 20261224;
var O = P.controlli(t, 1, 'moto'), V = P.controlli(t, 1, 'vettori'), E = P.controlli(t, 1, 'eulero');
function metti(X, p) { X.st.cop = false; X.st.ex = null; X.st.modo = 'esplora'; X.st.fissi = []; (X.c.vedi || []).forEach(function (v) { X.st.vedi[v[0]] = v[2] !== false; }); X.st.p = Object.assign({}, X.c.par, p); X.modello(); return X.st.p; }
function figura(X, tel) { var S = X.S(tel); X.c.disegna(S, X.st, X.A); return S; }
function cerchi(X, tel) { var S = X.S(tel), C = [], og = S.x; S.x = new Proxy(og, { get: function (o, k) { return k === 'arc' ? function (a, b, r) { C.push([a, b, r]); } : o[k]; }, set: function (o, k, v) { o[k] = v; return true; } }); X.c.disegna(S, X.st, X.A); return { C: C, S: S }; }

/* ---------- moto rettilineo e i suoi tre grafici ---------- */
/* solo l'accelerazione, scritta dal testo di ogni legge; v e x vengono dalla somma di passetti (regola del punto medio) */
function acc(p, u, v) {
 if (p.id === 'mio') { var k = Math.min(4, Math.floor(u / 2)); return (p['n' + (k + 1)] - p['n' + k]) / 2; }
 return p.id === 'tratti' ? (u < p.ta ? p.acc : u < p.ta + p.tu ? 0 : -p.acc) : p.id === 'verticale' ? -G : p.id === 'viscoso' ? -p.kv * v : p.id === 'lineare' ? -p.V0 / p.tau : p.ka * u;
}
var MOTI = [{ id: 'mio' }, { id: 'mio', n0: -3, n1: 10, n2: -10, n3: 2.5, n4: 0, n5: 7 }, { id: 'mio', n0: 4, n1: 0, n2: 0, n3: 0, n4: -6, n5: -6 }, { id: 'tratti', acc: 10, ta: 5, tu: 15 }, { id: 'tratti', acc: 2.5, ta: 8, tu: 0 }, { id: 'verticale', v0: 19.62 }, { id: 'verticale', v0: 7 },
 { id: 'viscoso', vv: 12, kv: 0.5 }, { id: 'viscoso', vv: 25, kv: 2 }, { id: 'lineare', V0: 0.1, tau: 5 }, { id: 'lineare', V0: 30, tau: 6 }, { id: 'at', va: 8, ka: -2 }, { id: 'at', va: 15, ka: -0.5 }];
MOTI.forEach(function (p0, w) {
 var p = metti(O, Object.assign({ f1: 0.13 + 0.05 * (w % 4), f2: 0.97 - 0.07 * (w % 5) }, p0)), M = O.st.M, n = p.id + ' ' + JSON.stringify(p0).replace(/["{}]|id:\w+,?/g, ''), N = 40000, h = M.T / N, i, u, vm, bad = [], zeri = [], prec = 0,
  v = { mio: p.n0, tratti: 0, verticale: p.v0, viscoso: p.vv, lineare: p.V0, at: p.va }[p.id], x = 0, s = 0, piu = 0, meno = 0, sc = Math.max(1e-3, Math.abs(M.ex[0]), Math.abs(M.ex[1])), sv = Math.max(Math.abs(M.ev[0]), Math.abs(M.ev[1])), xa = 1e18, xb = -1e18;
 for (i = 0; i < N; i++) {
  u = i * h; xa = Math.min(xa, x); xb = Math.max(xb, x); if (i % 2500 === 0) { var c = O.core.stato(p, M, u); if (Math.abs(c.x - x) > 2e-4 * sc || Math.abs(c.v - v) > 2e-4 * sv || Math.abs(c.s - s) > 2e-4 * Math.max(sc, s)) bad.push(u.toFixed(2) + ': ' + [c.x, x, c.v, v, c.s, s].map(function (z) { return z.toFixed(4); }).join(' ')); if (Math.abs(c.a - acc(p, u + 1e-9, v)) > 1e-3 * Math.max(1, Math.abs(c.a))) bad.push('a ' + c.a); }
  var a1 = acc(p, u + h / 4, v), a2 = acc(p, u + h / 2, v + a1 * h / 2); vm = v + a1 * h / 2; if (Math.abs(vm) > 1e-9 * sv) { if (prec && vm * prec < 0) zeri.push(u); prec = vm; }
  if (u >= M.t1 && u < M.t2) { if (vm > 0) piu += vm * h; else meno -= vm * h; } x += vm * h; s += Math.abs(vm) * h; v += a2 * h;
 }
 t('moto ' + n + ': x, v, a e strada come nella somma di passetti dalla sola accelerazione', !bad.length, bad.slice(0, 2).join(' | '));
 t('moto ' + n + ': aree tra t₁ e t₂, spostamento con segno e strada senza', vic(M.pos / sc, piu / sc, 5e-4) && vic(M.neg / sc, meno / sc, 5e-4) && vic(M.dx / sc, (piu - meno) / sc, 5e-4) && vic(M.s / sc, (piu + meno) / sc, 5e-4), piu.toFixed(3) + ' − ' + meno.toFixed(3));
 t('moto ' + n + ': il corpo si inverte dove v cambia segno, non dove la tocca soltanto', M.Z.filter(function (z) { return z < M.T * 0.9999; }).length === zeri.length && zeri.every(function (z, k) { return Math.abs(M.L.x(z) - M.L.x(M.Z[k])) < 1e-6 * sc; /* se resta fermo un po', conta il posto */ }), zeri.map(function (z) { return z.toFixed(2); }).join(' '));
 t('moto ' + n + ': i tre grafici hanno lo stesso tempo e contengono tutta la curva; il corpo resta sulla pista', [false, true].every(function (tel) {
  O.st.t = M.T * 0.6; var S = figura(O, tel), z = S.car0, A = z.As; return z.m.every(function (m, k) { return m.X(1.3) === z.m[0].X(1.3) && vic(m.X(z.T), z.G.a + z.G.w, 1e-9) && A[k][0] <= 0 && A[k][1] >= 0 && vic(m.Y(A[k][0]) - m.Y(A[k][1]), z.G.R[k].h, 1e-9); }) && A[0][0] <= xa + 1e-6 && A[0][1] >= xb - 1e-6 && A[1][0] <= M.ev[0] + 1e-9 && A[1][1] >= M.ev[1] - 1e-9 && (p.id === 'verticale' || z.px(xa) >= S.x0 && z.px(xb) <= S.x1) && z.G.a >= (tel ? 36 : 60) && z.G.a + z.G.w <= S.x1; }));
});
(function () { // default: trapezio e triangolo fatti a mano; le scritte della figura dicono quei numeri
 metti(O, {}); O.st.t = 5; var testo = figura(O, false).scritte.join(' | '), tel = figura(O, true).scritte.join(' | '); t('moto disegnato: +24 m e −8 m, spostamento 16 m, strada 32 m scritti nella figura', (6 + 2) / 2 * 6 === 32 - 8 && 4 * 4 / 2 === 8 && [testo, tel].every(function (z) { return z.indexOf('+24,0 m') >= 0 && z.indexOf('−8,00 m') >= 0 && z.indexOf('= 16,0 m') >= 0 && z.indexOf('32,0 m') >= 0; }), testo.slice(0, 160));
 var K = O.c.conti(O.st).map(function (z) { return z[1]; }).join(' '); t('moto disegnato: pendenza e area del tratto da 4 a 6 s nei conti', K.indexOf('−3,00 m/s²') >= 0 && K.indexOf('6,00 m') >= 0, K.slice(0, 120));
})();
['mdx', 'mdist', 'mvzero'].forEach(function (tipo) { // domande: la figura aperta dopo la risposta dà proprio il risultato atteso
 var bad = [], leggi = {}, i; for (i = 0; i < 300; i++) { var e = O.c.genera(tipo), p = O.c.daDomanda(e, Object.assign({}, O.c.par)), M = O.core.modello(p), u = O.c.momento(e, O.st), r = tipo === 'mdx' ? M.dx : tipo === 'mdist' ? M.s : u; leggi[p.id] = 1;
  if (!vic(r, e.atteso, 1e-9) || (tipo === 'mvzero' && (Math.abs(M.L.v(u)) > 1e-9 || u > M.T))) bad.push(e.testo); if ({ viscoso: 'a = −kv, ', at: 'a = kt, ', lineare: 'v = V₀(1 − t/τ), ' }[p.id] && e.testo.indexOf({ viscoso: 'a = −kv, ', at: 'a = kt, ', lineare: 'v = V₀(1 − t/τ), ' }[p.id]) < 0) bad.push('legge non detta: ' + e.testo); }
 t('domande «' + tipo + '»: stessa risposta nel laboratorio, legge scritta nel testo', !bad.length && Object.keys(leggi).length >= 3, bad[0] || Object.keys(leggi).join(' '));
});
(function () { // numeri di note e sfide
 function area(L) { var a = 0, b = 0, i, j; for (i = 0; i < 5; i++) for (j = 0; j < 1000; j++) { var v = L[i] + (L[i + 1] - L[i]) * (j + 0.5) / 1000; if (v > 0) a += v * 0.002; else b -= v * 0.002; } return [a, b]; } var a1 = area([0, 10, 0, -10, 0, 0]), a2 = area([0, 10, 10, 0, -5, 0]);
 t('moto: numeri delle note', 50 * (25 + 15) / 2 === 1000 && vic(1000 / 25 * 3.6, 144, 1e-9) && vic(0.1 * 5 / 2, 0.25, 1e-9) && vic(0.1 * 8 * (1 - 8 / 10), 0.16, 1e-9) && vic(0.25 - 0.16, 0.09, 1e-9) && vic(19.62 / G, 2, 1e-9) && vic(19.62 * 19.62 / G, 39.2, 2e-3) && 30 * 6 / 2 === 90 && 30 / 6 === 5 && 6 / 24 === 0.25 && 12 / 0.5 === 24 && vic(24 * (1 - Math.exp(-5)), 23.8, 2e-3));
 t('moto: numeri delle sfide', vic(a1[0], 20, 1e-4) && vic(a1[1], 20, 1e-4) && vic(a2[0], 40, 1e-4) && vic(a2[1], 10, 1e-4) && vic(20 / G, 2.04, 1e-3) && 25 * 25 - 4 * 100 === 225 && (25 - 15) / 2 === 5 && (25 + 15) / 2 === 20 && vic(5 - q(15), 1.13, 3e-3) && vic(5 + q(15), 8.87, 1e-3) && [5 - q(15), 5 + q(15)].every(function (u) { return vic(0.1 * u * (1 - u / 10), 0.1, 1e-9); }), a1.concat(a2).map(function (z) { return z.toFixed(2); }).join(' '));
})();

/* ---------- vettori ---------- */
(function () {
 var bad = [], i, C = V.core, nomi = ['primo', 'secondo', 'terzo', 'quarto'];
 for (i = 0; i < 400; i++) {
  var A = [caso(-8, 8), caso(-8, 8)], B = [caso(-8, 8), caso(-8, 8)], f = caso(-180, 180), p = metti(V, Object.assign(C.coppia(A, B), { phi: f })), M = V.st.M, a2 = A[0] * A[0] + A[1] * A[1], b2 = B[0] * B[0] + B[1] * B[1], ab = A[0] * B[0] + A[1] * B[1], c = ab / q(a2 * b2);
  if (!vic(M.s * M.s, a2 + b2 + 2 * ab, 1e-6) || !vic(M.d * M.d, a2 + b2 - 2 * ab, 1e-6)) bad.push('somma ' + A + ' ' + B); if (!vic(M.tra, Math.acos(c) / RAD, 1e-5)) bad.push('angolo ' + M.tra);
  if (!vic(q(a2) * cos(M.tA * RAD), A[0], 1e-6) || !vic(q(a2) * sin(M.tA * RAD), A[1], 1e-6) || M.tA < 0 || M.tA >= 360) bad.push('θ ' + M.tA); if (C.quadrante(A).indexOf(nomi[Math.floor(M.tA / 90)]) < 0) bad.push('quadrante di ' + A);
  // componenti sugli assi girati = proiezioni sui due versori; tornando indietro si riottiene A
  var e1 = [cos(f * RAD), sin(f * RAD)], e2 = [-sin(f * RAD), cos(f * RAD)]; if (!vic(M.Ar[0], A[0] * e1[0] + A[1] * e1[1], 1e-6) || !vic(M.Ar[1], A[0] * e2[0] + A[1] * e2[1], 1e-6) || !vic(M.Ar[0] * e1[0] + M.Ar[1] * e2[0], A[0], 1e-6)) bad.push('assi ' + f);
  if (i % 20 === 0) { var mi = 1e9, ma = 0, j; for (j = 0; j < 3600; j++) { var s = Math.hypot(A[0] + q(b2) * cos(j / 1800 * Math.PI), A[1] + q(b2) * sin(j / 1800 * Math.PI)); mi = Math.min(mi, s); ma = Math.max(ma, s); } if (!vic(M.min, mi, 2e-3) || !vic(M.max, ma, 1e-4)) bad.push('estremi ' + mi + ' ' + M.min); }
 }
 t('vettori: somma e differenza col prodotto scalare, angolo e quadrante, assi girati con i versori, minimo e massimo girando B', !bad.length, bad.slice(0, 3).join(' | '));
 bad = []; metti(V, {}); ['Ax', 'mA', 'By', 'tB', 'Ay', 'tA', 'mB', 'Bx', 'mA', 'tB', 'Ax'].forEach(function (k, j) { V.A.imposta(k, k[0] === 't' ? Math.round(caso(0, 360)) : k[0] === 'm' ? Math.round(caso(0.1, 8) * 10) / 10 : Math.round(caso(-8, 8) * 10) / 10); var p = V.st.p; ['A', 'B'].forEach(function (n) { if (!vic(p['m' + n] * cos(p['t' + n] * RAD), p[n + 'x'], 1e-6) || !vic(p['m' + n] * sin(p['t' + n] * RAD), p[n + 'y'], 1e-6)) bad.push(k + ' ' + JSON.stringify(p)); }); });
 t('vettori: componenti e modulo con angolo restano la stessa cosa dopo ogni comando', !bad.length, bad[0]);
 bad = []; [[[4, 2], [-1, 3]], [[8, 8], [8, 8]], [[-8, 8], [8, 8]], [[0.3, 0], [0, -0.2]], [[-3, -3], [0, 0]]].forEach(function (z) { [false, true].forEach(function (tel) { [0, 1].forEach(function (diff) {
  metti(V, C.coppia(z[0], z[1])); V.st.vedi.diff = !!diff; var S = figura(V, tel), c = S.car0, Q = c.Q, M = V.st.M, punte = [M.A, M.B, M.S].concat(diff ? [M.D] : []); punte.forEach(function (v) { if (c.X(v[0]) < Q.a || c.X(v[0]) > Q.a + Q.w || c.Y(v[1]) < Q.b || c.Y(v[1]) > Q.b + Q.h) bad.push('fuori ' + v); });
  V.c.maniglie(S, V.st, V.A).forEach(function (h) { var v = { A: M.A, B: M.B }[h.id]; if (v && (!vic(h.x, c.X(v[0]), 1e-9) || !vic(h.y, c.Y(v[1]), 1e-9))) bad.push('pomello ' + h.id); }); }); }); });
 t('vettori: le punte (anche della somma e della differenza) stanno nel foglio e i pomelli sono sulle punte', !bad.length, bad.slice(0, 3).join(' | '));
 bad = []; metti(V, {}); var S = figura(V, false), c = S.car0, h = V.c.maniglie(S, V.st, V.A).filter(function (z) { return z.id === 'B'; })[0]; h.inizio(); [[3.14, -2.71], [-6.02, 5.5], [20, 0]].forEach(function (v) { h.muovi(c.X(v[0]), c.Y(v[1])); if (!vic(V.st.p.Bx, Math.max(-8, Math.min(8, Math.round(v[0] * 10) / 10)), 1e-9) || !vic(V.st.p.By, Math.round(v[1] * 10) / 10, 1e-9)) bad.push(v + ' → ' + V.st.p.Bx + ' ' + V.st.p.By); }); h.fine();
 metti(V, Object.assign(C.coppia([3, 0], [0, 5]), { mf: true })); S = figura(V, false); c = S.car0; h = V.c.maniglie(S, V.st, V.A).filter(function (z) { return z.id === 'B'; })[0]; h.muovi(c.X(-1), c.Y(-1)); if (!vic(Math.hypot(V.st.p.Bx, V.st.p.By), 5, 1e-6) || V.st.p.tB !== 225) bad.push('gira ' + V.st.p.tB);
 t('vettori: tirando la punta il vettore finisce dov’è il mouse; con i moduli fermi gira soltanto', !bad.length, bad.join(' | '));
 bad = []; [[4, 2, 190], [0, 5, 30], [-3, 1, 275]].forEach(function (z) { metti(V, C.coppia([z[0], z[1]], [2 * cos(z[2] * RAD), 2 * sin(z[2] * RAD)])); [0, 37, 120, 180].forEach(function (g) { V.c.grafici[0].onx(g, V.st, V.A); if (Math.abs(V.st.M.tra - g) > 0.51 || !vic(V.st.M.b, 2, 1e-6)) bad.push(g + ' → ' + V.st.M.tra); }); });
 t('vettori: sul grafico si sceglie l’angolo tra A e B', !bad.length, bad.join(' | '));
 ['vang', 'vsom', 'vrot'].forEach(function (tipo) { bad = []; for (i = 0; i < 300; i++) { var e = V.c.genera(tipo), p = V.c.daDomanda(e, Object.assign({}, V.c.par)), M = V.core.modello(p), r = tipo === 'vang' ? M.tA : tipo === 'vsom' ? M.s : M.Ar[0]; if (!vic(r, e.atteso, 1e-6)) bad.push(e.testo + ' ' + r + ' ' + e.atteso); } t('domande «' + tipo + '»: stessa risposta nel laboratorio', !bad.length, bad[0]); });
 t('vettori: numeri di note e sfide', vic(Math.atan(-3 / -3) / RAD + 180, 225, 1e-9) && 5 - 3 === 2 && 5 + 3 === 8 && vic(1 * cos(90 * RAD), 0, 1e-9) && -1 * sin(90 * RAD) === -1 && Math.hypot(2 - 6, -1 + 4) === 5 && 2 - 6 === -4 && -1 + 4 === 3 && vic((16 - 9 - 25) / 30, -0.6, 1e-9) && vic(Math.acos(-0.6) / RAD, 126.9, 1e-3) && vic(Math.atan(4 / -3) / RAD, -53.1, 1e-3) && vic(180 - 53.13, 126.87, 1e-9) && 4 * -3 + 3 * 4 === 0 && Math.hypot(-3, 4) === 5);
})();

/* ---------- metodo di Eulero ---------- */
[{ mod: 'viscoso', v0: 10, k: 1, dt: 0.5 }, { mod: 'viscoso', v0: 10, k: 1, dt: 0.2 }, { mod: 'viscoso', v0: 14, k: 2.5, dt: 0.7, dur: 3 }, { mod: 'viscoso', v0: 3, k: 0.3, dt: 0.013, dur: 6 }, { mod: 'molla', x0: 1, w: 2, dt: 0.2 }, { mod: 'molla', x0: 2.5, w: 0.8, dt: 0.05, dur: 9 }, { mod: 'molla', x0: 0.4, w: 4, dt: 0.6, dur: 4 }].forEach(function (p0) {
 var p = metti(E, p0), M = E.st.M, n = p.mod + (p.mod === 'molla' ? ' ω ' + p.w : ' k ' + p.k) + ', Δt ' + p.dt, bad = [], i, x = p.mod === 'molla' ? p.x0 : 0, v = p.mod === 'molla' ? 0 : p.v0, f = p.mod === 'molla' ? function (X) { return -p.w * p.w * X; } : function (X, W) { return -p.k * W; }, X = [x], W = [v];
 for (i = 0; i < M.n; i++) { var a = f(x, v), xn = x + v * p.dt; v = v + a * p.dt; x = xn; X.push(x); W.push(v); } if (!vic(M.n * p.dt, M.T, 1e-9) || M.T < p.dur - 1e-9 || M.T - p.dur >= p.dt) bad.push('durata'); for (i = 0; i <= M.n; i++) if (!vic(M.X[i], X[i], 1e-9) || !vic(M.V[i], W[i], 1e-9)) bad.push('passo ' + i);
 t('Eulero ' + n + ': ogni passo rifatto a parte (x con la v vecchia)', !bad.length, bad.slice(0, 3).join(' '));
 // moto vero: RK4 a passi mille volte più corti; a metà passo Eulero sta sulla tangente
 bad = []; var y = [X[0], W[0]], N = 20000, h = M.T / N, ex = 0, j; for (i = 0; i <= N; i++) { if (i % 1000 === 0) { var u = i * h, s = E.core.stato(p, M, u), kk = Math.min(M.n - 1, Math.floor(u / p.dt + 1e-9)), r = u - kk * p.dt; if (!vic(s.x, y[0], 1e-6) || !vic(s.v, y[1], 1e-6)) bad.push('vero ' + u); if (!vic(s.xE, X[kk] + W[kk] * r, 1e-9) || !vic(s.vE, W[kk] + f(X[kk], W[kk]) * r, 1e-9)) bad.push('tangente ' + u); }
  var k1 = [y[1], f(y[0], y[1])], k2 = [y[1] + k1[1] * h / 2, f(y[0] + k1[0] * h / 2, y[1] + k1[1] * h / 2)], k3 = [y[1] + k2[1] * h / 2, f(y[0] + k2[0] * h / 2, y[1] + k2[1] * h / 2)], k4 = [y[1] + k3[1] * h, f(y[0] + k3[0] * h, y[1] + k3[1] * h)]; y = [y[0] + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), y[1] + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])]; }
 t('Eulero ' + n + ': il moto «vero» è quello integrato, dentro il passo si va lungo la tangente', !bad.length, bad.slice(0, 3).join(' '));
 for (i = 0; i <= M.n; i++) { var vera = p.mod === 'molla' ? p.x0 * cos(p.w * i * p.dt) : p.v0 / p.k * (1 - Math.exp(-p.k * i * p.dt)); ex = Math.max(ex, Math.abs(X[i] - vera)); } t('Eulero ' + n + ': errore più grande su x', vic(M.ex, ex, 1e-9), ex.toFixed(4));
 if (p.mod === 'molla') t('Eulero ' + n + ': l’ampiezza cresce di √(1 + ω²Δt²) a ogni passo', [1, 2, Math.min(5, M.n)].every(function (z) { return vic(E.core.crescita(p, M, z * p.dt), Math.pow(1 + p.w * p.w * p.dt * p.dt, z / 2), 1e-9); }) && vic(E.core.crescita(p, M, M.T), Math.hypot(X[M.n], W[M.n] / p.w) / p.x0, 1e-9)); else t('Eulero ' + n + ': v dopo i passi è v₀(1 − kΔt)ⁿ', vic(W[M.n], p.v0 * Math.pow(1 - p.k * p.dt, M.n), 1e-9));
 // figura: i pallini della spezzata stanno sui valori calcolati
 [false, true].forEach(function (tel) { E.st.t = M.T; var g = cerchi(E, tel), z = g.S.car0; if (p.dt * z.m[0].kx <= 7) return; var fuori = 0; [W, X].forEach(function (L, k) { L.forEach(function (val, i) { if (Math.abs(val) > 4 * Math.max(p.v0, p.x0 * p.w, p.x0)) return; if (!g.C.some(function (c) { return Math.abs(c[0] - z.m[k].X(i * p.dt)) < 1e-6 && Math.abs(c[1] - z.m[k].Y(val)) < 1e-6; })) fuori++; }); }); t('Eulero ' + n + (tel ? ' (telefono)' : '') + ': un pallino per ogni passo, al posto giusto', fuori === 0, fuori); });
});
(function () {
 var bad = []; [{ mod: 'viscoso', v0: 10, k: 1 }, { mod: 'viscoso', v0: 6, k: 0.4 }, { mod: 'molla', x0: 1, w: 1 }].forEach(function (p0) { [0.04, 0.02].forEach(function (d) { var p = metti(E, Object.assign({ dt: d, dur: 3 }, p0)), r = E.st.M.ex / E.core.erroreCon(p, d / 2); if (!(r > 1.9 && r < 2.1)) bad.push(r); }); }); t('Eulero: con metà Δt l’errore più grande si dimezza (primo ordine)', !bad.length, bad.join(' '));
 function errore(dt, n) { var v = 10, x = 0, e = 0, i; for (i = 1; i <= n; i++) { x += v * dt; v -= v * dt; e = Math.max(e, Math.abs(x - 10 * (1 - Math.exp(-i * dt)))); } return e; } var cr = function (d) { var A = 1, B = 0, i, n = Math.floor(4 / d + 1e-9); for (i = 0; i < n; i++) { var z = A + B * d; B -= 4 * A * d; A = z; } var r = 4 - n * d, zz = A + B * r; B -= 4 * A * r; return Math.hypot(zz, B / 2); };
 t('Eulero: numeri di note e sfide', vic(errore(0.2, 20), 0.402, 1e-3) && vic(errore(0.1, 40), 0.192, 1e-3) && vic(errore(0.5, 8), 1.18, 2e-3) && vic(errore(0.5, 8) / 5, 0.24, 5e-3) && 10 - 0.5 * 10 * 0.4 === 8 && vic(10 * Math.exp(-0.2), 8.19, 1e-3) && vic(cr(0.051), 1.5, 5e-3) && vic(Math.pow(1 + 4 * 0.051 * 0.051, 2 / 0.051), 1.5, 1e-3) && 1 / 2 === 0.5, [errore(0.2, 20), errore(0.1, 40), errore(0.5, 8), cr(0.051)].map(function (z) { return z.toFixed(4); }).join(' '));
 bad = []; for (var i = 0; i < 300; i++) { var e = E.c.genera('eerr'), p = E.c.daDomanda(e, Object.assign({}, E.c.par)), M = E.core.modello(p), u = E.c.momento(e); if (u > M.T + 1e-9 || !vic(E.core.stato(p, M, u).vE, e.atteso, 1e-9)) bad.push(e.testo); } t('domande di Eulero: all’istante mostrato v è la risposta attesa', !bad.length, bad[0]);
})();
console.log('\n' + ok + ' ok, ' + ko + ' falliti'); if (ko) process.exit(1);
