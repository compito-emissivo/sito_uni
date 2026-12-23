/* Test dei dati del Blocco 8 di Analisi (materie/analisi/b8/dati.js, risposte.js, formule.js), senza AnCalc.
 * Zeri, massimi, minimi, punti c ed errori si cercano numericamente valutando la funzione; solo l'opzione giusta deve coincidere.
 * I vero/falso falsi sono controllati sul controesempio scritto nella spiegazione. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/analisi/materia.js');
require('../materie/analisi/b8/dati.js');
require('../materie/analisi/b8/risposte.js');
var ok = 0, ko = 0, M = Math, PI = M.PI, E = M.E, sin = M.sin, cos = M.cos, tg = M.tan, at = M.atan, ln = M.log, l1 = M.log1p, e1 = M.expm1, sq = M.sqrt, abs = M.abs, exp = M.exp, pow = M.pow;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined && info !== '' ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.analisi.blocchi.filter(function (x) { return x.id === 'b8'; })[0], Q = b.quesiti, ID = Object.keys(Q);
function opz(id) { return Q[id].o.map(function (o) { return o.slice(3); }); }
function giusta(id) { return opz(id)[Q[id].a]; }
function una(id, F, info) { id = 'b8-' + id; var bu = opz(id).filter(F); t(id + ': ' + giusta(id), bu.length === 1 && bu[0] === giusta(id), bu.length === 1 ? info : bu.join(' | ')); }

/* ---------- struttura ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('prefissi a) b) c) d)', ID.every(function (i) { return Q[i].o.every(function (o, k) { return o.indexOf('abcd'[k] + ') ') === 0; }); }));
t('opzioni diverse e nessuna risposta incerta', ID.every(function (i) { var o = opz(i); return Q[i].a !== null && Q[i].f && o.every(function (x, k) { return o.indexOf(x) === k; }); }));
t('id nel formato', b.voci.every(function (v) { return /^b8-(RA\d+|Q\d+|P\d[a-z]|D\d+)$/.test(v.id); }));
(function () { var senza = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { ['ra', 'q'].forEach(function (ty) { if (!b.voci.some(function (v) { return v.u === u.id && (ty === 'ra' ? v.typ === 'ra' : Q[v.id]); })) senza.push(u.id + ' ' + ty); }); }); }); t('ogni unità ha recupero attivo e quesiti', !senza.length, senza.join()); })();
t('ogni domanda aperta ha la risposta svolta', Object.keys(b.testi).every(function (i) { return b.risposte[i]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }));
var pos = [0, 0, 0, 0], vf = { Vero: 0, Falso: 0 }; ID.forEach(function (i) { if (Q[i].o.length === 2) vf[giusta(i)]++; else pos[Q[i].a]++; });
t('risposte giuste distribuite', pos.every(function (n) { return n >= 7; }) && vf.Vero >= 5 && vf.Falso >= 5, pos + ' · ' + JSON.stringify(vf));
(function () { var L = ID.filter(function (i) { return Q[i].o.length === 4; }), n = L.filter(function (i) { var g = giusta(i).length; return opz(i).every(function (o) { return o === giusta(i) || o.length < g; }); }).length; t('l\'opzione giusta non è quasi sempre la più lunga', n / L.length < 0.45, n + ' su ' + L.length); })();


/* ---------- strumenti numerici ---------- */
var INF = Infinity, PIU = 1 / 0;
function N(s) { return Function('S', 'E', 'L', 'return ' + s.replace(/−/g, '-').replace(/\+∞/g, '1e999').replace(/·/g, '*').replace(/(\d)?√\(2e\)/g, 'S(2*E)').replace(/√(\w+)/g, 'S($1)').replace(/e²/g, 'E**2').replace(/cos 2/g, 'Math.cos(2)').replace(/π/g, 'Math.PI').replace(/(\d)e\b/g, '$1*E').replace(/\be\b/g, 'E'))(sq, E, ln); }
function vale(id, v, tol) { una(id, function (o) { return abs(N(o) - v) < (tol || 1e-6) * max(1, abs(v)); }, v); }
function d1(f, x, h) { h = h || 1e-4; return (f(x + h) - f(x - h)) / 2 / h; }
function rete(a, c, n) { var L = []; for (var i = 0; i <= n; i++) L.push(a + (c - a) * i / n); return L; }
function max() { return M.max.apply(null, arguments); }
function est(f, a, c) { var L = rete(a, c, 200000), hi = -INF, lo = INF, xh, xl; L.forEach(function (x) { var y = f(x); if (y > hi) { hi = y; xh = x; } if (y < lo) { lo = y; xl = x; } }); return { M: hi, m: lo, xM: xh, xm: xl }; }
function zeri(f, a, c, n) { var L = rete(a, c, n || 20001), k = 0; for (var i = 1; i < L.length; i++) if (f(L[i - 1]) * f(L[i]) < 0) k++; return k; }
function bis(f, a, c) { var s = f(a); for (var i = 0; i < 90; i++) { var m = (a + c) / 2; if (f(m) * s > 0) a = m; else c = m; } return (a + c) / 2; }
function cresce(f, a, c) { var L = rete(a, c, 4000); return L.every(function (x, i) { return !i || f(x) > f(L[i - 1]); }); }
function Mm(id, f, a, c) { var e = est(f, a, c); una(id, function (o) { var m = /massimo (\S+), minimo (\S+)$/.exec(o); return m && abs(N(m[1]) - e.M) < 1e-4 && abs(N(m[2]) - e.m) < 1e-4; }, e.M + ' ' + e.m); }
/* tipo di un punto dal segno di f(x0 ± h) − f(x0) */
function tipo(f, x0, h) { h = h || 0.05; var s = [-h, -h / 2, h / 2, h].map(function (t) { return M.sign(f(x0 + t) - f(x0)); }).join(); return { '1,1,1,1': 'min', '-1,-1,-1,-1': 'max', '-1,-1,1,1': 'asc', '1,1,-1,-1': 'disc' }[s] || 'altro'; }
var NOME = { min: /^(punto )?di minimo locale/, max: /^(punto )?di massimo locale/, asc: /^(un )?flesso ascendente/, disc: /^(un )?flesso discendente/ };
function cla(id, f, x0) { var k = tipo(f, x0 || 0); una(id, function (o) { return NOME[k] && NOME[k].test(o); }, k); }
function VF(id, v, prova) { t(id + ': ' + (v ? 'vero' : 'falso, con il controesempio'), giusta('b8-' + id) === (v ? 'Vero' : 'Falso') && prova); }
function g(id, s) { return giusta('b8-' + id) === s; }

/* ---------- vero o falso ---------- */
VF('Q2', false, (function (f) { return f(-1) * f(1) > 0 && f(0) === 0; })(function (x) { return x * x; }));
VF('Q4', false, (function () { var e = est(function (x) { return x * x; }, -1 + 1e-9, 1 - 1e-9); return abs(e.m) < 1e-9 && e.M < 1; })());
VF('Q6', false, (function () { var f = function (x) { return x ? x / 2 + x * x * sin(1 / x) : 0; }, d = function (k) { var x = 1 / (2 * PI * k); return 0.5 + 2 * x * sin(1 / x) - cos(1 / x); }; return abs(f(1e-7) / 1e-7 - 0.5) < 1e-6 && d(10) < 0 && d(1e5) < 0; })());
VF('Q7', false, cresce(function (x) { return x * x * x; }, -1, 1) && d1(function (x) { return x * x * x; }, 0) < 1e-6);
VF('Q8', false, 1 / -1 < 1 / 1 && d1(function (x) { return 1 / x; }, -1) < 0 && d1(function (x) { return 1 / x; }, 1) < 0);
VF('Q11', false, abs(d1(function (x) { return x * x; }, 1) - 2) < 1e-6 && est(function (x) { return x * x; }, 0, 1).xM === 1);
VF('Q12', false, tipo(function (x) { return x * x * x; }, 0) === 'asc');
VF('Q15', false, tipo(function (x) { return x ? exp(-1 / x / x) : 0; }, 0, 0.2) === 'min' && exp(-1 / 0.05 / 0.05) / pow(0.05, 10) < 1e-100);
VF('Q18', false, tipo(function (x) { return x * x - pow(x, 4); }, 0) === 'min' && 9 - 81 < 0);
VF('Q20', true, cos(0) === 1 && cos(2 * PI) === 1);
VF('Q24', false, rete(-30, 30, 1000).every(function (x) { var y = 1 / (1 + exp(-x)); return y > 0 && y < 1; }));
VF('Q25', true, true);
VF('Q27', false, sin(2 * PI * 1000 + PI / 2) - sin(2 * PI * 1000 - PI / 2) > 1.99);
VF('Q28', false, 1 / 1e-9 > 1e8 && 1 / 1e9 < 1e-8);
VF('Q30', false, (function () { var f = function (x) { return x <= 3.4 ? x : 3.4 - (x - 3.4) / 100; }; return f(4) > f(3); })());
VF('Q33', false, abs(d1(sq, 1) - (sq(4) - 0) / 4) < 1e-6 && sq(1e-10) / 1e-10 > 1e4);
VF('Q34', true, true); VF('Q38', true, true); VF('Q42', true, true);
VF('Q36', false, (function () { var f = function (x) { return sin(x) + 1000 * pow(x, 4); }; return abs(f(0.1) - 0.1) > 1 / 6000 && abs(f(1e-6) - 1e-6) / 1e-12 < 1e-5; })());
VF('Q40', false, (function () { var d = function (x) { return 2 * x * sin(1 / x) - cos(1 / x); }; return abs(1e-6 * sin(1e6)) < 1e-5 && d(1 / (2 * PI * 1e4)) < -0.9 && d(1 / (2 * PI * 1e4 + PI)) > 0.9; })());

/* ---------- domande a scelta multipla ---------- */
t('Q1: due soluzioni, una e infinite sono possibili', (function () { var f = function (x) { return pow(3 * x - 1, 1) * pow(3 * x - 2, 2) / 4; }; return abs(f(0) + 1) < 1e-12 && f(1) === 0.5 && abs(f(1 / 3)) < 1e-12 && abs(f(2 / 3)) < 1e-12 && f(0.5) > 0; })() && g('Q1', 'ha almeno una soluzione'));
t('Q3', (0 - 3) * (4 - 3) < 0 && g('Q3', 'non vale se si lavora solo con i numeri razionali'));
var GR = { 'x³ − x² + cos x': function (x) { return x * x * x - x * x + cos(x); }, 'x⁴ − x': function (x) { return pow(x, 4) - x; }, 'e^x + x²': function (x) { return exp(x) + x * x; }, 'arctg x + x/(1 + x²)': function (x) { return at(x) + x / (1 + x * x); } };
una('Q5', function (o) { var f = GR[o]; return f(-300) < -1e3 && f(300) > 1e3; });
t('Q9', cresce(function (x) { return x / 2 - sin(2 * x) / 4; }, -7, 7) && g('Q9', 'strettamente crescente'));
t('Q10', at(1e9) < 5 && g('Q10', 'al più una soluzione per ogni λ'));
t('Q13', g('Q13', 'tra i punti stazionari e in 3'));
t('Q14: tre tipi diversi', tipo(function (x) { return pow(abs(x), 3); }, 0) === 'min' && tipo(function (x) { return -pow(abs(x), 3); }, 0) === 'max' && tipo(function (x) { return x * x * x + pow(abs(x), 3) / 2; }, 0) === 'asc' && g('Q14', 'può essere di qualunque tipo: il criterio non si usa'));
cla('Q16', function (x) { return 5 - 2 * pow(x, 4) + pow(x, 5); });
t('Q17', abs(d1(function (x) { return 1 + 3 * x - x * x; }, 0) - 3) < 1e-9 && g('Q17', 'non è un punto stazionario'));
t('Q19', g('Q19', 'e^x·sen x su [−5, 5]'));
t('Q21', (function () { var f = function (x) { return abs(cos(x)); }, h = 1e-6, L = rete(0.001, PI - 0.001, 5000).filter(function (x) { return abs(x - PI / 2) > 1e-3 && abs(d1(f, x)) < 5e-4; }); return !L.length && (f(PI / 2 + h) - f(PI / 2 - h)) / h < 1e-6 && f(PI / 2 + h) / h > 0.99; })() && g('Q21', '0, π/2 e π'));
una('Q22', function (o) { var m = /^([\[\]])(\d+), (\S+)([\[\]])$/.exec(o), chiuso = m[1] === '[' && m[4] === ']', l = m[3] === '+∞' ? INF : +m[3] - +m[2]; return !chiuso && !(l > 2 * PI); });
t('Q23', rete(-50, 50, 1000).every(function (x) { return 2 + 3 / (1 + x * x) > 2; }) && g('Q23', 'massimo'));
t('Q26: può averne più di due', zeri(function (x) { return pow(x * x - 4, 2) / 4 - 3 + 0; }, -5, 5) === 4 && g('Q26', 'ha almeno due soluzioni'));
una('Q29', function (o) { var c = parseFloat(N(o.split(',')[0].replace(/ .*/, '').replace('non', '9'))); return abs(c - 1e9 / (1e9 + 1)) < 1e-6; });
una('Q31', function (o) { var p = { 'a_n = 2nπ e b_n = (2n + 1)π': [function (n) { return 2 * n * PI; }, function (n) { return (2 * n + 1) * PI; }], 'a_n = nπ + π/2 e b_n = 2nπ + π/2': [function (n) { return n * PI + PI / 2; }, function (n) { return 2 * n * PI + PI / 2; }], 'a_n = 1/n e b_n = −1/n': [function (n) { return 1 / n; }, function (n) { return -1 / n; }], 'a_n = 2nπ e b_n = 4nπ': [function (n) { return 2 * n * PI; }, function (n) { return 4 * n * PI; }] }[o], f = function (x) { return x * cos(x) - 7; }; return [50, 51, 400].every(function (n) { return f(p[0](n)) * f(p[1](n)) < 0; }); });
una('Q32', function (o) { var f = { 'x⁴ − x²': function (x) { return pow(x, 4) - x * x; }, '|x|': abs, 'x³': function (x) { return x * x * x; }, '∛(x²)': function (x) { return M.cbrt(x * x); } }[o]; return f(-1) === f(1) && abs(f(1e-7) / 1e-7 - f(-1e-7) / -1e-7) < 1e-3; });
t('Q35', (function () { var c = function (x) { return M.acos((sin(x) - x) / (-x * x * x / 6)); }; return abs(c(1) - c(0.5)) > 0.1 && c(1) > 0 && c(1) < 1 && abs(c(1) - 0.5) > 0.01; })() && g('Q35', 'sta tra 0 e x e dipende da x'));
una('Q37', function (o) { var v = function (L) { return L.every(function (x) { return exp(x) >= 1 + x + x * x / 2 - 1e-12; }); }, p = v(rete(0, 20, 500)), n = v(rete(-20, 0, 500)); return o === (p && n ? 'per ogni x reale' : p ? 'per ogni x ≥ 0, ma non per x < 0' : 'per ogni x ≤ 0, ma non per x > 0'); });
t('Q39, Q41', g('Q39', 'si pone f(x₀) = g(x₀) = 0, e così f e g sono continue in x₀') && g('Q41', 'P e f hanno le stesse derivate fino all\'ordine n'));

/* ---------- esercizi 1 e 2 ---------- */
function interv(o) { return o.slice(1, -1).split(', ').map(N); }
var c0 = function (x) { return x * x * x + x - 5; }, z0 = bis(c0, 1, 2);
['P1a', 'P1b'].forEach(function (i) { una(i, function (o) { var I = interv(o); return c0(I[0]) * c0(I[1]) < 0; }, z0); });
t('P1c', zeri(function (x) { return exp(x) + x - 2; }, -50, 50) === 1 && g('P1c', '1'));
una('P1d', function (o) { var I = interv(o), e = est(function (x) { return x * x - 2 * x; }, 0, 3); return abs(I[0] - e.m) < 1e-6 && abs(I[1] - e.M) < 1e-6; });
t('P1e', g('P1e', 'il dominio non è un intervallo'));
t('P1f', [1, -2, 3, -1, 1].filter(function (v, i, L) { return i && v * L[i - 1] < 0; }).length === +giusta('b8-P1f'));
una('P2a', function (o) { var I = interv(o); return cresce(function (x) { return -(x * x * x - 3 * x * x); }, I[0], I[1]); });
function param(id, f, V) { una(id, function (o) { return V.every(function (k) { var v = /^ogni/.test(o) ? true : Function('k', 'return ' + o.replace(/a/g, 'k').replace(/−/g, '-').replace('≥', '>=').replace('≤', '<='))(k); return v === f(k); }); }); }
param('P2b', function (k) { return cresce(function (x) { return x * x * x + k * x; }, -3, 3); }, [-2, -1, -0.5, 0, 0.5, 2]);
param('P2d', function (k) { return cresce(function (x) { return k * x + cos(x); }, -10, 10.1); }, [-2, -1, -0.5, 0, 0.5, 0.9, 1, 1.5]);
param('P4f', function (a) { return tipo(function (x) { return cos(x) + a * x * x; }, 0, 0.1) === 'max'; }, [-1, 0, 0.3, 0.49, 0.5, 0.6, 1]);
t('P2c', cresce(function (x) { return 3 * x - cos(x); }, -20, 20) && g('P2c', 'una sola per ogni λ'));
t('P2e', cresce(function (x) { return x - at(x); }, -2, 2) && g('P2e', 'strettamente crescente'));
una('P2f', function (o) { var f = { 'sen x ≤ x': function (x) { return x - sin(x); }, 'sen x ≥ x/2': function (x) { return sin(x) - x / 2; }, 'e^x ≤ 1 + x': function (x) { return 1 + x - exp(x); }, 'arctg x ≥ x': function (x) { return at(x) - x; } }[o]; return rete(0, 30, 3000).every(function (x) { return f(x) >= -1e-12; }); });

/* ---------- esercizi 3 e 4 ---------- */
function tipi(f, L) { return L.map(function (x) { return abs(d1(f, x)) < 1e-6 ? tipo(f, x) : 'non stazionario'; }).join(); }
t('P3a', tipi(function (x) { return pow(x, 4) - 2 * x * x; }, [-1, 0, 1]) === 'min,max,min' && g('P3a', '0 di massimo locale, ±1 di minimo'));
t('P3b', tipi(function (x) { return pow(x, 4) - 4 * x * x * x; }, [0, 3]) === 'disc,min' && g('P3b', '0 flesso discendente, 3 di minimo'));
t('P3c', tipi(function (x) { return x * x * exp(-x); }, [0, 2]) === 'min,max' && g('P3c', '0 di minimo, 2 di massimo locale'));
cla('P3d', function (x) { return -pow(x - 2, 3) / 2; }, 2); cla('P3e', function (x) { return -pow(x, 4) / 24; });
t('P3f', (function () { var f = function (x) { return abs(x * x - 1); }; return tipo(f, 1) === 'min' && f(1 + 1e-7) / 1e-7 > 1.9 && f(1 - 1e-7) / -1e-7 < -1.9; })() && g('P3f', 'di minimo, e f lì non è derivabile'));
t('P3g', tipo(function (x) { return x ? x * exp(-1 / x / x) : 0; }, 0, 0.2) === 'asc' && g('P3g', 'non è né di massimo né di minimo'));
cla('P4a', function (x) { return cos(x) + x * x / 2; }); cla('P4b', function (x) { return sin(x) - x; }); cla('P4c', function (x) { return x * sin(x) - x * x; }); cla('P4d', function (x) { return M.log1p(x * x) - x * x + pow(x, 5); }); cla('P4e', function (x) { return tg(x) - sin(x); });

/* ---------- esercizi 5 e 6 ---------- */
var cu = function (x) { return x * x * x - 3 * x; };
Mm('P5a', cu, 0, 3); Mm('P5c', function (x) { return abs(x * x - 2 * x); }, 0, 3); Mm('P5d', function (x) { return sq(x) - x; }, 0, 4);
t('P5b', (function () { var e = est(cu, -2, 2); return rete(-2, 2, 400).filter(function (x) { return abs(cu(x) - e.M) < 1e-9; }).length === 2; })() && g('P5b', '2'));
t('P5e', abs(est(function (x) { return x + 1 / x; }, 0.001, 100).m - 2) < 1e-6 && g('P5e', 'ha minimo 2 e non ha massimo'));
vale('P5f', est(function (x) { return x * exp(-x * x); }, -5, 5).M);
t('P5g', (function () { var f = function (x) { return x * x * exp(-x); }; return f(-50) > 1e20 && f(0) === 0 && abs(est(f, 0, 50).M - 4 / E / E) < 1e-6; })() && g('P5g', 'ha minimo 0 e non ha massimo'));
t('P5h', (function () { var e = est(function (x) { return x * x - x; }, 1e-9, 2); return abs(e.m + 0.25) < 1e-6 && e.M === 2; })() && g('P5h', 'ha minimo −1/4 e massimo 2'));
vale('P6a', est(function (x) { return x * exp(-2 * x); }, 0, 20).M); vale('P6b', est(function (u) { return u / exp(u / 2); }, -2, 40).M);
vale('P6c', max.apply(null, rete(0, 60, 60).map(function (n) { return n * n * n / pow(2, n); })));
t('P6d', (function () { var f = function (n) { return n * exp(-n * n / 12); }, L = rete(0, 20, 20).map(f); return L.indexOf(max.apply(null, L)) === 2 && abs(f(2) - 1.433) < 5e-4 && abs(f(3) - 1.417) < 5e-4 && sq(6) - 2 < 3 - sq(6) + 0.2; })() && /^n = 2, /.test(giusta('b8-P6d')));
una('P6e', function (o) { var m = /è (\S+)$/.exec(o); return m && abs(N(m[1]) - est(function (x) { return pow(sin(x), 4) + pow(cos(x), 2); }, 0, 2 * PI).m) < 1e-6; });

/* ---------- esercizi 7 e 8 ---------- */
una('P7a', function (o) { var l = N(o.replace('λ = ', '')), n = 0; for (var k = 100; k < 110; k++) if (zeri(function (x) { return sin(x) + 1 / (1 + x * x) - l; }, 2 * k * PI, 2 * k * PI + PI / 2, 3) || zeri(function (x) { return sin(x) + 1 / (1 + x * x) - l; }, 2 * k * PI + PI / 2, 2 * k * PI + PI, 3)) n++; return n === 10; });
t('P7a: massimo circa 1,34', abs(est(function (x) { return sin(x) + 1 / (1 + x * x); }, -20, 20).M - 1.34) < 0.005);
function lag(id, f, a, c) { var m = (f(c) - f(a)) / (c - a); vale(id, bis(function (x) { return d1(f, x, 1e-6) - m; }, a + 1e-3, c - 1e-3), 1e-4); }
lag('P7b', function (x) { return x * x * x; }, 0, 3); lag('P7c', sq, 0, 4); lag('P7d', ln, 1, E);
vale('P7e', bis(function (x) { return 2 * x - 3 * x * x; }, 0.1, 1)); vale('P7f', 2 + 3 * 4);
t('P7g', zeri(function (x) { return x * x * x - x; }, -3, 3.1) === 3 && zeri(function (x) { return 3 * x * x - 1; }, -3, 3.1) === 2 && g('P7g', '3'));
vale('P8a', 1e-4 / 24); vale('P8b', 3 * 1e-3 / 6);
t('P8a, P8b: errori veri sotto la stima', abs(cos(0.1) - (1 - 1 / 200)) < 1 / 240000 && abs(exp(0.1) - (1.1 + 1 / 200)) < 1 / 2000 && abs(sin(1) - (1 - 1 / 6 + 1 / 120)) < 1 / 5040);
una('P8c', function (o) { var fa = function (n) { return n < 2 ? 1 : n * fa(n - 1); }, st = function (d) { var k = d + 1; if (k % 2 === 0) k++; return 1 / fa(k); }; return st(+o) <= 1e-3 && [1, 2, 3, 4, 5, 6].filter(function (d) { return st(d) <= 1e-3; })[0] === +o; });
una('P8d', function (o) { var f = { 'log(1 + x) ≥ x − x²/2': function (x) { return M.log1p(x) - x + x * x / 2; }, 'log(1 + x) ≥ x': function (x) { return M.log1p(x) - x; }, 'log(1 + x) ≤ x − x²/2': function (x) { return x - x * x / 2 - M.log1p(x); }, 'log(1 + x) ≥ x − x²/3': function (x) { return M.log1p(x) - x + x * x / 3; } }[o]; return rete(0, 20, 5000).every(function (x) { return f(x) >= -1e-14; }); });
vale('P8e', (sin(2 + 1e-6) - sin(2 - 3e-6)) / 1e-6, 1e-4); vale('P8f', (at(1 + sin(1e-5)) - at(cos(1e-5))) / (exp(1 + sin(1e-5)) - exp(cos(1e-5))), 1e-4); vale('P8g', 1e8 * at(1 / (1 + 1e4 * (1e4 + 1))), 1e-3);

/* ---------- risposte svolte: fatti numerici citati ---------- */
t('RA1: tre zeri di x³ − x su [−2, 2]', zeri(function (x) { return x * x * x - x; }, -2, 2.01) === 3);
t('RA8: x²·sen(1/x) cambia segno vicino a 0', (function () { var f = function (x) { return x * x * sin(1 / x); }; return f(1 / (200 * PI + PI / 2)) > 0 && f(1 / (200 * PI - PI / 2)) < 0; })());
t('RA9: e^(−1/x²), −e^(−1/x²), x·e^(−1/x²)', [1, -1, 0].map(function (k) { return tipo(function (x) { return x ? (k || x) * exp(-1 / x / x) : 0; }, 0, 0.2); }).join() === 'min,max,asc');
t('RA12: [3, 25[ contiene un periodo', 25 - 3 > 2 * PI);
t('RA21: errore di 1/10 − 1/6000', abs(sin(0.1) - 0.1 + 1 / 6000) < 1e-5 / 120);

/* ---------- formule ---------- */
global.AnCalc = require('../materie/analisi/core/calc.js');
(function () { var L = {}; global.FORMULARI = { analisi: { blocco: function (n, ti, cb) { cb(function (id, u, ti, f, o) { L[id] = { u: u, o: o }; }); } } }; require('../materie/analisi/b8/formule.js'); var U = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); });
 t('formule: unità e voci esistenti', Object.keys(L).every(function (k) { return /^te-/.test(k) && U[L[k].u] && L[k].o.cond && (L[k].o.voci || '').split(' ').every(function (v) { return !v || b.voci.some(function (z) { return z.id === 'b8-' + v; }); }); }), Object.keys(L).length);
 var z = L['te-zero'].o, m = L['te-maxmin'].o, r = m.fn({ s: 'x·e^(−x)', a: '0', b: '5' }), er = 0; t('calcolatrice dello zero', abs(z.fn({ s: 'cos x − x', a: '0', b: '1' })[0][2] - bis(function (x) { return cos(x) - x; }, 0, 1)) < 1e-9 && abs(z.fn(z.es.d)[0][2] - z0) < 1e-9);
 t('calcolatrice di massimo e minimo', abs(r[0][2] - 1 / E) < 1e-9 && abs(r[1][2] - 1) < 1e-4 && r[2][2] === 0 && r[3][2] === 0, r.map(function (x) { return x[2]; }).join());
 [[z, { s: 'x²', a: '1', b: '2' }], [m, { s: '1/x', a: '−1', b: '1' }], [m, { s: 'x', a: '2', b: '1' }]].forEach(function (q) { try { q[0].fn(q[1]); } catch (e) { er++; } }); t('dati sbagliati: messaggio', er === 3, er); })();
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
