/* Teoria del Blocco 11 di Disegno, parte 2 · bloccaggi, particolari, catene di quote. Fonte: Esercitazioni 7, 8 e 11, prove in itinere.
   Esempi costruiti sul volantino di queste pagine e su una ruota in una staffa. */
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

function figBlocchi() {
 function a(x, t, k) {
  var y = 78, Q = [[x + 30, 26], [x + 86, 26], [x + 86, y - 16], [x + 30, y - 16]], q = Q.map(function (p) { return [p[0], 2 * y - p[1]]; }), o = zona(Q, 8) + zona(q, 8), e = k === 3 ? x + 12 : x + 34;
  o += ln(e, y - 16, x + 86, y - 16, 'g') + ln(e, y + 16, x + 86, y + 16, 'g') + ln(x + 86, y - 26, x + 86, y + 26, 'g') + ln(x + 86, y - 26, x + 102, y - 26, 'g') + ln(x + 86, y + 26, x + 102, y + 26, 'g') + ln(e, y - 16, e, y + 16, 'g');
  if (k === 1) o += ln(x + 4, y - 9, e, y - 9, 'g') + ln(x + 4, y + 9, e, y + 9, 'g') + ln(x + 4, y - 9, x + 4, y + 9, 'g') + cop(x + 24, y - 30, 6, 60) + ret(x + 24, y - 30, 6, 60, 'g', C.rv) + cop(x + 9, y - 21, 15, 42) + ret(x + 9, y - 21, 15, 42, 'g', C.rv) + ln(x + 9, y - 10, x + 24, y - 10, 'g', C.rv) + ln(x + 9, y + 10, x + 24, y + 10, 'g', C.rv);
  if (k === 2) o += ret(x + 22, y - 32, 8, 64, 'g', C.rv) + ret(x + 14, y - 12, 8, 24, 'g', C.rv) + ln(x + 30, y - 6, x + 58, y - 6, 't') + ln(x + 30, y + 6, x + 58, y + 6, 't') + ln(x + 58, y - 6, x + 58, y + 6, 't');
  if (k === 3) o += cop(x + 23, y - 18, 6, 36) + ln(x + 23, y - 12, x + 29, y - 12, 'g') + ln(x + 23, y + 12, x + 29, y + 12, 'g') + ret(x + 23, y - 25, 6, 13, 'g', C.rv) + ret(x + 23, y + 12, 6, 13, 'g', C.rv) + ln(x + 23, y - 12, x + 23, y + 12, 'g') + ln(x + 29, y - 12, x + 29, y + 12, 'g');
  return o + ln(x, y, x + 106, y, 'a') + s(x + 54, 156, t, { a: 'middle', b: 1, g: 13 });
 }
 return T.svg(340, 168, 'Tre modi di fermare un mozzo dal lato libero: dado e rosetta, piastrina con vite in testa, anello elastico in una gola.', a(4, 'dado', 1) + a(116, 'piastrina', 2) + a(228, 'anello elastico', 3));
}
function figMozzo() {
 var y = 122;
 return T.svg(340, 236, 'Il volantino estratto dal gruppo: sezione completa con foro e cava, e le sue quote.', mozzo(y, 0) + ln(108, y - 18, 210, y - 18, 'g') + ln(108, y - 18, 108, y + 18, 'g') + ln(210, y - 18, 210, y + 18, 'g') + ln(92, y, 226, y, 'a') + qv(y - 18, y + 18, 78, 108, '⌀24', C.rv) + qv(y - 29, y + 18, 50, 108, '27,3', C.p) + qv(y - 44, y + 44, 244, 210, '⌀58', C.ok) + qv(y - 82, y + 82, 280, 176, '⌀110', C.ok) + qh(108, y + 44, 210, y + 44, 226, '36', C.rv) + qo(138, 176, 24, y - 82, '13', C.p));
}
function figCatena() {
 var y = 60, x = 40, a = 240, c = 14, b = 200, g = 12, st = 20, X = x + a;
 return T.svg(340, 228, 'Ruota fra i bracci di una staffa, con due rosette: dallo spazio si tolgono gli ingombri e resta il gioco.', zona([[x - st, 30], [x, 30], [x, 134], [X, 134], [X, 30], [X + st, 30], [X + st, 152], [x - st, 152]], 9) + ret(x + g, y, c, 52, 'g', C.p) + ret(x + g + c, y - 8, b, 68, 'g') + ret(X - c, y, c, 52, 'g', C.p) + ln(10, y + 26, 330, y + 26, 'a') + s(x + a / 2, y + 16, 'ruota', { a: 'middle' }) + et(x + 34, 30, 'gioco J (ingrandito)', x + 6, 72, C.rv) + T.freccia(x, 180, X, 180, C.ok) + s(x + a / 2, 175, '60', { a: 'middle', c: C.ok, b: 1, g: 13 }) + T.freccia(X, 206, X - c, 206, C.p) + T.freccia(X - c, 206, X - c - b, 206, C.s) + T.freccia(X - c - b, 206, x + g, 206, C.p) + s(x + a / 2, 201, '52', { a: 'middle', c: C.s, b: 1, g: 13 }) + s(X + 6, 211, '3,5', { c: C.p, g: 13 }) + s(x + g + 7, 224, '3,5', { a: 'middle', c: C.p, g: 13 }) + s(x - 6, 211, 'J', { a: 'end', c: C.rv, b: 1 }) + ln(x, 206, x + g, 206, 'g', C.rv) + ln(x, 156, x, 212, 'f') + ln(X, 156, X, 212, 'f'));
}
function figFascia() {
 var x = 50, k = 150;
 function b(y, m, d, t, c) { return ln(x + (m - d) * k, y, x + (m + d) * k, y, 'A', c) + '<circle cx="' + n1(x + m * k) + '" cy="' + y + '" r="4.5" fill="' + c + '"/>' + s(x + (m + d) * k + 8, y + 5, t, { c: c, g: 13 }); }
 return T.svg(330, 136, 'Gioco nominale e campo nel caso peggiore: con tolleranze larghe il minimo diventa negativo.', D.area([[12, 14], [x, 14], [x, 96], [12, 96]], C.rv, 0.18) + b(38, 1, 0.3, '0,7–1,3', C.ok) + b(74, 0.4, 0.6, '−0,2–1', C.rv) + ln(x, 10, x, 100, 'g', C.tx) + [0, 0.5, 1, 1.5].map(function (v) { return ln(x + v * k, 96, x + v * k, 102, 'f') + s(x + v * k, 118, String(v).replace('.', ','), { a: 'middle', g: 13 }); }).join('') + ln(12, 96, 300, 96, 'f') + s(31, 132, 'non entra', { a: 'middle', g: 13, c: C.rv }) + s(236, 132, 'gioco, mm', { a: 'middle', g: 13 }));
}

SITO.teoria('disegno', 'b11', D.V({
'd11-5': { domanda: 'Se la linguetta blocca la puleggia, a che serve il dado?', pezzi: [
 ['p', 'Un anello al dito può fare due movimenti: girare e sfilarsi. Bloccarne uno non blocca l’altro. Fra un mozzo e un albero è uguale. La linguetta impedisce di <b>girare</b>, ma il mozzo può scivolarci sopra come un treno sul binario. Serve qualcuno che gli impedisca di <b>sfilarsi</b>.'],
 ['h', 'Tre compiti, tre pezzi'],
 ['tab', ['Compito', 'Chi lo fa'], [['centrare', 'il foro sull’albero, con la giusta tolleranza'], ['trasmettere la coppia', 'linguetta, spina o altro'], ['fermare lungo l’asse', 'spallamento e bloccaggio']]],
 ['p', 'Prima di disegnare scrivi tre nomi accanto a questi tre compiti. È il modo più rapido per non dimenticare niente.'],
 ['h', 'La coppia'],
 ['p', 'L’albero gira, il suo fianco di cava spinge la linguetta, la linguetta spinge il mozzo. La forza è tanto più grande quanto più l’albero è <b>sottile</b>, perché il braccio è il raggio.'],
 ['es', 'quanto spinge la linguetta (costruito)', 'Coppia 60 N·m su un albero ⌀24. Linguetta 8 × 7 × 28, che sporge circa 3 mm dentro il mozzo.', [
  ['24/2 = 12', 'braccio, in mm'],
  ['60000/12 = 5000', 'forza sui fianchi, in N'],
  ['28 − 8 = 20', 'lunghezza dritta utile, tolte le due estremità tonde'],
  ['20 · 3 = 60', 'area di appoggio nel mozzo, in mm²'],
  ['5000/60 = 83,3', 'pressione, in N/mm²']],
  'Cinquecento chili su un’area come un’unghia. Si capisce perché la linguetta è d’acciaio, perché è lunga quasi come il mozzo, e perché i fianchi devono combaciare. È un ordine di grandezza, non un dimensionamento.'],
 ['p', 'Per coppie piccole basta una <b>spina</b> che attraversa mozzo e albero: ferma tutti e due i movimenti con un pezzo solo. Però fora l’albero da parte a parte e lo indebolisce.'],
 ['h', 'Fermare lungo l’asse'],
 ['p', 'Da un lato c’è quasi sempre lo <b>spallamento</b>: è gratis, viene dalla tornitura. Dal lato libero si sceglie.'],
 ['fig', figBlocchi(), 'Mozzo, sede e spallamento sono gli stessi. Cambia chi chiude dal lato libero.'],
 ['ul', ['<b>Dado e rosetta</b>. Stringe forte e si registra. L’albero va filettato, e serve un antisvitamento.', '<b>Piastrina con viti</b> in testa all’albero. Occupa poco in lunghezza. L’albero va forato e filettato in testa.', '<b>Anello elastico</b> in una gola. Economico e rapido. <b>Non stringe</b>: impedisce solo di uscire, e un po’ di gioco resta.']],
 ['p', 'La differenza vera è fra chi <b>stringe</b> e chi solo <b>trattiene</b>. Dado e piastrina premono il mozzo contro lo spallamento. Per farlo hanno bisogno che la sede sia più corta del mozzo. L’anello invece sta in una gola che cade subito fuori dal mozzo: lì la sede deve essere più <b>lunga</b>.'],
 ['tab', ['Bloccaggio', 'Sede rispetto al mozzo'], [['dado', 'più corta'], ['piastrina', 'più corta'], ['anello elastico', 'più lunga, con la gola fuori']]],
 ['h', 'Come si sceglie'],
 ['passi', 'Quattro domande', [
  ['Il pezzo deve essere <b>stretto</b> o solo trattenuto?', 'Se gira folle non va stretto: anello, o rosetta con gioco.'],
  ['C’è spazio oltre il mozzo?', 'Se no, piastrina o anello.'],
  ['Quanto spinge lungo l’asse?', 'Molto: dado o piastrina. Poco: anello.'],
  ['Si smonta spesso?', 'L’anello si toglie in un attimo, ma vuole la pinza.']]],
 ['p', 'La gola dell’anello è un <b>intaglio</b>: in un albero molto caricato è un punto debole. Per questo si mette vicino all’estremità, dove l’albero lavora poco. È una considerazione generale, non delle slide.'],
 ['idea', 'Prendi il mozzo con due dita e prova: a girarlo, a spingerlo, a tirarlo. Tre prove, tre pezzi che devono opporsi.'],
 ['err', 'Affidare alla linguetta anche il blocco lungo l’asse. È fatta apposta perché il mozzo ci scorra sopra.'],
 ['ricorda', ['Centrare, trascinare, fermare: tre compiti.', 'Linguetta per la coppia, non per l’asse.', 'Spallamento da un lato.', 'Dado e piastrina stringono, l’anello trattiene.', 'Più sottile l’albero, più spinge la linguetta.']],
 ['prova', [['Stessa coppia di 60 N·m, albero ⌀48. Quanto spinge la linguetta?', '60000/24 = 2500 N: la metà.'], ['Un ingranaggio elicoidale spinge forte lungo l’asse. Anello elastico?', 'Meglio di no: dado o piastrina, e la spinta diretta contro lo spallamento.'], ['Dado, ma sede lunga come il mozzo. Che cosa correggi?', 'Accorci la sede, così la rosetta preme sul mozzo.']]]
] },

'd11-6': { domanda: 'Come tiri fuori un pezzo che nel disegno è mezzo coperto?', pezzi: [
 ['p', 'In un puzzle finito ogni tessera ha il bordo nascosto dalle vicine, eppure sai com’è. Ricavare un <b>particolare</b> da un complessivo è uguale: segui il contorno finché si vede, e dove è coperto lo ricostruisci sapendo che cosa c’è sopra.'],
 ['h', 'Isolare'],
 ['p', 'Hai due indizi. Il <b>tratteggio</b>: tutte le zone con lo stesso verso e passo sono dello stesso pezzo. Il <b>numero di posizione</b>: ti dice nome, materiale e quantità nella distinta.'],
 ['h', 'Completare'],
 ['p', 'Togli i vicini uno alla volta e chiediti che cosa lasciano. Ogni pezzo che copre è anche un’informazione.'],
 ['tab', ['Che cosa copriva', 'Che cosa trovi sotto'], [['una vite nel pezzo di sopra', 'foro liscio, più largo'], ['una vite nel pezzo di sotto', 'foro filettato, con preforo'], ['un albero', 'foro con lo stesso diametro nominale'], ['una linguetta', 'cava, con il suo gioco'], ['un dado o una testa', 'una superficie piana di appoggio']]],
 ['fig', figMozzo(), 'Il volantino da solo: la cava si vede sopra l’asse, sotto c’è il foro pieno.'],
 ['p', 'Confronta con il gruppo montato. Albero e linguetta non ci sono più, e riappaiono la linea del foro e la cava <b>passante</b>. La misura 27,3 è la solita quota delle cave nei mozzi: dal fondo della cava alla parte opposta del foro.'],
 ['es', 'la quota della cava', 'Foro ⌀24, cava profonda 3,3 nel mozzo. La profondità si conta dal diametro.', [
  ['24 + 3,3 = 27,3', 'dal fondo della cava al lato opposto del foro']],
  'Si quota così perché è la misura che si prende davvero, con il calibro dentro il foro. La profondità 3,3 da sola partirebbe da un punto del cerchio che la cava ha portato via.'],
 ['h', 'Rigirare'],
 ['p', 'Il particolare non deve avere la stessa posizione che ha nel complessivo. Se è un pezzo da tornio l’asse va <b>orizzontale</b>, come sulla macchina. E le viste si scelgono da capo: il <b>minimo</b> che basta.'],
 ['p', 'Per il volantino basta la sezione, più una piccola vista di fronte del foro che mostri la <b>larghezza</b> della cava. La sezione da sola non la dice.'],
 ['p', 'Anche il tratteggio torna normale, a 45°. Nel complessivo il verso serviva a distinguerlo dai vicini, che qui non ci sono.'],
 ['h', 'Quotare'],
 ['p', 'Qui le quote ci vanno <b>tutte</b>, ma non sono tutte uguali. Prima quelle da cui dipende il montaggio.'],
 ['passi', 'Dal più importante', [
  ['Le quote <b>funzionali</b>: foro ⌀24, lunghezza 36, cava.', 'Se sbagli queste, il gruppo non va insieme.'],
  ['Le loro <b>tolleranze</b>, coordinate con il pezzo vicino.', 'Foro e albero si scelgono in coppia.'],
  ['La <b>rugosità</b> dove c’è contatto.', 'Le superfici libere restano grezze.'],
  ['Le altre: ⌀58, ⌀110, 13.', 'Servono a costruirlo, con tolleranza generale.'],
  ['Smussi e raccordi.', 'Nel complessivo spesso non si vedono, ma servono.']]],
 ['p', 'Il controllo finale è un confronto fra <b>disegni diversi</b>. Il ⌀24 del volantino e il ⌀24 dell’albero devono avere lo stesso nominale. La lunghezza 36 deve essere maggiore dei 35 della sede. Un particolare può essere perfetto da solo e sbagliato insieme agli altri.'],
 ['h', 'Quali pezzi disegnare'],
 ['p', 'Solo quelli <b>non unificati</b>. Nel nostro gruppo due su cinque: albero e volantino. Per gli altri tre la distinta basta.'],
 ['idea', 'Il pezzo che copriva ti dice che forma c’è sotto. Una vite non nasconde: spiega.'],
 ['err', 'Copiare il contorno della vite dentro il pezzo. Nel particolare la vite non c’è: c’è il suo <b>foro</b>, con le linee del foro.'],
 ['ricorda', ['Stesso tratteggio, stesso pezzo.', 'Togli i vicini e ricostruisci il foro.', 'Nuova posizione, minimo delle viste.', 'Prima le quote funzionali.', 'Confronta con i pezzi che lo toccano.']],
 ['prova', [['Foro ⌀30, cava profonda 3,3 nel mozzo. Quale quota scrivi?', '30 + 3,3 = 33,3 mm.'], ['Sotto una vite mordente estrai il pezzo di base. Quante profondità quoti?', 'Due: filettatura e preforo.'], ['Nel complessivo l’albero era verticale. Nel particolare?', 'Orizzontale, come sul tornio.']]]
] },

'd11-7': { domanda: 'Ogni pezzo è nelle tolleranze, ma il gruppo non entra. Di chi è la colpa?', pezzi: [
 ['p', 'Metti cinque libri in uno scaffale misurato giusto giusto. Ogni libro è spesso «circa» tre centimetri. Se sono tutti un pelo più grossi, l’ultimo non entra. Nessun libro è sbagliato: si sono <b>sommati</b> i «circa». Una catena di quote serve a fare questo conto prima di comprare i libri.'],
 ['h', 'La catena'],
 ['p', 'Scegli la misura che ti interessa e che nessuno ha quotato: di solito un <b>gioco</b>. È la quota <b>risultante</b>. Poi parti da un suo estremo e raggiungi l’altro camminando sui pezzi, solo dove si <b>toccano</b>.'],
 ['fig', figCatena(), 'Una freccia va avanti, tre tornano indietro. Quello che manca per chiudere è il gioco.'],
 ['p', 'L’esempio è una ruota che gira fra i bracci di una staffa. Lo spazio è 60, la ruota 52, le due rosette 3,5 ciascuna. Il gioco J è quello che permette alla ruota di girare.'],
 ['f', 'J = A − B − 2 · C', [['A', 'spazio fra i bracci: segno più'], ['B', 'larghezza della ruota: segno meno'], ['C', 'spessore di una rosetta: segno meno, due volte']]],
 ['p', 'Il segno viene dal <b>verso</b> in cui cammini. Un controllo rapido: se questa quota cresce, il gioco cresce? Allora più. Se cala, meno.'],
 ['h', 'Le tolleranze si sommano sempre'],
 ['p', 'E qui c’è l’errore più comune. I nominali si sottraggono, quindi viene da sottrarre anche le tolleranze. No: uno scostamento può andare <b>contro</b> di te qualunque sia il segno della quota. Nel caso peggiore vanno tutti contro.'],
 ['f', 't_J = t_A + t_B + 2 · t_C', [['t', 'tolleranza, più o meno, di ciascuna quota']]],
 ['es', 'la ruota nella staffa (costruito)', 'A = 60 ± 0,1, B = 52 ± 0,1, C = 3,5 ± 0,05.', [
  ['60 − 52 − 2 · 3,5 = 1', 'gioco nominale, in mm'],
  ['0,1 + 0,1 + 2 · 0,05 = 0,3', 'tolleranza nel caso peggiore'],
  ['1 − 0,3 = 0,7', 'gioco minimo'],
  ['1 + 0,3 = 1,3', 'gioco massimo']],
  'Il minimo è positivo: qualunque combinazione di pezzi buoni si monta e gira.'],
 ['p', 'Verifica il minimo a mano, per convincerti: staffa stretta 59,9, ruota larga 52,1, rosette spesse 3,55. Quindi 59,9 − 52,1 − 2 · 3,55 = 0,7. Ecco i quattro pezzi sfortunati insieme.'],
 ['h', 'Quando non torna'],
 ['p', 'Ora qualcuno, per ridurre il gioco, porta la ruota a 52,6 e per risparmiare lascia ± 0,2 su A e B e ± 0,1 su C.'],
 ['es', 'il gruppo che a volte non si monta (costruito)', 'A = 60 ± 0,2, B = 52,6 ± 0,2, C = 3,5 ± 0,1.', [
  ['60 − 52,6 − 2 · 3,5 = 0,4', 'gioco nominale: sembra andare bene'],
  ['0,2 + 0,2 + 2 · 0,1 = 0,6', 'tolleranza'],
  ['0,4 − 0,6 = −0,2', 'gioco minimo: negativo'],
  ['0,4 + 0,6 = 1', 'gioco massimo']],
  'Negativo vuol dire che i pezzi si sovrappongono: non entrano. Succede solo a qualche gruppo, ed è il guaio peggiore perché sembra un caso.'],
 ['fig', figFascia(), 'A sinistra dello zero ci sono i gruppi che non si montano.'],
 ['h', 'Come si rimedia'],
 ['ul', ['<b>Più gioco nominale</b>: gratis, se il funzionamento lo permette.', '<b>Meno anelli</b>: una rosetta in meno toglie una tolleranza intera. Per questo si quota direttamente la distanza che serve.', '<b>Tolleranze più strette</b>, cominciando da dove costano meno.', '<b>Un pezzo di registro</b>: una rosetta scelta al montaggio fra spessori diversi, oppure una vite che si regola.']],
 ['p', 'Un’osservazione per essere onesti: è raro che capitino tutti insieme i pezzi peggiori. Chi produce in grande serie usa conti <b>statistici</b> e accetta qualche scarto. Il caso peggiore è più severo ma dà una garanzia, ed è quello che si chiede qui.'],
 ['p', 'La stessa tecnica serve senza tolleranze, per trovare una misura che <b>manca</b>. Cammini da un punto all’altro, sommi con i segni, e il totale è la distanza. È quello che fa l’Esercitazione 7.'],
 ['idea', 'I nominali hanno un segno. Le tolleranze no: si sommano sempre.'],
 ['err', 'Saltare da un pezzo all’altro dove c’è aria. Se le due superfici non si toccano, in mezzo c’è un altro gioco e la catena non è chiusa.'],
 ['ricorda', ['Scegli la risultante, poi fai il giro.', 'Passa solo dai contatti.', 'Segno: se cresce, il gioco cresce?', 'Tolleranze: somma, sempre.', 'Minimo negativo: a volte non si monta.']],
 ['prova', [['Togli una rosetta e allarghi la ruota di 3,5 mm. Quanto vale la tolleranza del gioco nel primo esempio?', '0,1 + 0,1 + 0,05 = 0,25: un anello in meno, più precisione.'], ['A = 80 ± 0,2 e B = 79 ± 0,3. Il pezzo B entra sempre in A?', 'Sì: 1 − 0,5 = 0,5 mm di gioco minimo.'], ['Nella catena una quota compare due volte con segni opposti. Che cosa significa?', 'Che si annulla: c’è una strada più corta che la evita.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
