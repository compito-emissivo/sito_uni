/* Test dei laboratori del Blocco 9 di disegno: figure delle filettature confrontate con il motore 3D, risposte ricalcolate per altra via. */
global.window = undefined; delete global.window;
const S = require('../materie/disegno/core/solidi.js'), T = require('../materie/disegno/core/tavolo.js'), D = require('../materie/disegno/b9/filetti.js'), A = require('../materie/disegno/b9/atlante.js'), K = A._core;
let ok = 0, ko = 0; function t(n, c, i) { if (c) ok++; else { ko++; console.log('KO ' + n, i === undefined ? '' : JSON.stringify(i).slice(0, 400)); } }
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6), Z = [0, 0, 1], SEZ = { sezione: { tratti: [[null, null, 0]] }, senzaAssi: true };
/* area di un poligono */
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
/* linee di tipo tp della figura, senza quelle che il motore non può conoscere (tolte) */
const segni = (f, tp, tolte) => f.el.filter(e => e.t === tp && tolte.indexOf(e.id) < 0).concat(f.dati.filter(e => e.t === tp && e.seg)).flatMap(e => e.seg.map(s => ({ k: 'l', t: tp === 'n' ? 'n' : 'v', a: [s[0], s[1]], b: [s[2], s[3]] })));
const uguale = (nome, R, tp, dis) => { const c = T.confronta({ linee: R.linee.filter(l => l.tipo === tp).map(l => ({ a: l.a, b: l.b, tipo: tp })), archi: [] }, dis, { assi: false }); t(nome, c.ok, { m: c.mancanti.map(e => [e.a, e.b]), x: c.troppo.map(e => [e.a, e.b]) }); };

/* 1. figure e motore 3D */
[16, 20, 24].forEach(d => {
 const R = d / 2, n = 0.8 * R, c = R - n, W = 1.4 * d, cil = (z0, r, h) => S.cilindro([0, 0, z0], Z, r, h), cono = (z0, r0, r1, h) => S.cono([0, 0, z0], Z, r0, r1, h), box = H => S.scatola(-W, -W, 0, 2 * W, 2 * W, H), p = n / Math.sqrt(3);
 const v = D.CASI.vite(d), V = S.vista(S.unione(cil(c, R, 3 * d - c), cono(0, n, R, c)), 'A', { senzaAssi: true });
 uguale('vite ' + d, V, 'v', segni(v, 'v', ['fine']).concat([{ k: 'l', t: 'v', a: [-R, 3 * d], b: [R, 3 * d] }]));
 const fp = D.CASI.passante(d), H1 = 1.6 * d, P = S.vista([{ solido: S.meno(box(H1), cil(-1, n, H1 + 2)) }], 'A', SEZ); uguale('foro passante ' + d, P, 'v', segni(fp, 'v', []));
 const H = 2.8 * d, L = H - 2.05 * d, fc = D.CASI.cieco(d), solC = S.meno(box(H), cil(L, n, H), cono(L - p, 0, n, p)), C = S.vista([{ solido: solC }], 'A', SEZ); uguale('foro cieco ' + d, C, 'v', segni(fc, 'v', ['fine']));
 const zoneArea = (f, parte) => f.zone.filter(z => z.parte === parte).reduce((s, z) => s + z.poli.reduce((q, x) => q + area(x), 0), 0), motore = R => R.zone.reduce((s, z) => s + z.area, 0);
 t('aree passante ' + d, near(zoneArea(fp, 'piastra'), motore(P), 0.01 * motore(P))); t('aree cieco ' + d, near(zoneArea(fc, 'piastra'), motore(C), 0.01 * motore(C)), [zoneArea(fc, 'piastra'), motore(C)]);
 const fn = D.CASI.nascosto(d), Nn = S.vista(solC, 'A', { senzaAssi: true }); uguale('foro nascosto ' + d, Nn, 'n', segni(fn, 'n', ['fondo', 'fine'])); uguale('blocco nascosto ' + d, Nn, 'v', segni(fn, 'v', []));
 const fa = D.CASI.avvitata(d), e = H - 1.2 * d, La = H - 2.2 * d, vt = S.unione(cil(e + c, R, 1.9 * d - c), cono(e, n, R, c)), Av = S.vista([{ solido: S.meno(box(H), cil(La, n, H), cono(La - p, 0, n, p), vt) }, { solido: vt, intero: true }], 'A', SEZ);
 uguale('vite nel foro ' + d, Av, 'v', segni(fa, 'v', ['fine']).concat([{ k: 'l', t: 'v', a: [-R, H + 0.7 * d], b: [R, H + 0.7 * d] }])); t('aree vite nel foro ' + d, near(zoneArea(fa, 'piastra'), motore(Av), 0.01 * motore(Av)), [zoneArea(fa, 'piastra'), motore(Av)]);
 const ce = D.CASI.estremita(d), ca = D.CASI.alto(d), g = (f, id) => f.el.find(x => x.id === id).arco; t('cerchi ' + d, g(ce, 'cresta')[2] === R && near(g(ce, 'fondo')[2], n) && near(g(ca, 'cresta')[2], n) && g(ca, 'fondo')[2] === R && near((g(ce, 'fondo')[4] - g(ce, 'fondo')[3]) / (2 * Math.PI), 0.75));
});
/* 2. correzione: la soluzione è giusta, ogni alterazione no; vale anche girando la figura */
Object.keys(D.CASI).forEach(k => [0, 1, 2, 3].forEach(q => {
 const f = D.gira(D.CASI[k](20), q), s = D.soluzione(f); t(k + ' soluzione ' + q, D.correggi(f, s.sc, s.ca).ok);
 f.el.forEach(e => ['v', 'f', 'n', 'a', null].filter(x => x !== e.t).forEach(x => { const sc = Object.assign({}, s.sc); if (x) sc[e.id] = x; else delete sc[e.id]; const C = D.correggi(f, sc, s.ca); t(k + ' ' + e.id + ' come ' + x, !C.ok && C.el.filter(r => !r.ok).length === 1); }));
 f.zone.forEach(z => { const ca = Object.assign({}, s.ca); if (ca[z.id]) delete ca[z.id]; else ca[z.id] = 45; t(k + ' zona ' + z.id, !D.correggi(f, s.sc, ca).ok); });
 const girato = {}; Object.keys(s.ca).forEach(z => { girato[z] = 180 - s.ca[z]; }); t(k + ' campitura nell\'altro verso', D.correggi(f, s.sc, girato).ok);
 if (Object.keys(s.ca).length > 1) { const mista = Object.assign({}, s.ca), z = Object.keys(mista)[0]; mista[z] = 180 - mista[z]; t(k + ' campitura mista', !D.correggi(f, s.sc, mista).ok); }
 f.el.forEach(e => { const a = e.arco, m = a ? [a[0] + a[2] * Math.cos((a[3] + a[4]) / 2 + 0.2), a[1] + a[2] * Math.sin((a[3] + a[4]) / 2 + 0.2)] : [0.63 * e.seg[0][0] + 0.37 * e.seg[0][2], 0.63 * e.seg[0][1] + 0.37 * e.seg[0][3]], w = D.vicina(f, m[0], m[1], 1.5); t(k + ' clic su ' + e.id, w && w.id === e.id, w && w.id); });
 t(k + ' svg pulito', !/NaN|undefined/.test(D.svgDi(f, s.sc, s.ca, { fantasma: true, C: D.correggi(f, {}, {}) })));
}));
/* campitura: lunghezza totale · passo = area */
Object.keys(D.CASI).forEach(k => D.CASI[k](20).zone.forEach(z => z.poli.forEach(p => { const L = D.campisci(p, 45, 0.05).reduce((s, l) => s + Math.hypot(l[2] - l[0], l[3] - l[1]), 0) * 0.05; t('campitura ' + k + ' ' + z.id, near(L, area(p), 0.01 * area(p) + 0.1), [L, area(p)]); })));

/* 3. metrica: tabella della slide 7, p. 24 [d, P, d2, d3, D1, As] */
[[3, 0.5, 2.675, 2.387, 2.459, 5.03], [6, 1, 5.35, 4.773, 4.917, 20.1], [8, 1.25, 7.188, 6.466, 6.647, 36.6], [10, 1.5, 9.026, 8.16, 8.376, 58], [12, 1.75, 10.863, 9.853, 10.106, 84.3], [16, 2, 14.701, 13.546, 13.835, 157], [20, 2.5, 18.376, 16.933, 17.294, 245], [24, 3, 22.051, 20.319, 20.752, 353], [30, 3.5, 27.727, 25.706, 26.211, 561], [36, 4, 33.402, 31.093, 31.67, 817]].forEach(r => { const m = D.metrica(r[0]); t('M' + r[0], m.P === r[1] && near(m.d2, r[2], 6e-4) && near(m.d3, r[3], 6e-4) && near(m.D1, r[4], 6e-4) && near(m.As, r[5], 0.005 * r[5]), m); });
Object.keys(D.FINI).forEach(d => t('passi fini M' + d, D.FINI[d].every(p => p < D.PASSO[d])));

/* 4. profili: vite e madrevite non si compenetrano, angoli dei fianchi, passo intero */
const interp = (P, x) => { for (let i = 1; i < P.length; i++) if (P[i][0] >= x && P[i][0] > P[i - 1][0]) return P[i - 1][1] + (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]) * (P[i][1] - P[i - 1][1]); return P[P.length - 1][1]; };
const pend = { metrica: [30, 30], whitworth: [27.5, 27.5], trapezia: [15, 15], sega: [3, 30] };
Object.keys(K.PROFILI).forEach(k => {
 const p = K.profilo(k); t(k + ' un passo', near(p.vite[0][0], 0) && near(p.vite[p.vite.length - 1][0], 1, 1e-3) && p.vite.every((q, i) => !i || q[0] >= p.vite[i - 1][0] - 1e-9));
 for (let x = 0.005; x < 1; x += 0.01) t(k + ' gioco ' + x.toFixed(3), interp(p.madre, x) >= interp(p.vite, x) - 2e-3, [interp(p.madre, x), interp(p.vite, x)]);
 const inc = []; p.vite.forEach((q, i) => { if (!i) return; const a = p.vite[i - 1], l = Math.hypot(q[0] - a[0], q[1] - a[1]); if (l > 0.3) inc.push(Math.atan(Math.abs((q[0] - a[0]) / (q[1] - a[1]))) * 180 / Math.PI); }); const fi = inc.filter(a => a < 80); t(k + ' fianchi', fi.length === 2 && near(fi[0], pend[k][0], 0.05) && near(fi[1], pend[k][1], 0.05), inc);
});
const mv = K.profilo('metrica').vite.map(q => q[1]); t('metrica: profondità h3 = 0,61343 P', near(Math.max(...mv) - Math.min(...mv), 0.61343, 1e-4)); const wv = K.profilo('whitworth').vite.map(q => q[1]); t('Whitworth: h = 0,640327 P', near(Math.max(...wv) - Math.min(...wv), 0.640327, 1e-4));

/* 5. elica: un giro = n·P; destrorsa: visibile (z > 0) scende andando a destra */
[1, 2, 3].forEach(nf => [true, false].forEach(dx => { const a = K.elica(10, 2, nf, dx, 0, dx ? 0.5 : Math.PI + 0.5), b = K.elica(10, 2, nf, dx, 0, dx ? 0.8 : Math.PI + 0.8), g = K.elica(10, 2, nf, dx, 0, (dx ? 0.5 : Math.PI + 0.5) + 2 * Math.PI); t('elica ' + nf + dx, a[2] > 0 && b[2] > 0 && b[0] > a[0] && (dx ? b[1] < a[1] : b[1] > a[1]) && near(g[0] - a[0], 2 * nf) && near(g[1], a[1]) && near(Math.hypot(a[1], a[2]), 10));
 const w = K.elica(10, 2, nf, dx, 0, 1), m = w[0] / (dx ? 1 : -1); t('vite destra: (y, z) gira nel verso di x', dx ? w[2] > 0 : w[2] < 0, m); }));
t('dado fermo sul filetto', [0, 0.3, 1, 2.7].every(s => near(K.posDado(3, 2, s), K.elica(5, 3, 2, true, 0, 2 * Math.PI * s)[0])));

/* 6. foro cieco e lavorazione */
const Y = { 1: 5.6, 1.25: 6.7, 1.5: 7.6, 1.75: 8.5, 2: 9.7, 2.5: 11.4 }, PG = { 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 16: 2, 20: 2.5 };
Object.keys(PG).forEach(d => [1, 1.5].forEach(q => { const o = K.foro(+d, q * d), P = PG[d]; t('foro M' + d, near(o.f, q * d + 3 * P) && near(o.L, q * d + 3 * P + Y[P]) && near(o.Dp, d - P) && o.L > o.f);
 let pr = K.lavora(o, 0), lib = true, m = 0; for (let s = 0; s <= K.DUR + 1e-9; s += 0.02) { const c = K.lavora(o, s); if (c.for < pr.for - 1e-9 || c.fil < pr.fil - 1e-9 || c.sva < pr.sva - 1e-9 || c.fase < pr.fase || Math.abs(c.for - pr.for) > 1.5) lib = false; if (c.ut) { if (c.ut.tipo === 'maschio' && -c.ut.z > o.f + 1e-6) lib = false; if (c.ut.tipo === 'punta') m = Math.max(m, -c.ut.z); } if (/NaN|undefined/.test(K.figForo(o, c, true))) lib = false; pr = c; } pr = K.lavora(o, K.DUR); t('lavorazione M' + d, lib && near(m, o.L, 0.6) && pr.fase === 4 && pr.for === o.L && pr.fil === o.f, m); }));

/* 7. designazioni */
const L = K.leggi; K.ESEMPI.forEach(e => t('esempio ' + e, L(e) && K.descrivi(L(e)).every(r => !/undefined|NaN|null/.test(r.join()))));
t('M20 × L3 – P1,5', L('M20xL3-P1.5').nf === 2 && L('M20 × L3 – P1,5').L === 3); t('Tr', L('Tr 50 × 24(P8) LH').nf === 3 && L('Tr 50 × 24(P8) LH').sin && L('Tr 50x8').nf === 1); t('vecchia', L('M10 2 fil').nf === 2 && L('M10 2 fil').L === 3 && L('M10 sin').sin);
t('gas', L('G 1 1/2').pos === 'interna' && L('G 1½ B').classe === 'B' && L('R 1 1/2').forma === 'conica' && L('Rp 3/4').forma === 'cilindrica' && near(L('Rc 1½').pol, 1.5) && L('UNI EN 10226 R 1 1/2').tenuta); t('3/4 W', near(L('3/4 W').d, 19.05)); t('fini', L('M10 × 0,75').grosso === false && L('M10 × 1,5').grosso === true);
['', 'ciao', 'M', 'M20 × L3 – P2', 'Tr 50 × 20(P8)', 'G', 'W', '1/0 W', 'M10 x', '0'].forEach(s => t('non valida: ' + s, L(s) === null, L(s)));

/* 8. domande generate: la risposta giusta si ritrova con conti rifatti qui dal testo */
const numeri = s => (s.replace(/_\d/g, '').match(/\d+(?:,\d+)?/g) || []).map(x => parseFloat(x.replace(',', '.')));
const seria = q => q.testo && q.sol && !/undefined|NaN/.test(q.testo + q.sol + (q.opz || []).join()) && (q.opz ? q.opz.length >= 2 && new Set(q.opz).size === q.opz.length && q.ok >= 0 && q.ok < q.opz.length : isFinite(q.atteso)) && A.tools.some(x => x.id === q.tool);
for (let i = 0; i < 400; i++) {
 const st = {}; let q = K.genElica('avanz', st), n = numeri(q.testo); t('avanzamento', seria(q) && near(q.atteso, n[0] * n[1] * n[2]), q);
 q = K.genElica('principi', st); n = numeri(q.testo); t('principi', seria(q) && near(+q.opz[q.ok], n[1] / n[0]), q); q = K.genElica('verso', st); t('verso', seria(q) && (q.opz[q.ok] === 'Destrorsa') === st.dx);
 q = K.genProfilo('pollici', st); t('pollici', seria(q) && near(q.atteso * numeri(q.testo)[0], 25.4)); q = K.genProfilo('trapezia', st); n = numeri(q.testo); t('trapezia', seria(q) && near(q.atteso, /medio/.test(q.testo) ? n[0] - n[1] / 2 : n[0] - n[1]), q);
 q = K.genProfilo('misure', st); n = numeri(q.testo); t('misure', seria(q) && near(q.atteso, n[0] - n[1] * (/medio/.test(q.testo) ? 0.649519 : /della vite/.test(q.testo) ? 1.226869 : 1.082532), 1e-4), q); q = K.genProfilo('riconosci', st); t('riconosci', seria(q) && q.opz.length === 4 && K.PROFILI[st.p].nome === q.opz[q.ok]);
 ['punta', 'filetto', 'foro'].forEach(k => { q = K.genForo(k, st); n = numeri(q.testo); const P = PG[n[0]], a = n[2]; t('foro ' + k, seria(q) && n[1] === P && near(q.atteso, k === 'punta' ? n[0] - P : k === 'filetto' ? a + 3 * P : a + 3 * P + Y[P]), q); }); q = K.genForo('ordine', st); t('ordine', seria(q) && q.opz[q.ok] === 'Punta, svasatore, maschio');
 q = K.genDesigna('leggi', st); const r = L(q.testo.split(':')[0]); t('leggi', seria(q) && r && near(q.atteso, /principi/.test(q.testo) ? r.nf : /giri/.test(q.testo) ? 4 * r.L : r.P), q);
 q = K.genDesigna('gas', st); const g = q.opz.map(L), giuste = g.filter(x => (/esterna/.test(q.testo) ? x.pos === 'esterna' : x.pos === 'interna') && (/non a tenuta/.test(q.testo) ? !x.tenuta : x.tenuta) && (!/conica/.test(q.testo) || x.forma === 'conica') && (!/cilindrica/.test(q.testo) || x.forma === 'cilindrica')); t('gas', seria(q) && giuste.length === 1 && g[q.ok] === giuste[0], q);
 q = K.genDesigna('scrivi', st); const d = numeri(q.testo)[0], ps = numeri(q.testo)[1], cand = q.opz.filter(o => { const x = L(o); return x && x.fam === 'metrica' && x.d === d && x.sin === /sinistra/.test(q.testo) && (/grosso/.test(q.testo) ? x.grosso : x.P === ps) && x.nf === (/due principi/.test(q.testo) ? 2 : 1); }); t('scrivi', seria(q) && cand.length === 1 && cand[0] === q.opz[q.ok], q);
}
t('strumenti: unità esistenti e id unici', new Set(A.tools.map(x => x.id)).size === A.tools.length && A.tools.every(x => x.units.every(u => /^d7-[1-8]$/.test(u))));
console.log('atlante_disegno_b9: ' + ok + ' OK, ' + ko + ' KO'); process.exit(ko ? 1 : 0);
