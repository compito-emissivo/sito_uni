/* Teoria del Blocco 7 di Disegno, parte 1 · linee, cifre, simboli. Fonte: slide 6 (DTI_MEC_6), p. 3-37, 42, 44.
   Le figure sono calcolate dalle misure. Gli esempi "(costruito)" non vengono dalle slide. */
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
/* piastra con gradino e foro: quote corte dentro, lunghe fuori */
function figLinee() {
 return T.svg(330, 226, 'Piastra a gradino quotata: le quote corte sono vicine al contorno, le lunghe più fuori, il foro è quotato dal suo asse.', pol([[70, 40], [160, 40], [160, 84], [270, 84], [270, 140], [70, 140]]) + ce(115, 90, 17, 'g') + ln(90, 90, 140, 90, 'a') + ln(115, 65, 115, 140, 'a') + qo(70, 115, 166, 140, '18') + qo(70, 160, 188, 140, '36') + qo(70, 270, 210, 140, '80') + qv(84, 140, 292, 270, '22') + qv(40, 140, 314, 160, '40') + qv(90, 140, 48, 70, '20') + ln(127, 78, 176, 29, 'f', C.p) + ln(176, 29, 206, 29, 'f', C.p) + s(191, 24, '⌀14', { a: 'middle', g: 13, c: C.p }));
}
function figErrori() {
 var P = function (x) { return pol([[x, 40], [x + 110, 40], [x + 110, 100], [x, 100]]) + ce(x + 35, 70, 11, 'g') + ce(x + 78, 70, 11, 'g') + ln(x + 35, 50, x + 35, 100, 'a') + ln(x + 78, 50, x + 78, 100, 'a'); };
 return [T.svg(190, 184, 'Interasse quotato fuori dal pezzo, sotto: corretto.', P(40) + ln(56, 70, 134, 70, 'a') + qo(75, 118, 124, 100, '24') + qo(40, 150, 148, 100, '60') + s(95, 176, 'corretto', { a: 'middle', b: 1, c: C.ok })), T.svg(190, 184, 'Interasse quotato sopra l’asse e quota lunga vicino al contorno: incroci e coincidenze.', P(40) + T.freccia(96, 70, 75, 70, C.rv) + T.freccia(96, 70, 118, 70, C.rv) + s(96, 63, '24', { a: 'middle', g: 13, c: C.rv }) + qo(40, 150, 124, 100, '60', C.rv) + qo(40, 75, 148, 100, '19', C.rv) + s(95, 176, 'sbagliato', { a: 'middle', b: 1, c: C.rv }))];
}
/* tratto inclinato di 40 gradi */
function figScorcio() {
 var a = 40 * R, A = [44, 150], L = 150, B = [A[0] + L * Math.cos(a), A[1] - L * Math.sin(a)], n = [Math.sin(a), Math.cos(a)], h = 12, o = 30, q = function (P, k) { return [P[0] - n[0] * k, P[1] - n[1] * k]; }, A2 = q(A, h), B2 = q(B, h), A3 = q(A, h + o), B3 = q(B, h + o), M = [(A3[0] + B3[0]) / 2, (A3[1] + B3[1]) / 2];
 return T.svg(330, 206, 'Lamiera inclinata di 40 gradi: la quota parallela alla lamiera è la lunghezza vera, quella orizzontale è solo l’ingombro.', pol([A, B, B2, A2]) + ln(A2[0], A2[1], q(A, h + o + 6)[0], q(A, h + o + 6)[1], 'f', C.ok) + ln(B2[0], B2[1], q(B, h + o + 6)[0], q(B, h + o + 6)[1], 'f', C.ok) + T.freccia(M[0], M[1], A3[0], A3[1], C.ok) + T.freccia(M[0], M[1], B3[0], B3[1], C.ok) + '<g transform="rotate(-40 ' + n1(M[0] - 4) + ' ' + n1(M[1] - 5) + ')">' + s(M[0] - 4, M[1] - 5, '75', { a: 'middle', c: C.ok, b: 1 }) + '</g>' + ln(A[0], A[1] + 4, A[0], 184, 'f', C.rv) + ln(B[0], B[1] + 4, B[0], 184, 'f', C.rv) + T.freccia(100, 179, A[0], 179, C.rv) + T.freccia(100, 179, B[0], 179, C.rv) + s(102, 173, '57,5', { a: 'middle', c: C.rv }) + s(206, 100, '75: vera', { c: C.ok }) + s(206, 179, '57,5: di scorcio', { c: C.rv }));
}
function figSimboli() {
 var x = 60, y = 66;
 return T.svg(330, 218, 'Foro lamato in sezione con le stesse misure scritte due volte: con le linee di misura e con i simboli.', zona([[x, y], [x + 42, y], [x + 42, y + 30], [x + 58, y + 30], [x + 58, y + 90], [x, y + 90]]) + zona([[x + 110, y], [x + 152, y], [x + 152, y + 90], [x + 94, y + 90], [x + 94, y + 30], [x + 110, y + 30]]) + ln(x + 42, y, x + 110, y, 'g') + ln(x + 42, y + 30, x + 110, y + 30, 'g') + ln(x + 58, y + 90, x + 94, y + 90, 'g') + ln(x + 76, y - 8, x + 76, y + 100, 'a') + qo(x + 42, x + 110, 40, y, '⌀17') + qo(x + 58, x + 94, 184, y + 90, '⌀9') + qv(y, y + 30, 36, x, '7,5') + s(232, 96, '⌀9', { b: 1, c: C.ok }) + s(232, 120, '⌴ ⌀17 ↧7,5', { b: 1, c: C.ok, g: 13 }) + ln(136, 66, 226, 104, 'f', C.ok));
}
function figSmusso() {
 var P = function (x) { return pol([[x, 58], [x + 10, 48], [x + 90, 48], [x + 100, 58], [x + 100, 98], [x + 90, 108], [x + 10, 108], [x, 98]]) + ln(x + 10, 48, x + 10, 108, 'g') + ln(x + 90, 48, x + 90, 108, 'g') + ln(x - 8, 78, x + 108, 78, 'a'); };
 return [T.svg(190, 176, 'Perno con la lunghezza intera e lo smusso indicato a parte: corretto.', P(45) + qo(45, 145, 136, 98, '40') + ln(140, 53, 156, 34, 'f', C.p) + s(186, 28, '3 × 45°', { a: 'end', g: 13, c: C.p }) + s(95, 168, 'corretto', { a: 'middle', b: 1, c: C.ok })), T.svg(190, 176, 'Perno con smussi e parte cilindrica quotati in fila: sbagliato.', P(45) + qo(55, 135, 136, 108, '34', C.rv) + s(40, 131, '3', { a: 'middle', g: 13, c: C.rv }) + s(152, 131, '3', { a: 'middle', g: 13, c: C.rv }) + ln(34, 136, 55, 136, 'f', C.rv) + ln(135, 136, 158, 136, 'f', C.rv) + ln(45, 101, 45, 141, 'f', C.rv) + ln(145, 101, 145, 141, 'f', C.rv) + s(95, 168, 'sbagliato', { a: 'middle', b: 1, c: C.rv }))];
}

SITO.teoria('disegno', 'b7', D.V({
'd6': { filo: 'Finora il disegno ha mostrato la forma. Ma con la sola forma non si costruisce niente: servono le misure. Quotare è scegliere quali numeri scrivere e dove. Le prime tre unità sono la grammatica: linee, cifre, simboli. Le altre tre riguardano il risparmio e la scelta: come non ripetere, come descrivere le pendenze, e da dove far partire le misure, che è la decisione più importante perché da lì dipendono gli errori.' },
'd6-1': { domanda: 'Dove si mettono i numeri?', pezzi: [
 ['p', 'Prendi il disegno di una mensola e prova a dettare le misure al telefono. Non basta dire «trenta»: devi dire da dove a dove. Una quota fa proprio questo. Un numero, più un disegnino che indica <b>fra quali due punti</b> vale.'],
 ['h', 'I quattro pezzi di una quota'],
 ['tab', ['Pezzo', 'Che cosa fa'], [['linea di misura', 'parallela alla dimensione, lunga uguale'], ['linee di riferimento', 'la collegano al pezzo; sporgono 2 mm'], ['estremità', 'frecce, o trattini obliqui'], ['cifra', 'il valore vero, in millimetri']]],
 ['p', 'Le linee sono tutte in continua <b>fine</b>, 01.1: devono stare un passo indietro rispetto al contorno. Le estremità in un disegno sono tutte dello stesso tipo. Se più quote partono dallo stesso punto, l’origine si segna con un cerchietto.'],
 ['fig', figLinee(), 'Le corte dentro, le lunghe fuori. Il foro si quota dal suo asse, che fa anche da linea di riferimento.'],
 ['h', 'Corte dentro, lunghe fuori'],
 ['p', 'È la regola che tiene in ordine tutto. Prova a scambiarle: metti la quota lunga vicino al pezzo, e le linee di riferimento di quella corta dovranno <b>attraversarla</b>. Con la corta dentro non succede mai. Se trovi un incrocio, quasi sempre basta cambiare l’ordine.'],
 ['h', 'Dove una linea di misura non può stare'],
 ['p', 'Mai sopra un <b>asse</b>, un <b>contorno</b>, il suo prolungamento, o una linea di riferimento. Si confonderebbe con quello che c’è sotto. Per le linee di riferimento la regola è più larga: assi e contorni esterni possono fare da linea di riferimento.'],
 ['fig', figErrori(), 'Nella versione sbagliata l’interasse sta sull’asse e la quota lunga è tagliata da quella corta.'],
 ['tab', ['Che cosa', 'Come linea di misura', 'Come linea di riferimento'], [['asse', 'no', 'sì'], ['contorno esterno', 'no', 'sì'], ['spigolo nascosto', 'no', 'no']]],
 ['p', 'L’ultima riga: non si quota da <b>linee nascoste</b>. Se il dettaglio è interno si fa una sezione, e la quota si appoggia a uno spigolo vero.'],
 ['h', 'Tre casi particolari'],
 ['ul', ['<b>Spigolo che non c’è più</b>, perché smussato o raccordato: si prolungano le due facce e si quota dal punto in cui si incontrerebbero.', '<b>Cono poco inclinato</b>: le linee di riferimento quasi coincidono con il contorno, quindi si possono inclinare, restando parallele fra loro.', '<b>Vista interrotta</b>: la linea di misura resta intera e la cifra è quella vera.']],
 ['es', 'quanto spazio serve intorno (costruito)', 'Tre quote orizzontali sotto un pezzo. La prima a 10 mm dal contorno, le altre a 8 mm una dall’altra; linee di riferimento oltre di 2 mm.', [
  ['10 + 8 + 8 = 26', 'distanza dal contorno della linea più lontana'],
  ['26 + 2 = 28', 'ingombro in basso, con la sporgenza'],
  ['20 − 28 = −8', 'con viste a 20 mm non basta: mancano 8 mm']],
  'Servono almeno 28 mm sotto la vista. Le distanze di 10 e 8 mm sono scelte comode, non valori presi dalle slide.'],
 ['p', 'È il motivo per cui le viste si impostano <b>dopo</b> aver pensato alle quote. Chi disegna prima e quota dopo finisce con i numeri dentro il pezzo.'],
 ['idea', 'Prima di scrivere una quota indica con due dita i due punti. Se un dito finisce su una linea a tratti o nel vuoto, la quota va messa in un’altra vista.'],
 ['err', 'Usare l’asse di un foro come linea di misura dell’interasse, perché «passa già di lì». La quota va fuori, e l’asse la raggiunge come riferimento.'],
 ['ricorda', ['Tutto in continua fine.', 'Riferimenti: 2 mm oltre la linea di misura.', 'Corte dentro, lunghe fuori.', 'Assi e contorni: riferimento sì, misura no.', 'Mai da linee nascoste.']],
 ['prova', [['Una linea di riferimento può attraversare il contorno?', 'Meglio di no: si porta la quota dal lato più vicino. Se è inevitabile è tollerato.'], ['In che caso una linea di riferimento è inclinata?', 'Quando perpendicolare si confonderebbe con il contorno, come su un cono.'], ['Due quote uguali e simmetriche: ne scrivo una o due?', 'Una dimensione si quota una volta. Se l’asse di simmetria è disegnato, conviene quotare la distanza totale fra i due elementi.']]]
] },

'd6-2': { domanda: 'Il numero dice il foglio o il pezzo?', pezzi: [
 ['p', 'Su una carta stradale fra due città c’è scritto «180 km», anche se sulla carta sono pochi centimetri. Nessuno si confonde. Con le quote è uguale: il numero è la misura <b>vera</b>, qualunque sia la scala.'],
 ['p', 'La conseguenza è che le misure non si prendono con il righello sul foglio. Se disegno e quota non coincidono, comanda la <b>quota</b>.'],
 ['h', 'Come si scrive'],
 ['ul', ['In <b>millimetri</b>, senza scriverlo.', '<b>Sopra</b> la linea di misura e parallela a lei.', 'Leggibile <b>dal basso</b> o <b>da destra</b>. Le quote verticali si leggono girando la testa a sinistra.', 'Mai attraversata da altre linee: se serve, è la linea a interrompersi.', 'Se non c’è spazio, fuori sul prolungamento.']],
 ['p', 'Gli angoli hanno la cifra lungo l’arco, con il grado: 30°. Lì l’unità si scrive sempre.'],
 ['h', 'Una volta sola'],
 ['p', 'Ogni dimensione si quota <b>una volta</b> in tutto il disegno, non una volta per vista. Il motivo si capisce alla prima modifica: cambi 40 in 42 di fronte, dimentichi quello dall’alto, e l’officina ha due misure e nessun modo di scegliere.'],
 ['p', 'In quale vista metterla? In quella dove la <b>forma si riconosce</b>. Un foro nella vista in cui è un cerchio, o nella sezione in cui si vede fino in fondo.'],
 ['h', 'Gli scorci'],
 ['p', 'Una linea di misura è parallela alla dimensione e lunga uguale. Allora una faccia vista storta non si può quotare lì: la linea sarebbe più corta della misura che dichiara. Si quota in una vista dove è in <b>vera grandezza</b>, di solito una vista ausiliaria.'],
 ['fig', figScorcio(), 'La lamiera è lunga 75 mm. In orizzontale ne occupa 57,5: è un ingombro, non la sua lunghezza.'],
 ['es', 'la quota sbagliata sul pezzo inclinato (costruito)', 'Lamiera lunga 75 mm, inclinata di 40°. Qualcuno scrive 75 sulla linea di misura orizzontale.', [
  ['75 · cos 40° = 57,5', 'quanto è lunga davvero quella proiezione'],
  ['75/cos 40° = 97,9', 'lunghezza che l’officina ricaverebbe, prendendo 75 per orizzontale'],
  ['97,9 − 75 = 22,9', 'errore sul pezzo, in mm']],
  'La lamiera verrebbe lunga 97,9 mm: quasi 23 in più. Il numero era giusto, il posto no.'],
 ['p', 'Questo esempio dice la cosa più importante della pagina. Una quota è fatta di <b>numero e posizione</b>. Sbagliare la seconda è come sbagliare il primo.'],
 ['h', 'Fuori scala'],
 ['p', 'Il disegno è finito e arriva una modifica: 60 diventa 65. Rifare tutto non conviene. Si cambia la cifra e la si <b>sottolinea</b>. La riga sotto vuol dire: qui il disegno non corrisponde, fidati del numero.'],
 ['p', 'È una toppa, non un metodo. Le slide a p. 42 lo limitano a casi eccezionali. Con un programma di disegno si aggiorna il modello, e la questione non si pone.'],
 ['tab', ['Segno', 'Che cosa dice'], [['<u>65</u>', 'il disegno non è in scala in quel punto'], ['(65)', 'si ricava da altre quote, solo informativa'], ['65', 'quota normale']]],
 ['p', 'Le parentesi le ritrovi con le catene di quote. Non confondere le due cose: la sottolineatura parla del <b>disegno</b>, le parentesi parlano della <b>quota</b>.'],
 ['idea', 'Per controllare un disegno finito, prendi un colore e segna ogni dimensione del pezzo quando la trovi. Se la segni due volte è ripetuta, se non la trovi manca.'],
 ['err', 'In scala 1:2, scrivere 30 perché sul foglio misuri 30. Il pezzo è 60 e si scrive 60.'],
 ['ricorda', ['La quota è la misura reale.', 'Sopra la linea, leggibile dal basso o da destra.', 'Una volta sola in tutto il disegno.', 'Mai di scorcio.', 'Sottolineata: fuori scala.']],
 ['prova', [['In un disegno in 5:1 un foro misura 20 mm sul foglio. Che cosa scrivi?', '⌀4.'], ['Il pezzo è disegnato male ma la quota è giusta e non sottolineata. Chi ha ragione?', 'La quota. Però il disegno va corretto, o la cifra sottolineata.'], ['Un prisma è storto in tutte e tre le viste. Dove lo quoti?', 'In una vista con freccia, perpendicolare alla faccia che interessa.']]]
] },

'd6-3': { domanda: 'Che cosa ti fa risparmiare un simbolo?', pezzi: [
 ['p', 'Un cilindro visto di fianco è un rettangolo. Se scrivi 30 l’officina può pensare a una barra quadra. Se scrivi <b>⌀30</b> non ci sono dubbi, e hai anche risparmiato una vista. I simboli davanti alle cifre dicono la <b>forma</b>, la cifra dice quanto.'],
 ['tab', ['Simbolo', 'Significato'], [['⌀ e R', 'diametro e raggio'], ['S⌀ e SR', 'diametro e raggio di una sfera'], ['□', 'sezione quadrata'], ['⌒', 'lunghezza di un arco'], ['t =', 'spessore di un pezzo sottile'], ['⌴ e ⌵', 'lamatura e svasatura'], ['↧', 'profondità']]],
 ['h', 'Diametro o raggio?'],
 ['p', 'Pensa a come si misura. Un foro si controlla con il calibro da parete a parete: <b>diametro</b>. Un raccordo è un pezzetto di cerchio, il suo diametro non esiste sul pezzo: <b>raggio</b>. Cilindri e fori sempre ⌀, raccordi e archi sempre R.'],
 ['p', 'La linea del raggio va in direzione <b>radiale</b> e ha una freccia sola, sull’arco. Le linee di diametro possono passare per il centro, inclinate di 30° o 45°, ma al massimo <b>due</b>: con tre il centro diventa illeggibile. Le altre si portano fuori.'],
 ['p', 'Per gli archi ci sono tre quote diverse, e si distinguono dalla linea di misura: <b>arco</b>, linea curva parallela e simbolo ⌒; <b>corda</b>, linea dritta; <b>angolo</b>, arco con centro nel vertice e cifra in gradi.'],
 ['es', 'tre misure per lo stesso arco (costruito)', 'Arco di raggio 45 mm e angolo al centro 50°.', [
  ['45 · 50 · π/180 = 39,3', 'lunghezza dell’arco'],
  ['2 · 45 · sen 25° = 38', 'corda: linea retta fra gli estremi'],
  ['39,3 − 38 = 1,3', 'differenza, in mm']],
  'Scrivere 39,3 su una linea dritta farebbe un pezzo sbagliato di 1,3 mm. Senza ⌒ e senza linea curva chi legge pensa alla corda.'],
 ['h', 'Gli smussi'],
 ['p', 'Uno smusso toglie lo spigolo vivo: evita di tagliarsi e aiuta a infilare un pezzo nell’altro. Si dà con la lunghezza in direzione <b>assiale</b> e l’angolo. L’utensile si muove lungo l’asse, ed è quella la corsa che chi lavora imposta. A 45° basta scrivere 3 × 45°.'],
 ['fig', figSmusso(), 'La lunghezza è quella intera, smussi compresi. Lo smusso si quota da solo.'],
 ['p', 'Perché non in fila? Perché sono <b>due lavorazioni</b>. Prima il pezzo si porta a 40 mm, poi si toglie lo spigolo. La misura 34 non la vede nessuno: viene fuori da sola. Lo stesso vale per i raccordi.'],
 ['h', 'I fori con i simboli'],
 ['p', 'Un foro lamato ha tre misure. Puoi metterle in sezione con tre linee, oppure scriverle su due righe collegate al foro. L’informazione è la stessa: scegli una forma sola.'],
 ['fig', figSimboli(), 'In sezione tre quote; con i simboli una scritta sola. Qui ci sono tutte e due per confronto, in un disegno vero no.'],
 ['f', '⌀9  e sotto  ⌴ ⌀17 ↧7,5', [['⌀9', 'foro passante'], ['⌴ ⌀17', 'lamatura, con il suo diametro'], ['↧7,5', 'profondità della lamatura']]],
 ['p', 'Per un foro cieco ⌀8 ↧22 la profondità è quella della parte <b>cilindrica</b>. Il cono lasciato dalla punta non si conta e non si quota.'],
 ['p', 'C’è una trappola. Con i simboli le profondità sono quelle dei <b>singoli tratti</b>; in sezione di solito si quotano dalla faccia. Un foro con due tratti profondi 6 e 14 si scrive ↧6 e ↧14 in un modo, 6 e 6 + 14 = 20 nell’altro. Le slide lo mostrano a p. 37.'],
 ['idea', 'Davanti a ogni cifra chiediti: con che strumento la controllo? Calibro fra due pareti, allora ⌀. Sagoma ad arco, allora R. Goniometro, allora gradi.'],
 ['err', 'Quotare un foro con il raggio, o dare il diametro della faccia piccola dopo lo smusso. La prima misura non si controlla, la seconda è già decisa dalle altre.'],
 ['ricorda', ['Fori e cilindri: ⌀. Raccordi e archi: R.', 'Al massimo due diametri per il centro.', 'S davanti se è una sfera.', 'Smusso: lunghezza assiale per angolo, mai in serie.', '⌴ lamatura, ⌵ svasatura, ↧ profondità.']],
 ['prova', [['Una sfera ha un piano tagliato. Raggio o diametro?', 'Se si vede più di mezza sfera S⌀, se è solo una calotta SR.'], ['Smusso 2 × 30°: quanto cala il raggio?', 'Con 30° misurati rispetto all’asse, 2 · tan 30° = 1,15 mm.'], ['□12 su un perno: quante quote risparmi?', 'Una: vale per tutti e due i lati, senza un’altra vista.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
