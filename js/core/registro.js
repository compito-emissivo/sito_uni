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
 b.quesiti = b.quesiti || {}; b.testi = b.testi || {}; b.voci = b.voci || []; b.dispense = b.dispense || []; b.risposte = b.risposte || {};
 m.blocchi.push(b);
 m.blocchi.sort(function (x, y) { return x.n - y.n; });
 return b;
};

/* Risposte svolte delle domande aperte e spiegazioni dei quiz: file risposte.js del blocco, caricato dopo dati.js.
 * testi = { id voce: testo }, a capo con \n. Per una domanda aperta la risposta resta coperta finché non la si apre. */
SITO.risposte = function (materia, blocco, testi) {
 var b = ((SITO.byMateria[materia] || {}).blocchi || []).filter(function (x) { return x.id === blocco; })[0];
 if (!b) throw new Error('risposte: blocco sconosciuto ' + materia + '/' + blocco + ' (caricare prima dati.js)');
 for (var id in testi) {
  if (b.risposte[id]) throw new Error('risposta doppia: ' + materia + '/' + id);
  b.risposte[id] = testi[id];
 }
};

/* Svolgimenti calcolati dai laboratori: elenco di { voci: [id, ...], passi: [testo con <b>, ...] }.
 * Lo svolgimento vale per l'intero problema: va a tutte le lettere (P4.3a, P4.3b, ...) che non hanno già una risposta propria. */
SITO.risposteProblemi = function (materia, blocco, elenco) {
 var b = SITO.byMateria[materia].blocchi.filter(function (x) { return x.id === blocco; })[0], radice = function (id) { return id.replace(/(\d)[a-z]$/, '$1'); };
 elenco.forEach(function (p) {
  var t = p.passi.map(function (x) { return x.replace(/<\/?b>/g, ''); }).join('\n'), rad = p.voci.map(radice);
  b.voci.forEach(function (v) { if (b.testi[v.id] && !b.risposte[v.id] && rad.indexOf(radice(v.id)) >= 0) b.risposte[v.id] = t; });
 });
};

/* Voci in più per un blocco già caricato (da un file della materia, non dal dati.js del blocco):
 * x = { voci: [...], quesiti: {...}, testi: {...}, risposte: {...} }, stesso formato del blocco. */
SITO.aggiungi = function (materia, blocco, x) {
 var b = ((SITO.byMateria[materia] || {}).blocchi || []).filter(function (y) { return y.id === blocco; })[0];
 if (!b) throw new Error('aggiungi: blocco sconosciuto ' + materia + '/' + blocco + ' (caricare prima dati.js)');
 (x.voci || []).forEach(function (v) { b.voci.push(v); });
 ['quesiti', 'testi', 'risposte'].forEach(function (k) {
  for (var id in x[k] || {}) { if (b[k][id]) throw new Error('aggiungi: ' + k + ' doppio ' + materia + '/' + id); b[k][id] = x[k][id]; }
 });
};

/* Registro delle lezioni di una materia (facoltativo): che cosa è stato fatto in aula e quando.
 * L = { fonte, url, nota, lezioni: [{ d: 'AAAA-MM-GG', t: argomenti, p: pagina, u: [unità] }], voci: { id: [data, pagina] },
 *       avvisi: { id: testo }, nonFatti: { unita: [...], voci: [...] } }.
 * Da caricare dopo tutti i blocchi della materia. */
SITO.lezioni = function (materia, L) {
 var m = SITO.byMateria[materia];
 if (!m) throw new Error('lezioni: materia sconosciuta ' + materia);
 L.voci = L.voci || {}; L.avvisi = L.avvisi || {}; L.nonFatti = L.nonFatti || {};
 L.unita = {};
 L.lezioni.forEach(function (x) { x.u.forEach(function (u) { var a = L.unita[u] || (L.unita[u] = []); if (a.indexOf(x.d) < 0) a.push(x.d); }); });
 m.lezioni = L;
};
/* Stato di una voce o di un'unità (v da SITO.vociBlocco) rispetto alle lezioni:
 * null = la materia non ha un registro; fatto: 'si' (esercizio svolto in aula, argomento trattato), 'tema' (domanda su un
 * argomento trattato), 'no' (dichiarato non fatto) oppure '' (esercizio della scheda o compito non svolto in aula). */
SITO.aLezione = function (v) {
 var L = (SITO.byMateria[v.materia] || {}).lezioni; if (!L) return null;
 var nu = L.nonFatti.unita || [], nv = L.nonFatti.voci || [], unita = v.typ === 'u';
 if (nu.indexOf(v.u) >= 0 || (!unita && nv.indexOf(v.id) >= 0)) return { fatto: 'no', date: [] };
 if (unita) return { fatto: L.unita[v.u] ? 'si' : '', date: L.unita[v.u] || [] };
 if (L.voci[v.id]) return { fatto: 'si', date: [L.voci[v.id][0]], p: L.voci[v.id][1], avviso: L.avvisi[v.id] };
 return { fatto: L.unita[v.u] && (v.typ === 'ra' || v.typ === 'q' || v.typ === 'd') ? 'tema' : '', date: [] };
};

/* Teoria di un blocco: file teoria.js, caricato dopo dati.js. T = { '<dispensa>': { filo: testo }, '<unità>': { domanda, pezzi } }
 * (pezzi: vedi js/core/teoria.js). Si può chiamare più volte: ogni dispensa aggiunge le sue unità. Non crea voci da valutare. */
SITO.teoria = function (materia, blocco, T) {
 var b = ((SITO.byMateria[materia] || {}).blocchi || []).filter(function (x) { return x.id === blocco; })[0];
 if (!b) throw new Error('teoria: blocco sconosciuto ' + materia + '/' + blocco + ' (caricare prima dati.js)');
 b.teoria = b.teoria || {};
 for (var id in T) { if (b.teoria[id] && !b.teoria[id].poi) throw new Error('teoria doppia: ' + materia + '/' + id); b.teoria[id] = T[id]; }
};

/* Contenuti che arrivano dopo (js/core/poi.js): js/indice.js, generato da strumenti/indice.js, dice subito quali laboratori, pagine di teoria
 * e risposte svolte esistono. Le voci con poi: true vengono sostituite da quelle vere quando si carica il file; quelle già arrivate restano. */
SITO.abbozza = function (X, dove) {
 SITO.abbozzi = X;
 Object.keys(X.teoria).forEach(function (k) {
  var p = k.split('/'), T = {}, b = SITO.byMateria[p[0]].blocchi.filter(function (x) { return x.id === p[1]; })[0], c0 = b && b.teoria || {};
  for (var u in X.teoria[k]) if (!c0[u]) { T[u] = { poi: true }; for (var c in X.teoria[k][u]) T[u][c] = X.teoria[k][u][c]; }
  SITO.teoria(p[0], p[1], T);
 });
 Object.keys(X.strumenti).forEach(function (n) { if (!dove[n]) dove[n] = { poi: true, tools: X.strumenti[n] }; });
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
   Object.keys(b.teoria || {}).forEach(function (id) {
    if (b.dispense.some(function (d) { return d.id === id; })) return;
    if (!unita[id]) err.push(m.id + '/' + id + ': teoria di un\'unità inesistente');
    else if (!b.teoria[id].poi && (!b.teoria[id].domanda || !(b.teoria[id].pezzi || []).length)) err.push(m.id + '/' + id + ': teoria vuota');
   });
   Object.keys(b.testi).forEach(function (id) { if (!seen[id]) err.push(m.id + '/' + id + ': testo senza voce'); });
   Object.keys(b.risposte).forEach(function (id) { if (!b.testi[id] && !b.quesiti[id]) err.push(m.id + '/' + id + ': risposta senza domanda'); });
  });
  if (m.lezioni) {
   var L = m.lezioni, un = {}; m.blocchi.forEach(function (b) { b.dispense.forEach(function (d) { d.unita.forEach(function (u) { un[u.id] = 1; }); }); });
   Object.keys(L.unita).concat(L.nonFatti.unita || []).forEach(function (u) { if (!un[u]) err.push(m.id + ': lezioni, unità inesistente ' + u); });
   Object.keys(L.voci).concat(Object.keys(L.avvisi), L.nonFatti.voci || []).forEach(function (id) { if (!seen[id]) err.push(m.id + ': lezioni, voce inesistente ' + id); });
   (L.nonFatti.voci || []).forEach(function (id) { if (L.voci[id]) err.push(m.id + ': lezioni, ' + id + ' è sia fatta sia non fatta'); });
  }
 });
 return err;
};
})(typeof window !== 'undefined' ? window : globalThis);

/* Anni di corso: ogni materia dice il suo (campo `anno` in materia.js) e il sito mostra quelle dell'anno scelto.
 * La scelta sta in localStorage ('sito_uni_anno'), separata dai progressi: cambiarla non tocca nessuna voce salvata e non cambia gli indirizzi
 * (una pagina di un altro anno si apre sempre dal suo collegamento, dalla ricerca e dagli errori). Si parte dal primo anno.
 * Un anno senza materie non compare: con un anno solo non compare nemmeno la scelta. Funzioni pure in testa, testate in tests/anni_test.js. */
(function (g) {
'use strict';
var A = {}, KEY = 'sito_uni_anno', S = null;
A.NOMI = { 1: '1° anno', 2: '2° anno', 3: '3° anno' };
A.di = function (m) { return m.anno || 1; };
/* scelta letta da fuori: 1, 2, 3 oppure 'tutte'; tutto il resto è il primo anno */
A.pulisci = function (x) { return x === 'tutte' ? x : A.NOMI[+x] ? +x : 1; };
/* anni che hanno almeno una materia con dei blocchi */
A.presenti = function (M) { return [1, 2, 3].filter(function (a) { return M.some(function (m) { return A.di(m) === a && m.blocchi.length; }); }); };
/* scelta valida per queste materie: se quell'anno non ha ancora niente, il primo che ce l'ha */
A.valida = function (M, x) { var P = A.presenti(M); x = A.pulisci(x); return x === 'tutte' ? x : P.indexOf(x) >= 0 ? x : P[0] || 1; };
A.filtra = function (M, x) { x = A.valida(M, x); return x === 'tutte' ? M.slice() : M.filter(function (m) { return A.di(m) === x; }); };
/* pagina Oggi, piani e conto alla rovescia: l'anno scelto più le materie con una prova ancora da fare, qualunque sia il loro anno.
 * Così chi guarda il secondo anno mentre prepara gli esami del primo non li perde di vista. */
A.attive = function (M, x, oggi) { var V = A.filtra(M, x); return M.filter(function (m) { return V.indexOf(m) >= 0 || (m.esame && m.esame >= oggi); }); };

function leggi() { try { return A.pulisci(g.localStorage.getItem(KEY)); } catch (e) { return 1; } }
A.scelta = function () { if (S === null) S = leggi(); return A.valida(g.SITO.materie, S); };
A.scegli = function (x) { S = A.pulisci(x); try { g.localStorage.setItem(KEY, S); } catch (e) {} };
A.materie = function () { return A.filtra(g.SITO.materie, A.scelta()); };
/* pulsanti per scegliere ('' se c'è un anno solo) */
A.pulsanti = function () {
 var P = A.presenti(g.SITO.materie), x = A.scelta(); if (P.length < 2) return '';
 return '<div class="si-filtri si-anni" role="group" aria-label="Anno di corso">' + P.concat(['tutte']).map(function (a) { return '<button type="button" class="pill' + (a === x ? ' on' : '') + '" aria-pressed="' + (a === x) + '" onclick="App.anno(\'' + a + '\')">' + (A.NOMI[a] || 'Tutte') + '</button>'; }).join('') + '</div>';
};
/* nome corto della scelta, per la testata ('' se c'è un anno solo) */
A.nome = function () { return A.presenti(g.SITO.materie).length < 2 ? '' : A.NOMI[A.scelta()] || 'Tutti gli anni'; };
if (g.addEventListener) g.addEventListener('storage', function (e) { if (e.key === KEY) S = null; });
g.ANNI = A;
})(typeof window !== 'undefined' ? window : globalThis);
