/* Test dei dati del Blocco 5 di Analisi (materie/analisi/b5/dati.js e risposte.js), senza AnCalc.
 * Derivate: ogni opzione è tradotta in una funzione e confrontata con le differenze finite di f; limiti: valore numerico; tangenti: retta
 * confrontata con f. Solo l'opzione giusta deve coincidere. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/analisi/materia.js');
require('../materie/analisi/b5/dati.js');
require('../materie/analisi/b5/risposte.js');
var ok = 0, ko = 0, M = Math, PI = M.PI, E = M.E, sin = M.sin, cos = M.cos, tg = M.tan, at = M.atan, ln = M.log, l1 = M.log1p, e1 = M.expm1, sq = M.sqrt, abs = M.abs, exp = M.exp, pow = M.pow;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined && info !== '' ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.analisi.blocchi.filter(function (x) { return x.id === 'b5'; })[0], Q = b.quesiti, ID = Object.keys(Q);
function opz(id) { return Q[id].o.map(function (o) { return o.slice(3); }); }
function giusta(id) { return opz(id)[Q[id].a]; }
function una(id, F, info) { id = 'b5-' + id; var bu = opz(id).filter(F); t(id + ': ' + giusta(id), bu.length === 1 && bu[0] === giusta(id), bu.length === 1 ? info : bu.join(' | ')); }

/* ---------- struttura ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('prefissi a) b) c) d)', ID.every(function (i) { return Q[i].o.every(function (o, k) { return o.indexOf('abcd'[k] + ') ') === 0; }); }));
t('opzioni diverse e nessuna risposta incerta', ID.every(function (i) { var o = opz(i); return Q[i].a !== null && Q[i].f && o.every(function (x, k) { return o.indexOf(x) === k; }); }));
t('id nel formato', b.voci.every(function (v) { return /^b5-(RA\d+|Q\d+|P\d[a-z]|D\d+)$/.test(v.id); }));
(function () { var senza = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { ['ra', 'q'].forEach(function (ty) { if (!b.voci.some(function (v) { return v.u === u.id && (ty === 'ra' ? v.typ === 'ra' : Q[v.id]); })) senza.push(u.id + ' ' + ty); }); }); }); t('ogni unità ha recupero attivo e quesiti', !senza.length, senza.join()); })();
t('ogni domanda aperta ha la risposta svolta', Object.keys(b.testi).every(function (i) { return b.risposte[i]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }));
var pos = [0, 0, 0, 0], vf = { Vero: 0, Falso: 0 }; ID.forEach(function (i) { if (Q[i].o.length === 2) vf[giusta(i)]++; else pos[Q[i].a]++; });
t('risposte giuste distribuite', pos.every(function (n) { return n >= 7; }) && vf.Vero >= 5 && vf.Falso >= 5, pos + ' · ' + JSON.stringify(vf));
(function () { var L = ID.filter(function (i) { return Q[i].o.length === 4; }), n = L.filter(function (i) { var g = giusta(i).length; return opz(i).every(function (o) { return o === giusta(i) || o.length < g; }); }).length; t('l\'opzione giusta non è quasi sempre la più lunga', n / L.length < 0.45, n + ' su ' + L.length); })();

/* ---------- lettura delle scritte ---------- */
var AP = { '²': 2, '³': 3, '⁴': 4, '⁵': 5 };
function js(s) {
 s = s.replace(/−/g, '-').replace(/·/g, '*').replace(/(sen|cos|tg)²x/g, 'P($1 x,2)').replace(/([²³⁴⁵])/g, function (c) { return '**' + AP[c]; }).replace(/\^/g, '**').replace(/log\|x\|/g, 'L(A(x))').replace(/\|x\|/g, 'A(x)').replace(/log (\w+)/g, 'L($1)').replace(/(sen|cos|tg) x/g, '$1(x)').replace(/sen\(/g, 'S(').replace(/cos\(/g, 'K(').replace(/tg\*\*2\(/g, 'T2(').replace(/tg\(/g, 'T(').replace(/log\(/g, 'L(').replace(/√\(/g, 'R(').replace(/√(\d)/g, 'R($1)').replace(/π/g, 'PI').replace(/\be\b/g, 'E');
 return s.replace(/(\d|\))(?=[xSKTLRPE(])/g, '$1*').replace(/\bx(?=\()/g, 'x*').replace(/(^|[(\s*\/+-])-(\w+(?:\([^()]*\))?\*\*)/g, '$1-1*$2');
}
function fun(s) { var c = js(s); try { var f = Function('x', 'S', 'K', 'T', 'T2', 'L', 'R', 'A', 'P', 'E', 'PI', 'return ' + c); f(0.5, sin, cos, tg, tg, ln, sq, abs, pow, E, PI); } catch (e) { throw new Error(s + ' → ' + c + ': ' + e.message); } return function (x) { return f(x, sin, cos, tg, function (z) { return tg(z) * tg(z); }, ln, sq, abs, pow, E, PI); }; }
t('lettura delle scritte', abs(fun('x^(sen x)·(cos x·log x + sen x/x)')(1.3) - pow(1.3, sin(1.3)) * (cos(1.3) * ln(1.3) + sin(1.3) / 1.3)) < 1e-12 && abs(fun('−2x/(1 + x²)²')(2) + 4 / 25) < 1e-12 && abs(fun('3·log 2·2^(3x)')(1) - 24 * ln(2)) < 1e-12 && abs(fun('e^(sen²x)·cos²x')(1) - exp(pow(sin(1), 2)) * pow(cos(1), 2)) < 1e-12 && abs(fun('−(3x² + 2)·cos(x³ + 2x)')(1) + 5 * cos(3)) < 1e-12);

/* ---------- derivate ---------- */
function d1(f, x) { var h = 1e-3; return (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h); }
function D(id, f, xs, k) { xs = xs || [0.3, 0.7, 1.2]; una(id, function (o) { var g = fun(o); return xs.every(function (x) { var v = k ? k(x) : d1(f, x); return abs(g(x) - v) < 1e-6 * M.max(1, abs(v)); }); }); }
D('P5a', function (x) { return x * x * exp(x); }); D('P5b', function (x) { return (x * x - 1) / (x * x + 1); }); D('P5c', function (x) { return sin(x * x * x + 2 * x); }); D('P5d', function (x) { return exp(pow(sin(x), 2)); }); D('P5e', function (x) { return at(x * x); });
D('P5f', function (x) { return ln(cos(x)); }); D('P5g', function (x) { return sq(1 + x * x); }); D('P5h', function (x) { return pow(2, 3 * x); }, [0.3, 0.7, 1.1]); D('P5i', function (x) { return pow(x, sin(x)); }); D('P5l', function (x) { return M.asin(2 * x); }, [0.1, -0.2, 0.3]);
D('P5n', function (x) { return pow(x, 1 / x); }, [1]); D('Q25', function (x) { return M.asin(x) + M.acos(x); }, [0.1, -0.5]);
function d2(f) { return function (x) { return d1(function (z) { return d1(f, z); }, x); }; }
D('P6a', null, undefined, d2(function (x) { return x * exp(x); })); D('P6c', null, undefined, d2(at));
una('P6b', function (o) { var g = fun(o), f = function (z) { return sin(2 * z); }, h = 0.02; return [0.4, 0.9].every(function (x) { return abs((f(x + 2 * h) - 4 * f(x + h) + 6 * f(x) - 4 * f(x - h) + f(x - 2 * h)) / pow(h, 4) - g(x)) < 0.02; }); });
t('P5m: inversa', (function () { var inv = function (y) { var a = -5, c = 5; for (var i = 0; i < 90; i++) { var m = (a + c) / 2; if (m * m * m + m + 1 > y) c = m; else a = m; } return a; }; return abs(d1(inv, 3) - 0.25) < 1e-6 && giusta('b5-P5m') === '1/4' && abs(inv(3) - 1) < 1e-12; })());
t('Q21: reciproco', (function () { var f = function (x) { return 2 + sin(x); }, v = d1(function (x) { return 1 / f(x); }, 0.7), u = f(0.7), w = d1(f, 0.7); return abs(v + w / u / u) < 1e-8 && [1 / w, w / u / u, -1 / w].every(function (z) { return abs(z - v) > 1e-3; }) && giusta('b5-Q21') === '−f′/f²'; })());
t('Q22, Q23', giusta('b5-Q22') === '1/4' && giusta('b5-Q23') === String((-1) * 3).replace('-', '−'));
D('Q27', function (x) { return ln(pow(x, 10)); }, [-0.7, -2, -1.3]);

/* ---------- tangenti e derivabilità ---------- */
function tang(id, f, x0) { una(id, function (o) { var r = fun(o.replace('y = ', '')); return abs(r(x0) - f(x0)) < 1e-9 && abs(r(x0 + 1) - r(x0) - d1(f, x0)) < 1e-6; }); }
tang('P4a', function (x) { return x * x * x - x; }, 1); tang('P4b', function (x) { return exp(2 * x); }, 0);
una('P4c', function (o) { if (!/=/.test(o)) return false; var x = fun(o.replace('x₀ = ', ''))(0); return abs(ln(x) - x * d1(ln, x)) < 1e-6; });
una('P4d', function (o) { var x = o.replace('solo ', '').split(' e ').map(function (z) { return +z.replace('x = ', '').replace('−', '-'); }); return x.length === 2 && x.every(function (z) { return abs(3 * z * z - 12) < 1e-9; }); });
function rap(f, h) { return (f(h) - f(0)) / h; }
t('P3a: x·|x|', abs(rap(function (x) { return x * abs(x); }, 1e-6)) < 1e-5 && giusta('b5-P3a') === 'è derivabile, con f′(0) = 0');
(function () { var f = function (x) { return x ? x * sin(1 / x) : 0; }, g = function (x) { return x ? x * f(x) : 0; }, h1 = 1 / (2 * PI * 1e4 + PI / 2), h2 = 1 / (2 * PI * 1e4 + 3 * PI / 2); t('P3b: rapporto 1 e −1 lungo due successioni, continua', abs(rap(f, h1) - 1) < 1e-6 && abs(rap(f, h2) + 1) < 1e-6 && abs(f(1e-7)) < 1e-6 && giusta('b5-P3b') === 'continua ma non derivabile'); t('P3c: rapporto → 0', [h1, h2, -h1].every(function (h) { return abs(rap(g, h)) < 1e-4; }) && giusta('b5-P3c') === 'derivabile con f′(0) = 0'); })();
t('P3d: derivate laterali', (function () { var f = function (x) { return abs(x * x - 4); }, s = (f(2 - 1e-6) - f(2)) / -1e-6, d = f(2 + 1e-6) / 1e-6; return abs(s + 4) < 1e-4 && abs(d - 4) < 1e-4; })() && giusta('b5-P3d') === '−4 e 4');
una('P3e', function (o) { var m = /a = (\S+), b = ([−\d]+)$/.exec(o); if (!m) return false; var a = +m[1], c = +m[2].replace('−', '-'); return a + c === 1 && a === 2; });

/* ---------- limiti ---------- */
function val(s) { return s === 'non esiste' ? 'no' : s === '+∞' ? Infinity : s === '−∞' ? -Infinity : fun(s)(0); }
function L(id, f, xs, lato) {
 var y = xs.map(f), a = y[y.length - 1], c = lato ? a : f(-xs[xs.length - 1]), v = abs(a) > 20 && abs(a) > 1.5 * abs(y[0]) ? (a * c < 0 ? 'no' : a > 0 ? Infinity : -Infinity) : (a + c) / 2;
 una(id, function (o) { var w = val(o); return typeof v === 'string' || typeof w === 'string' || !isFinite(v) || !isFinite(w) ? v === w : abs(v - w) < 0.02 * M.max(1, abs(w)); }, v);
}
var Z = [1e-2, 1e-4], ZZ = [0.1, 0.01], I = [1e2, 1e5];
L('P1a', function (x) { return (e1(2 * x) + 2 * pow(sin(x / 2), 2)) / (x + sin(x)); }, Z); L('P1b', function (x) { return (sin(4 * x + x * x) + at(x * x)) / (tg(x) + x); }, Z); L('P1c', function (x) { return (at(3 * x + pow(x, 5)) - exp(x) + cos(x) + tg(4 * x)) / (x + l1(2 * x + x * x)); }, Z);
L('P1d', function (x) { return (3 * x * x + pow(sin(x + x * x * x), 2)) / (2 * pow(sin(x / 2), 2)); }, Z); L('P1e', function (x) { return (tg(x) + sin(x)) / (x * at(x)); }, Z, 1); L('P1f', function (x) { return (sq(1 + 3 * x) - sq(1 - x)) / x; }, Z); L('P1g', function (x) { return (pow(sin(x), 4) + pow(x, 5)) / (2 * pow(sin(x * x / 2), 2)); }, Z);
L('P2a', function (n) { return n * at(3 * n / (n * n + 1)); }, I, 1); L('P2b', function (n) { return n * at(n / (n + 1)); }, I, 1); L('P2c', function (n) { return sq(n) * e1(ln(n) / n); }, [1e4, 1e8], 1);
L('P7a', function (x) { return x * x * at(1 / (x * x)); }, [10, 100], 1); L('P7b', function (h) { return l1(h) / (h * (2 + h)); }, Z); L('P7c', function (x) { return (2 * x - sin(x)) / (x + sin(x)); }, I, 1); L('P7d', function (x) { return (1 + sin(x)) / x; }, Z, 1); L('P7e', function (x) { return (x * (exp(x) - 1 - x) + x * x * x) / (x * x * x); }, [0.05, 0.002]);
t('P7a: π/2 − arctg y = arctg(1/y)', abs(PI / 2 - at(7) - at(1 / 7)) < 1e-14);
t('P7f: passaggi di De L\'Hôpital', (function () { var N = [function (x) { return x - sin(x); }, function (x) { return 1 - cos(x); }, sin, cos], G = [function (x) { return x * x * x; }, function (x) { return 3 * x * x; }, function (x) { return 6 * x; }, function () { return 6; }], k = 0; while (N[k](0) === 0 && G[k](0) === 0) k++; return String(k) === giusta('b5-P7f'); })());
/* parametri */
una('P2d', function (o) { if (!/=/.test(o)) return false; var a = +o.replace('a = ', ''), F = function (n) { return (5 * pow(n, a) - n * n) / (n * n * n + n + 1); }; return abs(F(1e6) - F(1e5)) < 1e-3 && abs(F(1e6)) > 0.1; });
(function () { var F = function (a) { var n = 1e6; return pow(n, a) * sin(n / (pow(n, 5) + 1)); }; una('P2e', function (o) { var m = /^\+∞ per a > (\d)/.exec(o); if (!m) return false; var a = +m[1]; return abs(F(a) - 1) < 1e-3 && F(a - 0.5) < 0.01 && F(a + 0.5) > 100; }); })();
una('P2f', function (o) { var F = function (a) { return pow(a, 5000) / 25e6 < 1e-3; }, dentro = { '0 ≤ a ≤ 1': function (a) { return a <= 1; }, '0 ≤ a < 1': function (a) { return a < 1; }, 'ogni a ≥ 0': function () { return true; }, 'a > 1': function (a) { return a > 1; } }[o]; return [0, 0.5, 1, 1.1, 2].every(function (a) { return F(a) === dentro(a); }); });

/* ---------- o piccolo: funzioni di prova ---------- */
function va0(f) { return abs(f(1e-3)) < 0.1 && abs(f(1e-6)) < 0.5 * abs(f(1e-3)) + 1e-12; }
una('Q9', function (o) { var f = { 'x·(1 − cos x)': function (x) { return x * 2 * pow(sin(x / 2), 2); }, '1 − cos x': function (x) { return 2 * pow(sin(x / 2), 2); }, 'sen²x': function (x) { return pow(sin(x), 2); }, 'x·log(1 + x)': function (x) { return x * l1(x); } }[o]; return va0(function (x) { return f(x) / (x * x); }); });
/* rappresentanti "peggiori": o(x^a) ≈ x^(a + 0,05) */
var o_ = function (a) { return function (x) { return pow(x, a + 0.05); }; };
una('Q6', function (o) { var f = function (x) { return x * x * o_(1)(x) + o_(4)(x); }, m = /^o\(x(.?)\)$/.exec(o); return m && (m[1] === '' ? false : va1(f, AP[m[1]]) && !va1(f, AP[m[1]] + 1)); });
function va1(f, n) { return f(1e-40) / pow(1e-40, n) < 0.05; }
una('Q7', function (o) { var f = function (x) { return o_(3)(x) + pow(o_(1)(x), 4) + o_(1)(x) * o_(2)(x); }; return va1(f, +o) && !va1(f, +o + 1); });
una('Q11', function (o) { var p = fun(o.replace(' + o(x)', '').replace('√x', 'R(x)')); return va0(function (x) { return (sq(1 + x) - p(x)) / x; }); });
una('Q15', function (o) { return { 'n·arctg(n/(n² + 1))': 1e6 / (1e12 + 1), 'n·arctg(n/(n + 1))': 1e6 / (1e6 + 1), 'arctg(n)/n': 1e6, 'arctg(n² + 1)': 1e12 }[o] < 1e-3; });
/* vero/falso: controlli numerici dove si può, e l'elenco fissato */
function V(k, vero) { t('b5-' + k + ': ' + giusta('b5-' + k), vero === (giusta('b5-' + k) === 'Vero')); }
V('Q1', va0(function (x) { return (1 / x) / (1 / (x * x)); })); V('Q2', ln(1e100) / 1e100 < 1e-3); V('Q3', pow(1e-3, 3) - pow(1e-3, 4) === 0); V('Q4', va1(o_(4), 3)); V('Q5', pow(1e9, 3) / pow(1e9, 3) < 0.1); V('Q8', abs(1e-3 - 1) < 0.01); V('Q10', va0(function (x) { return 2 * pow(sin(x / 2), 2) / x; }));
V('Q12', va0(function (x) { return (x * x / 2 + pow(x, 1.5)) / (x * x); })); V('Q13', sin(0.1) / tg(0.1) === 1); V('Q14', !va0(function (x) { return 2 * pow(sin(x / 2), 2) / x; })); V('Q16', M.cbrt(1e-12) / 1e-12 < 1e6); V('Q26', abs(d1(function (x) { return pow(x, x); }, 1.5) - 1.5 * pow(1.5, 0.5)) < 1e-3); V('Q24', abs(d1(function (x) { return 3 * exp(x); }, 1) - 3 * E) > 1e-3); V('Q30', !(abs((1e6 + cos(1e6)) / 1e6 - 1) < 1e-5 && abs((1e8 + cos(1e8)) / 1e8 - 1) < 1e-7));
var VF = { Q1: 'V', Q2: 'V', Q3: 'F', Q4: 'V', Q5: 'F', Q8: 'F', Q10: 'V', Q12: 'F', Q13: 'F', Q14: 'F', Q16: 'F', Q17: 'F', Q18: 'V', Q19: 'F', Q20: 'V', Q24: 'F', Q26: 'F', Q28: 'V', Q29: 'F', Q30: 'F', Q31: 'V' };
t('vero/falso come deciso', ID.filter(function (i) { return Q[i].o.length === 2; }).every(function (i) { return VF[i.slice(3)] === giusta(i)[0]; }) && Object.keys(VF).length === vf.Vero + vf.Falso);

/* ---------- risposte svolte ---------- */
var R = b.risposte; function d(id, s, c) { t(id + ' · ' + s, R['b5-' + id].indexOf(s) >= 0 && c); }
d('RA7', 'Il limite è 2/(1/2) = 4', abs((1e-4 + pow(sin(1e-2), 2)) / (2 * pow(sin(5e-3), 2)) - 4) < 1e-3); d('RA8', '→ 1', abs(1e5 * at(1e-5) - 1) < 1e-6);
(function () { var F = function (a) { var n = 1e7; return (2 * pow(n, a) - n * n * n) / (pow(n, 4) + n * n * n + 10); }; d('RA9', '+∞ per a > 4, 2 per a = 4, 0 per 0 ≤ a < 4', F(4.5) > 1e3 && abs(F(4) - 2) < 1e-3 && abs(F(3.5)) < 1e-2 && abs(F(1)) < 1e-2); })();
d('RA16', 'x^x·(log x + 1)', abs(d1(function (x) { return pow(x, x); }, 1.4) - pow(1.4, 1.4) * (ln(1.4) + 1)) < 1e-7); d('RA16', '(1 + sen x)^x·(log(1 + sen x) + x·cos x/(1 + sen x))', abs(d1(function (x) { return pow(1 + sin(x), x); }, 0.8) - pow(1 + sin(0.8), 0.8) * (ln(1 + sin(0.8)) + 0.8 * cos(0.8) / (1 + sin(0.8)))) < 1e-7);
d('RA17', '10/x', true); d('RA20', '1 − sen x', abs((1e6 + cos(1e6)) / 1e6 - 1) < 1e-5); d('RA21', 'si trova 2', abs((0.005 * (exp(0.005) - cos(0.005) - 0.005) + pow(0.005, 3)) / pow(0.005, 3) - 2) < 0.01);
d('RA15', '−1/√(1 − x²)', abs(d1(M.acos, 0.4) + 1 / sq(0.84)) < 1e-7); d('D8', '1/√(1 − y²)', abs(cos(M.asin(0.6)) - 0.8) < 1e-12); d('RA6', '1 + x² + o(x²)', va0(function (x) { return (e1(x * x) - x * x) / (x * x); }));
t('formule del formulario', [[tg, function (x) { return 1 + tg(x) * tg(x); }], [function (x) { return pow(3, x); }, function (x) { return pow(3, x) * ln(3); }], [M.asin, function (x) { return 1 / sq(1 - x * x); }], [at, function (x) { return 1 / (1 + x * x); }], [function (x) { return ln(abs(x)); }, function (x) { return 1 / x; }]].every(function (z) { return [0.3, 0.6].every(function (x) { return abs(d1(z[0], x) - z[1](x)) < 1e-6; }); }) && abs(d1(function (x) { return ln(abs(x)); }, -0.5) + 2) < 1e-6);
t('testi puliti', Object.keys(R).every(function (i) { return !/undefined|NaN|<[a-z\/]|\d-\d/.test(R[i]); }) && ID.every(function (i) { return !/undefined|\d-\d/.test(Q[i].t + Q[i].f + Q[i].o.join()); }));
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
