/* Lavora in secondo piano nell'app installata (INSTALLA, js/tastiera.js): tiene sul dispositivo tutti i file del sito, così si apre anche senza rete.
 * sw.js è generato da strumenti/app.js a partire da strumenti/sw.modello.js: non modificare sw.js a mano.
 * FILE = ogni file del sito con la sua impronta (SHA-256). Una versione nuova scarica solo i file cambiati e, se uno non arriva o non è quello
 * giusto, non si installa: restano tutti quelli di prima. Vecchi e nuovi non si mescolano mai. */
'use strict';
var FILE = {/*FILE*/};
var DEPOSITO = 'sito-uni', CALENDARIO = 'dati/calendario.js', BASE = self.registration.scope;
function chiave(f) { return BASE + f + '?impronta=' + FILE[f]; }

function scarica(c, f) {
 return c.match(chiave(f)).then(function (r) {
  if (r) return 0;
  return fetch(BASE + f, { cache: 'no-cache' }).then(function (r) {
   if (!r.ok) throw new Error(f + ': ' + r.status);
   return r.clone().arrayBuffer().then(function (b) { return crypto.subtle.digest('SHA-256', b); }).then(function (h) {
    var s = Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 16);
    if (s !== FILE[f]) throw new Error(f + ': non è ancora la versione giusta');
    return c.put(chiave(f), r);
   });
  });
 });
}
function dillo(m) { return self.clients.matchAll({ includeUncontrolled: true }).then(function (L) { L.forEach(function (p) { p.postMessage(m); }); }); }

self.addEventListener('install', function (e) {
 var L = Object.keys(FILE), i = 0, fatti = 0;
 e.waitUntil(caches.open(DEPOSITO).then(function (c) {
  function uno() { if (i >= L.length) return; return scarica(c, L[i++]).then(function () { fatti++; if (fatti % 10 === 0) dillo({ fatti: fatti, tot: L.length }); return uno(); }); }
  return Promise.all([uno(), uno(), uno(), uno(), uno(), uno()]);
 }));
});
self.addEventListener('activate', function (e) {
 var B = {}; Object.keys(FILE).forEach(function (f) { B[chiave(f)] = 1; }); B[BASE + CALENDARIO] = 1;
 e.waitUntil(caches.open(DEPOSITO).then(function (c) { return c.keys().then(function (K) { return Promise.all(K.filter(function (k) { return !B[k.url]; }).map(function (k) { return c.delete(k); })); }); }));
});
self.addEventListener('message', function (e) { if (e.data === 'passa') self.skipWaiting(); });

/* calendario: prima la rete (cambia più volte al giorno), dopo 2,5 secondi o senza rete l'ultimo arrivato */
function calendario(q) {
 return caches.open(DEPOSITO).then(function (c) {
  var k = BASE + CALENDARIO, rete = fetch(q, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return c.put(k, r.clone()).then(function () { return r; }); });
  var vecchio = function () { return c.match(k); };
  return Promise.race([rete, new Promise(function (si) { setTimeout(si, 2500); }).then(vecchio)]).catch(vecchio).then(function (r) { return r || rete; });
 });
}
self.addEventListener('fetch', function (e) {
 var u = e.request.url.split(/[?#]/)[0]; if (e.request.method !== 'GET' || u.indexOf(BASE) !== 0) return;
 var f = decodeURI(u.slice(BASE.length)) || 'index.html';
 if (f === CALENDARIO) { e.respondWith(calendario(e.request).catch(function () { return new Response('', { headers: { 'Content-Type': 'text/javascript' } }); })); return; }
 if (!FILE[f]) return;
 e.respondWith(caches.open(DEPOSITO).then(function (c) { return c.match(chiave(f)); }).then(function (r) { return r || fetch(e.request); }));
});
