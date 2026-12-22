/* Test dei dati del Blocco 8 di Fisica (materie/fisica/b8/dati.js).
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
['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8'].forEach(function (x) { require('../materie/fisica/' + x + '/dati.js'); });
var ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180, S = Math.sqrt, sin = Math.sin, cos = Math.cos;
var T0 = Date.now(); function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '') + (process.env.TEMPI ? ' (' + (Date.now() - T0) + ' ms)' : '')); }
var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b8'; })[0], Qz = b.quesiti;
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

// velocità del punto materiale del corpo che si trova in p (posizione relativa al CM) per lo stato (q, qd): v_cm + ω × p
function vPunto(corpo, q, qd, p) { var e = 1e-6, qp = q.map(function (v, j) { return v + e * qd[j]; }), qm = q.map(function (v, j) { return v - e * qd[j]; });
 var rp = corpo.r(qp), rm = corpo.r(qm), w = corpo.ang ? (corpo.ang(qp) - corpo.ang(qm)) / (2 * e) : 0; return [(rp[0] - rm[0]) / (2 * e) - w * p[1], (rp[1] - rm[1]) / (2 * e) + w * p[0]]; }
// controllo del vincolo: in stati a caso il punto di contatto ha la velocità della superficie
function vincolo(nome, corpo, pc, vs, n) { var bene = true, info = ''; for (var i = 0; i < 6; i++) { var q = [], qd = []; for (var j = 0; j < n; j++) { q.push(rnd(0.1, 1)); qd.push(rnd(-2, 2)); }
  var v = vPunto(corpo, q, qd, pc(q)), s = vs(q, qd); if (Math.hypot(v[0] - s[0], v[1] - s[1]) > 1e-6 * (1 + Math.hypot(s[0], s[1]))) { bene = false; info = v + ' vs ' + s; } }
 t('vincolo di rotolamento (' + nome + '): il punto di contatto ha la velocità della superficie', bene, info || undefined); }
function Idisco(m, R) { return simpson(function (r) { return r * r * m / (PI * R * R) * 2 * PI * r; }, 0, R, 200); }
function Isfera(m, R) { return simpson(function (z) { var a = R * R - z * z; return 0.5 * a * a * PI * m / (4 / 3 * PI * R * R * R); }, -R, R, 400); } // dischi: ½ρπa²·a²
function Ianello(m, R) { return m * R * R; }

/* ---------- struttura ---------- */
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b8-(RA\d+|Q\d+|S9\.\d+[a-f]?|D\d+)|ex-[AC]\d-\d{4}-\d[a-e]?)$/.test(v.id); }));
t('nessuna risposta incerta, ogni quesito con spiegazione', Object.keys(Qz).every(function (id) { return Qz[id].a !== null && typeof Qz[id].f === 'string' && Qz[id].f.length > 20; }));
t('ogni unità ha almeno un recupero attivo', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }); }));
t('opzioni tutte diverse, 4 per quesito', Object.keys(Qz).every(function (id) { var o = Qz[id].o.map(function (x) { return x.slice(3); }); return o.length === 4 && o.every(function (x, i) { return o.indexOf(x) === i; }); }));
var pos = [0, 0, 0, 0]; Object.keys(Qz).forEach(function (id) { pos[Qz[id].a]++; });
t('risposte giuste distribuite tra a, b, c, d', pos.every(function (n) { return n >= 14; }), pos.join(','));
t('7 recuperi attivi, 13 domande brevi, 48 voci della scheda, 12 dei compiti, 5 domande aperte', ['ra', 'q', 'p', 'ex', 'd'].map(function (k) { return b.voci.filter(function (v) { return v.typ === k; }).length; }).join() === '7,13,48,12,5');
var altri = []; SITO.byMateria.fisica.blocchi.forEach(function (x) { if (x.id !== 'b8') x.voci.forEach(function (v) { altri.push(v.id); }); });
t('nessun id in comune con gli altri blocchi', b.voci.every(function (v) { return altri.indexOf(v.id) < 0; }));
t('scheda: es. 9, 26–30, 32–36, 38–43, 45, 46, 48–51, 53–61, 64 (il resto è nel Blocco 7; il 52 è una domanda aperta)', (function () { var lista = [9, 26, 27, 28, 29, 30, 32, 33, 34, 35, 36, 38, 39, 40, 41, 42, 43, 45, 46, 48, 49, 50, 51, 53, 54, 55, 56, 57, 58, 59, 60, 61, 64]; var b7 = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b7'; })[0];
 for (var k = 1; k <= 64; k++) { var c = b.voci.some(function (v) { return new RegExp('^b8-S9\\.' + k + '[a-f]?$').test(v.id); }), c7 = b7.voci.some(function (v) { return new RegExp('^b7-S9\\.' + k + '[a-f]?$').test(v.id); }); if (c !== (lista.indexOf(k) >= 0) || (c && c7)) return false; if (k !== 44 && k !== 52 && !c && !c7) return false; } return true; })());
t('gli esercizi della scheda usciti ai compiti lo dicono', ['26a', '38a', '40a', '41', '42', '43a', '45', '48', '51', '53', '54', '55', '56', '58', '59a', '60'].every(function (k) { return /uscito anche (all'appello del|al 1° compitino del) \d\d\/\d\d\/\d{4}/.test(Qz['b8-S9.' + k].f); }) && /07\/06\/2018/.test(b.testi['b8-D5'].t));

/* ---------- corpi che rotolano su un piano inclinato (angolo th, verso il basso a destra) ---------- */
function suPiano(m, I, R, th) { return { m: m, I: I, r: function (q) { return [q[0] * cos(th), -q[0] * sin(th)]; }, ang: function (q) { return -q[0] / R; } }; }
(function () { var th = 0.6, R = 0.3, c = suPiano(1, 0.4 * 0.09, R, th); vincolo('piano inclinato', c, function () { return [-R * sin(th), -R * cos(th)]; }, function () { return [0, 0]; }, 1); })();
function accPiano(I, th) { var c = suPiano(1, I, 0.3, th); return lagrange([c])(0, [0, 0])[1]; }
scelta('b8-Q1', { '3,50 m/s²': 3.50, '4,91 m/s²': 4.91, '3,27 m/s²': 3.27, '2,45 m/s²': 2.45 }, accPiano(Isfera(1, 0.3), 30 * RAD), 2e-3);
(function () { var I = Idisco(2, 0.4), v = 3, K = 0.5 * 2 * v * v + 0.5 * I * (v / 0.4) * (v / 0.4); scelta('b8-Q2', { '1/3': 1 / 3, '1/2': 0.5, '2/7': 2 / 7, '2/3': 2 / 3 }, 0.5 * I * (v / 0.4) * (v / 0.4) / K, 1e-4); })();
(function () { var R = 0.35, c = { m: 1, I: 1, r: function (q) { return [q[0], R]; }, ang: function (q) { return -q[0] / R; } }; vincolo('ruota sul piano', c, function () { return [0, -R]; }, function () { return [0, 0]; }, 1);
 var v = vPunto(c, [0.2], [5], [0, R]); scelta('b8-Q3', { '10 m/s': 10, '5 m/s': 5, '0': 0, '7,07 m/s': 7.07 }, Math.hypot(v[0], v[1]), 1e-4); })();
(function () { var th = 30 * RAD, a = accPiano(Isfera(1, 0.3), th), f = G * sin(th) - a; scelta('b8-Q4', { '0,165': 0.165, '0,577': 0.577, '0,192': 0.192, '0,289': 0.289 }, f / (G * cos(th)), 3e-3); })();
(function () { var th = 0.5, a = { sfera: accPiano(Isfera(1, 0.3), th), cilindro: accPiano(Idisco(1, 0.3), th), anello: accPiano(Ianello(1, 0.3), th) }, ord = Object.keys(a).sort(function (x, y) { return a[y] - a[x]; }).join(', ');
 t('Q5: ordine d\'arrivo dalle accelerazioni simulate: ' + ord, ord === 'sfera, cilindro, anello' && giusta('b8-Q5') === 'sfera, cilindro, anello'); })();
(function () { var R = 0.2, c = { m: 2, I: Idisco(2, R), r: function (q) { return [q[0], R]; }, ang: function (q) { return -q[0] / R; } }, a = lagrange([c], { Q: function () { return [6]; } })(0, [0, 0])[1];
 scelta('b8-Q6', { '2 m/s²': 2, '3 m/s²': 3, '1,5 m/s²': 1.5, '4 m/s²': 4 }, a, 1e-4); })();
(function () { var R = 0.03, c = { m: 0.2, I: Idisco(0.2, R), r: function (q) { return [0, -q[0]]; }, ang: function (q) { return -q[0] / R; } };
 vincolo('yo-yo', c, function () { return [-R, 0]; }, function () { return [0, 0]; }, 1);
 scelta('b8-Q7', { '6,54 m/s²': 6.54, '9,81 m/s²': 9.81, '4,91 m/s²': 4.91, '7,01 m/s²': 7.01 }, lagrange([c])(0, [0, 0])[1], 1e-3); })();
// strisciamento: forze d'attrito integrate (v, ω in avanti; punto di contatto a v − ωR)
// (il verso dell'attrito resta quello iniziale fino a quando la velocità del contatto si annulla: lì ci si ferma)
function striscia(m, I, R, v0, w0, mu) { var sg = Math.sign(v0 - w0 * R), f = function (_, s) { var fr = -mu * m * G * sg; return [fr / m, -fr * R / I, s[0]]; };
 var r = rk4Fino(f, [v0, w0, 0], 1e-4, function (s) { return (s[0] - s[1] * R) * sg <= 0; }); return { t: r.t, v: r.y[0], w: r.y[1], x: r.y[2] }; }
(function () { var s = striscia(7, Isfera(7, 0.11), 0.11, 6, 0, 0.2);
 scelta('b8-Q8', { '4,29 m/s': 4.29, '4,00 m/s': 4.0, '3,00 m/s': 3.0, '6,00 m/s': 6.0 }, s.v, 2e-3);
 scelta('b8-Q9', { '0,874 s': 0.874, '3,06 s': 3.06, '1,02 s': 1.02, '0,612 s': 0.612 }, s.t, 2e-3); })();
(function () { var th = 0.5, R = 0.3, c = suPiano(1, Isfera(1, R), R, th), f = lagrange([c]), s = rk4(f, [0, 0], 0, 0.7, 200), a = accCM(f, c, s), fr = [a[0] - 0, a[1] + G], vc = vPunto(c, [s[0]], [s[1]], [-R * sin(th), -R * cos(th)]);
 t('Q10: potenza della forza di contatto sul punto di contatto (rotolamento simulato) = 0', Math.abs(fr[0] * vc[0] + fr[1] * vc[1]) < 1e-9 && giusta('b8-Q10') === 'zero'); })();
(function () { var th = 0.4, c = suPiano(1, Idisco(1, 0.2), 0.2, th), r = rk4Fino(lagrange([c]), [0, 0], 1e-3, function (s) { return s[0] * sin(th) >= 1; });
 scelta('b8-Q11', { '3,62 m/s': 3.62, '4,43 m/s': 4.43, '3,74 m/s': 3.74, '3,13 m/s': 3.13 }, r.y[1], 2e-3); })();
// sfera (raggio r) dentro un giro della morte di raggio R: centro su R − r; altezza minima con la velocità in fondo trovata per bisezione e la discesa da un piano inclinato simulata
function giroMorte(R, r) {
 var I = Isfera(1, r), sf = { m: 1, I: I, r: function (q) { return [(R - r) * sin(q[0]), R - (R - r) * cos(q[0])]; }, ang: function (q) { return -(R - r) * q[0] / r; } }, f = lagrange([sf]);
 var ok = function (v0) { var s = [0, v0 / (R - r)]; for (var i = 0; i < 4000 && s[0] < 2 * PI; i++) { var a = accCM(f, sf, s), c = sf.r([s[0]]), u = [(0 - c[0]), (R - c[1])], n = Math.hypot(u[0], u[1]); if ((a[0] * u[0] + (a[1] + G) * u[1]) / n < 0) return false; s = rk4(f, s, 0, 2e-3 * S(R / G), 1); if (s[1] <= 0) return false; } return true; };
 var v0 = bis(function (v) { return ok(v) ? 1 : -1; }, S(G * R), S(8 * G * R));
 var th = 0.5, c = suPiano(1, I, r, th), d = rk4Fino(lagrange([c]), [0, 0], 1e-3, function (s) { return s[1] >= v0; });
 return { v0: v0, h: d.y[0] * sin(th), sf: sf };
}
(function () { var R = 1, r = 1e-3, gm = giroMorte(R, r);
 vincolo('sfera dentro il giro', gm.sf, function (q) { return [r * sin(q[0]), -r * cos(q[0])]; }, function () { return [0, 0]; }, 1);
 scelta('b8-Q12', { '2,7 R': 2.7, '2,5 R': 2.5, '2 R': 2, '3 R': 3 }, gm.h / (R - r) * (R - r) / R, 3e-3); })();
(function () { var R = 0.1, r = 0.04, c = { m: 1, I: 0.006, r: function (q) { return [q[0], R]; }, ang: function (q) { return -q[0] / R; } }, e = 1e-6;
 var Qf = function (q) { var p0 = [0, -r], a0 = c.ang(q), xp = function (qq) { var da = c.ang(qq) - a0; return c.r(qq)[0] + (cos(da) * p0[0] - sin(da) * p0[1]); }; return [(xp([q[0] + e]) - xp([q[0] - e])) / (2 * e)]; };
 var a = lagrange([c], { Q: function (q) { return [5 * Qf(q)[0]]; } })(0, [0, 0])[1], vFilo = Qf([0])[0];
 t('Q13: spoletta tirata dal basso del cilindro interno: accelera verso la forza e il filo va più piano del centro (si avvolge)', a > 0 && vFilo > 0 && vFilo < 1 && giusta('b8-Q13') === 'verso destra, avvolgendo il filo', a + ' ' + vFilo); })();

/* ---------- scheda cap. 9 ---------- */
formule('b8-S9.9', {
 'K = (mv²/(10R²))(2r² + 7R²)': function (p) { return p.m * p.v * p.v / (10 * p.R * p.R) * (2 * p.r * p.r + 7 * p.R * p.R); }, 'K = (7/10)mv²': function (p) { return 0.7 * p.m * p.v * p.v; },
 'K = (mv²/(10R²))(7r² + 2R²)': function (p) { return p.m * p.v * p.v / (10 * p.R * p.R) * (7 * p.r * p.r + 2 * p.R * p.R); }, 'K = (mv²/(10R²))(2r² + 5R²)': function (p) { return p.m * p.v * p.v / (10 * p.R * p.R) * (2 * p.r * p.r + 5 * p.R * p.R); }
}, function () { return { m: rnd(0.5, 5), v: rnd(0.5, 5), R: rnd(0.3, 2), r: rnd(0.05, 0.3) }; }, function (p) { // ω = Ωẑ + s·û; s tale che il punto di contatto sia fermo (3D)
 var Om = p.v / p.R, C = [p.R, 0, p.r], vC = [0, p.v, 0], cr = function (a, c) { return [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]]; };
 var vP = function (s) { var w = [s, 0, Om], x = cr(w, [0, 0, -p.r]); return [vC[0] + x[0], vC[1] + x[1], vC[2] + x[2]]; }, s = -vP(0)[1] / (vP(1)[1] - vP(0)[1]), w = [s, 0, Om], ok0 = Math.hypot.apply(null, vP(s)) < 1e-9;
 return ok0 ? 0.5 * p.m * p.v * p.v + 0.5 * Isfera(p.m, p.r) * (w[0] * w[0] + w[2] * w[2]) : NaN;
});
formule('b8-S9.26a', { 'μ = tan α/3': function (p) { return Math.tan(p.a) / 3; }, 'μ = tan α/2': function (p) { return Math.tan(p.a) / 2; }, 'μ = 2 tan α/7': function (p) { return 2 * Math.tan(p.a) / 7; }, 'μ = tan α': function (p) { return Math.tan(p.a); } },
 function () { return { a: rnd(0.1, 1.2) }; }, function (p) { var a = accPiano(Idisco(1, 0.3), p.a); return (G * sin(p.a) - a) / (G * cos(p.a)); });
formule('b8-S9.26b', { 'K = mg²sin²α t²/3': function (p) { return p.m * G * G * Math.pow(sin(p.a) * p.t, 2) / 3; }, 'K = mg²sin²α t²/2': function (p) { return p.m * G * G * Math.pow(sin(p.a) * p.t, 2) / 2; }, 'K = 2mg²sin²α t²/9': function (p) { return 2 * p.m * G * G * Math.pow(sin(p.a) * p.t, 2) / 9; }, 'K = 2mg²sin²α t²/3': function (p) { return 2 * p.m * G * G * Math.pow(sin(p.a) * p.t, 2) / 3; } },
 function () { return { m: rnd(0.5, 5), a: rnd(0.1, 1.2), t: rnd(0.2, 3) }; }, function (p) { var R = 0.3, I = Idisco(p.m, R), s = rk4(lagrange([suPiano(p.m, I, R, p.a)]), [0, 0], 0, p.t, 300); return 0.5 * p.m * s[1] * s[1] + 0.5 * I * Math.pow(s[1] / R, 2); });
// corpo che rotola su una slitta: q = [X slitta, x centro]; il contatto (in basso) va come la slitta
function slittaCorpo(M, m, I, R) { return [{ m: M, r: function (q) { return [q[0], 0]; } }, { m: m, I: I, r: function (q) { return [q[1], R]; }, ang: function (q) { return (q[0] - q[1]) / R; } }]; }
(function () { var c = slittaCorpo(2, 1, 0.1, 0.3); vincolo('corpo sulla slitta', c[1], function () { return [0, -0.3]; }, function (q, qd) { return [qd[0], 0]; }, 2); })();
formule('b8-S9.27', { 'a_M = 7F/(2m + 7M), a_m = 2F/(2m + 7M)': function (p) { return [7 * p.F / (2 * p.m + 7 * p.M), 2 * p.F / (2 * p.m + 7 * p.M)]; }, 'a_M = a_m = F/(M + m)': function (p) { return [p.F / (p.M + p.m), p.F / (p.M + p.m)]; },
 'a_M = 5F/(2m + 5M), a_m = 2F/(2m + 5M)': function (p) { return [5 * p.F / (2 * p.m + 5 * p.M), 2 * p.F / (2 * p.m + 5 * p.M)]; }, 'a_M = F/M, a_m = 0': function (p) { return [p.F / p.M, 0]; } },
 function () { return { M: rnd(0.5, 5), m: rnd(0.5, 5), F: rnd(1, 20) }; }, function (p) { var R = 0.2, d = lagrange(slittaCorpo(p.M, p.m, Isfera(p.m, R), R), { Q: function () { return [p.F, 0]; } })(0, [0, 0, 0, 0]); return [d[2], d[3]]; });
formule('b8-S9.28', { 'a_M = F/(m + 3M), a_m = F(m + 2M)/(m(m + 3M))': function (p) { return [p.F / (p.m + 3 * p.M), p.F * (p.m + 2 * p.M) / (p.m * (p.m + 3 * p.M))]; }, 'a_M = a_m = F/(m + M)': function (p) { return [p.F / (p.m + p.M), p.F / (p.m + p.M)]; },
 'a_M = F/(3m + M), a_m = F(2m + M)/(m(3m + M))': function (p) { return [p.F / (3 * p.m + p.M), p.F * (2 * p.m + p.M) / (p.m * (3 * p.m + p.M))]; }, 'a_M = 0, a_m = 2F/(3m)': function (p) { return [0, 2 * p.F / (3 * p.m)]; } },
 function () { return { M: rnd(0.5, 5), m: rnd(0.5, 5), F: rnd(1, 20) }; }, function (p) { var R = 0.2, d = lagrange(slittaCorpo(p.M, p.m, Idisco(p.m, R), R), { Q: function () { return [0, p.F]; } })(0, [0, 0, 0, 0]); return [d[2], d[3]]; });
function supporto(p) { var R = 0.2; return lagrange([{ m: p.mB, r: function (q) { return [q[0], 0]; } }, { m: p.mA, r: function (q) { return [q[0], 0]; }, I: Idisco(p.mA, R), ang: function (q) { return -q[1]; } }], { Q: function () { return [p.F, p.F * R]; } }); }
function genSup() { return { mA: rnd(0.5, 5), mB: rnd(0.5, 5), F: rnd(1, 20), t: rnd(0.2, 3) }; }
formule('b8-S9.29a', { 'a_K = F(3m_A + 2m_B)/(m_A(m_A + m_B))': function (p) { return p.F * (3 * p.mA + 2 * p.mB) / (p.mA * (p.mA + p.mB)); }, 'a_K = F/(m_A + m_B)': function (p) { return p.F / (p.mA + p.mB); }, 'a_K = 2F/m_A': function (p) { return 2 * p.F / p.mA; }, 'a_K = F(2m_A + 3m_B)/(m_A(m_A + m_B))': function (p) { return p.F * (2 * p.mA + 3 * p.mB) / (p.mA * (p.mA + p.mB)); } },
 genSup, function (p) { var d = supporto(p)(0, [0, 0, 0, 0]); return d[2] + 0.2 * d[3]; }); // K: punto in alto del cilindro, x = X + Rφ
formule('b8-S9.29b', { 'K = F²(3m_A + 2m_B)t²/(2m_A(m_A + m_B))': function (p) { return p.F * p.F * (3 * p.mA + 2 * p.mB) * p.t * p.t / (2 * p.mA * (p.mA + p.mB)); }, 'K = F²t²/(2(m_A + m_B))': function (p) { return p.F * p.F * p.t * p.t / (2 * (p.mA + p.mB)); }, 'K = F²(3m_A + 2m_B)t²/(m_A(m_A + m_B))': function (p) { return p.F * p.F * (3 * p.mA + 2 * p.mB) * p.t * p.t / (p.mA * (p.mA + p.mB)); }, 'K = 3F²t²/(2m_A)': function (p) { return 3 * p.F * p.F * p.t * p.t / (2 * p.mA); } },
 genSup, function (p) { var s = rk4(supporto(p), [0, 0, 0, 0], 0, p.t, 200); return 0.5 * (p.mA + p.mB) * s[2] * s[2] + 0.5 * Idisco(p.mA, 0.2) * s[3] * s[3]; });
function genCil() { return { m: rnd(0.5, 5), R: rnd(0.05, 0.5), w: rnd(5, 50), mu: rnd(0.1, 0.8) }; }
function cilPosato(p) { var I = Idisco(p.m, p.R), s = striscia(p.m, I, p.R, 0, p.w, p.mu); return { t: s.t, W: 0.5 * p.m * s.v * s.v + 0.5 * I * s.w * s.w - 0.5 * I * p.w * p.w }; }
formule('b8-S9.30a', { 't = ω₀R/(3μg)': function (p) { return p.w * p.R / (3 * p.mu * G); }, 't = ω₀R/(μg)': function (p) { return p.w * p.R / (p.mu * G); }, 't = ω₀R/(2μg)': function (p) { return p.w * p.R / (2 * p.mu * G); }, 't = 2ω₀R/(3μg)': function (p) { return 2 * p.w * p.R / (3 * p.mu * G); } }, genCil, function (p) { return cilPosato(p).t; }, 2e-3);
formule('b8-S9.30b', { 'W = −mR²ω₀²/6': function (p) { return -p.m * Math.pow(p.R * p.w, 2) / 6; }, 'W = −mR²ω₀²/4': function (p) { return -p.m * Math.pow(p.R * p.w, 2) / 4; }, 'W = −mR²ω₀²/12': function (p) { return -p.m * Math.pow(p.R * p.w, 2) / 12; }, 'W = −mR²ω₀²/3': function (p) { return -p.m * Math.pow(p.R * p.w, 2) / 3; } }, genCil, function (p) { return cilPosato(p).W; }, 2e-3);
function tauFaccia(m, R, mu) { return simpson(function (r) { return mu * G * m / (PI * R * R) * 2 * PI * r * r; }, 0, R, 200); } // momento dell'attrito sulla faccia appoggiata
formule('b8-S9.32', { 'T = 3ω₀R/(4μg)': function (p) { return 3 * p.w * p.R / (4 * p.mu * G); }, 'T = ω₀R/(2μg)': function (p) { return p.w * p.R / (2 * p.mu * G); }, 'T = ω₀R/(μg)': function (p) { return p.w * p.R / (p.mu * G); }, 'T = 2ω₀R/(3μg)': function (p) { return 2 * p.w * p.R / (3 * p.mu * G); } },
 genCil, function (p) { var al = tauFaccia(p.m, p.R, p.mu) / Idisco(p.m, p.R); return rk4Fino(function (_, s) { return [-al]; }, [p.w], 1e-3, function (s) { return s[0] <= 0; }).t; }, 1e-4);
formule('b8-S9.33', { 'N = ω₀²(μ² + 1)R/(8πμ(μ + 1)g)': function (p) { return p.w * p.w * (p.mu * p.mu + 1) * p.R / (8 * PI * p.mu * (p.mu + 1) * G); }, 'N = ω₀²R/(8πμg)': function (p) { return p.w * p.w * p.R / (8 * PI * p.mu * G); }, 'N = ω₀²(μ² + 1)R/(4πμ(μ + 1)g)': function (p) { return p.w * p.w * (p.mu * p.mu + 1) * p.R / (4 * PI * p.mu * (p.mu + 1) * G); }, 'N = ω₀²R/(4πμ(1 + μ)g)': function (p) { return p.w * p.w * p.R / (4 * PI * p.mu * (1 + p.mu) * G); } },
 genCil, function (p) { // centro fermo: forze sul cilindro (muro a sinistra, rotazione antioraria): pavimento (−μN₁, N₁), muro (N₂, μN₂)
  var Nn = risolvi([[-p.mu, 1], [1, p.mu]], [0, p.m * G]), tau = p.mu * (Nn[0] + Nn[1]) * p.R, I = Idisco(p.m, p.R);
  var r = rk4Fino(function (_, s) { return [-tau / I, s[0]]; }, [p.w, 0], 1e-3, function (s) { return s[0] <= 0; }); return r.y[1] / (2 * PI); }, 1e-4);
(function () { var th = 0.5, c = suPiano(1, Isfera(1, 0.1), 0.1, th), d = rk4Fino(lagrange([c]), [0, 0], 1e-3, function (s) { return s[0] * sin(th) >= 1; }), k = d.y[1] * d.y[1] / G; // v² = k g Δh
 var H = 2, gitt = function (h) { return S(k * G * (H - h)) * S(2 * h / G); }, hb = argmax(gitt, 0.01, H - 0.01, 400);
 scelta('b8-S9.34', { 'h = H/2, d_max = H√(5/7)': [0.5, S(5 / 7)], 'h = H/2, d_max = H': [0.5, 1], 'h = H/3, d_max = H√(8/21)': [1 / 3, S(8 / 21)], 'h = H/2, d_max = H√(2/7)': [0.5, S(2 / 7)] }, [hb / H, gitt(hb) / H], 2e-3); })();
(function () { // cilindro che gira attorno allo spigolo (q dalla verticale), forza di contatto lungo la congiungente ≥ 0 fino a q = 30°
 var R = 0.15, al = 30 * RAD, cil = { m: 1, I: Idisco(1, R), r: function (q) { return [R * sin(q[0]), R * cos(q[0])]; }, ang: function (q) { return -q[0]; } }, f = lagrange([cil]);
 var regge = function (V0) { var s = [0, V0 / R]; while (s[0] < al) { var a = accCM(f, cil, s), n = [sin(s[0]), cos(s[0])]; if (a[0] * n[0] + (a[1] + G) * n[1] < 0) return false; s = rk4(f, s, 0, 2e-4, 1); } return true; };
 var V = bis(function (v) { return regge(v) ? 1 : -1; }, 0.01, 1.2);
 scelta('b8-S9.35', { '1,01 m/s': 1.01, '1,21 m/s': 1.21, '0,83 m/s': 0.83, '1,40 m/s': 1.40 }, V, 5e-3); })();
formule('b8-S9.36a', { 'tan θ ≤ μ(n + 1)': function (p) { return p.mu * (p.n + 1); }, 'tan θ ≤ μ': function (p) { return p.mu; }, 'tan θ ≤ μn': function (p) { return p.mu * p.n; }, 'tan θ ≤ μ(n − 1)': function (p) { return p.mu * (p.n - 1); } },
 function () { return { mu: rnd(0.05, 0.3), n: rnd(1.5, 4) }; }, function (p) { // riferimento del piano: x in giù, y fuori; incognite T, f: lungo il piano e momenti rispetto al centro (filo a +r, contatto a −R)
  var r = 1, R = p.n, fneed = function (th) { var x = risolvi([[1, 1], [r, -R]], [sin(th), 0]); return x[1] - p.mu * cos(th); }; return Math.tan(bis(fneed, 1e-4, PI / 2 - 1e-4)); });
formule('b8-S9.36b', { 'a = g(sin θ − μ cos θ(n + 1))/(k + 1)': function (p) { return G * (sin(p.th) - p.mu * cos(p.th) * (p.n + 1)) / (p.k + 1); }, 'a = g(sin θ − μ cos θ)/(k + 1)': function (p) { return G * (sin(p.th) - p.mu * cos(p.th)) / (p.k + 1); }, 'a = g(sin θ − μ cos θ(n + 1))/k': function (p) { return G * (sin(p.th) - p.mu * cos(p.th) * (p.n + 1)) / p.k; }, 'a = g(sin θ − μ cos θ(n − 1))/(k + 1)': function (p) { return G * (sin(p.th) - p.mu * cos(p.th) * (p.n - 1)) / (p.k + 1); } },
 function () { var mu = rnd(0.02, 0.1), n = rnd(1.5, 3); return { mu: mu, n: n, k: rnd(0.5, 3), th: Math.atan(mu * (n + 1)) + rnd(0.1, 0.5) }; }, function (p) {
  var r = 0.1, R = p.n * r, sp = { m: 1, I: p.k * r * r, r: function (q) { return [q[0], 0]; }, ang: function (q) { return q[0] / r; } }; // x in giù lungo il piano, y fuori dal piano, filo in (0, +r) fermo
  var vf = vPunto(sp, [0.3], [1], [0, r]), vc = vPunto(sp, [0.3], [1], [0, -R]); if (Math.abs(vf[0]) > 1e-9) return NaN; // il punto del filo è fermo
  return lagrange([sp], { g: 0, U: function (q) { return -G * sin(p.th) * q[0]; }, Q: function (q, qd) { return [-p.mu * G * cos(p.th) * vc[0] * Math.sign(qd[0])]; } })(0, [0, 1e-9])[1]; });
function cilMassa(p) { var c = { m: p.M, r: function () { return [0, 0]; }, I: Idisco(p.M, p.R), ang: function (q) { return -q[0]; } }, mm = { m: p.m, r: function (q) { return [p.R * q[0], p.R]; } }; return lagrange([mm, c], { g: 0, Q: function () { return [p.F * p.R]; } }); }
function genCM() { return { m: rnd(0.2, 3), M: rnd(0.5, 5), R: 0.3, mu: rnd(0.2, 0.9), F: rnd(1, 30) }; }
formule('b8-S9.38a', { 'F > μS mg(1 + 2m/M)': function (p) { return p.mu * p.m * G * (1 + 2 * p.m / p.M); }, 'F > μS mg': function (p) { return p.mu * p.m * G; }, 'F > μS mg(1 + m/M)': function (p) { return p.mu * p.m * G * (1 + p.m / p.M); }, 'F > μS mg(1 + M/(2m))': function (p) { return p.mu * p.m * G * (1 + p.M / (2 * p.m)); } },
 genCM, function (p) { return bis(function (F) { var a = p.R * cilMassa(Object.assign({}, p, { F: F }))(0, [0, 0])[1]; return (F - p.m * a) - p.mu * p.m * G; }, 0, 1e4); });
formule('b8-S9.38b', { 'a = F/m − μD g, α = 2μD mg/(MR)': function (p) { return [p.F / p.m - p.mu * G, 2 * p.mu * p.m * G / (p.M * p.R)]; }, 'a = F/m − μD g, α = μD mg/(MR)': function (p) { return [p.F / p.m - p.mu * G, p.mu * p.m * G / (p.M * p.R)]; }, 'a = F/m, α = 0': function (p) { return [p.F / p.m, 0]; }, 'a = F/m − μD g, α = 2μD g/R': function (p) { return [p.F / p.m - p.mu * G, 2 * p.mu * G / p.R]; } },
 genCM, function (p) { var fr = p.mu * p.m * G; return [(p.F - fr) / p.m, fr * p.R / Idisco(p.M, p.R)]; });
formule('b8-S9.38c', { 'a = 2F/(M + 2m), α = a/R': function (p) { var a = 2 * p.F / (p.M + 2 * p.m); return [a, a / p.R]; }, 'a = F/(M + m), α = a/R': function (p) { var a = p.F / (p.M + p.m); return [a, a / p.R]; }, 'a = F/m, α = a/R': function (p) { var a = p.F / p.m; return [a, a / p.R]; }, 'a = 2F/(2M + m), α = a/R': function (p) { var a = 2 * p.F / (2 * p.M + p.m); return [a, a / p.R]; } },
 genCM, function (p) { var al = cilMassa(p)(0, [0, 0])[1]; return [p.R * al, al]; });
formule('b8-S9.39', { 'ω = √(10g(R + r)/(17r²))': function (p) { return S(10 * G * (p.R + p.r) / (17 * p.r * p.r)); }, 'ω = √(10gR/(17r²))': function (p) { return S(10 * G * p.R / (17 * p.r * p.r)); }, 'ω = √(g(R + r))/r': function (p) { return S(G * (p.R + p.r)) / p.r; }, 'ω = √(10g(R + r)/(7r²))': function (p) { return S(10 * G * (p.R + p.r) / (7 * p.r * p.r)); } },
 function () { return { R: rnd(0.3, 2), r: rnd(0.02, 0.3) }; }, function (p) {
  var D = p.R + p.r, pl = { m: 1, I: Isfera(1, p.r), r: function (q) { return [D * sin(q[0]), D * cos(q[0])]; }, ang: function (q) { return -D * q[0] / p.r; } }, f = lagrange([pl]);
  var c = vPunto(pl, [0.4], [1], [-p.r * sin(0.4), -p.r * cos(0.4)]); if (Math.hypot(c[0], c[1]) > 1e-8) return NaN;
  var r = rk4Fino(f, [1e-6, 0], 1e-3, function (s) { var a = accCM(f, pl, s); return a[0] * sin(s[0]) + (a[1] + G) * cos(s[0]) <= 0; }); return Math.abs(pl.ang([1]) - pl.ang([0])) * r.y[1]; }, 5e-4);
// slitta (s₂) sul piano inclinato con attrito, cilindro (s₁) che rotola sulla slitta; riferimento del piano, x in giù
function slittaPiano(p) { var R = 0.2; return { cil: { m: p.m1, I: Idisco(p.m1, R), r: function (q) { return [q[0], R]; }, ang: function (q) { return -(q[0] - q[1]) / R; } }, sl: { m: p.m2, r: function (q) { return [q[1], 0]; } }, R: R }; }
function genSP() { return { m1: rnd(0.5, 5), m2: rnd(0.5, 5), mu: rnd(0.1, 0.6) }; }
formule('b8-S9.40a', { 'tan θ < μ(m₁ + m₂)/(m₂ + m₁/3)': function (p) { return p.mu * (p.m1 + p.m2) / (p.m2 + p.m1 / 3); }, 'tan θ < μ': function (p) { return p.mu; }, 'tan θ < μ(m₁ + m₂)/m₂': function (p) { return p.mu * (p.m1 + p.m2) / p.m2; }, 'tan θ < μ(m₁ + m₂)/(m₂ + 2m₁/3)': function (p) { return p.mu * (p.m1 + p.m2) / (p.m2 + 2 * p.m1 / 3); } },
 genSP, function (p) { // slitta tenuta ferma: il cilindro rotola sulla slitta; la slitta riceve in giù l'attrito che frena il cilindro
  return Math.tan(bis(function (th) { var cil = { m: p.m1, I: Idisco(p.m1, 0.2), r: function (q) { return [q[0], 0.2]; }, ang: function (q) { return -q[0] / 0.2; } }, a = lagrange([cil], { g: 0, U: function (q) { return -G * sin(th) * p.m1 * q[0]; } })(0, [0, 0])[1];
   var fCil = p.m1 * G * sin(th) - p.m1 * a; return p.m2 * G * sin(th) + fCil - p.mu * (p.m1 + p.m2) * G * cos(th); }, 1e-3, PI / 2 - 1e-3)); });
formule('b8-S9.40b', { 'α = 2μg cos θ(m₁ + m₂)/(3R(m₂ + m₁/3))': function (p) { return 2 * p.mu * G * cos(p.th) * (p.m1 + p.m2) / (3 * 0.2 * (p.m2 + p.m1 / 3)); }, 'α = 2g sin θ/(3R)': function (p) { return 2 * G * sin(p.th) / (3 * 0.2); }, 'α = 2g(sin θ − μ cos θ)/(3R)': function (p) { return 2 * G * (sin(p.th) - p.mu * cos(p.th)) / (3 * 0.2); }, 'α = 2μg cos θ(m₁ + m₂)/(3Rm₂)': function (p) { return 2 * p.mu * G * cos(p.th) * (p.m1 + p.m2) / (3 * 0.2 * p.m2); } },
 function () { var p = genSP(); p.th = Math.atan(p.mu * (p.m1 + p.m2) / (p.m2 + p.m1 / 3)) + rnd(0.05, 0.4); return p; }, function (p) { var S2 = slittaPiano(p);
  var f = lagrange([S2.cil, S2.sl], { g: 0, U: function (q) { return -G * sin(p.th) * (p.m1 * q[0] + p.m2 * q[1]); }, Q: function (q, qd) { return [0, -p.mu * (p.m1 + p.m2) * G * cos(p.th) * Math.sign(qd[1])]; } }), d = f(0, [0, 0, 1e-9, 1e-9]);
  return (d[2] - d[3]) / S2.R; });
(function () { var p = { m1: 2, m2: 3, mu: 0 }, S2 = slittaPiano(p), th = 0.6; vincolo('cilindro sulla slitta', S2.cil, function () { return [0, -S2.R]; }, function (q, qd) { return [qd[1], 0]; }, 2);
 var d = lagrange([S2.cil, S2.sl], { g: 0, U: function (q) { return -G * sin(th) * (p.m1 * q[0] + p.m2 * q[1]); } })(0, [0, 0, 0, 0]);
 t('S9.41: slitta senza attrito, accelerazione angolare del cilindro simulata = 0', Math.abs(d[2] - d[3]) < 1e-9 && giusta('b8-S9.41') === 'zero'); })();
function cuneo42(al, be, M, m) { var R = 0.1, e1 = [cos(al), -sin(al)], e2 = [cos(al + be), -sin(al + be)];
 return { cu: { m: M, r: function (q) { return [q[0] * e1[0], q[0] * e1[1]]; } }, sf: { m: m, I: Isfera(m, R), r: function (q) { return [q[0] * e1[0] + q[1] * e2[0], q[0] * e1[1] + q[1] * e2[1]]; }, ang: function (q) { return -q[1] / R; } }, R: R, n: [sin(al + be), cos(al + be)], e1: e1 }; }
(function () { var c = cuneo42(0.3, 0.5, 1, 1); vincolo('sfera sul cuneo', c.sf, function () { return [-c.R * c.n[0], -c.R * c.n[1]]; }, function (q, qd) { return [qd[0] * c.e1[0], qd[0] * c.e1[1]]; }, 2);
 var al = bis(function (a) { var k = cuneo42(a, 30 * RAD, 1, 1); return lagrange([k.cu, k.sf])(0, [0, 0, 0, 0])[2]; }, 0.01, 0.6);
 scelta('b8-S9.42', { 'tan α = 5√3/41 (α ≈ 11,9°)': 5 * S(3) / 41, 'tan α = 5√3/14 (α ≈ 31,7°)': 5 * S(3) / 14, 'tan α = √3/7 (α ≈ 13,9°)': S(3) / 7, 'tan α = 5√3/36 (α ≈ 13,5°)': 5 * S(3) / 36 }, Math.tan(al), 1e-4); })();
// es. 43: m₁ appeso, slitta su per il piano (s), sfera sulla slitta (u relativo); mondo con g
function sist43(p) { var R = 0.1, e = [cos(p.th), sin(p.th)], m1 = { m: p.m1, r: function (q) { return [5, -q[0]]; } }, sl = { m: p.m2, r: function (q) { return [q[0] * e[0], q[0] * e[1]]; } };
 var sf = { m: p.m3, I: Isfera(p.m3, R), r: function (q) { return [(q[0] + q[1]) * e[0], (q[0] + q[1]) * e[1]]; }, ang: function (q) { return -q[1] / R; } }; return { f: lagrange([m1, sl, sf]), sf: sf, e: e, R: R, n: [-sin(p.th), cos(p.th)] }; }
(function () { var s = sist43({ m1: 1, m2: 1, m3: 1, th: 0.5 }); vincolo('sfera sulla slitta inclinata', s.sf, function () { return [-s.R * s.n[0], -s.R * s.n[1]]; }, function (q, qd) { return [qd[0] * s.e[0], qd[0] * s.e[1]]; }, 2); })();
function gen43() { return { m1: rnd(0.5, 5), m2: rnd(0.5, 5), m3: rnd(0.5, 5), th: rnd(0.1, 1.3) }; }
formule('b8-S9.43a', { 'F_A = 2m₁m₃g(1 + sin θ)/(7(m₁ + m₂) + 2m₃)': function (p) { return 2 * p.m1 * p.m3 * G * (1 + sin(p.th)) / (7 * (p.m1 + p.m2) + 2 * p.m3); }, 'F_A = 2m₁m₃g(1 + sin θ)/(7(m₁ + m₂ + m₃))': function (p) { return 2 * p.m1 * p.m3 * G * (1 + sin(p.th)) / (7 * (p.m1 + p.m2 + p.m3)); }, 'F_A = 2m₁m₃g sin θ/(7(m₁ + m₂) + 2m₃)': function (p) { return 2 * p.m1 * p.m3 * G * sin(p.th) / (7 * (p.m1 + p.m2) + 2 * p.m3); }, 'F_A = (2/7)m₃g sin θ': function (p) { return 2 * p.m3 * G * sin(p.th) / 7; } },
 gen43, function (p) { var s = sist43(p), a = accCM(s.f, s.sf, [0, 0, 0, 0]); return p.m3 * ((a[0]) * s.e[0] + (a[1] + G) * s.e[1]); }); // forza totale sulla sfera lungo il piano meno il peso = attrito
formule('b8-S9.43b', { 'sin θ > 2m₁/(5m₁ + 7m₂ + 2m₃)': function (p) { return 2 * p.m1 / (5 * p.m1 + 7 * p.m2 + 2 * p.m3); }, 'sin θ > m₁/(m₁ + m₂ + m₃)': function (p) { return p.m1 / (p.m1 + p.m2 + p.m3); }, 'sin θ > 2m₁/(7m₁ + 7m₂ + 2m₃)': function (p) { return 2 * p.m1 / (7 * p.m1 + 7 * p.m2 + 2 * p.m3); }, 'sin θ > 2m₁/(5m₁ + 5m₂ + 2m₃)': function (p) { return 2 * p.m1 / (5 * p.m1 + 5 * p.m2 + 2 * p.m3); } },
 gen43, function (p) { return sin(bis(function (th) { var s = sist43(Object.assign({}, p, { th: th })), d = s.f(0, [0, 0, 0, 0]); return d[2] + d[3]; }, 1e-4, PI / 2)); });
formule('b8-S9.45', { 'ω₂ = −ω₀m₁R₁/(R₂(m₁ + m₂))': function (p) { return -p.w * p.m1 * p.R1 / (p.R2 * (p.m1 + p.m2)); }, 'ω₂ = −ω₀R₁/R₂': function (p) { return -p.w * p.R1 / p.R2; }, 'ω₂ = −ω₀m₁R₁/(m₂R₂)': function (p) { return -p.w * p.m1 * p.R1 / (p.m2 * p.R2); }, 'ω₂ = −ω₀m₁R₁²/(R₂²(m₁ + m₂))': function (p) { return -p.w * p.m1 * p.R1 * p.R1 / (p.R2 * p.R2 * (p.m1 + p.m2)); } },
 function () { return { m1: rnd(0.5, 5), m2: rnd(0.5, 5), R1: rnd(0.1, 0.5), R2: rnd(0.02, 0.1), w: rnd(5, 50) }; }, function (p) { var I1 = Idisco(p.m1, p.R1), I2 = Idisco(p.m2, p.R2), fN = 3;
  var r = rk4Fino(function (_, s) { var f = fN; return [-f * p.R1 / I1, -f * p.R2 / I2]; }, [p.w, 0], 1e-4, function (s) { return s[0] * p.R1 + s[1] * p.R2 <= 0; }); return r.y[1]; }, 1e-3);
function genD() { return { M1: rnd(0.5, 5), M2: rnd(0.5, 5), R: rnd(0.1, 0.5), mu: rnd(0.1, 0.6), w: rnd(5, 40) }; }
function dischi46(p) { var tau = tauFaccia(p.M2, p.R, p.mu), I1 = Idisco(p.M1, p.R), I2 = Idisco(p.M2, p.R); return function (_, s) { return [-tau / I1, tau / I2]; }; }
formule('b8-S9.46a', { 'ω₁ = ω₀ − 4μgM₂t/(3RM₁), ω₂ = 4μgt/(3R)': function (p) { return [p.w - 4 * p.mu * G * p.M2 * p.t / (3 * p.R * p.M1), 4 * p.mu * G * p.t / (3 * p.R)]; }, 'ω₁ = ω₀ − 2μgM₂t/(RM₁), ω₂ = 2μgt/R': function (p) { return [p.w - 2 * p.mu * G * p.M2 * p.t / (p.R * p.M1), 2 * p.mu * G * p.t / p.R]; }, 'ω₁ = ω₀ − 4μgt/(3R), ω₂ = 4μgt/(3R)': function (p) { return [p.w - 4 * p.mu * G * p.t / (3 * p.R), 4 * p.mu * G * p.t / (3 * p.R)]; }, 'ω₁ = ω₀, ω₂ = 4μgt/(3R)': function (p) { return [p.w, 4 * p.mu * G * p.t / (3 * p.R)]; } },
 function () { var p = genD(); p.t = 0.5 * 3 * p.R * p.w / (4 * p.mu * G * (1 + p.M2 / p.M1)) * rnd(0.2, 0.9) * 2; p.t = Math.min(p.t, 0.95 * 3 * p.R * p.w / (4 * p.mu * G * (1 + p.M2 / p.M1))); return p; }, function (p) { return rk4(dischi46(p), [p.w, 0], 0, p.t, 400); });
formule('b8-S9.46c', { 't* = 3Rω₀/(4μg(1 + M₂/M₁))': function (p) { return 3 * p.R * p.w / (4 * p.mu * G * (1 + p.M2 / p.M1)); }, 't* = 3Rω₀/(4μg)': function (p) { return 3 * p.R * p.w / (4 * p.mu * G); }, 't* = Rω₀/(2μg(1 + M₂/M₁))': function (p) { return p.R * p.w / (2 * p.mu * G * (1 + p.M2 / p.M1)); }, 't* = 3Rω₀/(4μg(1 + M₁/M₂))': function (p) { return 3 * p.R * p.w / (4 * p.mu * G * (1 + p.M1 / p.M2)); } },
 genD, function (p) { return rk4Fino(dischi46(p), [p.w, 0], 1e-3, function (s) { return s[0] <= s[1]; }).t; }, 1e-4);
formule('b8-S9.48', { 't = ((M + 6m)/b²)[P ln(P/(P − bV)) − bV]': function (p) { var bb = (p.M + 4 * p.m) * G * sin(p.a); return (p.M + 6 * p.m) / (bb * bb) * (p.P * Math.log(p.P / (p.P - bb * p.V)) - bb * p.V); }, 't = ((M + 4m)/b²)[P ln(P/(P − bV)) − bV]': function (p) { var bb = (p.M + 4 * p.m) * G * sin(p.a); return (p.M + 4 * p.m) / (bb * bb) * (p.P * Math.log(p.P / (p.P - bb * p.V)) - bb * p.V); },
 't = ((M + 6m)/b²)[P ln(P/(P − bV)) + bV]': function (p) { var bb = (p.M + 4 * p.m) * G * sin(p.a); return (p.M + 6 * p.m) / (bb * bb) * (p.P * Math.log(p.P / (p.P - bb * p.V)) + bb * p.V); }, 't = (M + 6m)V²/(2P)': function (p) { return (p.M + 6 * p.m) * p.V * p.V / (2 * p.P); } },
 function () { var p = { M: rnd(500, 1500), m: rnd(5, 30), a: rnd(0.02, 0.2), P: rnd(2e4, 8e4) }; p.V = 0.7 * p.P / ((p.M + 4 * p.m) * G * sin(p.a)) * rnd(0.3, 1); return p; }, function (p) { // K dalle ruote (dischi rotolanti, I integrato) e dal telaio; P = dK/dt + potenza del peso
  var rr = 0.3, Iw = Idisco(p.m, rr), K = function (v) { return 0.5 * p.M * v * v + 4 * (0.5 * p.m * v * v + 0.5 * Iw * (v / rr) * (v / rr)); }, mEff = (K(2) - 2 * K(1)) / 1;
  return simpson(function (v) { return mEff / (p.P / Math.max(v, 1e-300) - (p.M + 4 * p.m) * G * sin(p.a)); }, 0, p.V, 4000); }, 2e-4); // dt = m_eff dv/(P/v − peso lungo il piano)
// freni (es. 49): massa efficace 1, R = 1; decelerazione |a(v)|; tempo = ∫dv/|a|, spazio = ∫v dv/|a| (da ε a V₀, ε → 0)
function decel(tipo, c) { return tipo === 1 ? function () { return c; } : tipo === 2 ? function (v) { return c / v; } : function (v) { return c * v; }; }
function frena(tipo, V0, c, eps) { var a = decel(tipo, c), e = eps === undefined ? 0 : eps, n = 4000, lo = Math.max(e, 1e-12);
 return { t: simpson(function (v) { return 1 / a(Math.max(v, lo)); }, e, V0, n) - (tipo === 2 ? 0 : 0), s: simpson(function (v) { return Math.max(v, 0) / a(Math.max(v, lo)); }, e, V0, n) }; }
(function () { var tau = 2, P = 5, k = 0.7;
 var Vt = bis(function (V) { return frena(2, V, P).t - frena(1, V, tau).t; }, 0.5, 20), Vs = bis(function (V) { return frena(2, V, P).s - frena(1, V, tau).s; }, 0.5, 20), V3 = bis(function (V) { return frena(3, V, k).s - frena(1, V, tau).s; }, 0.5, 20);
 scelta('b8-S9.49c', { 'V₀ < 2PR/τ₀': 2 * P / tau, 'V₀ > 2PR/τ₀': -2 * P / tau, 'V₀ < PR/τ₀': P / tau, 'per nessun V₀': 0 }, Vt * (frena(2, 0.9 * Vt, P).t < frena(1, 0.9 * Vt, tau).t ? 1 : -1), 2e-3);
 scelta('b8-S9.49e', { 'V₀ < 3PR/(2τ₀)': 1.5 * P / tau, 'V₀ < 2PR/τ₀': 2 * P / tau, 'V₀ > 3PR/(2τ₀)': -1.5 * P / tau, 'V₀ < PR/(2τ₀)': 0.5 * P / tau }, Vs * (frena(2, 0.9 * Vs, P).s < frena(1, 0.9 * Vs, tau).s ? 1 : -1), 2e-3);
 scelta('b8-S9.49f', { 'V₀ > 2τ₀/k': 2 * tau / k, 'V₀ < 2τ₀/k': -2 * tau / k, 'V₀ > τ₀/k': tau / k, 'per nessun V₀': 0 }, V3 * (frena(3, 1.1 * V3, k).s < frena(1, 1.1 * V3, tau).s ? 1 : -1), 2e-3);
 var tlog = function (eps) { return simpson(function (u) { var v = Math.exp(u); return v / decel(3, k)(v); }, Math.log(eps), Math.log(5), 4000); }, t1 = tlog(1e-3), t2 = tlog(1e-6), v = rk4(function (_, s) { return [-k * s[0]]; }, [5], 0, 200, 20000)[0];
 t('S9.49d: con momento ∝ v il tempo per scendere a ε cresce senza limite (ε: 10⁻³ → 10⁻⁶ aggiunge ln(1000)/k, integrale in v = eᵘ) e dopo 200 s v > 0', v > 0 && Math.abs(t2 - t1 - Math.log(1000) / k) < 1e-3 && /^per nessun V₀/.test(giusta('b8-S9.49d')), [t1, t2, v]); })();
formule('b8-S9.50', { 'ÿ_cm = −(3g/4)[sin²(α/2) + 2cos(α/2)(√3/2 − cos(α/2))]': function (p) { var c = cos(p.al / 2), s = sin(p.al / 2); return -0.75 * G * (s * s + 2 * c * (S(3) / 2 - c)); }, 'ÿ_cm = −(3g/4)sin²(α/2)': function (p) { return -0.75 * G * Math.pow(sin(p.al / 2), 2); }, 'ÿ_cm = −(3g/2)[sin²(α/2) + 2cos(α/2)(√3/2 − cos(α/2))]': function (p) { var c = cos(p.al / 2), s = sin(p.al / 2); return -1.5 * G * (s * s + 2 * c * (S(3) / 2 - c)); }, 'ÿ_cm = −(3g/4)[sin²(α/2) + cos(α/2)(√3/2 − cos(α/2))]': function (p) { var c = cos(p.al / 2), s = sin(p.al / 2); return -0.75 * G * (s * s + c * (S(3) / 2 - c)); } },
 function () { return { al: rnd(61, 170) * RAD }; }, function (p) { var L = 1.3, sx = { m: 1, I: L * L / 12, r: function (q) { return [-L / 2 * sin(q[0]), L / 2 * cos(q[0])]; }, ang: function (q) { return q[0]; } }, dx = { m: 1, I: L * L / 12, r: function (q) { return [L / 2 * sin(q[0]), L / 2 * cos(q[0])]; }, ang: function (q) { return -q[0]; } }, f = lagrange([sx, dx]);
  var r = rk4Fino(f, [PI / 6, 0], 1e-3, function (s) { return s[0] >= p.al / 2; }); return accCM(f, dx, r.y)[1]; }, 2e-4);
formule('b8-S9.51', { 'a = 4(m + M)g sin α/(4m + 3M)': function (p) { return 4 * (p.m + p.M) * G * sin(p.a) / (4 * p.m + 3 * p.M); }, 'a = g sin α': function (p) { return G * sin(p.a); }, 'a = 2(m + M)g sin α/(2m + 3M)': function (p) { return 2 * (p.m + p.M) * G * sin(p.a) / (2 * p.m + 3 * p.M); }, 'a = (m + M)g sin α/(m + 3M/2)': function (p) { return (p.m + p.M) * G * sin(p.a) / (p.m + 1.5 * p.M); } },
 function () { return { m: rnd(0.5, 5), M: rnd(0.5, 5), a: rnd(0.1, 1.2) }; }, function (p) { var r = 0.1, rul = function (dx) { return { m: p.M, I: Idisco(p.M, r), r: function (q) { return [dx + q[1], r]; }, ang: function (q) { return -q[1] / r; } }; }, tav = { m: p.m, r: function (q) { return [q[0], 2 * r]; } };
  var R1 = rul(0), R2 = rul(1); // q = [x tavola, x centro dei rulli]; poi si impone il contatto in alto: x tavola = 2·x rulli
  var c = { m: p.m, r: function (q) { return [2 * q[0], 2 * r]; } }, r1 = { m: p.M, I: Idisco(p.M, r), r: function (q) { return [q[0], r]; }, ang: function (q) { return -q[0] / r; } };
  var vt = vPunto(r1, [0.3], [1], [0, r]); if (Math.abs(vt[0] - 2) > 1e-6) return NaN; // il punto in alto del rullo va come la tavola
  return 2 * lagrange([c, r1, Object.assign({}, r1)], { g: 0, U: function (q) { return -G * sin(p.a) * (p.m * 2 * q[0] + 2 * p.M * q[0]); } })(0, [0, 0])[1]; });
formule('b8-S9.53', { 'G = R[(189/289)^(3/2) + (10/17)^(3/2)√(2H/R − 2156/17³)]': function (p) { return p.R * (Math.pow(189 / 289, 1.5) + Math.pow(10 / 17, 1.5) * S(2 * p.H / p.R - 2156 / 4913)); }, 'G = R[(10/17)^(3/2)√(2H/R − 2156/17³)]': function (p) { return p.R * Math.pow(10 / 17, 1.5) * S(2 * p.H / p.R - 2156 / 4913); }, 'G = R[(189/289)^(1/2) + (10/17)√(2H/R)]': function (p) { return p.R * (S(189 / 289) + 10 / 17 * S(2 * p.H / p.R)); }, 'G = R[(189/289)^(3/2) + (10/7)^(1/2)√(2H/R − 2156/17³)]': function (p) { return p.R * (Math.pow(189 / 289, 1.5) + S(10 / 7) * S(2 * p.H / p.R - 2156 / 4913)); } },
 function () { var R = rnd(0.05, 0.5); return { R: R, H: R * rnd(1.5, 20) }; }, function (p) { var sf = { m: 1, I: Isfera(1, p.R), r: function (q) { return [p.R * sin(q[0]), p.H + p.R * cos(q[0])]; }, ang: function (q) { return -q[0]; } }, f = lagrange([sf]);
  var r = rk4Fino(f, [1e-6, 0], 1e-3 * S(p.R / G), function (s) { var a = accCM(f, sf, s); return a[0] * sin(s[0]) + (a[1] + G) * cos(s[0]) <= 0; }), c = sf.r([r.y[0]]), v = [p.R * cos(r.y[0]) * r.y[1], -p.R * sin(r.y[0]) * r.y[1]];
  var tt = (v[1] + S(v[1] * v[1] + 2 * G * (c[1] - p.R))) / G; return c[0] + v[0] * tt; }, 2e-4);
formule('b8-S9.54', { 'tan θ = 2(1/μs − H/L) se μs < L/(2H), altrimenti tan θ = 2H/L': function (p) { return p.mu < p.L / (2 * p.H) ? 2 * (1 / p.mu - p.H / p.L) : 2 * p.H / p.L; }, 'tan θ = 1/μs': function (p) { return 1 / p.mu; }, 'tan θ = 2H/L sempre': function (p) { return 2 * p.H / p.L; }, 'tan θ = 2(1/μs + H/L) se μs < L/(2H), altrimenti tan θ = 2H/L': function (p) { return p.mu < p.L / (2 * p.H) ? 2 * (1 / p.mu + p.H / p.L) : 2 * p.H / p.L; } },
 function () { var L = rnd(2, 3.5), H = rnd(0.4, 0.8); return { L: L, H: H, mu: rnd(0.1, 1.2) * L / (2 * H) * (rnd(0, 1) < 0.5 ? 0.7 : 1.3) / 1.2 }; }, function (p) { // per ogni θ: forza motrice massima con N₁, N₂ dall'equilibrio (risolto), poi massimo di a(θ)
  var Fmax = function (th) { return bis(function (F) { var N = risolvi([[1, 1], [-p.L / 2, p.L / 2]], [G * cos(th), -F * p.H]); return (F <= p.mu * N[0] + 1e-15 && N[1] >= 0) ? -1 : 1; }, 0, 100); };
  var th = argmax(function (th) { return G * sin(th) + Fmax(th); }, 0.01, PI / 2 - 0.01, 300); return Math.tan(th); }, 3e-3, 8);
// es. 55: rampa (X) con faccia a quarto di cerchio di centro (X, R); centro della sfera a (X − (R − r)cos ψ, R − (R − r)sin ψ)
function rampa(p, segno) { var D = p.R - p.r; return { ra: { m: p.M, r: function (q) { return [q[0], 0]; } }, sf: { m: p.m, I: Isfera(p.m, p.r), r: function (q) { return [q[0] - D * cos(q[1]), p.R - D * sin(q[1])]; }, ang: function (q) { return segno * D * q[1] / p.r; } }, D: D }; }
formule('b8-S9.55', { 'v = √(10g(R − r)M²/(7M² + 9mM + 2m²)), V = mv/M': function (p) { var v = S(10 * G * (p.R - p.r) * p.M * p.M / (7 * p.M * p.M + 9 * p.m * p.M + 2 * p.m * p.m)); return [v, p.m * v / p.M]; }, 'v = √(10g(R − r)/7), V = 0': function (p) { return [S(10 * G * (p.R - p.r) / 7), 0]; },
 'v = √(10g(R − r)M²/(7M² + 7mM + 2m²)), V = mv/M': function (p) { var v = S(10 * G * (p.R - p.r) * p.M * p.M / (7 * p.M * p.M + 7 * p.m * p.M + 2 * p.m * p.m)); return [v, p.m * v / p.M]; }, 'v = √(2g(R − r)M/(M + m)), V = mv/M': function (p) { var v = S(2 * G * (p.R - p.r) * p.M / (p.M + p.m)); return [v, p.m * v / p.M]; } },
 function () { var R = rnd(0.5, 2); return { R: R, r: R * rnd(0.05, 0.3), m: rnd(0.5, 5), M: rnd(0.5, 5) }; }, function (p) { // il segno della rotazione è quello che rende fermo il contatto rispetto alla rampa
  var sg = [1, -1].filter(function (sg) { var k = rampa(p, sg), q = [0.2, 0.7], qd = [0.4, 1.1], pc = [-p.r * cos(q[1]), -p.r * sin(q[1])], v = vPunto(k.sf, q, qd, pc); return Math.hypot(v[0] - qd[0], v[1]) < 1e-6; });
  if (sg.length !== 1) return NaN; var k = rampa(p, sg[0]), f = lagrange([k.ra, k.sf]), r = rk4Fino(f, [0, 1e-6, 0, 0], 1e-4, function (s) { return s[1] >= PI / 2; });
  var vs = vPunto(k.sf, r.y.slice(0, 2), r.y.slice(2), [0, 0]); return [Math.hypot(vs[0], vs[1]), Math.abs(r.y[2])]; }, 3e-4, 6);
formule('b8-S9.56', { 'h_min = 27(R − r)/10': function (p) { return 2.7 * (p.R - p.r); }, 'h_min = 5(R − r)/2': function (p) { return 2.5 * (p.R - p.r); }, 'h_min = 27R/10': function (p) { return 2.7 * p.R; }, 'h_min = 2(R − r)': function (p) { return 2 * (p.R - p.r); } },
 function () { var R = rnd(0.5, 2); return { R: R, r: R * rnd(0.05, 0.4) }; }, function (p) { return giroMorte(p.R, p.r).h; }, 3e-3, 4);
(function () { var w0 = 33.333 * 2 * PI / 60, R = 0.15, al = tauFaccia(1, R, 0.2) / Idisco(1, R), tt = rk4Fino(function (_, s) { return [al]; }, [0], 1e-4, function (s) { return s[0] >= w0; }).t;
 scelta('b8-S9.57', { '0,20 s': 0.20, '0,13 s': 0.13, '0,27 s': 0.27, '0,40 s': 0.40 }, tt, 1e-2); })();
(function () { var R = 0.1, m1 = 9, m2 = 3, m3 = 3, sf = { m: m3, I: Isfera(m3, R), r: function (q) { return [q[0] + q[1], R]; }, ang: function (q) { return -q[1] / R; } };
 var f = lagrange([{ m: m1, r: function (q) { return [5, -q[0]]; } }, { m: m2, r: function (q) { return [q[0], 0]; } }, sf]), d = f(0, [0, 0, 0, 0]), fr = m3 * (d[2] + d[3]);
 t('S9.58: la sfera rotola davvero (attrito richiesto ≤ μS m₃g)', Math.abs(fr) <= 0.25 * m3 * G, fr);
 scelta('b8-S9.58', { '6,87 m/s² (0,7g)': 0.7 * G, '7,36 m/s² (0,75g)': 0.75 * G, '5,89 m/s² (0,6g)': 0.6 * G, '6,54 m/s² (2g/3)': 2 * G / 3 }, d[2], 1e-4); })();
// es. 59: si provano i quattro regimi (fermo, rotola sotto la lastra, rotola sul piano, striscia ovunque) e si tiene quello coerente
function regime59(F) { var m = 1, R = 1, I = Idisco(m, R), N1 = 3 * m * G, N2 = 2 * m * G, s1 = 0.4, d1 = 0.3, s2 = 0.9, d2 = 0.8, ok = [];
 var x = risolvi([[1, 1], [-R, R]], [F, 0]); if (Math.abs(x[0]) <= s1 * N1 + 1e-12 && Math.abs(x[1]) <= s2 * N2 + 1e-12) ok.push(0); // fermo: f₁ + f₂ = F, R(f₂ − f₁) = 0
 var f1 = d1 * N1, y = risolvi([[m, 1], [-I / R, R]], [F - f1, R * f1]); if (y[0] > 0 && Math.abs(y[1]) <= s2 * N2) ok.push(y[0]); // in alto fermo: ω = v/R antiorario… α = a/R
 var f2 = d2 * N2, z = risolvi([[m, 1], [I / R, R]], [F - f2, -R * f2]); if (z[0] > 0 && Math.abs(z[1]) <= s1 * N1) ok.push(z[0]); // in basso fermo: α = −a/R
 var a = (F - d1 * N1 - d2 * N2) / m, al = (d2 * N2 - d1 * N1) * R / I; if (a + al * R > 0 && a - al * R > 0) ok.push(a);
 return ok; }
(function () { var lim = bis(function (F) { return regime59(F)[0] === 0 ? -1 : 1; }, 0.1, 60);
 scelta('b8-S9.59a', { '2,4 mg': 2.4, '1,2 mg': 1.2, '1,8 mg': 1.8, '3,0 mg': 3.0 }, lim / G, 1e-4);
 var r3 = regime59(3 * G), r5 = regime59(5 * G);
 t('S9.59: un solo regime coerente per F = 3mg e F = 5mg', r3.length === 1 && r5.length === 1, JSON.stringify([r3, r5]));
 scelta('b8-S9.59b', { '0,8 g': 0.8, '0,5 g': 0.5, '0,6 g': 0.6, '0,4 g': 0.4 }, r3[0] / G, 1e-4);
 scelta('b8-S9.59c', { '2,5 g': 2.5, '2,13 g': 2.13, '2,6 g': 2.6, '3,2 g': 3.2 }, r5[0] / G, 1e-3); })();
formule('b8-S9.60', { 'μD = 4V₀²M(6M + m)/(gL(7M + 2m)²)': function (p) { return 4 * p.V * p.V * p.M * (6 * p.M + p.m) / (G * p.L * Math.pow(7 * p.M + 2 * p.m, 2)); }, 'μD = 12V₀²/(49gL)': function (p) { return 12 * p.V * p.V / (49 * G * p.L); }, 'μD = 4V₀²M/(gL(7M + 2m))': function (p) { return 4 * p.V * p.V * p.M / (G * p.L * (7 * p.M + 2 * p.m)); }, 'μD = 4V₀²M(6M + m)/(gL(7M + 2m))': function (p) { return 4 * p.V * p.V * p.M * (6 * p.M + p.m) / (G * p.L * (7 * p.M + 2 * p.m)); } },
 function () { return { V: rnd(1, 5), M: rnd(0.5, 5), m: rnd(0.5, 5), L: rnd(1, 5) }; }, function (p) { var R = 0.1, I = Isfera(p.m, R);
  var rel = function (mu) { var f = function (_, s) { var fr = mu * p.m * G; return [-fr / p.m, fr * R / I, fr / p.M, s[0] - s[2]]; }; return rk4Fino(f, [p.V, 0, 0, 0], 1e-4, function (s) { return s[0] - s[1] * R - s[2] <= 0; }, 1e3).y[3]; };
  return bis(function (mu) { return rel(mu) - p.L / 2; }, 1e-3, 50); }, 1e-4, 6);
// es. 61: cuneo X (orizzontale, F verso la sponda = −x), sfera s su per il piano verso +x
function cuneo61(p, segno) { var R = 0.1, e = [cos(p.al), sin(p.al)]; return { cu: { m: p.M, r: function (q) { return [q[0], 0]; } }, sf: { m: p.m, I: Isfera(p.m, R), r: function (q) { return [q[0] + q[1] * e[0], q[1] * e[1]]; }, ang: function (q) { return segno * q[1] / R; } }, R: R, n: [-sin(p.al), cos(p.al)] }; }
function acc61(p) { var k = cuneo61(p, -1), v = vPunto(k.sf, [0.2, 0.3], [0.5, 1], [-k.R * k.n[0], -k.R * k.n[1]]); if (Math.hypot(v[0] - 0.5, v[1]) > 1e-6) return NaN;
 return lagrange([k.cu, k.sf], { Q: function () { return [-p.F, 0]; } })(0, [0, 0, 0, 0])[3]; }
function gen61() { return { M: rnd(0.5, 5), m: rnd(0.5, 5), al: rnd(0.1, 1.2) }; }
formule('b8-S9.61a', { 'F_MAX = (M + m)g tan α': function (p) { return (p.M + p.m) * G * Math.tan(p.al); }, 'F_MAX = mg tan α': function (p) { return p.m * G * Math.tan(p.al); }, 'F_MAX = (M + m)g sin α': function (p) { return (p.M + p.m) * G * sin(p.al); }, 'F_MAX = (M + m)g/tan α': function (p) { return (p.M + p.m) * G / Math.tan(p.al); } },
 gen61, function (p) { return bis(function (F) { return acc61(Object.assign({}, p, { F: F })); }, 0, 1e3); });
formule('b8-S9.61b', { 'a = 5(F cos α − (M + m)g sin α)/((2 + 5sin²α)m + 7M)': function (p) { return 5 * (p.F * cos(p.al) - (p.M + p.m) * G * sin(p.al)) / ((2 + 5 * Math.pow(sin(p.al), 2)) * p.m + 7 * p.M); }, 'a = 5(F cos α − (M + m)g sin α)/(7(M + m))': function (p) { return 5 * (p.F * cos(p.al) - (p.M + p.m) * G * sin(p.al)) / (7 * (p.M + p.m)); }, 'a = (F cos α − (M + m)g sin α)/((2 + 5sin²α)m + 7M)': function (p) { return (p.F * cos(p.al) - (p.M + p.m) * G * sin(p.al)) / ((2 + 5 * Math.pow(sin(p.al), 2)) * p.m + 7 * p.M); }, 'a = 5(F cos α − mg sin α)/(7m)': function (p) { return 5 * (p.F * cos(p.al) - p.m * G * sin(p.al)) / (7 * p.m); } },
 function () { var p = gen61(); p.F = (p.M + p.m) * G * Math.tan(p.al) * rnd(1.2, 3); return p; }, acc61);
formule('b8-S9.64', { 'V = √(6mgL/(7m + 5M))': function (p) { return S(6 * p.m * G * p.L / (7 * p.m + 5 * p.M)); }, 'V = √(6mgL/(7m + 10M))': function (p) { return S(6 * p.m * G * p.L / (7 * p.m + 10 * p.M)); }, 'V = √(6mgL/(5m + 7M))': function (p) { return S(6 * p.m * G * p.L / (5 * p.m + 7 * p.M)); }, 'V = √(2mgL/(m + M))': function (p) { return S(2 * p.m * G * p.L / (p.m + p.M)); } },
 function () { var M = rnd(0.5, 5); return { m: M * rnd(0.2, 3.4), M: M, L: rnd(0.2, 1) }; }, function (p) { var L = p.L, sf = { m: p.m, I: Isfera(p.m, 2 * L), r: function (q) { return [2 * L * cos(q[0]), L + 2 * L * sin(q[0])]; }, ang: function (q) { return q[0]; } }, cubo = { m: p.M, r: function (q) { return [4 * L * cos(q[0]), L / 2]; } }, f = lagrange([sf, cubo]);
  var s = [Math.asin(0.8), 0], spinge = true, d0 = Math.hypot(4 * L * cos(s[0]) - 2 * L * cos(s[0]), L - L - 2 * L * sin(s[0])); if (Math.abs(d0 - 2 * L) > 1e-12) return NaN; // lo spigolo del cubo è sulla superficie della sfera
  while (sin(s[0]) > 0.5) { if (accCM(f, cubo, s)[0] < -1e-9) spinge = false; s = rk4(f, s, 0, 1e-3 * S(L / G), 1); }
  var r = rk4Fino(f, s, 1e-4 * S(L / G), function (y) { return sin(y[0]) <= 0.5; }); return spinge ? Math.abs(4 * L * sin(r.y[0]) * r.y[1]) : NaN; }, 1e-3, 6);
(function () { // il contatto regge fino in fondo solo se m < 25M/7: soglia cercata per bisezione sulla minima accelerazione del cubo
 var minA = function (ratio) { var L = 0.5, sf = { m: ratio, I: 0.4 * ratio * 4 * L * L, r: function (q) { return [2 * L * cos(q[0]), L + 2 * L * sin(q[0])]; }, ang: function (q) { return q[0]; } }, cubo = { m: 1, r: function (q) { return [4 * L * cos(q[0]), L / 2]; } }, f = lagrange([sf, cubo]);
  var s = [Math.asin(0.8), 0], mn = 1e9; while (sin(s[0]) > 0.5) { mn = Math.min(mn, accCM(f, cubo, s)[0]); s = rk4(f, s, 0, 5e-4 * S(L / G), 1); } return mn; };
 var r = bis(minA, 1, 10); t('S9.64: il cubo resta attaccato alla sfera fino in fondo solo per m/M < 25/7 (simulato: ' + r.toFixed(3) + ')', vicino(r, 25 / 7, 1e-2) && /25M\/7/.test(Qz['b8-S9.64'].f)); })();

/* ---------- compiti veri ---------- */
function cuneoC1(p) { var R = 0.1, e = [cos(p.a), -sin(p.a)]; return lagrange([{ m: p.M, r: function (q) { return [q[0], 0]; } }, { m: p.m, I: Isfera(p.m, R), r: function (q) { return [q[0] + q[1] * e[0], q[1] * e[1]]; }, ang: function (q) { return -q[1] / R; } }]); }
formule('ex-C1-2223-3', { 'A = 5mg sin α cos α/(7M + 2m + 5m sin²α)': function (p) { return 5 * p.m * G * sin(p.a) * cos(p.a) / (7 * p.M + 2 * p.m + 5 * p.m * Math.pow(sin(p.a), 2)); }, 'A = mg sin α cos α/(M + m sin²α)': function (p) { return p.m * G * sin(p.a) * cos(p.a) / (p.M + p.m * Math.pow(sin(p.a), 2)); }, 'A = 5mg sin α cos α/(7(M + m))': function (p) { return 5 * p.m * G * sin(p.a) * cos(p.a) / (7 * (p.M + p.m)); }, 'A = 5mg sin α cos α/(7M + 2m)': function (p) { return 5 * p.m * G * sin(p.a) * cos(p.a) / (7 * p.M + 2 * p.m); } },
 function () { return { m: rnd(0.5, 5), M: rnd(0.5, 5), a: rnd(0.1, 1.4) }; }, function (p) { return Math.abs(cuneoC1(p)(0, [0, 0, 0, 0])[2]); });
formule('ex-A5-2324-2', { 'A = 3F/(3M + m₁ + m₂)': function (p) { return 3 * p.F / (3 * p.M + p.m1 + p.m2); }, 'A = F/(M + m₁ + m₂)': function (p) { return p.F / (p.M + p.m1 + p.m2); }, 'A = 3F/(3M + 2m₁ + 2m₂)': function (p) { return 3 * p.F / (3 * p.M + 2 * p.m1 + 2 * p.m2); }, 'A = F(r₁ + r₂)/(M(r₁ + r₂) + m₁r₁ + m₂r₂)': function (p) { return p.F * (p.r1 + p.r2) / (p.M * (p.r1 + p.r2) + p.m1 * p.r1 + p.m2 * p.r2); } },
 function () { return { M: rnd(0.5, 5), m1: rnd(0.5, 5), m2: rnd(0.5, 5), r1: rnd(0.05, 0.3), r2: rnd(0.05, 0.3), F: rnd(1, 20) }; }, function (p) { // q = [X slitta, x telaio]
  var c = function (m, r) { return { m: m, I: Idisco(m, r), r: function (q) { return [q[1], r]; }, ang: function (q) { return (q[0] - q[1]) / r; } }; };
  return lagrange([{ m: p.M, r: function (q) { return [q[0], 0]; } }, c(p.m1, p.r1), c(p.m2, p.r2)], { Q: function () { return [p.F, 0]; } })(0, [0, 0, 0, 0])[2]; });
function biliardo(m, R, J, hc, mu) { var I = Isfera(m, R), v0 = J / m, w0 = J * (hc - R) / I; return striscia(m, I, R, v0, w0, mu); } // hc = quota del colpo, ω > 0 = in avanti
function genB() { return { m: rnd(0.1, 0.3), R: rnd(0.02, 0.04), J: rnd(0.2, 2), mu: rnd(0.1, 0.4) }; }
formule('ex-A3-2425-1a', { 't* = 9J/(14μD mg)': function (p) { return 9 * p.J / (14 * p.mu * p.m * G); }, 't* = 2J/(7μD mg)': function (p) { return 2 * p.J / (7 * p.mu * p.m * G); }, 't* = J/(μD mg)': function (p) { return p.J / (p.mu * p.m * G); }, 't* = 5J/(14μD mg)': function (p) { return 5 * p.J / (14 * p.mu * p.m * G); } },
 genB, function (p) { return biliardo(p.m, p.R, p.J, p.R / 2, p.mu).t; }, 2e-3);
formule('ex-A3-2425-1b', { 'x = 171J²/(392μD m²g)': function (p) { return 171 * p.J * p.J / (392 * p.mu * p.m * p.m * G); }, 'x = 81J²/(392μD m²g)': function (p) { return 81 * p.J * p.J / (392 * p.mu * p.m * p.m * G); }, 'x = 9J²/(14μD m²g)': function (p) { return 9 * p.J * p.J / (14 * p.mu * p.m * p.m * G); }, 'x = J²/(2μD m²g)': function (p) { return p.J * p.J / (2 * p.mu * p.m * p.m * G); } },
 genB, function (p) { return biliardo(p.m, p.R, p.J, p.R / 2, p.mu).x; }, 2e-3);
(function () { var p = { m: 0.17, R: 0.028, J: 1, mu: 0.2 }, s = biliardo(p.m, p.R, p.J, p.R / 2, p.mu);
 scelta('ex-A3-2425-1c', { '5J/(14m), in avanti, rotolando senza strisciare': 5 / 14, '5J/(7m), in avanti, rotolando senza strisciare': 5 / 7, '0: si ferma e resta ferma': 0, '5J/(14m), all\'indietro, per effetto della rotazione': -5 / 14 }, Math.abs(s.w * p.R - s.v) < 1e-6 * s.v ? s.v * p.m / p.J : NaN, 2e-3); })();
(function () { var m = 0.17, R = 0.028, J = 1, hc = bis(function (h) { var s = biliardo(m, R, J, h, 0.2); return s.v - 9 / 7 * J / m; }, R, 2 * R);
 scelta('ex-A2-2526-2', { 'h = 9R/5': 1.8, 'h = 7R/5': 1.4, 'h = 2R': 2, 'h = 8R/5': 1.6 }, hc / R, 1e-4); })();
formule('ex-A3-2425-2', { 'ω = √(4(F − πμD mg/3)/(mR))': function (p) { return S(4 * (p.F - PI * p.mu * p.m * G / 3) / (p.m * p.R)); }, 'ω = √(4F/(mR))': function (p) { return S(4 * p.F / (p.m * p.R)); }, 'ω = √(4(F − πμD mg/2)/(mR))': function (p) { return S(4 * (p.F - PI * p.mu * p.m * G / 2) / (p.m * p.R)); }, 'ω = √(4(πF/2 − πμD mg/3)/(mR))': function (p) { return S(4 * (PI * p.F / 2 - PI * p.mu * p.m * G / 3) / (p.m * p.R)); } },
 function () { var p = { m: rnd(0.5, 5), R: rnd(0.1, 0.5), mu: rnd(0.1, 0.5) }; p.F = p.mu * p.m * G * rnd(1.2, 4); return p; }, function (p) { // A parte in alto, F lungo +x: momento = |r × F| = FR cos θ
  var tau = tauFaccia(p.m, p.R, p.mu), I = Idisco(p.m, p.R); return rk4Fino(function (_, s) { return [s[1], (p.F * p.R * cos(s[0]) - tau) / I]; }, [0, 0], 1e-4, function (s) { return s[0] >= PI / 2; }).y[1]; }, 2e-4);
(function () { var R = 0.35, V = 1, w = V / R, T = 2 * PI / w, vel = function (tt) { var th = w * tt, p = [-R * sin(th), -R * cos(th)]; return Math.hypot(V - w * p[1] * -1 * -1 + 0, w * p[0]) ; };
 var vP = function (tt) { var th = w * tt, p = [-R * sin(th), -R * cos(th)], c = { m: 1, r: function (q) { return [q[0], R]; }, ang: function (q) { return -q[0] / R; } }, v = vPunto(c, [V * tt], [V], p); return Math.hypot(v[0], v[1]); };
 scelta('ex-A3-1819-1', { '4V₀/π': 4 / PI, 'V₀': 1, '2V₀': 2, 'πV₀/2': PI / 2 }, simpson(vP, 0, T, 4000) / T, 1e-4); })();
(function () { var buono = true; // spostamento del pedale basso rispetto al suolo quando la bici arretra di 1 (ruote 26–29", pedivelle 165–175 mm, corone 22–53, pignoni 11–42)
 [[0.33, 0.165, 22, 42], [0.37, 0.175, 53, 11], [0.34, 0.17, 34, 34], [0.33, 0.165, 22, 11]].forEach(function (c) { var giroRuota = -1 / c[0], giroPedivella = giroRuota * c[3] / c[2], avanti = -c[1] * giroPedivella, spost = -1 + avanti; if (!(spost < 0)) buono = false; });
 t('A1-1112-1: per ogni bici reale il pedale basso arretra rispetto al suolo quando la bici arretra (lavoro della forza positivo)', buono && /^all'indietro/.test(giusta('ex-A1-1112-1'))); })();
(function () { var R = 1, d = simpson(function (y) { return y * 2 * S(R * R - y * y); }, 0, R, 4000) / (PI * R * R / 2);
 scelta('ex-A6-2223-2', { 'α₀ = arcsin(4/(3π)) ≈ 25,1°': Math.asin(4 / (3 * PI)) / RAD, 'α₀ = arctan(4/(3π)) ≈ 23,0°': Math.atan(4 / (3 * PI)) / RAD, 'α₀ = arcsin(2/π) ≈ 39,5°': Math.asin(2 / PI) / RAD, 'α₀ = 30°': 30 }, Math.asin(d / R) / RAD, 1e-4); })();
(function () { // cilindro di sotto a destra: incognite N, F (contatto in alto), Ng, fg (pavimento), con Nb (contatto tra i due di sotto) fissato; si minimizza l'attrito richiesto
 var W = 1, c30 = cos(PI / 6), s30 = sin(PI / 6), req = function (Nb) { // forza dal cilindro alto sul basso: −N·n + F·t, n = (−s30, c30) verso l'alto, t = (−c30, −s30)
  var A = [[s30, -c30, 0, 1], [-c30, -s30, 1, 0], [0, 1, 0, 1], [2 * c30, 2 * s30, 0, 0]], x = risolvi(A, [-Nb, W, 0, W]); return Math.max(Math.abs(x[1]) / x[0], Math.abs(x[3]) / x[2]); };
 var best = 1e9; for (var Nb = 0; Nb <= 1; Nb += 0.01) best = Math.min(best, req(Nb));
 scelta('ex-A1-1617-2', { 'μ = 2 − √3 ≈ 0,27': 2 - S(3), 'μ = (2 − √3)/3 ≈ 0,09': (2 - S(3)) / 3, 'μ = 1/√3 ≈ 0,58': 1 / S(3), 'μ = √3/6 ≈ 0,29': S(3) / 6 }, best, 1e-6); })();
(function () { var bene = true; [[1, 1.5], [1, 1.9], [1, 2.1], [1, 3], [0.5, 0.7]].forEach(function (c) { var R = c[0], L = c[1], y = function (th) { var T = [R * sin(th), R * cos(th)], B = [T[0] - R * th * cos(th), T[1] + R * th * sin(th)]; return B[1] + L / 2 * cos(th); };
  var d2 = (y(1e-3) - 2 * y(0) + y(-1e-3)) / 1e-6; if ((d2 > 0) !== (L < 2 * R)) bene = false; });
 t('A4-2223-2a: la quota del CM del cubo che rotola ha un minimo (stabile) solo per L < 2R', bene && giusta('ex-A4-2223-2a') === 'L < 2R'); })();

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
