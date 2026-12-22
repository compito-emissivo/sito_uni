/* Test dei laboratori del Blocco 7 di Fisica (materie/fisica/b7/atlante.js).
 * Momenti d'inerzia: integrali numerici sulle figure (griglie e strati), con l'asse spostato di d senza usare Steiner.
 * Carrucola, asta e scala: equazioni di Lagrange costruite numericamente dalle posizioni dei centri di massa e dagli angoli
 * (matrice di massa con m e I_cm), integrate con Runge-Kutta; le reazioni vincolari sono m·a_cm − forze note, con a_cm
 * per differenze finite lungo il moto simulato. Ogni domanda generata deve avere la risposta giusta tra le opzioni e
 * uguale al calcolo indipendente. */
global.FisNum = require('../materie/fisica/core/num.js');
global.FisUI = require('../materie/fisica/core/ui.js');
var A = require('../materie/fisica/b7/atlante.js'), C = A._core, N = global.FisNum;
var ok = 0, ko = 0, G = 9.81, RAD = Math.PI / 180, PI = Math.PI, S = Math.sqrt, sin = Math.sin, cos = Math.cos;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function rk4Fino(f, y, h, stop, tmax) { var tt = 0; while (tt < (tmax || 60)) { var y2 = rk4(f, y, tt, tt + h, 1); if (stop(y2, tt + h, y)) { var a = 0, c = h; for (var k = 0; k < 60; k++) { var m = (a + c) / 2; if (stop(rk4(f, y, tt, tt + m, 1), tt + m, y)) c = m; else a = m; } return { y: rk4(f, y, tt, tt + c, 1), t: tt + c }; } y = y2; tt += h; } return null; }
function risolvi(A, bb) { var n = bb.length, M = A.map(function (r, i) { return r.concat([bb[i]]); });
 for (var c = 0; c < n; c++) { var p = c; for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; var tmp = M[c]; M[c] = M[p]; M[p] = tmp;
  for (r = 0; r < n; r++) if (r !== c) { var fct = M[r][c] / M[c][c]; for (var j = c; j <= n; j++) M[r][j] -= fct * M[c][j]; } }
 return M.map(function (r, i) { return r[n] / r[i]; }); }
function lagrange(corpi, opz) { // corpi = [{m, r(q) → CM, I (dal CM), ang(q)}]; opz.Q(q, qd) forze generalizzate
 opz = opz || {};
 return function (_, s) {
  var n = s.length / 2, q = s.slice(0, n), qd = s.slice(n), e = 1e-6, e2 = 1e-4;
  var U = function (qq) { var u = 0; corpi.forEach(function (c) { u += c.m * G * c.r(qq)[1]; }); return u; };
  var A = [], rhs = []; for (var i = 0; i < n; i++) { A.push(new Array(n).fill(0)); var qp = q.slice(), qm = q.slice(); qp[i] += e; qm[i] -= e; rhs.push(-(U(qp) - U(qm)) / (2 * e)); }
  if (opz.Q) { var Qe = opz.Q(q, qd); for (i = 0; i < n; i++) rhs[i] += Qe[i]; }
  corpi.forEach(function (c) {
   var parti = [[c.m, c.r, 2]]; if (c.I) parti.push([c.I, function (qq) { return [c.ang(qq)]; }, 1]);
   parti.forEach(function (pt) {
    var mm = pt[0], fn = pt[1], d = pt[2], J = [];
    for (var i = 0; i < n; i++) { var qp = q.slice(), qm = q.slice(); qp[i] += e; qm[i] -= e; var a = fn(qp), z = fn(qm); J.push(a.map(function (v, k) { return (v - z[k]) / (2 * e); })); }
    var r0 = fn(q), rp = fn(q.map(function (v, j) { return v + e2 * qd[j]; })), rm = fn(q.map(function (v, j) { return v - e2 * qd[j]; })), hh = r0.map(function (v, k) { return (rp[k] - 2 * v + rm[k]) / (e2 * e2); });
    for (i = 0; i < n; i++) { for (var j = 0; j < n; j++) { var sd = 0; for (var k = 0; k < d; k++) sd += J[i][k] * J[j][k]; A[i][j] += mm * sd; } var sh = 0; for (k = 0; k < d; k++) sh += J[i][k] * hh[k]; rhs[i] -= mm * sh; }
   });
  });
  return qd.concat(risolvi(A, rhs));
 };
}
function accCM(f, corpo, s, h) { h = h || 1e-4; var a = rk4(f, s, 0, h, 1), z = rk4(f, s, 0, -h, 1), n = s.length / 2, r0 = corpo.r(s.slice(0, n)), rp = corpo.r(a.slice(0, n)), rm = corpo.r(z.slice(0, n)); return [(rp[0] - 2 * r0[0] + rm[0]) / (h * h), (rp[1] - 2 * r0[1] + rm[1]) / (h * h)]; }
function controllaDomande(nome, tipi, gen, vero, n, tol) {
 var buone = true, info = '';
 tipi.forEach(function (tp) { for (var i = 0; i < (n || 100); i++) { var e = gen(tp), v = vero(e);
  var giusta = (N.fmt(e.atteso, 3) + ' ' + e.opz[e.ok].split(' ').slice(1).join(' ')).trim() === e.opz[e.ok];
  if (!(e.opz.length === 4 && giusta && vicino(e.atteso, v, tol || 1e-4) && e.opz.every(function (o, j) { return e.opz.indexOf(o) === j; }) && e.tool === tp)) { buone = false; info = tp + ': ' + e.testo + ' | ' + e.opz.join(' / ') + ' | atteso ' + e.atteso + ' vero ' + v; } } });
 t(nome, buone, info || undefined);
}

/* ---------- momenti d'inerzia: integrali sulle figure ---------- */
// I rispetto a un asse parallelo a quello del CM, spostato di d lungo x: punti di massa uguale sulla figura
function Inum(forma, M, D, d) {
 var s = 0, n = 0, i, j, k, x, y, z, m = 160;
 if (forma === 'asta') { for (i = 0; i < 20000; i++) { x = -D / 2 + (i + 0.5) * D / 20000; s += (x - d) * (x - d); n++; } }
 else if (forma === 'anello') { for (i = 0; i < 20000; i++) { var a = 2 * PI * (i + 0.5) / 20000; x = D * cos(a); y = D * sin(a); s += (x - d) * (x - d) + y * y; n++; } }
 else if (forma === 'disco' || forma === 'quadrato') { var mm = 600; for (i = 0; i < mm; i++) for (j = 0; j < mm; j++) { x = -D + (i + 0.5) * 2 * D / mm; y = -D + (j + 0.5) * 2 * D / mm; if (forma === 'disco' ? x * x + y * y > D * D : Math.abs(x) > D / 2 || Math.abs(y) > D / 2) continue; s += (x - d) * (x - d) + y * y; n++; } }
 else if (forma === 'sfera') { for (i = 0; i < m; i++) for (j = 0; j < m; j++) for (k = 0; k < m; k++) { x = -D + (i + 0.5) * 2 * D / m; y = -D + (j + 0.5) * 2 * D / m; z = -D + (k + 0.5) * 2 * D / m; if (x * x + y * y + z * z > D * D) continue; s += (x - d) * (x - d) + y * y; n++; } } // asse lungo z
 else { var nt = 400, np = 800; for (i = 0; i < nt; i++) { var th = PI * (i + 0.5) / nt, w = sin(th); for (j = 0; j < np; j++) { var ph = 2 * PI * (j + 0.5) / np; x = D * w * cos(ph); y = D * w * sin(ph); s += ((x - d) * (x - d) + y * y) * w; n += w; } } } // guscio, peso sin θ
 return M * s / n;
}
(function () {
 var bene = true, info = '';
 Object.keys(C.FORME).forEach(function (f) { [[2, 1, 0], [3, 0.5, 0.7]].forEach(function (c) { var R = C.inerzia({ forma: f, M: c[0], D: c[1], d: c[2], w: 4 }), I = Inum(f, c[0], c[1], c[2]);
  if (!vicino(R.I, I, 3e-3) || !vicino(R.K, 0.5 * I * 16, 3e-3)) { bene = false; info = f + ' ' + c + ': ' + R.I + ' vs ' + I; } }); });
 t('momenti d\'inerzia delle 6 forme (asse per il CM e asse spostato) = integrale numerico sulla figura', bene, info || undefined);
})();
controllaDomande('domande sui momenti d\'inerzia: risposta = integrale numerico', ['isteiner', 'iestremo', 'ienergia'], C.genInerzia, function (e) {
 var p = e.par, I = Inum(p.forma, p.M, p.D, p.d); return e.tipo === 'ienergia' ? 0.5 * I * p.w * p.w : I;
}, 12, 4e-3);

/* ---------- carrucola ---------- */
function simCarrucola(p, tt) { // q = angolo della carrucola (R = 0,1 m), m₂ scende di Rq; attrito dinamico su m₁ (tavolo) come forza generalizzata
 var R = 0.1, tav = p.modo === 'tavolo';
 var corpi = [{ m: p.m1, r: function (q) { return tav ? [-R * q[0], 0] : [-R, R * q[0]]; } }, { m: p.m2, r: function (q) { return [R, -R * q[0]]; } }];
 if (p.M) corpi.push({ m: p.M, r: function () { return [0, 0]; }, I: 0.5 * p.M * R * R, ang: function (q) { return q[0]; } });
 var f = lagrange(corpi, { Q: function (q, qd) { return [tav ? -p.mu * p.m1 * G * R * Math.sign(qd[0]) : 0]; } });
 var a = R * f(0, [0, 1e-9])[1], s = rk4(f, [0, 1e-12], 0, tt, 400);
 return { a: a, f: f, corpi: corpi, s: s, R: R };
}
(function () {
 var bene = true, info = '';
 [{ modo: 'atwood', m1: 2, m2: 3, M: 2, mu: 0, h: 1 }, { modo: 'atwood', m1: 5, m2: 1, M: 0.5, mu: 0, h: 1 }, { modo: 'tavolo', m1: 3, m2: 2, M: 4, mu: 0.3, h: 1 }, { modo: 'tavolo', m1: 1, m2: 4, M: 0, mu: 0.6, h: 2 }].forEach(function (p) {
  var R = C.carrucola(p), sim = simCarrucola(p, 0.5), d = sim.s, a1 = accCM(sim.f, sim.corpi[0], d), a2 = accCM(sim.f, sim.corpi[1], d);
  // m₂: T₂ − m₂g = m₂a_y; m₁ appesa: T₁ − m₁g = m₁a_y; m₁ sul tavolo (si muove verso la carrucola, |a| = |ẍ|): T₁ − attrito = m₁|ẍ|
  var T2 = p.m2 * (G + a2[1]), T1 = p.modo === 'tavolo' ? p.m1 * Math.abs(a1[0]) + p.mu * p.m1 * G : p.m1 * (G + a1[1]);
  if (!(vicino(R.a, sim.a, 1e-5) && vicino(R.T1, T1, 1e-4) && vicino(R.T2, T2, 1e-4) && vicino(R.v(0.5), sim.R * d[1], 1e-5))) { bene = false; info = JSON.stringify(p) + ' a ' + R.a + '/' + sim.a + ' T ' + R.T1 + ',' + R.T2 + ' / ' + T1 + ',' + T2; }
 });
 var fermo = C.carrucola({ modo: 'tavolo', m1: 10, m2: 1, M: 1, mu: 0.5, h: 1 });
 t('carrucola: accelerazione, tensioni e v(t) = equazioni di Lagrange simulate; con attrito troppo forte resta ferma', bene && fermo.ferma && fermo.a === 0 && vicino(fermo.T1, G, 1e-12), info || undefined);
})();
controllaDomande('domande sulla carrucola: risposta = simulazione', ['cacc', 'cdiff', 'cvel'], C.genCarrucola, function (e) {
 var p = e.par, sim = simCarrucola(p, 0);
 if (e.tipo === 'cacc') return sim.a;
 if (e.tipo === 'cdiff') { var a = sim.a, T2 = p.m2 * (G - a), T1 = p.modo === 'tavolo' ? p.m1 * a + p.mu * p.m1 * G : p.m1 * (G + a); return T2 - T1; }
 var r = rk4Fino(sim.f, [0, 1e-12], 1e-3, function (s) { return sim.R * s[0] >= p.h; }); return sim.R * r.y[1];
}, 40, 1e-4);

/* ---------- asta incernierata ---------- */
function astaSim(p) { var L = p.L, rod = { m: p.m, r: function (q) { return [L / 2 * cos(q[0]), -L / 2 * sin(q[0])]; }, I: p.m * L * L / 12, ang: function (q) { return -q[0]; } }; return { rod: rod, f: lagrange([rod]) }; }
(function () {
 var bene = true, info = '';
 [{ L: 1, m: 2, th0: 0 }, { L: 2.5, m: 0.5, th0: -60 }, { L: 0.4, m: 7, th0: 35 }].forEach(function (p) {
  var R = C.asta(p), sm = astaSim(p), s = [p.th0 * RAD, 0];
  if (!vicino(R.alfa0, sm.f(0, s)[1], 1e-5)) { bene = false; info = 'alfa0 ' + JSON.stringify(p); }
  [p.th0 + 10, 45, 90].forEach(function (th) { if (th <= p.th0) return; var r = rk4Fino(sm.f, s, 1e-3, function (y) { return y[0] >= th * RAD; }).y, a = accCM(sm.f, sm.rod, r), Rx = p.m * a[0], Ry = p.m * a[1] + p.m * G, Rf = R.reaz(th);
   if (!(vicino(R.w(th), r[1], 1e-5) && vicino(Rf[0], Rx, 1e-4) && vicino(Rf[1], Ry, 1e-4))) { bene = false; info = JSON.stringify(p) + ' θ ' + th + ': ' + R.w(th) + '/' + r[1] + ' R ' + Rf + ' / ' + Rx + ',' + Ry; } });
  var fondo = rk4Fino(sm.f, s, 1e-3, function (y) { return y[0] >= PI / 2; }).y; if (!vicino(R.vPunta, fondo[1] * p.L, 1e-5)) { bene = false; info = 'punta ' + JSON.stringify(p); }
 });
 t('asta: α, ω(θ), forza del perno e velocità dell\'estremo = Lagrange simulato (forza = m·a_cm − m·g)', bene, info || undefined);
})();
controllaDomande('domande sull\'asta: risposta = simulazione', ['aalfa', 'apunta', 'areaz'], C.genAsta, function (e) {
 var p = e.par, sm = astaSim(p), s = [p.th0 * RAD, 0];
 if (e.tipo === 'aalfa') return sm.f(0, s)[1];
 if (e.tipo === 'areaz') return p.m * accCM(sm.f, sm.rod, s)[1] + p.m * G;
 return rk4Fino(sm.f, s, 2e-3, function (y) { return y[0] >= PI / 2; }).y[1] * p.L;
}, 40, 1e-4);

/* ---------- scala ---------- */
function scalaSim(p) { var L = p.L, sc = { m: p.m, r: function (q) { return [L / 2 * cos(q[0]), L / 2 * sin(q[0])]; }, I: p.m * L * L / 12, ang: function (q) { return q[0]; } }; return { sc: sc, f: lagrange([sc]) }; }
(function () {
 var bene = true, info = '';
 [{ L: 3, m: 10, a0: 70 }, { L: 1.2, m: 4, a0: 89 }, { L: 5, m: 18, a0: 40 }].forEach(function (p) {
  var R = C.scala(p), sm = scalaSim(p), s = [p.a0 * RAD, 0];
  var st = rk4Fino(sm.f, s, 1e-3, function (y, tt) { return tt > 1e-2 && accCM(sm.f, sm.sc, y)[0] <= 0; }).y; // la reazione del muro m·ẍ_cm si annulla
  if (!vicino(R.aStacco, st[0] / RAD, 1e-4)) { bene = false; info = 'stacco ' + JSON.stringify(p) + ' ' + R.aStacco + ' vs ' + st[0] / RAD; }
  [0.9, 0.95].forEach(function (fr) { var a = p.a0 - (p.a0 - R.aStacco) * fr, r = rk4Fino(sm.f, s, 1e-3, function (y) { return y[0] <= a * RAD; }).y, ac = accCM(sm.f, sm.sc, r);
   var vx = -L2(p) * sin(r[0]) * r[1], vy = L2(p) * cos(r[0]) * r[1], piede = Math.abs(p.L * sin(r[0]) * r[1]), cima = Math.abs(p.L * cos(r[0]) * r[1]);
   if (!(vicino(R.vcm(a), Math.hypot(vx, vy), 1e-5) && vicino(R.vPiede(a), piede, 1e-5) && vicino(R.vCima(a), cima, 1e-5) && vicino(R.Nmuro(a), p.m * ac[0], 1e-4) && vicino(R.Npav(a), p.m * (ac[1] + G), 1e-4))) { bene = false; info = JSON.stringify(p) + ' α ' + a + ': ' + R.Nmuro(a) + '/' + p.m * ac[0] + ' ' + R.Npav(a) + '/' + p.m * (ac[1] + G); } });
 });
 t('scala: distacco, v_cm, piede, cima e reazioni di muro e pavimento = Lagrange simulato', bene, info || undefined);
})();
function L2(p) { return p.L / 2; }
controllaDomande('domande sulla scala: risposta = simulazione', ['sstacco', 'svcm', 'spiede'], C.genScala, function (e) {
 var p = e.par, sm = scalaSim(p), s = [p.a0 * RAD, 0];
 if (e.tipo === 'sstacco') return rk4Fino(sm.f, s, 2e-3, function (y, tt) { return tt > 1e-2 && accCM(sm.f, sm.sc, y)[0] <= 0; }).y[0] / RAD;
 var r = rk4Fino(sm.f, s, 2e-3, function (y) { return y[0] <= p.a * RAD; }).y;
 return e.tipo === 'svcm' ? p.L / 2 * Math.abs(r[1]) : Math.abs(p.L * sin(r[0]) * r[1]);
}, 30, 1e-4);

/* ---------- registrazione ---------- */
t('strumenti: 4 visibili e 12 nascosti, unità del blocco', A.tools.filter(function (x) { return !x.nascosto; }).length === 4 && A.tools.filter(function (x) { return x.nascosto; }).length === 12 && A.tools.every(function (x) { return /^c9-[1-6]$/.test(x.units[0]); }));
(function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/fisica/materia.js'); require('../materie/fisica/b7/dati.js');
 var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b7'; })[0], u = []; b.dispense.forEach(function (d) { d.unita.forEach(function (x) { u.push(x.id); }); });
 t('le unità dei laboratori esistono nel blocco e il blocco elenca AtlasFisB7', A.tools.every(function (x) { return u.indexOf(x.units[0]) >= 0; }) && b.atlante.indexOf('AtlasFisB7') >= 0); })();

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
