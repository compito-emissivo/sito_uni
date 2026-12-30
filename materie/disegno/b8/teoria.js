/* Teoria del Blocco 8 di Disegno, parte 1 · quotatura funzionale e tecnologica, famiglie di lavorazioni.
   Fonte: slide 6 (DTI_MEC_6), p. 67-90, e slide 9 (DTI_MEC_9), p. 2. Gli esempi "(costruito)" non vengono dalle slide. */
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

function figFunz() {
 var k = 2.4, x = 58, a = x + 22 * k, b = a + 36 * k, e = x + 84 * k, m = (a + b) / 2;
 return T.svg(330, 262, 'Cursore a T sopra una base con cava. Le due larghezze da 36 sono funzionali; 22 e 84 non lo sono; il 26 è ausiliario.', zona([[m - 72, 20], [m + 72, 20], [m + 72, 44], [b, 44], [b, 74], [a, 74], [a, 44], [m - 72, 44]], 8) + qo(a, b, 98, 74, 'F 36', C.ok) + zona([[x, 156], [a, 156], [a, 184], [b, 184], [b, 156], [e, 156], [e, 216], [x, 216]], 8, -1) + qo(a, b, 138, 156, 'F 36', C.ok) + qo(x, a, 138, 156, 'NF 22') + qo(b, e, 138, 156, '(26)', C.mu) + qo(x, e, 242, 216, 'NF 84') + s(m + 80, 37, 'cursore', { b: 1 }) + s(e + 10, 200, 'base', { b: 1 }));
}
function figCiclo() {
 var x = 30, y = 66, m = ret(12, y - 34, 18, 68, 'g', C.s) + hat(rr(12, y - 34, 18, 68), 7);
 function q(t, d) { return T.svg(190, 150, t, m + d); }
 return [
  q('Tornitura del primo gradino, lungo 74 dalla faccia libera.', alb(x, y, [[56, 22.5], [74, 17]], 1, 1.1) + ute(x + 56, y + 19) + T.freccia(x + 104, y + 38, x + 72, y + 38, C.rv) + qh(x + 56, y - 25, x + 130, y - 19, 24, '74') + s(95, 142, '1. gradino da 74', { a: 'middle' })),
  q('Tornitura del secondo gradino, lungo 31 dalla stessa faccia.', alb(x, y, [[56, 22.5], [43, 17], [31, 13]], 1, 1.1) + ute(x + 99, y + 15) + T.freccia(x + 142, y + 34, x + 112, y + 34, C.rv) + qh(x + 99, y - 19, x + 130, y - 15, 24, '31') + s(95, 142, '2. gradino da 31', { a: 'middle' })),
  q('Gola scavata con un utensile stretto che avanza verso l’asse.', alb(x, y, [[56, 22.5], [43, 17], [4, 11], [27, 13]], 1, 1.1) + ret(x + 99, y + 14, 4, 28, 'g', C.rv) + T.freccia(x + 118, y + 46, x + 118, y + 24, C.rv) + ln(x + 101, y - 13, x + 88, 26, 'f', C.p) + s(x + 60, 20, '4 × ⌀22', { g: 13, c: C.p }) + s(95, 142, '3. gola', { a: 'middle' })),
  q('Smusso finale sullo spigolo dell’estremità.', alb(x, y, [[56, 22.5], [43, 17], [4, 11], [24, 13]], 1, 1.1) + ln(x + 127, y - 14.3, x + 130, y - 11.3, 'g') + ln(x + 130, y - 11.3, x + 130, y + 11.3, 'g') + ln(x + 130, y + 11.3, x + 127, y + 14.3, 'g') + ute(x + 129, y + 14) + ln(x + 129, y - 13, x + 112, 26, 'f', C.p) + s(x + 86, 20, '2 × 45°', { g: 13, c: C.p }) + s(95, 142, '4. smusso', { a: 'middle' }))];
}
function figAlbero() {
 var k = 1.9, x = 42, y = 74, e = x + 130 * k, h = e - 74 * k, i = e - 31 * k;
 return T.svg(330, 206, 'Albero finito: 31, 74 e 130 partono tutte dalla stessa faccia, quella da cui avanza l’utensile.', alb(x, y, [[56, 22.5], [43, 17], [4, 11], [24.4, 13]], k, 1.5) + ln(e - 5, y - 19.5, e, y - 15, 'g') + ln(e, y - 15, e, y + 15, 'g') + ln(e, y + 15, e - 5, y + 19.5, 'g') + qh(i, y + 25.5, e, y + 15, 130, '31') + qh(h, y + 33.7, e, y + 58, 156, '74') + qh(x, y + 33.7, e, y + 84, 182, '130') + ln(i + 4, y - 17, i - 10, 24, 'f', C.p) + s(i - 14, 20, '4 × ⌀22', { a: 'end', g: 13, c: C.p }) + ln(e - 2, y - 17, e - 6, 32, 'f', C.p) + s(e + 6, 26, '2 × 45°', { a: 'middle', g: 13, c: C.p }));
}
function figCollare() {
 var x = 30, y = 56, k = 1.4;
 return [T.svg(190, 176, 'Albero con collare: a da una faccia, b dall’altra, più la lunghezza totale. Il collare resta ricavato.', alb(x, y, [[30, 13], [16, 26], [46, 13]], k, 1) + qh(x, y + 13, x + 30 * k, y + 26, 106, 'a') + qh(x + 46 * k, y + 26, x + 92 * k, y + 13, 106, 'b') + qh(x, y + 55, x + 92 * k, y + 55, 132, 'totale') + s(95, 166, 'collare: resta', { a: 'middle', b: 1 })), T.svg(190, 176, 'Albero con gola larga: a posiziona la gola, b è la sua larghezza, più la lunghezza totale.', alb(x, y, [[30, 26], [16, 13], [46, 26]], k, 1) + qh(x, y + 26, x + 30 * k, y + 26, 106, 'a') + qh(x + 30 * k, y + 26, x + 46 * k, y + 26, 106, 'b') + qh(x, y + 55, x + 92 * k, y + 26, 132, 'totale') + s(95, 166, 'gola: si toglie', { a: 'middle', b: 1 }))];
}
function figForo() {
 var P = [[70, 34], [119, 34], [119, 78], [131, 78], [131, 138], [145, 146.1], [159, 138], [159, 78], [171, 78], [171, 34], [220, 34], [220, 170], [70, 170]];
 return T.svg(330, 190, 'Foro cieco allargato all’imbocco, in sezione: 22 e 52 partono dalla faccia di ingresso; il cono del fondo non è quotato.', zona(P, 8) + ln(119, 34, 171, 34, 'g') + ln(131, 78, 159, 78, 'g') + ln(131, 138, 159, 138, 'g') + ln(145, 24, 145, 156, 'a') + ln(223, 34, 281, 34, 'f', C.p) + ln(174, 78, 251, 78, 'f', C.p) + ln(162, 138, 281, 138, 'f', C.p) + T.freccia(246, 56, 246, 34, C.p) + T.freccia(246, 56, 246, 78, C.p) + T.freccia(276, 86, 276, 34, C.p) + T.freccia(276, 86, 276, 138, C.p) + s(251, 61, '22', { g: 13, c: C.p }) + s(284, 92, '52', { g: 13, c: C.p }));
}
function figPos() {
 var k = 2.2, x = 44, y = 62, f = function (v) { return x + v * k; };
 return T.svg(330, 214, 'Piastra con due fori e una scanalatura: i fori sono quotati sugli assi, la scanalatura da un fianco e con la larghezza.', ret(x, y, 110 * k, 60, 'g') + ce(f(17), y + 30, 11, 'g') + ce(f(93), y + 30, 11, 'g') + ln(f(17), y - 4, f(17), y + 64, 'a') + ln(f(93), y - 4, f(93), y + 64, 'a') + ln(x - 6, y + 30, f(110) + 6, y + 30, 'a') + ln(f(43), y, f(43), y + 60, 'g') + ln(f(67), y, f(67), y + 60, 'g') + qo(f(17), f(93), 36, y, '76') + qo(x, f(17), 146, y + 60, '17') + qo(f(43), f(67), 146, y + 60, '24') + qh(x, 148, f(43), 148, 172, '43') + qh(x, 174, f(110), y + 60, 198, '110'));
}
function figBordo() {
 var P = ret(35, 44, 120, 56, 'g') + ce(80, 72, 14, 'g') + ln(80, 52, 80, 100, 'a') + ln(60, 72, 100, 72, 'a');
 return [T.svg(190, 160, 'Foro quotato sull’asse: corretto.', P + qo(35, 80, 124, 100, '20') + s(95, 150, 'corretto', { a: 'middle', b: 1, c: C.ok })), T.svg(190, 160, 'Foro quotato dal bordo del cerchio: sbagliato.', P + qh(35, 100, 66, 74, 124, '14', C.rv) + s(95, 150, 'sbagliato', { a: 'middle', b: 1, c: C.rv }))];
}
function figGrezzo() {
 var x = 22, y = 58, S = [[30, 30], [90, 12]], c = function (P) { return hat(P, 6) + P.map(function (p, i) { var q = P[(i + 1) % P.length]; return ln(p[0], p[1], q[0], q[1], 'f', C.rv); }).join(''); };
 var t = S;
 return [T.svg(190, 144, 'Perno con testa ricavato da una barra: la parte tratteggiata diventa truciolo.', c(rr(x + 36, y - 30, 108, 18)) + c(rr(x + 36, y + 12, 108, 18)) + alb(x, y, t, 1.2, 1) + s(95, 118, 'dalla barra', { a: 'middle', b: 1 }) + s(95, 136, 'molto truciolo', { a: 'middle', c: C.rv })), T.svg(190, 144, 'Lo stesso perno da un grezzo stampato: resta da togliere solo un velo.', c(rr(x + 41, y - 17, 107, 5)) + c(rr(x + 41, y + 12, 107, 5)) + c(rr(x - 4, y - 35, 45, 5)) + c(rr(x - 4, y + 30, 45, 5)) + alb(x, y, t, 1.2, 1) + s(95, 118, 'da grezzo stampato', { a: 'middle', b: 1 }) + s(95, 136, 'poco truciolo', { a: 'middle', c: C.ok }))];
}

SITO.teoria('disegno', 'b8', D.V({
'd8': { filo: 'Nel blocco sulle quote hai imparato a scriverle in modo leggibile. Resta la domanda più difficile: fra tutte le quote possibili, quali? Le risposte sono due. La prima viene dal funzionamento: ci sono misure che decidono se il pezzo lavora. La seconda viene dall’officina: le altre misure si danno come le usa chi taglia il metallo. Quando le due si contraddicono, vince il funzionamento.' },
'd8-1': { domanda: 'Quale misura, se è sbagliata, ferma la macchina?', pezzi: [
 ['p', 'Pensa a un cassetto. Se il mobile è due millimetri più largo del previsto non se ne accorge nessuno. Se è due millimetri più stretto il <b>vano</b>, il cassetto non entra. Le due misure hanno lo stesso errore, ma una conta e l’altra no.'],
 ['p', 'Una quota che decide se il pezzo funziona si chiama <b>funzionale</b>, e si segna F. Quasi sempre unisce due superfici, o due assi, che lavorano con un <b>altro pezzo</b>.'],
 ['tab', ['Sigla', 'Nome', 'Che cosa fa'], [['F', 'funzionale', 'serve al funzionamento'], ['NF', 'non funzionale', 'serve a costruire il pezzo'], ['(Aux)', 'ausiliaria', 'si ricava, solo per informare']]],
 ['h', 'Come la trovi'],
 ['p', 'Non si vede dal pezzo da solo. Devi guardare il <b>complessivo</b> e chiederti chi tocca chi. Tre domande bastano quasi sempre:'],
 ['ul', ['Quali superfici di questo pezzo <b>toccano</b> un altro pezzo?', 'Quale distanza fra loro decide se si montano, o con quanto gioco?', 'Nell’altro pezzo c’è la misura <b>gemella</b>?']],
 ['p', 'La terza è un ottimo controllo. Le quote funzionali vanno a coppie: cava e cursore, interasse dei fori nel coperchio e nella base, sede e mozzo.'],
 ['fig', figFunz(), 'Il 36 compare in tutti e due i pezzi: è la coppia funzionale. Il 26 si ricava, quindi sta tra parentesi.'],
 ['h', 'La regola: mai ricavarla'],
 ['p', 'Le slide la scrivono in rosso: una quota funzionale <b>non si deve ricavare da altre quote</b>. Va scritta direttamente. Il motivo sono gli errori: ogni misura realizzata ha un po’ di scarto, e una differenza li somma tutti e due.'],
 ['es', 'il cursore che non entra (costruito)', 'Cava nominale 36, cursore 35,8. Ogni quota scritta può sbagliare di 0,1 mm.', [
  ['35,9 − 35,9 = 0', 'cava quotata direttamente, caso peggiore: cava minima e cursore massimo; entra appena'],
  ['36,1 − 35,7 = 0,4', 'caso opposto: gioco massimo'],
  ['57,9 − 22,1 = 35,8', 'cava ricavata da 58 e 22, caso peggiore: più stretta di prima'],
  ['35,8 − 35,9 = −0,1', 'gioco negativo: il cursore non entra']],
  'Stessi scarti in officina, stesso pezzo. Cambia solo dove hai messo la quota, e nel secondo caso qualche coppia non si monta.'],
 ['p', 'Nota che il 58 e il 22 possono essere perfettamente in regola. Nessuno in officina ha sbagliato. Ha sbagliato chi ha disegnato.'],
 ['h', 'In che ordine si quota'],
 ['passi', 'Dalla più importante alla più comoda', [
  ['Le <b>funzionali</b>.', 'Sono le uniche obbligate: le decide il complessivo.'],
  ['Le <b>non funzionali</b>, seguendo la tecnologia.', 'Qui sei libero, e allora scegli quelle comode per chi lavora.'],
  ['Quelle che <b>mancano</b>, di solito gli ingombri.', 'Servono a comprare il materiale e a chiudere la geometria.'],
  ['Cerca le catene <b>chiuse</b>.', 'Se una quota si ricava dalle altre, toglila o mettila tra parentesi. Mai quella funzionale.']]],
 ['p', 'L’ultimo passo è mio, nelle slide i punti sono tre. Però è quello che scopre l’errore più comune: aggiungi l’ingombro alla fine e, senza accorgertene, la catena si chiude.'],
 ['p', 'Nella figura è successo proprio questo. Con 22, 36 e 84 il pezzo è definito. Il 26 sarebbe la quarta quota di una catena da tre: o sparisce, o va tra parentesi.'],
 ['idea', 'Immagina di allungare di un millimetro una sola parte del pezzo. Se la macchina va ancora, quella misura non è funzionale. Se si blocca o balla, lo è.'],
 ['err', 'Credere che funzionale voglia dire grande, o importante per la resistenza. La lunghezza totale è spesso la misura più vistosa e quella che conta di meno.'],
 ['ricorda', ['Funzionale: decide se il pezzo lavora.', 'Si trova nel complessivo, e di solito ha una gemella.', 'Si scrive direttamente, mai per differenza.', 'Ordine: funzionali, tecnologiche, ingombri.', 'La quota di troppo va tra parentesi, mai la F.']],
 ['prova', [['Un perno deve entrare in un foro. Quali sono le due quote gemelle?', 'I due diametri: quello del perno e quello del foro.'], ['Perché l’altezza del dente del cursore può essere funzionale?', 'Se fosse più alta della profondità della cava, il cursore appoggerebbe sul fondo e non sui piani previsti.'], ['Una quota ausiliaria è sbagliata sul pezzo. Lo scarti?', 'No, non se ne può pretendere il rispetto: contano le quote da cui si ricava.']]]
] },

'd8-2': { domanda: 'Che numero vuole leggere chi sta al tornio?', pezzi: [
 ['p', 'Una ricetta che dice «cuoci finché mancano 12 minuti alle otto» è esatta e insopportabile. Vuoi leggere «cuoci 25 minuti». La quotatura <b>tecnologica</b> è questo: dare le misure nella forma in cui servono a chi lavora, senza fargli fare conti.'],
 ['p', 'Per farlo bisogna sapere <b>come nasce</b> il pezzo. Non serve essere tornitori: bastano poche lavorazioni, in ordine.'],
 ['h', 'Il pezzo che nasce'],
 ['p', 'Il cilindro grezzo è stretto da un lato nel mandrino. Si spiana la <b>faccia libera</b>, e quella diventa lo zero: l’utensile parte da lì e avanza. Ogni lunghezza è una corsa, e si misura dallo zero.'],
 ['fig', figCiclo(), 'Lo stesso albero in quattro momenti. Tutte le lunghezze partono dalla faccia libera.'],
 ['p', 'Le quote del disegno finito sono le stesse quattro. Ognuna corrisponde a un gesto.'],
 ['fig', figAlbero(), 'Solo le lunghezze: 31 e 74 dalla faccia lavorata, 130 la totale. I diametri si aggiungono a parte.'],
 ['es', 'che cosa succede in serie (costruito)', 'Albero lungo 130 con gradini a 31 e 74 dalla faccia. Se lo quoti in fila devi scrivere i tratti.', [
  ['74 − 31 = 43', 'il tratto di mezzo'],
  ['130 − 74 = 56', 'il tratto rimasto grezzo'],
  ['31 + 43 = 74', 'il conto che chi lavora deve rifare per impostare la corsa']],
  'La geometria è identica. Ma il 43 e il 56 non corrispondono a nessun movimento: obbligano a sommare, e una somma a mente davanti a una macchina è un’occasione per sbagliare.'],
 ['h', 'Collare e gola'],
 ['p', 'Adesso l’albero ha un <b>collare</b> in mezzo. Non puoi lavorarlo tutto da una parte: il collare è di ostacolo. Si fa una metà, si <b>gira</b> il pezzo, si fa l’altra. Gli zeri diventano due, uno per faccia.'],
 ['fig', figCollare(), 'Il collare è ciò che resta, la gola è ciò che si toglie. Per questo b significa due cose diverse.'],
 ['p', 'Per la gola il ragionamento è opposto. È lei la cosa che si <b>scava</b>, quindi servono la sua posizione e la sua larghezza. Il confronto è a p. 79, e la regola che ne esce vale sempre: <b>quota quello che togli, non quello che rimane</b>.'],
 ['h', 'Fori nel pezzo'],
 ['p', 'Un foro allargato si fa con due utensili: prima la punta, poi quello che allarga. Entrano tutti e due dalla <b>stessa faccia</b>, quindi tutte e due le profondità partono da lì.'],
 ['fig', figForo(), 'La profondità di un foro cieco arriva alla fine del cilindro. Il cono è l’impronta della punta.'],
 ['es', 'quanto scende davvero la punta (costruito)', 'Foro cieco ⌀14 profondo 52, con il cono a 120°.', [
  ['14/2 = 7', 'raggio'],
  ['7/tan 60° = 4,04', 'altezza del cono: il semiangolo è 60°'],
  ['52 + 4,04 = 56,04', 'corsa dell’apice della punta']],
  'Sul disegno scrivi 52. I 4 mm in più non si quotano, ma ricordati di controllare che sotto ci sia abbastanza materiale.'],
 ['h', 'Se le due quotature litigano'],
 ['p', 'Capita. In una traversa delle slide, p. 78 di slide 9, chi fresa vorrebbe la profondità dello scalino, ma al funzionamento serve lo spessore che resta. Si scrive <b>quella funzionale</b>, e chi fresa farà una sottrazione. Non si scrivono tutte e due: la catena si chiuderebbe.'],
 ['idea', 'Racconta il pezzo come una lista di gesti: spiano, tornisco per 74, tornisco per 31, scavo. I numeri che pronunci sono le quote da scrivere.'],
 ['err', 'Quotare tutto dalla faccia stretta nel mandrino. In quel momento quella faccia non si raggiunge, e a volte non è nemmeno lavorata.'],
 ['ricorda', ['Le quote seguono i movimenti dell’utensile.', 'Lunghezze dalla faccia da cui si lavora.', 'Due prese, due facce di riferimento, più la totale.', 'Quota ciò che togli, non ciò che resta.', 'Foro cieco: solo la parte cilindrica.']],
 ['prova', [['Perché la gola si fa prima del filetto?', 'Perché serve a far uscire l’utensile che filetta.'], ['Un albero ha due gradini da un lato e uno dall’altro. Quante lunghezze scrivi?', 'Quattro: due da una faccia, una dall’altra, più la totale.'], ['Per il collare la larghezza è funzionale. Che cosa cambia?', 'La scrivi direttamente e togli una delle altre, per esempio la distanza dalla seconda faccia.']]]
] },

'd8-3': { domanda: 'Foro e cava: dove appoggi il metro?', pezzi: [
 ['p', 'Devi appendere un quadro. Sul muro segni un punto, e lì infili la punta del trapano. Nessuno segna il <b>bordo</b> del buco che verrà. Per un ripiano incassato invece segni dove comincia: il bordo, appunto.'],
 ['p', 'È tutta qui la regola. Il punto da quotare è quello che <b>l’utensile vede</b>.'],
 ['tab', ['Elemento', 'Si posiziona con', 'Perché'], [['foro', 'il suo asse', 'la punta si porta sull’asse'], ['scanalatura', 'una sua superficie', 'il fianco della fresa si porta lì']]],
 ['fig', figPos(), 'Fori sugli assi. Scanalatura con un fianco, 43, e la sua larghezza, 24.'],
 ['h', 'Il foro sull’asse'],
 ['p', 'L’asse ha un altro vantaggio: <b>non dipende dal diametro</b>. Se domani il foro passa da 12 a 13 mm, il centro resta dov’è. Se avessi quotato il bordo, cambiando il diametro il foro si sposterebbe.'],
 ['fig', figBordo(), 'Lo stesso foro ⌀12. Con 14 chi fora deve aggiungere il raggio per trovare il centro.'],
 ['p', 'Le slide a p. 84 raccolgono gli errori tipici, e sono tutti questo: distanze fra i <b>bordi</b> dei fori, o fra un bordo e la faccia. Vale anche per due fori vicini: si dà l’<b>interasse</b>, non il pieno che resta in mezzo.'],
 ['h', 'La scanalatura dal fianco'],
 ['p', 'Servono due numeri: dove sta un fianco e quanto è larga. La fresa ha una larghezza sua. Chi lavora porta il primo fianco al punto giusto, toglie, e se la cava è più larga si sposta fino al secondo.'],
 ['p', 'Attento al riferimento. Se le scanalature sono più di una, i fianchi partono tutti dalla <b>stessa faccia</b>, come i gradini dell’albero. È la figura delle slide 9 a p. 82: 30, 65 e 96 dalla stessa faccia, e 20, 24, 20 per le larghezze.'],
 ['es', 'controllare la piastra (costruito)', 'Piastra lunga 110, interasse 76, fori simmetrici. Scanalatura larga 24 con il fianco a 43.', [
  ['(110 − 76)/2 = 17', 'distanza del primo asse dal bordo'],
  ['17 + 76 = 93', 'posizione del secondo asse'],
  ['43 + 24 = 67', 'fine della scanalatura'],
  ['93 − 67 = 26', 'fra la scanalatura e il secondo asse'],
  ['43 − 17 = 26', 'fra il primo asse e la scanalatura: uguale, la cava è centrata']],
  'Le quote scritte sono 17, 76, 43, 24 e 110. Il 93, il 67 e il 26 sono controlli: si fanno a parte e non si scrivono.'],
 ['p', 'Non c’è una catena chiusa? Sì: 17 + 76 lascia ancora 17 fino a 110, ma quel secondo 17 <b>non è scritto</b>. Finché la catena ha un anello libero, va bene.'],
 ['h', 'Due fori simmetrici'],
 ['p', 'In officina si usava scrivere l’interasse e poi due segni «=», per dire che le distanze ai lati sono uguali. È comodo da leggere, ma non dice <b>quanto</b> uguali. Le slide a p. 85 lo danno come sconsigliato.'],
 ['ul', ['Si scrivono i valori veri: una distanza e l’interasse.', 'Se la simmetria è importante per il funzionamento, si aggiunge una <b>tolleranza geometrica di simmetria</b>, che dice anche di quanto si può sbagliare.']],
 ['h', 'Un caso che confonde'],
 ['p', 'La cava con le estremità tonde, fatta con una fresa a candela, sta nel mezzo. La fresa <b>scende</b> come una punta, quindi ha un centro, e poi <b>trasla</b>, quindi ha una corsa. Per chi fresa sono comodi i centri; per chi monta la linguetta conta la lunghezza totale. Si sceglie un modo solo.'],
 ['idea', 'Chiediti con che cosa lo faranno. Se l’utensile entra di punta, quota il centro. Se passa di lato, quota il fianco.'],
 ['err', 'Quotare la scanalatura sul suo asse «per coerenza con i fori». Chi fresa dovrebbe togliere metà larghezza per sapere dove appoggiare la fresa.'],
 ['ricorda', ['Foro: posizione sull’asse.', 'Scanalatura: un fianco e la larghezza.', 'Due fori: interasse, non il pieno fra i bordi.', 'Più scanalature: fianchi dalla stessa faccia.', 'Niente segni «=»: valori veri e, se serve, tolleranza di simmetria.']],
 ['prova', [['Un foro è a 25 dal bordo e il diametro passa da 10 a 16. Quale quota di posizione cambia?', 'Nessuna: l’asse resta a 25.'], ['Fori ⌀9 con il pieno fra i bordi di 21 mm. Quale quota scrivi?', 'L’interasse: 21 + 9 = 30 mm.'], ['Una scanalatura larga 30 si fa con una fresa larga 18. Cambia il disegno?', 'No. Il disegno dà la larghezza finale; le due passate le decide l’officina.']]]
] },

'd9': { filo: 'Per quotare come serve all’officina bisogna sapere che cosa succede in officina. Questa parte è un giro di visita: come si ottiene un pezzo dal metallo liquido, dalla polvere, schiacciandolo, tagliandolo, unendolo. Non serve imparare le macchine a memoria. Serve riconoscere, davanti a una forma, quale lavorazione l’ha prodotta e quale segno ha lasciato: uno spigolo tondo, un cono in fondo a un foro, una cava che finisce ad arco.' },
'd9-1': { domanda: 'In quanti modi si può dare forma al metallo?', pezzi: [
 ['p', 'Pensa alla cucina. Puoi versare un budino nello stampo, stendere la pasta col mattarello, tagliare una torta, incollare due biscotti con la crema, glassare, cuocere. Sei gesti diversi. Con i metalli sono gli stessi sei.'],
 ['p', 'Le slide li ordinano con una parola: <b>coesione</b>, cioè quanto le particelle del pezzo stanno insieme. Ogni famiglia si riconosce da che cosa le fa.'],
 ['tab', ['Coesione', 'Famiglia', 'Esempi'], [['si realizza', 'formatura', 'colata, sinterizzazione'], ['si mantiene', 'deformazione', 'stampaggio, laminazione'], ['diminuisce', 'separazione', 'tornitura, foratura, fresatura'], ['aumenta', 'giunzione', 'viti, linguette, saldatura'], ['aumenta', 'rivestimento', 'cromatura, nichelatura'], ['si modifica', 'modifica proprietà', 'tempra, bonifica, cementazione']]],
 ['h', 'Come leggerla'],
 ['ul', ['<b>Si realizza</b>: prima non c’era un corpo solido, ma un liquido o una polvere.', '<b>Si mantiene</b>: il pezzo resta intero, cambia solo forma. Il volume non cambia.', '<b>Diminuisce</b>: porti via materiale, di solito in truciolo.', '<b>Aumenta</b>: unisci pezzi, oppure aggiungi uno strato sottile.', '<b>Si modifica</b>: la forma resta, cambia com’è fatto dentro.']],
 ['p', 'C’è un modo rapido per non confondersi: guarda la <b>massa</b>. Nella deformazione resta uguale, nella separazione cala, nella giunzione e nel rivestimento cresce, nella tempra resta uguale e resta uguale anche la forma.'],
 ['h', 'Quasi mai una sola'],
 ['p', 'Un pezzo vero passa per più famiglie. Un ingranaggio: grezzo <b>stampato</b> a caldo, poi <b>tornito</b>, poi si tagliano i denti, poi <b>cementato</b>, poi <b>rettificato</b>. Deformazione, separazione, modifica, separazione.'],
 ['p', 'L’ordine ha una logica: prima si arriva <b>vicino</b> alla forma in modo economico, poi si finisce dove serve precisione. Le superfici che non toccano niente restano spesso grezze.'],
 ['h', 'Da dove conviene partire'],
 ['p', 'Un perno con la testa si può fare da una barra, togliendo tutto quello che avanza, oppure da un grezzo che ha già quasi la forma.'],
 ['fig', figGrezzo(), 'Il pezzo finito è lo stesso. La parte tratteggiata va via in truciolo.'],
 ['es', 'quanto metallo si butta (costruito)', 'Testa ⌀60 lunga 30, gambo ⌀24 lungo 90. Barra di partenza ⌀60 lunga 120. Acciaio: 7,85 g/cm³.', [
  ['π/4 · 6² · 12 = 339,3', 'volume della barra, in cm³'],
  ['π/4 · 6² · 3 = 84,8', 'volume della testa'],
  ['π/4 · 2,4² · 9 = 40,7', 'volume del gambo'],
  ['84,8 + 40,7 = 125,5', 'volume del pezzo'],
  ['339,3 − 125,5 = 213,8', 'truciolo, in cm³'],
  ['213,8 · 7,85 = 1678', 'grammi di acciaio pagati e buttati']],
  'Quasi due terzi della barra, il 63%, finiscono in truciolo: più di un chilo e mezzo per un pezzo che ne pesa uno.'],
 ['p', 'Allora si stampa sempre? No. Lo stampo costa, e il costo si divide sui pezzi. Per <b>cinque perni</b> conviene la barra e si paga lo spreco. Per <b>cinquantamila</b> conviene lo stampo. È il ragionamento che sta sotto a ogni scelta di lavorazione.'],
 ['tab', ['Se hai', 'Di solito conviene'], [['pochi pezzi', 'barra e macchine utensili'], ['tanti pezzi uguali', 'grezzo colato o stampato'], ['forma cava e complicata', 'colata'], ['sforzi alti', 'stampaggio a caldo']]],
 ['p', 'La tabella è un orientamento generale, non viene dalle slide. L’ultima riga dipende dalla struttura del metallo: deformato a caldo segue la forma del pezzo ed è più compatto di quello colato.'],
 ['h', 'Che cosa c’entra con il disegno'],
 ['p', 'Il disegno porta le tracce della lavorazione. Il materiale può dire come nasce il grezzo: nelle slide <b>G C40</b> è un pezzo colato, <b>P C40</b> uno ottenuto per deformazione. E la forma stessa parla: spigoli tondi su un getto, vivi su un pezzo tornito.'],
 ['slide', 'La G davanti è usata anche nella norma europea per i getti. La P delle slide va presa come convenzione del corso: nelle sigle europee degli acciai una P iniziale indica quelli per apparecchi in pressione.'],
 ['idea', 'Per ogni pezzo che prendi in mano chiediti che cosa è successo alla sua massa dall’inizio alla fine. Ricostruisci così le famiglie, in ordine.'],
 ['err', 'Mettere la tempra fra i rivestimenti, perché «indurisce la superficie». Non aggiunge niente: cambia il materiale che c’è già. La cromatura invece aggiunge uno strato.'],
 ['ricorda', ['Sei famiglie, ordinate per coesione.', 'Deformazione: la massa resta, la forma cambia.', 'Separazione: la massa cala.', 'Trattamenti: la forma resta, cambia il materiale.', 'Pochi pezzi: barra. Tanti: grezzo già in forma.']],
 ['prova', [['Un bullone chiude due lamiere. Che famiglia è?', 'Giunzione: la coesione dell’insieme aumenta, anche se si può smontare.'], ['Una lamiera è piegata a L. E se invece è tagliata a L?', 'Piegata è deformazione, tagliata è separazione.'], ['Perché la cementazione viene prima della rettifica?', 'Il calore deforma un poco il pezzo; la rettifica rimette a posto le misure ed è in grado di lavorare la superficie dura.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
