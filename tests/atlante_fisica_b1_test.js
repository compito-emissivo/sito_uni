/* Test dei laboratori del Blocco 1 di Fisica (materie/fisica/b1/atlante.js) e degli strumenti comuni (core/num.js, core/ui.js).
 * Le leggi orarie del laboratorio sono ricontrollate integrando qui a(t) (Runge–Kutta scritto qui) dalle stesse condizioni
 * iniziali; la distanza percorsa con l'integrale di |v| (Simpson scritto qui); le domande generate devono avere la risposta
 * giusta tra le opzioni e uguale al calcolo indipendente. */
global.FisNum = require('../materie/fisica/core/num.js');
global.FisUI = require('../materie/fisica/core/ui.js');
var A = require('../materie/fisica/b1/atlante.js'), C = A._core, N = global.FisNum, U = global.FisUI;
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
function vicino(x, y, r) { return Math.abs(x - y) <= (r || 1e-6) * Math.max(1, Math.abs(y)); }
function rk4(f, y, t0, t1, n) { var h = (t1 - t0) / n, tt = t0; for (var i = 0; i < n; i++) { var k1 = f(tt, y), k2 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k1[j]; })), k3 = f(tt + h / 2, y.map(function (v, j) { return v + h / 2 * k2[j]; })), k4 = f(tt + h, y.map(function (v, j) { return v + h * k3[j]; })); y = y.map(function (v, j) { return v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); tt += h; } return y; }
function simpson(f, a, c, n) { n = n || 6000; var h = (c - a) / n, s = f(a) + f(c); for (var i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; }

/* ---------- strumenti comuni ---------- */
t('numero: virgola, punto, potenze, frazioni', N.numero('12,5') === 12.5 && N.numero('1.2e3') === 1200 && N.numero('1,2·10^3') === 1200 && N.numero('−3') === -3 && N.numero('3/4') === 0.75 && N.numero('abc') === null && N.numero('2,5×10^-2') === 0.025);
t('fmt: 3 cifre all\'italiana', N.fmt(12.345) === '12,3' && N.fmt(-0.7249) === '−0,725' && N.fmt(1500) === '1500' && N.fmt(0.000123) === '1,23·10⁻⁴' && N.fmt(2) === '2');
t('vicino: tolleranza dell\'1 %', N.vicino(100.9, 100) && !N.vicino(101.2, 100) && N.vicino(0, 0));
t('rk4 di core/num su x\'\' = −x', vicino(N.rk4(function (tt, y) { return [y[1], -y[0]]; }, [1, 0], 0, Math.PI, 2000).y[2000][0], -1, 1e-9));
t('zero e simpson di core/num', vicino(N.zero(function (x) { return x * x - 2; }, 0, 2), Math.SQRT2, 1e-12) && vicino(N.simpson(Math.sin, 0, Math.PI), 2, 1e-9));
t('opzioniNum: la giusta è tra le opzioni e le altre distano più del 4 %', (function () { for (var i = 0; i < 200; i++) { var o = U.opzioniNum(10, [10.1, 12, 7, 20, 30], 'm'); if (o.opz[o.ok] !== '10 m' || o.opz.length !== 4 || o.opz.indexOf('10,1 m') >= 0) return false; } return true; })());

/* ---------- leggi orarie: confronto con l'integrazione di a(t) ---------- */
Object.keys(C.PRESET).forEach(function (k) {
 var L = C.legge(k, C.PRESET[k]), T = L.T;
 var y = rk4(function (tt, y) { return [y[1], L.a(tt)]; }, [L.x(0), L.v(0)], 0, T, k === 'tratti' ? 200000 : 20000);
 var vmax = 0; for (var i = 0; i <= 100; i++) vmax = Math.max(vmax, Math.abs(L.v(i / 100 * T)));
 t('legge ' + k + ': x(T) e v(T) dall\'integrazione di a(t)', vicino(y[0], L.x(T), 1e-5) && Math.abs(y[1] - L.v(T)) < 1e-4 * Math.max(1, vmax), y[0] + ' vs ' + L.x(T) + ', ' + y[1] + ' vs ' + L.v(T));
 var z = L.zeriV(0, T * 1.0001);
 t('legge ' + k + ': zeri di v giusti', z.every(function (s) { return Math.abs(L.v(s)) < 1e-9; }) && (function () { var n = 0; for (var i = 0; i < 2000; i++) { var a = L.v((i + 0.37) / 2000 * T), b = L.v((i + 1.37) / 2000 * T); if (a * b < 0) n++; } return n === z.length; })());
 var t1 = T * 0.13, t2 = T * 0.91, s = simpson(function (tt) { return Math.abs(L.v(tt)); }, t1, t2, 40000);
 t('legge ' + k + ': distanza = integrale di |v|', vicino(C.distanza(L, t1, t2), s, 1e-4), C.distanza(L, t1, t2) + ' vs ' + s);
});
t('legge tratti: preset = scheda es. 4 (25 s, media 40 m/s)', (function () { var L = C.legge('tratti', C.PRESET.tratti); return L.T === 25 && vicino(L.x(25) / 25, 40); })());
t('legge lineare: preset = scheda es. 9 in m (x(6) = 0,24 m)', vicino(C.legge('lineare', C.PRESET.lineare).x(6), 0.24));

/* ---------- domande generate ---------- */
var giro = 0, buone = true, info = '';
Object.keys(C.PRESET).forEach(function (k) {
 for (var i = 0; i < 60; i++) {
  var L = C.legge(k, C.PRESET[k]);
  ['mdx', 'mdist', 'mvzero'].forEach(function (tp) {
   var e = C.genMoto(tp, L); if (!e) return; giro++;
   var atteso = tp === 'mdx' ? simpson(L.v, e.t1, e.t2, 4000) : tp === 'mdist' ? simpson(function (tt) { return Math.abs(L.v(tt)); }, e.t1, e.t2, 40000) : N.zero(L.v, 1e-9, L.T * 1.0001);
   var ok1 = e.opz.length >= 3 && e.ok >= 0 && e.opz[e.ok] === N.fmt(e.atteso, 3) + ' ' + (tp === 'mvzero' ? 's' : 'm') && vicino(e.atteso, atteso, 2e-4) && e.t1 !== undefined === (tp !== 'mvzero');
   if (tp !== 'mvzero') ok1 = ok1 && e.t1 >= 0 && e.t2 <= L.T + 1e-9 && e.t2 > e.t1;
   if (!ok1 && buone) { buone = false; info = k + ' ' + tp + ' ' + e.testo + ' ' + e.opz.join('/') + ' atteso ' + atteso; }
  });
 }
});
t('domande sul moto: risposta giusta = calcolo indipendente (' + giro + ' domande)', buone, info);
(function () { var b2 = true; for (var i = 0; i < 300; i++) { var e = C.genVettori('vang'), d = Math.atan2(e.A[1], e.A[0]) * 180 / Math.PI; if (d < 0) d += 360; if (!(vicino(e.atteso, d, 1e-12) && e.opz[e.ok] === N.fmt(e.atteso, 3) + ' °' && e.opz.length >= 3)) b2 = false; } t('vettori: angolo con atan2 (300 domande)', b2); })();
(function () { var b2 = true; for (var i = 0; i < 300; i++) { var e = C.genVettori('vsom'), s = Math.hypot(e.A[0] + e.B[0], e.A[1] + e.B[1]); if (!(vicino(e.atteso, s, 1e-12) && e.opz[e.ok] === N.fmt(e.atteso, 3) && e.opz.length >= 2)) b2 = false; } t('vettori: modulo della somma (300 domande)', b2); })();
(function () { var b2 = true; for (var i = 0; i < 300; i++) { var e = C.genVettori('vrot'), p = e.phi * Math.PI / 180, ax = e.A[0] * Math.cos(p) + e.A[1] * Math.sin(p); if (!(vicino(e.atteso, ax, 1e-12) && e.opz[e.ok] === N.fmt(e.atteso, 3))) b2 = false; } t('vettori: componente negli assi ruotati (300 domande)', b2); })();
t('rotazione degli assi: il modulo è invariante', (function () { for (var i = 0; i < 100; i++) { var v = [Math.random() * 10 - 5, Math.random() * 10 - 5], r = C.ruota(v, Math.random() * 360); if (!vicino(C.modulo(v), C.modulo(r), 1e-12)) return false; } return true; })());
(function () { var b2 = true; for (var i = 0; i < 300; i++) { var e = C.genEulero('eerr'), v = e.v0; for (var j = 0; j < e.n; j++) v += -e.k * v * e.dt; if (!(vicino(e.atteso, v, 1e-12) && e.opz[e.ok] === N.fmt(e.atteso, 3) + ' m/s')) b2 = false; } t('Eulero: v dopo n passi calcolati a mano (300 domande)', b2); })();
t('Eulero del laboratorio = passi scritti qui', (function () { var E = C.eulero(function (x, v) { return -4 * x; }, 1, 0, 0.1, 10), x = 1, v = 0; for (var i = 0; i < 10; i++) { var a = -4 * x; x += v * 0.1; v += a * 0.1; } return vicino(E.x[10], x, 1e-12) && vicino(E.v[10], v, 1e-12); })());

/* ---------- registrazione ---------- */
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/fisica/materia.js'); require('../materie/fisica/b1/dati.js');
var b = SITO.byMateria.fisica.blocchi[0], unita = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = 1; }); });
t('strumenti: unità esistenti nel blocco', C.TOOLS.every(function (x) { return x.units.every(function (u) { return unita[u]; }); }));
t('strumenti: ogni tool delle domande è registrato', ['mdx', 'mdist', 'mvzero', 'vang', 'vsom', 'vrot', 'eerr'].every(function (id) { return C.TOOLS.some(function (x) { return x.id === id; }); }));
t('AtlasFisB1 dichiarato nel blocco', b.atlante.indexOf('AtlasFisB1') >= 0 && typeof A.mount === 'function');

console.log(ok + ' ok, ' + ko + ' falliti');
if (ko) process.exitCode = 1;
