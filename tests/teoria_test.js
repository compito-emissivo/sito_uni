/* Tutte le pagine di teoria di tutte le materie: complete, HTML a posto, disegni leggibili, conti scritti rifatti.
 * I numeri ricalcolati dai dati di partenza stanno nei test delle singole dispense (tests/teoria_<dispensa>_test.js). */
var C = require('./teoria_comune.js'), ok = 0, ko = 0; C.carica(); var g = globalThis, S = g.SITO, T = g.TEORIA;
function t(n, c, info) { c ? ok++ : ko++; if (!c) console.log('FAIL ' + n + (info !== undefined ? '  [' + info + ']' : '')); }
/* il controllore dei conti sa contare */
[['2 · 3 = 6', 1, 0], ['q = 250 · 4,184 · 5 = 5230 J = 5,23 kJ', 2, 0], ['x = √(1,8 · 10⁻⁵ · 0,10) = 1,34 · 10⁻³', 1, 0], ['pH = −log(1,34 · 10⁻³) = 2,87', 1, 0], ['5 · 8,31 · 298 · ln 10 = 28,5', 1, 1], ['a = ' + T.fr('6000', '273') + ' = 22,0 J/K', 1, 0], ['12 · 2 = 25', 1, 1], ['0,02/0,10 = 20%', 1, 0], ['2,0 · 10⁻³ · 2 = 4,0 · 10⁻⁴', 1, 1]].forEach(function (x) { var r = C.conti(x[0]); t('controllore: ' + x[0], r.provati === x[1] && r.male.length === x[2], JSON.stringify(r)); });
t('nessun errore di coerenza', !S.controlla().length, S.controlla().join(' | '));
var pagine = 0, tot = 0, piano = [];
S.materie.forEach(function (m) { m.blocchi.forEach(function (b) { if (!b.teoria) return; var n = 0, q = 0; b.dispense.forEach(function (d) {
 var L = d.unita.filter(function (u) { return b.teoria[u.id]; }); if (!L.length) return;
 t(d.id + ': o tutte le unità o nessuna, con il filo della dispensa', L.length === d.unita.length && b.teoria[d.id] && b.teoria[d.id].filo.length > 80);
 L.forEach(function (u) {
  var P = b.teoria[u.id].pezzi, tipi = P.map(function (x) { return x[0]; }), h = T.html(P, 'k'), testo = h.replace(/<svg[\s\S]*?<\/svg>/g, ''), r = C.conti(h), svg = h.match(/<svg[\s\S]*?<\/svg>/g) || [], k = u.id; pagine++; n++;
  t(k + ': figura, errore tipico, riepilogo e domande', ['fig', 'err', 'ricorda', 'prova'].every(function (x) { return tipi.indexOf(x) >= 0; }));
  t(k + ': domanda iniziale', /\?$/.test(b.teoria[k].domanda.trim()), b.teoria[k].domanda);
  var pila = [], male = 0; h.replace(/<(\/?)([a-z0-9]+)((?:"[^"]*"|[^>"])*?)(\/?)>/g, function (_, chiude, nome, __, solo) { if (solo || nome === 'br') return ''; if (!chiude) pila.push(nome); else if (pila.pop() !== nome) male++; return ''; });
  t(k + ': etichette HTML chiuse', !male && !pila.length, pila.join(' ')); t(k + ': niente undefined', !/NaN|undefined|\[object/.test(h));
  svg.forEach(function (x, i) {
   var W = +/viewBox="0 0 ([\d.]+) ([\d.]+)/.exec(x)[1], H = +/viewBox="0 0 ([\d.]+) ([\d.]+)/.exec(x)[2];
   t(k + ' figura ' + (i + 1) + ': descritta, larga al più 340, scritte almeno 12', /role="img" aria-label="[^"]{12,}"/.test(x) && W <= 340 && (x.match(/font-size="([\d.]+)"/g) || []).every(function (f) { return +/[\d.]+/.exec(f)[0] >= 12; }));
   // scritte dentro il disegno (larghezza stimata: 0,56 del corpo per carattere)
   (x.match(/<text [^>]*>.*?<\/text>/g) || []).forEach(function (s) { var a = function (n) { return (new RegExp(' ' + n + '="([^"]*)"').exec(s) || [])[1]; }, w = s.replace(/<[^>]+>/g, '').replace(/\u200b|&[a-z]+;/g, '').length * a('font-size') * (a('font-weight') ? 0.58 : 0.54), X = +a('x') - (a('text-anchor') === 'middle' ? w / 2 : a('text-anchor') === 'end' ? w : 0); t(k + ' figura ' + (i + 1) + ': scritta fuori dal disegno', X >= -3 && X + w <= W + 3 && +a('y') <= H && +a('y') > 8, s.replace(/<[^>]+>/g, '') + ' da ' + X.toFixed(0) + ' a ' + (X + w).toFixed(0) + ' su ' + W); });
  });
  t(k + ': niente parola di 3 lettere prima di _', !/[A-Za-z]{3}_[A-Za-z{]/.test(testo.replace(/<[^>]+>/g, '|')), (/.{0,20}[A-Za-z]{3}_[A-Za-z{].{0,10}/.exec(testo.replace(/<[^>]+>/g, '|')) || [''])[0]);
  t(k + ': conti scritti', !r.male.length, r.male.join(' | ')); tot += r.provati; q += r.provati;
 }); }); piano.push(b.id + ' ' + n + ' pagine, ' + q + ' conti'); }); });
console.log(piano.join('; ')); console.log(ok + ' PASS, ' + ko + ' FAIL'); process.exitCode = ko ? 1 : 0;
