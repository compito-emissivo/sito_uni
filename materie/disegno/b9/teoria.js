/* Teoria del Blocco 9 di Disegno, parte 1 · filettature: elica, diametri, metrica, gas. Fonte: slide 7 (DTI_MEC_7), p. 3-39.
   Le figure sono calcolate dalle formule del profilo. Gli esempi "(costruito)" non vengono dalle slide. */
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

/* profilo base: creste larghe P/8, fondi larghi P/4, fianchi a 60 gradi; y = quota della cresta della vite */
function base60(x, y, P, n) { var h = 5 / 8 * P * Math.sqrt(3) / 2, o = [], i; for (i = 0; i < n; i++) { o.push([x + i * P - P / 16, y], [x + i * P + P / 16, y], [x + i * P + 3 * P / 8, y + h], [x + i * P + 5 * P / 8, y + h]); } return o; }
function figElica() {
 var x = 50, r = 34, y0 = 160, P = 44, o = '', i, a, pt = [];
 for (i = 0; i <= 48; i++) { a = i / 48 * 2 * Math.PI; pt.push([x + r - r * Math.cos(a), y0 - 24 - P * i / 48 + 7 * Math.sin(a), a]); }
 for (i = 1; i <= 48; i++) o += ln(pt[i - 1][0], pt[i - 1][1], pt[i][0], pt[i][1], pt[i][2] > Math.PI ? 'f' : 'g', C.rv);
 return T.svg(330, 214, 'Un giro di elica su un cilindro e lo stesso giro srotolato: una rampa lunga quanto la circonferenza e alta un passo.', ln(x, 46, x, y0, 'g') + ln(x + 2 * r, 46, x + 2 * r, y0, 'g') + pp('M' + x + ' 46 A' + r + ' 9 0 0 1 ' + (x + 2 * r) + ' 46 A' + r + ' 9 0 0 1 ' + x + ' 46') + pp('M' + x + ' ' + y0 + ' A' + r + ' 9 0 0 0 ' + (x + 2 * r) + ' ' + y0) + o + s(x + r, 198, 'sul cilindro', { a: 'middle' }) + ln(150, y0, 290, y0, 'g') + ln(150, y0, 290, y0 - P, 'g', C.rv) + ln(290, y0, 290, y0 - P, 'g') + s(220, y0 + 18, 'π · d', { a: 'middle', c: C.p }) + s(298, y0 - 16, 'P', { c: C.p }) + s(220, 198, 'srotolata', { a: 'middle' }) + s(200, y0 - 26, 'rampa', { a: 'middle', c: C.rv }));
}
function figProfili() {
 function c(x, y, P, t) { return lin(P.map(function (p) { return [x + p[0], y + p[1]]; }), 'g') + s(x + 65, y + 50, t, { a: 'middle' }); }
 var i, a = [], b = [], d = [], e = 'M0 0', k = [];
 for (i = 0; i < 4; i++) { a.push([i * 32, 26], [i * 32 + 14, 2], [i * 32 + 18, 2]); b.push([i * 32, 24], [i * 32 + 9, 24], [i * 32 + 13, 6], [i * 32 + 24, 6], [i * 32 + 28, 24]); d.push([i * 32, 26], [i * 32 + 6, 26], [i * 32 + 7.5, 2], [i * 32 + 13, 2], [i * 32 + 27, 26]); }
 for (i = 0; i <= 64; i++) k.push([i * 2, 14 - 11 * Math.cos(i * 2 * Math.PI / 32)]);
 a.push([128, 26]); return T.svg(330, 176, 'I quattro profili: triangolare, trapezoidale, a dente di sega e tondo.', c(20, 26, a, 'triangolare') + c(182, 26, b, 'trapezoidale') + c(20, 106, d, 'a dente di sega') + c(182, 106, k, 'tondo'));
}
function figDiam() {
 var P = 84, H = P * Math.sqrt(3) / 2, y = 62, x = 74, B = base60(x, y, P, 3), v = B.slice(0, 11), yy = [y, y + 3 / 8 * H, y + 5 / 8 * H], f = function (i, t, c) { return ln(20, yy[i], 300, yy[i], i === 1 ? 'a' : 'f', c) + s(18, yy[i] + 5, t, { c: c, b: 1 }); };
 function area(top) { var Q = [[x - P / 16, y]].concat(v); return Q.concat(top ? [[v[10][0], 24], [x - P / 16, 24]] : [[v[10][0], 150], [x - P / 16, 150]]); }
 return T.svg(330, 212, 'Vite sotto e madrevite sopra, ingrandite: cresta della vite sul diametro esterno, cresta della madrevite sul diametro di nocciolo.', D.area(area(1), C.s, 0.18) + D.area(area(0), C.p, 0.22) + lin(v, 'g') + ln(60, yy[0], 300, yy[0], 'f', C.p) + ln(60, yy[1], 300, yy[1], 'a') + ln(60, yy[2], 300, yy[2], 'f', C.ok) + s(12, yy[0] + 5, 'd = D', { c: C.p, b: 1 }) + s(12, yy[1] + 6, 'd₂', { b: 1 }) + s(12, yy[2] + 6, 'D₁', { c: C.ok, b: 1 }) + s(160, 20, 'madrevite', { a: 'middle' }) + s(158, 140, 'vite', { a: 'middle' }) + ln(x, y + 2, x, 184, 'f', C.rv) + ln(x + P, y + 2, x + P, 184, 'f', C.rv) + T.freccia(x + P / 2, 179, x, 179, C.rv) + T.freccia(x + P / 2, 179, x + P, 179, C.rv) + s(x + P / 2, 174, 'P', { a: 'middle', c: C.rv, b: 1 }) + ln(20, 200, 262, 200, 'a') + s(270, 205, 'asse'));
}
function figPrincipi() {
 function m(n, t, u) {
  var x = 62, w = 66, P = 16, L = n * P, o = '', i, c = [C.rv, C.p];
  for (i = 0; i < 6; i++) { var y = 34 + i * P; if (y + L / 2 <= 138) o += ln(x, y + L / 2, x + w, y, 'A', c[i % n]); }
  return T.svg(190, 198, t, ln(x, 26, x, 146, 'g') + ln(x + w, 26, x + w, 146, 'g') + ln(x, 26, x + w, 26, 'g') + ln(x, 146, x + w, 146, 'g') + o + ln(x + w + 3, 34, x + w + 28, 34, 'f') + ln(x + w + 3, 34 + L, x + w + 28, 34 + L, 'f') + s(x + w + 32, 34 + L / 2 + 5, 'L', { b: 1 }) + s(95, 168, u[0], { a: 'middle', b: 1 }) + s(95, 187, u[1], { a: 'middle' }));
 }
 return [m(1, 'Vite a un principio: le spire sono tutte dello stesso filetto e in un giro si avanza di un passo.', ['un principio', 'L = P']), m(2, 'Vite a due principi: due filetti affiancati, stesso passo fra le creste, avanzamento doppio.', ['due principi', 'L = 2 · P'])];
}
function figISO() {
 var P = 120, H = P * Math.sqrt(3) / 2, y = 60, x = 100, B = base60(x, y, P, 2).slice(0, 6), top = y - H / 8, bot = top + H;
 return T.svg(330, 206, 'Triangolo equilatero di lato P con altezza H: si taglia un ottavo in cresta e un quarto sul fondo, restano cinque ottavi.', ln(x, top, x - P / 2, bot, 'f', C.s) + ln(x, top, x + P / 2, bot, 'f', C.s) + ln(x + P, top, x + P / 2, bot, 'f', C.s) + ln(x + P, top, x + P + P / 2 * 0.2, top + H * 0.2, 'f', C.s) + lin([[x - 3 * P / 8, y + 5 / 8 * H]].concat(B), 'g') + ln(20, top, 262, top, 'f') + ln(20, y, 262, y, 'f', C.p) + ln(20, y + 5 / 8 * H, 262, y + 5 / 8 * H, 'f', C.ok) + ln(20, bot, 262, bot, 'f') + s(268, top + 3, 'vertice') + s(268, y + 9, 'H/8', { c: C.rv, b: 1 }) + s(268, y + 5 / 16 * H + 5, '5/8 H', { c: C.ok, b: 1 }) + s(268, y + 6 / 8 * H + 5, 'H/4', { c: C.rv, b: 1 }) + s(x, y + 34, '60°', { a: 'middle' }) + T.freccia(x + P / 2, 184, x, 184, C.p) + T.freccia(x + P / 2, 184, x + P, 184, C.p) + ln(x, bot + 4, x, 190, 'f', C.p) + ln(x + P, bot + 4, x + P, 190, 'f', C.p) + s(x + P / 2, 200, 'P', { a: 'middle', b: 1, c: C.p }));
}
function figGas() {
 var x = 66, y = 90, k = 2, a = 25.4 / 2 * k, b = 33.249 / 2 * k;
 return T.svg(330, 206, 'Tubo da un pollice in sezione: il pollice è il foro, 25,4; la filettatura esterna è 33,249.', zona([[x, y - b], [x + 160, y - b], [x + 160, y - a], [x, y - a]], 6) + zona([[x, y + a], [x + 160, y + a], [x + 160, y + b], [x, y + b]], 6) + ln(x, y - a, x, y + a, 'g') + ln(x + 160, y - a, x + 160, y + a, 'g') + ln(x - 8, y, x + 168, y, 'a') + ln(x, y - b + 3, x + 70, y - b + 3, 'f') + ln(x, y + b - 3, x + 70, y + b - 3, 'f') + qv(y - a, y + a, 250, x + 160, '25,4', C.ok) + qv(y - b, y + b, 34, x, '33,249', C.rv) + s(262, y - 6, 'foro:', { c: C.ok }) + s(262, y + 13, '1 pollice', { c: C.ok, g: 13 }) + s(x + 80, 160, 'filettatura G 1', { a: 'middle', b: 1 }) + s(x + 80, 180, 'esterno 33,249 mm', { a: 'middle', c: C.rv }));
}
function figCono() {
 var y = 78;
 return [T.svg(190, 176, 'Vite cilindrica in madrevite cilindrica: resta un piccolo spazio, serve una guarnizione.', zona([[60, 28], [160, 28], [160, 54], [60, 54]], 7) + zona([[60, 102], [160, 102], [160, 128], [60, 128]], 7) + ret(20, 57, 110, 42, 'g', C.p) + ln(12, y, 168, y, 'a') + s(95, 150, 'G in G', { a: 'middle', b: 1 }) + s(95, 168, 'tiene la guarnizione', { a: 'middle', g: 13 })), T.svg(190, 176, 'Vite conica in madrevite cilindrica: avvitando si incunea e chiude sul filetto. Conicità esagerata.', zona([[60, 28], [160, 28], [160, 54], [60, 54]], 7) + zona([[60, 102], [160, 102], [160, 128], [60, 128]], 7) + pp('M20 48 L130 62 V94 L20 108 Z', C.p) + ln(12, y, 168, y, 'a') + s(95, 150, 'R in Rp', { a: 'middle', b: 1 }) + s(95, 168, 'tiene il filetto', { a: 'middle', g: 13 }))];
}

SITO.teoria('disegno', 'b9', D.V({
'd7': { filo: 'Una vite è il pezzo più comune della meccanica e, a guardarla, il più complicato: nessuno disegna davvero tutte quelle spire. Questo blocco risponde a due domande. La prima: che cosa c’è dietro una sigla come M10, quali misure nasconde e perché esistono profili diversi. La seconda: come si disegna una filettatura con due linee per parte, senza che nessuno possa confondere una vite con un foro.' },
'd7-1': { domanda: 'Perché una vite stretta resta stretta?', pezzi: [
 ['p', 'Prendi un foglio a forma di triangolo, una <b>rampa</b>, e avvolgilo attorno a una matita. Il bordo inclinato sale girando: è un’<b>elica</b>. Una vite è una rampa arrotolata. Avvitare vuol dire salire quella rampa, a piccoli passi.'],
 ['fig', figElica(), 'Un giro completo: la rampa è lunga quanto la circonferenza e sale di un passo.'],
 ['p', 'Le slide la definiscono così: la curva di un punto che si muove insieme di moto <b>circolare</b> e di moto <b>rettilineo</b>, tutti e due uniformi. Se il risalto che segue l’elica ha sezione costante, è un <b>filetto</b>. Avvolto fuori fa una <b>vite</b>, dentro un foro fa una <b>madrevite</b>.'],
 ['h', 'La rampa è quasi piatta'],
 ['es', 'quanto è ripida una M24 (costruito)', 'Passo 3 mm. La rampa si misura sul diametro medio, circa 22,05 mm. Chiave lunga 300 mm.', [
  ['π · 22,05 = 69,3', 'lunghezza della rampa in un giro'],
  ['arctan(3/69,3) = 2,48', 'inclinazione in gradi'],
  ['2π · 300 = 1885', 'strada fatta dalla mano in un giro'],
  ['1885/3 = 628', 'mm di mano per ogni mm di avanzamento']],
  'La mano percorre 628 volte la strada della vite. Senza attrito la forza sarebbe moltiplicata altrettanto; in realtà gran parte se ne va in attrito.'],
 ['p', 'Una salita di 2 gradi e mezzo è così dolce che una scatola appoggiata sopra <b>non scivola</b>: basta un attrito modesto. Ecco la risposta alla domanda. Il carico spinge il filetto giù per la rampa, ma l’attrito lo tiene fermo.'],
 ['h', 'Che cosa succede quando serri'],
 ['passi', 'Dal giro di chiave alla presa', [
  ['La testa va a <b>battuta</b>.', 'Da qui la vite non può più avanzare liberamente.'],
  ['Continui a girare: il gambo si <b>tira</b>.', 'I filetti vogliono salire, la testa è ferma: il gambo si allunga come una molla.'],
  ['I pezzi si <b>comprimono</b>.', 'La molla tirata li stringe l’uno contro l’altro.'],
  ['Nasce <b>attrito</b> sui filetti e sotto la testa.', 'Più è tirato il gambo, più è forte.']]],
 ['p', 'Per questo una vite «tirata» è diversa da una vite solo appoggiata. Quello che tiene insieme i pezzi è la <b>trazione</b> nel gambo. Se la perdi, per vibrazioni o assestamenti, sparisce anche l’attrito.'],
 ['h', 'Fermare o muovere'],
 ['p', 'La stessa rampa serve a due mestieri opposti.'],
 ['tab', ['Uso', 'Che cosa vuoi', 'Attrito'], [['collegamento', 'che non si allenti', 'utile'], ['trasmissione, o manovra', 'spostare qualcosa', 'uno spreco']]],
 ['p', 'Un bullone è del primo tipo. La vite di una morsa, o quella che sposta il carrello di un tornio, è del secondo: giri la vite e l’altro pezzo <b>trasla</b>.'],
 ['h', 'La forma del filetto'],
 ['p', 'Taglia la vite con un piano che passa per l’asse. La sagoma del filetto è il <b>profilo</b>, ed è lui che decide quanto attrito c’è.'],
 ['fig', figProfili(), 'I quattro profili delle slide.'],
 ['ul', ['<b>Triangolare</b>: fianchi molto inclinati, tanto attrito. Per collegare.', '<b>Trapezoidale</b>: fianchi quasi dritti, poco attrito. Per muovere.', '<b>A dente di sega</b>: un fianco quasi dritto e uno inclinato. Forza grande in un verso solo.', '<b>Tondo</b>: niente spigoli, regge sporco e urti. Il più noto è quello delle lampadine.']],
 ['p', 'Perché un fianco inclinato fa più attrito? Perché lavora come un <b>cuneo</b>: la stessa forza lungo l’asse preme di più sul fianco. Lo vedremo con i numeri parlando della trapezia. L’esempio della lampadina è mio.'],
 ['idea', 'Guarda una vite di profilo e segui una cresta con l’unghia girando. Dopo un giro sei sulla cresta accanto. Quella distanza è tutto l’avanzamento.'],
 ['err', 'Dire che una vite tiene perché i filetti «si incastrano». L’incastro impedisce di sfilarla dritta. A non farla <b>svitare</b> è l’attrito.'],
 ['ricorda', ['Elica: rotazione più traslazione, uniformi.', 'Vite fuori, madrevite dentro.', 'Gambo in trazione, pezzi in compressione.', 'La presa viene dall’attrito.', 'Triangolare per collegare, trapezoidale per muovere.']],
 ['prova', [['A parità di diametro, un passo più fine rende la rampa più o meno ripida?', 'Meno ripida: sale di meno nello stesso giro.'], ['Perché ungere i filetti cambia il serraggio?', 'Con meno attrito, a parità di sforzo sulla chiave il gambo si tira di più.'], ['Il tappo di una bottiglia è collegamento o manovra?', 'Collegamento: deve restare chiuso.']]]
] },

'd7-2': { domanda: 'Il 10 di una vite M10, dove lo misuri?', pezzi: [
 ['p', 'Una montagna ha una vetta e una valle. Se ti chiedono quanto è alta, devi dire da dove misuri. Un filetto è uguale: c’è la <b>cresta</b>, c’è il <b>fondo</b>, e ci sono diametri diversi a seconda di quale guardi.'],
 ['h', 'Cresta e fondo'],
 ['p', 'La cresta è la punta del filetto, dove finisce il <b>materiale</b>. Il fondo è la gola fra due filetti. Fin qui è facile. La cosa da capire è che in una vite e in un foro stanno in posti <b>opposti</b>.'],
 ['tab', ['', 'Cresta', 'Fondo'], [['vite', 'fuori, diametro grande', 'dentro, diametro piccolo'], ['madrevite', 'dentro, diametro piccolo', 'fuori, diametro grande']]],
 ['p', 'È logico: la cresta punta sempre verso il <b>vuoto</b>. Nella vite il vuoto è attorno, nel foro è in mezzo. Tieni questa frase, perché regola anche il disegno.'],
 ['fig', figDiam(), 'La vite sta sotto, la madrevite sopra. La stessa linea è cresta per una e fondo per l’altra.'],
 ['h', 'I tre diametri'],
 ['ul', ['<b>Esterno</b>, o nominale: d per la vite, D per la madrevite. È quello del <b>nome</b>. Risposta alla domanda: il 10 si misura sulle creste della vite.', '<b>Di nocciolo</b>: d_3 sul fondo della vite, D_1 sulla cresta della madrevite. È ciò che resta tolto il filetto, quindi conta per la resistenza e per il foro da preparare.', '<b>Medio</b>: d_2, sulla linea media, dove i pieni sono larghi quanto i vuoti. È quello su cui le due filettature lavorano.']],
 ['p', 'd_3 e D_1 sono vicini ma <b>non uguali</b>: il fondo della vite è scavato un po’ più giù e arrotondato. Lo spigolo vivo sarebbe un invito alla rottura. A p. 10 le slide danno anche il raggio minimo, 0,108·P, per viti sollecitate a urti o fatica.'],
 ['h', 'Passo e avanzamento'],
 ['p', 'Il <b>passo</b> P è la distanza fra due creste vicine, misurata lungo l’asse. In una vite normale, dopo un giro sei sulla cresta accanto: avanzi di P.'],
 ['p', 'Ma puoi avvolgere <b>due</b> filetti insieme, uno accanto all’altro, come le strisce di un bastoncino di zucchero. Fra due creste c’è ancora P, però la cresta accanto è dell’<b>altro</b> filetto. Per ritrovare il tuo devi salire di due passi.'],
 ['fig', figPrincipi(), 'Stessa distanza fra le creste. Con due filetti affiancati ogni giro vale il doppio.'],
 ['f', 'L = n · P', [['L', 'avanzamento in un giro'], ['n', 'numero di principi, cioè di filetti'], ['P', 'passo fra due creste vicine']]],
 ['slide', 'Le slide a p. 16 e 17 usano anche due altri nomi: «passo apparente» è P, «passo effettivo» è L. Le norme attuali dicono passo e avanzamento: usa questi.'],
 ['h', 'A che cosa servono più principi'],
 ['p', 'A muoversi in <b>fretta</b> senza scavare troppo. L’altezza del filetto è proporzionale a P: per avanzare di 12 mm con un principio solo servirebbe un filetto enorme, che si mangerebbe il nocciolo.'],
 ['es', 'un principio contro quattro (costruito)', 'Vite metrica ⌀30. Vuoi avanzare di 12 mm a giro. Altezza del filetto della vite: 0,613·P.', [
  ['0,613 · 12 = 7,36', 'altezza del filetto con un principio, passo 12'],
  ['30 − 2 · 7,36 = 15,28', 'nocciolo che resta: metà del diametro'],
  ['12/4 = 3', 'passo con quattro principi'],
  ['30 − 2 · 0,613 · 3 = 26,32', 'nocciolo che resta']],
  'Stesso avanzamento, ma il nocciolo passa da 15 a 26 mm. In cambio la rampa è più ripida, quindi si allenta più facilmente: va bene per muovere, meno per stringere.'],
 ['h', 'Destra e sinistra'],
 ['p', 'Quasi tutte le viti sono <b>destrorse</b>: si avvitano in senso orario. Le <b>sinistrorse</b> si usano quando la rotazione normale tenderebbe a svitarle, o nei tenditori: da una parte destra, dall’altra sinistra, giri il corpo e i due capi si avvicinano insieme.'],
 ['p', 'Per riconoscerle tieni la vite <b>verticale</b>: se i filetti in vista salgono verso destra è destrorsa. Funziona anche capovolgendola.'],
 ['idea', 'Con il dito chiediti sempre dov’è il vuoto. La cresta è dove il dito tocca per primo.'],
 ['err', 'Misurare con il calibro un foro filettato e leggere il diametro nominale. Il calibro appoggia sulle creste, cioè sul nocciolo: in un foro M10 trovi circa 8,4 mm.'],
 ['ricorda', ['Il nome è il diametro esterno della vite.', 'Nella madrevite la cresta è sul diametro piccolo.', 'P fra due creste; L in un giro.', 'L = n · P.', 'Orario: destrorsa. Antiorario: LH.']],
 ['prova', [['Una vite a 2 principi avanza di 5 mm in un giro. Quanto distano due creste vicine?', '5/2 = 2,5 mm.'], ['Quale diametro guardi per la resistenza della vite?', 'Quello di nocciolo: è la sezione più debole.'], ['Guardi una vite destrorsa dalla testa e poi dalla punta. Cambia il verso?', 'No, l’elica resta destrorsa da qualunque parte la guardi.']]]
] },

'd7-3': { domanda: 'Quante misure ci sono dentro «M24»?', pezzi: [
 ['p', 'Se dico «un foglio A4» conosci larghezza e altezza senza che te le dica. Una sigla è un <b>accordo</b>. M24 è lo stesso: due caratteri che fissano passo, angolo, quattro diametri e la punta per il foro. Le misure non si inventano, si ricavano.'],
 ['h', 'Tutto da un triangolo'],
 ['p', 'La filettatura metrica ISO nasce da un triangolo <b>equilatero</b> di lato P. L’angolo del filetto è quindi 60°. L’altezza del triangolo si chiama H:'],
 ['f', 'H = √3/2 · P = 0,86603 · P', [['P', 'passo, lato del triangolo'], ['H', 'altezza del triangolo intero']]],
 ['p', 'Le punte aguzze non servono: si rovinano e tagliano. Si toglie <b>H/8</b> in cresta e <b>H/4</b> sul fondo. Resta la fascia in cui vite e madrevite si toccano davvero.'],
 ['fig', figISO(), 'H/8 + 5/8 H + H/4 fa H. La parte che lavora è quella in mezzo.'],
 ['f', 'H_1 = 5/8 · H = 0,54127 · P', [['H_1', 'altezza di ricoprimento: quanto i filetti si sovrappongono']]],
 ['p', 'Da qui i diametri. Ogni altezza si conta <b>due volte</b>, perché il filetto c’è da tutti e due i lati dell’asse.'],
 ['tab', ['Diametro', 'Formula', 'Da dove viene'], [['d_2', 'd − 0,64952 · P', '2 volte 3/8 H'], ['D_1', 'd − 1,08253 · P', '2 volte 5/8 H'], ['d_3', 'd − 1,22687 · P', '2 volte 17/24 H']]],
 ['p', 'Il 17/24 è l’unico strano: il fondo della vite è arrotondato con raggio H/6 e scende un po’ oltre i 5/8. È la differenza fra d_3 e D_1.'],
 ['es', 'tutte le misure di M24 (costruito)', 'Il passo grosso di M24, dalla tabella, è 3 mm.', [
  ['0,86603 · 3 = 2,598', 'H'],
  ['24 − 0,64952 · 3 = 22,051', 'd_2, medio'],
  ['24 − 1,08253 · 3 = 20,752', 'D_1, nocciolo della madrevite'],
  ['24 − 1,22687 · 3 = 20,319', 'd_3, nocciolo della vite'],
  ['24 − 3 = 21', 'punta per il foro da filettare']],
  'Una sigla, cinque misure. La punta è un po’ più grande di D_1: il maschio così lavora meno, e il filetto resta quasi pieno.'],
 ['p', 'Per ricordare: il nocciolo è <b>circa d meno P</b>, qualche decimo in meno. Basta per disegnare e per controllare se un risultato è assurdo.'],
 ['h', 'Passo grosso e passo fine'],
 ['p', 'Ogni diametro ha <b>un</b> passo grosso, che è quello normale, e alcuni passi fini. Il passo grosso <b>non si scrive</b>. Il fine sì, sempre.'],
 ['tab', ['Sigla', 'Significato'], [['M24', 'metrica, passo grosso: 3 mm'], ['M24 × 2', 'passo fine, 2 mm'], ['M24 × 2 LH', 'come sopra, elica sinistra'], ['M24 × L4 – P2', 'avanzamento 4, passo 2: due principi']]],
 ['p', 'Quando si usa il passo fine? Il nocciolo resta più grosso, quindi la vite è più robusta a parità di diametro. La rampa è più dolce, quindi si allenta di meno. Va bene per pareti sottili e per regolazioni precise. Il passo grosso è più svelto da avvitare e sopporta meglio sporco e colpi.'],
 ['slide', 'A p. 25 trovi le forme «M10 2 fil» e «M10 sin»: sono quelle precedenti. A p. 26 ci sono quelle attuali, con L, P e LH. Nella stessa pagina la scritta 10 × 0,5 M, con la M in fondo, indica una metrica <b>non unificata</b>.'],
 ['slide', 'Nella tabella di p. 24 la sezione di nocciolo di M20 è stampata 255 mm². Dal diametro 16,933 viene 225: due cifre scambiate.'],
 ['h', 'La sezione che lavora'],
 ['p', 'Se tiri la vite, dove si rompe? Non sul diametro esterno, che è fatto di creste. Nemmeno proprio sul nocciolo, perché l’elica aiuta un po’. Si usa un diametro a metà fra d_2 e d_3.'],
 ['es', 'la sezione resistente di M24', 'Con i diametri appena trovati.', [
  ['(22,051 + 20,319)/2 = 21,185', 'diametro di calcolo'],
  ['π/4 · 21,185² = 352,5', 'sezione resistente, in mm²'],
  ['π/4 · 24² = 452,4', 'cerchio del diametro nominale']],
  'La vite lavora con circa il 78% dell’area che il nome farebbe pensare.'],
 ['idea', 'Prima di aprire la tabella, prova: d meno P. Se la tabella dice una cosa molto diversa, hai letto la riga sbagliata.'],
 ['err', 'Togliere l’altezza del filetto una volta sola. d − 0,61·P è il diametro con il filetto da un lato: ne serve il doppio.'],
 ['ricorda', ['Triangolo equilatero, 60°.', 'Si taglia H/8 in cresta e H/4 sul fondo.', 'Punta del foro: d − P.', 'Passo grosso non scritto, fine sempre scritto.', 'L è l’avanzamento, P il passo, LH sinistra.']],
 ['prova', [['M24 × 2: quale punta serve?', '24 − 2 = 22 mm.'], ['Che cosa manca nella sigla «M24 fine»?', 'Il valore del passo: i passi fini sono più di uno.'], ['Fra M24 e M24 × 2, quale ha il nocciolo più grosso?', 'M24 × 2: il filetto è più basso, quindi si scava di meno.']]]
] },

'd7-4': { domanda: 'Perché un raccordo da un pollice non misura un pollice?', pezzi: [
 ['p', 'Compri un tubo da un pollice, lo misuri fuori e trovi più di 33 millimetri. Un pollice sono 25,4. Non ti hanno imbrogliato: il pollice è il <b>buco</b>, non il fuori. Chi vende tubi parla dell’acqua che ci passa dentro.'],
 ['h', 'Prima la Whitworth'],
 ['p', 'È la filettatura inglese, la prima a essere <b>unificata</b>, nel 1841. Il triangolo non è equilatero: è isoscele, con angolo di <b>55°</b>. Creste e fondi sono arrotondati. Oggi è in disuso, ma da lei deriva la gas.'],
 ['p', 'Cambia anche il modo di dire il passo. Non in millimetri: si contano i <b>filetti in un pollice</b>, z.'],
 ['f', 'P = 25,4/z', [['P', 'passo in mm'], ['z', 'numero di filetti in un pollice'], ['25,4', 'un pollice, in mm']]],
 ['p', 'Nella Whitworth il nome è davvero il diametro esterno, in pollici: ½ W è 12,7 mm.'],
 ['h', 'La gas'],
 ['p', 'Stesso profilo a 55°, passi più <b>fini</b>, perché la parete di un tubo è sottile e un filetto profondo la bucherebbe. E il nome è <b>convenzionale</b>: si riferisce al diametro interno teorico del tubo.'],
 ['fig', figGas(), 'Tubo in sezione. Il nome viene dal foro, la filettatura sta fuori.'],
 ['es', 'le misure vere di G 1 (costruito)', 'La tabella di p. 33 dà 11 filetti per pollice e un diametro esterno di 33,249 mm. L’altezza del filetto è 0,640327·P.', [
  ['25,4/11 = 2,309', 'passo in mm'],
  ['0,640327 · 2,309 = 1,479', 'altezza del filetto'],
  ['33,249 − 2 · 1,479 = 30,291', 'diametro di nocciolo'],
  ['33,249 − 25,4 = 7,849', 'differenza fra esterno e pollice']],
  'Coincide con la tabella. Se al posto di 33,249 disegni 25,4 sbagli di quasi 8 mm.'],
 ['h', 'Chi fa la tenuta'],
 ['p', 'Dentro un tubo passa un fluido in pressione, e il filetto è una strada a spirale verso l’esterno. Va chiusa. Ci sono due idee, e portano a due norme diverse.'],
 ['fig', figCono(), 'Nel secondo caso avvitare vuol dire incuneare. La conicità vera è molto più piccola.'],
 ['ul', ['<b>Non a tenuta sul filetto</b>: vite e madrevite cilindriche. A chiudere è una guarnizione. UNI EN ISO 228-1, lettera <b>G</b>.', '<b>A tenuta sul filetto</b>: la vite è <b>conica</b>. Avvitandola si incastra sempre di più. UNI EN 10226, lettere <b>R</b>.']],
 ['p', 'La conicità è 1:16: ogni 16 mm di lunghezza il diametro cambia di 1 mm.'],
 ['es', 'quanto è conica davvero (costruito)', 'Tratto filettato lungo 24 mm.', [
  ['24/16 = 1,5', 'variazione del diametro, in mm'],
  ['1,5/2 = 0,75', 'variazione del raggio'],
  ['arctan(1/32) = 1,79', 'inclinazione di ogni lato, in gradi']],
  'Meno di due gradi per lato: a occhio non si vede. Per questo la sigla è l’unica cosa che distingue i due raccordi sul disegno.'],
 ['h', 'Leggere le sigle'],
 ['tab', ['Sigla', 'Che cos’è', 'Forma'], [['G ¾', 'interna, senza tenuta', 'cilindrica'], ['G ¾ A', 'esterna, senza tenuta, classe stretta', 'cilindrica'], ['G ¾ B', 'esterna, senza tenuta, classe larga', 'cilindrica'], ['R ¾', 'esterna, a tenuta', 'conica'], ['Rp ¾', 'interna, a tenuta', 'cilindrica'], ['Rc ¾', 'interna, a tenuta', 'conica']]],
 ['p', 'Due osservazioni che semplificano. La <b>A</b> e la <b>B</b> esistono solo per le esterne: le interne hanno una classe sola. E nella tenuta l’esterna è <b>sempre</b> conica, è l’interna che può essere dei due tipi.'],
 ['p', 'Per ricordare le due lettere piccole: <b>p</b> come parallela, <b>c</b> come conica. È un aiuto mio, funziona perché in inglese cilindrica si dice parallel.'],
 ['slide', 'A p. 39 c’è il confronto con le sigle vecchie: Gj e Gc. Se le trovi su un disegno di qualche anno fa, corrispondono a Rp e Rc, e Gc valeva anche per l’esterna conica, oggi R.'],
 ['idea', 'Davanti a una sigla con i pollici chiediti due cose: è un tubo? Allora il pollice è il foro. Chi chiude? Se è il filetto, la vite è conica.'],
 ['err', 'Convertire il pollice in millimetri e usarlo come diametro. Per la gas il diametro si legge <b>solo</b> dalla tabella.'],
 ['ricorda', ['55°, non 60°.', 'P = 25,4 diviso filetti per pollice.', 'Gas: il pollice è il foro del tubo.', 'G cilindrica, tiene la guarnizione.', 'R conica fuori; Rp e Rc dentro.']],
 ['prova', [['Una filettatura ha 14 filetti per pollice. Qual è il passo?', '25,4/14 = 1,81 mm.'], ['Trovi scritto «R ½» accanto a un foro. Che cosa non va?', 'R è l’esterna: per un foro deve essere Rp oppure Rc.'], ['Si può avvitare una metrica in una gas che ha quasi lo stesso diametro?', 'No: angolo e passo sono diversi, il filetto si rovina dopo pochi giri.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
