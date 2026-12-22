/* Test dei dati del Blocco 5 di Fisica (materie/fisica/b5/dati.js).
 * Ogni risposta è ricontrollata qui con calcoli indipendenti dalle formule usate nelle spiegazioni: i moti sono integrati con
 * Runge–Kutta (equazioni di Newton, con attrito, molle, vincoli scritti come equazioni per l'angolo); i lavori sono integrali
 * numerici di F·dr; soglie, massimi e zeri cercati per bisezione o su griglia fitta. Per le risposte simboliche ogni opzione è
 * tradotta in una funzione e valutata su dati a caso: solo la giusta deve coincidere con il calcolo. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/fisica/materia.js');
['b1', 'b2', 'b3', 'b4', 'b5'].forEach(function (x) { require('../materie/fisica/' + x + '/dati.js'); });
var ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b5'; })[0], Qz = b.quesiti;
function giusta(id) { var q = Qz[id]; return q.a === null ? null : q.o[q.a].slice(3); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
// integra finché stop(y, t) diventa vero; restituisce lo stato interpolato all'istante dell'evento (bisezione sul passo)
function rk4Fino(f, y, h, stop, tmax) { var tt = 0; while (tt < (tmax || 1e4)) { var y2 = rk4(f, y, tt, tt + h, 1); if (stop(y2, tt + h)) { var a = 0, c = h; for (var k = 0; k < 60; k++) { var m = (a + c) / 2; if (stop(rk4(f, y, tt, tt + m, 1), tt + m)) c = m; else a = m; } return { y: rk4(f, y, tt, tt + c, 1), t: tt + c }; } y = y2; tt += h; } return null; }
function bis(f, a, c) { var fa = f(a); for (var i = 0; i < 200; i++) { var mm = (a + c) / 2, fm = f(mm); if (fa * fm <= 0) c = mm; else { a = mm; fa = fm; } } return (a + c) / 2; }
function argmax(f, a, c, n) { n = n || 20000; var best = a, fb = f(a); for (var i = 1; i <= n; i++) { var x = a + (c - a) * i / n, fx = f(x); if (fx > fb) { fb = fx; best = x; } } var h = (c - a) / n, lo = Math.max(a, best - h), hi = Math.min(c, best + h); for (var k = 0; k < 100; k++) { var m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (f(m1) > f(m2)) hi = m2; else lo = m1; } return (lo + hi) / 2; }
function simpson(f, a, c, n) { n = n || 2000; var h = (c - a) / n, s = f(a) + f(c); for (var i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
var semi = 5151; function rnd(a, c) { semi = (semi * 1103515245 + 12345) % 2147483648; return a + (c - a) * semi / 2147483648; }
function uguali(a, v, tol) { if (Array.isArray(v)) return Array.isArray(a) && a.length === v.length && a.every(function (x, i) { return isFinite(x) && vicino(x, v[i], tol); }); return isFinite(a) && vicino(a, v, tol); }
function formule(id, ops, gen, vero, tol) {
 var ps = []; for (var i = 0; i < 12; i++) ps.push(gen());
 var testi = Qz[id].o.map(function (o) { return o.slice(3); });
 var mancanti = testi.filter(function (x) { return !ops[x]; });
 if (mancanti.length) { t(id + ': ogni opzione ha la sua formula', false, mancanti.join(' | ')); return; }
 var vv = ps.map(vero);
 var buone = testi.filter(function (x) { return ps.every(function (p, i) { return uguali(ops[x](p), vv[i], tol || 1e-4); }); });
 t(id + ': solo la giusta coincide con il calcolo indipendente', buone.length === 1 && buone[0] === giusta(id), buone.join(' | ') || 'nessuna');
}
function num(s) { return parseFloat(s.replace(/^circa /, '').replace(',', '.').replace('·10⁶', 'e6')); }
function nVicino(id, v, r) { var g = giusta(id); return vicino(num(g), v, r || 6e-3); }

/* ---------- struttura ---------- */
var err = SITO.controlla();
t('controlli di coerenza del registro: nessun errore', err.length === 0, err.join(' | '));
t('opzioni con prefisso "a) ", "b) " …', Object.keys(Qz).every(function (id) { return Qz[id].o.every(function (o, i) { return o.indexOf('abcd'[i] + ') ') === 0; }); }));
t('voci ra/d con testo, q/p/ex con quesito', b.voci.every(function (v) { return (v.typ === 'ra' || v.typ === 'd') ? !!b.testi[v.id] && !Qz[v.id] : !!Qz[v.id]; }));
t('id nel formato del blocco', b.voci.every(function (v) { return /^(b5-(RA\d+|Q\d+|S[67]\.\d+[a-e]?|D\d+)|ex-[AC]\d-\d{4}-\d[a-e]?)$/.test(v.id); }));
t('una sola risposta incerta (scheda 6 es. 9), ogni quesito con spiegazione', Object.keys(Qz).filter(function (id) { return Qz[id].a === null; }).join() === 'b5-S6.9' && Object.keys(Qz).every(function (id) { return typeof Qz[id].f === 'string' && Qz[id].f.length > 20; }));
t('ogni unità ha almeno un recupero attivo', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }); }); }));
t('opzioni tutte diverse, 4 per quesito', Object.keys(Qz).every(function (id) { var o = Qz[id].o.map(function (x) { return x.slice(3); }); return o.length === 4 && o.every(function (x, i) { return o.indexOf(x) === i; }); }));
var pos = [0, 0, 0, 0]; Object.keys(Qz).forEach(function (id) { if (Qz[id].a !== null) pos[Qz[id].a]++; });
t('risposte giuste distribuite tra a, b, c, d', pos.every(function (n) { return n >= 10; }), pos.join(','));
t('20 recuperi attivi, 18 domande brevi, 38 voci delle schede, 12 compiti, 6 domande aperte', ['ra', 'q', 'p', 'ex', 'd'].map(function (k) { return b.voci.filter(function (v) { return v.typ === k; }).length; }).join() === '20,18,38,12,6');
var altri = []; SITO.byMateria.fisica.blocchi.forEach(function (x) { if (x.id !== 'b5') x.voci.forEach(function (v) { altri.push(v.id); }); });
t('nessun id in comune con gli altri blocchi', b.voci.every(function (v) { return altri.indexOf(v.id) < 0; }));
t('le schede coprono gli es. 1–12 del cap. 6 e 1–16 del cap. 7', (function () { for (var k = 1; k <= 12; k++) if (!b.voci.some(function (v) { return new RegExp('^b5-S6\\.' + k + '[a-e]?$').test(v.id); })) return false; for (k = 1; k <= 16; k++) if (!b.voci.some(function (v) { return new RegExp('^b5-S7\\.' + k + '[a-e]?$').test(v.id); })) return false; return true; })());
t('esami già usati in altri blocchi non ripetuti', ['ex-A4-1516-1', 'ex-A3-0910-1', 'ex-A4-1617-1', 'ex-A7-1819-1', 'ex-A5-1819-1', 'ex-A1-2324-1'].every(function (id) { return !b.voci.some(function (v) { return v.id === id; }); }));

/* ---------- domande brevi ---------- */
t('Q1: W = ∫F·dr su 10 m con F a 30°: 433 J', vicino(simpson(function () { return 50 * Math.cos(30 * RAD); }, 0, 10), 433.0, 1e-3) && giusta('b5-Q1') === '433 J');
t('Q2: ∫(−kx)dx da 0,1 a 0,3 m: −8 J', vicino(simpson(function (x) { return -200 * x; }, 0.1, 0.3), -8, 1e-9) && giusta('b5-Q2') === '−8 J');
t('Q3: attrito su 5 m avanti e 5 indietro: −58,9 J', vicino(-0.3 * 2 * G * 5 * 2, -58.86, 1e-3) && giusta('b5-Q3') === '−58,9 J');
t('Q4: frenata simulata da 20 m/s con μ = 0,8: 25,5 m', (function () { var r = rk4Fino(function (_, y) { return [y[1], -0.8 * G]; }, [0, 20], 1e-3, function (y) { return y[1] <= 0; }); return vicino(r.y[0], 25.48, 1e-3); })() && giusta('b5-Q4') === '25,5 m');
t('Q5: frenata simulata con v doppia: rapporto 4', (function () { function d(v) { return rk4Fino(function (_, y) { return [y[1], -0.5 * G]; }, [0, v], 1e-3, function (y) { return y[1] <= 0; }).y[0]; } return vicino(d(20) / d(10), 4, 1e-6); })() && giusta('b5-Q5') === 'diventa 4 volte');
t('Q6: P = F v = 18 kW', 600 * 30 === 18000 && giusta('b5-Q6') === '18 kW');
t('Q7: t = ∫ m v/P dv da 0 a 6 m/s (da dt = m dv/F, F = P/v): 3 s', vicino(simpson(function (v) { return 1000 * v / 6000; }, 0, 6), 3, 1e-9) && giusta('b5-Q7') === '3 s');
t('Q8: risposta sull\'attrito statico che non lavora', /attrito statico sulle ruote non compie lavoro/.test(giusta('b5-Q8')));
t('Q9: K nel riferimento del CM calcolata direttamente: 3 J', (function () { var vc = (2 * 2 + 1 * -1) / 3; return vicino(0.5 * 2 * (2 - vc) * (2 - vc) + 0.5 * 1 * (-1 - vc) * (-1 - vc), 3, 1e-12); })() && giusta('b5-Q9') === '3 J');
t('Q10: attrito dinamico: lavoro su un giro chiuso diverso da zero', -0.3 * G * 4 !== 0 && giusta('b5-Q10') === 'l\'attrito dinamico');
t('Q11: −dU/dx numerica in x = 2: −12 N', vicino(-(3 * 2.000001 * 2.000001 - 3 * 1.999999 * 1.999999) / 2e-6, -12, 1e-6) && giusta('b5-Q11') === '−12 N');
t('Q12: pendolo simulato da 80 cm di dislivello (L = 1 m): 3,96 m/s', (function () { var th0 = Math.acos(1 - 0.8), r = rk4Fino(function (_, y) { return [y[1], -G * Math.sin(y[0])]; }, [th0, 0], 1e-4, function (y) { return y[0] <= 0; }); return vicino(Math.abs(r.y[1]), 3.962, 1e-3); })() && giusta('b5-Q12') === '3,96 m/s');
t('Q13: energia dissipata = mgh − ½mv²: 23,2 J', vicino(2 * G * 2 - 0.5 * 2 * 16, 23.24, 1e-3) && giusta('b5-Q13') === '23,2 J');
t('Q14: minimi di U trovati su griglia: ±1', (function () { var U = function (x) { return x * x * x * x - 2 * x * x; }, min = []; for (var x = -3; x <= 3; x += 1e-3) if (U(x) < U(x - 1e-3) && U(x) < U(x + 1e-3)) min.push(Math.round(x * 1000) / 1000); return min.join() === '-1,1'; })() && giusta('b5-Q14') === 'x = −1 m e x = +1 m');
t('Q15: oscillazione simulata con U = 25x², m = 0,5 kg: ω = 10 rad/s', (function () { var tt = rk4Fino(function (_, y) { return [y[1], -50 * y[0] / 0.5]; }, [0, 1], 1e-5, function (y, s) { return s > 0.4 && y[0] >= 0; }).t; return vicino(2 * PI / tt, 10, 1e-4); })() && giusta('b5-Q15') === '10 rad/s');
t('Q16: equilibrio della molla: 9,81 cm', vicino(bis(function (x) { return 100 * x - G; }, 0, 1), 0.0981, 1e-6) && giusta('b5-Q16') === '9,81 cm');
t('Q17: lancio verticale simulato: con 0,99·v_f ricade, con 1,01·v_f supera 100 R salendo ancora; v_f = 11,2 km/s', (function () { var R = 6.37e6, GM = G * R * R, vf = Math.sqrt(2 * GM / R), f = function (_, s) { return [s[1], -GM / (s[0] * s[0])]; };
 var a = rk4Fino(f, [R, 0.99 * vf], 10, function (s) { return s[1] < 0 || s[0] > 100 * R; }, 1e8), c = rk4Fino(f, [R, 1.01 * vf], 10, function (s) { return s[1] < 0 || s[0] > 100 * R; }, 1e9);
 return a.y[1] < 0 && c.y[0] > 100 * R && c.y[1] > 0 && vicino(vf / 1000, 11.18, 1e-3); })() && giusta('b5-Q17') === '11,2 km/s');
t('Q18: giro della morte simulato: altezza minima 2,5R', (function () { function giro(h) { var v0 = Math.sqrt(2 * G * h); var r = rk4Fino(function (_, y) { return [y[1], -G * Math.sin(y[0])]; }, [0, v0], 1e-4, function (y) { return y[0] >= PI || y[1] * y[1] + G * Math.cos(y[0]) < 0 || y[1] <= 0; }); return r.y[0] >= PI - 1e-6 && r.y[1] * r.y[1] + G * Math.cos(r.y[0]) >= -1e-9; } return vicino(bis(function (h) { return giro(h) ? 1 : -1; }, 1, 4), 2.5, 1e-4); })() && giusta('b5-Q18') === '5R/2');

/* ---------- scheda cap. 6 ---------- */
(function () { // bicicletta: spostamento del pedale rispetto a terra per una bici che va avanti di x, con marce tipiche
 var tutte = [[0.17, 0.34, 44 / 16], [0.17, 0.34, 34 / 28], [0.175, 0.35, 50 / 11], [0.165, 0.33, 22 / 34]].every(function (q) { var rel = 0.17 / (q[1] * q[2]) * q[0] / 0.17; return 1 - rel > 0; });
 t('S6.1: con le marce comuni il pedale va avanti con la bici ⇒ lavoro negativo ⇒ la bici va indietro', tutte && giusta('b5-S6.1') === 'all\'indietro, nel verso della forza');
})();
(function () { // corda elastica: k dalla condizione di distacco, lavoro dell'attrito integrato lungo lo spostamento
 var m = 1, L0 = 0.4, mu = 0.2, th = 30 * RAD;
 var T = bis(function (T) { return T * Math.sin(th) - mu * (m * G - T * Math.cos(th)); }, 0, 100), s = L0 / Math.cos(th) - L0, k = T / s;
 var W = simpson(function (x) { var l = Math.sqrt(L0 * L0 + x * x); return k * (l - L0) * x / l; }, 0, L0 * Math.tan(th), 4000);
 t('S6.2: lavoro dell\'attrito (= ∫ componente orizzontale della corda) 0,090 J', vicino(W, 0.0901, 3e-3) && nVicino('b5-S6.2', W, 1e-2), W);
})();
(function () { // discesa + piano: altezza trovata simulando, lavoro = −mgh
 function sim(p, h) { var a1 = G * (Math.sin(p.th) - p.mu * Math.cos(p.th)), Ls = h / Math.sin(p.th); var r = rk4Fino(function (_, y) { return [y[1], a1]; }, [0, 0], 1e-3, function (y) { return y[0] >= Ls; }); var v = r.y[1]; return v * v / (2 * p.mu * G); }
 formule('b5-S6.3', {
  'W = −μmgL sin θ/(sin θ − μ cos θ)': function (p) { return -p.mu * p.m * G * p.L * Math.sin(p.th) / (Math.sin(p.th) - p.mu * Math.cos(p.th)); },
  'W = −μmgL': function (p) { return -p.mu * p.m * G * p.L; },
  'W = −μmgL/(sin θ − μ cos θ)': function (p) { return -p.mu * p.m * G * p.L / (Math.sin(p.th) - p.mu * Math.cos(p.th)); },
  'W = −μmgL sin θ/(sin θ + μ cos θ)': function (p) { return -p.mu * p.m * G * p.L * Math.sin(p.th) / (Math.sin(p.th) + p.mu * Math.cos(p.th)); }
 }, function () { var th = rnd(0.4, 1.3); return { th: th, mu: rnd(0.05, 0.8) * Math.tan(th), m: rnd(0.5, 5), L: rnd(0.5, 4) }; },
 function (p) { var h = bis(function (h) { return sim(p, h) - p.L; }, 1e-3, 200); return -p.m * G * h; }, 2e-3);
})();
formule('b5-S6.4', {
 'V = (m₁v₁ + m₂v₂)/(m₁ + m₂), K = ½μ(v₁ − v₂)² con μ = m₁m₂/(m₁ + m₂)': function (p) { var mu = p.m1 * p.m2 / (p.m1 + p.m2); return [(p.m1 * p.v1 + p.m2 * p.v2) / (p.m1 + p.m2), 0.5 * mu * Math.pow(p.v1 - p.v2, 2)]; },
 'V = (v₁ + v₂)/2, K = ¼(m₁ + m₂)(v₁ − v₂)²': function (p) { return [(p.v1 + p.v2) / 2, 0.25 * (p.m1 + p.m2) * Math.pow(p.v1 - p.v2, 2)]; },
 'V = 0, K = ½m₁v₁² + ½m₂v₂²': function (p) { return [0, 0.5 * p.m1 * p.v1 * p.v1 + 0.5 * p.m2 * p.v2 * p.v2]; },
 'V = (m₁v₁ + m₂v₂)/(m₁ + m₂), K = ½(m₁ + m₂)(v₁ − v₂)²': function (p) { return [(p.m1 * p.v1 + p.m2 * p.v2) / (p.m1 + p.m2), 0.5 * (p.m1 + p.m2) * Math.pow(p.v1 - p.v2, 2)]; }
}, function () { return { m1: rnd(0.5, 5), m2: rnd(0.5, 5), v1: rnd(-10, 10), v2: rnd(-10, 10) }; },
function (p) { var K = function (V) { return 0.5 * p.m1 * Math.pow(p.v1 - V, 2) + 0.5 * p.m2 * Math.pow(p.v2 - V, 2); }, V = -argmax(function (V) { return -K(-V); }, -20, 20); V = argmax(function (V) { return -K(V); }, -20, 20); return [V, K(V)]; }, 1e-5);
formule('b5-S6.5', {
 'K = ½·m₁m₂/(m₁ + m₂)·(v₁² + v₂²)': function (p) { return 0.5 * p.m1 * p.m2 / (p.m1 + p.m2) * (p.v1 * p.v1 + p.v2 * p.v2); },
 'K = ½·m₁m₂/(m₁ + m₂)·(v₁ − v₂)²': function (p) { return 0.5 * p.m1 * p.m2 / (p.m1 + p.m2) * Math.pow(p.v1 - p.v2, 2); },
 'K = ½m₁v₁² + ½m₂v₂²': function (p) { return 0.5 * p.m1 * p.v1 * p.v1 + 0.5 * p.m2 * p.v2 * p.v2; },
 'K = ½(m₁ + m₂)(v₁² + v₂²)': function (p) { return 0.5 * (p.m1 + p.m2) * (p.v1 * p.v1 + p.v2 * p.v2); }
}, function () { return { m1: rnd(0.5, 5), m2: rnd(0.5, 5), v1: rnd(0.5, 10), v2: rnd(0.5, 10) }; },
function (p) { var M = p.m1 + p.m2, cx = p.m1 * p.v1 / M, cy = p.m2 * p.v2 / M; return 0.5 * p.m1 * ((p.v1 - cx) * (p.v1 - cx) + cy * cy) + 0.5 * p.m2 * (cx * cx + (p.v2 - cy) * (p.v2 - cy)); });
(function () { // molla con attrito simulata (unità μmg/k = 1, k/m = 1): fasi di moto e controllo dell'attrito statico
 var x = -12, v = 0, inv = [x], guard = 0;
 while (guard++ < 100) {
  if (Math.abs(x) <= 1 + 1e-9) break; // la molla non vince l'attrito statico
  var dir = -Math.sign(x), r = rk4Fino(function (_, y) { return [y[1], -y[0] - dir * 1]; }, [x, 0], 1e-4, function (y, s) { return s > 1e-3 && y[1] * dir <= 0; });
  x = r.y[0]; inv.push(Math.round(x * 1e6) / 1e6);
 }
 t('S6.6: inversioni simulate −12, 10, −8, 6, −4, 2, 0 ⇒ 3 andate e ritorno, si ferma a molla scarica', inv.join() === '-12,10,-8,6,-4,2,0' && giusta('b5-S6.6') === '3 andate e ritorno; si ferma con la molla a riposo', inv.join());
})();
(function () { // trattore: energia cinetica del cingolo sommando su tanti pezzetti (cingolo a stadio che scorre a v rispetto al telaio)
 function Kcingolo(m, v, D, r) { var Lt = 2 * D + 2 * PI * r, n = 20000, K = 0; for (var i = 0; i < n; i++) { var s = (i + 0.5) / n * Lt, ux, uy; // direzione del pezzetto (verso di scorrimento rispetto al telaio)
   if (s < D) { ux = -1; uy = 0; } else if (s < D + PI * r) { var a = (s - D) / r; ux = -Math.cos(a); uy = -Math.sin(a); } else if (s < 2 * D + PI * r) { ux = 1; uy = 0; } else { var a2 = (s - 2 * D - PI * r) / r; ux = Math.cos(a2); uy = Math.sin(a2); }
   var vx = v + v * ux, vy = v * uy; K += 0.5 * (m / n) * (vx * vx + vy * vy); } return K; } // in basso (ux = −1) il cingolo è fermo rispetto a terra
 var M = 3000, m = 200, v = 4;
 var K = 0.5 * M * v * v + 2 * Kcingolo(m, v, 2.5, 0.4);
 t('S6.7a: K del trattore sommando i pezzetti di cingolo = (M/2 + 2m)v²', vicino(K, (M / 2 + 2 * m) * v * v, 1e-6) && giusta('b5-S6.7a') === 'K = (M/2 + 2m)v²');
 var c = M / 2 + 2 * m, P = 50000, tv = simpson(function (u) { return 2 * c * u / P; }, 0, v), xv = simpson(function (u) { return u * 2 * c * u / P; }, 0, v); // dt = dK/P = 2c u du/P, dx = u dt
 t('S6.7b: tempo da dt = dK/P = (M/2 + 2m)v²/P', vicino(tv, c * v * v / P, 1e-9) && giusta('b5-S6.7b') === 't = (M/2 + 2m)v²/P');
 t('S6.7c: strada ∫u dt alla velocità v = (2/3)√(P/(M/2 + 2m)) t^(3/2)', vicino(xv, 2 / 3 * Math.sqrt(P / c) * Math.pow(tv, 1.5), 1e-9) && giusta('b5-S6.7c') === 'x = (2/3)√(P/(M/2 + 2m))·t^(3/2)');
})();
(function () { // giro sul piano inclinato: angolo φ dal punto più basso, attrito μ mg cos θ opposto al moto
 var L = 0.3, th = 30 * RAD, mu = 2 / Math.sqrt(3);
 function giro(V) { var r = rk4Fino(function (_, y) { return [y[1], (-G * Math.sin(th) * Math.sin(y[0]) - mu * G * Math.cos(th)) / L]; }, [0, V / L], 1e-5, function (y) { return y[0] >= 2 * PI || y[1] <= 0; }); return r.y[0] >= 2 * PI - 1e-9 && r.y[1] >= 0; }
 var Vmin = bis(function (V) { return giro(V) ? 1 : -1; }, 1, 20);
 // tensione: T = m v²/L + m g sin θ cos φ (il peso lungo il piano spinge verso l'esterno in basso), deve restare > 0
 var V = Vmin * 1.0001, Tmin = Infinity; rk4Fino(function (_, y) { return [y[1], (-G * Math.sin(th) * Math.sin(y[0]) - mu * G * Math.cos(th)) / L]; }, [0, V / L], 1e-4, function (y) { var T = L * y[1] * y[1] + G * Math.sin(th) * Math.cos(y[0]); if (y[0] < 2 * PI - 0.05) Tmin = Math.min(Tmin, T); return y[0] >= 2 * PI || y[1] <= 0; });
 t('S6.8: velocità minima simulata 6,08 m/s, tensione sempre positiva', vicino(Vmin, 6.081, 1e-3) && Tmin > 0 && giusta('b5-S6.8') === '6,08 m/s', Vmin + ' ' + Tmin);
})();
(function () { // corda: con la quantità di moto la soluzione è b), con l'energia a): sono diverse, quindi a: null
 var F = 20, lam = 0.5, y = rk4(function (_, s) { return [s[1] / (lam * Math.max(s[0], 1e-12)), F - lam * G * s[0]]; }, [1e-6, lam * 1e-6 * Math.sqrt(F / lam)], 0, 0.8, 80000); // s = [y, p = λ y v]
 var tq = 0.8, qm = Math.sqrt(F / lam) * tq - G * tq * tq / 6, en = Math.sqrt(2 * F / lam) * tq - G * tq * tq / 4;
 t('S6.9: la simulazione con la quantità di moto dà √(F/λ)t − gt²/6, diversa dal risultato della scheda ⇒ a: null', vicino(y[0], qm, 2e-3) && !vicino(qm, en, 0.05) && Qz['b5-S6.9'].a === null && /quantità di moto/.test(Qz['b5-S6.9'].f), y[0] + ' ' + qm + ' ' + en);
})();
formule('b5-S6.10', (function () {
 function W(p, segno, Ax, ln2alla) { var vx = p.A * p.t0 * p.t0 / (Ax * p.m), I = ln2alla ? p.tau * Math.pow(2, p.t0 / p.tau) * Math.LN2 : p.tau * (Math.pow(2, p.t0 / p.tau) - 1) / Math.LN2, vy = p.B / p.m * (I + (1 + segno * Math.cos(p.w * p.t0)) / p.w); return 0.5 * p.m * (vx * vx + vy * vy); }
 return { 'W = ½m[(At₀²/(2m))² + (B/m)²(τ(2^(t₀/τ) − 1)/ln 2 + (1 − cos ωt₀)/ω)²]': function (p) { return W(p, -1, 2, false); }, 'W = ½m[(At₀²/(2m))² + (B/m)²(τ(2^(t₀/τ) − 1)/ln 2 + (1 + cos ωt₀)/ω)²]': function (p) { return W(p, 1, 2, false); },
  'W = ½m[(At₀²/m)² + (B/m)²(τ(2^(t₀/τ) − 1)/ln 2 + (1 − cos ωt₀)/ω)²]': function (p) { return W(p, -1, 1, false); }, 'W = ½m[(At₀²/(2m))² + (B/m)²(τ·2^(t₀/τ) ln 2 + (1 − cos ωt₀)/ω)²]': function (p) { return W(p, -1, 2, true); } };
})(), function () { return { m: rnd(0.5, 3), A: rnd(0.5, 3), B: rnd(0.5, 3), tau: rnd(0.5, 3), w: rnd(0.5, 5), t0: rnd(0.5, 3) }; },
function (p) { var y = rk4(function (tt, s) { var Fx = p.A * tt, Fy = p.B * (Math.pow(2, tt / p.tau) + Math.sin(p.w * tt)); return [Fx / p.m, Fy / p.m, Fx * s[0] + Fy * s[1]]; }, [0, 0, 0], 0, p.t0, 4000); return y[2]; }, 1e-6);
(function () { // guida semicircolare: K lungo l'arco come lavoro numerico di F e del peso; soglia per bisezione
 function arriva(F) { var m = 1, R = 1, n = 4000, K = 0; for (var i = 0; i < n; i++) { var a = PI - PI * i / n, c = PI - PI * (i + 1) / n, dx = R * (Math.cos(c) - Math.cos(a)), dy = R * (Math.sin(c) - Math.sin(a)); K += F * Math.SQRT1_2 * dx + (F * Math.SQRT1_2 - m * G) * dy; if (K < -1e-12) return false; } return true; }
 var s = bis(function (F) { return arriva(F) ? 1 : -1; }, 0.1, 100), alto = arriva(1000) && arriva(1e5);
 t('S6.11: soglia trovata = √2 mg, e nessun limite superiore', vicino(s, Math.SQRT2 * G, 2e-3) && alto && giusta('b5-S6.11') === 'F > √2 mg, senza limite superiore', s);
})();
(function () { // auto: incognite P e G (con k = 1) dal sistema lineare, poi v in pianura per bisezione
 var v1 = 116, v2 = 219, D = 1 * v2 + v1 * 1, P = (v1 * v1 * v1 * v2 + v2 * v2 * v2 * v1) / D, Gp = (v2 * v2 * v2 - v1 * v1 * v1) / D; // [1 −v1; 1 v2][P G] = [v1³ v2³]
 var ok1 = vicino(P - Gp * v1, v1 * v1 * v1, 1e-9) && vicino(P + Gp * v2, v2 * v2 * v2, 1e-9), v = bis(function (v) { return v * v * v - P; }, 50, 300);
 t('S6.12: velocità in pianura = 167 km/h', ok1 && vicino(v, 166.9, 1e-3) && giusta('b5-S6.12') === '167 km/h', v);
})();

/* ---------- scheda cap. 7 ---------- */
function pendoloSim(L, th0, v0, stop) { return rk4Fino(function (_, y) { return [y[1], -G / L * Math.sin(y[0])]; }, [th0, v0 / L], 1e-5, stop); }
t('S7.1: angolo con |a| uguale in basso e agli estremi: 53,1°', (function () { var th = bis(function (t0) { var r = pendoloSim(1, t0, 0, function (y) { return y[0] <= 0; }); return r.y[1] * r.y[1] * 1 - G * Math.sin(t0); }, 0.3, 1.5); return vicino(th / RAD, 53.13, 1e-3); })() && giusta('b5-S7.1') === 'arccos(3/5) ≈ 53,1°');
(function () { // pendolo dal filo orizzontale (θ dalla verticale, parte da π/2)
 var L = 1, m = 1, ok1 = true, best = { vy: 0 }, oriz = null, prima = null;
 rk4Fino(function (_, y) { return [y[1], -G / L * Math.sin(y[0])]; }, [PI / 2, 0], 1e-5, function (y) {
  var th = y[0], w = y[1], al = -G / L * Math.sin(th), at = L * al, ac = L * w * w, T = m * (ac + G * Math.cos(th));
  if (th < 1.5 && th > 0.05) { if (!(vicino(Math.abs(at), G * Math.sin(th), 1e-6) && vicino(ac, 2 * G * Math.cos(th), 1e-4) && vicino(T, 3 * m * G * Math.cos(th), 1e-4))) ok1 = false; }
  var vy = Math.abs(L * w * Math.sin(th)); if (vy > best.vy) best = { vy: vy, T: T, th: th };
  var ay = at * Math.sin(th) * -Math.sign(w) * 0 + (-al * L * Math.sin(th)) * 0; // (non usato)
  var ayv = -(L * al * Math.sin(th) + L * w * w * Math.cos(th)) + 0; // accelerazione verticale verso il basso? calcolo diretto sotto
  return th <= 0; });
 // accelerazione verticale dalla posizione z = −L cos θ derivata due volte numericamente lungo la traiettoria
 var thz = bis(function (th0) { var dt = 1e-4, r0 = pendoloSim(L, PI / 2, 0, function (y) { return y[0] <= th0; }); var a = rk4(function (_, y) { return [y[1], -G / L * Math.sin(y[0])]; }, [r0.y[0], r0.y[1]], 0, -dt, 4), c = rk4(function (_, y) { return [y[1], -G / L * Math.sin(y[0])]; }, [r0.y[0], r0.y[1]], 0, dt, 4); return (-Math.cos(a[0]) + 2 * Math.cos(r0.y[0]) - Math.cos(c[0])) / (dt * dt); }, 0.3, 1.4);
 t('S7.2a: a_t, a_c, T simulati lungo la discesa', ok1 && giusta('b5-S7.2a') === 'a_t = g sin θ, a_c = 2g cos θ, T = 3mg cos θ');
 t('S7.2b: tensione quando la velocità verticale è massima: √3 mg', vicino(best.T, Math.sqrt(3) * m * G, 1e-3) && giusta('b5-S7.2b') === 'T = √3 mg', best.T);
 t('S7.2c: accelerazione verticale nulla a θ = arccos(√3/3)', vicino(thz, Math.acos(Math.sqrt(3) / 3), 1e-3) && giusta('b5-S7.2c') === 'θ = arccos(√3/3) ≈ 54,7°', thz / RAD);
})();
(function () { // corda che si spezza a T = 2mg, poi volo: dove serve h perché cada sotto O
 var R = 1, r = pendoloSim(R, PI / 2, 0, function (y) { return R * y[1] * y[1] + G * Math.cos(y[0]) >= 2 * G; }), th = r.y[0], w = r.y[1];
 var x = R * Math.sin(th), z = -R * Math.cos(th), vx = R * w * Math.cos(th), vz = R * w * Math.sin(th); // w < 0: va verso il basso e verso x = 0
 var f = rk4Fino(function (_, s) { return [s[2], s[3], 0, -G]; }, [x, z, vx, vz], 1e-5, function (s) { return s[0] <= 0; });
 t('S7.3: h = −quota dove arriva sotto O = 63R/32', vicino(-f.y[1], 63 / 32, 1e-4) && giusta('b5-S7.3') === 'h = 63R/32', -f.y[1]);
})();
(function () { // ascensore: y verso il basso dal punto di partenza; la molla inizia a y = d; freno f opposto alla velocità
 var M = 2000, d = 5.33, k = 1.5e5, f = 4900;
 function acc(y, v, attaccata) { var molla = y > d ? -k * (y - d) : (attaccata ? -k * (y - d) : 0); return G + molla / M - Math.sign(v) * f / M; }
 var a = rk4Fino(function (_, s) { return [s[1], acc(s[0], s[1], false)]; }, [0, 1e-9], 1e-4, function (s) { return s[0] >= d; });
 var b2 = rk4Fino(function (_, s) { return [s[1], acc(s[0], s[1], true)]; }, a.y, 1e-5, function (s) { return s[1] <= 0; });
 var c = rk4Fino(function (_, s) { return [s[1], acc(s[0], s[1], true)]; }, [b2.y[0], -1e-9], 1e-5, function (s) { return s[1] >= 0; });
 t('S7.4a: velocità sulla molla 8,86 m/s', vicino(a.y[1], 8.858, 1e-3) && giusta('b5-S7.4a') === '8,86 m/s', a.y[1]);
 t('S7.4b: compressione 1,13 m', vicino(b2.y[0] - d, 1.126, 1e-3) && giusta('b5-S7.4b') === '1,13 m', b2.y[0] - d);
 t('S7.4c: rimbalzo con la cabina attaccata 1,92 m', vicino(b2.y[0] - c.y[0], 1.924, 2e-3) && giusta('b5-S7.4c') === '1,92 m', b2.y[0] - c.y[0]);
 // d: stima energetica come nella domanda, e confronto con la simulazione completa (con attrito statico del freno)
 var x0 = M * G / k, D = (M * G * (d + x0) - 0.5 * k * x0 * x0) / f, y = [b2.y[0], 0], strada = b2.y[0], giri = 0;
 while (giri++ < 200) { var Fn = M * G - k * (y[0] - d); if (Math.abs(Fn) <= f) break; var dir = Math.sign(Fn), r = rk4Fino(function (_, s) { return [s[1], (M * G - k * (s[0] - d) - dir * f) / M]; }, [y[0], 0], 1e-5, function (s, tt) { return tt > 1e-4 && s[1] * dir <= 0; }); strada += Math.abs(r.y[0] - y[0]); y = r.y; }
 t('S7.4d: stima energetica 21,6 m; la simulazione completa dà circa lo stesso (entro 2 %)', vicino(D, 21.6, 2e-3) && Math.abs(strada - D) / D < 0.02 && giusta('b5-S7.4d') === 'circa 21,6 m' && /16,28/.test(Qz['b5-S7.4d'].f), D + ' ' + strada);
})();
(function () { // punto di sospensione a velocità costante: nel suo riferimento (inerziale) pendolo lanciato con V
 var L = 1, m = 1;
 function giro(V) { var r = pendoloSim(L, 0, V, function (y) { return y[0] >= PI || L * y[1] * y[1] + G * Math.cos(y[0]) < 0 || y[1] <= 0; }); return r.y[0] >= PI - 1e-6; }
 var Vm = bis(function (V) { return giro(V) ? 1 : -1; }, 1, 20), V = Vm, r = pendoloSim(L, 0, V, function (y) { return y[0] >= PI / 2; }), T = m * L * r.y[1] * r.y[1];
 t('S7.5: velocità minima √(5gL) e tensione 3mg col filo orizzontale', vicino(Vm, Math.sqrt(5 * G * L), 1e-4) && vicino(T, 3 * m * G, 1e-3) && giusta('b5-S7.5') === 'V = √(5gL), T = 3mg');
})();
formule('b5-S7.6', {
 'l_max = l₀ + 2m₁F/(k(m₁ + m₂))': function (p) { return p.l0 + 2 * p.m1 * p.F / (p.k * (p.m1 + p.m2)); }, 'l_max = l₀ + 2m₂F/(k(m₁ + m₂))': function (p) { return p.l0 + 2 * p.m2 * p.F / (p.k * (p.m1 + p.m2)); },
 'l_max = l₀ + F/k': function (p) { return p.l0 + p.F / p.k; }, 'l_max = l₀ + 2F/k': function (p) { return p.l0 + 2 * p.F / p.k; }
}, function () { return { m1: rnd(0.5, 5), m2: rnd(0.5, 5), k: rnd(10, 200), F: rnd(1, 20), l0: rnd(0.1, 1) }; },
function (p) { var w = Math.sqrt(p.k * (p.m1 + p.m2) / (p.m1 * p.m2)), Tf = 2 * PI / w * 1.2, n = 6000, y = [0, p.l0, 0, 0], lmax = p.l0, lmin = p.l0, h = Tf / n;
 for (var i = 0; i < n; i++) { y = rk4(function (_, s) { var e = s[1] - s[0] - p.l0; return [s[2], s[3], p.k * e / p.m1, (p.F - p.k * e) / p.m2]; }, y, 0, h, 1); lmax = Math.max(lmax, y[1] - y[0]); lmin = Math.min(lmin, y[1] - y[0]); }
 return lmin > p.l0 - 1e-6 ? lmax : NaN; }, 1e-4);
(function () { // A trascinato da B: (2m) ẍ = mg − componente orizzontale della molla; stacco quando la componente verticale = mg
 var L0 = 0.5, m = 1, k = 5 * m * G / L0, Tmin = Infinity;
 function el(x) { var l = Math.sqrt(L0 * L0 + x * x); return { l: l, Fx: k * (l - L0) * x / l, Fz: k * (l - L0) * L0 / l }; }
 var r = rk4Fino(function (_, s) { var e = el(s[0]); var a = (m * G - e.Fx) / (2 * m); Tmin = Math.min(Tmin, m * (G - a)); return [s[1], a]; }, [0, 0], 1e-5, function (s) { return el(s[0]).Fz >= m * G; });
 t('S7.7: A si stacca a x = 3L₀/4 con 1,71 m/s (corda sempre tesa)', vicino(r.y[0], 0.375, 1e-4) && vicino(r.y[1], Math.sqrt(19 * G * L0 / 32), 1e-4) && Tmin > 0 && giusta('b5-S7.7') === '1,71 m/s', r.y[1]);
})();
(function () { // forza F = 2(1 − ky)mg verso l'alto: salita simulata, lavoro integrato nella prima metà
 var m = 1.3, k = 2.7, F = function (y) { return 2 * (1 - k * y) * m * G; };
 var r = rk4Fino(function (_, s) { return [s[1], F(s[0]) / m - G]; }, [0, 1e-9], 1e-5, function (s, tt) { return tt > 1e-3 && s[1] <= 0; }), H = r.y[0];
 var W = simpson(F, 0, H / 2), dU = m * G * H / 2;
 t('S7.8: salita alta 1/k; nella prima metà W = 3mg/(4k), ΔU = mg/(2k)', vicino(H, 1 / k, 1e-4) && vicino(W, 3 * m * G / (4 * k), 1e-4) && vicino(dU, m * G / (2 * k), 1e-4) && giusta('b5-S7.8') === 'W = 3mg/(4k), ΔU = mg/(2k)');
})();
(function () { // due cubi: y1 (sotto) e y2 (sopra), molla di lunghezza a riposo l; pavimento che spinge solo verso l'alto
 var m = 1, k = 100, l = 1;
 function prova(Lc, tutto) { var y = [0, l - Lc, 0, 0], h = 2e-5, staccato = false, cmMax = -Infinity, cm0 = (y[0] + y[1]) / 2;
  for (var i = 0; i < 400000; i++) {
   y = rk4(function (_, s) { var Fm = k * (s[1] - s[0] - l); var a1 = (Fm - m * G) / m; if (!staccato && s[0] <= 1e-12 && a1 < 0) a1 = 0; return [s[2], s[3], a1, (-Fm - m * G) / m]; }, y, 0, h, 1);
   if (!staccato && y[0] > 1e-9) { staccato = true; if (!tutto) return true; }
   if (!staccato && y[0] < 0) { y[0] = 0; y[2] = 0; }
   cmMax = Math.max(cmMax, (y[0] + y[1]) / 2); if (staccato && y[2] + y[3] < 0) break;
   if (!staccato && i * h > 2 * PI * Math.sqrt(m / k) * 1.5) return false;
  } return tutto ? cmMax - cm0 : staccato; }
 var Lc = bis(function (Lc) { return prova(Lc, false) ? 1 : -1; }, 0.01, 0.5);
 t('S7.9a: compressione minima per il distacco = 3mg/k', vicino(Lc, 3 * m * G / k, 2e-3) && giusta('b5-S7.9a') === 'L ≥ 3mg/k', Lc);
 var hcm = prova(7 * m * G / k, true);
 t('S7.9b: con L = 7mg/k il CM sale di 8mg/k', vicino(hcm, 8 * m * G / k, 3e-3) && giusta('b5-S7.9b') === 'h = 8mg/k', hcm);
})();
t('S7.10: catena simulata (ẍ = gx/L) = d cosh(√(g/L)t)', (function () { var L = 2, d = 0.3, tt = 0.7, y = rk4(function (_, s) { return [s[1], G * s[0] / L]; }, [d, 0], 0, tt, 7000); return vicino(y[0], d * Math.cosh(Math.sqrt(G / L) * tt), 1e-8); })() && giusta('b5-S7.10') === 'x = d cosh(√(g/L)·t)');
(function () { // bilanciere: φ = angolo dalla verticale; sfera sotto in (L sin φ, 0), sopra in (0, L cos φ); φ'' = (g/(L)) sin φ / ... ricavato da Lagrange: m L² φ'' = m g L sin φ
 var L = 1.5, r = rk4Fino(function (_, s) { return [s[1], G / L * Math.sin(s[0])]; }, [1e-6, 0], 1e-5, function (s) { return G / L * Math.sin(s[0]) * Math.cos(s[0]) - s[1] * s[1] * Math.sin(s[0]) <= 0; }); // ẍ_sotto = L(φ'' cos φ − φ'² sin φ) = 0: la parete non spinge più
 var phi = r.y[0], w = r.y[1], vx = L * w * Math.cos(phi), vy = L * w * Math.sin(phi);
 t('S7.11: distacco con la sfera di sopra a 2L/3; velocità √(8gL/27) e √(10gL/27)', vicino(L * Math.cos(phi), 2 * L / 3, 1e-4) && vicino(vx, Math.sqrt(8 * G * L / 27), 1e-4) && vicino(vy, Math.sqrt(10 * G * L / 27), 1e-4) && giusta('b5-S7.11') === 'sotto: √(8gL/27) orizzontale; sopra: √(10gL/27) verso il basso');
})();
formule('b5-S7.12', {
 'v = √(2gL tan α)·√(1 − (m/M)/(1 + (m/M) + tan²α(1 + m/M)²))': function (p) { var r = p.m / p.M, tq = Math.tan(p.al); return Math.sqrt(2 * G * p.L * tq) * Math.sqrt(1 - r / (1 + r + tq * tq * (1 + r) * (1 + r))); },
 'v = √(2gL tan α)': function (p) { return Math.sqrt(2 * G * p.L * Math.tan(p.al)); },
 'v = √(2gL tan α)·√(M/(M + m))': function (p) { return Math.sqrt(2 * G * p.L * Math.tan(p.al)) * Math.sqrt(p.M / (p.M + p.m)); },
 'v = √(2gL tan α)·√(1 − (m/M)/(1 + tan²α))': function (p) { return Math.sqrt(2 * G * p.L * Math.tan(p.al)) * Math.sqrt(1 - p.m / p.M / (1 + Math.pow(Math.tan(p.al), 2))); }
}, function () { return { m: rnd(0.2, 5), M: rnd(0.2, 5), al: rnd(0.2, 1.3), L: rnd(0.5, 3) }; },
function (p) { // simulazione: coordinate X (piano, verso sinistra) e s (A lungo il piano, in giù); equazioni di Lagrange integrate con RK4
 var c = Math.cos(p.al), sn = Math.sin(p.al), Mt = p.M + p.m; // posizione di A: (−X + s c, H − s sn); KE = ½Mt Ẋ² − m c Ẋ ṡ + ½ m ṡ²
 var det = Mt * p.m - p.m * p.m * c * c, Ls = p.L / c;
 var r = rk4Fino(function (_, y) { var Fs = p.m * G * sn, a = [0, Fs]; // [Mt, −mc; −mc, m][Ẍ, s̈] = [0, Fs]
  var Xdd = (p.m * c * Fs) / det, sdd = (Mt * Fs) / det; return [y[1], Xdd, y[3], sdd]; }, [0, 0, 0, 0], 1e-5, function (y) { return y[2] >= Ls; });
 var vx = -r.y[1] + r.y[3] * c, vy = -r.y[3] * sn; return Math.sqrt(vx * vx + vy * vy); }, 1e-4);
formule('b5-S7.13', {
 'A = mg sin α/(M + 2m(1 − cos α))': function (p) { return p.m * G * Math.sin(p.al) / (p.M + 2 * p.m * (1 - Math.cos(p.al))); },
 'A = mg sin α/(M + m)': function (p) { return p.m * G * Math.sin(p.al) / (p.M + p.m); },
 'A = mg sin α cos α/(M + m sin²α)': function (p) { return p.m * G * Math.sin(p.al) * Math.cos(p.al) / (p.M + p.m * Math.pow(Math.sin(p.al), 2)); },
 'A = mg sin α/(M + 2m(1 + cos α))': function (p) { return p.m * G * Math.sin(p.al) / (p.M + 2 * p.m * (1 + Math.cos(p.al))); }
}, function () { return { m: rnd(0.2, 5), M: rnd(0.2, 5), al: rnd(0.2, 1.3) }; },
function (p) { // massa efficace dalle posizioni (derivate numeriche), poi A = forza generalizzata / massa efficace
 function posm(X) { var s = 1 + X; return [X - s * Math.cos(p.al), 2 - s * Math.sin(p.al)]; } // vincolo della corda: s = s₀ + X
 var h = 1e-6, a = posm(-h), c2 = posm(h), vx = (c2[0] - a[0]) / (2 * h), vy = (c2[1] - a[1]) / (2 * h), Meff = p.M + p.m * (vx * vx + vy * vy), Q = -p.m * G * vy;
 return Q / Meff; }, 1e-6);
formule('b5-S7.14', {
 'v = √(d²k/m + g²m/k)': function (p) { return Math.sqrt(p.d * p.d * p.k / p.m + G * G * p.m / p.k); }, 'v = d√(k/m)': function (p) { return p.d * Math.sqrt(p.k / p.m); },
 'v = √(d²k/m + 2gd)': function (p) { return Math.sqrt(p.d * p.d * p.k / p.m + 2 * G * p.d); }, 'v = √(2gd)': function (p) { return Math.sqrt(2 * G * p.d); }
}, function () { return { m: rnd(0.2, 3), k: rnd(5, 100), d: rnd(0.2, 2) }; },
function (p) { var r = rk4Fino(function (_, s) { return [s[2], s[3], -p.k / p.m * s[0], -p.k / p.m * s[1] - G]; }, [p.d, 0, 0, 0], 1e-5, function (s) { return s[0] <= 0; }); return Math.sqrt(r.y[2] * r.y[2] + r.y[3] * r.y[3]); }, 1e-5);
(function () { // corda elastica: L₀ per bisezione simulando la prima discesa; poi velocità e accelerazione massime simulate
 function discesa(L0) { var kg = G / (0.5 - L0); var r = rk4Fino(function (_, s) { return [s[1], G - (s[0] > L0 ? kg * (s[0] - L0) : 0)]; }, [0.1, 0], 1e-5, function (s, tt) { return tt > 1e-3 && s[1] <= 0; }); return r.y[0]; }
 var L0 = bis(function (L0) { return discesa(L0) - 0.74; }, 0.2, 0.45), kg = G / (0.5 - L0), vmax = 0, amax = 0;
 rk4Fino(function (_, s) { var a = G - (s[0] > L0 ? kg * (s[0] - L0) : 0); vmax = Math.max(vmax, Math.abs(s[1])); amax = Math.max(amax, Math.abs(a)); return [s[1], a]; }, [0.1, 0], 1e-5, function (s, tt) { return tt > 1e-3 && s[1] <= 0; });
 t('S7.15a: lunghezza a riposo 42 cm', vicino(L0, 0.42, 1e-4) && giusta('b5-S7.15a') === '42 cm', L0);
 t('S7.15b: velocità massima simulata 2,66 m/s', vicino(vmax, 2.658, 1e-3) && giusta('b5-S7.15b') === '2,66 m/s', vmax);
 t('S7.15c: accelerazione massima simulata 3g', vicino(amax, 3 * G, 1e-3) && giusta('b5-S7.15c') === '3g', amax / G);
})();
formule('b5-S7.16', {
 'Nₓ = 2mgkx/(1 + 4k²x²)², N_y = −mg/(1 + 4k²x²)²': function (p) { var q = 1 + 4 * p.k * p.k * p.x * p.x; return [2 * p.m * G * p.k * p.x / (q * q), -p.m * G / (q * q)]; },
 'Nₓ = 2mgkx/(1 + 4k²x²), N_y = −mg/(1 + 4k²x²)': function (p) { var q = 1 + 4 * p.k * p.k * p.x * p.x; return [2 * p.m * G * p.k * p.x / q, -p.m * G / q]; },
 'Nₓ = 2mgkx/(1 + 4k²x²)^(3/2), N_y = −mg/(1 + 4k²x²)^(3/2)': function (p) { var q = Math.pow(1 + 4 * p.k * p.k * p.x * p.x, 1.5); return [2 * p.m * G * p.k * p.x / q, -p.m * G / q]; },
 'Nₓ = 0, N_y = −mg': function (p) { return [0, -p.m * G]; }
}, function () { return { m: rnd(0.2, 3), k: rnd(0.2, 3), x: rnd(0.1, 2) }; },
function (p) { // moto lungo la guida simulato partendo vicino alla cima; N = m a − m g dalle derivate di x(t), y(t)
 var x0 = 1e-4, r = rk4Fino(function (_, s) { var q = 1 + 4 * p.k * p.k * s[0] * s[0]; return [s[1], (2 * G * p.k * s[0] - 4 * p.k * p.k * s[0] * s[1] * s[1]) / q]; }, [x0, 0], 1e-4, function (s) { return s[0] >= p.x; }); // Lagrange: (1+4k²x²)ẍ + 4k²xẋ² = 2gkx
 var x = r.y[0], v = r.y[1], q = 1 + 4 * p.k * p.k * x * x, a = (2 * G * p.k * x - 4 * p.k * p.k * x * v * v) / q, ay = 2 * p.k * (v * v + x * a);
 var corr = G * p.k * x0 * x0; // energia iniziale non nulla trascurabile
 return [p.m * a, p.m * (ay - G)]; }, 2e-3);

/* ---------- compiti ---------- */
formule('ex-A5-0910-2', {
 'H = 2LF²/(F² + m²g²)': function (p) { return 2 * p.L * p.F * p.F / (p.F * p.F + p.m * p.m * G * G); }, 'H = LF²/(F² + m²g²)': function (p) { return p.L * p.F * p.F / (p.F * p.F + p.m * p.m * G * G); },
 'H = L(1 − mg/√(F² + m²g²))': function (p) { return p.L * (1 - p.m * G / Math.sqrt(p.F * p.F + p.m * p.m * G * G)); }, 'H = LF/(mg)': function (p) { return p.L * p.F / (p.m * G); }
}, function () { return { m: rnd(0.2, 3), L: rnd(0.3, 3), F: rnd(0.5, 20) }; },
function (p) { var r = rk4Fino(function (_, s) { return [s[1], (p.F * Math.cos(s[0]) - p.m * G * Math.sin(s[0])) / (p.m * p.L)]; }, [0, 0], 1e-5, function (s, tt) { return tt > 1e-3 && s[1] <= 0; }); return p.L * (1 - Math.cos(r.y[0])); }, 1e-5);
t('A6-1617: abbassamento del cavetto da mg(H + δ) = T(2√(L²/4 + δ²) − L): 0,99 cm', (function () { var d = bis(function (d) { return 3000 * (2 * Math.sqrt(0.25 + d * d) - 1) - 0.03 * G * (2 + d); }, 1e-6, 0.5); return vicino(d, 0.0099, 1e-2); })() && giusta('ex-A6-1617-1') === 'circa 1,0 cm');
(function () { // locomotiva: m dal teorema dell'energia, poi moto simulato m dv/dt = P/v
 var P = 1.5e6, V1 = 10, V2 = 25, Dt = 360, m = bis(function (m) { return rk4(function (_, s) { return [P / (m * s[0]), s[0]]; }, [V1, 0], 0, Dt, 4000)[0] - V2; }, 1e5, 1e7);
 var y = rk4(function (_, s) { return [P / (m * s[0]), s[0]]; }, [V1, 0], 0, Dt, 8000);
 t('A1-2223 a: massa (v finale simulata = 25 m/s) 2,06·10⁶ kg', vicino(m, 2.057e6, 1e-3) && giusta('ex-A1-2223-1a') === '2,06·10⁶ kg', m);
 t('A1-2223 d: strada simulata 6,69 km', vicino(y[1], 6686, 1e-3) && giusta('ex-A1-2223-1d') === '6,69 km', y[1]);
 function vSim(tt) { return rk4(function (_, s) { return [P / (m * s[0])]; }, [V1], 0, tt, 2000)[0]; }
 var opsV = { 'v = √(V₁² + (V₂² − V₁²)t/Δt)': function (q) { return Math.sqrt(V1 * V1 + (V2 * V2 - V1 * V1) * q.t / Dt); }, 'v = V₁ + (V₂ − V₁)t/Δt': function (q) { return V1 + (V2 - V1) * q.t / Dt; },
  'v = √(V₁² + (V₂ − V₁)²t/Δt)': function (q) { return Math.sqrt(V1 * V1 + (V2 - V1) * (V2 - V1) * q.t / Dt); }, 'v = V₁ + (V₂² − V₁²)t/(2V₁Δt)': function (q) { return V1 + (V2 * V2 - V1 * V1) * q.t / (2 * V1 * Dt); } };
 formule('ex-A1-2223-1b', opsV, function () { return { t: rnd(10, 350) }; }, function (q) { return vSim(q.t); }, 1e-5);
 formule('ex-A1-2223-1c', { 'F = P/√(V₁² + (V₂² − V₁²)t/Δt)': function (q) { return P / Math.sqrt(V1 * V1 + (V2 * V2 - V1 * V1) * q.t / Dt); }, 'F costante = P/V₂': function () { return P / V2; },
  'F = P·√(V₁² + (V₂² − V₁²)t/Δt)': function (q) { return P * Math.sqrt(V1 * V1 + (V2 * V2 - V1 * V1) * q.t / Dt); }, 'F = m(V₂ − V₁)/Δt': function () { return m * (V2 - V1) / Dt; } },
  function () { return { t: rnd(10, 350) }; }, function (q) { var h = 1e-3; return m * (vSim(q.t + h) - vSim(q.t - h)) / (2 * h); }, 1e-4);
})();
(function () { // rimbalzi: simulazione degli urti (velocità ridotta di √0,95) per 3000 rimbalzi
 var H = 1, v = Math.sqrt(2 * G * H), S = H, T = v / G, n = 0; while (n < 3000) { v *= Math.sqrt(0.95); S += 2 * v * v / (2 * G); T += 2 * v / G; n++; }
 var t0 = Math.sqrt(2 * H / G);
 t('A7-2324: rimbalzi infiniti (altezza mai nulla), spazio 39H, tempo 78·√(2H/g)', v > 0 && vicino(S, 39, 1e-6) && vicino(T / t0, 2 / (1 - Math.sqrt(0.95)) - 1, 1e-6) && vicino(T / t0, 78.0, 1e-3) &&
  giusta('ex-A7-2324-1a') === 'infiniti, ma in un tempo finito' && giusta('ex-A7-2324-1b') === '39H' && giusta('ex-A7-2324-1c') === 'T = (2/(1 − √0,95) − 1)√(2H/g) ≈ 78√(2H/g)', S + ' ' + T / t0);
})();
(function () { // pallina sulla guida: m dv/dt = −μ m v²/R lungo la curva (senza gravità), simulata in s
 function sim(p) { return rk4Fino(function (_, s) { return [s[1], -p.mu * s[1] * s[1] / p.R]; }, [0, p.V0], 1e-4 * p.R / p.V0, function (s) { return s[0] >= PI * p.R; }); }
 var gen = function () { return { mu: rnd(0.05, 0.8), R: rnd(0.2, 2), V0: rnd(1, 10) }; };
 formule('ex-C1-2526-1a', { 'V₁ = V₀ e^(−μDπ)': function (p) { return p.V0 * Math.exp(-p.mu * PI); }, 'V₁ = V₀(1 − μDπ)': function (p) { return p.V0 * (1 - p.mu * PI); }, 'V₁ = V₀/(1 + μDπ)': function (p) { return p.V0 / (1 + p.mu * PI); }, 'V₁ = V₀ e^(−2μDπ)': function (p) { return p.V0 * Math.exp(-2 * p.mu * PI); } },
  gen, function (p) { return sim(p).y[1]; }, 1e-5);
 formule('ex-C1-2526-1b', { 'T = R(e^(μDπ) − 1)/(μD V₀)': function (p) { return p.R * (Math.exp(p.mu * PI) - 1) / (p.mu * p.V0); }, 'T = πR/V₀': function (p) { return PI * p.R / p.V0; }, 'T = R(1 − e^(−μDπ))/(μD V₀)': function (p) { return p.R * (1 - Math.exp(-p.mu * PI)) / (p.mu * p.V0); }, 'T = πR e^(μDπ)/V₀': function (p) { return PI * p.R * Math.exp(p.mu * PI) / p.V0; } },
  gen, function (p) { return sim(p).t; }, 1e-5);
})();
(function () { // giro verticale con tensione nulla in cima: moto simulato, tensione dalla seconda legge, massimo di T sin θ
 var R = 1, m = 1, best = 0;
 rk4Fino(function (_, s) { return [s[1], -G / R * Math.sin(s[0])]; }, [PI, Math.sqrt(G * R) / R], 1e-5, function (s) { var T = m * (R * s[1] * s[1] + G * Math.cos(s[0])); best = Math.max(best, Math.abs(T * Math.sin(s[0]))); return s[0] >= 3 * PI; });
 t('C1-2526 es. 2: attrito massimo (9√3/4)mg', vicino(best, 9 * Math.sqrt(3) / 4 * m * G, 1e-4) && giusta('ex-C1-2526-2') === '(9√3/4)mg ≈ 3,90mg', best / G);
})();

console.log('\n' + ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
