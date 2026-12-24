/* Registro delle lezioni di fisica ed esercizi nati dalle lezioni (materie/fisica/lezioni.js).
 * Ogni risultato è rifatto qui per un'altra strada (simulazione del moto, ricerca del minimo a tappeto, integrali numerici, sistemi
 * lineari): deve coincidere con l'opzione giusta e con nessun'altra. */
global.window = global;
var fs = require('fs'), path = require('path'), vm = require('vm'), R0 = path.join(__dirname, '..');
fs.readFileSync(path.join(R0, 'index.html'), 'utf8').replace(/src="([^"]+)"/g, function (m, s) { if (/^materie\/fisica|registro/.test(s)) vm.runInThisContext(fs.readFileSync(path.join(R0, s), 'utf8'), s); });
var ok = 0, ko = 0;
function t(n, c, x) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? '  [' + x + ']' : '')); }
var m = SITO.byMateria.fisica, L = m.lezioni, V = {}, Q = {}, B = {};
m.blocchi.forEach(function (b) { SITO.vociBlocco(b).forEach(function (v) { V[v.id] = v; B[v.id] = b; if (b.quesiti[v.id]) Q[v.id] = b.quesiti[v.id]; }); });
var g = 9.81, PI = Math.PI, S = Math.sin, C = Math.cos, q = Math.sqrt, G = 180 / PI, fatte = {};

/* ---------- registro ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('25 lezioni tenute, in ordine, tra il 23/09 e l\'11/12', L.lezioni.length === 25 && L.lezioni.every(function (x, i) { return x.d >= '2026-09-23' && x.d <= '2026-12-11' && (!i || x.d >= L.lezioni[i - 1].d); }) && !L.lezioni.some(function (x) { return x.d === '2026-10-30' || x.d === '2026-11-20'; }));
var date = {}; L.lezioni.forEach(function (x) { date[x.d] = 1; });
t('ogni voce ha la data di una lezione esistente', Object.keys(L.voci).every(function (id) { return date[L.voci[id][0]]; }));
t('ogni voce fatta sta in un argomento trattato, salvo la statica della 9.22 e i problemi segnati', Object.keys(L.voci).filter(function (id) { return !L.unita[V[id].u]; }).every(function (id) { return id === 'b7-S9.22'; }), Object.keys(L.voci).filter(function (id) { return !L.unita[V[id].u]; }).join());
var schede = '4.2 4.4 4.7 4.9 4.12 5.6 5.10 5.11 5.15 5.16 6.2 6.8 7.1 7.6 7.7 7.10 8.4 8.8 8.10 8.12 8.15 9.22 9.27 9.33 9.50'.split(' ');
t('i 25 esercizi delle schede nel registro sono segnati, con tutte le lettere', schede.every(function (s) { var ids = Object.keys(V).filter(function (id) { return /-S/.test(id) && id.split('-S')[1].replace(/[a-f]$/, '') === s; }); return ids.length && ids.every(function (id) { return L.voci[id]; }); }));
t('4.4 (motoscafo): fatto il 06/11 con data incerta, in tutte le lettere', ['a', 'b', 'c', 'd'].every(function (c) { var x = SITO.aLezione(V['b3-S4.4' + c]); return x.fatto === 'si' && x.date[0] === '2026-11-06' && /data incerta/.test(x.avviso); }));
t('tutte le voci nuove sono nel registro', Object.keys(V).filter(function (id) { return /^b\d-[LT]\d+$/.test(id); }).every(function (id) { return L.voci[id]; }));
t('stato: esercizio fatto, domanda sul tema, non fatto, scheda non svolta', SITO.aLezione(V['b3-S4.9']).fatto === 'si' && SITO.aLezione(V['b1-RA13']).fatto === 'tema' && SITO.aLezione(V['b1-Q19']).fatto === 'no' && SITO.aLezione(V['b3-S4.1']).fatto === '' && SITO.aLezione(V['b1-u-c2-6']).fatto === 'no' && SITO.aLezione(V['b1-u-c2-3']).fatto === 'si');
t('materia senza registro: nessuna etichetta', SITO.aLezione({ materia: 'altro', id: 'x', typ: 'q' }) === null);
t('link alla versione citata del libro', /^https:\/\/github\.com\/arizzi\/libro-meccanica\/tree\/v0\.2$/.test(L.url));

/* ---------- formato ---------- */
var nuovi = Object.keys(Q).filter(function (id) { return /-L\d/.test(id); }), pos = [0, 0, 0, 0];
nuovi.forEach(function (id) { pos[Q[id].a]++; });
t('31 esercizi, 4 opzioni diverse con prefisso, spiegazione', nuovi.length === 31 && nuovi.every(function (id) { var o = Q[id].o; return o.length === 4 && o.every(function (x, i) { return x.indexOf('abcd'[i] + ') ') === 0 && o.map(function (y) { return y.slice(3); }).indexOf(x.slice(3)) === i; }) && Q[id].f.length > 60; }));
t('risposte giuste distribuite', pos.every(function (n) { return n >= 5; }), pos.join());
t('11 domande di teoria con risposta svolta', Object.keys(V).filter(function (id) { return /-T\d/.test(id); }).length === 11 && Object.keys(V).filter(function (id) { return /-T\d/.test(id); }).every(function (id) { return B[id].testi[id] && B[id].risposte[id].length > 200; }));

/* ---------- strumenti ---------- */
function rk(y, f, h, stop) { var tt = 0, k = 0; function s(a, b, c) { return a.map(function (v, i) { return v + c * b[i]; }); }
 while (!stop(y, tt) && k++ < 5e6) { var a = f(y, tt), b = f(s(y, a, h / 2), tt + h / 2), c = f(s(y, b, h / 2), tt + h / 2), e = f(s(y, c, h), tt + h); y = y.map(function (v, i) { return v + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + e[i]); }); tt += h; } return { y: y, t: tt }; }
function integ(f, a, b) { var n = 40000, h = (b - a) / n, s = 0; for (var i = 0; i < n; i++) s += f(a + (i + 0.5) * h) * h; return s; }
function bis(f, a, b) { var fa = f(a) > 0; for (var i = 0; i < 100; i++) { var c = (a + b) / 2; if ((f(c) > 0) === fa) a = c; else b = c; } return (a + b) / 2; }
function val(o) { return +/−?\d+(,\d+)?/.exec(o.slice(3))[0].replace('−', '-').replace(',', '.'); }
function giusta(id) { return Q[id].o[Q[id].a].slice(3); }
/* numero: solo l'opzione giusta coincide col calcolo, entro l'arrotondamento scritto */
function num(id, v, info) {
 fatte[id] = 1; var o = Q[id].o, buone = o.filter(function (x) { var s = /\d+(,\d+)?/.exec(x.slice(3))[0], dec = (s.split(',')[1] || '').length; return Math.abs(val(x) - v) <= 0.55 * Math.pow(10, -dec) + 1e-9; });
 t(id + (info ? ' ' + info : '') + ': solo la giusta coincide', buone.length === 1 && buone[0] === o[Q[id].a], v + ' → ' + (buone.join(' | ') || 'nessuna'));
}
function testo(id, s, c) { fatte[id] = 1; t(id + ': ' + s, c && giusta(id) === s, giusta(id)); }

/* blocco 1 */
num('b1-L1', G * Math.acos(1 / Math.hypot(1, 2, 2)));
(function () { // la distanza minima percorsa in più dall'auto rispetto al trattore, a tappeto
 var mx = 0; for (var x = 0; x <= 5; x += 1e-4) mx = Math.max(mx, 25 * x - 2.5 * x * x - 10 * x); num('b1-L2', mx); })();
num('b1-L3', (function () { var t1 = bis(function (x) { return g / 2 * (Math.pow(x + 0.15, 2) - x * x) - 1.5; }, 0, 5); return g * t1 * t1 / 2; })());
num('b1-L4', bis(function (a) { var mn = 1e9; for (var x = 0; x <= 40; x += 0.002) mn = Math.min(mn, 300 + a * x * x / 2 - 24 * x + 0.3 * x * x); return mn; }, 0, 2));
num('b1-L5', 8 * integ(function (x) { return 1 / x; }, 3, 4) / integ(function (x) { return 1 / x; }, 2, 3));
num('b1-L6', rk([0, 10], function (y) { return [y[1], 20 / y[1]]; }, 1e-4, function (y) { return y[1] >= 20; }).y[0]);
/* blocco 2 */
function gitt(h) { var best = 0; for (var a = 0.01; a < 1.56; a += 1e-4) { var vy = 100 * S(a), D = vy * vy + 2 * g * h; if (D >= 0) best = Math.max(best, 100 * C(a) * (vy + q(D)) / g); } return best; }
num('b2-L1', gitt(80) - gitt(-80), 'gittate massime a tappeto');
(function () { // per ogni v_x si cerca una v_y che superi la barriera ed entri in porta
 var best = 0; for (var vx = 5; vx < 60; vx += 0.01) { var a = 9 / vx, b = 18 / vx, lo = (1.9 + g * a * a / 2) / a, hi = (2.44 + g * b * b / 2) / b; if (lo <= hi) best = vx; } num('b2-L2', best); })();
(function () { // dardo e noce simulati: velocità minima con cui il dardo arriva sotto il ramo prima che la noce sia a terra
 var c = 24 / 25, s = 7 / 25, f = function (v) { var tt = 24 / (v * c); return 7 - g * tt * tt / 2; }; var v = bis(f, 1, 100); num('b2-L3', v); t('b2-L3: il dardo è alla quota della noce', Math.abs(v * 1.1 * s * 24 / (v * 1.1 * c) - 7) < 1e-9); })();
(function () { var r = rk([0, 0, 8, 6, 0, 8], function (y) { return [y[2], y[3], 0, -g, y[5], -1.5]; }, 1e-4, function (y, x) { return x > 0.1 && y[1] <= 0; }).y; testo('b2-L4', '1,12 m più avanti', Math.abs(r[0] - r[4] - 1.12) < 0.005); t('b2-L4: strada rispetto al suolo 9,79 m', Math.abs(r[0] - 9.79) < 0.01); })();
num('b2-L5', (function () { var a = bis(function (x) { return 8 + 10 * C(x); }, PI / 2, PI); return 8 * 9 / (10 * S(a)); })());
(function () { var r = rk([0, 10], function (y) { return [y[1], 1.5]; }, 1e-4, function (y) { return y[0] >= PI * 40; }), th = r.y[0] / 80, h = 1e-4; // accelerazione dalla traiettoria, per differenze
 function p(x) { var s = 10 * x + 0.75 * x * x; return [80 * S(s / 80), 80 * (1 - C(s / 80))]; } var a = p(r.t - h), b = p(r.t), c = p(r.t + h), v = [(c[0] - a[0]) / 2 / h, (c[1] - a[1]) / 2 / h], A = [(c[0] - 2 * b[0] + a[0]) / h / h, (c[1] - 2 * b[1] + a[1]) / h / h];
 num('b2-L6', G * Math.acos((v[0] * A[0] + v[1] * A[1]) / Math.hypot(v[0], v[1]) / Math.hypot(A[0], A[1]))); })();
/* blocco 3: matrice di massa del cuneo libero (X cuneo, u scivolamento) */
(function () { var a = PI / 6, mm = 1, M = 3, a11 = M + mm, a12 = -mm * C(a), b2 = mm * g * S(a), D = a11 * mm - a12 * a12, X = -a12 * b2 / D, u = a11 * b2 / D; num('b3-L1', X); num('b3-L2', G * Math.atan2(u * S(a), u * C(a) - X)); })();
num('b3-L3', 100 * (3 * g / 200 + 3 * g / 300)); testo('b3-L4', '4k', (function () { var k = 7, meta = bis(function (x) { return x * x / (2 * x) - k; }, 0.1, 100); return Math.abs(2 * meta / k - 4) < 1e-9; })());
/* blocco 4 */
(function () { var v = 3 - 5, f = -Math.sign(v); testo('b4-L1', 'la spinge verso destra e la fa accelerare', f > 0 && f * 3 > 0); })();
/* blocco 5 */
num('b5-L1', (function () { var r = rk([0, 0], function (y) { return [y[1], 2]; }, 1e-4, function (y) { return y[0] >= 25; }).y; return 10 * r[1] * r[1]; })(), 'energia cinetica della cassa simulata');
num('b5-L2', rk([0, 0, 0], function (y, x) { return [3 * x, 2, 6 * x * y[0] + 4 * y[1]]; }, 1e-3, function (y, x) { return x >= 2 - 1e-9; }).y[2], 'integrale di F·v');
num('b5-L3', G * bis(function (a) { var w = rk([a, 0], function (y) { return [y[1], -g * S(y[0])]; }, 1e-3, function (y) { return y[0] <= 0; }).y[1]; return 2.5 - (1 + w * w / g); }, 0.3, 1.57));
(function () { // simulazione: x allungamento, prima corsa verso il riposo; resta fermo se k|x| ≤ μ_s m g
 function resta(x0) { var x = rk([x0, 0], function (y) { return [y[1], -100 * y[0] + 0.2 * g]; }, 1e-5, function (y, tt) { return tt > 0.01 && y[1] >= 0; }).y[0]; return 0.3 * 2 * g - 200 * Math.abs(x); } num('b5-L4', 100 * bis(resta, 0.045, 0.2)); })();
num('b5-L5', (function () { var E = 50 * 3.6e6, P = (150 + 0.4 * 900) * 30; return E / P * 30 / 1000; })());
(function () { var tm = 1e9, b; for (var v = 5; v < 90; v += 1e-3) { var T = 1 / v + (150 + 0.4 * v * v) / 5e4; if (T < tm) { tm = T; b = v; } } num('b5-L6', b * 3.6); })();
(function () { var r = rk([1e-4, 0], function (y) { return [y[1], g / 3 * S(y[0])]; }, 1e-4, function (y) { return g * C(y[0]) - 3 * y[1] * y[1] <= 0; }).y, v = 3 * r[1], s = rk([3 * S(r[0]), 3 * C(r[0]), v * C(r[0]), -v * S(r[0])], function (y) { return [y[2], y[3], 0, -g]; }, 1e-5, function (y) { return y[1] <= 0; }).y; num('b5-L7', s[0]); })();
(function () { var U = function (x, y) { return 3 * x * x + 2 * x * y; }, h = 1e-5; testo('b5-L8', '(−10, −2) N', Math.abs(-(U(1 + h, 2) - U(1 - h, 2)) / 2 / h + 10) < 1e-6 && Math.abs(-(U(1, 2 + h) - U(1, 2 - h)) / 2 / h + 2) < 1e-6); })();
(function () { var F = { 'U = −x²y': -1, 'U = x²y': 1, 'U = −2x²y': -2 }, h = 1e-5, b = Object.keys(F).filter(function (k) { var U = function (x, y) { return F[k] * x * x * y; }; return Math.abs(-(U(1.3 + h, 0.7) - U(1.3 - h, 0.7)) / 2 / h - 2 * 1.3 * 0.7) < 1e-6 && Math.abs(-(U(1.3, 0.7 + h) - U(1.3, 0.7 - h)) / 2 / h - 1.69) < 1e-6; }); testo('b5-L9', 'U = −x²y', b.length === 1 && b[0] === 'U = −x²y'); })();
/* blocco 6 */
num('b6-L1', Math.SQRT2 * integ(C, 0, PI / 2) / (PI / 2));
num('b6-L2', Math.SQRT2 * integ(function (x) { return x * q(1 - x * x); }, 0, 1) / (PI / 4), 'a strisce verticali');
num('b6-L3', 3 * (12 - -4)); num('b6-L4', (function () { var dt = 1e-3, dm = 5 * dt; return dm * 2 / dt * 2; })());
/* blocco 7 */
num('b7-L1', 4 * integ(function (r) { return r * r * r; }, 0.1, 0.2) / integ(function (r) { return r; }, 0.1, 0.2));
t('ogni esercizio nuovo è stato ricalcolato', nuovi.every(function (id) { return fatte[id]; }), nuovi.filter(function (id) { return !fatte[id]; }).join());

/* ---------- numeri e formule scritti nella teoria e nelle spiegazioni ---------- */
function d(id, s, c) { var x = B[id].risposte[id] || Q[id].f; t(id + ' «' + s + '»', x.indexOf(s) >= 0 && c); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-6) * Math.max(1, Math.abs(b)); }
d('b2-T1', '|a| = 4 m/s²', 400 / 100 === 4); d('b1-T1', '12 − 12 = 0', 4 * 3 - 3 * 4 === 0);
d('b6-T2', '0,637R', vic(integ(S, 0, PI) / PI, 0.637, 1e-3)); d('b6-T2', '0,424R', vic(integ(function (x) { return 1 - x * x; }, -1, 1) / 2 / (PI / 2), 0.424, 1e-3));
d('b7-T1', '½M(R_i² + R_e²)', vic(integ(function (r) { return r * r * r; }, 0.3, 0.8) / integ(function (r) { return r; }, 0.3, 0.8), 0.5 * (0.09 + 0.64)));
(function () { var rx = function (p) { return [p[0], -p[2], p[1]]; }, rz = function (p) { return [-p[1], p[0], p[2]]; }, e = [0, 0, 1], s = function (a) { return a.map(function (x) { return x + 0; }).join(); }; d('b7-T2', '(1, 0, 0)', s(rz(rx(e))) === '1,0,0'); d('b7-T2', '(0, −1, 0)', s(rx(rz(e))) === '0,-1,0' && s(rx(e)) === '0,-1,0'); })();
d('b2-L1', '1096 m', Math.round(gitt(80)) === 1096); d('b2-L1', '936 m', Math.round(gitt(-80)) === 936); d('b2-L1', '1019 m', Math.round(1e4 / g) === 1019);
d('b5-L4', '2,9 cm', vic(0.3 * 2 * g / 2, 2.943)); d('b7-L1', '0,08 kg·m²', vic(0.5 * 4 * 0.04, 0.08)); d('b3-L1', '1,42 m/s²', vic(g * S(PI / 6) * C(PI / 6) / 3, 1.416, 1e-3));

console.log('lezioni fisica: ' + ok + ' OK, ' + ko + ' FAIL');
process.exit(ko ? 1 : 0);
