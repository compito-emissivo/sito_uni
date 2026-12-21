/* Test dei laboratori del Blocco 2 di Fisica (materie/fisica/b2/atlante.js).
 * Proiettili: tempo di volo, gittata e quota massima ricontrollati integrando qui il moto (Runge–Kutta scritto qui); parabola
 * di sicurezza e angolo ottimale da una quota con ricerche numeriche sugli angoli. Moti curvilinei: v e a del laboratorio
 * confrontate con derivate numeriche di r(t); aₜ con la derivata numerica della rapidità; ρ con il cerchio per tre punti vicini.
 * Fiume: tempi e derive con la composizione delle velocità scritta qui, minimo tragitto con una ricerca numerica sull'angolo.
 * Ogni domanda generata deve avere la risposta giusta tra le opzioni e uguale al calcolo indipendente. */
global.FisNum = require('../materie/fisica/core/num.js');
global.FisUI = require('../materie/fisica/core/ui.js');
var A = require('../materie/fisica/b2/atlante.js'), C = A._core, N = global.FisNum;
var ok = 0, ko = 0, G = 9.81, PI = Math.PI, RAD = PI / 180;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function argmax(f, a, c, n) { n = n || 20000; var best = a, fb = f(a); for (var i = 1; i <= n; i++) { var x = a + (c - a) * i / n, fx = f(x); if (fx > fb) { fb = fx; best = x; } } var h = (c - a) / n, lo = Math.max(a, best - h), hi = Math.min(c, best + h); for (var k = 0; k < 100; k++) { var m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (f(m1) > f(m2)) hi = m2; else lo = m1; } return (lo + hi) / 2; }
// volo simulato fino al suolo
function vola(v0, th, h0) { var s = [0, h0, v0 * Math.cos(th * RAD), v0 * Math.sin(th * RAD)], dt = 2e-4, tt = 0, ym = h0; for (;;) { var n = rk4(function (_, y) { return [y[2], y[3], 0, -G]; }, s, 0, dt, 1); ym = Math.max(ym, n[1]); if (n[1] < 0 && n[3] < 0) { var fr = s[1] / (s[1] - n[1]); return { T: tt + fr * dt, R: s[0] + fr * (n[0] - s[0]), hmax: ym }; } s = n; tt += dt; } }
function controllaDomande(nome, tipi, gen, vero, n) {
 var buone = true, info = '';
 tipi.forEach(function (tp) { for (var i = 0; i < (n || 150); i++) { var e = gen(tp); var v = vero(e); var giusta = N.fmt(e.atteso, 3) + ' ' + e.opz[e.ok].split(' ').slice(1).join(' ');
  if (!(e.opz.length === 4 && e.opz[e.ok] === giusta.trim() && vicino(e.atteso, v, 1e-4) && e.opz.every(function (o, j) { return e.opz.indexOf(o) === j; }) && e.tool === tp)) { buone = false; info = tp + ': ' + e.testo + ' | ' + e.opz.join(' / ') + ' | atteso ' + e.atteso + ' vero ' + v; } } });
 t(nome, buone, info || undefined);
}

/* ---------- proiettili ---------- */
[[20, 30, 0], [20, 60, 0], [15, 45, 10], [25, 10, 30], [8, 80, 2]].forEach(function (c) {
 var L = C.lancio(c[0], c[1], c[2]), S = vola(c[0], c[1], c[2]);
 t('lancio v₀ = ' + c[0] + ', θ = ' + c[1] + '°, h₀ = ' + c[2] + ': T, R, h max = simulazione', vicino(L.T, S.T, 1e-4) && vicino(L.R, S.R, 1e-4) && vicino(L.hmax, S.hmax, 1e-5), [L.T, S.T, L.R, S.R].join(' '));
});
t('esempio degli appunti: 20 m/s a 30° ⇒ 1,02 s, 5,10 m, 2,04 s, 35,3 m', (function () { var L = C.lancio(20, 30, 0); return N.fmt(L.ts) === '1,02' && N.fmt(L.hmax) === '5,1' && N.fmt(L.T) === '2,04' && N.fmt(L.R) === '35,3'; })(), N.fmt(C.lancio(20, 30, 0).hmax));
t('angolo della gittata massima da una quota = massimo numerico', [[10, 0], [10, 10], [20, 30], [5, 40]].every(function (c) { var th = argmax(function (a) { return C.lancio(c[0], a, c[1]).R; }, 0.1, 89.9); return vicino(th, C.angoloOttimo(c[0], c[1]), 1e-5) && vicino(C.lancio(c[0], th, c[1]).R, C.gittataMax(c[0], c[1]), 1e-8); }));
t('parabola di sicurezza = quota massima raggiungibile a ogni distanza', [[15, 0], [20, 10]].every(function (c) { var inv = C.inviluppo(c[0], c[1]); return [3, 10, 20].every(function (X) { var best = -1e9; for (var i = 1; i < 20000; i++) { var th = i / 20000 * 90, vx = c[0] * Math.cos(th * RAD); var tt = X / vx, y = c[1] + c[0] * Math.sin(th * RAD) * tt - G * tt * tt / 2; if (y > best) best = y; } return vicino(best, inv(X), 1e-5); }); }));
t('angoli per un bersaglio: le due traiettorie ci passano; fuori dalla parabola nessuna', (function () {
 var a = C.angoliPer(20, 30, 5); if (a.length !== 2) return false;
 var passa = a.every(function (th) { var vx = 20 * Math.cos(th * RAD), tt = 30 / vx; return Math.abs(20 * Math.sin(th * RAD) * tt - G * tt * tt / 2 - 5) < 1e-9; });
 return passa && C.angoliPer(20, 30, C.inviluppo(20, 0)(30) + 0.01).length === 0 && C.angoliPer(20, 30, C.inviluppo(20, 0)(30) - 0.01).length === 2; })());
controllaDomande('domande sui proiettili: risposta tra le opzioni = calcolo indipendente', ['pgitt', 'phmax', 'pmira'], C.genProiettile, function (e) {
 if (e.tipo === 'pmira') { // angolo più basso che passa per il bersaglio: ricerca su griglia + bisezione
  var X = e.bersaglio[0], Y = e.bersaglio[1], v0 = e.par.v0, f = function (th) { var vx = v0 * Math.cos(th * RAD), tt = X / vx; return v0 * Math.sin(th * RAD) * tt - G * tt * tt / 2 - Y; };
  for (var i = 1; i < 90000; i++) { var a = i / 1000, b = (i + 1) / 1000; if (f(a) * f(b) <= 0) { for (var k = 0; k < 80; k++) { var m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; } } return NaN; }
 var S = vola(e.par.v0, e.par.th, e.par.h0); return e.tipo === 'pgitt' ? S.R : S.hmax;
}, 60);

/* ---------- moti curvilinei ---------- */
Object.keys(C.PRESET_M).forEach(function (k) {
 var M = C.moto(k, C.PRESET_M[k]), okk = true, h = 1e-4;
 for (var i = 1; i < 10; i++) {
  var tt = M.T * i / 10.3, r0 = M.r(tt - h), r1 = M.r(tt), r2 = M.r(tt + h), v = M.v(tt), a = M.a(tt);
  var vn = [(r2[0] - r0[0]) / (2 * h), (r2[1] - r0[1]) / (2 * h)], an = [(r2[0] - 2 * r1[0] + r0[0]) / (h * h), (r2[1] - 2 * r1[1] + r0[1]) / (h * h)];
  if (!vicino(vn[0], v[0], 1e-6) || !vicino(vn[1], v[1], 1e-6) || Math.abs(an[0] - a[0]) > 1e-3 * Math.max(1, Math.hypot(a[0], a[1])) || Math.abs(an[1] - a[1]) > 1e-3 * Math.max(1, Math.hypot(a[0], a[1]))) okk = false;
  // aₜ = d|v|/dt numerica; ρ dal cerchio per tre punti
  var I = C.intrinseche(M, tt), sp = function (x) { var w = M.v(x); return Math.hypot(w[0], w[1]); }, atn = (sp(tt + h) - sp(tt - h)) / (2 * h);
  if (!vicino(I.at, atn, 1e-5)) okk = false;
  var q = 2e-3 * M.T, P1 = M.r(tt - q), P2 = M.r(tt), P3 = M.r(tt + q), aa = Math.hypot(P2[0] - P3[0], P2[1] - P3[1]), bb = Math.hypot(P1[0] - P3[0], P1[1] - P3[1]), cc = Math.hypot(P1[0] - P2[0], P1[1] - P2[1]);
  var area = Math.abs((P2[0] - P1[0]) * (P3[1] - P1[1]) - (P3[0] - P1[0]) * (P2[1] - P1[1])) / 2, rc = aa * bb * cc / (4 * area);
  if (isFinite(I.rho) && I.rho < 1e3 && !vicino(I.rho, rc, 1e-3)) { okk = false; }
  if (!vicino(I.at * I.at + I.an * I.an, I.a * I.a, 1e-9)) okk = false;
 }
 t('moto ' + k + ': v, a = derivate di r; aₜ = d|v|/dt; ρ = cerchio per tre punti', okk);
});
t('circolare uniforme: aₜ = 0, ρ = R; cicloide: ρ = 4R sin(ωt/2) a metà giro', (function () { var M = C.moto('circ', { R: 2, w0: 1.5, al: 0 }), I = C.intrinseche(M, 0.7), Cy = C.moto('cicloide', { R: 0.35, V: 2 }), om = 2 / 0.35, Ic = C.intrinseche(Cy, PI / om); return Math.abs(I.at) < 1e-12 && vicino(I.rho, 2, 1e-12) && vicino(Ic.rho, 4 * 0.35, 1e-9); })());
controllaDomande('domande su aₜ, aₙ, ρ: risposta tra le opzioni = calcolo indipendente', ['cint', 'crho', 'cat'], C.genCurvo, function (e) {
 var M = C.moto(e.moto, e.par), h = 1e-4, tt = e.t, r0 = M.r(tt - h), r1 = M.r(tt), r2 = M.r(tt + h);
 var v = [(r2[0] - r0[0]) / (2 * h), (r2[1] - r0[1]) / (2 * h)], a = [(r2[0] - 2 * r1[0] + r0[0]) / (h * h), (r2[1] - 2 * r1[1] + r0[1]) / (h * h)];
 if (e.moto === 'proiettile') a = [0, -G]; // derivata seconda numerica troppo rumorosa per 1e-4 relativo: per il proiettile a è nota
 var s = Math.hypot(v[0], v[1]);
 if (e.tipo === 'cint') { var w = e.par.w0 + e.par.al * tt; return Math.hypot(e.par.R * w * w, e.par.R * e.par.al); }
 if (e.tipo === 'crho') return Math.pow(s, 3) / Math.abs(v[0] * a[1] - v[1] * a[0]);
 return (v[0] * a[0] + v[1] * a[1]) / s;
});

/* ---------- fiume ---------- */
function terra(L, vc, k, phi) { var gx = vc + k * vc * Math.cos(phi * RAD), gy = k * vc * Math.sin(phi * RAD), T = L / gy; return { T: T, d: gx * T, s: Math.hypot(L, gx * T) }; }
t('attraversamento = composizione delle velocità scritta qui', [[100, 2, 1.5, 90], [300, 5, 0.6, 126.87], [80, 1, 3, 110]].every(function (c) { var a = C.attraversa(c[0], c[1], c[2], c[3]), b = terra(c[0], c[1], c[2], c[3]); return vicino(a.T, b.T, 1e-12) && vicino(a.drift, b.d, 1e-12) && vicino(a.s, b.s, 1e-12); }));
t('minimo tragitto = minimo numerico dello spazio (k > 1 e k < 1)', [0.3, 0.6, 0.95, 1.2, 2, 3.5].every(function (k) { var ph = argmax(function (p) { return -terra(100, 2, k, p).s; }, 0.5, 179.5); return vicino(ph, C.minimoTragitto(k), 1e-5); }));
t('compito 30/01/2024: k = 0,6 ⇒ 126,9°, 500 m, 125 s', (function () { var ph = C.minimoTragitto(0.6), a = C.attraversa(300, 5, 0.6, ph); return vicino(ph, 126.87, 1e-4) && vicino(a.s, 500, 1e-9) && vicino(a.T, 125, 1e-9); })());
controllaDomande('domande sul fiume: risposta tra le opzioni = calcolo indipendente', ['fderiva', 'fangolo', 'ftempo'], C.genFiume, function (e) {
 var p = e.par;
 if (e.tipo === 'fderiva') return terra(p.L, p.vc, p.k, 90).d;
 var ph = argmax(function (x) { return -terra(p.L, p.vc, p.k, x).s; }, 0.5, 179.5);
 return e.tipo === 'fangolo' ? ph : terra(p.L, p.vc, p.k, ph).T;
});
t('scala uguale sui due assi (piano)', (function () { var cv = { clientWidth: 600, clientHeight: 300 }, P = C.piano(cv, 0, 10, 0, 10); return vicino((P.xmax - P.xmin) / (600 - 56), (P.ymax - P.ymin) / (300 - 38), 1e-12) && P.xmin <= 0 && P.xmax >= 10 && P.ymin <= 0 && P.ymax >= 10; })());

/* ---------- registrazione ---------- */
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/fisica/materia.js'); require('../materie/fisica/b1/dati.js'); require('../materie/fisica/b2/dati.js');
var b = SITO.byMateria.fisica.blocchi.filter(function (x) { return x.id === 'b2'; })[0], unita = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = 1; }); });
t('strumenti: unità esistenti nel blocco', C.TOOLS.every(function (x) { return x.units.every(function (u) { return unita[u]; }); }));
t('strumenti: ogni tool delle domande è registrato', ['pgitt', 'phmax', 'pmira', 'cint', 'crho', 'cat', 'fderiva', 'fangolo', 'ftempo'].every(function (id) { return C.TOOLS.some(function (x) { return x.id === id; }); }));
t('AtlasFisB2 dichiarato nel blocco', b.atlante.indexOf('AtlasFisB2') >= 0 && typeof A.mount === 'function');

console.log(ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
