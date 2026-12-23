/* Test dei dati del Blocco 10 di disegno: coerenza e ogni numero di quiz, tavole e risposte ricalcolato qui. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b10/dati.js'); require('../materie/disegno/b10/risposte.js');
const A = require('../materie/disegno/b10/atlante.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('KO', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b10'), Q = b.quesiti, RI = b.risposte || {}, giusta = k => Q['b10-Q' + k].o[Q['b10-Q' + k].a].slice(3), it = (x, c) => String(+x.toFixed(c === undefined ? 3 : c)).replace('.', ',');
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni con prefisso e diverse', Object.values(Q).every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('voci con testo o quesito', b.voci.every(v => v.typ === 'q' ? !!Q[v.id] : !!b.testi[v.id])); t('niente testi orfani', Object.keys(Q).concat(Object.keys(b.testi)).every(k => b.voci.some(v => v.id === k)));
t('ogni domanda aperta ha la risposta, ogni quiz la spiegazione', Object.keys(b.testi).every(k => RI[k]) && Object.values(Q).every(q => q.f));
t('ogni unità ha recupero attivo e quiz', b.dispense[0].unita.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))));
t('unità dei laboratori esistenti', A.tools.every(x => x.units.every(u => b.dispense[0].unita.some(y => y.id === u))));
const qs = Object.values(Q), lung = qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length; t('risposta giusta non riconoscibile dalla lunghezza', lung < qs.length * 0.4, lung + ' su ' + qs.length);
t('posizione della giusta distribuita', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8), [0, 1, 2, 3].map(i => qs.filter(q => q.a === i).length));
/* quiz con numeri: esattamente una opzione soddisfa la regola */
const n = o => parseFloat(o.slice(3).replace('Circa ', '').replace(',', '.')), sola = (k, f) => { const q = Q['b10-Q' + k], v = q.o.map((o, i) => f(n(o), o) ? i : -1).filter(i => i >= 0); t(k, v.length === 1 && v[0] === q.a, v); };
sola('3.2', x => x >= 10 && x <= 15); sola('3.3', x => x === 13.5); sola('3.4', x => x === 10 + 3 * 1.25); sola('3.5', x => x - 15 >= 12 && x - 15 <= 18); const UNI = [16, 20, 25, 30, 35, 40, 45, 50]; sola('4.2', x => x === UNI.find(l => l >= 12 + 15 + 2 + 8 + 3));
const re = c => { const [a, d] = c.split('.').map(Number); return a * d * 10; }; sola('7.1', x => x === re('5.8')); sola('7.2', (x, o) => ['5.8', '6.8', '8.8', '10.9'].includes(o.slice(3)) && re(o.slice(3)) === 640); sola('7.3', x => x === Math.round(640 * 58 / 1000)); t('7.3 numeri', Q['b10-Q7.3'].f.includes(640 * 58 + ' N') && Q['b10-Q7.3'].f.includes(it(800 * 58 / 1000, 1) + ' kN')); t('7.2 numeri', re('6.8') === 480 && re('10.9') === 900); t('1.1 numeri', Q['b10-Q1.1'].f.includes(it(2 / Math.sqrt(3), 3)));
/* tavole */
const ha = (id, ...x) => t(id + ' ' + x.join(' / '), x.every(s => RI[id].includes(s)), x.filter(s => !RI[id].includes(s))), r3 = Math.sqrt(3), cono = D => D / 2 / r3;
let f = 15 + 3 * 1.75; ha('b10-P1.1', '= ' + it(f) + ' mm', '= ' + it(f + 8.5) + ' mm', '⌀ ' + it(12 - 1.75), it(f + 8.5 + cono(10.25), 1) + ' mm', 'da 30 e 90 mm'); t('P1.1 sta', f + 8.5 + cono(10.25) < 45 && 30 - 15 === 1.25 * 12);
f = 11 + 4.5; ha('b10-P1.2', '25 − 11 = 14', '= ' + it(f) + ' mm', '= ' + it(f + 7.6) + ' mm', '⌀ 8,5', 'circa ' + it(cono(8.5), 1) + ' mm'); t('P1.2 lunghezza', UNI.filter(l => l - 14 >= 10 && l - 14 <= 15).join() === '25' && f + 7.6 + cono(8.5) < 40 && 11 - 10 === 1);
const s = 18 + 25 + 3 + 13 + 4; ha('b10-P1.3', '= ' + s + ' mm', '65 mm', it(24 * 2 / r3, 1) + ' mm', '± ' + it(24 / r3 / 2, 1)); t('P1.3 sporge', 65 - (s - 4) === 6); ha('b10-P1.4', '= ' + it(40 - 20 - 2.5 - 10) + ' mm', it(3 * 1.75) + ' mm', '= ' + it(15 + 5.25) + ' mm', it(15 + 5.25 + 8.5) + ' mm'); t('P1.4 sta', 28.75 + cono(10.25) < 50);
ha('ex-DIS-C1-5', '= ' + 12 * 100, '= ' + re('12.9')); ha('b10-RA13', '1000 N/mm²', re('10.9') + ' N/mm²');
console.log('dati_disegno_b10: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
