/* Teoria del Blocco 14 di Disegno · linguette, chiavette, scanalati (fuori dal parziale). Fonte: capitolo 10 del libro, con le tabelle di caletta.js.
   Gli esempi sono costruiti. Da caricare dopo caletta.js. */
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
function pp(d, c, w, f) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (c || K[2]) + '" stroke-width="' + (w || 2.6) + '"/>'; }
function lin(P, k, c) { return P.map(function (p, i) { return i ? ln(P[i - 1][0], P[i - 1][1], p[0], p[1], k, c) : ''; }).join(''); }

var Z = g.DisCaletta; if (!Z) return;
function cop(x, y, w, h) { return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" fill="var(--bg)" stroke="none"/>'; }
function et(tx, ty, t, x, y, c) { return ln(tx - 4, ty - 4, x, y, 'f', c) + s(tx, ty, t, { c: c || C.tx }); }
/* sezione trasversale centrata in x, y: raggio r, mezza larghezza w della cava, profondità p1 nell'albero e p2 nel mozzo, mezza larghezza v del pezzo, da sotto z1 a sopra z2 */
function trav(x, y, r, w, p1, p2, v, z1, z2, o) {
 var yr = y - Math.sqrt(r * r - w * w), b = y - r + p1, c = y - r - p2, m = (o && o.m) || r + 34, Q = [], i, a; o = o || {};
 for (i = 0; i <= 48; i++) { a = Math.asin(w / r) + i / 48 * (2 * Math.PI - 2 * Math.asin(w / r)); Q.push([x + r * Math.sin(a), y - r * Math.cos(a)]); }
 var alb = Q.concat([[x - w, b], [x + w, b]]), A = Q.filter(function (p) { return p[1] <= y && p[0] > x; }).reverse(), B = Q.filter(function (p) { return p[1] <= y && p[0] < x; }).reverse();
 var M = [[x - m, y - m], [x + m, y - m], [x + m, y]].concat(A, [[x + w, c], [x - w, c]], B, [[x - m, y]]), u = '';
 if (!o.soloAlbero) u += hat(M, 8) + lin([[x - m, y], [x - m, y - m], [x + m, y - m], [x + m, y]], 'g') + lin([[x - w, yr], [x - w, c], [x + w, c], [x + w, yr]], 'g');
 if (!o.soloMozzo) u += hat(alb, 8, -1) + lin([[x - w, yr], [x - w, b], [x + w, b], [x + w, yr]], 'g');
 u += o.soloMozzo ? lin(Q, 'g') : lin(Q, 'g');
 if (v) u += cop(x - v, z2, 2 * v, z1 - z2) + hat(rr(x - v, z2, 2 * v, z1 - z2), 3.4) + ret(x - v, z2, 2 * v, z1 - z2, 'g', C.p);
 return u + ln(x, y - m - 6, x, y + r + 8, 'a') + ln(x - m - 6, y, x + m + 6, y, 'a');
}
function figContatti() {
 var a = 92, y = 118, r = 46;
 return [T.svg(190, 214, 'Linguetta: contatto sui fianchi, gioco sopra.', trav(a, y, r, 14, 14, 16, 14, y - r + 14, y - r - 10) + T.freccia(a - 46, y - r - 4, a - 15, y - r - 4, C.ok) + T.freccia(a + 46, y - r + 6, a + 15, y - r + 6, C.ok) + s(a, 188, 'linguetta', { a: 'middle', b: 1 }) + s(a, 208, 'preme sui fianchi', { a: 'middle', c: C.ok })),
  T.svg(190, 214, 'Chiavetta: contatto sopra e sotto, gioco ai fianchi.', trav(a, y, r, 17, 14, 14, 12, y - r + 14, y - r - 14) + T.freccia(a, y - r - 42, a, y - r - 15, C.rv) + T.freccia(a, y - r + 42, a, y - r + 15, C.rv) + s(a, 188, 'chiavetta', { a: 'middle', b: 1 }) + s(a, 208, 'preme sopra e sotto', { a: 'middle', c: C.rv }))];
}
function figForme() {
 function asola(x, y, L, h, sx, dx) { var r = h / 2; return pp('M' + (x + (sx ? r : 0)) + ' ' + y + ' H' + (x + L - (dx ? r : 0)) + (dx ? ' A' + r + ' ' + r + ' 0 0 1 ' + (x + L - r) + ' ' + (y + h) : ' V' + (y + h)) + ' H' + (x + (sx ? r : 0)) + (sx ? ' A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y : ' Z'), C.p) + ln(x - 8, y + r, x + L + 8, y + r, 'a'); }
 function r1(y, n, sx, dx, t) { return s(14, y + 17, n, { b: 1 }) + asola(44, y, 104, 24, sx, dx) + ret(178, y + 2, 104, 18, 'g', C.p); }
 return T.svg(330, 206, 'Forme A, B, C e a disco, viste dall’alto e di fianco.', s(96, 18, 'dall’alto', { a: 'middle', g: 13 }) + s(230, 18, 'di fianco', { a: 'middle', g: 13 }) + r1(28, 'A', 1, 1) + r1(68, 'B', 0, 0) + r1(108, 'C', 1, 0) + s(14, 172, 'disco', { b: 1 }) + ret(72, 156, 76, 20, 'g', C.p) + ln(64, 166, 156, 166, 'a') + pp('M192 154 H268 A40.6 40.6 0 0 1 192 154', C.p));
}
function figUtensili() {
 return [T.svg(190, 190, 'Fresa a bottone: asse perpendicolare all’albero, la cava finisce tonda.', zona([[10, 130], [10, 80], [40, 80], [40, 104], [130, 104], [130, 80], [180, 80], [180, 130]], 9) + ret(100, 40, 30, 64, 'g', C.p) + ln(115, 24, 115, 112, 'a') + T.freccia(96, 58, 60, 58, C.rv) + s(95, 156, 'fresa a bottone', { a: 'middle', b: 1 }) + s(95, 176, 'fianchi a piombo', { a: 'middle' })),
  T.svg(190, 190, 'Fresa a disco: asse parallelo al fondo, la cava finisce ad arco.', hat([[10, 80], [30.5, 80], [36, 90], [46, 99], [60, 104], [118, 104], [132, 99], [142, 90], [147.5, 80], [180, 80], [180, 130], [10, 130]], 9) + lin([[10, 80], [30.5, 80]], 'g') + pp('M30.5 80 A32 32 0 0 0 60 104 H118 A32 32 0 0 0 147.5 80', K[2]) + lin([[147.5, 80], [180, 80], [180, 130], [10, 130], [10, 80]], 'g') + ce(118, 72, 32, 'g', C.p) + ln(110, 72, 126, 72, 'a') + ln(118, 64, 118, 80, 'a') + T.freccia(80, 58, 48, 58, C.rv) + s(95, 156, 'fresa a disco', { a: 'middle', b: 1 }) + s(95, 176, 'uscita ad arco', { a: 'middle' }))];
}
function figLung() {
 return T.svg(340, 214, 'Mozzo lungo 60 e linguetta lunga 56, con 2 mm di margine per parte.', hat([[50, 50], [290, 50], [290, 82], [50, 82]], 8) + lin([[50, 100], [50, 50], [290, 50], [290, 100]], 'g') + ln(50, 82, 290, 82, 'g') + lin([[16, 100], [58, 100], [58, 125], [282, 125], [282, 100], [324, 100]], 'g') + ret(58, 85, 224, 40, 'g', C.p) + ln(50, 100, 58, 100, 'g') + ln(282, 100, 290, 100, 'g') + s(170, 110, 'linguetta', { a: 'middle', b: 1, c: C.p }) + qo(50, 290, 30, 50, 'mozzo 60') + qo(58, 282, 158, 125, 'linguetta 56') + s(170, 182, 'margine: 2 mm per parte', { a: 'middle', c: C.ok }) + s(170, 204, 'taglio lungo l’asse, metà sopra', { a: 'middle', g: 13 }));
}
function figQuoteCave() {
 var k = 2.3, r = 20 * k, w = 6 * k, x1 = 78, x2 = 222, y = 112;
 return T.svg(340, 206, 'Cava dell’albero e cava del mozzo per diametro 40, con larghezza 12, profondità 5 e quota 43,3.', trav(x1, y, r, w, 5 * k, 0, 0, 0, 0, { soloAlbero: 1, m: 54 }) + qo(x1 - w, x1 + w, 44, y - r + 4, '12', C.p) + qv(y - r, y - r + 5 * k, x1 + 58, x1 + w, '5', C.rv) + trav(x2, y, r, w, 0, 3.3 * k, 0, 0, 0, { soloMozzo: 1, m: 66 }) + qv(y - r - 3.3 * k, y + r, x2 + 90, x2 + w, '43,3', C.rv) + qo(x2 - w, x2 + w, 22, y - r - 3.3 * k, '12', C.p) + s(x1, 194, 'albero', { a: 'middle', b: 1 }) + s(x2, 194, 'mozzo', { a: 'middle', b: 1 }));
}
function figViste() {
 return T.svg(340, 196, 'Albero con la cava: vista di fronte con sezione parziale e, sotto, vista dall’alto con l’asola.', hat([[92, 30], [104, 30], [104, 44], [216, 44], [216, 30], [228, 30], [222, 52], [160, 56], [98, 52]], 6) + lin([[20, 30], [104, 30], [104, 44], [216, 44], [216, 30], [320, 30], [320, 90], [20, 90], [20, 30]], 'g') + pp('M92 30 Q94 52 120 53 T170 56 T216 52 Q226 48 228 30', C.tx, 1.2) + ln(10, 60, 330, 60, 'a') + lin([[20, 116], [320, 116], [320, 176], [20, 176], [20, 116]], 'g') + pp('M118 132 H202 A14 14 0 0 1 202 160 H118 A14 14 0 0 1 118 132', K[2]) + ln(10, 146, 330, 146, 'a') + s(270, 22, 'di fronte', { g: 13 }) + s(270, 108, 'dall’alto', { g: 13 }));
}
function figScan() {
 var x = 96, y = 98, r = 48, R1 = 66, n = 6, o = [], i, h = 11;
 for (i = 0; i < n; i++) { var a = i * 60 * R, ax = [Math.cos(a), Math.sin(a)], p = [-ax[1], ax[0]], q = function (d, e) { return [x + ax[0] * d + p[0] * e, y + ax[1] * d + p[1] * e]; }; var l1 = Math.sqrt(r * r - h * h), l2 = Math.sqrt(R1 * R1 - h * h); o.push(q(l1, -h), q(l2, -h), q(R1, 0), q(l2, h), q(l1, h)); var b0 = a + Math.asin(h / r), b1 = a + 60 * R - Math.asin(h / r); for (var j = 1; j < 5; j++) o.push([x + r * Math.cos(b0 + (b1 - b0) * j / 5), y + r * Math.sin(b0 + (b1 - b0) * j / 5)]); }
 return T.svg(330, 206, 'Albero scanalato con sei denti in sezione, accanto a un cuneo inclinato dell’uno per cento.', hat(o, 8, -1) + pol(o) + ln(x - 78, y, x + 78, y, 'a') + ln(x, y - 78, x, y + 78, 'a') + s(x, 196, 'albero scanalato', { a: 'middle', b: 1 }) + lin([[200, 84], [310, 70], [310, 112], [200, 112], [200, 84]], 'g', C.p) + ln(200, 84, 310, 84, 't') + s(255, 58, '1 su 100', { a: 'middle', g: 13 }) + s(255, 134, '(esagerata)', { a: 'middle', g: 13 }) + s(255, 196, 'chiavetta', { a: 'middle', b: 1 }));
}

SITO.teoria('disegno', 'b14', D.V({
'd14': { filo: 'Questo blocco è <b>fuori dal parziale</b> del 25 febbraio: se sei stretto con i tempi, saltalo. Vale la pena leggerlo quando un esploso ti mette davanti una linguetta e vuoi sapere che cosa stai disegnando. L’idea è una sola: far girare insieme un albero e un mozzo. Ci sono due modi, spingere sui <b>fianchi</b> o stringere come un <b>cuneo</b>, e tutto il resto ne discende.' },
'd14-1': { domanda: 'Come può un tassello grande come un dito trascinare una puleggia?', pezzi: [
 ['p', 'Metti una matita tra le dita di due mani unite, metà in una e metà nell’altra. Se provi a far scivolare una mano sull’altra, la matita si oppone: per passare dovresti <b>tranciarla</b>. La linguetta fa questo. Metà sta in una cava dell’albero, metà in una cava del mozzo, e finché non si trancia i due girano insieme.'],
 ['h', 'Chi tocca e chi no'],
 ['fig', figContatti(), 'Due tasselli quasi uguali che lavorano al contrario.'],
 ['ul', ['<b>Fianchi</b>: a contatto. Da qui passa tutta la forza.', '<b>Sotto</b>: appoggia sul fondo della cava dell’albero.', '<b>Sopra</b>: un piccolo <b>gioco</b>, qualche decimo.']],
 ['p', 'Il gioco sopra non è una distrazione. Se la linguetta toccasse anche il mozzo, lo spingerebbe in fuori e lo sposterebbe dal centro. Così invece il mozzo è centrato dal <b>foro</b>, che è lavorato per quello, e la linguetta pensa solo a trascinare.'],
 ['h', 'Quanta forza passa'],
 ['p', 'La coppia è forza per braccio, e il braccio è il raggio. La stessa coppia su un albero sottile vuol dire più forza sulla linguetta.'],
 ['f', 'F = 2 · C/d', [['F', 'forza sui fianchi, in N'], ['C', 'coppia, in N·mm'], ['d', 'diametro dell’albero, in mm']]],
 ['p', 'Quella forza può fare due danni: <b>tranciare</b> la linguetta a metà altezza, oppure <b>schiacciare</b> i fianchi, della linguetta o della cava. Di solito comanda il secondo, perché la parte che sporge nel mozzo è bassa.'],
 ['es', 'le due verifiche (costruito)', 'Coppia 300 N·m su albero ⌀40, linguetta A 12 × 8 × 56, con 3 mm che sporgono dall’albero.', [
  ['2 · 300000/40 = 15000', 'forza, in N'],
  ['56 − 12 = 44', 'tratto dritto, in mm: le estremità tonde le trascuro'],
  ['12 · 44 = 528', 'area da tranciare, in mm²'],
  ['15000/528 = 28,4', 'tensione di taglio, in N/mm²'],
  ['3 · 44 = 132', 'area schiacciata nel mozzo, in mm²'],
  ['15000/132 = 113,6', 'pressione sui fianchi, in N/mm²']],
  'La pressione è quattro volte il taglio: 12/3 = 4. Se non basta si allunga la linguetta, non la si fa più alta. Le lunghezze sono prudenti; i limiti ammessi dipendono dal materiale.'],
 ['h', 'Che cosa non fa'],
 ['p', 'La linguetta <b>non blocca</b> il mozzo lungo l’asse. A volte è un pregio: esistono mozzi che devono scorrere mentre girano, come in un cambio. Se invece deve stare fermo, serve altro: spallamento da una parte e dado, piastrina o anello dall’altra.'],
 ['idea', 'Fianchi per spingere, foro per centrare, aria sopra per non litigare.'],
 ['err', 'Disegnare la linguetta che riempie tutta la cava. Una sola linea sopra vuol dire contatto, e il mozzo non è più centrato.'],
 ['ricorda', ['Metà nell’albero, metà nel mozzo.', 'Lavora sui fianchi.', 'Gioco sopra.', 'Forza = coppia diviso raggio.', 'Non blocca lungo l’asse.']],
 ['prova', [['Raddoppi la lunghezza utile della linguetta. Che cosa succede alla pressione?', 'Si dimezza: la forza è la stessa, l’area è doppia.'], ['Perché non basta una linguetta più alta?', 'Perché servirebbe una cava più profonda, che indebolisce l’albero.'], ['Coppia di 300 N·m, albero ⌀60. Forza sui fianchi?', '2 · 300000/60 = 10000 N.']]]
] },
'd14-2': { domanda: 'Perché esistono linguette con la testa tonda e linguette con la testa quadra?', pezzi: [
 ['p', 'La forma della linguetta viene dalla <b>cava</b>, e la forma della cava viene dall’<b>utensile</b>. È come i biscotti: il bordo lo decide lo stampo. Se sai con che cosa si scava, le forme non sono più da imparare.'],
 ['fig', figForme(), 'Quattro forme. Di fianco A, B e C sono uguali: la differenza si vede dall’alto.'],
 ['tab', ['Forma', 'Estremità'], [['A', 'tonde tutte e due'], ['B', 'diritte tutte e due'], ['C', 'una tonda e una diritta'], ['a disco', 'un segmento di cerchio']]],
 ['h', 'La cava nell’albero'],
 ['fig', figUtensili(), 'Lo stesso albero, tagliato lungo l’asse, scavato con due frese.'],
 ['ul', ['<b>Fresa a bottone</b>: un cilindretto che gira con l’asse perpendicolare all’albero. Entra, cammina, esce. Lascia le estremità tonde viste dall’alto: è la cava della forma <b>A</b>.', '<b>Fresa a disco</b>: una ruota dentata sul bordo. Lascia i lati dritti visti dall’alto, ma entra ed esce ad <b>arco</b>. È la cava della forma <b>B</b>, e la linguetta sta solo nel tratto a fondo piano.', 'Per il <b>disco</b> si scende e basta, senza camminare: la cava ha la stessa curva della linguetta.']],
 ['p', 'La forma A ha un vantaggio in più: la cava è chiusa tutto attorno, e la linguetta non può scappare. La C serve vicino all’estremità di un albero, quando un lato resta aperto.'],
 ['es', 'quanto è lungo l’arco di uscita (costruito)', 'Fresa a disco di raggio 40, cava profonda 5.', [
  ['40 − 5 = 35', 'distanza del centro della fresa dalla superficie, in mm'],
  ['√(40² − 35²) = 19,4', 'lunghezza dell’arco lungo l’asse, in mm']],
  'Quasi 20 mm in più per parte, che la linguetta non usa. Vicino a uno spallamento possono non starci: è uno dei motivi per scegliere la A.'],
 ['h', 'La cava nel mozzo'],
 ['p', 'Dentro un foro la fresa non ci sta. Si usa un utensile che <b>attraversa</b> il foro in linea retta: la <b>stozzatrice</b>, che va su e giù come uno scalpello, oppure la <b>broccia</b>, una lama lunga con denti sempre più alti che fa tutto in una passata. Per questo la cava del mozzo è <b>passante</b>, qualunque sia la linguetta.'],
 ['p', 'Se il foro non è passante, in fondo ci vuole uno spazio dove l’utensile finisce la corsa: una gola.'],
 ['h', 'Il disco'],
 ['p', 'La linguetta a disco ha un talento: può <b>ruotare</b> nella sua cava. Su un’estremità conica si inclina da sola quanto serve. In cambio la cava è profonda, e l’albero si indebolisce. Si usa quando l’albero è più grosso del necessario.'],
 ['idea', 'Guarda le estremità e chiediti quale fresa è passata di lì.'],
 ['err', 'Disegnare nel mozzo una cava chiusa, copia di quella dell’albero. Non c’è modo di farla con gli utensili normali, e il mozzo non si potrebbe infilare.'],
 ['ricorda', ['A tonda, B diritta, C mista.', 'Bottone per la A, disco per la B.', 'La fresa a disco esce ad arco.', 'Mozzo: cava passante, stozzata o brocciata.', 'Disco: si orienta, ma scava molto.']],
 ['prova', [['Una linguetta A larga 12: che raggio hanno le estremità?', '6 mm, metà della larghezza.'], ['La cava arriva a 5 mm da uno spallamento. A o B?', 'A: la fresa a disco uscirebbe con un arco che non ci sta.'], ['Perché il mozzo può scorrere sopra una linguetta A già montata?', 'Perché la sua cava è aperta da parte a parte.']]]
] },
'd14-3': { domanda: 'Hai solo il diametro dell’albero: come trovi tutto il resto?', pezzi: [
 ['p', 'Comprare una linguetta è come comprare una lampadina: non ne progetti una, cerchi quella dell’attacco che hai. L’attacco qui è il <b>diametro dell’albero</b>. Da quello la tabella ti dà la sezione e le due profondità. L’unica cosa che scegli tu è la <b>lunghezza</b>.'],
 ['tab', ['Albero ⌀', 'b × h', 't₁ albero', 't₂ mozzo'], [['oltre 22 fino a 30', '8 × 7', '4', '3,3'], ['oltre 30 fino a 38', '10 × 8', '5', '3,3'], ['oltre 38 fino a 44', '12 × 8', '5', '3,3'], ['oltre 44 fino a 50', '14 × 9', '5,5', '3,8'], ['oltre 50 fino a 58', '16 × 10', '6', '4,3']]],
 ['p', 'Le lettere: b è la larghezza, h l’altezza, t₁ la profondità nell’albero, t₂ quella nel mozzo. «Oltre … fino a» comprende il secondo numero: ⌀44 sta ancora nella riga 12 × 8.'],
 ['passi', 'Dal diametro alla sigla', [
  ['Leggi b × h, t₁ e t₂ nella riga del diametro.', 'La sezione non si inventa.'],
  ['Prendi la lunghezza dalla <b>serie</b>: 32, 36, 40, 45, 50, 56, 63, 70…', 'Le altre non si trovano in commercio.'],
  ['Stai un po’ più corto del mozzo.', 'La linguetta non deve sporgere, e un filo di margine per parte aiuta.'],
  ['Controlla che la lunghezza sia fra minimo e massimo della riga.', 'Troppo corta non trasmette, troppo lunga lavora male.'],
  ['Controlla il gioco: t₁ + t₂ − h.', 'Deve venire positivo, pochi decimi.'],
  ['Scrivi la sigla.', 'Va nella distinta così com’è.']]],
 ['es', 'albero ⌀40, mozzo lungo 60 (costruito)', 'Riga oltre 38 fino a 44. Margine scelto: almeno 2 mm per parte.', [
  ['60 − 2 · 2 = 56', 'lunghezza massima, in mm: 56 è nella serie'],
  ['5 + 3,3 − 8 = 0,3', 'gioco sopra, in mm'],
  ['8 − 5 = 3', 'quanto sporge dall’albero'],
  ['40 + 3,3 = 43,3', 'quota della cava nel mozzo']],
  'Linguetta A 12 × 8 × 56 UNI 6604.'],
 ['fig', figLung(), 'L’esempio in figura: la linguetta resta dentro il mozzo da tutte e due le parti.'],
 ['h', 'Leggere la sigla'],
 ['p', 'Forma, larghezza, altezza, lunghezza, norma. Il diametro dell’albero <b>non</b> compare: la stessa linguetta va bene per tutti i diametri della sua riga.'],
 ['p', 'La lunghezza è quella <b>totale</b>, comprese le teste tonde. Se devi calcolare l’area che lavora, togli una larghezza: è il tratto dritto.'],
 ['h', 'La linguetta a disco'],
 ['p', 'La sigla porta larghezza e altezza, per esempio 6 × 10 UNI 6606. Il diametro del disco lo dà la tabella. Ci sono due serie: la <b>1</b> quando deve trasmettere coppia, la <b>2</b> quando serve solo a mettere in posizione, e allora la stessa linguetta va su alberi più grossi.'],
 ['slide', 'Le norme UNI 6604 e 6606 sono ritirate, ma le prove usano ancora queste sigle. Usa quella del testo che hai davanti.'],
 ['idea', 'Il diametro sceglie la sezione, il mozzo sceglie la lunghezza.'],
 ['err', 'Scegliere la linguetta lunga esattamente come il mozzo. Con le tolleranze può sporgere e impedire alla rosetta di appoggiare.'],
 ['ricorda', ['Si entra con il diametro dell’albero.', 'Lunghezza dalla serie, più corta del mozzo.', 'Gioco: t₁ + t₂ − h.', 'Sigla: forma, b × h × L, norma.', 'Lunghezza totale, teste comprese.']],
 ['prova', [['⌀52, mozzo lungo 75, 2 mm per parte. Che linguetta A?', 'Sezione 16 × 10; massimo 71, dalla serie 70: A 16 × 10 × 70.'], ['Gioco sopra in quel caso?', '6 + 4,3 − 10 = 0,3 mm.'], ['Quota della cava nel suo mozzo?', '52 + 4,3 = 56,3 mm.']]]
] },
'd14-4': { domanda: 'Quali viste servono perché qualcuno possa scavare la cava giusta?', pezzi: [
 ['p', 'Una cava è un buco con tre misure e una posizione. Chi la scava deve sapere quanto è <b>lunga</b>, <b>larga</b>, <b>profonda</b>, e <b>dove</b> comincia. Nessuna vista da sola mostra tutto: ognuna fa vedere due cose e ne nasconde una.'],
 ['fig', figViste(), 'Fronte e alto. Manca la sezione trasversale, che è nella prossima figura.'],
 ['tab', ['Vista', 'Che cosa mostra'], [['di fronte, con sezione parziale', 'profondità e lunghezza'], ['dall’alto', 'forma delle estremità, lunghezza'], ['sezione trasversale', 'larghezza e profondità, in vera misura']]],
 ['p', 'L’albero è pieno, quindi <b>non</b> si taglia per il lungo: si apre solo una finestra attorno alla cava. La vista dall’alto può essere ridotta alla sola asola.'],
 ['h', 'Le quote'],
 ['fig', figQuoteCave(), 'La stessa cava divisa fra i due pezzi, per ⌀40.'],
 ['p', 'La larghezza 12 compare in tutti e due i pezzi. Le profondità invece si quotano in modo <b>diverso</b>, e il motivo è il calibro.'],
 ['ul', ['<b>Albero</b>: si quota t₁, dalla cima del cerchio al fondo. In alternativa d − t₁, che si misura meglio: 40 − 5 = 35.', '<b>Mozzo</b>: si quota d + t₂, dal fondo della cava al punto opposto del foro. Il calibro entra e tocca due superfici vere. La sola t₂ partirebbe da un punto che la cava ha tolto.']],
 ['es', 'un errore di disegno frequente (costruito)', 'Dove comincia davvero la cava sull’albero ⌀40 largo 12? Il bordo non sta alla quota della cima.', [
  ['40/2 = 20', 'raggio, in mm'],
  ['√(20² − 6²) = 19,08', 'altezza del bordo sopra l’asse'],
  ['20 − 19,08 = 0,92', 'quanto il bordo sta sotto la cima'],
  ['5 − 0,92 = 4,08', 'altezza visibile dei fianchi']],
  'Nella sezione trasversale i fianchi sono alti 4,08 e non 5. In scala 1:1 quasi un millimetro: si vede.'],
 ['h', 'Nel complessivo'],
 ['ul', ['Sezione <b>lungo</b> l’asse: linguetta <b>bianca</b>, albero intero con la finestra, mozzo tratteggiato.', 'Sezione <b>di traverso</b>: linguetta <b>tratteggiata</b>, come albero e mozzo, ciascuno a modo suo.', 'Sopra la linguetta <b>due linee</b>: il gioco si esagera un po’.', 'Ai fianchi <b>una linea</b>: lì c’è contatto.']],
 ['h', 'Le tolleranze'],
 ['p', 'La linguetta si compra, quindi la sua larghezza è fissa: <b>h9</b>. È un caso di albero base: si sceglie la cava. Più stretta se deve stare ferma, più larga se il mozzo deve scorrere.'],
 ['tab', ['Accoppiamento', 'Cava albero', 'Cava mozzo'], [['libero', 'H9', 'D10'], ['normale', 'N9', 'JS9'], ['bloccato', 'P9', 'P9']]],
 ['idea', 'Quota quello che un calibro può toccare. Il resto si calcola.'],
 ['err', 'Quotare nel mozzo la profondità t₂ da sola. Il punto da cui parte non esiste più.'],
 ['ricorda', ['Fronte con finestra, alto, traverso.', 'Albero: t₁. Mozzo: d + t₂.', 'Lungo l’asse bianca, di traverso tratteggiata.', 'Sopra due linee, ai fianchi una.', 'Linguetta h9, si sceglie la cava.']],
 ['prova', [['⌀52, t₁ = 6. Che cosa scrivi sull’albero, nei due modi?', '6, oppure 52 − 6 = 46 mm.'], ['La vista dall’alto mostra la profondità?', 'No: per quella serve la sezione.'], ['Il mozzo deve scorrere mentre gira. Quale riga della tabella?', 'Libero: H9 e D10.']]]
] },
'd14-5': { domanda: 'Se la linguetta funziona così bene, perché esistono anche le altre?', pezzi: [
 ['p', 'Un armadio che dondola lo sistemi con un <b>cuneo</b> di cartone sotto un piede. Funziona all’istante, tiene per attrito, ma l’armadio ora è un po’ storto. È il riassunto completo della <b>chiavetta</b>: semplice, tenace, poco precisa.'],
 ['h', 'La chiavetta'],
 ['p', 'Somiglia a una linguetta, ma la faccia di sopra è <b>inclinata dell’1%</b>. La batti dentro nel senso dell’asse, si incunea fra albero e mozzo e li spinge l’uno contro l’altro. La coppia passa per <b>attrito</b>. Il gioco sta ai <b>fianchi</b>.'],
 ['fig', figScan(), 'Due alternative alla linguetta: molti denti, oppure un cuneo.'],
 ['tab', ['', 'Linguetta', 'Chiavetta'], [['facce', 'parallele', 'inclinata dell’1%'], ['contatto', 'fianchi', 'sopra e sotto'], ['gioco', 'sopra', 'ai fianchi'], ['centraggio', 'buono', 'scadente'], ['lungo l’asse', 'libera', 'blocca']]],
 ['es', 'quanto stringe un cuneo (costruito)', 'Chiavetta inclinata dell’1%, spinta avanti di 15 mm dopo il primo contatto.', [
  ['15 · 0,01 = 0,15', 'quanto vorrebbe alzarsi, in mm'],
  ['0,15/2 = 0,075', 'spostamento del mozzo se il gioco nel foro lo permette: ordine di grandezza']],
  'Decimi e centesimi, ma per una ruota dentata bastano a rovinare l’ingranamento. Il secondo conto è solo indicativo.'],
 ['p', 'Per questo la chiavetta <b>non</b> va con ruote dentate e alberi veloci: il mozzo gira fuori centro. Resta comoda su macchine lente, dove conta che il pezzo non si muova più, in nessun verso.'],
 ['h', 'I tipi di chiavetta'],
 ['ul', ['<b>Incassata</b>: ha la sua cava nell’albero. Trasmette di più.', '<b>Ribassata</b>: sull’albero solo una spianata.', '<b>Ribassata concava</b>: la faccia sotto è curva come l’albero, che non si lavora per niente. Tiene poco.', '<b>Tangenziale</b>: lavora di lato. Se il moto si inverte se ne mettono due, a 120°.']],
 ['p', 'Leggile come una scala: più intacchi l’albero, più coppia passa, più lo indebolisci.'],
 ['h', 'Il profilo scanalato'],
 ['p', 'Se una linguetta non basta, puoi metterne due. O sei. O ricavarle <b>direttamente</b> dall’albero: è un <b>albero scanalato</b>. Tanti denti, ciascuno con la sua parte di forza, distribuiti in giro.'],
 ['es', 'perché tanti denti aiutano (costruito)', 'Stessa coppia di 300 N·m, sei denti, raggio medio dei fianchi 23 mm.', [
  ['300000/23 = 13043', 'forza totale, in N'],
  ['13043/6 = 2174', 'forza su ogni dente, se tutti lavorano allo stesso modo'],
  ['15000/2174 = 6,9', 'quante volte meno della linguetta su ⌀40']],
  'In realtà i denti non lavorano mai proprio uguali, e nei calcoli se ne tiene conto. L’ordine di grandezza resta.'],
 ['p', 'Altri due vantaggi: le forze sono <b>bilanciate</b> attorno all’asse, quindi il centraggio è buono, e il mozzo può <b>scorrere</b> sotto carico, come nei cambi. Lo svantaggio è il costo: servono macchine apposta per l’albero e una broccia per il mozzo.'],
 ['h', 'Come si sceglie'],
 ['tab', ['Se…', 'Allora'], [['coppia normale, si smonta', 'linguetta'], ['macchina lenta, non si deve muovere', 'chiavetta'], ['coppia grande, o mozzo che scorre', 'scanalato'], ['coppia piccola', 'spina'], ['non si smonta più', 'forzamento, senza niente in mezzo']]],
 ['p', 'L’ultima riga è un <b>accoppiamento con interferenza</b>: albero più grande del foro, e l’attrito fa tutto. È la chiavetta portata all’estremo, senza chiavetta.'],
 ['idea', 'Linguetta spinge, chiavetta stringe, scanalato moltiplica.'],
 ['err', 'Disegnare una chiavetta con il gioco sopra. È la linguetta: la chiavetta sopra e sotto <b>preme</b>, e il gioco sta di lato.'],
 ['ricorda', ['Chiavetta: cuneo dell’1%, attrito.', 'Gioco ai fianchi, blocca lungo l’asse.', 'Centra male: niente ruote dentate.', 'Scanalato: molti denti, coppie grandi.', 'Più cava, più coppia, albero più debole.']],
 ['prova', [['Vedi un tassello con due linee ai fianchi e una sola sopra. Che cos’è?', 'Una chiavetta: preme sopra, gioco di lato.'], ['Un mozzo deve scorrere sull’albero mentre trasmette molta coppia. Che cosa usi?', 'Un profilo scanalato.'], ['Perché con la chiavetta spesso non serve lo spallamento?', 'Perché l’attrito del cuneo blocca il mozzo anche lungo l’asse.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
