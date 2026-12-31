/* Le domande dei laboratori di Analisi II si generano sempre: con un'estrazione sfortunata (due lati nulli, coefficienti uguali) una generava all'infinito e bloccava la pagina.
   Ogni blocco gira in un processo a parte con un limite di tempo: molte estrazioni per ogni tipo di domanda. */
'use strict';
var fs = require('fs'), path = require('path'), cp = require('child_process'), R = path.join(__dirname, '..');
if (process.argv[2]) {
 var K = require('./conti_analisi_ii.js'), log = console.log, n = process.argv[2]; console.log = function () {}; try { K.corri(+n, {}, 1); } catch (e) { /* serve solo a caricare i moduli */ } console.log = log;
 var A = require('../materie/analisi_ii/b' + n + '/atlante.js'), B = globalThis.AnBanco, c = 0;
 A._core.LAB.forEach(function (l) { (l.domande || l.tipi).forEach(function (d) { fs.writeSync(1, '\n' + l.id + '/' + d[0]); for (var i = 0; i < 1500; i++) { B.domanda(l, d[0]); c++; } }); });
 fs.writeSync(1, '\nfatto ' + c); process.exit(0);
}
var ko = 0, ok = 0;
fs.readdirSync(path.join(R, 'materie/analisi_ii')).filter(function (d) { return /^b\d+$/.test(d) && fs.existsSync(path.join(R, 'materie/analisi_ii', d, 'atlante.js')); }).forEach(function (d) {
 var r = cp.spawnSync(process.execPath, [__filename, d.slice(1)], { encoding: 'utf8', timeout: 90000 }), u = (r.stdout || '').trim().split('\n').pop(), bene = r.status === 0 && /^fatto [1-9]/.test(u);
 bene ? ok++ : ko++; console.log((bene ? 'PASS ' : 'FAIL ') + d + '  [' + (bene ? u : 'fermo a ' + u + ' ' + (r.stderr || '').slice(0, 200)) + ']');
});
console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exit(ko ? 1 : 0);
