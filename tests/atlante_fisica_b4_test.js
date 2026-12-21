/* Test dei laboratori del Blocco 4 di Fisica (materie/fisica/b4/atlante.js).
 * Piano inclinato: stato (fermo / in moto) e accelerazione ricalcolati provando le ipotesi e confermati simulando il moto.
 * Curva: velocità minima, massima e senza attrito trovate per bisezione risolvendo l'equilibrio (N, f) a ogni velocità.
 * Corpi sovrapposti: regimi provati uno per uno con le equazioni di Newton dei due corpi. Guida rotante: zeri e stabilità
 * della forza tangente trovati su griglia. Eulero: passi rifatti qui e soluzione esatta presa da Runge–Kutta. Ogni domanda
 * generata deve avere la risposta giusta tra le opzioni e uguale al calcolo indipendente. */
global.FisNum = require('../materie/fisica/core/num.js');
global.FisUI = require('../materie/fisica/core/ui.js');
var A = require('../materie/fisica/b4/atlante.js'), C = A._core, N = global.FisNum;
var ok = 0, ko = 0, G = 9.81, RAD = Math.PI / 180, PI = Math.PI;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200; i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
function gauss2(a, b, c, d, e, f) { var D = a * d - b * c; return [(e * d - b * f) / D, (a * f - e * c) / D]; } // [a b; c d][x y] = [e f]
var semi = 31; function rnd(a, c) { semi = (semi * 1103515245 + 12345) % 2147483648; return a + (c - a) * semi / 2147483648; }
function controllaDomande(nome, tipi, gen, vero, n, numerica) {
 var buone = true, info = '';
 tipi.forEach(function (tp) { for (var i = 0; i < (n || 200); i++) { var e = gen(tp), v = vero(e);
  var giusta = numerica === false ? true : (N.fmt(e.atteso, 3) + ' ' + e.opz[e.ok].split(' ').slice(1).join(' ')).trim() === e.opz[e.ok];
  if (!(e.opz.length === 4 && giusta && (numerica === false ? v === e.opz[e.ok] : vicino(e.atteso, v, 1e-6)) && e.opz.every(function (o, j) { return e.opz.indexOf(o) === j; }) && e.tool === tp)) { buone = false; info = tp + ': ' + e.testo + ' | ' + e.opz.join(' / ') + ' | atteso ' + e.atteso + ' vero ' + v; } } });
 t(nome, buone, info || undefined);
}

/* ---------- piano inclinato ---------- */
function pianoQui(p) { // ipotesi "fermo": attrito richiesto; altrimenti moto nel verso della risultante, attrito dinamico opposto
 var th = p.th * RAD, Nn = p.m * G * Math.cos(th), richiesto = p.m * G * Math.sin(th) - p.F; // attrito che serve, > 0 verso l'alto
 if (Math.abs(richiesto) <= p.ms * Nn) return { fermo: true, a: 0, f: richiesto };
 var su = p.F > p.m * G * Math.sin(th), a = (p.F - p.m * G * Math.sin(th) - (su ? 1 : -1) * p.md * Nn) / p.m;
 return { fermo: false, a: a, f: (su ? -1 : 1) * p.md * Nn };
}
var buonoP = true, infoP = '';
for (var i = 0; i < 400; i++) {
 var p = { th: rnd(0, 80), ms: rnd(0, 1.5), md: 0, m: rnd(0.5, 10), F: rnd(-100, 150) }; p.md = p.ms * rnd(0.3, 1);
 var R = C.piano(p), Q = pianoQui(p);
 var c1 = R.fermo === Q.fermo && vicino(R.a, Q.a, 1e-9) && vicino(R.attrito, Q.f, 1e-9);
 if (!Q.fermo) { var y = rk4(function () { return [0, Q.a]; }, [0, 0], 0, 0.01, 1); c1 = c1 && (y[1] > 0) === (Q.a > 0); } // in moto nel verso della risultante
 if (!c1) { buonoP = false; infoP = JSON.stringify(p) + ' ' + JSON.stringify(R); }
}
t('piano: stato, attrito e accelerazione = ipotesi provate qui (400 casi)', buonoP, infoP || undefined);
controllaDomande('domande sul piano: risposta = calcolo indipendente', ['pangolo', 'pacc', 'pattrito', 'pforza'], C.genPiano, function (e) {
 var p = e.par;
 if (e.tipo === 'pangolo') return bis(function (th) { return pianoQui({ th: th, ms: p.ms, md: p.md, m: 1, F: 0 }).fermo ? -1 : 1; }, 0, 89.9);
 if (e.tipo === 'pacc') { var r = pianoQui(p); return r.fermo ? NaN : -r.a; }
 if (e.tipo === 'pattrito') { var r2 = pianoQui(p); return r2.fermo ? r2.f : NaN; }
 return bis(function (F) { var th = p.th * RAD; return F - p.m * G * Math.sin(th) - p.md * p.m * G * Math.cos(th); }, 0, 1e4); // forza per a = 0 in salita
}, 150);

/* ---------- curva ---------- */
function curvaQui(th, mu, R, v) { // equilibrio nel piano della sezione: N e f (f > 0 verso l'interno, lungo la strada in giù)
 var s = Math.sin(th * RAD), c = Math.cos(th * RAD), x = gauss2(s, c, c, -s, v * v / R, G); return { N: x[0], f: x[1] }; }
function tiene(th, mu, R, v) { var q = curvaQui(th, mu, R, v); return q.N > 0 && Math.abs(q.f) <= mu * q.N; }
var buonoC = true, infoC = '';
[[0, 0.5, 80], [15, 0.5, 80], [30, 0.2, 100], [40, 0.3, 50], [60, 0.8, 30]].forEach(function (q) {
 var Cv = C.curva({ th: q[0], ms: q[1], R: q[2], v: 0 }), vs = [];
 for (var v = 0.01; v < 400; v += 0.01) vs.push(tiene(q[0], q[1], q[2], v));
 var primo = vs.indexOf(true), ultimo = vs.lastIndexOf(true), vmin = primo <= 0 ? 0 : (primo + 1) * 0.01, vmax = ultimo === vs.length - 1 ? Infinity : (ultimo + 1) * 0.01;
 var vid = bis(function (v) { return curvaQui(q[0], 0, q[2], v).f; }, 0, 400);
 var c1 = (vmin === 0 ? Cv.vmin === 0 : Math.abs(Cv.vmin - vmin) < 0.02) && (vmax === Infinity ? !isFinite(Cv.vmax) : Math.abs(Cv.vmax - vmax) < 0.02) && (q[0] === 0 ? Cv.videale === 0 : vicino(Cv.videale, vid, 1e-6));
 [5, 17, 33].forEach(function (v) { var Cz = C.curva({ th: q[0], ms: q[1], R: q[2], v: v }), Qz = curvaQui(q[0], q[1], q[2], v); if (!(vicino(Cz.N, Qz.N, 1e-9) && vicino(Cz.f, Qz.f, 1e-9) && Cz.tiene === tiene(q[0], q[1], q[2], v))) c1 = false; });
 if (!c1) { buonoC = false; infoC = q.join(',') + ': ' + Cv.vmin + '/' + vmin + ' ' + Cv.vmax + '/' + vmax; }
});
t('curva: vmin, vmax, velocità senza attrito e attrito richiesto = equilibrio risolto qui', buonoC, infoC || undefined);
t('senza attrito: vmin = vmax = √(gR tan θ)', (function () { var Cv = C.curva({ th: 10, ms: 0, R: 200, v: 0 }), vid = bis(function (v) { return curvaQui(10, 0, 200, v).f; }, 0, 400); return vicino(Cv.vmin, vid, 1e-9) && vicino(Cv.vmax, vid, 1e-9) && vicino(Cv.videale, vid, 1e-9); })());
t('imbuto della scheda (es. 16): θ = 30°, μ = 0,5, R = 9,81 cm ⇒ ω tra 2,45 e 12,3 rad/s', (function () { var Cv = C.curva({ th: 30, ms: 0.5, R: 0.0981, v: 0 }); return vicino(Cv.vmin / 0.0981, 2.450, 1e-3) && vicino(Cv.vmax / 0.0981, 12.31, 1e-3); })());
controllaDomande('domande sulla curva: risposta = bisezione sull\'equilibrio', ['cmax', 'cideale', 'cmin'], C.genCurva, function (e) {
 var p = e.par;
 if (e.tipo === 'cideale') return bis(function (v) { return curvaQui(p.th, 0, p.R, v).f; }, 0, 1000);
 if (e.tipo === 'cmax') return bis(function (v) { return tiene(p.th, p.ms, p.R, v) ? -1 : 1; }, Math.max(C.curva(p).videale, 0), 5000);
 return bis(function (v) { return tiene(p.th, p.ms, p.R, v) ? 1 : -1; }, 0, C.curva(p).videale);
}, 150);

/* ---------- corpi sovrapposti ---------- */
function slitteQui(p) { // ipotesi "insieme", altrimenti strisciano con attrito dinamico μmg
 var a = p.F / (p.m + p.M), fSopra = p.dove === 'sotto' ? p.m * a : p.F - p.m * a; // attrito sul corpo di sopra (in avanti se > 0) … dalla sua equazione
 if (Math.abs(fSopra) <= p.mu * p.m * G) return { insieme: true, aSopra: a, aSotto: a };
 if (p.dove === 'sotto') return { insieme: false, aSopra: p.mu * G, aSotto: (p.F - p.mu * p.m * G) / p.M };
 return { insieme: false, aSopra: (p.F - p.mu * p.m * G) / p.m, aSotto: p.mu * p.m * G / p.M };
}
var buonoS = true, infoS = '';
for (var k = 0; k < 400; k++) {
 var ps = { m: rnd(0.5, 10), M: rnd(0.5, 10), mu: rnd(0.05, 1), dove: rnd(0, 1) < 0.5 ? 'sopra' : 'sotto', F: rnd(0, 200) }, Rs = C.slitte(ps), Qs = slitteQui(ps);
 var cS = Rs.insieme === Qs.insieme && vicino(Rs.aSopra, Qs.aSopra, 1e-9) && vicino(Rs.aSotto, Qs.aSotto, 1e-9) && (Qs.insieme || (ps.dove === 'sotto' ? Qs.aSotto > Qs.aSopra : Qs.aSopra > Qs.aSotto)); // chi è tirato va più veloce
 if (!cS) { buonoS = false; infoS = JSON.stringify(ps); }
}
t('corpi sovrapposti: regime e accelerazioni = ipotesi provate qui (400 casi)', buonoS, infoS || undefined);
t('scheda es. 3 (F = kt sulla scatola): soglia e istante a₂ = 3a₁ come nella scheda', (function () { var M1 = 3, M2 = 1, mu = 0.4, k = 2, S = C.slitte({ m: M2, M: M1, mu: mu, dove: 'sopra', F: 0 }), tA = S.soglia / k, tB = mu * G * M2 * (M1 + 3 * M2) / (k * M1), r = C.slitte({ m: M2, M: M1, mu: mu, dove: 'sopra', F: k * tB });
 return vicino(tA, mu * G * M2 * (M1 + M2) / (k * M1), 1e-12) && vicino(r.aSopra, 3 * r.aSotto, 1e-9); })());
controllaDomande('domande sui corpi sovrapposti: risposta = ipotesi provate qui', ['ssoglia', 'sacc'], C.genSlitte, function (e) {
 var p = e.par; if (e.tipo === 'ssoglia') return bis(function (F) { return slitteQui({ m: p.m, M: p.M, mu: p.mu, dove: p.dove, F: F }).insieme ? -1 : 1; }, 0, 1e4);
 return slitteQui(p)[e.chi];
}, 150);

/* ---------- guida rotante ---------- */
function zeri(R, w) { // forza tangente da peso e centrifuga scritte in componenti: f = (−g ê_z + ω² x ê_x)·t̂, con x = R sin θ e t̂ = (cos θ, sin θ)
 var f = function (th) { return w * w * R * Math.sin(th) * Math.cos(th) - G * Math.sin(th); }, out = [], n = 36001;
 for (var i = 0; i < n - 1; i++) { var a = -PI + 0.0007 + 2 * PI * i / (n - 1), c = a + 2 * PI / (n - 1), fa = f(a), fc = f(c);
  if (fa === 0 || fa * fc < 0) { var z = fa === 0 ? a : bis(f, a, c); if (!out.some(function (q) { return Math.abs(q.th - z) < 1e-6; })) out.push({ th: z, stabile: (f(z + 1e-6) - f(z - 1e-6)) < 0 }); } }
 return { f: f, eq: out };
}
var buonoA = true, infoA = '';
[[0.5, 2], [0.5, 4.5], [0.5, 8], [1, 1], [1, 6], [0.2, 12], [1.5, 2.5]].forEach(function (q) {
 var An = C.anello({ R: q[0], w: q[1] }), Z = zeri(q[0], q[1]);
 var norm = function (x) { return Math.abs(Math.abs(x) - PI) < 1e-6 ? PI : x; };
 var lab = An.eq.map(function (e) { return { th: norm(e.th), stabile: e.stabile }; }).sort(function (a, b) { return a.th - b.th; }), qui = Z.eq.map(function (e) { return { th: norm(e.th), stabile: e.stabile }; }).sort(function (a, b) { return a.th - b.th; });
 var c1 = lab.length === qui.length && lab.every(function (e, j) { return Math.abs(e.th - qui[j].th) < 1e-6 && e.stabile === qui[j].stabile; }) && [0.3, 1, 2.5].every(function (th) { return vicino(An.ft(th), Z.f(th) * q[0], 1e-9); });
 if (!c1) { buonoA = false; infoA = q.join(',') + ' ' + JSON.stringify(lab) + ' vs ' + JSON.stringify(qui); }
});
t('guida rotante: equilibri, stabilità e forza tangente = calcolo su griglia', buonoA, infoA || undefined);
controllaDomande('domande sulla guida rotante: risposta = calcolo su griglia', ['acrit', 'aeq'], C.genAnello, function (e) {
 var p = e.par; if (e.tipo === 'acrit') return bis(function (w) { return zeri(p.R, w).eq.length > 2 ? 1 : -1; }, 0.01, 100);
 var lat = zeri(p.R, p.w).eq.filter(function (q) { return q.th > 1e-6 && q.th < PI - 1e-6; }); return lat.length ? lat[0].th / RAD : NaN;
}, 60);

/* ---------- Eulero ---------- */
function euleroQui(legge, c, dt, n) { var v = 0; for (var i = 0; i < n; i++) v = v + (G - c * (legge === 'lineare' ? v : v * v)) * dt; return v; }
function esattaQui(legge, c, T) { return rk4(function (_, z) { return [G - c * (legge === 'lineare' ? z[0] : z[0] * z[0])]; }, [0], 0, T, 4000)[0]; }
t('Eulero: passi e soluzione esatta del laboratorio = calcoli fatti qui', [['lineare', 0.5, 0.3, 7], ['quadratica', 0.05, 0.2, 12], ['lineare', 2, 0.05, 30], ['quadratica', 0.2, 0.1, 9]].every(function (q) {
 var Eu = C.eulero(q[0], q[1], q[2], q[2] * q[3]), E = C.esatta(q[0], q[1]);
 return Eu.v.length === q[3] + 1 && vicino(Eu.v[q[3]], euleroQui(q[0], q[1], q[2], q[3]), 1e-12) && vicino(E.v(q[2] * q[3]), esattaQui(q[0], q[1], q[2] * q[3]), 1e-8); }));
controllaDomande('domande sui due passi di Eulero: risposta = passi rifatti qui', ['eupassi'], C.genEulero, function (e) { return euleroQui(e.par.legge, e.par.c, e.par.dt, 2); }, 150);
controllaDomande('domande sull\'errore di Eulero: la risposta è il rapporto misurato qui', ['euerr'], C.genEulero, function (e) {
 var p = e.par, E = C.esatta(p.legge, p.c), T = 3 * E.tau, n = Math.round(T / p.dt), Tf = n * p.dt, e1 = Math.abs(euleroQui(p.legge, p.c, p.dt, n) - esattaQui(p.legge, p.c, Tf)), n2 = Math.round(T / (p.dt / 2)), e2 = Math.abs(euleroQui(p.legge, p.c, p.dt / 2, n2) - esattaQui(p.legge, p.c, n2 * p.dt / 2)), r = e2 / e1;
 var sc = [['si dimezza circa', 0.5], ['diventa circa un quarto', 0.25], ['resta circa uguale', 1], ['raddoppia circa', 2]];
 return sc.reduce(function (b, s) { return Math.abs(Math.log(r / s[1])) < Math.abs(Math.log(r / b[1])) ? s : b; })[0];
}, 100, false);

/* ---------- registrazione ---------- */
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/fisica/materia.js'); require('../materie/fisica/b4/dati.js');
var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b4'; })[0], unita = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = 1; }); });
t('strumenti: unità esistenti nel blocco', C.TOOLS.every(function (x) { return x.units.every(function (u) { return unita[u]; }); }));
t('strumenti: ogni tool delle domande è registrato', ['pangolo', 'pacc', 'pattrito', 'pforza', 'cmax', 'cideale', 'cmin', 'ssoglia', 'sacc', 'acrit', 'aeq', 'eupassi', 'euerr'].every(function (id) { return C.TOOLS.some(function (x) { return x.id === id && x.nascosto; }); }));
t('AtlasFisB4 dichiarato nel blocco', b.atlante.indexOf('AtlasFisB4') >= 0 && typeof A.mount === 'function');

console.log(ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
