/* Caricatore dei gruppi (js/core/poi.js): chi aspetta un gruppo può chiederne subito un altro, e nessun file deve partire due volte.
 * Pagina finta, senza browser: node tests/poi_rientro_test.js */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var chiesti = [], coda = [], ko = 0;
function gruppo(n, file) { return { dataset: { gruppo: n }, content: { querySelectorAll: function () { return file.map(function (f) { return { getAttribute: function () { return f; } }; }); } } }; }
var documento = {
 querySelectorAll: function () { return [gruppo('a', ['a1', 'a2']), gruppo('b', ['b1', 'b2']), gruppo('c', ['c1'])]; },
 createElement: function () { return { remove: function () {} }; },
 body: { appendChild: function (s) { chiesti.push(s.src); coda.push(s); } }, head: { appendChild: function () {} }
};
var finestra = { document: documento, location: { protocol: 'file:' }, setTimeout: setTimeout }; finestra.window = finestra;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/core/poi.js'), 'utf8'), finestra);
function prova(ok, t) { console.log((ok ? 'PASS ' : 'FAIL ') + t); if (!ok) ko++; }
var finiti = [], P = finestra.POI;
P.apri('a', function () { finiti.push('a'); P.apri('b', function () { finiti.push('b'); P.apri('c', function () { finiti.push('c'); }); }); });
while (coda.length) coda.shift().onload();
prova(chiesti.join() === 'a1,a2,b1,b2,c1', 'ogni file parte una volta sola e in ordine: ' + chiesti.join());
prova(finiti.join() === 'a,b,c', 'chi aspettava viene avvisato una volta: ' + finiti.join());
prova(P.pronto('a') && P.pronto('b') && P.pronto('c'), 'tutti i gruppi risultano pronti');
process.exit(ko ? 1 : 0);
