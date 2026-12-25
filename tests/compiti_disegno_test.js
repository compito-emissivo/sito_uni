/* Test del passaggio "domanda → laboratorio con gli stessi numeri" (tools[].compiti) in tutto Disegno, e delle domande lette da sole.
 * I numeri degli esercizi li ricontrollano le prove dei singoli laboratori; qui si guarda che i collegamenti stiano in piedi. */
var fs = require('fs'), path = require('path'), BB = {}; global.SITO = { blocco: function (b) { BB[b.id] = b; }, risposte: function () {}, risposteProblemi: function () {} };
var ok = 0, ko = 0; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }

/* gli stessi file, nello stesso ordine, della pagina */
var html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), ordine = html.match(/materie\/disegno\/(?:core|b\d+)\/\w+\.js/g).filter(function (f) { return !/risposte|formule|simulatore/.test(f); });
require('../js/lab/lab.js'); require('../materie/fisica/core/ui.js'); ordine.forEach(function (f) { var m = require('../' + f), n = (fs.readFileSync(path.join(__dirname, '..', f), 'utf8').match(/g\.(\w+) = /) || [])[1]; if (n && !global[n] && m && Object.keys(m).length) global[n] = m; });

var VOCI = {}, C = [], strumenti = 0;
Object.keys(BB).forEach(function (b) { BB[b].voci.forEach(function (v) { VOCI[v.id] = BB[b]; }); });
Object.keys(BB).forEach(function (b) { [].concat(BB[b].atlante || []).forEach(function (m) { if (!global[m]) return; global[m].tools.forEach(function (x) { if (x.nascosto) return; strumenti++; (x.compiti || []).forEach(function (c) { C.push({ b: b, lab: x.id, id: c.id || c, dati: c.dati || c.id || c }); }); }); }); });
t('blocchi e strumenti letti', Object.keys(BB).length === 14 && strumenti > 70, Object.keys(BB).length + ' blocchi, ' + strumenti + ' strumenti');
var male = C.filter(function (c) { return !VOCI[c.id]; }).map(function (c) { return c.lab + ' ' + c.id; });
t('ogni domanda indicata esiste nel sito', !male.length && C.length >= 25, male.join() || C.length + ' collegamenti');
t('nessuna ripetizione', C.every(function (c, i) { return C.every(function (d, j) { return i === j || c.id !== d.id || c.lab !== d.lab || c.b !== d.b; }); }));
t('indirizzi senza spazi né barre', C.every(function (c) { return encodeURIComponent(c.dati) === c.dati; }));

/* nel ripasso le domande arrivano in ordine sparso: ognuna deve avere i suoi dati */
var RIMANDA = /^(Stess|Nell[ao] stess[ao] (copp|pezz|figur|vist|accopp|punt|esercizi)|Sempre |Con (lo|la|gli|le) stess[aeio] (dati|punti|pezz|figur|vist|copp)|Come (sopra|prima)|E (se|invece|quant)\b)/i, INDIETRO = /(domanda|esercizio|punto|problema) (precedente|di prima)|della domanda \d/i, letti = 0;
t('il controllo riconosce i rimandi', ['Nella stessa coppia il foro ha un grado in più', 'Stesso pezzo: quante viste?', 'E se il piano fosse inclinato?'].every(function (x) { return RIMANDA.test(x); }) && ['Negli accoppiamenti come H7/g6 il foro', 'È vero che', 'Con la stessa lama si taglia', 'Nello stesso disegno alcune linee'].every(function (x) { return !RIMANDA.test(x); }));
male = []; Object.keys(BB).forEach(function (b) {
 Object.keys(BB[b].quesiti || {}).forEach(function (id) { var q = BB[b].quesiti[id]; letti++; if (RIMANDA.test(q.t) || INDIETRO.test(q.t + ' ' + (q.f || ''))) male.push(id); });
 Object.keys(BB[b].testi || {}).forEach(function (id) { var x = BB[b].testi[id]; x = typeof x === 'string' ? x : x.t || ''; letti++; if (RIMANDA.test(x) || INDIETRO.test(x)) male.push(id); });
}); t('ogni domanda si capisce da sola', !male.length && letti > 700, male.join() || letti + ' testi');
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exit(1);
