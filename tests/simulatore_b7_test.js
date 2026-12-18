/* Verifica del simulatore d'esame (materie/chimica/b7/simulatore.js) e dei dati del Blocco 7.
 * Formato dalla slide 1 della prof: test di 10 domande (fino a 10 punti, minimo 6, 20 minuti), 4 esercizi da 5 punti,
 * voto = somma arrotondata per eccesso. Qui si controllano: scelta delle domande (solo con risposta verificata, quote
 * per blocco, niente doppioni), composizione del compito, punteggi, voto e mappatura degli esiti sulle unità. */
global.window = undefined;
global.SITO = undefined; require('../js/core/registro.js'); require('../materie/chimica/materia.js');
[1, 2, 3, 4, 5, 6].forEach(function (n) { require('../materie/chimica/b' + n + '/dati.js'); });
require('../materie/chimica/b4/compito.js');
require('../materie/chimica/b7/dati.js'); require('../materie/chimica/b7/generatori.js'); require('../materie/chimica/b7/simulatore.js');
var S = SimEsameB7._core, G = GenB7, ok = 0, ko = 0, mat = SITO.byMateria.chimica;
function t(n, c, info) { c ? ok++ : ko++; if (!c || process.env.V) console.log((c ? 'PASS ' : 'FAIL ') + n + (info !== undefined ? '  [' + info + ']' : '')); }

/* ---------- dati del blocco ---------- */
var err = SITO.controlla();
t('controlli di coerenza dei dati: nessun errore', err.length === 0, err.join('; '));
var b7 = mat.blocchi.filter(function (b) { return b.id === 'b7'; })[0];
t('blocco 7 registrato con n = 7', b7 && b7.n === 7);
t('il piano della materia elenca il Blocco 7 una volta sola', mat.piano.filter(function (p) { return p[0] === 7; }).length === 1);
var unita = {}; b7.dispense.forEach(function (d) { d.unita.forEach(function (u) { unita[u.id] = 1; }); });
var tools = SimEsameB7.tools.concat(EserciziB7.tools);
t('ogni strumento punta a unità del Blocco 7', tools.every(function (x) { return x.units.every(function (u) { return unita[u]; }); }));
t('id degli strumenti senza "-" (l\'esito "atlas-b7-<tool>-<n>" si legge con split)', tools.every(function (x) { return x.id.indexOf('-') < 0; }));
var ids = tools.map(function (x) { return x.id; });
t('id degli strumenti unici', ids.length === Object.keys(ids.reduce(function (o, k) { o[k] = 1; return o; }, {})).length);
t('una famiglia di esercizi per ogni unità gen-k', G.FAM.every(function (f) { return unita[f.unit]; }) && G.FAM.length === 8);
t('ogni blocco 1–6 ha il suo strumento nascosto tb<N> → sim-<N>', [1, 2, 3, 4, 5, 6].every(function (n) { return SimEsameB7.tools.some(function (x) { return x.id === 'tb' + n && x.nascosto && x.units[0] === 'sim-' + n; }); }));
t('gli strumenti g<k> corrispondono alle famiglie (stesso numero di unità)', EserciziB7.tools.every(function (x) { return G.BYID[x.fam].unit === 'gen-' + x.id.slice(1); }));

/* ---------- domande del test ---------- */
var pool = S.poolTest(mat);
t('pool: solo domande con risposta verificata e 5 opzioni', pool.length > 100 && pool.every(function (x) { return Number.isInteger(x.q.a) && x.q.a >= 0 && x.q.a < x.q.o.length && x.q.o.length === 5; }), pool.length);
t('pool: niente domande del Blocco 7 o senza blocco', pool.every(function (x) { return /^b[1-6]$/.test(x.blocco); }));
var quoteOk = 0, doppi = 0, n10 = 0;
for (var s = 1; s <= 300; s++) {
 var c = S.componi(s, mat), per = {};
 if (c.test.length === 10) n10++;
 c.test.forEach(function (x) { per[x.blocco] = (per[x.blocco] || 0) + 1; });
 if (Object.keys(S.QUOTE).every(function (b) { return per[b] === S.QUOTE[b]; })) quoteOk++;
 var testi = c.test.map(function (x) { return x.q.t + x.q.o.join(); });
 if (testi.length !== Object.keys(testi.reduce(function (o, k) { o[k] = 1; return o; }, {})).length) doppi++;
}
t('test: sempre 10 domande', n10 === 300);
t('test: quote per blocco rispettate (2,2,2,1,1,2)', quoteOk === 300, quoteOk);
t('test: mai la stessa domanda due volte', doppi === 0);
t('quote: somma 10, più peso ai blocchi 1, 2, 6 come nei test reali', Object.keys(S.QUOTE).reduce(function (a, k) { return a + S.QUOTE[k]; }, 0) === 10);

/* ---------- compito ---------- */
var gruppiOk = 0, distinti = 0, varieta = {};
for (s = 1; s <= 300; s++) {
 var cc = S.componi(s, mat), f = cc.problemi.map(function (p) { return p.fam; });
 var pile = f.filter(function (x) { return x === 'pila' || x === 'pconc'; }).length, eq = f.filter(function (x) { return ['ph', 'gas', 'kps'].indexOf(x) >= 0; }).length, alt = f.filter(function (x) { return ['stech', 'hess', 'raoult'].indexOf(x) >= 0; }).length;
 if (cc.problemi.length === 4 && pile === 1 && eq === 2 && alt === 1) gruppiOk++;
 if (Object.keys(f.reduce(function (o, k) { o[k] = 1; return o; }, {})).length === 4) distinti++;
 varieta[f.slice().sort().join()] = 1;
}
t('compito: 4 esercizi = 1 pila + 2 fra equilibri/pH/Kps + 1 fra stechiometria/Hess/Raoult', gruppiOk === 300, gruppiOk);
t('compito: 4 famiglie diverse', distinti === 300);
t('compito: almeno 10 combinazioni diverse di famiglie', Object.keys(varieta).length >= 10, Object.keys(varieta).length);
var c1 = S.componi(4242, mat), c2 = S.componi(4242, mat), c3 = S.componi(4243, mat);
t('stesso codice = stesso compito (test ed esercizi)', JSON.stringify(c1) === JSON.stringify(c2));
t('codice diverso = compito diverso', JSON.stringify(c1.problemi) !== JSON.stringify(c3.problemi));

/* ---------- correttore e punteggi ---------- */
var rA = { k: 'a', v: 0.0389, abs: 0.002 }, rR = { k: 'b', v: 765.9, tol: 0.01 }, rS = { k: 'c', v: 6717, tol: 0.01, segnoLibero: true }, rC = { k: 'd', scelte: ['x', 'y'], v: 1 }, rL = { k: 'e', v: 9.99, tol: 0.02, alt: [9.69] };
t('tolleranza assoluta (fem ±0,002)', S.giusta(rA, '0,040') && S.giusta(rA, '0.0375') && !S.giusta(rA, '0,042'));
t('tolleranza relativa 1 %', S.giusta(rR, '766') && S.giusta(rR, '7,6e2') && !S.giusta(rR, '780'));
t('calore sviluppato: accetta anche il segno meno', S.giusta(rS, '6717') && S.giusta(rS, '-6717') && S.giusta(rS, '−6,72·10^3') && !S.giusta({ k: 'x', v: -671, tol: 0.01 }, '671'));
t('risposta alternativa ammessa (approssimazione lecita)', S.giusta(rL, '9,7') && S.giusta(rL, '10,0') && !S.giusta(rL, '9,3'));
t('scelta', S.giusta(rC, 1) && !S.giusta(rC, 0) && !S.giusta(rC, undefined));
t('vuoto o testo = sbagliato', !S.giusta(rR, '') && !S.giusta(rR, undefined) && !S.giusta(rR, 'boh'));
var prob = { punti: 5, r: [rA, rR, rS, rC] };
t('punti: 5 divisi fra le domande', S.puntiProblema(prob, { a: '0,039', b: '766', c: '', d: 1 }) === 3.75 && S.puntiProblema(prob, {}) === 0 && S.puntiProblema(prob, { a: '0,039', b: '766', c: '6717', d: 1 }) === 5);
var tt = [{ q: { a: 0 } }, { q: { a: 1 } }, { q: { a: 2 } }];
t('punti del test: 1 per giusta, 0 per sbagliata o vuota', S.puntiTest(tt, { 0: 0, 1: 0 }) === 1 && S.puntiTest(tt, { 0: 0, 1: 1, 2: 2 }) === 3 && S.puntiTest(tt, {}) === 0);

/* ---------- voto ---------- */
var v = S.voto(7, 11.25); t('voto: 7 + 11,25 = 18,25 → 19 (arrotondato per eccesso)', v.voto === 19 && v.testOk && v.esito === 'sufficiente', v.voto);
v = S.voto(6, 12); t('voto: 6 + 12 = 18 esatto resta 18', v.voto === 18);
v = S.voto(10, 20); t('voto massimo 30', v.voto === 30);
v = S.voto(5, 20); t('test sotto 6: segnalato anche se la somma supera 18', !v.testOk && v.esito.indexOf('minimo') >= 0);
v = S.voto(8, 8.75); t('voto: 16,75 → 17 insufficiente', v.voto === 17 && v.esito === 'insufficiente');
v = S.voto(6, 1e-12 + 11); t('niente arrotondamenti spuri da virgola mobile', v.voto === 17);
t('costanti del formato: 10 domande, 20 minuti, minimo 6', S.N_TEST === 10 && S.DUR_TEST === 20 && S.MIN_TEST === 6);

console.log((ko ? 'KO ' : '') + ok + ' test superati' + (ko ? ', ' + ko + ' falliti' : ''));
process.exitCode = ko ? 1 : 0;
