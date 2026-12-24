/* Test del registro degli errori (js/core/errori.js) e di come passa da un dispositivo all'altro (RIPASSO.unisci). Esegui: node tests/run.js */
var fs = require('fs'), path = require('path'), E = require('../js/core/errori.js'), R = require('../js/core/ripasso.js');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c || info === undefined ? '' : '  [' + JSON.stringify(info) + ']')); }
var J = JSON.stringify, G = '2026-12-24', IERI = '2026-12-23', q = { key: 'chimica/b2-Q2.12', label: 'Q2.12', materia: 'chimica' }, p = { key: 'fisica/b1-P1.1a', label: 'P1.1 a', materia: 'fisica' };

var S = R.nuovo(), x = E.segna(S, q, 'segni', G);
t('un tocco: una riga con giorno, domanda, tipo e materia', S.errors.length === 1 && J(x) === J({ d: G, ref: 'Q2.12', tag: 'segni', note: '', materia: 'chimica', k: 'chimica/b2-Q2.12' }), S.errors);
E.nota(S, q.key, G, '  dimenticato il meno '); x = E.segna(S, q, 'unità', G);
t('un altro tipo: cambia la riga di oggi e tiene la nota', S.errors.length === 1 && x.tag === 'unità' && x.note === 'dimenticato il meno', S.errors);
t('lo stesso tipo: la toglie', E.segna(S, q, 'unità', G) === null && !S.errors.length);
t('nota su una riga che non c\'è: non succede niente', E.nota(S, q.key, G, 'x') === null && !S.errors.length);
E.segna(S, q, 'segni', '2026-12-10'); E.segna(S, q, 'concetto', IERI); E.segna(S, q, 'segni', G); E.segna(S, p, 'segni', G);
t('ogni giorno ha la sua riga', S.errors.length === 4 && E.di(S, q.key, IERI).tag === 'concetto' && E.di(S, p.key, IERI) === null);
t('sbagli passati sulla stessa domanda, dal più recente, senza quello di oggi', J(E.prima(S, q.key, G).map(function (e) { return e.d; })) === J([IERI, '2026-12-10']));
S.errors.push({ d: G, ref: 'Compito 2019', tag: 'segni', note: 'a mano', materia: 'fisica' }, { d: G, ref: '', tag: '', note: '' });
var C = E.conta(S);
t('conteggio: dal più frequente, per materia, domande senza doppioni', C[0].tag === 'segni' && C[0].n === 4 && J(C[0].materie) === J({ chimica: 2, fisica: 2 }) && J(C[0].voci) === J([q.key, p.key]), C);
t('... una riga senza tipo conta come "altro"', C.length === 3 && C.some(function (c) { return c.tag === 'altro' && c.n === 1 && !c.voci.length; }), C);
t('togliere quello di oggi non tocca gli altri giorni né quelli scritti a mano', E.togli(S, q.key, G).tag === 'segni' && S.errors.length === 5 && E.prima(S, q.key, G).length === 2);
t('registro vuoto', E.conta(R.nuovo()).length === 0 && E.prima(R.nuovo(), 'x', G).length === 0);

/* file di un altro dispositivo: il collegamento alla domanda non si perde, le righe uguali non si ripetono */
var A = R.nuovo(), B = R.nuovo(); E.segna(A, q, 'segni', IERI); E.segna(B, q, 'segni', IERI); E.segna(B, p, 'calcoli', G); var u = R.unisci(A, B).S;
t('unire due dispositivi: collegamento tenuto, niente doppioni', u.errors.length === 2 && u.errors[0].k === q.key && u.errors[1].k === p.key, u.errors);
var vecchio = R.nuovo(); vecchio.errors.push({ d: IERI, ref: 'P1.2 c', tag: 'segni', note: '', materia: 'chimica' }); u = R.unisci(vecchio, JSON.parse(J(vecchio))).S;
t('righe di prima, senza collegamento: restano come sono', u.errors.length === 1 && !('k' in u.errors[0]), u.errors);
t('controllo dei dati letti dal browser: il collegamento resta', R.pulisci(JSON.parse(J(A))).errors[0].k === q.key);

['segni', 'unità', 'approssimazioni', 'formule/nomenclatura', 'concetto', 'altro'].forEach(function (n) { t('il tipo "' + n + '", già nei registri salvati, c\'è ancora', E.TIPI.indexOf(n) >= 0); });
var html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
t('index.html carica errori.js prima di app.js', html.indexOf('js/core/errori.js') > 0 && html.indexOf('js/core/errori.js') < html.indexOf('js/app.js'));
console.log(ok + ' PASS, ' + ko + ' FAIL');
process.exitCode = ko ? 1 : 0;
