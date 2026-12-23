/* Test dei dati del Blocco 14 di disegno: coerenza e numeri rifatti a mano dalle tabelle del libro (valori riscritti qui). */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b14/dati.js'); require('../materie/disegno/b14/risposte.js');
const A = require('../materie/disegno/b14/atlante.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b14'), Q = b.quesiti, RI = b.risposte || {}, qs = Object.values(Q), U = b.dispense[0].unita, c = x => String(Math.round(x * 100) / 100).replace('.', ',');
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni', qs.every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('risposte e spiegazioni', b.voci.every(v => v.typ === 'q' ? !!Q[v.id].f : !!b.testi[v.id] && !!RI[v.id]));
t('ogni unità ha recupero attivo e quiz', U.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))));
t('unità dei laboratori', A.tools.every(x => x.units.every(u => U.some(y => y.id === u))));
const lunghe = qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length; t('lunghezza della giusta', lunghe < qs.length * 0.45, lunghe); t('posizione', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8));
t('pagine del libro', b.voci.every(v => !/libro/.test(v.pg) || v.pg.match(/\d{3}/g).every(n => +n >= 580 && +n <= 612)));
const g = s => { const q = qs.find(x => x.t.includes(s)); return q.o[q.a].slice(3); };
t('mozzo ⌀35', g('⌀35') === c(35 + 3.3) + ' mm'); t('gioco 6 × 6', g('t₁ = 3,5') === c(3.5 + 2.8 - 6) + ' mm'); t('⌀22', g('⌀22') === '6 × 6');
const r1 = RI['b14-P1.1'], r2 = RI['b14-P1.2'], r3 = RI['b14-P1.3'];
t('tavola 1', r1.includes('A 8 × 7 × 40') && r1.includes('= ' + c(28 + 3.3) + ' mm') && r1.includes('= ' + c(4 + 3.3 - 7) + ' mm') && r1.includes('raggi 4.'));
t('tavola 2', r2.includes('A 14 × 9 × 63') && r2.includes('= ' + c(45 + 3.8) + ' mm') && r2.includes('= ' + c(5.5 + 3.8 - 9) + ' mm') && r2.includes('raggi 7.'));
t('tavola 3', r3.includes('D = 19, t₁ = 6, t₂ = 1,8') && r3.includes('= 1,5 mm') && r3.includes('= ' + c(17.8) + ' mm') && r3.includes('= 0,3 mm') && r3.includes('= ' + c(2 * Math.sqrt(9.5 * 9.5 - (9.5 - 7.5) ** 2)) + ' mm'));
console.log('dati_disegno_b14: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
