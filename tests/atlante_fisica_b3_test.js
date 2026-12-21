/* Test dei laboratori del Blocco 3 di Fisica (materie/fisica/b3/atlante.js).
 * Carrucole: le soluzioni del sistema lineare del laboratorio sono ricontrollate con formule chiuse note (Atwood, tavolo,
 * piano inclinato, scheda es. 9) e simulando il moto con le forze calcolate (le funi restano della stessa lunghezza).
 * Forze frenanti: leggi orarie in forma chiusa confrontate con l'integrazione Runge–Kutta scritta qui. Treno: forze sui giunti
 * ricalcolate scrivendo l'equazione di Newton di ogni vagone. Ogni domanda generata deve avere la risposta giusta tra le opzioni
 * e uguale al calcolo indipendente. */
global.FisNum = require('../materie/fisica/core/num.js');
global.FisUI = require('../materie/fisica/core/ui.js');
var A = require('../materie/fisica/b3/atlante.js'), C = A._core, N = global.FisNum;
var ok = 0, ko = 0, G = 9.81, RAD = Math.PI / 180;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function controllaDomande(nome, tipi, gen, vero, n) {
 var buone = true, info = '';
 tipi.forEach(function (tp) { for (var i = 0; i < (n || 200); i++) { var e = gen(tp), v = vero(e), giusta = (N.fmt(e.atteso, 3) + ' ' + e.opz[e.ok].split(' ').slice(1).join(' ')).trim();
  if (!(e.opz.length === 4 && e.opz[e.ok] === giusta && vicino(e.atteso, v, 1e-6) && e.opz.every(function (o, j) { return e.opz.indexOf(o) === j; }) && e.tool === tp)) { buone = false; info = tp + ': ' + e.testo + ' | ' + e.opz.join(' / ') + ' | atteso ' + e.atteso + ' vero ' + v; } } });
 t(nome, buone, info || undefined);
}

/* ---------- carrucole ---------- */
function chiuse(id, p) { // formule chiuse scritte qui
 if (id === 'atwood') { var a = G * (p.m1 - p.m2) / (p.m1 + p.m2); return { acc: { m1: a, m2: a }, ten: { T: 2 * p.m1 * p.m2 * G / (p.m1 + p.m2) } }; }
 if (id === 'tavolo') { var b = G * p.m2 / (p.m1 + p.m2); return { acc: { m1: b, m2: b }, ten: { T: p.m1 * b } }; }
 if (id === 'inclinato') { var s = Math.sin(p.th * RAD), c = G * (p.m2 - p.m1 * s) / (p.m1 + p.m2); return { acc: { m1: c, m2: c }, ten: { T: p.m2 * (G - c) } }; }
 var D = 4 * p.m1 * p.m2 + p.m3 * (p.m1 + p.m2), a1 = G * (4 * p.m1 * p.m2 + p.m3 * (p.m1 - p.m2)) / D, a2 = G * (4 * p.m1 * p.m2 + p.m3 * (p.m2 - p.m1)) / D, T = p.m1 * (G - a1);
 return { acc: { m1: a1, m2: a2, m3: (a1 + a2) / 2 }, ten: { T: T, T3: 2 * T } };
}
var semi = 99; function rnd(a, c) { semi = (semi * 1103515245 + 12345) % 2147483648; return a + (c - a) * semi / 2147483648; }
Object.keys(C.SISTEMI).forEach(function (id) {
 var okk = true;
 for (var i = 0; i < 30; i++) {
  var p = { m1: rnd(0.2, 9), m2: rnd(0.2, 9), m3: rnd(0.2, 9), th: rnd(5, 80) }, R = C.SISTEMI[id].risolvi(p), X = chiuse(id, p);
  Object.keys(X.acc).forEach(function (k) { if (!vicino(R.acc[k], X.acc[k], 1e-9)) okk = false; });
  Object.keys(X.ten).forEach(function (k) { if (!vicino(R.ten[k], X.ten[k], 1e-9)) okk = false; });
 }
 t('sistema ' + id + ': soluzione = formule chiuse (30 casi)', okk);
});
t('scheda es. 9 simulata: con le tensioni del laboratorio le funi non cambiano lunghezza', (function () {
 var p = { m1: 2, m2: 0.7, m3: 3.1 }, R = C.SISTEMI.mobile.risolvi(p), T = R.ten.T, T3 = R.ten.T3;
 var y = rk4(function (_, z) { return [z[3], z[4], z[5], G - T / p.m1, G - T / p.m2, T3 / p.m3]; }, [0, 0, 0, 0, 0, 0], 0, 1.5, 300);
 return Math.abs(y[0] + y[1] - 2 * y[2]) < 1e-9 && vicino(T3, 2 * T, 1e-12);
})());
controllaDomande('domande sulle carrucole: risposta tra le opzioni = formule chiuse', ['cacc', 'cten'], C.genCarrucole, function (e) { var X = chiuse(e.sistema, e.par); return e.tipo === 'cacc' ? X.acc[e.corpo] : X.ten[e.fune]; });

/* ---------- forze frenanti ---------- */
var casi = [['lineare', { m: 800, c: 120, F: 3000, v0: 0 }], ['lineare', { m: 800, c: 120, F: 0, v0: 20 }], ['lineare', { m: 300, c: 50, F: 2000, v0: 60 }],
 ['quadratica', { m: 1000, c: 0.8, F: 3000, v0: 0 }], ['quadratica', { m: 1000, c: 0.8, F: 3000, v0: 90 }], ['quadratica', { m: 500, c: 0.4, F: 0, v0: 30 }], ['quadratica', { m: 500, c: 0.5, F: 2000, v0: 40 }]];
casi.forEach(function (cz) {
 var L = C.frenata(cz[0], cz[1]), p = cz[1], tt = L.T * 0.7;
 var y = rk4(function (_, z) { return [z[1], (p.F - (cz[0] === 'lineare' ? p.c * z[1] : p.c * z[1] * Math.abs(z[1]))) / p.m]; }, [0, p.v0], 0, tt, 20000);
 t('frenata ' + cz[0] + ' F = ' + p.F + ', v₀ = ' + p.v0 + ': x e v = integrazione', vicino(L.x(tt), y[0], 1e-7) && vicino(L.v(tt), y[1], 1e-7), L.x(tt) + ' vs ' + y[0]);
});
t('scheda es. 5: velocità U/2 dopo (ln 3/2)MU/F', (function () { var p = { m: 1200, c: 0.9, F: 4000, v0: 0 }, L = C.frenata('quadratica', p), Uv = Math.sqrt(p.F / p.c); return vicino(L.v(Math.log(3) / 2 * p.m * Uv / p.F), Uv / 2, 1e-12); })());
controllaDomande('domande sulle forze frenanti: risposta = integrazione numerica', ['flim', 'fmeta', 'fspazio'], C.genFrenata, function (e) {
 var p = e.par, lin = e.legge === 'lineare', f = function (_, z) { return [z[1], (p.F - (lin ? p.c * z[1] : p.c * z[1] * Math.abs(z[1]))) / p.m]; };
 if (e.tipo === 'flim') { // velocità dopo molti tempi caratteristici
  var tau = lin ? p.m / p.c : p.m / Math.sqrt(p.F * p.c); return rk4(f, [0, 0], 0, 40 * tau, 40000)[1]; }
 // tempo e spazio a metà velocità (bisezione sul tempo), oppure spazio totale nel caso lineare
 var lo = 0, hi = 1; while (rk4(f, [0, p.v0], 0, hi, 400)[1] > p.v0 / 2) hi *= 2;
 for (var k = 0; k < 60; k++) { var mm = (lo + hi) / 2; if (rk4(f, [0, p.v0], 0, mm, 800)[1] > p.v0 / 2) lo = mm; else hi = mm; }
 if (e.tipo === 'fmeta') return (lo + hi) / 2;
 if (lin) return rk4(f, [0, p.v0], 0, 60 * p.m / p.c, 60000)[0];
 return rk4(f, [0, p.v0], 0, (lo + hi) / 2, 8000)[0];
}, 60);

/* ---------- treno ---------- */
function giuntiQui(p) { // Newton per ogni corpo: corpo 0 (testa): m a = F_t − T₁; corpo i: m a = T_i − T_{i+1}; coda: m a = T_last + F_c
 var masse = [p.ML].concat(Array(p.n).fill(p.mv)).concat([p.ML]), M = masse.reduce(function (s, x) { return s + x; }, 0), Ft = p.q * M * p.a, T = [], Tk = Ft - masse[0] * p.a;
 T.push(Tk); for (var i = 1; i < masse.length - 1; i++) { Tk = Tk - masse[i] * p.a; T.push(Tk); }
 return T;
}
t('treno: giunti del laboratorio = Newton corpo per corpo (e coda in equilibrio)', [{ n: 10, mv: 46000, ML: 70000, a: 0.5, q: 0.5 }, { n: 3, mv: 20000, ML: 90000, a: 0.3, q: 1 }, { n: 7, mv: 50000, ML: 60000, a: 0.8, q: 0.25 }].every(function (p) {
 var R = C.giunti(p), Q = giuntiQui(p), masse = [p.ML].concat(Array(p.n).fill(p.mv)).concat([p.ML]);
 var coda = R.T[R.T.length - 1] + R.Fc; // forza sulla locomotiva di coda: −(compressione) … m a = T_last + F_c
 return R.T.every(function (x, i) { return vicino(x, Q[i], 1e-9); }) && vicino(coda, masse[masse.length - 1] * p.a, 1e-9); }));
t('Frecciarossa (scheda es. 3): 115, 92 … −115 kN qualunque sia la massa delle locomotive', [50000, 120000].every(function (ML) { var T = C.giunti({ n: 10, mv: 46000, ML: ML, a: 0.5, q: 0.5 }).T; return [115, 92, 69, 46, 23, 0, -23, -46, -69, -92, -115].every(function (x, i) { return Math.abs(T[i] / 1000 - x) < 1e-9; }); }));
controllaDomande('domande sul treno: risposta = Newton corpo per corpo', ['tgiunto'], C.genTreno, function (e) { var p = e.par; return giuntiQui({ n: p.n, mv: p.mv * 1000, ML: p.ML * 1000, a: p.a, q: p.q })[e.k - 1] / 1000; });

/* ---------- registrazione ---------- */
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/fisica/materia.js'); require('../materie/fisica/b3/dati.js');
var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b3'; })[0], unita = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = 1; }); });
t('strumenti: unità esistenti nel blocco', C.TOOLS.every(function (x) { return x.units.every(function (u) { return unita[u]; }); }));
t('strumenti: ogni tool delle domande è registrato', ['cacc', 'cten', 'flim', 'fmeta', 'fspazio', 'tgiunto'].every(function (id) { return C.TOOLS.some(function (x) { return x.id === id; }); }));
t('AtlasFisB3 dichiarato nel blocco', b.atlante.indexOf('AtlasFisB3') >= 0 && typeof A.mount === 'function');

console.log(ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
