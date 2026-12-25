/* Test del passaggio "domanda → laboratorio con gli stessi numeri" (tools[].compiti) in algebra: ogni voce indicata esiste, il laboratorio la sa aprire
 * e i numeri dell'esercizio sono proprio quelli scritti nella domanda del sito (letti dal testo, non dal codice). */
var fs = require('fs'), path = require('path'), A = path.join(__dirname, '../materie/algebra/'), BB = {}; global.SITO = { blocco: function (b) { BB[b.id] = b; }, risposte: function () {}, risposteProblemi: function () {} };
var ok = 0, ko = 0; function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
/* gli stessi file, nello stesso ordine, della pagina */
var ordine = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').match(/materie\/algebra\/(core|b\d)\/[\w]+\.js/g).filter(function (f) { return !/formule|risposte|simulatore/.test(f); }); require('../js/lab/lab.js'); ordine.forEach(function (f) { require('../' + f); });
var VOCI = {}, LAB = {}, C = []; Object.keys(BB).forEach(function (b) { BB[b].voci.forEach(function (v) { VOCI[v.id] = BB[b]; }); [].concat(BB[b].atlante || []).forEach(function (m) { (global[m] || { tools: [] }).tools.forEach(function (x) { if (x.nascosto) return; LAB[b + '/' + x.id] = 1; (x.compiti || []).forEach(function (c) { C.push({ b: b, lab: x.id, id: c.id || c, dati: c.dati || c.id || c }); }); }); }); });
var male = C.filter(function (c) { return !VOCI[c.id]; }).map(function (c) { return c.lab + ' ' + c.id; }); t('ogni domanda indicata esiste nel sito', !male.length && C.length >= 110, male.join() || C.length + ' collegamenti');
t('nessuna ripetizione', C.every(function (c, i) { return C.every(function (d, j) { return i === j || c.id !== d.id || c.lab !== d.lab; }); }));
t('indirizzi senza spazi né barre', C.every(function (c) { return encodeURIComponent(c.dati) === c.dati; }));
/* esercizio aperto da quell'indirizzo, cercato come fa il laboratorio */
function apre(c) { var T = ALGLAB[c.lab]._core, f = T.esercizio || T.sistema, E = T.ESERCIZI || T.SISTEMI; return f ? f(c.dati) : E.filter(function (e) { return e.id === c.dati || c.b + '-' + e.id === c.dati; })[0]; }
male = C.filter(function (c) { return !apre(c); }).map(function (c) { return c.lab + ' ' + c.dati; }); t('ogni collegamento apre un esercizio', !male.length, male.join() || undefined);
/* i laboratori rifatti che hanno esercizi del sito li collegano tutti */
t('ogni esercizio del laboratorio che è una domanda del sito è collegato', ['b3/vettori', 'b3/rette', 'b4/gauss', 'b4/parametro', 'b4/trasforma', 'b5/span', 'b5/somma', 'b5/nucleo', 'b6/coordinate', 'b6/dimensione'].every(function (x) { var q = x.split('/'), T = ALGLAB[q[1]]._core; return LAB[x] && (T.ESERCIZI || T.SISTEMI).every(function (e) { var id = VOCI[e.id] ? e.id : q[0] + '-' + e.id; return !VOCI[id] || C.some(function (c) { return c.lab === q[1] && c.id === id; }); }); }));

/* i numeri: quelli della frase (o della matrice) dell'esercizio stanno anche nella domanda; 0 e 1 possono essere sottintesi, come in x₁ + x₂ = 0 */
function domanda(id) { var b = VOCI[id], q = b.quesiti[id], x = q ? q.t + ' ' + q.o.join(' ') + ' ' + (q.f || '') : b.testi[id]; return typeof x === 'string' ? x : JSON.stringify(x); }
function numeri(s) { return String(s).replace(/<[^>]*>/g, ' ').replace(/[₀-₉⁰¹²³⁴-⁹]/g, ' ').replace(/−/g, '-').match(/\d+(?:[,.]\d+)?(?:\/\d+)?/g) || []; }
/* domanda con n qualunque: il laboratorio ha scelto n = 4 */
var QUALUNQUE = ['b4-S4.6l'], letti = 0; male = [];
C.forEach(function (c) {
 var e = apre(c), x = typeof e.testo === 'function' ? e.testo('k') : e.testo, d; if (!x) { male.push(c.id + ' senza testo'); return; } if (QUALUNQUE.indexOf(c.id) >= 0) return; d = numeri(domanda(c.id));
 x = x.replace(/[^.]*scelt[aeio] qui[^.]*(?:\.|$)/g, ' '); var no = numeri(x).filter(function (y) { letti++; return y !== '0' && y !== '1' && d.indexOf(y) < 0; }); if (no.length) male.push(c.lab + ' ' + c.id + ': ' + no.join(' '));
}); t('i numeri dell’esercizio sono quelli della domanda', !male.length && letti > 500, male.join(' | ').slice(0, 600) || letti + ' numeri confrontati');
/* nel ripasso le domande arrivano in ordine sparso: ognuna deve avere i suoi dati, senza "Stessa f" o "come nella domanda precedente" */
male = []; Object.keys(BB).forEach(function (b) { Object.keys(BB[b].quesiti).forEach(function (id) { var q = BB[b].quesiti[id]; if (/^(Stess|Con (lo|la|gli|le) stess[aeio] (dati|punti|vettori|matric)|Come (sopra|prima))/i.test(q.t) || /(domanda|esercizio|punto) precedente/i.test(q.t + (q.f || ''))) male.push(id); }); }); t('ogni domanda si capisce da sola', !male.length, male.join() || undefined);
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exit(1);
