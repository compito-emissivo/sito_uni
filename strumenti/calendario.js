/* Calendario → pagina Oggi.
 * Legge gli eventi esportati da Google Calendar (JSON di list_events: {events:[{summary, description, start, end}]})
 * e scrive dati/calendario.js con i SOLI impegni di studio dei prossimi giorni e le voci del sito che citano.
 *
 *   node strumenti/calendario.js <oggi AAAA-MM-GG> <eventi.json | calendario.ics> [altri ...] > dati/calendario.js
 *
 * Ogni mattina lo lancia da solo il workflow .github/workflows/calendario.yml (GitHub Actions), che scarica
 * il calendario dall'indirizzo segreto iCal salvato nel secret CALENDARIO_ICAL: nessun intervento manuale.
 *
 * Il repository è pubblico: passano solo gli eventi con un titolo di studio riconosciuto (TIPI),
 * e del testo si pubblica solo il primo paragrafo, senza le frasi che contengono parole private (PRIVATO).
 * Le voci (Q, P, recupero attivo D<k> con pagina, D<N>.<m>) si pubblicano solo se esistono nel sito: mai inventate. */
(function (g) {
'use strict';

// prefisso del titolo -> [tipo mostrato, materia (null = chimica)]
var TIPI = [
 ['RECUPERO ATTIVO', 'Recupero attivo'], ['ESERCIZI/RIPASSI', 'Esercizi'], ['ESERCIZI', 'Esercizi'], ['RIPASSI', 'Ripasso'],
 ['REVISIONE', 'Revisione'], ['RIFACIMENTO', 'Rifacimento'], ['TEORIA', 'Teoria'], ['SIMULAZIONE', 'Simulazione'],
 ['CORREZIONE', 'Correzione'], ['CONTROLLO DI PRONTEZZA', 'Controllo di prontezza'],
 ['FISICA', 'Fisica', 'fisica'], ['ALGEBRA', 'Algebra lineare', 'algebra'], ['ANALISI', 'Analisi', 'analisi'], ['DISEGNO', 'Disegno tecnico', 'disegno'],
 ['CHIMICA', 'Chimica']
];
// parole che non devono mai finire nel sito pubblico (luoghi, persone, impegni personali)
var PRIVATO = /edoardo|cerbaia|viaggio|casa|nicco|poddo|palestra|overleaf|bollo|kymco|cena|compleanno|medico|dentista/i;
// righe di note che NON sono da fare oggi
// (le righe "DA RIVEDERE dalla sessione ..." sono intestazioni che descrivono la sessione passata, non compiti)
var SALTA = /^\s*[-•]?\s*(GI[AÀ]'?\s+SICUR|DOMANDE RIMANDATE|RIPASSI SUCCESSIVI|ERRORI RICORRENTI|DA RIVEDERE\b|AGGIUNTA dalla sessione)/i;

function pulisci(s) {
 // toglie le frasi (o le parentesi) con parole private
 s = String(s || '').replace(/\([^()]*\)/g, function (p) { return PRIVATO.test(p) ? '' : p; });
 return s.split(/(?<=[.!?:])\s+/).filter(function (f) { return !PRIVATO.test(f); }).join(' ').replace(/\s{2,}/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();
}

function tipoDi(summary) {
 var s = String(summary || '').trim(), up = s.toUpperCase();
 for (var i = 0; i < TIPI.length; i++) {
  var p = TIPI[i][0];
  if (up.indexOf(p) === 0 && (up.length === p.length || /[\s\-–:]/.test(up.charAt(p.length)))) {
   var resto = s.slice(p.length).replace(/^\s*[-–:]\s*/, '').trim();
   return { tipo: TIPI[i][1], materia: TIPI[i][2] || 'chimica', titolo: resto };
  }
 }
 return null;
}

function fascia(dt) {
 if (!dt || dt.length < 13) return 'giornata';
 var h = +dt.slice(11, 13);
 return h < 13 ? 'mattina' : h < 19 ? 'pomeriggio' : 'sera';
}

/* Catalogo dal registro SITO: voci esistenti, pagine del recupero attivo, dispense per blocco. */
function catalogo(SITO) {
 var c = { voci: {}, ra: [], disp: {}, blocchi: {} };
 var m = SITO.byMateria.chimica; if (!m) return c;
 m.blocchi.forEach(function (b) {
  c.blocchi[b.n] = b.id;
  b.voci.forEach(function (v) {
   c.voci[v.id] = 1;
   if (v.typ === 'ra') {
    var pp = String(v.pg || '').match(/\d+(?:\s*[–-]\s*\d+)?/);
    if (pp) { var a = pp[0].split(/\s*[–-]\s*/).map(Number); c.ra.push({ da: a[0], a: a[1] || a[0], blocco: b.id }); }
   }
  });
  b.dispense.forEach(function (d) { c.disp[d.id] = { blocco: b.id, nome: d.nome }; });
 });
 return c;
}

function bloccoDaPaginaRA(c, p) {
 var hit = c.ra.filter(function (r) { return p >= r.da && p <= r.a; }).map(function (r) { return r.blocco; });
 hit = hit.filter(function (x, i) { return hit.indexOf(x) === i; });
 return hit.length === 1 ? hit[0] : null;
}

/* Voci citate in un testo. Restituisce {voci, scartate}. */
function vociCitate(testo, c) {
 var out = [], scartate = [];
 var add = function (id, orig) { if (c.voci[id]) { if (out.indexOf(id) < 0) out.push(id); } else if (scartate.indexOf(orig) < 0) scartate.push(orig); };
 String(testo || '').split('\n').forEach(function (riga) {
  if (SALTA.test(riga)) return;
  // Q/P con eventuale intervallo: "Q2.5–Q2.9", "Q2.18-24"
  var re = /\b([QP])\s?(\d)\.(\d{1,2})(?!\d)(?:\s*[–-]\s*(?:[QP]\s?\d\.)?(\d{1,2})(?![\d.]))?/g, mm;
  while ((mm = re.exec(riga))) {
   var tipo = mm[1], n = mm[2], k0 = +mm[3], k1 = mm[4] ? +mm[4] : k0, dopo = riga.slice(re.lastIndex);
   if (k1 < k0 || k1 - k0 > 10) k1 = k0;
   for (var k = k0; k <= k1; k++) {
    var base = 'b' + n + '-' + tipo + n + '.' + k, lett = [];
    if (tipo === 'P' && k0 === k1) {
     // lettere dei sottopunti: "P1.1 c", "P1.3 a, b", "P2.1 a)", "P1.1 punto c". "a" ed "e" sono anche parole: solo se seguite da ) , ( : ; . o fine
     var ml = dopo.match(/^\s*(?:punto\s+)?([a-h])(\)?)((?:\s*,\s*[a-h]\)?|\s+e\s+[a-h]\)?)*)(?![a-zà-ù])(\s*\S?)/);
     if (ml) {
      var debole = /[ae]/.test(ml[1]) && !ml[2] && !ml[3] && !/^\s*([,;:.(]|$)/.test(ml[4]);
      if (!debole) lett = (ml[1] + ml[3]).match(/[a-h]/g);
     }
    }
    if (lett.length) lett.forEach(function (l) { add(base + l, tipo + n + '.' + k + ' ' + l); });
    else if (c.voci[base]) add(base, tipo + n + '.' + k);
    else {
     var sub = Object.keys(c.voci).filter(function (id) { return id.indexOf(base) === 0 && /^[a-h]$/.test(id.slice(base.length)); }).sort();
     if (sub.length) sub.forEach(function (id) { add(id); }); else add(base, tipo + n + '.' + k);
    }
   }
  }
  // domande teoriche del sito: D<N>.<m>
  var rd = /\bD(\d)\.(\d{1,2})(?!\d)/g;
  while ((mm = rd.exec(riga))) add('b' + mm[1] + '-D' + mm[1] + '.' + mm[2], 'D' + mm[1] + '.' + mm[2]);
  // recupero attivo: "D7 (p. 78)", "D6, D5, D3 (p. 78)"
  var rr = /\bD(\d{1,2})((?:\s*,\s*D\d{1,2})*)(?!\.\d)\s*\(pp?\.\s*(\d+)/g;
  while ((mm = rr.exec(riga))) {
   var b = bloccoDaPaginaRA(c, +mm[3]), nums = [mm[1]].concat((mm[2].match(/\d+/g) || []));
   nums.forEach(function (x) { if (b) add(b + '-RA' + x, 'D' + x + ' (p. ' + mm[3] + ')'); else scartate.push('D' + x + ' (p. ' + mm[3] + ')'); });
  }
 });
 return { voci: out, scartate: scartate };
}

function dispenseCitate(testo, c) {
 var out = [], re = /\bdispens[ae]\s+(\d+\s*[ab]?(?:\s*(?:\+|,|e)\s*\d+\s*[ab]?)*)/gi, mm;
 while ((mm = re.exec(testo || ''))) {
  (mm[1].match(/\d+\s*[ab]?/g) || []).forEach(function (x) {
   x = x.replace(/\s+/g, '');
   var id = c.disp['d' + x] ? 'd' + x : c.disp['d' + parseInt(x, 10)] ? 'd' + parseInt(x, 10) : null;
   if (id && out.indexOf(id) < 0) out.push(id);
  });
 }
 return out;
}

function blocchiCitati(testo, c, dispense) {
 var out = [], re = /\bblocc(?:o|hi)\s+(\d)(?:\s*(?:-|–|e|,)\s*(\d))?/gi, mm;
 var add = function (n) { var id = c.blocchi[n]; if (id && out.indexOf(id) < 0) out.push(id); };
 while ((mm = re.exec(testo || ''))) { var a = +mm[1], z = mm[2] ? +mm[2] : a; for (var n = a; n <= z; n++) add(n); }
 (dispense || []).forEach(function (d) { var b = c.disp[d].blocco; if (out.indexOf(b) < 0) out.push(b); });
 return out;
}

/* Testo da pubblicare: il primo paragrafo e le righe "ESERCIZI DI QUESTO SLOT", senza frasi private. */
function testoPubblico(desc) {
 var righe = String(desc || '').split('\n'), primo = [], extra = [];
 for (var i = 0; i < righe.length; i++) { if (!righe[i].trim()) break; if (i && (/^[A-ZÀ-Ù][A-ZÀ-Ù' \/]{4,}/.test(righe[i].trim()) || /^\s*[-•]/.test(righe[i]))) break; primo.push(righe[i].trim()); }
 righe.forEach(function (r) { if (/^ESERCIZI DI QUESTO SLOT:/i.test(r.trim())) extra.push(r.trim().replace(/^ESERCIZI DI QUESTO SLOT:\s*/i, 'Esercizi di questo slot: ')); });
 var t = pulisci(primo.concat(extra).join(' '));
 if (t.length > 500) t = t.slice(0, 500).replace(/\s+\S*$/, '') + '…';
 return t.charAt(0).toUpperCase() + t.slice(1);
}

function addGiorni(d, n) { var t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }

/* events: array di eventi Google; oggi: 'AAAA-MM-GG'; giorni: quanti giorni da oggi (compreso). */
function costruisci(events, SITO, oggi, giorni, adesso) {
 var c = catalogo(SITO), fine = addGiorni(oggi, giorni || 7), avvisi = [], visti = {};
 var ev = (events || []).map(function (e) {
  var s = e.start || {}, dt = s.dateTime || s.date || '', d = dt.slice(0, 10);
  if (!d || d < oggi || d >= fine) return null;
  var t = tipoDi(e.summary); if (!t) return null;
  var chiave = d + '|' + dt + '|' + e.summary; if (visti[chiave]) return null; visti[chiave] = 1;
  var testoTutto = (e.summary || '') + '\n' + (e.description || '');
  var r = t.materia === 'chimica' ? vociCitate(testoTutto, c) : { voci: [], scartate: [] };
  var disp = t.materia === 'chimica' ? dispenseCitate(testoTutto, c) : [];
  r.scartate.forEach(function (x) { avvisi.push(d + ' ' + pulisci(e.summary) + ': ' + x + ' non trovata nel sito'); });
  return {
   d: d, ord: dt, fascia: fascia(s.dateTime), tipo: t.tipo, materia: t.materia,
   titolo: (function (x) { return x.charAt(0).toUpperCase() + x.slice(1); })(pulisci(t.titolo)), testo: testoPubblico(e.description),
   voci: r.voci, dispense: disp, blocchi: t.materia === 'chimica' ? blocchiCitati(testoTutto, c, disp) : []
  };
 }).filter(Boolean).sort(function (a, b) { return a.ord < b.ord ? -1 : a.ord > b.ord ? 1 : 0; });
 ev.forEach(function (e) { delete e.ord; });
 return { dati: { aggiornato: adesso || new Date().toISOString(), da: oggi, a: addGiorni(fine, -1), eventi: ev }, avvisi: avvisi };
}

function scriviJS(dati) {
 return '/* Generato da strumenti/calendario.js: impegni di studio dal calendario (solo argomenti). Non modificare a mano. */\n' +
  'window.CALENDARIO = ' + JSON.stringify(dati, null, 1) + ';\n';
}

var API = { costruisci: costruisci, scriviJS: scriviJS, tipoDi: tipoDi, pulisci: pulisci, testoPubblico: testoPubblico, vociCitate: vociCitate, dispenseCitate: dispenseCitate, catalogo: catalogo, PRIVATO: PRIVATO };
if (typeof module !== 'undefined') module.exports = API;

if (typeof require !== 'undefined' && require.main === module) {
 var fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
 var args = process.argv.slice(2);
 if (args.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(args[0])) { console.error('uso: node strumenti/calendario.js AAAA-MM-GG eventi.json [...] > dati/calendario.js'); process.exit(2); }
 g.window = g;
 require(path.join(root, 'js/core/registro.js'));
 // carica materie e blocchi nell'ordine di index.html (solo i dati.js e materia.js)
 var html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), rs = /src="(materie\/[^"]*(?:materia|dati(?:_\d)?)\.js)"/g, mm;
 while ((mm = rs.exec(html))) require(path.join(root, mm[1]));
 var events = [];
 var ICS = require(path.join(__dirname, 'ics.js'));
 args.slice(1).forEach(function (f) {
  var txt = fs.readFileSync(f, 'utf8');
  // .ics (indirizzo segreto iCal di Google Calendar) oppure JSON di list_events
  if (/^\s*BEGIN:VCALENDAR/i.test(txt)) { events = events.concat(ICS.eventi(txt, args[0], addGiorni(args[0], 7))); return; }
  var j = JSON.parse(txt); events = events.concat(Array.isArray(j) ? j : j.events || []);
 });
 var r = costruisci(events, g.SITO, args[0], 7);
 r.avvisi.forEach(function (a) { console.error('AVVISO ' + a); });
 console.error(r.dati.eventi.length + ' impegni di studio dal ' + r.dati.da + ' al ' + r.dati.a);
 process.stdout.write(scriviJS(r.dati));
}
})(typeof window !== 'undefined' ? window : globalThis);
