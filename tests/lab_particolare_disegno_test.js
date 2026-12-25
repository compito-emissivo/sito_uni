/* Test del laboratorio "Dal complessivo al particolare" (LabParticolare): i disegni giusti e sbagliati, le differenze segnate in rosso, che cosa succede a montarli.
 * Le lunghezze delle differenze e gli scontri attesi sono ricavati a mano dalle misure dei pezzi; le misure citate nelle spiegazioni si rimisurano sui solidi. */
const D = require('../materie/disegno/b11/insiemi.js'), G = require('../materie/disegno/b11/gruppo.js'), L = require('../materie/disegno/b11/lab_particolare.js')._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : i); } }
let s = 21; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, r1 = v => Math.round(v * 10) / 10;
t('quattordici particolari, tutti diversi', L.LISTA.length === 14 && new Set(L.LISTA.map(L.chiave)).size === 14); t('le prove del simulatore pescano dagli stessi sette di prima', D.PARTI.length === 7);

/* differenze attese in mm, [di troppo, mancanti], dalle misure dei pezzi; ogni riga segnata perde 0,2 mm per parte, dove tocca un'altra linea */
const ATTESE = {
 'ruota-ruota/foro18': [80, 80],                  // due righe lunghe 40 al posto di altre due
 'ruota-ruota/largo': [2 * 40 + 8 * 4, 2 * 40],   // le due facce del mozzo (⌀40, viste per intero) si spostano di 4 mm; quattro righe più lunghe di 4 mm per parte
 'supporto-coperchio/senzafori': [0, 80],         // due fori, due righe da 20 ciascuno
 'cilindro-montante/liscio': [0, 2 * 40 + 12],    // due righe fini da 40 e la fine del filetto, larga 12
 'cilindro-montante/filettocorto': [12, 2 * 26 + 12],
 'cilindro-montante/senzaforo': [0, Math.PI * 12],
 'piastrina-piastrina/piccola': [10, 10 + 4 * 8], // due righe da 5 al posto di altre due; mancano 8 mm per ogni lato delle due facce
 'ruota-forcella/unforo': [0, 24],                // due righe lunghe quanto lo spessore del braccio
 'ruota-forcella/fori26': [48, 48],
 'puleggia-albero/liscio': [0, 2 * 24 + 16],      // filetto lungo 24, da 4 a 28 mm
 'puleggia-puleggia/foro16': [80, 80],
 'cilindro-piastra/senzasede': [0, 60 + 2 * 5]
};
/* dove, montando il disegno sbagliato, due pezzi occupano lo stesso posto (ragionato sui pezzi); gli altri ci stanno, ma il gruppo non funziona o non si monta */
const SCONTRI = { 'puleggia-puleggia': 'senzacava foro16', 'piastrina-albero': 'cavasola', 'cilindro-piastra': 'senzasede senzafori', 'cilindro-coperchio': 'filettati senzafori', 'supporto-base': 'senzafori', 'supporto-coperchio': 'filettati senzafori', 'ruota-perno': 'senzagola', 'puleggia-albero': 'senzacava', 'piastrina-piastrina': 'filettati unforo', 'cilindro-montante': '', 'rullo-asse': 'senzafori unsolo', 'rullo-supporto': 'senzafori soprasolo', 'ruota-forcella': 'unforo stretta', 'ruota-ruota': 'foro18 largo cieco' };
const rett = p => (p.match(/M[^z]*z/g) || []).map(r => /M(-?[\d.]+) (-?[\d.]+)H(-?[\d.]+)V(-?[\d.]+)/.exec(r).slice(1).map(Number)), dista = (q, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], n = x * x + y * y, k = n ? Math.max(0, Math.min(1, ((q[0] - a[0]) * x + (q[1] - a[1]) * y) / n)) : 0; return Math.hypot(q[0] - a[0] - k * x, q[1] - a[1] - k * y); };
D.elenco.forEach(I => t(I.id + ' montato giusto: nessuno scontro', D.scontri(I, {}) === ''));
L.LISTA.forEach(P => {
 const c = L.chiave(P), I = D.trova(P[0]), p = D.pezzo(I, P[1]), R = [0, 1, 2, 3].map(k => L.disegnoDi(P, k)), sv = R.map(G.disegno);
 t(c + ' tre sbagliati con il loro perché', P[2].length === 3 && new Set(P[2].map(x => x[0])).size === 3 && P[2].every(x => /\.$/.test(x[1]) && x[1].length > 20) && /\.$/.test(P[3])); t(c + ' quattro disegni diversi', new Set(sv).size === 4);
 t(c + ' il giusto è il pezzo del gruppo', G.disegno(D.sezione(I, { solo: [P[1]], copia: p.copie.length - 1 })) === sv[0]); t(c + ' nessun trattino perso', R.every(r => r.linee.every(l => Math.hypot(l.a[0] - l.b[0], l.a[1] - l.b[1]) > 0.05)));
 const giusto = L.differenze(R[0], R[0]); t(c + ' uguale a se stesso', !giusto.piu.length && !giusto.meno.length);
 P[2].forEach((v, i) => {
  const n = c + '/' + v[0], W = R[i + 1], d = L.differenze(W, R[0]), a = L.lungo(d.piu), b = L.lungo(d.meno), att = ATTESE[n]; t(n + ' differenze visibili', a + b > 3, a + ' ' + b); if (att) t(n + ' lunghezza delle differenze', Math.abs(a - att[0]) < 2 && Math.abs(b - att[1]) < 2.6, r1(a) + ' ' + r1(b) + ' attese ' + att.map(r1));
  /* ogni punto segnato è davvero sulle linee di un disegno e lontano da quelle dell'altro, dello stesso spessore */
  [[d.piu, W, R[0]], [d.meno, R[0], W]].forEach(([Q, su, via], j) => Q.forEach(q => { const m = q[Math.floor(q.length / 2)], vicino = (T, fine) => L.spezzate(T).some(z => (fine === undefined || !!z.f === fine) && z.p.some((e, k) => k && dista(m, z.p[k - 1], e) < 0.02)); const f = [true, false].filter(x => vicino(su, x)); t(n + ' segno sulla linea', f.length > 0 && f.some(x => !vicino(via, x)), JSON.stringify(m) + j); }));
  /* scontri: come previsto, e uguali a quelli trovati provando punti a caso */
  const T = D.scontri(I, { [P[1]]: v[0] }), Q = rett(T); t(n + ' scontro ' + (T ? 'sì' : 'no'), !!T === (SCONTRI[c].split(' ').indexOf(v[0]) >= 0)); const S = []; I.pezzi.forEach(z => D.solidi(I, z, z.id === P[1] ? v[0] : undefined).forEach(x => S.push([z.id, x]))); const B = D.box(I); let male = 0, tr = 0;
  for (let k = 0; k < 1500; k++) { const z = Q.length && k % 2 ? Q[Math.floor(rnd() * Q.length)] : null, x = z ? z[0] - 1 + rnd() * (z[2] - z[0] + 2) : B[0] + rnd() * (B[2] - B[0]), y = z ? -(z[1] - 1 + rnd() * (z[3] - z[1] + 2)) : B[1] + rnd() * (B[3] - B[1]), chi = new Set(S.filter(w => w[1].dentro([x, 1e-4, y])).map(w => w[0])), vero = chi.size > 1; const dentro = m => Q.some(r => x > r[0] - m && x < r[2] + m && -y > r[1] - m && -y < r[3] + m); if (vero) tr++; if (vero ? !dentro(0.21) : dentro(-0.21) && Q.some(r => r[2] - r[0] > 0.6 && r[3] - r[1] > 0.6 && x > r[0] + 0.21 && x < r[2] - 0.21 && -y > r[1] + 0.21 && -y < r[3] - 0.21)) male++; } t(n + ' scontri confermati punto per punto', male === 0 && (!T || tr > 0), male + ' ' + tr);
 });
 /* esercizio mescolato */
 const pos = new Set(); for (let k = 0; k < 40; k++) { const e = L.esercizio(P, rnd); pos.add(e.ok); if (e.o.slice().sort().join('') !== '0123' || e.o[e.ok] !== 0) t(c + ' ordine', false); R.forEach(r => { if (r.box[0] < e.box[0] - 1e-9 || r.box[3] > e.box[3] + 1e-9) t(c + ' riquadro', false); }); } t(c + ' il giusto cambia posto', pos.size === 4);
});

/* il filetto fino in fondo si vede come filetto: due righe fini per foro, lunghe quanto il foro, e niente vite dentro */
[['piastrina-albero', 10, 5, 1], ['supporto-base', 15, 10, 2]].forEach(([c, lun, d, quanti]) => { const P = L.LISTA.find(x => L.chiave(x) === c), k = 1 + P[2].findIndex(x => x[0] === 'fondo'), f = L.disegnoDi(P, k).fini.filter(l => l.k === 'l'), F = f.filter(l => Math.abs(Math.hypot(l.a[0] - l.b[0], l.a[1] - l.b[1]) - lun) < 0.3); t(c + ' filetto fino in fondo visibile', F.length === 2 * quanti, F.length + ' ' + f.length); });

/* misure citate nelle spiegazioni, rimisurate sui solidi */
const sol = (g, p, v, i) => D.solidi(D.trova(g), D.pezzo(D.trova(g), p), v)[i || 0], X = [1, 0, 0], Z = [0, 0, 1];
function tratto(S, P, d, pieno) { const f = k => S.dentro(P.map((v, i) => v + k * d[i])) === (pieno !== false); if (!f(0.0137)) return 0; const lato = v => { let a = 0.0137; while (a < 200 && f(v * (a + 0.0491))) a += 0.0491; let b = a + 0.0491; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (f(v * m)) a = m; else b = m; } return a; }; return r1(lato(1) + lato(-1)); }
const testo = (c, v) => { const P = L.LISTA.find(x => L.chiave(x) === c), k = v ? 1 + P[2].findIndex(x => x[0] === v) : 0; return (L.motivo(P, k).match(/\d+(?:,\d+)?/g) || []).map(Number); }, dice = (c, v, a) => t(c + ' ' + (v || 'giusto') + ' misure', testo(c, v).join() === a.join(), testo(c, v).join() + ' / ' + a.join());
const vuoto = (g, p, v, P, d, i) => tratto(sol(g, p, v, i), P, d, false), pieno = (g, p, v, P, d, i) => tratto(sol(g, p, v, i), P, d);
/* il foro della puleggia ha la cava sopra: si misura di traverso, lungo y */
dice('puleggia-puleggia', 'foro16', [vuoto('puleggia', 'puleggia', 'foro16', [20, 0, 0], [0, 1, 0]), pieno('puleggia', 'albero', undefined, [20, 0, -1], [0, 1, 0]) > 21.8 ? 22 : 0]); dice('puleggia-puleggia', '', [vuoto('puleggia', 'puleggia', undefined, [20, 0, 0], [0, 1, 0])]);
t('la cava del mozzo è più alta della linguetta', sol('puleggia', 'linguetta').box[1][2] < 14.29 && !sol('puleggia', 'puleggia').dentro([20, 0, 14.2]) && sol('puleggia', 'puleggia').dentro([20, 0, 14.4])); dice('puleggia-albero', '', [pieno('puleggia', 'albero', undefined, [50, 0, 0], Z)]);
dice('piastrina-piastrina', 'piccola', [r1(2 * sol('piastrina', 'piastrina', 'piccola').box[1][2]), pieno('piastrina', 'albero', undefined, [32, 0, 0], [0, 1, 0])]); dice('rullo-asse', 'larghi', [vuoto('rullo', 'asse', 'larghi', [-74, 0, 60], X), pieno('rullo', 'spina', undefined, [-74, 0, 60], X)]); dice('rullo-asse', '', [vuoto('rullo', 'asse', undefined, [-74, 0, 60], X)]);
dice('rullo-supporto', 'foro28', [vuoto('rullo', 'supporto', 'foro28', [60, 0, 60], Z, 1), pieno('rullo', 'asse', undefined, [0, 0, 60], Z)]); t('foro del rullo da 28', vuoto('rullo', 'rullo', undefined, [40, 0, 60], Z) === 28); dice('rullo-supporto', '', [vuoto('rullo', 'supporto', undefined, [60, 0, 60], Z, 1), 5]); t('foro della spina nel supporto', vuoto('rullo', 'supporto', undefined, [74, 0, 45], X, 1) === 5 && vuoto('rullo', 'supporto', undefined, [74, 0, 75], X, 1) === 5);
dice('ruota-forcella', 'stretta', [vuoto('ruota', 'forcella', 'stretta', [0, 0, 80], X)]); t('mozzo lungo quanto lo spazio della forcella stretta', pieno('ruota', 'ruota', undefined, [0, 0, 35], X) === 40); dice('ruota-forcella', 'fori26', [vuoto('ruota', 'forcella', 'fori26', [-30, 0, 50], Z), pieno('ruota', 'perno', undefined, [0, 0, 50], Z)]); dice('ruota-forcella', '', [vuoto('ruota', 'forcella', undefined, [-30, 0, 50], Z)]);
dice('ruota-ruota', 'foro18', [vuoto('ruota', 'ruota', 'foro18', [0, 0, 50], Z), 2 * (sol('ruota', 'bronzina').box[1][2] - 50)]); dice('ruota-ruota', 'largo', [pieno('ruota', 'ruota', 'largo', [0, 0, 35], X)]); t('spazio tra i bracci', vuoto('ruota', 'forcella', undefined, [0, 0, 80], X) === 48); dice('ruota-ruota', '', [vuoto('ruota', 'ruota', undefined, [0, 0, 50], Z), pieno('ruota', 'ruota', undefined, [0, 0, 35], X)]);

/* colonne: tra quelle proposte, quelle con i fogli più grandi */
for (let k = 0; k < 300; k++) { const w = 20 + rnd() * 180, l = 20 + rnd() * 120, W = 300 + rnd() * 1200, H = 400 + rnd() * 700, sc = n => Math.min((W / n - 14) / w, (H / Math.ceil(4 / n) - 50) / l), c = L.colonne(w, l, W, H, [2, 4]); if (sc(c) < Math.max(sc(2), sc(4)) / 1.03) t('colonne', false, [w, l, W, H, c].join()); } t('colonne provate', true);
console.log('lab_particolare_disegno: ' + ok + ' OK, ' + ko + ' KO'); if (ko) process.exit(1);
