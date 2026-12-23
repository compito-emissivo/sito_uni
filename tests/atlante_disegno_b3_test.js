/* Test dei laboratori del Blocco 3 di disegno: i punti dei metodi stanno su entrambe le superfici (equazioni riscritte qui) e sulle
 * linee calcolate dal motore; metodi diversi danno la stessa curva; domande numeriche ricalcolate per altra via. */
const S = require('../materie/disegno/core/solidi.js'), C = require('../materie/disegno/b3/casi.js'), A = require('../materie/disegno/b3/atlante.js'), K = A._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('FAIL', n, i === undefined ? '' : JSON.stringify(i).slice(0, 300)); } }
const { abs, hypot, sqrt, max, min, PI, SQRT1_2: q2 } = Math;
/* distanza con segno da ogni superficie, scritta dalle misure del testo */
const rombo = (cx, cy, a) => P => abs(P[0] - cx) + abs(P[1] - cy) - a, esa = (cx, cy, ap) => P => max(...[0, 1, 2, 3, 4, 5].map(i => (P[0] - cx) * Math.cos(PI / 6 + i * PI / 3) + (P[1] - cy) * Math.sin(PI / 6 + i * PI / 3))) - ap;
const cono = (cx, cy, r, h, z0 = 0) => P => hypot(P[0] - cx, P[1] - cy) - r * (1 - (P[2] - z0) / h), cilX = (y, z, r) => P => hypot(P[1] - y, P[2] - z) - r, cilY = (x, z, r) => P => hypot(P[0] - x, P[2] - z) - r, cilZ = (x, y, r) => P => hypot(P[0] - x, P[1] - y) - r;
const EQ = {
 prismi: [rombo(35, 45, 25), P => max(P[0] - 45, abs(P[2] - 35) * 1.8 - P[0])], prismacil: [rombo(30, 45, 30), cilY(30, 40, 20)], piramide: [P => max(abs(P[0] - 25), abs(P[1] - 30)) - 25 * (1 - P[2] / 90), cilY(25, 40, 18)],
 matita: [esa(30, 15 * sqrt(3), 15 * sqrt(3)), cono(30, 15 * sqrt(3), 30, 80, 30)], dado: [esa(46 / sqrt(3), 23, 23), P => hypot(P[0] - 46 / sqrt(3), P[1] - 23) - 22 - (30 - P[2]) * sqrt(3)],
 conocil: [cono(40, 30, 30, 90), cilX(30, 35, 20)], conopiccolo: [cono(50, 40, 40, 70), cilX(40, 25, 14)], cilindri: [cilZ(45, 25, 25), cilX(25, 35, 15)], sghembi: [cilZ(45, 25, 25), cilX(12, 35, 12)],
 semicono: [cono(0, 30, 30, 70), P => { const h = P[0] * sqrt(3) / 2 + (P[2] - 25) / 2; return sqrt(P[0] ** 2 + (P[1] - 30) ** 2 + (P[2] - 25) ** 2 - h * h) - 12.5; }],
 sfera: [P => max(hypot(P[0] - 55, P[1] - 55, P[2]) - 55, P[0] - 55, -P[2]), P => { const h = (P[2] - (P[0] - 55)) * q2; return sqrt((P[0] - 55) ** 2 + (P[1] - 55) ** 2 + P[2] ** 2 - h * h) - 25; }],
 raccordo: [P => abs(P[1] - 25) - 25, P => (hypot(P[0] - 45, P[1] - 25) - 45) ** 2 + (P[2] - 40) ** 2 - 625]
};
const seg = S._geo.distSeg;
function distVista(R, p) { let m = 1e9; R.linee.forEach(l => { m = min(m, seg(p, l.a, l.b)); }); R.curve.forEach(c => { for (let i = 0; i + 1 < c.p.length; i++) m = min(m, seg(p, c.p[i], c.p[i + 1])); }); R.archi.forEach(a => { const an = Math.atan2(p[1] - a.c[1], p[0] - a.c[0]); let d = an - a.a0; while (d < 0) d += 2 * PI; while (d > 2 * PI) d -= 2 * PI; if (d <= a.a1 - a.a0 + 0.02 || d > 2 * PI - 0.02) m = min(m, abs(hypot(p[0] - a.c[0], p[1] - a.c[1]) - a.r)); }); return m; }
t('dodici casi', C.CASI.length === 12 && C.CASI.every(c => EQ[c.id]));
C.CASI.forEach(c => {
 Object.keys(c.metodi).forEach(k => { const m = c.metodi[k]; let n = 0, su = 0, dis = 0; for (let i = 0; i <= 60; i++) { m.punti(m.par[0] + (m.par[1] - m.par[0]) * i / 60).forEach(P => { n++; su = max(su, ...EQ[c.id].map(f => abs(f(P)))); 'ABC'.split('').forEach(v => { dis = max(dis, distVista(C.vista(c, v), C.pr(v, P))); }); }); }
  t(c.id + ' ' + k + ': punti trovati', n > 15, n); t(c.id + ' ' + k + ': sulle due superfici', su < 1e-4, su); t(c.id + ' ' + k + ': sulle linee delle tre viste', dis < 0.12, dis); });
 c.notevoli.forEach(x => { const m = c.metodi[x[0]]; t(c.id + ' punto notevole ' + x[1].toFixed(2), m.punti(x[1]).length > 0 && x[1] >= m.par[0] - 1 && x[1] <= m.par[1] + 1); });
 /* la vista iniziale non regala la curva */
 Object.keys(c.metodi).forEach(k => { const R = K.iniziale(c, c.metodi[k].riporta, true); t(c.id + ' curva coperta', !R.curve.length); });
 const ing = ['A', 'B', 'C'].map(v => C.vista(c, v).box), d = c.dim; t(c.id + ' ingombro', abs(ing[0][2] - ing[0][0] - d[0]) < 0.05 && abs(ing[0][3] - ing[0][1] - d[2]) < 0.05 && abs(ing[1][3] - ing[1][1] - d[1]) < 0.05, ing);
});
/* limiti del metodo delle sfere: appena sotto il minimo non ci sono punti */
[['conocil', 20], ['cilindri', 25], ['semicono', 45 * 30 / hypot(30, 70)], ['conopiccolo', 40 * (1 - 25 / 70) * 70 / hypot(70, 40)]].forEach(([id, R]) => { const m = C.trova(id).metodi.sfere; t(id + ' sfera limite', m.punti(R + 1e-6).length > 0 && m.punti(R - 0.01).length === 0); });
/* estremi dichiarati */
const alto = id => Math.max(...C.fitti(C.trova(id), 2000).map(P => P[2])); t('matita: punto più alto', abs(alto('matita') - 40.5) < 0.05 && C.trova('matita').metodi.piani.punti(40.72).length === 0 && C.trova('matita').metodi.piani.punti(40.71).length > 0); t('raccordo: punto più alto', abs(alto('raccordo') - 25) < 0.02);
/* clic: solo il punto giusto entro la tolleranza */
{ const m = C.trova('cilindri').metodi.piani, P = m.punti(45); t('clic giusto', K.combacia(P, 'B', [P[0][0] + 0.5, P[0][1]], 1.5).length === 1); t('clic sbagliato', K.combacia(P, 'B', [45, 25], 1.5).length === 0); t('due punti sovrapposti di fronte', K.combacia(P, 'A', C.pr('A', P[0]), 1.5).length === 2); t('proposte lontane da quelle fatte', K.proposte(m, [30]).every(k => abs(k - 30) >= 2)); }
/* linee nascoste: controllo diretto lanciando raggi a passi fitti dal punto verso chi guarda */
K.misti().forEach(([c, v]) => { const V = S.VISTE[v]; K.elementi(c, v).forEach(e => { if (!e.k) return; const p = e.k.p[Math.floor(e.k.p.length / 2)], P = C.fitti(c, 3000).filter(X => { const z = C.pr(v, X); return hypot(z[0] - p[0], z[1] - p[1]) < 0.06; }); if (!P.length) return; const lib = P.some(X => { let n = 0; for (let s = 0.4; s < 160; s += 0.2) if (c.solido.dentro([0, 1, 2].map(i => X[i] - s * V.l[i]))) n++; return n <= 1; }); t(c.id + v + ' curva ' + e.tipo, lib === (e.tipo === 'v'), p); }); });
K.misti().forEach(([c, v]) => { const E = K.elementi(c, v), G = K.gruppi(E, C.vista(c, v).box); t(c.id + v + ' gruppi', G.length === E.length && G.every((g, i) => g.includes(i) && g.every(j => E[j].tipo === E[i].tipo)) && new Set(G).size <= 18, new Set(G).size); });
t('viste con linee nascoste', K.misti().length >= 8);
/* due cilindri: numero di curve contato sulla figura, non con la regola */
function conta(D, d, e) { const R = D / 2, r = d / 2, n = 720, v = []; for (let i = 0; i < n; i++) { const y = e + r * Math.cos(2 * PI * (i + 0.5) / n); v.push(abs(y) < R); } const pieno = v.every(x => x), archi = v.filter((x, i) => x && !v[(i + n - 1) % n]).length; return pieno ? 2 : archi; } // angoli del cilindro d che bucano D: tutti → due curve (entrata e uscita); altrimenti un anello per ogni arco
for (let i = 0; i < 300; i++) { const st = {}, x = K.genCil('quante', st), g = x.opz[x.ok], n = conta(st.D, st.d, st.e); t('quante', new Set(x.opz).size === 4 && (/^due ellissi/.test(g) ? st.D === st.d && !st.e : /tangenti/.test(g) ? abs(st.e - abs(st.D - st.d) / 2) < 1e-9 : /^due curve/.test(g) ? n === 2 : n === 1), [st, g, n]);
 const y = K.genCil('freccia', {}), [D, d] = y.misure; t('rientro', abs((D / 2 - y.atteso) ** 2 + (d / 2) ** 2 - (D / 2) ** 2) < 1e-6 && y.atteso > 0 && y.atteso < D / 2);
 const z = K.genCil('semplice', {}), r = z.misure[1] / z.misure[0]; t('semplificata', /dritto/.test(z.opz[z.ok]) === r <= 0.2 && /arco/.test(z.opz[z.ok]) === (r > 0.2 && r <= 0.5) && /incrociati/.test(z.opz[z.ok]) === (r === 1), z.misure);
 let s = {}, e = K.genNum('piano', s), F = s.fig, P = [e.atteso, sqrt(F.r ** 2 - (F.k - F.zc) ** 2), F.k]; t('punto con il piano', abs(cono(0, 0, F.rb, F.H)(P)) < 1e-6 && abs(cilX(0, F.zc, F.r)(P)) < 1e-6, [F, e.atteso]);
 e = K.genNum('sfera', s = {}); F = s.fig; let dc = 1e9; for (let u = 0; u <= 1; u += 1e-4) dc = min(dc, hypot(F.rb * (1 - u), F.H * u - F.zc)); t('sfera limite', abs(e.atteso - max(dc, F.r)) < 0.01, [F, e.atteso, dc]);
 e = K.genNum('matita', s = {}); F = s.fig; t('matita', abs(F.l * (1 - (e.atteso - F.zb) / F.H) - F.l * sqrt(3) / 2) < 1e-9); }
t('tavole: viste date e da fare diverse', K.TAVOLE.every(x => C.trova(x.c) && x.fare.length && x.fare.every(v => x.date.indexOf(v) < 0) && !/undefined|NaN/.test(K.foglioTav(x, true).svg + K.foglioTav(x, false).svg)));
console.log('atlante_disegno_b3: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
