/* Teoria del Blocco 1 · dispensa 1 (generalità, atomo, mole), 78 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d1_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function figScale() {
 var h = '', S = [['kelvin', 60, ['273,15', '298,15', '373,15'], C.p], ['Celsius', 168, ['0', '25', '100'], C.s], ['Fahrenheit', 276, ['32', '77', '212'], C.d]], Y = [150, 120, 40];
 S.forEach(function (z) { h += s(z[1], 18, z[0], { a: 'middle', b: 1, c: z[3] }) + T.linea(z[1] - 20, 30, z[1] - 20, 164, z[3], 0, 5); Y.forEach(function (y, i) { h += T.linea(z[1] - 26, y, z[1] - 12, y, C.tx) + s(z[1] - 6, y + 5, z[2][i]); }); });
 return T.svg(336, 200, 'Tre termometri affiancati: ghiaccio a 273,15 kelvin, 0 Celsius, 32 Fahrenheit; acqua bollente a 373,15, 100 e 212', h + s(168, 188, 'sotto: ghiaccio · sopra: acqua che bolle', { a: 'middle', g: 13 }));
}
function figMateria() {
 var h = '', B = function (x, y, w, t, u, c) { h += T.riq(x, y, w, 44, { c: c, r: 6 }) + s(x + w / 2, y + 19, t, { a: 'middle', b: 1, c: c }) + s(x + w / 2, y + 36, u, { a: 'middle', g: 12.5 }); };
 h += T.linea(165, 50, 82, 78, C.mu) + T.linea(165, 50, 248, 78, C.mu) + T.linea(82, 122, 44, 150, C.mu) + T.linea(82, 122, 124, 150, C.mu) + T.linea(248, 122, 210, 150, C.mu) + T.linea(248, 122, 292, 150, C.mu);
 B(95, 6, 140, 'materia', 'ha massa e volume', C.tx); B(12, 78, 140, 'sostanza pura', 'ricetta fissa', C.p); B(178, 78, 140, 'miscela', 'ricetta libera', C.d);
 B(4, 150, 76, 'elemento', 'Fe, O₂', C.p); B(86, 150, 78, 'composto', 'H₂O', C.p); B(170, 150, 78, 'omogen.', 'ottone', C.d); B(254, 150, 78, 'eterogen.', 'granito', C.d);
 return T.svg(336, 200, 'Albero: la materia si divide in sostanze pure, cioè elementi e composti, e miscele, omogenee o eterogenee', h);
}
function nucleo(x, y, p, n, r) { var h = '', i, N = p + n, k; for (i = 0; i < N; i++) { k = r * Math.sqrt((i + 0.5) / N); h += T.palla(x + k * Math.cos(i * 2.4), y + k * Math.sin(i * 2.4), 6, (i * p) % N < p ? C.d : C.mu); } return h; }
function figIsotopi() {
 return [[6, '¹²C', '6 p + 6 n'], [7, '¹³C', '6 p + 7 n'], [8, '¹⁴C', '6 p + 8 n']].map(function (z) { return T.svg(160, 176, 'Nucleo di carbonio con 6 protoni e ' + z[0] + ' neutroni', s(80, 22, z[1], { a: 'middle', b: 1, g: 17 }) + nucleo(80, 82, 6, z[0], 26) + s(80, 146, z[2], { a: 'middle' }) + s(80, 166, '6 elettroni', { a: 'middle', c: C.p })); });
}
function figPonte() {
 var h = '', B = function (x, t, u, c) { h += T.riq(x, 44, 86, 50, { c: c, r: 6 }) + s(x + 43, 66, t, { a: 'middle', b: 1, c: c }) + s(x + 43, 84, u, { a: 'middle', g: 13 }); };
 B(6, 'grammi', 'm', C.p); B(127, 'moli', 'n', C.s); B(248, 'particelle', 'N', C.d);
 h += T.freccia(94, 60, 124, 60, C.tx) + T.freccia(124, 80, 94, 80, C.tx) + T.freccia(215, 60, 245, 60, C.tx) + T.freccia(245, 80, 215, 80, C.tx);
 h += s(109, 34, ': M', { a: 'middle' }) + s(109, 116, '· M', { a: 'middle' }) + s(230, 34, '· N_A', { a: 'middle' }) + s(230, 116, ': N_A', { a: 'middle' });
 return T.svg(340, 128, 'Dai grammi alle moli si divide per M, dalle moli alle particelle si moltiplica per NA; al contrario si fa l’operazione inversa', h);
}

SITO.teoria('chimica', 'b1', {
'd1': { filo: 'Tre cose da portare a casa, e il resto è contorno: <b>le unità ti controllano i conti</b>, <b>i protoni decidono chi sei</b>, e <b>la mole è un modo per contare pesando</b>. La mole in particolare torna in ogni singolo esercizio del corso: se è solida questa, metà della stechiometria è già fatta.' },

'd1-1': { domanda: 'Il risultato è 0,389. Di che cosa?', pezzi: [
 ['h', 'Un numero senza unità non vuol dire niente'],
 ['p', '«Dista 5.» Metri? Anni luce? Una misura è sempre <b>numero + unità</b>. La prof insiste perché le scriva a ogni passaggio, e non è pignoleria: le unità si moltiplicano e si semplificano come lettere. Se alla fine non sono quelle che cercavi, hai sbagliato formula, e lo scopri <b>gratis</b>.'],
 ['es', 'densità del litio (slide 10)', 'Un pezzo di 29,0 × 11,1 × 11,9 mm ha massa 1,49 · 10³ mg. Densità in g/cm³?', [
  '<b>Volume.</b> 29,0 · 11,1 · 11,9 = 3831 mm³. In un cm³ ci sono 1000 mm³, quindi 3,83 cm³.',
  '<b>Massa.</b> 1,49 · 10³ mg sono 1,49 g.',
  '<b>Densità.</b> 1,49/3,83 = 0,389 g/cm³.'],
  '0,389 g/cm³.'],
 ['slide', 'Nella slide 10 il risultato è <b>0,367</b> g/cm³, ma il rapporto che c’è scritto accanto (1,49 diviso 3,83) fa <b>0,389</b>. (Il litio vero sta intorno a 0,53: le misure del problema sono di fantasia.)'],
 ['h', 'Le unità che userai davvero'],
 ['tab', ['Che cosa', 'Conversione', 'Dove serve'], [['volume', '1 L vale 1000 mL, cioè 1000 cm³', 'ovunque'], ['volume', '1 m³ vale 1000 L', 'gas in unità SI'], ['lunghezza', '1 Å è 10⁻¹⁰ m, 1 nm è 10⁻⁹ m', 'atomi, luce'], ['pressione', '1 atm vale 101325 Pa', 'gas'], ['energia', '1 cal vale 4,184 J', 'termochimica'], ['energia', '1 eV vale 1,602 · 10⁻¹⁹ J', 'elettroni']]],
 ['p', 'I prefissi: kilo 10³, milli 10⁻³, micro 10⁻⁶, nano 10⁻⁹, pico 10⁻¹².'],
 ['idea', 'Con aree e volumi il prefisso va elevato anche lui. un metro è 100 cm, ma 1 m³ = 100³ cm³, cioè un <b>milione</b>. Immagina il cubo: 100 cubetti per lato, in tre direzioni.'],
 ['h', 'Temperatura e calore non sono la stessa cosa'],
 ['p', 'Una scintilla è a mille gradi e non ti brucia; una vasca a 50 °C sì. La <b>temperatura</b> dice quanto si agitano <b>in media</b> le particelle. Il <b>calore</b> è energia che <b>passa</b> da un corpo a un altro perché le temperature sono diverse. La scintilla è caldissima ma ha poca roba da cederti.'],
 ['fig', figScale(), 'Il grado Celsius e il kelvin sono grandi uguali, cambia solo dove metti lo zero. Il grado Fahrenheit è più piccolo.'],
 ['f', 'T(K) = T(°C) + 273,15', [['perché +', 'lo zero kelvin è 273,15 gradi sotto il ghiaccio']]],
 ['f', 'T(°F) = 1,8 · T(°C) + 32', [['1,8', 'fra ghiaccio e bollore ci sono 180 gradi F e 100 gradi C'], ['32', 'il ghiaccio fonde a 32 °F']]],
 ['p', 'Per le <b>differenze</b> K e °C sono identici: scaldare di 10 °C è scaldare di 10 K. Il 273,15 serve solo per i valori.'],
 ['es', 'andata e ritorno', 'Un termometro americano segna 98,6 °F. Quanto fa in °C e in K?', [
  '<b>In Celsius.</b> ' + fr('98,6 − 32', '1,8') + ' = 37,0 °C.', '<b>In kelvin.</b> 37,0 + 273,15 = 310,15 K.'], '37 °C: sta benissimo.'],
 ['h', 'Tre parole da tenere separate'],
 ['ul', ['<b>Massa</b> (kg): quanta materia. Uguale anche sulla Luna.', '<b>Peso</b> (N): la forza con cui la gravità ti tira. Sulla Luna è un sesto. In chimica «peso atomico» è un nome storico: si parla di massa.', '<b>Lavoro e calore</b>: due modi di <b>trasferire</b> energia. Un corpo ha energia, non «ha calore».']],
 ['err', 'Dividere per 100 passando da cm³ a m³. Bisogna dividere per 10⁶.'],
 ['err', 'Sommare 273,15 a una differenza di temperatura.'],
 ['ricorda', ['Perché scrivere le unità fa trovare gli errori.', 'cm³, mL, L, m³: come si passa dall’uno all’altro.', 'Le due formule per le temperature.', 'La differenza fra temperatura e calore.']],
 ['prova', [
  ['La densità dell’alluminio è 2700 kg/m³. In g/cm³?', '2,7: sono 2,7 · 10⁶ g in 10⁶ cm³. Regola: da kg/m³ a g/cm³ si divide per 1000.'],
  ['C’è una temperatura uguale in °C e in °F?', 'Sì: −40. Infatti 1,8 · (−40) + 32 = −40.'],
  ['Perché non esistono temperature sotto 0 K?', 'A 0 K l’agitazione termica è al minimo: non c’è niente da togliere ancora.']]]
] },

'd1-2': { domanda: 'Acqua salata e acqua: tutte e due trasparenti. Perché una è una sostanza e l’altra no?', pezzi: [
 ['h', 'La domanda giusta: la ricetta è fissa?'],
 ['p', 'Puoi mettere un pizzico di sale o un cucchiaio: resta «acqua salata». La ricetta è <b>libera</b>, quindi è una <b>miscela</b>. L’acqua invece ha sempre 2 atomi di H per ogni O. Se cambi il rapporto non hai acqua un po’ diversa: hai un’altra cosa (H₂O₂ è acqua ossigenata). Ricetta <b>fissa</b>: sostanza pura.'],
 ['fig', figMateria(), 'L’albero della slide 22. Due domande bastano: la ricetta è fissa? Gli atomi sono tutti dello stesso tipo?'],
 ['ul', ['<b>Elemento</b>: atomi tutti con lo stesso numero di protoni. Non si scompone con reazioni chimiche. Fe, He, ma anche O₂.', '<b>Composto</b>: atomi di elementi <b>diversi</b> legati fra loro in rapporto fisso. Si scompone solo con reazioni chimiche.', '<b>Miscela omogenea</b> (soluzione): uguale in ogni punto. Aria, ottone, acqua e sale.', '<b>Miscela eterogenea</b>: vedi i pezzi. Granito, sabbia e acqua.']],
 ['idea', 'Il composto <b>non</b> somiglia ai suoi elementi. Sodio: metallo che esplode in acqua. Cloro: gas velenoso. Insieme: il sale da cucina (slide 40). Nella miscela invece ognuno resta sé stesso, e per questo la separi con metodi fisici: un magnete, un filtro, l’evaporazione.'],
 ['h', 'La legge di Proust, che è la «ricetta fissa» coi numeri'],
 ['es', 'percentuali dell’acqua (slide 58)', 'Quanto pesa l’idrogeno in 100 g di acqua? H 1,008; O 15,9994.', [
  '<b>Massa di una molecola.</b> 2 · 1,008 + 15,9994 = 18,015 u.',
  '<b>Frazione di H.</b> ' + fr('2 · 1,008', '18,015') + ' = 0,1119.'],
  '11,19 g di H e 88,81 g di O, in qualunque campione d’acqua del mondo. Un nono circa, anche se gli atomi di H sono il doppio: sono leggeri.'],
 ['h', 'Fisico o chimico?'],
 ['p', 'Chiediti: <b>alla fine ho ancora la stessa sostanza?</b>'],
 ['tab', ['Fisica', 'Chimica'], [['il ghiaccio fonde (H₂O resta H₂O)', 'la corrente spezza H₂O in H₂ e O₂'], ['l’alcol evapora', 'l’alcol brucia'], ['pieghi un ferro', 'il ferro arrugginisce']]],
 ['p', 'Le proprietà si dividono anche in un altro modo, che userai in termodinamica. Taglia il campione a metà: se la proprietà resta uguale (temperatura, densità, colore) è <b>intensiva</b>; se si dimezza (massa, volume) è <b>estensiva</b>.'],
 ['p', 'Nota: massa e volume sono estensive, ma il loro <b>rapporto</b>, la densità, è intensivo. Succede sempre: estensiva diviso estensiva dà intensiva.'],
 ['h', 'Allotropi'],
 ['p', 'Stesso elemento, incastri diversi. Grafite e diamante sono solo carbonio, eppure uno scrive e l’altro taglia il vetro. Il perché è alla fine della dispensa 6. Altro esempio: O₂ e O₃, l’ozono.'],
 ['err', 'Chiamare O₂ un composto perché ha due atomi. Sono <b>uguali</b>: è una molecola di un elemento.'],
 ['err', 'Pensare che «omogeneo» voglia dire «puro». L’aria è omogenea ed è una miscela.'],
 ['err', 'Classificare lo sciogliersi del sale come produzione di una sostanza nuova. Fai evaporare l’acqua e il sale è lì.'],
 ['ricorda', ['Le due domande per classificare la materia.', 'Tre differenze fra miscela e composto.', 'Come decidi se una trasformazione è fisica o chimica.', 'Intensiva ed estensiva, con la prova del taglio.']],
 ['prova', [
  ['Bronzo, CO₂, N₂, latte: che cosa sono?', 'Miscela omogenea; composto; elemento; miscela eterogenea (al microscopio si vedono le goccioline di grasso).'],
  ['La temperatura di ebollizione è intensiva?', 'Sì: un bicchiere e una pentola bollono alla stessa temperatura.'],
  ['Un campione ha 11,2% di H e 88,8% di O, un altro 5,9% e 94,1%. Stessa sostanza?', 'No. La prima ricetta è l’acqua, la seconda l’acqua ossigenata.']]]
] },

'd1-3': { domanda: 'Che cosa fa sì che il ferro sia ferro?', pezzi: [
 ['h', 'Tre particelle, tre mestieri'],
 ['tab', ['', 'Carica', 'Massa (u)', 'Che cosa decide'], [['protone', '+1', '1,0073', '<b>chi</b> è l’elemento'], ['neutrone', '0', '1,0087', 'quale <b>isotopo</b>'], ['elettrone', '−1', '0,00055', 'la <b>carica</b> e la chimica']]],
 ['p', 'Protoni e neutroni stanno nel nucleo e pesano. Gli elettroni stanno fuori, occupano quasi tutto lo spazio e non pesano quasi niente (1/1836 di un protone). Se il nucleo fosse una biglia, l’atomo sarebbe uno stadio: dentro, praticamente vuoto.'],
 ['f', '^A_ZX', [['Z', 'numero atomico: i <b>protoni</b>. In basso. Cambia Z, cambia elemento'], ['A', 'numero di massa: protoni + neutroni. In alto'], ['A − Z', 'i neutroni'], ['elettroni', 'Z meno la carica: un catione ne ha persi, un anione ne ha presi']]],
 ['es', 'contare tutto', 'Protoni, neutroni ed elettroni di ⁵⁶Fe³⁺ (Z = 26) e di ³⁷Cl⁻ (Z = 17).', [
  '<b>Ferro.</b> 26 protoni; 56 − 26 = 30 neutroni; elettroni 26 − 3 = 23.',
  '<b>Cloro.</b> 17 protoni; 37 − 17 = 20 neutroni; elettroni 17 + 1 = 18.'],
  'Il segno frega sempre: carica <b>positiva</b>, elettroni in <b>meno</b>.'],
 ['fig', figIsotopi(), 'I tre isotopi del carbonio. Rosa: protoni, sempre 6. Grigi: neutroni. Gli elettroni sono uguali, quindi la chimica è la stessa.'],
 ['h', 'Il peso atomico è una media'],
 ['p', 'Il cloro sulla tavola pesa 35,45, ma nessun atomo di cloro pesa 35,45. In natura ci sono atomi da 35 e da 37, e la tavola riporta la <b>media pesata</b>. Come la media dei voti con i crediti: chi è più abbondante conta di più.'],
 ['f', 'PA = Σ (frazione · massa)', [['frazione', 'l’abbondanza <b>divisa per 100</b>'], ['massa', 'dell’isotopo, in u. 1 u è un dodicesimo della massa di ¹²C: 1,6605 · 10⁻²⁴ g']]],
 ['es', 'il cromo (esercizio 10, slide 78)', '⁵⁰Cr 49,9461 (4,352%); ⁵²Cr 51,9405 (83,764%); ⁵³Cr 52,9407 (9,509%); ⁵⁴Cr 53,9389 (2,375%). Peso atomico?', [
  '<b>A occhio.</b> Domina il 52: verrà circa 52.',
  '<b>Somma.</b> 0,04352 · 49,9461 + 0,83764 · 51,9405 + 0,09509 · 52,9407 + 0,02375 · 53,9389 = 51,996.'],
  '51,996, come la soluzione della prof.'],
 ['h', 'Il pezzo di massa che manca'],
 ['p', 'Pesa i pezzi di un nucleo separati, poi il nucleo intero: il nucleo pesa <b>meno</b>. La massa mancante è diventata energia di legame, quella che tiene insieme il nucleo.'],
 ['f', 'ΔE = Δm · c²', [['Δm', 'difetto di massa, in kg'], ['c', '2,998 · 10⁸ m/s: al quadrato è enorme, quindi basta poca massa']]],
 ['es', 'cloro-37 (slide 67)', 'Il difetto di massa è 0,341 u per atomo. Quanta energia per mole?', [
  '<b>In kg.</b> 0,341 · 1,6605 · 10⁻²⁷ = 5,66 · 10⁻²⁸ kg.',
  '<b>Per atomo.</b> 5,66 · 10⁻²⁸ · (2,998 · 10⁸)² = 5,09 · 10⁻¹¹ J.',
  '<b>Per mole.</b> 5,09 · 10⁻¹¹ · 6,022 · 10²³ = 3,07 · 10¹³ J/mol.'],
  'Circa 3 · 10¹³ J/mol (la slide, senza arrotondare a metà, dà 3,06). Un legame chimico ne vale 10⁵ circa: cento milioni di volte meno. Per questo le reazioni chimiche non toccano i nuclei.'],
 ['slide', 'Slide 51 e 63: il prozio ¹H è dato al <b>99,84%</b>. Il valore giusto è circa 99,98%: con 99,84 e 0,0156 la somma non fa 100. Slide 67: il protone è dato a 932 MeV/c², ma sono circa <b>938</b>; 931,5 è l’equivalente di 1 u.'],
 ['err', 'Cambiare i protoni per fare uno ione. Uno ione cambia <b>elettroni</b>.'],
 ['err', 'Usare 83,764 al posto di 0,83764. Il risultato verrebbe cento volte troppo grande.'],
 ['ricorda', ['Chi decide elemento, isotopo e carica.', 'Come trovi neutroni ed elettroni.', 'Perché i pesi atomici non sono interi.', 'Che cos’è il difetto di massa.']],
 ['prova', [
  ['Due atomi hanno 18 neutroni, uno con Z = 17 e l’altro con Z = 16. Sono isotopi?', 'No: protoni diversi, elementi diversi (Cl e S).'],
  ['Elettroni di S²⁻ (Z = 16)?', '18.'],
  ['Il litio ha isotopi 6 e 7 e peso atomico 6,94. Quale domina?', 'Il 7: la media gli è vicinissima.']]]
] },

'd1-4': { domanda: 'Come conti dei chicchi di riso senza contarli?', pezzi: [
 ['h', 'Li pesi'],
 ['p', 'Se sai che 1000 chicchi pesano 25 g, un sacchetto da 250 g ne ha 10000. Hai <b>contato pesando</b>. Con gli atomi è uguale, solo che il «pacco» standard non è da 1000 ma da <b>6,022 · 10²³</b>. Quel pacco si chiama <b>mole</b>, come una dozzina ma molto più grande.'],
 ['h', 'Perché proprio quel numero'],
 ['p', 'Non è caduto dal cielo: è scelto perché i conti vengano comodi. Un atomo di ¹²C pesa 12 u. Quanti ne servono per fare 12 <b>grammi</b>?'],
 ['passi', 'Da u a grammi (slide 69–70)', [
  ['N = ' + fr('12', '12 · 1,6605 · 10⁻²⁴') + ' = 6,022 · 10²³', 'massa totale diviso massa di un atomo; il 12 si semplifica'],
  ['N_A = 1/u', 'quindi il numero di Avogadro è quante u ci sono in un grammo'],
  ['M (g/mol) = massa in u', 'stesso numero per tutti: H₂O pesa 18 u, una mole di H₂O pesa 18 g']]],
 ['p', 'È questo il trucco: leggi la tavola periodica in u quando pensi a <b>un</b> atomo, in g/mol quando pensi a <b>una mole</b>. Il numero è lo stesso.'],
 ['fig', figPonte(), 'La mole è il ponte. Dai grammi alle particelle non si salta mai direttamente: si passa di lì.'],
 ['f', 'n = ' + fr('m', 'M') + '     n = ' + fr('N', 'N_A'), [['n', 'moli'], ['m', 'massa in <b>grammi</b>'], ['M', 'massa molare in g/mol, sommando i pesi atomici'], ['N', 'numero di particelle'], ['N_A', '6,022 · 10²³ mol⁻¹']]],
 ['idea', 'Moltiplico o divido? Guarda le unità: g diviso g/mol fa mol. Oppure ragiona: le moli sono sempre un numero «umano», le particelle un numero assurdo. Se ti vengono 10⁴⁵ moli hai girato la formula.'],
 ['es', 'grammi → moli → atomi', 'Quanti atomi di ossigeno ci sono in 42,80 g di KMnO₄ (M = 158,03 g/mol)? (Dall’esercizio 3, slide 77.)', [
  '<b>Moli di composto.</b> 42,80/158,03 = 0,2708 mol.',
  '<b>Moli di O.</b> Ogni unità ne ha 4: 4 · 0,2708 = 1,083 mol.',
  '<b>Atomi.</b> 1,083 · 6,022 · 10²³ = 6,52 · 10²³.'],
  '6,52 · 10²³ atomi. Il passaggio da non saltare è il 4: dalla mole di <b>formula</b> alla mole di <b>atomi</b>.'],
 ['es', 'le parentesi (slide 74)', '5,3 mol di Pb(NO₃)₂ (M = 331,20): massa, e moli di Pb, N, O.', [
  '<b>Massa.</b> 5,3 · 331,20 = 1755 g, cioè 1,8 · 10³ g con due cifre.',
  '<b>Contare.</b> Il 2 fuori moltiplica tutta la parentesi: 1 Pb, 2 N, 6 O.',
  '<b>Moli.</b> Pb 5,3; N 2 · 5,3 = 10,6; O 6 · 5,3 = 31,8.'],
  '5,3, 10,6 e 31,8 mol.'],
 ['es', 'quando c’è la densità (esercizio 9, slide 78)', 'Atomi di Si e di N in 1,00 cm³ di Si₃N₄ (densità 3,44 g/cm³, M = 140,28)?', [
  '<b>Volume → massa.</b> 3,44 · 1,00 = 3,44 g.',
  '<b>Massa → moli.</b> 3,44/140,28 = 0,02452 mol.',
  '<b>Moli → unità.</b> 0,02452 · 6,022 · 10²³ = 1,477 · 10²².',
  '<b>Unità → atomi.</b> Si: 3 · 1,477 · 10²² = 4,43 · 10²². N: 4 · 1,477 · 10²² = 5,91 · 10²².'],
  'Come nella slide (5,90 per N, per un arrotondamento). La strada è una catena: ogni anello cambia una sola unità.'],
 ['p', 'Il <b>peso formula</b> è la stessa cosa per i solidi che non hanno molecole, come NaCl: si somma la formula scritta.'],
 ['err', 'Una mole di O₂ pesa 32 g, non 16. «Mole di ossigeno» è ambiguo: di atomi O o di molecole O₂?'],
 ['err', 'Mettere i mg o i kg nella formula con M in g/mol.'],
 ['err', 'Credere che moli uguali pesino uguale. Una dozzina di uova e una dozzina di angurie: stesso numero, pesi diversi.'],
 ['ricorda', ['Che cos’è una mole, con un paragone tuo.', 'Perché u e g/mol hanno lo stesso numero.', 'Le due formule e il disegno del ponte.', 'Come passi da moli di composto a moli di atomi.']],
 ['prova', [
  ['Quante moli sono 36 g di acqua? E di atomi in tutto?', '2 mol di molecole, 6 mol di atomi (tre per molecola).'],
  ['Ha più atomi 1 g di He o 1 g di Fe?', 'He: è più leggero, quindi in un grammo ce ne stanno di più.'],
  ['Massa di una sola molecola di acqua, in grammi?', '18/(6,022 · 10²³) = 2,99 · 10⁻²³ g.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
