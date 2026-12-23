/* Test dei dati del Blocco 4 di Analisi (materie/analisi/b4/dati.js e risposte.js).
 * Ogni limite è ricalcolato qui numericamente dalla funzione (niente AnCalc): valori vicino al punto dai due lati ed estrapolazione.
 * Solo l'opzione giusta deve coincidere. "non esiste" si controlla con due successioni che danno valori diversi. */
global.SITO = undefined;
require('../js/core/registro.js');
require('../materie/analisi/materia.js');
require('../materie/analisi/b4/dati.js');
require('../materie/analisi/b4/risposte.js');
var ok = 0, ko = 0, PI = Math.PI, E = Math.E, sin = Math.sin, cos = Math.cos, ln = Math.log, sq = Math.sqrt, pow = Math.pow, l1 = Math.log1p, e1 = Math.expm1, abs = Math.abs;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var b = SITO.byMateria.analisi.blocchi.filter(function (x) { return x.id === 'b4'; })[0], Q = b.quesiti, ID = Object.keys(Q);
function opz(id) { return Q[id].o.map(function (o) { return o.slice(3); }); }
function giusta(id) { return opz(id)[Q[id].a]; }

/* ---------- struttura ---------- */
var err = SITO.controlla(); t('nessun errore di coerenza', !err.length, err.join(' | '));
t('prefissi a) b) c) d)', ID.every(function (i) { return Q[i].o.every(function (o, k) { return o.indexOf('abcd'[k] + ') ') === 0; }); }));
t('opzioni diverse e nessuna risposta incerta', ID.every(function (i) { var o = opz(i); return Q[i].a !== null && Q[i].f && o.every(function (x, k) { return o.indexOf(x) === k; }); }));
t('id nel formato', b.voci.every(function (v) { return /^b4-(RA\d+|Q\d+|P\d[a-z]|D\d+)$/.test(v.id); }));
t('ogni unità ha recupero attivo e quesiti', b.dispense.every(function (d) { return d.unita.every(function (u) { return b.voci.some(function (v) { return v.u === u.id && v.typ === 'ra'; }) && b.voci.some(function (v) { return v.u === u.id && Q[v.id]; }); }); }));
t('ogni domanda aperta ha la risposta svolta', Object.keys(b.testi).every(function (i) { return b.risposte[i]; }) && Object.keys(b.risposte).every(function (i) { return b.testi[i]; }));
var pos = [0, 0, 0, 0], vf = { Vero: 0, Falso: 0 }; ID.forEach(function (i) { if (Q[i].o.length === 2) vf[giusta(i)]++; else pos[Q[i].a]++; });
t('risposte giuste distribuite', pos.every(function (n) { return n >= 15; }) && vf.Vero >= 5 && vf.Falso >= 5, pos + ' · ' + JSON.stringify(vf));
t('l\'opzione giusta non è quasi sempre la più lunga', (function () { var n = 0, L = ID.filter(function (i) { return Q[i].o.length === 4; }); L.forEach(function (i) { var g = giusta(i).length; if (opz(i).every(function (o) { return o === giusta(i) || o.length < g; })) n++; }); return n / L.length < 0.35; })());

/* ---------- limiti ---------- */
/* valore di un'opzione scritta: "9/2", "log(5/2)", "e^(−1/2)", "+∞", "non esiste" */
function val(s) {
 if (s === 'non esiste') return 'no'; if (s === '+∞') return Infinity; if (s === '−∞') return -Infinity;
 return Function('return ' + s.replace(/−/g, '-').replace(/e([³²])/g, function (_, c) { return 'e^(' + { '³': 3, '²': 2 }[c] + ')'; }).replace(/log (\d+)/g, 'Math.log($1)').replace(/log\(/g, 'Math.log(').replace(/Math\.Math/g, 'Math').replace(/e\^/g, 'Math.E**').replace(/^e$/, 'Math.E').replace(/π/g, 'Math.PI'))();
}
/* limite numerico: 'q' punti sempre più vicini; se i valori si stabilizzano → numero, se crescono oltre ogni soglia → ±∞ */
function lato(f, xs) {
 var y = xs.map(f), n = y.length, a = y[n - 1], c = y[n - 2]; if (y.some(function (v) { return v !== v; })) return 'NaN';
 if (abs(a) > 20 && abs(a) > abs(c) * 1.02 && a * c > 0) return a > 0 ? Infinity : -Infinity; return a;
}
var VIC = [1e-1, 1e-2, 1e-3, 1e-4], INF = [1e2, 1e3, 1e4, 1e5, 1e6];
function limite(f, p, xs) {
 if (p === '0') { var d = lato(f, xs || VIC), s = lato(f, (xs || VIC).map(function (x) { return -x; })); return abs(d - s) < 0.02 * Math.max(1, abs(d)) || d === s ? (isFinite(d) ? (d + s) / 2 : d) : 'no'; }
 if (p === '0+') return lato(f, xs || VIC); if (p === '-inf') return lato(f, (xs || INF).map(function (x) { return -x; })); return lato(f, xs || INF);
}
function uguale(v, L, tol) { if (v === 'no' || L === 'no') return v === L; if (!isFinite(v) || !isFinite(L)) return v === L; return abs(v - L) <= (tol || 0.01) * Math.max(1, abs(v)); }
function L(id, p, f, xs, tol) { id = 'b4-' + id; var x = limite(f, p, xs), o = opz(id), g = o.filter(function (s) { return uguale(val(s), x, tol); }); t(id + ': limite = ' + giusta(id), g.length === 1 && g[0] === giusta(id), x); }
/* non esistenza: due successioni verso il punto con valori stabilmente diversi */
function NO(id, f, a, c) { id = 'b4-' + id; var n = [50, 500, 5000], A = n.map(function (k) { return f(a(k)); }), B = n.map(function (k) { return f(c(k)); }), va = lato(function (i) { return A[i]; }, [0, 1, 2]), vb = lato(function (i) { return B[i]; }, [0, 1, 2]); t(id + ': due successioni danno ' + va + ' e ' + vb, !uguale(va, vb, 0.2) && giusta(id) === 'non esiste'); }
function uc(x) { return 2 * pow(sin(x / 2), 2); } // 1 − cos x senza cancellazione
var tg = Math.tan, at = Math.atan;
L('P1a', '0', function (x) { return uc(3 * x) / (x * sin(x)); }); L('P1b', '0', function (x) { return e1(2 * x) / l1(5 * x); }); L('P1c', '0', function (x) { return (pow(5, x) - pow(2, x)) / x; });
L('P1d', '0', function (x) { return (tg(2 * x) + x * x * x) / (at(x) + x * x); }); L('P1e', '0', function (x) { return (sin(2 * x * x * x) + pow(x, 5)) / (x * x * x - pow(x, 4)); }); L('P1f', '0', function (x) { return (e1(x) + uc(x)) / (sin(x) + x * x); });
L('P1g', '0', function (x) { return (sq(1 + x) - 1) / x; }); L('P1h', '0', function (x) { return l1(-uc(x)) / (x * x); }); L('P1i', '0', function (x) { return uc(x) / (x * x * x); });
L('P2a', '+inf', function (x) { return sin(3 * x) / x; }); L('P2b', '+inf', function (x) { return x * sin(3 / x); }); L('P2c', '+inf', function (x) { return x * e1(2 / x); }); L('P2d', '+inf', function (x) { return x * x * uc(1 / x); });
L('P2e', '-inf', function (x) { return x * l1(4 / x); }); L('P2f', '0', function (x) { return x * at(1 / x); });
L('P3a', '0', function (x) { return Math.exp(l1(3 * x) / x); }); L('P3b', '+inf', function (x) { return pow(1 - 2 / x, x); }); L('P3c', '0', function (x) { return Math.exp(l1(-uc(x)) / (x * x)); }); L('P3d', '0+', function (x) { return pow(x, sin(x)); }); L('P3e', '+inf', function (x) { return pow(x, 1 / x); }); L('P3f', '+inf', function (x) { return Math.exp(x * l1(3 / (x - 2))); });
L('P4a', '+inf', function (x) { return ln(1 + pow(x, 4)) / x; }); L('P4b', '+inf', function (x) { return ln(3) + l1(pow(3, -x)) / x; }); L('P4c', '+inf', function (x) { return ln(x * x + Math.exp(x * x)) / (x * x); }, [5, 10, 15, 20, 26]); L('P4d', '+inf', function (x) { return (pow(x, 20) + pow(2, x)) / (pow(3, x) + x); }, [100, 200, 300, 400]);
L('P4e', '0+', function (x) { return (sq(x) * ln(x) + x) / sq(x); }, [1e-10, 1e-20, 1e-40]); L('P4f', '-inf', function (x) { return ln(1 + pow(x, 4)) / sq(abs(x)); }, [1e4, 1e6, 1e8]); L('P4g', '+inf', function (x) { return pow(ln(x), 3) / pow(x, 1 / 3); }, [1e50, 1e100, 1e200]);
L('P5a', '+inf', function (x) { return sq(x * x + 4 * x) - x; }); L('P5b', '-inf', function (x) { return sq(x * x + 4 * x) + x; }); L('P5c', '+inf', function (x) { return sq(pow(x, 4) + x * x) - x * x; }, [10, 100, 1000]); L('P5d', '+inf', function (x) { return Math.cbrt(x * x * x + 2 * x * x) - x; }, [1e2, 1e3, 1e4]); L('P5e', '+inf', function (x) { return sq(x + 1) - sq(x); }); L('P5f', '+inf', function (x) { return sq(4 * x * x + x) - x; });
L('P6a', '0', function (x) { return x * cos(1 / (x * x)); }); L('P6c', '+inf', function (x) { return (x + sin(x)) / (x + 1); }); L('P6e', '+inf', function (x) { return x * (3 + cos(x)); }, [1e2, 1e4, 1e6]); L('P6f', '0', function (x) { return x / abs(x); }); L('P6g', '+inf', function (x) { return x * x * sin(x) / (x * x * x + 1); }); L('P6h', '0', function (x) { return Math.exp(1 / x); }, [0.2, 0.1, 0.01, 0.005]); L('P6i', '+inf', function (x) { return pow(3 + cos(x), 1 / x); });
NO('P6b', function (x) { return (1 + x) * cos(1 / x); }, function (n) { return 1 / (2 * PI * n); }, function (n) { return 1 / (2 * PI * n + PI / 2); }); NO('P6d', function (x) { return x * pow(sin(x), 2); }, function (n) { return PI * n; }, function (n) { return PI * n + PI / 2; });
NO('P6l', function (x) { return ln(3 + 2 * cos(x)) * x; }, function (n) { return 2 * PI * n; }, function (n) { return 2 * PI * n + PI; }); // si confronta il logaritmo: +∞ e 0
var NN = [10, 100, 1000, 1e4, 1e5];
L('P7a', '+inf', function (n) { return n * at(2 / n); }, NN); L('P7b', '+inf', function (n) { return n * e1(ln(5) / n); }, NN); L('P7c', '+inf', function (n) { return -n * n * uc(1 / n); }, NN); L('P7d', '+inf', function (n) { return (sin(n) + n * n) / (2 * n * n + 1); }, NN); L('P7e', '+inf', function (n) { return sq(n) * e1(ln(n) / n); }, [1e3, 1e5, 1e8, 1e10]); L('P7h', '+inf', function (n) { return pow(1 + 1 / (n * n), n); }, NN);
L('P7f', '+inf', function (n) { var p = 1; for (var i = 2; i <= n; i++) p *= i; return pow(3, n) - p; }, [12, 15, 20]); t('b4-P7g: segni alterni', giusta('b4-P7g') === 'non esiste' && [1000, 1001].map(function (n) { return Math.round((n % 2 ? -1 : 1) * n / (n + 1)); }).join() === '1,-1');
/* parametri: si prova ogni valore proposto */
(function () {
 var f = function (a, x) { return uc(x) / pow(x, a); }, z = function (a) { return f(a, 1e-14) < 1e-3; }; t('P8a: 0 solo per a < 2', z(1) && z(1.7) && !z(2) && !z(2.3) && abs(f(2, 1e-4) - 0.5) < 1e-3 && giusta('b4-P8a') === 'a < 2');
 function solo(id, F, target) { var g = opz(id).filter(function (s) { return abs(F(val(s.replace('a = ', ''))) - target) < 0.01; }); t(id + ': solo ' + giusta(id), g.length === 1 && g[0] === giusta(id)); }
 solo('b4-P8b', function (a) { return (e1(a * 1e-5) + uc(1e-5)) / 1e-5; }, 3); solo('b4-P8c', function (k) { return k - sin(2e-5) / 1e-5; }, 0); solo('b4-P8d', function (a) { return Math.exp(-1e-6) + a - l1(3e-6) / 1e-6; }, 0); solo('b4-P8e', function (a) { return sq(1e10 + a * 1e5) - 1e5; }, 5);
 var h = function (a) { return (pow(1e6, a) + 1e12) / (1e18 + 1); }; t('P8f: solo a = 3', giusta('b4-P8f') === 'a = 3' && abs(h(3) - 1) < 1e-3 && h(2) < 1e-3 && h(1) < 1e-3 && h(3.5) > 100);
})();

/* ---------- domande da test: quelle calcolabili ---------- */
function G(id, s, c) { t(id + ': ' + s, giusta('b4-' + id) === s && c); }
t('Q4: n/(n + 1) si accumula in 1 e i punti sono isolati', giusta('b4-Q4') === '{1}' && abs(1e6 / (1e6 + 1) - 1) < 1e-5 && (function () { for (var n = 1; n < 200; n++) if (!((n + 1) / (n + 2) - n / (n + 1) > 1e-6)) return false; return true; })());
G('Q2', 'Vero', [1, 10, 1e6].every(function (x) { return at(x) < PI / 2; }) && PI / 2 - at(1e6) < 2e-6);
G('Q17', 'x·sen(1/x) per x → +∞', abs(1e6 * sin(1e-6) - 1) < 1e-9 && abs(sin(1e6) / 1e6) < 1e-5 && abs(1e-6 * sin(1e6)) < 1e-5 && abs(uc(1e-3) * 1e6 - 0.5) < 1e-3);
G('Q18', 'Falso', abs(uc(1e-4) / 1e-4) < 1e-3); G('Q16', 'Falso', abs(pow(1 + 1e-6, 1e6) - E) < 1e-4);
G('Q19', 'per ogni x ≥ 0', (function () { for (var x = 0; x < 30; x += 0.01) if (sin(x) > x + 1e-15) return false; return sin(-1) > -1; })());
G('Q21', 'log x, x^(1/10), x², 2^x', ln(1e200) < pow(1e200, 0.1) && pow(1000, 0.1) < 1e6 && 1e6 < pow(2, 1000)); G('Q22', 'Falso', ln(1 + Math.exp(26 * 26)) / 26 > 25); G('Q23', '6·log|x|', abs(ln(pow(-3, 6)) - 6 * ln(3)) < 1e-12);
G('Q25', 'Falso', abs(sin(PI * 50)) < 1e-12 && abs(sin(PI * 50.5) - 1) < 1e-9); G('Q26', '−1', [0, 1, 2, 7].every(function (n) { return abs(sin((4 * n + 3) * PI / 2) + 1) < 1e-9; }));
(function () { // Q29: valori limite di cos lungo le coppie proposte
 var C = { 'a_n = 2πn, b_n = 2πn + π': [function (n) { return 2 * PI * n; }, function (n) { return 2 * PI * n + PI; }], 'a_n = 2πn, b_n = 4πn': [function (n) { return 2 * PI * n; }, function (n) { return 4 * PI * n; }], 'a_n = 1/(2πn), b_n = 1/(2πn + π)': [function (n) { return 1 / (2 * PI * n); }, function (n) { return 1 / (2 * PI * n + PI); }], 'a_n = π/2 + 2πn, b_n = 3π/2 + 2πn': [function (n) { return PI / 2 + 2 * PI * n; }, function (n) { return 1.5 * PI + 2 * PI * n; }] };
 var g = Object.keys(C).filter(function (k) { return C[k].every(function (s) { return s(1e4) > 1e3; }) && abs(cos(C[k][0](1e4)) - cos(C[k][1](1e4))) > 0.1; }); t('Q29: una sola coppia valida', g.length === 1 && g[0] === giusta('b4-Q29') && opz('b4-Q29').every(function (o) { return C[o]; }), g.join());
})();
G('Q12', 'il limite per x → 1 è 1 e f non è continua in 1', true); G('Q35', 'e^(g(x)·log f(x))', abs(Math.exp(3.1 * ln(2.3)) - pow(2.3, 3.1)) < 1e-9);
(function () { var A = 7.3, B = 2.1, a = Math.cbrt(A), c = Math.cbrt(B), F = { '∛A² + ∛(AB) + ∛B²': a * a + a * c + c * c, '∛A + ∛B': a + c, '∛A² − ∛(AB) + ∛B²': a * a - a * c + c * c, '∛A² + ∛B²': a * a + c * c }, g = Object.keys(F).filter(function (k) { return abs((a - c) * F[k] - (A - B)) < 1e-9; }); t('Q36: solo il fattore giusto dà A − B', g.length === 1 && g[0] === giusta('b4-Q36')); })();
/* vero/falso: elenco fissato a mano, per accorgersi di una modifica involontaria */
var VF = { Q2: 'V', Q6: 'F', Q7: 'F', Q10: 'F', Q11: 'V', Q15: 'F', Q16: 'F', Q18: 'F', Q22: 'F', Q24: 'V', Q25: 'F', Q27: 'V', Q28: 'F', Q31: 'V', Q32: 'F', Q33: 'V', Q34: 'F' };
t('vero/falso come deciso', ID.filter(function (i) { return Q[i].o.length === 2; }).every(function (i) { return VF[i.slice(3)] === giusta(i)[0]; }) && Object.keys(VF).length === vf.Vero + vf.Falso);

/* ---------- affermazioni nelle risposte svolte ---------- */
var R = b.risposte; function d(id, s, c) { t(id + ' · ' + s, R['b4-' + id].indexOf(s) >= 0 && c); }
d('RA8', '→ e⁰ = 1', abs(pow(3 + 1e-6, 1e-6) - 1) < 1e-5); d('RA15', 'tende a log 2', abs(ln(1 + pow(2, 900)) / 900 - ln(2)) < 1e-9);
d('RA19', 'a_n = 1/(2πkn)', [1, 2, 3].every(function (k) { return abs(cos(2 * PI * k * 9) - 1) < 1e-9; })); d('RA22', '1^{c_n} = 1', abs(2 + cos(2 * PI * 5 + PI) - 1) < 1e-9);
d('RA23', '~ 2x/(3x^(4/3))', (function () { var x = 1e6; return abs((Math.cbrt(x * x + 2 * x) - Math.cbrt(x * x + 3)) / (2 * x / (3 * pow(x, 4 / 3))) - 1) < 1e-3; })());
d('D1', 'a^x/x^b ≥ g(x)', (function () { for (var x = 1; x < 60; x += 0.13) { var n = Math.floor(x); if (pow(1.3, x) / pow(x, 2.5) < pow(1.3, n) / pow(n + 1, 2.5) - 1e-12) return false; } return true; })());
d('D2', '(1 + 1/(n + 1))^n ≤ (1 + 1/x)^x ≤ (1 + 1/n)^(n + 1)', (function () { for (var x = 1; x < 80; x += 0.17) { var n = Math.floor(x), y = pow(1 + 1 / x, x); if (pow(1 + 1 / (n + 1), n) > y + 1e-12 || y > pow(1 + 1 / n, n + 1) + 1e-12) return false; } return true; })());
d('D2', '(1 + 1/(y − 1))^(y − 1)·(1 + 1/(y − 1))', [3, 17.5].every(function (y) { return abs(pow(1 - 1 / y, -y) - pow(1 + 1 / (y - 1), y)) < 1e-9; }));
d('D3', 'cos x ≤ sen x/x ≤ 1', (function () { for (var x = 0.01; x < PI / 2; x += 0.01) if (cos(x) > sin(x) / x || sin(x) > x || x > tg(x)) return false; return true; })()); d('D5', '−z/e^z', abs(1e-3 * ln(1e-3) + (-ln(1e-3)) * 1e-3) < 1e-12); d('D6', 'y/(e^b)^y', abs(ln(50) / pow(50, 0.7) - ln(50) / pow(Math.exp(0.7), ln(50))) < 1e-12);
d('D9', '≤ n + n²', (function () { for (var n = 1; n < 500; n++) if (abs(n * sin(n) + n * n * cos(n)) > n + n * n) return false; return true; })());
t('testi puliti', Object.keys(R).every(function (i) { return !/undefined|NaN|<[a-z\/]|\d-\d/.test(R[i]); }) && ID.every(function (i) { return !/undefined|\d-\d/.test(Q[i].t + Q[i].f + Q[i].o.join()); }));
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
