/* Test dei laboratori del Blocco 8 di Fisica (materie/fisica/b8/atlante.js).
 * Rotolamento: equazioni di Lagrange costruite numericamente dalle posizioni dei centri di massa e dagli angoli dei corpi
 * (con il vincolo di rotolamento scritto nelle coordinate e controllato sulla velocità del punto di contatto), integrate
 * con Runge-Kutta; momenti d'inerzia come integrali sulle figure; reazioni = m·a_cm − forze note. Strisciamento: forze
 * d'attrito integrate nel tempo. Ogni domanda generata deve avere la risposta giusta tra le opzioni e uguale al calcolo
 * indipendente. */
global.FisNum = require('../materie/fisica/core/num.js');
global.FisUI = require('../materie/fisica/core/ui.js');
var A = require('../materie/fisica/b8/atlante.js'), C = A._core, N = global.FisNum;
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
function simpson(f, a, c, n) { n = n || 2000; var h = (c - a) / n, s = f(a) + f(c); for (var i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200 && Math.abs(c - a) > 1e-12 * Math.max(1, Math.abs(a)); i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
// momenti d'inerzia per unità di massa e di R² come integrali sulle figure
var Kint = {
 anello: 1,
 cilindro: simpson(function (r) { return r * r * 2 * r; }, 0, 1, 400), // ∫r²·(2r dr) su un disco di raggio 1 e massa 1
 guscio: simpson(function (th) { return Math.pow(sin(th), 2) * sin(th) / 2; }, 0, PI, 400), // distanza dall'asse sin θ, peso sin θ/2
 sfera: simpson(function (z) { var a = 1 - z * z; return 0.5 * a * a * 0.75; }, -1, 1, 400) // dischi di raggio a: ½a²·(3/4)a² dz
};
t('momenti d\'inerzia dei quattro corpi = integrali sulle figure', Object.keys(C.CORPI).every(function (k) { return vicino(C.CORPI[k].k, Kint[k], 1e-6); }));
function vPunto(corpo, q, qd, p) { var e = 1e-6, qp = q.map(function (v, j) { return v + e * qd[j]; }), qm = q.map(function (v, j) { return v - e * qd[j]; });
 var rp = corpo.r(qp), rm = corpo.r(qm), w = (corpo.ang(qp) - corpo.ang(qm)) / (2 * e); return [(rp[0] - rm[0]) / (2 * e) - w * p[1], (rp[1] - rm[1]) / (2 * e) + w * p[0]]; }

/* ---------- piano inclinato (x in giù lungo il piano) ---------- */
function simPiano(p) { var R = p.R, t0 = p.th * RAD, k = Kint[p.corpo], I = k * p.m * R * R;
 var c = { m: p.m, I: I, r: function (q) { return [q[0] * cos(t0), -q[0] * sin(t0)]; }, ang: function (q) { return -q[0] / R; } }, f = lagrange([c]);
 var vc = vPunto(c, [0.3], [1.7], [-R * sin(t0), -R * cos(t0)]), vincolo = Math.hypot(vc[0], vc[1]) < 1e-6;
 var s0 = [0, 0], a = f(0, s0)[1], aa = accCM(f, c, rk4(f, s0, 0, 0.2, 50)), Fx = p.m * (aa[0] * cos(t0) - aa[1] * sin(t0)), Fpar = Fx, peso = p.m * G * sin(t0), fr = peso - Fpar; // forza totale lungo il piano = peso − attrito
 var Nn = p.m * G * cos(t0), rotola = fr <= p.mu * Nn + 1e-12;
 if (!rotola) { // striscia: forze integrate (traslazione e rotazione separate)
  var fd = p.mu * Nn, ode = function (_, y) { return [(peso - fd) / p.m, fd * R / I, y[0], y[1]]; }, r = rk4Fino(ode, [0, 0, 0, 0], 1e-3, function (y) { return y[2] >= p.L; });
  return { a: (peso - fd) / p.m, rotola: false, muMin: fr / Nn, v: r.y[0], vincolo: vincolo }; }
 var e = rk4Fino(f, s0, 1e-3, function (y) { return y[0] >= p.L; });
 return { a: a, rotola: true, muMin: fr / Nn, v: e.y[1], vincolo: vincolo };
}
(function () { var bene = true, info = '';
 [{ corpo: 'sfera', th: 30, mu: 0.5, m: 2, R: 0.2, L: 2 }, { corpo: 'anello', th: 50, mu: 0.4, m: 1, R: 0.1, L: 1 }, { corpo: 'cilindro', th: 60, mu: 0.2, m: 3, R: 0.3, L: 3 }, { corpo: 'guscio', th: 20, mu: 0.05, m: 0.5, R: 0.05, L: 0.7 }].forEach(function (p) {
  var R = C.piano(p), s = simPiano(p);
  if (!(s.vincolo && R.rotola === s.rotola && vicino(R.a, s.a, 1e-5) && vicino(R.muMin, s.muMin, 1e-4) && vicino(R.v, s.v, 1e-4))) { bene = false; info = JSON.stringify(p) + ' ' + [R.a, s.a, R.muMin, s.muMin, R.v, s.v, R.rotola, s.rotola]; } });
 t('piano inclinato: accelerazione, attrito minimo, strisciamento e velocità in fondo = simulazione', bene, info || undefined); })();
controllaDomande('domande sul piano inclinato: risposta = simulazione', ['pacc', 'pmu', 'pvel'], C.genPiano, function (e) { var s = simPiano(e.par); return e.tipo === 'pacc' ? s.a : e.tipo === 'pmu' ? s.muMin : s.v; }, 30, 2e-4);

/* ---------- biliardo ---------- */
function simBiliardo(p) { var I = Kint.sfera * p.m * p.R * p.R, v0 = p.J / p.m, w0 = p.J * (p.hq * p.R - p.R) / I; // impulso: J = mΔv, momento J·(h − R) = IΔω (ω > 0 in avanti)
 var sg = Math.sign(v0 - w0 * p.R); if (!sg) return { t: 0, vf: v0, x: 0 };
 var ode = function (_, y) { var fr = -sg * p.mu * p.m * G; return [fr / p.m, -fr * p.R / I, y[0]]; }, r = rk4Fino(ode, [v0, w0, 0], 1e-4, function (y) { return (y[0] - y[1] * p.R) * sg <= 0; });
 return { t: r.t, vf: r.y[0], x: r.y[2], wf: r.y[1] }; }
(function () { var bene = true, info = '';
 [{ m: 0.17, R: 0.028, J: 0.3, hq: 1.8, mu: 0.2 }, { m: 0.2, R: 0.03, J: 0.5, hq: 0.5, mu: 0.15 }, { m: 0.15, R: 0.026, J: 0.1, hq: 1, mu: 0.3 }, { m: 0.17, R: 0.028, J: 0.3, hq: 1.4, mu: 0.2 }].forEach(function (p) {
  var B = C.biliardo(p), s = simBiliardo(p);
  if (!(Math.abs(B.t - s.t) < 1e-6 && vicino(B.vf, s.vf, 1e-6) && Math.abs(B.x - s.x) < 1e-6 && vicino(B.v(10), s.vf, 1e-6))) { bene = false; info = JSON.stringify(p) + ' ' + [B.t, s.t, B.vf, s.vf, B.x, s.x]; } });
 t('biliardo: tempo e spazio di strisciamento, velocità finale = forze integrate (colpito a 7R/5 rotola subito)', bene, info || undefined); })();
controllaDomande('domande sul biliardo: risposta = simulazione', ['btempo', 'bvfin', 'bquota'], C.genBiliardo, function (e) { var p = e.par;
 if (e.tipo === 'btempo') return simBiliardo(p).t; if (e.tipo === 'bvfin') return simBiliardo(p).vf;
 return 1000 * p.R * bis(function (hq) { var I = Kint.sfera * p.m * p.R * p.R; return p.J / p.m - p.J * (hq - 1) * p.R * p.R / I; }, 1, 2); }, 40, 1e-4);

/* ---------- cuneo libero: q = [X cuneo, s lungo la faccia, in giù verso sinistra] ---------- */
function simCuneo(p) { var r = 0.1, t0 = p.al * RAD, k = Kint[p.corpo], e1 = [-cos(t0), -sin(t0)];
 var cu = { m: p.M, r: function (q) { return [q[0], 0]; }, I: 0, ang: function () { return 0; } }, co = { m: p.m, I: k * p.m * r * r, r: function (q) { return [q[0] + q[1] * e1[0], q[1] * e1[1]]; }, ang: function (q) { return q[1] / r; } };
 var nrm = [-sin(t0), cos(t0)], vc = vPunto(co, [0.2, 0.3], [0.5, 1.3], [-r * nrm[0], -r * nrm[1]]), vincolo = Math.hypot(vc[0] - 0.5, vc[1]) < 1e-6; // il contatto va come il cuneo
 var f = lagrange([cu, co]), d = f(0, [0, 0, 0, 0]), end = rk4Fino(f, [0, 0, 0, 0], 1e-3, function (y) { return -co.r(y.slice(0, 2))[1] >= p.h; });
 return { vincolo: vincolo, A: d[2], srel: d[3], V: end.y[2] }; }
(function () { var bene = true, info = '';
 [{ corpo: 'sfera', M: 3, m: 1, al: 35, h: 0.5 }, { corpo: 'anello', M: 1, m: 2, al: 60, h: 0.3 }, { corpo: 'cilindro', M: 8, m: 0.5, al: 15, h: 0.9 }, { corpo: 'guscio', M: 2, m: 2, al: 45, h: 0.2 }].forEach(function (p) {
  var R = C.cuneo(p), s = simCuneo(p);
  if (!(s.vincolo && vicino(R.A, s.A, 1e-5) && vicino(R.srel, s.srel, 1e-5) && vicino(R.V, s.V, 1e-4))) { bene = false; info = JSON.stringify(p) + ' ' + [R.A, s.A, R.srel, s.srel, R.V, s.V]; } });
 t('cuneo libero: accelerazioni del cuneo e del corpo, velocità del cuneo = Lagrange simulato', bene, info || undefined); })();
controllaDomande('domande sul cuneo: risposta = simulazione', ['kA', 'krel', 'kvel'], C.genCuneo, function (e) { var s = simCuneo(e.par); return e.tipo === 'kA' ? s.A : e.tipo === 'krel' ? s.srel : s.V; }, 30, 2e-4);

/* ---------- cupola: q = angolo del centro dalla verticale; distacco quando la forza radiale m·a_cm − m·g si annulla ---------- */
function simCupola(p) { var D = p.Rc + p.r, k = Kint[p.corpo];
 var co = { m: p.m, I: k * p.m * p.r * p.r, r: function (q) { return [D * sin(q[0]), D * cos(q[0])]; }, ang: function (q) { return -D * q[0] / p.r; } }, f = lagrange([co]);
 var vc = vPunto(co, [0.4], [1.1], [-p.r * sin(0.4), -p.r * cos(0.4)]), vincolo = Math.hypot(vc[0], vc[1]) < 1e-6;
 var Nf = function (y) { var a = accCM(f, co, y); return p.m * (a[0] * sin(y[0]) + (a[1] + G) * cos(y[0])); };
 var st = rk4Fino(f, [1e-7, 0], 1e-3, function (y) { return Nf(y) <= 0; });
 var Nth = function (th) { var r = rk4Fino(f, [1e-7, 0], 1e-3, function (y) { return y[0] >= th * RAD; }); return Nf(r.y); };
 return { vincolo: vincolo, thd: st.y[0] / RAD, vd: D * st.y[1], N: Nth }; }
(function () { var bene = true, info = '';
 [{ corpo: 'sfera', Rc: 1, r: 0.1, m: 1 }, { corpo: 'anello', Rc: 2, r: 0.3, m: 3 }, { corpo: 'cilindro', Rc: 0.5, r: 0.05, m: 0.5 }, { corpo: 'guscio', Rc: 1.5, r: 0.2, m: 2 }].forEach(function (p) {
  var R = C.cupola(p), s = simCupola(p), n30 = s.N(30);
  if (!(s.vincolo && vicino(R.thd, s.thd, 1e-4) && vicino(R.vd, s.vd, 1e-4) && vicino(R.N(30), n30, 1e-4))) { bene = false; info = JSON.stringify(p) + ' ' + [R.thd, s.thd, R.vd, s.vd, R.N(30), n30]; } });
 t('cupola: angolo e velocità di distacco, forza normale = Lagrange simulato (sfera: cos θ = 10/17)', bene && vicino(C.cupola({ corpo: 'sfera', Rc: 1, r: 0.1, m: 1 }).cd, 10 / 17, 1e-12), info || undefined); })();
controllaDomande('domande sulla cupola: risposta = simulazione', ['dang', 'dvel', 'dnorm'], C.genCupola, function (e) { var s = simCupola(e.par); return e.tipo === 'dang' ? s.thd : e.tipo === 'dvel' ? s.vd : s.N(e.par.th); }, 20, 2e-4);

/* ---------- registrazione ---------- */
t('strumenti: 4 visibili e 12 nascosti, unità del blocco', A.tools.filter(function (x) { return !x.nascosto; }).length === 4 && A.tools.filter(function (x) { return x.nascosto; }).length === 12 && A.tools.every(function (x) { return /^c9-(7|8|9|10|11)$/.test(x.units[0]); }));
(function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/fisica/materia.js'); require('../materie/fisica/b8/dati.js');
 var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b8'; })[0], u = []; b.dispense.forEach(function (d) { d.unita.forEach(function (x) { u.push(x.id); }); });
 t('le unità dei laboratori esistono nel blocco e il blocco elenca AtlasFisB8', A.tools.every(function (x) { return u.indexOf(x.units[0]) >= 0; }) && b.atlante.indexOf('AtlasFisB8') >= 0); })();

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
