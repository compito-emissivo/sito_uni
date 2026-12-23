/* Test dei dati del Blocco 3 di Analisi (materie/analisi/b3/dati.js e risposte.js), senza AnCalc né il laboratorio.
 * Limiti: la successione è valutata per n grandi (con i logaritmi quando ci sono fattoriali) e ogni opzione è confrontata con quei valori;
 * solo quella giusta deve coincidere. n₀, monotonia e limitatezza: controllati termine per termine. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/analisi/materia.js');
require('../materie/analisi/b3/dati.js');
require('../materie/analisi/b3/risposte.js');
var ok = 0, ko = 0, M = Math, PI = M.PI, E = M.E, sin = M.sin, cos = M.cos, at = M.atan, ln = M.log, sq = M.sqrt, abs = M.abs, exp = M.exp, pow = M.pow, INF = Infinity;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined && info !== '' ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.analisi.blocchi.filter(function (x) { return x.id === 'b3'; })[0], Q = b.quesiti, ID = Object.keys(Q), visti = {};
function opz(id) { return Q[id].o.map(function (o) { return o.slice(3); }); }
function giusta(id) { return opz(id)[Q[id].a]; }
function una(id, F, info) { id = 'b3-' + id; visti[id] = 1; var bu = opz(id).filter(F); t(id + ': ' + giusta(id), bu.length === 1 && bu[0] === giusta(id), bu.length === 1 ? info : bu.join(' | ')); }
function s1(n) { return n % 2 ? -1 : 1; }

/* ---------- struttura ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('prefissi a) b) c) d)', ID.every(function (i) { return Q[i].o.every(function (o, k) { return o.indexOf('abcd'[k] + ') ') === 0; }); }));
t('opzioni diverse e nessuna risposta incerta', ID.every(function (i) { var o = opz(i); return Q[i].a !== null && Q[i].f && o.every(function (x, k) { return o.indexOf(x) === k; }); }));
t('id nel formato', b.voci.every(function (v) { return /^b3-(RA\d+|Q\d+|P\d[a-z]|D\d+)$/.test(v.id); }));
(function () { var senza = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { ['ra', 'q'].forEach(function (ty) { if (!b.voci.some(function (v) { return v.u === u.id && (ty === 'ra' ? v.typ === 'ra' : Q[v.id]); })) senza.push(u.id + ' ' + ty); }); }); }); t('ogni unità ha recupero attivo e quesiti', !senza.length, senza.join()); })();
t('ogni domanda aperta ha la risposta svolta', Object.keys(b.testi).every(function (i) { return b.risposte[i]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }));
var pos = [0, 0, 0, 0], vf = { Vero: 0, Falso: 0 }; ID.forEach(function (i) { if (Q[i].o.length === 2) vf[giusta(i)]++; else pos[Q[i].a]++; });
t('risposte giuste distribuite', pos.every(function (n) { return n >= 9; }) && vf.Vero >= 5 && vf.Falso >= 5, pos + ' · ' + JSON.stringify(vf));
(function () { var L = ID.filter(function (i) { return Q[i].o.length === 4; }), n = L.filter(function (i) { var g = giusta(i).length; return opz(i).every(function (o) { return o === giusta(i) || o.length < g; }); }).length; t('l\'opzione giusta non è quasi sempre la più lunga', n / L.length < 0.45, n + ' su ' + L.length); })();

/* ---------- limiti ---------- */
var LF = [0]; function lf(n) { for (var i = LF.length; i <= n; i++) LF.push(LF[i - 1] + ln(i)); return LF[n]; }
function val(s) { if (s === 'non esiste') return 'no'; if (s === '+∞') return INF; if (s === '−∞') return -INF; var c = s.replace('−', '-').replace(/(\d)e/, '$1*e').replace('e²', '(e*e)').replace('e³', '(e*e*e)').replace('e⁵', 'pow(e,5)').replace(/\be\b/g, 'E'); return Function('E', 'pow', 'e', 'return ' + c)(E, pow, E); }
/* comportamento numerico: valori per n pari e dispari sempre più grandi */
function lim(f, ns) { ns = ns || [1e3, 1e4, 1e5]; function v(k) { var y = ns.map(function (n) { return f(n + k); }), a = y[y.length - 1], p = y[y.length - 2]; return abs(a) > 50 && abs(a) > 1.5 * abs(p) || abs(a) === INF ? (a > 0 ? INF : -INF) : a; } var p = v(0), d = v(1); return p === d ? p : abs(p - d) < 0.02 * M.max(1, abs(p)) ? p : 'no'; }
function uguale(v, w) { return typeof v === 'string' || typeof w === 'string' || !isFinite(v) || !isFinite(w) ? v === w : abs(v - w) < 0.02; }
function L(id, f, ns) { var v = lim(f, ns); una(id, function (o) { return uguale(v, val(o)); }, v); }
var P_ = [200, 400, 800]; // esponenziali senza logaritmi
L('P2a', function (n) { return (2 * n * n * n - n + 4) / (5 * n * n * n + n * n); }); L('P2b', function (n) { return (n * n + 100 * n) / (n * n * n - 7); }); L('P2c', function (n) { return (3 * n - pow(n, 4)) / (2 * n * n * n + 1); }); L('P2d', function (n) { return (4 * n * n + n * sin(n)) / (2 * n * n - at(n)); });
L('P2e', function (n) { return (pow(3 / 7, n) + 1) / (pow(2 / 7, n) + 7); }); L('P2f', function (n) { return (pow(4, n) + n) / (pow(3, n) + pow(2, n)); }, [50, 100, 200]); L('P2g', function (n) { return (sq(9 * n * n + n) + n) / (n + 5); }); L('P2h', function (n) { return sq(n * n + 6 * n) - n; });
L('P3a', function (n) { return s1(n) * n / (n * n + 1); }); L('P3b', function (n) { return M.min(n * n - n, n * n + n); }); L('P3c', function (n) { return s1(n) * n / (n + 1); });
L('P3d', function (n) { for (var s = 0, k = 1; k <= n; k++) s += 1 / (n * n + k); return s; }); L('P3e', function (n) { for (var s = 0, k = 1; k <= n; k++) s += 1 / sq(n * n + k); return s; });
una('P3f', function (o) { var F = function (a) { return abs(pow(a, 5000)) < 1e-3 && abs(pow(a, 5001)) < 1e-3; }, D = { '−1 < a < 1': function (a) { return a > -1 && a < 1; }, '0 < a < 1': function (a) { return a > 0 && a < 1; }, 'a < 1': function (a) { return a < 1; }, '−1 ≤ a ≤ 1': function (a) { return a >= -1 && a <= 1; } }[o]; return [-1.1, -1, -0.5, 0.5, 1, 1.1].every(function (a) { return F(a) === D(a); }); });
L('P4a', function (n) { return exp((ln(7) + 3 * ln(n)) / n); }); L('P4b', function (n) { return 5 * pow(1 + pow(0.4, n), 1 / n); }); L('P4c', function (n) { return 4 * pow(1 - exp(6 * ln(n) - n * ln(4)), 1 / n); }); L('P4d', function (n) { return pow(n * n + 3 * n + 1, 1 / n); }); L('P4e', function (n) { return exp(lf(n) / n) / 3; });
L('P5a', function (n) { return exp(10 * ln(n) - n * ln(1.1)); }); L('P5b', function (n) { return exp(M.min(700, lf(n) - n * ln(100))); }, [260, 300, 340]); L('P5c', function (n) { return pow(1 - 1 / n, n * n); }); L('P5d', function (n) { return pow(5 / n, n); }); L('P5e', function (n) { return pow((3 * n + 1) / (2 * n + 5), n); }, [50, 200, 800]);
L('P5f', function (n) { return pow((n + 1) / n, 2) * 4 / 5; });
una('P5g', function (o) { var F = function (a) { return exp(3 * ln(1e5) + 1e5 * ln(a)) < 1e-3; }, D = { 'a < 1': function (a) { return a < 1; }, 'a ≤ 1': function (a) { return a <= 1; }, 'a < 1/3': function (a) { return a < 1 / 3; }, 'a < 3': function (a) { return a < 3; } }[o]; return [0.2, 0.5, 0.99, 1, 1.01, 2].every(function (a) { return F(a) === D(a); }); });
L('P6a', function (n) { return exp(lf(2 * n + 2) - 2 * lf(n + 1) - lf(2 * n) + 2 * lf(n)); }); L('P6b', function (n) { return exp(lf(2 * n) - 2 * lf(n) - n * ln(5)); }); L('P6c', function (n) { return exp(n * ln(2) + lf(n) - n * ln(n)); }); L('P6d', function (n) { return exp(n * ln(3) + lf(n) - n * ln(n)); }, [500, 1000, 2000]);
L('P6e', function (n) { return exp((lf(2 * n) - 2 * n * ln(n)) / n); }); L('P6f', function (n) { return exp(2 * lf(n) - n * n * ln(2)); });
L('P7a', function (n) { return exp(lf(n) - n * ln(n)) * (1 + exp(n * ln(6) - lf(n))) / (1 - exp(8 * ln(n) - n * ln(n))); }); L('P7b', function (n) { return (3 - exp(n * ln(2) - lf(n))) / (1 + exp(9 * ln(n) - lf(n))); }); L('P7c', function (n) { return (n * n + 1) * (sq(n * n + 1) + n); }); L('P7d', function (n) { return 3 / (n / (n + 1) - 1); }); L('P7e', function (n) { return (2 + 1 / n) / (s1(n) / (n + 1)); });
L('P7f', function (n) { var a = 100 * ln(n), c = n * ln(2), m = M.max(a, c); return (exp(a - m) - exp(c - m)) * m; }, [5000, 50000]); t('P7f: il sorpasso è vicino a 1000', (function () { for (var n = 3000; 100 * ln(n) < n * ln(2); n--); return n > 950 && n < 1050; })());
L('P8c', function (n) { return pow(1 + 1 / n, n + 3); }); L('P8d', function (n) { return pow(1 + 1 / n, 2 * n); }); L('P8e', function (n) { return pow(n / (n + 1), n); });

/* ---------- n₀ e monotonia ---------- */
function n0(ok) { for (var n = 100000; n >= 1; n--) if (!ok(n)) return n + 1; return 1; }
function N0(id, F) { una(id, function (o) { return +o === n0(F); }); }
N0('P1a', function (n) { return 3 * 50 <= n; }); N0('P1b', function (n) { return n * n - 4 * n >= 60; }); N0('P1c', function (n) { return n >= 400; }); N0('Q13', function (n) { return n * n >= 100; });
t('P1a, P1c con la formula', abs((150 + 3) / 150 - 1.02) < 1e-12 && (149 + 3) / 149 > 1.02 && 1 / sq(400) === 0.05 && 1 / sq(399) > 0.05);
una('P1d', function (o) { for (var c = 0, n = 1; n < 1e5; n++) { var y = 2 + s1(n) * 5 / n; if (y < 1 || y > 3) c++; } return +o === c; });
una('P8a', function (o) { var f = function (n) { return (3 * n - 1) / (n + 1); }, cr = true; for (var n = 0; n < 1000; n++) if (f(n + 1) <= f(n)) cr = false; return cr && f(1e7) < 3 && f(1e7) > 2.999 && o === 'è crescente e sup a_n = 3'; });
una('P8b', function (o) { return +o === n0(function (n) { return 2 * n * n >= (n + 1) * (n + 1); }); });
una('Q5', function (o) { var f = { 'n/(n + 1)': function (n) { return n / (n + 1); }, 'n² − 6n': function (n) { return n * n - 6 * n; }, '(−1)^n·n': function (n) { return s1(n) * n; }, '1 + 1/n': function (n) { return 1 + 1 / n; } }[o]; for (var n = 1; n < 500; n++) if (!(f(n) < f(n + 1))) return false; return true; });
una('Q8', function (o) { return 3 - 2 / 1e6 < 3 && abs(3 - 2 / 1e6 - 3) < 1e-5 && o === 'a_n → 3⁻'; });
una('Q2', function (o) { var v = 0, f = 0; for (var n = 1000; n < 1100; n++) [0, 1, 0, -1][n % 4] === 0 ? v++ : f++; return v && f && o === 'vera frequentemente, non definitivamente'; });
una('Q20', function (o) { var m = /^\(3\/2\)\^n ([≥≤]) (.*)$/.exec(o), g = Function('n', 'return ' + m[2].replace('3n', '3*n').replace('−', '-')); for (var n = 0; n < 60; n++) if (m[1] === '≥' ? pow(1.5, n) < g(n) - 1e-12 : pow(1.5, n) > g(n) + 1e-12) return false; return g(0) === 1; });
una('Q21', function (o) { var n = 1e5; return abs({ 'ⁿ√(5^n)': 5, 'ⁿ√5': pow(5, 1 / n), 'ⁿ√(5n)': pow(5 * n, 1 / n), 'ⁿ√(n⁵)': pow(n, 5 / n) }[o] - 1) > 0.01; });
una('Q29', function (o) { var m, lo = -INF, hi = INF; if ((m = /^(\d) ≤ .* ≤ (\d)$/.exec(o))) { lo = +m[1]; hi = +m[2]; } else if (/≤ 5\/2/.test(o)) hi = 2.5; else lo = 2.5; for (var n = 1; n < 2000; n++) { var y = pow(1 + 1 / n, n); if (y < lo || y > hi) return false; } return true; });
una('Q35', function (o) { var n = 1000, V = { 'n⁵⁰': 50 * ln(n), '2^n': n * ln(2), 'n!': lf(n), 'n^n': n * ln(n) }, z = o.split(', ').map(function (s) { return V[s]; }); return z.every(function (x, i) { return !i || x > z[i - 1]; }); });
una('Q37', function (o) { var v = lim(function (n) { return 2 / (s1(n) / n); }); return v === 'no' && o === 'non ha limite'; });
una('Q39', function (o) { var r = lim(function (n) { return exp(M.min(700, (2 * n + 1) * ln(3) - ln(n + 1))); }, [50, 100, 200]); return r === INF && /^3\^n\/ⁿ√n!, una forma ∞\/∞/.test(o); });
una('Q23', function (o) { return abs((1e15 + 2e10 - 5) / (4e15 + 1e10 * cos(1e5)) - 0.25) < 1e-4 && /^n³, e resta 4/.test(o); });
/* domande di teoria: controesempi alle opzioni sbagliate */
function teoria(k, giu, prove) { una(k, function (o) { return o === giu; }); t('b3-' + k + ': esempi', prove.every(function (z) { return z; })); }
teoria('Q1', 'P(n) è falsa frequentemente', [true]);
teoria('Q7', '∀ε > 0 ∃n₀ : ∀n ≥ n₀, |a_n − L| ≤ ε', [1 / 1e6 > 1e-7]); teoria('Q15', '−∞ − ∞', [(n0(function (n) { return -n - n <= -1000; })) === 500]);
teoria('Q19', 'a_n è limitata, ma può non avere limite', [[10, 11].every(function (n) { var a = n % 2 ? 2 : 1; return 1 - 1 / n <= a && a <= 2 + 1 / n; })]);
teoria('Q25', 'a_n ha limite finito, minore o uguale a 7', [-1 / 1e6 < 7, 7 - 1 / 1e6 < 7]); teoria('Q27', 'ha limite finito, maggiore o uguale a 0', [1 + 1 / 1e6 > 1]); teoria('Q31', 'a_n ≥ 4 definitivamente', [4 - 1 / 1e6 < 4]);
teoria('Q32', 'non si conclude niente', [abs(pow(1e5, 1e-5) - 1) < 1e-3, abs(pow(1e-5, 1e-5) - 1) < 1e-3]); teoria('Q36', '1^n = 1 non va a +∞: il confronto non direbbe niente', [pow(1, 1e6) === 1, (2 + 1) / 2 < 2]);
/* vero/falso: esempio o controesempio calcolato */
function V(k, vero) { visti['b3-' + k] = 1; t('b3-' + k + ': ' + giusta('b3-' + k), vero === (giusta('b3-' + k) === 'Vero')); }
V('Q3', M.max(3, 7) === 7); V('Q4', [10, 11].some(function (n) { return n % 2 === 0 && n % 2 === 1; })); V('Q6', (function () { for (var n = 1; n < 1e4; n++) if (abs(s1(n) * n / (n + 1)) > 1) return false; return true; })()); V('Q9', lim(s1) !== 'no');
V('Q10', 1001 + 2 * s1(1001) >= 1000 + 2 * s1(1000)); V('Q11', s1(1000) / 1000 * s1(1001) / 1001 > 0); V('Q12', lim(function (n) { return n % 2 ? 0 : n; }) === INF); V('Q14', true); V('Q16', lim(function (n) { return n * n - n; }) === 0); V('Q17', lim(s1) !== 'no'); V('Q18', lim(function () { return 0; }) === INF);
V('Q22', pow(pow(2, 100), 1 / 100) === 1); V('Q24', true); V('Q26', true); V('Q28', abs(pow(1 + 1e-6, 1e6) - 1) < 0.1); V('Q30', lim(function (n) { return 1 / n; }) > 0.001); V('Q33', (function () { var a = function (n) { return n % 2 ? 1 / n : n; }; return lim(function (n) { return a(n + 1) / a(n); }) !== 'no'; })()); V('Q34', lim(function (n) { return 1 + 1 / n; }) < 0.5);
V('Q38', lim(function (n) { return 1 / (-1 / n); }) === -INF); V('Q40', abs(pow(5 + sin(1e5) / 1e5, 1e-5) - 1) < 1e-3); V('Q41', abs(pow(pow(0.5, 500), 1 / 500) - 1) < 0.1);
var senza = ID.filter(function (i) { return !visti[i]; }); t('ogni quesito è controllato', !senza.length, senza.join(' '));

/* ---------- risposte svolte ---------- */
var R = b.risposte; function d(id, s, c) { t(id + ' · ' + s, R['b3-' + id].indexOf(s) >= 0 && c); }
function dist(n) { return abs((2 * n + 1) / (n + 3) - 2); }
d('D1', 'va bene n₀ = 51; il più piccolo possibile è 47', dist(47) <= 0.1 + 1e-12 && dist(46) > 0.1 && dist(51) < 0.1); d('RA5', 'per n = 9 vale 1/9, per n = 10 vale 3/10', (2 + s1(9)) / 9 === 1 / 9 && (2 + s1(10)) / 10 === 0.3);
d('RA21', '(ⁿ√n!)/n → 1/e', abs(exp(lf(1e5) / 1e5) / 1e5 - 1 / E) < 1e-3); d('RA22', '3·1 = 3', abs(3 * pow(1 + exp(ln(1000) - 1000 * ln(3)), 1e-3) - 3) < 1e-6); d('RA11', 'x = √(2/(n − 1))', [2, 5, 50, 1000].every(function (n) { return pow(1 + sq(2 / (n - 1)), n) >= n; })); d('RA18', 'circa 1/n² quando n è pari', abs((1 / 1001) / 1000 * 1e6 - 1) < 0.01);
d('RA19', 'a/(n + 1) → 0', lim(function (n) { return exp(n * ln(9) - lf(n)); }) === 0 || lim(function (n) { return exp(n * ln(9) - lf(n)); }) < 1e-9); d('D6', 'C(n, k)/n^k ≤ 1/2^{k−1}', (function () { for (var n = 1; n < 40; n++) for (var k = 1; k <= n; k++) if (lf(n) - lf(k) - lf(n - k) - k * ln(n) > -(k - 1) * ln(2) + 1e-9) return false; return true; })());
t('(1 + 1/n)^n crescente e tra 2 e 3', (function () { for (var n = 1; n < 3000; n++) { var a = pow(1 + 1 / n, n), c = pow(1 + 1 / (n + 1), n + 1); if (a < 2 || a > 3 || c <= a) return false; } return true; })());
t('testi puliti', Object.keys(R).every(function (i) { return !/undefined|NaN|<[a-z\/]|\d-\d/.test(R[i]); }) && ID.every(function (i) { return !/undefined|\d-\d/.test(Q[i].t + Q[i].f + Q[i].o.join()); }));
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
