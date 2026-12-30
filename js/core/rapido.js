/* Ripasso rapido (pensato per il telefono): sceglie un mazzo di domande da fare una alla volta.
 * Funzioni pure (nessun DOM): testate in tests/rapido_test.js.
 * Ogni carta è { key, tipo } con tipo 'quiz' (risposta corretta dal codice, q.a !== null)
 * oppure 'aperta' (recupero attivo, domanda aperta o quiz senza correzione: si valuta da soli).
 * Ordine del mazzo:
 *  0. da rivedere con ritorno scaduto (prima i più vecchi)
 *  1. mai valutate
 *  2. da rivedere con ritorno futuro (prima quelle che tornano prima)
 *  3. già sicure
 * Dentro i gruppi 1 e 3 l'ordine è casuale (rnd iniettabile per i test). */
(function (g) {
'use strict';
var RP = {};

/* Carte possibili di un blocco. aperte=true aggiunge le domande da autovalutare. */
RP.carte = function (b, keyOf, aperte) {
 var out = [];
 b.voci.forEach(function (v) {
  var q = b.quesiti[v.id], tx = b.testi[v.id];
  if (q && q.a !== null && q.a !== undefined) out.push({ key: keyOf(v.id), tipo: 'quiz' });
  else if (aperte && q) out.push({ key: keyOf(v.id), tipo: 'aperta' });
  else if (aperte && tx && (v.typ === 'ra' || v.typ === 'd')) out.push({ key: keyOf(v.id), tipo: 'aperta' });
 });
 return out;
};

RP.gruppo = function (S, key, oggi) {
 var it = S.items[key];
 if (!it || !it.s) return 1;
 if (it.s === 'rv') return it.due && it.due <= oggi ? 0 : 2;
 return 3;
};

function mescola(a, rnd) {
 for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
 return a;
}

/* Una carta per gruppo a turno (gruppo = di(carta), per esempio il blocco): così un mazzo corto tocca tutti i gruppi. */
function aTurno(a, di) {
 var per = {}, nomi = [], out = [];
 a.forEach(function (c) { var k = di(c); if (!per[k]) { per[k] = []; nomi.push(k); } per[k].push(c); });
 for (var i = 0; out.length < a.length; i++) nomi.forEach(function (k) { if (per[k][i]) out.push(per[k][i]); });
 return out;
}

/* Mazzo di al più n carte. opts: { oggi, rnd, soloDaRivedere, soloScadute, aTurno: funzione carta → gruppo } */
RP.mazzo = function (carte, S, n, opts) {
 opts = opts || {};
 var oggi = opts.oggi, rnd = opts.rnd || Math.random, G = [[], [], [], []], visti = {};
 carte.forEach(function (c) { if (visti[c.key]) return; visti[c.key] = 1; G[RP.gruppo(S, c.key, oggi)].push(c); });
 var due = function (c) { return S.items[c.key].due; };
 G[0].sort(function (a, b) { return due(a).localeCompare(due(b)); });
 G[2].sort(function (a, b) { return due(a).localeCompare(due(b)); });
 mescola(G[1], rnd); mescola(G[3], rnd);
 if (opts.aTurno) { G[1] = aTurno(G[1], opts.aTurno); G[3] = aTurno(G[3], opts.aTurno); }
 var tutte = opts.soloScadute ? G[0] : opts.soloDaRivedere ? G[0].concat(G[2]) : G[0].concat(G[1], G[2], G[3]);
 return tutte.slice(0, n);
};

/* Conteggi per i pulsanti della pagina. */
RP.conta = function (carte, S, oggi) {
 var c = [0, 0, 0, 0];
 carte.forEach(function (x) { c[RP.gruppo(S, x.key, oggi)]++; });
 return { scadute: c[0], nuove: c[1], future: c[2], sicure: c[3], tot: carte.length };
};

g.RAPIDO = RP;
if (typeof module !== 'undefined') module.exports = RP;
})(typeof window !== 'undefined' ? window : globalThis);
