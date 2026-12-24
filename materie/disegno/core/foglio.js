/* Disegno tecnico · foglio e pezzo in 3D (DisFoglio): dalle viste calcolate (DisSolidi) al disegno SVG in millimetri, con i tipi di
 * linea UNI EN ISO 128-2 (01.2 continua grossa, 02.1 a tratti fine, 04.1 mista fine, 01.1 continua fine); disposizione delle viste
 * secondo il metodo del primo diedro (o del terzo). Il pezzo in 3D da girare sta in pezzo3d.js (gira3D). */
(function (g) {
'use strict';
var S = g.DisSolidi || (typeof require !== 'undefined' ? require('./solidi.js') : null), V = S._vec;
var GAP = 20, INCH = '#1b2233';
/* larghezza (mm) e tratto (mm) di ogni tipo di linea: gruppo 0,7 – 0,35; tratti 12d/3d, tratto lungo 24d, punto 0,5d */
var STILE = {
 v: { w: 0.7, d: '' }, n: { w: 0.35, d: '3 1.05' }, a: { w: 0.35, d: '8 1.05 0.3 1.05' }, f: { w: 0.35, d: '' }, g: { w: 0.7, d: '8 1.5 0.5 1.5' }, p: { w: 0.35, d: '8 1.05 0.3 1.05 0.3 1.05' }
};
function n2(x) { return Math.round(x * 1000) / 1000; }
function att(t, col, w) { var s = STILE[t]; return ' fill="none" stroke="' + (col || INCH) + '" stroke-width="' + (w || s.w) + '" stroke-linecap="' + (t === 'v' ? 'round' : 'butt') + '"' + (s.d ? ' stroke-dasharray="' + s.d + '"' : ''); }
/* ogni disegno è in mm con l'asse y verso l'alto: qui si ribalta */
function linea(a, b, t, o, col, w) { return '<line x1="' + n2(o[0] + a[0]) + '" y1="' + n2(-(o[1] + a[1])) + '" x2="' + n2(o[0] + b[0]) + '" y2="' + n2(-(o[1] + b[1])) + '"' + att(t, col, w) + '/>'; }
function arco(c, o, col, w) {
 if (c.intero || c.a1 - c.a0 > 2 * Math.PI - 1e-3) return '<circle cx="' + n2(o[0] + c.c[0]) + '" cy="' + n2(-(o[1] + c.c[1])) + '" r="' + n2(c.r) + '"' + att(c.tipo, col, w) + '/>';
 function p(t) { return n2(o[0] + c.c[0] + c.r * Math.cos(t)) + ' ' + n2(-(o[1] + c.c[1] + c.r * Math.sin(t))); }
 return '<path d="M' + p(c.a0) + 'A' + n2(c.r) + ' ' + n2(c.r) + ' 0 ' + (c.a1 - c.a0 > Math.PI ? 1 : 0) + ' 0 ' + p(c.a1) + '"' + att(c.tipo, col, w) + '/>';
}
function curva(c, o, col, w) { return '<path d="M' + c.p.map(function (p) { return n2(o[0] + p[0]) + ' ' + n2(-(o[1] + p[1])); }).join('L') + '"' + att(c.tipo, col, w) + '/>'; }
/* disegno di una vista calcolata, spostata di o; opz: {assi, nascoste, col} */
function vista(R, o, opz) {
 opz = opz || {}; var s = '', ord = { a: 0, n: 1, v: 2 };
 if (R.tratteggi) R.tratteggi.forEach(function (h) { s += linea(h.a, h.b, 'f', o, opz.col); });
 var E = (opz.assi === false ? [] : R.assi || []).concat(R.linee).map(function (l) { return [ord[l.tipo], linea(l.a, l.b, l.tipo, o, opz.col), l.tipo]; })
  .concat(R.archi.map(function (c) { return [ord[c.tipo], arco(c, o, opz.col), c.tipo]; }), R.curve.map(function (c) { return [ord[c.tipo], curva(c, o, opz.col), c.tipo]; }));
 E.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (e) { if (e[2] !== 'n' || opz.nascoste !== false) s += e[1]; }); return s;
}
/* posto dell'origine di ogni vista sul foglio: A in (0, 0). dim = [larghezza X, profondità Y, altezza Z]; pezzo con lo spigolo in (0, 0, 0).
 * Primo diedro (europeo): B sotto, E sopra, C (da sinistra) a destra, D (da destra) a sinistra, F all'estrema destra. Terzo diedro: scambiate. */
function posti(dim, metodo, gap) {
 var W = dim[0], D = dim[1], H = dim[2], G = gap || GAP, e = metodo !== 'III';
 return { A: [0, 0], B: [0, e ? -G - D : H + G], E: [0, e ? H + G + D : -G], C: [e ? W + G + D : -G, 0], D: [e ? -G - D : W + G, 0], F: [e ? W + G + D + G + W : W + G + D + G + W, 0] };
}
/* rettangolo occupato dalla vista v, in coordinate del foglio [x0, y0, x1, y1] */
function campo(dim, v, o) { var W = dim[0], D = dim[1], H = dim[2]; return { A: [0, 0, W, H], B: [0, 0, W, D], C: [-D, 0, 0, H], D: [0, 0, D, H], E: [0, -D, W, 0], F: [-W, 0, 0, H] }[v].map(function (x, i) { return x + o[i % 2]; }); }
function svg(corpo, box, m, extra) { m = m === undefined ? 8 : m; var w = box[2] - box[0] + 2 * m, h = box[3] - box[1] + 2 * m; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [n2(box[0] - m), n2(-box[3] - m), n2(w), n2(h)].join(' ') + '" ' + (extra || '') + '>' + corpo + '</svg>'; }
/* simbolo grafico del metodo (UNI EN ISO 5456-2): tronco di cono e cerchi; primo diedro: tronco a sinistra dei cerchi; terzo diedro: tronco a destra; la base minore è sempre a sinistra */
function simbolo(metodo) {
 var e = metodo !== 'III', xc = e ? 0 : 19, o = e ? 24 : 6, q = [0, 0], a = 2.5, b = 5;
 var s = linea([xc, -a], [xc, a], 'v', q) + linea([xc + 10, -b], [xc + 10, b], 'v', q) + linea([xc, -a], [xc + 10, -b], 'v', q) + linea([xc, a], [xc + 10, b], 'v', q) + arco({ c: [o, 0], r: 5, tipo: 'v', intero: true }, q) + arco({ c: [o, 0], r: 2.5, tipo: 'v', intero: true }, q) + linea([-3, 0], [32, 0], 'a', q) + linea([o, -7], [o, 7], 'a', q);
 return svg(s, [-3, -7, 32, 7], 1);
}

/* ================= pezzo in 3D ================= */
/* direzioni dello sguardo: az = giro attorno alla verticale (positivo: da sinistra), el = altezza (π/2 = dall'alto); l avanti, r a destra, u in alto */
function sguardo(az, el) { var l = [Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), -Math.sin(el)], r = [Math.cos(az), -Math.sin(az), 0]; return { l: l, r: r, u: V.cross(r, l) }; }
/* faccia colpita dal raggio che passa per il punto p del piano di vista, calcolata sul solido esatto: null se non colpisce nulla */
function colpito(sup, sol, vi, p) {
 var O = V.mad(V.add(V.mul(p[0], vi.r), V.mul(p[1], vi.u)), -400, vi.l), ts = [], i, tmp;
 for (i = 0; i < sup.length; i++) { tmp = []; S._radici(sup[i], O, vi.l, tmp); tmp.forEach(function (t) { if (t > 0) ts.push([t, sup[i]]); }); }
 ts.sort(function (a, b) { return a[0] - b[0]; });
 for (i = 0; i + 1 < ts.length; i++) if (ts[i + 1][0] - ts[i][0] > 1e-6 && sol.dentro(V.mad(O, (ts[i][0] + ts[i + 1][0]) / 2, vi.l))) { var X = V.mad(O, ts[i][0], vi.l), n = S._geo.normale(ts[i][1], X); if (!n) return null; if (V.dot(n, vi.l) > 0) n = V.mul(-1, n); return { X: X, n: n, S: ts[i][1] }; }
 return null;
}
/* pezzo da girare, ingrandire e spostare: vedi pezzo3d.js */
function gira3D(cv, sol, opz) { return g.DisPezzo3D.gira(cv, sol, opz); }

g.DisFoglio = { GAP: GAP, STILE: STILE, INCH: INCH, linea: linea, arco: arco, curva: curva, vista: vista, posti: posti, campo: campo, svg: svg, simbolo: simbolo, sguardo: sguardo, colpito: colpito, gira3D: gira3D };
if (typeof module !== 'undefined') module.exports = g.DisFoglio;
})(typeof window !== 'undefined' ? window : globalThis);
