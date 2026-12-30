/* Teoria del Blocco 5 di Disegno, parte 2 · primo e terzo diedro, frecce e viste locali, pezzi di rotazione, semplificazioni. Fonte: slide 5 (DTI_MEC_5), p. 43-66.
   Le figure sono calcolate dalle misure. Gli esempi "(costruito)" non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL, PI = Math.PI, R = PI / 180;
var TR = { g: ['', 2.6], f: ['', 1.2], t: ['6 3', 1.2], a: ['13 3 2 3', 1.2], A: ['13 3 2 3', 2.8], d: ['13 3 2 3 2 3', 1.2] };
function n1(v) { return +v.toFixed(1); }
function ln(x1, y1, x2, y2, k, c) { return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + (c || (k === 'g' ? K[2] : C.tx)) + '" stroke-width="' + TR[k][1] + '"' + (TR[k][0] ? ' stroke-dasharray="' + TR[k][0] + '"' : '') + '/>'; }
function ce(x, y, r, k, c) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r) + '" fill="none" stroke="' + (c || (k === 'g' ? K[2] : C.tx)) + '" stroke-width="' + TR[k][1] + '"' + (TR[k][0] ? ' stroke-dasharray="' + TR[k][0] + '"' : '') + '/>'; }
function arc(x, y, r, a, b, k, c) { return T.via(function (t) { return [x + r * Math.cos(t), y - r * Math.sin(t)]; }, a * R, b * R, c || (k === 'g' ? K[2] : C.tx), k === 't' ? 1 : 0, TR[k][1]); }
function ret(x, y, w, h, k, c) { return ln(x, y, x + w, y, k, c) + ln(x + w, y, x + w, y + h, k, c) + ln(x + w, y + h, x, y + h, k, c) + ln(x, y + h, x, y, k, c); }
function croce(x, y, r) { return ln(x - r, y, x + r, y, 'a') + ln(x, y - r, x, y + r, 'a'); }

/* gradino: largo 45, profondo 30, alto 35; la parte alta occupa i primi 18 mm da sinistra. fr, al, si = le tre viste con l'angolo in alto a sinistra dato */
function figDiedri() {
 var fr = function (x, y) { return ln(x, y, x + 18, y, 'g') + ln(x + 18, y, x + 18, y + 20, 'g') + ln(x + 18, y + 20, x + 45, y + 20, 'g') + ln(x + 45, y + 20, x + 45, y + 35, 'g') + ln(x + 45, y + 35, x, y + 35, 'g') + ln(x, y + 35, x, y, 'g'); }, al = function (x, y) { return ret(x, y, 45, 30, 'g') + ln(x + 18, y, x + 18, y + 30, 'g'); }, si = function (x, y) { return ret(x, y, 30, 35, 'g') + ln(x, y + 20, x + 30, y + 20, 't'); }, e = function (x, y, t) { return s(x, y, t, { a: 'middle', c: C.mu, g: 13 }); };
 return [T.svg(190, 186, 'Primo diedro: vista dall’alto sotto quella di fronte, vista da sinistra alla sua destra.', fr(26, 36) + al(26, 106) + si(116, 36) + e(48, 28, 'fronte') + e(131, 28, 'da sinistra') + e(100, 126, 'dall’alto') + s(95, 178, 'primo diedro', { a: 'middle', b: 1 })),
  T.svg(190, 186, 'Terzo diedro: vista dall’alto sopra quella di fronte, vista da sinistra alla sua sinistra.', al(112, 36) + fr(112, 106) + si(36, 106) + e(134, 28, 'dall’alto') + e(134, 156, 'fronte') + e(51, 156, 'da sinistra') + s(95, 178, 'terzo diedro', { a: 'middle', b: 1 }))];
}
function figFreccia() {
 var a = 35 * R, c = Math.cos(a), n = Math.sin(a), O = [92, 128], p = function (u, v) { return [O[0] + u * c - v * n, O[1] - u * n - v * c]; }, L = function (A, B, k) { return ln(A[0], A[1], B[0], B[1], k); }, F = p(92, 62), G = p(92, 20), V = [258, 150];
 return T.svg(330, 214, 'Piastra piegata: un tratto orizzontale e uno inclinato di 35 gradi con un foro. La freccia A guarda perpendicolare al tratto inclinato e la vista A lo mostra in vera forma.', ln(18, 128, 92, 128, 'g') + ln(18, 128, 18, 142, 'g') + ln(18, 142, 96.4, 142, 'g') + L(p(0, 0), p(118, 0), 'g') + L(p(118, 0), p(118, -14), 'g') + L(p(118, -14), [96.4, 142], 'g') + L(p(77, 0), p(77, -14), 't') + L(p(107, 0), p(107, -14), 't') + L(p(92, 10), p(92, -24), 'a')
  + T.freccia(n1(F[0]), n1(F[1]), n1(G[0]), n1(G[1]), C.rv) + s(n1(F[0]) - 12, n1(F[1]) + 6, 'A', { a: 'end', b: 1, c: C.rv }) + ln(V[0] - 48, V[1] - 26, V[0] + 20, V[1] - 26, 'g') + ln(V[0] - 48, V[1] + 26, V[0] + 20, V[1] + 26, 'g') + arc(V[0] + 20, V[1], 26, -90, 90, 'g') + ce(V[0] + 20, V[1], 15, 'g') + T.via(function (t) { return [V[0] - 48 + 3 * Math.sin(t * 4), V[1] - 26 + t * 52 / (2 * PI)]; }, 0, 2 * PI, C.tx, 0, 1.2) + ln(V[0] - 12, V[1], V[0] + 58, V[1], 'a') + ln(V[0] + 20, V[1] - 34, V[0] + 20, V[1] + 34, 'a') + s(V[0] - 48, V[1] - 40, 'A ↷ 35°', { b: 1, c: C.rv }) + s(60, 170, 'vista di fronte', { a: 'middle', c: C.mu }));
}
function figRotazione() {
 var c = [95, 82], h = ''; for (var i = 0; i < 6; i++) { var x = c[0] + 48 * Math.cos((90 + 60 * i) * R), y = c[1] - 48 * Math.sin((90 + 60 * i) * R); h += ce(x, y, 8, 'g') + ln(c[0] + 36 * Math.cos((90 + 60 * i) * R), c[1] - 36 * Math.sin((90 + 60 * i) * R), c[0] + 60 * Math.cos((90 + 60 * i) * R), c[1] - 60 * Math.sin((90 + 60 * i) * R), 'f'); }
 return [T.svg(190, 184, 'Flangia con sei fori: i centri stanno su una circonferenza mista fine, e ogni foro ha il suo asse radiale.', ce(c[0], c[1], 68, 'g') + ce(c[0], c[1], 22, 'g') + ce(c[0], c[1], 48, 'a') + h + croce(c[0], c[1], 28) + s(95, 176, 'cerchio dei centri: 04.1', { a: 'middle' })),
  T.svg(190, 184, 'Albero con una spianatura: due diagonali fini sulla faccia piana.', ln(20, 42, 20, 122, 'g') + ln(20, 42, 170, 42, 'g') + ln(20, 122, 170, 122, 'g') + ln(170, 42, 170, 122, 'g') + ret(70, 58, 100, 48, 'g') + ln(70, 58, 170, 106, 'f') + ln(70, 106, 170, 58, 'f') + ln(8, 82, 182, 82, 'a') + s(95, 176, 'diagonali fini: 01.1', { a: 'middle' }))];
}
function figSemplici() {
 var c = [128, 86], tr = function (y) { return ln(c[0] - 7, y, c[0] + 7, y, 'g', C.rv) + ln(c[0] - 7, y + 5, c[0] + 7, y + 5, 'g', C.rv); }, o = function (a) { var x = c[0] + 46 * Math.cos(a * R), y = c[1] - 46 * Math.sin(a * R); return ce(x, y, 8, 'g') + ln(c[0] + 34 * Math.cos(a * R), c[1] - 34 * Math.sin(a * R), c[0] + 58 * Math.cos(a * R), c[1] - 58 * Math.sin(a * R), 'f'); }, zz = function (x) { return T.via(function (t) { return [x + 3 * Math.sin(3 * t), 52 + t * 50 / (2 * PI)]; }, 0, 2 * PI, C.tx, 0, 1.2); };
 return [T.svg(190, 184, 'Metà di una flangia simmetrica, con due trattini paralleli alle estremità dell’asse.', arc(c[0], c[1], 64, 90, 270, 'g') + arc(c[0], c[1], 22, 90, 270, 'g') + '<path d="M' + c[0] + ' ' + (c[1] - 46) + ' A46 46 0 0 0 ' + c[0] + ' ' + (c[1] + 46) + '" fill="none" stroke="' + C.tx + '" stroke-width="1.2" stroke-dasharray="13 3 2 3"/>' + o(135) + o(225) + ln(c[0], 10, c[0], 162, 'a') + ln(52, c[1], c[0] + 8, c[1], 'a') + tr(8) + tr(158) + s(95, 180, 'mezza vista', { a: 'middle', b: 1 })),
  T.svg(190, 184, 'Albero lungo con la parte centrale tolta: due linee fini irregolari limitano i due tronconi.', ln(14, 52, 84, 52, 'g') + ln(14, 102, 84, 102, 'g') + ln(14, 52, 14, 102, 'g') + zz(84) + zz(104) + ln(104, 52, 150, 52, 'g') + ln(104, 102, 150, 102, 'g') + ln(150, 52, 150, 102, 'g') + ln(150, 62, 176, 62, 'g') + ln(150, 92, 176, 92, 'g') + ln(176, 62, 176, 92, 'g') + ln(6, 77, 184, 77, 'a') + ln(14, 108, 14, 136, 'f') + ln(176, 98, 176, 136, 'f') + ln(14, 130, 176, 130, 'f') + s(95, 125, '800', { a: 'middle', b: 1 }) + s(95, 180, 'vista interrotta', { a: 'middle', b: 1 }))];
}

SITO.teoria('disegno', 'b5', D.V({
'd5-5': { domanda: 'Perché la vista da sinistra sta a destra?', pezzi: [
 ['p', 'Mettiti con una torcia dalla parte sinistra di un oggetto. L’ombra non cade dalla tua parte: finisce sul muro <b>opposto</b>, a destra. Il disegno europeo funziona così. Chi guarda da sinistra proietta il pezzo sul piano che sta di là, e quel piano, aperto, porta la vista a destra.'],
 ['p', 'Gli americani fanno in un altro modo. Immaginano il pezzo dentro una scatola di <b>vetro</b> e disegnano sul vetro quello che vedono. Chi guarda da sinistra disegna sul vetro di sinistra. Aperta la scatola, la vista resta a sinistra.'],
 ['tab', ['', 'Primo diedro (europeo)', 'Terzo diedro (americano)'], [['ordine', 'osservatore, pezzo, piano', 'osservatore, piano, pezzo'], ['da sinistra', 'a destra', 'a sinistra'], ['dall’alto', 'sotto', 'sopra'], ['in due parole', 'dalla parte opposta', 'dalla parte da cui guardi']]],
 ['fig', figDiedri(), 'Lo stesso gradino nei due metodi. Le singole viste sono identiche: cambia dove stanno.'],
 ['p', 'La frase in fondo alla didascalia è quella che salva dagli errori. <b>I disegni non cambiano</b>. Non devi imparare due modi di guardare, ma due modi di sistemare gli stessi fogli.'],
 ['h', 'Il simbolo'],
 ['p', 'Nel cartiglio il metodo è dichiarato con un tronco di cono in due viste: di fianco e dalla parte del cerchio piccolo. Per ricordarlo non memorizzare la figura, <b>ricostruiscila</b>. Prendi il tronco con la parte stretta a sinistra e guardalo da sinistra: vedi due cerchi, tutti e due in vista. Nel primo diedro quella vista va a destra. Quindi simbolo europeo: trapezio e poi cerchi. Nell’americano i cerchi vengono prima.'],
 ['h', 'Le sei viste'],
 ['p', 'Oltre alle tre solite ci sono da destra, dal basso e da dietro. Nel primo diedro: da destra a sinistra, dal basso sopra, da dietro in fondo alla fila. Servono di rado. La regola è usarne <b>il meno possibile</b>, purché il pezzo sia definito.'],
 ['p', 'Quale va di fronte? Quella che dice di più sulla forma, nella posizione in cui il pezzo lavora o viene montato. Le altre si aggiungono solo se mostrano qualcosa di nuovo, preferendo quelle con meno linee nascoste.'],
 ['h', 'Che cosa passa da una vista all’altra'],
 ['tab', ['Viste', 'Misura in comune'], [['fronte e alto', 'larghezza'], ['fronte e fianco', 'altezza'], ['alto e fianco', 'profondità']]],
 ['p', 'Le prime due si riportano con linee dritte, perché le viste sono allineate. La profondità gira: serve una retta a 45° o il compasso. È il metodo di Monge, con le stesse regole viste per i punti.'],
 ['es', 'impostare la tavola del gradino (costruito)', 'Gradino della figura: largo 45, profondo 30, alto 35 mm. Primo diedro, viste a 20 mm.', [
  ['45 + 20 + 30 = 95', 'ingombro orizzontale: larghezza, spazio, profondità'],
  ['35 + 20 + 30 = 85', 'ingombro verticale: altezza, spazio, profondità'],
  ['45 − 18 = 27', 'larghezza del ripiano basso: si legge di fronte e dall’alto'],
  ['35 − 20 = 15', 'altezza del ripiano: si legge di fronte e di fianco']],
  'Le tre viste stanno in 95 × 85 mm. Guardando da sinistra il gradino è coperto: il suo spigolo va a tratti.'],
 ['p', 'L’ultima frase vale la pena di verificarla. Il blocco alto sta a sinistra. Chi guarda da sinistra vede solo quello, un rettangolo pieno, e lo spigolo del ripiano è dietro: per questo nella figura è una linea a tratti, a 15 mm dal basso. Da destra la stessa linea sarebbe continua.'],
 ['h', 'Le linee che non ci sono'],
 ['p', 'Due blocchi incollati con le facce a filo formano una faccia sola. Il confine non è uno spigolo e <b>non si disegna</b>. Una linea esiste solo dove la superficie cambia direzione, o dove finisce.'],
 ['err', 'Mescolare i due metodi nello stesso foglio, magari con la vista da sinistra a destra e quella dall’alto sopra. Chi legge non può sapere quale delle due è sbagliata.'],
 ['ricorda', ['Primo diedro: pezzo in mezzo, viste dalla parte opposta.', 'Terzo diedro: piano in mezzo, viste dalla stessa parte.', 'Le viste sono uguali, cambia il posto.', 'Simbolo europeo: tronco, poi cerchi.', 'Facce complanari: nessuna linea.']],
 ['prova', [['Nel primo diedro una vista sta sopra quella di fronte. Da dove è presa?', 'Dal basso.'], ['Un disegno senza simbolo di proiezione è ambiguo sempre?', 'No: se il pezzo è simmetrico può non fare differenza. Ma non puoi saperlo prima di averlo letto.'], ['Quante viste servono per una sfera quotata?', 'Una, con il diametro preceduto dal simbolo di sfera.']]]
] },

'd5-6': { domanda: 'E se la faccia importante è storta?', pezzi: [
 ['p', 'Una staffa piegata ha una faccia inclinata con un foro. Nella vista dall’alto il foro diventa un’ellisse e la faccia si accorcia: tante linee, nessuna misura buona. L’alternativa è ovvia: ti sposti e la guardi <b>di faccia</b>. Il problema è solo dire a chi legge da dove hai guardato.'],
 ['h', 'Il metodo delle frecce'],
 ['p', 'Una freccia sulla vista principale indica la direzione di osservazione, con accanto una <b>lettera maiuscola</b>. La vista porta la stessa lettera, sopra e a sinistra. A quel punto può stare dove vuoi: è la lettera a legarle, non la posizione. Per questo non serve nessun simbolo nel cartiglio.'],
 ['fig', figFreccia(), 'La freccia è perpendicolare al tratto inclinato. La vista A lo mostra in vera forma, limitata da una linea irregolare; l’arco dice che è stata raddrizzata.'],
 ['p', 'Nota due cose. La lettera è <b>dritta</b>, leggibile nel verso normale del foglio, anche se la freccia è storta. E la vista A mostra solo il pezzo che interessa: il resto, da lì, sarebbe deformato e non aggiungerebbe niente.'],
 ['es', 'quanto si perde guardando dall’alto (costruito)', 'Tratto inclinato di 35° rispetto all’orizzontale, lungo 60 mm, con un foro ⌀20 mm.', [
  ['60 · cos 35° = 49,1', 'lunghezza apparente dall’alto'],
  ['20 · cos 35° = 16,4', 'asse minore del foro, visto dall’alto'],
  ['20 · cos 0° = 20', 'asse maggiore: è parallelo al piano, resta vero'],
  ['60 e 20', 'nella vista A, che guarda perpendicolarmente']],
  'Dall’alto il foro è un’ellisse 20 × 16,4 mm. Nella vista A è un cerchio ⌀20.'],
 ['h', 'Vista ruotata'],
 ['p', 'La vista A verrebbe storta sul foglio, e una vista storta si quota male. È permesso raddrizzarla, ma va detto. Sopra si scrive, in quest’ordine: lettera, <b>freccia ad arco</b> nel verso della rotazione, ed eventualmente l’angolo.'],
 ['f', 'A ↷ 35°', [['A', 'lettera della vista'], ['freccia ad arco', 'verso in cui l’hai girata'], ['35°', 'angolo, facoltativo']]],
 ['p', 'Un caso simile è la leva con due bracci ad angolo. Si disegna un braccio come se fosse ruotato fino ad allinearsi con l’altro, così la seconda vista dà le lunghezze vere.'],
 ['h', 'Vista locale'],
 ['p', 'Un albero ha una cava per linguetta. Per mostrarla faresti una vista dall’alto intera: un rettangolo lungo uguale a quello che hai già, più un’asola. Sprecato. La <b>vista locale</b> disegna solo l’asola.'],
 ['p', 'È ammessa se non crea dubbi, e ha tre regole.'],
 ['ul', ['Si dispone sempre secondo il <b>terzo diedro</b>: dalla parte da cui guardi. Anche se il resto del foglio è nel primo.', 'Il contorno è in continua <b>grossa</b>, 01.2.', 'Una linea <b>mista fine</b>, 04.1, la collega alla vista principale.']],
 ['p', 'Perché il terzo diedro? Perché così l’asola sta vicino alla cava, subito sopra, e l’occhio fa un salto breve. Con il primo diedro finirebbe dalla parte opposta del pezzo.'],
 ['tab', ['Vista', 'Quando', 'Come si lega'], [['con freccia', 'faccia inclinata o posto occupato', 'lettera'], ['ruotata', 'vista inclinata da raddrizzare', 'lettera, arco, angolo'], ['locale', 'un solo dettaglio: foro, cava, intaglio', 'linea mista fine']]],
 ['p', 'Le slide a p. 57 ne danno quattro: un rilievo, un intaglio, un foro, una cava. In tutti e quattro la vista completa ripeterebbe cose già dette.'],
 ['idea', 'Quando ti viene da disegnare una vista piena di ellissi, fermati. Vuol dire che stai guardando dalla direzione sbagliata: cerca quella perpendicolare alla faccia e usa la freccia.'],
 ['err', 'Mettere la freccia parallela alla faccia. La direzione di osservazione è <b>perpendicolare</b> alla superficie da vedere vera.'],
 ['ricorda', ['Freccia più lettera: la vista va dove vuoi.', 'Lettera sopra a sinistra, sempre dritta.', 'Ruotata: lettera, arco, angolo.', 'Locale: terzo diedro, grossa, collegata con mista fine.', 'Perpendicolare alla faccia per averla vera.']],
 ['prova', [['Due viste con frecce diverse possono avere la stessa lettera?', 'No, a meno che siano identiche: la lettera serve a distinguerle.'], ['Una linguetta è una parte piena e la cava è un vuoto. La vista locale di quale delle due parla?', 'Della cava sull’albero: mostra la forma dell’imbocco.'], ['Serve il simbolo del diedro se uso solo frecce?', 'No: le direzioni sono già indicate una per una.']]]
] },

'd5-7': { domanda: 'Quante viste servono per un pezzo tornito?', pezzi: [
 ['p', 'Una bottiglia vista di fianco: sai già tutto. Di fronte sarebbe un cerchio e non aggiungerebbe niente. Per i pezzi di rotazione basta <b>una vista</b>, con l’asse disegnato e il simbolo <b>⌀</b> davanti alle quote. L’asse e il simbolo sostituiscono la vista che manca.'],
 ['p', 'Di solito si dispone l’asse orizzontale, come il pezzo sta sul tornio. Chi lavora lo guarda già dal verso giusto.'],
 ['h', 'I fori su una circonferenza'],
 ['p', 'Una flangia ha i fori distribuiti in cerchio. Quello che conta è la circonferenza che passa per i loro centri: si disegna mista fine, 04.1, perché è fatta di assi. Ogni foro ha poi un trattino radiale che ne segna il centro.'],
 ['fig', figRotazione(), 'Una flangia con sei fori, e un albero con una faccia fresata.'],
 ['p', 'L’asse radiale non è un dettaglio. Con le croci orizzontali e verticali il centro sarebbe segnato, ma non si vedrebbe che i fori sono disposti a raggiera.'],
 ['f', 'passo angolare = 360°/n', [['n', 'numero dei fori'], ['vale per', 'fori equidistanti sulla circonferenza']]],
 ['es', 'cinque fori su una flangia (costruito)', 'Cinque fori equidistanti con i centri su ⌀80 mm. Il primo è in alto.', [
  ['360/5 = 72', 'angolo fra un foro e il successivo'],
  ['40 · cos 72° = 12,4', 'altezza del secondo foro sopra l’asse'],
  ['40 · cos 144° = −32,4', 'altezza del terzo: sotto l’asse'],
  ['40 · sen 72° = 38', 'distanza laterale del secondo']],
  'Di fianco, in proiezione vera, i fori stanno a +40, +12,4 e −32,4 mm: nessuno è simmetrico del primo.'],
 ['p', 'Il risultato mostra un problema. In una vista di fianco esatta i fori cadono ad altezze che non si leggono e non danno il diametro della circonferenza. Per questo, nelle sezioni, un foro si disegna come se fosse <b>ruotato</b> fino al piano della figura: alla distanza vera di 40 mm dall’asse. Lo ritrovi parlando di sezioni.'],
 ['h', 'La spianatura'],
 ['p', 'Un albero tondo a volte ha una faccia fresata, per appoggiarci una chiave. In vista è un rettangolo, ma un rettangolo può essere anche una gola o un gradino. Come dici che è <b>piatto</b>? Con le due diagonali in continua <b>fine</b>. Vale per spianature, estremità quadre e tronchi di piramide.'],
 ['es', 'larghezza di una spianatura (costruito)', 'Albero ⌀40 mm, faccia piana a 16 mm dall’asse.', [
  ['40/2 = 20', 'raggio dell’albero'],
  ['√(20² − 16²) = 12', 'mezza corda alla distanza di 16 mm'],
  ['2 · 12 = 24', 'larghezza della faccia, vista di fronte']],
  'Il rettangolo con le diagonali è alto 24 mm, meno dei 40 del diametro.'],
 ['p', 'È un conto che serve davvero: chi disegna a occhio fa il rettangolo alto come l’albero. Il contorno dell’albero resta fuori, sopra e sotto.'],
 ['h', 'Le parti adiacenti'],
 ['p', 'A volte un pezzo si capisce solo vedendo a che cosa è attaccato. Il vicino si può accennare con la linea <b>05.1</b>, mista a due punti. Ha tre regole: non deve <b>coprire</b> il pezzo principale, non si <b>tratteggia</b> nemmeno in sezione, e si disegna solo quanto serve.'],
 ['tab', ['Che cosa', 'Linea'], [['cerchio dei centri', '04.1 mista fine'], ['diagonali di una faccia piana', '01.1 continua fine'], ['pezzo adiacente', '05.1 a due punti'], ['contorno del pezzo', '01.2 continua grossa']]],
 ['idea', 'Conta le viste alla fine e prova a toglierne una. Se copri una vista e il pezzo resta definito, era di troppo. Con i pezzi torniti quasi sempre se ne può togliere una.'],
 ['err', 'Usare le diagonali per indicare un foro quadro o una sezione. Significano solo «questa faccia è piana».'],
 ['ricorda', ['Rotazione: una vista, asse e ⌀.', 'Cerchio dei centri: mista fine.', 'Assi dei fori radiali.', 'Diagonali fini: faccia piana.', 'Adiacenti: 05.1, non coprono, non si tratteggiano.']],
 ['prova', [['Un pezzo tornito con un foro trasversale: basta una vista?', 'Spesso sì, se il foro è passante e quotato; altrimenti basta una vista locale.'], ['Un quadro ricavato da un albero ⌀40: qual è il lato massimo?', 'La diagonale è 40, quindi il lato è 40/√2 = 28,3 mm.'], ['Perché la linea dei centri non è continua fine?', 'È un luogo di assi e segue la loro linea; la continua fine si leggerebbe come una misura o una costruzione.']]]
] },

'd5-8': { domanda: 'Quanto disegno si può non fare?', pezzi: [
 ['p', 'Una scala a pioli da trenta gradini: nessuno disegna trenta pioli uguali. Ne fai due e scrivi quanti sono. Il disegno tecnico ammette le stesse scorciatoie, a un patto: dev’essere scritto <b>che</b> hai semplificato, altrimenti chi legge costruisce quello che vede.'],
 ['fig', figSemplici(), 'A metà vista servono i trattini sull’asse. Nell’albero interrotto la quota resta quella vera.'],
 ['h', 'Pezzi simmetrici'],
 ['p', 'Se le due metà sono uguali ne basta una. Con due assi di simmetria basta un quarto. Il segnale sono <b>due trattini paralleli</b>, in continua grossa, perpendicolari all’asse, a ogni estremità. Vogliono dire: qui il pezzo continua, uguale e specchiato.'],
 ['p', 'La vista si ferma sull’asse. Una versione che sporge un poco oltre, senza trattini, si vede in vecchi disegni: le slide a p. 62 la barrano e scrivono che la 128-3 non la prevede.'],
 ['h', 'Pezzi lunghi'],
 ['p', 'Un albero lungo e sempre uguale si può <b>interrompere</b>: togli il tratto centrale e avvicini i due pezzi. Le estremità del taglio sono in continua fine, a mano libera oppure a zig-zag. La quota è quella <b>vera</b>, e proprio perché non corrisponde al disegno la linea di interruzione è indispensabile.'],
 ['p', 'La condizione è che il tratto tolto sia uniforme. Se nel mezzo c’è un foro, non puoi saltarlo.'],
 ['es', 'far stare un albero su un A3 (costruito)', 'Albero lungo 800 mm, tornito alle due estremità per 90 e 120 mm, uguale in mezzo. Scala 1:2, zona di disegno larga 390 mm.', [
  ['800/2 = 400', 'lunghezza sul foglio: non ci sta'],
  ['800 − 90 − 120 = 590', 'tratto uniforme, in mm veri'],
  ['400 − 300 = 100', 'quanto togliere sul foglio per ridurlo a 300 mm'],
  ['100 · 2 = 200', 'gli stessi 100 mm in misura vera: meno di 590, si può']],
  'Si toglie un tratto di 200 mm veri. Il disegno è lungo circa 300 mm e la quota resta 800.'],
 ['p', 'L’alternativa era passare a 1:5, ma i dettagli delle estremità sarebbero diventati minuscoli. L’interruzione tiene grande quello che conta.'],
 ['h', 'Dettagli piccoli'],
 ['p', 'Il caso opposto: una gola di un millimetro su un albero da un metro. Si cerchia la zona in continua <b>fine</b>, le si dà una lettera e la si ridisegna accanto, ingrandita. Sopra si scrive lettera e scala, per esempio Z (10:1).'],
 ['f', 'dettaglio = vero × scala', [['esempio', 'gola larga 1,5 mm in 10:1: 15 mm sul foglio'], ['quota', 'sul dettaglio si scrive ancora 1,5'], ['scala', 'è quella del disegno rispetto al pezzo, non rispetto alla vista principale']]],
 ['h', 'Elementi ripetuti'],
 ['p', 'Dodici fori uguali: ne disegni uno o due, e degli altri segni solo gli assi. Il numero va nella quota. Stessa cosa per denti, scanalature, alette. Il pezzo resta definito, perché di ogni elemento sai forma e posizione.'],
 ['h', 'Spigoli che non ci sono'],
 ['p', 'La norma distingue tre intersezioni, e il tipo di linea dice quale è.'],
 ['tab', ['Intersezione', 'Linea'], [['reale, in vista', '01.2 continua grossa'], ['reale, nascosta', '02.1 a tratti fine'], ['fittizia, con raccordo', '01.1 continua fine, staccata dai contorni'], ['semplificata', 'un segmento o un arco al posto della curva']]],
 ['p', 'Le hai già incontrate con le compenetrazioni. L’intersezione fittizia è il ricordo di uno spigolo che il raccordo ha mangiato: aiuta a leggere, ma con le dita non la senti.'],
 ['idea', 'Per ogni semplificazione fatti una domanda: chi legge può ricostruire l’intero <b>senza chiedermi niente</b>? Se sì, è una semplificazione. Se deve chiedere, è un’omissione.'],
 ['err', 'Quotare il tratto disegnato invece di quello vero in una vista interrotta, o dimenticare i trattini sulla mezza vista. Nel primo caso l’albero viene corto, nel secondo viene mezzo pezzo.'],
 ['ricorda', ['Simmetrico: metà o un quarto, con due trattini.', 'Lungo: interrotto, linea fine irregolare o a zig-zag.', 'Piccolo: cerchio fine, lettera, scala.', 'Ripetuti: uno o due, poi gli assi.', 'Quote sempre vere.']],
 ['prova', [['Una mezza flangia ha due fori disegnati su metà. Quanti ne ha intera?', 'Quattro, se nessuno sta sull’asse di simmetria: quelli sull’asse non si raddoppiano.'], ['Si può interrompere un tronco di cono molto lungo?', 'Sì con attenzione: i due pezzi hanno diametri diversi al taglio e la pendenza deve restare quella vera.'], ['Dettaglio in scala 5:1 in un disegno in 1:2. Quante volte è più grande della vista principale?', 'Dieci: 5 diviso un mezzo.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
