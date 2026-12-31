/* Carica dopo, quando servono, i file che in index.html stanno dentro <template data-gruppo="..." data-serve="...">: teoria, laboratori e risposte
 * di un blocco. Gli script in un <template> il browser non li scarica: qui diventano <script> veri, uno dopo l'altro (l'ordine conta), prima quelli
 * dei gruppi scritti in data-serve. Funziona anche da file://.
 * POI.apri(gruppo, fatto): fatto(true) quando c'è tutto, fatto(false) se la rete cade; richiamarlo riprende da dove si era fermato
 * (un file già arrivato non si riesegue mai). POI.pronto(gruppo), POI.caduto(gruppo). POI.passo: chiamata dopo ogni file. */
(function (g) {
'use strict';
if (typeof document === 'undefined') return;                  // nei test Node non c'è niente da caricare dopo
var D = document, G = {}, P = { passo: null }, CORRE = null;

Array.prototype.forEach.call(D.querySelectorAll('template[data-gruppo]'), function (t) {
 var n = t.dataset.gruppo, x = G[n] = G[n] || { serve: [], file: [], i: 0, attende: [], caduto: false };
 if (t.dataset.serve) x.serve = x.serve.concat(t.dataset.serve.split(' '));
 Array.prototype.forEach.call(t.content.querySelectorAll('script[src]'), function (s) { x.file.push(s.getAttribute('src')); });
});
/* il gruppo e tutto quello che gli serve, nell'ordine in cui va caricato */
function catena(n, L) { L = L || []; if (G[n] && L.indexOf(n) < 0) { G[n].serve.forEach(function (s) { catena(s, L); }); L.push(n); } return L; }
P.catena = catena;
P.gruppi = G;
P.pronto = function (n) { return catena(n).every(function (x) { return G[x].i >= G[x].file.length; }); };
P.caduto = function (n) { return !!G[n] && G[n].caduto; };

function finito(n, ok) { var A = G[n].attende; G[n].attende = []; G[n].caduto = !ok; A.forEach(function (f) { f(ok); }); }
/* si scaricano insieme (preload), si eseguono in fila */
function preparati(n) {
 if (!/^http/.test(location.protocol)) return;
 catena(n).forEach(function (x) { if (G[x].pre) return; G[x].pre = true; G[x].file.slice(G[x].i).forEach(function (f) { var l = D.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = f; l.siPoi = true; D.head.appendChild(l); }); });
}
var CODA = [];                                              // gruppi chiesti: l'ultimo chiesto passa davanti
function avanti() {
 if (CORRE) return;
 while (CODA.length && P.pronto(CODA[0])) finito(CODA.shift(), true);
 if (CORRE || !CODA.length) return;                        // CORRE: chi aspettava ha chiesto altro, e quel file è già partito
 var chi = catena(CODA[0]).filter(function (x) { return G[x].i < G[x].file.length; })[0], x = G[chi], f = x.file[x.i];
 CORRE = f; carica(f, 0, function (ok) {
  CORRE = null;
  if (ok) { x.i++; if (P.passo) P.passo(); }
  else { x.pre = false; CODA.filter(function (n) { return catena(n).indexOf(chi) >= 0; }).forEach(function (n) { CODA.splice(CODA.indexOf(n), 1); finito(n, false); }); if (P.passo) P.passo(); }
  avanti();
 });
}
function carica(f, volta, poi) {
 var s = D.createElement('script'); s.src = f; s.siPoi = true;
 s.onload = function () { poi(true); };
 s.onerror = function () { s.remove(); if (volta) poi(false); else setTimeout(function () { carica(f, 1, poi); }, 800); };
 D.body.appendChild(s);
}
P.apri = function (n, fatto) {
 if (P.pronto(n)) { if (fatto) fatto(true); return; }
 if (fatto) G[n].attende.push(fatto);
 G[n].caduto = false; var i = CODA.indexOf(n); if (i >= 0) CODA.splice(i, 1); CODA.unshift(n);
 preparati(n); avanti();
};
g.POI = P;
})(typeof window !== 'undefined' ? window : globalThis);
