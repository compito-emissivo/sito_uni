/* Test dei dati del Blocco 6 di Analisi (materie/analisi/b6/dati.js e risposte.js), senza AnCalc.
 * Sviluppi: per ogni opzione si valuta (f − P)/h^n con h sempre più piccolo; deve andare a 0 solo per quella giusta.
 * Limiti: valore numerico della funzione vicino al punto, confrontato con tutte le opzioni. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/analisi/materia.js');
require('../materie/analisi/b6/dati.js');
require('../materie/analisi/b6/risposte.js');
var ok = 0, ko = 0, M = Math, PI = M.PI, E = M.E, sin = M.sin, cos = M.cos, tg = M.tan, at = M.atan, ln = M.log, l1 = M.log1p, e1 = M.expm1, sq = M.sqrt, abs = M.abs, exp = M.exp, pow = M.pow;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.analisi.blocchi.filter(function (x) { return x.id === 'b6'; })[0], Q = b.quesiti, ID = Object.keys(Q);
function opz(id) { return Q[id].o.map(function (o) { return o.slice(3); }); }
function giusta(id) { return opz(id)[Q[id].a]; }

/* ---------- struttura ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('prefissi a) b) c) d)', ID.every(function (i) { return Q[i].o.every(function (o, k) { return o.indexOf('abcd'[k] + ') ') === 0; }); }));
t('opzioni diverse e nessuna risposta incerta', ID.every(function (i) { var o = opz(i); return Q[i].a !== null && Q[i].f && o.every(function (x, k) { return o.indexOf(x) === k; }); }));
t('id nel formato', b.voci.every(function (v) { return /^b6-(RA\d+|Q\d+|P\d[a-z]|D\d+)$/.test(v.id); }));
(function () { var senza = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { ['ra', 'q'].forEach(function (ty) { if (!b.voci.some(function (v) { return v.u === u.id && (ty === 'ra' ? v.typ === 'ra' : Q[v.id]); })) senza.push(u.id + ' ' + ty); }); }); }); t('ogni unità ha recupero attivo e quesiti', !senza.length, senza.join()); })();
t('ogni domanda aperta ha la risposta svolta', Object.keys(b.testi).every(function (i) { return b.risposte[i]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }));
var pos = [0, 0, 0, 0], vf = { Vero: 0, Falso: 0 }; ID.forEach(function (i) { if (Q[i].o.length === 2) vf[giusta(i)]++; else pos[Q[i].a]++; });
t('risposte giuste distribuite', pos.every(function (n) { return n >= 9; }) && vf.Vero >= 5 && vf.Falso >= 5, pos + ' · ' + JSON.stringify(vf));
(function () { var L = ID.filter(function (i) { return Q[i].o.length === 4; }), n = L.filter(function (i) { var g = giusta(i).length; return opz(i).every(function (o) { return o === giusta(i) || o.length < g; }); }).length; t('l\'opzione giusta non è quasi sempre la più lunga', n / L.length < 0.4, n + ' su ' + L.length); })();

/* ---------- lettura delle scritte ---------- */
var AP = { '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6 };
function js(s) {
 return s.replace(/−/g, '-').replace(/log\(/g, 'L(').replace(/log (\d+)/g, 'L($1)').replace(/√(\d+)/g, 'S($1)').replace(/([²³⁴⁵⁶])/g, function (c) { return '**' + AP[c]; }).replace(/\^/g, '**').replace(/(\d|\))\s*(?=[xhLSe(])/g, function (m, c, i, z) { return c + '*'; }).replace(/\be\b/g, 'E');
}
function fun(s) { return Function('x', 'E', 'L', 'S', 'var h = x; return ' + js(s).replace(/(^|[+(] ?|- ?)-?(?=x\*\*)/g, function (m) { return m; }).replace(/-(\w+\*\*\d)/g, '-($1)')); }
function P(s) { var f = fun(s.replace(/ \+ o\(.*$/, '')); return function (x) { return f(x, E, ln, sq); }; }
t('lettura delle scritte', abs(P('−x²/2 − 5x⁴/24 + o(x⁴)')(2) + 2 + 80 / 24) < 1e-12 && abs(P('e − (e/2)x² + o(x²)')(2) + E) < 1e-12 && abs(P('log(3 + 2√2)')(0) - M.acosh(3)) < 1e-12);

/* ---------- sviluppi ---------- */
/* g(h) = f(x₀ + h); n = ordine; opzione buona se |g − P|/h^n è piccolo e continua a scendere */
function buono(g, p, n) { var r = [0.08, 0.02].map(function (h) { return M.max(abs(g(h) - p(h)), abs(g(-h) - p(-h))) / pow(h, n); }); return r[1] < 0.12 && (r[1] < 0.5 * r[0] || r[1] < 1e-6); }
function sv(id, n, g) { id = 'b6-' + id; var bu = opz(id).filter(function (o) { return buono(g, P(o), n); }); t(id + ': ' + giusta(id), bu.length === 1 && bu[0] === giusta(id), bu.length === 1 ? undefined : bu.join(' | ')); }
sv('P1a', 3, function (x) { return sin(x) * cos(x); }); sv('P1b', 3, function (x) { return exp(x) * sin(x); }); sv('P1c', 4, function (x) { return cos(x) * cos(x); }); sv('P1d', 3, function (x) { return 2 * exp(x) - l1(x); });
sv('P1e', 3, function (x) { return sq(1 + 2 * x); }); sv('P1f', 4, function (x) { return 1 / (1 - x * x); }); sv('P1g', 4, function (x) { return sin(x) * sin(x); });
sv('P2a', 3, function (x) { return sin(x - x * x); }); sv('P2b', 3, function (x) { return exp(sin(x)); }); sv('P2c', 4, function (x) { return ln(cos(x)); }); sv('P2d', 4, function (x) { return cos(sin(x)); }); sv('P2e', 2, function (x) { return exp(cos(x)); });
sv('P2f', 4, function (x) { return 1 / cos(x); }); sv('P2g', 3, function (x) { return sin(x) / (1 + x); });
sv('P5a', 3, l1); sv('P5b', 2, function (x) { return 1 / (3 + x); }); sv('P5c', 2, function (h) { return sq(4 + h); }); sv('P5d', 3, function (h) { return 1 / (2 + h); }); sv('P5e', 3, function (h) { return cos(PI / 2 + h); }); sv('P5g', 2, function (h) { return tg(PI / 4 + h); }); sv('P6c', 3, M.tanh);
(function () { var g = function (h) { return pow(1 + h, 3) - 2 * (1 + h); }, bu = opz('b6-P5f').filter(function (o) { return [0.3, 1.7, -2.1].every(function (h) { return abs(g(h) - P(o)(h)) < 1e-9; }); }); t('b6-P5f: identità esatta', bu.length === 1 && bu[0] === giusta('b6-P5f')); })();
/* ordine esatto: (f − P)/x^n → 0 ma non per n + 1 */
function esatto(id, f, p, n) { var r = function (k, x) { return abs(f(x) - p(x)) / pow(x, k); }; t('b6-' + id + ': n = ' + n, giusta('b6-' + id) === String(n) && r(n, 0.05) < 0.1 && r(n, 0.05) < 0.6 * r(n, 0.1) && r(n + 1, 0.05) > 0.8 * r(n + 1, 0.1)); }
esatto('Q7', sin, function (x) { return x - x * x * x / 6; }, 4); esatto('P2h', function (x) { return cos(x * x); }, function (x) { return 1 - pow(x, 4) / 2; }, 7);

/* ---------- limiti ---------- */
function val(s) { return s === 'non esiste' ? 'no' : s === '+∞' ? Infinity : s === '−∞' ? -Infinity : P(s)(0); }
function L(id, f, xs, tol) {
 id = 'b6-' + id; xs = xs || [0.01, 0.002]; var y = xs.map(f), z = xs.map(function (x) { return x < 1 ? f(-x) : f(x); }), a = y[1], c = z[1], v = abs(a) > 30 && abs(a) > 2 * abs(y[0]) ? (a * c < 0 ? 'no' : a > 0 ? Infinity : -Infinity) : (a + c) / 2;
 var bu = opz(id).filter(function (o) { var w = val(o); return v === 'no' || w === 'no' || !isFinite(v) || !isFinite(w) ? v === w : abs(v - w) < (tol || 0.01) * M.max(1, abs(w)); }); t(id + ': limite = ' + giusta(id), bu.length === 1 && bu[0] === giusta(id), v);
}
L('P3a', function (x) { return (sin(x) - x) / pow(x, 3); }); L('P3b', function (x) { return (exp(x) - 1 - x - x * x / 2) / (x - sin(x)); }); L('P3c', function (x) { return (tg(x) - sin(x)) / pow(x, 3); }); L('P3d', function (x) { return (l1(x) - sin(x)) / (x * x); });
L('P3e', function (x) { return (cos(x) - exp(-x * x / 2)) / pow(x, 4); }, [0.1, 0.03]); L('P3f', function (x) { return (x * cos(x) - sin(x)) / (x - at(x)); }); L('P3g', function (x) { return (sq(1 + x) - 1 - x / 2) / (x * x); }); L('P3h', function (x) { return (exp(x * x) - cos(x)) / (x * l1(x)); });
L('P3i', function (x) { return (pow(at(x), 2) - pow(sin(x), 2)) / pow(x, 4); }, [0.1, 0.03]); L('P3l', function (x) { return (x - sin(x)) / pow(x, 4); }); L('P6a', function (x) { return (M.sinh(x) - sin(x)) / pow(x, 3); }); L('P6b', function (x) { return (M.cosh(x) - cos(x)) / (x * x); });
L('P8a', function (n) { return n * n * (1 - n * sin(1 / n)); }, [100, 1000]); L('P8b', function (n) { return n * (exp(n * l1(1 / n)) - E); }, [100, 3000]); L('P8c', function (n) { return exp(n * n * ln(cos(1 / n))); }, [100, 1000]);

/* ---------- parametri ---------- */
/* "a = 1, limite 1/2": per il valore proposto il limite è quello scritto */
function par(id, F, xs) { id = 'b6-' + id; var bu = opz(id).filter(function (o) { var m = /= (.+), limite (.+)$/.exec(o), a = val(m[1]), l = val(m[2]); return (xs || [0.003, -0.003]).every(function (x) { return abs(F(a, x) - l) < 0.02; }); }); t(id + ': ' + giusta(id), bu.length === 1 && bu[0] === giusta(id), bu.join(' | ')); }
par('P4a', function (a, x) { return (exp(x) - cos(x) - a * x) / (x * x); }); par('P4b', function (a, x) { return (l1(x) - a * sin(x) + x * x / 2) / pow(x, 3); }); par('P4d', function (a, x) { var A = pow(x, 3) + x, c = M.cbrt(A); return pow(x, a) * x / (c * c + c * x + x * x); }, [1e4, 1e5]); par('P8d', function (a, n) { return n * n * (e1(1 / n) - a / n); }, [1e3, 1e4]);
(function () { // P4c: 2x²/(√ + √)/x^α
 var F = function (a, x) { return 2 * x * x / (sq(1 + x + x * x) + sq(1 + x - x * x)) / pow(x, a); }, bu = opz('b6-P4c').filter(function (o) { var a = val(o.replace('α = ', '')), u = F(a, 1e-4), v = F(a, 1e-6); return u > 0.1 && u < 10 && abs(u / v - 1) < 0.01; }); t('b6-P4c: α = 2, limite 1', bu.length === 1 && bu[0] === giusta('b6-P4c') && abs(F(2, 1e-5) - 1) < 1e-3);
 var H = function (c, x) { return abs((cos(x) - 1 + c * pow(sin(x), 2)) / (x * x)); }; bu = opz('b6-P4e').filter(function (o) { return H(val(o), 0.001) < 1e-3; }); t('b6-P4e: b = 1/2, poi −x⁴/8', bu.length === 1 && bu[0] === giusta('b6-P4e') && abs((cos(0.03) - 1 + pow(sin(0.03), 2) / 2) / pow(0.03, 4) + 1 / 8) < 1e-3);
})();

/* ---------- parti principali: f/opzione → 1 ---------- */
function pp(id, f, xs) { id = 'b6-' + id; var bu = opz(id).filter(function (o) { var p = P(o); return xs.every(function (x) { return abs(f(x) / p(x) - 1) < 0.01; }); }); t(id + ': ' + giusta(id), bu.length === 1 && bu[0] === giusta(id), bu.join(' | ')); }
var P0 = [0.02, -0.02];
(function () { var f = function (x) { return pow(x, 4) - 3 * x * x + 5 * pow(x, 3); }; var o = opz('b6-P7a').filter(function (o) { return !/ /.test(o) && abs(f(1e-4) / P(o)(1e-4) - 1) < 0.01; }); t('b6-P7a: un solo termine, −3x²', o.length === 1 && o[0] === giusta('b6-P7a')); })();
pp('P7b', function (x) { return 4 * x * x - pow(x, 3) + 7; }, [1e4]); pp('P7c', function (x) { return x * sin(x) - l1(x * x); }, [0.05, -0.05]); pp('P7d', function (x) { return e1(x * x) - sin(x * x); }, [0.05, -0.05]); pp('P7e', function (x) { return 1 / (sq(x * x + 1) + x); }, [1e3, 1e4]);
(function () { var f = function (x) { return tg(x) - at(x); }, bu = opz('b6-P7f').filter(function (o) { return P0.every(function (x) { return abs(f(x) / P(o.split(', ')[1])(x) - 1) < 0.01; }) && +/ordine (\d)/.exec(o)[1] === M.round(M.log2(f(0.02) / f(0.01))); }); t('b6-P7f', bu.length === 1 && bu[0] === giusta('b6-P7f')); })();
function n(id, v) { id = 'b6-' + id; var bu = opz(id).filter(function (o) { return abs(val(o) - v) < 1e-9; }); t(id + ': ' + giusta(id), bu.length === 1 && bu[0] === giusta(id)); }
n('P6d', M.cosh(ln(2))); n('P6e', M.acosh(3)); n('Q29', M.round(M.log2((1 - cos(0.01)) / (1 - cos(0.0025)))));

/* ---------- domande da test ---------- */
/* derivata di ordine k in 0 con le differenze finite centrate */
function D(f, k, h) { var s = 0, c = 1; for (var i = 0; i <= k; i++) { s += (i % 2 ? -1 : 1) * c * f((k / 2 - i) * h); c = c * (k - i) / (i + 1); } return s / pow(h, k); }
function der(id, f, k, h) { var v = D(f, k, h), bu = opz('b6-' + id).filter(function (o) { return abs(val(o) - v) < 0.02 * M.max(1, abs(v)); }); t('b6-' + id + ': derivata ' + giusta('b6-' + id), bu.length === 1 && bu[0] === giusta('b6-' + id), v); }
der('Q1', function (x) { return 3 - 2 * x + 5 * x * x; }, 2, 0.1); der('Q11', function (x) { return x * x * exp(x); }, 5, 0.02); der('Q12', function (x) { return cos(x * x); }, 4, 0.05); n('Q16', D(function (x) { return sq(1 + x); }, 3, 0.002) / 6 > 0 ? 1 / 16 : NaN); t('Q16 numerico', abs(D(function (x) { return sq(1 + x); }, 3, 0.002) / 6 - 1 / 16) < 1e-4);
t('Q15: coefficiente di x²', [0.3, 2.5, -1.7].every(function (a) { var v = D(function (x) { return pow(1 + x, a); }, 2, 0.001) / 2; return opz('b6-Q15').filter(function (o) { return abs(Function('a', 'return ' + js(o.replace(/α²/, 'α*α').replace(/α\(/g, 'α*(').replace(/α/g, 'a')))(a) - v) < 1e-4; }).join() === giusta('b6-Q15'); }));
t('Q24: identità', [0.3, -1.2].every(function (x) { var c = M.cosh(x), s = M.sinh(x); return abs(c * c - s * s - 1) < 1e-12 && abs(c * c + s * s - 1) > 0.1 && abs(1 - M.cosh(2 * x)) > 0.1; }) && giusta('b6-Q24') === 'cosh²x − senh²x = 1');
t('Q26: derivata di tgh', [0.4, -1.1].every(function (x) { var d = (M.tanh(x + 1e-5) - M.tanh(x - 1e-5)) / 2e-5, h = M.tanh(x); return abs(d - 1 + h * h) < 1e-8 && abs(d - 1 / pow(M.sinh(x), 2)) > 0.01; }) && giusta('b6-Q26') === '1 − tgh²x');
t('Q8, Q13, Q14, Q20, Q22', giusta('b6-Q8') === 'o(x³)/x²' && giusta('b6-Q13') === 'cos x non tende a 0' && giusta('b6-Q14') === 'f(0) = 0' && giusta('b6-Q20') === '3' && giusta('b6-Q22') === 'f″(1)/2');
/* vero/falso con uno sviluppo scritto: si ricontrolla il resto */
var VS = { Q2: [sin, 'x − x³', 2], Q3: [sin, 'x − x³', 3], Q4: [cos, '1 − x²/2', 3], Q5: [function (x) { return sin(x) * sin(x); }, 'x² + x³', 3], Q6: [exp, '1 + x + x²', 1], Q23: [function (h) { return exp(2 + h); }, 'E*E + h + h²/2', 2] };
Object.keys(VS).forEach(function (k) { var v = VS[k], r = function (h) { return M.max(abs(v[0](h) - P(v[1])(h)), abs(v[0](-h) - P(v[1])(-h))) / pow(h, v[2]); }; t('b6-' + k + ': ' + giusta('b6-' + k), (r(0.001) < 0.01) === (giusta('b6-' + k) === 'Vero'), r(0.001)); });
var VF = { Q2: 'V', Q3: 'F', Q4: 'V', Q5: 'F', Q6: 'V', Q9: 'F', Q10: 'V', Q17: 'V', Q18: 'F', Q19: 'F', Q21: 'F', Q23: 'F', Q25: 'F', Q27: 'F', Q28: 'F', Q30: 'V' };
t('vero/falso come deciso', ID.filter(function (i) { return Q[i].o.length === 2; }).every(function (i) { return VF[i.slice(3)] === giusta(i)[0]; }) && Object.keys(VF).length === vf.Vero + vf.Falso);

/* ---------- risposte svolte ---------- */
var R = b.risposte; function d(id, s, c) { t(id + ' · ' + s, R['b6-' + id].indexOf(s) >= 0 && c); }
function sv2(f, p, n) { return buono(f, P(p), n); }
d('RA3', 'x − x³/6 + x⁵/120 + o(x⁶)', abs(sin(0.3) - 0.3 + 0.0045 - pow(0.3, 5) / 120) < pow(0.3, 7) / 5000); d('RA3', 'x − x³/3 + x⁵/5 + o(x⁶)', abs(at(0.2) - P('x − x³/3 + x⁵/5')(0.2)) < pow(0.2, 7) / 6);
d('RA5', 'x³ − x⁵/2 + o(x⁶)', abs(pow(sin(0.1), 3) - 1e-3 + 5e-6) < 0.25 * 1e-7); d('RA10', 'x + 5x³/6 + o(x³)', sv2(function (x) { return sin(x + x * x * x); }, 'x + 5x³/6', 3)); d('RA11', 'sen 1 − (cos 1/2)·x² + o(x²)', abs((sin(cos(0.01)) - sin(1)) / 1e-4 + cos(1) / 2) < 1e-3 && abs(sin(1) - 0.84) < 0.005);
d('RA12', 'x + x³/3 + o(x³)', sv2(tg, 'x + x³/3', 3)); d('RA14', '1/4 − x/16 + x²/64 + o(x²)', sv2(function (x) { return 1 / (4 + x); }, '1/4 − x/16 + x²/64', 2)); d('RA14', 'log 3 + x/3 − x²/18 + o(x²)', sv2(function (x) { return ln(3 + x); }, 'log 3 + x/3 − x²/18', 2));
d('RA8', 'il limite è −1/2', abs((exp(0.001) + pow(cos(0.001), 2) - 2 - 0.001) / 1e-6 + 0.5) < 1e-3); d('RA6', 'bastano gli sviluppi all\'ordine 2', abs((0.01 * (exp(0.01) - cos(0.01) - 0.01) + 1e-6) / 1e-6 - 2) < 0.01);
d('RA17', 'x − x³/3 + o(x³)', sv2(M.tanh, 'x − x³/3', 3)); d('RA19', '−x⁴/2 + o(x⁴)', abs((sin(0.0101) * 0 + sin(1e-4 + 1e-6) - 1e-4 * exp(0.01)) / 1e-8 + 0.5) < 0.02); d('RA20', '1/(3x) + o(1/x)', abs((M.cbrt(1e6 + 100) - 100) * 300 - 1) < 1e-3);
[['RA21', '1 − 1/(2n) + 1/(8n²) + o(1/n²)'], ['D8', '1 − 1/(2n) + 1/(8n²) + o(1/n²)']].forEach(function (z) { var m = 2000; d(z[0], z[1], abs(m * m * (e1(m * l1(-2 * pow(sin(0.5 / m), 2))) + 0.5 / m) - 1 / 8) < 1e-3); });
d('D8', 'a = −1/2: 1/8', true); d('D3', '(−1)^k·k!/(1 + x)^{k+1}', abs(D(function (x) { return l1(x); }, 3, 0.01) - 2) < 0.01); d('D7', 'log(y − √(y² − 1)) = −x', abs(ln(3 - sq(8)) + M.acosh(3)) < 1e-12); d('D6', '= senh 2x', abs(2 * M.sinh(0.7) * M.cosh(0.7) - M.sinh(1.4)) < 1e-12);
t('testi puliti', Object.keys(R).every(function (i) { return !/undefined|NaN|<[a-z\/]|\d-\d/.test(R[i]); }) && ID.every(function (i) { return !/undefined|\d-\d/.test(Q[i].t + Q[i].f + Q[i].o.join()); }));

/* ---------- formulario del blocco: gli sviluppi scritti nelle formule ---------- */
(function () {
 var S = [[sin, function (x) { return x - pow(x, 3) / 6 + pow(x, 5) / 120; }, 6], [cos, function (x) { return 1 - x * x / 2 + pow(x, 4) / 24; }, 5], [l1, function (x) { return x - x * x / 2 + pow(x, 3) / 3; }, 3], [at, function (x) { return x - pow(x, 3) / 3 + pow(x, 5) / 5; }, 6], [tg, function (x) { return x + pow(x, 3) / 3; }, 4], [M.sinh, function (x) { return x + pow(x, 3) / 6; }, 4], [M.cosh, function (x) { return 1 + x * x / 2 + pow(x, 4) / 24; }, 5], [M.tanh, function (x) { return x - pow(x, 3) / 3; }, 4], [function (x) { return sq(1 + x); }, function (x) { return 1 + x / 2 - x * x / 8 + pow(x, 3) / 16; }, 3], [function (x) { return pow(1 + x, 1.7); }, function (x) { return 1 + 1.7 * x + 1.7 * 0.7 / 2 * x * x + 1.7 * 0.7 * -0.3 / 6 * pow(x, 3); }, 3]];
 S.forEach(function (s, i) { var r = function (h) { return abs(s[0](h) - s[1](h)) / pow(h, s[2]); }; t('formula ' + (i + 1) + ': resto o(x^' + s[2] + ')', r(0.1) < 0.1 && r(0.1) < 0.6 * r(0.2) + 1e-9); });
})();
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
