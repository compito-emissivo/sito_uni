/* Test dei dati del Blocco 4 di Fisica (materie/fisica/b4/dati.js).
 * Ogni risposta è ricontrollata qui con calcoli indipendenti: equilibri e sistemi di corpi scritti come sistemi lineari
 * (equazioni di Newton per ogni corpo + vincoli) e risolti con l'eliminazione di Gauss scritta qui; i moti con attrito che
 * dipende dalla posizione, con resistenze o in riferimenti accelerati integrati con Runge–Kutta; i regimi di attrito
 * (fermi / insieme / strisciano) decisi provando le ipotesi una per una; minimi e soglie cercati su griglia fitta o per
 * bisezione. Per le risposte simboliche ogni opzione è tradotta in una funzione e valutata su dati a caso: solo la giusta
 * coincide con il calcolo. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/fisica/materia.js');
['b1', 'b2', 'b3', 'b4'].forEach(function (x) { require('../materie/fisica/' + x + '/dati.js'); });
var ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b4'; })[0], Qz = b.quesiti;
function giusta(id) { var q = Qz[id]; return q.o[q.a].slice(3); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200; i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
function argmin(f, a, c, n) { n = n || 20000; var best = a, fb = f(a); for (var i = 1; i <= n; i++) { var x = a + (c - a) * i / n, fx = f(x); if (fx < fb) { fb = fx; best = x; } } var h = (c - a) / n, lo = Math.max(a, best - h), hi = Math.min(c, best + h); for (var k = 0; k < 100; k++) { var m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (f(m1) < f(m2)) hi = m2; else lo = m1; } return (lo + hi) / 2; }
function gauss(A, c) { var n = c.length, M = A.map(function (r, i) { return r.concat([c[i]]); }); for (var k = 0; k < n; k++) { var p = k; for (var i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i; var tmp = M[k]; M[k] = M[p]; M[p] = tmp; for (var i2 = k + 1; i2 < n; i2++) { var f = M[i2][k] / M[k][k]; for (var j = k; j <= n; j++) M[i2][j] -= f * M[k][j]; } } var x = new Array(n); for (var r = n - 1; r >= 0; r--) { var s = M[r][n]; for (var j2 = r + 1; j2 < n; j2++) s -= M[r][j2] * x[j2]; x[r] = s / M[r][r]; } return x; }
var semi = 4242; function rnd(a, c) { semi = (semi * 1103515245 + 12345) % 2147483648; return a + (c - a) * semi / 2147483648; }
function uguali(a, v, tol) { if (Array.isArray(v)) return Array.isArray(a) && a.length === v.length && a.every(function (x, i) { return isFinite(x) && vicino(x, v[i], tol); }); return isFinite(a) && vicino(a, v, tol); }
function formule(id, ops, gen, vero, tol) {
 var ps = []; for (var i = 0; i < 20; i++) ps.push(gen());
 var testi = Qz[id].o.map(function (o) { return o.slice(3); });
 var mancanti = testi.filter(function (x) { return !ops[x]; });
 if (mancanti.length) { t(id + ': ogni opzione ha la sua formula', false, mancanti.join(' | ')); return; }
 var vv = ps.map(vero);
 var buone = testi.filter(function (x) { return ps.every(function (p, i) { return uguali(ops[x](p), vv[i], tol || 1e-4); }); });
 t(id + ': solo la giusta coincide con il calcolo indipendente', buone.length === 1 && buone[0] === giusta(id), buone.join(' | ') || 'nessuna');
}

/* ---------- struttura ---------- */
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b4-(RA\d+|Q\d+|S5\.\d+[a-e]?|D\d+)|ex-[AC]\d-\d{4}-\d[a-e]?)$/.test(v.id); }));
t('nessuna risposta incerta, ogni quesito con spiegazione', Object.keys(Qz).every(function (id) { return Qz[id].a !== null && typeof Qz[id].f === 'string' && Qz[id].f.length > 20; }));
t('ogni unità ha almeno un recupero attivo', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }); }));
t('opzioni tutte diverse', Object.keys(Qz).every(function (id) { var o = Qz[id].o.map(function (x) { return x.slice(3); }); return o.every(function (x, i) { return o.indexOf(x) === i; }); }));
var pos = [0, 0, 0, 0]; Object.keys(Qz).forEach(function (id) { pos[Qz[id].a]++; });
t('risposte giuste distribuite tra a, b, c, d', pos.every(function (n) { return n >= 8; }), pos.join(','));
t('13 recuperi attivi, 18 domande brevi, 30 voci della scheda, 11 compiti', ['ra', 'q', 'p', 'ex'].map(function (k) { return b.voci.filter(function (v) { return v.typ === k; }).length; }).join() === '13,18,30,11');
var altri = []; SITO.byMateria.fisica.blocchi.forEach(function (x) { if (x.id !== 'b4') x.voci.forEach(function (v) { altri.push(v.id); }); });
t('nessun id in comune con gli altri blocchi', b.voci.every(function (v) { return altri.indexOf(v.id) < 0; }));
t('la scheda copre gli es. 1–24 tranne il 13 (non c\'è) e il 17 (nel Blocco 2)', (function () { for (var k = 1; k <= 24; k++) { var c = b.voci.some(function (v) { return new RegExp('^b4-S5\\.' + k + '[a-e]?$').test(v.id); }); if (c === (k === 13 || k === 17)) return false; } return altri.indexOf('ex-A4-1516-2') >= 0; })());

/* ---------- domande brevi ---------- */
t('Q1: fermo ⇒ attrito = forza applicata = 6 N (< μsN = 9,81 N)', 6 < 0.5 * 2 * G && giusta('b4-Q1') === '6 N');
t('Q2: angolo limite arctan 0,4 = 21,8°', vicino(bis(function (th) { return Math.sin(th) - 0.4 * Math.cos(th); }, 0, 1) / RAD, 21.80, 1e-3) && giusta('b4-Q2') === '21,8°');
t('Q3: discesa simulata con attrito: 3,21 m/s²', (function () { var y = rk4(function () { return [0, G * (Math.sin(PI / 6) - 0.2 * Math.cos(PI / 6))]; }, [0, 0], 0, 1, 10)[1]; return vicino(y, 3.206, 1e-3); })() && giusta('b4-Q3') === '3,21 m/s²');
t('Q4: equilibrio lungo il piano in salita: 74,5 N', (function () { var x = gauss([[1, -0.3], [0, 1]], [10 * G * 0.5, 10 * G * Math.cos(PI / 6)]); return vicino(x[0], 74.54, 1e-3); })() && giusta('b4-Q4') === '74,5 N');
t('Q5: fermo (tan 20° < 0,5): f = mg sin 20° = 10,1 N', Math.tan(20 * RAD) < 0.5 && vicino(3 * G * Math.sin(20 * RAD), 10.07, 1e-3) && giusta('b4-Q5') === '10,1 N');
// Q6–Q7: soglia trovata per bisezione sull'attrito richiesto
function richiesto(F, dove, m, M) { var a = F / (m + M); return dove === 'sotto' ? m * a : M * a; }
t('Q6: forza sul carrello: soglia 15,7 N', vicino(bis(function (F) { return richiesto(F, 'sotto', 1, 3) - 0.4 * G; }, 0, 100), 15.70, 1e-3) && giusta('b4-Q6') === '15,7 N');
t('Q7: forza sul corpo di sopra: soglia 5,23 N', vicino(bis(function (F) { return richiesto(F, 'sopra', 1, 3) - 0.4 * G; }, 0, 100), 5.232, 1e-3) && giusta('b4-Q7') === '5,23 N');
t('Q8: caduta con −bv simulata fino a t = τ: 2,48 m/s', vicino(rk4(function (_, v) { return [G - 0.5 / 0.2 * v[0]]; }, [0], 0, 0.4, 4000)[0], 2.480, 1e-3) && giusta('b4-Q8') === '2,48 m/s');
t('Q9: caduta con −kv² (vt = 40 m/s) simulata: 20 m/s dopo 2,24 s', (function () { var c = G / 1600, tt = bis(function (T) { return rk4(function (_, v) { return [G - c * v[0] * v[0]]; }, [0], 0, T, 2000)[0] - 20; }, 0.5, 5); return vicino(tt, 2.240, 1e-3); })() && giusta('b4-Q9') === '2,24 s');
t('Q10: curva piana: √(μgr) = 19,8 m/s', vicino(bis(function (v) { return v * v / 50 - 0.8 * G; }, 0, 100), 19.81, 1e-3) && giusta('b4-Q10') === '19,8 m/s');
t('Q11: sopraelevazione: 22,2°', (function () { var th = bis(function (x) { var N = G / Math.cos(x); return N * Math.sin(x) - 400 / 100; }, 0.01, 1.5); return vicino(th / RAD, 22.18, 1e-3); })() && giusta('b4-Q11') === '22,2°');
t('Q12: giro della morte: N = 0 per v = √(gr) = 6,26 m/s', vicino(bis(function (v) { return v * v / 4 - G; }, 0, 50), 6.264, 1e-3) && giusta('b4-Q12') === '6,26 m/s');
t('Q13: pendolo conico: 3,37 rad/s', (function () { var th = PI / 6, x = gauss([[Math.cos(th), 0], [Math.sin(th), -Math.sin(th)]], [G, 0]); return vicino(Math.sqrt(x[0] / 1), 3.366, 1e-3); })() && giusta('b4-Q13') === '3,37 rad/s');
t('Q14: la componente tangente cambia il modulo di v', giusta('b4-Q14') === 'cambia il modulo della velocità');
t('Q15: pendolo nel vagone: arctan(a/g) = 11,5°', (function () { var x = gauss([[0, 1], [1, 0]], [2, G]); return vicino(Math.atan2(x[1], x[0]) / RAD, 11.52, 1e-3); })() && giusta('b4-Q15') === '11,5°');
t('Q16: centrifuga mω²r = 16 N verso l\'esterno', vicino(2 * 16 * 0.5, 16, 1e-12) && giusta('b4-Q16') === '16 N, verso l\'esterno');
t('Q17: due passi di Eulero: 1,86 m/s', (function () { var v = 0; for (var i = 0; i < 2; i++) v += (G - v) * 0.1; return vicino(v, 1.8639, 1e-4); })() && giusta('b4-Q17') === '1,86 m/s');
t('Q18: errore globale di Eulero ∝ Δt (rapporto misurato ≈ 1/2)', (function () { function e(dt) { var v = 0, n = Math.round(1 / dt); for (var i = 0; i < n; i++) v += (G - v) * dt; return Math.abs(v - G * (1 - Math.exp(-1))); } var r = e(0.005) / e(0.01); return r > 0.45 && r < 0.55; })() && giusta('b4-Q18') === 'si dimezza circa');

/* ---------- scheda ---------- */
// es. 1: tempo di discesa con base fissa L, minimo su α
formule('b4-S5.1', { 'α = π/4 + arctan(μ)/2': function (p) { return PI / 4 + Math.atan(p.mu) / 2; }, 'α = π/4': function () { return PI / 4; }, 'α = arctan μ': function (p) { return Math.atan(p.mu); }, 'α = π/4 + arctan μ': function (p) { return PI / 4 + Math.atan(p.mu); } },
 function () { return { mu: rnd(0, 1.5), L: rnd(0.5, 5) }; },
 function (p) { var tempo = function (a) { var acc = G * (Math.sin(a) - p.mu * Math.cos(a)); return acc > 0 ? Math.sqrt(2 * (p.L / Math.cos(a)) / acc) : 1e9; }; return argmin(tempo, Math.atan(p.mu) + 1e-6, PI / 2 - 1e-6, 40000); }, 1e-6);
t('S5.1: forma della scheda arctan(μ + √(μ² + 1)) uguale', [0.1, 0.5, 1.2].every(function (m) { return vicino(Math.atan(m + Math.sqrt(m * m + 1)), PI / 4 + Math.atan(m) / 2, 1e-12); }));
// es. 2: v² ≤ μ(r) g r, massimo su r
formule('b4-S5.2', { 'r = R/2, v = √(μ₀gR)/2': function (p) { return [p.R / 2, Math.sqrt(p.m0 * G * p.R) / 2]; }, 'r = R/2, v = √(μ₀gR/2)': function (p) { return [p.R / 2, Math.sqrt(p.m0 * G * p.R / 2)]; }, 'r = R, v = √(μ₀gR)': function (p) { return [p.R, Math.sqrt(p.m0 * G * p.R)]; }, 'r = R/4, v = √(3μ₀gR)/4': function (p) { return [p.R / 4, Math.sqrt(3 * p.m0 * G * p.R) / 4]; } },
 function () { return { R: rnd(5, 100), m0: rnd(0.1, 1) }; },
 function (p) { var v2 = function (r) { return r < p.R ? p.m0 * (1 - r / p.R) * G * r : 0; }, r = argmin(function (r) { return -v2(r); }, 0, 2 * p.R, 40000); return [r, Math.sqrt(v2(r))]; }, 1e-5);
// es. 3: piattaforma M₁ e scatola M₂, F = kt sulla scatola; regimi decisi provando le ipotesi
function es3(p, tt) {
 var F = p.k * tt, a = F / (p.M1 + p.M2), f = p.M1 * a; // insieme: l'attrito sulla piattaforma vale M₁a
 if (f <= p.mu * p.M2 * G) return { a1: a, a2: a, insieme: true };
 var x = gauss([[p.M1, 0], [0, p.M2]], [p.mu * p.M2 * G, F - p.mu * p.M2 * G]); return { a1: x[0], a2: x[1], insieme: false };
}
var gen3 = function () { return { M1: rnd(1, 10), M2: rnd(0.5, 5), mu: rnd(0.1, 0.8), k: rnd(0.5, 20) }; };
formule('b4-S5.3a', { 't = μgM₂(M₁ + M₂)/(kM₁)': function (p) { return p.mu * G * p.M2 * (p.M1 + p.M2) / (p.k * p.M1); }, 't = μgM₂/k': function (p) { return p.mu * G * p.M2 / p.k; }, 't = μg(M₁ + M₂)/k': function (p) { return p.mu * G * (p.M1 + p.M2) / p.k; }, 't = μgM₁(M₁ + M₂)/(kM₂)': function (p) { return p.mu * G * p.M1 * (p.M1 + p.M2) / (p.k * p.M2); } },
 gen3, function (p) { return bis(function (tt) { return es3(p, tt).insieme ? -1 : 1; }, 0, 1e4); }, 1e-6);
formule('b4-S5.3b', { 'a₁ = μgM₂/M₁ costante, a₂ = kt/M₂ − μg': function (p) { return [p.mu * G * p.M2 / p.M1, p.k * p.tt / p.M2 - p.mu * G]; }, 'a₁ = a₂ = kt/(M₁ + M₂)': function (p) { return [p.k * p.tt / (p.M1 + p.M2), p.k * p.tt / (p.M1 + p.M2)]; }, 'a₁ = μg costante, a₂ = kt/M₂ − μg': function (p) { return [p.mu * G, p.k * p.tt / p.M2 - p.mu * G]; }, 'a₁ = μgM₂/M₁ costante, a₂ = kt/M₂': function (p) { return [p.mu * G * p.M2 / p.M1, p.k * p.tt / p.M2]; } },
 function () { var p = gen3(); p.tt = 1.5 * p.mu * G * p.M2 * (p.M1 + p.M2) / (p.k * p.M1) + rnd(0, 5); return p; }, function (p) { var r = es3(p, p.tt); return [r.a1, r.a2]; }, 1e-9);
formule('b4-S5.3c', { 't = μgM₂(M₁ + 3M₂)/(kM₁)': function (p) { return p.mu * G * p.M2 * (p.M1 + 3 * p.M2) / (p.k * p.M1); }, 't = 3μgM₂(M₁ + M₂)/(kM₁)': function (p) { return 3 * p.mu * G * p.M2 * (p.M1 + p.M2) / (p.k * p.M1); }, 't = μgM₂(3M₁ + M₂)/(kM₁)': function (p) { return p.mu * G * p.M2 * (3 * p.M1 + p.M2) / (p.k * p.M1); }, 't = 3μgM₂/k': function (p) { return 3 * p.mu * G * p.M2 / p.k; } },
 gen3, function (p) { var t0 = bis(function (tt) { return es3(p, tt).insieme ? -1 : 1; }, 0, 1e4); return bis(function (tt) { var r = es3(p, tt); return r.a2 - 3 * r.a1; }, t0 * 1.000001, 1e5); }, 1e-6);
// es. 4: esagono su un lato; ribaltamento quando la verticale del centro esce dallo spigolo
(function () {
 var s = 1, ap = s * Math.sqrt(3) / 2, tip = Math.atan2(s / 2, ap); // angolo a cui il baricentro passa sopra lo spigolo
 var preds = { 'μs ≥ √3/3': function (m) { return m >= Math.sqrt(3) / 3; }, 'μs ≤ √3/3': function (m) { return m <= Math.sqrt(3) / 3; }, 'μs ≥ √3': function (m) { return m >= Math.sqrt(3); }, 'qualunque valore': function () { return true; } };
 var buone = Object.keys(preds).filter(function (k) { for (var i = 0; i < 500; i++) { var m = rnd(0, 2.5); if (Math.abs(m - Math.tan(tip)) < 1e-6) continue; var rotola = Math.atan(m) >= tip; if (preds[k](m) !== rotola) return false; } return true; });
 t('S5.4: si ribalta a 30° e rotola solo se non scivola prima: μs ≥ tan 30°', vicino(tip / RAD, 30, 1e-12) && buone.length === 1 && buone[0] === giusta('b4-S5.4') && Qz['b4-S5.4'].f.indexOf('refuso') > 0, buone.join(' | '));
})();
// es. 5: μ = bx, integrazione fino all'arresto
function es5(p) { var y = [0, 0], h = 1e-4, vmax = 0; for (var i = 0; i < 1e7; i++) { var f = function (_, z) { return [z[1], G * (Math.sin(p.al) - p.b * z[0] * Math.cos(p.al))]; }; var n = rk4(f, y, 0, h, 1); if (n[1] <= 0 && i > 10) { return { s: y[0] + (n[0] - y[0]) * y[1] / (y[1] - n[1]), vmax: vmax }; } y = n; vmax = Math.max(vmax, y[1]); } }
var gen5 = function () { return { al: rnd(0.2, 1.1), b: rnd(0.2, 3) }; };
formule('b4-S5.5a', { 's = 2 tan α/b': function (p) { return 2 * Math.tan(p.al) / p.b; }, 's = tan α/b': function (p) { return Math.tan(p.al) / p.b; }, 's = 2 sin α/b': function (p) { return 2 * Math.sin(p.al) / p.b; }, 's = 2/(b tan α)': function (p) { return 2 / (p.b * Math.tan(p.al)); } }, gen5, function (p) { return es5(p).s; }, 1e-3);
formule('b4-S5.5b', { 'v = √(g tan α sin α/b)': function (p) { return Math.sqrt(G * Math.tan(p.al) * Math.sin(p.al) / p.b); }, 'v = √(2g tan α sin α/b)': function (p) { return Math.sqrt(2 * G * Math.tan(p.al) * Math.sin(p.al) / p.b); }, 'v = √(g sin α/b)': function (p) { return Math.sqrt(G * Math.sin(p.al) / p.b); }, 'v = √(g tan α/b)': function (p) { return Math.sqrt(G * Math.tan(p.al) / p.b); } }, gen5, function (p) { return es5(p).vmax; }, 1e-4);
// es. 6: μ tale che t_discesa/t_salita = 2 sulla stessa strada
t('S5.6: μ per bisezione su t_d/t_s = 2 con α = 15°: 0,16', (function () { var al = 15 * RAD, mu = bis(function (m) { var as = G * (Math.sin(al) + m * Math.cos(al)), ad = G * (Math.sin(al) - m * Math.cos(al)); return Math.sqrt(as / ad) - 2; }, 0, Math.tan(al) - 1e-9); return vicino(mu, 0.1608, 1e-3); })() && giusta('b4-S5.6') === 'μ = 0,16');
// es. 7: tensione per salire a v costante, minimo su β (sistema per T e N)
function T7(p, be) { var x = gauss([[Math.cos(be), -p.mu], [Math.sin(be), 1]], [p.m * G * Math.sin(p.al), p.m * G * Math.cos(p.al)]); return x[1] >= 0 ? x[0] : 1e12; }
formule('b4-S5.7', { 'β = arctan μD, T = mg(sin α + μD cos α)/√(1 + μD²)': function (p) { return [Math.atan(p.mu), p.m * G * (Math.sin(p.al) + p.mu * Math.cos(p.al)) / Math.sqrt(1 + p.mu * p.mu)]; }, 'β = 0, T = mg(sin α + μD cos α)': function (p) { return [0, p.m * G * (Math.sin(p.al) + p.mu * Math.cos(p.al))]; }, 'β = arctan μD, T = mg(sin α + μD cos α)': function (p) { return [Math.atan(p.mu), p.m * G * (Math.sin(p.al) + p.mu * Math.cos(p.al))]; }, 'β = α, T = mg sin α/√(1 + μD²)': function (p) { return [p.al, p.m * G * Math.sin(p.al) / Math.sqrt(1 + p.mu * p.mu)]; } },
 function () { for (;;) { var p = { m: rnd(0.5, 5), al: rnd(0.1, 1.2), mu: rnd(0.05, 1) }, b = Math.atan(p.mu); if (gauss([[Math.cos(b), -p.mu], [Math.sin(b), 1]], [p.m * G * Math.sin(p.al), p.m * G * Math.cos(p.al)])[1] > 0) return p; } }, function (p) { var be = argmin(function (x) { return T7(p, x); }, 0, PI / 2 - 1e-3, 40000); return [be, T7(p, be)]; }, 1e-5);
// es. 8: cuneo, corda e massa: incognite Aₓ (cuneo), aₓ, a_y (m, y verso il basso), T, N
function es8(p) { var x = gauss([[p.M, 0, 0, -1, 1], [0, p.m, 0, 0, -1], [0, 0, p.m, 1, p.mu], [1, -1, 0, 0, 0], [1, 0, -1, 0, 0]], [0, 0, p.m * G, 0, 0]); return { ax: x[1], ay: x[2], N: x[4], T: x[3] }; }
formule('b4-S5.8', { '|a| = √2 g/(2 + μ + M/m), inclinata di 45°': function (p) { return [Math.SQRT2 * G / (2 + p.mu + p.M / p.m), 45]; }, '|a| = g/(2 + μ + M/m), verticale': function (p) { return [G / (2 + p.mu + p.M / p.m), 90]; }, '|a| = √2 g/(1 + μ + M/m), inclinata di 45°': function (p) { return [Math.SQRT2 * G / (1 + p.mu + p.M / p.m), 45]; }, '|a| = √2 g(1 − μ)/(2 + M/m), inclinata di 45°': function (p) { return [Math.SQRT2 * G * (1 - p.mu) / (2 + p.M / p.m), 45]; } },
 function () { return { m: rnd(0.2, 5), M: rnd(0.5, 10), mu: rnd(0.05, 0.9) }; }, function (p) { var r = es8(p); return [Math.hypot(r.ax, r.ay), Math.atan2(r.ay, r.ax) / RAD]; }, 1e-9);
// es. 9: corpo 1 tirato da 2T sul piano, corpo 2 appeso che si sposta del doppio. Incognite a₁ (su per il piano), a₂ (giù), T
function es9(p) { var x = gauss([[p.m1, 0, -2], [0, p.m2, 1], [2, -1, 0]], [-p.m1 * G * Math.sin(p.al), p.m2 * G, 0]); return x[1]; }
formule('b4-S5.9a', { 'a = 2g(2m₂ − m₁ sin α)/(4m₂ + m₁), positiva verso il basso': function (p) { return 2 * G * (2 * p.m2 - p.m1 * Math.sin(p.al)) / (4 * p.m2 + p.m1); }, 'a = g(m₂ − 2m₁ sin α)/(m₂ + 4m₁), positiva verso il basso': function (p) { return G * (p.m2 - 2 * p.m1 * Math.sin(p.al)) / (p.m2 + 4 * p.m1); }, 'a = g(m₂ − m₁ sin α)/(m₁ + m₂), positiva verso il basso': function (p) { return G * (p.m2 - p.m1 * Math.sin(p.al)) / (p.m1 + p.m2); }, 'a = 2g(2m₂ − m₁ sin α)/(4m₂ + m₁), positiva verso l\'alto': function (p) { return -2 * G * (2 * p.m2 - p.m1 * Math.sin(p.al)) / (4 * p.m2 + p.m1); } },
 function () { return { m1: rnd(0.5, 5), m2: rnd(0.2, 5), al: rnd(0.1, 1.4) }; }, es9, 1e-9);
(function () { // es. 9 con attrito: fermo se l'attrito statico richiesto sul corpo 1 sta entro μS N
 var opz = { 'max(m₁(sin α − μS cos α)/2, 0) ≤ m₂ ≤ m₁(sin α + μS cos α)/2': function (p, m2) { return m2 >= Math.max(p.m1 * (Math.sin(p.al) - p.mu * Math.cos(p.al)) / 2, 0) && m2 <= p.m1 * (Math.sin(p.al) + p.mu * Math.cos(p.al)) / 2; },
  'm₁(sin α − μS cos α) ≤ m₂ ≤ m₁(sin α + μS cos α)': function (p, m2) { return m2 >= p.m1 * (Math.sin(p.al) - p.mu * Math.cos(p.al)) && m2 <= p.m1 * (Math.sin(p.al) + p.mu * Math.cos(p.al)); },
  'max(2m₁(sin α − μS cos α), 0) ≤ m₂ ≤ 2m₁(sin α + μS cos α)': function (p, m2) { return m2 >= Math.max(2 * p.m1 * (Math.sin(p.al) - p.mu * Math.cos(p.al)), 0) && m2 <= 2 * p.m1 * (Math.sin(p.al) + p.mu * Math.cos(p.al)); },
  'm₂ ≤ m₁(sin α + μS cos α)/2': function (p, m2) { return m2 <= p.m1 * (Math.sin(p.al) + p.mu * Math.cos(p.al)) / 2; } };
 var testi = Qz['b4-S5.9b'].o.map(function (o) { return o.slice(3); });
 var buone = testi.filter(function (k) { if (!opz[k]) return false; for (var i = 0; i < 400; i++) { var p = { m1: rnd(0.5, 5), al: rnd(0.1, 1.4), mu: rnd(0, 1.5) }, m2 = rnd(0.01, 4); // fermo: T = m₂g, attrito richiesto = 2m₂g − m₁g sin α
  var x = gauss([[1, 0], [0, 1]], [p.m1 * G * Math.cos(p.al), 2 * m2 * G - p.m1 * G * Math.sin(p.al)]), fermo = Math.abs(x[1]) <= p.mu * x[0]; if (opz[k](p, m2) !== fermo) return false; } return true; });
 t('S5.9b: per m₂ a caso solo l\'intervallo giusto dice quando il sistema sta fermo', buone.length === 1 && buone[0] === giusta('b4-S5.9b'), buone.join(' | '));
})();
// es. 10: elemento di corda su un arco Δθ con le due tensioni ai capi (senza approssimazioni)
function elem(T, mu, d) { var tg = Math.tan(d / 2); return 2 * mu * T * tg / (1 - mu * tg); }
formule('b4-S5.10a', { 'ΔT = μD T Δθ': function (p) { return p.mu * p.T * p.d; }, 'ΔT = μD T': function (p) { return p.mu * p.T; }, 'ΔT = T Δθ': function (p) { return p.T * p.d; }, 'ΔT = μD T Δθ/2': function (p) { return p.mu * p.T * p.d / 2; } },
 function () { return { mu: rnd(0.05, 0.8), T: rnd(1, 100), d: rnd(1e-5, 1e-4) }; }, function (p) { return elem(p.T, p.mu, p.d); }, 1e-3);
formule('b4-S5.10b', { 'P/F = e^(2πμD)': function (p) { return Math.exp(2 * PI * p.mu); }, 'P/F = 1 + 2πμD': function (p) { return 1 + 2 * PI * p.mu; }, 'P/F = 2πμD': function (p) { return 2 * PI * p.mu; }, 'P/F = e^(πμD)': function (p) { return Math.exp(PI * p.mu); } },
 function () { return { mu: rnd(0.05, 0.6) }; }, function (p) { var T = 1, n = 200000, d = 2 * PI / n; for (var i = 0; i < n; i++) T += elem(T, p.mu, d); return T; }, 1e-4);
// es. 11: pallina con sole forze verticali ⇒ accelerazione lungo la guida nulla ⇒ μ = tan α per ogni coppia di masse
t('S5.11: accelerazione nulla ⇔ μD = tan 30° = √3/3, per qualunque M e m', [[1, 2], [5, 0.3], [2, 2]].every(function (mm) { var mu = bis(function (x) { return (mm[0] + mm[1]) * G * (Math.sin(PI / 6) - x * Math.cos(PI / 6)) / (mm[0] + mm[1]); }, 0, 2); return vicino(mu, Math.sqrt(3) / 3, 1e-9); }) && giusta('b4-S5.11') === 'A, e μD = √3/3');
// es. 12: integrazione nel riferimento della sfera (forza apparente −mA) fino a N = 0
t('S5.12: distacco simulato a v = √(2gR/3) per varie accelerazioni A', [[1, 0.5], [1, 3], [0.3, 8], [2, 1]].every(function (q) {
 var R = q[0], A = q[1], y = [0, 0], h = 1e-5;
 for (var i = 0; i < 2e6; i++) { var f = function (_, z) { return [z[1], (A * Math.cos(z[0]) + G * Math.sin(z[0])) / R]; }; var n = rk4(f, y, 0, h, 1); var Nn = G * Math.cos(n[0]) - A * Math.sin(n[0]) - R * n[1] * n[1]; if (Nn <= 0) return vicino(R * n[1], Math.sqrt(2 * G * R / 3), 1e-3); y = n; }
 return false; }) && giusta('b4-S5.12') === 'v = √(2gR/3)');
// es. 14
t('S5.14: v e tempi per due raggi: l\'esterna è più veloce, l\'interna esce prima', (function () { var mu = 0.7, phi = 1.2, R1 = 40, R2 = 44, v1 = bis(function (v) { return v * v / R1 - mu * G; }, 0, 100), v2 = bis(function (v) { return v * v / R2 - mu * G; }, 0, 100); return v2 > v1 && phi * R1 / v1 < phi * R2 / v2; })() && giusta('b4-S5.14') === 'più veloce l\'esterna, esce prima l\'interna');
// es. 15: forza netta verso il centro su un pezzetto d'anello (2T sin(dφ/2)) contro la centripeta che serve
formule('b4-S5.15', { 'ω = √(2πk(2πR − L)/(mR))': function (p) { return Math.sqrt(2 * PI * p.k * (2 * PI * p.R - p.L) / (p.m * p.R)); }, 'ω = √(k(2πR − L)/(mR))': function (p) { return Math.sqrt(p.k * (2 * PI * p.R - p.L) / (p.m * p.R)); }, 'ω = √(2πk(2πR − L)/m)/R': function (p) { return Math.sqrt(2 * PI * p.k * (2 * PI * p.R - p.L) / p.m) / p.R; }, 'ω = √(k/m)': function (p) { return Math.sqrt(p.k / p.m); } },
 function () { var R = rnd(0.1, 1); return { R: R, L: rnd(0.5, 0.95) * 2 * PI * R, k: rnd(10, 1000), m: rnd(0.01, 0.5) }; },
 function (p) { var d = 1e-4, T = p.k * (2 * PI * p.R - p.L), dm = p.m * d / (2 * PI); return bis(function (w) { return 2 * T * Math.sin(d / 2) - dm * w * w * p.R; }, 0, 1e4); }, 1e-6);
// es. 16: imbuto; per ogni ω si risolve l'equilibrio (N, f) nel piano r–z e si cercano i limiti |f| = μN
(function () {
 var al = 60 * RAD, R = 0.0981, mu = 0.5;
 function fn(w) { var x = gauss([[-Math.cos(al), Math.sin(al)], [Math.sin(al), Math.cos(al)]], [-w * w * R, G]); return x[1] / x[0]; } // f/N, f > 0 su per la parete
 var wlo = bis(function (w) { return fn(w) - mu; }, 0, 5), whi = bis(function (w) { return fn(w) + mu; }, 5, 30);
 t('S5.16: limiti per bisezione 2,45 e 12,3 rad/s', vicino(wlo, 2.450, 1e-3) && vicino(whi, 12.31, 1e-3) && giusta('b4-S5.16') === '2,45 rad/s ≤ ω ≤ 12,3 rad/s', wlo.toFixed(4) + ' ' + whi.toFixed(4));
})();
// es. 18: centro di massa della lattina in funzione dell'altezza del liquido
(function () {
 var M = 13, H = 14, A = PI * 2.75 * 2.75, cm = function (h) { return (M * H / 2 + A * h * h / 2) / (M + A * h); }, h = argmin(cm, 0, H, 140000);
 t('S5.18: minimo numerico del centro di massa: si bevono 278,6 g', vicino(A * H - A * h, 278.6, 2e-4) && vicino(cm(h), h, 1e-4) && giusta('b4-S5.18') === '278,6 g', (A * H - A * h).toFixed(2));
})();
// es. 19: cuneo tra due piani inclinati mobili, scritto con coordinate e vincoli (6 incognite)
function es19(p) {
 var s = Math.sin(p.al), c = Math.cos(p.al), tg = Math.tan(p.al), mu = p.mu;
 //        x1  x2  xM  yM  NA  NB
 var A = [[p.m, 0, 0, 0, s, 0], [0, p.m, 0, 0, 0, -(s - mu * c)], [0, 0, p.M, 0, -s, s - mu * c], [0, 0, 0, p.M, -c, -(c + mu * s)], [-tg, 0, tg, 1, 0, 0], [0, tg, -tg, 1, 0, 0]];
 var x = gauss(A, [0, 0, 0, -p.M * G, 0, 0]); return { x1: x[0], x2: x[1], xM: x[2], yM: x[3], NA: x[4], NB: x[5] };
}
var gen19 = function () { var al = rnd(0.4, 1.3); return { m: rnd(0.5, 5), M: rnd(0.5, 5), al: al, mu: rnd(0, 0.9 * Math.tan(al)) }; };
formule('b4-S5.19', { 'a₂ = Mg/(M tan α + m/tan α + m(cos α + μD sin α)/(sin α − μD cos α))': function (p) { var s = Math.sin(p.al), c = Math.cos(p.al); return p.M * G / (p.M * Math.tan(p.al) + p.m / Math.tan(p.al) + p.m * (c + p.mu * s) / (s - p.mu * c)); },
  'a₂ = Mg/(M tan α + 2m/tan α)': function (p) { return p.M * G / (p.M * Math.tan(p.al) + 2 * p.m / Math.tan(p.al)); },
  'a₂ = Mg/(M tan α + m/tan α + m(cos α − μD sin α)/(sin α + μD cos α))': function (p) { var s = Math.sin(p.al), c = Math.cos(p.al); return p.M * G / (p.M * Math.tan(p.al) + p.m / Math.tan(p.al) + p.m * (c - p.mu * s) / (s + p.mu * c)); },
  'a₂ = Mg tan α/(M + 2m)': function (p) { return p.M * G * Math.tan(p.al) / (p.M + 2 * p.m); } },
 function () { var p = gen19(); p.mu = Math.max(p.mu, 0.05); return p; }, function (p) { return es19(p).x2; }, 1e-9);
t('S5.19: il cuneo scende in verticale e i piani si allontanano simmetrici (come nella soluzione del prof)', [1, 2, 3, 4, 5].every(function () { var p = gen19(), r = es19(p); return Math.abs(r.xM) < 1e-9 && vicino(-r.x1, r.x2, 1e-9) && r.NA > 0 && r.NB > 0 && vicino(r.yM, -r.x2 * Math.tan(p.al), 1e-9); }));
// es. 20: slitte e carrucola; T = F/2 su ciascuna; regimi provati uno per uno
function es20(m1, mu, F) {
 var m2 = 5 * m1, T = F / 2, g1 = mu * (m1 + m2) * G, g2 = mu * m2 * G, eps = 1e-12;
 var f2 = -T, f1 = -T + f2; // fermi: f2 attrito sulla 2 (dalla 1), f1 attrito del piano sulla 1
 if (Math.abs(f2) <= g2 + eps && Math.abs(f1) <= g1 + eps) return { a1: 0, a2: 0, regime: 'fermi' };
 var x = gauss([[m2, -1], [m1, 1]], [T, T - g1]); // insieme: a, f2
 if (x[0] > 0 && Math.abs(x[1]) <= g2 + eps) return { a1: x[0], a2: x[0], regime: 'insieme' };
 var s = [1, -1].filter(function (sg) { var a2 = (T + sg * g2) / m2, a1 = (T - sg * g2 - g1) / m1; return sg > 0 ? a1 > a2 : a2 > a1; })[0]; // sg = +1: la 1 è più veloce
 return { a1: (T - s * g2 - g1) / m1, a2: (T + s * g2) / m2, regime: 'strisciano' };
}
var gen20 = function () { return { m1: rnd(0.5, 5), mu: rnd(0.05, 0.8) }; };
formule('b4-S5.20a', { 'F = 6μm₁g': function (p) { return 6 * p.mu * p.m1 * G; }, 'F = 5μm₁g': function (p) { return 5 * p.mu * p.m1 * G; }, 'F = 3μm₁g': function (p) { return 3 * p.mu * p.m1 * G; }, 'F = 10μm₁g': function (p) { return 10 * p.mu * p.m1 * G; } },
 gen20, function (p) { return bis(function (F) { return es20(p.m1, p.mu, F).regime === 'fermi' ? -1 : 1; }, 0, 1e4); }, 1e-6);
formule('b4-S5.20b', { 'a = F/(6m₁) − μg': function (p) { return p.F / (6 * p.m1) - p.mu * G; }, 'a = F/(6m₁)': function (p) { return p.F / (6 * p.m1); }, 'a = F/(2m₁) − μg': function (p) { return p.F / (2 * p.m1) - p.mu * G; }, 'a = F/(6m₁) − 6μg': function (p) { return p.F / (6 * p.m1) - 6 * p.mu * G; } },
 function () { var p = gen20(); p.F = p.mu * p.m1 * G * rnd(6.5, 29.5); return p; }, function (p) { var r = es20(p.m1, p.mu, p.F); return r.regime === 'insieme' ? r.a1 : NaN; }, 1e-9);
formule('b4-S5.20c', { 'a₁ = F/(2m₁) − 11μg, a₂ = F/(10m₁) + μg': function (p) { return [p.F / (2 * p.m1) - 11 * p.mu * G, p.F / (10 * p.m1) + p.mu * G]; }, 'a₁ = F/(2m₁) − 6μg, a₂ = F/(10m₁) − μg': function (p) { return [p.F / (2 * p.m1) - 6 * p.mu * G, p.F / (10 * p.m1) - p.mu * G]; }, 'a₁ = a₂ = F/(6m₁) − μg': function (p) { return [p.F / (6 * p.m1) - p.mu * G, p.F / (6 * p.m1) - p.mu * G]; }, 'a₁ = F/(10m₁) + μg, a₂ = F/(2m₁) − 11μg': function (p) { return [p.F / (10 * p.m1) + p.mu * G, p.F / (2 * p.m1) - 11 * p.mu * G]; } },
 function () { var p = gen20(); p.F = p.mu * p.m1 * G * rnd(31, 80); return p; }, function (p) { var r = es20(p.m1, p.mu, p.F); return r.regime === 'strisciano' ? [r.a1, r.a2] : [NaN, NaN]; }, 1e-9);
t('S5.20: i tre regimi si susseguono a 6μm₁g e 30μm₁g', (function () { var m1 = 2, mu = 0.3, u = mu * m1 * G; return es20(m1, mu, 5.9 * u).regime === 'fermi' && es20(m1, mu, 6.1 * u).regime === 'insieme' && es20(m1, mu, 29.9 * u).regime === 'insieme' && es20(m1, mu, 30.1 * u).regime === 'strisciano'; })());
// es. 21: simulazione nel riferimento del suolo con l'attrito opposto alla velocità relativa
formule('b4-S5.21', { 't = L/u + √(u² + v²)/(2gμD)': function (p) { return p.L / p.u + Math.sqrt(p.u * p.u + p.v * p.v) / (2 * G * p.mu); }, 't = L/u': function (p) { return p.L / p.u; }, 't = L/u + √(u² + v²)/(gμD)': function (p) { return p.L / p.u + Math.sqrt(p.u * p.u + p.v * p.v) / (G * p.mu); }, 't = L/u + (u + v)/(2gμD)': function (p) { return p.L / p.u + (p.u + p.v) / (2 * G * p.mu); } },
 function () { return { u: rnd(0.5, 3), v: rnd(0.5, 3), mu: rnd(0.2, 0.8), L: rnd(5, 20) }; },
 function (p) { var x = 0, vx = 0, vy = p.v, tt = 0, h = 1e-5; while (Math.hypot(vx - p.u, vy) > 1e-9) { var rx = vx - p.u, ry = vy, r = Math.hypot(rx, ry), a = p.mu * G; if (a * h >= r) { var fr = r / (a * h); x += (vx + p.u) / 2 * h * fr; vx = p.u; vy = 0; tt += h * fr; break; } var nvx = vx - a * h * rx / r; x += (vx + nvx) / 2 * h; vx = nvx; vy -= a * h * ry / r; tt += h; } return tt + (p.L - x) / p.u; }, 1e-4);
// es. 22: tre masse e carrucola mobile. Incognite a₁, a₂, a₃, T
function es22(p) { var x = gauss([[p.m1, 0, 0, -1], [0, p.m2, 0, -1], [0, 0, p.m3, 2], [1, 1, -2, 0]], [-p.mu * p.m1 * G, 0, p.m3 * G, 0]); return { a1: x[0], T: x[3] }; }
var gen22 = function () { return { m1: rnd(0.5, 5), m2: rnd(0.5, 5), m3: rnd(0.5, 5), mu: rnd(0.05, 0.6) }; };
function D22(p) { return p.m2 * p.m3 + p.m1 * p.m3 + 4 * p.m1 * p.m2; }
formule('b4-S5.22a', { 'T = g(2 + μD)m₁m₂m₃/(m₂m₃ + m₁m₃ + 4m₁m₂)': function (p) { return G * (2 + p.mu) * p.m1 * p.m2 * p.m3 / D22(p); }, 'T = 2g m₁m₂m₃/(m₂m₃ + m₁m₃ + 4m₁m₂)': function (p) { return 2 * G * p.m1 * p.m2 * p.m3 / D22(p); }, 'T = g(2 + μD)m₁m₂m₃/(m₂m₃ + m₁m₃ + 2m₁m₂)': function (p) { return G * (2 + p.mu) * p.m1 * p.m2 * p.m3 / (p.m2 * p.m3 + p.m1 * p.m3 + 2 * p.m1 * p.m2); }, 'T = g(1 + μD)m₁m₂m₃/(m₂m₃ + m₁m₃ + 4m₁m₂)': function (p) { return G * (1 + p.mu) * p.m1 * p.m2 * p.m3 / D22(p); } },
 gen22, function (p) { return es22(p).T; }, 1e-9);
formule('b4-S5.22b', { 'a₁ = g(2 + μD)m₂m₃/(m₂m₃ + m₁m₃ + 4m₁m₂) − μD g': function (p) { return G * (2 + p.mu) * p.m2 * p.m3 / D22(p) - p.mu * G; }, 'a₁ = g(2 + μD)m₂m₃/(m₂m₃ + m₁m₃ + 4m₁m₂)': function (p) { return G * (2 + p.mu) * p.m2 * p.m3 / D22(p); }, 'a₁ = g(2 + μD)m₁m₃/(m₂m₃ + m₁m₃ + 4m₁m₂) − μD g': function (p) { return G * (2 + p.mu) * p.m1 * p.m3 / D22(p) - p.mu * G; }, 'a₁ = 2g m₂m₃/(m₂m₃ + m₁m₃ + 4m₁m₂) − μD g': function (p) { return 2 * G * p.m2 * p.m3 / D22(p) - p.mu * G; } },
 gen22, function (p) { return es22(p).a1; }, 1e-9);
// es. 23: lavoro integrato lungo profili diversi della salita
formule('b4-S5.23', { 'W = mg(H + μD L)': function (p) { return p.m * G * (p.H + p.mu * p.L); }, 'W = mgH': function (p) { return p.m * G * p.H; }, 'W = mg(H + μD √(H² + L²))': function (p) { return p.m * G * (p.H + p.mu * Math.hypot(p.H, p.L)); }, 'W = μD mg L': function (p) { return p.mu * p.m * G * p.L; } },
 function () { return { m: rnd(50, 500), H: rnd(10, 200), L: rnd(100, 1000), mu: rnd(0.02, 0.3), forma: rnd(0, 3) }; },
 function (p) { var y = function (x) { var u = x / p.L; return p.forma < 1 ? p.H * u * u : p.forma < 2 ? p.H * (u - Math.sin(2 * PI * u) / (2 * PI)) : p.H * Math.sqrt(u); }, n = 400000, W = 0;
  for (var i = 0; i < n; i++) { var x0 = p.L * i / n, x1 = p.L * (i + 1) / n, dx = x1 - x0, dy = y(x1) - y(x0), ds = Math.hypot(dx, dy); W += p.m * G * (dy / ds) * ds + p.mu * p.m * G * (dx / ds) * ds; } return W; }, 1e-6);
// es. 24: centro di massa della mezza piramide per integrazione su griglia
(function () {
 var L = 2, hh = 3, n = 160, sx = 0, sy = 0, sz = 0, V = 0;
 for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) for (var k = 0; k < n; k++) {
  var x = (i + 0.5) / n * L / 2, y = -L / 2 + (j + 0.5) / n * L, z = (k + 0.5) / n * hh, l = L * (1 - z / hh);
  if (x <= l / 2 && Math.abs(y) <= l / 2) { V++; sx += x; sy += y; sz += z; }
 }
 t('S5.24: centro di massa numerico = (3L/16, 0, h/4)', vicino(sx / V, 3 * L / 16, 1e-2) && Math.abs(sy / V) < 1e-3 && vicino(sz / V, hh / 4, 1e-2) && giusta('b4-S5.24') === '(3L/16, 0, h/4)', [sx / V, sy / V, sz / V].map(function (v) { return v.toFixed(4); }).join(' '));
})();

/* ---------- compiti ---------- */
(function () { // Arno: pendenza della superficie dz/dr = ω²r/g integrata sulla larghezza
 var R = 400, L = 70, w = 1 / 80, n = 100000, dh = 0; for (var i = 0; i < n; i++) { var r = R + (i + 0.5) * L / n; dh += w * w * r / G * L / n; }
 var v = (R + L / 2) / 80, dh2 = 0; for (var j = 0; j < n; j++) { var r2 = R + (j + 0.5) * L / n; dh2 += v * v / (G * r2) * L / n; }
 t('A7-1213 (Arno): Δh ≈ 0,49 m con due modelli della velocità, più alta all\'esterno', vicino(dh, 0.4851, 1e-3) && vicino(dh2, 0.4860, 1e-3) && giusta('ex-A7-1213-1') === 'è più alto sulla sponda esterna, di circa 0,49 m', dh.toFixed(4) + ' ' + dh2.toFixed(4));
})();
function biglia(p, tt) { return rk4(function (_, z) { return [-p.ga / p.m * z[0], G - p.ga / p.m * z[1]]; }, [p.V0, 0], 0, tt, 4000); }
var genB = function () { return { m: rnd(0.01, 1), ga: rnd(0.005, 0.5), V0: rnd(1, 40), tt: rnd(0.1, 5) }; };
formule('ex-A1-2122-1a', { 'Vₓ = V₀e^(−γt/m)': function (p) { return p.V0 * Math.exp(-p.ga * p.tt / p.m); }, 'Vₓ = V₀': function (p) { return p.V0; }, 'Vₓ = V₀/(1 + γt/m)': function (p) { return p.V0 / (1 + p.ga * p.tt / p.m); }, 'Vₓ = V₀(1 − γt/m)': function (p) { return p.V0 * (1 - p.ga * p.tt / p.m); } }, genB, function (p) { return biglia(p, p.tt)[0]; }, 1e-6);
formule('ex-A1-2122-1b', { 'V_y = (mg/γ)(1 − e^(−γt/m))': function (p) { return p.m * G / p.ga * (1 - Math.exp(-p.ga * p.tt / p.m)); }, 'V_y = gt': function (p) { return G * p.tt; }, 'V_y = (mg/γ)e^(−γt/m)': function (p) { return p.m * G / p.ga * Math.exp(-p.ga * p.tt / p.m); }, 'V_y = (mg/γ)(1 − e^(−γt/m)) − V₀': function (p) { return p.m * G / p.ga * (1 - Math.exp(-p.ga * p.tt / p.m)) - p.V0; } }, genB, function (p) { return biglia(p, p.tt)[1]; }, 1e-6);
function bigliaMin(p) { var T = 40 * p.m / p.ga, n = 40000, h = T / n, z = [p.V0, 0], best = Infinity, tb = 0, f = function (_, y) { return [-p.ga / p.m * y[0], G - p.ga / p.m * y[1]]; };
 var sp = []; for (var i = 0; i <= n; i++) { sp.push(Math.hypot(z[0], z[1])); if (sp[i] < best) { best = sp[i]; tb = i * h; } z = rk4(f, z, 0, h, 1); }
 var tm = argmin(function (tt) { var y = rk4(f, [p.V0, 0], 0, tt, 2000); return Math.hypot(y[0], y[1]); }, Math.max(0, tb - h), tb + h, 50); var y = rk4(f, [p.V0, 0], 0, tm, 2000); return { t: tm, v: Math.hypot(y[0], y[1]) }; }
var genB2 = function () { return { m: rnd(0.01, 1), ga: rnd(0.005, 0.5), V0: rnd(1, 40) }; };
formule('ex-A1-2122-1c', { 't = (m/γ) ln(1 + (γV₀/mg)²)': function (p) { return p.m / p.ga * Math.log(1 + Math.pow(p.ga * p.V0 / (p.m * G), 2)); }, 't = (m/γ) ln 2': function (p) { return p.m / p.ga * Math.LN2; }, 't = V₀/g': function (p) { return p.V0 / G; }, 't = (m/γ) ln(1 + γV₀/mg)': function (p) { return p.m / p.ga * Math.log(1 + p.ga * p.V0 / (p.m * G)); } }, genB2, function (p) { return bigliaMin(p).t; }, 2e-3);
formule('ex-A1-2122-1d', { 'V_min = V₀/√(1 + (γV₀/mg)²)': function (p) { return p.V0 / Math.sqrt(1 + Math.pow(p.ga * p.V0 / (p.m * G), 2)); }, 'V_min = V₀': function (p) { return p.V0; }, 'V_min = mg/γ': function (p) { return p.m * G / p.ga; }, 'V_min = V₀/(1 + (γV₀/mg)²)': function (p) { return p.V0 / (1 + Math.pow(p.ga * p.V0 / (p.m * G), 2)); } }, genB2, function (p) { return bigliaMin(p).v; }, 1e-6);
(function () { // asse rotante: geometria con la corda centrale verticale, tensioni da tre equazioni, ω dalla quarta
 function sistema(p, w) { var l = p.l, r = l * Math.sqrt(3) / 2, c = 0.5, s = Math.sqrt(3) / 2; // corde oblique: componente radiale s, verticale c
  var T1 = p.m1 * w * w * r / s, T3 = p.m2 * w * w * r / s, T2 = T1 * c - p.m1 * G; return { T2: T2, z2: T2 - T3 * c - p.m2 * G }; }
 var gen = function () { var m2 = rnd(0.2, 3); return { l: rnd(0.2, 2), m1: m2 * rnd(1.1, 4), m2: m2 }; };
 formule('ex-A2-2223-1', { 'ω = √(2g(m₁ + m₂)/(l(m₁ − m₂))), serve m₁ > m₂': function (p) { return Math.sqrt(2 * G * (p.m1 + p.m2) / (p.l * (p.m1 - p.m2))); }, 'ω = √(2g(m₁ + m₂)/(l(m₂ − m₁))), serve m₂ > m₁': function (p) { return Math.sqrt(2 * G * (p.m1 + p.m2) / (p.l * (p.m2 - p.m1))); }, 'ω = √(2g/l), qualunque siano le masse': function (p) { return Math.sqrt(2 * G / p.l); }, 'ω = √(g(m₁ + m₂)/(l(m₁ − m₂))), serve m₁ > m₂': function (p) { return Math.sqrt(G * (p.m1 + p.m2) / (p.l * (p.m1 - p.m2))); } },
  gen, function (p) { return bis(function (w) { return sistema(p, w).z2; }, 0, 1e3); }, 1e-6);
 t('A2-2223: con m₁ ≤ m₂ nessuna ω tiene la corda centrale tesa', [[1, 1], [1, 2], [0.5, 3]].every(function (mm) { var p = { l: 1, m1: mm[0], m2: mm[1] }; for (var w = 0.1; w < 200; w += 0.1) { var s = sistema(p, w); if (Math.abs(s.z2) < 1e-6 * p.m2 * G && s.T2 > 0) return false; if (s.z2 > 0 && s.T2 > 0) return false; } return true; }));
})();
formule('ex-A1-2324-1', { 'V₁ = √(V₀²e^(−2kL/m) + (mg sin α/k)(1 − e^(−2kL/m)))': function (p) { var e = Math.exp(-2 * p.k * p.L / p.m); return Math.sqrt(p.V0 * p.V0 * e + p.m * G * Math.sin(p.al) / p.k * (1 - e)); }, 'V₁ = √(V₀² + 2gL sin α)': function (p) { return Math.sqrt(p.V0 * p.V0 + 2 * G * p.L * Math.sin(p.al)); }, 'V₁ = √(mg sin α/k)': function (p) { return Math.sqrt(p.m * G * Math.sin(p.al) / p.k); }, 'V₁ = √(V₀²e^(−kL/m) + (mg sin α/k)(1 − e^(−kL/m)))': function (p) { var e = Math.exp(-p.k * p.L / p.m); return Math.sqrt(p.V0 * p.V0 * e + p.m * G * Math.sin(p.al) / p.k * (1 - e)); } },
 function () { return { m: rnd(50, 120), k: rnd(0.1, 0.5), L: rnd(50, 800), al: rnd(0.02, 0.3), V0: rnd(0, 20) }; },
 function (p) { var f = function (_, y) { return [y[1], G * Math.sin(p.al) - p.k / p.m * y[1] * y[1]]; }, z = [0, p.V0], h = 1e-3; for (;;) { var n = rk4(f, z, 0, h, 1); if (n[0] >= p.L) return z[1] + (n[1] - z[1]) * (p.L - z[0]) / (n[0] - z[0]); z = n; } }, 1e-5);
(function () { // slitte sul piano inclinato liscio legate dalla fune: x verso il basso lungo il piano
 function stat(p, al) { var x = gauss([[1, -1], [-1, -1]], [-p.m * G * Math.sin(al), -p.M * G * Math.sin(al)]); return x[0]; } // incognite f (sulla m, verso il basso), T
 function din(p, al) { var x = gauss([[p.m, -1], [-p.M, -1]], [-p.mu * p.m * G * Math.cos(al) - p.m * G * Math.sin(al), p.mu * p.m * G * Math.cos(al) - p.M * G * Math.sin(al)]); return x[0]; } // incognite A (M giù, m su), T
 var gen = function () { var m = rnd(0.5, 5); return { m: m, M: m * rnd(1.2, 5), mS: rnd(0.1, 1), mu: rnd(0.05, 0.8) }; };
 formule('ex-A2-2324-1a', { 'α* = arctan(2μS m/(M − m))': function (p) { return Math.atan(2 * p.mS * p.m / (p.M - p.m)); }, 'α* = arctan(μS m/(M − m))': function (p) { return Math.atan(p.mS * p.m / (p.M - p.m)); }, 'α* = arctan μS': function (p) { return Math.atan(p.mS); }, 'α* = arctan(2μS m/(M + m))': function (p) { return Math.atan(2 * p.mS * p.m / (p.M + p.m)); } },
  gen, function (p) { return bis(function (al) { return stat(p, al) - p.mS * p.m * G * Math.cos(al); }, 0, PI / 2 - 1e-9); }, 1e-6);
 formule('ex-A2-2324-1b', { 'A = g((M − m) sin α − 2μD m cos α)/(M + m)': function (p) { return G * ((p.M - p.m) * Math.sin(p.al) - 2 * p.mu * p.m * Math.cos(p.al)) / (p.M + p.m); }, 'A = g((M − m) sin α − μD m cos α)/(M + m)': function (p) { return G * ((p.M - p.m) * Math.sin(p.al) - p.mu * p.m * Math.cos(p.al)) / (p.M + p.m); }, 'A = g sin α': function (p) { return G * Math.sin(p.al); }, 'A = g((M − m) sin α + 2μD m cos α)/(M + m)': function (p) { return G * ((p.M - p.m) * Math.sin(p.al) + 2 * p.mu * p.m * Math.cos(p.al)) / (p.M + p.m); } },
  function () { var p = gen(); p.al = rnd(Math.atan(2 * p.mu * p.m / (p.M - p.m)) + 0.05, 1.5); return p; }, function (p) { return din(p, p.al); }, 1e-9);
})();
(function () { // guida rotante: zeri della forza tangente (peso + centrifuga) su griglia e stabilità dal segno della derivata
 function equilibri(R, w) { var ft = function (th) { var x = R * Math.sin(th), z = -R * Math.cos(th); return -G * Math.sin(th) + w * w * x * Math.cos(th); }, n = 72001, out = [];
  for (var i = 0; i < n - 1; i++) { var a = -PI + 2 * PI * i / (n - 1), c = a + 2 * PI / (n - 1); if (ft(a) === 0 || ft(a) * ft(c) < 0) { var z = ft(a) === 0 ? a : bis(ft, a, c), d = (ft(z + 1e-6) - ft(z - 1e-6)) / 2e-6; if (!out.some(function (q) { return Math.abs(q.th - z) < 1e-6; })) out.push({ th: z, stabile: d < 0 }); } }
  if (Math.abs(ft(PI)) < 1e-12 && !out.some(function (q) { return Math.abs(Math.abs(q.th) - PI) < 1e-6; })) out.push({ th: PI, stabile: (ft(PI + 1e-6) - ft(PI - 1e-6)) / 2e-6 < 0 });
  return out; }
 var bene = true, info = '';
 [[0.5, 3], [0.5, 6], [1, 2], [1, 5], [0.2, 10]].forEach(function (q) {
  var R = q[0], w = q[1], E = equilibri(R, w), w0 = Math.sqrt(G / R), atteso = w < w0 ? 2 : 4;
  var fondo = E.filter(function (e) { return Math.abs(e.th) < 1e-6; })[0], cima = E.filter(function (e) { return Math.abs(Math.abs(e.th) - PI) < 1e-6; })[0], lat = E.filter(function (e) { return Math.abs(e.th) > 1e-6 && Math.abs(Math.abs(e.th) - PI) > 1e-6; });
  var c1 = E.length === atteso && fondo && cima && fondo.stabile === (w < w0) && !cima.stabile && lat.every(function (e) { return e.stabile && vicino(Math.cos(e.th), G / (w * w * R), 1e-6); });
  if (!c1) { bene = false; info = R + ' ' + w + ': ' + JSON.stringify(E); }
 });
 t('A1-2526: equilibri e stabilità trovati numericamente come nelle risposte', bene && giusta('ex-A1-2526-1a') === 'θ = 0 e θ = π sempre; in più θ = ±arccos(g/(ω²R)) se ω > √(g/R)' && giusta('ex-A1-2526-1b') === 'θ = 0 se ω < √(g/R); θ = ±arccos(g/(ω²R)) quando esistono; θ = π mai', info || undefined);
})();

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
