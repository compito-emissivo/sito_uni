/* Punti deboli e piano fino all'esame. Funzioni pure su SITO (registro.js) e sullo stato S (ripasso.js): nessun DOM.
 * Testate in tests/punti_test.js.
 *
 * Punti deboli: ogni voce è collegata a un'unità (argomento) di una dispensa. Dal registro di ogni voce (S.items[k].log)
 * si contano gli sbagli (eventi 'rv': quiz sbagliato, "da rivedere" o errore in uno strumento) e i successi (eventi 'ok...').
 * Un argomento è tanto più debole quante più voci ha ancora da rivedere e quanto più alta è la quota di sbagli.
 *
 * Piano: le voci non ancora "sicure" di ogni blocco vanno distribuite sui giorni che restano fino all'ultimo giorno utile
 * per iniziare un ciclo di ripasso completo (esame − somma degli intervalli: un "da rivedere" segnato quel giorno chiude
 * l'ultimo ritorno il giorno dell'esame). I giorni dopo sono per il ripasso finale. */
(function (g) {
'use strict';
var P = {};
var R = g.RIPASSO || (typeof require !== 'undefined' ? require('./ripasso.js') : null);

/* Conta sbagli e successi nel registro di una voce. */
P.conta = function (it) {
 var c = { sbagli: 0, ok: 0, stato: it ? it.s || null : null, due: it ? it.due || null : null };
 if (!it || !it.log) return c;
 it.log.forEach(function (l) { if (l[1] === 'rv') c.sbagli++; else if (String(l[1]).indexOf('ok') === 0) c.ok++; });
 return c;
};

/* Statistiche aggregate di una lista di chiavi. */
P.somma = function (S, keys) {
 var o = { n: keys.length, sbagli: 0, ok: 0, aperte: 0, sicure: 0, provate: 0 };
 keys.forEach(function (k) {
  var c = P.conta(S.items[k]);
  o.sbagli += c.sbagli; o.ok += c.ok;
  if (c.stato === 'rv') o.aperte++; else if (c.stato === 'ok') o.sicure++;
  if (c.sbagli + c.ok > 0) o.provate++;
 });
 o.tentativi = o.sbagli + o.ok;
 o.quota = o.tentativi ? o.sbagli / o.tentativi : null;   // quota di sbagli, null se mai provato
 return o;
};

/* Punteggio di debolezza (più alto = più debole): voci ancora da rivedere, poi quota di sbagli, poi numero di sbagli. */
P.punteggio = function (o) { return o.tentativi ? o.aperte * 1000 + Math.round((o.quota || 0) * 100) * 10 + Math.min(o.sbagli, 9) : 0; };
P.ordina = function (a, b) { return P.punteggio(b.stat) - P.punteggio(a.stat) || b.stat.sbagli - a.stat.sbagli; };

/* Argomenti di una materia: una voce per dispensa, con le sue unità. Ogni unità ha le chiavi delle voci collegate
 * (l'unità stessa compresa). Ordinati dal più debole; quelli mai provati restano in fondo con punteggio 0. */
P.argomenti = function (SITO, S, materia) {
 var m = SITO.byMateria[materia], out = [];
 m.blocchi.forEach(function (b) {
  b.dispense.forEach(function (d) {
   var unita = d.unita.map(function (u) {
    var keys = [SITO.key(m.id, SITO.unitId(b.id, u.id))];
    b.voci.forEach(function (v) { if (v.u === u.id) keys.push(SITO.key(m.id, v.id)); });
    return { id: u.id, nome: u.nome, rif: u.rif, keys: keys, stat: P.somma(S, keys) };
   });
   var keys = [].concat.apply([], unita.map(function (u) { return u.keys; }));
   unita.sort(P.ordina);
   out.push({ materia: m.id, blocco: b.id, n: b.n, dispensa: d.id, nome: d.nome, unita: unita, keys: keys, stat: P.somma(S, keys) });
  });
 });
 return out.sort(P.ordina);
};

/* Esercizi proposti per un insieme di chiavi (di solito un argomento debole): prima i "da rivedere" scaduti,
 * poi quelli in arrivo, poi le voci mai provate (prima quiz/problemi/esami, poi recupero attivo e domande aperte),
 * infine le voci con più sbagli. Le voci già sicure non vengono proposte. `voce(k)` restituisce la voce o null. */
P.TIPI_ESERCIZIO = { q: 1, p: 1, l: 1, ex: 1 };
P.proposti = function (S, keys, voce, oggi, max) {
 oggi = oggi || R.today(); max = max || 6;
 var L = keys.map(function (k) { return { k: k, v: voce(k), c: P.conta(S.items[k]) }; }).filter(function (x) { return x.v && x.v.typ !== 'u' && x.c.stato !== 'ok'; });
 var classe = function (x) {
  if (x.c.stato === 'rv') return x.c.due && x.c.due <= oggi ? 0 : 1;
  if (x.c.sbagli + x.c.ok === 0) return P.TIPI_ESERCIZIO[x.v.typ] ? 2 : 3;
  return 4;
 };
 L.forEach(function (x, i) { x.cl = classe(x); x.i = i; });
 L.sort(function (a, b) { return a.cl - b.cl || (a.cl < 2 ? (a.c.due || '').localeCompare(b.c.due || '') : 0) || b.c.sbagli - a.c.sbagli || a.i - b.i; });
 return L.slice(0, max).map(function (x) { return x.k; });
};

/* Ultimo giorno utile per segnare un "da rivedere" e finire tutti i ritorni entro l'esame. */
P.ultimoInizio = function (esame) { return R.addDays(esame, -R.INTERVALS.reduce(function (a, b) { return a + b; }, 0)); };

/* Piano dei blocchi fino all'esame.
 * blocchi: [{id, n, titolo, keys}] nell'ordine di studio. Restituisce
 * {giorni, ultimoInizio, giorniStudio, mancano, alGiorno, fase, blocchi:[{id, n, titolo, n, sicure, aperte, nuove, mancano, da, a, giorni}], oggi:id|null}
 * Ogni blocco con voci da fare riceve un intervallo di giorni consecutivi proporzionale alle voci che gli mancano
 * (almeno 1 giorno se ne resta qualcuna); se i giorni sono meno dei blocchi, più blocchi condividono lo stesso giorno. */
P.piano = function (S, blocchi, esame, oggi) {
 oggi = oggi || R.today();
 var giorni = R.dn(esame) - R.dn(oggi), ui = P.ultimoInizio(esame);
 var gs = Math.max(0, R.dn(ui) - R.dn(oggi) + 1);   // giorni di studio da oggi (compreso) all'ultimo inizio (compreso)
 var B = blocchi.map(function (b) {
  var s = P.somma(S, b.keys);
  return { id: b.id, n: b.n, titolo: b.titolo, voci: s.n, sicure: s.sicure, aperte: s.aperte, nuove: s.n - s.sicure - s.aperte, mancano: s.n - s.sicure, da: null, a: null, giorni: 0 };
 });
 var mancano = B.reduce(function (a, b) { return a + b.mancano; }, 0);
 var fase = giorni < 0 ? 'passato' : giorni === 0 ? 'esame' : gs === 0 ? 'finale' : 'studio';
 if (fase === 'studio' && mancano > 0) {
  var da = B.filter(function (b) { return b.mancano > 0; }), k = da.length, cum = 0, prev = 0;
  if (gs >= k) {
   // un giorno a testa, poi i giorni in più divisi in proporzione alle voci che mancano (arrotondamento cumulato)
   var extra = gs - k;
   da.forEach(function (b, i) {
    cum += b.mancano;
    var fine = i + 1 + Math.round(extra * cum / mancano);
    b.da = R.addDays(oggi, prev); b.a = R.addDays(oggi, fine - 1); b.giorni = fine - prev; prev = fine;
   });
  } else {
   // meno giorni che blocchi: più blocchi nello stesso giorno, in ordine
   da.forEach(function (b, i) { var g0 = Math.floor(i * gs / k); b.da = b.a = R.addDays(oggi, g0); b.giorni = 1; });
  }
 }
 var cur = B.filter(function (b) { return b.da && b.da <= oggi && oggi <= b.a; })[0];
 return { giorni: giorni, ultimoInizio: ui, giorniStudio: gs, mancano: mancano, alGiorno: gs ? Math.ceil(mancano / gs) : null, fase: fase, blocchi: B, oggi: cur ? cur.id : null };
};

/* Sessioni di studio in calendario (dati/calendario.js) collegate a un blocco, da oggi in poi. */
P.sessioni = function (C, SITO, materia, bloccoId, oggi) {
 if (!C || !C.eventi) return 0;
 var m = SITO.byMateria[materia], b = m && m.blocchi.filter(function (x) { return x.id === bloccoId; })[0];
 if (!b) return 0;
 var disp = b.dispense.map(function (d) { return d.id; }), pref = bloccoId + '-';
 return C.eventi.filter(function (e) {
  return e.materia === materia && e.d >= oggi && ((e.blocchi || []).indexOf(bloccoId) >= 0 || (e.dispense || []).some(function (d) { return disp.indexOf(d) >= 0; }) || (e.voci || []).some(function (v) { return v.indexOf(pref) === 0; }));
 }).length;
};

/* Impegno principale del giorno, quello scritto in grande in Oggi. Dal calendario arrivano solo fascia e tipo, non la durata:
 * vince la materia con la prova più vicina (distanza(materia) in giorni), poi il tipo in questo ordine, poi il primo della giornata. */
P.PESO = ['Simulazione', 'Teoria', 'Esercizi', 'Correzione', 'Rifacimento', 'Ripasso', 'Controllo di prontezza', '', 'Recupero attivo', 'Revisione'];
P.principale = function (C, oggi, distanza) {
 var peso = function (e) { var i = P.PESO.indexOf(e.tipo); return i < 0 ? P.PESO.indexOf('') : i; };
 var L = ((C && C.eventi) || []).filter(function (e) { return e.d === oggi; }).map(function (e, i) { var d = distanza(e.materia); return { e: e, i: i, d: d === null || d === undefined || d < 0 ? 9999 : d, p: peso(e) }; });
 L.sort(function (a, b) { return a.d - b.d || a.p - b.p || a.i - b.i; });
 return L.length ? L[0].e : null;
};

g.PUNTI = P;
if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
