/* Teoria del Blocco 10 di Disegno, parte 2 · prigioniero, antisvitamento, classi di resistenza, regole ed errori. Fonte: slide 8 (DTI_MEC_8), p. 41-52, 55-73, 76-77.
   Il conto sull'allungamento del gambo e' un modello semplice: vite come molla, pezzi rigidi. */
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

function copri(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="var(--bg)" stroke="none"/>'; }
function dado(x, y, h, w) { return copri(x - w, y, 2 * w, h) + esa(x, y, h, w); }
/* prigioniero: estremita' bombata in alto a y0, radice da yg a yv; filetti fino a yt in alto e da yg+3 in basso */
function prig(x, y0, yt, yg, yv, r) { var n = 0.8 * r; return pp('M' + (x - r) + ' ' + yg + ' V' + (y0 + 5) + ' Q' + x + ' ' + (y0 - 5) + ' ' + (x + r) + ' ' + (y0 + 5) + ' V' + yg) + ln(x - r, y0 + 5, x + r, y0 + 5, 'g') + ln(x - r, yt, x + r, yt, 'g') + ln(x - n, y0 + 5, x - n, yt, 'f') + ln(x + n, y0 + 5, x + n, yt, 'f') + lin([[x - r, yg], [x - r, yv - 4], [x - n, yv], [x + n, yv], [x + r, yv - 4], [x + r, yg]], 'g') + ln(x - r, yv - 4, x + r, yv - 4, 'g') + ln(x - r, yg + 4, x + r, yg + 4, 'g') + ln(x - n, yg + 4, x - n, yv, 'f') + ln(x + n, yg + 4, x + n, yv, 'f'); }
function figPrig() {
 var x = 100;
 return T.svg(340, 244, 'Prigioniero in sezione: radice avvitata a fondo nel pezzo sotto, gambo che attraversa il coperchio, rosetta e dado sopra.', forata(x, 74, 44, 24, 78, 1) + cieco(x, 118, 164, 178, 200, 18, 78, 232, -1) + prig(x, 20, 86, 118, 164, 18) + copri(x - 36, 68, 72, 6) + ret(x - 36, 68, 72, 6, 'g') + dado(x, 38, 30, 32) + ln(x, 12, x, 222, 'a') + et(196, 32, 'punta bombata', x + 10, 24, C.p) + et(196, 58, 'dado e rosetta', x + 26, 54, C.p) + et(196, 92, 'foro liscio', x + 21, 92, C.ok) + et(196, 124, 'fine filetto radice', x + 12, 122, C.rv) + et(196, 152, 'radice', x + 8, 146, C.p) + et(196, 180, 'filetto libero', x + 8, 172));
}
function figFalsa() {
 return [T.svg(190, 190, 'Dado e controdado bloccati fra loro in cima al prigioniero fanno da testa provvisoria.', prig(95, 18, 92, 116, 168, 15) + dado(95, 32, 22, 27) + dado(95, 56, 22, 27) + ln(95, 8, 95, 176, 'a') + ln(20, 116, 78, 116, 'g') + ln(112, 116, 170, 116, 'g') + et(134, 47, 'gira', 112, 42, C.rv) + et(134, 72, 'blocca', 112, 67, C.p) + s(95, 186, 'avvitare la radice', { a: 'middle', b: 1, g: 13 })), T.svg(190, 190, 'Dado e controdado in esercizio: spingono sui filetti della vite in versi opposti.', gambo(95, 20, 150, 20, 17) + dado(95, 44, 26, 32) + dado(95, 72, 34, 32) + ln(95, 10, 95, 160, 'a') + ln(20, 108, 78, 108, 'g') + ln(112, 108, 170, 108, 'g') + T.freccia(142, 68, 142, 46, C.rv) + T.freccia(142, 76, 142, 102, C.p) + s(150, 62, 'su', { c: C.rv, g: 13 }) + s(150, 94, 'giù', { c: C.p, g: 13 }) + s(95, 186, 'bloccare il dado', { a: 'middle', b: 1, g: 13 }))];
}
function figOst() {
 var i, P = [], o = '', a; for (i = 0; i < 6; i++) P.push([95 + 50 * Math.cos(60 * i * R), 76 + 50 * Math.sin(60 * i * R)]);
 for (i = 0; i < 6; i++) { a = (30 + 60 * i) * R; o += ln(95 + 24 * Math.cos(a) - 4 * Math.sin(a), 76 + 24 * Math.sin(a) + 4 * Math.cos(a), 95 + 43 * Math.cos(a) - 4 * Math.sin(a), 76 + 43 * Math.sin(a) + 4 * Math.cos(a), 'g') + ln(95 + 24 * Math.cos(a) + 4 * Math.sin(a), 76 + 24 * Math.sin(a) - 4 * Math.cos(a), 95 + 43 * Math.cos(a) + 4 * Math.sin(a), 76 + 43 * Math.sin(a) - 4 * Math.cos(a), 'g'); }
 return [T.svg(190, 178, 'Rosetta elastica spaccata: un anello tagliato con i lembi sfalsati, che schiacciato spinge come una molla.', lin([[30, 88], [30, 72], [88, 60], [94, 60], [90, 76], [30, 88]], 'g', C.rv) + lin([[160, 60], [160, 76], [102, 88], [96, 88], [100, 72], [160, 60]], 'g', C.rv) + T.freccia(95, 14, 95, 40, C.p) + T.freccia(95, 134, 95, 108, C.p) + s(104, 28, 'dado', { c: C.p, g: 13 }) + s(104, 130, 'pezzo', { c: C.p, g: 13 }) + s(95, 158, 'molla: spinge', { a: 'middle', b: 1 })), T.svg(190, 178, 'Dado a intagli visto dall’alto: la copiglia passa in due intagli opposti e attraversa la vite.', pol(P) + ce(95, 76, 24, 'g') + o + ln(95, 14, 95, 138, 'A', C.rv) + ln(38, 76, 152, 76, 'a') + s(103, 20, 'copiglia', { c: C.rv, g: 13 }) + s(95, 158, 'ostacolo: blocca', { a: 'middle', b: 1 }))];
}
function figClassi() {
 var L = [['4.6', 400, 240], ['5.8', 500, 400], ['8.8', 800, 640], ['10.9', 1000, 900], ['12.9', 1200, 1080]], k = 0.18;
 return T.svg(340, 196, 'Rottura e snervamento, in newton su millimetro quadrato, di cinque classi di viti.', L.map(function (c, i) { var y = 24 + i * 28; return s(48, y + 13, c[0], { a: 'end', b: 1 }) + '<rect x="58" y="' + y + '" width="' + n1(c[1] * k) + '" height="16" fill="' + C.p + '" fill-opacity="0.25" stroke="' + C.p + '" stroke-width="1.4"/><rect x="58" y="' + (y + 4) + '" width="' + n1(c[2] * k) + '" height="8" fill="' + C.rv + '"/>' + s(66 + c[1] * k, y + 13, c[1], { g: 13 }); }).join('') + '<rect x="58" y="172" width="14" height="8" fill="' + C.rv + '"/>' + s(78, 181, 'snervamento', { g: 13 }) + '<rect x="184" y="168" width="14" height="14" fill="' + C.p + '" fill-opacity="0.25" stroke="' + C.p + '"/>' + s(204, 181, 'rottura, N/mm²', { g: 13 }));
}
function figErr() {
 function b(t, ok) {
  var x = 95, n = 16, r = 21, yp = 116, yf = ok ? 92 : yp, c = ok ? n / Math.sqrt(3) : n * 1.7, m = ok ? n : r, Q = [[30, 20], [x - m, 20], [x - m, ok ? yp : yf], [x - n, yp], [x, yp + c], [x + n, yp], [x + m, ok ? yp : yf], [x + m, 20], [160, 20], [160, 156], [30, 156]];
  return T.svg(190, 196, t, hat(Q, 9) + lin([[x - n, 20], [30, 20], [30, 156], [160, 156], [160, 20], [x + n, 20]], 'g') + lin([[x - n, 20], [x - n, yp], [x, yp + c], [x + n, yp], [x + n, 20]], 'g') + ln(x - n, yp, x + n, yp, 'g') + ln(x - r, 20, x - r, yf, 'f') + ln(x + r, 20, x + r, yf, 'f') + ln(x - r, yf, x + r, yf, 'g') + ln(x, 10, x, 150, 'a') + s(x, 184, ok ? 'giusto' : 'tre errori', { a: 'middle', b: 1, c: ok ? C.ok : C.rv }));
 }
 return [b('Foro cieco sbagliato: tratteggio fermo alla linea fine, filetto fino in fondo, cono aguzzo.', 0), b('Foro cieco corretto: tratteggio fino alla grossa, filetto più corto del foro, cono di 120 gradi.', 1)];
}

SITO.teoria('disegno', 'b10', D.V({
'd8-5': { domanda: 'A che serve una vite senza testa?', pezzi: [
 ['p', 'Pensa al coperchio di un motore in ghisa. Lo apri ogni volta che fai manutenzione, e il filetto è scavato nel <b>basamento</b>, che costa quanto tutto il resto. Ogni volta che sviti e riavviti una vite, quel filetto si consuma un po’. Quando si rovina, il guaio è nel pezzo caro.'],
 ['p', 'L’idea è semplice: avvita la vite <b>una volta per tutte</b> e lasciala lì. D’ora in poi si muove solo il dado, che costa pochi centesimi. Quella vite che resta si chiama <b>prigioniero</b>.'],
 ['h', 'Come è fatto'],
 ['ul', ['<b>Radice</b>: il capo che entra nel basamento, avvitato a fondo e forzato. Ha la punta smussata.', '<b>Gambo</b>: la parte che sporge, attraversa il coperchio e riceve rosetta e dado. Ha la punta <b>bombata</b>.']],
 ['p', 'Le punte diverse servono anche a non montarlo al contrario.'],
 ['fig', figPrig(), 'Il coperchio si sfila verso l’alto. La radice resta dov’è.'],
 ['h', 'La linea che dà fastidio a tutti'],
 ['p', 'Guarda la linea di fine filetto della radice: è praticamente <b>sulla giunzione</b>, appena sotto. Nella vite mordente stava ben sopra. Come mai?'],
 ['p', 'Perché il lavoro è opposto. La mordente deve poter <b>continuare</b> a scendere, finché la testa stringe. La radice deve invece <b>bloccarsi</b>, e lo fa arrivando ai filetti incompleti, che si piantano nel foro. A p. 52 le slide ingrandiscono proprio questo punto.'],
 ['h', 'Quanto è lungo'],
 ['p', 'Nella sigla la lunghezza l è quella del <b>gambo</b>, cioè ciò che sporge. La radice si sceglie a parte, in base al materiale: circa d nell’acciaio, di più in ghisa e leghe leggere.'],
 ['es', 'un prigioniero M20 (costruito)', 'Coperchio da 25 mm, rosetta 3, dado 16, due filetti di sporgenza. Radice lunga 1,25 d. Passo 2,5, y = 11,4.', [
  ['25 + 3 + 16 + 2 · 2,5 = 49', 'gambo minimo'],
  ['50 − 44 = 6', 'sporgenza vera con l = 50'],
  ['1,25 · 20 = 25', 'radice'],
  ['25 + 3 · 2,5 = 32,5', 'profondità della filettatura'],
  ['32,5 + 11,4 = 43,9', 'profondità del preforo']],
  'Prigioniero M20 × 50. Il basamento è calcolato come per una vite mordente; il gambo come per un bullone.'],
 ['h', 'Come si avvita'],
 ['p', 'Non c’è testa, quindi la chiave non ha presa. Il trucco è farne una <b>provvisoria</b>.'],
 ['passi', 'Montaggio', [
  ['Fora e maschia il basamento.', 'Come per qualunque foro cieco.'],
  ['Avvita due dadi in cima e <b>stringili uno contro l’altro</b>.', 'Si bloccano a vicenda: ora girano insieme al prigioniero.'],
  ['Gira il dado di <b>sopra</b> fino in fondo.', 'La radice arriva ai filetti incompleti e si ferma.'],
  ['Allenta i due dadi tra loro e toglili.', 'Il prigioniero resta: è forzato.'],
  ['Metti coperchio, rosetta e dado.', 'Da qui si lavora solo sul gambo.']]],
 ['p', 'Per <b>toglierlo</b> si fa lo stesso, ma girando il dado di sotto: così si preme contro quello di sopra nel verso giusto.'],
 ['h', 'Mordente, bullone o prigioniero?'],
 ['tab', ['', 'Quando'], [['bullone', 'posso forare da parte a parte'], ['mordente', 'non posso, e smonto di rado'], ['prigioniero', 'non posso, e smonto spesso']]],
 ['idea', 'Il prigioniero è un bullone con un lato murato nel pezzo.'],
 ['err', 'Lasciare la fine del filetto della radice a metà del foro. Vorrebbe dire che un tratto di gambo liscio, largo 20, è entrato in un foro che lì misura meno.'],
 ['ricorda', ['Radice nel pezzo, gambo fuori.', 'l è solo la parte che sporge.', 'Fine filetto appena sotto la giunzione.', 'Due dadi per fare una testa.', 'Si consuma il dado, non il basamento.']],
 ['prova', [['Coperchio più spesso di 10 mm: che cosa cambia?', 'Solo il gambo: l diventa 60. Radice e foro restano uguali.'], ['Perché il foro del coperchio non è filettato?', 'Il coperchio deve sfilarsi, e deve poter scendere mentre stringi.'], ['Svitando il dado esce anche il prigioniero. Che cosa non ha funzionato?', 'La radice non era forzata a fondo.']]]
] },

'd8-6': { domanda: 'Perché un bullone ben stretto si allenta da solo?', pezzi: [
 ['p', 'Nessuno lo tocca, eppure dopo mesi di vibrazioni il dado gira a mano. Per capirlo devi vedere la vite come quello che è: una <b>molla tirata</b>. Molto rigida, quindi tirata di pochissimo. E una molla tirata di pochissimo si scarica con pochissimo.'],
 ['es', 'quanto poco basta (costruito)', 'Bullone M20, sezione resistente 245 mm², pezzi per 45 mm in tutto, serraggio 100000 N, acciaio con E = 206000 N/mm². Conto solo l’allungamento della vite e tratto i pezzi come rigidi.', [
  ['100000 · 45/(206000 · 245) = 0,0892', 'allungamento del gambo, in mm'],
  ['0,0892/2,5 = 0,0357', 'frazione di giro corrispondente'],
  ['0,0892/2,5 · 360 = 12,8', 'gradi di rotazione del dado']],
  'Meno di un decimo di millimetro. Se il dado torna indietro di una dozzina di gradi, o se le superfici si assestano di 9 centesimi, la forza si annulla. Il numero vero è un po’ più grande, perché cedono anche i pezzi.'],
 ['p', 'Con l’attrito sparisce tutto. Le cause elencate dalle slide sono <b>vibrazioni</b>, <b>urti</b> e <b>fenomeni termici</b>: ciascuna può togliere per un attimo il contatto, oppure cambiare le lunghezze.'],
 ['h', 'Due strategie'],
 ['p', 'O fai in modo che la molla resti <b>tirata</b>, o fai in modo che il dado <b>non possa girare</b>. Sono molto diverse.'],
 ['fig', figOst(), 'A sinistra una molla che aiuta il contatto. A destra una sbarra che impedisce il giro.'],
 ['tab', ['', 'Garanzia di trazione', 'Ostacolo'], [['idea', 'filetti sempre premuti', 'rotazione impedita'], ['sicurezza', 'riduce il rischio', 'lo elimina, finché è integro'], ['se il contatto si perde', 'non agisce più', 'agisce ancora'], ['smontaggio', 'normale', 'prima si toglie il dispositivo']]],
 ['h', 'Tenere tirato'],
 ['ul', ['<b>Rosetta elastica</b>: spaccata, dentata, curvata, a tazza. È una molla più cedevole della vite, quindi un piccolo assestamento le fa perdere poca forza.', '<b>Dado e controdado</b>: stretti uno contro l’altro, spingono sui filetti in versi opposti. Il gioco nel filetto sparisce.', '<b>Dado tagliato</b>: una vitina lo deforma, e i filetti si pizzicano.', '<b>Dado autobloccante</b>: un anello di nylon stringe la vite tutto attorno. Tiene anche se il serraggio cala, ma va cambiato dopo l’uso.']],
 ['fig', figFalsa(), 'Gli stessi due dadi hanno due usi: testa provvisoria e blocco. Conta l’attrito fra le due facce che si premono.'],
 ['p', 'Sull’ultimo punto una precisazione mia: il numero di riutilizzi di un autobloccante lo dà il fabbricante. Usarlo una volta sola è la scelta prudente.'],
 ['h', 'Mettere un ostacolo'],
 ['ul', ['<b>Dado a intagli e copiglia</b>: la copiglia attraversa la vite, che quindi va <b>forata</b>, e passa in due intagli opposti. Poi si piegano le punte.', '<b>Rosetta o piastrina di sicurezza</b>: una linguetta si piega contro la faccia del dado, un’altra contro il pezzo.', '<b>Ghiera a intagli con rosetta</b>: una linguetta interna entra in una <b>cava dell’albero</b>, una esterna si piega in un intaglio della ghiera. È il modo tipico di bloccare un cuscinetto.']],
 ['es', 'il difetto della copiglia', 'Il dado ha 6 intagli, il foro nella vite è uno.', [
  ['360/6 = 60', 'gradi fra una posizione buona e la successiva'],
  ['60/360 · 2,5 = 0,417', 'avanzamento corrispondente in un M20, in mm']],
  'Con la vite tirata di 9 centesimi, 60 gradi sono un’enormità. La copiglia evita di <b>perdere</b> il dado, non garantisce il serraggio giusto. Si usa dove conta che non si sfili.'],
 ['p', 'Ecco perché nei casi seri si ragiona sul rischio. Se allentarsi è una seccatura basta la prima strategia. Se è <b>pericoloso</b>, serve l’ostacolo.'],
 ['slide', 'A p. 72 ci sono le molle a tazza, singole o in parallelo. In parallelo, cioè impilate nello stesso verso, a parità di schiacciamento la forza raddoppia.'],
 ['idea', 'Chiediti: se il serraggio andasse a zero in questo istante, il dado potrebbe girare? Se sì, hai solo una garanzia di trazione.'],
 ['err', 'Scambiare la rosetta <b>piana</b> per un antisvitamento. Distribuisce la pressione e basta: non è una molla e non blocca niente.'],
 ['ricorda', ['La vite è una molla tirata di centesimi.', 'Trazione: riduce il rischio. Ostacolo: lo toglie.', 'Controdado: spinte opposte sui filetti.', 'Copiglia: vite forata e dado a intagli.', 'Ghiera e rosetta: cuscinetto su albero con cava.']],
 ['prova', [['Una vite più lunga, a pari serraggio, si allenta più o meno facilmente?', 'Meno: si allunga di più, quindi gli stessi centesimi persi pesano meno.'], ['Uno snodo che deve ruotare libero non si può stringere. Quale dado tiene lo stesso?', 'L’autobloccante: il nylon frena il dado anche senza serraggio.'], ['Perché la linguetta interna della rosetta deve entrare in una cava?', 'Altrimenti rosetta e ghiera girerebbero insieme sull’albero.']]]
] },

'd8-7': { domanda: 'Che cosa promettono i due numeri sulla testa della vite?', pezzi: [
 ['p', 'Due viti M20 identiche alla vista possono avere resistenze una tripla dell’altra. L’unico modo per distinguerle è leggere la testa, dove c’è scritto per esempio 8.8. Non è un numero con la virgola: sono <b>due informazioni</b> separate da un punto.'],
 ['h', 'Prima un richiamo'],
 ['p', 'Tira una barra. All’inizio si allunga come una molla e torna indietro. Oltre un certo punto resta <b>deformata</b>: è lo <b>snervamento</b>. Se insisti ancora, si <b>rompe</b>. Le due soglie si misurano in forza diviso area, N/mm². Una vite deve restare sempre sotto la prima, perché una molla snervata non tira più.'],
 ['h', 'La regola'],
 ['f', 'rottura = 100 · A', [['A', 'primo numero'], ['rottura', 'carico unitario di rottura, in N/mm²']]],
 ['f', 'snervamento = (B/10) · rottura', [['B', 'secondo numero'], ['B/10', 'frazione della rottura a cui comincia lo snervamento']]],
 ['p', 'Quindi il secondo numero non dà una resistenza: dà un <b>rapporto</b>. Dice quanto della resistenza totale puoi usare restando elastico.'],
 ['fig', figClassi(), 'La barra larga è la rottura, quella dentro lo snervamento.'],
 ['es', 'la 4.6 e la 12.9 a confronto', 'Vite M20, sezione resistente 245 mm².', [
  ['4 · 100 = 400', 'rottura della 4.6, in N/mm²'],
  ['0,6 · 400 = 240', 'snervamento della 4.6'],
  ['240 · 245 = 58800', 'forza che la snerva, in N'],
  ['12 · 100 = 1200', 'rottura della 12.9'],
  ['0,9 · 1200 = 1080', 'snervamento della 12.9'],
  ['1080 · 245 = 264600', 'forza che la snerva, in N']],
  'Circa 59 kN contro 265 kN: la stessa vite, 4,5 volte più forte. I valori sono quelli nominali della regola; le norme danno minimi leggermente diversi per alcune classi.'],
 ['p', 'L’area giusta è la <b>sezione resistente</b>, non il cerchio di diametro 20. Con 314 mm² ti illuderesti di avere quasi il 30% di forza in più.'],
 ['h', 'Più alto è meglio?'],
 ['p', 'Non sempre. Una vite 12.9 è forte, ma ha poco margine fra snervamento e rottura: quando cede, avvisa poco. Una 4.6 si allunga molto prima di rompersi. E una vite fortissima avvitata in alluminio è sprecata: cederà prima il <b>filetto</b> del pezzo.'],
 ['p', 'La classe si sceglie insieme a tutto il resto. La 8.8 è quella comune per le costruzioni meccaniche. Questa osservazione e il paragrafo sopra sono considerazioni generali, non delle slide.'],
 ['h', 'E i dadi?'],
 ['p', 'Un dado di classe 8 è fatto per una vite 8.8: messi insieme, a cedere per prima deve essere la <b>vite</b>, non i filetti del dado. È meglio così, perché una vite rotta si vede, un filetto strappato no. Regola pratica: classe del dado almeno uguale al <b>primo</b> numero della vite.'],
 ['slide', 'A p. 76 si legge che i dadi hanno classi «indicate con una cifra ed una lettera» legate alla durezza Vickers. A p. 75, però, il dado è scritto «ISO 4032 - 10», con un numero solo: è questa la forma che trovi sui dadi normali. Le sigle con numero e lettera H, come 45H, sono della famiglia delle viti senza testa.'],
 ['p', 'Sempre a p. 76: la classe si marca sulla testa delle viti con diametro <b>superiore a 5 mm</b>. Nella stessa pagina il prodotto 0,8 · 500 è stampato attaccato, 0,8500: è solo il segno che manca.'],
 ['h', 'Dal carico alla vite'],
 ['es', 'scegliere la classe (costruito)', 'Vite M20 che deve reggere 90000 N di trazione. Voglio restare sotto il 70% dello snervamento.', [
  ['90000/245 = 367', 'tensione nella vite, in N/mm²'],
  ['367/0,7 = 524', 'snervamento necessario'],
  ['0,8 · 800 = 640', 'snervamento della 8.8']],
  'La 5.8 si ferma a 400 e non basta. La 8.8 con 640 va bene.'],
 ['idea', 'Primo numero: quanto. Secondo numero: che parte di quel quanto puoi usare.'],
 ['err', 'Leggere 8.8 come «ottanta e ottanta», oppure 5.8 come più debole di 5.6. A parità di primo numero, il secondo più alto dà più snervamento.'],
 ['ricorda', ['Primo numero × 100: rottura.', 'Secondo numero/10: rapporto.', 'Snervamento: il prodotto dei due × 10.', 'Forza: snervamento per sezione resistente.', 'Dado: classe almeno pari al primo numero.']],
 ['prova', [['Vite 6.8: snervamento?', '0,8 · 600 = 480 N/mm².'], ['Quale dado per una vite 12.9?', 'Classe 12.'], ['Una vite serrata oltre lo snervamento: perché va sostituita?', 'È rimasta allungata: non è più la molla di prima e potrebbe non tenere il serraggio.']]]
] },

'd8-8': { domanda: 'Quali errori si vedono al primo sguardo in un collegamento filettato?', pezzi: [
 ['p', 'Chi corregge non rifà i conti di ogni vite. Guarda cinque o sei punti, sempre gli stessi, e in dieci secondi sa se hai capito. Conviene guardarli <b>prima</b> di lui, nello stesso ordine.'],
 ['h', 'I tre errori del foro'],
 ['fig', figErr(), 'Stesso foro. A sinistra gli errori sono nel tratteggio, nella fine del filetto e nel cono.'],
 ['ul', ['<b>Tratteggio</b> fermo alla linea fine. Deve arrivare alla grossa, perché fra le due ci sono i filetti, che sono materiale.', '<b>Filettatura fino in fondo</b>. Il maschio non ci arriva: il preforo deve proseguire.', '<b>Cono aguzzo</b>. La punta del trapano lascia 120°, quindi un cono <b>basso</b>.']],
 ['es', 'il cono giusto', 'Preforo di M20, punta da 17,5 mm.', [
  ['17,5/2 = 8,75', 'raggio'],
  ['8,75/tan 60° = 5,05', 'altezza del cono con 120°'],
  ['8,75/tan 30° = 15,16', 'altezza se lo disegni a 60°']],
  'Tre volte troppo alto. Regola veloce: l’altezza del cono è poco meno di <b>un terzo</b> del diametro. Con la squadra è la linea a 30° rispetto al fondo.'],
 ['h', 'Le regole del montaggio'],
 ['p', 'La figura di p. 73 raccoglie le regole buone in un bullone solo. Messe in fila dall’alto:'],
 ['passi', 'Dalla testa alla punta', [
  ['Classe di resistenza segnata sulla testa.', 'Chi rimonta deve sapere che vite usare.'],
  ['Raccordo fra testa e gambo, smusso all’imbocco del foro.', 'Lo smusso fa posto al raccordo: senza, la testa appoggia sullo spigolo.'],
  ['Superfici d’appoggio <b>piane e perpendicolari</b> all’asse.', 'Su un piano inclinato la testa tocca da un lato e la vite si piega.'],
  ['Foro poco più largo della vite.', 'Abbastanza per montare, non tanto da togliere appoggio.'],
  ['Gambo <b>lungo e sottile</b> quanto basta.', 'Una vite elastica perde meno serraggio per gli assestamenti.'],
  ['Filettatura che finisce prima della giunzione.', 'Lì sta l’eventuale sforzo di taglio: meglio il gambo liscio e pieno.'],
  ['Rosetta, dado di classe adatta, qualche filetto che sporge.', 'Il dado lavora con tutti i suoi filetti.']]],
 ['p', 'Sulla penultima riga attenzione alle parole. In un <b>bullone</b> il filetto, risalendo dalla punta, si ferma prima della giunzione. In una <b>mordente</b> deve invece superarla, altrimenti non stringe. Non è una contraddizione: nel bullone il filetto serve solo al dado, nella mordente serve al pezzo di sotto.'],
 ['es', 'quanto conta l’elasticità (costruito)', 'Due bulloni M20 serrati a 100000 N: uno stringe 45 mm, l’altro 135 mm. Per assestamento si perdono 0,02 mm. Uso solo la cedevolezza della vite.', [
  ['100000 · 45/(206000 · 245) = 0,0892', 'allungamento del corto, in mm'],
  ['0,02/0,0892 = 0,224', 'frazione di serraggio persa'],
  ['100000 · 135/(206000 · 245) = 0,2675', 'allungamento del lungo'],
  ['0,02/0,2675 = 0,075', 'frazione persa']],
  'Stesso assestamento: il corto perde il 22%, il lungo il 7,5%. Una vite snella tiene meglio.'],
 ['h', 'Superfici grezze'],
 ['p', 'Un pezzo fuso ha la pelle irregolare e spesso inclinata. Non si appoggia la testa lì sopra: si lavora solo la zona che serve, con una piccola sede circolare spianata o un risalto. Costa meno che spianare tutto e dà l’appoggio giusto.'],
 ['h', 'La lista prima di consegnare'],
 ['tab', ['Guarda', 'Deve essere'], [['foro sopra', 'due linee per lato'], ['vite, dado, rosetta', 'non tratteggiati'], ['tratteggio', 'fino alla grossa, verso diverso fra i pezzi'], ['foro cieco', 'vite, poi 3P, poi preforo, poi cono basso'], ['dado', 'qualche filetto oltre'], ['sigla', 'su ogni elemento unificato, in distinta']]],
 ['idea', 'Fai finta di montarlo. Infila la vite, gira, stringi. Se a un certo punto qualcosa si blocca o tocca, lì c’è l’errore.'],
 ['err', 'Correggere un disegno guardando solo se «somiglia». Un filetto fino in fondo somiglia moltissimo, ma non si può costruire.'],
 ['ricorda', ['Tratteggio fino alla grossa.', 'Il filetto finisce prima del foro.', 'Cono di 120°: circa un terzo del diametro.', 'Appoggi piani e perpendicolari.', 'Vite snella, serraggio più stabile.']],
 ['prova', [['Preforo da 10,2 mm: quanto è alto il cono?', '5,1/tan 60° = 2,94 mm.'], ['In una mordente la filettatura della vite comincia 5 mm sotto la giunzione. Che cosa succede?', 'Il gambo liscio urta l’imbocco del foro filettato e la testa non arriva a premere.'], ['Perché due pezzi vicini hanno tratteggi con verso diverso?', 'Per far vedere che sono due pezzi e dove passa la giunzione.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
