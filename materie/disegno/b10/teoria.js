/* Teoria del Blocco 10 di Disegno, parte 1 · viti, dadi, rosette, vite mordente, bullone. Fonte: slide 8 (DTI_MEC_8), p. 1-40, 53-54, 74-75.
   Misure di M20 dalle tabelle: passo 2,5, foro passante 22 (p. 24), dado 16 (p. 38), rosetta 21/37/3 (p. 40). Giochi ingranditi nei disegni. */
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

function figTeste() {
 function pz(x) { return ln(x - 46, 60, x - 18, 60, 'f', C.ok) + ln(x + 18, 60, x + 46, 60, 'f', C.ok); }
 return T.svg(330, 214, 'Tre teste: esagonale e cilindrica, con l misurata sotto la testa; svasata, con l che comprende la testa.', esa(52, 36, 24, 24) + gambo(52, 60, 160, 100, 14) + ln(52, 26, 52, 170, 'a') + ret(144, 34, 42, 26, 'g') + gambo(165, 60, 160, 100, 14) + ln(165, 26, 165, 170, 'a') + lin([[264, 74], [250, 60], [306, 60], [292, 74]], 'g') + ln(264, 74, 292, 74, 'g') + gambo(278, 74, 160, 108, 14) + ln(278, 50, 278, 170, 'a') + qv(60, 160, 92, 66, 'l', C.rv) + qv(60, 160, 206, 179, 'l', C.rv) + qv(60, 160, 322, 306, 'l', C.rv) + s(52, 190, 'esagonale', { a: 'middle', g: 13 }) + s(165, 190, 'cilindrica', { a: 'middle', g: 13 }) + s(278, 190, 'svasata', { a: 'middle', g: 13 }) + s(165, 208, 'l parte dal piano d’appoggio', { a: 'middle', g: 13, c: C.rv }));
}
function figPunte() {
 function g(x, y, t, d) { return lin([[x + 100, y], [x + d[0][0], y + d[0][1]]].concat(d.slice(1).map(function (p) { return [x + p[0], y + p[1]]; }), [[x + 100, y + 32]]), 'g') + ln(x - 6, y + 16, x + 108, y + 16, 'a') + s(x + 50, y + 54, t, { a: 'middle', g: 13 }); }
 return T.svg(330, 164, 'Quattro estremità: smussata, bombata, conica e cilindrica.', g(30, 14, 'smussata', [[16, 0], [10, 6], [10, 26], [16, 32]]) + pp('M' + 300 + ' 14 H214 Q200 30 214 46 H300') + ln(194, 30, 308, 30, 'a') + s(250, 68, 'bombata', { a: 'middle', g: 13 }) + g(30, 94, 'conica', [[22, 0], [6, 16], [22, 32]]) + g(200, 94, 'cilindrica', [[28, 0], [28, 6], [8, 6], [8, 26], [28, 26], [28, 32]]));
}
function figEsa() {
 var x = 92, y = 88, r = 52, P = [], i; for (i = 0; i < 6; i++) P.push([x + r * Math.cos((60 * i) * R), y + r * Math.sin((60 * i) * R)]);
 var h = r * Math.sqrt(3) / 2;
 function d(x0, m, t) { return ret(x0, 62, m, 52, 'g') + ln(x0, 88, x0 + m, 88, 'g') + ln(x0 - 6, 88, x0 + m + 6, 88, 'a') + s(x0 + m / 2, 138, t, { a: 'middle', g: 13 }); }
 return T.svg(330, 190, 'Esagono con larghezza in chiave s fra facce e misura e fra spigoli; dado alto, normale e basso.', pol(P) + ce(x, y, 24, 'g') + ln(x - 64, y, x + 64, y, 'a') + ln(x, y - 56, x, y + 56, 'a') + qv(y - h, y + h, 22, x - r / 2, 's', C.rv) + qo(x - r, x + r, 164, y, 'e', C.p) + d(178, 36, 'alto') + d(236, 29, 'normale') + d(296, 18, 'basso') + s(246, 168, 'altezze d; 0,8 d; 0,5 d', { a: 'middle', g: 13 }));
}
function figRos() {
 function a(x, r1, r2, t, u) { return '<circle cx="' + x + '" cy="78" r="' + n1((r1 + r2) / 2) + '" fill="none" stroke="' + C.rv + '" stroke-opacity="0.45" stroke-width="' + n1(r2 - r1) + '"/>' + ce(x, 78, r1, 'g') + ce(x, 78, r2, 'g') + s(x, 160, t, { a: 'middle', b: 1, g: 13 }) + s(x, 178, u, { a: 'middle', g: 13 }); }
 return T.svg(330, 188, 'Superficie di appoggio di un dado M20 senza rosetta e con rosetta, in proporzione.', a(85, 37.4, 51, 'solo dado', '327 mm²') + a(240, 35.7, 62.9, 'con rosetta', '729 mm²'));
}
function figMord() {
 var x = 100;
 return T.svg(340, 236, 'Vite mordente in sezione: foro largo nel pezzo sopra, filettato e cieco in quello sotto.', forata(x, 50, 50, 26, 78, 1) + cieco(x, 100, 150, 165, 188, 20, 78, 222, -1) + esa(x, 25, 25, 34) + gambo(x, 50, 150, 90, 20) + ln(x, 14, x, 212, 'a') + et(196, 44, 'testa: preme', x + 20, 38, C.p) + et(196, 78, 'foro liscio, largo', x + 23, 72, C.ok) + et(196, 112, 'giunzione', x + 60, 100) + et(196, 138, 'avvitata: 1–1,5 d', x + 10, 130, C.p) + et(196, 164, 'filetto libero: 3P', x + 10, 158, C.rv) + et(196, 190, 'preforo e cono', x + 8, 180, C.rv));
}
function figIns() {
 return [T.svg(190, 178, 'Vite di pressione: attraversa un pezzo filettato e la sua punta preme sull’albero.', zona([[20, 20], [79, 20], [79, 76], [20, 76]], 8) + zona([[111, 20], [170, 20], [170, 76], [111, 76]], 8) + lin([[79, 26], [79, 76], [95, 92], [111, 76], [111, 26], [79, 26]], 'g') + ln(82, 26, 82, 76, 'f') + ln(108, 26, 108, 76, 'f') + ln(79, 76, 111, 76, 'g') + ln(95, 12, 95, 104, 'a') + lin([[24, 82], [85, 82], [95, 92], [105, 82], [166, 82]], 'g', C.p) + ln(24, 122, 166, 122, 'g', C.p) + s(95, 114, 'albero', { a: 'middle', c: C.p }) + s(95, 146, 'vite di pressione', { a: 'middle', b: 1 }) + s(95, 166, 'lavora la punta', { a: 'middle', g: 13 })), T.svg(190, 178, 'Inserto filettato: boccola con filetto fuori e dentro, nel materiale tenero.', zona([[20, 20], [63, 20], [63, 100], [127, 100], [127, 20], [170, 20], [170, 124], [20, 124]], 9) + zona([[63, 20], [79, 20], [79, 90], [63, 90]], 5, -1) + zona([[111, 20], [127, 20], [127, 90], [111, 90]], 5, -1) + ln(95, 12, 95, 112, 'a') + ln(67, 20, 67, 90, 'f') + ln(123, 20, 123, 90, 'f') + ln(75, 20, 75, 90, 'f') + ln(115, 20, 115, 90, 'f') + s(95, 146, 'inserto', { a: 'middle', b: 1 }) + s(95, 166, 'boccola d’acciaio', { a: 'middle', g: 13 }))];
}
function bull(x, cal, r) {
 var h = cal ? r : r + 6; return forata(x, 45, 40, h, 62, 1) + forata(x, 85, 50, h, 62, -1) + esa(x, 22, 23, 30) + gambo(x, cal ? 128 : 45, 184, cal ? 132 : 122, cal ? r - 4 : r) + (cal ? ln(x - r, 45, x - r, 128, 'g') + ln(x + r, 45, x + r, 128, 'g') + ln(x - r, 128, x + r, 128, 'g') : '') + '<rect x="' + (x - 36) + '" y="135" width="72" height="6" fill="var(--bg)" stroke="none"/>' + ret(x - 36, 135, 72, 6, 'g') + '<rect x="' + (x - 30) + '" y="141" width="60" height="30" fill="var(--bg)" stroke="none"/>' + esa(x, 141, 30, 30) + ln(x, 12, x, 196, 'a');
}
function figBull() { return [T.svg(190, 224, 'Bullone in sezione: due fori lisci più larghi della vite, rosetta e dado sotto.', bull(95, 0, 17) + s(95, 216, 'bullone: c’è gioco', { a: 'middle', b: 1 })), T.svg(190, 224, 'Vite calibrata in sezione: il tratto liscio riempie il foro, la filettatura è più sottile.', bull(95, 1, 21) + s(95, 216, 'calibrata: riempie', { a: 'middle', b: 1 }))]; }

SITO.teoria('disegno', 'b10', D.V({
'd8': { filo: 'Hai due pezzi e vuoi tenerli insieme, ma poterli anche separare. Le soluzioni sono tre: vite mordente, bullone, prigioniero. La scelta dipende da due domande semplici: posso forare da parte a parte? Quante volte lo smonterò? Il resto del blocco è fatto di particolari che decidono se il collegamento tiene: quanto avvitare, che dado mettere, come impedire che si allenti.' },
'd8-1': { domanda: 'Perché la lunghezza di una vite svasata comprende anche la testa?', pezzi: [
 ['p', 'Compri una vite esagonale da 40 e una svasata da 40, le metti vicine sul tavolo e non sono lunghe uguali. Chi ha scelto non era distratto. La lunghezza non serve a descrivere la vite, serve a sapere <b>quanto entra nel pezzo</b>. E la testa svasata nel pezzo ci entra.'],
 ['h', 'Le tre parti'],
 ['ul', ['<b>Testa</b>: riceve la chiave e preme sul pezzo.', '<b>Gambo</b>: la parte cilindrica, filettata tutta o in parte.', '<b>Estremità</b>: la punta, che imbocca il foro.']],
 ['fig', figTeste(), 'In tutti e tre i casi l parte dal piano su cui la testa appoggia, o a cui è a filo.'],
 ['f', 'l = spessore attraversato + tratto avvitato', [['l', 'lunghezza nella sigla'], ['spessore attraversato', 'dal piano d’appoggio alla giunzione']]],
 ['es', 'stesso lavoro, tre teste (costruito)', 'Piastra superiore da 18 mm, tratto da avvitare 12 mm, vite M8. La testa cilindrica sta in una sede profonda 9 mm.', [
  ['18 + 12 = 30', 'testa esagonale: appoggia sopra la piastra'],
  ['18 + 12 = 30', 'testa svasata: è a filo con la piastra'],
  ['18 − 9 + 12 = 21', 'testa cilindrica incassata: appoggia sul fondo della sede']],
  'Esagonale e svasata si scelgono con lo <b>stesso conto</b>. È questo il vantaggio della convenzione. Nella cilindrica il piano d’appoggio è più in basso; fra le lunghezze unificate si prende poi quella che sta nella regola dell’avvitamento.'],
 ['h', 'Scegliere la testa'],
 ['tab', ['Testa', 'Quando', 'Limite'], [['esagonale', 'forza alta, chiave normale', 'sporge e vuole spazio attorno'], ['cilindrica con esagono incassato', 'forza alta, niente sporgenze', 'serve una sede cilindrica'], ['svasata', 'superficie a filo', 'si centra da sola e non perdona fori spostati'], ['con intaglio o croce', 'forze piccole, cacciavite', 'non puoi stringere molto']]],
 ['p', 'Il terzo limite merita una parola. La testa conica si infila nella sua sede e lì vuole stare. Se i due fori non coincidono, la vite si piega o appoggia da un lato solo. Il motivo è mio, le slide mostrano solo la forma.'],
 ['h', 'La larghezza in chiave'],
 ['p', 'Nell’esagono la misura che conta è <b>s</b>, fra due facce <b>opposte</b>: è l’apertura della chiave. Fra due spigoli la misura è più grande, e quella serve per sapere se la testa gira senza toccare.'],
 ['es', 'quanto spazio occupa una testa M8', 'Dalla tabella a p. 38, s = 13 mm.', [
  ['13/cos 30° = 15,01', 'distanza fra spigoli vivi, in mm'],
  ['15,01/2 = 7,5', 'raggio spazzato quando gira']],
  'La tabella dà e = 14,38 come minimo, perché gli spigoli sono smussati. E questa è solo la testa: la <b>chiave</b> chiede molto di più.'],
 ['p', 'Le slide a p. 9 e 10 danno infatti gli spazi di manovra. Una chiave a forchetta ha bisogno di ruotare almeno 60° per riprendere la faccia successiva. Una chiave a bussola lavora dall’alto e chiede solo un anello libero attorno.'],
 ['h', 'La punta'],
 ['fig', figPunte(), 'Smussata e bombata servono a imboccare. Conica e cilindrica servono a premere o a entrare in una sede.'],
 ['p', 'In una vite di collegamento l’estremità deve solo entrare dritta e non rovinare il primo filetto. Nelle viti di pressione invece è <b>lei</b> che lavora.'],
 ['slide', 'A p. 17 la lettera l indica la lunghezza del gambo, l_1 e l_2 le porzioni filettate. Nella figura della svasata, però, l parte dal piano superiore della testa: è la regola di questa pagina.'],
 ['idea', 'Metti un dito sulla superficie del pezzo, nel punto dove arriva la testa. Da lì in giù si conta l.'],
 ['err', 'Usare la chiave da 8 per una vite M8. Il numero dopo M è il filetto; la chiave è s, cioè 13.'],
 ['ricorda', ['l parte dal piano d’appoggio.', 'Svasata: testa compresa.', 's fra facce opposte.', 'Fra gli spigoli: s diviso cos 30°.', 'Lascia posto per la chiave, non solo per la testa.']],
 ['prova', [['Vite svasata, l = 25, piastra da 10. Quanto si avvita?', '25 − 10 = 15 mm.'], ['Esagono con s = 19. Quanto misura fra spigoli vivi?', '19/cos 30° = 21,94 mm.'], ['Una testa esagonale è dentro una sede stretta, larga 1 mm più di e. Che cosa non va?', 'La testa gira, ma la chiave non entra.']]]
] },

'd8-2': { domanda: 'Perché mettere una rosetta, se il dado tiene già?', pezzi: [
 ['p', 'Cammina sulla neve con gli scarponi e affondi. Metti le ciaspole e resti sopra: stesso peso, più <b>superficie</b>. La rosetta è la ciaspola del dado.'],
 ['h', 'La rosetta'],
 ['p', 'Il dado preme solo su una corona sottile: dentro c’è il foro, che è più largo della vite. La rosetta allarga la corona.'],
 ['fig', figRos(), 'In colore la superficie che preme. Le proporzioni sono quelle vere.'],
 ['es', 'la pressione sotto un dado M20', 'Dado con s = 30, foro passante 22. Rosetta 21 dentro, 37 fuori. Del dado conto il cerchio di diametro 30.', [
  ['π/4 · (30² − 22²) = 326,7', 'appoggio senza rosetta, in mm²'],
  ['π/4 · (37² − 21²) = 728,8', 'appoggio con rosetta'],
  ['728,8/326,7 = 2,23', 'rapporto']],
  'A parità di forza la pressione media sul pezzo scende a meno della metà. Su alluminio o plastica è la differenza fra un segno e un cratere. Il conto suppone una rosetta abbastanza rigida da distribuire la forza.'],
 ['p', 'Ha altri due compiti: protegge il pezzo dallo <b>strisciamento</b> mentre giri, e copre un foro largo o una superficie irregolare. Per questo va sotto l’elemento che <b>ruota</b>, di solito il dado.'],
 ['tab', ['Norma', 'Rosetta piana'], [['ISO 7089', 'serie normale'], ['ISO 7090', 'normale, con smusso'], ['ISO 7092', 'serie stretta']]],
 ['h', 'Quanto è alto un dado'],
 ['fig', figEsa(), 'A sinistra l’esagono con le sue due misure. A destra i tre dadi, a parità di diametro.'],
 ['p', 'Più è alto, più filetti lavorano insieme. Il dado normale è già abbastanza alto da far cedere prima la vite, se le classi sono abbinate bene. Quello alto dà margine, quello basso si usa quando manca spazio o come secondo dado.'],
 ['es', 'quanti filetti tengono in M20', 'Altezze dalla tabella di p. 38, passo 2,5 mm.', [
  ['20/2,5 = 8', 'dado alto'],
  ['16/2,5 = 6,4', 'dado normale'],
  ['9/2,5 = 3,6', 'dado basso']],
  'Il basso ha poco più di metà dei filetti del normale: non metterlo da solo dove serve tutta la forza.'],
 ['p', 'Le norme sono ISO <b>4032</b> per il normale, <b>4033</b> per l’alto, <b>4035</b> per il basso. Quelli quadri ed esagonali si stringono con la chiave. Quelli zigrinati o ad alette si stringono a <b>mano</b>, per collegamenti leggeri.'],
 ['h', 'Leggere una sigla'],
 ['p', 'La designazione è una lista in <b>ordine fisso</b>. Prendi: Vite M20 × 80 ISO 4017 - 8.8.'],
 ['passi', 'Un pezzo alla volta', [
  ['<b>Vite</b>: che cos’è.', 'Il nome dell’elemento.'],
  ['<b>M20</b>: la filettatura.', 'Il passo non c’è, quindi è quello grosso.'],
  ['<b>80</b>: la lunghezza.', 'Contata dal piano d’appoggio della testa.'],
  ['<b>ISO 4017</b>: la forma.', 'Testa esagonale, gambo tutto filettato. La 4014 è filettata in parte.'],
  ['<b>8.8</b>: la classe.', 'Quanto resiste l’acciaio.']]],
 ['p', 'Un dado non ha lunghezza: Dado M20 ISO 4032 - 8. La classe ha <b>un</b> numero solo, e si abbina a quella della vite. In fondo possono esserci materiale e finitura, per esempio brunito.'],
 ['p', 'Nota che cosa <b>manca</b>: altezza della testa, chiave, smussi. Li fissa la norma. È il motivo per cui una vite unificata non si disegna in un particolare: basta la sigla nella distinta.'],
 ['slide', 'La tabella dei dadi a p. 38 viene dalle norme precedenti: per qualche diametro chiave e altezza differiscono da quelle ISO. Per i compiti usa la tabella del corso, e scrivi da dove hai preso il valore.'],
 ['idea', 'La sigla risponde a cinque domande nell’ordine: cosa, che filetto, quanto lunga, che forma, quanto forte.'],
 ['err', 'Scrivere M20 × 80 come se 80 fosse il passo. Dopo la M, il passo fine viene per primo e la lunghezza dopo: M20 × 1,5 × 80.'],
 ['ricorda', ['Rosetta: più superficie, meno pressione.', 'Va sotto ciò che gira.', 'Dado: d, 0,8 d, 0,5 d.', 'Ordine: nome, filetto, lunghezza, norma, classe.', 'Le parti unificate si designano, non si quotano.']],
 ['prova', [['Come designi un dado alto M20, classe 10?', 'Dado M20 ISO 4033 - 10.'], ['Perché la rosetta ha il foro da 21 e non da 20?', 'Per infilarla sulla vite senza forzare: serve gioco.'], ['Un dado zigrinato su una testata di motore: ti convince?', 'No: si stringe a mano, la forza sarebbe troppo piccola.']]]
] },

'd8-3': { domanda: 'Perché il pezzo sotto la testa non deve essere filettato?', pezzi: [
 ['p', 'Sembra ragionevole: se due pezzi vanno uniti, filettiamoli tutti e due, così tengono di più. Prova a immaginarlo. La vite sale nei due pezzi della <b>stessa</b> quantità a ogni giro. Se fra loro c’è mezzo millimetro di aria, quel mezzo millimetro resta per sempre.'],
 ['p', 'La vite stringe solo se uno dei due pezzi può <b>scorrere</b>. La testa tira giù quello sopra, il filetto tira su quello sotto. Così si chiama <b>vite mordente</b>: foro liscio sopra, foro filettato sotto.'],
 ['fig', figMord(), 'Dall’alto in basso. Il gioco nel foro liscio è ingrandito.'],
 ['h', 'Quattro misure da scegliere'],
 ['ul', ['<b>Foro passante</b>: più largo della vite, secondo la ISO 273. Tre serie: fine, media, grossolana. Senza altre indicazioni si prende la media.', '<b>Tratto avvitato</b>: fra 1 e 1,5 volte d.', '<b>Filettatura libera</b> sotto la vite: circa 3 passi.', '<b>Preforo</b>: ancora più in basso, della quantità y della UNI 5710.']],
 ['p', 'Perché proprio fra 1 e 1,5? Con troppo pochi filetti, il filetto si strappa. Con troppi non si guadagna niente: i primi giri prendono quasi tutto il carico, quelli in fondo stanno a guardare. Per materiali <b>teneri</b> si va verso il limite alto.'],
 ['es', 'una vite M20 dall’inizio alla fine (costruito)', 'Piastra superiore da 25 mm, testa esagonale. Passo 2,5, y = 11,4 dalla tabella UNI 5710.', [
  ['25 + 20 = 45', 'lunghezza minima, avvitamento d'],
  ['25 + 1,5 · 20 = 55', 'lunghezza massima, avvitamento 1,5 d'],
  ['50 − 25 = 25', 'avvitamento con la vite unificata da 50'],
  ['25 + 3 · 2,5 = 32,5', 'profondità della filettatura'],
  ['32,5 + 11,4 = 43,9', 'profondità del preforo'],
  ['8,75/tan 60° = 5,05', 'altezza del cono, punta da 17,5']],
  'Vite M20 × 50, foro passante 22. Il vuoto arriva a circa 49 mm sotto la giunzione: il pezzo di sotto deve essere più spesso.'],
 ['p', 'Nota la <b>catena</b>: prima il campo ammesso, poi la lunghezza unificata, e solo alla fine le profondità. Se parti dalle profondità devi rifare tutto.'],
 ['h', 'Come si disegna'],
 ['p', 'Tre dettagli che si guardano subito in un compito. Nel pezzo sopra ci sono <b>due</b> linee per lato: la parete del foro e il fianco della vite. La giunzione si <b>interrompe</b> sulla vite. La filettatura della vite comincia <b>sopra</b> la giunzione: se cominciasse sotto, la vite si bloccherebbe prima di stringere.'],
 ['h', 'Se il materiale è tenero: l’inserto'],
 ['fig', figIns(), 'A sinistra la vite di pressione, a destra un inserto dentro un pezzo tenero.'],
 ['p', 'L’<b>inserto</b> è una boccola d’acciaio, o una molla elicoidale, che si pianta nel pezzo e offre il filetto alla vite. Il filetto esterno è più largo, quindi il carico si distribuisce su più materiale tenero. E quando sviti, a consumarsi è l’acciaio.'],
 ['p', 'Conviene in tre casi: pezzo di alluminio o plastica, collegamento smontato spesso, filetto rovinato da <b>riparare</b>.'],
 ['h', 'La vite di pressione'],
 ['p', 'Qui la testa non serve quasi a niente, a volte non c’è. La vite attraversa un pezzo filettato e con la <b>punta</b> preme sull’altro, per esempio su un albero, e gli impedisce di muoversi. La forma della punta si sceglie in base a quanto si vuole premere e a quanto si può segnare il pezzo. Se la forza è seria si prepara una sede.'],
 ['p', 'È un blocco comodo ma leggero: tiene per attrito e per un’impronta piccola. Per trasmettere una coppia vera si usano altri collegamenti.'],
 ['idea', 'La vite mordente è una pinza: testa da una parte, filetto dall’altra. In mezzo deve potersi muovere qualcosa.'],
 ['err', 'Disegnare il foro superiore a filo con la vite. Manca la seconda linea: chi legge pensa a un foro filettato, o a un montaggio forzato.'],
 ['ricorda', ['Sopra liscio e largo, sotto filettato.', 'Avvitamento fra d e 1,5 d.', 'Poi 3P di filetto libero, poi y.', 'Filettatura della vite oltre la giunzione, verso la testa.', 'Inserto: materiale tenero o smontaggi frequenti.']],
 ['prova', [['M20, piastra da 32. Quali lunghezze sono ammesse?', 'Da 32 + 20 = 52 a 32 + 30 = 62 mm: per esempio 55 o 60.'], ['La vite tocca il fondo del filetto prima di stringere. Che cosa si vede?', 'La testa resta sollevata e il pezzo sopra balla.'], ['Perché non fare il foro passante da 20 esatti?', 'La vite non entrerebbe, e basterebbe un piccolo errore di posizione per non montare più.']]]
] },

'd8-4': { domanda: 'Se il foro è più largo della vite, che cosa impedisce ai pezzi di scivolare?', pezzi: [
 ['p', 'Appoggia un libro su un tavolo e spingilo di lato: scivola. Ora premilo forte con la mano e spingi di nuovo: non si muove. Non l’hai agganciato, l’hai <b>premuto</b>. Il bullone fa esattamente questo.'],
 ['h', 'Il bullone'],
 ['p', 'Bullone vuol dire <b>vite più dado</b>. Nessuno dei due pezzi è filettato: due fori lisci, più larghi della vite, allineati. Il dado tira, la testa spinge, i pezzi restano schiacciati in mezzo.'],
 ['fig', figBull(), 'A sinistra la vite passa con gioco. A destra il gambo riempie il foro e solo la filettatura è più sottile.'],
 ['p', 'È la soluzione più semplice da fabbricare: due forature e basta. Ma chiede due cose. Devi poter forare <b>da parte a parte</b>, e devi arrivare con una chiave da <b>tutti e due</b> i lati, uno per girare e uno per tenere fermo.'],
 ['h', 'Quanto deve essere lunga la vite'],
 ['f', 'L ≥ s_1 + s_2 + r + m + sporgenza', [['s_1, s_2', 'spessori dei pezzi'], ['r', 'spessore della rosetta'], ['m', 'altezza del dado'], ['sporgenza', 'qualche filetto oltre il dado']]],
 ['es', 'un bullone M20 (costruito)', 'Pezzi da 20 e 25 mm, rosetta 3, dado 16, sporgenza di due filetti, passo 2,5.', [
  ['20 + 25 + 3 + 16 = 64', 'tutto quello che la vite attraversa'],
  ['64 + 2 · 2,5 = 69', 'lunghezza minima'],
  ['70 − 64 = 6', 'sporgenza vera con la vite da 70']],
  'Si prende la lunghezza unificata subito <b>sopra</b>: 70 mm.'],
 ['p', 'Perché deve sporgere? I primi filetti della punta sono smussati, quindi incompleti. Se finiscono dentro il dado, il dado lavora con meno filetti di quelli che ha.'],
 ['p', 'E la filettatura dove comincia? <b>Prima</b> della faccia su cui stringe il dado, cioè ancora dentro il pezzo. Altrimenti il dado arriva al gambo liscio e si blocca, e tu credi di avere stretto.'],
 ['h', 'La forza di lato'],
 ['p', 'Torniamo alla domanda. Se una forza spinge i pezzi di traverso, si oppone l’<b>attrito</b> fra le facce. La vite non c’entra direttamente, c’entra perché preme.'],
 ['es', 'quanto tiene un bullone di lato (costruito)', 'Forza di serraggio 100 kN, coefficiente di attrito 0,15 fra le facce.', [
  ['0,15 · 100 = 15', 'forza laterale massima prima dello scivolamento, in kN']],
  'Meno di un sesto di quella con cui stringi. E se il serraggio cala, cala anche questa. Superato il limite i pezzi scivolano finché il foro non tocca la vite.'],
 ['h', 'Quando non basta: la vite calibrata'],
 ['p', 'Se non puoi permetterti nemmeno quel piccolo scivolamento, togli il <b>gioco</b>. Nella vite calibrata il tratto liscio ha lo stesso diametro del foro, a meno delle tolleranze. Fa due mestieri: stringe, come un bullone, e tiene in posizione, come una spina.'],
 ['p', 'La filettatura è <b>più sottile</b> del tratto liscio. Deve attraversare il foro preciso senza toccarlo: rovinerebbe tutte e due le superfici.'],
 ['tab', ['', 'Bullone', 'Calibrata'], [['gioco nel foro', 'sì', 'quasi zero'], ['forza di lato', 'attrito', 'attrito e gambo'], ['foro', 'solo trapano', 'alesato, preciso'], ['costo', 'basso', 'alto']]],
 ['p', 'Il termine «alesato» non è in queste pagine, ma è la lavorazione che dà a un foro la precisione richiesta. Spesso i due pezzi si forano <b>insieme</b>, così i fori coincidono per forza.'],
 ['idea', 'Bullone: tiene perché preme. Calibrata: tiene anche perché riempie.'],
 ['err', 'Pensare che nel bullone il gambo faccia da perno. Con il gioco non tocca niente: se lo tocca, i pezzi sono già scivolati.'],
 ['ricorda', ['Bullone: due fori lisci, nessun pezzo filettato.', 'Serve accesso dai due lati.', 'L: somma di tutto più la sporgenza, poi si arrotonda in su.', 'Filettatura che inizia dentro il pezzo.', 'Calibrata: gambo uguale al foro, filetto più sottile.']],
 ['prova', [['Nel conto di prima aggiungi una seconda rosetta sotto la testa. Quanto deve misurare la vite?', '69 + 3 = 72, quindi la lunghezza unificata dopo: 80 mm (75 se il fornitore la prevede).'], ['Raddoppi il serraggio: che cosa succede alla forza laterale ammessa?', 'Raddoppia anche lei, è proporzionale.'], ['Due piastre che devono restare allineate al centesimo: che cosa usi?', 'Viti calibrate, oppure bulloni e spine separate.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
