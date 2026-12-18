/* Test del lettore del calendario (strumenti/calendario.js) e del file pubblicato dati/calendario.js. */
var path = require('path'), fs = require('fs'), root = path.join(__dirname, '..');
global.window = global;
require(path.join(root, 'js/core/registro.js'));
var html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), rs = /src="(materie\/[^"]*(?:materia|dati)\.js)"/g, mm;
while ((mm = rs.exec(html))) require(path.join(root, mm[1]));
var CAL = require(path.join(root, 'strumenti/calendario.js'));
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + JSON.stringify(info) + ']' : '')); }
var c = CAL.catalogo(SITO);
var V = function (s) { return CAL.vociCitate(s, c).voci; };
var eq = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };

// --- riconoscimento del tipo dal titolo
t('tipo: recupero attivo', eq(CAL.tipoDi('RECUPERO ATTIVO - VSEPR e ibridazione'), { tipo: 'Recupero attivo', materia: 'chimica', titolo: 'VSEPR e ibridazione' }));
t('tipo: ESERCIZI/RIPASSI', CAL.tipoDi('ESERCIZI/RIPASSI - Lewis').tipo === 'Esercizi');
t('tipo: fisica è altra materia', CAL.tipoDi('FISICA - Urti 1D').materia === 'fisica');
t('tipo: evento personale scartato', CAL.tipoDi('palestra') === null && CAL.tipoDi('Annullare abbonamento') === null && CAL.tipoDi('cerbaia') === null);
t('tipo: prefisso solo a parola intera', CAL.tipoDi('TEORIAX qualcosa') === null);

// --- voci citate
t('Q semplice', eq(V('Q2.15 (p. 84): carica formale'), ['b2-Q2.15']));
t('P con lettera', eq(V('P1.1 c (p. 49): FeCl3'), ['b1-P1.1c']));
t('P con lettera e parentesi', eq(V('P2.1 a) (p. 87): strutture'), ['b2-P2.1a']));
t('P con più lettere', eq(V('P1.3 a, b (p. 50): fatto'), ['b1-P1.3a', 'b1-P1.3b']));
t('P "punto c" e "intero"', eq(V('Rifai P1.1 punto c, P1.2 punto c e P1.3 intero'), ['b1-P1.1c', 'b1-P1.2c', 'b1-P1.3a', 'b1-P1.3b']));
t('P lettera seguita da parola', eq(V('partire da P1.1 c e P1.2 c con i numeri'), ['b1-P1.1c', 'b1-P1.2c']));
t('"a" come preposizione non è un sottopunto', eq(V('P2.1 a libro chiuso'), ['b2-P2.1a', 'b2-P2.1b', 'b2-P2.1c', 'b2-P2.1d']));
t('intervallo Q2.5–Q2.9', eq(V('Q2.5–Q2.9 (pp. 81–82): 2–3 a scelta'), ['b2-Q2.5', 'b2-Q2.6', 'b2-Q2.7', 'b2-Q2.8', 'b2-Q2.9']));
t('intervallo corto Q2.12-14', eq(V('Q2.12-14 di oggi'), ['b2-Q2.12', 'b2-Q2.13', 'b2-Q2.14']));
t('recupero attivo D7 (p. 78) -> b2-RA7', eq(V('D7 (p. 78): due esempi'), ['b2-RA7']));
t('recupero attivo D6, D5, D3 (p. 78)', eq(V('poi D6, D5, D3 (p. 78)'), ['b2-RA6', 'b2-RA5', 'b2-RA3']));
t('recupero attivo blocco 1 a p. 40', eq(V('D2 (p. 40)'), ['b1-RA2']));
t('D senza pagina: ignorata', eq(V('partendo da D7 (i due esempi)'), []));
t('domanda del sito D2.3', eq(V('rispondi a D2.3'), ['b2-D2.3']));
t('righe da saltare', eq(V('GIÀ SICURO: Q1.2, Q1.4\nDOMANDE RIMANDATE: Q1.16–Q1.21\nRIPASSI SUCCESSIVI: Q2.12\nDA RIVEDERE dalla sessione del 14/12 (pretest Q1.1–Q1.15)\n- Q1.8 (p. 44): in bianco'), ['b1-Q1.8']));
t('voce inesistente scartata, mai inventata', eq(CAL.vociCitate('Q2.99 e P9.1', c), { voci: [], scartate: ['Q2.99', 'P9.1'] }));
t('pagina RA sconosciuta scartata', CAL.vociCitate('D3 (p. 999)', c).voci.length === 0);
t('niente doppioni', eq(V('Q2.15 poi di nuovo Q2.15'), ['b2-Q2.15']));

// --- dispense
t('dispense 8 + 9a', eq(CAL.dispenseCitate('Dispense 8 + 9a (nomenclatura)', c), ['d8', 'd9']));
t('dispensa 2a esiste come tale', eq(CAL.dispenseCitate('dispensa 2a e 2b', c), ['d2a', 'd2b']));

// --- privacy del testo pubblicato
t('pulisci: frase privata tolta', CAL.pulisci('Giorno a Cerbaia: niente di nuovo. Richiama a memoria.') === 'niente di nuovo. Richiama a memoria.', CAL.pulisci('Giorno a Cerbaia: niente di nuovo. Richiama a memoria.'));
t('pulisci: parentesi privata tolta', CAL.pulisci('Blocchi 1 e 2 (viaggio, solo a memoria)') === 'Blocchi 1 e 2');
var tp = CAL.testoPubblico('A libro chiuso: le regole.\n\nGEOMETRIA (richiesta di Edoardo il 18/12). Note private.\nESERCIZI DI QUESTO SLOT: Q2.12 e Q2.13.');
t('testo: primo paragrafo + esercizi dello slot, niente note', tp === 'A libro chiuso: le regole. Esercizi di questo slot: Q2.12 e Q2.13.', tp);

var tp2 = CAL.testoPubblico('Rifai i punti in scadenza. Se non c\'è nulla, salta.\nDA RIVEDERE dalla sessione del 16/12 (note)\n- Q1.8 (p. 44)');
t('testo: si ferma all\'intestazione in maiuscolo', tp2 === 'Rifai i punti in scadenza. Se non c\'è nulla, salta.', tp2);

// --- costruzione completa
var ev = [
 { summary: 'palestra', description: 'Allenamento', start: { dateTime: '2026-12-20T20:30:00+01:00' } },
 { summary: 'TEORIA - Dispensa 7 (stati di ossidazione)', description: 'Dispensa 7: regole.', start: { dateTime: '2026-12-20T10:00:00+01:00' } },
 { summary: 'RECUPERO ATTIVO - numeri di ossidazione', description: 'A libro chiuso.\n\nNota di Edoardo: privata\nESERCIZI DI QUESTO SLOT: D6 (p. 78) e Q2.4 (p. 81).', start: { dateTime: '2026-12-20T09:00:00+01:00' } },
 { summary: 'FISICA - Urti', description: 'Cap. 8, Q1.1', start: { dateTime: '2026-12-20T17:00:00+01:00' } },
 { summary: 'REVISIONE - sera', description: 'Rifai.\nQ9.9 inventata', start: { dateTime: '2026-12-20T22:15:00+01:00' } },
 { summary: 'TEORIA - fuori finestra', start: { dateTime: '2026-12-30T10:00:00+01:00' } },
 { summary: 'TEORIA - ieri', start: { dateTime: '2026-12-19T10:00:00+01:00' } },
 { summary: 'RIPASSI - tutto il giorno', start: { date: '2026-12-21' } }
];
var r = CAL.costruisci(ev, SITO, '2026-12-20', 7, '2026-12-20T06:30:00Z'), E = r.dati.eventi;
t('solo studio, nella finestra, in ordine', eq(E.map(function (e) { return e.titolo; }), ['Numeri di ossidazione', 'Dispensa 7 (stati di ossidazione)', 'Urti', 'Sera', 'Tutto il giorno']), E.map(function (e) { return e.titolo; }));
t('fasce', eq(E.map(function (e) { return e.fascia; }), ['mattina', 'mattina', 'pomeriggio', 'sera', 'giornata']));
t('voci dell\'evento', eq(E[0].voci.slice().sort(), ['b2-Q2.4', 'b2-RA6']));
t('dispensa -> blocco', eq(E[1].dispense, ['d7']) && eq(E[1].blocchi, ['b3']));
t('altre materie: nessuna voce di chimica', E[2].materia === 'fisica' && E[2].voci.length === 0);
t('voce inventata segnalata', r.avvisi.length === 1 && /Q9\.9/.test(r.avvisi[0]), r.avvisi);
t('nessuna parola privata nel risultato', !CAL.PRIVATO.test(JSON.stringify(r.dati)));
t('finestra', r.dati.da === '2026-12-20' && r.dati.a === '2026-12-26');

// --- file pubblicato
var file = path.join(root, 'dati/calendario.js');
var src = fs.readFileSync(file, 'utf8');
delete global.CALENDARIO; require(file);
var D = global.CALENDARIO, tutte = {};
SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) { b.voci.forEach(function (v) { tutte[m.id + '/' + v.id] = 1; }); }); });
t('dati/calendario.js: formato', D && Array.isArray(D.eventi) && /^\d{4}-\d{2}-\d{2}$/.test(D.da));
t('dati/calendario.js: nessuna parola privata', !CAL.PRIVATO.test(src));
t('dati/calendario.js: nessun dettaglio di evento (orari, luoghi, persone)', !/"(location|attendees|organizer|creator|htmlLink|start|end|id)"\s*:/.test(src) && !/\d{2}:\d{2}/.test(JSON.stringify(D.eventi)));
var mancanti = []; D.eventi.forEach(function (e) { (e.voci || []).forEach(function (id) { if (!tutte[e.materia + '/' + id]) mancanti.push(id); }); });
t('dati/calendario.js: ogni voce esiste nel sito', mancanti.length === 0, mancanti);
t('dati/calendario.js: ogni evento ha un tipo di studio', D.eventi.every(function (e) { return e.tipo && e.d && e.fascia; }));

console.log(ok + ' ok, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
