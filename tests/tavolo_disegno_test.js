/* Test del Tavolo da disegno: il confronto accetta la soluzione comunque spezzata e riconosce ogni errore inserito apposta. */
const S = require('../materie/disegno/core/solidi.js'), P = require('../materie/disegno/core/pezzi.js'), F = require('../materie/disegno/core/foglio.js'), T = require('../materie/disegno/core/tavolo.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : JSON.stringify(i).slice(0, 300)); } }
const R0 = P.caso(99), len = e => e.k === 'l' ? Math.hypot(e.a[0] - e.b[0], e.a[1] - e.b[1]) : e.r * (e.a1 - e.a0);
/* spezza e rovescia le linee a caso */
function spezza(D) { const o = []; D.forEach(e => { if (e.k !== 'l') { const m = e.a0 + (e.a1 - e.a0) * (0.2 + 0.6 * R0()); o.push({ ...e, a1: m }, { ...e, a0: m }); return; } const f = 0.2 + 0.6 * R0(), m = [e.a[0] + f * (e.b[0] - e.a[0]), e.a[1] + f * (e.b[1] - e.a[1])]; o.push({ ...e, a: m, b: e.a }, { ...e, a: m, b: e.b }); }); return o.sort(() => R0() - 0.5); }
const pezzi = P.tutti.concat(...[1, 2, 3].map(l => Array.from({ length: 30 }, (_, i) => P.casuale(100 + i, l))));
let provate = 0;
pezzi.forEach(p => ['A', 'B', 'C'].forEach(v => {
 if (!T.adatto(p, v)) return; provate++; const R = S.vista(p.solido, v), D = T.soluzione(R), n = p.id + ' ' + v;
 t(n + ' soluzione accettata', T.confronta(R, D).ok, T.commenti(T.confronta(R, D)));
 t(n + ' soluzione spezzata accettata', T.confronta(R, spezza(D)).ok, T.commenti(T.confronta(R, spezza(D))));
 t(n + ' vuoto rifiutato', !T.confronta(R, []).ok);
 D.forEach((e, i) => { // togliere una linea
  const c = T.confronta(R, D.filter((_, j) => j !== i)); if (e.t !== 'a') t(n + ' linea tolta ' + i, !c.ok && c.mancanti.length > 0 && !c.troppo.length && !c.sbagliate.length, [e, T.commenti(c)]);
  if (e.t === 'a') { t(n + ' assi: nessun altro errore', !c.mancanti.length && !c.troppo.length); return; }
  const z = T.confronta(R, D.map((x, j) => j === i ? { ...x, t: x.t === 'v' ? 'n' : 'v' } : x)); t(n + ' tipo sbagliato ' + i, !z.ok && z.sbagliate.length > 0 && z.sbagliate.every(s => s.t === e.t) && !z.mancanti.length, [e, T.commenti(z)]);
  if (e.k === 'l') { const w = T.confronta(R, D.concat([{ ...e, a: [e.a[0] + 2.5, e.a[1] + 1.3], b: [e.b[0] + 2.5, e.b[1] + 1.3] }])); if (Math.abs((e.b[0] - e.a[0]) * 1.3 - (e.b[1] - e.a[1]) * 2.5) > 0.1 * len(e)) t(n + ' linea di troppo ' + i, !w.ok && w.troppo.length > 0); }
 });
 // nascosta disegnata anche sotto una linea in vista: accettata
 const vv = D.filter(e => e.t === 'v'); t(n + ' nascosta sotto quella in vista', T.confronta(R, D.concat(vv.map(e => ({ ...e, t: 'n' })))).ok);
}));
t('viste provate', provate > 230, provate);
/* ogni livello ha pezzi disegnabili in ogni vista; coordinate della soluzione sulla griglia da 5 mm */
[1, 2, 3].forEach(l => ['A', 'B', 'C'].forEach(v => t('livello ' + l + ' vista ' + v, P.tutti.filter(p => p.liv === l && T.adatto(p, v)).length >= 3)));
/* assi: mancante, corto, di troppo, simmetria */
const pi = P.trova('piastra'), B = S.vista(pi.solido, 'B'), D = T.soluzione(B), noA = D.filter(e => e.t !== 'a');
t('assi mancanti', !T.confronta(B, noA).ok && T.confronta(B, noA).assi.mancanti.length > 0); t('assi ignorati se richiesto', T.confronta(B, noA, { assi: false }).ok);
t('asse di troppo', T.confronta(B, D.concat([{ k: 'l', t: 'a', a: [0, 5], b: [70, 5] }])).assi.troppo.length === 1);
t('asse unico per i due fori', T.confronta(B, noA.concat([{ k: 'l', t: 'a', a: [5, 20], b: [60, 20] }, { k: 'l', t: 'a', a: [20, 5], b: [20, 35] }, { k: 'l', t: 'a', a: [50, 10], b: [50, 30] }])).ok, T.commenti(T.confronta(B, noA.concat([{ k: 'l', t: 'a', a: [5, 20], b: [60, 20] }, { k: 'l', t: 'a', a: [20, 5], b: [20, 35] }, { k: 'l', t: 'a', a: [50, 10], b: [50, 30] }]))));
const cu = S.vista(P.trova('cavau').solido, 'A'), Dc = T.soluzione(cu); t('asse di simmetria accettato', T.confronta(cu, Dc.concat([{ k: 'l', t: 'a', a: [30, -5], b: [30, 40] }])).ok); t('asse fuori simmetria rifiutato', !T.confronta(cu, Dc.concat([{ k: 'l', t: 'a', a: [25, -5], b: [25, 40] }])).ok);
/* disposizione: primo diedro → la vista da sinistra sta a destra, quella dall'alto sotto; terzo diedro al contrario */
const d = [60, 40, 30], I = F.posti(d), III = F.posti(d, 'III'), cp = (q, v) => F.campo(d, v, q[v]);
t('primo diedro', cp(I, 'C')[0] > 60 && cp(I, 'D')[2] < 0 && cp(I, 'B')[3] < 0 && cp(I, 'E')[1] > 30); t('terzo diedro', cp(III, 'C')[2] < 0 && cp(III, 'D')[0] > 60 && cp(III, 'B')[1] > 30 && cp(III, 'E')[3] < 0);
'ABCDEF'.split('').forEach(v => P.tutti.forEach(p => { const b = S.vista(p.solido, v).box, c = F.campo(p.dim, v, [0, 0]); t('campo ' + v + ' ' + p.id, b.every((x, i) => Math.abs(x - c[i]) < 1e-2), [b, c]); }));
[I, III].forEach(q => { const V = 'ABCDEF'.split('').map(v => cp(q, v)); t('viste non sovrapposte', V.every((a, i) => V.every((b, j) => i === j || a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]))); });
console.log('tavolo_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
