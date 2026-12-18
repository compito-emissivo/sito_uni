/* Interfaccia del sito. Legge i contenuti da SITO (registro.js) e usa RIPASSO (ripasso.js) per lo stato.
 * Navigazione con l'hash dell'indirizzo: #oggi, #m/<materia>, #m/<materia>/<blocco>/<vista>, #errori, #timer, #dati. */
(function () {
'use strict';
var R = RIPASSO, KEY = 'sito_uni_v1', OLDKEY = 'chimica_studio_v1';
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
var fmt = function (s) { return s.slice(8, 10) + '/' + s.slice(5, 7); };
var TYPE = { u: 'Slide', ra: 'Recupero attivo', q: 'Pretest', p: 'Compito', d: 'Domanda aperta', ex: 'Esame' };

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
var route = ['oggi'], SEL = {}, VIS_TOOL = null;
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
  '<button class="b" onclick="App.mark(\'' + k + '\',\'reset\')" title="Azzera">↺</button>';
}
function corpo(v) {
 var b = bloccoDi(v), q = b.quesiti[v.id], tx = b.testi[v.id], k = v.key;
 if (tx) return '<div class="ex">' + esc(tx.t) + '<div class="pg" style="margin-top:6px">Risposta aperta: rispondi a libro chiuso, poi valuta tu con i pulsanti sopra.</div></div>';
 if (!q) return '';
 var s = SEL[k], fatto = s !== undefined && q.a !== null, h = '<div class="ex">' + esc(q.t) + '<div class="opts">';
 q.o.forEach(function (o, i) {
  var c = 'opt';
  if (fatto) { if (i === q.a) c += ' good'; else if (i === s) c += ' bad'; } else if (s === i) c += ' sel';
  h += '<button class="' + c + '" ' + (fatto ? 'disabled' : '') + ' onclick="App.answer(\'' + k + '\',' + i + ')">' + esc(o) + '</button>';
 });
 h += '</div>';
 if (q.a === null) h += '<div class="warn">Correzione non attivata: ' + esc(q.f || '') + '. Rispondi a mente e valuta tu.</div>';
 else if (fatto) {
  var ok = s === q.a;
  h += '<div class="fb ' + (ok ? 'okk' : 'no') + '">' + (ok ? '✅ Corretta' : '❌ Sbagliata · risposta giusta: ' + 'abcde'[q.a] + ')') + '</div><button class="b" onclick="App.retry(\'' + k + '\')">Riprova</button>';
  if (q.f) h += '<div class="warn">⚠ ' + esc(q.f) + '</div>';
 }
 return h + '</div>';
}
function row(v, first, showType) {
 var b = bloccoDi(v), has = b.quesiti[v.id] || b.testi[v.id];
 var h = '<div class="row ' + (first ? 'first' : '') + '"><div class="lab"><b>' + esc(v.label) + '</b> <span class="pg">' + (showType ? TYPE[v.typ] + ' · ' : '') + esc(v.pg || '') + '</span><br>' + tag(v.key) + '</div>' + btns(v.key) + '</div>';
 if (has) h += '<details class="ind" data-k="' + v.key + '"><summary class="mu">' + (b.quesiti[v.id] ? 'Rispondi al quesito' : 'Mostra il testo') + '</summary>' + corpo(v) + '</details>';
 return h;
}
function sumHTML(keys) {
 var s = R.riepilogo(S, keys);
 return '<div class="bar"><i style="width:' + (s.n ? 100 * s.ok / s.n : 0) + '%"></i></div><div class="mu">' + s.ok + ' sicure · ' + s.rv + ' da rivedere · ' + s.nv + ' non valutate su ' + s.n + '</div>';
}
function giorni(m) { return m.esame ? R.dn(m.esame) - R.dn(R.today()) : null; }
function cdText(m) {
 var d = giorni(m); if (d === null) return '';
 var data = new Date(m.esame + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
 return d > 0 ? 'Esame ' + data + ' · mancano ' + d + ' giorni' : d === 0 ? "Oggi è l'esame: in bocca al lupo!" : 'Esame passato';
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
 if (voci.length) h += '<div class="ind"><div class="pg">Domande segnate in calendario (' + voci.length + ')</div>' + voci.map(function (v, i) { return row(v, i === 0, true); }).join('') + '</div>';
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
  h += '<div class="card"><details data-k="cal-prossimi"><summary><h2 style="display:inline">Prossimi giorni</h2></summary>' + giorni.map(function (d) {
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
 var h = vCalendario() + '<div class="card"><h2>Da rivedere oggi (' + due.length + ')</h2>' + (due.length ? due.map(lab).join('') : '<div class="mu">Nessun ritorno in scadenza.</div>') + '</div>';
 if (fut.length) h += '<div class="card"><h2>In arrivo (' + fut.length + ')</h2>' + fut.map(lab).join('') + '</div>';
 h += '<div class="card"><h2>Avanzamento</h2>';
 SITO.materie.forEach(function (m) {
  h += '<div style="margin-top:8px"><b>' + esc(m.nome) + '</b> <span class="pg">' + esc(cdText(m)) + '</span></div>';
  m.blocchi.forEach(function (b) { h += '<div style="margin-top:6px"><a href="#m/' + m.id + '/' + b.id + '">' + esc(b.titolo) + '</a></div>' + sumHTML(keysBlocco(m, b)); });
 });
 h += '</div><div class="card"><h2>Chiusura sessione</h2><div class="mu">A fine sessione: cosa è sicuro, cosa è da rivedere, errori ricorrenti.</div><button class="b" onclick="App.chiusura()">Genera riga di chiusura</button><pre id="chiu" style="white-space:pre-wrap"></pre></div>';
 return h;
}
function vMateria(m) {
 var h = '<div class="card"><h2>' + esc(m.nome) + '</h2><div class="mu">' + esc(cdText(m)) + '</div>' + (m.fonte ? '<div class="pg" style="margin-top:4px">' + esc(m.fonte) + '</div>' : '') + '</div><div class="card"><h2>Blocchi</h2>';
 (m.piano || m.blocchi.map(function (b) { return [b.n, b.titolo]; })).forEach(function (p, i) {
  var b = m.blocchi.filter(function (x) { return x.n === p[0]; })[0];
  h += '<div class="row ' + (i ? '' : 'first') + '"><div class="lab">' + (b ? '<a href="#m/' + m.id + '/' + b.id + '"><b>Blocco ' + p[0] + '</b> · ' + esc(p[1]) + '</a>' + sumHTML(keysBlocco(m, b)) : '<b>Blocco ' + p[0] + '</b> · ' + esc(p[1]) + ' <span class="tag">in preparazione</span>') + '</div></div>';
 });
 return h + '</div>';
}
function moduli(b) { return [].concat(b.atlante || []).map(function (n) { return window[n]; }).filter(Boolean); }
function toolBtns(b, u) {
 var T = [];
 moduli(b).forEach(function (A) { A.tools.forEach(function (t) { if (!t.nascosto && t.units.indexOf(u) >= 0) T.push(t); }); });
 return T.length ? '<div style="padding:6px 0">' + T.map(function (t) { return '<button class="b" onclick="App.openAtlas(\'' + b.materia + '\',\'' + b.id + '\',\'' + t.id + '\')">🔬 ' + esc(t.title) + '</button>'; }).join(' ') + '</div>' : '';
}
function vBlocco(m, b, sub) {
 sub = sub || 'disp';
 var A = moduli(b).length, voci = SITO.vociBlocco(b).map(function (v) { v.key = SITO.key(m.id, v.id); return v; });
 var vb = function (id) { return BYKEY[SITO.key(m.id, id)]; };
 var base = '#m/' + m.id + '/' + b.id + '/';
 var h = '<div class="card"><div class="pg"><a href="#m/' + m.id + '">' + esc(m.nome) + '</a></div><h2>' + esc(b.titolo) + '</h2>' + sumHTML(voci.map(function (v) { return v.key; })) + (b.nota ? '<div class="mu">' + esc(b.nota) + '</div>' : '') + '</div>';
 h += '<div class="sub"><a class="pill ' + (sub === 'disp' ? 'on' : '') + '" href="' + base + 'disp">Per dispensa</a><a class="pill ' + (sub === 'tipo' ? 'on' : '') + '" href="' + base + 'tipo">Per tipo</a>' + (A ? '<a class="pill ' + (sub === 'vis' ? 'on' : '') + '" href="' + base + 'vis">Visuale</a>' : '') + '</div>';
 if (sub === 'vis' && A) return h + moduli(b).map(function (M, i) { return (i ? '<h2 style="margin:18px 0 8px">Strumenti singoli</h2>' : '') + '<div class="' + (i ? 'card' : '') + '" id="atlas' + i + '"></div>'; }).join('');
 if (sub === 'tipo') {
  (m.tipi || []).forEach(function (tp) {
   var its = b.voci.filter(function (v) { return v.typ === tp[0]; }).map(function (v) { return vb(v.id); });
   if (its.length) h += '<div class="card"><h2>' + esc(tp[1]) + '</h2>' + sumHTML(its.map(function (v) { return v.key; })) + its.map(function (v, i) { return row(v, i === 0, false); }).join('') + '</div>';
  });
  return h;
 }
 b.dispense.forEach(function (d) {
  h += '<div class="card"><h2>' + esc(d.nome) + '</h2><div class="mu">' + esc(d.nota || '') + '</div>' + sumHTML(keysDisp(m, b, d));
  d.unita.forEach(function (u) {
   var uk = SITO.key(m.id, SITO.unitId(b.id, u.id)), its = b.voci.filter(function (v) { return v.u === u.id; }).map(function (v) { return vb(v.id); });
   h += '<details data-k="' + uk + '"><summary><div class="row first"><div class="lab"><b>' + esc(u.nome) + '</b> <span class="pg">' + esc(u.rif || '') + '</span><br>' + tag(uk) + ' <span class="pg">' + its.length + (its.length === 1 ? ' quesito collegato' : ' quesiti collegati') + '</span></div>' + btns(uk) + '</div></summary>';
   h += '<div class="ind">' + toolBtns(b, u.id) + (its.length ? its.map(function (v, i) { return row(v, i === 0, true); }).join('') : '<div class="mu">Nessun quesito collegato.</div>') + '</div></details>';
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

/* ---------- render ---------- */
function nav() {
 var it = [['oggi', 'Oggi']];
 SITO.materie.forEach(function (m) { it.push(['m/' + m.id, m.nome]); });
 it.push(['errori', 'Errori'], ['timer', 'Timer'], ['dati', 'Dati']);
 var cur = route[0] === 'm' ? 'm/' + route[1] : route[0];
 return it.map(function (x) { return '<a class="pill ' + (cur === x[0] ? 'on' : '') + '" href="#' + x[0] + '">' + esc(x[1]) + '</a>'; }).join('');
}
function render() {
 parse();
 document.getElementById('nav').innerHTML = nav();
 var prossimo = SITO.materie.filter(function (m) { var d = giorni(m); return d !== null && d >= 0; }).sort(function (a, b) { return giorni(a) - giorni(b); })[0];
 document.getElementById('cd').textContent = prossimo ? prossimo.nome + ' · ' + cdText(prossimo) : '';
 var open = Array.prototype.map.call(document.querySelectorAll('details[open]'), function (d) { return d.dataset.k; }).filter(Boolean);
 var main = document.getElementById('main'), h, m, b;
 if (route[0] === 'm' && (m = SITO.byMateria[route[1]])) {
  b = route[2] && m.blocchi.filter(function (x) { return x.id === route[2]; })[0];
  h = b ? vBlocco(m, b, route[3]) : vMateria(m);
 } else if (route[0] === 'errori') h = vErr();
 else if (route[0] === 'timer') h = vTimer();
 else if (route[0] === 'dati') h = vDati();
 else h = vOggi();
 main.innerHTML = h;
 open.forEach(function (k) { var d = main.querySelector('details[data-k="' + k + '"]'); if (d) d.open = true; });
 if (b && route[3] === 'vis') {
  moduli(b).forEach(function (M, i) {
   var el = document.getElementById('atlas' + i), has = VIS_TOOL && M.tools.some(function (t) { return t.id === VIS_TOOL; });
   if (el) M.mount(el, { tool: has ? VIS_TOOL : undefined, onResult: function (id, ok) { atlasResult(m, b, id, ok); } });
   if (has && i) setTimeout(function () { el.scrollIntoView(); }, 0);
  });
  VIS_TOOL = null;
 }
 if (route[0] === 'timer') tdraw();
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
render();
})();
