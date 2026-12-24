/* Test di quello che protegge i progressi: controllo dei file, unione di due stati, copie automatiche, promemoria del file. Esegui: node tests/copie_test.js
 * La prova nel browser (Annulla, Ctrl + Z, pagina Dati) è in strumenti/interfaccia.js. */
var R = require('../js/core/ripasso.js'), C = require('../js/core/copie.js');
var ok = 0, ko = 0, J = JSON.stringify;
function t(n, c, info) { c ? ok++ : ko++; if (!c || !/^\d/.test(n)) console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined && !c ? '  [' + info + ']' : '')); }
var seme = 7, caso = function (n) { seme = (seme * 48271) % 2147483647; return seme % n; }, copia = function (x) { return JSON.parse(J(x)); };
function cassetto(max) { var d = {}; return { d: d, leggi: function (k) { return k in d ? d[k] : null; }, togli: function (k) { delete d[k]; }, scrivi: function (k, x) { var n = x.length; Object.keys(d).forEach(function (y) { if (y !== k) n += d[y].length; }); if (max && n > max) throw new Error('QuotaExceededError'); d[k] = x; } }; }
/* un giorno di studio a caso su alcune voci */
function studia(S, g, n, voci) { for (var i = 0; i < n; i++) { var k = 'm/' + (voci || 'v') + caso(12), x = caso(5); if (x === 0) R.mark(S, k, 'rv', g); else if (x === 1) R.mark(S, k, 'ok', g); else R.esito(S, k, x > 2, g); } if (caso(3) === 0) S.errors.push({ d: g, ref: 'P' + caso(9), tag: 'segni', note: '', materia: 'chimica' }); }

/* ---- pulisci ---- */
var S = R.nuovo(); for (var g = 0; g < 6; g++) studia(S, R.addDays('2026-12-01', g), 15);
t('uno stato vero resta identico', J(R.pulisci(copia(S))) === J(S));
var brutto = { ver: 2, items: { 'a/1': null, 'a/2': 5, 'a/3': { s: 'boh' }, 'a/4': { s: 'rv' }, 'a/5': { s: 'rv', stage: 9, due: 'domani', log: [['2026-12-01', 'rv'], 'x', [1, 2], ['2026-12-02']] }, 'a/6': { s: 'ok', stage: 2, due: '2026-12-09', log: [['2026-12-01', 'ok']] } }, errors: [null, 3, { d: 'ieri', ref: 4 }] };
R.pulisci(brutto, '2026-12-24');
t('voci rovinate: tolte o rimesse in forma', !('a/1' in brutto.items) && !('a/2' in brutto.items) && J(brutto.items['a/3']) === J({ s: null, log: [], stage: 0, due: null }) && brutto.items['a/4'].due === '2026-12-24' && brutto.items['a/5'].stage === 0 && J(brutto.items['a/5'].log) === J([['2026-12-01', 'rv']]) && brutto.items['a/6'].stage === 0 && brutto.items['a/6'].due === null);
t('errori rovinati: tolti o rimessi in forma', J(brutto.errors) === J([{ d: '2026-12-24', ref: '4', tag: '', note: '' }]));
t('dopo la pulizia ogni funzione del ripasso va', (function () { try { Object.keys(brutto.items).forEach(function (k) { R.esito(brutto, k, true, '2026-12-25'); R.mark(brutto, k, 'rv', '2026-12-26'); R.erroreStrumento(brutto, k, '2026-12-30'); }); R.ultimo(brutto); return R.riepilogo(brutto, Object.keys(brutto.items)).n === 4; } catch (e) { return false; } })());
t('quello che non è un salvataggio viene rifiutato', [null, 3, 'x', [], {}, { items: null }, { items: [] }, { ver: 2, items: 'x' }].every(function (d) { try { R.pulisci(d); return false; } catch (e) { return true; } }));
t('primo, ultimo, segnate, movimenti', R.ultimo(R.nuovo()) === null && R.primo(R.nuovo()) === null && R.primo(S) >= '2026-12-01' && R.ultimo(S) <= '2026-12-06' && R.segnate(S) === Object.keys(S.items).length && R.movimenti(S) === Object.keys(S.items).reduce(function (n, k) { return n + S.items[k].log.length; }, S.errors.length));

/* ---- unisci: rifatto da capo tenendo il conto di chi ha toccato per ultimo ogni voce ---- */
var uguali = 0, giusti = 0, righe = 0, prove = 400, intatti = 0, simmetrici = 0;
for (var p = 0; p < prove; p++) {
 var base = R.nuovo(); studia(base, '2026-12-01', caso(12)); var pc = copia(base), tel = copia(base), chi = {};
 for (g = 1; g < 8; g++) {                                                              // ogni giorno si studia su un dispositivo solo
  var su = caso(2) ? pc : tel, prima = copia(su); studia(su, R.addDays('2026-12-01', g), 1 + caso(6));
  Object.keys(su.items).forEach(function (k) { if (J(su.items[k].log) !== J(prima.items[k] ? prima.items[k].log : null)) chi[k] = su; });
 }
 var a = J(pc), b = J(tel), u = R.unisci(pc, tel), v = R.unisci(tel, pc); if (a === J(pc) && b === J(tel)) intatti++;
 var stato = function (it) { return J([it.s, it.stage, it.due]); };
 if (Object.keys(u.S.items).every(function (k) { var d = chi[k] || base; return stato(u.S.items[k]) === stato(d.items[k]); })) giusti++;
 if (Object.keys(u.S.items).every(function (k) { return stato(u.S.items[k]) === stato(v.S.items[k]); }) && Object.keys(u.S.items).length === Object.keys(v.S.items).length) simmetrici++;
 var conta = function (L) { var c = {}; L.forEach(function (x) { c[J(x)] = (c[J(x)] || 0) + 1; }); return c; };
 if (Object.keys(u.S.items).every(function (k) {
  var ca = conta(pc.items[k] ? pc.items[k].log : []), cb = conta(tel.items[k] ? tel.items[k].log : []), cu = conta(u.S.items[k].log), L = u.S.items[k].log;
  return Object.keys(ca).concat(Object.keys(cb)).every(function (x) { return cu[x] === Math.max(ca[x] || 0, cb[x] || 0); }) && L.every(function (x, i) { return !i || L[i - 1][0] <= x[0]; });
 })) righe++;
 var w = R.unisci(u.S, tel); if (w.nuove === 0 && w.aggiornate === 0 && J(w.S.items) === J(u.S.items) && w.S.errors.length === u.S.errors.length) uguali++;
}
t('unire due dispositivi: ogni voce resta come l\'ha lasciata chi l\'ha usata per ultimo', giusti === prove, giusti + '/' + prove);
t('nessuna riga del registro persa o contata due volte, tutte in ordine di data', righe === prove, righe + '/' + prove);
t('l\'ordine in cui si uniscono non conta', simmetrici === prove, simmetrici + '/' + prove);
t('unire una seconda volta lo stesso file non cambia niente', uguali === prove, uguali + '/' + prove);
t('i due stati di partenza non vengono toccati', intatti === prove, intatti + '/' + prove);
var A = R.nuovo(), B = R.nuovo(); R.mark(B, 'm/1', 'ok', '2026-12-01'); R.mark(A, 'm/2', 'rv', '2026-12-02'); R.mark(B, 'm/2', 'ok', '2026-12-03'); u = R.unisci(A, B);
t('conta le voci nuove e quelle aggiornate', u.nuove === 1 && u.aggiornate === 1, J(u));
t('unire con il vuoto = tenere tutto', J(R.unisci(R.nuovo(), S).S.items) === J(S.items) && J(R.unisci(S, R.nuovo()).S.items) === J(S.items));

/* ---- copie automatiche ---- */
var cas = cassetto(), X = R.nuovo(), fine = {};
for (g = 0; g < 12; g++) {
 var oggi = R.addDays('2027-01-01', g); C.nuovoGiorno(cas, X, oggi); C.nuovoGiorno(cas, X, oggi);     // il sito si apre due volte
 if (g % 4 !== 3) { studia(X, oggi, 8); fine[oggi] = copia(X); }                                       // ogni quattro giorni uno di riposo
 var L = C.elenco(cas); t('0 giorno ' + g + ': niente copia di oggi', L.every(function (c) { return c.g < oggi; }));
}
L = C.elenco(cas);
t('restano gli ultimi cinque giorni di studio, dal più recente', J(L.map(function (c) { return c.g; })) === J(['2027-01-11', '2027-01-10', '2027-01-09', '2027-01-07', '2027-01-06']), J(L.map(function (c) { return c.g; })));
t('ogni copia è lo stato com\'era alla fine di quel giorno', L.every(function (c) { return J(c.S) === J(fine[c.g]) && c.n === R.segnate(fine[c.g]); }));
for (g = 0; g < 5; g++) C.prima(cas, X, 'prima di cancellare tutto', '2027-01-12', '1' + g + ':00');
L = C.elenco(cas);
t('prima di cancellare: si tengono le ultime tre, senza togliere le giornate', L.filter(function (c) { return c.q; }).map(function (c) { return c.ora; }).join() === '14:00,13:00,12:00' && L.filter(function (c) { return !c.q; }).length === 5);
t('uno stato vuoto non si copia', C.prima(cassetto(), R.nuovo(), 'x', '2027-01-12', '10:00') === false);
var stretto = cassetto(3 * J(X).length); for (g = 0; g < 6; g++) { var Y = copia(X); R.mark(Y, 'm/x', 'rv', R.addDays('2027-02-01', g)); C.nuovoGiorno(stretto, Y, R.addDays('2027-02-02', g)); }
L = C.elenco(stretto);
t('memoria quasi piena: si tengono le copie più recenti che ci stanno', L.length >= 1 && L.length <= 3 && L[0].g === '2027-02-06', L.length + ' ' + (L[0] || {}).g);
var pieno = cassetto(40), senza = true; try { senza = C.nuovoGiorno(pieno, X, '2027-03-01') === false && C.prima(pieno, X, 'x', '2027-03-01', '10:00') === false && C.elenco(pieno).length === 0; } catch (e) { senza = false; }
t('memoria piena o bloccata: nessuna copia e nessun errore', senza && (function () { var no = function () { throw new Error('SecurityError'); }, b = { leggi: no, scrivi: no, togli: no }; try { C.nuovoGiorno(b, X, '2027-03-01'); C.prima(b, X, 'x', '2027-03-01', '10:00'); C.elenco(b); C.file(b); C.salvato(b, X, '2027-03-01'); C.serveFile(b, X, '2027-03-01'); return true; } catch (e) { return false; } })());
var storto = cassetto(); storto.d.sito_uni_copie = '[{"g":"2027-01-01"},7,null,{"g":"x","S":{"items":{}}}'; t('copie illeggibili = nessuna copia', C.elenco(storto).length === 0);
storto.d.sito_uni_copie = J([{ g: '2027-01-01' }, 7, null, { g: '2027-01-02', S: S, n: 3 }]); t('una copia rovinata non nasconde le altre', C.elenco(storto).length === 1);

/* ---- promemoria del file ---- */
cas = cassetto(); X = R.nuovo(); t('sito nuovo: niente promemoria', !C.serveFile(cas, X, '2027-01-01'));
for (g = 0; g < 45; g++) R.mark(X, 'm/' + g, 'ok', '2027-01-01');
t('dopo due settimane e 40 cose fatte lo ricorda, non prima', !C.serveFile(cas, X, '2027-01-14') && C.serveFile(cas, X, '2027-01-15'));
C.rimanda(cas, '2027-01-15'); t('"Più avanti" = due settimane', !C.serveFile(cas, X, '2027-01-28') && C.serveFile(cas, X, '2027-01-29'));
C.salvato(cas, X, '2027-01-29'); t('salvato il file, tace finché non c\'è molto di nuovo', !C.serveFile(cas, X, '2027-03-29') && C.file(cas).g === '2027-01-29');
for (g = 0; g < 40; g++) R.mark(X, 'm/n' + g, 'ok', '2027-01-30');
t('... e poi lo ricorda di nuovo', !C.serveFile(cas, X, '2027-02-11') && C.serveFile(cas, X, '2027-02-12'));
console.log(ok + ' PASS, ' + ko + ' FAIL'); if (ko) process.exitCode = 1;
