/* Teoria del Blocco 6 · dispensa 18 (equilibri ionici), 32 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d18_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;
function L10(x) { return Math.log(x) / Math.LN10; }

/* Scala del pH con dei segnali sopra e sotto. */
function figScala(segni, alt) {
 var X = function (p) { return 20 + p * 21; }, h = T.linea(20, 70, 314, 70, C.tx, 0, 3), i;
 for (i = 0; i <= 14; i += 1) h += T.linea(X(i), 65, X(i), 75, C.tx) + (i % 2 && i !== 7 ? '' : s(X(i), 93, '' + i, { a: 'middle', g: 13 }));
 h += s(20, 116, 'acido', { b: 1, c: C.d }) + s(167, 116, 'neutro', { a: 'middle', b: 1 }) + s(314, 116, 'basico', { a: 'end', b: 1, c: C.p });
 segni.forEach(function (z) { h += T.palla(X(z[0]), 70, 6, z[2]) + s(X(z[0]), z[3] || 52, z[1], { a: 'middle', g: 13, c: z[2] }); });
 return T.svg(334, 128, alt, h);
}
function figProtone() {
 var h = T.riq(10, 34, 66, 40, { c: C.d }) + s(43, 60, 'HA', { a: 'middle', b: 1, c: C.d }) + s(88, 60, '+', { a: 'middle' }) + T.riq(100, 34, 56, 40, { c: C.p }) + s(128, 60, 'B', { a: 'middle', b: 1, c: C.p }) + s(170, 60, '⇌', { a: 'middle', g: 18 });
 h += T.riq(184, 34, 56, 40, { c: C.p }) + s(212, 60, 'A⁻', { a: 'middle', b: 1, c: C.p }) + s(252, 60, '+', { a: 'middle' }) + T.riq(264, 34, 66, 40, { c: C.d }) + s(297, 60, 'BH⁺', { a: 'middle', b: 1, c: C.d });
 h += '<path d="M43 32C55 8 112 8 124 28" fill="none" stroke="' + C.s + '" stroke-width="2"/>' + T.freccia(120, 21, 126, 32, C.s) + s(84, 28, 'H⁺', { a: 'middle', b: 1, c: C.s });
 h += s(43, 94, 'acido 1', { a: 'middle', g: 13 }) + s(128, 94, 'base 2', { a: 'middle', g: 13 }) + s(212, 94, 'base 1', { a: 'middle', g: 13 }) + s(297, 94, 'acido 2', { a: 'middle', g: 13 });
 return T.svg(340, 106, 'L’acido HA passa un protone alla base B; restano la base A meno e l’acido BH più', h);
}
var Ka = 1.75e-5;
function alfa(c) { return 100 * (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2 / c; }

SITO.teoria('chimica', 'b6', {
'd18': { filo: 'È la dispensa 17 applicata all’acqua. C’è <b>un</b> equilibrio sempre presente, quello dell’acqua con se stessa, e tutto il pH è capire chi lo disturba. Gli acidi forti lo travolgono, i deboli hanno un equilibrio loro, i sali a volte sembrano neutri e non lo sono. Le formule sono quattro o cinque: il difficile è riconoscere <b>in che caso sei</b>.' },

'd18-1': { domanda: 'L’acqua pura ha pH 7. Chi ha deciso proprio 7?', pezzi: [
 ['h', 'L’acqua si rompe da sola'],
 ['p', 'Ogni tanto una molecola d’acqua strappa un protone a un’altra: 2H₂O ⇌ H₃O⁺ + OH⁻. Succede pochissimo: in acqua pura a 25 °C è ionizzata circa <b>una molecola su 550 milioni</b>. Ma basta a definire tutto.'],
 ['f', 'K_w = [H₃O⁺] · [OH⁻] = 10⁻¹⁴', [['K_w', 'prodotto ionico dell’acqua, <b>a 25 °C</b>'], ['[H₃O⁺]', 'ioni idronio in mol/L: è l’H⁺ attaccato a una molecola d’acqua']]],
 ['p', 'L’acqua al denominatore non c’è perché è il solvente. In acqua pura i due ioni nascono in coppia, quindi sono uguali: ognuno vale √(10⁻¹⁴) = 10⁻⁷ M. Il 7 viene da lì.'],
 ['idea', 'Il prodotto è <b>sempre</b> 10⁻¹⁴, qualunque cosa sciogli. È un’altalena: se [H₃O⁺] sale di dieci volte, [OH⁻] scende di dieci volte. In un acido ci sono ancora OH⁻, solo pochissimi.'],
 ['h', 'Il pH'],
 ['p', 'Lavorare con 0,00000001 è scomodo, quindi si prende il logaritmo e si cambia segno.'],
 ['f', 'pH = −log[H₃O⁺]', [['log', 'in base 10, non ln']]],
 ['f', 'pH + pOH = 14', [['pOH', '−log[OH⁻]: spesso si trova prima questo'], ['14', 'solo a 25 °C, perché K_w cambia con T']]],
 ['fig', figScala([[1, 'HCl 0,1 M', C.d, 36], [7, 'acqua', C.tx], [13, 'NaOH 0,1 M', C.p, 36]], 'Scala del pH da 0 a 14: HCl 0,1 molare a 1, acqua a 7, NaOH 0,1 molare a 13'), 'pH basso = acido. Ogni passo vale <b>un fattore 10</b>: pH 3 è cento volte più acido di pH 5.'],
 ['es', 'solo la conversione', 'Una soluzione ha pH 3,20. Quanto valgono [H₃O⁺] e [OH⁻]?', [
  '<b>Tolgo il log.</b> [H₃O⁺] = 10^{−3,20} = 6,3 · 10⁻⁴ M.',
  '<b>L’altra dal pOH.</b> pOH = 14 − 3,20 = 10,80, quindi [OH⁻] = 10^{−10,80} = 1,6 · 10⁻¹¹ M.',
  '<b>Controllo.</b> 6,3 · 10⁻⁴ · 1,6 · 10⁻¹¹ = 1,0 · 10⁻¹⁴.'],
  '6,3 · 10⁻⁴ M e 1,6 · 10⁻¹¹ M.'],
 ['h', 'Chi è acido e chi è base'],
 ['tab', ['Teoria', 'Acido', 'Base'], [['Arrhenius', 'in acqua dà H⁺', 'in acqua dà OH⁻'], ['Brønsted–Lowry', '<b>cede</b> H⁺', '<b>prende</b> H⁺']]],
 ['p', 'Con Arrhenius l’ammoniaca è un mistero: NH₃ non contiene OH, eppure è basica. Con Brønsted è ovvio: NH₃ prende un protone all’acqua, e l’OH⁻ è quello che resta <b>dell’acqua</b>.'],
 ['fig', figProtone(), 'Un acido che ha dato il protone diventa una base, e viceversa: HA/A⁻ e BH⁺/B sono <b>coppie coniugate</b>.'],
 ['p', 'I due membri di una coppia differiscono di <b>un solo H⁺</b>: HF/F⁻, NH₄⁺/NH₃, H₃O⁺/H₂O. L’acqua fa tutte e due le parti, dà e prende: è <b>anfotera</b>.'],
 ['h', 'Quanto è forte'],
 ['p', 'La forza è una costante di equilibrio con l’acqua, tutto qui:'],
 ['f', 'K_a = ' + fr('[H₃O⁺] · [A⁻]', '[HA]'), [['K_a', 'grande = cede il protone volentieri. Per una base: K_b = [BH⁺] · [OH⁻]/[B]']]],
 ['ul', ['<b>Forti</b>: si dissociano del tutto, K_a enorme. HCl, HBr, HI, HNO₃, HClO₄, H₂SO₄ (primo protone); NaOH, KOH, Ca(OH)₂.', '<b>Deboli</b>: si dissociano in parte. CH₃COOH (1,75 · 10⁻⁵), HF (6,80 · 10⁻⁴); NH₃ (1,75 · 10⁻⁵).']],
 ['slide', 'Slide 11: H₃PO₄ è tra i forti, ma la sua prima K_a è circa 7 · 10⁻³, più bassa di HClO₂ che è tra i deboli. Trattalo come debole. Slide 10: a HClO è dato 2,30 · 10⁻¹¹, che nelle tabelle è il valore di HIO; per HClO si trova circa 3 · 10⁻⁸. Se il testo dà una K, usa quella.'],
 ['slide', 'Slide 8: per HF 0,02 + NH₃ 0,01 è scritto 0,00198. Con le K della slide 10 la costante è K_a·K_b/K_w ≈ 1,2 · 10⁶, quindi reagisce praticamente tutto: circa 0,01, come nell’altro esempio con CH₃NH₂.'],
 ['err', 'Confondere <b>forte</b> con <b>concentrato</b>. Forte dice quanta parte si dissocia, concentrato quanto ne hai messo. HCl 10⁻⁵ M è un acido forte, ma la soluzione è appena acida.'],
 ['ricorda', ['K_w: che cosa moltiplica e quanto vale.', 'Come passi da pH a concentrazione e viceversa.', 'Acido e base secondo Brønsted, e che cos’è una coppia coniugata.', 'La lista degli acidi forti.']],
 ['prova', [
  ['Qual è la base coniugata di HSO₄⁻? E l’acido coniugato?', 'Tolgo un H⁺: SO₄²⁻. Ne aggiungo uno: H₂SO₄.'],
  ['[OH⁻] = 10⁻³ M. pH?', 'pOH 3, quindi pH 11.'],
  ['A 60 °C K_w è più grande. L’acqua pura è acida?', 'No: il pH scende sotto 7, ma [H₃O⁺] = [OH⁻], quindi è ancora neutra. Neutro vuol dire uguali, non «7».']]]
] },

'd18-2': { domanda: 'HCl 10⁻⁸ M: la formula dà pH 8. Un acido può essere basico?', pezzi: [
 ['h', 'Il caso normale è facilissimo'],
 ['p', 'Un acido forte si dissocia tutto. Se metti 0,010 mol/L di HCl, hai 0,010 mol/L di H₃O⁺. Nessun equilibrio da risolvere.'],
 ['f', '[H₃O⁺] = C_a', [['C_a', 'concentrazione dell’acido <b>forte</b>, con un solo protone, almeno 10⁻⁵ M']]],
 ['p', 'Per una base forte è uguale con OH⁻, poi giri: pH = 14 − pOH. Attento a <b>quanti OH</b> dà ogni formula: Ca(OH)₂ ne dà due, quindi [OH⁻] = 2C_b.'],
 ['es', 'due conti veloci', 'Trova il pH di HCl 0,020 M e di Ca(OH)₂ 0,0050 M.', [
  '<b>HCl.</b> [H₃O⁺] = 0,020 M; pH = −log 0,020 = 1,70.',
  '<b>Ca(OH)₂.</b> [OH⁻] = 2 · 0,0050 = 0,010 M; pOH = 2,00; pH = 14 − 2,00 = 12,00.'],
  'pH 1,70 e pH 12,00.'],
 ['h', 'Quando la formula facile si rompe'],
 ['p', 'Con HCl 10⁻⁸ M verrebbe pH 8, cioè basico. Assurdo: hai aggiunto un acido. L’errore è aver dimenticato che <b>l’acqua ne fa già 10⁻⁷ da sola</b>, dieci volte più di quello che hai messo tu.'],
 ['passi', 'Contando tutti e due (slide 12–13)', [
  ['[OH⁻] = x', 'gli OH⁻ vengono solo dall’acqua'],
  ['[H₃O⁺] = C_a + x', 'quelli dell’acido più quelli dell’acqua'],
  ['(C_a + x) · x = K_w', 'il prodotto ionico vale sempre'],
  ['x² + C_a · x − K_w = 0', 'equazione di secondo grado; prendo la radice positiva']]],
 ['f', '[H₃O⁺] = ' + fr('C_a + √(C_a² + 4K_w)', '2'), [['4K_w', '4 · 10⁻¹⁴: conta solo se C_a² è altrettanto piccolo']]],
 ['tab', ['C_a', 'Che cosa usi'], [['10⁻⁵ M o più', '[H₃O⁺] = C_a'], ['tra 4 · 10⁻⁹ e 10⁻⁵ M', 'la formula completa'], ['4 · 10⁻⁹ M o meno', 'pH 7: comanda l’acqua']]],
 ['p', 'Sono i limiti della prof: vengono dal solito criterio del 50, cioè un termine è trascurabile se è almeno 50 volte più piccolo.'],
 ['fig', T.grafico({ alt: 'Il pH di un acido forte cresce con la diluizione ma si appiattisce a 7. La formula facile, tratteggiata, continuerebbe oltre 7.', x: [2, 9, '−log C_a'], y: [2, 9.4, 'pH'], tx: [[3, '3'], [5, '5'], [7, '7']], ty: [[3, '3'], [5, '5'], [7, '7']], curve: [{ f: function (x) { var c = Math.pow(10, -x); return -L10((c + Math.sqrt(c * c + 4e-14)) / 2); }, c: C.p }, { f: function (x) { return x; }, c: C.rv, da: 5.8, a: 9, tr: 1 }], testi: [[5.2, 8.5, 'formula facile', { c: C.rv }], [7.1, 6.2, 'vero', { c: C.p }]] }), 'Più diluisci, più ti avvicini a 7 <b>da sotto</b>, senza mai superarlo.'],
 ['es', 'il caso della domanda', 'HCl 1,0 · 10⁻⁸ M: qual è il pH?', [
  '<b>Riconosco il caso.</b> 10⁻⁸ sta fra 4 · 10⁻⁹ e 10⁻⁵: formula completa.',
  '<b>Radice.</b> √(10⁻¹⁶ + 4 · 10⁻¹⁴) = 2,002 · 10⁻⁷.',
  '<b>Formula.</b> ' + fr('0,10 · 10⁻⁷ + 2,002 · 10⁻⁷', '2') + ' = 1,05 · 10⁻⁷ M.',
  '<b>pH.</b> −log(1,05 · 10⁻⁷) = 6,98.'],
  'pH 6,98: acido, ma di un soffio. Per 10⁻⁷ M verrebbe 1,62 · 10⁻⁷ M e pH 6,79.'],
 ['slide', 'Le slide 16 e 18 danno 6,95 per 10⁻⁷ M e 6,9995 per 10⁻⁸ M. Non tornano con la <b>loro stessa</b> formula completa. L’origine è lo sviluppo della slide 15, dove dividendo per 2 si perde il termine C_a/2. I valori giusti sono 6,79 e 6,98: puoi rifarli con la calcolatrice in mezzo minuto.'],
 ['h', 'Quando mescoli acido e base'],
 ['p', 'Forte con forte: prima si <b>neutralizzano</b>, H₃O⁺ + OH⁻ → 2H₂O, fino a che uno finisce. Il pH lo fa quello che avanza. È un problema di reagente limitante, non di equilibrio.'],
 ['es', 'inventato per questa pagina', '50 mL di HCl 0,10 M e 30 mL di NaOH 0,10 M. pH finale?', [
  '<b>Moli.</b> HCl: 0,050 · 0,10 = 0,0050. NaOH: 0,030 · 0,10 = 0,0030.',
  '<b>Avanzano.</b> 0,0050 − 0,0030 = 0,0020 mol di H₃O⁺.',
  '<b>Volume totale.</b> 0,080 L, quindi 0,0020/0,080 = 0,025 M.',
  '<b>pH.</b> −log 0,025 = 1,60.'],
  'pH 1,60.'],
 ['err', 'Fare la media dei pH. Il pH è un logaritmo: si sommano e si sottraggono le <b>moli</b>, mai i pH.'],
 ['err', 'Dimenticare il volume totale dopo aver mescolato, o il 2 di Ca(OH)₂.'],
 ['ricorda', ['La formula facile e quando vale.', 'Perché HCl 10⁻⁸ M non ha pH 8.', 'Da dove viene la formula completa (tre righe).', 'Il procedimento per un miscuglio acido forte + base forte.']],
 ['prova', [
  ['NaOH 10⁻³ M: pH?', 'pOH 3, pH 11.'],
  ['HNO₃ 10⁻¹⁰ M: pH?', 'Praticamente 7: sotto 4 · 10⁻⁹ M comanda l’acqua.'],
  ['Diluisci 100 volte HCl 0,010 M. Di quanto cambia il pH?', 'Da 2 a 4: due unità, perché 100 = 10².']]]
] },

'd18-3': { domanda: 'Se diluisci l’aceto diventa meno acido, eppure l’acido si dissocia di più. Come fanno a essere vere tutte e due?', pezzi: [
 ['h', 'Un acido debole è un equilibrio'],
 ['p', 'L’acido acetico cede il protone malvolentieri: HA + H₂O ⇌ H₃O⁺ + A⁻ si ferma molto presto. È la tabella a tre righe della dispensa 17, con K_a al posto di K.'],
 ['passi', 'Dalla tabella alla formula (slide 19)', [
  ['[H₃O⁺] = x,  [A⁻] = x,  [HA] = C_a − x', 'parto da C_a; trascuro gli H₃O⁺ dell’acqua: ipotesi 1'],
  ['K_a = ' + fr('x²', 'C_a − x'), 'li metto nella costante'],
  ['K_a ≈ ' + fr('x²', 'C_a'), 'se x è piccola rispetto a C_a: ipotesi 2'],
  ['x = √(K_a · C_a)', 'ricavo x']]],
 ['f', '[H₃O⁺] = √(K_a · C_a)', [['K_a', 'dell’acido debole'], ['C_a', 'quello che hai messo, non quello che resta']]],
 ['p', 'L’ipotesi 2 va <b>controllata dopo</b>, con il criterio della prof: 50 · [H₃O⁺] ≤ C_a. Se non passa, equazione completa:'],
 ['f', '[H₃O⁺] = ' + fr('−K_a + √(K_a² + 4K_a · C_a)', '2'), [['50', 'vuol dire accettare al massimo il 2% di acido dissociato']]],
 ['h', 'Il grado di dissociazione'],
 ['p', 'α è la <b>frazione</b> di molecole che si sono rotte: α = [H₃O⁺]/C_a. Zero: nessuna. Uno: tutte, come in un acido forte.'],
 ['es', 'slide 21–22', 'Acido acetico 10⁻³ M, K_a = 1,75 · 10⁻⁵. Trova pH e α.', [
  '<b>Provo la formula corta.</b> √(1,75 · 10⁻⁵ · 10⁻³) = 1,32 · 10⁻⁴ M.',
  '<b>Controllo.</b> 50 · 1,32 · 10⁻⁴ = 6,6 · 10⁻³, più grande di 10⁻³. Non vale.',
  '<b>Formula completa.</b> ' + fr('−1,75 · 10⁻⁵ + √(3,06 · 10⁻¹⁰ + 7,00 · 10⁻⁸)', '2') + ' = 1,24 · 10⁻⁴ M.',
  '<b>pH e α.</b> pH = 3,91; α = 1,24 · 10⁻⁴/10⁻³ = 0,124.'],
  'pH 3,91, dissociato il 12,4%.'],
 ['es', 'lo stesso acido, più concentrato', 'Acido acetico 0,10 M.', [
  '<b>Formula corta.</b> √(1,75 · 10⁻⁵ · 0,10) = 1,32 · 10⁻³ M.',
  '<b>Controllo.</b> 50 · 1,32 · 10⁻³ = 0,066, minore di 0,10. Vale.',
  '<b>pH e α.</b> pH = 2,88; α = 0,0132.'],
  'pH 2,88, dissociato solo l’1,3%.'],
 ['fig', T.grafico({ alt: 'Percentuale di acido acetico dissociato in funzione della diluizione: 1,3 per cento a 0,1 molare, 12,4 per cento a un millesimo molare, quasi 100 per cento a diluizioni estreme.', x: [0, 7, '−log C_a'], y: [0, 100, 'α (%)'], tx: [[1, '1'], [3, '3'], [5, '5']], ty: [[50, '50'], [100, '100']], curve: [{ f: function (x) { return alfa(Math.pow(10, -x)); }, c: C.p }], punti: [[1, alfa(0.1), C.s], [3, alfa(0.001), C.s]], testi: [[0.7, 11, '1,3%', { c: C.s }], [2, 24, '12,4%', { c: C.s }]] }), 'Acido acetico. Verso destra è più diluito: si dissocia una parte sempre maggiore.'],
 ['idea', 'Ecco la risposta. Da 0,10 a 0,001 M la <b>frazione</b> dissociata sale di dieci volte, ma il <b>totale</b> è sceso di cento. Il prodotto cala: meno H₃O⁺, meno acido. Con Le Châtelier: a destra ci sono due particelle, a sinistra una; diluendo si va verso le due.'],
 ['f', 'K_a = ' + fr('n₀', 'V') + ' · ' + fr('α²', '1 − α'), [['n₀/V', 'è C_a. Se V cresce, α deve crescere per tenere fissa K_a']]],
 ['h', 'Le basi deboli'],
 ['p', 'Identico, con OH⁻: [OH⁻] = √(K_b · C_b), poi pOH, poi pH.'],
 ['es', 'K della slide 10', 'NH₃ 0,10 M, K_b = 1,75 · 10⁻⁵.', [
  '<b>OH⁻.</b> √(1,75 · 10⁻⁵ · 0,10) = 1,32 · 10⁻³ M (il controllo passa come prima).',
  '<b>pOH.</b> 2,88.', '<b>pH.</b> 14 − 2,88 = 11,12.'],
  'pH 11,12.'],
 ['h', 'Debole e forte insieme'],
 ['p', 'Se nell’acido acetico metti HCl, gli H₃O⁺ di HCl spingono l’equilibrio <b>a sinistra</b>: l’acido debole si dissocia ancora meno. È l’effetto dello <b>ione comune</b>, che ritrovi identico nella dispensa 19.'],
 ['es', 'slide 25–27', 'Acido acetico 0,10 M con HCl 10⁻³ M. pH?', [
  '<b>Tabella.</b> [H₃O⁺] = 10⁻³ + x; [A⁻] = x; [HA] ≈ 0,10.',
  '<b>Equazione.</b> x · (10⁻³ + x) = 1,75 · 10⁻⁶.',
  '<b>Risolvo.</b> x = ' + fr('−10⁻³ + √(10⁻⁶ + 7,00 · 10⁻⁶)', '2') + ' = 9,14 · 10⁻⁴ M.',
  '<b>Totale.</b> 1,00 · 10⁻³ + 9,14 · 10⁻⁴ = 1,914 · 10⁻³ M; pH = 2,72.'],
  'pH 2,72. L’acetico da solo ne dava 1,32 · 10⁻³, qui solo 9,1 · 10⁻⁴: α scende da 0,0132 a 0,0091.'],
 ['err', 'Usare √(K_a · C_a) con un acido <b>forte</b>, o [H₃O⁺] = C_a con uno debole. La prima domanda di ogni esercizio è: forte o debole?'],
 ['err', 'Per una base, scrivere −log di √(K_b · C_b) e chiamarlo pH. È il <b>pOH</b>.'],
 ['ricorda', ['La formula corta e il controllo che devi fare dopo.', 'Che cos’è α.', 'Perché diluendo α sale ma l’acidità scende.', 'Che cosa succede se aggiungi un acido forte.']],
 ['prova', [
  ['Stessa concentrazione, K_a 10⁻³ e 10⁻⁵: chi ha il pH più basso?', 'Quello con K_a 10⁻³: è più forte, dà più H₃O⁺.'],
  ['Un acido debole 0,10 M ha pH 3,00. K_a circa?', 'x = 10⁻³; il controllo passa. K_a ≈ (10⁻³)²/0,10 = 10⁻⁵.'],
  ['Perché un acido debole 0,10 M ha pH più alto di HCl 0,10 M?', 'Solo una piccola parte si dissocia: meno H₃O⁺ in soluzione.']]]
] },

'd18-4': { domanda: 'Sciogli un sale, niente acidi né basi. Come fa il pH a non essere 7?', pezzi: [
 ['h', 'Il sale si separa, e poi gli ioni reagiscono'],
 ['p', 'Un sale solubile in acqua si separa del tutto nei suoi ioni. Poi guarda gli ioni <b>uno alla volta</b> e chiedi: da dove vieni? Uno ione è il coniugato di un acido o di una base.'],
 ['idea', 'Regola dell’altalena: più l’acido è <b>forte</b>, più la sua base coniugata è <b>debole</b>. Cl⁻ viene da HCl, che ha buttato via il protone volentieri: non lo rivuole. F⁻ viene da HF, che lo teneva stretto: se può, se lo riprende dall’acqua.'],
 ['p', 'Quando lo ione strappa (o cede) un protone all’acqua si parla di <b>idrolisi</b>: F⁻ + H₂O ⇌ HF + OH⁻. Compaiono OH⁻: la soluzione diventa basica.'],
 ['tab', ['Sale di', 'Esempio', 'pH'], [['acido forte + base forte', 'NaCl', '7'], ['acido debole + base forte', 'CH₃COONa', 'sopra 7'], ['acido forte + base debole', 'NH₄Cl', 'sotto 7'], ['debole + debole', 'NH₄F', 'vince il più forte dei due']]],
 ['p', 'Trucco per ricordare: comanda il <b>forte</b>. Base forte, basico. Acido forte, acido.'],
 ['fig', figScala([[5.12, 'NH₄Cl', C.d], [7, 'NaCl', C.tx, 34], [8.88, 'CH₃COONa', C.p]], 'Scala del pH: cloruro d’ammonio 0,10 molare a 5,12, cloruro di sodio a 7, acetato di sodio a 8,88'), 'Tre sali, tutti 0,10 M, a 25 °C. Nessuno contiene un acido o una base «in bottiglia».'],
 ['h', 'La costante di idrolisi'],
 ['passi', 'Perché vale K_w/K_a (slide 28)', [
  ['K_i = ' + fr('[HA] · [OH⁻]', '[A⁻]'), 'A⁻ + H₂O ⇌ HA + OH⁻'],
  ['K_i = ' + fr('[HA]', '[A⁻] · [H₃O⁺]') + ' · [OH⁻] · [H₃O⁺]', 'moltiplico sopra e sotto per [H₃O⁺]'],
  ['K_i = ' + fr('K_w', 'K_a'), 'il primo pezzo è 1/K_a, il secondo è K_w']]],
 ['f', 'K_i = ' + fr('K_w', 'K_a') + '  oppure  ' + fr('K_w', 'K_b'), [['K_w/K_a', 'per l’anione di un acido debole: è la <b>sua K_b</b>'], ['K_w/K_b', 'per il catione di una base debole: è la <b>sua K_a</b>']]],
 ['p', 'Da qui niente di nuovo: lo ione si tratta come una base debole (o un acido debole) qualunque, con la radice della pagina precedente.'],
 ['es', 'anione basico', 'CH₃COONa 0,10 M, K_a dell’acetico 1,75 · 10⁻⁵. pH?', [
  '<b>Chi reagisce.</b> Na⁺ no. CH₃COO⁻ sì, e fa OH⁻.',
  '<b>K_i.</b> 10⁻¹⁴/(1,75 · 10⁻⁵) = 5,71 · 10⁻¹⁰.',
  '<b>OH⁻.</b> √(5,71 · 10⁻¹⁰ · 0,10) = 7,56 · 10⁻⁶ M.',
  '<b>pH.</b> pOH = 5,12; pH = 14 − 5,12 = 8,88.'],
  'pH 8,88: basico, come previsto.'],
 ['es', 'slide 31, con il conto corretto', 'NH₄Cl 0,10 M, K_b di NH₃ 1,75 · 10⁻⁵. pH?', [
  '<b>Chi reagisce.</b> Cl⁻ no. NH₄⁺ sì: NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺.',
  '<b>K_i.</b> 10⁻¹⁴/(1,75 · 10⁻⁵) = 5,71 · 10⁻¹⁰.',
  '<b>H₃O⁺.</b> √(5,71 · 10⁻¹⁰ · 0,10) = 7,56 · 10⁻⁶ M.',
  '<b>pH.</b> 5,12.'],
  'pH 5,12: acido.'],
 ['slide', 'Nella slide 29 la divisione 10⁻¹⁴/(1,75 · 10⁻⁵) è scritta uguale a 1,73 · 10⁻¹⁰, ma fa <b>5,71 · 10⁻¹⁰</b>. L’errore passa alla slide 31, che dà pH 5,38 invece di 5,12. Il metodo è giusto, è sbagliato solo il numero.'],
 ['p', 'Le K_a e K_b delle due tabelle sono uguali per puro caso (acetico e ammoniaca), quindi i due sali sono simmetrici: 8,88 e 5,12 sommano a 14. Non è una regola.'],
 ['h', 'La trattazione generale'],
 ['p', 'La slide 32 mostra il metodo che funziona <b>sempre</b>, senza ipotesi. Quattro incognite ([HA], [A⁻], [H₃O⁺], [OH⁻]) e quattro equazioni:'],
 ['ul', ['la costante K_a;', 'il prodotto ionico K_w;', 'la <b>massa</b>: C_a = [HA] + [A⁻], l’acido o è intero o è rotto;', 'la <b>carica</b>: [H₃O⁺] = [A⁻] + [OH⁻], la soluzione è neutra in totale.']],
 ['p', 'A mano è lunga. Le formule corte sono questa, con i termini piccoli buttati via.'],
 ['int', 'Che cosa succede se metti insieme un acido debole e il <b>suo</b> sale, in quantità simili? Hai un <b>tampone</b>: se arriva un acido lo prende A⁻, se arriva una base la prende HA, e il pH cambia pochissimo. Nelle slide non c’è, ma è lo ione comune della pagina prima.'],
 ['err', 'Dire che ogni sale dà pH 7. Vale solo se <b>tutti e due</b> i genitori sono forti.'],
 ['err', 'Usare K_a dell’acido nella radice al posto di K_w/K_a. In soluzione c’è lo ione, non l’acido.'],
 ['err', 'Far reagire tutti e due gli ioni per forza. Na⁺, K⁺, Ca²⁺, Cl⁻, NO₃⁻ stanno a guardare.'],
 ['ricorda', ['Il percorso: sale, ioni, chi ha un genitore debole.', 'Come prevedi se il pH è sopra o sotto 7.', 'K_i, e perché è K_w diviso la K del genitore.', 'Le quattro equazioni del metodo generale.']],
 ['prova', [
  ['KNO₃ in acqua: pH?', '7. KOH e HNO₃ sono forti tutti e due.'],
  ['NaF: acido o basico?', 'Basico: F⁻ viene da HF, che è debole.'],
  ['Tra NaF e CH₃COONa, stessa concentrazione, chi è più basico?', 'CH₃COONa: l’acetico è più debole di HF, quindi il suo anione è una base più forte.'],
  ['NH₄F: che cosa confronti?', 'K_i di NH₄⁺ (5,7 · 10⁻¹⁰) e di F⁻ (1,5 · 10⁻¹¹): vince NH₄⁺, soluzione leggermente acida.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
