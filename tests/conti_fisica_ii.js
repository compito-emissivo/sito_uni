/* Attrezzi dei test di Fisica II (non è un test): gli stessi controlli di conti_analisi_ii.js applicati alla materia fisica_ii, più i numeri con unità.
 *  si('pezzo del testo', x, tolleranza relativa): il numero scritto nella risposta giusta è x e nessuna delle altre lo è */
'use strict';
var fs = require('fs'), path = require('path'), Mod = require('module'), f = path.join(__dirname, 'conti_analisi_ii.js'), m = new Mod(f, module);
m.filename = f; m.paths = module.paths;
m._compile(fs.readFileSync(f, 'utf8').replace(/analisi_ii(?!\/core)/g, 'fisica_ii').replace(/analisi\|analisi2\|fisica\)/, 'analisi|analisi2|analisi_ii|fisica)'), f);
var K = m.exports, dati0 = K.dati, SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
K.cost = { k: 8.988e9, e0: 8.854e-12, u0: 4e-7 * Math.PI, e: 1.602e-19, me: 9.109e-31, mp: 1.673e-27, g: 9.81 };
/* '1,8·10¹⁴ m/s²' → 1.8e14 */
K.leggi = function (s) { var r = s.replace(/−/g, '-').match(/^(-?\d+(?:,\d+)?)(?:\s?·\s?10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/); return r ? parseFloat(r[1].replace(',', '.')) * (r[2] ? Math.pow(10, +r[2].replace('⁻', '-').replace(/[⁰¹²³⁴-⁹]/g, function (c) { return SUP.indexOf(c); })) : 1) : NaN; };
K.dati = function (n) { var X = dati0(n); X.si = function (p, x, tol) { var b = X.b, i = Object.keys(b.quesiti).filter(function (z) { return b.quesiti[z].t.indexOf(p) >= 0; })[0], q = b.quesiti[i]; if (!q) return K.t('manca «' + p + '»', false); var v = q.o.map(function (o) { return K.leggi(o.slice(3)); }), ok = v.every(function (z, k) { var d = Math.abs(z - x) / Math.abs(x); return k === q.a ? d < (tol || 0.02) : !(d < 0.04); }); X.dice(p, q.o[q.a].slice(3), ok); if (!ok) console.log('   ricalcolato ' + x + ' contro ' + v.join(' ; ')); }; return X; };
module.exports = K;
