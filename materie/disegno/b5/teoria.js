/* Teoria del Blocco 5 di Disegno, parte 1 · norme, formati e scale, tipi di linea, riquadro delle iscrizioni. Fonte: slide 5 (DTI_MEC_5), p. 3-42.
   Gli esempi "(costruito)" non vengono dalle slide. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGDIS) return;
var T = g.TEORIA, D = g.PAGDIS, s = T.scritta, C = T.C, K = D.COL;
/* linee del disegno tecnico: g continua grossa, f continua fine, t a tratti, a mista fine, A mista grossa, d mista a due punti */
var TR = { g: ['', 2.6], f: ['', 1.2], t: ['6 3', 1.2], a: ['13 3 2 3', 1.2], A: ['13 3 2 3', 2.8], d: ['13 3 2 3 2 3', 1.2] };
function ln(x1, y1, x2, y2, k, c) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || (k === 'g' ? K[2] : C.tx)) + '" stroke-width="' + TR[k][1] + '"' + (TR[k][0] ? ' stroke-dasharray="' + TR[k][0] + '"' : '') + '/>'; }
function ret(x, y, w, h, k, c) { return ln(x, y, x + w, y, k, c) + ln(x + w, y, x + w, y + h, k, c) + ln(x + w, y + h, x, y + h, k, c) + ln(x, y + h, x, y, k, c); }

function figSigla() {
 return T.svg(330, 172, 'Tre livelli: ISO mondiale, EN europeo, UNI italiano. La norma passa dal primo all’ultimo.', [['ISO', 'mondo', K[1]], ['EN', 'Europa, a cura del CEN', K[2]], ['UNI', 'Italia', K[3]]].map(function (v, i) { var y = 8 + i * 54; return T.riq(20, y, 74, 38, { c: v[2], f: v[2], op: 0.16, r: 6 }) + s(57, y + 25, v[0], { a: 'middle', b: 1 }) + s(112, y + 25, v[1]) + (i < 2 ? T.freccia(57, y + 39, 57, y + 53, C.rv) : ''); }).join(''));
}
function figFormati() {
 var u = 0.232, x = 12, y = 26, r = function (a, b, w, h, t, c) { return D.area([[x + a * u, y + b * u], [x + (a + w) * u, y + b * u], [x + (a + w) * u, y + (b + h) * u], [x + a * u, y + (b + h) * u]], c, 0.12) + s(x + (a + w / 2) * u, y + (b + h / 2) * u + 5, t, { a: 'middle', b: 1 }); };
 return T.svg(330, 230, 'Un foglio A0 diviso in un A1, un A2, un A3 e due A4: ogni formato è la metà del precedente.', r(0, 0, 594, 841, 'A1', K[1]) + r(594, 0, 595, 420, 'A2', K[2]) + r(594, 420, 297, 421, 'A3', K[3]) + r(891, 420, 298, 210, 'A4', C.ok) + r(891, 630, 298, 211, 'A4', C.ok) + s(150, 18, '1189', { a: 'middle' }) + s(293, 128, '841'));
}
function figLinee() {
 return T.svg(330, 226, 'I sei tipi di linea principali, con il numero.', [['01.1', 'f', 'continua fine'], ['01.2', 'g', 'continua grossa'], ['02.1', 't', 'a tratti fine'], ['04.1', 'a', 'mista fine'], ['04.2', 'A', 'mista grossa'], ['05.1', 'd', 'a due punti']].map(function (v, i) { var y = 24 + i * 36; return s(10, y + 5, v[0], { b: 1 }) + ln(54, y, 184, y, v[1], C.tx) + s(198, y + 5, v[2]); }).join(''));
}
function figPrevale() {
 return T.svg(330, 172, 'Blocco con una cava in basso e un foro dall’alto, in vista di fronte: grossa per i contorni, a tratti per il foro, mista per l’asse che sporge.', ln(60, 40, 240, 40, 'g') + ln(60, 40, 60, 160, 'g') + ln(240, 40, 240, 160, 'g') + ln(60, 160, 115, 160, 'g') + ln(185, 160, 240, 160, 'g') + ln(115, 160, 115, 105, 'g') + ln(185, 160, 185, 105, 'g') + ln(115, 105, 185, 105, 'g') + ln(135, 40, 135, 105, 't') + ln(165, 40, 165, 105, 't') + ln(150, 24, 150, 120, 'a') + ln(154, 28, 252, 28, 'f', C.rv) + s(256, 33, 'asse', { c: C.rv }) + ln(168, 72, 252, 72, 'f', C.rv) + s(256, 77, 'nascosta', { c: C.rv }) + ln(188, 135, 252, 135, 'f', C.rv) + s(256, 140, 'in vista', { c: C.rv }));
}
function figCartiglio() {
 return T.svg(330, 226, 'Foglio con squadratura, riquadro delle iscrizioni in basso a destra, elenco delle parti sopra e numeri di posizione sul complessivo.', ret(6, 6, 318, 214, 'f', C.mu) + ret(26, 16, 288, 194, 'g', C.tx) + ret(150, 168, 164, 42, 'g', C.p) + ret(150, 136, 164, 32, 'f', C.s) + s(232, 194, 'zona principale', { a: 'middle', c: C.p }) + s(232, 157, 'elenco delle parti', { a: 'middle', c: C.s })
  + ret(62, 72, 34, 50, 'g') + ret(96, 84, 56, 26, 'g') + ln(48, 97, 166, 97, 'a') + ln(79, 84, 100, 42, 'f') + ln(132, 90, 156, 42, 'f') + s(104, 40, '1', { a: 'middle', b: 1 }) + s(160, 40, '2', { a: 'middle', b: 1 }));
}

SITO.teoria('disegno', 'b5', D.V({
'd5': { filo: 'Finora il problema era geometrico: dove cade un punto. Da qui in poi è di linguaggio. Due persone che non si parlano devono ricavare dallo stesso foglio lo stesso pezzo. Per riuscirci servono regole comuni: su quale foglio, con quali linee, in quale posizione le viste, e quando si può semplificare. Molte sono scelte arbitrarie, come le parole di una lingua; conta usarle tutti allo stesso modo.' },
'd5-1': { domanda: 'Chi decide come si disegna una vite?', pezzi: [
 ['p', 'Il tuo compagno disegna un pezzo a Pisa, un’officina a Stoccarda lo costruisce, nessuno dei due telefona. Funziona solo se ogni linea vuol dire la stessa cosa per tutti e due. Il disegno tecnico è una <b>lingua scritta</b>: ha un alfabeto, le linee, e una grammatica, le norme.'],
 ['p', 'Le slide lo definiscono un linguaggio <b>univoco</b> per trasmettere le informazioni che servono a fabbricare: funzione, forma, dimensioni, lavorazione, materiale.'],
 ['h', 'Codificare: si guadagna e si perde'],
 ['p', 'Il filetto di una vite è un’elica. Disegnarla per bene richiederebbe mezz’ora. Con la convenzione bastano una linea grossa e una fine, e chi legge ricava anche il tipo di filetto. In cambio quel disegno non lo capisce più chiunque: serve conoscere il codice. Più informazione, meno universalità.'],
 ['h', 'Norma e unificazione'],
 ['tab', ['Parola', 'Che cosa fa', 'Esempio'], [['norma', 'fissa una regola perché i prodotti siano intercambiabili', 'come si disegna un filetto'], ['unificazione', 'riduce un prodotto a pochi tipi equivalenti', 'le viti M6, M8, M10']]],
 ['p', 'L’unificazione è una <b>forma</b> di normazione, non un’alternativa. Le slide aggiungono una frase da ricordare: una norma non introduce un’innovazione, <b>prende atto</b> di un’evoluzione già avvenuta. Prima l’industria trova un modo che funziona, poi l’ente lo scrive.'],
 ['h', 'Leggere la sigla'],
 ['fig', figSigla(), 'Il percorso di una norma UNI EN ISO.'],
 ['p', 'Le sigle davanti al numero dicono a quali livelli vale la norma. Si leggono da destra: nata come ISO, adottata in Europa come EN, recepita in Italia come UNI.'],
 ['tab', ['Livello', 'Generale', 'Elettrico'], [['mondo', 'ISO', 'IEC'], ['Europa', 'CEN (norme EN)', 'CENELEC'], ['Italia', 'UNI', 'CEI']]],
 ['p', 'Fuori dall’Italia le più citate sono DIN per la Germania, AFNOR per la Francia, BSI per il Regno Unito, ANSI e ASME per gli Stati Uniti.'],
 ['es', 'smontare una sigla', 'UNI EN ISO 128-2:2021, dalla tabella delle slide.', [
  ['UNI EN ISO', 'vale in Italia, in Europa e nel mondo'],
  ['128', 'principi generali di rappresentazione'],
  ['-2', 'parte 2: le linee'],
  [':2021', 'anno dell’edizione italiana; la ISO è del 2020']],
  'È la norma sui tipi di linea, edizione 2021. La parte 3 riguarda viste, sezioni e tagli.'],
 ['p', 'L’anno conta. Le norme si aggiornano e quelle vecchie vengono sostituite: a p. 15 le slide mostrano che la 128-2 ha preso il posto di cinque o sei norme precedenti. Un libro di dieci anni fa può citare numeri che oggi non valgono più.'],
 ['h', 'Le poche da sapere a memoria'],
 ['tab', ['Argomento', 'Norma'], [['fogli', '5457'], ['scale', '5455'], ['linee', '128-2'], ['viste, sezioni, tagli', '128-3'], ['riquadro delle iscrizioni', '7200'], ['scritte', '3098-1'], ['metodi di proiezione', '5456']]],
 ['h', 'Che cosa si chiede a un disegno'],
 ['p', 'La 128-1 elenca i requisiti. I più pesanti sono tre. <b>Univocità</b>: una sola interpretazione. <b>Completezza</b>: si realizza solo ciò che è indicato, quindi ciò che manca non verrà fatto. <b>In scala</b>, ma le misure non si prendono col righello: si leggono le quote.'],
 ['p', 'Gli altri sono la riproducibilità, l’indipendenza dalla lingua, con i testi solo dove servono, e l’indicazione delle norme usate.'],
 ['slide', 'A p. 7 alcuni nomi per esteso sono imprecisi. ISO è International Organization for Standardization, SAE nasce come Society of Automotive Engineers, l’ente elettrico americano è IEEE e non IEEC. Le sigle ISO e SAE sono giuste.'],
 ['err', 'Dire che UNI, EN e ISO sono tre norme diverse sullo stesso tema. In «UNI EN ISO» la norma è una, riconosciuta a tre livelli.'],
 ['ricorda', ['Linguaggio univoco: forma, funzione, dimensioni, lavorazione, materiale.', 'Codifica: più informazione, meno universalità.', 'Unificazione: pochi tipi intercambiabili.', 'ISO mondo, EN Europa, UNI Italia.', 'La norma registra un’evoluzione, non la inventa.']],
 ['prova', [['Su un disegno manca il diametro di un foro. L’officina può misurarlo sul foglio?', 'No: le dimensioni non si deducono dal disegno. Deve chiedere.'], ['Perché esistono i dadi in poche misure?', 'Per l’unificazione: pochi tipi, prodotti in serie e intercambiabili.'], ['Una norma può essere solo UNI?', 'Sì: per esempio la UNI 3972 sui tratteggi e la UNI 938 sulla piegatura.']]]
] },

'd5-2': { domanda: 'Perché il foglio A4 ha quelle misure così strane?', pezzi: [
 ['p', 'Piega un A4 a metà: ottieni un A5, con la <b>stessa forma</b>, solo più piccolo. Prova con un foglio quadrato: diventa un rettangolo lungo e stretto. I formati A sono fatti apposta perché, dimezzandoli, la forma non cambi mai. Così un disegno si ingrandisce o si riduce da un formato all’altro senza lasciare strisce vuote.'],
 ['h', 'Da dove escono i numeri'],
 ['p', 'Chiama a il lato corto e b quello lungo. Tagliando a metà il lungo, il nuovo foglio ha lati b/2 e a. Perché la forma resti uguale serve b/a = a/(b/2), cioè b² = 2a². Il rapporto è √2. Poi si fissa una grandezza: l’A0 ha area 1 m².'],
 ['fig', figFormati(), 'Un A0 e i suoi sottomultipli. Ogni taglio dimezza il lato lungo.'],
 ['f', 'b = a · √2;  area di An = 1 m² / 2<sup>n</sup>', [['a, b', 'lato corto e lato lungo'], ['n', 'numero del formato: più è grande, più il foglio è piccolo'], ['vale per', 'fogli rifilati, a meno dell’arrotondamento al millimetro']]],
 ['tab', ['Formato', 'Foglio (mm)', 'Zona di disegno'], [['A0', '841 × 1189', '821 × 1159'], ['A1', '594 × 841', '574 × 811'], ['A2', '420 × 594', '400 × 564'], ['A3', '297 × 420', '277 × 390'], ['A4', '210 × 297', '180 × 277']]],
 ['p', 'La zona di disegno è più piccola perché ci sono i margini: 20 mm a sinistra, per la rilegatura, 10 sugli altri lati. Le slide dicono che a sinistra se ne possono usare anche 10.'],
 ['h', 'Piegare'],
 ['p', 'La UNI 938 chiede due cose: da piegato il foglio occupa lo spazio di un <b>A4</b>, e il <b>cartiglio resta in vista</b>. In archivio devi capire che disegno è senza aprirlo.'],
 ['h', 'La scala'],
 ['p', 'È quanto misura sul foglio diviso quanto misura davvero, scritta come rapporto. Primo numero il disegno, secondo il pezzo.'],
 ['f', 'scala = disegno : pezzo', [['1:5', 'riduzione: 1 mm sul foglio sono 5 veri'], ['5:1', 'ingrandimento: 5 mm sul foglio sono 1 vero'], ['quota', 'sempre la misura vera, qualunque sia la scala']]],
 ['p', 'Quelle raccomandate usano solo 1, 2, 5 e i multipli per 10: da 50:1 fino a 1:10000. Le intermedie sono ammesse in casi eccezionali.'],
 ['p', 'La scala agisce sulle <b>lunghezze</b>. In 1:2 un rettangolo occupa un quarto dell’area. Gli angoli invece non cambiano: 30° restano 30° in ogni scala.'],
 ['es', 'che foglio e che scala (costruito)', 'Pezzo largo 360, profondo 220, alto 140 mm. Tre viste a 20 mm l’una dall’altra.', [
  ['360/2 = 180', 'in scala 1:2: larghezza sul foglio; profondità 110, altezza 70'],
  ['180 + 20 + 110 = 310', 'ingombro in orizzontale: vista di fronte più quella di fianco'],
  ['70 + 20 + 110 = 200', 'ingombro in verticale: vista di fronte più quella dall’alto'],
  ['390 − 310 = 80', 'spazio che avanza in orizzontale su un A3'],
  ['277 − 200 = 77', 'spazio che avanza in verticale']],
  'Va bene un A3 in scala 1:2. Restano circa 80 mm in ogni direzione per quote e cartiglio.'],
 ['p', 'In scala 1:1 servirebbero 600 mm: foglio A1. In 1:5 le viste starebbero in un A4, ma con dettagli troppo piccoli. La regola delle slide è questa: abbastanza grande da leggersi bene, e i particolari minuscoli si ridisegnano a parte in scala maggiore.'],
 ['idea', 'Fai questi due conti prima di tirare la prima linea. È lo stesso ragionamento dell’ingombro nell’assonometria, e ti evita di ricominciare a metà tavola.'],
 ['err', 'Scrivere la quota ridotta. In 1:2 uno spigolo da 360 si disegna lungo 180, ma sopra si scrive 360.'],
 ['ricorda', ['Rapporto fra i lati √2, A0 da 1 m².', 'Dimezza il lato lungo per il formato successivo.', 'Margini: 20 a sinistra, 10 gli altri.', 'Piegato: A4 con cartiglio in vista.', 'Scala: disegno diviso pezzo; quote vere.']],
 ['prova', [['Quanti A3 stanno in un A1?', 'Quattro: ogni passo raddoppia.'], ['In scala 2:1 un foro ha diametro 24 mm sul foglio. Quanto è vero?', '12 mm.'], ['Fotocopiando da A3 ad A4 che fattore si usa?', 'Circa 0,71, cioè 1/√2: l’area si dimezza.']]]
] },

'd5-3': { domanda: 'Che cosa dice una linea prima ancora della sua forma?', pezzi: [
 ['p', 'A p. 24 le slide mostrano una biella disegnata tutta con lo stesso tratto e chiedono se è chiara. Non lo è: non capisci se quel cerchio è un foro, una circonferenza di riferimento o uno smusso. Nella pagina dopo c’è lo stesso disegno con le linee giuste e si legge subito. Il tipo di linea risponde alla domanda «<b>che cosa sei?</b>».'],
 ['fig', figLinee(), 'I sei tipi da riconoscere a colpo d’occhio.'],
 ['tab', ['Numero', 'Si usa per'], [['01.1 continua fine', 'misure, riferimenti, tratteggi, fondo dei filetti, spigoli fittizi, interruzioni'], ['01.2 continua grossa', 'contorni e spigoli in vista, creste dei filetti'], ['02.1 a tratti fine', 'contorni e spigoli nascosti'], ['04.1 mista fine', 'assi, simmetrie, circonferenze primitive'], ['04.2 mista grossa', 'posizione dei piani di sezione, zone da trattare'], ['05.1 a due punti', 'pezzi adiacenti, posizioni limite, ciò che sta davanti al piano di sezione']]],
 ['h', 'Il numero si legge'],
 ['p', 'Le prime due cifre dicono il <b>disegno</b> del tratto: 01 continua, 02 a tratti, 04 tratto e punto, 05 tratto e due punti. La cifra dopo il punto dice lo <b>spessore</b>: 1 fine, 2 grossa. Quindi 02.2 è a tratti grossa, e segnala superfici da trattare.'],
 ['p', 'C’è una logica dietro. Grosso è il pezzo, o una cosa che deve saltare all’occhio. Fine è tutto ciò che <b>parla</b> del pezzo ma non è materiale: misure, assi, tratteggi. Misto è ciò che non esiste fisicamente, come un asse.'],
 ['h', 'Gli spessori'],
 ['f', 'grossa : fine = 2 : 1', [['gruppi', '0,25 e 0,13; 0,35 e 0,18; 0,5 e 0,25; 0,7 e 0,35'], ['scelta', 'secondo tipo, grandezza e scala del disegno'], ['vale per', 'tutto il foglio: un solo gruppo per disegno']]],
 ['p', 'A mano: una matita morbida e premuta per le grosse, una dura e leggera per le fini. Non serve misurare, serve che la <b>differenza si veda</b>.'],
 ['h', 'Quando due linee cadono nello stesso posto'],
 ['p', 'Può capitare che un asse coincida con uno spigolo. Non si disegnano tutte e due. Si traccia quella che viene prima in quest’ordine:'],
 ['passi', 'Chi prevale', [['contorni e spigoli in vista', '01.2'], ['contorni e spigoli nascosti', '02.1'], ['tracce dei piani di sezione', '04.1 e 04.2'], ['assi e linee di simmetria', '04.1'], ['linee di riferimento', '01.1']]],
 ['p', 'Il senso è: prima ciò che è materiale, poi ciò che lo descrive. La linea che perde però non sparisce dal disegno: ricompare dove la prima finisce. L’asse, per esempio, spunta oltre il contorno.'],
 ['fig', figPrevale(), 'Tre linee, tre informazioni. L’asse sporge dal contorno.'],
 ['es', 'le linee di un blocco forato', 'Il blocco della figura: cava larga in basso, foro più stretto che scende dall’alto fino alla cava. Gruppo 0,5.', [
  ['0,5', 'contorno e cava: sono in vista, continua grossa 01.2'],
  ['0,5/2 = 0,25', 'pareti del foro: nascoste, a tratti fine 02.1'],
  ['0,25', 'asse del foro: mista fine 04.1'],
  ['dentro il blocco', 'l’asse passa fra le due linee a tratti e non coincide con niente: si vede tutto'],
  ['fuori dal blocco', 'sporge di qualche millimetro sopra la faccia, e in basso dentro la cava']],
  'Tre spessori e tratti diversi sul foglio: chi legge sa già che cosa è pieno e che cosa è vuoto.'],
 ['p', 'Un’altra regola pratica: le linee a tratti e miste devono <b>incontrare</b> le altre con un tratto, non con uno spazio vuoto. E due assi si incrociano sui tratti lunghi, così il centro è segnato bene.'],
 ['int', 'Attenzione alla parola «tratteggio». Nel disegno indica il riempimento a righe parallele delle zone tagliate, che si fa con la continua fine. La linea degli spigoli nascosti si chiama «a tratti».'],
 ['err', 'Fermare l’asse sul contorno, o disegnarlo continuo. Deve sporgere un poco ed essere misto, altrimenti si legge come uno spigolo.'],
 ['ricorda', ['01 continua, 02 a tratti, 04 un punto, 05 due punti; .1 fine, .2 grossa.', 'Spessori in rapporto 2 a 1.', 'In vista, nascoste, tracce, assi, riferimenti.', 'Grossa: materiale. Fine: informazioni.', '05.1: pezzi vicini e posizioni limite.']],
 ['prova', [['Una leva può ruotare di 30°. Come mostri la seconda posizione?', 'Con la linea 05.1, mista fine a due punti.'], ['Come si chiama la linea a tratti e punto grossa agli estremi di una traccia di sezione?', 'La 04.2, mista grossa.'], ['Perché il fondo di un filetto è fine e la cresta grossa?', 'La cresta è il contorno esterno in vista della vite; il fondo è una convenzione che indica la profondità.']]]
] },

'd5-4': { domanda: 'Da dove si comincia a leggere un disegno?', pezzi: [
 ['p', 'Dal fondo, in basso a destra. Prima di guardare le viste ti serve sapere che pezzo è, in che scala, con quale metodo di proiezione. Senza queste tre cose rischi di leggere un disegno specchiato o grande la metà. È la carta d’identità del foglio: si chiama <b>riquadro delle iscrizioni</b>, o cartiglio.'],
 ['h', 'Dove sta e quanto è largo'],
 ['p', 'La UNI EN ISO 7200 fissa solo la <b>larghezza</b>, quella della zona di disegno di un A4. È la ragione per cui un foglio grande, piegato, lo lascia in vista per intero. L’altezza è libera.'],
 ['es', 'la larghezza del cartiglio', 'Foglio A4 largo 210 mm, margine destro 10 mm. Tre margini sinistri diversi.', [
  ['210 − 10 − 10 = 190', 'margine sinistro di 10 mm: il primo valore delle slide'],
  ['210 − 25 − 10 = 175', 'margine di 25 mm: il secondo valore'],
  ['210 − 20 − 10 = 180', 'margine di 20 mm, quello della tabella dei formati']],
  'La larghezza non è un numero da imparare: è 210 meno i due margini.'],
 ['slide', 'P. 39 dà 190 e 175 mm, cioè margini di 10 e 25. La tabella di p. 20 invece usa 20 mm, da cui 180. Le due pagine vengono da edizioni diverse. In una domanda a risposta chiusa segui il margine scritto nel testo.'],
 ['fig', figCartiglio(), 'Un complessivo: cartiglio in basso, elenco delle parti sopra, numeri di posizione fuori dal disegno.'],
 ['h', 'Che cosa c’è scritto'],
 ['tab', ['Zona principale, in basso', 'Zona aggiuntiva'], [['numero del disegno', 'modifiche e sostituzioni'], ['titolo, cioè il nome del pezzo', 'materiale o componenti'], ['ragione sociale', 'altre informazioni'], ['metodo di proiezione e scala', '–'], ['quote senza indicazione di tolleranza', '–'], ['responsabilità e controllo', '–']]],
 ['p', 'Due voci meritano una spiegazione. Le <b>quote senza indicazione di tolleranza</b>: nessun pezzo viene esattamente come da disegno, e scrivere lo scarto ammesso su ogni quota sarebbe un caos. Allora si indica una volta sola una regola generale. Il <b>metodo di proiezione</b>: è il simbolo con il tronco di cono, e dice se le viste sono disposte all’europea o all’americana.'],
 ['p', 'La norma distingue campi obbligatori e facoltativi. Obbligatori sono il proprietario legale, il numero di identificazione, la data di edizione e il numero del foglio. L’indice di revisione e il codice della lingua sono facoltativi.'],
 ['h', 'Particolare e complessivo'],
 ['p', 'Il disegno di <b>particolare</b> descrive un pezzo solo, con tutto quello che serve a costruirlo: quote, tolleranze, materiale. Il <b>complessivo</b> mostra i pezzi montati e spiega come stanno insieme. Non serve a fabbricare, quindi di solito non riporta tutte le quote.'],
 ['tab', ['', 'Particolare', 'Complessivo'], [['mostra', 'un pezzo', 'l’insieme montato'], ['quote', 'tutte', 'poche: ingombri, accoppiamenti'], ['cartiglio', 'con il materiale', 'con l’elenco delle parti'], ['numeri di posizione', 'no', 'sì']]],
 ['h', 'I numeri di posizione'],
 ['p', 'Ogni parte riceve un numero, collegato con una linea di richiamo fine. Lo stesso numero sta nell’elenco, con nome, quantità e materiale. L’elenco cresce verso l’<b>alto</b>, sopra il cartiglio: così, se dimentichi un pezzo, c’è spazio per aggiungerlo.'],
 ['p', 'L’ordine non è a caso. Le slide indicano tre criteri: ordine di montaggio, importanza delle parti, altro criterio logico. Pezzi uguali hanno <b>lo stesso numero</b>: quattro viti identiche sono una riga sola, con quantità 4.'],
 ['passi', 'Numerare un complessivo', [['conta i pezzi diversi', 'quelli uguali una volta sola'], ['scegli l’ordine', 'per esempio quello di montaggio'], ['richiami', 'fini, non paralleli al tratteggio, che non si incrocino'], ['numeri allineati', 'in file orizzontali o verticali, fuori dalle viste'], ['elenco', 'una riga per numero']]],
 ['p', 'Una linea di richiamo che finisce su una superficie termina con un punto; se finisce sul contorno, con una freccia. È un dettaglio che si vede a p. 42 e nelle tavole.'],
 ['idea', 'Il cartiglio decide anche come sta il foglio. È sempre in basso a destra rispetto a chi legge: se lo trovi di traverso, gira il foglio. I formati si possono usare sia in orizzontale sia in verticale.'],
 ['err', 'Dimenticare la scala o il simbolo di proiezione perché «si capisce». Con un pezzo quasi simmetrico, primo e terzo diedro danno viste scambiate e il pezzo viene costruito al contrario.'],
 ['ricorda', ['In basso a destra, largo 210 meno i margini.', 'Principale: numero, titolo, scala, metodo, tolleranze generali, firme.', 'Aggiuntiva: modifiche, materiale.', 'Particolare per costruire, complessivo per montare.', 'Un numero per ogni pezzo diverso.']],
 ['prova', [['Un riduttore ha 6 viti uguali e 2 spine uguali. Quante righe occupano nell’elenco?', 'Due: una per le viti con quantità 6, una per le spine con quantità 2.'], ['Dove guardi per sapere se una quota senza scarti è precisa?', 'Nel cartiglio, alla voce sulle quote senza indicazione di tolleranza.'], ['Perché la larghezza del cartiglio è fissata e l’altezza no?', 'Deve stare nell’A4 piegato in larghezza; quanto è alto dipende dalle informazioni.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
