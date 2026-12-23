/* Test dei dati del Blocco 4 di disegno: coerenza e numeri di domande e tavole ricalcolati qui, senza il codice dei laboratori. */
global.SITO = undefined;
require('../js/core/registro.js'); require('../materie/disegno/materia.js'); require('../materie/disegno/b4/dati.js'); require('../materie/disegno/b4/risposte.js');
const A = require('../materie/disegno/b4/atlante.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
const b = SITO.byMateria.disegno.blocchi.find(x => x.id === 'b4'), Q = b.quesiti, RI = b.risposte, qs = Object.values(Q), { sqrt, cos, sin, hypot, PI } = Math, C30 = cos(PI / 6), q2 = Math.SQRT1_2;
const f = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ',');
const quale = s => { const k = Object.keys(Q).filter(k => Q[k].t.includes(s)); return k.length === 1 ? Q[k[0]] : { o: ['a) trovate ' + k.length], a: 0, f: '' }; }, giusta = s => { const q = quale(s); return q.o[q.a].slice(3); };
t('controlli di coerenza', !SITO.controlla().length, SITO.controlla().join(' | '));
t('opzioni con prefisso e diverse', qs.every(q => q.o.length === 4 && q.o.every((o, i) => o.startsWith('abcd'[i] + ') ')) && new Set(q.o.map(o => o.slice(3))).size === 4));
t('voci con testo o quesito', b.voci.every(v => v.typ === 'q' ? !!Q[v.id] : !!b.testi[v.id])); t('risposte e spiegazioni', Object.keys(b.testi).every(k => RI[k]) && qs.every(q => q.f));
t('ogni unità ha recupero attivo e quiz', b.dispense[0].unita.every(u => ['ra', 'q'].every(y => b.voci.some(v => v.u === u.id && v.typ === y))));
t('unità dei laboratori', A.tools.every(x => x.units.every(u => b.dispense[0].unita.some(y => y.id === u))));
t('giusta non riconoscibile dalla lunghezza', qs.filter(q => q.o.every((o, i) => i === q.a || o.length < q.o[q.a].length)).length < qs.length * 0.4); t('posizioni distribuite', [0, 1, 2, 3].every(i => qs.filter(q => q.a === i).length >= qs.length / 8));
t('spiegazioni senza lettere delle opzioni', qs.every(q => !/\b[a-d]\)/.test(q.f)));
/* quiz con numeri */
[['30° con la direzione', f(sin(PI / 6))], ['0,9 e 0,8', f(sqrt(2 - 0.81 - 0.64), 3)], ['più grande un\'isometrica', f(sqrt(1.5), 2) + ' volte'], ['quanto è alto in tutto', 50 + 100 * sin(PI / 6) + ' mm'], ['spigolo di 80 mm', 80 / 2 + ' mm'], ['Cerchio ⌀40', f(40 * C30) + ' mm'], ['Cerchio ⌀50', f(50 * sqrt(1.5)) + ' mm'], ['blocco 60 × 40 × 30', f(60 + 20 * q2) + ' mm'], ['spigolo verticale di 45', 45 * 2 / 3 + ' mm']].forEach(([s, r]) => t(s, giusta(s) === r, [giusta(s), r]));
{ const m = 360 * 60 - (114 * 60 + 46) - (106 * 60 + 59); t('terzo angolo della trimetrica', giusta('7 : 6 : 8') === Math.floor(m / 60) + '°' + m % 60 + '\'', giusta('7 : 6 : 8')); }
{ const r = giusta('Quale terna').split(', ').map(x => +x.replace(',', '.')); t('dimetrica: due uguali e somma dei quadrati 2', r[0] === r[2] && r[0] !== r[1] && Math.abs(r.reduce((s, x) => s + x * x, 0) - 2) < 0.003, r); }
t('smusso in isometrica', quale('Smusso 20 × 20').f.includes('20 oppure ' + f(40 * C30)));
/* tavole */
const ha = (id, ...n) => n.forEach(x => t(id + ' contiene ' + x, new RegExp('(^|[^\\d,])' + x + '(?!\\d|,\\d)').test(RI[id].replace(/\.(?=\s|$)/g, '')), RI[id]));
const iso = X => [(X[0] + X[1]) * C30, X[2] + (X[1] - X[0]) / 2], cav = X => [X[0] + X[1] / 2 * q2, X[2] + X[1] / 2 * q2], d = (F, a, b) => { const p = F(a), q = F(b); return hypot(p[0] - q[0], p[1] - q[1]); };
/* ingombro del disegno: massimo e minimo sui punti dati, cerchi compresi (centro, raggio; orizzontali = asse Z, oppure asse Y) */
const cer = (c, r, k) => Array.from({ length: 3600 }, (_, i) => { const a = i * PI / 1800; return k === 'y' ? [c[0] + r * cos(a), c[1], c[2] + r * sin(a)] : [c[0] + r * cos(a), c[1] + r * sin(a), c[2]]; });
const ing = (id, F, pts) => { const P = pts.map(F), w = i => Math.max(...P.map(p => p[i])) - Math.min(...P.map(p => p[i])); t(id + ' ingombro', RI[id].includes(f(w(0)) + ' × ' + f(w(1)) + ' mm'), [f(w(0)), f(w(1)), RI[id].slice(0, 80)]); };
const prof = [[0, 0], [100, 0], [100, 20], [75, 50], [25, 50], [0, 20]]; ing('b4-P1.1', iso, [0, 120].flatMap(x => prof.map(p => [x, ...p]))); ha('b4-P1.1', f(hypot(25, 30)), f(d(iso, [0, 100, 20], [0, 75, 50])), f(d(iso, [0, 0, 20], [0, 25, 50])));
ing('b4-P1.2', iso, [0, 15].flatMap(z => [[0, 0], [120, 0], [140, 20], [140, 60], [120, 80], [0, 80]].map(p => [...p, z])).concat([[0, 80, 45], [60, 80, 45], [60, 68, 45], [0, 30, 45], [12, 30, 45]])); ha('b4-P1.2', f(40 * C30), f(40 / 2 / sqrt(3)), f(d(iso, [120, 0, 15], [140, 20, 15])), d(iso, [140, 60, 15], [120, 80, 15]).toFixed(0));
ing('b4-P1.3', iso, [0, 90].flatMap(y => [[0, 0], [60, 0], [60, 12], [12, 110], [0, 110]].map(p => [p[0], y, p[1]]))); ha('b4-P1.3', f(hypot(48, 98)), f(d(iso, [60, 0, 12], [12, 0, 110])), f(15 * sqrt(1.5)), f(15 * q2), f(16 * sqrt(1.5)), f(16 * q2));
/* assi dell'ellisse di un cerchio orizzontale in cavaliera: autovalori di [[1 + c², c²], [c², c²]] con c = 0,5·cos 45° */
const c2 = 1 / 8, tr = 1 + 2 * c2, de = c2, M = sqrt((tr + sqrt(tr * tr - 4 * de)) / 2), m = sqrt((tr - sqrt(tr * tr - 4 * de)) / 2), tilt = 0.5 * Math.atan2(2 * c2, 1) * 180 / PI; t('inclinazione 7°', Math.round(tilt) === 7, tilt);
{ const L = 40 / sqrt(3), E = [0, 1, 2, 3, 4, 5].map(i => [L + L * cos(i * PI / 3), 20 + L * sin(i * PI / 3)]); ing('b4-P1.4', cav, [25, 40].flatMap(z => E.map(p => [...p, z])).concat(cer([L, 20, 0], 18), cer([L, 20, 25], 18), cer([L, 20, 80], 15))); ha('b4-P1.4', f(L), f(36 * M), f(36 * m), f(30 * M), f(30 * m), f(20 * M), f(20 * m)); }
ing('b4-P1.5', iso, [0, 40].flatMap(y => [[0, y, 0], [0, y, 50], [25, y, 0], [25, y, 50], [55, y, 10], [55, y, 40], ...cer([55, y, 25], 15, 'y')].filter(p => p[0] <= 25 || p[0] >= 55))); ha('b4-P1.5', f(30 * sqrt(1.5)), f(30 * q2), f(10 * sqrt(1.5)), f(10 * q2));
ing('b4-P1.6', cav, [[0, 0, 0], [80, 0, 0], [80, 50, 15], [0, 50, 15], [0, 0, 15], [80, 50, 0], [20, 40, 45], [60, 40, 45], [20, 10, 45], [60, 10, 45]]); ha('b4-P1.6', 25, 15, f(10 * M), f(10 * m)); ing('b4-P1.7', iso, [0, 60].flatMap(x => [0, 60].flatMap(y => [0, 45].map(z => [x, y, z])))); ha('b4-P1.7', f(120 * C30), 105);
ing('ex-2025-1', cav, [0, 50].flatMap(z => cer([30, 30, z], 30)).concat([0, 20].flatMap(z => cer([170, 30, z], 20)))); ha('ex-2025-1', 140, f(60 * M), f(60 * m), f(40 * M), f(40 * m), f(35 * M), f(35 * m), f(20 * M), f(20 * m), f(40 - 17.5));
{ const id = Object.keys(b.testi).find(k => b.testi[k].t.includes('Quanto sbaglia l\'ovale')), D = 60, oM = 2 * (D / 2 / sqrt(3) + D * sqrt(3) / 6), om = 2 * (D * C30 - D / 2), eM = D * sqrt(1.5), em = D * q2; ha(id, f(oM), f(om), f(eM), f(em), f(eM - oM), f(om - em)); }
{ const x = Object.keys(RI).find(k => RI[k].includes('1/0,816')); t('1,22', x && f(1 / sqrt(2 / 3), 2) === '1,22'); }
A._core.TAVOLE.forEach(x => { const id = x.voce.startsWith('ex') ? x.voce : 'b4-' + x.voce; t(id + ' consegna', b.testi[id] && b.testi[id].t.includes(A._core.consegna(x))); });
console.log('dati_disegno_b4: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
