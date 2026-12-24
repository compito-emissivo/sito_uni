/* Registro degli errori: di che tipo era ogni sbaglio. Funzioni pure sullo stato S (nessun DOM), testate in tests/errori_test.js.
 * Riga di S.errors: { d: giorno, ref: nome della domanda, tag: tipo, note, materia, k: chiave della voce }. k manca in quelle scritte a mano.
 * Una voce ha al più una riga al giorno: scegliere un altro tipo lo cambia, scegliere lo stesso toglie la riga. */
(function (g) {
'use strict';
var E = {};
E.TIPI = ['segni', 'unità', 'approssimazioni', 'calcoli', 'formule/nomenclatura', 'concetto', 'distrazione', 'altro'];
E.di = function (S, k, t) { return S.errors.filter(function (e) { return e.k === k && e.d === t; })[0] || null; };
/* gli sbagli dei giorni passati sulla stessa voce, dal più recente */
E.prima = function (S, k, t) { return S.errors.filter(function (e) { return e.k === k && e.d < t; }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; }); };
E.togli = function (S, k, t) { var x = E.di(S, k, t); S.errors = S.errors.filter(function (e) { return e !== x; }); return x; };
/* v = voce ({ key, label, materia }); restituisce la riga, null se è stata tolta */
E.segna = function (S, v, tipo, t) {
 var x = E.di(S, v.key, t);
 if (!x) { x = { d: t, ref: v.label, tag: tipo, note: '', materia: v.materia, k: v.key }; S.errors.push(x); return x; }
 if (x.tag === tipo) { E.togli(S, v.key, t); return null; }
 x.tag = tipo; return x;
};
E.nota = function (S, k, t, testo) { var x = E.di(S, k, t); if (x) x.note = String(testo || '').trim(); return x; };
/* quante volte ogni tipo, dal più frequente: [{ tag, n, materie: { chimica: 2 }, voci: [chiavi senza doppioni] }] */
E.conta = function (S) {
 var c = {};
 S.errors.forEach(function (e) {
  var tag = e.tag || 'altro', x = c[tag] || (c[tag] = { tag: tag, n: 0, materie: {}, voci: [] });
  x.n++; if (e.materia) x.materie[e.materia] = (x.materie[e.materia] || 0) + 1; if (e.k && x.voci.indexOf(e.k) < 0) x.voci.push(e.k);
 });
 return Object.keys(c).map(function (k) { return c[k]; }).sort(function (a, b) { return b.n - a.n || (a.tag < b.tag ? -1 : 1); });
};

g.ERRORI = E;
if (typeof module !== 'undefined') module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
