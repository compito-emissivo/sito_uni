/* Test del laboratorio "Monta il gruppo" (b11/lab_montaggio.js) e delle figure con i pezzi da scegliere (gruppo.js, insiemi.js: meta, mappa, blocchi). */
const D = require('../materie/disegno/b11/insiemi.js'), G = require('../materie/disegno/b11/gruppo.js'), L = require('../materie/disegno/b11/lab_montaggio.js')._core, S = require('../materie/disegno/core/solidi.js'), M = require('../materie/disegno/core/maglia.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; if (ko < 30) console.log('FAIL', n, i === undefined ? '' : i); } }
let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
/* regole ragionate a mano, senza passare dal calcolo: chi deve essere già montato, chi si tratteggia, chi si apre in parte */
const PRIMA = {
 puleggia: { linguetta: [], puleggia: ['linguetta'], rosetta: ['puleggia'], dado: ['rosetta'] }, piastrina: { linguetta: [], puleggia: ['linguetta'], piastrina: ['puleggia'], vite: ['piastrina'] },
 cilindro: { cilindro: [], coperchio: ['cilindro'], prigioniero: [], dado: ['coperchio', 'prigioniero'], controdado: [], montante: ['controdado'] }, supporto: { bronzina: [], coperchio: ['bronzina'], vite: ['coperchio'] },
 rullo: { boccola: [], asse: ['boccola'], supporto: ['boccola'], spina: ['asse', 'supporto'] }, ruota: { bronzina: [], rosetta: ['bronzina'], forcella: ['rosetta'], perno: ['forcella'], anello: ['perno'] }
};
const TAGLIA = { puleggia: ['puleggia'], piastrina: ['puleggia', 'piastrina'], cilindro: ['piastra', 'cilindro', 'coperchio'], supporto: ['base', 'bronzina', 'coperchio'], rullo: ['rullo', 'boccola', 'supporto'], ruota: ['forcella', 'bronzina', 'ruota'] };
const APRE = { puleggia: ['albero'], piastrina: ['albero'], rullo: ['asse'] };
const puo = (I, m, id) => m.indexOf(id) < 0 && PRIMA[I.id][id].every(x => m.indexOf(x) >= 0);

D.elenco.forEach(I => {
 t(I.id + ': tabella di chi urta e chi tocca', JSON.stringify(D.calcola(I)) === JSON.stringify(D.blocchi(I)));
 /* da ogni stato raggiungibile si può montare proprio chi dicono le regole */
 for (let k = 0; k < 30; k++) { const m = [I.base]; while (m.length < I.pezzi.length) { const v = I.pezzi.map(p => p.id).filter(id => m.indexOf(id) < 0); v.forEach(id => { const r = D.mossa(I, m, id); t(I.id + ' ' + m + ' + ' + id, r.ok === puo(I, m, id) && (r.ok || r.perche.length > 20), r.perche); }); const si = v.filter(id => puo(I, m, id)); m.push(si[Math.floor(rnd() * si.length)]); } }
 for (let k = 0; k < 20; k++) { const o = D.ordine(I, k ? rnd : undefined); t(I.id + ': ordine', o.length === I.pezzi.length && o[0] === I.base && o.every((id, i) => !i || puo(I, o.slice(0, i), id)), o); }
 /* metà del gruppo per il 3D: dietro il piano è uguale al pezzo, davanti c'è solo quello che la sezione lascia intero */
 I.pezzi.forEach(p => { const A = D.solidi(I, p), B = D.meta(I, p); t(p.id + ': copie', A.length === B.length); A.forEach((a, k) => {
  const q = B[k], b = a.box, W = ((I.aperti || {})[p.id] || []).map(w => [w.x0, w.z0 === undefined ? -1e9 : w.z0, w.x1, w.z1 === undefined ? 1e9 : w.z1]); if (!q) return t(p.id + ': sta tutto davanti', b[1][1] <= 1e-6);
  let bene = true; for (let i = 0; i < 1500; i++) { const X = [0, 1, 2].map(j => b[0][j] + (b[1][j] - b[0][j]) * rnd()); if (Math.abs(X[1]) < 1e-3) continue; const fin = W.some(w => X[0] > w[0] && X[0] < w[2] && X[2] > w[1] && X[2] < w[3]), via = X[1] < 0 && (!p.intero || fin); if (q.dentro(X) !== (a.dentro(X) && !via)) bene = false; } t(I.id + '/' + p.id + ': tagliato giusto', bene);
 }); });
 /* mappa della sezione = raggio esatto, punto per punto (lontano dai bordi), anche con il gruppo montato a metà */
 [null, D.ordine(I).slice(0, 3)].forEach(solo => {
  const R = D.sezione(I, solo ? { solo } : {}), Q = D.mappa(I, solo), B = D.box(I); let no = 0, n = 0;
  for (let k = 0; k < 2500; k++) { const x = B[0] + rnd() * (B[2] - B[0]), z = B[1] + rnd() * (B[3] - B[1]), a = D.nella(Q, x, z), c = D.chi(R, x, z); n++; if (a !== c && ![[.3, 0], [-.3, 0], [0, .3], [0, -.3], [.3, .3], [-.3, .3], [.3, -.3], [-.3, -.3]].some(d => D.chi(R, x + d[0], z + d[1]) !== c)) no++; }
  t(I.id + ': mappa della sezione', no === 0, no + ' su ' + n);
  /* le zone SVG coprono gli stessi punti della mappa: area uguale */
  const Z = D.zone(Q), area = {}; Object.keys(Z).forEach(id => { area[id] = 0; Z[id].split('M').slice(1).forEach(r => { const a = r.match(/-?[\d.]+/g).map(Number); area[id] += (a[2] - a[0]) * (a[3] - a[1]); }); });
  const conta = {}; Q.m.forEach((c, i) => { if (c && i < Q.w * Q.h) conta[Q.id[c - 1]] = (conta[Q.id[c - 1]] || 0) + 1 / (Q.k * Q.k); }); t(I.id + ': zone', Object.keys(conta).every(id => Math.abs(conta[id] - area[id]) < 0.02 * conta[id] + 0.5) && (solo || I.pezzi).every(p => area[p.id || p] > 5), JSON.stringify([conta, area]));
 });
 t(I.id + ': schede', I.pezzi.every(p => G.scheda(I, p.id).every(r => r[1] && !/undefined/.test(r[1]))));
});

/* domande rifatte migliaia di volte: una sola risposta giusta, e lo dicono le regole di sopra */
L.TIPI.forEach(T => { const viste = {}; for (let k = 0; k < 2500; k++) {
 const q = L.domanda(T[0], rnd), I = q.I, nome = id => D.pezzo(I, id).nome, g = q.opz[q.ok]; viste[I.id + q.id + q.ok] = 1;
 t(T[0] + ': risposte diverse', new Set(q.opz).size === q.opz.length && q.opz.length >= 2 && q.ok >= 0 && q.sol.length > 20 && !/undefined|null/.test(q.sol + q.testo));
 if (T[0] === 'zona') t('zona', g === nome(q.id) && q.opz.every(o => I.pezzi.some(p => p.nome === o)));
 if (T[0] === 'tratteggio') { const a = TAGLIA[I.id].indexOf(q.id) >= 0 ? 0 : (APRE[I.id] || []).indexOf(q.id) >= 0 ? 2 : 1; t('tratteggio ' + I.id + '/' + q.id, q.ok === a && q.opz[a] === L.COME[a]); }
 if (T[0] === 'adesso') { const si = q.opz.filter(o => puo(I, q.mont, I.pezzi.filter(p => p.nome === o)[0].id)); t('adesso ' + I.id, si.length === 1 && si[0] === g && g === nome(q.id), q.mont + ' ' + q.opz); }
 } t(T[0] + ': tutti i pezzi', Object.keys(viste).length >= 18, Object.keys(viste).length); });

/* sfide: riuscita solo con tutti i pezzi e nessun errore (se il gruppo l'ha montato il laboratorio, l'esito non viene segnato) */
t('una sfida per gruppo', L.SFIDE.length === 6);
L.SFIDE.forEach(x => { const I = D.trova(x.da.id), tutti = I.pezzi.map(p => p.id); t('sfida ' + I.id, x.manca({ I, mont: tutti, err: 0 }) === '' && x.manca({ I, mont: tutti, err: 1 }) && x.manca({ I, mont: [I.base], err: 0 }) && x.manca({ I, mont: tutti.slice(1), err: 0 }) && x.sol.id === I.id); });

/* tratteggio del 3D: visto di fronte ha la stessa inclinazione che ha sul foglio */
[45, 135].forEach(ang => { const c = S.taglia(S.scatola(-20, -20, -20, 40, 40, 40), 'A', { tratti: [[null, null, 0]] }), V = { l: [0, 1, 0], r: [1, 0, 0], u: [0, 0, 1], k: 6, c: [0, 0, 0], luce: [0, 0, 1], controluce: [0, 0, 1] }, Q = M.dipingi(M.quadro(200, 200), M.corpi([{ solido: c, ang, passo: 3 }]), V), d = M.colora(Q, new Uint8ClampedArray(160000)); let su = 0, giu = 0;
 for (let k = 0; k < 4000; k++) { const x = 60 + Math.floor(rnd() * 60), y = 70 + Math.floor(rnd() * 60), e = 7, v = (a, b) => d[4 * (b * 200 + a)]; su += Math.abs(v(x, y) - v(x + e, y - e)); giu += Math.abs(v(x, y) - v(x + e, y + e)); } t('tratteggio a ' + ang, ang === 45 ? su < giu / 5 : giu < su / 5, su + ' ' + giu); });
/* mappa dei corpi e risalto: contorno attorno al corpo acceso, gli altri più scuri */
{ const V = { l: [0, 1, 0], r: [1, 0, 0], u: [0, 0, 1], k: 4, c: [0, 0, 0], luce: [0, 0, 1], controluce: [0, 0, 1] }, Q = M.dipingi(M.quadro(120, 80), M.corpi([{ solido: S.scatola(-12, 0, -5, 10, 5, 10) }, { solido: S.scatola(2, 0, -5, 10, 5, 10) }]), V), m = M.mappa(Q), d = M.colora(Q, new Uint8ClampedArray(4 * 9600)), pr = (x, y) => m.m[y * 120 + x], o = 4 * (40 * 120 + 90), prima = d[o];
 t('mappa dei corpi', pr(30, 40) === 1 && pr(90, 40) === 2 && pr(60, 40) === 0 && pr(3, 3) === 0); M.risalta(Q, d, m, [0, 1, 0], { largo: 2, smorza: 0.5, col: [9, 8, 7] }); const p = 4 * (40 * 120 + 53); t('risalto', d[o] < prima && d[p] === 9 && d[p + 3] === 255 && d[4 * (40 * 120 + 30)] !== 9, [d[o], prima, d[p]]); }
console.log('lab_montaggio_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
