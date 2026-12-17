/* Registro dei contenuti. Ogni file di contenuto chiama SITO.materia(...) o SITO.blocco(...).
 * Gli script si caricano con <script> classici (niente fetch), così il sito funziona anche aperto da file. */
(function (g) {
'use strict';
var SITO = g.SITO || (g.SITO = {});
SITO.materie = SITO.materie || [];   // in ordine di registrazione
SITO.byMateria = SITO.byMateria || {};

SITO.materia = function (m) {
 if (!m.id || !m.nome) throw new Error('materia senza id o nome');
 if (SITO.byMateria[m.id]) throw new Error('materia duplicata: ' + m.id);
 m.blocchi = [];
 SITO.materie.push(m); SITO.byMateria[m.id] = m;
 return m;
};

SITO.blocco = function (b) {
 var m = SITO.byMateria[b.materia];
 if (!m) throw new Error('blocco ' + b.id + ': materia sconosciuta ' + b.materia + ' (caricare prima materia.js)');
 b.quesiti = b.quesiti || {}; b.testi = b.testi || {}; b.voci = b.voci || []; b.dispense = b.dispense || [];
 m.blocchi.push(b);
 m.blocchi.sort(function (x, y) { return x.n - y.n; });
 return b;
};

/* Chiave globale di una voce nel tracker: "<materia>/<id>". Gli id delle unità sono "<blocco>-u-<unita>". */
SITO.key = function (materia, id) { return materia + '/' + id; };
SITO.unitId = function (blocco, unita) { return blocco + '-u-' + unita; };

/* Tutte le voci tracciabili di un blocco: prima le unità (slide), poi le voci (quesiti, problemi, ...). */
SITO.vociBlocco = function (b) {
 var out = [];
 b.dispense.forEach(function (d) {
  d.unita.forEach(function (u) {
   out.push({ id: SITO.unitId(b.id, u.id), label: u.nome, pg: u.rif, typ: 'u', u: u.id, disp: d.id, materia: b.materia, blocco: b.id });
  });
 });
 b.voci.forEach(function (v) {
  var o = {}; for (var k in v) o[k] = v[k];
  o.materia = b.materia; o.blocco = b.id; out.push(o);
 });
 return out;
};

/* Controlli di coerenza dei dati (usati dai test e mostrati nella console del browser). */
SITO.controlla = function () {
 var err = [];
 SITO.materie.forEach(function (m) {
  var seen = {};
  m.blocchi.forEach(function (b) {
   var unita = {};
   b.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = 1; }); });
   SITO.vociBlocco(b).forEach(function (v) {
    if (seen[v.id]) err.push(m.id + ': id duplicato ' + v.id); seen[v.id] = 1;
    if (v.typ !== 'u' && v.u && !unita[v.u]) err.push(m.id + '/' + v.id + ': unità inesistente ' + v.u);
   });
   Object.keys(b.quesiti).forEach(function (id) {
    var q = b.quesiti[id];
    if (!seen[id]) err.push(m.id + '/' + id + ': quesito senza voce');
    if (!Array.isArray(q.o) || q.o.length < 2) err.push(m.id + '/' + id + ': opzioni mancanti');
    if (q.a !== null && !(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length)) err.push(m.id + '/' + id + ': risposta fuori range');
    if (q.a === null && !q.f) err.push(m.id + '/' + id + ': correzione disattivata senza motivo');
   });
   Object.keys(b.testi).forEach(function (id) { if (!seen[id]) err.push(m.id + '/' + id + ': testo senza voce'); });
  });
 });
 return err;
};
})(typeof window !== 'undefined' ? window : globalThis);
