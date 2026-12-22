/* Test del simulatore del 1° compitino di Fisica (materie/fisica/b9/simulatore.js).
 * Ogni famiglia di esercizi è ricontrollata con un calcolo indipendente dalle formule chiuse del simulatore:
 * equazioni del moto integrate con Runge-Kutta (frenata, guida con attrito, astronave come corpo di massa variabile
 * con la forza della polvere, giro verticale con la tensione da m·a), Lagrange numerico per carrucola e cuneo, urti risolti
 * con conservazione di quantità di moto ed energia (sistema di secondo grado), forze d'attrito integrate per il biliardo,
 * ricerca numerica dell'istante d'urto. I compitini veri usano le domande dei blocchi 1–8: devono esistere tutte. */
global.FisNum = require('../materie/fisica/core/num.js');
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/fisica/materia.js');
['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9'].forEach(function (x) { require('../materie/fisica/' + x + '/dati.js'); });
var A = require('../materie/fisica/b9/simulatore.js'), C = A._core, N = global.FisNum;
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
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200 && Math.abs(c - a) > 1e-13 * Math.max(1, Math.abs(a)); i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
var semi = 4242; function rr() { semi = (semi * 1103515245 + 12345) % 2147483648; return semi / 2147483648; }
// controlla ogni domanda di n esercizi generati della famiglia contro vero(e) → array di valori nello stesso ordine delle parti
function famiglia(fam, n, vero, tol) {
 var bene = true, info = '';
 for (var i = 0; i < n; i++) { var e = C.genera(fam, 1 + Math.floor(rr() * 2e9)), v = vero(e.par, e);
  e.parti.forEach(function (pt, j) { if (!(isFinite(pt.val) && vicino(pt.val, v[j], tol || 1e-4) && pt.atteso === N.fmt(pt.val, 3) + (pt.unita ? ' ' + pt.unita : ''))) { bene = false; info = fam + ' ' + JSON.stringify(e.par) + ' (' + pt.k + ') ' + pt.val + ' vs ' + v[j]; } });
  if (!(e.testo && e.passi.length >= 2 && e.parti.length === v.length)) { bene = false; info = fam + ': struttura'; } }
 t('famiglia ' + fam + ': ' + n + ' esercizi, ogni risposta = calcolo indipendente', bene, info || undefined);
}

/* urto in 3D: minimo di |r₁ − r₂| cercato sul tempo, velocità per differenze finite */
famiglia('urto3d', 40, function (P, e) {
 var R = C.urto3dDa(P), r1 = function (tt) { return [P.p1 * tt, P.q1 * tt * tt, P.s1 * tt]; }, r2 = function (tt) { return [R.X0 + P.p2 * tt * tt, R.Y0 + P.q2 * tt, P.s2 * tt * tt]; };
 var d = function (tt) { var a = r1(tt), b = r2(tt); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }, best = 0.01, db = d(0.01);
 for (var tt = 0.01; tt <= 10; tt += 0.001) { var x = d(tt); if (x < db) { db = x; best = tt; } }
 var Tc = db < 0.05 ? best : NaN, hh = 1e-5, v = function (f) { var a = f(Tc + hh), b = f(Tc - hh); return a.map(function (z, k) { return (z - b[k]) / (2 * hh); }); }, v1 = v(r1), v2 = v(r2);
 Tc = Math.round(Tc * 1000) / 1000; var p = r1(Tc);
 // nessun altro istante d'urto in (0, 10) s
 var altri = 0; for (tt = 0.01; tt <= 10; tt += 0.01) if (Math.abs(tt - Tc) > 0.05 && d(tt) < 1e-6) altri++;
 if (altri) return [NaN];
 return [Tc, Math.hypot.apply(null, p), Math.hypot.apply(null, v1), Math.acos((v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (Math.hypot.apply(null, v1) * Math.hypot.apply(null, v2))) / RAD];
}, 2e-4);
/* frenata: λ dal dato D per bisezione sull'integrazione del moto */
famiglia('frenata', 25, function (P) {
 var corsa = function (lam) { var r = rk4Fino(function (_, y) { return [-lam * P.V0 - lam * y[0], y[0]]; }, [P.V0, 0], 1e-3 / lam, function (y) { return y[0] <= 0; }, 1e5); return r; };
 var lam = bis(function (l) { return corsa(l).y[1] - P.D; }, 1e-4, 10), r = corsa(lam); return [r.t, 2 * lam * P.V0];
});
/* guida: moto sulla semicirconferenza integrato nel tempo (angolo φ, attrito = μ·N con N = mv²/R) */
famiglia('guida', 25, function (P) { var r = rk4Fino(function (_, y) { return [-P.mu * y[0] * y[0] / P.R, y[0] / P.R]; }, [P.V0, 0], 1e-4, function (y) { return y[1] >= PI; }); return [r.y[0], r.t]; });
/* carrelli: ogni urto risolto con quantità di moto ed energia (seconda soluzione del sistema), lancio con la velocità relativa */
function elastico(m1, u1, m2, u2) { // conservazione di p e K: le due soluzioni sono la banale e quella dell'urto
 var p = m1 * u1 + m2 * u2, K = m1 * u1 * u1 + m2 * u2 * u2; // v2 = (p − m1 v1)/m2 ⇒ a v1² + b v1 + c = 0
 var a = m1 + m1 * m1 / m2, b = -2 * p * m1 / m2, c = p * p / m2 - K, D = S(b * b - 4 * a * c), s = [(-b + D) / (2 * a), (-b - D) / (2 * a)], v1 = Math.abs(s[0] - u1) > Math.abs(s[1] - u1) ? s[0] : s[1];
 return [v1, (p - m1 * v1) / m2]; }
famiglia('carrelli', 30, function (P) {
 var x = (P.M + P.m) * P.V0, V1 = (x - P.m * P.VP) / (P.M + P.m), u = V1 + P.VP, el = elastico(P.m, u, P.M, P.V0);
 if (!(el[0] < V1)) return [NaN]; // la palla deve tornare dal carrello 1
 return [V1, el[1], (P.M * V1 + P.m * el[0]) / (P.M + P.m)];
});
/* giro verticale: moto integrato (θ dalla verticale in alto), tensione da m·a radiale, massimo della componente orizzontale */
famiglia('giro', 15, function (P) {
 var L = P.L, f = function (_, y) { return [y[1], G / L * sin(y[0])]; }, s, best = 0, thb = 0, Tb = 0;
 s = [0, S(G * L) / L]; var hh = 2e-4 * S(L / G);
 for (var i = 0; s[0] < 2 * PI && i < 1e6; i++) { var th = s[0], w = s[1], T = P.m * w * w * L - P.m * G * cos(th), Fh = Math.abs(T * sin(th)); if (Fh > best) { best = Fh; thb = th; } if (Math.abs(th - PI) < w * hh) Tb = T; s = rk4(f, s, 0, hh, 1); }
 thb = thb > PI ? 2 * PI - thb : thb; // i due massimi sono simmetrici (120° e 240°): si prende quello tra 0° e 180°
 return [best, thb / RAD, Tb];
}, 2e-3);
/* astronave: massa M + ρAx, forza della polvere −ρAv² (la polvere va da 0 a v), integrata */
famiglia('nube', 25, function (P) { var r = rk4(function (_, y) { var mm = P.M + P.rho * P.A * y[1]; return [-P.rho * P.A * y[0] * y[0] / mm, y[0]]; }, [P.V0, 0], 0, P.t, 20000); return [r[0], r[1]]; });
/* carrucola: Lagrange numerico (disco con I = MR²/2, massa appesa) con forza generalizzata −k·v */
famiglia('carrucola', 25, function (P) {
 var R = 0.1, corpi = [{ m: P.m, r: function (q) { return [R, -R * q[0]]; } }, { m: P.M, r: function () { return [0, 0]; }, I: 0.5 * P.M * R * R, ang: function (q) { return -q[0]; } }];
 var f = lagrange(corpi, { Q: function (q, qd) { return [-P.k * R * qd[0] * R]; } }), a0 = R * f(0, [0, 0])[1], s = rk4(f, [0, 0], 0, P.t, 4000), vt = bis(function (v) { return f(0, [0, v / R])[1]; }, 0, 1e4);
 return [a0, vt, R * s[1], R * s[0]];
});
/* cuneo: Lagrange numerico (cuneo X, sfera lungo la faccia), attrito = m·(accelerazione lungo la faccia) − componente delle forze note */
famiglia('cuneo', 25, function (P) {
 var Rs = 0.1, al = P.al * RAD, e1 = [-cos(al), -sin(al)], cu = { m: P.M, r: function (q) { return [q[0], 0]; } }, sf = { m: P.m, I: 0.4 * P.m * Rs * Rs, r: function (q) { return [q[0] + q[1] * e1[0], q[1] * e1[1]]; }, ang: function (q) { return q[1] / Rs; } };
 var f = lagrange([cu, sf]), d = f(0, [0, 0, 0, 0]), aS = accCM(f, sf, [0, 0, 0, 0]), nrm = [-sin(al), cos(al)], tg = [-e1[0], -e1[1]];
 // forza totale sulla sfera = m·a; lungo la faccia (verso l'alto) togliendo il peso resta l'attrito
 var fr = P.m * ((aS[0]) * tg[0] + (aS[1] + G) * tg[1]);
 return [Math.abs(d[2]), d[3], Math.abs(fr)];
});
/* biliardo: forze d'attrito integrate fino a quando il punto di contatto si ferma */
famiglia('biliardo', 30, function (P) {
 var I = 0.4 * P.m * P.R * P.R, v0 = P.J / P.m, w0 = P.J * (P.hq * P.R - P.R) / I, sg = Math.sign(v0 - w0 * P.R);
 var r = rk4Fino(function (_, y) { var fr = -sg * P.mu * P.m * G; return [fr / P.m, -fr * P.R / I, y[0]]; }, [v0, w0, 0], 1e-5, function (y) { return (y[0] - y[1] * P.R) * sg <= 0; });
 return [r.t, r.y[0], r.y[2]];
});

/* ---------- composizione e correzione ---------- */
(function () { var bene = true, info = '';
 for (var c = 1; c <= 60; c++) { var a = C.componi(String(c)), b = C.componi(String(c));
  if (!(a.esercizi.length === 3 && a.esercizi.every(function (e, i) { return C.FAM.filter(function (f) { return f.id === e.fam; })[0].slot === i; }) && JSON.stringify(a.esercizi.map(function (e) { return e.parti.map(function (p) { return p.val; }); })) === JSON.stringify(b.esercizi.map(function (e) { return e.parti.map(function (p) { return p.val; }); })))) { bene = false; info = 'codice ' + c; } }
 var fams = {}; for (c = 1; c <= 300; c++) C.componi(String(c)).esercizi.forEach(function (e) { fams[e.fam] = 1; });
 t('compitino nuovo: un esercizio per gruppo, stesso codice = stesso compitino, tutte e 9 le famiglie escono', bene && Object.keys(fams).length === 9, info || Object.keys(fams).join());
})();
(function () { var CP = C.componi('77'), giuste = {}, mezze = {};
 CP.esercizi.forEach(function (e, i) { e.parti.forEach(function (pt, j) { giuste[i + '-' + pt.k] = pt.val.toPrecision(4).replace('.', ','); mezze[i + '-' + pt.k] = j === 0 ? String(pt.val * 1.005).replace('.', ',') : (j === 1 ? String(pt.val * 1.05) : ''); }); });
 var c1 = C.correggi(CP, giuste), c2 = C.correggi(CP, mezze), att = CP.esercizi.reduce(function (a, e, i) { return a + C.PUNTI[i] * 1 / e.parti.length; }, 0);
 t('correzione: risposte giuste (4 cifre, con la virgola) = 30/30; prima domanda giusta all\'0,5%, seconda sbagliata del 5%, le altre in bianco', C.totale(c1) === 30 && vicino(C.totale(c2), Math.round(att * 10) / 10, 1e-9) && c2[0].esiti[1].ok === false && c2[0].esiti[0].ok === true, C.totale(c2) + ' vs ' + att);
 t('lettura dei numeri: "1,2e3", "1.2·10^3", "−4,5" e "abc"', C.verifica({ val: 1200 }, '1,2e3').ok && C.verifica({ val: 1200 }, '1.2·10^3').ok && C.verifica({ val: -4.5 }, '−4,5').ok && C.verifica({ val: 1 }, 'abc').formato === true);
})();
(function () { var bene = true, info = '';
 Object.keys(C.VERI).forEach(function (k) { var CP = C.componi(k); if (!(CP.vero && CP.esercizi.length === 3 && CP.punti.reduce(function (a, b) { return a + b; }, 0) === 30)) { bene = false; info = k; }
  CP.esercizi.forEach(function (e) { e.qs.forEach(function (q, j) { if (!q || q.a === null || q.o.length !== 4) { bene = false; info = k + ' ' + e.ids[j]; } }); });
  var r = {}; CP.esercizi.forEach(function (e, i) { e.qs.forEach(function (q, j) { r[i + '-' + j] = q.a; }); }); if (C.totale(C.correggi(CP, r)) !== 30) { bene = false; info = k + ' totale'; } });
 t('compitini veri 2022/23, 2024/25, 2025/26: tutte le domande esistono nei blocchi, con risposta; tutte giuste = 30', bene, info || undefined);
})();
t('strumenti: simulazione + 9 allenamenti, unità sim-1…sim-9 del blocco', A.tools.length === 10 && (function () { var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b9'; })[0], u = b.dispense[0].unita.map(function (x) { return x.id; });
 return A.tools.slice(1).every(function (x, i) { return x.units[0] === 'sim-' + (i + 1) && u.indexOf(x.units[0]) >= 0; }) && b.atlante.indexOf('AtlasFisB9') >= 0 && SITO.controlla().length === 0; })());

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
