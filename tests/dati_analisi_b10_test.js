/* Test dei dati del Blocco 10 di Analisi (materie/analisi/b10/dati.js, risposte.js, formule.js), senza AnCalc.
 * limsup e liminf si ricalcolano dai termini: massimo e minimo su un periodo molto lontano, a due distanze diverse per riconoscere gli infiniti.
 * Solo l'opzione giusta deve coincidere. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/analisi/materia.js');
require('../materie/analisi/b10/dati.js');
require('../materie/analisi/b10/risposte.js');
var ok = 0, ko = 0, M = Math, PI = M.PI, E = M.E, sin = M.sin, cos = M.cos, tg = M.tan, at = M.atan, ln = M.log, l1 = M.log1p, e1 = M.expm1, sq = M.sqrt, abs = M.abs, exp = M.exp, pow = M.pow;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined && info !== '' ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.analisi.blocchi.filter(function (x) { return x.id === 'b10'; })[0], Q = b.quesiti, ID = Object.keys(Q);
function opz(id) { return Q[id].o.map(function (o) { return o.slice(3); }); }
function giusta(id) { return opz(id)[Q[id].a]; }
function una(id, F, info) { id = 'b10-' + id; var bu = opz(id).filter(F); t(id + ': ' + giusta(id), bu.length === 1 && bu[0] === giusta(id), bu.length === 1 ? info : bu.join(' | ')); }

/* ---------- struttura ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('prefissi a) b) c) d)', ID.every(function (i) { return Q[i].o.every(function (o, k) { return o.indexOf('abcd'[k] + ') ') === 0; }); }));
t('opzioni diverse e nessuna risposta incerta', ID.every(function (i) { var o = opz(i); return Q[i].a !== null && Q[i].f && o.every(function (x, k) { return o.indexOf(x) === k; }); }));
t('id nel formato', b.voci.every(function (v) { return /^b10-(RA\d+|Q\d+|P\d[a-z]|D\d+)$/.test(v.id); }));
(function () { var senza = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { ['ra', 'q'].forEach(function (ty) { if (!b.voci.some(function (v) { return v.u === u.id && (ty === 'ra' ? v.typ === 'ra' : Q[v.id]); })) senza.push(u.id + ' ' + ty); }); }); }); t('ogni unità ha recupero attivo e quesiti', !senza.length, senza.join()); })();
t('ogni domanda aperta ha la risposta svolta', Object.keys(b.testi).every(function (i) { return b.risposte[i]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }));
var pos = [0, 0, 0, 0], vf = { Vero: 0, Falso: 0 }; ID.forEach(function (i) { if (Q[i].o.length === 2) vf[giusta(i)]++; else pos[Q[i].a]++; });
t('risposte giuste distribuite', pos.every(function (n) { return n >= 7; }) && vf.Vero >= 5 && vf.Falso >= 5, pos + ' · ' + JSON.stringify(vf));
(function () { var L = ID.filter(function (i) { return Q[i].o.length === 4; }), n = L.filter(function (i) { var g = giusta(i).length; return opz(i).every(function (o) { return o === giusta(i) || o.length < g; }); }).length; t('l\'opzione giusta non è quasi sempre la più lunga', n / L.length < 0.45, n + ' su ' + L.length); })();


/* ---------- strumenti ---------- */
var INF = Infinity;
function V(s) { s = s.replace(/−/g, '-'); if (s === '+∞') return INF; if (s === '-∞') return -INF; return Function('return ' + s.replace(/(\d)π/g, '$1*π').replace(/π/g, 'Math.PI'))(); }
function g(id, s) { return giusta('b10-' + id) === s; }
function VF(id, v, prova) { t(id + ': ' + (v ? 'vero' : 'falso, con il controesempio'), giusta('b10-' + id) === (v ? 'Vero' : 'Falso') && prova); }
function nat(n, da) { var L = []; for (var i = da || 0; i <= n; i++) L.push(i); return L; }
function vicini(a, b) { return a === b || abs(a - b) < 1e-3; }
function alt(n) { return n % 2 ? -1 : 1; }
/* da massimi (o minimi) presi a due distanze: valore finito o infinito */
function estremo(a, b) { return abs(b) > 50 && abs(b) > 5 * abs(a) || !isFinite(b) ? (b > 0 ? INF : -INF) : b; }
function ls(f, base) { base = base || [1200, 120000]; var q = base.map(function (B) { var Y = nat(B + 23, B).map(f); return [M.max.apply(null, Y), M.min.apply(null, Y)]; }); return { L: estremo(q[0][0], q[1][0]), l: estremo(q[0][1], q[1][1]) }; }
/* funzioni: massimo e minimo su un giro, a passi fitti, rifiniti */
function lf(f, dove) { var q = [300, 30000].map(function (B) { var h = 1, lo = INF, hi = -INF; nat(4000).forEach(function (i) { var u = B + i * 2 * PI / 4000, x = dove === 'zero' ? 1 / u : dove === 'meno' ? -u : u, y = f(x); lo = M.min(lo, y); hi = M.max(hi, y); }); return [hi, lo]; }); return { L: estremo(q[0][0], q[1][0]), l: estremo(q[0][1], q[1][1]) }; }
function coppia(id, r) { una(id, function (o) { var m = /^limsup = (.*), liminf = (.*)$/.exec(o); return vicini(V(m[1]), r.L) && vicini(V(m[2]), r.l); }, r.L.toPrecision(5) + ' ' + r.l.toPrecision(5)); }
function vale(id, v, tol) { una(id, function (o) { return abs(V(o) - v) <= (tol || 1e-9); }, v); }
function supDa(f, n) { return M.max.apply(null, nat(n + 3000, n).map(f)); } function infDa(f, n) { return -supDa(function (k) { return -f(k); }, n); }

/* ---------- domande brevi ---------- */
una('Q1', function (o) { return [function (n) { return alt(n); }, function (n) { return 1 / n; }, function (n) { return alt(n) / n; }].every(function (f) { var S = nat(12, 1).map(function (n) { return supDa(f, n); }), d = S.slice(1).map(function (y, i) { return y - S[i]; }); return d.every({ 'debolmente decrescente': function (x) { return x <= 0; }, 'debolmente crescente': function (x) { return x >= 0; }, 'strettamente decrescente': function (x) { return x < 0; }, costante: function (x) { return x === 0; } }[o]); }); });
VF('Q2', true, true);
/* limsup noto a mano, sup calcolato */
una('Q3', function (o) { return [[function (n) { return 1 / n; }, 0], [function (n) { return -1 / n; }, 0], [alt, 1]].every(function (z) { var s = M.max(supDa(z[0], 1), z[1]), L = ls(z[0]).L; L = abs(L - z[1]) < 1e-3 ? z[1] : NaN; return { 'limsup x_n ≤ sup x_n': L <= s, 'limsup x_n = sup x_n': L === s, 'limsup x_n ≥ sup x_n': L >= s, 'limsup x_n = max x_n': supDa(z[0], 1) === L }[o]; }); });
VF('Q4', true, true);
/* successioni di prova con limsup 3: la frase giusta vale per tutte, le altre no */
var DEF = function (f, P) { return nat(9000, 1000).every(function (n) { return P(f(n)); }); }, FRE = function (f, P) { return nat(9000, 1000).filter(function (n) { return P(f(n)); }).length > 1000; };
una('Q5', function (o) { return [function (n) { return 3 + 1 / n; }, function (n) { return 3 * alt(n); }, function (n) { return 3 - 1 / n; }].every(function (f) { return o.split(' e ').every(function (z) { var m = /^x_n (.) (\S+) (\w+)$/.exec(z), y = +m[2].replace(',', '.'); return (m[3] === 'definitivamente' ? DEF : FRE)(f, function (x) { return m[1] === '≤' ? x <= y : x >= y; }); }); }); });
VF('Q6', false, DEF(function (n) { return 2 + 1 / n; }, function (x) { return x > 2; }) && vicini(ls(function (n) { return 2 + 1 / n; }).L, 2)); VF('Q7', true, true);
/* liminf = −∞: alt(n)·n la verifica senza avere limite, −n avendolo; n no */
una('Q8', function (o) { var m = /^x_n (.) M (\w+)$/.exec(o), P = function (f) { return [-50, 0, 50].every(function (Z) { return (m[2] === 'definitivamente' ? DEF : FRE)(f, function (x) { return m[1] === '≤' ? x <= Z : x >= Z; }); }); }; return P(function (n) { return alt(n) * n; }) && P(function (n) { return -n; }) && !P(function (n) { return n; }); });
VF('Q9', false, ls(function (n) { return alt(n) - alt(n); }).L === 0 && ls(alt).L + ls(function (n) { return -alt(n); }).L === 2);
/* coppie periodiche a ≤ b */
var PER = [[1, 0], [0, 1], [2, -1], [-1, -1], [3, 3], [-2, 1]], mx = function (p) { return M.max(p[0], p[1]); }, mi = function (p) { return M.min(p[0], p[1]); };
una('Q10', function (o) { var m = /^(limsup|liminf) a_n ≤ (limsup|liminf) b_n$/.exec(o), F = { limsup: mx, liminf: mi }; return !PER.every(function (a) { return PER.every(function (b) { return !(a[0] <= b[0] && a[1] <= b[1]) || F[m[1]](a) <= F[m[2]](b); }); }); });
VF('Q11', true, ls(function (n) { return M.sin(2 * n * PI / 2); }).L <= ls(function (n) { return M.sin(n * PI / 2); }).L);
una('Q12', function (o) { return PER.every(function (a) { return PER.every(function (b) { var s = mi([a[0] + b[0], a[1] + b[1]]), i = mi(a) + mi(b), S = mx(a) + mx(b); return / ≥ liminf/.test(o) ? s >= i : /≤/.test(o) ? s <= i : /=/.test(o) ? s === i : s >= S; }); }); });
una('Q13', function (o) { var A = [-1, -0.5, 0.5, 1], L = ls(function (n) { return cos(n * PI / 3); }).L; return { 'il massimo di A': vicini(L, 1), 'il minimo di A': vicini(L, -1), 'la media tra massimo e minimo di A': vicini(L, 0), 'un maggiorante di A che può non stare in A': false }[o] && A.length === 4; });
VF('Q14', false, vicini(ls(function (n) { return n % 2 ? 9 : 4; }).L, 9)); VF('Q15', true, true); VF('Q16', true, PER.every(function (p) { return mi([-p[0], -p[1]]) === -mx(p); }));
/* successioni con rapporti periodici: log per non uscire dai numeri rappresentabili */
function logA(p, q, n) { var s = 0; for (var k = 1; k < n; k++) s += ln(k % 2 ? p : q); return s; }
VF('Q17', true, [[0.5, 0.9], [0.2, 0.3]].every(function (z) { return logA(z[0], z[1], 2000) < -50; })); VF('Q18', false, abs(logA(2, 0.5, 2001)) < 1e-9);
una('Q19', function (o) { return [[2, 0.5], [2, 2], [1, 4], [0.3, 3]].every(function (z) { var r = exp(logA(z[0], z[1], 20001) / 20001), m = /^(\S+) ⁿ√a_n (.) (\S+) a/.exec(o), q = m[3] === 'limsup' ? M.max(z[0], z[1]) : M.min(z[0], z[1]); return m[2] === '≤' ? r <= q + 1e-3 : m[2] === '≥' ? r >= q - 1e-3 : vicini(r, q); }); });
/* raggi: coefficienti con ᵏ√a_k tra 2 e 3, e serie a buchi con raggio 1/2 */
una('Q20', function (o) { var casi = [[3, 2, 1 / 3], [2, 0, 1 / 2]]; return casi.every(function (z) { var v = { '1/limsup ᵏ√|a_k|': 1 / z[0], 'limsup ᵏ√|a_k|': z[0], '1/liminf ᵏ√|a_k|': 1 / z[1], '1/limsup |a_{k+1}/a_k|': 0 }[o]; return vicini(v, z[2]); }); });
VF('Q21', true, true); t('Q22', g('Q22', 'sup{f(t) : t ≥ x}')); VF('Q23', false, true); VF('Q24', true, true);
VF('Q25', true, vicini(lf(function (x) { return 2 * sin(x) + 3 * x / (x + 1); }).L, 5)); VF('Q27', false, nat(900).every(function (i) { return alt(M.floor(i / 9)) !== 0; }));
/* un esempio con gli estremi mai presi: a + b·sen x·x/(x + 1) */
una('Q26', function (o) { var f = function (x) { return 0.5 + 1.5 * sin(x) * x / (x + 1); }, c = function (l) { var n = 0, p = f(100) - l; for (var i = 1; i < 20000; i++) { var y = f(100 + i / 100) - l; if (y * p < 0) n++; p = y; } return n > 20; }, P = { 'ogni l con −1 < l < 2': function (l) { return l > -1 && l < 2; }, 'ogni l con −1 ≤ l ≤ 2': function (l) { return l >= -1 && l <= 2; }, 'solo l = 0': function (l) { return l === 0; }, 'ogni l reale': function () { return true; } }[o]; return [-3, -1, -0.9, 0, 1, 1.9, 2, 4].every(function (l) { return c(l) === P(l); }); });

/* ---------- esercizi 1–3 ---------- */
coppia('P1a', ls(function (n) { return alt(n) * (1 + 1 / n); })); coppia('P1b', ls(function (n) { return cos(n * PI / 3); })); coppia('P1c', ls(function (n) { return n * (1 + alt(n)); })); coppia('P1d', ls(function (n) { return (3 * alt(n) * n + 1) / (n + 2); }));
coppia('P1e', ls(function (n) { return pow(2, n * alt(n)); }, [10, 60])); coppia('P1f', ls(function (n) { return n * M.round(cos(n * PI / 2)); })); coppia('P1g', ls(function (n) { return n * alt(n) - n * n; })); coppia('P1h', ls(function (n) { return sin(n * PI / 2) + 3 / n; }));
t('P1a, P1h: gli estremi delle opzioni sbagliate sono max e min veri', supDa(function (n) { return alt(n) * (1 + 1 / n); }, 1) === 1.5 && infDa(function (n) { return alt(n) * (1 + 1 / n); }, 1) === -2 && supDa(function (n) { return sin(n * PI / 2) + 3 / n; }, 1) === 4);
una('P2a', function (o) { return nat(9, 2).every(function (n) { return abs(Function('n', 'return ' + o)(n) - supDa(function (k) { return 1 / k; }, n)) < 1e-12; }); });
vale('P2b', supDa(function (k) { return alt(k) / k; }, 5)); vale('P2c', supDa(function (k) { return alt(k) * (1 + 1 / k); }, 7)); una('P2d', function (o) { return nat(9, 2).every(function (n) { return abs(Function('n', 'return ' + o.replace('−', '-').replace(' per ogni n', ''))(n) - supDa(function (k) { return 1 - 1 / k; }, n)) < 1e-3; }); }); vale('P2e', infDa(function (k) { return k * k - 10 * k; }, 7));
var X3 = function (n) { return alt(n) * (2 + 1 / n); }; vale('P3a', nat(5000, 1).filter(function (n) { return X3(n) > 2.1 + 1e-12; }).pop() + 1);
una('P3b', function (o) { var P = function (x) { return x >= 1.9; }; return { 'frequentemente, ma non definitivamente': FRE(X3, P) && !DEF(X3, P), definitivamente: DEF(X3, P), 'solo per un numero finito di n': !FRE(X3, P), 'per nessun n': !FRE(X3, P) }[o]; });
una('P3c', function (o) { var f = function (n) { return M.round(cos(n * PI / 2)); }, P = { 'x_n ≥ 1/2': function (x) { return x >= 0.5; }, 'x_n ≤ 1': function (x) { return x <= 1; }, 'x_n > 1': function (x) { return x > 1; }, '|x_n| ≤ 2': function (x) { return abs(x) <= 2; } }[o]; return FRE(f, P) && !DEF(f, P); });

/* ---------- esercizi 4–6 ---------- */
una('P4a', function (o) { var m = o.split(' e '); return vicini(+m[0], ls(function (n) { return 2 * alt(n) - alt(n); }).L) && vicini(+m[1], ls(function (n) { return 2 * alt(n); }).L + ls(function (n) { return -alt(n); }).L); });
vale('P4b', ls(function (n) { return 2 * alt(n) * -3 * alt(n); }).L); vale('P4c', ls(function (n) { return sin(2 * n * PI / 2); }).L, 1e-6); vale('P4d', ls(function (n) { return (n % 2 ? 1 : 4) - (2 + 1 / n); }).l, 1e-3);
/* insiemi di α provati uno per uno */
function perA(id, P) { una(id, function (o) { var s = o.replace(/−/g, '-'), D = s === 'per nessun α' ? function () { return false; } : Function('a', 'var A=Math.abs(a);return ' + s.replace(/\|α\|/g, 'A').replace(/α/g, 'a').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!==').replace(/ oppure /g, '||')); return [-3, -1.5, -1, -0.75, -0.5, 0, 0.25, 0.5, 0.75, 1, 1.5, 3].every(function (a) { return D(a) === P(a); }); }); }
function C3(n) { return [1, 0.5, -0.5, -1, -0.5, 0.5][n % 6]; }
perA('P5a', function (a) { return ls(function (n) { return n * C3(n) - a * n; }).L === INF; }); perA('P5b', function (a) { var r = ls(function (n) { return n * C3(n) - a * n; }); return r.L === r.l; });
coppia('P5c', ls(function (n) { return n * [0, 1, 0, -1][n % 4] - n; })); coppia('P5d', ls(function (n) { return n * C3(n) + n; }));
una('P5e', function (o) { return [-3, -0.5, 0, 0.5, 2].every(function (a) { return vicini({ '|α|': abs(a), α: a, '−α': -a, 'α + 1/2': a + 0.5 }[o], ls(function (n) { return (a * alt(n) * n + 1) / (n + 2); }).L); }); });
perA('P5f', function (a) { return M.max.apply(null, nat(203, 200).map(function (n) { return pow(a, n); })) > 1e10; });
t('P6a', logA(0.5, 1.5, 3000) < -300 && g('P6a', 'a_n → 0')); vale('P6b', exp(logA(2, 8, 100001) / 100001), 1e-3);
/* raggio: a_k·x^k resta limitato per |x| appena sotto R e no appena sopra */
function raggio(id, logc) { una(id, function (o) { var R = V(o), lim = function (x) { return nat(4000, 3990).every(function (k) { return logc(k) + k * ln(x) < 0; }); }; return lim(R * 0.99) && !lim(R * 1.01); }); }
raggio('P6c', function (k) { return k % 2 ? -INF : k / 2 * ln(4); }); raggio('P6d', function (k) { return k * ln(k % 2 ? 3 : 2); });
una('P6e', function (o) { var f = Function('k', 'return ' + o.replace(/−/g, '-').replace('2k', '2*k')); return nat(9, 1).every(function (n) { return f(2 * n + 1) === n; }); });

/* ---------- esercizi 7–8 ---------- */
coppia('P7a', lf(function (x) { return 3 * cos(1 / x) + x * x; }, 'zero')); (function () { var F = { P7b: function (x) { return (2 * x + 1) / (x + 4) + cos(x); }, P7c: function (x) { return x * sin(x); }, P7e: function (x) { return exp(-x) * sin(x); } }; Object.keys(F).forEach(function (k) { coppia(k, lf(F[k])); }); })();
vale('P7d', lf(function (x) { return x / (x + 1) - 2 * sin(x); }).l, 1e-3); vale('P7f', lf(function (x) { return at(x) + cos(x); }, 'meno').L, 1e-3);
/* quante volte f attraversa l tra 200 e 800 */
function molte(f, l) { var n = 0, p = f(200) - l; for (var i = 1; i < 60000; i++) { var y = f(200 + i / 100) - l; if (y * p < 0) n++; p = y; } return n > 50; }
una('P8a', function (o) { var P = { 'per ogni l': function () { return true; }, 'solo per l = 0': function (l) { return l === 0; }, 'per −1 ≤ l ≤ 1': function (l) { return abs(l) <= 1; }, 'per l ≥ 0': function (l) { return l >= 0; } }[o]; return [-40, -1, 0, 0.5, 30].every(function (l) { return molte(function (x) { return x * x * sin(x); }, l) === P(l); }); });
t('P8b', g('P8b', 'nulla: tra liminf e limsup non ci sono valori') && nat(30).every(function (x) { return 1 + exp(-x) > 1; }));
una('P8c', function (o) { var m = /^(\S+) (.) l . (\S+)$/.exec(o), r = lf(function (x) { return 3 * sin(x) + 2 * x / (x + 1); }); return m[2] === '<' && vicini(V(m[1]), r.l) && vicini(V(m[3]), r.L); });

/* ---------- risposte svolte e formule ---------- */
t('RA6: la somma di 1,0,1,0 e 0,1,0,1 è 1', nat(9).every(function (n) { return (n % 2 ? 0 : 1) + (n % 2 ? 1 : 0) === 1; }));
t('RA10: n = 2 + 8k', nat(50).every(function (k) { return abs(sin((2 + 8 * k) * PI / 4) - 1) < 1e-9; })); (function () { var r = lf(function (x) { return x / (x + 3) + sin(x); }); t('RA14: 2 e 0', vicini(r.L, 2) && abs(r.l) < 1e-3 + 1e-3); })();
t('D6: sen vale 1 e −1 nei punti scelti', nat(50).every(function (n) { return abs(sin(PI / 2 + 2 * n * PI) - 1) < 1e-9 && abs(sin(3 * PI / 2 + 2 * n * PI) + 1) < 1e-9; }));
global.AnCalc = require('../materie/analisi/core/calc.js');
(function () { var L = {}; global.FORMULARI = { analisi: { blocco: function (n, ti, cb) { cb(function (id, u, ti, f, o) { L[id] = { u: u, o: o }; }); } } }; require('../materie/analisi/b10/formule.js'); var U = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); });
 t('formule: unità e voci esistenti', Object.keys(L).every(function (k) { return /^ls-/.test(k) && U[L[k].u] && L[k].o.cond && (L[k].o.voci || '').split(' ').every(function (v) { return !v || b.voci.some(function (z) { return z.id === 'b10-' + v; }); }); }), Object.keys(L).length);
 var F = L['ls-rapporto'].o, er = 0, male = ''; [['1/2', '3/2', 0.5, 1.5], ['2', '8', 2, 8], ['3/2', '2/3', 1.5, 2 / 3], ['1', '1', 1, 1], ['0,5', '3', 0.5, 3]].forEach(function (z) { var r = F.fn({ p: z[0], q: z[1] }), v = logA(z[2], z[3], 4001), w = logA(z[2], z[3], 4000), a = v > 50 ? 'tende a +∞' : v < -50 ? 'tende a 0' : abs(v - w) < 1e-9 ? 'è costante' : 'è limitata e non ha limite'; if (r[0][2] !== a || abs(r[1][2] - exp(v / 4001)) > 2e-3) male += z + ' ' + r[0][2] + ' ' + a; }); t('calcolatrice dei rapporti', !male, male);
 [{ p: '-1', q: '2' }, { p: '0', q: '1' }, { p: 'x', q: '3' }].forEach(function (d) { try { F.fn(d); } catch (e) { er++; } }); t('dati sbagliati: messaggio', er === 3, er); })();
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
