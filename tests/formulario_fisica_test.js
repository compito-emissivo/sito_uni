/* Test del formulario di Fisica (materie/fisica/formulario.js).
 * 1) integrità dei dati (id, unità, voci collegate, dimensioni, formule scritte senza residui);
 * 2) esempi precaricati: ogni calcolatrice deve dare il risultato atteso (risposte dei quesiti, appunti, schede);
 * 3) calcolatrici a incognita scelta: risolvere per ogni variabile deve riportare ai dati di partenza;
 * 4) controlli INDIPENDENTI: leggi del moto integrate con Runge–Kutta, integrali di Simpson, ricerche a tappeto e
 *    sistemi lineari (seconda legge + vincoli) scritti qui, senza usare le formule risolutive del formulario;
 * 5) dati impossibili: messaggio chiaro, mai NaN o infinito; 6) HTML delle schede. */
global.window = global;
require('../js/core/registro.js');
require('../materie/chimica/materia.js');
require('../materie/algebra/materia.js');
var N = require('../materie/fisica/core/num.js');
require('../materie/fisica/materia.js');
for (var n = 1; n <= 9; n++) require('../materie/fisica/b' + n + '/dati.js');
require('../materie/fisica/lezioni.js');
require('../materie/chimica/formulario.js');
require('../materie/fisica/formulario.js');
require('../js/formulario.js');

var ok = 0, ko = 0;
function t(nome, c, info) { c ? ok++ : ko++; if (!c || process.env.VERBOSE) console.log((c ? 'PASS ' : 'FAIL ') + nome + (info !== undefined ? '  [' + info + ']' : '')); }
function near(a, b, tol) { return isFinite(a) && isFinite(b) && Math.abs(a - b) <= (tol || 1e-6) * Math.max(1e-9, Math.abs(b), Math.abs(b) < 1e-9 ? 1 : 0); }
var D = FORMULARI.fisica, Fc = Formulario._core, g = 9.81, R = Math.PI / 180, PI = Math.PI;
var sin = Math.sin, cos = Math.cos, tan = Math.tan, sq = Math.sqrt, abs = Math.abs;
function F(id) { var x = D.formule.filter(function (f) { return f.id === id; })[0]; if (!x) throw new Error('manca la scheda ' + id); return x; }
function testo(h) { return String(h).replace(/<[^>]+>/g, ''); }
/* uscite numeriche di una scheda fn, nell'ordine (le frasi restano stringhe); gli angoli sono in gradi */
function U(id, d) { return F(id).fn(d).map(function (u) { return typeof u === 'string' ? u : u[2]; }); }
function eq(id, k, d) { return F(id).eq[k](d); }
function ug(nome, a, b, tol) { t(nome, near(a, b, tol), a + ' / ' + b); }
/* Gauss con pivot: risolve A x = b */
function lin(A, b) {
 var n = b.length; A = A.map(function (r, i) { return r.concat([b[i]]); });
 for (var c = 0; c < n; c++) { var p = c; for (var i = c + 1; i < n; i++) if (abs(A[i][c]) > abs(A[p][c])) p = i; var s = A[p]; A[p] = A[c]; A[c] = s; for (i = 0; i < n; i++) if (i !== c) { var f = A[i][c] / A[c][c]; for (var j = c; j <= n; j++) A[i][j] -= f * A[c][j]; } }
 return A.map(function (r, i) { return r[n] / r[i]; });
}
function sim(f, y0, T, n) { var r = N.rk4(f, y0, 0, T, n || 4000); return r.y[r.y.length - 1]; }
function ev(f, y0, h, cond, tmax) { return N.rk4Evento(f, y0, 0, h, cond, tmax || 1e4); }
var simpson = N.simpson;

/* ================= 1) integrità ================= */
var voci = {}, unita = {}, ids = {}, err = { dup: [], voci: [], vd: [], vuote: [], u: [], dim: [], testo: [], es: [], fonte: [] };
SITO.byMateria.fisica.blocchi.forEach(function (b) { SITO.vociBlocco(b).forEach(function (v) { voci[v.id] = b.n; }); b.dispense.forEach(function (x) { x.unita.forEach(function (u) { unita[u.id] = b.n; }); }); });
D.formule.forEach(function (f) {
 if (ids[f.id]) err.dup.push(f.id); ids[f.id] = 1;
 var visti = {}; f.voci.forEach(function (v) { if (!voci[v]) err.voci.push(f.id + ':' + v); if (visti[v]) err.vd.push(f.id + ':' + v); visti[v] = 1; });
 if (!f.voci.length) err.vuote.push(f.id);
 if (unita[f.u] !== f.b) err.u.push(f.id + ':' + f.u);
 (f.v || []).forEach(function (v) { if (!Fc.UNITA[v[3]] || Fc.UNITA[v[3]][v[4]] !== 1) err.dim.push(f.id + ':' + v[0] + ':' + v[3]); var ui = f.ui[v[0]]; if (ui && !Fc.UNITA[v[3]][ui]) err.dim.push(f.id + ':ui ' + ui); });
 var tutto = [f.f, f.cond, f.nota || '', f.der || '', f.aiuto || ''].concat((f.v || []).map(function (v) { return v[1]; })).join(' ');
 if (/[$§\\{}]|undefined|NaN/.test(tutto) || !f.cond || !f.t) err.testo.push(f.id);
 ['span', 'sub', 'sup', 'i'].forEach(function (tag) { if ((tutto.match(new RegExp('<' + tag + '[ >]', 'g')) || []).length !== (tutto.match(new RegExp('</' + tag + '>', 'g')) || []).length) err.testo.push(f.id + ':' + tag); });
 if (!/^p\. \d/.test(f.fonte || '')) err.fonte.push(f.id);
 if ((f.eq || f.fn) && !(f.es && f.es.rif && f.es.r !== undefined)) err.es.push(f.id);
 if (f.eq) Object.keys(f.eq).forEach(function (k) { if (!f.v.some(function (v) { return v[0] === k; })) err.es.push(f.id + ':' + k); });
});
t('id unici', !err.dup.length, err.dup.join(' '));
t('voci collegate esistenti', !err.voci.length, err.voci.join(' '));
t('nessuna voce ripetuta nella stessa scheda', !err.vd.length, err.vd.join(' '));
t('ogni scheda ha almeno un esercizio', !err.vuote.length, err.vuote.join(' '));
t('unità nel blocco giusto', !err.u.length, err.u.join(' '));
t('dimensioni e unità esistenti', !err.dim.length, err.dim.join(' '));
t('testi senza residui di scrittura', !err.testo.length, err.testo.join(' '));
t('fonte con la pagina', !err.fonte.length, err.fonte.join(' '));
t('ogni calcolatrice ha un esempio con risultato', !err.es.length, err.es.join(' '));
t('blocchi 1–8 tutti presenti', [1, 2, 3, 4, 5, 6, 7, 8].every(function (b) { return D.blocchi[b] && D.formule.filter(function (f) { return f.b === b; }).length >= 10; }));
t('almeno 120 calcolatrici', D.formule.filter(function (f) { return f.eq || f.fn; }).length >= 120, D.formule.filter(function (f) { return f.eq || f.fn; }).length + ' su ' + D.formule.length);
/* ogni unità dei blocchi 1–8 ha almeno una scheda (tranne b4 c5-7, esercizi misti di altri capitoli) */
var sc = Object.keys(unita).filter(function (u) { return unita[u] <= 8 && u !== 'c5-7' && !D.formule.some(function (f) { return f.u === u; }); });
t('ogni unità di teoria ha una scheda', !sc.length, sc.join(' '));

/* ================= 2) esempi e 3) inversioni ================= */
D.formule.forEach(function (f) {
 if (f.fn) {
  var out = f.fn(f.es.d), p = typeof out[0] === 'string' ? out[0] : out[0][2], r = f.es.r;
  t('esempio ' + f.id, typeof r === 'string' ? p === r : near(p, r, f.es.tol || 2e-5), p + ' / ' + r);
  t('uscite finite ' + f.id, out.every(function (u) { return typeof u === 'string' || (typeof u[2] === 'string' ? !/NaN|undefined/.test(u[2]) : isFinite(u[2])); }));
 } else if (f.eq) {
  var d = {}, k; for (k in f.es.d) d[k] = f.es.d[k];
  var x = f.eq[f.es.x](d); t('esempio ' + f.id, near(x, f.es.r, f.es.tol || 2e-5), x + ' / ' + f.es.r);
  d[f.es.x] = x;
  Object.keys(f.eq).forEach(function (j) { var e = {}; for (k in d) if (k !== j) e[k] = d[k]; if (f.id === 'x-at2' && j === 'v0' ) return ug('inversione ' + f.id + ':' + j, f.eq[j](e), d[j], 1e-9); ug('inversione ' + f.id + ':' + j, f.eq[j](e), d[j], 1e-9); });
  if (f.extra) t('extra finite ' + f.id, f.extra(d).every(function (u) { return typeof u === 'string' || isFinite(u[2]); }));
 }
});

/* ================= 4) controlli indipendenti ================= */
// --- blocco 1
(function () {
 var r = ev(function (_, y) { return [y[1], -(3 + 0.05 * y[1])]; }, [0, 60], 0.01, function (_, y) { return y[1] <= 0; }), u = U('frenata-mista', { v0: 60, A: 3, k: 0.05 });
 ug('frenata mista: tempo', u[0], r.t, 1e-7); ug('frenata mista: spazio', u[1], r.y[0], 1e-7);
 ug('frenata mista, forze uguali all’inizio: t = (D/V₀)·ln2/(1 − ln2) dello svolgimento', u[0], u[1] / 60 * Math.LN2 / (1 - Math.LN2), 1e-9);
 var y = sim(function (_, y) { return [y[1], -0.2 * y[1]]; }, [0, 10], 5); u = U('a-kv', { v0: 10, k: 0.2, t: 5 }); ug('a = −kv: v', u[0], y[1]); ug('a = −kv: x', u[1], y[0]);
 y = sim(function (t, y) { return [y[1], 6 * t]; }, [0, 3], 2); u = U('a-kt', { k: 6, v0: 3, t: 2 }); ug('a = kt', u[0], y[0]); ug('a = kt: v', u[1], y[1]);
 y = sim(function (_, y) { return [y[1], 2 - 0.5 * y[1] - 3 * y[0]]; }, [1, 0.5], 1.5); u = U('eulero-moto', { A: 2, B: -0.5, C: -3, x0: 1, v0: 0.5, t: 1.5e-5, N: 1e5 }); ug('Eulero, a = A + Bv + Cx: v', u[0], y[1], 1e-3); ug('Eulero: x', u[1], y[0], 1e-3);
 y = sim(function (_, y) { return [y[1], -16 * y[0]]; }, [0.3, 1], 0.7); ug('a = −ω²x: rapidità in un punto', U('a-omega2x', { w: 4, x0: 0.3, v0: 1, x: y[0] })[0], abs(y[1]), 1e-7);
 r = ev(function (_, y) { return [0.5 * y[0]]; }, [1], 0.001, function (_, y) { return y[0] >= 4; }); ug('v = kx: tempo', U('v-kx', { k: 0.5, x0: 1, x: 4 })[0], r.t, 1e-7);
 // bullone in ascensore: due moti veri nel riferimento di terra
 r = ev(function (_, y) { return [y[1], -g, y[3], 1.2]; }, [2.7, 2.4, 0, 2.4], 0.001, function (_, y) { return y[0] <= y[2]; }); u = U('caduta-ascensore', { h: 2.7, a: 1.2, u: 2.4 }); ug('ascensore: tempo', u[0], r.t, 1e-7); ug('ascensore: spostamento', u[1], r.y[0] - 2.7, 1e-6);
 // g da due fotocellule: lancio a 12 m/s, A a 1 m e B a 3 m
 function dt(h) { return 2 * sq(144 - 2 * g * h) / g; } ug('misura di g', eq('misura-g', 'g', { H: 2, A: dt(1), B: dt(3) }), g, 1e-9);
 u = U('somma-vettori', { A: 3, B: 5, f: 1.1 }); ug('somma di vettori', u[0], sq(9 + 25 + 30 * cos(1.1)), 1e-12); ug('differenza', u[1], sq(9 + 25 - 30 * cos(1.1)), 1e-12);
 u = U('rotazione-assi', { x: 2, y: 3, f: 0.4 }); ug('assi ruotati: stesso vettore', u[0] * cos(0.4) - u[1] * sin(0.4), 2, 1e-12); ug('assi ruotati: y', u[0] * sin(0.4) + u[1] * cos(0.4), 3, 1e-12);
 u = U('modulo-direzione', { x: -3, y: -3 }); ug('direzione di (−3, −3)', u[1], 225, 1e-12);
 [['12,1', '0,354', '4,28', '12,5'], ['0,00340', '2', '0,007', '2'], ['1,20e3', '3,0', '3,6·10^3', '1200'], ['25', '4,00', '1,0·10^2', '29'], ['1,5e-5', '2,0', '3,0·10^-5', '2,0']].forEach(function (c) { var o = F('cifre-significative').fn({ a: c[0], b: c[1] }); t('cifre significative ' + c[0] + ' e ' + c[1], o[0][2] === c[2] && o[1][2] === c[3], o[0][2] + ' ' + o[1][2]); });
 u = U('velocita-media', { a: 0, b: 10, c: 4, t: 4 }); ug('rapidità media', u[1], 4);
 // dimensioni: prodotto di controllo F·L = E, E/T = P
 function esp(c) { var s = U('dimensioni', { c: c })[0], o = {}; ['M', 'L', 'T'].forEach(function (k) { var m = new RegExp(k + '([⁻⁰¹²³]*)').exec(s); o[k] = !m ? 0 : m[1] ? parseInt(m[1].replace(/⁻/, '-').replace(/¹/, 1).replace(/²/, 2).replace(/³/, 3), 10) : 1; }); return [o.M, o.L, o.T]; }
 var att = { 1: [0, 1, -1], 2: [0, 1, -2], 3: [1, 1, -2], 4: [1, 2, -2], 5: [1, 2, -3], 6: [1, 1, -1], 7: [1, 2, -2], 8: [1, 2, 0], 9: [1, 0, -2], 10: [1, 0, -1], 11: [1, -1, 0], 12: [-1, 3, -2] };
 for (var c in att) t('dimensioni ' + c, esp(+c).join() === att[c].join(), esp(+c));
})();
// --- blocco 2
(function () {
 function volo(v0, th, H) { return ev(function (_, y) { return [y[1], 0, y[3], -g]; }, [0, v0 * cos(th), H, v0 * sin(th)], 0.001, function (t, y) { return y[2] <= 0 && y[3] < 0; }); }
 var r = volo(14, 0.6, 5), u = U('volo-quota-diversa', { v0: 14, th: 0.6, H: 5 }); ug('volo: T', u[0], r.t, 1e-7); ug('volo: R', u[1], r.y[0], 1e-7); ug('volo: v finale', u[2], Math.hypot(r.y[1], r.y[3]), 1e-7); ug('volo: angolo', u[3] * R, Math.atan2(-r.y[3], r.y[1]), 1e-6);
 ug('gittata', eq('gittata', 'R', { v0: 14, th: 0.6 }), volo(14, 0.6, 1e-12).y[0], 1e-6);
 var best = [0, 0]; for (var a = 0; a < 90; a += 0.01) { var x = U('volo-quota-diversa', { v0: 10, th: a * R, H: 20 })[1]; if (x > best[1]) best = [a, x]; } u = U('angolo-ottimale', { v0: 10, H: 20 }); ug('angolo ottimale (ricerca a tappeto)', u[0], best[0], 1e-3); ug('gittata massima', u[1], best[1], 1e-6);
 u = U('angoli-bersaglio', { v0: 20, x: 15, y: 6 }); [0, 1].forEach(function (k) { var th = u[k] * R; ug('bersaglio colpito, angolo ' + (k + 1), 20 * sin(th) * u[k + 2] - g * u[k + 2] * u[k + 2] / 2, 6, 1e-9); ug('e a distanza giusta', 20 * cos(th) * u[k + 2], 15, 1e-9); });
 var vm = 1e9, am; for (a = 1; a < 89.99; a += 0.01) { var c = 4 * tan(a * R) - 1; if (c <= 0) continue; var v = sq(g * 16 / 2 / c) / cos(a * R); if (v < vm) { vm = v; am = a; } } u = U('parabola-sicurezza', { x: 4, y: 1, v0: 8 }); ug('velocità minima (tappeto)', u[0], vm, 1e-6); ug('angolo di velocità minima', u[1], am, 1e-3);
 best = 0; for (a = 0; a <= 90; a += 0.01) { v = 8; best = Math.max(best, 4 * tan(a * R) - g * 16 / 2 / Math.pow(8 * cos(a * R), 2)); } ug('quota massima raggiungibile', u[2], best, 1e-5);
 r = ev(function (_, y) { return [y[1], 0, y[3], -g]; }, [0, 10, 0, 20 * sin(60 * R)], 0.001, function (t, y) { return t > 0.1 && y[2] <= y[0] * tan(30 * R); }); u = U('gittata-piano-inclinato', { v0: 20, th: 60 * R, f: 30 * R }); ug('gittata sul piano', u[0], Math.hypot(r.y[0], r.y[2]), 1e-6);
 best = [0, 0]; for (a = 30.01; a < 90; a += 0.01) { x = U('gittata-piano-inclinato', { v0: 20, th: a * R, f: 30 * R })[0]; if (x > best[1]) best = [a, x]; } ug('piano: angolo migliore', u[1], best[0], 1e-3); ug('piano: gittata massima', u[2], best[1], 1e-6);
 // componenti intrinseche: derivata numerica della rapidità e cerchio per tre punti
 function P(t) { return [3 * t + 0 * t * t, 4 * t - 5 * t * t]; } u = U('componenti-intrinseche', { vx: 3, vy: 4, ax: 0, ay: -10 }); var h = 1e-4; function rap(t) { return Math.hypot(3, 4 - 10 * t); } ug('aₜ = derivata della rapidità', u[0], (rap(h) - rap(-h)) / 2 / h, 1e-6);
 function cerchio(p, q, r) { var a = Math.hypot(q[0] - r[0], q[1] - r[1]), b = Math.hypot(p[0] - r[0], p[1] - r[1]), c = Math.hypot(p[0] - q[0], p[1] - q[1]), S = abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2; return a * b * c / 4 / S; } ug('ρ = cerchio per tre punti vicini', u[2], cerchio(P(-0.001), P(0), P(0.001)), 1e-4);
 function Q(t) { return [10 * t, 20 * sin(60 * R) * t - g * t * t / 2]; } var ts = 20 * sin(60 * R) / g; u = U('curvatura-culmine', { v0: 20, th: 60 * R }); ug('ρ al culmine', u[0], cerchio(Q(ts - 0.01), Q(ts), Q(ts + 0.01)), 1e-4); ug('ρ alla partenza', u[1], cerchio(Q(-0.001), Q(0), Q(0.001)), 1e-4);
 var y = sim(function (_, y) { return [y[1], -y[1] * y[1] / 20]; }, [0, 10], 2); u = U('frenata-in-curva-at-an', { v0: 10, R: 20, t: 2 }); ug('frenata in cerchio: v', u[0], y[1]); ug('frenata in cerchio: s', u[1], y[0]); ug('v = v₀e^(−s/R)', u[0], 10 * Math.exp(-u[1] / 20), 1e-9);
 best = [0, 1e9]; for (var tt = 0; tt < 10; tt += 1e-4) { var dd = Math.hypot(20 - 4 * tt, 3 + 2 * tt - 0); if (dd < best[1]) best = [tt, dd]; } u = U('distanza-minima', { x: 20, y: 3, u: -4, w: 2 }); ug('distanza minima (tappeto)', u[0], best[1], 1e-6); ug('istante', u[1], best[0], 1e-3);
 best = [0, 1e9]; for (x = 0; x <= 50; x += 0.001) { var T = Math.hypot(20, x) / 6 + Math.hypot(30, 50 - x) / 2; if (T < best[1]) best = [x, T]; } u = U('percorso-minimo', { a: 20, b: 30, L: 50, u: 6, w: 2 }); ug('bagnino: punto', u[0], best[0], 1e-4); ug('bagnino: tempo', u[1], best[1], 1e-9); ug('bagnino: sin θ/V uguali', sin(u[2] * R) / 6, sin(u[3] * R) / 2, 1e-6);
 u = U('percorso-minimo', { a: 0, b: 3, L: 10, u: 2, w: 1 }); ug('partendo dalla strada: CD = L/√(μ² − 1)', 10 - u[0], 3 / sq(3), 1e-6);
 u = U('fiume', { L: 300, v: 5, V: 3 }); t('fiume, barca lenta: 500 m, 125 s, 126,9°', near(u[3], 500) && near(u[4], 125) && near(u[5], 126.87, 1e-4), u.join(' '));
 best = 1e9; for (a = 0.1; a < 180; a += 0.01) { var s = 300 / (3 * sin(a * R)) * Math.hypot(5 + 3 * cos(a * R), 3 * sin(a * R)); if (s < best) best = s; } ug('fiume: strada minima (tappeto)', u[3], best, 1e-6);
 u = U('fiume', { L: 100, v: 3, V: 5 }); t('fiume, barca veloce: dritta in 25 s', near(u[2], 25) && near(5 * sin(u[3] * R), 3), u.join(' '));
 u = U('proiettile', { v0: 20, th: 0.5, y0: 2, t: 1.3 }); y = sim(function (_, y) { return [y[1], 0, y[3], -g]; }, [0, 20 * cos(0.5), 2, 20 * sin(0.5)], 1.3); ug('proiettile: x', u[0], y[0]); ug('proiettile: y', u[1], y[2]); ug('traiettoria', eq('traiettoria', 'y', { x: y[0], v0: 20, th: 0.5 }), y[2] - 2);
})();
// --- blocco 3
(function () {
 var y = ev(function (t, y) { return [y[1], 5 * cos(5 * t)]; }, [0, 0], 0.001, function (t, y) { return t > 0.1 && y[1] <= 0; }), u = U('forza-oscillante', { F: 10, m: 2, w: 5 }); ug('forza oscillante: arresto', u[0], y.t, 1e-6); ug('forza oscillante: strada', u[1], y.y[0], 1e-6);
 function rot(t, y) { return [y[2], y[3], 3 * cos(3 * t), 3 * sin(3 * t), Math.hypot(y[2], y[3])]; } u = U('forza-rotante', { F: 6, m: 2, w: 3, t: 0.9 }); var z = sim(rot, [0, 0, 0, 0, 0], 0.9); ug('forza rotante: v', u[0], Math.hypot(z[2], z[3]), 1e-6); z = sim(rot, [0, 0, 0, 0, 0], 2 * PI / 3); ug('forza rotante: strada tra due arresti', u[1], z[4], 1e-5); ug('forza rotante: rapidità media', u[2], z[4] / (2 * PI / 3), 1e-5);
 y = ev(function (t, y) { return [y[1], 4 * t * cos(0.5) / 1.5]; }, [0, 0], 0.001, function (t) { return 4 * t * sin(0.5) >= 1.5 * g; }); u = U('forza-crescente-distacco', { m: 1.5, k: 4, a: 0.5 }); ug('distacco: t', u[0], y.t, 1e-6); ug('distacco: v', u[1], y.y[1], 1e-6); ug('distacco: s', u[2], y.y[0], 1e-6);
 z = sim(function (_, y) { return [y[1], -0.2 * y[1]]; }, [0, 10], 5); u = U('resistenza-lineare', { m: 500, r: 100, v0: 10, t: 5 }); ug('−rv: v', u[1], z[1]); ug('−rv: s', u[2], z[0]);
 y = ev(function (_, y) { return [y[1], -0.1 * y[1] * y[1]]; }, [0, 400], 1e-6, function (_, y) { return y[1] <= 200; }); u = U('resistenza-quadratica', { m: 0.01, k: 0.001, v0: 400, v: 200 }); ug('−kv²: t', u[0], y.t, 1e-6); ug('−kv²: s', u[1], y.y[0], 1e-6); ug('lastra: stesso tempo senza conoscere k', U('lastra', { H: y.y[0], a: 400, b: 200 })[0], y.t, 1e-6);
 var m = 0.1, k = 0.01, s = ev(function (_, y) { return [y[1], -g - k / m * y[1] * y[1]]; }, [0, 15], 1e-3, function (_, y) { return y[1] <= 0; }), giu = ev(function (_, y) { return [y[1], -g + k / m * y[1] * y[1]]; }, [s.y[0], 0], 1e-3, function (_, y) { return y[0] <= 0; }); u = U('lancio-con-aria', { m: m, k: k, v0: 15 }); ug('lancio con aria: ritorno', u[0], -giu.y[1], 1e-6); ug('lancio con aria: quota', u[1], s.y[0], 1e-6); ug('lancio con aria: tempo di salita', u[2], s.t, 1e-6);
 y = ev(function (_, y) { return [y[1], 2 * (1 - y[1] * y[1] / 2500)]; }, [0, 0], 1e-3, function (_, y) { return y[1] >= 30; }); u = U('accelerazione-con-aria', { M: 1000, F: 2000, U: 50, v: 30 }); ug('veicolo con aria: t', u[0], y.t, 1e-6); ug('veicolo con aria: s', u[1], y.y[0], 1e-6);
 // sistemi: incognite dalla seconda legge e dai vincoli
 var x = lin([[3, 1], [1, -1]], [3 * g, -g]); u = U('atwood', { m1: 3, m2: 1 }); ug('Atwood: a', u[0], x[0], 1e-9); ug('Atwood: T', u[1], x[1], 1e-9);
 x = lin([[2, 1, 0], [3, -1, 0], [0, 0, 1]], [2 * g, -0.2 * 3 * g, 0]); u = U('tavolo-e-peso', { m1: 3, m2: 2, mu: 0.2 }); ug('tavolo e peso: a', u[0], x[0], 1e-9); ug('tavolo e peso: T', u[1], x[1], 1e-9);
 // carrucola mobile: am (su), aM (giù) = 2am, T
 x = lin([[4, 0, -2], [0, 3, 1], [2, -1, 0]], [-4 * g, 3 * g, 0]); u = U('carrucola-mobile', { m: 4, M: 3 }); ug('carrucola mobile: a', u[0], x[0], 1e-9); ug('carrucola mobile: aM', u[1], x[1], 1e-9); ug('carrucola mobile: T', u[2], x[2], 1e-9);
 // carrucola doppia: a1, a2, a3, T
 x = lin([[1, 0, 0, 1], [0, 2, 0, 1], [0, 0, 5, -2], [1, 1, -2, 0]], [g, 2 * g, 0, 0]); u = U('carrucola-doppia', { m1: 1, m2: 2, m3: 5 }); ug('carrucola doppia: a₃', u[0], x[2], 1e-9); ug('carrucola doppia: a₁', u[1], x[0], 1e-9); ug('carrucola doppia: a₂', u[2], x[1], 1e-9); ug('carrucola doppia: T', u[3], x[3], 1e-9);
 ug('carrucola doppia: a₁ della scheda', u[1], g * (4 * 2 + 5 * (1 - 2)) / (4 * 2 + 5 * 3), 1e-9);
 // cuneo: A (cuneo, verso +x), ar (giù lungo il piano, verso −x), N. Suolo: ax = A − ar cos α, ay = −ar sin α
 var al = 0.6, S = sin(al), C = cos(al); x = lin([[2, 0, -S], [1, -C, S], [0, -S, -C]], [0, 0, -g]); u = U('cuneo-mobile', { m: 1, M: 2, a: al }); ug('cuneo: A', u[0], x[0], 1e-9); ug('cuneo: a relativa', u[1], x[1], 1e-9); ug('cuneo: N', u[2], x[2], 1e-9);
 x = lin([[cos(0.4), -cos(0.9)], [sin(0.4), sin(0.9)]], [0, 7 * g]); u = U('due-funi', { m: 7, a: 0.4, b: 0.9 }); ug('due funi: T₁', u[0], x[0], 1e-9); ug('due funi: T₂', u[1], x[1], 1e-9);
 u = U('forza-inclinata', { m: 10, F: 40, a: 0.5, mu: 0.1 }); ug('forza inclinata: verticale in equilibrio', u[0] + 40 * sin(0.5), 98.1, 1e-9); ug('forza inclinata: a', u[1] * 10, 40 * cos(0.5) - 0.1 * u[0], 1e-9);
 u = U('molle-insieme', { a: 300, b: 600 }); ug('serie: allungamenti sommati', 1 / u[1], 1 / 300 + 1 / 600, 1e-12);
 u = U('piano-liscio', { m: 5, th: 0.4, L: 3 }); y = ev(function (_, y) { return [y[1], g * sin(0.4)]; }, [0, 0], 1e-3, function (_, y) { return y[0] >= 3; }); ug('piano liscio: t', u[2], y.t, 1e-6); ug('piano liscio: v', u[3], y.y[1], 1e-6);
})();
// --- blocco 4
(function () {
 var th = 15 * R, mu = 0.6 * tan(th), u = U('salita-e-discesa', { v0: 5, th: th, mu: mu }), s = ev(function (_, y) { return [y[1], -g * (sin(th) + mu * cos(th))]; }, [0, 5], 1e-3, function (_, y) { return y[1] <= 0; }), d = ev(function (_, y) { return [y[1], g * (sin(th) - mu * cos(th))]; }, [0, 0], 1e-3, function (_, y) { return y[0] >= s.y[0]; });
 ug('salita: strada', u[0], s.y[0], 1e-6); ug('discesa: tempo', u[2], d.t, 1e-6); ug('ritorno: velocità', u[3], d.y[1], 1e-6); ug('discesa doppia della salita per μ = 3/5 tan α', d.t / s.t, 2, 1e-6);
 var best = [0, 1e9]; for (var b = 0; b < 90; b += 0.01) { var T = U('traino-in-salita', { m: 10, a: 0.3, mu: 0.4, b: b * R })[0]; if (T < best[1]) best = [b, T]; } u = U('traino-in-salita', { m: 10, a: 0.3, mu: 0.4, b: 0 }); ug('traino: angolo migliore (tappeto)', u[1], best[0], 1e-3); ug('traino: T minima', u[2], best[1], 1e-7);
 // base fissa: tempo minimo a 45° + arctan(μ)/2
 best = [0, 1e9]; for (b = 20; b < 89; b += 0.01) { var a = eq('discesa-attrito', 'a', { th: b * R, mu: 0.3 }), tt = 2 * 1 / cos(b * R) / a; if (a > 0 && tt < best[1]) best = [b, tt]; } ug('discesa a base fissa: 45° + arctan(μ)/2', 45 + Math.atan(0.3) / R / 2, best[0], 1e-3);
 // corpi sovrapposti: attrito necessario dal sistema a1 = a2
 [1, 2].forEach(function (c) { var m1 = 1, m2 = 3, FF = U('corpi-sovrapposti', { c: c, m1: m1, m2: m2, F: 1, ms: 0.4, md: 0.3 })[0], x = c === 1 ? lin([[m1, -1], [m2, 1]], [0, FF]) : lin([[m1, 1], [m2, -1]], [FF, 0]); ug('sovrapposti, caso ' + c + ': al limite serve proprio μₛm₁g', x[1], 0.4 * m1 * g, 1e-9);
  u = U('corpi-sovrapposti', { c: c, m1: m1, m2: m2, F: FF + 5, ms: 0.4, md: 0.3 }); ug('sovrapposti, caso ' + c + ': somma delle forze', m1 * u[1] + m2 * u[2], FF + 5, 1e-9); t('sovrapposti, caso ' + c + ': il corpo tirato va più forte', c === 1 ? u[2] > u[1] : u[1] > u[2]); });
 ug('corda: dT/dθ = μT', eq('corda-cilindro', 'b', { a: 100, mu: 0.3, th: 4 }), sim(function (_, y) { return [0.3 * y[0]]; }, [100], 4)[0], 1e-9);
 var y = sim(function (_, y) { return [y[1], g - 2.5 * y[1]]; }, [0, 0], 0.7); u = U('caduta-viscosa', { m: 0.2, b: 0.5, t: 0.7 }); ug('caduta viscosa: v', u[0], y[1]); ug('caduta viscosa: y', u[3], y[0]);
 y = sim(function (_, y) { return [y[1], g * (1 - y[1] * y[1] / 1600)]; }, [0, 0], 5); u = U('caduta-quadratica', { V: 40, t: 5 }); ug('caduta quadratica: v', u[0], y[1]); ug('caduta quadratica: y', u[1], y[0]);
 u = U('resistenza-aria', { m: 80, c: 1, r: 1.2, S: 0.7 }); ug('velocità limite: resistenza = peso', 0.5 * 1.2 * 0.7 * u[0] * u[0], 80 * g, 1e-9);
 var r = N.rk4(function (_, y) { return [-0.5 * y[0], g - 0.5 * y[1]]; }, [20, 0], 0, 6, 60000), mn = [1e9, 0]; r.y.forEach(function (q, i) { var v = Math.hypot(q[0], q[1]); if (v < mn[0]) mn = [v, r.t[i]]; }); u = U('lancio-viscoso', { m: 0.1, c: 0.05, v0: 20, t: 2 }); ug('lancio viscoso: minimo', u[2], mn[0], 1e-6); ug('lancio viscoso: istante', u[3], mn[1], 1e-3); ug('lancio viscoso: V_y', u[1], r.y[20000][1], 1e-6);
 y = ev(function (_, y) { return [y[1], g * sin(5 * R) - 0.25 / 80 * y[1] * y[1]]; }, [0, 5], 1e-3, function (_, y) { return y[0] >= 500; }); ug('discesa con aria', U('discesa-con-aria', { m: 80, k: 0.25, a: 5 * R, L: 500, v0: 5 })[0], y.y[1], 1e-6);
 // curva con attrito: N e f dal sistema, poi |f| = μN ai due estremi
 u = U('curva-con-attrito', { th: 0.5, mu: 0.3, R: 40 }); [[u[0], 1], [u[2], -1]].forEach(function (c) { var x = lin([[cos(0.5), -sin(0.5)], [sin(0.5), cos(0.5)]], [g, c[0] * c[0] / 40]); ug('curva con attrito: f = ' + (c[1] > 0 ? '+' : '−') + 'μN al limite', x[1], c[1] * 0.3 * x[0], 1e-9); });
 u = U('curva-con-attrito', { th: 30 * R, mu: 0.5, R: 0.0981 }); t('imbuto della scheda: ω tra 2,45 e 12,3 rad/s', near(u[1], 12.3, 5e-3) && near(u[3], 2.45, 5e-3), u.join(' '));
 u = U('pendolo-conico', { L: 1.3, th: 0.7, m: 2 }); ug('pendolo conico: verticale', u[2] * cos(0.7), 2 * g, 1e-9); ug('pendolo conico: orizzontale', u[2] * sin(0.7), 2 * u[0] * u[0] * 1.3 * sin(0.7), 1e-9);
 // perlina: minimo dell'energia efficace −ω²R² sin²θ/2 + gR(1 − cos θ)
 best = [0, 1e9]; for (b = 0; b <= 180; b += 0.01) { var e = -0.5 * 25 * Math.pow(0.8 * sin(b * R), 2) - g * 0.8 * cos(b * R); if (e < best[1]) best = [b, e]; } ug('anello rotante (minimo di energia)', U('anello-rotante', { R: 0.8, w: 5 })[0], best[0], 1e-3);
 u = U('anello-rotante', { R: 0.8, w: 2 }); t('anello lento: resta in fondo', u[0] === 0);
 u = U('eulero', { n: 2, c: 0.1, t: 0.0005, N: 4000 }); ug('Eulero converge (quadratica)', u[0], u[1], 1e-3); y = sim(function (_, y) { return [g - 0.1 * y[0] * y[0]]; }, [0], 2); ug('valore esatto di confronto', u[1], y[0], 1e-8);
 y = ev(function (_, y) { return [-0.5 * g * 0.6]; }, [3], 1e-3, function (_, y) { return y[0] <= 0; }); ug('nastro: arresto relativo (componente)', U('trascinamento-nastro', { u: 3, v: 4, mu: 0.5 })[0], y.t, 1e-6);
 ug('forza apparente: tan', Math.tan(eq('forza-apparente', 'th', { A: 2 })), 2 / g, 1e-9);
})();
// --- blocco 5
(function () {
 ug('lavoro della molla (Simpson)', U('lavoro-molla', { k: 200, a: 0.1, b: 0.3 })[0], simpson(function (x) { return -200 * x; }, 0.1, 0.3), 1e-9);
 [[3, 2.5], [2, -1], [2, -2], [1.5, 0]].forEach(function (c) { ug('F = axⁿ, n = ' + c[1], U('lavoro-potenza-x', { a: c[0], n: c[1], x1: 0.5, x2: 2 })[0], simpson(function (x) { return c[0] * Math.pow(x, c[1]); }, 0.5, 2), 1e-7); });
 var y = ev(function (_, y) { return [y[1] / 2, -0.2 * y[1] * y[1] / 2]; }, [0, 5], 1e-4, function (_, y) { return y[0] >= PI; }), u = U('attrito-in-curva', { v0: 5, mu: 0.2, f: PI, R: 2 }); ug('guida curva: v', u[0], y.y[1], 1e-7); ug('guida curva: t', u[1], y.t, 1e-7);
 y = ev(function (_, y) { return [y[1], 6 / y[1]]; }, [0, 2], 1e-4, function (_, y) { return y[1] >= 6; }); u = U('potenza-costante', { m: 1000, P: 6000, v0: 2, v: 6 }); ug('potenza costante: t', u[0], y.t, 1e-6); ug('potenza costante: s', u[1], y.y[0], 1e-6);
 u = U('potenza-costante', { m: 2.0571e6, P: 1.5e6, v0: 10, v: 25 }); t('locomotiva: 6 min e 6,69 km', near(u[0], 360, 1e-3) && near(u[1], 6690, 2e-3), u.join(' '));
 var v = U('salita-discesa-potenza', { a: 30, b: 60 })[0], x = lin([[Math.pow(30, 3), 30], [Math.pow(60, 3), -60]], [1, 1]); ug('potenza in piano = quella di salita e discesa', x[0] * v * v * v, 1, 1e-9);
 u = U('konig', { a: 2, b: 1, u: 2, w: -1 }); ug('König: somma', u[0] + 1.5 * u[1] * u[1], u[2], 1e-12);
 // molla: si integra il moto vero con attrito fino all'arresto
 y = ev(function (_, y) { return [y[1], g - 4900 / 2000 - (y[0] > 5.33 ? 150000 / 2000 * (y[0] - 5.33) : 0)]; }, [0, 1e-9], 1e-4, function (t, y) { return t > 0.1 && y[1] <= 0; }); u = U('molla-caduta', { m: 2000, d: 5.33, k: 150000, f: 4900 }); ug('ascensore sulla molla: compressione', u[0], y.y[0] - 5.33, 1e-4); ug('ascensore: 8,86 m/s', u[1], 8.86, 1e-3);
 u = U('molla-caduta', { m: 2, d: 0.4, k: 500, f: 0 }); ug('ampiezza dopo la caduta sul piatto', u[3], sq(Math.pow(2 * g / 500, 2) + 2 * 2 * g * 0.4 / 500), 1e-9);
 var h = 1, s = 1, T = sq(2 / g); for (var i = 0; i < 4000; i++) { h *= 0.95; s += 2 * h; T += 2 * sq(2 * h / g); } u = U('rimbalzi', { H: 1, q: 0.95, n: 3 }); ug('rimbalzi: strada (somma)', u[0], s, 1e-9); ug('rimbalzi: tempo (somma)', u[1], T, 1e-9); ug('rimbalzi: quota', u[2], 0.95 * 0.95 * 0.95, 1e-12);
 // equilibri: casi noti e casi casuali contro la derivata numerica
 function E(a, b, c, d) { return F('equilibri').fn({ a: a, b: b, c: c, d: d, x: 0.7 }).slice(1).map(function (r) { return typeof r === 'string' ? r : r[1] + ' ' + r[2]; }).join(' | '); }
 t('U = x⁴ − 2x²', /^equilibrio stabile .*x = −1 m \| equilibrio instabile x = 0 m \| equilibrio stabile .*x = 1 m$/.test(E(1, 0, -2, 0)), E(1, 0, -2, 0));
 t('U = x³: flesso in 0', /flesso/.test(E(0, 1, 0, 0)), E(0, 1, 0, 0)); t('U = 3x: nessun equilibrio', /Nessun/.test(E(0, 0, 0, 3))); t('U = x⁴: minimo anche con U″ = 0', /^equilibrio stabile x = 0 m$/.test(E(1, 0, 0, 0)), E(1, 0, 0, 0)); t('U = −x²: instabile', /^equilibrio instabile x = 0 m$/.test(E(0, 0, -1, 0)), E(0, 0, -1, 0));
 t('U = x⁴/4 − 2x³/3 + x²/2: flesso in 1', /stabile .*x = 0 m \| equilibrio né.*x = 1 m/.test(E(0.25, -2 / 3, 0.5, 0)), E(0.25, -2 / 3, 0.5, 0));
 [[1, 2, -3, -4], [-1, 0.5, 2, 0.3], [0, 1, -3, 1], [0, 0, 2, -5], [2, -7, 1, 3]].forEach(function (p) { var out = F('equilibri').fn({ a: p[0], b: p[1], c: p[2], d: p[3], x: 0.7 }).slice(1), pr = [], f1 = function (x) { return 4 * p[0] * x * x * x + 3 * p[1] * x * x + 2 * p[2] * x + p[3]; }; for (var x = -20; x < 20; x += 0.00137) if (f1(x) * f1(x + 0.00137) < 0) pr.push([x, f1(x) < 0]); t('equilibri di ' + p.join(', '), out.length === pr.length && out.every(function (r, i) { return abs(parseFloat(r[2].slice(4).replace('−', '-').replace(',', '.')) - pr[i][0]) < 0.01 * Math.max(1, abs(pr[i][0])) && (/equilibrio stabile/.test(r[1]) === pr[i][1]); }), out.map(function (r) { return r[1] + r[2]; }).join(' ')); });
 // pendolo
 var L = 1.2, r = ev(function (_, y) { return [y[1], -g / L * sin(y[0])]; }, [1.1, 0], 1e-4, function (_, y) { return y[0] <= 0.4; }); u = U('pendolo', { L: L, a: 1.1, th: 0.4, m: 2 }); ug('pendolo: v', u[0], abs(r.y[1]) * L, 1e-6); ug('pendolo: T', u[1], 2 * (g * cos(0.4) + r.y[1] * r.y[1] * L), 1e-6);
 r = ev(function (_, y) { return [y[1], (-g * sin(y[0]) + 4 * cos(y[0])) / L]; }, [0, 1e-9], 1e-4, function (t, y) { return t > 0.1 && y[1] <= 0; }); u = U('pendolo-vento', { m: 1, F: 4, L: L }); ug('pendolo col vento: angolo', u[1] * R, r.y[0], 1e-6); ug('pendolo col vento: altezza', u[0], L * (1 - cos(r.y[0])), 1e-6);
 // giro della morte: guida circolare, distacco dove N = 0
 function giro(h) { return ev(function (_, y) { return [y[1], -g * sin(y[0])]; }, [0, sq(2 * g * h)], 1e-4, function (_, y) { return y[1] * y[1] + g * cos(y[0]) <= 0 || y[0] >= PI || y[1] <= 0; }); }
 t('giro della morte: 2,501R basta, 2,499R no', giro(2.501).y[0] >= PI - 1e-3 && giro(2.499).y[0] < PI - 1e-3); ug('giro della morte: distacco con h = 2R', U('giro-morte-energia', { R: 1, h: 2, m: 1 })[1], giro(2).y[0] / R - 90, 1e-5);
 u = U('giro-morte-energia', { R: 1, h: 3, m: 2 }); ug('fondo − cima = 6mg', u[2] - u[1], 12 * g, 1e-9);
 [0, 1.5].forEach(function (v0) { r = ev(function (_, y) { return [y[1], g * sin(y[0])]; }, [1e-7, Math.max(v0, 1e-7)], 1e-4, function (_, y) { return g * cos(y[0]) - y[1] * y[1] <= 0; }); ug('cupola liscia, v₀ = ' + v0, U('distacco-cupola', { R: 1, v0: v0 })[0], r.y[0] / R, 1e-5); });
 r = ev(function (_, y) { return [y[1], g * y[0]]; }, [0.2, 0], 1e-4, function (_, y) { return y[0] >= 1; }); u = U('catena-tavolo', { L: 1, d: 0.2 }); ug('catena: v', u[0], r.y[1], 1e-6); ug('catena: t', u[1], r.t, 1e-6);
 r = N.rk4(function (_, y) { var f = 100 * (y[2] - y[0]); return [y[1], f / 2, y[3], -f / 3]; }, [0, 1, 0, 0], 0, 2, 20000); var mx = 0; r.y.forEach(function (q) { mx = Math.max(mx, abs(q[2] - q[0])); }); ug('due masse e molla: deformazione massima', U('molla-tra-due-masse', { a: 2, b: 3, k: 100, v: 1 })[0], mx, 1e-6);
 r = N.rk4(function (_, y) { var f = 100 * (y[2] - y[0]); return [y[1], f / 2, y[3], (6 - f) / 3]; }, [0, 0, 0, 0], 0, 2, 20000); mx = 0; r.y.forEach(function (q) { mx = Math.max(mx, q[2] - q[0]); }); ug('forza costante su una massa: 2Fμ/(k m)', 2 * 6 / 100 * (6 / 5) / 3, mx, 1e-6);
 ug('velocità di fuga da GM', eq('velocita-di-fuga', 'v', { a: U('u-gravitazionale', { M: 5.972e24, m: 1, r: 6.371e6 })[2], R: 6.371e6 }), sq(2 * 6.674e-11 * 5.972e24 / 6.371e6), 1e-9);
})();
// --- blocco 6
(function () {
 function cons(nome, a, b, u, w, p, q, e) { ug(nome + ': P', a * p + b * q, a * u + b * w, 1e-9); ug(nome + ': velocità relativa', q - p, e * (u - w), 1e-9); }
 var u = U('urto-elastico', { a: 1.3, b: 2.1, u: 4, w: -3 }); cons('urto elastico', 1.3, 2.1, 4, -3, u[0], u[1], 1); ug('urto elastico: K', 1.3 * u[0] * u[0] + 2.1 * u[1] * u[1], 1.3 * 16 + 2.1 * 9, 1e-9);
 u = U('urto-restituzione', { a: 1.3, b: 2.1, u: 4, w: -3, e: 0.6 }); cons('urto con e = 0,6', 1.3, 2.1, 4, -3, u[0], u[1], 0.6); ug('ΔK', u[2], (1.3 * (u[0] * u[0] - 16) + 2.1 * (u[1] * u[1] - 9)) / 2, 1e-9);
 u = U('urto-anelastico', { a: 2, b: 1, u: 6, w: 0 }); ug('anelastico: 12 J', u[1], 12, 1e-9);
 [[1, 2, 1], [3, 1, 0.3], [1, 1, 0.5], [1, 5, 2.5]].forEach(function (c) { u = U('urto-2d-elastico', { a: c[0], b: c[1], v: 10, t: c[2] }); var p2 = u[2] * R; ug('urto 2D ' + c + ': Px', c[0] * u[0] * cos(c[2]) + c[1] * u[1] * cos(p2), 10 * c[0], 1e-9); ug('Py', c[0] * u[0] * sin(c[2]), c[1] * u[1] * sin(p2), 1e-9); ug('K', c[0] * u[0] * u[0] + c[1] * u[1] * u[1], c[0] * 100, 1e-9); });
 u = U('urto-2d-anelastico', { a: 1000, u: 20, b: 1500, w: 10 }); ug('incrocio: 36,9°', u[1], 36.8699, 1e-5);
 // zattera: si simula l'uomo che cammina con forza qualsiasi
 var y = sim(function (t, y) { var f = 50 * sin(2 * PI * t); return [y[1], f / 80, y[3], -f / 320]; }, [0, 0, 0, 0], 1); ug('zattera: rapporto degli spostamenti', U('zattera', { m: 80, M: 320, L: y[0] - y[2] })[0], y[2], 1e-9);
 // esplosione: si segue m2 fino a terra
 var vx = 7, vy = 12, Rg = 2 * vx * vy / g, tt = vy / g; ug('esplosione: caduta di m₂', U('esplosione', { R: Rg, a: 2, b: 3 })[0], vx * tt + vx * 5 / 3 * tt, 1e-9);
 var r = ev(function (_, y) { return [2000 * 10 / y[1] - g, -10]; }, [0, 400], 1e-3, function (_, y) { return y[1] <= 100; }); ug('razzo in verticale', eq('razzo', 'd', { u: 2000, a: 400, b: 100, t: 30 }), r.y[0], 1e-7);
 y = sim(function (_, y) { return [100 * 30 / (100 + y[0])]; }, [0], 5); u = U('massa-raccolta', { M: 100, k: 1, v0: 30, t: 5 }); ug('nube: x', u[0], y[0], 1e-8); ug('nube: v', u[1], 3000 / (100 + y[0]), 1e-8);
 // corda: N = Mg − dP/dt(verso il basso) con P = λ(L − x)gt
 var P = function (t) { return 2 * (1 - g * t * t / 2) * g * t; }, t0 = 0.3, h = 1e-5; ug('corda sulla bilancia', U('corda-bilancia', { m: 2, L: 1, x: g * t0 * t0 / 2 })[0], 2 * g - (P(t0 + h) - P(t0 - h)) / 2 / h, 1e-6);
 u = U('salita-su-carrello', { m: 1, M: 3, v: 4 }); ug('carrello: energia al massimo', g * u[0] + 2 * u[1] * u[1], 8, 1e-9); ug('carrello: fine P', u[2] + 3 * u[3], 4, 1e-9); ug('carrello: fine K', u[2] * u[2] + 3 * u[3] * u[3], 16, 1e-9);
 u = U('rinculo', { m: 0.5, M: 10, u: 100 }); ug('rinculo: v relativa', 10 * u[1], 0.5 * (100 - u[1]), 1e-9);
 var V = eq('pendolo-balistico', 'v', { m: 0.02, M: 1.5, h: 0.1 }); ug('pendolo balistico in due stadi', Math.pow(0.02 * V / 1.52, 2) / 2 / g, 0.1, 1e-9);
 // centri di massa delle figure con integrali
 ug('cono', U('cm-figure', { c: 1, h: 2 })[0], simpson(function (z) { return z * Math.pow(1 - z / 2, 2); }, 0, 2) / simpson(function (z) { return Math.pow(1 - z / 2, 2); }, 0, 2), 1e-9);
 ug('triangolo', U('cm-figure', { c: 2, h: 2 })[0], simpson(function (z) { return z * (1 - z / 2); }, 0, 2) / simpson(function (z) { return 1 - z / 2; }, 0, 2), 1e-9);
 ug('semisfera', U('cm-figure', { c: 3, h: 2 })[0], simpson(function (z) { return z * (4 - z * z); }, 0, 2) / simpson(function (z) { return 4 - z * z; }, 0, 2), 1e-9);
 ug('semidisco', U('cm-figure', { c: 4, h: 1 })[0], simpson(function (a) { return sin(a) * cos(a) * cos(a); }, 0, PI / 2) / simpson(function (a) { return cos(a) * cos(a); }, 0, PI / 2), 1e-9);
 ug('guscio semisferico', U('cm-figure', { c: 5, h: 1 })[0], simpson(function (a) { return sin(a) * cos(a); }, 0, PI / 2) / simpson(function (a) { return cos(a); }, 0, PI / 2), 1e-9);
 ug('semicirconferenza', U('cm-figure', { c: 6, h: 1 })[0], simpson(sin, 0, PI) / PI, 1e-9);
})();
// --- blocco 7
(function () {
 var att = { 1: 1, 2: simpson(function (r) { return 2 * r * r * r; }, 0, 1), 3: simpson(function (z) { return 0.75 * (1 - z * z) * (1 - z * z) / 2; }, -1, 1), 4: simpson(function (z) { return 0.5 * (1 - z * z); }, -1, 1), 5: simpson(function (x) { return x * x; }, -0.5, 0.5), 6: simpson(function (x) { return x * x; }, 0, 1), 7: simpson(function (a) { return 4 / PI * Math.pow(sin(a), 2) * Math.pow(cos(a), 2); }, -PI / 2, PI / 2) / 2, 8: 2 * simpson(function (x) { return x * x; }, -0.5, 0.5), 9: 1.5 };
 for (var c in att) ug('momento d’inerzia ' + c + ' (integrale)', U('momenti-inerzia', { c: +c, m: 3, r: 2 })[0], 12 * att[c], 1e-6);
 // disco forato: somma su una griglia
 var n = 1200, s = 0, sx = 0, si = 0; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { var x = -1 + (2 * i + 1) / n, y = -1 + (2 * j + 1) / n; if (x * x + y * y > 1 || (x - 0.3) * (x - 0.3) + y * y < 0.16) continue; s++; sx += x; si += x * x + y * y; } var u = U('disco-forato', { m: 2, R: 1, r: 0.4, d: 0.3 }); ug('disco forato: I_O', u[1], 2 * si / s, 1e-3); ug('disco forato: centro', u[2], -sx / s, 1e-2); ug('disco forato: I_cm', u[0], 2 * (si / s - sx * sx / s / s), 1e-3);
 function b(c) { return { 2: 0.5, 3: 1, 5: 0 }[c]; }
 [2, 3, 5].forEach(function (c) { var B = b(c) * 2, x = lin([[1, 1], [B, -1]], [g, 0]); u = U('massa-su-carrucola', { m: 1, M: 2, c: c }); ug('massa su carrucola ' + c, u[0], x[0], 1e-9); t('tensione ' + c, abs(u[1] - x[1]) < 1e-9);
  x = lin([[3, 1, 0], [B, -1, 1], [1, 0, -1]], [3 * g, 0, -g]); u = U('atwood-massa', { m1: 3, m2: 1, M: 2, c: c }); ug('Atwood pesante ' + c + ': a', u[0], x[0], 1e-9); ug('T₁', u[1], x[1], 1e-9); ug('T₂', u[2], x[2], 1e-9);
  x = lin([[2, -1, 0], [B, 1, -1], [3, 0, 1]], [-0.3 * 2 * g, 0, 3 * g]); u = U('tavolo-carrucola-massa', { m1: 2, m2: 3, M: 2, c: c, mu: 0.3 }); ug('tavolo e carrucola ' + c + ': a', u[0], x[0], 1e-9); ug('T₁', u[1], x[1], 1e-9); ug('T₂', u[2], x[2], 1e-9); });
 var z = sim(function (_, y) { return [y[1], (g - 0.5 * y[1]) / 2]; }, [0, 0], 3); u = U('carrucola-aria', { m: 1, M: 2, c: 2, k: 0.5, t: 3 }); ug('carrucola con aria: v', u[0], z[1]); ug('carrucola con aria: y', u[1], z[0]);
 // due rulli: a, T, A1 = α1R1, A2 = α2R2
 var q = lin([[2, 1, 0, 0], [0, -1, 1.5, 0], [0, -1, 0, 1], [1, 0, -1, -1]], [2 * g, 0, 0, 0]); u = U('due-rulli', { M: 3, m: 2 }); ug('due rulli: a', u[0], q[0], 1e-9); ug('due rulli: T', u[1], q[1], 1e-9);
 z = sim(function (_, y) { return [y[1], g * (0.4 + 2 * y[0]) / 3]; }, [0, 0], 0.5); ug('corda che scorre', U('corda-che-scorre', { l: 1, a: 1.2, b: 0.8, M: 2, t: 0.5 })[0], z[0], 1e-8); q = ev(function (_, y) { return [y[1], g * (0.4 + 2 * y[0]) / 3]; }, [0, 0], 1e-3, function (_, y) { return y[0] >= 0.8; }); ug('corda che scorre: fine', U('corda-che-scorre', { l: 1, a: 1.2, b: 0.8, M: 2, t: 0.5 })[2], q.t, 1e-7);
 q = lin([[1, 1], [0, 4]], [30 * g, 10 * g * 2 + 20 * g * 1]); u = U('due-appoggi', { M: 10, m: 20, L: 4, x: 1 }); ug('due appoggi: N₁', u[0], q[0], 1e-9); ug('due appoggi: N₂', u[1], q[1], 1e-9);
 // scala: N1, f, N2 dai momenti rispetto alla cima
 var a = 1.1; q = lin([[1, 0, 0], [0, 1, -1], [cos(a), -sin(a), 0]], [80 * g, 0, 10 * g * cos(a) / 2 + 70 * g * 0.2 * cos(a)]); u = U('scala', { m: 10, M: 70, k: 0.8, a: a }); ug('scala: f', u[1], q[1], 1e-9); ug('scala: μ minimo', u[0], q[1] / q[0], 1e-9);
 u = U('trasferimento-carico', { m: 200, L: 1.4, H: 0.7, a: 5 }); ug('frenata: momenti nulli rispetto al cm', (u[0] - u[1]) * 0.7, 1000 * 0.7, 1e-9); ug('frenata: verticale', u[0] + u[1], 200 * g, 1e-9);
 u = U('scivola-o-ribalta', { m: 100, b: 1, y: 1, mu: 0.8 }); t('cubo: si ribalta', /ribalta prima/.test(u[3]) && near(u[2], 784.8)); t('spinta in basso: scivola', /^Scivola/.test(U('scivola-o-ribalta', { m: 100, b: 1, y: 0.4, mu: 0.8 })[3]));
 // aste: moto integrato da τ = Iα
 var L = 1.3, r = ev(function (_, y) { return [y[1], -1.5 * g * sin(y[0]) / L]; }, [1.4, 0], 1e-4, function (_, y) { return y[0] <= 0.3; }); u = U('asta-incernierata', { L: L, a: 1.4, th: 0.3 }); ug('asta incernierata: ω', u[1], abs(r.y[1]), 1e-6); ug('asta incernierata = corpo incernierato', U('corpo-incernierato', { m: 2, I: 2 * L * L / 3, d: L / 2, a: 1.4, th: 0.3 })[0], abs(r.y[1]), 1e-6);
 function cade(cond) { return ev(function (_, y) { return [y[1], 1.5 * g * sin(y[0]) / L]; }, [1e-5, 1e-5], 1e-4, cond); }
 r = cade(function (_, y) { return g * cos(y[0]) - y[1] * y[1] * L / 2 <= 0; }); ug('tuffatore: distacco a 53,13°', r.y[0] / R, 53.130102, 1e-5);
 function nv(y) { var al = 1.5 * g * sin(y[0]) / L; return g - L / 2 * (sin(y[0]) * al + cos(y[0]) * y[1] * y[1]); } r = cade(function (_, y) { return y[0] >= 0.9; }); u = U('asta-che-cade', { L: L, th: r.y[0] }); ug('asta che cade: N verticale', u[3], nv(r.y) / g, 1e-5); ug('asta che cade: spinta lungo l’asta', u[2], cos(r.y[0]) - r.y[1] * r.y[1] * L / 2 / g, 1e-5); ug('N verticale nulla per cos θ = 1/3', U('asta-che-cade', { L: L, th: Math.acos(1 / 3) })[3] + 1, 1, 1e-9);
 // asta conica: equilibrio dei momenti con l'integrale della centrifuga
 var w = 6; u = U('asta-conica', { L: L, w: w }); var th = u[0] * R; ug('asta conica: momenti', simpson(function (s) { return w * w * s * sin(th) * s * cos(th) / L; }, 0, L), g * L / 2 * sin(th), 1e-9);
 // scala che scivola: α̈ = −(3g/2L)cos α; reazione del muro = m ẍ_cm con x = (L/2)cos α
 r = ev(function (_, y) { return [y[1], -1.5 * g * cos(y[0]) / 3]; }, [1.0471975512, 0], 1e-4, function (t, y) { var al = -1.5 * g * cos(y[0]) / 3; return t > 0.01 && -(sin(y[0]) * al + cos(y[0]) * y[1] * y[1]) <= 0; }); u = U('scala-che-scivola', { L: 3, a: 1.0471975512 }); ug('scala: distacco dal muro', u[0], r.y[0] / R, 1e-5); ug('scala: v del centro', u[1], abs(r.y[1]) * 1.5, 1e-5); ug('scala: v orizzontale', u[2], abs(r.y[1]) * 1.5 * sin(r.y[0]), 1e-5);
 // asta su piano liscio: N dai momenti rispetto al cm; y = (L/2)cos θ
 r = ev(function (_, y) { var s = sin(y[0]), c = cos(y[0]), al = (L / 2 * s * (g - L / 2 * c * y[1] * y[1])) / (L * L / 12 + L * L / 4 * s * s); return [y[1], al]; }, [1e-5, 1e-5], 1e-4, function (_, y) { return y[0] >= 1.2; }); ug('asta su piano liscio: ω', U('asta-piano-liscio', { L: L, th: r.y[0] })[0], r.y[1], 1e-5);
 z = sim(function (_, y) { return [y[1], -0.5 * y[1]]; }, [0, 10], 2); u = U('alfa-catena', { w0: 10, k: 0.5, t: 2 }); ug('α = −kω: ω', u[0], z[1]); ug('α = −kω: θ', u[1], z[0]);
 r = ev(function (_, y) { return [y[1], -sq(Math.max(0, y[1]))]; }, [0, 9], 1e-4, function (_, y) { return y[1] <= 1e-7; }); ug('freno ∝ √ω: ω media = ω₀/3', r.y[0] / r.t, 3, 1e-3);
})();
// --- blocco 8
(function () {
 var B = { 1: 0.4, 2: 0.5, 3: 1, 4: 2 / 3, 5: 0 }, u, x;
 [1, 2, 3, 4].forEach(function (c) { var b = B[c], th = 0.5;
  // incognite a, f (rotolamento: f = βma)
  x = lin([[2, 1], [b * 2, -1]], [2 * g * sin(th), 0]); u = U('rotolamento-piano', { c: c, th: th, L: 3, m: 2 }); ug('rotola sul piano ' + c + ': a', u[0], x[0], 1e-9); ug('f', u[2], x[1], 1e-9); ug('μ minimo', u[1], x[1] / (2 * g * cos(th)), 1e-9);
  ug('energia = dinamica ' + c, U('energia-rotolamento', { c: c, h: 3 * sin(th), m: 2 })[0], u[3], 1e-9);
  // tirato: F − f = ma; F y + f R = βmRa (f contraria a F)
  x = lin([[2, 1], [b * 2, -1]], [6, 6 * 0.3]); u = U('rotolamento-tirato', { c: c, m: 2, F: 6, k: 0.3 }); ug('tirato ' + c + ': a', u[0], x[0], 1e-9); ug('tirato: |f|', u[1], abs(x[1]), 1e-9);
  // yo-yo: mg − T = ma, T r = βmR² a/r
  x = lin([[2, 1], [b * 2 * 9, -1]], [2 * g, 0]); u = U('yo-yo', { c: c, m: 2, R: 0.06, r: 0.02 }); ug('yo-yo ' + c, u[0], x[0], 1e-9); ug('yo-yo T', u[1], x[1], 1e-9);
  // slitta: aM, am, f (f in avanti su m), rotazione: f = βm(aM − am) se F sulla slitta
  x = lin([[2, 0, 1], [0, 1, -1], [b, -b, -1]], [8, 0, 0]); u = U('slitta', { s: 1, c: c, m: 1, M: 2, F: 8 }); ug('slitta ' + c + ': aM', u[0], x[0], 1e-9); ug('slitta: am', u[1], x[1], 1e-9); ug('slitta: f', u[2], x[2], 1e-9);
  x = lin([[2, 0, -1], [0, 1, 1], [-b, b, -1]], [0, 8, 0]); u = U('slitta', { s: 2, c: c, m: 1, M: 2, F: 8 }); ug('slitta, F sul corpo ' + c + ': aM', u[0], x[0], 1e-9); ug('slitta: am', u[1], x[1], 1e-9); ug('slitta: f', u[2], x[2], 1e-9);
 });
 [1, 2, 3, 4, 5].forEach(function (c) { var b = B[c], a = 0.6, S = sin(a), C = cos(a);
  // cuneo: A, ar, N, f (f su per il piano). Corpo: ax = A − ar C = (−N S + f C)/m ; ay = −ar S = (N C + f S)/m − g ; f = βm ar ; M A = N S − f C
  x = lin([[2, 0, -S, C], [1.5, -1.5 * C, S, -C], [0, -1.5 * S, -C, -S], [0, 1.5 * b, 0, -1]], [0, 0, -1.5 * g, 0]); u = U('cuneo-rotolamento', { c: c, m: 1.5, M: 2, a: a }); ug('cuneo con rotolamento ' + c + ': A', u[0], x[0], 1e-9); ug('a relativa', u[1], x[1], 1e-9);
  // giro della morte e distacco: energia con β, contatto dalla radiale
  var Rr = 0.9; function gir(h) { var v2 = 2 * g * (h - 2 * Rr) / (1 + b); return v2 / Rr - g; } var h = U('giro-morte-rotolando', { c: c, R: 1, r: 0.1 })[0]; t('giro della morte rotolando ' + c, abs(gir(h)) < 1e-9);
  var q = ev(function (_, y) { return [y[1], g * sin(y[0]) / 1.1 / (1 + b)]; }, [1e-7, 1e-7], 2e-4, function (_, y) { return g * cos(y[0]) - y[1] * y[1] * 1.1 <= 0; }); ug('distacco rotolando ' + c, U('distacco-rotolando', { c: c, R: 1, r: 0.1 })[0], q.y[0] / R, 1e-5); });
 ug('cuneo: β = 0 come nel Blocco 3', U('cuneo-rotolamento', { c: 5, m: 1, M: 2, a: 0.5 })[0], U('cuneo-mobile', { m: 1, M: 2, a: 0.5 })[0], 1e-12);
 ug('cuneo: formula del compitino (sfera)', U('cuneo-rotolamento', { c: 1, m: 1, M: 2, a: 0.5 })[0], 5 * g * sin(0.5) * cos(0.5) / (7 * 3 - 5 * cos(0.5) * cos(0.5)), 1e-12);
 // tavola su rulli: a, ar, f1 (tavola-rullo), f2 (rullo-piano); v rullo = v/2, α R = ar
 var m = 1, M = 4, s = sin(0.5) * g; x = lin([[1, -2, 0, 0], [m, 0, 2, 0], [0, M, -1, 1], [0, M / 2, -1, -1]], [0, m * s, M * s, 0]); u = U('tavola-rulli', { m: m, M: M, a: 0.5 }); ug('tavola su rulli: a', u[0], x[0], 1e-9); ug('rulli: a', u[1], x[1], 1e-9);
 // strisciamento
 [[1, 6, 0], [2, 0, 40], [3, 5, -30], [1, 1, 60]].forEach(function (c) { var b = B[c[0]], sg = Math.sign(c[1] - c[2] * 0.1), r = ev(function (_, y) { return [y[1], -sg * 0.2 * g, sg * 0.2 * g / b / 0.1]; }, [0, c[1], c[2]], 1e-4, function (_, y) { return sg * (y[1] - y[2] * 0.1) <= 0; }); u = U('striscia-poi-rotola', { c: c[0], v0: c[1], w0: c[2], R: 0.1, mu: 0.2, m: 5 }); t('striscia poi rotola ' + c, near(u[0], r.y[1], 1e-6) && near(u[1], r.t, 1e-6) && near(u[2], r.y[0], 1e-5), u.join(' ') + ' / ' + r.y + ' ' + r.t); ug('energia dissipata', u[3], 2.5 * (c[1] * c[1] + b * 0.01 * c[2] * c[2] - u[0] * u[0] * (1 + b)), 1e-9); });
 u = U('colpo-di-stecca', { J: 0.34, m: 0.17, k: 1.8 }); ug('stecca a 9R/5: 9v₀/7', u[0], 9 / 7 * u[1], 1e-9); ug('stecca = strisciamento', U('striscia-poi-rotola', { c: 1, v0: u[1], w0: u[2] / 0.03, R: 0.03, mu: 0.2, m: 0.17 })[0], u[0], 1e-9);
 var r = ev(function () { return [-2 * 1 / (2 * 0.2), 2 * 1 / (1 * 0.1)]; }, [30, 0], 1e-4, function (_, y) { return y[0] * 0.2 <= y[1] * 0.1; }); u = U('dischi-a-contatto', { w: 30, a: 2, R: 0.2, b: 1, r: 0.1 }); ug('dischi a contatto: ω₁', u[0], r.y[0], 1e-6); ug('dischi a contatto: ω₂', u[1], r.y[1], 1e-6);
 u = U('attrito-su-faccia', { m: 1, R: 0.2, mu: 0.3, w: 20 }); ug('disco sulla faccia: τ', u[1], simpson(function (z) { return 0.3 * g / (PI * 0.04) * z * 2 * PI * z; }, 0, 0.2), 1e-9); ug('disco sulla faccia: T', u[0], 20 * 0.5 * 0.04 / u[1], 1e-9);
 var best = [0, 0]; for (var h = 0; h <= 2; h += 0.001) { var d = U('scivolo-e-volo', { c: 1, H: 2, h: h })[0]; if (d > best[1]) best = [h, d]; } u = U('scivolo-e-volo', { c: 1, H: 2, h: 1.3 }); ug('scivolo: h = H/2', best[0], 1, 2e-3); ug('scivolo: distanza massima', u[1], best[1], 1e-5); ug('scivolo: volo', u[0], sq(2 * g * 0.7 / 1.4) * sq(2 * 1.3 / g), 1e-9);
 r = ev(function (_, y) { return [60000 - 1080 * g * sin(0.05) * sq(2 * y[0] / 1120)]; }, [1e-9], 1e-4, function (_, y) { return y[0] >= 560 * 400; }); // variabile: energia cinetica
  ug('auto con ruote in salita', U('auto-con-ruote', { M: 1000, m: 20, P: 60000, v: 20, a: 0.05 })[0], r.t, 1e-5); ug('in piano: continuità', U('auto-con-ruote', { M: 1000, m: 20, P: 60000, v: 20, a: 1e-5 })[0], U('auto-con-ruote', { M: 1000, m: 20, P: 60000, v: 20, a: 0 })[0], 1e-4);
 r = ev(function (_, y) { return [y[1], -50 / y[1]]; }, [0, 20], 1e-4, function (_, y) { return y[1] <= 0.05; }); u = U('freni', { m: 1000, R: 0.3, T: 1500, P: 50000, v: 20 }); ug('freni a potenza costante: t', u[2], r.t, 1e-4); ug('freni a potenza costante: s', u[3], r.y[0], 1e-4); t('freni: soglie v₀ = 2PR/τ₀ (tempo) e 3PR/2τ₀ (spazio)', (function () { var a = U('freni', { m: 1000, R: 0.3, T: 1500, P: 50000, v: 20 }), b = U('freni', { m: 1000, R: 0.3, T: 1500, P: 50000, v: 15 }); return near(a[0], a[2]) && near(b[1], b[3]); })());
 // spoletta: F cos φ − f = ma ; f R − F r = βmR a
 x = lin([[1, 1], [0.6, -1]], [3 * cos(0.4), -3 * 0.5]); u = U('spoletta', { F: 3, m: 1, k: 0.5, b: 0.6, f: 0.4 }); ug('spoletta: a', u[0], x[0], 1e-9); ug('spoletta: μ', u[2], x[1] / (g - 3 * sin(0.4)), 1e-9); t('spoletta: a cos φ = r/R sta ferma', abs(U('spoletta', { F: 3, m: 1, k: 0.5, b: 0.6, f: PI / 3 })[0]) < 1e-12);
 [0.05, 0.079, 0.081, 0.2].forEach(function (h) { function Up(a) { return (0.08 + h) * cos(a) + 0.08 * a * sin(a); } t('corpo su cilindro, h = ' + h, (Up(0.01) > Up(0)) === (U('appoggio-curvo', { h: h, R: 0.08 })[0] === 'equilibrio stabile')); });
 ug('cicloide: rapidità media 4v/π', simpson(function (a) { return 2 * abs(sin(a / 2)); }, 0, 2 * PI) / 2 / PI, 4 / PI, 1e-9);
})();

/* ================= 5) dati impossibili ================= */
var strani = [0, -1, 1e-9, 50], cattivi = [];
D.formule.forEach(function (f) {
 if (!f.fn) return;
 f.v.forEach(function (v) {
  if (v[5] || v[3] === 'txt') return;
  strani.forEach(function (z) { var d = {}; for (var k in f.es.d) d[k] = f.es.d[k]; d[v[0]] = z; try { f.fn(d).forEach(function (u) { if (typeof u !== 'string' && (typeof u[2] === 'number' ? isNaN(u[2]) : /NaN|undefined|Infinity/.test(u[2]))) cattivi.push(f.id + ':' + v[0] + '=' + z); }); } catch (e) { if (!/[a-zà-ù]{3,}.*[.!)]$/.test(e.message) || /undefined|not a|cannot/i.test(e.message)) cattivi.push(f.id + ':' + v[0] + '=' + z + ' → ' + e.message); } });
 });
});
t('dati impossibili: messaggio, mai NaN', !cattivi.length, cattivi.slice(0, 60).join(' ; '));

/* formule nate dalle lezioni registrate */
ug('cilindro cavo: integrale', U('cilindro-cavo', { m: 3, a: 0.2, b: 0.5 })[0], simpson(function (r) { return r * r * r; }, 0.2, 0.5, 400) / simpson(function (r) { return r; }, 0.2, 0.5, 400) * 3, 1e-9);
(function () { var b = 0, tm = 1e9; for (var v = 5; v < 90; v += 0.001) { var T = 1 / v + (150 + 0.4 * v * v) / 5e4; if (T < tm) { tm = T; b = v; } } ug('crociera: minimo cercato a tappeto', U('crociera-ricarica', { P: 5e4, c: 0.4, F: 150 })[0], b, 1e-4); })();
(function () { // due corpi che si scambiano massa a piccoli passi, solo con la conservazione della quantità di moto
 var m = 5, v = 3, u = -4, F = 7, k = 0.6, dt = 1e-6, dm = k * dt; var v2 = (m * v + dm * u + F * dt) / (m + dm); ug('massa variabile che entra', U('massa-variabile', { m: m, F: F, k: k, u: u, v: v })[1], (v2 - v) / dt, 1e-5);
 v2 = (m * v - dm * u + F * dt) / (m - dm); ug('massa variabile che esce', U('massa-variabile', { m: m, F: F, k: -k, u: u, v: v })[1], (v2 - v) / dt, 1e-5); })();

/* ================= 6) pagina ================= */
Fc.scegliMat('fisica');
var ctx = { voce: function (m, id) { return m === 'fisica' && voci[id] ? { id: id } : null; }, row: function (v) { return '<div>' + v.id + '</div>'; } }, brutte = [];
D.formule.forEach(function (f) {
 var h = Fc.corpoHTML(f, ctx);
 if (/fx-err|undefined|NaN|\$|§/.test(h.replace(/Con questa v₀/g, ''))) brutte.push(f.id + ': ' + (/(fx-err">[^<]*|undefined|NaN|\$|§)/.exec(h) || [])[0]);
 if (f.der && h.indexOf('Da dove viene') < 0) brutte.push(f.id + ' der'); if (f.fig && h.indexOf('<svg') < 0) brutte.push(f.id + ' fig');
});
t('schede aperte senza errori', !brutte.length, brutte.join(' ; '));
var pag = Formulario.html(['formule', 'fisica'], ctx);
t('pagina con la cartella Fisica e 8 blocchi', /Formulario di Fisica/.test(pag) && (pag.match(/data-cart="/g) || []).length === 8);
t('rotta diretta a una formula', /id="f-urto-elastico" open/.test(Formulario.html(['formule', 'fisica', 'urto-elastico'], ctx)));
t('le altre materie restano', Fc.materie().indexOf('chimica') >= 0);
/* quesiti a risposta numerica e di teoria non collegati a nessuna scheda: solo elenco, con VERBOSE */
if (process.env.VERBOSE) { var usate = {}; D.formule.forEach(function (f) { f.voci.forEach(function (v) { usate[v] = 1; }); }); console.log('voci dei blocchi 1–8 senza scheda: ' + Object.keys(voci).filter(function (v) { return voci[v] <= 8 && !usate[v] && !/-u-/.test(v); }).join(' ')); }

console.log('formulario fisica: ' + ok + ' OK, ' + ko + ' FAIL');
process.exit(ko ? 1 : 0);
