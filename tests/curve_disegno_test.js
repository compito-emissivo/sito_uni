/* Test delle curve sul Tavolo da disegno: linea liscia per i punti, confronto con la curva vera, agganci, linee di richiamo, riga e compasso a mano,
 * compenetrazioni con misure a caso (ogni punto delle curve rifatto con le equazioni dei due solidi, senza usare il motore delle viste). */
const D = '../materie/disegno/', S = require(D + 'core/solidi.js'), F = require(D + 'core/foglio.js'), K = require(D + 'core/curve.js'), A = require(D + 'core/agganci.js'), T = require(D + 'core/tavolo.js'), C = require(D + 'b3/casi.js'), Q = require(D + 'b3/atlante.js')._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; if (ko < 40) console.log('FAIL', n, i === undefined ? '' : JSON.stringify(i).slice(0, 300)); } }
let seme = 7; function cas() { seme = (seme * 48271) % 2147483647; return seme / 2147483647; }
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/* punti a distanza circa "passo" lungo una spezzata, estremi compresi */
function ogni(p, passo) { const L = K.lunga(p), n = Math.max(3, Math.round(L / passo) + 1), o = []; let s = 0, j = 0; for (let i = 0; i < n; i++) { const m = L * i / (n - 1); while (j < p.length - 2 && s + dist(p[j + 1], p[j]) < m) { s += dist(p[j + 1], p[j]); j++; } const u = Math.max(0, Math.min(1, (m - s) / dist(p[j + 1], p[j]))); o.push([p[j][0] + u * (p[j + 1][0] - p[j][0]), p[j][1] + u * (p[j + 1][1] - p[j][1])]); } return o; }

/* ---- linea liscia ---- */
const giro = Array.from({ length: 12 }, (_, i) => [20 * Math.cos(i * Math.PI / 6), 20 * Math.sin(i * Math.PI / 6)]), tondo = K.liscia(giro, true);
t('cerchio da 12 punti', tondo.every(q => Math.abs(Math.hypot(q[0], q[1]) - 20) < 0.02) && dist(tondo[0], tondo[tondo.length - 1]) < 1e-9 && Math.abs(K.lunga(tondo) - 40 * Math.PI) < 0.1);
const mezza = Array.from({ length: 9 }, (_, i) => [30 * Math.cos(i * Math.PI / 8), 12 * Math.sin(i * Math.PI / 8)]);
t('mezza ellisse da 9 punti', K.liscia(mezza).every(q => Math.abs(Math.hypot(q[0] / 30, q[1] / 12) - 1) < 0.006));
t('passa per i punti segnati', [giro, mezza].every(P => { const L = K.liscia(P); return P.every(p => L.some(q => dist(p, q) < 1e-9)); }));
t('una retta resta retta', K.liscia([[0, 0], [3, 1.5], [10, 5], [12, 6]]).every(q => Math.abs(q[1] - q[0] / 2) < 1e-9));
const par = K.liscia([[0, 0], [1, 1], [2, 4]]); t('tre punti: niente numeri rotti', par.length > 8 && par.every(q => isFinite(q[0]) && isFinite(q[1])));
t('punti ripetuti', K.liscia([[0, 0], [0, 0], [5, 2], [5, 2], [9, 0]]).every(q => isFinite(q[0] + q[1]))); t('due punti', K.liscia([[0, 0], [4, 0]]).length === 2);
t('distanza da una spezzata', Math.abs(K.lontano([5, 3], [[0, 0], [10, 0]]) - 3) < 1e-12 && Math.abs(K.lontano([13, 4], [[0, 0], [10, 0]]) - 5) < 1e-12);

/* ---- confronto delle curve: tutte le viste con curve dei casi fissi ---- */
let viste = 0;
C.CASI.forEach(c => ['A', 'B', 'C'].forEach(v => {
 const V = C.vista(c, v); if (!V.curve.length) return; viste++; const E = V.curve.map(k => ({ p: k.p, tipo: k.tipo })), n = c.id + ' ' + v;
 let q = K.confronta(E, E.map(k => ({ p: k.p, t: k.tipo }))); t(n + ' esatta', !q.mancanti.length && !q.sbagliate.length && !q.troppo.length && q.scarto.max < 0.02, q.scarto);
 const M = E.map(k => ({ p: K.liscia(ogni(k.p, 4), dist(k.p[0], k.p[k.p.length - 1]) < 0.05), t: k.tipo })); q = K.confronta(E, M); t(n + ' punti ogni 4 mm', !q.mancanti.length && !q.sbagliate.length && !q.troppo.length && q.scarto.max < 0.5, q.scarto);
 const mm = E.map(k => ({ p: K.liscia(ogni(k.p, 5).map(p => p.map(x => Math.round(2 * x) / 2)), dist(k.p[0], k.p[k.p.length - 1]) < 0.05), t: k.tipo })); q = K.confronta(E, mm); t(n + ' punti ogni 5 mm al mezzo millimetro', !q.mancanti.length && !q.sbagliate.length && !q.troppo.length, [q.scarto, q.mancanti.length, q.troppo.length]);
 q = K.confronta(E, M.map(k => ({ p: k.p.map(p => [p[0] + 1.5, p[1] + 1.5]), t: k.t }))); t(n + ' spostata di 2 mm: rifiutata', q.mancanti.length + q.troppo.length > 0);
 E.forEach((k, i) => {
  if (K.lunga(k.p) < 3) return; q = K.confronta(E, E.filter((_, j) => j !== i).map(k => ({ p: k.p, t: k.tipo }))); t(n + ' senza la ' + i, q.mancanti.length > 0 && !q.troppo.length);
  q = K.confronta(E, E.map((k, j) => ({ p: k.p, t: j === i ? (k.tipo === 'v' ? 'n' : 'v') : k.tipo }))); t(n + ' tipo sbagliato ' + i, q.sbagliate.length > 0);
 });
}));
t('viste con curve provate', viste > 15, viste);
/* scarto misurato = spostamento fatto apposta */
const ret = [{ p: Array.from({ length: 41 }, (_, i) => [i, 10 * Math.sin(i / 8)]), tipo: 'v' }]; [0.4, 0.8].forEach(d => { const q = K.confronta(ret, [{ p: ret[0].p.map(p => [p[0], p[1] + d]), t: 'v' }]); t('scarto ' + d, q.scarto.max <= d + 1e-6 && q.scarto.max > d * 0.75 && !q.mancanti.length, q.scarto); });
/* una curva sola che ne ripassa tre: è la stessa linea */
const pic = C.trova('conopiccolo'), VB = C.vista(pic, 'B'), destra = VB.curve.filter(k => k.tipo === 'v' && k.p[0][0] > pic.dim[0] / 2).map(k => k.p); t('cono e cilindro piccolo: tre pezzi in vista a destra', destra.length === 3, destra.length);
if (destra.length === 3) { const tutti = [].concat(...destra).sort((a, b) => Math.atan2(a[1] - 40, a[0] - 75) - Math.atan2(b[1] - 40, b[0] - 75)); const su = tutti.map(p => p).sort((a, b) => a[1] - b[1]), una = K.liscia(ogni(su, 3.5)), z = T.confronta({ linee: [], archi: [], curve: VB.curve.filter(k => k.tipo === 'v' && k.p[0][0] > 50) }, [{ k: 's', t: 'v', P: ogni(su, 3.5), L: una }], { assi: false }); t('una curva sola al posto di tre pezzi', z.ok, T.commenti(z)); }

/* ---- nessuna curva ripete un cerchio o una riga ---- */
C.CASI.forEach(c => ['A', 'B', 'C'].forEach(v => { const V = C.vista(c, v); V.curve.forEach((k, i) => { const su = k.p.every(p => V.archi.some(a => (a.tipo === 'v' || a.tipo === k.tipo) && a.a1 - a.a0 > 6.28 && Math.abs(dist(p, a.c) - a.r) < 0.01) || V.linee.some(l => (l.tipo === 'v' || l.tipo === k.tipo) && S._geo.distSeg(p, l.a, l.b) < 0.009)); t(c.id + ' ' + v + ' curva ' + i + ' non è un doppione', !su); }); }));

/* ---- riga e compasso a mano, linee già stampate ---- */
const base = { linee: [{ a: [0, 0], b: [40, 0], tipo: 'v' }, { a: [40, 0], b: [40, 25], tipo: 'v' }], archi: [{ c: [15, 12], r: 6, a0: 0, a1: 2 * Math.PI, tipo: 'v' }], curve: [], assi: [] };
const mano = d => [{ k: 'l', t: 'v', a: [0, d], b: [40, d] }, { k: 'l', t: 'v', a: [40 - d, 0], b: [40 - d, 25] }, { k: 'c', t: 'v', c: [15 + d, 12], r: 6 - d, a0: 0, a1: 2 * Math.PI }];
t('a mano: 0,4 mm va bene', T.confronta(base, mano(0.4), { mano: true }).ok); t('a mano: 1,2 mm no', !T.confronta(base, mano(1.2), { mano: true }).ok); t('senza opzione niente tolleranza', !T.confronta(base, mano(0.4)).ok);
t('riga storta rifiutata', !T.confronta(base, [{ k: 'l', t: 'v', a: [0, 0], b: [40, 4] }].concat(mano(0).slice(1)), { mano: true }).ok);
const meta = { linee: [base.linee[1]], archi: [], curve: [], assi: [], anche: { linee: [base.linee[0]], archi: base.archi, assi: [] } };
t('già stampate: non servono', T.confronta(meta, mano(0).slice(1, 2)).ok); t('già stampate: si possono ripassare', T.confronta(meta, mano(0)).ok); t('già stampate: il resto serve', !T.confronta(meta, mano(0).slice(0, 1)).ok);
t('le linee di costruzione non contano', T.confronta(base, mano(0).concat([{ k: 'l', t: 'f', a: [3, 3], b: [30, 17] }])).ok);
/* compasso al posto di una curva: il commento lo dice */
const el = { linee: [], archi: [], curve: [{ p: Array.from({ length: 61 }, (_, i) => [20 * Math.cos(i * Math.PI / 60), 18.6 * Math.sin(i * Math.PI / 60)]), tipo: 'v' }], assi: [] }, comp = T.confronta(el, [{ k: 'c', t: 'v', c: [0, -0.6], r: 19.6, a0: 0.2, a1: Math.PI - 0.2 }]);
t('compasso al posto della curva', !comp.ok && T.commenti(comp).some(x => /strumento Curva/.test(x)), T.commenti(comp));

/* ---- agganci ---- */
const E = [{ k: 'l', a: [0, 0], b: [40, 0] }, { k: 'l', a: [10, -5], b: [10, 25] }, { k: 'c', c: [25, 0], r: 8, a0: 0, a1: Math.PI }], N = A.punti(E, []), ha = (x, y, tipo) => N.some(q => dist(q.p, [x, y]) < 0.01 && (!tipo || q.tipo === tipo));
t('estremi', ha(0, 0, 'estremo') && ha(40, 0, 'estremo') && ha(10, 25, 'estremo')); t('incrocio di due righe', ha(10, 0, 'incrocio')); t('centro', ha(25, 0, 'centro')); t('quarto di cerchio', ha(25, 8, 'quarto')); t('estremi dell\'arco', ha(33, 0, 'estremo') && ha(17, 0, 'estremo')); t('niente quarto dove l\'arco non c\'è', !ha(25, -8));
let contati = 0; for (let i = 0; i < 400; i++) { // incroci a caso rifatti con la distanza dalle due linee
 const r = () => -30 + 60 * cas(), l = { k: 'l', a: [r(), r()], b: [r(), r()] }, m = i % 2 ? { k: 'l', a: [r(), r()], b: [r(), r()] } : { k: 'c', c: [r() / 2, r() / 2], r: 5 + 15 * cas(), a0: 0, a1: 2 * Math.PI }, P = A.incroci(l, m), f = q => m.k === 'l' ? K.lontano(q, [m.a, m.b]) : Math.abs(dist(q, m.c) - m.r);
 let vere = 0, orlo = false, prima = null; for (let k = 0; k <= 4000; k++) { const u = k / 4000, q = [l.a[0] + u * (l.b[0] - l.a[0]), l.a[1] + u * (l.b[1] - l.a[1])], s = m.k === 'l' ? Math.sign((m.b[0] - m.a[0]) * (q[1] - m.a[1]) - (m.b[1] - m.a[1]) * (q[0] - m.a[0])) : Math.sign(dist(q, m.c) - m.r); if (prima !== null && s !== prima && f(q) < 1) { vere++; if (k < 20 || k > 3980 || (m.k === 'l' && (f(q) > 0.05 || Math.min(dist(q, m.a), dist(q, m.b)) < 0.3))) orlo = true; } prima = s; }
 if (m.k === 'c' && Math.abs(K.lontano(m.c, [l.a, l.b]) - m.r) < 0.05) orlo = true; // tangente o quasi
 t('incroci sulle due linee', P.every(q => f(q) < 0.03 && K.lontano(q, [l.a, l.b]) < 0.03)); if (!orlo) { contati++; t('numero di incroci', P.length === vere, [P.length, vere, l, m]); }
}
t('incroci contati', contati > 300, contati);
t('incrocio con una costruzione segnato', A.punti([{ k: 'l', t: 'f', a: [0, 5], b: [40, 5] }], E).some(q => q.fine && dist(q.p, [10, 5]) < 1e-6) && !N.some(q => q.fine));
t('il più vicino entro il raggio', A.vicino(N, [10.8, 0.5], 2).p[0] === 10 && A.vicino(N, [10, 12], 2) === null); const pie = A.piede(E, [30, 1.5], 3); t('punto sulla linea', pie && Math.abs(pie.p[1]) < 1e-9 && Math.abs(pie.p[0] - 30) < 1e-9);
const cur = { k: 's', L: K.liscia(mezza) }; t('incrocio riga e curva', A.incroci({ k: 'l', a: [0, 0], b: [0, 20] }, cur).some(q => Math.abs(q[1] - 12) < 0.02));

/* ---- linee di richiamo: portano davvero al punto nelle altre viste ---- */
for (let i = 0; i < 300; i++) {
 const dim = [30 + 5 * Math.floor(12 * cas()), 30 + 5 * Math.floor(8 * cas()), 30 + 5 * Math.floor(8 * cas())], pos = F.posti(dim), X = dim.map(d => d * cas()), su = { A: [X[0], X[2]], B: [X[0], X[1]], C: [-X[1], X[2]] }, foglio = v => [su[v][0] + pos[v][0], su[v][1] + pos[v][1]];
 'ABC'.split('').forEach(da => 'ABC'.split('').forEach(a => { if (da === a) return; const R = T.richiamo(foglio(da), dim, pos, a), q = foglio(a); t('richiamo ' + da + ' → ' + a, R.da === da && R.linee.some(l => K.lontano(q, l) < 1e-6), [X, dim]); }));
}
t('fuori dalle viste niente richiamo', T.richiamo([-200, 300], [40, 40, 40], F.posti([40, 40, 40]), 'A').linee.length === 0);

/* ---- compenetrazioni con misure a caso ---- */
/* scarto di un punto (vista v) dalle equazioni dei due solidi; davanti = il punto è sulla metà rivolta a chi guarda */
function scarti(c, v, p) {
 const n = c.id.split('-'), m = n.slice(1).map(Number), o = []; function prova(x, y, z, davanti) { if (![x, y, z].every(isFinite)) return; let d; if (n[0] === 'cc') { const cy = Math.max(m[0], m[5] + m[1]), ye = cy - m[5]; d = Math.max(Math.abs(Math.hypot(x - m[2] / 2, y - cy) - m[0]), Math.abs(Math.hypot(y - ye, z - m[4]) - m[1])); } else if (n[0] === 'pc') d = Math.max(Math.abs(Math.abs(x - m[0]) + Math.abs(y - m[2] / 2) - m[0]) / Math.SQRT2, Math.abs(Math.hypot(x - m[0], z - m[4]) - m[1])); else { const cx = m[3] / 2, cy = c.dim[1] / 2; d = Math.max(Math.abs(Math.hypot(x - cx, y - cy) - m[0] * (1 - z / m[1])), Math.abs(Math.hypot(y - cy, z - m[4]) - m[2])); } o.push([d, davanti]); }
 const rad = (r, d) => Math.sqrt(Math.max(0, r * r - d * d));
 if (n[0] === 'cc') { const cy = Math.max(m[0], m[5] + m[1]), ye = cy - m[5]; if (v === 'A') { const h = rad(m[1], p[1] - m[4]); prova(p[0], ye - h, p[1], true); prova(p[0], ye + h, p[1], false); } else if (v === 'B') { const h = rad(m[1], p[1] - ye); prova(p[0], p[1], m[4] + h, true); prova(p[0], p[1], m[4] - h, false); } else { const h = rad(m[0], -p[0] - cy); prova(m[2] / 2 - h, -p[0], p[1], true); prova(m[2] / 2 + h, -p[0], p[1], false); } }
 else if (n[0] === 'pc') { if (v === 'A') { const h = m[0] - Math.abs(p[0] - m[0]); prova(p[0], m[2] / 2 - h, p[1], true); prova(p[0], m[2] / 2 + h, p[1], false); } else if (v === 'B') { const h = rad(m[1], p[0] - m[0]); prova(p[0], p[1], m[4] + h, true); prova(p[0], p[1], m[4] - h, false); } else { const h = rad(m[1], p[1] - m[4]); prova(m[0] - h, -p[0], p[1], true); prova(m[0] + h, -p[0], p[1], false); } }
 else { const cy = c.dim[1] / 2; if (v === 'A') { const h = rad(m[2], p[1] - m[4]); prova(p[0], cy - h, p[1], true); prova(p[0], cy + h, p[1], false); } else if (v === 'B') { const h = rad(m[2], p[1] - cy); prova(p[0], p[1], m[4] + h, true); prova(p[0], p[1], m[4] - h, false); } else { const R = m[0] * (1 - p[1] / m[1]), h = rad(R, -p[0] - cy); prova(m[3] / 2 - h, -p[0], p[1], true); prova(m[3] / 2 + h, -p[0], p[1], false); } }
 return o;
}
const TL = { assi: false, mano: true }; let casi = 0, punti = 0; const tipi = {};
for (let l = 1; l <= 3; l++) for (let i = 0; i < 40; i++) {
 const c = C.genera(l, cas), p = Q.perTavolo(c, l), n = c.id; casi++; tipi[l + c.id.slice(0, 2)] = 1; t(n + ' ha viste da disegnare', p.viste.length > 0 && p.viste.indexOf(p.chiave) >= 0, p.viste);
 const bA = C.vista(c, 'A').box, bB = C.vista(c, 'B').box; t(n + ' ingombro', Math.abs(bA[2] - bA[0] - c.dim[0]) < 0.05 && Math.abs(bA[3] - bA[1] - c.dim[2]) < 0.05 && Math.abs(bB[3] - bB[1] - c.dim[1]) < 0.05 && Math.abs(bA[0]) < 0.05 && Math.abs(bB[1]) < 0.05, [c.dim, bA, bB]);
 t(n + ' misure scritte nel testo', c.dati.match(/\d+/g).length >= 4);
 p.viste.forEach(v => {
  const parti = p.parti(v), R = Object.assign({ anche: parti.resto }, parti.curva), sol = T.soluzione(R); let z = T.confronta(R, sol, TL); t(n + ' ' + v + ' soluzione accettata', z.ok, T.commenti(z)); t(n + ' ' + v + ' foglio vuoto rifiutato', !T.confronta(R, [], TL).ok);
  z = T.confronta(R, T.soluzione(p.vista(v)), TL); t(n + ' ' + v + ' tutta la vista ripassata', z.ok, T.commenti(z)); z = T.confronta(p.vista(v), T.soluzione(p.vista(v)), { mano: true }); t(n + ' ' + v + ' vista intera', z.ok, T.commenti(z));
  z = T.confronta(R, sol.map(e => e.k === 's' ? { k: 's', t: e.t, P: e.P, L: e.L.map(q => [q[0] + 1.3, q[1] + 1.3]) } : e), TL); if (R.curve.some(k => K.lunga(k.p) > 6)) t(n + ' ' + v + ' curva spostata rifiutata', !z.ok);
  R.curve.forEach(k => { for (let j = 1; j < k.p.length - 1; j += Math.max(1, k.p.length >> 3)) { punti++; const s = scarti(c, v, k.p[j]), min = Math.min(...s.map(x => x[0])); t(n + ' ' + v + ' punto sui due solidi', min < 0.06, [k.p[j], s]); if (k.tipo === 'v') t(n + ' ' + v + ' in vista = davanti', s.some(x => x[1] && x[0] < 0.06), [k.p[j], s]); } });
 });
}
t('tipi di caso', Object.keys(tipi).length >= 5, tipi); t('punti controllati', punti > 1500, punti);
t('stesso caso dallo stesso generatore', JSON.stringify(C.genera(2, (() => { let s = 5; return () => (s = (s * 48271) % 2147483647) / 2147483647; })()).id) === JSON.stringify(C.genera(2, (() => { let s = 5; return () => (s = (s * 48271) % 2147483647) / 2147483647; })()).id));
/* casi fissi sul tavolo: vista di partenza fra quelle offerte, soluzione accettata */
C.CASI.forEach(c => { const p = Q.perTavolo(c); t(c.id + ' sul tavolo', p.viste.indexOf(p.chiave) >= 0 && p.liv >= 1 && p.liv <= 3); p.viste.forEach(v => { const q = p.parti(v), R = Object.assign({ anche: q.resto }, q.curva), z = T.confronta(R, T.soluzione(R), TL); t(c.id + ' ' + v + ' accettata', z.ok, T.commenti(z)); }); });
console.log('curve_disegno: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
