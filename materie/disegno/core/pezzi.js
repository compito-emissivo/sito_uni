/* Disegno tecnico · catalogo dei pezzi (DisPezzi) e generatore di pezzi sempre nuovi per gli esercizi.
 * Tutti i pezzi sono inventati per il sito; misure in mm, multiple di 5 (spigoli e centri cadono sulla griglia del Tavolo da disegno).
 * Ogni pezzo: { id, nome, liv: 1 facile (solo facce piane) | 2 medio (fori e raccordi) | 3 difficile, solido, dim: [X, Y, Z], nota }. */
(function (g) {
'use strict';
var S = g.DisSolidi || (typeof require !== 'undefined' ? require('./solidi.js') : null);
var X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], b = S.scatola, u = S.unione, m = S.meno;
function foroZ(x, y, z, r, h) { return S.cilindro([x, y, z], Z, r, h); }
function foroY(x, y, z, r, h) { return S.cilindro([x, y, z], Y, r, h); }
function foroX(x, y, z, r, h) { return S.cilindro([x, y, z], X, r, h); }

var P = [
 { id: 'elle', nome: 'Squadra a L', liv: 1, dim: [50, 30, 40], fa: function () { return u(b(0, 0, 0, 50, 30, 15), b(0, 0, 15, 20, 30, 25)); } },
 { id: 'gradini', nome: 'Blocco a tre gradini', liv: 1, dim: [60, 30, 45], fa: function () { return u(b(0, 0, 0, 60, 30, 15), b(20, 0, 15, 40, 30, 15), b(40, 0, 30, 20, 30, 15)); } },
 { id: 'cavau', nome: 'Blocco con cava a U', liv: 1, dim: [60, 40, 35], fa: function () { return m(b(0, 0, 0, 60, 40, 35), b(20, -1, 15, 20, 42, 21)); } },
 { id: 'cuneo', nome: 'Base con cuneo', liv: 1, dim: [60, 40, 40], fa: function () { return u(b(0, 0, 0, 60, 40, 10), S.prisma([[10, 10], [50, 10], [10, 40]], 'y', 10, 30)); } },
 { id: 'angolo', nome: 'Cubo con angolo asportato', liv: 1, dim: [40, 40, 40], fa: function () { return m(b(0, 0, 0, 40, 40, 40), b(20, -1, 20, 21, 21, 21)); } },
 { id: 'cavacieca', nome: 'Blocco con cava dal fondo', liv: 1, dim: [60, 40, 30], fa: function () { return m(b(0, 0, 0, 60, 40, 30), b(15, 20, 10, 30, 21, 21)); } },
 { id: 'ti', nome: 'Guida a T rovesciata', liv: 1, dim: [60, 45, 35], fa: function () { return m(u(b(0, 0, 0, 60, 45, 15), b(0, 15, 15, 60, 15, 20)), b(40, 14, 25, 21, 17, 11)); } },
 { id: 'smusso', nome: 'Blocco con smusso e scanalatura', liv: 1, dim: [60, 40, 40], fa: function () { return m(b(0, 0, 0, 60, 40, 40), S.prisma([[40, 40], [60, 20], [61, 20], [61, 41], [40, 41]], 'y', -1, 41), b(-1, 15, -1, 62, 10, 11)); } },
 { id: 'piastra', nome: 'Piastra con due fori', liv: 2, dim: [70, 40, 15], fa: function () { return m(b(0, 0, 0, 70, 40, 15), foroZ(20, 20, -1, 10, 17), foroZ(50, 20, -1, 5, 17)); } },
 { id: 'squadraforata', nome: 'Squadra con foro e testa tonda', liv: 2, dim: [60, 40, 50], fa: function () { return m(u(b(0, 0, 0, 60, 40, 10), b(0, 0, 10, 10, 40, 20), foroX(0, 20, 30, 20, 10)), foroX(-1, 20, 30, 10, 12), foroZ(40, 20, -1, 10, 12)); } },
 { id: 'supporto', nome: 'Supporto con mozzo', liv: 2, dim: [70, 40, 50], fa: function () { return m(u(b(0, 0, 0, 70, 40, 10), b(20, 10, 10, 30, 20, 25), foroY(35, 5, 35, 15, 30)), foroY(35, -1, 35, 10, 42)); } },
 { id: 'boccola', nome: 'Boccola flangiata', liv: 2, dim: [60, 60, 40], fa: function () { return m(u(foroZ(30, 30, 0, 30, 10), foroZ(30, 30, 10, 15, 30)), foroZ(30, 30, -1, 10, 42)); } },
 { id: 'gradinoforo', nome: 'Gradino con foro cieco', liv: 2, dim: [60, 40, 40], fa: function () { return m(u(b(0, 0, 0, 60, 40, 20), b(0, 0, 20, 25, 40, 20)), foroZ(45, 20, 5, 10, 16), b(-1, 15, 30, 27, 10, 11)); } },
 { id: 'spallato', nome: 'Blocco con foro a due diametri', liv: 2, dim: [50, 50, 40], fa: function () { return m(b(0, 0, 0, 50, 50, 40), foroZ(25, 25, -1, 10, 42), foroZ(25, 25, 25, 15, 16)); } },
 { id: 'forcella', nome: 'Forcella', liv: 3, dim: [70, 40, 50], fa: function () { return m(u(b(0, 0, 0, 25, 40, 50), b(25, 0, 10, 30, 40, 30), foroY(55, 0, 25, 15, 40)), b(25, 10, 9, 51, 20, 32), foroY(55, -1, 25, 5, 42), foroX(-1, 20, 25, 5, 27)); } },
 { id: 'nervatura', nome: 'Mensola con nervatura e fori', liv: 3, dim: [70, 50, 60], fa: function () { return m(u(b(0, 0, 0, 70, 50, 10), b(0, 0, 10, 10, 50, 50), S.prisma([[10, 10], [50, 10], [10, 50]], 'y', 20, 30)), foroX(-1, 10, 45, 5, 12), foroX(-1, 40, 45, 5, 12), foroZ(60, 10, -1, 5, 12), foroZ(60, 40, -1, 5, 12)); } },
 { id: 'guida', nome: 'Slitta a coda di rondine', liv: 3, dim: [60, 60, 40], fa: function () { return m(b(0, 0, 0, 60, 60, 40), S.prisma([[20, 41], [20, 40], [10, 20], [50, 20], [40, 40], [40, 41]], 'x', -1, 61), foroZ(30, 30, -1, 10, 25)); } },
 { id: 'cavecrociate', nome: 'Blocco con cave incrociate', liv: 3, dim: [60, 60, 45], fa: function () { return m(b(0, 0, 0, 60, 60, 45), b(20, -1, 25, 20, 62, 21), b(-1, 25, 10, 62, 10, 36), b(10, -1, -1, 40, 62, 6)); } },
 { id: 'vu', nome: 'Appoggio a V su base forata', liv: 3, dim: [80, 50, 45], fa: function () { return m(u(b(0, 0, 0, 80, 50, 15), b(20, 10, 15, 40, 30, 30)), S.prisma([[40, 25], [60, 45], [60, 46], [20, 46], [20, 45]], 'y', 9, 41), foroZ(10, 25, -1, 5, 17), foroZ(70, 25, -1, 5, 17), b(30, -1, -1, 20, 52, 6)); } },
 { id: 'staffa', nome: 'Staffa doppia con lamatura', liv: 3, dim: [75, 50, 50], fa: function () { return m(u(b(0, 0, 0, 75, 50, 10), b(0, 0, 10, 10, 50, 40), b(65, 0, 10, 10, 50, 20)), foroZ(35, 25, -1, 5, 12), foroZ(35, 25, 5, 10, 6), foroX(-1, 25, 35, 10, 12), b(64, 20, 20, 12, 10, 11)); } },
 { id: 'crociera', nome: 'Blocco con fori incrociati uguali', liv: 3, dim: [50, 50, 50], fa: function () { return m(b(0, 0, 0, 50, 50, 50), foroX(-1, 25, 25, 10, 52), foroZ(25, 25, -1, 10, 52)); } }
];
/* pezzi da sezionare: sez = piani di taglio visti di fronte (vedi DisSolidi.vista: [x da, x a, profondità y]); se = pezzo senza le nervature,
 * che tagliate per il lungo non si tratteggiano; modo: 'unico' | 'paralleli' | 'semi' */
var PS = [
 { id: 's-foro', nome: 'Blocco con foro passante', liv: 1, dim: [50, 40, 30], sez: [[null, null, 20]], fa: function () { return m(b(0, 0, 0, 50, 40, 30), foroZ(25, 20, -1, 10, 32)); } },
 { id: 's-lamato', nome: 'Blocco con foro lamato', liv: 1, dim: [60, 40, 40], sez: [[null, null, 20]], fa: function () { return m(b(0, 0, 0, 60, 40, 40), foroZ(30, 20, -1, 5, 42), foroZ(30, 20, 25, 15, 16)); } },
 { id: 's-cava', nome: 'Blocco con cava dal fronte e foro', liv: 1, dim: [70, 50, 40], sez: [[null, null, 25]], fa: function () { return m(b(0, 0, 0, 70, 50, 40), b(40, -1, 20, 31, 41, 21), foroZ(20, 25, 10, 10, 31)); } },
 { id: 's-scatola', nome: 'Scatola con foro sul fondo e sulla parete', liv: 2, dim: [70, 50, 40], sez: [[null, null, 25]], fa: function () { return m(b(0, 0, 0, 70, 50, 40), b(5, 5, 10, 60, 40, 31), foroZ(45, 25, -1, 5, 12), foroY(20, 44, 25, 5, 7)); } },
 { id: 's-flangia', nome: 'Boccola flangiata con due fori', liv: 2, dim: [60, 60, 40], sez: [[null, null, 30]], fa: function () { return m(u(foroZ(30, 30, 0, 30, 10), foroZ(30, 30, 10, 10, 30)), foroZ(30, 30, -1, 5, 42), foroZ(10, 30, -1, 5, 12), foroZ(50, 30, -1, 5, 12)); } },
 { id: 's-gola', nome: 'Manicotto con gola interna', liv: 2, dim: [60, 60, 50], sez: [[null, null, 30]], fa: function () { return m(foroZ(30, 30, 0, 30, 50), foroZ(30, 30, -1, 10, 52), foroZ(30, 30, 15, 20, 20)); } },
 { id: 's-paralleli', nome: 'Piastra con fori sfalsati (piani paralleli)', liv: 2, dim: [80, 50, 25], sez: [[null, 40, 15], [40, null, 35]], modo: 'paralleli', fa: function () { return m(b(0, 0, 0, 80, 50, 25), foroZ(20, 15, -1, 5, 27), foroZ(60, 35, -1, 5, 27), foroZ(60, 35, 10, 10, 16)); } },
 { id: 's-semi', nome: 'Mozzo flangiato in semisezione', liv: 3, dim: [80, 80, 50], sez: [[40, null, 40]], modo: 'semi', fa: function () { return m(u(foroZ(40, 40, 0, 40, 15), foroZ(40, 40, 15, 20, 35)), foroZ(40, 40, -1, 10, 52), foroZ(40, 40, 35, 15, 16)); } },
 { id: 's-nervatura', nome: 'Mensola con nervatura', liv: 3, dim: [70, 50, 60], sez: [[null, null, 25]], fa: function () { return m(u(b(0, 0, 0, 70, 50, 10), b(0, 0, 10, 10, 50, 50), S.prisma([[10, 10], [50, 10], [10, 50]], 'y', 20, 30)), foroZ(60, 25, -1, 5, 12)); }, se: function () { return m(u(b(0, 0, 0, 70, 50, 10), b(0, 0, 10, 10, 50, 50)), foroZ(60, 25, -1, 5, 12)); } },
 { id: 's-mozzo', nome: 'Mozzo con due nervature', liv: 3, dim: [90, 50, 50], sez: [[null, null, 25]], fa: function () { return m(u(b(0, 0, 0, 90, 50, 10), foroZ(45, 25, 10, 15, 40), S.prisma([[10, 10], [35, 10], [35, 35]], 'y', 20, 30), S.prisma([[80, 10], [55, 10], [55, 35]], 'y', 20, 30)), foroZ(45, 25, -1, 10, 52)); }, se: function () { return m(u(b(0, 0, 0, 90, 50, 10), foroZ(45, 25, 10, 15, 40)), foroZ(45, 25, -1, 10, 52)); } },
 { id: 's-tre', nome: 'Corpo con tre piani paralleli', liv: 3, dim: [100, 60, 30], sez: [[null, 35, 15], [35, 65, 30], [65, null, 45]], modo: 'paralleli', fa: function () { return m(b(0, 0, 0, 100, 60, 30), foroZ(20, 15, -1, 5, 32), foroZ(50, 30, 10, 10, 21), foroZ(80, 45, -1, 5, 32), foroZ(80, 45, 20, 10, 11)); } }
];
P.concat(PS).forEach(function (p) { var n = null; if (p.se) Object.defineProperty(p, 'senzaNervature', { get: function () { return n || (n = p.se()); } }); var c = null; Object.defineProperty(p, 'solido', { enumerable: true, get: function () { return c || (c = p.fa()); } }); });

/* generatore riproducibile (mulberry32) */
function caso(seme) { var a = seme >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* pezzo nuovo dal seme: una base, una parte alta, una lavorazione (due nei livelli 2 e 3), fori nei livelli 2 e 3 */
function casuale(seme, liv) {
 var R = caso(seme * 7919 + liv), W, D, H, corpo, tagli = [], sotto = [], p5 = function (a, z) { return a + 5 * Math.floor(R() * ((z - a) / 5 + 1)); };
 W = p5(50, 70); D = p5(35, 50); H = p5(35, 50); var h0 = p5(10, 20), wa = p5(20, W - 20), tipo = Math.floor(R() * 4), x0, y0 = 0, dy = D;
 if (tipo === 0) { x0 = 0; corpo = u(b(0, 0, 0, W, D, h0), b(0, 0, h0, wa, D, H - h0)); }
 else if (tipo === 1) { x0 = W - wa; corpo = u(b(0, 0, 0, W, D, h0), b(x0, 0, h0, wa, D, H - h0)); }
 else if (tipo === 2) { x0 = 0; wa = W; dy = p5(10, D - 15); y0 = D - dy; corpo = u(b(0, 0, 0, W, D, h0), b(0, y0, h0, W, dy, H - h0)); }
 else { x0 = 0; dy = p5(15, D - 10); y0 = D - dy; corpo = u(b(0, 0, 0, W, D, h0), b(0, y0, h0, wa, dy, H - h0)); }
 var n = liv === 1 ? 1 : 2, fatti = {};
 for (var i = 0; i < n; i++) {
  var k = Math.floor(R() * 4); if (fatti[k]) k = (k + 1) % 4; fatti[k] = 1;
  if (k === 0) { var c = p5(10, 15), yc = 5 * Math.floor((y0 + (dy - c) / 2) / 5); if (dy - c >= 10) tagli.push(b(x0 - 1, yc, H - 10, wa + 2, c, 11)); }
  if (k === 1) { var s = p5(10, 15); if (wa > s + 5) tagli.push(x0 === 0 && tipo !== 2 ? S.prisma([[wa - s, H], [wa, H - s], [wa + 1, H - s], [wa + 1, H + 1], [wa - s, H + 1]], 'y', -1, D + 1) : S.prisma([[x0 + s, H], [x0, H - s], [x0 - 1, H - s], [x0 - 1, H + 1], [x0 + s, H + 1]], 'y', -1, D + 1)); }
  if (k === 2) { var cx = p5(15, W - 30); tagli.push(b(cx, -1, -1, 15, D + 2, 6)); sotto.push([0, cx, cx + 15, tagli[tagli.length - 1]]); }
  if (k === 3) { var cy = p5(10, D - 20); tagli.push(b(-1, cy, -1, W + 2, 10, 6)); sotto.push([1, cy, cy + 10, tagli[tagli.length - 1]]); }
 }
 /* foro verticale: le cave dal basso che lo toccherebbero si tolgono (niente pareti sottilissime) */
 function verticale(x, y, r) { sotto.forEach(function (q) { var c = q[0] ? y : x; if (c + r > q[1] - 4 && c - r < q[2] + 4) tagli.splice(tagli.indexOf(q[3]), 1); }); tagli.push(foroZ(x, y, -1, r, h0 + 2)); }
 if (liv > 1) {
  var r = R() < 0.5 ? 5 : 10, px, py;
  if (tipo === 2) { px = p5(20, W - 20); py = 5 * Math.round((D - dy) / 10); if (D - dy >= 15) verticale(px, py, 5); else tagli.push(foroY(px, -1, H - 15, 5, D + 2)); }
  else { var libero = W - wa, xc = tipo === 1 ? 5 * Math.round(libero / 10) : wa + 5 * Math.round(libero / 10); py = 5 * Math.round(D / 10); verticale(xc, py, libero >= 30 ? r : 5); }
  if (liv > 2) { var zc = H - 20, yy = 5 * Math.round((2 * y0 + dy) / 10); if (dy >= 20 && zc >= h0 + 10 && !fatti[0] && !fatti[1]) tagli.push(foroX(x0 - 1, yy, zc, 5, wa + 2)); }
 }
 return { id: 'caso-' + liv + '-' + seme, nome: 'Pezzo n. ' + seme, liv: liv, dim: [W, D, H], solido: m.apply(null, [corpo].concat(tagli)), seme: seme };
}
/* pezzo da sezionare sempre nuovo: corpo (blocco o cilindro a gradini) con lavorazioni sul piano di mezzeria */
function casualeSez(seme, liv) {
 var R = caso(seme * 6007 + liv), p5 = function (a, z) { return a + 5 * Math.floor(R() * ((z - a) / 5 + 1)); }, tondo = R() < 0.5, H = p5(30, 50), W, D, corpo, t = [], c, h0 = H, r1;
 if (tondo) { r1 = p5(25, 35); W = D = 2 * r1; c = r1; if (liv > 1) { var r2 = p5(15, r1 - 5); h0 = p5(10, 20); corpo = u(foroZ(c, c, 0, r1, h0), foroZ(c, c, h0, r2, H - h0)); r1 = r2; } else corpo = foroZ(c, c, 0, r1, H); }
 else { W = p5(60, 90); if (W % 10) W -= 5; D = 40; c = W / 2; corpo = b(0, 0, 0, W, D, H); r1 = 20; if (liv > 1) { h0 = p5(10, 20); var a = p5(10, 15); corpo = u(b(0, 0, 0, W, D, h0), b(a, 0, h0, W - 2 * a, D, H - h0)); } }
 var y = D / 2, rf = r1 > 15 && R() < 0.5 ? 10 : 5, tipo = Math.floor(R() * 3);
 if (tipo === 0) t.push(foroZ(c, y, -1, rf, H + 2)); // passante
 else if (tipo === 1) { t.push(foroZ(c, y, -1, 5, H + 2), foroZ(c, y, H - p5(10, 15), 10, 20)); } // lamato
 else t.push(foroZ(c, y, 10, rf, H)); // cieco
 if (tipo === 0 && liv > 1 && r1 >= rf + 10) t.push(foroZ(c, y, 10, rf + 5, 10)); // gola interna
 if (!tondo) { var x = p5(10, 15); if (liv === 1 && c - 10 - x - 5 >= 5) t.push(foroZ(x, y, -1, 5, H + 2)); }
 if (liv > 2) t.push(b(-1, y - 5, -1, W + 2, 10, 6));
 return { id: 'csez-' + liv + '-' + seme, nome: 'Pezzo n. ' + seme, liv: liv, dim: [W, D, H], sez: [[tondo && liv > 2 && seme % 2 ? c : null, null, y]], modo: tondo && liv > 2 && seme % 2 ? 'semi' : 'unico', solido: m.apply(null, [corpo].concat(t)), seme: seme };
}
function trova(id) { var z = /^csez-(\d)-(\d+)$/.exec(id); if (z) return casualeSez(+z[2], +z[1]); var c = /^caso-(\d)-(\d+)$/.exec(id); if (c) return casuale(+c[2], +c[1]); return P.concat(PS).filter(function (p) { return p.id === id; })[0]; }

g.DisPezzi = { tutti: P, sezioni: PS, casualeSez: casualeSez, trova: trova, casuale: casuale, caso: caso };
if (typeof module !== 'undefined') module.exports = g.DisPezzi;
})(typeof window !== 'undefined' ? window : globalThis);
