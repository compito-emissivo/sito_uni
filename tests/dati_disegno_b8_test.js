/* Test dei dati del Blocco 8 di disegno: coerenza, risposte numeriche ricalcolate, numeri delle tavole a mano ricalcolati. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b8/dati.js'); require('../materie/disegno/b8/risposte.js');
const A = require('../materie/disegno/b8/atlante.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b8'), Q = b.quesiti, RI = b.risposte || {}, UN = [].concat(...b.dispense.map(d => d.unita)), giusta = id => Q[id].o[Q[id].a].slice(3), cerca = s => { const k = Object.keys(Q).filter(k => Q[k].t.includes(s)); if (k.length !== 1) throw new Error(s + ': ' + k.length); return k[0]; }, r = s => giusta(cerca(s));
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni con prefisso e diverse', Object.values(Q).every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('voci con testo o quesito', b.voci.every(v => v.typ === 'q' ? !!Q[v.id] : !!b.testi[v.id]));
t('ogni domanda aperta ha la risposta, ogni quiz la spiegazione', Object.keys(b.testi).every(k => RI[k]) && Object.values(Q).every(q => q.f));
t('ogni unità ha recupero attivo e quiz', UN.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))));
t('unità dei laboratori esistenti', A.tools.every(x => x.units.every(u => UN.some(y => y.id === u))));
const qs = Object.values(Q), lun = qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length; t('risposta giusta non riconoscibile dalla lunghezza', lun < qs.length * 0.4, lun);
t('posizione della giusta distribuita', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8));
/* ricalcoli */
const v1 = x => String(Math.round(x * 1000) / 1000).replace('.', ',');
{ const max = 45.1 - 14.9, min = 44.9 - 15.1; t('cava per differenza', r('45 ± 0,1 e 15 ± 0,1') === v1((max + min) / 2) + ' ± ' + v1((max - min) / 2)); }
t('catena 15-30-20', 15 + 30 + 20 === 65 && r('Un pezzo ha quote 15, 30 e 20') === 'Il 15 oppure il 20'); t('foro allargato', Q[cerca('Un foro ⌀10 profondo 40')].f.includes('25') && 40 - 15 === 25);
t('fori simmetrici', r('Piastra larga 80') === (80 - 40) / 2 + ' dal bordo e 40 di interasse'); t('foro dal bordo', r('Un foro ⌀12') === 14 + 12 / 2 + ' mm'); t('passate', r('Da ⌀40 a ⌀34') === String((40 - 34) / 2 / 1)); t('cava a candela', r('Fresa a candela ⌀8') === 24 + 8 + ' mm'); t('trafilatura a volume costante', r('Un filo ⌀4') === 'Diventa lungo ' + (4 * 4) / (2 * 2) + ' volte');
/* rugosità: tabella riscritta a mano dalla slide 9, p. 90 (in µm) */
const RA = { Tornitura: [1.6, 3.2], Alesatura: [0.8, 1.6], Rettifica: [0.4, 0.8], Levigatura: [0.1, 0.2], Superfinitura: [0.025, 0.05], Lucidatura: [0.025, 0.05] }, cp = k => RA[k].map(v1).join('–');
t('Ra rettifica', r('normale rettifica') === cp('Rettifica') + ' µm'); t('Ra 0,03', r('Ra 0,03') === 'Lucidatura' && ['Rettifica', 'Alesatura', 'Tornitura'].every(k => 0.03 < RA[k][0])); t('Ra nella risposta', ['Tornitura', 'Alesatura', 'Rettifica', 'Levigatura', 'Lucidatura'].every(k => RI['b8-RA13'].includes(k.toLowerCase() + ' ' + cp(k))));
/* tavole a mano */
const P = n => [b.testi['b8-P1.' + n].t, RI['b8-P1.' + n]], ha = (n, ...x) => x.forEach(s => t('tavola ' + n + ': ' + s, P(n)[1].includes(s), P(n)[1]));
ha(1, '⌀40 lungo ' + (100 - 60), '⌀32 lungo ' + (60 - 25), 'di cui ' + (25 - 4) + ' fuori dalla gola', '⌀32 per 60', '⌀24 per 25', 'gola 4 × ⌀21');
{ const l = [...P(2)[0].matchAll(/lungo (\d+)/g)].map(x => +x[1]), tot = l.reduce((a, c) => a + c, 0); t('tavola 2: cinque tratti', l.length === 5);
 ha(2, 'sinistra: ' + l[0] + ' e ' + (l[0] + l[1]) + '.', 'destra: ' + l[4] + ' e ' + (l[4] + l[3]) + '.', 'totale: ' + tot, tot + ' − ' + (l[0] + l[1]) + ' − ' + (l[3] + l[4]) + ' = ' + l[2]);
 /* lunghezze da calcolare: in serie il totale e i due gradini più lunghi; da sinistra i due gradini di destra */ ha(2, 'serie l\'operatore dovrebbe calcolare 3', 'tutte da sinistra 2'); }
ha(3, Math.sqrt(25 * 25 - 20 * 20) + ' mm oltre il centro', 'Lunghezza totale ' + (30 + 15), '28 − 5 = ' + (28 - 5)); ha(4, '12 − 4 = ' + (12 - 8 / 2), '24 + 8 = ' + (24 + 8), 'finisce a ' + (12 + 24 + 4), '30 − 4 = ' + (30 - 4)); ha(5, 'il gioco è 12 − 10 = ' + (12 - 10), 'il ' + (65 - 15 - 30) + ' a destra', 'l\'altro ' + (50 - 10 - 30)); ha(6, '(130 − 100)/2 = ' + (130 - 100) / 2, 'finiscono a ' + (30 + 20) + ' e ' + (80 + 20), 'restano ' + (80 - 50) + ' mm', '15 − 6 = ' + (15 - 6));
console.log('dati_disegno_b8: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
