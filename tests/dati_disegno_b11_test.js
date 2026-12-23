/* Test dei dati del Blocco 11 di disegno: coerenza, conti delle catene di quote rifatti a mano, ingombri e controlli delle tavole ricalcolati sui solidi. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b11/dati.js'); require('../materie/disegno/b11/risposte.js');
const D = require('../materie/disegno/b11/insiemi.js'), A = require('../materie/disegno/b11/atlante.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b11'), Q = b.quesiti, RI = b.risposte || {}, qs = Object.values(Q), U = b.dispense[0].unita;
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni con prefisso e diverse', qs.every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('voci con testo o quesito', b.voci.every(v => v.typ === 'q' ? !!Q[v.id] : !!b.testi[v.id]));
t('risposte e spiegazioni', Object.keys(b.testi).every(k => RI[k]) && qs.every(q => q.f));
t('ogni unità ha recupero attivo e quiz', U.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))), U.filter(u => !['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))).map(u => u.id));
t('unità dei laboratori', A.tools.every(x => x.units.every(u => U.some(y => y.id === u))));
const lunghe = qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length; t('lunghezza della giusta', lunghe < qs.length * 0.4, lunghe);
t('posizione della giusta', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8));
/* pagine citate: non oltre la lunghezza dei PDF (slide 5: 117, slide 6: 90, slide 8: 77) */
const MAX = { 5: 117, 6: 90, 8: 77 }; t('pagine', b.voci.concat(U.map(u => ({ pg: u.rif }))).every(v => (v.pg.match(/slide \d+ p\. [\d–, ]+/g) || []).every(x => { const n = x.match(/\d+/g).map(Number); return n.slice(1).every(k => k >= 1 && k <= MAX[n[0]]); })));
/* conti dei quiz */
const giusta = s => { const q = qs.find(x => x.t.includes(s)); return q.o[q.a].slice(3); }, c = x => String(Math.round(x * 1000) / 1000).replace('.', ',');
t('quattro quote', giusta('quattro quote') === '± ' + c(4 * 0.1) + ' mm'); t('gioco minimo', giusta('gioco minimo?') === c(50 - 45 - 2 * 2.3 - (0.1 + 0.1 + 2 * 0.05)) + ' mm'); t('foro cieco', giusta('Vite lunga 30') === (20 - (30 - 15 - 2)) + ' mm');
t('Esercitazione 7', RI['b11-P2.2'].includes('= ' + (8 - 2 + 10 - 4 + 88 - 4 + 10 + 24) + ' mm') && RI['b11-P2.3'].includes('= ' + (120 - 2 * (5 + 10) + 2 * 3) + ' mm') && RI['b11-P2.3'].includes('da ' + c(96 - 0.1 - 6 * 0.05) + ' a ' + c(96 + 0.4)));
/* tavole a mano */
D.elenco.forEach((I, i) => { const id = 'b11-P1.' + (i + 1), r = RI[id], x = b.testi[id].t; let B = [1e9, 1e9, -1e9, -1e9]; I.pezzi.forEach(p => D.solidi(I, p).forEach(s => { B = [Math.min(B[0], s.box[0][0]), Math.min(B[1], s.box[0][2]), Math.max(B[2], s.box[1][0]), Math.max(B[3], s.box[1][2])]; }));
 t(id + ' nome', x.includes(I.nome)); t(id + ' ingombro', r.includes(c(Math.round((B[2] - B[0]) * 100) / 100) + ' × ' + c(Math.round((B[3] - B[1]) * 100) / 100) + ' mm'), B); t(id + ' distinta', r.includes(I.pezzi.length + ' posizioni, ' + I.pezzi.reduce((a, p) => a + p.copie.length, 0) + ' pezzi')); });
/* numeri dei controlli, misurati sui solidi */
const s = (i, p, k) => D.solidi(D.trova(i), D.pezzo(D.trova(i), p))[k || 0], lungo = (q, o, d, L) => { let n = 0; for (let h = 0.005; h < L; h += 0.01) if (q.dentro(o.map((v, i) => v + d[i] * h))) n++; return n / 100; }, vic = (a, z) => Math.abs(a - z) < 0.03;
t('puleggia: sporgenza', vic(s('puleggia', 'rosetta').box[0][0] - 38, 2) && s('puleggia', 'albero').dentro([37.9, 0, 10.9]) && !s('puleggia', 'albero').dentro([38.1, 0, 10.9]));
t('puleggia: gioco sopra la linguetta', vic(14.3 - s('puleggia', 'linguetta').box[1][2], 0.8) && !s('puleggia', 'puleggia').dentro([20, 0, 14.2]) && s('puleggia', 'puleggia').dentro([20, 0, 14.4]));
t('piastrina: 1 mm e 10 mm', vic(s('piastrina', 'piastrina').box[0][0] - s('piastrina', 'albero').box[1][0], 1) && vic(s('piastrina', 'albero').box[1][0] - s('piastrina', 'vite').box[0][0], 10));
t('cilindro: 10 e 4,8', vic(25 - s('cilindro', 'prigioniero').box[0][2], 10) && vic(s('cilindro', 'prigioniero').box[1][2] - s('cilindro', 'dado').box[1][2], 4.8));
t('supporto: 15', vic(45 - s('supporto', 'vite').box[0][2], 15)); t('ruota: 7 e 48', vic(s('ruota', 'perno').box[1][0] - s('ruota', 'forcella').box[1][0], 7) && vic(lungo(s('ruota', 'forcella'), [-40, 0, 65], [1, 0, 0], 80), 24));
/* misure scritte nei testi delle tavole: diametri provati un decimo dentro e un decimo fuori */
const diam = (i, p, P, e, d, est) => { const q = s(i, p), r = d / 2, D1 = P.map((v, k) => v + e[k] * (r - 0.05)), D2 = P.map((v, k) => v + e[k] * (r + 0.05)); return q.dentro(D1) === est && q.dentro(D2) === !est; }, Y = [0, 1, 0], T = id => b.testi[id].t;
[['puleggia', 'albero', [-20, 0, 0], 32, 1, 1], ['puleggia', 'puleggia', [38, 0, 0], 44, 1, 1], ['puleggia', 'puleggia', [10, 0, 0], 96, 1, 1], ['puleggia', 'puleggia', [10, 0, 0], 22, 0, 1], ['piastrina', 'albero', [20, 0, 0], 30, 1, 2], ['piastrina', 'puleggia', [38, 0, 0], 54, 1, 2], ['piastrina', 'puleggia', [10, 0, 0], 104, 1, 2], ['piastrina', 'piastrina', [42, 0, 0], 44, 1, 2], ['cilindro', 'cilindro', [0, 0, 50], 60, 1, 3], ['cilindro', 'cilindro', [0, 0, 50], 48, 0, 3], ['cilindro', 'coperchio', [0, 0, 78], 48, 1, 3], ['cilindro', 'coperchio', [0, 0, 85], 24, 0, 3], ['cilindro', 'coperchio', [38, 0, 85], 6.6, 0, 3], ['supporto', 'coperchio', [45, 0, 55], 11, 0, 4], ['rullo', 'rullo', [0, 0, 60], 52, 1, 5], ['rullo', 'rullo', [0, 0, 60], 34, 0, 5], ['rullo', 'rullo', [-45, 0, 60], 84, 1, 5], ['rullo', 'rullo', [-45, 0, 60], 28, 0, 5], ['ruota', 'ruota', [-10, 0, 50], 88, 1, 6], ['ruota', 'ruota', [-18, 0, 50], 40, 1, 6], ['ruota', 'bronzina', [0, 0, 50], 26, 1, 6], ['ruota', 'perno', [0, 0, 50], 18, 1, 6], ['ruota', 'perno', [36.5, 0, 50], 17, 1, 6]].forEach(x => { t('⌀ ' + x.slice(0, 4), diam(x[0], x[1], x[2], Y, x[3], !!x[4])); t('⌀ scritto ' + x[3], T('b11-P1.' + x[5]).includes('⌀' + c(x[3])), x); });
console.log('dati_disegno_b11: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
