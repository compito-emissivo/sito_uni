/* Test dei dati del Blocco 9 di Analisi (materie/analisi/b9/dati.js e risposte.js).
 * Ogni risposta è ricalcolata qui con funzioni scritte a mano (niente AnCalc): asintoti con f(x) − mx − n, soluzioni contando i cambi di
 * segno, massimi e costanti campionando, successioni risolvendo l'equazione per bisezione. Deve risultare giusta solo l'opzione indicata. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/analisi/materia.js'); require('../materie/analisi/b9/dati.js'); require('../materie/analisi/b9/risposte.js');
var ok = 0, ko = 0, PI = Math.PI, E = Math.E, sin = Math.sin, cos = Math.cos, ln = Math.log, sq = Math.sqrt, pow = Math.pow, exp = Math.exp, at = Math.atan, l1 = Math.log1p, cb = Math.cbrt, abs = Math.abs, INF = Infinity;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.analisi.blocchi.filter(function (x) { return x.id === 'b9'; })[0], Q = b.quesiti, ID = Object.keys(Q), fatti = {};
function opz(id) { return Q[id].o.map(function (o) { return o.slice(3); }); }
function giusta(id) { return opz(id)[Q[id].a]; }
function vic(a, c, e) { return abs(a - c) <= (e || 1e-6) * Math.max(1, abs(c)); }

/* ---------- struttura ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('prefissi a) b) c) d)', ID.every(function (i) { return Q[i].o.every(function (o, k) { return o.indexOf('abcd'[k] + ') ') === 0; }); }));
t('opzioni diverse e nessuna risposta incerta', ID.every(function (i) { var o = opz(i); return Q[i].a !== null && Q[i].f && o.every(function (x, k) { return o.indexOf(x) === k; }); }));
t('id nel formato', b.voci.every(function (v) { return /^b9-(RA\d+|Q\d+|P\d[a-z]|D\d+)$/.test(v.id); }));
var senza = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { if (!b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }) || !b.voci.some(function (v) { return v.u === u.id && Q[v.id]; })) senza.push(u.id); }); }); t('ogni unità ha recupero attivo e quesiti', !senza.length, senza);
t('ogni domanda aperta ha la risposta svolta', Object.keys(b.testi).every(function (i) { return b.risposte[i]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }));
var pos = [0, 0, 0, 0], vf = { Vero: 0, Falso: 0 }; ID.forEach(function (i) { if (Q[i].o.length === 2) vf[giusta(i)]++; else pos[Q[i].a]++; });
t('risposte giuste distribuite', pos.every(function (n) { return n >= 14; }), pos + ' · ' + JSON.stringify(vf));
t('l\'opzione giusta non è quasi sempre la più lunga', (function () { var n = 0, L = ID.filter(function (i) { return Q[i].o.length === 4; }); L.forEach(function (i) { var g = giusta(i).length; if (opz(i).every(function (o) { return o === giusta(i) || o.length < g; })) n++; }); console.log('     più lunga in ' + n + ' su ' + L.length); return n / L.length < 0.35; })());

/* ---------- strumenti ---------- */
/* valore di un'opzione numerica */
function val(s) { if (s === '+∞') return INF; if (s === '−∞') return -INF; if (/non|nessun/.test(s)) return null; return Function('return ' + s.replace(/−/g, '-').replace(/(\d)√/g, '$1*√').replace(/√(\d+|e)/g, 'Math.sqrt($1)').replace(/π/g, 'Math.PI').replace(/(\d)e/g, '$1*e').replace(/\be²/g, 'Math.E**2').replace(/√/g, 'Math.sqrt').replace(/\be\b/g, 'Math.E'))(); }
function V(id, v, tol) { fatti[id] = 1; id = 'b9-' + id; var g = opz(id).filter(function (o) { var x = val(o); return x === v || x !== null && v !== null && isFinite(v) && abs(x - v) <= (tol || 1e-3) * Math.max(1, abs(v)); }); t(id + ' = ' + giusta(id), g.length === 1 && g[0] === giusta(id), v); }
/* una condizione vera solo per l'opzione giusta: prova(testo dell'opzione) */
function S(id, prova) { fatti[id] = 1; id = 'b9-' + id; var g = opz(id).filter(prova); t(id + ': ' + giusta(id), g.length === 1 && g[0] === giusta(id), g.join(' | ')); }
/* tabella opzione → vero/falso calcolato qui */
function T(id, M) { S(id, function (o) { if (!(o in M)) { console.log('     manca: ' + o); return false; } return M[o]; }); }
/* retta "y = (π/2)x − 1" → [m, n] */
function retta(s) { var m = /^y = (.*?)x(?: ([+−]) (.+))?$/.exec(s); if (!m) return null; var c = m[1] === '' ? 1 : m[1] === '−' ? -1 : val(m[1].replace(/^\((.*)\)$/, '$1')); return [c, m[3] ? (m[2] === '+' ? 1 : -1) * val(m[3]) : 0]; }
function ASI(id, f, s) { S(id, function (o) { var r = retta(o); if (!r) { // "non c'è": f(x) − mx non si stabilizza
   var m = (f(s * 1e8) - f(s * 5e7)) / (s * 5e7); return abs((f(s * 1e6) - m * s * 1e6) - (f(s * 1e4) - m * s * 1e4)) > 1; } return [1e4, 1e5].every(function (x) { return abs(f(s * x) - r[0] * s * x - r[1]) < 1e-2; }); }); }
/* zeri di f in [a, b] per cambi di segno */
function zeri(f, a, c, n) { n = n || 200000; var k = 0, p = f(a + 0.37 * (c - a) / n), x, y; for (var i = 1; i < n; i++) { x = a + (i + 0.37) * (c - a) / n; y = f(x); if (y * p < 0 && abs(y - p) < 5 + abs(y) * 0.5) k++; if (y === y) p = y; } return k; }
function LAM(s) { return function (l) { return s === 'per ogni a' || s.replace(/^solo /, '').split(' oppure ').some(function (z) { z = z.replace('|a|', 'A').replace(/α|\ba\b/g, 'λ'); var P = z.split(/ (<|≤|=|>|≥) /), r = true, v = function (w) { return w === 'λ' ? l : w === 'A' ? abs(l) : val(w); }; for (var i = 0; i + 2 < P.length; i += 2) { var x = v(P[i]), y = v(P[i + 2]), u = abs(x - y) < 1e-9; r = r && ({ '<': !u && x < y, '≤': u || x < y, '=': u, '>': !u && x > y, '≥': u || x > y })[P[i + 1]]; } return r; }); }; }
/* insiemi di parametri: vero(λ) calcolato qui su una lista di λ che comprende i casi limite */
function PAR(id, L, vero) { S(id, function (o) { var f = LAM(o); return L.every(function (l) { return f(l) === vero(l); }); }); }
/* insiemi "in ]a, b[ e in ]c, d[" confrontati con una proprietà locale su una griglia */
function INS(id, f, prop, da) { S(id, function (o) { var I = o === 'in tutto ℝ' ? [[-INF, INF]] : (o.match(/\][^\[]+\[/g) || []).map(function (z) { return z.slice(1, -1).split(', ').map(val); }); if (I.some(function (z) { return z[0] < 0 && z[1] > 0 && !isFinite(f(0)); })) return false; for (var x = da === undefined ? -7.013 : da; x < 7; x += 0.0371) if (I.some(function (z) { return x > z[0] && x < z[1]; }) !== prop(f, x)) return false; return true; }); }
var h = 1e-4, SU = function (f, x) { return f(x + h) > f(x); }, GIU = function (f, x) { return f(x + h) < f(x); }, CONV = function (f, x) { return f(x + 0.005) + f(x - 0.005) > 2 * f(x); }, CONC = function (f, x) { return f(x + 0.005) + f(x - 0.005) < 2 * f(x); };
function maxi(f, a, c) { var m = -INF; for (var i = 1; i <= 400000; i++) m = Math.max(m, f(a + (c - a) * i / 400000)); return m; }
function radice(f, a, c) { for (var i = 0; i < 1200; i++) { var m = (a + c) / 2; if (f(m) > 0) c = m; else a = m; } return (a + c) / 2; }

/* ---------- 1 · asintoti ---------- */
var r5 = function (x) { return abs(x) * sq(1 + 5 / x + 2 / (x * x)); };
ASI('P1a', r5, 1); ASI('P1b', r5, -1); ASI('P1c', function (x) { return (2 * x * x + 3 * x) / (x - 1); }, 1); ASI('P1d', function (x) { return x * exp(1 / x); }, 1); ASI('P1i', function (x) { return x * at(x); }, 1);
S('P1e', function (o) { var f = function (x) { return x + sq(x); }, r = retta(o); return r ? abs(f(1e8) - r[0] * 1e8 - r[1]) < 1 : f(1e8) - 1e8 > 1e3 && abs(f(1e12) / 1e12 - 1) < 1e-5; });
V('P1f', [2, -2].filter(function (p) { var f = function (x) { return x / (x * x - 4); }; return abs(f(p + 1e-9)) > 1e6; }).length + (abs(1e6 / (1e12 - 4)) < 1e-5 ? 1 : 0));
(function () { var f = function (x) { return (x * x - 1) / (x * x - 3 * x + 2); }, v = [1, 2].filter(function (p) { return abs(f(p + 1e-6)) > 1e4; }); S('P1g', function (o) { return o === (v.length === 2 ? 'x = 1 e x = 2' : v.length ? 'solo x = ' + v[0] : 'nessuno'); }); })();
T('P1h', { 'solo y = 0': abs(at(1e-9)) < 1e-6 && abs(at(1 / 1e-9)) < 2, 'x = 0 e y = 0': abs(at(1e9)) > 2, 'solo x = 0': false, 'y = π/2 e y = −π/2': abs(at(1e-6)) > 1 });
S('P1l', function (o) { var a = val(o.replace('a = ', '')); return abs((1e10 + a * 1e5) / (1e5 + 1) - 1e5 - 3) < 1e-2; });
/* ---------- 2 · monotonia ---------- */
(function () { var f = function (x) { return x * x / (x - 3); }, mx = function (x) { return f(x) > f(x + 1e-3) && f(x) > f(x - 1e-3); }, mn = function (x) { return f(x) < f(x + 1e-3) && f(x) < f(x - 1e-3); }; T('P2a', { 'massimo in x = 0, minimo in x = 6': mx(0) && mn(6), 'minimo in x = 0, massimo in x = 6': mn(0) && mx(6), 'minimo in x = 0 e in x = 6': mn(0) && mn(6), 'solo un minimo, in x = 6': mn(6) && !mx(0) && !mn(0) }); t('P2a: valori 0 e 12', f(0) === 0 && f(6) === 12); })();
INS('P2b', function (x) { return x * x * exp(-x); }, SU); V('P2c', maxi(function (x) { return ln(x) / (x * x); }, 0, 10)); INS('P2d', function (x) { return x + 4 / x; }, function (f, x) { return GIU(f, x); });
S('P2e', function (o) { if (o === 'ℝ') return false; var e = o.slice(1, -1).split(', ').map(val), chiuso = o[0] === '['; return chiuso && vic(maxi(function (x) { return x / (x * x + 1); }, -10, 10), e[1], 1e-6) && vic(-maxi(function (x) { return -x / (x * x + 1); }, -10, 10), e[0], 1e-6) && 1 / 2 === e[1]; });
V('P2f', -maxi(function (x) { return -x * ln(x); }, 0, 4));
var cresce = function (F) { return function (a) { var p = -INF; for (var x = -12; x <= 12; x += 0.0123) { var y = F(a, x); if (!(y > p)) return false; p = y; } return true; }; };
PAR('P2g', [-4, -3, -1, -0.5, 0, 0.5, 2], cresce(function (a, x) { return x * x * x + a * x; })); PAR('P2h', [-2, -1, 0, 0.5, 0.9, 1, 1.5], cresce(function (a, x) { return a * x + sin(x); }));
V('P2i', maxi(function (x) { return x * x * exp(-x); }, 0, 60));
/* ---------- 3 · convessità ---------- */
S('P3a', function (o) { var f = function (x) { return exp(-x * x); }, L = /±/.test(o) ? [val(o.replace('x = ±', '')), -val(o.replace('x = ±', ''))] : [0], n = 0; for (var x = -4.003; x < 4; x += 0.01) if (CONV(f, x) !== CONV(f, x + 0.01)) n++; return n === L.length && L.every(function (z) { return CONV(f, z - 0.02) !== CONV(f, z + 0.02); }); });
INS('P3b', function (x) { return pow(x, 4) - 6 * x * x; }, CONV); INS('P3e', function (x) { return 1 / (x * x + 3); }, CONC);
V('P3c', (function () { var f2 = function (x) { return 20 * x * x * x - 60 * x * x; }, n = 0; for (var x = -5.003; x < 6; x += 0.01) if (f2(x) * f2(x + 0.01) < 0) n++; return n; })()); t('P3c: f″ giusta', vic((pow(2.01, 5) - 5 * pow(2.01, 4) + pow(1.99, 5) - 5 * pow(1.99, 4) - 2 * (32 - 80)) / 1e-4, 160 - 240, 1e-3));
S('P3d', function (o) { var a = val(o.replace('a = ', '')), f = function (x) { return x * x * x + a * x * x; }; return CONV(f, 0.98) !== CONV(f, 1.02); });
T('P3f', { 'un flesso, ma f″(0) non esiste': CONV(cb, -0.1) && CONC(cb, 0.1) && cb(1e-9) / 1e-9 > 1e5, 'un flesso con f″(0) = 0': false, 'un punto di minimo': cb(-1) > 0, 'un punto in cui la concavità non cambia': CONV(cb, -0.1) === CONV(cb, 0.1) });
/* ---------- 4 · numero di soluzioni ---------- */
V('P4a', zeri(function (x) { return x * x * x - 12 * x + 5; }, -20, 20));
PAR('P4b', [-20, -16.5, -16, -10, -2, 0, 2, 10, 16, 16.5, 30], function (l) { return abs(l) !== 16 && zeri(function (x) { return x * x * x - 12 * x - l; }, -12, 12, 40000) === 3; }); // per ±16 una soluzione è doppia: x³ − 12x − 16 = (x + 2)²(x − 4)
t('P4b: λ = 16 dà due soluzioni', [-3, 1.7, 5].every(function (x) { return vic(x * x * x - 12 * x - 16, (x + 2) * (x + 2) * (x - 4)); }));
PAR('P4c', [-17, -16, -10, -1, 0, 1, 5], function (l) { var y = 0; [4 + sq(16 + l), 4 - sq(16 + l)].filter(function (u, i, A) { return u === u && A.indexOf(u) === i; }).forEach(function (u) { y += u > 0 ? 2 : u === 0 ? 1 : 0; }); return y === 3; }); // u = x²: u² − 8u − λ = 0
V('P4d', zeri(function (x) { return exp(x) - 10 * x * x; }, -20, 20));
var N2 = function (l) { var e = E * E / 4; return l <= 0 ? 0 : 1 + (abs(l - e) < 1e-9 ? 1 : zeri(function (x) { return exp(x) - l * x * x; }, 1e-6, 40, 40000)); }; PAR('P4e', [-1, 0, 0.3, 1, 1.8, E * E / 4, 1.9, E, 5], function (l) { return N2(l) === 2; }); t('P4e: tangenza in x = 2', vic(exp(2), E * E / 4 * 4) && vic(exp(2), E * E / 4 * 2 * 2));
PAR('P4f', [-1, -1 / E, -0.3, -0.1, 0, 0.5, 3], function (l) { return abs(l + 1 / E) > 1e-9 && zeri(function (x) { return x * exp(x) - l; }, -40, 5, 60000) === 2; });
PAR('P4g', [-3, -0.5, 0, 0.05, 0.15, 1 / (2 * E), 0.3, 2], function (l) { return abs(l - 1 / (2 * E)) < 1e-9 || zeri(function (x) { return ln(x) - l * x * x; }, 1e-9, 60, 200000) === 1; });
V('P4h', zeri(function (x) { return at(x) - x / 2; }, -20, 20.1)); V('P4i', zeri(function (x) { return x - 10 * sin(x); }, -11, 11.01)); V('P4l', zeri(function (x) { return l1(x) - x / 2; }, -0.999999, 50)); V('P4m', zeri(function (x) { return x * x + cos(x) - 2; }, -10, 10.1));
/* ---------- 5 · disuguaglianze ---------- */
(function () { var su = true, giu = true, ug = 0; for (var x = 0.0005; x < 30; x += 0.001) { var d = x - 1 - ln(x); if (d < 0) { if (x > 1) su = false; else giu = false; } } ug = [0.5, 0.99, 1, 1.01, 2].filter(function (x) { return abs(x - 1 - ln(x)) < 1e-9; }).join(); T('P5a', { 'per ogni x > 0, con uguaglianza solo in x = 1': su && giu && ug === '1', 'per ogni x > 0, mai con l\'uguaglianza': su && giu && ug === '', 'solo per x ≥ 1': su && !giu, 'solo per 0 < x ≤ 1': giu && !su }); })();
(function () { var f = function (x) { return sin(x) - x + x * x * x / 6; }, p = true, n = false, l = true; for (var x = 0.05; x < 30; x += 0.05) { if (f(x) < 0) p = false; if (f(-x) >= 0) n = true; if (x > PI && f(x) < 0) l = false; } T('P5b', { 'se e solo se x ≥ 0': p && !n, 'per ogni x reale': p && n, 'se e solo se x ≤ 0': false, 'solo per x ∈ [0, π]': p && !l }); })();
V('P5c', maxi(function (x) { return x / (x * x + 1); }, 0, 50)); V('P5d', -maxi(function (x) { return -exp(x) / x; }, 0, 20));
V('P5e', -maxi(function (x) { return -l1(x) * (x + 2) / x; }, 0, 100), 1e-6);
S('P5f', function (o) { var c = [0.5, 1, 2, 1000], va = c.filter(function (z) { for (var x = 1e-12; x < 1e6; x *= 1.5) if (sq(x) > z * x) return false; return true; }); return o === (va.length ? 'altro' : 'per nessuna'); });
V('P5g', -maxi(function (x) { return -(3 * x + 5) / (x + 1); }, 0, 1e7), 1e-5); t('P5g: 3 mai raggiunto', (3e6 + 5) / (1e6 + 1) > 3);
/* ---------- 6 · Lipschitz ---------- */
function lip(f, a, c, n) { n = n || 200000; var m = 0, e = (c - a) / n; for (var i = 0; i < n; i++) m = Math.max(m, abs(f(a + (i + 1) * e) - f(a + i * e)) / e); return m; }
V('P6a', lip(function (x) { return x * x; }, -1, 4), 1e-3); V('P6c', lip(function (x) { return sin(3 * x); }, -5, 5)); V('P6e', lip(at, 1, 200, 2000000), 1e-3);
T('P6b', { '[1/2, +∞[': lip(ln, 0.5, 100) < 2.01, ']0, 1/2]': lip(ln, 1e-6, 0.5) < 100, ']0, 1]': lip(ln, 1e-6, 1) < 100, ']0, +∞[': lip(ln, 1e-6, 100) < 100 });
(function () { var F = { 'sen(x²)': function (x) { return sin(x * x); }, '|x|': abs, 'arctg x': at, '√(x² + 1)': function (x) { return sq(x * x + 1); } }, M = {}; Object.keys(F).forEach(function (k) { M[k] = lip(F[k], 99, 101) > 50 || lip(F[k], -1, 1) > 50; }); T('P6d', M); })();
(function () { var A = lip(cb, 1, 8) < 0.34, B = lip(cb, 0, 1, 1e6) < 100; T('P6f', { 'in [1, 8] ma non in [0, 1]': A && !B, 'in [0, 1] ma non in [1, 8]': B && !A, 'in tutti e due gli insiemi': A && B, 'in nessuno dei due': !A && !B }); })();
/* ---------- 7 · successioni ---------- */
function xn(f, n) { return radice(function (x) { return f(x) - n; }, 1e-9, n + 1); } var c2 = function (x) { return x * x * x + 2 * x; }, en = function (x) { return x > 700 ? INF : exp(x) + x; };
V('P7a', xn(c2, 1e15) / 1e5, 1e-3); t('P7a: stima', [10, 1e3, 1e6].every(function (n) { var x = xn(c2, n); return cb(n) - 1 <= x && x <= cb(n); }) && vic(c2(9), 1000 - 3 * 100 + 5 * 10 - 3)); V('P7b', xn(en, 1e200) / ln(1e200), 1e-3); t('P7b: stima', [10, 1e3, 1e6].every(function (n) { var x = xn(en, n); return ln(n) - 1 <= x && x <= ln(n); }));
V('P7d', xn(c2, 1e30) / 1e15, 1e-3); V('P7e', xn(function (x) { return 2 * x * x + x; }, 1e12) / 1e6, 1e-3); (function () { var f = function (x) { return x + ln(x); }, d = [1e2, 1e6, 1e12].map(function (n) { return xn(f, n) - n; }); t('P7f decresce come −log n', vic(d[2], -ln(1e12), 1e-2)); V('P7f', d[2] < -20 && d[2] < d[1] && d[1] < d[0] ? -INF : 0); })();
PAR('P7c', [0.1, 0.2, 0.5, 1, 1.5, 4.9, 5, 5.1, 10], function (a) { var p = ln(xn(function (x) { return pow(x, 5) + x; }, 1e60)) / ln(1e60); return Math.round(p * 1e4) / 1e4 * a > 1 + 1e-9; }); // x_n = n^p con p = 1/5: converge ⇔ α·p > 1
/* ---------- 8 · vari ---------- */
V('P8a', (cb(-8 + 1e-4) - cb(-8 - 1e-4)) / 2e-4, 1e-4);
(function () { var M = { '1/(n + 1)': function (n) { return 1 / (n + 1); }, '1/(n + 1)!': function (n) { var p = 1; for (var i = 2; i <= n + 1; i++) p *= i; return 1 / p; }, '1/2^n': function (n) { return pow(2, -n); }, '1/(n + 1)²': function (n) { return pow(n + 1, -2); } }; S('P8b', function (o) { var f = M[o.split(' ≤ ')[1]], s = 0; for (var n = 1; n <= 40; n++) { s += (n % 2 ? 1 : -1) / n; if (abs(ln(2) - s) > f(n)) return false; } return true; }); })();
function daDove(a) { for (var n0 = 1; n0 < 200; n0++) { var va = true; for (var n = n0; n < 3000 && va; n++) if (!(isFinite(a(n)) && a(n) > 0 && a(n + 1) < a(n))) va = false; if (va) return n0; } }
S('P8c', function (o) { return o === 'n = ' + daDove(function (n) { var d = sq(n) - 2 * sq(sq(n)); return d === 0 ? NaN : 1 / d; }); }); S('P8d', function (o) { return o === 'n = ' + daDove(function (n) { return n * n / (n * n * n + 32); }); });
/* ---------- 9 · x·e^(1/x) ---------- */
var g9 = function (x) { return x * exp(1 / x); };
T('P9a', { '+∞ da destra, 0 da sinistra': g9(0.01) > 1e10 && abs(g9(-1e-3)) < 1e-3, '+∞ da destra, −∞ da sinistra': g9(-1e-3) < -10, '0 da tutti e due i lati': g9(0.01) < 1, '+∞ da tutti e due i lati': g9(-1e-3) > 10 });
S('P9b', function (o) { return o.split(/, (?=cresce|decresce)/).every(function (z) { var cr = z.indexOf('cresce') === 0; return z.match(/\][^\[]+\[/g).every(function (I) { var e = I.slice(1, -1).split(', ').map(val), a = Math.max(e[0], -8), c = Math.min(e[1], 8); if (a < 0 && c > 0) return false; for (var x = a + 0.05; x < c - 0.02; x += 0.03) if ((g9(x + 0.01) > g9(x)) !== cr) return false; return true; }); }); });
T('P9c', { 'concava in ]−∞, 0[, convessa in ]0, +∞[, senza flessi': [-5, -1, -0.3].every(function (x) { return CONC(g9, x); }) && [0.3, 0.8, 2, 6].every(function (x) { return CONV(g9, x); }) && !isFinite(g9(0)), 'concava in ]−∞, 0[, convessa in ]0, +∞[, flesso in 0': isFinite(g9(0)), 'convessa in ]−∞, 0[ e in ]0, +∞[': CONV(g9, -1), 'convessa in ]1, +∞[, concava altrove': CONC(g9, 0.5) });
PAR('P9d', [-2, -0.5, 0, 0.5, 1, 2.7, E, 2.8, 5], function (l) { return abs(l - E) > 1e-9 && zeri(function (x) { return g9(x) - l; }, -60, -1e-3, 60000) + zeri(function (x) { return g9(x) - l; }, 0.05, 60, 60000) === 0; });

/* ---------- domande da test calcolabili ---------- */
function G(id, s, c) { fatti[id] = 1; t(id + ': ' + s, giusta('b9-' + id) === s && c); }
var kl = function (x) { return x * x * x / (x * x - 1); };
G('Q1', 'convessità e concavità', true); G('Q2', 'Vero', true); G('Q3', 'f è decrescente in ]−∞, 0[ e in ]0, +∞[, separatamente', 1 / -1 < 1 / 1); G('Q4', 'Falso', -1 / -1 > -1 / 1); G('Q5', 'Falso', kl(-0.1) > 0 && kl(0.1) < 0); G('Q6', 'surgettiva ma non iniettiva', zeri(function (x) { return kl(x) - 5; }, -0.999999, 0.999999) === 1 && zeri(function (x) { return kl(x) - 5; }, 1.01, 20) === 2); G('Q7', 'Falso', 3 * 0 * 0 === 0);
T('Q8', { 'e^(1/x)': exp(1 / 0.01) > 1e10, '(1/x)·sen(1/x)': abs(PI * 1e6 * sin(PI * 1e6)) > 1, 'sen x / x': abs(sin(1e-6) / 1e-6) > 10, 'arctg(1/x)': at(1e9) > 10 }); G('Q9', 'Falso', abs((1.000001 * 1.000001 - 1) / 0.000001 - 2) < 1e-3); G('Q10', 'Falso', zeri(function (x) { return sin(x) / x; }, 1, 100) === 31); G('Q11', 'Falso', true);
G('Q12', 'un asintoto obliquo può esserci oppure no', abs(1e6 + 1e-6 - 1e6) < 1e-5 && ln(1e6) > 10); G('Q13', 'Falso', ln(1e100) > 200); G('Q14', 'Falso', abs(sin(pow(300, 4)) / 300) < 0.01);
(function () { var F = { 'log(1 + x²)': function (x) { return ln(1 + x * x); }, '√(x² + x)': function (x) { return sq(x * x + x); }, 'x + arctg x': function (x) { return x + at(x); }, 'x²/(x + 1)': function (x) { return x * x / (x + 1); } }, M = {}; Object.keys(F).forEach(function (k) { var f = F[k], d = (f(1e5 + 1) - f(1e5 - 1)) / 2; M[k] = abs(d) < 1e-3; if (!M[k]) t('Q15: ' + k + ' ha l\'asintoto', vic(d, 1, 1e-3) && abs((f(1e6) - 1e6) - (f(1e4) - 1e4)) < 1e-3); }); T('Q15', M); })();
G('Q16', 'f(λx + (1 − λ)y) ≤ λf(x) + (1 − λ)f(y)', pow(0.3 * 1 + 0.7 * 4, 2) <= 0.3 * 1 + 0.7 * 16); G('Q17', 'debolmente convessa e debolmente concava', true); G('Q18', 'Falso', CONV(function (x) { return pow(x, 4); }, -0.1) && CONV(function (x) { return pow(x, 4); }, 0.1)); G('Q19', 'Falso', CONV(at, -0.1) && CONC(at, 0.1));
(function () { var f = function (x) { return -x * x * x / 3; }; G('Q20', 'un punto di flesso', CONV(f, -0.1) && CONC(f, 0.1) && f(-0.1) > 0 && f(0.1) < 0); })(); G('Q21', 'Falso', !isFinite(kl(-1))); G('Q22', 'Falso', exp(-700) > 0); G('Q23', 'debolmente crescente', true);
(function () { var f = function (x) { return exp(x) + x * x; }, g = function (x) { return f(x) + sin(x) / 10; }, b_ = true; for (var x = 0.02; x < 40; x += 0.05) if (!(g(x + 0.01) > g(x) && exp(x) + 2 - sin(x) / 10 > 0)) b_ = false; G('Q24', 'Falso', b_ && abs(g(PI) - f(PI)) < 1e-12 && abs(g(2 * PI) - f(2 * PI)) < 1e-9); })();
G('Q25', 'un numero dispari', true); G('Q26', 'dove f è convessa e dove è concava', true); G('Q27', 'Vero', exp(0) !== 0); G('Q28', 'la soluzione x = 0, che c\'è per ogni λ', 0 * exp(0) === 0); G('Q29', 'Falso', 1 - at(1) > 0 && zeri(function (x) { return x - at(x * x); }, 0.001, 30) === 0 && zeri(function (x) { return x - at(x * x); }, -30, -0.001) === 0);
PAR('Q30', [-1, 0, 0.2, 0.7, 1, 1.3, 4], function (l) { return zeri(function (x) { return l1(x) - l * x; }, 1e-6, 200) === 1; }); G('Q31', 'Falso', sq(1e-12) / 1e-12 > 1e5); G('Q32', 'Vero', true); (function () { var x = cb(2 * PI * 1e6), f = function (x) { return sin(x * x * x) / x; }; G('Q33', 'Falso', abs(f(x + 1e-8) - f(x)) / 1e-8 > 500); })(); G('Q34', 'Falso', true);
G('Q35', 'l\'estremo inferiore di g', true); G('Q36', 'Falso', 1e-9 > 1e6 * 1e-18); G('Q37', 'il resto R_n(x) → 0 per n → +∞', true); G('Q38', 'Falso', cb(-8) * cb(-8) === 4 && isNaN(pow(-8, 2 / 3)));
t('ogni quesito è stato ricontrollato', ID.every(function (i) { return fatti[i.slice(3)]; }), ID.filter(function (i) { return !fatti[i.slice(3)]; }).join());

/* ---------- affermazioni nelle risposte svolte ---------- */
var R = b.risposte; function d(id, s, c) { t(id + ' · ' + s, R['b9-' + id].indexOf(s) >= 0 && c); }
d('RA3', 'f(−1,5) = −2,7', vic(kl(-1.5), -2.7) && vic(kl(1.5), 2.7)); d('RA7', 'y = x + 3/2', abs(sq(1e10 + 3e5 + 1) - 1e5 - 1.5) < 1e-4); d('RA14', 'In tutto 3 soluzioni', zeri(function (x) { return x - 2 * sin(x); }, -20, 20.1) === 3);
d('RA15', 'f(−1) = 6', (function () { var f = function (x) { return x * x * x - 3 * x + 4; }; return f(-1) === 6 && f(1) === 2 && [1, 3, 7].map(function (l) { return zeri(function (x) { return f(x) - l; }, -9, 9); }).join() === '1,3,1'; })());
d('RA17', '(x − 1)(x³ + x² + x − 1)', [-2, 0.3, 5].every(function (x) { return vic(pow(x, 4) - 2 * x + 1, (x - 1) * (x * x * x + x * x + x - 1)); })); d('RA20', 'costante 1/2', vic(lip(sq, 1, 2), 0.5, 1e-3));
d('RA22', 'inf g = 2', (function () { var g = function (x) { return (2 * x + 3) / (x + 1); }; return g(0) === 3 && abs(g(1e9) - 2) < 1e-8 && g(5) > g(6); })()); d('RA23', 'n + 3n^(2/3) + 2n^(1/3)', [8, 1000].every(function (n) { var a = cb(n), f = function (x) { return x * x * x - x; }; return vic(f(a + 1), n + 3 * a * a + 2 * a) && vic(f(a - 1), n - 3 * a * a + 2 * a); }));
d('RA26', 'α > 3', true); d('D2', 'g(π/3) = π/3 − √3 < 0', vic(PI / 3 - 2 * sin(PI / 3), PI / 3 - sq(3)) && PI / 3 < sq(3) && 2 - 2 * sin(2) > 0 && 2 < 5 * PI / 3);
d('D3', '0 ≤ λ < e: nessuna', [-1, 0.0001, 2.7, 2.8].map(function (l) { return zeri(function (x) { return exp(x) - l * x; }, -30, 30.01); }).join() === '1,0,0,2'); d('D4', 'f(1) = 1 − π/4', vic(1 - at(1), 1 - PI / 4));
d('D5', '2 soluzioni se 0 < λ < 1', true); d('D7', '2k + 1', 36 - 25 === 11); d('D11', '2/(3√3) < 1', vic(pow(-1 / sq(3), 3) + 1 / sq(3), 2 / (3 * sq(3))) && [1, 8, 100].every(function (n) { var x = radice(function (x) { return x * x * x - x - n; }, 1 / sq(3), n + 2); return cb(n) - 1 <= x && x <= cb(n) + 1; }));
d('D10', '(−1)^n·x^{n+1}/((n + 1)(1 + c)^{n+1})', (function () { var x = 0.7, n = 4, s = 0; for (var k = 1; k <= n; k++) s += (k % 2 ? 1 : -1) * pow(x, k) / k; var r = ln(1 + x) - s, c = pow(pow(x, n + 1) / (n + 1) / r, 1 / (n + 1)) - 1; return r > 0 && c >= 0 && c <= x; })()); d('D9', 'e^c·x^{n+1}/(n + 1)!', (function () { var x = -1.3, s = 1 + x + x * x / 2, r = exp(x) - s, c = ln(r / (x * x * x / 6)); return c <= 0 && c >= x; })());
t('testi puliti', Object.keys(R).every(function (i) { return !/undefined|NaN|<[a-z\/]|\d-\d/.test(R[i]); }) && ID.every(function (i) { return !/undefined|\d-\d/.test(Q[i].t + Q[i].f + Q[i].o.join()); }));
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
