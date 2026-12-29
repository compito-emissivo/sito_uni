/* Teoria del Blocco 6 · dispensa 17 (equilibrio chimico), 38 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d17_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, E = Math.exp;

function figBilancia() {
 var A = function (x, y1, y2, c, n) { return T.freccia(x, y1, x, y2, c) + s(x + 8, (y1 + y2) / 2 + 5, n, { g: 13, c: c }); };
 var h = s(24, 20, 'solo reagenti', { g: 13 }) + s(306, 20, 'solo prodotti', { a: 'end', g: 13 }) + T.linea(24, 80, 306, 80, C.tx, 0, 3) + T.linea(165, 66, 165, 94, C.s, 0, 4) + s(165, 58, 'Q = K', { a: 'middle', b: 1, c: C.s });
 h += T.palla(70, 80, 9, C.p) + T.freccia(84, 80, 140, 80, C.p) + s(74, 108, 'Q < K', { a: 'middle', b: 1, c: C.p }) + s(74, 126, 'va a destra', { a: 'middle', g: 13 });
 return T.svg(330, 140, 'Una linea va da solo reagenti a solo prodotti; in mezzo il punto Q uguale K. Da sinistra il sistema va a destra, da destra va a sinistra.', h + T.palla(262, 80, 9, C.d) + T.freccia(248, 80, 190, 80, C.d) + s(256, 108, 'Q > K', { a: 'middle', b: 1, c: C.d }) + s(256, 126, 'va a sinistra', { a: 'middle', g: 13 }));
}
function figCompressione() {
 return [['1 · Equilibrio', 34, 8, 8, 'Q = 8 = K'], ['2 · Schiaccio', 84, 16, 16, 'Q = 16 > K'], ['3 · Si adatta', 84, 18, 12, 'Q = 8 = K']].map(function (z, k) {
  var h = s(100, 18, z[0], { a: 'middle', b: 1 }) + '<path d="M40 30V136H160V30" fill="none" stroke="var(--tx)" stroke-width="2"/>' + T.riq(41, z[1], 118, 8, { f: C.mu, r: 0 }), i, n4 = k === 2 ? 5 : 4, n2 = k === 2 ? 2 : 4, y0 = z[1] + 20, dy = (128 - y0) / 1.5;
  for (i = 0; i < n4; i++) h += T.palla(54 + (i % 3) * 42, y0 + Math.floor(i / 3) * dy, 5, C.p) + T.palla(62 + (i % 3) * 42, y0 + Math.floor(i / 3) * dy, 5, C.p);
  for (i = 0; i < n2; i++) h += T.palla((k === 2 ? [79, 142] : [79, 100, 121, 142])[i], y0 + dy * (i % 2 ? 1.5 : k ? 0.9 : 1.2), 5, C.d);
  return T.svg(200, 194, z[0] + ': pressione di N2O4 ' + z[2] + ' atm, di NO2 ' + z[3] + ' atm, ' + z[4], h + s(100, 155, 'N_2O_4 ' + z[2] + '  ·  NO_2 ' + z[3], { a: 'middle', g: 13 }) + s(100, 182, z[4], { a: 'middle', b: 1, c: k === 1 ? C.rv : C.ok }));
 });
}

SITO.teoria('chimica', 'b6', {
'd17': { filo: 'Finora una reazione «avveniva» e i reagenti finivano. In realtà molte reazioni si <b>fermano a metà strada</b>, con reagenti e prodotti insieme. Questa dispensa dice dove si fermano (K), come capire da che parte andranno (Q), come spostare il punto di arrivo e perché proprio lì: è il ΔG della dispensa 16 che arriva a zero. Tutto il resto del blocco, dal pH alle pile, è la stessa idea con vestiti diversi.' },

'd17-1': { domanda: 'La reazione si è «fermata», ma ci sono ancora reagenti. Perché non continua?', pezzi: [
 ['h', 'Non è ferma: va avanti e indietro uguale'],
 ['p', 'Pensa a una scala mobile che scende mentre tu sali alla stessa velocità. Da fuori sembri fermo, ma stai camminando. L’equilibrio chimico è così: A + B → C + D continua, ma continua anche C + D → A + B, <b>alla stessa velocità</b>. Per questo si dice <b>dinamico</b>.'],
 ['p', 'Come ci si arriva? All’inizio ci sono solo A e B: la reazione diretta va forte e l’inversa è ferma, perché non c’è ancora niente da far tornare indietro. Poi A e B calano e la diretta rallenta; C e D crescono e l’inversa accelera. A un certo punto si pareggiano.'],
 ['fig', [T.grafico({ titolo: 'Quantità', alt: 'Reagenti che calano e prodotti che salgono, fino a due valori costanti e diversi.', x: [0, 6, 'tempo'], y: [0, 1.1, 'mol'], curve: [{ f: function (t) { return 0.35 + 0.65 * E(-1.1 * t); }, c: C.p }, { f: function (t) { return 0.65 * (1 - E(-1.1 * t)); }, c: C.d }], testi: [[3.4, 0.24, 'A e B', { c: C.p }], [3.4, 0.76, 'C e D', { c: C.d }]] }), T.grafico({ titolo: 'Velocità', alt: 'La velocità diretta cala, quella inversa sale, e diventano uguali.', x: [0, 6, 'tempo'], y: [0, 1.1, 'v'], curve: [{ f: function (t) { return 0.4 + 0.6 * E(-1.1 * t); }, c: C.p }, { f: function (t) { return 0.4 - 0.4 * E(-1.1 * t); }, c: C.d }], testi: [[1.1, 0.76, 'diretta', { c: C.p }], [1.4, 0.18, 'inversa', { c: C.d }]] })], 'Slide 7. A sinistra le quantità diventano <b>costanti</b>, non uguali. A destra le velocità diventano <b>uguali</b>.'],
 ['err', 'Dire che all’equilibrio reagenti e prodotti sono uguali. Uguali sono le <b>velocità</b>. Le concentrazioni sono solo costanti.'],
 ['p', 'E un’altra cosa bella: ci arrivi uguale partendo da soli reagenti, da soli prodotti o da un miscuglio. Lo stato di arrivo dipende dalla temperatura e da quanta roba metti in tutto.'],
 ['h', 'La costante K'],
 ['p', 'All’equilibrio le singole concentrazioni cambiano da un esperimento all’altro, ma un certo rapporto viene <b>sempre uguale</b>. È la legge di azione di massa. Per aA + bB ⇌ cC + dD:'],
 ['f', 'K_c = ' + fr('[C]^c · [D]^d', '[A]^a · [B]^b'), [['[C]', 'concentrazione <b>all’equilibrio</b>, in mol/L'], ['a, b, c, d', 'i coefficienti: diventano esponenti'], ['K_c', 'dipende solo dalla temperatura (e da come hai scritto la reazione)']]],
 ['p', 'Con i gas si usano le pressioni parziali e si scrive K_p. La costante <b>termodinamica</b> K è la stessa cosa con ogni pressione divisa per 1 atm e ogni concentrazione divisa per 1 M: così sparisce l’unità di misura. In pratica metti atm e mol/L e scrivi il numero senza unità.'],
 ['p', 'Per passare da K_c a K_p si usa P = cRT, cioè l’equazione dei gas:'],
 ['f', 'K_p = K_c · (RT)^{Δn}', [['Δn', 'moli di gas dei prodotti meno quelle dei reagenti'], ['R', '0,0821 L·atm/(mol·K), perché qui servono atm e litri']]],
 ['h', 'Chi entra e chi no'],
 ['tab', ['Che cos’è', 'In K'], [['gas', 'pressione parziale in atm'], ['specie disciolta', 'concentrazione in mol/L'], ['solido o liquido puro', 'non compare'], ['solvente, se la soluzione è diluita', 'non compare']]],
 ['p', 'Perché il solido no? Perché la sua «concentrazione» è fissa: un pezzo grande o piccolo di calcare ha la stessa densità. Per CaCO₃(s) ⇌ CaO(s) + CO₂(g) resta solo <b>K = P_{CO₂}</b>. A ogni temperatura c’è una sola pressione di CO₂ possibile, che tu abbia messo tanto o poco solido, purché ce ne sia.'],
 ['h', 'Che cosa ti dice il numero'],
 ['ul', ['<b>K enorme</b>: quasi tutto prodotti. H₂ + Cl₂ ⇌ 2HCl ha K = 4 · 10³¹.', '<b>K vicino a 1</b>: un bel miscuglio.', '<b>K minuscola</b>: quasi tutto reagenti. Cl₂ ⇌ 2Cl ha K = 1,2 · 10⁻⁷.']],
 ['slide', 'Nella slide 15 la reazione con K = 3 è descritta con «resa 50% circa». Partendo da quantità uguali dei due reagenti viene circa 63%: x/(1 − x) = √3. Il 50% corrisponde a K = 1.'],
 ['int', 'K segue la reazione <b>come l’hai scritta</b>. La giri: K diventa 1/K. La raddoppi: K diventa K². Sommi due reazioni: le K si <b>moltiplicano</b>. È come Hess, solo che qui si moltiplica perché K sta dentro un logaritmo.'],
 ['es', 'inventato per questa pagina', 'Scrivi K_c per N₂(g) + 3H₂(g) ⇌ 2NH₃(g) e trovala se all’equilibrio [N₂] = 0,20 M, [H₂] = 0,30 M, [NH₃] = 0,12 M.', [
  '<b>Espressione.</b> K_c = ' + fr('[NH₃]²', '[N₂] · [H₂]³') + '. I coefficienti 2 e 3 vanno a esponente.',
  '<b>Numeri.</b> ' + fr('0,12²', '0,20 · 0,30³') + ' = 2,7.'],
  'K_c = 2,7. Per la reazione al contrario sarebbe 1/2,7 = 0,37.'],
 ['err', 'Mettere i solidi in K, o dimenticare gli esponenti. Prima di ogni K controlla le etichette (s), (l), (g), (aq).'],
 ['err', 'Pensare che K grande voglia dire reazione veloce. K dice <b>fin dove</b> arrivi, non in quanto tempo.'],
 ['ricorda', ['Che cosa è uguale e che cosa è costante all’equilibrio.', 'L’espressione di K, e chi non ci entra.', 'Da che cosa dipende K.', 'Che cosa succede a K se giri o raddoppi la reazione.']],
 ['prova', [
  ['Scrivi K per C(s) + CO₂(g) ⇌ 2CO(g).', 'K = P_{CO}²/P_{CO₂}. Il carbonio è solido e non compare.'],
  ['2NO₂ ⇌ N₂O₄ ha K = 0,125. E N₂O₄ ⇌ 2NO₂?', 'L’inverso: 1/0,125 = 8.'],
  ['H₂ + I₂ ⇌ 2HI: K_p e K_c sono diverse?', 'No: Δn = 2 − 2 = 0, quindi sono uguali.']]]
] },

'd17-2': { domanda: 'Hai mescolato un po’ di tutto. La reazione andrà a destra o a sinistra?', pezzi: [
 ['h', 'Q: la fotografia di adesso'],
 ['p', 'Il <b>quoziente di reazione Q</b> ha la stessa identica formula di K. La differenza è che ci metti le concentrazioni <b>di questo momento</b>, non quelle di equilibrio. K è la destinazione, Q è dove sei.'],
 ['fig', figBilancia(), 'Q è più piccolo di K quando ci sono pochi prodotti: ne servono altri, si va a destra.'],
 ['tab', ['Confronto', 'Vuol dire', 'Va verso'], [['Q < K', 'troppi pochi prodotti', 'destra'], ['Q > K', 'troppi prodotti', 'sinistra'], ['Q = K', 'sei arrivato', 'fermo']]],
 ['idea', 'Non impararla come una filastrocca: i prodotti stanno al numeratore. Se Q è piccolo mancano prodotti, quindi si fanno prodotti.'],
 ['slide', 'Nella slide 19 la Q dei gas ha due volte p_C al numeratore: il secondo deve essere p_D, elevato a d.'],
 ['es', 'inventato per questa pagina', 'H₂ + I₂ ⇌ 2HI, K_c = 50. Ora ci sono [H₂] = 0,20 M, [I₂] = 0,10 M, [HI] = 1,2 M. Da che parte va?', [
  '<b>Calcolo Q.</b> ' + fr('1,2²', '0,20 · 0,10') + ' = 72.',
  '<b>Confronto.</b> 72 > 50: troppi prodotti.'],
  'Va a sinistra: un po’ di HI si rispezza in H₂ e I₂.'],
 ['h', 'Trovare le concentrazioni finali'],
 ['p', 'È il problema più comune. Il metodo è sempre lo stesso: una <b>tabella a tre righe</b>, con una sola incognita x.'],
 ['ul', ['<b>Inizio</b>: quello che metti.', '<b>Variazione</b>: −x per i reagenti, +x per i prodotti, ognuno <b>per il suo coefficiente</b>.', '<b>Equilibrio</b>: la somma delle due. Queste vanno dentro K.']],
 ['es', 'caso facile, K inventata', 'CO + H₂O(g) ⇌ CO₂ + H₂ ha K_c = 4,0. Parti da 1,00 M di CO e 1,00 M di H₂O. Che cosa trovi alla fine?', [
  '<b>Tabella.</b> CO: 1,00 − x. H₂O: 1,00 − x. CO₂: x. H₂: x.',
  '<b>Dentro K.</b> ' + fr('x²', '(1,00 − x)²') + ' = 4,0. È un quadrato perfetto: faccio la radice.',
  '<b>Radice.</b> ' + fr('x', '1,00 − x') + ' = 2,0, quindi x = 2,0/3,0 = 0,667 M.',
  '<b>Equilibrio.</b> CO₂ e H₂ 0,667 M; CO e H₂O 1,00 − 0,667 = 0,333 M.',
  '<b>Controllo.</b> 0,667²/0,333² = 4,0. Torna.'],
  'Due terzi si trasformano, un terzo resta. K non è nemmeno grande.'],
 ['es', 'caso con i coefficienti, K inventata', 'N₂O₄(g) ⇌ 2NO₂(g), K = 0,20 con le pressioni in atm. Parti da 2,00 atm di N₂O₄ puro, a volume e temperatura costanti.', [
  '<b>Tabella.</b> N₂O₄: 2,00 − x. NO₂: 2x, perché il coefficiente è 2.',
  '<b>Dentro K.</b> ' + fr('(2x)²', '2,00 − x') + ' = 0,20, cioè 4x² + 0,20x − 0,40 = 0.',
  '<b>Risolvo.</b> x = ' + fr('−0,20 + √(0,04 + 4 · 4 · 0,40)', '2 · 4') + ' = 0,292 atm. L’altra radice è negativa: la butto.',
  '<b>Equilibrio.</b> NO₂: 2 · 0,292 = 0,584 atm. N₂O₄: 2,00 − 0,292 = 1,708 atm.',
  '<b>Controllo.</b> 0,584²/1,708 = 0,20.'],
  'NO₂ 0,584 atm, N₂O₄ 1,708 atm. La pressione totale è salita a 2,29 atm: ci sono più molecole.'],
 ['h', 'La scorciatoia, e quando è lecita'],
 ['p', 'Se K è molto piccola, x è molto piccola, e 1,00 − x è praticamente 1,00. Puoi togliere la x dal denominatore ed evitare l’equazione di secondo grado.'],
 ['p', 'La prof mette una regola precisa (dispensa 18): la scorciatoia vale se <b>x · 50 ≤ C</b>, cioè se x è al massimo il 2% di quello che avevi. Si usa così: prima la applichi, poi <b>verifichi</b>. Se non passa, risolvi l’equazione completa.'],
 ['p', 'Nell’esempio di prima x era 0,292 su 2,00, cioè il 15%: scorciatoia vietata.'],
 ['err', 'Scrivere «2x» in tabella e poi mettere x² in K, dimenticando il quadrato del 2. Se il prodotto vale 2x, al quadrato fa <b>4x²</b>.'],
 ['err', 'Usare la tabella con i grammi, o con le moli quando il volume non si semplifica. In K_c vanno mol/L.'],
 ['int', 'Con un solido c’è una trappola in più. CaCO₃ ⇌ CaO + CO₂ arriva all’equilibrio solo se il solido <b>basta</b>. Se finisce prima, la pressione di CO₂ resta sotto K: Q < K, ma non c’è più niente da decomporre.'],
 ['ricorda', ['Che differenza c’è tra Q e K.', 'I tre casi, ragionando sul numeratore.', 'Le tre righe della tabella e dove vanno i coefficienti.', 'Quando puoi trascurare x, e come lo verifichi.']],
 ['prova', [
  ['Metti solo prodotti nel recipiente. Quanto vale Q all’inizio, e dove va?', 'Il denominatore è zero, Q è infinitamente grande: va a sinistra.'],
  ['E solo reagenti?', 'Q = 0: va a destra.'],
  ['x viene 0,03 con C = 1,00 M. La scorciatoia era lecita?', '0,03 · 50 = 1,5, più grande di 1,00: no, serve l’equazione completa.']]]
] },

'd17-3': { domanda: 'L’ammoniaca si fa meglio a freddo. Allora perché nelle fabbriche si lavora a 450 °C?', pezzi: [
 ['h', 'Il principio di Le Châtelier'],
 ['p', 'Se disturbi un sistema in equilibrio, lui si sposta nel verso che <b>attenua</b> il disturbo. Attenzione: attenua, non annulla.'],
 ['p', 'È una buona guida a occhio. Ma la spiegazione vera è Q contro K, e serve quando l’intuizione ti tradisce. Chiediti sempre: <b>il disturbo ha cambiato Q o ha cambiato K?</b>'],
 ['tab', ['Disturbo', 'Cambia', 'Che cosa succede'], [['aggiungo un reagente', 'Q scende', 'va a destra'], ['aggiungo un prodotto', 'Q sale', 'va a sinistra'], ['tolgo un prodotto', 'Q scende', 'va a destra'], ['schiaccio il gas', 'Q', 'verso meno moli di gas'], ['scaldo', '<b>K</b>', 'verso l’endotermica'], ['catalizzatore', 'niente', 'arriva prima, stesso punto'], ['aggiungo un solido puro', 'niente', 'non si sposta']]],
 ['h', 'Concentrazione'],
 ['p', 'Aggiungi un reagente: il denominatore cresce, Q scende sotto K, la reazione va a destra e ne consuma una parte. Il trucco industriale è il contrario: <b>portare via il prodotto</b> man mano che si forma. Q resta sempre bassa e la reazione non smette mai di andare avanti.'],
 ['h', 'Pressione'],
 ['p', 'Se dimezzi il volume tutte le pressioni raddoppiano. Se i gas a destra e a sinistra sono in numero diverso, Q cambia. La slide 25 ha un esempio perfetto: N₂O₄ ⇌ 2NO₂ con K = 8.'],
 ['fig', figCompressione(), 'Pressioni in atm. Coppie azzurre: N₂O₄. Singole rosa: NO₂. Schiacciando, due NO₂ si uniscono e le molecole diminuiscono.'],
 ['es', 'slide 25', 'A 8 atm di N₂O₄ e 8 atm di NO₂ il sistema è in equilibrio. Dimezzi il volume. Che cosa succede?', [
  '<b>K.</b> 8²/8 = 8.',
  '<b>Subito dopo.</b> Tutte e due a 16 atm: Q = 16²/16 = 16. È più grande di K: va a sinistra.',
  '<b>Quanto.</b> Se si formano y atm di N₂O₄ spariscono 2y di NO₂: ' + fr('(16 − 2y)²', '16 + y') + ' = 8, che dà y = 2.',
  '<b>Alla fine.</b> N₂O₄ 18 atm, NO₂ 12 atm. Controllo: 12²/18 = 8.'],
  'NO₂ è comunque <b>salita</b> rispetto agli 8 atm iniziali: il disturbo è attenuato, non cancellato.'],
 ['ul', ['Più pressione: verso il lato con <b>meno</b> moli di gas.', 'Meno pressione: verso il lato con più moli di gas.', 'Moli di gas uguali: la pressione non sposta niente.']],
 ['err', 'Dire che la pressione cambia K. K dipende <b>solo dalla temperatura</b>. Schiacciando cambia Q.'],
 ['h', 'Temperatura'],
 ['p', 'È l’unico disturbo che cambia K. Tratta il calore come se fosse una sostanza: in una reazione esotermica è un «prodotto», in una endotermica un «reagente». Scaldare è come aggiungerne.'],
 ['ul', ['ΔH > 0 (endotermica): scaldo, K <b>sale</b>.', 'ΔH < 0 (esotermica): scaldo, K <b>scende</b>.']],
 ['p', 'Si vede a occhio: 2NO₂ (rosso bruno) ⇌ N₂O₄ (incolore) è esotermica. Nell’acqua calda la provetta diventa scura, nel ghiaccio si schiarisce (slide 29).'],
 ['h', 'La risposta alla domanda: Haber'],
 ['p', 'N₂ + 3H₂ ⇌ 2NH₃ ha ΔH° = −92,2 kJ e passa da 4 moli di gas a 2. Per la <b>resa</b> converrebbero freddo e alta pressione. Ma a freddo la reazione è così <b>lenta</b> che non faresti ammoniaca in tempi utili.'],
 ['p', 'Quindi è un compromesso: 450 °C e un catalizzatore per la velocità, 200–400 atm per recuperare un po’ di resa. La conversione resta sotto il 50%, ma non è un problema: si separa l’ammoniaca e si rimanda dentro quello che non ha reagito.'],
 ['slide', 'La slide 21 dice che il catalizzatore «non partecipa alla reazione». Più precisamente: partecipa ai passaggi intermedi, ma alla fine viene <b>restituito</b> uguale. Per questo non compare nell’equazione e non sta in K. Accelera andata e ritorno nella stessa misura.'],
 ['int', 'E se aggiungi un gas che non c’entra, come l’argon? A volume costante le pressioni parziali di reagenti e prodotti non cambiano, quindi Q non cambia: nessuno spostamento, anche se la pressione totale è salita. A pressione costante invece il volume aumenta, ed è come espandere.'],
 ['ricorda', ['Il principio di Le Châtelier, con la parola giusta (attenua).', 'Per ogni disturbo: cambia Q o K?', 'L’effetto della pressione e quando è nullo.', 'Perché Haber lavora a 450 °C.']],
 ['prova', [
  ['CaCO₃(s) ⇌ CaO(s) + CO₂(g). Aggiungo altro CaCO₃: si forma più CO₂?', 'No. Il solido non è in Q: la pressione di CO₂ resta K.'],
  ['H₂ + I₂ ⇌ 2HI(g): schiaccio. Dove va?', 'Da nessuna parte: 2 moli di gas prima e 2 dopo.'],
  ['Una reazione endotermica che produce gas: come alzi la resa?', 'Scaldando (K sale) e tenendo la pressione bassa (più moli di gas a destra).']]]
] },

'd17-4': { domanda: 'Perché una reazione si ferma proprio in quel punto e non un po’ prima o un po’ dopo?', pezzi: [
 ['h', 'Perché lì G è al minimo'],
 ['p', 'Dalla dispensa 16: un processo va avanti finché ΔG < 0 e si ferma quando ΔG = 0. Disegna G mentre i reagenti si trasformano in prodotti: non è una discesa dritta, è una <b>conca</b>. Il fondo è l’equilibrio.'],
 ['fig', T.grafico({ titolo: 'La conca di G', alt: 'Energia libera in funzione dell’avanzamento: una conca con il minimo più vicino ai prodotti. A sinistra del minimo Q è minore di K, a destra è maggiore.', x: [0, 10, 'prodotti'], y: [0, 10, 'G'], curve: [{ f: function (x) { return 1.6 + 0.16 * Math.pow(x - 6.5, 2) + (x < 6.5 ? 0.0 : 0.12 * Math.pow(x - 6.5, 2)); }, c: C.p, da: 0.2, a: 9.8 }], seg: [[6.5, 0, 6.5, 1.6, C.s, 1]], punti: [[6.5, 1.6, C.s]], testi: [[2.8, 6.2, 'Q < K: avanti', {}], [7, 6.2, 'Q > K:', {}], [7, 5.2, 'indietro', {}], [4.5, 3.4, 'ΔG = 0, Q = K', { c: C.s }]] }), 'Slide 35. Sull’asse orizzontale a sinistra ci sono i reagenti puri, a destra i prodotti puri.'],
 ['p', 'Il fondo sta in mezzo perché <b>mescolare</b> aumenta l’entropia: un miscuglio di reagenti e prodotti è più «sparso» di una sostanza sola. Così conviene quasi sempre lasciare un po’ di tutto.'],
 ['h', 'La formula'],
 ['p', 'Un gas ideale schiacciato da P_1 a P_2 a temperatura costante cambia G di nRT ln(P_2/P_1). È il −TΔS dell’espansione isoterma. Mettendo insieme questo pezzo per ogni gas (slide 30–31) esce:'],
 ['f', 'ΔG = ΔG° + RT · ln Q', [['ΔG', 'la spinta <b>adesso</b>, con le quantità che hai'], ['ΔG°', 'la spinta se tutti fossero in stato standard (1 atm, 1 M)'], ['Q', 'il quoziente di adesso']]],
 ['passi', 'All’equilibrio (slide 32)', [
  ['0 = ΔG° + RT · ln K', 'ΔG = 0 e Q è diventato K'],
  ['ΔG° = −RT · ln K', 'porto di là'],
  ['ΔG = RT · ln' + fr('Q', 'K'), 'metto insieme le due: il segno dipende solo da chi è più grande']]],
 ['f', 'ΔG° = −RT · ln K', [['R', '8,314 J/(mol·K): ΔG° va in <b>joule</b>'], ['T', 'in kelvin'], ['K', 'costante termodinamica: atm per i gas, mol/L per i soluti']]],
 ['tab', ['ΔG°', 'K', 'All’equilibrio'], [['molto negativo', '≫ 1', 'quasi tutti prodotti'], ['zero', '1', 'miscuglio'], ['molto positivo', '≪ 1', 'quasi tutti reagenti']]],
 ['idea', 'Tieni separati i due ΔG. <b>ΔG°</b> dice dove sta il fondo della conca. <b>ΔG</b> dice da che parte scendi ora. Una reazione con ΔG° positivo può andare avanti benissimo, se parti con pochi prodotti: Q piccola, ln Q molto negativo.'],
 ['es', 'dalle tabelle della prof', 'N₂ + 3H₂ ⇌ 2NH₃ ha ΔG° = −32,8 kJ a 298,15 K. Quanto vale K?', [
  '<b>In joule.</b> ΔG° = −32800 J.',
  '<b>Logaritmo.</b> ln K = ' + fr('32800', '8,314 · 298,15') + ' = 13,23.',
  '<b>Esponenziale.</b> K = e^{13,23} = 5,6 · 10⁵.'],
  'K = 5,6 · 10⁵: a 25 °C l’equilibrio è quasi tutto ammoniaca. Peccato che ci voglia un’eternità.'],
 ['p', 'Nota come un ΔG° modesto dà una K grandissima: c’è di mezzo un’esponenziale. A 25 °C bastano 5,7 kJ per moltiplicare K per 10.'],
 ['h', 'Come cambia K con la temperatura'],
 ['passi', 'Da ΔG° a van ’t Hoff (slide 36)', [
  ['ln K = −' + fr('ΔG°', 'RT') + ' = −' + fr('ΔH°', 'RT') + ' + ' + fr('ΔS°', 'R'), 'perché ΔG° = ΔH° − TΔS°'],
  ['ln' + fr('K_2', 'K_1') + ' = −' + fr('ΔH°', 'R') + ' · (' + fr('1', 'T_2') + ' − ' + fr('1', 'T_1') + ')', 'la scrivo a T_2 e a T_1 e sottraggo: ΔS° sparisce']]],
 ['p', 'È il principio di Le Châtelier con i numeri. Se ΔH° < 0 e scaldi, la parentesi è negativa, i due meno più quello di ΔH° danno un risultato negativo: K_2 < K_1.'],
 ['es', 'Haber a 450 °C', 'K a 298,15 K vale 5,6 · 10⁵ e ΔH° = −92,2 kJ. Quanto vale a 723,15 K?', [
  '<b>Parentesi.</b> 1/723,15 − 1/298,15 = −1,971 · 10⁻³ K⁻¹.',
  '<b>Logaritmo del rapporto.</b> ' + fr('92200', '8,314') + ' · (−1,971 · 10⁻³) = −21,9.',
  '<b>Rapporto.</b> K_2/K_1 = e^{−21,9} = 3,1 · 10⁻¹⁰.',
  '<b>K_2.</b> 5,6 · 10⁵ · 3,1 · 10⁻¹⁰ = 1,7 · 10⁻⁴.'],
  'Circa 2 · 10⁻⁴: nove o dieci ordini di grandezza in meno. Ecco perché servono centinaia di atmosfere. È una stima: su 425 gradi ΔH° non è davvero costante.'],
 ['h', 'L’attività, in due parole'],
 ['p', 'L’<b>attività a</b> è la «concentrazione che conta davvero» rispetto allo stato standard. Serve a scrivere una K unica per tutti:'],
 ['tab', ['Specie', 'Attività'], [['gas ideale', 'P/1 atm'], ['soluto diluito', '[X]/1 M'], ['solido o liquido puro', '1'], ['gas o soluto non ideale', 'come sopra, per un coefficiente γ']]],
 ['p', 'Quindi i solidi non «spariscono» da K per magia: ci sono, ma valgono 1.'],
 ['err', 'Usare ΔG° in kJ con R in J. ln K verrebbe 0,013 invece di 13,2, e K = 1,01. Se ti viene K quasi uguale a 1 con un ΔG° di decine di kJ, hai fatto questo.'],
 ['err', 'Mettere °C in van ’t Hoff, o invertire T_1 e T_2. Controllo rapido finale: esotermica scaldata, K deve scendere.'],
 ['err', 'Dire «ΔG° > 0, quindi non si forma niente». Si forma poco, ma si forma: finché Q < K si va avanti.'],
 ['ricorda', ['La differenza tra ΔG e ΔG°.', 'La formula che lega ΔG° e K, con le unità.', 'Perché l’equilibrio sta sul fondo di una conca.', 'Van ’t Hoff: come controlli il segno a mente.']],
 ['prova', [
  ['ΔG° = 0: quanto vale K?', '1, perché ln 1 = 0. Per il calcare succede a circa 1110 K: lì la pressione di CO₂ è 1 atm.'],
  ['K = 100 a 298,15 K. ΔG°?', '−8,314 · 298,15 · ln 100 = −11415 J, circa −11,4 kJ.'],
  ['Q = 5 e K = 2: che segno ha ΔG?', 'Positivo, perché ln(5/2) > 0: spontanea è la reazione inversa.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
