/* Disegno tecnico · laboratori del Blocco 2 (slide 1, p. 39–46; slide 2; Esercitazione 2): solidi e loro sezioni. Sette strumenti:
 *  taglia     – Taglia il solido: piano di taglio mobile, sezione nelle tre proiezioni e in vera grandezza (lab_taglia.js)
 *  costruisci – la curva punto per punto con i piani paralleli o con le generatrici (lab_punti.js)
 *  sezione    – la sezione da disegnare sul Tavolo (lab_sezione.js)
 *  puntosup   – punto su una superficie: data una proiezione, trovare le altre (lab_superficie.js)
 *  unavista   – vera grandezza della sezione di un cilindro da una vista sola, tipo tavola 2 (lab_vera.js)
 *  inclinati  – solidi inclinati in tre posizioni, vertice per vertice, e scelta della pianta giusta (lab_inclinati.js)
 *  tavole     – tavole a mano da stampare in scala 1:1
 * Coordinate delle slide (x a sinistra, y verso chi guarda, z in alto); il piano di taglio è perpendicolare a π2: { Q: [u, z], al }.
 * Calcoli delle sezioni e figura nello spazio: tagli.js (DisTagli). */
(function (g) {
'use strict';
var req = typeof require !== 'undefined' ? require : null;
var S = g.DisSolidi || req('../core/solidi.js'), F = g.DisFoglio || req('../core/foglio.js'), D = g.DisMonge || req('../b1/monge.js'), U = g.FisUI || req('../../fisica/core/ui.js'), T = g.DisTagli || req('./tagli.js'), LT = g.LabTaglia || req('./lab_taglia.js'), LP = g.LabPunti || req('./lab_punti.js'), LS = g.LabSezione || req('./lab_sezione.js'), LU = g.LabSuperficie || req('./lab_superficie.js'), LV = g.LabVera || req('./lab_vera.js'), LI = g.LabInclinati || req('./lab_inclinati.js');
var h = U.h, V = S._vec, PI = Math.PI, GR = PI / 180, C = D.COL, ROSSO = T.ROSSO, BLU = T.BLU, CAT = T.CAT, BT = T.BT, f1 = T.f1, regolare = T.regolare, piramide = T.piramide, solido = T.solido, tagliato = T.tagliato, semi2 = T.semi2, raggio = T.raggio, corda = T.corda;
var involucro = T.involucro, sezione = T.sezione, angGen = T.angGen, curva = T.curva, p3 = T.p3, fronte = T.fronte, sopra = T.sopra, tre = T.tre, tracce = T.tracce, proiezioni = T.proiezioni, disegnaSezione = T.disegnaSezione, ingombro = T.ingombro, cerchioSvg = T.cerchioSvg, punto2 = T.punto2, motivo = T.motivo, TD = LT.TAVOLE, TOLL = 2.5;

/* le tre posizioni affiancate, fronte sopra la linea di terra e pianta sotto (come nelle slide 1, p. 44–46) */
function trePosizioni(t, b, c, quante) {
 var s = '', x = 0, su = 0, giu = 0; [[0, 0], [b, 0], [b, c]].slice(0, quante || 3).forEach(function (q) { var K = inclinato(t, q[0], q[1]), A = S.vista(K, 'A', { senzaAssi: true }), B = S.vista(K, 'B', { senzaAssi: true }), dx = x - A.box[0]; s += F.vista(A, [dx, 0]) + F.vista(B, [dx, -45]); var i; [A.box[0], A.box[2]].forEach(function (u) { s += D.seg([dx + u, 0], [dx + u, -45], D.RICH, 0.2); }); su = Math.max(su, A.box[3]); giu = Math.min(giu, B.box[1] - 45); x += A.box[2] - A.box[0] + 14; });
 s += D.seg([-6, 0], [x - 8, 0], '#1b2233', 0.5) + D.scritta([-6, 1.2], 'LT', '#5a6480', 3.4); return { svg: s, box: [-7, giu - 3, x - 7, su + 4] };
}

/* ================= tavole a mano ================= */
var P5 = LV._core.COMPITI['b2-P1.5'].e, semicorda = LV._core.semicorda, suVera = LV._core.suVera, ellisseVera = LV._core.ellisseVera, boxVista = LV._core.boxVista, disegnaVista = LV._core.disegnaVista, inclinato = LI._core.inclinato, P7 = { t: 'prisma', b: 30, c: 45 };
function nudo(b) { return function () { return D.sfondo(b, { nudo: true, assi: false }); }; }
function numeri(id) {
 var T = TD[id], z = T && sezione(T.d, T.pl), i = z && ingombro(z), P = z && z.map(function (q) { return p3(T.pl, q); });
 if (id === 'b2-P1.1') { var a = P.slice().sort(function (A, B) { return A[2] - B[2]; }); return [['Vertici bassi', 'quota ' + f1(a[0][2]) + ' mm, distanti ' + f1(Math.abs(a[0][1] - a[1][1])) + ' mm'], ['Vertici alti', 'quota ' + f1(a[3][2]) + ' mm, distanti ' + f1(Math.abs(a[2][1] - a[3][1])) + ' mm'], ['Forma vera', 'trapezio alto ' + f1(i[0]) + ' mm, area ' + f1(D.area(z)) + ' mm²']]; }
 if (id === 'b2-P1.2') return T.d.base.map(function (b, k) { return ['Quota sullo spigolo ' + 'ABC'[k], f1(60 * (1 - b[0] / 90)) + ' mm']; }).concat([['Lati veri AB, BC, CA', [[0, 1], [1, 2], [2, 0]].map(function (e) { return f1(D.dist(T.d.base[e[0]].concat(60 * (1 - T.d.base[e[0]][0] / 90)), T.d.base[e[1]].concat(60 * (1 - T.d.base[e[1]][0] / 90)))); }).join('; ') + ' mm']]);
 if (id === 'b2-P1.3' || id === 'b2-P1.4') { var I = corda(T.d, T.pl), A = punto2(T.d, T.pl, I[1]), B = punto2(T.d, T.pl, I[0]); return [['Punto più alto', 'x = ' + f1(A.x) + ', quota ' + f1(A.z) + ' mm'], ['Larghezza alla base', f1(2 * B.w) + ' mm'], ['Asse della curva in vera grandezza', f1(I[1] - I[0]) + ' mm']].concat(id === 'b2-P1.3' ? [] : [['Semiapertura del cono', f1(Math.atan2(50, 120) / GR) + '°, maggiore dei 10° del piano']]); }
 if (id === 'b2-P1.5') return [['Asse minore', f1(2 * P5.r) + ' mm'], ['Asse maggiore', f1(2 * P5.r / Math.sin(P5.al)) + ' mm'], ['Semicorda a 15 mm dall\'asse', f1(semicorda(P5, 15 / Math.sin(P5.al))) + ' mm'], ['Area', f1(PI * P5.r * P5.r / Math.sin(P5.al)) + ' mm²']];
 if (id === 'b2-P1.6') return [['Raggio vero del cerchio', f1(i[0] / 2) + ' mm'], ['Ellisse in prima e in terza proiezione', 'semiassi ' + f1(i[1] / 2) + ' e ' + f1(i[0] / 2 * Math.SQRT1_2) + ' mm'], ['Centro del cerchio', '(' + D.suPiano(T.pl, 0, 45).map(f1).join('; ') + ')']];
 var a7 = S.vista(inclinato(P7.t, P7.b * GR, 0), 'A').box, b7 = S.vista(inclinato(P7.t, P7.b * GR, P7.c * GR), 'A').box; return [['Posizione 2, vista di fronte', f1(a7[2] - a7[0]) + ' × ' + f1(a7[3]) + ' mm'], ['Posizione 3, vista di fronte', f1(b7[2] - b7[0]) + ' × ' + f1(b7[3]) + ' mm'], ['Quota massima', f1(b7[3]) + ' mm in tutte e due']];
}
var TAVOLE = ['b2-P1.1', 'b2-P1.2', 'b2-P1.3', 'b2-P1.4', 'b2-P1.5', 'b2-P1.6', 'b2-P1.7'].map(function (id) {
 var T = TD[id], t = { id: id, numeri: function () { return numeri(id); } }; if (T) { t.titolo = T.titolo; t.box = T.box; t.dati = nudo(T.box); t.soluzione = function () { var z = sezione(T.d, T.pl); return disegnaSezione(T.d, T.pl, T.box, { vera: T.vera, nomi: z.filter(function (_, i) { return T.d.k === 'poly' || i % 15 === 0; }) }); }; return t; }
 if (id === 'b2-P1.5') { t.titolo = 'Cilindro: vera grandezza da una vista'; t.libero = true; t.box = boxVista(P5); t.dati = function () { return disegnaVista(P5); }; t.soluzione = function () { var q = ellisseVera(P5, 96), P = q.map(function (p) { return suVera(P5, p[0], p[1]); }), s = cerchioSvg([0, 0], P5.r, '#c04bd6', 0.3); [-25, -20, -15, 0, 15, 20, 25].forEach(function (v) { var z = v / Math.sin(P5.al), w = semicorda(P5, z), p = [z * Math.cos(P5.al), v]; s += D.seg(p, suVera(P5, z, w), D.RICH, 0.25) + D.seg([-w, v], [w, v], '#c04bd6', 0.25) + D.punto(suVera(P5, z, w), D.GIUSTO) + D.punto(suVera(P5, z, -w), D.GIUSTO); }); var H = P5.r / Math.sin(P5.al) + 4; return s + D.seg(suVera(P5, -H, 0), suVera(P5, H, 0), '#5a6480', 0.3, '8 1 0.5 1') + D.ombraDi(P, 3, 85, D.GIUSTO) + D.spezzata(P, D.GIUSTO, 0.8, true); }; return t; }
 t.titolo = 'Prisma esagonale in tre posizioni'; t.libero = true; var Z = trePosizioni(P7.t, P7.b * GR, P7.c * GR); t.box = Z.box; t.dati = function () { return D.seg([Z.box[0], 0], [Z.box[2], 0], '#1b2233', 0.5); }; t.soluzione = function () { return Z.svg; }; return t;
});
function testi(id) { return g.SITO.byMateria.disegno.blocchi.filter(function (x) { return x.id === 'b2'; })[0].testi[id].t; }

/* ================= registrazione ================= */
var TOOLS = [
 { id: 'taglia', title: 'Taglia il solido', units: ['d2-3', 'd2-1', 'd2-2'], largo: true, desc: 'Sposta e inclina il piano di taglio, nello spazio o sul foglio: la sezione compare nelle tre proiezioni e si ribalta in vera grandezza.', compiti: LT.COMPITI.map(function (c) { return c.id; }) },
 { id: 'costruisci', title: 'La curva punto per punto', units: ['d2-4', 'd2-2', 'd2-5'], largo: true, desc: 'Il piano ausiliario scorre e la curva nasce sotto i tuoi occhi, nello spazio e sul foglio. Poi i punti li trovi tu.', compiti: LP.FISSE },
 { id: 'sezione', title: 'Disegna tu la sezione', units: ['d2-1', 'd2-2', 'd2-4', 'd2-5'], largo: true, desc: 'Sul Tavolo da disegno: dal taglio nella vista di fronte trovi la sezione in pianta e da sinistra, con misure sempre nuove.', compiti: LS.TAVOLE },
 { id: 'puntosup', title: 'Punto su una superficie', units: ['d1b-1', 'd2-4'], largo: true, desc: 'Fai scorrere P sul solido e guarda come si muovono le tre proiezioni; poi, data una, trovi le altre due.', compiti: LU.COMPITI },
 { id: 'unavista', title: 'Vera grandezza da una vista sola', units: ['d2-6'], largo: true, desc: 'P scorre sulla traccia A-A, la corda si legge nel cerchio e la sezione gira nello spazio fino alla vera grandezza.', compiti: LV.COMPITI },
 { id: 'inclinati', title: 'Solidi inclinati: tre posizioni', units: ['d1b-2'], largo: true, desc: 'Il solido si inclina e poi ruota: una vista gira, l\'altra nasce vertice per vertice. Poi la costruisci tu e scegli gli spigoli nascosti.', compiti: LI.COMPITI },
 { id: 'tavole', title: 'Tavole a mano da stampare', units: ['d2-1', 'd2-4', 'd2-6'] },
 { id: 'tcur', title: 'Che curva è?', units: ['d2-3'], nascosto: true }, { id: 'tlat', title: 'Lati della sezione', units: ['d2-1'], nascosto: true }, { id: 'tmis', title: 'Misure della sezione', units: ['d2-2'], nascosto: true }, { id: 'incl', title: 'Pianta di un solido inclinato', units: ['d1b-2'], nascosto: true }
];
var FN = { taglia: LT.mount, costruisci: LP.mount, sezione: LS.mount, puntosup: LU.mount, unavista: LV.mount, inclinati: LI.mount, tavole: function (el) { D.tavole(el, TAVOLE, testi); } };
g.AtlasDisB2 = {
 version: '1.0', tools: TOOLS,
 mount: function (el, opts) { opts = opts || {}; el.innerHTML = ''; var a = h('div', {}); el.appendChild(a); (FN[opts.tool] || LT.mount)(a, opts); g.DisBanco.sistema(a); },
 _core: { CAT: CAT, solido: solido, tagliato: tagliato, sezione: sezione, corda: corda, curva: curva, semi2: semi2, raggio: raggio, angGen: angGen, genTaglio: LT._core.domanda, genCurva: LP._core.genCurva, scarto: LP._core.scarto, genPunto: LU._core.genPunto, chiede: LU._core.chiede, genVista: LV._core.genVista, semicorda: semicorda, suVera: suVera, ellisseVera: ellisseVera, inclinato: inclinato, INC: LI._core.INC, genInclinato: LI._core.genInclinato, firma: LI._core.firma, trePosizioni: trePosizioni, TAVOLE: TAVOLE, TD: TD, P5: P5, P7: P7, TOOLS: TOOLS }
};
if (typeof module !== 'undefined') module.exports = g.AtlasDisB2;
})(typeof window !== 'undefined' ? window : globalThis);
