/* Logica del ripasso a intervalli. Funzioni pure sullo stato S (nessun DOM): testate in tests/ripasso_test.js.
 * Stato: S = { ver:2, items:{ "<materia>/<id>": {s:'ok'|'rv'|null, stage, due:'AAAA-MM-GG'|null, log:[[data, evento]]} }, errors:[{d,ref,tag,note,materia}] }
 * Regole (identiche alla versione chimica_studio v1):
 *  - "da rivedere": stage 0, ritorno dopo INTERVALS[0] giorni.
 *  - "sicura" su una voce in ripasso: si passa al ritorno successivo; all'ultimo ritorno la voce si chiude come sicura.
 *  - quiz: sbagliato -> da rivedere; giusto -> sicura se nuova, o avanza se il ritorno è scaduto;
 *    giusto PRIMA della scadenza non avanza (evita chiusure fortunate). */
(function (g) {
'use strict';
var R = {};
R.INTERVALS = [1, 3, 7];
R.TZ = 'Europe/Rome';
R.today = function () { return new Date().toLocaleDateString('sv-SE', { timeZone: R.TZ }); };
R.dn = function (s) { return Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5; };
R.addDays = function (s, n) { return new Date((R.dn(s) + n) * 864e5).toISOString().slice(0, 10); };

R.nuovo = function () { return { ver: 2, items: {}, errors: [] }; };
R.get = function (S, k) { return S.items[k] || (S.items[k] = { s: null, stage: 0, due: null, log: [] }); };

R.mark = function (S, k, v, t) {
 t = t || R.today();
 if (v === 'reset') { delete S.items[k]; return; }
 var it = R.get(S, k);
 if (v === 'rv') { it.s = 'rv'; it.stage = 0; it.due = R.addDays(t, R.INTERVALS[0]); it.log.push([t, 'rv']); }
 else if (v === 'ok') {
  if (it.s === 'rv' && it.stage < R.INTERVALS.length - 1) { it.stage++; it.due = R.addDays(t, R.INTERVALS[it.stage]); it.log.push([t, 'ok-ritorno ' + it.stage]); }
  else { it.s = 'ok'; it.due = null; it.stage = 0; it.log.push([t, 'ok']); }
 }
};

/* Esito di un quiz (ok = risposta giusta). Restituisce l'azione applicata: 'rv', 'ok' o null. */
R.esito = function (S, k, ok, t) {
 t = t || R.today();
 var it = S.items[k];
 if (!ok) { R.mark(S, k, 'rv', t); return 'rv'; }
 if (!it || !it.s) { R.mark(S, k, 'ok', t); return 'ok'; }
 if (it.s === 'rv' && it.due <= t) { R.mark(S, k, 'ok', t); return 'ok'; }
 return null;
};

/* Errore in uno strumento interattivo: segna l'unità da rivedere, ma non azzera un ripasso già programmato nel futuro. */
R.erroreStrumento = function (S, k, t) {
 t = t || R.today();
 var x = S.items[k];
 if (x && x.s === 'rv' && x.due > t) return false;
 R.mark(S, k, 'rv', t); return true;
};

R.riepilogo = function (S, keys) {
 var ok = 0, rv = 0;
 keys.forEach(function (k) { var it = S.items[k]; if (it && it.s === 'ok') ok++; else if (it && it.s === 'rv') rv++; });
 return { ok: ok, rv: rv, n: keys.length, nv: keys.length - ok - rv };
};

/* Importa un file salvato: formato nuovo (ver 2) o vecchio chimica_studio_v1 (id senza materia). */
R.importa = function (d) {
 if (!d || typeof d.items !== 'object') throw new Error('file non valido');
 if (d.ver === 2) return d;
 var S = R.nuovo();
 Object.keys(d.items).forEach(function (id) { S.items['chimica/' + id] = d.items[id]; });
 (d.errors || []).forEach(function (e) { var o = {}; for (var x in e) o[x] = e[x]; o.materia = 'chimica'; S.errors.push(o); });
 return S;
};

g.RIPASSO = R;
if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
