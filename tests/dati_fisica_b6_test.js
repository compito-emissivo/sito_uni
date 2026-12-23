/* Test dei dati del Blocco 6 di Fisica (materie/fisica/b6/dati.js).
 * Ogni risposta è ricontrollata qui con calcoli indipendenti dalle formule usate nelle spiegazioni:
 * - gli urti sono simulati come contatti con molle molto rigide (in 1D e tra dischi in 2D): elastici per costruzione, senza usare
 *   le formule delle velocità finali;
 * - i corpi su vincoli mobili (slitte, carrelli, conche, pendoli appesi a carrelli) sono integrati con le equazioni di Lagrange
 *   costruite numericamente dalle posizioni dei corpi (matrice di massa e termini centripeti per differenze finite), con la parete
 *   come vincolo unilaterale;
 * - urti contro piani o superfici libere: impulso lungo la normale trovato per bisezione dalla conservazione dell'energia;
 * - massimi, soglie e zeri cercati per bisezione o su griglia fitta.
 * Per le risposte simboliche ogni opzione è tradotta in una funzione e valutata su dati a caso: solo la giusta deve coincidere. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/fisica/materia.js');
['b1', 'b2', 'b3', 'b4', 'b5', 'b6'].forEach(function (x) { require('../materie/fisica/' + x + '/dati.js'); });
var ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180, S = Math.sqrt;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b6'; })[0], Qz = b.quesiti;
function giusta(id) { var q = Qz[id]; return q.a === null ? null : q.o[q.a].slice(3); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rel(x, y, r) { return Math.abs(x - y) <= r * Math.abs(y); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function rk4Fino(f, y, h, stop, tmax) { var tt = 0; while (tt < (tmax || 1e4)) { var y2 = rk4(f, y, tt, tt + h, 1); if (stop(y2, tt + h, y)) { var a = 0, c = h; for (var k = 0; k < 60; k++) { var m = (a + c) / 2; if (stop(rk4(f, y, tt, tt + m, 1), tt + m, y)) c = m; else a = m; } return { y: rk4(f, y, tt, tt + c, 1), t: tt + c }; } y = y2; tt += h; } return null; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200 && Math.abs(c - a) > 1e-12 * Math.max(1, Math.abs(a)); i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
function argmax(f, a, c, n) { n = n || 20000; var best = a, fb = f(a); for (var i = 1; i <= n; i++) { var x = a + (c - a) * i / n, fx = f(x); if (fx > fb) { fb = fx; best = x; } } var h = (c - a) / n, lo = Math.max(a, best - h), hi = Math.min(c, best + h); for (var k = 0; k < 80; k++) { var m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (f(m1) > f(m2)) hi = m2; else lo = m1; } return (lo + hi) / 2; }
function simpson(f, a, c, n) { n = n || 2000; var h = (c - a) / n, s = f(a) + f(c); for (var i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
var semi = 6262; function rnd(a, c) { semi = (semi * 1103515245 + 12345) % 2147483648; return a + (c - a) * semi / 2147483648; }
function uguali(a, v, tol) { if (Array.isArray(v)) return Array.isArray(a) && a.length === v.length && a.every(function (x, i) { return isFinite(x) && vicino(x, v[i], tol); }); return isFinite(a) && vicino(a, v, tol); }
function formule(id, ops, gen, vero, tol, n) {
 var ps = []; for (var i = 0; i < (n || 12); i++) ps.push(gen());
 var testi = Qz[id].o.map(function (o) { return o.slice(3); });
 var mancanti = testi.filter(function (x) { return !ops[x]; });
 if (mancanti.length) { t(id + ': ogni opzione ha la sua formula', false, mancanti.join(' | ')); return; }
 var vv = ps.map(vero);
 var buone = testi.filter(function (x) { return ps.every(function (p, i) { return uguali(ops[x](p), vv[i], tol || 1e-4); }); });
 t(id + ': solo la giusta coincide con il calcolo indipendente', buone.length === 1 && buone[0] === giusta(id), buone.join(' | ') || 'nessuna');
}

/* ---------- strumenti di simulazione ---------- */
// urto in 1D come contatto con una molla rigida tra i due corpi: restituisce le velocità quando si sono separati
function urto1D(m1, m2, v1, v2) {
 var vr = Math.abs(v1 - v2) || 1, mu = m1 * m2 / (m1 + m2), k = mu * vr * vr / 1e-6; // compressione massima 1e-3
 var w = S(k / mu), dur = PI / w, h = dur / 400;
 var y = [0, v1, 1e-9, v2]; // x1, v1, x2, v2: contatto quando x1 > x2 (m1 a sinistra, si avvicinano)
 var f = function (_, s) { var c = s[0] - s[2], F = c > 0 ? k * c : 0; return [s[1], -F / m1, s[3], F / m2]; };
 var tt = 0, entrato = false;
 while (tt < 10 * dur) { y = rk4(f, y, 0, h, 1); tt += h; if (y[0] > y[2]) entrato = true; if (entrato && y[0] <= y[2]) break; }
 return [y[1], y[3]];
}
// dischi in 2D (raggio r) con contatti a molla; ps = [[x, y, vx, vy], ...], ms = masse; integra per un tempo T
function dischi(ms, ps, r, T, k, n) {
 var N = ms.length, y = []; ps.forEach(function (p) { y.push(p[0], p[1], p[2], p[3]); });
 var f = function (_, s) { var d = new Array(4 * N).fill(0); for (var i = 0; i < N; i++) { d[4 * i] = s[4 * i + 2]; d[4 * i + 1] = s[4 * i + 3]; }
  for (i = 0; i < N; i++) for (var j = i + 1; j < N; j++) { var dx = s[4 * j] - s[4 * i], dy = s[4 * j + 1] - s[4 * i + 1], dd = S(dx * dx + dy * dy), c = 2 * r - dd; if (c > 0) { var F = k * c, ux = dx / dd, uy = dy / dd; d[4 * i + 2] -= F * ux / ms[i]; d[4 * i + 3] -= F * uy / ms[i]; d[4 * j + 2] += F * ux / ms[j]; d[4 * j + 3] += F * uy / ms[j]; } }
  return d; };
 y = rk4(f, y, 0, T, n); var out = []; for (var i = 0; i < N; i++) out.push(y.slice(4 * i, 4 * i + 4)); return out;
}
// equazioni di Lagrange costruite numericamente: corpi = [{m, r(q) -> [x, y]}], U(q) energia potenziale extra (la gravità è
// aggiunta da sola); muro = indice di una coordinata che non può scendere sotto 0 (parete unilaterale)
function risolvi(A, bb) { var n = bb.length, M = A.map(function (r, i) { return r.concat([bb[i]]); });
 for (var c = 0; c < n; c++) { var p = c; for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; var tmp = M[c]; M[c] = M[p]; M[p] = tmp;
  for (r = 0; r < n; r++) if (r !== c) { var fct = M[r][c] / M[c][c]; for (var j = c; j <= n; j++) M[r][j] -= fct * M[c][j]; } }
 return M.map(function (r, i) { return r[n] / r[i]; }); }
function lagrange(corpi, Uextra, muro) {
 return function (_, s) {
  var n = s.length / 2, q = s.slice(0, n), qd = s.slice(n), e = 1e-6, e2 = 1e-4;
  var U = function (qq) { var u = Uextra ? Uextra(qq) : 0; corpi.forEach(function (c) { u += c.m * G * c.r(qq)[1]; }); return u; };
  var A = [], rhs = []; for (var i = 0; i < n; i++) { A.push(new Array(n).fill(0)); var qp = q.slice(), qm = q.slice(); qp[i] += e; qm[i] -= e; rhs.push(-(U(qp) - U(qm)) / (2 * e)); }
  corpi.forEach(function (c) {
   var J = []; for (var i = 0; i < n; i++) { var qp = q.slice(), qm = q.slice(); qp[i] += e; qm[i] -= e; var a = c.r(qp), d = c.r(qm); J.push([(a[0] - d[0]) / (2 * e), (a[1] - d[1]) / (2 * e)]); }
   var qp2 = q.map(function (v, j) { return v + e2 * qd[j]; }), qm2 = q.map(function (v, j) { return v - e2 * qd[j]; }), r0 = c.r(q), rp = c.r(qp2), rm = c.r(qm2);
   var hh = [(rp[0] - 2 * r0[0] + rm[0]) / (e2 * e2), (rp[1] - 2 * r0[1] + rm[1]) / (e2 * e2)];
   for (i = 0; i < n; i++) { for (var j = 0; j < n; j++) A[i][j] += c.m * (J[i][0] * J[j][0] + J[i][1] * J[j][1]); rhs[i] -= c.m * (J[i][0] * hh[0] + J[i][1] * hh[1]); }
  });
  var acc = risolvi(A, rhs);
  if (muro !== undefined && q[muro] <= 1e-12 && qd[muro] <= 1e-12 && acc[muro] < 0) { // appoggiato alla parete e spinto contro
   var idx = []; for (i = 0; i < n; i++) if (i !== muro) idx.push(i);
   var r2 = risolvi(idx.map(function (i) { return idx.map(function (j) { return A[i][j]; }); }), idx.map(function (i) { return rhs[i]; }));
   acc = new Array(n).fill(0); idx.forEach(function (i, k) { acc[i] = r2[k]; });
  }
  return qd.concat(acc);
 };
}

/* ---------- struttura ---------- */
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b6-(RA\d+|Q\d+|S8\.\d+[a-e]?|D\d+)|ex-[AC]\d-\d{4}-\d[a-e]?)$/.test(v.id); }));
t('nessuna risposta incerta, ogni quesito con spiegazione', Object.keys(Qz).every(function (id) { return Qz[id].a !== null && typeof Qz[id].f === 'string' && Qz[id].f.length > 20; }));
t('ogni unità ha almeno un recupero attivo', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }); }));
t('opzioni tutte diverse, 4 per quesito', Object.keys(Qz).every(function (id) { var o = Qz[id].o.map(function (x) { return x.slice(3); }); return o.length === 4 && o.every(function (x, i) { return o.indexOf(x) === i; }); }));
var pos = [0, 0, 0, 0]; Object.keys(Qz).forEach(function (id) { pos[Qz[id].a]++; });
t('risposte giuste distribuite tra a, b, c, d', pos.every(function (n) { return n >= 10; }), pos.join(','));
t('12 recuperi attivi, 16 domande brevi, 28 voci della scheda, 9 compiti, 5 domande aperte', ['ra', 'q', 'p', 'ex', 'd'].map(function (k) { return b.voci.filter(function (v) { return v.typ === k; }).length; }).join() === '12,16,28,9,5');
var altri = []; SITO.byMateria.fisica.blocchi.forEach(function (x) { if (x.id !== 'b6') x.voci.forEach(function (v) { altri.push(v.id); }); });
t('nessun id in comune con gli altri blocchi', b.voci.every(function (v) { return altri.indexOf(v.id) < 0; }));
t('la scheda copre gli es. 1–23 tranne il 16 (già nel Blocco 5)', (function () { for (var k = 1; k <= 23; k++) { var c = b.voci.some(function (v) { return new RegExp('^b6-S8\\.' + k + '[a-e]?$').test(v.id); }); if (c !== (k !== 16)) return false; } return altri.indexOf('ex-A6-1617-1') >= 0; })());
t('esami del cap. 8 già nel Blocco 5 non ripetuti', ['ex-A1-1011-1', 'ex-A2-1415-1', 'ex-A7-1617-1', 'ex-A6-1617-1'].every(function (id) { return !b.voci.some(function (v) { return v.id === id; }); }));
t('gli esercizi della scheda usciti ai compiti lo dicono', ['1a', '3a', '4', '6', '7a', '8', '11', '12', '13', '14', '15', '17', '18', '19', '20', '21', '22a', '23'].every(function (k) { return /uscito anche all'appello de(l |ll')\d\d\/\d\d\/\d{4}/.test(Qz['b6-S8.' + k].f); }));

/* ---------- controlli degli strumenti di simulazione ---------- */
(function () { var r = urto1D(2, 3, 5, -1); t('urto a molla 1D: conserva P e K', vicino(2 * r[0] + 3 * r[1], 7, 1e-8) && vicino(r[0] * r[0] + 1.5 * r[1] * r[1], 25 + 1.5, 1e-7), r.join()); })();
(function () { // pendolo semplice con le equazioni di Lagrange numeriche: periodo per piccole oscillazioni 2π√(L/g)
 var f = lagrange([{ m: 1, r: function (q) { return [Math.sin(q[0]), -Math.cos(q[0])]; } }]);
 var tt = rk4Fino(f, [0.01, 0], 1e-3, function (s, x) { return x > 0.5 && s[1] >= 0; }).t; // mezzo periodo
 t('Lagrange numerico: pendolo di 1 m, mezzo periodo π√(L/g)', vicino(tt, PI * S(1 / G), 1e-4), tt);
})();

/* ---------- domande brevi ---------- */
t('Q1: CM di 2 kg in 0 e 3 kg in 5 m: 3 m', vicino((2 * 0 + 3 * 5) / 5, 3) && giusta('b6-Q1') === 'x = 3 m');
(function () { // zattera: cammino a velocità relativa variabile, velocità della zattera da P = 0 passo per passo
 var m = 80, M = 320, xr = 0, xp = 0, n = 100000, dt = 1 / n;
 for (var i = 0; i < n; i++) { var vrel = 5 * PI / 2 * Math.sin(PI * (i + 0.5) * dt); var V = bis(function (V) { return m * (V + vrel) + M * V; }, -100, 100); xr += V * dt; xp += (V + vrel) * dt; }
 t('Q2: zattera simulata: si sposta di 1 m indietro (persona 5 m rispetto alla zattera)', vicino(xp - xr, 5, 1e-6) && vicino(xr, -1, 1e-6) && giusta('b6-Q2') === '1 m, in verso opposto alla persona', xr);
})();
(function () { // esplosione nel punto più alto: v0 a 45° con gittata 100 m; i due pezzi simulati fino a terra
 var v0 = S(100 * G), vx = v0 / S(2), vy = v0 / S(2), f = function (_, s) { return [s[2], s[3], 0, -G]; };
 var ap = rk4Fino(f, [0, 0, vx, vy], 1e-3, function (s) { return s[3] <= 0; }).y;
 var p2 = rk4Fino(f, [ap[0], ap[1], 2 * vx, 0], 1e-3, function (s) { return s[1] <= 0; }).y;
 t('Q3: secondo pezzo simulato: cade a 150 m', vicino(p2[0], 150, 1e-5) && giusta('b6-Q3') === 'a 150 m dal punto di sparo', p2[0]);
})();
t('Q4: Δp = 0,2·(8 − (−10)) = 3,6 N·s', vicino(0.2 * 8 - 0.2 * -10, 3.6) && giusta('b6-Q4') === '3,6 N·s');
t('Q5: rinculo da P = 0: 1 m/s', vicino(bis(function (V) { return 4 * V + 0.01 * 400; }, -10, 10), -1, 1e-9) && giusta('b6-Q5') === '1 m/s');
(function () { // razzo: espulsione a pacchetti piccoli di massa, ognuno a u rispetto al razzo, P conservata a ogni passo
 var M = 1, u = 2000, v = 0, dm = 1e-6; while (M > 0.25 + 1e-12) { var v2 = (M * v - dm * (v - u)) / (M - dm); v = v2; M -= dm; }
 t('Q6: razzo a pacchetti: 2,77 km/s fino a un quarto della massa', vicino(v, 2772.6, 1e-3) && giusta('b6-Q6') === '2,77 km/s', v);
})();
t('Q7: spinta = u·dM/dt = 25 kN', 2500 * 10 === 25000 && giusta('b6-Q7') === '25 kN');
t('Q8: K prima 36 J, dopo (P/3)²·3/2: si perdono 12 J', vicino(0.5 * 2 * 36 - 0.5 * 3 * Math.pow(12 / 3, 2), 12) && giusta('b6-Q8') === '12 J');
(function () { var r = urto1D(1, 2, 6, 0); t('Q9: urto a molla 1 kg a 6 m/s su 2 kg fermo: −2 e 4 m/s', vicino(r[0], -2, 1e-6) && vicino(r[1], 4, 1e-6) && giusta('b6-Q9') === '−2 m/s e +4 m/s', r.join()); })();
(function () { var r = urto1D(1, 1, 5, -3); t('Q10: urto a molla tra masse uguali: si scambiano le velocità', vicino(r[0], -3, 1e-6) && vicino(r[1], 5, 1e-6) && giusta('b6-Q10') === '−3 m/s e 5 m/s: si scambiano le velocità', r.join()); })();
(function () { // caduta e risalita simulate: velocità prima e dopo il rimbalzo
 var giu = rk4Fino(function (_, s) { return [s[1], -G]; }, [1, 0], 1e-4, function (s) { return s[0] <= 0; }).y[1];
 var su = bis(function (v) { return rk4Fino(function (_, s) { return [s[1], -G]; }, [0, v], 1e-4, function (s) { return s[1] <= 0; }).y[0] - 0.64; }, 0.1, 10);
 t('Q11: e = v dopo / v prima = 0,8', vicino(su / Math.abs(giu), 0.8, 1e-5) && giusta('b6-Q11') === '0,8', su / Math.abs(giu));
})();
(function () { // pendolo balistico: risalita simulata come pendolo (fili di 1 m), urto da P
 function sale(V) { var r = rk4Fino(function (_, s) { return [s[1], -G * Math.sin(s[0])]; }, [0, V], 1e-4, function (s) { return s[1] <= 0; }); return 1 - Math.cos(r.y[0]); }
 var V = bis(function (V) { return sale(V) - 0.05; }, 0.1, 3), v = V * 2.01 / 0.01;
 t('Q12: pendolo balistico simulato: 199 m/s', vicino(v, 199.0, 2e-3) && giusta('b6-Q12') === '199 m/s', v);
})();
(function () { // dischi uguali, urto obliquo con vari parametri d'urto: angolo tra le velocità finali
 var tutte = [0.3, 0.9, 1.5].every(function (bb) { var r = dischi([1, 1], [[-3, bb * 0.5, 1, 0], [0, 0, 0, 0]], 0.5, 6, 1e4, 60000); var dot = r[0][2] * r[1][2] + r[0][3] * r[1][3]; return Math.abs(dot) < 1e-5 && S(r[0][2] * r[0][2] + r[0][3] * r[0][3]) > 0.1; });
 t('Q13: dischi uguali simulati: velocità finali perpendicolari', tutte && giusta('b6-Q13') === '90°');
})();
(function () { var px = 1000 * 20, py = 1500 * 10, v = S(px * px + py * py) / 2500, th = Math.atan2(py, px) / RAD; t('Q14: P vettoriale: 10 m/s a 36,9°', vicino(v, 10) && vicino(th, 36.87, 1e-4) && giusta('b6-Q14') === '10 m/s, a 36,9° a nord dell\'est'); })();
(function () { // corda sulla bilancia: N = Mg + dP/dt della corda intera (la parte in aria cade libera), derivata numerica
 var M = 2, L = 1, lam = M / L, P = function (tt) { var x = G * tt * tt / 2; return -lam * (L - x) * G * tt; }, tf = S(2 * L / G), h = 1e-6;
 var N = M * G + (P(tf - h) - P(tf - 3 * h)) / (2 * h);
 t('Q15: bilancia all\'ultimo istante: 3 volte il peso (58,9 N)', vicino(N, 3 * M * G, 1e-4) && giusta('b6-Q15') === '58,9 N (tre volte il peso)', N);
})();
t('Q16: pattinatori: P = 0 ⇒ 2 m/s', vicino(bis(function (V) { return 60 * V + 40 * 3; }, -10, 10), -2, 1e-9) && giusta('b6-Q16') === '2 m/s in verso opposto');

/* ---------- scheda cap. 8 ---------- */
(function () { // jet: variazione di quantità di moto al secondo nel riferimento del suolo
 var v = 250, aria = 96, carb = 12 * v / 1000, gas = aria + carb, vgas = v - 600;
 var dP = aria * (vgas - 0) + carb * (vgas - v), F = -dP;
 var Pgas = 0.5 * gas * vgas * vgas - 0.5 * carb * v * v;
 t('S8.1a: spinta dal bilancio di quantità di moto al suolo: 35 400 N', vicino(F, 35400, 1e-9) && giusta('b6-S8.1a') === '35 400 N', F);
 t('S8.1b: potenza all\'aereo F·v = 8,85 MW (e 5,97 MW ai gas)', vicino(F * v, 8.85e6, 1e-9) && vicino(Pgas, 5.97e6, 2e-3) && giusta('b6-S8.1b') === '8,85·10⁶ W', Pgas);
})();
formule('b6-S8.2a', {
 'L = −mL′/(M + m)': function (p) { return -p.m * p.L / (p.M + p.m); }, 'L = −mL′/M': function (p) { return -p.m * p.L / p.M; },
 'L = −ML′/(M + m)': function (p) { return -p.M * p.L / (p.M + p.m); }, 'L = 0': function () { return 0; }
}, function () { return { m: rnd(40, 100), M: rnd(50, 500), L: rnd(1, 10) }; }, function (p) { // cammino a scatti, P = 0 a ogni passo
 var xr = 0, n = 2000; for (var i = 0; i < n; i++) { var d = p.L / n * (1 + 0.5 * Math.sin(i)) / 1; var V = bis(function (V) { return p.m * (V + d) + p.M * V; }, -100, 100); xr += V; }
 var tot = 0; for (i = 0; i < n; i++) tot += p.L / n * (1 + 0.5 * Math.sin(i)); return xr * p.L / tot;
});
formule('b6-S8.2b', {
 'F = −(mM/(M + m))·dV′/dt': function (p) { return -p.m * p.M / (p.M + p.m) * p.a; }, 'F = −m·dV′/dt': function (p) { return -p.m * p.a; },
 'F = −M·dV′/dt': function (p) { return -p.M * p.a; }, 'F = −(M + m)·dV′/dt': function (p) { return -(p.M + p.m) * p.a; }
}, function () { return { m: rnd(40, 100), M: rnd(50, 500), a: rnd(0.5, 3), t: rnd(0.5, 2) }; }, function (p) { // V′(t) = a sin t/cos t0…: F = M dV/dt con V da P = 0, derivata numerica
 var Vp = function (tt) { return p.a * tt; }, V = function (tt) { return bis(function (V) { return p.m * (V + Vp(tt)) + p.M * V; }, -1e3, 1e3); }, h = 1e-3;
 return p.M * (V(p.t + h) - V(p.t - h)) / (2 * h);
});
(function () { // slitta contro la parete (es. 3): Lagrange con X ≥ 0, s lungo il piano dalla cima
 function slitta(p) {
  var ca = Math.cos(p.al), sa = Math.sin(p.al);
  var f = lagrange([{ m: p.M, r: function (q) { return [q[0], 0]; } }, { m: p.m, r: function (q) { return [q[0] + q[1] * ca, -q[1] * sa]; } }],
   function (q) { var c = q[1] - p.l0; return c > 0 ? 0.5 * p.k * c * c : 0; }, 0);
  var y = [0, 0, 0, 0], h = 2e-4, Px = null, smax = 0, tt = 0;
  for (var i = 0; i < 400000; i++) { y = rk4(f, y, tt, tt + h, 1); tt += h; smax = Math.max(smax, y[1]); if (Px === null && y[2] > 1e-9) Px = (p.M + p.m) * y[2] + p.m * y[3] * ca; if (Px !== null && y[3] < 0 && y[1] < p.l0) break; }
  return [Px, smax - p.l0];
 }
 var ps = [{ M: 3, m: 1, al: 0.5, k: 200, l0: 0.5 }, { M: 1, m: 2, al: 0.9, k: 500, l0: 0.3 }, { M: 5, m: 0.5, al: 0.3, k: 80, l0: 1 }];
 var vv = ps.map(slitta);
 var opsA = {
  'Pₓ = m cos α·√(g sin α (2l₀ + mg sin α/k))': function (p) { return p.m * Math.cos(p.al) * S(G * Math.sin(p.al) * (2 * p.l0 + p.m * G * Math.sin(p.al) / p.k)); },
  'Pₓ = m cos α·√(2g l₀ sin α)': function (p) { return p.m * Math.cos(p.al) * S(2 * G * p.l0 * Math.sin(p.al)); },
  'Pₓ = m·√(g sin α (2l₀ + mg sin α/k))': function (p) { return p.m * S(G * Math.sin(p.al) * (2 * p.l0 + p.m * G * Math.sin(p.al) / p.k)); },
  'Pₓ = m cos α·√(g sin α (2l₀ + 2mg sin α/k))': function (p) { return p.m * Math.cos(p.al) * S(G * Math.sin(p.al) * (2 * p.l0 + 2 * p.m * G * Math.sin(p.al) / p.k)); }
 };
 var opsB = {
  'l_max = mg sin α/k + √(m(M + m sin²α) g sin α (2l₀ + mg sin α/k)/(k(m + M)))': function (p) { var s = Math.sin(p.al), x0 = p.m * G * s / p.k; return x0 + S(p.m * (p.M + p.m * s * s) * G * s * (2 * p.l0 + x0) / (p.k * (p.m + p.M))); },
  'l_max = mg sin α/k + √(m g sin α (2l₀ + mg sin α/k)/k)': function (p) { var s = Math.sin(p.al), x0 = p.m * G * s / p.k; return x0 + S(p.m * G * s * (2 * p.l0 + x0) / p.k); },
  'l_max = √(2mg sin α·2l₀/k)': function (p) { return S(2 * p.m * G * Math.sin(p.al) * 2 * p.l0 / p.k); },
  'l_max = mg sin α/k + √(M g sin α (2l₀ + mg sin α/k)/(k(m + M)))': function (p) { var s = Math.sin(p.al), x0 = p.m * G * s / p.k; return x0 + S(p.M * G * s * (2 * p.l0 + x0) / (p.k * (p.m + p.M))); }
 };
 [['b6-S8.3a', opsA, 0], ['b6-S8.3b', opsB, 1]].forEach(function (c) {
  var testi = Qz[c[0]].o.map(function (o) { return o.slice(3); }), manc = testi.filter(function (x) { return !c[1][x]; });
  if (manc.length) { t(c[0] + ': ogni opzione ha la sua formula', false, manc.join(' | ')); return; }
  var buone = testi.filter(function (x) { return ps.every(function (p, i) { return rel(c[1][x](p), vv[i][c[2]], 2e-3); }); });
  t(c[0] + ': slitta simulata con la parete: solo la giusta coincide', buone.length === 1 && buone[0] === giusta(c[0]), buone.join(' | ') || vv.map(function (v) { return v[c[2]]; }).join());
 });
})();
formule('b6-S8.4', {
 'l = M m V_U cos α/(b(m + M))': function (p) { return p.M * p.m * p.V * Math.cos(p.al) / (p.b * (p.m + p.M)); }, 'l = m V_U cos α/b': function (p) { return p.m * p.V * Math.cos(p.al) / p.b; },
 'l = M m V_U/(b(m + M))': function (p) { return p.M * p.m * p.V / (p.b * (p.m + p.M)); }, 'l = M V_U cos α/b': function (p) { return p.M * p.V * Math.cos(p.al) / p.b; }
}, function () { return { M: rnd(100, 1000), m: rnd(1, 50), V: rnd(100, 500), al: rnd(0.1, 1.2), b: rnd(100, 5000) }; }, function (p) {
 var V = bis(function (V) { return p.m * (V + p.V * Math.cos(p.al)) + p.M * V; }, -1e3, 0); // rinculo: proiettile a V + V_U cos α
 return Math.abs(rk4(function (_, s) { return [s[1], -p.b * s[1] / p.M]; }, [0, V], 0, 50 * p.M / p.b, 20000)[0]);
}, 1e-4);
formule('b6-S8.5', {
 'h = v²M/(2g(m + M))': function (p) { return p.v * p.v * p.M / (2 * G * (p.m + p.M)); }, 'h = v²/(2g)': function (p) { return p.v * p.v / (2 * G); },
 'h = v²m/(2g(m + M))': function (p) { return p.v * p.v * p.m / (2 * G * (p.m + p.M)); }, 'h = v²M/(2gm)': function (p) { return p.v * p.v * p.M / (2 * G * p.m); }
}, function () { var m = rnd(0.5, 3), M = rnd(1, 6), v = rnd(3, 8); return { m: m, M: M, v: v, R: 0.4 * v * v * M / (2 * G * (m + M)) }; }, function (p) {
 // rampa a quarto di cerchio di raggio R (verticale in cima) sul carrello; dopo il bordo m è un proiettile
 var f = lagrange([{ m: p.M, r: function (q) { return [q[0], 0]; } }, { m: p.m, r: function (q) { return [q[0] + p.R * Math.sin(q[1]), p.R * (1 - Math.cos(q[1]))]; } }]);
 var y0 = [0, 0, p.m * p.v / (p.m + p.M) - p.v, p.v / p.R]; // X' + R θ' = v per m, (m + M)… : P = m v ⇒ X' scelto così
 y0[2] = bis(function (X) { return p.m * (X + p.R * y0[3]) + p.M * X - p.m * p.v; }, -100, 100);
 var r = rk4Fino(f, y0, 1e-5, function (s) { return s[1] >= PI / 2; }).y;
 var vy = p.R * Math.sin(r[1]) * r[3]; var su = rk4Fino(function (_, s) { return [s[1], -G]; }, [p.R, vy], 1e-5, function (s) { return s[1] <= 0; }).y[0];
 return su;
}, 1e-4);
(function () { // quattro masse con attrito: simula tratti e urti; esito per ogni V0
 function esito(V0) { var mu = 1, D = 1, v = V0, n = 1; // n masse unite in moto, tratto da percorrere D
  while (true) { var r = rk4Fino(function (_, s) { return [s[1], -mu * G]; }, [0, v], 1e-4, function (s) { return s[1] <= 0 || s[0] >= D; }); if (r.y[0] < D - 1e-9) return n; v = r.y[1] * n / (n + 1); n++; if (n === 4) return 4; } }
 var lo = bis(function (V) { return esito(V) >= 3 ? 1 : -1; }, 1, 30), hi = bis(function (V) { return esito(V) >= 4 ? 1 : -1; }, 1, 30);
 t('S8.6: masse simulate (μD gD = 1·g·1): A, B, C unite e D ferma per √(10g) < V0 < √(28g)', vicino(lo, S(10 * G), 1e-4) && vicino(hi, S(28 * G), 1e-4) && giusta('b6-S8.6') === '√(10μD gD) < V₀ < √(28μD gD)', lo + ' ' + hi);
})();
(function () { // pendoli: discesa simulata, urti a molla in basso, risalita simulata fino all'arresto
 var L = 1, th0 = Math.acos(0.75), m2 = 1, m1 = 3;
 function pend(th, w) { return rk4Fino(function (_, s) { return [s[1], -G / L * Math.sin(s[0])]; }, [th, w], 1e-5, function (s, x, y) { return (w === 0 ? s[0] <= 0 : s[1] * y[1] <= 0 && x > 0); }); }
 function alza(v) { if (Math.abs(v) < 1e-9) return 0; var r = rk4Fino(function (_, s) { return [s[1], -G / L * Math.sin(s[0])]; }, [0, Math.abs(v) / L], 1e-5, function (s) { return s[1] <= 0 || s[0] >= PI / 2 + 1e-9; }); return r.y[0]; }
 var v = Math.abs(pend(th0, 0).y[1]) * L; // velocità in basso
 var r1 = urto1D(m1, m2, v, -v), a1 = alza(r1[0]), a2 = alza(r1[1]);
 var r2 = urto1D(m1, m2, 0, -r1[1]); // m2 torna e colpisce m1 ferma (riferito: m2 a sinistra)
 t('S8.7a: dopo il primo urto m1 resta ferma', Math.abs(r1[0]) < 1e-6 && giusta('b6-S8.7a') === 'resta ferma in basso (angolo 0)', r1.join());
 t('S8.7b: m2 risale fino a π/2', vicino(a2, PI / 2, 1e-4) && giusta('b6-S8.7b') === 'π/2', a2);
 t('S8.7c: dopo il secondo urto salgono tutte e due di θ0', vicino(alza(r2[0]), th0, 1e-4) && vicino(alza(r2[1]), th0, 1e-4) && giusta('b6-S8.7c') === 'tutte e due di θ₀', r2.join());
})();
(function () { // catena di tre corpi con urti a molla: massa intermedia che massimizza V3
 var casi = [[1, 4], [2, 0.5], [1, 9]], buoneTutte = true, info = [];
 casi.forEach(function (c) { var V3 = function (mi) { var a = urto1D(c[0], mi, 1, 0), bb = urto1D(mi, c[1], a[1], 0); return bb[1]; };
  var best = argmax(V3, 0.05, 20, 200); info.push(best.toFixed(4)); if (!vicino(best, S(c[0] * c[1]), 2e-3)) buoneTutte = false; });
 var o = Qz['b6-S8.8'].o.map(function (x) { return x.slice(3); });
 var ops = { 'mᵢ = √(mᵢ₋₁mᵢ₊₁)': function (a, c) { return S(a * c); }, 'mᵢ = (mᵢ₋₁ + mᵢ₊₁)/2': function (a, c) { return (a + c) / 2; }, 'mᵢ = mᵢ₋₁': function (a) { return a; }, 'mᵢ = 2mᵢ₋₁mᵢ₊₁/(mᵢ₋₁ + mᵢ₊₁)': function (a, c) { return 2 * a * c / (a + c); } };
 var buone = o.filter(function (x) { return ops[x] && casi.every(function (c, i) { return vicino(ops[x](c[0], c[1]), +info[i], 2e-3); }); });
 t('S8.8: urti simulati: la massa ottimale è solo la giusta', buoneTutte && buone.length === 1 && buone[0] === giusta('b6-S8.8'), info.join());
})();
(function () { // biliardo con 1 % di energia persa: dalla conservazione di P e dal bilancio di K, per bisezione
 var v = 10, V1 = bis(function (V1) { var V2 = v - V1; return V1 * V1 + V2 * V2 - 0.99 * v * v; }, 0, v / 2);
 t('S8.9: V1 ≈ 0,050 m/s, positiva (stesso verso)', V1 > 0 && vicino(V1, 0.0503, 1e-2) && giusta('b6-S8.9') === 'circa 0,05 m/s, nello stesso verso di prima', V1);
})();
(function () { // deviazione di 90°: P vettoriale risolta come sistema lineare in w e V
 var m = 1, M = 5, u = 1, c = Math.cos(30 * RAD), s = Math.sin(30 * RAD); // x: m u = M V c ; y: 0 = m w − M V s  (w verso +y, V verso −y)
 var sol = risolvi([[0, M * c], [m, -M * s]], [m * u, 0]), w = sol[0], V = sol[1];
 var dK = (0.5 * m * w * w + 0.5 * M * V * V) / (0.5 * m * u * u) - 1;
 t('S8.10: K diminuisce del 40 %', vicino(dK, -0.4, 1e-9) && giusta('b6-S8.10') === '−40 %', dK);
})();
(function () { // deviazione massima: dischi simulati, parametro d'urto variato
 var casi = [2, 3, 5], info = [];
 var ok8 = casi.every(function (rap) { var dev = function (bb) { var r = dischi([rap, 1], [[-2, bb, 1, 0], [0, 0, 0, 0]], 0.5, 4, 1e3, 4000); return Math.atan2(r[0][3], r[0][2]); };
  var best = argmax(function (bb) { return Math.abs(dev(bb)); }, 0.01, 0.99, 60); var d = Math.abs(dev(best)); info.push(d.toFixed(5)); return vicino(d, Math.asin(1 / rap), 2e-3); });
 t('S8.11: deviazione massima simulata = arcsin(m2/m1)', ok8 && giusta('b6-S8.11') === 'θ_max = arcsin(m₂/m₁)', info.join());
})();
(function () { // esplosione in volo: simula lo sparo con l'angolo θ e misura D; poi cerca θ per bisezione
 function Dist(th, V) { var vy0 = V * Math.tan(th), f = function (_, s) { return [s[2], s[3], 0, -G]; };
  var e = rk4Fino(f, [0, 0, V, vy0], 1e-4, function (s) { return s[3] <= V; }); // esplode quando v_y = V (moduli uguali dopo)
  if (!e) return 0; var y = e.y, a = rk4Fino(f, [y[0], y[1], 2 * V, 0], 1e-4, function (s) { return s[1] <= 0; }).y, c = rk4Fino(f, [y[0], y[1], 0, 2 * y[3]], 1e-4, function (s) { return s[1] <= 0; }).y; return a[0] - c[0]; }
 var th = bis(function (th) { return Dist(th, 3.13) - 4; }, 46 * RAD, 89 * RAD) / RAD;
 var ops = { 'θ = arctan√(1 + g²D²/(4V₀ₓ⁴)) ≈ 65,9°': 65.93, 'θ = arctan√(1 + g²D²/(2V₀ₓ⁴)) ≈ 71,6°': 71.6, 'θ = arctan(gD/(2V₀ₓ²)) ≈ 63,5°': 63.5, 'θ = 45°': 45 };
 var buone = Qz['b6-S8.12'].o.map(function (x) { return x.slice(3); }).filter(function (x) { return Math.abs(ops[x] - th) < 0.05; });
 t('S8.12: sparo ed esplosione simulati: θ = 65,9°', buone.length === 1 && buone[0] === giusta('b6-S8.12') && vicino(Math.atan(S(1 + G * G * 16 / (4 * Math.pow(3.13, 4)))) / RAD, th, 1e-4), th);
 t('S8.12: valori numerici dei distrattori', vicino(Math.atan(S(1 + G * G * 16 / (2 * Math.pow(3.13, 4)))) / RAD, 71.6, 1e-3) && vicino(Math.atan(G * 4 / (2 * 3.13 * 3.13)) / RAD, 63.5, 1e-3));
})();
formule('b6-S8.13', {
 'V₁ = V₀√(1 − R²/D²)': function (p) { return p.V * S(1 - p.R * p.R / (p.D * p.D)); }, 'V₁ = V₀': function (p) { return p.V; },
 'V₁ = V₀√(1 + R²/D²)': function (p) { return p.V * S(1 + p.R * p.R / (p.D * p.D)); }, 'V₁ = V₀ R/D': function (p) { return p.V * p.R / p.D; }
}, function () { return { V: rnd(1, 10), R: rnd(1, 5), D: rnd(6, 30) }; }, function (p) { // minimo di |ΔV| su (direzione, modulo) con la rotta che non tocca l'asteroide
 var best = Infinity, V1b = 0;
 for (var i = 0; i <= 400; i++) { var phi = Math.asin(p.R / p.D) + i * 0.002; var V1 = p.V * Math.cos(phi) + 0; // per ogni direzione minimizza su V1 con una ricerca
  var g = function (V1) { return -S(Math.pow(V1 * Math.cos(phi) - p.V, 2) + Math.pow(V1 * Math.sin(phi), 2)); }; var x = argmax(g, 0, 2 * p.V, 50), d = -g(x); if (d < best) { best = d; V1b = x; } }
 return V1b;
}, 1e-4, 6);
formule('b6-S8.14', {
 'Vₙ = m u Σₖ₌₁ⁿ 1/(M − (k − 1)m)': function (p) { var s = 0; for (var k = 1; k <= p.n; k++) s += 1 / (p.M - (k - 1) * p.m); return p.m * p.u * s; },
 'Vₙ = n m u/M': function (p) { return p.n * p.m * p.u / p.M; }, 'Vₙ = n m u/(M − n m)': function (p) { return p.n * p.m * p.u / (p.M - p.n * p.m); },
 'Vₙ = u ln(M/(M − n m))': function (p) { return p.u * Math.log(p.M / (p.M - p.n * p.m)); }
}, function () { return { M: rnd(50, 200), m: rnd(1, 5), u: rnd(200, 800), n: 2 + Math.floor(rnd(0, 6)) }; }, function (p) { // tiene tutti i proiettili e impone P totale = 0
 var proj = [], V = 0; for (var k = 1; k <= p.n; k++) { var Mc = p.M - k * p.m; V = bis(function (V) { var P = Mc * V + p.m * (V - p.u); proj.forEach(function (w) { P += p.m * w; }); return P; }, -1e4, 1e4); proj.push(V - p.u); } return V;
});
(function () { // corda sulla bilancia: N(t) = Mg − dP/dt (P della parte che cade, derivata numerica) contro le opzioni
 var ops = { 'N = 3mg²t²/(2L)': function (m, L, tt) { return 3 * m * G * G * tt * tt / (2 * L); }, 'N = mg²t²/(2L)': function (m, L, tt) { return m * G * G * tt * tt / (2 * L); }, 'N = mg²t²/L': function (m, L, tt) { return m * G * G * tt * tt / L; }, 'N = mg': function (m) { return m * G; } };
 var casi = [[1, 2, 0.3], [2.5, 1, 0.2], [0.7, 3, 0.6]], h = 1e-5;
 var vv = casi.map(function (c) { var lam = c[0] / c[1], P = function (tt) { var x = G * tt * tt / 2; return -lam * (c[1] - x) * G * tt; }; return c[0] * G + (P(c[2] + h) - P(c[2] - h)) / (2 * h); });
 var buone = Qz['b6-S8.15'].o.map(function (x) { return x.slice(3); }).filter(function (x) { return casi.every(function (c, i) { return vicino(ops[x](c[0], c[1], c[2]), vv[i], 1e-5); }); });
 t('S8.15: N(t) dal teorema dell\'impulso sulla corda intera', buone.length === 1 && buone[0] === giusta('b6-S8.15'), buone.join());
})();
(function () { // urto obliquo simulato: si cerca il parametro d'urto (dal radente) che devia m2 di 30°, poi l'angolo di m1
 var casi = [[1, 0.5], [1, 1.5], [1, 0.2]], info = [], vv = [];
 casi.forEach(function (c) { var m1 = c[0], m2 = c[1];
  var esito = function (bb) { var r = dischi([m2, m1], [[bb, -2, 0, 1], [0, 0, 0, 0]], 0.5, 4, 1e3, 4000); return r; };
  var dev = function (bb) { var r = esito(bb); return Math.atan2(Math.abs(r[0][2]), r[0][3]); }; // angolo di m2 dall'asse y
  var lo = 0.999, step = 0.002; while (dev(lo - step) < 30 * RAD && lo > 0.01) lo -= step; var bb = bis(function (x) { return dev(x) - 30 * RAD; }, lo, lo - step);
  var r = esito(bb); vv.push(Math.atan2(Math.abs(r[1][2]), r[1][3])); info.push((vv[vv.length - 1] / RAD).toFixed(3)); });
 var ops = { 'β = 5π/12 − ½ arcsin(m₂/(2m₁))': function (a, c) { return 5 * PI / 12 - 0.5 * Math.asin(c / (2 * a)); }, 'β = π/3': function () { return PI / 3; }, 'β = 5π/12 + ½ arcsin(m₂/(2m₁))': function (a, c) { return 5 * PI / 12 + 0.5 * Math.asin(c / (2 * a)); }, 'β = π/2 − arcsin(m₂/(2m₁))': function (a, c) { return PI / 2 - Math.asin(c / (2 * a)); } };
 var buone = Qz['b6-S8.17'].o.map(function (x) { return x.slice(3); }).filter(function (x) { return casi.every(function (c, i) { return vicino(ops[x](c[0], c[1]), vv[i], 2e-3); }); });
 t('S8.17: urto radente simulato: angolo del bersaglio', buone.length === 1 && buone[0] === giusta('b6-S8.17'), info.join());
 (function () { // m2 > m1: seconda soluzione, urto più centrale
  var m1 = 1, m2 = 1.5, esito = function (bb) { return dischi([m2, m1], [[bb, -2, 0, 1], [0, 0, 0, 0]], 0.5, 4, 1e3, 4000); };
  var bb = bis(function (x) { var r = esito(x); return Math.atan2(Math.abs(r[0][2]), r[0][3]) - 30 * RAD; }, 0.05, 0.4), r = esito(bb), be = Math.atan2(Math.abs(r[1][2]), r[1][3]);
  t('S8.17: con m2 > m1 la seconda soluzione simulata dà β = ½ arcsin(m2/(2m1)) − π/12 (detto nella spiegazione)', vicino(be, 0.5 * Math.asin(m2 / (2 * m1)) - PI / 12, 3e-3) && /secondo urto, più centrale/.test(Qz['b6-S8.17'].f), be / RAD);
 })();
})();
formule('b6-S8.18', {
 'I = √(2gL m₂²(m₁ + m₂)/m₁)': function (p) { return S(2 * G * p.L * p.m2 * p.m2 * (p.m1 + p.m2) / p.m1); }, 'I = m₂√(2gL)': function (p) { return p.m2 * S(2 * G * p.L); },
 'I = m₂√(5gL)': function (p) { return p.m2 * S(5 * G * p.L); }, 'I = √(2gL m₂(m₁ + m₂))': function (p) { return S(2 * G * p.L * p.m2 * (p.m1 + p.m2)); }
}, function () { return { m1: rnd(0.5, 5), m2: rnd(0.5, 5), L: rnd(0.3, 2) }; }, function (p) { // Lagrange: carrello X, angolo θ del filo; impulso orizzontale su m2
 var f = lagrange([{ m: p.m1, r: function (q) { return [q[0], 0]; } }, { m: p.m2, r: function (q) { return [q[0] + p.L * Math.sin(q[1]), -p.L * Math.cos(q[1])]; } }]);
 var alza = function (I) { var y0 = [0, 0, 0, I / (p.m2 * p.L)]; var r = rk4Fino(f, y0, 2e-4, function (s) { return s[3] <= 0 || s[1] >= PI / 2; }); return r.y[1] - PI / 2; };
 return bis(alza, 0.01, 100);
}, 1e-4, 6);
formule('b6-S8.19', {
 'x = dM/(M + m)': function (p) { return p.d * p.M / (p.M + p.m); }, 'x = d': function (p) { return p.d; }, 'x = dm/(M + m)': function (p) { return p.d * p.m / (p.M + p.m); }, 'x = d(M + m)/M': function (p) { return p.d * (p.M + p.m) / p.M; }
}, function () { return { m: rnd(0.01, 0.1), M: rnd(0.5, 5), d: rnd(0.02, 0.2), v: rnd(100, 500) }; }, function (p) { // forza frenante costante: dal blocco fisso, poi blocco libero
 var F = bis(function (F) { return rk4Fino(function (_, s) { return [s[1], -F / p.m]; }, [0, p.v], p.d / p.v / 500, function (s) { return s[1] <= 0; }).y[0] - p.d; }, 0.2 * p.m * p.v * p.v / p.d, 5 * p.m * p.v * p.v / p.d); // intervallo largo attorno all'ordine di grandezza mv²/d
 var r = rk4Fino(function (_, s) { return [s[1], -F / p.m, s[3], F / p.M]; }, [0, p.v, 0, 0], p.d / p.v / 500, function (s) { return s[1] <= s[3]; }); return r.y[0] - r.y[2];
});
formule('b6-S8.20', {
 'y₁ = y₀ − mR/(m + M)': function (p) { return p.R - p.m * p.R / (p.m + p.M); }, 'y₁ = y₀': function (p) { return p.R; },
 'y₁ = y₀ − MR/(m + M)': function (p) { return p.R - p.M * p.R / (p.m + p.M); }, 'y₁ = y₀ − R': function () { return 0; }
}, function () { return { m: rnd(0.5, 3), M: rnd(0.5, 6), R: rnd(0.2, 1.5) }; }, function (p) { // Lagrange con la parete; φ = angolo di m dal fondo della conca (y₀ = R sopra il fondo)
 var f = lagrange([{ m: p.M, r: function (q) { return [q[0], 0]; } }, { m: p.m, r: function (q) { return [q[0] + p.R * Math.sin(q[1]), p.R * (1 - Math.cos(q[1]))]; } }], null, 0);
 var r = rk4Fino(f, [0, -PI / 2 + 1e-9, 0, 0], 2e-4, function (s, tt) { return tt > 0.05 && s[1] > 0 && s[3] <= 0; }); return p.R * (1 - Math.cos(r.y[1]));
}, 1e-4, 6);
(function () { var m = 1, M = 10, V0 = 1, V1 = (M + m) * V0 / M, V2 = bis(function (V) { return M * -V0 + m * 0 - (M + m) * V; }, -10, 10); // lungo i binari
 var Ki = 0.5 * (2 * M + m) * V0 * V0, Kf = 0.5 * M * V1 * V1 + 0.5 * (M + m) * V2 * V2;
 t('S8.21: K da 10,5 a 10,595 mV0²: aumenta', vicino(Ki, 10.5) && vicino(Kf, 2331 / 220, 1e-9) && giusta('b6-S8.21') === 'da 10,5 mV₀² a circa 10,6 mV₀²: aumenta', Kf); })();
(function () { // auto sul lastrone: fase di slittamento simulata (attrito μD mg), bordo delle ruote a P/(μD mg) rispetto all'auto
 var casi = [[1000, 5000, 4e4, 0.5], [800, 2e4, 3e4, 0.3], [1500, 3000, 8e4, 0.7]], vv = [], acc = true;
 casi.forEach(function (c) { var m = c[0], M = c[1], P = c[2], mu = c[3], F = mu * m * G, vb = P / F;
  var r = rk4Fino(function (_, s) { return [F / m, -F / M]; }, [0, 0], 1e-4, function (s) { return s[0] - s[1] >= vb; }); vv.push(r.t);
  // dopo: F = P/v_rel; accelerazione appena prima e appena dopo
  var y = r.y, Fd = P / (y[0] - y[1]), y2 = rk4(function (_, s) { var Fv = P / (s[0] - s[1]); return [Fv / m, -Fv / M]; }, y, 0, 1, 1000), F2 = P / (y2[0] - y2[1]);
  if (!(vicino(Fd, F, 1e-3) && F2 < F)) acc = false; });
 var ops = { 'T = P/(μD² g² m(1 + m/M))': function (c) { return c[2] / (c[3] * c[3] * G * G * c[0] * (1 + c[0] / c[1])); }, 'T = P/(μD² g² m)': function (c) { return c[2] / (c[3] * c[3] * G * G * c[0]); }, 'T = P/(μD g m(1 + m/M))': function (c) { return c[2] / (c[3] * G * c[0] * (1 + c[0] / c[1])); }, 'T = mP/(μD² g² M)': function (c) { return c[0] * c[2] / (c[3] * c[3] * G * G * c[1]); } };
 var buone = Qz['b6-S8.22a'].o.map(function (x) { return x.slice(3); }).filter(function (x) { return casi.every(function (c, i) { return vicino(ops[x](c), vv[i], 1e-4); }); });
 t('S8.22a: slittamento simulato: tempo T', buone.length === 1 && buone[0] === giusta('b6-S8.22a'), vv.join());
 t('S8.22b: dopo T la forza (e l\'accelerazione) diminuisce', acc && giusta('b6-S8.22b') === 'di meno');
})();
// urto elastico di m contro una faccia di normale n di un corpo M che si muove solo in orizzontale: impulso da K conservata
function urtoFaccia(m, M, v, n) { // v velocità di m, n normale verso m (unitaria); M fermo
 var K0 = 0.5 * m * (v[0] * v[0] + v[1] * v[1]);
 var Kd = function (J) { var vm = [v[0] + J * n[0] / m, v[1] + J * n[1] / m], V = -J * n[0] / M; return 0.5 * m * (vm[0] * vm[0] + vm[1] * vm[1]) + 0.5 * M * V * V - K0; };
 var J = bis(Kd, 1e-9 * m * S(2 * K0 / m), 10 * m * S(2 * K0 / m)); return { vm: [v[0] + J * n[0] / m, v[1] + J * n[1] / m], V: -J * n[0] / M };
}
function cade(x, y, vx, vy) { return rk4Fino(function (_, s) { return [s[2], s[3], 0, -G]; }, [x, y, vx, vy], 1e-4, function (s) { return s[1] <= 0; }).y[0]; }
formule('b6-S8.23', {
 'x₀ = (v₀/g)(2M/(2M + m))(−mv₀/(2M + m) + √(m²v₀²/(2M + m)² + 2gh))': function (p) { var c = 2 * p.M + p.m; return p.v / G * (2 * p.M / c) * (-p.m * p.v / c + S(p.m * p.m * p.v * p.v / (c * c) + 2 * G * p.h)); },
 'x₀ = (v₀/g)√(2gh)': function (p) { return p.v / G * S(2 * G * p.h); },
 'x₀ = (v₀/g)(2M/(2M + m))√(2gh)': function (p) { return p.v / G * (2 * p.M / (2 * p.M + p.m)) * S(2 * G * p.h); },
 'x₀ = (v₀/g)(−v₀ + √(v₀² + 2gh))': function (p) { return p.v / G * (-p.v + S(p.v * p.v + 2 * G * p.h)); }
}, function () { return { m: rnd(0.2, 3), M: rnd(0.5, 5), v: rnd(1, 6), h: rnd(0.2, 3) }; }, function (p) {
 var r = urtoFaccia(p.m, p.M, [0, -p.v], [1 / S(2), 1 / S(2)]); return cade(0, p.h, r.vm[0], r.vm[1]);
});
formule('ex-A4-0910-2', {
 'A = √((mg/k)² + 2mgh/k), E = (mg)²/(2k) + mgh': function (p) { return [S(Math.pow(p.m * G / p.k, 2) + 2 * p.m * G * p.h / p.k), Math.pow(p.m * G, 2) / (2 * p.k) + p.m * G * p.h]; },
 'A = √(2mgh/k), E = mgh': function (p) { return [S(2 * p.m * G * p.h / p.k), p.m * G * p.h]; },
 'A = mg/k + √(2mgh/k), E = mgh': function (p) { return [p.m * G / p.k + S(2 * p.m * G * p.h / p.k), p.m * G * p.h]; },
 'A = √((mg/k)² + 2mgh/k), E = mgh': function (p) { return [S(Math.pow(p.m * G / p.k, 2) + 2 * p.m * G * p.h / p.k), p.m * G * p.h]; }
}, function () { return { m: rnd(0.2, 3), k: rnd(50, 500), h: rnd(0.05, 1) }; }, function (p) { // caduta, poi moto attaccato alla molla: escursione
 var v = rk4Fino(function (_, s) { return [s[1], -G]; }, [p.h, 0], 1e-5, function (s) { return s[0] <= 0; }).y[1];
 var f = function (_, s) { return [s[1], -G - p.k / p.m * s[0]]; }, T = 2 * PI * S(p.m / p.k), y = [0, v], lo = 0, hi = 0;
 for (var i = 0; i < 4000; i++) { y = rk4(f, y, 0, T / 2000, 1); lo = Math.min(lo, y[0]); hi = Math.max(hi, y[0]); }
 var A = (hi - lo) / 2; return [A, 0.5 * p.k * A * A];
}, 1e-4);
(function () { // tre frammenti: nel CM massimo della velocità di uno con energia fissata, sui parametri liberi degli altri due
 var v = 500, m = 1, Q = 0.5 * 0.5 * 3 * m * v * v, best = 0;
 for (var a = 0; a <= 1; a += 0.05) for (var bb = 0; bb <= 1; bb += 0.05) { var u1 = bis(function (u) { var ax = a * u, by = bb * u; return 0.5 * m * u * u + 0.5 * m * (Math.pow(-u / 2 + ax, 2) + by * by) + 0.5 * m * (Math.pow(-u / 2 - ax, 2) + by * by) - Q; }, 0, 1e4); if (u1 > best) best = u1; }
 t('A5-0910-1: velocità massima di un frammento v + u1 = 1000 m/s', vicino(v + best, 1000, 1e-6) && giusta('ex-A5-0910-1') === '1000 m/s', v + best);
})();
(function () { // cannone sul carrello: gittata simulata in funzione di θ (m ≪ M), poi massimo
 var V0 = 1, vp = 6;
 var G2 = function (th) { return cade(0, 0, V0 + vp * Math.cos(th), vp * Math.sin(th)) || 0; };
 var gitt = function (th) { var r = rk4Fino(function (_, s) { return [s[2], s[3], 0, -G]; }, [0, 0, V0 + vp * Math.cos(th), vp * Math.sin(th)], 1e-4, function (s, x) { return x > 1e-3 && s[1] <= 0; }); return r.y[0]; };
 var th = argmax(gitt, 0.6, 1.1, 200) / RAD;
 t('A6-2122-1: gittata massima simulata a 48,2°', vicino(th, 48.19, 1e-3) && giusta('ex-A6-2122-1') === 'circa 48,2°', th);
 // con m non trascurabile: rinculo dal bilancio di P e formula del prof
 var M = 5, m = 1, k = M / (M + m), gm = function (th) { var vx = bis(function (vx) { var Vc = vx - vp * Math.cos(th); return m * vx + M * Vc - (M + m) * V0; }, -100, 100); return 2 * vx * vp * Math.sin(th) / G; };
 var thm = argmax(gm, 0.5, 1.2, 200);
 t('A6-2122-1: con m/M = 0,2 il massimo coincide con cos θ = (−V0 + √(V0² + 8k²v′²))/(4kv′)', vicino(Math.cos(thm), (-V0 + S(V0 * V0 + 8 * k * k * vp * vp)) / (4 * k * vp), 1e-5));
})();
(function () { // tre palle: la 1 sposta di poco a destra il punto di mira e tocca prima la 2
 var r = 0.5, v0 = 1, eps = 1e-2, ps = [[eps, -S(3) * r - 1, 0, v0], [r, 0, 0, 0], [-r, 0, 0, 0]];
 var fin = dischi([1, 1, 1], ps, r, 2.5, 1e6, 250000), v1 = S(fin[0][2] * fin[0][2] + fin[0][3] * fin[0][3]);
 var sim = dischi([1, 1, 1], [[0, -S(3) * r - 1, 0, v0], [r, 0, 0, 0], [-r, 0, 0, 0]], r, 2.5, 1e6, 250000), v1s = sim[0][3];
 t('A7-2122-1: urti simulati in sequenza: la 1 finisce a v0/4, all\'indietro', vicino(v1, 0.25, 1e-2) && fin[0][3] < 0 && giusta('ex-A7-2122-1') === 'v₀/4', v1 + ' ' + fin[0][2] + ',' + fin[0][3]);
 t('A7-2122-1: urto simultaneo simulato: −v0/5 (il distrattore della spiegazione)', vicino(v1s, -0.2, 1e-3), v1s);
})();
formule('ex-A3-2223-1', {
 'x = (vₓ/g)(v_y + √(v_y² + 2gH)) con vₓ = v₀(M cos 2α + m sin²α)/(M + m sin²α), v_y = v₀ M sin 2α/(M + m sin²α)': function (p) { var s2 = Math.pow(Math.sin(p.a), 2), d = p.M + p.m * s2, vx = p.v * (p.M * Math.cos(2 * p.a) + p.m * s2) / d, vy = p.v * p.M * Math.sin(2 * p.a) / d; return vx / G * (vy + S(vy * vy + 2 * G * p.H)); },
 'x = (v₀/g)(v₀ sin 2α + √(v₀² sin²2α + 2gH))·cos 2α': function (p) { var s = Math.sin(2 * p.a); return p.v / G * (p.v * s + S(p.v * p.v * s * s + 2 * G * p.H)) * Math.cos(2 * p.a); },
 'x = (vₓ/g)(v_y + √(v_y² + 2gH)) con vₓ = v₀ cos 2α, v_y = v₀ sin 2α': function (p) { var vx = p.v * Math.cos(2 * p.a), vy = p.v * Math.sin(2 * p.a); return vx / G * (vy + S(vy * vy + 2 * G * p.H)); },
 'x = v₀ cos 2α·√(2H/g)': function (p) { return p.v * Math.cos(2 * p.a) * S(2 * p.H / G); },
 'x = v₀√(2H/g)': function (p) { return p.v * S(2 * p.H / G); }
}, function () { return { m: rnd(0.2, 2), M: rnd(0.5, 5), v: rnd(1, 6), a: rnd(0.1, 0.7), H: rnd(0.3, 3) }; }, function (p) {
 var r = urtoFaccia(p.m, p.M, [p.v, 0], [-Math.sin(p.a), Math.cos(p.a)]); return cade(0, p.H, r.vm[0], r.vm[1]);
});
(function () { // velocità opposte: urto a molla e massimo di K di m tra quelle che tornano indietro
 var M = 1, v = 1, K = function (m) { var r = urto1D(M, m, v, -v); return r[1] > 0 ? 0.5 * m * r[1] * r[1] : 0; };
 var best = argmax(K, 0.01, 3, 300);
 t('A6-2324-1: urti simulati: m ottimale (2√3 − 3)M ≈ 0,464M', vicino(best, 2 * S(3) - 3, 1e-3) && giusta('ex-A6-2324-1') === 'm = (2√3 − 3)M ≈ 0,464M', best);
})();
formule('ex-C1-2425-2', {
 'V₁ = V₀ − 2mM²V_P/(M + m)³': function (p) { return p.V0 - 2 * p.m * p.M * p.M * p.VP / Math.pow(p.M + p.m, 3); }, 'V₁ = V₀ − 2mV_P/(M + m)': function (p) { return p.V0 - 2 * p.m * p.VP / (p.M + p.m); },
 'V₁ = V₀ − mV_P/(M + m)': function (p) { return p.V0 - p.m * p.VP / (p.M + p.m); }, 'V₁ = V₀': function (p) { return p.V0; }
}, function () { return { M: rnd(50, 150), m: rnd(0.5, 10), V0: rnd(1, 10), VP: rnd(5, 20) }; }, function (p) { // al suolo: lancio (P), rimbalzo a molla sul carrello 2, presa (P)
 var V1 = bis(function (V) { return p.M * V + p.m * (V + p.VP) - (p.M + p.m) * p.V0; }, -100, 100), vb = V1 + p.VP;
 var u = urto1D(p.m, p.M, vb, p.V0); return (p.M * V1 + p.m * u[0]) / (p.M + p.m);
}, 1e-6);
formule('ex-A3-2526-1', {
 'h = R√((M + m)/(2M + m))': function (p) { return p.R * S((p.M + p.m) / (2 * p.M + p.m)); }, 'h = R/√2': function (p) { return p.R / S(2); },
 'h = R√(M/(2M + m))': function (p) { return p.R * S(p.M / (2 * p.M + p.m)); }, 'h = R/2': function (p) { return p.R / 2; }
}, function () { return { m: rnd(0.2, 3), M: rnd(0.5, 5), R: rnd(0.2, 2), v: rnd(1, 5) }; }, function (p) { // quota per cui, dopo l'urto, m e la semisfera hanno la stessa velocità orizzontale; poi verifica che ricada su P
 var th = bis(function (th) { var r = urtoFaccia(p.m, p.M, [p.v, 0], [-Math.cos(th), Math.sin(th)]); return r.vm[0] - r.V; }, 0.05, 1.5);
 var r = urtoFaccia(p.m, p.M, [p.v, 0], [-Math.cos(th), Math.sin(th)]), h = p.R * Math.sin(th);
 var vol = rk4Fino(function (_, s) { return [s[2], s[3], 0, -G]; }, [0, h, r.vm[0], r.vm[1]], 1e-4, function (s, x) { return x > 1e-3 && s[1] <= h; });
 return Math.abs(vol.y[0] - r.V * vol.t) < 1e-6 ? h : NaN;
}, 1e-4);
formule('ex-C1-2526-3', {
 'x = (√(M² + 2ρAMV₀t) − M)/(ρA), v = V₀/√(1 + 2ρAV₀t/M)': function (p) { var c = p.r * p.A; return [(S(p.M * p.M + 2 * c * p.M * p.V * p.t) - p.M) / c, p.V / S(1 + 2 * c * p.V * p.t / p.M)]; },
 'x = V₀t, v = V₀': function (p) { return [p.V * p.t, p.V]; },
 'x = (M/(ρA)) ln(1 + ρAV₀t/M), v = V₀/(1 + ρAV₀t/M)': function (p) { var c = p.r * p.A; return [p.M / c * Math.log(1 + c * p.V * p.t / p.M), p.V / (1 + c * p.V * p.t / p.M)]; },
 'x = V₀t − ρAV₀²t²/(2M), v = V₀ − ρAV₀²t/M': function (p) { var c = p.r * p.A; return [p.V * p.t - c * p.V * p.V * p.t * p.t / (2 * p.M), p.V - c * p.V * p.V * p.t / p.M]; }
}, function () { return { M: rnd(1e3, 1e4), A: rnd(5, 50), r: rnd(1e-3, 0.1), V: rnd(100, 1e3), t: rnd(1, 60) }; }, function (p) { // d/dt[(M + ρAx)v] = 0 integrata
 var y = rk4(function (_, s) { return [s[1], -p.r * p.A * s[1] * s[1] / (p.M + p.r * p.A * s[0])]; }, [0, p.V], 0, p.t, 20000); return y;
}, 1e-6);

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
