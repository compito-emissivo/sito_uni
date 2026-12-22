/* Test dei dati del Blocco 7 di Fisica (materie/fisica/b7/dati.js).
 * Ogni risposta è ricontrollata qui con calcoli indipendenti dalle formule usate nelle spiegazioni:
 * - i moti dei corpi rigidi sono integrati con le equazioni di Lagrange costruite numericamente dalle posizioni dei centri di
 *   massa e dagli angoli dei corpi (matrice di massa con m e I_cm, termini centripeti per differenze finite), più forze
 *   generalizzate per attriti e resistenze; le reazioni vincolari si ricavano poi da m·a_cm − forze note;
 * - i momenti d'inerzia e i centri di massa sono integrali numerici sulla figura (griglie, Simpson);
 * - soglie, massimi e zeri sono cercati per bisezione o su griglia.
 * Per le risposte simboliche ogni opzione è tradotta in una funzione e valutata su dati a caso: solo la giusta deve coincidere. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/fisica/materia.js');
['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'].forEach(function (x) { require('../materie/fisica/' + x + '/dati.js'); });
var ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180, S = Math.sqrt, sin = Math.sin, cos = Math.cos;
var T0 = Date.now(); function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '') + (process.env.TEMPI ? ' (' + (Date.now() - T0) + ' ms)' : '')); }
var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b7'; })[0], Qz = b.quesiti;
function giusta(id) { var q = Qz[id]; return q.a === null ? null : q.o[q.a].slice(3); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function rk4Fino(f, y, h, stop, tmax) { var tt = 0; while (tt < (tmax || 60)) { var y2 = rk4(f, y, tt, tt + h, 1); if (stop(y2, tt + h, y)) { var a = 0, c = h; for (var k = 0; k < 60; k++) { var m = (a + c) / 2; if (stop(rk4(f, y, tt, tt + m, 1), tt + m, y)) c = m; else a = m; } return { y: rk4(f, y, tt, tt + c, 1), t: tt + c }; } y = y2; tt += h; } return null; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200 && Math.abs(c - a) > 1e-12 * Math.max(1, Math.abs(a)); i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
function argmax(f, a, c, n) { n = n || 2000; var best = a, fb = f(a); for (var i = 1; i <= n; i++) { var x = a + (c - a) * i / n, fx = f(x); if (fx > fb) { fb = fx; best = x; } } var h = (c - a) / n, lo = Math.max(a, best - h), hi = Math.min(c, best + h); for (var k = 0; k < 80; k++) { var m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (f(m1) > f(m2)) hi = m2; else lo = m1; } return (lo + hi) / 2; }
function simpson(f, a, c, n) { n = n || 2000; var h = (c - a) / n, s = f(a) + f(c); for (var i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
var semi = 7373; function rnd(a, c) { semi = (semi * 1103515245 + 12345) % 2147483648; return a + (c - a) * semi / 2147483648; }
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
// opzioni numeriche/testuali: ops = {testo: valore}; deve coincidere (entro tol) solo la giusta
function scelta(id, ops, vero, tol) {
 var testi = Qz[id].o.map(function (o) { return o.slice(3); }), manc = testi.filter(function (x) { return !(x in ops); });
 if (manc.length) { t(id + ': ogni opzione ha il suo valore', false, manc.join(' | ')); return; }
 var rel = function (a, v) { return Math.abs(a - v) <= (tol || 2e-3) * (Math.abs(v) || 1); }, buone = testi.filter(function (x) { var a = ops[x]; return Array.isArray(vero) ? Array.isArray(a) && a.length === vero.length && a.every(function (y, i) { return rel(y, vero[i]); }) : rel(a, vero); });
 t(id + ': solo la giusta coincide con il calcolo indipendente', buone.length === 1 && buone[0] === giusta(id), (buone.join(' | ') || 'nessuna') + ' · ' + JSON.stringify(vero));
}

/* ---------- equazioni di Lagrange numeriche per corpi rigidi piani ----------
 * corpi = [{m, r(q) → [x, y] del CM, I (rispetto al CM), ang(q) → angolo del corpo}]; U(q) energia potenziale extra (la gravità
 * gg è aggiunta da sola); Q(q, qd) forze generalizzate non conservative; restituisce f(t, [q, qd]) per rk4. */
function risolvi(A, bb) { var n = bb.length, M = A.map(function (r, i) { return r.concat([bb[i]]); });
 for (var c = 0; c < n; c++) { var p = c; for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; var tmp = M[c]; M[c] = M[p]; M[p] = tmp;
  for (r = 0; r < n; r++) if (r !== c) { var fct = M[r][c] / M[c][c]; for (var j = c; j <= n; j++) M[r][j] -= fct * M[c][j]; } }
 return M.map(function (r, i) { return r[n] / r[i]; }); }
function lagrange(corpi, opz) {
 opz = opz || {}; var gg = opz.g === undefined ? G : opz.g;
 return function (_, s) {
  var n = s.length / 2, q = s.slice(0, n), qd = s.slice(n), e = 1e-6, e2 = 1e-4;
  var U = function (qq) { var u = opz.U ? opz.U(qq) : 0; corpi.forEach(function (c) { u += c.m * gg * c.r(qq)[1]; }); return u; };
  var A = [], rhs = []; for (var i = 0; i < n; i++) { A.push(new Array(n).fill(0)); var qp = q.slice(), qm = q.slice(); qp[i] += e; qm[i] -= e; rhs.push(-(U(qp) - U(qm)) / (2 * e)); }
  if (opz.Q) { var Qe = opz.Q(q, qd); for (i = 0; i < n; i++) rhs[i] += Qe[i]; }
  corpi.forEach(function (c) {
   var fs = [function (qq) { var r = c.r(qq); return [r[0], r[1]]; }]; var ms = [c.m];
   var parti = [[c.m, function (qq) { return c.r(qq); }, 2]]; if (c.I) parti.push([c.I, function (qq) { return [c.ang(qq)]; }, 1]);
   parti.forEach(function (pt) {
    var mm = pt[0], fn = pt[1], d = pt[2], J = [];
    for (var i = 0; i < n; i++) { var qp = q.slice(), qm = q.slice(); qp[i] += e; qm[i] -= e; var a = fn(qp), z = fn(qm); J.push(a.map(function (v, k) { return (v - z[k]) / (2 * e); })); }
    var r0 = fn(q), rp = fn(q.map(function (v, j) { return v + e2 * qd[j]; })), rm = fn(q.map(function (v, j) { return v - e2 * qd[j]; })), hh = r0.map(function (v, k) { return (rp[k] - 2 * v + rm[k]) / (e2 * e2); });
    for (i = 0; i < n; i++) { for (var j = 0; j < n; j++) { var sdot = 0; for (var k = 0; k < d; k++) sdot += J[i][k] * J[j][k]; A[i][j] += mm * sdot; } var sh = 0; for (k = 0; k < d; k++) sh += J[i][k] * hh[k]; rhs[i] -= mm * sh; }
   });
  });
  return qd.concat(risolvi(A, rhs));
 };
}
// accelerazione del CM di un corpo lungo il moto: derivate seconde numeriche di r(q(t))
function accCM(f, corpo, s, h) { h = h || 1e-4; var a = rk4(f, s, 0, h, 1), z = rk4(f, s, 0, -h, 1), n = s.length / 2, r0 = corpo.r(s.slice(0, n)), rp = corpo.r(a.slice(0, n)), rm = corpo.r(z.slice(0, n)); return [(rp[0] - 2 * r0[0] + rm[0]) / (h * h), (rp[1] - 2 * r0[1] + rm[1]) / (h * h)]; }

/* ---------- struttura ---------- */
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b7-(RA\d+|Q\d+|S9\.\d+[a-f]?|D\d+)|ex-[AC]\d-\d{4}-\d[a-e]?)$/.test(v.id); }));
t('nessuna risposta incerta, ogni quesito con spiegazione', Object.keys(Qz).every(function (id) { return Qz[id].a !== null && typeof Qz[id].f === 'string' && Qz[id].f.length > 20; }));
t('ogni unità ha almeno un recupero attivo', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }); }));
t('opzioni tutte diverse, 4 per quesito', Object.keys(Qz).every(function (id) { var o = Qz[id].o.map(function (x) { return x.slice(3); }); return o.length === 4 && o.every(function (x, i) { return o.indexOf(x) === i; }); }));
var pos = [0, 0, 0, 0]; Object.keys(Qz).forEach(function (id) { pos[Qz[id].a]++; });
t('risposte giuste distribuite tra a, b, c, d', pos.every(function (n) { return n >= 12; }), pos.join(','));
t('12 recuperi attivi, 14 domande brevi, 41 voci della scheda, 12 dei compiti, 5 domande aperte', ['ra', 'q', 'p', 'ex', 'd'].map(function (k) { return b.voci.filter(function (v) { return v.typ === k; }).length; }).join() === '12,14,41,12,5');
var altri = []; SITO.byMateria.fisica.blocchi.forEach(function (x) { if (x.id !== 'b7') x.voci.forEach(function (v) { altri.push(v.id); }); });
t('nessun id in comune con gli altri blocchi', b.voci.every(function (v) { return altri.indexOf(v.id) < 0; }));
t('scheda: es. 1–8, 10–25, 31, 37, 47, 62, 63 (il resto è rotolamento, Blocco 8)', (function () { var lista = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 31, 37, 47, 62, 63]; for (var k = 1; k <= 64; k++) { var c = b.voci.some(function (v) { return new RegExp('^b7-S9\\.' + k + '[a-e]?$').test(v.id); }); if (c !== (lista.indexOf(k) >= 0)) return false; } return true; })());
t('gli esercizi della scheda usciti ai compiti lo dicono', ['5', '7a', '12', '21', '23', '47', '62', '63a'].every(function (k) { return /uscito anche all'appello de(l |ll')\d\d\/\d\d\/\d{4}/.test(Qz['b7-S9.' + k].f); }));

/* ---------- controllo dello strumento di Lagrange ---------- */
(function () { // asta incernierata a un estremo, piccole oscillazioni: T = 2π√(2L/(3g))
 var L = 1, f = lagrange([{ m: 1, r: function (q) { return [L / 2 * sin(q[0]), -L / 2 * cos(q[0])]; }, I: L * L / 12, ang: function (q) { return q[0]; } }]);
 var tt = rk4Fino(f, [0.001, 0], 1e-3, function (s, x) { return x > 0.3 && s[1] >= 0; }).t;
 t('Lagrange numerico con I_cm: asta-pendolo, mezzo periodo π√(2L/(3g))', vicino(tt, PI * S(2 * L / (3 * G)), 1e-4), tt);
})();

/* ---------- domande brevi ---------- */
(function () { var th = rk4(function (_, s) { return [s[1], 2]; }, [0, 0], 0, 5, 1000)[0]; t('Q1: θ integrato = 25 rad = 3,98 giri', vicino(th / (2 * PI), 3.979, 1e-3) && giusta('b7-Q1') === '3,98 giri', th); })();
(function () { var r = 0.3, w = 4, al = 3, vel = function (tt) { var ww = w + al * tt, ph = w * tt + al * tt * tt / 2; return [-r * ww * sin(ph), r * ww * cos(ph)]; }, h = 1e-5, a = [(vel(h)[0] - vel(-h)[0]) / (2 * h), (vel(h)[1] - vel(-h)[1]) / (2 * h)];
 t('Q2: accelerazione del punto per derivata numerica della velocità: 4,88 m/s²', vicino(Math.hypot(a[0], a[1]), 4.884, 1e-3) && giusta('b7-Q2') === '4,88 m/s²'); })();
(function () { var w = rk4(function (_, s) { return [-0.5 * s[0]]; }, [10], 0, 2, 2000)[0]; t('Q3: α = −kω integrata: 3,68 rad/s', vicino(w, 3.679, 1e-3) && giusta('b7-Q3') === '3,68 rad/s', w); })();
t('Q4: ∫x²λdx sull\'asta da un estremo: 0,96 kg·m²', vicino(simpson(function (x) { return x * x * 2 / 1.2; }, 0, 1.2), 0.96, 1e-9) && giusta('b7-Q4') === '0,96 kg·m²');
(function () { // disco: integrale in coordinate polari della distanza² da un punto del bordo
 var R = 0.2, M = 3, sig = M / (PI * R * R), I = simpson(function (r) { return simpson(function (ph) { var x = r * cos(ph) - R, y = r * sin(ph); return (x * x + y * y) * sig * r; }, 0, 2 * PI, 200); }, 0, R, 200);
 t('Q5: I da un punto del bordo, integrato: 0,18 kg·m²', vicino(I, 0.18, 1e-6) && giusta('b7-Q5') === '0,18 kg·m²', I);
})();
(function () { var R = 0.1, f = lagrange([{ m: 1, r: function (q) { return [0, -R * q[0]]; } }, { m: 2, r: function () { return [0, 0]; }, I: 0.5 * 2 * R * R, ang: function (q) { return q[0]; } }]), a = R * f(0, [0, 0])[1];
 t('Q6: massa sulla carrucola (Lagrange): 4,91 m/s²', vicino(a, 4.905, 1e-4) && giusta('b7-Q6') === '4,91 m/s²', a); })();
(function () { var r = [0.5, 0], F = [20 * cos(30 * RAD), 20 * sin(30 * RAD)]; t('Q7: τ = r × F = 5 N·m', vicino(r[0] * F[1] - r[1] * F[0], 5, 1e-9) && giusta('b7-Q7') === '5 N·m'); })();
(function () { // Atwood con carrucola massiva: tensioni dai moti simulati
 var m1 = 1, m2 = 2, M = 1.5, R = 0.2, f = lagrange([{ m: m1, r: function (q) { return [-R, R * q[0]]; } }, { m: m2, r: function (q) { return [R, -R * q[0]]; } }, { m: M, r: function () { return [0, 0]; }, I: 0.5 * M * R * R, ang: function (q) { return q[0]; } }]);
 var al = f(0, [0, 0])[1], a = R * al, T1 = m1 * (G + a), T2 = m2 * (G - a);
 t('Q8: tensioni diverse e (T2 − T1)R = Iα', T2 - T1 > 0.1 && vicino((T2 - T1) * R, 0.5 * M * R * R * al, 1e-6) && giusta('b7-Q8') === 'diverse: la loro differenza per R è Iα', T1 + ' ' + T2); })();
(function () { var L = 1, sol = risolvi([[1, 1], [0, L]], [30 * G, 10 * G * L / 2 + 20 * G * L / 4]), Rs = sol[0]; // Rs + Rd = peso; momenti rispetto all'appoggio sinistro: Rd·L = …
 t('Q9: reazioni dall\'equilibrio: sinistra 196 N', vicino(Rs, 196.2, 1e-3) && giusta('b7-Q9') === '196 N', Rs); })();
(function () { var m = 1, a = 1, Frib = bis(function (F) { return F * a - m * G * a / 2; }, 0, 100), Fsc = 0.6 * m * G; t('Q10: soglia di ribaltamento (0,5mg) sotto quella di scivolamento (0,6mg)', Frib < Fsc && giusta('b7-Q10') === 'si ribalta, prima di scivolare'); })();
(function () { var R = 0.5, M = 4, w = 10, sig = M / (PI * R * R), K = simpson(function (r) { return 0.5 * w * w * r * r * sig * 2 * PI * r; }, 0, R); t('Q11: ∫½v²dm sul disco: 25 J', vicino(K, 25, 1e-9) && giusta('b7-Q11') === '25 J'); })();
t('Q12: W = ∫τ dθ su 6π rad = 113 J', vicino(simpson(function () { return 6; }, 0, 6 * PI), 113.1, 1e-3) && giusta('b7-Q12') === '113 J');
(function () { var L = 1, rod = { m: 1, r: function (q) { return [L / 2 * cos(q[0]), L / 2 * sin(q[0])]; }, I: L * L / 12, ang: function (q) { return q[0]; } }, f = lagrange([rod]);
 var a0 = -f(0, [0, 0])[1], fin = rk4Fino(f, [0, 0], 1e-4, function (s) { return s[0] <= -PI / 2; }).y;
 t('Q13: asta lasciata orizzontale (Lagrange): α = 14,7 rad/s²', vicino(a0, 14.715, 1e-4) && giusta('b7-Q13') === '14,7 rad/s²', a0);
 t('Q14: estremo libero in verticale (simulato): 5,42 m/s', vicino(Math.abs(fin[1]) * L, 5.425, 1e-3) && giusta('b7-Q14') === '5,42 m/s', fin[1]); })();

/* ---------- scheda cap. 9 ---------- */
(function () { var k = 0.2, tt = 2.5, R = 0.65 / (2 * k * tt), pos = function (s) { var ph = k * s * s; return [R * cos(ph), R * sin(ph)]; }, h = 1e-4, p0 = pos(tt), pp = pos(tt + h), pm = pos(tt - h);
 var a = Math.hypot((pp[0] - 2 * p0[0] + pm[0]) / (h * h), (pp[1] - 2 * p0[1] + pm[1]) / (h * h)); scelta('b7-S9.1', { '0,70 m/s²': 0.70, '0,65 m/s²': 0.65, '0,26 m/s²': 0.26, '0,91 m/s²': 0.91 }, a, 1e-2); })();
(function () { var phi = function (s) { return 6 * s - 2 * s * s * s; }, w = function (s) { return (phi(s + 1e-6) - phi(s - 1e-6)) / 2e-6; }, ts = bis(w, 0.1, 2), wm = phi(ts) / ts, am = (w(ts) - w(0)) / ts, af = (w(ts + 1e-4) - w(ts - 1e-4)) / 2e-4;
 scelta('b7-S9.2a', { '4 rad/s e −6 rad/s²': [4, -6], '6 rad/s e −12 rad/s²': [6, -12], '3 rad/s e −6 rad/s²': [3, -6], '4 rad/s e −12 rad/s²': [4, -12] }, [wm, am], 1e-4);
 scelta('b7-S9.2b', { '−12 rad/s²': -12, '−6 rad/s²': -6, '0': 0, '−18 rad/s²': -18 }, af, 1e-4); })();
formule('b7-S9.3', {
 'φ = (ω₀/a)(1 − e^(−at)), ω = ω₀e^(−at)': function (p) { return [p.w / p.a * (1 - Math.exp(-p.a * p.t)), p.w * Math.exp(-p.a * p.t)]; },
 'φ = ω₀t − aω₀t²/2, ω = ω₀(1 − at)': function (p) { return [p.w * p.t - p.a * p.w * p.t * p.t / 2, p.w * (1 - p.a * p.t)]; },
 'φ = (ω₀/a)e^(−at), ω = −ω₀e^(−at)': function (p) { return [p.w / p.a * Math.exp(-p.a * p.t), -p.w * Math.exp(-p.a * p.t)]; },
 'φ = (ω₀/a)(1 − e^(−at)), ω = ω₀(1 − e^(−at))': function (p) { return [p.w / p.a * (1 - Math.exp(-p.a * p.t)), p.w * (1 - Math.exp(-p.a * p.t))]; }
}, function () { return { w: rnd(1, 10), a: rnd(0.2, 2), t: rnd(0.2, 3) }; }, function (p) { var y = rk4(function (_, s) { return [p.w - p.a * s[0]]; }, [0], 0, p.t, 2000); return [y[0], p.w - p.a * y[0]]; });
(function () { var k = 2e-2, ang = function (tt) { var y = rk4(function (s) { return [s, k * s]; }.bind(null), [0], 0, 1, 1); return 0; };
 var w = function (tt) { return rk4(function (s) { return [k * s]; }, [0], 0, tt, 400)[0]; }; // ω integrata da α = kt
 var tt = bis(function (x) { return Math.atan2(w(x) * w(x), k * x) - 60 * RAD; }, 0.5, 30);
 scelta('b7-S9.4', { 'circa 7,0 s': 7.0, 'circa 4,9 s': 4.9, 'circa 5,6 s': 5.6, 'circa 3,7 s': 3.7 }, tt, 1e-2); })();
formule('b7-S9.5', {
 'T = √(14R(π − 2α)/(5g sin α))': function (p) { return S(14 * p.R * (PI - 2 * p.al) / (5 * G * sin(p.al))); }, 'T = √(14Rπ/(5g sin α))': function (p) { return S(14 * p.R * PI / (5 * G * sin(p.al))); },
 'T = √(2R(π − 2α)/(g sin α))': function (p) { return S(2 * p.R * (PI - 2 * p.al) / (G * sin(p.al))); }, 'T = √(7R(π − 2α)/(5g sin α))': function (p) { return S(7 * p.R * (PI - 2 * p.al) / (5 * G * sin(p.al))); }
}, function () { return { R: rnd(0.05, 0.5), al: rnd(0.1, 1.2) }; }, function (p) { // sfera che rotola (Lagrange, s lungo il piano); A(s) = C + R(−sin θ û − cos θ n̂), θ = s/R: v_A = A'(s)·ṡ, si cerca quando la componente verticale di A'(s) torna a zero
 var f = lagrange([{ m: 1, r: function (q) { return [q[0] * cos(p.al), -q[0] * sin(p.al)]; }, I: 0.4 * p.R * p.R, ang: function (q) { return -q[0] / p.R; } }]);
 var u = [cos(p.al), -sin(p.al)], nn = [sin(p.al), cos(p.al)], Ay = function (s) { var th = s / p.R; return s * u[1] + p.R * nn[1] - p.R * sin(th) * u[1] - p.R * cos(th) * nn[1]; };
 return rk4Fino(f, [0, 0], 2e-3 * S(p.R / G), function (s, tt) { return tt > 1e-2 * S(p.R / G) && (Ay(s[0] + 1e-7) - Ay(s[0] - 1e-7)) <= 0; }).t;
}, 2e-4, 6);
(function () { // disco forato: griglia
 var R = 1, n = 1500, h = 2 * R / n, m = 0, sx = 0, Ix = 0;
 for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { var x = -R + (i + 0.5) * h, y = -R + (j + 0.5) * h; if (x * x + y * y > R * R) continue; if ((x + R / 2) * (x + R / 2) + y * y < R * R / 4) continue; m++; sx += x; Ix += x * x + y * y; }
 var xc = sx / m, Icm = (Ix / m - xc * xc);
 scelta('b7-S9.6', { '37/72 mR² ≈ 0,150 kg·m²': 37 / 72, '13/24 mR² ≈ 0,158 kg·m²': 13 / 24, '1/2 mR² ≈ 0,146 kg·m²': 0.5, '15/32 mR² ≈ 0,137 kg·m²': 15 / 32 }, Icm, 3e-3);
 t('S9.6: valore numerico 0,150 kg·m²', vicino(Icm * 7.3 * 0.04, 0.150, 5e-3));
})();
(function () { var a = 1, k = 1, M = simpson(function (r) { return k / r * 4 * PI * r * r; }, 1e-9, a), I = simpson(function (r) { return (2 / 3) * 4 * PI * k * r * r * r; }, 0, a);
 scelta('b7-S9.7a', { 'I = Ma²/3': 1 / 3, 'I = 2Ma²/5': 0.4, 'I = Ma²/2': 0.5, 'I = 2Ma²/9': 2 / 9 }, I / (M * a * a), 1e-6);
 var Me = 5e24, Re = 6e6, Ie = (I / M) * Me * Re * Re, T = 86400, w = 2 * PI / T, K = 0.5 * Ie * w * w, w2 = S(2 * (K - 3e19) / Ie), dT = 2 * PI / w2 - T;
 scelta('b7-S9.7b', { 'circa 8,2·10⁻⁶ s': 8.2e-6, 'circa 4,1·10⁻⁶ s': 4.1e-6, 'circa 6,8·10⁻⁶ s': 6.8e-6, 'circa 1,6·10⁻⁵ s': 1.6e-5 }, dT, 3e-2); })();
(function () { var R = 1, I = simpson(function (r) { return simpson(function (ph) { var y = r * sin(ph); return y * y * r / PI; }, 0, 2 * PI, 200); }, 0, R, 200); scelta('b7-S9.8', { 'mR²/4': 0.25, 'mR²/2': 0.5, 'mR²': 1, 'mR²/12': 1 / 12 }, I, 1e-6); })();
function atwood(p) { return lagrange([{ m: p.m1, r: function (q) { return [-p.R, p.R * q[0]]; } }, { m: p.m2, r: function (q) { return [p.R, -p.R * q[0]]; } }, { m: p.m, r: function () { return [0, 0]; }, I: 0.5 * p.m * p.R * p.R, ang: function (q) { return q[0]; } }], { g: p.g }); }
function genAt() { var m1 = rnd(0.5, 3); return { m1: m1, m2: m1 + rnd(0.2, 3), m: rnd(0.2, 4), R: rnd(0.05, 0.4), g: G }; }
formule('b7-S9.10a', {
 'α = g(m₂ − m₁)/(R(m/2 + m₁ + m₂))': function (p) { return G * (p.m2 - p.m1) / (p.R * (p.m / 2 + p.m1 + p.m2)); }, 'α = g(m₂ − m₁)/(R(m + m₁ + m₂))': function (p) { return G * (p.m2 - p.m1) / (p.R * (p.m + p.m1 + p.m2)); },
 'α = g(m₂ − m₁)/(R(m₁ + m₂))': function (p) { return G * (p.m2 - p.m1) / (p.R * (p.m1 + p.m2)); }, 'α = g(m₂ − m₁)/(R(m/4 + m₁ + m₂))': function (p) { return G * (p.m2 - p.m1) / (p.R * (p.m / 4 + p.m1 + p.m2)); }
}, genAt, function (p) { return atwood(p)(0, [0, 0])[1]; });
formule('b7-S9.10b', {
 'T₁/T₂ = m₁(m/2 + 2m₂)/(m₂(m/2 + 2m₁))': function (p) { return p.m1 * (p.m / 2 + 2 * p.m2) / (p.m2 * (p.m / 2 + 2 * p.m1)); }, 'T₁/T₂ = 1': function () { return 1; },
 'T₁/T₂ = m₁/m₂': function (p) { return p.m1 / p.m2; }, 'T₁/T₂ = m₁(m + 2m₂)/(m₂(m + 2m₁))': function (p) { return p.m1 * (p.m + 2 * p.m2) / (p.m2 * (p.m + 2 * p.m1)); }
}, genAt, function (p) { var a = p.R * atwood(p)(0, [0, 0])[1]; return p.m1 * (G + a) / (p.m2 * (G - a)); });
formule('b7-S9.11', {
 'W = −μm₁g²τ²(m₂ − μm₁)/(m + 2(m₁ + m₂))': function (p) { return -p.mu * p.m1 * G * G * p.tau * p.tau * (p.m2 - p.mu * p.m1) / (p.m + 2 * (p.m1 + p.m2)); },
 'W = −μm₁g²τ²(m₂ − μm₁)/(2m + 2(m₁ + m₂))': function (p) { return -p.mu * p.m1 * G * G * p.tau * p.tau * (p.m2 - p.mu * p.m1) / (2 * p.m + 2 * (p.m1 + p.m2)); },
 'W = −μm₁g²τ²(m₂ − μm₁)/(2(m₁ + m₂))': function (p) { return -p.mu * p.m1 * G * G * p.tau * p.tau * (p.m2 - p.mu * p.m1) / (2 * (p.m1 + p.m2)); },
 'W = −μm₁g²τ²m₂/(m + 2(m₁ + m₂))': function (p) { return -p.mu * p.m1 * G * G * p.tau * p.tau * p.m2 / (p.m + 2 * (p.m1 + p.m2)); }
}, function () { var m1 = rnd(0.5, 3), mu = rnd(0.05, 0.5); return { m1: m1, mu: mu, m2: mu * m1 + rnd(0.3, 3), m: rnd(0.2, 3), R: 0.1, tau: rnd(0.3, 2) }; }, function (p) { // q = angolo della carrucola; attrito come forza generalizzata, lavoro integrato
 var f = lagrange([{ m: p.m1, r: function (q) { return [p.R * q[0], 0]; } }, { m: p.m2, r: function (q) { return [0, -p.R * q[0]]; } }, { m: p.m, r: function () { return [0, 0]; }, I: 0.5 * p.m * p.R * p.R, ang: function (q) { return q[0]; } }],
  { Q: function (q, qd) { return [-p.mu * p.m1 * G * p.R * Math.sign(qd[0])]; } });
 var g2 = function (tt, s) { var d = f(tt, s.slice(0, 2)); return d.concat([-p.mu * p.m1 * G * p.R * Math.abs(s[1])]); };
 return rk4(g2, [0, 1e-12, 0], 0, p.tau, 2000)[2];
});
formule('b7-S9.12', {
 'F = (g + a)(m₃(m₃ + 3(m₁ + m₂)) + 8m₁m₂)/(m₃ + 2(m₁ + m₂))': function (p) { return (G + p.a) * (p.m3 * (p.m3 + 3 * (p.m1 + p.m2)) + 8 * p.m1 * p.m2) / (p.m3 + 2 * (p.m1 + p.m2)); },
 'F = (g + a)(m₁ + m₂ + m₃)': function (p) { return (G + p.a) * (p.m1 + p.m2 + p.m3); },
 'F = g(m₃(m₃ + 3(m₁ + m₂)) + 8m₁m₂)/(m₃ + 2(m₁ + m₂))': function (p) { return G * (p.m3 * (p.m3 + 3 * (p.m1 + p.m2)) + 8 * p.m1 * p.m2) / (p.m3 + 2 * (p.m1 + p.m2)); },
 'F = (g + a)(m₃ + 4m₁m₂/(m₁ + m₂))': function (p) { return (G + p.a) * (p.m3 + 4 * p.m1 * p.m2 / (p.m1 + p.m2)); }
}, function () { var m1 = rnd(0.5, 3); return { m1: m1, m2: m1 + rnd(0.2, 3), m3: rnd(0.2, 4), a: rnd(0.5, 5) }; }, function (p) { // moto relativo con g + a (riferimento dell'ascensore), poi F = Σ m(g + a_suolo)
 var al = atwood({ m1: p.m1, m2: p.m2, m: p.m3, R: 0.1, g: G + p.a })(0, [0, 0])[1], ar = 0.1 * al;
 return p.m3 * (G + p.a) + p.m1 * (G + p.a + ar) + p.m2 * (G + p.a - ar);
});
(function () { var sol = risolvi([[1, -1], [0, 0]].map(function (r, i) { return i ? [-0.5, 0] : r; }), [0, 0]); // segnaposto non usato
 var m = 1, w = 2, F2 = 5, a = 0.2, F1 = F2 - m * w, L = bis(function (L) { return F1 * L / 2 - F2 * (L / 2 - a); }, 0.3, 10);
 scelta('b7-S9.13', { '1 m': 1, '0,4 m': 0.4, '0,6 m': 0.6, '2 m': 2 }, L, 1e-6); })();
(function () { var M = 100, L = 1, mu = 0.8, Ft = mu * M * G, Fr = bis(function (F) { return F * L - M * G * L / 2; }, 0, 2000);
 scelta('b7-S9.14a', { 'non trasla fino a 785 N, non ruota fino a 490,5 N': [785, 490.5], 'non trasla fino a 490,5 N, non ruota fino a 785 N': [490.5, 785], 'non trasla fino a 785 N, non ruota fino a 981 N': [785, 981], 'non trasla fino a 981 N, non ruota fino a 490,5 N': [981, 490.5] }, [Ft, Fr], 1e-3);
 var Mreaz = -(200 * L - M * G * L / 2); // momenti rispetto allo spigolo: F·L (ribalta) − mgL/2 (raddrizza) + M_reaz = 0
 scelta('b7-S9.14c', { '290,5 N·m': 290.5, '490,5 N·m': 490.5, '200 N·m': 200, '690,5 N·m': 690.5 }, Mreaz, 1e-4);
 var n = 400, h = L / n, Ie = 0; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { var x = (i + 0.5) * h, y = (j + 0.5) * h; Ie += (x * x + y * y) * M / (n * n); } // spigolo nell'origine
 scelta('b7-S9.14d', { '1,64 rad/s²': 1.64, '3,29 rad/s²': 3.29, '1,10 rad/s²': 1.10, '0,66 rad/s²': 0.66 }, (600 * L - M * G * L / 2) / Ie, 5e-3); })();
(function () { // aste saldate: momento rispetto ad A di centrifuga e peso sull'asta di rame (orizzontale a profondità L/2)
 var bene = true; [[1, 0.3, 2], [2, 1.5, 0.5], [0.7, 0.1, 3]].forEach(function (c) { var L = c[0], l = c[1], mr = c[2], lam = mr / l;
  var w = bis(function (w) { return simpson(function (s) { return lam * w * w * s * (L / 2) - lam * G * s; }, 0, l, 200); }, 0.1, 50); if (!vicino(w, S(2 * G / L), 1e-6)) bene = false; });
 t('S9.15: ω dall\'equilibrio dei momenti integrati sull\'asta di rame = √(2g/L), qualunque rame', bene && giusta('b7-S9.15') === 'ω = √(2g/L)'); })();
(function () { var L = 0.9, a = 0.6, f = lagrange([{ m: 1, r: function (q) { return [L / 2 * cos(q[0]), L / 2 * sin(q[0])]; }, I: L * L / 12, ang: function (q) { return q[0]; } }], { g: 0, U: function (q) { return -1 * a * L / 2 * cos(q[0]); } });
 // forza apparente −ma lungo −x… la porta parte perpendicolare (θ = π/2) e si chiude a θ = 0: U = m a x_cm
 var r = rk4Fino(f, [PI / 2 - 1e-9, 0], 1e-4, function (s) { return s[0] <= 0; }); scelta('b7-S9.16', { '1,27 m/s': 1.27, '0,73 m/s': 0.73, '1,04 m/s': 1.04, '2,20 m/s': 2.20 }, Math.abs(r.y[1]) * L, 5e-3); })();
formule('b7-S9.17', {
 'ω = √(6F sin φ/(mD))': function (p) { return S(6 * p.F * sin(p.ph) / (p.m * p.D)); }, 'ω = √(3F sin φ/(mD))': function (p) { return S(3 * p.F * sin(p.ph) / (p.m * p.D)); },
 'ω = √(6Fφ/(mD))': function (p) { return S(6 * p.F * p.ph / (p.m * p.D)); }, 'ω = √(6F(1 − cos φ)/(mD))': function (p) { return S(6 * p.F * (1 - cos(p.ph)) / (p.m * p.D)); }
}, function () { return { F: rnd(1, 20), m: rnd(0.5, 5), D: rnd(0.3, 2), ph: rnd(0.2, 1.4) }; }, function (p) { // I φ̈ = momento di F (direzione fissa ⟂ alla posizione iniziale) = F D cos φ
 return rk4Fino(function (_, s) { return [s[1], p.F * p.D * cos(s[0]) / (p.m * p.D * p.D / 3)]; }, [0, 0], 1e-4, function (s) { return s[0] >= p.ph; }).y[1];
}, 2e-4);
formule('b7-S9.18a', {
 'V = √(ρ_M s²g/(ρ_A h))': function (p) { return S(p.rM * p.s * p.s * G / (p.rA * p.h)); }, 'V = √(2ρ_M s²g/(ρ_A h))': function (p) { return S(2 * p.rM * p.s * p.s * G / (p.rA * p.h)); },
 'V = √(ρ_M s g/ρ_A)': function (p) { return S(p.rM * p.s * G / p.rA); }, 'V = √(ρ_M s²g/(2ρ_A h))': function (p) { return S(p.rM * p.s * p.s * G / (2 * p.rA * p.h)); }
}, function () { return { rM: rnd(1000, 2500), rA: rnd(1, 1.3), s: rnd(0.1, 0.5), h: rnd(1, 4) }; }, function (p) { // momenti rispetto allo spigolo: pressione ρ_A V² integrata sull'altezza contro il peso
 return bis(function (V) { return simpson(function (z) { return p.rA * V * V * z; }, 0, p.h, 100) - p.rM * G * p.h * p.s * p.s / 2; }, 0.1, 1e4);
});
formule('b7-S9.18b', { 'μ = s/h': function (p) { return p.s / p.h; }, 'μ = h/s': function (p) { return p.h / p.s; }, 'μ = s/(2h)': function (p) { return p.s / (2 * p.h); }, 'μ = 2s/h': function (p) { return 2 * p.s / p.h; } },
 function () { return { rM: rnd(1000, 2500), rA: rnd(1, 1.3), s: rnd(0.1, 0.5), h: rnd(1, 4) }; }, function (p) { var V2 = p.rM * G * p.s * p.s / (p.rA * p.h); return p.rA * V2 * p.h / (p.rM * G * p.h * p.s); });
(function () { // asta che ruota attorno al piede: N = m(g + a_y), a_y del CM per derivate numeriche lungo il moto
 var L = 1, rod = { m: 1, r: function (q) { return [L / 2 * sin(q[0]), L / 2 * cos(q[0])]; }, I: L * L / 12, ang: function (q) { return -q[0]; } }, f = lagrange([rod]);
 var s = rk4Fino(f, [1e-6, 0], 1e-3, function (s) { return s[0] > 0.5; }).y, best = 1e9, cb = 0; // poi passo passo: N = m(g + a_y) non diventa negativa, tocca zero (N = ¼mg(3cos θ − 1)²)
 for (var i = 0; i < 20000 && s[0] < 1.5; i++) { var N = G + accCM(f, rod, s)[1]; if (N < best) { best = N; cb = cos(s[0]); } s = rk4(f, s, 0, 2e-4, 1); }
 t('S9.19: la normale minima simulata vale circa 0', Math.abs(best) < 1e-3 * G, best);
 scelta('b7-S9.19', { 'cos θ = 1/3': 1 / 3, 'cos θ = 2/3': 2 / 3, 'cos θ = 3/5': 0.6, 'cos θ = 1/2': 0.5 }, cb, 2e-3); })();
(function () { // scala: q = α (angolo col pavimento); CM su (L/2 cos α, L/2 sin α); reazione del muro = m ẍ_cm
 var L = 1, sc = { m: 1, r: function (q) { return [L / 2 * cos(q[0]), L / 2 * sin(q[0])]; }, I: L * L / 12, ang: function (q) { return q[0]; } }, f = lagrange([sc]);
 // a) equilibrio: forze orizzontali (solo muro) e momenti ⇒ accelerazione nulla solo a 0 o π/2
 var eq = [0.3, 0.8, 1.2].every(function (a0) { return Math.abs(f(0, [a0, 0])[1]) > 0.1; }) && Math.abs(f(0, [PI / 2, 0])[1]) < 1e-6;
 t('S9.20a: con muro e pavimento lisci nessun angolo intermedio è di equilibrio', eq && giusta('b7-S9.20a') === 'solo α₀ = 0 (sdraiata) e α₀ = π/2 (verticale, instabile)');
 t('S9.20b: il CM resta a distanza L/2 dall\'origine', vicino(Math.hypot.apply(null, sc.r([0.7])), L / 2, 1e-12) && giusta('b7-S9.20b') === 'un arco della circonferenza di raggio L/2 centrata nell\'origine');
 var a0 = 1.1, fin = rk4Fino(f, [a0, 0], 1e-4, function (s) { return s[0] <= 0; }).y, vPiede = Math.abs(L * sin(fin[0]) * fin[1]), vMuro = Math.abs(L * cos(fin[0]) * fin[1]);
 t('S9.20c: velocità simulate a terra (contatto mantenuto): piede 0, estremo sul muro √(3gL sin α₀)', vPiede < 1e-6 && vicino(vMuro, S(3 * G * L * sin(a0)), 1e-4) && giusta('b7-S9.20c') === 'piede 0, estremo sul muro √(3gL sin α₀)', vMuro);
 var mid = rk4Fino(f, [a0, 0], 1e-4, function (s) { return s[0] <= 0.6; }).y, vcm = L / 2 * Math.abs(mid[1]);
 var opsD = { 'v_cm = ½√(3gL(sin α₀ − sin α))': 0.5 * S(3 * G * L * (sin(a0) - sin(0.6))), 'v_cm = √(gL(sin α₀ − sin α))': S(G * L * (sin(a0) - sin(0.6))), 'v_cm = ½√(2gL(sin α₀ − sin α))': 0.5 * S(2 * G * L * (sin(a0) - sin(0.6))), 'v_cm = √(3gL(sin α₀ − sin α))': S(3 * G * L * (sin(a0) - sin(0.6))) };
 scelta('b7-S9.20d', opsD, vcm, 1e-4);
 [PI / 2 - 1e-6, 1.1, 0.7].forEach(function (a0) { var r = rk4Fino(f, [a0, 0], 1e-4, function (s, tt) { return tt > 1e-3 && accCM(f, sc, s)[0] <= 0; }); var rap = sin(r.y[0]) / sin(a0);
  t('S9.20f: reazione del muro simulata si annulla a sin α = (2/3) sin α₀ (α₀ = ' + a0.toFixed(2) + ')', vicino(rap, 2 / 3, 1e-3) && giusta('b7-S9.20f') === 'si stacca quando sin α = (2/3) sin α₀', rap); });
})();
(function () { // cubo sullo spigolo: forza sull'asse = m a_cm − m g, |N| lungo il moto simulato
 var L = 1, d = L / S(2), cubo = { m: 1, r: function (q) { return [d * sin(q[0]), d * cos(q[0])]; }, I: L * L / 6, ang: function (q) { return -q[0]; } }, f = lagrange([cubo]);
 var s = [1e-7, 0], best = 1e9, cb = 0, mx = 0, h = 2e-3;
 for (var i = 0; i < 20000 && s[0] < PI - 1e-3; i++) { var a = accCM(f, cubo, s), N = Math.hypot(a[0], a[1] + G); if (s[0] > 0.2 && N < best) { best = N; cb = cos(s[0]); } mx = Math.max(mx, N); s = rk4(f, s, 0, h, 1); }
 t('S9.21: |N| minimo simulato a cos θ = 20/33 (≈ 0,2 mg), massimo ≈ 4mg in fondo', vicino(cb, 20 / 33, 3e-3) && vicino(best / G, 0.1994, 5e-3) && mx / G > 3.9 && giusta('b7-S9.21') === 'cos θ = 20/33', cb + ' ' + best / G + ' ' + mx / G);
 var th = 1.0, a2 = accCM(f, cubo, [th, S(3 * G / d * (1 - cos(th)) * 0 + 2 * 1 * G * d * (1 - cos(th)) / (L * L / 6 + d * d))]), Ny = a2[1] + G;
 t('S9.21: la seconda componente della scheda è Ny (verticale)', vicino(Ny, 0.25 * G * Math.pow(3 * cos(th) - 1, 2), 1e-3), Ny / G);
})();
formule('b7-S9.22', {
 'cos θ = 3g/(2ω²L)': function (p) { return 3 * G / (2 * p.w * p.w * p.L); }, 'cos θ = g/(ω²L)': function (p) { return G / (p.w * p.w * p.L); },
 'cos θ = 2g/(ω²L)': function (p) { return 2 * G / (p.w * p.w * p.L); }, 'cos θ = 3g/(ω²L)': function (p) { return 3 * G / (p.w * p.w * p.L); }
}, function () { var L = rnd(0.3, 2); return { L: L, w: S(3 * G / L) * rnd(1.3, 3) }; }, function (p) { // equilibrio dei momenti (riferimento rotante) integrati lungo la sbarra
 var th = bis(function (th) { return simpson(function (s) { return p.w * p.w * s * sin(th) * s * cos(th) - G * s * sin(th); }, 0, p.L, 200); }, 0.01, PI / 2 - 1e-6); return cos(th);
}, 1e-5);
formule('b7-S9.23', {
 'N = 3Mmg cos θ[−2m(sin θ₀ − sin θ) + sin θ(m + 3M sin²θ)]/(2(m + 3M sin²θ)²)': function (p) { var s = sin(p.th), D = p.m + 3 * p.M * s * s; return 3 * p.M * p.m * G * cos(p.th) * (-2 * p.m * (sin(p.t0) - s) + s * D) / (2 * D * D); },
 'N = 3Mmg cos θ[−2m(sin θ₀ − sin θ) + sin θ(m + 3M sin²θ)]/(2(m + 3M sin²θ))': function (p) { var s = sin(p.th), D = p.m + 3 * p.M * s * s; return 3 * p.M * p.m * G * cos(p.th) * (-2 * p.m * (sin(p.t0) - s) + s * D) / (2 * D); },
 'N = 3Mmg cos θ[2m(sin θ₀ − sin θ) + sin θ(m + 3M sin²θ)]/(2(m + 3M sin²θ)²)': function (p) { var s = sin(p.th), D = p.m + 3 * p.M * s * s; return 3 * p.M * p.m * G * cos(p.th) * (2 * p.m * (sin(p.t0) - s) + s * D) / (2 * D * D); },
 'N = Mmg cos θ sin θ/(m + 3M sin²θ)': function (p) { var s = sin(p.th); return p.M * p.m * G * cos(p.th) * s / (p.m + 3 * p.M * s * s); }
}, function () { var t0 = rnd(0.3, 1.3); return { m: rnd(0.5, 3), M: rnd(0.5, 5), L: rnd(0.5, 2), t0: t0, th: t0 * rnd(0.5, 0.95) }; }, function (p) {
 var cubo = { m: p.M, r: function (q) { return [p.L * cos(q[0]), 0]; } }, f = lagrange([{ m: p.m, r: function (q) { return [p.L / 2 * cos(q[0]), p.L / 2 * sin(q[0])]; }, I: p.m * p.L * p.L / 12, ang: function (q) { return q[0]; } }, cubo]);
 var r = rk4Fino(f, [p.t0, 0], 1e-4, function (s) { return s[0] <= p.th; }); return p.M * accCM(f, cubo, r.y)[0];
}, 2e-4, 6);
formule('b7-S9.24', {
 'V_A = 2 sin θ √(3gl(sin θ₀ − sin θ)/(1 + 3sin²θ))': function (p) { var s = sin(p.th); return 2 * s * S(3 * G * p.l * (sin(PI / 3) - s) / (1 + 3 * s * s)); },
 'V_A = 2 sin θ √(3gl(sin θ₀ − sin θ))': function (p) { var s = sin(p.th); return 2 * s * S(3 * G * p.l * (sin(PI / 3) - s)); },
 'V_A = sin θ √(3gl(sin θ₀ − sin θ)/(1 + 3sin²θ))': function (p) { var s = sin(p.th); return s * S(3 * G * p.l * (sin(PI / 3) - s) / (1 + 3 * s * s)); },
 'V_A = 2 sin θ √(gl(sin θ₀ − sin θ)/(1 + 3sin²θ))': function (p) { var s = sin(p.th); return 2 * s * S(G * p.l * (sin(PI / 3) - s) / (1 + 3 * s * s)); }
}, function () { return { l: rnd(0.2, 1.5), th: rnd(0.2, 1.0) }; }, function (p) { var l = p.l, f = lagrange([{ m: 1, r: function (q) { return [l / 2 * cos(q[0]), l / 2 * sin(q[0])]; }, I: l * l / 12, ang: function (q) { return q[0]; } }, { m: 1, r: function (q) { return [1.5 * l * cos(q[0]), l / 2 * sin(q[0])]; }, I: l * l / 12, ang: function (q) { return -q[0]; } }]);
 var r = rk4Fino(f, [PI / 3, 0], 1e-4, function (s) { return s[0] <= p.th; }); return Math.abs(2 * l * sin(r.y[0]) * r.y[1]);
}, 2e-4, 6);
(function () { var H = 1.3, rod = { m: 1, r: function (q) { return [0, H / 2 * cos(q[0])]; }, I: H * H / 12, ang: function (q) { return q[0]; } }, f = lagrange([rod]);
 var r = rk4Fino(f, [1e-5, 0], 1e-4, function (s) { return s[0] >= PI / 2; }).y; // estremo alto: (H/2 sin θ + x_piede…) il CM non si muove in x: velocità dell'estremo = d/dt (−H/2 sin θ, H cos θ)
 var v = Math.hypot(-H / 2 * cos(r[0]) * r[1], -H * sin(r[0]) * r[1]); scelta('b7-S9.25', { '√(3gH)': S(3 * G * H), '√(2gH)': S(2 * G * H), '√(gH)': S(G * H), '√(6gH)': S(6 * G * H) }, v, 1e-3); })();
(function () { var k = 0.7, w0 = 9, r = rk4Fino(function (_, s) { return [-k * S(Math.max(s[0], 0)), s[0]]; }, [w0, 0], 1e-4, function (s) { return s[0] <= 1e-12; });
 scelta('b7-S9.31', { 'ω₀/3': w0 / 3, 'ω₀/2': w0 / 2, '2ω₀/3': 2 * w0 / 3, 'ω₀/4': w0 / 4 }, r.y[1] / r.t, 2e-3); })();
(function () { // corda sulla carrucola, con m ≪ M: energia (m/M = 1e-4) ⇒ equazione del moto per x
 var M = 1, m = 1e-4, L = 2, R = 0.1, lam = m / L, U = function (x) { return -lam * G * x * x / 2; }, acc = function (x) { return -(U(x + 1e-6) - U(x - 1e-6)) / 2e-6 / (M / 2 + m); };
 var x = 0.7; scelta('b7-S9.37a', { 'α = 2mgx/(MLR)': 2 * m * G * x / (M * L * R), 'α = mgx/(MLR)': m * G * x / (M * L * R), 'α = 2mg/(MR)': 2 * m * G / (M * R), 'α = 2mgx/(MLR²)': 2 * m * G * x / (M * L * R * R) }, acc(x) / R, 1e-3);
 var r = rk4Fino(function (_, s) { return [s[1], acc(s[0])]; }, [L / 10, 0], 0.05, function (s) { return s[0] >= L; }, 1e4), k = S(2 * m * G / (M * L));
 scelta('b7-S9.37b', { 'T = √(ML/(2mg))·ln(10 + 3√11)': Math.log(10 + 3 * S(11)) / k, 'T = √(ML/(2mg))·ln 10': Math.log(10) / k, 'T = √(2L/g)': S(2 * L / G), 'T = √(ML/(mg))·ln(10 + 3√11)': Math.log(10 + 3 * S(11)) * S(M * L / (m * G)) }, r.t, 1e-3); })();
(function () { var R = 0.2, m = 1, f = lagrange([{ m: m, r: function () { return [0, 0]; }, I: 0.5 * m * R * R, ang: function (q) { return q[0]; } }, { m: m, r: function (q) { return [R, -R * (q[0] + q[1])]; }, I: 0.5 * m * R * R, ang: function (q) { return q[1]; } }]);
 var d = f(0, [0, 0, 0, 0]), a = R * (d[2] + d[3]); scelta('b7-S9.47', { '4g/5': 0.8 * G, '2g/3': 2 * G / 3, 'g': G, '2g/5': 0.4 * G }, a, 1e-4); })();
formule('b7-S9.62', {
 'I = (M/6)(3πR³ + 12R²d + 3πRd² + 4d³)/(πR + 2d)': function (p) { return (1 / 6) * (3 * PI * Math.pow(p.R, 3) + 12 * p.R * p.R * p.d + 3 * PI * p.R * p.d * p.d + 4 * Math.pow(p.d, 3)) / (PI * p.R + 2 * p.d); },
 'I = (M/6)(3πR³ + 12R²d + 3πRd² + 4d³)/(πR + d)': function (p) { return (1 / 6) * (3 * PI * Math.pow(p.R, 3) + 12 * p.R * p.R * p.d + 3 * PI * p.R * p.d * p.d + 4 * Math.pow(p.d, 3)) / (PI * p.R + p.d); },
 'I = (M/2)(πR³ + 4R²d + πRd² + d³)/(πR + 2d)': function (p) { return 0.5 * (PI * Math.pow(p.R, 3) + 4 * p.R * p.R * p.d + PI * p.R * p.d * p.d + Math.pow(p.d, 3)) / (PI * p.R + 2 * p.d); },
 'I = MR²/2 + Md²': function (p) { return p.R * p.R / 2 + p.d * p.d; }
}, function () { return { R: rnd(0.3, 1), d: rnd(0.2, 2) }; }, function (p) { // griglia sulla lastra (M = 1): semicerchio sinistro centrato nell'origine, rettangolo [0, d], semicerchio destro centrato in d
 var n = 700, x0 = -p.R, x1 = p.d + p.R, hx = (x1 - x0) / n, hy = 2 * p.R / n, m = 0, I = 0;
 for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { var x = x0 + (i + 0.5) * hx, y = -p.R + (j + 0.5) * hy, dentro = (x >= 0 && x <= p.d) || x * x + y * y <= p.R * p.R || (x - p.d) * (x - p.d) + y * y <= p.R * p.R; if (dentro) { m++; I += x * x + y * y; } }
 return I / m;
}, 3e-3, 4);
(function () { var L = 1, m = 1, lam = function (x) { return x < L / 2 ? 1 : 2; }, n = 4000, mt = simpson(lam, 0, L, n), xc = simpson(function (x) { return x * lam(x); }, 0, L, n) / mt, Ic = simpson(function (x) { return (x - xc) * (x - xc) * lam(x); }, 0, L, n) / mt;
 scelta('b7-S9.63a', { 'x_cm = 7L/12, I_cm = 11mL²/144': [7 / 12, 11 / 144], 'x_cm = 7L/12, I_cm = mL²/12': [7 / 12, 1 / 12], 'x_cm = 2L/3, I_cm = 11mL²/144': [2 / 3, 11 / 144], 'x_cm = 5L/12, I_cm = 5mL²/12': [5 / 12, 5 / 12] }, [xc, Ic], 2e-3);
 // subito dopo il taglio: forze peso e T_B (equilibrio di prima), equazioni del corpo rigido risolte come sistema lineare in a_cm e α
 var TB = m * G * xc / L, sol = risolvi([[m, 0], [0, Ic]], [TB - m * G, TB * (L - xc)]), aB = sol[0] + sol[1] * (L - xc);
 scelta('b7-S9.63c', { '+10g/11': 10 * G / 11, '−g': -G, '−5g/12': -5 * G / 12, '0': 0 }, aB, 2e-3); })();

/* ---------- compiti veri ---------- */
function carrucolaAria(p) { return lagrange([{ m: p.m, r: function (q) { return [0, -p.R * q[0]]; } }, { m: p.M, r: function () { return [0, 0]; }, I: 0.5 * p.M * p.R * p.R, ang: function (q) { return q[0]; } }], { Q: function (q, qd) { return [-p.k * p.R * qd[0] * p.R]; } }); }
function genCA() { return { m: rnd(0.3, 3), M: rnd(0.3, 4), k: rnd(0.2, 3), R: 0.1, t: rnd(0.2, 4) }; }
formule('ex-C1-2425-3a', {
 'a₀ = 2mg/(M + 2m), v_T = mg/k': function (p) { return [2 * p.m * G / (p.M + 2 * p.m), p.m * G / p.k]; }, 'a₀ = g, v_T = mg/k': function (p) { return [G, p.m * G / p.k]; },
 'a₀ = mg/(M + m), v_T = (M + m)g/k': function (p) { return [p.m * G / (p.M + p.m), (p.M + p.m) * G / p.k]; }, 'a₀ = 2mg/(M + 2m), v_T = 2mg/k': function (p) { return [2 * p.m * G / (p.M + 2 * p.m), 2 * p.m * G / p.k]; }
}, genCA, function (p) { var f = carrucolaAria(p), a0 = p.R * f(0, [0, 0])[1], vT = p.R * rk4(f, [0, 0], 0, 60 * (p.M + 2 * p.m) / p.k, 20000)[1]; return [a0, vT]; }, 1e-4);
formule('ex-C1-2425-3c', {
 'v = (mg/k)(1 − e^(−2kt/(M + 2m)))': function (p) { return p.m * G / p.k * (1 - Math.exp(-2 * p.k * p.t / (p.M + 2 * p.m))); }, 'v = (mg/k)(1 − e^(−kt/m))': function (p) { return p.m * G / p.k * (1 - Math.exp(-p.k * p.t / p.m)); },
 'v = (mg/k)(1 − e^(−kt/(M + m)))': function (p) { return p.m * G / p.k * (1 - Math.exp(-p.k * p.t / (p.M + p.m))); }, 'v = (2mg/(M + 2m))t': function (p) { return 2 * p.m * G / (p.M + 2 * p.m) * p.t; }
}, genCA, function (p) { return p.R * rk4(carrucolaAria(p), [0, 0], 0, p.t, 4000)[1]; });
formule('ex-C1-2425-3d', {
 'y = (mg/k)[t − ((M + 2m)/(2k))(1 − e^(−2kt/(M + 2m)))]': function (p) { var tau = (p.M + 2 * p.m) / (2 * p.k); return p.m * G / p.k * (p.t - tau * (1 - Math.exp(-p.t / tau))); },
 'y = (mg/k)t': function (p) { return p.m * G / p.k * p.t; },
 'y = (mg/k)[t + ((M + 2m)/(2k))(1 − e^(−2kt/(M + 2m)))]': function (p) { var tau = (p.M + 2 * p.m) / (2 * p.k); return p.m * G / p.k * (p.t + tau * (1 - Math.exp(-p.t / tau))); },
 'y = (mg/(M + 2m))t²': function (p) { return p.m * G / (p.M + 2 * p.m) * p.t * p.t; }
}, genCA, function (p) { return p.R * rk4(carrucolaAria(p), [0, 0], 0, p.t, 4000)[0]; });
(function () { // semisfera cava: CM per integrazione a strati, poi soglia di ribaltamento attorno al bordo
 var R = 1, zc = simpson(function (z) { var e = R * R - z * z, i = Math.max(0, R * R / 4 - z * z); return z * PI * (e - i); }, 0, R, 4000) / simpson(function (z) { return PI * (R * R - z * z - Math.max(0, R * R / 4 - z * z)); }, 0, R, 4000);
 var a = bis(function (a) { return a * zc - G * R; }, 0.1, 100);
 scelta('ex-C1-2223-2', { 'a = 112g/45 ≈ 2,49g': 112 * G / 45, 'a = 8g/3 ≈ 2,67g': 8 * G / 3, 'a = 2g': 2 * G, 'a = 45g/112 ≈ 0,40g': 45 * G / 112 }, a, 2e-3); })();
(function () { // tuffatore: rotazione attorno ai piedi; forza lungo il corpo dal moto del CM; poi volo libero
 var L = 2, rod = { m: 1, r: function (q) { return [L / 2 * sin(q[0]), L / 2 * cos(q[0])]; }, I: L * L / 12, ang: function (q) { return -q[0]; } }, f = lagrange([rod]);
 var assiale = function (s) { var a = accCM(f, rod, s), u = [sin(s[0]), cos(s[0])]; return (a[0] * u[0] + (a[1] + G) * u[1]); }; // componente lungo il corpo (verso la testa) della forza dei piedi
 var r = rk4Fino(f, [1e-6, 0], 1e-4, function (s) { return assiale(s) <= 0; }), th0 = r.y[0], w0 = r.y[1];
 scelta('ex-A2-2122-2a', { 'cos θ = 3/5 (θ ≈ 53,1°)': 0.6, 'cos θ = 1/3 (θ ≈ 70,5°)': 1 / 3, 'cos θ = 2/3 (θ ≈ 48,2°)': 2 / 3, 'cos θ = 1/2 (θ = 60°)': 0.5 }, cos(th0), 1e-3);
 var c = rod.r([th0]), vc = [L / 2 * cos(th0) * w0, -L / 2 * sin(th0) * w0], tt = (PI - th0) / w0, ycm = c[1] + vc[1] * tt - G * tt * tt / 2, h = -(ycm - L / 2); // testa L/2 sotto il CM
 scelta('ex-A2-2122-2b', { 'circa 6,26 m': 6.26, 'circa 3,13 m': 3.13, 'circa 4,00 m': 4.0, 'circa 8,90 m': 8.9 }, h, 2e-3); })();
(function () { // frenata: per ogni H, massima a compatibile con i due vincoli (bisezione), poi massimo su H
 var L = 1.2, mu = 0.8, m = 1, amax = function (H) { return bis(function (a) { var N1 = m * G / 2 + m * a * H / L, N2 = m * G - N1; return (m * a <= mu * N1 && N2 >= 0) ? -1 : 1; }, 0, 50); };
 var Hb = argmax(amax, 0.05, 3, 600); scelta('ex-A7-2122-2', { 'H = L/(2μs), a = μs g': [L / (2 * mu), mu * G], 'H = L/μs, a = μs g/2': [L / mu, mu * G / 2], 'H = L/(2μs), a = μs g/2': [L / (2 * mu), mu * G / 2], 'qualunque H piccola, a = μs g': [0, mu * G] }, [Hb, amax(Hb)], 2e-3); })();
(function () { var L = 1.5, M = 2, K = [[simpson(function (x) { return x * x * x; }, 0, L), L], [simpson(function (x) { return (L - x) * (L - x) * x * x * x; }, 0, L), simpson(function (x) { return (L - x) * (L - x); }, 0, L)]], sol = risolvi(K, [M, M * L * L / 10]);
 scelta('ex-A5-2223-1', { 'a = 7M/(2L⁴), b = M/(8L)': [7 * M / (2 * Math.pow(L, 4)), M / (8 * L)], 'a = M/(8L⁴), b = 7M/(2L)': [M / (8 * Math.pow(L, 4)), 7 * M / (2 * L)], 'a = 7M/(2L⁴), b = M/L': [7 * M / (2 * Math.pow(L, 4)), M / L], 'a = 4M/L⁴, b = 0': [4 * M / Math.pow(L, 4), 0] }, sol, 1e-6); })();
(function () { var L = 0.8, t0 = 1.0, f = lagrange([{ m: 1, r: function (q) { return [-L / 2 * cos(q[0]), L / 2 * sin(q[0])]; }, I: L * L / 12, ang: function (q) { return q[0]; } }, { m: 1, r: function (q) { return [L / 2 * cos(q[0]), L / 2 * sin(q[0])]; }, I: L * L / 12, ang: function (q) { return -q[0]; } }]);
 var r = rk4Fino(f, [t0, 0], 1e-4, function (s) { return s[0] <= 0; }).y, VA = Math.abs(L * cos(r[0]) * r[1]);
 scelta('ex-A5-2223-2', { 'V_A = √(3gL sin θ₀)': S(3 * G * L * sin(t0)), 'V_A = √(2gL sin θ₀)': S(2 * G * L * sin(t0)), 'V_A = √(gL sin θ₀)': S(G * L * sin(t0)), 'V_A = √(6gL sin θ₀)': S(6 * G * L * sin(t0)) }, VA, 1e-3); })();
(function () { // attrito al perno con potenza ∝ ω (momento costante C): si cerca C che dà ω₁ a 60°, poi si simula fino a 90°
 var L = 1, w1 = 3, rod = { m: 1, r: function (q) { return [L / 2 * sin(q[0]), L / 2 * cos(q[0])]; }, I: L * L / 12, ang: function (q) { return -q[0]; } };
 var corsa = function (C, fine) { var f = lagrange([rod], { Q: function (q, qd) { return [-C * Math.sign(qd[0])]; } }); return rk4Fino(f, [PI / 6, 1e-12], 1e-4, function (s) { return s[0] >= fine; }).y[1]; };
 var C = bis(function (C) { return corsa(C, PI / 3) - w1; }, 0, 2), V = corsa(C, PI / 2) * L;
 scelta('ex-A7-2223-2', { 'V = √(2(ω₁L)² + (3/2)gL(2 − √3))': S(2 * w1 * w1 * L * L + 1.5 * G * L * (2 - S(3))), 'V = √((ω₁L)² + (3/2)gL(2 − √3))': S(w1 * w1 * L * L + 1.5 * G * L * (2 - S(3))), 'V = √(2(ω₁L)² + 3gL(2 − √3))': S(2 * w1 * w1 * L * L + 3 * G * L * (2 - S(3))), 'V = √(3gL(√3/2))': S(3 * G * L * S(3) / 2) }, V, 1e-3); })();
formule('ex-A4-2425-2', {
 'x = ((a − b)/2)(cosh αt − 1), α² = 2λg/(λ(a + b + πR) + M/2)': function (p) { var al = S(2 * p.l * G / (p.l * (p.a + p.b + PI * p.R) + p.M / 2)); return (p.a - p.b) / 2 * (Math.cosh(al * p.t) - 1); },
 'x = ((a − b)/2)(cosh αt − 1), α² = 2λg/(λ(a + b) + M/2)': function (p) { var al = S(2 * p.l * G / (p.l * (p.a + p.b) + p.M / 2)); return (p.a - p.b) / 2 * (Math.cosh(al * p.t) - 1); },
 'x = ((a − b)/2)(cosh αt − 1), α² = 2λg/(λ(a + b + πR) + M)': function (p) { var al = S(2 * p.l * G / (p.l * (p.a + p.b + PI * p.R) + p.M)); return (p.a - p.b) / 2 * (Math.cosh(al * p.t) - 1); },
 'x = (a − b)(cosh αt − 1), α² = 2λg/(λ(a + b + πR) + M/2)': function (p) { var al = S(2 * p.l * G / (p.l * (p.a + p.b + PI * p.R) + p.M / 2)); return (p.a - p.b) * (Math.cosh(al * p.t) - 1); }
}, function () { var b = rnd(0.5, 2); return { l: rnd(0.1, 1), a: b + rnd(0.1, 1), b: b, R: rnd(0.05, 0.3), M: rnd(0.2, 3), t: rnd(0.1, 0.6) }; }, function (p) { // energia: U dei due rami pendenti, K di corda intera e disco
 var U = function (x) { var s = p.b - x, d = p.a + x; return -p.l * G * (s * s + d * d) / 2; }, mt = p.l * (p.a + p.b + PI * p.R) + p.M / 2;
 return rk4(function (_, s) { return [s[1], -(U(s[0] + 1e-6) - U(s[0] - 1e-6)) / 2e-6 / mt]; }, [0, 0], 0, p.t, 2000)[0];
}, 1e-5);
(function () { // mezzo cono: griglia 3D (vertice in z = H, base in z = 0, metà con x > 0)
 var R = 1, H = 2, n = 120, hx = R / n, hy = 2 * R / n, hz = H / n, m = 0, sx = 0, sz = 0;
 for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) for (var k = 0; k < n; k++) { var x = (i + 0.5) * hx, y = -R + (j + 0.5) * hy, z = (k + 0.5) * hz, r = R * (H - z) / H; if (x * x + y * y <= r * r) { m++; sx += x; sz += z; } }
 scelta('ex-A4-2526-1', { 'z = H/4, x = R/π': [H / 4, R / PI], 'z = H/4, x = 4R/(3π)': [H / 4, 4 * R / (3 * PI)], 'z = H/3, x = R/π': [H / 3, R / PI], 'z = H/4, x = R/2': [H / 4, R / 2] }, [sz / m, sx / m], 1e-2); })();

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
