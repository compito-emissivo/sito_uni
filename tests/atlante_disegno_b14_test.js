/* Test di linguette e chiavette: tabelle, contatti e giochi misurati sui solidi, figure, errori. */
const C = require('../materie/disegno/b14/caletta.js'), D = require('../materie/disegno/b11/insiemi.js'), A = require('../materie/disegno/b14/atlante.js'), K = A._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, vic = (a, b) => Math.abs(a - b) < 0.02;
/* tabelle: intervalli attaccati, gioco sempre piccolo e positivo, chiavetta senza gioco oltre il decimo (t1 + t2 < h: è un cuneo) */
C.LING.forEach((r, i) => { if (i) t('intervalli', r[0] === C.LING[i - 1][1]); const g = r[6] + r[7] - r[3]; t('gioco linguetta ' + r[2], g > 0.15 && g < 0.45, g); t('chiavetta ' + r[2], r[6] + r[8] - r[3] <= 0 && r[6] + r[8] - r[3] > -0.75, r[6] + r[8] - r[3]); });
C.DISCO.forEach((r, i) => { if (i) t('intervalli disco', r[0] === C.DISCO[i - 1][1]); const g = r[5] + r[6] - r[3]; t('gioco disco ' + r[2] + 'x' + r[3], g > 0.1 && g < 0.45, g); t('meno di mezzo disco', r[3] <= r[4] / 2); });
[[22, 6, 6], [23, 8, 7], [30, 8, 7], [31, 10, 8], [58, 16, 10], [12, 4, 4]].forEach(x => { const q = C.linguetta(x[0]); t('⌀' + x[0], q.b === x[1] && q.h === x[2]); }); t('esempio del libro ⌀27', C.disco(27).b === 6 && C.disco(27).h === 10 && C.disco(27).t1 === 7.5);
t('lunghezza', C.lunghezza(C.linguetta(28), 45, 2) === 40 && C.lunghezza(C.linguetta(28), 44, 2) === 40 && C.lunghezza(C.linguetta(28), 43, 2) === 36);
/* misura lungo una semiretta: ingressi e uscite */
function zmax(q, x, y, a, b) { for (let z = b; z > a; z -= 0.005) if (q.dentro([x, y, z])) return z; return null; } function zmin(q, x, y, a, b) { for (let z = a; z < b; z += 0.005) if (q.dentro([x, y, z])) return z; return null; }
for (let k = 0; k < 40; k++) { const e = K.genScegli(rnd), I = K.gruppoDi(e), p = I.p, [al, li, mo] = I.pezzi.map(z => D.solidi(I, z)[0]), x = p.x0 + p.L / 2;
 t('sede ' + k, e.f === 'disco' || (C.LUNGHE.includes(e.L) && e.L <= e.Lm - 4 && e.L >= e.q.Lmin)); t('sta nel mozzo ' + k, p.x0 >= 1.9 && p.x0 + p.L <= e.Lm - 1.9, [p.x0, p.L, e.Lm]);
 t('t1 ' + k, vic(e.d / 2 - zmax(al, x, 0, 0, e.d), e.t1)); t('quota mozzo ' + k, vic(zmin(mo, x, 0, e.d / 4, 2 * e.d) + e.d / 2, e.mz)); t('gioco ' + k, vic(zmin(mo, x, 0, e.d / 4, 2 * e.d) - zmax(li, x, 0, 0, 2 * e.d), e.gioco)); }
/* contatti nel confronto: dove c'è scritto gioco la geometria lo mostra, altrove no */
Object.keys(K.TIPI).forEach(k => { const I = C.gruppo(Object.assign({}, K.COP, K.TIPI[k].p)), p = I.p, [al, li, mo] = I.pezzi.map(z => D.solidi(I, z)[0]), x = p.x0 + p.L / 2, top = zmax(li, x, 0, 0, 60), sopra = zmin(mo, x, 0, top - 0.02, 60) - top; let yl = 0, ym = 0; const z = p.d / 2 + 1; while (li.dentro([x, yl, z])) yl += 0.01; while (!mo.dentro([x, ym, z])) ym += 0.01;
 t(k + ' sopra', K.TIPI[k].gioco === 'sopra' ? sopra > 0.5 : sopra < 0.05, sopra); t(k + ' fianchi', K.TIPI[k].gioco === 'sopra' ? ym - yl < 0.05 : ym - yl > 0.4, ym - yl); t(k + ' sotto', zmin(li, x, 0, 0, 40) - zmax(al, x, 0, 0, 40) < 0.05);
 for (let n = 0; n < 4000; n++) { const P = [p.Lm * rnd(), 30 * (rnd() - 0.5), 40 * rnd()], c = [al, li, mo].filter(q => q.dentro(P)).length; if (c > 1) { t(k + ' compenetrazione', false, P); break; } } });
for (let i = 0; i < 60; i++) { const q = K.genConfronta(rnd); t('confronta', new Set(q.o).size === 4 && q.ok >= 0); const v = K.genVista(rnd), f = v.fig.map(K.disegno); t('vista', f.length === 4 && new Set(f).size === 4 && v.ok >= 0 && v.per[v.ok].length > 20); const e = K.genErrore(rnd); t('errore', e.o.length === 4 && new Set(e.o).size === 4 && e.o[e.ok] === e.k); }
const giusto = JSON.stringify(K.figErrore('nessuno')); Object.keys(K.ERR).forEach(k => t('errore visibile ' + k, k === 'nessuno' || JSON.stringify(K.figErrore(k)) !== giusto));
t('figure con quote', K.figScegli(K.genScegli(rnd)).every(f => f[1].indexOf('NaN') < 0));
console.log('atlante_disegno_b14: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
