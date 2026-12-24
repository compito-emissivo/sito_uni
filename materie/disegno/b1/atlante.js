/* Disegno tecnico · laboratori del Blocco 1 (slide 1, p. 3–38): punto, retta, piano, vera grandezza. Cinque strumenti:
 *  diedro  – Diedro mobile: punti, segmenti, triangoli e piani nello spazio e sul foglio, con i piani di proiezione che si aprono
 *  terza   – due proiezioni date, si mette la terza
 *  tracce  – due tracce date, si disegna la terza (o si dichiara che non esiste)
 *  ribalta – vera grandezza di una figura su un piano perpendicolare a π2, punto per punto
 *  tavole  – tavole a mano da stampare in scala 1:1, con soluzione calcolata
 * Tutti i verdetti sono calcolati (DisMonge); prove in tests/atlante_disegno_b1_test.js. */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var D = g.DisMonge || req('./monge.js'), U = g.FisUI || req('../../fisica/core/ui.js'), N = g.FisNum || req('../../fisica/core/num.js');
var h = U.h, pr = D.pr, C = D.COL, M = D.M, BOX = [-M - 3, -M - 3, M + 3, M + 3];
function f1(x) { var a = Math.abs(x), k = a >= 999.95 ? 1 : a >= 99.995 ? 10 : 100; return N.fmt(Math.round(x * k + 1e-9) / k, 6); } // due decimali, meno per i numeri grandi
function coord(P) { return '(' + P.map(f1).join('; ') + ')'; }
function dieci(a, b) { return 10 * U.rnd(a, b); }

/* ================= generatori ================= */
function genSeg(k) {
 for (;;) {
  var A = [dieci(1, 6), dieci(1, 6), dieci(1, 6)], B = [dieci(1, 6), dieci(1, 6), dieci(1, 6)], v = { lt: [1, 0, 0], pv: [0, 1, 0], po: [0, 0, 1], ori: [1, 1, 0], fro: [1, 0, 1], pro: [0, 1, 1], gen: [1, 1, 1] }[k];
  if (v.every(function (c, i) { if (!c) { B[i] = A[i]; return true; } return Math.abs(A[i] - B[i]) >= 20; })) return [A, B];
 }
}
function genPiano(k) { var p = { x0: null, y0: null, z0: null }; k.split('').forEach(function (c) { p[c + '0'] = 5 * U.rnd(5, 11); }); return p; }
function genTri() { for (;;) { var T = [0, 1, 2].map(function () { return [dieci(0, 6), dieci(0, 6), dieci(0, 6)]; }); if ([1, 2, 3].every(function (i) { return D.area(T.map(function (P) { return pr(P, i); })) >= 250; }) && [[0, 1], [1, 2], [2, 0]].every(function (e) { return D.dist(T[e[0]], T[e[1]]) >= 25; })) return T; } }
var NP = { 1: 'prima', 2: 'seconda', 3: 'terza' };
function genDomanda(t) {
 var k, s, o;
 if (t === 'posizione') {
  if (Math.random() < 0.5) { k = U.pick(Object.keys(D.POS)); s = genSeg(k); o = U.opzioni(D.POS[k], U.mescola(Object.keys(D.POS)).map(function (x) { return D.POS[x]; })); return { tool: 'dpos', ogg: 'segmento', pt: s, testo: 'Com\'è disposto il segmento AB?', opz: o.opz, ok: o.ok, sol: motivoSeg(s) }; }
  k = U.pick(Object.keys(D.PIANI)); s = genPiano(k); o = U.opzioni(D.PIANI2[k], U.mescola(Object.keys(D.PIANI2)).map(function (x) { return D.PIANI2[x]; })); return { tool: 'dpia', ogg: 'piano', piano: s, testo: 'Com\'è disposto il piano che ha queste tracce?', opz: o.opz, ok: o.ok, sol: motivoPiano(s) };
 }
 if (t === 'lunghezza') { s = genSeg(U.pick(['gen', 'gen', 'gen', 'ori', 'fro', 'pro'])); var L = D.dist(s[0], s[1]), l1 = Math.hypot(s[0][0] - s[1][0], s[0][1] - s[1][1]), dz = Math.abs(s[0][2] - s[1][2]); return { tool: 'dlun', ogg: 'segmento', pt: s, testo: 'Un quadretto vale 5 mm. Quanto è lungo davvero il segmento AB?', forma: 'num', atteso: L, unita: 'mm', tol: 0.01, sol: 'Si parte dalla prima proiezione: A_{1}B_1 = ' + f1(l1) + ' mm. Il dislivello, letto in seconda proiezione, è ' + f1(dz) + ' mm. AB = √(' + f1(l1) + '² + ' + f1(dz) + '²) = ' + f1(L) + ' mm: è il triangolo rettangolo che si costruisce anche sul foglio.' }; }
 if (t === 'vera') { k = U.pick(['ori', 'fro', 'pro', 'gen', 'lt', 'pv', 'po']); s = genSeg(k); var v = D.vere(s[0], s[1]), T = function (a) { return a.length ? 'Solo in ' + a.map(function (i) { return NP[i]; }).join(' e in ') + ' proiezione' : 'In nessuna proiezione'; }; o = U.opzioni(T(v), U.mescola([[1], [2], [3], [], [1, 2], [2, 3], [1, 3]]).map(T)); return { tool: 'dver', ogg: 'segmento', pt: s, testo: 'In quale proiezione il segmento AB appare in vera lunghezza?', opz: o.opz, ok: o.ok, sol: 'Un segmento si vede in vera lunghezza sui piani a cui è parallelo. Lunghezza vera ' + f1(D.dist(s[0], s[1])) + ' mm; proiezioni: prima ' + lun(s, 1) + ', seconda ' + lun(s, 2) + ', terza ' + lun(s, 3) + ' mm.' }; }
 var P = [dieci(1, 6), dieci(1, 6), dieci(1, 6)]; if (P[0] === P[1] || P[1] === P[2] || P[0] === P[2]) return genDomanda(t); var i = U.rnd(1, 3), w = P[{ 1: 2, 2: 1, 3: 0 }[i]]; o = U.opzioni(w + ' mm', U.mescola(P.concat([w + 10, w - 5, w + 5])).filter(function (x) { return x > 0; }).map(function (x) { return x + ' mm'; }));
 return { tool: 'ddis', ogg: 'punto', pt: [P], testo: 'Un quadretto vale 5 mm. Quanto dista il punto A dal piano π_' + i + '?', opz: o.opz, ok: o.ok, sol: 'La distanza da π_1 è la quota z, da π_2 è y, da π_3 è x. Qui A ' + coord(P) + '.' };
}
function lun(s, i) { return f1(D.dist(pr(s[0], i), pr(s[1], i))); }
function motivoSeg(s) {
 var v = D.vere(s[0], s[1]), pu = [1, 2, 3].filter(function (i) { return D.dist(pr(s[0], i), pr(s[1], i)) < 1e-9; });
 if (pu.length) return 'La ' + NP[pu[0]] + ' proiezione è un solo punto: il segmento è perpendicolare a π_' + pu[0] + ' e parallelo agli altri due piani, dove si vede in vera lunghezza.';
 if (v.length) return 'Tutti i punti hanno la stessa distanza da π_' + v[0] + ': le altre due proiezioni sono parallele agli assi e la ' + NP[v[0]] + ' è in vera lunghezza.';
 return 'Nessuna proiezione è parallela agli assi: il segmento è inclinato rispetto a tutti e tre i piani e nessuna proiezione è in vera lunghezza.';
}
function motivoPiano(p) {
 var k = D.tipoPiano(p); if (k.length === 3) return 'Tutte e tre le tracce sono oblique: il piano incontra i tre assi ed è inclinato rispetto a tutti i piani.';
 if (k.length === 1) return 'Una delle tre tracce non esiste e le altre due sono parallele agli assi: il piano è parallelo a ' + { x: 'π_3', y: 'π_2', z: 'π_1' }[k] + '.';
 return 'Solo la ' + { xy: 'prima', xz: 'seconda', yz: 'terza' }[k] + ' traccia è obliqua, le altre due sono parallele agli assi: il piano è perpendicolare a ' + { xy: 'π_1', xz: 'π_2', yz: 'π_3' }[k] + ', dove tutto ciò che contiene si proietta sulla traccia.';
}
/* figure per il ribaltamento: vertici (s, y) sul piano inclinato, multipli di 5 */
var FIG = [['Triangolo', [[10, 15], [50, 25], [25, 50]]], ['Triangolo isoscele', [[15, 10], [55, 30], [15, 50]]], ['Rettangolo', [[10, 15], [50, 15], [50, 40], [10, 40]]], ['Rombo', [[5, 30], [30, 15], [55, 30], [30, 45]]], ['Trapezio', [[10, 10], [55, 20], [55, 40], [10, 50]]], ['Esagono', [[5, 30], [20, 10], [45, 10], [60, 30], [45, 50], [20, 50]]], ['Pentagono', [[10, 20], [40, 10], [60, 30], [40, 50], [10, 40]]]];
function genRibalta() { var k = U.rnd(0, FIG.length - 1), t = U.pick([[4, 3], [3, 4]]), dy = U.pick([0, 5]), sp = Math.random() < 0.5; return { nome: FIG[k][0], q: { Q: [-55, 0], al: Math.atan2(t[1], t[0]) }, sy: FIG[k][1].map(function (p) { return [p[0], (sp ? 60 - p[1] : p[1]) + dy]; }) }; }

/* ================= tavole a mano ================= */
var ASSI = [[[-M, 0], [M, 0]], [[0, -M], [0, M]]];
/* tratti già disegnati attorno ai punti P: assi, richiami e lati della figura in ogni proiezione */
function linee(P, lati) { var T = ASSI.slice(); P.forEach(function (p) { T = T.concat(D.tratti(p)); }); [1, 2, 3].forEach(function (i) { lati.forEach(function (l) { T.push([pr(P[l[0]], i), pr(P[l[1]], i)]); }); }); return T; }
function giro(n) { return n < 2 ? [] : n === 2 ? [[0, 1]] : Array.from({ length: n }, function (_, i) { return [i, (i + 1) % n]; }); }
function disegnaPunti(P, nomi, lati, chiusa, opz) {
 opz = opz || {}; var s = P.map(function (p, j) { return j === opz.ev ? D.richiami(p, '#1c62d1', 0.45) : D.richiami(p); }).join(''), L = []; lati = chiusa ? giro(P.length) : lati || [];
 [1, 2, 3].forEach(function (i) { var q = P.map(function (p) { return pr(p, i); }); if (chiusa) s += D.spezzata(q, C[i], 0.6, true, C[i]); else lati.forEach(function (l) { s += D.seg(q[l[0]], q[l[1]], C[i], 0.7); }); q.forEach(function (a, j) { s += D.punto(a, C[i], j === opz.ev ? 1.5 : 0.9); L.push({ p: a, t: nomi[j] + '_' + i, col: C[i] }); }); });
 return opz.nomi === false ? s : s + D.etichette(L, linee(P, lati), opz.box);
}
function disegnaTracce(p, m, solo) {
 var L = [], S = ASSI.slice(), s = [1, 2, 3].map(function (i) { var t = D.traccia(p, i, m); if (!t || (solo && solo.indexOf(i) < 0)) return ''; S.push(t); L.push({ p: [(t[0][0] + t[1][0]) / 2, (t[0][1] + t[1][1]) / 2], t: 't_' + i, col: C[i] }); return D.seg(t[0], t[1], C[i], 0.7); }).join(''); return s + D.etichette(L, S);
}
function disegnaRib(q, sy, nomi, col) {
 var R = sy.map(function (p) { return D.ribaltato(q, p[0], p[1]); }), s = ''; sy.forEach(function (p, j) { s += D.seg(pr(D.suPiano(q, p[0], p[1]), 2), R[j], D.RICH, 0.25); });
 return s + D.spezzata(R, col || D.GIUSTO, 0.7, true, col || D.GIUSTO) + R.map(function (r, j) { return D.punto(r, col || D.GIUSTO) + (nomi ? D.scritta([r[0] - 1.5, r[1] + 2], nomi[j], col || D.GIUSTO, 4, 'end') : ''); }).join('');
}
var ABC = ['A', 'B', 'C', 'D', 'E', 'F'];
var T1 = [[50, 20, 40], [20, 55, 0], [0, 35, 60]], T2 = [[60, 10, 15], [20, 40, 50]], T3 = { x0: 60, y0: 40, z0: 50 }, T3P = [20, 20, 50 * (1 - 20 / 60 - 20 / 40)];
var T4 = { q: { Q: [-55, 0], al: Math.atan2(3, 4) }, sy: [[10, 15], [50, 25], [30, 50]] }, T5 = { C: [40, 35, 40], r: 25, al: Math.PI / 6 }, T6 = { q: { Q: [-70, 0], al: Math.PI / 4 }, l: 20, s: 55, y: 35 };
T6.sy = [0, 1, 2, 3, 4, 5].map(function (i) { return [T6.s + T6.l * Math.cos(i * Math.PI / 3), T6.y + T6.l * Math.sin(i * Math.PI / 3)]; });
function cerchio5(t) { var a = T5.r * Math.cos(t); return [T5.C[0] - a * Math.cos(T5.al), T5.C[1] + a * Math.sin(T5.al), T5.C[2] + T5.r * Math.sin(t)]; }
function punti4() { return T4.sy.map(function (p) { return D.suPiano(T4.q, p[0], p[1]); }); }
var nudo = function (b) { return function () { return D.sfondo(b, { nudo: true, assi: false }); }; };
var TAVOLE = [
 { id: 'b1-P1.1', titolo: 'Tre punti nello spazio', box: [-65, -65, 65, 68], soluzione: function () { return disegnaPunti(T1, ABC); }, numeri: function () { return T1.map(function (P, i) { return ['Distanza di ' + ABC[i] + ' dalla linea di terra', f1(Math.hypot(P[1], P[2])) + ' mm']; }).concat([['Distanza AC', f1(D.dist(T1[0], T1[2])) + ' mm']]); } },
 { id: 'b1-P1.2', titolo: 'Vera lunghezza di un segmento', box: [-70, -74, 60, 62], soluzione: function () { var a = pr(T2[0], 1), b = pr(T2[1], 1), l = D.dist(a, b), z = T2[1][2] - T2[0][2], c = [b[0] + (b[1] - a[1]) / l * z, b[1] - (b[0] - a[0]) / l * z]; return disegnaPunti(T2, ABC, [[0, 1]]) + D.seg(b, c, D.GIUSTO, 0.35) + D.seg(a, c, D.GIUSTO, 0.8) + D.scritta([c[0] + 2, c[1]], 'Δz = 35', D.GIUSTO, 3.6) + D.scritta([(a[0] + c[0]) / 2 - 2, (a[1] + c[1]) / 2], 'AB', D.GIUSTO, 4, 'end'); }, numeri: function () { return [['A_{1}B_1', f1(D.dist(pr(T2[0], 1), pr(T2[1], 1))) + ' mm'], ['A_{2}B_2', f1(D.dist(pr(T2[0], 2), pr(T2[1], 2))) + ' mm'], ['A_{3}B_3', f1(D.dist(pr(T2[0], 3), pr(T2[1], 3))) + ' mm'], ['Vera lunghezza AB', f1(D.dist(T2[0], T2[1])) + ' mm'], ['Angolo con π_1', f1(Math.asin(35 / D.dist(T2[0], T2[1])) * 180 / Math.PI) + '°']]; } },
 { id: 'b1-P1.3', titolo: 'Tracce di un piano e un suo punto', box: [-68, -50, 50, 58], soluzione: function () { var a = [-30, -20], b = [-30, 0]; return D.richiami(T3P) + disegnaTracce(T3, 60) + '<path d="M0 40A40 40 0 0 0 40 0" fill="none" stroke="' + D.RICH + '" stroke-width="0.25"/>' + D.seg([-60, -20], [0, -20], D.GIUSTO, 0.4) + D.seg(a, b, D.RICH, 0.25) + D.seg(b, [0, 25], D.GIUSTO, 0.4) + [1, 2, 3].map(function (i) { return D.punto(pr(T3P, i), C[i]) + D.nome(T3P, i, 'P'); }).join(''); }, numeri: function () { return [['Quota di P', f1(T3P[2]) + ' mm'], ['Retta del piano a y = 20: incontra π_1 in', 'x = ' + f1(60 * (1 - 20 / 40)) + ' mm'], ['Vera lunghezza di t_1, t_2, t_3', [Math.hypot(60, 40), Math.hypot(60, 50), Math.hypot(40, 50)].map(f1).join('; ') + ' mm']]; } },
 { id: 'b1-P1.4', titolo: 'Triangolo: vera grandezza per ribaltamento', box: [-86, -56, 56, 62], soluzione: function () { var t = T4.q; return D.seg(t.Q, D.ribaltato(t, 62, 0), C[2], 0.5) + D.scritta(D.ribaltato(t, 64, 0), 't_2', C[2]) + D.seg(t.Q, [t.Q[0], -52], C[1], 0.5) + D.scritta([t.Q[0] - 1, -50], 't_1', C[1], 4, 'end') + disegnaPunti(punti4(), ABC, null, true) + disegnaRib(t, T4.sy, ['(A)', '(B)', '(C)']); }, numeri: function () { var P = punti4(); return [['AB', f1(D.dist(P[0], P[1])) + ' mm'], ['BC', f1(D.dist(P[1], P[2])) + ' mm'], ['CA', f1(D.dist(P[2], P[0])) + ' mm'], ['Area vera', f1(D.area(T4.sy)) + ' mm²'], ['Area della prima proiezione', f1(D.area(P.map(function (p) { return pr(p, 1); }))) + ' mm²']]; } },
 { id: 'b1-P1.5', titolo: 'Cerchio su un piano perpendicolare a π₁', box: [-72, -58, 58, 70], soluzione: function () {
  var s = '', i, k; for (i = 0; i < 8; i++) s += D.richiami(cerchio5(i * Math.PI / 4)); [1, 2, 3].forEach(function (k) { var q = [], j; for (j = 0; j < 96; j++) q.push(pr(cerchio5(j * Math.PI / 48), k)); s += k === 1 ? D.seg(pr(cerchio5(0), 1), pr(cerchio5(Math.PI), 1), C[1], 0.8) : D.spezzata(q, C[k], 0.7, true, C[k]); });
  for (k = 1; k < 4; k++) { for (i = 0; i < 8; i++) s += D.punto(pr(cerchio5(i * Math.PI / 4), k), C[k], 0.7); s += D.punto(pr(T5.C, k), C[k]) + D.nome(T5.C, k, 'C'); }
  return s + D.spezzata(Array.from({ length: 72 }, function (_, j) { var a = j * Math.PI / 36; return [-T5.C[0] + T5.r * Math.cos(a), -T5.C[1] + T5.r * Math.sin(a)]; }), D.GIUSTO, 0.3, true, null, '2 1.2'); }, numeri: function () { return [['Seconda proiezione: ellisse', 'semiassi ' + f1(T5.r) + ' (verticale) e ' + f1(T5.r * Math.cos(T5.al)) + ' mm'], ['Terza proiezione: ellisse', 'semiassi ' + f1(T5.r) + ' (verticale) e ' + f1(T5.r * Math.sin(T5.al)) + ' mm'], ['Prima proiezione: segmento', f1(2 * T5.r) + ' mm']]; } },
 { id: 'b1-P1.6', titolo: 'Esagono: dalla vera grandezza alle proiezioni', box: [-92, -58, 58, 92], soluzione: function () { var t = T6.q, P = T6.sy.map(function (p) { return D.suPiano(t, p[0], p[1]); }); return D.seg(t.Q, D.ribaltato(t, 84, 0), C[2], 0.5) + D.scritta(D.ribaltato(t, 86, 0), 't_2', C[2]) + D.seg(t.Q, [t.Q[0], -55], C[1], 0.5) + D.scritta([t.Q[0] - 1, -53], 't_1', C[1], 4, 'end') + disegnaPunti(P, ABC, null, true, { nomi: false }) + disegnaRib(t, T6.sy); }, numeri: function () { var P = T6.sy.map(function (p) { return D.suPiano(T6.q, p[0], p[1]); }), x = P.map(function (p) { return p[0]; }), y = P.map(function (p) { return p[1]; }); return [['Prima proiezione, ingombro', f1(Math.max.apply(null, x) - Math.min.apply(null, x)) + ' × ' + f1(Math.max.apply(null, y) - Math.min.apply(null, y)) + ' mm (x × y)'], ['Area vera', f1(D.area(T6.sy)) + ' mm²'], ['Area della prima proiezione', f1(D.area(P.map(function (p) { return pr(p, 1); }))) + ' mm²']]; } }
];
TAVOLE.forEach(function (t) { t.dati = nudo(t.box); });
function testoVoce(blocco) { return function (id) { var b = g.SITO.byMateria.disegno.blocchi.filter(function (x) { return x.id === blocco; })[0]; return b.testi[id].t; }; }

/* ================= Diedro mobile ================= */
var CASI = {
 punto: [['Punto qualunque', [[40, 30, 45]]], ['Punto su π₁', [[40, 30, 0]]], ['Punto su π₂', [[40, 0, 45]]], ['Punto sulla linea di terra', [[40, 0, 0]]]],
 segmento: [['Inclinato rispetto a tutti e tre', [[55, 15, 15], [20, 45, 50]]], ['Parallelo alla linea di terra', [[55, 35, 40], [15, 35, 40]]], ['Perpendicolare a π₂', [[35, 10, 40], [35, 50, 40]]], ['Perpendicolare a π₁', [[35, 30, 55], [35, 30, 10]]], ['Giacente su π₁', [[55, 15, 0], [15, 50, 0]]], ['Parallelo al solo π₂', [[55, 30, 10], [15, 30, 50]]], ['Un estremo su π₁ e uno su π₂', [[50, 45, 0], [15, 0, 50]]], ['Un estremo sulla linea di terra', [[55, 50, 50], [15, 0, 0]]]],
 triangolo: [['In posizione qualunque', [[55, 20, 10], [30, 50, 25], [15, 15, 55]]], ['Parallelo a π₁', [[55, 20, 30], [15, 20, 30], [35, 55, 30]]], ['Parallelo a π₂', [[55, 30, 15], [15, 30, 15], [35, 30, 55]]], ['Perpendicolare a π₁, inclinato a π₂', [[55, 10, 10], [15, 50, 10], [35, 30, 55]]]],
 piano: [['Generico', { x0: 50, y0: 40, z0: 55 }], ['Proiettante in prima proiezione', { x0: 45, y0: 50, z0: null }], ['Proiettante in seconda proiezione', { x0: 50, y0: null, z0: 45 }], ['Parallelo alla linea di terra', { x0: null, y0: 45, z0: 40 }], ['Parallelo a π₁', { x0: null, y0: null, z0: 35 }], ['Parallelo a π₂', { x0: null, y0: 35, z0: null }], ['Parallelo a π₃', { x0: 35, y0: null, z0: null }]]
};
function copia(o) { return JSON.parse(JSON.stringify(o)); }
/* sfide: manca(P) → '' quando l'obiettivo è raggiunto, se no che cosa non torna ancora; P = punti (x, y, z) o piano { x0, y0, z0 } */
var UNITI = 'A e B coincidono: non c\'è nessun segmento.';
var SFIDE = [
 { nome: 'Tre distanze', ogg: 'punto', testo: 'Porta A a 40 mm da π₁, a 20 mm da π₂ e a 55 mm da π₃.', da: [[30, 45, 15]], sol: [[55, 20, 40]], aiuto: 'La distanza da π₁ è la quota z: si legge in A₂ e in A₃, sopra la linea di terra.', spiega: 'Distanza da π₁ = z, da π₂ = y, da π₃ = x: ogni proiezione ne mostra due.',
  manca: function (P) { var a = P[0], o = [[1, a[2], 40], [2, a[1], 20], [3, a[0], 55]].filter(function (q) { return q[1] !== q[2]; }).map(function (q) { return 'da π_' + q[0] + ' dista ' + f1(q[1]) + ' mm, ne servono ' + q[2]; }); return o.length ? 'Adesso A ' + o.join('; ') + '.' : ''; } },
 { nome: 'Giù su π₁', ogg: 'punto', testo: 'Porta A su π₁ senza cambiare la sua distanza da π₂ e da π₃.', da: [[40, 30, 45]], sol: [[40, 30, 0]], aiuto: 'Deve cambiare soltanto la quota.', spiega: 'Un punto di π₁ ha quota zero: A₂ finisce sulla linea di terra, A₃ sull\'asse y e A₁ coincide con A.',
  manca: function (P) { var a = P[0]; return a[2] ? 'A è ancora a ' + f1(a[2]) + ' mm da π₁.' : a[0] !== 40 || a[1] !== 30 ? 'A è su π₁, ma si è spostato di lato: era a 30 mm da π₂ e a 40 mm da π₃.' : ''; } },
 { nome: 'Visto di punta', ogg: 'segmento', testo: 'La seconda proiezione di AB deve essere un punto solo, e AB lungo 40 mm.', da: [[50, 15, 20], [20, 40, 45]], sol: [[35, 10, 30], [35, 50, 30]], aiuto: 'A₂ e B₂ coincidono quando A e B hanno la stessa x e la stessa z.', spiega: 'Il segmento è perpendicolare a π₂: in prima e in terza proiezione si vede in vera lunghezza.',
  manca: function (P) { var L = D.dist(P[0], P[1]), d = D.dist(pr(P[0], 2), pr(P[1], 2)); return !L ? UNITI : d ? 'A₂ e B₂ sono ancora a ' + f1(d) + ' mm di distanza.' : L !== 40 ? 'La seconda proiezione è un punto, ma AB è lungo ' + f1(L) + ' mm.' : ''; } },
 { nome: 'Parallelo solo a π₁', ogg: 'segmento', testo: 'Metti AB parallelo a π₁, ma inclinato rispetto a π₂ e a π₃.', da: [[55, 15, 10], [20, 45, 50]], sol: [[55, 15, 30], [20, 45, 30]], aiuto: 'A e B devono avere la stessa quota, e sia x sia y diverse.', spiega: 'A₂B₂ e A₃B₃ sono orizzontali, A₁B₁ è in vera lunghezza.',
  manca: function (P) { var k = D.posizione(P[0], P[1]); return !k ? UNITI : k === 'ori' ? '' : 'Adesso è ' + D.POS[k] + '.'; } },
 { nome: 'In vera lunghezza da un lato solo', ogg: 'segmento', testo: 'AB deve vedersi in vera lunghezza in terza proiezione e in nessun\'altra.', da: [[50, 20, 15], [20, 45, 50]], sol: [[35, 20, 15], [35, 45, 50]], aiuto: 'Una proiezione è in vera lunghezza quando il segmento è parallelo a quel piano.', spiega: 'Con la stessa x in A e in B il segmento è parallelo a π₃. A₁B₁ e A₂B₂ sono verticali sul foglio e più corte del vero.',
  manca: function (P) { if (!D.dist(P[0], P[1])) return UNITI; var v = D.vere(P[0], P[1]); return v.join() === '3' ? '' : v.length ? 'Adesso è in vera lunghezza in ' + v.map(function (i) { return NP[i]; }).join(' e in ') + ' proiezione.' : 'Adesso nessuna proiezione è in vera lunghezza.'; } },
 { nome: 'Il triangolo rettangolo', ogg: 'segmento', testo: 'La prima proiezione di AB deve essere lunga 30 mm e il segmento vero 50 mm.', da: [[55, 20, 20], [35, 20, 30]], sol: [[50, 20, 10], [20, 20, 50]], aiuto: 'La prima proiezione e il dislivello sono i cateti di un triangolo rettangolo, il segmento vero è l\'ipotenusa.', spiega: '30² + 40² = 50²: il dislivello è 40 mm. Sul foglio si costruisce lo stesso triangolo, con un cateto lungo quanto A₁B₁.',
  manca: function (P) { var L = D.dist(P[0], P[1]), l = D.dist(pr(P[0], 1), pr(P[1], 1)); return Math.abs(l - 30) > 1e-6 ? 'A₁B₁ è lunga ' + f1(l) + ' mm e AB ' + f1(L) + ' mm.' : Math.abs(L - 50) > 1e-6 ? 'A₁B₁ va bene, ma AB è lungo ' + f1(L) + ' mm.' : ''; } },
 { nome: 'Un estremo per piano', ogg: 'segmento', testo: 'A deve stare su π₁ e B su π₂, nessuno dei due sulla linea di terra.', da: [[50, 25, 20], [20, 30, 45]], sol: [[50, 40, 0], [20, 0, 45]], aiuto: 'Un punto di π₁ ha z = 0, uno di π₂ ha y = 0.', spiega: 'A coincide con A₁ e B con B₂: sono i punti in cui la retta AB incontra i due piani.',
  manca: function (P) { var a = P[0], b = P[1]; return a[2] ? 'A è ancora a ' + f1(a[2]) + ' mm da π₁.' : b[1] ? 'B è ancora a ' + f1(b[1]) + ' mm da π₂.' : !a[1] ? 'A è sulla linea di terra: allontanalo da π₂.' : !b[2] ? 'B è sulla linea di terra: alzalo.' : ''; } },
 { nome: 'Triangolo in vera grandezza', ogg: 'triangolo', testo: 'La seconda proiezione deve essere il triangolo in vera grandezza.', da: [[55, 20, 10], [30, 50, 25], [15, 15, 55]], sol: [[55, 30, 10], [30, 30, 25], [15, 30, 55]], aiuto: 'Succede quando il triangolo è parallelo a π₂.', spiega: 'Con la stessa y in A, B e C la prima e la terza proiezione diventano segmenti.',
  manca: function (P) { return Math.hypot.apply(null, [1, 2, 3].map(function (i) { return D.area(P.map(function (q) { return pr(q, i); })); })) < 1e-6 ? 'A, B e C sono allineati: non c\'è nessun triangolo.' : P[0][1] !== P[1][1] || P[1][1] !== P[2][1] ? 'Le distanze da π₂ sono ancora diverse: ' + P.map(function (q) { return f1(q[1]); }).join('; ') + ' mm.' : ''; } },
 { nome: 'Un piano su misura', ogg: 'piano', testo: 't₁ deve fare 45° con la linea di terra e il piano deve incontrare l\'asse z a 30 mm da O.', da: { x0: 55, y0: 35, z0: 50 }, sol: { x0: 40, y0: 40, z0: 30 }, aiuto: 't₁ passa per i punti in cui il piano incontra gli assi x e y.', spiega: 'Con x e y uguali t₁ chiude un triangolo rettangolo isoscele. t₂ e t₃ partono dallo stesso punto dell\'asse z.',
  manca: function (p) { return p.x0 !== p.y0 ? 'Il piano incontra x a ' + f1(p.x0) + ' mm e y a ' + f1(p.y0) + ' mm da O: t₁ fa ' + f1(Math.atan2(p.y0, p.x0) * 180 / Math.PI) + '° con la linea di terra.' : p.z0 !== 30 ? 't₁ è a 45°, ma sull\'asse z il piano è a ' + f1(p.z0) + ' mm.' : ''; } }
];
var PED = ['', '₁', '₂', '₃'], OGG = [['punto', 'Punto'], ['segmento', 'Segmento'], ['triangolo', 'Triangolo'], ['piano', 'Piano']];
function toolDiedro(el, opts) {
 var K = g.DisBanco, L = g.Lab, st = { ogg: 'segmento', pt: copia(CASI.segmento[0][1]), piano: null, modo: 'esplora', cop: false, ev: '' }, n = 0, presa = null, guida;
 function esito(ok, sotto) { if (opts.onResult) opts.onResult('atlas-b1-' + (sotto || 'diedro') + '-' + (++n), ok); }
 var B = K.banco(el, { modi: ['esplora', 'prevedi', 'sfida'], onModo: function (m) { st.modo = m; guida(m); } });
 var mo = L.menu({ nome: 'Oggetto', opzioni: OGG, val: st.ogg, onch: function (v) { caso(0, v); } }), mc = L.menu({ nome: 'Caso', opzioni: [], onch: function (v) { caso(+v); } }), scelte = h('div', { class: 'riga' }, [mo.el, mc.el]);
 var cv = h('canvas', {}), corsa = D.corsa('Apri i piani', function (k) { tre.apri(k); }), spazio = h('div', {}, [cv, corsa]), kv = h('div', { class: 'kv' }), dati = h('div', {}, [kv]);
 var tre = D.scena(cv, function () { return st.ogg === 'piano' ? { piano: st.piano } : { punti: st.pt.map(function (P, i) { return { n: ABC[i], P: P }; }), lati: st.ogg === 'segmento' ? [[0, 1]] : [], figura: st.ogg === 'triangolo' ? [0, 1, 2] : null }; }, M,
  { nome: 'I tre piani di proiezione con l\'oggetto nello spazio', tira: tira, evidenzia: function () { return st.ev; }, onGira: function (s) { var e = (s.man || s.su || '').charAt(0); if (e !== st.dal3D) { st.dal3D = e; foglio(); } } });
 var fo = D.foglio({ box: BOX, nome: 'Foglio con le proiezioni: trascina i punti', giu: function (p) { presa = vicina(p, 8); }, muovi: function (p, giu) { if (giu && presa) { presa.vai(D.g5(p)); return upd(); } sopra(vicina(p, 5)); }, su: function () { presa = null; }, via: function () { presa = null; sopra(null); }, mira: { trascina: true, punti: function () { return maniglie().map(function (q) { return [q.p[0], q.p[1], q.n]; }); } } });
 B.sx.appendChild(scelte); B.sx.appendChild(K.due(spazio, fo.el)); B.sx.appendChild(h('div', { class: 'nt', text: 'Trascina i punti: nel 3D quelli gialli stanno nello spazio, gli altri sono le proiezioni; sul foglio si muovono solo le proiezioni. Un quadretto = 5 mm.' }));
 B.dx.appendChild(L.gruppo('Coordinate e misure', [dati]));
 function lim(x) { return Math.max(0, Math.min(60, x)); } function lp(x) { return Math.max(10, Math.min(60, x)); }
 function maniglie() { // punti trascinabili del foglio e che cosa cambiano
  if (st.cop) return []; var o = []; if (st.ogg === 'piano') { var p = st.piano; if (p.x0) o.push({ n: 'Punto del piano sull\'asse x', p: [-p.x0, 0], vai: function (q) { p.x0 = lp(-q[0]); } }); if (p.y0) o.push({ n: 'Punto del piano sull\'asse y, sotto', p: [0, -p.y0], vai: function (q) { p.y0 = lp(-q[1]); } }, { n: 'Punto del piano sull\'asse y, a destra', p: [p.y0, 0], vai: function (q) { p.y0 = lp(q[0]); } }); if (p.z0) o.push({ n: 'Punto del piano sull\'asse z', p: [0, p.z0], vai: function (q) { p.z0 = lp(q[1]); } }); return o; }
  st.pt.forEach(function (P, j) { var n = ABC[j]; o.push({ n: n + '₁', p: pr(P, 1), vai: function (q) { P[0] = lim(-q[0]); P[1] = lim(-q[1]); } }, { n: n + '₂', p: pr(P, 2), vai: function (q) { P[0] = lim(-q[0]); P[2] = lim(q[1]); } }, { n: n + '₃', p: pr(P, 3), vai: function (q) { P[1] = lim(q[0]); P[2] = lim(q[1]); } }); }); return o;
 }
 /* le stesse, nella figura in 3D: punti nello spazio, proiezioni, incontri del piano con gli assi */
 function tira() {
  if (st.cop) return []; var o = [], p = st.piano; if (st.ogg === 'piano') { ['x', 'y', 'z'].forEach(function (a, i) { if (p[a + '0']) o.push({ n: 'Punto del piano sull\'asse ' + a, i: a, P: [p.x0 || 0, p.y0 || 0, p.z0 || 0], vai: function (Q) { p[a + '0'] = lp(D.g5(Q)[i]); upd(); }, dillo: 'a ' + p[a + '0'] + ' mm da O' }); }); return o; }
  st.pt.forEach(function (P, j) { [0, 1, 2, 3].forEach(function (i) { o.push({ n: ABC[j] + PED[i], i: i, P: P, tenue: i > 0, vai: function (Q) { D.g5(Q).forEach(function (x, k) { P[k] = lim(x); }); upd(); }, dillo: 'x ' + P[0] + ', y ' + P[1] + ', z ' + P[2] }); }); }); return o;
 }
 function vicina(p, m) { var k = null; maniglie().forEach(function (q) { var d = D.dist(q.p, p); if (d < m) { m = d; k = q; } }); return k; }
 function sopra(q) { var e = q && st.ogg !== 'piano' ? q.n.charAt(0) : ''; fo.el.classList.toggle('dis-presa', !!q); if (e !== st.ev) { st.ev = e; foglio(); tre.disegna(); } }
 function caso(i, ogg) { ogg = ogg || st.ogg; var c = CASI[ogg]; metti(ogg, c[i][1]); mc.opzioni(c.map(function (x, j) { return [j, x[0]]; }), i); }
 function metti(ogg, s) { st.ogg = ogg; if (ogg === 'piano') st.piano = copia(s); else st.pt = copia(s); st.ev = ''; upd(); }
 function misure() {
  if (st.ogg === 'piano') { var p = st.piano, k = D.tipoPiano(p), a = [['Incontra gli assi in', ['x', 'y', 'z'].map(function (a) { return a + ': ' + (p[a + '0'] ? p[a + '0'] : 'mai'); }).join(', ')]]; return st.modo === 'sfida' ? a : [['Piano', D.PIANI[k]], ['Cioè', D.PIANI2[k]]].concat(a, [['Tracce che esistono', [1, 2, 3].filter(function (i) { return D.traccia(p, i); }).map(function (i) { return 't_' + i; }).join(', ')]]); }
  var r = st.pt.map(function (P, i) { return [ABC[i] + ' (x; y; z)', coord(P)]; }), P = st.pt; if (st.modo === 'sfida') return r; // nelle sfide le misure si ragionano, o si controllano alla fine
  if (st.ogg === 'punto') return r.concat([['Distanza da π_1 (z)', f1(P[0][2]) + ' mm'], ['Distanza da π_2 (y)', f1(P[0][1]) + ' mm'], ['Distanza da π_3 (x)', f1(P[0][0]) + ' mm']]);
  if (st.ogg === 'segmento') { var l = D.dist(P[0], P[1]), an = function (d) { return f1(Math.asin(Math.min(1, Math.abs(d) / l)) * 180 / Math.PI) + '°'; }; if (!l) return r.concat([['Segmento', 'A e B coincidono']]); return r.concat([['Disposizione', D.POS[D.posizione(P[0], P[1])]], ['Proiezioni 1, 2, 3', [1, 2, 3].map(function (i) { return lun(P, i); }).join('; ') + ' mm'], ['Vera lunghezza', f1(l) + ' mm'], ['Angoli con π_1, π_2, π_3', [an(P[0][2] - P[1][2]), an(P[0][1] - P[1][1]), an(P[0][0] - P[1][0])].join('; ')]]); }
  var a = [1, 2, 3].map(function (i) { return D.area(P.map(function (q) { return pr(q, i); })); }); return r.concat([['Aree delle proiezioni', a.map(f1).join('; ') + ' mm²'], ['Area vera', f1(Math.hypot(a[0], a[1], a[2])) + ' mm²']]);
 }
 function foglio() {
  var s = D.sfondo(BOX), e = st.ev || st.dal3D || ''; if (st.ogg === 'piano') { s += disegnaTracce(st.piano, M); if (st.piano.y0) s += '<path d="M0 ' + st.piano.y0 + 'A' + st.piano.y0 + ' ' + st.piano.y0 + ' 0 0 0 ' + st.piano.y0 + ' 0" fill="none" stroke="' + D.RICH + '" stroke-width="0.25"/>'; maniglie().forEach(function (q) { s += D.punto(q.p, '#1b2233', 1.3); }); } else s += disegnaPunti(st.pt, ABC, st.ogg === 'segmento' ? [[0, 1]] : [], st.ogg === 'triangolo', { ev: ABC.indexOf(e) });
  fo.disegna(s);
 }
 function upd() { foglio(); kv.innerHTML = U.kvHtml(misure()); K.copri(spazio, st.cop ? 'Rispondi guardando il foglio: lo spazio si scopre dopo.' : null); K.copri(dati, st.cop ? 'Coperte finché non rispondi.' : null); tre.disegna(); }
 guida = K.guida(B, { tipi: [['posizione', 'Com\'è disposto?'], ['vera', 'Dove è in vera lunghezza?'], ['lunghezza', 'Vera lunghezza'], ['distanza', 'Distanza da un piano']], domanda: genDomanda, esito: esito,
  prepara: function (m) { st.cop = false; scelte.hidden = m !== 'esplora'; scelte.style.display = m === 'esplora' ? '' : 'none'; }, esplora: function () { mo.metti(st.ogg); caso(0); },
  copri: function (q) { var e = q.e; st.cop = true; metti(e.ogg, e.piano || e.pt); corsa.zero(); }, scopri: function () { st.cop = false; upd(); },
  sfide: SFIDE.map(function (s) { return K.sfida(s, { metti: function (x) { metti(s.ogg, x); }, stato: function () { return st.ogg === 'piano' ? st.piano : st.pt; } }); }) });
 caso(0);
}

/* ================= La terza proiezione ================= */
function genTerza(liv) {
 var P = liv === 1 ? [[dieci(0, 6), dieci(0, 6), dieci(0, 6)]] : liv === 2 ? genSeg(U.pick(['gen', 'gen', 'ori', 'fro', 'pro', 'lt', 'pv', 'po'])) : genTri();
 if (liv === 4) for (;;) { var T = genTri(), Q = T[0].map(function (a, i) { return a + T[2][i] - T[1][i]; }); if (Q.every(function (x) { return x >= 0 && x <= 60; })) { P = T.concat([Q]); break; } }
 return { P: P, manca: U.rnd(1, 3) };
}
/* giudizio: per ogni punto null = da mettere, true/false = al posto giusto */
function correggiTerza(e, messi) { return e.P.map(function (P, i) { return messi[i] ? D.dist(messi[i], pr(P, e.manca)) < 0.1 : null; }); }
var LIV = [[1, 'punto'], [2, 'segmento'], [3, 'triangolo'], [4, 'parallelogramma']];
function toolTerza(el, opts) {
 var K = g.DisBanco; K.stile(); var st = { liv: 1, n: 0, punti: { ok: 0, tot: 0 }, spazio: false }, dx = h('div', {}), cur = null, cv = h('canvas', {}), corsa = D.corsa('Apri i piani', function (k) { tre.apri(k); });
 var fo = D.foglio({ box: BOX, nome: 'Foglio: metti la proiezione che manca', giu: muovi, muovi: muovi, su: function (p) { if (st.esito || st.sel === null) return; st.messi[st.sel] = D.g5(p); var k = st.messi.findIndex(function (m) { return !m; }); st.sel = k < 0 ? st.sel : k; cur = null; upd(); }, via: function () { cur = null; disegna(); } });
 /* nello spazio, finché non si risponde, ci sono solo le due proiezioni date */
 var tre = D.scena(cv, function () {
  var e = st.e, n = e.P.length, no = [1, 2, 3].filter(function (i) { return i !== e.manca; });
  return { punti: e.P.map(function (P, i) { return { n: ABC[i], P: P }; }), lati: n === 2 ? [[0, 1]] : [], figura: n > 2 ? e.P.map(function (_, i) { return i; }) : null, solo: st.esito ? null : no, chiuso: !st.esito && !st.spazio, segni: st.esito && !st.esito.ok ? st.messi.map(function (q, i) { return { i: e.manca, q: q, col: '#ff7aa8', n: st.esito.v[i] ? '' : 'la tua' }; }).filter(function (x) { return x.n; }) : [] };
 }, M, { nome: 'Le due proiezioni date, sui loro piani', evidenzia: function () { return st.esito ? '' : ABC[st.sel]; } });
 el.appendChild(h('div', { class: 'fis dis dis-l' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Due proiezioni ci sono, la terza la metti tu' }), K.due(fo.el, h('div', {}, [cv, corsa]))]), h('div', { class: 'pan' }, [dx])])]));
 function muovi(p) { if (st.esito) return; cur = D.g5(p); disegna(); }
 function nuova() { st.e = genTerza(st.liv); st.messi = st.e.P.map(function () { return null; }); st.sel = 0; st.esito = null; cur = null; corsa.zero(); upd(); }
 function disegna() {
  var e = st.e, s = D.sfondo(BOX), z = { 1: [-M, -M, 0, 0], 2: [-M, 0, 0, M], 3: [0, 0, M, M] }[e.manca], n = e.P.length, L = [], T = st.esito ? linee(e.P, giro(n)) : ASSI.slice(); s += '<rect x="' + z[0] + '" y="' + (-z[3]) + '" width="' + M + '" height="' + M + '" fill="' + D.COL[1] + '" fill-opacity="0.05"/>';
  if (st.esito) s += e.P.map(function (P) { return D.richiami(P); }).join('');
  [1, 2, 3].forEach(function (i) { var q = i === e.manca ? st.messi : e.P.map(function (P) { return pr(P, i); }), lib = i === e.manca; if (q.every(Boolean) && n > 1) s += D.spezzata(q, lib && st.esito ? (st.esito.ok ? D.GIUSTO : D.SBAGLIATO) : C[i], 0.7, n > 2);
   q.forEach(function (a, j) { if (!a) return; var c = lib && st.esito ? (st.esito.v[j] ? D.GIUSTO : D.SBAGLIATO) : C[i]; s += D.punto(a, c, 1.1); L.push({ p: a, t: ABC[j] + '_' + i, col: c }); if (n > 1 && q[(j + 1) % n]) T.push([a, q[(j + 1) % n]]); }); });
  if (st.esito && !st.esito.ok) { var G = e.P.map(function (P) { return pr(P, e.manca); }); s += n > 1 ? D.spezzata(G, D.GIUSTO, 0.7, n > 2) : ''; G.forEach(function (a, j) { s += D.punto(a, D.GIUSTO, 1.1); if (!st.esito.v[j]) L.push({ p: a, t: ABC[j] + '_' + e.manca, col: D.GIUSTO }); }); }
  s += D.etichette(L, T, BOX);
  if (cur && !st.esito) s += D.seg([cur[0], BOX[1]], [cur[0], BOX[3]], D.RICH, 0.2, '1 1') + D.seg([BOX[0], cur[1]], [BOX[2], cur[1]], D.RICH, 0.2, '1 1') + '<circle cx="' + cur[0] + '" cy="' + (-cur[1]) + '" r="1.4" fill="none" stroke="' + C[1] + '" stroke-width="0.5"/>';
  fo.disegna(s);
 }
 function upd() {
  disegna(); tre.disegna(); dx.innerHTML = ''; var e = st.e;
  dx.appendChild(h('div', { class: 'riga' }, [h('label', { text: 'Che cosa', for: 'dis-t3' }), sceltaLiv()]));
  dx.appendChild(h('div', { style: 'font-size:16px;margin:8px 0;line-height:1.45', text: 'Metti la ' + { 1: 'prima', 2: 'seconda', 3: 'terza' }[e.manca] + ' proiezione su π_' + e.manca + '. Scegli il punto e clicca sul foglio; un clic nuovo lo sposta.' }));
  dx.appendChild(h('div', {}, e.P.map(function (_, j) { var b = h('button', { class: 'eb' + (st.sel === j && !st.esito ? ' on' : ''), text: ABC[j] + '_' + e.manca + (st.messi[j] ? ' ✓' : ''), onclick: function () { if (st.esito) return; st.sel = j; upd(); } }); b.setAttribute('aria-pressed', String(st.sel === j && !st.esito)); return b; })));
  if (!st.esito) {
   var ai = h('input', { type: 'checkbox' }); ai.checked = st.spazio; ai.onchange = function () { st.spazio = ai.checked; tre.disegna(); }; dx.appendChild(h('label', { class: 'nt', style: 'display:flex;gap:8px;align-items:center;margin:8px 0' }, [ai, 'Aiuto: nel 3D mostra anche i punti nello spazio']));
   var b = h('button', { class: 'eb prim', style: 'margin-top:4px', text: 'Verifica', onclick: function () { var v = correggiTerza(e, st.messi), ok = v.every(Boolean); st.esito = { ok: ok, v: v }; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b1-terza-' + (++st.n), ok); upd(); } }); b.disabled = !st.messi.every(Boolean); dx.appendChild(b); }
  else { dx.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Terza proiezione giusta' : '❌ Non ancora: in verde la posizione giusta' })); dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'Richiami: P_1 e P_2 sulla stessa verticale (stessa x), P_2 e P_3 sulla stessa orizzontale (stessa z), P_1 e P_3 unite dall\'arco con centro in O (stessa y).' })); dx.appendChild(h('div', { class: 'kv', style: 'margin-top:8px', html: U.kvHtml(e.P.map(function (P, i) { return [ABC[i] + ' (x; y; z)', coord(P)]; })) })); }
  dx.appendChild(h('div', { style: 'margin-top:8px' }, [h('button', { class: 'eb', text: 'Altro esercizio', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 function sceltaLiv() { var s = U.selettore(LIV, st.liv, function (v) { st.liv = +v; nuova(); }); s.id = 'dis-t3'; return s; }
 nuova();
}

/* ================= La traccia che manca ================= */
function genTracce() { var k = U.pick(['xyz', 'xyz', 'xy', 'xz', 'yz', 'x', 'y', 'z']); return { p: genPiano(k), manca: U.rnd(1, 3) }; }
/* risposta: null = "non esiste", altrimenti due punti della retta tracciata */
function correggiTraccia(e, r) {
 var t = D.traccia(e.p, e.manca); if (!t || !r) return !t && !r; if (D.dist(r[0], r[1]) < 1) return false;
 var dx = t[1][0] - t[0][0], dy = t[1][1] - t[0][1], l = Math.hypot(dx, dy), z = e.manca;
 return r.every(function (q) { return Math.abs((q[0] - t[0][0]) * dy - (q[1] - t[0][1]) * dx) / l < 0.3 && (z === 3 ? q[0] >= -0.1 : q[0] <= 0.1) && (z === 1 ? q[1] <= 0.1 : q[1] >= -0.1); });
}
function toolTracce(el, opts) {
 var K = g.DisBanco; K.stile(); var st = { n: 0, punti: { ok: 0, tot: 0 } }, dx = h('div', {}), cv = h('canvas', {}), cur = null, corsa = D.corsa('Apri i piani', function (k) { tre.apri(k); });
 /* finché non si risponde, nello spazio ci sono solo le due tracce date */
 var tre = D.scena(cv, function () { return { piano: st.e.p, solo: st.esito ? null : [1, 2, 3].filter(function (i) { return i !== st.e.manca; }), chiuso: !st.esito }; }, M, { nome: 'Le tracce del piano sui piani di proiezione' });
 var fo = D.foglio({ box: BOX, nome: 'Foglio: traccia che manca', giu: muovi, muovi: muovi, su: function (p) { if (st.esito) return; var q = D.g5(p); if (st.r.length === 2) st.r = []; st.r.push(q); st.no = false; upd(); }, via: function () { cur = null; disegna(); } });
 el.appendChild(h('div', { class: 'fis dis dis-l' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'La traccia che manca' }), K.due(fo.el, h('div', {}, [cv, corsa]))]), h('div', { class: 'pan' }, [dx])])]));
 function muovi(p) { if (st.esito) return; cur = D.g5(p); disegna(); }
 function nuova() { st.e = genTracce(); st.r = []; st.no = false; st.esito = null; corsa.zero(); upd(); }
 function disegna() {
  var e = st.e, s = D.sfondo(BOX), m = e.manca; s += disegnaTracce(e.p, M, st.esito ? [1, 2, 3] : [1, 2, 3].filter(function (i) { return i !== m; })); if (st.esito && e.p.y0) s += '<path d="M0 ' + e.p.y0 + 'A' + e.p.y0 + ' ' + e.p.y0 + ' 0 0 0 ' + e.p.y0 + ' 0" fill="none" stroke="' + D.RICH + '" stroke-width="0.3"/>';
  var col = st.esito ? (st.esito.ok ? D.GIUSTO : D.SBAGLIATO) : '#1b2233', r = st.r; if (r.length === 2) s += D.seg(r[0], r[1], col, st.esito && st.esito.ok ? 1.1 : 0.7); else if (r.length && cur) s += D.seg(r[0], cur, col, 0.4, '2 1'); r.forEach(function (q) { s += D.punto(q, col, 1.2); }); if (cur && !st.esito) s += '<circle cx="' + cur[0] + '" cy="' + (-cur[1]) + '" r="1.4" fill="none" stroke="' + C[1] + '" stroke-width="0.5"/>'; fo.disegna(s);
 }
 function upd() {
  disegna(); dx.innerHTML = ''; var e = st.e, k = D.tipoPiano(e.p), date = [1, 2, 3].filter(function (i) { return i !== e.manca; }); tre.disegna();
  dx.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px;line-height:1.45', text: 'Del piano conosci ' + date.map(function (i) { return D.traccia(e.p, i) ? 't_' + i : 't_' + i + ' (non esiste)'; }).join(' e ') + '. Traccia t_' + e.manca + ' su π_' + e.manca + ' cliccando due suoi punti, oppure rispondi che non esiste.' }));
  if (!st.esito) { dx.appendChild(h('button', { class: 'eb' + (st.no ? ' on' : ''), text: 'Questa traccia non esiste', onclick: function () { st.no = !st.no; st.r = []; upd(); } })); var b = h('button', { class: 'eb prim', text: 'Verifica', onclick: function () { var ok = correggiTraccia(e, st.no ? null : st.r); st.esito = { ok: ok }; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b1-tracce-' + (++st.n), ok); upd(); } }); b.disabled = !st.no && st.r.length < 2; dx.appendChild(b); }
  else { dx.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Giusto' : '❌ Non è giusto' })); dx.appendChild(h('div', { class: 'nt', style: 'color:var(--tx)', text: 'Piano ' + D.PIANI[k] + '. ' + motivoPiano(e.p) + (e.p.y0 ? ' Il punto sull\'asse y è uno solo: sul foglio compare due volte, a distanza ' + e.p.y0 + ' mm da O, sotto (t_1) e a destra (t_3).' : '') })); }
  dx.appendChild(h('div', { style: 'margin:8px 0' }, [h('button', { class: 'eb', text: 'Altro piano', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}

/* ================= Vera grandezza per ribaltamento ================= */
/* punto cliccato → (s, y) sul piano, agganciato ai multipli di 5 */
function sulPianoRib(q, p) { var w = [p[0] - q.Q[0], p[1] - q.Q[1]], c = Math.cos(q.al), k = Math.sin(q.al); return D.g5([w[0] * c + w[1] * k, -w[0] * k + w[1] * c]); }
function correggiRib(e, messi) { return e.sy.map(function (p, i) { return messi[i] ? D.dist(p, messi[i]) < 0.1 : null; }); }
function toolRibalta(el, opts) {
 var K = g.DisBanco; K.stile(); var st = { n: 0, punti: { ok: 0, tot: 0 }, aiuto: true }, B = [-102, -M - 2, M + 2, 98], dx = h('div', {}), cv = h('canvas', {}), cur = null, phi = 0;
 var tre = D.scena(cv, function () { var e = st.e, P = e.sy.map(function (p, i) { return { n: ABC[i], P: D.suPiano(e.q, p[0], p[1]), s: p[0], y: p[1] }; }); return { punti: P, figura: P.map(function (_, i) { return i; }), inclinato: { q: e.q, a: [0, 66] }, ribalta: phi, muto: true }; }, M, { nome: 'La figura sul suo piano, che ruota attorno alla traccia' }), corsa = D.corsa('Ribalta il piano', function (k) { phi = k * Math.PI / 2; tre.disegna(); if (st.esito) disegna(); });
 var fo = D.foglio({ box: B, nome: 'Foglio: figura ribaltata', giu: muovi, muovi: muovi, su: function (p) { if (st.esito) return; st.messi[st.sel] = sulPianoRib(st.e.q, p); var k = st.messi.findIndex(function (m) { return !m; }); if (k >= 0) st.sel = k; cur = null; upd(); }, via: function () { cur = null; disegna(); },
  // la griglia del ribaltamento è inclinata come la traccia: le frecce seguono quella
  mira: { tasti: 'frecce ← → = lungo la traccia di 5 mm, ↑ ↓ = si allontanano dalla traccia (Maiusc = 25) · Invio = mette il punto', da: function () { return D.ribaltato(st.e.q, 30, 30); }, muovi: function (p, dx, dy, grande) { var r = sulPianoRib(st.e.q, p), k = grande ? 25 : 5; return D.ribaltato(st.e.q, Math.max(0, Math.min(75, r[0] + dx * k)), Math.max(0, Math.min(65, r[1] + dy * k))); }, dillo: function (p) { var r = sulPianoRib(st.e.q, p); return r[0] + ' mm lungo la traccia, a ' + r[1] + ' mm dalla traccia'; } } });
 el.appendChild(h('div', { class: 'fis dis dis-l' }, [h('div', { class: 'grid' }, [h('div', { class: 'pan' }, [h('h3', { text: 'Ribalta la figura attorno alla traccia t₂' }), K.due(fo.el, h('div', {}, [cv, corsa]))]), h('div', { class: 'pan' }, [dx])])]));
 function muovi(p) { if (st.esito) return; cur = sulPianoRib(st.e.q, p); disegna(); }
 function nuova() { st.e = genRibalta(); st.P = st.e.sy.map(function (p) { return D.suPiano(st.e.q, p[0], p[1]); }); st.messi = st.P.map(function () { return null; }); st.sel = 0; st.esito = null; corsa.zero(); upd(); }
 function disegna() {
  var e = st.e, q = e.q, s = D.sfondo(B), t = D.ribaltato(q, 74, 0), k, L = [], S = (st.aiuto || st.esito ? linee(st.P, giro(st.P.length)) : ASSI.concat(giro(st.P.length).map(function (l) { return [pr(st.P[l[0]], 1), pr(st.P[l[1]], 1)]; }))).concat([[q.Q, t], [q.Q, [q.Q[0], -M]]]); s += D.seg(q.Q, t, C[2], 0.5) + D.scritta([t[0] + 1, t[1]], 't_2', C[2]) + D.seg(q.Q, [q.Q[0], -M], C[1], 0.5) + D.scritta([q.Q[0] - 1.5, -M + 3], 't_1', C[1], 4, 'end');
  if (st.aiuto || st.esito) { s += st.P.map(function (P) { return D.richiami(P); }).join(''); }
  [1, 2, 3].forEach(function (i) { var z = st.P.map(function (P) { return pr(P, i); }); s += D.spezzata(z, C[i], 0.6, true, i === 2 ? null : C[i]); z.forEach(function (a, j) { s += D.punto(a, C[i]); if (i < 3) L.push({ p: a, t: ABC[j] + '_' + i, col: C[i] }); }); });
  if (!st.esito && st.aiuto) { k = e.sy[st.sel]; s += D.seg(D.ribaltato(q, k[0], 0), D.ribaltato(q, k[0], 66), D.GIUSTO, 0.35, '2 1'); for (var y = 5; y <= 60; y += 5) { var c = D.ribaltato(q, k[0], y); s += D.punto(c, D.GIUSTO, 0.45); } }
  if (st.esito) s += disegnaRib(q, e.sy, null);
  // a risposta data, il cursore del ribaltamento muove la figura anche sul foglio: su π₂ ogni punto si vede a distanza y·sin φ dalla traccia
  if (st.esito && phi > 0.01 && phi < 1.56) s += D.spezzata(e.sy.map(function (p) { return D.ribaltato(q, p[0], p[1] * Math.sin(phi)); }), '#b84300', 0.5, true, '#e8590c');
  st.messi.forEach(function (m, j) { if (!m) return; var r = D.ribaltato(q, m[0], m[1]), c = st.esito ? (st.esito.v[j] ? D.GIUSTO : D.SBAGLIATO) : '#1b2233'; s += D.punto(r, c, 1.2); L.push({ p: r, t: '(' + ABC[j] + ')', col: c }); });
  if (st.esito) S = S.concat(giro(e.sy.length).map(function (l) { return l.map(function (j) { return D.ribaltato(q, e.sy[j][0], e.sy[j][1]); }); }), e.sy.map(function (p) { return [D.ribaltato(q, p[0], 0), D.ribaltato(q, p[0], p[1])]; }));
  if (!st.esito && st.messi.every(Boolean)) s += D.spezzata(st.messi.map(function (m) { return D.ribaltato(q, m[0], m[1]); }), '#1b2233', 0.6, true);
  if (cur && !st.esito) { var z = D.ribaltato(q, cur[0], cur[1]); s += D.seg(D.ribaltato(q, cur[0], 0), z, C[1], 0.3) + '<circle cx="' + z[0] + '" cy="' + (-z[1]) + '" r="1.5" fill="none" stroke="' + C[1] + '" stroke-width="0.5"/>'; } fo.disegna(s + D.etichette(L, S, B));
 }
 function upd() {
  disegna(); dx.innerHTML = ''; var e = st.e; tre.disegna();
  dx.appendChild(h('div', { style: 'font-size:16px;margin-bottom:8px;line-height:1.45', text: e.nome + ' su un piano perpendicolare a π_2: in seconda proiezione sta tutto sulla traccia. Mettine i vertici ribaltati su π_2, dalla parte in alto a sinistra della traccia: ognuno sulla perpendicolare a t_2, alla distanza y letta in prima proiezione.' }));
  dx.appendChild(h('div', {}, e.sy.map(function (_, j) { return h('button', { class: 'eb' + (st.sel === j && !st.esito ? ' on' : ''), text: '(' + ABC[j] + ')' + (st.messi[j] ? ' ✓' : ''), onclick: function () { if (st.esito) return; st.sel = j; upd(); } }); })));
  var ai = h('input', { type: 'checkbox' }); ai.checked = st.aiuto; ai.onchange = function () { st.aiuto = ai.checked; disegna(); }; dx.appendChild(h('label', { class: 'nt', style: 'display:flex;gap:8px;align-items:center;margin:8px 0' }, [ai, 'Mostra richiami e perpendicolare (pallini ogni 5 mm)']));
  if (!st.esito) { var b = h('button', { class: 'eb prim', text: 'Verifica', onclick: function () { var v = correggiRib(e, st.messi), ok = v.every(Boolean); st.esito = { ok: ok, v: v }; st.punti.tot++; if (ok) st.punti.ok++; if (opts.onResult) opts.onResult('atlas-b1-ribalta-' + (++st.n), ok); upd(); } }); b.disabled = !st.messi.every(Boolean); dx.appendChild(b); }
  else { var a = D.area(e.sy), a1 = D.area(st.P.map(function (P) { return pr(P, 1); })), n = e.sy.length; dx.appendChild(h('div', { class: 'fbk ' + (st.esito.ok ? 'si' : 'no'), text: st.esito.ok ? '✅ Vera grandezza giusta' : '❌ In rosso i vertici fuori posto, in verde quelli giusti' }));
   dx.appendChild(h('div', { class: 'kv', html: U.kvHtml(e.sy.map(function (p, i) { return ['Lato ' + ABC[i] + ABC[(i + 1) % n], f1(D.dist(p, e.sy[(i + 1) % n])) + ' mm (in pianta ' + f1(D.dist(pr(st.P[i], 1), pr(st.P[(i + 1) % n], 1))) + ')']; }).concat([['Area vera', f1(a) + ' mm²'], ['Area in pianta', f1(a1) + ' mm² = area vera · cos ' + f1(e.q.al * 180 / Math.PI) + '°']])) })); }
  dx.appendChild(h('div', { style: 'margin:8px 0' }, [h('button', { class: 'eb', text: 'Altra figura', onclick: nuova }), h('span', { class: 'nt', style: 'margin-left:8px', text: st.punti.tot ? 'Giuste ' + st.punti.ok + ' su ' + st.punti.tot : '' })]));
 }
 nuova();
}

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'diedro', title: 'Diedro mobile: dallo spazio al foglio', units: ['d1-2', 'd1-3', 'd1-4'], largo: true, desc: 'Trascini punti, segmenti e piani nello spazio o sul foglio e vedi cambiare le tre proiezioni. Con domande e nove sfide.' },
 { id: 'terza', title: 'La terza proiezione', units: ['d1-2', 'd1-3', 'd1-5'], largo: true, desc: 'Due proiezioni sono date, la terza la metti tu sul foglio; accanto, i piani in 3D.' },
 { id: 'tracce', title: 'La traccia che manca', units: ['d1-4'], largo: true, desc: 'Di un piano conosci due tracce: disegna la terza, o decidi che non esiste.' },
 { id: 'ribalta', title: 'Vera grandezza per ribaltamento', units: ['d1-6'], largo: true, desc: 'Ribalti una figura attorno alla traccia, vertice per vertice, e la vedi girare nello spazio.' },
 { id: 'tavole', title: 'Tavole a mano da stampare', units: ['d1-5', 'd1-6'], desc: 'Sei tavole in scala 1:1 da fare a matita, con la soluzione calcolata sulla seconda pagina.' },
 { id: 'dpos', title: 'Disposizione di un segmento', units: ['d1-3'], nascosto: true }, { id: 'dpia', title: 'Disposizione di un piano', units: ['d1-4'], nascosto: true }, { id: 'dlun', title: 'Vera lunghezza', units: ['d1-3'], nascosto: true }, { id: 'dver', title: 'Dove è in vera lunghezza', units: ['d1-3'], nascosto: true }, { id: 'ddis', title: 'Distanza da un piano', units: ['d1-2'], nascosto: true }
];
var FN = { diedro: toolDiedro, terza: toolTerza, tracce: toolTracce, ribalta: toolRibalta, tavole: function (el) { D.tavole(el, TAVOLE, testoVoce('b1')); } };
g.AtlasDisB1 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || toolDiedro)(a, opts); g.DisBanco.sistema(a); },
 _core: { genSeg: genSeg, genPiano: genPiano, genTri: genTri, genDomanda: genDomanda, genTerza: genTerza, correggiTerza: correggiTerza, genTracce: genTracce, correggiTraccia: correggiTraccia, genRibalta: genRibalta, correggiRib: correggiRib, sulPianoRib: sulPianoRib, TAVOLE: TAVOLE, FIG: FIG, CASI: CASI, SFIDE: SFIDE, testoVoce: testoVoce, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasDisB1;
})(typeof window !== 'undefined' ? window : globalThis);
