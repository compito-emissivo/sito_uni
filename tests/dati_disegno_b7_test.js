/* Test dei dati del Blocco 7 di disegno: coerenza, risposte numeriche ricalcolate, tavole a mano ricalcolate dalla geometria dei pezzi. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b7/dati.js'); require('../materie/disegno/b7/risposte.js');
const K = require('../materie/disegno/b7/quote.js'), A = require('../materie/disegno/b7/atlante.js'), S = require('../materie/disegno/core/solidi.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b7'), Q = b.quesiti, RI = b.risposte || {}, UN = [].concat(...b.dispense.map(d => d.unita)), giusta = id => Q[id].o[Q[id].a].slice(3), cerca = s => { const k = Object.keys(Q).filter(k => Q[k].t.includes(s)); if (k.length !== 1) throw new Error(s + ': ' + k.length); return k[0]; }, r = s => giusta(cerca(s));
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni con prefisso e diverse', Object.values(Q).every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('voci con testo o quesito', b.voci.every(v => v.typ === 'q' ? !!Q[v.id] : !!b.testi[v.id]));
t('ogni domanda aperta ha la risposta, ogni quiz la spiegazione', Object.keys(b.testi).every(k => RI[k]) && Object.values(Q).every(q => q.f));
t('ogni unità ha recupero attivo e quiz', UN.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))));
t('unità dei laboratori esistenti', A.tools.every(x => x.units.every(u => UN.some(y => y.id === u))));
const qs = Object.values(Q), lun = qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length; t('risposta giusta non riconoscibile dalla lunghezza', lun < qs.length * 0.4, lun);
t('posizione della giusta distribuita', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8));
/* ricalcoli */
t('scala 1:2', r('Un lato di 60 mm') === 60 / 2 + ' mm, quota 60'); t('inclinazione', r('Cuneo lungo 50') === Math.round((15 - 11) / 50 * 100) + ' %');
t('serie', r('Quattro tratti in serie') === '±' + String(+(4 * 0.1).toFixed(3)).replace('.', ',') + ' mm'); t('parallelo', r('Quote in parallelo') === '±' + String(0.1 + 0.1).replace('.', ',') + ' mm'); t('catena chiusa', 60 + 120 === 180 && r('Albero a due gradini') === '60, 120 e 180');
/* tavole a mano: pezzo, ingombro, numero di quote e valori letti sulle coordinate vere delle facce */
b.voci.filter(v => v.typ === 'p').forEach(v => {
 const nome = v.label.split(' – ')[1], id = [].concat(A._core.LISTA[1], A._core.LISTA[2], A._core.LISTA[3]).find(i => A._core.trova(i).nome === nome), p = A._core.trova(id), tx = b.testi[v.id].t, ri = RI[v.id]; t(v.id + ' ingombro', tx.includes(p.dim.join(' × ') + ' mm')); t(v.id + ' livello', A._core.LISTA[+/livello (\d)/.exec(tx)[1]].includes(id));
 const riga = k => { const z = new RegExp(k + ': (.*)\\.').exec(ri)[1]; return z === 'nessuna' || z === 'nessuno' ? [] : z.split(', '); }, X = [riga('In larghezza'), riga('In profondità'), riga('In altezza')], D = riga('Diametri e raggi');
 t(v.id + ' numero di quote', X.concat([D]).reduce((s, a) => s + a.length, 0) === +/Servono (\d+)/.exec(ri)[1]); t(v.id + ' ingombro mai superato', X.every((a, i) => a.every(x => parseFloat(x.replace(',', '.')) <= p.dim[i])));
 const sup = S.superfici(p.solido), raggi = new Set((p.solido.prim || [p.solido]).filter(q => q.asse).map(q => q.asse.r)); t(v.id + ' raggi veri', D.every(x => { const n = parseFloat(x.replace(/^\d+× /, '').replace(/[⌀R]/g, '').replace(',', '.')); return raggi.has(x.includes('⌀') ? n / 2 : n); }), [D, [...raggi]]);
 X.forEach((a, i) => { const q = new Set(); sup.forEach(s => { if (s.t === 'P' && Math.abs(Math.abs(s.n[i]) - 1) < 1e-9) q.add(Math.round(s.d * Math.sign(s.n[i]) * 100) / 100); }); (p.solido.prim || [p.solido]).forEach(c => { if (c.asse && Math.abs(c.asse.a[i]) < 0.5) q.add(c.asse.c[i]); }); const C = [...q]; t(v.id + ' distanze vere ' + 'XYZ'[i], a.every(x => C.some(m => C.some(n => Math.abs(Math.abs(m - n) - parseFloat(x.replace(',', '.'))) < 0.01))), [a, C]); });
});
console.log('dati_disegno_b7: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
