/* Contenuti caricati quando servono (js/core/poi.js, index.html): l'indice generato è aggiornato e ogni gruppo si regge da solo. */
'use strict';
var fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), I = require('../strumenti/indice.js');
var ok = 0, ko = 0, t = function (n, c, x) { if (c) ok++; else { ko++; console.log('FAIL ' + n + (x ? '  [' + x + ']' : '')); } };
var E = I.elenco(), L = E.L, serve = E.serve, serio = function (f) { return !I.SALTA.test(f); };
var subito = L.filter(function (x) { return !x.g; }).map(function (x) { return x.f; });

/* index.html */
L.forEach(function (x, i) { t(x.f + ' una volta sola', L.map(function (y) { return y.f; }).indexOf(x.f) === i); t(x.f + ' esiste', fs.existsSync(path.join(R, x.f))); });
Object.keys(serve).forEach(function (g) { serve[g].forEach(function (s) { t(g + ': data-serve ' + s + ' esiste', !!serve[s]); }); });
L.forEach(function (x) {
 var m = /^materie\/([^/]+)\/(b\d+)\/(.+)$/.exec(x.f); if (!m) return;
 if (/^(dati|formule)\.js$/.test(m[3])) t(x.f + ' si carica subito', !x.g, x.g); else t(x.f + ' sta nel gruppo del suo blocco', x.g === m[1] + '/' + m[2], x.g || 'fuori dai template');
});
t('all\'apertura meno di 130 file', subito.length < 130, subito.length);

/* indice generato */
var P = I.sito(), X = I.indice(P);
t('js/indice.js aggiornato (rilanciare: node strumenti/indice.js)', fs.readFileSync(path.join(R, 'js/indice.js'), 'utf8') === X.indice);
t('js/parole.js aggiornato (rilanciare: node strumenti/indice.js)', fs.readFileSync(path.join(R, 'js/parole.js'), 'utf8') === X.parole);

/* ogni gruppo, con soli i gruppi scritti in data-serve, dà gli stessi contenuti del sito intero */
function catena(g, A) { if (A.indexOf(g) < 0) { serve[g].forEach(function (s) { catena(s, A); }); A.push(g); } return A; }
function contenuti(c, g) {
 var p = g.split('/'), b = c.SITO.byMateria[p[0]].blocchi.filter(function (x) { return x.id === p[1]; })[0], o = function (x) { return Object.keys(x || {}).sort().map(function (k) { return [k, x[k]]; }); };
 return { risposte: JSON.stringify(o(b.risposte)), teoria: JSON.stringify(o(b.teoria)), laboratori: JSON.stringify([].concat(b.atlante || []).map(function (n) { return c[n] && c[n].tools; })), domande: JSON.stringify([b.voci, b.testi, b.quesiti]) };
}
var primi = subito.filter(serio).concat('js/indice.js'), base = I.carica(primi);
t('senza i gruppi i dati sono coerenti', !base.SITO.controlla().length, base.SITO.controlla()[0]);
P.SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) {
 var g = m.id + '/' + b.id; if (!serve[g]) return;
 if (b.atlante) t(g + ': i laboratori hanno la base comune (pulsante "Schermo intero")', catena(g, []).indexOf('comune') >= 0);
 var F = primi.slice(); catena(g, []).forEach(function (a) { L.forEach(function (x) { if (x.g === a) F.push(x.f); }); });
 try { var c = contenuti(I.carica(F), g), v = contenuti(P, g); Object.keys(v).forEach(function (k) { t(g + ' da solo: ' + k, c[k] === v[k]); }); } catch (e) { t(g + ' si carica da solo', false, e.message); }
}); });

/* nomi globali: un file che ne usa uno di un altro gruppo deve averlo in data-serve */
var vm = require('vm'), chi = {}, C = I.carica([]), nomi = function () { return vm.runInContext('Object.getOwnPropertyNames(globalThis)', C); }, gia = {};
nomi().forEach(function (n) { gia[n] = 1; });
L.filter(function (x) { return serio(x.f); }).forEach(function (x) { vm.runInContext(fs.readFileSync(path.join(R, x.f), 'utf8'), C, x.f); nomi().forEach(function (n) { if (!gia[n]) { gia[n] = 1; if (x.g && n.length > 2) chi[n] = x.g; } }); });
var RE = {}; Object.keys(chi).forEach(function (n) { RE[n] = new RegExp('(^|[^\\w$.\'"])((window|g|globalThis)\\.)?' + n + '(?![\\w$:])'); });
L.filter(function (x) { return x.g && x.g !== 'ricerca'; }).forEach(function (x) {
 var s = fs.readFileSync(path.join(R, x.f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, ''), A = catena(x.g, []);
 Object.keys(chi).forEach(function (n) { if (A.indexOf(chi[n]) < 0 && s.indexOf(n) >= 0) t(x.f + ' usa ' + n + ': manca "' + chi[n] + '" in data-serve di ' + x.g, !RE[n].test(s)); });
});
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exitCode = 1;
