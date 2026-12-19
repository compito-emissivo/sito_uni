/* Lettore di file iCalendar (.ics), come l'"indirizzo segreto in formato iCal" di Google Calendar.
 * Converte i VEVENT nello stesso formato di list_events usato da strumenti/calendario.js:
 *   {summary, description, start:{dateTime:'AAAA-MM-GGThh:mm:ss'} | {date:'AAAA-MM-GG'}}
 * Gli orari sono riportati all'ora locale di Europe/Rome (servono solo per mattina/pomeriggio/sera).
 * Ripetizioni: RRULE con FREQ DAILY/WEEKLY/MONTHLY/YEARLY, INTERVAL, COUNT, UNTIL, BYDAY (settimanale),
 * EXDATE ed eccezioni con RECURRENCE-ID. Gli eventi annullati (STATUS:CANCELLED) sono scartati. */
(function () {
'use strict';
var TZ = 'Europe/Rome';

function righe(testo) {
 // "unfolding": una riga che inizia con spazio o tab continua la precedente
 return String(testo || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n[ \t]/g, '').split('\n');
}

function testoICS(v) {
 return v.replace(/\\n/gi, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\');
}

function proprieta(riga) {
 // NOME;PARAM=..;PARAM="..":valore
 var i = 0, inQ = false;
 for (; i < riga.length; i++) { var ch = riga.charAt(i); if (ch === '"') inQ = !inQ; else if (ch === ':' && !inQ) break; }
 var testa = riga.slice(0, i), valore = riga.slice(i + 1), parti = testa.split(';'), param = {};
 parti.slice(1).forEach(function (p) { var k = p.indexOf('='); if (k > 0) param[p.slice(0, k).toUpperCase()] = p.slice(k + 1).replace(/^"|"$/g, ''); });
 return { nome: parti[0].toUpperCase(), param: param, valore: valore };
}

// ora locale di Europe/Rome per un istante UTC (in ms)
var fmt = null;
function localeDa(ms) {
 if (!fmt) fmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
 var p = {}; fmt.formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
 return p.year + '-' + p.month + '-' + p.day + 'T' + p.hour + ':' + p.minute + ':' + p.second;
}
// scarto in ms tra un'ora "da parete" in un fuso e UTC
function msDaLocale(s, tz) {
 var guess = Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), +s.slice(11, 13), +s.slice(14, 16), +s.slice(17, 19));
 var f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
 for (var k = 0; k < 2; k++) {
  var p = {}; f.formatToParts(new Date(guess)).forEach(function (x) { p[x.type] = x.value; });
  var vista = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  var orig = Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), +s.slice(11, 13), +s.slice(14, 16), +s.slice(17, 19));
  guess += orig - vista;
 }
 return guess;
}

/* Data/ora ICS -> {date} o {dateTime locale Europe/Rome}. */
function quando(valore, param) {
 var v = String(valore || '').trim();
 var m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
 if (!m) return null;
 var d = m[1] + '-' + m[2] + '-' + m[3];
 if (!m[4] || (param && param.VALUE === 'DATE')) return { date: d };
 var hms = d + 'T' + m[4] + ':' + m[5] + ':' + (m[6] || '00');
 if (m[7]) return { dateTime: localeDa(Date.parse(hms + 'Z')) };
 var tz = param && param.TZID;
 if (tz && tz !== TZ) { try { return { dateTime: localeDa(msDaLocale(hms, tz)) }; } catch (e) { /* fuso sconosciuto: ora così com'è */ } }
 return { dateTime: hms };
}

function chiaveQuando(q) { return q ? (q.dateTime || q.date) : ''; }

var GIORNI = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
function addGiorni(d, n) { var t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
function addMesi(d, n) {
 var y = +d.slice(0, 4), mo = +d.slice(5, 7) - 1 + n, g = +d.slice(8, 10);
 y += Math.floor(mo / 12); mo = ((mo % 12) + 12) % 12;
 var t = new Date(Date.UTC(y, mo, g, 12));
 return t.getUTCDate() === g ? t.toISOString().slice(0, 10) : null; // 31 di un mese corto: saltato, come da RFC 5545
}

/* Date (AAAA-MM-GG) delle ripetizioni di un evento che cadono in [da, a). */
function ripetizioni(rrule, inizio, da, a) {
 var r = {}; rrule.split(';').forEach(function (p) { var k = p.split('='); r[k[0].toUpperCase()] = k[1]; });
 var freq = r.FREQ, step = Math.max(1, +r.INTERVAL || 1), count = r.COUNT ? +r.COUNT : Infinity, until = null, out = [], n = 0;
 if (r.UNTIL) { var u = quando(r.UNTIL, {}); until = u && (u.dateTime || u.date).slice(0, 10); }
 var d0 = inizio.slice(0, 10), byday = r.BYDAY ? r.BYDAY.split(',').map(function (x) { return GIORNI[x.slice(-2)]; }) : null;
 var emetti = function (d) { if (until && d > until) return false; if (n >= count) return false; n++; if (d >= da && d < a) out.push(d); return true; };
 for (var i = 0; i < 5000; i++) {
  var base;
  if (freq === 'DAILY') base = addGiorni(d0, i * step);
  else if (freq === 'WEEKLY') base = addGiorni(d0, i * 7 * step);
  else if (freq === 'MONTHLY') base = addMesi(d0, i * step);
  else if (freq === 'YEARLY') base = addMesi(d0, i * 12 * step);
  else break;
  if (base === null) continue;
  if ((until && base > until) || n >= count || base >= a) {
   if (freq !== 'WEEKLY' || !byday) break;
  }
  if (freq === 'WEEKLY' && byday) {
   // tutti i giorni richiesti della settimana (che inizia il lunedì) di "base"
   var dow = new Date(base + 'T12:00:00Z').getUTCDay(), lun = addGiorni(base, -((dow + 6) % 7)), fine = false;
   for (var k = 0; k < 7 && !fine; k++) {
    var d = addGiorni(lun, k);
    if (d < d0 || byday.indexOf(new Date(d + 'T12:00:00Z').getUTCDay()) < 0) continue;
    if (!emetti(d)) fine = true;
   }
   if (fine || base >= a) break;
  } else if (!emetti(base)) break;
 }
 return out;
}

/* Testo .ics -> array di eventi nel formato di list_events, solo quelli che iniziano in [da, a). */
function eventi(testo, da, a) {
 var vev = [], cur = null, profondita = 0;
 righe(testo).forEach(function (riga) {
  if (!riga) return;
  var p = proprieta(riga);
  if (p.nome === 'BEGIN') { if (p.valore.toUpperCase() === 'VEVENT' && !cur) { cur = { exdate: [] }; profondita = 0; } else if (cur) profondita++; return; }
  if (p.nome === 'END') { if (cur && profondita) profondita--; else if (cur && p.valore.toUpperCase() === 'VEVENT') { vev.push(cur); cur = null; } return; }
  if (!cur || profondita) return; // ignora VALARM e altri blocchi annidati
  if (p.nome === 'SUMMARY') cur.summary = testoICS(p.valore);
  else if (p.nome === 'DESCRIPTION') cur.description = testoICS(p.valore);
  else if (p.nome === 'DTSTART') cur.start = quando(p.valore, p.param);
  else if (p.nome === 'UID') cur.uid = p.valore;
  else if (p.nome === 'STATUS') cur.status = p.valore.toUpperCase();
  else if (p.nome === 'RRULE') cur.rrule = p.valore;
  else if (p.nome === 'RECURRENCE-ID') cur.recid = quando(p.valore, p.param);
  else if (p.nome === 'EXDATE') p.valore.split(',').forEach(function (x) { var q = quando(x, p.param); if (q) cur.exdate.push(chiaveQuando(q)); });
 });
 // eccezioni (RECURRENCE-ID) che sostituiscono una singola ripetizione
 var sostituite = {};
 vev.forEach(function (e) { if (e.recid && e.uid) sostituite[e.uid + '|' + chiaveQuando(e.recid)] = 1; });
 var out = [];
 vev.forEach(function (e) {
  if (!e.start) return;
  var s = chiaveQuando(e.start);
  if (e.rrule && !e.recid) {
   var ora = e.start.dateTime ? e.start.dateTime.slice(10) : '';
   ripetizioni(e.rrule, s, da, a).forEach(function (d) {
    var k = d + ora;
    if (e.exdate.some(function (x) { return x === k || x === d; }) || sostituite[e.uid + '|' + k]) return;
    if (e.status === 'CANCELLED') return;
    out.push({ summary: e.summary || '', description: e.description || '', start: ora ? { dateTime: k } : { date: d } });
   });
   return;
  }
  if (e.status === 'CANCELLED') return;
  var d = s.slice(0, 10);
  if (d >= da && d < a) out.push({ summary: e.summary || '', description: e.description || '', start: e.start });
 });
 return out.sort(function (x, y) { var p = chiaveQuando(x.start), q = chiaveQuando(y.start); return p < q ? -1 : p > q ? 1 : 0; });
}

var API = { eventi: eventi, quando: quando, ripetizioni: ripetizioni, righe: righe };
if (typeof module !== 'undefined') module.exports = API;
})();
