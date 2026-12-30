/* Indice dei contenuti che il sito carica solo quando servono (js/core/poi.js): node strumenti/indice.js
 * Scrive js/indice.js (laboratori, domande della teoria, voci senza risposta svolta) e js/parole.js (parole della teoria, per la ricerca).
 * Da rilanciare ogni volta che cambia un file dentro un <template> di index.html: tests/indice_test.js controlla che sia aggiornato. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..');

/* script di index.html in ordine: { f: file, g: gruppo ('' = subito) } e che cosa serve a ogni gruppo */
function elenco() {
 var html = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), L = [], serve = {}, g = '';
 html.replace(/<template data-gruppo="([^"]+)"(?: data-serve="([^"]*)")?>|<\/template>|<script src="([^"]+)"/g, function (x, gruppo, s, f) {
  if (gruppo) { g = gruppo; serve[g] = (serve[g] || []).concat(s ? s.split(' ') : []); } else if (f) L.push({ f: f, g: g }); else g = '';
 });
 return { L: L, serve: serve };
}
/* un ambiente pulito con i file chiesti: come il browser, ma senza pagina */
function carica(files) {
 var c = vm.createContext({ console: console, setTimeout: setTimeout, clearTimeout: clearTimeout });
 vm.runInContext('var window = globalThis;', c);
 files.forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), c, f); });
 return c;
}
var SALTA = /^js\/((app|installa|testata|tastiera|indice|parole)\.js|core\/(testo|aspetto|poi)\.js)/;
function sito() { return carica(elenco().L.map(function (x) { return x.f; }).filter(function (f) { return !SALTA.test(f); })); }

/* parole diverse di una pagina di teoria, come le vede js/core/cerca.js */
function parole(c, b, u) { return Object.keys(c.CERCA.parole(c.TEORIA.parole(b.teoria[u].pezzi)).split(' ').reduce(function (o, w) { if (w) o[' ' + w] = 1; return o; }, {})).map(function (w) { return w.slice(1); }).sort(); }

function indice(c) {
 var X = { strumenti: {}, teoria: {}, senza: {} }, P = {}, V = {};
 c.SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) {
  var k = m.id + '/' + b.id;
  [].concat(b.atlante || []).forEach(function (n) { if (c[n]) X.strumenti[n] = JSON.parse(JSON.stringify(c[n].tools)); });      // JSON: le funzioni restano nei file veri
  var s = b.voci.filter(function (v) { return !b.risposte[v.id]; }).map(function (v) { return v.id; }); if (s.length) X.senza[k] = s;
  if (b.teoria) { X.teoria[k] = {}; Object.keys(b.teoria).forEach(function (u) {
   var t = b.teoria[u]; X.teoria[k][u] = t.pezzi ? { domanda: t.domanda } : t;
   if (t.pezzi) parole(c, b, u).forEach(function (w) { (V[w] = V[w] || []).push(k + '/' + u); });
  }); }
 }); });
 // parole.js: elenco delle pagine e, per ogni parola, i numeri delle pagine (il primo intero, gli altri come distanza dal precedente)
 var pag = []; Object.keys(X.teoria).forEach(function (k) { Object.keys(X.teoria[k]).forEach(function (u) { if (X.teoria[k][u].domanda) pag.push(k + '/' + u); }); });
 var n = {}; pag.forEach(function (p, i) { n[p] = i; });
 P = Object.keys(V).sort().map(function (w) { var prima = 0; return w + ' ' + V[w].map(function (p) { return n[p]; }).sort(function (a, b) { return a - b; }).map(function (i) { var d = i - prima; prima = i; return d.toString(36); }).join(' '); });
 var testa = '/* Generato da strumenti/indice.js: non modificare a mano. */\n';
 return { indice: testa + 'SITO.abbozza(' + JSON.stringify(X) + ', window);\n', parole: testa + 'if (SITO.paroleTeoria) SITO.paroleTeoria(' + JSON.stringify(pag) + ', ' + JSON.stringify(P.join('\n')) + ');\n' };
}
module.exports = { elenco: elenco, carica: carica, sito: sito, indice: indice, parole: parole, SALTA: SALTA };
if (require.main === module) {
 var x = indice(sito()); fs.writeFileSync(path.join(R, 'js/indice.js'), x.indice); fs.writeFileSync(path.join(R, 'js/parole.js'), x.parole);
 console.log('js/indice.js ' + Math.round(x.indice.length / 1024) + ' kB, js/parole.js ' + Math.round(x.parole.length / 1024) + ' kB');
}
