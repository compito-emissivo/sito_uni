/* Tre pezzi dell'interfaccia in un file solo, nell'ordine di sempre: TESTATA, TASTIERA, INSTALLA. Stanno insieme per tenere basso il numero di file
 * caricati all'apertura (tests/indice_test.js) e lasciare posto alle materie nuove. */

/* Comportamento della testata: resta su una riga sola, suggerisce mentre si cerca, pannello "Aa" con l'aspetto del sito.
 * Le pagine e i menu li scrive app.js (App.suggerimenti, App.aiuto); le scelte di aspetto stanno in core/aspetto.js. */
(function (g) {
'use strict';
var D = g.document; if (!D) return;
var el = function (id) { return D.getElementById(id); }, TT = {};
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

/* ---------- una riga sola ----------
 * Se il menu non ci sta (finestra stretta, testo ingrandito) si toglie un pezzo alla volta: nome del sito e simboli delle pagine (si-1),
 * simboli delle materie e spazio della ricerca (si-2), Ripasso, Laboratori e Formule dentro "Altro" (si-3), le materie dentro "Materie" (si-4). --testata = altezza da
 * lasciare libera quando si scorre a un punto della pagina. */
TT.adatta = function () {
 var h = el('testata'), b = h.firstElementChild, k = 0, c = [];
 h.className = '';
 while (k < 4 && b.scrollWidth > b.clientWidth + 1) { c.push('si-' + (++k)); h.className = c.join(' '); }
 var S = D.documentElement.style; S.setProperty('--testata', g.getComputedStyle(h).position === 'sticky' ? h.offsetHeight + 'px' : '0px');
 S.setProperty('--piede', el('bnav').offsetHeight + 'px'); S.setProperty('--striscia', striscia() + 'px');
};
/* telefono: in basso stanno fermi il menu (--piede) e, quando va un timer o una prova, la striscia con il tempo (--striscia) */
function striscia() { return Math.max.apply(null, ['si-timer', 'si-prova'].map(function (i) { var e = el(i); return !e.hidden && g.getComputedStyle(e).position === 'fixed' ? e.offsetHeight : 0; })); }
TT.sotto = function () { return el('bnav').offsetHeight + striscia(); };
g.addEventListener('resize', TT.adatta);
g.addEventListener('load', TT.adatta);
if (g.ResizeObserver) { var misura = new g.ResizeObserver(TT.adatta); misura.observe(el('nav')); misura.observe(el('si-aa')); }      // scritte più larghe per i caratteri o la spaziatura scelti nel browser

/* ---------- suggerimenti: la pagina cambia solo quando si sceglie ---------- */
var q = el('q'), lista = el('q-lista'), scelto = -1, attesa = 0;
function opzioni() { return lista.querySelectorAll('a[role=option]'); }
function chiudi() { clearTimeout(attesa); lista.hidden = true; lista.innerHTML = ''; scelto = -1; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); }
function segna(i) {
 var L = opzioni(); if (!L.length) return;
 scelto = (i + L.length) % L.length;
 L.forEach(function (o, k) { o.setAttribute('aria-selected', k === scelto); });
 q.setAttribute('aria-activedescendant', L[scelto].id); L[scelto].scrollIntoView({ block: 'nearest' });
}
function mostra() {
 var t = q.value.trim(); if (t.length < 2 || D.activeElement !== q) return chiudi();
 var x = g.App.suggerimenti(t), n = 0;
 var riga = function (h, ico, titolo, sotto) { return '<a role="option" aria-selected="false" tabindex="-1" id="q-o' + (n++) + '" href="#' + esc(h) + '"><span aria-hidden="true">' + ico + '</span><span><b>' + esc(titolo) + '</b><small>' + esc(sotto) + '</small></span></a>'; };
 scelto = -1; q.removeAttribute('aria-activedescendant');
 lista.innerHTML = x.righe.map(function (r) { return riga(r.h, r.ico, r.titolo, r.sotto); }).join('') +
  (x.n ? riga('cerca/' + encodeURIComponent(t), '🔎', 'Tutti i ' + x.n + ' risultati', 'per «' + (x.corretta ? x.corretta + '» (hai scritto «' + t + '»)' : t + '»')) : '<div class="si-nulla" role="option" aria-disabled="true" aria-selected="false">Nessun risultato per «' + esc(t) + '»</div>');
 lista.hidden = false; q.setAttribute('aria-expanded', 'true');
 clearTimeout(TT.voce); TT.voce = setTimeout(function () { g.ACCESSO.annuncia(x.n ? x.righe.length + ' suggerimenti, frecce per sceglierne uno' : 'Nessun risultato'); }, 700);
}
q.addEventListener('input', function () { clearTimeout(attesa); attesa = setTimeout(mostra, 90); });
q.addEventListener('focus', function () { if (q.value.trim().length > 1 && !/^#cerca/.test(g.location.hash)) mostra(); });
q.addEventListener('blur', function () { clearTimeout(TT.voce); chiudi(); });
q.addEventListener('keydown', function (e) {
 var aperta = !lista.hidden;
 if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!aperta) mostra(); segna(e.key === 'ArrowDown' ? scelto + 1 : scelto < 0 ? -1 : scelto - 1); }
 else if (e.key === 'Enter') { if (aperta && scelto >= 0) { e.preventDefault(); opzioni()[scelto].click(); } else chiudi(); }
 else if (e.key === 'Escape') { if (aperta) { e.preventDefault(); chiudi(); } else q.value = ''; }
});
lista.addEventListener('mousedown', function (e) { e.preventDefault(); });      // il campo resta attivo finché non si sceglie
lista.addEventListener('click', function (e) { if (e.target.closest('a')) { q.blur(); chiudi(); } });

/* ---------- pannello Aa ---------- */
var aa = el('si-aa'), pan = el('si-aspetto');
var SCELTE = [['righe', 'Righe più distanti'], ['contrasto', 'Contrasto più alto'], ['fermo', 'Niente animazioni'], ['tasti', 'Tasti rapidi (A–E, S, R, /, ?)'], ['piani', 'Piani completi nella pagina Oggi']];
function scriviPannello() {
 var o = g.ASPETTO.get(), T = g.ASPETTO.TESTO;
 pan.innerHTML = '<div class="si-riga"><span>Grandezza del testo</span><span class="si-mis"><button type="button" class="b" data-v="-1" aria-label="A−, testo più piccolo"' + (o.testo === T[0] ? ' disabled' : '') + '>A−</button><output aria-live="polite">' + o.testo + '%</output><button type="button" class="b" data-v="1" aria-label="A+, testo più grande"' + (o.testo === T[T.length - 1] ? ' disabled' : '') + '>A+</button></span></div>' +
  SCELTE.map(function (x) { return '<label class="si-riga"><input type="checkbox" data-s="' + x[0] + '"' + (o[x[0]] ? ' checked' : '') + '> ' + x[1] + '</label>'; }).join('') +
  '<div class="si-riga"><button type="button" class="b" data-a="aiuto">Elenco dei tasti</button><button type="button" class="b" data-a="azzera">Valori di partenza</button></div>';
}
function apri(si) { pan.hidden = !si; aa.setAttribute('aria-expanded', si); if (si) { scriviPannello(); pan.querySelector('button:not([disabled])').focus(); } }
aa.addEventListener('click', function () { apri(pan.hidden); });
pan.addEventListener('click', function (e) {
 var b = e.target.closest('button'); if (!b) return;
 if (b.dataset.v) {
  g.ASPETTO.set('testo', g.ASPETTO.scala(g.ASPETTO.get('testo'), +b.dataset.v)); scriviPannello();
  (pan.querySelector('[data-v="' + b.dataset.v + '"]:not([disabled])') || pan.querySelector('[data-v]:not([disabled])')).focus();
 } else if (b.dataset.a === 'aiuto') { apri(false); aa.focus(); g.App.aiuto(); }
 else { var piani = g.ASPETTO.get('piani'); g.ASPETTO.azzera(); scriviPannello(); pan.querySelector('[data-a=azzera]').focus(); if (piani) g.App.ridisegna(); }
});
pan.addEventListener('change', function (e) { var k = e.target.dataset.s; if (!k) return; g.ASPETTO.set(k, e.target.checked); if (k === 'piani') g.App.ridisegna(); });
D.addEventListener('pointerdown', function (e) { if (!pan.hidden && !e.target.closest('#si-aspetto,#si-aa')) apri(false); });
D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pan.hidden) { apri(false); aa.focus(); } });
pan.addEventListener('focusout', function (e) { if (e.relatedTarget && !pan.contains(e.relatedTarget) && e.relatedTarget !== aa) apri(false); });
g.TESTATA = TT;
})(typeof window !== 'undefined' ? window : globalThis);

/* Tasti rapidi: valgono fuori dai campi di testo e fuori dai laboratori (che hanno i loro), e si spengono dal pannello Aa.
 * La scelta del comando è una funzione pura (TASTIERA.comando) controllata in tests/tastiera_test.js. */
(function (g) {
'use strict';
var K = {}, D = g.document;
/* tasto → comando: { fa: 'cerca' | 'aiuto' | 'risposta' | 'sicura' | 'rivedere' | 'prossima', i } oppure null. domanda = c'è una domanda aperta a cui rispondere */
K.comando = function (tasto, domanda) {
 var t = String(tasto || ''), l = t.toLowerCase();
 if (t === '/') return { fa: 'cerca' };
 if (t === '?') return { fa: 'aiuto' };
 if (!domanda || l.length !== 1) return null;
 if (/[a-e]/.test(l)) return { fa: 'risposta', i: l.charCodeAt(0) - 97 };
 if (/[1-5]/.test(l)) return { fa: 'risposta', i: +l - 1 };
 return l === 's' ? { fa: 'sicura' } : l === 'r' ? { fa: 'rivedere' } : l === 'n' ? { fa: 'prossima' } : null;
};
K.ELENCO = [
 ['Dappertutto', [['/', 'cerca argomenti, laboratori, formule e domande'], ['Tab', 'passa al comando successivo, Maiusc + Tab al precedente'], ['Invio', 'apre o preme quello che è selezionato'], ['Esc', 'chiude menu, suggerimenti e finestre'], ['Alt + ←', 'torna indietro e ritrova la pagina com\'era'], ['Ctrl + Z', 'annulla l\'ultima valutazione o l\'ultima risposta data'], ['?', 'apre questo elenco']]],
 ['In una domanda aperta e nel Ripasso rapido', [['A B C D E', 'risponde (vanno bene anche 1–5)'], ['S', 'segna «Sicura»'], ['R', 'segna «Da rivedere»'], ['N', 'passa alla prossima domanda'], ['Invio', 'dopo la risposta passa alla domanda successiva (Ripasso rapido)']]],
 ['Nei laboratori, sul disegno selezionato', [['← ↑ → ↓', 'spostano la mira o il punto scelto, oppure girano la figura; con Maiusc il passo è più lungo'], ['Invio', 'fa clic dove sta la mira, oppure prende e lascia un punto'], ['P', 'passa al punto o al pezzo successivo'], ['+ −', 'ingrandiscono e rimpiccioliscono'], ['0', 'torna alla vista iniziale'], ['Esc', 'lascia quello che si stava facendo'], ['Tab', 'entra nel disegno: in basso compare l\'elenco dei suoi tasti']]]
];
if (!D) { g.TASTIERA = K; if (typeof module !== 'undefined') module.exports = K; return; }

/* domanda a cui si sta rispondendo: la carta del Ripasso rapido, oppure il riquadro aperto in cui si trova la selezione */
function domanda() { var a = D.activeElement; return D.querySelector('#main .rap .raptop') ? D.querySelector('#main .rap') : a && a.closest ? a.closest('#main details.voce[open]') : null; }
D.addEventListener('keydown', function (e) {
 var t = e.target; if (e.defaultPrevented || e.altKey || (t.closest && t.closest('input:not([type=checkbox]):not([type=radio]),select,textarea,[contenteditable],dialog,[id^=atlas]'))) return;
 if (e.ctrlKey || e.metaKey) { if (!e.shiftKey && /^z$/i.test(e.key) && !D.querySelector('#main [id^=atlas]')) { e.preventDefault(); g.App.annulla(); } return; }      // nei laboratori Ctrl + Z è loro
 if (!g.ASPETTO.get('tasti')) return;
 var q = domanda(), c = K.comando(e.key, !!q), x; if (!c) return;
 if (c.fa === 'cerca') { x = D.getElementById('q'); e.preventDefault(); x.focus(); x.select(); return; }
 if (c.fa === 'aiuto') { e.preventDefault(); K.aiuto(); return; }
 if (c.fa === 'risposta') x = q.querySelectorAll('.opts > button')[c.i];
 else if (c.fa === 'prossima') x = [].filter.call(q.querySelectorAll('.si-pross,.go:not(.ok):not(.rv):not(.alt)'), function (e) { return e.getClientRects().length; })[0];
 else x = q.querySelector(c.fa === 'sicura' ? '.val .b.ok,.due .go.ok' : '.val .b.rv,.due .go.rv');
 if (x && !x.disabled) { e.preventDefault(); x.click(); }
});

/* finestra con l'elenco dei tasti */
K.aiuto = function () {
 var d = D.getElementById('si-aiuto');
 if (!d) {
  d = D.createElement('dialog'); d.id = 'si-aiuto'; d.setAttribute('aria-labelledby', 'si-aiuto-t');
  d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-chiudi]')) d.close(); });
  D.body.appendChild(d);
 }
 d.innerHTML = '<div><div class="si-tit"><h2 id="si-aiuto-t">Tasti rapidi</h2><button type="button" class="b" data-chiudi>Chiudi</button></div>' +
  (g.ASPETTO.get('tasti') ? '' : '<p class="warn">I tasti di una sola lettera sono spenti: si riaccendono dal pannello Aa.</p>') +
  K.ELENCO.map(function (s) { return '<h3>' + s[0] + '</h3><dl>' + s[1].map(function (x) { return '<div><dt>' + (x[0] === 'A B C D E' || /←/.test(x[0]) && x[0].length > 6 && !/Alt/.test(x[0]) ? x[0].split(' ') : [x[0]]).map(function (y) { return '<kbd>' + y + '</kbd>'; }).join(' ') + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }).join('') + '</div>';
 d.showModal();
};
g.TASTIERA = K;
})(typeof window !== 'undefined' ? window : globalThis);

/* App da telefono: installazione, uso senza rete, aggiornamenti (pagina #app). Il lavoro in secondo piano è in sw.js (strumenti/app.js).
 * Chi apre il sito nel browser non scarica niente in più: tutti i file si tengono sul dispositivo solo nell'app installata o se lo si chiede dalla pagina.
 * Una versione nuova si prepara da sola e si usa dalla prossima apertura, mai mentre si sta studiando. */
(function (g) {
'use strict';
if (typeof document === 'undefined') return;
var D = document, N = navigator, CHIEDI = null, ST = { reg: null, stato: '', n: 0, tot: 0 };
var puo = /^https?:$/.test(location.protocol) && 'serviceWorker' in N;
function app() { return N.standalone === true || !!(g.matchMedia && matchMedia('(display-mode: standalone)').matches); }
function apple() { return /iPhone|iPad|iPod/.test(N.userAgent) || (/Mac/.test(N.platform) && N.maxTouchPoints > 1); }
function stato(s) { ST.stato = s; var e = D.getElementById('si-app-stato'); if (e) { e.innerHTML = riga(); if (g.SITO && SITO.annuncia && s !== 'scarico') SITO.annuncia(e.textContent); } }

function riga() {
 if (!puo) return 'Il sito è aperto da una cartella: è già tutto qui, anche senza rete.';
 if (ST.stato === 'pronta') return '<b>Pronta: funziona anche senza rete.</b>';
 if (ST.stato === 'nuova') return '<b>C\'è una versione nuova.</b> Si usa da sola alla prossima apertura. <button type="button" class="b" onclick="INSTALLA.aggiorna()">Usala adesso</button>';
 if (ST.stato === 'scarico') return 'Sto mettendo tutto sul dispositivo' + (ST.tot ? ': ' + ST.n + ' file su ' + ST.tot : '…');
 if (ST.stato === 'male') return 'Non è arrivato tutto. <button type="button" class="b" onclick="INSTALLA.scarica()">Riprova</button>';
 return 'Sul dispositivo non c\'è ancora niente: serve la rete. <button type="button" class="b" onclick="INSTALLA.scarica()">Scarica tutto (circa 5 MB)</button>';
}
/* registra il lavoro in secondo piano e ne segue lo stato */
function segui(r) {
 ST.reg = r;
 function guarda(w) { if (!w) return; if (!r.active) stato('scarico'); w.addEventListener('statechange', function () { if (w.state === 'installed' && r.active) stato('nuova'); else if (w.state === 'activated') stato('pronta'); else if (w.state === 'redundant' && !r.active) stato('male'); }); }
 r.addEventListener('updatefound', function () { guarda(r.installing); });
 if (r.waiting) stato('nuova'); else if (r.active) stato('pronta'); guarda(r.installing);
 return r;
}
function scarica() { if (!puo) return; stato('scarico'); return N.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(segui).catch(function () { stato('male'); }); }
var PASSA = false;
function aggiorna() { if (ST.reg && ST.reg.waiting) { PASSA = true; ST.reg.waiting.postMessage('passa'); } }

if (puo) {
 N.serviceWorker.addEventListener('controllerchange', function () { if (PASSA) { PASSA = false; location.reload(); } });
 N.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.tot) { ST.n = e.data.fatti; ST.tot = e.data.tot; if (ST.stato === 'scarico') stato('scarico'); } });
 // versione nuova già pronta: si passa subito, prima di cominciare a studiare
 N.serviceWorker.getRegistration().then(function (r) {
  if (r) { segui(r); if (r.waiting) aggiorna(); else if (N.onLine) r.update().catch(function () {}); }
  else if (app()) { if (D.readyState === 'complete') scarica(); else addEventListener('load', scarica); }
 }).catch(function () {});
 // l'app resta aperta per giorni in secondo piano: quando ci si torna si guarda se c'è una versione nuova (al più una volta all'ora)
 var ULT = Date.now(); D.addEventListener('visibilitychange', function () { if (!D.hidden && ST.reg && N.onLine && Date.now() - ULT > 36e5) { ULT = Date.now(); ST.reg.update().catch(function () {}); } });
}
addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); CHIEDI = e; var b = D.getElementById('si-app-come'); if (b) b.innerHTML = come(); });
addEventListener('appinstalled', function () { CHIEDI = null; scarica(); var b = D.getElementById('si-app-come'); if (b) b.innerHTML = '<p>Installata: la trovi tra le app, con il nome <b>Studio</b>.</p>'; });

function passi(L) { return '<ol class="si-passi">' + L.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; }
var IPHONE = ['Apri questa pagina con <b>Safari</b>.', 'Tocca <b>Condividi</b> (il quadrato con la freccia in su).', 'Scorri e scegli <b>Aggiungi alla schermata Home</b>, poi <b>Aggiungi</b>.', 'Apri <b>Studio</b> dalla schermata Home una volta con la rete: scarica tutto da sola.'];
var ANDROID = ['Apri questa pagina con <b>Chrome</b>.', 'Tocca i tre puntini in alto a destra.', 'Scegli <b>Aggiungi a schermata Home</b>, poi <b>Installa</b>.', 'Apri <b>Studio</b> una volta con la rete: scarica tutto da sola.'];
function come() {
 if (app()) return '<p>La stai già usando come app.</p>';
 if (CHIEDI) return '<p>Un tocco e la trovi tra le tue app.</p><button type="button" class="b" onclick="INSTALLA.installa()">Installa l\'app</button>';
 var a = '<h3>iPhone e iPad</h3>' + passi(IPHONE), b = '<h3>Android</h3>' + passi(ANDROID);
 return (apple() ? a + b : b + a) + '<h3>Computer</h3><p>Con Chrome o Edge: l\'icona di installazione in fondo alla barra dell\'indirizzo.</p>';
}
function pagina() {
 return '<div class="card"><h2>Sul telefono come un\'app</h2><div id="si-app-come">' + come() + '</div></div>' +
  '<div class="card"><h2>Senza rete</h2><p id="si-app-stato">' + riga() + '</p><p class="mu">Teoria, laboratori, formule ed esercizi si aprono anche in treno o in aereo. Gli impegni di Oggi restano quelli dell\'ultima volta con la rete.</p></div>' +
  '<div class="card"><h2>I progressi non si spostano da soli</h2><p class="mu">Ogni dispositivo tiene i suoi, e su iPhone anche Safari e l\'app li tengono separati. Per portarli da uno all\'altro: <a href="#dati">Dati</a> → "Salva un file", poi sull\'altro "Riprendi da un file". I due si uniscono: per ogni voce resta lo stato più recente.</p></div>';
}
g.INSTALLA = { pagina: pagina, scarica: scarica, aggiorna: aggiorna, app: app, installa: function () { if (!CHIEDI) return; CHIEDI.prompt(); CHIEDI.userChoice.then(function () { CHIEDI = null; }); },
 /* nell'app del telefono un file si manda (WhatsApp, Drive, File...) invece di finire nei download; false = si fa come sempre */
 manda: function (blob, nome) { try { var f = new File([blob], nome, { type: 'application/json' }); if (app() && N.canShare && N.canShare({ files: [f] })) { N.share({ files: [f], title: nome }).catch(function () {}); return true; } } catch (e) {} return false; } };
})(typeof window !== 'undefined' ? window : this);
