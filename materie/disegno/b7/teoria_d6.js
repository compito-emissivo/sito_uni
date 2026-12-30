/* Teoria del Blocco 7 di Disegno, parte 2 · elementi ripetuti, pendenze, sistemi. Fonte: slide 6 (DTI_MEC_6), p. 38-66.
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
function figRipetuti() {
 var o = '', i, x0 = 40, p = 34; for (i = 0; i < 8; i++) o += ce(x0 + i * p, 66, 9, 'g') + ln(x0 + i * p, 50, x0 + i * p, 100, 'a');
 return T.svg(330, 176, 'Otto fori in fila: sette passi da 15, in tutto 105, più il primo passo quotato da solo.', ret(20, 34, 278, 66, 'g') + ln(12, 66, 306, 66, 'a') + o + qo(x0, x0 + p, 124, 100, '15') + qo(x0, x0 + 7 * p, 150, 100, '7× 15 (=105)') + ln(x0 + 7 * p + 5, 59, 300, 24, 'f', C.p) + s(322, 20, '8× ⌀8', { a: 'end', g: 13, c: C.p }));
}
function figPendenze() {
 return T.svg(330, 190, 'Tronco di cono che si stringe da due parti e cuneo che si stringe da una parte sola.', pol([[24, 44], [144, 59], [144, 99], [24, 114]]) + ln(14, 79, 154, 79, 'a') + s(8, 40, 'D', { b: 1, c: C.p }) + s(150, 56, 'd', { b: 1, c: C.p }) + ln(24, 118, 24, 140, 'f', C.p) + ln(144, 103, 144, 140, 'f', C.p) + T.freccia(84, 136, 24, 136, C.p) + T.freccia(84, 136, 144, 136, C.p) + s(84, 131, 'L', { a: 'middle', c: C.p }) + s(84, 172, 'cono: due lati', { a: 'middle', b: 1 })
  + pol([[190, 54], [310, 84], [310, 114], [190, 114]]) + s(180, 90, 'H', { a: 'middle', b: 1, c: C.p }) + s(320, 104, 'h', { a: 'middle', b: 1, c: C.p }) + ln(190, 118, 190, 140, 'f', C.p) + ln(310, 118, 310, 140, 'f', C.p) + T.freccia(250, 136, 190, 136, C.p) + T.freccia(250, 136, 310, 136, C.p) + s(250, 131, 'L', { a: 'middle', c: C.p }) + s(250, 172, 'cuneo: un lato', { a: 'middle', b: 1 }));
}
function albero(x, y) { return ret(x, y + 10, 60, 40, 'g') + ret(x + 60, y, 50, 60, 'g') + ret(x + 110, y + 14, 90, 32, 'g') + ln(x - 8, y + 30, x + 208, y + 30, 'a'); }
function figSistemi() {
 var x = 60;
 return T.svg(330, 390, 'Lo stesso albero a tre gradini quotato in serie, in parallelo e con quote sovrapposte.', albero(x, 22) + qo(x, x + 60, 108, 82, '30') + qo(x + 60, x + 110, 108, 82, '25') + qo(x + 110, x + 200, 108, 82, '45') + s(6, 16, 'in serie', { b: 1 })
  + albero(x, 142) + qo(x, x + 60, 222, 202, '30') + qo(x, x + 110, 246, 202, '55') + qo(x, x + 200, 270, 202, '100') + s(6, 138, 'in parallelo', { b: 1 })
  + ret(x, 308, 60, 36, 'g') + ret(x + 60, 300, 50, 52, 'g') + ret(x + 110, 312, 90, 28, 'g') + ln(x - 8, 326, x + 208, 326, 'a') + s(6, 296, 'sovrapposte', { b: 1 }) + ce(x, 368, 4, 'f', C.p) + ln(x, 348, x, 364, 'f', C.p) + [[60, '30'], [110, '55'], [200, '100']].map(function (v, i) { return T.freccia(x + [4, 60, 110][i], 368, x + v[0], 368, C.p) + ln(x + v[0], [356, 356, 344][i], x + v[0], 372, 'f', C.p) + s(x + v[0], 385, v[1], { a: 'middle', g: 13, c: C.p }); }).join('') + s(x, 385, '0', { a: 'middle', g: 13, c: C.p }));
}

SITO.teoria('disegno', 'b7', D.V({
'd6-4': { domanda: 'Otto fori uguali: otto quote?', pezzi: [
 ['p', 'Al bar non ordini «un caffè, un caffè, un caffè, un caffè». Dici quattro caffè. Con le quote si fa lo stesso: quanti sono, un segno ×, e il valore. Meno numeri vuol dire meno occasioni di sbagliare.'],
 ['h', 'Uguali'],
 ['f', '8× ⌀8', [['8', 'quanti elementi'], ['×', 'attaccato al numero, senza spazio'], ['⌀8', 'il valore, dopo uno spazio']]],
 ['p', 'Il dettaglio dello spazio sembra pignoleria, ma serve a distinguere <b>8× ⌀8</b>, otto fori, da una scritta come 3 × 45°, che è uno smusso. La quota si mette su uno solo degli elementi.'],
 ['h', 'Equidistanti'],
 ['p', 'Se i fori sono in fila alla stessa distanza, la distanza si chiama <b>passo</b>. Si scrive quanti passi ci sono, il passo, e il totale fra parentesi.'],
 ['fig', figRipetuti(), 'Otto fori, sette passi. Il primo passo è quotato anche da solo.'],
 ['p', 'Conta le dita di una mano: cinque dita, <b>quattro</b> spazi. In fila aperta i passi sono sempre uno in meno degli elementi. È l’errore più comune, e sbaglia la lunghezza di un passo intero.'],
 ['f', 'totale = (n − 1) · p', [['n', 'numero degli elementi in fila'], ['p', 'passo'], ['vale per', 'file aperte; su una circonferenza completa i passi sono n']]],
 ['es', 'una fila di fori, dall’inizio (costruito)', 'Barra lunga 130 mm con 8 fori ⌀8, passo 15 mm, centrati.', [
  ['8 − 1 = 7', 'numero dei passi'],
  ['7 · 15 = 105', 'distanza fra il primo e l’ultimo centro'],
  ['(130 − 105)/2 = 12,5', 'distanza del primo centro dal bordo'],
  ['15 − 8 = 7', 'materiale fra un foro e il successivo']],
  'Le quote sono: 12,5; 7× 15 (=105); 8× ⌀8; 130. Con otto passi il totale sarebbe 120 e la fila non sarebbe centrata.'],
 ['p', 'Se numero e passo si somigliano, per esempio 14× 15, chi legge può scambiarli. Allora si quota <b>anche un passo da solo</b>, come nella figura.'],
 ['h', 'Su una circonferenza'],
 ['p', 'Servono tre cose: il <b>diametro</b> della circonferenza dei centri, il numero dei fori, il loro diametro. Se sono equidistanti l’angolo non si scrive: 360° diviso il numero. Se non lo sono, si quotano gli angoli.'],
 ['p', 'Qui il giro si <b>chiude</b>, quindi i passi sono tanti quanti i fori. Con 9 fori l’angolo è 360/9 = 40°. Se invece i fori stanno su un arco aperto, si torna alla regola della fila: uno in meno.'],
 ['tab', ['Disposizione', 'Passi con n elementi', 'Quote'], [['in fila', 'n − 1', 'passo e totale'], ['su un arco aperto', 'n − 1', 'angolo fra due, e totale'], ['su un giro completo', 'n', '⌀ dei centri e numero']]],
 ['h', 'Gruppi diversi mescolati'],
 ['p', 'Una piastra ha fori di due diametri sparsi. Invece di quotarli uno per uno, si mette una <b>lettera</b> vicino a ciascuno, A oppure B, e in una nota si scrive A = 5× ⌀6, B = 3× ⌀10. Se i gruppi sono tanti si fa una tabella.'],
 ['p', 'La lettera ha un altro vantaggio: se due fori si somigliano, come ⌀6 e ⌀6,5, a occhio li confonderesti. Con le lettere no.'],
 ['idea', 'Dopo aver scritto una quota con ×, rileggila ad alta voce come una frase: «sette passi da quindici, centocinque in tutto». Se suona strana, hai scambiato qualcosa.'],
 ['err', 'Scrivere 8× 15 per otto fori in fila. Gli spazi sono sette: la fila verrebbe più lunga di 15 mm.'],
 ['ricorda', ['Numero, × attaccato, spazio, valore.', 'In fila: passi = elementi meno uno.', 'Sul giro completo: passi = elementi.', 'Totale fra parentesi.', 'Gruppi diversi: lettere e nota.']],
 ['prova', [['Perché il totale sta fra parentesi?', 'È già deciso da numero e passo: è informativo.'], ['Una scala a 11 pioli con passo 28 mm: distanza fra il primo e l’ultimo?', '10 · 28 = 280 mm.'], ['Otto fori sul giro, ma ne manca uno: come li quoti?', 'Non sono più equidistanti sul giro intero: si dà l’angolo fra due vicini, 45°, e il numero dei fori presenti, sette.']]]
] },

'd6-5': { domanda: 'Come dici quanto è inclinato?', pezzi: [
 ['p', 'Il cartello di una salita non dice «6 gradi»: dice <b>10%</b>. Su cento metri sali di dieci. In officina è uguale. Per una pendenza piccola il rapporto è più comodo dell’angolo, perché si misura con due diametri e una lunghezza.'],
 ['h', 'Tre parole per tre forme'],
 ['tab', ['Parola', 'Forma', 'Rapporto'], [['conicità', 'cono, tronco di cono', '(D − d)/L'], ['rastremazione', 'tronco di piramide', '(S − s)/L'], ['inclinazione', 'una faccia sola, cuneo', '(H − h)/L']]],
 ['p', 'La formula è sempre la stessa: di quanto cala, diviso su quale lunghezza. Cambia la forma, e con lei l’angolo.'],
 ['fig', figPendenze(), 'Il cono si stringe da due parti, il cuneo da una.'],
 ['f', 'C = (D − d)/L = 2 · tan(α/2)', [['D, d', 'diametri delle due basi'], ['L', 'distanza fra le basi, lungo l’asse'], ['α', 'angolo al vertice, fra due generatrici opposte'], ['vale per', 'il cono retto; per il cuneo invece (H − h)/L = tan β']]],
 ['p', 'Da dove viene il <b>2</b>? Taglia il cono per l’asse. Da un lato solo il raggio cala di (D − d)/2 su una lunghezza L, e quello è tan(α/2). Il diametro cala il doppio perché ci sono due lati. Il cuneo ha un lato solo, niente 2.'],
 ['es', 'un codolo conico (costruito)', 'Tronco di cono con D = 48 mm, conicità 1:8, lungo 64 mm.', [
  ['64/8 = 8', 'di quanto cala il diametro'],
  ['48 − 8 = 40', 'diametro piccolo d'],
  ['2 · arctan(1/16) = 7,15°', 'angolo al vertice: metà conicità è 1/16'],
  ['1/8 = 0,125', 'la stessa conicità, cioè 12,5%']],
  'd = 40 mm e angolo di circa 7,15°. Ogni generatrice è inclinata della metà, 3,58°.'],
 ['p', 'Prova a pensare di controllare 7,15° con un goniometro: impossibile. Due diametri con il calibro invece sì. È la ragione pratica del rapporto.'],
 ['p', 'Il <b>simbolo</b> è un triangolino, messo davanti al valore, orientato nello stesso verso del pezzo: la punta dalla parte stretta. Per l’inclinazione è un triangolo rettangolo.'],
 ['h', 'Quante quote per un cono'],
 ['p', 'Un tronco di cono ha tre misure libere. Dati D, d e L è finito: conicità e angolo si ricavano. Oppure D, L e la conicità. Quattro sono <b>troppe</b>: la quarta va tolta, o messa fra parentesi.'],
 ['tab', ['Dati', 'Quando conviene'], [['D, d, L', 'cono qualunque'], ['D, L e conicità', 'accoppiamento con un altro cono'], ['D, L e angolo', 'svasature, coni corti']]],
 ['p', 'La seconda riga è quella importante. Se un cono deve entrare in un altro e bloccarsi, conta che le due pendenze siano <b>uguali</b>. Quindi si quota quella, e un diametro lo si lascia venire fuori.'],
 ['h', 'I profili curvi'],
 ['p', 'Per una curva hai due strade. Se è fatta di <b>archi</b>, dai i raggi e le quote che servono a trovare i centri: chi costruisce la rifà con il compasso. Se è una curva qualunque, dai una serie di <b>punti</b> con le coordinate, e i punti si raccordano.'],
 ['p', 'Nel primo caso attento alle tangenze. Se due archi si raccordano, il centro del secondo è già in parte deciso dal primo. Quotarlo di nuovo sarebbe una quota di troppo: è lo stesso ragionamento fatto con i raccordi.'],
 ['es', 'un’inclinazione (costruito)', 'Cuneo lungo 120 mm, alto 30 da una parte e 24 dall’altra.', [
  ['(30 − 24)/120 = 0,05', 'inclinazione, cioè 5% o 1:20'],
  ['arctan(0,05) = 2,86°', 'angolo della faccia']],
  'Inclinazione 1:20. Con la stessa cifra su un cono, il lato sarebbe inclinato di 1:40: la metà.'],
 ['idea', 'Prima di scegliere la formula conta i lati che si stringono. Due: conicità o rastremazione, con il 2. Uno: inclinazione, senza.'],
 ['err', 'Prendere L lungo la generatrice invece che lungo l’asse. Per pendenze piccole cambia poco, e proprio per questo l’errore passa inosservato.'],
 ['ricorda', ['Differenza diviso lunghezza.', 'Cono: 2 · tan(α/2). Cuneo: tan β.', 'L è lungo l’asse.', 'Simbolo con la punta dalla parte stretta.', 'Tre dati per un tronco di cono, non quattro.']],
 ['prova', [['Una conicità 1:10 e un’inclinazione 1:10: quale lato è più ripido?', 'Quello del cuneo: nel cono ogni lato prende metà.'], ['Raddoppi L a parità di conicità. Che cosa succede alla differenza dei diametri?', 'Raddoppia.'], ['Il cono intero, d = 0, con D = 20 e conicità 1:5: quanto è lungo?', '20 · 5 = 100 mm.']]]
] },

'd6-6': { domanda: 'Da dove cominci a misurare?', pezzi: [
 ['p', 'Devi appendere cinque quadri in fila. Puoi misurare ogni volta dal quadro precedente, oppure sempre dallo stesso spigolo del muro. Con il primo metodo ogni piccolo errore si trascina, e l’ultimo quadro è storto. Con il secondo ogni quadro sbaglia solo del suo. Quotare un pezzo è la <b>stessa scelta</b>.'],
 ['fig', figSistemi(), 'Lo stesso albero, tre modi. Le misure del pezzo sono identiche, cambia chi è collegato a chi.'],
 ['tab', ['Sistema', 'Come', 'Errori'], [['in serie', 'ogni tratto dal vicino', 'si sommano'], ['in parallelo', 'tutto da un’origine', 'non si sommano'], ['sovrapposte', 'parallelo su una linea sola', 'come in parallelo'], ['in coordinate', 'tabella X, Y', 'come in parallelo'], ['combinata', 'serie dove serve, parallelo per il resto', 'li metti dove vuoi']]],
 ['p', 'Le quote <b>sovrapposte</b> sono solo un modo di risparmiare spazio: un’unica linea, un cerchietto sull’origine, i valori che crescono. Le <b>coordinate</b> servono quando i fori sono tanti, e sono già pronte per una macchina a controllo numerico. La <b>combinata</b> è quella dei disegni veri.'],
 ['h', 'Perché gli errori si sommano'],
 ['p', 'Nessuna misura viene esatta. Una quota di 30 può diventare 30,1 o 29,9. Se per arrivare a una faccia devi passare da tre quote, nel caso peggiore i tre scarti vanno tutti dalla stessa parte.'],
 ['es', 'la stessa faccia con due sistemi (costruito)', 'Albero con tratti da 30, 25 e 45 mm. Ogni quota può sbagliare di ±0,15 mm.', [
  ['30 + 25 + 45 = 100', 'lunghezza totale'],
  ['3 · 0,15 = 0,45', 'in serie, scarto massimo sul totale'],
  ['1 · 0,15 = 0,15', 'in parallelo, scarto sul totale: è una quota diretta'],
  ['2 · 0,15 = 0,3', 'in parallelo, scarto sul tratto centrale: è la differenza 55 − 30']],
  'In serie il totale balla di ±0,45. In parallelo di ±0,15, ma il tratto centrale passa da ±0,15 a ±0,30.'],
 ['p', 'L’ultimo conto è la parte che si dimentica. Il parallelo <b>non è sempre meglio</b>: protegge le distanze dall’origine e peggiora quelle fra vicini. Se nel tratto centrale va montato un cuscinetto, quello si quota direttamente. Ecco perché alla fine si combina.'],
 ['f', 'scarto massimo = somma degli scarti delle quote attraversate', [['quote attraversate', 'quelle che servono per andare da un punto all’altro'], ['ipotesi', 'caso peggiore: tutti gli scarti dalla stessa parte']]],
 ['h', 'La catena chiusa'],
 ['p', 'Metti 30, 25, 45 <b>e anche</b> 100. Sembra un aiuto, ed è un guaio. Le prime tre permettono un totale fra 99,55 e 100,45; la quarta pretende fra 99,85 e 100,15. Un pezzo può rispettare le prime tre e non la quarta, e nessuno sa quale conta.'],
 ['p', 'La regola: in ogni direzione, con n facce servono <b>n − 1</b> quote. Una in più chiude la catena. Se proprio vuoi scriverla, va fra <b>parentesi</b>: è informativa, non impegna.'],
 ['p', 'Quale togliere? Quella che conta <b>meno</b>. Di solito un tratto senza funzione, che può assorbire gli errori degli altri.'],
 ['h', 'Quante ne servono'],
 ['p', 'Conta le facce in ogni direzione, togli uno, aggiungi le quote di forma. L’albero della figura ha quattro facce lungo l’asse: 4 − 1 = 3 lunghezze, più tre diametri. In tutto sei quote. Se ne hai cinque manca qualcosa, se ne hai sette una è di troppo.'],
 ['h', 'I complessivi'],
 ['p', 'Il disegno che mostra tutti i pezzi montati ha un altro scopo: far capire come si monta e quanto spazio occupa. Le quote sono poche: <b>ingombro</b> e posizioni importanti. Le misure dei singoli pezzi stanno nei loro disegni. Le slide a p. 54 mostrano un complessivo pieno di quote, con scritto «procedura sconsigliata».'],
 ['idea', 'Per ogni distanza che conta chiediti quante quote devi attraversare per ottenerla. La risposta giusta è una.'],
 ['err', 'Aggiungere la quota totale a una serie completa «per comodità di chi legge». Se vuoi essere gentile, mettila fra parentesi.'],
 ['ricorda', ['Serie: gli errori si sommano.', 'Parallelo: origine unica, vicini meno precisi.', 'Combinata: la più usata.', 'n facce, n − 1 quote.', 'Quota in più: fra parentesi.']],
 ['prova', [['Due origini diverse sullo stesso albero, una per capo: si può?', 'Sì, è il parallelo a due origini. Una sola quota deve legare le due.'], ['Serve più precisione sul totale o sull’ultimo tratto. Cambia il sistema?', 'Sì: quota direttamente quella che serve, e lascia libera un’altra.'], ['Una sola quota sovrapposta è sbagliata. Le altre ne risentono?', 'No: partono tutte dallo zero.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
