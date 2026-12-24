/* Test dei laboratori rifatti del Blocco 3 di Fisica (lab_carrucole, lab_frenata, lab_treno).
 * Controlli comuni in lab_fisica_prova.js; qui la fisica mostrata è rifatta per un'altra strada: energie e coordinate libere per le funi,
 * moto integrato passo per passo per la resistenza, treno risolto una carrozza alla volta, e i numeri scritti nelle spiegazioni. */
var P = require('./lab_fisica_prova.js'), ok = 0, ko = 0, G = 9.81, RAD = Math.PI / 180, q = Math.sqrt, ln = Math.log, sin = Math.sin, cos = Math.cos;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-4) * Math.max(1, Math.abs(b)); }
function rel(a, b, e) { return Math.abs(a - b) <= e * Math.abs(b); }
function istanti(T, n) { var a = []; for (var i = 1; i < n; i++) a.push(T * i / n); return a; }
function rk(f, y, dt) { function s(a, b, c) { return a.map(function (v, i) { return v + b[i] * c; }); } var k1 = f(y), k2 = f(s(y, k1, dt / 2)), k3 = f(s(y, k2, dt / 2)), k4 = f(s(y, k3, dt)); return y.map(function (v, i) { return v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]); }); }
var C = P.controlli(t, 3, 'carrucole'), R = P.controlli(t, 3, 'frenata'), T = P.controlli(t, 3, 'treno');

/* ---------- funi e carrucole: si tolgono le tensioni e si usa l'energia nelle coordinate libere ---------- */
// spinta dei pesi lungo il moto e massa da accelerare; per la carrucola mobile due coordinate (s₁, s₂) con s₃ = (s₁ + s₂)/2
function libero(p) {
 if (p.sis === 'atwood') { var a = (p.m1 - p.m2) * G / (p.m1 + p.m2); return { m1: a, m2: a, T: p.m1 * (G - a) }; }
 if (p.sis === 'tavolo') { var b = p.m2 * G / (p.m1 + p.m2); return { m1: b, m2: b, T: p.m2 * (G - b) }; }
 if (p.sis === 'inclinato') { var c = (p.m2 - p.m1 * sin(p.th * RAD)) * G / (p.m1 + p.m2); return { m1: c, m2: c, T: p.m2 * (G - c) }; }
 var e = p.m3 / 4, A = p.m1 + e, B = e, D = p.m2 + e, d = A * D - B * B, a1 = (p.m1 * G * D - p.m2 * G * B) / d, a2 = (A * p.m2 * G - B * p.m1 * G) / d; return { m1: a1, m2: a2, m3: (a1 + a2) / 2, T: p.m2 * (G - a2) };
}
[{ sis: 'atwood', m1: 3, m2: 1 }, { sis: 'atwood', m1: 0.4, m2: 7.5 }, { sis: 'tavolo', m1: 2, m2: 1 }, { sis: 'tavolo', m1: 9, m2: 0.3 }, { sis: 'inclinato', m1: 2, m2: 1.5, th: 30 }, { sis: 'inclinato', m1: 8, m2: 1, th: 72 }, { sis: 'mobile', m1: 2, m2: 1, m3: 3 }, { sis: 'mobile', m1: 1, m2: 2, m3: 8 }, { sis: 'mobile', m1: 0.5, m2: 9, m3: 1.2 }].forEach(function (p0) {
 var p = { sis: p0.sis, m1: p0.m1, m2: p0.m2, m3: p0.m3 || 3, th: p0.th || 30 }, c = C.core, M = c.modello(p), L = libero(p), n = 'carrucole ' + p.sis + ' ' + p.m1 + ', ' + p.m2 + (p0.m3 ? ', ' + p.m3 : '') + (p0.th ? ', ' + p.th + '°' : '');
 t(n + ': accelerazioni e tensione senza passare dalle tensioni', Object.keys(M.R.acc).every(function (k) { return vic(M.R.acc[k], L[k], 1e-9); }) && vic(M.R.ten.T, L.T, 1e-9), JSON.stringify(M.R.acc));
 t(n + ': in ogni riga dei comandi forze a favore − contrarie = m·a', M.C.every(function (z) { function s(V) { return V.reduce(function (a, b) { return a + b.v; }, 0); } return vic(s(z.avanti) - s(z.dietro), z.id === 'mob' ? 0 : p[z.id] * M.R.acc[z.id], 1e-9); }) && M.C.length === (p.sis === 'mobile' ? 4 : 2));
 t(n + ': i pesi cedono quello che i corpi guadagnano; il più veloce fa 1 m', istanti(M.T, 9).concat(M.T).every(function (u) { var z = c.stato(p, M, u); return vic(z.W, z.Kt, 1e-9) && Math.abs(z.Kt) > 0; }) && vic(Math.max.apply(null, Object.keys(M.R.acc).map(function (k) { return Math.abs(c.stato(p, M, M.T).s[k]); })), 1, 1e-9));
 // figura: la fune disegnata è lunga sempre uguale
 [false, true].forEach(function (tel) {
  var X = C, S, L0 = null, bene = true; for (var k in p) X.st.p[k] = p[k]; X.modello(); [0, 0.3, 0.7, 1].forEach(function (f) { X.st.t = X.st.T * f; S = X.S(tel); X.c.disegna(S, X.st, X.A); var B = S.car1.B, l; if (p.sis === 'mobile') l = [B.m1[1] + B.m2[1] - 2 * B.m3[0]]; else if (p.sis === 'atwood') l = [B.m1[1] + B.m2[1]]; else if (p.sis === 'tavolo') l = [B.m2[1] - B.m1[0]]; else l = [B.m2[1] - B.m1[0] / cos(p.th * RAD), B.m1[1] + Math.tan(p.th * RAD) * B.m1[0]]; if (L0) l.forEach(function (v, i) { if (Math.abs(v - L0[i]) > 1e-6) bene = false; }); else L0 = l; });
  t(n + (tel ? ' (telefono)' : '') + ': nella figura la fune non si allunga', bene);
 });
});
t('carrucole: equilibrio riconosciuto e fermo', C.core.modello({ sis: 'atwood', m1: 2, m2: 2, m3: 1, th: 30 }).T === 0 && C.core.modello({ sis: 'inclinato', m1: 4, m2: 2, m3: 1, th: 30 }).T === 0);
t('carrucole: numeri di note e spiegazioni', vic(2 * G / 4, 4.91, 2e-3) && vic(3 * (G - 2 * G / 4), 14.7, 2e-3) && vic(11 * G / 17, libero({ sis: 'mobile', m1: 2, m2: 1, m3: 3 }).m1, 1e-9) && vic(11 * G / 17, 6.35, 1e-3) && vic(0.9 * 3 / 1.1, 2.45, 3e-3) && vic(Math.asin(2.5 / 4) / RAD, 38.7, 1e-3) && vic(libero({ sis: 'mobile', m1: 1, m2: 2, m3: 8 }).m1, 0, 1e-9) && vic(libero({ sis: 'mobile', m1: 1, m2: 2, m3: 8 }).m3, G / 4, 1e-9) && vic(libero({ sis: 'tavolo', m1: 2, m2: 2 }).T, G, 1e-9));

/* ---------- spinta contro resistenza: il moto integrato da capo ---------- */
var CASI = [{ sc: 'strada', legge: 'quadratica', m: 1000, c: 0.8, F: 3000, v0: 0 }, { sc: 'strada', legge: 'quadratica', m: 300, c: 2.5, F: 500, v0: 40 }, { sc: 'strada', legge: 'lineare', m: 700, c: 55, F: 2500, v0: 5 }, { sc: 'acqua', legge: 'lineare', m: 500, c: 100, F: 0, v0: 10 }, { sc: 'acqua', legge: 'quadratica', m: 400, c: 4, F: 0, v0: 22 }, { sc: 'caduta', legge: 'quadratica', m: 0.1, c: 0.01, F: 0, v0: 0 }, { sc: 'caduta', legge: 'lineare', m: 2, c: 0.6, F: 7777, v0: 3 }, { sc: 'caduta', legge: 'quadratica', m: 80, c: 3, F: 0, v0: 50 }];
CASI.forEach(function (p) {
 p.conf = true; var c = R.core, M = c.modello(p), n = 'frenata ' + p.sc + ' ' + p.legge + ' m ' + p.m + ' c ' + p.c + ' v₀ ' + p.v0, Fm = p.sc === 'caduta' ? p.m * G : p.F, e = p.legge === 'lineare' ? 1 : 2, N = 6000, dt = M.T / N, y = [0, p.v0, 0], y2 = [0, p.v0], bad = 0, bad2 = 0, i, z, a = M.altra, e2 = a.legge === 'lineare' ? 1 : 2;
 for (i = 1; i <= N; i++) { y = rk(function (u) { return [u[1], (Fm - p.c * Math.pow(u[1], e)) / p.m, p.c * Math.pow(u[1], e + 1)]; }, y, dt); y2 = rk(function (u) { return [u[1], (Fm - a.c * Math.pow(u[1], e2)) / p.m]; }, y2, dt); if (i % 500 === 0) { z = c.stato(p, M, i * dt); if (!vic(z.v, y[1], 1e-5) || !vic(z.x, y[0], 1e-5) || !vic(z.Q, y[2], 2e-5) || !vic(z.a * p.m, Fm - z.R, 1e-9)) bad++; if (!vic(M.L2.v(i * dt), y2[1], 1e-5) || !vic(M.L2.x(i * dt), y2[0], 1e-5)) bad2++; } }
 t(n + ': velocità, spazio ed energia data al mezzo come nel moto integrato', bad === 0, bad); t(n + ': anche il corpo di confronto', bad2 === 0 && a.legge !== p.legge, bad2);
 if (Fm > 0) t(n + ': alla velocità limite le due resistenze valgono la spinta', vic(p.c * Math.pow(M.vlim, e), Fm, 1e-9) && vic(a.c * Math.pow(M.vlim, e2), Fm, 1e-9)); else t(n + ': stessa resistenza all’inizio per le due leggi', vic(p.c * Math.pow(p.v0, e), a.c * Math.pow(p.v0, e2), 1e-9));
 t(n + ': portare il corpo in un punto dà l’istante giusto', istanti(M.xT, 7).every(function (x) { return rel(M.L.x(c.quando(M, x)), x, 1e-6); }) && c.quando(M, -1) === 0 && c.quando(M, M.xT * 2) === M.T);
 var K = c.tappe(p, M), f = Fm > 0 ? [0.5 * M.vlim, 0.9 * M.vlim] : [p.v0 / 2, p.v0 / 4]; t(n + ': tappe alle velocità dette', Fm > 0 && p.v0 >= 0.49 * M.vlim ? K.length === 0 : K.length === 2 && K.every(function (h, j) { return rel(M.L.v(h[1]), f[j], 1e-6) && vic(M.L.x(h[1]), h[2], 1e-9); }));
});
(function () { // regole scritte nei conti: tempi e spazi per dimezzare
 var c = R.core, l = { sc: 'acqua', legge: 'lineare', m: 500, c: 100, F: 0, v0: 10 }, k = { sc: 'acqua', legge: 'quadratica', m: 400, c: 4, F: 0, v0: 22 }, a = { sc: 'strada', legge: 'quadratica', m: 1000, c: 0.8, F: 3000, v0: 0 }, tl = c.tappe(l, c.modello(l)), tk = c.tappe(k, c.modello(k)), ta = c.tappe(a, c.modello(a));
 t('frenata lineare: ogni metà nello stesso tempo; quadratica: nello stesso spazio, con tempo doppio la seconda volta', rel(tl[1][1], 2 * tl[0][1], 1e-6) && rel(tl[0][1], 5 * Math.LN2, 1e-6) && rel(tk[1][2], 2 * tk[0][2], 1e-6) && rel(tk[1][1], 3 * tk[0][1], 1e-6) && rel(tk[0][1], 400 / (4 * 22), 1e-6) && rel(tk[0][2], 100 * Math.LN2, 1e-6));
 t('frenata lineare: v = v₀ − rs/m, si ferma a mv₀/r', istanti(25, 8).every(function (u) { var M = c.modello(l), z = c.stato(l, M, u); return vic(z.v, 10 - 0.2 * z.x, 1e-9); }));
 t('frenata: metà della velocità limite della scheda (es. 5)', rel(ta[0][1], ln(3) / 2 * 1000 * q(3750) / 3000, 1e-6) && rel(ta[0][2], ln(4 / 3) / 2 * 1000 * 3750 / 3000, 1e-6) && vic(ta[0][1], 11.2, 2e-3) && vic(ta[0][2], 180, 2e-3) && vic(q(3750), 61.2, 1e-3));
 t('frenata: numeri di note e spiegazioni', vic(q(0.1 * G / 0.01), 9.90, 1e-3) && 500 * 10 / 100 === 50 && vic(50 * (1 - Math.exp(-5)), 49.7, 1e-3) && 800 * 12 / 80 === 120 && 0.5 * 1600 === 800 && vic(q(0.4 * G / 0.01), 2 * q(0.1 * G / 0.01), 1e-9) && vic(500 * 10 / 30, 167, 3e-3) && vic(2 * 5 * 4000 / (1000 * ln(3)), 36.4, 1e-3) && vic(4000 / Math.pow(2 * 5 * 4000 / (1000 * ln(3)), 2), 3.02, 2e-3));
})();

/* ---------- treno: una carrozza alla volta, partendo dalla testa ---------- */
[{ n: 10, mv: 46, ML: 70, a: 0.5, q: 0.5 }, { n: 1, mv: 33, ML: 120, a: 1.4, q: 0.85 }, { n: 12, mv: 18, ML: 25, a: 0.13, q: 0 }, { n: 7, mv: 61, ML: 90, a: 0.8, q: 1 }].forEach(function (p) {
 var n = 'treno ' + p.n + ' vagoni, quota ' + p.q, m = [p.ML], i, F0, Tg = [], bene = true; for (i = 0; i < p.n; i++) m.push(p.mv); m.push(p.ML); F0 = m.reduce(function (a, b) { return a + b; }) * p.a; var u = p.q * F0 - p.ML * p.a; Tg.push(u); for (i = 1; i <= p.n; i++) { u -= p.mv * p.a; Tg.push(u); }
 for (i = 1; i <= p.n + 1; i++) { p.k = i; var M = T.core.modello(p); if (!vic(M.Tk, Tg[i - 1], 1e-9) || !vic(M.Fc + M.Tk, M.dietro * p.a, 1e-9) || !vic(M.Ft - M.Tk, M.davanti * p.a, 1e-9) || !vic(M.davanti + M.dietro, M.M, 1e-9) || M.na + M.nd !== p.n || !vic(M.Ft + M.Fc, F0, 1e-9)) bene = false; }
 t(n + ': forza su ogni giunto e due equazioni dei pezzi', bene, Tg.map(function (x) { return x.toFixed(1); }).join(' ')); t(n + ': l’ultima carrozza chiude il conto', vic(Tg[p.n] + (1 - p.q) * F0, p.ML * p.a, 1e-9));
 t(n + ': partenza da fermo per 160 m', vic(T.core.stato(p, M, M.T).x, 160, 1e-9) && vic(T.core.stato(p, M, M.T).v, q(320 * p.a), 1e-9));
});
(function () {
 function g(o) { var p = { n: 10, mv: 46, ML: 70, a: 0.5, q: 0.5, k: 1 }; for (var k in o) p[k] = o[k]; return T.core.modello(p).G; } function m(L) { return Math.max.apply(null, L.map(Math.abs)); }
 t('treno: Frecciarossa della scheda, qualunque sia la massa delle locomotive', [20, 70, 150].every(function (M) { var L = g({ ML: M }); return vic(L[0], 115, 1e-9) && vic(L[1], 92, 1e-9) && Math.abs(L[5]) < 1e-9 && vic(L[10], -115, 1e-9); }));
 t('treno: numeri delle sfide', Math.abs(g({ q: 0.27 })[2]) < 1e-9 && 8 * 46 + 70 === 438 && 10 * 46 + 140 === 600 && vic(m(g({ a: 100 / 230 })), 100, 1e-9) && vic(100 / 230, 0.435, 1e-3) && Math.min.apply(null, g({ q: 1 - 70 / 600 })) > -1e-9 && Math.min.apply(null, g({ q: 0.88 })) < 0 && vic(100 * 70 / 600, 11.7, 3e-3) && vic(m(g({ mv: 60 })), 150, 1e-9) && vic(m(g({ mv: 60, n: 11 })), 165, 1e-9));
})();
console.log('\n' + ok + ' ok, ' + ko + ' falliti'); if (ko) process.exit(1);
