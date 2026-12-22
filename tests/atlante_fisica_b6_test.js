/* Test dei laboratori del Blocco 6 di Fisica (materie/fisica/b6/atlante.js).
 * Urto 1D: velocità finali dalla simulazione di un contatto a molla (elastico) e, per e < 1, dalla definizione di e risolta con
 * la conservazione di P come sistema lineare. Urto 2D: dischi simulati con contatti a molla, parametro d'urto cercato per
 * bisezione in modo da avere la deviazione richiesta nel CM. Razzo: espulsione a pacchetti piccoli di massa, P conservata a ogni
 * passo, con la gravità come impulso esterno. Corda: lettura della bilancia dal teorema dell'impulso sulla corda intera.
 * Ogni domanda generata deve avere la risposta giusta tra le opzioni e uguale al calcolo indipendente. */
global.FisNum = require('../materie/fisica/core/num.js');
global.FisUI = require('../materie/fisica/core/ui.js');
var A = require('../materie/fisica/b6/atlante.js'), C = A._core, N = global.FisNum;
var ok = 0, ko = 0, G = 9.81, RAD = Math.PI / 180, PI = Math.PI, S = Math.sqrt;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200 && Math.abs(c - a) > 1e-13 * Math.max(1, Math.abs(a)); i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
function controllaDomande(nome, tipi, gen, vero, n, tol) {
 var buone = true, info = '';
 tipi.forEach(function (tp) { for (var i = 0; i < (n || 200); i++) { var e = gen(tp), v = vero(e);
  var giusta = (N.fmt(e.atteso, 3) + ' ' + e.opz[e.ok].split(' ').slice(1).join(' ')).trim() === e.opz[e.ok];
  if (!(e.opz.length === 4 && giusta && vicino(e.atteso, v, tol || 1e-4) && e.opz.every(function (o, j) { return e.opz.indexOf(o) === j; }) && e.tool === tp)) { buone = false; info = tp + ': ' + e.testo + ' | ' + e.opz.join(' / ') + ' | atteso ' + e.atteso + ' vero ' + v; } } });
 t(nome, buone, info || undefined);
}
// urto a molla in 1D (m1 a sinistra): velocità dopo la separazione
function molla1D(m1, m2, v1, v2) {
 var vr = Math.abs(v1 - v2), mu = m1 * m2 / (m1 + m2), k = mu * vr * vr / 1e-6, dur = PI / S(k / mu), h = dur / 400, y = [0, v1, 1e-9, v2], dentro = false;
 var f = function (_, s) { var c = s[0] - s[2], F = c > 0 ? k * c : 0; return [s[1], -F / m1, s[3], F / m2]; };
 for (var i = 0; i < 4000; i++) { y = rk4(f, y, 0, h, 1); if (y[0] > y[2]) dentro = true; if (dentro && y[0] <= y[2]) break; }
 return [y[1], y[3]];
}
// dischi in 2D con contatti a molla
function dischi(ms, ps, r, T, k, n) {
 var y = []; ps.forEach(function (p) { y.push(p[0], p[1], p[2], p[3]); });
 var f = function (_, s) { var d = [s[2], s[3], 0, 0, s[6], s[7], 0, 0], dx = s[4] - s[0], dy = s[5] - s[1], dd = S(dx * dx + dy * dy), c = 2 * r - dd; if (c > 0) { var F = k * c; d[2] = -F * dx / dd / ms[0]; d[3] = -F * dy / dd / ms[0]; d[6] = F * dx / dd / ms[1]; d[7] = F * dy / dd / ms[1]; } return d; };
 y = rk4(f, y, 0, T, n); return [y.slice(0, 4), y.slice(4, 8)];
}

/* ---------- urto 1D ---------- */
(function () {
 var bene = true, info = '';
 [{ m1: 2, m2: 1, v1: 6, v2: 0 }, { m1: 1, m2: 5, v1: 3, v2: -4 }, { m1: 4, m2: 4, v1: 2, v2: -2 }, { m1: 0.5, m2: 9, v1: 10, v2: 1 }].forEach(function (q) {
  var el = C.urto1(Object.assign({ e: 1 }, q)), s = molla1D(q.m1, q.m2, q.v1, q.v2);
  if (!(vicino(el.v1f, s[0], 1e-6) && vicino(el.v2f, s[1], 1e-6))) { bene = false; info = JSON.stringify(q) + ' ' + el.v1f + ',' + el.v2f + ' vs ' + s; }
  [0, 0.3, 0.75].forEach(function (e) { // P conservata e v2' − v1' = e (v1 − v2), risolto con la regola di Cramer
   var a = [[q.m1, q.m2], [-1, 1]], b = [q.m1 * q.v1 + q.m2 * q.v2, e * (q.v1 - q.v2)], D = a[0][0] * a[1][1] - a[0][1] * a[1][0];
   var x1 = (b[0] * a[1][1] - a[0][1] * b[1]) / D, x2 = (a[0][0] * b[1] - b[0] * a[1][0]) / D, R = C.urto1(Object.assign({ e: e }, q));
   var Kp = 0.5 * q.m1 * q.v1 * q.v1 + 0.5 * q.m2 * q.v2 * q.v2 - 0.5 * q.m1 * x1 * x1 - 0.5 * q.m2 * x2 * x2;
   if (!(vicino(R.v1f, x1, 1e-9) && vicino(R.v2f, x2, 1e-9) && vicino(R.persa, Kp, 1e-9) && vicino(R.w1(e), x1, 1e-9))) { bene = false; info = JSON.stringify(q) + ' e=' + e; } });
 });
 var nu = C.urto1({ m1: 1, m2: 1, v1: 1, v2: 2, e: 1 });
 t('urto 1D: elastico = urto a molla simulato; e < 1 = P + definizione di e; energia persa; nessun urto se v1 ≤ v2', bene && !nu.urtano && nu.v1f === 1 && nu.v2f === 2, info || undefined);
})();
controllaDomande('domande sull\'urto 1D: risposta = calcolo indipendente', ['u1el', 'u1persa', 'u1e'], C.genUrto1, function (e) {
 var p = e.par;
 if (e.tipo === 'u1el') return molla1D(p.m1, p.m2, p.v1, p.v2)[0];
 if (e.tipo === 'u1persa') { var v = (p.m1 * p.v1 + p.m2 * p.v2) / (p.m1 + p.m2); return 0.5 * p.m1 * p.v1 * p.v1 + 0.5 * p.m2 * p.v2 * p.v2 - 0.5 * (p.m1 + p.m2) * v * v; }
 // e: dalla conservazione di P con v2' − v1' = e v1, cercata per bisezione su v2'
 return bis(function (w) { var w1 = w - p.e * (p.v1 - p.v2); return p.m1 * w1 + p.m2 * w - p.m1 * p.v1 - p.m2 * p.v2; }, -100, 100);
}, 150);

/* ---------- urto 2D ---------- */
function sim2(m1, m2, v, chi) { // parametro d'urto tale che nel CM la deviazione sia chi; restituisce le velocità nel laboratorio
 var r = 0.5, vcm = m1 * v / (m1 + m2), k = 2e3 * (m1 + m2) * v * v;
 var run = function (bb) { return dischi([m1, m2], [[-1.5, bb, v, 0], [0, 0, 0, 0]], r, 2.5 / v + 1.5 / v, k, 6000); };
 var dev = function (bb) { var o = run(bb), u = [o[0][2] - vcm, o[0][3]]; return Math.atan2(Math.abs(u[1]), u[0]); };
 var bb = bis(function (x) { return dev(x) - chi * RAD; }, 1e-6, 2 * r - 1e-6), o = run(bb);
 return { v1: [o[0][2], o[0][3]], v2: [o[1][2], o[1][3]] };
}
(function () {
 var bene = true, info = '';
 [[3, 1, 4, 90], [1, 1, 2, 60], [1, 4, 3, 150], [2, 5, 1, 30]].forEach(function (c) {
  var R = C.urto2({ m1: c[0], m2: c[1], v: c[2], chi: c[3] }), s = sim2(c[0], c[1], c[2], c[3]);
  // il laboratorio disegna il disco 1 deviato verso +y: la simulazione con bb > 0 lo devia verso −y; si confrontano i moduli e gli angoli in valore assoluto
  var ok1 = vicino(R.s1, Math.hypot(s.v1[0], s.v1[1]), 2e-3) && vicino(R.s2, Math.hypot(s.v2[0], s.v2[1]), 2e-3) && vicino(Math.abs(R.th1), Math.abs(Math.atan2(s.v1[1], s.v1[0])), 2e-3) && vicino(Math.abs(R.th2), Math.abs(Math.atan2(s.v2[1], s.v2[0])), 2e-3);
  if (!ok1) { bene = false; info = c.join() + ' ' + R.s1 + ',' + R.th1 + ' vs ' + s.v1; }
 });
 // deviazione massima: massimo di θ1 su una griglia fitta di χ
 [[3, 1], [5, 2], [1.5, 1]].forEach(function (c) { var mx = 0; for (var x = 0; x <= 180; x += 0.01) mx = Math.max(mx, C.urto2({ m1: c[0], m2: c[1], v: 1, chi: x }).th1); if (!vicino(mx, C.urto2({ m1: c[0], m2: c[1], v: 1, chi: 90 }).thMax, 1e-6)) { bene = false; info = 'max ' + c; } });
 t('urto 2D: velocità e angoli = dischi simulati; deviazione massima = massimo su griglia', bene, info || undefined);
})();
controllaDomande('domande sull\'urto 2D: risposta = calcolo indipendente', ['u2max', 'u2uguali', 'u2cm'], C.genUrto2, function (e) {
 var p = e.par;
 if (e.tipo === 'u2max') { var mx = 0; for (var x = 0; x <= 180; x += 0.002) mx = Math.max(mx, C.urto2({ m1: p.m1, m2: p.m2, v: p.v, chi: x }).th1); return mx / RAD; }
 var s = sim2(p.m1, p.m2, p.v, p.chi);
 return e.tipo === 'u2uguali' ? Math.hypot(s.v2[0], s.v2[1]) : Math.hypot(s.v1[0], s.v1[1]);
}, 12, 3e-3);
(function () { // per u2uguali il testo dà la deviazione nel laboratorio: deve coincidere con quella simulata
 var bene = true; for (var i = 0; i < 6; i++) { var e = C.genUrto2('u2uguali'), th = +e.testo.match(/deviata di (\d+)°/)[1], s = sim2(e.par.m1, e.par.m2, e.par.v, e.par.chi); if (!vicino(Math.abs(Math.atan2(s.v1[1], s.v1[0])) / RAD, th, 2e-3)) bene = false; }
 t('masse uguali: la deviazione scritta nel testo è quella simulata', bene);
})();

/* ---------- razzo ---------- */
function pacchetti(p, tfin) { // espulsione a pacchetti: ogni dt esce q·dt di massa a u rispetto al razzo, più l'impulso del peso
 var M = p.M0, v = 0, dt = 1e-4 * (p.M0 * (1 - p.fr) / p.q), tt = 0, gg = p.vert ? G : 0;
 while (tt < tfin - 1e-12 && M > p.M0 * p.fr + 1e-9) { var dm = Math.min(p.q * dt, M - p.M0 * p.fr), d = dm / p.q; v = (M * v - dm * (v - p.u)) / (M - dm) - gg * d; M -= dm; tt += d; }
 return v;
}
(function () {
 var bene = true, info = '';
 [{ M0: 20000, fr: 0.25, u: 2500, q: 200, vert: false }, { M0: 5000, fr: 0.4, u: 3000, q: 40, vert: true }, { M0: 60000, fr: 0.1, u: 1500, q: 900, vert: true }].forEach(function (p) {
  var R = C.razzo(p), vp = pacchetti(p, R.tb), vm = pacchetti(p, R.tb / 2);
  var colpo = bis(function (V) { return p.M0 * p.fr * V + p.M0 * (1 - p.fr) * (V - p.u); }, 0, 1e5); // tutto insieme: P = 0
  if (!(vicino(R.vfine, vp, 2e-3) && vicino(R.v(R.tb / 2), vm, 2e-3) && vicino(R.colpo, colpo, 1e-9) && vicino(R.tb, p.M0 * (1 - p.fr) / p.q, 1e-12))) { bene = false; info = JSON.stringify(p) + ' ' + R.vfine + ' vs ' + vp; }
 });
 t('razzo: v(t) = espulsione a pacchetti simulata (con e senza gravità); "in un colpo" da P = 0', bene, info || undefined);
})();
controllaDomande('domande sul razzo: risposta = calcolo indipendente', ['rdv', 'racc', 'rfine'], C.genRazzo, function (e) {
 var p = e.par;
 if (e.tipo === 'racc') { var dm = p.M0 * 1e-7, dt = dm / p.q, dv = dm * p.u / (p.M0 - dm) - G * dt; return dv / dt; }
 return pacchetti(p, 1e9);
}, 20, 3e-3);

/* ---------- corda ---------- */
function bilancia(m, L, tt) { // N = Mg + dP/dt, con P = quantità di moto della parte ancora in aria (caduta libera)
 var lam = m / L, P = function (s) { var x = 0.5 * G * s * s; return x >= L ? 0 : -lam * (L - x) * G * s; }, h = 1e-6;
 return m * G + (P(tt + h) - P(tt - h)) / (2 * h);
}
(function () {
 var bene = true;
 [[2, 1.5], [0.5, 3], [7, 0.8]].forEach(function (c) { var R = C.corda({ m: c[0], L: c[1], t: 0 }); [0.1, 0.4, 0.8, 0.99].forEach(function (f) { var tt = f * R.tf; if (!vicino(R.N(tt), bilancia(c[0], c[1], tt), 1e-5)) bene = false; });
  if (!vicino(R.N(1.2 * R.tf), c[0] * G, 1e-12) || !vicino(R.tf, S(2 * c[1] / G), 1e-12)) bene = false; });
 t('corda: lettura della bilancia = teorema dell\'impulso sulla corda intera; dopo la caduta segna mg', bene);
})();
controllaDomande('domande sulla corda: risposta = calcolo indipendente', ['cmax', 'cmezzo', 'ct'], C.genCorda, function (e) {
 var p = e.par; if (e.tipo === 'cmax') return bilancia(p.m, p.L, S(2 * p.L / G) * (1 - 1e-4));
 return bilancia(p.m, p.L, p.t);
}, 100, 1e-3);

/* ---------- registrazione ---------- */
t('strumenti: 4 visibili e 12 nascosti, unità del blocco', A.tools.filter(function (x) { return !x.nascosto; }).length === 4 && A.tools.filter(function (x) { return x.nascosto; }).length === 12 && A.tools.every(function (x) { return /^c8-[1-7]$/.test(x.units[0]); }));

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
