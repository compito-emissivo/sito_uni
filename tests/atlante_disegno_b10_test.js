/* Test dei laboratori del Blocco 10 di disegno: figure dei collegamenti confrontate con il motore 3D, risposte ricalcolate per altra via. */
global.window = undefined; delete global.window;
const S = require('../materie/disegno/core/solidi.js'), T = require('../materie/disegno/core/tavolo.js'), D = require('../materie/disegno/b9/filetti.js'), C = require('../materie/disegno/b10/collega.js'), A = require('../materie/disegno/b10/atlante.js'), K = A._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('KO ' + n, i === undefined ? '' : JSON.stringify(i).slice(0, 500)); } }
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6), Z = [0, 0, 1], SEZ = { sezione: { tratti: [[null, null, 0]] }, senzaAssi: true }, r3 = Math.sqrt(3), num = s => parseFloat(String(s).replace('⌀', '').replace(',', '.'));
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
const cil = (z0, r, h) => S.cilindro([0, 0, z0], Z, r, h), cono = (z0, r0, r1, h) => S.cono([0, 0, z0], Z, r0, r1, h), lin = s => ({ k: 'l', t: 'v', a: [s[0], s[1]], b: [s[2], s[3]] });

/* 1. ogni tipo di collegamento contro la sezione del motore: teste esagonali escluse, dado come cilindro largo quanto gli spigoli */
function prova(tipo, d, s1, s2) {
 const p = C.standard(tipo, d, s1, s2), f = C.figura(p), M = C.MIS[d], W = f.box[2], R = d / 2, n = 0.8 * R, c = R - n, q = p.dh / 2, nome = tipo + ' M' + d + ' ' + s1 + '/' + p.s2, box = (z, h) => S.scatola(-W, -W, z, 2 * W, 2 * W, h), e = M.s / r3;
 let su = s1, fori = [], extra = [], pezzi = [], top, giu;
 if (tipo === 'bullone') { giu = s1 - p.L; top = s1; } else giu = -p.a;
 if (tipo === 'te') top = s1; if (tipo === 'tcei') { su = top = s1 - M.kl; fori = [cil(su, M.Dl / 2, M.kl + 1)]; pezzi = [cil(su, M.dk / 2, M.kc)]; }
 if (tipo === 'svasata') { su = top = s1 - (M.sv - d) / 2; fori = [cono(s1 - (M.sv - p.dh) / 2, q, M.sv / 2, (M.sv - p.dh) / 2)]; pezzi = [cono(su, R, M.sv / 2, (M.sv - d) / 2)]; }
 let vite; if (tipo === 'prigioniero') { const cap = 1.4 * d - Math.sqrt(1.96 * d * d - n * n), tb = s1 + M.rs + M.m + p.spor - cap; vite = S.unione(cono(giu, n, R, c), cil(giu + c, R, tb - giu - 2 * c), cono(tb - c, R, n, c)); extra = [s1, s1 + M.rs, s1 + M.rs + M.m]; } else { vite = S.unione(cono(giu, n, R, c), cil(giu + c, R, top - giu - c)); if (tipo === 'bullone') extra = [-p.s2, -p.s2 - M.rs, -p.s2 - M.rs - M.m]; }
 if (pezzi.length) vite = S.unione(vite, pezzi[0]);
 const sup = S.meno(box(0, s1), cil(-1, q, s1 + 2), ...fori), h = n / r3, inf = tipo === 'bullone' ? S.meno(box(-p.s2, p.s2), cil(-p.s2 - 1, q, p.s2 + 2)) : S.meno(box(-p.s2, p.s2), cil(-p.prof, n, p.prof + 1), cono(-p.prof - h, 0, n, h), vite), lista = [{ solido: sup, nome: 'sopra' }, { solido: inf, nome: 'sotto' }, { solido: vite, intero: true }];
 let nd = []; if (extra.length) { const zr = Math.min(extra[0], extra[1]), zd = Math.min(extra[1], extra[2]); lista.push({ solido: cil(zr, M.r2 / 2, M.rs), intero: true }, { solido: cil(zd, e, M.m), intero: true }); nd = [[-e, zd, e, zd], [-e, zd + M.m, e, zd + M.m], [-e, zd, -e, zd + M.m], [e, zd, e, zd + M.m]]; }
 const R3 = S.vista(lista, 'A', SEZ), att = { linee: R3.linee.filter(l => l.tipo === 'v').map(l => ({ a: l.a, b: l.b, tipo: 'v' })), archi: [] };
 const hex = tipo === 'te' || extra.length ? D : null, eps = 1e-6; // le linee dell'esagono (testa o dado) hanno estremi a ±e, ±e/2, ±s/2 fuori dai pezzi
 const inPezzi = s => { const y0 = Math.min(s[1], s[3]), y1 = Math.max(s[1], s[3]); return y0 >= -p.s2 - eps && y1 <= s1 + eps; };
 const dati = f.dati.filter(x => x.t === 'v' && x.seg).flatMap(x => x.seg).filter(s => inPezzi(s) || (hex && near(Math.abs(s[0]), M.r2 / 2) && near(Math.abs(s[2]), M.r2 / 2)));
 const mia = f.el.filter(x => x.t === 'v' && !['vfine', 'mfine', 'rfine'].includes(x.id)).flatMap(x => x.seg).concat(dati, nd).map(lin), r = T.confronta(att, mia, { assi: false });
 t(nome + ' linee', r.ok, { m: r.mancanti.map(x => [x.a, x.b]), x: r.troppo.map(x => [x.a, x.b]) });
 const mie = parte => f.zone.filter(z => z.parte === parte).reduce((s, z) => s + z.poli.reduce((q, x) => q + area(x), 0), 0), eng = R3.zone.reduce((s, z) => s + z.area, 0), tot = mie('pezzo superiore') + mie('pezzo inferiore'); t(nome + ' area campita', near(tot, eng, 0.012 * eng), [tot, eng]);
 t(nome + ' controlli di progetto', C.controlla(p).every(x => x.ok), C.controlla(p).filter(x => !x.ok));
}
[[10, 20, 25], [12, 15, 45], [16, 25, 50]].forEach(x => { prova('te', ...x); prova('bullone', x[0], x[1], x[2]); prova('prigioniero', ...x); }); [[10, 25, 30], [12, 25, 45], [16, 35, 40]].forEach(x => prova('tcei', ...x)); [[10, 15, 30], [12, 20, 40], [16, 25, 40]].forEach(x => prova('svasata', ...x));

/* 2. testa esagonale: spigoli a ±e/2 e ±e/4, archi = punti che stanno sia sulla faccia sia sul cono a 30° */
[13, 19, 24].forEach(s => { const E = C.esagono(0, 10, s, true, false), e = 2 * s / r3, xs = new Set(E[0].seg.filter(v => near(v[0], v[2])).map(v => Math.abs(v[0]).toFixed(4))); t('spigoli ' + s, xs.size === 2 && xs.has((e / 2).toFixed(4)) && xs.has((e / 4).toFixed(4)));
 E.slice(1).forEach((c, i) => t('arco ' + s + ' ' + i, c.curva.every(([x, y]) => { const a = [60, 0, -60][i] * Math.PI / 180; /* faccia: x sin… */ const nx = -Math.sin(a), ny = Math.cos(a), prof = (s / 2 - x * nx) / ny, r = Math.hypot(x, prof); return near(10 - y, (r - s / 2) * Math.tan(Math.PI / 6), 1e-6); }))); });

/* 3. correzione delle figure casuali: soluzione giusta, ogni modifica no */
K.TIPI.forEach(tp => { for (let i = 0; i < 6; i++) { const p = K.caso(tp); t(tp + ' tipo e linee distinte', p.tipo === tp && K.staccata(p)); p.dh = C.FORI[p.d][2]; const f = C.figura(p), s = D.soluzione(f); t(tp + ' soluzione', D.correggi(f, s.sc, s.ca).ok);
 f.el.forEach(e => ['v', 'f', null].filter(x => x !== e.t).forEach(x => { const sc = Object.assign({}, s.sc); if (x) sc[e.id] = x; else delete sc[e.id]; t(tp + ' ' + e.id + ' ' + x, !D.correggi(f, sc, s.ca).ok); })); f.zone.forEach(z => { const ca = Object.assign({}, s.ca); if (ca[z.id]) delete ca[z.id]; else ca[z.id] = 45; t(tp + ' zona ' + z.id, !D.correggi(f, s.sc, ca).ok); }); t(tp + ' controlli', C.controlla(p).every(c => c.ok)); } });

/* clic sulle zone strette: vicino alla striscia la prende, lontano no */
{ const f = C.figura(C.standard('te', 12, 15, 45)), z = f.zone.find(q => q.id === 'banda').poli[0], x = (Math.min(...z.map(q => q[0])) + Math.max(...z.map(q => q[0]))) / 2, y = (Math.min(...z.map(q => q[1])) + Math.max(...z.map(q => q[1]))) / 2; t('striscia', D.zonaClic(f, x, y, 1).id === 'banda' && D.zonaClic(f, x + 1.4, y, 1).id === 'banda' && D.zonaClic(f, x + 4, y, 1).id === 'p2' && D.zonaClic(f, 0, y, 1).id === 'vuoto', [x, y]); }

/* 4. domande di dimensionamento, ricalcolate dal testo */
const UNI = [16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100, 110, 120, 130, 140, 150];
for (let i = 0; i < 400; i++) { const st = {};
 let q = K.genProgetta('mordente', st), m = /M(\d+).*spesso (\d+) mm/.exec(q.testo), l = /profonda (\d+)/.exec(q.testo), pr = +m[2] - (l ? +l[1] : 0), buone = q.opz.filter(o => num(o) - pr >= +m[1] && num(o) - pr <= 1.5 * m[1]); t('mordente', buone.length === 1 && q.opz[q.ok] === buone[0] && q.opz.length === 4, [q.testo, q.opz, buone]);
 q = K.genProgetta('bullone', st); m = /M(\d+) che stringe due pezzi da (\d+) e (\d+) mm. Rosetta ([\d,]+) mm, dado normale alto ([\d,]+) mm, P = ([\d,]+)/.exec(q.testo).slice(1).map(num); const serve = m[1] + m[2] + m[3] + m[4] + 2 * m[5], L = UNI.find(x => x >= serve - 1e-9); t('bullone', num(q.opz[q.ok]) === L && new Set(q.opz).size === 4 && q.sol.includes(' = ' + String(+serve.toFixed(2)).replace('.', ',') + ' mm'), [q.testo, q.opz, L]);
 q = K.genProgetta('foro', st); const d = +/M(\d+)/.exec(q.testo)[1]; t('foro', num(q.opz[q.ok]) === { 8: 9, 10: 11, 12: 13.5, 16: 17.5 }[d] && new Set(q.opz).size === 4);
}
/* 5. caccia all'errore: ogni errore è davvero visibile e unico; la correzione lo trova dove tocca linee o campiture */
const tocca = { spessori: 2, campo: 1, vite: 1, stesso: 1, giunz: 1, dentro: 1 };
Object.keys(K.ERRORI).forEach(e => K.ERRORI[e].in.forEach(tp => { const x = K.sbaglia(tp, e), r = D.correggi(x.f, x.sc, x.ca), g = D.soluzione(C.figura(x.p)), p = x.p, n = 0.4 * p.d; if (tocca[e]) { t('errore ' + e + ' ' + tp, !r.ok, r); return; } t('errore ' + e + ' ' + tp + ' solo nelle misure', r.ok, r);
 const seg = id => (x.f.el.find(y => y.id === id) || {}).seg; if (e === 'punta') { const s = seg('punta')[0]; t('cono di 60°', near(2 * Math.atan(Math.abs(s[2] - s[0]) / Math.abs(s[3] - s[1])) * 180 / Math.PI, 60)); } else if (tp !== 'bullone') { const s = seg('punta')[0]; t('cono di 120°', near(2 * Math.atan(Math.abs(s[2] - s[0]) / Math.abs(s[3] - s[1])) * 180 / Math.PI, 120)); }
 if (e === 'fondo') t('filetto fino in fondo', seg('mfine')[0][1] === seg('base')[0][1]); if (e === 'gioco') t('niente gioco', !seg('foro')); if (e === 'corto') t('gambo liscio nel foro', seg('vfine')[0][1] < 0); if (e === 'sporge') t('vite dentro il dado', !seg('estr') && x.f.box[1] >= -p.s2 - C.MIS[p.d].rs - C.MIS[p.d].m); }));
for (let i = 0; i < 200; i++) { const q = K.genErrore(); t('domanda errore', q.opz[q.ok] === K.ERRORI[q.err].t && new Set(q.opz).size === 4 && q.opz.every(o => Object.values(K.ERRORI).find(z => z.t === o).in.includes(q.tipo))); }
/* 6. montaggio: figure finite, movimento continuo e fasi in ordine */
let prima = null; for (let x = 0; x <= 6.0001; x += 0.05) { const s = K.stato(x), v = K.scena(x); t('scena ' + x, !/NaN|undefined/.test(v)); if (prima) t('continuo ' + x.toFixed(2), ['foro', 'filo', 'prig', 'pezzo', 'dado'].every(k => Math.abs(s[k] - prima[k]) <= 0.0501)); t('ordine ' + x.toFixed(2), (s.filo === 0 || s.foro === 1) && (s.prig === 1 || s.filo === 1) && (s.pezzo === 1 || (s.prig === 0 && !s.vediDadi)) && (s.dado === 1 || s.pezzo === 0)); prima = s; }
/* 7. dispositivi: classificazione della slide 8, p. 55–72 */
const OST = ['copiglia', 'piastrina', 'ghiera']; t('metodi', Object.keys(K.DISP).every(k => K.DISP[k].m === (OST.includes(k) ? 'ostacolo' : 'contatto'))); Object.keys(K.DISP).forEach(k => t('figura ' + k, !/NaN|undefined/.test(K.figDisp(k))));
for (let i = 0; i < 200; i++) { const st = {}; let q = K.genSicura('nome', st); t('nome', q.opz[q.ok] === K.DISP[st.k].nome && new Set(q.opz).size === 4); q = K.genSicura('metodo', st); t('metodo', q.ok === (OST.includes(st.k) ? 1 : 0)); }
/* 8. classi: valori della ISO 898-1 letti dalla slide, sezioni resistenti delle tabelle */
const AS = { 8: 36.6, 10: 58, 12: 84.3, 16: 157, 20: 245 }; t('5.8', K.classe('5.8').Rm === 500 && K.classe('5.8').Re === 400); t('12.9', K.classe('12.9').Rm === 1200 && K.classe('12.9').Re === 1080); t('scritta sbagliata', K.classe('abc') === null); Object.keys(AS).forEach(d => t('As ' + d, near(K.sezioneR(+d), AS[d], 0.0025 * AS[d]), K.sezioneR(+d)));
for (let i = 0; i < 300; i++) ['rm', 're', 'carico'].forEach(x => { const st = {}, q = K.genResistenza(x, st), [a, b] = st.c.split('.').map(Number), Re = a * b * 10; t(x, x === 'rm' ? q.atteso === a * 100 : x === 're' ? near(q.atteso, Re) : near(q.atteso, Re * AS[st.d] / 1000, 0.005 * q.atteso), [st, q.atteso]); });
/* 9. mappa degli strumenti */
const ids = A.tools.map(x => x.id); t('strumenti', new Set(ids).size === ids.length && ['pforo', 'pbull', 'pmord', 'snome', 'smet', 'rrm', 'rre', 'rcar'].every(x => ids.includes(x)));
console.log('atlante_disegno_b10: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
