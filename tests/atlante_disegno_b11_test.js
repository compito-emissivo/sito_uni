/* Test dei complessivi (insiemi.js) e dei laboratori del Blocco 11: niente pezzi compenetrati, ordine di montaggio, tratteggi, errori, catene di quote. */
const D = require('../materie/disegno/b11/insiemi.js'), A = require('../materie/disegno/b11/atlante.js'), C = A._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const ORD = { puleggia: ['albero', 'linguetta', 'puleggia', 'rosetta', 'dado'], piastrina: ['albero', 'linguetta', 'puleggia', 'piastrina', 'vite'], cilindro: ['piastra', 'cilindro', 'coperchio', 'prigioniero', 'dado', 'controdado', 'montante'], supporto: ['base', 'bronzina', 'coperchio', 'vite'], rullo: ['rullo', 'boccola', 'asse', 'supporto', 'spina'], ruota: ['ruota', 'bronzina', 'rosetta', 'forcella', 'perno', 'anello'] };
/* ordini sbagliati, ragionati a mano: [montati prima, pezzo che non si può montare adesso] */
const NO = { puleggia: [[['albero'], 'puleggia'], [['albero'], 'dado'], [['albero', 'linguetta'], 'rosetta']], piastrina: [[['albero'], 'puleggia'], [['albero', 'linguetta'], 'piastrina']], cilindro: [[['piastra'], 'coperchio']], supporto: [[['base'], 'coperchio'], [['base', 'bronzina'], 'vite']], rullo: [[['rullo'], 'supporto']], ruota: [[['ruota', 'bronzina', 'rosetta', 'forcella'], 'anello']] };
t('sei complessivi', D.elenco.length === 6);
D.elenco.forEach(I => {
 const pz = []; I.pezzi.forEach(p => D.solidi(I, p).forEach(q => pz.push([p, q])));
 /* due pezzi non occupano lo stesso posto (le viti nei filetti si toccano sul diametro, l'anello entra nella gola) */
 let sov = {}; const B = pz.reduce((a, q) => [Math.min(a[0], q[1].box[0][0]), Math.min(a[1], q[1].box[0][1]), Math.min(a[2], q[1].box[0][2]), Math.max(a[3], q[1].box[1][0]), Math.max(a[4], q[1].box[1][1]), Math.max(a[5], q[1].box[1][2])], [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
 for (let k = 0; k < 60000; k++) { const P = [B[0] + (B[3] - B[0]) * rnd(), B[1] + (B[4] - B[1]) * rnd(), B[2] + (B[5] - B[2]) * rnd()], d = pz.filter(q => q[1].dentro(P)); if (d.length > 1) { const n = d.map(q => q[0].id).join('+'); sov[n] = (sov[n] || 0) + 1; } }
 t(I.id + ' senza compenetrazioni', !Object.keys(sov).length, JSON.stringify(sov));
 const o = ORD[I.id]; t(I.id + ' ordine completo', o.length === I.pezzi.length && o[0] === I.base); for (let k = 1; k < o.length; k++) { const m = D.mossa(I, o.slice(0, k), o[k]); t(I.id + ' monta ' + o[k], m.ok, m.perche); }
 NO[I.id].forEach(x => { const m = D.mossa(I, x[0], x[1]); t(I.id + ' rifiuta ' + x[1] + ' dopo ' + x[0], !m.ok && m.perche.length > 15, m.perche); });
 /* tratteggi: pezzi tagliati e a contatto mai uguali */
 const T = D.tratteggi(I), K = D.contatti(I); Object.keys(T).forEach(a => Object.keys(T).forEach(b => { if (a < b && K[a][b]) t(I.id + ' tratteggi ' + a + '/' + b, T[a].ang !== T[b].ang || T[a].passo !== T[b].passo); }));
 const R = D.sezione(I), N = D.numeri(I, R); t(I.id + ' numeri di posizione', N.length === I.pezzi.length && N.every(n => D.chi(R, n.p[0], n.p[1]) === n.id), N.map(n => n.id + ':' + D.chi(R, n.p[0], n.p[1])).join());
 /* le zone tratteggiate stanno solo su materiale di pezzi tagliati */
 t(I.id + ' zone', R.zone.length > 0 && R.zone.every(z => z.area > 0)); const E = I.pezzi.filter(p => p.intero && !(I.aperti && I.aperti[p.id])).map(p => p.id); t(I.id + ' interi senza zone', R.zone.every(z => E.indexOf(z.nome) < 0), R.zone.map(z => z.nome).join());
 /* componi: partenze lontane da zero e su griglia da 2,5 */
 for (let k = 0; k < 5; k++) { const p = C.partenze(I, rnd); t(I.id + ' partenze', I.pezzi.every(q => q.id === I.base ? !p[q.id][0] && !p[q.id][1] : Math.hypot(p[q.id][0], p[q.id][1]) > 9 && p[q.id].every(v => Math.abs(v / 2.5 - Math.round(v / 2.5)) < 1e-9)), JSON.stringify(p)); }
 /* errori: ogni caso cambia davvero il disegno, le frasi esistono */
 const base = C.disegno(R); D.CASI[I.id].forEach((x, i) => { t(I.id + ' errore ' + x[0], !!D.FRASI[x[0]] && C.disegno(D.conErrore(I, x)) !== base); for (let k = 0; k < 4; k++) { const e = C.genErrore(rnd, I.id, i); t('opzioni', e.opz.length === 4 && new Set(e.opz).size === 4 && e.opz[e.ok] === x[0] && e.perche.length > 10); } });
 const e = C.genErrore(rnd, I.id, 99); t(I.id + ' senza errore', e.c === null && e.opz[e.ok] === 'nessuno');
});
D.PARTI.forEach(P => { const I = D.trova(P[0]), f = [undefined].concat(P[2].map(x => x[0])).map(v => C.disegno(D.particolare(I, P[1], v))); t('particolare ' + P[0] + '/' + P[1], P[2].length === 3 && new Set(f).size === 4 && P[2].every(x => x[1].length > 10)); });
/* catene: un solo percorso, segni giusti; il valore si ricontrolla sulle ascisse e la tolleranza provando tutti gli estremi */
C.CATENE.forEach(K => { for (let k = 0; k < 40; k++) { const c = K.fa(rnd), W = C.cammini(c), v = C.valore(c, W[0]); t(K.id + ' percorso unico', W.length === 1); t(K.id + ' valore', Math.abs(v.v - (c.pun[c.ris[2]] - c.pun[c.ris[1]])) < 2e-3, v.v); t(K.id + ' positivo', v.v > 0);
 let mi = 1e9, ma = -1e9; for (let m = 0; m < 1 << c.quote.length; m++) { let x = 0; c.quote.forEach((q, i) => { x += (W[0][q[0]] || 0) * (C.misura(c, q) + (m >> i & 1 ? q[3] : -q[3])); }); mi = Math.min(mi, x); ma = Math.max(ma, x); } t(K.id + ' estremi', Math.abs(ma - v.v - v.t) < 1e-6 && Math.abs(v.v - v.t - mi) < 1e-6); t(K.id + ' schizzo', C.schizzo(c, W[0]).indexOf('NaN') < 0); } });
t('strumenti', A.tools.length === 6 && new Set(A.tools.map(x => x.id)).size === 6);
console.log('atlante_disegno_b11: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
