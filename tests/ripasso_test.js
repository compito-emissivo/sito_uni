/* Test della logica di ripasso e dei dati. Esegui: node tests/run.js */
var R = require('../js/core/ripasso.js');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var d0 = '2026-12-20', S;
t('addDays attraversa fine anno', R.addDays('2026-12-30', 3) === '2027-01-02');
t('addDays febbraio', R.addDays('2027-02-27', 2) === '2027-03-01');
S = R.nuovo(); R.mark(S, 'k', 'rv', d0);
t('rv: stage 0, ritorno dopo 1 giorno', S.items.k.s === 'rv' && S.items.k.stage === 0 && S.items.k.due === '2026-12-21');
R.mark(S, 'k', 'ok', '2026-12-21');
t('ok su rv: ritorno 2 dopo 3 giorni', S.items.k.s === 'rv' && S.items.k.stage === 1 && S.items.k.due === '2026-12-24');
R.mark(S, 'k', 'ok', '2026-12-24');
t('ok su rv: ritorno 3 dopo 7 giorni', S.items.k.stage === 2 && S.items.k.due === '2026-12-31');
R.mark(S, 'k', 'ok', '2026-12-31');
t('ok all\'ultimo ritorno: chiusa come sicura', S.items.k.s === 'ok' && S.items.k.due === null);
R.mark(S, 'k', 'reset', d0); t('reset cancella la voce', !S.items.k);
S = R.nuovo();
t('quiz giusto su voce nuova -> ok', R.esito(S, 'q', true, d0) === 'ok' && S.items.q.s === 'ok');
t('quiz sbagliato -> rv', R.esito(S, 'q', false, d0) === 'rv' && S.items.q.s === 'rv');
t('quiz giusto prima della scadenza: non avanza', R.esito(S, 'q', true, d0) === null && S.items.q.stage === 0);
t('quiz giusto a scadenza: avanza', R.esito(S, 'q', true, '2026-12-21') === 'ok' && S.items.q.stage === 1);
S = R.nuovo(); R.mark(S, 'u', 'rv', d0); R.mark(S, 'u', 'ok', '2026-12-21');
t('errore strumento non azzera un ripasso futuro', R.erroreStrumento(S, 'u', '2026-12-22') === false && S.items.u.stage === 1);
t('errore strumento a scadenza: torna da rivedere', R.erroreStrumento(S, 'u', '2026-12-24') === true && S.items.u.stage === 0);
var r = R.riepilogo({ items: { a: { s: 'ok' }, b: { s: 'rv' } } }, ['a', 'b', 'c']);
t('riepilogo', r.ok === 1 && r.rv === 1 && r.nv === 1 && r.n === 3);
var old = { items: { 'b1-Q1.1': { s: 'rv', stage: 0, due: d0, log: [] } }, errors: [{ d: d0, ref: 'P1.2', tag: 'segni', note: '' }], ver: 1 };
var imp = R.importa(old);
t('import vecchio formato: prefisso chimica/', imp.ver === 2 && imp.items['chimica/b1-Q1.1'].s === 'rv' && imp.errors[0].materia === 'chimica');
t('import formato nuovo invariato', R.importa(imp) === imp);
var thrown = false; try { R.importa({}); } catch (e) { thrown = true; } t('import file non valido rifiutato', thrown);

// contenuti: caricati come nel browser e controllati
globalThis.SITO = undefined; require('../js/core/registro.js');
require('../materie/chimica/materia.js'); require('../materie/chimica/b1/dati.js');
var err = SITO.controlla();
t('dati coerenti (id unici, unità esistenti, risposte valide)', err.length === 0, err.join(' | '));
var b1 = SITO.byMateria.chimica.blocchi[0], voci = SITO.vociBlocco(b1);
t('blocco 1: 90 voci tracciabili (19 unità + 71 voci)', voci.length === 90, voci.length);
t('blocco 1: 37 quesiti, 34 testi', Object.keys(b1.quesiti).length === 37 && Object.keys(b1.testi).length === 34);
var att = { 'b1-Q1.5': 4, 'b1-Q1.7': null, 'b1-Q1.8': 0, 'b1-Q1.11': 3, 'b1-Q1.13': 3 };
Object.keys(att).forEach(function (id) {
 var q = b1.quesiti[id]; if (!q) { t('quesito ' + id + ' presente', false); return; }
 if (att[id] === null) t(id + ' = "nessuna delle precedenti" (ultima opzione)', q.a === q.o.length - 1 && /nessuna/i.test(q.o[q.a]), q.o[q.a]);
 else t(id + ' risposta come da handoff', q.a === att[id], q.a);
});
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exitCode = 1;
