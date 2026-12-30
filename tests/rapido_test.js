/* Test del ripasso rapido (js/core/rapido.js): scelta e ordine del mazzo. Esegui: node tests/run.js */
var RP = require('../js/core/rapido.js'), R = require('../js/core/ripasso.js');
var ok = 0, ko = 0;
function t(n, c, info) { c ? ok++ : ko++; console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }
var key = function (id) { return 'm/' + id; };
var b = {
 voci: [{ id: 'Q1', typ: 'q' }, { id: 'Q2', typ: 'q' }, { id: 'Q3', typ: 'q' }, { id: 'RA1', typ: 'ra' }, { id: 'D1', typ: 'd' }, { id: 'P1a', typ: 'p' }, { id: 'U', typ: 'q' }],
 quesiti: { Q1: { t: '', o: ['a', 'b'], a: 0 }, Q2: { t: '', o: ['a', 'b'], a: 1 }, Q3: { t: '', o: ['a', 'b'], a: null, f: 'incerta' } },
 testi: { RA1: { t: 'x' }, D1: { t: 'y' }, P1a: { t: 'calcolo' } }
};
var solo = RP.carte(b, key, false), tutte = RP.carte(b, key, true);
t('senza aperte: solo i quiz con risposta corretta', solo.map(function (c) { return c.key; }).join() === 'm/Q1,m/Q2', solo.map(function (c) { return c.key; }).join());
t('quiz con a:null mai corretto dal sito', !solo.some(function (c) { return c.key === 'm/Q3'; }) && tutte.filter(function (c) { return c.key === 'm/Q3'; })[0].tipo === 'aperta');
t('con aperte: RA e D da autovalutare, problemi di calcolo esclusi', tutte.map(function (c) { return c.key + ':' + c.tipo; }).join() === 'm/Q1:quiz,m/Q2:quiz,m/Q3:aperta,m/RA1:aperta,m/D1:aperta', tutte.map(function (c) { return c.key; }).join());
t('voce senza quesito né testo esclusa', !tutte.some(function (c) { return c.key === 'm/U'; }));

// stato: A scaduta da più tempo, B scaduta oggi, C futura, D sicura, E/F nuove
var oggi = '2026-12-20', S = R.nuovo();
R.mark(S, 'A', 'rv', '2026-12-17'); R.mark(S, 'B', 'rv', '2026-12-19'); R.mark(S, 'C', 'rv', oggi); R.mark(S, 'D', 'ok', oggi);
var carte = ['D', 'C', 'E', 'B', 'F', 'A'].map(function (k) { return { key: k, tipo: 'quiz' }; });
var zero = function () { return 0; };
var m = RP.mazzo(carte, S, 10, { oggi: oggi, rnd: zero }).map(function (c) { return c.key; });
t('ordine: scadute (vecchie prima), nuove, future, sicure', m[0] === 'A' && m[1] === 'B' && m.slice(2, 4).sort().join() === 'E,F' && m[4] === 'C' && m[5] === 'D', m.join());
t('mazzo limitato a n', RP.mazzo(carte, S, 3, { oggi: oggi, rnd: zero }).length === 3);
t('solo da rivedere: scadute e future, niente nuove o sicure', RP.mazzo(carte, S, 10, { oggi: oggi, soloDaRivedere: true }).map(function (c) { return c.key; }).join() === 'A,B,C');
t('solo quelle in scadenza ("Una alla volta" di Oggi): niente future, nuove o sicure', RP.mazzo(carte, S, 1e4, { oggi: oggi, soloScadute: true }).map(function (c) { return c.key; }).join() === 'A,B' && RP.conta(carte, S, oggi).scadute === 2);
t('carte doppie contate una volta', RP.mazzo(carte.concat(carte), S, 99, { oggi: oggi }).length === 6);
var c = RP.conta(carte, S, oggi);
t('conteggi', c.scadute === 2 && c.nuove === 2 && c.future === 1 && c.sicure === 1 && c.tot === 6, JSON.stringify(c));
// mescolamento: con rnd diversi le nuove cambiano ordine ma restano tutte
var seen = {}; for (var i = 0; i < 30; i++) seen[RP.mazzo(carte, S, 10, { oggi: oggi }).slice(2, 4).map(function (x) { return x.key; }).join()] = 1;
t('le nuove escono in ordine casuale', Object.keys(seen).length === 2, Object.keys(seen).join(' | '));
// ripasso generale: una carta per blocco a turno, senza perderne; le scadute restano davanti
var gen = ['a1', 'a2', 'a3', 'a4', 'b1', 'c1', 'c2'].map(function (k) { return { key: k, tipo: 'quiz' }; }), ini = function (x) { return x.key[0]; };
for (var gi = 0, bene = true; gi < 50; gi++) { var gm = RP.mazzo(gen, R.nuovo(), 99, { oggi: oggi, aTurno: ini }); if (gm.length !== 7 || gm.slice(0, 3).map(ini).sort().join('') !== 'abc' || gm.slice(3, 5).map(ini).sort().join('') !== 'ac') bene = false; }
t('a turno: ogni blocco compare nel primo giro e nessuna carta si perde', bene);
t('a turno: le scadute restano davanti', RP.mazzo(carte, S, 2, { oggi: oggi, aTurno: ini }).map(function (x) { return x.key; }).join() === 'A,B');
// dati reali: ogni quiz del sito con risposta corretta entra nel mazzo, nessuno con a:null
var g = globalThis; ['../js/core/registro.js', '../materie/chimica/materia.js'].forEach(function (f) { require(f); });
var fs = require('fs'), path = require('path'), html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
(html.match(/materie\/chimica\/b\d+\/dati\.js/g) || []).forEach(function (f) { require('../' + f); });
var nq = 0, nc = 0, errA = 0;
g.SITO.byMateria.chimica.blocchi.forEach(function (bb) {
 Object.keys(bb.quesiti).forEach(function (id) { if (bb.quesiti[id].a !== null) nq++; });
 RP.carte(bb, function (id) { return 'chimica/' + id; }, false).forEach(function (cc) { nc++; var q = bb.quesiti[cc.key.slice(8)]; if (!q || q.a === null) errA++; });
});
t('chimica: tutti i quiz corretti dal sito sono nel ripasso rapido', nq === nc && nq > 0, nq + ' quiz, ' + nc + ' carte');
t('chimica: nessuna carta "quiz" senza risposta verificata', errA === 0);
console.log(ok + ' PASS, ' + ko + ' FAIL');
process.exitCode = ko ? 1 : 0;
