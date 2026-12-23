/* Test dei dati del Blocco 3 di disegno: coerenza e numeri di domande e tavole ricalcolati qui, senza il codice dei laboratori. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b3/dati.js'); require('../materie/disegno/b3/risposte.js');
const A = require('../materie/disegno/b3/atlante.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b3'), Q = b.quesiti, RI = b.risposte, qs = Object.values(Q), { sqrt, cos, PI } = Math;
const f = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ',');
const giusta = s => { const k = Object.keys(Q).filter(k => Q[k].t.includes(s)); if (k.length !== 1) return 'trovate ' + k.length; return Q[k[0]].o[Q[k[0]].a].slice(3); };
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni con prefisso e diverse', qs.every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('voci con testo o quesito', b.voci.every(v => v.typ === 'q' ? !!Q[v.id] : !!b.testi[v.id])); t('risposte e spiegazioni', Object.keys(b.testi).every(k => RI[k]) && qs.every(q => q.f));
t('ogni unità ha recupero attivo e quiz', b.dispense[0].unita.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))));
t('unità dei laboratori', A.tools.every(x => x.units.every(u => b.dispense[0].unita.some(y => y.id === u))));
t('giusta non riconoscibile dalla lunghezza', qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length < qs.length * 0.4); t('posizioni distribuite', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8));
t('spiegazioni senza lettere delle opzioni', qs.every(q => !/\b[a-d]\)/.test(q.f)));
/* quiz con numeri */
t('apotema', giusta('esagono di lato 30') === f(30 * sqrt(3) / 2, 2) + ' mm'); t('rientro', giusta('⌀50 attraversato') === f(25 - sqrt(25 ** 2 - 15 ** 2)) + ' mm'); t('sfera minima', giusta('la più piccola sfera utile') === Math.max(25, 15) + ' mm');
t('sezione del cono', giusta('a quota 55') === f(30 * (1 - 45 / 90)) + ' mm'); t('arco D/2', giusta('d = 32') === 'Un arco di raggio ' + 80 / 2 + ' mm' && 32 / 80 > 1 / 5 && 32 / 80 <= 1 / 2); t('segmento', giusta('d = 20 mm') === 'Un segmento dritto' && 20 <= 100 / 5 && f(50 - sqrt(2500 - 100), 0) === '1');
t('due curve', giusta('distanti 12 mm') === 'Due' && 12 + 10 < 30); const re = 30 - sqrt(900 - 100), ri = 20 - sqrt(400 - 100); t('foro nel tubo', giusta('Quale curva rientra') === 'Quella interna' && ri > re && qs.find(q => q.t.includes('Quale curva rientra')).f.includes(f(re, 2)) && qs.find(q => q.t.includes('Quale curva rientra')).f.includes(f(ri, 2)));
/* tavole: ogni numero scritto nella risposta */
const ha = (id, ...n) => n.forEach(x => t(id + ' contiene ' + x, new RegExp('(^|[^\\d,])' + String(x).replace(',', ',') + '(?![\\d]|,\\d)').test(RI[id].replace(/\.(?=\s|$)/g, '')), RI[id]));
ha('b3-P1.1', f(sqrt(25 ** 2 + 15 ** 2)), f(sqrt(15 ** 2 - 10 ** 2)), f(sqrt(25 ** 2 - (15 ** 2 - 10 ** 2))), sqrt(25 ** 2 - 15 ** 2));
{ const r = z => 40 * (1 - z / 70), x = z => sqrt(r(z) ** 2 - (14 ** 2 - (z - 25) ** 2)); let m = [99]; for (let z = 11; z <= 39; z += 0.001) if (x(z) < m[0]) m = [x(z), z]; const R = r(25) * 70 / Math.hypot(70, 40); ha('b3-P1.2', f(x(39)), f(x(11)), f(r(25)), f(x(25)), f(R), f(m[0]), f(m[1])); }
{ const r = z => (90 - z) / 3, y0 = z => sqrt(400 - (z - 35) ** 2); const zz = []; for (let z = 15; z < 55; z += 0.0005) if ((r(z) - y0(z)) * (r(z + 0.0005) - y0(z + 0.0005)) <= 0) zz.push(z); t('due vertici', zz.length === 2, zz); ha('b3-P1.3', f(r(55)), r(15), f(zz[0]), f(zz[1])); }
ha('b3-P1.4', f(sqrt(400 - 100)), f(30 - sqrt(400 - 100))); ha('b3-P1.5', f(15 * sqrt(3), 2), f(30 + 80 * (1 - sqrt(3) / 2))); ha('b3-P1.6', f(sqrt(45 ** 2 - 25 ** 2)), 40 - sqrt(25 ** 2 - 20 ** 2));
ha('b3-P1.7', f(25 / cos(PI / 6)), f(25 - 12.5 / cos(PI / 6)), f(25 + 12.5 / cos(PI / 6)), f(45 * 30 / Math.hypot(30, 70)));
{ const a = z => 25 * (1 - z / 90), d = z => a(z) - sqrt(324 - (z - 40) ** 2); const zz = []; for (let z = 22; z < 58; z += 0.0005) if (d(z) * d(z + 0.0005) <= 0) zz.push(z); t('spigoli della piramide', zz.length === 2, zz); ha('ex-2025-2', f(a(40)), f(a(58)), f(a(22)), f(zz[0]), f(zz[1]), f(a(zz[0])), f(a(zz[1]))); }
{ const h = sqrt(55 ** 2 - 25 ** 2), q = Math.SQRT1_2; ha('ex-2023-1', f(h), f((h - 25) * q), f((h + 25) * q), f(h * q), f(50 * q), f(25 * sqrt(2))); }
/* le consegne delle tavole usano i dati del catalogo */
A._core.TAVOLE.forEach(x => { const id = x.voce.startsWith('ex') ? x.voce : 'b3-' + x.voce; t(id + ' consegna', b.testi[id] && b.testi[id].t.includes(A._core.consegna(x))); });
console.log('dati_disegno_b3: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
