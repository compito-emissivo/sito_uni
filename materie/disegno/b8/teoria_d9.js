/* Teoria del Blocco 8 di Disegno, parte 2 · le lavorazioni una per una. Fonte: slide 9 (DTI_MEC_9), p. 3-105.
   Gli esempi "(costruito)" e le note dichiarate non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, R = Math.PI / 180;
var TR = { g: ['', 2.6], f: ['', 1.2], t: ['6 3', 1.2], a: ['13 3 2 3', 1.2], A: ['', 3.4] };
function n1(v) { return +v.toFixed(1); }
function ln(x1, y1, x2, y2, k, c) { return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + (c || (k === 'g' ? K[2] : C.tx)) + '" stroke-width="' + TR[k][1] + '"' + (TR[k][0] ? ' stroke-dasharray="' + TR[k][0] + '"' : '') + '/>'; }
function ce(x, y, r, k, c) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r) + '" fill="none" stroke="' + (c || (k === 'g' ? K[2] : C.tx)) + '" stroke-width="' + TR[k][1] + '"' + (TR[k][0] ? ' stroke-dasharray="' + TR[k][0] + '"' : '') + '/>'; }
function ret(x, y, w, h, k, c) { return ln(x, y, x + w, y, k, c) + ln(x + w, y, x + w, y + h, k, c) + ln(x + w, y + h, x, y + h, k, c) + ln(x, y + h, x, y, k, c); }
/* tratteggio a 45 gradi di un poligono (anche concavo): incroci di ogni retta x + y = c con i lati */
function hat(P, passo, segno) {
 var k = segno || 1, v = P.map(function (p) { return p[0] + k * p[1]; }), a = Math.min.apply(0, v), b = Math.max.apply(0, v), o = '', c, d = (passo || 8) * Math.SQRT2;
 for (c = Math.ceil(a / d) * d + 0.37; c < b; c += d) {
  var X = [];
  P.forEach(function (p, i) { var q = P[(i + 1) % P.length], u = v[i] - c, w = v[(i + 1) % P.length] - c; if ((u < 0) !== (w < 0)) { var t = u / (u - w); X.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } });
  X.sort(function (m, n) { return m[0] - n[0]; });
  for (var i = 0; i + 1 < X.length; i += 2) o += ln(X[i][0], X[i][1], X[i + 1][0], X[i + 1][1], 'f', C.s);
 }
 return o;
}
function pol(P) { return P.map(function (p, i) { var q = P[(i + 1) % P.length]; return ln(p[0], p[1], q[0], q[1], 'g'); }).join(''); }
function zona(P, passo, segno) { return hat(P, passo, segno) + pol(P); }
function rr(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
/* quota orizzontale (da x1 a x2, linea a y, riferimenti che partono da y0) e verticale */
function qo(x1, x2, y, y0, t, c) { var k = y > y0 ? 1 : -1; c = c || C.p; return ln(x1, y0 + 3 * k, x1, y + 5 * k, 'f', c) + ln(x2, y0 + 3 * k, x2, y + 5 * k, 'f', c) + T.freccia((x1 + x2) / 2, y, x1, y, c) + T.freccia((x1 + x2) / 2, y, x2, y, c) + s((x1 + x2) / 2, y - 5, t, { a: 'middle', g: 13, c: c }); }
function qv(y1, y2, x, x0, t, c) { var k = x > x0 ? 1 : -1; c = c || C.p; var xm = x - 5, ym = (y1 + y2) / 2; return ln(x0 + 3 * k, y1, x + 5 * k, y1, 'f', c) + ln(x0 + 3 * k, y2, x + 5 * k, y2, 'f', c) + T.freccia(x, ym, x, y1, c) + T.freccia(x, ym, x, y2, c) + '<g transform="rotate(-90 ' + n1(xm) + ' ' + n1(ym) + ')">' + s(xm, ym, t, { a: 'middle', g: 13, c: c }) + '</g>'; }
/* quota orizzontale con i due riferimenti che partono da altezze diverse; verticale allo stesso modo */
function qh(x1, ya, x2, yb, y, t, c) { var k = y > ya ? 1 : -1; c = c || C.p; return ln(x1, ya + 3 * k, x1, y + 5 * k, 'f', c) + ln(x2, yb + 3 * k, x2, y + 5 * k, 'f', c) + T.freccia((x1 + x2) / 2, y, x1, y, c) + T.freccia((x1 + x2) / 2, y, x2, y, c) + s((x1 + x2) / 2, y - 5, t, { a: 'middle', g: 13, c: c }); }
/* albero a gradini: tratti [lunghezza, raggio] in fila lungo l'asse */
function alb(x, y, S, kx, kr) { var o = '', x0 = x; S.forEach(function (q) { o += ret(x, y - q[1] * kr, q[0] * kx, 2 * q[1] * kr, 'g'); x += q[0] * kx; }); return o + ln(x0 - 8, y, x + 10, y, 'a'); }
function ute(x, y, c) { return [[x, y], [x + 9, y + 5], [x + 9, y + 26], [x - 3, y + 26], [x - 3, y + 8]].map(function (p, i, P) { var q = P[(i + 1) % 5]; return ln(p[0], p[1], q[0], q[1], 'g', c || C.rv); }).join(''); }

function pp(d, c, w, f) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (c || K[2]) + '" stroke-width="' + (w || 2.6) + '"/>'; }
function figStaffa() {
 return T.svg(330, 226, 'Forma in sabbia chiusa fra due staffe: il metallo riempie lo spazio fra la sabbia e l’anima.', D.area([[50, 40], [280, 40], [280, 180], [50, 180]], C.s, 0.22) + D.area([[100, 82], [220, 82], [220, 138], [100, 138]], C.rv, 0.55) + D.area([[204, 40], [220, 40], [216, 82], [208, 82]], C.rv, 0.55) + ret(50, 40, 230, 70, 'g') + ret(50, 110, 230, 70, 'g') + zona([[78, 96], [242, 96], [242, 124], [78, 124]], 7) + ret(100, 82, 120, 56, 'f') + s(212, 26, 'colata', { a: 'middle', c: C.rv }) + T.freccia(212, 29, 212, 44, C.rv) + ln(120, 131, 112, 196, 'f', C.rv) + s(112, 212, 'metallo', { a: 'middle', c: C.rv }) + ln(232, 118, 238, 196, 'f') + s(240, 212, 'anima', { a: 'middle' }) + s(84, 64, 'sabbia', { a: 'middle' }) + s(84, 168, 'sabbia', { a: 'middle' }));
}
function figTiro() {
 var y = 62;
 return [T.svg(190, 144, 'Estrusione: il punzone spinge la billetta attraverso la matrice.', D.area([[44, y - 26], [112, y - 26], [122, y - 10], [180, y - 10], [180, y + 10], [122, y + 10], [112, y + 26], [44, y + 26]], K[2], 0.35) + zona([[40, y - 38], [130, y - 38], [130, y - 10], [122, y - 10], [112, y - 26], [40, y - 26]], 7) + zona([[40, y + 38], [130, y + 38], [130, y + 10], [122, y + 10], [112, y + 26], [40, y + 26]], 7) + ln(130, y - 10, 180, y - 10, 'g') + ln(130, y + 10, 180, y + 10, 'g') + ln(44, y - 26, 44, y + 26, 'g') + T.freccia(8, y, 42, y, C.rv) + s(95, 122, 'estrusione', { a: 'middle', b: 1 }) + s(95, 138, 'si spinge', { a: 'middle', c: C.rv })), T.svg(190, 144, 'Trafilatura: il filo è tirato attraverso la filiera.', D.area([[14, y - 18], [82, y - 18], [96, y - 11], [150, y - 11], [150, y + 11], [96, y + 11], [82, y + 18], [14, y + 18]], K[2], 0.35) + zona([[76, y - 38], [104, y - 38], [104, y - 11], [96, y - 11], [76, y - 21]], 7) + zona([[76, y + 38], [104, y + 38], [104, y + 11], [96, y + 11], [76, y + 21]], 7) + ln(14, y - 18, 76, y - 18, 'g') + ln(14, y + 18, 76, y + 18, 'g') + ln(104, y - 11, 150, y - 11, 'g') + ln(104, y + 11, 150, y + 11, 'g') + T.freccia(150, y, 184, y, C.rv) + s(95, 122, 'trafilatura', { a: 'middle', b: 1 }) + s(95, 138, 'si tira', { a: 'middle', c: C.rv }))];
}
function figPiatti() {
 var y = 66;
 return [T.svg(190, 152, 'Laminazione: il pezzo passa fra due cilindri che girano in versi opposti e ne esce più sottile.', D.area([[12, y - 15], [76, y - 15], [92, y - 8], [178, y - 8], [178, y + 8], [92, y + 8], [76, y + 15], [12, y + 15]], K[2], 0.35) + ce(95, y - 34, 26, 'g') + ce(95, y + 34, 26, 'g') + ln(12, y - 15, 77, y - 15, 'g') + ln(12, y + 15, 77, y + 15, 'g') + ln(95, y - 8, 178, y - 8, 'g') + ln(95, y + 8, 178, y + 8, 'g') + T.freccia(130, y, 166, y, C.rv) + ln(87, y - 34, 103, y - 34, 'f') + ln(95, y - 42, 95, y - 26, 'f') + ln(87, y + 34, 103, y + 34, 'f') + ln(95, y + 26, 95, y + 42, 'f') + s(95, 144, 'laminazione', { a: 'middle', b: 1 })), T.svg(190, 152, 'Imbutitura: il punzone spinge una lamiera piana dentro la matrice.', zona(rr(14, 56, 40, 62), 7) + zona(rr(136, 56, 40, 62), 7) + pp('M22 52 H56 Q60 52 60 58 V104 H130 V58 Q130 52 134 52 H168', C.rv, 4) + ret(68, 22, 54, 76, 'g') + T.freccia(95, 34, 95, 74, C.rv) + s(95, 144, 'imbutitura', { a: 'middle', b: 1 }))];
}
function figTornio() {
 var y = 82;
 return T.svg(330, 192, 'Schema del tornio: il pezzo gira stretto nel mandrino e appoggiato alla contropunta, l’utensile avanza parallelo all’asse.', zona(rr(16, y - 46, 30, 92), 8) + alb(46, y, [[96, 32], [92, 24]], 1, 1) + pol([[234, y], [252, y - 10], [252, y + 10]]) + zona(rr(252, y - 16, 40, 32), 8) + ute(142, y + 26) + T.freccia(204, y + 46, 164, y + 46, C.rv) + pp('M84 ' + (y - 40) + ' Q104 ' + (y - 58) + ' 122 ' + (y - 44), C.ok, 2) + T.freccia(118, y - 48, 125, y - 39, C.ok) + s(104, 22, 'lavoro: gira il pezzo', { a: 'middle', c: C.ok }) + s(210, y + 51, 'avanza', { c: C.rv }) + s(31, 150, 'mandrino', { a: 'middle', g: 13 }) + s(272, 56, 'contropunta', { a: 'middle', g: 13 }) + s(142, 178, 'utensile', { a: 'middle', c: C.rv, g: 13 }));
}
function figPassate() {
 var y0 = 158, k = 9, L = [[26, 'raggio 26', C.s], [24, 'raggio 24', C.p], [22, 'raggio 22', C.p], [21.5, 'raggio 21,5', C.ok]], b = 14, f = function (r) { return y0 - (r - b) * k; };
 return T.svg(330, 190, 'Tre passate viste sul raggio: due di sgrossatura da 2 mm e una di finitura da mezzo millimetro.', D.area([[30, f(26)], [210, f(26)], [210, f(24)], [30, f(24)]], C.rv, 0.45) + D.area([[30, f(24)], [210, f(24)], [210, f(22)], [30, f(22)]], C.rv, 0.28) + D.area([[30, f(22)], [210, f(22)], [210, f(21.5)], [30, f(21.5)]], C.ok, 0.7) + ln(30, f(26), 210, f(26), 'f') + ln(30, f(24), 210, f(24), 'f') + ln(30, f(22), 210, f(22), 'f') + ln(30, f(21.5), 210, f(21.5), 'g') + ln(30, f(26), 30, y0, 'g') + ln(20, y0 + 10, 230, y0 + 10, 'a') + s(120, f(25) + 5, 'prima: 2 mm', { a: 'middle', g: 13 }) + s(120, f(23) + 5, 'seconda: 2 mm', { a: 'middle', g: 13 }) + s(120, f(21.5) + 22, 'finitura: 0,5 mm', { a: 'middle', g: 13, c: C.ok }) + s(222, f(26) + 5, '⌀52') + s(222, f(24) + 5, '⌀48') + s(222, f(22) + 2, '⌀44') + s(222, f(21.5) + 16, '⌀43', { c: C.ok, b: 1 }) + s(240, y0 + 15, 'asse'));
}
function figFori() {
 var b = function (P) { return P + ln(95, 20, 95, 124, 'a'); };
 return [T.svg(190, 156, 'Foro passante: due pareti da faccia a faccia.', zona([[30, 34], [83, 34], [83, 110], [30, 110]]) + zona([[107, 34], [160, 34], [160, 110], [107, 110]]) + ln(83, 34, 107, 34, 'g') + ln(83, 110, 107, 110, 'g') + b('') + s(95, 146, 'passante', { a: 'middle', b: 1 })), T.svg(190, 156, 'Foro cieco: cilindro e cono a 120 gradi.', zona([[30, 34], [83, 34], [83, 82], [95, 88.9], [107, 82], [107, 34], [160, 34], [160, 110], [30, 110]]) + ln(83, 34, 107, 34, 'g') + ln(83, 82, 107, 82, 'g') + b('') + qv(34, 82, 174, 160, '48') + s(95, 146, 'cieco', { a: 'middle', b: 1 })), T.svg(190, 156, 'Foro lamato: imbocco allargato con il fondo piano.', zona([[30, 34], [73, 34], [73, 56], [83, 56], [83, 110], [30, 110]]) + zona([[117, 34], [160, 34], [160, 110], [107, 110], [107, 56], [117, 56]]) + ln(73, 34, 117, 34, 'g') + ln(83, 56, 107, 56, 'g') + ln(83, 110, 107, 110, 'g') + b('') + s(95, 146, 'lamato', { a: 'middle', b: 1 }))];
}
function figCave() {
 var y = 106, R0 = 48, cx = 62, cy = y + 9.6 - R0;
 return [T.svg(190, 214, 'Cava con fresa a candela: pareti dritte, lunghezza uguale alla corsa più un diametro.', zona([[20, y], [44, y], [44, y + 12], [126, y + 12], [126, y], [170, y], [170, y + 44], [20, y + 44]], 8) + ret(106, 34, 20, 82, 'g', C.rv) + ln(54, 60, 54, y + 26, 'a') + ln(116, 26, 116, y + 26, 'a') + T.freccia(64, 64, 100, 64, C.rv) + qo(54, 116, y + 66, y + 24, '31') + s(95, 204, 'a candela', { a: 'middle', b: 1 })), T.svg(190, 214, 'Cava con fresa a disco: il fondo risale con un arco dello stesso raggio della fresa.', hat([[20, y + 9.6], [cx, y + 9.6], [cx + 10, y + 8.5], [cx + 20, y + 5.2], [cx + 28.8, y], [170, y], [170, y + 44], [20, y + 44]], 8) + pp('M20 ' + (y + 9.6) + ' H' + cx + ' A' + R0 + ' ' + R0 + ' 0 0 0 ' + (cx + 28.8) + ' ' + y + ' H170 V' + (y + 44) + ' H20 Z') + ce(cx, cy, R0, 'f', C.rv) + ln(cx, 12, cx, y + 26, 'a') + ln(cx - 12, cy, cx + 12, cy, 'a') + s(116, 40, '⌀80', { c: C.rv }) + qo(20, cx, y + 66, y + 44, '35') + s(95, 204, 'a disco', { a: 'middle', b: 1 }))];
}
function figRa() {
 var N = [['tornitura', 1.6, 3.2], ['alesatura', 0.8, 1.6], ['rettifica', 0.4, 0.8], ['levigatura', 0.1, 0.2], ['superfinitura', 0.025, 0.05], ['lucidatura', 0.025, 0.05]], x = function (r) { return 112 + 28 * Math.log(r / 0.025) / Math.LN2; }, o = '';
 [[0.025, '0,025'], [0.1, '0,1'], [0.4, '0,4'], [1.6, '1,6']].forEach(function (q) { o += ln(x(q[0]), 34, x(q[0]), 196, 'f', C.s) + s(x(q[0]), 26, q[1], { a: 'middle', g: 13 }); });
 N.forEach(function (n, i) { var y = 44 + 26 * i; o += '<rect x="' + n1(x(n[1])) + '" y="' + y + '" width="' + n1(x(n[2]) - x(n[1])) + '" height="15" rx="3" fill="' + (i < 2 ? C.p : C.ok) + '"/>' + s(10, y + 12, n[0], { g: 13 }); });
 return T.svg(330, 218, 'Rugosità abituali in micrometri: la tornitura dà le superfici più ruvide, la lucidatura le più lisce.', o + s(165, 214, 'Ra in µm; fra due righe c’è un fattore 4', { a: 'middle', g: 13 }));
}
function figProf() {
 var V = [1.2, -0.8, 1.5, -0.9, 1.1, -1.4, 0.9, -1.6], P = V.map(function (v, i) { return [44 + 34 * i, 62 - 22 * v]; });
 return T.svg(330, 128, 'Profilo ingrandito di una superficie con la sua linea media: Ra è la distanza media da quella linea.', P.map(function (p, i) { return i ? ln(P[i - 1][0], P[i - 1][1], p[0], p[1], 'g') : ''; }).join('') + ln(30, 62, 300, 62, 'a') + P.map(function (p) { return ln(p[0], 62, p[0], p[1], 'f', C.rv); }).join('') + s(165, 120, 'linea media e scostamenti', { a: 'middle' }));
}
function figCordone() {
 return T.svg(330, 152, 'Saldatura di testa in sezione: il cordone fuso riempie lo spazio a V fra le due lamiere.', zona([[30, 50], [138, 50], [160, 92], [30, 92]], 8) + zona([[192, 50], [300, 50], [300, 92], [170, 92]], 8, -1) + D.area([[138, 50], [148, 42], [165, 39], [182, 42], [192, 50], [170, 92], [165, 96], [160, 92]], C.rv, 0.7) + pp('M138 50 Q165 30 192 50', C.rv) + ln(165, 60, 165, 118, 'f', C.rv) + s(165, 134, 'cordone', { a: 'middle', c: C.rv }) + s(70, 30, 'primo pezzo', { a: 'middle' }) + s(262, 30, 'secondo pezzo', { a: 'middle' }));
}
function figDente() {
 var E = [[60, 150], [60, 128], [112, 122], [132, 44], [198, 44], [218, 122], [270, 128], [270, 150]], I = [[60, 150], [60, 138], [122, 131], [142, 55], [188, 55], [208, 131], [270, 138], [270, 150]];
 return T.svg(330, 194, 'Dente di ingranaggio in sezione: uno strato duro all’esterno e il cuore tenace.', D.area(E.concat(I.slice().reverse()), C.rv, 0.6) + E.slice(1, 7).map(function (p, i, Q) { return i ? ln(Q[i - 1][0], Q[i - 1][1], p[0], p[1], 'g') : ''; }).join('') + s(165, 100, 'cuore', { a: 'middle', b: 1 }) + s(165, 118, 'tenace', { a: 'middle', b: 1 }) + s(165, 24, 'strato duro', { a: 'middle', c: C.rv, b: 1 }) + ln(165, 28, 165, 48, 'f', C.rv) + s(165, 182, 'profondità dello strato ingrandita', { a: 'middle', g: 13 }));
}

SITO.teoria('disegno', 'b8', D.V({
'd9-2': { domanda: 'Come si fa un pezzo cavo senza scavarlo?', pezzi: [
 ['p', 'Vuoi un budino con il buco. Non fai il budino pieno per poi scavarlo: usi uno stampo che ha già un tubo in mezzo. Il budino si forma <b>attorno al vuoto</b>. In fonderia quel tubo si chiama <b>anima</b>.'],
 ['p', 'La formatura parte da qualcosa che non ha forma: un liquido o una polvere. La forma la mette il contenitore.'],
 ['h', 'Colata in sabbia'],
 ['passi', 'Dal modello al getto', [
  ['Si prepara un <b>modello</b> del pezzo.', 'Serve solo a lasciare l’impronta, quindi può essere di legno o resina.'],
  ['Si preme la sabbia attorno, in due <b>staffe</b>.', 'Due metà, altrimenti il modello non uscirebbe più.'],
  ['Si toglie il modello e si mette l’<b>anima</b>.', 'Occupa il posto del vuoto che si vuole ottenere.'],
  ['Si chiude e si <b>cola</b> il metallo.', 'Scende per gravità e riempie tutto lo spazio rimasto.'],
  ['Si aspetta, si rompe la forma, si pulisce.', 'La sabbia si distrugge: ogni pezzo vuole una forma nuova.']]],
 ['fig', figStaffa(), 'Dove c’è sabbia o anima, il metallo non arriva. La linea in mezzo è il piano in cui si aprono le staffe.'],
 ['h', 'Stampi che non si buttano'],
 ['tab', ['Metodo', 'Stampo', 'Il metallo entra'], [['in sabbia', 'si distrugge', 'per gravità'], ['in conchiglia', 'metallico, si riusa', 'per gravità'], ['pressofusione', 'metallico, si riusa', 'spinto in pressione']]],
 ['p', 'La pressione serve a riempire <b>pareti sottili</b> prima che il metallo si raffreddi. La foto delle slide è la scatola di un cambio: grande, piena di nervature, in lega leggera. In sabbia sarebbe difficile, dal pieno sarebbe assurdo.'],
 ['p', 'Lo stampo metallico costa molto. Quindi vale il ragionamento della pagina prima: sabbia per <b>pochi</b> pezzi o pezzi grandi, stampo metallico per <b>molti</b>.'],
 ['h', 'I segni sul disegno'],
 ['ul', ['<b>Spigoli raccordati</b>: il metallo riempie male gli angoli vivi, e lì il getto si rompe più facilmente.', '<b>Pareti leggermente inclinate</b>, per far uscire il modello.', '<b>Superfici grezze</b>, tranne quelle lavorate dopo.', 'La <b>G</b> nella sigla del materiale, come G C40.']],
 ['p', 'Le prime due le trovi in qualunque testo di fonderia; le slide le mostrano nelle figure senza spiegarle. Lo stesso vale per il ritiro, qui sotto.'],
 ['es', 'il modello più grande del pezzo (costruito)', 'Raffreddandosi, il metallo si ritira. Supponi un ritiro del 2% e un pezzo che deve venire lungo 150 mm. La parete da estrarre è alta 40 mm, inclinata di 3°.', [
  ['150 · 1,02 = 153', 'lunghezza del modello'],
  ['153 − 150 = 3', 'mm persi nel raffreddamento'],
  ['40 · tan 3° = 2,1', 'quanto si sposta la parete per l’inclinazione']],
  'Il disegno del <b>pezzo</b> dice 150. Il 153 riguarda chi fa il modello.'],
 ['p', 'Ecco perché un getto non ha misure precise da solo. Dove serve precisione si lascia un po’ di materiale in più, il <b>sovrametallo</b>, e lo si toglie alle macchine utensili.'],
 ['h', 'Sinterizzazione'],
 ['p', 'Una palla di neve: tanti fiocchi separati, premi, e diventa un corpo solo. Non si è sciolta, eppure sta insieme. La <b>sinterizzazione</b> fa così con le polveri: si pressano in uno stampo e si scaldano ad alta temperatura finché i grani si uniscono.'],
 ['p', 'La definizione delle slide a p. 12: un trattamento ad elevata temperatura che trasforma un materiale <b>polverulento</b> in uno <b>indivisibile</b>. Non si passa da un bagno liquido di tutto il materiale.'],
 ['p', 'Perché farlo? Per materiali che fondere è difficilissimo. L’esempio è il <b>widia</b>, durissimo, con cui si fanno gli <b>inserti</b>: placchette montate sull’utensile. Quando un tagliente è consumato si gira o si cambia la placchetta, e il corpo dell’utensile resta.'],
 ['idea', 'Guarda una fusione vera, per esempio una caffettiera o il blocco di un motore. Cerca la riga sottile dove si chiudeva lo stampo e gli spigoli tondi: sono la firma.'],
 ['err', 'Pensare che l’anima resti nel pezzo. Serve solo durante la colata, poi si rompe e si toglie: al suo posto rimane la cavità.'],
 ['ricorda', ['L’anima fa le cavità.', 'Sabbia: forma persa. Conchiglia: stampo riusato.', 'Pressofusione: riusato e in pressione.', 'Getti: raccordi e superfici grezze.', 'Sinterizzare: da polvere a solido, senza colata.']],
 ['prova', [['Un getto pieno, senza cavità: serve l’anima?', 'No: bastano le due staffe con l’impronta.'], ['Perché il modello non può avere pareti che si allargano verso l’interno della sabbia?', 'Non uscirebbe senza rompere la forma.'], ['Una sede precisa su un getto: come la ottieni?', 'Si lascia sovrametallo e si lavora dopo la colata.']]]
] },

'd9-3': { domanda: 'Dove va il metallo quando lo schiacci?', pezzi: [
 ['p', 'Premi una pallina di pongo: si abbassa e si <b>allarga</b>. Non è sparito niente. È la regola che tiene insieme tutta la pagina: nella deformazione il <b>volume resta lo stesso</b>. Se una misura cala, un’altra cresce.'],
 ['tab', ['Lavorazione', 'Gesto', 'Che cosa esce'], [['stampaggio', 'schiacciare fra due stampi', 'bielle, leve, ingranaggi'], ['estrusione', 'spingere in un foro', 'profilati'], ['trafilatura', 'tirare in un foro', 'fili, barre precise'], ['laminazione', 'passare fra due rulli', 'lamiere, travi, rotaie'], ['imbutitura', 'affondare una lamiera', 'pentole, lattine, lavelli']]],
 ['h', 'Stampaggio'],
 ['p', 'Un pezzo di barra, spesso <b>caldo</b> perché così è più tenero, è schiacciato fra due stampi. La biella delle slide nasce in più colpi: cilindro, forma allungata, forma finita.'],
 ['p', 'Si mette sempre un po’ di materiale in <b>più</b>, per essere sicuri di riempire tutto. L’eccesso esce fra i due stampi e forma la <b>bava</b>, un bordo sottile che poi si taglia via, di solito per tranciatura a freddo.'],
 ['h', 'Spingere o tirare'],
 ['fig', figTiro(), 'Il foro restringe il metallo in entrambi i casi. Cambia da che parte sta la forza.'],
 ['p', 'Sembra un dettaglio e invece decide tutto. Se <b>tiri</b>, la forza passa per la parte già sottile: se stringi troppo, quella si spezza. Per questo la trafilatura riduce poco alla volta. Se <b>spingi</b>, il materiale è chiuso nel contenitore e puoi stringere molto di più, con sezioni complicate.'],
 ['es', 'quanto si allunga (costruito)', 'Il volume è area per lunghezza, e l’area va con il quadrato del diametro.', [
  ['(90/30)² = 9', 'billetta da ⌀90 estrusa a ⌀30: l’area cala di 9 volte'],
  ['200 · 9 = 1800', 'una billetta lunga 200 mm diventa lunga 1800'],
  ['(6/5)² = 1,44', 'filo trafilato da ⌀6 a ⌀5'],
  ['10 · 1,44 = 14,4', '10 m di filo diventano 14,4 m']],
  'Il diametro è diviso per 3, la lunghezza è moltiplicata per 9. Il quadrato è la parte che si dimentica sempre.'],
 ['h', 'Rulli e lamiere'],
 ['fig', figPiatti(), 'I due cilindri girano in versi opposti e trascinano il pezzo. Nell’imbutitura la lamiera scorre dentro la matrice.'],
 ['p', 'I cilindri <b>lisci</b> danno lamiere. Se sono <b>sagomati</b>, il pezzo esce già con il profilo: travi a doppio T, rotaie, profili a L. Per arrivare alla forma servono più passaggi, uno dopo l’altro.'],
 ['p', 'Nell’<b>imbutitura</b> una lamiera piana è spinta da un <b>punzone</b> dentro una <b>matrice</b>. Ne esce un recipiente senza saldature. Se è profondo si fa in più colpi, come nella striscia delle slide a p. 35.'],
 ['es', 'da che disco parte una tazza (costruito)', 'Recipiente cilindrico senza coperchio, diametro 80 e altezza 50. Se lo spessore non cambia, l’area della lamiera resta la stessa.', [
  ['80² = 6400', 'dal fondo'],
  ['4 · 80 · 50 = 16000', 'dalla parete'],
  ['√(6400 + 16000) = 149,7', 'diametro del disco di partenza']],
  'Serve un disco di circa 150 mm. Viene da π · D²/4 = π · d²/4 + π · d · h. È un approfondimento: le slide mostrano solo le figure.'],
 ['h', 'Perché scegliere la deformazione'],
 ['p', 'Si spreca poco, e il pezzo è <b>robusto</b>. Il metallo ha una specie di fibratura, come il legno: deformandolo, le fibre seguono la forma. Ricavando lo stesso pezzo dal pieno le tagli. Una biella si stampa anche per questo.'],
 ['p', 'Nelle slide un pezzo ottenuto così si segna con la <b>P</b>, come in P C40.'],
 ['idea', 'Per ogni oggetto metallico di casa chiediti che sezione ha. Sempre uguale per tutta la lunghezza: estruso, trafilato o laminato. Una scodella: imbutito.'],
 ['err', 'Dire che dimezzando il diametro il filo raddoppia. L’area diventa un quarto, quindi la lunghezza quadruplica.'],
 ['ricorda', ['Volume costante.', 'Estrusione: spinge. Trafilatura: tira.', 'Lunghezza per il quadrato del rapporto dei diametri.', 'Bava: eccesso fra i due stampi, si trancia.', 'Imbutitura: da lamiera a recipiente.']],
 ['prova', [['Una lamiera spessa 6 esce spessa 4, con la larghezza invariata. Di quanto si allunga?', 'Di 6/4 = 1,5 volte.'], ['Il profilo di una finestra in alluminio ha camere interne. Come si fa?', 'Per estrusione: sezione costante e complicata.'], ['Perché si stampa a caldo?', 'Il metallo caldo si deforma con forze più basse e riempie meglio lo stampo.']]]
] },

'd9-4': { domanda: 'Chi si muove al tornio, il pezzo o l’utensile?', pezzi: [
 ['p', 'Quando fai la punta a una matita con il temperino, giri la matita e la spingi piano. Due movimenti: uno <b>taglia</b>, l’altro porta <b>materiale nuovo</b> sotto la lama. In tutte le macchine utensili è così. Cambia chi li fa.'],
 ['h', 'I due moti'],
 ['tab', ['Macchina', 'Moto di lavoro', 'Moto di avanzamento'], [['tornio', 'ruota il pezzo', 'trasla l’utensile'], ['trapano', 'ruota la punta', 'scende la punta'], ['fresatrice', 'ruota la fresa', 'di solito trasla il pezzo']]],
 ['p', 'La conseguenza è la <b>forma</b>. Se a girare è il pezzo, ogni punto tagliato descrive un cerchio: escono solo superfici di <b>rotazione</b>. Cilindri, coni, gole, facce piane perpendicolari all’asse. Un prisma al tornio normale non si fa.'],
 ['fig', figTornio(), 'Il mandrino stringe e fa girare. La contropunta sostiene l’altra estremità. L’utensile avanza.'],
 ['h', 'Tenere il pezzo'],
 ['p', 'Il <b>mandrino</b> stringe un’estremità. Se il pezzo è lungo, l’altra è libera e l’utensile la spinge via: il pezzo si flette e viene fuori leggermente conico o a botte. Allora la si appoggia alla <b>contropunta</b>.'],
 ['p', 'La contropunta ha bisogno di una sede. La fa la <b>punta a centrare</b>: un piccolo foro conico sull’asse. Lo stesso foro serve anche da invito per la punta a elica, che altrimenti scivolerebbe.'],
 ['h', 'Dove va l’utensile'],
 ['ul', ['<b>Parallelo</b> all’asse: cilindri.', '<b>Perpendicolare</b>: facce piane e gole.', '<b>Inclinato</b>: coni e smussi.', '<b>Parallelo e sincronizzato</b> con la rotazione: filetto. A ogni giro avanza di un passo.']],
 ['h', 'Quanto togliere'],
 ['p', 'La <b>profondità di passata</b> si misura sul <b>raggio</b>. Il pezzo gira, quindi togli lo stesso strato da tutti e due i lati, e il diametro cala del doppio.'],
 ['p', 'Prima si <b>sgrossa</b>, con passate profonde: veloce e ruvido. Poi si <b>finisce</b>, con una passata sottile: lenta, precisa e liscia.'],
 ['fig', figPassate(), 'Ingrandimento del bordo, sopra l’asse. Ogni striscia tolta sul raggio vale doppio sul diametro.'],
 ['es', 'da ⌀52 a ⌀43 (costruito)', 'Due passate di sgrossatura da 2 mm, poi una di finitura.', [
  ['(52 − 43)/2 = 4,5', 'da togliere sul raggio'],
  ['52 − 2 · 2 = 48', 'diametro dopo la prima passata'],
  ['48 − 2 · 2 = 44', 'dopo la seconda'],
  ['(44 − 43)/2 = 0,5', 'profondità che resta per la finitura'],
  ['2 + 2 + 0,5 = 4,5', 'controllo']],
  'Tre passate. Se impostassi 4,5 come riduzione del diametro, ti fermeresti a ⌀47,5.'],
 ['h', 'Smusso, gola, filetto'],
 ['p', 'Sono le tre lavorazioni che chiudono un tratto filettato, e l’ordine conta. Lo <b>smusso</b> serve da invito per la vite. La <b>gola</b>, in fondo, serve a far <b>uscire</b> l’utensile: mentre filetta avanza insieme alla rotazione, e contro uno spallamento non potrebbe fermarsi di colpo. Il <b>filetto</b> viene per ultimo.'],
 ['p', 'La gola è <b>unificata</b>: larghezza e diametro si prendono da una tabella UNI in base al filetto, non si inventano. Per questo nelle slide accanto alla gola compare il richiamo alla norma.'],
 ['h', 'L’utensile'],
 ['p', 'Deve essere più duro del pezzo. L’angolo del tagliente dipende dal materiale: è il ragionamento dello scalpello a p. 38. Oggi si usano quasi sempre <b>placchette</b> sinterizzate da cambiare. Nel tornio a <b>controllo numerico</b> i movimenti li comanda un programma, ma pezzo e utensile fanno le stesse cose.'],
 ['idea', 'Prendi un disegno e copri la vista con la mano lasciando solo metà sopra l’asse. Quello che vedi è il percorso dell’utensile.'],
 ['err', 'Contare le passate dividendo la differenza dei diametri per la profondità. Verrebbero il doppio: la profondità è sul raggio.'],
 ['ricorda', ['Tornio: gira il pezzo, avanza l’utensile.', 'Escono superfici di rotazione.', 'Profondità di passata: sul raggio.', 'Prima sgrossatura, poi finitura.', 'Cilindro, gola e smusso, filetto.']],
 ['prova', [['Una passata profonda 1,5 mm su ⌀70: quanto diventa?', '70 − 3 = 67 mm.'], ['L’utensile avanza verso l’asse sulla faccia libera. Che lavorazione è?', 'Spianatura: si ottiene una faccia piana.'], ['Sulla faccia di un albero vedi un piccolo foro conico. Che cos’è?', 'Il centro: la sede della contropunta.']]]
] },

'd9-5': { domanda: 'Che impronta lascia l’utensile?', pezzi: [
 ['p', 'Premi un biscottino tondo nella pasta e fai un cerchio. Trascinalo, e ottieni una striscia con le estremità <b>tonde</b>. Fai rotolare una rotella tagliapasta, abbassala e alzala: il taglio finisce sfumando. La forma dello scavo la decide l’utensile, e il disegno deve essere <b>possibile</b> per lui.'],
 ['h', 'Forare'],
 ['p', 'Al trapano la <b>punta a elica</b> fa tutti e due i moti: gira e scende. Le scanalature a elica servono a far salire il truciolo.'],
 ['fig', figFori(), 'Tre fori in sezione. Nel cieco il cono è fuori dalla quota.'],
 ['ul', ['<b>Passante</b>: la punta esce. Basta il diametro.', '<b>Cieco</b>: diametro e profondità del cilindro. Il fondo è un cono, disegnato a 120°.', '<b>Lamato</b>: un secondo utensile allarga l’imbocco con il fondo <b>piano</b>, per la testa di una vite.']],
 ['p', 'Un foro cieco con il fondo piano, fatto con una punta, non esiste. Se lo disegni così stai chiedendo una lavorazione in più.'],
 ['h', 'Fresare'],
 ['p', 'La <b>fresa</b> ruota e ha più taglienti. Il pezzo di solito trasla. Le forme ottenibili sono molte di più che al tornio: piani, cave, contorni. Il numero di <b>assi</b> dice in quante direzioni ci si può muovere.'],
 ['p', 'Per una cava su un albero ci sono due strade, e il disegno cambia.'],
 ['fig', figCave(), 'Sezione lungo l’asse dell’albero. A candela la cava finisce con una parete dritta; a disco risale con un arco.'],
 ['tab', ['', 'A candela', 'A disco'], [['asse della fresa', 'perpendicolare alla superficie', 'parallelo alla superficie'], ['estremità dall’alto', 'tonde', 'dritte'], ['estremità in sezione', 'dritte', 'ad arco'], ['quote', 'centri o lunghezza, larghezza, profondità', 'centro, ⌀ fresa, larghezza, profondità']]],
 ['p', 'Ti accorgi dello scambio? Tonda dall’alto e dritta in sezione, oppure il contrario. Se nel disegno sono tonde <b>tutte e due</b> le viste, hai mescolato due lavorazioni.'],
 ['es', 'la cava a disco: dove finisce (costruito)', 'Fresa ⌀80, profondità 8, centro a 35 mm dalla faccia da cui la cava è aperta.', [
  ['40 − 8 = 32', 'distanza del centro della fresa dalla superficie dell’albero'],
  ['√(40² − 32²) = 24', 'Pitagora: quanto la curva prosegue oltre il centro'],
  ['35 + 24 = 59', 'lunghezza totale in superficie']],
  'Il 59 si calcola per disegnare bene, ma <b>non si quota</b>: chi fresa imposta 35, ⌀80 e 8.'],
 ['p', 'Guarda che cosa succede se la profondità sbaglia di poco. Con 8,2 invece di 8 la fine passa da 24 a 24,3 mm oltre il centro. È una quota che si muove da sola: scriverla vorrebbe dire litigare con le altre.'],
 ['es', 'la cava a candela (costruito)', 'Fresa ⌀10, corsa 31 mm, primo centro a 17 mm dalla faccia.', [
  ['31 + 10 = 41', 'lunghezza totale: mezzo diametro per parte'],
  ['17 − 5 = 12', 'inizio della cava'],
  ['12 + 41 = 53', 'fine della cava']],
  'Per chi fresa: 17 e 31. Per chi monta la linguetta: 12 e 41. Un gruppo solo.'],
 ['h', 'Scanalature aperte'],
 ['p', 'In una traversa le scanalature passano da parte a parte. La fresa a disco le attraversa in un colpo e le estremità non ci sono. Bastano la posizione di un <b>fianco</b>, la <b>larghezza</b> e la <b>profondità</b>. Se la fresa è larga come la cava, basta una passata: nelle slide a p. 77 è larga 18, come le scanalature.'],
 ['p', 'La profondità conviene misurarla dove si arriva con uno strumento. Su un albero spesso si dà dal lato <b>opposto</b>: la superficie di partenza è stata tolta, quella dietro c’è ancora.'],
 ['idea', 'Prima di disegnare una cava, muovi una moneta su un foglio. Di piatto è una candela, di taglio è un disco. Vedi subito le due estremità.'],
 ['err', 'Disegnare una cava chiusa con quattro spigoli vivi visti dall’alto. Una fresa è rotonda: negli angoli interni resta sempre il suo raggio.'],
 ['ricorda', ['Fondo del foro cieco: cono a 120°, non quotato.', 'Lamatura: fondo piano per la testa della vite.', 'Candela: tonda dall’alto.', 'Disco: ad arco in sezione.', 'Lunghezza a candela: corsa più diametro.']],
 ['prova', [['Una cava chiusa è lunga 50 e larga 12. Quanto vale la corsa fra i centri?', '50 − 12 = 38 mm.'], ['Con la stessa profondità, una fresa a disco più grande fa una curva finale più lunga o più corta?', 'Più lunga: l’arco è più disteso.'], ['Perché per una linguetta con estremità tonde si usa la candela?', 'Lascia una cava chiusa con le stesse estremità tonde, e la linguetta ci resta bloccata lungo l’asse.']]]
] },

'd9-6': { domanda: 'Quanto liscio è abbastanza liscio?', pezzi: [
 ['p', 'Passi la carta vetrata su un tavolo: prima la grossa, poi la fine, poi la finissima. A ogni passaggio togli meno e lisci di più. Quando ti fermi? Dipende: il piano sì, il <b>sotto</b> non lo tocca nessuno. Con i pezzi meccanici è uguale.'],
 ['h', 'La rettifica'],
 ['p', 'È una lavorazione per separazione, ma al posto del tagliente c’è una <b>mola</b>: un disco abrasivo che gira veloce e toglie pochissimo. Ogni granello è un tagliente minuscolo. Serve a due cose:'],
 ['ul', ['misure <b>precise</b> e superfici lisce;', 'lavorare pezzi già <b>temprati</b>, troppo duri per un utensile normale.']],
 ['p', 'C’è per esterni, per interni e per piani. Viene quasi sempre <b>per ultima</b>. La sequenza classica è tornire, temprare, rettificare: il calore della tempra deforma un poco il pezzo, e la mola corregge.'],
 ['es', 'quanto lasciare alla mola (costruito)', 'Sede finita ⌀30. Al tornio la lasci a ⌀30,3. La mola toglie 0,01 mm per passata, sul raggio.', [
  ['(30,3 − 30)/2 = 0,15', 'sovrametallo sul raggio'],
  ['0,15/0,01 = 15', 'passate']],
  'Quindici passate per meno di due decimi. Ecco perché il grosso si toglie prima, al tornio.'],
 ['p', 'Vicino a uno <b>spallamento</b> la mola non arriva: il suo spigolo è un po’ tondo e lascerebbe un raccordo. Si fa prima una piccola <b>gola di scarico</b>, unificata, come per il filetto. La vedi nelle slide a p. 85.'],
 ['h', 'Misurare quanto è ruvido'],
 ['p', 'Ingrandita, ogni superficie è una catena di montagne. La <b>rugosità Ra</b> è la distanza <b>media</b> del profilo dalla sua linea media, senza guardare se è sopra o sotto. Si misura in <b>micrometri</b>, millesimi di millimetro.'],
 ['fig', figProf(), 'Le altezze sono molto ingrandite. Ra è la media delle lunghezze dei segmenti, tutte prese positive.'],
 ['es', 'Ra da otto punti (costruito)', 'Scostamenti in µm: 1,2; −0,8; 1,5; −0,9; 1,1; −1,4; 0,9; −1,6.', [
  ['1,2 + 0,8 + 1,5 + 0,9 = 4,4', 'i primi quattro, senza segno'],
  ['1,1 + 1,4 + 0,9 + 1,6 = 5', 'gli altri quattro'],
  ['(4,4 + 5)/8 = 1,175', 'media']],
  'Ra vale circa 1,2 µm. Con i segni la somma farebbe 0: per questo si usano i valori assoluti. Uno strumento vero prende migliaia di punti.'],
 ['h', 'Quale lavorazione dà quale rugosità'],
 ['fig', figRa(), 'Campi abituali, dalla tabella di p. 90. Ogni lavorazione può uscire un po’ dal suo campo.'],
 ['p', 'Due cose da portare a casa. La prima è l’ordine: tornio, alesatura, rettifica, levigatura, lucidatura. La seconda è che la scala va per <b>raddoppi</b>: fra tornitura e lucidatura c’è un fattore 64.'],
 ['p', 'Non chiedere mai più del necessario. Ogni gradino in basso è una macchina in più, tempo in più, soldi in più. La rettifica ha senso dove gira un cuscinetto o striscia una guarnizione, non su una superficie libera.'],
 ['h', 'Gli strumenti'],
 ['tab', ['Strumento', 'Legge', 'Per che cosa'], [['calibro a corsoio', 'decimi o ventesimi', 'misure comuni'], ['micrometro Palmer', 'centesimi', 'diametri precisi'], ['comparatore', 'millesimi', 'differenze da un riferimento'], ['rugosimetro', 'Ra in µm', 'finitura, non lunghezze']]],
 ['p', 'Il <b>comparatore</b> è diverso dagli altri. Non ti dice quanto è grande un pezzo, ti dice di quanto <b>cambia</b>. Lo azzeri su un campione e leggi lo scostamento. Appoggiato a un albero che gira, fa vedere se gira storto.'],
 ['idea', 'Per scegliere lo strumento guarda la tolleranza: deve leggere bene una parte dello scarto ammesso. Con ±0,02 mm un calibro da un ventesimo non vede niente.'],
 ['err', 'Confondere rugosità e precisione. Un albero può essere lucido come uno specchio e avere il diametro sbagliato di mezzo millimetro.'],
 ['ricorda', ['Rettifica: mola, poco materiale, anche sul temprato.', 'Tornire, temprare, rettificare.', 'Ra: scostamento medio, in µm.', 'Tornio 1,6–3,2; rettifica 0,4–0,8.', 'Corsoio, Palmer, comparatore: sempre più fini.']],
 ['prova', [['Ra 1,6 µm quanti millimetri sono?', '0,0016 mm.'], ['Una superficie libera ha scritto Ra 0,4. Che cosa obietti?', 'Obbliga a una rettifica inutile: basta la finitura del tornio.'], ['Due superfici hanno lo stesso Ra. Sono uguali?', 'Non per forza: è una media, e profili diversi possono dare lo stesso valore.']]]
] },

'd9-7': { domanda: 'E quando la forma non basta più?', pezzi: [
 ['p', 'Una torta è stata infornata, tagliata, sistemata. Ora puoi attaccarci un altro piano, coprirla di glassa, o passarla sotto il grill perché resti morbida dentro e croccante fuori. Sono le lavorazioni di questa pagina: <b>unire</b>, <b>rivestire</b>, <b>indurire</b>. Più due modi moderni di tagliare.'],
 ['h', 'Saldare'],
 ['p', 'Si fonde il metallo nel punto di contatto. Raffreddandosi, i due pezzi diventano <b>uno solo</b>. È una giunzione che non si smonta: per separarli devi tagliare.'],
 ['fig', figCordone(), 'Sezione di una saldatura di testa. Gli smussi a V fanno arrivare il calore fino in fondo.'],
 ['tab', ['Tipo', 'Da dove viene il calore', 'Particolarità'], [['ossiacetilenica', 'fiamma di ossigeno e acetilene', 'niente corrente; lenta, scalda molto'], ['ad arco', 'arco elettrico', 'rapida, molto usata'], ['TIG', 'arco elettrico', 'elettrodo di tungsteno, gas inerte']]],
 ['p', '<b>TIG</b> vuol dire Tungsten Inert Gas. Nell’arco comune l’elettrodo spesso <b>fonde</b> e diventa parte del cordone. Nel TIG no: il tungsteno resiste, fa solo partire l’arco, e se serve metallo lo si aggiunge con una bacchetta. Il <b>gas inerte</b> tiene lontano l’ossigeno, che rovinerebbe il metallo fuso. Per questo i cordoni sono puliti.'],
 ['p', 'La saldatura ha un prezzo: scalda in un punto solo, e il pezzo può <b>deformarsi</b>. Le superfici precise si lavorano dopo. È un’osservazione generale, non è scritta nelle slide.'],
 ['h', 'Tagliare senza utensile'],
 ['tab', ['', 'Laser', 'Acqua'], [['come toglie', 'fonde lungo una linea', 'asporta con un getto'], ['calore', 'sì, lungo il bordo', 'praticamente no'], ['adatto a', 'lamiere e tubi', 'anche materiali che il calore rovina']]],
 ['p', 'In entrambi i casi non c’è una lama che si consuma, e il contorno si cambia cambiando programma. Restano lavorazioni per <b>separazione</b>, come il tornio.'],
 ['es', 'il taglio ha uno spessore (costruito)', 'Un laser lascia un solco largo 0,3 mm. Devi ritagliare un quadrato di lato 100 mm.', [
  ['0,3/2 = 0,15', 'metà del solco'],
  ['100 − 2 · 0,15 = 99,7', 'lato che ottieni se il centro del raggio segue il contorno'],
  ['100 + 2 · 0,15 = 100,3', 'lato del percorso corretto, spostato verso l’esterno']],
  'Lo spostamento lo calcola la macchina. Sul disegno scrivi 100, come sempre: la misura del <b>pezzo</b>.'],
 ['h', 'Rivestire'],
 ['p', '<b>Cromatura</b> e <b>nichelatura</b> aggiungono uno strato sottile di un altro metallo, per proteggere dalla corrosione, per l’aspetto o contro l’usura. La forma non cambia, ma le misure sì, anche se di poco: su un diametro lo strato conta <b>due volte</b>.'],
 ['h', 'Indurire solo fuori'],
 ['p', 'Un dente di ingranaggio ha due esigenze opposte. La superficie striscia e deve essere <b>dura</b>, per non consumarsi. Il cuore prende colpi e deve essere <b>tenace</b>, per non spezzarsi. Ma un acciaio molto duro è anche fragile. La soluzione è non scegliere: duro fuori, tenace dentro.'],
 ['fig', figDente(), 'Lo strato indurito segue il contorno del dente.'],
 ['tab', ['', 'Cementazione', 'Tempra a induzione'], [['che cosa fa', 'il carbonio entra in superficie', 'scalda e tempra solo la superficie'], ['tempi', 'molte ore, a 800–900 °C', 'pochi istanti'], ['materiale', 'povero di carbonio', 'già con carbonio a sufficienza']]],
 ['p', 'Ci si arriva per due vie. Nella <b>cementazione</b> cambi la <b>composizione</b> dello strato esterno: il carbonio entra piano, e poi una tempra indurisce dove ce n’è di più. Nell’<b>induzione</b> la composizione è la stessa ovunque: una corrente indotta scalda solo la pelle, e solo quella si tempra.'],
 ['slide', 'Le slide danno i tempi e la temperatura (p. 104). L’ultima riga della tabella e il passaggio di tempra dopo la cementazione sono aggiunte mie, conoscenze comuni di metallurgia.'],
 ['idea', 'Chiedi a ogni lavorazione: aggiunge, toglie o trasforma? Saldatura e cromo aggiungono, laser e acqua tolgono, tempra e cementazione trasformano.'],
 ['err', 'Dire che la cementazione «mette uno strato» come il cromo. Il carbonio entra <b>dentro</b> l’acciaio: non c’è un confine che possa staccarsi.'],
 ['ricorda', ['Saldatura: giunzione che non si smonta.', 'TIG: tungsteno che non fonde, gas inerte.', 'Laser scalda, acqua no.', 'Cromo e nichel: strato aggiunto.', 'Cementazione e induzione: duro fuori, tenace dentro.']],
 ['prova', [['Un albero ⌀20 riceve 0,02 mm di cromo. Quanto diventa?', '20 + 2 · 0,02 = 20,04 mm.'], ['Perché non temprare tutto il dente?', 'Diventerebbe duro anche il cuore, quindi fragile agli urti.'], ['Devi poter sostituire una flangia. La saldi?', 'No: serve una giunzione smontabile, come le viti.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
