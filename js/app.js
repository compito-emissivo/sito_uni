/* Interfaccia del sito. Legge i contenuti da SITO (registro.js) e usa RIPASSO (ripasso.js) per lo stato.
 * Navigazione con l'hash dell'indirizzo: #oggi, #m/<materia>, #m/<materia>/<blocco>/<vista>, #errori, #timer, #dati. */
(function () {
'use strict';
var R = RIPASSO, KEY = 'sito_uni_v1', OLDKEY = 'chimica_studio_v1';
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var fmt = function (s) { return s.slice(8, 10) + '/' + s.slice(5, 7); };
var TYPE = { u: 'Slide', ra: 'Recupero attivo', q: 'Pretest', p: 'Compito', d: 'Domanda aperta', ex: 'Esame' };
/* parole dell'interfaccia che dipendono dalla materia: valori di chimica, sostituibili con m.etichette in materia.js */
var ETICHETTE = { dispensa: 'dispensa', dispense: 'dispense', perArgomenti: 'per dispensa, in ordine', perTipo: 'per tipo: pretest, compiti, esami', studiato: 'Hai studiato questo argomento sulle slide e sugli appunti?' };
function et(m, k) { return m && m.etichette && m.etichette[k] !== undefined ? m.etichette[k] : ETICHETTE[k]; }
function tipoNome(m, typ) { return m && m.etichette && m.etichette.tipi && m.etichette.tipi[typ] || TYPE[typ]; }

/* ---------- stato salvato ---------- */
var S;
function load() {
 try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
 if (!S) {
  // primo avvio: porta con sé i progressi della vecchia pagina chimica_studio, se presenti
  var old = null; try { old = JSON.parse(localStorage.getItem(OLDKEY) || 'null'); } catch (e) {}
  S = old ? R.importa(old) : R.nuovo();
  save();
 }
}
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

/* ---------- indici delle voci ---------- */
var VOCI = [], BYKEY = {};
function indicizza() {
 VOCI = []; BYKEY = {};
 SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) {
  SITO.vociBlocco(b).forEach(function (v) { v.key = SITO.key(m.id, v.id); VOCI.push(v); BYKEY[v.key] = v; });
 }); });
}
function bloccoDi(v) { return SITO.byMateria[v.materia].blocchi.filter(function (b) { return b.id === v.blocco; })[0]; }
function keysBlocco(m, b) { return SITO.vociBlocco(b).map(function (v) { return SITO.key(m.id, v.id); }); }
function keysDisp(m, b, d) {
 var out = [];
 d.unita.forEach(function (u) {
  out.push(SITO.key(m.id, SITO.unitId(b.id, u.id)));
  b.voci.forEach(function (v) { if (v.u === u.id) out.push(SITO.key(m.id, v.id)); });
 });
 return out;
}

/* ---------- navigazione ---------- */
var route = ['oggi'], SEL = {}, VIS_TOOL = null, DEEP = null, ULTIMA = null;
function parse() { var h = location.hash.replace(/^#\/?/, ''); route = h ? h.split('/') : ['oggi']; }
function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }

/* ---------- pezzi riusabili ---------- */
function tag(k) {
 var it = S.items[k]; if (!it || !it.s) return '';
 if (it.s === 'ok') return '<span class="tag ok">sicura</span>';
 return '<span class="tag rv">da rivedere · ritorno ' + (it.stage + 1) + '/' + R.INTERVALS.length + ' · ' + (it.due <= R.today() ? 'oggi/scaduta' : fmt(it.due)) + '</span>';
}
function btns(k) {
 var it = S.items[k] || {};
 return '<button class="b ok ' + (it.s === 'ok' ? 'on' : '') + '" onclick="App.mark(\'' + k + '\',\'ok\')">✓ Sicura</button>' +
  '<button class="b rv ' + (it.s === 'rv' ? 'on' : '') + '" onclick="App.mark(\'' + k + '\',\'rv\')">? Da rivedere</button>' +
  '<button class="b" onclick="App.mark(\'' + k + '\',\'reset\')" title="Azzera la valutazione" aria-label="Azzera la valutazione">↺</button>';
}
/* Lettera davanti a un'opzione che non ce l'ha già ("a) ..."): il verdetto cita la lettera */
function opzione(o, i) { return (/^[a-e]\) /.test(o) ? '' : 'abcde'[i] + ') ') + SITO.testo(o); }
/* Spiegazione di un quiz (dopo la risposta) e risposta svolta di una domanda aperta (coperta finché non la si apre) */
function spiega(b, id) {
 var q = b.quesiti[id], t = [q.f, b.risposte[id]].filter(Boolean).join('\n');
 return t ? '<div class="spiega"><b>Spiegazione</b>' + SITO.testo(t.charAt(0).toUpperCase() + t.slice(1)) + '</div>' : '';
}
function svolta(b, id, k) {
 var r = b.risposte[id];
 return r ? '<details class="sol" data-k="sol-' + k + '"><summary>Mostra la risposta <i aria-hidden="true">▸</i></summary><div class="spiega">' + SITO.testo(r) + '</div></details>' : '';
}
function corpo(v) {
 var b = bloccoDi(v), q = b.quesiti[v.id], tx = b.testi[v.id], k = v.key;
 if (tx) return '<div class="ex">' + SITO.testo(tx.t) + '<div class="pg" style="margin-top:6px">Risposta aperta: rispondi a libro chiuso' + (b.risposte[v.id] ? ', confronta con la risposta svolta e valuta tu' : ', poi valuta tu') + ' con i pulsanti qui sotto.</div>' + svolta(b, v.id, k) + '</div>';
 if (!q) return '';
 var s = SEL[k], fatto = s !== undefined && q.a !== null, h = '<div class="ex">' + SITO.testo(q.t) + '<div class="opts">';
 q.o.forEach(function (o, i) {
  var c = 'opt';
  if (fatto) { if (i === q.a) c += ' good'; else if (i === s) c += ' bad'; } else if (s === i) c += ' sel';
  h += '<button class="' + c + '" ' + (fatto ? 'disabled' : '') + ' onclick="App.answer(\'' + k + '\',' + i + ')">' + opzione(o, i) + '</button>';
 });
 h += '</div>';
 if (q.a === null) h += '<div class="warn">Correzione non attivata: ' + SITO.testo(q.f || '') + '. Rispondi a mente e valuta tu.</div>' + svolta(b, v.id, k);
 else if (fatto) {
  var ok = s === q.a;
  h += '<div class="fb ' + (ok ? 'okk' : 'no') + '">' + (ok ? '✅ Corretta' : '❌ Sbagliata · risposta giusta: ' + 'abcde'[q.a] + ')') + '</div><button class="b" onclick="App.retry(\'' + k + '\')">Riprova</button>';
  h += spiega(b, v.id);
 }
 return h + '</div>';
}
/* ---------- lezioni: etichetta e filtro (SITO.lezioni in registro.js) ---------- */
var KLEZ = 'sito_uni_solo_lezione';
function soloLez(m) { return !!m.lezioni && localStorage.getItem(KLEZ + '_' + m.id) === '1'; }
function tagLez(v) {
 var x = SITO.aLezione(v); if (!x) return '';
 if (x.fatto === 'si') {
  var dd = x.date.map(fmt).join(', '), L = SITO.byMateria[v.materia].lezioni, t = (v.typ === 'l' ? 'Tema svolto in aula il ' : v.typ === 'u' ? 'Trattato a lezione: ' : 'Fatto a lezione il ') + dd + (x.p ? ' · ' + L.fonte + ', p. ' + x.p : '') + (x.avviso ? ' · ' + x.avviso : '');
  return '<span class="tag lez" title="' + esc(t) + '"><span aria-hidden="true">🎓</span> a lezione ' + dd + (x.avviso ? ' (?)' : '') + '</span> ';
 }
 return x.fatto === 'no' ? '<span class="tag nolez" title="Non compare nelle lezioni registrate: resta qui perché viene dagli appunti, dalle schede o dai compiti">non fatto a lezione</span> ' : '';
}
/* con il filtro attivo restano gli argomenti trattati, le loro domande di teoria e gli esercizi svolti in aula */
function passaLez(m, v) { if (!soloLez(m)) return true; var x = SITO.aLezione(v); return x.fatto === 'si' || x.fatto === 'tema'; }
function filtroLez(m, voci) {
 if (!m.lezioni) return '';
 var n = voci.filter(function (v) { var x = SITO.aLezione(v); return x.fatto === 'si' || x.fatto === 'tema'; }).length, on = soloLez(m);
 if (!n) return '';
 var p = function (att, val, txt) { return '<button class="pill' + (att ? ' on' : '') + '" aria-pressed="' + att + '" onclick="App.lezFiltro(\'' + m.id + '\',' + val + ')">' + txt + '</button>'; };
 return '<div class="filtro-lez">' + p(!on, 0, 'Tutto (' + voci.length + ')') + ' ' + p(on, 1, '🎓 Solo fatto a lezione (' + n + ')') + '</div>';
}
function vLezioni(m) {
 var L = m.lezioni; if (!L) return '';
 var dove = {}; m.blocchi.forEach(function (b) { b.dispense.forEach(function (d) { d.unita.forEach(function (u) { dove[u.id] = { b: b, u: u }; }); }); });
 return '<div class="card"><details data-k="lezioni-' + m.id + '"><summary><h2 style="display:inline">▸ 🎓 Lezione per lezione</h2> <span class="pg">(' + L.lezioni.length + ')</span></summary><div class="mu" style="margin:6px 0">' + esc(L.nota) + ' <a href="' + esc(L.url) + '" target="_blank" rel="noopener">' + esc(L.fonte) + '</a>.</div>' +
  L.lezioni.map(function (x) {
   return '<div class="row"><div class="lab"><b>' + fmt(x.d) + '</b> · ' + esc(x.t) + ' <span class="pg">libro p. ' + x.p + '</span>' + (x.u.length ? '<div class="unita-lez">' + x.u.map(function (id) { var y = dove[id]; return '<a href="#m/' + m.id + '/' + y.b.id + '/disp/' + id + '">Blocco ' + y.b.n + ': ' + esc(y.u.nome.replace(/^\d+ · /, '')) + '</a>'; }).join('') + '</div>' : '') + '</div></div>';
  }).join('') + '</details></div>';
}
function row(v, first, showType) {
 var b = bloccoDi(v), q = b.quesiti[v.id], has = q || b.testi[v.id];
 var lab = '<div class="lab"><b>' + esc(v.label) + '</b> <span class="pg">' + [showType ? tipoNome(SITO.byMateria[b.materia], v.typ) : '', esc(v.pg || '')].filter(Boolean).join(' · ') + '</span><br>' + tagLez(v) + tag(v.key) + '</div>';
 if (!has) return '<div class="row ' + (first ? 'first' : '') + '">' + lab + btns(v.key) + '</div>';
 // la valutazione sta dentro: prima si legge e si risponde, poi si segna com'è andata
 return '<details class="voce' + (first ? ' first' : '') + '" data-k="' + v.key + '"><summary><div class="row first">' + lab + '<span class="apri">' + (q ? 'Rispondi' : 'Apri') + ' <i aria-hidden="true">▸</i></span></div></summary>' +
  '<div class="dentro">' + corpo(v) + '<div class="val"><span class="pg">Com\'è andata?</span> ' + btns(v.key) + '</div></div></details>';
}
function tagStato(k) { return tag(k) || '<span class="tag">da fare</span>'; }
function sumHTML(keys) {
 var s = R.riepilogo(S, keys);
 return '<div class="bar"><i style="width:' + (s.n ? 100 * s.ok / s.n : 0) + '%"></i></div><div class="mu">' + s.ok + ' sicure · ' + s.rv + ' da rivedere · ' + s.nv + ' da fare <span class="pg">(su ' + s.n + ')</span></div>';
}
function giorni(m) { return m.esame ? R.dn(m.esame) - R.dn(R.today()) : null; }
function prova(m) { return m.prova || 'esame'; } // es. '1° compitino' per Algebra
function cdText(m) {
 var d = giorni(m); if (d === null) return '';
 var p = prova(m), P = p.charAt(0).toUpperCase() + p.slice(1);
 var data = new Date(m.esame + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
 return d > 0 ? P + ' ' + data + ' · mancano ' + d + ' giorni' : d === 0 ? 'Oggi è il giorno: in bocca al lupo!' : P + ' passato';
}

function cdBreve(m) {
 var d = giorni(m), p = esc(prova(m)), data = new Date(m.esame + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
 if (d > 1) return esc(m.nome) + ' · ' + p + ' tra <b>' + d + ' giorni</b> <span class="pg">(' + esc(data) + ')</span>';
 if (d === 1) return esc(m.nome) + ' · ' + p + ' <b>domani</b>';
 return esc(m.nome) + ' · <b>' + p + ' oggi</b>: in bocca al lupo!';
}
/* ---------- impegni dal calendario (dati/calendario.js) ---------- */
function linkBlocchi(e) {
 var m = SITO.byMateria[e.materia]; if (!m) return '';
 var L = [];
 (e.dispense || []).forEach(function (did) { m.blocchi.forEach(function (b) { b.dispense.forEach(function (d) { if (d.id === did) L.push('<a class="pill" href="#m/' + m.id + '/' + b.id + '/disp">' + esc(d.nome.split(' – ')[0]) + '</a>'); }); }); });
 (e.blocchi || []).forEach(function (bid) { m.blocchi.forEach(function (b) { if (b.id === bid) L.push('<a class="pill" href="#m/' + m.id + '/' + b.id + '/tipo">Blocco ' + b.n + ' · esercizi</a>'); }); });
 return L.length ? '<div class="sub" style="margin:6px 0 2px">' + L.join('') + '</div>' : '';
}
function impegno(e, conVoci) {
 var noto = SITO.byMateria[e.materia], voci = (e.voci || []).map(function (id) { return BYKEY[SITO.key(e.materia, id)]; }).filter(Boolean);
 var h = '<div class="row first" style="border-top:1px solid var(--bd)"><div class="lab"><span class="tag">' + esc(e.fascia) + '</span> <b>' + esc(e.tipo) + '</b>' + (e.titolo ? ' · ' + esc(e.titolo) : '') +
  (noto ? '' : ' <span class="pg">(materia non ancora nel sito)</span>') + (e.testo ? '<div class="pg" style="margin-top:4px">' + esc(e.testo) + '</div>' : '') + '</div></div>';
 if (!conVoci) return h;
 h += linkBlocchi(e);
 if (voci.length) h += '<details class="ind" data-k="cal-' + esc(e.d + '-' + e.fascia + '-' + e.tipo) + '"><summary class="mu">▸ Domande segnate in calendario (' + voci.length + '): ' + voci.map(function (v) { return esc(v.label.replace('Recupero attivo – domanda ', 'RA ')); }).join(', ') + '</summary>' + voci.map(function (v, i) { return row(v, i === 0, true); }).join('') + '</details>';
 return h;
}
function vCalendario() {
 var C = window.CALENDARIO; if (!C || !C.eventi) return '';
 var t = R.today(), oggi = C.eventi.filter(function (e) { return e.d === t; }), dopo = C.eventi.filter(function (e) { return e.d > t; });
 var agg = C.aggiornato ? new Date(C.aggiornato).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '?';
 var h = '<div class="card"><h2>In programma oggi (' + oggi.length + ')</h2><div class="pg">Dal calendario · aggiornato ' + esc(agg) + (t > C.a ? ' · <span style="color:var(--rv)">dati vecchi: il calendario non copre oggi</span>' : '') + '</div>' +
  (oggi.length ? oggi.map(function (e) { return impegno(e, true); }).join('') : '<div class="mu" style="margin-top:6px">Nessun impegno di studio in calendario per oggi.</div>') + '</div>';
 if (dopo.length) {
  var giorni = []; dopo.forEach(function (e) { if (giorni.indexOf(e.d) < 0) giorni.push(e.d); });
  h += '<div class="card"><details data-k="cal-prossimi"><summary><h2 style="display:inline">▸ Prossimi giorni in calendario</h2></summary>' + giorni.map(function (d) {
   var label = new Date(d + 'T12:00:00Z').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
   return '<div style="margin-top:10px"><b>' + esc(label) + '</b></div>' + dopo.filter(function (e) { return e.d === d; }).map(function (e) { return impegno(e, false) + ((e.voci || []).length ? '<div class="pg">Domande: ' + e.voci.map(function (id) { var v = BYKEY[SITO.key(e.materia, id)]; return v ? esc(v.label) : ''; }).filter(Boolean).join(', ') + '</div>' : ''); }).join('');
  }).join('') + '</details></div>';
 }
 return h;
}

/* ---------- viste ---------- */
function vOggi() {
 var t = R.today();
 var rvs = VOCI.filter(function (v) { var it = S.items[v.key]; return it && it.s === 'rv'; });
 // in scadenza: prima la materia con l'esame più vicino, poi la data di ritorno
 var pri = function (v) { var d = giorni(SITO.byMateria[v.materia]); return d === null || d < 0 ? 9999 : d; };
 var due = rvs.filter(function (v) { return S.items[v.key].due <= t; }).sort(function (a, b) { return pri(a) - pri(b) || S.items[a.key].due.localeCompare(S.items[b.key].due); });
 var fut = rvs.filter(function (v) { return S.items[v.key].due > t; }).sort(function (a, b) { return S.items[a.key].due.localeCompare(S.items[b.key].due); });
 var multi = SITO.materie.length > 1;
 var lab = function (v, i) { return (multi ? '<div class="pg">' + esc(SITO.byMateria[v.materia].nome) + '</div>' : '') + row(v, i === 0, true); };
 var h = vHero(due.length);
 if (due.length) h += '<div class="card" id="rivedere"><h2>Da rivedere oggi (' + due.length + ')</h2><div class="mu" style="margin-bottom:4px">Apri ogni voce, rispondi a libro chiuso e segna com\'è andata.</div>' + due.map(lab).join('') + '</div>';
 h += vCalendario() + SITO.materie.map(vPiano).join('');
 if (fut.length) h += '<div class="card"><details data-k="oggi-arrivo"><summary><h2 style="display:inline">▸ In ripasso nei prossimi giorni (' + fut.length + ')</h2></summary>' + fut.map(lab).join('') + '</details></div>';
 h += '<div class="card"><details data-k="oggi-chiusura"><summary><h2 style="display:inline">▸ Chiusura sessione</h2></summary><div class="mu">A fine sessione: cosa è sicuro, cosa è da rivedere, errori ricorrenti.</div><button class="b" onclick="App.chiusura()">Genera riga di chiusura</button><pre id="chiu" style="white-space:pre-wrap"></pre></details></div>';
 return h;
}
/* primo argomento del blocco con qualcosa ancora da fare (in ordine di dispensa) */
function prossimaUnita(m, b) {
 var out = null;
 b.dispense.forEach(function (d) { d.unita.forEach(function (u) {
  if (out) return;
  var ks = [SITO.key(m.id, SITO.unitId(b.id, u.id))].concat(b.voci.filter(function (v) { return v.u === u.id; }).map(function (v) { return SITO.key(m.id, v.id); }));
  if (ks.some(function (k) { var it = S.items[k]; return !it || it.s !== 'ok'; })) out = u;
 }); });
 return out;
}
/* riquadro in cima a Oggi: cosa fare adesso, in tre pulsanti */
function vHero(nDue) {
 var t = R.today(), C = window.CALENDARIO;
 var m = SITO.materie.filter(function (x) { var d = giorni(x); return d !== null && d >= 0; }).sort(function (a, b) { return giorni(a) - giorni(b); })[0] || SITO.materie[0];
 var P = m && m.esame ? PUNTI.piano(S, m.blocchi.map(function (b) { return { id: b.id, n: b.n, titolo: b.titolo, keys: keysBlocco(m, b) }; }), m.esame, t) : null;
 var b = P && P.oggi ? m.blocchi.filter(function (x) { return x.id === P.oggi; })[0] : null;
 var x = b ? P.blocchi.filter(function (y) { return y.id === b.id; })[0] : null;
 var ev = C && C.eventi ? C.eventi.filter(function (e) { return e.d === t; }) : [];
 var titolo = b ? 'Oggi: ' + esc(b.titolo) : P && P.fase === 'esame' ? 'Oggi è ' + (m.prova ? 'il ' + esc(m.prova) : 'l\'esame') + ': in bocca al lupo!' : P && P.fase === 'finale' ? 'Oggi: ripasso finale' : 'Oggi';
 var sotto = [];
 if (ev.length) sotto.push('Dal calendario: ' + ev.map(function (e) { return esc(e.tipo) + ' (' + esc(e.fascia) + ')'; }).join(' · '));
 if (x && x.mancano) sotto.push('Obiettivo del piano: circa ' + Math.ceil(x.mancano / x.giorni) + ' voci al giorno su questo blocco' + (x.da !== x.a ? ' (fino a ' + esc(giornoIt(x.a)) + ')' : '') + '.');
 else if (P && P.fase === 'finale') sotto.push('Chiudi i ripassi in scadenza e lavora sui punti deboli.');
 var az = [];
 if (b) {
  var u = prossimaUnita(m, b), fatte = x.voci - x.mancano;
  az.push('<a class="az pri" href="#m/' + m.id + '/' + b.id + '/disp' + (u ? '/' + u.id : '') + '"><span class="t">▶ ' + (fatte ? 'Riprendi' : 'Inizia') + ' il Blocco ' + b.n + '</span><span class="s">' + fatte + ' su ' + x.voci + ' sicure' + (u ? ' · prossimo: ' + esc(u.nome.replace(/^\d+ · /, '')) : '') + '</span></a>');
 } else az.push('<a class="az pri" href="#punti"><span class="t">▶ Punti deboli</span><span class="s">gli argomenti dove sbagli di più</span></a>');
 az.push(nDue ? '<button class="az" onclick="App.vaiA(\'rivedere\')"><span class="t">↻ Da rivedere oggi: ' + nDue + '</span><span class="s">ripassi in scadenza, qui sotto</span></button>' : '<div class="az spento"><span class="t">✓ Nessun ripasso in scadenza</span><span class="s">i "da rivedere" tornano qui quando scadono</span></div>');
 az.push('<a class="az" href="#rapido"><span class="t">⚡ Ripasso rapido</span><span class="s">domande una alla volta, corrette dal sito</span></a>');
 return '<div class="card hero2"><h2>' + titolo + '</h2>' + (sotto.length ? '<div class="sotto">' + sotto.join('<br>') + '</div>' : '') + '<div class="azioni">' + az.join('') + '</div></div>';
}
/* ---------- conto alla rovescia, piano e punti deboli (js/core/punti.js) ---------- */
var giornoIt = function (s) { return new Date(s + 'T12:00:00Z').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }); };
function vPiano(m) {
 if (!m.esame) return '';
 var t = R.today(), C = window.CALENDARIO;
 var P = PUNTI.piano(S, m.blocchi.map(function (b) { return { id: b.id, n: b.n, titolo: b.titolo, keys: keysBlocco(m, b) }; }), m.esame, t);
 var fasi = {
  studio: 'Servono circa <b>' + P.alGiorno + ' voci al giorno</b> (argomenti ed esercizi: ' + P.mancano + ' non ancora sicure in ' + P.giorniStudio + ' giorni). Dal ' + esc(giornoIt(P.ultimoInizio)) + ' solo ripasso finale: un nuovo "da rivedere" non farebbe in tempo a chiudere i suoi ritorni (' + R.INTERVALS.join('+') + ' giorni).',
  finale: 'Fase di ripasso finale: chiudi i "da rivedere" in scadenza e ripassa i punti deboli; ' + P.mancano + ' voci non ancora sicure.',
  esame: 'Oggi è ' + (m.prova ? 'il ' + esc(m.prova) : 'l\'esame') + ': in bocca al lupo!', passato: m.prova ? esc(m.prova.charAt(0).toUpperCase() + m.prova.slice(1)) + ' passato.' : 'Esame passato.'
 };
 var h = '<div class="card"><h2>' + (SITO.materie.length > 1 ? esc(m.nome) + ' · ' : '') + (m.prova ? 'Il piano fino al ' + esc(m.prova) : 'Il piano fino all\'esame') + (P.giorni > 0 ? ' <span class="pg">(' + P.giorni + ' giorni)</span>' : '') + '</h2><div class="mu">' + (P.mancano || P.fase !== 'studio' ? fasi[P.fase] : 'Tutte le voci sono sicure: tieni vivi i ritorni in scadenza.') + '</div><div class="piano">';
 P.blocchi.forEach(function (x) {
  var b = m.blocchi.filter(function (y) { return y.id === x.id; })[0], ses = PUNTI.sessioni(C, SITO, m.id, x.id, t), qui = P.oggi === x.id;
  var s = R.riepilogo(S, keysBlocco(m, b));
  var quando = x.mancano === 0 ? 'completo' : x.da ? (qui ? '<b class="oggi-t">oggi</b> · ' : '') + esc(x.da === x.a ? giornoIt(x.da) : giornoIt(x.da) + ' → ' + giornoIt(x.a)) + ' · ~' + Math.ceil(x.mancano / x.giorni) + ' al giorno' : '';
  h += '<div class="riga-p' + (qui ? ' qui' : '') + '"><div class="nm"><a href="#m/' + m.id + '/' + b.id + '">' + esc(b.titolo) + '</a><span class="pg">' + quando + (ses ? ' · in calendario: ' + ses + (ses === 1 ? ' sessione' : ' sessioni') : '') + '</span></div>' +
   '<div class="bar" title="' + s.ok + ' sicure su ' + s.n + '"><i style="width:' + (s.n ? 100 * s.ok / s.n : 0) + '%"></i></div>' +
   '<div class="st">' + s.ok + '/' + s.n + ' sicure' + (s.rv ? ' · <span style="color:var(--rv)">' + s.rv + ' da rivedere</span>' : '') + '</div></div>';
 });
 h += '</div>';
 var deboli = PUNTI.argomenti(SITO, S, m.id).filter(function (a) { return a.stat.tentativi; }).slice(0, 3);
 if (deboli.length) h += '<div style="margin-top:12px"><b>Punti deboli</b> ' + deboli.map(function (a) { return '<a class="pill" href="#punti">' + esc(a.nome.split(' – ')[1] || a.nome) + ' · ' + Math.round(100 * a.stat.quota) + '% sbagli</a>'; }).join(' ') + '</div>';
 return h + '</div>';
}
function quotaBar(q) { return '<div class="bar"><i style="width:' + Math.round(100 * (q || 0)) + '%;background:var(--rv)"></i></div>'; }
function statTxt(o) { return o.tentativi ? o.sbagli + ' sbagli su ' + o.tentativi + ' tentativi (' + Math.round(100 * o.quota) + '%)' + (o.aperte ? ' · ' + o.aperte + ' ancora da rivedere' : '') + ' · voci provate: ' + o.provate + ' su ' + o.n : 'mai provato · ' + o.n + ' voci'; }
function vPunti() {
 var t = R.today(), h = '<div class="card"><h2>Punti deboli</h2><div class="mu">Per ogni argomento contano i quiz sbagliati, le voci segnate "da rivedere" e gli errori negli strumenti interattivi, contro le risposte giuste e le voci segnate "sicura". In cima c\'è dove hai più voci aperte e la quota di sbagli più alta; sotto ogni argomento, gli esercizi da fare adesso (prima i ripassi scaduti, poi quelli mai provati).</div></div>';
 SITO.materie.forEach(function (m) {
  var A = PUNTI.argomenti(SITO, S, m.id), prov = A.filter(function (a) { return a.stat.tentativi; }), mai = A.filter(function (a) { return !a.stat.tentativi; });
  if (SITO.materie.length > 1) h += '<h2 style="margin:18px 0 8px">' + esc(m.nome) + '</h2>';
  if (!prov.length) h += '<div class="card"><div class="mu">Ancora nessun dato per ' + esc(m.nome) + ': rispondi ai quesiti o segna le voci "sicura"/"da rivedere" e qui comparirà la mappa.</div></div>';
  prov.forEach(function (a, i) {
   var b = m.blocchi.filter(function (x) { return x.id === a.blocco; })[0];
   var uDeb = a.unita.filter(function (u) { return u.stat.tentativi; }).slice(0, 3);
   var prop = PUNTI.proposti(S, a.keys, function (k) { return BYKEY[k]; }, t, 6).map(function (k) { return BYKEY[k]; });
   h += '<div class="card"><details data-k="punti-' + a.dispensa + '"' + (i < 3 ? ' open' : '') + '><summary><b>' + (i + 1) + '. ' + esc(a.nome) + '</b> <span class="pg">Blocco ' + a.n + '</span>' + quotaBar(a.stat.quota) + '<div class="pg">' + esc(statTxt(a.stat)) + '</div></summary>';
   h += '<div class="ind"><div class="pg" style="margin-top:6px">Argomenti più deboli:</div>' + uDeb.map(function (u) { return '<div style="margin-top:4px"><b>' + esc(u.nome) + '</b> <span class="pg">' + esc(u.rif || '') + ' · ' + esc(statTxt(u.stat)) + '</span>' + toolBtns(b, u.id) + '</div>'; }).join('');
   h += '<div class="pg" style="margin-top:8px">Esercizi proposti (' + prop.length + '):</div>' + (prop.length ? prop.map(function (v, j) { return row(v, j === 0, true); }).join('') : '<div class="mu">Tutte le voci di questa ' + et(SITO.byMateria[a.materia], 'dispensa') + ' sono sicure.</div>') +
    '<div style="margin-top:6px"><a class="pill" href="#m/' + m.id + '/' + a.blocco + '/disp">Apri il blocco</a></div></div></details></div>';
  });
  if (mai.length) h += '<div class="card"><h2>Mai provati (' + mai.length + ')</h2><div class="mu">Nessuna risposta registrata: non si può dire se sono punti deboli.</div>' + mai.map(function (a) { return '<a class="pill" href="#m/' + m.id + '/' + a.blocco + '/disp">' + esc(a.nome) + '</a>'; }).join(' ') + '</div>';
 });
 return h;
}
function vMateria(m) {
 var h = '<div class="card"><h2>' + esc(m.nome) + '</h2><div class="mu">' + esc(cdText(m)) + '</div>' + (m.fonte ? '<div class="pg" style="margin-top:4px">' + esc(m.fonte) + '</div>' : '') + '</div><div class="card"><h2>Blocchi</h2><div class="piano">';
 // blocchi previsti dal piano (anche in preparazione) più quelli già caricati che il piano non nomina (simulatori, ...)
 var piano = (m.piano || []).slice();
 m.blocchi.forEach(function (b) { if (!piano.some(function (p) { return p[0] === b.n; })) piano.push([b.n, b.titolo.replace(/^Blocco \d+\s*[–·-]\s*/, '')]); });
 piano.sort(function (x, y) { return x[0] - y[0]; }).forEach(function (p) {
  var b = m.blocchi.filter(function (x) { return x.n === p[0]; })[0];
  if (!b) { h += '<div class="riga-p"><div class="nm"><b>Blocco ' + p[0] + ' · ' + esc(p[1]) + '</b> <span class="tag">in preparazione</span></div></div>'; return; }
  var s = R.riepilogo(S, keysBlocco(m, b)), nl = strumentiDi(b).length;
  h += '<div class="riga-p"><div class="nm"><a href="#m/' + m.id + '/' + b.id + '">Blocco ' + p[0] + ' · ' + esc(p[1]) + '</a><span class="pg">' + b.dispense.length + ' ' + et(m, b.dispense.length === 1 ? 'dispensa' : 'dispense') + (nl ? ' · 🔬 ' + nl + (nl === 1 ? ' laboratorio' : ' laboratori') : '') + '</span></div>' +
   '<div class="bar"><i style="width:' + (s.n ? 100 * s.ok / s.n : 0) + '%"></i></div><div class="st">' + s.ok + '/' + s.n + ' sicure' + (s.rv ? ' · <span style="color:var(--rv)">' + s.rv + ' da rivedere</span>' : '') + '</div></div>';
 });
 return h + '</div></div>' + vLezioni(m);
}
function moduli(b) { return [].concat(b.atlante || []).map(function (n) { return window[n]; }).filter(Boolean); }
function toolBtns(b, u) {
 var T = [];
 moduli(b).forEach(function (A) { A.tools.forEach(function (t) { if (!t.nascosto && t.units.indexOf(u) >= 0) T.push(t); }); });
 return T.length ? '<div style="padding:6px 0">' + T.map(function (t) { return '<button class="b" onclick="App.openAtlas(\'' + b.materia + '\',\'' + b.id + '\',\'' + t.id + '\')">🔬 ' + esc(t.title) + '</button>'; }).join(' ') + '</div>' : '';
}
function strumentiDi(b, u) {
 var T = [];
 moduli(b).forEach(function (A) { A.tools.forEach(function (t) { if (!t.nascosto && (!u || t.units.indexOf(u) >= 0)) T.push(t); }); });
 return T;
}
function vBlocco(m, b, sub) {
 sub = sub || 'disp';
 var A = moduli(b).length, voci = SITO.vociBlocco(b).map(function (v) { v.key = SITO.key(m.id, v.id); return v; });
 var vb = function (id) { return BYKEY[SITO.key(m.id, id)]; };
 var base = '#m/' + m.id + '/' + b.id + '/';
 var nomeU = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { nomeU[u.id] = u.nome.replace(/^\d+ · /, ''); }); });
 var h = '<div class="testa"><div class="crumb"><a href="#m/' + m.id + '">' + esc(m.nome) + '</a> › Blocco ' + b.n + '</div><h1 class="tit">' + esc(b.titolo.replace(/^Blocco \d+\s*[–·-]\s*/, '')) + '</h1>' + sumHTML(voci.map(function (v) { return v.key; })) +
  (b.nota ? '<details class="note" data-k="note-' + b.id + '"><summary class="pg">ⓘ Note sulle fonti</summary><div class="mu">' + esc(b.nota) + '</div></details>' : '') + '</div>';
 var tab = function (id, ico, nome, desc) { return '<a class="' + (sub === id ? 'on' : '') + '"' + (sub === id ? ' aria-current="page"' : '') + ' href="' + base + id + '"><span aria-hidden="true">' + ico + '</span> ' + nome + '<small>' + desc + '</small></a>'; };
 h += '<nav class="tabs" aria-label="Viste del blocco">' + tab('disp', '📖', 'Argomenti', et(m, 'perArgomenti')) + tab('tipo', '✏️', 'Esercizi', et(m, 'perTipo')) + (A ? tab('vis', '🔬', 'Laboratori', 'visuale: modelli interattivi') : '') + '</nav>';
 if (sub === 'vis' && A) {
  h += '<div class="card"><h2>Laboratori del Blocco ' + b.n + '</h2><div class="mu">Scegli un laboratorio: si apre qui sotto. Le domande "prevedi e verifica" tengono coperti i dati finché non rispondi; se sbagli, l\'argomento torna "da rivedere".</div><div class="labs">' +
   strumentiDi(b).map(function (t) { return '<button class="lab-b" onclick="App.openAtlas(\'' + m.id + '\',\'' + b.id + '\',\'' + t.id + '\')"><b>🔬 ' + esc(t.title) + '</b><span>' + esc(t.units.map(function (u) { return nomeU[u]; }).filter(Boolean).slice(0, 3).join(' · ')) + '</span></button>'; }).join('') + '</div></div>';
  return h + moduli(b).map(function (M, i) { return '<div class="' + (i ? 'card' : '') + '" id="atlas' + i + '"></div>'; }).join('');
 }
 h += filtroLez(m, voci);
 if (sub === 'tipo') {
  (m.tipi || []).forEach(function (tp, j) {
   var its = b.voci.filter(function (v) { return v.typ === tp[0]; }).map(function (v) { return vb(v.id); }).filter(function (v) { return passaLez(m, v); });
   if (its.length) h += '<div class="card"><details data-k="tipo-' + b.id + '-' + tp[0] + '"><summary><h2 style="display:inline">▸ ' + esc(tp[1]) + '</h2> <span class="pg">(' + its.length + ')</span>' + sumHTML(its.map(function (v) { return v.key; })) + '</summary>' + its.map(function (v, i) { return row(v, i === 0, false); }).join('') + '</details></div>';
  });
  return h;
 }
 b.dispense.forEach(function (d) {
  h += '<div class="card"><h2>' + esc(d.nome) + '</h2><div class="mu">' + esc(d.nota || '') + '</div>' + sumHTML(keysDisp(m, b, d));
  d.unita.forEach(function (u) {
   var uk = SITO.key(m.id, SITO.unitId(b.id, u.id)), its = b.voci.filter(function (v) { return v.u === u.id; }).map(function (v) { return vb(v.id); }).filter(function (v) { return passaLez(m, v); }), nl = strumentiDi(b, u.id).length;
   if (!its.length && !passaLez(m, BYKEY[uk])) return;
   h += '<details class="arg" data-k="' + uk + '"><summary><div class="row first"><div class="lab"><b>' + esc(u.nome) + '</b><br><span class="pg">' + esc(u.rif || '') + ' · ' + its.length + (its.length === 1 ? ' esercizio' : ' esercizi') + (nl ? ' · 🔬 ' + nl + (nl === 1 ? ' laboratorio' : ' laboratori') : '') + '</span>' + (m.lezioni ? '<br>' + tagLez(BYKEY[uk]) : '') + '</div>' + tagStato(uk) + '<span class="apri">Apri <i aria-hidden="true">▸</i></span></div></summary>';
   h += '<div class="dentro"><div class="val"><span class="pg">' + esc(et(m, 'studiato')) + '</span> ' + btns(uk) + '</div>' + toolBtns(b, u.id) + (its.length ? its.map(function (v, i) { return row(v, i === 0, true); }).join('') : '<div class="mu">Nessun esercizio collegato.</div>') + '</div></details>';
  });
  h += '</div>';
 });
 return h;
}
var TAGS = ['segni', 'unità', 'approssimazioni', 'formule/nomenclatura', 'concetto', 'altro'];
function vErr() {
 var cnt = {};
 S.errors.forEach(function (e) { cnt[e.tag] = (cnt[e.tag] || 0) + 1; });
 var ent = Object.keys(cnt).map(function (k) { return [k, cnt[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
 var opzM = SITO.materie.map(function (m) { return '<option value="' + m.id + '">' + esc(m.nome) + '</option>'; }).join('');
 return '<div class="card"><h2>Registra un errore</h2><div class="row first">' + (SITO.materie.length > 1 ? '<select id="emat">' + opzM + '</select>' : '') + '<input id="eref" placeholder="Dove (es. P1.2 c)" size="14"><select id="etag">' + TAGS.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></div>' +
  '<div class="row"><input id="enote" placeholder="Nota breve (facoltativa)" style="flex:1"><button class="b" onclick="App.addErr()">Aggiungi</button></div></div>' +
  '<div class="card"><h2>Ricorrenze</h2>' + (ent.length ? ent.map(function (e) { return '<div class="row"><div class="lab">' + esc(e[0]) + '</div><b>' + e[1] + '</b></div>'; }).join('') : '<div class="mu">Ancora nulla.</div>') + '</div>' +
  '<div class="card"><h2>Registro</h2>' + (S.errors.length ? S.errors.map(function (e, i) { return { e: e, i: i }; }).reverse().map(function (x) { var e = x.e; return '<div class="row"><div class="lab"><b>' + esc(e.ref || '–') + '</b> <span class="tag">' + esc(e.tag) + '</span> <span class="pg">' + fmt(e.d) + (e.materia && SITO.byMateria[e.materia] ? ' · ' + esc(SITO.byMateria[e.materia].nome) : '') + '</span><br>' + esc(e.note || '') + '</div><button class="b" onclick="App.delErr(' + x.i + ')">✕</button></div>'; }).join('') : '<div class="mu">Vuoto.</div>') + '</div>';
}

/* ---------- timer ---------- */
var T = { int: null, left: 0, total: 0, label: '', half: false, pre: null };
function beep() { try { var a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(); o.connect(a.destination); o.frequency.value = 880; o.start(); setTimeout(function () { o.stop(); a.close(); }, 400); } catch (e) {} }
var mmss = function (s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
function startT(min, label, hw) { clearInterval(T.int); T = { int: null, left: Math.round(min * 60), total: Math.round(min * 60), label: label, half: !!hw, pre: null }; T.int = setInterval(tick, 1000); tdraw(); }
function tick() {
 T.left--;
 if (T.half && T.left === Math.floor(T.total / 2)) { beep(); showAlert('Metà sessione: fai una pausa.'); }
 if (T.left <= 0) {
  if (T.pre) { beep(); showAlert('Tempo del quesito finito: passa al prossimo.'); T.left = 120; T.pre.i++; if (T.pre.i > T.pre.n) { stopT(); showAlert('Pretest finito.'); return; } }
  else { beep(); showAlert('Tempo scaduto: ' + T.label); stopT(); return; }
 }
 tdraw();
}
function stopT() { clearInterval(T.int); T.int = null; tdraw(); }
function showAlert(msg) { var a = document.getElementById('talert'); if (a) { a.textContent = msg; a.style.display = 'block'; } }
function startPre() { var n = +document.getElementById('pn').value || 10; clearInterval(T.int); T = { int: null, left: 120, total: 120, label: 'Pretest', half: false, pre: { i: 1, n: n } }; T.int = setInterval(tick, 1000); tdraw(); }
function nextQ() { if (T.pre) { T.pre.i++; T.left = 120; if (T.pre.i > T.pre.n) { stopT(); showAlert('Pretest finito.'); return; } tdraw(); } }
function tdraw() { var e = document.getElementById('tbig'); if (!e) return; e.textContent = mmss(Math.max(0, T.left)); document.getElementById('tlab').textContent = (T.label || 'Nessun timer attivo') + (T.pre ? ' · quesito ' + T.pre.i + '/' + T.pre.n : ''); }
function vTimer() {
 return '<div class="card"><div id="tlab" class="mu" style="text-align:center">Nessun timer attivo</div><div id="tbig" class="big">00:00</div><div id="talert" class="alert"></div>' +
  '<div style="text-align:center"><button class="b" onclick="App.stopT()">Stop</button> <button class="b" onclick="App.nextQ()">Prossimo quesito</button></div></div>' +
  '<div class="card"><h2>Preset</h2>' +
  '<div class="row first"><div class="lab">Recupero attivo iniziale (2–3 domande del blocco)</div><button class="b" onclick="App.startT(5,\'Recupero attivo\')">5 min</button></div>' +
  '<div class="row"><div class="lab">Blurting a libro chiuso</div><button class="b" onclick="App.startT(5,\'Blurting\')">5</button><button class="b" onclick="App.startT(10,\'Blurting\')">10</button></div>' +
  '<div class="row"><div class="lab">Pretest · ~2 min a quesito</div><input id="pn" type="number" value="10" min="1" style="width:70px"><button class="b" onclick="App.startPre()">Avvia</button></div>' +
  // prove a tempo proprie di una materia (materia.js, campo timer: [[nome, minuti], ...])
  SITO.materie.map(function (m) { return (m.timer || []).map(function (x) { return '<div class="row"><div class="lab">' + esc(x[0]) + (SITO.materie.length > 1 ? ' <span class="pg">' + esc(m.nome) + '</span>' : '') + '</div><button class="b" onclick="App.startT(' + (+x[1]) + ',\'' + esc(x[0]).replace(/'/g, '&#39;') + '\')">' + (+x[1]) + ' min</button></div>'; }).join(''); }).join('') +
  '<div class="row"><div class="lab">Sessione lunga (avviso di pausa a metà)</div><input id="sl" type="number" value="90" min="10" style="width:70px"><button class="b" onclick="App.startT(+document.getElementById(\'sl\').value,\'Sessione\',true)">Avvia</button></div></div>' +
  '<div class="mu">Tieni la pagina aperta e in primo piano: i timer si fermano se il browser sospende la scheda.</div>';
}
function vDati() {
 var err = SITO.controlla();
 return '<div class="card"><h2>Salvataggio</h2><div class="mu">I progressi restano in questo browser, su questo computer. Esporta un file per backup o per spostarli su un altro dispositivo. Puoi importare anche i file della vecchia pagina chimica_studio.</div>' +
  '<div class="row first"><button class="b" onclick="App.exp()">Esporta file</button><input type="file" id="imp" accept=".json" onchange="App.imp(event)"></div>' +
  '<div class="row"><button class="b" onclick="App.cancella()">Cancella tutto</button></div></div>' +
  '<div class="card"><h2>Intervalli di ripasso</h2><div class="mu">Ogni "da rivedere" ritorna dopo ' + R.INTERVALS.join(' → ') + ' giorni dal ripasso precedente. Si chiude quando l\'ultimo ritorno è segnato "sicura". Un quiz giusto prima della scadenza non fa avanzare il ripasso.</div></div>' +
  '<div class="card"><h2>Controllo dei contenuti</h2>' + (err.length ? '<div class="warn">' + err.map(esc).join('<br>') + '</div>' : '<div class="mu">Nessun problema nei dati caricati (' + VOCI.length + ' voci).</div>') + '</div>';
}

/* ---------- ripasso rapido (una domanda alla volta, tocchi grandi: pensato per il telefono) ---------- */
/* materia: id di una materia oppure 'tutte'; all'inizio quella con la prova più vicina (si ripassa una materia alla volta) */
/* blocchi: insieme dei blocchi scelti ('materia/blocco' → 1); vuoto = tutti i blocchi della materia */
var RAP = { materia: null, blocchi: {}, n: 10, aperte: false, mazzo: null, i: 0, sel: null, esiti: [] };
function rapMaterie() {
 if (RAP.materia === null) {
  var vicine = SITO.materie.filter(function (m) { var d = giorni(m); return d !== null && d >= 0 && m.blocchi.length; }).sort(function (a, b) { return giorni(a) - giorni(b); });
  RAP.materia = (vicine[0] || SITO.materie[0]).id;
 }
 return SITO.materie.filter(function (m) { return RAP.materia === 'tutte' || m.id === RAP.materia; });
}
function carteRapido() {
 var out = [];
 rapMaterie().forEach(function (m) { m.blocchi.forEach(function (b) {
  if (!Object.keys(RAP.blocchi).length || RAP.blocchi[m.id + '/' + b.id]) out = out.concat(RAPIDO.carte(b, function (id) { return SITO.key(m.id, id); }, RAP.aperte));
 }); });
 return out;
}
function vRapido() {
 if (RAP.mazzo && RAP.i >= RAP.mazzo.length) return vRapidoFine();
 if (RAP.mazzo) return vRapidoCarta();
 var carte = carteRapido(), c = RAPIDO.conta(carte, S, R.today()), dr = c.scadute + c.future;
 var pill = function (on, js, txt) { return '<button class="pill ' + (on ? 'on' : '') + '" onclick="' + js + '">' + txt + '</button>'; };
 var h = '<div class="card rap"><h2>Ripasso rapido</h2><div class="mu">Una domanda alla volta, con pulsanti grandi: comodo dal telefono. Prima escono le domande da rivedere scadute, poi quelle mai fatte. Gli esiti aggiornano il ripasso come nel resto del sito.</div>' +
  (SITO.materie.length > 1 ? '<div class="pg" style="margin-top:12px">Materia</div><div class="sub">' + SITO.materie.map(function (m) { return pill(RAP.materia === m.id, "App.rapMat('" + m.id + "')", (m.icona || (m.id === 'chimica' ? '⚗️' : '📚')) + ' ' + esc(m.nome)); }).join('') + pill(RAP.materia === 'tutte', "App.rapMat('tutte')", 'Tutte insieme') + '</div>' : '') +
  '<div class="pg"' + (SITO.materie.length > 1 ? '' : ' style="margin-top:12px"') + '>Blocchi <span style="font-weight:400">(tocca per sceglierne uno o più)</span></div><div class="sub">' + pill(!Object.keys(RAP.blocchi).length, 'App.rapBlocco(null)', 'Tutti');
 var piu = RAP.materia === 'tutte' && SITO.materie.length > 1;
 rapMaterie().forEach(function (m) { m.blocchi.forEach(function (b) { var v = m.id + '/' + b.id; h += pill(RAP.blocchi[v], "App.rapBlocco('" + v + "')", (piu ? esc(m.nome) + ' ' : '') + 'B' + b.n); }); });
 h += '</div><div class="pg">Quante domande</div><div class="sub">' + [5, 10, 20, 40].map(function (n) { return pill(RAP.n === n, "App.rap('n'," + n + ')', n); }).join('') + '</div>' +
  '<div class="pg">Tipo</div><div class="sub">' + pill(!RAP.aperte, "App.rap('aperte',false)", 'Solo quiz corretti dal sito') + pill(RAP.aperte, "App.rap('aperte',true)", '+ domande aperte (ti valuti tu)') + '</div>' +
  '<div class="mu" style="margin:8px 0 12px">' + c.tot + ' domande · ' + c.scadute + ' da rivedere oggi · ' + c.nuove + ' mai fatte · ' + c.future + ' in ripasso più avanti · ' + c.sicure + ' sicure</div>' +
  (c.tot ? '<button class="go" onclick="App.rapVia(false)">Inizia (' + Math.min(RAP.n, c.tot) + ' domande)</button>' : '<div class="warn">Nessuna domanda per questa scelta.</div>') +
  (dr ? '<button class="go alt" onclick="App.rapVia(true)">Solo le da rivedere (' + Math.min(RAP.n, dr) + ')</button>' : '') + '</div>';
 return h;
}
function vRapidoCarta() {
 var c = RAP.mazzo[RAP.i], v = BYKEY[c.key], b = bloccoDi(v), q = b.quesiti[v.id], tx = b.testi[v.id], s = RAP.sel;
 var h = '<div class="card rap"><div class="raptop"><span class="pg">' + (RAP.i + 1) + ' / ' + RAP.mazzo.length + ' · ' + (RAP.materia === 'tutte' && SITO.materie.length > 1 ? esc(SITO.byMateria[v.materia].nome) + ' · ' : '') + 'Blocco ' + b.n + ' · ' + esc(v.label) + '</span><button class="b" onclick="App.rapEsci()">Esci</button></div>' +
  '<div class="bar"><i style="width:' + (100 * RAP.i / RAP.mazzo.length) + '%"></i></div>' + tag(c.key);
 if (c.tipo === 'quiz') {
  h += '<div class="rq">' + SITO.testo(q.t) + '</div><div class="opts">';
  q.o.forEach(function (o, i) {
   var cl = 'opt';
   if (s !== null) { if (i === q.a) cl += ' good'; else if (i === s) cl += ' bad'; }
   h += '<button class="' + cl + '" ' + (s !== null ? 'disabled' : '') + ' onclick="App.rapRisp(' + i + ')">' + opzione(o, i) + '</button>';
  });
  h += '</div>';
  if (s !== null) {
   h += '<div class="fb ' + (s === q.a ? 'okk' : 'no') + '">' + (s === q.a ? '✅ Corretta' : '❌ Sbagliata · giusta: ' + 'abcde'[q.a] + ')') + '</div>' + spiega(b, v.id) +
    '<button class="go" onclick="App.rapAvanti()">' + (RAP.i + 1 < RAP.mazzo.length ? 'Avanti' : 'Fine') + '</button>';
  }
 } else {
  h += '<div class="rq">' + SITO.testo(q ? q.t : tx.t) + '</div>';
  if (q) h += '<div class="opts">' + q.o.map(function (o, i) { return '<div class="opt" style="cursor:default">' + opzione(o, i) + '</div>'; }).join('') + '</div><div class="warn">Correzione non attivata: ' + SITO.testo(q.f || '') + '.</div>';
  h += '<div class="mu" style="margin:8px 0">Rispondi a mente (o su un foglio), poi valuta tu.</div>' + svolta(b, v.id, c.key) + '<div class="due"><button class="go ok" onclick="App.rapAuto(\'ok\')">✓ Sicura</button><button class="go rv" onclick="App.rapAuto(\'rv\')">? Da rivedere</button></div>' +
   '<button class="go alt" onclick="App.rapAuto(null)">Salta</button>';
 }
 return h + '</div>';
}
function vRapidoFine() {
 var E = RAP.esiti, giuste = E.filter(function (e) { return e.ok === true; }).length, quiz = E.filter(function (e) { return e.ok !== null; }).length;
 var male = E.filter(function (e) { return e.ok === false; });
 var h = '<div class="card rap"><h2>Fatto!</h2><div class="big">' + giuste + ' / ' + quiz + '</div><div class="mu" style="text-align:center">' + (quiz ? 'risposte giuste (' + Math.round(100 * giuste / quiz) + '%)' : 'nessun quiz con correzione') + '</div>';
 if (male.length) h += '<h3 style="margin-top:12px">Da rivedere</h3>' + male.map(function (e) { var v = BYKEY[e.key]; return '<div class="row"><div class="lab"><a href="#m/' + v.materia + '/' + v.blocco + '/tipo">' + esc(v.label) + '</a></div></div>'; }).join('');
 return h + '<button class="go" onclick="App.rapVia(' + RAP.solo + ')">Un altro giro</button><button class="go alt" onclick="App.rapEsci()">Torna alle impostazioni</button></div>';
}

/* ---------- render ---------- */
/* menu: poche voci principali, il resto in "Altro" (sul telefono barra fissa in basso) */
var ALTRO = [['punti', 'Punti deboli', 'Gli argomenti dove sbagli di più, con gli esercizi da rifare'], ['errori', 'Errori', 'Registro degli errori ricorrenti (segni, unità, formule...)'], ['timer', 'Timer', 'Recupero attivo, blurting, pretest a tempo, sessione lunga'], ['dati', 'Dati', 'Salvataggio, backup dei progressi e controllo dei contenuti']];
function navVoci() {
 var it = [['oggi', 'Oggi', '🏠', 'Oggi']];
 SITO.materie.forEach(function (m) { it.push(['m/' + m.id, m.nome, m.icona || (m.id === 'chimica' ? '⚗️' : '📚'), m.breve || m.nome]); });
 it.push(['rapido', 'Ripasso rapido', '⚡', 'Ripasso']);
 if (window.Formulario) it.push(['formule', 'Formule', '📐', 'Formule']);
 return it;
}
function corrente() { return route[0] === 'm' ? 'm/' + route[1] : route[0]; }
function nav() {
 var cur = corrente(), alt = ALTRO.filter(function (x) { return x[0] === cur; })[0];
 var cc = function (on) { return on ? ' class="on" aria-current="page"' : ''; };
 return navVoci().map(function (x) { return '<a' + cc(cur === x[0]) + ' href="#' + x[0] + '"><span aria-hidden="true">' + x[2] + '</span> ' + esc(x[1]) + '</a>'; }).join('') +
  '<details class="altro"><summary' + (alt || cur === 'altro' ? ' class="on"' : '') + '>' + (alt ? esc(alt[1]) : 'Altro') + ' ▾</summary><div class="menu">' +
  ALTRO.map(function (x) { return '<a' + cc(cur === x[0]) + ' href="#' + x[0] + '"><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></a>'; }).join('') + '</div></details>';
}
function bnav() {
 var cur = corrente(), alt = cur === 'altro' || ALTRO.some(function (x) { return x[0] === cur; });
 return navVoci().concat([['altro', 'Altro', '⋯', 'Altro']]).map(function (x) {
  var on = x[0] === 'altro' ? alt : cur === x[0];
  return '<a' + (on ? ' class="on" aria-current="page"' : '') + ' href="#' + x[0] + '"><span aria-hidden="true">' + x[2] + '</span>' + esc(x[3]) + '</a>';
 }).join('');
}
function vAltro() {
 return '<div class="card"><h2>Altro</h2>' + ALTRO.map(function (x, i) { return '<a class="riga-link' + (i ? '' : ' first') + '" href="#' + x[0] + '"><b>' + esc(x[1]) + '</b><span class="pg">' + esc(x[2]) + '</span></a>'; }).join('') + '</div>';
}
/* ---------- ricerca (js/core/cerca.js) ---------- */
var INDICE = null;
function vCerca(q) {
 INDICE = INDICE || CERCA.indice(SITO);
 var r = CERCA.trova(INDICE, q, 60), n = CERCA.trova(INDICE, q).length;
 var h = '<div class="card"><h2>Cerca</h2><div class="mu">Scrivi un codice (Q2.15, P1.1 c, D2.3) o una o più parole (es. ibridazione, van der Waals). Trova argomenti e domande di tutti i blocchi.</div></div>';
 if (CERCA.norm(q).length < 2) return h;
 h += '<div class="card"><h2>' + (n ? n + (n === 1 ? ' risultato' : ' risultati') + ' per «' + esc(q) + '»' + (n > r.length ? ' · i primi ' + r.length : '') : 'Nessun risultato per «' + esc(q) + '»') + '</h2>';
 r.forEach(function (x, i) {
  var v = BYKEY[x.key], b = x.blocco, m = SITO.byMateria[v.materia];
  var dove = '<div class="pg"' + (i ? ' style="margin-top:10px"' : '') + '><a href="#m/' + m.id + '/' + b.id + '/disp">' + (SITO.materie.length > 1 ? esc(m.nome) + ' · ' : '') + 'Blocco ' + b.n + '</a></div>';
  if (v.typ === 'u') h += dove + '<div class="row first"><div class="lab"><a href="#m/' + m.id + '/' + b.id + '/disp/' + v.u + '"><b>' + esc(v.label) + '</b></a> <span class="pg">Argomento · ' + esc(v.pg || '') + '</span><br>' + tag(v.key) + '</div></div>';
  else h += dove + row(v, true, true);
 });
 return h + '</div>';
}
function render() {
 parse();
 document.getElementById('nav').innerHTML = nav();
 document.getElementById('bnav').innerHTML = bnav();
 // un conto alla rovescia per ogni materia con una prova in arrivo, dalla più vicina
 document.getElementById('cd').innerHTML = SITO.materie.filter(function (m) { var d = giorni(m); return d !== null && d >= 0; }).sort(function (a, b) { return giorni(a) - giorni(b); })
  .map(function (m) { return '<span class="cdi">' + cdBreve(m) + '</span>'; }).join('');
 var qi = document.getElementById('q');
 if (qi && document.activeElement !== qi) qi.value = route[0] === 'cerca' ? decodeURIComponent(route.slice(1).join('/')) : '';
 var open = Array.prototype.map.call(document.querySelectorAll('details[open]'), function (d) { return d.dataset.k; }).filter(Boolean);
 var main = document.getElementById('main'), h, m, b;
 if (route[0] === 'm' && (m = SITO.byMateria[route[1]])) {
  b = route[2] && m.blocchi.filter(function (x) { return x.id === route[2]; })[0];
  h = b ? vBlocco(m, b, route[3]) : vMateria(m);
 } else if (route[0] === 'punti') h = vPunti();
 else if (route[0] === 'altro') h = vAltro();
 else if (route[0] === 'cerca') h = vCerca(decodeURIComponent(route.slice(1).join('/')));
 else if (route[0] === 'rapido') h = vRapido();
 else if (route[0] === 'formule' && window.Formulario) h = Formulario.html(route, { row: row, esc: esc, voce: function (mid, id) { return BYKEY[SITO.key(mid, id)]; } });
 else if (route[0] === 'errori') h = vErr();
 else if (route[0] === 'timer') h = vTimer();
 else if (route[0] === 'dati') h = vDati();
 else h = vOggi();
 main.innerHTML = h;
 // pagina nuova: si riparte dall'alto (non quando si ridisegna la stessa pagina dopo un clic)
 var pag = route.slice(0, 4).join('/');
 if (pag !== ULTIMA && route[0] !== 'cerca') window.scrollTo(0, 0);
 ULTIMA = pag;
 open.forEach(function (k) { var d = main.querySelector('details[data-k="' + k + '"]'); if (d) d.open = true; });
 // #m/<materia>/<blocco>/disp/<unità>: apre e mostra quell'argomento
 if (b && route[4] && route[4] !== DEEP) {
  var du = main.querySelector('details[data-k="' + SITO.key(m.id, SITO.unitId(b.id, route[4])) + '"]');
  if (du) { du.open = true; setTimeout(function () { du.scrollIntoView({ block: 'start' }); }, 0); }
 }
 DEEP = b ? route[4] : null;
 if (b && route[3] === 'vis') {
  moduli(b).forEach(function (M, i) {
   var el = document.getElementById('atlas' + i), has = VIS_TOOL && M.tools.some(function (t) { return t.id === VIS_TOOL; });
   if (el) M.mount(el, { tool: has ? VIS_TOOL : undefined, onResult: function (id, ok) { atlasResult(m, b, id, ok); } });
   if (has) setTimeout(function () { el.scrollIntoView({ block: "start" }); }, 0);
  });
  VIS_TOOL = null;
 }
 if (route[0] === 'timer') tdraw();
 if (route[0] === 'formule' && window.Formulario) Formulario.dopo(main, route);
}
/* esito di uno strumento: "atlas-<blocco>-<tool>-<n>". Errore -> la prima unità del tool torna da rivedere (senza ridisegnare). */
function atlasResult(m, b, id, ok) {
 if (ok) return;
 var tool = id.split('-')[2], t = null;
 moduli(b).forEach(function (A) { A.tools.forEach(function (x) { if (x.id === tool) t = x; }); });
 if (!t) return;
 if (R.erroreStrumento(S, SITO.key(m.id, SITO.unitId(b.id, t.units[0])))) save();
}

window.App = {
 lezFiltro: function (mid, on) { localStorage.setItem(KLEZ + '_' + mid, on ? '1' : '0'); render(); },
 vaiA: function (id) { var e = document.getElementById(id); if (e) { e.scrollIntoView({ block: 'start' }); var f = e.querySelector('summary,button,a'); if (f) f.focus({ preventScroll: true }); } },
 cerca: function (ev) {
  if (ev && ev.preventDefault && ev.type === 'submit') ev.preventDefault();
  var v = document.getElementById('q').value, h = '#cerca/' + encodeURIComponent(v);
  if (location.hash !== h) { if (route[0] === 'cerca') location.replace(h); else location.hash = h; }
 },
 mark: function (k, v) { R.mark(S, k, v); save(); render(); },
 answer: function (k, i) {
  var v = BYKEY[k], q = bloccoDi(v).quesiti[v.id]; SEL[k] = i;
  if (q.a !== null) { R.esito(S, k, i === q.a); save(); }
  render();
 },
 retry: function (k) { delete SEL[k]; render(); },
 openAtlas: function (mid, bid, tool) { VIS_TOOL = tool; go('m/' + mid + '/' + bid + '/vis'); window.scrollTo(0, 0); },
 chiusura: function () {
  var t = R.today();
  var L = function (p) { return VOCI.filter(function (v) { var it = S.items[v.key]; return it && it.log.some(function (l) { return l[0] === t && l[1].indexOf(p) === 0; }); }).map(function (v) { return v.label; }); };
  var cnt = {}; S.errors.forEach(function (e) { cnt[e.tag] = (cnt[e.tag] || 0) + 1; });
  var er = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).map(function (k) { return k + ' (' + cnt[k] + ')'; }).join(', ') || 'nessuno registrato';
  document.getElementById('chiu').textContent = 'Sicuro: ' + (L('ok').join(', ') || '–') + '\nDa rivedere: ' + (L('rv').join(', ') || '–') + '\nErrori ricorrenti (registro): ' + er;
 },
 addErr: function () {
  var r = document.getElementById('eref').value.trim(), tg = document.getElementById('etag').value, n = document.getElementById('enote').value.trim(), em = document.getElementById('emat');
  if (!r && !n) return;
  S.errors.push({ d: R.today(), ref: r, tag: tg, note: n, materia: em ? em.value : SITO.materie[0].id }); save(); render();
 },
 delErr: function (i) { S.errors.splice(i, 1); save(); render(); },
 rap: function (k, v) { RAP[k] = v; render(); },
 rapMat: function (id) { RAP.materia = id; RAP.blocchi = {}; render(); },
 rapBlocco: function (v) { if (v === null) RAP.blocchi = {}; else if (RAP.blocchi[v]) delete RAP.blocchi[v]; else RAP.blocchi[v] = 1; render(); },
 rapVia: function (solo) {
  RAP.solo = !!solo; RAP.mazzo = RAPIDO.mazzo(carteRapido(), S, RAP.n, { oggi: R.today(), soloDaRivedere: RAP.solo });
  RAP.i = 0; RAP.sel = null; RAP.esiti = []; render(); window.scrollTo(0, 0);
 },
 rapRisp: function (i) {
  if (RAP.sel !== null) return;
  var c = RAP.mazzo[RAP.i], v = BYKEY[c.key], q = bloccoDi(v).quesiti[v.id], ok = i === q.a;
  RAP.sel = i; RAP.esiti.push({ key: c.key, ok: ok }); R.esito(S, c.key, ok); save(); render();
 },
 rapAuto: function (val) {
  var c = RAP.mazzo[RAP.i];
  if (val) { R.mark(S, c.key, val); save(); }
  RAP.esiti.push({ key: c.key, ok: null, auto: val }); App.rapAvanti();
 },
 rapAvanti: function () { RAP.i++; RAP.sel = null; render(); window.scrollTo(0, 0); },
 rapEsci: function () { RAP.mazzo = null; render(); },
 startT: startT, stopT: stopT, startPre: startPre, nextQ: nextQ,
 exp: function () { var bl = new Blob([JSON.stringify(S)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'sito_uni_progressi_' + R.today() + '.json'; a.click(); },
 imp: function (ev) {
  var f = ev.target.files[0]; if (!f) return;
  var r = new FileReader();
  r.onload = function () { try { S = R.importa(JSON.parse(r.result)); save(); render(); } catch (e) { alert('File non valido'); } };
  r.readAsText(f);
 },
 cancella: function () { if (confirm('Cancellare tutti i progressi?')) { S = R.nuovo(); save(); render(); } }
};

load(); indicizza();
var errori = SITO.controlla(); if (errori.length) console.warn('Problemi nei contenuti:', errori);
window.addEventListener('hashchange', render);
// il menu "Altro" si chiude toccando fuori o con Esc
var chiudiAltro = function () { var d = document.querySelector('#nav .altro[open]'); if (d) d.open = false; };
document.addEventListener('click', function (e) { if (!e.target.closest('#nav .altro')) chiudiAltro(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudiAltro(); });
render();
})();
