/* Test della ricerca (js/core/cerca.js) sui dati veri di chimica. Esegui: node tests/run.js */
var C = require('../js/core/cerca.js');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var g = globalThis; ['../js/core/registro.js', '../materie/chimica/materia.js'].forEach(function (f) { require(f); });
var fs = require('fs'), path = require('path'), html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
(html.match(/materie\/chimica\/b\d+\/dati\.js/g) || []).forEach(function (f) { require('../' + f); });
t('index.html carica cerca.js prima di app.js', html.indexOf('js/core/cerca.js') > 0 && html.indexOf('js/core/cerca.js') < html.indexOf('js/app.js'));

var I = C.indice(g.SITO), tot = 0;
g.SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) { tot += g.SITO.vociBlocco(b).length; }); });
t('indice: una riga per ogni voce del sito', I.length === tot && tot > 500, I.length + ' su ' + tot);
var lab = function (r) { return r.map(function (x) { return x.voce.label; }).join(','); };

t('norm: minuscole, senza accenti, trattini uniformi', C.norm('  Proprietà  PERIODICHE – a ') === 'proprieta periodiche - a');
var r = C.trova(I, 'Q2.15');
t('codice esatto Q2.15: un solo risultato, giusto', r.length === 1 && r[0].key === 'chimica/b2-Q2.15', lab(r));
t('codice scritto in minuscolo e con spazi: "q 2.15"', (C.trova(I, 'q 2.15')[0] || {}).key === 'chimica/b2-Q2.15');
r = C.trova(I, 'P1.1');
t('"P1.1" trova tutti i sottopunti P1.1 a, b, c e solo quelli', r.length >= 2 && r.every(function (x) { return /^P1\.1 [a-z]$/.test(x.voce.label); }), lab(r));
r = C.trova(I, 'P1.1 c');
t('"P1.1 c" mette per primo P1.1 c', r[0] && r[0].voce.label === 'P1.1 c', lab(r.slice(0, 3)));
t('"Q2.1" trova solo Q2.1, non Q2.10–Q2.19', lab(C.trova(I, 'Q2.1')) === 'Q2.1', lab(C.trova(I, 'Q2.1')));
t('codice inesistente: nessun risultato', C.trova(I, 'Q9.99').length === 0);
r = C.trova(I, 'ibridazione');
t('parola: trova argomenti e domande, argomento con la parola nel titolo per primo', r.length > 3 && /ibridazione/i.test(r[0].voce.label), lab(r.slice(0, 3)));
t('tutti i risultati contengono la parola', r.every(function (x) { return I.filter(function (y) { return y.key === x.key; })[0].testo.indexOf('ibridazione') >= 0; }));
r = C.trova(I, 'van der waals');
t('più parole: tutte devono comparire', r.length > 0 && r.every(function (x) { return /van der waals/.test(I.filter(function (y) { return y.key === x.key; })[0].testo) || ['van', 'der', 'waals'].every(function (w) { return I.filter(function (y) { return y.key === x.key; })[0].testo.indexOf(w) >= 0; }); }), r.length);
t('accenti ignorati: "entalpia" e "proprieta periodiche"', C.trova(I, 'proprieta periodiche').length > 0 && C.trova(I, 'PROPRIETÀ periodiche').length === C.trova(I, 'proprieta periodiche').length);
t('limite massimo di risultati', C.trova(I, 'acido', 5).length <= 5);
t('domanda troppo corta: nessun risultato', C.trova(I, 'a').length === 0 && C.trova(I, '  ').length === 0);
t('nessun doppione nei risultati', (function () { var r2 = C.trova(I, 'gas'), s = {}; return r2.every(function (x) { if (s[x.key]) return false; s[x.key] = 1; return true; }); })());

console.log(ok + ' PASS, ' + ko + ' FAIL');
process.exitCode = ko ? 1 : 0;
