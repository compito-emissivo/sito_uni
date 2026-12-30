/* Test del formulario di Analisi, 2° semestre: legami con unità e voci, markup, calcolatrici, e quasi tutte le formule ricalcolate in virgola mobile. */
global.window = global;
var fs = require('fs'), path = require('path'), vm = require('vm'), R0 = path.join(__dirname, '..');
fs.readFileSync(path.join(R0, 'index.html'), 'utf8').replace(/src="([^"]+)"/g, function (m, s) { if (/^materie\/analisi|registro|js\/formulario|fisica\/core/.test(s) && !/atlante|teoria|simulatore/.test(s)) vm.runInThisContext(fs.readFileSync(path.join(R0, s), 'utf8'), s); });
var ok = 0, ko = 0, D = FORMULARI.analisi2, C = require('./conti_analisi2.js'), Q = C.quad, INF = Infinity;
function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); }
function v(a, b, e) { return Math.abs(a - b) < (e || 1e-5) * Math.max(1, Math.abs(b)); }
var unita = {}, voci = {}, usate = {}; SITO.byMateria.analisi2.blocchi.forEach(function (b) { b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = b.n; }); }); b.voci.forEach(function (w) { voci[w.id] = w; }); });
D.formule.forEach(function (F) {
 usate[F.u] = 1;
 t(F.id + ': unità, voci e testo', unita[F.u] === F.b && F.voci.length && F.voci.every(function (w) { return voci[w]; }) && F.f && /^lez\. \d/.test(F.fonte) && F.cond && !/[§$]|undefined/.test([F.f, F.cond, F.nota, F.der].join(' ')), F.voci.filter(function (w) { return !voci[w]; }).join());
 if (F.fn) t(F.id + ': esempio', JSON.stringify(F.fn(F.es.d)).indexOf(F.es.r) >= 0, JSON.stringify(F.fn(F.es.d)));
});
t('ogni blocco pubblicato ha formule', SITO.byMateria.analisi2.blocchi.every(function (b) { return b.sim || b.n === 20 || D.blocchi[b.n]; }));
t('ogni unità ha almeno una formula (simulatore escluso)', Object.keys(unita).every(function (u) { return usate[u] || /^sim-/.test(u); }), Object.keys(unita).filter(function (u) { return !usate[u] && !/^sim-/.test(u); }).join());
function fn(id) { return D.formule.filter(function (F) { return F.id === id; })[0].fn; }
function err(id, d) { try { fn(id)(d); return false; } catch (e) { return !/undefined|not a function/.test(e.message); } }
/* le calcolatrici sui risultati delle voci del sito */
t('integrale: P5 e P7 del blocco 12', v(fn('in-calcola')({ s: 'x² − 3x', a: '−1', b: '4' })[0][2], -5 / 6) && v(fn('in-calcola')({ s: '|x² − 1|', a: '0', b: '3' })[0][2], 22 / 3, 1e-4) && err('in-calcola', { s: 'log x', a: '−1', b: '1' }) && err('in-calcola', { s: '(', a: '0', b: '1' }));
t('fratti: Q2 del blocco 13, radice doppia rifiutata', fn('fr-veloce')({ p: '1', q: '7', a: '1', b: '−3' })[0][2] === 2 && fn('fr-veloce')({ p: '1', q: '7', a: '1', b: '−3' })[1][2] === -1 && err('fr-veloce', { p: '1', q: '0', a: '2', b: '2' }));
t('resto: P22 del blocco 14, α ≤ 1 rifiutato', fn('im-resto')({ p: '4', k: '7', e: '1/1000' })[1][2] === '7' && fn('im-resto')({ p: '2', k: '3', e: '1/100' })[1][2] === '101' && err('im-resto', { p: '1', k: '3', e: '1/10' }));
[[2, -3, 2, -2], [-4, 4, 1, 5], [2, 5, 1, 0], [0, 4, 3, -2], [1, 0, 2, 1]].forEach(function (z) { // la soluzione scritta contro Runge-Kutta
 var r = {}, T = 0.8; fn('eq-cauchy2')({ b: String(z[0]), c: String(z[1]), u: String(z[2]), w: String(z[3]) }).forEach(function (o) { r[o[0] || 'forma'] = o[2]; });
 var y = r['λ'] !== undefined ? (r.A + r.B * T) * Math.exp(r['λ'] * T) : r['λ₁'] !== undefined ? r.A * Math.exp(r['λ₁'] * T) + r.B * Math.exp(r['λ₂'] * T) : Math.exp(r['α'] * T) * (r.A * Math.cos(r['β'] * T) + r.B * Math.sin(r['β'] * T));
 t('ordine 2 omogenea ' + z, v(y, C.rk(function (s, u) { return [u[1], -z[0] * u[1] - z[1] * u[0]]; }, [z[2], z[3]], 0, T, 400)[0], 1e-7), r.forma); });
t('ricorrenze: P6, P7, P8 del blocco 16', fn('ri-lineare')({ a: '2', b: '−5', x: '6', n: '4' })[0][2] === 21 && fn('ri-lineare')({ a: '1', b: '3', x: '2', n: '5' })[0][2] === 17 && fn('ri-ordine2')({ a: '2', b: '3', x: '1', y: '0', n: '4' })[0][2] === 21 && fn('ri-ordine2')({ a: '2', b: '−1', x: '3', y: '7', n: '10' })[0][2] === 43 && fn('ri-ordine2')({ a: '1', b: '1', x: '9', y: '2', n: '0' })[0][2] === 9);
(function () { var r = fn('ri-ordine2')({ a: '2', b: '−5', x: '1', y: '1', n: '6' }), p = r[1][2], q = r[2][2]; t('radici complesse: modulo e argomento', v(2 * p * Math.cos(q), 2) && v(p * p, 5) && v(Math.pow(p, 6) * Math.cos(6 * q), r[0][2])); })(); // x0 = 1, x1 = ρ cos θ = 1
t('derivata con estremi: P7 e P8 del blocco 17', v(fn('fi-deriva')({ g: 'e^(t²)', a: '2x', b: '3x', x: '0' })[0][2], 1) && v(fn('fi-deriva')({ g: 'arctg t', a: 'x²', b: 'x⁴', x: '1' })[0][2], Math.PI / 2));
t('tempo di vita: P9, P13, Q8 del blocco 18', v(fn('qu-vita')({ g: 'u²/2', u: '10' })[0][2], 0.2) && v(fn('qu-vita')({ g: 'e^u', u: '0' })[0][2], 1) && /globale/.test(fn('qu-vita')({ g: 'u·log u', u: 'e' })[0][2]) && /globale/.test(fn('qu-vita')({ g: 'u + 1', u: '0' })[0][2]) && /blow-up/.test(fn('qu-vita')({ g: 'u·(log u)²', u: 'e' })[0][2]) && err('qu-vita', { g: 'u² − 4', u: '1' }));
t('Gamma', v(fn('co-gamma')({ a: '5' })[0][2], 24) && v(fn('co-gamma')({ a: '1/2' })[0][2], Math.sqrt(Math.PI)) && err('co-gamma', { a: '−1' }));
/* le formule scritte, ricalcolate */
var S = Math.sin, K = Math.cos, L = Math.log, E = Math.exp, A = Math.atan, R = Math.sqrt;
function prim(F, f, x) { return v(C.d1(F, x), f(x), 1e-7); }
t('primitive del blocco 12', prim(function (x) { return (x - S(x) * K(x)) / 2; }, function (x) { return S(x) * S(x); }, 0.7) && prim(function (x) { return (x + S(x) * K(x)) / 2; }, function (x) { return K(x) * K(x); }, 0.7) && prim(function (x) { return x * L(x) - x; }, L, 1.7) && prim(function (x) { return x * A(x) - L(1 + x * x) / 2; }, A, 1.1) && prim(function (x) { return Math.pow(3, x) / L(3); }, function (x) { return Math.pow(3, x); }, 0.6));
t('primitive del blocco 13', prim(function (x) { return A((x + 1) / 3) / 3; }, function (x) { return 1 / ((x + 1) * (x + 1) + 9); }, 0.4) && prim(function (x) { return (A(x) + x / (1 + x * x)) / 2; }, function (x) { return Math.pow(1 + x * x, -2); }, 0.8) && prim(function (x) { return L(x + R(x * x + 1)); }, function (x) { return 1 / R(x * x + 1); }, 0.8) && prim(function (x) { return -1 / (2 * Math.pow(x - 1, 2)); }, function (x) { return Math.pow(x - 1, -3); }, 2.2));
(function () { var x = 0.9, T = Math.tan(x / 2), y = R(x * x + 1) - x; t('tangente di metà angolo, 1 + x⁴, radice eliminata', v(S(x), 2 * T / (1 + T * T)) && v(K(x), (1 - T * T) / (1 + T * T)) && v(C.d1(function (z) { return Math.tan(z / 2); }, x), (1 + T * T) / 2) && v(Math.pow(x, 4) + 1, (x * x + R(2) * x + 1) * (x * x - R(2) * x + 1)) && v(x, (1 - y * y) / (2 * y))); })();
(function () { for (var n = 1, a = 0, b = 0; n <= 1e6; n++) { a += 1 / R(n); b += 1 / n; } t('come crescono le somme', v(a / (2 * R(1e6)), 1, 2e-3) && v(b / L(1e6), 1, 0.05)); for (n = 4, a = 0; n < 2e5; n++) a += 1 / Math.pow(n, 3); var I = 1 / 32; t('serie e integrale', I <= a && a <= 1 / 64 + I); })();
t('risonanza e coefficiente con esponenziale', v(C.d2(function (s) { return s * S(3 * s) / 6; }, 0.5) + 9 * 0.5 * S(1.5) / 6, K(1.5), 1e-6) && v(C.d2(function (s) { return K(2 * s) / 5; }, 0.5) + 9 * K(1) / 5, K(1), 1e-6) && v(C.d2(function (s) { return s * E(s) / 2; }, 0.5) - 0.5 * E(0.5) / 2, E(0.5), 1e-6));
(function () { var a = 0.7, b = -0.4, al = 3, u0 = 0.8, T = 0.6, u = C.rk(function (s, y) { return [a * y[0] + b * Math.pow(y[0], al)]; }, [u0], 0, T, 400)[0], y = C.rk(function (s, z) { return [(1 - al) * (a * z[0] + b)]; }, [Math.pow(u0, 1 - al)], 0, T, 400)[0]; t('Bernoulli', v(Math.pow(u, 1 - al), y, 1e-8)); })();
(function () { var x = 0.4, s1 = 0, s2 = 0, s3 = 0; for (var n = 1; n < 200; n++) { s1 += n * Math.pow(x, n - 1); s2 += n * n * Math.pow(x, n); s3 += Math.pow(x, n) / n; } t('somme del blocco 19', v(s1, 1 / Math.pow(1 - x, 2)) && v(s2, x * (1 + x) / Math.pow(1 - x, 3)) && v(s3, -L(1 - x))); })();
t('Gauss e Stirling', v(Q(function (x) { return E(-x * x); }, -9, 9), R(Math.PI)) && (function () { var r = R(20 * Math.PI) * Math.pow(10 / Math.E, 10) / 3628800; return r > 0.99 && r < 1; })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
