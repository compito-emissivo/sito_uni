/* Teoria del Blocco 13 di Disegno, parte 2 · accoppiamenti, foro base e albero base, scelta, indicazione, calibri. Fonte: slide 10, p. 29–50.
   Esempi costruiti, con i valori di iso.js. Da caricare dopo iso.js. */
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
var Z = g.DisTol, CF = C.p, CA = C.rv; // colore del foro, colore dell'albero
if (!Z) return;
/* zona di tolleranza: rettangolo da sup a inf (µm) con i due scostamenti scritti di fianco; y0 = linea dello zero, k = punti per µm */
function zt(x, w, n, sup, inf, y0, k, c, lato) {
 var a = y0 - sup * k, b = y0 - inf * k, sx = lato === 's', X = sx ? x - 5 : x + w + 5, o = { a: sx ? 'end' : 'start', g: 13, c: c };
 return D.area(rr(x, a, w, b - a), c, 0.22) + '<rect x="' + n1(x) + '" y="' + n1(a) + '" width="' + w + '" height="' + n1(b - a) + '" fill="none" stroke="' + c + '" stroke-width="2"/>' + s(x + w / 2, (a + b) / 2 + 5, n, { a: 'middle', b: 1, c: C.tx }) + (sup ? s(X, a + (b - a < 22 ? 2 : 10), Z.um(sup), o) : '') + (inf ? s(X, b + (inf > 0 && inf * k < 8 ? -1 : b - a < 22 ? 9 : 2), Z.um(inf), o) : '');
}
function zero(x1, x2, y, d) { return ln(x1, y, x2, y, 'g', C.tx) + s(x1 - 5, y + 5, '0', { a: 'end' }) + (d ? s(x2 + 4, y + 5, d, { g: 13 }) : ''); }
function dop(x, y1, y2, c) { return T.freccia(x, (y1 + y2) / 2, x, y1, c) + T.freccia(x, (y1 + y2) / 2, x, y2, c); }

function acc(D0, f, a, x, y0, k) { var q = Z.accoppia(D0, f, a); return zt(x, 44, f, q.F.sup, q.F.inf, y0, k, CF, 's') + zt(x + 48, 44, a, q.A.sup, q.A.inf, y0, k, CA); }
function figTre() {
 return [['f7', 104, 'sempre gioco'], ['k6', 104, 'dipende'], ['s6', 128, 'sempre interferenza']].map(function (q) { return T.svg(190, 196, 'Foro H7 e albero ' + q[0] + ' da 70 mm: ' + q[2] + '.', zero(20, 178, q[1]) + acc(70, 'H7', q[0], 52, q[1], q[0] === 's6' ? 1.25 : 1.1) + s(95, 188, q[2], { a: 'middle', b: 1 })); });
}
function figSistemi() {
 return [['H7', 's6', 126, 'foro base'], ['S7', 'h6', 28, 'albero base']].map(function (q) { return T.svg(190, 186, q[3] + ': 70 ' + q[0] + '/' + q[1], zero(20, 178, q[2]) + acc(70, q[0], q[1], 56, q[2], 1.2) + s(95, 178, q[3], { a: 'middle', b: 1 })); });
}
function figScala() {
 var L = [['H8', 'e8'], ['H7', 'f7'], ['H7', 'g6'], ['H7', 'h6'], ['H7', 'k6'], ['H7', 'n6'], ['H7', 'p6'], ['H7', 's6']], x0 = 164, k = 0.95;
 return T.svg(340, 262, 'Da quanto a quanto vanno gioco e interferenza in otto accoppiamenti da 70 mm.', D.area(rr(78, 30, x0 - 78, 196), CA, 0.1) + D.area(rr(x0, 30, 160, 196), C.ok, 0.1) + s(120, 20, 'interferenza', { a: 'middle', g: 13, c: CA }) + s(244, 20, 'gioco', { a: 'middle', g: 13, c: C.ok }) + L.map(function (l, i) { var q = Z.accoppia(70, l[0], l[1]), y = 36 + i * 24; return s(6, y + 13, l.join('/'), { b: 1 }) + D.area(rr(x0 + q.gmin * k, y, (q.gmax - q.gmin) * k, 16), q.gmin >= 0 ? C.ok : q.gmax <= 0 ? CA : C.s, 0.8); }).join('') + ln(x0, 28, x0, 230, 'g', C.tx) + [-50, 0, 50, 100, 150].map(function (v) { return ln(x0 + v * k, 228, x0 + v * k, 234, 'f') + s(x0 + v * k, 248, v < 0 ? '−' + -v : String(v), { a: 'middle', g: 13 }); }).join('') + s(6, 248, 'µm', { g: 13 }));
}
function figQuote() {
 function q(x, y, t, sup, inf) { return ln(x, y - 26, x, y + 6, 'f') + ln(x + 140, y - 26, x + 140, y + 6, 'f') + T.freccia(x + 70, y, x, y, C.tx) + T.freccia(x + 70, y, x + 140, y, C.tx) + (sup ? s(x + 62, y - 7, t, { a: 'middle' }) + s(x + 92, y - 18, sup, { g: 13 }) + s(x + 92, y - 4, inf, { g: 13 }) : s(x + 70, y - 7, t, { a: 'middle' })); }
 return T.svg(340, 176, 'Quattro modi di scrivere la stessa tolleranza: classe, scostamenti, classe con scostamenti, due limiti.', q(16, 40, '⌀65 f7') + s(86, 62, 'classe', { a: 'middle', g: 13, c: C.p }) + q(184, 40, '⌀65', '−0,030', '−0,060') + s(254, 62, 'scostamenti in mm', { a: 'middle', g: 13, c: C.p }) + q(16, 124, '⌀65 f7', '−0,030', '−0,060') + s(86, 146, 'tutti e due', { a: 'middle', g: 13, c: C.p }) + ln(184, 98, 184, 130, 'f') + ln(324, 98, 324, 130, 'f') + T.freccia(254, 124, 184, 124, C.tx) + T.freccia(254, 124, 324, 124, C.tx) + s(254, 101, '⌀64,970', { a: 'middle' }) + s(254, 118, '⌀64,940', { a: 'middle' }) + s(254, 146, 'limiti', { a: 'middle', g: 13, c: C.p }));
}
function figCalibri() {
 var y = 62;
 return T.svg(340, 226, 'Calibro a tampone per il foro 70 H7 e calibro a forcella per l’albero 70 g6, con i lati passa e non passa.', ret(24, y - 24, 70, 48, 'g', C.ok) + ret(94, y - 9, 120, 18, 'g', C.tx) + ret(214, y - 27, 38, 54, 'g', CA) + ln(16, y, 262, y, 'a') + s(59, y - 32, '70,000', { a: 'middle', g: 13, c: C.ok }) + s(59, y + 42, 'passa', { a: 'middle', b: 1, c: C.ok }) + s(233, y - 34, '70,030', { a: 'middle', g: 13, c: CA }) + s(233, y + 45, 'non passa', { a: 'middle', b: 1, c: CA }) + s(268, y - 6, 'tampone', { g: 13 }) + s(268, y + 14, 'per H7', { g: 13 }) + lin([[24, 138], [94, 138], [94, 146], [44, 146], [44, 190], [94, 190], [94, 198], [24, 198], [24, 138]], 'g', C.ok) + lin([[164, 138], [234, 138], [234, 198], [164, 198], [164, 188], [214, 188], [214, 148], [164, 148], [164, 138]], 'g', CA) + s(64, 172, '69,990', { a: 'start', g: 13, c: C.ok }) + s(206, 172, '69,971', { a: 'end', g: 13, c: CA }) + s(59, 218, 'passa', { a: 'middle', b: 1, c: C.ok }) + s(200, 218, 'non passa', { a: 'middle', b: 1, c: CA }) + s(250, 164, 'forcella', { g: 13 }) + s(250, 184, 'per g6', { g: 13 }));
}
function figProg() { var y0 = 74; return T.svg(330, 176, 'Foro 8 H8 e albero 8 f7: il gioco minimo è fra i bordi vicini, il massimo fra i bordi lontani.', zero(24, 312, y0) + zt(70, 50, 'H8', 22, 0, y0, 2.2, CF, 's') + zt(130, 50, 'f7', -13, -28, y0, 2.2, CA) + ln(124, y0 - 22 * 2.2, 290, y0 - 22 * 2.2, 'f') + ln(222, y0 + 28 * 2.2, 290, y0 + 28 * 2.2, 'f') + ln(180, y0 + 13 * 2.2, 184, y0 + 13 * 2.2, 'f') + dop(280, y0 - 22 * 2.2, y0 + 28 * 2.2, C.ok) + s(274, y0 + 22, '50', { a: 'end', b: 1, c: C.ok }) + dop(98, y0, y0 + 13 * 2.2, C.s) + s(90, y0 + 20, '13', { a: 'end', b: 1, c: C.s }) + ln(92, y0 + 13 * 2.2, 130, y0 + 13 * 2.2, 'f') + s(165, 168, 'valori in µm', { a: 'middle', g: 13 })); }

SITO.teoria('disegno', 'b13', D.V({
'd10-7': { domanda: 'Lo stesso foro può far girare un perno o bloccarlo per sempre: che cosa cambia?', pezzi: [
 ['p', 'Una scarpa e un piede. Se il piede è sempre più piccolo della scarpa, ci balla. Se è sempre più grande, entra solo a forza. Se i due sono quasi uguali, dipende da <b>quale</b> piede e <b>quale</b> scarpa prendi dalla scatola. Fra foro e albero ci sono esattamente questi tre casi.'],
 ['fig', figTre(), 'Tre alberi nello stesso foro ⌀70 H7. Valori in µm.'],
 ['ul', ['<b>Con gioco</b>: la zona del foro sta tutta sopra quella dell’albero.', '<b>Con interferenza</b>: la zona dell’albero sta tutta sopra quella del foro.', '<b>Incerto</b>: le due zone si sovrappongono in altezza. Prima di misurare non sai che cosa verrà.']],
 ['p', '«Incerto» non vuol dire che il risultato è un mistero anche dopo. Ogni <b>coppia</b> montata ha o gioco o interferenza. Incerta è la previsione.'],
 ['h', 'Le condizioni estreme'],
 ['p', 'Il gioco è foro meno albero. Per avere il <b>massimo</b> prendi il foro più grande e l’albero più piccolo. Per il <b>minimo</b> il contrario. Non serve altro.'],
 ['f', 'G_max = ES − ei', [['ES', 'foro più grande'], ['ei', 'albero più piccolo']]],
 ['f', 'G_min = EI − es', [['EI', 'foro più piccolo'], ['es', 'albero più grande']]],
 ['p', 'L’interferenza è un gioco <b>negativo</b>: stesse formule, girate.'],
 ['f', 'I_max = es − EI', [['es', 'albero più grande'], ['EI', 'foro più piccolo']]],
 ['f', 'I_min = ei − ES', [['ei', 'albero più piccolo'], ['ES', 'foro più grande']]],
 ['p', 'Da ricordare una riga sola: calcola sempre <b>ES − ei</b> e <b>EI − es</b>. Tutti e due positivi: gioco. Tutti e due negativi: interferenza, e i valori assoluti sono la minima e la massima. Di segno diverso: incerto.'],
 ['es', 'i tre casi con ⌀70 (costruito)', 'Foro H7: +30 e 0. Alberi: f7 −30 e −60; k6 +21 e +2; s6 +78 e +59.', [
  ['30 − (−60) = 90', 'f7: gioco massimo'],
  ['0 − (−30) = 30', 'f7: gioco minimo'],
  ['30 − 2 = 28', 'k6: gioco massimo'],
  ['0 − 21 = −21', 'k6: segno opposto, quindi interferenza massima 21'],
  ['30 − 59 = −29', 's6: interferenza minima 29'],
  ['0 − 78 = −78', 's6: interferenza massima 78']],
  'Stesso foro, tre comportamenti. Tutto in µm.'],
 ['h', 'Il controllo che salva'],
 ['p', 'La distanza fra le due condizioni è sempre la <b>somma delle due tolleranze</b>. È logico: è quanto possono «ballare» i due pezzi insieme.'],
 ['es', 'il controllo sui tre casi', 'IT7 = 30, IT6 = 19 µm.', [
  ['90 − 30 = 60', 'e 30 + 30 = 60: f7 torna'],
  ['28 + 21 = 49', 'e 30 + 19 = 49: k6 torna, nell’incerto si somma'],
  ['78 − 29 = 49', 'e 30 + 19 = 49: s6 torna']],
  'Dieci secondi, e all’esame ti dice se hai scambiato due scostamenti.'],
 ['h', 'Massimo e minimo materiale'],
 ['p', 'Due nomi che tornano spesso. <b>Massimo materiale</b>: albero più grosso, foro più stretto. C’è più metallo possibile, e il montaggio è il più difficile. <b>Minimo materiale</b>: albero più magro, foro più largo. È la coppia più lenta.'],
 ['h', 'Come si scrive'],
 ['p', 'Nel disegno del gruppo montato: nominale, <b>foro</b>, barra, <b>albero</b>. ⌀70 H7/k6. La nominale è una sola, perché è la stessa per tutti e due.'],
 ['h', 'Come si disegna'],
 ['passi', 'Lo schema delle zone, a mano', [
  ['Linea dello zero e nominale.', 'Tutto si misura da lì.'],
  ['Scegli quanti µm vale un quadretto.', 'La zona più lontana deve starci: guarda lo scostamento più grande.'],
  ['Zona del foro, poi zona dell’albero di fianco.', 'Mai una sopra l’altra: non si leggerebbero.'],
  ['Scrivi i quattro scostamenti con il segno.', 'Lo schema senza numeri non vale.'],
  ['Segna le due condizioni con una freccia.', 'Vanno fra i bordi che hai usato nel conto.']]],
 ['idea', 'Foro meno albero, ai due estremi. Il segno ti dice il tipo.'],
 ['err', 'Calcolare ES − es, cioè massimo con massimo. Non è una condizione estrema: non corrisponde né al montaggio più facile né al più difficile.'],
 ['ricorda', ['ES − ei e EI − es: bastano queste.', 'Due positivi gioco, due negativi interferenza.', 'Segni diversi: incerto.', 'Controllo: somma delle tolleranze.', 'Prima il foro, poi l’albero.']],
 ['prova', [['Foro +30 e 0, albero +51 e +32. Tipo e condizioni?', 'Interferenza: minima 32 − 30 = 2, massima 51 µm.'], ['Foro +30 e 0, albero +39 e +20. Tipo?', 'Incerto: gioco fino a 10 µm, interferenza fino a 39 µm.'], ['Trovi G_max = 59 e G_min = 10, con tolleranze 30 e 19. Torna?', 'Sì: 59 − 10 = 49 e 30 + 19 = 49.']]]
] },

'd10-8': { domanda: 'Se puoi scegliere due lettere, perché una delle due è quasi sempre H?', pezzi: [
 ['p', 'Per regolare la distanza fra due persone basta che se ne muova <b>una</b>. Se si muovono tutte e due non ottieni niente di più, solo confusione. Con foro e albero è uguale: ne tieni fermo uno, muovi l’altro, e ottieni tutti gli accoppiamenti che vuoi.'],
 ['ul', ['<b>Foro base</b>: il foro è sempre <b>H</b>, con EI = 0. La lettera dell’albero decide il tipo.', '<b>Albero base</b>: l’albero è sempre <b>h</b>, con es = 0. La lettera del foro decide il tipo.']],
 ['tab', ['Vuoi', 'Foro base', 'Albero base'], [['gioco', 'H con a…g', 'A…G con h'], ['incerto', 'H con js…n', 'JS…N con h'], ['interferenza', 'H con p…zc', 'P…ZC con h']]],
 ['p', 'I confini fra incerto e interferenza dipendono anche dai gradi e dal diametro: è una guida, il conto decide.'],
 ['h', 'Quale conviene'],
 ['p', 'Di solito il <b>foro base</b>. Un foro preciso si finisce con un <b>alesatore</b>, un utensile che ha <b>una</b> misura sola: un diametro, una classe, un utensile. Se cambi lettera al foro ne devi comprare un altro. L’albero invece lo fai al tornio, e per dimagrire di dieci micron basta girare una manopola.'],
 ['p', 'L’<b>albero base</b> conviene quando l’albero è già fatto e non lo vuoi toccare: una barra trafilata, un perno comprato, oppure un solo albero liscio su cui montare pezzi diversi, uno che gira e uno bloccato.'],
 ['p', 'Questa motivazione è un’aggiunta: le slide definiscono i due sistemi ma non li confrontano.'],
 ['h', 'Equivalenti'],
 ['p', 'Scambia le lettere, lascia i gradi al loro posto, e ottieni lo stesso accoppiamento nell’altro sistema. H7/s6 diventa S7/h6: il 7 resta al foro, il 6 all’albero.'],
 ['fig', figSistemi(), 'Tutto lo schema è scivolato in basso. La distanza fra le zone è la stessa.'],
 ['es', 'verifica dell’equivalenza (costruito)', '⌀70. H7: +30 e 0; s6: +78 e +59. S7: −48 e −78; h6: 0 e −19.', [
  ['59 − 30 = 29', 'interferenza minima, foro base'],
  ['78 − 0 = 78', 'interferenza massima, foro base'],
  ['−19 − (−48) = 29', 'interferenza minima, albero base'],
  ['0 − (−78) = 78', 'interferenza massima, albero base']],
  'Identiche. Il foro S7 ha dentro il correttivo Δ, che serve proprio a far tornare questo conto.'],
 ['h', 'I due gradi'],
 ['p', 'Hai visto quasi sempre 7 al foro e 6 all’albero. Il foro è più <b>difficile</b>: l’utensile è lungo e sottile, lavora dentro, non lo vedi e flette. Allora gli si concede un grado in più, cioè una zona più larga, e all’albero si chiede un po’ di cura in più. Lo sforzo si pareggia.'],
 ['p', 'Fa eccezione chi non ha bisogno di precisione: H11/c11 ha lo stesso grado largo per tutti e due, e va benissimo.'],
 ['h', 'Riconoscere il sistema in un secondo'],
 ['tab', ['Sigla', 'Sistema'], [['H8/e8', 'foro base'], ['F8/h7', 'albero base'], ['H7/h6', 'tutti e due'], ['F7/m6', 'nessuno dei due']]],
 ['p', 'L’ultimo caso esiste: a p. 41 la guida ha due diametri con lo stesso perno m6, uno in F7 e uno in H7. Il perno è uno solo e unificato, quindi si adattano i fori. Non è vietato uscire dai due sistemi, basta avere un motivo.'],
 ['slide', 'A p. 43 la frase «qualità superiore di un grado» per il foro va letta come numero più alto, quindi tolleranza più larga. Gli esempi H7/g6 e G7/h6 lo confermano. La «t» dopo l’ultimo G7/h6 è un refuso.'],
 ['idea', 'Uno sta fermo a zero, l’altro si muove. Ferma quello più scomodo da cambiare.'],
 ['err', 'Per trovare l’equivalente, scambiare anche i gradi: H7/s6 non diventa S6/h7. I gradi restano ai loro pezzi.'],
 ['ricorda', ['Foro base H, albero base h.', 'Foro base: un alesatore per tutti.', 'Albero base: albero già fatto.', 'Equivalenti: lettere scambiate, gradi fermi.', 'Al foro un grado in più, più largo.']],
 ['prova', [['Un albero trafilato h9 e una puleggia folle. Che lettera al foro?', 'Una prima di H, per esempio D9 o F8: serve gioco.'], ['L’equivalente di G7/h6?', 'H7/g6.'], ['⌀70 H7/k6 dà gioco fino a 28 e interferenza fino a 21. Quanto danno K7/h6?', 'Gli stessi valori: sono equivalenti.']]]
] },

'd10-9': { domanda: 'Come passi da «deve girare bene» a due lettere e due numeri?', pezzi: [
 ['p', 'Nessuno ti chiederà mai un H7/g6. Ti chiederanno: questo gira, questo si smonta, questo non si deve muovere mai. La scelta è una <b>traduzione</b>, e parte dal movimento, non dalla tabella.'],
 ['fig', figScala(), 'Otto accoppiamenti ⌀70, dal più largo al più stretto. Ogni barra è tutto quello che può capitare.'],
 ['h', 'Pezzi che si muovono'],
 ['tab', ['Che cosa fa', 'Accoppiamenti', 'Nome'], [['gira o oscilla, niente precisione', 'H11/c11, H8/d8, H8/e8', 'libero largo'], ['gira veloce', 'H8/f7, H7/f7', 'libero normale'], ['gira piano, centrato', 'H7/g6', 'libero stretto'], ['scorre a mano, ben guidato', 'H7/h6', 'di scorrimento']]],
 ['p', 'Perché chi gira <b>veloce</b> vuole <b>più</b> gioco? Perché serve posto per il velo d’olio, e perché girando si scalda e si gonfia. Chi gira piano può stare più stretto, e guadagna in centratura.'],
 ['h', 'Pezzi fermi'],
 ['tab', ['Che cosa fa', 'Accoppiamenti', 'Nome'], [['centra, si smonta con il mazzuolo', 'H7/m6, H6/js6', 'a spinta'], ['fermo, con linguetta', 'H7/n6', 'serrato'], ['non si smonta più', 'H7/p6, H7/r6', 'alla pressa'], ['trasmette senza linguetta', 'H7/s6, H7/u7', 'a caldo']]],
 ['p', 'Gli <b>incerti</b> sono molto usati per ruote e pulegge con linguetta: centrano benissimo e si montano senza pressa. Non trasmettono la coppia, e non devono: quello è il lavoro della linguetta.'],
 ['p', 'In pratica un incerto viene quasi sempre con <b>leggera interferenza</b>. L’operaio si ferma appena entra nella zona: per l’albero vuol dire vicino al massimo, per il foro vicino al minimo. È prudenza: se sbagli da quella parte puoi ancora ripassare.'],
 ['h', 'Quattro domande di controllo'],
 ['ul', ['Gioco <b>minimo</b>: basta anche a caldo?', 'Gioco <b>massimo</b>: guida ancora, anche dopo l’usura?', 'Interferenza <b>minima</b>: tiene?', 'Interferenza <b>massima</b>: rompe o deforma il mozzo?']],
 ['es', 'il gioco che sparisce con il caldo (costruito)', 'Albero ⌀70 in acciaio che lavora 40 °C più caldo del suo supporto. Dilatazione 12 milionesimi per grado.', [
  ['0,000012 · 70 · 40 = 0,0336', 'l’albero ingrossa, in mm: circa 34 µm'],
  ['10 − 34 = −24', 'con g6 il gioco minimo era 10: si pianta'],
  ['30 − 34 = −4', 'con f7 era 30: ancora no'],
  ['60 − 34 = 26', 'con H8/e8 era 60: gira']],
  'A freddo g6 sembrava il più bello. Se anche il supporto si scalda, il problema è molto più piccolo: conta la <b>differenza</b> di temperatura.'],
 ['es', 'montare a caldo (costruito)', 'Mozzo in acciaio ⌀70 su H7/s6: interferenza massima 78 µm. Voglio altri 20 µm per infilarlo senza fatica.', [
  ['78 + 20 = 98', 'dilatazione necessaria, in µm'],
  ['12 · 70/1000 = 0,84', 'µm di dilatazione per ogni grado'],
  ['98/0,84 = 116,7', 'riscaldamento, in °C']],
  'Un forno o una piastra bastano. Raffreddandosi, il mozzo stringe l’albero da solo.'],
 ['h', 'Poi allarga'],
 ['p', 'Trovato un accoppiamento che va bene, chiediti se ne va bene anche uno <b>più largo</b>. Se H8/f7 funziona come H7/f7, prendi H8/f7: il foro costa meno. È l’ultima riga della slide 42 ed è la più dimenticata.'],
 ['slide', 'A p. 40, nel gruppo «di scorrimento», l’ultima sigla è scritta h11/h11: il primo è il foro, quindi H11/h11. A p. 41 l’accoppiamento H7/n6 compare in due gruppi, serrato e alla pressa: con il ⌀70 è incerto, quindi non garantisce la tenuta. Per questo nella tabella qui sopra alla pressa ho messo p6 e r6: la riga del serraggio alla pressa è una mia correzione prudente.'],
 ['idea', 'Prima il verbo: gira, scorre, si smonta, non si muove. Poi le lettere.'],
 ['err', 'Scegliere un incerto per trasmettere una coppia senza linguetta. Alcune coppie di pezzi avranno gioco e gireranno a vuoto.'],
 ['ricorda', ['Veloce: f. Piano e centrato: g.', 'Scorre a mano: h.', 'Centra e si smonta: js…n, con linguetta.', 'Trasmette da solo: s, u.', 'Minimi e massimi, poi allarga.']],
 ['prova', [['Perno di una leva di un cancello agricolo. Che accoppiamento?', 'Libero largo, per esempio H11/c11: la precisione non serve.'], ['Ruota dentata con linguetta, da smontare ogni tanto. Che cosa scegli?', 'Un incerto come H7/m6 o H7/k6: centra e si smonta.'], ['Con H7/p6 su ⌀70 l’interferenza va da 2 a 51 µm. Che dubbio ti viene?', 'Che il minimo sia troppo poco per tenere un carico: si passa a r6 o s6.']]]
] },

'd10-10': { domanda: 'Dove si scrive una tolleranza, e che fine fanno le quote che non ce l’hanno?', pezzi: [
 ['p', 'Su un foglio con cinquanta quote, tre o quattro contano davvero per il montaggio. Quelle portano la loro tolleranza scritta addosso. Le altre non sono «senza tolleranza»: sarebbe come dire «va bene qualunque cosa». Hanno una regola <b>comune</b>, scritta una volta sola.'],
 ['h', 'Sulla quota'],
 ['fig', figQuote(), 'La stessa zona scritta in quattro modi.'],
 ['ul', ['La <b>classe</b> è compatta e comoda per chi usa calibri e alesatori.', 'Gli <b>scostamenti</b> sono comodi per chi misura: nessuna tabella da aprire.', '<b>Tutti e due</b>: il più chiaro, di solito gli scostamenti fra parentesi.', 'I <b>limiti</b>: due misure, la più grande sopra.', 'Se la zona è simmetrica, un solo numero: 30 ± 0,1.', 'Se conta un lato solo: 65 max.']],
 ['p', 'Regole di scrittura: scostamento <b>superiore in alto</b>, anche se sono negativi tutti e due. Stessa unità della quota, cioè <b>millimetri</b>. Stesso numero di decimali. Lo zero si scrive «0».'],
 ['es', 'da µm a disegno (costruito)', '⌀65 f7: −30 e −60 µm.', [
  ['−30/1000 = −0,030', 'in alto, in mm'],
  ['−60/1000 = −0,060', 'in basso, in mm'],
  ['−0,030 − (−0,060) = 0,030', 'controllo: la tolleranza è positiva']],
  'Se la differenza viene negativa hai scambiato alto e basso.'],
 ['h', 'Sul gruppo montato'],
 ['p', 'Nel complessivo, su un diametro condiviso, si scrive l’<b>accoppiamento</b>: ⌀65 H7/f7. Nei particolari ognuno porta il suo: ⌀65 H7 sul foro, ⌀65 f7 sull’albero. Quando estrai un pezzo dal complessivo è il momento in cui si spezza la sigla: attento a dare la maiuscola al pezzo giusto.'],
 ['h', 'Le tolleranze generali'],
 ['p', 'Per tutte le altre quote si scrive una frase vicino al <b>riquadro delle iscrizioni</b>. Per anni è stata «ISO 2768 - m»: una tabella con quattro classi, fine, media, grossolana e molto grossolana, e scostamenti ± che crescono con la misura.'],
 ['tab', ['Quota, mm', 'classe f', 'classe m'], [['oltre 6 fino a 30', '± 0,1', '± 0,2'], ['oltre 30 fino a 120', '± 0,15', '± 0,3'], ['oltre 120 fino a 400', '± 0,2', '± 0,5']]],
 ['p', 'Quella parte della norma <b>non è più in vigore</b>. Al suo posto c’è la UNI EN ISO 22081, che cambia impostazione: niente classi già pronte. Il valore lo decide il progettista, fisso oppure con una sua tabella, e lo scrive vicino al cartiglio. Vale per le dimensioni di elementi che hanno una misura, come diametri e spessori; per il resto usa una tolleranza geometrica generale.'],
 ['p', 'Incontrerai ancora «2768 - m» su moltissimi disegni: devi saperla leggere. Su un disegno nuovo cita quella attuale, o fai come dice il testo.'],
 ['es', 'quanto è larga rispetto a un IT (costruito)', 'Quota libera da 65 mm, vecchia classe m: ± 0,3 mm.', [
  ['2 · 0,3 = 0,6', 'ampiezza, in mm: 600 µm'],
  ['600/30 = 20', 'volte IT7, che a 65 mm vale 30 µm']],
  'Fra IT13 e IT14. Una tolleranza generale è larga, ed è questo il suo scopo.'],
 ['h', 'Quale quota merita la sua tolleranza'],
 ['passi', 'Per ogni quota', [
  ['La superficie tocca un altro pezzo?', 'Se no, generale.'],
  ['Il contatto centra, guida, stringe?', 'Se sì, classe ISO sul diametro.'],
  ['È una lunghezza da cui dipende un gioco?', 'Se sì, scostamenti calcolati con la catena di quote.'],
  ['Tutto il resto?', 'Niente sulla quota: ci pensa la nota generale.']]],
 ['idea', 'Poche quote con la loro tolleranza, tutte le altre sotto un ombrello scritto una volta.'],
 ['err', 'Scrivere gli scostamenti in µm sul disegno. ⌀65 −30/−60 si legge come trenta millimetri.'],
 ['ricorda', ['Superiore in alto, in mm.', 'Complessivo: H7/f7. Particolare: uno solo.', 'Quote libere: tolleranza generale.', '22768-1 superata, ora ISO 22081.', 'Tolleranza propria solo dove serve.']],
 ['prova', [['Una quota porta «0» in alto e «−0,019» in basso. Limiti per ⌀65?', '65,000 e 64,981 mm: è h6.'], ['Nel complessivo c’è ⌀65 H7/k6. Che cosa scrivi sulla puleggia?', '⌀65 H7: la puleggia ha il foro.'], ['Vecchia classe m, quota 20 mm. Fra quali limiti?', '20 ± 0,2: da 19,8 a 20,2 mm.']]]
] },

'd10-11': { domanda: 'Come controlli mille pezzi senza misurarne nessuno?', pezzi: [
 ['p', 'All’ingresso di certe giostre c’è un cartello: «devi essere alto almeno così». Nessuno misura i bambini. Guardano solo se superano la riga. Per i pezzi è uguale: non ti serve sapere <b>quanto</b> misura, ti serve sapere se sta <b>dentro</b>. Bastano due righe.'],
 ['h', 'Passa e non passa'],
 ['p', 'Un calibro fisso ha due estremità. Una deve <b>entrare</b>, l’altra <b>no</b>. Se succede questo, la misura è fra le due, e il pezzo è buono.'],
 ['fig', figCalibri(), 'Tampone per i fori, forcella per gli alberi.'],
 ['tab', ['', 'PASSA', 'NON PASSA'], [['foro: tampone', 'foro minimo', 'foro massimo'], ['albero: forcella', 'albero massimo', 'albero minimo']]],
 ['p', 'Non serve impararla a memoria. Il <b>PASSA</b> controlla che ci sia posto: se non entra, c’è ancora <b>troppo materiale</b>. È la misura di massimo materiale. Il <b>NON PASSA</b> controlla di non aver esagerato: se entra, di materiale ne hai tolto troppo.'],
 ['es', 'i calibri per ⌀70 H7/g6 (costruito)', 'Foro +30 e 0, albero −10 e −29 µm.', [
  ['70 + 0 = 70', 'tampone PASSA, in mm'],
  ['70 + 0,030 = 70,030', 'tampone NON PASSA'],
  ['70 − 0,010 = 69,990', 'forcella PASSA'],
  ['70 − 0,029 = 69,971', 'forcella NON PASSA']],
  'Qui trascuro le tolleranze del calibro stesso, che esistono e sono molto più strette.'],
 ['h', 'Ripassare o buttare'],
 ['p', 'La differenza è se puoi ancora togliere materiale.'],
 ['tab', ['Prova', 'Che cosa significa', 'Destino'], [['non entra nel PASSA', 'troppo materiale', 'si ripassa'], ['entra nel PASSA, non nell’altro', 'dentro la zona', 'buono'], ['entra in tutti e due', 'troppo poco materiale', 'scarto']]],
 ['p', 'Vale <b>identica</b> per fori e alberi, perché è scritta in termini di materiale. È anche la ragione per cui chi lavora si ferma appena entra nella zona: se sbaglia, sbaglia dalla parte rimediabile.'],
 ['p', 'Il limite del metodo: dice sì o no, non di quanto. Se la macchina sta andando piano piano fuori, te ne accorgi solo quando i pezzi cominciano a essere sbagliati.'],
 ['h', 'Il problema al contrario'],
 ['p', 'Finora sei partito dalla sigla. In un progetto parti dai <b>giochi</b> che vuoi e cerchi la sigla. Tutto poggia su un’osservazione già fatta: fra gioco massimo e minimo c’è la somma delle due tolleranze.'],
 ['f', 't_a + t_f = G_max − G_min', [['t_a', 'tolleranza dell’albero'], ['t_f', 'tolleranza del foro']]],
 ['p', 'Una equazione e due incognite: ne serve un’altra. Se dai al foro un grado in più, la sua tolleranza è circa <b>1,6</b> volte quella dell’albero, da IT6 in su.'],
 ['f', 't_f = 1,6 · t_a', [['1,6', 'rapporto fra due gradi vicini']]],
 ['es', 'dai giochi alle classi (costruito)', '⌀8, foro base, gioco fra 13 e 50 µm. Nella fascia 6–10: IT6 = 9, IT7 = 15, IT8 = 22 µm.', [
  ['50 − 13 = 37', 'somma delle tolleranze disponibile'],
  ['37/2,6 = 14,2', 'albero: 2,6 è 1 + 1,6'],
  ['37 − 14,2 = 22,8', 'foro'],
  ['22 + 15 = 37', 'con IT8 al foro e IT7 all’albero la somma è giusta'],
  ['0 − 13 = −13', 'es dell’albero, perché con H il gioco minimo è −es: è la lettera f'],
  ['−13 − 15 = −28', 'ei'],
  ['22 − (−28) = 50', 'verifica del gioco massimo']],
  'Risposta: ⌀8 H8/f7. Il valore 14,2 non è una tolleranza ISO: si va al grado vicino e poi si <b>verifica</b> sempre.'],
 ['fig', figProg(), 'Il risultato: minimo 13, massimo 50.'],
 ['passi', 'Se non torna preciso', [
  ['Scegli gradi la cui somma sia <b>minore o uguale</b> a quella disponibile.', 'Se è più grande, esci dai limiti di sicuro.'],
  ['Scegli la lettera con gioco minimo <b>uguale o maggiore</b> di quello chiesto.', 'Il minimo di solito è il vincolo più delicato.'],
  ['Ricalcola il gioco massimo.', 'Alzando il minimo sale anche lui.'],
  ['Se sfora, stringi un grado, cominciando dall’albero.', 'È il pezzo più facile da fare bene.']]],
 ['p', 'Con l’<b>interferenza</b> il metodo è identico: la differenza fra massima e minima è ancora la somma delle tolleranze, e la lettera si cerca dall’altra parte dell’alfabeto.'],
 ['idea', 'PASSA: c’è posto? NON PASSA: ho esagerato? Tutto il resto segue.'],
 ['err', 'Pensare che il lato PASSA sia sempre il più piccolo. Nel tampone sì, nella forcella è il più <b>grande</b>.'],
 ['ricorda', ['PASSA: massimo materiale.', 'NON PASSA: minimo materiale.', 'Troppo materiale: si ripassa.', 'Troppo poco: scarto.', 'Somma delle tolleranze: G_max − G_min.']],
 ['prova', [['Foro ⌀70 H7 che misura 70,041. Che cosa fanno i due lati del tampone?', 'Entrano tutti e due: il foro è troppo grande, scarto.'], ['Albero ⌀70 g6 che misura 69,995. Che fine fa?', 'Non entra nel PASSA da 69,990: c’è troppo materiale, si ripassa.'], ['Vuoi interferenza fra 2 e 51 µm. Quanta tolleranza hai in tutto?', '51 − 2 = 49 µm: per esempio IT7 e IT6 nella fascia 50–80, 30 + 19.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
