/* Teoria del Blocco 6 · dispensa 20 (elettrochimica), 38 slide della prof; la d20-5 (Faraday) è un’integrazione.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d20_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function bicchiere(x, c) { return T.riq(x + 1, 112, 98, 67, { f: c, op: 0.16, r: 0 }) + '<path d="M' + x + ' 96V180H' + (x + 100) + 'V96" fill="none" stroke="var(--tx)" stroke-width="2"/>'; }
function figDaniell() {
 var h = bicchiere(30, C.mu) + bicchiere(210, C.p) + T.riq(52, 62, 16, 100, { f: C.mu, r: 1 }) + T.riq(272, 62, 16, 100, { f: C.rv, r: 1 });
 h += '<path d="M60 62V30H280V62" fill="none" stroke="var(--s)" stroke-width="2"/>' + T.freccia(150, 30, 182, 30, C.s) + s(168, 20, 'e⁻ nel filo', { a: 'middle', b: 1, c: C.s });
 h += '<path d="M104 150V84H236V150" fill="none" stroke="var(--tx)" stroke-width="12" opacity="0.35"/>' + s(170, 110, 'ponte', { a: 'middle', g: 13 });
 h += T.freccia(150, 88, 122, 88, C.d) + T.freccia(190, 88, 218, 88, C.p) + s(146, 74, 'anioni', { a: 'end', g: 13, c: C.d }) + s(194, 74, 'cationi', { g: 13, c: C.p });
 h += s(46, 82, 'Zn', { a: 'end', b: 1 }) + s(294, 82, 'Cu', { b: 1 }) + s(76, 142, 'Zn²⁺', { g: 13 }) + s(254, 142, 'Cu²⁺', { a: 'middle', g: 13 });
 h += s(80, 200, 'ANODO (−)', { a: 'middle', b: 1 }) + s(80, 218, 'si ossida', { a: 'middle', g: 13 }) + s(260, 200, 'CATODO (+)', { a: 'middle', b: 1 }) + s(260, 218, 'si riduce', { a: 'middle', g: 13 });
 return T.svg(340, 228, 'Pila Daniell: zinco nell’anodo a sinistra, rame nel catodo a destra, elettroni nel filo verso il rame, ponte salino con anioni verso l’anodo e cationi verso il catodo', h);
}
function figScalaE() {
 var Y = function (v) { return 142 - v * 37; }, h = T.freccia(120, 268, 120, 12, C.tx) + s(130, 17, 'E° (V)', { g: 13 });
 [[2.87, 'F₂/F⁻'], [1.36, 'Cl₂/Cl⁻'], [0.80, 'Ag⁺/Ag'], [0.34, 'Cu²⁺/Cu'], [0, 'H⁺/H₂'], [-0.76, 'Zn²⁺/Zn'], [-1.66, 'Al³⁺/Al'], [-3.05, 'Li⁺/Li']].forEach(function (z) {
  var k = z[1] === 'Zn²⁺/Zn' ? C.d : z[1] === 'Cu²⁺/Cu' ? C.p : C.tx;
  h += T.linea(114, Y(z[0]), 126, Y(z[0]), k, 0, 2) + s(108, Y(z[0]) + 5, (z[0] > 0 ? '+' : z[0] < 0 ? '−' : '') + String(Math.abs(z[0]).toFixed(z[0] ? 2 : 0)).replace('.', ','), { a: 'end', g: 13, c: k }) + s(134, Y(z[0]) + 5, z[1], { g: 13, c: k });
 });
 h += T.linea(206, Y(0.34), 206, Y(-0.76), C.s, 0, 2) + T.linea(200, Y(0.34), 212, Y(0.34), C.s) + T.linea(200, Y(-0.76), 212, Y(-0.76), C.s) + s(218, 155, '1,10 V', { b: 1, c: C.s });
 h += s(330, 40, 'ossidanti forti', { a: 'end', g: 13 }) + s(330, 259, 'riducenti forti', { a: 'end', g: 13 });
 return T.svg(336, 276, 'Scala dei potenziali standard dal fluoro, più 2,87 volt, al litio, meno 3,05; fra rame e zinco ci sono 1,10 volt', h);
}
function figTriangolo() {
 var N = function (x, y, t, c) { return T.riq(x - 42, y - 20, 84, 38, { c: c }) + s(x, y + 5, t, { a: 'middle', b: 1, c: c }); };
 var h = T.linea(150, 58, 86, 126, C.mu) + T.linea(190, 58, 254, 126, C.mu) + T.linea(108, 146, 232, 146, C.mu);
 h += N(170, 36, 'ΔG°', C.s) + N(66, 146, 'E°_{cella}', C.p) + N(274, 146, 'K', C.d);
 h += s(106, 90, '−nFE°', { a: 'end', g: 13 }) + s(234, 90, '−RT ln K', { g: 13 }) + s(170, 184, 'nE° = 0,0592 · log K', { a: 'middle', g: 13 });
 return T.svg(340, 196, 'Triangolo: ΔG standard, potenziale standard e costante K sono collegati a due a due', h);
}
function figElettrolisi() {
 var h = '<path d="M80 86V176H260V86" fill="none" stroke="var(--tx)" stroke-width="2"/>' + T.riq(81, 104, 178, 71, { f: C.p, op: 0.14, r: 0 }) + T.riq(110, 66, 14, 92, { f: C.mu, r: 1 }) + T.riq(216, 66, 14, 92, { f: C.mu, r: 1 });
 h += '<path d="M117 66V30H146M194 30H223V66" fill="none" stroke="var(--s)" stroke-width="2"/>' + T.riq(146, 14, 48, 32, { c: C.s }) + s(170, 35, '+  −', { a: 'middle', b: 1, c: C.s }) + T.freccia(117, 60, 117, 38, C.s) + T.freccia(223, 38, 223, 60, C.s) + s(106, 52, 'e⁻', { a: 'end', c: C.s }) + s(234, 52, 'e⁻', { c: C.s });
 h += T.freccia(150, 128, 130, 128, C.d) + T.freccia(188, 128, 210, 128, C.p) + s(146, 150, 'anioni', { a: 'middle', g: 13, c: C.d }) + s(192, 150, 'cationi', { a: 'middle', g: 13, c: C.p });
 h += s(74, 118, 'ANODO (+)', { a: 'end', b: 1, g: 12.5 }) + s(74, 136, 'ossida', { a: 'end', g: 13 }) + s(266, 118, 'CAT. (−)', { b: 1, g: 12.5 }) + s(266, 136, 'riduce', { g: 13 });
 return T.svg(340, 186, 'Cella elettrolitica: il generatore toglie elettroni all’anodo, che è positivo, e li spinge al catodo, che è negativo', h);
}

SITO.teoria('chimica', 'b6', {
'd20': { filo: 'Una redox (blocco 3) è uno scambio di elettroni. Se costringi quegli elettroni a passare da un <b>filo</b>, hai corrente: è una pila. Il voltaggio non è una grandezza nuova: è il ΔG della dispensa 16 diviso per la carica. E quando la pila è scarica vuol dire che la reazione è arrivata all’equilibrio della 17. Qui si chiude il giro.' },

'd20-1': { domanda: 'Se butti lo zinco nel solfato di rame non ottieni corrente. Che cosa cambia se lo separi?', pezzi: [
 ['h', 'Stessa reazione, strada obbligata'],
 ['p', 'Zn + Cu²⁺ → Zn²⁺ + Cu è spontanea. In un solo bicchiere gli elettroni saltano direttamente dallo zinco al rame, e tutta l’energia diventa <b>calore</b>. Se metti lo zinco da una parte e il rame dall’altra, collegati solo da un filo, gli elettroni devono passare dal filo. E mentre passano possono accendere una lampadina.'],
 ['fig', figDaniell(), 'La pila Daniell. Fuori girano gli <b>elettroni</b>, dentro girano gli <b>ioni</b>: il circuito si chiude così.'],
 ['tab', ['', 'Anodo', 'Catodo'], [['avviene', 'ossidazione', 'riduzione'], ['nella Daniell', 'Zn → Zn²⁺ + 2e⁻', 'Cu²⁺ + 2e⁻ → Cu'], ['segno nella pila', '−', '+'], ['la barretta', 'si consuma', 'si ingrossa']]],
 ['idea', 'Vocale con vocale: <b>a</b>nodo–<b>o</b>ssidazione. Consonante con consonante: <b>c</b>atodo–<b>r</b>iduzione. Questo vale sempre. I segni no: nell’elettrolisi si scambiano (d20-5).'],
 ['p', 'Perché l’anodo è il polo negativo? Perché lo zinco, ossidandosi, <b>lascia</b> lì i suoi elettroni. È il posto dove abbondano, e da lì partono.'],
 ['h', 'A che serve il ponte salino'],
 ['p', 'Senza, la pila si blocca quasi subito. A sinistra nascono Zn²⁺: la soluzione diventa positiva e <b>trattiene</b> gli elettroni. A destra spariscono Cu²⁺: resta negativa e li <b>respinge</b>. Dopo un attimo nessuno si muove più.'],
 ['p', 'Il ponte salino è un tubo con un sale molto solubile che non reagisce (KCl, KNO₃). Manda <b>anioni all’anodo</b> e <b>cationi al catodo</b>, e le due soluzioni restano neutre. Un setto poroso fa lo stesso lavoro.'],
 ['err', 'Dire che nel ponte salino passano elettroni. Gli elettroni passano <b>solo nel filo</b>. In soluzione si muovono ioni.'],
 ['h', 'Come si scrive'],
 ['f', '(−) Zn | Zn²⁺ || Cu²⁺ | Cu (+)', [['|', 'confine fra due fasi (metallo e soluzione)'], ['||', 'ponte salino'], ['ordine', 'anodo a sinistra, catodo a destra: gli elettroni vanno da sinistra a destra']]],
 ['p', 'Se nessuna delle specie è un metallo solido (per esempio Fe³⁺/Fe²⁺, o un gas) serve un <b>elettrodo inerte</b>, di solito platino: non reagisce, porta solo gli elettroni. Le specie nella stessa soluzione si separano con la virgola: Fe²⁺, Fe³⁺ | Pt.'],
 ['es', 'leggere una notazione', 'Cu | Cu²⁺ || Ag⁺ | Ag. Scrivi le semireazioni e la reazione totale.', [
  '<b>A sinistra, anodo.</b> Cu → Cu²⁺ + 2e⁻.',
  '<b>A destra, catodo.</b> Ag⁺ + e⁻ → Ag.',
  '<b>Pareggio gli elettroni.</b> La seconda va presa due volte.'],
  'Cu + 2Ag⁺ → Cu²⁺ + 2Ag, con n = 2 elettroni scambiati.'],
 ['slide', 'Nella slide 24 la pila idrogeno–rame è scritta H⁺ | H₂ || Cu | Cu²⁺. Con la regola della slide 15 l’ordine è Pt | H₂ | H⁺ || Cu²⁺ | Cu: gli ioni stanno vicino al ponte, gli elettrodi all’esterno.'],
 ['err', 'Assegnare anodo e catodo guardando il disegno (sinistra o destra). Decide <b>chi si ossida</b>. Nella notazione poi lo scrivi a sinistra.'],
 ['ricorda', ['Perché servono due semicelle separate.', 'Anodo e catodo: reazione, segno, che cosa succede alla barretta.', 'Dove vanno anioni e cationi del ponte salino, e perché.', 'La notazione, con il significato delle barre.']],
 ['prova', [
  ['Togli il ponte salino: che succede alla corrente?', 'Si ferma quasi subito, perché le due soluzioni si caricano.'],
  ['La barretta di rame pesa di più o di meno dopo un’ora?', 'Di più: Cu²⁺ si deposita come rame metallico.'],
  ['Gli elettroni vanno verso il + o verso il −?', 'Verso il +: dall’anodo al catodo.']]]
] },

'd20-2': { domanda: 'Hai due metalli qualsiasi. Come sai quanti volt fa la pila, senza costruirla?', pezzi: [
 ['h', 'Una classifica di chi vuole gli elettroni'],
 ['p', 'Una pila è un tiro alla fune: due coppie si contendono gli elettroni e vince quella che li vuole di più. Il <b>potenziale di riduzione</b> E° misura quanto una coppia «tira». Il voltaggio della pila è la <b>differenza</b> fra le due forze.'],
 ['p', 'Una forza da sola non si può misurare: il voltmetro vuole due fili. Quindi si è scelto uno zero, come il livello del mare: l’<b>elettrodo standard a idrogeno</b>, 2H⁺ (1 M) + 2e⁻ → H₂ (1 atm) su platino, con E° = 0 per definizione. Tutti gli altri sono misurati contro di lui, a 25 °C, 1 M e 1 atm.'],
 ['fig', figScalaE(), 'Valori della slide 25. In alto chi strappa gli elettroni, in basso chi li regala. La Daniell è la distanza fra rame e zinco.'],
 ['ul', ['E° <b>alto</b>: la specie di sinistra (F₂, Cl₂, Ag⁺) è un buon <b>ossidante</b>.', 'E° <b>basso</b>: la specie di destra (Li, Al, Zn) è un buon <b>riducente</b>.']],
 ['h', 'Il voltaggio'],
 ['f', 'E°_{cella} = E°_{catodo} − E°_{anodo}', [['E°_{catodo}', 'potenziale di <b>riduzione</b> della coppia più alta'], ['E°_{anodo}', 'potenziale di <b>riduzione</b> della coppia più bassa, letto dalla tabella così com’è']]],
 ['p', 'Se viene positivo, la reazione scritta è spontanea in condizioni standard. Se viene negativo, è spontanea quella inversa.'],
 ['es', 'slide 27–28', 'Calcola E° per Daniell, per la pila Zn/Ba (E° del bario −2,90 V) e per la pila Cu/Ag.', [
  '<b>Daniell.</b> Catodo Cu: 0,34 − (−0,76) = 1,10 V.',
  '<b>Zn e Ba.</b> Il più alto è lo zinco: catodo. −0,76 − (−2,90) = 2,14 V.',
  '<b>Cu e Ag.</b> Catodo Ag: 0,80 − 0,34 = 0,46 V.'],
  '1,10 V; 2,14 V; 0,46 V. Nota: lo zinco è anodo con il rame e catodo con il bario. Dipende dal compagno.'],
 ['err', 'Moltiplicare E° per i coefficienti. In Cu + 2Ag⁺ l’argento va preso due volte, ma il suo E° resta <b>0,80 V</b>. Il voltaggio è energia <b>per carica</b>: raddoppi gli elettroni, raddoppi l’energia, il rapporto non cambia.'],
 ['err', 'Cambiare segno all’anodo e poi sottrarlo lo stesso. O usi catodo meno anodo con i valori di tabella, o giri l’anodo e <b>sommi</b>. Tutte e due insieme no.'],
 ['h', 'Prevedere se reagiscono'],
 ['p', 'Regola unica: l’ossidante di una coppia attacca il riducente di una coppia <b>più in basso</b>. Un acido forte (H⁺, E° = 0) scioglie i metalli con E° negativo, come ferro e zinco, liberando H₂. Non scioglie rame, argento e oro, che stanno sopra.'],
 ['es', 'slide 30', 'Sono spontanee in condizioni standard? a) Cu + 2H⁺ → Cu²⁺ + H₂; b) Cl₂ + 2I⁻ → 2Cl⁻ + I₂ (E° di I₂/I⁻ 0,54 V).', [
  '<b>a)</b> Si riduce H⁺, si ossida Cu: 0 − 0,34 = −0,34 V.',
  '<b>b)</b> Si riduce Cl₂, si ossida I⁻: 1,36 − 0,54 = 0,82 V.'],
  'a) no; b) sì.'],
 ['slide', 'Alcuni valori cambiano da una slide all’altra: Fe³⁺/Fe²⁺ 0,77 e 0,80; Fe²⁺/Fe −0,44 e −0,41; Ni²⁺/Ni −0,28 e −0,25; MnO₄⁻/MnO₂ 0,59 e 0,60. Vengono da tabelle diverse. In un esercizio usa sempre quello scritto nel testo.'],
 ['int', 'E° positivo dice che la reazione <b>può</b> andare, non quanto è veloce. L’alluminio (−1,66 V) dovrebbe corrodersi in un attimo, eppure ci facciamo le finestre: si copre da solo di un ossido sottile che lo protegge.'],
 ['ricorda', ['Che cosa misura E° e perché serve uno zero.', 'La formula di E°_{cella}, e come scegli il catodo.', 'Perché E° non si moltiplica.', 'Quali metalli attacca un acido forte.']],
 ['prova', [
  ['Tra Al (−1,66) e Fe (−0,44), chi fa da anodo?', 'L’alluminio, che è più in basso. E° = −0,44 − (−1,66) = 1,22 V.'],
  ['Chi è l’ossidante più forte: Ag⁺ o Cu²⁺?', 'Ag⁺: 0,80 contro 0,34.'],
  ['Metti un chiodo di ferro in CuSO₄: che succede?', 'Il ferro si scioglie e il rame si deposita sul chiodo: 0,34 − (−0,44) = 0,78 V, spontanea.']]]
] },

'd20-3': { domanda: 'La stilo fa 1,5 V, sia piccola che grande. Allora che cosa cambia?', pezzi: [
 ['h', 'Volt, coulomb, joule'],
 ['p', 'Il voltaggio è l’energia che ogni carica porta con sé: <b>1 V = 1 J/C</b>. È come l’altezza di una cascata. Una batteria grande ha la stessa altezza, ma <b>più acqua</b>: più moli di reagenti, più elettroni, più energia totale.'],
 ['p', 'Quindi: energia = carica · voltaggio. E la carica si conta in moli di elettroni.'],
 ['f', 'ΔG = −n · F · E_{cella}', [['n', 'moli di elettroni scambiati nella reazione <b>come l’hai scritta</b>'], ['F', 'costante di Faraday, 96485 C/mol: la carica di una mole di elettroni'], ['E_{cella}', 'in volt; il risultato viene in joule']]],
 ['p', 'Il ΔG è il lavoro massimo che si può ricavare (dispensa 16). Qui diventa lavoro elettrico. Il <b>meno</b> traduce i due linguaggi: spontanea vuol dire ΔG negativo per il chimico ed E positivo per l’elettricista.'],
 ['passi', 'Perché il lavoro elettrico è proprio ΔG (slide 31)', [
  ['ΔU = q + w_{el} − PΔV', 'il lavoro è in parte elettrico, in parte di volume'],
  ['ΔH = q + w_{el}', 'aggiungo PΔV, a pressione costante: si cancella'],
  ['ΔG = q + w_{el} − TΔS', 'tolgo TΔS, a temperatura costante'],
  ['ΔG = w_{el}', 'se è reversibile q = TΔS, e si cancella anche quello']]],
 ['tab', ['', 'ΔG', 'E_{cella}', 'Lavoro'], [['pila', '−', '+', 'lo fa lei'], ['pila scarica', '0', '0', 'nessuno'], ['elettrolisi', '+', '−', 'lo fai tu']]],
 ['es', 'slide 33–34', 'ΔG° della Daniell, E° = 1,10 V.', [
  '<b>n.</b> Zn → Zn²⁺ + 2e⁻: n = 2.',
  '<b>Formula.</b> −2 · 96485 · 1,10 = −2,12 · 10⁵ J.'],
  'ΔG° = −212 kJ per mole di zinco. In un bicchiere solo sarebbero diventati calore.'],
 ['h', 'Il triangolo'],
 ['fig', figTriangolo(), 'Tre modi di dire la stessa cosa. Ne conosci uno, trovi gli altri due.'],
 ['tab', ['Se', 'ΔG°', 'E°', 'K'], [['favorita', 'negativo', 'positivo', '> 1'], ['alla pari', '0', '0', '1'], ['sfavorita', 'positivo', 'negativo', '< 1']]],
 ['int', 'ΔG° si <b>somma</b> come in Hess, E° no. Esempio: Fe³⁺ + 3e⁻ → Fe si ottiene da Fe³⁺ → Fe²⁺ (0,77 V, 1 elettrone) e Fe²⁺ → Fe (−0,44 V, 2 elettroni). Sommo n · E°: 1 · 0,77 + 2 · (−0,44) = −0,11; poi divido per 3 elettroni: E° = −0,04 V. Sommare direttamente 0,77 e −0,44 darebbe 0,33: sbagliato.'],
 ['es', 'quanta energia davvero', 'Quanta energia può dare al massimo una Daniell che consuma 6,54 g di zinco (M = 65,4 g/mol) in condizioni standard?', [
  '<b>Moli.</b> 6,54/65,4 = 0,100 mol di zinco.',
  '<b>Energia.</b> 0,100 · 212 = 21,2 kJ.'],
  '21,2 kJ, cioè circa 5,9 Wh. Con il doppio di zinco viene il doppio, ma i volt restano 1,10.'],
 ['err', 'Usare n sbagliato. È il numero di elettroni che <b>si semplificano</b> sommando le semireazioni. In Cu + 2Ag⁺ → Cu²⁺ + 2Ag è 2, non 1 e non 3.'],
 ['err', 'Lasciare il risultato in J quando il resto è in kJ. −nFE dà <b>joule</b>.'],
 ['err', 'Dire che raddoppiando la reazione raddoppia E. Raddoppiano n e ΔG; E resta uguale.'],
 ['ricorda', ['Che cos’è un volt, a parole.', 'ΔG = −nFE e il significato del segno.', 'Come si trova n.', 'I tre segni (ΔG°, E°, K) in una reazione favorita.']],
 ['prova', [
  ['Pila Cu/Ag, E° 0,46 V, n = 2: ΔG°?', '−2 · 96485 · 0,46 = −88766 J, circa −89 kJ.'],
  ['ΔG° = +50 kJ: che segno ha E°?', 'Negativo: per farla avvenire serve un generatore.'],
  ['Due pile uguali in serie: che cosa raddoppia?', 'Il voltaggio. Ogni elettrone fa due salti invece di uno.']]]
] },

'd20-4': { domanda: 'Perché una pila si scarica?', pezzi: [
 ['h', 'Perché Q sale'],
 ['p', 'E° vale con tutto a 1 M. Ma appena la pila lavora, i reagenti calano e i prodotti crescono: Q aumenta, la spinta diminuisce. Quando Q arriva a K la spinta è zero. <b>Pila scarica = equilibrio raggiunto</b>.'],
 ['passi', 'Da ΔG a Nernst (slide 35)', [
  ['ΔG = ΔG° + RT · ln Q', 'dispensa 17'],
  ['−nFE = −nFE° + RT · ln Q', 'sostituisco ΔG = −nFE da tutte e due le parti'],
  ['E = E° − ' + fr('RT', 'nF') + ' · ln Q', 'divido per −nF']]],
 ['f', 'E = E° − ' + fr('0,0592', 'n') + ' · log Q', [['0,0592', 'in volt, <b>solo a 25 °C</b>: è RT/F per 2,303'], ['log', 'in base 10'], ['Q', 'prodotti su reagenti; solidi e liquidi puri valgono 1']]],
 ['fig', T.grafico({ alt: 'Voltaggio della Daniell in funzione del logaritmo di Q: retta che parte da circa 1,2 e arriva a zero per log Q circa 37.', x: [-5, 42, 'log Q'], y: [0, 1.4, 'E (V)'], tx: [[0, '0'], [20, '20'], [37.16, '37']], ty: [[0.5, '0,5'], [1.1, '1,10']], curve: [{ f: function (x) { return 1.1 - 0.0296 * x; }, c: C.p, a: 37.16 }], punti: [[0, 1.1, C.s], [37.16, 0, C.ok]], testi: [[2, 1.16, 'Q = 1: E = E°', { c: C.s }], [21, 0.12, 'Q = K', { c: C.ok }]] }), 'La Daniell. La discesa è dolcissima: per questo una pila tiene quasi lo stesso voltaggio a lungo e poi crolla alla fine.'],
 ['h', 'La costante K dai volt'],
 ['p', 'All’equilibrio E = 0 e Q = K:'],
 ['f', 'log K = ' + fr('n · E°', '0,0592'), [['E°', 'della cella, in volt'], ['K', 'viene 10 elevato a questo numero']]],
 ['es', 'K della Daniell', 'E° = 1,10 V, n = 2.', [
  '<b>Logaritmo.</b> ' + fr('2 · 1,10', '0,0592') + ' = 37,2.', '<b>K.</b> 10^{37,16} = 1,4 · 10³⁷.'],
  'K ≈ 10³⁷: praticamente completa. Bastano pochi decimi di volt per avere una K gigantesca.'],
 ['h', 'Nernst su una semicella'],
 ['p', 'Puoi applicarla anche a un solo elettrodo. Scrivi sempre la <b>riduzione</b>: il ridotto va sopra, l’ossidato sotto.'],
 ['f', 'E = E° − ' + fr('0,0592', 'n') + ' · log' + fr('[Red]^y', '[Ox]^z'), [['Red', 'la forma ridotta: se è un metallo vale 1'], ['Ox', 'la forma ossidata']]],
 ['es', 'slide 37', 'a) Pt | Sn²⁺ 0,10 M, Sn⁴⁺ 0,010 M, E° 0,13 V. b) Ni | Ni²⁺ 0,010 M, E° −0,25 V.', [
  '<b>a)</b> 0,13 − 0,0296 · log(0,10/0,010) = 0,10 V.',
  '<b>b)</b> Il nichel solido vale 1: −0,25 − 0,0296 · log(1/0,010) = −0,31 V.'],
  '0,10 V e −0,31 V. Poco ossidante in soluzione, potenziale più basso.'],
 ['es', 'slide 38', 'Fe | Fe²⁺ 0,10 M || Fe²⁺ 0,50 M, Fe³⁺ 0,050 M | Pt. E°: −0,44 V e 0,80 V. Trova la fem.', [
  '<b>Catodo</b>, Fe³⁺ + e⁻ → Fe²⁺: 0,80 − 0,0592 · log(0,50/0,050) = 0,74 V.',
  '<b>Anodo</b>, scritto come riduzione: −0,44 − 0,0296 · log(1/0,10) = −0,47 V.',
  '<b>Differenza.</b> 0,74 − (−0,47) = 1,21 V.',
  '<b>Controllo</b> con la reazione intera, Fe + 2Fe³⁺ → 3Fe²⁺: Q = 0,10 · 0,50²/0,050² = 10, e 1,24 − 0,0296 · log 10 = 1,21 V.'],
  '1,21 V. Due strade, stesso numero.'],
 ['h', 'Una pila con lo stesso metallo'],
 ['p', 'Due barrette di rame, una in Cu²⁺ 0,010 M e una in Cu²⁺ 1,0 M. E° = 0, eppure c’è tensione: la natura cerca di <b>pareggiare</b> le concentrazioni. È una pila a concentrazione.'],
 ['es', 'costruito', 'Cu | Cu²⁺ 0,010 M || Cu²⁺ 1,0 M | Cu. Quanto fa?', [
  '<b>Q.</b> 0,010/1,0 = 0,010.', '<b>Nernst.</b> 0 − 0,0296 · log 0,010 = 0,059 V.'],
  '0,059 V. Dove è diluito il rame si scioglie, dove è concentrato si deposita.'],
 ['slide', 'La slide 16 dice che la ddp aumenta con la temperatura e con la concentrazione dei reagenti. Per i reagenti è vero (Q scende). Per la temperatura <b>dipende dalla reazione</b>: conta il segno di ΔS, e anche Q. Non usarla come regola.'],
 ['err', 'Invertire la frazione. Per una semicella è ridotto <b>su</b> ossidato. Controllo: più ossidante c’è, più E deve salire.'],
 ['err', 'Usare 0,0592 con ln, o fuori da 25 °C. A un’altra temperatura torna alla forma con RT/nF e ln.'],
 ['ricorda', ['Perché una pila si scarica, con Q e K.', 'L’equazione di Nernst e da dove viene.', 'Che cosa va sopra e che cosa sotto nella semicella.', 'Come trovi K da E°.']],
 ['prova', [
  ['Daniell con Zn²⁺ 1 M e Cu²⁺ 0,10 M: E sale o scende?', 'Scende: Q = 1/0,10 = 10, quindi 1,10 − 0,0296 = 1,07 V.'],
  ['E = 0 vuol dire E° = 0?', 'No. E = 0 è la pila scarica (Q = K). E° = 0 vuol dire K = 1.'],
  ['Pila a concentrazione con le due soluzioni uguali?', 'Q = 1, E = 0: niente da pareggiare.']]]
] },

'd20-5': { domanda: 'Per ricaricare, o per cromare un paraurti, quanta corrente serve e per quanto tempo?', pezzi: [
 ['slide', 'Le slide nominano solo l’elettrolisi (slide 3 e 32). Le leggi di Faraday sono un’<b>integrazione</b>: servono per gli esercizi di questo blocco sul sito. Chiedi alla prof se le vuole all’esame.'],
 ['h', 'Una pila al contrario'],
 ['p', 'Se E_{cella} è negativo la reazione non va da sola. Ma se attacchi un generatore che spinge più forte, la obblighi. È l’<b>elettrolisi</b>: energia elettrica che diventa energia chimica. Così si ricarica un telefono, si produce l’alluminio, si croma il metallo.'],
 ['fig', figElettrolisi(), 'Il generatore pompa gli elettroni: li toglie all’anodo e li spinge nel catodo.'],
 ['tab', ['', 'Pila', 'Elettrolisi'], [['ΔG', 'negativo', 'positivo'], ['energia', 'la produce', 'la consuma'], ['anodo', 'ossidazione, <b>−</b>', 'ossidazione, <b>+</b>'], ['catodo', 'riduzione, <b>+</b>', 'riduzione, <b>−</b>']]],
 ['p', 'L’anodo è <b>sempre</b> dove si ossida. Cambia il segno perché cambia chi comanda: nella pila è la reazione a caricare l’elettrodo, qui è il generatore.'],
 ['p', 'Esempio classico: NaCl <b>fuso</b>. Al catodo Na⁺ + e⁻ → Na, all’anodo 2Cl⁻ → Cl₂ + 2e⁻. In acqua invece al catodo si forma H₂, perché l’acqua si riduce molto più facilmente di Na⁺.'],
 ['h', 'Contare gli elettroni'],
 ['p', 'La corrente è un conteggio: 1 ampere = 1 coulomb al secondo. Se sai per quanto tempo passa, sai quanti elettroni sono passati, e da lì è <b>stechiometria normale</b>. L’elettrone è un reagente come gli altri.'],
 ['passi', 'La catena', [
  ['Q = I · t', 'carica in coulomb: ampere per <b>secondi</b>'],
  ['n(e⁻) = ' + fr('Q', 'F'), 'moli di elettroni'],
  ['n(metallo) = ' + fr('n(e⁻)', 'z'), 'z elettroni per ogni ione: Ag⁺ 1, Cu²⁺ 2, Al³⁺ 3'],
  ['m = n · M', 'in grammi']]],
 ['f', 'm = ' + fr('I · t · M', 'z · F'), [['I', 'corrente in ampere'], ['t', 'tempo in <b>secondi</b>'], ['z', 'elettroni per uno ione'], ['F', '96485 C/mol']]],
 ['idea', 'Attenzione alla lettera: qui <b>Q è la carica</b> in coulomb, non il quoziente di reazione. Si capisce dalle unità.'],
 ['es', 'inventato per questa pagina', 'Fai passare 2,0 A per 1 ora in una soluzione di Cu²⁺. Quanto rame si deposita? M = 63,55 g/mol.', [
  '<b>Carica.</b> 2,0 · 3600 = 7200 C.',
  '<b>Elettroni.</b> 7200/96485 = 0,0746 mol.',
  '<b>Rame.</b> Ne servono 2 per ione: 0,0746/2 = 0,0373 mol.',
  '<b>Massa.</b> 0,0373 · 63,55 = 2,37 g.'],
  '2,37 g di rame al catodo.'],
 ['es', 'al contrario', 'Quanto tempo serve per depositare 1,08 g di argento (M = 107,9 g/mol) con 0,50 A?', [
  '<b>Moli.</b> 1,08/107,9 = 0,0100 mol; con Ag⁺ ci vuole 1 elettrone, quindi 0,0100 mol di e⁻.',
  '<b>Carica.</b> 0,0100 · 96485 = 965 C.',
  '<b>Tempo.</b> 965/0,50 = 1930 s.'],
  'Circa 32 minuti.'],
 ['int', 'A parità di carica i metalli si depositano in quantità diverse. Con una mole di elettroni ottieni 1 mol di Ag, 1/2 di Cu, 1/3 di Al. L’alluminio vuole tre elettroni per atomo: è uno dei motivi per cui produrlo costa tanta elettricità e riciclarlo conviene.'],
 ['err', 'Lasciare il tempo in minuti o in ore. Ampere vuol dire coulomb al <b>secondo</b>.'],
 ['err', 'Dimenticare di dividere per z, o dividere per 2 anche con l’argento. Scrivi prima la semireazione e leggi lì.'],
 ['err', 'Dire che nell’elettrolisi l’anodo è negativo. Lì è positivo; la reazione all’anodo resta l’ossidazione.'],
 ['ricorda', ['Che cosa cambia e che cosa no fra pila ed elettrolisi.', 'La catena: corrente, carica, elettroni, moli, grammi.', 'Che cos’è F.', 'Dove entra z.']],
 ['prova', [
  ['Stessa corrente e stesso tempo per Ag⁺ e Cu²⁺: chi dà più moli?', 'L’argento, il doppio: gli basta un elettrone.'],
  ['Raddoppi la corrente e dimezzi il tempo. Che cambia?', 'Niente: la carica è la stessa.'],
  ['Quanta carica serve per 1 mol di Al da Al³⁺?', '3 · 96485 = 289455 C.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
