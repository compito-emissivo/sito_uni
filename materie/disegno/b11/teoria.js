/* Teoria del Blocco 11 di Disegno, parte 1 · complessivi: distinta, montaggio, sezione, errori. Fonte: slide 5, 6 e 8, Esercitazione 8, prove in itinere.
   Il gruppo usato come esempio (volantino su albero) e' costruito. */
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
/* pezzi della bulloneria visti di fianco, asse verticale in x. gambo: da y0 a y1, filettato da yt; r = mezzo diametro */
function gambo(x, y0, y1, yt, r, c) { var n = 0.8 * r, e = r - n; return lin([[x - r, y0], [x - r, y1 - e], [x - n, y1], [x + n, y1], [x + r, y1 - e], [x + r, y0]], 'g', c) + ln(x - r, y1 - e, x + r, y1 - e, 'g', c) + (yt === null ? '' : ln(x - r, yt, x + r, yt, 'g', c) + ln(x - n, yt, x - n, y1, 'f') + ln(x + n, yt, x + n, y1, 'f')); }
function esa(x, y, h, w, c) { return ret(x - w, y, 2 * w, h, 'g', c) + ln(x - w / 2, y, x - w / 2, y + h, 'g', c) + ln(x + w / 2, y, x + w / 2, y + h, 'g', c); }
/* piastra forata: due rettangoli tratteggiati ai lati del foro di mezzo diametro r */
function forata(x, y, h, r, w, sg) { return zona(rr(x - w, y, w - r, h), 8, sg) + zona(rr(x + r, y, w - r, h), 8, sg); }
/* foro cieco filettato sotto y: vite di raggio r fino a yv, filettatura fino a yf, preforo fino a yp */
function cieco(x, y, yv, yf, yp, r, w, yb, sg) {
 var n = 0.8 * r, Q = [[x - w, y], [x - r, y], [x - r, yv], [x - n, yv], [x - n, yp], [x, yp + n / Math.sqrt(3)], [x + n, yp], [x + n, yv], [x + r, yv], [x + r, y], [x + w, y], [x + w, yb], [x - w, yb]];
 return hat(Q, 8, sg) + lin([[x - r, y], [x - w, y], [x - w, yb], [x + w, yb], [x + w, y], [x + r, y]], 'g') + lin([[x - n, yv], [x - n, yp], [x, yp + n / Math.sqrt(3)], [x + n, yp], [x + n, yv]], 'g') + ln(x - n, yp, x + n, yp, 'g') + ln(x - r, yf, x + r, yf, 'g') + ln(x - r, yv - 6, x - r, yf, 'f') + ln(x + r, yv - 6, x + r, yf, 'f');
}
/* etichetta con linea fine fino al punto */
function et(x, y, t, px, py, c) { return ln(x - 4, y - 4, px, py, 'f', c) + s(x, y, t, { c: c, g: 13 }); }
/* gruppo di queste pagine: volantino su albero, linguetta, rosetta e dado. Asse orizzontale a y. m = true: capovolto sotto l'asse */
function mozzo(y, colore) {
 var S = [[108, y - 29], [108, y - 44], [138, y - 44], [138, y - 82], [176, y - 82], [176, y - 44], [210, y - 44], [210, y - 29]], G = [[108, y + 18], [108, y + 44], [138, y + 44], [138, y + 82], [176, y + 82], [176, y + 44], [210, y + 44], [210, y + 18]];
 return (colore ? D.area(S, C.s, 0.12) + D.area(G, C.s, 0.12) : '') + zona(S, 9) + zona(G, 9) + ln(108, y - 29, 108, y - 18, 'g') + ln(210, y - 29, 210, y - 18, 'g');
}
function albero(y) { return lin([[300, y - 28], [210, y - 28], [210, y + 28], [300, y + 28]], 'g') + ln(112, y - 18, 210, y - 18, 'g') + ln(112, y + 18, 210, y + 18, 'g') + ln(112, y - 18, 112, y + 18, 'g') + lin([[112, y - 13], [64, y - 13], [60, y - 10], [60, y + 10], [64, y + 13], [112, y + 13]], 'g') + ln(64, y - 13, 64, y + 13, 'g') + ln(60, y - 10, 104, y - 10, 'f') + ln(60, y + 10, 104, y + 10, 'f') + pp('M300 ' + (y - 28) + ' Q308 ' + (y - 14) + ' 300 ' + y + ' T300 ' + (y + 28), C.tx, 1.2) + ln(48, y, 316, y, 'a'); }
function cop(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="var(--bg)" stroke="none"/>'; }
function ling(y) { var R = [], i; for (i = 0; i <= 24; i++) R.push([198 - 76 * i / 24, y - 18 + 15 * Math.pow(Math.sin(Math.PI * i / 24), 0.45) + (i % 24 ? 1.2 * Math.sin(i * 1.4) : 0)]); return hat([[122, y - 18], [130, y - 18], [130, y - 10], [190, y - 10], [190, y - 18]].concat(R), 5, -1) + lin(R, 'f') + cop(130, y - 26, 60, 16) + ret(130, y - 26, 60, 16, 'g', C.p); }
function ros(y) { return cop(100, y - 34, 8, 68) + ret(100, y - 34, 8, 68, 'g'); }
function dadoO(y) { return cop(76, y - 26, 24, 52) + ret(76, y - 26, 24, 52, 'g') + ln(76, y - 13, 100, y - 13, 'g') + ln(76, y + 13, 100, y + 13, 'g'); }
function gruppo(y, col) { return mozzo(y, col) + albero(y) + ling(y) + ros(y) + dadoO(y); }

function pos(n, x, y, px, py) { return ln(x + (px > x ? 8 : px < x ? -8 : 0), y + 8, px, py, 'f') + '<circle cx="' + px + '" cy="' + py + '" r="2.4" fill="' + C.tx + '"/><circle cx="' + x + '" cy="' + y + '" r="11" fill="var(--bg)" stroke="' + C.rv + '" stroke-width="1.6"/>' + s(x, y + 5, n, { a: 'middle', b: 1, c: C.rv }); }
function figCompl() {
 return T.svg(330, 214, 'Complessivo in sezione con numeri di posizione: albero, volantino, linguetta, rosetta e dado.', gruppo(122, 0) + pos(1, 262, 20, 262, 108) + pos(2, 212, 20, 158, 60) + pos(3, 118, 20, 146, 104) + pos(4, 80, 20, 104, 94) + pos(5, 44, 20, 84, 102));
}
function figEsploso() {
 var y = 92;
 function f(x) { return T.freccia(x - 12, y + 62, x + 12, y + 62, C.rv); }
 return T.svg(340, 190, 'Pezzi in fila lungo l’asse nell’ordine di montaggio, dal dado all’albero.', ln(8, y, 334, y, 'a') + ret(16, y - 20, 18, 40, 'g') + ln(16, y - 10, 34, y - 10, 'g') + ln(16, y + 10, 34, y + 10, 'g') + ret(56, y - 26, 7, 52, 'g') + ret(88, y - 34, 56, 68, 'g') + ret(104, y - 56, 24, 112, 'g') + ln(88, y - 14, 144, y - 14, 't') + ln(88, y + 14, 144, y + 14, 't') + ret(212, y - 48, 40, 11, 'g', C.p) + lin([[330, y - 22], [280, y - 22], [280, y - 14], [196, y - 14], [196, y - 10], [166, y - 10], [166, y + 10], [196, y + 10], [196, y + 14], [280, y + 14], [280, y + 22], [330, y + 22]], 'g') + ln(280, y - 14, 280, y + 14, 'g') + ln(196, y - 10, 196, y + 10, 'g') + ln(212, y - 14, 212, y - 6, 't') + ln(212, y - 6, 252, y - 6, 't') + ln(252, y - 6, 252, y - 14, 't') + T.freccia(232, y - 34, 232, y - 17, C.rv) + s(262, y - 40, '1', { b: 1, c: C.rv }) + f(116) + s(116, y + 82, '2', { a: 'middle', b: 1, c: C.rv }) + f(60) + s(60, y + 82, '3', { a: 'middle', b: 1, c: C.rv }) + f(25) + s(25, y + 82, '4', { a: 'middle', b: 1, c: C.rv }) + s(250, y + 66, 'albero: fermo', { a: 'middle' }));
}
function figTratt() {
 function a(t, sb) { return T.svg(190, 176, t, zona([[20, 20], [170, 20], [170, 54], [20, 54]], 9) + zona([[20, 54], [170, 54], [170, 78], [20, 78]], sb ? 9 : 9, sb ? 1 : -1) + zona([[20, 78], [170, 78], [170, 120], [20, 120]], sb ? 9 : 5, 1) + s(95, 144, sb ? 'sembra uno solo' : 'tre pezzi', { a: 'middle', b: 1 }) + s(95, 164, sb ? 'stesso verso e passo' : 'verso o passo diverso', { a: 'middle', g: 13 })); }
 return [a('Tre pezzi a contatto con lo stesso tratteggio: sembrano uno solo.', 1), a('Tre pezzi a contatto distinti: cambia il verso, e per il terzo il passo.', 0)];
}
function figBianchi() { return T.svg(330, 206, 'Lo stesso gruppo: tratteggiato solo il volantino, con una piccola finestra nell’albero attorno alla linguetta.', gruppo(100, 1) + et(232, 28, 'tratteggiato', 170, 34, C.s) + et(256, 170, 'intero', 244, 116) + s(16, 180, 'intero') + ln(48, 166, 84, 118, 'f')); }
function figSede() {
 function a(t, lunga) {
  var y = 92, e = lunga ? 84 : 98, r0 = lunga ? 74 : 80, Q = [[90, 20], [170, 20], [170, y - 26], [90, y - 26]], q = Q.map(function (p) { return [p[0], 2 * y - p[1]]; });
  return T.svg(190, 206, t, zona(Q, 9) + zona(q, 9) + ln(e, y - 26, 170, y - 26, 'g') + ln(e, y + 26, 170, y + 26, 'g') + ln(e, y - 26, e, y + 26, 'g') + ln(24, y - 16, e, y - 16, 'g') + ln(24, y + 16, e, y + 16, 'g') + ret(r0, y - 48, 10, 96, 'g', C.p) + ret(r0 - 26, y - 34, 26, 68, 'g', C.p) + ln(14, y, 176, y, 'a') + T.freccia(20, y - 42, 44, y - 42, C.rv) + s(95, 184, lunga ? 'preme sull’albero' : 'preme sul mozzo', { a: 'middle', b: 1, c: lunga ? C.rv : C.ok }) + s(95, 202, lunga ? 'il mozzo balla' : 'il mozzo è stretto', { a: 'middle', g: 13 }));
 }
 return [a('Sede dell’albero troppo lunga: la rosetta tocca l’albero e fra rosetta e mozzo resta spazio.', 1), a('Sede più corta del mozzo: la rosetta tocca il mozzo e lo stringe.', 0)];
}
function figLing() {
 var x = 110, y = 128, r = 62, w = 21, b = y - 42, t = b - 36, c = t - 7, yr = y - Math.sqrt(r * r - w * w), o = [], i, a, Q = [[x - w, yr], [x - w, b], [x + w, b], [x + w, yr]], M = [[x - 96, 24], [x + 96, 24], [x + 96, y]];
 for (i = 0; i <= 40; i++) { a = Math.asin(w / r) + i / 40 * (2 * Math.PI - 2 * Math.asin(w / r)); o.push([x + r * Math.sin(a), y - r * Math.cos(a)]); }
 var alb = o.concat(Q), A = o.filter(function (p) { return p[1] <= y && p[0] > x; }).reverse(), B = o.filter(function (p) { return p[1] <= y && p[0] < x; }).reverse();
 M = M.concat(A, [[x + w, yr], [x + w, c], [x - w, c], [x - w, yr]], B, [[x - 96, y]]);
 return T.svg(340, 212, 'Sezione trasversale di albero, linguetta e mozzo: la linguetta tocca i fianchi, sopra resta un gioco.', hat(M, 9) + hat(alb, 9, -1) + lin([[x - 96, y], [x - 96, 24], [x + 96, 24], [x + 96, y]], 'g') + ce(x, y, r, 'g') + cop(x - w, c, 2 * w, b - c) + lin([[x - w, yr], [x - w, c], [x + w, c], [x + w, yr]], 'g') + ret(x - w, t, 2 * w, b - t, 'g', C.p) + ln(x, 14, x, 204, 'a') + ln(x - 106, y, x + 106, y, 'a') + et(224, 40, 'gioco sopra', x + 12, c + 4, C.rv) + et(224, 72, 'contatto', x + w, t + 14, C.p) + s(224, 90, 'sui fianchi', { c: C.p, g: 13 }) + et(224, 176, 'albero', x + 34, y + 26));
}

SITO.teoria('disegno', 'b11', D.V({
'd11': { filo: 'Un complessivo è il disegno di un gruppo montato. Non serve a costruire i pezzi: serve a capire come stanno insieme. In tutte le prove passate che abbiamo ce n’è uno, partendo dall’esploso. In queste pagine uso sempre lo stesso gruppo, un volantino montato su un albero, e lo guardo da sette lati: chi è chi, in che ordine si monta, che cosa si tratteggia, dove si sbaglia, come si blocca, come si torna al singolo pezzo e come si controlla che ci stia.' },
'd11-1': { domanda: 'A chi serve un disegno che non ti dice le misure dei pezzi?', pezzi: [
 ['p', 'Pensa al foglio di montaggio di un mobile. Non c’è scritto quanto è lunga ogni tavola: c’è una figura del mobile intero, con i <b>numeri</b>, e una lista delle parti. A chi monta basta quello. Il complessivo è la stessa cosa, fatta con le regole del disegno.'],
 ['tab', ['', 'Complessivo', 'Particolare'], [['mostra', 'il gruppo montato', 'un pezzo solo'], ['serve a', 'montare e capire', 'costruire'], ['quote', 'poche', 'tutte'], ['quanti', 'uno per gruppo', 'uno per pezzo non unificato']]],
 ['h', 'I numeri di posizione'],
 ['p', 'Ogni parte riceve un <b>numero</b>, scritto fuori dal disegno e collegato con una linea fine di richiamo che finisce <b>dentro</b> il pezzo con un punto.'],
 ['fig', figCompl(), 'Il gruppo di queste pagine. I numeri stanno in fila, fuori dai contorni.'],
 ['ul', ['Parti <b>uguali</b> hanno lo stesso numero. Quante sono lo dice la distinta.', 'Anche i pezzi <b>unificati</b> hanno il numero: pure loro vanno montati.', 'I numeri si allineano in orizzontale o in verticale, più grandi delle quote.', 'Le linee di richiamo non si incrociano e non sono parallele al tratteggio, altrimenti si perdono.']],
 ['h', 'La distinta'],
 ['p', 'Il numero da solo non dice niente. La <b>distinta</b> è la tabella che lo traduce. Sta sopra il riquadro delle iscrizioni, oppure su un foglio a parte.'],
 ['tab', ['Pos.', 'Denominazione', 'Q.tà', 'Materiale'], [['1', 'Albero', '1', 'C40'], ['2', 'Volantino', '1', 'EN-GJL-200'], ['3', 'Linguetta A 8 × 7 × 28', '1', 'C45'], ['4', 'Rosetta ISO 7089 - 16', '1', 'acciaio'], ['5', 'Dado M16 ISO 4032 - 8', '1', 'acciaio']]],
 ['p', 'Leggi la tabella e guarda dove cade la differenza. Albero e volantino hanno un <b>nome</b>: per farli serve un disegno di particolare. Linguetta, rosetta e dado hanno una <b>designazione</b>: si comprano, e il disegno non si fa.'],
 ['es', 'quanti numeri, quanti pezzi, quanti disegni (costruito)', 'Un coperchio è fissato a una scatola con 8 viti uguali e 8 rosette, più una guarnizione.', [
  ['1 + 1 + 1 + 1 + 1 = 5', 'numeri: scatola, coperchio, guarnizione, vite, rosetta'],
  ['1 + 1 + 1 + 8 + 8 = 19', 'pezzi in tutto'],
  ['5 − 2 = 3', 'disegni di particolare: viti e rosette sono unificate']],
  'Tre conti diversi sullo stesso gruppo. Se confondi numeri e pezzi, la distinta non torna.'],
 ['h', 'Le poche quote ammesse'],
 ['p', 'Quali misure servono a chi monta o installa? <b>Ingombro</b>: ci sta nella macchina? <b>Posizione</b> e attacco: a che distanza sono i fori per fissarlo? A volte la <b>corsa</b> di una parte mobile. Il resto no.'],
 ['p', 'Il motivo non è l’eleganza. Se il diametro dell’albero è scritto sia nel particolare sia nel complessivo, e un giorno lo cambi in uno solo, hai due documenti che si <b>contraddicono</b>. Ogni misura deve vivere in un posto solo.'],
 ['slide', 'A p. 52 e 53 della slide 6 la regola è scritta per la quotatura in generale: quotare i particolari dentro il complessivo è sconsigliato. Se il testo d’esame chiede una quota precisa, naturalmente la metti.'],
 ['idea', 'Il complessivo risponde a «dove va?». Il particolare risponde a «come è fatto?».'],
 ['err', 'Mettere sei numeri per sei viti uguali. Il numero indica il <b>tipo</b> di pezzo, non l’esemplare.'],
 ['ricorda', ['Complessivo per montare, particolare per costruire.', 'Un numero per tipo di pezzo.', 'La distinta traduce i numeri.', 'Unificati: designazione, niente disegno.', 'Quote: ingombro e posizione.']],
 ['prova', [['Nel gruppo della figura aggiungi una seconda rosetta uguale. Cambiano i numeri?', 'No: cambia la quantità della posizione 4, da 1 a 2.'], ['Il volantino si può togliere dai disegni di particolare?', 'No: non è unificato, qualcuno deve costruirlo.'], ['Una linea di richiamo finisce sul bordo fra due pezzi. Che problema c’è?', 'Non si sa quale dei due indica: deve finire dentro.']]]
] },

'd11-2': { domanda: 'Come passi da un esploso a un disegno montato senza perderti?', pezzi: [
 ['p', 'L’esploso è una foto dell’attimo prima del montaggio: tutti i pezzi in aria, ognuno sulla sua strada. Il complessivo è l’attimo <b>dopo</b>. In mezzo c’è un film, e il segreto è girarlo nella testa <b>prima</b> di prendere la matita.'],
 ['h', 'Prima domanda: che cosa fa?'],
 ['p', 'Non partire dalle misure. Chiediti che cosa <b>gira</b>, che cosa sta <b>fermo</b> e chi tiene chi. Nel nostro gruppo: il volantino e l’albero devono girare insieme, e il volantino non deve sfilarsi. Ogni pezzo piccolo risponde a uno di questi bisogni.'],
 ['tab', ['Pezzo', 'Perché c’è'], [['linguetta', 'fa girare insieme albero e volantino'], ['spallamento dell’albero', 'ferma il volantino da un lato'], ['dado', 'lo ferma dall’altro'], ['rosetta', 'porta la forza del dado sul mozzo']]],
 ['p', 'Se di un pezzo non sai dire perché c’è, non hai ancora capito il gruppo. Fermati lì: è il punto dove poi sbaglierai il disegno.'],
 ['h', 'Seconda domanda: in che ordine?'],
 ['fig', figEsploso(), 'L’albero sta fermo. Prima la linguetta dall’alto, poi gli altri tre lungo l’asse.'],
 ['p', 'L’ordine non è una formalità. La linguetta sta in una cava <b>chiusa</b> sull’albero: ci entra solo dall’alto, quindi prima del volantino. Il volantino invece ha la cava <b>aperta</b> da parte a parte, e può scorrere sopra la linguetta già montata.'],
 ['p', 'Ne viene una regola che vale per tutti gli alberi: da ogni lato i diametri devono <b>calare</b> andando verso l’estremità. Altrimenti un pezzo non passa.'],
 ['es', 'il pezzo passa? (costruito)', 'Albero del volantino: spallamento ⌀36, sede ⌀24, estremità M16. Il volantino ha foro ⌀24, la rosetta foro ⌀17, il dado M16. Tutto si infila dalla parte del filetto.', [
  ['24 − 16 = 8', 'gioco del volantino sul filetto: passa'],
  ['24 − 24 = 0', 'nominale sulla sede: si accoppia lì'],
  ['36 − 24 = 12', 'lo spallamento sporge: qui si ferma'],
  ['17 − 16 = 1', 'gioco della rosetta: passa'],
  ['24 − 17 = 7', 'la rosetta non supera la sede']],
  'Ogni pezzo incontra diametri crescenti e si ferma al suo posto.'],
 ['h', 'Dal film al foglio'],
 ['passi', 'L’ordine con cui disegnare', [
  ['Scegli la vista: una <b>sezione</b> che passa per l’asse principale.', 'Mostra in un colpo solo tutti gli accoppiamenti.'],
  ['Traccia gli <b>assi</b>.', 'Tutto si misura da lì.'],
  ['Disegna leggero il pezzo che riceve gli altri: l’albero.', 'È il riferimento, e non si seziona.'],
  ['Aggiungi i pezzi nell’<b>ordine di montaggio</b>, ciascuno appoggiato al precedente.', 'La posizione viene dal contatto, non da una quota.'],
  ['Aggiungi quello che l’esploso non mostra: cave, filetti, giochi.', 'Nell’esploso sono nascosti o troppo piccoli.'],
  ['Cancella ciò che è coperto, ripassa, tratteggia per ultimo.', 'Il tratteggio non si corregge: prima il contorno deve essere giusto.']]],
 ['p', 'Il quarto passo è quello che fa risparmiare più tempo. Il volantino sta contro lo <b>spallamento</b>: non serve sapere a quanti millimetri dal bordo del foglio. Se un pezzo non tocca niente, chiediti se manca qualcosa.'],
 ['h', 'Terza domanda: si smonta?'],
 ['p', 'Alla fine fai girare il film al <b>contrario</b>. Tolto il dado, escono rosetta, volantino e linguetta? C’è posto per la chiave? Se il film si inceppa, il disegno è sbagliato anche se sembra bello.'],
 ['idea', 'Disegna nell’ordine in cui monteresti. Ogni pezzo nuovo si appoggia a uno che c’è già.'],
 ['err', 'Partire dal volantino perché è il più grande e poi farci stare dentro l’albero. Alla fine le lunghezze non tornano.'],
 ['ricorda', ['Prima la funzione, poi l’ordine, poi il foglio.', 'Linguetta nell’albero, poi il mozzo.', 'I diametri calano verso l’estremità.', 'La posizione viene dai contatti.', 'Controllo finale: il film al contrario.']],
 ['prova', [['Un anello elastico va in una gola a metà sede. Il volantino si può montare dopo?', 'No, l’anello gli sbarra la strada: va messo prima il volantino.'], ['Il filetto è più grande della sede. Che cosa succede?', 'Il volantino non passa sul filetto e non arriva mai alla sede.'], ['Dopo il montaggio la rosetta non tocca nulla. Che cosa significa?', 'O manca un pezzo o una lunghezza è sbagliata.']]]
] },

'd11-3': { domanda: 'Se tagli tutto a metà, perché certi pezzi restano bianchi?', pezzi: [
 ['p', 'Immagina una sega che taglia il gruppo da cima a fondo. Taglierebbe anche dado e albero. Eppure nel disegno restano interi. È una <b>convenzione</b>, e ha un motivo: un dado tagliato mostra quello che sai già. Un dado intero si <b>riconosce</b> subito.'],
 ['h', 'Chi resta intero'],
 ['ul', ['viti, dadi, rosette;', 'alberi, perni e aste <b>pieni</b>;', 'linguette, chiavette, spine;', 'sfere e rulli dei cuscinetti;', 'nervature e razze, se il taglio corre nel loro piano.']],
 ['p', 'Il filo comune: sono pezzi pieni, tagliati <b>per il lungo</b>. Se il piano li taglia di traverso la convenzione non vale più, e si tratteggiano come tutti.'],
 ['fig', figBianchi(), 'Di cinque pezzi se ne tratteggia uno solo. L’albero ha una finestra dove c’è la linguetta.'],
 ['h', 'La finestra nell’albero'],
 ['p', 'Problema: l’albero è intero, ma dentro ha la cava con la linguetta, e quella va <b>mostrata</b>. Si fa una <b>sezione parziale</b>: si rompe l’albero solo lì attorno, si chiude la zona con una linea fine a mano libera, si tratteggia quel pezzetto. La linguetta resta bianca.'],
 ['h', 'Chi si tratteggia, e come'],
 ['p', 'Il tratteggio dice <b>di chi è</b> la superficie tagliata. Due regole bastano.'],
 ['ul', ['<b>Stesso pezzo, stesso tratteggio</b>, in tutte le zone, anche lontane. Il volantino è tagliato sopra e sotto l’asse: stesso verso e stesso passo.', '<b>Pezzi diversi a contatto, tratteggio diverso</b>: cambia il verso. Se sono tre, il terzo cambia il passo.']],
 ['fig', figTratt(), 'Stessi contorni. Cambia solo il tratteggio, e cambia quello che capisci.'],
 ['p', 'Il passo si sceglie anche in base alla <b>grandezza</b>: fitto nei pezzi piccoli, largo in quelli grandi. Le zone molto sottili, come una guarnizione, si possono annerire.'],
 ['h', 'Contatto o gioco'],
 ['p', 'Ultima convenzione, la più importante per chi legge. Due superfici che si <b>toccano</b> sono una linea sola. Due superfici con <b>gioco</b> sono due linee, anche se la distanza vera è mezzo millimetro.'],
 ['es', 'quanto è mezzo millimetro sul foglio (costruito)', 'Una vite M10 in un foro passante da 11, disegno in scala 1:1. Linea grossa da 0,5 mm.', [
  ['(11 − 10)/2 = 0,5', 'distanza vera fra gambo e foro, per lato'],
  ['0,5 − 0,5 = 0', 'bianco che resta fra le due linee grosse, da centro a centro']],
  'In scala esatta le due linee si fondono. Quindi si <b>allarga</b> un po’ il gioco sul disegno. Non è un errore: la misura la dice la quota, il disegno deve dire che il gioco c’è.'],
 ['h', 'In che ordine decidere'],
 ['passi', 'Per ogni zona tagliata', [
  ['È vite, dado, rosetta, linguetta, perno o albero pieno?', 'Se sì, resta bianca e hai finito.'],
  ['Di quale pezzo è?', 'Prendi il numero di posizione.'],
  ['Quel pezzo ha già un tratteggio altrove?', 'Se sì, usa lo stesso.'],
  ['Chi tocca?', 'Scegli verso o passo diverso da tutti i vicini.']]],
 ['idea', 'Il tratteggio è il colore di un disegno in bianco e nero: un colore per pezzo, mai lo stesso fra vicini.'],
 ['err', 'Cambiare verso fra sopra e sotto l’asse «per simmetria». Chi legge vede due pezzi diversi.'],
 ['ricorda', ['Pieni e per il lungo: interi.', 'Cava nell’albero: sezione parziale.', 'Stesso pezzo, stesso tratteggio ovunque.', 'Vicini: verso o passo diverso.', 'Contatto una linea, gioco due.']],
 ['prova', [['Un albero cavo, cioè un tubo, si tratteggia?', 'Sì: non è pieno, e il taglio mostra lo spessore.'], ['Il piano taglia una vite di traverso. Bianca o tratteggiata?', 'Tratteggiata: la convenzione vale per il taglio lungo l’asse.'], ['Due pezzi dello stesso materiale si toccano. Possono avere lo stesso tratteggio?', 'No: il tratteggio distingue i pezzi, non i materiali.']]]
] },

'd11-4': { domanda: 'Come fa un disegno pulito a descrivere un gruppo che non funziona?', pezzi: [
 ['p', 'Un disegno può essere ordinato, ben tratteggiato, e descrivere una cosa che non sta insieme. Le linee sono giuste, è la <b>meccanica</b> che manca. Gli errori di questo tipo sono pochi e sempre gli stessi. Impararli vuol dire sapere dove guardare.'],
 ['h', 'Errore uno: la sede troppo lunga'],
 ['p', 'Il dado spinge la rosetta. La rosetta su che cosa si appoggia? Se il primo ostacolo che trova è il gradino dell’<b>albero</b>, la forza torna nell’albero e il volantino resta libero.'],
 ['fig', figSede(), 'Cambia di poco una lunghezza. Dove il mozzo balla, fra rosetta e mozzo resta aria.'],
 ['p', 'La sede deve essere un po’ <b>più corta</b> del mozzo. Così la rosetta incontra il mozzo per prima.'],
 ['es', 'quanto più corta (costruito)', 'Mozzo lungo 36, sede lunga 35. Tolleranza di 0,2 mm in più o in meno su tutte e due.', [
  ['36 − 35 = 1', 'margine nominale, in mm'],
  ['35,8 − 35,2 = 0,6', 'caso peggiore: mozzo corto e sede lunga'],
  ['36,2 − 34,8 = 1,4', 'caso opposto']],
  'Il margine resta positivo in ogni caso. Con 36 e 36 metà dei gruppi, più o meno, non stringerebbe.'],
 ['h', 'Errore due: la linguetta che tocca ovunque'],
 ['fig', figLing(), 'Taglio di traverso. Per chiarezza il gioco è ingrandito.'],
 ['p', 'La linguetta lavora con i <b>fianchi</b>: sono loro a spingere quando l’albero gira. Sotto appoggia sul fondo della cava. Sopra deve restare <b>aria</b>, altrimenti il mozzo si appoggia sulla linguetta invece che sull’albero, e non è più centrato. O non entra proprio.'],
 ['es', 'il gioco sopra la linguetta', 'Albero ⌀24, linguetta 8 × 7. Cava profonda 4 nell’albero e 3,3 nel mozzo.', [
  ['4 + 3,3 = 7,3', 'spazio disponibile in altezza'],
  ['7,3 − 7 = 0,3', 'gioco sopra la linguetta, in mm']],
  'Tre decimi, che sul foglio vanno disegnati un po’ più grandi: servono due linee.'],
 ['h', 'Errore tre: i fori delle viti'],
 ['ul', ['Foro <b>stretto</b> nel pezzo che deve scorrere: ci vuole gioco, quindi due linee.', 'Foro <b>filettato</b> dove doveva essere liscio: la vite non stringe.', 'Vite che arriva <b>in fondo</b> al filetto: la testa non appoggia.', 'Filetto che arriva in fondo al foro: il maschio non può farlo.', 'Fondo <b>piatto</b>: il trapano lascia un cono.']],
 ['p', 'Le profondità vanno sempre in quest’ordine: prima finisce la <b>vite</b>, poi il <b>filetto</b>, poi il <b>foro</b>.'],
 ['h', 'Errore quattro: ci si dimentica di qualcuno'],
 ['p', 'Per ogni pezzo chiediti che cosa gli impedisce di muoversi in <b>due versi</b> lungo l’asse e di <b>girare</b>. Tre domande. Se una non ha risposta e il pezzo non deve muoversi, manca qualcosa.'],
 ['tab', ['Volantino', 'Chi lo impedisce'], [['verso lo spallamento', 'lo spallamento'], ['verso il dado', 'rosetta e dado'], ['rotazione sull’albero', 'la linguetta']]],
 ['p', 'Anche il contrario è un errore: un pezzo che <b>deve</b> girare, come una ruota folle, e che invece hai stretto fra due facce. Lì il gioco va lasciato.'],
 ['h', 'Il controllo in un minuto'],
 ['passi', 'Segui la forza del dado', [
  ['Il dado preme sulla rosetta.', 'Si toccano?'],
  ['La rosetta preme sul mozzo.', 'O tocca prima qualcos’altro?'],
  ['Il mozzo preme sullo spallamento.', 'C’è contatto, o un raccordo lo tiene lontano?'],
  ['Lo spallamento tira l’albero, che tira il filetto.', 'Il cerchio è chiuso: il gruppo è stretto.']]],
 ['idea', 'La forza del serraggio deve fare un giro chiuso passando per i pezzi che vuoi stringere. Seguila con il dito.'],
 ['err', 'Fare tutto a filo perché «viene più bello». Superfici che devono premere e superfici a filo sono due cose diverse: a filo vuol dire che non si sa chi tocca.'],
 ['ricorda', ['Sede più corta del mozzo.', 'Linguetta: fianchi a contatto, aria sopra.', 'Vite, poi filetto, poi foro.', 'Ogni pezzo: due versi e una rotazione.', 'Segui la forza in un giro chiuso.']],
 ['prova', [['Mozzo da 36, sede da 37. Che cosa vedi stringendo?', 'La rosetta si ferma sull’albero e il volantino può scorrere di 1 mm.'], ['La linguetta tocca sopra. Che cosa si nota montando?', 'Il mozzo entra forzato, oppure resta fuori asse.'], ['Nello spallamento c’è un raccordo di raggio 2 e il mozzo ha lo spigolo vivo. Che cosa succede?', 'Il mozzo appoggia sul raccordo e non sulla faccia: serve uno smusso più grande sul foro.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
