/* Formule del Blocco 9 di Analisi: relazioni ricontrollate con numeri e calcolatrice dell'asintoto obliquo. */
global.window = global;
var fs = require('fs'), path = require('path'), vm = require('vm'), R0 = path.join(__dirname, '..');
fs.readFileSync(path.join(R0, 'index.html'), 'utf8').replace(/src="([^"]+)"/g, function (m, s) { if (/^materie\/analisi|registro|js\/formulario|fisica\/core/.test(s)) vm.runInThisContext(fs.readFileSync(path.join(R0, s), 'utf8'), s); });
var ok = 0, ko = 0, D = FORMULARI.analisi.formule.filter(function (F) { return F.b === 9; });
function t(n, c, i) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? '  [' + i + ']' : '')); }
t('formule presenti', D.length >= 15, D.length);
var b9 = SITO.byMateria.analisi.blocchi.filter(function (b) { return b.id === 'b9'; })[0], usate = {}; D.forEach(function (F) { F.voci.forEach(function (v) { usate[v] = 1; }); });
t('ogni unità ha almeno una formula o è solo un esempio', b9.dispense.every(function (d) { return d.unita.some(function (u) { return D.some(function (F) { return F.u === u.id; }); }); }));
var fn = D.filter(function (F) { return F.fn; })[0].fn;
[[2, 3, 0, -1], [1, 0, 1, 2], [-3, 4, 5, 0.5]].forEach(function (p) { var r = fn({ a: p[0], b: p[1], c: p[2], d: p[3] }), x = 1e6, f = (p[0] * x * x + p[1] * x + p[2]) / (x + p[3]); t('asintoto di ' + p, Math.abs(f - r[0][2] * x - r[1][2]) < 1e-3, r[0][2] + ' ' + r[1][2]); });
t('casi senza asintoto', [{ a: 0, b: 1, c: 1, d: 1 }, { a: 1, b: 3, c: 2, d: 1 }].every(function (d) { try { fn(d); return false; } catch (e) { return true; } }));
var h = 1e-6; t('derivata di ∛x', [-8, -0.3, 2].every(function (x) { return Math.abs((Math.cbrt(x + h) - Math.cbrt(x - h)) / (2 * h) - 1 / (3 * Math.pow(Math.cbrt(x), 2))) < 1e-6; }));
t('resti', [0.3, 1, -2, 3].every(function (x) { var s = 0, p = 1; for (var n = 0; n < 12; n++) { s += p; p = p * x / (n + 1); if (Math.abs(Math.exp(x) - s) > Math.exp(Math.abs(x)) * Math.abs(p) + 1e-12) return false; } return true; }) && [0.2, 1].every(function (x) { var s = 0; for (var n = 1; n < 30; n++) { s += (n % 2 ? 1 : -1) * Math.pow(x, n) / n; if (Math.abs(Math.log(1 + x) - s) > Math.pow(x, n + 1) / (n + 1) + 1e-12) return false; } return true; }));
t('disuguaglianze di Lipschitz', (function () { for (var i = 0; i < 2000; i++) { var x = (i * 0.618) % 9 - 4, y = (i * 0.414) % 7 - 3, d = Math.abs(x - y) + 1e-12; if (Math.abs(Math.sin(x) - Math.sin(y)) > d || Math.abs(Math.atan(x) - Math.atan(y)) > d) return false; } return true; })());
console.log(ok + ' ok, ' + ko + ' falliti'); if (ko) process.exitCode = 1;
