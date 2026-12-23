/* Test dei dati del Blocco 9 di disegno: coerenza e ogni numero di quiz, tavole e risposte ricalcolato qui. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b9/dati.js'); require('../materie/disegno/b9/risposte.js');
const A = require('../materie/disegno/b9/atlante.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('KO', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b9'), Q = b.quesiti, RI = b.risposte || {}, giusta = k => Q['b9-Q' + k].o[Q['b9-Q' + k].a].slice(3), it = (x, c) => String(+x.toFixed(c === undefined ? 3 : c)).replace('.', ',');
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni con prefisso e diverse', Object.values(Q).every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('voci con testo o quesito', b.voci.every(v => v.typ === 'q' ? !!Q[v.id] : !!b.testi[v.id])); t('niente testi orfani', Object.keys(Q).concat(Object.keys(b.testi)).every(k => b.voci.some(v => v.id === k)));
t('ogni domanda aperta ha la risposta, ogni quiz la spiegazione', Object.keys(b.testi).every(k => RI[k]) && Object.values(Q).every(q => q.f));
t('ogni unità ha recupero attivo e quiz', b.dispense[0].unita.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))));
t('unità dei laboratori esistenti', A.tools.every(x => x.units.every(u => b.dispense[0].unita.some(y => y.id === u))));
const qs = Object.values(Q), lung = qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length; t('risposta giusta non riconoscibile dalla lunghezza', lung < qs.length * 0.4, lung);
t('posizione della giusta distribuita', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8), [0, 1, 2, 3].map(i => qs.filter(q => q.a === i).length));
/* quiz con numeri */
t('2.3', giusta('2.3') === 3 * 2 + ' mm'); t('3.2', giusta('3.2') === '1,5 mm'); t('3.3', giusta('3.3') === it(16 - 1.226869 * 2) + ' mm' && ['14,701', '13,835'].every(x => Q['b9-Q3.3'].f.includes(x)) && it(16 - 0.649519 * 2) === '14,701' && it(16 - 1.082532 * 2) === '13,835');
t('3.4', giusta('3.4') === String(3 / 1.5)); const d3 = 20 - 1.226869 * 2.5; t('3.6', giusta('3.6') === 'Circa ' + Math.round(Math.PI * d3 * d3 / 4) + ' mm²' && Q['b9-Q3.6'].f.includes(it(d3)) && it(12 - 1.226869 * 1.75) === '9,853');
t('4.2', giusta('4.2') === it(25.4 / 10) + ' mm' && it(25.4 * 0.75) === '19,05'); t('5.2', 24 / 8 === 3 && giusta('5.2').startsWith('Tre')); t('7.2', giusta('7.2') === 16 - 3 + ' mm'); t('8.1', giusta('8.1') === '⌀ ' + it(10 - 1.5)); t('8.2', giusta('8.2') === it(15 + 3 * 1.5 + 7.6) + ' mm');
/* tavole */
const ha = (id, ...x) => t(id + ' ' + x.join(' / '), x.every(s => RI[id].includes(s)), x.filter(s => !RI[id].includes(s))), r3 = Math.sqrt(3);
ha('b9-P1.1', 'distanti ' + 20 * 0.8 + ' mm', 'smusso a 45° di '.replace('s', 'S') + (20 - 16) / 2 + ' mm');
const P = 1.75, Dp = 12 - P, f = 15 + 3 * P, L = f + 8.5; ha('b9-P1.2', it(Dp) + ' mm', '= ' + it(f) + ' mm', '= ' + it(L) + ' mm', it(2 * Dp) + ' mm', it(2 * f) + ' mm', it(2 * L) + ' mm', 'circa ' + it(2 * Dp / 2 / r3, 1) + ' mm'); t('P1.2 sta nella piastra', L + Dp / 2 / r3 < 45);
ha('b9-P1.3', 'cono alto circa ' + it(7 / r3, 0) + ' mm', '45 − 34 − 4 = ' + (45 - 34 - 4) + ' mm'); t('P1.3 testo', b.testi['b9-P1.3'].t.includes('⌀ ' + (16 - 2)) && 34 >= 24 + 9.7);
ha('b9-P1.4', '16 − 3 = 13 mm', '35 − 6 = 29 mm', it(0.8 * 16) + ' mm', it(16 - 1.226869 * 2) + ' mm'); ha('b9-RA4', '0,86603', '0,54127', '0,64952', '1,08253', '0,61343', '1,22687'); const H = r3 / 2; t('coefficienti', [H, 5 * H / 8, 0.75 * H, 10 * H / 8, 17 * H / 24, 17 * H / 12].map(x => x.toFixed(5)).join() === '0.86603,0.54127,0.64952,1.08253,0.61343,1.22687');
ha('b9-D1.2', '9 mm in un giro', '4,5 mm');
console.log('dati_disegno_b9: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
