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

/* ---------- file e copie: controllare, contare, unire ---------- */
var DATA = /^\d{4}-\d\d-\d\d$/, testo = function (x) { return x === undefined || x === null ? '' : String(x); };
/* Toglie da uno stato letto dal browser o da un file quello che non ha senso, così una voce rovinata non blocca le pagine. Cambia d e lo restituisce. */
R.pulisci = function (d, t) {
 t = t || R.today();
 if (!d || typeof d !== 'object' || !d.items || typeof d.items !== 'object' || Array.isArray(d.items)) throw new Error('file non valido');
 Object.keys(d.items).forEach(function (k) {
  var it = d.items[k]; if (!it || typeof it !== 'object') { delete d.items[k]; return; }
  it.log = (Array.isArray(it.log) ? it.log : []).filter(function (l) { return Array.isArray(l) && DATA.test(l[0]) && typeof l[1] === 'string'; });
  if (it.s !== 'ok' && it.s !== 'rv') it.s = null;
  it.stage = it.s === 'rv' && it.stage > 0 && it.stage < R.INTERVALS.length ? Math.floor(it.stage) : 0;
  it.due = it.s !== 'rv' ? null : DATA.test(it.due) ? it.due : t;
 });
 d.errors = (Array.isArray(d.errors) ? d.errors : []).filter(function (e) { return e && typeof e === 'object'; });
 d.errors.forEach(function (e) { if (!DATA.test(e.d)) e.d = t; ['ref', 'tag', 'note'].forEach(function (c) { e[c] = testo(e[c]); }); });
 return d;
};
var ultimaRiga = function (it) { return it.log.reduce(function (u, l) { return l[0] > u ? l[0] : u; }, ''); };
R.segnate = function (S) { return Object.keys(S.items).filter(function (k) { return S.items[k].s; }).length; };
/* quante cose sono state fatte in tutto: serve a sapere se dall'ultima copia è cambiato qualcosa */
R.movimenti = function (S) { return Object.keys(S.items).reduce(function (n, k) { return n + S.items[k].log.length; }, S.errors.length); };
/* giorno della prima e dell'ultima attività (null se non c'è niente) */
R.ultimo = function (S) { return Object.keys(S.items).map(function (k) { return ultimaRiga(S.items[k]); }).concat(S.errors.map(function (e) { return e.d; })).reduce(function (u, d) { return d > u ? d : u; }, '') || null; };
R.primo = function (S) { return Object.keys(S.items).map(function (k) { return S.items[k].log.length ? S.items[k].log[0][0] : ''; }).concat(S.errors.map(function (e) { return e.d; })).filter(Boolean).sort()[0] || null; };
/* Unisce due stati (questo browser e un file, il PC e il telefono): per ogni voce vale quello usato più di recente, i registri si sommano senza
 * contare due volte la stessa riga. Non cambia A e B. Restituisce { S, nuove, aggiornate }: voci che in A mancavano, voci che B ha cambiato. */
R.unisci = function (A, B) {
 var S = JSON.parse(JSON.stringify(A)), nuove = 0, agg = 0, chiave = function (x) { return JSON.stringify(x); };
 var somma = function (a, b) { var c = {}, out = a.slice(); a.forEach(function (x) { c[chiave(x)] = (c[chiave(x)] || 0) + 1; }); b.forEach(function (x) { if (c[chiave(x)]) c[chiave(x)]--; else out.push(x); }); return out; };
 var perData = function (f) { return function (x, y) { return f(x) < f(y) ? -1 : f(x) > f(y) ? 1 : 0; }; };
 Object.keys(B.items).forEach(function (k) {
  var a = S.items[k], b = JSON.parse(JSON.stringify(B.items[k])); if (!a) { S.items[k] = b; if (b.s) nuove++; return; }
  var da = ultimaRiga(a), db = ultimaRiga(b), v = db > da || (db === da && b.log.length > a.log.length) ? b : a, u = { s: v.s, stage: v.stage, due: v.due, log: somma(v.log, (v === a ? b : a).log).sort(perData(function (l) { return l[0]; })) };
  if (u.s !== a.s || u.stage !== a.stage || u.due !== a.due) agg++;
  S.items[k] = u;
 });
 var ord = function (e) { var o = { d: e.d, ref: e.ref, tag: e.tag, note: e.note, materia: e.materia }; if (e.k) o.k = e.k; return o; };
 S.errors = somma(S.errors.map(ord), B.errors.map(ord)).sort(perData(function (e) { return e.d; }));
 return { S: S, nuove: nuove, aggiornate: agg };
};

g.RIPASSO = R;
if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
