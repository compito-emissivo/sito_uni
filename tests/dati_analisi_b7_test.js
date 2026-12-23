/* Test dei dati del Blocco 7 di Analisi (materie/analisi/b7/dati.js e risposte.js), senza AnCalc né il laboratorio.
 * Serie a termini di segno costante: si misura l'ordine di infinitesimo (pendenza di log a_n in scala logaritmica) e se ne ricava il comportamento.
 * Somme: si sommano i termini. Insiemi di convergenza: si provano punti dentro, fuori e gli estremi. Solo l'opzione giusta deve andare bene. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/analisi/materia.js');
require('../materie/analisi/b7/dati.js');
require('../materie/analisi/b7/risposte.js');
var ok = 0, ko = 0, PI = Math.PI, E = Math.E, sin = Math.sin, cos = Math.cos, ln = Math.log, l1 = Math.log1p, e1 = Math.expm1, sq = Math.sqrt, pow = Math.pow, abs = Math.abs, exp = Math.exp, INF = Infinity;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.analisi.blocchi.filter(function (x) { return x.id === 'b7'; })[0], Q = b.quesiti, ID = Object.keys(Q);
function opz(id) { return Q['b7-' + id].o.map(function (o) { return o.slice(3); }); }
function giusta(id) { return opz(id)[Q['b7-' + id].a]; }
var fatti = {}; function T(id, n, c, i) { fatti[id] = 1; t(id + ': ' + n, c, i); }

/* ---------- struttura ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('prefissi a) b) c) d)', ID.every(function (i) { return Q[i].o.every(function (o, k) { return o.indexOf('abcd'[k] + ') ') === 0; }); }));
t('opzioni diverse e nessuna risposta incerta', ID.every(function (i) { var o = Q[i].o.map(function (z) { return z.slice(3); }); return Q[i].a !== null && Q[i].f && o.every(function (x, k) { return o.indexOf(x) === k; }); }));
t('id nel formato', b.voci.every(function (v) { return /^b7-(RA\d+|Q\d+|P\d[a-z]|D\d+)$/.test(v.id); }));
t('ogni unità ha recupero attivo e quesiti', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }) && b.voci.some(function (v) { return v.u === u.id && Q[v.id]; }); }); }), b.dispense.map(function (d) { return d.unita.filter(function (u) { return !(b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }) && b.voci.some(function (v) { return v.u === u.id && Q[v.id]; })); }).map(function (u) { return u.id; }); }).join(' '));
t('ogni domanda aperta ha la risposta svolta', Object.keys(b.testi).every(function (i) { return b.risposte[i]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }));
var pos = [0, 0, 0, 0], vf = { Vero: 0, Falso: 0 }; ID.forEach(function (i) { var k = i.slice(3); if (Q[i].o.length === 2) vf[giusta(k)]++; else pos[Q[i].a]++; });
t('risposte giuste distribuite', pos.every(function (n) { return n >= 20; }) && vf.Vero >= 5 && vf.Falso >= 5, pos + ' · ' + JSON.stringify(vf));
t('l\'opzione giusta non è quasi sempre la più lunga', (function () { var n = 0, L = ID.filter(function (i) { return Q[i].o.length === 4; }); L.forEach(function (i) { var k = i.slice(3), g = giusta(k).length; if (opz(k).every(function (o) { return o === giusta(k) || o.length < g; })) n++; }); return n / L.length < 0.35; })());

/* ---------- strumenti numerici ---------- */
function lf(n) { var s = 0; if (n < 200) { for (var i = 2; i <= n; i++) s += ln(i); return s; } return n * ln(n) - n + 0.5 * ln(2 * PI * n) + 1 / (12 * n); }
/* pendenza di log a_n rispetto a log n: esponente p effettivo (grande se esponenziale) */
function ordine(L, n) { n = n || 1e5; return -(L(2 * n) - L(n)) / Math.LN2; }
/* limite di a_n·n^p per logaritmo */
function lim(L, p, n) { n = n || 1e6; return exp(L(n) + p * ln(n)); }
function somma(a, n0, n) { var s = 0; for (var k = n; k >= n0; k--) s += a(k); return s; }
function vale(s) { return Function('return ' + s.replace(/−/g, '-').replace(/√(\d)/g, 'Math.sqrt($1)').replace(/(\d)e\b/g, '$1*Math.E').replace(/log (\d)/g, 'Math.log($1)').replace(/log\(/g, 'Math.log(').replace(/Math\.Math/g, 'Math').replace(/e²/g, '(Math.E**2)').replace(/e\^π/g, '(Math.E**Math.PI)').replace(/e\^\(-1\)/g, '(1/Math.E)').replace(/(^|[^.\w])e(?![\w])/g, '$1Math.E').replace(/π/g, 'Math.PI'))(); }
/* una sola opzione vale x */
function S(id, x, tol) { var g = opz(id).filter(function (o) { if (o === '+∞') return x === INF; if (o === '−∞') return x === -INF; return abs(vale(o) - x) < (tol || 1e-6); }); T(id, 'valore ' + giusta(id), g.length === 1 && g[0] === giusta(id), x); }

/* ---------- 1 · somme ---------- */
S('P1a', somma(function (n) { return pow(0.4, n); }, 0, 200)); S('P1b', somma(function (n) { return pow(3, -n); }, 2, 100)); S('P1c', somma(function (n) { return pow(-0.25, n); }, 0, 100)); S('P1d', somma(function (n) { return (pow(2, n) + pow(3, n)) / pow(6, n); }, 0, 100));
S('P1e', somma(function (n) { return 1 / (n * (n + 2)); }, 1, 2e6), 1e-5); S('P1f', somma(function (n) { return Math.atan(n + 1) - Math.atan(n); }, 1, 2e6), 1e-5); S('P1g', somma(function (n) { return l1(-1 / (n * n)); }, 2, 2e6), 1e-5);
T('P1h', 'ragione a² − 1', (function () { var V = { '−√2 < a < √2, a ≠ 0': function (a) { return abs(a) < sq(2) && a !== 0; }, '−√2 < a < √2': function (a) { return abs(a) < sq(2); }, '−1 < a < 1': function (a) { return abs(a) < 1; }, '0 < a < √2': function (a) { return a > 0 && a < sq(2); } }, A = [-2, -1.42, -1.41, -1, -0.5, 0, 0.3, 1, 1.41, 1.42, 3], g = opz('P1h').filter(function (o) { return A.every(function (a) { return V[o](a) === abs(a * a - 1) < 1; }); }); return g.length === 1 && g[0] === giusta('P1h'); })());
T('P1i', 'S_n = √(n + 1) − 1', giusta('P1i') === 'diverge a +∞' && abs(somma(function (n) { return sq(n + 1) - sq(n); }, 1, 9999) - 99) < 1e-6); S('P1l', 0.75); t('P1l: somma 4', abs(1 / (1 - vale(giusta('P1l'))) - 4) < 1e-12);

/* ---------- 2 · radice, rapporto, CN ---------- */
function rapp(L, n) { n = n || 1e5; return exp(L(n + 1) - L(n)); }
function lett(s) { var m = /→ (.+)$/.exec(s); return m ? vale(m[1]) : null; }
/* L = log a_n; dal testo: valore del limite e verdetto devono essere giusti solo per l'opzione scelta */
function RR(id, L, tipo) { var r = tipo === 'rad' ? exp(L(1e5) / 1e5) : rapp(L), g = opz(id).filter(function (o) { if (!/radice|rapporto/.test(o)) return false; return abs(lett(o) - r) < 2e-3 && (/^non si/.test(o) || (/^converge/.test(o) === r < 1)); }); T(id, giusta(id), g.length === 1 && g[0] === giusta(id), r); }
RR('P2a', function (n) { return 3 * ln(n) - n * ln(2); }, 'rad'); RR('P2b', function (n) { return n * ln(5) - lf(n); }); RR('P2c', function (n) { return n * ln(2) + lf(n) - n * ln(n); }); RR('P2d', function (n) { return n * ln(3) + lf(n) - n * ln(n); }); RR('P2e', function (n) { return -n * n * l1(1 / n); }, 'rad'); RR('P2i', function (n) { return 2 * lf(n) - lf(2 * n); }); RR('P9e', function (n) { return lf(2 * n) - lf(n) - n * ln(n); });
T('P2f', 'a_n → 1/e', giusta('P2f') === 'diverge: a_n → 1/e' && abs(pow(1 - 1e-6, 1e6) - 1 / E) < 1e-5); T('P2g', 'a_n → 1/3', giusta('P2g') === 'diverge a +∞' && abs((1e12 + 1) / (3e12 + 1e6) - 1 / 3) < 1e-5);
T('P2h', 'quoziente con (3/4)^n → 1', giusta('P2h') === 'converge: è come Σ (3/4)^n' && abs((pow(2, 60) + pow(3, 60)) / (pow(4, 60) + 60) / pow(0.75, 60) - 1) < 1e-6);

/* ---------- 3 · confronto asintotico: ordine misurato, solo un'opzione con ordine e verdetto giusti ---------- */
var ESP = { '1/n²': 2, '1/n': 1, '1/n³': 3, '1/n⁴': 4, '1/√n': 0.5, '1/n^{3/2}': 1.5 };
function CA(id, L, c, n) { var p = ordine(L, n || 1e3), g = opz(id).filter(function (o) { var m = /(?:CA con|ordine) (.+)$/.exec(o); return m && abs(ESP[m[1]] - p) < 0.02 && /^converge/.test(o) === p > 1.02; }), k = lim(L, Math.round(p * 2) / 2, n || 1e3); T(id, giusta(id), g.length === 1 && g[0] === giusta(id) && abs(k - c) < 0.01 * Math.max(1, c), p.toFixed(3) + ', costante ' + k.toFixed(4)); }
CA('P3a', function (n) { return ln((n * n + 3 * n) / (pow(n, 4) + 1)); }, 1, 1e6); CA('P3b', function (n) { return ln((sq(n) + 1) / (n + 5)); }, 1, 1e7); CA('P3c', function (n) { return ln(n * sin(1 / (n * n))); }, 1); CA('P3d', function (n) { return ln(1 / n - sin(1 / n)); }, 1 / 6); CA('P3e', function (n) { return ln(e1(1 / n) - 1 / n); }, 0.5); CA('P3f', function (n) { return ln(sq(n * n + 1) - n); }, 0.5); CA('P3g', function (n) { return ln((sq(n + 1) - sq(n)) / n); }, 0.5); CA('P3h', function (n) { return ln(-ln(cos(1 / n))); }, 0.5); CA('P3i', function (n) { return ln(1 - n * sin(1 / n)); }, 1 / 6); CA('P3l', function (n) { return ln(Math.cbrt(n * n * n + n) - n); }, 1 / 3);
CA('P4e', function (n) { return ln(n + l1(exp(-n))) - 3 * ln(n); }, 1); CA('P4i', function (n) { return -(1 + 1 / n) * ln(n); }, 1, 1e8);
CA('P4f', function (n) { return ln(n * ln(2) + l1(pow(2, -n))) - 2 * ln(n); }, ln(2));

/* ---------- 4 · casi limite ---------- */
var G = [1e10, 1e40, 1e100]; function va(L, p) { var y = G.map(function (n) { return L(n) + p * ln(n); }); return y[2] < y[1] && y[1] < y[0] && y[2] < -20 ? 0 : y[2] > y[1] && y[1] > y[0] && y[2] > 2 ? INF : 'L'; }
T('P4a', giusta('P4a'), giusta('P4a') === 'converge: a_n·n² → 0' && va(function (n) { return ln(ln(n)) - 3 * ln(n); }, 2) === 0 && va(function (n) { return ln(ln(n)) - 3 * ln(n); }, 3) === INF);
T('P4b', giusta('P4b'), giusta('P4b') === 'diverge: a_n·n → +∞' && va(function (n) { return -ln(n) / 3 - 2 * ln(ln(n)); }, 1) === INF); T('P4h', giusta('P4h'), giusta('P4h') === 'diverge: a_n·n → +∞' && va(function (n) { return -10 * ln(ln(n)); }, 1) === INF);
T('P4d', giusta('P4d'), giusta('P4d') === 'converge: a_n·n² → 0' && va(function (n) { return ln(n) - sq(n) * ln(3); }, 2) === 0);
/* 1/(n log²n): le somme restano sotto 1/(2 log²2) + 1/log 2 (confronto con l'integrale), 1/(n log n) cresce come log log n */
T('P4c', 'somme limitate', giusta('P4c') === 'converge: caso a = 2 > 1' && somma(function (n) { return 1 / (n * ln(n) * ln(n)); }, 2, 1e6) < 1 / (2 * ln(2) * ln(2)) + 1 / ln(2)); T('P4g', 'come −1/n', giusta('P4g') === 'diverge a −∞' && abs((1e6 - 1e12) / (1e18 + 1) * 1e6 + 1) < 1e-5);

/* ---------- 5 · segno variabile ---------- */
function decr(f, a, z) { for (var n = a; n < z; n++) if (f(n + 1) > f(n) + 1e-18) return false; return true; }
var AC = 'converge assolutamente', SC = 'converge, ma non assolutamente';
function ALT(id, f, da) { var p = ordine(function (n) { return ln(f(n)); }, 1e6), g = p > 1.05 ? AC : p > 0.02 && decr(f, da || 1, 3000) ? SC : 'non converge'; T(id, giusta(id), giusta(id) === g, p.toFixed(3)); }
ALT('P5a', function (n) { return 1 / (sq(n) + 3); }); ALT('P5b', function (n) { return n / (n * n * n + 2); }); ALT('P5c', function (n) { return (n + 1) / (2 * n + 1); }); ALT('P5e', function (n) { return sin(1 / n); }); ALT('P5f', function (n) { return 2 * pow(sin(0.5 / n), 2); }); ALT('P5g', function (n) { return ln(n) / n; }, 3); ALT('P5l', function (n) { return e1(1 / n); });
T('P5d', 'moduli ≤ 1/n²', giusta('P5d') === AC); T('P5h', 'pezzo principale decrescente, resto ≤ 2/n²', giusta('P5h') === SC && decr(function (n) { return n / (n * n + 4); }, 2, 3000) && somma(function (n) { return abs(n + 2 * sin(n)) / (n * n + 4); }, 1, 1e6) > 10);
T('P5i', 'somme → −∞ come −log n', giusta('P5i') === 'diverge a −∞' && (function () { var s = function (N) { return somma(function (n) { var e = n % 2 ? -1 : 1; return e / (sq(n) + e); }, 2, N); }; return abs(s(1e6) - s(1e4) + ln(100)) < 0.05; })());

/* ---------- 6 e 9 · parametri: insieme dichiarato = insieme misurato ---------- */
function ins(o) { o = o.replace(/−/g, '-').replace(/^ogni a.*$/, 'true').replace(/^solo a = /, 'a == ').replace(/^(.+) (<|≤) a (<|≤) (.+)$/, '$1 $2 a && a $3 $4').replace(/≤/g, '<=').replace(/≥/g, '>='); return Function('a', 'return ' + o); }
function PAR(id, A, conv) { var g = opz(id).filter(function (o) { var f = ins(o); return A.every(function (a) { return !!f(a) === !!conv(a); }); }); T(id, giusta(id), g.length === 1 && g[0] === giusta(id), A.map(conv).map(Number).join('')); }
function P1(L) { return function (a) { return ordine(function (n) { return L(n, a); }, 1e7) > 1.01; }; }
PAR('P6a', [0.5, 1.5, 1.9, 2, 2.1, 2.9, 3, 4], P1(function (n, a) { return ln((pow(n, a) + 1) / (n * n * n + 2)); })); PAR('P6c', [0.3, 0.5, 0.7, 0.9, 1, 1.1, 2], P1(function (n, a) { return ln(sin(pow(n, -a))); })); PAR('P6d', [0.3, 0.5, 0.6, 0.9, 1, 1.5, 2, 3], P1(function (n, a) { return a * ln(2 * pow(sin(0.5 / n), 2)); }));
PAR('P6b', [0, 1, 2.9, 3, 3.1, 3.9, 4, 5], function (a) { var p = ordine(function (n) { return a * ln(n) - ln(pow(n, 4) + 1); }, 1e5); return p <= 1.01 && p > 0.01; });
PAR('P6e', [0.2, 0.9, 1, 1.1, 2], P1(function (n, a) { return n * ln(a) - 2 * ln(n); })); PAR('P6f', [-2, -1.1, -1, -0.5, 0, 0.5, 0.99, 1, 1.1], function (a) { return abs(a) < 1 || a === -1; }); PAR('P6g', [-2, -1, 0, 0.9, 1, 1.5, 2, 3], P1(function (n, a) { return a * ln(n) + ln(l1(1 / (n * n))); }));
PAR('P6h', [0.5, 1, 1.9, 2, 2.1, 3, 4], function (a) { var f = function (n) { return (a === 2 ? 1 / (sq(n * n + 1) + n) : sq(pow(n, a) + 1) - n) / (n * n); }; return ordine(function (n) { return ln(abs(f(n))); }, 1e200 > 0 ? 1e40 : 1) > 1.2; });
PAR('P6i', [0.5, 1, 1.9, 2, 2.1, 3], P1(function (n, a) { return ln(n / (pow(n, a) + n * n)); }));
PAR('P9a', [0.5, 1, 1.5, 1.9, 2, 2.1, 3, 3.1, 4], function (a) { var p = ordine(function (n) { return ln(n * n / (pow(n, a) + n)); }, 1e7); return p > 0.01; }); PAR('P9b', [0.5, 1, 2, 2.1, 2.9, 3, 3.1, 4, 5], P1(function (n, a) { return ln(n * n / (pow(n, a) + n)); }));
t('P9a: il resto dopo la serie modello converge assolutamente', [2.1, 2.5, 3].every(function (a) { return ordine(function (n) { return ln(pow(n, 2 - a) - n * n / (pow(n, a) + n)); }, 1e3) > 1.05; }));
PAR('P9c', [0.5, 1, 1.05, 2, 3, 3.5], function (a) { return ordine(function (n) { return 2 * ln(n) - (a > 1 ? n * ln(a) + l1(exp(3 * ln(n) - n * ln(a))) : ln(n * n * n + pow(a, n))); }, 1e4) > 1.01; });
PAR('P9g', [-1, 0, 0.9, 1, 1.1, 2], function (a) { return ordine(function (n) { return ln(abs(e1(1 / n) - a * sin(1 / n))); }, 1e5) > 1.1; });
T('P9f', 'come 1/(2n²)', giusta('P9f') === 'converge' && abs(1e6 * (1e-3 - l1(1e-3)) - 0.5) < 1e-3); T('P9h', 'sopra 1/n', giusta('P9h') === 'diverge a +∞' && [3, 10, 1e4, 1e8].every(function (n) { return e1(ln(n) / n) > 1 / n; }));
T('P9i', 'per n² → −1/2', giusta('P9i') === '−1/(2n²)' && (function () { var n = 1e4; return abs(-exp(ln(2) / n) * e1(l1(1 / (2 * n)) / n) * n * n + 0.5) < 1e-3; })()); T('P9l', 'quoziente → 1', giusta('P9l') === '2√x' && abs(Math.acos(1 - 2e-6) / (2 * sq(1e-6)) - 1) < 1e-4);

/* ---------- 7 · insiemi di convergenza ---------- */
function INT(o) { var f = function (s) { return vale(s); }, m = /^([\[\]])([^,]+), ([^\[\]]+)([\[\]])$/.exec(o); if (o === 'solo x = 0') return function (x) { return x === 0; }; if (o === 'ogni x reale') return function () { return true; }; var a = f(m[2]), z = f(m[3]); return function (x) { return (abs(x - a) < 1e-9 ? m[1] === '[' : x > a) && (abs(x - z) < 1e-9 ? m[4] === ']' : x < z); }; }
/* c(n, x) = termine: L = log del modulo, seg(n) = segno; converge se esponenziale piccolo, oppure p > 1, oppure p > 0 con segni alterni */
function conv(L, seg) { var q = L(20001) - L(20000), al = seg(100) * seg(101) < 0; if (abs(q) > 2e-3) return q < 0; var p = ordine(L, 1e4); return p > 1.02 || (al && p > 0.02); }
function PO(id, X, k) { var g = opz(id).filter(function (o) { var f = INT(o); return X.every(function (x) { return f(x) === k(x); }); }); T(id, giusta(id), g.length === 1 && g[0] === giusta(id), X.map(k).map(Number).join('')); }
function po(L, y) { return function (x) { var z = y ? y(x) : x; if (abs(z) < 1e-12) return true; return conv(function (n) { return L(n) + n * ln(abs(z)); }, function (n) { return z < 0 && n % 2 ? -1 : 1; }); }; }
PO('P7a', [-3, -2, -1, -0.5, 0, 0.5, 1.9, 2, 3], po(function (n) { return -ln(n) - n * ln(2); })); PO('P7b', [-2, -1, -0.9, 0, 0.9, 1, 2], po(function (n) { return 2 * ln(n); })); PO('P7c', [-6, -5, -4, 0, 0.2, 4, 5, 6], po(function (n) { return -2 * ln(n) - n * ln(5); })); PO('P7d', [-1, -0.1, 0, 0.5, 1, 1.9, 2, 2.1], po(function (n) { return -ln(n) / 2; }, function (x) { return x - 1; }));
PO('P7e', [-6, -5, -4, -2, -1, 0, 0.9, 1, 1.1, 5], po(function (n) { return -ln(n) - n * ln(3); }, function (x) { return -(x + 2); })); PO('P7f', [-1, -0.5, -0.01, 0, 0.01, 0.5, 1], po(function (n) { return lf(n); })); PO('P7g', [-4, -3, -2, -1.9, 0, 1.9, 2, 3], po(function (n) { return -ln(n) - n * ln(4); }, function (x) { return x * x; })); PO('P7l', [-2, -1, -0.9, -1 / 3, 0, 1 / 3, 0.9, 1, 2], po(function (n) { return -ln(n); }, function (x) { return x * x * x; })); PO('P7m', [-1 / 3, -0.1, 0, 0.1, 1 / 3, 0.6, 2 / 3, 0.7, 2], po(function (n) { return -ln(n); }, function (x) { return 3 * x - 1; })); PO('P9d', [0, 0.9, 1, 1.5, 2, 2.9, 3, 3.1], po(function (n) { return ln((n + 1) / (n * n + 1)); }, function (x) { return x - 2; }));
t('P9d: (n + 1)/(n² + 1) decresce', decr(function (n) { return (n + 1) / (n * n + 1); }, 1, 3000));
S('P7h', 1 / exp((ln(3) * 500 + l1(pow(2 / 3, 500))) / 500)); S('P7i', 1 / pow(1 + 1e-7, 1e7), 1e-5);

/* ---------- 8 · somme di serie di potenze ---------- */
var F = [1]; for (var i = 1; i < 171; i++) F.push(F[i - 1] * i);
S('P8a', somma(function (n) { return n / pow(3, n); }, 1, 200)); S('P8b', somma(function (n) { return pow(2, n) / F[n]; }, 1, 100)); S('P8c', somma(function (n) { return (n % 2 ? 1 : -1) / (n * pow(2, n)); }, 1, 100)); S('P8d', somma(function (n) { return 1 / (n * pow(3, n)); }, 1, 100)); S('P8f', somma(function (n) { return (n % 2 ? -1 : 1) * pow(PI, 2 * n) / F[2 * n]; }, 0, 50)); S('P8i', somma(function (n) { return n * n / pow(2, n); }, 1, 200)); S('P8m', somma(function (n) { return (n + 3) / F[n]; }, 0, 100));
fatti.P8l = 1; (function () { var x = somma(function (n) { return (n % 2 ? -1 : 1) / ((2 * n + 1) * pow(3, n)); }, 0, 100), V = { 'π/(2√3)': PI / (2 * sq(3)), 'π/6': PI / 6, 'π/4': PI / 4, 'π/(6√3)': PI / (6 * sq(3)) }, g = opz('P8l').filter(function (o) { return abs(V[o] - x) < 1e-9; }); t('P8l: ' + giusta('P8l'), g.length === 1 && g[0] === giusta('P8l'), x); })();
/* funzioni di x: si provano due punti */
function FX(id, a, n0) { var X = [0.3, -0.45], g = opz(id).filter(function (o) { var f = Function('x', 'return ' + o.replace(/−/g, '-').replace(/log\(/g, 'Math.log(').replace(/·/g, '*').replace(/\(([^()]+)\)²/g, '($1)**2').replace(/\(([^()]+)\)³/g, '($1)**3').replace(/x²/g, '(x*x)').replace(/^-/, '-1*')); return X.every(function (x) { return abs(f(x) - somma(function (n) { return a(n, x); }, n0, 200)) < 1e-9; }); }); T(id, giusta(id), g.length === 1 && g[0] === giusta(id)); }
FX('P8e', function (n, x) { return (n % 2 ? -1 : 1) * pow(x, 2 * n); }, 0); FX('P8g', function (n, x) { return pow(x, n + 2) / n; }, 1); FX('P8h', function (n, x) { return (n + 1) * pow(x, n); }, 0); FX('Q47', function (n, x) { return n * pow(x, n); }, 1);
t('ogni esercizio è ricalcolato', ID.filter(function (i) { return /-P/.test(i); }).every(function (i) { return fatti[i.slice(3)]; }), ID.filter(function (i) { return /-P/.test(i) && !fatti[i.slice(3)]; }).join());

/* ---------- domande da test ---------- */
function D(id, s, c) { t(id + ': ' + s, giusta(id) === s && c); }
D('Q1', 'converge e ha somma 2', abs((2e7 + 1) / (1e7 + 3) - 2) < 1e-6); D('Q2', '1/(n(n + 1))', [2, 5, 9].every(function (n) { return abs((1 - 1 / (n + 1)) - (1 - 1 / n) - 1 / (n * (n + 1))) < 1e-12; })); D('Q7', 'è indeterminata', somma(function (n) { return pow(-2, n); }, 0, 20) > 1e5 && somma(function (n) { return pow(-2, n); }, 0, 21) < -1e5);
D('Q8', 'b_{n+1} − b₀', (function () { var B = function (k) { return sin(3 * k) + k; }; return abs(somma(function (k) { return B(k + 1) - B(k); }, 0, 12) - (B(13) - B(0))) < 1e-9; })()); D('Q12', 'converge a una somma ≤ 7', true); D('Q15', 'Σ 1/n²', abs(exp(-2 * ln(1e6) / 1e6) - 1) < 1e-4);
D('Q16', 'Σa_n converge se e solo se converge Σb_n', true); D('Q18', 'Σ 1/n^{1,01}', true); D('Q19', 'a > 1', true); D('Q21', 'Σ 1/n³', abs(30 * 2 * pow(sin(0.5 / 900), 2) * 27000 - 0.5) < 1e-3); D('Q22', 'può convergere o divergere', true); D('Q23', 'diverge', true);
D('Q24', 'con 1/n^{3/2}: il quoziente tende a 0', va(function (n) { return 2 * ln(ln(n)) - 2 * ln(n); }, 1.5) === 0 && va(function (n) { return 2 * ln(ln(n)) - 2 * ln(n); }, 2) === INF && va(function (n) { return 2 * ln(ln(n)) - 2 * ln(n); }, 3) === INF && va(function (n) { return 2 * ln(ln(n)) - 2 * ln(n); }, 1) === 0);
D('Q29', 'a_n decrescente', 3 / 4 > 1 / 3); D('Q31', 'a₀ − a₁ ≤ S ≤ a₀', [function (n) { return 1 / (n + 1); }, function (n) { return pow(0.9, n); }, function (n) { return 1 / sq(n + 1); }].every(function (a) { var s = 0, N = 4000; for (var n = 0; n < N; n++) s += (n % 2 ? -1 : 1) * a(n); return s >= a(0) - a(1) && s <= a(0); }) && pow(0.9, 1) > 1 / 1.9);
D('Q32', 'da n = 3 in poi', (function () { var f = function (n) { return n / (n * n + 9); }; return f(3) > f(2) && decr(f, 3, 2000); })()); D('Q34', 'Σ (−1)^n/(2n)', ordine(function (n) { return ln(1 / (2 * n) - n * n / (2 * n * n * n + n + 1)); }, 1e3) > 2.9);
D('Q36', '1/4', true); D('Q37', '3 ≤ R ≤ 5', true); D('Q39', ']−1, 2[', true); D('Q42', '6a₃', true); D('Q44', 'log 2', abs(somma(function (n) { return (n % 2 ? 1 : -1) / n; }, 1, 1e6) - ln(2)) < 1e-6); D('Q45', 'π/4', abs(somma(function (n) { return (n % 2 ? -1 : 1) / (2 * n + 1); }, 0, 1e6) - PI / 4) < 1e-6);
D('Q46', '3', po(function (n) { return -n * ln(9); }, function (x) { return x * x; })(2.9) && !po(function (n) { return -n * ln(9); }, function (x) { return x * x; })(3.1)); D('Q50', ']−3, 1[', true);
/* fatti citati nei vero/falso e nelle spiegazioni */
t('Q17: stesso ordine, comportamenti diversi', (function () { var s = function (N, k) { return somma(function (n) { return (n % 2 ? -1 : 1) / sq(n) + k / n; }, 1, N); }; return s(1e6, 1) - s(1e4, 1) > 4 && abs(s(1e6, 0) - s(1e4, 0)) < 0.01; })());
t('Q30: (2 + (−1)^n)/n² non decresce', 3 / 16 > 1 / 9); t('Q38: in 2 e in −2', po(function (n) { return -ln(n) - n * ln(2); }, function (x) { return -x; })(2) && !po(function (n) { return -ln(n) - n * ln(2); }, function (x) { return -x; })(-2)); t('Q48: arccos(1 − x)/x → +∞', Math.acos(1 - 1e-8) / 1e-8 > 1e3); t('Q43: termini che esplodono in 2', pow(2, 60) / 60 > 1e15);
var VF = { Q3: 'F', Q4: 'F', Q5: 'V', Q6: 'F', Q9: 'V', Q10: 'F', Q11: 'V', Q13: 'F', Q14: 'F', Q17: 'F', Q20: 'F', Q25: 'F', Q26: 'F', Q27: 'F', Q28: 'V', Q30: 'F', Q33: 'V', Q35: 'F', Q38: 'F', Q40: 'F', Q41: 'V', Q43: 'F', Q48: 'F', Q49: 'V' };
t('vero/falso come deciso', ID.filter(function (i) { return Q[i].o.length === 2; }).every(function (i) { return VF[i.slice(3)] === giusta(i.slice(3))[0]; }) && Object.keys(VF).length === vf.Vero + vf.Falso);

/* ---------- affermazioni nelle risposte svolte ---------- */
var R = b.risposte; function d(id, s, c) { t(id + ' · ' + s, R['b7-' + id].indexOf(s) >= 0 && c); }
d('RA7', '3^n/(5^n + n) ≤ (3/5)^n', [1, 5, 20].every(function (n) { return pow(3, n) / (pow(5, n) + n) <= pow(0.6, n); })); d('RA17', 'n³ + n² + n + 1 ≤ n³ + 2n² + 2n', [1, 2, 7].every(function (n) { return (n + 1) * (n * n + 1) === n * n * n + n * n + n + 1 && n * (n * n + 2 * n + 2) === n * n * n + 2 * n * n + 2 * n; }));
d('RA19', '−(2n + 2)/(5n(5n⁵ + 2n + 2))', [1, 2, 3].every(function (n) { var D = 5 * pow(n, 5) + 2 * n + 2; return abs(pow(n, 4) / D - 1 / (5 * n) + (2 * n + 2) / (5 * n * D)) < 1e-12; }));
d('RA26', 'e^{3x²} − 1', abs(somma(function (n) { return pow(3, n) * pow(0.4, 2 * n) / F[n]; }, 1, 60) - e1(3 * 0.16)) < 1e-12); d('RA27', '√(2x)', abs(Math.acos(1 - 1e-6) / sq(2e-6) - 1) < 1e-4);
d('RA29', 'x⁹/(1 − x⁵)', abs(somma(function (n) { return pow(0.7, 5 * n + 4); }, 1, 200) - pow(0.7, 9) / (1 - pow(0.7, 5))) < 1e-12); d('D1', 'S_{2n} → +∞ e S_{2n+1} → −∞', somma(function (n) { return pow(-3, n); }, 0, 10) > 0 && somma(function (n) { return pow(-3, n); }, 0, 11) < 0);
d('D8', '0 ≤ c_n ≤ 2|a_n|', [-2, 0, 3].every(function (a) { var c = a + abs(a); return c >= 0 && c <= 2 * abs(a); })); d('D10', '1/n^{4−a} − 1/(n^{4−a}(n⁴ + 1))', [2, 3, 5].every(function (n) { var a = 3.5; return abs(pow(n, a) / (pow(n, 4) + 1) - pow(n, a - 4) + pow(n, a - 4) / (pow(n, 4) + 1)) < 1e-12; }));
d('D12', 'x(1 + x)/(1 − x)³', abs(somma(function (n) { return n * n * pow(-0.3, n); }, 1, 200) - (-0.3 * 0.7 / pow(1.3, 3))) < 1e-12); d('D14', 'x⁵/(1 − x³)', abs(somma(function (n) { return pow(0.6, 3 * n + 2); }, 1, 200) - pow(0.6, 5) / (1 - 0.216)) < 1e-12); d('D14', '3(x − 4)/(13 − 3x)²', abs(somma(function (n) { return n * pow(3, n) * pow(0.2, n); }, 0, 400) - 0.6 / pow(13 - 12.6, 2)) < 1e-9);
t('testi puliti', Object.keys(R).every(function (i) { return !/undefined|NaN|<[a-z\/]|\d-\d/.test(R[i]); }) && ID.every(function (i) { return !/undefined|\d-\d/.test(Q[i].t + Q[i].f + Q[i].o.join()); }));
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
