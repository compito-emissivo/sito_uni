/* Disegno tecnico · Blocco 2 · laboratorio "Disegna tu la sezione" (LabSezione): solidi tagliati da un piano perpendicolare a π2, da completare sul
 * Tavolo da disegno (core/tavolo.js). La vista di fronte ha già il taglio; il resto si trova con i richiami, gli spigoli e i piani ausiliari.
 * caso(id, nome, liv, d, pl, dati, fonte) mette il solido con lo spigolo dell'ingombro in (0, 0, 0) e dà { dim, solido, viste, vista(v), fine(v),
 * parti(v) → { curva: linee della sezione, resto } }; genera(liv, cas) = misure sempre nuove (cas() dà numeri tra 0 e 1).
 * Prove: tests/lab_sezione_disegno_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), T = g.DisTagli || req('./tagli.js'), LT = g.LabTaglia || req('./lab_taglia.js'), D = g.DisMonge || req('../b1/monge.js'), U = g.FisUI || req('../../fisica/core/ui.js');
var GR = T.GR, f1 = T.f1, VISTE = ['A', 'B', 'C'];

/* ================= casi ================= */
/* solido e piano spostati in modo che l'ingombro cominci in (0, 0, 0) nelle coordinate del motore */
function locale(d, pl) {
 var b = d.k === 'poly' ? d.base.concat(d.apice ? [d.apice] : []) : [[d.c[0] + d.r, d.c[1] + d.r], [d.c[0] - d.r, d.c[1] - d.r]], M = [0, 1].map(function (i) { return Math.max.apply(null, b.map(function (p) { return p[i]; })); }), m = [0, 1].map(function (i) { return Math.min.apply(null, b.map(function (p) { return p[i]; })); }), giu = d.k === 'sfera' ? d.z0 - d.r : 0;
 function via(p) { return [p[0] - M[0], p[1] - M[1]]; } var n = Object.assign({}, d); if (d.k === 'poly') { n.base = d.base.map(via); if (d.apice) n.apice = via(d.apice); } else n.c = via(d.c); if (d.k === 'sfera') n.z0 = d.r;
 return { d: n, pl: { Q: [pl.Q[0] + M[0], pl.Q[1] - giu], al: pl.al }, dim: [M[0] - m[0], M[1] - m[1], d.k === 'sfera' ? 2 * d.r : d.h] };
}
/* punto dello spazio (coordinate del motore) nella vista v */
function pr(v, X) { var w = S.VISTE[v]; return [S._vec.dot(X, w.r), S._vec.dot(X, w.u)]; }
function campioni(e) { var o = [], i, t; if (e.p) return e.p; for (i = 1; i < 12; i++) { t = i / 12; if (e.c) { t = e.a0 + (e.a1 - e.a0) * t; o.push([e.c[0] + e.r * Math.cos(t), e.c[1] + e.r * Math.sin(t)]); } else o.push([e.a[0] + t * (e.b[0] - e.a[0]), e.a[1] + t * (e.b[1] - e.a[1])]); } return o; }
function lontano(p, P) { var m = 1e9, i; for (i = 0; i < P.length; i++) m = Math.min(m, S._geo.distSeg(p, P[i], P[(i + 1) % P.length])); return m; }
/* p sta su uno spigolo o un contorno in vista della vista O? */
function sulContorno(p, O) { return O.linee.some(function (l) { return l.tipo === 'v' && S._geo.distSeg(p, l.a, l.b) < 0.08; }) || O.archi.some(function (a) { return a.tipo === 'v' && Math.abs(D.dist(p, a.c) - a.r) < 0.08; }); }
/* solido intero in linea sottile, spigoli nascosti compresi: anche lì la sezione ha dei punti */
function sottile(R) { function f(l) { return Object.assign({}, l, { tipo: 'f' }); } return { linee: R.linee.map(f), archi: R.archi.map(f), curve: [], assi: [], box: R.box }; }
function caso(id, nome, liv, d, pl, dati, fonte) {
 var L = locale(d, pl), z = T.sezione(L.d, L.pl), P = z.map(function (q) { var p = D.suPiano(L.pl, q[0], q[1]); return [-p[0], -p[1], p[2]]; }), so = T.tagliato(L.d, L.pl), memo = {}, intere = {}, c;
 function intera(v) { return intere[v] || (intere[v] = S.vista(T.solido(L.d), v)); }
 function parti(v) {
  if (memo[v]) return memo[v]; var R = S.vista(so, v), O = intera(v), si = { linee: [], archi: [], curve: [], assi: [], box: R.box }, no = { linee: [], archi: [], curve: [], assi: R.assi, box: R.box }, Q = P.map(function (X) { return pr(v, X); });
  ['linee', 'archi', 'curve'].forEach(function (k) { R[k].forEach(function (e) { var K = campioni(e), s = v !== 'A' && K.every(function (p) { return lontano(p, Q) < 0.12; }) && !K.every(function (p) { return sulContorno(p, O); }); (s ? si : no)[k].push(e); }); }); return (memo[v] = { R: R, curva: si, resto: no });
 }
 /* prima di trovare la sezione si vedono grossi solo gli spigoli che il taglio non tocca: gli altri, più corti, direbbero già dove passa */
 function dato(v) {
  var q = parti(v), I = intera(v); if (v === 'A') return q.R; function uguali(a, b) { return D.dist(a, b) < 0.05; }
  return { linee: q.resto.linee.filter(function (l) { return I.linee.some(function (m) { return (uguali(l.a, m.a) && uguali(l.b, m.b)) || (uguali(l.a, m.b) && uguali(l.b, m.a)); }); }), archi: q.resto.archi.filter(function (a) { return I.archi.some(function (m) { return uguali(a.c, m.c) && Math.abs(a.r - m.r) < 0.05 && Math.abs(a.a1 - a.a0 - m.a1 + m.a0) < 0.01; }); }), curve: [], assi: q.R.assi, box: q.R.box };
 }
 /* si chiedono solo le viste in cui la sezione non sta tutta sul contorno del solido intero */
 function utile(v) { var q = parti(v).curva; return D.area(P.map(function (X) { return pr(v, X); })) > 60 && q.linee.length + q.archi.length + q.curve.length > 0; }
 c = { id: id, nome: nome, liv: liv, dim: L.dim, d: L.d, pl: L.pl, solido: so, dati: dati, fonte: fonte, che: 'la sezione', consegna: 'Trova la sezione punto per punto', vista: function (v) { return parti(v).R; }, parti: parti, fine: function (v) { return sottile(intera(v)); }, dato: dato };
 c.viste = ['B', 'C'].filter(utile); c.chiave = c.viste[c.viste.length - 1]; return c;
}

/* ================= misure ================= */
function reg(n, r, a0) { return T.regolare(n, 0, 0, r, a0); }
function quadra(l) { l /= 2; return [[l, -l], [-l, -l], [-l, l], [l, l]]; }
/* basi triangolari con i vertici sulla griglia da 5 mm, e il piede del vertice della piramide */
var TRI = [[[[40, 10], [0, 0], [15, 45]], [20, 20]], [[[45, 0], [0, 15], [30, 40]], [25, 20]], [[[50, 20], [10, 0], [0, 40]], [20, 20]], [[[45, 25], [20, 0], [0, 45]], [20, 25]]];
var PIANO = ' Il piano è perpendicolare a π_2: incontra l\'asse a quota ';
function testo(cosa, z, gradi) { return cosa + PIANO + f1(z) + ' mm e sale verso destra di ' + f1(gradi) + '°.'; }
/* n = 3: r è il numero del triangolo in TRI; n = 4: lato della base; n = 6: raggio del cerchio circoscritto */
function prisma(n, r, h, z, al, a0) {
 if (n === 3) { var t = TRI[r][0], sx = Math.max.apply(null, t.map(function (p) { return p[0]; })); return { d: { k: 'poly', base: t, h: h }, pl: { Q: [-sx, z], al: al * GR }, t: 'Prisma retto alto ' + h + ' mm, con base triangolare. Il piano è perpendicolare a π_2: taglia lo spigolo di sinistra a quota ' + f1(z) + ' mm e sale verso destra di ' + f1(al) + '°.' }; }
 return { d: { k: 'poly', base: n === 4 ? quadra(r) : reg(n, r, a0), h: h }, pl: { Q: [0, z], al: al * GR }, t: testo('Prisma retto alto ' + h + ' mm, a base ' + (n === 4 ? 'quadrata di lato ' + r + ' mm.' : 'esagonale regolare di lato ' + r + ' mm.'), z, al) };
}
function piramide(n, r, h, z, al, a0) {
 if (n === 3) return { d: { k: 'poly', base: TRI[r][0], apice: TRI[r][1], h: h }, pl: { Q: [-TRI[r][1][0], z], al: al * GR }, t: 'Piramide alta ' + h + ' mm, con base triangolare. Il piano è perpendicolare a π_2: incontra la verticale del vertice a quota ' + f1(z) + ' mm e sale verso destra di ' + f1(al) + '°.' };
 return { d: { k: 'poly', base: n === 4 ? quadra(r) : reg(n, r, a0), apice: [0, 0], h: h }, pl: { Q: [0, z], al: al * GR }, t: testo('Piramide retta alta ' + h + ' mm, a base ' + (n === 4 ? 'quadrata di lato ' + r + ' mm.' : 'esagonale regolare di lato ' + r + ' mm.'), z, al) };
}
function cilindro(r, h, z, al) { return { d: { k: 'cil', c: [0, 0], r: r, h: h }, pl: { Q: [0, z], al: al * GR }, t: testo('Cilindro ⌀' + 2 * r + ' alto ' + h + ' mm.', z, al) }; }
function sfera(r, z, al) { return { d: { k: 'sfera', c: [0, 0], r: r, z0: r }, pl: { Q: [0, z], al: al * GR }, t: testo('Sfera ⌀' + 2 * r + '.', z, al).replace('incontra l\'asse', 'incontra l\'asse verticale') }; }
function cono(r, h, z, al) { return { d: { k: 'cono', c: [0, 0], r: r, h: h }, pl: { Q: [0, z], al: al * GR }, t: testo('Cono ⌀' + 2 * r + ' alto ' + h + ' mm.', z, al) }; }
/* piano parallelo a una generatrice (al = angolo delle generatrici) o verticale, dato dalla distanza dall'asse sulla linea di terra */
function conoTerra(r, h, x, al) { var G = Math.atan2(h, r) / GR, p = al === null; return { d: { k: 'cono', c: [0, 0], r: r, h: h }, pl: { Q: [-x, 0], al: (p ? G : al) * GR }, t: 'Cono ⌀' + 2 * r + ' alto ' + h + ' mm. Il piano è perpendicolare a π_2 e incontra la linea di terra a ' + f1(x) + ' mm dall\'asse, a sinistra: ' + (p ? 'è parallelo alla generatrice di contorno di sinistra.' : al === 90 ? 'è parallelo all\'asse.' : 'sale verso destra di ' + f1(al) + '°.') }; }
function fatto(id, nome, liv, q, fonte) { return caso(id, nome, liv, q.d, q.pl, q.t, fonte); }
var FISSI = [
 ['prisma4', 'Prisma quadrato', 1, function () { return prisma(4, 40, 70, 35, 35); }], ['prisma3', 'Prisma triangolare', 1, function () { return prisma(3, 0, 70, 20, 35); }], ['prisma6', 'Prisma esagonale', 1, function () { return prisma(6, 30, 70, 35, 30); }],
 ['piramide4', 'Piramide quadrata', 1, function () { return piramide(4, 50, 80, 35, 25); }], ['piramide3', 'Piramide triangolare', 1, function () { return piramide(3, 1, 80, 30, 30); }],
 ['cil', 'Cilindro', 2, function () { return cilindro(25, 70, 35, 30); }], ['cil55', 'Cilindro, piano più ripido', 2, function () { return cilindro(20, 80, 40, 55); }], ['sfera30', 'Sfera, piano a 30°', 2, function () { return sfera(30, 40, 30); }], ['sfera60', 'Sfera, piano a 60°', 2, function () { return sfera(30, 35, 60); }],
 ['cono', 'Cono, ellisse', 3, function () { return cono(30, 80, 35, 30); }], ['conopar', 'Cono, parabola', 3, function () { return conoTerra(30, 80, 15, null); }], ['conoipe', 'Cono, iperbole', 3, function () { return conoTerra(30, 80, 10, 90); }]
];
var TAV = [['b2-P1.1', 1], ['b2-P1.2', 1], ['b2-P1.3', 3], ['b2-P1.4', 3], ['b2-P1.6', 2]], pronti = {};
/* il testo di una tavola a mano dà le misure con gli assi x, y, z: qui conta il solido, quindi si ripete solo quello che serve */
var DETTO = {
 'b2-P1.1': 'Piramide retta a base quadrata di lato 50 mm, alta 80 mm. Il piano è perpendicolare a π_2: incontra l\'asse a quota 33 mm e sale verso destra di 60 mm ogni 100.', 'b2-P1.2': 'Prisma triangolare alto 70 mm. Il piano è perpendicolare a π_2: taglia lo spigolo di sinistra a quota 20 mm e sale verso destra di 60 mm ogni 90.', 'b2-P1.3': 'Cono ⌀40 alto 60 mm. Il piano è perpendicolare a π_2 e parallelo alla generatrice di contorno di sinistra; incontra la linea di terra a 13 mm dall\'asse, a sinistra.',
 'b2-P1.4': 'Cono ⌀100 alto 120 mm. Il piano è perpendicolare a π_2: incontra la linea di terra a 30 mm dall\'asse, a sinistra, e sale verso destra di 80°.', 'b2-P1.6': 'Sfera ⌀60. Il piano è perpendicolare a π_2, sale verso destra di 45° e passa a 15 mm dal centro, in alto a sinistra.'
};
function trova(id) {
 if (pronti[id]) return pronti[id]; var f = FISSI.filter(function (x) { return x[0] === id; })[0], t = TAV.filter(function (x) { return x[0] === id; })[0], V = t && LT.TAVOLE[id];
 return (pronti[id] = f ? fatto(f[0], f[1], f[2], f[3]()) : t ? caso(id, 'Tavola ' + id.slice(3) + ', ' + V.titolo.charAt(0).toLowerCase() + V.titolo.slice(1), t[1], V.d, V.pl, DETTO[id], 'tavola a mano ' + id.slice(3)) : null);
}
/* un caso va bene se la sezione è intera, senza lati troppo corti né vertici vicini a quelli del solido, e in ogni vista chiesta non sembra un cerchio */
function buono(q) {
 var z = T.sezione(q.d, q.pl), c = z && T.curva(q.d, q.pl); if (!z || D.area(z) < 250) return false;
 if (q.d.k === 'poly') { if (T.latoCorto(z) < 6 || T.vicinoVertici(q.d, q.pl)) return false; var P = z.map(function (s) { return D.suPiano(q.pl, s[0], s[1]); }); return [1, 3].every(function (i) { return P.every(function (A, k) { return D.dist(D.pr(A, i), D.pr(P[(k + 1) % P.length], i)) > 4; }) || D.area(P.map(function (A) { return D.pr(A, i); })) < 60; }); }
 if (c.id === 'tronca') return false; if (q.d.k === 'cono' && c.id !== 'ellisse') return true; var g = T.ingombro(z), a = [g[0] * Math.sin(q.pl.al)]; if (q.d.k !== 'cil') a.push(g[0] * Math.cos(q.pl.al)); return a.every(function (x) { return Math.abs(x / g[1] - 1) > 0.08; });
}
function genera(liv, cas) {
 cas = cas || Math.random; function r(a, b, p) { p = p || 1; return p * (a + Math.floor(cas() * (b - a + 1))); } var q, nome, n, h, R, i, k = 0;
 do {
  if (liv === 1) { n = [3, 4, 6][Math.floor(cas() * 3)]; h = r(12, 17, 5); R = n === 3 ? r(0, 3) : n === 4 ? r(8, 12, 5) : r(5, 7, 5); i = r(0, 1) * 30 * GR; if (cas() < 0.5) { q = prisma(n, R, h, n === 3 ? r(2, 6, 5) : r(5, 9, 5), r(4, 11, 5), i); nome = 'Prisma'; } else { q = piramide(n, R, h, r(4, 8, 5), r(3, 9, 5), i); nome = 'Piramide'; } nome += { 3: ' triangolare', 4: nome === 'Prisma' ? ' quadrato' : ' quadrata', 6: ' esagonale' }[n]; }
  else if (liv === 2) { if (cas() < 0.5) { q = cilindro(r(4, 6, 5), r(12, 17, 5), r(6, 9, 5), r(5, 12, 5)); nome = 'Cilindro'; } else { R = r(5, 7, 5); q = sfera(R, r(Math.ceil((R - 10) / 5), Math.floor((R + 15) / 5), 5), r(4, 13, 5)); nome = 'Sfera'; } }
  else { R = r(5, 7, 5); h = r(13, 18, 5); i = cas(); if (i < 0.5) { q = cono(R, h, r(5, 10, 5), r(3, 10, 5)); nome = 'Cono, ellisse'; } else if (i < 0.75) { q = conoTerra(R, h, r(1, Math.floor((R - 10) / 5), 5), null); nome = 'Cono, parabola'; } else { q = conoTerra(R, h, r(1, 3, 5), cas() < 0.6 ? 90 : 80); nome = 'Cono, iperbole'; } }
 } while (!buono(q) && ++k < 400);
 return fatto('caso-' + liv + '-' + Math.round(cas() * 1e9), nome, liv, q, 'misure a caso');
}
var LIVELLI = [[1, '1 · prismi e piramidi'], [2, '2 · cilindro e sfera'], [3, '3 · cono']];

/* ================= laboratorio ================= */
function mount(el, opts) {
 var n = 0, casi = { livelli: LIVELLI, elenco: FISSI.concat(TAV).map(function (x) { return trova(x[0]); }), caso: genera, nuda: true };
 el.appendChild(U.h('div', { class: 'nt', style: 'margin:0 0 10px', text: 'La vista di fronte ha già il taglio, le linee sottili sono il solido intero. Porta i punti con ⌐ Richiamo. Sugli spigoli bastano le rette; su cono e sfera servono i cerchi ausiliari, con la linea Costruzione.' }));
 return g.DisTavolo.monta(el, { casi: casi, dati: opts.dati, onEsito: function (ok) { if (opts.onResult) opts.onResult('atlas-b2-sezione-' + (++n), ok); } });
}

g.LabSezione = { mount: mount, TAVOLE: TAV.map(function (x) { return x[0]; }), _core: { caso: caso, locale: locale, genera: genera, trova: trova, buono: buono, FISSI: FISSI, LIVELLI: LIVELLI, DETTO: DETTO, pr: pr } };
if (typeof module !== 'undefined') module.exports = g.LabSezione;
})(typeof window !== 'undefined' ? window : globalThis);
