/* Teoria del Blocco 3 · dispensa 9 (reazioni chimiche), 68 slide.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d9_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function h2(x, y) { return T.palla(x, y, 9, C.tx, '', 0.5) + T.palla(x + 15, y, 9, C.tx, '', 0.5); }
function o2(x, y) { return T.palla(x, y, 13, C.d, '', 0.6) + T.palla(x + 21, y, 13, C.d, '', 0.6); }
function h2o(x, y) { return T.palla(x - 12, y + 10, 9, C.tx, '', 0.5) + T.palla(x + 12, y + 10, 9, C.tx, '', 0.5) + T.palla(x, y, 13, C.d, '', 0.6); }
function figConta() {
 return T.svg(336, 150, '2 H2 più O2 dà 2 H2O: quattro H e due O da ogni parte', h2(24, 38) + h2(24, 74) + s(66, 62, '+', { a: 'middle', b: 1, g: 20 }) + o2(94, 56) + T.freccia(142, 56, 188, 56, C.s) + h2o(226, 48) + h2o(286, 48) + s(32, 114, '2 H₂', { a: 'middle', b: 1 }) + s(105, 114, 'O₂', { a: 'middle', b: 1 }) + s(256, 114, '2 H₂O', { a: 'middle', b: 1 }) + s(76, 138, '4 H, 2 O', { a: 'middle', g: 13.5 }) + s(256, 138, '4 H, 2 O', { a: 'middle', g: 13.5 }));
}
function figLimite() {
 var b = function (x, v, c, t, n) { var h = v * 12; return T.riq(x, 142 - h, 34, h, { c: c, f: c, op: 0.35, r: 4 }) + s(x + 17, 136 - h, n, { a: 'middle', b: 1, g: 13.5 }) + s(x + 17, 160, t, { a: 'middle', g: 13.5 }); };
 return T.svg(336, 190, 'Prima: 10 mol di H2 e 7 di O2. Dopo: zero H2, 2 di O2, 10 di H2O', T.linea(8, 142, 328, 142, C.tx) + b(20, 10, C.p, 'H₂', '10') + b(64, 7, C.d, 'O₂', '7') + T.freccia(114, 84, 172, 84, C.s) + b(190, 0, C.p, 'H₂', '0') + b(236, 2, C.d, 'O₂', '2') + b(282, 10, C.s, 'H₂O', '10') + s(58, 182, 'prima (mol)', { a: 'middle', g: 13.5 }) + s(254, 182, 'dopo (mol)', { a: 'middle', g: 13.5 }));
}
function figSpettatori() {
 var p = function (x, y, t, c, o) { return T.palla(x, y, 19, c, '', o || 0.4) + s(x, y + 5, t, { a: 'middle', b: 1, g: 13 }); };
 return [T.svg(160, 172, 'Prima: quattro ioni liberi in acqua', T.riq(8, 10, 144, 120, { c: C.mu }) + p(40, 44, 'Ag⁺', C.s) + p(112, 40, 'NO₃⁻', C.mu) + p(48, 98, 'Na⁺', C.mu) + p(116, 96, 'Cl⁻', C.s) + s(80, 156, 'prima: tutti liberi', { a: 'middle', g: 13 })), T.svg(160, 172, 'Dopo: AgCl solido sul fondo, sodio e nitrato ancora liberi', T.riq(8, 10, 144, 120, { c: C.mu }) + p(40, 42, 'Na⁺', C.mu) + p(114, 44, 'NO₃⁻', C.mu) + p(64, 106, 'Ag⁺', C.s) + p(97, 106, 'Cl⁻', C.s) + s(80, 156, 'dopo: AgCl sul fondo', { a: 'middle', g: 13 }))];
}
function figScala() {
 var X = function (n) { return 40 + (n + 3) * 34; }, h = T.linea(24, 96, 326, 96, C.tx, 0, 2), n;
 for (n = -3; n <= 5; n++) h += T.linea(X(n), 91, X(n), 101, C.tx) + s(X(n), 120, n > 0 ? '+' + n : n < 0 ? '−' + (-n) : '0', { a: 'middle', g: 13 });
 return T.svg(340, 188, 'Scala dei numeri di ossidazione: S sale da 0 a più 4 e si ossida; N scende da più 5 a più 2 e si riduce', h + T.freccia(X(0), 66, X(4), 66, C.d) + s(X(2), 56, 'S: cede 4 e⁻', { a: 'middle', b: 1, c: C.d }) + s(X(2), 28, 'salire: ossidazione', { a: 'middle', g: 13.5 }) + T.freccia(X(5), 142, X(2), 142, C.p) + s(X(3.5), 162, 'N: prende 3 e⁻', { a: 'middle', b: 1, c: C.p }) + s(X(3.5) - 10, 182, 'scendere: riduzione', { a: 'middle', g: 13.5 }));
}
function figScambio() {
 var o = '', i;
 for (i = 0; i < 3; i++) o += T.riq(10, 14 + i * 42, 96, 34, { c: C.d }) + s(58, 36 + i * 42, 'Ag → Ag⁺', { a: 'middle', b: 1, g: 14 }) + T.freccia(110, 31 + i * 42, 206, 60 + i * 10, C.s) + s(150, [30, 64, 112][i], 'e⁻', { a: 'middle', b: 1, c: C.s });
 return T.svg(336, 176, 'Tre atomi di argento cedono un elettrone ciascuno a un solo ione nitrato, che ne prende tre', o + T.riq(210, 38, 118, 66, { c: C.p }) + s(269, 66, 'NO₃⁻ → NO', { a: 'middle', b: 1, g: 14 }) + s(269, 90, 'ne vuole 3', { a: 'middle', g: 13.5 }) + s(168, 164, 'ceduti 3, presi 3', { a: 'middle', b: 1 }));
}
function figAria() {
 var u = 2.1;
 return T.svg(336, 168, 'L’aria è per il 21 per cento ossigeno e per il 79 azoto e altro; con un eccesso del 15 per cento si aggiunge una fetta di aria in più', s(10, 22, 'aria che serve: 100', { g: 13.5 }) + T.riq(10, 32, 21 * u, 38, { c: C.d, f: C.d, op: 0.45, r: 4 }) + T.riq(10 + 21 * u, 32, 79 * u, 38, { c: C.p, f: C.p, op: 0.2, r: 4 }) + s(32, 56, 'O₂', { a: 'middle', b: 1 }) + s(138, 56, '79 N₂ e altro', { a: 'middle', g: 13.5 }) + s(10, 98, 'con eccesso 15%: 115', { g: 13.5 }) + T.riq(10, 108, 100 * u, 38, { c: C.tx, f: C.tx, op: 0.12, r: 4 }) + T.riq(10 + 100 * u, 108, 15 * u, 38, { c: C.s, f: C.s, op: 0.5, r: 4 }) + s(115, 132, '100', { a: 'middle', b: 1 }) + s(260, 132, '+15', { b: 1, c: C.s }));
}

SITO.teoria('chimica', 'b3', {
'd9': { filo: 'Una reazione è una <b>ricetta</b>: ingredienti, dosi, risultato. Prima impari a leggerla e a sistemare le dosi, poi a dire quale ingrediente finisce prima. La seconda metà è la redox, cioè lo stesso bilancio fatto anche con gli <b>elettroni</b>. Quasi tutti gli esercizi del corso cominciano da qui.' },

'd9-1': { domanda: '28 grammi più 6 grammi fanno 34, ma 4 molecole diventano 2. Che cosa si conserva?', pezzi: [
 ['h', 'Gli atomi si spostano, non spariscono'],
 ['p', 'In una reazione si <b>rompono</b> dei legami e se ne <b>formano</b> altri. Gli atomi sono gli stessi, cambiano compagnia. Quindi si conservano gli <b>atomi</b> e la <b>massa</b>. Le molecole no: possono aumentare o diminuire.'],
 ['tab', ['', 'N₂', '3 H₂', '2 NH₃'], [['molecole', '1', '3', '2'], ['moli', '1', '3', '2'], ['grammi', '28', '3 × 2', '2 × 17']]],
 ['es', 'verifica', 'N₂ + 3 H₂ ⇌ 2 NH₃ (slide 5).', ['<b>Prima.</b> 28 + 6 = 34 g.', '<b>Dopo.</b> 2 · 17 = 34 g.', '<b>Moli.</b> 1 + 3 = 4 prima, 2 dopo.'], 'Massa uguale, moli dimezzate.'],
 ['idea', 'I numeri davanti sono come una ricetta per <b>pezzi</b>: 1 uovo e 3 cucchiai. Non dice che uovo e cucchiai pesano uguale. I coefficienti legano le <b>moli</b>, mai i grammi.'],
 ['h', 'Bilanciare'],
 ['p', 'Metti numeri <b>davanti</b> alle formule finché ogni elemento torna. Gli indici non si toccano: trasformare H₂O in H₂O₂ per far tornare un ossigeno vuol dire cambiare sostanza.'],
 ['fig', figConta(), 'Conta le palline: quattro bianche e due rosa da ogni parte.'],
 ['p', 'L’ordine della slide 9: <b>prima i metalli, poi i non metalli, per ultimi H e O</b>. Il motivo: H e O stanno dappertutto, se li sistemi subito li rovini dopo. Alla fine, ricontrolla tutto.'],
 ['es', 'per blocchi', 'Al₂(SO₄)₃ + Ca(OH)₂ → Al(OH)₃ + CaSO₄ (slide 10).', ['<b>Al.</b> 2 a sinistra: 2 Al(OH)₃.', '<b>SO₄</b> come blocco. 3 a sinistra: 3 CaSO₄.', '<b>Ca.</b> 3 a destra: 3 Ca(OH)₂.', '<b>OH.</b> 3 · 2 = 6 e 2 · 3 = 6.'], 'Al₂(SO₄)₃ + 3 Ca(OH)₂ → 2 Al(OH)₃ + 3 CaSO₄. Se un gruppo resta intero, contalo intero: metà del lavoro.'],
 ['es', 'con le frazioni', 'Al + O₂ → Al₂O₃.', ['<b>Al.</b> 2 Al.', '<b>O.</b> Servono 3 atomi: 3/2 O₂.', '<b>Per 2.</b> 4 Al + 3 O₂ → 2 Al₂O₃.'], 'Controllo: Al 4 e 4, O 6 e 6.'],
 ['p', 'Se ci sono ioni deve tornare anche la <b>carica</b> totale: vedrai che nelle redox è decisivo.'],
 ['h', 'I segni e il perché'],
 ['ul', ['→ va fino in fondo; ⇌ si ferma a un equilibrio (dispensa 17).', '(s), (l), (g), (aq): solido, liquido, gas, sciolto in acqua. ↓ precipita, ↑ esce come gas.', 'Una reazione è favorita se forma <b>legami più forti</b> o più <b>disordine</b>. Lo rendi preciso con le dispense 15 e 16.']],
 ['err', 'Cambiare gli indici invece dei coefficienti.'],
 ['err', 'Dire «3 g di H₂ per 1 g di N₂». Sono 3 <b>moli</b> per 1 mole: 6 g per 28 g.'],
 ['ricorda', ['Che cosa si conserva e che cosa no.', 'L’ordine in cui bilanci.', 'Il trucco del blocco e quello della frazione.', 'I quattro simboli di stato.']],
 ['prova', [
  ['PCl₃ + H₂O → H₃PO₃ + HCl', 'Coefficienti 1, 3, 1, 3.'],
  ['K₂CrO₄ + H₂SO₄ → K₂Cr₂O₇ + H₂O + K₂SO₄', 'Coefficienti 2, 1, 1, 1, 1.'],
  ['NaHCO₃ → Na₂CO₃ + CO₂ + H₂O', 'Coefficienti 2, 1, 1, 1.']]]
] },

'd9-2': { domanda: 'Hai 10 moli di H₂ e 7 di O₂. Perché ne finisce prima quella di cui ne hai di più?', pezzi: [
 ['h', 'La strada è sempre una'],
 ['f', 'grammi → moli → moli → grammi', [['primo passo', 'n = m/M'], ['secondo', 'rapporto dei <b>coefficienti</b>'], ['terzo', 'm = n · M']]],
 ['p', 'Non esiste una scorciatoia da grammi a grammi: i coefficienti parlano solo di moli.'],
 ['es', 'precipitare CaCO₃ (slide 67)', '15,5 g di Na₂CO₃ con Ca(OH)₂ in eccesso: Na₂CO₃ + Ca(OH)₂ → 2 NaOH + CaCO₃.', ['<b>Moli.</b> ' + fr('15,5', '106') + ' = 0,146.', '<b>Rapporto</b> 1 a 1: 0,146 mol di CaCO₃.', '<b>Grammi.</b> 0,146 · 100 = 14,6 g.'], 'Tre passi, sempre questi.'],
 ['h', 'Chi finisce prima'],
 ['p', 'Un panino vuole 2 fette di pane e 1 di formaggio. Con 10 fette di pane e 7 di formaggio fai <b>5</b> panini: finisce il pane, anche se ne avevi di più. Non conta quanto ne hai, conta <b>quanto ne hai rispetto a quanto ne serve</b>.'],
 ['f', 'limitante: il più piccolo fra n / coefficiente', [['limitante', 'finisce per primo e decide <b>tutto</b> il resto'], ['eccesso', 'ne avanza']]],
 ['es', '2 H₂ + O₂ → 2 H₂O (slide 15)', '10 mol di H₂ e 7 di O₂.', ['<b>H₂.</b> 10/2 = 5. <b>O₂.</b> 7/1 = 7.', '<b>Limitante.</b> H₂, che dà 5.', '<b>Acqua.</b> 5 · 2 = 10 mol.', '<b>O₂ rimasto.</b> 7 − 5 = 2 mol.'], 'La prof usa un altro metodo, equivalente: calcola l’O₂ <b>necessario</b> per 10 mol di H₂, cioè 5, e lo confronta con quello che ha, 7. Ne ha di più, quindi O₂ è in eccesso.'],
 ['fig', figLimite(), 'H₂ va a zero: è lui il limitante. Tutto il prodotto si calcola da lui.'],
 ['h', 'La tabella inizio–fine'],
 ['p', 'La slide 13 la usa per HCl e Ca(OH)₂. È la stessa che ritroverai negli equilibri: conviene abituarsi ora.'],
 ['tab', ['mol', '2 HCl', 'Ca(OH)₂', 'CaCl₂', '2 H₂O'], [['inizio', '0,15', '0,05', '0', '0'], ['variazione', '−0,10', '−0,05', '+0,05', '+0,10'], ['fine', '0,05', '0', '0,05', '0,10']]],
 ['es', 'con le masse', '5,40 g di Al e 3,20 g di O₂: 4 Al + 3 O₂ → 2 Al₂O₃. Quanto ossido? Che cosa resta?', [
  '<b>Moli.</b> 5,40/27,0 = 0,200 Al; 3,20/32,0 = 0,100 O₂.', '<b>Confronto.</b> 0,200/4 = 0,0500; 0,100/3 = 0,0333. Limitante O₂.', '<b>Ossido.</b> 0,100 · 2/3 = 0,0667 mol, per 102 g/mol: 6,80 g.', '<b>Al consumato.</b> 0,100 · 4/3 = 0,133 mol; resta 0,200 − 0,133 = 0,067 mol, circa 1,80 g.'],
  'Controllo: 5,40 + 3,20 = 8,60 g prima, 6,80 + 1,80 = 8,60 g dopo. Fallo sempre: scova quasi ogni errore.'],
 ['h', 'La resa'],
 ['f', 'resa % = ' + fr('ottenuto', 'teorico') + ' · 100', [['teorico', 'quello calcolato dal limitante'], ['ottenuto', 'quello che pesi davvero']]],
 ['p', 'Se ottieni 6,12 g invece di 6,80: 6,12/6,80 = 0,90, cioè il 90%.'],
 ['int', 'La slide 14 dice che il limitante «determina la resa massima»; la formula della resa percentuale è un’aggiunta, serve negli esercizi. Quando la reazione è un equilibrio (⇌) il limitante <b>non</b> si consuma tutto: serve K.'],
 ['err', 'Scegliere come limitante chi ha meno grammi o meno moli. Prima dividi per il coefficiente.'],
 ['err', 'Calcolare il prodotto dal reagente in eccesso.'],
 ['ricorda', ['La strada in tre passi.', 'Come trovi il limitante.', 'La tabella inizio, variazione, fine.', 'Il controllo con la massa.']],
 ['prova', [
  ['N₂ + 3 H₂ → 2 NH₃: 2 mol di N₂ e 3 di H₂. Limitante?', 'N₂ 2/1, H₂ 3/3 = 1: H₂. Si formano 2 mol di NH₃, resta 1 mol di N₂.'],
  ['Serve più O₂ per bruciare 1 g di H₂ o 1 g di C?', 'H₂: 0,5 mol vuole 0,25 di O₂. C: 1/12 = 0,083 mol. Vince H₂.'],
  ['Resa del 110%?', 'Impossibile: prodotto bagnato, impuro o errore di pesata.']]]
] },

'd9-3': { domanda: 'Mescoli due liquidi trasparenti e compare una polvere bianca. Chi ha reagito davvero?', pezzi: [
 ['h', 'Classificare: dipende da che cosa guardi'],
 ['p', 'Una stessa reazione può stare in più scatole. La slide 16 dà cinque criteri: completezza (completa o di equilibrio), <b>redox o no</b>, calore, velocità, stato fisico. E poi c’è lo schema «chi si sposta».'],
 ['tab', ['Tipo', 'Schema', 'Esempio delle slide'], [['sintesi', 'A + B → AB', '2 Mg + O₂ → 2 MgO'], ['decomposizione', 'AB → A + B', 'CuCO₃ → CuO + CO₂'], ['spostamento', 'A + BC → AC + B', '2 Al + 3 CuSO₄ → Al₂(SO₄)₃ + 3 Cu'], ['doppio scambio', 'AB + CD → AD + CB', 'BaCl₂ + Na₂SO₄ → BaSO₄ + 2 NaCl']]],
 ['p', 'Un indizio veloce: se compare o sparisce un <b>elemento puro</b> (Mg, O₂, Cu) è di sicuro redox. Il doppio scambio non lo è mai: ognuno tiene la sua carica.'],
 ['h', 'Che cosa succede in acqua'],
 ['ul', ['<b>Dissociazione</b>: il composto era <b>già</b> fatto di ioni, l’acqua li separa. NaCl → Na⁺ + Cl⁻.', '<b>Ionizzazione</b>: era una <b>molecola</b>, l’acqua spezza un legame e crea gli ioni. HCl + H₂O → H₃O⁺ + Cl⁻.']],
 ['es', 'dissociare bene', 'Al₂(SO₄)₃ in acqua.', ['Due Al³⁺ e tre SO₄²⁻.', '<b>Carica.</b> 2 · 3 = 6 positive e 3 · 2 = 6 negative.'], 'Al₂(SO₄)₃ → 2 Al³⁺ + 3 SO₄²⁻. Gli ioni poliatomici restano interi: niente S⁶⁺ e O²⁻.'],
 ['int', 'La slide 60 scrive H₂S → 2 H⁺ + S²⁻ come se fosse completa. H₂S è un acido debole: se ne ionizza una parte minima (dispensa 18). Lo stesso per Fe(OH)₂ e Fe(OH)₃, che in acqua quasi non si sciolgono.'],
 ['h', 'Gli spettatori'],
 ['p', 'AgNO₃ e NaCl: due soluzioni limpide. Insieme fanno AgCl, che precipita. Ma Na⁺ e NO₃⁻ erano liberi prima e lo sono dopo: hanno solo <b>guardato</b>. Toglili e resta la reazione vera.'],
 ['fig', figSpettatori(), 'In giallo chi reagisce, in grigio gli spettatori.'],
 ['passi', 'dall’equazione intera a quella netta', [['AgNO₃ + NaCl → AgCl↓ + Na<span>NO₃</span>', 'molecolare: tutto intero'], ['Ag⁺ + NO₃⁻ + Na⁺ + Cl⁻ → AgCl↓ + Na⁺ + NO₃⁻', 'ionica: spezzi solo ciò che è sciolto e dissociato'], ['Ag⁺ + Cl⁻ → AgCl↓', '<b>netta</b>: via gli spettatori']]],
 ['p', 'Non si spezzano solidi, gas e acqua. Il vantaggio: una netta vale per <b>tutte</b> le coppie. Qualunque acido forte con qualunque base forte fa sempre H⁺ + OH⁻ → H₂O.'],
 ['h', 'Perché va fino in fondo'],
 ['p', 'Quattro ioni liberi in acqua, da soli, non fanno niente. La reazione avanza se qualcuno <b>esce dal gioco</b>:'],
 ['ul', ['come <b>solido</b>: Pb(NO₃)₂ + 2 KI → PbI₂↓ + 2 KNO₃, giallo;', 'come <b>gas</b>: CaCO₃ + 2 HCl → CO₂↑ + CaCl₂ + H₂O;', 'come <b>acqua</b>: la neutralizzazione.']],
 ['idea', 'Una stanza da cui qualcuno continua a uscire: non torna mai in equilibrio finché non è vuota.'],
 ['es', 'trovare la netta', 'FeS solido con HCl.', ['<b>Molecolare.</b> FeS + 2 HCl → FeCl₂ + H₂S↑.', '<b>Ionica.</b> FeS + 2 H⁺ + 2 Cl⁻ → Fe²⁺ + 2 Cl⁻ + H₂S↑.', '<b>Netta.</b> FeS + 2 H⁺ → Fe²⁺ + H₂S↑.', '<b>Carica.</b> +2 e +2.'], 'FeS resta intero perché è solido.'],
 ['err', 'Spezzare anche il precipitato: AgCl solido resta AgCl.'],
 ['err', 'Scrivere una netta con cariche diverse dai due lati.'],
 ['ricorda', ['I quattro schemi, con un esempio.', 'Dissociazione e ionizzazione.', 'I tre passi verso la netta.', 'I tre modi di uscire dal gioco.']],
 ['prova', [
  ['NaCl + KNO₃ in acqua: che cosa succede?', 'Niente: tutti gli ioni restano liberi.'],
  ['Netta di Ba(NO₃)₂ + Na₂SO₄?', 'Ba²⁺ + SO₄²⁻ → BaSO₄↓.'],
  ['CaCO₃ → CaO + CO₂ è redox?', 'No: Ca +2, C +4, O −2 prima e dopo.']]]
] },

'd9-4': { domanda: 'Come fai a sapere chi ha dato gli elettroni e chi li ha presi?', pezzi: [
 ['h', 'Guarda chi sale e chi scende'],
 ['p', 'Una <b>redox</b> è un passaggio di elettroni, e il numero di ossidazione li traccia. Un elettrone è negativo: chi lo <b>cede</b> diventa più positivo, il suo n.o. <b>sale</b>. Chi lo prende scende.'],
 ['tab', ['', 'Ossidazione', 'Riduzione'], [['elettroni', 'ceduti', 'presi'], ['n.o.', 'aumenta', 'diminuisce'], ['la specie', '<b>si</b> ossida', '<b>si</b> riduce'], ['ed è', 'il <b>riducente</b>', 'l’<b>ossidante</b>']]],
 ['idea', 'L’ultima riga confonde tutti. Pensa a un <b>donatore</b> di sangue: dona, quindi ne perde. Il riducente fa ridurre <b>l’altro</b>, dandogli elettroni, e così lui si ossida.'],
 ['p', 'Nessuno può cedere se nessuno prende: le due metà avvengono <b>sempre insieme</b>, e gli elettroni devono essere in pari. È tutta la chiave del bilanciamento.'],
 ['fig', figScala(), 'S + HNO₃. S cede 4 elettroni, N ne prende 3: per pareggiare servono 3 S e 4 N.'],
 ['h', 'Il metodo diretto'],
 ['ul', ['n.o. di tutti. Chi cambia?', 'Elettroni <b>per atomo</b>, poi moltiplica per quanti atomi ci sono nella formula.', 'Minimo comune multiplo: ceduti uguali a presi.', 'Metti i coefficienti. Poi gli altri elementi, <b>H e O per ultimi</b>.']],
 ['es', 'HNO₃ + S → NO + SO₂ + H₂O (slide 31–34)', 'Bilanciare.', ['<b>S.</b> Da 0 a +4: cede 4. <b>N.</b> Da +5 a +2: prende 3.', '<b>m.c.m.</b> 12: 3 S (3 · 4 = 12) e 4 N (4 · 3 = 12).', '<b>Metti.</b> 4 HNO₃ + 3 S → 4 NO + 3 SO₂.', '<b>H.</b> 4 a sinistra: 2 H₂O.', '<b>O.</b> 4 · 3 = 12; a destra 4 + 6 + 2 = 12.'], '4 HNO₃ + 3 S → 4 NO + 3 SO₂ + 2 H₂O. L’ossigeno non l’hai usato: è il tuo <b>controllo</b>.'],
 ['es', 'due atomi per molecola: I₂ + HNO₃ → HIO₃ + NO₂ + H₂O', 'Il caso delle slide 35–40.', ['<b>I.</b> Da 0 a +5: 5 per atomo, ma sono 2 atomi. 2 · 5 = 10.', '<b>N.</b> Da +5 a +4: 1.', '<b>Pareggio.</b> 1 I₂ e 10 HNO₃.', '<b>H.</b> 10 a sinistra; 2 in HIO₃; restano 8: 4 H₂O.', '<b>O.</b> 10 · 3 = 30; a destra 6 + 20 + 4 = 30.'], 'I₂ + 10 HNO₃ → 2 HIO₃ + 10 NO₂ + 4 H₂O.'],
 ['h', 'Quando lo stesso elemento fa due parti'],
 ['ul', ['<b>Dismutazione</b>: una specie si ossida <b>e</b> si riduce. Cl₂ + 2 NaOH → NaCl + NaClO + H₂O: Cl da 0 va a −1 e a +1.', '<b>Sinproporzione</b>: il contrario. KIO₃ + 5 KI + 6 HCl → 3 I₂ + 6 KCl + 3 H₂O: +5 e −1 si trovano a 0.', '<b>Solo una parte</b> reagisce. MnO₂ + 4 HCl → MnCl₂ + Cl₂ + 2 H₂O: dei 4 Cl, due diventano Cl₂ e due restano −1.']],
 ['h', 'Prevedere il ruolo'],
 ['p', 'A n.o. <b>massimo</b> si può solo scendere: ossidanti (HNO₃, KMnO₄, K₂Cr₂O₇). A n.o. <b>minimo</b> si può solo salire: riducenti (I⁻, S²⁻, i metalli). In mezzo (SO₂, H₂O₂) dipende dal compagno.'],
 ['err', '«L’ossidante si ossida». Il contrario: ossida l’altro e si riduce.'],
 ['err', 'Dimenticare l’indice: I₂ cede 10 elettroni, non 5.'],
 ['err', 'Indicare come ossidante l’atomo. È la <b>specie</b>: HNO₃, non «N».'],
 ['ricorda', ['Sale o scende, cede o prende, ossidante o riducente.', 'I quattro passi del metodo diretto.', 'S + HNO₃ da zero.', 'Dismutazione e sinproporzione.']],
 ['prova', [
  ['Zn + CuSO₄ → ZnSO₄ + Cu: chi è il riducente?', 'Zn: da 0 a +2.'],
  ['K₂CrO₄ che diventa K₂Cr₂O₇ è redox?', 'No: Cr resta +6.'],
  ['HNO₃ + Cu → Cu(NO₃)₂ + NO + H₂O: perché servono 8 HNO₃ per 3 Cu?', '2 si riducono a NO (2 · 3 = 6 elettroni), 6 servono come nitrati per i 3 Cu²⁺.']]]
] },

'd9-5': { domanda: 'E se la reazione è in acqua, con ioni e cariche dappertutto?', pezzi: [
 ['h', 'Dividere in due e poi ricucire'],
 ['p', 'Invece di bilanciare tutto insieme, scrivi <b>due mezze reazioni</b>: una solo per chi cede, una solo per chi prende. Ciascuna è facile. Poi le sommi in modo che gli elettroni spariscano. È il metodo delle <b>semireazioni</b>, e lo riusi identico nelle pile (dispensa 20).'],
 ['p', 'L’ordine della prof (slide 23) è preciso, ed è il più comodo:'],
 ['tab', ['', 'Bilancia', 'Con che cosa'], [['1', 'gli <b>atomi</b> che cambiano n.o.', 'coefficienti'], ['2', 'gli <b>elettroni</b>', 'differenza di n.o.'], ['3', 'le <b>cariche</b>', 'H⁺ in acido, OH⁻ in basico'], ['4', 'le <b>masse</b>', 'H₂O']]],
 ['idea', 'Se i passi 1–3 sono giusti, al passo 4 l’acqua sistema <b>insieme</b> H e O. Se non torna, l’errore è prima: non aggiustare a mano.'],
 ['es', 'ambiente acido: Ag + HNO₃ → AgNO₃ + NO (slide 24–27)', 'Bilanciare.', [
  '<b>Riduzione.</b> NO₃⁻ → NO. N già pari.', '<b>Elettroni.</b> Da +5 a +2: NO₃⁻ + 3 e⁻ → NO.', '<b>Cariche.</b> A sinistra −1 − 3 = −4, a destra 0: aggiungi 4 H⁺ a sinistra.', '<b>Masse.</b> 4 H e 3 O a sinistra, un O a destra: 2 H₂O. Torna.', '<b>Ossidazione.</b> Ag → Ag⁺ + e⁻. Già fatta.', '<b>Pareggio.</b> Quella di Ag per 3.'],
  '3 Ag + NO₃⁻ + 4 H⁺ → 3 Ag⁺ + NO + 2 H₂O.'],
 ['fig', figScambio(), 'Il pareggio, disegnato: tre atomi cedono uno a testa a chi ne vuole tre.'],
 ['p', 'Ultimo passo: tornare alle formule vere. I 4 H⁺ vengono da 4 HNO₃, che portano 4 NO₃⁻; uno è già scritto, quindi aggiungi <b>3 NO₃⁻ a tutti e due i lati</b>: 3 Ag + 4 HNO₃ → 3 AgNO₃ + NO + 2 H₂O. Qui HNO₃ ha due mestieri: uno su quattro ossida, tre fanno da sale.'],
 ['es', 'ambiente basico: Cu²⁺ + I⁻ → Cu + IO₃⁻ (slide 19)', 'Con OH⁻.', [
  '<b>Ossidazione.</b> I⁻ → IO₃⁻. Da −1 a +5: I⁻ → IO₃⁻ + 6 e⁻.', '<b>Cariche.</b> A sinistra −1, a destra −1 − 6 = −7: aggiungi 6 OH⁻ a sinistra.', '<b>Masse.</b> 6 H a sinistra: 3 H₂O a destra. O: 6 e 3 + 3 = 6.', '<b>Riduzione.</b> Cu²⁺ + 2 e⁻ → Cu, per 3.'],
  '3 Cu²⁺ + I⁻ + 6 OH⁻ → 3 Cu + IO₃⁻ + 3 H₂O. Carica: 6 − 1 − 6 = −1 a sinistra, −1 a destra.'],
 ['es', 'uno nuovo: MnO₄⁻ + Fe²⁺ → Mn²⁺ + Fe³⁺ in acido', 'Esempio mio, molto comune agli esami.', [
  '<b>Riduzione.</b> Mn da +7 a +2: 5 e⁻.', '<b>Cariche.</b> −1 − 5 = −6 a sinistra, +2 a destra: servono 8 H⁺.', '<b>Masse.</b> 4 H₂O a destra.', '<b>Ossidazione.</b> Fe²⁺ → Fe³⁺ + e⁻, per 5.'],
  'MnO₄⁻ + 8 H⁺ + 5 Fe²⁺ → Mn²⁺ + 4 H₂O + 5 Fe³⁺. Carica: −1 + 8 + 10 = 17 e 2 + 15 = 17.'],
 ['h', 'Dove metterli'],
 ['p', 'Elettroni: a <b>sinistra</b> nella riduzione (li prende), a <b>destra</b> nell’ossidazione (li cede). H⁺ e OH⁻ vanno dove servono a pareggiare le cariche: fai il conto, non indovinare. Mai H⁺ e OH⁻ nella stessa equazione finale.'],
 ['p', 'Diretto o semireazioni? Formule intere e niente ioni: <b>diretto</b>. Ioni, ambiente acido o basico, pile: <b>semireazioni</b>.'],
 ['err', 'Usare H⁺ in ambiente basico. Non ce ne sono: OH⁻.'],
 ['err', 'Sommare senza aver pareggiato gli elettroni. Nel totale non deve restarne nessuno.'],
 ['err', 'Controllare gli atomi e dimenticare la carica.'],
 ['ricorda', ['I quattro passi in ordine.', 'La semireazione di NO₃⁻ a NO.', 'Come passi da ionica a molecolare.', 'I due controlli finali: atomi e carica.']],
 ['prova', [
  ['Cr₂O₇²⁻ → Cr³⁺ in acido?', 'Due Cr: 2 Cr³⁺, 6 e⁻. Cariche −8 e +6: 14 H⁺. Poi 7 H₂O.'],
  ['MnO₄⁻ → MnO₂ in basico?', '3 e⁻. Cariche −4 e 0: 4 OH⁻ a destra. 2 H₂O a sinistra.'],
  ['Alla fine restano 2 e⁻. Che è successo?', 'Le semireazioni non sono state moltiplicate bene.']]]
] },

'd9-6': { domanda: 'Quanta aria serve per bruciare mezzo chilo di metano?', pezzi: [
 ['h', 'Una redox che scalda'],
 ['p', 'Combustione: un <b>combustibile</b> si ossida, un <b>comburente</b> si riduce (di solito O₂) e si libera energia. Con un idrocarburo e ossigeno a sufficienza si ottiene <b>solo CO₂ e H₂O</b>. Se l’ossigeno manca, si forma anche CO, che è tossico, e fuliggine.'],
 ['p', 'L’ordine per bilanciare: <b>C, poi H, per ultimo O</b>. L’O₂ è l’unico che contiene solo ossigeno: lasciandolo in fondo non rovini niente. E può avere una frazione.'],
 ['es', 'benzene (slide 50)', 'C₆H₆ + O₂ → CO₂ + H₂O.', ['<b>C.</b> 6 CO₂.', '<b>H.</b> 3 H₂O.', '<b>O.</b> 12 + 3 = 15 atomi: 15/2 O₂.', '<b>Per 2.</b> 2 C₆H₆ + 15 O₂ → 12 CO₂ + 6 H₂O.'], 'Tutte e due le forme sono giuste.'],
 ['f', 'per C_xH_y: O₂ = x + ' + fr('y', '4'), [['x', 'un O₂ per ogni C'], ['y/4', 'un O₂ ogni quattro H'], ['vale solo', 'per idrocarburi: se c’è O nella formula, sottrai la metà di quelli che ha già']]],
 ['p', 'CH₄: 1 + 1 = 2. C₃H₈: 3 + 2 = 5. Zucchero C₁₂H₂₂O₁₁: 12 + 5,5 − 5,5 = 12.'],
 ['es', 'zucchero (slide 51)', 'Bruciano 0,342 g di C₁₂H₂₂O₁₁ (M 342).', ['<b>Moli.</b> 0,342/342 = 0,001.', '<b>CO₂.</b> 0,012 mol, per 44: 0,528 g.', '<b>H₂O.</b> 0,011 mol, per 18: 0,198 g.', '<b>O₂ usato.</b> 0,012 mol, per 32: 0,384 g.'], 'Controllo: 0,342 + 0,384 = 0,726 g e 0,528 + 0,198 = 0,726 g.'],
 ['h', 'Dall’ossigeno all’aria'],
 ['p', 'Nessuno compra ossigeno puro per una caldaia: usa <b>aria</b>, che è al 21% di O₂ <b>in volume</b>. Per i gas, percentuale in volume e in moli sono la stessa cosa (dispensa 11).'],
 ['f', 'n(aria) = ' + fr('n(O₂)', '0,21'), [['si divide', 'serve <b>più</b> aria che ossigeno: circa 5 volte tanto']]],
 ['p', 'E ne metti un po’ più del minimo, l’<b>eccesso d’aria</b>, perché combustibile e ossigeno non si mescolano alla perfezione. Dalla slide 46: <b>4%</b> per i gas, <b>10%</b> per i liquidi, <b>15%</b> per i solidi. Un gas si mescola facilmente, un pezzo di carbone no.'],
 ['fig', figAria(), 'L’eccesso si calcola sull’aria necessaria: moltiplichi per 1,15, non aggiungi 15.'],
 ['es', 'il metano delle slide 52', '0,48 kg di CH₄: volume d’aria, poi con eccesso del 4%.', ['<b>CH₄.</b> 480/16 = 30 mol.', '<b>O₂.</b> 30 · 2 = 60 mol.', '<b>Aria.</b> 60/0,21 = 286 mol.', '<b>Volume a 0 °C e 1 atm.</b> 286 · 22,4 = 6406 L, cioè 6,4 m³.', '<b>Con eccesso.</b> 6,4 · 1,04 = 6,66 m³.'], 'Più di 6000 litri d’aria per meno di mezzo chilo di gas: ecco perché una stufa in una stanza chiusa è pericolosa.'],
 ['slide', 'L’esercizio 3 di slide 52 dà come risultato <b>6,9 m³</b>, ma il testo non dice a che temperatura. A 0 °C viene 6,4; 6,9 esce a circa 20 °C, dove una mole occupa 24,1 L: 286 · 24,1 = 6893 L. Se non trovi il numero della prof, non hai sbagliato il metodo: chiedi le condizioni.'],
 ['p', 'Troppo eccesso però non conviene: scaldi aria inutile e butti energia dal camino. È un compromesso, da ingegneri.'],
 ['err', 'Moltiplicare per 0,21 invece di dividere. Controllo: l’aria deve essere <b>più</b> dell’ossigeno.'],
 ['err', 'Applicare l’eccesso al combustibile.'],
 ['err', 'Dimenticare l’ossigeno già presente in alcoli e zuccheri.'],
 ['ricorda', ['C, H, O: l’ordine e il perché.', 'x + y/4 e quando non basta.', 'Il passaggio da O₂ ad aria.', 'I tre eccessi e il motivo.']],
 ['prova', [
  ['Etanolo C₂H₆O: quanto O₂?', '2 + 1,5 − 0,5 = 3.'],
  ['Pentano C₅H₁₂?', '5 + 3 = 8 O₂, 5 CO₂, 6 H₂O.'],
  ['Servono 2 mol di O₂: quanta aria con il 10% di eccesso?', '2/0,21 = 9,52, per 1,10: 10,5 mol.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
