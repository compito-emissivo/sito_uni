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
function segna(s) { ST.stato = s; var e = D.getElementById('si-app-stato'); if (e) { e.innerHTML = riga(); if (g.SITO && SITO.annuncia && s !== 'scarico') SITO.annuncia(e.textContent); } }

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
 function guarda(w) { if (!w) return; if (!r.active) segna('scarico'); w.addEventListener('statechange', function () { if (w.state === 'installed' && r.active) segna('nuova'); else if (w.state === 'activated') segna('pronta'); else if (w.state === 'redundant' && !r.active) segna('male'); }); }
 r.addEventListener('updatefound', function () { guarda(r.installing); });
 if (r.waiting) segna('nuova'); else if (r.active) segna('pronta'); guarda(r.installing);
 return r;
}
function scarica() { if (!puo) return; segna('scarico'); return N.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(segui).catch(function () { segna('male'); }); }
var PASSA = false;
function aggiorna() { if (ST.reg && ST.reg.waiting) { PASSA = true; ST.reg.waiting.postMessage('passa'); } }

if (puo) {
 N.serviceWorker.addEventListener('controllerchange', function () { if (PASSA) { PASSA = false; location.reload(); } });
 N.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.tot) { ST.n = e.data.fatti; ST.tot = e.data.tot; if (ST.stato === 'scarico') segna('scarico'); } });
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
