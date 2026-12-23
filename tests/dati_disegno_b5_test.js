/* Test dei dati del Blocco 5 di disegno: coerenza, formati e scale ricalcolati, numeri delle tavole a mano ricalcolati dal motore. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b5/dati.js'); require('../materie/disegno/b5/risposte.js');
const S = require('../materie/disegno/core/solidi.js'), P = require('../materie/disegno/core/pezzi.js'), A = require('../materie/disegno/b5/atlante.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b5'), Q = b.quesiti, RI = b.risposte || {}, giusta = id => Q[id].o[Q[id].a].slice(3), cerca = s => Object.keys(Q).find(k => Q[k].t.includes(s));
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni con prefisso e diverse', Object.values(Q).every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('voci con testo o quesito', b.voci.every(v => v.typ === 'q' ? !!Q[v.id] : !!b.testi[v.id]));
t('ogni domanda aperta ha la risposta, ogni quiz la spiegazione', Object.keys(b.testi).every(k => RI[k]) && Object.values(Q).every(q => q.f));
t('ogni unità ha recupero attivo e quiz', b.dispense[0].unita.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))));
t('unità dei laboratori esistenti', A.tools.every(x => x.units.every(u => b.dispense[0].unita.some(y => y.id === u))));
const qs = Object.values(Q); t('risposta giusta non riconoscibile dalla lunghezza', qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length < qs.length * 0.4, qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length);
t('posizione della giusta distribuita', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8), [0, 1, 2, 3].map(i => qs.filter(q => q.a === i).length));
/* ricalcoli */
let L = [841, 1189]; for (let i = 0; i < 3; i++) L = [Math.floor(L[1] / 2), L[0]]; t('A3', giusta(cerca('A3 rifilato')) === L.join(' × ') + ' mm', L); t('A4 da A0', giusta(cerca('Quanti fogli A4')) === String(2 ** 4));
t('scala 1:2', giusta(cerca('Uno spigolo di 80 mm')) === 80 / 2 + ' mm sul foglio, quota 80'); t('cartiglio', giusta(cerca('largo il cartiglio')) === 210 - 20 + ' mm'); t('asse gruppo 0,7', giusta(cerca('Gruppo di linee 0,7')) === String(0.7 / 2).replace('.', ',') + ' mm');
/* tavole a mano */
b.voci.filter(v => v.typ === 'p').forEach(v => { const nome = v.label.split(' – ')[1], p = P.tutti.find(x => x.nome === nome); t(v.id + ' pezzo', !!p); const tx = b.testi[v.id].t; t(v.id + ' misure e livello', tx.includes(p.dim.join(' × ') + ' mm') && tx.includes('livello ' + p.liv));
 ['A', 'B', 'C'].forEach((k, i) => { const riga = RI[v.id].split('\n')[1 + i], R = S.vista(p.solido, k), m = /ingombro (\d+) × (\d+) mm, (\d+|nessun) tratt\S+ nascost\S+, (\d+|nessun) ass/.exec(riga), n = s => s === 'nessun' ? 0 : +s, d = p.dim, E = [[d[0], d[2]], [d[0], d[1]], [d[1], d[2]]][i]; t(v.id + ' vista ' + k, m && +m[1] === E[0] && +m[2] === E[1] && n(m[3]) === [...R.linee, ...R.archi, ...R.curve].filter(x => x.tipo === 'n').length && n(m[4]) === R.assi.length, riga); }); });
console.log('dati_disegno_b5: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
