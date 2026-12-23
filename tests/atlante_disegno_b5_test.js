/* Test dei laboratori del Blocco 5 di disegno: opzioni con una sola vista giusta, errori inseriti davvero sbagliati, scale e linee. */
const S = require('../materie/disegno/core/solidi.js'), P = require('../materie/disegno/core/pezzi.js'), T = require('../materie/disegno/core/tavolo.js'), A = require('../materie/disegno/b5/atlante.js'), K = A._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : JSON.stringify(i).slice(0, 300)); } }
const pezzi = P.tutti.concat(...[1, 2, 3].map(l => Array.from({ length: 15 }, (_, i) => P.casuale(300 + i, l)))).filter(K.senzaCurve);
t('pezzi utili', pezzi.length > 35, pezzi.length);
/* confronto scritto qui: insieme delle linee come testo, indipendente da confronta() */
const testo = R => R.linee.map(l => l.tipo + [l.a, l.b].map(p => p.map(x => (Math.round(x * 100) / 100 + 0).toFixed(1)).join()).sort().join(';')).concat(R.archi.map(c => c.tipo + c.c.map(x => (x + 1e-9).toFixed(1)) + c.r.toFixed(1) + (c.a1 - c.a0).toFixed(1))).sort().join('|');
let quattro = 0;
pezzi.forEach(p => 'ABCDEF'.split('').forEach(v => { const f = K.genRiconosci(p, v); if (!f) return; quattro++; const s = f.map(testo); t(p.id + v + ' giusta', s[0] === testo(K.normale(S.vista(p.solido, v)))); t(p.id + v + ' opzioni diverse', new Set(s).size === 4); }));
t('domande con quattro opzioni', quattro > 150, quattro);
/* lo specchio della vista di fronte ha il contorno della vista da dietro */
pezzi.forEach(p => { const a = K.specchio(S.vista(p.solido, 'A')), f = K.normale(S.vista(p.solido, 'F')); t(p.id + ' specchio: stessa larghezza della vista da dietro', Math.abs(a.box[2] - f.box[2]) < 1e-3); t(p.id + ' doppio specchio', testo(K.specchio(a)) === testo(K.normale(S.vista(p.solido, 'A')))); });
/* errori inseriti: la vista guasta non passa il confronto, e l'errore è di un tipo solo */
const R0 = P.caso(5); let g = { manca: 0, tipo: 0, troppo: 0 };
pezzi.forEach(p => ['A', 'B', 'C'].forEach(v => ['manca', 'tipo', 'troppo'].forEach(k => { const R = S.vista(p.solido, v), z = K.guasta(R, k, R0); if (!z) return; g[k]++; const vero = K.normale(R), c = T.confronta({ linee: vero.linee, archi: vero.archi }, T.soluzione({ linee: z.R.linee, archi: z.R.archi }), { assi: false }), n = { manca: c.mancanti.length, tipo: c.sbagliate.length, troppo: c.troppo.length }; t(p.id + v + ' ' + k, !c.ok && Object.keys(n).every(q => (n[q] > 0) === (q === k)), n); })));
t('errori di ogni tipo', Object.values(g).every(x => x > 50), g);
/* fogli e scale: ricalcolo diretto */
t('formati: ognuno metà del precedente', ['A1', 'A2', 'A3', 'A4'].every((f, i) => { const s = K.FORMATI['A' + i], q = K.FORMATI[f]; return q[0] === s[1] && q[1] === Math.floor(s[0] / 2); }));
t('A0 circa 1 m²', Math.abs(1189 * 841 / 1e6 - 1) < 1e-3); t('zone di disegno (UNI EN ISO 5457)', K.zona('A3').join() === '390,277' && K.zona('A4').join() === '180,277' && K.zona('A2').join() === '564,400');
const num = s => parseFloat(s.replace(',', '.'));
for (let i = 0; i < 300; i++) { const st = {}, e = K.genFoglio('scala', st), z = { A2: [564, 400], A3: [390, 277], A4: [180, 277] }[st.f], sta = s => { const [a, b] = s.split(':').map(Number); return (st.d[0] + st.d[1]) * a / b + 20 <= z[0] && (st.d[2] + st.d[1]) * a / b + 20 <= z[1]; }, val = s => { const [a, b] = s.split(':').map(Number); return a / b; }, giusta = e.opz[e.ok]; t('scala', sta(giusta) && K.SCALE.every(s => !(s[0] / s[1] > val(giusta) + 1e-9) || !sta(s.join(':'))) && new Set(e.opz).size === 4, [st, e.opz, giusta]); }
for (let i = 0; i < 100; i++) { const e = K.genFoglio('misura', {}), s = /scala (\d+):(\d+)/.exec(e.testo), v = num((/lungo ([\d,]+) mm/.exec(e.testo) || /misura ([\d,]+) mm/.exec(e.testo))[1]), dir = /lungo/.test(e.testo.slice(0, 25)); t('misura in scala', Math.abs(e.atteso - (dir ? v * s[1] / s[2] : v * s[2] / s[1])) < 1e-6, e); const f = K.genFoglio('formato', {}); t('formato', f.opz.length === 4 && f.opz[f.ok] === { A1: '594 × 841 mm', A2: '420 × 594 mm', A3: '297 × 420 mm', A4: '210 × 297 mm' }[/A\d/.exec(f.testo)[0]]); }
/* tipi di linea: tabella riscritta a mano dalle slide 28–37 */
const TL = { contorno: '01.2', cresta: '01.2', fondo: '01.1', termine: '01.2', fori: '02.1', asse: '04.1', assifori: '04.1', rottura: '01.1', misura: '01.1', riferimento: '01.1', spianatura: '01.1', bordospian: '01.2', adiacente: '05.1', traccia: '04.2' };
t('gruppi di linee', K.GRUPPI.length === 14 && K.GRUPPI.every(x => TL[x.id] === x.tipo)); t('correzione: tutto giusto', K.correggiLinee(TL).every(x => x.ok)); t('correzione: uno sbagliato', K.correggiLinee({ ...TL, asse: '01.1' }).filter(x => !x.ok).length === 1);
t('strumenti: nome e unità', A.tools.every(x => x.title && x.units.every(u => /^d5-[1-8]$/.test(u))));
console.log('atlante_disegno_b5: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
