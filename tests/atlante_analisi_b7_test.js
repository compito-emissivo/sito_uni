/* Test dei laboratori del Blocco 7 di Analisi: gli ordini dichiarati si ricontrollano misurando a_n (riletto anche dal testo con AnCalc.formula),
 * le somme sommando i termini, gli insiemi di convergenza misurando i termini negli estremi. */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js'); global.AnCalc = require('../materie/analisi/core/calc.js'); global.AnGraf = require('../materie/analisi/core/grafico.js');
var A = require('../materie/analisi/b7/atlante.js'), K = A._core, C = AnCalc, ok = 0, ko = 0, ln = Math.log, INF = Infinity;
function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined && i !== '' ? '  [' + i + ']' : '')); }
function vic(a, b, e) { return Math.abs(a - b) <= (e || 1e-9) * Math.max(1, Math.abs(b)); }
var bene = true, info = '', i, e; function via() { bene = true; info = ''; } function no(s) { if (bene) { bene = false; info = s; } }
/* ordine misurato: g da a_{n+1}/a_n, poi s, p, q risolvendo su n = 10^4, 10^6, 10^8, … con i logaritmi */
function ordineOk(S) {
 var m = S.m, L = S.ln, n = 1e6, r = L(n + 1) - L(n); if (m.g === 0) return r < -3; if (m.g === INF) return r > 3; if (Math.abs(r - ln(m.g)) > 0.01) return false; if (m.g !== 1) return true;
 if (m.s) return Math.abs((L(4e10) - L(1e10)) / -1e5 - m.s) < 0.01;
 /* log a_n + p log n + q log log n deve stabilizzarsi */
 var z = [1e5, 1e6, 1e7].map(function (n) { return L(n) + m.p * ln(n) + m.q * ln(ln(n)); }); return Math.abs(z[2] - z[1]) < 0.02 && Math.abs(z[2] - z[0]) < 0.06 && (S.c === undefined || Math.abs(Math.exp(z[2]) - S.c) < 0.02 * Math.max(1, S.c));
}
function dalTesto(S) { // il testo di a_n riletto come formula deve dare gli stessi valori
 var s = S.t.replace(/\(log n\)([²³⁴])/g, function (_, c) { return '(log(n))' + c; }).replace(/log n/g, 'log(n)').replace(/ⁿ/g, '^n').replace(/\^√n/, '^(√n)'); if (/!/.test(s) || /log²/.test(s)) return true; var q = K.leggiN(s); if (q.errore) return s + ': ' + q.errore; return [5, 12, 30].every(function (n) { return vic(ln(q.f(n)), S.ln(n), 1e-6); }) || s;
}
Object.keys(K.FAMIGLIE).forEach(function (f) { via(); for (i = 0; i < 300; i++) { var S = K.nuovaFam(f); if (!ordineOk(S)) no(S.t + ' ' + JSON.stringify(S.m)); var r = dalTesto(S); if (r !== true) no('testo ' + r); if (/\+ 0|undefined|NaN/.test(S.t + S.via)) no(S.t + S.via); } t('famiglia ' + f + ': ordine e testo', bene, info); });
K.MENU.forEach(function (S) { t('menu ' + S.t, ordineOk(S) && dalTesto(S) === true, dalTesto(S) === true ? '' : dalTesto(S)); });
/* conclusioni: coerenti con il comportamento vero, per tutte le coppie */
via(); for (i = 0; i < 3000; i++) { var S = K.nuovaFam(), p = FisUI.rnd(1, 16) / 4, B = i % 4 ? K.M(1, p) : K.M(FisUI.rnd(1, 30) / 20), c = K.conclude(S.m, B); if (c && (c === 'converge') !== K.converge(S.m)) no(S.t + ' ' + p + ' ' + c); } t('il confronto non conclude mai il falso', bene, info);
t('casi noti', K.converge(K.M(1, 2)) && !K.converge(K.M(1, 1)) && K.converge(K.M(1, 1, 2)) && !K.converge(K.M(1, 1, 1)) && K.converge(K.M(0.9, -50)) && K.converge(K.M(1, -5, 0, 0.1)) && !K.converge(K.M(1, 0.9, 7)) && K.conclude(K.M(1, 2, -1), K.M(1, 2)) === null && K.conclude(K.M(1, 2, -1), K.M(1, 1.5)) === 'converge' && K.conclude(K.M(1, 1, 1), K.M(1, 1)) === null);

/* ---------- somme parziali ---------- */
K.SERIE.forEach(function (S) {
 (S.fa ? (S.id === 'geo' ? [-1.4, -1, -0.95, -0.5, 0, 0.5, 0.9, 1, 1.2] : [0.25, 0.9, 1, 1.05, 2, 3]).map(S.fa) : [S]).forEach(function (s) {
  var P = K.parziale(s, 2000), Q = K.parziale(s, 2001), Z = K.parziale(s, 200000), W = K.parziale(s, 200001), k = s.somma !== null ? vic(Z, s.somma, 1e-4) && s.car === 'c' : s.car === 'i' ? !isFinite(Z) || Math.abs(Q - P) > 0.9 || Math.abs(Z - W) > 0.9 : s.car === '+' ? Z > Q + 0.1 || Z === INF : s.car === '−' ? Z < Q - 0.1 : Math.abs(Z - W) < 1e-4;
  t('somme: ' + s.testo + ' ' + s.car, k, Z);
 });
});
t('scrivere a_n', vic(K.leggiN('(-1)^n/√n').f(4), 0.5) && vic(K.leggiN('sen(1/n)').f(3), Math.sin(1 / 3)) && vic(K.leggiN('2n/(n+1)').f(3), 1.5) && vic(K.leggiN('n/2^n').f(5), 5 / 32) && !!K.leggiN('nn!').errore);
var CAR = { c: 'converge', '+': 'diverge a +∞', '−': 'diverge a −∞', i: 'è indeterminata' };
via(); for (i = 0; i < 500; i++) { e = K.genCar(); if (e.opz.length !== 4 || e.opz[e.ok] !== CAR[e.S.car]) no(e.testo); } t('domande sul comportamento', bene, info);
via(); for (i = 0; i < 800; i++) { e = K.genSomma(); if (e.opz.length < 4) continue; var z = K.parziale(e.S, /\/\(/.test(e.testo) ? 200000 : 400), g = e.opz.filter(function (o) { return vic(C.num(C.leggiFr(o)), z, 1e-4); }); if (g.length !== 1 || g[0] !== e.opz[e.ok]) no(e.testo + ' ' + z + ' ' + e.opz); } t('domande sulla somma', bene, info);
via(); for (i = 0; i < 500; i++) { e = K.genSn(); var q = K.leggiN(e.testo.replace(/^.*S_n = /, '').replace('. Allora:', '')); if (e.opz.length !== 4 || q.errore || !vic(q.f(1e8), e.S.somma, 1e-6) || !vic(K.parziale(e.S, 50), q.f(50)) || e.opz[e.ok] !== 'la serie converge a ' + C.testo(C.leggiFr(/converge a (\S+)/.exec(e.opz[e.ok])[1])) + ' e a_n → 0') no(e.testo); } t('domande da S_n ad a_n', bene, info);

/* ---------- quale criterio: ogni ragionamento proposto riletto dal testo e giudicato numericamente ---------- */
function PE(s) { return s === 'n' ? 1 : s === '√n' ? 0.5 : /^n\^\{/.test(s) ? C.num(C.leggiFr(s.slice(3, -1))) : { '²': 2, '³': 3, '⁴': 4, '⁵': 5 }[s[1]]; }
function tende(L, p) { var y = [1e20, 1e60, 1e200].map(function (n) { return L(n) + p * ln(n); }), d = y[2] - y[1]; return Math.abs(d) < 0.01 ? 'L' : d < 0 ? 0 : INF; }
function giudica(o, S) {
 var L = S.ln, r = L(1e6 + 1) - L(1e6), m; if (/a_n → 0, quindi converge|tende a 1, quindi/.test(o)) return false; if (/non tende a 0/.test(o)) return r > 1e-3 || L(1e9) > L(1e4) - 0.05; if (/limite < 1/.test(o)) return r < -1e-3 - 1 / Math.sqrt(1e6) * 2; if (/limite > 1/.test(o)) return r > 2e-3;
 if (Math.abs(r) > 5e-3) { if (/è come|notevole/.test(o)) return false; if (/→ 0/.test(o)) return r < 0; return r > 0; }
 if ((m = /è come 1\/(\S+) .*quindi (\w+)/.exec(o))) return S.m.s ? false : tende(L2(S), PE(m[1])) === 'L' && (m[2] === 'converge') === PE(m[1]) > 1; if ((m = /con 1\/(\S+) → 0/.exec(o))) return PE(m[1]) > 1 && tende(L2(S), PE(m[1])) === 0; if ((m = /con 1\/(\S+) → \+∞/.exec(o))) return PE(m[1]) <= 1 && tende(L2(S), PE(m[1])) === INF;
 if (/a > 1/.test(o)) return S.m.p === 1 && S.m.q > 1; if (/a ≤ 1/.test(o)) return S.m.p === 1 && S.m.q === 1; throw new Error(o);
}
function L2(S) { var m = S.m; return !m.s && /log\(1 \+|√\(|sen|cos|e\^|\)\^n|n ·|\(n|n\)|\+/.test(S.t) && !/log n/.test(S.t) ? function (n) { return -m.p * ln(n); } : S.ln; } // dove la virgola mobile non regge n = 10²⁰⁰ si usa l'ordine già misurato sopra
via(); var tipi = {}; for (i = 0; i < 3000; i++) { e = K.genCrit(); if (e.opz.length !== 4) { no('opzioni ' + e.testo); continue; } g = e.opz.filter(function (o) { return giudica(o, e.S); }); tipi[e.opz[e.ok].slice(0, 9)] = 1; if (g.length !== 1 || g[0] !== e.opz[e.ok]) no(e.testo + ' | ' + g.join(' & ') + ' | ' + e.opz[e.ok]); } t('un solo ragionamento corretto', bene, info || Object.keys(tipi).length + ' tipi');
via(); for (i = 0; i < 1000; i++) { e = K.genTra(); var cv = e.tutte.filter(function (s) { return K.converge(s.m) === e.conv; }); if (e.opz.length !== 4 || cv.length !== 1 || e.opz[e.ok] !== K.sg(cv[0].t)) no(e.testo + e.opz); } t('una sola converge (o diverge)', bene, info);
via(); for (i = 0; i < 1500; i++) { e = K.genAlt(); var bn = e.S.ln, y0 = bn(1e7), dec = true; for (var n = 2000; n < 2100; n++) if (bn(n + 1) > bn(n) + 1e-9) dec = false; var zero = e.S.m.p > 0 || e.S.m.q > 0, at = !zero ? 'non converge: il termine non tende a 0' : K.converge(e.S.m) ? 'converge assolutamente' : 'converge, ma non assolutamente'; if (e.opz.length !== 4 || e.opz[e.ok] !== at || (zero && !dec) || (!zero && y0 < -5)) no(e.testo + ' ' + e.opz[e.ok] + dec); } t('segni alterni: verdetto e monotonia', bene, info);
via(); function insi(o) { var m = /^a ([<>≤≥]) (\S+)$/.exec(o), v = C.num(C.leggiFr(m[2])); return function (a) { return Math.abs(a - v) < 1e-9 ? m[1] === '≤' || m[1] === '≥' : (m[1] === '<' || m[1] === '≤') === a < v; }; }
for (i = 0; i < 2500; i++) { e = K.genPar(); var F = e.F, vero = function (a) { return F.alt ? K.vaAZero(F.ms(a)) : K.converge(F.ms(a)); }, X = [0.05, F.s / 2, F.s * 0.98, F.s, F.s * 1.02, F.s + 0.5, F.s + 1, F.s + 2, F.s * 3].concat(F.s > 1 ? [F.s - 1, F.s - 0.5] : []); g = e.opz.filter(function (o) { var f = insi(o); return X.every(function (a) { return f(a) === vero(a); }); }); if (e.opz.length !== 4 || g.length !== 1 || g[0] !== e.opz[e.ok]) no(e.testo + ' ' + e.opz + ' → ' + g);
 if (i < 1200) { var a0 = F.s + 0.3, tx = F.t.replace(/^Σ(_\{n≥2\})? /, '').replace('(−1)^n·', '').replace(/(^|[^a-z])a(?![a-z])/g, '$1' + a0.toFixed(6)).replace(/\(log n\)/g, '(log(n))'), qf = K.leggiN(tx.replace(/([)])([²³⁴])$/, '$1$2')); if (qf.errore) no(tx + ' ' + qf.errore); else { var S2 = { m: F.ms(+a0.toFixed(6)) }, L3 = function (n) { return ln(qf.f(n)); }, mm = S2.m; if (mm.g !== 1) { if (!vic(L3(301) - L3(300), ln(mm.g), 0.02)) no('ordine ' + tx); } else { var u = function (n) { return L3(n) + mm.p * ln(n) + mm.q * ln(ln(n)); }, n2 = /cos/.test(tx) ? 300 : 1e4; if (Math.abs(u(n2 * 4) - u(n2)) > 0.12) no('ordine ' + tx + ' ' + u(n2) + ' ' + u(n2 * 4)); } } } }
t('parametro: insieme e ordine', bene, info);

/* ---------- serie di potenze ---------- */
K.POT.forEach(function (S) {
 var c = S.x0 || 0, R = S.R, x = R === INF ? [-2, 1.5] : [c - 0.6 * R, c + 0.6 * R]; if (S.f) t('potenze ' + S.t + ': somma = ' + S.ft, x.every(function (z) { return vic(K.polin(S, z, 160), S.f(z), 1e-9); }));
 if (R > 0 && R < INF) { t('potenze ' + S.t + ': estremi', [[c - R, S.sx], [c + R, S.dx]].every(function (z) { var d = z[0] - c, T = function (n) { var e = S.e ? S.e(n) : n; return S.c(n) * Math.pow(d, e); }, n = 200, p = -(ln(Math.abs(T(2 * n))) - ln(Math.abs(T(n)))) / Math.LN2, al = T(n) * T(n + 1) < 0; return (p > 1.05 || (al && p > 0.05)) === z[1]; }));
  t('potenze ' + S.t + ': fuori non converge', !K.convergeIn(S, c + 1.2 * R) && Math.abs(S.c(300) * Math.pow(1.2 * R, S.e ? S.e(300) : 300)) > 1e6 && K.convergeIn(S, c + 0.99 * R)); }
});
t('raggio 0', K.convergeIn(K.potenza('zero'), 0) && !K.convergeIn(K.potenza('zero'), 0.01) && Math.abs(K.polin(K.potenza('zero'), 0.05, 150)) > 1e20); t('insiemi scritti', K.insieme(K.potenza('cx')) === '[−1, 5[' && K.insieme(K.potenza('log')) === ']−1, 1]');
/* serie casuali: il testo riletto dà i coefficienti; estremi misurati */
via(); for (i = 0; i < 2500; i++) {
 e = K.genInsieme(); S = e.S; var c0 = S.x0, Rm = 1 / Math.exp(ln(Math.abs(S.c(150))) / 150), w = S.pari ? Math.sqrt(Rm) : Rm; if (Math.abs(w / S.R - 1) > 0.08) no('raggio ' + S.t + ' ' + w);
 var tq = S.t.replace('Σ_{n≥1} ', ''); [0.3, -0.7].forEach(function (d) { var xx = c0 + d, qq = K.leggiN(tq.replace(/x\^\{2n\}/, '((' + xx + ')^2)^n').replace(/\(x [−+] \d\)/, function (m) { return '(' + m.slice(1, -1).replace('x', '(' + xx + ')') + ')'; }).replace(/x\^n/, '(' + xx + ')^n').replace(/\(−1\)\^n/, '((-1)^n)')); if (qq.errore) return no(tq + ' ' + qq.errore); [3, 6].forEach(function (n) { if (!vic(qq.f(n), S.c(n) * Math.pow(d, S.pari ? 2 * n : n), 1e-9)) no('testo ' + tq); }); });
 var es = [-1, 1].map(function (s) { var T = function (n) { return S.c(n) * Math.pow(s * S.R, S.pari ? 2 * n : n); }, p = -(ln(Math.abs(T(100))) - ln(Math.abs(T(50)))) / Math.LN2, al = T(50) * T(51) < 0; return p > 1.05 || (al && p > 0.05); }), at2 = (es[0] ? '[' : ']') + C.testo(S.a) + ', ' + C.testo(S.b) + (es[1] ? ']' : '['); if (e.opz.length !== 4 || e.opz[e.ok] !== at2 || !vic(C.num(S.b) - c0, S.R) || !vic(c0 - C.num(S.a), S.R)) no(e.testo + ' ' + e.opz[e.ok] + ' ' + at2); if (/-\d/.test(e.sol)) no('segno meno ' + e.sol);
}
t('insiemi di convergenza', bene, info);
via(); K.SPECIALI.forEach(function (s) { var L = s[3], r = Math.exp(L(1e8 + 1) - L(1e8)); if (s[2] === 0 ? r < 1e3 : s[2] === INF ? r > 1e-3 : !vic(1 / r, s[2], 2e-3)) no(s[0] + ' ' + 1 / r); }); for (i = 0; i < 1500; i++) { e = K.genRaggio(); var att = e.spec ? e.spec[1] : C.testo(e.S.Rf); if (e.opz[e.ok] !== att || e.opz.length !== 4) no(e.testo + e.opz); } t('raggi', bene, info);
via(); var n4 = 0; for (i = 0; i < 2500; i++) { e = K.genSommaPot(); if (e.opz.length < 4) continue; n4++; var s = 0; for (n = e.n0; n < e.n0 + 400; n++) s += e.c(n); g = e.opz.filter(function (o) { return Math.abs(C.numero(o.replace(/\{/g, '(').replace(/\}/g, ')')) - s) < 1e-7; }); if (g.length !== 1 || g[0] !== e.opz[e.ok]) no(e.testo + ' ' + s + ' ' + e.opz); } t('somme di serie di potenze', bene && n4 > 1500, info || n4);
t('ogni strumento ha un\'unità del blocco', (function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi/materia.js'); require('../materie/analisi/b7/dati.js'); var U = {}; SITO.byMateria.analisi.blocchi[0].dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); }); return A.tools.every(function (x) { return x.units.every(function (u) { return U[u]; }); }); })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
