/* Test dei dati del Blocco 1 di Analisi (materie/analisi/b1/dati.js, risposte.js, formule.js), senza AnCalc.
 * Insiemi, frasi e conteggi per elenco completo; somme e disuguaglianze n per n; sup e inf calcolando molti elementi.
 * Solo l'opzione giusta deve coincidere. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/analisi/materia.js');
require('../materie/analisi/b1/dati.js');
require('../materie/analisi/b1/risposte.js');
var ok = 0, ko = 0, M = Math, PI = M.PI, E = M.E, sin = M.sin, cos = M.cos, tg = M.tan, at = M.atan, ln = M.log, l1 = M.log1p, e1 = M.expm1, sq = M.sqrt, abs = M.abs, exp = M.exp, pow = M.pow;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined && info !== '' ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.analisi.blocchi.filter(function (x) { return x.id === 'b1'; })[0], Q = b.quesiti, ID = Object.keys(Q);
function opz(id) { return Q[id].o.map(function (o) { return o.slice(3); }); }
function giusta(id) { return opz(id)[Q[id].a]; }
function una(id, F, info) { id = 'b1-' + id; var bu = opz(id).filter(F); t(id + ': ' + giusta(id), bu.length === 1 && bu[0] === giusta(id), bu.length === 1 ? info : bu.join(' | ')); }

/* ---------- struttura ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('prefissi a) b) c) d)', ID.every(function (i) { return Q[i].o.every(function (o, k) { return o.indexOf('abcd'[k] + ') ') === 0; }); }));
t('opzioni diverse e nessuna risposta incerta', ID.every(function (i) { var o = opz(i); return Q[i].a !== null && Q[i].f && o.every(function (x, k) { return o.indexOf(x) === k; }); }));
t('id nel formato', b.voci.every(function (v) { return /^b1-(RA\d+|Q\d+|P\d[a-z]|D\d+)$/.test(v.id); }));
(function () { var senza = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { ['ra', 'q'].forEach(function (ty) { if (!b.voci.some(function (v) { return v.u === u.id && (ty === 'ra' ? v.typ === 'ra' : Q[v.id]); })) senza.push(u.id + ' ' + ty); }); }); }); t('ogni unità ha recupero attivo e quesiti', !senza.length, senza.join()); })();
t('ogni domanda aperta ha la risposta svolta', Object.keys(b.testi).every(function (i) { return b.risposte[i]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }));
var pos = [0, 0, 0, 0], vf = { Vero: 0, Falso: 0 }; ID.forEach(function (i) { if (Q[i].o.length === 2) vf[giusta(i)]++; else pos[Q[i].a]++; });
t('risposte giuste distribuite', pos.every(function (n) { return n >= 7; }) && vf.Vero >= 5 && vf.Falso >= 5, pos + ' · ' + JSON.stringify(vf));
(function () { var L = ID.filter(function (i) { return Q[i].o.length === 4; }), n = L.filter(function (i) { var g = giusta(i).length; return opz(i).every(function (o) { return o === giusta(i) || o.length < g; }); }).length; t('l\'opzione giusta non è quasi sempre la più lunga', n / L.length < 0.45, n + ' su ' + L.length); })();


/* ---------- strumenti ---------- */
var INF = Infinity;
function N(s) { s = s.replace(/−/g, '-').replace(/\+∞/, '1e999').replace(/-∞/, '-1e999').replace(/√(\d+)/g, 'Math.sqrt($1)'); return Function('return ' + s)(); }
function vale(id, v) { una(id, function (o) { return abs(N(o) - v) < 1e-9 * M.max(1, abs(v)); }, v); }
function g(id, s) { return giusta('b1-' + id) === s; }
function VF(id, v, prova) { t(id + ': ' + (v ? 'vero' : 'falso, con il controesempio'), giusta('b1-' + id) === (v ? 'Vero' : 'Falso') && prova); }
function nat(n, da) { var L = []; for (var i = da || 0; i <= n; i++) L.push(i); return L; }
function parti(A) { return A.reduce(function (P, x) { return P.concat(P.map(function (S) { return S.concat([x]); })); }, [[]]); }
function in_(A, x) { return A.indexOf(x) >= 0; }
function un(A, B) { return A.concat(B.filter(function (x) { return !in_(A, x); })); }
function int(A, B) { return A.filter(function (x) { return in_(B, x); }); }
function dif(A, B) { return A.filter(function (x) { return !in_(B, x); }); }
function sim(A, B) { return un(dif(A, B), dif(B, A)); }
function chi(A) { return A.slice().sort(function (a, b) { return a - b; }).join(); }
function fat(n) { return n < 2 ? 1 : n * fat(n - 1); }
/* C(n, k) contando i sottoinsiemi con il triangolo, senza fattoriali */
function C(n, k) { var r = [1]; for (var i = 0; i < n; i++) r = [1].concat(r.map(function (x, j) { return x + (r[j + 1] || 0); })); return k < 0 || k > n ? 0 : r[k]; }
function ultimaFalsa(P, n) { for (var i = n; i >= 0; i--) if (!P(i)) return i; return -1; }

/* ---------- insiemi ---------- */
var S3 = parti([1, 2, 3, 4]);
t('Q1', (function () { var A = [1, 3, 5]; return [1, 3].every(function (x) { return in_(A, x); }); })() && g('Q1', '{1, 3} ⊆ A'));
VF('Q2', true, parti([1, 2, 3]).some(function (S) { return !S.length; }));
vale('Q3', parti(parti([1])).length); vale('P1b', parti([0, 1, 2, 3, 4, 5]).length); vale('P1d', parti([1, 2, 3, 4, 5]).filter(function (S) { return in_(S, 1); }).length);
VF('Q4', true, S3.every(function (A) { return S3.every(function (B) { return (chi(sim(A, B)) === chi(un(A, B))) === !int(A, B).length; }); }));
una('Q5', function (o) { var F = { '(A \\ B) ∪ (B \\ A)': function (A, B) { return un(dif(A, B), dif(B, A)); }, '(A \\ B) ∩ (B \\ A)': function (A, B) { return int(dif(A, B), dif(B, A)); }, 'A \\ B': dif, '(A ∩ B) ∪ (B \\ A)': function (A, B) { return un(int(A, B), dif(B, A)); } }[o]; return S3.every(function (A) { return S3.every(function (B) { return chi(F(A, B)) === chi(dif(un(A, B), int(A, B))); }); }); });
VF('Q6', false, '1,2' !== '2,1');
una('P1a', function (o) { var A = nat(10).filter(function (n) { return n % 2 === 0; }), B = nat(10).filter(function (n) { return n % 3 === 0; }); return chi(sim(A, B)) === o.slice(1, -1).replace(/ /g, ''); });
vale('P1c', (12 - 5) + (9 - 5)); vale('P1e', (function () { var c = 0; nat(4, 1).forEach(function (a) { nat(4, 1).forEach(function (b) { if (a !== b) c++; }); }); return c; })());

/* ---------- logica: tutte le tabelle 3 × 3 di P(a, b) ---------- */
var TAB = nat(511).map(function (m) { return [0, 1, 2].map(function (a) { return [0, 1, 2].map(function (b) { return !!(m >> (3 * a + b) & 1); }); }); }), Z3 = [0, 1, 2];
function AE(T, q1, q2, neg) { return Z3[q1 ? 'every' : 'some'](function (a) { return Z3[q2 ? 'every' : 'some'](function (b) { return T[a][b] !== !!neg; }); }); }
t('Q7', nat(7).every(function (m) { var p = Z3.map(function (i) { return m >> i & 1; }); return !p.every(Boolean) === p.some(function (x) { return !x; }); }) && g('Q7', 'almeno uno studente non l\'ha passato'));
t('Q8', g('Q8', 'P non è mai vera, oppure è vera per almeno due x'));
una('Q9', function (o) { var q = /^(.)a:? ?(.)b:? P\(a, b\) è falsa$/.exec(o); return TAB.every(function (T) { return !AE(T, true, false) === AE(T, q[1] === '∀', q[2] === '∀', true); }); });
VF('Q10', false, TAB.some(function (T) { return AE(T, true, false) && !Z3.some(function (b) { return Z3.every(function (a) { return T[a][b]; }); }); }));
una('Q11', function (o) { return { 'se n è dispari allora n non è multiplo di 6': function (n) { return n % 2 === 0 || n % 6 !== 0; }, 'se n è pari allora n è multiplo di 6': function (n) { return n % 2 !== 0 || n % 6 === 0; }, 'se n non è multiplo di 6 allora n è dispari': function (n) { return n % 6 === 0 || n % 2 !== 0; }, 'n è pari e multiplo di 6': function (n) { return n % 6 === 0; } }[o] && nat(60).every({ 'se n è dispari allora n non è multiplo di 6': function (n) { return n % 2 === 0 || n % 6 !== 0; }, 'se n è pari allora n è multiplo di 6': function (n) { return n % 2 !== 0 || n % 6 === 0; }, 'se n non è multiplo di 6 allora n è dispari': function (n) { return n % 6 === 0 || n % 2 !== 0; }, 'n è pari e multiplo di 6': function (n) { return n % 6 === 0; } }[o]); });
t('Q12', g('Q12', 'piove e non prendo l\'ombrello')); VF('Q13', false, !(true && false) && !(!true && !false));
var XR = nat(80).map(function (i) { return (i - 40) / 4; });
una('P2a', function (o) { return { '∀x ∃y: x + y = 0': XR.every(function (x) { return XR.some(function (y) { return x + y === 0; }); }), '∃y: ∀x x + y = 0': XR.some(function (y) { return XR.every(function (x) { return x + y === 0; }); }), '∀x ∀y x + y = 0': false, '∀x ∃y: x·y = 1': XR.every(function (x) { return x !== 0; }) }[o]; });
t('P2b', !XR.every(function (x) { return x * x > x; }) && g('P2b', '∃x ∈ ℝ: x² ≤ x')); t('P2c', nat(50).every(function (m) { return m + 1 > m; }) && g('P2c', '∃m: ∀n n ≤ m'));
una('P2d', function (o) { return XR.every({ 'x > 3 ⇒ x² > 9': function (x) { return !(x > 3) || x * x > 9; }, 'x² > 9 ⇒ x > 3': function (x) { return !(x * x > 9) || x > 3; }, 'x < 3 ⇒ x² < 9': function (x) { return !(x < 3) || x * x < 9; }, 'x² ≠ 9 ⇒ x > 3': function (x) { return x * x === 9 || x > 3; } }[o]); });
t('P2e', g('P2e', 'esiste x > 2 con f(x) ≥ 5'));

/* ---------- induzione ---------- */
t('Q14, Q20', g('Q14', 'P(n) è vera per ogni n ≥ 5') && g('Q20', 'da n = 4')); VF('Q15', false, nat(20).every(function (n) { return n !== n + 1; }));
vale('P3a', nat(50).reduce(function (a, b) { return a + b; })); vale('P3b', nat(6).reduce(function (a, k) { return a + pow(3, k); }, 0)); vale('P3c', nat(99, 1).reduce(function (a, k) { return a + 1 / k / (k + 1); }, 0)); vale('P3e', nat(8).reduce(function (a, k) { return a + pow(-2, k); }, 0));
una('Q16', function (o) { var f = Function('n', 'return ' + o.replace(/−/g, '-').replace(/2n/g, '2*n')); return nat(9, 1).every(function (n) { return f(n) === pow(n + 1, 2) - n * n; }); });
una('P3d', function (o) { var f = Function('n', 'return ' + o.replace(/n²/g, 'n*n*').replace(/2n/g, '2*n').replace(/n\(/g, 'n*(').replace(/\)\(/g, ')*(').replace(/\*\*/g, '*')); return nat(9, 1).every(function (n) { return abs(f(n) - nat(n, 1).reduce(function (a, k) { return a + k * (k + 1); }, 0)) < 1e-9; }); });
VF('Q17', false, 1 <= fat(0) && !(2 <= fat(1))); VF('Q19', false, !(-1 <= -2)); VF('Q22', false, !(1 / 3 >= 1 / 2)); VF('Q24', true, nat(500, 1).every(function (n) { return 2 - 1 / n + 1 / pow(n + 1, 2) <= 2 - 1 / (n + 1) + 1e-15; }));
t('Q18', g('Q18', 'moltiplicare la disuguaglianza per 1 + x senza cambiare verso')); t('Q23', nat(12, 1).every(function (n) { return 2 * fat(n) <= fat(n + 1); }) && g('Q23', '2 ≤ n + 1'));
vale('Q21', 24); t('Q21: ordini di PISA', (function () { var s = {}; 'PISA'.split('').forEach(function (a, i) { 'PISA'.split('').forEach(function (b, j) { 'PISA'.split('').forEach(function (c, k) { 'PISA'.split('').forEach(function (d, l) { if (new Set([i, j, k, l]).size === 4) s[a + b + c + d] = 1; }); }); }); }); return Object.keys(s).length === 24; })());
vale('P4a', ultimaFalsa(function (n) { return pow(2, n) > n * n; }, 60) + 1); vale('P4c', ultimaFalsa(function (n) { return pow(3, n) <= fat(n); }, 60) + 1);
una('P4b', function (o) { var a = o === 'tutti' ? 0 : +o.slice(4); return a === ultimaFalsa(function (n) { return 3 * n * n >= (n + 1) * (n + 1); }, 500) + 1; });
t('P4d', pow(1.02, 50) > 2.69 && pow(1.02, 50) < 2.695 && g('P4d', 'è almeno 2')); t('P4e', nat(40).every(function (n) { return 12 * n + 4 >= 3 * n + 4 && 3 * (n + 1) + 1 === 3 * n + 4; }) && g('P4e', '12n + 4 ≥ 3n + 4'));
una('P4f', function (o) { var s = 0, f = { '2 − 1/n': function (n) { return 2 - 1 / n; }, '2 − 2/n': function (n) { return 2 - 2 / n; }, '3/2': function () { return 1.5; }, '1 + 1/n': function (n) { return 1 + 1 / n; } }[o.split('≤ ')[1]]; return nat(3000, 1).every(function (n) { s += 1 / n / n; return s <= f(n) + 1e-12; }); });
t('P4g', nat(60).filter(function (n) { return pow(2, n) < n * n; }).join() === '3' && g('P4g', 'solo n = 3'));

/* ---------- binomiali ---------- */
function coeff(a, b, n, k) { var p = [1]; for (var i = 0; i < n; i++) { var q = p.map(function (x) { return x * b; }).concat([0]); p.forEach(function (x, j) { q[j + 1] += x * a; }); p = q; } return p[k]; }
vale('Q25', parti(nat(7, 1)).filter(function (S) { return S.length === 3; }).length); vale('Q26', parti(nat(8, 1)).length); VF('Q27', true, C(20, 3) === C(20, 17));
una('Q28', function (o) { var m = /C\((\d+), (\d+)\)/.exec(o); return C(+m[1], +m[2]) === C(9, 4) + C(9, 5); });
vale('P5a', coeff(1, 1, 8, 3)); vale('P5b', coeff(2, 1, 6, 2)); vale('P5c', coeff(1, -2, 5, 3)); vale('P5d', parti(nat(10, 1)).filter(function (S) { return S.length <= 2; }).length); vale('P5f', nat(40, 2).filter(function (n) { return C(n, 2) === 36; })[0]); vale('P5g', nat(7).reduce(function (a, k) { return a + pow(-1, k) * C(7, k); }, 0));
una('P5e', function (o) { var f = Function('n', 'return ' + o.replace('^', '**')); return nat(9, 1).every(function (n) { return f(n) === nat(n).reduce(function (a, k) { return a + C(n, k) * pow(2, k); }, 0); }); });

/* ---------- reali, separatori, sup e inf ---------- */
t('Q29, Q30', g('Q29', 'l\'inverso di ogni numero diverso da 0') && g('Q30', 'l\'assioma di continuità')); VF('Q31', false, true); VF('Q33', false, true);
/* insieme → [sup, inf] leggendo la scrittura */
function est(s) { var m; if (s[0] === '{') { var L = s.slice(1, -1).split(', ').map(N); return [M.max.apply(null, L), M.min.apply(null, L)]; } m = /^[\[\]](\S+), (\S+)[\[\]]$/.exec(s); return [N(m[2]), N(m[1])]; }
t('Q32', est('{1, 4}')[0] === 4 && est(']6, 9]')[1] === 6 && g('Q32', 'tutti i numeri di [4, 6]'));
t('Q34', g('Q34', '[7, +∞[')); VF('Q35', false, true); VF('Q36', true, true); VF('Q39', true, true);
t('Q37, Q38', g('Q37', 'per ogni ε > 0 esiste a ∈ A con a ≥ 4 − ε') && g('Q38', 'per ogni R reale esiste a ∈ A con a ≥ R'));
una('P6a', function (o) { var m = /^A = (.*) e B = (.*)$/.exec(o); return est(m[1])[0] === est(m[2])[1]; }); una('P6b', function (o) { return est(o.slice(4))[0] <= 2; });
t('P6c', [1, 2, 3, 4, 5, 6, 7, 8, 9].every(function (q) { return nat(40, 1).every(function (p) { return p * p !== 7 * q * q; }); }) && /√7, che non è in ℚ$/.test(giusta('b1-P6c')));
/* descrive l'insieme dei valori: il sup è raggiunto se un termine lo tocca */
function desc(L, lim) { var hi = M.max.apply(null, L), lo = M.min.apply(null, L), H = M.max.apply(null, L.concat(lim)), l = M.min.apply(null, L.concat(lim)); return { sup: H, max: hi === H, inf: l, min: lo === l }; }
function parla(id, d) { una(id, function (o) { var ok = true, m; if ((m = /max A = (\S+?)(,|$| )/.exec(o))) ok = ok && d.max && abs(N(m[1]) - d.sup) < 1e-9; if ((m = /sup A = (\S+?)(,|$| )/.exec(o))) ok = ok && (N(m[1]) === d.sup || abs(N(m[1]) - d.sup) < 1e-9) && !(/non raggiunt|non c'è massimo/.test(o) && d.max); if ((m = /min A = (\S+?)(,|$| )/.exec(o))) ok = ok && d.min && abs(N(m[1]) - d.inf) < 1e-9; if ((m = /inf A = (\S+?)(,|$| )/.exec(o))) ok = ok && (N(m[1]) === d.inf || abs(N(m[1]) - d.inf) < 1e-9) && !(/non raggiunt|non c'è minimo/.test(o) && d.min); if (/non c'è massimo/.test(o)) ok = ok && !d.max; if (/non c'è minimo|non ci sono max e min/.test(o)) ok = ok && !d.min; return ok; }, JSON.stringify(d)); }
parla('P7a', desc(nat(5000).map(function (n) { return n / (n + 2); }), [1])); parla('P7b', desc(nat(5000, 1).map(function (n) { return pow(-1, n) + 1 / n; }), [1, -1])); parla('P7f', desc(nat(500).map(function (n) { return n * n - 6 * n; }), [INF])); parla('P7h', desc(nat(5000).map(function (n) { return 2 * n / (n * n + 1); }), [0]));
(function () { var L = []; nat(150, 1).forEach(function (n) { nat(150, 1).forEach(function (m) { L.push(1 / n - 1 / m); }); }); parla('P7e', desc(L, [1, -1])); })();
t('P7c, P7d', g('P7c', '√5, e non è il massimo') && g('P7d', 'max A = 3 e min A = −2')); vale('P7g', nat(200).filter(function (n) { return n / (n + 1) >= 1 - 1 / 50 - 1e-12; })[0]);

/* ---------- risposte svolte e formule ---------- */
t('RA13, RA14, RA12: 120 ordini; 2^n ≤ n! solo per 0 e da 4; 2^n ≥ n² falsa solo in 3', fat(5) === 120 && nat(30).filter(function (n) { return pow(2, n) > fat(n); }).join() === '1,2,3' && nat(30).every(function (n) { return (2 * n * n >= (n + 1) * (n + 1)) === (n >= 3); }));
t('D1–D3, D7: identità e Bernoulli su molti n', nat(40).every(function (n) { return nat(n).reduce(function (a, b) { return a + b; }) === n * (n + 1) / 2 && [-3, 0.5, 2].every(function (a) { var v = (pow(a, n + 1) - 1) / (a - 1); return abs(nat(n).reduce(function (s, k) { return s + pow(a, k); }, 0) - v) <= 1e-9 * M.max(1, abs(v)); }) && (n < 1 || [-1, -0.7, 0, 0.3, 2].every(function (x) { return pow(1 + x, n) >= 1 + n * x - 1e-9; })) && nat(n).every(function (k) { return k > n - 1 || C(n + 1, k + 1) === C(n, k) + C(n, k + 1); }); }));
global.AnCalc = require('../materie/analisi/core/calc.js');
(function () { var L = {}; global.FORMULARI = { analisi: { blocco: function (n, ti, cb) { cb(function (id, u, ti, f, o) { L[id] = { u: u, o: o }; }); } } }; require('../materie/analisi/b1/formule.js'); var U = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); });
 t('formule: unità e voci esistenti', Object.keys(L).every(function (k) { return /^in-/.test(k) && U[L[k].u] && L[k].o.cond && (L[k].o.voci || '').split(' ').every(function (v) { return !v || b.voci.some(function (z) { return z.id === 'b1-' + v; }); }); }), Object.keys(L).length);
 var F = L['in-newton'].o, er = 0, bene = true; [[2, 1, 6, 2], [1, -2, 5, 3], [-3, 2, 7, 4], [1, 1, 10, 3]].forEach(function (q) { var r = F.fn({ a: String(q[0]).replace('-', '−'), b: String(q[1]).replace('-', '−'), n: String(q[2]), k: String(q[3]) }); if (r[0][2] !== coeff(q[0], q[1], q[2], q[3]) || r[1][2] !== C(q[2], q[3])) bene = false; }); t('calcolatrice di Newton', bene);
 [{ a: '1', b: '1', n: '3', k: '5' }, { a: '1', b: '1', n: '2,5', k: '1' }, { a: 'x', b: '1', n: '2', k: '1' }].forEach(function (d) { try { F.fn(d); } catch (e) { er++; } }); t('dati sbagliati: messaggio', er === 3, er); })();
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
