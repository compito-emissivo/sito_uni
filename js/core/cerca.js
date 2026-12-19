/* Ricerca nel sito: trova argomenti e domande dal codice (Q2.15, P1.1 c, D2.3) o da parole del testo.
 * Funzioni pure (nessun DOM): testate in tests/cerca_test.js.
 * CERCA.indice(SITO) -> [{key, voce, blocco, codice, titolo, testo}]
 * CERCA.trova(indice, domanda, max) -> [{key, voce, blocco, punti}] dal più pertinente. */
(function (g) {
'use strict';
var C = {};

/* minuscole, senza accenti, trattini e spazi uniformi */
C.norm = function (s) {
 return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[\u2010-\u2015]/g, '-').replace(/[·•]/g, ' ').replace(/\s+/g, ' ').trim();
};
/* codice compatto di un'etichetta: "Q2.15" -> "q2.15", "P1.1 c" -> "p1.1c" */
var compatto = function (s) { return C.norm(s).replace(/\s+/g, ''); };
var CODICE = /^(q|p|d)\s*\d+\.\d+(\s*[a-z])?$/;

C.indice = function (SITO) {
 var out = [];
 SITO.materie.forEach(function (m) { m.blocchi.forEach(function (b) {
  var disp = {};
  b.dispense.forEach(function (d) { d.unita.forEach(function (u) { disp[u.id] = d.nome; }); });
  SITO.vociBlocco(b).forEach(function (v) {
   var q = b.quesiti[v.id], tx = b.testi[v.id], parti = [v.label, v.pg || ''];
   if (q) parti.push(q.t, (q.o || []).join(' '));
   if (tx) parti.push(tx.t);
   if (v.u && disp[v.u]) parti.push(disp[v.u]);
   out.push({ key: SITO.key(m.id, v.id), voce: v, blocco: b, codice: compatto(v.label), titolo: C.norm(v.label), testo: C.norm(parti.join(' ')) });
  });
 }); });
 return out;
};

C.trova = function (indice, domanda, max) {
 var q = C.norm(domanda); if (q.length < 2) return [];
 var qc = q.replace(/\s+/g, ''), parole = q.split(' ').filter(function (p) { return p.length > 1 || /\d/.test(p); });
 if (!parole.length) return [];
 var codice = CODICE.test(q);
 var out = [];
 indice.forEach(function (x) {
  var p = 0;
  if (x.codice === qc) p = 1000;                                    // codice esatto
  else if (codice && x.codice.indexOf(qc) === 0 && /^[a-z]$/.test(x.codice.slice(qc.length))) p = 800; // "P1.1" trova P1.1 a, b, c (non P1.10)
  else if (codice) return;                                           // un codice cerca solo codici
  else {
   if (!parole.every(function (w) { return x.testo.indexOf(w) >= 0; })) return;
   p = 100;
   if (x.titolo.indexOf(q) >= 0) p += 200;                           // la frase intera nel titolo
   parole.forEach(function (w) { if (x.titolo.indexOf(w) >= 0) p += 20; });
   if (x.voce.typ === 'u') p += 10;                                  // a parità, prima l'argomento
  }
  out.push({ key: x.key, voce: x.voce, blocco: x.blocco, punti: p });
 });
 out.sort(function (a, b) { return b.punti - a.punti || a.blocco.n - b.blocco.n; });
 return typeof max === 'number' ? out.slice(0, max) : out;
};

g.CERCA = C;
if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
