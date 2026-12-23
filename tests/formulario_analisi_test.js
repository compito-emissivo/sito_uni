/* Test del formulario di Analisi: legami con unità e voci, markup, calcolatrici, limiti scritti nelle formule ricalcolati in virgola mobile. */
global.window = global;
var fs = require('fs'), path = require('path'), vm = require('vm'), R0 = path.join(__dirname, '..');
fs.readFileSync(path.join(R0, 'index.html'), 'utf8').replace(/src="([^"]+)"/g, function (m, s) { if (/^materie\/analisi|registro|js\/formulario|fisica\/core/.test(s)) vm.runInThisContext(fs.readFileSync(path.join(R0, s), 'utf8'), s); });
var ok = 0, ko = 0, D = FORMULARI.analisi, K = Formulario._core;
function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); }
var unita = {}, voci = {}; SITO.byMateria.analisi.blocchi.forEach(function (b) { b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = b.n; }); }); b.voci.forEach(function (v) { voci[v.id] = 1; }); });
D.formule.forEach(function (F) {
 t(F.id + ': unità, voci e testo', unita[F.u] === F.b && F.voci.every(function (v) { return voci[v]; }) && F.f && F.fonte && F.cond && !/[§$]|undefined/.test([F.f, F.cond, F.nota, F.der].join(' ')), F.voci.filter(function (v) { return !voci[v]; }).join());
 if (F.fn && F.es) t(F.id + ': esempio', JSON.stringify(F.fn(F.es.d)).indexOf(F.es.r) >= 0);
});
t('una cartella per ogni blocco pubblicato (simulatore escluso)', SITO.byMateria.analisi.blocchi.every(function (b) { return b.n === 11 || D.blocchi[b.n]; }));
/* blocco 4 */
var c = D.formule.filter(function (F) { return F.id === 'calcola-limite'; })[0].fn;
t('calcolatrice dei limiti', c({ s: 'x·sen(3/x)', p: 'inf' })[0][2] === '3' && c({ s: '1/x', p: '0' })[0][2] === 'non esiste (segni opposti dai due lati)' && c({ s: '(x²−1)/(x−1)', p: '1' })[0][2] === '2' && c({ s: 'cos x', p: '−∞' }).length === 4 && ['foo', '('].every(function (s) { try { c({ s: s, p: '0' }); return false; } catch (e) { return true; } }));
function v(a, b) { return Math.abs(a - b) < 1e-3; } var h = 1e-5, L = Math.log;
t('limiti notevoli del formulario', v(Math.sin(h) / h, 1) && v(Math.tan(h) / h, 1) && v(Math.asin(h) / h, 1) && v(Math.atan(h) / h, 1) && v(2 * Math.pow(Math.sin(1e-3), 2) / 4e-6, 0.5) && v(L(1 + h) / h, 1) && v(Math.expm1(h) / h, 1) && v((Math.pow(7, h) - 1) / h, L(7)) && v(Math.pow(1 + 3 * h, 2 / h) / Math.exp(6), 1) && v(Math.pow(1e-9, 0.7) * L(1e-9), 0) && v(L(1e300) / Math.pow(1e300, 0.1), 0) && v(Math.sqrt(1e10 + 7e5) - 1e5, 3.5) && v(L(1 + Math.pow(3, 600)) / 600, L(3)));
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
