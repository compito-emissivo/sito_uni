/* Test del lettore iCal (strumenti/ics.js) usato dal workflow automatico del calendario. */
var path = require('path'), fs = require('fs'), cp = require('child_process'), os = require('os'), root = path.join(__dirname, '..');
var ICS = require(path.join(root, 'strumenti/ics.js'));
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + JSON.stringify(info) + ']' : '')); }
var eq = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
var cal = function (corpo) { return 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Google Inc//Google Calendar 70.9054//EN\r\nX-WR-TIMEZONE:Europe/Rome\r\n' + corpo.join('\r\n') + '\r\nEND:VCALENDAR\r\n'; };

// --- date e fusi orari
t('data intera', eq(ICS.quando('20261220', { VALUE: 'DATE' }), { date: '2026-12-20' }));
t('UTC d\'inverno -> +1h', eq(ICS.quando('20261220T080000Z'), { dateTime: '2026-12-20T09:00:00' }));
t('UTC d\'estate -> +2h', eq(ICS.quando('20260720T080000Z'), { dateTime: '2026-07-20T10:00:00' }));
t('UTC a cavallo di mezzanotte', eq(ICS.quando('20261219T233000Z'), { dateTime: '2026-12-20T00:30:00' }));
t('TZID Europe/Rome invariato', eq(ICS.quando('20261220T150000', { TZID: 'Europe/Rome' }), { dateTime: '2026-12-20T15:00:00' }));
t('TZID diverso convertito', eq(ICS.quando('20261220T090000', { TZID: 'America/New_York' }), { dateTime: '2026-12-20T15:00:00' }));
t('valore non valido', ICS.quando('domani') === null);

// --- evento singolo in stile Google: righe spezzate, virgole e a capo con escape, allarme annidato
var base = cal([
 'BEGIN:VEVENT', 'DTSTART:20261220T080000Z', 'DTEND:20261220T090000Z', 'UID:a1@google.com',
 'SUMMARY:RECUPERO ATTIVO - numeri di ossidazione\\, regole',
 'DESCRIPTION:A libro chiuso.\\n\\nNota privata\\nESERCIZI DI QUESTO SLOT: D6 (p. 7',
 ' 8) e Q2.4.', 'LOCATION:Via Segreta 1\\, Pisa', 'STATUS:CONFIRMED',
 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:allarme', 'TRIGGER:-P0DT0H10M0S', 'END:VALARM', 'END:VEVENT',
 'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20261221', 'DTEND;VALUE=DATE:20261222', 'UID:a2@google.com', 'SUMMARY:TEORIA - dispensa 9', 'END:VEVENT',
 'BEGIN:VEVENT', 'DTSTART:20261221T150000Z', 'UID:a3@google.com', 'SUMMARY:ESERCIZI - annullato', 'STATUS:CANCELLED', 'END:VEVENT',
 'BEGIN:VEVENT', 'DTSTART:20261230T150000Z', 'UID:a4@google.com', 'SUMMARY:TEORIA - fuori finestra', 'END:VEVENT',
 'BEGIN:VEVENT', 'DTSTART:20261218T150000Z', 'UID:a5@google.com', 'SUMMARY:TEORIA - ieri', 'END:VEVENT'
]);
var E = ICS.eventi(base, '2026-12-19', '2026-12-26');
t('solo eventi nella finestra e non annullati', eq(E.map(function (e) { return e.summary; }), ['RECUPERO ATTIVO - numeri di ossidazione, regole', 'TEORIA - dispensa 9']), E.map(function (e) { return e.summary; }));
t('riga spezzata ricomposta e \\n convertiti', E[0].description === 'A libro chiuso.\n\nNota privata\nESERCIZI DI QUESTO SLOT: D6 (p. 78) e Q2.4.', E[0].description);
t('la descrizione dell\'allarme non sovrascrive quella dell\'evento', E[0].description.indexOf('allarme') < 0);
t('orario in ora italiana', eq(E[0].start, { dateTime: '2026-12-20T09:00:00' }));
t('giornata intera', eq(E[1].start, { date: '2026-12-21' }));
t('nessun luogo né altro campo oltre a titolo, testo, inizio', eq(Object.keys(E[0]).sort(), ['description', 'start', 'summary']));

// --- ripetizioni
t('settimanale con BYDAY', eq(ICS.ripetizioni('FREQ=WEEKLY;BYDAY=MO,WE', '2026-12-07T09:00:00', '2026-12-19', '2026-12-26'), ['2026-12-21', '2026-12-23']));
t('giornaliera con COUNT', eq(ICS.ripetizioni('FREQ=DAILY;COUNT=3', '2026-12-18', '2026-12-19', '2026-12-26'), ['2026-12-19', '2026-12-20']));
t('giornaliera con UNTIL', eq(ICS.ripetizioni('FREQ=DAILY;UNTIL=20261221T225959Z', '2026-12-15T09:00:00', '2026-12-19', '2026-12-26'), ['2026-12-19', '2026-12-20', '2026-12-21']));
t('ogni 2 giorni', eq(ICS.ripetizioni('FREQ=DAILY;INTERVAL=2', '2026-12-18T09:00:00', '2026-12-19', '2026-12-26'), ['2026-12-20', '2026-12-22', '2026-12-24']));
t('settimanale COUNT conta anche le date passate', eq(ICS.ripetizioni('FREQ=WEEKLY;BYDAY=MO,TU;COUNT=5', '2026-12-07', '2026-12-19', '2026-12-26'), ['2026-12-21']));
t('mensile', eq(ICS.ripetizioni('FREQ=MONTHLY', '2026-10-20T09:00:00', '2026-12-19', '2026-12-26'), ['2026-12-20']));
var rip = cal([
 'BEGIN:VEVENT', 'DTSTART;TZID=Europe/Rome:20261214T090000', 'RRULE:FREQ=DAILY', 'EXDATE;TZID=Europe/Rome:20261220T090000', 'UID:r1@google.com', 'SUMMARY:RIPASSI - punti in scadenza', 'END:VEVENT',
 'BEGIN:VEVENT', 'DTSTART;TZID=Europe/Rome:20261222T170000', 'RECURRENCE-ID;TZID=Europe/Rome:20261222T090000', 'UID:r1@google.com', 'SUMMARY:RIPASSI - spostato', 'END:VEVENT'
]);
var R = ICS.eventi(rip, '2026-12-19', '2026-12-23');
t('ripetizione con EXDATE ed eccezione spostata', eq(R.map(function (e) { return e.start.dateTime + ' ' + e.summary; }), ['2026-12-19T09:00:00 RIPASSI - punti in scadenza', '2026-12-21T09:00:00 RIPASSI - punti in scadenza', '2026-12-22T17:00:00 RIPASSI - spostato']), R);

// --- dal file .ics al dati/calendario.js, con le regole di privacy di strumenti/calendario.js
var tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ics-')), f = path.join(tmp, 'cal.ics');
fs.writeFileSync(f, cal([
 'BEGIN:VEVENT', 'DTSTART:20261220T080000Z', 'UID:x1', 'SUMMARY:RECUPERO ATTIVO - numeri di ossidazione', 'DESCRIPTION:A libro chiuso.\\n\\nNota di Edoardo\\nESERCIZI DI QUESTO SLOT: D6 (p. 78) e Q2.4 (p. 81).', 'LOCATION:Cerbaia', 'END:VEVENT',
 'BEGIN:VEVENT', 'DTSTART:20261220T193000Z', 'UID:x2', 'SUMMARY:palestra', 'DESCRIPTION:con Nicco', 'END:VEVENT',
 'BEGIN:VEVENT', 'DTSTART:20261220T140000Z', 'UID:x3', 'SUMMARY:FISICA - Urti', 'END:VEVENT'
]));
var r = cp.spawnSync(process.execPath, [path.join(root, 'strumenti/calendario.js'), '2026-12-19', f], { encoding: 'utf8' });
global.window = global; var src = r.stdout; eval(src);
var D = global.CALENDARIO;
t('CLI legge il .ics', r.status === 0 && D && D.eventi.length === 2, r.stderr);
t('CLI: impegno di studio con fascia e voci', D && eq([D.eventi[0].fascia, D.eventi[0].tipo, D.eventi[0].voci], ['mattina', 'Recupero attivo', ['b2-Q2.4', 'b2-RA6']]), D && D.eventi[0]);
t('CLI: pomeriggio per le 15 italiane', D && D.eventi[1].fascia === 'pomeriggio' && D.eventi[1].materia === 'fisica');
t('CLI: niente eventi personali, luoghi, nomi né orari', !/palestra|nicco|cerbaia|edoardo|\d{2}:\d{2}:\d{2}"/i.test(src.replace(/"aggiornato": "[^"]*"/, '')));
fs.rmSync(tmp, { recursive: true, force: true });

console.log(ok + ' ok, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
