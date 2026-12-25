/* Test del laboratorio "Componi la sezione" (LabComponi): partenze dei pezzi, spiegazioni di che cosa non torna, regole dei tratteggi.
 * Le regole sono riscritte a mano qui sotto, gruppo per gruppo, guardando le sezioni: chi si tratteggia e quali parti tagliate si toccano. */
const D = require('../materie/disegno/b11/insiemi.js'), C = require('../materie/disegno/b11/lab_componi.js')._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
/* tagliati = parti da tratteggiare ('*' = la parte aperta di un pezzo intero); coppie = parti tagliate a contatto */
const REGOLE = {
 puleggia: { tagliati: ['albero*', 'puleggia'], coppie: [] },                       // tra le due ci sono la linguetta e il gioco sopra
 piastrina: { tagliati: ['albero*', 'puleggia', 'piastrina'], coppie: ['puleggia|piastrina', 'albero*|puleggia'] },
 cilindro: { tagliati: ['piastra', 'cilindro', 'coperchio'], coppie: ['piastra|cilindro', 'cilindro|coperchio'] },
 supporto: { tagliati: ['base', 'bronzina', 'coperchio'], coppie: ['base|bronzina', 'base|coperchio', 'bronzina|coperchio'] },
 rullo: { tagliati: ['rullo', 'boccola', 'asse*', 'supporto'], coppie: ['rullo|boccola', 'boccola|supporto', 'asse*|supporto'] },
 ruota: { tagliati: ['forcella', 'bronzina', 'ruota'], coppie: ['bronzina|ruota'] }  // la forcella tocca le rosette e il perno, che restano bianchi
};
const chiave = a => a.slice().sort().join('|');
D.elenco.forEach(I => {
 const R = REGOLE[I.id], parti = D.parti(I);
 t(I.id + ' coppie a contatto', D.tocchi(I).map(chiave).sort().join() === R.coppie.map(c => chiave(c.split('|'))).sort().join(), JSON.stringify(D.tocchi(I)));
 /* partenze: griglia, distanza, nessun pezzo sopra un altro né sul posto del gruppo, disposizioni diverse */
 const viste = new Set(); [0.95, 1.4, 2.1].forEach(f => { for (let k = 0; k < 12; k++) {
  const p = C.partenze(I, rnd, f), L = [D.box(I)]; viste.add(JSON.stringify(p));
  t(I.id + ' base ferma', p[I.base][0] === 0 && p[I.base][1] === 0); t(I.id + ' tutti fuori', C.fuori(I, p).length === I.pezzi.length - 1);
  I.pezzi.forEach(q => { if (q.id === I.base) return; const d = p[q.id], r = C.riquadro(I, q.id), n = [r[0] + d[0], r[1] + d[1], r[2] + d[0], r[3] + d[1]]; t(I.id + ' griglia', d.every(v => Math.abs(v / 2.5 - Math.round(v / 2.5)) < 1e-9)); t(I.id + ' lontano', Math.hypot(d[0], d[1]) > 9, q.id + ' ' + d);
   t(I.id + ' non si coprono', L.every(m => n[0] >= m[2] + 4.9 || n[2] <= m[0] - 4.9 || n[1] >= m[3] + 4.9 || n[3] <= m[1] - 4.9), q.id); L.push(n); });
  /* ogni pezzo è spiegato, e la distanza detta è quella vera */
  C.fuori(I, p).forEach(id => { const e = C.perche(I, id, p), m = /\(([\d,]+) mm fuori posto\)/.exec(e.testo); t(I.id + ' distanza', m && Math.abs(parseFloat(m[1].replace(',', '.')) - Math.hypot(p[id][0], p[id][1])) < 0.051, e.testo); t(I.id + ' lontano: niente compenetrazione', e.chi === null, e.testo); });
 } }); t(I.id + ' partenze sempre nuove', viste.size > 30, viste.size);
 const zero = {}; I.pezzi.forEach(p => zero[p.id] = [0, 0]); t(I.id + ' a posto', C.fuori(I, zero).length === 0);
 /* al loro posto i pezzi non si compenetrano (i filetti si toccano soltanto) */
 I.pezzi.forEach(a => I.pezzi.forEach(b => { if (a !== b) t(I.id + ' montati ' + a.id + '/' + b.id, C.dentro(I, a.id, b.id, zero) <= 6, C.dentro(I, a.id, b.id, zero)); }));
 /* la nostra soluzione rispetta le regole e ricostruisce il disegno ufficiale */
 const sol = C.soluzione(I); t(I.id + ' soluzione', Object.keys(sol).sort().join() === R.tagliati.slice().sort().join() && C.problemi(I, sol).length === 0, JSON.stringify(sol));
 const nn = L => L.map(l => [l.a, l.b].map(q => q.map(v => v.toFixed(2)).join()).sort().join(' ')).sort().join(';'), mie = [].concat(...Object.keys(sol).map(k => D.righe(I, k.replace('*', ''), C.TR[sol[k]], false)));
 t(I.id + ' stessi tratteggi del disegno', nn(mie) === nn(D.sezione(I).tratteggi));
 /* scelte a caso: gli errori segnati sono quelli delle regole scritte a mano */
 for (let k = 0; k < 400; k++) {
  const x = {}; parti.forEach(p => { const r = rnd(); if (rnd() < 0.6 ? R.tagliati.includes(p) : r < 0.5) x[p] = Math.floor(rnd() * 4); });
  const att = []; parti.forEach(p => { const si = x[p] !== undefined, va = R.tagliati.includes(p); if (si !== va) att.push(p); }); R.coppie.forEach(c => { const [a, b] = c.split('|'); if (x[a] !== undefined && x[a] === x[b]) att.push(chiave([a, b])); });
  const e = C.problemi(I, x); t(I.id + ' errori', e.map(q => chiave(q.k)).sort().join() === att.sort().join(), JSON.stringify(x) + ' → ' + e.map(q => chiave(q.k)).join()); t(I.id + ' frasi', e.every(q => q.testo.length > 25 && !/undefined|\*/.test(q.testo)), e.map(q => q.testo).join(' / '));
 }
});
/* casi a mano di pezzi messi male: chi entra in chi */
function male(id, k, d, chi, frase) { const I = D.trova(id), p = {}; I.pezzi.forEach(q => p[q.id] = [0, 0]); p[k] = d; const e = C.perche(I, k, p); t('messo male ' + id + '/' + k + ' ' + d, e.chi === chi && e.testo.indexOf(frase) >= 0, e.testo); }
male('puleggia', 'dado', [-5, 0], 'rosetta', 'entra dentro un altro pezzo, rosetta');      // 5 mm a sinistra: la rosetta è spessa 3
male('puleggia', 'puleggia', [-10, 0], 'albero', 'albero');                                // contro lo spallamento
male('puleggia', 'dado', [10, 0], null, 'deve toccare albero e rosetta');
male('puleggia', 'linguetta', [0, 20], 'puleggia', 'puleggia');                            // finisce nel mozzo
male('cilindro', 'coperchio', [0, -10], 'cilindro', 'cilindro');
male('cilindro', 'coperchio', [0, 10], 'dado', 'dado M6');                                 // i dadi sono già al loro posto, appena sopra
male('cilindro', 'coperchio', [0, 40], null, 'deve toccare cilindro e dado M6');
male('supporto', 'bronzina', [0, 5], 'coperchio', 'coperchio');
male('ruota', 'forcella', [0, -10], 'perno', 'perno');                                    // i due bracci (12 mm) scendono di 10 mm sul perno: 240 mm², più che sulla ruota (4 × 32)
/* due pezzi spostati insieme: quello giusto rispetto al vicino lo dice */
(function () { const I = D.trova('puleggia'), p = {}; I.pezzi.forEach(q => p[q.id] = [0, 0]); p.dado = [30, 0]; p.rosetta = [30, 0]; const e = C.perche(I, 'dado', p); t('spostati insieme', e.chi === null && /giusto rispetto a rosetta, ma non rispetto agli altri/.test(e.testo), e.testo); })();
/* consiglio, non errore: albero e puleggia con lo stesso tratteggio non si toccano nel taglio ma sono vicini */
(function () { const I = D.trova('puleggia'), x = { 'albero*': 1, puleggia: 1 }; t('stesso tratteggio lontano', C.problemi(I, x).length === 0 && C.consigli(I, x).length === 1, JSON.stringify(C.consigli(I, x))); t('nessun consiglio', C.consigli(I, C.soluzione(I)).length === 0); })();
console.log('lab_componi_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
