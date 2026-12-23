/* Test dei dati del Blocco 1 di disegno: coerenza e numeri ricalcolati qui, senza usare il codice dei laboratori. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b1/dati.js'); require('../materie/disegno/b1/risposte.js');
const A = require('../materie/disegno/b1/atlante.js'), D = require('../materie/disegno/b1/monge.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b1'), Q = b.quesiti, RI = b.risposte, un = b.dispense.flatMap(d => d.unita), giusta = id => Q['b1-' + id].o[Q['b1-' + id].a].slice(3), qs = Object.values(Q);
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni', qs.every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('voci con testo o quesito', b.voci.every(v => v.typ === 'q' ? !!Q[v.id] : !!b.testi[v.id])); t('risposte e spiegazioni', Object.keys(b.testi).every(k => RI[k]) && qs.every(q => q.f));
t('ogni unità ha recupero attivo e quiz', un.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y)))); t('unità dei laboratori', A.tools.every(x => x.units.every(u => un.some(y => y.id === u))));
const lunghe = qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length; t('risposta non riconoscibile dalla lunghezza', lunghe < qs.length * 0.4, lunghe); t('posizioni distribuite', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8));
const G = Math.PI / 180, n = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d + '').replace('.', ','), d = (P, Z) => Math.hypot(...P.map((x, i) => x - Z[i])), ha = (id, ...x) => x.forEach(y => t(id + ' contiene ' + y, new RegExp('(^|[^\\d,])' + y + '(?![\\d]|,\\d)').test(RI['b1-' + id]), RI['b1-' + id]));
/* quiz con numeri: coordinate lette dal testo */
const pti = s => [...s.matchAll(/\((\d+); (\d+); (\d+)\)/g)].map(m => m.slice(1).map(Number));
t('Q2.4', giusta('Q2.4') === pti(Q['b1-Q2.4'].t)[0][1] + ' mm'); t('Q3.4', giusta('Q3.4') === d(...pti(Q['b1-Q3.4'].t)) + ' mm'); t('Q3.6', giusta('Q3.6') === 'Circa ' + Math.round(d(...pti(Q['b1-Q3.6'].t))) + ' mm', d(...pti(Q['b1-Q3.6'].t))); t('Q5.3', giusta('Q5.3') === 2 * 25 + ' mm'); t('Q5.4', giusta('Q5.4') === Math.round(50 * Math.cos(60 * G)) + ' mm' && Q['b1-Q5.4'].f.includes(n(50 * Math.sin(60 * G), 1))); t('Q6.3', giusta('Q6.3') === Math.round(300 / Math.cos(60 * G)) + ' mm²');
/* un oggetto davanti a π2 e sopra π1 è nel primo quadrante; quadranti II–IV citati nella spiegazione */
t('Q2.6', giusta('Q2.6') === 'Sopra π_1 e davanti a π_2');
/* tavola 1 */
{ const [a, , c] = pti(b.testi['b1-P1.1'].t), P = pti(b.testi['b1-P1.1'].t); ha('P1.1', ...P.map(p => n(Math.hypot(p[1], p[2]))), n(d(a, c))); t('B su π1, C su π3', P[1][2] === 0 && P[2][0] === 0); }
{ const [a, c] = pti(b.testi['b1-P1.2'].t), g = i => d(a.filter((_, j) => j !== i), c.filter((_, j) => j !== i)); ha('P1.2', n(g(2)), n(g(1)), n(g(0)), n(c[2] - a[2]), n(d(a, c)), n(Math.atan2(c[2] - a[2], g(2)) / G)); }
{ const z = 50 * (1 - 20 / 60 - 20 / 40); ha('P1.3', n(z), n(Math.hypot(60, 40)), n(Math.hypot(60, 50)), n(Math.hypot(40, 50)), '30'); t('P1.3 retta a y = 20', 60 * (1 - 20 / 40) === 30); }
{ const P = pti(b.testi['b1-P1.4'].t), v = P.map(p => [p[0] - P[0][0], p[1] - P[0][1], p[2] - P[0][2]]), cr = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], N = cr(v[1], v[2]); t('P1.4 punti sul piano', P.every(p => p[2] === (55 - p[0]) * 3 / 4)); ha('P1.4', n(d(P[0], P[1])), n(d(P[1], P[2])), n(d(P[2], P[0])), n(Math.hypot(...N) / 2), n(Math.abs(N[2]) / 2), ...P.map(p => n(Math.hypot(55 - p[0], p[2])))); }
ha('P1.5', n(25 * Math.cos(30 * G)), n(25 * Math.sin(30 * G)));
{ const ar = 3 * Math.sqrt(3) / 2 * 400; ha('P1.6', n(40 * Math.cos(45 * G)), n(20 * Math.sqrt(3)), n(ar, 0), n(ar * Math.cos(45 * G), 1)); }
/* i numeri di controllo delle tavole dicono le stesse cose delle risposte */
A._core.TAVOLE.forEach(T => { const s = JSON.stringify(T.numeri()), tx = b.testi[T.id], w = T.box[2] - T.box[0] + 8, a = T.box[3] - T.box[1] + 8; t(T.id + ' testo', !!tx && b.voci.some(v => v.id === T.id)); t(T.id + ' in scala su un foglio', !!D.foglioPer(w, a)); t(T.id + ' senza NaN', !/NaN|undefined|null/.test(s + T.dati() + T.soluzione())); (s.match(/\d+(,\d+)?(?= mm)/g) || []).forEach(x => t(T.id + ' numero ' + x + ' nella risposta', RI[T.id].includes(x), s)); });
console.log('dati_disegno_b1: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
