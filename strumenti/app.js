/* App da telefono: node strumenti/app.js
 * Scrive sw.js con l'elenco dei file del sito e la loro impronta, a partire da strumenti/sw.modello.js.
 * Va rilanciato per ultimo, dopo ogni modifica a un file del sito (tests/app_test.js controlla che sia aggiornato). dati/calendario.js resta fuori:
 * lo cambia da solo il workflow e l'app lo chiede sempre alla rete. */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..');
function elenco() {
 var h = fs.readFileSync(path.join(R, 'index.html'), 'utf8'), L = ['index.html', 'app.webmanifest', 'css/app.css'];
 h.replace(/<script src="([^"]+)"/g, function (x, f) { if (f !== 'dati/calendario.js' && L.indexOf(f) < 0) L.push(f); });
 fs.readdirSync(path.join(R, 'icone')).sort().forEach(function (f) { L.push('icone/' + f); });
 return L;
}
function impronta(f) { return crypto.createHash('sha256').update(fs.readFileSync(path.join(R, f))).digest('hex').slice(0, 16); }
function sw() {
 var F = {}; elenco().forEach(function (f) { F[f] = impronta(f); });
 return fs.readFileSync(path.join(__dirname, 'sw.modello.js'), 'utf8').replace('{/*FILE*/}', function () { return JSON.stringify(F, null, 1); });
}
module.exports = { elenco: elenco, impronta: impronta, sw: sw };
if (require.main === module) { var s = sw(); fs.writeFileSync(path.join(R, 'sw.js'), s); console.log('sw.js: ' + elenco().length + ' file'); }
