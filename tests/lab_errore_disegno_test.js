/* Test del laboratorio "Caccia all'errore" (b11/lab_errore.js) e del luogo dell'errore (DisInsiemi.luogo): il punto da cliccare è davvero dove il disegno
 * sbagliato e quello giusto sono diversi, ed è piccolo rispetto al disegno. */
const D = require('../materie/disegno/b11/insiemi.js'), L = require('../materie/disegno/b11/lab_errore.js')._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; if (ko < 30) console.log('FAIL', n, i === undefined ? '' : i); } }
let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
/* punti del disegno presi lungo linee, archi e curve, con il tipo di linea */
function punti(R) {
 const P = [], seg = (a, b, k) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2)); for (let i = 0; i <= n; i++) P.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, k]); }, spez = (p, k) => p.forEach((q, i) => i && seg(p[i - 1], q, k));
 R.linee.forEach(l => seg(l.a, l.b, l.tipo)); R.curve.forEach(c => spez(c.p, c.tipo)); R.fini.forEach(l => spez(l.k === 'l' ? [l.a, l.b] : l.p, 'f')); R.archi.forEach(c => { const n = Math.ceil(c.r * (c.a1 - c.a0) / 0.2) || 1; for (let i = 0; i <= n; i++) { const a = c.a0 + (c.a1 - c.a0) * i / n; P.push([c.c[0] + c.r * Math.cos(a), c.c[1] + c.r * Math.sin(a), c.tipo]); } }); return P;
}
function manca(A, B) { const H = new Set(), g = v => Math.round(v / 0.25); B.forEach(p => H.add(p[2] + g(p[0]) + ',' + g(p[1]))); return A.filter(p => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (H.has(p[2] + (g(p[0]) + i) + ',' + (g(p[1]) + j))) return false; return true; }); }
/* a mano: [caso, punti giusti, punti sbagliati] in mm sul foglio (x, z) */
const MANO = {
 puleggia: [[[[50, 5]], [[20, 40], [-20, 0]]], [[[15, 10]], [[20, 25], [-20, 0]]], [[[20, 14]], [[20, -13], [55, 0]]], [[[41, 15], [41, -15]], [[60, 0], [-20, 0], [20, 40]]], [[[60, 7]], [[-20, 0], [20, 30]]]],
 piastrina: [[[[47, 9]], [[0, 40], [-30, 0]]], [[[43, 18], [20, -25]], [[-30, 0], [20, 0]]], [[[28, 9]], [[43, 18], [-30, 0]]], [[[43, 11.5]], [[43, -18], [20, 40]]], [[[41, 20]], [[-30, 0], [20, 40]]], [[[38, 9]], [[-30, 0], [20, 40]]]],
 cilindro: [[[[38, 50], [-38, 95]], [[75, 50], [0, 10]]], [[[27, 50], [-27, 50]], [[75, 50], [38, 95]]], [[[38, 12]], [[75, 15], [0, 50]]], [[[-38, 85]], [[0, 50], [27, 50]]], [[[38, 95], [-38, 20]], [[75, 20], [0, 85]]]],
 supporto: [[[[45, 50], [-45, 68]], [[0, 68], [0, 15]]], [[[17, 40], [60, 20]], [[45, 50], [0, 68]]], [[[45, 25], [-45, 25]], [[0, 68], [45, 60]]], [[[-45, 58]], [[0, 68], [0, 15]]], [[[45, 40]], [[0, 68], [0, 15]]]],
 rullo: [[[[0, 60], [-85, 60]], [[0, 95], [94, 6]]], [[[38, 48], [0, 80]], [[0, 60], [94, 6]]], [[[74, 45], [-74, 75]], [[0, 60], [0, 95]]]],
 ruota: [[[[0, 50], [-40, 50]], [[0, 107], [0, 90]]], [[[0, 61], [0, 80]], [[0, 107], [0, 50]]], [[[36.6, 60]], [[0, 107], [0, 80], [-40, 50]]]]
};
let casi = 0;
D.elenco.forEach(I => {
 const PG = punti(D.sezione(I)), M = D.mappa(I), B = D.box(I), C = D.CASI[I.id]; t(I.id + ': punti a mano per ogni caso', MANO[I.id].length === C.length);
 C.forEach((c, k) => {
  casi++; const n = I.id + ' ' + k + ' ' + c[0], R = D.luogo(I, c), PW = punti(D.conErrore(I, c)), d = manca(PG, PW).concat(manca(PW, PG)), dentro = d.filter(p => D.nelLuogo(R, M, p[0], p[1], 1.5)).length; let a = 0, tot = 0;
  t(n + ': il luogo esiste', R.ids.length + R.box.length > 0 && R.ids.every(id => D.pezzo(I, id)) && R.box.every(b => b.length === 4 && b.every(isFinite) && b[2] > b[0] && b[3] > b[1]));
  /* quando la sede è più lunga si spostano anche rosetta, dado e viti: le differenze sono pure più in là */
  t(n + ': dove i disegni sono diversi', c[0] === 'corta' ? dentro > d.length * 0.25 : dentro === d.length, dentro + ' di ' + d.length);
  for (let x = B[0] + 0.5; x < B[2]; x++) for (let z = B[1] + 0.5; z < B[3]; z++) { tot++; if (D.nelLuogo(R, M, x, z, 0)) a++; } t(n + ': posto piccolo', a > 0 && a / tot < 0.51, a / tot);
  MANO[I.id][k][0].forEach(p => t(n + ': accetta ' + p, D.nelLuogo(R, M, p[0], p[1], 1.5))); MANO[I.id][k][1].forEach(p => t(n + ': rifiuta ' + p, !D.nelLuogo(R, M, p[0], p[1], 1.5)));
  for (let j = 0; j < 20; j++) { const e = L.genErrore(rnd, I.id, k), o = L.perche(e); t(n + ': perché', o.length >= 3 && o.indexOf('nessuno') < 0 && o.filter(x => x === c[0]).length === 1 && o.every(x => D.FRASI[x]) && e.perche === c[2]); }
  const z = D.zone(M), sv = L.segno({ I, c, luogo: R }, z, '#c2255c'); t(n + ': segno', /<(path|rect)/.test(sv) && !/undefined|NaN/.test(sv));
 });
});
const Q = L.mazzo('', rnd); t('ogni disegno una volta', Q.length === casi + 6 && new Set(Q.map(String)).size === Q.length); D.elenco.forEach(I => t('mazzo di ' + I.id, L.mazzo(I.id, rnd).every(x => x[0] === I.id) && L.mazzo(I.id, rnd).length === D.CASI[I.id].length + 1));
t('controlli', L.CONTROLLI.length === 8);
console.log('lab_errore_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
