/* Test di js/core/punti.js (punti deboli e piano fino all'esame). Valori attesi calcolati a mano. */
var path = require('path'), fs = require('fs'), root = path.join(__dirname, '..');
global.window = global;
var R = require(path.join(root, 'js/core/ripasso.js'));
var P = require(path.join(root, 'js/core/punti.js'));
require(path.join(root, 'js/core/registro.js'));
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + JSON.stringify(info) + ']' : '')); }
var eq = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };

// --- conta: dal registro reale prodotto da RIPASSO
var S = R.nuovo();
R.esito(S, 'a', false, '2026-12-20');           // rv
R.esito(S, 'a', true, '2026-12-21');            // ok-ritorno 1
R.esito(S, 'a', false, '2026-12-22');           // rv
var c = P.conta(S.items.a);
t('conta: 2 sbagli, 1 successo, stato rv', c.sbagli === 2 && c.ok === 1 && c.stato === 'rv' && c.due === '2026-12-23', c);
t('conta: voce mai toccata', eq(P.conta(undefined), { sbagli: 0, ok: 0, stato: null, due: null }));
R.mark(S, 'b', 'ok', '2026-12-20');
var s = P.somma(S, ['a', 'b', 'c']);
t('somma: n 3, sbagli 2, ok 2, aperte 1, sicure 1, provate 2, quota 0,5', s.n === 3 && s.sbagli === 2 && s.ok === 2 && s.aperte === 1 && s.sicure === 1 && s.provate === 2 && s.quota === 0.5, s);
t('somma: niente tentativi -> quota null', P.somma(S, ['c']).quota === null);
t('punteggio: voci aperte pesano più della quota', P.punteggio({ tentativi: 10, aperte: 1, quota: 0.1, sbagli: 1 }) > P.punteggio({ tentativi: 1, aperte: 0, quota: 1, sbagli: 1 }));
t('punteggio: mai provato = 0', P.punteggio({ tentativi: 0, aperte: 0, quota: null, sbagli: 0 }) === 0);

// --- argomenti e proposti su una materia di prova
SITO.materia({ id: 'prova', nome: 'Prova', esame: '2027-01-13' });
SITO.blocco({ materia: 'prova', id: 'b1', n: 1, titolo: 'B1', dispense: [
 { id: 'd1', nome: 'Dispensa 1 – Uno', unita: [{ id: 'd1-1', nome: 'U11' }, { id: 'd1-2', nome: 'U12' }] },
 { id: 'd2', nome: 'Dispensa 2 – Due', unita: [{ id: 'd2-1', nome: 'U21' }] }],
 voci: [{ id: 'q1', typ: 'q', u: 'd1-1' }, { id: 'q2', typ: 'q', u: 'd1-1' }, { id: 'r1', typ: 'ra', u: 'd1-1' }, { id: 'p1', typ: 'p', u: 'd1-2' }, { id: 'q3', typ: 'q', u: 'd2-1' }, { id: 'p2', typ: 'p', u: 'd1-1' }] });
var K = function (id) { return 'prova/' + id; };
S = R.nuovo();
R.esito(S, K('q3'), false, '2026-12-18'); R.esito(S, K('q3'), true, '2026-12-19');   // d2: 1 sbaglio su 2, ancora in ripasso
R.esito(S, K('q1'), false, '2026-12-18');                                          // d1: rv scaduto il 19
R.esito(S, K('q2'), true, '2026-12-18');                                           // d1: sicura
R.esito(S, K('p1'), false, '2026-12-19'); R.esito(S, K('p1'), true, '2026-12-19'); // d1: rv non scaduto (giusto prima della scadenza, non avanza)
var A = P.argomenti(SITO, S, 'prova');
t('argomenti: una voce per dispensa', A.length === 2);
t('argomenti: d1 più debole (2 aperte) prima di d2 (1 aperta)', A[0].dispensa === 'd1' && A[1].dispensa === 'd2', A.map(function (a) { return a.dispensa; }));
t('argomenti: d1 conta unità + voci (2 + 5 = 7 chiavi)', A[0].keys.length === 7 && A[0].stat.sbagli === 2 && A[0].stat.ok === 1 && A[0].stat.aperte === 2, A[0].stat);
t('argomenti: unità di d1 ordinate (U11 e U12 hanno 1 aperta; U11 50% sbagli, U12 100%)', A[0].unita[0].nome === 'U12', A[0].unita.map(function (u) { return u.nome; }));
var voce = function (k) { var id = k.split('/')[1]; return SITO.vociBlocco(SITO.byMateria.prova.blocchi[0]).filter(function (v) { return v.id === id; })[0] || null; };
var pr = P.proposti(S, A[0].keys, voce, '2026-12-20', 6);
t('proposti: scaduto, poi in arrivo, poi mai provati (esercizi prima di ra); niente sicure né unità', eq(pr, [K('q1'), K('p1'), K('p2'), K('r1')]), pr);
t('proposti: massimo rispettato', P.proposti(S, A[0].keys, voce, '2026-12-20', 2).length === 2);
var pr18 = P.proposti(S, A[0].keys, voce, '2026-12-18', 6);
t('proposti: il giorno stesso nessun ritorno è scaduto, ordine per data di ritorno', eq(pr18.slice(0, 2), [K('q1'), K('p1')]), pr18);

// --- piano
t('ultimo inizio: 13/01 − (1+3+7) = 02/01', P.ultimoInizio('2027-01-13') === '2027-01-02');
var keys = function (n, pre) { var a = []; for (var i = 0; i < n; i++) a.push(pre + i); return a; };
var B = [{ id: 'x1', n: 1, titolo: 'X1', keys: keys(10, 'x1-') }, { id: 'x2', n: 2, titolo: 'X2', keys: keys(30, 'x2-') }, { id: 'x3', n: 3, titolo: 'X3', keys: keys(20, 'x3-') }];
S = R.nuovo(); keys(10, 'x1-').forEach(function (k) { R.mark(S, k, 'ok', '2026-12-18'); });
var pi = P.piano(S, B, '2027-01-13', '2026-12-18');
// dal 18/12 al 02/01 compresi: 16 giorni; mancano 0 + 30 + 20 = 50 -> 4 al giorno (ceil 3,125)
t('piano: 26 giorni all\'esame, 16 giorni di studio, 50 voci, 4 al giorno', pi.giorni === 26 && pi.giorniStudio === 16 && pi.mancano === 50 && pi.alGiorno === 4 && pi.fase === 'studio', pi);
t('piano: blocco completo senza date', pi.blocchi[0].mancano === 0 && pi.blocchi[0].da === null);
// 2 blocchi, 16 giorni: 1 a testa + 14 extra; x2 = 1 + round(14·30/50 = 8,4) = 9 giorni (18/12–26/12), x3 = 7 giorni (27/12–02/01)
t('piano: x2 18/12–26/12 (9 giorni)', pi.blocchi[1].da === '2026-12-18' && pi.blocchi[1].a === '2026-12-26' && pi.blocchi[1].giorni === 9, pi.blocchi[1]);
t('piano: x3 27/12–02/01 (7 giorni)', pi.blocchi[2].da === '2026-12-27' && pi.blocchi[2].a === '2027-01-02' && pi.blocchi[2].giorni === 7, pi.blocchi[2]);
t('piano: oggi tocca a x2', pi.oggi === 'x2');
t('piano: giorni contigui, l\'ultimo finisce all\'ultimo inizio', R.addDays(pi.blocchi[1].a, 1) === pi.blocchi[2].da && pi.blocchi[2].a === pi.ultimoInizio);
var pi2 = P.piano(R.nuovo(), B, '2027-01-13', '2027-01-01');   // 2 giorni di studio, 3 blocchi
t('piano: meno giorni che blocchi -> x1 e x2 il 01/01, x3 il 02/01', pi2.giorniStudio === 2 && pi2.blocchi[0].da === '2027-01-01' && pi2.blocchi[1].da === '2027-01-01' && pi2.blocchi[2].da === '2027-01-02', pi2.blocchi.map(function (b) { return b.da; }));
t('piano: dopo l\'ultimo inizio -> fase finale, nessuna data', P.piano(R.nuovo(), B, '2027-01-13', '2027-01-05').fase === 'finale' && P.piano(R.nuovo(), B, '2027-01-13', '2027-01-05').blocchi[0].da === null);
t('piano: giorno dell\'esame e dopo', P.piano(R.nuovo(), B, '2027-01-13', '2027-01-13').fase === 'esame' && P.piano(R.nuovo(), B, '2027-01-13', '2027-01-14').fase === 'passato');
var pv = P.piano(R.nuovo(), B, '2027-01-13', '2026-12-18');   // 10/30/20 su 16: fine1 = 1+round(13·10/60=2,17) = 3, fine2 = 2+round(13·40/60=8,67) = 11, fine3 = 16 -> 3, 8, 5 giorni
t('piano: proporzionale con 3 blocchi (3, 8, 5 giorni)', eq(pv.blocchi.map(function (b) { return b.giorni; }), [3, 8, 5]) && pv.blocchi.reduce(function (a, b) { return a + b.giorni; }, 0) === 16, pv.blocchi.map(function (b) { return b.giorni; }));
// proprietà su molti casi: giorni contigui, dentro [oggi, ultimo inizio], somma = giorni di studio
var bad = 0;
for (var d = 0; d < 16; d++) for (var n1 = 0; n1 < 40; n1 += 7) {
 var oggi = R.addDays('2026-12-18', d), BB = [{ id: 'a', keys: keys(n1, 'a') }, { id: 'b', keys: keys(5, 'b') }, { id: 'c', keys: keys(60, 'c') }];
 var q = P.piano(R.nuovo(), BB, '2027-01-13', oggi), dd = q.blocchi.filter(function (b) { return b.da; });
 if (q.giorniStudio >= dd.length) {
  if (dd.reduce(function (a, b) { return a + b.giorni; }, 0) !== q.giorniStudio || dd[0].da !== oggi || dd[dd.length - 1].a !== q.ultimoInizio) bad++;
  for (var i = 1; i < dd.length; i++) if (R.addDays(dd[i - 1].a, 1) !== dd[i].da) bad++;
  dd.forEach(function (b) { if (b.giorni < 1 || b.da > b.a) bad++; });
 }
}
t('piano: intervalli contigui e completi per ogni giorno e carico', bad === 0, bad);

// --- sessioni in calendario
var C = { eventi: [{ d: '2026-12-18', materia: 'prova', blocchi: ['b1'] }, { d: '2026-12-19', materia: 'prova', dispense: ['d2'] }, { d: '2026-12-20', materia: 'prova', voci: ['b1-Q1.1'] }, { d: '2026-12-17', materia: 'prova', blocchi: ['b1'] }, { d: '2026-12-19', materia: 'fisica', blocchi: ['b1'] }] };
t('sessioni: blocco, dispensa o voce del blocco, da oggi, stessa materia', P.sessioni(C, SITO, 'prova', 'b1', '2026-12-18') === 3);
t('sessioni: senza calendario 0', P.sessioni(undefined, SITO, 'prova', 'b1', '2026-12-18') === 0);

// --- impegno principale del giorno
var gg = { chimica: 11, fisica: 41, algebra: 51, vecchia: -3 }, dist = function (m) { return m in gg ? gg[m] : null; };
var im = function (tipo, materia, d) { return { d: d || '2027-01-02', tipo: tipo, materia: materia || 'chimica' }; };
var pri = function (L) { var e = P.principale({ eventi: L }, '2027-01-02', dist); return e && e.tipo + ' ' + e.materia; };
t('principale: la teoria prima di recupero, esercizi e altre materie', pri([im('Recupero attivo'), im('Teoria'), im('Esercizi'), im('Fisica', 'fisica')]) === 'Teoria chimica');
t('principale: una simulazione prima di tutto', pri([im('Recupero attivo'), im('Teoria'), im('Simulazione')]) === 'Simulazione chimica');
t('principale: senza teoria gli esercizi', pri([im('Recupero attivo'), im('Esercizi'), im('Ripasso'), im('Revisione')]) === 'Esercizi chimica');
t('principale: prima la materia con la prova più vicina', pri([im('Algebra lineare', 'algebra'), im('Fisica', 'fisica')]) === 'Fisica fisica');
t('principale: una prova passata o senza data va in fondo', pri([im('Teoria', 'vecchia'), im('Teoria', 'ignota'), im('Algebra lineare', 'algebra')]) === 'Algebra lineare algebra');
t('principale: a parità vince il primo', P.principale({ eventi: [{ d: 'x', tipo: 'Simulazione', materia: 'chimica', titolo: 'A' }, { d: 'x', tipo: 'Simulazione', materia: 'chimica', titolo: 'B' }] }, 'x', dist).titolo === 'A');
t('principale: solo gli impegni di oggi, e niente senza calendario', pri([im('Teoria', 'chimica', '2027-01-03')]) === null && P.principale(undefined, '2027-01-02', dist) === null);

// --- sui contenuti veri di chimica
var html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), rs = /src="(materie\/[^"]*(?:materia|dati)\.js)"/g, mm;
while ((mm = rs.exec(html))) require(path.join(root, mm[1]));
t('index.html carica punti.js dopo ripasso.js e prima di app.js', /ripasso\.js"><\/script>\s*<script src="js\/core\/punti\.js">/.test(html) && html.indexOf('js/core/punti.js') < html.indexOf('js/app.js'));
var ch = SITO.byMateria.chimica, AC = P.argomenti(SITO, R.nuovo(), 'chimica');
var nd = ch.blocchi.reduce(function (a, b) { return a + b.dispense.length; }, 0), nv = ch.blocchi.reduce(function (a, b) { return a + SITO.vociBlocco(b).length; }, 0);
t('chimica: un argomento per dispensa', AC.length === nd, [AC.length, nd]);
t('chimica: ogni voce in esattamente un argomento', AC.reduce(function (a, x) { return a + x.keys.length; }, 0) === nv && new Set([].concat.apply([], AC.map(function (x) { return x.keys; }))).size === nv, nv);
var pc = P.piano(R.nuovo(), ch.blocchi.map(function (b) { return { id: b.id, keys: SITO.vociBlocco(b).map(function (v) { return SITO.key('chimica', v.id); }) }; }), ch.esame, '2026-12-18');
t('chimica: piano dal 18/12 copre tutti i blocchi fino al 02/01', pc.blocchi.every(function (b) { return b.da; }) && pc.blocchi[pc.blocchi.length - 1].a === '2027-01-02' && pc.mancano === nv, pc.blocchi.map(function (b) { return b.id + ' ' + b.da + '→' + b.a; }));

console.log(ok + ' ok, ' + ko + ' falliti');
process.exitCode = ko ? 1 : 0;
