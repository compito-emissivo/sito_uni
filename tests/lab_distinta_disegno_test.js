/* Test del laboratorio "Numeri di posizione e distinta" (LabDistinta).
 * Le misure scritte nelle domande sulle sigle si rimisurano sui solidi, punto per punto; le norme si confrontano con un elenco scritto a mano qui sotto. */
const D = require('../materie/disegno/b11/insiemi.js'), L = require('../materie/disegno/b11/lab_distinta.js')._core, A = require('../materie/disegno/b11/atlante.js');
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, r1 = v => Math.round(v * 10) / 10;
const sol = (g, p, i) => D.solidi(D.trova(g), D.pezzo(D.trova(g), p))[i || 0], mis = (S, a) => r1(S.box[1][a] - S.box[0][a]);
/* lunghezza del tratto pieno che contiene P (o vuoto, se pieno = false) lungo la direzione d */
function tratto(S, P, d, pieno) { const f = k => S.dentro(P.map((v, i) => v + k * d[i])) === (pieno !== false); if (!f(0.0137)) return 0; const lato = v => { let a = 0.0137; while (a < 200 && f(v * (a + 0.0491))) a += 0.0491; let b = a + 0.0491; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (f(v * m)) a = m; else b = m; } return a; }; return r1(lato(1) + lato(-1)); } // passo che non cade sulle superfici comuni a due parti dello stesso pezzo
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], mv = (P, d, k) => P.map((v, i) => v + k * d[i]);
/* esagono: chiave = distanza tra le facce, cioè la più piccola delle larghezze per il centro, provate ogni mezzo grado */
function chiave(S, C, e1, e2) { let m = 1e9; for (let g = 0; g < 180; g += 0.5) { const a = g * Math.PI / 180, d = e1.map((v, i) => v * Math.cos(a) + e2[i] * Math.sin(a)); let k = 0; while (S.dentro(mv(C, d, k + 0.02))) k += 0.02; let q = 0; while (S.dentro(mv(C, d, -q - 0.02))) q += 0.02; m = Math.min(m, k + q); } return Math.round(m * 2) / 2; }
/* un dado è forato: si misura appena fuori dal foro, faccia per faccia */
function chiaveDado(S, C, e1, e2, r) { let m = 1e9; for (let g = 0; g < 180; g += 0.5) { const a = g * Math.PI / 180, d = e1.map((v, i) => v * Math.cos(a) + e2[i] * Math.sin(a)); let k = r + 0.3; while (S.dentro(mv(C, d, k + 0.02))) k += 0.02; m = Math.min(m, 2 * k); } return Math.round(m * 2) / 2; }
/* vite: testa e gambo lungo l'asse a (verso del gambo), c = centro della testa */
function vite(S, C, a, e1, e2, d) { const largo = mv(C, e1, d / 2 + 0.8); return { testa: tratto(S, largo, a), chiave: chiave(S, C, e1, e2), tutta: tratto(S, C, a) }; }

const M = {
 'puleggia/linguetta': () => { const S = sol('puleggia', 'linguetta'); return { testo: [mis(S, 1), mis(S, 2), mis(S, 0)], mozzo: mis(sol('puleggia', 'puleggia'), 0) }; },
 'puleggia/rosetta': () => { const S = sol('puleggia', 'rosetta'), x = (S.box[0][0] + S.box[1][0]) / 2; return { testo: [tratto(S, [x, 0, 0], Z, false), mis(S, 1), 16] }; },
 'puleggia/dado': () => { const S = sol('puleggia', 'dado'), x = (S.box[0][0] + S.box[1][0]) / 2; return { testo: [chiaveDado(S, [x, 0, 0], Y, Z, 8), mis(S, 0), 16] }; },
 'piastrina/linguetta': () => { const S = sol('piastrina', 'linguetta'); return { testo: [mis(S, 1), mis(S, 2), mis(S, 0)], mozzo: mis(sol('piastrina', 'puleggia'), 0) }; },
 'piastrina/vite': () => { const S = sol('piastrina', 'vite'), b = S.box, C = [b[1][0] - 1, (b[0][1] + b[1][1]) / 2, (b[0][2] + b[1][2]) / 2], v = vite(S, C, X, Y, Z, 5); return { testo: [v.testa, v.chiave, 5, r1(v.tutta - v.testa)], tutta: v.tutta }; },
 'cilindro/prigioniero': () => { const S = sol('cilindro', 'prigioniero'), z0 = S.box[0][2], piano = mis(sol('cilindro', 'piastra'), 2); return { testo: [6, mis(S, 2), r1(piano - z0), r1(S.box[1][2] - piano)] }; },
 'cilindro/dado': () => { const S = sol('cilindro', 'dado'), z = (S.box[0][2] + S.box[1][2]) / 2; return { testo: [chiaveDado(S, [-38, 0, z], X, Y, 3), mis(S, 2), 6] }; },
 'cilindro/controdado': () => { const S = sol('cilindro', 'controdado'), z = (S.box[0][2] + S.box[1][2]) / 2; return { testo: [chiaveDado(S, [75, 0, z], X, Y, 6), mis(S, 2), 12] }; },
 'supporto/vite': () => { const S = sol('supporto', 'vite'), v = vite(S, [-45, 0, S.box[1][2] - 2], Z, X, Y, 10); return { testo: [v.testa, v.chiave, 10, r1(v.tutta - v.testa)], coperchio: tratto(sol('supporto', 'coperchio'), [-45, 10, 50], Z) }; },
 'rullo/spina': () => { const S = sol('rullo', 'spina'), q = sol('rullo', 'supporto'); return { testo: [mis(S, 0), mis(S, 2)], mozzo: r1(2 * (q.box[1][2] - 60)) }; },
 'ruota/anello': () => { const p = sol('ruota', 'perno'), a = sol('ruota', 'anello'); return { testo: [tratto(p, [0, 0, 50], Z), tratto(p, [(a.box[0][0] + a.box[1][0]) / 2, 0, 50], Z)] }; }
};
/* che cosa indica ogni norma, scritto a mano */
const NORME = { 'UNI 6604': ['Linguetta', 'linguette'], 'ISO 7089': ['Rosetta', 'rosette piane'], 'ISO 4032': ['Dado', 'dadi'], 'ISO 4017': ['Vite', 'viti a testa esagonale'], 'ISO 4762': ['Vite', 'testa cilindrica con esagono incassato'], 'ISO 13337': ['Spina elastica', 'spine'], 'UNI 7435': ['Anello elastico', 'anelli per alberi'], 'UNI 7437': ['Anello elastico', 'anelli per fori'] };
const GIUSTA = { linguetta: 'UNI 6604', rosetta: 'ISO 7089', dado: 'ISO 4032', controdado: 'ISO 4032', vite: 'ISO 4017', spina: 'ISO 13337', anello: 'UNI 7435' };
const numeri = x => (x.match(/\d+(?:,\d+)?/g) || []).map(v => parseFloat(v.replace(',', '.'))), norma = x => (/(ISO|UNI) \d+/.exec(x) || [null])[0];
let quante = 0;
D.elenco.forEach(I => {
 const U = L.unificati(I); t(I.id + ' una scheda per ogni pezzo unificato', U.join() === Object.keys(L.SIGLE[I.id]).sort((a, b) => U.indexOf(a) - U.indexOf(b)).join(), U.join());
 U.forEach(id => {
  quante++; const p = D.pezzo(I, id), S = L.SIGLE[I.id][id], m = M[I.id + '/' + id](), n = I.id + '/' + id;
  t(n + ' misure del testo', numeri(S[0]).join() === m.testo.join(), numeri(S[0]).join() + ' / ' + m.testo.join());
  t(n + ' norma giusta', norma(p.sigla) === (GIUSTA[id] || null), p.sigla);
  /* sigla giusta ricostruita dalle misure */
  const q = m.testo, att = { linguetta: `Linguetta A ${q[0]} × ${q[1]} × ${q[2]} UNI 6604`, rosetta: `Rosetta ISO 7089 - ${q[2]}`, dado: `Dado ISO 4032 - M${q[2]}`, controdado: `Dado ISO 4032 - M${q[2]}`, vite: `Vite ISO 4017 - M${q[2]} × ${q[3]}`, prigioniero: `Vite prigioniera M${q[0]} × ${q[3]}`, spina: `Spina elastica ${q[0]} × ${q[1]} ISO 13337`, anello: `Anello elastico ${q[0]} UNI 7435` }[id];
  t(n + ' sigla dalle misure', p.sigla === att, p.sigla + ' / ' + att);
  t(n + ' tre sigle diverse', new Set([p.sigla, S[1][0], S[2][0]]).size === 3); t(n + ' ogni sbaglio ha il suo perché', S.length === 3 && S[1][1].length > 20 && S[2][1].length > 20 && S[1][1] !== S[2][1]);
  [S[1], S[2]].forEach(w => {
   const nw = norma(w[0]); t(n + ' lo sbaglio comincia con il nome del pezzo', w[0].split(' ')[0] === p.sigla.split(' ')[0], w[0]);
   if (nw !== norma(p.sigla)) { t(n + ' norma sbagliata spiegata', nw && (w[1].indexOf(NORME[nw][1]) >= 0 || /testa esagonale: il prigioniero non ha testa/.test(w[1])), w.join(' / ')); }
   else { // sbagliato un numero, il loro ordine o la forma: la spiegazione cita una misura vera, o l'ordine, o la lettera
    const diversi = numeri(w[0].replace(nw || '', '')).filter((v, k) => v !== numeri(p.sigla.replace(nw || '', ''))[k]), vere = m.testo.concat([m.mozzo, m.tutta, m.coperchio]).filter(v => v !== undefined);
    t(n + ' il numero sbagliato è una misura vera del disegno', diversi.every(v => vere.indexOf(v) >= 0), w[0] + ' → ' + diversi); t(n + ' spiegato', diversi.length ? diversi.some(v => numeri(w[1]).indexOf(v) >= 0) || /prima (il|la)|non si conta/.test(w[1]) : /^Linguetta B/.test(w[0]) && /diritte/.test(w[1]) && /forma A/.test(w[1]), w.join(' / ')); numeri(w[1]).forEach(v => t(n + ' misura citata', vere.indexOf(v) >= 0, v + ' in ' + w[1]));
   }
  });
  /* domanda mescolata: la giusta è sempre quella, in tutte le posizioni */
  const pos = new Set(); for (let k = 0; k < 40; k++) { const d = L.sigla(I, id, rnd); pos.add(d.ok); if (d.opz[d.ok] !== p.sigla || new Set(d.opz).size !== 3 || d.perche[d.ok] !== 'Giusto.' || d.opz.some((x, i) => i !== d.ok && d.perche[i] !== S.slice(1).filter(w => w[0] === x)[0][1])) t(n + ' domanda', false, JSON.stringify(d)); } t(n + ' tre posizioni', pos.size === 3);
 });
 /* nomi tra cui scegliere */
 const N = L.nomi(I, rnd), veri = I.pezzi.map(p => p.nome); t(I.id + ' nomi', N.length === veri.length + 2 && new Set(N).size === N.length && veri.every(x => N.indexOf(x) >= 0), N.join()); t(I.id + ' due intrusi veri', N.filter(x => veri.indexOf(x) < 0).every(x => L.ALTRI.indexOf(x) >= 0));
 /* controllo della tabella */
 const giuste = {}; I.pezzi.forEach(p => giuste[p.id] = { nome: p.nome, q: p.q }); const cop = () => JSON.parse(JSON.stringify(giuste)); let c = L.controlla(I, giuste); t(I.id + ' tutta giusta', c.ok && !c.vuote && !c.consigli.length);
 I.pezzi.forEach((p, i) => { const r = cop(), altro = I.pezzi[(i + 1) % I.pezzi.length]; r[p.id].nome = altro.nome; c = L.controlla(I, r); t(I.id + ' nome doppio', !c.ok && !c.esiti[p.id].nome && c.esiti[p.id].q && c.esiti[altro.id].nome && c.consigli[0].indexOf('"' + altro.nome + '"') === 0 && /^Un nome è sbagliato/.test(c.consigli[1]), c.consigli.join(' '));
  const v = cop(); v[p.id].q = p.q === 1 ? 2 : p.q - 1; c = L.controlla(I, v); t(I.id + ' quantità', !c.ok && c.esiti[p.id].nome && !c.esiti[p.id].q && c.consigli.length === 1 && /^Una quantità è sbagliata/.test(c.consigli[0]), c.consigli.join(' ')); const z = cop(); delete z[p.id]; t(I.id + ' riga vuota', L.controlla(I, z).vuote === 1); });
 /* pallini: punto dentro il pezzo giusto, cerchi staccati tra loro e dal disegno, linee di richiamo che non si incrociano */
 const P = D.numeri(I, D.sezione(I)), Mm = D.mappa(I), B = D.box(I); t(I.id + ' un pallino per pezzo', P.length === I.pezzi.length); P.forEach((a, i) => { t(I.id + ' il punto è sul pezzo', D.nella(Mm, a.p[0], a.p[1]) === a.id, a.id + ' ' + D.nella(Mm, a.p[0], a.p[1])); t(I.id + ' pallino fuori dal disegno', a.c[1] > B[3] + 4.6 || a.c[1] < B[1] - 4.6);
  P.slice(i + 1).forEach(b => { t(I.id + ' pallini staccati', Math.hypot(a.c[0] - b.c[0], a.c[1] - b.c[1]) > 9.8, a.id + ' ' + b.id); const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); t(I.id + ' richiami che non si incrociano', !(o(a.p, a.c, b.p) !== o(a.p, a.c, b.c) && o(b.p, b.c, a.p) !== o(b.p, b.c, a.c)), a.id + ' ' + b.id); }); });
 const svg = L.pallini(P.map((x, i) => ({ id: x.id, p: x.p, c: x.c, n: i + 1 }))); t(I.id + ' pallini cliccabili', (svg.match(/data-n=/g) || []).length === P.length && (svg.match(/data-premi="numero \d+"/g) || []).length === P.length); t(I.id + ' il nome non svela la risposta', I.pezzi.every(p => svg.indexOf(p.nome) < 0));
});
t('undici pezzi unificati', quante === 11, quante); t('tutte le misure provate', Object.keys(M).length === 11);
const T = A.TOOLS || (globalThis.AtlasDisB11 || {}).tools || []; t('laboratorio nell\'elenco', T.some(x => x.id === 'distinta' && x.largo && x.desc));
console.log('lab_distinta_disegno: ' + ok + ' OK, ' + ko + ' KO'); if (ko) process.exit(1);
