/* Interfaccia del sito: pagine, menu e navigazione. Legge i contenuti da SITO (registro.js) e usa RIPASSO (ripasso.js) per lo stato.
 * Ogni pagina ha un indirizzo: #oggi, #materie, #m/<materia>, #m/<materia>/<blocco>/<disp|tipo>[/<argomento>[/<voce>]],
 * #m/<materia>/<blocco>/vis/<laboratorio>[/<dati>], #laboratori[/<materia>], #formule..., #cerca/<parole>, #rapido, #punti,
 * #errori, #timer, #dati, #altro. Testata, suggerimenti, pannello Aa e tasti rapidi: tastiera.js. */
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
function breve(m) { return m.breve || m.nome; }
function icona(m) { return m.icona || (m.id === 'chimica' ? '⚗️' : '📚'); }
var ico = function (x) { return '<span aria-hidden="true">' + x + '</span> '; };
var FR = '<span class="si-fr" aria-hidden="true">▸</span> ';     // freccia dei riquadri che si aprono
var quanti = function (n, uno, piu) { return n + ' ' + (n === 1 ? uno : piu); };
var dec = function (x) { try { return decodeURIComponent(x || ''); } catch (e) { return x || ''; } };
/* percorso in cima alla pagina: [[testo, indirizzo], ..., [pagina attuale]] */
function crumb(L) { return '<nav class="crumb" aria-label="Percorso">' + L.map(function (x) { return x[1] ? '<a href="#' + x[1] + '">' + esc(x[0]) + '</a>' : '<span aria-current="page">' + esc(x[0]) + '</span>'; }).join(' <span aria-hidden="true">›</span> ') + '</nav>'; }
function testa(t, sotto, spiega) { return '<div class="testa"><h1 class="tit">' + t + '</h1>' + (sotto ? '<div class="mu">' + sotto + '</div>' : '') + (spiega ? '<details class="note" data-k="perche"><summary class="pg">' + ico('ⓘ') + spiega[0] + '</summary><div class="mu">' + spiega[1] + '</div></details>' : '') + '</div>'; }

/* ---------- stato salvato ---------- */
var S;
var CASSETTO = { leggi: function (k) { return localStorage.getItem(k); }, scrivi: function (k, x) { localStorage.setItem(k, x); }, togli: function (k) { localStorage.removeItem(k); } };
function load() {
 var x = null; S = null;
 try { x = localStorage.getItem(KEY); S = x && R.pulisci(JSON.parse(x)); }
 catch (e) { if (x) { try { localStorage.setItem(KEY + '_rovinato', x); } catch (f) {} ROTTO = true; } }      // illeggibile: si mette da parte e si riparte
 if (!S) {
  // primo avvio: porta con sé i progressi della vecchia pagina chimica_studio, se presenti
  var old = null; try { old = JSON.parse(localStorage.getItem(OLDKEY) || 'null'); } catch (e) {}
  try { S = old && R.pulisci(R.importa(old)); } catch (e) {}
  S = S || R.nuovo(); save();
 }
}
/* se la memoria del browser è piena si rinuncia alle copie automatiche; se non si può proprio salvare lo si dice (una volta) */
var ROTTO = false, MUTO = false;
function save() {
 var x = JSON.stringify(S);
 try { localStorage.setItem(KEY, x); MUTO = false; return true; } catch (e) {}
 try { COPIE.togliTutte(CASSETTO); localStorage.setItem(KEY, x); return true; } catch (e) {}
 if (!MUTO) { MUTO = true; setTimeout(function () { avviso('Questo browser non lascia salvare i progressi (memoria piena, oppure dati dei siti bloccati): quello che segni si perde quando chiudi la pagina.'); }, 0); }
 return false;
}
/* "Annulla": ogni valutazione data da quando la pagina è aperta si può togliere, l'ultima di tutte (Ctrl + Z) o l'ultima di una voce (↺).
 * Ogni riga: k = voce, p = com'era prima; sel = era la risposta a un quiz; rap, i = carta del ripasso rapido; err = giorno del tipo di errore segnato dopo. */
var FATTI = [];
function cambia(k, f, altro) {
 var p = JSON.stringify(S.items[k] || null), x = altro || {}; f();
 if (x.rap || x.sel || JSON.stringify(S.items[k] || null) !== p) { x.k = k; x.p = p; FATTI.push(x); if (FATTI.length > 300) FATTI.shift(); }
 save();
}
function annulla(k) {
 var i = FATTI.length - 1; while (i >= 0 && k && FATTI[i].k !== k) i--;
 if (i < 0) return null;
 var x = FATTI.splice(i, 1)[0], it = JSON.parse(x.p); if (it) S.items[x.k] = it; else delete S.items[x.k];
 if (x.sel) delete SEL[x.k];
 if (x.err) ERRORI.togli(S, x.k, x.err);
 if (x.rap && x.rap === RAP.mazzo) { RAP.i = x.i; RAP.sel = null; RAP.esiti.length = x.i; }
 save(); return x;
}
/* cambia tutti i progressi in una volta (cancella, unisce un file, torna a una copia): prima li mette via, poi offre di tornare indietro */
function sostituisci(nuovo, perche, msg) {
 var vecchio = S, metti = function (x) { S = x; FATTI = []; SEL = {}; FERMO = null; save(); render(); };
 COPIE.prima(CASSETTO, S, perche, R.today(), new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }));
 metti(nuovo); avviso(msg, { t: 'Annulla', f: function () { metti(vecchio); avviso('I progressi sono tornati com\'erano.'); } });
}

/* ---------- indici delle voci ---------- */
var VOCI = [], BYKEY = {};
function indicizza() {
 VOCI = []; BYKEY = {};
 SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) {
  SITO.vociBlocco(b).forEach(function (v) { v.key = SITO.key(m.id, v.id); VOCI.push(v); BYKEY[v.key] = v; });
 }); });
}
function blocco(m, id) { return m.blocchi.filter(function (b) { return b.id === id; })[0]; }
function bloccoDi(v) { return blocco(SITO.byMateria[v.materia], v.blocco); }
function keysMateria(m) { return VOCI.filter(function (v) { return v.materia === m.id; }).map(function (v) { return v.key; }); }
/* nomi degli argomenti di un blocco senza il numero davanti: { id: nome } */
function nomiUnita(b) { var o = {}; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { o[u.id] = u.nome.replace(/^\d+ · /, ''); }); }); return o; }
function titoloBlocco(b) { return b.titolo.replace(/^Blocco \d+\s*[–·-]\s*/, ''); }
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
var route = ['oggi'], SEL = {}, DEEP = null, ULTIMA = null, LAB = null, GIORNO = '';
function parse() { var h = location.hash.replace(/^#\/?/, ''); route = h ? h.split('/') : ['oggi']; }
function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
/* "Indietro" ritrova la pagina com'era: per ogni passo della cronologia si ricordano la posizione e i riquadri aperti */
var KPASSI = 'sito_uni_passi', PASSI = {}, PASSO = 0;
try { PASSI = JSON.parse(sessionStorage.getItem(KPASSI) || '{}') || {}; } catch (e) {}
/* riquadri aperti; con un "-" davanti quelli che la pagina apre da sola e che invece sono stati chiusi */
function aperti() { return Array.prototype.map.call(document.querySelectorAll('#main details[data-k]'), function (d) { return d.open ? d.dataset.k : d.dataset.daSola ? '-' + d.dataset.k : ''; }).filter(Boolean); }
function segnaPasso() { if (!PASSO) return; PASSI[PASSO] = { y: Math.round(window.scrollY), aperti: aperti() }; try { sessionStorage.setItem(KPASSI, JSON.stringify(PASSI)); } catch (e) {} }
/* numero del passo attuale; restituisce ciò che si ricorda se ci si è già stati */
function passo() {
 var st = history.state && history.state.passo;
 if (st) { PASSO = st; return PASSI[st] || null; }
 PASSO = Date.now(); try { history.replaceState({ passo: PASSO }, ''); } catch (e) {}
 return null;
}
/* dove riprendere in ogni materia: ultimo argomento o laboratorio aperto (separato dai progressi) */
var KULT = 'sito_uni_ultimo';
function ultimi() { try { return JSON.parse(localStorage.getItem(KULT) || '{}') || {}; } catch (e) { return {}; } }
function segnaUltimo(m, h, t) {
 var u = ultimi(); u[m.id] = { h: h, t: t };
 if (/\/vis\//.test(h)) u.lab = [h].concat((u.lab || []).filter(function (x) { return x !== h; })).slice(0, 4);
 try { localStorage.setItem(KULT, JSON.stringify(u)); } catch (e) {}
}

/* ---------- pezzi riusabili ---------- */
function tag(k, corto) {          // corto = in un elenco di sole voci da rivedere non serve ripeterlo
 var it = S.items[k]; if (!it || !it.s) return '';
 if (it.s === 'ok') return '<span class="tag ok"><i aria-hidden="true">✓</i><span> sicura</span></span>';
 var n = R.dn(R.today()) - R.dn(it.due);
 return '<span class="tag rv" title="Le voci da rivedere tornano dopo ' + R.INTERVALS.join(', ').replace(/, (\d+)$/, ' e $1') + ' giorni">' + (corto ? '' : 'da rivedere · ') + 'ritorno ' + (it.stage + 1) + '/' + R.INTERVALS.length + ' · ' + (n < 0 ? fmt(it.due) : n === 0 ? 'oggi' : n === 1 ? 'scaduto ieri' : 'scaduto da ' + n + ' giorni') + '</span>';
}
function btns(k) {
 var it = S.items[k] || {}, ann = FATTI.some(function (x) { return x.k === k; }), c = ann ? 'Annulla l\'ultima valutazione' : 'Azzera la valutazione';
 return '<button class="b ok ' + (it.s === 'ok' ? 'on' : '') + '" aria-pressed="' + (it.s === 'ok') + '" onclick="App.mark(\'' + k + '\',\'ok\')">' + ico('✓') + 'Sicura</button>' +
  '<button class="b rv ' + (it.s === 'rv' ? 'on' : '') + '" aria-pressed="' + (it.s === 'rv') + '" onclick="App.mark(\'' + k + '\',\'rv\')">' + ico('?') + 'Da rivedere</button>' +
  '<button class="b ri"' + (ann || it.s ? '' : ' style="visibility:hidden"') + ' onclick="App.mark(\'' + k + '\',\'' + (ann ? 'annulla' : 'reset') + '\')" title="' + c + '" aria-label="' + c + '">↺</button>';
}
/* Lettera davanti a un'opzione che non ce l'ha già ("a) ..."): il verdetto cita la lettera */
function opzione(o, i) { return (/^[a-e]\) /.test(o) ? '' : 'abcde'[i] + ') ') + SITO.testo(o); }
/* dopo la risposta: non solo il colore, anche una scritta su quella giusta e su quella scelta */
function segno(i, giusta, scelta) { return i === giusta ? ' <span class="si-segno">✓ giusta</span>' : i === scelta ? ' <span class="si-segno">✗ la tua</span>' : ''; }
/* laboratori già pronti con i numeri di una domanda: ogni strumento elenca in `compiti` gli id delle voci che sa aprire ('b1-Q11', oppure { id, dati } se l'indirizzo del laboratorio è un altro).
 * Si cercano in tutti i blocchi della materia. Il collegamento compare solo dopo la risposta, perché il laboratorio mostra il risultato. */
var PRONTI = null;
function nelLab(v) {
 if (!PRONTI) {
  PRONTI = {};
  SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) { moduli(b).forEach(function (A) { A.tools.forEach(function (t) { if (!t.nascosto) (t.compiti || []).forEach(function (c) { var k = m.id + '/' + (c.id || c); (PRONTI[k] = PRONTI[k] || []).push({ a: linkLab(b, t) + '/' + encodeURIComponent(c.dati || c.id || c), t: t.title }); }); }); }); }); });
 }
 var L = PRONTI[v.key] || [];
 return !L.length ? '' : '<div class="si-nellab">' + L.map(function (x) { return '<a class="b" href="#' + x.a + '">' + ico('🔬') + 'Aprilo nel laboratorio con questi numeri' + (L.length > 1 ? ': ' + esc(x.t) : '') + '</a>'; }).join('') + '</div>';
}
/* dalla domanda alla pagina di teoria del suo argomento, e ritorno. Il collegamento compare solo dopo la risposta o la valutazione: prima si prova a ricordare.
 * RIT = la domanda da cui si è partiti: il suo passo nella cronologia, com'erano gli elenchi, e per ogni pagina di teoria aperta da lì quanti passi dista */
var RIT = null;
function risposta(v) {             // null = non ancora risposto adesso, 1 = la sapeva, 0 = no
 var q = bloccoDi(v).quesiti[v.id], k = v.key, L = (S.items[k] || {}).log || [], f = FATTI.filter(function (x) { return x.k === k; }).pop();
 if (q && q.a !== null && SEL[k] !== undefined) return SEL[k] === q.a && !(f && !f.sel && L.length && L[L.length - 1][1] === 'rv') ? 1 : 0;      // indovinata ma poi segnata a mano da rivedere: no
 return f && !f.sel && L.length ? (L[L.length - 1][1] === 'rv' ? 0 : 1) : null;      // f.sel: risposta poi tolta con "Riprova"
}
function allaTeoria(v, sa) {
 var b = bloccoDi(v); if (sa === null || !b.teoria || !b.teoria[v.u]) return '';
 return '<div class="si-coll"><a class="b si-vaiteo' + (sa ? '' : ' forte') + '" data-v="' + v.key + '" href="#m/' + b.materia + '/' + b.id + '/teoria/' + v.u + '" onclick="App.allaTeoria(event,\'' + v.key + '\')">' + ico('💡') + 'Vai alla teoria: ' + esc(nomiUnita(b)[v.u]) + '</a></div>';
}
function tornaDomanda() { return RIT && RIT.passi[PASSO] ? '<button class="b" onclick="App.tornaDomanda()">' + ico('‹') + 'Torna alla domanda</button>' : ''; }
/* Spiegazione di un quiz (dopo la risposta) e risposta svolta di una domanda aperta (coperta finché non la si apre) */
/* Risposte svolte, teoria e laboratori di un blocco arrivano quando servono (js/core/poi.js). Finché non ci sono: un segnaposto, riempito sul posto da riempi() */
function gr(b) { return b.materia + '/' + b.id; }
function haRisposta(b, id) { return !!b.risposte[id] || (!POI.pronto(gr(b)) && (SITO.abbozzi.senza[gr(b)] || []).indexOf(id) < 0); }
function attesa(b, v, che) { return '<div class="spiega si-attesa" data-gr="' + gr(b) + '" data-v="' + v.key + '" data-che="' + che + '">' + ATT + '</div>'; }
function spiega(b, id) {
 if (!POI.pronto(gr(b)) && haRisposta(b, id)) return attesa(b, BYKEY[SITO.key(b.materia, id)], 'spiega');
 var q = b.quesiti[id], t = [q.f, b.risposte[id]].filter(Boolean).join('\n');
 return t ? '<div class="spiega"><b>Spiegazione</b>' + SITO.testo(t.charAt(0).toUpperCase() + t.slice(1)) + '</div>' : '';
}
function svolta(b, v) {
 var r = b.risposte[v.id], poi = !POI.pronto(gr(b)) && haRisposta(b, v.id);
 return r || poi ? '<details class="sol" data-k="sol-' + v.key + '"><summary>Mostra la risposta <i aria-hidden="true">▸</i></summary>' + (poi ? attesa(b, v, 'svolta') : '<div class="spiega">' + SITO.testo(r) + '</div>') + nelLab(v) + '</details>' : '';
}
/* testo di una domanda: titolo in evidenza, ogni punto a) b) c) su una riga con in risalto quello della voce, note in fondo */
function testoDi(v, b, t) {
 var P = DOMANDE.pezzi(t), q = DOMANDE.chiesto(v, P); if (P.length < 2) return '<div class="si-tx">' + SITO.testo(t) + '</div>';
 return P.map(function (p) {
  var x = SITO.testo(p.t), sv = /^Lo svolgimento/.test(p.t) && strumentiDi(b, v.u).filter(function (y) { return /^Esercizi svolti/.test(y.title); })[0];
  if (p.k === 'titolo') return '<div class="si-tx"><b>' + x + '</b></div>';
  if (p.k === 'punto') return '<div class="si-tx si-pu' + (p === q ? ' si-qui' : '') + '">' + (p === q ? '<span class="si-voce">Da svolgere, </span>' : '') + p.l + ') ' + x + '</div>';
  if (p.k === 'testo') return '<div class="si-tx">' + x + '</div>';
  if (q && /^Ora rispondi/.test(p.t)) return '';                    // lo dice già la riga in risalto
  return '<div class="pg">' + (sv ? 'Svolgimento calcolato passo per passo: <a href="#' + linkLab(b, sv) + '">' + esc(sv.title) + '</a>' : x) + '</div>';
 }).join('');
}
function corpo(v) {
 var b = bloccoDi(v), q = b.quesiti[v.id], tx = b.testi[v.id], k = v.key;
 if (tx) return '<div class="ex">' + testoDi(v, b, tx.t) + '<div class="pg" style="margin-top:6px">Risposta aperta: rispondi a libro chiuso' + (haRisposta(b, v.id) ? ', confronta con la risposta svolta e valuta tu' : ', poi valuta tu') + ' con i pulsanti qui sotto.</div>' + svolta(b, v) + '</div>';
 if (!q) return '';
 var s = SEL[k], fatto = s !== undefined && q.a !== null, h = '<div class="ex">' + testoDi(v, b, q.t) + '<div class="opts" role="group" aria-label="Risposte">';
 q.o.forEach(function (o, i) {
  var c = 'opt';
  if (fatto) { if (i === q.a) c += ' good'; else if (i === s) c += ' bad'; } else if (s === i) c += ' sel';
  h += '<button class="' + c + '" ' + (fatto ? 'disabled' : '') + ' onclick="App.answer(\'' + k + '\',' + i + ')">' + opzione(o, i) + (fatto ? segno(i, q.a, s) : '') + '</button>';
 });
 h += '</div>';
 if (q.a === null) h += '<div class="warn">Correzione non attivata: ' + SITO.testo(q.f || '') + '. Rispondi a mente e valuta tu.</div>' + svolta(b, v);
 else if (fatto) {
  var ok = s === q.a;
  h += '<div class="fb ' + (ok ? 'okk' : 'no') + '">' + (ok ? ico('✅') + 'Corretta' : ico('❌') + 'Sbagliata · risposta giusta: ' + 'abcde'[q.a] + ')') + '</div><button class="b" onclick="App.retry(\'' + k + '\')">Riprova</button>';
  h += spiega(b, v.id) + nelLab(v);
 }
 return h + '</div>';
}
/* dopo uno sbaglio: che errore era, con un tocco (va nel registro della pagina Errori), e com'era andata le altre volte */
function tipoErrore(v, risposto, sbagliato) {
 if (!risposto) return '';
 var k = v.key, t = R.today(), x = ERRORI.di(S, k, t), P = ERRORI.prima(S, k, t).slice(0, 3), h = '';
 if (P.length) h += '<div class="pg si-gia">L\'avevi già sbagliata: ' + P.map(function (e) { return fmt(e.d) + ' (' + esc(e.tag) + (e.note ? ', «' + esc(e.note) + '»' : '') + ')'; }).join(' · ') + '</div>';
 if (sbagliato || x) h += '<div class="si-err" role="group" aria-label="Che errore era?"><span class="pg">Che errore era?</span><div class="si-tipi">' + ERRORI.TIPI.map(function (n) { var si = !!x && x.tag === n; return '<button class="pill' + (si ? ' on' : '') + '" aria-pressed="' + si + '" onclick="App.errore(\'' + k + '\',\'' + n + '\')">' + n + '</button>'; }).join('') + '</div>' +
  (x ? '<label class="si-nota">Nota <input value="' + esc(x.note) + '" placeholder="facoltativa" onchange="App.notaErrore(\'' + k + '\',this.value)"></label>' : '') + '</div>';
 return h;
}
/* negli elenchi: un quiz sbagliato adesso, o una domanda aperta segnata "da rivedere" adesso */
function erroreDi(v) {
 var q = bloccoDi(v).quesiti[v.id], k = v.key, s = SEL[k], L = (S.items[k] || {}).log || []; if (q && q.a !== null) return tipoErrore(v, s !== undefined, s !== q.a);
 return tipoErrore(v, FATTI.some(function (f) { return f.k === k; }), !!L.length && L[L.length - 1][1] === 'rv');      // l'ultima valutazione, non lo stato: una voce in ripasso resta "rv" anche dopo "Sicura"
}
/* ---------- lezioni: etichetta e filtro (SITO.lezioni in registro.js) ---------- */
var KLEZ = 'sito_uni_solo_lezione';
/* piccole scelte ricordate dal browser; se il browser non lascia scrivere valgono finché la pagina è aperta */
var SCELTE = {};
function scelta(k, x) { if (x !== undefined) { SCELTE[k] = x; try { localStorage.setItem(k, x); } catch (e) {} } else if (!(k in SCELTE)) { try { return localStorage.getItem(k); } catch (e) { return null; } } return SCELTE[k]; }
function soloLez(m) { return !!m.lezioni && scelta(KLEZ + '_' + m.id) === '1'; }
function tagLez(v) {
 var x = SITO.aLezione(v); if (!x) return '';
 if (x.fatto === 'si') {
  var dd = x.date.map(fmt).join(', '), L = SITO.byMateria[v.materia].lezioni, t = (v.typ === 'l' ? 'Tema svolto in aula il ' : v.typ === 'u' ? 'Trattato a lezione: ' : 'Fatto a lezione il ') + dd + (x.p ? ' · ' + L.fonte + ', p. ' + x.p : '') + (x.avviso ? ' · ' + x.avviso : '');
  return '<span class="tag lez" title="' + esc(t) + '"><span aria-hidden="true">🎓</span> a lezione ' + dd + (x.avviso ? ' (?)' : '') + '</span> ';
 }
 return x.fatto === 'no' ? '<span class="tag nolez" title="Non compare nelle lezioni registrate: resta qui perché viene dagli appunti, dalle schede o dai compiti">non fatto a lezione</span> ' : '';
}
/* con il filtro attivo restano gli argomenti trattati, le loro domande di teoria e gli esercizi svolti in aula (e sempre ciò che si è aperto da un collegamento) */
function daCollegamento(v) { return !!route[4] && (v.id === route[5] || (v.typ === 'u' && v.u === route[4])); }
function aLez(v) { var x = SITO.aLezione(v); return !!x && (x.fatto === 'si' || x.fatto === 'tema'); }
/* filtro per stato: '' = tutto, 'nv' = da fare, 'rv' = da rivedere; l'elenco resta fermo mentre si risponde (fermo()) */
var QUALI = '';
function haStato(S, v, q) { var it = S.items[v.key], s = it && it.s; return q === 'rv' ? s === 'rv' : s !== 'ok' && s !== 'rv'; }
function passa(m, v) { return daCollegamento(v) || ((!soloLez(m) || aLez(v)) && (!QUALI || haStato(fermo(), v, QUALI))); }
function filtri(m, voci) {
 var lez = soloLez(m), L = m.lezioni ? voci.filter(aLez).length : 0, V = lez ? voci.filter(aLez) : voci, n = function (q) { return V.filter(function (v) { return haStato(S, v, q); }).length; }, nv = n('nv'), rv = n('rv');
 var p = function (att, js, txt) { return '<button class="pill' + (att ? ' on' : '') + '" aria-pressed="' + att + '" onclick="App.' + js + '">' + txt + '</button>'; }, stati = QUALI || nv < V.length;
 if (!L && !stati) return '';
 return '<div class="filtro-lez" role="group" aria-label="Che cosa mostrare">' + p(!lez && !QUALI, 'mostra(\'' + m.id + '\')', 'Tutto (' + voci.length + ')') +
  (stati ? p(QUALI === 'nv', 'quali(\'nv\')', 'Da fare (' + nv + ')') + p(QUALI === 'rv', 'quali(\'rv\')', 'Da rivedere (' + rv + ')') : '') +
  (L ? p(lez, 'lezFiltro(\'' + m.id + '\',' + (lez ? 0 : 1) + ')', '🎓 Solo fatto a lezione (' + L + ')') : '') + '</div>';
}
function vLezioni(m) {
 var L = m.lezioni; if (!L) return '';
 var dove = {}; m.blocchi.forEach(function (b) { b.dispense.forEach(function (d) { d.unita.forEach(function (u) { dove[u.id] = { b: b, u: u }; }); }); });
 return '<div class="card"><details data-k="lezioni-' + m.id + '"><summary class="si-ap"><h2>' + FR + ico('🎓') + 'Lezione per lezione</h2> <span class="pg">(' + L.lezioni.length + ')</span></summary><div class="mu" style="margin:6px 0">' + esc(L.nota) + ' <a href="' + esc(L.url) + '" target="_blank" rel="noopener">' + esc(L.fonte) + '</a>.</div>' +
  L.lezioni.map(function (x) {
   return '<div class="row"><div class="lab"><b>' + fmt(x.d) + '</b> · ' + esc(x.t) + ' <span class="pg">libro p. ' + x.p + '</span>' + (x.u.length ? '<div class="unita-lez">' + x.u.map(function (id) { var y = dove[id]; return '<a href="#m/' + m.id + '/' + y.b.id + '/disp/' + id + '">Blocco ' + y.b.n + ': ' + esc(y.u.nome.replace(/^\d+ · /, '')) + '</a>'; }).join('') + '</div>' : '') + '</div></div>';
  }).join('') + '</details></div>';
}
/* riga di un elenco: nome, tipo e pagina; sotto, a domanda chiusa, di che cosa parla. dove = davanti alla pagina ("Blocco 3") */
function row(v, first, showType, dove) {
 var b = bloccoDi(v), q = b.quesiti[v.id], has = q || b.testi[v.id], tipo = showType ? tipoNome(SITO.byMateria[b.materia], v.typ) : '', stato = tagLez(v) + tag(v.key, route[0] === 'oggi');
 var pg = [dove || '', tipo && v.label.indexOf(tipo) ? tipo : '', esc((v.pg || '').replace(/ \(numero = ordine[^)]*\)/, ''))].filter(Boolean).join(' · ');
 var lab = '<div class="lab"><b>' + (has ? esc(v.label) : '<a href="#' + dovE(v) + '">' + esc(v.label) + '</a>') + '</b> <span class="pg">' + pg + '</span>' + (has ? '<span class="si-ant">' + SITO.testo(DOMANDE.riga(v, b)) + '</span>' : '') + '</div>' + (stato ? '<span class="si-st' + (/^<span class="tag ok/.test(stato) ? ' si-breve' : '') + '">' + stato + '</span>' : '');
 if (!has) return '<div class="row si-arg ' + (first ? 'first' : '') + '">' + lab + '<span class="si-val">' + btns(v.key) + '</span></div>';
 // la valutazione sta dentro: prima si legge e si risponde, poi si segna com'è andata
 return '<details class="voce' + (first ? ' first' : '') + '" data-k="' + v.key + '"><summary><div class="row first">' + lab + '<span class="apri"><span>' + (q ? 'Rispondi' : 'Apri') + ' </span><i aria-hidden="true">▸</i></span></div></summary>' +
  '<div class="dentro">' + corpo(v) + '<div class="val" role="group" aria-label="Com\'è andata"><span class="pg si-come">Com\'è andata?</span> ' + btns(v.key) + '<button class="b si-pross" onclick="App.prossima(this)" title="Chiude questa e apre quella dopo (tasto N)">Prossima <span aria-hidden="true">›</span></button></div>' + allaTeoria(v, risposta(v)) + erroreDi(v) + '</div></details>';
}
function stato(k) { var it = S.items[k]; return it && it.s === 'ok' ? 'sicura' : it && it.s === 'rv' ? 'da rivedere' : 'da fare'; }
function tagStato(k) { return tag(k) || '<span class="tag si-nuova">da fare</span>'; }
function barra(s, att) { return '<div class="bar"' + (att || '') + '><i style="width:' + (s.n ? 100 * s.ok / s.n : 0) + '%"></i></div>'; }
function sumHTML(keys) {
 var s = R.riepilogo(S, keys);
 return barra(s) + '<div class="mu">' + s.ok + ' sicure · ' + s.rv + ' da rivedere · ' + s.nv + ' da fare <span class="pg">(su ' + s.n + ')</span></div>';
}
function giorni(m) { return m.esame ? R.dn(m.esame) - R.dn(R.today()) : null; }
function prova(m) { return m.prova || 'esame'; } // es. '1° compitino' per Algebra
function cdText(m) {
 var d = giorni(m); if (d === null) return '';
 var p = prova(m), P = p.charAt(0).toUpperCase() + p.slice(1);
 var data = new Date(m.esame + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
 return d > 0 ? P + ' ' + data + ' · ' + (d > 1 ? 'mancano ' + d + ' giorni' : 'domani') : d === 0 ? 'Oggi è il giorno: in bocca al lupo!' : P + ' passato';
}

/* conto alla rovescia corto per la testata: "20 giorni", "domani", "oggi" ('' senza data o a prova passata) */
function cdBreve(m) { var d = giorni(m); return d === null || d < 0 ? '' : d === 0 ? 'oggi' : d === 1 ? 'domani' : d + ' giorni'; }
/* materie dalla prova più vicina; quelle senza data o già passate in fondo (L: quali; se manca, quelle dell'anno scelto, ANNI, js/core/registro.js) */
function vicine(L) {
 var g = function (m) { var d = giorni(m); return d === null || d < 0 ? 1e6 : d; };
 return (L || ANNI.materie()).map(function (m, i) { return [g(m), i, m]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
}
/* materie di Oggi, dei piani e dei conti alla rovescia: l'anno scelto più quelle con una prova davanti */
function attive() { return ANNI.attive(SITO.materie, ANNI.scelta(), R.today()); }
/* ---------- impegni dal calendario (dati/calendario.js) ---------- */
/* la dispensa ha almeno una pagina di teoria? */
function haTeoria(b, d) { return !!b.teoria && d.unita.some(function (u) { return b.teoria[u.id]; }); }
function linkBlocchi(e) {
 var m = SITO.byMateria[e.materia]; if (!m) return '';
 var L = [];
 (e.dispense || []).forEach(function (did) { m.blocchi.forEach(function (b) { b.dispense.forEach(function (d) { if (d.id !== did) return; var n = esc(d.nome.split(' – ')[0]), q = '#m/' + m.id + '/' + b.id, T = e.tipo === 'Teoria' && haTeoria(b, d);
  if (T) L.push('<a class="pill" href="' + q + '/teoria/' + d.id + '">' + ico('💡') + n + ' · teoria</a>');
  L.push('<a class="pill" href="' + q + '/disp">' + n + (T ? ' · argomenti' : '') + '</a>'); }); }); });
 (e.blocchi || []).forEach(function (bid) { m.blocchi.forEach(function (b) { if (b.id === bid) L.push('<a class="pill" href="#m/' + m.id + '/' + b.id + '/tipo">Blocco ' + b.n + ' · esercizi</a>'); }); });
 return L.length ? '<div class="sub si-imp-l">' + L.join('') + '</div>' : '';
}
function impegno(e, conVoci) {
 var noto = SITO.byMateria[e.materia], voci = (e.voci || []).map(function (id) { return BYKEY[SITO.key(e.materia, id)]; }).filter(Boolean);
 var h = '<div class="row si-imp"><div class="lab"><span class="tag">' + esc(e.fascia) + '</span> <b>' + esc(e.tipo) + '</b>' + (e.titolo ? ' · ' + esc(e.titolo) : '') +
  (noto ? '' : ' <span class="pg">(materia non ancora nel sito)</span>') + (e.testo ? '<div class="pg" style="margin-top:4px">' + esc(e.testo) + '</div>' : '') + '</div></div>';
 if (!conVoci) return h;
 h += linkBlocchi(e);
 if (voci.length) h += '<details class="ind" data-k="cal-' + esc(e.d + '-' + e.fascia + '-' + e.tipo) + '"><summary class="mu">' + FR + 'Domande segnate in calendario (' + voci.length + '): ' + voci.map(function (v) { return esc(v.label.replace('Recupero attivo – domanda ', 'RA ')); }).join(', ') + '</summary>' + voci.map(function (v, i) { return row(v, i === 0, true); }).join('') + '</details>';
 return h;
}
function vCalendario() {
 var C = window.CALENDARIO; if (!C || !C.eventi) return '';
 var t = R.today(), oggi = C.eventi.filter(function (e) { return e.d === t; }), dopo = C.eventi.filter(function (e) { return e.d > t; });
 var agg = C.aggiornato ? new Date(C.aggiornato).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '?';
 var h = '<div class="card"><h2>In programma oggi (' + oggi.length + ')</h2><div class="pg">Dal calendario · ultima modifica ' + esc(agg) + (t > C.a ? ' · <span style="color:var(--rv)">dati vecchi: il calendario non copre oggi</span>' : '') + '</div>' +
  (oggi.length ? oggi.map(function (e) { return impegno(e, true); }).join('') : '<div class="mu" style="margin-top:6px">Nessun impegno di studio in calendario per oggi.</div>');
 if (dopo.length) {
  var giorni = []; dopo.forEach(function (e) { if (giorni.indexOf(e.d) < 0) giorni.push(e.d); });
  h += '<details class="si-cal" data-k="cal-prossimi"><summary class="si-ap"><h3 class="si-gr">' + FR + 'Prossimi giorni in calendario</h3></summary>' + giorni.map(function (d) {
   var label = new Date(d + 'T12:00:00Z').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
   return '<div style="margin-top:10px"><b>' + esc(label) + '</b></div>' + dopo.filter(function (e) { return e.d === d; }).map(function (e) { return impegno(e, false) + ((e.voci || []).length ? '<div class="pg">Domande: ' + e.voci.map(function (id) { var v = BYKEY[SITO.key(e.materia, id)]; return v ? esc(v.label) : ''; }).filter(Boolean).join(', ') + '</div>' : ''); }).join('');
  }).join('') + '</details>';
 }
 return h + '</div>';
}

/* ---------- viste ---------- */
/* In Oggi e in Punti deboli gli elenchi restano quelli di quando si è aperta la pagina: rispondere cambia lo stato della voce, ma la domanda
 * non deve sparire o spostarsi prima che si siano letti l'esito e la spiegazione. */
var FERMO = null;
function fermo() { return FERMO || (FERMO = JSON.parse(JSON.stringify(S))); }
var TUTTI = {};          // materie di cui, in Oggi, si vedono tutti i ripassi
function vOggi() {
 var t = R.today(), S0 = fermo();
 var rvs = VOCI.filter(function (v) { var it = S0.items[v.key]; return it && it.s === 'rv'; });
 // in scadenza: prima la materia con l'esame più vicino, poi la data di ritorno
 var pri = function (v) { var d = giorni(SITO.byMateria[v.materia]); return d === null || d < 0 ? 9999 : d; };
 var due = rvs.filter(function (v) { return S0.items[v.key].due <= t; }).sort(function (a, b) { return pri(a) - pri(b) || S0.items[a.key].due.localeCompare(S0.items[b.key].due); });
 var fut = rvs.filter(function (v) { return S0.items[v.key].due > t; }).sort(function (a, b) { return S0.items[a.key].due.localeCompare(S0.items[b.key].due); });
 var restano = due.filter(function (v) { var it = S.items[v.key]; return it && it.s === 'rv' && it.due <= t; }).length, fatte = due.length - restano;
 var multi = SITO.materie.length > 1;
 var dove = function (v, sola) { return (multi && !sola ? esc(breve(SITO.byMateria[v.materia])) + ' blocco ' : 'Blocco ') + bloccoDi(v).n; };
 // ripassi in arrivo: un titoletto quando cambia il giorno
 var delGiorno = function (v) { var g = S0.items[v.key].due; return R.dn(g) - R.dn(t) === 1 ? 'Domani' : esc(giornoIt(g).replace(/^./, function (c) { return c.toUpperCase(); })); };
 var inArrivo = function () { return fut.map(function (v, i) { var n = delGiorno(v), primo = !i || n !== delGiorno(fut[i - 1]); return (primo ? '<h3 class="si-gr">' + n + '</h3>' : '') + row(v, primo, true, dove(v)); }).join(''); };
 // ripassi di oggi, materia per materia: se sono tanti si vedono i più vecchi della prima materia, il resto a richiesta
 var tanti = due.length > 12, perMateria = SITO.materie.map(function (m) { return [m, due.filter(function (v) { return v.materia === m.id; })]; }).filter(function (x) { return x[1].length; }).sort(function (a, b) { return due.indexOf(a[1][0]) - due.indexOf(b[1][0]); });
 var diOggi = function () { return perMateria.map(function (x, i) {
  var m = x[0], L = x[1], quante = !tanti || TUTTI[m.id] || L.length <= 10 ? L.length : 8, tit = multi ? ico(icona(m)) + esc(breve(m)) + ' <span class="pg">(' + L.length + ')</span>' : '';
  var righe = L.slice(0, quante).map(function (v, j) { return row(v, !j, true, dove(v, true)); }).join('') + (quante < L.length ? '<button class="b si-altri" onclick="App.tutti(\'' + m.id + '\',' + quante + ')">Mostra ' + (L.length - quante === 1 ? 'l\'altra' : 'le altre ' + (L.length - quante)) + '</button>' : '');
  return !multi ? righe : tanti && perMateria.length > 1 ? '<details class="si-grd" data-k="rivedere-' + m.id + '"' + (i ? '' : ' open') + '><summary class="si-ap"><h3 class="si-gr">' + FR + tit + '</h3></summary>' + righe + '</details>' : '<h3 class="si-gr">' + tit + '</h3>' + righe;
 }).join(''); };
 var una = RAPIDO.conta(carteOggi(), S, t).scadute, cal = vCalendario(), ora = window.CALENDARIO && (CALENDARIO.eventi || []).some(function (e) { return e.d === t; });
 var h = schedaProva() + vHero(restano) + (ora ? cal : '');
 if (due.length) h += '<div class="card" id="rivedere"><div class="si-tit"><h2>' + (restano ? 'Da rivedere oggi (' + restano + ')' : ico('✓') + 'Ripassi di oggi finiti') + '</h2>' + (una > 1 ? '<button class="b" onclick="App.rapOggi()">' + ico('▶') + 'Una alla volta: ' + una + ' domande</button>' : '') + '</div><div class="mu" style="margin-bottom:4px">' + (restano ? 'Apri ogni voce, rispondi a libro chiuso e segna com\'è andata.' : '') + (fatte ? ' <b>' + quanti(fatte, 'fatta', 'fatte') + ' adesso</b>.' : '') + '</div>' + diOggi() + '</div>';
 h += (ora ? '' : cal) + vTutte();
 if (fut.length) h += '<div class="card"><details data-k="oggi-arrivo"><summary class="si-ap"><h2>' + FR + 'In ripasso nei prossimi giorni (' + fut.length + ')</h2></summary>' + inArrivo() + '</details></div>';
 if (COPIE.serveFile(CASSETTO, S, t)) h += '<div class="card"><h2>Copia di sicurezza</h2><div class="mu">I progressi stanno solo in questo browser: ' + (COPIE.file(CASSETTO).g ? 'l\'ultimo file salvato è di ' + giornoDi(COPIE.file(CASSETTO).g) : 'non hai ancora salvato un file') + '.</div><div class="row first"><button class="b" onclick="App.exp()">Salva un file</button><button class="b" onclick="App.rimandaFile()">Più avanti</button></div></div>';
 h += '<div class="card"><details data-k="oggi-chiusura"><summary class="si-ap"><h2>' + FR + 'Chiusura sessione</h2></summary><div class="mu">A fine sessione: cosa è sicuro, cosa è da rivedere, errori ricorrenti.</div><button class="b" onclick="App.chiusura()">Genera riga di chiusura</button><pre id="chiu" style="white-space:pre-wrap"></pre></details></div>';
 return h;
}
/* Tutte le materie in breve: una riga ciascuna, dalla prova più vicina, con il piano completo da aprire sotto.
 * La scelta "piani completi" (ASPETTO.piani, pulsante in alto o pannello Aa) mostra invece i piani per intero, uno dopo l'altro. */
function vTutte() {
 var tutti = ASPETTO.get('piani'), cambia = '<button class="b" onclick="App.piani(' + !tutti + ')">' + (tutti ? 'Mostra le materie in breve' : 'Mostra i piani completi') + '</button>';
 if (tutti) return '<div class="si-tit si-destra">' + cambia + '</div>' + attive().map(vPiano).join('');
 return '<div class="card"><div class="si-tit"><h2>Le tue materie</h2>' + cambia + '</div>' + vicine(attive()).map(function (m) {
  var s = R.riepilogo(S, keysMateria(m)), P = m.esame ? piano(m) : null;
  var sotto = s.ok + ' di ' + s.n + ' sicure' + (s.rv ? ' · <span class="si-rv">' + s.rv + ' da rivedere</span>' : '') + (P && P.fase === 'studio' && P.mancano ? ' · circa ' + quanti(P.alGiorno, 'voce', 'voci') + ' al giorno' : '');
  return '<div class="si-mat si-tinta"' + COPERTINE.stile(m.id) + '><div class="si-mat-n"><a href="#m/' + m.id + '">' + ico(icona(m)) + esc(breve(m)) + '</a><span class="pg">' + quando(m) + '</span></div>' +
   '<div class="si-mat-p">' + barra(s) + '<span class="pg">' + sotto + '</span></div>' + linkContinua(m) +
   (P ? '<details class="si-piano" data-k="piano-' + m.id + '"><summary class="si-ap">' + FR + 'Piano blocco per blocco<span class="si-voce"> di ' + esc(breve(m)) + '</span></summary>' + corpoPiano(m, P) + '</details>' : '') + '</div>';
 }).join('') + '</div>';
}
/* "esame il 13 gennaio · 20 giorni" */
function quando(m) {
 var d = giorni(m); if (d === null) return 'nessuna data fissata'; if (d < 0) return esc(prova(m)) + ' passato';
 return esc(prova(m)) + ' il ' + esc(new Date(m.esame + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })) + ' · <b>' + (d > 1 ? 'mancano ' + d + ' giorni' : cdBreve(m)) + '</b>';
}
/* dove riprendere: l'ultimo argomento o laboratorio aperto, altrimenti il primo ancora da fare secondo il piano */
function continua(m) {
 var x = ultimi()[m.id]; if (x && x.h && blocco(m, x.h.split('/')[2])) return x;
 var P = m.esame ? piano(m) : null, b = (P && P.oggi && blocco(m, P.oggi)) || m.blocchi.filter(function (y) { return prossimaUnita(m, y); })[0] || m.blocchi[0], u = b && prossimaUnita(m, b);
 return b ? { h: 'm/' + m.id + '/' + b.id + '/disp' + (u ? '/' + u.id : ''), t: 'Blocco ' + b.n + ' · ' + (u ? nomiUnita(b)[u.id] : titoloBlocco(b)) } : null;
}
function linkContinua(m) { var x = continua(m); return x ? '<a class="b si-cont" href="#' + esc(x.h) + '"><span>' + ico('▶') + 'Continua<span class="si-voce"> ' + esc(breve(m)) + '</span></span><small>' + esc(x.t) + '</small></a>' : ''; }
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
/* pulsante dell'impegno principale: la teoria della dispensa, gli esercizi del blocco se è uno solo, altrimenti la pagina della materia */
function azPrincipale(e) {
 var m = SITO.byMateria[e.materia], D = null, B = (e.blocchi || []).length === 1 && m ? blocco(m, e.blocchi[0]) : null, az = function (h, t, s) { return '<a class="az pri" href="#' + esc(h) + '"><span class="t">' + ico('▶') + esc(t) + '</span><span class="s">' + esc(s) + '</span></a>'; };
 if (!m) return '';
 if (e.tipo === 'Teoria') (e.dispense || []).forEach(function (id) { m.blocchi.forEach(function (b) { b.dispense.forEach(function (d) { if (!D && d.id === id && haTeoria(b, d)) D = { b: b, d: d }; }); }); });
 if (D) return az('m/' + m.id + '/' + D.b.id + '/teoria/' + D.d.id, 'Apri la teoria', D.d.nome);
 if (B) return az('m/' + m.id + '/' + B.id + '/tipo', 'Apri gli esercizi', titoloBlocco(B));
 return az('m/' + m.id, 'Apri ' + breve(m), 'tutti i blocchi della materia');
}
/* riquadro in cima a Oggi: cosa fare adesso, in tre pulsanti. Se oggi c'è un impegno in calendario comanda quello, altrimenti il piano */
function vHero(nDue) {
 var t = R.today(), C = window.CALENDARIO;
 var m = SITO.materie.filter(function (x) { var d = giorni(x); return d !== null && d >= 0; }).sort(function (a, b) { return giorni(a) - giorni(b); })[0] || ANNI.materie()[0] || SITO.materie[0];
 var P = m && m.esame ? piano(m) : null;
 var b = P && P.oggi ? m.blocchi.filter(function (x) { return x.id === P.oggi; })[0] : null;
 var x = b ? P.blocchi.filter(function (y) { return y.id === b.id; })[0] : null;
 var ev = C && C.eventi ? C.eventi.filter(function (e) { return e.d === t; }) : [];
 var pr = P && P.fase === 'esame' ? null : PUNTI.principale(C, t, function (id) { return SITO.byMateria[id] ? giorni(SITO.byMateria[id]) : null; }), altri = ev.filter(function (e) { return e !== pr; });
 var titolo = pr ? 'Oggi: ' + esc(pr.tipo) + (pr.titolo ? ' · ' + esc(pr.titolo) : '') : b ? 'Oggi: ' + esc(b.titolo) : P && P.fase === 'esame' ? 'Oggi è ' + (m.prova ? 'il ' + esc(m.prova) : 'l\'esame') + ': in bocca al lupo!' : P && P.fase === 'finale' ? 'Oggi: ripasso finale' : 'Oggi';
 var sotto = [];
 if (pr) sotto.push('Dal calendario, ' + esc(pr.fascia) + '.');
 if (altri.length) sotto.push((pr ? 'Anche: ' : 'Dal calendario: ') + altri.map(function (e) { return esc(e.tipo) + ' (' + esc(e.fascia) + ')'; }).join(' · '));
 if (!pr && x && x.mancano) sotto.push('Obiettivo del piano: ' + (x.da === x.a ? 'finire oggi questo blocco (' + quanti(x.mancano, 'voce', 'voci') + ').' : 'circa ' + quanti(Math.ceil(x.mancano / x.giorni), 'voce', 'voci') + ' al giorno su questo blocco, fino a ' + esc(giornoIt(x.a)) + '.'));
 else if (P && P.fase === 'finale' && (!pr || pr.materia === m.id)) sotto.push('Chiudi i ripassi in scadenza e lavora sui punti deboli.');
 var az = [], ap = pr ? azPrincipale(pr) : '';
 if (ap) az.push(ap);
 else if (b) {
  var u = prossimaUnita(m, b), fatte = x.voci - x.mancano;
  az.push('<a class="az pri" href="#m/' + m.id + '/' + b.id + '/disp' + (u ? '/' + u.id : '') + '"><span class="t">' + ico('▶') + (fatte ? 'Riprendi' : 'Inizia') + ' il Blocco ' + b.n + '</span><span class="s">' + fatte + ' su ' + x.voci + ' sicure' + (u ? ' · prossimo: ' + esc(u.nome.replace(/^\d+ · /, '')) : '') + '</span></a>');
 } else az.push('<a class="az pri" href="#punti"><span class="t">' + ico('▶') + 'Punti deboli</span><span class="s">gli argomenti dove sbagli di più</span></a>');
 az.push(nDue ? '<button class="az" onclick="App.vaiA(\'rivedere\')"><span class="t">' + ico('↻') + 'Da rivedere oggi: ' + nDue + '</span><span class="s">ripassi in scadenza, qui sotto</span></button>' : '<div class="az spento"><span class="t">' + ico('✓') + 'Nessun ripasso in scadenza</span><span class="s">i "da rivedere" tornano qui quando scadono</span></div>');
 az.push('<a class="az" href="#rapido"><span class="t">' + ico('⚡') + 'Ripasso rapido</span><span class="s">domande una alla volta, corrette dal sito</span></a>');
 if (pr && SITO.byMateria[pr.materia]) m = SITO.byMateria[pr.materia];
 return '<div class="card hero2 si-tinta"' + COPERTINE.stile(m && m.id) + '>' + COPERTINE.di(m && m.id) + '<h1>' + titolo + '</h1>' + (sotto.length ? '<div class="sotto">' + sotto.join('<br>') + '</div>' : '') + '<div class="azioni">' + az.join('') + '</div></div>';
}
/* ---------- conto alla rovescia, piano e punti deboli (js/core/punti.js) ---------- */
var giornoIt = function (s) { return new Date(s + 'T12:00:00Z').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' }); };
function piano(m) { return PUNTI.piano(S, m.blocchi.map(function (b) { return { id: b.id, n: b.n, titolo: b.titolo, keys: keysBlocco(m, b) }; }), m.esame, R.today()); }
function vPiano(m) {
 if (!m.esame) return '';
 var P = piano(m);
 return '<div class="card"><h2>' + (SITO.materie.length > 1 ? esc(m.nome) + ' · ' : '') + (m.prova ? 'Il piano fino al ' + esc(m.prova) : 'Il piano fino all\'esame') + (P.giorni > 0 ? ' <span class="pg">(' + P.giorni + ' giorni)</span>' : '') + '</h2>' + corpoPiano(m, P) + '</div>';
}
function corpoPiano(m, P) {
 var t = R.today(), C = window.CALENDARIO;
 var fasi = {
  studio: 'Servono circa <b>' + P.alGiorno + ' voci al giorno</b> (argomenti ed esercizi: ' + P.mancano + ' non ancora sicure in ' + P.giorniStudio + ' giorni). Dal ' + esc(giornoIt(P.ultimoInizio)) + ' solo ripasso finale: un nuovo "da rivedere" non farebbe in tempo a chiudere i suoi ritorni (' + R.INTERVALS.join('+') + ' giorni).',
  finale: 'Fase di ripasso finale: chiudi i "da rivedere" in scadenza e ripassa i punti deboli; ' + P.mancano + ' voci non ancora sicure.',
  esame: 'Oggi è ' + (m.prova ? 'il ' + esc(m.prova) : 'l\'esame') + ': in bocca al lupo!', passato: m.prova ? esc(m.prova.charAt(0).toUpperCase() + m.prova.slice(1)) + ' passato.' : 'Esame passato.'
 };
 var h = '<div class="mu">' + (P.mancano || P.fase !== 'studio' ? fasi[P.fase] : 'Tutte le voci sono sicure: tieni vivi i ritorni in scadenza.') + '</div><div class="piano">';
 P.blocchi.forEach(function (x) {
  var b = m.blocchi.filter(function (y) { return y.id === x.id; })[0], ses = PUNTI.sessioni(C, SITO, m.id, x.id, t), qui = P.oggi === x.id;
  var s = R.riepilogo(S, keysBlocco(m, b));
  var quando = x.mancano === 0 ? 'completo' : x.da ? (qui ? '<b class="oggi-t">oggi</b> · ' : '') + esc(x.da === x.a ? giornoIt(x.da) : giornoIt(x.da) + ' → ' + giornoIt(x.a)) + ' · ~' + Math.ceil(x.mancano / x.giorni) + ' al giorno' : '';
  h += '<div class="riga-p' + (qui ? ' qui' : '') + '"><div class="nm"><a href="#m/' + m.id + '/' + b.id + '">' + esc(b.titolo) + '</a><span class="pg">' + quando + (ses ? ' · in calendario: ' + ses + (ses === 1 ? ' sessione' : ' sessioni') : '') + '</span></div>' +
   barra(s) + '<div class="st">' + s.ok + '/' + s.n + ' sicure' + (s.rv ? ' · <span class="si-rv">' + s.rv + ' da rivedere</span>' : '') + '</div></div>';
 });
 h += '</div>';
 var deboli = PUNTI.argomenti(SITO, S, m.id).filter(function (a) { return a.stat.tentativi; }).slice(0, 3);
 if (deboli.length) h += '<div style="margin-top:12px"><b>Punti deboli</b> ' + deboli.map(function (a) { return '<a class="pill" href="#punti">' + esc(a.nome.split(' – ')[1] || a.nome) + ' · ' + Math.round(100 * a.stat.quota) + '% sbagli</a>'; }).join(' ') + '</div>';
 return h;
}
function quotaBar(q) { return '<div class="bar"><i style="width:' + Math.round(100 * (q || 0)) + '%;background:var(--rv)"></i></div>'; }
function statTxt(o) { return o.tentativi ? quanti(o.sbagli, 'sbaglio', 'sbagli') + ' su ' + quanti(o.tentativi, 'tentativo', 'tentativi') + ' (' + Math.round(100 * o.quota) + '%)' + (o.aperte ? ' · ' + o.aperte + ' ancora da rivedere' : '') + ' · voci provate: ' + o.provate + ' su ' + o.n : 'mai provato · ' + quanti(o.n, 'voce', 'voci'); }
function vPunti() {
 var t = R.today(), S0 = fermo(), h = testa('Punti deboli', 'In cima gli argomenti dove hai più voci da rivedere e sbagli di più. Sotto ognuno, gli esercizi da fare adesso.',
  ['Come si calcola', 'Contano i quiz sbagliati, le voci segnate "da rivedere" e gli errori nei laboratori, contro le risposte giuste e le voci segnate "sicura". Tra gli esercizi proposti, prima i ripassi scaduti, poi quelli mai provati.']);
 var senza = [], prima = true;
 vicine(SITO.materie.filter(function (m) { return ANNI.materie().indexOf(m) >= 0 || keysMateria(m).some(function (k) { return S0.items[k]; }); })).forEach(function (m) {
  var A = PUNTI.argomenti(SITO, S0, m.id), ora = {}, prov = A.filter(function (a) { return a.stat.tentativi; }), mai = A.filter(function (a) { return !a.stat.tentativi; });
  PUNTI.argomenti(SITO, S, m.id).forEach(function (a) { ora['d ' + a.blocco + ' ' + a.dispensa] = a.stat; a.unita.forEach(function (u) { ora['u ' + a.blocco + ' ' + u.id] = u.stat; }); });      // l'ordine è fermo, i numeri no
  if (!prov.length) { senza.push(m); return; }
  if (SITO.materie.length > 1) h += '<h2 style="margin:18px 0 8px">' + ico(icona(m)) + esc(m.nome) + '</h2>';
  prov.forEach(function (a, i) {
   var b = m.blocchi.filter(function (x) { return x.id === a.blocco; })[0], st = ora['d ' + a.blocco + ' ' + a.dispensa];
   var uDeb = a.unita.filter(function (u) { return u.stat.tentativi; }).slice(0, 3);
   var prop = PUNTI.proposti(S0, a.keys, function (k) { return BYKEY[k]; }, t, 6).map(function (k) { return BYKEY[k]; });
   h += '<div class="card"><details data-k="punti-' + a.dispensa + '"' + (prima ? ' open' : '') + '><summary class="si-ap"><b>' + FR + (i + 1) + '. ' + esc(a.nome) + '</b> <span class="pg">Blocco ' + a.n + '</span>' + quotaBar(st.quota) + '<div class="pg">' + esc(statTxt(st)) + '</div></summary>';
   h += '<div class="ind"><div class="pg" style="margin-top:6px">Argomenti più deboli:</div>' + uDeb.map(function (u) { return '<div style="margin-top:4px"><b>' + esc(u.nome) + '</b> <span class="pg">' + esc(u.rif || '') + ' · ' + esc(statTxt(ora['u ' + a.blocco + ' ' + u.id])) + '</span>' + collegati(m, b, u.id) + '</div>'; }).join('');
   h += '<div class="pg" style="margin-top:8px">Esercizi proposti (' + prop.length + '):</div>' + (prop.length ? prop.map(function (v, j) { return row(v, j === 0, true); }).join('') : '<div class="mu">Tutte le voci di questa ' + et(SITO.byMateria[a.materia], 'dispensa') + ' sono sicure.</div>') +
    '<div style="margin-top:6px"><a class="pill" href="#m/' + m.id + '/' + a.blocco + '/disp">Apri il blocco</a></div></div></details></div>';
   prima = false;
  });
  if (mai.length) h += '<div class="card"><details data-k="mai-' + m.id + '"><summary class="si-ap"><h3 class="si-gr">' + FR + 'Mai provati (' + mai.length + ')</h3></summary><div class="mu">Nessuna risposta registrata: non si può dire se sono punti deboli.</div><div class="si-coll">' + mai.map(function (a) { return '<a class="pill" href="#m/' + m.id + '/' + a.blocco + '/disp">' + esc(a.nome) + '</a>'; }).join('') + '</div></details></div>';
 });
 if (senza.length) h += '<div class="card"><div class="mu">' + (prima ? 'Ancora nessun dato' : 'Ancora nessun dato per ' + senza.map(function (m) { return esc(m.nome); }).join(', ')) + ': rispondi ai quesiti o segna le voci "sicura"/"da rivedere" e qui comparirà la mappa.</div></div>';
 return h;
}
/* pulsanti di una materia: dove riprendere, laboratori, formule */
function nFormule(m, b) { var F = (window.FORMULARI || {})[m.id]; return F && window.Formulario ? F.formule.filter(function (f) { return !b || f.b === b.n; }).length : 0; }
function nLab(m) { return m.blocchi.reduce(function (n, b) { return n + strumentiDi(b).length; }, 0); }
function azioni(m) {
 var nl = nLab(m), nf = nFormule(m);
 return '<div class="si-az si-az-m">' + linkContinua(m) + (nl ? '<a class="b" href="#laboratori/' + m.id + '">' + ico('🔬') + 'Laboratori <span class="pg">(' + nl + ')</span></a>' : '') + (nf ? '<a class="b" href="#formule/' + m.id + '">' + ico('📐') + 'Formule <span class="pg">(' + nf + ')</span></a>' : '') + '</div>';
}
function vMaterie() {
 return testa('Materie') + ANNI.pulsanti() + '<div class="si-materie">' + vicine().map(function (m) {
  return '<div class="card si-tinta"' + COPERTINE.stile(m.id) + '>' + COPERTINE.di(m.id) + '<h2><a href="#m/' + m.id + '">' + ico(icona(m)) + esc(m.nome) + '</a></h2><div class="mu">' + quando(m) + '</div>' + sumHTML(keysMateria(m)) + azioni(m) + '</div>';
 }).join('') + '</div>';
}
function vMateria(m) {
 var h = crumb([['Materie', 'materie'], [m.nome]]) + '<div class="si-apre si-tinta"' + COPERTINE.stile(m.id) + '>' + COPERTINE.di(m.id) + '<div>' + testa(esc(m.nome), esc(cdText(m)) + (m.fonte ? '<div class="pg">' + esc(m.fonte) + '</div>' : '') + sumHTML(keysMateria(m))) + azioni(m) + '</div></div>' + '<div class="card"><h2>Blocchi</h2><div class="piano">';
 // blocchi previsti dal piano (anche in preparazione) più quelli già caricati che il piano non nomina (simulatori, ...)
 var piano = (m.piano || []).slice();
 m.blocchi.forEach(function (b) { if (!piano.some(function (p) { return p[0] === b.n; })) piano.push([b.n, b.titolo.replace(/^Blocco \d+\s*[–·-]\s*/, '')]); });
 piano.sort(function (x, y) { return x[0] - y[0]; }).forEach(function (p) {
  var b = m.blocchi.filter(function (x) { return x.n === p[0]; })[0];
  if (!b) { h += '<div class="riga-p"><div class="nm"><b>Blocco ' + p[0] + ' · ' + esc(p[1]) + '</b> <span class="tag">in preparazione</span></div></div>'; return; }
  var s = R.riepilogo(S, keysBlocco(m, b)), nl = strumentiDi(b).length;
  h += '<div class="riga-p"><div class="nm"><a href="#m/' + m.id + '/' + b.id + '">Blocco ' + p[0] + ' · ' + esc(p[1]) + '</a><span class="pg">' + b.dispense.length + ' ' + et(m, b.dispense.length === 1 ? 'dispensa' : 'dispense') + (nl ? ' · 🔬 ' + nl + (nl === 1 ? ' laboratorio' : ' laboratori') : '') + '</span></div>' +
   barra(s) + '<div class="st">' + s.ok + '/' + s.n + ' sicure' + (s.rv ? ' · <span class="si-rv">' + s.rv + ' da rivedere</span>' : '') + '</div></div>';
 });
 return h + '</div></div>' + ripassoGenerale(m) + vLezioni(m);
}
function moduli(b) { return [].concat(b.atlante || []).map(function (n) { return window[n]; }).filter(Boolean); }
function strumentiDi(b, u) {
 var T = [];
 moduli(b).forEach(function (A) { A.tools.forEach(function (t) { if (!t.nascosto && (!u || t.units.indexOf(u) >= 0)) T.push(t); }); });
 return T;
}
function linkLab(b, t) { return 'm/' + b.materia + '/' + b.id + '/vis/' + t.id; }
/* laboratori e formule di un argomento */
function collegati(m, b, u) {
 var L = strumentiDi(b, u), F = window.Formulario && window.FORMULARI[m.id] ? window.FORMULARI[m.id].formule.filter(function (f) { return f.b === b.n && f.u === u; }) : [];
 if (!L.length && !F.length) return '';
 return '<div class="si-coll">' + L.map(function (t) { return '<a class="b" href="#' + linkLab(b, t) + '">' + ico('🔬') + '<span class="si-voce">Laboratorio: </span>' + esc(t.title) + '</a>'; }).join('') +
  F.map(function (f) { return '<a class="b" href="#formule/' + m.id + '/' + f.id + '">' + ico('📐') + '<span class="si-voce">Formula: </span>' + f.t + '</a>'; }).join('') + '</div>';
}
/* pulsanti "precedente" e "successivo" con il nome di dove portano */
function avantiIndietro(che, pr, su) {
 return (pr ? '<a class="b" rel="prev" href="#' + pr[0] + '" title="' + esc(pr[1]) + '">' + ico('‹') + '<span class="si-testo">Precedente</span><span class="si-voce">: ' + che + ' ' + esc(pr[1]) + '</span></a>' : '') +
  (su ? '<a class="b" rel="next" href="#' + su[0] + '" title="' + esc(su[1]) + '"><span class="si-testo">Successivo</span><span class="si-voce">: ' + che + ' ' + esc(su[1]) + '</span> ' + '<span aria-hidden="true">›</span></a>' : '');
}
/* tessera di un laboratorio: titolo e che cosa si fa (desc dello strumento, altrimenti i suoi argomenti) */
function tessera(b, t, nomi) { return '<a class="lab-b" href="#' + linkLab(b, t) + '"><b>' + ico('🔬') + esc(t.title) + '</b><span>' + esc(t.desc || t.units.map(function (u) { return nomi[u]; }).filter(Boolean).slice(0, 3).join(' · ')) + '</span></a>'; }
/* pagina di un solo laboratorio: #m/<materia>/<blocco>/vis/<strumento>[/<dati>] */
function vLab(m, b, t) {
 var L = strumentiDi(b), i = L.indexOf(t), nomi = nomiUnita(b), v = function (x) { return x ? [linkLab(b, x), x.title] : null; }, base = 'm/' + m.id + '/' + b.id;
 return crumb([[breve(m), 'm/' + m.id], ['Blocco ' + b.n, base], ['Laboratori del blocco', base + '/vis']]) +
  '<div class="si-tit si-lab"><h1 class="tit">' + esc(t.title) + '</h1>' + (L.length > 1 ? '<div class="si-pp"><select id="si-scelta" aria-label="Laboratori del blocco" onchange="App.lab(this.value)">' + L.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x === t ? ' selected' : '') + '>' + esc(x.title) + '</option>'; }).join('') + '</select>' + avantiIndietro('laboratorio', v(L[i - 1]), v(L[i + 1])) + '</div>' : '') + '</div>' +
  '<h2 class="si-voce">Laboratorio</h2>' + moduli(b).map(function (M, k) { return M.tools.indexOf(t) >= 0 ? '<div id="atlas' + k + '"></div>' : ''; }).join('') +
  (PROVE.eProva(linkLab(b, t)) || !t.units.some(function (u) { return nomi[u]; }) ? '' : '<div class="card si-dopo"><h2>Argomenti di questo laboratorio</h2>' + t.units.filter(function (u) { return nomi[u]; }).map(function (u) { return '<a class="riga-link" href="#' + base + '/disp/' + u + '"><b>' + esc(nomi[u]) + '</b> ' + tag(SITO.key(m.id, SITO.unitId(b.id, u))) + '</a>'; }).join('') +
  '<div class="mu">' + (PROVE.diProve(m.id, b.id) ? '' : 'Le domande "prevedi e verifica" tengono coperti i dati finché non rispondi. ') + 'Se sbagli, l\'argomento torna "da rivedere".</div></div>');
}
/* pagina con tutti i laboratori: per materia, o cercando una parola */
/* materie dell'anno scelto, più quella aperta se è di un altro anno (si arriva da un collegamento) */
function conLei(m) { return SITO.materie.filter(function (x) { return x === m || ANNI.materie().indexOf(x) >= 0; }); }
var LQ = '';
function vLaboratori(mid) {
 var scelta = SITO.byMateria[mid], M = conLei(scelta), tot = M.reduce(function (n, m) { return n + nLab(m); }, 0), rec = (ultimi().lab || []).map(labDa).filter(function (x) { return x && (!scelta || x.m === scelta); });
 var pill = function (on, h, txt) { return '<a class="pill' + (on ? ' on' : '') + '"' + (on ? ' aria-current="true"' : '') + ' href="#' + h + '">' + txt + '</a>'; };
 return testa('Laboratori', 'Modelli da muovere, esercizi con dati sempre nuovi e simulazioni delle prove.') + ANNI.pulsanti() +
  '<div class="si-filtri" role="group" aria-label="Materia">' + pill(!scelta, 'laboratori', 'Tutte (' + tot + ')') + M.map(function (m) { return pill(m === scelta, 'laboratori/' + m.id, ico(icona(m)) + esc(breve(m)) + ' (' + nLab(m) + ')'); }).join('') + '</div>' +
  '<label class="si-campo">Trova un laboratorio <input type="search" id="si-labq" value="' + esc(LQ) + '" placeholder="es. pila, molla, gauss" oninput="App.labFiltro(this.value)"></label>' +
  (rec.length && !LQ && !scelta ? '<div class="card" id="si-recenti"><h2>Aperti di recente</h2><div class="labs">' + rec.map(function (x) { return tessera(x.b, x.t, nomiUnita(x.b)); }).join('') + '</div></div>' : '') +
  (!scelta && !LQ ? labStudio() : '') +
  '<div id="si-labs">' + listaLab(scelta) + '</div>';
}
/* i laboratori del blocco che si sta studiando, nella materia con la prova più vicina */
function labStudio() {
 var m = vicine()[0], x = m && continua(m), b = x && blocco(m, x.h.split('/')[2]), L = b ? strumentiDi(b) : [];
 return L.length ? '<div class="card" id="si-lab-ora"><h2>Per quello che stai studiando: ' + esc(breve(m)) + ', Blocco ' + b.n + '</h2><div class="labs">' + L.map(function (t) { return tessera(b, t, nomiUnita(b)); }).join('') + '</div></div>' : '';
}
/* da un indirizzo "m/<materia>/<blocco>/vis/<strumento>" al laboratorio (null se non c'è più) */
function labDa(h) { var x = String(h).split('/'), m = SITO.byMateria[x[1]], b = m && blocco(m, x[2]), t = b && strumentiDi(b).filter(function (y) { return y.id === x[4]; })[0]; return t ? { m: m, b: b, t: t } : null; }
function listaLab(scelta) {
 var ok = null, n = 0;
 if (LQ.trim().length > 1) { ok = {}; CERCA.cerca(indice(), LQ, { tipo: 'lab' }).righe.forEach(function (r) { ok[r.h] = 1; }); }
 var h = (scelta ? [scelta] : ANNI.materie()).map(function (m) {
  var nm = 0, salti = [], dentro = m.blocchi.map(function (b) {
   var L = strumentiDi(b).filter(function (t) { return !ok || ok[linkLab(b, t)]; }), nomi = nomiUnita(b); nm += L.length;
   if (L.length) salti.push('<button class="pill" onclick="App.vaiA(\'labs-' + b.id + '\')" aria-label="Vai al blocco ' + b.n + ', ' + esc(titoloBlocco(b)) + '">' + b.n + '</button>');
   return L.length ? '<h3 class="si-h3" id="labs-' + b.id + '"><a href="#m/' + m.id + '/' + b.id + '/vis">Blocco ' + b.n + ' · ' + esc(titoloBlocco(b)) + '</a></h3><div class="labs">' + L.map(function (t) { return tessera(b, t, nomi); }).join('') + '</div>' : '';
  }).join('');
  n += nm; if (!nm) return '';
  return '<div class="card"><details data-k="labs-' + m.id + '"' + (scelta || ok ? ' open' : '') + '><summary class="si-ap"><h2>' + FR + ico(icona(m)) + esc(m.nome) + '</h2> <span class="pg">(' + quanti(nm, 'laboratorio', 'laboratori') + ')</span></summary>' + (scelta && salti.length > 3 ? '<div class="si-filtri si-salti" role="group" aria-label="Vai al blocco"><span class="pg">Vai al blocco</span>' + salti.join('') + '</div>' : '') + dentro + '</details></div>';
 }).join('');
 return (ok ? '<p class="mu" role="status">' + (n ? quanti(n, 'laboratorio', 'laboratori') + ' per «' + esc(LQ) + '»' : 'Nessun laboratorio per «' + esc(LQ) + '»') + '</p>' : '') + h;
}
/* unità del blocco che hanno una pagina di teoria, in ordine di dispensa */
function unitaTeoria(b) { var U = []; if (b.teoria) b.dispense.forEach(function (d) { d.unita.forEach(function (u) { if (b.teoria[u.id]) U.push(u); }); }); return U; }
/* scheda Teoria: senza unità l'indice (con il nome di una dispensa, solo quella: è il link dal programma di oggi), con l'unità la pagina da leggere */
function vTeoria(m, b, id) {
 var U = unitaTeoria(b), base = 'm/' + m.id + '/' + b.id + '/', u = U.filter(function (x) { return x.id === id; })[0], nomi = nomiUnita(b), k = U.indexOf(u), sola = b.dispense.filter(function (d) { return d.id === id && haTeoria(b, d); });
 if (!u) return (sola.length ? '<p class="si-tit"><a href="#' + base + 'teoria">' + ico('‹') + 'Tutta la teoria del blocco</a></p>' : '') + (sola.length ? sola : b.dispense).map(function (d) {
  var L = d.unita.filter(function (x) { return b.teoria[x.id]; }), D = b.teoria[d.id] || {};
  return L.length ? '<div class="card"><h2>' + esc(d.nome) + '</h2>' + (D.filo ? '<p class="si-te-filo">' + D.filo + '</p>' : '') + L.map(function (x, i) { return '<a class="riga-link' + (i ? '' : ' first') + '" href="#' + base + 'teoria/' + x.id + '"><b>' + esc(x.nome) + '</b><span class="pg">' + b.teoria[x.id].domanda + '</span></a>'; }).join('') + '</div>'
   : '<div class="card"><h2>' + esc(d.nome) + '</h2><div class="mu">Teoria ancora da scrivere.</div></div>';
 }).join('');
 var uk = SITO.key(m.id, SITO.unitId(b.id, u.id)), n = b.voci.filter(function (v) { return v.u === u.id; }).length, v = function (x) { return x ? [base + 'teoria/' + x.id, nomi[x.id]] : null; };
 var rit = tornaDomanda();
 return (rit ? '<div class="si-coll">' + rit + '</div>' : '') + '<div class="card si-te-pag"><div class="si-tit si-riga1"><a href="#' + base + 'teoria">' + ico('‹') + 'Tutta la teoria del blocco</a><span class="pg">' + esc(u.rif || '') + '</span></div><h2 class="si-te-tit">' + esc(nomi[u.id]) + '</h2><p class="si-te-q">' + b.teoria[u.id].domanda + '</p>' +
  TEORIA.html(b.teoria[u.id].pezzi, 'te-' + u.id, et(m, 'riquadri')) +
  '<h3 class="si-te-h">E adesso</h3><div class="si-coll">' + rit + (n ? '<a class="b" href="#' + base + 'disp/' + u.id + '">' + ico('✏️') + 'Fai gli esercizi di questo argomento (' + n + ')</a>' : '') + '</div>' + collegati(m, b, u.id) +
  '<div class="val" role="group" aria-label="' + esc(et(m, 'studiato')) + '"><span class="pg">' + esc(et(m, 'studiato')) + '</span> ' + btns(uk) + '</div><div class="si-pp si-succ si-nomi">' + vicini(v(U[k - 1]), v(U[k + 1])) + '</div></div>';
}
/* come avantiIndietro, ma con il nome dell'argomento sempre scritto, anche sul telefono */
function vicini(pr, su) {
 return (pr ? '<a class="b" rel="prev" href="#' + pr[0] + '"><small>' + ico('‹') + 'Precedente<span class="si-voce">: </span></small>' + esc(pr[1]) + '</a>' : '') +
  (su ? '<a class="b" rel="next" href="#' + su[0] + '"><small>Successivo<span class="si-voce">: </span> <span aria-hidden="true">›</span></small>' + esc(su[1]) + '</a>' : '');
}
function vBlocco(m, b, sub, id) {
 sub = sub || 'disp';
 var labs = strumentiDi(b), voci = SITO.vociBlocco(b).map(function (v) { v.key = SITO.key(m.id, v.id); return v; });
 var vb = function (id) { return BYKEY[SITO.key(m.id, id)]; };
 var base = '#m/' + m.id + '/' + b.id + '/', nomi = nomiUnita(b), nf = nFormule(m, b), k = m.blocchi.indexOf(b);
 var v = function (x) { return x ? ['m/' + m.id + '/' + x.id + (sub === 'disp' || (sub === 'vis' && !strumentiDi(x).length) || (sub === 'teoria' && !x.teoria) ? '' : '/' + sub), x.n + ' · ' + titoloBlocco(x)] : null; };
 var h = '<div class="testa"><div class="si-tit si-riga1">' + crumb([['Materie', 'materie'], [breve(m), 'm/' + m.id], ['Blocco ' + b.n]]) + '<div class="si-pp">' + avantiIndietro('Blocco', v(m.blocchi[k - 1]), v(m.blocchi[k + 1])) + '</div></div><h1 class="tit">' + esc(titoloBlocco(b)) + '</h1>' + sumHTML(voci.map(function (v) { return v.key; })) +
  (b.nota ? '<details class="note" data-k="note-' + b.id + '"><summary class="pg">' + ico('ⓘ') + 'Note sulle fonti</summary><div class="mu">' + esc(b.nota) + '</div></details>' : '') + '</div>';
 var tab = function (id, ico, nome, desc) { return '<a class="' + (sub === id ? 'on' : '') + '"' + (sub === id ? ' aria-current="page"' : '') + ' href="' + (id.indexOf('formule') ? base : '#') + id + '"><span aria-hidden="true">' + ico + '</span> ' + nome + '<small>' + desc + '</small></a>'; };
 h += '<nav class="tabs" aria-label="Viste del blocco">' + tab('disp', '📖', 'Argomenti', et(m, 'perArgomenti')) + (b.teoria ? tab('teoria', '💡', 'Teoria', 'spiegata, con esempi svolti') : '') + tab('tipo', '✏️', 'Esercizi', et(m, 'perTipo')) + (labs.length ? tab('vis', '🔬', 'Laboratori', 'visuale: modelli interattivi') : '') + (nf ? tab('formule/' + m.id + '/' + b.id, '📐', 'Formule', quanti(nf, 'formula', 'formule') + ' del blocco') : '') + '</nav>';
 if (sub === 'vis' && labs.length) return h + '<div class="card"><h2>Laboratori del Blocco ' + b.n + '</h2><div class="labs">' + labs.map(function (t) { return tessera(b, t, nomi); }).join('') + '</div></div>';
 if (sub === 'teoria' && b.teoria) return h + vTeoria(m, b, id);
 h += filtri(m, voci);
 if (!voci.some(function (v) { return passa(m, v); })) return h + '<div class="card"><p>' + (QUALI === 'rv' ? 'Qui non c\'è niente da rivedere.' : 'Qui hai già fatto tutto.') + '</p><button class="b" onclick="App.mostra(\'' + m.id + '\')">Mostra tutto il blocco</button></div>';
 if (sub === 'tipo') {
  (m.tipi || []).forEach(function (tp, j) {
   var its = b.voci.filter(function (v) { return v.typ === tp[0]; }).map(function (v) { return vb(v.id); }).filter(function (v) { return passa(m, v); });
   if (its.length) h += '<div class="card"><details data-k="tipo-' + b.id + '-' + tp[0] + '"><summary class="si-ap"><h2>' + FR + esc(tp[1]) + '</h2> <span class="pg">(' + its.length + ')</span>' + sumHTML(its.map(function (v) { return v.key; })) + '</summary>' + its.map(function (v, i) { return row(v, i === 0, false); }).join('') + '</details></div>';
  });
  return h;
 }
 var U = []; b.dispense.forEach(function (d) { d.unita.forEach(function (u) { U.push(u); }); });
 b.dispense.forEach(function (d) {
  if (QUALI && !d.unita.some(function (u) { return passa(m, BYKEY[SITO.key(m.id, SITO.unitId(b.id, u.id))]) || b.voci.some(function (v) { return v.u === u.id && passa(m, vb(v.id)); }); })) return;
  h += '<div class="card"><h2>' + esc(d.nome) + '</h2><div class="mu">' + esc(d.nota || '') + '</div>' + sumHTML(keysDisp(m, b, d));
  d.unita.forEach(function (u) {
   var uk = SITO.key(m.id, SITO.unitId(b.id, u.id)), its = b.voci.filter(function (v) { return v.u === u.id; }).map(function (v) { return vb(v.id); }).filter(function (v) { return passa(m, v); }), nl = strumentiDi(b, u.id).length, dopo = U[U.indexOf(u) + 1];
   if (!its.length && !passa(m, BYKEY[uk])) return;
   h += '<details class="arg" data-k="' + uk + '"><summary><div class="row first"><div class="lab"><b>' + esc(u.nome) + '</b><br><span class="pg">' + [esc(u.rif || ''), its.length ? quanti(its.length, 'esercizio', 'esercizi') : '', nl ? '🔬 ' + quanti(nl, 'laboratorio', 'laboratori') : ''].filter(Boolean).join(' · ') + '</span>' + (m.lezioni ? '<br>' + tagLez(BYKEY[uk]) : '') + '</div>' + '<span class="si-st si-breve">' + tagStato(uk) + '</span><span class="apri"><span>Apri </span><i aria-hidden="true">▸</i></span></div></summary>';
   h += '<div class="dentro"><div class="val" role="group" aria-label="' + esc(et(m, 'studiato')) + '"><span class="pg">' + esc(et(m, 'studiato')) + '</span> ' + btns(uk) + '</div>' + (b.teoria && b.teoria[u.id] ? '<div class="si-coll"><a class="b" href="' + base + 'teoria/' + u.id + '">' + ico('💡') + 'Leggi la teoria</a></div>' : '') + collegati(m, b, u.id) + (its.length ? its.map(function (v, i) { return row(v, i === 0, true); }).join('') : '<div class="mu">Nessun esercizio collegato.</div>') +
    (dopo ? '<a class="b si-succ" href="' + base + 'disp/' + dopo.id + '">Argomento successivo: ' + esc(nomi[dopo.id]) + ' <span aria-hidden="true">›</span></a>' : '') + '</div></details>';
  });
  h += '</div>';
 });
 return h;
}
/* la voce di una riga del registro; quelle scritte a mano si riconoscono dal codice ("P1.2 c") */
function voceErr(e) { var nudo = function (s) { return String(s || '').replace(/[()\s]/g, '').toLowerCase(); }, r = nudo(e.ref); return BYKEY[e.k] || (r && VOCI.filter(function (v) { return v.materia === e.materia && nudo(v.label) === r; })[0]) || null; }
function vErr() {
 var C = ERRORI.conta(S), quante = TUTTI.errori ? S.errors.length : 15, opzM = ANNI.materie().map(function (m) { return '<option value="' + m.id + '">' + esc(m.nome) + '</option>'; }).join('');
 var h = testa('Errori', 'Che cosa sbagli più spesso. Dopo una risposta sbagliata tocca il tipo di errore, sotto la spiegazione: finisce qui.');
 h += '<div class="card"><h2>I più frequenti</h2>' + (C.length ? C.map(function (x, i) {
  var n = carteDi(x.voci).length;
  return '<div class="row si-reg' + (i ? '' : ' first') + '"><div class="lab"><b>' + esc(x.tag) + '</b> ' + quanti(x.n, 'volta', 'volte') + ' <span class="pg">' + Object.keys(x.materie).filter(function (m) { return SITO.byMateria[m]; }).map(function (m) { return esc(breve(SITO.byMateria[m])) + ' ' + x.materie[m]; }).join(' · ') + '</span>' + quotaBar(x.n / C[0].n) + '</div>' + (n ? '<button class="b" onclick="App.rapErrori(' + i + ')">Rifai <span class="si-lungo">' + (n === 1 ? 'la domanda' : 'le ' + n + ' domande') + '</span></button>' : '') + '</div>';
 }).join('') : '<div class="mu">Ancora nessun errore: qui vedrai i tipi che si ripetono, con le domande da rifare.</div>') + '</div>';
 h += '<div class="card"><h2>Registro' + (S.errors.length ? ' (' + S.errors.length + ')' : '') + '</h2>' + (S.errors.length ? '<div data-k="rivedere-errori">' + S.errors.map(function (e, i) { return { e: e, i: i }; }).reverse().slice(0, quante).map(function (x, j) {
  var e = x.e, v = voceErr(e), m = SITO.byMateria[e.materia];
  return '<div class="row si-reg' + (j ? '' : ' first') + '"><div class="lab"><b>' + (v ? '<a href="#' + dovE(v) + '">' + esc(v.label) + '</a>' : esc(e.ref || '–')) + '</b> <span class="tag">' + esc(e.tag) + '</span> <span class="pg">' + [m ? esc(breve(m)) + (v ? ' blocco ' + bloccoDi(v).n : '') : '', fmt(e.d)].filter(Boolean).join(' · ') + '</span>' + (v && DOMANDE.riga(v, bloccoDi(v)) ? '<span class="si-ant">' + SITO.testo(DOMANDE.riga(v, bloccoDi(v))) + '</span>' : '') + (e.note ? '<div>«' + esc(e.note) + '»</div>' : '') + '</div><button class="b" aria-label="Togli l\'errore ' + esc(e.ref || e.tag) + '" onclick="App.delErr(' + x.i + ')">✕</button></div>';
 }).join('') + '</div>' + (quante < S.errors.length ? '<button class="b si-altri" onclick="App.tutti(\'errori\',' + quante + ')">Mostra gli altri ' + (S.errors.length - quante) + '</button>' : '') : '<div class="mu">Ancora nessun errore segnato. <a href="#rapido">Fai un ripasso rapido</a></div>') + '</div>';
 return h + '<div class="card"><details data-k="err-mano"><summary class="si-ap"><h2>' + FR + 'Scrivi un errore a mano</h2></summary><div class="mu">Per quelli fatti su carta, a lezione o in un compito.</div><form class="si-modulo" onsubmit="App.addErr();return false">' + (SITO.materie.length > 1 ? '<label>Materia <select id="emat">' + opzM + '</select></label>' : '') + '<label>Dove <input id="eref" placeholder="es. P1.2 c" size="14"></label><label>Tipo <select id="etag">' + ERRORI.TIPI.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></label>' +
  '<label class="si-cresce">Nota (facoltativa) <input id="enote"></label><button class="b">Aggiungi</button></form></details></div>';
}

/* ---------- timer ---------- */
/* il tempo si conta sull'orologio, non sui battiti: resta giusto anche se il browser rallenta la scheda in secondo piano */
/* timer: conta verso un orario di fine, così resta giusto anche dopo una sospensione; in pausa vale T.left. Una copia sta nella scheda
   (sessionStorage): ricaricando la pagina, o se il telefono la chiude in sottofondo, il tempo riparte da dove era */
var T = { int: null, fine: 0, left: 0, total: 0, label: '', half: false, pre: null, pausa: false }, KT = 'sito_uni_timer';
var attivoT = function () { return !!(T.int || T.pausa); }, restaT = function () { return T.pausa ? T.left : Math.max(0, Math.ceil((T.fine - Date.now()) / 1000)); };
function fotoT() { return attivoT() ? { fine: T.fine, left: restaT(), total: T.total, label: T.label, half: T.half, pre: T.pre && { i: T.pre.i, n: T.pre.n }, pausa: T.pausa } : null; }
function salvaT() { try { if (attivoT()) sessionStorage.setItem(KT, JSON.stringify(fotoT())); else sessionStorage.removeItem(KT); } catch (e) {} }
function mettiT(x) { clearInterval(T.int); T = x; T.int = x.pausa ? null : setInterval(tick, 500); salvaT(); tdraw(); }
/* rimette un timer tolto poco fa, con il tempo che mancava allora */
function rimettiT(x) { x.fine = Date.now() + x.left * 1000; mettiT(x); }
function riprendiT() {
 var x = null; try { x = JSON.parse(sessionStorage.getItem(KT)); } catch (e) {}
 if (!x || !(x.fine > 0) || !(x.left >= 0) || !(x.total > 0)) return;
 mettiT(x); if (!x.pausa) tick();
}
function beep() { try { var a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(); o.connect(a.destination); o.frequency.value = 880; o.start(); setTimeout(function () { o.stop(); a.close(); }, 400); } catch (e) {} }
var mmss = function (s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
function avviaT(sec, label, mezzo, pre) {
 var v = fotoT(); mettiT({ fine: Date.now() + sec * 1000, left: sec, total: sec, label: label, half: !!mezzo, pre: pre || null, pausa: false });
 if (v) avviso('Timer sostituito: a "' + v.label + '" mancavano ' + mmss(v.left) + '.', { t: 'Rimetti quello', f: function () { rimettiT(v); } }); else avviso('');
}
function pausaT() {
 if (!attivoT()) return;
 var x = fotoT(); if (T.pausa) { x.pausa = false; rimettiT(x); } else { x.pausa = true; mettiT(x); }
 ACCESSO.annuncia(x.pausa ? 'Timer in pausa.' : 'Timer ripartito.');
}
function startT(min, label, hw) { avviaT(Math.round(min * 60), label, hw); }
function startPre() { avviaT(120, 'Pretest', false, { i: 1, n: Math.max(1, +document.getElementById('pn').value || 10) }); }
function tick() {
 T.left = Math.max(0, Math.ceil((T.fine - Date.now()) / 1000));
 if (T.half && T.left <= Math.floor(T.total / 2)) { T.half = false; salvaT(); beep(); avviso('Metà sessione: fai una pausa.'); }
 if (T.left <= 0) {
  beep();
  if (!T.pre) { var l = T.label; stopT(); avviso('Tempo scaduto: ' + l, null, true); return; }
  while (T.fine <= Date.now() && T.pre.i <= T.pre.n) { T.pre.i++; T.fine += 120000; }
  if (T.pre.i > T.pre.n) { stopT(); avviso('Pretest finito.', null, true); return; }
  T.left = restaT(); salvaT(); avviso('Tempo del quesito finito: passa al prossimo.');
 }
 tdraw();
}
function stopT() { clearInterval(T.int); T = { int: null, fine: 0, left: 0, total: 0, label: '', half: false, pre: null, pausa: false }; salvaT(); tdraw(); }
/* pulsante Stop: si può riprendere, un tocco sbagliato non butta via il tempo di una prova */
function fermaT() {
 var x = fotoT(), d = document.getElementById('t-durate'); if (!x) return;
 stopT(); if (d) d.focus({ preventScroll: true });
 avviso('Timer fermato: a "' + x.label + '" mancavano ' + mmss(x.left) + '.', { t: 'Riprendi', f: function () { rimettiT(x); } });
}
function nextQ() {
 var x = fotoT(); if (!x || !x.pre) return;
 if (++x.pre.i > x.pre.n) { stopT(); avviso('Pretest finito.'); return; }
 x.left = 120; x.pausa = false; rimettiT(x); avviso('');
}
/* avviso in basso, su qualunque pagina: resta finché non lo si chiude ('' = toglilo). fai = { t: scritta, f: funzione }: un pulsante in più, e l'avviso se ne va cambiando pagina.
   scaduto = anche il titolo della scheda del browser dice che il tempo è finito, finché l'avviso c'è */
var FAI = null, SCADUTO = false, TITOLO = '';
function avviso(msg, fai, scaduto) {
 var el = document.getElementById('si-avviso'), dentro = el.contains(document.activeElement); FAI = msg && fai || null; SCADUTO = !!(msg && scaduto); titolo();
 el.innerHTML = msg ? '<span>' + esc(msg) + '</span>' + (FAI ? '<button class="b" onclick="App.fai()">' + esc(FAI.t) + '</button>' : '') + '<button class="b" onclick="App.avviso(\'\')">Chiudi</button>' : '';
 if (dentro) (el.querySelector('button') || document.getElementById('main')).focus({ preventScroll: true });
}
/* titolo della scheda del browser: mentre si guarda un'altra scheda (gli appunti, il PDF) dice anche quanto manca, in minuti */
function titolo(x) {
 if (x !== undefined) TITOLO = x;
 var su = attivoT(), p = PROVE.conOrologio(PRV.L, Date.now()), min = Math.ceil(su ? T.left / 60 : p ? (p.fine - Date.now()) / 60000 : 0);
 document.title = (SCADUTO ? 'Tempo scaduto · ' : document.hidden && (su || min > 0) ? (su && T.pausa ? 'in pausa · ' : min + ' min · ') : '') + TITOLO + ' · Studio';
}
document.addEventListener('visibilitychange', function () { titolo(); });
/* prova simulata in corso (js/core/prove.js): da ogni altra pagina si vede quanto manca e con un clic ci si torna */
var PRV = { L: [], int: null, detto: '' };
function leggiProve() { PRV.L = PROVE.inCorso(function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, Date.now()); }
function nomeProva(x) { return breve(SITO.byMateria[x.m]) + ': ' + x.nome + (x.parte ? ', ' + x.parte : ''); }
function orologioProva() {
 leggiProve();
 var ora = Date.now(), x = PROVE.conOrologio(PRV.L, ora), a = document.getElementById('si-prova'), resta = x ? x.fine - ora : 0, qui = !!x && pagina().indexOf(x.h) === 0, prima = a.hidden;
 a.hidden = !x || (qui && !!document.querySelector('#main .clock'));      // .clock = orologio del simulatore che resta in vista mentre si scorre
 if (x) { var t = resta > 0 ? PROVE.orologio(resta) : 'scaduto', n = nomeProva(x); a.href = '#' + x.h; a.innerHTML = ico('📝') + t + ' <span class="si-che">' + esc(n) + '</span>'; a.title = n; a.setAttribute('aria-label', 'Prova in corso: ' + t + ' ' + n); }
 if (prima !== a.hidden) TESTATA.adatta();
 PRV.L.forEach(function (y) { var e = y.fine !== null && document.querySelector('#main [data-prova="' + y.k + '"]'), m = e && PROVE.manca(y.fine - ora); if (e && e.textContent !== m) e.textContent = m; });
 if (x && resta <= 0 && !qui && PRV.detto !== x.k + x.fine) { PRV.detto = x.k + x.fine; beep(); avviso('Tempo scaduto. ' + nomeProva(x) + '.', { t: 'Apri', f: function () { go(x.h); } }, true); }
 if (document.hidden) titolo();
 if (x && !PRV.int) PRV.int = setInterval(orologioProva, 1000); else if (!x && PRV.int) { clearInterval(PRV.int); PRV.int = null; }
}
/* una prova comincia e finisce con un clic nel suo simulatore: si guarda subito dopo */
document.addEventListener('click', function () { setTimeout(orologioProva, 60); });
function schedaProva() {
 return PRV.L.map(function (x) { return '<div class="card si-ora"><div><h2>Prova in corso</h2><b>' + esc(nomeProva(x)) + '</b>' + (x.fine === null ? '' : ' <span class="mu" data-prova="' + x.k + '">' + PROVE.manca(x.fine - Date.now()) + '</span>') + '</div><a class="b" href="#' + x.h + '">Riprendi</a></div>'; }).join('');
}
/* tempo nella testata (sempre visibile quando il timer va) e in grande nella pagina Timer */
function tdraw() {
 var su = attivoT(), t = mmss(Math.max(0, T.left)), che = (T.label || '') + (T.pre ? ', quesito ' + T.pre.i + ' di ' + T.pre.n : '') + (T.pausa ? ', in pausa' : ''), p = document.getElementById('si-timer'), e = document.getElementById('tbig'), prima = p.hidden;
 p.hidden = !su; p.innerHTML = su ? ico(T.pausa ? '⏸' : '⏱') + t + ' <span class="si-che">' + esc(che) + '</span>' : ''; p.title = che;
 if (su) p.setAttribute('aria-label', 'Timer: ' + t + ' ' + che); if (prima !== p.hidden) TESTATA.adatta();
 titolo(); if (!e) return;
 e.textContent = t; document.getElementById('tlab').textContent = (T.label || 'Nessun timer attivo') + (T.pre ? ' · quesito ' + T.pre.i + '/' + T.pre.n : '') + (T.pausa ? ' · in pausa' : '');
 document.getElementById('t-com').hidden = !su; document.getElementById('t-pros').hidden = !T.pre;
 var b = document.getElementById('t-pausa'), s = T.pausa ? 'Riprendi' : 'Pausa'; if (b.dataset.s !== s) { b.dataset.s = s; b.innerHTML = ico(T.pausa ? '▶' : '⏸') + s; }
}
function vTimer() {
 var avvia = function (js, txt, nome) { return '<button class="b" onclick="' + js + '">' + txt + '<span class="si-voce"> · ' + nome + '</span></button>'; };
 return testa('Timer', 'Mentre va, il tempo resta in vista in ogni pagina.') + '<div class="card"><div id="tlab" class="mu" style="text-align:center">Nessun timer attivo</div><div id="tbig" class="big" role="timer">00:00</div>' +
  '<div id="t-com" class="si-tcom" hidden><button class="b" id="t-pausa" onclick="App.pausaT()"></button><button class="b" onclick="App.stopT()">Stop</button><button class="b" id="t-pros" onclick="App.nextQ()">Prossimo quesito</button></div></div>' +
  '<div class="card"><h2 id="t-durate" tabindex="-1">Durate pronte</h2>' +
  '<div class="row first"><div class="lab">Recupero attivo iniziale (2–3 domande del blocco)</div>' + avvia("App.startT(5,'Recupero attivo')", '5 min', 'Recupero attivo') + '</div>' +
  '<div class="row"><div class="lab">Blurting a libro chiuso</div>' + avvia("App.startT(5,'Blurting')", '5 min', 'Blurting') + avvia("App.startT(10,'Blurting')", '10 min', 'Blurting') + '</div>' +
  '<div class="row"><div class="lab">Pretest · ~2 min a quesito</div><label class="si-campo">Quesiti <input id="pn" type="number" value="10" min="1" style="width:5em"></label>' + avvia('App.startPre()', 'Avvia', 'Pretest') + '</div>' +
  // prove a tempo proprie di una materia (materia.js, campo timer: [[nome, minuti], ...])
  attive().map(function (m) { return (m.timer || []).map(function (x) { return '<div class="row"><div class="lab">' + esc(x[0]) + (SITO.materie.length > 1 ? ' <span class="pg">' + esc(m.nome) + '</span>' : '') + '</div>' + avvia('App.startT(' + (+x[1]) + ',\'' + esc(x[0]).replace(/'/g, "\\'") + '\')', (+x[1]) + ' min', esc(x[0])) + '</div>'; }).join(''); }).join('') +
  '<div class="row"><div class="lab">Sessione lunga (avviso di pausa a metà)</div><label class="si-campo">Minuti <input id="sl" type="number" value="90" min="10" style="width:5em"></label>' + avvia("App.startT(+document.getElementById('sl').value,'Sessione',true)", 'Avvia', 'Sessione lunga') + '</div></div>' +
  '<div class="mu">Tieni aperta questa scheda. Se passi a un\'altra il tempo resta giusto e lo leggi nel titolo della scheda, ma l\'avviso può arrivare con un po\' di ritardo. Se ricarichi la pagina il timer non si perde.</div>';
}
function giornoDi(g) { var d = R.dn(R.today()) - R.dn(g); return d === 0 ? 'oggi' : d === 1 ? 'ieri' : new Date(g + 'T12:00:00Z').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }); }
function nomeCopia(c) { var q = giornoDi(c.g); return q.charAt(0).toUpperCase() + q.slice(1) + (c.q ? ' alle ' + c.ora + ', ' + c.q : ', a fine giornata'); }
function vDati() {
 var err = SITO.controlla();
 var n = R.segnate(S), u = R.ultimo(S), F = COPIE.file(CASSETTO), L = COPIE.elenco(CASSETTO);
 return testa('Dati', 'I tuoi progressi: dove stanno e come non perderli.') + '<div class="card"><h2>Salvataggio</h2><div class="mu">' + (n ? '<b>' + quanti(n, 'voce segnata', 'voci segnate') + '</b>, ultima attività ' + giornoDi(u) + '. Stanno' : 'I progressi stanno') + ' solo in questo browser, su questo computer: se svuoti i dati del browser si perdono. Salva ogni tanto un file.</div>' +
  '<div class="row first"><div class="lab"><b>Copia su file</b><br><span class="pg">' + (F.g ? 'ultimo file: ' + giornoDi(F.g) : 'nessun file salvato finora') + '</span></div><button class="b" onclick="App.exp()">Salva un file</button></div>' +
  '<div class="row"><div class="lab"><b>Riprendi da un file</b><br><span class="pg">Il file si unisce a quello che c\'è già: per ogni voce resta lo stato più recente. Così metti insieme anche computer e telefono.</span></div><label class="si-campo"><span class="si-voce">File dei progressi</span><input type="file" id="imp" accept=".json" onchange="App.imp(event)"></label></div></div>' +
  '<div class="card"><h2>Copie automatiche</h2><div class="mu">Il sito mette via da solo i progressi alla fine di ogni giorno di studio (tiene gli ultimi ' + COPIE.GIORNATE + ') e prima di cancellare o unire.</div>' +
  (L.length ? L.map(function (c, i) { return '<div class="row' + (i ? '' : ' first') + '"><div class="lab"><b>' + esc(nomeCopia(c)) + '</b><br><span class="pg">' + quanti(c.n, 'voce segnata', 'voci segnate') + '</span></div><button class="b" onclick="App.copia(' + i + ')" aria-label="Torna alla copia: ' + esc(nomeCopia(c)) + '">Torna a questa</button></div>'; }).join('') : '<div class="mu">Ancora nessuna: la prima arriva domani.</div>') +
  (n ? '<div class="row"><div class="lab"><b>Ricomincia da zero</b><br><span class="pg">toglie ogni voce segnata e il registro degli errori</span></div><button class="b" onclick="App.cancella()">Cancella tutto</button></div>' : '') + '</div>' +
  '<div class="card"><h2>Intervalli di ripasso</h2><div class="mu">Ogni "da rivedere" ritorna dopo ' + R.INTERVALS.join(' → ') + ' giorni dal ripasso precedente. Si chiude quando l\'ultimo ritorno è segnato "sicura". Un quiz giusto prima della scadenza non fa avanzare il ripasso.</div></div>' +
  '<div class="card"><h2>Controllo dei contenuti</h2>' + (err.length ? '<div class="warn">' + err.map(esc).join('<br>') + '</div>' : '<div class="mu">Nessun problema nei dati caricati (' + VOCI.length + ' voci).</div>') + '</div>';
}

/* ---------- ripasso rapido (una domanda alla volta, tocchi grandi: pensato per il telefono) ---------- */
/* materia: id di una materia oppure 'tutte'; all'inizio quella con la prova più vicina (si ripassa una materia alla volta) */
/* blocchi: insieme dei blocchi scelti ('materia/blocco' → 1); vuoto = tutti i blocchi della materia */
var RAP = { materia: null, blocchi: {}, n: 10, aperte: false, mazzo: null, i: 0, sel: null, esiti: [], da: '' };
function rapMaterie() {
 if (RAP.materia === null) {
  var vicine = ANNI.materie().filter(function (m) { var d = giorni(m); return d !== null && d >= 0 && m.blocchi.length; }).sort(function (a, b) { return giorni(a) - giorni(b); });
  RAP.materia = (vicine[0] || ANNI.materie()[0] || SITO.materie[0]).id;
 }
 return RAP.materia === 'tutte' ? ANNI.materie() : [SITO.byMateria[RAP.materia]];
}
/* tutte le domande di ogni materia, anche quelle da valutare da soli (App.rapOggi e App.rapErrori ne prendono una parte) */
function carteOggi() { var out = []; SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) { out = out.concat(RAPIDO.carte(b, function (id) { return SITO.key(m.id, id); }, true)); }); }); return out; }
function carteDi(chiavi) { var si = {}; chiavi.forEach(function (k) { si[k] = 1; }); return carteOggi().filter(function (c) { return si[c.key]; }); }
/* ripasso di un gruppo di domande deciso da un'altra pagina, a cui poi si torna */
function giroRapido(carte, soloScadute, da, n, aTurno) {
 var L = RAPIDO.mazzo(carte, S, n || Infinity, { oggi: R.today(), soloScadute: soloScadute, aTurno: aTurno }); if (!L.length) { render(); return; }
 RAP.mazzo = L; RAP.da = da; RAP.i = 0; RAP.sel = null; RAP.esiti = []; go('rapido');
}
/* ripasso generale: domande di tutta una materia (quiz e aperte), prese a turno da ogni blocco */
function carteMateria(m) { return m.blocchi.reduce(function (out, b) { return out.concat(RAPIDO.carte(b, function (id) { return SITO.key(m.id, id); }, true)); }, []); }
function ripassoGenerale(m) {
 var C = carteMateria(m), n = C.length, c; if (!n) return '';
 c = RAPIDO.conta(C, S, R.today());
 return '<div class="card" id="generale"><h2>' + esc(m.ripasso || 'Ripasso generale') + '</h2><div class="mu">Domande prese a turno da tutti i blocchi: prima i ripassi scaduti, poi quelle mai fatte. Se ti fermi, gli esiti restano salvati. ' + n + ' domande, ' + c.sicure + ' sicure.</div><div class="si-az">' +
  [20, 40].filter(function (k) { return k < n; }).concat(n).map(function (k) { return '<button class="b" onclick="App.rapTutta(\'' + m.id + '\',' + k + ')">' + ico('▶') + (k === n ? 'Tutte (' + n + ')' : k + ' domande') + '</button>'; }).join('') + '</div></div>';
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
 var pill = function (on, js, txt) { return '<button class="pill ' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '" onclick="' + js + '">' + txt + '</button>'; };
 var h = testa('Ripasso rapido') + ANNI.pulsanti() + '<div class="card rap"><div class="mu">Una domanda alla volta, con pulsanti grandi: comodo dal telefono. Prima escono le domande da rivedere scadute, poi quelle mai fatte. Gli esiti aggiornano il ripasso come nel resto del sito.</div>' +
  (SITO.materie.length > 1 ? '<h2 class="si-h3">Materia</h2><div class="sub" role="group" aria-label="Materia">' + conLei(SITO.byMateria[RAP.materia]).map(function (m) { return pill(RAP.materia === m.id, "App.rapMat('" + m.id + "')", ico(icona(m)) + esc(breve(m))); }).join('') + pill(RAP.materia === 'tutte', "App.rapMat('tutte')", 'Tutte insieme') + '</div>' : '') +
  '<h2 class="si-h3">Blocchi <span class="pg">(uno o più)</span></h2><div class="sub" role="group" aria-label="Blocchi">' + pill(!Object.keys(RAP.blocchi).length, 'App.rapBlocco(null)', 'Tutti');
 var piu = RAP.materia === 'tutte' && SITO.materie.length > 1;
 rapMaterie().forEach(function (m) { m.blocchi.forEach(function (b) { var v = m.id + '/' + b.id; h += pill(RAP.blocchi[v], "App.rapBlocco('" + v + "')", (piu ? esc(breve(m)) + ' ' : '') + '<span aria-hidden="true">B</span><span class="si-voce">Blocco </span>' + b.n); }); });
 h += '</div><h2 class="si-h3">Quante domande</h2><div class="sub" role="group" aria-label="Quante domande">' + [5, 10, 20, 40].map(function (n) { return pill(RAP.n === n, "App.rap('n'," + n + ')', n); }).join('') + '</div>' +
  '<h2 class="si-h3">Tipo</h2><div class="sub" role="group" aria-label="Tipo di domande">' + pill(!RAP.aperte, "App.rap('aperte',false)", 'Solo quiz corretti dal sito') + pill(RAP.aperte, "App.rap('aperte',true)", '+ domande aperte (ti valuti tu)') + '</div>' +
  '<div class="mu" style="margin:8px 0 12px">' + c.tot + ' domande · ' + c.scadute + ' da rivedere oggi · ' + c.nuove + ' mai fatte · ' + c.future + ' in ripasso più avanti · ' + c.sicure + ' sicure</div>' +
  (c.tot ? '<button class="go" onclick="App.rapVia(false)">Inizia (' + Math.min(RAP.n, c.tot) + ' domande)</button>' : '<div class="warn">Nessuna domanda per questa scelta.</div>') +
  (dr ? '<button class="go alt" onclick="App.rapVia(true)">Solo le da rivedere (' + Math.min(RAP.n, dr) + ')</button>' : '') + '</div>';
 return h;
}
function vRapidoCarta() {
 var c = RAP.mazzo[RAP.i], v = BYKEY[c.key], b = bloccoDi(v), q = b.quesiti[v.id], tx = b.testi[v.id], s = RAP.sel;
 var h = '<div class="card rap"><h1 class="si-voce">Ripasso rapido</h1><div class="raptop"><span class="pg">' + (RAP.i + 1) + ' / ' + RAP.mazzo.length + ' · ' + (RAP.mazzo.some(function (x) { return BYKEY[x.key].materia !== v.materia; }) ? esc(SITO.byMateria[v.materia].nome) + ' · ' : '') + 'Blocco ' + b.n + ' · ' + esc(v.label) + '</span><button class="b" onclick="App.rapEsci()">Esci</button></div>' +
  '<div class="bar"><i style="width:' + (100 * RAP.i / RAP.mazzo.length) + '%"></i></div>' + tag(c.key);
 if (c.tipo === 'quiz') {
  h += '<div class="rq">' + SITO.testo(q.t) + '</div><div class="opts" role="group" aria-label="Risposte">';
  q.o.forEach(function (o, i) {
   var cl = 'opt';
   if (s !== null) { if (i === q.a) cl += ' good'; else if (i === s) cl += ' bad'; }
   h += '<button class="' + cl + '" ' + (s !== null ? 'disabled' : '') + ' onclick="App.rapRisp(' + i + ')">' + opzione(o, i) + (s !== null ? segno(i, q.a, s) : '') + '</button>';
  });
  h += '</div>';
  if (s !== null) {
   h += '<div class="fb ' + (s === q.a ? 'okk' : 'no') + '">' + (s === q.a ? ico('✅') + 'Corretta' : ico('❌') + 'Sbagliata · giusta: ' + 'abcde'[q.a] + ')') + '</div>' + spiega(b, v.id) + nelLab(v) + allaTeoria(v, s === q.a ? 1 : 0) +
    '<button class="go" onclick="App.rapAvanti()">' + (RAP.i + 1 < RAP.mazzo.length ? 'Avanti' : 'Fine') + '</button><div class="si-errore"><button class="b" onclick="App.annulla()">' + ico('↺') + 'Ho cliccato per sbaglio: annulla la risposta</button></div>' + tipoErrore(v, true, s !== q.a);
  }
 } else {
  h += '<div class="rq">' + SITO.testo(q ? q.t : tx.t) + '</div>';
  if (q) h += '<div class="opts">' + q.o.map(function (o, i) { return '<div class="opt" style="cursor:default">' + opzione(o, i) + '</div>'; }).join('') + '</div><div class="warn">Correzione non attivata: ' + SITO.testo(q.f || '') + '.</div>';
  h += '<div class="mu" style="margin:8px 0">Rispondi a mente (o su un foglio), poi valuta tu.</div>' + svolta(b, v) + (s !== null ? '<div class="fb no">' + ico('?') + 'Segnata da rivedere</div>' + allaTeoria(v, 0) + '<button class="go" onclick="App.rapAvanti()">' + (RAP.i + 1 < RAP.mazzo.length ? 'Avanti' : 'Fine') + '</button><div class="si-errore"><button class="b" onclick="App.annulla()">' + ico('↺') + 'Ho cliccato per sbaglio: annulla</button></div>' : '<div class="due"><button class="go ok" onclick="App.rapAuto(\'ok\')">' + ico('✓') + 'Sicura</button><button class="go rv" onclick="App.rapAuto(\'rv\')">' + ico('?') + 'Da rivedere</button></div>' +
   '<button class="go alt" onclick="App.rapAuto(null)">Salta</button>');
 }
 return h + '</div>';
}
function vRapidoFine() {
 var E = RAP.esiti, giuste = E.filter(function (e) { return e.ok === true; }).length, quiz = E.filter(function (e) { return e.ok !== null; }).length;
 var male = E.filter(function (e) { return e.ok === false; });
 var h = '<div class="card rap"><h1 class="tit">Fatto!</h1><div class="big">' + giuste + ' / ' + quiz + '</div><div class="mu" style="text-align:center">' + (quiz ? 'risposte giuste (' + Math.round(100 * giuste / quiz) + '%)' : 'nessun quiz con correzione') + '</div>';
 if (male.length) h += '<h2 class="si-h3">Da rivedere</h2>' + male.map(function (e) { var v = BYKEY[e.key]; return '<div class="row"><div class="lab"><a href="#' + dovE(v) + '">' + esc(v.label) + '</a></div></div>'; }).join('');
 if (RAP.da) return h + '<button class="go" onclick="App.rapEsci()">Torna ' + (RAP.da === 'oggi' ? 'a Oggi' : RAP.da === 'errori' ? 'a Errori' : 'alla materia') + '</button></div>';
 return h + '<button class="go" onclick="App.rapVia(' + RAP.solo + ')">Un altro giro</button><button class="go alt" onclick="App.rapEsci()">Torna alle impostazioni</button></div>';
}

/* ---------- render ---------- */
/* Menu. Sul PC una riga sola: le voci che non ci stanno passano in "Altro" (tastiera.js misura e sceglie). Sul telefono barra in basso con cinque voci. */
var ALTRO = [['punti', 'Punti deboli', 'Gli argomenti dove sbagli di più, con gli esercizi da rifare'], ['errori', 'Errori', 'Registro degli errori ricorrenti (segni, unità, formule...)'], ['timer', 'Timer', 'Recupero attivo, blurting, pretest a tempo, sessione lunga'], ['dati', 'Dati', 'Salvataggio, backup dei progressi e controllo dei contenuti'], ['app', 'App', 'Sul telefono come un\'app, anche senza rete']];
var SCORTA = [['rapido', 'Ripasso rapido', 'Domande una alla volta, corrette dal sito'], ['laboratori', 'Laboratori', 'Tutti i laboratori, per materia o cercando una parola'], ['formule', 'Formule', 'Formule con calcolatrice ed esercizi collegati']];
function corrente() { return route[0] === 'm' ? 'm/' + route[1] : route[0]; }
var cc = function (on, cl) { return ' class="' + (cl || '') + (on ? ' on' : '') + '"' + (on ? ' aria-current="page"' : ''); };
function nav() {
 var cur = corrente(), alt = ALTRO.filter(function (x) { return x[0] === cur; })[0];
 var voce = function (h, cl, i, n, sotto) { return '<a' + cc(cur === h, cl) + ' href="#' + h + '"><span class="si-i" aria-hidden="true">' + i + '</span><span class="si-n">' + n + (sotto || '') + '</span></a>'; };
 var riga = function (cl) { return function (x) { return '<a' + cc(cur === x[0], cl) + ' href="#' + x[0] + '"><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></a>'; }; };
 return voce('oggi', '', '🏠', 'Oggi') + '<a' + cc(cur === 'materie' || route[0] === 'm', 'si-tutte') + ' href="#materie"><span class="si-n">Materie</span></a>' +
  (ANNI.nome() ? '<a' + cc(cur === 'materie', 'si-anno') + ' href="#materie" title="Cambia anno di corso"><span class="si-n">' + ANNI.nome() + ' <span aria-hidden="true">▾</span><span class="si-voce">, cambia anno</span></span></a>' : '') +
  ANNI.materie().map(function (m) { var c = cdBreve(m); return voce('m/' + m.id, 'si-m', icona(m), esc(breve(m)), c && '<small><span class="si-voce">, ' + esc(prova(m)) + ': </span>' + c + '</small>'); }).join('') +
  voce('rapido', 'si-x', '⚡', 'Ripasso') + voce('laboratori', 'si-x', '🔬', 'Laboratori') + voce('formule', 'si-x', '📐', 'Formule') +
  '<details class="altro"><summary' + (alt || cur === 'altro' ? ' class="on"' : '') + '><span class="si-n">' + (alt ? esc(alt[1]) : 'Altro') + ' <span aria-hidden="true">▾</span></span></summary><div class="menu">' + SCORTA.map(riga('si-y')).join('') + ALTRO.map(riga('')).join('') +
  '<button type="button" onclick="App.aiuto()"><b>Tasti rapidi</b><span>Rispondere, cercare e muoversi senza mouse</span></button></div></details>';
}
function bnav() {
 var cur = corrente(), V = [['oggi', 'Oggi', '🏠', cur === 'oggi'], ['materie', 'Materie', '📚', cur === 'materie' || route[0] === 'm'], ['rapido', 'Ripasso', '⚡', cur === 'rapido'], ['formule', 'Formule', '📐', cur === 'formule']];
 return V.concat([['altro', 'Altro', '⋯', !V.some(function (x) { return x[3]; }) && cur !== 'cerca']]).map(function (x) { return '<a' + cc(x[3]) + ' href="#' + x[0] + '"><span aria-hidden="true">' + x[2] + '</span>' + x[1] + '</a>'; }).join('');
}
function vAltro() {
 return testa('Altro') + '<div class="card">' + [SCORTA[1]].concat(ALTRO).map(function (x, i) { return '<a class="riga-link' + (i ? '' : ' first') + '" href="#' + x[0] + '"><b>' + esc(x[1]) + '</b><span class="pg">' + esc(x[2]) + '</span></a>'; }).join('') + '</div>';
}
/* ---------- ricerca in tutto il sito (js/core/cerca.js); i suggerimenti mentre si scrive sono in tastiera.js ---------- */
var PAROLE = null, TUTTO = null, CF = { q: null, tipo: null, mat: null }, MAXR = 40;
function indice() {
 var P = [['oggi', 'Oggi', 'Calendario, ripassi in scadenza, piano di ogni materia'], ['materie', 'Materie', 'Tutte le materie con i progressi']].concat(SCORTA, ALTRO);
 return TUTTO || (TUTTO = CERCA.tutto(SITO, { formule: window.FORMULARI, moduli: moduli, pagine: P, teoria: function (p, b, u) { return PAROLE ? PAROLE[gr(b) + '/' + u] || '' : p ? TEORIA.parole(p) : ''; } }));
}
var TIPO1 = { pag: ['📄', 'Pagina'], arg: ['📖', 'Argomento'], teo: ['💡', 'Teoria'], lab: ['🔬', 'Laboratorio'], 'for': ['📐', 'Formula'], dom: ['✏️', 'Domanda'] };
/* indirizzo di una voce nella pagina del suo blocco: l'argomento e la domanda si aprono da soli */
function dovE(v) { return 'm/' + v.materia + '/' + v.blocco + (v.u ? '/disp/' + v.u + (v.typ === 'u' ? '' : '/' + v.id) : '/tipo'); }
function rigaCerca(x) {
 if (x.tipo === 'dom') return '<div class="si-ris"><div class="pg">' + esc(x.sotto) + ' · <a href="#' + x.h + '">vai all\'argomento</a></div>' + row(BYKEY[x.key], true, true) + '</div>';
 return '<div class="si-ris"><a href="#' + x.h + '"><b>' + ico(TIPO1[x.tipo][0]) + esc(x.titolo) + '</b></a> <span class="pg">' + esc(x.sotto) + '</span> ' + (x.key ? tag(x.key) : '') + '</div>';
}
function vCerca(q) {
 if (CF.q !== q) CF = { q: q, tipo: null, mat: null };
 var x = CERCA.cerca(indice(), q, { tipo: CF.tipo, mat: CF.mat }), tutti = CERCA.cerca(indice(), q), js = function (k, v) { return "App.filtro('" + k + "'," + (v ? "'" + v + "'" : 'null') + ')'; };
 if (CERCA.norm(q).length < 2) return testa('Cerca', 'Scrivi in alto un codice (Q2.15, P1.1 c, D2.3) o una o più parole (es. ibridazione, van der Waals). Trova argomenti, laboratori, formule e domande di tutte le materie.');
 var h = testa(tutti.n ? quanti(tutti.n, 'risultato', 'risultati') + ' per «' + esc(tutti.corretta || q) + '»' : 'Nessun risultato per «' + esc(q) + '»', tutti.corretta ? '«' + esc(q) + '» non c\'è: questi sono i risultati della parola più simile.' : !tutti.n ? 'Prova con una parola sola, o con il codice della domanda (Q2.15).' : '');
 if (!tutti.n) return h;
 var pill = function (on, k, v, txt, n) { return '<button class="pill' + (on ? ' on' : '') + '" aria-pressed="' + on + '" onclick="' + js(k, v) + '">' + txt + ' (' + n + ')</button>'; };
 var tipi = CERCA.TIPI.filter(function (t) { return tutti.perTipo[t[0]]; }), mat = SITO.materie.filter(function (m) { return tutti.perMat[m.id]; });
 var nt = tipi.reduce(function (a, t) { return a + (x.perTipo[t[0]] || 0); }, 0), nm = CF.tipo ? tutti.perTipo[CF.tipo] : tutti.n;
 if (tipi.length > 1) h += '<div class="si-filtri" role="group" aria-label="Che cosa">' + pill(!CF.tipo, 'tipo', '', 'Tutto', nt) + tipi.map(function (t) { return pill(CF.tipo === t[0], 'tipo', t[0], ico(TIPO1[t[0]][0]) + t[1], x.perTipo[t[0]] || 0); }).join('') + '</div>';
 if (mat.length > 1) h += '<div class="si-filtri" role="group" aria-label="Materia">' + pill(!CF.mat, 'mat', '', 'Tutte le materie', nm) + mat.map(function (m) { return pill(CF.mat === m.id, 'mat', m.id, ico(icona(m)) + esc(breve(m)), x.perMat[m.id] || 0); }).join('') + '</div>';
 // tutto insieme: i primi di ogni tipo; con un filtro sul tipo: la lista intera, a pezzi
 return h + tipi.filter(function (t) { return (!CF.tipo || CF.tipo === t[0]) && x.perTipo[t[0]]; }).map(function (t) {
  var L = x.righe.filter(function (r) { return r.tipo === t[0]; }), max = CF.tipo ? CF.max || MAXR : 5;
  return '<div class="card"><h2>' + ico(TIPO1[t[0]][0]) + t[1] + ' <span class="pg">(' + L.length + ')</span></h2>' + L.slice(0, max).map(rigaCerca).join('') +
   (L.length > max ? '<button class="b si-altri" onclick="' + (CF.tipo ? 'App.filtro(\'max\',' + (max + MAXR) + ')' : js('tipo', t[0])) + '">Mostra ' + (CF.tipo ? 'altri ' + Math.min(MAXR, L.length - max) : 'tutti i ' + L.length) + '</button>' : '') + '</div>';
 }).join('');
}
/* ---------- pagina attuale ---------- */
/* { html, t: titolo della scheda, largo, dopo: da fare quando la pagina è scritta } */
/* pagina che aspetta i suoi file: titolo e "Sto aprendo"; appena sono arrivati (pronta()) la pagina si disegna come se si aprisse in quel momento */
var ATT = 'Sto aprendo…', ATTESA = null;
function aspetta(gruppo, t, pronta) {
 return { html: '<div class="testa"><h1 class="tit">' + esc(t) + '</h1></div><div class="card" id="si-aspetta"><p class="si-carica">' + ATT + '<span>Ci mette più del solito: controlla la connessione.</span></p></div>', t: t, attesa: { gr: gruppo, pronta: pronta || function () { return POI.pronto(gruppo); } } };
}
function nonArrivato(gruppo) { return 'Non è arrivato dalla rete. <button type="button" class="b" onclick="App.riprova(\'' + gruppo + '\')">Riprova</button>'; }
function chiama(gruppo) { POI.apri(gruppo, function (ok) { if (ok) riempi(gruppo); else segnaposti(gruppo).forEach(function (e) { e.innerHTML = nonArrivato(gruppo); }); }); }
function segnaposti(gruppo) { return Array.prototype.filter.call(document.querySelectorAll('#main .si-attesa'), function (e) { return e.dataset.gr === gruppo; }).concat(ATTESA && ATTESA.gr === gruppo ? [document.querySelector('#si-aspetta .si-carica')].filter(Boolean) : []); }
function riempi(gruppo) {
 segnaposti(gruppo).forEach(function (e) {
  var v = BYKEY[e.dataset.v], b = v && bloccoDi(v); if (!v) return;
  e.outerHTML = e.dataset.che === 'spiega' ? spiega(b, v.id) : '<div class="spiega">' + SITO.testo(b.risposte[v.id] || '') + '</div>';
 });
}
/* risposte da far arrivare: quelle in vista e quelle delle domande aperte (non quelle chiuse: la pagina Oggi ne ha di tanti blocchi) */
function chiamaRisposte(r) { var G = {}; Array.prototype.forEach.call(r.querySelectorAll('.si-attesa'), function (e) { var d = e.closest('details.voce') || e.closest('details.sol'); if (!d || d.open) G[e.dataset.gr] = 1; }); Object.keys(G).forEach(chiama); }
function vista() {
 var m = route[0] === 'm' && SITO.byMateria[route[1]], b = m && route[2] && blocco(m, route[2]), t = b && route[3] === 'vis' && strumentiDi(b), x;
 if (t && t.length) {
  // un blocco con un solo laboratorio si apre subito lì
  x = t.length === 1 && !route[4] ? t[0] : t.filter(function (y) { return y.id === route[4]; })[0];
  if (x && !POI.pronto(gr(b))) return aspetta(gr(b), x.title);
  if (x) return { html: vLab(m, b, x), t: x.title, lab: { m: m, b: b, t: x }, dopo: montaLab };
 }
 if (b && b.teoria && route[3] === 'teoria') { x = unitaTeoria(b).filter(function (u) { return u.id === route[4]; })[0]; if (x && b.teoria[x.id].poi) return aspetta(gr(b), nomiUnita(b)[x.id], function () { return !b.teoria[x.id].poi; }); return { html: vBlocco(m, b, 'teoria', route[4]), t: (x ? nomiUnita(b)[x.id] : titoloBlocco(b)) + ' · Teoria', dopo: function () { DEEP = null; if (x) segnaUltimo(m, route.slice(0, 5).join('/'), 'Teoria · ' + nomiUnita(b)[x.id]); } }; }
 if (b) return { html: vBlocco(m, b, route[3]), t: titoloBlocco(b) + ' · ' + breve(m), dopo: apriVoce };
 if (m) return { html: vMateria(m), t: m.nome };
 switch (route[0]) {
 case 'materie': return { html: vMaterie(), t: 'Materie' };
 case 'laboratori': return { html: vLaboratori(route[1]), t: 'Laboratori' };
 case 'punti': return { html: vPunti(), t: 'Punti deboli' };
 case 'altro': return { html: vAltro(), t: 'Altro' };
 case 'cerca': if (!PAROLE && !POI.caduto('ricerca')) return aspetta('ricerca', 'Cerca', function () { return PAROLE || POI.caduto('ricerca'); }); return { html: vCerca(dec(route.slice(1).join('/'))), t: 'Cerca: ' + dec(route.slice(1).join('/')) };
 case 'rapido': return { html: vRapido(), t: 'Ripasso rapido' };
 case 'formule': if (window.Formulario && (Formulario.anno(route), !POI.pronto('formule/' + Formulario.materiaDi(route)))) return aspetta('formule/' + Formulario.materiaDi(route), 'Formule'); if (window.Formulario) return { html: Formulario.html(route, { row: row, esc: esc, nome: function (mid) { var m = SITO.byMateria[mid]; return ico(icona(m)) + esc(breve(m)); }, voce: function (mid, id) { return BYKEY[SITO.key(mid, id)]; } }), t: 'Formule', dopo: function (main, V, torna) { return torna ? null : Formulario.dopo(main, route); } }; break;
 case 'errori': return { html: vErr(), t: 'Errori' };
 case 'timer': return { html: vTimer(), t: 'Timer', dopo: tdraw };
 case 'dati': return { html: vDati(), t: 'Dati' };
 case 'app': return { html: testa('App', 'Il sito tra le app del telefono, senza passare dal browser.') + INSTALLA.pagina(), t: 'App' };
 }
 return { html: vOggi(), t: 'Oggi' };
}
/* #m/<materia>/<blocco>/disp/<argomento>[/<voce>]: apre e mostra quell'argomento, e dentro quella domanda */
function apriVoce(main, V, torna) {
 var m = SITO.byMateria[route[1]], b = blocco(m, route[2]), dove = route.slice(4).join('/'), d;
 if (!route[4] || dove === DEEP) { DEEP = dove || null; return; }
 DEEP = dove; if (torna) return;
 [SITO.unitId(b.id, route[4]), route[5]].forEach(function (id) { var x = id && main.querySelector('details[data-k="' + SITO.key(m.id, id) + '"]'); if (x) { x.open = true; d = x; } });
 if (d) { d.scrollIntoView({ block: 'start' }); return d.querySelector('summary'); }
}
/* monta soltanto il modulo che contiene il laboratorio aperto */
function montaLab(main, V) {
 var x = V.lab, dati = dec(route.slice(5).join('/')); LAB = x;
 segnaUltimo(x.m, linkLab(x.b, x.t), 'Laboratorio · ' + x.t.title);
 moduli(x.b).forEach(function (M, i) {
  var el = document.getElementById('atlas' + i); if (!el) return;
  if (x.t.largo) el.classList.add('si-ampio');
  try { M.mount(el, { tool: x.t.id, dati: dati || undefined, onResult: function (id, ok) { atlasResult(x.m, x.b, id, ok); } }); larghezza(el, x.t.largo); }
  catch (e) { console.error(e); el.innerHTML = '<div class="card warn">Questo laboratorio non si è aperto: ricarica la pagina. Se succede ancora, scrivi a Claude il titolo del laboratorio.</div>'; }
 });
}
/* Larghezza di un laboratorio: con largo:true tutta la finestra, con largo:false quella della pagina. Se non lo dice, tutta la finestra solo
   quando così diventa più basso: un disegno solo, allargato, spingerebbe i cursori fuori dallo schermo. */
function larghezza(el, largo) {                            // classList e non className: molti laboratori mettono la loro classe su el
 var h = el.offsetHeight; if (largo !== false) el.classList.add('si-ampio');
 if (largo === undefined && el.offsetHeight > h - 60) el.classList.remove('si-ampio');
 // titolo, menu e argomenti allineati ai bordi del laboratorio
 ['.crumb', '.si-lab', '.si-dopo'].forEach(function (s) { var e = document.querySelector('#main>' + s); if (e) e.classList.toggle('si-ampio', el.classList.contains('si-ampio')); });
}
/* alcuni moduli hanno un menu loro per cambiare strumento: titolo, menu e indirizzo della pagina lo seguono (prima che il modulo si ridisegni) */
document.getElementById('main').addEventListener('click', function (e) {
 var x = LAB && e.target.closest('[id^=atlas] button'), tx = x && x.textContent.trim(), t = x && strumentiDi(LAB.b).filter(function (y) { return y.title === tx; })[0];
 if (!t || t === LAB.t) return;
 LAB.t = t; route = linkLab(LAB.b, t).split('/'); ULTIMA = pagina(); try { history.replaceState(history.state, '', '#' + route.join('/')); } catch (err) {}
 document.querySelector('#main h1').textContent = t.title; titolo(t.title); document.getElementById('si-scelta').value = t.id; segnaUltimo(LAB.m, route.join('/'), 'Laboratorio · ' + t.title);
}, true);
function pagina() { return route.slice(0, route[0] === 'm' ? (route[3] === 'vis' || route[3] === 'teoria' ? 5 : 4) : 3).join('/'); }
function scrivi(id, h) { var e = document.getElementById(id); if (e.siH !== h) { e.siH = h; e.innerHTML = h; } }
/* menu e conti alla rovescia: gli stessi su ogni pagina */
function cornice() {
 GIORNO = R.today();
 scrivi('nav', nav()); scrivi('bnav', bnav());
 // sul telefono il menu delle materie non c'è: un conto alla rovescia per ogni prova, dalla più vicina
 scrivi('cd', vicine(SITO.materie).filter(cdBreve).map(function (m) { return '<a href="#m/' + m.id + '"' + COPERTINE.stile(m.id) + '>' + esc(breve(m)) + ' <b>' + cdBreve(m) + '</b></a>'; }).join(''));
 TESTATA.adatta();
}
/* file da far arrivare per la pagina aperta: quelli che aspetta, il suo blocco (intanto che si legge), le risposte delle domande aperte */
function servono(main) {
 var b = route[0] === 'm' && blocco(SITO.byMateria[route[1]] || { blocchi: [] }, route[2]);
 if (ATTESA) chiama(ATTESA.gr); if (b) chiama(gr(b));
 if (route[0] === 'rapido' && RAP.mazzo) RAP.mazzo.slice(RAP.i, RAP.i + 2).forEach(function (c) { chiama(gr(bloccoDi(BYKEY[c.key]))); });
 chiamaRisposte(main);
}
POI.passo = function () { if (ATTESA && ATTESA.pronta()) { var a = ATTESA; ATTESA = null; ULTIMA = a.da; render({ torna: a.torna }); } };
/* parole delle pagine di teoria (js/parole.js): si caricano quando si va a cercare */
SITO.paroleTeoria = function (pagine, righe) {
 PAROLE = {}; var P = pagine.map(function () { return []; });
 righe.split('\n').forEach(function (r) { var x = r.split(' '), i = 0; for (var k = 1; k < x.length; k++) { i += parseInt(x[k], 36); P[i].push(x[0]); } });
 pagine.forEach(function (p, i) { PAROLE[p] = P[i].join(' '); }); TUTTO = null;
 var q = document.getElementById('q'); if (document.activeElement === q && q.value) q.dispatchEvent(new Event('input'));
 if (route[0] === 'laboratori' && LQ) App.labFiltro(LQ);
};
document.getElementById('q').addEventListener('focus', function () { chiama('ricerca'); });
/* Ridisegna la pagina. o.torna = com'era quando la si è lasciata (posizione e riquadri aperti); o.fuoco = che cosa selezionare. */
function render(o) {
 o = o || {}; parse(); LAB = null; if (pagina() !== ULTIMA) { FERMO = o.fermo || null; TUTTI = o.tutti || {}; } if (route[0] !== 'm' || !route[2]) QUALI = ''; cornice();
 var qi = document.getElementById('q'); if (document.activeElement !== qi) qi.value = route[0] === 'cerca' ? dec(route.slice(1).join('/')) : '';
 var main = document.getElementById('main'), pag = pagina(), nuova = pag !== ULTIMA, primo = ULTIMA === null, fuoco = nuova ? null : ACCESSO.ricorda(), apri = nuova ? (o.torna ? o.torna.aperti : []) : aperti(), V;
 leggiProve(); V = vista(); ATTESA = V.attesa ? { gr: V.attesa.gr, pronta: V.attesa.pronta, da: nuova || !ATTESA ? ULTIMA : ATTESA.da, torna: nuova || !ATTESA ? o.torna : ATTESA.torna } : null;
 main.innerHTML = V.html; titolo(V.t);
 Array.prototype.forEach.call(main.querySelectorAll('details[data-k]'), function (d) { if (d.open) d.dataset.daSola = 1; if (apri.indexOf(d.dataset.k) >= 0) d.open = true; else if (apri.indexOf('-' + d.dataset.k) >= 0) d.open = false; });
 // pagina nuova: si riparte dall'alto, o da dove la si era lasciata; non quando si ridisegna la stessa pagina dopo un clic
 if (nuova) window.scrollTo(0, o.torna ? o.torna.y : 0);
 // telefono: nelle strisce che scorrono di lato si vede subito la scelta attiva
 Array.prototype.forEach.call(main.querySelectorAll('.si-filtri .on,.tabs .on'), function (x) { var s = x.parentNode; if (s.scrollWidth > s.clientWidth) s.scrollLeft = x.offsetLeft - s.offsetLeft - 40; });
 ULTIMA = pag;
 var meta = V.dopo && V.dopo(main, V, o.torna) || (o.fuoco && main.querySelector(o.fuoco));
 if (nuova && o.torna) window.scrollTo(0, o.torna.y);
 ACCESSO.sistema(main); orologioProva(); servono(main);
 // il fuoco segue: stesso comando se la pagina è la stessa, titolo se è nuova (così Tab riparte da lì e il titolo viene letto)
 if (!meta && nuova && !primo) meta = main.querySelector('h1');
 if (meta) { if (!meta.matches('a,button,summary,input,select')) meta.tabIndex = -1; meta.focus({ preventScroll: true }); } else if (fuoco) ACCESSO.rimetti(fuoco);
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
 /* tastiera.js */
 salta: function (ev) { ev.preventDefault(); var x = document.querySelector('#main h1') || document.getElementById('main'); x.tabIndex = -1; x.focus(); window.scrollTo(0, 0); },
 suggerimenti: function (q) { var x = CERCA.suggerisci(indice(), q, 7); return { n: x.n, corretta: x.corretta, righe: x.righe.map(function (r) { return { h: r.tipo === 'dom' ? dovE(BYKEY[r.key]) : r.h, ico: TIPO1[r.tipo][0], titolo: r.titolo, sotto: (r.tipo === 'dom' ? DOMANDE.riga(BYKEY[r.key], bloccoDi(BYKEY[r.key]), 80) + ' · ' : r.tipo === 'pag' ? '' : TIPO1[r.tipo][1] + ' · ') + r.sotto }; }) }; },
 aiuto: function () { TASTIERA.aiuto(); },
 ridisegna: function () { render(); },
 avviso: avviso,
 /* anno di corso: cambia solo quali materie si vedono; la materia del ripasso torna quella di partenza, il laboratorio e la formula aperti restano */
 anno: function (a) { ANNI.scegli(a); RAP.materia = null; RAP.blocchi = {}; if (route[0] === 'laboratori' && route[1]) return go('laboratori'); if (route[0] === 'formule' && route[1]) return go('formule'); render(); },
 piani: function (tutti) { ASPETTO.set('piani', tutti); render(); },
 lab: function (id) { go(linkLab(LAB.b, { id: id })); },
 riprova: function (g) { segnaposti(g).forEach(function (e) { e.textContent = ATT; }); chiama(g); },
 labFiltro: function (q) { LQ = q; chiama('ricerca'); var r = document.getElementById('si-recenti'); if (r) r.hidden = !!q; document.getElementById('si-labs').innerHTML = listaLab(SITO.byMateria[route[1]]); },
 filtro: function (k, v) { if (k === 'tipo') CF.max = 0; CF[k] = v; render(); },
 lezFiltro: function (mid, on) { scelta(KLEZ + '_' + mid, on ? '1' : '0'); render(); },
 quali: function (q) { QUALI = QUALI === q ? '' : q; FERMO = null; render(); },
 mostra: function (mid) { QUALI = ''; scelta(KLEZ + '_' + mid, '0'); render({ fuoco: '.filtro-lez .pill' }); },
 vaiA: function (id) { var e = document.getElementById(id); if (e) { e.scrollIntoView({ block: 'start' }); var f = e.querySelector('summary,button,a'); if (f) f.focus({ preventScroll: true }); } },
 cerca: function (ev) { ev.preventDefault(); var v = document.getElementById('q').value.trim(); if (v) go('cerca/' + encodeURIComponent(v)); },
 mark: function (k, v) {
  if (v === 'annulla') annulla(k); else cambia(k, function () { R.mark(S, k, v); });
  render(v === 'annulla' || v === 'reset' ? { fuoco: 'button[onclick="App.mark(\'' + k + '\',\'ok\')"]' } : null);
  if (v === 'annulla' || v === 'reset') ACCESSO.annuncia(v === 'reset' ? 'Valutazione azzerata.' : 'Annullato: ora è ' + stato(k) + '.');
 },
 allaTeoria: function (ev, k) { if (!ev.ctrlKey && !ev.metaKey && !ev.shiftKey) RIT = { k: k, passo: PASSO, passi: {}, via: true, fermo: FERMO, tutti: TUTTI }; },
 tornaDomanda: function () { history.go(-RIT.passi[PASSO]); },
 prossima: function (e) {
  var d = e.closest('details.voce'), n = d.nextElementSibling; while (n && !n.matches('details.voce')) n = n.nextElementSibling; if (!n) return;
  d.open = false; n.open = true; n.scrollIntoView({ block: 'start' }); n.querySelector('summary').focus({ preventScroll: true });
 },
 annulla: function () {
  var x = annulla(); if (!x) { avviso('Niente da annullare: da quando hai aperto la pagina non hai segnato altro.', { t: 'Ho capito', f: function () {} }); return; }
  var qui = x.rap && x.rap === RAP.mazzo && route[0] === 'rapido', t = 'Annullato: "' + (BYKEY[x.k] ? BYKEY[x.k].label : x.k) + '" ora è ' + stato(x.k) + '.';
  render(qui ? { fuoco: '.rq' } : null); if (qui) { window.scrollTo(0, 0); ACCESSO.annuncia(t); } else avviso(t);
 },
 fai: function () { var f = FAI; avviso(''); if (f) f.f(); },
 answer: function (k, i) {
  var v = BYKEY[k], q = bloccoDi(v).quesiti[v.id]; SEL[k] = i;
  if (q.a !== null) cambia(k, function () { R.esito(S, k, i === q.a); }, { sel: true });
  render({ fuoco: 'details[data-k="' + k + '"] .fb' });
 },
 retry: function (k) { delete SEL[k]; render({ fuoco: 'details[data-k="' + k + '"] .opts button' }); },
 openAtlas: function (mid, bid, tool, dati) { go('m/' + mid + '/' + bid + '/vis/' + tool + (dati ? '/' + encodeURIComponent(dati) : '')); },
 chiusura: function () {
  var t = R.today();
  var L = function (p) { return VOCI.filter(function (v) { var it = S.items[v.key]; return it && it.log.some(function (l) { return l[0] === t && l[1].indexOf(p) === 0; }); }).map(function (v) { return v.label; }); };
  var er = ERRORI.conta(S).map(function (x) { return x.tag + ' (' + x.n + ')'; }).join(', ') || 'nessuno registrato';
  document.getElementById('chiu').textContent = 'Sicuro: ' + (L('ok').join(', ') || '–') + '\nDa rivedere: ' + (L('rv').join(', ') || '–') + '\nErrori ricorrenti (registro): ' + er;
 },
 /* tipo di errore dopo una risposta sbagliata: un tocco lo segna, un altro tocco sullo stesso lo toglie */
 errore: function (k, tipo) {
  var t = R.today(), prima = JSON.stringify(S.errors), x = ERRORI.segna(S, BYKEY[k], tipo, t), f = FATTI.filter(function (y) { return y.k === k; }).pop(); if (f) f.err = x ? t : '';
  save(); render(); if (x) ACCESSO.annuncia('Segnato nel registro degli errori: ' + tipo + '.');
  else avviso('Tolto dal registro degli errori.', { t: 'Annulla', f: function () { S.errors = JSON.parse(prima); if (f) f.err = t; save(); render(); } });
 },
 notaErrore: function (k, testo) { ERRORI.nota(S, k, R.today(), testo); save(); },
 addErr: function () {
  var r = document.getElementById('eref').value.trim(), tg = document.getElementById('etag').value, n = document.getElementById('enote').value.trim(), em = document.getElementById('emat');
  if (!r && !n) return;
  S.errors.push({ d: R.today(), ref: r, tag: tg, note: n, materia: em ? em.value : ANNI.materie()[0].id }); save(); render();
 },
 delErr: function (i) { var x = S.errors.splice(i, 1)[0]; save(); render(); avviso('Errore tolto dal registro.', { t: 'Annulla', f: function () { S.errors.splice(i, 0, x); save(); render(); } }); },
 rap: function (k, v) { RAP[k] = v; render(); },
 rapMat: function (id) { RAP.materia = id; RAP.blocchi = {}; render(); },
 rapBlocco: function (v) { if (v === null) RAP.blocchi = {}; else if (RAP.blocchi[v]) delete RAP.blocchi[v]; else RAP.blocchi[v] = 1; render(); },
 rapOggi: function () { giroRapido(carteOggi(), true, 'oggi'); },
 rapTutta: function (id, n) { giroRapido(carteMateria(SITO.byMateria[id]), false, 'm/' + id, n, function (c) { return bloccoDi(BYKEY[c.key]).id; }); },
 rapErrori: function (i) { giroRapido(carteDi(ERRORI.conta(S)[i].voci), false, 'errori'); },
 tutti: function (mid, da) { TUTTI[mid] = 1; render(); var r = document.querySelectorAll('[data-k="rivedere-' + mid + '"]>.voce,[data-k="rivedere-' + mid + '"]>.row,#rivedere>.voce,#rivedere>.row')[da], f = r && r.querySelector('summary,a,button'); if (f) f.focus(); },
 rapVia: function (solo) {
  RAP.da = ''; RAP.solo = !!solo; RAP.mazzo = RAPIDO.mazzo(carteRapido(), S, RAP.n, { oggi: R.today(), soloDaRivedere: RAP.solo });
  RAP.i = 0; RAP.sel = null; RAP.esiti = []; render({ fuoco: '.rq' }); window.scrollTo(0, 0);
 },
 rapRisp: function (i) {
  if (RAP.sel !== null) return;
  var c = RAP.mazzo[RAP.i], v = BYKEY[c.key], q = bloccoDi(v).quesiti[v.id], ok = i === q.a;
  cambia(c.key, function () { R.esito(S, c.key, ok); }, { rap: RAP.mazzo, i: RAP.i }); RAP.sel = i; RAP.esiti.push({ key: c.key, ok: ok }); render({ fuoco: '.rap .go' });
  ACCESSO.annuncia(document.querySelector('#main .fb').textContent);
 },
 rapAuto: function (val) {
  if (RAP.sel !== null) return;
  var c = RAP.mazzo[RAP.i];
  if (val) cambia(c.key, function () { R.mark(S, c.key, val); }, { rap: RAP.mazzo, i: RAP.i });
  RAP.esiti.push({ key: c.key, ok: null, auto: val });
  if (val !== 'rv' || !allaTeoria(BYKEY[c.key], 0)) return App.rapAvanti();
  RAP.sel = val; render({ fuoco: '.rap .go' }); ACCESSO.annuncia('Segnata da rivedere.');         // ci si ferma: da qui si può aprire la teoria
 },
 rapAvanti: function () { RAP.i++; RAP.sel = null; render({ fuoco: '.rq,h1.tit' }); window.scrollTo(0, 0); },
 rapEsci: function () { var da = RAP.da; RAP.mazzo = null; RAP.da = ''; if (da) go(da); else render(); },
 startT: startT, stopT: fermaT, pausaT: pausaT, startPre: startPre, nextQ: nextQ,
 exp: function () {
  var bl = new Blob([JSON.stringify(S)], { type: 'application/json' }), a = document.createElement('a'), n = 'sito_uni_progressi_' + R.today() + '.json';
  if (INSTALLA.manda(bl, n)) { COPIE.salvato(CASSETTO, S, R.today()); render(); return; }
  a.href = URL.createObjectURL(bl); a.download = n; a.click();
  COPIE.salvato(CASSETTO, S, R.today()); render(); avviso('File mandato ai download: ' + n);
 },
 rimandaFile: function () { COPIE.rimanda(CASSETTO, R.today()); render(); },
 imp: function (ev) {
  var f = ev.target.files[0]; if (!f) return;
  var r = new FileReader();
  r.onload = function () {
   var u; try { u = R.unisci(S, R.pulisci(R.importa(JSON.parse(r.result)))); } catch (e) { avviso('Questo file non contiene progressi del sito: non è cambiato niente.'); return; }
   sostituisci(u.S, 'prima di unire un file', u.nuove + u.aggiornate ? 'File unito: ' + quanti(u.nuove, 'voce nuova', 'voci nuove') + ', ' + quanti(u.aggiornate, 'aggiornata', 'aggiornate') + '.' : 'File unito: c\'era già tutto, non è cambiato niente.');
  };
  r.readAsText(f);
 },
 cancella: function () { if (confirm('Cancellare tutti i progressi?')) sostituisci(R.nuovo(), 'prima di cancellare tutto', 'Progressi cancellati.'); },
 copia: function (i) { var c = COPIE.elenco(CASSETTO)[i]; if (c) sostituisci(R.pulisci(c.S), 'prima di tornare a una copia', 'Progressi tornati a: ' + nomeCopia(c) + '.'); }
};

load(); COPIE.nuovoGiorno(CASSETTO, S, R.today()); indicizza();
if (ROTTO) avviso('I progressi salvati in questo browser erano illeggibili. Nella pagina Dati puoi tornare all\'ultima copia automatica.', { t: 'Apri Dati', f: function () { go('dati'); } });
/* si chiede al browser di non buttare via i progressi quando gli manca spazio (Firefox farebbe una domanda: lì no) */
try { if (!/Firefox/.test(navigator.userAgent) && navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
var errori = SITO.controlla(); if (errori.length) console.warn('Problemi nei contenuti:', errori);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('hashchange', function () {
 segnaPasso(); if (FAI) avviso('');
 var prima = PASSO, o = { torna: passo() };
 if (RIT && PASSO === RIT.passo) { o.fermo = RIT.fermo; o.tutti = RIT.tutti; o.fuoco = '.si-vaiteo[data-v="' + RIT.k + '"]'; }                     // di nuovo alla domanda: stesso elenco di prima
 else if (RIT && !o.torna && !RIT.passi[PASSO] && (RIT.via || RIT.passi[prima]) && /^#\/?m\/[^/]+\/[^/]+\/teoria/.test(location.hash)) RIT.passi[PASSO] = (RIT.passi[prima] || 0) + 1;
 if (RIT) RIT.via = false;
 render(o);
});
window.addEventListener('pagehide', segnaPasso);
// argomento aperto = da qui si riprende la prossima volta
document.getElementById('main').addEventListener('toggle', function (e) {
 if (e.target.open && e.target.matches('.voce,.sol')) chiamaRisposte(e.target);
 var v = e.target.open && e.target.classList.contains('arg') && BYKEY[e.target.dataset.k];
 if (v) segnaUltimo(SITO.byMateria[v.materia], dovE(v), 'Blocco ' + bloccoDi(v).n + ' · ' + nomiUnita(bloccoDi(v))[v.u]);
}, true);
// il menu "Altro" si chiude toccando fuori, scegliendo una voce o con Esc
var chiudiAltro = function () { var d = document.querySelector('#nav .altro[open]'); if (d) d.open = false; return d; };
document.addEventListener('click', function (e) { if (!e.target.closest('#nav .altro') || e.target.closest('#nav .menu')) chiudiAltro(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var d = chiudiAltro(); if (d && d.contains(document.activeElement)) d.firstElementChild.focus(); } });
document.addEventListener('aspetto', function () { TESTATA.adatta(); });
/* laboratori, moduli da compilare e timer non si ridisegnano da soli: si perderebbe quello che si sta facendo */
function ridisegnabile() { return route[3] !== 'vis' && ['errori', 'timer', 'dati'].indexOf(route[0]) < 0; }
/* più schede aperte: ognuna riprende subito i progressi salvati dalle altre, così l'ultima che salva non cancella il lavoro fatto altrove */
function riprendi() { load(); if (ridisegnabile()) render(); }
window.addEventListener('storage', function (e) { if (e.key === KEY) riprendi(); else if (PROVE.ELENCO.some(function (x) { return x.k === e.key; })) { if (route[0] === 'oggi') render(); else orologioProva(); } });
window.addEventListener('pageshow', function (e) { if (e.persisted) riprendi(); });
/* scheda rimasta aperta da ieri: giorni e ripassi si aggiornano quando ci si torna; Oggi si ricarica, con il calendario nuovo */
document.addEventListener('visibilitychange', function () {
 if (document.hidden || GIORNO === R.today()) return;
 COPIE.nuovoGiorno(CASSETTO, S, R.today());
 if (route[0] === 'oggi') location.reload(); else if (ridisegnabile()) render(); else cornice();
});
render({ torna: passo() }); riprendiT();
})();
