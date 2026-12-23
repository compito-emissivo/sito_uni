/* Test dei laboratori del Blocco 3 di Analisi: n₀ cercato termine per termine, limiti con i logaritmi sommati (niente Stirling), sorpassi con interi esatti. */
global.FisNum = require('../materie/fisica/core/num.js'); global.FisUI = require('../materie/fisica/core/ui.js'); global.AnCalc = require('../materie/analisi/core/calc.js'); global.AnGraf = require('../materie/analisi/core/grafico.js');
var A = require('../materie/analisi/b3/atlante.js'), K = A._core, ok = 0, ko = 0, i, e, b, bene = true, info = '', abs = Math.abs, max = Math.max, min = Math.min, ln = Math.log, exp = Math.exp, INF = Infinity;
function t(n, c, x) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && x !== '' ? '  [' + x + ']' : '')); }
function no(s) { if (bene) { bene = false; info = s; } }
function chiudi(n) { t(n, bene, info); bene = true; info = ''; }
/* logaritmo del termine letto dal suo nome, senza usare ln e v del laboratorio */
var AP = '⁰¹²³⁴⁵⁶⁷⁸⁹', LF = [0]; function lf(n) { for (var i = LF.length; i <= n; i++) LF.push(LF[i - 1] + ln(i)); return LF[n]; }
function ap(s) { return s === '' ? 1 : +s.split('').map(function (c) { return AP.indexOf(c); }).join(''); }
function L(s, n) { var m; if (s === '√n') return ln(n) / 2; if (s === 'n!') return lf(n); if (s === '(2n)!') return lf(2 * n); if (s === 'n^n') return n * ln(n); if (s === '2^{n²}') return n * n * ln(2); if ((m = /^\(?([\d,]+)\)?\^n$/.exec(s))) return n * ln(+m[1].replace(',', '.')); if ((m = /^n([⁰¹²³⁴⁵⁶⁷⁸⁹]*)$/.exec(s))) return ap(m[1]) * ln(n); throw new Error(s); }
function num(s) { if (s === '+∞') return INF; if (s === '−∞') return -INF; var c = s.replace('−', '-').replace(/(\d)e/, '$1*E').replace(/\be\b/, 'E'); return Function('E', 'return ' + c)(Math.E); }

/* ---------- striscia ---------- */
K.SUC.forEach(function (S) {
 var f = S.f, n, su = 0, giu = 0, cr = 0, de = 0, m = 0; for (n = 200; n < 2000; n++) { if (S.L !== null && isFinite(S.L)) f(n) > S.L ? su++ : giu++; f(n + 1) > f(n) ? cr++ : de++; m = max(m, abs(f(n))); }
 var c = S.come === '+' ? !giu : S.come === '−' ? !su : S.come === 'x' ? su && giu : true, mo = S.mono > 0 ? !de : S.mono < 0 ? !cr : cr && de; if (!c || !mo || S.lim !== m < 100) no(S.s);
 if (S.L === null) { if (abs(f(30000) - f(30001)) < 0.5) no(S.s + ' ha limite?'); } else if (S.L === INF ? min(f(1e5), f(100001)) < 1e4 : max(abs(f(1e6) - S.L), abs(f(1000001) - S.L)) > 2e-3) no(S.s + ' limite');
 if (S.L !== null) [0.5, 0.2, 0.03].forEach(function (ep) { var g = S.L === INF ? 40 * ep : ep, z = K.nZero(f, S.L, g), d = function (n) { return S.L === INF ? f(n) >= g : abs(f(n) - S.L) <= g * (1 + 1e-9); }; for (var n = z; n < z + 5000; n++) if (!d(n)) return no(S.s + ' n₀ ' + z); if (z > 1 && d(z - 1)) no(S.s + ' n₀ non minimo'); });
});
chiudi('successioni del laboratorio: limite, verso, monotonia, limitatezza, n₀');
for (i = 0; i < 400; i++) { e = K.genN0(); if (e.opz.length < 4) continue; var d = function (n) { return abs(e.f(n) - e.L) <= e.eps * (1 + 1e-9); }, z = +e.opz[e.ok], n, buono = z === 1 || !d(z - 1); for (n = z; n < z + 3000; n++) if (!d(n)) buono = false; if (!buono) no(e.testo + ' ' + z); }
chiudi('domande su n₀');
for (i = 0; i < 300; i++) { e = K.genCome(); var su = 0, giu = 0, D = 0, n; for (n = 1e5; n < 1e5 + 40; n++) { var y = e.f(n), l = e.L === null ? NaN : e.L; y > l ? su++ : y < l ? giu++ : 0; D = max(D, abs(y - l)); } var r = e.opz[e.ok]; if (e.opz.length !== 4) no('opzioni'); if (r === 'non ha limite') { var v = [0, 1, 2, 3].map(function (k) { return e.f(1e5 + k); }); if (max.apply(null, v) - min.apply(null, v) < 0.5) no(e.s); } else if (D > 0.02 || (/⁺$/.test(r) && !/né/.test(r) ? giu : /né/.test(r) ? !(su && giu) : su)) no(e.s + ' ' + r); }
chiudi('da sopra, da sotto, da tutte e due le parti');
for (i = 0; i < 300; i++) { e = K.genClasse(); var u = [], w = [], n; for (n = 1000; n < 1060; n++) u.push(e.f(n)); for (n = 1e6; n < 1e6 + 60; n++) w.push(e.f(n)); var mx = function (a) { return max.apply(null, a); }, mn = function (a) { return min.apply(null, a); }, cl = mx(w.map(abs)) > 5 * mx(u.map(abs)) && mx(w.map(abs)) > 100 ? (mn(w) > 5 * mx([1, mn(u)]) ? 1 : 3) : mx(w) - mn(w) < 0.02 ? 0 : 2; if (cl !== e.cl || e.opz[e.ok] !== K.CLASSI[cl]) no(e.s + ' ' + cl); }
chiudi('limitata? ha limite?');

/* ---------- gara ---------- */
K.GARA.forEach(function (a) { [3, 17, 200].forEach(function (n) { if (abs(a.ln(n) - L(a.s, n)) > 1e-7 * max(1, abs(L(a.s, n)))) no(a.s); }); K.GARA.forEach(function (c) { if (a === c) return; var g = function (n) { return L(a.s, n) - L(c.s, n); }, s = K.contro(a.v, c.v); if (!(s * g(20000) > 3 && s * g(20000) > s * g(5000))) no(a.s + ' contro ' + c.s); }); });
chiudi('chi vince, per tutte le coppie');
/* sorpassi con interi esatti (BigInt) dove si può */
function big(s, n) { var m, N = BigInt(n); if (s === 'n!') { for (var r = 1n, i = 2n; i <= N; i++) r *= i; return r; } if (s === '2^{n²}') return 2n ** (N * N); if ((m = /^(\d+)\^n$/.exec(s))) return BigInt(m[1]) ** N; if ((m = /^n([⁰¹²³⁴⁵⁶⁷⁸⁹]*)$/.exec(s))) return N ** BigInt(ap(m[1])); return null; }
for (i = 0; i < 400; i++) { e = K.genSor(); z = +e.opz[e.ok]; if (e.opz.length < 4) continue; var piu = function (n) { var p = big(e.A.s, n), q = big(e.B.s, n); return p !== null && q !== null ? p > q : L(e.A.s, n) > L(e.B.s, n) + 1e-9; }; if (z > 1 && piu(z - 1)) no(e.testo + ' ' + z); for (n = z; n < z + 60; n++) if (!piu(n)) no(e.testo + ' ' + z + ' a ' + n); if (e.opz.filter(function (o) { return +o === z; }).length !== 1) no('doppia'); }
chiudi('sorpasso definitivo');
for (i = 0; i < 600; i++) { e = K.genChi(); var N1 = 8000, x = L(e.A.s, N1) - L(e.B.s, N1), v = e.forma === 0 ? (x > 0 ? INF : 0) : e.forma === 1 ? (x > 0 ? INF : -INF) : x > 0 ? INF : e.c, B = e.opz.filter(function (o) { return num(o) === v; }); if (B.length !== 1 || B[0] !== e.opz[e.ok] || e.opz.length !== 4) no(e.testo + ' ' + e.opz.join('|')); }
chiudi('limiti tra due infiniti');
for (i = 0; i < 300; i++) { e = K.genOrd(); B = e.opz.filter(function (o) { var z = o.split(', ').map(function (s) { return L(s, 8000); }); return z.every(function (y, j) { return !j || y > z[j - 1]; }); }); if (B.length !== 1 || B[0] !== e.opz[e.ok]) no(e.opz.join('|')); }
chiudi('ordine dal più lento al più veloce');

/* ---------- palestra ---------- */
/* legge il testo "(…)/(…)" e valuta il quoziente con i logaritmi */
function polo(s) { return s.replace(/ − /g, ' + −').split(' + ').map(function (p) { var g = 1; if (p[0] === '−') { g = -1; p = p.slice(1); } var m = /^(\d+)·(.*)$/.exec(p) || (/^\d+\^/.test(p) ? null : /^(\d+)(.*)$/.exec(p)); return m ? [g * +m[1], m[2]] : [g, p]; }); }
function quoz(s, n) { var m = /^Calcola lim \((.*)\)\/\((.*)\)\.$/.exec(s), a = polo(m[1]), c = polo(m[2]), M = function (P) { return max.apply(null, P.map(function (z) { return L(z[1], n); })); }, S = function (P, k) { return P.reduce(function (r, z) { return r + z[0] * exp(L(z[1], n) - k); }, 0); }, p = M(a), q = M(c), l = p - q; return [S(a, p) / S(c, q), l]; }
for (i = 0; i < 800; i++) { e = K.genRacc(); var q1 = quoz(e.testo, 5000), q2 = quoz(e.testo, /!/.test(e.testo) ? 200000 : 1e10), r = e.opz[e.ok], w = num(r); v = abs(q2[1]) < 1e-9 ? q2[0] : q2[1] < 0 ? 0 : q2[0] > 0 ? INF : -INF; if (abs(q2[1]) > 1e-9 && abs(q2[1]) <= abs(q1[1])) no('crescita ' + e.testo); B = e.opz.filter(function (o) { var y = num(o); return isFinite(v) && isFinite(y) ? abs(y - v) < 2e-3 : y === v; }); if (e.opz.length !== 4 || B.length !== 1 || B[0] !== r) no(e.testo + ' ' + e.opz.join('|') + ' ' + v); }
chiudi('raccogliere chi comanda');
for (i = 0; i < 600; i++) { e = K.genRapp(); n = 40000; var rr = exp(e.ln(n + 1) - e.ln(n)); r = e.opz[e.ok]; v = e.chiede ? (rr > 1000 ? INF : rr) : e.ln(n) < -8 ? 0 : e.ln(n) > 8 ? INF : NaN; B = e.opz.filter(function (o) { var y = num(o); return isFinite(v) && isFinite(y) ? abs(y - v) < 1e-3 : y === v; }); if (e.opz.length !== 4 || B.length !== 1 || B[0] !== r) no(e.testo + ' ' + e.opz.join('|') + ' ' + v); }
chiudi('criterio del rapporto');
t('scrittura dei rapporti: valori per n = 5', (function () { var F = function (n) { return exp(lf(n)); }, S = { '(2n)!': F(10), '(3n)!': F(15), '(n!)²': F(5) * F(5), 'n^n': 3125, 'n!': F(5) }; for (var i = 0; i < 300; i++) { var e = K.genRapp(), s = e.s.replace('(n!)²', S['(n!)²']).replace('(2n)!', S['(2n)!']).replace('(2n)!', S['(2n)!']).replace('(3n)!', S['(3n)!']).replace('n^n', 3125).replace(/n!/g, 120).replace(/^n([²³⁴⁵⁶]?)·/, function (_, c) { return Math.pow(5, ap(c)) + '·'; }).replace(/·/g, '*').replace(/\^n/g, '**5'); var v = Function('return ' + s)(); if (abs(ln(v) - e.ln(5)) > 1e-9) { info = e.s + ' ' + s; return false; } } return true; })(), info); info = '';
for (i = 0; i < 600; i++) { e = K.genRad(); n = 100000; r = e.opz[e.ok]; v = exp(e.ln(n)); if (v > 1000) v = INF; B = e.opz.filter(function (o) { if (o === 'non esiste') return false; var y = num(o); return isFinite(v) && isFinite(y) ? abs(y - v) < 6e-3 : y === v; }); if (e.opz.length !== 4 || B.length !== 1 || B[0] !== r) no(e.testo + ' ' + e.opz.join('|') + ' ' + v); }
chiudi('radici n-esime');
t('successione scritta dallo studente', abs(K.leggi('(2n² + n)/(n² − 5)').f(10) - 210 / 95) < 1e-12 && abs(K.leggi('(1 + 1/n)^n').f(1000) - Math.pow(1.001, 1000)) < 1e-9 && abs(K.leggi('(−1)^n·sen(n)/n').f(3) + Math.sin(3) / 3) < 1e-12 && !!K.leggi('n!').errore && !!K.leggi('x + 1').errore && !!K.leggi('√(1 − n)').errore && !!K.leggi('(n').errore);
t('ogni strumento ha un\'unità del blocco', (function () { global.SITO = undefined; require('../js/core/registro.js'); require('../materie/analisi/materia.js'); require('../materie/analisi/b3/dati.js'); var U = {}; SITO.byMateria.analisi.blocchi[0].dispense.forEach(function (d) { d.unita.forEach(function (u) { U[u.id] = 1; }); }); return K.TOOLS.every(function (T) { return T.units.every(function (u) { return U[u]; }); }) && !SITO.controlla().length; })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
