/* Teoria del Blocco 9 di Disegno, parte 2 · trapezia, rappresentazione, lavorazioni, quotatura dei fori filettati. Fonte: slide 7 (DTI_MEC_7), p. 40-76.
   Esempi su M24, passo 3: tabelle di p. 24, 63-67. Il nocciolo nei disegni e' a 0,8 d. */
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

function tre(x, y, r) { return pp('M' + n1(x + r) + ' ' + n1(y) + ' A' + n1(r) + ' ' + n1(r) + ' 0 1 1 ' + n1(x) + ' ' + n1(y - r), C.tx, 1.2); }
function assi(x, y, m) { return ln(x - m, y, x + m, y, 'a') + ln(x, y - m, x, y + m, 'a'); }
function figTr() {
 var P = 84, x = 48, y = 50, h = P / 2, c = 0.366 * P, q = h * Math.tan(15 * R), o = [], i;
 for (i = 0; i < 3; i++) { o.push([x + i * P, y], [x + i * P + c, y], [x + i * P + c + q, y + h], [x + i * P + 2 * c + q, y + h]); }
 o = o.slice(0, 10); var a = o.concat([[o[9][0], 132], [x, 132]]);
 return T.svg(330, 178, 'Profilo trapezoidale della vite: fianchi a 15 gradi, alto mezzo passo.', D.area(a, C.p, 0.22) + lin(o, 'g') + ln(x, y + h / 2, 262, y + h / 2, 'a') + qo(x + c, x + c + P, 28, y, 'P', C.rv) + qv(y, y + h, 282, o[9][0], 'P/2', C.ok) + s(134, 118, 'vite', { a: 'middle' }) + s(150, 160, 'fra i due fianchi: 30°', { a: 'middle' }));
}
function figCuneo() {
 function u(b, t) {
  var x = 52, y = 84, L = 76, q = Math.tan(b * R) * L, z = L / Math.cos(b * R);
  return T.svg(190, 178, t + ': la spinta sul fianco e la sua parte lungo l’asse.', D.area([[x + 40 * Math.tan(b * R), y - 40], [x - 40 * Math.tan(b * R), y + 40], [12, y + 40], [12, y - 40]], C.s, 0.2) + ln(x + 40 * Math.tan(b * R), y - 40, x - 40 * Math.tan(b * R), y + 40, 'g') + T.freccia(x, y, x + L, y, C.p) + T.freccia(x, y, x + L, y + q, C.rv) + ln(x + L, y, x + L, y + q, 't') + s(x + L + 8, y - 4, 'asse: 1', { c: C.p, g: 13 }) + s(x + 22, y + q + 17, 'fianco: ' + (z / L).toFixed(3).replace('.', ','), { c: C.rv, g: 13 }) + s(95, 172, t, { a: 'middle', b: 1 }));
 }
 return [u(30, 'metrica, 30°'), u(15, 'trapezia, 15°')];
}
function figSega() {
 var P = 78, h = 0.75 * P, x = 50, y = 46, a = h * Math.tan(3 * R), b = h * Math.tan(30 * R), e = 0.26384 * P, i, o = [];
 for (i = 0; i < 3; i++) o.push([x + i * P, y], [x + i * P + e, y], [x + i * P + e + b, y + h], [x + (i + 1) * P - a, y + h]);
 o = o.slice(0, 11);
 return T.svg(330, 176, 'Profilo a dente di sega: un fianco a 3 gradi porta il carico, l’altro a 30 gradi lo sostiene.', D.area(o.concat([[o[10][0], 148], [x, 148]]), C.p, 0.22) + lin(o, 'g') + ln(x, y, x, 148, 'f') + T.freccia(x + P - 34, y + 22, x + P - 3, y + 22, C.rv) + s(x + P - 24, 24, 'carico', { a: 'middle', c: C.rv }) + ln(x + P - 22, 30, x + P - 18, y + 16, 'f', C.rv) + s(x + P + 8, y + h + 30, 'fianco a 3°', { c: C.rv, g: 13 }) + ln(x + P + 18, y + h + 17, x + P - 1, y + h * 0.7, 'f', C.rv) + s(264, 74, 'fianco', { c: C.p }) + s(264, 92, 'a 30°', { c: C.p }) + ln(260, 76, x + 2 * P + e + b * 0.6, y + h * 0.6, 'f', C.p) + s(150, 168, 'la vite è spinta da un lato solo', { a: 'middle' }));
}
function figVite() {
 return [T.svg(190, 170, 'Vite in vista, di fianco: due linee grosse fuori, due fini dentro, termine della filettatura grosso.', lin([[160, 40], [26, 40], [20, 46], [20, 94], [26, 100], [160, 100]], 'g') + ln(26, 40, 26, 100, 'g') + ln(100, 40, 100, 100, 'g') + ln(20, 46, 100, 46, 'f') + ln(20, 94, 100, 94, 'f') + ln(12, 70, 174, 70, 'a') + s(62, 28, 'd: grossa', { a: 'middle' }) + s(62, 124, 'nocciolo: fine', { a: 'middle' }) + s(138, 28, 'liscio', { a: 'middle' }) + s(95, 158, 'vite, di fianco', { a: 'middle', b: 1 })), T.svg(190, 170, 'Vite vista dalla punta: cerchio grosso fuori, tre quarti di cerchio fine dentro.', ce(95, 70, 30, 'g') + tre(95, 70, 24) + assi(95, 70, 42) + s(95, 158, 'vite, dalla punta', { a: 'middle', b: 1 }))];
}
function figForo() {
 return [T.svg(190, 172, 'Foro filettato passante in sezione: linee grosse sul nocciolo, fini sul diametro nominale, tratteggio fino alle grosse.', zona(rr(26, 14, 138, 32), 8) + zona(rr(26, 94, 138, 32), 8) + ln(26, 46, 26, 94, 'g') + ln(164, 46, 164, 94, 'g') + ln(26, 40, 164, 40, 'f') + ln(26, 100, 164, 100, 'f') + ln(14, 70, 176, 70, 'a') + s(95, 64, 'vuoto', { a: 'middle' }) + s(95, 160, 'foro, in sezione', { a: 'middle', b: 1 })), T.svg(190, 172, 'Foro filettato visto dall’alto: cerchio grosso dentro, tre quarti di cerchio fine fuori.', ret(45, 20, 100, 100, 'g') + ce(95, 70, 24, 'g') + tre(95, 70, 30) + assi(95, 70, 42) + s(95, 160, 'foro, dall’alto', { a: 'middle', b: 1 }))];
}
function figInsieme() {
 var x = 104, Q = [[24, 66], [x - 30, 66], [x - 30, 126], [x - 24, 126], [x - 24, 178], [x, 191.9], [x + 24, 178], [x + 24, 126], [x + 30, 126], [x + 30, 66], [184, 66], [184, 216], [24, 216]], o = hat(Q, 9);
 function et(y, t, u, c, x0) { return ln(190, y - 4, x0, y - 4, 'f', c) + s(196, y, t, { c: c, b: 1 }) + s(196, y + 17, u, { g: 13 }); }
 return T.svg(340, 226, 'Vite avvitata in un foro cieco, in sezione: dove c’è la vite si vede solo la vite, sotto ricompare il foro.', o + pol(Q) + ln(x - 30, 16, x - 30, 66, 'g') + ln(x + 30, 16, x + 30, 66, 'g') + ln(x - 30, 16, x + 30, 16, 'g') + ln(x - 24, 16, x - 24, 126, 'f') + ln(x + 24, 16, x + 24, 126, 'f') + ln(x - 24, 126, x + 24, 126, 'g') + ln(x - 30, 126, x - 30, 158, 'f') + ln(x + 30, 126, x + 30, 158, 'f') + ln(x - 30, 158, x + 30, 158, 'g') + ln(x - 24, 178, x + 24, 178, 'g') + ln(x, 8, x, 208, 'a') + et(44, 'vite', 'mai tratteggiata', C.p, x + 12) + et(100, 'qui vince lei', 'grossa fuori', C.p, x + 12) + et(146, 'torna il foro', 'grossa dentro', C.rv, x + 12) + et(190, 'preforo liscio', 'e punta 120°', C.ok, x + 12));
}
function figGola() {
 return [T.svg(190, 176, 'Senza gola: vicino allo spallamento restano filetti incompleti.', ret(20, 20, 30, 100, 'g') + ln(50, 40, 166, 40, 'g') + ln(50, 100, 166, 100, 'g') + ln(166, 40, 166, 100, 'g') + ln(92, 40, 92, 100, 'g') + ln(92, 46, 166, 46, 'f') + ln(92, 94, 166, 94, 'f') + ln(92, 46, 66, 40, 'f') + ln(92, 94, 66, 100, 'f') + ln(12, 70, 178, 70, 'a') + qo(50, 92, 142, 100, 'a', C.rv) + s(95, 168, 'senza gola', { a: 'middle', b: 1 })), T.svg(190, 176, 'Con gola: un solco più profondo del nocciolo, il filetto finisce nel vuoto.', ret(20, 20, 30, 100, 'g') + lin([[50, 49], [68, 49], [84, 40], [166, 40], [166, 100], [84, 100], [68, 91], [50, 91]], 'g') + ln(84, 40, 84, 100, 'g') + ln(84, 46, 166, 46, 'f') + ln(84, 94, 166, 94, 'f') + ln(12, 70, 178, 70, 'a') + qh(50, 120, 84, 100, 142, 'gola', C.ok) + s(95, 168, 'con gola', { a: 'middle', b: 1 }))];
}
function figFasi() {
 function f(x, k, t) {
  var y = 24, m = x + 48, r = 15, q = k > 1 ? 4 : 0, Q = [[x, y], [m - r - q, y], [m - r, y + q], [m - r, 116], [m, 116 + r / Math.sqrt(3)], [m + r, 116], [m + r, y + q], [m + r + q, y], [x + 96, y], [x + 96, 146], [x, 146]];
  return zona(Q, 8) + ln(m - r, 116, m + r, 116, 'g') + (k > 1 ? ln(m - r, y + q, m + r, y + q, 'g') : '') + (k > 2 ? ln(m - 19, y, m - 19, 92, 'f') + ln(m + 19, y, m + 19, 92, 'f') + ln(m - 19, 92, m + 19, 92, 'g') : '') + ln(m, 14, m, 136, 'a') + s(m, 168, t, { a: 'middle', b: 1 });
 }
 return T.svg(330, 178, 'Le tre fasi: si fora, si svasa l’imbocco, si maschia per un tratto più corto del foro.', f(10, 1, '1. fora') + f(117, 2, '2. svasa') + f(224, 3, '3. maschia'));
}
function figCieco() {
 var x = 64, y = 92, k = 3, a = 31.5, b = 36, F = x + 39 * k, L = x + 52 * k, Q = [[x, 36], [264, 36], [264, 148], [x, 148], [x, y + a], [L, y + a], [L + a / Math.sqrt(3), y], [L, y - a], [x, y - a]];
 return T.svg(330, 216, 'Foro cieco filettato M24 quotato: designazione sulle linee fini, profondità del filetto 39, profondità del foro 52 senza la punta.', zona(Q, 9) + ln(x, y - b, F, y - b, 'f') + ln(x, y + b, F, y + b, 'f') + ln(F, y - b, F, y + b, 'g') + ln(L, y - a, L, y + a, 'g') + ln(52, y, 276, y, 'a') + qv(y - b, y + b, 34, x, 'M24', C.rv) + qh(x, 148, F, y + b, 178, '39', C.p) + qh(x, 148, L, y + a, 204, '52', C.ok) + s(272, 60, 'cono:', { g: 13 }) + s(272, 77, 'niente', { g: 13 }) + s(272, 112, 'quota', { g: 13 }));
}

SITO.teoria('disegno', 'b9', D.V({
'd7-5': { domanda: 'Perché la vite di una morsa non ha il filetto a punta?', pezzi: [
 ['p', 'Apri una morsa e guarda la vite: il filetto è <b>largo e squadrato</b>, non aguzzo come in un bullone. Non è una questione di robustezza. Il bullone deve restare fermo, la morsa deve girare cento volte al giorno. Uno cerca l’attrito, l’altra lo evita.'],
 ['h', 'Che cosa cambia con l’inclinazione'],
 ['p', 'Il filetto spinge sul fianco, e un fianco può spingere solo <b>perpendicolarmente</b> a sé stesso. A te serve la forza lungo l’asse. Se il fianco è inclinato, parte della spinta va di traverso, sprecata. Per avere la stessa forza utile il fianco deve premere <b>di più</b>, e più preme più c’è attrito.'],
 ['fig', figCuneo(), 'Per ottenere 1 lungo l’asse il fianco spinge di più. Con 15° quasi non c’è differenza.'],
 ['f', 'N = F/cos β', [['N', 'spinta sul fianco'], ['F', 'forza lungo l’asse'], ['β', 'inclinazione del fianco: 30° nella metrica, 15° nella trapezia']]],
 ['p', 'La formula trascura la pendenza dell’elica, che in queste viti è di pochi gradi.'],
 ['es', 'quanto attrito in più (costruito)', 'Stessa forza lungo l’asse nei due profili.', [
  ['1/cos 30° = 1,155', 'metrica: 15,5% di attrito in più rispetto a un fianco dritto'],
  ['1/cos 15° = 1,035', 'trapezia: 3,5% in più'],
  ['1,155/1,035 = 1,116', 'confronto diretto']],
  'A parità di tutto il resto la metrica striscia con circa l’11–12% di attrito in più. In un bullone è un vantaggio, in una vite di manovra è energia buttata.'],
 ['p', 'Il fianco migliore sarebbe quello dritto, a 0°: il filetto <b>quadro</b>. Si usava, ma è debole alla base e difficile da tagliare. La trapezia è il compromesso: perde pochissimo, è più robusta e si costruisce meglio.'],
 ['h', 'La trapezia'],
 ['fig', figTr(), 'Il pieno e il vuoto sono uguali sulla linea media, a metà altezza.'],
 ['ul', ['L’angolo fra i fianchi è <b>30°</b>, cioè 15° per parte.', 'L’altezza di lavoro è mezzo passo: P/2.', 'Fra il fondo della vite e la cresta della madrevite resta un <b>gioco</b> abbondante. Le due filettature si toccano solo sui fianchi, e nel vuoto resta il lubrificante.']],
 ['p', 'La sigla è <b>Tr</b>, poi diametro e passo. Qui il passo si scrive sempre.'],
 ['tab', ['Sigla', 'Un giro vale', 'Principi'], [['Tr 40 × 7', '7 mm', '1'], ['Tr 40 × 14(P7)', '14 mm', '2'], ['Tr 40 × 14(P7) LH', '14 mm, sinistra', '2']]],
 ['p', 'Quindi: il numero dopo × è l’<b>avanzamento</b>, quello fra parentesi è il passo. Il numero di principi non è scritto: lo trovi dividendo.'],
 ['es', 'quanti giri per spostare il carrello (costruito)', 'Vite Tr 40 × 14(P7), corsa da percorrere 350 mm.', [
  ['14/7 = 2', 'principi'],
  ['350/14 = 25', 'giri necessari'],
  ['350/7 = 50', 'giri con un solo principio']],
  'Con due principi metà dei giri. In cambio, a ogni giro serve più forza: la strada risparmiata si paga.'],
 ['h', 'Il dente di sega'],
 ['p', 'E se la forza va sempre nello <b>stesso verso</b>? È il caso di una pressa o di un martinetto: spinge giù, mai su. Allora basta un fianco buono. L’altro può essere inclinato quanto serve per irrobustire la base.'],
 ['fig', figSega(), 'Il carico appoggia sul fianco quasi dritto. Quello inclinato fa da contrafforte.'],
 ['p', 'I due fianchi sono a <b>3°</b> e a <b>30°</b>. Quello a 3° lavora quasi come un filetto quadro: 1/cos 3° = 1,001. Nell’altro verso si comporta come una metrica: tanto attrito, quindi non si usa per muovere.'],
 ['slide', 'A p. 45 c’è h = 1,73205 p per l’altezza del triangolo. Con fianchi a 3° e 30° la geometria dà 1/(tan 3° + tan 30°) = 1,588. Il numero stampato è quello di un fianco perfettamente dritto. Le altre misure della pagina non dipendono da questo.'],
 ['p', 'La sigla delle slide, Sgn per la normale e Sgf per la fine, viene dalle norme UNI 127 e 128, che sono <b>ritirate</b>. Il numero sta davanti: 80 Sgn. Le slide rimandano ora alla DIN 513.'],
 ['idea', 'Metti il dito sul fianco e chiediti in che verso spinge. Se la risposta è «quasi lungo l’asse», è una vite per muovere.'],
 ['err', 'Leggere Tr 40 × 14(P7) come «passo 14». Quattordici è l’avanzamento: due creste vicine distano 7 mm.'],
 ['ricorda', ['Trapezia: 30° fra i fianchi, 15° per parte.', 'Meno inclinazione, meno attrito.', 'Tr diametro × avanzamento (P passo).', 'Dente di sega: 3° e 30°, un verso solo.', 'Quadro: ottimo sulla carta, debole e difficile da fare.']],
 ['prova', [['Tr 40 × 21(P7): quanti principi?', '21/7 = 3.'], ['Un martinetto a dente di sega viene montato al contrario. Che cosa succede?', 'Il carico finisce sul fianco a 30°: più attrito e una spinta di traverso.'], ['Perché non fare i bulloni con filetto trapezoidale?', 'Costerebbero di più e avrebbero meno attrito, quindi si allenterebbero più facilmente.']]]
] },

'd7-6': { domanda: 'Con due linee per parte, come capisci se è una vite o un foro?', pezzi: [
 ['p', 'Disegnare tutte le spire sarebbe un tormento, e non direbbe niente in più di una sigla. Così ci si è messi d’accordo: due linee, una <b>grossa</b> e una <b>fine</b>. Il disegno non imita la vite, la <b>codifica</b>. La norma è la UNI EN ISO 6410.'],
 ['h', 'Una regola sola'],
 ['p', 'Passa il dito sul pezzo. Quello che tocchi è la <b>cresta</b>: linea grossa. Quello scavato sotto, che il dito non raggiunge, è il <b>fondo</b>: linea fine.'],
 ['p', 'Tutto il resto viene da qui. Nella vite il dito tocca il diametro grande. Nel foro il dito è <b>dentro</b>, e tocca il diametro piccolo.'],
 ['tab', ['', 'Grossa', 'Fine'], [['vite', 'diametro nominale d', 'nocciolo'], ['foro', 'nocciolo D_1', 'diametro nominale D']]],
 ['h', 'La vite'],
 ['fig', figVite(), 'La fine sta dentro. Il termine della filettatura è una linea grossa che attraversa tutto.'],
 ['ul', ['La linea fine <b>arriva</b> fino al termine della filettatura e lì si ferma.', 'Dalla punta, il fondo è un arco fine di circa <b>tre quarti</b> di cerchio. Il pezzo mancante serve a dire: non sono un cerchio, sono un filetto.', 'Lo smusso, dalla punta, <b>non</b> si disegna: coprirebbe l’arco.']],
 ['h', 'Il foro'],
 ['fig', figForo(), 'Stessi due diametri della vite, con le linee scambiate.'],
 ['p', 'In sezione il tratteggio <b>attraversa la linea fine</b> e si ferma alla grossa. È il punto dove si sbaglia di più. Ragiona così: fra la fine e la grossa ci sono i filetti, che sono <b>materiale</b>. Il taglio li prende, quindi vanno tratteggiati.'],
 ['slide', 'A p. 56 il nocciolo del foro è scritto D2. È D_1, come nelle altre pagine: D_2 è il diametro medio.'],
 ['p', 'Se la filettatura è <b>nascosta</b>, le slide a p. 58 disegnano cresta e fondo tutti e due a tratti <b>fini</b>. Grosso e fine non si distinguono più, ma si vede che le linee sono due per parte.'],
 ['h', 'Vite dentro il foro'],
 ['p', 'Nel tratto dove sono avvitate le due filettature stanno nello stesso posto e chiedono linee opposte. Chi vince? La <b>vite</b>, sempre. È lei che copre il foro.'],
 ['fig', figInsieme(), 'Finita la vite le linee si scambiano: la grossa passa dentro.'],
 ['passi', 'Disegnarla senza confondersi', [
  ['Disegna la vite <b>intera</b>, come se il foro non ci fosse.', 'La vite vince, quindi non cambia mai.'],
  ['Disegna il foro solo dove la vite <b>non c’è</b>.', 'Sotto la punta il foro torna visibile.'],
  ['Tratteggia fino alla prima linea grossa.', 'Accanto alla vite è il diametro d, sotto è il nocciolo.'],
  ['Lascia la vite bianca.', 'Le viti piene, tagliate per il lungo, non si sezionano.']]],
 ['h', 'A che distanza metto la linea fine?'],
 ['es', 'il nocciolo di M24 sul foglio', 'Il nocciolo vero della vite è 20,319 mm. Per disegnare si usa spesso 0,8 volte il diametro.', [
  ['(24 − 20,319)/2 = 1,84', 'distanza vera fra le due linee, in mm'],
  ['0,8 · 24 = 19,2', 'nocciolo disegnato'],
  ['(24 − 19,2)/2 = 2,4', 'distanza sul foglio in scala 1:1']],
  'Mezzo millimetro in più, che si vede meglio. È una comodità grafica: per i conti usa sempre il valore vero.'],
 ['p', 'Nelle viti piccole la distanza vera sarebbe così stretta che le due linee si fonderebbero. Per questo si allarga: il disegno deve dire «filetto», la misura la dice la <b>sigla</b>.'],
 ['idea', 'Il disegno di un filetto non si misura. Si riconosce, poi si legge la sigla.'],
 ['err', 'Fermare il tratteggio alla linea fine. Fra fine e grossa restano due strisce bianche, come se il foro fosse liscio e più largo.'],
 ['ricorda', ['Grossa la cresta, fine il fondo.', 'Vite: grossa fuori. Foro: grossa dentro.', 'Tre quarti di cerchio fine nella vista di fronte.', 'Tratteggio fino alla grossa.', 'Avvitate: vince la vite.']],
 ['prova', [['Vedi un cerchio grosso con un arco fine all’esterno. Vite o foro?', 'Foro: la cresta, grossa, è il diametro più piccolo.'], ['Il termine della filettatura con che linea si traccia?', 'Continua grossa, se la filettatura è in vista o in sezione.'], ['In un assieme il tratteggio del pezzo tocca la linea grossa della vite. È giusto?', 'Sì: dove c’è la vite, il confine del pezzo è il diametro d.']]]
] },

'd7-7': { domanda: 'Perché il dado si ferma prima di arrivare in fondo?', pezzi: [
 ['p', 'Stai avvitando un dado verso la testa della vite e a qualche millimetro dalla fine si <b>blocca</b>. Non è sporco. È che lì il filetto non c’è davvero: l’utensile, mentre usciva, ha lasciato gli ultimi giri sempre meno profondi. Per capire perché, bisogna guardare come si fa un filetto.'],
 ['h', 'Tre modi di fare un filetto'],
 ['ul', ['<b>Maschi e filiere</b>. Il maschio è una vite di acciaio duro con i taglienti: entra nel foro e filetta <b>dentro</b>. La filiera è un dado con i taglienti: filetta <b>fuori</b>. Si fa anche a mano.', '<b>Tornitura</b>. Il pezzo gira, l’utensile a punta avanza di un passo esatto a ogni giro. Fa qualunque diametro e passo, una passata dopo l’altra.', '<b>Rullatura</b>. Il pezzo rotola fra due piastre o rulli sagomati. Niente truciolo: il materiale viene <b>schiacciato</b> nel fondo e sale nella cresta.']],
 ['p', 'La rullatura è velocissima ed è il modo normale di fare le viti in serie. In più il fondo del filetto, che è il punto debole, esce compresso e indurito. Il motivo della resistenza è un’aggiunta mia: le slide mostrano solo il procedimento.'],
 ['es', 'da che barra si parte per M24 (costruito)', 'Il materiale tolto dal fondo deve bastare a riempire le creste. Come prima stima si parte dal diametro medio.', [
  ['24 − 0,64952 · 3 = 22,05', 'diametro della barra da rullare'],
  ['24 − 22,05 = 1,95', 'quanto cresce di diametro']],
  'Per rullare si parte più sottili del nominale. Per tornire o usare la filiera si parte da circa 24 mm, e il resto diventa truciolo.'],
 ['h', 'I filetti incompleti'],
 ['p', 'Un utensile da taglio non può fermarsi di colpo contro un gradino. Deve <b>uscire</b>, e mentre esce scava sempre meno. Anche maschio e filiera hanno i primi denti ribassati, per imboccare. Risultato: gli ultimi giri sono filetti a metà. Il dado, che è fatto per filetti interi, si incastra.'],
 ['fig', figGola(), 'A sinistra la distanza a va lasciata libera. A destra il problema è tolto alla radice.'],
 ['p', 'Il punto dove questo dà fastidio è lo <b>spallamento</b>, il gradino contro cui l’altro pezzo dovrebbe appoggiare. Se il dado si ferma prima, i pezzi restano larghi. Hai due rimedi.'],
 ['h', 'Rimedio uno: stare lontani'],
 ['p', 'Si accetta il tratto incompleto e si lascia una distanza <b>a</b> dallo spallamento. Nella tabella di p. 65, UNI 5709, vale circa 3 passi nel caso normale, 2 nel corto e 4 nel lungo. Il tratto incompleto z è circa 2,5 passi.'],
 ['slide', 'La tabella di p. 63 dà distanze diverse da quella di p. 65: per passo 3 la normale è 7,5 mm invece di 9. Sono due norme diverse. Su un disegno scrivi quale usi.'],
 ['h', 'Rimedio due: la gola di scarico'],
 ['p', 'Prima di filettare si scava un <b>solco</b> contro lo spallamento, più profondo del filetto. L’utensile arriva lì e si trova nel vuoto: può fermarsi senza lasciare tracce. Il filetto è completo fino al bordo della gola.'],
 ['p', 'Quanto profondo? Appena <b>sotto il nocciolo</b>. Di più indebolirebbe la vite, di meno l’utensile toccherebbe ancora. E gli angoli sono raccordati con un raggio r, perché uno spigolo vivo lì sarebbe l’inizio di una rottura.'],
 ['es', 'la gola di un M24', 'Dalla tabella di p. 64 per passo 3: d_g = d − 4,4, larghezza fino a 9 mm. Gambo filettato lungo 60 mm dallo spallamento alla punta.', [
  ['24 − 4,4 = 19,6', 'diametro della gola, in mm'],
  ['(20,319 − 19,6)/2 = 0,36', 'quanto scende sotto il nocciolo, da ogni lato'],
  ['60 − 9 = 51', 'lunghezza a filetto completo']],
  'La gola passa sotto il nocciolo di pochi decimi. È il controllo da fare sempre: d_g deve essere minore di d_3.'],
 ['p', 'Nei <b>fori</b> è tutto rovesciato. La gola sta in fondo e deve essere più <b>larga</b> del filetto: per passo 3, almeno d + 0,85 (p. 66).'],
 ['p', 'La gola costa una lavorazione e indebolisce un po’. Se il pezzo può appoggiare più in là, o se una rosetta copre il tratto incompleto, la distanza a basta.'],
 ['idea', 'Ogni utensile ha bisogno di una pista d’uscita. O la allunghi, o scavi una buca dove fermarsi.'],
 ['err', 'Fare la gola con il diametro del nocciolo «preso a occhio» sul disegno. Se il nocciolo è disegnato a 0,8·d, cioè 19,2, la gola vera da 19,6 sembra meno profonda. Il confronto si fa con i numeri veri.'],
 ['ricorda', ['Maschio dentro, filiera fuori.', 'Rullatura: si schiaccia, non si taglia.', 'Ultimi giri incompleti: il dado si blocca.', 'Distanza a, oppure gola.', 'Gola della vite sotto d_3, quella del foro sopra D.']],
 ['prova', [['Una vite rullata ha la testa e un gambo liscio più sottile del filetto. Perché?', 'Perché la barra di partenza ha circa il diametro medio: il filetto è cresciuto verso l’esterno.'], ['Passo 4: quanto vale circa la distanza a normale?', '3 · 4 = 12 mm.'], ['Si può mettere una gola in un foro passante?', 'Non serve: il maschio esce dall’altra parte.']]]
] },

'd7-8': { domanda: 'Quanto deve essere profondo un foro per avvitarci 30 millimetri di vite?', pezzi: [
 ['p', 'Verrebbe da dire: trenta. Ma il maschio non riesce a filettare fino al fondo, e se la vite tocca il fondo prima che la testa appoggi, non stringe niente. Un foro cieco ha bisogno di <b>margine</b>, due volte. Vediamolo nell’ordine in cui si lavora, perché le quote vengono da lì.'],
 ['h', 'Tre fasi'],
 ['fig', figFasi(), 'Il filetto si ferma prima del fondo. La punta a cono la lascia il trapano.'],
 ['passi', 'Dal pieno al foro filettato', [
  ['<b>Fora</b> con la punta di diametro d − P.', 'Resta il materiale giusto da trasformare in filetto.'],
  ['<b>Svasa</b> l’imbocco.', 'La vite si centra e il primo filetto non si sbecca.'],
  ['<b>Maschia</b>, ma non fino in fondo.', 'I primi denti del maschio sono ribassati, e il truciolo ha bisogno di posto.']]],
 ['h', 'I due margini'],
 ['f', 'f = (tratto avvitato) + 3 · P', [['f', 'profondità della filettatura utile'], ['P', 'passo']]],
 ['f', 'L = f + y', [['L', 'profondità del foro, senza la punta'], ['y', 'dalla tabella UNI 5710, p. 66, secondo il passo']]],
 ['p', 'Il primo margine è per la <b>vite</b>: tre giri liberi sotto la punta, così non arriva mai a fine filetto. Il secondo è per il <b>maschio</b>. La norma dà y come valore indicativo.'],
 ['es', 'M24 avvitata per 30 mm (costruito)', 'Passo grosso 3 mm. Dalla tabella y = 13 mm.', [
  ['24 − 3 = 21', 'punta del trapano'],
  ['30 + 3 · 3 = 39', 'profondità della filettatura'],
  ['39 + 13 = 52', 'profondità del foro'],
  ['10,5/tan 60° = 6,06', 'altezza della punta a cono'],
  ['52 + 6,06 = 58,06', 'dove finisce davvero il vuoto']],
  'Per avvitare 30 mm il foro ne occupa 58. Il pezzo deve essere più spesso, altrimenti buchi dall’altra parte: è il controllo che si dimentica.'],
 ['h', 'Come si quota'],
 ['fig', figCieco(), 'Tre quote. La sigla sulle linee fini, le due profondità dalla faccia di ingresso.'],
 ['ul', ['<b>La sigla sul diametro nominale</b>. Nel foro il nominale è la linea <b>fine</b>: la quota va lì, anche se viene spontaneo agganciarla alla grossa.', '<b>La profondità della filettatura</b>, fino alla linea grossa di termine.', '<b>La profondità del foro</b>, fino dove finisce il cilindro. La punta è fuori.', '<b>Lo smusso</b>, se c’è, per esempio 1,5 × 45°.']],
 ['p', 'La punta <b>non</b> si quota. I 120° non li scegli tu: li ha la punta del trapano. Quotarli sarebbe chiedere una cosa che viene da sola.'],
 ['p', 'E il diametro 21? Di solito non si scrive. M24 lo contiene già, e l’officina sa quale punta usare. A p. 76 il diametro della punta compare solo nella fase di foratura, dove il filetto non c’è ancora.'],
 ['h', 'E la vite?'],
 ['p', 'La regola è la stessa, il diametro nominale. Ma nella vite il nominale è la linea <b>grossa</b>, fuori. La lunghezza si dà fino al termine della filettatura utile. I filetti incompleti, se servono, si trattano a parte.'],
 ['tab', ['', 'La sigla si aggancia', 'Perché'], [['vite', 'alle linee grosse', 'd è la cresta'], ['foro', 'alle linee fini', 'D è il fondo']]],
 ['p', 'Nella vista di fronte la sigla si può mettere sul diametro oppure su una linea di richiamo. Il riferimento resta il cerchio del nominale.'],
 ['idea', 'Quota quello che l’operaio <b>imposta</b>: quale maschio, fin dove filettare, fin dove forare. Quello che viene dall’utensile non si scrive.'],
 ['err', 'Quotare la profondità del foro fino alla punta del cono. L’operaio misura il cilindro: il foro verrebbe più corto di 6 mm.'],
 ['ricorda', ['Fora, svasa, maschia.', 'Punta: d − P.', 'Filetto: tratto avvitato + 3P.', 'Foro: filetto + y, senza cono.', 'Sigla sul nominale: fine nel foro, grossa nella vite.']],
 ['prova', [['M8, passo 1,25, avvitata per 12 mm. Quanto è lunga la filettatura?', '12 + 3 · 1,25 = 15,75 mm.'], ['Stesso foro, y = 6,7. Quanto è profondo?', '15,75 + 6,7 = 22,45 mm, senza la punta.'], ['Se il pezzo è troppo sottile, che cosa puoi cambiare?', 'Fare il foro passante, accorciare il tratto avvitato o usare un passo fine, che ha margini più piccoli.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
